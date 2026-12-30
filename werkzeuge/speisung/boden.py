# Boden fürs Event „Die Speisung der 5000“ (1.33.0, Nachbau von werkzeuge/arche/boden.py und werkzeuge/babel/boden.py): Blumenwiese
# am See Genezareth in großen Grünflächen mit roten Anemonen, lila Blüten und ein paar gelben, dazu dicke Grasbüschel; heller Sandweg mit
# Kieseln und kleinen Muscheln. Beide nahtlos. Aufruf: python boden.py <zielordner>
import os
import random
import sys
import numpy as np
from PIL import Image, ImageDraw
G = 1536


def rausch(fein, saat):
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(G) * G, np.fft.fftfreq(G) * G))
    a = np.real(np.fft.ifft2(np.fft.fft2(np.random.default_rng(saat).normal(size=(G, G))) * np.exp(-(f / fein) ** 2)))
    return a / a.std()


def flaechen(farben, fein, saat):
    a = rausch(fein, saat)
    out = np.zeros((G, G, 3)) + farben[0]
    for f, s in zip(farben[1:], (-.35, .65)):
        k = np.clip((a - s) / .10, 0, 1)[..., None]  # weiche, aber klare Kante
        out = out * (1 - k) + np.array(f) * k
    return Image.fromarray(out.astype('uint8'))


def ueberall(x, y, r):
    return [(x + a, y + b) for a in (-G, 0, G) for b in (-G, 0, G) if -r < x + a < G + r and -r < y + b < G + r]


q = random.Random(5)
w = flaechen(((88, 160, 58), (104, 178, 64), (122, 194, 72)), 5, 17)
z = ImageDraw.Draw(w)
BLUETE = (((232, 52, 52), (40, 22, 40)), ((236, 64, 48), (40, 22, 40)), ((164, 96, 214), (255, 214, 80)), ((250, 120, 40), (60, 26, 30)), ((255, 248, 226), (255, 196, 46)))
for i in range(126):  # Büschel aus 3 dicken Halmen, viele Blüten
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.2)
    art = q.random()
    farbe, mitte = BLUETE[0 if art < .34 else 1 if art < .46 else 2 if art < .72 else 3 if art < .82 else 4]
    for a, b in ueberall(x, y, 60):
        if i % 3 == 0:
            for k, h in ((-1, 26), (1, 28), (0, 40)):
                z.polygon([(a + (k * 11 - 8) * s, b), (a + (k * 11 + 8) * s, b), (a + k * 22 * s, b - h * s)], fill=(62, 126, 46) if k else (150, 214, 84))
            continue
        z.ellipse((a - 15 * s, b + 4 * s, a + 15 * s, b + 16 * s), fill=(64, 128, 48))  # Schatten unter der Blüte
        for dx, dy in ((0, -11), (10.5, -3.4), (6.5, 8.9), (-6.5, 8.9), (-10.5, -3.4)):
            z.ellipse((a + (dx - 8) * s, b + (dy - 8) * s, a + (dx + 8) * s, b + (dy + 8) * s), fill=farbe)
        z.ellipse((a - 6 * s, b - 6 * s, a + 6 * s, b + 6 * s), fill=mitte)
        z.ellipse((a - 6 * s, b - 12 * s, a - 1 * s, b - 8 * s), fill=tuple(min(255, c + 50) for c in farbe))  # Glanz
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)
# Weg: heller Ufersand, ohne Richtung (passt in jede Kurve), runde Kiesel und ein paar kleine Muscheln
p = flaechen(((232, 200, 146), (240, 212, 160), (248, 224, 176)), 7, 23)
z = ImageDraw.Draw(p)
for i in range(30):
    x, y, r = q.randrange(G), q.randrange(G), q.uniform(12, 26)
    for a, b in ueberall(x, y, 60):
        if i % 4 == 0:  # Muschel: Fächer mit Rillen
            z.pieslice((a - r * 1.2, b - r * 1.1, a + r * 1.2, b + r * 1.3), 200, 340, fill=(214, 168, 120))
            z.pieslice((a - r * 1.2, b - r * 1.3, a + r * 1.2, b + r * 1.1), 200, 340, fill=(255, 236, 220))
            for k in (-1, 0, 1):
                z.line((a, b + r * .1, a + k * r * .7, b - r * .95), fill=(236, 186, 170), width=3)
            continue
        z.ellipse((a - r * 1.3, b - r * .7, a + r * 1.3, b + r), fill=(196, 150, 98))
        z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .7), fill=(252, 232, 196) if i % 3 else (214, 222, 226))
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
