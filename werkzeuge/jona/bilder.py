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
    A.dazu(g, drehkoerper([(.42, 0), (.42, .68)], p=(X, Y, 3.36)), A.mat('#ffc23a', .3, leucht=2.2), True)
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
        k = .36 + .64 * (1 - abs(math.sin(3.5 * w))) ** .85
        rr = R * v * k
        return P + mt @ Vector((rr * math.cos(w), rr * math.sin(w), -.16 * R * v * v + .04 * R * math.sin(7 * w) * v))
    A.dazu(g, flaeche(f, 140, 6, .035), F(m), True)
    for i in range(7):
        w = 2 * math.pi * i / 7
        pts = [P + mt @ Vector((R * t * math.cos(w), R * t * math.sin(w), -.16 * R * t * t + .03)) for t in (0, .5, .92)]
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
    # Rizinusstaude: dicke rote Stiele hinten links, große Blätter wie ein Schirm über der Laube
    stamm = [(-1.38, .62, 0), (-1.36, .58, .9), (-1.22, .48, 1.75), (-.98, .40, 2.35)]
    dicht(g, stamm, [.13, .11, .09, .065], 'stiel')
    dicht(g, [(-1.36, .60, .5), (-1.60, .30, 1.1), (-1.55, .05, 1.65)], [.07, .055, .04], 'stiel')
    blaetter = (((-.62, .28, 2.50), (.50, .05, .4), .92, 'rizinus', (-1.22, .48, 1.75)), ((.42, .22, 2.58), (.42, -.12, -.2), .96, 'rizinus2', (-.98, .40, 2.35)),
                ((1.20, -.18, 2.20), (.62, -.30, .9), .70, 'rizinus', (-.98, .40, 2.35)), ((-1.50, -.08, 1.95), (.55, .35, .2), .62, 'rizinus2', (-1.55, .05, 1.65)),
                ((-.10, .85, 2.92), (.25, 0, 1.1), .82, 'rizinus', (-.98, .40, 2.35)), ((-.30, -.55, 2.22), (.75, 0, .5), .58, 'rizinus', (-1.22, .48, 1.75)),
                ((.70, -.62, 2.05), (.80, -.2, .2), .52, 'rizinus2', (-.98, .40, 2.35)))
    for i, (p, d, R, m, von) in enumerate(blaetter):
        mitte = Vector(von).lerp(Vector(p), .5) + Vector((0, 0, .22))
        dicht(g, [von, tuple(mitte), p], [.04, .032, .026], 'stiel')
        rizinusblatt(g, p, d, R, m, i)
    for i in range(7):  # stachelige Samenkapseln
        w = i * 2.4
        A.dazu(g, kugel((-1.10 + .12 * math.cos(w), .70 + .08 * math.sin(w), 2.62 + .04 * i), .075, 12), F('stiel'), True)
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
    """Kombüse: gestrandeter Schiffsrumpf als Café – Theke im ausgeschnittenen Fenster, Tische an Deck unter einer Lichterkette,
    kurzes gestreiftes Segeldach, Laternen, Fische, Ofenrohr mit Rauch."""
    g = Gruppe('kombuese')
    k, hz, tief = .86, 1.30, .30

    def rumpf(u, v, kk=1.0):
        p = B.rumpf(u, v, k * kk)
        return Vector((p.x, p.y, p.z * hz - tief))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -1.0, .74))
    schnitt = bpy.context.object
    schnitt.scale = (1.80, 1.0, .58)
    schnitt.hide_render = True
    n = 5
    for i in range(n):
        ob = flaeche(lambda u, v, i=i: rumpf(u, (i + v * 1.04) / n, 1 + .035 * math.sin(math.pi * min(1, v))), 130, 6, .10)
        bo = ob.modifiers.new('b', 'BOOLEAN')
        bo.operation, bo.object, bo.solver = 'DIFFERENCE', schnitt, 'EXACT'
        A.dazu(g, ob, F(('planke2', 'planke', 'planke3', 'petrol', 'planke')[i]), True)
    dicht(g, [rumpf(j / 70, 1.0, 1.03) for j in range(71)], [.10] * 71, 'planke2')
    dicht(g, [rumpf(j / 70, .30, 1.05) for j in range(71)], [.05] * 71, 'messing')
    p = [rumpf(j / 80, .93, .97) for j in range(80)]
    A.dazu(g, _netz('deck', [(a.x, a.y, a.z) for a in p], [tuple(range(80))]), F('planke3'))
    zd = p[0].z
    # Fensterrahmen, innen warmes Licht und Regal mit Krügen
    block(g, [((0, -.86, 1.05), (1.92, .14, .10), (0, 0, 0))] + [((s * .92, -.86, .74), (.10, .14, .66), (0, 0, 0)) for s in (-1, 1)], 'planke2', .03)
    block(g, [((0, .22, .74), (1.9, .10, .62), (0, 0, 0))], 'planke2', .02)
    block(g, [((0, .10, .84), (1.7, .26, .05), (0, 0, 0))], 'planke3', .015)
    for i, m in enumerate(('rot', 'weiss', 'tuerkis', 'zitrone', 'rot', 'weiss')):
        A.dazu(g, drehkoerper([(.07, 0), (.10, .08), (.08, .18), (.05, .22)], p=(-.70 + i * .28, .08, .87)), F(m), True)
    l = licht('POINT', (0, -.30, .80), (0, 0, 0), 45, '#ffa040', .25)
    l.parent = g.leer
    A.dazu(g, _netz('glut', [(-.9, .16, .44), (.9, .16, .44), (.9, .16, 1.04), (-.9, .16, 1.04)], [(0, 1, 2, 3)]), A.mat('#ff9c3a', .6, leucht=.45))
    # Theke mit Fischen, Bechern, Broten
    block(g, [((0, -.90, .44), (2.0, .50, .10), (0, 0, 0))], 'planke3', .03)
    for i, x in enumerate((-.60, .05)):
        einhaengen(g, fisch('orange' if i else 'silber', 'zitrone' if i else 'petrol', .40), (x, -.95, .64), (0, 0, 0))
    for x, m in ((.52, 'weiss'), (.70, 'rot')):
        A.dazu(g, drehkoerper([(.08, 0), (.09, .16), (.085, .19)], p=(x, -.92, .49)), F(m), True)
        A.dazu(g, ring((x + .09, -.92, .58), .04, .015, (math.pi / 2, 0, 0)), F(m), True)
    A.dazu(g, kugel((-.28, -1.0, .55), (.14, .11, .07), 16), F('stroh2'), True)
    A.dazu(g, kugel((.88, -.94, .57), (.12, .10, .08), 16), F('stroh2'), True)
    # kurzes Segeldach auf zwei Rudern
    for s in (-1, 1):
        dicht(g, [(s * 1.05, -1.46, 0), (s * 1.05, -1.46, 1.30)], [.045, .04], 'planke3')
        A.dazu(g, kugel((s * 1.05, -1.46, .16), (.10, .04, .22), 14), F('rot'), True)
    for i in range(6):
        def f(u, v, i=i):
            x = -1.12 + 2.24 * (i + u) / 6
            z = 1.46 - .18 * v - .04 * math.sin(math.pi * v)
            y = -.84 - .66 * v
            if v > .84:
                z -= (v - .84) / .16 * .16 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .04 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 12, 22, .05), F('rot' if i % 2 == 0 else 'segel'), True)
    for s in (-1, 1):
        sturmlaterne(g, s * 1.05, -1.62, 1.0, .80, 12)
    # an Deck: Tische und Hocker, Lichterkette vom Mast
    for x, y in ((-.15, .05), (.80, .10)):
        A.dazu(g, drehkoerper([(.24, 0), (.24, .05)], p=(x, y, zd + .42)), F('planke3'), True)
        dicht(g, [(x, y, zd), (x, y, zd + .42)], [.045, .045], 'planke2')
        for q in (-1, 1):
            A.dazu(g, drehkoerper([(.11, 0), (.11, .06)], p=(x + q * .36, y - .05, zd + .24)), F('rot' if q < 0 else 'tuerkis'), True)
            dicht(g, [(x + q * .36, y - .05, zd), (x + q * .36, y - .05, zd + .24)], [.03, .03], 'planke2')
    mx, my = -.95, .18
    dicht(g, [(mx, my, zd - .2), (mx, my, 2.95)], [.085, .07], 'planke2')
    dicht(g, [(mx - .48, my, 2.50), (mx + .48, my, 2.50)], [.045, .045], 'planke2')
    A.dazu(g, flaeche(lambda u, v: Vector((mx + .70 * u, my, 2.82 - .18 * v * (1 - .5 * u) + .03 * math.sin(5 * u))), 10, 4, .03), F('tuerkis'), True)
    kreuz(g, mx, my, 2.95, .60)
    for ende in ((1.95, .0, 1.30), (-2.05, .0, 1.30)):
        a, e = Vector((mx, my, 2.42)), Vector(ende)
        pts = [a.lerp(e, t) - Vector((0, 0, .32 * math.sin(math.pi * t))) for t in (0, .2, .4, .6, .8, 1)]
        dicht(g, pts, [.012] * 6, 'eisen')
        for t in (.12, .26, .40, .54, .68, .82):
            pp = a.lerp(e, t) - Vector((0, 0, .32 * math.sin(math.pi * t) + .05))
            A.dazu(g, kugel(tuple(pp), (.05, .05, .065), 12), A.mat(('#ffd04a', '#ff9a3a', '#ffe680')[round(t * 10) % 3], .4, leucht=1.8), True)
    ox = 1.05
    dicht(g, [(ox, .25, zd - .2), (ox, .25, 2.05)], [.075, .075], 'eisen')
    A.dazu(g, drehkoerper([(.14, 0), (.14, .05), (.04, .15)], p=(ox, .25, 2.05)), F('eisen'), True)
    for i, (x, z, r) in enumerate(((1.10, 2.32, .13), (1.24, 2.56, .17), (1.42, 2.82, .21))):
        A.dazu(g, kugel((x, .25, z), (r, r, r * .85), 16), F('weiss'), True)
    # Fischleine, Fass, Kiste, Sand, Seepocken
    dicht(g, [(-1.95, -.30, 1.30), (-1.72, -.62, 1.18), (-1.42, -.88, 1.22)], [.012] * 3, 'seil')
    for i, t in enumerate((.22, .52, .82)):
        einhaengen(g, fisch(('silber', 'orange', 'silber')[i], 'petrol', .32, False, False), (-1.95 + .53 * t, -.30 - .58 * t, .90), (0, 90, 0))
    fass(g, 1.95, -.62, 1.0)
    kiste(g, 1.62, -1.02, .44, .3)
    for i, (x, y, rx) in enumerate(((-1.5, -.92, .55), (.0, -1.02, .40), (1.25, -.88, .45), (-2.0, -.1, .45), (2.1, .2, .45))):
        A.dazu(g, kugel((x, y, 0), (rx, rx * .55, .16), 20), F('sand'), True)
    for x, z in ((-1.55, .16), (-1.40, .24), (1.35, .20), (1.50, .13)):
        A.dazu(g, kugel((x, -.85 - .01 * z, z), (.05, .02, .045), 10), F('seepocke'), True)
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
    weg = [Vector(t) for t in ((0, -.55, .36), (0, -.95, .40), (0, -1.16, .34), (0, -1.30, .16), (0, -1.48, .05), (0, -1.78, .03))]

    def zunge(u, v):  # Zunge als Teppich: liegt im Maul, hängt über die Unterlippe und läuft vorn auf den Boden aus
        k = v * (len(weg) - 1)
        i = min(int(k), len(weg) - 2)
        m = weg[i].lerp(weg[i + 1], k - i)
        br = .48 * (1 - .25 * v) * (1 - (2 * u - 1) ** 6 * .0)
        x = (2 * u - 1) * br
        rund = .05 * (1 - (2 * u - 1) ** 2)
        if v > .92:  # rundes Ende
            x *= math.sqrt(max(0.0, 1 - ((v - .92) / .08) ** 2)) * .6 + .4
        return m + Vector((x, 0, rund))
    A.dazu(g, flaeche(zunge, 16, 40, .05), F('zunge'), True)
    dicht(g, [weg[j] + Vector((0, 0, .055)) for j in range(1, 5)], [.022] * 4, 'zunge2' if 'zunge2' in T.FARBEN else 'koralle')
    for q in (-1, 1):
        A.dazu(g, kugel((q * 1.55, -.15, .16), (.24, .58, .10), 20, (0, 0, q * .3)), F('wal2'), True)
    # Schwanz kommt rechts hinten heraus, Flosse oben; Kreuz vorn oben, Fontäne dahinter
    dicht(g, [(.55, .55, .40), (1.20, 1.15, .45), (1.62, 1.55, .85), (1.80, 1.75, 1.45)], [.50, .38, .24, .14], 'wal')
    for q in (-1, 1):
        A.dazu(g, kugel((1.80 + q * .36, 1.78, 1.70 + .05 * q), (.44, .07, .23), 20, (0, q * -.45, 0)), F('wal'), True)
    top, _ = haut(math.pi / 2, .12)
    kreuz(g, top.x, top.y - .30, top.z - .02, .82)
    fontaene_bauen(g, (top.x - .50, top.y + .30, top.z - .18), .80)
    for s in (-1, 1):
        pfahl(g, s * 1.25, -1.15, 0, 1.0, .07, False)
        dicht(g, [(s * 1.25, -1.15, .98), (s * 1.25, -1.32, 1.0)], [.025, .025], 'eisen')
        sturmlaterne(g, s * 1.25, -1.32, .64, .8, 12)
    return g


