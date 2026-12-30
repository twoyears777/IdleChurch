# Alle Bilder des 48-h-Events „Josef in Ägypten“ (1.34.0, Wunsch Lukas 30.12.2026: drei weitere 48-h-Events nach dem gleichen
# Prinzip). Gleicher wuchtiger Comic-Look wie Speisung/David/Babel (Bausteine und Farben von dort): sonniges Ägypten am Nil, goldener
# Sand, saftig grüne Felder, blauer Nil mit Papyrus und Lotus, Lotus-Säulen in Türkis/Gold, runde Kornspeicher aus Lehm, Josefs bunter
# Mantel (breite Streifen Rot/Gelb/Blau/Grün). Hohe warme Sonne, kräftige Schatten. Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → MASKE=1 bilder.py <rohordner> <proben> <gebäude …> (Lichtmasken)
#   → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/josef/welt
# Vorschau schneller: Umgebungsvariable SKALA=50 (Prozent der Bildgröße).
import importlib.util
import math
import os
import random
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import bausteine as A
import bilder as B  # Arche
import wimmel_figuren as WF
from bausteine import bpy, Vector, Matrix, Euler, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, lin, licht, rendern, bogen, rahmen


def _laden(name, ordner):
    s = importlib.util.spec_from_file_location(name, os.path.join(HIER, '..', ordner, 'bilder.py'))
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


BB = _laden('babel_bilder', 'babel')        # Kamel, Dattelpalme, Farben
SP = _laden('speisung_bilder', 'speisung')  # Brot, Korb, Krug, Segel, Kissen, Flammen, Zelt
DV = _laden('david_bilder', 'david')        # Zeltbahnen, Flamme

FARBEN = {
    'sand': ('#b8834c', '#ecc98a', '#fff4c8'), 'sandstein': ('#a8743e', '#f2c47e', '#fff2c8'), 'sandstein2': ('#8e5c30', '#d8a462', '#ffe0a4'),
    'sandstein3': ('#b88a52', '#fbdca0', '#fffbe8'), 'lehm': ('#9a6236', '#dca068', '#ffdcaa'), 'lehm2': ('#82502a', '#c08450', '#f6c48c'),
    'tuerkis': ('#0b6672', '#1fb4be', '#a8fff4'), 'tuerkis2': ('#08505e', '#138e9a', '#80ece4'), 'lapis': ('#132f86', '#2a62d6', '#9ccaff'),
    'lapis2': ('#0e2366', '#1c47a6', '#7aa6f0'), 'terra': ('#8e3418', '#d9622e', '#ffad80'), 'terra2': ('#7a2a14', '#b84a24', '#f4906a'),
    'gold': ('#c88214', '#ffd23e', '#fff6bc'), 'gold2': ('#a86410', '#e8a82a', '#ffe48a'), 'bronze': ('#8e4c16', '#e39a3c', '#fff0b0'),
    'papyrus': ('#25702c', '#5fbe38', '#d2f784'), 'papyrus2': ('#1c5a2a', '#3f9a34', '#a8e064'), 'dolde': ('#4e8a1a', '#a6d838', '#efffa0'),
    'bast': ('#8e7a2a', '#d6c25a', '#fff4b0'), 'bast2': ('#6e5c1e', '#a89436', '#efdc86'),
    'lotus': ('#b8407a', '#ff86b4', '#ffe2ef'), 'lotusblatt': ('#1f6a3a', '#3fae52', '#b4f08a'),
    'aehre': ('#b06c10', '#f2be3a', '#fff4b0'), 'aehre2': ('#9c5c10', '#e0a42c', '#ffe48a'), 'halm': ('#a87a26', '#e8c45a', '#fff0b0'),
    'duerr': ('#5e3a18', '#a06a34', '#d8a46a'), 'duerr2': ('#46280f', '#7a4c24', '#b0804c'),
    'sack': ('#9a7444', '#e4c08a', '#fff2d4'), 'sack2': ('#86603a', '#cca474', '#f8dcb4'),
    'kuh': ('#8e4a20', '#d88a46', '#ffcc94'), 'kuhweiss': ('#c4b2a2', '#fff6ea', '#ffffff'), 'kuhmager': ('#6e5a52', '#ae968a', '#e8d4c4'),
    'maul': ('#c46a6a', '#ffaaa0', '#ffe0d8'), 'horn': ('#b89868', '#fff0d0', '#ffffff'), 'huf': ('#2e2228', '#5a4a50', '#968288'),
    'maus': ('#4e4a5a', '#9a92a8', '#e6e0f0'), 'ohr': ('#c86a86', '#ffa6be', '#ffe2ea'),
    'nachtblau': ('#0e1640', '#1e2e78', '#5266c4'), 'nachtblau2': ('#0a1030', '#162260', '#3c4ea6'), 'mond': ('#c8a43a', '#fff0a0', '#ffffff'),
    'leinen': ('#cfa874', '#fff0cc', '#ffffff'), 'leder': ('#5e3016', '#a45c2a', '#eaa66a'), 'holz_dunkel': ('#3e2414', '#6c4024', '#b07848'),
    'wolke': ('#9c8ec8', '#f4f0ff', '#ffffff'), 'eisen': ('#2e2a36', '#5a5468', '#9a92ac'), 'haar_j': ('#3a1a0e', '#6e3a1c', '#b47446'),
    'perucke': ('#0e0c16', '#262234', '#5a5470'), 'rippe': ('#54443e', '#86726a', '#bea898'),
}


_F_SP = SP.F


def F(n):
    if isinstance(n, str):
        if n in FARBEN:
            return B.farbe(*FARBEN[n])
        if n in WF.STOFF:
            return B.farbe(*WF.STOFF[n])
        return _F_SP(n)  # Speisung → Babel → Arche
    return n  # schon ein Material


SP.F = DV.F = BB.F = B.F = F  # geliehene Bausteine malen mit dieser Palette


def glanz(n, rau=.3):
    return B.farbe(*FARBEN[n], rau=rau)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m), True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    return ob


def dicht(g, p, r, m, aufl=6):
    return A.dazu(g, rohr(p, r, aufl), F(m), True)


def setze(g, sub, p, s=1.0, dreh=(0, 0, 0)):
    sub.leer.location, sub.leer.scale, sub.leer.rotation_euler = p, (s, s, s) if isinstance(s, (int, float)) else s, dreh
    sub.leer.parent = g.leer
    return sub


def lichtpunkt(g, p, watt, farbe='#ffa040', gross=.12):
    l = licht('POINT', p, (0, 0, 0), watt, farbe, gross)
    l.parent = g.leer


def mat_licht(f, k):
    return A.mat(f, .5, leucht=k)


MANTEL = ('rot', 'gelb', 'blau', 'gruen')
PUNKTE = {}  # Punkte, die das Spiel kennen muss (Luke, Maul, Hand …): Name → Ort in der Bau-Gruppe; main schreibt sie als px in <name>.json


# ---------- Wasser, Pflanzen ----------
def nilwasser(g, cx, cy, rx, ry, saat=0, schaum=True, glanz_=True, sand=0.0, n=80):
    """Nilwasser in drei Blautönen (kräftiger als der See Genezareth), heller Schaumrand, Glanzstreifen; optional Sandufer."""
    def rand(w, k=1.0):
        r = 1 + .07 * math.sin(3 * w + saat) + .04 * math.sin(5 * w + 2 * saat)
        return Vector((cx + rx * r * k * math.cos(w), cy + ry * r * k * math.sin(w), 0))
    if sand:
        A.dazu(g, _netz('s', [(p.x, p.y, .006) for p in (rand(2 * math.pi * i / n, 1 + sand) for i in range(n))], [tuple(range(n))]), F('sand'))
    for k, z, f in ((1.0, .020, '#1662b4'), (.80, .026, '#2a8ee0'), (.50, .032, '#5cc4f0')):
        A.dazu(g, _netz('w', [(p.x, p.y, z) for p in (rand(2 * math.pi * i / n, k) for i in range(n))], [tuple(range(n))]), A.mat(f, .55, leucht=.16))
    if schaum:
        p = [rand(2 * math.pi * i / 48, 1.0) + Vector((0, 0, .03)) for i in range(49)]
        A.dazu(g, rohr(p, [.035] * 49, 6), A.mat('#eefaff', .4, leucht=.15), True)
    if glanz_:
        q = random.Random(saat + 9)
        for i in range(4):
            x, y = cx + rx * q.uniform(-.55, .45), cy + ry * q.uniform(-.5, .35)
            A.dazu(g, kugel((x, y, .036), (rx * q.uniform(.10, .2), .03, .012), 16), A.mat('#e8fbff', .3, leucht=.45), True)


def lotus(g, x, y, z=.04, s=1.0, bluete=True, dreh=0.0):
    """Lotusblatt (runde Scheibe mit Kerbe) und rosa Blüte mit gelber Mitte."""
    A.dazu(g, kugel((x, y, z), (.30 * s, .26 * s, .022 * s), 28, (0, 0, dreh)), F('lotusblatt'), True)
    A.dazu(g, kugel((x + .20 * s * math.cos(dreh), y + .17 * s * math.sin(dreh), z + .012 * s), (.11 * s, .03 * s, .03 * s), 10, (0, 0, dreh)), F('papyrus2'), True)
    if bluete:
        bx, by, bz = x - .08 * s, y - .06 * s, z + .02 * s
        for k in range(2):
            n = 8 if k == 0 else 6
            for i in range(n):
                w = 2 * math.pi * (i + .5 * k) / n
                kipp = (.55 if k == 0 else .25)
                p = (bx + (.10 - .03 * k) * s * math.cos(w), by + (.10 - .03 * k) * s * math.sin(w), bz + (.07 + .05 * k) * s)
                A.dazu(g, kugel(p, (.05 * s, .035 * s, .11 * s), 12, (-math.sin(w) * kipp, math.cos(w) * kipp, 0)), F('lotus' if k == 0 else 'creme'), True)
        A.dazu(g, kugel((bx, by, bz + .12 * s), (.05 * s, .05 * s, .035 * s), 12), F('gold'), True)


def papyrus(g, x, y, z=0.0, h=1.2, n=7, s=1.0, saat=0, breit=.28):
    """Papyrusbusch: grüne Stängel, oben runde Dolden wie kleine Feuerwerke."""
    q = random.Random(saat)
    for i in range(n):
        w = 2 * math.pi * i / n + q.uniform(-.3, .3)
        r = breit * s * q.uniform(.3, 1.0)
        hh = h * s * q.uniform(.75, 1.1)
        fx, fy = x + r * .35 * math.cos(w), y + r * .35 * math.sin(w)
        tx, ty = x + r * math.cos(w) * 1.3, y + r * math.sin(w) * .9
        dicht(g, [(fx, fy, z), ((fx + tx) / 2, (fy + ty) / 2, z + hh * .55), (tx, ty, z + hh)], [.035 * s, .03 * s, .022 * s], 'papyrus2' if i % 2 else 'papyrus')
        c = Vector((tx, ty, z + hh + .04 * s))
        A.dazu(g, kugel(tuple(c), (.13 * s, .13 * s, .09 * s), 16), F('dolde'), True)
        for k in range(9):  # Strahlen der Dolde
            a = 2 * math.pi * k / 9 + i
            d = Vector((math.cos(a), math.sin(a), .35)).normalized()
            p = c + d * .14 * s
            A.dazu(g, kugel(tuple(p), (.15 * s, .035 * s, .035 * s), 10, (0, -math.asin(d.z) * .8, a)), F('dolde' if k % 2 else 'papyrus'), True)
    for i in range(4):  # Blätter am Fuß
        w = 2 * math.pi * i / 4 + .4
        dicht(g, [(x, y, z), (x + .22 * s * math.cos(w), y + .16 * s * math.sin(w), z + .16 * s), (x + .34 * s * math.cos(w), y + .24 * s * math.sin(w), z + .05 * s)], [.05 * s, .04 * s, .01 * s], 'papyrus2')


def blumen(g, punkte, saat=0, s=1.0):
    """Kleine Blumen am Feldrand (rot, gelb, weiß, lila)."""
    q = random.Random(saat)
    for i, (x, y) in enumerate(punkte):
        f = ('rot', 'gelb', 'creme', 'lila')[(i + saat) % 4]
        h = q.uniform(.12, .22) * s
        dicht(g, [(x, y, -.02), (x, y, h)], [.016 * s, .012 * s], 'papyrus')
        A.dazu(g, kugel((x + .05 * s, y, .05 * s), (.07 * s, .025 * s, .035 * s), 10, (0, -.6, q.uniform(0, 3))), F('papyrus'), True)
        SP.blume(g, x, y, h, f, s * .9, 'gold' if f != 'gelb' else 'terra')


def gras(g, punkte, saat=0, h=.30):
    q = random.Random(saat)
    for x, y in punkte:
        for i in range(5):
            w = i * 1.3 + q.uniform(0, 1)
            dicht(g, [(x + .05 * math.cos(w), y + .05 * math.sin(w), 0), (x + .15 * math.cos(w), y + .11 * math.sin(w), h * q.uniform(.7, 1.1))], [.035, .006], 'papyrus' if i % 2 else 'papyrus2')


def palme(g, x, y, s=1.0, saat=0, neig=0.0):
    p = BB.dattelpalme(saat)
    return setze(g, p, (x, y, 0), s, (0, neig, 0))


# ---------- Säulen, Lampen, Feuer ----------
def saeule(g, x, y, z0, h, r=.15, schaft='tuerkis', kapitell=True):
    """Lotus-Säule: runder Fuß, Schaft mit Goldbändern, oben offene Lotusblüte (Kapitell) und Deckplatte."""
    A.dazu(g, drehkoerper([(r * 1.55, 0), (r * 1.55, .07), (r * 1.30, .14)], p=(x, y, z0)), F('sandstein3'), True)
    hs = h - (.48 if kapitell else .06)
    A.dazu(g, drehkoerper([(r * 1.02, 0), (r * 1.10, hs * .25), (r * 1.0, hs * .8), (r * .90, hs)], p=(x, y, z0 + .12), seg=40), F(schaft), True)
    for t in (.10, .5):
        A.dazu(g, ring((x, y, z0 + .12 + hs * t), r * 1.09, .028), F('gold'), True)
    zt = z0 + .12 + hs
    for k, m in enumerate(('gold', 'lapis', 'gold')):
        A.dazu(g, ring((x, y, zt - .03 - .065 * k), r * .95, .03), F(m), True)
    if kapitell:
        A.dazu(g, drehkoerper([(r * .88, 0), (r * 1.15, .08), (r * 1.65, .24), (r * 1.95, .34), (r * 1.92, .38)], p=(x, y, zt), seg=40), F('papyrus'), True)
        A.dazu(g, ring((x, y, zt + .37), r * 1.92, .035), F('gold'), True)
        for i in range(10):  # Blütenblätter
            w = 2 * math.pi * (i + .25) / 10
            p = (x + r * 1.55 * math.cos(w), y + r * 1.55 * math.sin(w), zt + .20)
            A.dazu(g, kugel(p, (.055, .03, .15), 12, (-math.sin(w) * .45, math.cos(w) * .45, 0)), F('tuerkis2' if i % 2 else 'gold'), True)
        block(g, [((x, y, zt + .45), (r * 3.6, r * 3.6, .14), (0, 0, 0))], 'sandstein3', .03)
    return zt + (.52 if kapitell else 0)


def feuerbecken(g, x, y, z, s=1.0, watt=16, m='bronze'):
    """Bronzeschale mit Glut und dicker Flamme."""
    A.dazu(g, drehkoerper([(.08 * s, 0), (.22 * s, .05 * s), (.32 * s, .17 * s), (.34 * s, .22 * s)], p=(x, y, z)), F(m), True)
    A.dazu(g, ring((x, y, z + .22 * s), .33 * s, .035 * s), F('gold'), True)
    for i in range(6):
        w = 2 * math.pi * i / 6
        A.dazu(g, kugel((x + .33 * s * math.cos(w), y + .33 * s * math.sin(w), z + .12 * s), (.035 * s,) * 3, 10), F('gold'), True)
    A.dazu(g, kugel((x, y, z + .20 * s), (.27 * s, .27 * s, .06 * s), 18), mat_licht('#ff6a1a', 1.5), True)
    for i in range(5):  # Glutbrocken
        w = 2 * math.pi * i / 5 + .3
        A.dazu(g, kugel((x + .16 * s * math.cos(w), y + .14 * s * math.sin(w), z + .25 * s), (.07 * s, .06 * s, .045 * s), 10), mat_licht('#ff9a2a', 1.2), True)
    DV.flamme(g, x, y, z + .22 * s, .62 * s, watt)


