# Macht aus den Rohbildern (szene.py, requisiten.py) die Spielbilder assets/heiligenacht/*.webp und design/heiligenacht.js (Lage der Ebenen).
# Aufruf: python export.py <rohordner>
import json
import os
import sys
from PIL import Image

roh = sys.argv[1]
WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ziel = os.path.join(WURZEL, 'assets', 'heiligenacht')
os.makedirs(ziel, exist_ok=True)
B, H = 900, 1125  # Szene im Spiel (Rohbild 1080 × 1350)
REIHE = ['ochse', 'esel', 'maria', 'josef', 'kind', 'hirte', 'weiser2', 'hirtenkind', 'weiser3', 'weiser1', 'schaf', 'schafmuetze']


def laden(n):
    return Image.open(os.path.join(roh, n + '.png')).convert('RGBA')


def sichern(im, n, q=84):
    p = os.path.join(ziel, n + '.webp')
    im.save(p, 'WEBP', quality=q, method=6, alpha_quality=90)
    print(n, im.size, os.path.getsize(p) // 1024, 'KB')


def rand(im, schwelle=6):  # sichtbarer Bereich (fast durchsichtiger Schattenrand zählt nicht)
    return im.getchannel('A').point(lambda a: 255 if a > schwelle else 0).getbbox()


sichern(laden('hintergrund').convert('RGB').resize((B, H), Image.LANCZOS), 'hintergrund', 82)
lage = {}
alles = laden('hintergrund').resize((B, H), Image.LANCZOS)
for n in REIHE:
    im = laden(n).resize((B, H), Image.LANCZOS)
    alles = Image.alpha_composite(alles, im)
    x0, y0, x1, y1 = rand(im)
    sichern(im.crop((x0, y0, x1, y1)), 'figur-' + n)
    lage[n] = [round(100 * x0 / B, 2), round(100 * y0 / H, 2), round(100 * (x1 - x0) / B, 2), round(100 * (y1 - y0) / H, 2)]
sichern(alles.convert('RGB').resize((560, 700), Image.LANCZOS), 'profil', 80)  # Profil-Hintergrund: die ganze Krippe
for f in ('rot', 'blau', 'gruen'):  # Unterteil und Deckel auf derselben Leinwand, gemeinsam beschnitten
    u, d = laden('paket_unten_' + f), laden('paket_deckel_' + f)
    beide = Image.alpha_composite(u, d)
    k = rand(beide)
    m = 480 / (k[2] - k[0])
    g = (480, round((k[3] - k[1]) * m))
    sichern(u.crop(k).resize(g, Image.LANCZOS), f'paket-{f}-unten')
    sichern(d.crop(k).resize(g, Image.LANCZOS), f'paket-{f}-deckel')
    klein = beide.crop(k)
    klein.thumbnail((168, 168), Image.LANCZOS)
    sichern(klein, f'paket-{f}-klein')
for n in ('familie', 'hirten', 'tiere', 'weiser1', 'weiser2', 'weiser3'):
    im = laden('auftritt_' + n)
    im = im.crop(rand(im))
    im.thumbnail((720, 560), Image.LANCZOS)
    sichern(im, 'auftritt-' + n)
    if n.startswith('weiser'):
        kopf = im.crop((0, 0, im.width, round(im.width * 1.0)))
        kopf.thumbnail((144, 144), Image.LANCZOS)
        sichern(kopf, n + '-klein')
for n, g in (('stern', 260), ('knopf', 192)):
    im = laden(n)
    im = im.crop(rand(im))
    im.thumbnail((g, g), Image.LANCZOS)
    sichern(im, n)
with open(os.path.join(WURZEL, 'design', 'heiligenacht.js'), 'w') as f:
    f.write('''// DESIGN: Szene „Die Heilige Nacht“ (ab 1.24.0). Erzeugt von werkzeuge/heiligenacht/export.py, nicht von Hand ändern.
// Ebenen von hinten nach vorne: [links, oben, Breite, Höhe] in % der Szene (Bild assets/heiligenacht/hintergrund.webp).
export const HEILIGENACHT_SZENE = {
  breite: %d, hoehe: %d,
  stern: [44, 4, 12, 9.6],
  ebenen: {
%s
  },
};
''' % (B, H, '\n'.join(f'    {n}: {json.dumps(v)},' for n, v in lage.items())))