# ---------- Kleinkram: Seepocken, Tang, Seestern, Anker ----------
def seepocken(g, p, n=5, s=1.0, dreh=(0, 0, 0), saat=0):
    """Ein Grüppchen Seepocken (kleine Kegel mit Loch) auf einer Fläche; dreh = Drehung der Fläche (Normale +Z)."""
    q = random.Random(saat)
    m = Euler(dreh).to_matrix()
    for i in range(n):
        d = m @ Vector((q.uniform(-.14, .14) * s, q.uniform(-.10, .10) * s, 0))
        r = q.uniform(.035, .06) * s
        o = drehkoerper([(r, 0), (r * .85, r * .5), (r * .45, r)], seg=16, p=(0, 0, 0))
        o.location = Vector(p) + d
        o.rotation_euler = dreh
        A.dazu(g, o, F('seepocke'), True)
        A.dazu(g, kugel(tuple(Vector(p) + d + m @ Vector((0, 0, r * .98))), (r * .26, r * .26, r * .10), 10, dreh), A.mat('#8a7a66', .7), True)


def tang(g, start, richtung, laenge, s=1.0, saat=0, m='tang'):
    """Wellige Tangsträhne: von start in Richtung richtung (wird nach unten gezogen)."""
    q = random.Random(saat)
    d = Vector(richtung).normalized()
    quer = d.cross(Vector((0, 1, 0)))
    if quer.length < .1:
        quer = Vector((1, 0, 0))
    quer.normalize()
    pts = [Vector(start) + d * laenge * t + quer * .07 * s * math.sin(t * 9 + saat) for t in (0, .2, .4, .6, .8, 1.0)]
    A.dazu(g, rohr(pts, [.05 * s, .045 * s, .04 * s, .035 * s, .03 * s, .012 * s], 6), F(m), True)