def oellampe(g, x, y, z, s=1.0, watt=9):
    SP.oellampe(g, x, y, z, s, watt)


def lampe(g, x, y, z, s=1.0, watt=14):
    B.lampe(g, x, y, z, s, watt)


def haengelampe(g, x, y, z_oben, z, s=1.0, watt=14):
    dicht(g, [(x, y, z_oben), (x, y, z + .20 * s)], [.012, .012], 'dunkel')
    B.lampe(g, x, y, z, s, watt)


def pfahl_becken(g, x, y, h, s=1.0, watt=14):
    """Feuerbecken auf einem schlanken Bronze-/Holzständer."""
    dicht(g, [(x, y, 0), (x, y, h)], [.07 * s, .055 * s], 'holz2')
    for zz in (h * .3, h * .7):
        A.dazu(g, ring((x, y, zz), .065 * s, .02 * s), F('gold'), True)
    A.dazu(g, drehkoerper([(.16 * s, 0), (.10 * s, .05 * s)], p=(x, y, 0)), F('bronze'), True)
    feuerbecken(g, x, y, h, .55 * s, watt)


def kreuz(g, x, y, z, h):
    B.kreuz(g, x, y, z, h)


def stern_umriss(r_aussen, r_innen, n=5, dreh=math.pi / 2):
    return [((r_aussen if i % 2 == 0 else r_innen) * math.cos(dreh + math.pi * i / n), (r_aussen if i % 2 == 0 else r_innen) * math.sin(dreh + math.pi * i / n)) for i in range(2 * n)]


def platte_setzen(g, punkte, p, dreh, dick, m, fase=.02):
    """Flaches Vieleck (x, z) um den Ursprung, Vorderseite −Y, dann an p gedreht."""
    ob = A.platte(punkte, -dick / 2, dick, fase)
    ob.rotation_euler, ob.location = dreh, p
    return A.dazu(g, ob, F(m), True)


def stern_flach(g, p, r, dreh=(0, 0, 0), m='gold', dick=.04):
    return platte_setzen(g, stern_umriss(r, r * .45), p, dreh, dick, m, min(.02, r * .15))


def mond_umriss(r, dicke=.45, n=24):
    """Mondsichel (offen nach rechts): außen der linke Halbkreis, innen ein flacherer Bogen zurück."""
    aussen = [(r * math.cos(math.pi / 2 + math.pi * i / n), r * math.sin(math.pi / 2 + math.pi * i / n)) for i in range(n + 1)]
    innen = [(-(1 - dicke) * r * math.cos(-math.pi / 2 + math.pi * i / n), r * math.sin(-math.pi / 2 + math.pi * i / n)) for i in range(1, n)]
    return aussen + innen


# ---------- Korn ----------
def ausrichten(t):
    """Drehung (Euler), die +Z auf die Richtung t legt."""
    return Vector(t).normalized().to_track_quat('Z', 'Y').to_euler()


def aehre_teil(lang=1.0, m='aehre', halm='halm', duerr=False, grannen=True, biegen=0.0, stiel=.9, blatt=True, dick=1.0):
    """Ähre entlang +Z: Halm von z=0 bis stiel, dann Körner in vier Reihen, oben Grannen. biegen = Krümmung nach +X."""
    g = Gruppe('aehre')
    L = .62 * lang
    P = lambda t: Vector((biegen * t * t, 0, t))
    def T(t):
        return Vector((2 * biegen * t, 0, 1)).normalized()
    pts = [P(stiel * i / 6) for i in range(7)]
    dicht(g, pts, [.022 * dick] * 7, halm)
    if blatt:
        for k, (t, sg) in enumerate(((.35, 1), (.55, -1))):
            b = P(stiel * t)
            dicht(g, [b, b + Vector((sg * .12, -.02, .14)), b + Vector((sg * .26, -.03, .14 + (.0 if not duerr else -.12)))], [.03, .035, .006], halm if not duerr else 'duerr2')
    n = 6 if duerr else 9
    for i in range(n):
        t = stiel + L * (i + .5) / n
        c = P(t)
        tan = T(t)
        rot = tan.to_track_quat('Z', 'Y').to_matrix()
        kgr = (1 - abs(i - n * .45) / n * .9) * (.85 if duerr else 1.0) * dick
        for j in range(4):
            a = math.pi / 2 * j + (i % 2) * math.pi / 4
            aus = rot @ Vector((math.cos(a), math.sin(a), 0))
            mp = c + aus * .045 * kgr + tan * .01
            kipp = rot @ Matrix.Rotation(.45 if not duerr else .8, 3, Vector((-math.sin(a), math.cos(a), 0)))
            A.dazu(g, kugel(tuple(mp), (.040 * kgr, .034 * kgr, .075 * kgr), 12, kipp.to_euler()), F(m), True)
            if grannen and i >= n - 4 and not duerr:
                spitze = mp + (tan * 1.0 + aus * .45).normalized() * .30
                dicht(g, [mp + tan * .05, spitze], [.008, .003], m, 3)
    ende = P(stiel + L)
    A.dazu(g, kugel(tuple(ende), (.035 * dick, .035 * dick, .06 * dick), 10, T(stiel + L).to_track_quat('Z', 'Y').to_euler()), F(m), True)
    if grannen and not duerr:
        dicht(g, [ende, ende + T(stiel + L) * .34], [.009, .003], m, 3)
    return g


def garbe_teil(n=9, voll=True, band='rot'):
    """Garbe: dicker Halmbund mit Band, oben ein Fächer voller Ähren."""
    g = Gruppe('garbe')
    A.dazu(g, drehkoerper([(.30, 0), (.24, .10), (.15, .45), (.17, .62), (.26, .80)], seg=48, falten=18, tiefe=.10), F('halm'), True)
    for i in range(18):  # Halmenden unten
        w = 2 * math.pi * i / 18
        A.dazu(g, kugel((.27 * math.cos(w), .27 * math.sin(w), .02), (.03, .03, .02), 8), F('aehre2'), True)
    A.dazu(g, ring((0, 0, .44), .165, .045), F(band), True)
    dicht(g, [(.0, -.17, .44), (.08, -.24, .30), (.10, -.22, .18)], [.035, .03, .025], band)
    dicht(g, [(.0, -.17, .44), (-.07, -.25, .32), (-.08, -.22, .22)], [.035, .03, .025], band)
    for i in range(n):
        a = (i / (n - 1) - .5) * 1.5
        b = ((i % 3) - 1) * .25
        ae = aehre_teil(.80, 'aehre' if i % 2 else 'aehre2', grannen=voll, stiel=.30, blatt=False, dick=.9)
        setze(g, ae, (math.sin(a) * .10, .04 * ((i % 3) - 1), .74), 1.0, (b, a * .62, 0))
    return g


def sack_teil(m='sack', band='tuerkis', voll=True, aehren=True, hoch=1.0):
    """Praller Kornsack, oben zugebunden, ein paar Ähren schauen raus."""
    g = Gruppe('sack')
    h = hoch
    A.dazu(g, drehkoerper([(.34, 0), (.48, .07 * h), (.52, .28 * h), (.50, .50 * h), (.40, .70 * h), (.24, .82 * h), (.15, .87 * h)], seg=48, stauch=(1, .92)), F(m), True)
    A.dazu(g, ring((0, 0, .87 * h), .15, .05), F('seil'), True)
    for i in range(8):  # gerafftes Tuch über dem Knoten
        w = 2 * math.pi * i / 8 + .2
        A.dazu(g, kugel((.13 * math.cos(w), .12 * math.sin(w), .97 * h), (.10, .07, .12), 14, (-math.sin(w) * .5, math.cos(w) * .5, w)), F(m), True)
    dicht(g, [(.12, -.12, .87 * h), (.24, -.22, .76 * h), (.26, -.22, .62 * h)], [.035, .03, .022], 'seil')
    if band:
        A.dazu(g, drehkoerper([(.502, .24 * h), (.522, .30 * h), (.515, .38 * h)], seg=48, zu=False, stauch=(1, .92)), F(band), True)
    for k in range(6):  # Naht vorn
        z = .12 + .10 * k
        rr = (.50 if z < .55 else .44)
        dicht(g, [(-.06, -rr * .92, z * h), (.06, -rr * .92, (z + .02) * h)], [.010, .010], 'sack2', 3)
    if aehren:
        for i, (a, b) in enumerate(((-.40, .15), (.0, -.12), (.42, .08))):
            ae = aehre_teil(.60, 'aehre', grannen=True, stiel=.16, blatt=False, dick=1.0)
            setze(g, ae, (a * .18, b * .18, .98 * h), 1.0, (b, a, 0))
    return g


def sack_liegend(m='sack', band='terra'):
    """Liegender Kornsack: weiches Kissen, rechts zugebunden mit gerafftem Tuch."""
    g = Gruppe('sackl')
    A.dazu(g, verschmelzen([kugel((0, 0, .30), (.52, .38, .30)), kugel((.26, 0, .29), (.40, .35, .28)), kugel((-.26, 0, .29), (.40, .36, .29))], .02, 8), F(m), True)
    dicht(g, [(.58, 0, .30), (.72, 0, .31)], [.15, .11], m)
    A.dazu(g, ring((.70, 0, .31), .11, .04, (0, math.pi / 2, 0)), F('seil'), True)
    for i in range(7):
        w = 2 * math.pi * i / 7
        A.dazu(g, kugel((.80, .10 * math.cos(w), .31 + .09 * math.sin(w)), (.09, .07, .07), 12), F(m), True)
    if band:
        A.dazu(g, ring((-.20, 0, .30), .32, .028, (0, math.pi / 2, 0), (1.0, 1.12, .92)), F(band), True)
    for k in range(4):
        dicht(g, [(-.45 + .25 * k, -.37, .30), (-.40 + .25 * k, -.37, .33)], [.010, .010], 'sack2', 3)
    return g


def koerner(g, x, y, z, r, n=30, saat=0, h=.25, m='aehre'):
    """Kornhaufen: goldener Hügel mit einzelnen Körnern obendrauf."""
    A.dazu(g, kugel((x, y, z), (r, r * .85, h), 24), F(m), True)
    q = random.Random(saat)
    for i in range(n):
        w, rr = q.uniform(0, 2 * math.pi), r * math.sqrt(q.uniform(0, .8))
        zz = z + h * math.sqrt(max(0, 1 - (rr / r) ** 2))
        A.dazu(g, kugel((x + rr * math.cos(w), y + rr * .85 * math.sin(w), zz), (.035, .028, .05), 8, (q.uniform(0, 3), q.uniform(0, 3), 0)), F('aehre2' if i % 2 else 'aehre'), True)


def kornspeicher(g, x, y, s=1.0, luke=True, tuer=True, band='terra', dreh_luke=-.35, offen=False, kreuz_an=False):
    """Runder Kornspeicher aus Lehm (Bienenkorb-Form), oben eine Luke, unten ein kleines Holztor, gemalte Bänder."""
    P = lambda a, b, c: (x + a * s, y + b * s, c * s)
    prof = [(.72, 0), (.76, .30), (.74, .70), (.62, 1.10), (.42, 1.42), (.20, 1.62), (.05, 1.68)]
    A.dazu(g, drehkoerper([(r * s, z * s) for r, z in prof], p=(x, y, 0), seg=64), F('lehm'), True)
    A.dazu(g, ring(P(0, 0, .05), .73 * s, .06 * s), F('lehm2'), True)
    for z, m in ((.52, band), (.62, 'tuerkis')):
        rr = .76 - .02 * (z - .3)
        A.dazu(g, drehkoerper([((rr + .008) * s, (z - .035) * s), ((rr + .012) * s, z * s), ((rr + .006) * s, (z + .035) * s)], p=(x, y, 0), seg=64, zu=False), F(m), True)
    for i in range(12):  # Tupfen zwischen den Bändern
        w = 2 * math.pi * i / 12
        A.dazu(g, kugel(P(.77 * math.cos(w), .77 * math.sin(w), .80), (.03 * s,) * 3, 8), F('creme'), True)
    if luke:  # Luke oben (Rahmen aus Holz, innen dunkel, optional Korn)
        w = -math.pi / 2 + dreh_luke
        r0, z0 = .50, 1.30
        c = Vector(P(r0 * math.cos(w), r0 * math.sin(w), z0))
        n = Vector((math.cos(w) * .75, math.sin(w) * .75, .66)).normalized()
        e = n.to_track_quat('Z', 'Y').to_euler()
        A.dazu(g, ring(tuple(c), .20 * s, .05 * s, e, (1, 1.15, 1)), F('holz2'), True)
        A.dazu(g, kugel(tuple(c - n * .01 * s), (.19 * s, .21 * s, .03 * s), 16, e), F('nacht'), True)
        if offen:  # Klappe offen, Korn drin
            A.dazu(g, kugel(tuple(c + n * .005 * s), (.15 * s, .17 * s, .05 * s), 16, e), F('aehre'), True)
        if not offen:
            A.dazu(g, kugel(tuple(c + n * .03 * s), (.19 * s, .21 * s, .04 * s), 16, e), F('holz3'), True)
    if tuer:
        A.dazu(g, A.platte(bogen(x, .05 * s, .44 * s, .56 * s), y - .735 * s, .10 * s, .02), F('holz2'), True)
        A.dazu(g, A.platte(bogen(x, .09 * s, .34 * s, .46 * s), y - .76 * s, .03 * s, .01), F('holz3'), True)
        for zz in (.22, .42):
            block(g, [((x, y - .785 * s, zz * s), (.36 * s, .03 * s, .05 * s), (0, 0, 0))], 'dunkel', .008)
        A.dazu(g, kugel((x + .10 * s, y - .80 * s, .32 * s), .035 * s, 10), F('gold'), True)
    A.dazu(g, kugel(P(0, 0, 1.70), (.10 * s, .10 * s, .06 * s), 14), F('lehm2'), True)
    if kreuz_an:
        kreuz(g, x, y, 1.70 * s, .62 * s)


def leiter(g, a, b, breit=.34, n=6, m='holz3'):
    a, b = Vector(a), Vector(b)
    d = (b - a)
    q = Vector((d.y, -d.x, 0)).normalized() if abs(d.x) + abs(d.y) > 1e-3 else Vector((1, 0, 0))
    q = Vector((1, 0, 0)) if abs(q.x) < .5 else q
    for s in (-1, 1):
        dicht(g, [a + q * s * breit / 2, b + q * s * breit / 2], [.035, .03], 'holz2')
    for i in range(1, n + 1):
        p = a.lerp(b, i / (n + 1))
        dicht(g, [p - q * breit / 2, p + q * breit / 2], [.025, .025], m)


# ---------- Leute ----------
def mantel(g, prof, farben=MANTEL, n=12, offen=.5, dick=.03):
    """Langer Mantel mit breiten senkrechten Streifen; vorn (−Y) offen (offen = Winkelbreite der Öffnung)."""
    zs = [z for _, z in prof]

    def R(z):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1:
                t = (z - z0) / max(1e-6, z1 - z0)
                t = t * t * (3 - 2 * t)
                return r0 + (r1 - r0) * t
        return prof[-1][0]
    w0 = -math.pi / 2 + offen / 2
    span = 2 * math.pi - offen
    for i in range(n):
        a, e = w0 + span * i / n, w0 + span * (i + 1) / n

        def f(u, v, a=a, e=e):
            w = a + (e - a) * u
            z = zs[0] + (zs[-1] - zs[0]) * v
            r = R(z)
            return Vector((r * math.cos(w), r * .80 * math.sin(w), z))
        A.dazu(g, flaeche(f, 6, 14, dick), F(farben[i % len(farben)]), True)
    for q in (-1, 1):  # Saumkante vorn
        w = -math.pi / 2 + q * offen / 2
        dicht(g, [(R(z) * math.cos(w), R(z) * .80 * math.sin(w) - .01, z) for z in [zs[0] + (zs[-1] - zs[0]) * k / 10 for k in range(11)]], [.022] * 11, 'gold')
    dicht(g, [(R(zs[0]) * math.cos(w) * 1.0, R(zs[0]) * .8 * math.sin(w), zs[0]) for w in [w0 + span * k / 30 for k in range(31)]], [.025] * 31, 'gold')


