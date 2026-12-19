# Werkzeug (ab 1.10.0, Goldrausch): Canva-Exporte (Motive auf Weiß, Design „Idle Church – Export Goldrausch (1.10.0)“
# DAHeMDHRH_0, Seiten 2–13) freistellen und auf Zielmaße bringen; Wüstenboden nahtlos, staubige Straße aus dem normalen Weg
# umgefärbt (spart Canva-Guthaben); Laternen-Lichterkette (A/B) an den Gebäuden für die Nacht.
# Aufruf: python3 werkzeuge/goldrausch.py <ordner mit s2.png … s13.png>
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from ausschneiden import motive, setzen  # noqa: E402

QUELLE = sys.argv[1]
E = 'assets/events/goldrausch'
IDS = ['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis']
for d in ['welt', 'ui', 'lichter'] + [f'ministries/{m}' for m in IDS]:
    os.makedirs(f'{E}/{d}', exist_ok=True)

def s(n):
    return f'{QUELLE}/s{n}.png'

def loecher(teil, min_flaeche=400, weiss=242):
    # eingeschlossene weiße Flächen (zwischen Leitern, Windrad-Streben) durchsichtig machen
    from scipy import ndimage
    a = np.asarray(teil).copy()
    hell = (a[..., :3].min(axis=2) >= weiss) & (a[..., 3] > 0)
    lbl, n = ndimage.label(hell)
    groesse = ndimage.sum(hell, lbl, range(1, n + 1))
    weg = np.isin(lbl, [i + 1 for i, g in enumerate(groesse) if g >= min_flaeche])
    weg = ndimage.binary_dilation(weg, iterations=1)
    a[..., 3] = np.where(weg, 0, a[..., 3])
    return Image.fromarray(a, 'RGBA')

# Gebäude (540 × 520, unten bündig): Seite 2–4, je links/rechts
for seite, ids in [(2, ['jugendgottesdienst', 'lobpreis']), (3, ['pfadfinder', 'bibel']), (4, ['kirchencafe', 'jugendkreis'])]:
    for teil, gid in zip(motive(s(seite), 2), ids):
        setzen(loecher(teil), 540, 520, f'{E}/ministries/{gid}/gebaeude.webp', rand_oben=10, rand_seite=0.03)

def deko(teil, name, max_seite=420):
    f = min(1, max_seite / max(teil.width, teil.height))
    t = teil.resize((round(teil.width * f), round(teil.height * f)), Image.LANCZOS)
    t.save(f'assets/deko/{name}.webp', 'WEBP', quality=90)

kutsche, pferd = motive(s(5), 2)
setzen(kutsche, 400, 311, f'{E}/welt/karren.webp', rand_oben=20, rand_seite=0.02)
deko(pferd, 'goldrausch-pferd')

nugget, knopf = motive(s(6), 2)
setzen(nugget, 256, 256, f'{E}/ui/stern.webp', mitte=True)
setzen(nugget, 512, 512, f'{E}/ui/spenden.webp', mitte=True)
setzen(knopf, 256, 256, f'{E}/ui/event.webp', mitte=True)

for seite, namen in [(7, ['goldrausch-kaktus', 'goldrausch-steppenlaeufer']), (8, ['goldrausch-wasserturm', 'goldrausch-windrad']),
                     (9, ['goldrausch-faesser', 'goldrausch-schaedel']), (10, ['goldrausch-geier', 'goldrausch-laterne']),
                     (11, ['goldrausch-mine', 'goldrausch-felsen'])]:
    for teil, name in zip(motive(s(seite), 2), namen):
        deko(loecher(teil) if name in ('goldrausch-wasserturm', 'goldrausch-windrad', 'goldrausch-steppenlaeufer') else teil, name)