def seestern(g, p, s=1.0, dreh=(0, 0, 0), m='orange'):
    mt = Euler(dreh).to_matrix()
    for i in range(5):
        w = i * 2 * math.pi / 5 + math.pi / 2
        pts = [Vector(p) + mt @ Vector((r * math.cos(w) * s, r * math.sin(w) * s, .04 * s * (1 - r / .32))) for r in (0, .12, .22, .32)]
        A.dazu(g, rohr(pts, [.08 * s, .06 * s, .04 * s, .015 * s], 6), F(m), True)
    A.dazu(g, kugel(tuple(Vector(p) + mt @ Vector((0, 0, .03 * s))), (.09 * s, .09 * s, .05 * s), 14), F(m), True)


def anker_teil(g, x, y, z, s=1.0, seil=True):
    """Dicker Anker, steht senkrecht: Ring oben, Querstock, Schaft, gebogene Arme mit Flunken."""
    e = 'eisen'
    dicht(g, [(x, y, z + .25 * s), (x, y, z + 1.55 * s)], [.085 * s, .075 * s], e)
    A.dazu(g, ring((x, y, z + 1.72 * s), .15 * s, .045 * s, (math.pi / 2, 0, 0)), F('messing'), True)
    dicht(g, [(x - .52 * s, y, z + 1.42 * s), (x + .52 * s, y, z + 1.42 * s)], [.06 * s, .06 * s], 'planke2')
    for q in (-1, 1):
        A.dazu(g, kugel((x + q * .55 * s, y, z + 1.42 * s), .075 * s, 12), F('messing'), True)
        pts = [(x, y, z + .28 * s), (x + q * .30 * s, y, z + .22 * s), (x + q * .55 * s, y, z + .42 * s), (x + q * .66 * s, y, z + .70 * s)]
        dicht(g, pts, [.08 * s, .075 * s, .07 * s, .05 * s], e)
        A.dazu(g, A.platte([(x + q * .50 * s, z + .58 * s), (x + q * .86 * s, z + .70 * s), (x + q * .64 * s, z + .98 * s)], y - .04 * s, .08 * s, .02), F(e), True)
    A.dazu(g, kugel((x, y, z + .26 * s), (.13 * s, .09 * s, .11 * s), 14), F(e), True)
    if seil:
        for i in range(4):
            A.dazu(g, ring((x, y, z + (.70 + .07 * i) * s), .12 * s, .035 * s, (.25, .1 * i, 0)), F('seil'), True)


# ---------- UI ----------
def truhe(auf=False):
    """Schatztruhe vom Meeresgrund: Holz mit Messing, Deckel in Petrol, Seepocken, Tang, Seestern; offen voller Gold, Perlen, Fische."""
    g = Gruppe('truhe')
    block(g, [((0, 0, .36), (1.5, .92, .66), (0, 0, 0))], 'planke3', .05)
    block(g, [((x, 0, .37), (.17, 1.0, .72), (0, 0, 0)) for x in (-.68, .68)] + [((0, 0, .06), (1.62, 1.0, .13), (0, 0, 0)), ((0, -.02, .68), (1.62, 1.0, .11), (0, 0, 0))], 'messing', .035)
    if not auf:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), -.48 * math.cos(math.pi * u), .72 + .46 * math.sin(math.pi * u))), 30, 4, .07), F('petrol'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, -.50 * math.cos(math.pi * i / 14), .72 + .50 * math.sin(math.pi * i / 14)) for i in range(15)], [.075] * 15, 'messing')
        for x in (-.72, .72):
            A.dazu(g, kugel((x, 0, .72), (.05, .46, .44)), F('petrol2'), True)
        seepocken(g, (-.38, -.30, 1.12), 5, 1.0, (.55, 0, 0), 1)
        tang(g, (.30, -.08, 1.20), (.25, -.9, -.6), .85, 1.0, 2)
        tang(g, (.40, .05, 1.18), (.45, -.7, -.8), .95, .9, 5, 'blatt2')
        seestern(g, (-.30, -.53, .36), .75, (math.pi / 2, 0, .3))
    else:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), .48 + .34 * math.sin(math.pi * u), .78 + .92 * u)), 30, 4, .07), F('petrol'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, .44 + .30 * math.sin(math.pi * i / 14), .76 + .94 * i / 14) for i in range(15)], [.075] * 15, 'messing')
        A.dazu(g, kugel((0, 0, .74), (.68, .40, .16)), A.mat('#ffd860', .4, leucht=1.6), True)
        q = random.Random(7)
        for i in range(26):  # Goldmünzen
            x, y = q.uniform(-.58, .58), q.uniform(-.30, .30)
            z = .78 + .16 * (1 - (x / .7) ** 2) * (1 - (y / .4) ** 2) + q.uniform(0, .05)
            o = drehkoerper([(.10, 0), (.10, .03)], seg=24)
            o.location, o.rotation_euler = (x, y, z), (q.uniform(-.6, .6), q.uniform(-.6, .6), 0)
            A.dazu(g, o, F('gold'), True)
        for i, (x, y, z) in enumerate(((-.42, -.18, .96), (-.30, -.26, .93), (-.18, -.30, .90), (.35, .10, 1.0), (.48, -.14, .92), (.05, .22, 1.02))):
            A.dazu(g, kugel((x, y, z), .07, 18), A.mat('#fff6ee', .12, leucht=.15), True)
        einhaengen(g, fisch('silber', 'petrol', .40), (.18, -.10, 1.08), (0, -30, 25))
        einhaengen(g, fisch('orange', 'zitrone', .34), (-.25, .12, 1.10), (0, -50, 160))
        seestern(g, (.52, -.30, .98), .55, (.5, 0, .2))
        licht('POINT', (0, -.1, 1.3), (0, 0, 0), 30, '#ffc040', .2)
        seepocken(g, (-.55, .62, 1.30), 4, .9, (-1.1, 0, 0), 3)
        tang(g, (.55, .80, 1.62), (.3, -.1, -1), .75, .9, 4)
    block(g, [((0, -.50, .60), (.30, .12, .34), (0, 0, 0))], 'messing', .05)
    A.dazu(g, kugel((0, -.57, .62), (.055, .03, .065)), F('nacht'), True)
    seepocken(g, (.55, -.47, .24), 6, 1.0, (math.pi / 2, 0, 0), 9)
    seepocken(g, (-.70, -.47, .14), 3, .8, (math.pi / 2, 0, 0), 11)
    return g


def sonne():
    """Kleine Comic-Sonne (= ein Tag im Fisch): goldene Scheibe mit Strahlen und frohem Gesicht."""
    g = Gruppe('sonne')
    c, r = (0, 0, 1.0), (.62, .26, .62)
    A.dazu(g, kugel(c, r, 40), F('zitrone'), True)
    for i in range(12):
        w = i * 2 * math.pi / 12 + math.pi / 12
        l, b = (.40, .17) if i % 2 == 0 else (.28, .13)
        a = (.66 * math.cos(w), .66 * math.sin(w))
        quer = (-math.sin(w) * b, math.cos(w) * b)
        A.dazu(g, A.platte([(a[0] - quer[0], 1 + a[1] - quer[1]), (a[0] + quer[0], 1 + a[1] + quer[1]), ((.66 + l) * math.cos(w), 1 + (.66 + l) * math.sin(w))], -.07, .14, .03), F('orange' if i % 2 == 0 else 'zitrone'), True)
    T.auge(g, c, r, math.pi / 2 + .32, .28, 1.0, (1,), True)
    T.auge(g, c, r, math.pi / 2 - .32, .28, 1.0, (1,), True)
    T.linie(g, c, r, [(math.pi / 2 + .36, -.18), (math.pi / 2 + .18, -.34), (math.pi / 2, -.38), (math.pi / 2 - .18, -.34), (math.pi / 2 - .36, -.18)], .03, A.mat(T.NACHT, .4))
    for d in (.50, -.50):
        T.fleck(g, c, r, math.pi / 2 + d, -.08, (.10, .02, .06), A.mat('#ff8a6a', .6), 1.01)
    return g


