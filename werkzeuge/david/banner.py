# Malt das Event-Banner „David gegen Goliath“ (1.33.0, 1440×720) aus den Comic-Bildern: Morgenhimmel mit Strahlen, grüne Hügel
# mit den Zeltlagern beider Heere, der Bach im Tal Elah, vorn David mit der Schleuder (links-mittig) gegen den riesigen Goliath
# (rechts-mittig). Nachbau von werkzeuge/babel/banner.py. export.py macht daraus Banner + Knopf (Mitte = David und Goliath).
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


c = Image.new('RGBA', (B, H))
c.paste(verlauf((62, 128, 222), (150, 204, 248), 300), (0, 0))
c.paste(verlauf((150, 204, 248), (255, 232, 168), 220), (0, 300))
c.paste(verlauf((255, 232, 168), (255, 232, 168), 200), (0, 520))
yy, xx = np.mgrid[0:H, 0:B]
r = np.hypot(xx - 720, yy - 330)
g = Image.new('RGBA', (B, H), (255, 244, 190, 0))
g.putalpha(Image.fromarray((np.clip(1 - r / 600, 0, 1) ** 1.5 * 235).astype('uint8')))
c = Image.alpha_composite(c, g)
strahl = Image.new('RGBA', (B, H), (255, 250, 214, 0))
w = np.arctan2(yy - 330, xx - 720)
strahl.putalpha(Image.fromarray((np.where(np.sin(w * 16) > .15, 1, 0) * np.clip(1 - r / 820, 0, 1) * 58).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
c = Image.alpha_composite(c, strahl)
z = ImageDraw.Draw(c)
for x, y, s in ((190, 110, 1.0), (1240, 140, 1.1), (470, 52, .6), (1010, 60, .55)):  # Wolken
    for dx, dy, q in ((-70, 14, 44), (-20, -6, 60), (44, 4, 50), (92, 20, 34)):
        z.ellipse((x + (dx - q) * s, y + (dy - q * .7) * s, x + (dx + q) * s, y + (dy + q * .7) * s), fill=(255, 255, 255, 255))
    z.rounded_rectangle((x - 116 * s, y + 14 * s, x + 128 * s, y + 46 * s), 18, fill=(232, 242, 255, 255))
kurve = lambda y, a, f, p: [(0, H)] + [(x, y + a * math.sin(x / B * f + p)) for x in range(0, B + 1, 12)] + [(B, H)]
flaeche(c, kurve(400, 30, 6, .9), (138, 188, 170), (112, 166, 146), 350, H)  # ferne Hügel
# die beiden Hügel der Heere, dazwischen das Tal
links = [(0, H), (0, 380)] + [(x, 380 + 120 * (x / 640) ** 2.2) for x in range(0, 661, 10)] + [(660, H)]
rechts = [(B, H), (B, 360)] + [(B - x, 360 + 130 * (x / 660) ** 2.2) for x in range(0, 681, 10)] + [(B - 680, H)]
flaeche(c, links, (122, 198, 78), (86, 160, 56), 370, H)
flaeche(c, rechts, (118, 194, 76), (84, 156, 54), 350, H)
flaeche(c, kurve(560, 14, 9, 1.4), (132, 206, 82), (96, 170, 58), 540, H)  # Talboden
# der Bach: schlängelt sich vom Horizont nach vorn, glatte Kiesel am Ufer
bach = lambda t: (720 + 70 * math.sin(t * 5.5 + .3) * t, 540 + 180 * t ** 1.3)
z = ImageDraw.Draw(c)
for breite, farbe in ((1.0, (36, 128, 196)), (.66, (72, 176, 232)), (.30, (150, 224, 250))):
    pts = [(bach(t)[0] - (8 + 120 * t) * breite, bach(t)[1]) for t in np.linspace(0, 1, 40)]
    pts += [(bach(t)[0] + (8 + 120 * t) * breite, bach(t)[1]) for t in np.linspace(1, 0, 40)]
    z.polygon(pts, fill=farbe + (255,))
q = random.Random(4)
for i in range(46):
    t = q.uniform(.15, 1.0)
    x, y = bach(t)
    s = q.choice((-1, 1))
    x += s * (8 + 120 * t) * q.uniform(.95, 1.25)
    rr = 4 + 10 * t * q.uniform(.7, 1.2)
    z.ellipse((x - rr * 1.4, y - rr * .5, x + rr * 1.4, y + rr * .9), fill=(70, 84, 110, 255))
    z.ellipse((x - rr * 1.4, y - rr * .8, x + rr * 1.4, y + rr * .6), fill=q.choice(((150, 168, 198, 255), (176, 186, 206, 255), (196, 204, 222, 255))))
for t, l in ((.35, 30), (.6, 60), (.85, 90)):
    x, y = bach(t)
    z.rounded_rectangle((x - l / 2, y, x + l / 2, y + 6), 3, fill=(236, 252, 255, 255))


# Gras und Blumen auf der Wiese (vor den Figuren gemalt, nicht im Bach)
z = ImageDraw.Draw(c)
q = random.Random(7)
for i in range(80):
    x, y = q.uniform(0, B), q.uniform(590, 715)
    if 480 < x < 960:
        continue
    if i % 4 == 0:
        f = q.choice(((255, 250, 236), (255, 206, 60), (236, 80, 70)))
        for dx, dy in ((-4, 0), (4, 0), (0, -4), (0, 4)):
            z.ellipse((x + dx - 4, y + dy - 4, x + dx + 4, y + dy + 4), fill=f + (255,))
        z.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(255, 190, 40, 255))
    else:
        for k, h in ((-1, 12), (1, 13), (0, 18)):
            z.polygon([(x + k * 5 - 4, y), (x + k * 5 + 4, y), (x + k * 10, y - h)], fill=(58, 128, 44, 255) if k else (150, 214, 84, 255))


def setze(n, x, unten, hoch, spiegel=False, schatten=120):
    global c
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    im = im.resize((round(im.width * hoch / im.height), hoch), Image.LANCZOS)
    if spiegel:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if schatten:
        s = Image.new('L', (B, H), 0)
        ImageDraw.Draw(s).ellipse((x - im.width * .5, unten - hoch * .07, x + im.width * .5, unten + hoch * .05), fill=schatten)
        d = Image.new('RGBA', (B, H), (20, 50, 30, 0))
        d.putalpha(s.filter(ImageFilter.GaussianBlur(8)))
        c = Image.alpha_composite(c, d)
    v = Image.new('RGBA', (B, H))
    v.paste(im, (round(x - im.width / 2), unten - hoch))
    a = Image.new('RGBA', (B, H), (30, 30, 24, 0))
    a.putalpha(v.getchannel('A').filter(ImageFilter.MaxFilter(5)))
    c = Image.alpha_composite(Image.alpha_composite(c, a), v)


# hinten: Lager der Israeliten (links) und der Philister (rechts)
setze('fahne', 40, 420, 150)
setze('jugendgottesdienst', 180, 470, 190)
setze('zelt', 340, 470, 100)
setze('zelt', 1110, 455, 96, True)
setze('zelt2', 1255, 440, 132)
setze('fahne', 1395, 430, 140, True)
setze('palisade', 990, 478, 62)
# vorn: Ölbäume, Schafe, Steine, David und Goliath
setze('olivenbaum', 80, 716, 330)
setze('olivenbaum2', 1372, 716, 300)
setze('schafe', 255, 712, 120)
setze('speere', 1205, 690, 170, True)
setze('steinhaufen', 470, 642, 56)
setze('banner-goliath', 905, 652, 560)
setze('banner-david', 572, 630, 262)
# Schwung der Schleuder um Davids Hand
z = ImageDraw.Draw(c)
for i, (rr, br) in enumerate(((58, 7), (76, 5))):
    z.arc((598 - rr, 426 - rr * .85, 598 + rr, 426 + rr * .85), 188 - 8 * i, 318 + 8 * i, fill=(255, 255, 240, 255), width=br)
c.convert('RGB').save(f'{R}/banner.png')
