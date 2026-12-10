# Dirt-Kirche – drei Stil-Entwürfe (A: isometrisch/Tag, B: 2,5D frontal mit dicker Kontur, C: Abend mit Fackellicht).
# Aufruf: python3 werkzeuge/block/entwurf.py <ausgabeordner>   (schreibt je Entwurf einen Unterordner A/B/C mit Bildern)
# Alles Vorschlag Claude, selbst gezeichnet (voxel.py).
import os, sys, random
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voxel import Tex, rendern, gross, umranden, leuchten, kachel, hx, T  # noqa: E402

AUS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/block-entwurf'

BASIS = dict(
    gras=['#5daa3c', '#4f9a33', '#6cbb47', '#3f8a2a'], erde=['#8a5a36', '#7a4e2e', '#9b6a42', '#64402a'], kiesel='#a8988a',
    stein=['#8f8f8f', '#7e7e7e', '#9c9c9c', '#868686'], fuge='#505050', holz=['#b4834c', '#a47440', '#bf8e55'],
    holzhell=['#dcb67e', '#cca46c'], dach=['#6e4b2e', '#5f4128', '#7a5636'], rinde=['#5e4128', '#4f3620', '#6d4c30'],
    laub=['#3f8f2e', '#358026', '#4aa037', '#2f7322'], laubdunkel='#235218', ziegel=['#a8472f', '#b8553b', '#97412c'], moertel='#cdbfae',
    putz=['#efe9dd', '#e3dccf', '#f7f3ea'], glas='#9fd3ef', glasrand='#e6f3fa', licht='#ffd36b',
    wolle={'rot': '#d4453a', 'gelb': '#f2c230', 'blau': '#3a6fd8', 'gruen': '#4fae3c', 'lila': '#8e4fc9', 'weiss': '#f3f1ea', 'orange': '#ee8a2e', 'pink': '#ec7fb0', 'creme': '#f4ecd8'},
    gold=['#f2c230', '#e0a91c', '#ffd84a'], lampe=['#ffe9a0', '#ffd25a', '#d48e1c'], wasser=['#3b7fd6', '#3473c4', '#4a8fe0'],
    sand=['#e6d69c', '#dccb8c', '#efe1ad'])
STILE = {  # s_geb = höchste Vergrößerung der Gebäude (ganzzahlig, passt sich an)
    'A': dict(art='iso', pal=BASIS, nacht=None, kontur=None, s_geb=4),
    'B': dict(art='front', pal=dict(BASIS, gras=['#7cc04e', '#6cb042', '#8acd5a', '#5c9c38'], erde=['#9a6a44', '#8a5c3a', '#a8774f', '#77503a'],
                                    holz=['#c79358', '#b8844b', '#d29f63'], dach=['#b0503c', '#9c4634', '#c05c46'],
                                    putz=['#fbf3e2', '#f1e7d2', '#fff9ec']), nacht=None, kontur='#2b1d14', dicke=2, s_geb=5),
    'C': dict(art='iso', pal=dict(BASIS, gras=['#3f7f3a', '#356f31', '#4a8c42', '#2c5f2a'], laub=['#2f6a2e', '#285c27', '#377735', '#214d20']),
              nacht=(.52, .56, .78), kontur=None, s_geb=4),
}


def box(m, x0, x1, y0, y1, z0, z1, mat):
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            for z in range(z0, z1 + 1): m[(x, y, z)] = mat


def weg(m, *zellen):
    for z in zellen: m.pop(z, None)