def figur(kleid='leinen', haar='kurz', haut='mittel', arme=None, schritt=0.0, bart=False, tuch=None, mund='lachen', brauen='froh', blick=(0, 0),
          haarfarbe='haar_j', beine=True, schuhe='leder', aermel=None, koerper=True):
    """Comic-Figur wie David/Speisung (vorn ist −Y), Arme frei: arme = {seite: (ellbogen, hand)}, seite −1 = im Bild links.
    haar: kurz, locken, bob (ägyptische Perücke), keins. mund: lachen, zu, hmm, offen, traurig. aermel: Farben je Arm (Ober-, Unterarm)."""
    g = Gruppe('figur')
    st, ha, hu = F(kleid), B.farbe(*WF.HAUT[haut]), F(haarfarbe)
    t = schritt
    if beine:
        for q in (-1, 1):
            dicht(g, [(q * .13, 0, .42), (q * .14, q * t * .6, .22), (q * .14, q * t, .07)], [.095, .085, .075], ha)
            A.dazu(g, kugel((q * .14, q * t - .06, .06), (.10, .16, .07)), F(schuhe), True)
    if koerper:
        A.dazu(g, drehkoerper([(.30, .28), (.31, .42), (.25, .66), (.26, .84), (.15, .98)], stauch=(1, .80)), st, True)
    A.dazu(g, kugel((0, -.02, 1.20), (.245, .235, .25), 26), ha, True)
    bx, bz = blick
    for q in (-1, 1):
        A.dazu(g, kugel((q * .092, -.236, 1.222), (.052, .03, .058), 14), F('elfenbein'), True)
        A.dazu(g, kugel((q * .092 + bx * .018, -.262, 1.222 + bz * .02), (.032, .02, .04), 14), A.mat(WF.AUGE, .15), True)
        A.dazu(g, kugel((q * .092 + bx * .018 - .012, -.278, 1.238 + bz * .02), (.009, .006, .01), 8), A.mat('#ffffff', .3, leucht=.6), True)
        if brauen == 'grimmig':
            dicht(g, [(q * .03, -.252, 1.30), (q * .15, -.222, 1.34)], [.024, .020], hu)
        elif brauen == 'hoch':  # eine hoch (grübeln), die andere gerade
            if q > 0:
                dicht(g, [(q * .05, -.250, 1.34), (q * .10, -.252, 1.375), (q * .15, -.232, 1.37)], [.018, .021, .016], hu)
            else:
                dicht(g, [(q * .04, -.252, 1.31), (q * .15, -.232, 1.315)], [.020, .018], hu)
        elif brauen == 'traurig':
            dicht(g, [(q * .04, -.250, 1.34), (q * .15, -.226, 1.30)], [.019, .016], hu)
        else:
            dicht(g, [(q * .05, -.252, 1.335), (q * .10, -.255, 1.352), (q * .15, -.236, 1.348)], [.018, .02, .016], hu)
        A.dazu(g, kugel((q * .24, -.01, 1.18), (.045, .05, .07)), ha, True)
    A.dazu(g, kugel((0, -.272, 1.155), (.042, .045, .042)), ha, True)
    if mund == 'lachen':
        dicht(g, [(-.085, -.232, 1.098), (-.045, -.252, 1.068), (0, -.258, 1.060), (.045, -.252, 1.068), (.085, -.232, 1.098)], [.014, .024, .027, .024, .014], A.mat('#7a1e26', .5))
    elif mund == 'offen':
        A.dazu(g, kugel((0, -.238, 1.07), (.065, .03, .05), 16), A.mat('#7a1e26', .5), True)
    elif mund == 'hmm':  # schiefer kleiner Mund
        dicht(g, [(-.06, -.250, 1.075), (0, -.258, 1.068), (.06, -.250, 1.062)], [.013, .016, .013], A.mat('#7a1e26', .5))
    elif mund == 'traurig':
        dicht(g, [(-.07, -.244, 1.058), (0, -.260, 1.078), (.07, -.244, 1.058)], [.013, .016, .013], A.mat('#7a1e26', .5))
    else:
        dicht(g, [(-.06, -.248, 1.075), (0, -.262, 1.065), (.06, -.248, 1.075)], [.014, .016, .014], 'fell')
    if tuch:
        A.dazu(g, WF.tier(kugel((0, .045, 1.27), (.285, .265, .235)), kugel((0, .16, 1.05), (.22, .13, .25))), F(tuch), True)
    elif haar == 'locken':
        hk = [kugel((0, .06, 1.30), (.262, .24, .20)), kugel((0, .16, 1.12), (.22, .12, .20))]
        for i in range(16):
            h = 1 - 2 * (i + .5) / 16
            w = i * 2.39996
            r = math.sqrt(max(0, 1 - h * h))
            p = Vector((.255 * r * math.cos(w), .03 + .235 * r * math.sin(w), 1.30 + .17 * h))
            if p.y < -.13 and p.z < 1.40:
                continue
            hk.append(kugel(tuple(p), .085, 14))
        hk += [kugel((x, -.17, 1.43), (.09, .08, .07)) for x in (-.12, 0, .12)]
        A.dazu(g, WF.tier(*hk), hu, True)
    elif haar == 'bob':  # ägyptische Perücke: gerader Pony, Seiten bis zum Kinn
        hk = [kugel((0, .04, 1.30), (.285, .265, .215)), kugel((0, .12, 1.12), (.27, .17, .25))]
        hk += [kugel((q * .245, -.06, 1.10), (.075, .13, .20)) for q in (-1, 1)]
        hk += [kugel((x, -.175, 1.40), (.10, .09, .065)) for x in (-.13, 0, .13)]
        A.dazu(g, WF.tier(*hk), hu, True)
        A.dazu(g, ring((0, .02, 1.36), .262, .025, (-.12, 0, 0), (1, .95, 1)), F('gold'), True)
    elif haar == 'kurz':
        hk = [kugel((0, .05, 1.30), (.268, .245, .205)), kugel((-.10, -.12, 1.42), (.15, .12, .08)), kugel((.10, -.12, 1.41), (.13, .12, .08))]
        A.dazu(g, WF.tier(*hk), hu, True)
    if bart:
        A.dazu(g, WF.tier(kugel((0, -.17, 1.02), (.18, .11, .13)), *[kugel((q * .19, -.07, 1.10), (.065, .11, .12)) for q in (-1, 1)], *[kugel((q * .06, -.245, 1.095), (.07, .04, .032), 14, (0, q * .3, 0)) for q in (-1, 1)]), hu, True)
    arme = arme or {}
    for q in (-1, 1):
        ell, hand = arme.get(q, ((q * .36, -.04, .66), (q * .30, -.16, .50)))
        sch, ell, hand = Vector((q * .22, 0, .84)), Vector(ell), Vector(hand)
        pulli = ell.lerp(hand, .7)
        if aermel:
            o, u = aermel[q]
            A.dazu(g, rohr([sch, sch.lerp(ell, .55), ell], [.11, .10, .095], 6), F(o), True)
            A.dazu(g, rohr([ell, ell.lerp(pulli, .5), pulli], [.096, .09, .085], 6), F(u), True)
            A.dazu(g, ring(tuple(pulli), .085, .022, (ausrichten(pulli - ell))), F('gold'), True)
        else:
            A.dazu(g, rohr([sch, ell, pulli], [.095, .085, .078], 6), st, True)
        A.dazu(g, kugel(tuple(hand), (.075, .075, .075), 16), ha, True)
    return g


def josef_figur(arme, schritt=0.0, mund='lachen', blick=(0, 0)):
    """Josef: junger Mann mit braunen Locken im langen bunten Mantel (breite Streifen), Goldgürtel und Kragen."""
    aermel = {-1: ('rot', 'blau'), 1: ('gelb', 'gruen')}
    g = figur('creme', 'locken', 'mittel', arme, schritt, mund=mund, blick=blick, aermel=aermel, schuhe='leder')
    mantel(g, [(.335, .10), (.345, .30), (.33, .45), (.275, .66), (.285, .84), (.17, .985)], MANTEL, 12, .55)
    A.dazu(g, drehkoerper([(.292, .56), (.30, .60), (.292, .645)], stauch=(1, .80), zu=False), F('gold'), True)
    A.dazu(g, kugel((0, -.245, .60), (.07, .035, .06), 14), F('tuerkis'), True)
    A.dazu(g, ring((0, -.01, .96), .17, .04, (0, 0, 0), (1, .85, 1)), F('gold'), True)
    return g


# ---------- Tiere ----------
def kuh_teil(fett=True, maul_offen=False, farbe_='kuh', flecken='kuhweiss', augen='froh', kopf_tief=0.0, horn=True):
    """Comic-Kuh, Kopf nach −Y. fett = runder Bauch und zufrieden; sonst mager mit Rippen, Hüftknochen und traurigem Blick."""
    g = Gruppe('kuh')
    f = fett
    br, lg, hb = (.62, .88, .56) if f else (.33, .78, .30)
    z = .86 if f else 1.02
    bein = .16 if f else .085
    t = [kugel((0, .05, z), (br, lg, hb))]
    if f:
        t += [kugel((0, .10, z - .12), (br * .96, lg * .82, hb * .86))]  # runder Bauch
    if not f:
        t += [kugel((q * .20, .60, z + .16), (.09, .10, .07)) for q in (-1, 1)]  # Hüftknochen
        t += [kugel((0, -.55, z + .16), (.20, .20, .14))]  # Widerrist
    for q in (-1, 1):
        for y in (-.48, .55):
            xb = br * (.50 if f else .55)
            t.append(rohr([(q * xb, y, z - .05), (q * xb * .96, y, z * .50), (q * xb * .94, y, .10)], [bein * 1.35, bein, bein * .95]))
    hz = z + .20 - kopf_tief
    t.append(rohr([(0, -.55, z + .05), (0, -.85, hz + .05), (0, -1.0, hz)], [.30 if f else .17, .25 if f else .14, .22 if f else .13]))
    t.append(kugel((0, -1.05, hz), (.27, .26, .27) if f else (.21, .24, .22)))
    A.dazu(g, verschmelzen(t, .025, 10), F(farbe_), True)
    # Flecken
    for s, y, zz, r in (((1, -.25, .08, .26), (1, .42, -.04, .22), (-1, .05, .06, .30), (-1, .55, .14, .18)) if flecken else ()):
        hx = br * math.sqrt(max(0, 1 - ((y - .05) / lg) ** 2 - (zz / hb) ** 2))
        A.dazu(g, kugel((s * (hx - .055), y, z + zz), (.075, r, r * .8), 18, (0, s * zz * -1.5, 0)), F(flecken), True)
    # Maul, Nase
    mz = hz - .08
    mund = (0, -1.24 if f else -1.20, mz)
    A.dazu(g, kugel(mund, (.22, .17, .17) if f else (.16, .16, .14), 24), F('maul'), True)
    for s in (-1, 1):
        A.dazu(g, kugel((s * (.08 if f else .06), mund[1] - (.15 if f else .14), mz + .04), (.03, .02, .04), 10), F('dunkel'), True)
    if maul_offen:
        PUNKTE['maul'] = (0, mund[1] - .16, mz - .12)
        A.dazu(g, kugel((0, mund[1] - .10, mz - .10), (.13, .08, .09), 18), A.mat('#5a1420', .5), True)
        A.dazu(g, kugel((0, mund[1] - .11, mz - .14), (.08, .05, .04), 12), F('rot'), True)
        for s in (-1, 1):
            block(g, [((s * .04, mund[1] - .16, mz - .045), (.05, .02, .05), (0, 0, 0))], 'elfenbein', .01)
    elif f:
        dicht(g, [(-.10, mund[1] - .14, mz - .07), (0, mund[1] - .17, mz - .10), (.10, mund[1] - .14, mz - .07)], [.012, .014, .012], A.mat('#7a1e26', .5))
    else:
        dicht(g, [(-.07, mund[1] - .13, mz - .10), (0, mund[1] - .16, mz - .07), (.07, mund[1] - .13, mz - .10)], [.011, .013, .011], A.mat('#7a1e26', .5))
    # Augen
    ky = -1.05
    kr = .27 if f else .22
    for s in (-1, 1):
        ex, ey, ez = s * .13, ky - kr * .82, hz + .08
        if augen == 'froh':  # zufrieden zugekniffen
            dicht(g, [(ex - .055, ey, ez - .01), (ex, ey - .012, ez + .025), (ex + .055, ey, ez - .01)], [.014, .017, .014], A.mat(WF.AUGE, .15))
        else:
            A.dazu(g, kugel((ex, ey + .02, ez), (.06, .03, .07), 14), F('elfenbein'), True)
            A.dazu(g, kugel((ex, ey - .005, ez - .015), (.035, .02, .042), 12), A.mat(WF.AUGE, .15), True)
            if augen == 'traurig':
                dicht(g, [(ex - s * .06, ey + .01, ez + .12), (ex + s * .06, ey + .01, ez + .07)], [.014, .012], 'dunkel')
                A.dazu(g, kugel((ex - s * .02, ey - .01, ez - .085), (.018, .012, .028), 10), A.mat('#9adcff', .2, leucht=.3), True)  # Träne
            elif augen == 'gierig':  # große Augen, Brauen hoch
                dicht(g, [(ex - .06, ey + .01, ez + .10), (ex, ey, ez + .135), (ex + .06, ey + .01, ez + .10)], [.013, .016, .013], 'dunkel')
    # Ohren, Hörner
    for s in (-1, 1):
        hang = .5 if f else 1.1
        A.dazu(g, kugel((s * (kr + .06), ky + .02, hz + .06), (.16, .05, .08), 16, (0, s * -hang, s * .25)), F(farbe_), True)
        A.dazu(g, kugel((s * (kr + .07), ky - .01, hz + .055), (.11, .02, .05), 12, (0, s * -hang, s * .25)), F('maul'), True)
        if horn:
            hp = [(s * .12, ky + .05, hz + kr * .85), (s * .30, ky + .02, hz + kr * 1.05), (s * .36, ky, hz + kr * 1.55), (s * .28, ky, hz + kr * 1.9)]
            dicht(g, hp, [.06, .05, .035, .012], 'horn')
    A.dazu(g, kugel((0, ky - .05, hz + kr * .92), (.12, .08, .07), 12), F(flecken or 'rippe'), True)  # Stirnfleck
    # Euter, Schwanz, Hufe
    if f:
        A.dazu(g, kugel((0, .45, z - hb * .85), (.17, .15, .10), 16), F('maul'), True)
    A.dazu(g, rohr([(0, .05 + lg * .90, z + hb * .40), (.05, .05 + lg + .08, z + hb * .15), (.09, .05 + lg + .13, z - .15), (.11, .05 + lg + .14, z - .42)], [.045, .04, .035, .03], 8), F(farbe_), True)
    A.dazu(g, kugel((.11, .05 + lg + .14, z - .50), (.07, .07, .11), 12), F('dunkel'), True)
    for s in (-1, 1):
        for y in (-.48, .55):
            A.dazu(g, drehkoerper([(bein * 1.08, 0), (bein * 1.02, .10)], p=(s * br * .50, y, 0)), F('huf'), True)
    if not f:  # Rippen
        for k in range(3):
            yy = -.22 + .17 * k
            for s in (-1, 1):
                dicht(g, [(s * .29, yy, z + .20), (s * .332, yy + .02, z + .02), (s * .28, yy + .03, z - .16)], [.016, .021, .014], 'rippe')
    return g


