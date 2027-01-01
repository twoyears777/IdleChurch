#!/usr/bin/env python3
"""Rechnet die festen Bilder der Rainbow-Karte „ICH BIN“ (ab 1.41.0), ohne Canva.
   python3 werkzeuge/ichbin/bild.py
Ergebnis: assets/ichbin/grund.webp (Himmel, gläsernes Meer, ein Mensch von hinten; Offenbarung 4) und
assets/ichbin/bogen.webp (Regenbogen rund um das Licht, durchsichtig). Das Band der drei Ströme zeichnet das Spiel live
(js/ansicht/karten/ichbinband.js). Gleicher Startwert = gleiches Bild."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

B, H = 756, 1285
MX, MY = B / 2, H * 0.385          # Mitte des Lichts (gleich: design/ichbin.js → mitte)
HORIZONT = int(H * 0.735)
ZIEL = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'ichbin')
rnd = np.random.default_rng(3)


def rauschen(h, b, zelle, okt=6):
    """weiches Wolken-Rauschen 0..1"""
    aus, staerke, summe = np.zeros((h, b)), 1.0, 0.0
    for _ in range(okt):
        gh, gb = max(2, int(h / zelle) + 2), max(2, int(b / zelle) + 2)
        klein = Image.fromarray((rnd.random((gh, gb)) * 255).astype('uint8'))
        aus += staerke * np.asarray(klein.resize((b, h), Image.BICUBIC), float) / 255
        summe += staerke
        staerke *= 0.52
        zelle = max(2, zelle / 2)
    aus /= summe
    return (aus - aus.min()) / (aus.max() - aus.min())


def misch(a, b, t):
    return a + (np.array(b, float) - a) * t[..., None]


def himmel():
    y, x = np.mgrid[0:H, 0:B].astype(float)
    dx, dy = x - MX, y - MY
    r = np.hypot(dx, dy)
    w = np.arctan2(dy, dx)
    bild = np.zeros((H, B, 3)) + np.array([7, 9, 30.])
    bild = misch(bild, [26, 20, 74], np.clip(1 - np.abs(y - H * .45) / (H * .5), 0, 1) ** 1.3 * .8)
    # Wolken, zur Mitte hin gedreht: wirken, als zögen sie auf das Licht zu
    dreh = w + 1.15 * np.log(r / 90 + 1)
    roh = rauschen(1100, 1100, 210, 7)
    fein = rauschen(1100, 1100, 90, 6)
    verzug = (fein - .5) * 210
    def probe(feld, mal, vx=0):
        u = 550 + np.cos(dreh) * r * mal + verzug0 * .5 + vx
        v = 550 + np.sin(dreh) * r * mal + verzug0 * .35
        return feld[np.clip(v, 0, 1099).astype(int), np.clip(u, 0, 1099).astype(int)]
    verzug0 = 0
    verzug0 = probe(verzug, .8)
    wolke, feiner = probe(roh, .62), probe(fein, .6, 40)
    wolke = np.asarray(Image.fromarray((wolke * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)), float) / 255
    feiner = np.asarray(Image.fromarray((feiner * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)), float) / 255
    k = np.clip((wolke * .8 + feiner * .5 - .48) * 2.6, 0, 1)
    rand = np.clip((feiner + wolke - 1.02) * 3.2, 0, 1)
    # drei Farben aus drei Richtungen: Gold oben, Blau links unten, Feuer rechts unten
    def richtung(grad, breit=1.0):
        d = np.angle(np.exp(1j * (w - np.radians(grad))))
        return np.exp(-(d / breit) ** 2)
    nah = np.exp(-(r / 560) ** 2)
    for grad, dunkel, farbe, hell in ((-90, [150, 84, 30], [255, 184, 70], [255, 240, 190]), (148, [24, 50, 150], [52, 132, 255], [190, 232, 255]),
                                      (32, [130, 24, 40], [255, 84, 40], [255, 214, 150])):
        a = richtung(grad, .98)
        bild = misch(bild, dunkel, np.clip((k + .25) * a * (.35 + .6 * nah), 0, 1))
        bild = misch(bild, farbe, np.clip((k * 1.25 - .28) * a * (.25 + .95 * nah), 0, 1))
        bild = misch(bild, hell, np.clip(rand * a * nah * .85, 0, 1))
    bild *= (1 - .5 * np.clip((r - 380) / 420, 0, 1))[..., None]
    # Licht in der Mitte
    bild += (np.array([255, 236, 214]) * (np.exp(-(r / 150) ** 2) * .5 + np.exp(-(r / 330) ** 2) * .12)[..., None])
    # Sterne
    for _ in range(420):
        sx, sy = rnd.integers(2, B - 2), rnd.integers(2, HORIZONT - 30)
        h = rnd.random() ** 3
        frei = 1 - k[sy, sx]
        bild[sy, sx] += 235 * (.25 + h) * frei
        if h > .5:
            for d in range(1, 5):
                for ax, ay in ((d, 0), (-d, 0), (0, d), (0, -d)):
                    if 0 <= sx + ax < B and 0 <= sy + ay < H:
                        bild[sy + ay, sx + ax] += 150 * h * frei / (d * d)
    return np.clip(bild, 0, 255)


def meer(bild):
    """gläsernes Meer: Himmel gespiegelt, nach vorn gröbere Wellen"""
    y, x = np.mgrid[HORIZONT:H, 0:B].astype(float)
    t = (y - HORIZONT) / (H - HORIZONT)
    # Wasserfläche von schräg oben: Rauschen perspektivisch abgetastet
    feld = rauschen(1024, 1024, 46, 5)
    feld = (feld + np.roll(feld[::-1], 300, 1)) / 2
    weit = 1 / (t + .045)
    def welle(mu, mv, ver):
        u = ((x - MX) * weit * mu + 512 + ver) % 1023
        v = (weit * mv + ver) % 1023
        u0, v0 = u.astype(int), v.astype(int)
        fu, fv = u - u0, v - v0
        return (feld[v0, u0] * (1 - fu) * (1 - fv) + feld[v0, u0 + 1] * fu * (1 - fv) + feld[v0 + 1, u0] * (1 - fu) * fv + feld[v0 + 1, u0 + 1] * fu * fv)
    w1, w2 = welle(.16, 190, 0), welle(.42, 420, 270)
    hoch = (w1 * .6 + w2 * .4)
    hoch = (hoch - hoch.mean()) / hoch.std()
    spiegel_y = np.clip(HORIZONT - 2 - (y - HORIZONT) * 1.7 + hoch * (3 + 26 * t), 0, HORIZONT - 1).astype(int)
    spiegel_x = np.clip(x + hoch * (2 + 14 * t), 0, B - 1).astype(int)
    m = bild[spiegel_y, spiegel_x] * (.55 + .1 * np.clip(hoch, -1, 2))[..., None] + np.array([6, 14, 44]) * .35
    # drei Lichtbahnen, die vorn eins werden
    glanz = np.clip((hoch - .1) * .9, 0, 1) ** 1.5
    for off, farbe in ((-170, [70, 150, 255]), (170, [255, 96, 46]), (0, [255, 220, 150])):
        mitte = MX + off * (1 - t) ** 1.15
        bahn = np.exp(-((x - mitte) / (30 + 62 * t)) ** 2)
        m += np.array(farbe, float) * (bahn * (.14 + 1.05 * glanz) * (1 - .2 * t))[..., None]
    m += np.array([200, 220, 255]) * (np.clip(hoch - 1.9, 0, 1) * .35)[..., None]
    bild[HORIZONT:] = np.clip(m, 0, 255)
    linie = np.exp(-((np.arange(H) - HORIZONT) / 5.) ** 2)[:, None] * np.exp(-((np.arange(B) - MX) / 260.) ** 2)[None]
    bild += linie[..., None] * np.array([255, 232, 190]) * .8
    return np.clip(bild, 0, 255)


def mensch(bild):
    """winzig, von hinten, am Ufer"""
    s = 4
    maske = Image.new('L', (B * s, H * s), 0)
    z = ImageDraw.Draw(maske)
    fx, fy, h = MX * s, H * .888 * s, 66 * s
    def p(a, b):
        return (fx + a * h, fy - b * h)
    z.ellipse([*p(-.068, 1.0), *p(.068, .855)], fill=255)
    z.rectangle([*p(-.03, .87), *p(.03, .80)], fill=255)
    z.polygon([p(-.05, .83), p(-.15, .78), p(-.17, .55), p(-.13, .30), p(-.17, .03), p(.17, .03), p(.13, .30), p(.17, .55), p(.15, .78), p(.05, .83)], fill=255)
    for v in (-1, 1):  # Arme leicht geöffnet
        z.line([p(v * .13, .76), p(v * .23, .56), p(v * .30, .40)], fill=255, width=int(.062 * h), joint='curve')
        z.ellipse([*p(v * .30 - .035, .43), *p(v * .30 + .035, .36)], fill=255)
        z.polygon([p(v * .02, .05), p(v * .10, .05), p(v * .11, -.01), p(v * .02, -.01)], fill=255)
    maske = maske.resize((B, H), Image.LANCZOS)
    m = np.asarray(maske, float) / 255
    # Spiegelung, dunkel und verwackelt
    sp = np.zeros_like(m)
    f = int(H * .888)
    n = min(64, H - f)
    for i in range(n):
        sp[f + i] = np.roll(m[f - i], int(np.sin(i * .9) * (1 + i * .05))) * (1 - i / 64) * .6
    bild = misch(bild, [8, 10, 30], sp)
    schein = np.asarray(maske.filter(ImageFilter.GaussianBlur(3)), float) / 255
    bild = bild + (schein * (1 - m))[..., None] * np.array([255, 226, 176]) * .9
    return np.clip(misch(bild, [10, 10, 26], m), 0, 255)


def farbkreis(t):
    """Regenbogen 0 (innen, violett) .. 1 (außen, rot), leuchtend"""
    punkte = np.array([[150, 90, 255], [70, 120, 255], [60, 215, 255], [90, 240, 140], [255, 238, 90], [255, 160, 60], [255, 76, 84]], float)
    f = np.clip(t, 0, 1) * (len(punkte) - 1)
    i = np.clip(f.astype(int), 0, len(punkte) - 2)
    return punkte[i] + (punkte[i + 1] - punkte[i]) * (f - i)[..., None]


def bogen():
    g = 900
    y, x = np.mgrid[0:g, 0:g].astype(float)
    r = np.hypot(x - g / 2, y - g / 2) / (g / 2)
    innen, aussen = .76, .93
    t = (r - innen) / (aussen - innen)
    farbe = farbkreis(t)
    a = np.clip(np.minimum(t * 5 + .4, (1 - t) * 5 + .4), 0, 1)
    a = a ** 1.5 * .78 + np.exp(-((r - .845) / .07) ** 2) * .16
    w = np.arctan2(y - g / 2, x - g / 2)
    a *= .74 + .26 * np.sin(w * 3 + 1.2) * np.sin(w * 5)
    a *= np.clip((1 - r) * 14, 0, 1)
    bild = np.dstack([farbe, np.clip(a, 0, 1) * 255]).astype('uint8')
    return Image.fromarray(bild, 'RGBA')


os.makedirs(ZIEL, exist_ok=True)
Image.fromarray(mensch(meer(himmel())).astype('uint8')).save(os.path.join(ZIEL, 'grund.webp'), quality=88, method=6)
bogen().resize((720, 720), Image.LANCZOS).save(os.path.join(ZIEL, 'bogen.webp'), quality=86, method=6)
