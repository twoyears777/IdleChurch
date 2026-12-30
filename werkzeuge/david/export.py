# Macht aus den Rohbildern (bilder.py, banner.py) die Spielbilder des Events „David gegen Goliath“ (1.33.0): assets/events/david/,
# assets/deko/david-*.webp. Nachbau von werkzeuge/babel/export.py (Helfer von dort). Boden und Weg malt boden.py.
# Aufruf: python export.py <rohordner> [name …]  (ohne Namen alles; „ui“ = Kiesel, Banner, Knopf, Quest-Bilder, Truhe, Minispiel-Bilder)
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROH, NUR = sys.argv[1], sys.argv[2:]
W = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
E, D = os.path.join(W, 'assets/events/david'), os.path.join(W, 'assets/deko')
IDS = ['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis']
for d in ['welt', 'ui', 'lichter'] + ['ministries/' + m for m in IDS]:
    os.makedirs(f'{E}/{d}', exist_ok=True)


def soll(n):
    return not NUR or n in NUR


def laden(n):
    im = Image.open(f'{ROH}/{n}.png').convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())


def sichern(im, p, q=88):
    im.save(p, 'WEBP', quality=q, method=6)
    print(os.path.relpath(p, W), im.size, os.path.getsize(p) // 1024, 'KB')


def auf_boden(im, gr, breit=.96, hoch=.98, schatten=.62, frei=0):
    """Bild unten bündig auf die Leinwand, mit weichem Schatten und dunkler Kante, damit es sich von der Wiese abhebt."""
    B, H = gr[0], gr[1] - frei  # frei = Platz unten fürs Namensschild
    f = min(B * breit / im.width, H * hoch / im.height)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    x, y = (B - im.width) // 2, H - im.height - round(H * .012)
    sch = Image.new('L', gr, 0)
    h = max(8, min(im.height * .16, im.width * .13))
    ImageDraw.Draw(sch).ellipse((x + im.width * .02, H - h * 1.15, x + im.width * .98, H - 1), fill=round(255 * schatten))
    sch = sch.filter(ImageFilter.GaussianBlur(max(2, h * .22)))
    out = Image.new('RGBA', gr, (16, 12, 20, 0))
    out.putalpha(sch)
    a = Image.new('L', gr, 0)
    a.paste(im.getchannel('A'), (x, y))
    kante = Image.new('RGBA', gr, (22, 13, 9, 0))
    kante.putalpha(a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1)).point(lambda v: round(v * .8)))
    out = Image.alpha_composite(out, kante)
    vorn = Image.new('RGBA', gr, (0, 0, 0, 0))
    vorn.paste(im, (x, y))
    return Image.alpha_composite(out, vorn)


# Gebäude + Fensterlicht (a/b abwechselnd)
FREI = {'jugendkreis': 30, 'pfadfinder': 34, 'jugendgottesdienst': 26, 'kirchencafe': 22, 'lobpreis': 22, 'bibel': 18}  # Laternen, Feuer, Teppich, Stufen nicht hinterm Schild verstecken
for m in filter(soll, IDS):
    im = auf_boden(laden(m), (540, 520), frei=FREI.get(m, 0))
    sichern(im, f'{E}/ministries/{m}/gebaeude.webp')
    a = np.asarray(im).astype(int)
    hell = (a[..., 0] > 235) & (a[..., 1] > 165) & (a[..., 0] - a[..., 2] > 22) & (a[..., 3] > 200)
    lbl, n = ndimage.label(ndimage.binary_dilation(hell, iterations=3))
    flaeche = ndimage.sum(hell, lbl, range(1, n + 1))
    gross = [i + 1 for i, g in enumerate(flaeche) if g > 25]
    gross.sort(key=lambda i: ndimage.center_of_mass(lbl == i)[1])
    # große helle Flächen (Zeltstoff, goldene Harfe) leuchten gedämpft, sonst wirkt das Gebäude nachts überbelichtet (Fund Claude 30.12.2026)
    gewicht = np.zeros(n + 1)
    for i in gross: gewicht[i] = min(1.0, (2500 / flaeche[i - 1]) ** 0.6)
    print('   Lichter:', len(gross))
    for t in (0, 1):
        k = Image.fromarray((np.isin(lbl, gross[t::2]) * gewicht[lbl] * 255).astype('uint8'))
        schein = np.maximum(np.asarray(k.filter(ImageFilter.GaussianBlur(20))).astype(float) * 1.5, np.asarray(k.filter(ImageFilter.GaussianBlur(5))).astype(float) * .55)
        g = Image.new('RGBA', im.size, (255, 176, 70, 0))
        g.putalpha(Image.fromarray(np.clip(schein, 0, 190).astype('uint8')))
        sichern(g, f'{E}/lichter/{m}-{"ab"[t]}.webp', 70)

