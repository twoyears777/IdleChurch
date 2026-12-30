# Boden fürs Event „Die Hochzeit zu Kana“ (1.34.0, Nachbau von werkzeuge/speisung/boden.py): Festwiese in großen olivgrünen
# Farbflächen mit Grasbüscheln, kleinen Blüten und verstreuten Blütenblättern (Rosa, Creme, Flieder); Weg = Kopfsteinpflaster aus
# hellen, runden Steinen (Voronoi-Zellen mit Fugen, Licht von links oben), ohne Richtung. Beide nahtlos.
# Aufruf: python boden.py <zielordner>
import math
import os
import random
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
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


def blatt_form(x, y, w, l, dreh):
    """Blütenblatt als Tropfen (Spitze in Richtung dreh)."""
    c, s = math.cos(dreh), math.sin(dreh)
    pts = []
    for i in range(16):
        t = 2 * math.pi * i / 16
        r = 1 - .35 * (1 + math.cos(t)) / 2  # hinten rund, vorn schmaler
        u, v = l * math.cos(t) * .5, w * math.sin(t) * .5 * r
        pts.append((x + u * c - v * s, y + u * s + v * c))
    return pts


q = random.Random(7)
w = flaechen(((92, 148, 58), (108, 164, 64), (126, 180, 72)), 5, 31)
z = ImageDraw.Draw(w)
BLATT = ((246, 138, 172), (255, 240, 226), (196, 160, 232), (255, 200, 92), (236, 104, 140))
for i in range(150):  # Grasbüschel, kleine Blüten
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.2)
    art = i % 5
    for a, b in ueberall(x, y, 60):
        if art < 2:
            for k, h in ((-1, 26), (1, 28), (0, 40)):
                z.polygon([(a + (k * 11 - 8) * s, b), (a + (k * 11 + 8) * s, b), (a + k * 22 * s, b - h * s)], fill=(60, 116, 44) if k else (146, 200, 84))
            continue
        farbe = BLATT[q.randrange(4)]
        mitte = (255, 196, 46) if farbe != BLATT[3] else (180, 50, 80)
        z.ellipse((a - 14 * s, b + 4 * s, a + 14 * s, b + 15 * s), fill=(66, 120, 48))
        for dx, dy in ((0, -10), (9.5, -3.1), (5.9, 8.1), (-5.9, 8.1), (-9.5, -3.1)):
            z.ellipse((a + (dx - 7.5) * s, b + (dy - 7.5) * s, a + (dx + 7.5) * s, b + (dy + 7.5) * s), fill=farbe)
        z.ellipse((a - 5.5 * s, b - 5.5 * s, a + 5.5 * s, b + 5.5 * s), fill=mitte)
for i in range(340):  # verstreute Blütenblätter (Hochzeit)
    x, y = q.randrange(G), q.randrange(G)
    farbe = BLATT[(0, 1, 2, 0, 1, 4)[i % 6]]
    d, l, br = q.uniform(0, 6.28), q.uniform(16, 24), q.uniform(10, 15)
    for a, b in ueberall(x, y, 30):
        z.polygon(blatt_form(a + 2, b + 3, br, l, d), fill=(70, 124, 50))
        z.polygon(blatt_form(a, b, br, l, d), fill=farbe)
        z.polygon(blatt_form(a - l * .12 * math.cos(d), b - l * .12 * math.sin(d), br * .4, l * .45, d), fill=tuple(min(255, c + 28) for c in farbe))
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)

# Weg: Kopfsteinpflaster aus hellen Steinen (Voronoi auf dem Torus = nahtlos, keine Richtung)
n = 16
pk = []
for i in range(n):
    for j in range(n):
        pk.append(((i + .5 + q.uniform(-.32, .32)) * G / n, (j + .5 + q.uniform(-.32, .32)) * G / n))
pk = np.array(pk)
baum = cKDTree(pk, boxsize=G)
yy, xx = np.mgrid[0:G, 0:G]
pix = np.stack([xx.ravel() + .5, yy.ravel() + .5], 1)
d, k = baum.query(pix, 4)
e = d[:, 1:] - d[:, :1]  # Abstand zu den Fugen der drei nächsten Nachbarn
tau = 7.0  # weiches Minimum: Ecken werden rund wie bei Kopfsteinen
kante = (-tau * np.log(np.exp(-e / tau).sum(1)) + tau * math.log(1.6)).reshape(G, G)  # 0 an der Fuge, wächst zur Steinmitte
nr = k[:, 0].reshape(G, G)
STEIN = np.array(((238, 228, 208), (228, 216, 194), (244, 236, 220), (222, 208, 186), (234, 222, 196), (216, 210, 200)))
basis = STEIN[np.array([q.randrange(len(STEIN)) for _ in range(len(pk))])][nr].astype(float)
basis += rausch(30, 44)[..., None] * 4
v = pix - pk[k[:, 0]]
v = (v + G / 2) % G - G / 2  # kürzester Weg auf dem Torus
v = v.reshape(G, G, 2)
lv = np.hypot(v[..., 0], v[..., 1]) + 1e-6
licht = -(v[..., 0] + v[..., 1]) / lv / math.sqrt(2)  # links oben hell, rechts unten dunkel
rand = np.clip(1 - (kante - 9) / 26, 0, 1)
farbe = basis * (1 + .16 * licht[..., None] * rand[..., None]) - 14 * rand[..., None] * (licht[..., None] < 0)
fuge = np.clip((kante - 5) / 4, 0, 1)[..., None]
farbe = farbe * fuge + np.array((150, 136, 116)) * (1 - fuge)
p = Image.fromarray(np.clip(farbe, 0, 255).astype('uint8'))
z = ImageDraw.Draw(p)
for i in range(40):  # ein paar Blütenblätter auch auf dem Pflaster
    x, y = q.randrange(G), q.randrange(G)
    farbe = BLATT[(0, 1, 2, 4)[i % 4]]
    d0, l, br = q.uniform(0, 6.28), q.uniform(16, 22), q.uniform(10, 14)
    for a, b in ueberall(x, y, 30):
        z.polygon(blatt_form(a + 2, b + 3, br, l, d0), fill=(150, 136, 116))
        z.polygon(blatt_form(a, b, br, l, d0), fill=farbe)
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
