# Boden fürs Event „David gegen Goliath“ (1.33.0, Nachbau von werkzeuge/arche/boden.py und werkzeuge/babel/boden.py – die laufen beim
# Import sofort los, darum die drei Helfer hier noch einmal): saftige Wiese in großen Farbflächen mit Grasbüscheln, kleinen Blumen und
# glatten Bachkieseln; Weg als festgetretener Erdpfad mit Kieseln und ein paar Grasbüscheln (ohne Richtung, passt in jede Kurve).
# Aufruf: python boden.py <zielordner>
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


KIESEL = ((150, 166, 196), (172, 182, 204), (196, 200, 214), (226, 214, 190))


def kiesel(z, a, b, r, f):
    z.ellipse((a - r * 1.3, b - r * .6, a + r * 1.3, b + r * .95), fill=(70, 84, 104))  # Schatten unten
    z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .65), fill=f)
    z.ellipse((a - r * .7, b - r * .62, a - r * .1, b - r * .38), fill=tuple(min(255, k + 40) for k in f))  # Glanz


def bueschel(z, a, b, s, dunkel=(58, 124, 44), hell=(150, 212, 82)):
    for k, h in ((-1, 26), (1, 28), (0, 40)):
        z.polygon([(a + (k * 11 - 8) * s, b), (a + (k * 11 + 8) * s, b), (a + k * 22 * s, b - h * s)], fill=dunkel if k else hell)


def bluemchen(z, a, b, blatt, mitte, s=1.0):
    for dx, dy in ((-9, 0), (9, 0), (0, -9), (0, 9)):
        z.ellipse((a + (dx - 8) * s, b + (dy - 8) * s, a + (dx + 8) * s, b + (dy + 8) * s), fill=blatt)
    z.ellipse((a - 7 * s, b - 7 * s, a + 7 * s, b + 7 * s), fill=mitte)


q = random.Random(3)
w = flaechen(((84, 164, 50), (98, 180, 56), (114, 194, 64)), 5, 11)
z = ImageDraw.Draw(w)
for i in range(66):  # Büschel, Blümchen (weiß, gelb, rote Anemone), Kiesel
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.25)
    art = i % 6
    f = KIESEL[q.randrange(4)]
    for a, b in ueberall(x, y, 60):
        if art == 0:
            bluemchen(z, a, b, (255, 248, 222), (255, 196, 46))
        elif art == 3:
            rot = (i // 6) % 2 == 0  # rote Anemone mit dunkler Mitte oder gelbes Blümchen
            bluemchen(z, a, b, (236, 74, 70) if rot else (255, 204, 52), (70, 26, 36) if rot else (255, 240, 170), .85)
        elif art == 5:
            kiesel(z, a, b, 11 * s, f)
        else:
            bueschel(z, a, b, s)
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)

p = flaechen(((176, 120, 74), (190, 134, 84), (204, 150, 96)), 7, 5)
z = ImageDraw.Draw(p)
for i in range(40):
    x, y = q.randrange(G), q.randrange(G)
    r, s = q.uniform(11, 24), q.uniform(.7, 1.0)
    f = KIESEL[q.randrange(4)]
    for a, b in ueberall(x, y, 70):
        if i % 5 == 0:  # Grasbüschel, das durch den Pfad wächst
            bueschel(z, a, b, s, (70, 124, 44), (132, 188, 70))
        elif i % 5 == 1:  # Erdklumpen
            z.ellipse((a - r * 1.3, b - r * .7, a + r * 1.3, b + r), fill=(150, 98, 60))
            z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .7), fill=(224, 178, 126))
        else:
            kiesel(z, a, b, r * .75, f)
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
