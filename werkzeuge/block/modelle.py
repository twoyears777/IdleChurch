# Dirt-Kirche (block-2026): alle Voxel-Modelle (Vorschlag Claude, Stil B gewählt von Lukas 10.12.2026).
# Ein Modell = dict {(x, y, z): material}; Achsen x rechts, y oben, z nach hinten (vorne = kleines z).
# Materialien: Texturen aus voxel.py (gras, erde, bruch, bretter, …) oder Flachfarben '#rrggbb'.
# Eigene Formen und Farben – keine nachgebauten Figuren, Tiere oder Blöcke aus anderen Spielen.
import random

LEUCHTEND = ('lampe', 'fenster', '#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f', '#ffe37a')


def box(m, x0, x1, y0, y1, z0, z1, mat):
    for x in range(min(x0, x1), max(x0, x1) + 1):
        for y in range(min(y0, y1), max(y0, y1) + 1):
            for z in range(min(z0, z1), max(z0, z1) + 1): m[(x, y, z)] = mat


def weg(m, *zellen):
    for z in zellen: m.pop(z, None)


def leeren(m, x0, x1, y0, y1, z0, z1):
    weg(m, *[(x, y, z) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1) for z in range(z0, z1 + 1)])


# ======================= Gebäude (cs=8: eine Zelle = halber Block) =======================

def kirche():
    """Block-Gottesdienst: Schiff mit Stufendach, Eingangsturm vorn in der Mitte, Glocke, goldenes Kreuz."""
    m = {}
    box(m, 0, 11, 0, 1, 0, 5, 'bruch')
    box(m, 0, 11, 2, 5, 0, 5, 'putz')
    for x in (0, 11):
        for z in (0, 5): box(m, x, x, 2, 5, z, z, 'stamm')
    for x in (1, 2, 9, 10): box(m, x, x, 3, 4, 0, 0, 'glas')
    box(m, 11, 11, 3, 4, 2, 3, 'glas')
    for i, y in enumerate(range(6, 9)):
        box(m, -1, 12, y, y, -1 + i, 6 - i, 'dach')
    box(m, -1, 12, 9, 9, 2, 3, 'dach')
    for x in (-1, 12):
        box(m, x, x, 7, 7, 1, 4, 'putz'); box(m, x, x, 8, 8, 2, 3, 'putz')
    box(m, 12, 12, 7, 8, 2, 3, 'glas')
    box(m, 4, 7, 0, 1, -3, 0, 'bruch'); box(m, 4, 7, 2, 11, -3, 0, 'ziegel')
    for x in (4, 7):
        for z in (-3, 0): box(m, x, x, 2, 11, z, z, 'bruch')
    box(m, 5, 6, 2, 4, -3, -3, 'dach')                       # Tür
    m[(4, 2, -4)] = 'bruch'; m[(7, 2, -4)] = 'bruch'
    box(m, 5, 6, 6, 7, -3, -3, 'glas')
    leeren(m, 5, 6, 9, 10, -3, -3); leeren(m, 7, 7, 9, 10, -2, -1)
    box(m, 5, 6, 9, 9, -2, -1, 'gold')                       # Glocke
    box(m, 3, 8, 12, 12, -4, 1, 'dach'); box(m, 4, 7, 13, 13, -3, 0, 'dach'); box(m, 5, 6, 14, 14, -2, -1, 'dach')
    box(m, 5, 6, 15, 18, -2, -2, 'gold'); box(m, 4, 7, 17, 17, -2, -2, 'gold')  # Kreuz (2 Zellen breit, frontal)
    return m


def band():
    """Pixel-Band: Holzbühne, bunte Wollwand, Boxentürme, Lichttraverse, Schlagzeug, Mikro, Keyboard."""
    m = {}
    box(m, 0, 11, 0, 1, 0, 5, 'bretter')
    box(m, 3, 8, 0, 0, -1, -1, 'bretterhell')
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


def camp():
    """Baumeister-Camp: gestreiftes Zelt (Giebel nach vorn), Lagerfeuer, Blockstapel, Fahne, halbe Mauer."""
    m = {}
    box(m, 0, 13, 0, 0, 0, 7, 'gras')
    for i in range(6):  # Zelt: Dreieck nach vorn, Streifen
        mat = 'wolle:rot' if i % 2 == 0 else 'wolle:weiss'
        box(m, 1 + i, 10 - i, 1 + i, 1 + i, 2, 7, mat)
    leeren(m, 5, 6, 1, 3, 2, 2)                              # Eingang
    box(m, 5, 6, 1, 3, 3, 3, 'dunkel')
    box(m, 11, 11, 1, 9, 6, 6, 'stamm'); box(m, 12, 13, 7, 9, 6, 6, 'wolle:gruen')  # Fahne
    box(m, 10, 13, 1, 1, 0, 0, 'bruch'); box(m, 12, 13, 2, 2, 0, 0, 'bruch'); m[(13, 3, 0)] = 'bruch'  # halbe Mauer
    box(m, 0, 1, 1, 2, 0, 1, 'bretter'); m[(0, 3, 0)] = 'erz:#3a6fd8'; m[(1, 3, 1)] = 'bretter'
    box(m, 7, 8, 1, 1, 0, 0, 'stamm'); m[(7, 2, 0)] = 'lampe'; m[(8, 2, 0)] = '#ff9a2e'; m[(7, 3, 0)] = '#ffd23f'  # Feuer
    return m


