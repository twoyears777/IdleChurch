# Dirt-Kirche (Kurz-Event block-2026, ab 0.90.0): baut alle Bilder – ohne Canva, fester Zufall, reproduzierbar.
# Aufruf aus dem Repo-Ordner:  python3 werkzeuge/block/bauen.py
# Stil B (Lukas 10.12.2026: „das ist super“): fast frontale 2,5D-Ansicht, 16×16-Texturen je Block, dunkle Kontur.
# Renderer + Texturen: voxel.py, Modelle: modelle.py. Ausgabe: assets/events/block/, assets/deko/block-*.webp und die
# Maße design/eventwelt/block-masse.js.
# ab 0.90.0: EIN Texelraster – im Spiel ist jedes Texel 1 CSS-px groß (= 2 bzw. 3 Gerätepixel). Darum:
#   Deko 3 Bildpixel je Texel, angezeigt so breit wie sie Texel hat (block-masse.js); Gebäude 4 Bildpixel je Texel in
#   512 × 492 (= --gebaeude-breite 128 px); Lore 6 Bildpixel je Texel in 384 px (= karrenBreite 64 px); Wiese/Weg 1 Pixel
#   je Texel als 256-px-Kachel (im Spiel 256 px). Kontur überall 1 Texel.
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from voxel import Tex, rendern, gross, umranden, T  # noqa: E402
import modelle as M  # noqa: E402

REPO = os.path.abspath(os.path.join(HIER, '../..'))
EV = os.path.join(REPO, 'assets/events/block'); DEKO = os.path.join(REPO, 'assets/deko')
KONTUR = '#2b1d14'
PAL = dict(
    gras=['#7cc04e', '#6cb042', '#8acd5a', '#5c9c38'], erde=['#9a6a44', '#8a5c3a', '#a8774f', '#77503a'], kiesel='#b8a898',
    stein=['#8f8f8f', '#7e7e7e', '#9c9c9c', '#868686'], fuge='#505050', holz=['#c79358', '#b8844b', '#d29f63'],
    holzhell=['#e2bd84', '#d4ad72'], dach=['#b0503c', '#9c4634', '#c05c46'], rinde=['#5e4128', '#4f3620', '#6d4c30'],
    laub=['#4c9a34', '#418a2c', '#58a83d', '#3a7d27'], laubdunkel='#2a5e1d', laubhell=['#7cc04e', '#8acd5a', '#6cb042', '#5c9c38'],
    nadel=['#2f6a3a', '#285c32', '#377842'], ziegel=['#a8472f', '#b8553b', '#97412c'], moertel='#cdbfae',
    putz=['#fbf3e2', '#f1e7d2', '#fff9ec'], glas='#9fd3ef', glasrand='#e6f3fa', licht='#ffd36b',
    wolle={'rot': '#d4453a', 'gelb': '#f2c230', 'blau': '#3a6fd8', 'gruen': '#4fae3c', 'lila': '#8e4fc9', 'weiss': '#f3f1ea',
           'orange': '#ee8a2e', 'pink': '#ec7fb0', 'creme': '#f4ecd8'},
    gold=['#f2c230', '#e0a91c', '#ffd84a'], lampe=['#ffe9a0', '#ffd25a', '#d48e1c'], wasser=['#3b8fe0', '#3480d0', '#56a4ee'],
    sand=['#ead9a0', '#dfcc8e', '#f2e3b0'], tuer=['#6b4426', '#5c3a20'])
TEX = Tex(PAL, seed=11)


def R(m, cs=8, dicke=1, **k):
    im = rendern(m, TEX, cs=cs, art='front', leuchtend=M.LEUCHTEND, **k)
    anker = im.info['anker']; im = umranden(im, KONTUR, dicke); im.info['anker'] = anker
    return im


def speichern(im, ziel, verlustfrei=True, q=90):
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    if verlustfrei: im.save(ziel, 'WEBP', lossless=True, quality=100, method=6)
    else: im.save(ziel, 'WEBP', quality=q, method=6)
    print(os.path.relpath(ziel, REPO), im.size, f'{os.path.getsize(ziel) // 1024} KB')


def zuschneiden(*bilder):
    box = None
    for im in bilder:
        b = im.getchannel('A').getbbox()
        box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    return [im.crop(box) for im in bilder]


