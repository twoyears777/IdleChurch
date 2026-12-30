# Alle 3D-Bilder des 48-h-Events „Jona und der große Fisch“ (1.33.0, Wunsch Lukas 30.12.2026: drei neue 48-h-Events nach dem
# Babel-System). Hafen von Jafo im Sturm in der Dämmerung: Petrol, Gischt, nasse Planken, warme Sturmlaternen, Messing, Fässer,
# der große freundliche Wal als Wahrzeichen. Gleicher wuchtiger Comic-Look wie Babel/Arche (Bausteine per Import, teile.py).
# Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/jona/welt
# Mit VORSCHAU=1 halbe Auflösung (Entwürfe).
import math
import os
import random
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import teile as T
from teile import A, B, WF, F, block, dicht, einhaengen, wasser, gischtring, spritzer, planken, pfahl, seilrolle, sturmlaterne, tuer, bullauge, rettungsring, netz, feuerkorb, trommel
from teile import fisch, wal, fontaene_bauen, jona_figur, gesicht, farbe, klotz, fass, kiste, kreuz, fenster, schindeldach, waende, lampe
from teile import bpy, Vector, Matrix, Euler, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, licht, rendern, bogen, rahmen


# ---------- Gebäude ----------
def leuchtturm():
    """Leuchtturm-Kapelle: rot-weißer Leuchtturm mit hell strahlendem Laternenraum, daneben eine Kapelle mit blauem Schindeldach."""
    g = Gruppe('leuchtturm')
    block(g, [((.1, .12, .06), (3.6, 2.0, .12), (0, 0, 0))], 'sand', .05)
    for i, (x, y, r) in enumerate(((-1.62, -.55, .32), (-1.55, .78, .40), (1.78, .85, .30), (1.80, -.62, .22), (-1.05, -.88, .17), (-1.85, .15, .24))):
        A.dazu(g, klotz((x, y, r * .45), (r * 1.2, r, r * .9), i + 3), F('fels'))
    X, Y = -.62, .25
    rz = lambda z: .68 - .072 * z
    A.dazu(g, drehkoerper([(rz(0) + .10, 0), (rz(0) + .12, .14), (rz(0) + .07, .30)], p=(X, Y, .10)), F('fels2'), True)
    for z0, z1, m in ((.30, .90, 'weiss'), (.90, 1.55, 'rot'), (1.55, 2.25, 'weiss'), (2.25, 2.95, 'rot'), (2.95, 3.28, 'weiss')):
        d = .012 if m == 'rot' else 0
        A.dazu(g, drehkoerper([(rz(z0) + d, 0), (rz(z1) + d, z1 - z0)], p=(X, Y, z0)), F(m), True)
    # Galerie mit Geländer, Laternenraum, Kuppel
    A.dazu(g, drehkoerper([(.62, 0), (.78, .05), (.80, .12), (.74, .16)], p=(X, Y, 3.22)), F('petrol2'), True)
    A.dazu(g, ring((X, Y, 3.66), .76, .03), F('petrol2'), True)
    for i in range(14):
        w = i * 2 * math.pi / 14
        dicht(g, [(X + .76 * math.cos(w), Y + .76 * math.sin(w), 3.36), (X + .76 * math.cos(w), Y + .76 * math.sin(w), 3.66)], [.022, .022], 'petrol2')
    A.dazu(g, drehkoerper([(.42, 0), (.42, .68)], p=(X, Y, 3.36)), A.mat('#ffcf48', .3, leucht=1.35), True)
    A.dazu(g, kugel((X, Y - .16, 3.70), (.24, .24, .26), 24), A.mat('#fff6c4', .3, leucht=2.4), True)
    for i in range(8):
        w = i * 2 * math.pi / 8 + math.pi / 8
        dicht(g, [(X + .43 * math.cos(w), Y + .43 * math.sin(w), 3.36), (X + .43 * math.cos(w), Y + .43 * math.sin(w), 4.04)], [.028, .028], 'petrol2')
    A.dazu(g, ring((X, Y, 4.04), .45, .05), F('petrol2'), True)
    A.dazu(g, drehkoerper([(.56, 0), (.54, .07), (.38, .28), (.17, .48), (.05, .58)], p=(X, Y, 4.04)), F('rot'), True)
    A.dazu(g, kugel((X, Y, 4.64), .10, 16), F('messing'), True)
    kreuz(g, X, Y, 4.70, .66)
    l = licht('POINT', (X, Y - .75, 3.72), (0, 0, 0), 70, '#ffc050', .3)
    l.parent = g.leer
    tuer(g, X, Y - rz(.3) + .02, .30, .42, .66)
    for z in (1.72, 2.55):
        fenster(g, X, Y - rz(z) + .01, z, .22, .34)
    # Kapelle
    x0, x1, y0, y1, zw = .12, 1.62, -.40, .66, 1.30
    xc = (x0 + x1) / 2
    block(g, [((xc, (y0 + y1) / 2, .12 + (zw - .12) / 2), (x1 - x0, y1 - y0, zw - .12), (0, 0, 0))], 'weiss', .08)
    block(g, [((xc, (y0 + y1) / 2, .22), (x1 - x0 + .08, y1 - y0 + .08, .22), (0, 0, 0))], 'fels2', .05)
    A.dazu(g, A.platte([(x0 + .02, zw - .02), (x1 - .02, zw - .02), (xc, zw + .64)], y0, y1 - y0 - .02, .03), F('weiss'), True)
    for s, xe in ((-1, x0 - .22), (1, x1 + .22)):
        schindeldach(g, ((xc, y0 - .24, zw + .74), (xc, y1 + .16, zw + .74)), ((xe, y0 - .24, zw - .12), (xe, y1 + .16, zw - .12)), 4, 4, 11 + s, .085)
        dicht(g, [(xc, y0 - .28, zw + .78), (xe, y0 - .28, zw - .14)], [.085, .08], 'planke2')
    dicht(g, [(xc, y0 - .30, zw + .80), (xc, y1 + .2, zw + .80)], [.08, .08], 'planke2')
    kreuz(g, xc, y0 - .30, zw + .80, .50)
    tuer(g, xc, y0, .30, .46, .70)
    c = (xc, y0 - .05, zw + .24)
    A.dazu(g, ring(c, .19, .055, (math.pi / 2, 0, 0)), F('messing'), True)
    A.dazu(g, kugel((xc, y0 - .02, zw + .24), (.18, .03, .18), 24), A.mat('#ffc238', .5, leucht=1.1), True)
    block(g, [((xc, y0 - .06, zw + .24), (.04, .04, .34), (0, a, 0)) for a in (0, math.pi / 2)], 'dunkel', .01)
    for s in (-1, 1):
        dicht(g, [(xc + s * .50, y0, .98), (xc + s * .50, y0 - .20, 1.02)], [.025, .025], 'eisen')
        sturmlaterne(g, xc + s * .50, y0 - .20, .80, .82, 12)
    # Rettungsring am Pfosten, kleiner Anker
    dicht(g, [(-1.42, -.72, .10), (-1.42, -.72, .95)], [.06, .055], 'planke2')
    rettungsring(g, -1.42, -.80, .70, .22)
    return g


