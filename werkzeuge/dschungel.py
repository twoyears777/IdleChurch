# Werkzeug (ab 1.5.0, Dschungel-Kirche): Canva-Exporte (Motive auf Weiß, Design „Idle Church – Export Dschungel (1.5.0)“
# DAHd1d5mANk, Seiten 2–12) freistellen und auf Zielmaße bringen; Dschungel-Wiese/-Pfad aus den normalen Kacheln umfärben
# (spart Canva-Guthaben); Glühwürmchen-Lichterkette (A/B) an den Gebäuden für die Nacht.
# Aufruf: python3 werkzeuge/dschungel.py <ordner mit s2.png … s12.png>
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from ausschneiden import motive, setzen  # noqa: E402

QUELLE = sys.argv[1]
E = 'assets/events/dschungel'
for d in ['welt', 'ui', 'lichter'] + [f'ministries/{m}' for m in ['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis']]:
    os.makedirs(f'{E}/{d}', exist_ok=True)

def loecher(teil, min_flaeche=400, weiss=242):
    # eingeschlossene weiße Flächen (zwischen Lianen, Brückenseilen, Pfosten) durchsichtig machen; kleine Lichter bleiben
    from scipy import ndimage
    a = np.asarray(teil).copy()
    hell = (a[..., :3].min(axis=2) >= weiss) & (a[..., 3] > 0)
    lbl, n = ndimage.label(hell)
    groesse = ndimage.sum(hell, lbl, range(1, n + 1))
    weg = np.isin(lbl, [i + 1 for i, g in enumerate(groesse) if g >= min_flaeche])
    weg = ndimage.binary_dilation(weg, iterations=1)
    a[..., 3] = np.where(weg, 0, a[..., 3])
    return Image.fromarray(a, 'RGBA')

def s(n):
    return f'{QUELLE}/s{n}.png'

# Gebäude (540 × 520, unten bündig): Seite 2–4, je links/rechts
GEBAEUDE = [(2, ['jugendgottesdienst', 'lobpreis']), (3, ['pfadfinder', 'bibel']), (4, ['kirchencafe', 'jugendkreis'])]
for seite, ids in GEBAEUDE:
    for teil, gid in zip(motive(s(seite), 2), ids):
        if gid in ('lobpreis', 'kirchencafe'):
            teil = loecher(teil)
        setzen(teil, 540, 520, f'{E}/ministries/{gid}/gebaeude.webp', rand_oben=10, rand_seite=0.03)

def deko(teil, name, max_seite=420):
    f = min(1, max_seite / max(teil.width, teil.height))
    t = teil.resize((round(teil.width * f), round(teil.height * f)), Image.LANCZOS)
    t.save(f'assets/deko/{name}.webp', 'WEBP', quality=90)

jeep, affe = motive(s(5), 2)
setzen(jeep, 400, 311, f'{E}/welt/karren.webp', rand_oben=20, rand_seite=0.02)
deko(affe, 'dschungel-affe')
for seite, namen in [(6, ['dschungel-papagei', 'dschungel-tukan']), (7, ['dschungel-palme', 'dschungel-farn']),
                     (8, ['dschungel-krokodil', 'dschungel-faultier']), (9, ['dschungel-fackel', 'dschungel-blume']),
                     (10, ['dschungel-lianen', 'dschungel-bruecke'])]:
    for teil, name in zip(motive(s(seite), 2), namen):
        deko(loecher(teil, weiss=215 if name == 'dschungel-lianen' else 242) if name in ('dschungel-lianen', 'dschungel-bruecke') else teil, name)

bananen, knopf = motive(s(11), 2)
setzen(bananen, 256, 256, f'{E}/ui/stern.webp', mitte=True)
setzen(bananen, 512, 512, f'{E}/ui/spenden.webp', mitte=True)
setzen(knopf, 256, 256, f'{E}/ui/event.webp', mitte=True)

