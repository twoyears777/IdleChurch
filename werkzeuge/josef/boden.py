# Boden fürs Event „Josef in Ägypten“ (1.34.0, Nachbau von werkzeuge/speisung/boden.py): Nil-Ufer mit saftig grünen Feldflächen,
# goldenen Sandflecken, kleinen Blumen (Lotusrosa, Weiß, Gelb, Blau) und Grasbüscheln; Weg aus Sandstein-Pflaster (unregelmäßige
# Platten mit dunklen Fugen, ohne Richtung). Beide nahtlos. Aufruf: python boden.py <zielordner>
import os
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree
G = 1536


def rausch(fein, saat):
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(G) * G, np.fft.fftfreq(G) * G))
    a = np.real(np.fft.ifft2(np.fft.fft2(np.random.default_rng(saat).normal(size=(G, G))) * np.exp(-(f / fein) ** 2)))
    return a / a.std()


def flaechen(farben, fein, saat, stufen=(-.35, .65)):
    a = rausch(fein, saat)
    out = np.zeros((G, G, 3)) + farben[0]
    for f, s in zip(farben[1:], stufen):
        k = np.clip((a - s) / .10, 0, 1)[..., None]  # weiche, aber klare Kante
        out = out * (1 - k) + np.array(f) * k
    return out


def ueberall(x, y, r):
    return [(x + a, y + b) for a in (-G, 0, G) for b in (-G, 0, G) if -r < x + a < G + r and -r < y + b < G + r]


q = random.Random(11)
# Wiese: drei Grüntöne in großen Flächen, dazwischen Sandflecken
w = flaechen(((76, 156, 52), (96, 178, 60), (120, 196, 70)), 5, 31)
sand = rausch(6, 47)
k = np.clip((sand - 1.25) / .12, 0, 1)[..., None]
rand = np.clip((sand - 1.05) / .12, 0, 1)[..., None] * (1 - k)
w = w * (1 - rand) + np.array((196, 190, 104)) * rand  # weicher Übergang Gras → Sand
w = w * (1 - k) + np.array((236, 204, 138)) * k
w = Image.fromarray(w.astype('uint8'))
z = ImageDraw.Draw(w)
BLUETE = (((255, 140, 186), (255, 214, 80)), ((255, 248, 230), (255, 196, 46)), ((255, 206, 52), (226, 120, 30)), ((86, 150, 236), (255, 236, 150)))
for i in range(150):
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.75, 1.15)
    art = q.random()
    farbe, mitte = BLUETE[0 if art < .38 else 1 if art < .62 else 2 if art < .84 else 3]
    for a, b in ueberall(x, y, 60):
        if i % 3 == 0:  # Grasbüschel aus 3 dicken Halmen
            for kk, h in ((-1, 24), (1, 26), (0, 38)):
                z.polygon([(a + (kk * 10 - 7) * s, b), (a + (kk * 10 + 7) * s, b), (a + kk * 20 * s, b - h * s)], fill=(54, 118, 40) if kk else (140, 210, 78))
            continue
        z.ellipse((a - 12 * s, b + 3 * s, a + 12 * s, b + 13 * s), fill=(56, 120, 42))  # Schatten unter der Blüte
        for dx, dy in ((0, -9), (8.6, -2.8), (5.3, 7.3), (-5.3, 7.3), (-8.6, -2.8)):
            z.ellipse((a + (dx - 6.5) * s, b + (dy - 6.5) * s, a + (dx + 6.5) * s, b + (dy + 6.5) * s), fill=farbe)
        z.ellipse((a - 5 * s, b - 5 * s, a + 5 * s, b + 5 * s), fill=mitte)
        z.ellipse((a - 5 * s, b - 10 * s, a - 1 * s, b - 7 * s), fill=tuple(min(255, c + 40) for c in farbe))  # Glanz
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)

# Weg: Sandstein-Pflaster, unregelmäßige Platten (Voronoi auf dem Torus → nahtlos, ohne Richtung)
rng = np.random.default_rng(5)
n = 46
P = rng.random((n, 2)) * G
for _ in range(3):  # gleichmäßiger verteilen (Lloyd grob)
    t = cKDTree(P, boxsize=G)
    yy, xx = np.mgrid[0:G:8, 0:G:8]
    _, j = t.query(np.c_[xx.ravel(), yy.ravel()])
    for i in range(n):
        m = j == i
        if m.any():
            pts = np.c_[xx.ravel()[m], yy.ravel()[m]].astype(float)
            ref = P[i]
            d = (pts - ref + G / 2) % G - G / 2  # Abstand über den Rand hinweg
            P[i] = (ref + d.mean(0)) % G
t = cKDTree(P, boxsize=G)
yy, xx = np.mgrid[0:G, 0:G]
d, j = t.query(np.c_[xx.ravel(), yy.ravel()], k=2)
fuge = (d[:, 1] - d[:, 0]).reshape(G, G)
zelle = j[:, 0].reshape(G, G)
TOENE = np.array([(232, 196, 136), (240, 208, 150), (226, 186, 124), (246, 216, 160), (236, 200, 146), (222, 182, 128)])
farbe = TOENE[zelle % len(TOENE)].astype(float)
farbe *= (1 + .025 * rausch(90, 9))[..., None]  # feine Körnung im Stein
kante = np.clip(fuge / 22, 0, 1)  # 0 an der Fuge, 1 innen
hell = np.clip(1 - fuge / 30, 0, 1) ** 2  # heller Rand innen (gerundete Kante)
farbe = farbe * (1 + .10 * hell[..., None] * (kante[..., None] > .3))
fug = fuge < 9
farbe[fug] = (140, 100, 60)
schatten = (fuge >= 9) & (fuge < 15)
farbe[schatten] *= .86
p = Image.fromarray(np.clip(farbe, 0, 255).astype('uint8'))
z = ImageDraw.Draw(p)
for i in range(40):  # kleine Sandkörner und Risse
    x, y = q.randrange(G), q.randrange(G)
    r, dx, dy = q.uniform(4, 8), q.uniform(-30, 30), q.uniform(-30, 30)
    for a, b in ueberall(x, y, 40):
        if i % 2:
            z.ellipse((a - r, b - r * .7, a + r, b + r * .7), fill=(206, 168, 112))
        else:
            z.line([(a, b), (a + dx, b + dy)], fill=(196, 156, 104), width=3)
p = p.filter(ImageFilter.SMOOTH)
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
print('ok')
