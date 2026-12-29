# Baut das Wimmelbild „Finde die Sprachpaare“ (Event Turmbau zu Babel, 1.31.0, Nachbau von werkzeuge/arche/wimmel_szene.py) aus den
# Rohbildern von wimmel_figuren.py und bilder.py: assets/events/babel/wimmel/figuren.webp (alle Figuren auf einem Bogen), boden.webp
# (Lehmstadt mit Turm, Oase und Euphrat) und design/wimmelbild-szene-babel.js (Ausschnitte, Plätze, Laufwege, geprüfte Verstecke).
# Gesucht werden Bauleute statt Tiere; im Code heißen sie weiter „Tiere“, damit js/ansicht/wimmelbild.js für beide Events gilt.
# Aufruf: python wimmel_szene.py <rohordner-figuren> <rohordner-gebaeude> [vorschau.png]
import json
import math
import os
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROH, HAUS = sys.argv[1], sys.argv[2]
W = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ZIEL = os.path.join(W, 'assets/events/babel/wimmel')
os.makedirs(ZIEL, exist_ok=True)
B, H = 1200, 1560          # Größe der Welt (Punkte)
FEIN, BODEN = 2.2, 1.5     # Bildpunkte je Punkt: Figuren, Boden
JE = 40                    # Punkte je Modell-Einheit (Rohbilder: 130)
FUSS = (280, 500)
ARCHE = (600, 486)         # Fuß der Treppe am Turm: hierhin laufen die gefundenen Paare
q = random.Random(12)

TIERE = {n: 1.0 for n in ('maurer', 'ziegler', 'wasser', 'baecker', 'schreiber', 'musiker', 'toepfer', 'hirte', 'gaertner', 'seiler', 'zimmerer', 'fackel', 'koechin', 'haendler', 'waescher')}
LEUTE = ['winker', 'jublerin', 'traeger', 'traegerin', 'zimmermann', 'fegerin', 'esser', 'angler', 'ruferin', 'laeufer', 'laeuferin', 'kind1', 'kind2', 'kind3', 'schlaefer', 'baumeister']
DINGE = {'busch': 1.05, 'zelt1': 1.15, 'zelt2': 1.15, 'zelt3': 1.15, 'wagen': 1.05, 'waesche': 1.05, 'palme': 1.0, 'palme2': 1.0, 'heuhaufen': 1.05, 'kruege': 1.0, 'ziegelstapel': 1.0, 'schilf': 1.0, 'korb': .85,
         'sandstein': 1.0, 'fackelstab': 1.0, 'brennofen': 1.0, 'kamel': .74, 'kamelin': .74, 'truhe': 1.6, 'truheauf': 1.6}
HAEUSER = {'kirchencafe': 205, 'lobpreis': 185, 'pfadfinder': 205, 'bibel': 190, 'kran': 120}
# Arche-Namen der Zonen → Babel-Dinge
STATT = {'beerenbusch': 'busch', 'blumen': 'busch', 'faesser': 'kruege', 'kistenturm': 'ziegelstapel', 'felsen': 'sandstein', 'olivenbaum': 'palme2', 'zypresse': 'palme2',
         'kiste': 'korb', 'holzstapel': 'ziegelstapel', 'laterne': 'fackelstab', 'lagerfeuer': 'brennofen', 'noah': 'baumeister'}


# ---------- Figurenbogen ----------
def aufhellen(im, k=1.13):
    a = np.asarray(im).astype(float)
    a[..., :3] = 255 * (a[..., :3] / 255) ** (1 / k)
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')


