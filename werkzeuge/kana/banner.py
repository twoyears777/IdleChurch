# Malt das Event-Banner „Die Hochzeit zu Kana“ (1.34.0, 1440×720) aus den Comic-Bildern: Abendhimmel (oben lila Dämmerung mit
# ersten Sternen, am Horizont Abendrot), Hügel mit weißen Dorfhäusern, Lampion-Ketten, in der Mitte das Brautpaar unter dem
# Baldachin (Mitte des runden Knopfs), links Weinstock und Tanzpaar, rechts Festtafel und Musikanten, vorn die steinernen Krüge.
# Nachbau von werkzeuge/speisung/banner.py. export.py macht daraus Banner + Knopf. Aufruf: python banner.py <rohordner>
import math
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R, B, H = sys.argv[1], 1440, 720


def verlauf(o, u, h):
    k = np.linspace(0, 1, h)[:, None, None]
    return Image.fromarray(np.broadcast_to(np.array(o) * (1 - k) + np.array(u) * k, (h, B, 3)).astype('uint8').copy()).convert('RGBA')


def flaeche(bild, punkte, o, u, y0, y1):
    m = Image.new('L', (B, H), 0)
    ImageDraw.Draw(m).polygon(punkte, fill=255)
    v = Image.new('RGBA', (B, H))
    v.paste(verlauf(o, u, y1 - y0), (0, y0))
    bild.paste(v, (0, 0), m.filter(ImageFilter.GaussianBlur(1)))


def schein(bild, x, y, r, farbe, stark, hoch=1.0):
    yy, xx = np.mgrid[0:H, 0:B]
    g = Image.new('RGBA', (B, H), farbe + (0,))
    g.putalpha(Image.fromarray((np.clip(1 - np.hypot(xx - x, (yy - y) / hoch) / r, 0, 1) ** 1.6 * stark).astype('uint8')))
    return Image.alpha_composite(bild, g)


