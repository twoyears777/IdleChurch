# Malt das Event-Banner (1440×720) aus den Comic-Bildern: Abendhimmel, Hügel, See, Arche mit Tieren. export.py macht daraus Banner + Knopf.
# Aufruf: python banner.py <rohordner>
import math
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


c = Image.new('RGBA', (B, H))
c.paste(verlauf((78, 92, 200), (236, 128, 160), 260), (0, 0))
c.paste(verlauf((236, 128, 160), (255, 196, 104), 260), (0, 260))
g = Image.new('RGBA', (B, H), (255, 236, 150, 0))
yy, xx = np.mgrid[0:H, 0:B]
r = np.hypot(xx - 720, yy - 330)
g.putalpha(Image.fromarray((np.clip(1 - r / 620, 0, 1) ** 1.6 * 235).astype('uint8')))
c = Image.alpha_composite(c, g)
strahl = Image.new('RGBA', (B, H), (255, 244, 190, 0))
w = np.arctan2(yy - 330, xx - 720)
strahl.putalpha(Image.fromarray((np.where(np.sin(w * 16) > .15, 1, 0) * np.clip(1 - r / 780, 0, 1) * 62).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
c = Image.alpha_composite(c, strahl)
z = ImageDraw.Draw(c)
for x, y, s in ((210, 130, 1.0), (1210, 170, 1.15), (480, 70, .6), (1010, 70, .55)):  # Wolken
    for dx, dy, q in ((-70, 14, 44), (-20, -6, 60), (44, 4, 50), (92, 20, 34)):
        z.ellipse((x + (dx - q) * s, y + (dy - q * .7) * s, x + (dx + q) * s, y + (dy + q * .7) * s), fill=(255, 214, 190, 255))
    z.rounded_rectangle((x - 116 * s, y + 14 * s, x + 128 * s, y + 46 * s), 18, fill=(255, 196, 170, 255))
kurve = lambda y, a, f, p: [(0, H)] + [(x, y + a * math.sin(x / B * f + p)) for x in range(0, B + 1, 12)] + [(B, H)]
flaeche(c, kurve(400, 46, 9, .6), (122, 104, 190), (96, 130, 176), 340, 520)
flaeche(c, kurve(440, 30, 12, 2.2), (86, 150, 128), (66, 140, 92), 400, 560)
flaeche(c, [(0, 470), (B, 470), (B, H), (0, H)], (92, 208, 232), (38, 128, 190), 470, H)
for x, y, l in ((90, 506, 150), (330, 540, 90), (1090, 500, 170), (1290, 548, 110), (640, 500, 120)):
    z = ImageDraw.Draw(c)
    z.rounded_rectangle((x, y, x + l, y + 7), 4, fill=(226, 250, 255, 255))
flaeche(c, kurve(590, 22, 7, 2.6), (150, 214, 78), (70, 146, 56), 560, H)


def setze(n, x, unten, hoch, spiegel=False):
    global c
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    im = im.resize((round(im.width * hoch / im.height), hoch), Image.LANCZOS)
    if spiegel:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    s = Image.new('L', (B, H), 0)
    ImageDraw.Draw(s).ellipse((x - im.width * .5, unten - hoch * .07, x + im.width * .5, unten + hoch * .05), fill=120)
    d = Image.new('RGBA', (B, H), (30, 40, 40, 0))
    d.putalpha(s.filter(ImageFilter.GaussianBlur(8)))
    c = Image.alpha_composite(c, d)
    v = Image.new('RGBA', (B, H))
    v.paste(im, (round(x - im.width / 2), unten - hoch))
    a = Image.new('RGBA', (B, H), (40, 22, 30, 0))
    a.putalpha(v.getchannel('A').filter(ImageFilter.MaxFilter(5)))
    c = Image.alpha_composite(Image.alpha_composite(c, a), v)


setze('zypresse', 150, 600, 250)
setze('olivenbaum', 1330, 610, 260)
setze('jugendgottesdienst', 720, 640, 590)
setze('giraffe', 330, 650, 370)
setze('elefant', 480, 690, 210)
setze('zebra', 1150, 660, 230, True)
setze('loewe', 985, 692, 190, True)
setze('noah', 865, 700, 170)
setze('widder', 195, 690, 120, True)
setze('taube', 1010, 190, 90, True)
c.convert('RGB').save(f'{R}/banner.png')