def fertig(im, fx, fy, f, boden=True):
    """Auf Zielgröße bringen, dunkle Kante und Schatten am Fuß dazu. Rückgabe Bild, Fußpunkt."""
    r = 12
    im = aufhellen(im.convert('RGBA')).resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    out = Image.new('RGBA', (im.width + 2 * r, im.height + 2 * r))
    a = Image.new('L', out.size, 0)
    a.paste(im.getchannel('A'), (r, r))
    fx, fy = fx * f + r, fy * f + r
    if boden:
        bb = im.getbbox()
        u = np.asarray(im.getchannel('A'))[max(0, bb[3] - round(26 * f / .67)):bb[3]] > 60
        xs = np.where(u.any(0))[0]
        l, re = xs.min() + r, xs.max() + r
        hh = max(6, min(16, (re - l) * .16))
        s = Image.new('L', out.size, 0)
        ImageDraw.Draw(s).ellipse((l - 5, bb[3] + r - hh * 1.4, re + 7, bb[3] + r + hh * .55), fill=125)
        g = Image.new('RGBA', out.size, (24, 34, 30, 0))
        g.putalpha(s.filter(ImageFilter.GaussianBlur(3)))
        out = g
    k = Image.new('RGBA', out.size, (38, 20, 22, 0))
    k.putalpha(a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6)))
    v = Image.new('RGBA', out.size)
    v.paste(im, (r, r))
    out = Image.alpha_composite(Image.alpha_composite(out, k), v)
    bb = out.getchannel('A').point(lambda p: 255 if p > 6 else 0).getbbox()
    return out.crop(bb), fx - bb[0], fy - bb[1]


teile = {}
for n, k in {**TIERE, **{m: 1.0 for m in LEUTE}, **DINGE}.items():
    for b in ('a', 'b'):
        p = f'{ROH}/{n}-{b}.png'
        if os.path.exists(p):
            teile[n + ('' if b == 'a' else '2')] = fertig(Image.open(p), *FUSS, JE * k * FEIN / 130)
# Farbvarianten: kühle Kleiderfarben (blau, grün, türkis, lila) auf andere Farben drehen, Haut und Holz bleiben
VARIANTEN = {'esser': ('esserL', 95), 'traeger': ('traegerG', -95), 'traegerin': ('traegerinB', 95), 'kind2': ('kind2L', 65), 'kind3': ('kind3B', 100), 'laeuferin': ('laeuferinG', -60), 'fegerin': ('fegerinB', -75)}
for n, (neu, grad) in VARIANTEN.items():
    for b in ('', '2'):
        im, fx, fy = teile[n + b]
        h, s, v = im.convert('RGB').convert('HSV').split()
        h, s = np.asarray(h).astype(int), np.asarray(s)
        k = (h > 52) & (h < 222) & (s > 70)
        h = np.where(k, (h + round(grad * 255 / 360)) % 256, h).astype('uint8')
        neues = Image.merge('HSV', (Image.fromarray(h), Image.fromarray(s), v)).convert('RGBA')
        neues.putalpha(im.getchannel('A'))
        teile[neu + b] = (neues, fx, fy)