def maus_teil(korn=True):
    """Freche Maus von der Seite, schaut nach −X (links), sitzt auf den Hinterbeinen, grinst."""
    g = Gruppe('maus')
    t = [kugel((.10, 0, .32), (.34, .26, .30)), kugel((-.22, 0, .50), (.22, .20, .20)), rohr([(-.30, 0, .48), (-.52, 0, .44)], [.15, .05])]
    t += [rohr([(.18, q * .14, .20), (.26, q * .16, .06), (.16, q * .16, .03)], [.09, .07, .05]) for q in (-1, 1)]
    A.dazu(g, verschmelzen(t, .015, 8), F('maus'), True)
    A.dazu(g, kugel((.02, -.02, .26), (.20, .22, .20)), F('kuhweiss'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((-.12, q * .16, .74), (.13, .05, .14), 18, (0, 0, q * .3)), F('maus'), True)
        A.dazu(g, kugel((-.125, q * .17 - q * .01, .74), (.09, .03, .10), 14, (0, 0, q * .3)), F('ohr'), True)
        A.dazu(g, kugel((.18, q * .12, .05), (.13, .07, .04)), F('ohr'), True)
    A.dazu(g, kugel((-.55, 0, .45), (.045, .045, .04), 12), F('ohr'), True)
    PUNKTE['nase'] = (-.56, 0, .45)
    A.dazu(g, kugel((-.33, -.15, .58), (.045, .03, .055), 12), F('elfenbein'), True)
    A.dazu(g, kugel((-.345, -.17, .575), (.028, .02, .036), 10), A.mat(WF.AUGE, .15), True)
    A.dazu(g, kugel((-.35, -.185, .59), (.008, .005, .009), 6), A.mat('#ffffff', .3, leucht=.6), True)
    dicht(g, [(-.40, -.12, .64), (-.33, -.17, .67), (-.27, -.16, .65)], [.012, .014, .01], 'dunkel')  # freche Braue
    dicht(g, [(-.50, -.06, .36), (-.42, -.11, .34), (-.34, -.12, .37)], [.012, .014, .01], A.mat('#7a1e26', .5))  # Grinsen
    block(g, [((-.45, -.10, .325), (.04, .02, .04), (0, 0, 0))], 'elfenbein', .008)
    for q in (-1, 1):  # Schnurrhaare
        for k in (-1, 1):
            dicht(g, [(-.50, q * .04, .44 + k * .015), (-.62, q * .14, .46 + k * .05)], [.005, .003], 'dunkel', 3)
    dicht(g, [(.42, 0, .22), (.66, .02, .14), (.78, 0, .32), (.70, 0, .52), (.82, 0, .62)], [.035, .03, .025, .02, .012], 'ohr')
    for q in (-1, 1):  # Ärmchen
        dicht(g, [(-.14, q * .12, .42), (-.28, q * .08 - .06, .36), (-.34, q * .04 - .08, .32)], [.04, .035, .03], 'maus')
    if korn:
        A.dazu(g, kugel((-.38, -.12, .30), (.05, .04, .08), 10, (0, .6, 0)), F('aehre'), True)
    return g


def ochse_teil():
    """Zugochse für den Karren: kräftige Kuh mit Joch."""
    g = kuh_teil(True, False, 'kuh', 'kuhweiss', 'froh')
    return g


# ---------- Gebäude ----------
def gesims(g, x0, x1, y, z, tief=.44, m='sandstein3'):
    """Ägyptischer Architrav: Steinbalken, türkises Band mit Goldtupfen, darüber eine Hohlkehle mit bunten Streifen."""
    b = x1 - x0
    block(g, [(((x0 + x1) / 2, y, z + .12), (b, tief, .24), (0, 0, 0))], m, .03)
    block(g, [(((x0 + x1) / 2, y - tief / 2 - .005, z + .12), (b - .06, .03, .09), (0, 0, 0))], 'tuerkis', .01)
    n = max(4, round(b / .22))
    for i in range(n):
        A.dazu(g, kugel((x0 + b * (i + .5) / n, y - tief / 2 - .025, z + .12), (.03, .015, .03), 8), F('gold'), True)
    k = max(6, round(b / .16))
    for i in range(k):  # Hohlkehle: schräg nach vorn ausladende Streifen
        x = x0 + b * (i + .5) / k
        block(g, [((x, y - .03, z + .32), (b / k * .96, tief + .14, .16), (math.radians(-8), 0, 0))], ('lapis', 'gold', 'tuerkis', 'gold')[i % 4], .02)
    block(g, [(((x0 + x1) / 2, y - .02, z + .43), (b + .14, tief + .22, .07), (0, 0, 0))], 'sandstein3', .02)
    return z + .46


def topfpalme(g, x, y, s=1.0, saat=1):
    A.dazu(g, drehkoerper([(.16 * s, 0), (.26 * s, .10 * s), (.28 * s, .34 * s), (.31 * s, .40 * s)], p=(x, y, 0)), F('terra'), True)
    A.dazu(g, ring((x, y, .40 * s), .30 * s, .04 * s), F('terra2'), True)
    A.dazu(g, ring((x, y, .22 * s), .275 * s, .03 * s), F('tuerkis'), True)
    A.dazu(g, kugel((x, y, .38 * s), (.27 * s, .27 * s, .04 * s), 16), F('lehm2'), True)
    palme(g, x, y, .42 * s, saat).leer.location.z = .36 * s


def palastkapelle():
    """Palastkapelle: offener Pavillon auf Sandsteinsockel, Lotus-Säulen in Türkis/Gold, gestreiftes Sonnensegel, Stufen, Altar, Kreuz oben."""
    g = Gruppe('kapelle')
    X0, X1, Y0, Y1 = -1.55, 1.55, -.55, 1.15
    zb = .42
    block(g, [((0, (Y0 + Y1) / 2 + .02, .11), (X1 - X0 + .40, Y1 - Y0 + .42, .22), (0, 0, 0))], 'sandstein2', .05)
    block(g, [((0, (Y0 + Y1) / 2, .32), (X1 - X0 + .1, Y1 - Y0 + .1, .20), (0, 0, 0))], 'sandstein', .05)
    for i in range(6):  # Bodenplatten im Wechsel
        for j in range(3):
            if (i + j) % 2:
                block(g, [((X0 + .05 + (X1 - X0 - .1) * (i + .5) / 6, Y0 + (Y1 - Y0) * (j + .5) / 3, zb + .003), ((X1 - X0 - .1) / 6 * .94, (Y1 - Y0) / 3 * .92, .01), (0, 0, 0))], 'sandstein3', .004)
    block(g, [((0, Y0 - .055, .34), (X1 - X0 + .06, .03, .07), (0, 0, 0))], 'tuerkis', .012)
    for i in range(16):
        A.dazu(g, kugel((X0 + (X1 - X0) * (i + .5) / 16, Y0 - .075, .34), (.028, .012, .028), 8), F('gold'), True)
    for k in range(3):  # Stufen vorn
        top = .14 * (k + 1)
        y0 = Y0 - .05 - .22 * (3 - k)
        block(g, [((0, (y0 + Y0 - .05) / 2, top / 2), (1.30 - .06 * k, Y0 - .05 - y0, top), (0, 0, 0))], 'sandstein3' if k % 2 else 'sandstein', .03)
    block(g, [((0, (Y0 - .05 + .3) / 2 + .1, zb + .008), (.86, (.3 - Y0) + .4, .02), (0, 0, 0))], 'lapis', .006)
    for s in (-1, 1):
        block(g, [((s * .45, (Y0 - .05 + .3) / 2 + .1, zb + .012), (.05, (.3 - Y0) + .4, .02), (0, 0, 0))], 'gold', .005)
    # Säulen
    top = 0
    for x in (-1.30, -.45, .45, 1.30):
        top = saeule(g, x, -.30, zb, 1.70, .15)
    for x in (-1.30, -.45, .45, 1.30):
        saeule(g, x, .95, zb, 1.70, .15)
    T = gesims(g, X0, X1, -.30, top)
    gesims(g, X0, X1, .95, top)
    for x in (X0 + .25, X1 - .25):
        block(g, [((x, .32, top + .12), (.30, 1.25, .24), (0, 0, 0))], 'sandstein3', .03)
    # Altar mit Tuch, Öllampen, Goldschale
    block(g, [((0, .55, zb + .32), (1.05, .55, .64), (0, 0, 0))], 'sandstein3', .04)
    block(g, [((0, .55, zb + .66), (1.12, .62, .05), (0, 0, 0)), ((0, .24, zb + .48), (.70, .03, .36), (0, 0, 0))], 'tuerkis', .015)
    for i in range(7):
        A.dazu(g, kugel((-.31 + .62 * i / 6, .22, zb + .28), (.03, .02, .04), 8), F('gold'), True)
    for s in (-1, 1):
        oellampe(g, s * .40 - .08, .50, zb + .69, .9, 8)
    A.dazu(g, drehkoerper([(.05, 0), (.06, .06), (.16, .10), (.19, .18)], p=(0, .55, zb + .69)), F('gold'), True)
    for i, (x, y) in enumerate(((-.06, .52), (.06, .56), (0, .60))):
        A.dazu(g, kugel((x, y, zb + .88), (.07, .07, .07), 12), F(('rot', 'gelb', 'lila')[i]), True)
    # Hängelampen
    for x in (-.88, .88):
        haengelampe(g, x, -.30, top, 1.92, 1.05, 14)
    # Sonnensegel und Kreuz
    for x in (X0 + .02, X1 - .02):
        dicht(g, [(x, 1.02, T - .02), (x, 1.02, T + .62)], [.06, .05], 'holz2')
        A.dazu(g, kugel((x, 1.02, T + .66), .075, 14), F('gold'), True)
    SP.segel(g, X0 - .08, X1 + .08, 1.06, -.40, T + .60, T + .08, 7, ('tuerkis', 'creme'), .24, .08, 'gelb')
    dicht(g, [(0, 1.02, T - .02), (0, 1.02, T + .72)], [.075, .06], 'holz2')
    block(g, [((0, 1.02, T + .80), (.17, .17, .20), (0, 0, 0))], 'gold')
    kreuz(g, 0, 1.02, T + .88, .70)
    # Topfpalmen vorn
    for s in (-1, 1):
        topfpalme(g, s * 1.62, -.98, 1.0, 1 + (s > 0))
    blumen(g, [(-1.0, -.88), (-.80, -1.0), (.82, -.95), (1.02, -.86)], 2, 1.0)
    return g


def harfe_aegypt(g, x, y, z, s=1.0):
    """Bogenharfe: Schallkörper unten, Hals im großen Bogen nach oben, Saiten."""
    A.dazu(g, kugel((x, y, z + .16 * s), (.22 * s, .13 * s, .18 * s), 20), F('terra'), True)
    bog = [(x - .05 * s, y, z + .25 * s), (x - .26 * s, y, z + .60 * s), (x - .20 * s, y, z + 1.0 * s), (x + .05 * s, y, z + 1.22 * s), (x + .30 * s, y, z + 1.18 * s)]
    dicht(g, bog, [.08 * s, .07 * s, .06 * s, .05 * s, .04 * s], 'gold')
    A.dazu(g, kugel((x + .32 * s, y, z + 1.18 * s), .06 * s, 12), F('tuerkis'), True)
    for i in range(6):
        k = (i + 1) / 7
        a = Vector((x - .14 * s + .30 * s * k, y, z + .26 * s))
        e = Vector(bog[0]).lerp(Vector(bog[-1]), 0)
        # Saiten vom Schallkörper schräg hoch zum Hals
        t = .15 + .75 * k
        ii = min(3, int(t * 4))
        e = Vector(bog[ii]).lerp(Vector(bog[ii + 1]), t * 4 - ii)
        dicht(g, [a, e], [.012 * s, .012 * s], 'creme', 3)


def trommel(g, x, y, z, r, h, m='tuerkis'):
    A.dazu(g, drehkoerper([(r * .80, 0), (r * 1.06, h * .5), (r, h)], p=(x, y, z)), F(m), True)
    A.dazu(g, kugel((x, y, z + h), (r * .98, r * .98, .05), 28), F('creme'), True)
    for zz, rr in ((.05, .84), (h - .05, 1.0)):
        A.dazu(g, ring((x, y, z + zz), r * rr, .05), F('gold'), True)
    for k in range(6):
        w = k * math.pi / 3
        dicht(g, [(x + r * .82 * math.cos(w), y + r * .82 * math.sin(w), z + .05), (x + r * .99 * math.cos(w + .5), y + r * .99 * math.sin(w + .5), z + h - .05)], [.018, .018], 'seil', 3)


def rassel(g, x, y, z, w=0.0, m='terra'):
    dicht(g, [(x, y, z), (x + .30 * math.sin(w), y, z + .30 * math.cos(w))], [.03, .03], 'holz3')
    c = (x + .40 * math.sin(w), y, z + .40 * math.cos(w))
    A.dazu(g, kugel(c, (.11, .11, .12), 16), F(m), True)
    A.dazu(g, ring(c, .112, .02, (0, w, 0)), F('gold'), True)


def papyrusboot_teil(L=1.45, breit=.46, m='bast'):
    """Papyrusboot entlang X: drei dicke Bündel, Enden hochgebogen und eingerollt, Bindungen aus Seil."""
    g = Gruppe('pboot')
    teile = []
    for dy, k in ((0, 1.0), (-.20, .78), (.20, .78)):
        pts, rr = [], []
        for i in range(15):
            t = -1 + 2 * i / 14
            pts.append((L * t * (1 - .04 * abs(dy) * 5), dy * (1 - abs(t) ** 3 * .8), .18 + .55 * abs(t) ** 3.2 * k))
            rr.append(.20 * k * (1 - abs(t) ** 1.5 * .72))
        teile.append(rohr(pts, rr, 8))
    A.dazu(g, verschmelzen(teile, .02, 6), F(m), True)
    for s in (-1, 1):  # eingerollte Spitzen
        dicht(g, [(s * L * .98, 0, .70), (s * L * 1.04, 0, .92), (s * L * .96, 0, 1.06), (s * L * .86, 0, .98)], [.07, .06, .05, .04], m)
    for i in range(11):  # Bindungen: Seilschlaufen genau um den Rumpf
        t = -.90 + 1.80 * i / 10
        x = L * t
        zc = .18 + .55 * abs(t) ** 3.2 * .9
        rc = .20 * (1 - abs(t) ** 1.5 * .72)
        hb = .20 * (1 - abs(t) ** 3 * .8) + .78 * rc + .015
        hh = rc + .02
        neig = math.atan(3.2 * .55 * abs(t) ** 2.2 / L) * math.copysign(1, t)
        pts = [(x - math.sin(neig) * hh * math.sin(a), hb * math.cos(a), zc + hh * math.sin(a) * math.cos(neig)) for a in (2 * math.pi * k / 16 for k in range(17))]
        A.dazu(g, rohr(pts, [.028] * 17, 4), F('bast2'), True)
    return g


def nilbuehne():
    """Nilbühne: Bühne auf einem Papyrusboot im Wasserbecken, Sonnendach, Harfe, Trommeln, Rasseln, Lampen."""
    g = Gruppe('nil')
    nilwasser(g, 0, .20, 2.25, 1.15, 2, sand=.07)
    papyrus(g, -2.05, .85, 0, 1.25, 7, 1.0, 1)
    papyrus(g, 2.10, .90, 0, 1.10, 6, 1.0, 2)
    papyrus(g, 2.25, -.15, 0, .85, 4, .9, 3)
    for x, y, d in ((-1.55, -.55, .4), (1.40, -.70, 2.0), (-.70, -.92, 4.0), (.40, -.98, 1.0)):
        lotus(g, x, y, .04, 1.0, x < 1.3, d)
    bt = papyrusboot_teil(1.85, .50)
    setze(g, bt, (0, .25, -.02), 1.0)
    zb = .50
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        block(g, [((-1.25 + 2.5 * (i + .5) / 8, .25, zb), (2.5 / 8 * .97, .96, .10), (0, 0, 0)) for i in range(8) if i % 3 == k], m, .02)
    block(g, [((0, -.24, zb - .02), (2.55, .06, .12), (0, 0, 0))], 'tuerkis', .02)
    for i in range(11):
        A.dazu(g, kugel((-1.2 + 2.4 * i / 10, -.28, zb - .02), (.03, .015, .03), 8), F('gold'), True)
    # Sonnendach auf vier Stangen
    for x in (-1.15, 1.15):
        for y in (-.12, .62):
            dicht(g, [(x, y, zb), (x, y, 2.10)], [.06, .05], 'gold' if y < 0 else 'holz2')
    for y in (-.12, .62):
        dicht(g, [(-1.21, y, 2.05), (1.21, y, 2.05)], [.05, .05], 'holz3')
    for i in range(7):
        def f(u, v, i=i):
            x = -1.28 + 2.56 * (i + u) / 7
            return Vector((x, .72 - .96 * v, 2.17 - .14 * v + .04 * math.sin(math.pi * u) - .05 * math.sin(math.pi * v)))
        A.dazu(g, flaeche(f, 8, 10, .05), F('tuerkis' if i % 2 == 0 else 'creme'), True)
    for i in range(14):
        A.dazu(g, kugel((-1.28 + 2.56 * (i + .5) / 14, -.25, 2.01), (.085, .03, .09), 12), F('gold' if i % 2 else 'tuerkis2'), True)
    dicht(g, [(0, .62, 2.07), (0, .62, 2.53)], [.05, .045], 'holz2')
    kreuz(g, 0, .62, 2.45, .70)
    # Instrumente
    harfe_aegypt(g, -.62, .10, zb + .05, 1.10)
    trommel(g, .32, .05, zb + .05, .24, .42, 'tuerkis')
    trommel(g, .80, .38, zb + .05, .21, .62, 'terra')
    for x, w in ((.68, -.5), (.80, .4)):
        rassel(g, x, -.12, zb + .05, w, 'terra' if w < 0 else 'lapis')
    for x in (-.95, .95):
        haengelampe(g, x * .9, -.12, 2.03, 1.58, .95, 12)
    # Lampenpfähle im Wasser
    for s in (-1, 1):
        A.dazu(g, B.klotz((s * 1.75, -.55, .06), (.20, .17, .12), 3 + s), F('sandstein'))
        pfahl_becken(g, s * 1.75, -.55, 1.05, 1.0, 13)
    return g


def feuerkorb(g, x, y, z, s=1.0, watt=20):
    """Eiserner Feuerkorb auf drei Beinen (wie Jona) mit dicker Flamme."""
    for i in range(3):
        w = i * 2 * math.pi / 3 + .4
        dicht(g, [(x + .30 * s * math.cos(w), y + .30 * s * math.sin(w), 0), (x + .20 * s * math.cos(w), y + .20 * s * math.sin(w), z)], [.035 * s, .03 * s], 'eisen')
    for k, zz in enumerate((z, z + .14 * s, z + .28 * s)):
        A.dazu(g, ring((x, y, zz), (.20 + .06 * k) * s, .025 * s), F('eisen'), True)
    for i in range(8):
        w = i * math.pi / 4
        dicht(g, [(x + .20 * s * math.cos(w), y + .20 * s * math.sin(w), z), (x + .32 * s * math.cos(w), y + .32 * s * math.sin(w), z + .30 * s)], [.02 * s] * 2, 'eisen', 4)
    A.dazu(g, kugel((x, y, z + .14 * s), (.22 * s, .22 * s, .10 * s), 16), mat_licht('#ff7a1a', 1.8), True)
    DV.flamme(g, x, y, z + .18 * s, .75 * s, watt)


def schlauch(g, x, y, z, s=1.0, dreh=0.0):
    """Wasserschlauch aus Leder (prall), Hals mit Schnur."""
    c, e = math.cos(dreh), math.sin(dreh)
    A.dazu(g, kugel((x, y, z), (.24 * s, .15 * s, .17 * s), 20, (0, 0, dreh)), F('leder'), True)
    dicht(g, [(x + .22 * s * c, y + .22 * s * e, z + .04 * s), (x + .34 * s * c, y + .34 * s * e, z + .14 * s)], [.07 * s, .05 * s], 'leder')
    A.dazu(g, ring((x + .30 * s * c, y + .30 * s * e, z + .10 * s), .055 * s, .018 * s, (0, -.8, dreh)), F('seil'), True)
    dicht(g, [(x - .18 * s * c, y - .18 * s * e, z + .10 * s), (x, y, z + .20 * s), (x + .20 * s * c, y + .20 * s * e, z + .12 * s)], [.02 * s] * 3, 'gold' if s > .9 else 'seil', 4)


def brunnenlager():
    """Brunnenlager: runde Zisterne (Josefs Brunnen) mit Seil und Eimer, kleines Zelt, Feuerkorb, Wasserschläuche."""
    g = Gruppe('lager')
    cx, cy = .55, .05
    for k in range(2):  # Steinring
        for i in range(14):
            w = 2 * math.pi * (i + .5 * k) / 14
            A.dazu(g, B.klotz((cx + .66 * math.cos(w), cy + .62 * math.sin(w), .13 + .25 * k), (.19, .16, .14), i + 20 * k), F('sandstein' if (i + k) % 2 else 'sandstein2'))
    A.dazu(g, ring((cx, cy, .52), .64, .10, stauch=(1, .94, 1)), F('sandstein3'), True)
    A.dazu(g, kugel((cx, cy, .46), (.55, .51, .02), 28), A.mat('#0e3a70', .4, leucht=.15), True)
    A.dazu(g, kugel((cx - .12, cy + .1, .47), (.20, .05, .01), 12), A.mat('#6ab8f0', .3, leucht=.3), True)
    for s in (-1, 1):
        dicht(g, [(cx + s * .80, cy + .02, 0), (cx + s * .80, cy + .02, 1.55)], [.075, .065], 'holz2')
        A.dazu(g, kugel((cx + s * .80, cy + .02, 1.59), .08, 14), F('gold'), True)
        dicht(g, [(cx + s * .80, cy + .02, 1.0), (cx + s * .62, cy + .02, 1.38)], [.04, .04], 'holz2')
    dicht(g, [(cx - .92, cy + .02, 1.40), (cx + .92, cy + .02, 1.40)], [.05, .05], 'holz3')
    dicht(g, [(cx - .36, cy + .02, 1.40), (cx + .36, cy + .02, 1.40)], [.13, .13], 'holz')
    for i in range(5):
        A.dazu(g, ring((cx - .25 + .10 * i, cy + .02, 1.40), .14, .028, (0, math.pi / 2, 0)), F('seil'), True)
    dicht(g, [(cx + .05, cy - .05, 1.34), (cx + .05, cy - .08, .92)], [.016, .016], 'seil', 3)
    A.dazu(g, drehkoerper([(.13, 0), (.16, .20), (.17, .26)], p=(cx + .05, cy - .08, .62)), F('holz3'), True)
    A.dazu(g, ring((cx + .05, cy - .08, .86), .17, .025), F('dunkel'), True)
    dicht(g, [(cx - .11, cy - .08, .86), (cx + .05, cy - .08, .96), (cx + .21, cy - .08, .86)], [.014] * 3, 'dunkel', 3)
    A.dazu(g, drehkoerper([(.12, 0), (.15, .18), (.16, .24)], p=(cx + .55, cy - .55, .52)), F('holz3'), True)
    A.dazu(g, ring((cx + .55, cy - .55, .74), .16, .025), F('dunkel'), True)
    # Zelt
    SP.zelt_teil(g, -1.10, -.25, .95, .95, 1.95, 'terra', 'creme')
    lampe(g, -1.10, -.28, 1.30, 1.15, 14)
    # Feuerkorb, Schläuche, Schlafrolle
    feuerkorb(g, -.20, -.85, .45, 1.0, 20)
    schlauch(g, 1.55, -.55, .17, 1.0, .5)
    schlauch(g, 1.78, -.20, .16, .85, 2.4)
    dicht(g, [(1.95, .40, 0), (1.95, .40, 1.20)], [.05, .045], 'holz2')
    dicht(g, [(1.95, .40, 1.05), (1.75, .40, 1.15)], [.035, .03], 'holz2')
    schlauch(g, 1.72, .36, .82, .75, 1.6)
    dicht(g, [(1.76, .38, 1.12), (1.72, .36, .96)], [.012, .012], 'seil', 3)
    for k, (x, f) in enumerate(((-.55, 'tuerkis'), (-.15, 'gelb'))):
        A.dazu(g, rohr([(x - .25, -1.35 + .05 * k, .13), (x + .25, -1.30 + .05 * k, .13)], [.13, .13], 8), F(f), True)
        for dx in (-.18, .18):
            A.dazu(g, ring((x + dx, -1.33 + .05 * k, .13), .135, .02, (0, math.pi / 2, 0)), F('leder'), True)
    gras(g, [(-1.95, -.45), (2.05, -.75), (.95, .80), (-.35, .65)], 3)
    return g


def traumzelt():
    """Traumdeuter-Zelt: rundes Zelt in Nachtblau mit goldenen Sternen und Mond, Kissen, Pult mit Schriftrolle, Öllampen."""
    g = Gruppe('traum')
    R, rx, ry, zw = 1.28, 1.0, .82, 1.25
    A.dazu(g, _netz('boden', [(R * rx * math.cos(a * .2), R * ry * math.sin(a * .2), .02) for a in range(32)], [tuple(range(32))]), F('sand'))
    DV.kegelbahnen(g, 0, 0, lambda v: (R * (1 + .02 * v), zw * v), 16, ('nachtblau', 'nachtblau2'), rx, ry, luecke=(11, 12), durchhang=.03)
    DV.kegelbahnen(g, 0, 0, lambda v: (R * 1.03, .05 + .16 * v), 16, ('gold',), rx, ry, luecke=(11, 12), durchhang=0, nv=2)
    DV.kegelbahnen(g, 0, 0, lambda v: (R * .93, zw * v * .98), 16, ('lapis2',), rx, ry, luecke=tuple(range(9, 16)), durchhang=0)
    A.dazu(g, A.platte(bogen(0, .02, 1.3, 1.22), .55, .04, 0), A.mat('#ffb54a', .5, leucht=.55), 0)
    lichtpunkt(g, (0, -.25, .95), 60, '#ffb040', .25)
    haengelampe(g, 0, .05, zw + .1, .90, 1.0, 10)
    for i in range(16):  # Sterne auf der Wand
        if i in (11, 12):
            continue
        w = 2 * math.pi * (i + .5) / 16
        for k, (z, r) in enumerate(((.58, .11), (.98, .08))):
            ww = w + (.12 if k else -.10)
            stern_flach(g, (R * 1.04 * rx * math.cos(ww), R * 1.04 * ry * math.sin(ww), z + .05 * (i % 2)), r, (0, 0, ww + math.pi / 2), 'gold', .03)
    for q in (-1, 1):  # Vorhänge zurückgebunden
        dicht(g, [(q * .32, -R * ry * .98, zw), (q * .44, -R * ry * 1.02, .80), (q * .40, -R * ry * 1.0, .05)], [.09, .13, .17], 'lapis')
        A.dazu(g, ring((q * .44, -R * ry * 1.02, .80), .13, .03, (math.pi / 2, 0, 0)), F('gold'), True)
    # Dach
    prof = lambda v: (R * 1.16 * (1 - v) ** 1.15 + .04, zw - .06 + 1.30 * v)
    DV.kegelbahnen(g, 0, 0, prof, 12, ('nachtblau', 'lapis2'), rx, ry, durchhang=.06, nv=12)
    DV.zacken(g, 0, 0, R * 1.17, zw - .02, 24, ('gold', 'gold2'), rx, ry, .13)
    for i in range(12):  # Dachsterne
        w = 2 * math.pi * (i + .5) / 12
        for v, r in ((.22, .10), (.50, .075)):
            rr, z = prof(v)
            n = math.atan2(1.30, R * 1.16 * 1.15)
            stern_flach(g, (rr * 1.04 * rx * math.cos(w), rr * 1.04 * ry * math.sin(w), z + .03), r, (-(math.pi / 2 - n) * .85, 0, w + math.pi / 2), 'gold' if (i + int(v * 10)) % 2 else 'mond', .03)
    rr, z = prof(.30)
    platte_setzen(g, mond_umriss(.22), (0, -rr * 1.05 * ry, z + .05), (-.70, 0, 0), .05, 'mond', .02)
    dicht(g, [(0, 0, zw + 1.15), (0, 0, zw + 1.45)], [.05, .045], 'holz2')
    A.dazu(g, kugel((0, 0, zw + 1.25), (.10, .10, .08), 16), F('gold'), True)
    kreuz(g, 0, 0, zw + 1.40, .62)
    # Vorplatz: Teppich, Kissen, Pult mit Schriftrolle, Öllampen
    yv = -R * ry - .55
    block(g, [((0, yv + .1, .015), (1.30, .95, .03), (0, 0, 0))], 'lapis', .01)
    block(g, [((q * .60, yv + .1, .02), (.06, .95, .03), (0, 0, 0)) for q in (-1, 1)], 'gold', .01)
    for x, y, f in ((-.40, yv - .10, 'rot'), (.40, yv - .12, 'gelb'), (0, yv + .30, 'tuerkis')):
        SP.kissen(g, x, y, .03, f, 1.2, .2 * x)
    px, py = -1.30, yv + .10
    A.dazu(g, drehkoerper([(.20, 0), (.12, .08), (.08, .22), (.07, .62), (.13, .78)], p=(px, py, 0)), F('holz2'), True)
    r = Matrix.Rotation(math.radians(38), 3, 'X')
    P = lambda x, y, z: Vector((px, py - .02, .92)) + r @ Vector((x, y, z))
    block(g, [(P(0, 0, 0), (.72, .48, .07), r)], 'holz3', .03)
    A.dazu(g, flaeche(lambda u, v: P(-.26 + .52 * u, -.19 + .38 * v, .055 + .02 * math.sin(math.pi * u)), 10, 4, .02), F('creme'), True)
    for x in (-.29, .29):
        A.dazu(g, rohr([P(x, -.23, .08), P(x, .23, .08)], [.055, .055], 8), F('creme'), True)
    for i in range(4):
        dicht(g, [P(-.20, -.12 + .08 * i, .075), P(.18 - .05 * (i % 2), -.12 + .08 * i, .075)], [.010, .010], 'holz2', 3)
    for s, x in ((-1, -1.80), (1, 1.45)):
        dicht(g, [(x, yv + .35, 0), (x, yv + .35, .95)], [.06, .05], 'holz2')
        A.dazu(g, drehkoerper([(.05, 0), (.16, .05), (.18, .08)], p=(x, yv + .35, .95)), F('bronze'), True)
        oellampe(g, x - .05, yv + .35, 1.02, 1.0, 10)
    block(g, [((1.30, yv - .05, .16), (.55, .40, .05), (0, 0, 0))], 'holz3', .02)
    for x in (1.10, 1.50):
        block(g, [((x, yv - .05, .07), (.06, .30, .14), (0, 0, 0))], 'holz2', .01)
    oellampe(g, 1.22, yv - .05, .19, .9, 8)
    stern_flach(g, (1.45, yv - .05, .30), .09, (0, 0, 0), 'gold', .03)
    return g


def baeckerei():
    """Pharaos Bäckerei: Lehm-Kuppelofen mit Glut, Theke voller Brote, drei Brotkörbe übereinander (Traum des Bäckers), Krüge, Sonnensegel."""
    g = Gruppe('baeckerei')
    block(g, [((0, .10, .04), (3.4, 1.9, .08), (0, 0, 0))], 'sandstein', .03)
    # Kuppelofen
    ox, oy = -1.10, .35
    A.dazu(g, drehkoerper([(.82, 0), (.86, .35), (.72, .85), (.40, 1.22), (.14, 1.36), (.0, 1.38)], p=(ox, oy, 0)), F('lehm'), True)
    A.dazu(g, ring((ox, oy, .45), .85, .04), F('terra'), True)
    A.dazu(g, ring((ox, oy, .55), .83, .03), F('tuerkis'), True)
    dicht(g, [(ox + .1, oy + .2, 1.25), (ox + .12, oy + .2, 1.55)], [.09, .08], 'lehm2')
    A.dazu(g, A.platte(bogen(ox, .05, .66, .58), oy - .86, .26, .04), F('lehm2'), True)
    A.dazu(g, A.platte(bogen(ox, .08, .48, .46), oy - .90, .06, .01), mat_licht('#ff7a1a', 1.6), 0)
    A.dazu(g, A.platte(bogen(ox, .08, .28, .28), oy - .91, .02, .01), mat_licht('#ffd040', 2.0), 0)
    lichtpunkt(g, (ox, oy - 1.2, .35), 30, '#ff8a2a', .2)
    # Brotschieber und Holz
    dicht(g, [(ox - .70, oy - .80, .02), (ox - .52, oy - .66, 1.15)], [.03, .03], 'holz3')
    block(g, [((ox - .73, oy - .82, .16), (.30, .04, .36), (0, math.radians(-8), math.radians(-30)))], 'holz3', .03)
    for i, (x, z) in enumerate(((-.25, .10), (.0, .10), (.25, .10), (-.12, .28), (.13, .28))):
        dicht(g, [(ox + .55 + x, oy - .95, z), (ox + .55 + x, oy - .45, z)], [.09, .09], 'holz' if i % 2 else 'holz2')
        A.dazu(g, kugel((ox + .55 + x, oy - .96, z), (.075, .02, .075), 12), F('creme'), True)
    # Theke mit Broten
    tx, ty = .55, -.42
    block(g, [((tx, ty, .46), (1.85, .55, .84), (0, 0, 0))], 'lehm', .06)
    block(g, [((tx, ty - .28, .50), (1.70, .05, .12), (0, 0, 0))], 'tuerkis', .02)
    for i in range(8):
        A.dazu(g, kugel((tx - .78 + 1.56 * i / 7, ty - .31, .50), (.03, .015, .03), 8), F('gold'), True)
    block(g, [((tx, ty, .92), (2.0, .66, .10), (0, 0, 0))], 'holz3', .03)
    for i, (x, y) in enumerate(((-.70, -.02), (-.35, .05), (0, -.05), (.35, .04), (.70, -.03))):
        SP.laib(g, (tx + x, ty + y, .97), .48, (0, 0, i * 1.2), 'brot' if i % 2 else 'brot2')
    for x in (-.52, .18, .55):
        A.dazu(g, kugel((tx + x, ty + .18, .99), (.18, .15, .03), 20), F('brot'), True)
    # Sonnensegel
    for s in (-1, 1):
        dicht(g, [(tx + s * 1.05, -.88, 0), (tx + s * 1.05, -.88, 2.0)], [.07, .06], 'holz2')
        dicht(g, [(tx + s * 1.05, .45, 0), (tx + s * 1.05, .45, 2.35)], [.07, .06], 'holz2')
        A.dazu(g, kugel((tx + s * 1.05, -.88, 2.04), .075, 14), F('gold'), True)
    SP.segel(g, tx - 1.20, tx + 1.20, .52, -.95, 2.36, 1.98, 6, ('tuerkis', 'creme'), .24, .08, 'gelb')
    dicht(g, [(tx, .48, 2.25), (tx, .48, 2.55)], [.06, .05], 'holz2')
    kreuz(g, tx, .48, 2.50, .64)
    for x in (-.45, .55):
        haengelampe(g, tx + x, -.92, 2.0, 1.55, 1.05, 14)
    # drei Brotkörbe übereinander auf einem Hocker
    kx, ky = 1.82, -.72
    block(g, [((kx, ky, .15), (.66, .66, .30), (0, 0, 0))], 'holz2', .04)
    block(g, [((kx, ky, .31), (.74, .74, .06), (0, 0, 0))], 'holz3', .02)
    for k in range(3):
        SP.brote_im_korb(g, (kx, ky, .34 + .37 * k), .76 - .05 * k, .4 * k, 4 + (k == 2), 0, 3 + k)
    # Krüge
    SP.krug(g, 1.95, .30, 0, 1.45, 'ton', 'tuerkis')
    SP.krug(g, -.25, -.75, 0, 1.1, 'tuerkis', 'gold')
    return g


def kornkreis():
    """Kornspeicher-Kreis: drei runde Lehm-Kornspeicher mit Leiter, Kornsäcke, Kornhaufen, Sitzkreis mit Feuerschale davor."""
    g = Gruppe('kornkreis')
    kornspeicher(g, -1.38, .50, .90, band='terra')
    kornspeicher(g, 1.40, .55, .86, band='lapis')
    kornspeicher(g, 0, .78, 1.15, band='terra', kreuz_an=True)
    w = -math.pi / 2 - .35
    hatch = Vector((.50 * 1.15 * math.cos(w), .78 + .50 * 1.15 * math.sin(w), 1.30 * 1.15))
    leiter(g, (hatch.x - .45, hatch.y - .62, 0), (hatch.x - .05, hatch.y - .10, hatch.z - .10), .34, 7)
    # Säcke und Kornhaufen
    for (x, y, s, d) in ((.80, -.05, .62, .3), (1.20, -.18, .55, -.4), (2.0, .05, .60, .2)):
        setze(g, sack_teil('sack', 'tuerkis' if x < 1 else 'terra', aehren=x < 1.5), (x, y, 0), s, (0, 0, d))
    setze(g, sack_liegend('sack2', 'lapis'), (-.85, -.10, 0), .62, (0, 0, .3))
    koerner(g, -1.70, -.25, 0, .42, 26, 3, .30)
    block(g, [((-1.38, -.38, .04), (.30, .18, .06), (0, 0, .4))], 'holz3', .02)
    dicht(g, [(-1.25, -.32, .06), (-1.0, -.12, .22)], [.025, .025], 'holz2')
    # Sitzkreis
    cx, cy = 0, -.88
    for i in range(7):
        a = math.radians(-90 + i * 360 / 7 + 26)
        x, y = cx + 1.25 * math.cos(a), cy + .52 * math.sin(a)
        A.dazu(g, kugel((x, y, .025), (.36, .30, .02), 20, (0, 0, a)), F(('lapis', 'terra', 'tuerkis', 'gelb', 'rot', 'tuerkis', 'lapis')[i]), True)
        SP.kissen(g, x, y, .03, ('rot', 'gelb', 'blau', 'kissen', 'tuerkis', 'gelb', 'rot')[i], 1.0, a)
    A.dazu(g, drehkoerper([(.30, 0), (.24, .08), (.12, .18), (.12, .30)], p=(cx, cy, 0)), F('sandstein3'), True)
    feuerbecken(g, cx, cy, .30, .85, 16)
    for s in (-1, 1):
        SP.pfahl_lampe(g, s * 2.0, -.55, 1.30, 1.05, 13)
    gras(g, [(-2.1, .30), (2.15, .95), (-.80, .55)], 5)
    return g


# ---------- Fahrzeug ----------
def rad(g, x, y, z, r=.46, m='holz2'):
    A.dazu(g, ring((x, y, z), r, .065, (math.pi / 2, 0, 0)), F(m), True)
    A.dazu(g, ring((x, y - .02, z), r - .07, .02, (math.pi / 2, 0, 0)), F('gold'), True)
    A.dazu(g, kugel((x, y - .04, z), (.10, .07, .10), 16), F('gold'), True)
    for k in range(6):
        w = k * math.pi / 3
        dicht(g, [(x, y, z), (x + (r - .04) * math.cos(w), y, z + (r - .04) * math.sin(w))], [.035, .028], 'holz3', 4)


def karren():
    """Ochsenkarren mit Kornsäcken: zweirädriger Wagen hinten, Ochse vorn mit Joch, schaut nach rechts (+X)."""
    g = Gruppe('karren')
    cx = -.72
    block(g, [((cx, 0, .72), (1.55, 1.0, .10), (0, 0, 0))], 'holz3', .03)
    for s in (-1, 1):
        block(g, [((cx, s * .48, .90), (1.55, .07, .28), (0, 0, 0))], 'holz', .02)
        block(g, [((cx, s * .52, .90), (1.40, .02, .07), (0, 0, 0))], 'tuerkis', .01)
    block(g, [((cx + s * .76, 0, .90), (.07, 1.0, .28), (0, 0, 0)) for s in (-1, 1)], 'holz2', .02)
    for s in (-1, 1):
        rad(g, cx, s * .60, .48, .48)
    dicht(g, [(cx, -.62, .48), (cx, .62, .48)], [.05, .05], 'dunkel')
    for (x, y, z, s, d, k) in ((-1.15, .18, .74, .52, .3, 0), (-.72, -.12, .74, .55, -.2, 1), (-.30, .20, .74, .50, .5, 0)):
        setze(g, sack_teil('sack' if k == 0 else 'sack2', 'tuerkis' if k else 'terra', aehren=(k == 1)), (x, y, z), s, (0, 0, d))
    setze(g, sack_liegend('sack', 'lapis'), (-.80, .05, 1.10), .50, (0, 0, 1.4))
    SP.krug(g, -1.30, -.25, .76, .85, 'ton', 'tuerkis')
    ox = kuh_teil(True, False, 'kuh', 'kuhweiss', 'froh')
    so, xo = .92, 1.25
    setze(g, ox, (xo, 0, 0), so, (0, 0, math.radians(90)))
    xj = xo + .80 * so  # Joch am Hals
    zj = 1.22 * so
    block(g, [((xj, 0, zj), (.16, 1.30, .13), (0, 0, 0))], 'holz2', .03)
    for s in (-1, 1):
        A.dazu(g, kugel((xj, s * .66, zj), .08, 12), F('gold'), True)
        dicht(g, [(cx + .74, s * .50, .80), (xj - .5, s * .62, zj - .25), (xj + .02, s * .64, zj - .02)], [.05, .045, .04], 'holz2')
        dicht(g, [(xj, s * .40, zj), (xj + .05, s * .30, zj - .45), (xj + .04, 0, zj - .62)], [.03, .03, .03], 'holz3')
    for i in range(3):
        A.dazu(g, kugel((xj + .14, -.16 + .16 * i, zj - .60), (.045, .045, .055), 10), F('gold' if i != 1 else 'tuerkis'), True)
    return g


# ---------- Deko ----------
def palme_deko():
    g = Gruppe('palme')
    palme(g, 0, 0, 1.0, 1)
    gras(g, [(-.35, -.15), (.40, .10)], 1, .26)
    return g


def palmen_deko():
    g = Gruppe('palmen')
    palme(g, -.40, .15, 1.0, 2, -.08)
    palme(g, .48, -.05, .78, 5, .10)
    gras(g, [(-.75, -.20), (.05, -.30), (.85, -.25)], 2, .28)
    return g


def papyrus_deko():
    g = Gruppe('papyrus')
    nilwasser(g, .05, .05, 1.20, .55, 3, sand=.10)
    papyrus(g, -.30, .18, 0, 1.30, 8, 1.0, 4, .30)
    papyrus(g, .50, .28, 0, .95, 5, .9, 6)
    lotus(g, .62, -.22, .04, .9, True, 1.0)
    lotus(g, -.78, -.18, .04, .7, False, 3.0)
    return g


def pyramide_teil(g, x, y, R, H, n=7, saat=0):
    """Pyramide aus waagrechten Steinbändern im Wechsel, goldene Spitze."""
    for k in range(n):
        z0, z1 = H * k / (n + 1), H * (k + 1) / (n + 1)
        ob = drehkoerper([(R * (1 - z0 / H), z0), (R * (1 - z1 / H), z1)], seg=4, p=(x, y, 0))
        b = ob.modifiers.new('b', 'BEVEL')
        b.width, b.segments = .02, 2
        A.dazu(g, ob, F('sandstein' if k % 2 == 0 else 'sandstein3'), False)
    z0 = H * n / (n + 1)
    ob = drehkoerper([(R * (1 - z0 / H), z0), (.001, H)], seg=4, p=(x, y, 0))
    A.dazu(g, ob, glanz('gold', .3), False)


def pyramide():
    g = Gruppe('pyramide')
    A.dazu(g, kugel((0, 0, -.30), (2.1, 1.7, .42), 40), F('sand'), True)
    pyr = Gruppe('pyr')
    pyramide_teil(pyr, 0, 0, 1.25, 1.55, 7)
    setze(g, pyr, (0, .10, .05), 1.0, (0, 0, math.radians(45)))
    pyr2 = Gruppe('pyr2')
    pyramide_teil(pyr2, 0, 0, .62, .78, 4)
    setze(g, pyr2, (1.20, -.45, .02), 1.0, (0, 0, math.radians(45)))
    for i, (x, y, r) in enumerate(((-1.30, -.55, .20), (-1.0, -.75, .14), (.55, -.95, .16))):
        A.dazu(g, B.klotz((x, y, r * .4), (r * 1.2, r, r * .8), i + 3), F('sandstein2'))
    gras(g, [(-1.55, -.25), (1.75, -.05)], 4, .26)
    return g


def kamel():
    """Kamel mit Händlerbündeln: Teppichrollen, Stoffballen, Krug."""
    g = BB.kamel(False, False)
    for q in (-1, 1):
        f = 'lapis' if q < 0 else 'rot'
        A.dazu(g, rohr([(q * .58, -.36, 1.05), (q * .58, .66, 1.05)], [.135, .135], 10), F(f), True)
        for y in (-.22, -.10, .40, .52):
            A.dazu(g, ring((q * .58, y, 1.05), .137, .022, (math.pi / 2, 0, 0)), F('gold'), True)
        for e in (-.37, .67):
            A.dazu(g, kugel((q * .58, e, 1.05), (.12, .015, .12), 16), F('creme'), True)
            for k in range(8):
                w = 2 * math.pi * k / 8
                dicht(g, [(q * .58 + .10 * math.cos(w), e, 1.05 + .10 * math.sin(w)), (q * .58 + .12 * math.cos(w), e + math.copysign(.08, e), 1.05 + .12 * math.sin(w) - .03)], [.012, .008], 'creme', 3)
        dicht(g, [(q * .58, .15, 1.18), (q * .45, .15, 1.62)], [.025, .025], 'seil', 3)
    for (x, y, z, r, m) in ((0, .40, 2.06, (.30, .24, .18), 'gelb'), (.04, .02, 2.04, (.22, .18, .15), 'tuerkis')):
        A.dazu(g, kugel((x, y, z), r, 24), F(m), True)
        A.dazu(g, ring((x, y, z), r[0] * 1.0, .022, (0, math.pi / 2, 0), (1, r[1] / r[0] * 1.05, r[2] / r[0] * 1.05)), F('seil'), True)
        for k in range(4):
            w = 2 * math.pi * k / 4 + .4
            A.dazu(g, kugel((x + .06 * math.cos(w), y + .05 * math.sin(w), z + r[2] + .04), (.06, .04, .07), 10, (-math.sin(w) * .6, math.cos(w) * .6, 0)), F(m), True)
    SP.krug(g, .58, .62, 1.30, .8, 'ton', 'tuerkis')
    return g


def kuh_fett():
    return kuh_teil(True, False, 'kuh', 'kuhweiss', 'froh')


def kuh_mager():
    return kuh_teil(False, False, 'kuhmager', None, 'traurig', kopf_tief=.30, horn=True)


def saecke():
    g = Gruppe('saecke')
    for i, (x, y, d) in enumerate(((-.72, .30, math.pi + .25), (.72, .30, -.25), (.0, -.35, math.pi - .15))):
        setze(g, sack_liegend('sack' if i % 2 else 'sack2', ('terra', 'tuerkis', 'lapis')[i]), (x, y, 0), .92, (0, 0, d))
    setze(g, sack_liegend('sack', 'tuerkis'), (.05, .32, .52), .90, (0, 0, .12))
    setze(g, sack_teil('sack2', 'terra', aehren=True), (1.42, -.45, 0), .70, (0, 0, .3))
    koerner(g, -1.25, -.62, 0, .30, 18, 2, .14)
    A.dazu(g, drehkoerper([(.10, 0), (.16, .08), (.17, .12)], p=(-.85, -.80, 0)), F('holz3'), True)
    dicht(g, [(-.70, -.78, .08), (-.48, -.76, .14)], [.03, .025], 'holz2')
    return g


def amphore(g, x, y, s=1.0, m='terra', band='tuerkis', henkel=2):
    A.dazu(g, drehkoerper([(.08 * s, 0), (.20 * s, .12 * s), (.26 * s, .36 * s), (.20 * s, .62 * s), (.09 * s, .74 * s), (.08 * s, .86 * s), (.12 * s, .92 * s)], p=(x, y, 0)), F(m), True)
    A.dazu(g, ring((x, y, .92 * s), .11 * s, .025 * s), F(m), True)
    A.dazu(g, drehkoerper([(.258 * s, .40 * s), (.262 * s, .44 * s), (.25 * s, .48 * s)], p=(x, y, 0), zu=False), F(band), True)
    for i in range(12):
        w = 2 * math.pi * i / 12
        A.dazu(g, kugel((x + .262 * s * math.cos(w), y + .262 * s * math.sin(w), .30 * s), (.022 * s,) * 3, 8), F('gold'), True)
    for q in ((-1, 1) if henkel == 2 else (1,)):
        dicht(g, [(x + q * .09 * s, y, .80 * s), (x + q * .22 * s, y, .78 * s), (x + q * .20 * s, y, .60 * s)], [.025 * s] * 3, m)


def kruege():
    g = Gruppe('kruege')
    amphore(g, -.32, .12, 1.75, 'terra', 'tuerkis')
    amphore(g, .38, .18, 1.40, 'tuerkis', 'gold')
    amphore(g, .02, -.30, 1.05, 'sandstein3', 'lapis', 1)
    return g


def nil_deko():
    g = Gruppe('nil')
    nilwasser(g, 0, 0, 1.75, .78, 5, sand=.08)
    for x, y, d, b in ((-.85, -.10, .3, True), (-.25, .20, 2.2, False), (.40, -.18, 4.1, True), (1.05, .15, 1.3, False), (.0, -.42, 5.0, True)):
        lotus(g, x, y, .04, .95, b, d)
    papyrus(g, 1.65, .55, 0, .80, 5, .85, 7)
    papyrus(g, -1.62, .50, 0, .65, 4, .8, 8)
    return g


def josef_deko():
    return josef_figur({1: ((.42, -.02, 1.00), (.40, -.06, 1.40)), -1: ((-.36, -.06, .66), (-.30, -.18, .52))}, 0)


def schreiber():
    """Ägyptischer Schreiber: Perücke, weißer Schurz, Kragen, Schreibtafel mit Strichen und Binsenstift."""
    arme = {1: ((.36, -.16, .70), (.18, -.36, .80)), -1: ((-.38, -.14, .80), (-.12, -.40, .95))}
    g = figur('leinen', 'bob', 'mittel', arme, 0, mund='lachen', haarfarbe='perucke', schuhe='gold')
    for k, (z, r, m) in enumerate(((.95, .17, 'gold'), (.92, .21, 'tuerkis'), (.89, .245, 'gold'), (.86, .275, 'lapis'))):
        A.dazu(g, ring((0, -.005, z), r, .03, (0, 0, 0), (1, .82, 1)), F(m), True)
    A.dazu(g, drehkoerper([(.315, .38), (.322, .46), (.30, .50)], stauch=(1, .80), zu=False), F('gold'), True)
    # Tafel schräg vor dem Bauch
    r = Matrix.Rotation(math.radians(55), 3, 'X') @ Matrix.Rotation(math.radians(-10), 3, 'Z')
    c = Vector((.03, -.42, .86))
    block(g, [(c, (.46, .32, .04), r)], 'holz3', .02)
    P = lambda x, y: c + r @ Vector((x, y, .024))
    for i in range(4):
        dicht(g, [P(-.16, -.10 + .065 * i), P(.12 - .05 * (i % 2), -.10 + .065 * i)], [.010, .010], 'dunkel', 3)
    for k, m in enumerate(('rot', 'dunkel')):
        A.dazu(g, kugel(tuple(P(-.15 + .07 * k, .12)), (.025, .025, .012), 10), F(m), True)
    dicht(g, [(-.14, -.42, .92), (-.04, -.52, 1.12)], [.014, .01], 'gold', 3)
    return g


def kohlebecken():
    """Feuerbecken am Pfahl: schlanker Holzpfahl mit Goldringen, Bronzeschale mit Glut und Flamme."""
    g = Gruppe('kohlebecken')
    dicht(g, [(0, 0, 0), (.012, 0, .60), (0, 0, 1.12)], [.11, .09, .085], 'holz2')
    for z in (.30, .80, 1.0):
        A.dazu(g, ring((0, 0, z), .095, .025), F('gold'), True)
    A.dazu(g, drehkoerper([(.06, 0), (.17, .05), (.20, .10)], p=(0, 0, 1.08)), F('bronze'), True)
    feuerbecken(g, 0, 0, 1.15, .78, 16)
    PUNKTE['flamme'] = (0, 0, 1.55)
    for i, (x, y, r) in enumerate(((-.19, -.08, .18), (.18, -.06, .15), (0, .14, .14))):
        A.dazu(g, B.klotz((x, y, r * .5), (r * 1.1, r, r * .8), i + 5), F('sandstein'))
    blumen(g, [(-.36, -.16), (.34, -.20)], 3, .9)
    return g


# ---------- UI, Truhe, Minispiele ----------
def aehren_buendel(n=3, band='rot', duerr=False, spreiz=.34, lang=1.0, dick=1.0, stiel=.80):
    """Bündel aus n Ähren, unten zusammengebunden (Währung, Minispiel)."""
    g = Gruppe('buendel')
    for i in range(n):
        a = (i - (n - 1) / 2) * spreiz
        y = .03 * ((i % 2) * 2 - 1) if n > 3 else (.04 if i == 1 else -.02)
        if duerr:
            ae = aehre_teil(.75 * lang, 'duerr', 'duerr2', duerr=True, grannen=False, biegen=(-.55 if i % 2 else .45) + a * .4, stiel=stiel, blatt=True, dick=dick)
        else:
            ae = aehre_teil(1.0 * lang, 'aehre' if i % 2 == 0 else 'aehre2', 'halm', grannen=True, stiel=stiel, blatt=(i == 0 or i == n - 1), dick=dick)
        setze(g, ae, (math.sin(a) * .12, y, 0), 1.0, (0, a, 0))
    if band:
        zb = stiel * .32
        k = max(1.0, dick * .9)
        A.dazu(g, ring((0, 0, zb), (.075 + .012 * n) * k, .035 * k, (.15, 0, 0)), F(band), True)
        for q in (-1, 1):
            dicht(g, [(0, -.08 * k, zb), (q * .14 * k, -.14 * k, zb + .04 * k), (q * .20 * k, -.12 * k, zb - .08 * k), (q * .10 * k, -.10 * k, zb - .04 * k)], [.03 * k, .04 * k, .03 * k, .02 * k], band)
            dicht(g, [(q * .04 * k, -.10 * k, zb - .02 * k), (q * .10 * k, -.14 * k, zb - .20 * k)], [.025 * k, .02 * k], band)
        A.dazu(g, kugel((0, -.10 * k, zb), (.05 * k, .04 * k, .05 * k), 12), F(band), True)
    return g


def waehrung():
    return aehren_buendel(3, 'rot', spreiz=.42, dick=1.45, stiel=.50)


def garbe():
    g = Gruppe('g')
    setze(g, garbe_teil(9, True, 'rot'), (0, 0, 0), 1.0)
    return g


def kornsack():
    g = Gruppe('k')
    setze(g, sack_teil('sack', 'tuerkis', aehren=True), (0, 0, 0), 1.0)
    return g


def mantel_staender():
    """Josefs bunter Mantel auf einem Ständer (Fortschritt bis zur Truhe)."""
    g = Gruppe('stand')
    A.dazu(g, drehkoerper([(.42, 0), (.40, .06), (.22, .12), (.12, .16)]), F('holz2'), True)
    A.dazu(g, ring((0, 0, .06), .41, .03), F('gold'), True)
    dicht(g, [(0, 0, .1), (0, 0, 1.78)], [.06, .05], 'holz3')
    dicht(g, [(-.62, 0, 1.70), (.62, 0, 1.70)], [.045, .045], 'holz3')
    for s in (-1, 1):
        A.dazu(g, kugel((s * .64, 0, 1.70), .07, 14), F('gold'), True)
    A.dazu(g, kugel((0, 0, 1.84), .08, 14), F('gold'), True)
    n = 8
    for i in range(n):  # Mantel vorn: Streifen von den Schultern trapezförmig nach unten
        def f(u, v, i=i):
            k = (i + u) / n
            breit = .58 + .22 * v
            x = (k - .5) * 2 * breit
            return Vector((x, -.06 - .10 * math.sin(math.pi * k) * (1 - .4 * v) - .02 * math.sin(v * 7 + k * 5), 1.66 - 1.42 * v - .05 * math.sin(math.pi * k) * (1 - v)))
        A.dazu(g, flaeche(f, 4, 14, .05), F(MANTEL[i % 4]), True)
    for s in (-1, 1):  # Ärmel hängen seitlich
        for k, m in enumerate(('blau' if s < 0 else 'gelb', 'gruen' if s < 0 else 'rot')):
            a = Vector((s * (.56 + .10 * k), -.10, 1.62 - .34 * k))
            e = Vector((s * (.66 + .06 * k), -.12, 1.30 - .34 * k))
            A.dazu(g, rohr([a, e], [.12, .115], 8), F(m), True)
        A.dazu(g, ring((s * .72, -.12, .94), .11, .03, (0, s * .2, 0)), F('gold'), True)
    dicht(g, [(-.24, -.16, 1.66), (0, -.22, 1.70), (.24, -.16, 1.66)], [.05, .05, .05], 'gold')  # Kragen
    dicht(g, [(-.78, -.07 - .02, .25), (0, -.10, .22), (.78, -.07 - .02, .25)], [.03, .03, .03], 'gold')  # Saum
    A.dazu(g, kugel((0, -.20, 1.05), (.08, .04, .06), 12), F('tuerkis'), True)
    return g


def truhe(auf=False):
    """Ägyptische Truhe in Türkis und Gold mit Lotus-Ornament (keine Schrift); offen voller Gold, Korn und Schmuck."""
    g = Gruppe('truhe')
    block(g, [((0, 0, .44), (1.5, .92, .66), (0, 0, 0))], 'tuerkis', .05)
    block(g, [((x, 0, .45), (.15, 1.0, .72), (0, 0, 0)) for x in (-.70, .70)] + [((0, 0, .14), (1.62, 1.0, .10), (0, 0, 0)), ((0, -.02, .76), (1.62, 1.0, .10), (0, 0, 0))], glanz('gold', .3), .035)
    for x in (-.66, .66):  # Füße
        for y in (-.38, .38):
            A.dazu(g, drehkoerper([(.08, 0), (.11, .04), (.08, .10)], p=(x, y, 0)), F('gold2'), True)
    block(g, [((0, -.47, .44), (1.0, .03, .40), (0, 0, 0))], 'lapis', .015)
    for i in range(7):  # Lotusfries: Blütenblätter im Wechsel
        x = -.42 + .84 * i / 6
        A.dazu(g, kugel((x, -.495, .44), (.045, .02, .13), 12), F('gold' if i % 2 else 'tuerkis'), True)
        A.dazu(g, kugel((x, -.50, .29), (.03, .015, .03), 8), F('gold'), True)
    for i in range(11):
        A.dazu(g, kugel((-.50 + i * .10, -.49, .66), (.022, .012, .022), 8), F('gold'), True)
    for x in (-.70, .70):
        for z in (.30, .58):
            A.dazu(g, kugel((x, -.51, z), .045, 10), F('gold2'), True)
    for s in (-1, 1):
        A.dazu(g, ring((s * .79, 0, .52), .10, .025, (0, math.pi / 2, 0)), F('gold'), True)
    if not auf:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), -.48 * math.cos(math.pi * u), .80 + .36 * math.sin(math.pi * u))), 30, 4, .07), F('tuerkis'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, -.50 * math.cos(math.pi * i / 14), .80 + .39 * math.sin(math.pi * i / 14)) for i in range(15)], [.065] * 15, glanz('gold', .3))
        for x in (-.72, .72):
            A.dazu(g, kugel((x, 0, .80), (.05, .46, .36)), F('tuerkis2'), True)
        for x in (-.36, .36):
            stern_flach(g, (x, -.40, 1.02), .09, (-.85, 0, 0), 'gold', .03)
    else:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), .48 + .30 * math.sin(math.pi * u), .86 + .78 * u)), 30, 4, .07), F('tuerkis'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, .44 + .27 * math.sin(math.pi * i / 14), .84 + .80 * i / 14) for i in range(15)], [.065] * 15, glanz('gold', .3))
        A.dazu(g, kugel((0, 0, .82), (.68, .40, .16)), A.mat('#ffc23a', .35, leucht=.75), True)
        for (x, y, rx) in ((-.32, -.06, .30), (.05, .10, .26), (-.50, .14, .18)):  # Goldhaufen
            A.dazu(g, kugel((x, y, .90), (rx, rx * .75, .12), 20), glanz('gold', .25), True)
        q = random.Random(5)
        koerner(g, .30, .08, .86, .34, 22, 4, .20)
        for i in range(16):  # Goldmünzen
            x, y = q.uniform(-.58, .05), q.uniform(-.28, .26)
            A.dazu(g, drehkoerper([(.075, 0), (.075, .022)], p=(x, y, .94 + q.uniform(0, .07))), glanz('gold', .25), True)
        for i in range(22):  # Kette hängt vorn über den Rand
            t = i / 21
            p = (-.55 + .75 * t, -.47 - .04 * math.sin(math.pi * t), .80 - .22 * math.sin(math.pi * t) + .12)
            A.dazu(g, kugel(p, .035, 10), F(('gold', 'tuerkis', 'gold', 'lapis')[i % 4]), True)
        for x, m in ((-.25, 'gold'), (.05, 'tuerkis')):
            A.dazu(g, ring((x, .05, 1.08), .10, .03, (.6, .3, 0)), F(m), True)
        for i, (x, y, m) in enumerate(((-.40, .10, 'rot'), (-.05, -.18, 'lapis'), (.55, -.12, 'gruen'), (-.55, -.20, 'tuerkis'))):
            A.dazu(g, kugel((x, y, 1.04 + .03 * (i % 2)), (.065, .055, .06), 14), glanz('lotus' if m == 'rot' else m, .15) if m in FARBEN else F(m), True)
        A.dazu(g, drehkoerper([(.05, 0), (.08, .02), (.04, .10), (.04, .18), (.12, .24), (.14, .34)], p=(.62, .18, .86)), glanz('gold', .25), True)
        licht('POINT', (0, -.1, 1.4), (0, 0, 0), 30, '#ffc040', .2)
    block(g, [((0, -.50, .70), (.28, .10, .30), (0, 0, 0))], glanz('gold', .3), .05)
    A.dazu(g, kugel((0, -.56, .70), (.05, .03, .06)), F('nacht'), True)
    return g


