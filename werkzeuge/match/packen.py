# Packt die Einzelbilder aus bilder.py nach assets/match/ (WebP). Aufruf: python werkzeuge/match/packen.py <Arbeitsordner>
import math, os, sys
from PIL import Image, ImageEnhance
von, nach = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'match')
os.makedirs(nach, exist_ok=True)
def sichern(b, name, q=86):
    p = os.path.join(nach, name + '.webp'); b.save(p, 'WEBP', quality=q, method=6, alpha_quality=90); print(name, b.size, os.path.getsize(p) // 1024, 'KB')
# Figuren: Rand wegschneiden und dicht packen (spart mehr als die Hälfte Grafikspeicher). Wo jedes Bild liegt und wo sein Fußpunkt ist,
# steht danach in design/matchbogen.js: je Bild [x, y, Breite, Höhe, Fußpunkt x, Fußpunkt y], Reihenfolge Blickrichtung x 8 + Bild.
PX, FHOCH, BREIT, LUECKE = 150, .80, 1900, 2
tabelle = {}
for f in ('mose', 'paulus'):
    if not os.path.exists(f'{von}/{f}-4-7.png'): continue
    teile = []
    for j in range(5):
        for i in range(8):
            b = Image.open(f'{von}/{f}-{j}-{i}.png').convert('RGBA'); k = b.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
            if k[0] == 0 or k[1] == 0 or k[2] == b.width or k[3] == b.height: print('ABGESCHNITTEN', f, j, i, k, b.size)
            teile.append((j * 8 + i, b.crop(k), b.width / 2 - k[0], b.height / 2 + FHOCH * math.cos(math.radians(52)) * PX - k[1]))
    x = y = zeile = 0; plan = [None] * 40
    for nr, b, fx, fy in sorted(teile, key=lambda t: -t[1].height):
        if x + b.width > BREIT: x = 0; y += zeile + LUECKE; zeile = 0
        plan[nr] = (b, [x, y, b.width, b.height, round(fx), round(fy)]); x += b.width + LUECKE; zeile = max(zeile, b.height)
    bogen = Image.new('RGBA', (BREIT, y + zeile))
    for b, o in plan: bogen.paste(b, (o[0], o[1]))
    sichern(bogen, f); sichern(Image.open(f'{von}/{f}-schlaf.png').convert('RGBA'), f + '-schlaf')
    tabelle[f] = (bogen.size, [o for _, o in plan])
if len(tabelle) == 2:
    with open(os.path.join(nach, '..', '..', 'design', 'matchbogen.js'), 'w') as d:
        d.write('// DESIGN: Bildbögen der Figuren im Match-Spiel. Automatisch erzeugt von werkzeuge/match/packen.py, nicht von Hand ändern.\n')
        d.write('// je Bild [x, y, Breite, Höhe, Fußpunkt x, Fußpunkt y] in Bildpunkten, Reihenfolge Blickrichtung (5) x 8 + Bild (stehen, 6x laufen, angreifen)\n')
        d.write(f'export const MATCH_BOGEN = {{\n  px: {PX}, // Bildpunkte je Feld\n')
        for f, (gr, l) in tabelle.items(): d.write(f'  {f}: {{ blatt: [{gr[0]}, {gr[1]}], bilder: [\n' + ''.join('    ' + ', '.join(str(o) for o in l[r * 8:r * 8 + 8]) + ',\n' for r in range(5)) + '  ] },\n')
        d.write('};\n')
for n in ('fels0', 'fels1', 'busch0', 'busch1', 'palme', 'zelt', 'saeule', 'manna', 'sturm0', 'sturm1', 'hering'):
    if os.path.exists(f'{von}/{n}.png'): sichern(Image.open(f'{von}/{n}.png').convert('RGBA'), n)
if os.path.exists(f'{von}/welle-4.png'):
    w = Image.new('RGBA', (5 * 390, 345))
    for j in range(5): w.paste(Image.open(f'{von}/welle-{j}.png').convert('RGBA'), (j * 390, 0))
    sichern(w, 'welle')
if os.path.exists(f'{von}/boden.png'): sichern(ImageEnhance.Brightness(ImageEnhance.Color(Image.open(f'{von}/boden.png').convert('RGB')).enhance(.80)).enhance(1.05), 'boden', 80)  # ruhiger Sand, damit Manna und Figuren hervorstechen