# Deko (längste Seite 400 + Rand), Lichtquellen zusätzlich gespiegelt
DEKO = ('zelt', 'zelt2', 'fahne', 'olivenbaum', 'olivenbaum2', 'schafe', 'schaf', 'bach', 'steinhaufen', 'palisade', 'speere', 'hirte', 'soldat', 'goliath', 'lagerfeuer', 'feuerschale')
SPIEGELN = {'feuerschale'}
FLACH = {'bach'}  # liegt auf dem Boden: kein Schatten
SCHEIN = {'feuerschale': (.5, .95, .95, .5), 'lagerfeuer': (.5, .90, .62, .42)}  # Lichtfleck am Boden: Mitte x/y, Radius (Bildbreiten), Stärke


def schein(im, mx, my, rad, stark):
    """Warmer Lichtfleck am Boden und Hof um die Flamme; die Leinwand wächst seitlich und unten mit."""
    rx, ry = im.width * rad, im.width * rad * .42
    l, r0 = max(0, round(rx - im.width * mx)), max(0, round(rx - im.width * (1 - mx)))
    u = max(0, round(ry - im.height * (1 - my)))
    q = max(l, r0)
    gr = (im.width + 2 * q, im.height + u)
    yy, xx = np.mgrid[0:gr[1], 0:gr[0]]
    cx, cy = q + im.width * mx, im.height * my
    a = np.clip(1 - np.hypot((xx - cx) / rx, (yy - cy) / ry), 0, 1) ** 1.4 * stark
    g = Image.new('RGBA', gr, (255, 178, 84, 0))
    g.putalpha(Image.fromarray((a * 255).astype('uint8')))
    v = Image.new('RGBA', gr, (0, 0, 0, 0))
    v.paste(im, (q, 0))
    print('   Leinwand', im.size, '→', gr, 'Bildanteil', round(im.width / gr[0], 3), 'Höhe', round(im.height / gr[1], 3))
    return Image.alpha_composite(g, v)


for n in DEKO:
    if not soll(n):
        continue
    im = laden(n)
    f = 400 / max(im.size)
    gr = (round(im.width * f) + 16, round(im.height * f) + 14)
    out = auf_boden(im, gr, .97, .97, 0 if n in FLACH else .6)
    if n in SCHEIN:
        out = schein(out, *SCHEIN[n])
    sichern(out, f'{D}/david-{n}.webp', 86)
    if n in SPIEGELN:
        sichern(out.transpose(Image.FLIP_LEFT_RIGHT), f'{D}/david-{n}-r.webp', 86)