def traumwolke(g, x, y, z, s=1.0, m='wolke'):
    t = [kugel((x + a * s, y, z + b * s), (r * s, r * .75 * s, r * .9 * s), 24) for a, b, r in ((-.55, 0, .38), (-.15, .22, .50), (.35, .15, .45), (.70, -.05, .32), (.10, -.10, .40), (-.30, -.15, .34))]
    A.dazu(g, verschmelzen(t, .02, 8), F(m), True)
    for k, (a, b, r) in enumerate(((-.82, -.48, .10), (-1.0, -.68, .065))):
        A.dazu(g, kugel((x + a * s, y, z + b * s), (r * s,) * 3, 16), F(m), True)


def quest_traum():
    g = Gruppe('qtraum')
    traumwolke(g, 0, 0, 0, 1.0)
    stern_flach(g, (.02, -.42, .05), .34, (0, 0, 0), 'gold', .14)
    for x, z, r in ((-.55, .28, .09), (.55, .30, .11), (.66, -.18, .07)):
        stern_flach(g, (x, -.36, z), r, (0, 0, .3), 'gold', .05)
    return g


def quest_korn():
    g = Gruppe('qkorn')
    kornspeicher(g, 0, 0, 1.0, band='terra')
    ae = aehre_teil(1.0, 'aehre', grannen=True, stiel=.9, blatt=True)
    setze(g, ae, (.62, -.62, 0), 1.25, (0, -.35, 0))
    setze(g, sack_teil('sack', 'tuerkis', aehren=False), (-.72, -.55, 0), .55, (0, 0, .3))
    return g


