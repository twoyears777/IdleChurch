# Alle Bilder des 48-h-Events „Die Hochzeit zu Kana“ (1.34.0, Wunsch Lukas 30.12.2026: drei weitere 48-h-Events nach dem gleichen
# Prinzip). Gleicher wuchtiger Comic-Look wie Speisung/David/Babel (Bausteine und Farben von dort, werkzeuge/speisung/, werkzeuge/david/):
# galiläisches Dorf feiert Hochzeit am frühen Abend – weiße Häuschen, Weinranken mit Trauben, Blumengirlanden, Lampion-Ketten,
# Festtafeln, Steinkrüge (Joh 2,6). Farben Weinrot, Gold, Creme, Olivgrün, Lampion-Orange, Flieder. Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → MASKE=1 bilder.py <rohordner> 1 <6 Gebäude> → banner.py <rohordner>
#   → export.py <rohordner> → boden.py assets/events/kana/welt
# Vorschau schneller: Umgebungsvariable SKALA=50 (Prozent der Bildgröße). Punkte fürs Spiel (Krugöffnung, Tülle) schreibt das
# Skript als <name>-punkte.json neben das Rohbild (Bildpunkte im Rohbild), export.py rechnet sie auf die fertigen Bilder um.
import importlib.util
import json
import math
import os
import random
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import bausteine as A
import bilder as B  # Arche
import wimmel_figuren as WF
from bausteine import bpy, Vector, Matrix, Euler, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, licht, rendern, bogen, rahmen
_s = importlib.util.spec_from_file_location('speisung_bilder', os.path.join(HIER, '..', 'speisung', 'bilder.py'))
SP = importlib.util.module_from_spec(_s)
_s.loader.exec_module(SP)  # Speisung: Brot, Korb, Krug, Öllampe, Bank, Segel, Olivenbaum (dazu Babel- und Arche-Farben)

FARBEN = {
    'weinrot': ('#5e1028', '#b42e4c', '#ff9cb0'), 'weinrot2': ('#480c20', '#8a2240', '#e87a94'),
    'traube': ('#2a1050', '#7a3cb6', '#e6c0ff'), 'traube2': ('#220e48', '#5a2a9e', '#bc94f0'), 'traubeg': ('#4e7a1a', '#b2dc48', '#f4ffb0'),
    'flieder': ('#6a4c9e', '#c29ce8', '#f6ecff'), 'rosa': ('#b4466e', '#f68cae', '#ffdde9'),
    'kalk': ('#c4b49c', '#fff7e8', '#ffffff'), 'kalk2': ('#a8947a', '#ecdcc0', '#fffaee'),
    'krugstein': ('#8e8270', '#e8dec6', '#fffcf2'), 'krugstein2': ('#786e5c', '#cbbfa6', '#f6eeda'),
    'pflaster': ('#9a8e7e', '#ece2ce', '#fffdf6'), 'pflaster2': ('#867a6c', '#d4c8b2', '#f6efdc'),
    'kupfer': ('#7a3014', '#de7c3c', '#ffcc94'), 'lehm': ('#a87a48', '#f2cf94', '#fff3d4'), 'lehm2': ('#8e5c30', '#d6a066', '#ffdcaa'),
    'braut': ('#d4c0a6', '#fffaf2', '#ffffff'), 'schleier': ('#cfc8dc', '#fdfbff', '#ffffff'),
    'granat': ('#7a1018', '#e2323c', '#ff9c92'), 'feige': ('#3e1a4a', '#7c3a7c', '#d29ad8'), 'erde': ('#4a2a18', '#8a5a34', '#c8946a'),
    'oliv': ('#46663e', '#9ab86e', '#eaf8b4'), 'oliv2': ('#34543a', '#75985c', '#cfe8a0'), 'rebe': ('#4a2e20', '#8a5e40', '#d0a47a'),
    'ziegel': ('#962e1a', '#e2663a', '#ffb286'), 'ziegel2': ('#7e2a18', '#c4522e', '#ff9e74'), 'leder': ('#5e3016', '#a45c2a', '#eaa66a'),
    'tuerkis': ('#11727e', '#2cc0c4', '#b8fff4'), 'blau': ('#1c5a94', '#3d9ee0', '#b8ecff'), 'gelb': ('#c9821a', '#ffc93c', '#fff0ae'),
    'orange': ('#b8521c', '#f58a34', '#ffcc90'), 'gruen': ('#2c7040', '#6cc05a', '#ccf79a'), 'lila': ('#5a3478', '#a066c4', '#e8c4f8'),
    'ton': ('#9c4220', '#e27c46', '#ffc49a'), 'ton2': ('#c08a52', '#f4d6a6', '#fff6e0'), 'wasser': ('#1f7ab8', '#4cc4ec', '#c8f6ff'),
    'seil': ('#a8803c', '#e8c47a', '#fff0b8'), 'holzhell': ('#a8642c', '#eaa65a', '#ffe2a8'),
}
LAMPION = ('#ffb02a', '#ffd23e', '#ff8a2a', '#ffc54a', '#ff9c3a')
BLUETEN = ('rosa', 'creme', 'flieder', 'gelb', 'weinrot')
MARKEN = {}  # Punkte fürs Spiel: Name → Empty


_F_SPEISUNG = SP.F


def F(n):
    if not isinstance(n, str):
        return n
    if n in FARBEN:
        return B.farbe(*FARBEN[n])
    return _F_SPEISUNG(n)  # Speisung → Babel → Arche


SP.F = F  # Speisung-Bausteine (Segel, Kissen, Krug) kennen damit auch die Kana-Farben


def G(n, rau=.24):
    """Wie F, aber glatt glänzend (Trauben, Glasur, Gold)."""
    if n in FARBEN:
        return B.farbe(*FARBEN[n], rau=rau)
    d = {'gold': ('#d08a14', '#ffd23e', '#fff6bc')}[n]
    return B.farbe(*d, rau=rau)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m), True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))


def dicht(g, p, r, m):
    A.dazu(g, rohr(p, r, 6), F(m), True)


def setze(g, sub, p, s=1.0, dreh=(0, 0, 0)):
    return SP.setze(g, sub, p, s, dreh)


