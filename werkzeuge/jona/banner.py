# Malt das Event-Banner „Jona und der große Fisch“ (1.33.0, 1440×720) aus den Comic-Bildern: Sturmhimmel in der Dämmerung, Blitz in
# der Ferne, hohe Wellen mit Gischt, links der Leuchtturm mit Lichtkegel, rechts das Schiff, in der Mitte springt der Wal (für den
# runden Knopf). Nachbau von werkzeuge/babel/banner.py. export.py macht daraus Banner + Knopf.
# Aufruf: python banner.py <rohordner>
import math
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R, B, H = sys.argv[1], 1440, 720
q = random.Random(5)


def verlauf(o, u, h):
    k = np.linspace(0, 1, h)[:, None, None]
    return Image.fromarray(np.broadcast_to(np.array(o) * (1 - k) + np.array(u) * k, (h, B, 3)).astype('uint8').copy()).convert('RGBA')


def flaeche(bild, punkte, o, u, y0, y1):
    m = Image.new('L', (B, H), 0)
    ImageDraw.Draw(m).polygon(punkte, fill=255)
    v = Image.new('RGBA', (B, H))
    v.paste(verlauf(o, u, y1 - y0), (0, y0))
    bild.paste(v, (0, 0), m.filter(ImageFilter.GaussianBlur(1)))


def drauf(bild, ebene):
    return Image.alpha_composite(bild, ebene)


# Himmel: oben dunkles Petrol, zum Horizont hin Türkis und hinter dem Wal ein warmer Riss in den Wolken
c = Image.new('RGBA', (B, H))
c.paste(verlauf((26, 46, 82), (52, 104, 132), 300), (0, 0))
c.paste(verlauf((52, 104, 132), (232, 158, 110), 200), (0, 300))
c.paste(verlauf((232, 158, 110), (232, 158, 110), 220), (0, 500))
yy, xx = np.mgrid[0:H, 0:B]
r = np.hypot((xx - 720) * .8, yy - 380)
g = Image.new('RGBA', (B, H), (255, 214, 140, 0))
g.putalpha(Image.fromarray((np.clip(1 - r / 520, 0, 1) ** 1.7 * 235).astype('uint8')))
c = drauf(c, g)
z = ImageDraw.Draw(c)
for x, y, s, f in ((150, 90, 1.25, (58, 78, 112)), (520, 54, 1.0, (64, 88, 122)), (930, 70, 1.1, (60, 82, 118)), (1300, 110, 1.3, (54, 72, 106)),
                   (330, 200, .9, (86, 118, 146)), (1120, 220, .95, (90, 122, 150))):  # dicke Sturmwolken
    for dx, dy, k in ((-120, 18, 60), (-50, -14, 84), (40, -4, 76), (122, 20, 58), (10, 28, 70)):
        z.ellipse((x + (dx - k) * s, y + (dy - k * .72) * s, x + (dx + k) * s, y + (dy + k * .72) * s), fill=f + (255,))
    hell = tuple(min(255, v + 26) for v in f)
    for dx, dy, k in ((-56, -26, 50), (36, -16, 44)):
        z.ellipse((x + (dx - k) * s, y + (dy - k * .6) * s, x + (dx + k) * s, y + (dy + k * .5) * s), fill=hell + (255,))
    z.rounded_rectangle((x - 170 * s, y + 20 * s, x + 170 * s, y + 66 * s), 24, fill=f + (255,))
# Blitz in der Ferne (rechts), mit Leuchten
blitz = Image.new('RGBA', (B, H), (0, 0, 0, 0))
zb = ImageDraw.Draw(blitz)
pts = [(1205, 150), (1178, 222), (1200, 226), (1166, 318), (1232, 206), (1208, 202), (1236, 150)]
zb.polygon(pts, fill=(255, 250, 200, 255))
hof = Image.new('RGBA', (B, H), (255, 240, 170, 0))
hof.putalpha(blitz.getchannel('A').filter(ImageFilter.GaussianBlur(18)).point(lambda v: min(255, v * 2)))
c = drauf(drauf(c, hof), blitz)
# Regen: schräge helle Striche
regen = Image.new('RGBA', (B, H), (0, 0, 0, 0))
zr = ImageDraw.Draw(regen)
for i in range(240):
    x, y, l = q.uniform(-100, B), q.uniform(0, H * .78), q.uniform(18, 34)
    zr.line((x, y, x + l * .35, y + l), fill=(220, 240, 255, 70), width=2)
c = drauf(c, regen)