def fass_fische():
    """Was der Wal verliert: Fass voller Fische."""
    g = Gruppe('fass')
    A.dazu(g, drehkoerper([(.34, 0), (.42, .30), (.42, .50), (.34, .80)]), F('planke'), True)
    for h, r in ((.10, .375), (.40, .43), (.70, .375)):
        A.dazu(g, ring((0, 0, h), r, .04), F('eisen'), True)
    for i in range(8):
        w = i * 2 * math.pi / 8
        dicht(g, [(.40 * math.cos(w), .40 * math.sin(w), .05), (.43 * math.cos(w), .43 * math.sin(w), .40), (.36 * math.cos(w), .36 * math.sin(w), .78)], [.012] * 3, 'planke2')
    A.dazu(g, drehkoerper([(.33, 0), (.33, .03)], p=(0, 0, .66)), F('planke2'), True)
    A.dazu(g, ring((0, 0, .79), .345, .035), F('planke2'), True)
    for i, (x, y, d, m) in enumerate(((-.16, .02, (0, -120, 10), 'silber'), (.16, -.04, (0, -58, -12), 'orange'), (.02, .16, (0, -88, 70), 'silber'))):
        einhaengen(g, fisch(m, 'petrol' if m == 'silber' else 'zitrone', .34, False), (x, y, .92), d)
    return g


def fass_gold():
    """Proviantfass mit goldenen Bändern (Minispiel)."""
    g = Gruppe('fass')
    A.dazu(g, drehkoerper([(.34, 0), (.42, .30), (.42, .50), (.34, .80)]), F('planke3'), True)
    for h, r in ((.10, .375), (.24, .415), (.56, .415), (.70, .375)):
        A.dazu(g, ring((0, 0, h), r, .045), F('gold'), True)
    for i in range(10):
        w = i * 2 * math.pi / 10
        dicht(g, [(.40 * math.cos(w), .40 * math.sin(w), .05), (.43 * math.cos(w), .43 * math.sin(w), .40), (.36 * math.cos(w), .36 * math.sin(w), .78)], [.012] * 3, 'planke2')
    A.dazu(g, drehkoerper([(.335, 0), (.335, .035)], p=(0, 0, .76)), F('planke'), True)
    A.dazu(g, kugel((0, 0, .80), (.08, .08, .03), 14), F('gold'), True)
    return g


def kiste_spiel():
    g = Gruppe('kiste')
    kiste(g, 0, 0, .9, 0)
    for z in (.30, .60):
        dicht(g, [(-.44, -.43, z), (.44, -.43, z)], [.03, .03], 'seil')
    return g


def deck_symbol():
    """Quest „Ladung über Bord!“: kleines Schiff kippt, Kiste rutscht über Bord, Fass an Deck, Spritzer."""
    g = Gruppe('deck')
    s = Gruppe('boot')

    def p(u, v, k=1.0):
        w = 2 * math.pi * u
        x = math.copysign(abs(math.sin(w)) ** .85, math.sin(w)) * (.80 + .45 * v) * k
        y = math.copysign(abs(math.cos(w)) ** .75, math.cos(w)) * (.26 + .22 * v) * k
        return Vector((x, y, .02 + .55 * v + .16 * abs(x) ** 2.4 * v))
    for i, m in enumerate(('rot', 'planke', 'petrol')):
        A.dazu(s, flaeche(lambda u, v, i=i: p(u, (i + v * 1.05) / 3), 80, 4, .07), F(m), True)
    dicht(s, [p(i / 60, 1.0) for i in range(61)], [.06] * 61, 'planke2')
    A.dazu(s, _netz('d', [tuple(p(i / 40, .88, .97)) for i in range(40)], [tuple(range(40))]), F('planke3'))
    f = fass_gold()
    einhaengen(s, f, (-.35, 0, .45), (0, 0, 0), .62)
    einhaengen(g, s, (-.10, 0, .30), (0, 21, 0))
    k = Gruppe('k')
    kiste(k, 0, 0, .56, 0)
    einhaengen(g, k, (1.42, -.12, .42), (0, -38, 12))
    for i in range(3):  # Bewegungsstriche
        dicht(g, [(.92 - .08 * i, -.35, .98 - .16 * i), (1.10 - .08 * i, -.35, .86 - .16 * i)], [.025, .025], 'weiss')
    T.wellenberg(g, 1.70, .70, .14, .05, 0, 5, True)
    spritzer(g, (1.25, -.1, .10), .9, 3, 8)
    return g


def tauch_symbol():
    """Quest „Tauch ab!“: der Wal taucht steil ab, der Kopf ist schon unter Wasser, die Schwanzflosse ragt hoch, Gischt und Tropfen."""
    g = Gruppe('tauch')
    T.wellenberg(g, 1.15, .72, .14, 1.05, 0, 9, True)
    w = wal(fontaene=False, kipp=40)
    einhaengen(g, w, (-.55, 0, .30), (0, 40, -10))  # Nase taucht gerade ein (die Haltefläche bei z=0 schneidet sie ab), Gesicht bleibt zu sehen
    gischtring(g, .55, .40, 1.10, 0, .12, 18, 4, .8)
    spritzer(g, (1.55, -.2, .10), .8, 5, 6)
    spritzer(g, (.75, -.25, .10), .7, 7, 5)
    for i, (x, z, r) in enumerate(((1.75, .45, .08), (1.95, .75, .065), (1.80, 1.02, .05))):
        A.dazu(g, kugel((x, -.3, z), r, 14), A.mat('#d8f8ff', .15, leucht=.2), True)
    return g


