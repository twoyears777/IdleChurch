# Dirt-Kirche (block-2026): alle Voxel-Modelle (Vorschlag Claude, Stil B gewählt von Lukas 10.12.2026).
# Ein Modell = dict {(x, y, z): material}; Achsen x rechts, y oben, z nach hinten (vorne = kleines z).
# Materialien: Texturen aus voxel.py (gras, erde, bruch, bretter, …) oder Flachfarben '#rrggbb'.
# Eigene Formen und Farben – keine nachgebauten Figuren, Tiere oder Blöcke aus anderen Spielen.
# ab 0.90.0 (Lukas: „echt schon gut“, Feinschliff Richtung Block-Welt): EIN Texelraster für alles – 1 Texel = 1 CSS-px im
# Spiel. Zellgröße je Modellart (cs = Texel je Zelle, bauen.py → GROESSE): Gebäude und Landschaft cs=4 (Viertelblock),
# Bäume cs=8 (halber Block), Figuren, Tiere und Kleinkram cs=1 (jede Zelle ein Texel, wie ein gemaltes Fell/Gesicht).
# Die 16×16-Texturen laufen über die Weltkoordinaten weiter, so bleibt ein Block immer 16 Texel groß.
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


def verfeinern(m, f):
    """Modell in f-mal feinere Zellen umrechnen (z. B. Baum aus halben Blöcken für ein Viertelblock-Bild)."""
    return {(x * f + a, y * f + b, z * f + c): v for (x, y, z), v in m.items() for a in range(f) for b in range(f) for c in range(f)}


def setzen(ziel, quelle, dx=0, dy=0, dz=0):
    for (x, y, z), v in quelle.items(): ziel[(x + dx, y + dy, z + dz)] = v


# ======================= Gebäude (cs=4: Viertelblock; 4 Zellen = 1 Block) =======================
# Bild 512 × 492 bei 4 Bildpixeln je Texel = 128 × 123 Texel (= --gebaeude-breite 128 CSS-px). Budget je Modell:
# Breite x·4 + z·1,5 ≤ 126, Höhe y·4 + z·2 ≤ 121 (bauen.py prüft das).

def dach_stufen(m, x0, x1, y0, z0, z1, mat='dach', giebel='putz'):
    """Satteldach in Viertelblock-Stufen (First längs x), Giebel an beiden Enden mit Putz gefüllt."""
    i = 0
    while z0 + i <= z1 - i:
        box(m, x0, x1, y0 + i, y0 + i, z0 + i, z1 - i, mat)
        if i and giebel:
            for x in (x0, x1): box(m, x, x, y0 + i - 1, y0 + i - 1, z0 + i, z1 - i, giebel)
        i += 1
    return y0 + i - 1


def kirche():
    """Block-Gottesdienst: Schiff mit Stufendach, Eingangsturm vorn in der Mitte mit Glocke, Kreuz aus Goldblöcken."""
    m = {}
    box(m, 0, 23, 0, 1, 0, 7, 'bruch')
    box(m, 0, 23, 2, 8, 0, 7, 'putz')
    for x in (0, 1, 22, 23):
        for z in (0, 1, 6, 7): box(m, x, x, 2, 8, z, z, 'stamm')
    for x0 in (3, 17): box(m, x0, x0 + 3, 4, 7, 0, 0, 'scheibe')
    box(m, 23, 23, 4, 7, 2, 5, 'scheibe')
    dach_stufen(m, 0, 23, 9, -1, 8)
    # Eingangsturm (2 Blöcke breit), Tür und Fenster, offene Glockenstube mit Glocke
    box(m, 8, 15, 0, 1, -5, 0, 'bruch'); box(m, 8, 15, 2, 15, -5, 0, 'ziegel')
    for x in (8, 15):
        for z in (-5, 0): box(m, x, x, 2, 15, z, z, 'bruch')
    box(m, 10, 13, 2, 7, -5, -5, 'tuer'); box(m, 9, 14, 0, 1, -6, -6, 'bruch')
    box(m, 10, 13, 10, 11, -5, -5, 'scheibe')
    leeren(m, 10, 13, 13, 15, -5, -5); box(m, 10, 13, 13, 15, -2, -2, 'dunkel')
    box(m, 11, 12, 13, 14, -4, -3, 'gold'); m[(11, 15, -3)] = 'gold'; m[(12, 15, -3)] = 'gold'  # Glocke
    m[(14, 6, -6)] = 'lampe'
    # Zeltdach des Turms und Kreuz: gerade Goldblöcke mittig auf der Spitze
    for i, (a, b, c, d) in enumerate(((7, 16, -6, 1), (8, 15, -5, 0), (9, 14, -4, -1), (10, 13, -3, -2))):
        box(m, a, b, 16 + i, 16 + i, c, d, 'dach')
    box(m, 11, 12, 20, 25, -3, -2, 'gold'); box(m, 9, 14, 23, 23, -3, -2, 'gold')
    return m


