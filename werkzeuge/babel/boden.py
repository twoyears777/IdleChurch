# Boden fürs Event „Turmbau zu Babel“ (1.31.0, Nachbau von werkzeuge/arche/boden.py): warmer Sand in großen Farbflächen mit Steinchen
# und trockenen Grasbüscheln, Weg aus großen Ziegeln im Verband. Aufruf: python boden.py <zielordner>
import os
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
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


q = random.Random(3)
w = flaechen(((226, 178, 112), (234, 190, 124), (242, 202, 138)), 5, 11)
z = ImageDraw.Draw(w)
for i in range(54):  # Steinchen, trockene Büschel, ein paar Kiesel
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.25)
    for a, b in ueberall(x, y, 60):
        if i % 3 == 0:
            r = 9 * s
            z.ellipse((a - r * 1.3, b - r * .6, a + r * 1.3, b + r * .9), fill=(176, 120, 70))
            z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .6), fill=(250, 222, 170))
            continue
        for k, h in ((-1, 22), (1, 24), (0, 34)):
            z.polygon([(a + (k * 10 - 7) * s, b), (a + (k * 10 + 7) * s, b), (a + k * 20 * s, b - h * s)], fill=(150, 140, 60) if k else (196, 184, 92))
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)
# Weg: große Ziegel im Läuferverband, Fugen hell, einzelne Ziegel etwas heller/dunkler
p = Image.new('RGB', (G, G), (238, 210, 160))
z = ImageDraw.Draw(p)
zl, zh, fuge = 192, 96, 10
farben = [(222, 146, 100), (230, 158, 110), (214, 136, 94), (236, 166, 118), (226, 150, 104)]
for r in range(G // zh):
    d = (zl // 2) * (r % 2)
    for i in range(-1, G // zl + 1):
        x0, y0 = i * zl + d, r * zh
        f = farben[q.randrange(len(farben))]
        z.rounded_rectangle((x0 + fuge / 2, y0 + fuge / 2, x0 + zl - fuge / 2, y0 + zh - fuge / 2), 16, fill=f)
        z.rounded_rectangle((x0 + fuge / 2 + 10, y0 + fuge / 2 + 8, x0 + zl - fuge / 2 - 14, y0 + fuge / 2 + 22), 8, fill=tuple(min(255, c + 16) for c in f))
p = p.filter(ImageFilter.GaussianBlur(1.2))
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
