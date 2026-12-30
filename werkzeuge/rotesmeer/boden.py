# Boden fürs Event „Durchs Rote Meer“ (Nachbau von werkzeuge/speisung/boden.py): heller Sand im Mondlicht mit Windrippeln, kleinen
# Muscheln und Grasbüscheln; als Weg der feuchte Meeresboden mit Muscheln, Kieseln, Seetang und türkisen Pfützen (ohne Richtung).
# Beide nahtlos. Aufruf: python boden.py <zielordner>
import math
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
    return out


def ueberall(x, y, r):
    return [(x + a, y + b) for a in (-G, 0, G) for b in (-G, 0, G) if -r < x + a < G + r and -r < y + b < G + r]


def muschel(z, a, b, r, aussen, innen, rille):
    z.pieslice((a - r * 1.2, b - r * 1.1, a + r * 1.2, b + r * 1.3), 200, 340, fill=aussen)
    z.pieslice((a - r * 1.2, b - r * 1.3, a + r * 1.2, b + r * 1.1), 200, 340, fill=innen)
    for k in (-1, 0, 1):
        z.line((a, b + r * .1, a + k * r * .7, b - r * .95), fill=rille, width=3)
    z.ellipse((a - r * .3, b - r * .05, a + r * .3, b + r * .35), fill=aussen)


def schnecke(z, a, b, r, farbe, hell):
    z.ellipse((a - r, b - r * .8, a + r, b + r * .8), fill=farbe)
    for k in range(3):
        rr = r * (.75 - .22 * k)
        z.arc((a - rr + k * 2, b - rr * .8, a + rr + k * 2, b + rr * .8), 200, 520, fill=hell, width=3)


q = random.Random(7)
yy, xx = np.mgrid[0:G, 0:G].astype(float)

# --- Sand im Mondlicht (Wiese): helle, leicht kühle Flächen, Windrippeln in Flecken ---
w = flaechen(((206, 178, 150), (216, 190, 158), (228, 202, 168)), 5, 31)
warp = rausch(4, 32) * 2.2
fleck = np.clip((rausch(3, 33) + .2) / .8, 0, 1)
wahl = np.clip(rausch(2.5, 34) / .35 * .5 + .5, 0, 1)  # in jedem Fleck nur eine Richtung, kein Karomuster
for (a, b), k in (((6, 2), fleck * wahl), ((-2, 6), fleck * (1 - wahl))):  # ganzzahlige Richtungen = nahtlos
    ph = 2 * math.pi * (a * xx + b * yy) / G * 2 + warp
    s = np.sin(ph)
    w += (np.clip((s - .35) / .45, 0, 1) * -20 + np.clip((np.sin(ph + 1.1) - .55) / .35, 0, 1) * 14)[..., None] * k[..., None] * np.array((1, .95, .92))
w = Image.fromarray(np.clip(w, 0, 255).astype('uint8'))
z = ImageDraw.Draw(w)
for i in range(70):
    x, y = q.randrange(G), q.randrange(G)
    s = q.uniform(.8, 1.25)
    art = i % 5
    for a, b in ueberall(x, y, 70):
        if art in (0, 1):  # Dünengras: Büschel aus spitzen Halmen
            z.ellipse((a - 30 * s, b - 6 * s, a + 30 * s, b + 10 * s), fill=(176, 148, 124))
            for k, h in ((-2, 30), (-1, 44), (0, 54), (1, 42), (2, 28)):
                z.polygon([(a + (k * 9 - 6) * s, b), (a + (k * 9 + 6) * s, b), (a + k * 20 * s, b - h * s)], fill=(96, 136, 72) if k % 2 else (140, 176, 92))
        elif art == 2:  # Muschel
            muschel(z, a, b, 18 * s, (214, 150, 140), (255, 226, 214), (226, 170, 160))
        elif art == 3:  # Schneckenhaus
            schnecke(z, a, b, 14 * s, (232, 206, 176), (170, 130, 110))
        else:  # Kiesel
            z.ellipse((a - 18 * s, b - 8 * s, a + 18 * s, b + 14 * s), fill=(170, 140, 120))
            z.ellipse((a - 18 * s, b - 11 * s, a + 18 * s, b + 10 * s), fill=(236, 220, 204) if i % 2 else (196, 186, 206))