def traum_kuh():
    g = Gruppe('tkuh')
    setze(g, kuh_teil(True, False, 'kuh', 'kuhweiss', 'froh'), (0, 0, 0), 1.0)
    return g


def traum_aehre():
    g = Gruppe('taehre')
    setze(g, aehre_teil(1.15, 'aehre', grannen=True, stiel=.55, blatt=True, dick=1.75), (0, 0, 0), 1.0)
    return g


def traum_stern():
    """Großer goldener Stern mit Mondsichel dahinter, kleine Sterne."""
    g = Gruppe('tstern')
    platte_setzen(g, mond_umriss(.62, .55), (-.30, .10, .10), (0, 0, math.radians(-15)), .16, 'mond', .05)
    stern_flach(g, (.20, -.10, -.05), .58, (0, 0, math.radians(8)), 'gold', .20)
    for x, z, r in ((.75, .55, .10), (-.70, -.55, .09), (.80, -.42, .07)):
        stern_flach(g, (x, -.05, z), r, (0, 0, .2), 'gold', .05)
    return g


def traum_josef():
    """Josef deutet: rechte Hand erhoben mit Zeigefinger, linke Hand offen."""
    g = josef_figur({1: ((.44, -.06, 1.02), (.46, -.14, 1.42)), -1: ((-.40, -.12, .78), (-.36, -.34, .82))}, 0, 'lachen', (.6, .2))
    dicht(g, [(.46, -.17, 1.47), (.465, -.19, 1.57)], [.042, .038], B.farbe(*WF.HAUT['mittel']))
    dicht(g, [(.42, -.20, 1.42), (.40, -.24, 1.46)], [.035, .03], B.farbe(*WF.HAUT['mittel']))
    PUNKTE['hand'] = (.46, -.16, 1.42)
    PUNKTE['finger'] = (.465, -.19, 1.60)
    A.dazu(g, kugel((.47, -.18, 1.61), .027, 10), B.farbe(*WF.HAUT['mittel']), True)
    return g