def glockensteg():
    """Glockensteg: Bühne auf einem Steg über dem Wasser, große Schiffsglocke unter einem Dach, Trommeln, Sturmlaternen, Wimpel."""
    g = Gruppe('glockensteg')
    wasser(g, 2.15, 1.45, 0, .12, .02, 3)
    planken(g, -1.48, 1.48, -.88, .92, .64, .13, 2)
    block(g, [((0, -.94, .54), (3.04, .12, .16), (0, 0, 0))], 'planke2', .03)
    for i, x in enumerate((-1.38, 0, 1.38)):
        for y in (-.86, .86):
            hoch = 1.45 if abs(x) > 1 else .64
            pfahl(g, x, y, -.05, hoch, .11, abs(x) > 1)
            gischtring(g, .16, .11, x, y - .02, .02, 8, i * 2 + (y > 0), .45)
    for s in (-1, 1):  # Seilgeländer an den Seiten
        pts = [(s * 1.38, -.86 + 1.72 * t, 1.30 - .18 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
        dicht(g, pts, [.028] * 5, 'seil')
    # Glockengerüst mit kleinem Dach
    for s in (-1, 1):
        dicht(g, [(s * .72, .52, .62), (s * .72, .52, 2.50)], [.10, .09], 'planke')
        dicht(g, [(s * 1.12, .52, .64), (s * .72, .52, 1.32)], [.06, .06], 'planke2')
    block(g, [((0, .52, 2.44), (1.85, .22, .22), (0, 0, 0))], 'planke2', .04)
    for s, y in ((-1, .02), (1, 1.02)):
        schindeldach(g, ((-1.08, .52, 2.98), (1.08, .52, 2.98)), ((-1.08, y, 2.50), (1.08, y, 2.50)), 3, 5, 20 + s, .08)
    dicht(g, [(-1.12, .52, 3.0), (1.12, .52, 3.0)], [.08, .08], 'planke2')
    kreuz(g, 0, .52, 3.02, .58)
    glanz = T.farbe('#8e5a0c', '#ffc23e', '#fff6c0', .4, .3)
    A.dazu(g, drehkoerper([(.44, 0), (.42, .07), (.32, .26), (.28, .55), (.25, .74), (.13, .83), (.01, .85)], p=(0, .52, 1.48)), glanz, True)
    A.dazu(g, ring((0, .52, 1.50), .43, .045), glanz, True)
    A.dazu(g, ring((0, .52, 1.98), .29, .03), glanz, True)
    block(g, [((0, .52, 2.36), (.34, .18, .14), (0, 0, 0))], 'eisen', .03)
    dicht(g, [(0, .52, 1.80), (0, .52, 1.44)], [.025, .025], 'eisen')
    A.dazu(g, kugel((0, .52, 1.40), .085, 16), F('eisen'), True)
    dicht(g, [(0, .50, 1.38), (.20, .26, 1.16), (.38, -.02, 1.02)], [.02, .02, .02], 'seil')
    A.dazu(g, kugel((.40, -.05, .98), (.06, .06, .09), 12), F('rot'), True)
    # Trommeln
    trommel(g, -.92, -.30, .64, .30, .44, 'rot')
    trommel(g, -.40, -.56, .64, .22, .32, 'petrol')
    trommel(g, .98, -.36, .64, .28, .50, 'tuerkis')
    # Laternen an den vorderen Pfosten
    for s in (-1, 1):
        dicht(g, [(s * 1.38, -.86, 1.40), (s * 1.38, -1.08, 1.42)], [.035, .03], 'eisen')
        sturmlaterne(g, s * 1.38, -1.08, 1.00, .95, 14)
    # Leiter ins Wasser, Rettungsring
    for s in (-1, 1):
        dicht(g, [(s * .22, -1.0, .62), (s * .22, -1.10, -.02)], [.035, .035], 'planke2')
    block(g, [((0, -1.0 - .03 * k, .46 - .2 * k), (.48, .05, .05), (0, 0, 0)) for k in range(3)], 'planke3', .015)
    rettungsring(g, .82, -1.03, .40, .20)
    # Wimpel vom Dach zu den Pfosten
    for s in (-1, 1):
        a, e = Vector((s * 1.0, .30, 2.55)), Vector((s * 1.38, -.86, 1.42))
        pts = [a.lerp(e, t) - Vector((0, 0, .22 * math.sin(math.pi * t))) for t in (0, .2, .4, .6, .8, 1)]
        dicht(g, pts, [.012] * 6, 'seil')
        for k in range(1, 6):
            t = k / 6
            p = a.lerp(e, t) - Vector((0, 0, .22 * math.sin(math.pi * t)))
            A.dazu(g, A.platte([(p.x - .08, p.z), (p.x + .08, p.z), (p.x, p.z - .20)], p.y, .02, .006), F(('rot', 'zitrone', 'tuerkis', 'weiss', 'orange')[(k + (s > 0)) % 5]), True)
    return g


def netzflickerei():
    """Netzflickerei: Holzhütte mit blauem Schindeldach und Bullauge, Netz zum Trocknen mit Korkschwimmern, Fässer, Ruder, Feuerkorb."""
    g = Gruppe('netzflickerei')
    h = Gruppe('huette')
    b, y0, y1 = .78, -.42, .58
    planken(h, -1.0, 1.0, -.82, .78, .10, .10, 4)
    waende(h, b, y0, y1, .10, 1.20, .50, 7)
    block(h, [((s * b, y0 - .04, .70), (.18, .18, 1.22), (0, 0, 0)) for s in (-1, 1)], 'dunkel', .03)
    for s in (-1, 1):
        schindeldach(h, ((0, y0 - .34, 2.08), (0, y1 + .20, 2.08)), ((s * 1.10, y0 - .34, 1.02), (s * 1.10, y1 + .20, 1.02)), 4, 4, 30 + s, .085)
        dicht(h, [(0, y0 - .38, 2.12), (s * 1.13, y0 - .38, 1.0)], [.085, .08], 'planke2')
    dicht(h, [(0, y0 - .40, 2.14), (0, y1 + .24, 2.14)], [.08, .08], 'planke2')
    kreuz(h, 0, y0 - .40, 2.12, .55)
    tuer(h, -.30, y0 - .02, .10, .42, .76)
    bullauge(h, .36, y0 - .10, .82, .17)
    dicht(h, [(b + .05, y0 - .06, 1.12), (b + .05, y0 - .26, 1.16)], [.025, .025], 'eisen')
    sturmlaterne(h, b + .05, y0 - .26, .95, .80, 12)
    einhaengen(g, h, (-.78, .12, 0))
    # Trockengestell mit Netz
    for x in (.42, 1.78):
        dicht(g, [(x, .10, 0), (x, .10, 1.72)], [.07, .06], 'planke')
    dicht(g, [(.32, .10, 1.66), (1.88, .10, 1.66)], [.055, .055], 'planke2')
    netz(g, lambda u, v: Vector((.48 + 1.24 * u, .04 - .14 * math.sin(math.pi * v) * (.6 + .4 * math.sin(math.pi * u)), 1.62 - 1.18 * v - .14 * math.sin(math.pi * u) * v)), 16, 12, 'seil', .016)
    for i in range(7):
        x = .52 + i * .20
        A.dazu(g, kugel((x, .02, 1.60), (.075, .06, .055), 14), F('rot' if i % 2 else 'zitrone'), True)
    for i in range(6):
        u = (i + .5) / 6
        A.dazu(g, kugel((.48 + 1.24 * u, .04, .44 - .14 * math.sin(math.pi * u)), .05, 10), F('eisen'), True)
    einhaengen(g, fisch('orange', 'zitrone', .55), (1.30, -.08, .92), (0, 25, -10))
    # Fässer, Ruder, Seil, Feuerkorb
    fass(g, -1.70, -.62, 1.10)
    fass(g, -1.30, -.90, .85)
    dicht(g, [(.66, -.30, 0), (.50, .02, 1.58)], [.035, .035], 'planke3')
    A.dazu(g, kugel((.655, -.30, .20), (.10, .035, .26), 16, (0, -.08, .2)), F('rot'), True)
    seilrolle(g, .12, -.90, 0, .22)
    feuerkorb(g, 1.40, -.78, .42, .9)
    return g


def rizinusblatt(g, p, dreh, R, m, saat=0):
    """Großes handförmiges Rizinusblatt mit sieben spitzen Lappen und hellen Adern."""
    mt = Euler(dreh).to_matrix()
    P = Vector(p)

    def f(u, v):
        w = 2 * math.pi * u
        k = .30 + .70 * abs(math.cos(3.5 * w)) ** 1.2
        rr = R * v * k
        return P + mt @ Vector((rr * math.cos(w), rr * math.sin(w), -.22 * R * v * v + .04 * R * math.sin(7 * w) * v))
    A.dazu(g, flaeche(f, 140, 6, .035), F(m), True)
    for i in range(7):
        w = 2 * math.pi * i / 7
        pts = [P + mt @ Vector((R * t * math.cos(w), R * t * math.sin(w), -.22 * R * t * t + .03)) for t in (0, .5, .92)]
        A.dazu(g, rohr(pts, [.03, .02, .006], 5), F('blatt3'), True)
    A.dazu(g, kugel(tuple(P + mt @ Vector((0, 0, .03))), (.07, .07, .03), 12), F('stiel'), True)


def laube():
    """Rizinus-Laube (Jona 4): Holzlaube unter einer riesigen Rizinusstaude, Pult mit Schriftrolle, Bank, Laternen."""
    g = Gruppe('laube')
    A.dazu(g, drehkoerper([(1.45, 0), (1.45, .08)], stauch=(1, .78)), F('sand'), True)
    for i, (x, y) in enumerate(((-.7, -.6), (0, -.72), (.7, -.6), (-.35, -.2), (.4, -.15), (-.9, .2), (.9, .25), (0, .35))):
        A.dazu(g, klotz((x, y, .07), (.28, .22, .05), i + 20, .4), F('fels2'))
    for x in (-1.0, 1.0):
        for y in (-.58, .62):
            dicht(g, [(x, y, 0), (x, y, 1.72)], [.08, .07], 'planke')
    block(g, [((0, y, 1.74), (2.35, .15, .16), (0, 0, 0)) for y in (-.58, .62)], 'planke2', .03)
    block(g, [((-.95 + .38 * i, .02, 1.86), (.10, 1.5, .10), (0, 0, 0)) for i in range(6)], 'planke3', .025)
    kreuz(g, 0, -.66, 1.80, .52)
    for s in (-1, 1):
        dicht(g, [(s * .62, -.58, 1.66), (s * .62, -.58, 1.45)], [.012, .012], 'eisen')
        sturmlaterne(g, s * .62, -.58, 1.06, .85, 12)
    # Rizinusstaude: dicker roter Stiel hinten links, Blätter wie Schirme über der Laube
    stamm = [(-1.32, .55, 0), (-1.30, .50, .9), (-1.18, .40, 1.8), (-.90, .30, 2.45)]
    dicht(g, stamm, [.12, .10, .085, .06], 'stiel')
    blaetter = (((-.55, .25, 2.55), (-.25, .10, .4), .82, 'rizinus', (-1.18, .40, 1.8)), ((.40, .15, 2.62), (-.32, -.15, -.2), .86, 'rizinus2', (-.90, .30, 2.45)),
                ((1.12, -.20, 2.22), (-.42, -.30, .9), .62, 'rizinus', (-.90, .30, 2.45)), ((-1.35, -.15, 2.05), (-.55, .35, .2), .58, 'rizinus2', (-1.25, .45, 1.4)),
                ((-.05, .80, 2.95), (-.15, 0, 1.1), .74, 'rizinus', (-.90, .30, 2.45)), ((-.40, -.62, 2.18), (-.70, 0, .5), .50, 'rizinus', (-1.18, .40, 1.8)))
    for i, (p, d, R, m, von) in enumerate(blaetter):
        mitte = Vector(von).lerp(Vector(p), .5) + Vector((0, 0, .25))
        dicht(g, [von, tuple(mitte), p], [.035, .03, .025], 'stiel')
        rizinusblatt(g, p, d, R, m, i)
    for i in range(7):  # stachelige Samenkapseln
        w = i * 2.4
        A.dazu(g, kugel((-1.05 + .12 * math.cos(w), .62 + .08 * math.sin(w), 2.62 + .04 * i), .075, 12), F('stiel'), True)
    # kleiner Wurm am Stiel (Jona 4,7), freundlich
    wp = [(-1.20 + .10 * math.cos(t), .30 + .05 * math.sin(t * 2), 1.05 + .06 * t) for t in (0, .8, 1.6, 2.4)]
    for i, p in enumerate(wp):
        A.dazu(g, kugel(p, .065 - .005 * i, 14), F('blatt3'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((wp[-1][0] + q * .03, wp[-1][1] - .055, wp[-1][2] + .03), .018, 8), A.mat(T.NACHT, .2), True)
    # Pult mit offener Schriftrolle
    A.dazu(g, drehkoerper([(.22, 0), (.14, .10), (.10, .28), (.16, .50)], p=(.42, -.30, .06)), F('planke2'), True)
    r = Matrix.Rotation(math.radians(38), 3, 'X')
    P = lambda x, y, z: Vector((.42, -.34, .64)) + r @ Vector((x, y, z))
    block(g, [(P(0, 0, 0), (.86, .58, .08), r)], 'planke3', .03)
    A.dazu(g, flaeche(lambda u, v: P(-.30 + .60 * u, -.22 + .44 * v, .065 + .02 * math.sin(math.pi * u)), 10, 4, .02), F('segel'), True)
    for x in (-.34, .34):
        A.dazu(g, rohr([P(x, -.25, .10), P(x, .25, .10)], [.055, .055], 10), F('segel'), True)
        for y in (-.27, .27):
            A.dazu(g, kugel(P(x, y, .10), (.06, .025, .06), 12), F('messing'), True)
    for i in range(4):
        dicht(g, [P(-.22, -.14 + .09 * i, .09), P(.16 - .05 * (i % 2), -.14 + .09 * i, .09)], [.012, .012], 'planke2')
    # Bank mit Kissen, Krug
    block(g, [((-.45, .30, .42), (1.0, .36, .09), (0, 0, 0))] + [((-.45 + s * .40, .30, .20), (.10, .30, .40), (0, 0, 0)) for s in (-1, 1)], 'planke', .025)
    A.dazu(g, kugel((-.62, .30, .52), (.22, .16, .08), 16), F('tuerkis'), True)
    A.dazu(g, kugel((-.22, .30, .52), (.20, .15, .08), 16), F('orange'), True)
    A.dazu(g, drehkoerper([(.09, 0), (.16, .12), (.14, .26), (.07, .34), (.10, .40)], p=(1.20, -.55, .06)), F('rot'), True)
    return g


def kombuese():
    """Kombüse: gestrandeter Schiffsrumpf als Café, Theke im ausgeschnittenen Fenster, gestreiftes Segeldach, Laternen, Fische, Ofenrohr."""
    g = Gruppe('kombuese')
    k, tief = .88, .24
    rumpf = lambda u, v, kk=1.0: B.rumpf(u, v, k * kk) - Vector((0, 0, tief))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -1.0, .78))
    schnitt = bpy.context.object
    schnitt.scale = (1.85, 1.0, .66)
    schnitt.hide_render = True
    n = 5
    for i in range(n):
        ob = flaeche(lambda u, v, i=i: rumpf(u, (i + v * 1.04) / n, 1 + .035 * math.sin(math.pi * min(1, v))), 130, 6, .10)
        bo = ob.modifiers.new('b', 'BOOLEAN')
        bo.operation, bo.object, bo.solver = 'DIFFERENCE', schnitt, 'EXACT'
        A.dazu(g, ob, F(('planke2', 'planke', 'planke3', 'petrol', 'planke')[i]), True)
    dicht(g, [rumpf(j / 70, 1.0, 1.03) for j in range(71)], [.10] * 71, 'planke2')
    dicht(g, [rumpf(j / 70, .62, 1.05) for j in range(71)], [.05] * 71, 'messing')
    p = [rumpf(j / 80, .92, .97) for j in range(80)]
    A.dazu(g, _netz('deck', [(a.x, a.y, a.z) for a in p], [tuple(range(80))]), F('planke3'))
    # Innen: warmes Licht, Regal mit Krügen
    block(g, [((0, .20, .78), (1.9, .10, .66), (0, 0, 0))], 'planke2', .02)
    block(g, [((0, .08, .92), (1.7, .26, .05), (0, 0, 0))], 'planke3', .015)
    for i, m in enumerate(('rot', 'weiss', 'tuerkis', 'zitrone', 'rot', 'weiss')):
        A.dazu(g, drehkoerper([(.07, 0), (.10, .08), (.08, .18), (.05, .22)], p=(-.70 + i * .28, .06, .95)), F(m), True)
    l = licht('POINT', (0, -.25, .85), (0, 0, 0), 45, '#ffa040', .25)
    l.parent = g.leer
    A.dazu(g, _netz('glut', [(-.9, .14, .46), (.9, .14, .46), (.9, .14, 1.08), (-.9, .14, 1.08)], [(0, 1, 2, 3)]), A.mat('#ff9c3a', .6, leucht=.35))
    # Theke
    block(g, [((0, -.92, .49), (2.0, .46, .10), (0, 0, 0))], 'planke3', .03)
    for i, x in enumerate((-.62, .02)):
        einhaengen(g, fisch('orange' if i else 'silber', 'zitrone' if i else 'petrol', .42), (x, -.95, .70), (0, 0, 0))
    for x, m in ((.50, 'weiss'), (.68, 'rot')):
        A.dazu(g, drehkoerper([(.08, 0), (.09, .16), (.085, .19)], p=(x, -.90, .54)), F(m), True)
        A.dazu(g, ring((x + .09, -.90, .63), .04, .015, (math.pi / 2, 0, 0)), F(m), True)
    A.dazu(g, kugel((-.30, -.98, .60), (.14, .11, .07), 16), F('stroh2'), True)
    A.dazu(g, kugel((.88, -.92, .62), (.12, .10, .08), 16), F('stroh2'), True)
    # Segeldach auf zwei Rudern
    for s in (-1, 1):
        dicht(g, [(s * 1.06, -1.78, 0), (s * 1.06, -1.78, 1.10)], [.045, .04], 'planke3')
        A.dazu(g, kugel((s * 1.06, -1.78, .16), (.10, .04, .22), 14), F('rot'), True)
    for i in range(6):
        def f(u, v, i=i):
            x = -1.14 + 2.28 * (i + u) / 6
            z = 1.30 - .28 * v - .05 * math.sin(math.pi * v)
            y = -.86 - .96 * v
            if v > .86:
                z -= (v - .86) / .14 * .18 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .04 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 12, 22, .05), F('rot' if i % 2 == 0 else 'segel'), True)
    for s in (-1, 1):
        sturmlaterne(g, s * 1.06, -1.80, .80, .80, 12)
    # Mast mit Wimpel und Kreuz, Ofenrohr mit Rauch
    dicht(g, [(-.85, .20, .9), (-.85, .20, 2.62)], [.08, .065], 'planke2')
    dicht(g, [(-1.30, .20, 2.18), (-.40, .20, 2.18)], [.045, .045], 'planke2')
    A.dazu(g, flaeche(lambda u, v: Vector((-.85 + .62 * u, .20, 2.48 - .16 * v * (1 - u) + .03 * math.sin(4 * u))), 10, 4, .03), F('tuerkis'), True)
    kreuz(g, -.85, .20, 2.62, .56)
    dicht(g, [(.95, .25, .9), (.95, .25, 1.78)], [.07, .07], 'eisen')
    A.dazu(g, drehkoerper([(.13, 0), (.13, .05), (.04, .14)], p=(.95, .25, 1.78)), F('eisen'), True)
    for i, (x, z, r) in enumerate(((1.0, 2.05, .13), (1.12, 2.30, .17), (1.30, 2.56, .21))):
        A.dazu(g, kugel((x, .25, z), (r, r, r * .85), 16), F('weiss'), True)
    # Fischleine, Fass, Kiste, Sand, Seepocken
    dicht(g, [(-1.78, -.55, 1.15), (-1.55, -.75, 1.10), (-1.25, -.92, 1.15)], [.012] * 3, 'seil')
    for i, t in enumerate((.25, .55, .85)):
        einhaengen(g, fisch(('silber', 'orange', 'silber')[i], 'petrol', .32, False, False), (-1.78 + .53 * t, -.55 - .37 * t, .82), (0, 90, 0))
    fass(g, 1.85, -.52, 1.0)
    kiste(g, 1.55, -.95, .44, .3)
    for i, (x, y, rx) in enumerate(((-1.4, -.95, .55), (.0, -1.05, .75), (1.3, -.85, .5), (-1.9, -.1, .4), (2.0, .2, .45))):
        A.dazu(g, kugel((x, y, 0), (rx, rx * .55, .16), 20), F('sand'), True)
    for x, z in ((-1.5, .18), (-1.35, .26), (1.45, .22), (1.6, .14)):
        A.dazu(g, drehkoerper([(.06, 0), (.05, .035), (.025, .06)], p=(x, -.80, z)), F('seepocke'), True)
        g.teile[-1].rotation_euler = (math.radians(80), 0, 0)
    return g