w.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'wiese.webp'), 'WEBP', quality=88, method=6)

# --- Feuchter Meeresboden (Weg): dunklerer, glatter Sand, türkise Pfützen, Muscheln, Seetang, ohne Richtung ---
p = flaechen(((164, 146, 130), (174, 156, 138), (186, 168, 146)), 7, 41)
pf = rausch(5, 42)
rand = np.clip((pf - 1.30) / .12, 0, 1)
innen = np.clip((pf - 1.50) / .12, 0, 1)
tief = np.clip((pf - 2.1) / .5, 0, 1)
wasser = np.array((70, 176, 194)) * (1 - tief[..., None]) + np.array((48, 140, 176)) * tief[..., None]
p = p * (1 - rand[..., None]) + np.array((132, 120, 114)) * rand[..., None]          # dunkler, nasser Rand
p = p * (1 - innen[..., None]) + wasser * innen[..., None]                             # türkises Wasser
glanz = np.clip((rausch(9, 43) - 1.2) / .5, 0, 1) * innen  # Spiegelflecken ohne Richtung
p += (glanz * 80)[..., None] * np.array((.8, 1, 1))
p = Image.fromarray(np.clip(p, 0, 255).astype('uint8'))
z = ImageDraw.Draw(p)
pfuetze = innen > .5
for i in range(60):
    for _ in range(20):  # nicht mitten in eine Pfütze
        x, y = q.randrange(G), q.randrange(G)
        if not pfuetze[y, x]:
            break
    s = q.uniform(.8, 1.2)
    art = i % 6
    for a, b in ueberall(x, y, 70):
        if art in (0, 1):  # Muschel
            muschel(z, a, b, 18 * s, (200, 130, 130) if art else (214, 170, 110), (255, 220, 214) if art else (255, 236, 200), (220, 160, 150))
        elif art == 2:  # Seetang: drei gewellte Bänder
            for k in (-1, 0, 1):
                pts = [(a + k * 10 * s + 7 * math.sin(t * .9 + k) * s, b - t * 6 * s) for t in range(9)]
                z.line(pts, fill=(70, 120, 84) if k else (104, 154, 92), width=round(7 * s), joint='curve')
        elif art == 3:  # Schneckenhaus
            schnecke(z, a, b, 14 * s, (226, 196, 170), (150, 110, 96))
        elif art == 4:  # Seestern
            for k in range(5):
                wk = k * 2 * math.pi / 5 - math.pi / 2
                z.polygon([(a + math.cos(wk - .5) * 7 * s, b + math.sin(wk - .5) * 7 * s), (a + math.cos(wk) * 22 * s, b + math.sin(wk) * 22 * s),
                           (a + math.cos(wk + .5) * 7 * s, b + math.sin(wk + .5) * 7 * s)], fill=(236, 120, 84))
            z.ellipse((a - 8 * s, b - 8 * s, a + 8 * s, b + 8 * s), fill=(236, 120, 84))
            for k in range(5):
                wk = k * 2 * math.pi / 5 - math.pi / 2
                z.ellipse((a + math.cos(wk) * 12 * s - 2, b + math.sin(wk) * 12 * s - 2, a + math.cos(wk) * 12 * s + 2, b + math.sin(wk) * 12 * s + 2), fill=(255, 200, 160))
        else:  # nasse Kiesel mit Glanz
            z.ellipse((a - 16 * s, b - 8 * s, a + 16 * s, b + 12 * s), fill=(96, 90, 96))
            z.ellipse((a - 16 * s, b - 10 * s, a + 16 * s, b + 9 * s), fill=(150, 150, 170) if i % 2 else (176, 160, 150))
            z.ellipse((a - 8 * s, b - 7 * s, a - 1 * s, b - 3 * s), fill=(236, 240, 250))
p.resize((768, 768), Image.LANCZOS).save(os.path.join(sys.argv[1], 'weg.webp'), 'WEBP', quality=88, method=6)
