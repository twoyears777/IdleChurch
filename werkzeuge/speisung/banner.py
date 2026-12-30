# Malt das Event-Banner „Die Speisung der 5000“ (1.33.0, 1440×720) aus den Comic-Bildern: goldener Nachmittagshimmel, Berge am
# anderen Ufer, türkiser See Genezareth mit Fischerboot, grüner Hang voller Picknickdecken, vorn der Korb mit fünf Broten und zwei
# Fischen im warmen Schein. Nachbau von werkzeuge/babel/banner.py. export.py macht daraus Banner + Knopf (Mitte = der Korb).
# Aufruf: python banner.py <rohordner>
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
c.paste(verlauf((58, 150, 214), (140, 206, 226), 200), (0, 0))
c.paste(verlauf((140, 206, 226), (255, 214, 140), 160), (0, 200))
c = schein(c, 720, 300, 620, (255, 228, 150), 235)
yy, xx = np.mgrid[0:H, 0:B]
strahl = Image.new('RGBA', (B, H), (255, 244, 196, 0))
w, r = np.arctan2(yy - 300, xx - 720), np.hypot(xx - 720, yy - 300)
strahl.putalpha(Image.fromarray((np.where(np.sin(w * 16) > .15, 1, 0) * np.clip(1 - r / 780, 0, 1) * 58).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
c = Image.alpha_composite(c, strahl)
z = ImageDraw.Draw(c)
for x, y, s in ((200, 110, 1.0), (1230, 150, 1.1), (470, 52, .6), (1010, 60, .55)):  # Wolken
    for dx, dy, q in ((-70, 14, 44), (-20, -6, 60), (44, 4, 50), (92, 20, 34)):
        z.ellipse((x + (dx - q) * s, y + (dy - q * .7) * s, x + (dx + q) * s, y + (dy + q * .7) * s), fill=(255, 246, 226, 255))
    z.rounded_rectangle((x - 116 * s, y + 14 * s, x + 128 * s, y + 46 * s), 18, fill=(255, 232, 206, 255))
kurve = lambda y, a, f, p, x0=0, x1=B: [(x0, H)] + [(x, y + a * math.sin(x / B * f + p) + 10 * math.sin(x / B * f * 3.1 + p)) for x in range(x0, x1 + 1, 12)] + [(x1, H)]
flaeche(c, kurve(318, 30, 6, .3), (150, 132, 186), (128, 120, 172), 280, 400)  # Berge am anderen Ufer
flaeche(c, kurve(346, 16, 9, 1.7), (116, 150, 132), (96, 136, 118), 320, 420)
flaeche(c, [(0, 362), (B, 362), (B, H), (0, H)], (98, 214, 214), (24, 150, 176), 362, 640)  # See Genezareth
q = random.Random(4)
for i in range(26):  # Glitzer auf dem Wasser
    x, y, l = q.randrange(0, B), q.randrange(372, 560), q.randrange(30, 120)
    ImageDraw.Draw(c).rounded_rectangle((x, y, x + l, y + 6), 3, fill=(226, 255, 250, 255))
# Hang links, Ufer rechts, Wiese vorn
hang = [(0, H), (0, 392)] + [(x, 392 + 175 * (x / 1060) ** 1.6 + 8 * math.sin(x / 70)) for x in range(0, 1061, 12)] + [(1060, H)]
flaeche(c, hang, (150, 206, 92), (98, 170, 64), 380, H)
ufer = [(760, H), (760, 640)] + [(x, 600 - 62 * ((x - 760) / 680) ** .8 + 6 * math.sin(x / 50)) for x in range(760, B + 1, 12)] + [(B, H)]
flaeche(c, ufer, (240, 214, 160), (226, 190, 132), 530, H)
flaeche(c, kurve(624, 14, 8, 2.4), (126, 196, 78), (92, 164, 60), 600, H)
c = schein(c, 720, 640, 360, (255, 220, 120), 170, .55)  # Schein um den Korb (das Wunder)


def setze(n, x, unten, hoch, spiegel=False, schatten=120, dunst=0.0):
    global c
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    im = im.resize((round(im.width * hoch / im.height), hoch), Image.LANCZOS)
    if spiegel:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if dunst:  # ferne Gruppen leicht im Dunst des Nachmittags
        a = np.asarray(im).astype(float)
        a[..., :3] = a[..., :3] * (1 - dunst) + np.array((186, 214, 170)) * dunst
        im = Image.fromarray(a.astype('uint8'))
    if schatten:
        s = Image.new('L', (B, H), 0)
        ImageDraw.Draw(s).ellipse((x - im.width * .5, unten - hoch * .07, x + im.width * .5, unten + hoch * .05), fill=schatten)
        d = Image.new('RGBA', (B, H), (30, 40, 40, 0))
        d.putalpha(s.filter(ImageFilter.GaussianBlur(8)))
        c = Image.alpha_composite(c, d)
    v = Image.new('RGBA', (B, H))
    v.paste(im, (round(x - im.width / 2), unten - hoch))
    a = Image.new('RGBA', (B, H), (40, 22, 30, 0))
    a.putalpha(v.getchannel('A').filter(ImageFilter.MaxFilter(5 if hoch > 120 else 3)))
    c = Image.alpha_composite(Image.alpha_composite(c, a), v)


# Picknickgruppen auf dem Hang „wie Beete“, hinten klein, vorn größer
for n, x, u, h, sp in (('decke1', 40, 418, 36, True), ('decke2', 150, 422, 38, False), ('decke1', 262, 428, 38, False), ('decke2', 380, 436, 40, True),
                       ('decke2', 70, 456, 46, False), ('decke1', 190, 462, 48, True), ('decke2', 320, 472, 50, False), ('decke1', 450, 486, 52, False), ('decke2', 590, 502, 54, True), ('decke1', 730, 520, 54, False),
                       ('decke1', 120, 516, 60, False), ('decke2', 270, 528, 62, True), ('decke1', 420, 544, 64, True), ('decke2', 570, 560, 66, False), ('decke1', 720, 578, 66, True)):
    u = max(u, round(392 + 175 * (min(x + .8 * h, 1060) / 1060) ** 1.6 + .5 * h))  # Decke ganz auf dem Hang, nicht im See
    setze(n, x, u, h, sp, 60, max(0, (500 - u) / 260))
setze('karren', 1010, 486, 150, False, 0)
setze('olivenbaum', 120, 690, 400)
setze('feigenbaum', 1340, 700, 380)
setze('decke1', 300, 700, 150)
setze('juenger', 500, 704, 250)
setze('decke2', 1130, 680, 120, True)
setze('koerbe', 960, 708, 170)
setze('blumen', 610, 716, 64, False, 0)
setze('blumen', 860, 718, 58, True, 0)
setze('stand', 728, 712, 290)
c.convert('RGB').save(f'{R}/banner.png')