def walmaul():
    """Walmaul-Kreis: Spielhaus in Walform, das Maul steht offen, drinnen ein Sitzkreis mit Kissen und Laterne, Zunge als Teppich."""
    g = Gruppe('walmaul')
    rx, ry, rz = 1.42, 1.16, 1.28
    unten = .30
    A.dazu(g, drehkoerper([(1.32, 0), (1.44, .16), (1.40, .30)], stauch=(1, .82)), F('bauch'), True)
    A.dazu(g, drehkoerper([(1.24, 0), (1.24, .32)], stauch=(1, .80)), F('zunge'), True)
    A.dazu(g, ring((0, 0, .31), 1.34, .085, stauch=(1, .82, 1)), F('bauch'), True)
    gelenk = Vector((0, .95, unten))
    Mh = Matrix.Translation(gelenk) @ Matrix.Rotation(math.radians(-30), 4, 'X') @ Matrix.Translation(-gelenk)

    def kuppel(u, v, k=1.0):
        a, w = v * math.pi / 2, 2 * math.pi * u
        return Mh @ Vector((rx * k * math.sin(a) * math.cos(w), ry * k * math.sin(a) * math.sin(w), unten + rz * k * math.cos(a)))
    A.dazu(g, flaeche(lambda u, v: kuppel(u, v), 64, 16, .10), F('wal'), True)
    A.dazu(g, flaeche(lambda u, v: kuppel(u, v, .93), 64, 16, .05), F('zunge'), True)
    A.dazu(g, rohr([kuppel(j / 64, 1.0, 1.0) for j in range(65)], [.10] * 65, 6), F('wal2'), True)

    def haut(w, a, k=1.0):  # Punkt und Normale auf der Kuppel (w = Winkel, a = Polwinkel)
        p = kuppel(w / (2 * math.pi), a / (math.pi / 2), k)
        n = Mh.to_3x3() @ Vector((math.sin(a) * math.cos(w) / rx, math.sin(a) * math.sin(w) / ry, math.cos(a) / rz)).normalized()
        return p, n

    def fleck_n(p, n, gr, m):
        o = kugel(tuple(p), gr, 20)
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = Vector((0, -1, 0)).rotation_difference(n)
        A.dazu(g, o, m, True)
    for q in (-1, 1):  # Augen
        w = -math.pi / 2 + q * .62
        p, n = haut(w, .78)
        fleck_n(p, n, (.24, .08, .27), A.mat('#ffffff', .25))
        p2, _ = haut(w - q * .03, .80, 1.03)
        fleck_n(p2, n, (.13, .06, .16), A.mat(T.NACHT, .15))
        p3, _ = haut(w - q * .07, .72, 1.06)
        fleck_n(p3, n, (.045, .03, .045), A.mat('#ffffff', .2, leucht=1.0))
        p4, n4 = haut(w + q * .03, 1.18, 1.0)
        fleck_n(p4, n4, (.16, .03, .09), A.mat('#ff86a0', .6))
        pb = [haut(w + q * d, .54 + .03 * abs(d) * 10, 1.012)[0] for d in (-.14, 0, .14)]
        A.dazu(g, rohr(pb, [.035, .04, .03], 6), F('wal2'), True)
    for i in range(5):  # Zähnchen oben
        w = -math.pi / 2 + (i - 2) * .30
        p, n = haut(w, 1.5)
        A.dazu(g, drehkoerper([(.001, -.16), (.06, -.08), (.075, 0)], p=tuple(p - Vector((0, 0, .02)))), F('weiss'), True)
    # Sitzkreis mit Kissen, Tischchen, Laterne innen
    for i, m in enumerate(('zitrone', 'tuerkis', 'orange', 'weiss', 'rot', 'petrol', 'zitrone')):
        w = math.pi * (.10 + .80 * i / 6) + math.pi * .0
        A.dazu(g, kugel((.80 * math.cos(w + math.pi * .0), .65 * math.sin(w) + .05, .42), (.22, .20, .10), 18), F(m), True)
    A.dazu(g, drehkoerper([(.22, 0), (.22, .05)], p=(0, .02, .52)), F('planke3'), True)
    dicht(g, [(0, .02, .33), (0, .02, .52)], [.05, .05], 'planke2')
    dicht(g, [(0, .05, 1.70), (0, .05, 1.36)], [.012, .012], 'eisen')
    sturmlaterne(g, 0, .05, 1.0, .9, 18, True, 'tuerkis')
    # Zunge als Teppich, Flossen als Bänke
    A.dazu(g, flaeche(lambda u, v: Vector(((-.42 + .84 * u) * (1 - .25 * v), -1.02 - .62 * v, .32 * (1 - v) ** 1.5 + .02 + .03 * math.sin(math.pi * u))), 12, 10, .06), F('zunge'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * 1.55, -.15, .16), (.24, .58, .10), 20, (0, 0, q * .3)), F('wal2'), True)
    # Schwanz hinten mit Flosse, Blasloch mit Fontäne, Kreuz
    dicht(g, [(.25, .90, .32), (.45, 1.50, .45), (.75, 1.90, .95), (.92, 2.05, 1.55)], [.48, .36, .22, .13], 'wal')
    for q in (-1, 1):
        A.dazu(g, kugel((.92 + q * .34, 2.05, 1.80 + .04 * q), (.42, .07, .22), 20, (0, q * -.45, 0)), F('wal'), True)
    top, _ = haut(math.pi / 2, .15)
    kreuz(g, top.x, top.y - .25, top.z - .08, .58)
    fontaene_bauen(g, (top.x + .55, top.y + .25, top.z - .15), .85)
    for s in (-1, 1):
        pfahl(g, s * 1.25, -1.15, 0, 1.0, .07, False)
        dicht(g, [(s * 1.25, -1.15, .98), (s * 1.25, -1.32, 1.0)], [.025, .025], 'eisen')
        sturmlaterne(g, s * 1.25, -1.32, .64, .8, 12)
    return g