def thron(g):
    """Thron: goldener Rahmen, lapisblaue Lehne mit Lotus, türkises Kissen, Löwenfüße als Kugeln."""
    for x in (-.50, .50):
        for y in (-.30, .30):
            block(g, [((x, y, .30), (.10, .10, .56), (0, 0, 0))], glanz('gold', .3), .02)
            A.dazu(g, kugel((x, y - .04, .05), (.09, .11, .06), 14), F('gold2'), True)
    block(g, [((0, 0, .60), (1.12, .72, .10), (0, 0, 0))], glanz('gold', .3), .03)
    block(g, [((0, -.02, .69), (.98, .64, .10), (0, 0, 0))], 'tuerkis', .04)
    block(g, [((0, .36, 1.25), (1.12, .10, 1.36), (0, 0, 0))], glanz('gold', .3), .04)
    block(g, [((0, .30, 1.25), (.90, .04, 1.14), (0, 0, 0))], 'lapis', .02)
    for i in range(5):
        x = -.32 + .16 * i
        A.dazu(g, kugel((x, .275, 1.60), (.05, .02, .16), 12), F('gold' if i % 2 else 'tuerkis'), True)
    for k, m in enumerate(('gold', 'tuerkis', 'gold')):
        block(g, [((0, .275, 1.05 - .09 * k), (.86, .02, .045), (0, 0, 0))], m, .01)
    for s in (-1, 1):  # Armlehnen
        block(g, [((s * .54, -.04, .95), (.12, .66, .10), (0, 0, 0))], glanz('gold', .3), .03)
        A.dazu(g, kugel((s * .54, -.40, .95), (.09, .09, .09), 16), F('tuerkis'), True)
        block(g, [((s * .54, -.04, .78), (.04, .60, .30), (0, 0, 0))], 'lapis', .01)
    A.dazu(g, kugel((0, .36, 1.95), (.12, .05, .10), 14), F('gold'), True)


