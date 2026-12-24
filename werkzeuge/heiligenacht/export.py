# Macht aus den Rohbildern (szene.py, requisiten.py) die Spielbilder assets/heiligenacht/*.webp und design/heiligenacht.js (Lage der Ebenen).
# Aufruf: python export.py <rohordner> [rohordner karawane]
import json
import os
import sys
from PIL import Image

roh, ritt = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None  # ritt = Rohbilder aus karawane.py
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


def entrauschen(im, ab=18):  # Schattenfänger rauscht bei fast durchsichtigen Punkten: unterste Deckkraft weg, Rest strecken
    im.putalpha(im.getchannel('A').point(lambda a: 0 if a <= ab else round((a - ab) * 255 / (255 - ab))))
    # nur der Bereich um die Figur ist gerechnet: Schatten zum Rand hin auslaufen lassen, sonst sieht man die Kante
    x0, y0, x1, y1 = im.getchannel('A').getbbox()
    weich, p = 46, im.load()
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = p[x, y]
            if 0 < a < 170:
                p[x, y] = r, g, b, round(a * min(1, (x - x0 + 1) / weich, (x1 - x) / weich, (y - y0 + 1) / weich, (y1 - y) / weich))
    return im


def rand(im, schwelle=6):  # sichtbarer Bereich (fast durchsichtiger Schattenrand zählt nicht)
    return im.getchannel('A').point(lambda a: 255 if a > schwelle else 0).getbbox()


sichern(laden('hintergrund').convert('RGB').resize((B, H), Image.LANCZOS), 'hintergrund', 82)
lage = {}
alles = laden('hintergrund').resize((B, H), Image.LANCZOS)
for n in REIHE:
    im = entrauschen(laden(n).resize((B, H), Image.LANCZOS))
    alles = Image.alpha_composite(alles, im)
    x0, y0, x1, y1 = rand(im, 14)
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
if ritt:  # Minispiel „Dem Stern nach“: Laufbilder nebeneinander (8 × Lauf + 1 × Sprung), Hindernisse, Kulisse
    def ritt_bild(n):
        return Image.open(os.path.join(ritt, n + '.png')).convert('RGBA')
    for nr in (1, 2, 3):
        fb, fh = 236, 260
        streifen = Image.new('RGBA', (9 * fb, fh))
        for i in range(9):
            streifen.paste(ritt_bild(f'kamel{nr}_{i}').resize((fb, fh), Image.LANCZOS), (i * fb, 0))
        sichern(streifen, f'ritt-kamel{nr}', 86)
    for n, g in (('fels', 200), ('felsturm', 230), ('kruege', 170), ('busch', 190), ('schaf', 190), ('palme', 360), ('zelt', 320), ('ziel', 760)):
        im = ritt_bild(n)
        im = im.crop(rand(im, 24))
        im.thumbnail((g, g * 2), Image.LANCZOS)
        sichern(im, 'ritt-' + n)
with open(os.path.join(WURZEL, 'design', 'heiligenacht.js'), 'w') as f:
    f.write('''// DESIGN: Szene „Die Heilige Nacht“ (ab 1.24.0). Erzeugt von werkzeuge/heiligenacht/export.py, nicht von Hand ändern.
// Ebenen von hinten nach vorne: [links, oben, Breite, Höhe] in %% der Szene (Bild assets/heiligenacht/hintergrund.webp).
export const HEILIGENACHT_SZENE = {
  breite: %d, hoehe: %d,
  stern: [43, 13.5, 14, 11.2],
  ebenen: {
%s
  },
};
''' % (B, H, '\n'.join(f'    {n}: {json.dumps(v)},' for n, v in lage.items())))