# ---------- Wal-Bilder ----------
def karren_wal():
    """Fahrzeug: kleiner Wal auf seiner eigenen Welle, schaut nach rechts, Fontäne oben."""
    g = Gruppe('karren')
    w = wal(fontaene=1.25, kipp=40)
    einhaengen(g, w, (0, 0, .10), (0, 0, -20))
    T.wellenberg(g, 2.45, 1.25, .48, -.05, .05, 4)
    gischtring(g, 1.55, .62, -.05, 0, .34, 30, 5, .8)
    for i, (x, y) in enumerate(((1.85, -.40), (2.05, -.05), (1.60, -.80))):
        spritzer(g, (x, y, .05), .9, i + 3, 5)
    return g


def stand_wal():
    g = Gruppe('stand')
    w = wal(kipp=72)
    einhaengen(g, w, (0, 0, -.02), (0, 0, -8))
    T.wellenberg(g, 2.3, .95, .22, -.05, .05, 7)
    gischtring(g, 1.55, .55, -.05, 0, .16, 26, 6, .8)
    return g


def tauch_wal():
    g = Gruppe('tauchwal')
    einhaengen(g, wal(fontaene=False, kipp=80), (0, 0, 0), (0, 0, 0))
    return g


def waehrung():
    g = Gruppe('fisch')
    einhaengen(g, fisch('silber', 'petrol', 1.0), (0, 0, .6), (0, -12, 0))
    return g


M = {'jugendgottesdienst': (leuchtturm, 6, 22), 'lobpreis': (glockensteg, 8, 22), 'pfadfinder': (netzflickerei, 6, 22), 'bibel': (laube, 8, 22), 'kirchencafe': (kombuese, -6, 22), 'jugendkreis': (walmaul, 0, 22),
     'karren': (karren_wal, 0, 22), 'stand': (stand_wal, 0, 14), 'tauchen-wal': (tauch_wal, 0, 4), 'fisch': (waehrung, 0, 8)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis')

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        T.anfang(760, 760, proben)
        f, d, neig = M[n]
        r = 1.9 if n in GROSS else 1.2
        o = f()
        o.setzen(0, 0, 0, d)
        T.lichter(r)
        rahmen(neig)
        T.boden_weg()
        rendern(os.path.join(ziel, n + '.png'))