c = Image.new('RGBA', (B, H))
c.paste(verlauf((46, 40, 104), (118, 78, 150), 170), (0, 0))      # lila Dämmerung oben
c.paste(verlauf((118, 78, 150), (236, 120, 120), 140), (0, 170))   # Abendrot
c.paste(verlauf((236, 120, 120), (255, 186, 120), 90), (0, 310))
c = schein(c, 720, 380, 700, (255, 196, 120), 200, .55)
q = random.Random(9)
z = ImageDraw.Draw(c)
for i in range(46):  # erste Sterne
    x, y = q.randrange(0, B), q.randrange(4, 190)
    r = q.choice((1.5, 2, 2.5, 3.5))
    a = round(255 * (1 - y / 230))
    z.ellipse((x - r, y - r, x + r, y + r), fill=(255, 246, 220, a))
    if r > 3:
        z.line((x - 8, y, x + 8, y), fill=(255, 246, 220, a // 2), width=2)
        z.line((x, y - 8, x, y + 8), fill=(255, 246, 220, a // 2), width=2)
for x, y, s in ((230, 230, 1.0), (1210, 214, 1.1), (520, 268, .55), (960, 250, .6)):  # Wolken im Abendrot
    for dx, dy, r in ((-70, 14, 44), (-20, -6, 60), (44, 4, 50), (92, 20, 34)):
        z.ellipse((x + (dx - r) * s, y + (dy - r * .7) * s, x + (dx + r) * s, y + (dy + r * .7) * s), fill=(255, 178, 160, 255))
    z.rounded_rectangle((x - 116 * s, y + 14 * s, x + 128 * s, y + 46 * s), 18, fill=(250, 150, 150, 255))
    for dx, dy, r in ((-20, -10, 44), (44, 0, 36)):
        z.ellipse((x + (dx - r) * s, y + (dy - r * .6) * s, x + (dx + r) * s, y + (dy + r * .4) * s), fill=(255, 214, 184, 255))
kurve = lambda y, a, f, p, x0=0, x1=B: [(x0, H)] + [(x, y + a * math.sin(x / B * f + p) + 10 * math.sin(x / B * f * 3.1 + p)) for x in range(x0, x1 + 1, 12)] + [(x1, H)]
flaeche(c, kurve(352, 26, 6, .8), (150, 110, 170), (128, 100, 156), 310, 430)  # ferne Hügel
flaeche(c, kurve(392, 20, 8, 2.2), (124, 140, 104), (104, 128, 92), 350, 470)  # Hügel mit dem Dorf


def setze(n, x, unten, hoch, spiegel=False, schatten=120, dunst=0.0, breit=None):
    global c
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    if breit:
        hoch = round(im.height * breit / im.width)
    im = im.resize((round(im.width * hoch / im.height), hoch), Image.LANCZOS)
    if spiegel:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if dunst:  # ferne Häuser im lila Abenddunst
        a = np.asarray(im).astype(float)
        a[..., :3] = a[..., :3] * (1 - dunst) + np.array((176, 150, 176)) * dunst
        im = Image.fromarray(a.astype('uint8'))
    if schatten:
        s = Image.new('L', (B, H), 0)
        ImageDraw.Draw(s).ellipse((x - im.width * .5, unten - hoch * .07, x + im.width * .5, unten + hoch * .05), fill=schatten)
        d = Image.new('RGBA', (B, H), (40, 30, 50, 0))
        d.putalpha(s.filter(ImageFilter.GaussianBlur(8)))
        c = Image.alpha_composite(c, d)
    v = Image.new('RGBA', (B, H))
    v.paste(im, (round(x - im.width / 2), unten - hoch))
    a = Image.new('RGBA', (B, H), (40, 20, 34, 0))
    a.putalpha(v.getchannel('A').filter(ImageFilter.MaxFilter(5 if hoch > 120 else 3)))
    c = Image.alpha_composite(Image.alpha_composite(c, a), v)


# Dorf auf dem Hügel (hinten, im Dunst), jeweils auf der Hügelkante
huegel = lambda x: round(392 + 20 * math.sin(x / B * 8 + 2.2) + 10 * math.sin(x / B * 8 * 3.1 + 2.2))
for x, h in ((150, 80), (420, 70), (1010, 72), (1180, 88)):
    setze('olivenbaum', x, huegel(x) + 16, h, x > 700, 40, .40)
for x, h, sp in ((60, 92, False), (250, 82, True), (350, 74, False), (1090, 78, True), (1270, 94, False), (1395, 84, True)):
    setze('haus', x, huegel(x) + 18, h, sp, 50, .36)
# Festwiese, heller Platz in der Mitte
flaeche(c, kurve(418, 10, 7, 1.1), (122, 170, 72), (92, 150, 60), 400, H)
platz = Image.new('L', (B, H), 0)
ImageDraw.Draw(platz).ellipse((360, 520, 1080, 760), fill=255)
v = Image.new('RGBA', (B, H))
v.paste(verlauf((236, 222, 196), (226, 208, 178), 260), (0, 500))
c.paste(v, (0, 0), platz.filter(ImageFilter.GaussianBlur(3)))
c = schein(c, 720, 560, 420, (255, 206, 130), 150, .55)  # warmes Licht um das Brautpaar
# Lampion-Ketten quer über das Bild
setze('banner-kette', 330, 150, 150, False, 0)
setze('banner-kette', 1110, 156, 150, True, 0)
# links Weinstöcke und Tanzpaar, rechts Festtafel, Musikanten, Gast
setze('weinstock2', 115, 560, 230, False, 70)
setze('laterne', 300, 548, 150, False, 60)
setze('tanz-paar', 420, 600, 190, False, 90)
setze('weinstock', 1340, 590, 280, True, 70)
setze('laterne', 1150, 548, 150, True, 60)
setze('tisch', 1020, 612, 140, True, 90)
setze('tanz-musikant', 1150, 640, 170, False, 90)
setze('musikant', 280, 650, 160, False, 90)
# Mitte: Brautpaar unter dem Baldachin
setze('banner-baldachin', 720, 668, 450, False, 120)
# vorn: Krüge, Blumen, Gast
setze('kruege', 470, 716, 190, False, 110)
setze('blumen', 90, 716, 80, False, 0)
setze('diener', 985, 716, 170, False, 100)
setze('gast', 1320, 716, 190, True, 100)
setze('blumen', 1440 - 160, 720, 70, True, 0)
# Glühen um alle Lichter (Lampions, Fenster)
a = np.asarray(c).astype(float)
hell = ((a[..., 0] > 240) & (a[..., 1] > 170) & (a[..., 2] < 150)).astype('uint8') * 255
gl = Image.fromarray(hell).filter(ImageFilter.GaussianBlur(16))
g = Image.new('RGBA', (B, H), (255, 190, 90, 0))
g.putalpha(gl.point(lambda v: min(255, round(v * 1.6))))
c = Image.alpha_composite(c, g)
c.convert('RGB').save(f'{R}/banner.png')