def bibliothek():
    """Bibel-Bibliothek: Haus aus Bücherregal-Blöcken, Stufendach, aufgeschlagenes Buch auf dem First."""
    m = {}
    box(m, 0, 11, 0, 1, 0, 5, 'bruch')
    box(m, 0, 11, 2, 6, 0, 5, 'regal')
    for x in (0, 11):
        for z in (0, 5): box(m, x, x, 2, 6, z, z, 'stamm')
    box(m, 0, 11, 6, 6, 0, 0, 'stamm')
    box(m, 5, 6, 2, 4, 0, 0, 'dach'); m[(5, 4, -1)] = 'lampe'
    box(m, 4, 7, 1, 1, -1, -1, 'bruch')
    for i, y in enumerate(range(7, 10)):
        box(m, -1, 12, y, y, -1 + i, 6 - i, 'dach')
    box(m, -1, 12, 10, 10, 2, 3, 'dach')
    # aufgeschlagenes Buch auf dem First: rote Deckel, weiße Seiten, goldenes Kreuz
    box(m, 2, 9, 11, 11, 1, 4, 'wolle:rot')
    box(m, 2, 4, 12, 12, 1, 4, 'putz'); box(m, 7, 9, 12, 12, 1, 4, 'putz'); box(m, 5, 6, 12, 12, 1, 4, 'wolle:weiss')
    box(m, 2, 3, 13, 13, 1, 4, 'putz'); box(m, 8, 9, 13, 13, 1, 4, 'putz')
    m[(8, 14, 2)] = 'gold'; m[(8, 15, 2)] = 'gold'; m[(8, 16, 2)] = 'gold'; m[(7, 15, 2)] = 'gold'; m[(9, 15, 2)] = 'gold'
    return m


def cafe():
    """Klötzchen-Café: Putzhaus mit Schaufenster, gestreifte Markise, Tische draußen, große Tasse auf dem Dach."""
    m = {}
    box(m, 0, 11, 0, 1, 0, 5, 'bruch')
    box(m, 0, 11, 2, 6, 1, 5, 'putz')
    for x in (0, 11): box(m, x, x, 2, 6, 1, 1, 'stamm')
    box(m, 2, 5, 3, 5, 1, 1, 'glas'); box(m, 8, 9, 2, 4, 1, 1, 'dach')
    box(m, 0, 11, 7, 7, 1, 5, 'dach')
    for x in range(0, 12):  # Markise rot/weiß, schräg nach vorn
        mat = 'wolle:rot' if x % 2 == 0 else 'wolle:weiss'
        m[(x, 6, 0)] = mat; m[(x, 5, -1)] = mat
    for x0 in (1, 8):  # Tische mit Hockern
        m[(x0 + 1, 1, -3)] = 'stamm'; box(m, x0, x0 + 2, 2, 2, -3, -3, 'bretterhell')
    # Tasse auf dem Dach: weiß, Kaffee, Henkel
    box(m, 3, 7, 8, 12, 2, 4, 'wolle:weiss'); box(m, 4, 6, 12, 12, 2, 4, '#6b4226')   # Becher + Kaffee
    leeren(m, 3, 3, 12, 12, 2, 2); leeren(m, 7, 7, 12, 12, 2, 2)
    box(m, 8, 9, 11, 11, 3, 3, 'wolle:weiss'); box(m, 9, 9, 9, 10, 3, 3, 'wolle:weiss'); box(m, 8, 8, 9, 9, 3, 3, 'wolle:weiss')  # Henkel
    box(m, 4, 6, 10, 10, 1, 1, '#d4453a')                                                   # rotes Band mit Kreuz-Herz
    box(m, 1, 9, 8, 8, 1, 5, 'bretterhell')                                                 # Untertasse
    for x, y in ((4, 13), (5, 14)): m[(x, y, 3)] = '#e3e8ef'                                 # Dampf
    return m


def werkbankturm():
    """Werkbank-Kreis: Steinturm mit Zinnen, davor Werkbank, Amboss und Kiste."""
    m = {}
    box(m, 0, 11, 0, 0, 0, 5, 'gras')
    box(m, 6, 11, 1, 13, 1, 5, 'bruch')
    box(m, 7, 10, 2, 12, 1, 1, 'stein')
    box(m, 8, 9, 1, 3, 1, 1, 'dach'); box(m, 8, 9, 7, 8, 1, 1, 'glas')
    for x in range(6, 12):  # Zinnen rundherum, jede zweite Zelle
        for z in range(1, 6):
            if (x in (6, 11) or z in (1, 5)) and (x + z) % 2: m[(x, 14, z)] = 'bruch'
    box(m, 8, 9, 15, 17, 3, 3, 'stamm'); box(m, 9, 11, 16, 17, 3, 3, 'wolle:blau')  # Banner oben
    box(m, 0, 3, 1, 4, 0, 3, 'werkbank')                     # Werkbank (1 × 1 Block)
    box(m, 4, 5, 1, 1, -1, 0, '#3e4148'); box(m, 4, 5, 2, 2, -1, 0, '#555a63')  # Amboss
    box(m, 4, 5, 3, 3, -1, 0, '#6b717c')
    box(m, 12, 13, 1, 2, 1, 2, 'bretter'); box(m, 12, 13, 2, 2, 1, 1, '#c9a227')  # Kiste
    return m