def punkt(g, name, p):
    """Unsichtbarer Punkt, dessen Lage im Bild das Spiel kennen muss (Krugöffnung, Tülle)."""
    e = bpy.data.objects.new('punkt_' + name, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = p
    e.parent = g.leer
    MARKEN[name] = e


def kreuz(g, x, y, z, h):
    B.kreuz(g, x, y, z, h)


# ---------- Blätter, Trauben, Blüten, Lampions, Girlanden ----------
def blatt(g, p, s=1.0, dreh=0.0, kipp=0.0, roll=0.0, m='blatt', ader='blatt2'):
    """Weinblatt: rund-herzförmig mit fünf flachen, runden Lappen und Stielbucht unten, leicht gewölbt, Vorderseite −Y.
    dreh um Z, kipp um X (90° = liegt flach, Spitze nach hinten), roll um Y (Spitze zur Seite)."""
    R = .20 * s
    M = Matrix.Rotation(dreh, 3, 'Z') @ Matrix.Rotation(kipp, 3, 'X') @ Matrix.Rotation(roll, 3, 'Y')
    P = Vector(p)
    n = 50
    v = [P + M @ Vector((0, -.05 * s, 0))]
    for i in range(n):
        t = 2 * math.pi * i / n
        r = R * (.86 + .10 * math.cos(5 * t) - .22 * max(0, -math.cos(t)) ** 6)  # flache Lappen, Bucht am Stiel
        x, z = r * math.sin(t) * 1.06, r * math.cos(t) + R * .10
        v.append(P + M @ Vector((x, -.05 * s * (1 - (x * x + z * z) / (R * R * 1.3)), z)))
    ob = _netz('blatt', [tuple(q) for q in v], [(0, i + 1, (i + 1) % n + 1) for i in range(n)])
    so = ob.modifiers.new('d', 'SOLIDIFY')
    so.thickness, so.offset = .022 * s, 0
    A.dazu(g, ob, F(m), True)
    for w in (0, 1.25, -1.25):  # drei feine Adern
        a = P + M @ Vector((0, -.066 * s, R * .02))
        e = P + M @ Vector((.70 * R * math.sin(w), -.04 * s, .70 * R * math.cos(w) + R * .10))
        dicht(g, [a, a.lerp(e, .5) + M @ Vector((0, -.010 * s, 0)), e], [.008 * s, .006 * s, .003 * s], ader)
    dicht(g, [P + M @ Vector((0, -.04 * s, -.02 * s)), P + M @ Vector((.02 * s, -.02 * s, -.16 * s))], [.016 * s, .012 * s], 'blatt2')


def traube(g, p, s=1.0, f='traube', f2='traube2', reihen=5, saat=0, blatt_an=True, blattdreh=0.0, ranke=True, seg=14):
    """Dicke Weintraube: Beeren in Reihen, oben breit, unten spitz, Stiel und Weinblatt obendrauf. p = Ansatz oben."""
    q = random.Random(saat)
    P = Vector(p)
    rb = .074 * s
    dz = .100 * s
    A.dazu(g, kugel(tuple(P + Vector((0, 0, -dz * (reihen - 1) * .45))), (.15 * s, .11 * s, dz * reihen * .5), 16), G(f2), True)
    i = 0
    for k in range(reihen):
        t = k / max(1, reihen - 1)
        rc = (.165 * (1 - t) ** .75 + .018) * s
        m = max(1, round(2 * math.pi * rc / (rb * 1.62)))
        for j in range(m):
            w = 2 * math.pi * (j + .5 * (k % 2)) / m + q.uniform(-.15, .15)
            c = P + Vector((rc * math.cos(w), rc * math.sin(w) * .78, -k * dz + q.uniform(-.012, .012) * s))
            r = rb * q.uniform(.92, 1.08)
            A.dazu(g, kugel(tuple(c), (r, r, r * 1.08), seg), G(f if (i + k) % 3 else f2), True)
            i += 1
    A.dazu(g, kugel(tuple(P + Vector((0, -.02 * s, -reihen * dz + .015 * s))), (rb * .95,) * 3, seg), G(f), True)
    dicht(g, [P + Vector((0, 0, -.04 * s)), P + Vector((.01 * s, 0, .08 * s)), P + Vector((.05 * s, 0, .16 * s))], [.026 * s, .022 * s, .018 * s], 'rebe')
    if ranke:  # kleine Ranke
        a = P + Vector((.05 * s, 0, .12 * s))
        pts = [a + Vector((-.06 * s * k - .05 * s * math.sin(k * 1.9), -.01 * s, .05 * s * math.cos(k * 1.9) + .02 * s * k)) for k in range(6)]
        dicht(g, pts, [.012 * s] * 5 + [.006 * s], 'blatt3')
    if blatt_an:
        blatt(g, tuple(P + Vector((.13 * s, -.02 * s, .10 * s))), 1.05 * s, blattdreh, math.radians(-12), math.radians(-48))


def bluete(g, p, f, s=1.0, mitte='gold', dreh=(0, 0, 0), n=5):
    """Blüte mit runden Blättern, Gesicht zur Kamera (−Y)."""
    M = Euler(dreh).to_matrix()
    P = Vector(p)
    for i in range(n):
        w = i * 2 * math.pi / n + .3
        c = P + M @ Vector((.072 * s * math.cos(w), 0, .072 * s * math.sin(w)))
        e = (M @ Matrix.Rotation(-w, 3, 'Y')).to_euler()
        A.dazu(g, kugel(tuple(c), (.066 * s, .032 * s, .052 * s), 14, tuple(e)), F(f), True)
    A.dazu(g, kugel(tuple(P + M @ Vector((0, -.03 * s, 0))), (.038 * s, .03 * s, .038 * s), 12), F(mitte), True)


def bluete_oben(g, x, y, z, f, s=1.0, mitte='gold'):
    """Blüte, die nach oben schaut (Beete, Vasen)."""
    for i in range(5):
        w = i * 2 * math.pi / 5
        A.dazu(g, kugel((x + .075 * s * math.cos(w), y + .075 * s * math.sin(w) * .8, z + .01 * s), (.07 * s, .06 * s, .03 * s), 12, (0, 0, w)), F(f), True)
    A.dazu(g, kugel((x, y, z + .03 * s), (.04 * s, .04 * s, .03 * s), 10), F(mitte), True)


def blumen_streu(g, punkte, saat=0, s=1.0, farben=BLUETEN):
    q = random.Random(saat)
    for i, (x, y) in enumerate(punkte):
        f = farben[(i + saat) % len(farben)]
        h = q.uniform(.14, .26) * s
        dicht(g, [(x, y, -.02), (x + q.uniform(-.03, .03), y, h)], [.018 * s, .014 * s], 'blatt')
        A.dazu(g, kugel((x + .05 * s, y, .05 * s), (.08 * s, .03 * s, .04 * s), 10, (0, -.6, q.uniform(0, 3))), F('blatt3'), True)
        bluete_oben(g, x, y, h, f, s, 'gold' if f != 'gelb' else 'weinrot')


def lampion(g, p, s=1.0, i=0, watt=6, licht_an=True):
    """Leuchtender Lampion (Papier, warm), oben und unten weinrote Ringe, Quaste."""
    P = Vector(p)
    A.dazu(g, kugel(tuple(P), (.13 * s, .13 * s, .15 * s), 22), A.mat(LAMPION[i % len(LAMPION)], .45, leucht=1.45), True)
    for z in (.135, -.135):
        A.dazu(g, ring(tuple(P + Vector((0, 0, z * s))), .068 * s, .022 * s), F('weinrot'), True)
    dicht(g, [P + Vector((0, 0, -.16 * s)), P + Vector((0, 0, -.25 * s))], [.018 * s, .03 * s], 'weinrot')
    if licht_an:
        l = licht('POINT', tuple(P + Vector((0, -.2 * s, 0))), (0, 0, 0), watt * s, '#ffb040', .1)
        l.parent = g.leer


def kette(a, e, durch, n=13):
    a, e = Vector(a), Vector(e)
    return [a.lerp(e, t) - Vector((0, 0, durch * math.sin(math.pi * t))) for t in (i / (n - 1) for i in range(n))]


def lampionkette(g, a, e, durch=.35, n=5, s=1.0, start=0, watt=5, leine='dunkel'):
    pts = kette(a, e, durch)
    dicht(g, pts, [.013 * s] * len(pts), leine)
    a, e = Vector(a), Vector(e)
    for k in range(n):
        t = (k + 1) / (n + 1)
        p = a.lerp(e, t) - Vector((0, 0, durch * math.sin(math.pi * t)))
        dicht(g, [p, p - Vector((0, 0, .06 * s))], [.01 * s, .01 * s], leine)
        lampion(g, p - Vector((0, 0, .19 * s)), s, start + k, watt)


def girlande(g, a, e, durch=.3, s=1.0, n=9, farben=('rosa', 'creme', 'flieder', 'gelb'), baender=True, saat=0):
    """Blumengirlande: dicker grüner Strang mit Blättern und Blüten, an den Enden Bänder."""
    q = random.Random(saat)
    pts = kette(a, e, durch, 17)
    dicht(g, pts, [.05 * s] * len(pts), 'blatt2')
    a, e = Vector(a), Vector(e)
    for k in range(2 * n + 1):
        t = k / (2 * n)
        p = a.lerp(e, t) - Vector((0, 0, durch * math.sin(math.pi * t)))
        w = q.uniform(0, 6.28)
        A.dazu(g, kugel(tuple(p + Vector((.05 * s * math.cos(w), -.02 * s, .05 * s * math.sin(w)))), (.09 * s, .035 * s, .05 * s), 12, (0, w, 0)), F('blatt' if k % 2 else 'blatt3'), True)
    for k in range(n):
        t = (k + .5) / n
        p = a.lerp(e, t) - Vector((0, 0, durch * math.sin(math.pi * t))) + Vector((0, -.06 * s, 0))
        bluete(g, tuple(p), farben[(k + saat) % len(farben)], s * 1.05, 'gold' if farben[(k + saat) % len(farben)] != 'gelb' else 'weinrot')
    if baender:
        for p, sx in ((a, -1), (e, 1)):
            for j, m in enumerate(('weinrot', 'gold')):
                def band(u, v, p=p, j=j, sx=sx):
                    return p + Vector((sx * (.03 + .05 * j) * s + .06 * s * math.sin(u * 4 + j), -.05 * s, -u * (.45 - .1 * j) * s)) + Vector(((v - .5) * .07 * s, 0, 0))
                A.dazu(g, flaeche(band, 10, 2, .012 * s), F(m), True)
            A.dazu(g, kugel(tuple(p + Vector((0, -.06 * s, 0))), (.07 * s, .05 * s, .06 * s), 12), F('weinrot'), True)


def pfosten(g, x, y, h, r=.075, m='holz2', knauf='gold'):
    dicht(g, [(x, y, 0), (x, y, h)], [r, r * .86], m)
    A.dazu(g, kugel((x, y, h + r * .5), r * 1.15, 14), F(knauf), True)


def ranke_um(g, x, y, z0, z1, r=.09, windungen=2.5, blaetter=True, saat=0, s=1.0):
    """Grüne Ranke spiralig um einen Pfosten, mit Blättern und ein paar Blüten."""
    q = random.Random(saat)
    n = 28
    pts = [(x + r * math.cos(2 * math.pi * windungen * i / (n - 1) + saat), y + r * math.sin(2 * math.pi * windungen * i / (n - 1) + saat), z0 + (z1 - z0) * i / (n - 1)) for i in range(n)]
    dicht(g, pts, [.026 * s] * n, 'blatt2')
    if blaetter:
        for k in range(int(windungen * 4)):
            i = int((k + .5) / (windungen * 4) * (n - 1))
            px, py, pz = pts[i]
            if py > y + r * .3:  # hinten sieht man nicht
                continue
            A.dazu(g, kugel((px, py - .03, pz), (.10 * s, .04 * s, .06 * s), 12, (0, q.uniform(-1, 1), 0)), F('blatt' if k % 2 else 'blatt3'), True)
            if k % 3 == 1:
                bluete(g, (px + .02, py - .07, pz + .03), BLUETEN[(k + saat) % 4], .8 * s)


# ---------- Krüge, Becher, Schalen, Instrumente ----------
def steinkrug_teil(h=1.0, r=.40, m='krugstein', henkel=True, rand=True, innen='dunkel', band=None, voll=None):
    """Steinerner Wasserkrug wie Joh 2,6: dicker Bauch, kräftiger Rand, oben offen, zwei Henkel seitlich. Unten im Ursprung."""
    g = Gruppe('steinkrug')
    prof = [(r * .70, 0), (r * .82, .04 * h), (r * .97, .22 * h), (r, .50 * h), (r * .93, .78 * h), (r * .80, .90 * h), (r * .82, .955 * h)]
    A.dazu(g, drehkoerper(prof, seg=64), F(m), True)
    A.dazu(g, drehkoerper([(r * .74, 0), (r * .80, .02 * h), (r * .78, .07 * h)], seg=64, p=(0, 0, -.01 * h)), F(m + '2' if m + '2' in FARBEN else m), True)  # Fuß
    if rand:
        A.dazu(g, ring((0, 0, .965 * h), r * .80, .055 * h + .02), F(m), True)
    oben = .965 * h
    A.dazu(g, kugel((0, 0, oben - .005), (r * .76, r * .76, .02), 40), F(innen), True)
    if voll:
        A.dazu(g, kugel((0, 0, oben - .03), (r * .74, r * .74, .02), 40), voll, True)
    if band:
        A.dazu(g, ring((0, 0, .78 * h), r * .93, .025 * h), F(band), True)
    if henkel:
        for q in (-1, 1):
            A.dazu(g, ring((q * r * .98, 0, .66 * h), .10 * h + .02, .035 * h + .01, (math.pi / 2, 0, 0)), F(m), True)
    return g


def steinkrug(g, p, s=1.0, **k):
    return setze(g, steinkrug_teil(**k), p, s)


def henkelkrug_teil(m='ton', band='creme', tuelle=True):
    """Tonkrug mit einem Henkel hinten (+X) und Tülle vorn (−X). Unten im Ursprung, Öffnung bei z = .66."""
    g = Gruppe('henkelkrug')
    A.dazu(g, drehkoerper([(.10, 0), (.21, .16), (.20, .40), (.09, .55), (.10, .62), (.125, .66)], seg=48), F(m), True)
    A.dazu(g, kugel((0, 0, .655), (.10, .10, .012), 24), F('dunkel'), True)
    A.dazu(g, ring((0, 0, .30), .208, .028), F(band), True)
    dicht(g, [(.10, 0, .58), (.27, 0, .55), (.26, 0, .36), (.17, 0, .30)], [.035, .035, .035, .035], m)
    if tuelle:  # Tülle: vorn (−X) ausgezogener Rand
        A.dazu(g, kugel((-.15, 0, .652), (.09, .065, .032), 18, (0, .25, 0)), F(m), True)
        A.dazu(g, kugel((-.17, 0, .668), (.05, .04, .012), 12), F('dunkel'), True)
    return g


TUELLE = Vector((-.225, 0, .655))  # Ausgießpunkt im Henkelkrug


def becher(g, p, s=1.0, m='ton', wein=True, band='weinrot'):
    """Tonbecher: bauchig, Rand, rotes Band, oben Wein."""
    P = Vector(p)
    A.dazu(g, drehkoerper([(.085 * s, 0), (.115 * s, .05 * s), (.13 * s, .18 * s), (.115 * s, .31 * s), (.135 * s, .39 * s)], seg=40, p=tuple(P)), F(m), True)
    A.dazu(g, ring(tuple(P + Vector((0, 0, .39 * s))), .125 * s, .02 * s), F(m), True)
    A.dazu(g, ring(tuple(P + Vector((0, 0, .17 * s))), .132 * s, .022 * s), F(band), True)
    A.dazu(g, kugel(tuple(P + Vector((0, 0, .395 * s))), (.118 * s, .118 * s, .008 * s), 24), G('weinrot2', .15) if wein else F('dunkel'), True)  # über dem Deckel des Drehkörpers


def schale(g, p, s=1.0, m='ton2', band='weinrot', inhalt='obst', saat=0):
    """Flache Tonschale mit Obst: Trauben, Granatäpfel, Feigen."""
    P = Vector(p)
    q = random.Random(saat)
    A.dazu(g, drehkoerper([(.12 * s, 0), (.18 * s, .03 * s), (.34 * s, .12 * s), (.40 * s, .17 * s)], seg=48, p=tuple(P)), F(m), True)
    A.dazu(g, ring(tuple(P + Vector((0, 0, .17 * s))), .39 * s, .025 * s), F(band), True)
    if inhalt == 'obst':
        granat(g, P + Vector((-.15 * s, -.08 * s, .17 * s)), .9 * s)
        granat(g, P + Vector((.17 * s, .02 * s, .16 * s)), .8 * s)
        for i, (x, y) in enumerate(((.02, -.16), (-.06, .12), (.20, -.14))):
            feige(g, P + Vector((x * s, y * s, .17 * s)), .8 * s, q.uniform(0, 6))
        traube(g, tuple(P + Vector((0, .05 * s, .42 * s))), .62 * s, reihen=4, saat=saat, blatt_an=True, ranke=False, seg=12)


def granat(g, p, s=1.0):
    p = Vector(p)
    A.dazu(g, kugel(tuple(p + Vector((0, 0, .10 * s))), (.11 * s, .11 * s, .10 * s), 18), G('granat', .3), True)
    for k in range(5):
        w = k * 2 * math.pi / 5
        dicht(g, [p + Vector((0, 0, .19 * s)), p + Vector((.035 * s * math.cos(w), .035 * s * math.sin(w), .245 * s))], [.02 * s, .01 * s], 'granat')


def feige(g, p, s=1.0, w=0.0):
    p = Vector(p)
    A.dazu(g, drehkoerper([(.001, 0), (.07 * s, .04 * s), (.075 * s, .09 * s), (.03 * s, .15 * s), (.012 * s, .17 * s)], seg=20, p=tuple(p)), F('feige'), True)


def leier_teil(m='gold', korpus='holz'):
    """Leier: Klangkasten unten, zwei geschwungene Arme, Querjoch, fünf Saiten. Vorderseite −Y, unten im Ursprung."""
    g = Gruppe('leier')
    block(g, [((0, 0, .16), (.62, .20, .32), (0, 0, 0))], korpus, .08)
    A.dazu(g, kugel((0, -.105, .17), (.10, .02, .10), 18), F('dunkel'), True)
    for q in (-1, 1):
        dicht(g, [(q * .22, 0, .26), (q * .36, 0, .55), (q * .28, 0, .85), (q * .34, 0, 1.0)], [.065, .055, .05, .055], m)
        A.dazu(g, kugel((q * .35, 0, 1.03), .07, 14), F(m), True)
    dicht(g, [(-.36, 0, .92), (0, 0, .95), (.36, 0, .92)], [.05, .05, .05], 'holz2')
    for i in range(5):
        x = -.16 + .08 * i
        dicht(g, [(x, -.06, .24), (x * 1.25, -.02, .92)], [.009, .009], 'creme')
    block(g, [((0, -.08, .26), (.42, .06, .05), (0, 0, 0))], 'holz2', .015)
    return g


def floete_teil(m='blau', ring_f='gold'):
    """Dicke Flöte längs X (Mundstück bei −X), Grifflöcher oben, goldene Ringe, rotes Band."""
    g = Gruppe('floete')
    dicht(g, [(-.55, 0, 0), (.55, 0, 0)], [.075, .085], m)
    A.dazu(g, drehkoerper([(.085, 0), (.13, .10), (.14, .14)], p=(0, 0, 0)), F(m), True)
    g.teile[-1].rotation_euler = (0, math.pi / 2, 0)
    g.teile[-1].location = (.52, 0, 0)
    for x in (-.40, .40):
        A.dazu(g, ring((x, 0, 0), .085, .025, (0, math.pi / 2, 0)), F(ring_f), True)
    for i in range(5):
        A.dazu(g, kugel((-.18 + .12 * i, -.025, .07), (.03, .03, .022), 12), F('dunkel'), True)
    A.dazu(g, kugel((-.50, -.02, .065), (.05, .035, .022), 12), F('dunkel'), True)
    return g


def tamburin_teil(rahmen_f='weinrot', fell='creme'):
    """Tamburin: Rahmen mit Fell vorn (−Y), goldene Schellen im Rahmen, Bänder. Mitte im Ursprung."""
    g = Gruppe('tamburin')
    R = .45
    rr = Gruppe('rahmen')  # dicker runder Holzrahmen (Achse Y)
    for z in (-.075, .075):
        A.dazu(rr, ring((0, 0, z), R, .045), F(rahmen_f), True)
    for k in (1.10, .90):
        A.dazu(rr, drehkoerper([(R * k, -.075), (R * k + (.012 if k > 1 else -.012), 0), (R * k, .075)], seg=64, zu=False), F(rahmen_f), True)
    setze(g, rr, (0, 0, 0), 1.0, (math.pi / 2, 0, 0))
    A.dazu(g, kugel((0, -.10, 0), (R, .02, R), 48), F(fell), True)
    A.dazu(g, ring((0, -.12, 0), R * .62, .012, (math.pi / 2, 0, 0)), F('weinrot2' if rahmen_f != 'weinrot2' else 'gold'), True)
    for k in range(6):
        w = k * 2 * math.pi / 6 + .26
        c = Vector((R * 1.04 * math.cos(w), -.11, R * 1.04 * math.sin(w)))
        A.dazu(g, kugel(tuple(c + Vector((0, .02, 0))), (.10, .05, .10), 14), F('dunkel'), True)
        for d in (-.03, .03):
            o = drehkoerper([(.095, 0), (.08, .025), (.02, .035)], seg=28)
            o.location = c + Vector((0, d - .02, 0))
            o.rotation_euler = (math.pi / 2 if d < 0 else -math.pi / 2, 0, 0)
            A.dazu(g, o, G('gold', .25), True)
    for i in range(8):  # gemalte Blume auf dem Fell
        w = i * 2 * math.pi / 8
        A.dazu(g, kugel((.15 * math.cos(w), -.115, .15 * math.sin(w)), (.10, .015, .055), 14, (0, -w, 0)), F('weinrot' if i % 2 else 'rosa'), True)
    A.dazu(g, kugel((0, -.12, 0), (.07, .02, .07), 16), G('gold', .3), True)
    for j, (m, w) in enumerate((('rot', -2.0), ('gold', -2.3), ('tuerkis', -1.7))):
        a = Vector((R * math.cos(w), -.05, R * math.sin(w)))
        dicht(g, [a, a + Vector((.05 + .04 * j, -.02, -.20)), a + Vector((-.02 + .06 * j, -.03, -.42)), a + Vector((.08 + .03 * j, -.02, -.60))], [.03, .03, .028, .02], m)
    return g


def trommel_teil(m='weinrot', band='gold', fell='creme'):
    """Bechertrommel (Darbuka): breiter Kopf, schmale Taille, Fuß, Zickzack-Band. Unten im Ursprung."""
    g = Gruppe('trommel')
    A.dazu(g, drehkoerper([(.26, 0), (.24, .06), (.14, .26), (.13, .38), (.24, .58), (.33, .74), (.34, .80)], seg=56), F(m), True)
    A.dazu(g, kugel((0, 0, .81), (.33, .33, .03), 40), F(fell), True)
    A.dazu(g, ring((0, 0, .80), .34, .035), F(band), True)
    A.dazu(g, ring((0, 0, .03), .26, .03), F(band), True)
    for k in range(16):  # Zickzack-Band als kleine Dreiecke
        w = 2 * math.pi * k / 16
        r = .295
        A.dazu(g, kugel((r * math.cos(w), r * math.sin(w), .63 + .04 * (k % 2)), (.045, .045, .045), 10), F('gold' if k % 2 else 'creme'), True)
    return g


def trommel_fass(g, x, y, z, r, h, m='weinrot', fell='creme'):
    """Große Standtrommel mit Schnürung."""
    A.dazu(g, drehkoerper([(r * .86, 0), (r * 1.04, h * .5), (r, h)], p=(x, y, z)), F(m), True)
    A.dazu(g, kugel((x, y, z + h), (r * .98, r * .98, .05), 28), F(fell), True)
    for zz in (.05, h - .05):
        A.dazu(g, ring((x, y, z + zz), r * (1.0 if zz > .1 else .87), .05), F('gold'), True)
    for k in range(8):
        w = k * math.pi / 4
        dicht(g, [(x + r * .88 * math.cos(w), y + r * .88 * math.sin(w), z + .06), (x + r * 1.0 * math.cos(w + .39), y + r * 1.0 * math.sin(w + .39), z + h - .06)], [.016, .016], 'seil')


# ---------- Leute ----------
def person(kleid, haar='braun', haut='mittel', arme=None, schritt=0.0, bart=False, tuch=None, mund='lachen', frau=False, lang=False,
           kranz=None, schleier=False, guertel='leder', kind=False, saum=None, rock_schwung=0.0, rock_falten=0.0):
    """Figur wie David-person (Arche-Grundform): arme = {seite: (ellbogen, hand)}, seite −1 = rechte Hand der Figur (im Bild links,
    wenn sie uns anschaut). Vorne ist −Y. lang = bodenlanges Kleid; rock_schwung = Saum hebt sich zur Seite (Tanz)."""
    g = Gruppe('person')
    st, ha, hu = F(kleid), B.farbe(*WF.HAUT[haut]), B.farbe(*WF.HAAR[haar])
    t = schritt
    for q in (-1, 1):  # Beine, Sandalen
        dicht(g, [(q * .13, 0, .42), (q * .14, q * t * .6, .22), (q * .14, q * t, .07)], [.095, .085, .075], ha)
        A.dazu(g, kugel((q * .14, q * t - .06, .06), (.10, .16, .07)), F('leder'), True)
    A.dazu(g, drehkoerper([(.34 if frau else .30, .28), (.31, .42), (.25, .66), (.26, .84), (.15, .98)], stauch=(1, .80)), st, True)
    if lang:  # bodenlanges Kleid, unten weit
        rock = drehkoerper([(.42 + .08 * rock_schwung, .03), (.38, .14), (.31, .36), (.27, .55), (.26, .66)], falten=7 if rock_falten else 0, tiefe=rock_falten, stauch=(1, .82))
        if rock_schwung:
            rock.rotation_euler = (0, rock_schwung * .35, 0)
            rock.location = (-rock_schwung * .06, 0, .04 * abs(rock_schwung))
        A.dazu(g, rock, st, True)
        if saum:
            r2 = ring((0, 0, .06), .41 + .08 * rock_schwung, .03, stauch=(1, .82, 1))
            r2.rotation_euler, r2.location = rock.rotation_euler, rock.location
            A.dazu(g, r2, F(saum), True)
    elif saum:
        A.dazu(g, ring((0, 0, .30), .30, .025, stauch=(1, .80, 1)), F(saum), True)
    if guertel:
        A.dazu(g, ring((0, 0, .60), .265, .042, stauch=(1, .80, 1)), F(guertel), True)
        A.dazu(g, kugel((0, -.215, .60), (.06, .03, .055)), F('gold'), True)
    A.dazu(g, kugel((0, -.02, 1.20), (.245, .235, .25), 26), ha, True)
    for q in (-1, 1):
        WF.auge(g, q * .092, -.240, 1.22, .034)
        A.dazu(g, kugel((q * .085, -.262, 1.235), (.011, .006, .011), 8), A.mat('#ffffff', .3, leucht=.4), True)
        A.dazu(g, rohr([(q * .05, -.252, 1.335), (q * .10, -.255, 1.352), (q * .15, -.236, 1.348)], [.018, .02, .016], 6), hu, True)
        A.dazu(g, kugel((q * .24, -.01, 1.18), (.045, .05, .07)), ha, True)
        A.dazu(g, kugel((q * .15, -.205, 1.13), (.045, .015, .03), 10), A.mat('#ff8a7a', .6), True)  # rote Bäckchen
    A.dazu(g, kugel((0, -.270, 1.155), (.042, .045, .042)), ha, True)
    if mund == 'lachen':
        dicht(g, [(-.085, -.232, 1.098), (-.045, -.252, 1.068), (0, -.258, 1.060), (.045, -.252, 1.068), (.085, -.232, 1.098)], [.014, .024, .027, .024, .014], A.mat('#7a1e26', .5))
    elif mund == 'singen':
        A.dazu(g, kugel((0, -.245, 1.07), (.05, .03, .045), 16), A.mat('#7a1e26', .5), True)
    else:
        dicht(g, [(-.06, -.248, 1.075), (0, -.262, 1.055), (.06, -.248, 1.075)], [.014, .016, .014], 'fell')
    if tuch:
        A.dazu(g, WF.tier(kugel((0, .045, 1.27), (.285, .265, .235)), kugel((0, .16, 1.05), (.22, .13, .25))), F(tuch), True)
        A.dazu(g, ring((0, .01, 1.36), .262, .028, (math.radians(-8), 0, 0), (1, .96, 1)), F('gold' if tuch != 'gold' else 'weinrot'), True)
    else:
        hk = [kugel((0, .05, 1.30), (.268, .245, .205)), kugel((-.10, -.12, 1.42), (.15, .12, .08)), kugel((.10, -.12, 1.41), (.13, .12, .08))]
        if frau:
            hk += [kugel((0, .15, 1.08), (.24, .13, .28))] + [kugel((q * .22, .06, 1.06), (.075, .12, .22)) for q in (-1, 1)]
        A.dazu(g, WF.tier(*hk), hu, True)
    if schleier:
        def sch(u, v):
            w = math.pi * (-.04 + 1.08 * u)
            r = .27 + .24 * v ** .9
            return Vector((r * math.cos(w), .03 + r * math.sin(w) * .85 + .05 * v, 1.47 - .86 * v + .045 * math.sin(u * 13) * v))
        A.dazu(g, flaeche(sch, 24, 10, .018), A.mat('#fbf6ff', .5, leucht=.12), True)
    if kranz:
        for k in range(14):
            w = 2 * math.pi * k / 14
            p = (.255 * math.cos(w), -.02 + .235 * math.sin(w), 1.36 + .02 * math.sin(w))
            if k % 2:
                A.dazu(g, kugel(p, (.06, .06, .04), 12, (0, 0, w)), F('blatt'), True)
            else:
                A.dazu(g, kugel(p, (.055, .055, .05), 12), F(kranz[(k // 2) % len(kranz)]), True)
                A.dazu(g, kugel((p[0] * 1.06, p[1] * 1.06 - .01, p[2] + .02), .02, 8), F('gold'), True)
    if bart:
        A.dazu(g, WF.tier(kugel((0, -.17, 1.02), (.18, .11, .13)), *[kugel((q * .19, -.07, 1.10), (.065, .11, .12)) for q in (-1, 1)], *[kugel((q * .06, -.245, 1.095), (.07, .04, .032), 14, (0, q * .3, 0)) for q in (-1, 1)]), hu, True)
    arme = arme or {}
    for q in (-1, 1):
        ell, hand = arme.get(q, ((q * .36, -.04, .66), (q * .30, -.16, .50)))
        A.dazu(g, rohr([(q * .22, 0, .84), ell, Vector(ell).lerp(Vector(hand), .7)], [.095, .085, .078], 6), st, True)
        A.dazu(g, kugel(hand, (.075, .075, .075), 16), ha, True)
    if kind:
        g.leer.scale = (.75, .75, .75)
    return g


def lokal(pos, dreh, p):
    """Weltpunkt p in die Koordinaten einer Figur bei pos mit Drehung dreh (Grad) umrechnen."""
    return tuple(Matrix.Rotation(-math.radians(dreh), 3, 'Z') @ (Vector(p) - Vector(pos)))


def strauss(g, p, s=1.0, saat=0):
    """Brautstrauß: Blüten in Rosa, Creme, Flieder auf grünem Bett, Bänder."""
    P = Vector(p)
    A.dazu(g, kugel(tuple(P), (.13 * s, .11 * s, .09 * s), 16), F('blatt2'), True)
    for k, (x, z, f) in enumerate(((0, .06, 'rosa'), (-.09, .02, 'creme'), (.09, .03, 'flieder'), (-.04, -.05, 'creme'), (.06, -.05, 'rosa'))):
        bluete(g, tuple(P + Vector((x * s, -.08 * s, z * s))), f, .62 * s)
    for j, m in enumerate(('weinrot', 'gold')):
        dicht(g, [P + Vector((0, -.02 * s, -.08 * s)), P + Vector(((-.04 + .08 * j) * s, -.05 * s, -.22 * s)), P + Vector(((.02 + .04 * j) * s, -.05 * s, -.34 * s))], [.022 * s, .02 * s, .016 * s], m)


def braeutigam(arme, schritt=0.0):
    g = person('weinrot', 'schwarz', 'mittel', arme, schritt, bart=True, tuch='creme', guertel='gold', saum='gold')
    dicht(g, [(.22, -.03, .96), (.05, -.22, .78), (-.20, -.14, .58)], [.055, .055, .055], 'gold')  # Schärpe
    return g


def braut(arme, schwung=0.0, falten=.0):
    g = person('braut', 'braun', 'hell', arme, frau=True, lang=True, kranz=('rosa', 'creme', 'flieder'), schleier=True, guertel='gold', saum='gold',
               rock_schwung=schwung, rock_falten=falten)
    return g


def brautpaar_teil(winken=False):
    """Brautpaar Hand in Hand: Bräutigam (weinrot, Kopftuch) links, Braut (weiß, Schleier, Blumenkranz, Strauß) rechts."""
    g = Gruppe('paar')
    mitte = (0, -.30, .80)
    bm, bw = (-.34, 0, 0), (.34, 0, 0)
    am = {1: (lokal(bm, 10, (-.08, -.20, .70)), lokal(bm, 10, (-.05, -.30, .79))),  # Hände nebeneinander, sonst flimmern zwei Kugeln ineinander
          -1: (((-.44, -.05, 1.10), (-.47, -.08, 1.36)) if winken else ((-.36, -.06, .66), (-.30, -.18, .50)))}
    aw = {-1: (lokal(bw, -10, (.08, -.20, .70)), lokal(bw, -10, (.05, -.34, .83))), 1: ((.34, -.24, .74), (.16, -.40, .86))}
    m = braeutigam(am)
    m.setzen(*bm, 10)
    m.leer.parent = g.leer
    w = braut(aw)
    strauss(w, (.14, -.46, .92), 1.0)
    w.setzen(*bw, -10)
    w.leer.parent = g.leer
    return g


def diener_figur(arme, schritt=0.0, kleid='tuerkis'):
    """Diener: kurzer Kittel, Schürze, Kopftuch (wie die Diener bei der Hochzeit)."""
    g = person(kleid, 'schwarz', 'mittel', arme, schritt, tuch='creme', guertel='leder')
    A.dazu(g, drehkoerper([(.33, .26), (.30, .44), (.27, .58)], stauch=(1, .82), zu=False), F('creme'), True)  # Schürze (vorn sichtbar)
    return g


def diener_deko():
    """Diener mit einem Steinkrug auf der Schulter."""
    g = diener_figur({1: ((.50, -.04, 1.04), (.52, -.08, 1.42)), -1: ((-.38, -.06, .70), (-.30, -.20, .54))})
    k = steinkrug_teil(.70, .23, 'krugstein')
    setze(g, k, (.46, .08, 1.22), 1.0, (0, math.radians(14), 0))
    return g


def gast():
    """Fröhlicher Gast prostet mit dem Becher."""
    g = person('orange', 'braun', 'mittel', {-1: ((-.44, -.04, 1.00), (-.42, -.12, 1.36)), 1: ((.38, -.16, .74), (.12, -.30, .66))}, bart=True, tuch='gelb', saum='weinrot')
    becher(g, (-.42, -.16, 1.40), .85)
    return g


def musikant_floete():
    """Musikant mit Flöte schräg nach rechts unten, Kopftuch."""
    g = person('lila', 'schwarz', 'mittel', {-1: ((-.26, -.30, .84), (.13, -.43, .93)), 1: ((.46, -.24, .70), (.28, -.52, .80))}, tuch='gold', mund='zu', saum='gold')
    f = floete_teil('blau')
    a, e = Vector((0, -.30, 1.06)), Vector((.40, -.58, .70))
    d = (e - a).normalized()
    setze(g, f, tuple((a + e) / 2), .62, tuple(d.to_track_quat('X', 'Z').to_euler()))
    return g


def musikant_leier():
    """Musikant mit Leier im linken Arm, rechte Hand zupft (fürs Minispiel nach rechts gedreht)."""
    g = person('weinrot', 'braun', 'mittel', {1: ((.44, -.14, .70), (.34, -.40, .58)), -1: ((-.32, -.26, .80), (.10, -.50, .78))}, bart=True, mund='singen', guertel='gold', saum='gold')
    l = leier_teil()
    setze(g, l, (.22, -.40, .40), .72, (math.radians(-6), math.radians(-16), math.radians(-6)))
    return g


def tanzpaar(s_rock=1.0):
    """Tanzendes Paar: Arme hoch, innen die Hände gefasst, ihr Rock schwingt."""
    g = Gruppe('tanz')
    pm, pw = (-.40, 0, 0), (.40, .02, .03)
    dm, dw = 24, -26
    hand = (0, -.22, 1.48)
    am = {1: (lokal(pm, dm, (-.14, -.16, 1.18)), lokal(pm, dm, hand)), -1: ((-.44, -.02, 1.08), (-.52, -.06, 1.50))}
    aw = {-1: (lokal(pw, dw, (.14, -.16, 1.18)), lokal(pw, dw, hand)), 1: ((.46, -.04, 1.06), (.56, -.08, 1.46))}
    m = person('blau', 'schwarz', 'mittel', am, .18, bart=True, tuch=None, guertel='gold', saum='gold')
    m.setzen(*pm, dm)
    m.leer.parent = g.leer
    w = person('rosa', 'braun', 'hell', aw, 0, frau=True, lang=True, kranz=('creme', 'gelb'), guertel='gold', saum='gold', rock_schwung=.55 * s_rock, rock_falten=.10)
    w.setzen(*pw, dw)
    w.leer.parent = g.leer
    return g


# ---------- Gebäude ----------
def baldachin(paar=False):
    """Hochzeitsbaldachin: rundes Podest, roter Teppich, vier Stangen mit Ranken, Stoffdach mit Lappen und Quasten, Girlanden,
    Lampions, Kreuz obendrauf."""
    g = Gruppe('baldachin')
    # Podest mit zwei Stufen vorn
    A.dazu(g, drehkoerper([(1.55, 0), (1.58, .10), (1.52, .22)], seg=72, stauch=(1, .78)), F('kalk'), True)
    A.dazu(g, ring((0, 0, .22), 1.50, .045, stauch=(1, .78, 1)), F('gold'), True)
    for i in range(2):
        block(g, [((0, -1.22 - .22 * i, .15 - .075 * i), (1.0 + .2 * i, .30, .30 - .15 * i), (0, 0, 0))], 'kalk2' if i else 'kalk', .05)
    # Teppich vom Weg bis in die Mitte
    block(g, [((0, -.35, .235), (.78, 1.65, .03), (0, 0, 0))], 'weinrot', .012)
    block(g, [((0, -1.22, .315), (.78, .30, .03), (0, 0, 0)), ((0, -1.44, .165), (.78, .26, .03), (0, 0, 0)), ((0, -2.0, .02), (.78, .85, .03), (0, 0, 0))], 'weinrot', .012)
    for x in (-.37, .37):
        block(g, [((x, -.35, .25), (.05, 1.65, .02), (0, 0, 0)), ((x, -2.0, .035), (.05, .85, .02), (0, 0, 0))], 'gold', .008)
    for i in range(8):  # Fransen vorn
        dicht(g, [(-.33 + .094 * i, -2.42, .03), (-.33 + .094 * i, -2.50, .01)], [.014, .012], 'gold')
    # Blütenblätter auf dem Teppich
    q = random.Random(3)
    for i in range(16):
        x, y = q.uniform(-.34, .34), q.uniform(-2.35, .3)
        z = .26 if y > -1.05 else (.33 if y > -1.37 else (.18 if y > -1.57 else .045))
        A.dazu(g, kugel((x, y, z), (.05, .035, .012), 10, (0, 0, q.uniform(0, 3))), F(('rosa', 'creme', 'flieder')[i % 3]), True)
    # vier Stangen mit Ranken
    H = 2.55
    for x in (-1.05, 1.05):
        for y in (-.62, .72):
            dicht(g, [(x, y, .2), (x, y, H)], [.085, .075], 'holzhell')
            A.dazu(g, kugel((x, y, H + .05), .11, 16), G('gold', .3), True)
            ranke_um(g, x, y, .25, H - .15, .09, 2.6, saat=int(3 + x * 2 + y * 3))
    # Stoffdach: acht Bahnen Creme/Weinrot, Zeltspitze in der Mitte
    a, b, zt, top = 1.22, .92, H + .02, H + .62

    def rand_pt(w):
        c, s = math.cos(w), math.sin(w)
        k = 1 / max(abs(c) / a, abs(s) / b)
        return Vector((c * k, .05 + s * k, 0))
    for i in range(8):
        w0, w1 = 2 * math.pi * i / 8 - math.pi / 8, 2 * math.pi * (i + 1) / 8 - math.pi / 8

        def dach(u, v, w0=w0, w1=w1):
            p = rand_pt(w0 + (w1 - w0) * u) * v
            return Vector((p.x, p.y if v > 0 else .05, zt + (top - zt) * (1 - v) ** 1.4 - .10 * math.sin(math.pi * v) * (.5 + .5 * math.sin(math.pi * u)) + .02))
        A.dazu(g, flaeche(dach, 10, 12, .05), F('creme' if i % 2 else 'weinrot'), True)
    # Lappen rundum (vorn und seitlich sichtbar) mit Quasten
    ecken = [Vector((-a, .05 - b, 0)), Vector((a, .05 - b, 0)), Vector((a, .05 + b, 0)), Vector((-a, .05 + b, 0))]
    for k in range(4):
        p0, p1 = ecken[k], ecken[(k + 1) % 4]
        n = 6 if k % 2 == 0 else 5
        for j in range(n):
            def lappen(u, v, p0=p0, p1=p1, j=j, n=n):
                p = p0.lerp(p1, (j + u) / n)
                return Vector((p.x * 1.02, (p.y - .05) * 1.02 + .05, zt + .02 - v * .30 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .95))))
            A.dazu(g, flaeche(lappen, 10, 5, .04), F('gold' if j % 2 else 'weinrot'), True)
            pq = p0.lerp(p1, (j + .5) / n)
            A.dazu(g, kugel((pq.x * 1.03, (pq.y - .05) * 1.03 + .05, zt - .33), (.05, .05, .07), 12), F('gold' if j % 2 == 0 else 'weinrot'), True)
    dicht(g, [(0, .05, top - .05), (0, .05, top + .22)], [.07, .05], 'gold')
    A.dazu(g, kugel((0, .05, top + .22), .09, 16), G('gold', .3), True)
    kreuz(g, 0, .05, top + .26, .70)
    # Girlande vorn und seitlich, Lampions an den Ecken
    girlande(g, (-1.05, -.70, H - .18), (1.05, -.70, H - .18), .42, 1.0, 9, saat=1)
    for x in (-1.05, 1.05):
        girlande(g, (x * 1.0, -.62, H - .25), (x, .72, H - .25), .22, .8, 4, baender=False, saat=2 + int(x > 0))
    for x, y, i in ((-1.30, -.92, 0), (1.30, -.92, 2), (-1.30, .98, 1), (1.30, .98, 3)):
        dicht(g, [(x * .82, y * .70 + .05 * (y > 0), zt + .02), (x, y, zt - .05), (x, y, zt - .22)], [.012, .012, .012], 'dunkel')
        lampion(g, (x, y, zt - .42), 1.15, i, 7)
    # zwei Blumenvasen vorn und Lampions am Pfahl
    for x in (-1.18, 1.18):
        A.dazu(g, drehkoerper([(.10, 0), (.20, .12), (.18, .30), (.11, .42), (.15, .50)], p=(x, -.95, .22)), F('ton'), True)
        A.dazu(g, ring((x, -.95, .44), .14, .025), F('gold'), True)
        for k, (dx, dy, dz) in enumerate(((0, 0, .78), (-.12, -.04, .70), (.12, -.04, .70), (-.06, -.10, .62), (.07, -.10, .64))):
            dicht(g, [(x, -.95, .70), (x + dx, -.95 + dy, .22 + dz - .04)], [.015, .012], 'blatt2')
            bluete(g, (x + dx, -.97 + dy, .22 + dz), BLUETEN[(k + int(x > 0)) % 4], .85)
    if paar:
        p = brautpaar_teil()
        setze(g, p, (0, .05, .23), 1.05)
    return g


def laternenpfahl(g, x, y, h=1.6, s=1.0, i=0):
    """Holzpfahl mit Querholz, daran zwei Lampions."""
    dicht(g, [(x, y, 0), (x, y, h)], [.075 * s, .065 * s], 'holz2')
    A.dazu(g, kugel((x, y, h + .04 * s), .08 * s, 14), G('gold', .3), True)
    dicht(g, [(x - .30 * s, y, h - .14 * s), (x + .30 * s, y, h - .14 * s)], [.045 * s, .045 * s], 'holz3')
    for q in (-1, 1):
        A.dazu(g, kugel((x + q * .31 * s, y, h - .14 * s), .05 * s, 12), G('gold', .3), True)
        dicht(g, [(x + q * .27 * s, y, h - .17 * s), (x + q * .27 * s, y, h - .27 * s)], [.01 * s, .01 * s], 'dunkel')
        lampion(g, (x + q * .27 * s, y, h - .45 * s), s * 1.05, i + (q > 0), 9)


def buehne():
    """Musikantenbühne: Holzbühne mit Stufen, Rahmen mit Lampions und Kreuz, Weinranken; Leier, Trommeln, Tamburin, Flöten."""
    g = Gruppe('buehne')
    zb, x0, x1, y0, y1 = .50, -1.55, 1.55, -.70, .80
    for k, m in enumerate(('holz3', 'holz', 'holzhell')):
        block(g, [((x0 + (x1 - x0) * (i + .5) / 9, (y0 + y1) / 2, zb), ((x1 - x0) / 9 * .97, y1 - y0, .14), (0, 0, 0)) for i in range(9) if i % 3 == k], m)
    block(g, [((x, y, zb / 2 - .02), (.16, .16, zb), (0, 0, 0)) for x in (x0 + .12, x1 - .12, 0) for y in (y0 + .1, y1 - .1)], 'dunkel')
    block(g, [(((x0 + x1) / 2, y0 - .05, zb - .10), (x1 - x0 + .06, .10, .14), (0, 0, 0))], 'weinrot', .03)
    for i in range(9):
        A.dazu(g, kugel((x0 + .17 + i * (x1 - x0 - .34) / 8, y0 - .11, zb - .10), (.05, .025, .05), 10), G('gold', .3), True)
    block(g, [((0, y0 - .18 - .20 * i, (zb - .13) - .17 * i), (1.0, .24, .12), (0, 0, 0)) for i in range(2)], 'holz3')
    block(g, [((0, y0 - .18 - .20 * i, (zb - .13) / 2 - .17 * i / 2), (.90, .16, (zb - .13) - .17 * i), (0, 0, 0)) for i in range(2)], 'holz2')
    # Teppich auf der Bühne
    block(g, [((.05, .10, zb + .08), (1.9, 1.05, .03), (0, 0, 0))], 'weinrot', .015)
    block(g, [((.05, .10, zb + .085), (1.65, .82, .03), (0, 0, 0))], 'flieder', .015)
    # Rahmen hinten mit Ranken, Lampions und Kreuz
    for x in (x0 + .18, x1 - .18):
        pfosten(g, x, y1 - .10, 2.75, .085)
        ranke_um(g, x, y1 - .10, zb, 2.6, .095, 2.4, saat=int(x > 0) + 5)
    dicht(g, [(x0 + .05, y1 - .10, 2.58), (x1 - .05, y1 - .10, 2.58)], [.08, .08], 'holz3')
    block(g, [((0, y1 - .10, 2.80), (.16, .16, .40), (0, 0, 0))], 'dunkel')
    kreuz(g, 0, y1 - .10, 2.92, .72)
    lampionkette(g, (x0 + .18, y1 - .16, 2.46), (x1 - .18, y1 - .16, 2.46), .42, 6, 1.0, 0, 6)
    girlande(g, (x0 + .18, y1 - .02, 2.66), (x1 - .18, y1 - .02, 2.66), .16, .85, 10, baender=False, saat=4)
    for k in range(3):  # Trauben am Querbalken
        traube(g, (-.95 + .95 * k, y1 - .22, 2.50), .55, reihen=4, saat=k, blattdreh=.3 * k)
    # Leier links (groß), Trommeln rechts, Tamburin lehnt, Flöten auf dem Hocker
    setze(g, leier_teil(), (-.95, .25, zb + .09), 1.05, (0, 0, math.radians(8)))
    trommel_fass(g, .70, .30, zb + .09, .30, .62, 'weinrot')
    setze(g, trommel_teil('tuerkis'), (1.18, -.10, zb + .09), .78, (0, 0, 0))
    setze(g, tamburin_teil(), (.30, -.22, zb + .42), .60, (math.radians(-28), math.radians(12), math.radians(-12)))
    block(g, [((-.25, -.22, zb + .30), (.42, .32, .07), (0, 0, 0))], 'holz3', .02)
    for x in (-.40, -.10):
        block(g, [((x, -.22, zb + .15), (.06, .24, .22), (0, 0, 0))], 'holz2', .01)
    setze(g, floete_teil('blau'), (-.25, -.24, zb + .38), .45, (0, 0, math.radians(18)))
    setze(g, floete_teil('gelb', 'weinrot'), (-.25, -.20, zb + .44), .42, (0, 0, math.radians(-14)))
    for x in (x0 + .12, x1 - .12):
        dicht(g, [(x, y0 + .02, zb), (x, y0 + .02, 1.85)], [.06, .05], 'holz2')
        A.dazu(g, kugel((x, y0 + .02, 1.88), .07, 12), G('gold', .3), True)
        dicht(g, [(x, y0 + .02, 1.74), (x - .22 * (1 if x > 0 else -1), y0 + .02, 1.74)], [.035, .035], 'holz3')
        xl = x - .20 * (1 if x > 0 else -1)
        dicht(g, [(xl, y0 + .02, 1.72), (xl, y0 + .02, 1.62)], [.01, .01], 'dunkel')
        lampion(g, (xl, y0 + .02, 1.44), 1.1, int(x > 0) * 2 + 1, 8)
    return g


def brunnen():
    """Dorfbrunnen: runder Steinbrunnen mit Wasser, Holzgestell mit Ziegeldach und Seilwinde, Eimer, große Krüge, Trog."""
    g = Gruppe('brunnen')
    cx, cy, R = -.25, .10, .80
    # Pflaster rund um den Brunnen
    A.dazu(g, drehkoerper([(1.45, 0), (1.48, .04), (1.42, .08)], seg=64, p=(cx, cy, 0), stauch=(1.25, .85)), F('pflaster2'), True)
    q = random.Random(2)
    for k, m in enumerate(('pflaster', 'kalk2')):
        l = []
        for i in range(24):
            w = 2 * math.pi * i / 24
            if (i + k) % 2:
                continue
            r = 1.18
            l.append(((cx + r * math.cos(w) * 1.25, cy + r * math.sin(w) * .85, .08), (.34, .30, .05), (0, 0, w + q.uniform(-.2, .2))))
        block(g, l, m, .03)
    # Steinring in drei Lagen
    for k in range(3):
        l1, l2 = [], []
        for i in range(12):
            w = 2 * math.pi * (i + .5 * (k % 2)) / 12
            p = (cx + R * math.cos(w), cy + R * math.sin(w), .14 + .19 + .25 * k)
            (l1 if (i + k) % 2 else l2).append((p, (2 * math.pi * R / 12 * .94, .32, .23), (0, 0, w + math.pi / 2)))
        block(g, l1, 'kalk', .05)
        block(g, l2, 'kalk2', .05)
    A.dazu(g, ring((cx, cy, .96), R, .17, stauch=(1, 1, .55)), F('pflaster'), True)
    A.dazu(g, kugel((cx, cy, .80), (R - .12, R - .12, .02), 48), A.mat('#2c9ccc', .2, leucht=.15), True)
    A.dazu(g, kugel((cx - .12, cy - .1, .81), (.24, .06, .012), 16), A.mat('#c8f4ff', .2, leucht=.4), True)
    # Gestell mit Winde
    for s in (-1, 1):
        x = cx + s * (R + .12)
        block(g, [((x, cy, 1.35), (.18, .18, 2.7), (0, 0, 0))], 'holz2', .03)
    ax = cx + R + .32
    dicht(g, [(cx - R - .10, cy, 1.85), (ax, cy, 1.85)], [.08, .08], 'holz3')
    for i in range(6):
        A.dazu(g, ring((cx - .25 + .10 * i, cy, 1.85), .10, .03, (0, math.pi / 2, 0)), F('seil'), True)
    dicht(g, [(ax, cy, 1.85), (ax + .05, cy - .02, 1.55), (ax + .05, cy - .25, 1.55)], [.04, .04, .045], 'dunkel')
    dicht(g, [(cx + .05, cy - .08, 1.82), (cx + .05, cy - .08, 1.25)], [.018, .018], 'seil')
    eimer(g, cx + .05, cy - .08, .95, .80)
    # Ziegeldach (Satteldach) mit Kreuz
    for s in (-1, 1):
        def dach(u, v, s=s):
            return Vector((cx - R - .45 + (2 * R + .90) * u, cy + s * .80 * v, 2.95 - .55 * v))
        A.dazu(g, flaeche(dach, 8, 4, .08), F('ziegel2'), True)
        for k in range(4):
            dicht(g, [(cx - R - .45, cy + s * .80 * (k + .5) / 4, 2.95 - .55 * (k + .5) / 4 + .07), (cx + R + .45, cy + s * .80 * (k + .5) / 4, 2.95 - .55 * (k + .5) / 4 + .07)], [.07, .07], 'ziegel' if k % 2 else 'ziegel2')
    dicht(g, [(cx - R - .5, cy, 2.98), (cx + R + .5, cy, 2.98)], [.09, .09], 'ziegel')
    for s in (-1, 1):
        A.dazu(g, A.platte([(cx + s * (R + .12) - .1, 2.62), (cx + s * (R + .12) + .1, 2.62), (cx + s * (R + .12), 2.96)], cy - .09, .18, .02), F('holz2'), True)
    kreuz(g, cx, cy, 3.0, .62)
    lampion(g, (cx - R - .30, cy - .70, 2.12), 1.05, 1, 8)
    dicht(g, [(cx - R - .30, cy - .70, 2.48), (cx - R - .30, cy - .70, 2.30)], [.012, .012], 'dunkel')
    lampion(g, (cx + R + .30, cy - .70, 2.12), 1.05, 3, 8)
    dicht(g, [(cx + R + .30, cy - .70, 2.48), (cx + R + .30, cy - .70, 2.30)], [.012, .012], 'dunkel')
    # Krüge, Eimer, Trog
    steinkrug(g, (1.20, -.15, .08), 1.0, h=1.0, r=.36)
    steinkrug(g, (1.55, .38, .0), 1.0, h=1.1, r=.38, band='weinrot')
    setze(g, henkelkrug_teil('ton', 'tuerkis'), (1.05, -.72, .08), 1.25, (0, 0, math.radians(200)))
    eimer(g, -1.45, -.55, .08, .95)
    eimer(g, .55, -.90, .08, .85, wasser=True)
    block(g, [((-1.55, .55, .22), (.55, 1.0, .40), (0, 0, 0))], 'pflaster2', .06)
    A.dazu(g, kugel((-1.55, .55, .43), (.20, .40, .015), 24), A.mat('#2c9ccc', .2, leucht=.15), True)
    blumen_streu(g, [(-1.0, -.95), (-.65, -1.05), (1.65, -.55), (.20, -1.10)], 2, 1.2)
    return g


def eimer(g, x, y, z, s=1.0, wasser=False):
    A.dazu(g, drehkoerper([(.15 * s, 0), (.19 * s, .30 * s)], p=(x, y, z)), F('holz'), True)
    for zz in (.05, .25):
        A.dazu(g, ring((x, y, z + zz * s), (.155 + .13 * zz) * s, .022 * s), F('dunkel'), True)
    A.dazu(g, ring((x, y, z + .30 * s), .19 * s, .02 * s, (0, math.pi / 2, 0), (1, 1, 1.4)), F('dunkel'), True)
    if wasser:
        A.dazu(g, kugel((x, y, z + .27 * s), (.17 * s, .17 * s, .01), 20), A.mat('#2c9ccc', .2, leucht=.15), True)


def weinlaube():
    """Weinlaube: Pergola mit Weinranken und Trauben, Pult mit offener Schriftrolle, Öllampe, Bank, Kissen, Steinplatten."""
    g = Gruppe('laube')
    # Steinplatten
    l1, l2 = [], []
    for i in range(5):
        for j in range(3):
            (l1 if (i + j) % 2 else l2).append(((-1.36 + .68 * i, -.55 + .62 * j, .04), (.64, .58, .08), (0, 0, .03 * ((i * 3 + j) % 3 - 1))))
    block(g, l1, 'pflaster', .03)
    block(g, l2, 'pflaster2', .03)
    # Pfosten, Balken
    H = 2.30
    for x in (-1.30, 1.30):
        for y in (-.70, .85):
            block(g, [((x, y, H / 2), (.16, .16, H), (0, 0, 0))], 'holz2', .03)
    for y in (-.70, .85):
        block(g, [((0, y, H + .08), (3.0, .14, .16), (0, 0, 0))], 'holz3', .03)
    for i in range(7):
        block(g, [((-1.38 + .46 * i, .07, H + .22), (.10, 1.95, .12), (0, 0, 0))], 'holz', .025)
    # Weinstöcke an den vorderen Pfosten
    for x in (-1.30, 1.30):
        s = -1 if x < 0 else 1
        pts = [(x + .12 * s, -.80, .05)] + [(x + (.10 + .05 * math.sin(k * 1.3)) * s * (1 - k / 9) , -.82 + .05 * math.cos(k * 1.7), .05 + H * k / 8) for k in range(1, 9)]
        dicht(g, pts, [.10, .09, .085, .08, .075, .07, .065, .06, .055], 'rebe')
        A.dazu(g, kugel((x + .12 * s, -.80, .05), (.18, .15, .08), 16), F('erde'), True)
    # Blätterdach: viele Weinblätter oben und an der Vorderkante hängend
    q = random.Random(7)
    for i in range(46):
        x, y = q.uniform(-1.55, 1.55), q.uniform(-.85, 1.0)
        blatt(g, (x, y, H + .30 + q.uniform(-.02, .10)), q.uniform(1.4, 1.9), q.uniform(-.6, .6), math.radians(q.uniform(55, 85)), q.uniform(-.5, .5), ('blatt', 'blatt2', 'blatt3')[i % 3])
    for i in range(16):
        x = -1.50 + 3.0 * (i + q.uniform(.1, .9)) / 16
        blatt(g, (x, -.86 - q.uniform(0, .06), H + .10 - q.uniform(0, .18)), q.uniform(1.3, 1.7), q.uniform(-.3, .3), math.radians(q.uniform(-10, 20)), q.uniform(-.6, .6), ('blatt', 'blatt3', 'blatt2')[i % 3])
    for i, x in enumerate((-1.10, -.32, .12, .90, 1.28)):  # Trauben hängen vorn herunter
        traube(g, (x, -.78, H - .02), .95 if i % 2 else 1.05, 'traube' if i != 2 else 'traubeg', 'traube2' if i != 2 else 'traubeg', 5, i, blatt_an=False)
    for x in (-.75, .55):
        traube(g, (x, .20, H - .02), .85, reihen=4, saat=x * 10, blatt_an=False)
    kreuz(g, 0, .07, H + .30, .66)
    block(g, [((0, .07, H + .32), (.30, .30, .12), (0, 0, 0))], 'holz3', .02)
    for i, x in enumerate((-.78, .52)):
        dicht(g, [(x, -.70, H), (x, -.70, H - .22)], [.012, .012], 'dunkel')
        lampion(g, (x, -.70, H - .42), 1.1, i * 2, 8)
    # Pult mit Schriftrolle
    A.dazu(g, drehkoerper([(.22, 0), (.13, .08), (.09, .40), (.15, .80)], p=(0, .25, .08)), F('holz2'), True)
    r = Matrix.Rotation(math.radians(38), 3, 'X')
    P = lambda x, y, z: Vector((0, .20, 1.0)) + r @ Vector((x, y, z))
    block(g, [(P(0, 0, 0), (.86, .56, .08), r)], 'holz3', .03)
    A.dazu(g, flaeche(lambda u, v: P(-.30 + .60 * u, -.23 + .46 * v, .06 + .02 * math.sin(math.pi * u)), 10, 4, .02), F('creme'), True)
    for x in (-.34, .34):
        A.dazu(g, rohr([P(x, -.27, .09), P(x, .27, .09)], [.065, .065], 8), F('creme'), True)
        for y in (-.30, .30):
            A.dazu(g, kugel(P(x, y, .09), (.055, .03, .055), 12), G('gold', .3), True)
    for i in range(4):
        dicht(g, [P(-.24, -.14 + .09 * i, .085), P(.22 - .05 * (i % 2), -.14 + .09 * i, .085)], [.012, .012], 'holz2')
    dicht(g, [P(0, .30, .10), P(.02, -.36, .10), P(.04, -.52, -.04)], [.022, .026, .022], 'weinrot')
    # Öllampe auf Ständer, Bank, Kissen, Krug
    dicht(g, [(.85, -.25, .08), (.85, -.25, .95)], [.05, .04], 'dunkel')
    A.dazu(g, drehkoerper([(.05, 0), (.20, .05), (.24, .10)], p=(.85, -.25, .93)), G('gold', .3), True)
    SP.oellampe(g, .80, -.27, 1.02, 1.25, 11)
    SP.bank(g, -1.15, -.25, .55, .08, 0)
    for x, f in ((-1.0, 'rot'), (-.45, 'lila')):
        SP.kissen(g, x, .55, .40, f, 1.0, .1)
    SP.kissen(g, -.62, -.55, .08, 'gelb', 1.25, .2)
    SP.krug(g, 1.05, .45, .08, 1.25, 'ton', 'gold')
    becher(g, (.72, .55, .08), .8)
    blumen_streu(g, [(-1.62, -.98), (1.62, -.98), (-1.75, .2), (1.78, .3)], 1, 1.2)
    return g


def festkueche():
    """Festküche: Lehmofen mit Glut, Kochtopf über dem Feuer, Theke mit Broten und Obstschalen, gestreiftes Sonnendach, Lampions."""
    g = Gruppe('kueche')
    block(g, [((0, .05, .04), (3.7, 2.2, .08), (0, 0, 0))], 'pflaster2', .03)
    # Lehmofen links
    ox, oy = -1.22, .22
    A.dazu(g, drehkoerper([(.82, 0), (.85, .35), (.72, .85), (.42, 1.22), (.15, 1.36), (.0, 1.38)], p=(ox, oy, .08)), F('lehm'), True)
    A.dazu(g, ring((ox, oy, 1.40), .16, .06), F('lehm2'), True)
    A.dazu(g, A.platte(bogen(ox, .12, .66, .60), oy - .90, .30, .04), F('ziegel2'), True)
    A.dazu(g, A.platte(bogen(ox, .15, .48, .46), oy - .93, .06, .01), A.mat('#ff7a1a', .5, leucht=1.6), 0)
    A.dazu(g, A.platte(bogen(ox, .15, .28, .28), oy - .94, .02, .01), A.mat('#ffd040', .5, leucht=2.0), 0)
    l = licht('POINT', (ox, oy - 1.2, .40), (0, 0, 0), 30, '#ff8a2a', .2)
    l.parent = g.leer
    for i in range(3):  # Holzscheite daneben
        dicht(g, [(ox - .95, oy - .70 + .18 * i, .16 + .12 * (i == 1)), (ox - .55, oy - .74 + .18 * i, .16 + .12 * (i == 1))], [.075, .075], 'holz2')
    dicht(g, [(ox + .70, oy - .40, .08), (ox + .52, oy - .62, 1.15)], [.03, .03], 'holz3')  # Brotschieber
    block(g, [((ox + .50, oy - .65, 1.20), (.24, .04, .20), (math.radians(-12), 0, math.radians(-20)))], 'holz3', .02)
    # Theke hinten mit Tuch, Broten, Obstschalen
    tx0, tx1, ty = -.42, 1.45, .42
    block(g, [(((tx0 + tx1) / 2, ty, .48), (tx1 - tx0, .62, .80), (0, 0, 0))], 'holz2')
    block(g, [(((tx0 + tx1) / 2, ty, .90), (tx1 - tx0 + .16, .74, .08), (0, 0, 0))], 'holz3', .03)
    block(g, [(((tx0 + tx1) / 2, ty - .32, .70), (tx1 - tx0 - .05, .05, .36), (0, 0, 0))], 'creme', .02)
    block(g, [(((tx0 + tx1) / 2, ty - .345, .62), (tx1 - tx0 - .05, .03, .10), (0, 0, 0))], 'weinrot', .01)
    for i in range(9):
        A.dazu(g, kugel((tx0 + .12 + i * (tx1 - tx0 - .24) / 8, ty - .36, .52), (.04, .02, .05), 10), F('gold'), True)
    for i, (x, y) in enumerate(((-.22, .08), (.05, -.06), (-.10, -.14))):
        SP.laib(g, (x, ty + y, .94), .55, (0, 0, i * 1.2), 'brot' if i % 2 else 'brot2')
    schale(g, (.48, ty - .02, .94), .85, saat=1)
    schale(g, (1.12, ty + .04, .94), .78, 'ton', 'gelb', saat=2)
    becher(g, (.82, ty - .22, .94), .5)
    becher(g, (1.38, ty - .22, .94), .5)
    # Kochstelle vorn rechts: Kupfertopf über dem Feuer
    kx, ky = .95, -.62
    B.feuer(g, kx, ky, .72)
    for i in range(3):
        w = i * 2 * math.pi / 3 + .5
        A.dazu(g, B.klotz((kx + .34 * math.cos(w), ky + .34 * math.sin(w), .22), (.15, .13, .14), i + 8), F('fels'))
    A.dazu(g, drehkoerper([(.20, 0), (.34, .10), (.36, .34), (.33, .44)], p=(kx, ky, .36)), F('kupfer'), True)
    A.dazu(g, ring((kx, ky, .80), .33, .035), F('kupfer'), True)
    for q in (-1, 1):
        A.dazu(g, ring((kx + q * .37, ky, .70), .07, .022, (math.pi / 2, 0, 0)), F('dunkel'), True)
    A.dazu(g, kugel((kx, ky, .79), (.30, .30, .02), 24), A.mat('#e8a050', .4), True)
    dicht(g, [(kx + .05, ky - .05, .78), (kx - .22, ky - .30, 1.15)], [.025, .02], 'holz3')
    # vorn links: Brotkorb und Krüge
    SP.brote_im_korb(g, (-.15, -.70, .08), .62, .3, 5, 0, 4)
    SP.krug(g, .30, -.95, .08, 1.30, 'ton', 'creme')
    steinkrug(g, (1.72, .0, .08), .78, h=1.0, r=.34)
    # Sonnendach weinrot/creme mit Kreuz, Lampions vorn
    cx = .50
    for s in (-1, 1):
        pfosten(g, cx + s * 1.10, -.22, 2.10, .07)
        pfosten(g, cx + s * 1.10, .86, 2.45, .07)
    SP.segel(g, cx - 1.25, cx + 1.25, .92, -.40, 2.46, 2.06, 6, ('weinrot', 'creme'), .26, .08, 'gelb')
    block(g, [((cx, .88, 2.62), (.17, .17, .38), (0, 0, 0))], 'dunkel')
    kreuz(g, cx, .88, 2.70, .70)
    for i, x in enumerate((cx - .70, cx + .05, cx + .78)):
        dicht(g, [(x, -.32, 1.88), (x, -.32, 1.74)], [.012, .012], 'dunkel')
        lampion(g, (x, -.32, 1.55), 1.15, i, 8)
    return g


def tanzplatz():
    """Tanzplatz: runder Platz aus hellen Steinen, Pfosten mit Lampion-Ketten, Mittelmast mit Kreuz, Bänke, Blütenblätter."""
    g = Gruppe('tanz')
    R, ry = 1.95, .86
    A.dazu(g, drehkoerper([(R + .05, 0), (R + .08, .05), (R, .10)], seg=80, stauch=(1, ry)), F('pflaster2'), True)
    q = random.Random(4)
    for ringnr, (r, n) in enumerate(((.38, 8), (.82, 14), (1.26, 20), (1.70, 26))):
        l1, l2 = [], []
        for i in range(n):
            w = 2 * math.pi * (i + .5 * (ringnr % 2)) / n
            (l1 if (i + ringnr) % 3 else l2).append(((r * math.cos(w), r * math.sin(w) * ry, .11), (2 * math.pi * r / n * .90, .38, .05), (0, 0, w + math.pi / 2)))
        for l, m in ((l1, 'pflaster'), (l2, 'kalk2')):
            ob = A.kisten(l)
            ob.modifiers['f'].width, ob.modifiers['f'].segments = .025, 2
            A.dazu(g, ob, F(m), True)
    A.dazu(g, drehkoerper([(.20, 0), (.22, .06)], seg=32, p=(0, 0, .10)), F('pflaster2'), True)
    # Mittelmast mit Kreuz und Lampion-Leinen zu den Pfosten
    H = 2.75
    dicht(g, [(0, .10, .1), (0, .10, H)], [.09, .07], 'holzhell')
    for k in range(3):
        A.dazu(g, ring((0, .10, .9 + .7 * k), .085, .03), F('gold'), True)
    A.dazu(g, kugel((0, .10, H + .02), .11, 16), G('gold', .3), True)
    kreuz(g, 0, .10, H + .06, .66)
    pf = []
    for i, w in enumerate((200, 245, 295, 340, 35, 90, 145)):
        a = math.radians(w)
        pf.append((R * 1.02 * math.cos(a), R * 1.02 * math.sin(a) * ry + .05, 1.70 + .15 * (math.sin(a) > 0)))
    for i, (x, y, h) in enumerate(pf):
        pfosten(g, x, y, h, .065)
        if y < 0:
            ranke_um(g, x, y, .1, h - .1, .08, 1.8, saat=i)
    for i, (x, y, h) in enumerate(pf):
        lampionkette(g, (0, .10, H - .35), (x, y, h - .05), .28, 3, .95, i, 4)
    # Bänke hinten, Blumentöpfe, Blütenblätter
    for w in (62, 118):
        a = math.radians(w)
        SP.bank(g, R * .82 * math.cos(a) - .38, R * .82 * math.cos(a) + .38, R * .82 * math.sin(a) * ry + .02, .10, a - math.pi / 2)
    for i in range(70):
        r, w = R * math.sqrt(q.uniform(0, .92)), q.uniform(0, 2 * math.pi)
        A.dazu(g, kugel((r * math.cos(w), r * math.sin(w) * ry, .145), (.055, .035, .012), 8, (0, 0, q.uniform(0, 3))), F(('rosa', 'creme', 'flieder', 'gelb', 'rosa')[i % 5]), True)
    for x in (-2.15, 2.15):
        A.dazu(g, drehkoerper([(.12, 0), (.24, .14), (.22, .34), (.26, .40)], p=(x, -.35, 0)), F('ton'), True)
        A.dazu(g, kugel((x, -.35, .38), (.22, .22, .06), 16), F('erde'), True)
        for k, (dx, dy) in enumerate(((0, 0), (-.10, -.06), (.10, -.05), (0, -.12))):
            dicht(g, [(x + dx, -.35 + dy, .38), (x + dx * 1.3, -.37 + dy, .62 + .06 * (k == 0))], [.015, .012], 'blatt2')
            bluete_oben(g, x + dx * 1.3, -.37 + dy, .63 + .06 * (k == 0), BLUETEN[(k + int(x > 0)) % 5], .95)
    return g


# ---------- Fahrzeug, Deko ----------
def rad(g, x, y, z, r=.42, s=1.0):
    A.dazu(g, ring((x, y, z), r, .075, (math.pi / 2, 0, 0)), F('holz2'), True)
    A.dazu(g, ring((x, y - .02, z), r + .01, .03, (math.pi / 2, 0, 0)), F('dunkel'), True)
    for k in range(6):
        w = k * math.pi / 3
        dicht(g, [(x, y, z), (x + r * math.cos(w), y, z + r * math.sin(w))], [.035, .03], 'holz3')
    A.dazu(g, kugel((x, y - .03, z), (.10, .08, .10), 16), G('gold', .3), True)


def karren():
    """Handwagen mit großen Krügen und Blumengirlande, vorn zieht ein Diener (schaut nach rechts)."""
    g = Gruppe('karren')
    zb = .62
    block(g, [((0, 0, zb), (1.75, .95, .12), (0, 0, 0))], 'holz3', .03)
    for s in (-1, 1):
        block(g, [((0, s * .46, zb + .20), (1.75, .07, .30), (0, 0, 0))], 'holz', .02)
        for x in (-.80, -.27, .27, .80):
            block(g, [((x, s * .47, zb + .18), (.08, .09, .40), (0, 0, 0))], 'holz2', .015)
    for x in (-.86, .86):
        block(g, [((x, 0, zb + .20), (.07, .95, .30), (0, 0, 0))], 'holz', .02)
    for s in (-1, 1):
        rad(g, -.15, s * .58, .45, .45)
    block(g, [((-.15, 0, .45), (.10, 1.10, .10), (0, 0, 0))], 'dunkel', .02)
    # Deichsel nach vorn, Diener hält die Enden
    pm, dm = (1.72, 0, 0), 90
    for s in (-1, 1):
        dicht(g, [(.80, s * .36, zb - .02), (1.40, s * .36, .70), (2.02, s * .36, .76)], [.045, .045, .04], 'holz2')
    sk = 1.12
    m = diener_figur({q: (tuple(Vector(lokal(pm, dm, (1.84, q * .42, .80))) / sk), tuple(Vector(lokal(pm, dm, (2.04, q * .36, .78))) / sk)) for q in (-1, 1)}, .20)
    m.setzen(*pm, dm, sk)
    m.leer.parent = g.leer
    # Ladung: zwei Steinkrüge, ein Tonkrug, Traubenkorb
    steinkrug(g, (-.42, .12, zb + .06), 1.0, h=1.05, r=.34, band='weinrot')
    steinkrug(g, (.28, .15, zb + .06), 1.0, h=.92, r=.32)
    setze(g, henkelkrug_teil('ton', 'gold'), (.55, -.25, zb + .06), 1.05, (0, 0, math.radians(160)))
    k = SP.korb(g, (-.52, -.25, zb + .06), .55, (0, 0, .3), r=.45, h=.36)
    for i, (x, y) in enumerate(((-.12, -.05), (.14, .06), (0, -.18))):
        traube(k, (x, y, .78), .80, reihen=4, saat=i, blatt_an=i == 0, ranke=False, seg=12)
    girlande(g, (-.86, -.52, zb + .34), (.86, -.52, zb + .34), .18, .85, 8, saat=3)
    return g


def weinstock(zwei=False):
    """Weinstock am Pfahl mit Querholz (zwei=True: breites Spalier mit zwei Pfählen und Drähten)."""
    g = Gruppe('wein')
    q = random.Random(5 if zwei else 2)
    A.dazu(g, kugel((0, 0, 0), (.55 if zwei else .38, .30, .10), 20), F('erde'), True)
    if not zwei:
        dicht(g, [(.10, .06, 0), (.10, .06, 1.95)], [.06, .05], 'holz3')
        dicht(g, [(-.65, .06, 1.72), (.85, .06, 1.72)], [.045, .045], 'holz3')
        st = [(0, 0, 0), (.08, 0, .40), (-.06, 0, .85), (.05, -.02, 1.30), (.0, -.02, 1.66)]
        dicht(g, st, [.12, .10, .095, .085, .07], 'rebe')
        for s in (-1, 1):
            dicht(g, [(0, -.02, 1.62), (s * .35, -.04, 1.80), (s * .72, -.05, 1.70)], [.06, .05, .035], 'rebe')
        pl = [(q.uniform(-.85, .95), q.uniform(-.22, .18), q.uniform(1.45, 2.15)) for _ in range(26)]
        tr = [(-.55, -.12, 1.62), (-.15, -.16, 1.58), (.35, -.14, 1.60), (.72, -.10, 1.62)]
    else:
        for x in (-1.0, 1.0):
            dicht(g, [(x, .06, 0), (x, .06, 1.70)], [.065, .055], 'holz3')
            A.dazu(g, kugel((x, .06, 1.73), .07, 12), F('holz2'), True)
        for z in (.95, 1.50):
            dicht(g, [(-1.0, .06, z), (1.0, .06, z)], [.012, .012], 'seil')
        dicht(g, [(0, 0, 0), (.06, 0, .45), (-.04, 0, .90)], [.12, .10, .09], 'rebe')
        for s in (-1, 1):
            dicht(g, [(-.04, 0, .90), (s * .45, -.02, .98), (s * .95, -.02, .95)], [.075, .06, .04], 'rebe')
            dicht(g, [(-.02, 0, .92), (s * .30, -.02, 1.30), (s * .85, -.02, 1.50)], [.06, .05, .035], 'rebe')
        pl = [(q.uniform(-1.15, 1.15), q.uniform(-.20, .18), q.uniform(.95, 1.85)) for _ in range(34)]
        tr = [(-.80, -.12, .92), (-.38, -.14, .95), (.12, -.14, .92), (.55, -.12, .95), (.92, -.10, .92), (-.60, -.12, 1.46), (.40, -.12, 1.48)]
    for i, (x, y, z) in enumerate(pl):
        blatt(g, (x, y, z), q.uniform(1.25, 1.6), q.uniform(-.5, .5), math.radians(q.uniform(-5, 40)), q.uniform(-.6, .6), ('blatt', 'blatt2', 'blatt3')[i % 3])
    for i, p in enumerate(tr):
        gruen = zwei and i in (1, 4)
        traube(g, p, .95 + .1 * (i % 2), 'traubeg' if gruen else 'traube', 'traubeg' if gruen else 'traube2', 5, i, blatt_an=False)
    blumen_streu(g, [(-.45, -.25), (.50, -.22)] if not zwei else [(-1.2, -.25), (1.2, -.25), (-.35, -.30)], 4, 1.0)
    return g


def tisch():
    """Festtafel: weißes Tuch mit weinrotem Läufer, Brote, Obstschalen, Trauben, Krug, Becher, Blumenvase; Bänke."""
    g = Gruppe('tisch')
    L, T, Z = 2.6, .95, .78
    for x in (-1.1, 1.1):
        for y in (-.32, .32):
            block(g, [((x, y, Z / 2), (.10, .10, Z), (0, 0, 0))], 'holz2', .02)
    block(g, [((0, 0, Z), (L, T, .08), (0, 0, 0))], 'holz3', .02)
    block(g, [((0, 0, Z + .05), (L + .06, T + .06, .04), (0, 0, 0))], 'creme', .02)
    for s in (-1, 1):  # Tuch hängt vorn und hinten herunter, unten gewellt
        A.dazu(g, flaeche(lambda u, v, s=s: Vector(((u - .5) * (L + .08), s * (T / 2 + .04), Z + .06 - .32 * v - .03 * math.sin(u * 30) * v)), 40, 4, .02), F('creme'), True)
    for s in (-1, 1):
        A.dazu(g, flaeche(lambda u, v, s=s: Vector((s * (L / 2 + .04), (u - .5) * (T + .08), Z + .06 - .32 * v - .03 * math.sin(u * 14) * v)), 14, 4, .02), F('creme'), True)
    block(g, [((0, 0, Z + .085), (L + .10, .34, .02), (0, 0, 0))], 'weinrot', .008)
    A.dazu(g, flaeche(lambda u, v: Vector(((u - .5) * .34, -T / 2 - .06, Z + .07 - .42 * v)), 4, 4, .02), F('weinrot'), True)
    for i in range(8):
        A.dazu(g, kugel((-1.2 + i * .343, -T / 2 - .07, Z - .27 + .01 * (i % 2)), (.035, .02, .035), 8), F('gold'), True)
    z = Z + .10
    schale(g, (-.55, .02, z), .75, saat=5)
    schale(g, (.62, .05, z), .70, 'ton', 'gelb', saat=6)
    for i, (x, y) in enumerate(((-1.05, -.15), (-.98, .18), (1.10, -.12))):
        SP.laib(g, (x, y, z), .55, (0, 0, i * 1.7), 'brot' if i % 2 else 'brot2')
    traube(g, (.05, -.20, z + .45), .70, reihen=4, saat=3, blatt_an=True)
    SP.krug(g, .18, .22, z, 1.25, 'ton', 'gold')
    for x, y in ((-.25, -.30), (.38, -.30), (-.85, -.32), (.95, -.30), (1.15, .25)):
        becher(g, (x, y, z), .55)
    A.dazu(g, drehkoerper([(.08, 0), (.15, .10), (.13, .25), (.08, .34), (.11, .40)], p=(-.20, .25, z)), G('blau', .3), True)
    for k, (dx, dz) in enumerate(((0, .70), (-.10, .62), (.10, .62), (0, .56))):
        dicht(g, [(-.20, .25, z + .36), (-.20 + dx, .24, z + dz)], [.012, .01], 'blatt2')
        bluete(g, (-.20 + dx, .22, z + dz), BLUETEN[k], .7)
    SP.bank(g, -1.1, 1.1, -.85, 0, 0)
    return g


def kruege6():
    """Sechs steinerne Wasserkrüge in einer Gruppe (Joh 2,6), einer mit Schöpfkelle."""
    g = Gruppe('kruege')
    for x, y, h, r in ((-.78, .35, 1.10, .36), (0, .42, 1.18, .38), (.78, .35, 1.08, .36)):
        steinkrug(g, (x, y, 0), 1.0, h=h, r=r)
    for i, (x, y, h, r) in enumerate(((-.48, -.40, .92, .33), (.32, -.42, .96, .34), (1.05, -.38, .82, .30))):
        steinkrug(g, (x, y, 0), 1.0, h=h, r=r, band='weinrot' if i == 1 else None)
    dicht(g, [(.32, -.42, .85), (.48, -.50, 1.25), (.55, -.52, 1.38)], [.03, .03, .03], 'holz3')
    A.dazu(g, kugel((.30, -.42, .80), (.10, .10, .06), 14), F('holz3'), True)
    return g


def girlande_deko():
    g = Gruppe('girlande')
    for x in (-1.1, 1.1):
        pfosten(g, x, 0, 1.75, .075)
        A.dazu(g, kugel((x, 0, .04), (.20, .16, .06), 14), F('fels'), True)
        for j, m in enumerate(('weinrot', 'gold')):
            dicht(g, [(x, -.06, 1.55 - .07 * j), (x + .03, -.07, 1.62 - .07 * j)], [.03, .03], m)
    girlande(g, (-1.1, -.04, 1.55), (1.1, -.04, 1.55), .42, 1.1, 10, saat=7)
    blumen_streu(g, [(-1.3, -.25), (-.85, -.20), (.90, -.22), (1.30, -.18)], 2, 1.0)
    return g


def brautpaar_deko():
    return brautpaar_teil(False)


def haus():
    """Kleines weißes Dorfhaus: Flachdach mit Brüstung, Holzbalken, Rundbogentür, Fenster leuchten, Außentreppe, Weinrebe, Kreuz."""
    g = Gruppe('haus')
    W, T, H = 1.70, 1.30, 1.45
    block(g, [((0, 0, H / 2), (W, T, H), (0, 0, 0))], 'kalk', .08)
    block(g, [((0, 0, H + .05), (W + .10, T + .10, .12), (0, 0, 0))], 'kalk2', .05)
    for s in (-1, 1):  # Brüstung
        block(g, [((s * (W / 2 - .02), 0, H + .22), (.10, T + .06, .24), (0, 0, 0))], 'kalk', .04)
    block(g, [((0, T / 2 - .02, H + .22), (W, .10, .24), (0, 0, 0)), ((-.35, -T / 2 + .02, H + .22), (W - .70, .10, .24), (0, 0, 0))], 'kalk', .04)
    for i in range(5):  # Balkenköpfe
        dicht(g, [(-.68 + .34 * i, -T / 2 + .02, H - .10), (-.68 + .34 * i, -T / 2 - .12, H - .10)], [.055, .055], 'holz2')
    # Tür und Fenster
    A.dazu(g, A.platte(bogen(-.25, 0, .58, .95), -T / 2 - .03, .08, .02), F('kalk2'), True)
    A.dazu(g, A.platte(bogen(-.25, .02, .46, .86), -T / 2 - .05, .06, .01), F('holz'), True)
    for k in range(3):
        block(g, [((-.40 + .15 * k, -T / 2 - .09, .40), (.025, .02, .74), (0, 0, 0))], 'holz2', .005)
    A.dazu(g, kugel((-.10, -T / 2 - .11, .45), .03, 8), G('gold', .3), True)
    for x, z in ((.45, .55),):
        B.fenster(g, x, -T / 2 - .01, z, .38, .45)
    # Außentreppe rechts aufs Dach
    for i in range(6):
        block(g, [((W / 2 + .20, -.55 + .20 * i, .13 * (i + 1)), (.36, .22, .26 * (i + 1)), (0, 0, 0))], 'kalk2' if i % 2 else 'kalk', .04)
    # Weinrebe an der linken Wand, Trauben, Blumentöpfe, Kreuz über der Tür
    dicht(g, [(-W / 2 + .12, -T / 2 - .08, 0), (-W / 2 + .18, -T / 2 - .08, .6), (-W / 2 + .10, -T / 2 - .08, 1.2), (-W / 2 + .35, -T / 2 - .10, 1.40), (.10, -T / 2 - .10, 1.42)], [.06, .05, .045, .04, .03], 'rebe')
    q = random.Random(3)
    for i in range(11):
        x = -W / 2 + .05 + .85 * i / 10
        z = .9 + .5 * min(1, i / 3)
        blatt(g, (x, -T / 2 - .13, z), 1.2, q.uniform(-.3, .3), math.radians(10), q.uniform(-.6, .6), ('blatt', 'blatt3', 'blatt2')[i % 3])
    traube(g, (-.55, -T / 2 - .16, 1.30), .75, reihen=4, saat=2, blatt_an=False)
    kreuz(g, .45, -T / 2 + .02, H + .33, .40)
    for x, f in ((.20, 'rosa'), (.70, 'flieder')):
        A.dazu(g, drehkoerper([(.10, 0), (.16, .14), (.17, .22)], p=(x, -T / 2 - .25, 0)), F('ton'), True)
        A.dazu(g, kugel((x, -T / 2 - .25, .26), (.18, .16, .10), 16), F('blatt2'), True)
        for k in range(3):
            bluete_oben(g, x - .07 + .07 * k, -T / 2 - .28 - .02 * (k % 2), .32 + .03 * (k == 1), f, .7)
    return g


def blumen_deko():
    g = Gruppe('blumen')
    q = random.Random(4)
    p = []
    for i in range(22):
        w, r = i * 2.4, .10 + .045 * i
        p.append((r * math.cos(w) * 1.15, r * math.sin(w) * .62))
    for i in range(9):
        w = i * 2 * math.pi / 9
        A.dazu(g, kugel((.62 * math.cos(w), .36 * math.sin(w), .06), (.20, .14, .09), 14, (0, 0, w)), F('blatt' if i % 2 else 'blatt2'), True)
    blumen_streu(g, p, 2, 1.6)
    A.dazu(g, drehkoerper([(.14, 0), (.26, .18), (.24, .40), (.18, .48), (.22, .54)], p=(.95, .25, 0)), F('ton'), True)
    A.dazu(g, ring((.95, .25, .30), .25, .025), F('weinrot'), True)
    for k, (dx, dz) in enumerate(((0, .95), (-.14, .85), (.14, .86), (-.06, .76), (.08, .76))):
        dicht(g, [(.95, .25, .50), (.95 + dx, .22, dz)], [.016, .013], 'blatt2')
        bluete(g, (.95 + dx, .18, dz), BLUETEN[k], .95)
    return g


def laterne():
    """Lampion-Pfahl: Holzpfahl mit Querholz, zwei leuchtende Lampions, kleine Steine und Blumen am Fuß."""
    g = Gruppe('laterne')
    laternenpfahl(g, 0, 0, 1.55, 1.2, 0)
    dicht(g, [(-.02, -.08, 1.20), (.06, -.09, 1.0), (-.03, -.09, .85)], [.03, .03, .02], 'weinrot')
    for i, (x, y, r) in enumerate(((-.19, -.08, .16), (.18, -.06, .14), (0, .14, .13))):
        A.dazu(g, B.klotz((x, y, r * .5), (r * 1.1, r, r * .8), i + 5), F('fels'))
    blumen_streu(g, [(-.34, -.18), (.32, -.20), (.30, .10)], 3, .9)
    return g


def musikant():
    return musikant_floete()


# ---------- UI, Truhe, Minispiele ----------
def traube_symbol():
    g = Gruppe('traube')
    traube(g, (0, 0, 0), 1.0, reihen=5, saat=1, blatt_an=True, blattdreh=.0, seg=24)
    return g


def obstkorb():
    g = Gruppe('kiste')
    k = SP.korb(g, (0, 0, 0), 1.0, (0, 0, .2), r=.48, h=.40, henkel=True)
    traube(k, (-.12, .05, .82), .85, reihen=4, saat=2, blatt_an=True, ranke=False, seg=16)
    traube(k, (.18, .12, .78), .75, 'traubeg', 'traubeg', 4, 3, blatt_an=False, ranke=False, seg=16)
    granat(k, (.18, -.22, .32), 1.2)
    granat(k, (-.25, -.20, .30), 1.1)
    feige(k, (.02, -.30, .36), 1.1)
    A.dazu(k, kugel((0, 0, .36), (.42, .42, .08), 24), F('blatt2'), True)
    return g


def stand_krug():
    """Großer Steinkrug (Joh 2,6) mit Blumengirlande, daneben ein Becher und Trauben."""
    g = Gruppe('stand')
    steinkrug(g, (0, 0, 0), 1.0, h=1.15, r=.42, band='weinrot', voll=G('weinrot2', .12))
    girlande(g, (-.40, -.20, .90), (.40, -.20, .90), .16, .55, 5, baender=False, saat=8)
    becher(g, (.62, -.25, 0), .65)
    traube(g, (-.60, -.22, .32), .62, reihen=4, saat=5, blatt_an=True, seg=14)
    return g


def becher_symbol():
    g = Gruppe('becher')
    becher(g, (0, 0, 0), 1.0)
    return g


def banner_kette():
    """Lange Lampion-Kette fürs Banner."""
    g = Gruppe('kette')
    lampionkette(g, (-3.2, 0, 1.0), (3.2, 0, 1.0), .70, 9, 1.25, 0, 6)
    return g


def truhe(auf=False):
    """Bemalte Hochzeitstruhe: weinrot, vorn cremefarbenes Feld mit gemalten Blumen, Goldbeschläge; offen mit Gold, Seide und Trauben."""
    g = Gruppe('truhe')
    W, T, H = 1.5, .92, .66
    block(g, [((0, 0, .10 + H / 2), (W, T, H), (0, 0, 0))], 'weinrot', .05)
    for x in (-.62, .62):
        block(g, [((x, 0, .10), (.16, .80, .16), (0, 0, 0))], 'weinrot2', .04)
    block(g, [((x, -T / 2 - .01, .10 + H / 2), (.14, .06, H + .04), (0, 0, 0)) for x in (-W / 2 + .06, W / 2 - .06)] +
          [((0, -T / 2 - .01, .14), (W + .04, .06, .10), (0, 0, 0)), ((0, -T / 2 - .01, .10 + H - .03), (W + .04, .06, .09), (0, 0, 0))], G('gold', .3), .03)
    # gemaltes Feld mit Blumen
    block(g, [((0, -T / 2 - .015, .10 + H / 2), (W - .36, .03, H - .22), (0, 0, 0))], 'creme', .03)
    for x, z, f, s in ((-.40, .44, 'rosa', 1.05), (0, .46, 'flieder', 1.2), (.40, .44, 'rosa', 1.05), (-.20, .30, 'gelb', .7), (.20, .30, 'gelb', .7), (-.48, .26, 'flieder', .65), (.48, .26, 'flieder', .65)):
        bluete(g, (x, -T / 2 - .05, z), f, s, 'gold' if f != 'gelb' else 'weinrot')
    for x in (-.30, -.10, .10, .30):
        A.dazu(g, kugel((x, -T / 2 - .04, .32 + .04 * (abs(x) < .2)), (.07, .02, .035), 10, (0, .5 if x < 0 else -.5, 0)), F('blatt'), True)
    for x in (-W / 2 + .06, W / 2 - .06):
        for z in (.22, .62):
            A.dazu(g, kugel((x, -T / 2 - .06, z), .04, 10), F('weinrot2'), True)

    def deckel(lg, w):
        """Gewölbter Deckel, gebaut um das Scharnier hinten (y = T/2): w = Drehung um X (0 = zu, −100° = offen)."""
        d = Gruppe('deckel')
        y0 = -T / 2 - .01
        A.dazu(d, flaeche(lambda u, v: Vector((W * (v - .5), y0 - .47 * math.cos(math.pi * u), .30 * math.sin(math.pi * u))), 30, 4, .07), F('weinrot'), True)
        for x in (-W / 2 + .02, W / 2 - .02):
            A.dazu(d, kugel((x, y0, 0), (.05, .47, .30), 24), F('weinrot2'), True)
        for x in (-.55, 0, .55):
            dicht(d, [(x, y0 - .49 * math.cos(math.pi * i / 14), .32 * math.sin(math.pi * i / 14)) for i in range(15)], [.065] * 15, G('gold', .3))
        for x in (-.28, .28):
            bluete(d, (x, y0 - .20, .30), 'rosa', .9, dreh=(math.radians(-60), 0, 0))
        return setze(lg, d, (0, T / 2 + .01, .10 + H), 1.0, (w, 0, 0))
    if not auf:
        deckel(g, 0)
    else:
        deckel(g, math.radians(-100))
        A.dazu(g, kugel((0, 0, .10 + H - .02), (.68, .40, .12)), A.mat('#ffd860', .4, leucht=1.6), True)
        q = random.Random(3)
        # Seide hängt vorn über den Rand
        for j, (m, x0) in enumerate((('flieder', -.55), ('rosa', -.05))):
            def seide(u, v, x0=x0, j=j):
                x = x0 + .42 * u
                if v < .5:
                    return Vector((x, .25 - .9 * v, .10 + H + .10 + .05 * math.sin(u * 7 + j)))
                k = (v - .5) / .5
                return Vector((x + .03 * math.sin(k * 3), -T / 2 - .05 - .05 * math.sin(math.pi * k), .10 + H + .10 - .45 * k ** 1.2))
            A.dazu(g, flaeche(seide, 10, 16, .03), G(m, .3), True)
        for i in range(16):
            x, y = q.uniform(-.60, .60), q.uniform(-.28, .30)
            o = drehkoerper([(.08, 0), (.08, .025)], p=(x, y, .10 + H + .06 + q.uniform(0, .10)))
            o.rotation_euler = (q.uniform(-.4, .4), q.uniform(-.4, .4), 0)
            A.dazu(g, o, G('gold', .25), True)
        traube(g, (.42, -.02, .10 + H + .52), .80, reihen=5, saat=4, blatt_an=True, blattdreh=.4)
        traube(g, (-.38, .12, .10 + H + .46), .70, 'traubeg', 'traubeg', 4, 5, blatt_an=False)
        for i in range(4):
            A.dazu(g, ring((-.10 + .12 * i, -.10 + .05 * i, .10 + H + .12 + .03 * i), .07, .02, (q.uniform(-.6, .6), q.uniform(-.6, .6), 0)), G('gold', .25), True)
        licht('POINT', (0, -.3, 1.4), (0, 0, 0), 30, '#ffc040', .2)
    block(g, [((0, -T / 2 - .04, .10 + H - .06), (.26, .10, .26), (0, 0, 0))], G('gold', .3), .05)
    A.dazu(g, kugel((0, -T / 2 - .10, .10 + H - .07), (.05, .03, .06)), F('nacht'), True)
    return g


def quest_kruege():
    """Steinkrug, in den von oben ein dicker Wasserstrahl gießt (Spritzer am Rand)."""
    g = Gruppe('qk')
    steinkrug(g, (0, 0, 0), 1.0, h=1.0, r=.40, voll=A.mat('#3cb8e8', .15, leucht=.2))
    wasser = A.mat('#7ad8ff', .1, leucht=.35)
    fuss, gross = Vector((-.78, .02, 1.62)), .75
    R = Matrix.Rotation(math.pi, 3, 'Z') @ Matrix.Rotation(math.radians(-100), 3, 'Y')
    setze(g, henkelkrug_teil('ton', 'gold'), tuple(fuss), gross, tuple(R.to_euler()))
    t = fuss + R @ (TUELLE * gross)
    dicht(g, [t, t + Vector((.12, -.04, -.10)), Vector((.02, -.06, 1.18)), Vector((0, -.06, .97))], [.075, .085, .085, .08], wasser)
    dicht(g, [t + Vector((.02, -.07, .0)), t + Vector((.13, -.11, -.10)), Vector((.0, -.13, 1.20))], [.025, .025, .02], A.mat('#e8fbff', .1, leucht=.5))
    for i, (x, y, z, r) in enumerate(((-.25, -.25, 1.10, .055), (.22, -.28, 1.12, .05), (-.35, -.10, 1.18, .04), (.32, -.15, 1.20, .045), (.05, -.38, 1.08, .04))):
        A.dazu(g, kugel((x, y, z), (r, r, r * 1.2), 12), wasser, True)
    A.dazu(g, ring((0, 0, .96), .20, .04), A.mat('#e8fbff', .1, leucht=.4), True)
    return g


def note(g, p, s=1.0, m='gold', doppel=False):
    """Musiknote (Achtel): Kopf schräg, Hals, Fähnchen."""
    P = Vector(p)
    A.dazu(g, kugel(tuple(P), (.13 * s, .08 * s, .095 * s), 18, (0, math.radians(-25), 0)), G(m, .3), True)
    dicht(g, [P + Vector((.11 * s, 0, .02 * s)), P + Vector((.11 * s, 0, .55 * s))], [.032 * s, .03 * s], m)
    if doppel:
        P2 = P + Vector((.42 * s, 0, .10 * s))
        A.dazu(g, kugel(tuple(P2), (.13 * s, .08 * s, .095 * s), 18, (0, math.radians(-25), 0)), G(m, .3), True)
        dicht(g, [P2 + Vector((.11 * s, 0, .02 * s)), P2 + Vector((.11 * s, 0, .65 * s))], [.032 * s, .03 * s], m)
        block(g, [((P + P2) / 2 + Vector((.11 * s, 0, .58 * s)), (.46 * s, .06 * s, .10 * s), (0, math.radians(-12), 0))], m, .02)
    else:
        dicht(g, [P + Vector((.11 * s, 0, .55 * s)), P + Vector((.24 * s, 0, .42 * s)), P + Vector((.24 * s, 0, .26 * s))], [.035 * s, .03 * s, .02 * s], m)


def quest_tanz():
    g = Gruppe('qt')
    setze(g, tamburin_teil(), (0, 0, 0), 1.0, (math.radians(-8), 0, math.radians(-8)))
    note(g, (-.62, -.25, .40), .9, 'gold')
    note(g, (.38, -.25, .38), .75, 'weinrot', True)
    return g


def tamburin_bild():
    g = Gruppe('tamb')
    setze(g, tamburin_teil(), (0, 0, 0), 1.0, (math.radians(-4), 0, 0))
    return g


def floete_bild():
    g = Gruppe('fl')
    setze(g, floete_teil('tuerkis'), (0, 0, 0), 1.0, (0, math.radians(-38), math.radians(-10)))
    for j, m in enumerate(('rot', 'gold')):
        dicht(g, [(.30, -.06, .28), (.36 + .05 * j, -.08, .05), (.30 + .08 * j, -.08, -.12)], [.03, .028, .02], m)
    return g


def trommel_bild():
    g = Gruppe('tr')
    setze(g, trommel_teil('lila'), (0, 0, 0), 1.0)
    return g


def kruege_krug():
    """Großer Steinkrug frontal fürs Minispiel „Krüge füllen“: schlichter, geschlossener Körper, Öffnung oben, Henkel seitlich."""
    g = Gruppe('kk')
    h, r = 1.30, .37  # schlanker als die Deko-Krüge, damit das Bild etwa 260 × 340 wird
    steinkrug(g, (0, 0, 0), 1.0, h=h, r=r)
    punkt(g, 'oeffnung_vorn', (0, -r * .80 - .03, .965 * h + .07))   # Oberkante Rand vorn
    punkt(g, 'oeffnung_hinten', (0, r * .80 + .03, .965 * h + .07))  # Oberkante Rand hinten
    punkt(g, 'oeffnung_mitte', (0, 0, .965 * h))
    punkt(g, 'boden', (0, -r * .80, -.01))                           # Unterkante Fuß vorn
    punkt(g, 'bauch_links', (-r, -0.0, .50 * h))
    punkt(g, 'bauch_rechts', (r, 0.0, .50 * h))
    return g


def kruege_diener():
    """Diener gießt aus einem Henkelkrug: Krug vor dem Bauch nach vorn gekippt (im Bild nach links), Henkel oben, Tülle vorn unten;
    die Figur schaut nach links (Drehung −56° im Bild, darum zeigt der Krug in Figur-Koordinaten schräg nach vorn rechts)."""
    kipp, gross = math.radians(-94), .95
    R = Matrix.Rotation(math.radians(56), 3, 'Z') @ Matrix.Rotation(kipp, 3, 'Y')
    k_fuss = Vector((.34, -.30, .72))  # Fuß des Krugs (Figur-Koordinaten)
    henkel = k_fuss + R @ (Vector((.26, 0, .46)) * gross)
    g = diener_figur({1: ((.50, -.16, .62), tuple(k_fuss + Vector((.05, -.03, -.04)))), -1: ((-.38, -.34, .92), tuple(henkel + Vector((0, 0, .06))))}, 0, 'tuerkis')
    setze(g, henkelkrug_teil('ton', 'gold'), tuple(k_fuss), gross, tuple(R.to_euler()))
    punkt(g, 'tuelle', tuple(k_fuss + R @ (TUELLE * gross)))
    return g


def kruege_paar():
    return brautpaar_teil(True)


def tanz_musikant():
    return musikant_leier()


# Name: (Bau, Drehung, Neigung der Kamera)
M = {'jugendgottesdienst': (baldachin, 6, 22), 'lobpreis': (buehne, 8, 22), 'pfadfinder': (brunnen, 6, 22), 'bibel': (weinlaube, 8, 22), 'kirchencafe': (festkueche, -8, 22), 'jugendkreis': (tanzplatz, 0, 30),
     'karren': (karren, -20, 22),
     'weinstock': (weinstock, 0, 16), 'weinstock2': (lambda: weinstock(True), 0, 16), 'olivenbaum': (SP.olivenbaum, 0, 18), 'tisch': (tisch, -14, 26),
     'kruege': (kruege6, 8, 20), 'girlande': (girlande_deko, 0, 14), 'brautpaar': (brautpaar_deko, 0, 12), 'gast': (gast, 14, 12), 'diener': (diener_deko, -14, 12),
     'musikant': (musikant, 12, 12), 'haus': (haus, -18, 22), 'blumen': (blumen_deko, 0, 30), 'laterne': (laterne, 0, 16),
     'traube': (traube_symbol, -8, 10), 'kiste': (obstkorb, 0, 24), 'stand': (stand_krug, 0, 16), 'becher': (becher_symbol, 0, 30),
     'truhe': (truhe, 16, 26), 'truheauf': (lambda: truhe(True), 16, 26),
     'quest-kruege': (quest_kruege, 0, 16), 'quest-tanz': (quest_tanz, 0, 8),
     'kruege-krug': (kruege_krug, 0, 14), 'kruege-diener': (kruege_diener, -56, 10), 'kruege-paar': (kruege_paar, 0, 10),
     'tanz-tamburin': (tamburin_bild, 0, 6), 'tanz-floete': (floete_bild, 0, 10), 'tanz-trommel': (trommel_bild, 0, 18),
     'tanz-paar': (tanzpaar, 0, 10), 'tanz-musikant': (tanz_musikant, 34, 10),
     'banner-baldachin': (lambda: baldachin(True), 0, 14), 'banner-kette': (banner_kette, 0, 4)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis', 'banner-baldachin')
SCHWEBEN = ('traube', 'quest-tanz', 'tanz-tamburin', 'tanz-floete', 'banner-kette')  # unten nichts abschneiden

if __name__ == '__main__':
    from bpy_extras.object_utils import world_to_camera_view
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        MARKEN.clear()
        f, d, neig = M[n]
        r = 1.9 if n in GROSS else 1.2
        o = f()
        o.setzen(0, 0, 0, d, o.leer.scale[0])
        licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 340 * r * r, '#ffdcb4', 1.6 * r)  # warme Abendsonne
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 120 * r * r, '#b4a2ff', 4 * r)     # lila Dämmerung auf der Schattenseite
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 330 * r * r, '#ffb878', 1.5 * r)    # Lichtkante Abendrot
        rahmen(neig)
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -3 if n in SCHWEBEN else -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        if os.environ.get('SKALA'):
            bpy.context.scene.render.resolution_percentage = int(os.environ['SKALA'])
        if MARKEN:  # Punkte fürs Spiel in Bildpunkten des Rohbilds
            bpy.context.view_layer.update()
            sc = bpy.context.scene
            k = sc.render.resolution_percentage / 100
            bx, by = sc.render.resolution_x * k, sc.render.resolution_y * k
            pk = {}
            for name, e in MARKEN.items():
                v = world_to_camera_view(sc, sc.camera, e.matrix_world.translation)
                pk[name] = (round(v.x * bx, 1), round((1 - v.y) * by, 1))
            with open(os.path.join(ziel, n + '-punkte.json'), 'w') as fp:
                json.dump(pk, fp)
            print('Punkte', n, pk)
        if os.environ.get('PROBE'):
            continue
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
            for ob in bpy.data.objects:
                if ob.type == 'LIGHT':
                    ob.hide_render = True
            bpy.context.scene.world.use_nodes = False
            bpy.context.scene.world.color = (0, 0, 0)
            bpy.context.scene.view_settings.view_transform = 'Standard'
            bpy.context.scene.view_settings.look = 'None'
            bpy.context.scene.view_settings.exposure = 0
            bpy.context.scene.cycles.use_denoising = False
            n = n + '-maske'
        rendern(os.path.join(ziel, n + '.png'))