# ---------- Minispiel-Bilder ----------
def schiff():
    """Frachtschiff von der Seite (Minispiel „Ladung über Bord!“): gerades Deck, Mast mit zerrissenem Segel, Luke in der Mitte."""
    g = Gruppe('schiff')
    L, D = 3.1, 1.55
    wb = lambda x: .95 * max(0.0, 1 - (abs(x) / (L + .12)) ** 2.4) ** .5
    zb = lambda x: .12 + 1.0 * (abs(x) / L) ** 2.6

    def p(u, v):
        x = -L + 2 * L * u
        t = math.pi * v
        return Vector((x, -wb(x) * math.cos(t), D - (D - zb(x)) * math.sin(t)))
    for v0, v1, m in ((0, .11, 'petrol'), (.11, .23, 'planke3'), (.23, .35, 'planke'), (.35, .65, 'rot'), (.65, .77, 'planke'), (.77, .89, 'planke3'), (.89, 1.0, 'petrol')):
        A.dazu(g, flaeche(lambda u, v, a=v0, b=v1: p(u, a + (b - a) * v), 96, 5, .08), F(m), True)
    dicht(g, [p(j / 80, .35) - Vector((0, .02, 0)) for j in range(1, 80)], [.035] * 79, 'messing')
    # Bordwand über Deck, an Bug und Heck höher
    hb = lambda x: .14 + .40 * (abs(x) / L) ** 4
    for s in (-1, 1):
        A.dazu(g, flaeche(lambda u, v, s=s: Vector((-L + 2 * L * u, s * wb(-L + 2 * L * u), D - .02 + hb(-L + 2 * L * u) * v)), 96, 3, .06), F('planke2' if s > 0 else 'petrol'), True)
        dicht(g, [Vector((-L + 2 * L * j / 80, s * wb(-L + 2 * L * j / 80), D + hb(-L + 2 * L * j / 80))) for j in range(81)], [.05] * 81, 'planke2')
    A.dazu(g, _netz('deck', [(x, -wb(x), D) for x in (-L + 2 * L * j / 60 for j in range(61))] + [(x, wb(x), D) for x in (L - 2 * L * j / 60 for j in range(61))], [tuple(range(122))]), F('planke3'))
    # Luke in der Mitte (offen)
    LH = .40  # Lukenkasten ragt über die Bordwand, damit man ihn von der Seite sieht
    block(g, [((0, -.30, D + LH / 2), (1.0, .10, LH), (0, 0, 0)), ((0, .30, D + LH / 2), (1.0, .10, LH), (0, 0, 0)), ((-.45, 0, D + LH / 2), (.10, .70, LH), (0, 0, 0)), ((.45, 0, D + LH / 2), (.10, .70, LH), (0, 0, 0))], 'planke2', .025)
    dicht(g, [(-.52, -.36, D + LH + .01), (.52, -.36, D + LH + .01)], [.035, .035], 'messing')
    for x in (-.30, 0, .30):
        A.dazu(g, kugel((x, -.36, D + LH * .5), (.03, .02, .03), 8), F('messing'), True)
    A.dazu(g, _netz('loch', [(-.40, -.25, D + LH - .02), (.40, -.25, D + LH - .02), (.40, .25, D + LH - .02), (-.40, .25, D + LH - .02)], [(0, 1, 2, 3)]), A.mat('#1c1420', .8))
    # Bullaugen
    for x in (-2.25, -.85, .85, 2.20):
        zz = D - .48
        s = min(.99, .48 / max(.01, D - zb(x)))
        bullauge(g, x, -wb(x) * math.sqrt(1 - s * s) - .03, zz, .14)
    # Mast, Rah, zerrissenes Segel, Wanten, Wimpel
    mx = -1.45
    dicht(g, [(mx, 0, D - .1), (mx, 0, 5.45)], [.11, .075], 'planke2')
    A.dazu(g, drehkoerper([(.22, 0), (.30, .26), (.30, .34)], p=(mx, 0, 4.82)), F('planke'), True)
    A.dazu(g, ring((mx, 0, 5.15), .30, .04), F('planke2'), True)
    dicht(g, [(mx - 1.30, -.06, 4.50), (mx + 1.30, -.06, 4.50)], [.06, .06], 'planke2')
    for i in range(5):
        def segel(u, v, i=i):
            uu = (i + u) / 5
            x = mx - 1.18 + 2.36 * uu
            h = 2.25 * (.64 + .22 * abs(math.sin(8.5 * uu + .6)) + .10 * math.sin(23 * uu)) * (1 - .1 * abs(2 * uu - 1))
            z = 4.44 - h * v
            return Vector((x, -.10 - .26 * math.sin(math.pi * v) * (.5 + .5 * math.sin(math.pi * uu)), z))
        A.dazu(g, flaeche(segel, 10, 14, .04), F('segel' if i % 2 == 0 else 'rot'), True)
    A.dazu(g, flaeche(lambda u, v: Vector((mx + .20 + .10 * u + .30 * v, -.30 - .05 * v, 2.50 - .55 * v + .06 * math.sin(6 * v))), 4, 8, .03), F('segel'), True)
    A.dazu(g, _netz('flicken', [(mx - .55, -.38, 3.70), (mx - .22, -.38, 3.68), (mx - .20, -.38, 3.40), (mx - .54, -.38, 3.42)], [(0, 1, 2, 3)]), F('planke3'))
    for ende in ((L + .35, 0, D + .62), (-L - .25, 0, D + .55)):
        dicht(g, [(mx, 0, 5.30), ende], [.018, .018], 'seil')
    A.dazu(g, flaeche(lambda u, v: Vector((mx + .75 * u, 0, 5.42 - .22 * v * (1 - .6 * u) + .05 * math.sin(6 * u))), 10, 4, .03), F('tuerkis'), True)
    # Bug mit goldenem Fisch, Heck mit Laterne und Ruder
    dicht(g, [(L - .02, 0, zb(L) + .1), (L + .20, 0, D + .15), (L + .34, 0, D + .70)], [.10, .09, .07], 'planke2')
    fi = fisch('silber', 'messing', .42, False, False)
    einhaengen(g, fi, (L + .45, 0, D + .86), (0, -35, 0))
    dicht(g, [(-L + .02, 0, zb(L) + .1), (-L - .14, 0, D + .25), (-L - .22, 0, D + .62)], [.10, .09, .07], 'planke2')
    dicht(g, [(-L - .20, 0, D + .55), (-L - .46, 0, D + .55)], [.03, .03], 'eisen')
    sturmlaterne(g, -L - .46, 0, D + .25, .85, 14)
    A.dazu(g, A.platte([(-L + .12, .72), (-L - .26, .66), (-L - .30, 1.42), (-L + .10, 1.48)], -.05, .10, .03), F('planke2'), True)
    for z in (.95, 1.30):
        A.dazu(g, ring((-L + .02, 0, z), .09, .03, (0, math.pi / 2, 0)), F('eisen'), True)
    rettungsring(g, 1.85, -wb(1.85) - .08, D + .10, .20)
    return g


def jona_luke():
    """Jona schläft in der Luke: Kopf mit Zipfelmütze und Arme auf dem Lukenrand, Mund offen (schnarcht)."""
    g = Gruppe('jonaluke')
    st = farbe(*WF.STOFF['lila'])
    zr = .18
    A.dazu(g, drehkoerper([(.30, 0), (.30, .30), (.24, .48), (.14, .58)], stauch=(1, .80), p=(0, .05, zr - .25)), st, True)
    ha = T.gesicht(g, .78, 'braun', 'mittel', bart=True, augen='zu', mund='schnarch', muetze=('rot', 'weiss'))
    for q in (-1, 1):
        A.dazu(g, rohr([(q * .24, .02, .42), (q * .40, -.20, .26), (q * .14, -.34, .24)], [.10, .095, .085], 6), st, True)
        A.dazu(g, kugel((q * .08, -.36, .26), (.08, .08, .07), 16), ha, True)
    block(g, [((0, -.30, .09), (1.0, .10, .18), (0, 0, 0)), ((0, .30, .09), (1.0, .10, .18), (0, 0, 0)), ((-.45, 0, .09), (.10, .70, .18), (0, 0, 0)), ((.45, 0, .09), (.10, .70, .18), (0, 0, 0))], 'planke2', .025)
    dicht(g, [(-.52, -.36, .19), (.52, -.36, .19)], [.035, .035], 'messing')
    return g


def netz_haengend():
    """Hängendes Fischernetz (Minispiel „Tauch ab!“): Seil mit Korken oben, Maschen, Bleigewichte unten, Tang."""
    g = Gruppe('netz')
    dicht(g, [(-.55, 0, 2.05), (0, 0, 2.0), (.55, 0, 2.05)], [.04, .04, .04], 'seil')
    for i in range(6):
        A.dazu(g, kugel((-.50 + i * .20, 0, 2.02), (.07, .07, .055), 14), F('rot' if i % 2 else 'zitrone'), True)
    w = lambda v: .55 - .18 * v
    netz(g, lambda u, v: Vector(((u - .5) * 2 * w(v) + .05 * math.sin(3 * v), -.04 * math.sin(math.pi * u), 1.98 - 1.80 * v)), 12, 18, 'seil', .018)
    for i in range(6):
        u = (i + .5) / 6
        A.dazu(g, kugel(((u - .5) * 2 * w(1) + .05 * math.sin(3), 0, .17), (.055, .055, .07), 12), F('eisen'), True)
    tang(g, (-.30, -.02, 1.6), (.1, 0, -1), .9, .9, 3, 'blatt2')
    tang(g, (.25, -.02, 1.2), (-.1, 0, -1), .7, .8, 6)
    return g


