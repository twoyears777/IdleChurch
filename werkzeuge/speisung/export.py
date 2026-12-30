# Macht aus den Rohbildern (bilder.py) die Spielbilder des Events „Die Speisung der 5000“ (1.33.0): assets/events/speisung/,
# assets/deko/speisung-*.webp. Nachbau von werkzeuge/babel/export.py (gleiche Maße, Schatten, Lichter, Knopf). Boden und Weg malt boden.py.
# Aufruf: python export.py <rohordner> [name …]  (ohne Namen alles; „ui“ = Brot, Banner, Knopf, Quest- und Minispiel-Bilder, Truhe)
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROH, NUR = sys.argv[1], sys.argv[2:]
W = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
E, D = os.path.join(W, 'assets/events/speisung'), os.path.join(W, 'assets/deko')
IDS = ['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis']
for d in ['welt', 'ui', 'lichter'] + ['ministries/' + m for m in IDS]:
    os.makedirs(f'{E}/{d}', exist_ok=True)


def soll(n):
    return not NUR or n in NUR


def laden(n, maske=False):
    im = Image.open(f'{ROH}/{n}.png').convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox()
    if maske:  # Lichtmaske (bilder.py mit MASKE=1): gleicher Bildausschnitt, nur die Lichtquellen hell
        return im.crop(box), Image.open(f'{ROH}/{n}-maske.png').convert('L').crop(box)
    return im.crop(box)


