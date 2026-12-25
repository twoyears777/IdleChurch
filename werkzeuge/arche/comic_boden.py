# Boden zur Comic-Probe: ruhige Wiese in großen Farbflächen mit wenigen Büscheln, glatter Sandweg. Aufruf: python comic_boden.py <zielordner>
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
w = flaechen(((92, 158, 58), (106, 174, 62), (122, 188, 68)), 5, 11)
z = ImageDraw.Draw(w)
for i in range(46):  # Büschel aus 3 dicken Halmen, ein paar Blümchen
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.25)
    for a, b in ueberall(x, y, 60):
        if i % 6 == 0:
            for dx, dy in ((-9, 0), (9, 0), (0, -9), (0, 9)):
                z.ellipse((a + dx - 8, b + dy - 8, a + dx + 8, b + dy + 8), fill=(255, 246, 214))
            z.ellipse((a - 7, b - 7, a + 7, b + 7), fill=(255, 196, 46))
            continue
        for k, h in ((-1, 26), (1, 28), (0, 40)):
            z.polygon([(a + (k * 11 - 8) * s, b), (a + (k * 11 + 8) * s, b), (a + k * 22 * s, b - h * s)], fill=(64, 128, 48) if k else (150, 212, 82))
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)
p = flaechen(((222, 170, 104), (232, 184, 118), (241, 198, 134)), 7, 5)
z = ImageDraw.Draw(p)
for i in range(26):
    x, y, r = q.randrange(G), q.randrange(G), q.uniform(16, 34)
    for a, b in ueberall(x, y, 60):
        z.ellipse((a - r * 1.3, b - r * .7, a + r * 1.3, b + r), fill=(186, 128, 74))
        z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .7), fill=(250, 218, 164))
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