def kirche(abend=False):
    """Block-Gottesdienst: Schiff mit Satteldach, Eingangsturm vorn in der Mitte mit Glocke und goldenem Kreuz."""
    m = {}; fenster = 'fenster' if abend else 'glas'
    box(m, 0, 11, 0, 1, 0, 5, 'bruch')
    box(m, 0, 11, 2, 5, 0, 5, 'putz')
    for x in (0, 11):
        for z in (0, 5): box(m, x, x, 2, 5, z, z, 'stamm')
    for x in (1, 2, 9, 10): box(m, x, x, 3, 4, 0, 0, fenster)
    box(m, 11, 11, 3, 4, 2, 3, fenster)
    for i, y in enumerate(range(6, 9)):  # Dach in Stufen (Dachziegel aus dunklem Holz), Giebel aus Putz
        box(m, -1, 12, y, y, -1 + i, 6 - i, 'dach')
    box(m, -1, 12, 9, 9, 2, 3, 'dach')
    for x in (-1, 12):
        box(m, x, x, 7, 7, 1, 4, 'putz'); box(m, x, x, 8, 8, 2, 3, 'putz')
    box(m, 12, 12, 7, 8, 2, 3, fenster)
    # Eingangsturm vorn in der Mitte
    box(m, 4, 7, 0, 1, -3, 0, 'bruch'); box(m, 4, 7, 2, 11, -3, 0, 'ziegel')
    for x in (4, 7):
        for z in (-3, 0): box(m, x, x, 2, 11, z, z, 'bruch')
    box(m, 5, 6, 2, 4, -3, -3, 'dach')                      # Tür
    m[(4, 2, -4)] = 'bruch'; m[(7, 2, -4)] = 'bruch'        # Stufen
    box(m, 5, 6, 6, 7, -3, -3, fenster)
    weg(m, *[(x, y, -3) for x in (5, 6) for y in (9, 10)], *[(7, y, z) for z in (-2, -1) for y in (9, 10)])
    box(m, 5, 6, 9, 9, -2, -1, 'gold')                      # Glocke
    box(m, 3, 8, 12, 12, -4, 1, 'dach'); box(m, 4, 7, 13, 13, -3, 0, 'dach'); box(m, 5, 6, 14, 14, -2, -1, 'dach')
    box(m, 5, 5, 15, 17, -2, -2, 'gold'); box(m, 4, 6, 16, 16, -2, -2, 'gold')  # Kreuz
    if abend:
        m[(3, 4, -1)] = 'lampe'; m[(8, 4, -1)] = 'lampe'
    return m