def baustelle(m, gerust_x=(-1, 12), boden=2):
    """Ungebaut: alles ab Höhe `boden` als Bauplan (halbdurchsichtig), dazu Gerüst und ein paar fertige Blöcke."""
    xs = [k[0] for k in m]; zs = [k[2] for k in m]
    vorn = min(zs) - 1; x0, x1 = min(xs) - 1, max(xs) + 1
    geist = {k for k in m if k[1] >= boden}
    for k in list(geist):
        if k[1] == boden and k[0] <= min(xs) + 3: geist.discard(k)  # links steht die erste Reihe schon
    hoch = 7
    for x in (x0, x1 - 2):
        for y in range(0, hoch): m[(x, y, vorn)] = 'geruest'
    box(m, x0, x1 - 2, hoch - 1, hoch - 1, vorn, vorn, 'geruest')
    return m, geist


GEBAEUDE = {  # bildVon-Ordner → Modell
    'jugendgottesdienst': kirche, 'lobpreis': band, 'pfadfinder': camp,
    'bibel': bibliothek, 'kirchencafe': cafe, 'jugendkreis': werkbankturm,
}


# ======================= Landschaft (cs=4: Viertelblock, Texturen laufen weiter) =======================

def teich(phase=0):
    """Teich mit Sandufer, Seerosen und Steg; Wasser glitzert (phase 0/1)."""
    m = {}; w = 'wasser' if phase == 0 else 'wasser~1'
    box(m, 0, 23, 0, 1, 0, 11, 'gras')
    box(m, 2, 21, 1, 1, 2, 10, 'sand')
    box(m, 4, 19, 1, 1, 3, 9, w); box(m, 3, 20, 1, 1, 4, 8, w)
    for x, z in ((7, 5), (14, 7), (16, 4)): m[(x, 2, z)] = '#3f8f2e'; m[(x + 1, 2, z)] = '#3f8f2e'
    m[(8, 3, 5)] = '#ec7fb0' if phase == 0 else '#f7a8cc'
    box(m, 0, 6, 2, 2, 1, 2, 'bretterhell'); box(m, 0, 0, 1, 1, 1, 1, 'stamm'); box(m, 6, 6, 1, 1, 1, 1, 'stamm')  # Steg links
    return m