def band():
    """Pixel-Band: Holzbühne, Wand aus bunten Wollblöcken, Boxentürme, Lichttraverse, Schlagzeug, Mikro, Keyboard."""
    m = {}
    box(m, 0, 23, 0, 1, 0, 9, 'bretter'); box(m, 6, 17, 0, 0, -2, -1, 'bretterhell')
    farben = ['wolle:rot', 'wolle:orange', 'wolle:gelb', 'wolle:gruen', 'wolle:blau', 'wolle:lila']
    for bx in range(6):
        for by in range(3): box(m, bx * 4, bx * 4 + 3, 2 + by * 4, 5 + by * 4, 8, 9, farben[(bx + by) % 6])
    box(m, 0, 3, 2, 13, 2, 5, 'box'); box(m, 20, 23, 2, 13, 2, 5, 'box')
    box(m, 0, 1, 14, 19, 8, 9, 'stamm'); box(m, 22, 23, 14, 19, 8, 9, 'stamm'); box(m, 0, 23, 20, 21, 7, 9, 'dach')
    for x in (5, 9, 14, 18): box(m, x, x, 18, 19, 7, 7, 'lampe')
    box(m, 9, 13, 2, 5, 3, 6, 'wolle:rot'); box(m, 9, 13, 6, 6, 3, 6, 'gold')            # Trommel
    box(m, 6, 6, 2, 8, 2, 2, '#3e4148'); box(m, 6, 6, 8, 9, 2, 2, 'gold')                 # Mikro
    box(m, 15, 19, 2, 3, 3, 3, 'stamm'); box(m, 15, 19, 4, 5, 2, 4, 'box')               # Keyboard
    return m