# Banner 720 × 360 (2:1, mittig zugeschnitten)
b = Image.open(s(12)).convert('RGB')
h = round(b.width / 2)
b = b.crop((0, (b.height - h) // 2, b.width, (b.height - h) // 2 + h)).resize((720, 360), Image.LANCZOS)
b.save(f'{E}/ui/event-banner.webp', 'WEBP', quality=85)

# Boden: normale Wiese/Weg in Dschungel-Farben (wie werkzeuge/rave.py → nacht())
def umfaerben(quelle, ziel, hell, dunkel, kontrast):
    im = np.asarray(Image.open(quelle).convert('RGB')).astype(np.float32) / 255
    g = im.mean(axis=2)
    g = np.clip((g - g.mean()) * kontrast + 0.5, 0, 1)[..., None]
    out = np.array(dunkel) * (1 - g) + np.array(hell) * g
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(ziel, 'WEBP', quality=82)

# ab 1.5.0 Nachtrag (Lukas: „mehr Wald als Wiese“): Urwaldboden aus Canva (Seite 13) nahtlos gemacht – Grundfarbe flach
# neu füllen, nur Motive behalten, die den Rand nicht berühren (assets/STIL.md); 768 × 768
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
    # leere Streifen am Rand füllen: Motive aus der Mitte um eine halbe Kachel versetzt (np.roll = nahtlos über den Rand)
    h = groesse // 2
    band = np.zeros_like(behalten)
    band[:60], band[-60:], band[:, :60], band[:, -60:] = True, True, True, True
    belegt = ndimage.binary_dilation(behalten, iterations=6)
    for i in set(np.unique(lbl[behalten])) - {0}:
        m = np.roll(lbl == i, (h, h), axis=(0, 1))
        if (m & band).any() and not (m & belegt).any():
            out = np.where(m[..., None], np.roll(a, (h, h), axis=(0, 1)), out)
            belegt |= ndimage.binary_dilation(m, iterations=6)
    out = out.astype(np.uint8)
    Image.fromarray(out).save(ziel, 'WEBP', quality=82)

boden(s(13), f'{E}/welt/wiese.webp')
umfaerben('assets/welt/weg.webp', f'{E}/welt/weg.webp', [0.52, 0.36, 0.21], [0.30, 0.19, 0.11], 1.6)     # Trampelpfad (Matsch)

# Glühwürmchen-Lichterkette entlang der Dachkante (A/B abwechselnd, wie werkzeuge/lichterketten.py)
FARBEN = [(255, 230, 90), (190, 255, 110), (255, 190, 70)]  # gelb, hellgrün, bernstein
for gid in ['jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis']:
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
            lampen.append(p); ziel_l += 38
    for teil in (0, 1):
        bild = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
        glanz = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
        d, dg = ImageDraw.Draw(bild), ImageDraw.Draw(glanz)
        if teil == 0:
            d.line(punkte, fill=(46, 70, 30, 255), width=4)  # Liane als Kabel
        for n, (x, y) in enumerate(lampen):
            if n % 2 != teil:
                continue
            f = FARBEN[n % len(FARBEN)]
            dg.ellipse((x - 28, y - 24, x + 28, y + 32), fill=f + (200,))
            d.ellipse((x - 8, y - 5, x + 8, y + 11), fill=f + (255,))
            d.ellipse((x - 3, y - 1, x + 2, y + 4), fill=(255, 255, 240, 240))
        glanz = glanz.filter(ImageFilter.GaussianBlur(11))
        glanz.alpha_composite(bild)
        glanz.save(f'{E}/lichter/{gid}-{"ab"[teil]}.webp', 'WEBP', quality=88)
# Dickicht für die Map-Ränder (Canva Seite 14): senkrecht nahtlos kachelbar, Breite 240 px (im Spiel ca. 80 px breit)
dick = motive(s(14), 1)[0]
f = 240 / dick.width
dick = dick.resize((240, round(dick.height * f)), Image.LANCZOS)
T = round(dick.height * 0.62)
kachel = Image.new('RGBA', (240, T), (0, 0, 0, 0))
gespiegelt = dick.transpose(Image.FLIP_LEFT_RIGHT)
for y in (-T // 2 - dick.height + T, -T // 2, T // 2):
    kachel.paste(gespiegelt, (0, y), gespiegelt)
for y in (-dick.height + T, 0, T):
    kachel.paste(dick, (0, y), dick)
kachel.save(f'{E}/welt/dickicht.webp', 'WEBP', quality=86)
kachel.transpose(Image.FLIP_LEFT_RIGHT).save(f'{E}/welt/dickicht-r.webp', 'WEBP', quality=86)  # rechter Rand

# Blätterdach oben (Canva Seite 15): waagerecht nahtlos kachelbar, Höhe 160 px (im Spiel ca. 60 px hoch)
dach = motive(s(15), 1)[0]
f = 160 / dach.height
dach = dach.resize((round(dach.width * f), 160), Image.LANCZOS)
B = round(dach.width * 0.8)
streifen = Image.new('RGBA', (B, 160), (0, 0, 0, 0))
for x in (-B, 0, B):
    streifen.paste(dach, (x, 0), dach)
streifen.save(f'{E}/welt/blaetterdach.webp', 'WEBP', quality=86)

# mehr Deko (Canva Seite 16–18)
for seite, namen in [(16, ['dschungel-bananenstaude', 'dschungel-bambus']), (17, ['dschungel-baumstamm', 'dschungel-monstera']),
                     (18, ['dschungel-felsen', 'dschungel-pilze'])]:
    for teil, name in zip(motive(s(seite), 2), namen):
        deko(teil, name)
print('fertig')
