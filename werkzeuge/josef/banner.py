# Malt das Event-Banner „Josef in Ägypten“ (1.34.0, 1440×720) aus den Comic-Bildern: strahlende Sonne am Ägyptenblau, Pyramiden
# und Dünen am Horizont, blauer Nil mit Papyrusbooten und Lotus, saftig grüne Felder am Ufer, Palmen, Kornspeicher, vorn Josef im
# bunten Mantel mit goldenen Ähren vor der Sonne. Nachbau von werkzeuge/speisung/banner.py. export.py macht daraus Banner + Knopf
# (Mitte = Josef). Aufruf: python banner.py <rohordner>
import math
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R, B, H = sys.argv[1], 1440, 720
SX, SY = 728, 330  # Sonne hinter Josef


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
c.paste(verlauf((40, 118, 214), (110, 186, 240), 220), (0, 0))
c.paste(verlauf((110, 186, 240), (255, 222, 150), 130), (0, 220))
c = schein(c, SX, SY, 640, (255, 226, 140), 230)
yy, xx = np.mgrid[0:H, 0:B]
strahl = Image.new('RGBA', (B, H), (255, 246, 200, 0))
w, r = np.arctan2(yy - SY, xx - SX), np.hypot(xx - SX, yy - SY)
strahl.putalpha(Image.fromarray((np.where(np.sin(w * 18) > .1, 1, 0) * np.clip(1 - r / 820, 0, 1) * 70).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
c = Image.alpha_composite(c, strahl)
z = ImageDraw.Draw(c)
z.ellipse((SX - 118, SY - 118, SX + 118, SY + 118), fill=(255, 236, 160, 255))  # Sonnenscheibe
z.ellipse((SX - 96, SY - 96, SX + 96, SY + 96), fill=(255, 246, 204, 255))
for x, y, s in ((180, 96, .9), (1260, 120, 1.0), (430, 46, .5), (1040, 50, .5)):  # kleine Wolken
    for dx, dy, q in ((-70, 14, 44), (-20, -6, 60), (44, 4, 50), (92, 20, 34)):
        z.ellipse((x + (dx - q) * s, y + (dy - q * .7) * s, x + (dx + q) * s, y + (dy + q * .7) * s), fill=(255, 248, 232, 255))
    z.rounded_rectangle((x - 116 * s, y + 14 * s, x + 128 * s, y + 46 * s), 18, fill=(255, 236, 212, 255))
kurve = lambda y, a, f, p, x0=0, x1=B: [(x0, H)] + [(x, y + a * math.sin(x / B * f + p) + 8 * math.sin(x / B * f * 3.1 + p)) for x in range(x0, x1 + 1, 12)] + [(x1, H)]
flaeche(c, kurve(352, 14, 7, .6), (236, 196, 128), (226, 182, 112), 320, 420)  # Dünen am Horizont


def setze(n, x, unten, hoch, spiegel=False, schatten=120, dunst=0.0, dunstfarbe=(244, 214, 160)):
    global c
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    im = im.resize((round(im.width * hoch / im.height), hoch), Image.LANCZOS)
    if spiegel:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if dunst:  # ferne Teile leicht im Dunst der Wüste
        a = np.asarray(im).astype(float)
        a[..., :3] = a[..., :3] * (1 - dunst) + np.array(dunstfarbe) * dunst
        im = Image.fromarray(a.astype('uint8'))
    if schatten:
        s = Image.new('L', (B, H), 0)
        ImageDraw.Draw(s).ellipse((x - im.width * .5, unten - hoch * .07, x + im.width * .5, unten + hoch * .05), fill=schatten)
        d = Image.new('RGBA', (B, H), (40, 40, 20, 0))
        d.putalpha(s.filter(ImageFilter.GaussianBlur(8)))
        c = Image.alpha_composite(c, d)
    v = Image.new('RGBA', (B, H))
    v.paste(im, (round(x - im.width / 2), unten - hoch))
    a = Image.new('RGBA', (B, H), (40, 22, 18, 0))
    a.putalpha(v.getchannel('A').filter(ImageFilter.MaxFilter(5 if hoch > 120 else 3)))
    c = Image.alpha_composite(Image.alpha_composite(c, a), v)


# Pyramiden am Horizont, hinten im Dunst
setze('pyramide', 250, 372, 150, False, 0, .32)
setze('pyramide', 395, 368, 100, True, 0, .42)
setze('pyramide', 1150, 372, 170, True, 0, .30)
setze('pyramide', 1300, 366, 96, False, 0, .44)
z = ImageDraw.Draw(c)
# Nil: breites Band mit Glitzer, davor grünes Ufer
flaeche(c, kurve(372, 6, 5, 2.0), (70, 170, 226), (30, 110, 196), 360, 500)
q = random.Random(7)
for i in range(30):
    x, y, l = q.randrange(0, B), q.randrange(384, 480), q.randrange(26, 110)
    ImageDraw.Draw(c).rounded_rectangle((x, y, x + l, y + 5), 3, fill=(214, 244, 255, 255))
setze('banner-boot', 300, 452, 150, False, 0)
setze('banner-boot', 560, 446, 96, True, 0, .10)
ufer = [(0, H), (0, 470)] + [(x, 474 + 12 * math.sin(x / 90) + 6 * math.sin(x / 33)) for x in range(0, B + 1, 12)] + [(B, H)]
flaeche(c, ufer, (130, 204, 76), (78, 160, 52), 460, H)
# Felder: grüne Streifen mit dunkleren Furchen, ein paar Sandflecken
for k in range(9):
    y = 500 + k * 26 + k * k * 2.4
    ImageDraw.Draw(c).line([(x, y + 4 * math.sin(x / 120 + k)) for x in range(0, B + 1, 20)], fill=(70, 146, 48, 255), width=3 + k // 2)
for x, y, rx, ry in ((520, 520, 90, 14), (930, 540, 110, 16), (200, 600, 120, 20), (1250, 620, 140, 22)):
    ImageDraw.Draw(c).ellipse((x - rx, y - ry, x + rx, y + ry), fill=(236, 206, 140, 255))
for i in range(40):  # Lotus und kleine Blumen am Ufer
    x, y = q.randrange(0, B), q.randrange(486, 700)
    s = 3 + (y - 480) / 40
    for dx, dy in ((0, -1), (.95, -.3), (.6, .8), (-.6, .8), (-.95, -.3)):
        ImageDraw.Draw(c).ellipse((x + dx * s - s * .7, y + dy * s - s * .7, x + dx * s + s * .7, y + dy * s + s * .7), fill=((255, 150, 190) if i % 3 else (255, 246, 210)) + (255,))
    ImageDraw.Draw(c).ellipse((x - s * .4, y - s * .4, x + s * .4, y + s * .4), fill=(255, 206, 60, 255))
setze('banner-speicher', 1080, 640, 230)
setze('palme2', 1300, 700, 440, True)
setze('palme', 110, 706, 470)
setze('kamel', 420, 610, 190, True, 90)
setze('kuh', 1230, 708, 150, True, 90)
setze('saecke', 300, 712, 120)
setze('kruege', 960, 714, 108)
c = schein(c, SX, 560, 300, (255, 230, 140), 130, .7)  # warmer Schein um Josef
setze('banner-josef', SX, 712, 410)
c.convert('RGB').save(f'{R}/banner.png')