def camp():
    """Baumeister-Camp: gestreiftes Zelt (Giebel nach vorn), Lagerfeuer, Blockstapel, Fahne."""
    m = {}
    box(m, 0, 24, 0, 1, 0, 11, 'gras')
    for i in range(9):
        box(m, 2 + i, 19 - i, 2 + i, 2 + i, 2, 11, 'wolle:rot' if (i // 2) % 2 == 0 else 'wolle:weiss')
    leeren(m, 9, 12, 2, 6, 2, 2); box(m, 9, 12, 2, 6, 3, 3, 'dunkel')
    box(m, 21, 21, 2, 19, 9, 9, 'stamm'); box(m, 22, 24, 15, 19, 9, 9, 'wolle:gruen')
    box(m, 0, 3, 2, 5, 0, 3, 'bretter'); box(m, 0, 3, 6, 9, 0, 3, 'bruch'); box(m, 4, 7, 2, 5, 0, 3, 'erz:#3a6fd8')
    box(m, 17, 24, 2, 2, 0, 1, 'stamm'); box(m, 20, 21, 2, 2, -2, 3, 'stamm')            # Lagerfeuer
    box(m, 19, 22, 3, 3, 0, 1, '#ff9a2e'); box(m, 20, 21, 4, 4, 0, 1, '#ffd23f'); m[(20, 5, 0)] = '#fff3b0'
    return m


def bibliothek():
    """Bibel-Bibliothek: Haus aus Bücherregal-Blöcken, Holztür, Laterne, aufgeschlagenes Buch auf dem First."""
    m = {}
    box(m, 0, 23, 0, 1, 0, 7, 'bruch')
    box(m, 0, 23, 2, 9, 0, 7, 'regal')
    for x in (0, 1, 22, 23):
        for z in (0, 1, 6, 7): box(m, x, x, 2, 9, z, z, 'stamm')
    box(m, 0, 23, 10, 10, 0, 7, 'stamm')
    box(m, 10, 13, 2, 7, 0, 0, 'tuer'); box(m, 9, 14, 0, 1, -1, -1, 'bruch')
    box(m, 16, 16, 6, 6, -1, -1, 'stamm'); box(m, 16, 16, 5, 5, -2, -2, 'lampe')
    top = dach_stufen(m, -1, 24, 11, -1, 8)
    # Buch: rote Deckel, weiße Seiten aufgeklappt, goldenes Kreuz
    box(m, 5, 18, top + 1, top + 1, 1, 6, 'wolle:rot')
    box(m, 5, 10, top + 2, top + 2, 1, 6, 'putz'); box(m, 13, 18, top + 2, top + 2, 1, 6, 'putz'); box(m, 11, 12, top + 2, top + 2, 1, 6, 'wolle:weiss')
    box(m, 5, 8, top + 3, top + 3, 1, 6, 'putz'); box(m, 15, 18, top + 3, top + 3, 1, 6, 'putz')
    box(m, 16, 16, top + 4, top + 7, 3, 3, 'gold'); box(m, 15, 17, top + 6, top + 6, 3, 3, 'gold')
    return m


def cafe():
    """Klötzchen-Café: Putzhaus mit Schaufenster und Holztür, gestreifte Markise, Tische, große Tasse auf dem Dach."""
    m = {}
    box(m, 0, 23, 0, 1, 2, 9, 'bruch')
    box(m, 0, 23, 2, 11, 2, 9, 'putz')
    for x in (0, 1, 22, 23): box(m, x, x, 2, 11, 2, 3, 'stamm')
    box(m, 3, 12, 4, 9, 2, 2, 'scheibe'); box(m, 16, 19, 2, 9, 2, 2, 'tuer')
    box(m, 0, 23, 12, 13, 2, 9, 'dach')
    for x in range(24):  # Markise rot/weiß, schräg nach vorn
        mat = 'wolle:rot' if (x // 2) % 2 == 0 else 'wolle:weiss'
        m[(x, 11, 1)] = mat; m[(x, 10, 0)] = mat; m[(x, 9, -1)] = mat
    for x0 in (1, 17):  # Tische
        box(m, x0 + 2, x0 + 2, 0, 3, -4, -4, 'stamm'); box(m, x0, x0 + 4, 4, 4, -5, -3, 'bretterhell')
    # große Tasse: weißer Becher mit Kaffee, Henkel rechts, Untertasse, Dampf
    box(m, 6, 17, 14, 14, 2, 9, 'bretterhell')
    box(m, 8, 15, 15, 20, 3, 8, 'wolle:weiss'); box(m, 9, 14, 20, 20, 4, 7, '#6b4226')
    box(m, 16, 18, 16, 16, 5, 6, 'wolle:weiss'); box(m, 16, 18, 19, 19, 5, 6, 'wolle:weiss'); box(m, 18, 18, 17, 18, 5, 6, 'wolle:weiss')
    box(m, 10, 13, 17, 18, 2, 2, '#d4453a')
    m[(11, 22, 5)] = '#e3e8ef'
    return m


def werkbankturm():
    """Werkbank-Kreis: Bruchstein-Turm mit Zinnen und Holztür, davor Werkbank, Amboss und Kiste."""
    m = {}
    box(m, 0, 25, 0, 1, 0, 9, 'gras')
    box(m, 12, 23, 2, 21, 2, 9, 'bruch')
    box(m, 14, 21, 3, 20, 2, 2, 'stein')
    box(m, 16, 19, 2, 9, 2, 2, 'tuer'); box(m, 16, 19, 13, 16, 2, 2, 'scheibe')
    for x in range(12, 24):
        for z in range(2, 10):
            if (x in (12, 23) or z in (2, 9)) and ((x // 2 + z // 2) % 2 == 0): box(m, x, x, 22, 23, z, z, 'bruch')
    box(m, 1, 4, 2, 5, 2, 5, 'werkbank')
    box(m, 6, 9, 2, 3, 0, 1, '#3e4148'); box(m, 7, 8, 4, 4, 0, 1, '#555a63'); box(m, 5, 10, 5, 6, 0, 1, '#6b717c')  # Amboss
    box(m, 24, 25, 2, 4, 3, 5, 'bretter'); m[(24, 4, 2)] = 'gold'
    box(m, 10, 10, 2, 8, 1, 1, 'stamm'); box(m, 10, 10, 9, 9, 1, 1, 'lampe')
    return m


def baustelle(m, boden=2):
    """Ungebaut: alles ab Höhe `boden` als Bauplan (halbdurchsichtig), Holzgerüst aus Stangen davor, ein paar fertige Blöcke."""
    xs = [k[0] for k in m]; zs = [k[2] for k in m]
    vorn = min(zs) - 1; x0, x1 = min(xs), max(xs)
    geist = {k for k in m if k[1] >= boden}
    for k in list(geist):
        if boden <= k[1] < boden + 4 and k[0] <= x0 + 7: geist.discard(k)  # links steht schon ein Block Mauer
    hoch = 14
    for x in (x0, x1):
        box(m, x, x, 0, hoch, vorn, vorn, 'stamm')
    box(m, x0, x1, hoch, hoch, vorn, vorn, 'bretter'); box(m, x0, x1, 7, 7, vorn, vorn, 'bretter')
    return m, geist


GEBAEUDE = {  # bildVon-Ordner → Modell
    'jugendgottesdienst': kirche, 'lobpreis': band, 'pfadfinder': camp,
    'bibel': bibliothek, 'kirchencafe': cafe, 'jugendkreis': werkbankturm,
}


# ======================= Landschaft (cs=4: Viertelblock, Texturen laufen weiter) =======================

def teich(phase=0):
    """Teich mit Sandufer, Seerosen und Steg; Wasser glitzert (phase 0/1)."""
    m = {}; w = 'wasser' if phase == 0 else 'wasser@5'   # Wellen-Texel wandern 5 Texel weiter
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
    m = {}; w = 'wasser' if phase == 0 else 'wasser@5'; f = 'fall' if phase == 0 else 'fall@8'
    box(m, 0, 15, 0, 13, 8, 11, 'stein'); box(m, 0, 15, 14, 14, 8, 11, 'gras')
    box(m, 0, 3, 0, 9, 6, 7, 'stein'); box(m, 12, 15, 0, 7, 6, 7, 'stein'); box(m, 0, 2, 10, 10, 6, 7, 'gras')
    box(m, 6, 9, 1, 14, 7, 7, f); box(m, 6, 9, 14, 14, 8, 11, w)       # fallendes Wasser (Streifen wandern nach unten)
    box(m, 1, 14, 0, 0, 0, 5, 'stein'); box(m, 2, 13, 0, 0, 1, 5, w)    # Becken
    for x in ((5, 10) if phase == 0 else (6, 9)): m[(x, 1, 6)] = '#e8f6ff'; m[(x + (1 if x < 8 else -1), 2, 6)] = '#e8f6ff'
    return m


def kuerbisfeld():
    """Kürbis- und Melonenfeld auf Ackerboden, Holzzaun vorn und rechts."""
    m = {}
    box(m, 0, 19, 0, 0, 0, 11, 'acker')
    for i, (x, z) in enumerate(((1, 2), (6, 1), (11, 2), (15, 1), (3, 7), (9, 7), (14, 7))):
        box(m, x, x + 3, 1, 3, z, z + 3, 'kuerbis' if i % 2 == 0 else 'melone')
    for x in range(0, 20, 3): box(m, x, x, 1, 3, 0, 0, 'bretter')  # Zaun vorn
    box(m, 0, 19, 2, 2, 0, 0, 'bretter')
    for z in range(0, 12, 3): box(m, 19, 19, 1, 3, z, z, 'bretter')
    box(m, 19, 19, 2, 2, 0, 11, 'bretter')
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


def grasstufe():
    """Geländestufe: Grasblöcke einen Block hoch mit Erd-Seitenkante (und ein kleiner Absatz darauf)."""
    m = {}
    box(m, 0, 19, 0, 3, 0, 7, 'gras'); box(m, 4, 13, 4, 7, 4, 7, 'gras')
    weg(m, *[(x, y, z) for x in (0, 1) for y in range(4) for z in (0, 1)])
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


# ======================= Figuren und Tiere (cs=1: jede Zelle ein Texel) =======================
# Tiere stehen seitlich (Kopf links), damit man sie am Umriss erkennt; Figuren schauen nach vorn (Pixelgesicht).

def figur(phase=0, hemd='#e8542f', hose='#2f4f8f', haar='#5a3a22', haut='#f0c39a', schuhe='#3a2a20', huepfen=False, hut=None):
    """Klötzchen-Mensch (eigene Proportionen): großer Kastenkopf mit Pixelaugen und Bäckchen, Körper, Arme, Beine aus Quadern."""
    m = {}
    a, b = (2, 0) if phase == 0 else (0, 2)   # Beine/Arme heben sich abwechselnd (Laufen)
    if huepfen: a = b = 0
    h = 5 if huepfen and phase == 1 else 0     # Sprung
    for x0, lift in ((2, a), (9, b)):
        box(m, x0, x0 + 5, h + lift, h + 12, 1, 6, hose); box(m, x0, x0 + 5, h + lift, h + lift + 2, 0, 6, schuhe)
    box(m, 1, 14, h + 13, h + 26, 0, 7, hemd); box(m, 1, 14, h + 13, h + 14, 0, 7, '#3a2a20')  # Gürtel
    box(m, 6, 9, h + 24, h + 26, -1, -1, haut)                                                  # Halsausschnitt
    arme = ((h + 19, h + 30), (h + 19, h + 30)) if huepfen and phase == 1 else ((h + 13 + b, h + 25), (h + 13 + a, h + 25))
    for (x0, x1), (y0, y1) in zip(((-4, 0), (15, 19)), arme):
        box(m, x0, x1, y0, y1, 1, 6, hemd); box(m, x0, x1, y0, y0 + 2, 1, 6, haut)
        if huepfen and phase == 1: box(m, x0, x1, y1 - 2, y1, 1, 6, haut)
    k = h + 27
    box(m, -1, 16, k, k + 16, -2, 11, haut)
    box(m, -1, 16, k + 15, k + 17, -2, 11, haar); box(m, -1, 16, k + 5, k + 16, 10, 11, haar)
    box(m, -1, -1, k + 9, k + 16, -2, 11, haar); box(m, 16, 16, k + 9, k + 16, -2, 11, haar)
    for x in range(-1, 17):  # Pony mit Zacken
        box(m, x, x, k + 13 + (x % 3 == 0), k + 16, -2, -2, haar)
    for x in (2, 10):  # Augen 3×4, Glanzpunkt oben links
        box(m, x, x + 2, k + 6, k + 9, -2, -2, '#23201f'); m[(x, k + 9, -2)] = '#ffffff'
    box(m, 0, 1, k + 4, k + 4, -2, -2, '#f29a9a'); box(m, 14, 15, k + 4, k + 4, -2, -2, '#f29a9a')
    box(m, 5, 10, k + 3, k + 3, -2, -2, '#b8584f'); box(m, 6, 9, k + 2, k + 2, -2, -2, '#b8584f')
    if hut:  # Strohhut (Farmer)
        box(m, -4, 19, k + 17, k + 17, -5, 14, hut); box(m, 1, 14, k + 18, k + 21, 0, 9, hut); box(m, 1, 14, k + 18, k + 18, 0, 9, '#d4453a')
    return m


def angler(phase=0):
    """Sitzender Klötzchen-Mann mit Angel (für den Teich): Schwimmer wippt."""
    m = figur(0, hemd='#3a8f5a', hose='#4a3a2a', haar='#c9762a')
    weg(m, *[k for k in m if k[1] < 13])
    box(m, 2, 14, 10, 12, -8, 6, '#4a3a2a'); box(m, 2, 14, 7, 12, -9, -8, '#3a2a20')          # Beine nach vorn
    m2 = {(x, y - 10, z): v for (x, y, z), v in m.items()}
    for i in range(22): m2[(19 + i, 6 + i // 2, 3)] = '#7a5230'                                # Angelrute
    tief = -14 if phase == 0 else -11
    for y in range(tief, 17): m2[(40, y, 3)] = '#e8e4d8'
    box(m2, 39, 41, tief - 2, tief, 2, 4, '#d4453a')
    return m2


def schaf(phase=0):
    """Eigenes Schaf (seitlich): dicke cremefarbene Wolle mit Bauschen, dunkles Gesicht, rotes Halsband mit Glöckchen."""
    m = {}; r = random.Random(5)
    box(m, 0, 27, 9, 24, 0, 15, 'wolle:creme')
    for _ in range(26):  # Wollbausche
        x, y = r.randrange(0, 26), r.randrange(11, 24)
        box(m, x, x + 2, y, y + 1, -1, -1, 'wolle:creme'); box(m, x, x + 2, 25, 25, r.randrange(1, 14), r.randrange(1, 14), 'wolle:creme')
    for i, (x, z) in enumerate(((2, 1), (21, 1), (2, 11), (21, 11))):
        lift = 1 if (i + phase) % 2 else 0
        box(m, x, x + 3, lift, 9, z, z + 3, '#3b2f2a')
    k = 15 if phase == 0 else 9                                                                  # Kopf hoch / grasen
    box(m, -9, -1, k, k + 11, 4, 11, '#4a3a33'); box(m, -8, -1, k + 9, k + 13, 3, 12, 'wolle:creme')
    box(m, -6, -5, k + 6, k + 7, 3, 3, '#111111'); m[(-6, k + 7, 3)] = '#ffffff'
    box(m, -9, -8, k + 1, k + 2, 3, 3, '#2a201c')
    box(m, -3, -1, k + 8, k + 9, 2, 3, '#4a3a33')                                                # Ohr
    box(m, -2, 0, k - 1, k + 8, 3, 3, '#d4453a'); box(m, -2, -1, k - 4, k - 2, 2, 3, 'gold')
    return m


def kuh(phase=0):
    """Eigene Kuh (seitlich): braun mit cremefarbenen Flecken, rosa Schnauze, kleine Hörner, Glocke, Schwanz."""
    m = {}
    braun, creme = '#8a5a34', '#f1e6cf'
    box(m, 0, 33, 11, 28, 0, 15, braun)
    for x0, y0, w, h in ((4, 19, 7, 6), (16, 13, 6, 8), (24, 21, 6, 5), (12, 24, 4, 4)):
        box(m, x0, x0 + w, y0, y0 + h, -1, -1, creme)
    box(m, 16, 22, 29, 29, 2, 8, creme)
    for i, (x, z) in enumerate(((2, 0), (26, 0), (2, 10), (26, 10))):
        lift = 2 if (i + phase) % 2 else 0
        box(m, x, x + 5, lift, 11, z, z + 5, braun); box(m, x, x + 5, lift, lift + 1, z, z + 5, '#2a201c')
    box(m, -12, -1, 18, 33, 3, 12, braun)
    box(m, -16, -12, 18, 25, 4, 11, '#e8a0a0'); box(m, -16, -15, 21, 22, 3, 3, '#7a3a3a')       # Schnauze, Nasenloch
    box(m, -9, -7, 27, 29, 2, 2, '#111111'); m[(-9, 29, 2)] = '#ffffff'                         # Auge
    box(m, -11, -9, 34, 36, 4, 5, creme); box(m, -4, -2, 34, 36, 4, 5, creme)                   # Hörner
    box(m, -3, 0, 30, 31, 1, 2, braun)                                                           # Ohr
    box(m, -4, -2, 13, 16, 2, 4, 'gold')                                                         # Glocke
    box(m, 34, 35, 14, 27, 7, 8, braun); box(m, 34, 36, 12, 14, 7, 8, '#2a201c')                # Schwanz
    return m


def schwein(phase=0):
    """Eigenes Schwein (seitlich): rosa mit dunklen Flecken, große Schnauze, Schlappohr, Ringelschwanz."""
    m = {}
    rosa, dunkel = '#f0a3a8', '#c27a82'
    box(m, 0, 25, 7, 20, 0, 13, rosa)
    for x0, y0 in ((5, 14), (16, 9), (19, 16)): box(m, x0, x0 + 4, y0, y0 + 3, -1, -1, dunkel)
    for i, (x, z) in enumerate(((2, 0), (19, 0), (2, 9), (19, 9))):
        lift = 1 if (i + phase) % 2 else 0
        box(m, x, x + 4, lift, 7, z, z + 4, '#d9868c')
    box(m, -10, -1, 9, 21, 2, 11, rosa)
    box(m, -14, -11, 10, 15, 4, 9, '#e07f88'); box(m, -14, -14, 12, 13, 3, 3, '#7a3a3a')
    box(m, -7, -6, 16, 17, 1, 1, '#111111')
    box(m, -6, -2, 19, 22, 0, 1, '#e07f88'); box(m, -7, -5, 17, 18, 0, 0, '#e07f88')             # Schlappohr
    for x, y in ((26, 16), (27, 17), (28, 16), (27, 15), (26, 18)): m[(x, y, 6)] = '#e07f88'     # Ringelschwanz
    return m


def huhn(phase=0):
    """Huhn (seitlich): weiß, roter Kamm, gelber Schnabel, Flügel; pickt (phase 1 = Kopf unten)."""
    m = {}
    box(m, 0, 13, 7, 17, 0, 8, '#f6f3ea'); box(m, 3, 10, 9, 14, -1, -1, '#e3ddd0')              # Körper, Flügel
    box(m, 14, 16, 13, 22, 1, 7, '#f6f3ea'); box(m, 15, 17, 20, 23, 2, 6, '#e3ddd0')            # Schwanzfedern
    for x in (4, 9): box(m, x, x, 0, 7, 4, 4, '#e8a72a'); box(m, x - 1, x + 1, 0, 0, 3, 5, '#e8a72a')
    dx, dy = (0, 0) if phase == 0 else (-3, -8)
    box(m, -5 + dx, 1 + dx, 15 + dy, 24 + dy, 1, 7, '#f6f3ea')
    box(m, -4 + dx, 0 + dx, 25 + dy, 27 + dy, 3, 5, '#d4453a'); m[(-3 + dx, 28 + dy, 4)] = '#d4453a'
    box(m, -8 + dx, -6 + dx, 19 + dy, 20 + dy, 3, 5, '#e8a72a'); box(m, -6 + dx, -5 + dx, 15 + dy, 17 + dy, 3, 3, '#d4453a')
    box(m, -3 + dx, -2 + dx, 21 + dy, 22 + dy, 0, 0, '#111111')
    return m


def fuchs(phase=0):
    """Schlafender Fuchs (seitlich, eingerollt): orange, weiße Schnauze und Brust, spitze Ohren mit dunklen Spitzen,
    buschiger Schwanz mit weißer Spitze um den Körper, geschlossene Augen; Z-Blöckchen steigen (phase)."""
    m = {}
    o, w, d = '#e0752a', '#f6f3ea', '#3a2418'
    box(m, 0, 25, 0, 10, 0, 11, o); weg(m, *[(x, 10, z) for x in (0, 1, 24, 25) for z in range(12)])
    box(m, 6, 27, 0, 5, -4, -1, o); box(m, 26, 31, 1, 6, -3, 2, o); box(m, 0, 6, 0, 5, -4, -1, w)  # Schwanz um den Bauch
    box(m, -11, 1, 0, 11, -2, 9, o)                                                               # Kopf
    box(m, -16, -11, 0, 5, 0, 7, w); box(m, -17, -16, 4, 5, -1, -1, '#2a201c')                   # Schnauze, Nase
    box(m, -8, -1, 0, 4, -3, -3, w)                                                               # Brust/Wange
    for x0 in (-11, -4):  # spitze Ohren (vorn am Kopf): unten breit, oben schmal, dunkle Spitze
        box(m, x0, x0 + 4, 12, 13, -2, 0, o); box(m, x0 + 1, x0 + 3, 14, 15, -2, 0, o); box(m, x0 + 2, x0 + 2, 16, 17, -2, 0, d)
        box(m, x0 + 1, x0 + 3, 12, 13, -3, -3, '#f1c9a8')
    box(m, -8, -5, 7, 7, -3, -3, '#2a201c'); m[(-9, 8, -3)] = '#2a201c'                          # geschlossenes Auge
    zy = 18 if phase == 0 else 21
    for (x, y) in ((4, 4), (5, 4), (6, 4), (5, 3), (4, 2), (5, 2), (6, 2)): m[(x, zy + y, -3)] = '#ffffff'
    return m


def bienenkorb(phase=0):
    """Bienenkorb aus Stroh auf einem Pfahl, Bienen summen (phase)."""
    m = {}
    box(m, 6, 9, 0, 9, 6, 9, 'stamm')
    for i, (a, b) in enumerate(((0, 15), (0, 15), (1, 14), (2, 13), (4, 11))):
        box(m, a, b, 10 + i * 3, 12 + i * 3, a, b, 'heu')
    box(m, 6, 9, 12, 14, -1, -1, '#3b2a1c')
    pos = ((-6, 22, -3), (19, 16, -2), (-4, 11, -4)) if phase == 0 else ((-4, 25, -3), (21, 19, -2), (-7, 14, -4))
    for x, y, z in pos:
        box(m, x, x + 1, y, y + 1, z, z, '#f2c230'); box(m, x + 2, x + 2, y, y + 1, z, z, '#2a201c'); m[(x + 1, y + 2, z)] = '#e8f6ff'
    return m


def fackel(phase=0):
    """Fackel: Holzstiel, glühende Kohle, flackernde Flamme (der Lichtschein am Boden kommt in bauen.py dazu)."""
    m = {}
    box(m, 0, 3, 0, 17, 0, 3, 'stamm')
    box(m, 0, 3, 18, 18, 0, 3, '#3b2a1c'); box(m, 1, 2, 18, 18, 0, 0, '#ff9a2e')
    f = ['#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f']
    box(m, 0, 3, 19, 21, 0, 3, f[1]); box(m, 1, 2, 19, 20, 0, 0, f[0])
    if phase == 0: box(m, 0, 2, 22, 23, 0, 2, f[2]); box(m, 1, 1, 24, 25, 0, 0, f[3])
    else: box(m, 1, 3, 22, 23, 1, 3, f[2]); box(m, 2, 2, 24, 26, 1, 1, f[3])
    return m


def lagerfeuer(phase=0):
    """Lagerfeuer: Steinkreis, gekreuzte Holzscheite, Flammen, pixelige Funken, Rauch aus grauen Würfelchen."""
    m = {}; r = random.Random(7 + phase)
    for i in range(10):  # Steinkreis
        x, z = [(0, 4), (3, 0), (8, 0), (13, 0), (16, 4), (16, 9), (13, 13), (8, 13), (3, 13), (0, 9)][i]
        box(m, x, x + 2, 0, 1, z, z + 1, '#8f8f8f' if i % 2 else '#7e7e7e')
    box(m, 3, 15, 0, 2, 6, 8, 'stamm'); box(m, 8, 10, 0, 2, 2, 12, 'stamm')
    f = ['#fff3b0', '#ffd23f', '#ff9a2e', '#e8501f']
    box(m, 5, 13, 3, 5, 5, 8, f[2]); box(m, 6, 12, 3, 8, 6, 7, f[1]); box(m, 8, 10, 3, 6, 6, 6, f[0])
    for x, y in (((6, 9), (11, 10), (9, 12)) if phase == 0 else ((7, 11), (10, 9), (12, 12))): box(m, x, x, y - 2, y, 6, 6, f[3])
    for _ in range(5):  # Funken
        m[(r.randrange(3, 16), r.randrange(12, 22), 5)] = r.choice(f[:3])
    for i, (x, y, g) in enumerate(((8, 22, 2), (5, 27, 3), (10, 32, 3), (6, 38, 4))):
        dx = (1 if (i + phase) % 2 else -1) * (i + 1) if phase else 0
        box(m, x + dx, x + dx + g, y + phase * 3, y + phase * 3 + g, 7, 7 + g // 2, ['#b9bcc4', '#cdd0d6', '#dfe2e7', '#eceef1'][i])
    return m


def boot(phase=0):
    """Kleines Holzboot auf einem Wasserfleck, schaukelt (phase)."""
    m = {}
    w = 'wasser' if phase == 0 else 'wasser@5'
    box(m, 0, 43, 0, 1, 0, 19, w)
    d = phase
    box(m, 8, 35, 2 + d, 3 + d, 5, 14, 'bretter'); box(m, 6, 37, 4 + d, 7 + d, 4, 15, 'bretter')
    leeren(m, 9, 34, 6 + d, 7 + d, 6, 13); box(m, 9, 34, 5 + d, 5 + d, 6, 13, 'bretterhell')
    box(m, 20, 22, 6 + d, 8 + d, 6, 13, 'bretterhell')
    return m


def schild(phase=0):
    """Holzschild (ohne Text) mit Pixel-Herz."""
    m = {}
    box(m, 9, 11, 0, 13, 2, 4, 'stamm')
    box(m, 0, 21, 14, 27, 1, 2, 'bretter')
    herz = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....']
    for j, z in enumerate(herz):
        for i, c in enumerate(z):
            if c == '#': m[(6 + i, 25 - j, 0)] = '#d4453a' if (i + j) % 5 else '#ef6a5e'
    return m


def kiste(phase=0):
    """Schatzkiste aus Holzbrettern mit Eisenbeschlägen und goldenem Schloss; phase 1 = Deckel auf, Gold glitzert."""
    m = {}; eisen = '#3e4148'
    box(m, 0, 21, 0, 12, 0, 15, 'bretter')
    for x in (0, 21): box(m, x, x, 0, 12, 0, 0, eisen)
    box(m, 0, 21, 0, 0, 0, 0, eisen); box(m, 0, 21, 12, 12, 0, 0, eisen)
    if phase == 0:
        box(m, 0, 21, 13, 19, 0, 15, 'bretter'); box(m, 0, 21, 13, 13, 0, 0, eisen); box(m, 9, 12, 10, 15, -1, -1, 'gold')
    else:
        box(m, 1, 20, 12, 13, 1, 14, '#f2c230')
        for x, z in ((4, 3), (13, 6), (8, 10), (17, 4)): m[(x, 14, z)] = '#fff3b0'
        box(m, 0, 21, 13, 27, 16, 17, 'bretter'); box(m, 9, 12, 10, 12, -1, -1, 'gold')
    return m


def laterne(phase=0):
    """Kürbislaterne: geschnitztes Lächeln leuchtet, flackert."""
    m = {}
    box(m, 0, 17, 0, 14, 0, 15, 'kuerbis'); box(m, 7, 10, 15, 17, 6, 9, 'stamm')
    licht = '#ffe37a' if phase == 0 else '#ffd23f'
    for x, y in ((3, 10), (4, 10), (4, 11), (12, 10), (13, 10), (13, 11), (3, 9), (14, 9)): m[(x, y, -1)] = licht
    for x in range(3, 15): m[(x, 4 + (1 if x in (3, 14) else 0), -1)] = licht
    for x in range(5, 13): m[(x, 3, -1)] = licht
    return m


def pilze(phase=0):
    m = {}
    box(m, 3, 6, 0, 6, 3, 6, '#efe6d0'); box(m, -1, 10, 7, 10, -1, 10, '#d4453a'); box(m, 1, 8, 11, 12, 1, 8, '#d4453a')
    for x, y in ((1, 9), (6, 8), (8, 10), (3, 11)): box(m, x, x + 1, y, y, -2, -2, '#ffffff')
    box(m, 15, 17, 0, 4, 3, 5, '#efe6d0'); box(m, 12, 20, 5, 6, 0, 8, '#a0704a'); box(m, 14, 18, 7, 7, 2, 6, '#a0704a')
    return m


def blumen(phase=0):
    m = {}
    for i, (x, z, f, h) in enumerate(((2, 2, '#e8453a', 8), (10, 4, '#f2c230', 10), (4, 10, '#8e4fc9', 6), (15, 9, '#ec7fb0', 8), (19, 2, '#3a6fd8', 6))):
        hh = h + (1 if (phase + i) % 2 else 0)
        box(m, x, x, 0, hh, z, z, '#3f8a2a'); m[(x + 1, hh // 2, z)] = '#5d9e3a'
        box(m, x - 2, x + 2, hh + 1, hh + 2, z, z, f); box(m, x - 1, x + 1, hh + 3, hh + 3, z, z, f); box(m, x - 1, x + 1, hh, hh, z, z, f)
        box(m, x, x, hh + 1, hh + 2, z - 1, z - 1, '#fff3b0')
    return m


def gras(phase=0):
    m = {}; r = random.Random(9)
    for x in range(0, 24):
        if x % 3 == 2: continue
        h = r.choice([4, 6, 7, 9, 10]); z = r.choice([0, 2, 4])
        top = h + (1 if (x + phase) % 4 == 0 else 0)
        box(m, x, x, 0, top, z, z, r.choice(['#5d9e3a', '#4f8a30', '#6cb042']))
        if r.random() < .4: m[(x + (1 if phase else -1), top + 1, z)] = '#6cb042'
    return m


def wolke(phase=0):
    m = {}
    box(m, 0, 15, 0, 2, 0, 5, '#ffffff'); box(m, 3, 10, 3, 4, 1, 4, '#ffffff'); box(m, 12, 17, 0, 1, 1, 4, '#ffffff')
    box(m, 0, 15, 0, 0, 0, 0, '#e3e8ef')
    return m


def lore(phase=0, voll=True, schienen=True):
    """Lore (eigene Form): Holzkasten mit Eisenrand auf vier Rädern, voller bunter Klötzchen, auf einem Stück Schiene."""
    m = {}; eisen = '#5b5f68'
    box(m, 0, 29, 5, 18, 0, 19, 'bretter'); leeren(m, 2, 27, 7, 18, 2, 17)
    for z in (0, 19): box(m, 0, 29, 18, 19, z, z, eisen)
    for x in (0, 29): box(m, x, x, 18, 19, 0, 19, eisen)
    box(m, 0, 29, 5, 5, 0, 0, eisen)
    if voll:
        fs = ['wolle:rot', 'wolle:gelb', 'wolle:blau', 'wolle:gruen', 'wolle:lila', 'wolle:orange']; r = random.Random(4)
        for x in range(2, 26, 4):
            for z in range(2, 16, 4): box(m, x, x + 3, 7, r.choice([17, 19, 21]), z, z + 3, r.choice(fs))
    for x in (3, 21):
        for z in (-1, 20): box(m, x, x + 5, 1, 5, z, z, '#2c2c30'); box(m, x + 2, x + 3, 2, 4, z - (1 if z < 0 else -1), z - (1 if z < 0 else -1), '#8a8f99')
    if schienen:
        for x in range(-6, 36, 5): box(m, x, x + 2, -1, -1, -4, 23, 'bretter')
        for z in (-2, 21): box(m, -8, 37, 0, 0, z, z, '#8a8f99')
    return m


# ======================= Symbole und Banner =======================

def kloetzchen():
    """Währung: bunter Würfel aus 2 × 2 × 2 Wollblöcken."""
    return {(0, 0, 0): 'wolle:blau', (1, 0, 0): 'wolle:rot', (0, 1, 0): 'wolle:gelb', (1, 1, 0): 'wolle:gruen',
            (0, 0, 1): 'wolle:lila', (1, 0, 1): 'wolle:blau', (0, 1, 1): 'wolle:rot', (1, 1, 1): 'wolle:orange'}


def grasblock():
    m = {}; box(m, 0, 1, 0, 1, 0, 1, 'gras'); return m


def kreuz():
    m = {}; box(m, 1, 1, 0, 5, 0, 0, 'gold'); box(m, 0, 2, 3, 3, 0, 0, 'gold'); return m


def banner():
    """Event-Banner (cs=4): breites Holzschild in der Mitte (dort steht der Titel), dahinter die Kirche, Bäume links/rechts."""
    m = {}
    box(m, 0, 79, 0, 1, 0, 9, 'gras')
    setzen(m, kirche(), 28, 2, 10)
    setzen(m, verfeinern(eiche(), 2), 0, 2, 4); setzen(m, verfeinern(fichte(), 2), 70, 2, 4)
    box(m, 6, 73, 8, 19, 3, 3, 'bretter'); box(m, 8, 71, 10, 17, 2, 2, 'bretterhell')  # Schild: Mitte bei (40, 14, 2)
    for x in (12, 66): box(m, x, x + 1, 2, 7, 3, 3, 'stamm')
    for x0 in (3, 74):
        setzen(m, verfeinern(kloetzchen(), 2), x0, 2, 0)
    return m