def mitte(im, g, rand=.96):
    f = g * rand / max(im.size)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    a = Image.new('L', (g, g), 0)
    x, y = (g - im.width) // 2, (g - im.height) // 2
    a.paste(im.getchannel('A'), (x, y))
    out = Image.new('RGBA', (g, g), (30, 26, 12, 0))
    out.putalpha(a.filter(ImageFilter.MaxFilter(2 * max(1, g // 90) + 1)))
    v = Image.new('RGBA', (g, g), (0, 0, 0, 0))
    v.paste(im, (x, y))
    return Image.alpha_composite(out, v)


def klein(im, kante, name):
    im.thumbnail((kante, kante), Image.LANCZOS)
    sichern(im, f'{E}/ui/{name}.webp')


# Esel mit Proviantkörben, Kiesel (Währung), Knopf, Banner
if soll('karren'):
    sichern(auf_boden(laden('karren'), (400, 311)), f'{E}/welt/karren.webp')
if NUR and 'ui' not in NUR:
    sys.exit()
sichern(mitte(laden('kiesel'), 256), f'{E}/ui/stern.webp')
sichern(mitte(laden('kiesel'), 512), f'{E}/ui/spenden.webp')
for n in ('quest-schleuder', 'quest-schafe'):
    klein(mitte(laden(n), 400), 140, n)
k = mitte(laden('kiesel1'), 400)  # Quest-Teil: ein einzelner Kiesel, knapp zugeschnitten mit dunkler Kante
klein(k.crop(k.getbbox()), 140, 'quest-paare')
klein(auf_boden(laden('korb'), (260, 240), schatten=0), 110, 'kiste')
klein(auf_boden(laden('tasche'), (420, 380), schatten=0), 190, 'stand')
for n in ('truhe', 'truheauf'):  # beide gleich breit am Boden, unten bündig
    im = laden(n)
    klein(auf_boden(im, (round(460 * im.width / max(im.size)) + 20, round(460 * im.height / max(im.size)) + 20), schatten=0), 440 if n == 'truhe' else 460, n)
# Minispiele „Schleuder“ und „Schafe treiben“: knapp zugeschnitten, ohne Schatten, Längsseite in Bildpunkten
for n, kante in (('schleuder-david', 300), ('schleuder-goliath', 460), ('schleuder-krug', 130), ('schleuder-krug-gold', 130), ('schleuder-stein', 64), ('schleuder-zelt', 200),
                 ('schafe-schaf', 150), ('schafe-loewe', 200), ('schafe-baer', 200), ('schafe-hirte', 200), ('schafe-pferch', 420), ('schafe-busch', 160)):
    klein(laden(n), kante, n)
b = Image.open(f'{ROH}/banner.png').convert('RGB')
sichern(b.resize((720, 360), Image.LANCZOS), f'{E}/ui/event-banner.webp', 85)
n = 1024  # Knopf: David und Goliath im Bronzering
k = b.crop((b.width // 2 - 352, 0, b.width // 2 + 352, 704)).resize((n, n), Image.LANCZOS)
m = Image.new('L', (n, n), 0)
ImageDraw.Draw(m).ellipse((24, 24, n - 24, n - 24), fill=255)
knopf = Image.new('RGBA', (n, n), (0, 0, 0, 0))
yy, xx = np.mgrid[0:n, 0:n]
r, w = np.hypot(xx - n / 2, yy - n / 2), np.arctan2(yy - n / 2, xx - n / 2)
glanz = (.86 + .22 * np.cos(w + 2.3)) * (1 - ((r - 462) / 52) ** 2 * .55).clip(.3, 1)
ring = np.stack([glanz * c for c in (238, 166, 74)] + [np.where((r > 412) & (r < 508), 255, 0)], -1).clip(0, 255).astype('uint8')
knopf.paste(k, (0, 0), m)
knopf = Image.alpha_composite(knopf, Image.fromarray(ring, 'RGBA'))
d = ImageDraw.Draw(knopf)
d.ellipse((4, 4, n - 4, n - 4), outline=(38, 22, 13, 255), width=16)
d.ellipse((98, 98, n - 98, n - 98), outline=(38, 22, 13, 255), width=9)
sichern(knopf.resize((256, 256), Image.LANCZOS), f'{E}/ui/event.webp')