def fels_saeule():
    """Felssäule vom Meeresgrund: gestapelte Brocken, Tang, Seepocken, Koralle, Seestern."""
    g = Gruppe('fels')
    for i, (x, z, r) in enumerate(((0, .28, .52), (.08, .82, .42), (-.06, 1.30, .36), (.05, 1.72, .30), (-.02, 2.05, .22))):
        A.dazu(g, klotz((x, 0, z), (r * 1.08, r * .9, r * .78), i + 31), F('fels' if i % 2 == 0 else 'fels2'))
    for i, (x, h) in enumerate(((-.45, .9), (.42, .7), (-.25, .55), (.28, 1.1))):
        tang(g, (x, -.15, .02), (.05 * (-1) ** i, 0, 1), h, 1.0, i + 2, 'tang' if i % 2 else 'blatt2')
    seepocken(g, (.20, -.36, .95), 5, 1.0, (math.pi / 2, 0, 0), 2)
    seepocken(g, (-.15, -.30, 1.55), 4, .9, (math.pi / 2, 0, 0), 4)
    for i, w in enumerate((-.5, 0, .5)):
        dicht(g, [(-.32, -.25, .62), (-.32 + .22 * math.sin(w), -.30, .95 + .05 * i)], [.05, .035], 'koralle')
        A.dazu(g, kugel((-.32 + .22 * math.sin(w), -.30, .97 + .05 * i), .05, 10), F('koralle'), True)
    seestern(g, (.12, -.40, .35), .6, (math.pi / 2, 0, .2))
    return g


def qualle():
    """Qualle (Minispiel „Tauch ab!“, nicht berühren): rosa-lila Schirm mit Gesicht, Mundarme und dünne Tentakel."""
    g = Gruppe('qualle')
    zs = 1.25
    A.dazu(g, drehkoerper([(.52, 0), (.54, .05), (.50, .18), (.38, .36), (.20, .48), (.01, .52)], p=(0, 0, zs)), farbe('#a04cb8', '#e896f6', '#ffe0ff', 0, .25), True)
    for i in range(12):
        w = i * 2 * math.pi / 12
        A.dazu(g, kugel((.50 * math.cos(w), .50 * math.sin(w), zs + .01), (.09, .09, .07), 12), F('qualle'), True)
    A.dazu(g, kugel((0, 0, zs + .14), (.30, .30, .22), 20), A.mat('#ffb8f4', .4, leucht=.35), True)
    c, r = (0, 0, zs + .02), (.54, .54, .50)
    for q in (-1, 1):
        T.fleck(g, c, r, math.pi / 2 + q * .30, .32, (.10, .04, .12), A.mat('#ffffff', .25), 1.0)
        T.fleck(g, c, r, math.pi / 2 + q * .30 - .02, .30, (.055, .03, .07), A.mat(T.NACHT, .15), 1.03)
        T.fleck(g, c, r, math.pi / 2 + q * .30 - .04, .36, (.02, .02, .02), A.mat('#ffffff', .2, leucht=1), 1.05)
    T.linie(g, c, r, [(math.pi / 2 + .12, .12), (math.pi / 2, .08), (math.pi / 2 - .12, .12)], .018, A.mat(T.NACHT, .4))
    for i in range(4):  # Mundarme: dicke, wellige Bänder
        w = i * math.pi / 2 + .4
        pts = [(.14 * math.cos(w) + .06 * math.sin(t * 6 + i), .14 * math.sin(w) * .5, zs - t * .95) for t in (0, .25, .5, .75, 1)]
        A.dazu(g, rohr(pts, [.08, .075, .065, .05, .02], 6), F('qualle'), True)
    for i in range(8):  # dünne Tentakel
        w = i * 2 * math.pi / 8
        pts = [(.42 * math.cos(w) + .05 * math.sin(t * 8 + i), .42 * math.sin(w) * .6, zs - t * 1.15) for t in (0, .2, .4, .6, .8, 1)]
        A.dazu(g, rohr(pts, [.022] * 5 + [.008], 5), F('qualle'), True)
    return g


# ---------- Deko ----------
def anker():
    g = Gruppe('anker')
    A.dazu(g, kugel((0, 0, 0), (.70, .45, .16), 20), F('sand'), True)
    anker_teil(g, 0, 0, -.10, 1.0)
    dicht(g, [(0, -.12, .72), (.25, -.40, .30), (.55, -.42, .04), (.95, -.25, .03)], [.04] * 4, 'seil')
    return g


def netze():
    g = Gruppe('netze')
    for x in (-.70, .70):
        dicht(g, [(x, 0, 0), (x, 0, 1.70)], [.07, .06], 'planke')
    dicht(g, [(-.82, 0, 1.64), (.82, 0, 1.64)], [.055, .055], 'planke2')
    netz(g, lambda u, v: Vector((-.64 + 1.28 * u, -.05 - .12 * math.sin(math.pi * v) * (.6 + .4 * math.sin(math.pi * u)), 1.60 - 1.25 * v - .14 * math.sin(math.pi * u) * v)), 14, 12, 'seil', .016)
    for i in range(6):
        A.dazu(g, kugel((-.55 + i * .22, -.03, 1.58), (.075, .06, .055), 14), F('rot' if i % 2 else 'zitrone'), True)
    A.dazu(g, drehkoerper([(.26, 0), (.32, .20), (.34, .34)], p=(.55, -.55, 0)), F('stroh2'), True)
    for z, r in ((.08, .29), (.22, .33), (.34, .345)):
        A.dazu(g, ring((.55, -.55, z), r, .035), F('planke3'), True)
    for i, d in enumerate((20, -25, 60)):
        einhaengen(g, fisch(('silber', 'orange', 'silber')[i], 'petrol', .30, False, False), (.55 + (i - 1) * .12, -.55, .40 + .03 * i), (0, -10, d))
    return g


def faesser():
    g = Gruppe('faesser')
    for x, y, s in ((-.42, .15, 1.0), (.40, .18, 1.0)):
        f = fass_gold() if x > 0 else fass_fische()
        einhaengen(g, f, (x, y, 0), (0, 0, 20 * x), s)
    f = Gruppe('liegend')
    A.dazu(f, drehkoerper([(.30, 0), (.37, .26), (.37, .44), (.30, .70)]), F('planke'), True)
    for h, r in ((.09, .33), (.61, .33)):
        A.dazu(f, ring((0, 0, h), r, .04), F('eisen'), True)
    einhaengen(g, f, (-.05, -.42, .37), (90, 0, 75))
    seilrolle(g, .62, -.45, 0, .18, 3)
    return g


def kisten():
    g = Gruppe('kisten')
    kiste(g, -.40, .10, .66, .08)
    kiste(g, .36, .12, .62, -.12)
    kiste(g, -.02, .10, .55, .25, .66)
    block(g, [((.30, -.52, .16), (.60, .42, .32), (0, 0, -.15))], 'planke3', .03)
    for i, d in enumerate((10, -15, 30)):
        einhaengen(g, fisch(('silber', 'orange', 'silber')[i], 'petrol', .26, False, False), (.18 + .13 * i, -.52, .36), (0, 0, d))
    dicht(g, [(-.75, -.30, .02), (-.40, -.30, .40), (-.40, -.25, .66)], [.03, .03, .03], 'seil')
    return g


