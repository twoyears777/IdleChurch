# Boden fürs Event „Turmbau zu Babel“ (1.31.0, Nachbau von werkzeuge/arche/boden.py): warmer Sand in großen Farbflächen mit Steinchen
# und trockenen Grasbüscheln, Weg aus festgetretenem Lehm mit losen Ziegelbrocken. Aufruf: python boden.py <zielordner>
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
# Weg (ab 1.32.0, Lukas 29.12.2026: Ziegelmuster „nicht eingepasst, sieht random aus“): festgetretener Lehm wie der Sandweg der
# Arche, ohne Richtung (passt in jede Kurve), rötlicher als der Sand daneben, mit losen Ziegelbrocken und Kieseln
import math
p = flaechen(((204, 136, 88), (214, 150, 98), (224, 164, 110)), 7, 5)
z = ImageDraw.Draw(p)


def brocken(a, b, l, h, w, f):
    c, s = math.cos(w), math.sin(w)
    ecke = lambda dx, dy: (a + dx * c - dy * s, b + dx * s + dy * c)
    z.polygon([ecke(-l, -h + 6), ecke(l, -h + 6), ecke(l, h + 6), ecke(-l, h + 6)], fill=(150, 86, 52))  # Schatten
    z.polygon([ecke(-l, -h), ecke(l, -h), ecke(l, h), ecke(-l, h)], fill=f)
    z.polygon([ecke(-l + 5, -h + 4), ecke(l - 6, -h + 4), ecke(l - 6, -h + 10), ecke(-l + 5, -h + 10)], fill=tuple(min(255, k + 22) for k in f))


for i in range(34):
    x, y = q.randrange(G), q.randrange(G)
    l, h, w, r = q.uniform(26, 42), q.uniform(13, 18), q.uniform(-.9, .9), q.uniform(12, 26)
    f = ((196, 104, 64), (210, 118, 72), (186, 98, 60))[q.randrange(3)]
    for a, b in ueberall(x, y, 80):
        if i % 3 == 0:  # loser Ziegelbrocken, schräg
            brocken(a, b, l, h, w, f)
        else:  # Kiesel wie bei der Arche
            z.ellipse((a - r * 1.3, b - r * .7, a + r * 1.3, b + r), fill=(168, 108, 66))
            z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .7), fill=(240, 196, 146))
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