def einpassen(im, w, h, s, unten=True, rand=2):
    im = im.crop(im.getchannel('A').getbbox())
    s = max(1, min(s, w // im.width, (h - rand) // im.height)); im = gross(im, s)
    neu = Image.new('RGBA', (w, h)); x = (w - im.width) // 2
    neu.paste(im, (x, h - rand - im.height if unten else (h - im.height) // 2)); return neu


# ---------- Gebäude: gebaut + Baustelle (gebaeude-skizze.webp), Viertelblock-Zellen, 4 Bildpixel je Texel ----------
GEB_W, GEB_H, GEB_S = 512, 492, 4


def gebaeude():
    for ordner, f in M.GEBAEUDE.items():
        bm, geist = M.baustelle(f())
        for n, im in (('gebaeude', R(f(), cs=4)), ('gebaeude-skizze', R(bm, cs=4, geist=geist))):
            b = im.getchannel('A').getbbox(); w, h = b[2] - b[0], b[3] - b[1]
            assert w * GEB_S <= GEB_W and h * GEB_S <= GEB_H - 2, f'{ordner}/{n}: {w}×{h} Texel passt nicht in {GEB_W // GEB_S}×{GEB_H // GEB_S}'
            speichern(einpassen(im, GEB_W, GEB_H, GEB_S), f'{EV}/ministries/{ordner}/{n}.webp')


# ---------- Deko: Sprites aus zwei Bildern (oder Einzelbild), 3 Bildpixel je Texel ----------
DEKO_LISTE = {  # name: (Modell-Funktion, cs, zwei Bilder?)
    'eiche': (M.eiche, 8, False), 'birke': (M.birke, 8, False), 'fichte': (M.fichte, 8, False), 'busch': (M.busch, 8, False),
    'huegel': (M.huegel, 4, False), 'wasserfall': (M.wasserfall, 4, True), 'kuerbisfeld': (M.kuerbisfeld, 4, False),
    'weizenfeld': (M.weizenfeld, 4, True), 'zaun': (M.zaun_tor, 4, False), 'mine': (M.minenschacht, 4, False),
    'grasstufe': (M.grasstufe, 4, False), 'wolke': (M.wolke, 4, False),
    'schaf': (M.schaf, 1, True), 'kuh': (M.kuh, 1, True), 'schwein': (M.schwein, 1, True), 'huhn': (M.huhn, 1, True),
    'fuchs': (M.fuchs, 1, True), 'fackel': (M.fackel, 1, True), 'lagerfeuer': (M.lagerfeuer, 1, True),
    'bienenkorb': (M.bienenkorb, 1, True), 'boot': (M.boot, 1, True), 'schild': (M.schild, 1, False),
    'kiste': (M.kiste, 1, True), 'laterne': (M.laterne, 1, True), 'pilze': (M.pilze, 1, False),
    'blumen': (M.blumen, 1, True), 'gras': (M.gras, 1, True),
    'passant1': (lambda p: M.figur(p), 1, True),
    'passant2': (lambda p: M.figur(p, hemd='#3a9ad9', hose='#4a3a2a', haar='#e0b040'), 1, True),
    'passant3': (lambda p: M.figur(p, hemd='#8e4fc9', hose='#2f4f8f', haar='#2a201c', haut='#c98d5e'), 1, True),
    'springer': (lambda p: M.figur(p, hemd='#4fae3c', hose='#6b4426', haar='#d4453a', huepfen=True), 1, True),
    'farmer': (lambda p: M.figur(p, hemd='#c9a227', hose='#3a6fd8', haar='#7a5230', hut='#e2c25a'), 1, True),
}
LICHT_AM_BODEN = {'fackel': (10, 4), 'lagerfeuer': (18, 6)}  # warmer Schein am Fuß: Halbachsen in Texeln


def mit_param(f):
    try: f(0); return f
    except TypeError: return lambda p: f()


def lichtschein(im, rx, ry, farbe=(255, 176, 74)):
    """Pixeliger warmer Lichtfleck am Boden (in Texeln gerastert, zwei Stufen), liegt unter dem Bild."""
    b = im.getchannel('A').getbbox(); cx = (b[0] + b[2]) / 2; cy = b[3] - 2
    neu = Image.new('RGBA', (im.width + 2 * rx, im.height + ry)); ox = rx
    px = neu.load()
    for y in range(neu.height):
        for x in range(neu.width):
            d = ((x - ox - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d <= 1: px[x, y] = farbe + ((70 if d < .45 else 38),)
    neu.alpha_composite(im, (ox, 0)); return neu


def deko_bilder(name):
    f, cs, zwei = DEKO_LISTE[name]; f = mit_param(f)
    m0, m1 = f(0), f(1) if zwei else f(0)
    grenzen = set(m0) | set(m1)
    a, b = R(m0, cs=cs, grenzen=grenzen), R(m1, cs=cs, grenzen=grenzen)
    if name in LICHT_AM_BODEN: a, b = (lichtschein(x, *LICHT_AM_BODEN[name]) for x in (a, b))
    return a, b


def guckbaum_bilder():
    """Easter Egg: hinter der Eiche guckt ab und zu ein Klötzchen-Mann hervor – Kopf aus dem Figuren-Modell, die linke
    Hälfte steckt hinter dem Stamm (Baum wird darübergelegt)."""
    a = R(M.eiche())
    f = R(M.figur(0, hemd='#d4453a', hose='#2f4f8f', haar='#2a201c'), cs=1)
    fb = f.getchannel('A').getbbox(); kopf = f.crop((fb[0], fb[1], fb[2], fb[1] + int((fb[3] - fb[1]) * .45)))
    tx, ty = a.info['anker'](4, 0, 4)                                   # hintere rechte Stammkante am Boden
    b = Image.new('RGBA', a.size)
    b.alpha_composite(kopf, (int(tx) - kopf.width // 3, int(ty) - kopf.height - 3))
    b.alpha_composite(a)
    return a, b


def teich_bilder():
    """Teich + Angler auf dem Steg (zwei Modelle mit verschiedener Zellgröße, über den Ankerpunkt zusammengesetzt)."""
    out = []
    for p in (0, 1):
        grenzen = set(M.teich(0)) | set(M.teich(1))
        ti = R(M.teich(p), cs=4, grenzen=grenzen)
        ai = R(M.angler(p), cs=1, grenzen=set(M.angler(0)) | set(M.angler(1)))
        tx, ty = ti.info['anker'](2, 3, 1); ax, ay = ai.info['anker'](0, 0, 0)
        neu = Image.new('RGBA', (ti.width + ai.width, ti.height + ai.height))
        oy = ai.height
        neu.alpha_composite(ti, (0, oy)); neu.alpha_composite(ai, (int(tx - ax), int(oy + ty - ay)))
        out.append(neu)
    return out


def sprite(a, b, s=3, einzeln=False):
    """Zwei Bilder nebeneinander (Deko-Arten blaettern/wechseln/laufen schalten um); einzeln = nur ein Bild (ohne Bewegung)."""
    a, b = zuschneiden(a, b)
    a, b = gross(a, s), gross(b, s)
    if einzeln: return a
    sp = Image.new('RGBA', (a.width * 2, a.height)); sp.paste(a); sp.paste(b, (a.width, 0)); return sp


def deko():
    masse = {}
    for name in DEKO_LISTE:
        zwei = DEKO_LISTE[name][2]
        sp = sprite(*deko_bilder(name), einzeln=not zwei); speichern(sp, f'{DEKO}/block-{name}.webp')
        masse[name] = sp.width // (6 if zwei else 3)
    for name, f in (('teich', teich_bilder), ('guckbaum', guckbaum_bilder)):
        sp = sprite(*f()); speichern(sp, f'{DEKO}/block-{name}.webp'); masse[name] = sp.width // 6
    zeilen = ',\n'.join(f'  {k}: {v}' for k, v in sorted(masse.items()))
    with open(os.path.join(REPO, 'design/eventwelt/block-masse.js'), 'w') as d:
        d.write('// DESIGN: Anzeigebreite der Deko-Bilder der Dirt-Kirche in px (= Texel, 1 Texel = 1 px) – ERZEUGT von\n'
                '// werkzeuge/block/bauen.py, nicht von Hand ändern. Genutzt von design/eventwelt/block.js (ab 0.90.0).\n'
                f'export default {{\n{zeilen},\n}};\n')


# ---------- Boden, Weg, Lore, Symbole ----------
def kachel(mats, fuge, ruhe, seed, n=16):
    """Draufsicht-Kachel aus n × n Blöcken (nahtlos), 1 Pixel je Texel (256 px) – das Spiel vergrößert sie scharf (pixelated)."""
    import random
    r = random.Random(seed); var = [Tex(PAL, seed=100 + i) for i in range(5)]
    zeilen = []
    for by in range(n):
        reihe = []
        for bx in range(n):
            mat = r.choices([m for m, _ in mats], [g for _, g in mats])[0]
            t = var[r.randrange(5)].get(mat, 'oben')[..., :3] * r.uniform(.97, 1.02)
            reihe.append(t)
        zeilen.append(np.concatenate(reihe, 1))
    k = np.concatenate(zeilen, 0)
    mittel = k.reshape(-1, 3).mean(0); k = mittel + (k - mittel) * ruhe
    k[::T, :, :] *= fuge; k[:, ::T, :] *= fuge
    return Image.fromarray(np.clip(k, 0, 255).astype(np.uint8), 'RGB')


def wiese():
    """Gras-Oberfläche: ruhige Grasblöcke, dazu vereinzelt Grasbüschel (2–3 Texel hoch) und Blumen-Texel – nahtlos."""
    import random
    im = kachel([('gras', 1)], .95, .35, 1); px = im.load(); r = random.Random(21)
    for _ in range(22):
        x, y = r.randrange(256), r.randrange(256); hell = r.random() < .5
        for i in range(r.randint(2, 3)):
            c = px[x % 256, (y - i) % 256]; f = 1.12 if hell else .86
            px[x % 256, (y - i) % 256] = tuple(min(255, int(v * f)) for v in c)
        px[(x + 1) % 256, (y - 1) % 256] = tuple(min(255, int(v * (1.08 if hell else .9))) for v in px[(x + 1) % 256, (y - 1) % 256])
    for _ in range(7):
        x, y = r.randrange(256), r.randrange(256); f = r.choice([(236, 92, 80), (246, 214, 74), (244, 240, 232), (150, 110, 220)])
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)): px[(x + dx) % 256, (y + dy) % 256] = f
        px[x % 256, y % 256] = (250, 236, 150)
    return im


def holzrahmen(w, h):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); k = w // 16
    aus, hell, dunkel, mitte = KONTUR, '#f3cf95', '#7a4e2c', '#c9925a'
    d.rectangle([0, 0, w - 1, h - 1], fill=aus); d.rectangle([k, k, w - 1 - k, h - 1 - k], fill=mitte)
    d.polygon([(k, k), (w - k, k), (w - 2 * k, 2 * k), (2 * k, 2 * k), (2 * k, h - 2 * k), (k, h - k)], fill=hell)
    d.polygon([(w - k, k), (w - k, h - k), (k, h - k), (2 * k, h - 2 * k), (w - 2 * k, h - 2 * k), (w - 2 * k, 2 * k)], fill=dunkel)
    return im


def welt_ui():
    speichern(wiese(), f'{EV}/welt/wiese.webp')
    speichern(kachel([('kies', 6), ('bruch', 2)], .82, .8, 2), f'{EV}/welt/weg.webp')
    lo = R(M.lore(), cs=1); b = lo.getchannel('A').getbbox(); assert b[2] - b[0] <= 64, 'Lore breiter als 64 Texel'
    speichern(einpassen(lo, 384, (b[3] - b[1]) * 6 + 12, 6, unten=False), f'{EV}/welt/karren.webp')  # 6 Bildpixel je Texel = 64 px
    w = R(M.kloetzchen(), dicke=1)
    speichern(einpassen(w, 256, 256, 8, unten=False), f'{EV}/ui/stern.webp')
    speichern(einpassen(w, 512, 512, 16, unten=False), f'{EV}/ui/spenden.webp')
    knopf = holzrahmen(256, 256)
    g = einpassen(R(M.grasblock()), 170, 150, 6, unten=False); kr = einpassen(R(M.kreuz(), cs=4), 70, 100, 4, unten=False)
    knopf.alpha_composite(g, (43, 78)); knopf.alpha_composite(kr, (93, 22)); speichern(knopf, f'{EV}/ui/event.webp')
    # Banner in Viertelblöcken (cs=4), damit die Szene das Bild in der Breite füllt; der Titel steht mittig auf dem Schild
    b = R(M.banner(), cs=4, dicke=1); mx, my = b.info['anker'](40, 14, 2); box = b.getchannel('A').getbbox()
    s = max(1, min(720 // (box[2] - box[0]), 340 // (box[3] - box[1])))
    ban = Image.new('RGBA', (720, 360)); g = gross(b, s)
    ban.alpha_composite(g, (int(360 - mx * s), int(180 - my * s)))  # Schildmitte genau auf die Bildmitte (dort steht der Titel)
    speichern(ban, f'{EV}/ui/event-banner.webp')


if __name__ == '__main__':
    teile = sys.argv[1:] or ['gebaeude', 'deko', 'welt']
    if 'gebaeude' in teile: gebaeude()
    if 'deko' in teile: deko()
    if 'welt' in teile: welt_ui()