def ruderboot():
    g = Gruppe('ruderboot')
    wasser(g, .95, .55, .85, -.20, .01, 8, True, False)
    A.dazu(g, kugel((-.2, .05, -.05), (1.55, .80, .18), 24), F('sand'), True)

    def p(u, v, k=1.0):
        w = 2 * math.pi * u
        x = math.copysign(abs(math.sin(w)) ** .85, math.sin(w)) * (.80 + .38 * v) * k
        y = math.copysign(abs(math.cos(w)) ** .75, math.cos(w)) * (.26 + .26 * v) * k
        return Vector((x, y, .02 + .48 * v + .18 * abs(x) ** 2.4 * v))
    for i, m in enumerate(('weiss', 'rot', 'weiss')):
        A.dazu(g, flaeche(lambda u, v, i=i: p(u, (i + v * 1.05) / 3), 80, 4, .07), F(m), True)
    dicht(g, [p(i / 60, 1.0) for i in range(61)], [.06] * 61, 'planke2')
    A.dazu(g, _netz('b', [tuple(p(i / 40, .45, .95)) for i in range(40)], [tuple(range(40))]), F('planke3'))
    block(g, [((x, 0, .40), (.22, .86, .07), (0, 0, 0)) for x in (-.40, .35)], 'planke3')
    for s in (-1, 1):
        dicht(g, [(-.05, s * .15, .45), (.55, s * .62, .30)], [.03, .03], 'planke3')
        A.dazu(g, kugel((.62, s * .68, .28), (.18, .07, .035), 14, (0, 0, s * .8)), F('planke3'), True)
    dicht(g, [(-1.15, 0, .55), (-1.45, -.15, .30), (-1.75, -.25, .06)], [.03] * 3, 'seil')
    pfahl(g, -1.80, -.28, 0, .55, .07, False)
    return g


def felsen():
    g = Gruppe('felsen')
    for i, (x, y, r) in enumerate(((-.30, .05, .55), (.42, .08, .40), (.05, -.35, .26), (.80, -.25, .20))):
        A.dazu(g, klotz((x, y, r * .5), (r * 1.15, r, r * .95), i + 40), F('fels' if i % 2 == 0 else 'fels2'))
    seepocken(g, (-.30, -.42, .35), 5, 1.0, (1.1, 0, 0), 2)
    tang(g, (-.55, -.25, .45), (-.2, -.5, -1), .45, .9, 3)
    tang(g, (.30, -.20, .55), (.3, -.6, -1), .50, .9, 5, 'blatt2')
    seestern(g, (.42, -.25, .62), .6, (.6, 0, .4))
    # kleine Krabbe vorn
    k = Gruppe('krabbe')
    A.dazu(k, kugel((0, 0, .10), (.16, .12, .08), 18), F('orange'), True)
    for q in (-1, 1):
        dicht(k, [(q * .12, -.04, .10), (q * .22, -.12, .16), (q * .20, -.22, .18)], [.03, .03, .03], 'orange')
        A.dazu(k, kugel((q * .19, -.25, .19), (.07, .05, .05), 12), F('orange'), True)
        for j in range(3):
            dicht(k, [(q * .12, .02 * j, .07), (q * .24, .04 * j, .05), (q * .28, .05 * j, 0)], [.018] * 3, 'orange')
        dicht(k, [(q * .05, -.08, .15), (q * .06, -.10, .23)], [.012, .012], 'orange')
        A.dazu(k, kugel((q * .06, -.10, .25), .028, 10), A.mat('#ffffff', .3), True)
        A.dazu(k, kugel((q * .06, -.125, .255), .014, 8), A.mat(T.NACHT, .2), True)
    einhaengen(g, k, (.05, -.62, 0), (0, 0, 10), 1.2)
    return g


def sturmpalme(saat=0):
    """Palme im Sturm: der Stamm biegt sich, die Wedel wehen nach rechts, Kokosnüsse."""
    g = Gruppe('palme')
    q = random.Random(saat)
    A.dazu(g, kugel((0, 0, 0), (.62, .45, .14), 20), F('sand'), True)
    st = lambda t: Vector((-.12 * math.sin(math.pi * t) + .80 * t ** 2.2, 0, 2.85 * t))
    A.dazu(g, rohr([st(i / 8) for i in range(9)], [.24 - .012 * i for i in range(9)], 12), F('holz2'), True)
    for i in range(1, 15):  # Ringe am Stamm
        t = i / 15
        a, b2 = st(t - .01), st(t + .01)
        d = (b2 - a).normalized()
        o = ring(tuple(st(t)), .235 - .10 * t, .045, (0, math.atan2(d.x, d.z), 0))
        A.dazu(g, o, F('holz3' if i % 2 else 'holz'), True)
    top = st(1.0) + Vector((.02, 0, .08))
    for i in range(11):
        w = (i - 5) * .27 + q.uniform(-.06, .06)  # Winkel um die Vertikale, 0 = nach rechts
        lg = 1.30 + q.uniform(-.1, .25) - .06 * abs(i - 5)
        hoch = .35 - .10 * abs(i - 5) + (.25 if abs(i - 5) > 3 else 0)

        def blatt(u, v, w=w, lg=lg, hoch=hoch):
            breite = .34 * math.sin(math.pi * min(1, u * .9 + .08)) ** .7
            r = lg * u
            c, s = math.cos(w), math.sin(w)
            mitte = top + Vector((c * r, s * r * .75, hoch * math.sin(u * 2.4) - .62 * u * u))
            quer = Vector((-s, c * .75, 0)).normalized()
            return mitte + quer * (v - .5) * breite + Vector((0, 0, -abs(v - .5) * breite * .45))
        A.dazu(g, flaeche(blatt, 22, 6, .045), F('blatt' if i % 2 else 'blatt2'), True)
        dicht(g, [blatt(u, .5) + Vector((0, 0, .02)) for u in (0, .25, .5, .75, .95)], [.025, .022, .018, .012, .006], 'blatt3')
    for j, (dx, dy, dz) in enumerate(((-.12, -.12, -.20), (.05, -.16, -.24), (-.02, .04, -.28))):
        A.dazu(g, kugel(tuple(top + Vector((dx, dy, dz))), (.13, .13, .14), 14), F('holz' if j % 2 else 'dunkel'), True)
    return g


def matrose():
    g = WF.mensch('winken', 'blau', 'schwarz', 'mittel', bart=True, tuch='rot')
    for i in range(4):
        A.dazu(g, ring((-.30, -.24, .40 + i * .045), .16 - i * .012, .035), F('seil'), True)
    g.leer.scale = (1.6, 1.6, 1.6)
    return g


def jona_deko():
    """Jona sitzt schmollend auf einem Stein unter einem großen Rizinusblatt (Jona 4)."""
    g = Gruppe('jonadeko')
    A.dazu(g, kugel((0, 0, 0), (.85, .60, .12), 20), F('sand'), True)
    A.dazu(g, klotz((0, .05, .16), (.46, .36, .22), 3, .5), F('fels2'))
    j = jona_figur(True)
    einhaengen(g, j, (0, -.05, .32), (0, 0, 8), 1.30)
    dicht(g, [(.62, .40, 0), (.66, .40, 1.0), (.48, .36, 2.0), (.10, .32, 2.64)], [.10, .085, .065, .045], 'stiel')
    rizinusblatt(g, (.05, .30, 2.70), (.55, -.10, .25), 1.05, 'rizinus')
    dicht(g, [(.66, .26, 1.0), (1.00, .05, 1.42), (1.12, -.12, 1.56)], [.06, .045, .035], 'stiel')
    rizinusblatt(g, (1.14, -.14, 1.60), (1.0, .2, .8), .52, 'rizinus2')
    dicht(g, [(.48, .36, 2.0), (-.40, .30, 2.02), (-.78, .10, 1.84)], [.05, .04, .03], 'stiel')
    rizinusblatt(g, (-.82, .06, 1.84), (.9, -.2, -.7), .48, 'rizinus2')
    return g


def steg():
    g = Gruppe('steg')
    wasser(g, 1.55, 1.0, 0, 0, .01, 12)
    planken(g, -.70, .70, -.95, .95, .55, .12, 6, False)
    for x in (-.62, .62):
        for y in (-.85, 0, .85):
            pfahl(g, x, y, -.05, .55 if y > -.8 else .90, .085, y < -.8)
            gischtring(g, .13, .09, x, y - .02, .01, 7, int(10 * (x + y)) % 7, .4)
    seilrolle(g, -.30, .30, .55, .20, 3)
    return g


