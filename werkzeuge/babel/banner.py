# Malt das Event-Banner „Turmbau zu Babel“ (1.31.0, 1440×720) aus den Comic-Bildern: Abendhimmel, Dünen, Euphrat, der große Turm
# mit Kamelen, Palmen und Bauleuten. Nachbau von werkzeuge/arche/banner.py. export.py macht daraus Banner + Knopf.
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
c.paste(verlauf((70, 70, 170), (214, 104, 128), 260), (0, 0))
c.paste(verlauf((214, 104, 128), (255, 184, 92), 260), (0, 260))
g = Image.new('RGBA', (B, H), (255, 226, 130, 0))
yy, xx = np.mgrid[0:H, 0:B]
r = np.hypot(xx - 720, yy - 300)
g.putalpha(Image.fromarray((np.clip(1 - r / 640, 0, 1) ** 1.6 * 240).astype('uint8')))
c = Image.alpha_composite(c, g)
strahl = Image.new('RGBA', (B, H), (255, 240, 180, 0))
w = np.arctan2(yy - 300, xx - 720)
strahl.putalpha(Image.fromarray((np.where(np.sin(w * 16) > .15, 1, 0) * np.clip(1 - r / 780, 0, 1) * 62).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
c = Image.alpha_composite(c, strahl)
z = ImageDraw.Draw(c)
for x, y, s in ((210, 120, 1.0), (1220, 160, 1.1), (480, 60, .6), (1000, 64, .55)):  # Wolken
    for dx, dy, q in ((-70, 14, 44), (-20, -6, 60), (44, 4, 50), (92, 20, 34)):
        z.ellipse((x + (dx - q) * s, y + (dy - q * .7) * s, x + (dx + q) * s, y + (dy + q * .7) * s), fill=(255, 210, 180, 255))
    z.rounded_rectangle((x - 116 * s, y + 14 * s, x + 128 * s, y + 46 * s), 18, fill=(255, 190, 160, 255))
kurve = lambda y, a, f, p: [(0, H)] + [(x, y + a * math.sin(x / B * f + p)) for x in range(0, B + 1, 12)] + [(B, H)]
flaeche(c, kurve(420, 34, 7, .6), (176, 104, 130), (150, 92, 110), 360, 520)  # ferne Dünen
for x0, h0 in ((140, 60), (250, 44), (1150, 56), (1270, 40)):  # Lehmhäuser am Horizont
    ImageDraw.Draw(c).rectangle((x0 - 40, 440 - h0, x0 + 40, 470), fill=(150, 88, 100, 255))
    ImageDraw.Draw(c).rectangle((x0 - 46, 436 - h0, x0 + 46, 444 - h0), fill=(130, 74, 90, 255))
flaeche(c, kurve(470, 26, 10, 2.2), (226, 160, 96), (206, 136, 80), 430, 560)
flaeche(c, [(0, 520), (B, 520), (B, H), (0, H)], (92, 196, 226), (40, 120, 186), 520, H)  # Euphrat
for x, y, l in ((90, 552, 150), (330, 580, 90), (1090, 548, 170), (1290, 590, 110), (640, 560, 120)):
    z = ImageDraw.Draw(c)
    z.rounded_rectangle((x, y, x + l, y + 7), 4, fill=(226, 250, 255, 255))
flaeche(c, kurve(620, 20, 7, 2.6), (244, 206, 140), (218, 166, 98), 590, H)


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


setze('palme', 140, 640, 300)
setze('palme2', 1330, 650, 280)
setze('jugendgottesdienst', 720, 650, 560)
setze('kamel', 330, 690, 260)
setze('kran', 1110, 640, 230, True)
setze('maurer', 520, 700, 150)
setze('baumeister', 905, 704, 160)
setze('kamelin', 1215, 700, 200, True)
setze('ziegelstapel', 220, 712, 100)
c.convert('RGB').save(f'{R}/banner.png')