def sichern(im, p, q=88):
    im.save(p, 'WEBP', quality=q, method=6)
    print(os.path.relpath(p, W), im.size, os.path.getsize(p) // 1024, 'KB')


def auf_boden(im, gr, breit=.96, hoch=.98, schatten=.62, frei=0, maske=None):
    """Bild unten bündig auf die Leinwand, mit weichem Schatten und dunkler Kante, damit es sich von der Wiese abhebt.
    maske: gleich großes Bild, das genauso platziert zurückkommt (nur dieses, ohne Schatten)."""
    B, H = gr[0], gr[1] - frei  # frei = Platz unten fürs Namensschild
    f = min(B * breit / im.width, H * hoch / im.height)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    x, y = (B - im.width) // 2, H - im.height - round(H * .012)
    if maske is not None:
        m = Image.new('L', gr, 0)
        m.paste(maske.resize(im.size, Image.LANCZOS), (x, y))
        return m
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
FREI = {'jugendkreis': 30, 'lobpreis': 30, 'pfadfinder': 26, 'jugendgottesdienst': 22, 'bibel': 16}  # Lampen, Feuer und Bänke nicht hinterm Schild verstecken
for m in filter(soll, IDS):
    roh, maske = laden(m, True)
    im = auf_boden(roh, (540, 520), frei=FREI.get(m, 0))
    sichern(im, f'{E}/ministries/{m}/gebaeude.webp')
    a = np.asarray(im).astype(int)
    hell = (np.asarray(auf_boden(roh, (540, 520), frei=FREI.get(m, 0), maske=maske)) > 110) & (a[..., 3] > 200)  # nur Lampen, Lampions, Feuer
    lbl, n = ndimage.label(ndimage.binary_dilation(hell, iterations=3))
    gross = [i + 1 for i, g in enumerate(ndimage.sum(hell, lbl, range(1, n + 1))) if g > 25]
    gross.sort(key=lambda i: ndimage.center_of_mass(lbl == i)[1])
    for t in (0, 1):
        k = Image.fromarray((np.isin(lbl, gross[t::2]) * 255).astype('uint8'))
        schein = np.maximum(np.asarray(k.filter(ImageFilter.GaussianBlur(20))).astype(float) * 1.5, np.asarray(k.filter(ImageFilter.GaussianBlur(5))).astype(float) * .55)
        g = Image.new('RGBA', im.size, (255, 176, 70, 0))
        g.putalpha(Image.fromarray(np.clip(schein, 0, 190).astype('uint8')))
        sichern(g, f'{E}/lichter/{m}-{"ab"[t]}.webp', 70)

# Deko (längste Seite 420), die Öllampe zusätzlich gespiegelt
SPIEGELN = {'laterne'}
SCHEIN = {'laterne': (.5, .95, .95, .5)}  # Lichtfleck am Boden: Mitte x/y, Radius (Bildbreiten), Stärke
FLACH = {'boot': .25, 'schilf': .2, 'steg': .15, 'decke1': .35, 'decke2': .35, 'blumen': .35}  # liegt flach (Wasser, Decke): nur wenig Schatten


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


DEKO = ('boot', 'netze', 'olivenbaum', 'feigenbaum', 'blumen', 'decke1', 'decke2', 'junge', 'juenger', 'schilf', 'fels', 'steg', 'koerbe', 'kruege', 'laterne')
for n in DEKO:
    if not soll(n):
        continue
    im = laden(n)
    f = 400 / max(im.size)
    gr = (round(im.width * f) + 16, round(im.height * f) + 14)
    out = auf_boden(im, gr, .97, .97, FLACH.get(n, .6))
    if n in SCHEIN:
        out = schein(out, *SCHEIN[n])
    sichern(out, f'{D}/speisung-{n}.webp', 86)
    if n in SPIEGELN:
        sichern(out.transpose(Image.FLIP_LEFT_RIGHT), f'{D}/speisung-{n}-r.webp', 86)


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


# Fischerboot, Brot, Knopf, Banner
if soll('karren'):
    sichern(auf_boden(laden('karren'), (400, 311), schatten=.22), f'{E}/welt/karren.webp')
if NUR and 'ui' not in NUR:
    sys.exit()
sichern(mitte(laden('brot'), 256), f'{E}/ui/stern.webp')
sichern(mitte(laden('brot'), 512), f'{E}/ui/spenden.webp')


def klein(im, kante, name):
    im.thumbnail((kante, kante), Image.LANCZOS)
    sichern(im, f'{E}/ui/{name}.webp')


klein(mitte(laden('brot'), 400), 140, 'quest-paare')
klein(auf_boden(laden('kiste'), (260, 240), schatten=0), 110, 'kiste')
klein(auf_boden(laden('stand'), (420, 380), schatten=0), 190, 'stand')
truhen = {}
for n in ('truhe', 'truheauf'):  # beide unten bündig
    im = laden(n)
    im = auf_boden(im, (round(460 * im.width / max(im.size)) + 20, round(460 * im.height / max(im.size)) + 20), schatten=0)
    im.thumbnail((440, 440) if n == 'truhe' else (460, 460), Image.LANCZOS)
    truhen[n] = im


def korbanteil(im):  # Breite des Korbbodens geteilt durch die Bildbreite (das Spiel zeigt beide Bilder gleich breit)
    a = np.asarray(im.getchannel('A'))
    b = np.where(a.max(1) > 10)[0][-1]
    return max(np.ptp(np.where(a[r] > 10)[0]) for r in range(b - 60, b - 20)) / im.width


ta, tb = korbanteil(truhen['truhe']), korbanteil(truhen['truheauf'])
n = 'truhe' if ta > tb else 'truheauf'  # beim breiteren Anteil seitlich Rand dazu, damit der Korb in beiden gleich breit ist
im = truhen[n]
neu = Image.new('RGBA', (round(im.width * max(ta, tb) / min(ta, tb)), im.height), (0, 0, 0, 0))
neu.paste(im, ((neu.width - im.width) // 2, 0))
neu.thumbnail((440, 440) if n == 'truhe' else (460, 460), Image.LANCZOS)
truhen[n] = neu
for n in truhen:
    print('  Korbanteil', n, round(korbanteil(truhen[n]), 3))
    sichern(truhen[n], f'{E}/ui/{n}.webp')
# Minispiele „Brot brechen“ (Quest-Art brot) und „Alle satt!“ (Quest-Art satt): Quest-Bild und knapp zugeschnittene Bilder
klein(mitte(laden('quest-brot'), 400), 140, 'quest-brot')
klein(mitte(laden('quest-satt'), 400), 140, 'quest-satt')
for n, kante in (('brot-laib', 180), ('brot-fisch', 160), ('brot-stein', 140), ('satt-gruppe1', 300), ('satt-gruppe2', 300), ('satt-gruppe3', 300),
                 ('satt-korb-brot', 220), ('satt-korb-fisch', 220), ('satt-fisch', 120)):
    klein(laden(n), kante, n)
b = Image.open(f'{ROH}/banner.png').convert('RGB')
sichern(b.resize((720, 360), Image.LANCZOS), f'{E}/ui/event-banner.webp', 85)
n = 1024  # Knopf: Korb mit fünf Broten und zwei Fischen im Goldring
k = b.crop((728 - 240, 720 - 480, 728 + 240, 720)).resize((n, n), Image.LANCZOS)  # enger als Babel: der Korb füllt den Knopf
m = Image.new('L', (n, n), 0)
ImageDraw.Draw(m).ellipse((24, 24, n - 24, n - 24), fill=255)
knopf = Image.new('RGBA', (n, n), (0, 0, 0, 0))
yy, xx = np.mgrid[0:n, 0:n]
r, w = np.hypot(xx - n / 2, yy - n / 2), np.arctan2(yy - n / 2, xx - n / 2)
glanz = (.86 + .22 * np.cos(w + 2.3)) * (1 - ((r - 462) / 52) ** 2 * .55).clip(.3, 1)
ring = np.stack([glanz * c for c in (255, 196, 64)] + [np.where((r > 412) & (r < 508), 255, 0)], -1).clip(0, 255).astype('uint8')
knopf.paste(k, (0, 0), m)
knopf = Image.alpha_composite(knopf, Image.fromarray(ring, 'RGBA'))
d = ImageDraw.Draw(knopf)
d.ellipse((4, 4, n - 4, n - 4), outline=(38, 22, 13, 255), width=16)
d.ellipse((98, 98, n - 98, n - 98), outline=(38, 22, 13, 255), width=9)
sichern(knopf.resize((256, 256), Image.LANCZOS), f'{E}/ui/event.webp')