def band(abend=False):
    """Pixel-Band: Holzbühne, bunte Wollwand, Boxentürme, Lichttraverse, Schlagzeug, Mikro, Keyboard."""
    m = {}
    box(m, 0, 11, 0, 1, 0, 5, 'bretter')
    box(m, 3, 8, 0, 0, -1, -1, 'bretterhell')               # Treppe
    farben = ['wolle:rot', 'wolle:orange', 'wolle:gelb', 'wolle:gruen', 'wolle:blau', 'wolle:lila']
    box(m, 0, 11, 2, 7, 5, 5, 'wolle:weiss')
    for y in range(2, 8):
        for x in range(0, 12): m[(x, y, 4)] = farben[(x // 2 + y // 2) % 6]
    box(m, 0, 1, 2, 7, 1, 2, 'box'); box(m, 10, 11, 2, 7, 1, 2, 'box')
    box(m, 0, 0, 8, 10, 5, 5, 'stamm'); box(m, 11, 11, 8, 10, 5, 5, 'stamm'); box(m, 0, 11, 11, 11, 4, 5, 'dach')
    for x in (2, 4, 7, 9): m[(x, 10, 4)] = 'lampe'
    box(m, 5, 6, 2, 3, 2, 3, 'wolle:rot'); box(m, 5, 6, 4, 4, 2, 3, 'gold')
    m[(3, 2, 1)] = 'gold'; m[(3, 3, 1)] = 'gold'; box(m, 7, 8, 2, 2, 1, 1, 'box')
    return m


def lore(phase=0):
    """Lore (eigene Form): Holzkasten mit Eisenkante auf vier Rädern, voller bunter Klötzchen."""
    m = {}
    box(m, 0, 13, 2, 7, 0, 9, '#8a5a34'); box(m, 1, 12, 3, 7, 1, 8, 'leer')
    box(m, 0, 13, 7, 7, 0, 0, '#5b5f68'); box(m, 0, 13, 7, 7, 9, 9, '#5b5f68'); box(m, 0, 0, 7, 7, 0, 9, '#5b5f68'); box(m, 13, 13, 7, 7, 0, 9, '#5b5f68')
    weg(m, *[k for k, v in m.items() if v == 'leer'])
    fs = ['wolle:rot', 'wolle:gelb', 'wolle:blau', 'wolle:gruen', 'wolle:lila', 'wolle:orange']; r = random.Random(4)
    for x in range(1, 13, 2):
        for z in range(1, 9, 2):
            h = r.choice([6, 7, 8]) if phase == 0 else r.choice([6, 7, 8, 9])
            box(m, x, x + 1, 3, h, z, z + 1, r.choice(fs))
    for x in (2, 10):
        for z in (-1, 10): box(m, x, x + 1, 0, 1, z, z, '#2c2c30')
    return m


def baustelle(m):
    geist = {k for k in m if k[1] >= 2}
    for k in list(geist):
        if k[1] == 2 and k[2] >= 4: geist.discard(k)  # unterste Reihe der Rückwand steht schon
    for x in (-1, 10):
        for y in range(0, 9): m[(x, y, -1)] = 'geruest'
    for z in range(0, 6): m[(-1, 8, z)] = 'geruest'
    box(m, -1, 10, 8, 8, -1, -1, 'geruest')
    m[(8, 2, 0)] = 'bruch'; m[(9, 2, 0)] = 'bretter'; m[(9, 3, 0)] = 'bruch'
    return m, geist


# ---------- Deko (cs=2: jede Zelle ein kleiner Würfel, Flachfarben) ----------
def figur(phase=0, hemd='#e8542f', hose='#2f4f8f', haar='#5a3a22', haut='#f0c39a'):
    """Klötzchen-Mensch (eigener Entwurf): großer Kastenkopf, kurzer Körper, runde Pixelaugen."""
    m = {}
    l1, l2 = (0, 1) if phase == 0 else (1, 0)
    box(m, 1, 2, 0 + l1, 3, 2, 4, hose); box(m, 5, 6, 0 + l2, 3, 2, 4, hose)
    box(m, 1, 2, 0 + l1, 0 + l1, 1, 4, '#3a2a20'); box(m, 5, 6, 0 + l2, 0 + l2, 1, 4, '#3a2a20')
    box(m, 0, 7, 4, 9, 1, 5, hemd)
    box(m, -2, -1, 5 + l2, 9, 2, 4, hemd); box(m, 8, 9, 5 + l1, 9, 2, 4, hemd)
    box(m, -2, -1, 4 + l2, 4 + l2, 2, 4, haut); box(m, 8, 9, 4 + l1, 4 + l1, 2, 4, haut)
    box(m, -1, 8, 10, 18, -1, 7, haut)
    box(m, -1, 8, 18, 19, -1, 7, haar); box(m, -1, 8, 13, 17, 6, 7, haar); box(m, 8, 8, 14, 17, 3, 7, haar)
    for x in (1, 5):  # Augen 2×3 mit Glanzpunkt
        box(m, x, x + 1, 13, 15, -1, -1, '#23201f'); m[(x, 15, -1)] = '#ffffff'
    box(m, 0, 0, 12, 12, -1, -1, '#f29a9a'); box(m, 7, 7, 12, 12, -1, -1, '#f29a9a')
    box(m, 3, 4, 11, 11, -1, -1, '#b8584f')
    return m


def schaf(phase=0):
    """Eigenes Schaf: cremefarbene Wolle in Stufen, dunkles Gesicht, rotes Halsband mit Glöckchen."""
    m = {}
    box(m, 0, 9, 3, 9, 2, 15, 'wolle:creme'); box(m, 1, 8, 10, 10, 3, 14, 'wolle:creme')
    for x, z in ((1, 3), (7, 3), (1, 13), (7, 13)): box(m, x, x + 1, 0, 2, z, z + 1, '#3b2f2a')
    kopf_y = 6 if phase == 0 else 3
    box(m, 2, 7, kopf_y, kopf_y + 5, -3, 1, '#4a3a33')
    box(m, 2, 7, kopf_y + 5, kopf_y + 6, -2, 1, 'wolle:creme')
    for x in (3, 6): box(m, x, x, kopf_y + 3, kopf_y + 3, -4, -4, '#111111'); m[(x, kopf_y + 4, -4)] = '#111111'
    box(m, 3, 6, kopf_y + 3, kopf_y + 4, -4, -4, '#4a3a33'); [m.__setitem__((x, kopf_y + 3, -4), '#111111') for x in (3, 6)]
    m[(3, kopf_y + 4, -4)] = '#ffffff'; m[(6, kopf_y + 4, -4)] = '#ffffff'
    box(m, 4, 5, kopf_y + 1, kopf_y + 1, -4, -4, '#2a201c')
    box(m, 1, 8, kopf_y - 1, kopf_y - 1, -1, 2, '#d4453a'); box(m, 4, 5, kopf_y - 3, kopf_y - 2, -2, -2, 'gold')
    return m


def fackel(phase=0):
    m = {}
    box(m, 0, 1, 0, 9, 0, 1, '#7a5230')
    box(m, 0, 1, 9, 9, 0, 1, '#3b2a1c')
    f = ['#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f']
    box(m, 0, 1, 11, 12, 0, 1, f[1]); m[(0, 11, 0)] = f[0]
    if phase == 0: box(m, 0, 1, 13, 13, 0, 0, f[2]); m[(1, 14, 0)] = f[3]
    else: box(m, 0, 0, 13, 14, 0, 1, f[2]); m[(0, 15, 1)] = f[3]
    return m


def baum():
    m = {}
    box(m, 2, 3, 0, 5, 2, 3, 'stamm')
    box(m, 0, 5, 4, 7, 0, 5, 'laub')
    for x, z in ((0, 0), (5, 0), (0, 5), (5, 5)): box(m, x, x, 7, 7, z, z, 'leer')
    box(m, 1, 4, 8, 9, 1, 4, 'laub'); box(m, 1, 1, 9, 9, 1, 1, 'leer'); box(m, 4, 4, 9, 9, 4, 4, 'leer')
    weg(m, *[k for k, v in m.items() if v == 'leer'])
    return m


def blumen(phase=0):
    m = {}
    box(m, 0, 9, 0, 1, 0, 7, '#5d9e3a')
    for i, (x, z, f, h) in enumerate(((1, 1, '#e8453a', 4), (5, 2, '#f2c230', 5), (2, 5, '#8e4fc9', 3), (7, 5, '#ec7fb0', 4))):
        hh = h + (1 if (phase + i) % 2 else 0)
        box(m, x, x, 2, 1 + hh, z, z, '#3f8a2a')
        box(m, x - 1 if f != '#f2c230' else x, x + 1 if f != '#f2c230' else x, 2 + hh, 2 + hh, z, z, f); box(m, x, x, 2 + hh, 2 + hh, z - 1, z + 1, f)
        m[(x, 2 + hh, z)] = '#fff3b0'
    return m


def wolke():
    m = {}
    box(m, 0, 11, 0, 2, 0, 5, '#ffffff'); box(m, 2, 8, 3, 4, 1, 4, '#ffffff'); box(m, 10, 13, 0, 1, 1, 4, '#ffffff')
    return m


def stern_wuerfel():
    m = {}
    f = {(0, 0, 0): 'wolle:blau', (1, 0, 0): 'wolle:rot', (0, 1, 0): 'wolle:gelb', (1, 1, 0): 'wolle:gruen',
         (0, 0, 1): 'wolle:lila', (1, 0, 1): 'wolle:blau', (0, 1, 1): 'wolle:rot', (1, 1, 1): 'wolle:orange'}
    m.update(f); return m


def gras_block():
    m = {}
    box(m, 0, 1, 0, 1, 0, 1, 'gras'); return m


def einpassen(im, w, h, s, unten=True, rand=2):
    im = im.crop(im.getchannel('A').getbbox())
    s = max(1, min(s, w // im.width, h // im.height))  # nur ganzzahlig vergrößern (knackige Pixel)
    einpassen.zuletzt = s
    im = gross(im, s)
    neu = Image.new('RGBA', (w, h)); x = (w - im.width) // 2
    neu.paste(im, (x, h - rand - im.height if unten else (h - im.height) // 2)); return neu


def sprite(a, b):
    w = max(a.width, b.width); h = max(a.height, b.height)
    s = Image.new('RGBA', (w * 2, h))
    s.paste(a, ((w - a.width) // 2, h - a.height)); s.paste(b, (w + (w - b.width) // 2, h - b.height)); return s


def bevel(w, h, stil):
    """Inventar-Slot / Knopf-Rahmen als Bild (für den Event-Knopf)."""
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    if stil == 'A': aus, hell, dunkel, mitte = '#1e1e1e', '#ffffff', '#555555', '#c6c6c6'
    elif stil == 'B': aus, hell, dunkel, mitte = '#2b1d14', '#f0c98f', '#7a4e2c', '#c9925a'
    else: aus, hell, dunkel, mitte = '#0f0d16', '#6b6580', '#1f1c2b', '#37324a'
    d.rectangle([0, 0, w - 1, h - 1], fill=aus); k = w // 16
    d.rectangle([k, k, w - 1 - k, h - 1 - k], fill=mitte)
    d.polygon([(k, k), (w - k, k), (w - 2 * k, 2 * k), (2 * k, 2 * k), (2 * k, h - 2 * k), (k, h - k)], fill=hell)
    d.polygon([(w - k, k), (w - k, h - k), (k, h - k), (2 * k, h - 2 * k), (w - 2 * k, h - 2 * k), (w - 2 * k, 2 * k)], fill=dunkel)
    return im


def bauen(name, st):
    ziel = os.path.join(AUS, name); os.makedirs(ziel, exist_ok=True)
    tex = Tex(st['pal'], seed=11); art = st['art']; nacht = st['nacht']; abend = nacht is not None
    hell = ('lampe', 'fenster', '#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f')
    R = lambda m, **k: rendern(m, tex, art=art, nacht=nacht, leuchtend=hell, **k)
    def nach(im, s):
        if st['kontur']: im = umranden(im, st['kontur'], st.get('dicke', 1) if im.width > 100 else 1)
        return im
    def glimmen(im):
        return leuchten(im, '#ffb04a', radius=7, staerke=1.1) if abend else im
    def speichern(im, n): im.save(os.path.join(ziel, n)); print(name, n, im.size)

    bm, geist = baustelle(band(abend))
    geb = {'kirche.png': nach(R(kirche(abend)), 0), 'band-baustelle.png': nach(R(bm, geist=geist), 0), 'band.png': nach(R(band(abend)), 0)}
    s = st['s_geb']
    for im in geb.values(): einpassen(im, 540, 520, s); s = min(s, einpassen.zuletzt)  # alle Gebäude gleich groß gepixelt
    print(name, 'Gebäude-Vergrößerung', s)
    for n, im in geb.items(): speichern(einpassen(im, 540, 520, s) if 'baustelle' in n else glimmen(einpassen(im, 540, 520, s)), n)
    # Deko
    fig = lambda p, **kw: nach(R(figur(p, **kw), cs=2), 0)
    speichern(sprite(einpassen(fig(0), 150, 200, 3), einpassen(fig(1), 150, 200, 3)), 'figur.png')
    speichern(sprite(einpassen(fig(0, hemd='#3a9ad9', hose='#4a3a2a', haar='#e0b040'), 150, 200, 3),
                     einpassen(fig(1, hemd='#3a9ad9', hose='#4a3a2a', haar='#e0b040'), 150, 200, 3)), 'figur2.png')
    sa = einpassen(nach(R(schaf(0), cs=2), 0), 220, 170, 3); sb = einpassen(nach(R(schaf(1), cs=2), 0), 220, 170, 3)
    speichern(sprite(sa, sb), 'schaf.png')
    fa = glimmen(einpassen(nach(R(fackel(0), cs=2), 0), 90, 150, 4)); fb = glimmen(einpassen(nach(R(fackel(1), cs=2), 0), 90, 150, 4))
    if not abend:
        fa = leuchten(fa, '#ffc04a', radius=4, staerke=.5); fb = leuchten(fb, '#ffc04a', radius=4, staerke=.5)
    speichern(sprite(fa, fb), 'fackel.png')
    speichern(einpassen(nach(R(baum()), 0), 200, 240, 2), 'baum.png')
    speichern(einpassen(nach(R(wolke(), cs=4), 0), 240, 120, 3, unten=False), 'wolke.png')
    speichern(sprite(einpassen(nach(R(blumen(0), cs=2), 0), 160, 120, 4), einpassen(nach(R(blumen(1), cs=2), 0), 160, 120, 4)), 'blumen.png')
    la = einpassen(nach(R(lore(0), cs=2), 0), 400, 311, 4, unten=False); speichern(la, 'karren.png')
    # Symbole
    RU = lambda m, **k: rendern(m, tex, art=art, **k)
    w = nach(RU(stern_wuerfel()), 0); w = umranden(w, '#1a1410') if not st['kontur'] else w
    speichern(einpassen(w, 256, 256, 6, unten=False), 'stern.png')
    knopf = bevel(256, 256, name)
    g = RU(gras_block()); kr = {}; box(kr, 1, 1, 0, 5, 0, 0, 'gold'); box(kr, 0, 2, 3, 3, 0, 0, 'gold')
    gi = einpassen(umranden(g, '#1a1410'), 180, 160, 5, unten=False)
    ki = einpassen(umranden(RU(kr, cs=4), '#1a1410'), 80, 110, 3, unten=False)
    icon = Image.new('RGBA', (256, 256)); icon.alpha_composite(gi, (38, 70)); icon.alpha_composite(ki, (88, 18))
    knopf.alpha_composite(icon); speichern(knopf, 'event.png')
    # Kacheln: Wiese (Grasblöcke von oben, Varianten), Weg (Kies/Bruchstein)
    var = [Tex(st['pal'], seed=100 + i) for i in range(5)]; r = random.Random(3)
    def boden(mat, n=16, fuge=.9, f=1.0, ruhe=.55):
        bl = [v.get(mat, 'oben')[..., :3] for v in var]; zeilen = []
        for by in range(n):
            zeilen.append(np.concatenate([bl[r.randrange(5)] * r.uniform(.96, 1.03) for _ in range(n)], 1))
        k = np.concatenate(zeilen, 0)
        mittel = k.reshape(-1, 3).mean(0); k = mittel + (k - mittel) * ruhe
        k[::T, :, :] *= fuge; k[:, ::T, :] *= fuge
        if nacht: k *= np.array(nacht) * 1.15
        k *= f
        return gross(Image.fromarray(np.clip(k, 0, 255).astype(np.uint8), 'RGB'), 3)
    speichern(boden('gras', fuge=.93 if name != 'B' else .9), 'wiese.png')
    speichern(boden('kies' if name != 'B' else 'bruch', fuge=1.0 if name != 'B' else .8), 'weg.png')


for n in sys.argv[2:] or STILE:
    bauen(n, STILE[n])