def huegel():
    """Bruchstein-Hügel mit bunten Erzen und dunklem Höhleneingang."""
    m = {}
    hoehen = [3, 5, 7, 9, 10, 10, 9, 8, 6, 5, 3, 2]
    r = random.Random(8)
    for x, h in enumerate(hoehen):
        for z in range(0, 8):
            hh = max(1, h - abs(z - 3) // 2)
            for y in range(0, hh):
                m[(x * 2, y, z)] = m[(x * 2 + 1, y, z)] = 'stein' if y < hh - 1 else 'gras'
    for x0, y0 in ((2, 2), (16, 3), (7, 6), (19, 1)):
        c = r.choice(['#e0b23a', '#3ac7d8', '#d84a3a', '#4fd86a'])
        for dx in (0, 1):
            for dy in (0, 1): m[(x0 + dx, y0 + dy, 0)] = 'erz:' + c
    leeren(m, 9, 13, 0, 4, 0, 1)                             # Höhleneingang
    box(m, 9, 13, 0, 4, 2, 2, 'dunkel')
    box(m, 9, 13, 0, 0, 0, 1, 'kies')
    return m


def wasserfall(phase=0):
    """Mini-Wasserfall: Felswand mit Gras oben, Wasser stürzt in ein Becken davor (fließt: phase 0/1)."""
    m = {}; w = 'wasser' if phase == 0 else 'wasser~1'
    box(m, 0, 15, 0, 13, 8, 11, 'stein'); box(m, 0, 15, 14, 14, 8, 11, 'gras')
    box(m, 0, 3, 0, 9, 6, 7, 'stein'); box(m, 12, 15, 0, 7, 6, 7, 'stein'); box(m, 0, 2, 10, 10, 6, 7, 'gras')
    box(m, 6, 9, 0, 14, 7, 7, w); box(m, 6, 9, 14, 14, 8, 11, w)       # fallendes Wasser
    box(m, 1, 14, 0, 0, 0, 5, 'stein'); box(m, 2, 13, 0, 0, 1, 5, w)    # Becken
    for x in ((5, 10) if phase == 0 else (6, 9)): m[(x, 1, 6)] = '#e8f6ff'; m[(x + (1 if x < 8 else -1), 2, 6)] = '#e8f6ff'
    return m


def kuerbisfeld():
    """Kürbis- und Melonenfeld auf Ackerboden, Holzzaun rundherum."""
    m = {}
    box(m, 0, 23, 0, 0, 0, 11, 'acker')
    for i, (x, z) in enumerate(((2, 2), (8, 1), (14, 2), (19, 1), (4, 7), (11, 7), (17, 7))):
        box(m, x, x + 3, 1, 3, z, z + 3, 'kuerbis' if i % 2 == 0 else 'melone')
    for x in range(0, 24, 3): box(m, x, x, 1, 3, 0, 0, 'bretter')  # Zaun vorn
    box(m, 0, 23, 2, 2, 0, 0, 'bretter')
    for z in range(0, 12, 3): box(m, 23, 23, 1, 3, z, z, 'bretter')
    box(m, 23, 23, 2, 2, 0, 11, 'bretter')
    return m


def weizenfeld(phase=0):
    """Weizenfeld: Halme wiegen sich (phase 0/1)."""
    m = {}
    box(m, 0, 19, 0, 0, 0, 9, 'acker')
    r = random.Random(3)
    for x in range(1, 19):
        for z in range(1, 9, 2):
            h = 3 + r.randrange(2)
            gelb = r.choice(['#e3c04a', '#d7b23a', '#ecd06a'])
            for y in range(1, h + 1): m[(x, y, z)] = '#8fae3a' if y < 2 else gelb
            if (x + z + phase) % 3 == 0: m[(x, h + 1, z)] = gelb
    return m


def zaun_tor(phase=0):
    """Holzzaun mit Tor."""
    m = {}
    for x in range(0, 24, 3): box(m, x, x, 0, 4, 0, 0, 'bretter')
    box(m, 0, 23, 2, 2, 0, 0, 'bretter'); box(m, 0, 23, 4, 4, 0, 0, 'bretter')
    leeren(m, 9, 14, 0, 4, 0, 0)
    box(m, 9, 9, 0, 5, 0, 0, 'stamm'); box(m, 14, 14, 0, 5, 0, 0, 'stamm')
    box(m, 10, 13, 1, 1, 0, 0, 'bretterhell'); box(m, 10, 13, 3, 3, 0, 0, 'bretterhell')
    box(m, 10, 10, 1, 3, 0, 0, 'bretterhell'); box(m, 13, 13, 1, 3, 0, 0, 'bretterhell')
    return m


def minenschacht():
    """Minenschacht: Felswand mit Holzrahmen, dunkler Stollen, Schienen kommen heraus."""
    m = {}
    box(m, 0, 19, 0, 10, 6, 9, 'stein'); box(m, 0, 19, 11, 11, 6, 9, 'gras')
    box(m, 2, 3, 0, 6, 4, 5, 'stein'); box(m, 16, 17, 0, 4, 4, 5, 'stein')
    box(m, 6, 13, 0, 7, 6, 6, 'dunkel'); leeren(m, 6, 13, 0, 7, 7, 9)
    box(m, 5, 5, 0, 8, 5, 5, 'stamm'); box(m, 14, 14, 0, 8, 5, 5, 'stamm'); box(m, 5, 14, 8, 8, 5, 5, 'stamm')
    m[(9, 7, 4)] = 'lampe'
    for z in range(0, 7):  # Schienen: Schwellen + zwei Eisenstränge
        box(m, 7, 12, 0, 0, z, z, 'bretter' if z % 2 == 0 else 'kies')
        m[(8, 1, z)] = '#7a7f88'; m[(11, 1, z)] = '#7a7f88'
    return m


# ======================= Bäume (cs=8) =======================

def eiche():
    m = {}
    box(m, 2, 3, 0, 5, 2, 3, 'stamm')
    box(m, 0, 5, 4, 7, 0, 5, 'laub')
    for x, z in ((0, 0), (5, 0), (0, 5), (5, 5)): weg(m, (x, 7, z))
    box(m, 1, 4, 8, 9, 1, 4, 'laub'); weg(m, (1, 9, 1), (4, 9, 4))
    return m


def birke():
    m = {}
    box(m, 1, 1, 0, 7, 1, 1, 'birke')
    box(m, 0, 2, 5, 8, 0, 2, 'laubhell'); box(m, 1, 1, 9, 9, 1, 1, 'laubhell')
    weg(m, (0, 8, 0), (2, 8, 2))
    return m


def fichte():
    m = {}
    box(m, 2, 2, 0, 3, 2, 2, 'fichtenstamm')
    for y, r_ in ((2, 2), (3, 2), (4, 1), (5, 2), (6, 1), (7, 1), (8, 0), (9, 0)):
        box(m, 2 - r_, 2 + r_, y, y, 2 - r_, 2 + r_, 'nadel')
    m[(2, 10, 2)] = 'nadel'
    return m


def busch():
    m = {}
    box(m, 0, 3, 0, 1, 0, 2, 'laub'); box(m, 1, 2, 2, 2, 0, 1, 'laub')
    return m


# ======================= Kleine Deko (cs=2: Flachfarben) =======================

def figur(phase=0, hemd='#e8542f', hose='#2f4f8f', haar='#5a3a22', haut='#f0c39a', huepfen=False):
    """Klötzchen-Mensch (eigene Form): großer Kastenkopf mit Pixelaugen und Bäckchen, kurzer Körper."""
    m = {}
    l1, l2 = (0, 1) if phase == 0 else (1, 0)
    if huepfen: l1 = l2 = 0
    dy = 2 if huepfen and phase == 1 else 0
    box(m, 1, 2, dy + l1, dy + 3, 2, 4, hose); box(m, 5, 6, dy + l2, dy + 3, 2, 4, hose)
    box(m, 1, 2, dy + l1, dy + l1, 1, 4, '#3a2a20'); box(m, 5, 6, dy + l2, dy + l2, 1, 4, '#3a2a20')
    box(m, 0, 7, dy + 4, dy + 9, 1, 5, hemd)
    if huepfen and phase == 1:
        box(m, -2, -1, dy + 8, dy + 12, 2, 4, hemd); box(m, 8, 9, dy + 8, dy + 12, 2, 4, hemd)
    else:
        box(m, -2, -1, dy + 5 + l2, dy + 9, 2, 4, hemd); box(m, 8, 9, dy + 5 + l1, dy + 9, 2, 4, hemd)
        box(m, -2, -1, dy + 4 + l2, dy + 4 + l2, 2, 4, haut); box(m, 8, 9, dy + 4 + l1, dy + 4 + l1, 2, 4, haut)
    box(m, -1, 8, dy + 10, dy + 18, -1, 7, haut)
    box(m, -1, 8, dy + 18, dy + 19, -1, 7, haar); box(m, -1, 8, dy + 13, dy + 17, 6, 7, haar); box(m, 8, 8, dy + 14, dy + 17, 3, 7, haar)
    for x in (1, 5):
        box(m, x, x + 1, dy + 13, dy + 15, -1, -1, '#23201f'); m[(x, dy + 15, -1)] = '#ffffff'
    box(m, 0, 0, dy + 12, dy + 12, -1, -1, '#f29a9a'); box(m, 7, 7, dy + 12, dy + 12, -1, -1, '#f29a9a')
    box(m, 3, 4, dy + 11, dy + 11, -1, -1, '#b8584f')
    return m


def angler(phase=0):
    """Sitzender Klötzchen-Mann mit Angel (für den Teich): Schwimmer wippt."""
    m = figur(0, hemd='#3a8f5a', hose='#4a3a2a', haar='#c9762a')
    weg(m, *[k for k in m if k[1] < 4])
    box(m, 1, 6, 2, 3, -3, 0, '#4a3a2a')                     # Beine nach vorn
    m2 = {(x, y - 2, z): v for (x, y, z), v in m.items()}
    for i in range(10): m2[(9 + i, 10 + i // 2, 3)] = '#7a5230'  # Angelrute
    for y in range(-2 if phase == 0 else 0, 15): m2[(19, y, 3)] = '#e8e4d8' if y > 5 else m2.get((19, y, 3), '#e8e4d8')
    m2[(19, -3 if phase == 0 else -1, 3)] = '#d4453a'
    return m2


def schaf(phase=0):
    m = {}
    box(m, 0, 9, 3, 9, 2, 15, 'wolle:creme'); box(m, 1, 8, 10, 10, 3, 14, 'wolle:creme')
    for x, z in ((1, 3), (7, 3), (1, 13), (7, 13)): box(m, x, x + 1, 0, 2, z, z + 1, '#3b2f2a')
    k = 6 if phase == 0 else 3
    box(m, 2, 7, k, k + 5, -3, 1, '#4a3a33'); box(m, 2, 7, k + 5, k + 6, -2, 1, 'wolle:creme')
    for x in (3, 6): m[(x, k + 3, -4)] = '#111111'; m[(x, k + 4, -4)] = '#ffffff'
    box(m, 4, 5, k + 1, k + 1, -4, -4, '#2a201c')
    box(m, 1, 8, k - 1, k - 1, -1, 2, '#d4453a'); box(m, 4, 5, k - 3, k - 2, -2, -2, 'gold')
    return m


def kuh(phase=0):
    """Eigene Kuh: braun mit cremefarbenen Flecken, rosa Schnauze, Glocke."""
    m = {}
    box(m, 0, 11, 5, 12, 2, 19, '#8a5a34')
    for x0, y0, z0 in ((2, 9, 4), (7, 6, 9), (1, 7, 14), (8, 10, 15)):
        box(m, x0, x0 + 2, y0, y0 + 2, min(z0, 19), min(z0 + 3, 19), '#f1e6cf')
    box(m, 0, 2, 5, 9, 2, 3, '#8a5a34')
    for i, (x, z) in enumerate(((1, 3), (8, 3), (1, 16), (8, 16))):
        lift = 1 if (i + phase) % 2 else 0
        box(m, x, x + 2, lift, 4, z, z + 2, '#6b4426'); box(m, x, x + 2, lift, lift, z, z + 2, '#2a201c')
    box(m, 2, 9, 7, 14, -4, 2, '#8a5a34'); box(m, 3, 8, 7, 9, -5, -4, '#f2a0a0')
    m[(4, 8, -6)] = '#7a3a3a'; m[(7, 8, -6)] = '#7a3a3a'
    for x in (3, 8): m[(x, 12, -5)] = '#111111'; m[(x, 13, -5)] = '#ffffff'
    box(m, 1, 1, 15, 16, -2, -1, '#efe6d0'); box(m, 10, 10, 15, 16, -2, -1, '#efe6d0')
    box(m, 5, 6, 5, 6, -5, -5, 'gold')
    return m


def schwein(phase=0):
    """Eigenes Schwein: rosa, dunkle Flecken, große Schnauze, Ringelschwanz."""
    m = {}
    box(m, 0, 9, 3, 9, 2, 15, '#f0a3a8'); box(m, 2, 4, 7, 9, 5, 8, '#b06a70'); box(m, 6, 8, 4, 6, 10, 13, '#b06a70')
    for i, (x, z) in enumerate(((1, 3), (7, 3), (1, 13), (7, 13))):
        lift = 1 if (i + phase) % 2 else 0
        box(m, x, x + 1, lift, 2, z, z + 1, '#d9868c')
    box(m, 1, 8, 4, 10, -3, 2, '#f0a3a8'); box(m, 3, 6, 5, 7, -4, -4, '#e07f88')
    m[(4, 6, -5)] = '#7a3a3a'; m[(5, 6, -5)] = '#7a3a3a'
    for x in (2, 7): m[(x, 9, -4)] = '#111111'
    box(m, 1, 2, 11, 11, -2, 0, '#e07f88'); box(m, 7, 8, 11, 11, -2, 0, '#e07f88')
    m[(5, 8, 16)] = '#e07f88'; m[(5, 9, 17)] = '#e07f88'; m[(4, 9, 17)] = '#e07f88'
    return m


def huhn(phase=0):
    """Huhn: weiß, roter Kamm, gelber Schnabel; pickt (phase 1 = Kopf unten)."""
    m = {}
    box(m, 0, 5, 3, 7, 1, 7, '#f6f3ea'); box(m, 1, 4, 7, 9, 6, 8, '#f6f3ea')
    box(m, -1, -1, 4, 6, 2, 6, '#e6e0d2'); box(m, 6, 6, 4, 6, 2, 6, '#e6e0d2')
    box(m, 1, 1, 0, 2, 3, 3, '#e8a72a'); box(m, 4, 4, 0, 2, 3, 3, '#e8a72a')
    k = 7 if phase == 0 else 3
    box(m, 1, 4, k, k + 3, -2, 1, '#f6f3ea'); box(m, 2, 3, k + 4, k + 4, -1, 0, '#d4453a')
    box(m, 2, 3, k + 1, k + 1, -3, -3, '#e8a72a'); m[(2, k, -2)] = '#d4453a'
    m[(1, k + 2, -2)] = '#111111'; m[(4, k + 2, -2)] = '#111111'
    return m


def fuchs(phase=0):
    """Schlafender Fuchs: eingerollt, Schwanz mit weißer Spitze vor dem Bauch, spitze Ohren, Z-Blöckchen steigen (phase)."""
    m = {}
    o, h, w = '#d9702a', '#b85a20', '#f6f3ea'
    box(m, 2, 15, 0, 4, 0, 7, o); box(m, 3, 14, 5, 5, 1, 6, o)           # Körper
    box(m, 6, 15, 0, 2, -2, -1, o); box(m, 13, 16, 0, 2, -3, -1, w)     # Schwanz vorn, weiße Spitze
    box(m, -2, 5, 0, 5, -3, 2, o); box(m, -3, 0, 0, 2, -4, -2, w)       # Kopf, helle Schnauze
    m[(-3, 2, -5)] = '#2a201c'                                         # Nase
    box(m, -1, 0, 6, 7, -1, 0, o); box(m, 3, 4, 6, 7, -1, 0, o); m[(-1, 7, -1)] = h; m[(4, 7, -1)] = h  # Ohren
    box(m, 0, 1, 4, 4, -4, -4, '#2a201c'); box(m, 3, 4, 4, 4, -4, -4, '#2a201c')  # geschlossene Augen
    box(m, -2, 5, 3, 3, -4, -4, o); weg(m, (0, 3, -4), (1, 3, -4), (3, 3, -4), (4, 3, -4))
    zy = 9 if phase == 0 else 11
    for (x, y) in ((6, zy + 2), (7, zy + 2), (8, zy + 2), (7, zy + 1), (6, zy), (7, zy), (8, zy)): m[(x, y, -2)] = '#ffffff'
    return m


def fackel(phase=0):
    m = {}
    box(m, 0, 1, 0, 9, 0, 1, '#7a5230')
    box(m, 0, 1, 9, 9, 0, 1, '#3b2a1c')
    f = ['#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f']
    box(m, 0, 1, 10, 11, 0, 1, f[1]); m[(0, 10, 0)] = f[0]
    if phase == 0: box(m, 0, 1, 12, 12, 0, 0, f[2]); m[(1, 13, 0)] = f[3]
    else: box(m, 0, 0, 12, 13, 0, 1, f[2]); m[(0, 14, 1)] = f[3]
    return m


def lagerfeuer(phase=0):
    m = {}
    box(m, 0, 13, 0, 1, 4, 5, 'stamm'); box(m, 4, 5, 0, 1, 0, 9, 'stamm'); box(m, 8, 9, 0, 1, 0, 9, 'stamm')
    box(m, 1, 12, 0, 0, 1, 8, '#5a5a5a')
    f = ['#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f']
    box(m, 4, 9, 2, 3, 3, 6, f[2]); box(m, 5, 8, 2, 4, 3, 5, f[1]); box(m, 6, 7, 2, 3, 3, 3, f[0])
    if phase == 0: box(m, 5, 6, 5, 6, 4, 4, f[2]); m[(8, 5, 4)] = f[3]; m[(6, 7, 4)] = f[3]
    else: box(m, 7, 8, 5, 6, 4, 4, f[2]); m[(5, 5, 4)] = f[3]; m[(7, 7, 4)] = f[3]
    for i, (x, y, g) in enumerate(((6, 9, 1), (3, 13, 2), (8, 17, 2), (4, 22, 3))):  # Rauch-Wölkchen steigen schräg auf
        dx = (1 if (i + phase) % 2 else -1) * (i // 2 + 1) if phase else 0
        box(m, x + dx, x + dx + g, y + phase * 2, y + phase * 2 + g, 5, 5 + (g > 1), ['#b9bcc4', '#cdd0d6', '#dfe2e7', '#eceef1'][i])
    return m


def bienenkorb(phase=0):
    """Bienenkorb aus Stroh auf einem Pfahl, Bienen summen (phase)."""
    m = {}
    box(m, 3, 4, 0, 5, 3, 4, '#7a5230')
    box(m, 0, 7, 6, 8, 0, 7, 'heu'); box(m, 1, 6, 9, 10, 1, 6, 'heu'); box(m, 2, 5, 11, 11, 2, 5, 'heu')
    box(m, 3, 4, 6, 7, -1, -1, '#3b2a1c')
    pos = ((-3, 10, -2), (10, 7, -1), (-2, 4, -3)) if phase == 0 else ((-2, 12, -2), (11, 9, -1), (-4, 6, -3))
    for x, y, z in pos: m[(x, y, z)] = '#f2c230'; m[(x + 1, y, z)] = '#2a201c'
    return m


def boot(phase=0):
    """Kleines Holzboot auf einem Wasserfleck, schaukelt (phase)."""
    m = {}
    w = 'wasser' if phase == 0 else 'wasser~1'
    box(m, 0, 21, 0, 0, 0, 11, w)
    d = phase
    box(m, 4, 17, 1 + d, 1 + d, 3, 8, '#8a5a34'); box(m, 3, 18, 2 + d, 3 + d, 2, 9, '#a47440')
    leeren(m, 5, 16, 3 + d, 3 + d, 3, 8); box(m, 5, 16, 2 + d, 2 + d, 3, 8, '#6b4426')
    box(m, 10, 10, 3 + d, 4 + d, 3, 8, '#c9a26b')
    return m


def schild(phase=0):
    """Schild aus Holz (ohne Text): Herz aus Pixeln."""
    m = {}
    box(m, 4, 5, 0, 6, 1, 1, '#7a5230')
    box(m, 0, 9, 7, 13, 0, 1, '#c79358')
    herz = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
    for j, z in enumerate(herz):
        for i, c in enumerate(z):
            if c == '#': m[(1 + i, 13 - j, -1)] = '#d4453a'
    return m


def kiste(phase=0):
    """Schatzkiste: Holz, Eisenkanten, goldenes Schloss; phase 1 = Deckel auf, Gold glitzert."""
    m = {}
    box(m, 0, 11, 0, 5, 0, 7, '#a47440'); box(m, 0, 11, 5, 5, 0, 0, '#3e4148')
    box(m, 0, 0, 0, 5, 0, 0, '#3e4148'); box(m, 11, 11, 0, 5, 0, 0, '#3e4148')
    if phase == 0:
        box(m, 0, 11, 6, 8, 0, 7, '#a47440'); box(m, 5, 6, 4, 6, -1, -1, '#e0b23a')
    else:
        box(m, 1, 10, 5, 5, 1, 6, '#f2c230'); m[(3, 6, 2)] = '#fff3b0'; m[(7, 6, 4)] = '#fff3b0'
        box(m, 0, 11, 6, 13, 8, 8, '#a47440'); box(m, 5, 6, 4, 5, -1, -1, '#e0b23a')
    return m


def laterne(phase=0):
    """Kürbislaterne: geschnitztes Lächeln, flackert."""
    m = {}
    box(m, 0, 9, 0, 7, 0, 7, '#e8892a'); box(m, 4, 5, 8, 9, 3, 4, '#5c7a2a')
    licht = '#ffe37a' if phase == 0 else '#ffd23f'
    for x, y in ((2, 5), (3, 5), (6, 5), (7, 5), (2, 2), (3, 1), (4, 1), (5, 1), (6, 1), (7, 2)): m[(x, y, -1)] = licht
    return m


def pilze(phase=0):
    m = {}
    box(m, 1, 2, 0, 3, 1, 2, '#efe6d0'); box(m, -1, 4, 4, 5, -1, 4, '#d4453a'); box(m, 0, 3, 6, 6, 0, 3, '#d4453a')
    for x, z in ((0, -1), (3, -1)): m[(x, 5, z)] = '#ffffff'
    m[(1, 6, 0)] = '#ffffff'
    box(m, 8, 8, 0, 2, 1, 1, '#efe6d0'); box(m, 6, 10, 3, 3, -1, 3, '#a0704a'); box(m, 7, 9, 4, 4, 0, 2, '#a0704a')
    return m


def blumen(phase=0):
    m = {}
    for i, (x, z, f, h) in enumerate(((1, 1, '#e8453a', 4), (5, 2, '#f2c230', 5), (2, 5, '#8e4fc9', 3), (7, 5, '#ec7fb0', 4), (9, 1, '#3a6fd8', 3))):
        hh = h + (1 if (phase + i) % 2 else 0)
        box(m, x, x, 0, hh, z, z, '#3f8a2a')
        box(m, x - 1, x + 1, hh + 1, hh + 1, z, z, f); box(m, x, x, hh + 1, hh + 1, z - 1, z + 1, f)
        m[(x, hh + 1, z)] = '#fff3b0'
    for x, z in ((0, 3), (4, 0), (8, 4), (10, 3)): box(m, x, x, 0, 2, z, z, '#5d9e3a')
    return m


def gras(phase=0):
    m = {}
    r = random.Random(9)
    for x in range(0, 12):
        h = r.choice([2, 3, 4, 5]); z = r.choice([0, 1, 2])
        top = h + (1 if (x + phase) % 3 == 0 else 0)
        box(m, x, x, 0, top, z, z, r.choice(['#5d9e3a', '#4f8a30', '#6cb042']))
    return m


def wolke(phase=0):
    m = {}
    box(m, 0, 15, 0, 2, 0, 5, '#ffffff'); box(m, 3, 10, 3, 4, 1, 4, '#ffffff'); box(m, 12, 17, 0, 1, 1, 4, '#ffffff')
    box(m, 0, 15, 0, 0, 0, 0, '#e3e8ef')
    return m


def lore(phase=0, voll=True):
    """Lore (eigene Form): Holzkasten mit Eisenrand auf vier Rädern, voller bunter Klötzchen."""
    m = {}
    box(m, 0, 13, 2, 7, 0, 9, '#8a5a34'); leeren(m, 1, 12, 3, 7, 1, 8)
    for z in (0, 9): box(m, 0, 13, 7, 7, z, z, '#5b5f68')
    for x in (0, 13): box(m, x, x, 7, 7, 0, 9, '#5b5f68')
    box(m, 0, 13, 4, 4, 0, 0, '#6b4426')
    if voll:
        fs = ['wolle:rot', 'wolle:gelb', 'wolle:blau', 'wolle:gruen', 'wolle:lila', 'wolle:orange']; r = random.Random(4)
        for x in range(1, 13, 2):
            for z in range(1, 9, 2): box(m, x, x + 1, 3, r.choice([7, 8, 9]), z, z + 1, r.choice(fs))
    for x in (2, 10):
        for z in (-1, 10): box(m, x, x + 1, 0, 1, z, z, '#2c2c30')
    return m


# ======================= Symbole =======================

def kloetzchen():
    """Währung: bunter Würfel aus 2 × 2 × 2 Wollblöcken."""
    return {(0, 0, 0): 'wolle:blau', (1, 0, 0): 'wolle:rot', (0, 1, 0): 'wolle:gelb', (1, 1, 0): 'wolle:gruen',
            (0, 0, 1): 'wolle:lila', (1, 0, 1): 'wolle:blau', (0, 1, 1): 'wolle:rot', (1, 1, 1): 'wolle:orange'}


def grasblock():
    m = {}; box(m, 0, 1, 0, 1, 0, 1, 'gras'); return m


def kreuz():
    m = {}; box(m, 1, 1, 0, 5, 0, 0, 'gold'); box(m, 0, 2, 3, 3, 0, 0, 'gold'); return m


def banner():
    """Event-Banner: Grasstreifen, links die Kirche, rechts Bäume, in der Mitte ein breites Holzschild (dort steht der Titel)."""
    m = {}
    box(m, 0, 55, 0, 1, 0, 5, 'gras')
    for (x, y, z), v in kirche().items(): m[(x + 1, y + 2, z + 4)] = v
    box(m, 14, 41, 4, 12, 1, 1, 'bretterhell'); box(m, 14, 41, 12, 12, 1, 1, 'bretter'); box(m, 14, 41, 4, 4, 1, 1, 'bretter')
    box(m, 16, 17, 2, 3, 1, 1, 'stamm'); box(m, 38, 39, 2, 3, 1, 1, 'stamm')
    for (x, y, z), v in eiche().items(): m[(x + 45, y + 2, z)] = v
    for (x, y, z), v in fichte().items(): m[(x + 50, y + 2, z + 1)] = v
    for x0, z0 in ((42, 0), (12, 0)):
        for (x, y, z), v in kloetzchen().items(): m[(x + x0, y + 2, z + z0)] = v
    return m
