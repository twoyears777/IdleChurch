# Macht aus den Rohbildern (bilder.py) die Spielbilder: assets/events/arche/, assets/deko/arche-*.webp.
# Boden und Weg werden hier gemalt (nahtlos). Aufruf: python export.py <rohordner> [name …]  (ohne Namen alles; „boden“ = Wiese + Weg)
import math
import os
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROH, NUR = sys.argv[1], sys.argv[2:]
W = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
E, D = os.path.join(W, 'assets/events/arche'), os.path.join(W, 'assets/deko')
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
from scipy import ndimage  # noqa: E402
FREI = {'jugendkreis': 44, 'pfadfinder': 40, 'jugendgottesdienst': 24}  # Schafe, Feuer und Rampe nicht hinterm Schild verstecken
for m in filter(soll, IDS):
    im = auf_boden(laden(m), (540, 520), frei=FREI.get(m, 0))
    sichern(im, f'{E}/ministries/{m}/gebaeude.webp')
    a = np.asarray(im).astype(int)
    hell = (a[..., 0] > 235) & (a[..., 1] > 165) & (a[..., 0] - a[..., 2] > 22) & (a[..., 3] > 200)
    lbl, n = ndimage.label(ndimage.binary_dilation(hell, iterations=3))
    gross = [i + 1 for i, g in enumerate(ndimage.sum(hell, lbl, range(1, n + 1))) if g > 25]
    gross.sort(key=lambda i: ndimage.center_of_mass(lbl == i)[1])
    for t in (0, 1):
        k = Image.fromarray((np.isin(lbl, gross[t::2]) * 255).astype('uint8'))
        schein = np.maximum(np.asarray(k.filter(ImageFilter.GaussianBlur(20))).astype(float) * 1.5, np.asarray(k.filter(ImageFilter.GaussianBlur(5))).astype(float) * .55)
        g = Image.new('RGBA', im.size, (255, 176, 70, 0))
        g.putalpha(Image.fromarray(np.clip(schein, 0, 190).astype('uint8')))
        sichern(g, f'{E}/lichter/{m}-{"ab"[t]}.webp', 70)

# Deko (längste Seite 420), einige zusätzlich gespiegelt
SPIEGELN = {'laterne', 'zebra'}
SCHEIN = {'laterne': (.62, .95, .80, .5), 'lagerfeuer': (.5, .82, .62, .5)}  # Lichtfleck am Boden: Mitte x/y, Radius (Bildbreiten), Stärke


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


for n in ('elefant', 'elefantin', 'giraffe', 'giraffe2', 'zebra', 'loewe', 'loewin', 'schaf', 'widder', 'noah', 'taube', 'laterne', 'olivenbaum', 'zypresse',
          'felsen', 'teich', 'boot', 'holzstapel', 'vorraete', 'lagerfeuer'):
    if not soll(n):
        continue
    im = laden(n)
    f = 400 / max(im.size)
    gr = (round(im.width * f) + 16, round(im.height * f) + 14)
    out = auf_boden(im, gr, .97, .97, 0 if n == 'teich' else .6)
    if n in SCHEIN:
        out = schein(out, *SCHEIN[n])
    sichern(out, f'{D}/arche-{n}.webp', 86)
    if n in SPIEGELN:
        sichern(out.transpose(Image.FLIP_LEFT_RIGHT), f'{D}/arche-{n}-r.webp', 86)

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


# Lastelefant, Ölzweig, Knopf, Banner
if soll('karren'):
    sichern(auf_boden(laden('karren'), (400, 311)), f'{E}/welt/karren.webp')
if NUR and not {'ui', 'boden'} & set(NUR):
    sys.exit()