def welle(y, a, lg, ph, f_o, f_u, y1=H, schaum=True):
    """Wellenkamm: runde Berge, spitze Täler, dazu eine lange zweite Welle, damit es nicht wie ein Muster aussieht;
    Schaumkante nur auf den Bergen, dort fliegen Gischtflocken."""
    h = lambda x: abs(math.sin((x / lg + ph) * math.pi)) ** .65 * (.75 + .25 * math.sin(x / (lg * 2.7) + ph * 5))
    kurve = [(x, y - a * h(x)) for x in range(0, B + 1, 6)]
    flaeche(c, [(0, y1)] + kurve + [(B, y1)], f_o, f_u, round(y - a) - 2, y1)
    s = Image.new('RGBA', (B, H), (0, 0, 0, 0))
    if not schaum:
        return s
    d = ImageDraw.Draw(s)
    for i in range(len(kurve) - 1):
        (x0, y0), (x2, y2) = kurve[i], kurve[i + 1]
        if h(x0) > .45:  # Schaum nur oben auf dem Berg
            d.line((x0, y0 + 2, x2, y2 + 2), fill=(232, 252, 255, 255), width=round(4 + 6 * h(x0)))
    for x, yk in kurve[::5]:
        if h(x) > .86:
            for k in range(3):
                rr, dx, dy = q.uniform(4, 9), q.uniform(-14, 14), q.uniform(6, 22)
                d.ellipse((x + dx - rr, yk - dy - rr, x + dx + rr, yk - dy + rr), fill=(240, 254, 255, 255))
    return s


# Leuchtturm-Kapelle links auf Felsen, Lichtkegel übers Meer
flaeche(c, [(0, 470)] + [(x, 470 - 14 * math.sin(x / 70)) for x in range(0, B + 1, 12)] + [(B, 470), (B, H), (0, H)], (40, 96, 126), (32, 80, 110), 440, H)


def setze(n, x, unten, hoch, spiegel=False, dreh=0, rand=True, schatten=False):
    global c
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    im = im.resize((round(im.width * hoch / im.height), hoch), Image.LANCZOS)
    if spiegel:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if dreh:
        im = im.rotate(dreh, Image.BICUBIC, expand=True)
    v = Image.new('RGBA', (B, H))
    v.paste(im, (round(x - im.width / 2), unten - im.height))
    if rand:
        a = Image.new('RGBA', (B, H), (16, 24, 36, 0))
        a.putalpha(v.getchannel('A').filter(ImageFilter.MaxFilter(5)))
        c = drauf(c, a)
    c = drauf(c, v)


kegel = Image.new('RGBA', (B, H), (0, 0, 0, 0))
k = np.clip(1 - np.hypot(xx - 120, yy - 236) / 700, 0, 1)
w = np.arctan2(yy - 236, xx - 120)
kegel.putalpha(Image.fromarray((np.clip(1 - np.abs(w + .16) / .11, 0, 1) * k * 190).astype('uint8')).filter(ImageFilter.GaussianBlur(6)))
gelb = Image.new('RGBA', (B, H), (255, 236, 160, 0))
gelb.putalpha(kegel.getchannel('A'))
c = drauf(c, gelb)
c = drauf(c, welle(500, 22, 120, .3, (40, 104, 138), (30, 82, 116)))  # ferne See
for x, y, rx, ry, f in ((60, 600, 190, 140, (70, 82, 106)), (230, 640, 170, 110, (84, 98, 122)), (-20, 520, 120, 90, (62, 74, 98))):  # Felsen
    ImageDraw.Draw(c).ellipse((x - rx, y - ry, x + rx, y + ry), fill=f + (255,))
    ImageDraw.Draw(c).ellipse((x - rx * .8, y - ry, x + rx * .5, y - ry * .4), fill=tuple(v + 24 for v in f) + (255,))
setze('jugendgottesdienst', 165, 560, 440)
# Schiff rechts, schräg in den Wellen
setze('ladung-schiff', 1228, 600, 270, dreh=10)
c = drauf(c, welle(585, 50, 230, .62, (48, 150, 176), (28, 104, 140)))
# Der Wal springt in der Mitte (Mitte des Knopfs), darunter Gischt
setze('springwal', 705, 566, 390)
spritz = Image.new('RGBA', (B, H), (0, 0, 0, 0))
d = ImageDraw.Draw(spritz)
for i in range(30):
    w = math.pi * (i / 29)
    x, y = 640 + 190 * math.cos(w), 612 - 70 * math.sin(w) * q.uniform(.6, 1.3)
    rr = q.uniform(10, 22)
    d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(238, 253, 255, 255))
c = drauf(c, spritz)
c = drauf(c, welle(668, 56, 300, .15, (74, 196, 210), (34, 128, 160)))
# Möwen
z = ImageDraw.Draw(c)
for x, y, s in ((470, 180, 1.0), (540, 150, .8), (1010, 250, .9)):
    z.arc((x - 22 * s, y - 10 * s, x, y + 10 * s), 200, 340, fill=(250, 250, 255, 255), width=round(5 * s))
    z.arc((x, y - 10 * s, x + 22 * s, y + 10 * s), 200, 340, fill=(250, 250, 255, 255), width=round(5 * s))
c.convert('RGB').save(f'{R}/banner.png')