def pharao():
    """Pharao auf dem Thron, grübelt (Hand am Kinn): Nemes-Kopftuch in Gold/Lapis, Kragen, Schurz, komisch statt böse."""
    g = Gruppe('pharao')
    thron(g)
    zs = .70  # Sitzhöhe
    arme = {1: ((.50, -.30, .74), (.17, -.30, .96)), -1: ((-.42, -.16, .80), (-.30, -.44, .78))}
    f = figur('leinen', 'keins', 'mittel', arme, 0, mund='hmm', brauen='hoch', blick=(1.2, .9), beine=False, schuhe='gold')
    setze(g, f, (0, -.06, zs - .28), 1.0)
    dz = zs - .28
    # Beine sitzend, Schurz über den Knien
    ha = B.farbe(*WF.HAUT['mittel'])
    for q in (-1, 1):
        dicht(g, [(q * .14, -.12, zs + .08), (q * .16, -.45, zs + .08), (q * .17, -.50, .40), (q * .17, -.50, .10)], [.11, .10, .09, .08], ha)
        A.dazu(g, kugel((q * .17, -.58, .06), (.10, .16, .06)), F('gold'), True)
    A.dazu(g, kugel((0, -.30, zs + .14), (.36, .26, .11), 20), F('leinen'), True)
    block(g, [((0, -.52, zs + .02), (.22, .05, .30), (math.radians(-8), 0, 0))], 'gold', .02)
    for k in range(4):
        dicht(g, [(-.07 + .045 * k, -.555, zs + .14), (-.07 + .045 * k, -.565, zs - .10)], [.008, .008], 'lapis', 3)
    A.dazu(g, drehkoerper([(.315, .38), (.322, .46), (.30, .50)], p=(0, -.06, dz), stauch=(1, .80), zu=False), F('gold'), True)
    # Kragen
    for k, (z, r, m) in enumerate(((.96, .17, 'gold'), (.93, .21, 'lapis'), (.90, .245, 'gold'), (.87, .275, 'tuerkis'), (.84, .30, 'gold'))):
        A.dazu(g, ring((0, -.065, dz + z), r, .032, (0, 0, 0), (1, .82, 1)), F(m), True)
    # Nemes: Haube, Stirnband, Seitenlappen mit Streifen, Bart
    K = Vector((0, -.08, dz + 1.20))
    PUNKTE['kopf'] = tuple(K)
    A.dazu(g, WF.tier(kugel(tuple(K + Vector((0, .05, .10))), (.29, .275, .23)), kugel(tuple(K + Vector((0, .18, -.08))), (.30, .16, .26))), F('gold'), True)
    for k, z in enumerate((.20, .14, .08)):
        rr = .29 * math.sqrt(max(0, 1 - ((z - .10) / .23) ** 2)) + .004
        A.dazu(g, ring(tuple(K + Vector((0, .05, z + .04))), rr, .022, (0, 0, 0), (1, .95, 1)), F('lapis'), True)
    A.dazu(g, ring(tuple(K + Vector((0, .02, .10))), .262, .03, (-.12, 0, 0), (1, .97, 1)), F('lapis'), True)
    A.dazu(g, kugel(tuple(K + Vector((0, -.26, .14))), (.05, .025, .05), 12), F('tuerkis'), True)
    A.dazu(g, kugel(tuple(K + Vector((0, -.27, .14))), (.03, .02, .03), 10), F('rot'), True)
    for q in (-1, 1):
        for k in range(6):
            def lap(u, v, k=k, q=q):
                vv = (k + v) / 6
                b = .10 + .06 * vv
                return K + Vector((q * (.24 + .10 * vv + b * (u - .5) * .3), -.06 - .12 * vv + b * (u - .5), .06 - .52 * vv))
            A.dazu(g, flaeche(lap, 4, 3, .035), F('gold' if k % 2 == 0 else 'lapis'), True)
    dicht(g, [K + Vector((0, -.18, -.20)), K + Vector((0, -.19, -.34))], [.045, .04], 'lapis')
    for z in (-.25, -.31):
        A.dazu(g, ring(tuple(K + Vector((0, -.185, z))), .046, .012), F('gold'), True)
    # Krummstab in der linken Hand
    dicht(g, [(-.30, -.50, .55), (-.31, -.50, 1.30), (-.33, -.50, 1.42), (-.41, -.50, 1.48), (-.48, -.50, 1.40)], [.035] * 5, 'gold')
    for z in (.70, .90, 1.05):
        A.dazu(g, ring((-.30, -.50, z), .038, .015), F('lapis'), True)
    return g


def korn_bild():
    g = Gruppe('korn')
    setze(g, aehren_buendel(5, 'tuerkis', spreiz=.28, dick=1.2, stiel=.65), (0, 0, 0), 1.0)
    return g


def duerr_bild():
    g = Gruppe('duerr')
    setze(g, aehren_buendel(3, 'seil', duerr=True, spreiz=.40, dick=1.5, stiel=.70), (0, 0, 0), 1.0)
    return g


def sack_bild():
    g = Gruppe('sack')
    setze(g, sack_teil('sack', 'gold', aehren=True, hoch=1.05), (0, 0, 0), 1.0)
    return g


def maus_bild():
    g = Gruppe('maus')
    setze(g, maus_teil(True), (0, 0, 0), 1.0)
    return g


def speicher_spiel():
    """Kornspeicher fürs Minispiel: Luke oben links offen (Deckel aufgeklappt), drinnen Korn."""
    g = Gruppe('speicher')
    kornspeicher(g, 0, 0, 1.0, luke=False, band='terra')
    w = math.pi + .55  # nach links und etwas zur Kamera
    c = Vector((.48 * math.cos(w), .48 * math.sin(w), 1.36))
    n = Vector((math.cos(w) * .80, math.sin(w) * .80, .60)).normalized()
    e = n.to_track_quat('Z', 'Y').to_euler()
    A.dazu(g, ring(tuple(c), .25, .06, e, (1, 1.1, 1)), F('holz2'), True)
    A.dazu(g, kugel(tuple(c - n * .01), (.23, .25, .04), 20, e), F('nacht'), True)
    koerner(g, c.x, c.y, c.z - .02, .17, 10, 6, .06)
    PUNKTE['luke'] = tuple(c + n * .04)
    deckel = Gruppe('deckel')
    A.dazu(deckel, kugel((0, 0, 0), (.24, .27, .04), 20), F('holz3'), True)
    for k in (-1, 1):
        block(deckel, [((k * .08, 0, .03), (.04, .44, .03), (0, 0, 0))], 'holz2', .01)
    setze(g, deckel, tuple(c + Vector((.05, .08, .34))), 1.0, (math.radians(-10), math.radians(-70), w))
    return g


def korn_kuh():
    g = Gruppe('kkuh')
    setze(g, kuh_teil(False, True, 'kuhmager', None, 'gierig', kopf_tief=-.05, horn=True), (0, 0, 0), 1.0)
    return g


def boot_banner():
    """Papyrusboot mit Segel für das Banner."""
    g = Gruppe('bboot')
    setze(g, papyrusboot_teil(1.3, .4), (0, 0, 0), 1.0)
    dicht(g, [(0, 0, .40), (0, 0, 2.1)], [.05, .04], 'holz2')
    S = lambda u, v: Vector((-.55 + 1.1 * u, -.05 * math.sin(math.pi * u) - .10 * math.sin(math.pi * v), .75 + 1.25 * v))
    A.dazu(g, flaeche(S, 10, 10, .04), F('creme'), True)
    for k, (v0, v1, m) in enumerate(((0, .12, 'tuerkis'), (.12, .18, 'gold'), (.82, .88, 'gold'), (.88, 1.0, 'rot'))):
        A.dazu(g, flaeche(lambda u, v, v0=v0, v1=v1: S(u, v0 + (v1 - v0) * v) + Vector((0, -.025, 0)), 10, 2, .02), F(m), True)
    for z in (.75, 2.0):
        dicht(g, [(-.62, 0, z), (.62, 0, z)], [.03, .03], 'holz3')
    return g


def josef_banner():
    """Josef fürs Banner: rechte Hand hoch mit goldenem Ährenbündel, linke Hand offen zum Gruß."""
    g = josef_figur({1: ((.44, -.06, 1.02), (.48, -.16, 1.36)), -1: ((-.42, -.10, .84), (-.56, -.22, 1.02))}, 0, 'lachen', (0, .3))
    setze(g, aehren_buendel(3, 'rot', spreiz=.40, dick=1.3, stiel=.45), (.48, -.17, 1.28), .55, (-.15, -.15, 0))
    return g


def speicher_gruppe():
    g = Gruppe('speicher3')
    kornspeicher(g, -.62, .25, .85, band='terra')
    kornspeicher(g, .55, .0, 1.0, band='lapis')
    return g


# Name: (Bau, Drehung, Neigung der Kamera)
M = {'jugendgottesdienst': (palastkapelle, 8, 22), 'lobpreis': (nilbuehne, 8, 24), 'pfadfinder': (brunnenlager, 6, 22), 'bibel': (traumzelt, 8, 22),
     'kirchencafe': (baeckerei, -8, 22), 'jugendkreis': (kornkreis, 0, 26),
     'karren': (karren, -22, 22),
     'palme': (palme_deko, 0, 18), 'palme2': (palmen_deko, 20, 18), 'papyrus': (papyrus_deko, 0, 28), 'pyramide': (pyramide, 8, 20), 'kamel': (kamel, 40, 18),
     'kuh': (kuh_fett, -42, 18), 'kuh2': (kuh_mager, 38, 18), 'saecke': (saecke, 0, 22), 'kruege': (kruege, 0, 20), 'nil': (nil_deko, 0, 34),
     'josef': (josef_deko, 12, 14), 'schreiber': (schreiber, -14, 14), 'kohlebecken': (kohlebecken, 0, 20),
     'aehren': (waehrung, 0, 10), 'kiste': (kornsack, 0, 22), 'stand': (mantel_staender, 0, 14), 'truhe': (truhe, 16, 28), 'truheauf': (lambda: truhe(True), 16, 28),
     'quest-paare': (garbe, 0, 14), 'quest-traum': (quest_traum, 0, 8), 'quest-korn': (quest_korn, 10, 20),
     'traum-kuh': (traum_kuh, -24, 12), 'traum-aehre': (traum_aehre, 0, 6), 'traum-garbe': (garbe, 0, 10), 'traum-stern': (traum_stern, 0, 4),
     'traum-josef': (traum_josef, 22, 10), 'traum-pharao': (pharao, 0, 10),
     'korn-aehre': (korn_bild, 0, 8), 'korn-duerr': (duerr_bild, 0, 8), 'korn-sack': (sack_bild, 0, 14), 'korn-maus': (maus_bild, 0, 6),
     'korn-speicher': (speicher_spiel, 0, 16), 'korn-kuh': (korn_kuh, 0, 8),
     'banner-boot': (boot_banner, -12, 14), 'banner-josef': (josef_banner, 0, 10), 'banner-speicher': (speicher_gruppe, 0, 16)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis')
SCHWEBEN = ('aehren', 'quest-paare', 'quest-traum', 'traum-aehre', 'traum-garbe', 'traum-stern', 'korn-aehre', 'korn-duerr')  # unten nichts abschneiden


def sonnenhimmel():
    """Umgebung: unten warmes Sandgelb, oben kräftiges Ägyptenblau."""
    w = bpy.context.scene.world
    t = w.node_tree
    for n in t.nodes:
        if n.type == 'VALTORGB':
            e = n.color_ramp.elements
            for q, (p, c) in zip(e, [(0, '#ffe2a0'), (.10, '#ffd896'), (.20, '#bfe2f4'), (.33, '#7cc0ee'), (.55, '#3a86d6')]):
                q.position, q.color = p, lin(c)
    t.nodes['Background'].inputs[1].default_value = .62


if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        sonnenhimmel()
        f, d, neig = M[n]
        r = 1.9 if n in GROSS else 1.2
        PUNKTE.clear()
        o = o_bau = f()
        o.setzen(0, 0, 0, d, o.leer.scale[0])
        licht('AREA', (-3 * r, -4 * r, 8 * r), (0, 0, r * .4), 380 * r * r, '#fff0c4', 1.1 * r)  # hohe warme Sonne, kräftige Schatten
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#9cc4ff', 4 * r)     # Himmelsblau von der Seite
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 300 * r * r, '#ffd080', 1.5 * r)    # Lichtkante
        rahmen(neig)
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -3 if n in SCHWEBEN else -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        if os.environ.get('SKALA'):
            bpy.context.scene.render.resolution_percentage = int(os.environ['SKALA'])
        if os.environ.get('MASKE'):  # nur die Lichtquellen weiß, alles andere schwarz (export.py baut daraus die Lichter a/b)
            for m in bpy.data.materials:
                if not m.use_nodes:
                    continue
                p = m.node_tree.nodes.get('Principled BSDF')
                hell = p is not None and p.inputs['Emission Strength'].default_value >= .7
                nodes, links = m.node_tree.nodes, m.node_tree.links
                e, out = nodes.new('ShaderNodeEmission'), [k for k in nodes if k.type == 'OUTPUT_MATERIAL']
                e.inputs['Color'].default_value = (1, 1, 1, 1) if hell else (0, 0, 0, 1)
                e.inputs['Strength'].default_value = 1
                for k in out:
                    links.new(e.outputs[0], k.inputs['Surface'])
            for o in bpy.data.objects:
                if o.type == 'LIGHT':
                    o.hide_render = True
            bpy.context.scene.world.use_nodes = False
            bpy.context.scene.world.color = (0, 0, 0)
            bpy.context.scene.view_settings.view_transform = 'Standard'
            bpy.context.scene.view_settings.look = 'None'
            bpy.context.scene.view_settings.exposure = 0
            bpy.context.scene.cycles.use_denoising = False
            n = n + '-maske'
        if PUNKTE and not os.environ.get('MASKE'):
            import json
            from bpy_extras.object_utils import world_to_camera_view
            sc = bpy.context.scene
            bpy.context.view_layer.update()
            k = sc.render.resolution_percentage / 100
            px = {}
            for name, p in PUNKTE.items():
                u = world_to_camera_view(sc, sc.camera, o_bau.leer.matrix_world @ Vector(p))
                px[name] = [round(u.x * sc.render.resolution_x * k, 1), round((1 - u.y) * sc.render.resolution_y * k, 1)]
            json.dump(px, open(os.path.join(ziel, n + '.json'), 'w'))
        rendern(os.path.join(ziel, n + '.png'))