LEUTE += [v[0] for v in VARIANTEN.values()]
for n, b in HAEUSER.items():
    im = Image.open(f'{HAUS}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    teile[n] = fertig(im, im.width / 2, im.height * .955, b * FEIN / im.width)
BREIT = 2048
x = y = zeile = 0
lage = {}
for n in sorted(teile, key=lambda n: -teile[n][0].height):
    w, h = teile[n][0].size
    if x + w > BREIT:
        x, y, zeile = 0, y + zeile + 2, 0
    lage[n] = (x, y)
    x, zeile = x + w + 2, max(zeile, h)
bogen = Image.new('RGBA', (BREIT, y + zeile))
for n, (a, b) in lage.items():
    bogen.paste(teile[n][0], (a, b))
bogen.save(f'{ZIEL}/figuren.webp', 'WEBP', quality=84, method=6)
print('Bogen', bogen.size, os.path.getsize(f'{ZIEL}/figuren.webp') // 1024, 'KB')

# ---------- Landschaft ----------
WEGE = [[(600, 470), (592, 610), (520, 750), (600, 920), (555, 1110), (640, 1300), (590, 1600)],
        [(-60, 800), (130, 770), (320, 770), (520, 750)], [(600, 920), (760, 890), (980, 880), (1260, 930)], [(555, 1110), (400, 1170), (200, 1180), (-60, 1140)]]
SEE = (965, 1335, 235, 150)


def kurve(p, n=26):
    out = []
    p = [p[0]] + p + [p[-1]]
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out + [p[-2]]


KURVEN = [kurve(p) for p in WEGE]


def kacheln(n):
    k = Image.open(f'{W}/assets/events/babel/welt/{n}.webp').convert('RGB')
    k = k.resize((round(430 * BODEN),) * 2, Image.LANCZOS)
    out = Image.new('RGB', (round(B * BODEN), round(H * BODEN)))
    for a in range(0, out.width, k.width):
        for b in range(0, out.height, k.height):
            out.paste(k, (a, b))
    return out


def maske(male, weich=1.2):
    m = Image.new('L', (round(B * BODEN), round(H * BODEN)), 0)
    male(ImageDraw.Draw(m))
    return m.filter(ImageFilter.GaussianBlur(weich))


S = BODEN
def weg(b):
    def m(d):
        for i, k in enumerate(KURVEN):
            for p, (px, py) in enumerate(k):
                r = (b + 3 * math.sin(p * .7 + i)) * S
                d.ellipse((px * S - r, py * S - r * .72, px * S + r, py * S + r * .72), fill=255)
    return m


def see(k):
    def m(d):
        d.polygon([((SEE[0] + SEE[2] * k * (1 + .06 * math.sin(3 * w) + .04 * math.sin(5 * w + 1)) * math.cos(w)) * S, (SEE[1] + SEE[3] * k * (1 + .06 * math.sin(3 * w) + .05 * math.sin(4 * w)) * math.sin(w)) * S) for w in (i * math.pi / 60 for i in range(120))], fill=255)
    return m


def ufer(dy, a=9):
    return lambda d: d.polygon([(0, 0)] + [(px * S, (dy + a * math.sin(px / 75) + a * .5 * math.sin(px / 31 + 2)) * S) for px in range(0, B + 11, 10)] + [(B * S, 0)], fill=255)


def male(bild, farbe, m):
    bild.paste(farbe if isinstance(farbe, Image.Image) else Image.new('RGB', bild.size, farbe), (0, 0), m)


land = kacheln('wiese')
sand = kacheln('weg')
yy = np.linspace(0, 1, land.height)[:, None, None]
land = Image.fromarray((np.asarray(land) * (1.0 + .06 * (1 - yy))).clip(0, 255).astype('uint8'))
male(land, (176, 120, 70), maske(weg(31)))
male(land, (130, 64, 40), maske(weg(28)))
male(land, sand, maske(weg(25)))
for k, f in ((1.13, (96, 150, 60)), (1.10, (214, 164, 100)), (1.0, (232, 250, 250)), (.965, (52, 168, 206)), (.80, (66, 188, 220)), (.52, (98, 206, 230))):
    male(land, sand if k == 1.10 else f, maske(see(k)))
# Ufer, Euphrat, Abendhimmel, ferne Lehmstädte, Abendsonne
male(land, (176, 120, 70), maske(ufer(404)))
male(land, sand, maske(ufer(396)))
for d, f in ((338, (236, 252, 250)), (331, (58, 172, 208)), (300, (44, 150, 196)), (262, (34, 126, 180))):
    male(land, f, maske(ufer(d)))
himmel = np.zeros((round(232 * S), land.width, 3))
t = np.linspace(0, 1, himmel.shape[0])[:, None]
himmel[:] = (np.array((96, 84, 178)) * (1 - t) ** 1.4 + np.array((255, 178, 108)) * (1 - (1 - t) ** 1.4))[:, None, :]
himmel = Image.fromarray(himmel.astype('uint8'))
sonne = Image.new('RGBA', himmel.size)
z = ImageDraw.Draw(sonne)
for r, f in ((150, (255, 226, 140, 70)), (110, (255, 214, 120, 110)), (78, (255, 236, 170, 255))):
    z.ellipse(((600 - r) * S, (160 - r) * S, (600 + r) * S, (160 + r) * S), fill=f)
sonne = sonne.filter(ImageFilter.GaussianBlur(3))
himmel.paste(sonne, (0, 0), sonne)
z = ImageDraw.Draw(himmel)
for px, b, h, f in ((140, 120, 58, (150, 88, 120)), (330, 90, 40, (160, 96, 124)), (880, 100, 46, (158, 94, 122)), (1080, 130, 66, (146, 84, 118))):  # ferne Stufentürme
    u = 232
    for k in range(4):
        bb, hh = b * (1 - k * .22), h * (k + 1) / 4
        z.rectangle((int((px - bb) * S), int((u - hh) * S), int((px + bb) * S), int(u * S)), fill=tuple(round(c * (1 - k * .04)) for c in f))
for px, b in ((60, 60), (240, 50), (470, 40), (760, 44), (980, 52), (1170, 60)):  # flache Lehmhäuser
    z.rectangle((int((px - b) * S), int((232 - 24) * S), int((px + b) * S), int(232 * S)), fill=(170, 100, 112))
wk = Image.new('L', himmel.size, 0)
z = ImageDraw.Draw(wk)
for px, py, k in ((90, 60, 1.0), (330, 34, .7), (870, 40, .9), (1120, 84, 1.0), (700, 26, .6)):
    for dx, dy, r in ((-38, 6, 18), (-14, -4, 25), (16, -2, 23), (40, 7, 16)):
        z.ellipse(tuple(v * S for v in (px + (dx - r) * k, py + (dy - r) * k, px + (dx + r) * k, py + (dy + r) * k)), fill=235)
    z.rectangle(tuple(v * S for v in (px - 60 * k, py + 12 * k, px + 60 * k, py + 40 * k)), fill=0)
himmel.paste(Image.new('RGB', himmel.size, (255, 214, 196)), (0, 0), wk.filter(ImageFilter.GaussianBlur(1.2)))
land.paste(himmel, (0, 0))
z = ImageDraw.Draw(land)
for _ in range(46):  # Wellen
    px, py = q.uniform(0, B), q.uniform(244, 322)
    l = 8 + (py - 240) * .22
    z.line([(int((px - l) * S), int(py * S)), (int((px + l) * S), int(py * S))], fill=(150, 222, 236), width=round(2.4 * S))
for _ in range(16):
    w, r = q.uniform(0, 6.28), q.uniform(.15, .8)
    px, py = SEE[0] + SEE[2] * r * math.cos(w), SEE[1] + SEE[3] * r * math.sin(w)
    z.line([(int((px - 13) * S), int(py * S)), (int((px + 13) * S), int(py * S))], fill=(190, 240, 246), width=round(2.4 * S))
# Turm mit Schatten fest im Boden
im = Image.open(f'{HAUS}/jugendgottesdienst.png').convert('RGBA')
im = im.crop(im.getbbox())
im, fx, fy = fertig(im, im.width / 2, im.height * .965, 440 * S / im.width)
sch = Image.new('L', land.size, 0)
ImageDraw.Draw(sch).ellipse(tuple(v * S for v in (400, 420, 812, 492)), fill=130)
male(land, (60, 44, 60), sch.filter(ImageFilter.GaussianBlur(10)))
land.paste(im, (round(ARCHE[0] * S - fx), round((ARCHE[1] - 4) * S - fy)), im)
land.save(f'{ZIEL}/boden.webp', 'WEBP', quality=82, method=6)
print('Boden', land.size, os.path.getsize(f'{ZIEL}/boden.webp') // 1024, 'KB')

# ---------- Plätze ----------
WEGPUNKTE = np.array([p for k in KURVEN for p in k])


def am_weg(px, py, r=34):
    return (np.hypot(WEGPUNKTE[:, 0] - px, (WEGPUNKTE[:, 1] - py) / .72) < r).any()


def im_see(px, py, k=1.08):
    return math.hypot((px - SEE[0]) / (SEE[2] * k), (py - SEE[1]) / (SEE[3] * k)) < 1


plaetze = []  # name, x, y, gespiegelt


def breite(n):
    return teile[n][0].width / FEIN


def frei(n, px, py, eng):
    b = breite(n) * .5
    for m, a, c, _ in plaetze:
        if abs(px - a) < (b + breite(m) * .5) * eng and abs(py - c) < (15 + (b + breite(m) * .5) * .17) * eng:
            return False
    return True


def fest(*liste):
    for n, px, py, *s in liste:
        plaetze.append((n, px, py, bool(s and s[0])))


fest(('kirchencafe', 205, 706), ('lobpreis', 985, 742), ('pfadfinder', 180, 1090), ('bibel', 850, 1118), ('kran', 1090, 520), ('baumeister', 690, 512), ('angler', 742, 1330), ('angler', 905, 1196), ('angler', 1080, 1500, 1), ('brennofen', 330, 1400),
     ('zimmermann', 380, 500), ('ziegelstapel', 300, 470), ('zimmermann', 822, 500, 1), ('ziegelstapel', 905, 478, 1), ('fackelstab', 520, 545, 1), ('fackelstab', 676, 600), ('fackelstab', 470, 850), ('fackelstab', 690, 980), ('fackelstab', 470, 1220), ('fackelstab', 720, 1420),
     ('wagen', 345, 830), ('waesche', 160, 1330), ('waesche', 430, 1500), ('truhe', 1110, 1090), ('kamel', 300, 1270), ('kamelin', 1110, 960, 1), ('kamel', 1050, 640, 1))
ZONEN = [  # Bereich, was dort steht (Anzahl)
    ((20, 440, 430, 640), dict(palme=4, kistenturm=3, faesser=3, busch=3, traeger=2, traegerG=2, felsen=3, kiste=4, fegerin=2, winker=1, korb=2, esserL=1, kind3=1, kind2L=2, ruferin=1, blumen=2)),
    ((770, 440, 1180, 640), dict(palme=4, kistenturm=3, felsen=3, faesser=2, beerenbusch=3, traegerin=2, traegerinB=1, laeufer=1, kind3=1, kind3B=2, olivenbaum=2, kiste=3, winker=1, fegerinB=1, blumen=2)),
    ((20, 700, 480, 960), dict(esser=2, esserL=3, korb=6, faesser=4, kistenturm=3, zelt1=2, ruferin=2, winker=2, busch=3, wagen=2, kind2=2, kind3B=2, fegerin=1, fegerinB=1, blumen=3, zypresse=2, traegerin=1, jublerin=1)),
    ((750, 690, 1180, 860), dict(jublerin=5, kind2=3, kind2L=3, winker=3, kind3=2, kind3B=2, ruferin=2, esserL=1, zypresse=3, blumen=4, busch=3, korb=1)),
    ((670, 930, 1185, 1130), dict(heuhaufen=5, olivenbaum=4, beerenbusch=4, korb=4, fegerin=1, fegerinB=1, schlaefer=2, faesser=2, zypresse=2, busch=3, traegerin=1, traegerinB=2, kind3=1, kind2=1, wagen=1, blumen=3)),
    ((20, 960, 490, 1140), dict(olivenbaum=3, holzstapel=2, busch=4, schlaefer=1, felsen=3, kiste=3, winker=1, blumen=3, esser=1, kind2L=2, traegerG=1, beerenbusch=2, fegerin=1, jublerin=1, kistenturm=1)),
    ((20, 1195, 530, 1548), dict(zelt2=3, zelt3=3, zelt1=2, esser=2, esserL=2, schlaefer=3, kind2=2, kind2L=1, kind3=2, faesser=4, busch=5, korb=5, blumen=5, zypresse=3, kistenturm=3, jublerin=2, heuhaufen=1, olivenbaum=3, winker=2, ruferin=1, traegerinB=1, felsen=2, kiste=2)),
    ((670, 1180, 1190, 1550), dict(schilf=14, busch=4, palme=4, felsen=5, blumen=5, beerenbusch=3, winker=2, kind3=2, kind2L=1, esserL=1, korb=2, schlaefer=1)),
    ((650, 1450, 1190, 1555), dict(busch=3, zelt2=2, olivenbaum=2, beerenbusch=3, esser=1, faesser=2, blumen=3, kind3B=1, jublerin=1)),
    ((420, 520, 790, 1550), dict(blumen=12, busch=8, beerenbusch=6, felsen=6, zypresse=4, kind2=2, kind3B=2, winker=1, korb=2, kiste=3)),
]
for (x0, y0, x1, y1), was in ZONEN:
    for n in sorted([STATT.get(m, m) for m, k in was.items() for _ in range(k)], key=lambda m: -breite(m)):
        for v in range(700):
            px, py = q.uniform(x0, x1), q.uniform(y0, y1)
            if am_weg(px, py, 33 if breite(n) < 60 else 26 + breite(n) * .34) or im_see(px, py, 1.12) or (n == 'schilf' and not im_see(px, py, 1.32)) or (abs(px - ARCHE[0]) < 215 and py < 500):
                continue
            if frei(n, px, py, .66 - v * .0003):
                plaetze.append((n, round(px), round(py), q.random() < .5))
                break
plaetze.sort(key=lambda p: p[2])


# ---------- Verstecke: was sieht man von jedem Tier? ----------
def decke(n, s):
    im = teile[n][0].getchannel('A')
    a = im.resize((max(1, round(im.width / FEIN)), max(1, round(im.height / FEIN))), Image.BILINEAR)
    fx = teile[n][1] / FEIN
    if s:
        a, fx = a.transpose(Image.FLIP_LEFT_RIGHT), a.width - fx
    return np.asarray(a) > 128, fx, teile[n][2] / FEIN


DECKEN = {(n, s): decke(n, s) for n in teile for s in (False, True)}
F0 = 150  # halbes Prüffenster


def sicht(px, py, s, dazu):
    zu = np.zeros((2 * F0, 2 * F0), bool)
    for n, a, c, sp in dazu:
        if c <= py:
            continue
        m, fx, fy = DECKEN[(n, sp)]
        l, o = round(a - fx - px + F0), round(c - fy - py + F0)
        x0, y0, x1, y1 = max(0, l), max(0, o), min(2 * F0, l + m.shape[1]), min(2 * F0, o + m.shape[0])
        if x1 > x0 and y1 > y0:
            zu[y0:y1, x0:x1] |= m[y0 - o:y1 - o, x0 - l:x1 - l]
    out = {}
    for t in TIERE:
        m, fx, fy = DECKEN[(t, s)]
        l, o = round(F0 - fx), round(F0 - fy)
        f = ~zu[o:o + m.shape[0], l:l + m.shape[1]] & m
        k = round(m.shape[0] * .5)
        out[t] = (f.sum() / m.sum(), f[:k].sum() / max(1, m[:k].sum()))
    return out


verstecke = []
for v in range(9000):
    if len(verstecke) >= 46:
        break
    n, a, c, _ = q.choice([p for p in plaetze if p[0] not in LEUTE])
    b = breite(n)
    px, py, s = round(a + q.uniform(-.55, .55) * b), round(c - q.uniform(3, 20)), q.random() < .5
    if not (38 < px < B - 38 and 450 < py < H - 14) or am_weg(px, py, 24) or im_see(px, py, 1.03) or (abs(px - ARCHE[0]) < 215 and py < 500):
        continue
    if any(abs(px - e[0]) < 62 and abs(py - e[1]) < 46 for e in verstecke):
        continue
    si = sicht(px, py, s, plaetze)
    g, k = np.array([si[t][0] for t in TIERE]), np.array([si[t][1] for t in TIERE])
    if g.min() > .36 and k.min() > .52 and np.median(g) < (.86 if v < 7000 else .95):
        verstecke.append((px, py, int(s)))
print(len(plaetze), 'feste Figuren,', len(verstecke), 'Verstecke')
assert len(verstecke) >= 2 * 15 + 6

namen = sorted(teile)
A = {n: [*lage[n], *teile[n][0].size, round(teile[n][1], 1), round(teile[n][2], 1)] for n in namen}
mitte = lambda k: [[round(a), round(b)] for a, b in k[::3]]
with open(f'{W}/design/wimmelbild-szene-babel.js', 'w') as f:
    f.write('// ERZEUGT von werkzeuge/babel/wimmel_szene.py – nicht von Hand ändern. Szene des Wimmelbilds „Finde die Sprachpaare“ (js/ansicht/wimmelbild.js).\n'
            '// bilder: Ausschnitt auf figuren.webp [x, y, breite, höhe, fußX, fußY] in Bildpunkten (fein je Punkt); Name + „2“ = zweites Bild.\n'
            '// figuren: [name, x, y, gespiegelt]; verstecke: [x, y, gespiegelt], jede gesuchte Figur dort erkennbar; wege: Laufwege der Leute.\n'
            'export const WIMMEL_SZENE_BABEL = {\n'
            f'  breite: {B}, hoehe: {H}, fein: {FEIN}, ziel: {json.dumps(ARCHE)},\n  bilder: {{\n' + ''.join(f"    {n}: {json.dumps(a)},\n" for n, a in A.items()) + '  },\n'
            '  figuren: [\n' + ''.join(f"    ['{n}', {a}, {c}, {int(s)}],\n" for n, a, c, s in plaetze) + '  ],\n'
            f'  verstecke: {json.dumps(verstecke)},\n  wege: {json.dumps([mitte(k) for k in KURVEN])},\n}};\n')

# ---------- Quest-Bild: zwei gleiche Bauleute (assets/events/babel/ui/quest-paare.webp) ----------
def klein(im, kante, name):
    im = im.crop(im.getbbox())
    im.thumbnail((kante, kante), Image.LANCZOS)
    im.save(f'{W}/assets/events/babel/ui/{name}.webp', 'WEBP', quality=88, method=6)


a = fertig(Image.open(f'{ROH}/wasser-a.png'), *FUSS, .8, False)[0]
b = a.transpose(Image.FLIP_LEFT_RIGHT)
paar = Image.new('RGBA', (a.width * 2 - 30, a.height + 10))
paar.alpha_composite(a, (0, paar.height - a.height))
paar.alpha_composite(b, (a.width - 30, paar.height - b.height))
klein(paar, 160, 'quest-paare')

if len(sys.argv) > 3:  # Vorschau mit zufällig verteilten Tieren
    v = land.resize((B * 2, H * 2), Image.LANCZOS).convert('RGBA')
    ti = [t for t in TIERE for _ in range(2)]
    q.shuffle(ti)
    alle = plaetze + [(t, a, c, s) for t, (a, c, s) in zip(ti, verstecke)]
    for n, a, c, s in sorted(alle, key=lambda p: p[2]):
        im, fx, fy = teile[n]
        g = 2 / FEIN
        if s:
            im, fx = im.transpose(Image.FLIP_LEFT_RIGHT), im.width - fx
        im = im.resize((round(im.width * g), round(im.height * g)))
        v.alpha_composite(im, (max(0, round(a * 2 - fx * g)), max(0, round(c * 2 - fy * g))))
    v.convert('RGB').save(sys.argv[3])
