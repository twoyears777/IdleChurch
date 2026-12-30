# Boden fürs Event „Jona und der große Fisch“ (1.33.0, Nachbau von werkzeuge/babel/boden.py): nasser Strandsand in großen
# Farbflächen mit Pfützen, Kieseln, Muscheln, Tang und Strandgras; Weg = Holzsteg aus Planken quer zum Weg (nahtlos, 16 Bretter
# je Kachel, Stöße selten, weil der Weg im Spiel nur ein schmaler Streifen der Kachel ist). Aufruf: python boden.py <zielordner>
import math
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


q = random.Random(8)
w = flaechen(((194, 168, 130), (206, 180, 140), (218, 192, 150)), 5, 21)  # nasser Sand: etwas kühler und dunkler als Babel
z = ImageDraw.Draw(w)
for i in range(6):  # Pfützen: dunkler nasser Rand, türkises Wasser, helle Spiegelung
    x, y = q.randrange(G), q.randrange(G)
    s = (1.25, .7, 1.0, .55, .9, .65)[i]
    rx, ry = q.uniform(80, 120) * s, q.uniform(36, 54) * s
    for a, b in ueberall(x, y, 140):
        z.ellipse((a - rx * 1.12, b - ry * 1.15, a + rx * 1.12, b + ry * 1.2), fill=(170, 146, 112))
        z.ellipse((a - rx, b - ry, a + rx, b + ry), fill=(104, 178, 186))
        z.ellipse((a - rx * .9, b - ry * .9, a + rx * .8, b + ry * .55), fill=(132, 202, 206))
        z.rounded_rectangle((a - rx * .55, b - ry * .45, a + rx * .05, b - ry * .45 + 9), 4, fill=(214, 244, 244))
        z.rounded_rectangle((a + rx * .15, b - ry * .45, a + rx * .35, b - ry * .45 + 9), 4, fill=(214, 244, 244))
for i in range(60):  # Kiesel, Muscheln, Tang, Strandgras
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.25)
    art = i % 5
    for a, b in ueberall(x, y, 70):
        if art in (0, 1):  # Kiesel blaugrau
            r = (8 if art else 12) * s
            z.ellipse((a - r * 1.3, b - r * .6, a + r * 1.3, b + r * .9), fill=(108, 112, 126))
            z.ellipse((a - r * 1.3, b - r * .9, a + r * 1.3, b + r * .6), fill=(176, 184, 198))
            z.ellipse((a - r * .7, b - r * .7, a, b - r * .3), fill=(214, 222, 232))
        elif art == 2:  # Muschel (Fächer)
            r = 13 * s
            z.pieslice((a - r, b - r, a + r, b + r), 200, 340, fill=(250, 226, 214))
            for k in range(4):
                wk = math.radians(214 + 112 * k / 3)
                z.line((a, b, a + r * math.cos(wk), b + r * math.sin(wk)), fill=(222, 170, 160), width=2)
            z.ellipse((a - 3, b - 3, a + 3, b + 1), fill=(222, 170, 160))
        elif art == 3:  # angespülter Tang
            pts = [(a + k * 9 * s, b + 6 * math.sin(k * 1.3 + i)) for k in range(-3, 4)]
            z.line([(p[0], p[1] + 3) for p in pts], fill=(70, 88, 50), width=round(7 * s), joint='curve')
            z.line(pts, fill=(96, 128, 62), width=round(6 * s), joint='curve')
        else:  # Strandgras
            for k, h in ((-1, 24), (1, 28), (0, 38), (-2, 18), (2, 20)):
                z.polygon([(a + (k * 8 - 5) * s, b), (a + (k * 8 + 5) * s, b), (a + k * 16 * s, b - h * s)], fill=(124, 146, 74) if k else (162, 182, 92))
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)

# Weg: Bretter quer zum Weg (waagerecht), dunkle Fugen, Maserung, ab und zu ein Stoß mit Nägeln, nasse Flecken
N = 16
h = G // N
holz = ((168, 112, 70), (182, 126, 80), (158, 104, 64), (176, 120, 74))
p = Image.new('RGB', (G, G))
z = ImageDraw.Draw(p)
for i in range(N):
    y0 = i * h
    f = holz[q.randrange(4)]
    z.rectangle((0, y0, G, y0 + h), fill=f)
    z.rectangle((0, y0 + 6, G, y0 + 16), fill=tuple(min(255, v + 18) for v in f))  # Lichtkante oben am Brett
    for k in range(5):  # Maserung: lange flache Wellenlinien
        yy = y0 + 26 + k * (h - 40) / 5 + q.uniform(-4, 4)
        ph, amp = q.uniform(0, 6.3), q.uniform(2, 5)
        z.line([(x, yy + amp * math.sin(x / G * 2 * math.pi * q.choice((2, 3)) + ph)) for x in range(0, G + 1, 24)], fill=tuple(v - 18 for v in f), width=3)
    for s in range(q.choice((1, 1, 2))):  # Stoß zweier Bretter mit Nägeln (nahtlos in x, weil der Stoß innerhalb der Kachel liegt)
        x = q.randrange(60, G - 60)
        z.rectangle((x - 3, y0, x + 3, y0 + h), fill=(92, 58, 38))
        for nx in (x - 22, x + 22):
            for ny in (y0 + 26, y0 + h - 26):
                z.ellipse((nx - 6, ny - 6, nx + 6, ny + 6), fill=(70, 74, 86))
                z.ellipse((nx - 4, ny - 5, nx + 2, ny + 1), fill=(150, 156, 170))
    z.rectangle((0, y0 + h - 9, G, y0 + h), fill=(84, 52, 34))  # Fuge
    z.rectangle((0, y0 + h - 12, G, y0 + h - 9), fill=tuple(v - 34 for v in f))
for i in range(10):  # nasse dunkle Flecken und kleine Pfützen
    x, y = q.randrange(G), q.randrange(G)
    rx, ry = q.uniform(40, 80), q.uniform(16, 30)
    for a, b in ueberall(x, y, 100):
        ov = Image.new('L', (G, G), 0)
        ImageDraw.Draw(ov).ellipse((a - rx, b - ry, a + rx, b + ry), fill=70)
        p.paste((96, 70, 52), (0, 0), ov)
        if i % 3 == 0:
            ImageDraw.Draw(p).rounded_rectangle((a - rx * .4, b - 3, a + rx * .1, b + 4), 3, fill=(200, 226, 226))
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