# Banner 720 × 360 (2:1)
b = Image.open(s(12)).convert('RGB')
h = round(b.width / 2)
b = b.crop((0, (b.height - h) // 2, b.width, (b.height - h) // 2 + h)).resize((720, 360), Image.LANCZOS)
b.save(f'{E}/ui/event-banner.webp', 'WEBP', quality=85)

# Wüstenboden (Canva Seite 13) nahtlos: Grundfarbe flach neu füllen, nur Motive behalten, die den Rand nicht berühren
def boden(quelle, ziel, groesse=768):
    from scipy import ndimage
    im = Image.open(quelle).convert('RGB').resize((groesse, groesse), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16)
    farben, anzahl = np.unique((a // 8).reshape(-1, 3), axis=0, return_counts=True)
    grund = farben[anzahl.argmax()] * 8 + 4
    motiv = np.abs(a - grund).sum(axis=2) > 36
    lbl, n = ndimage.label(ndimage.binary_dilation(motiv, iterations=2))
    rand = set(np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0}
    behalten = (lbl > 0) & ~np.isin(lbl, list(rand))
    out = np.where(behalten[..., None], a, grund)
    h = groesse // 2
    band = np.zeros_like(behalten)
    band[:60], band[-60:], band[:, :60], band[:, -60:] = True, True, True, True
    belegt = ndimage.binary_dilation(behalten, iterations=6)
    for i in set(np.unique(lbl[behalten])) - {0}:
        m = np.roll(lbl == i, (h, h), axis=(0, 1))
        if (m & band).any() and not (m & belegt).any():
            out = np.where(m[..., None], np.roll(a, (h, h), axis=(0, 1)), out)
            belegt |= ndimage.binary_dilation(m, iterations=6)
    Image.fromarray(out.astype(np.uint8)).save(ziel, 'WEBP', quality=82)

boden(s(13), f'{E}/welt/wiese.webp')

def umfaerben(quelle, ziel, hell, dunkel, kontrast):
    im = np.asarray(Image.open(quelle).convert('RGB')).astype(np.float32) / 255
    g = im.mean(axis=2)
    g = np.clip((g - g.mean()) * kontrast + 0.5, 0, 1)[..., None]
    out = np.array(dunkel) * (1 - g) + np.array(hell) * g
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(ziel, 'WEBP', quality=82)

umfaerben('assets/welt/weg.webp', f'{E}/welt/weg.webp', [0.80, 0.62, 0.42], [0.55, 0.38, 0.24], 1.4)  # staubige Straße

# Laternen-Lichterkette entlang der Dachkante (A/B abwechselnd, wie werkzeuge/lichterketten.py), warmes Petroleumlicht
FARBEN = [(255, 200, 90), (255, 170, 60), (255, 225, 130)]
for gid in IDS:
    a = np.asarray(Image.open(f'{E}/ministries/{gid}/gebaeude.webp').convert('RGBA'))[..., 3] > 128
    hh, w = a.shape
    spalten = [x for x in range(w) if a[:, x].any()]
    x0, x1 = spalten[0], spalten[-1]
    rand = int((x1 - x0) * 0.08)
    punkte = [(x, int(np.argmax(a[:, x])) + 16) for x in range(x0 + rand, x1 - rand + 1, 2)]
    ys = np.convolve([p[1] for p in punkte], np.ones(9) / 9, mode='same')
    punkte = [(p[0], int(y)) for p, y in zip(punkte, ys)][4:-4]
    laenge = [0.0]
    for (xa, ya), (xb, yb) in zip(punkte, punkte[1:]):
        laenge.append(laenge[-1] + ((xb - xa) ** 2 + (yb - ya) ** 2) ** 0.5)
    lampen, ziel_l = [], 0.0
    for p, l in zip(punkte, laenge):
        if l >= ziel_l:
            lampen.append(p); ziel_l += 40
    for teil in (0, 1):
        bild = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
        glanz = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
        d, dg = ImageDraw.Draw(bild), ImageDraw.Draw(glanz)
        if teil == 0:
            d.line(punkte, fill=(58, 35, 20, 255), width=3)  # Seil
        for n, (x, y) in enumerate(lampen):
            if n % 2 != teil:
                continue
            f = FARBEN[n % len(FARBEN)]
            dg.ellipse((x - 28, y - 22, x + 28, y + 34), fill=f + (200,))
            d.rectangle((x - 5, y - 2, x + 5, y + 2), fill=(58, 35, 20, 255))
            d.ellipse((x - 7, y + 1, x + 7, y + 15), fill=f + (255,), outline=(58, 35, 20, 255), width=2)
            d.ellipse((x - 2, y + 5, x + 2, y + 9), fill=(255, 255, 235, 240))
        glanz = glanz.filter(ImageFilter.GaussianBlur(11))
        glanz.alpha_composite(bild)
        glanz.save(f'{E}/lichter/{gid}-{"ab"[teil]}.webp', 'WEBP', quality=88)
print('fertig')