def wal_becken():
    """Großer Walrücken mit Fontäne in einem runden Becken (Deko)."""
    g = Gruppe('walbecken')
    rx, ry = 2.0, 1.25
    for i in range(30):
        w = 2 * math.pi * i / 30
        A.dazu(g, klotz((rx * 1.05 * math.cos(w), ry * 1.05 * math.sin(w), .14), (.24, .20, .20), i + 50, .5), F('fels2' if i % 2 else 'fels'))
    A.dazu(g, _netz('w', [(rx * math.cos(2 * math.pi * i / 64), ry * math.sin(2 * math.pi * i / 64), .16) for i in range(64)], [tuple(range(64))]), A.mat('#2596b0', .28))
    A.dazu(g, _netz('w2', [(rx * .72 * math.cos(2 * math.pi * i / 64), ry * .72 * math.sin(2 * math.pi * i / 64), .165) for i in range(64)], [tuple(range(64))]), A.mat('#45c0cc', .28))
    w = wal(fontaene=1.5, kipp=30)
    einhaengen(g, w, (0, 0, -.32), (0, 0, -18), 1.0)
    gischtring(g, 1.45, .62, -.05, 0, .17, 30, 8, .8)
    return g


def poller():
    g = Gruppe('poller')
    A.dazu(g, drehkoerper([(.30, 0), (.30, .08), (.22, .14), (.20, .55), (.26, .66), (.28, .76), (.10, .84)]), F('eisen'), True)
    A.dazu(g, ring((0, 0, .70), .27, .04), F('messing'), True)
    for i in range(3):
        A.dazu(g, ring((0, 0, .26 + i * .08), .24, .055, (.15 * (i - 1), .2, 0)), F('seil'), True)
    dicht(g, [(.20, -.10, .30), (.50, -.30, .10), (.90, -.35, .05), (1.20, -.20, .05)], [.055] * 4, 'seil')
    return g


def moewe():
    """Freundliche Möwe auf einem Pfahlstumpf."""
    g = Gruppe('moewe')
    pfahl(g, 0, 0, 0, .70, .17, True)
    m = Gruppe('vogel')
    A.dazu(m, verschmelzen([kugel((0, .04, .34), (.20, .30, .21)), kugel((0, -.24, .58), (.16, .16, .16))], .016, 5), F('moewe'), True)
    for q in (-1, 1):
        A.dazu(m, kugel((q * .19, .10, .40), (.07, .26, .13), 16, (.35, 0, 0)), F('moewe2'), True)
        A.dazu(m, kugel((q * .19, .32, .46), (.05, .10, .06), 12, (.5, 0, 0)), F('nacht'), True)
        dicht(m, [(q * .07, .02, .16), (q * .07, .0, 0)], [.022, .022], 'orange')
        A.dazu(m, kugel((q * .07, -.05, .01), (.06, .08, .02), 10), F('orange'), True)
        A.dazu(m, kugel((q * .085, -.36, .62), (.03, .02, .034), 10), A.mat(T.NACHT, .15), True)
        A.dazu(m, kugel((q * .085, -.375, .635), .009, 6), A.mat('#ffffff', .2, leucht=1), True)
    A.dazu(m, rohr([(0, -.36, .55), (0, -.48, .54), (0, -.58, .51)], [.05, .04, .015], 6), F('zitrone'), True)
    A.dazu(m, kugel((0, -.53, .51), .018, 8), F('rot'), True)
    dicht(m, [(0, .30, .30), (0, .48, .36)], [.08, .03], 'moewe')
    einhaengen(g, m, (0, 0, .73), (0, 0, 30))
    return g


def laterne():
    g = Gruppe('laterne')
    dicht(g, [(0, 0, 0), (.03, 0, .8), (-.02, 0, 1.55)], [.11, .09, .095], 'planke2')
    dicht(g, [(-.08, 0, 1.46), (.25, 0, 1.56), (.50, 0, 1.52)], [.07, .065, .05], 'eisen')
    sturmlaterne(g, .46, 0, 1.03, 1.15, 14)
    A.dazu(g, klotz((-.15, -.08, .06), (.17, .14, .13), 5), F('fels'))
    A.dazu(g, klotz((.17, -.06, .05), (.13, .12, .10), 6), F('fels2'))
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


def springwal():
    """Für das Banner: der Wal springt mit der Nase nach oben aus dem Wasser, Tropfen fliegen."""
    g = Gruppe('springwal')
    einhaengen(g, wal(fontaene=False, kipp=55, schwanz=1.3), (0, 0, 1.0), (0, -32, 0))
    q = random.Random(4)
    for i in range(22):
        x, z = q.uniform(-2.0, 1.2), q.uniform(-.2, 1.4)
        A.dazu(g, kugel((x, -.9, z), q.uniform(.04, .09), 12), A.mat('#d8f8ff', .12, leucht=.25), True)
    return g


def waehrung():
    """Währung: glänzender blau-silberner Fisch, leicht schräg, mit Funkelstern."""
    g = Gruppe('fisch')
    einhaengen(g, fisch('silber', 'petrol', 1.0), (0, 0, .6), (0, -10, -14))
    for w in (0, math.pi / 2):
        A.dazu(g, kugel((.42, -.30, 1.02), (.022, .02, .13), 10, (0, w, 0)), A.mat('#ffffff', .2, leucht=1.6), True)
    A.dazu(g, kugel((.42, -.30, 1.02), .035, 10), A.mat('#ffffff', .2, leucht=1.6), True)
    return g


M = {'jugendgottesdienst': (leuchtturm, 6, 22), 'lobpreis': (glockensteg, 8, 22), 'pfadfinder': (netzflickerei, 6, 22), 'bibel': (laube, 8, 22), 'kirchencafe': (kombuese, -6, 22), 'jugendkreis': (walmaul, 0, 22),
     'karren': (karren_wal, 0, 22), 'stand': (stand_wal, 0, 14), 'fisch': (waehrung, 0, 8), 'kiste': (fass_fische, 0, 22), 'sonne': (sonne, 0, 0),
     'truhe': (truhe, 16, 30), 'truheauf': (lambda: truhe(True), 16, 30), 'ladung': (deck_symbol, 6, 14), 'tauchen': (tauch_symbol, 0, 22),
     'ladung-schiff': (schiff, 0, 6), 'ladung-kiste': (kiste_spiel, 12, 8), 'ladung-fass': (fass_gold, 0, 8), 'ladung-jona': (jona_luke, 0, 8),
     'tauchen-wal': (tauch_wal, 0, 4), 'tauchen-fisch': (lambda: (lambda g: (einhaengen(g, fisch('orange', 'zitrone', 1.0), (0, 0, .6)), g)[1])(Gruppe('f')), 0, 2),
     'tauchen-netz': (netz_haengend, 0, 0), 'tauchen-fels': (fels_saeule, 0, 4), 'tauchen-qualle': (qualle, 0, 4),
     'anker': (anker, 15, 22), 'netze': (netze, 8, 22), 'faesser': (faesser, 0, 22), 'kisten': (kisten, 0, 22), 'ruderboot': (ruderboot, 22, 26), 'felsen': (felsen, 0, 22),
     'palme': (sturmpalme, 0, 22), 'matrose': (matrose, 10, 22), 'jona': (jona_deko, 0, 22), 'steg': (steg, 0, 30), 'wal': (wal_becken, 0, 28), 'poller': (poller, 20, 22),
     'moewe': (moewe, 0, 22), 'laterne': (laterne, 0, 22), 'springwal': (springwal, 0, 4)}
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
