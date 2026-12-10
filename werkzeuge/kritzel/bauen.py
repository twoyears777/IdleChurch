# Kritzel-Kirche (Kurz-Event, ab 0.83.0, Wunsch Lukas: Strichmännchen-/Skizzen-Stil ohne Canva): baut alle Bilder.
# Aufruf aus dem Repo-Ordner:  python3 werkzeuge/kritzel/bauen.py
# Ablauf: Skripte schreiben SVGs (hand.py = Handstrich), render.cjs macht PNGs (Playwright), hier kommt Bleistift-Körnung
# dazu, Deko wird zu Sprites aus zwei Bildern (Linien zittern, js: deko-Art „blaettern“/„laufen“), alles als WebP ins Repo.
import json, os, random, shutil, subprocess, sys
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HIER, '../..'))
ARBEIT = os.path.join(HIER, '.arbeit'); EV = os.path.join(REPO, 'assets/events/kritzel')
shutil.rmtree(ARBEIT, ignore_errors=True); os.makedirs(os.path.join(ARBEIT, 'svg'))
umg = dict(os.environ, PYTHONPATH=HIER)
def lauf(skript, var=0):
    subprocess.run([sys.executable, os.path.join(HIER, skript)], cwd=ARBEIT, env=dict(umg, KRITZEL_VAR=str(var)), check=True)
svg = lambda n: os.path.join(ARBEIT, 'svg', n + '.svg')

# 1. SVGs: Deko zweimal (zwei Zitter-Bilder), Rest einmal
for var in (0, 1):
    lauf('teile.py', var)
    for n in json.load(open(os.path.join(ARBEIT, 'svg/_mass.json'))): os.replace(svg(n), svg(f'deko{var}~{n}'))
MASS = json.load(open(os.path.join(ARBEIT, 'svg/_mass.json')))
for s in ('gebaeude.py', 'kalle.py', 'rahmen.py', 'ui.py'): lauf(s)
sys.path.insert(0, HIER); os.chdir(ARBEIT)
from teile import DISP  # noqa: E402 (schreibt die SVGs nochmal, schadet nicht)
for n in MASS: os.remove(svg(n))

# 2. Skalierung: Deko 3× Anzeigebreite, Gebäude/Kalle doppelt, Rest 1:1
SK = {}
for n, (w, h) in MASS.items():
    for var in (0, 1): SK[f'deko{var}~{n}'] = 3 * DISP[n.split('-')[0].rstrip('123')] / w
for f in os.listdir('svg'):
    if f.startswith(('geb-', 'kalle')): SK[f[:-4]] = 2
shutil.copy(svg('deko0~papierflieger'), svg('karren')); SK['karren'] = 3.4
json.dump(SK, open('svg/_skala.json', 'w'))
subprocess.run(['node', os.path.join(HIER, 'render.cjs')], cwd=ARBEIT, check=True)

# 3. Nachbearbeiten
R = random.Random(5)
def koernung(im):
    im = im.convert('RGBA'); a = im.getchannel('A'); px = a.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y]: px[x, y] = int(px[x, y] * R.uniform(.8, 1))
    im.putalpha(a); return im
def papier(im):  # deckende Kachel: leichtes Rauschen der Helligkeit
    im = im.convert('RGB'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            d = R.randint(-5, 4); r, g, b = px[x, y]; px[x, y] = (r + d, g + d, b + d)
    return im
png = lambda n: Image.open(os.path.join(ARBEIT, 'png', n + '.png'))
def speichern(im, ziel, q=88):
    os.makedirs(os.path.dirname(ziel), exist_ok=True); im.save(ziel, 'WEBP', quality=q, method=6); print(os.path.relpath(ziel, REPO), im.size)
def unten(im, w, h, rand=2):  # Inhalt unten bündig auf w×h setzen (wie die anderen Gebäude)
    box = im.getchannel('A').getbbox(); neu = Image.new('RGBA', (w, h))
    neu.paste(im, (0, h - rand - box[3])); return neu
def einpassen(im, w, h):
    im = im.crop(im.getchannel('A').getbbox()); f = min(w / im.width, h / im.height) * .98
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS); neu = Image.new('RGBA', (w, h))
    neu.paste(im, ((w - im.width) // 2, (h - im.height) // 2)); return neu

# Deko: Sprite aus zwei Bildern nebeneinander (Figuren: Pose a/b, sonst zwei Zitter-Varianten)
namen = sorted({n.rsplit('-', 1)[0] if n.endswith(('-a', '-b')) else n for n in MASS})
for n in namen:
    a, b = (f'deko0~{n}-a', f'deko1~{n}-b') if f'{n}-a' in MASS else (f'deko0~{n}', f'deko1~{n}')
    fa, fb = koernung(png(a)), koernung(png(b)); s = Image.new('RGBA', (fa.width * 2, fa.height)); s.paste(fa); s.paste(fb, (fa.width, 0))
    speichern(s, os.path.join(REPO, f'assets/deko/kritzel-{n}.webp'))

# Gebäude: bunt = gebaut, Skizze = noch nicht gebaut (bildVon-Ordner wie bei Rave)
BILD_VON = dict(kreide='jugendgottesdienst', malgruppe='lobpreis', bastelzelt='pfadfinder', bibel='bibel', cafe='kirchencafe', flieger='jugendkreis')
for n, ordner in BILD_VON.items():
    speichern(unten(koernung(png(f'geb-{n}-bunt')), 540, 520), f'{EV}/ministries/{ordner}/gebaeude.webp')
    speichern(unten(koernung(png(f'geb-{n}-skizze')), 540, 520), f'{EV}/ministries/{ordner}/gebaeude-skizze.webp')

# Kalle: Karte 480×600, Welt 320×400, Karten-Hintergrund 720×576
k = koernung(png('kalle').resize((480, 600), Image.LANCZOS))
speichern(unten(k, 480, 600, 1), os.path.join(REPO, 'assets/mitarbeiter/kalle.webp'))
speichern(unten(k, 480, 600, 1).resize((320, 400), Image.LANCZOS), os.path.join(REPO, 'assets/mitarbeiter/welt/kalle.webp'))
speichern(papier(png('kalle-hintergrund').resize((720, 576), Image.LANCZOS)), os.path.join(REPO, 'assets/karten/hintergrund-kalle.webp'))
speichern(koernung(png('rahmen-kritzel')), os.path.join(REPO, 'assets/karten/eigen-kritzel.webp'))

# Boden, Symbole, Papierflieger (statt Van)
speichern(papier(png('ui-wiese')), f'{EV}/welt/wiese.webp', 84); speichern(papier(png('ui-weg')), f'{EV}/welt/weg.webp', 84)
speichern(koernung(png('ui-stern')), f'{EV}/ui/stern.webp'); speichern(koernung(png('ui-spenden')), f'{EV}/ui/spenden.webp')
speichern(koernung(png('ui-event')), f'{EV}/ui/event.webp'); speichern(koernung(png('ui-event-banner')), f'{EV}/ui/event-banner.webp')
speichern(einpassen(koernung(png('karren')), 400, 311), f'{EV}/welt/karren.webp')