sichern(mitte(laden('zweig'), 256), f'{E}/ui/stern.webp')
sichern(mitte(laden('zweig'), 512), f'{E}/ui/spenden.webp')
b = Image.open(f'{ROH}/banner.png').convert('RGB')
sichern(b.resize((720, 360), Image.LANCZOS), f'{E}/ui/event-banner.webp', 85)
n = 1024  # Knopf: Arche im Bronzering
k = b.crop((b.width // 2 - 352, 0, b.width // 2 + 352, 704)).resize((n, n), Image.LANCZOS)
m = Image.new('L', (n, n), 0)
ImageDraw.Draw(m).ellipse((24, 24, n - 24, n - 24), fill=255)
knopf = Image.new('RGBA', (n, n), (0, 0, 0, 0))
yy, xx = np.mgrid[0:n, 0:n]
r, w = np.hypot(xx - n / 2, yy - n / 2), np.arctan2(yy - n / 2, xx - n / 2)
glanz = (.62 + .38 * np.cos(w + 2.3)) * (1 - ((r - 462) / 52) ** 2 * .55).clip(.3, 1)
ring = np.stack([glanz * c for c in (232, 172, 84)] + [np.where((r > 412) & (r < 508), 255, 0)], -1).clip(0, 255).astype('uint8')
knopf.paste(k, (0, 0), m)
knopf = Image.alpha_composite(knopf, Image.fromarray(ring, 'RGBA'))
d = ImageDraw.Draw(knopf)
d.ellipse((4, 4, n - 4, n - 4), outline=(38, 22, 13, 255), width=16)
d.ellipse((98, 98, n - 98, n - 98), outline=(38, 22, 13, 255), width=9)
sichern(knopf.resize((256, 256), Image.LANCZOS), f'{E}/ui/event.webp')


# Boden und Weg: Rauschen über FFT ist von selbst nahtlos, Halme werden über den Rand herum gemalt
def rausch(g, fein, saat):
    q = np.random.default_rng(saat)
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(g) * g, np.fft.fftfreq(g) * g))
    a = np.real(np.fft.ifft2(np.fft.fft2(q.normal(size=(g, g))) * np.exp(-(f / fein) ** 2)))
    return (a - a.mean()) / a.std()


def misch(a, b, t):
    return np.array(a) * (1 - t[..., None]) + np.array(b) * t[..., None]


if NUR and 'boden' not in NUR:
    sys.exit()
G = 1536
q = random.Random(4)
grob, mittel = rausch(G, 5, 1), rausch(G, 28, 2)
t = np.clip(.5 + .20 * grob + .13 * mittel, 0, 1)
wiese = Image.fromarray((misch((62, 74, 36), (96, 108, 52), t) + rausch(G, 300, 3)[..., None] * 4).clip(0, 255).astype('uint8'))
z = ImageDraw.Draw(wiese)
for i in range(30000):
    x, y = q.randrange(G), q.randrange(G)
    s = float(t[y, x])
    l, kx = q.uniform(14, 30), q.uniform(-9, 9)
    h = q.uniform(-14, 26) + s * 30
    c = (round(60 + h), round(72 + h * 1.02), round(33 + h * .5)) if q.random() < .86 else (round(116 + h * .7), round(108 + h * .6), round(58 + h * .3))
    for ox in (-G, 0, G):
        for oy in (-G, 0, G):
            if -40 < x + ox < G + 40 and -40 < y + oy < G + 40:
                z.line((x + ox, y + oy, x + ox + kx * .4, y + oy - l * .6, x + ox + kx, y + oy - l), fill=c, width=3 if i % 3 else 2)
sichern(wiese.resize((768, 768), Image.LANCZOS), f'{E}/welt/wiese.webp', 78)
t = np.clip(.5 + .16 * rausch(G, 9, 5) + .14 * rausch(G, 60, 6), 0, 1)
weg = Image.fromarray((misch((112, 82, 54), (158, 122, 82), t) + rausch(G, 420, 7)[..., None] * 5).clip(0, 255).astype('uint8'))
z = ImageDraw.Draw(weg)
for i in range(420):
    x, y, r = q.randrange(G), q.randrange(G), q.uniform(3, 13) * (1 if i % 6 else 1.5)
    h = q.randrange(-18, 24)
    for ox in (-G, 0, G):
        for oy in (-G, 0, G):
            a, b2 = x + ox, y + oy
            if -30 < a < G + 30 and -30 < b2 < G + 30:
                z.ellipse((a - r * 1.2, b2 - r * .6, a + r * 1.3, b2 + r), fill=(70, 50, 34))
                z.ellipse((a - r * 1.2, b2 - r * .85, a + r * 1.2, b2 + r * .7), fill=(140 + h, 116 + h, 90 + h))
                z.ellipse((a - r * .8, b2 - r * .7, a + r * .5, b2 + r * .05), fill=(166 + h, 142 + h, 112 + h))
sichern(weg.resize((768, 768), Image.LANCZOS), f'{E}/welt/weg.webp', 80)
