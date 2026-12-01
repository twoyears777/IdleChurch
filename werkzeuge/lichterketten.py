# Werkzeug (ab 0.24.0, Wunsch Lukas: „Lichterketten auf Gebäuden schön leuchtend“): Lichterkette entlang der Dachkante
# jedes Gebäudes, das der Event-Lauf nutzt (bildVon). Zwei Bilder je Gebäude (A/B: abwechselnd jedes zweite Lämpchen),
# die im Spiel per CSS abwechselnd leuchten. Gleiche Größe wie gebaeude.webp, transparent.
# Aufruf: python3 werkzeuge/lichterketten.py → assets/events/weihnachten/lichter/<id>-a.webp, <id>-b.webp
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IDS = ['kinderkirche', 'orgel', 'senioren', 'jungschar', 'krabbelgruppe', 'jugendkreis', 'bibel']
FARBEN = [(255, 214, 80), (235, 70, 60), (90, 200, 120), (110, 170, 255)]  # gold, rot, grün, blau
ZIEL = 'assets/events/weihnachten/lichter'
os.makedirs(ZIEL, exist_ok=True)

for gid in IDS:
    g = Image.open(f'assets/ministries/{gid}/gebaeude.webp').convert('RGBA')
    a = np.asarray(g)[..., 3] > 128
    h, w = a.shape
    spalten = [x for x in range(w) if a[:, x].any()]
    x0, x1 = spalten[0], spalten[-1]
    rand = int((x1 - x0) * 0.08)
    punkte = []
    for x in range(x0 + rand, x1 - rand + 1, 2):
        y = int(np.argmax(a[:, x]))
        punkte.append((x, y + 16))  # knapp unter der Kante
    # glätten
    ys = np.convolve([p[1] for p in punkte], np.ones(9) / 9, mode='same')
    punkte = [(p[0], int(y)) for p, y in zip(punkte, ys)][4:-4]
    # Lämpchen gleichmäßig entlang der Kurve (Bogenlänge)
    laenge = [0.0]
    for (xa, ya), (xb, yb) in zip(punkte, punkte[1:]):
        laenge.append(laenge[-1] + ((xb - xa) ** 2 + (yb - ya) ** 2) ** 0.5)
    abstand = 40
    lampen, ziel_l, i = [], 0.0, 0
    for (p, l) in zip(punkte, laenge):
        if l >= ziel_l:
            lampen.append(p); ziel_l += abstand
    for teil in (0, 1):
        bild = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        glanz = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        d, dg = ImageDraw.Draw(bild), ImageDraw.Draw(glanz)
        if teil == 0:
            d.line(punkte, fill=(58, 35, 20, 255), width=4)  # Kabel nur im Bild A (Bild B liegt darüber)
        for n, (x, y) in enumerate(lampen):
            if n % 2 != teil:
                continue
            f = FARBEN[n % len(FARBEN)]
            dg.ellipse((x - 30, y - 26, x + 30, y + 34), fill=f + (190,))
            d.ellipse((x - 11, y - 8, x + 11, y + 16), fill=f + (255,), outline=(58, 35, 20, 255), width=3)
            d.ellipse((x - 5, y - 3, x + 1, y + 3), fill=(255, 255, 255, 230))
        glanz = glanz.filter(ImageFilter.GaussianBlur(12))
        glanz.alpha_composite(bild)
        glanz.save(f'{ZIEL}/{gid}-{"ab"[teil]}.webp', 'WEBP', quality=88)
    print(gid, len(lampen), 'Lämpchen')
