# Werkzeug (ab 0.50.0, Rave Night): Nacht-Wiese, Nacht-Weg und Neon-Röhren an den Gebäuden aus den normalen Bildern
# (spart Canva-Guthaben). Neon: zwei Bilder je Gebäude (A/B: abwechselnde Röhrenstücke Pink/Cyan/Lila/Lime entlang
# der Dachkante), die im Spiel per CSS abwechselnd leuchten (wie die Lichterketten, design/elemente-10-event.css).
# Aufruf: python3 werkzeuge/rave.py → assets/events/rave/welt/wiese.webp, weg.webp, lichter/<id>-a.webp, <id>-b.webp
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

def nacht(quelle, ziel, basis, schatten, kontrast):
    im = np.asarray(Image.open(quelle).convert('RGB')).astype(np.float32) / 255
    g = im.mean(axis=2)
    g = np.clip((g - g.mean()) * kontrast + 0.5, 0, 1)[..., None]
    out = np.array(schatten) * (1 - g) + np.array(basis) * g
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(ziel, 'WEBP', quality=82)

nacht('assets/welt/wiese.webp', 'assets/events/rave/welt/wiese.webp', [0.24, 0.20, 0.42], [0.11, 0.09, 0.24], 1.8)
nacht('assets/welt/weg.webp', 'assets/events/rave/welt/weg.webp', [0.42, 0.38, 0.56], [0.24, 0.21, 0.36], 1.6)

IDS = ['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis']
FARBEN = [(255, 60, 200), (40, 230, 255), (170, 90, 255), (170, 255, 60)]  # pink, cyan, lila, lime
ZIEL = 'assets/events/rave/lichter'
os.makedirs(ZIEL, exist_ok=True)

for gid in IDS:
    # ab 0.51.0: eigene Rave-Gebäude (Canva), falls vorhanden – sonst das normale Gebäude
    eigen = f'assets/events/rave/ministries/{gid}/gebaeude.webp'
    g = Image.open(eigen if os.path.exists(eigen) else f'assets/ministries/{gid}/gebaeude.webp').convert('RGBA')
    a = np.asarray(g)[..., 3] > 128
    h, w = a.shape
    spalten = [x for x in range(w) if a[:, x].any()]
    x0, x1 = spalten[0], spalten[-1]
    rand = int((x1 - x0) * 0.06)
    punkte = [(x, int(np.argmax(a[:, x])) + 14) for x in range(x0 + rand, x1 - rand + 1, 2)]
    ys = np.convolve([p[1] for p in punkte], np.ones(9) / 9, mode='same')
    punkte = [(p[0], int(y)) for p, y in zip(punkte, ys)][4:-4]
    laenge = [0.0]
    for (xa, ya), (xb, yb) in zip(punkte, punkte[1:]):
        laenge.append(laenge[-1] + ((xb - xa) ** 2 + (yb - ya) ** 2) ** 0.5)
    stueck = 46  # Länge eines Röhrenstücks in px
    for teil in (0, 1):
        bild = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        glanz = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        d, dg = ImageDraw.Draw(bild), ImageDraw.Draw(glanz)
        n = 0
        while n * stueck < laenge[-1]:
            if n % 2 == teil:
                teilpunkte = [p for p, l in zip(punkte, laenge) if n * stueck + 4 <= l <= (n + 1) * stueck - 4]
                if len(teilpunkte) > 1:
                    f = FARBEN[(n // 2) % len(FARBEN)]
                    dg.line(teilpunkte, fill=f + (210,), width=34, joint='curve')
                    d.line(teilpunkte, fill=f + (255,), width=10, joint='curve')
                    d.line(teilpunkte, fill=(255, 255, 255, 235), width=3, joint='curve')
            n += 1
        glanz = glanz.filter(ImageFilter.GaussianBlur(10))
        glanz.alpha_composite(bild)
        glanz.save(f'{ZIEL}/{gid}-{"ab"[teil]}.webp', 'WEBP', quality=88)
    print(gid, 'ok')
