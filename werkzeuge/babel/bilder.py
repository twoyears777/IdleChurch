# Alle Bilder des 48-h-Events „Turmbau zu Babel“ (1.31.0, Wunsch Lukas 29.12.2026: neues Event nach dem Arche-System, Thema B).
# Gleicher wuchtiger Comic-Look wie die Arche (werkzeuge/arche/bilder.py, Bausteine und Farben von dort): Lehm, Ziegel, blaue
# Glasur, Gold, Abendsonne. Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/babel/welt
import math
import os
import random
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import bausteine as A
import bilder as B
from bilder import farbe, F as F_ARCHE, block as block_arche, dicht as dicht_arche, lampe, klotz, fass, feuer, kreuz, fenster
from bausteine import bpy, Vector, Matrix, Euler, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, licht, rendern, bogen, rahmen

FARBEN = {
    'lehm': ('#a87a48', '#f2cf94', '#fff3d4'), 'lehm2': ('#8e5c30', '#d6a066', '#ffdcaa'), 'lehm3': ('#b48a56', '#fbe2b0', '#fffbea'),
    'ziegel': ('#962e1a', '#e2663a', '#ffb286'), 'ziegel2': ('#7e2a18', '#c4522e', '#ff9e74'), 'ziegel3': ('#a84a24', '#f08a4a', '#ffc49a'),
    'glasur': ('#123f86', '#2f86e0', '#a8e2ff'), 'glasur2': ('#0e5a74', '#26aac4', '#b0f6ff'), 'sand': ('#b8834c', '#ecc98a', '#fff4c8'),
    'kamel': ('#a8682c', '#e2a85a', '#ffe0a0'), 'kamel2': ('#8a5426', '#c88c48', '#f4c888'), 'palme': ('#4a2c18', '#8a5a30', '#c8945a'),
    'seil': ('#a8803c', '#e8c47a', '#fff0b8'),
}


def F(n):
    if n in FARBEN:
        return farbe(*FARBEN[n])
    return F_ARCHE(n)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m), True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))


def dicht(g, p, r, m):
    A.dazu(g, rohr(p, r, 6), F(m), True)


def ziegel_reihe(g, x0, x1, y, z, h=.15, t=.22, lang=.42, saat=0, farben=('ziegel', 'ziegel2', 'ziegel3')):
    """Eine Reihe dicker Ziegel vorn an einer Wand (leicht unregelmäßig, wie handgemacht)."""
    q = random.Random(saat)
    n = max(1, round((x1 - x0) / lang))
    l = {f: [] for f in farben}
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n
        f = farben[(i + saat) % len(farben)]
        l[f].append(((x, y + q.uniform(-.01, .01), z), ((x1 - x0) / n * .93, t, h * .9), (0, q.uniform(-.03, .03), 0)))
    for f, k in l.items():
        if k:
            block(g, k, f, .028)


def mauer(g, x0, x1, y, z0, z1, saat=0, h=.17):
    """Wand aus versetzten Ziegelreihen (nur die Vorderseite)."""
    n = max(1, round((z1 - z0) / h))
    for r in range(n):
        d = (.21 if r % 2 else 0)
        ziegel_reihe(g, x0 - d * (r % 2) + (0 if r % 2 == 0 else .21), x1 + (0 if r % 2 == 0 else -.0), y, z0 + (r + .5) * (z1 - z0) / n, (z1 - z0) / n, saat=saat + r)


def tuer(g, x, y, z, b, h, licht_an=True):
    A.dazu(g, A.platte(bogen(x, z - .02, b + .20, h + .16), y - .02, .14, .03), F('ziegel2'), True)
    A.dazu(g, A.platte(bogen(x, z, b, h), y - .06, .06, .01), A.mat('#ffa82a', .5, leucht=1.0 if licht_an else 0), 0)
    A.dazu(g, A.platte(bogen(x - b * .08, z + h * .05, b * .5, h * .6), y - .066, .02, .01), A.mat('#ffe27a', .5, leucht=1.2 if licht_an else 0), 0)


def goldpunkte(g, x0, x1, y, z, n, r=.055):
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n
        A.dazu(g, kugel((x, y, z), (r, r * .6, r), 14), F('gold'), True)


def fackel(g, x, y, z, s=1.0, watt=12):
    """Fackel: Holzstiel, Pechkopf, dicke Flamme."""
    dicht(g, [(x, y, z - .55 * s), (x, y, z)], [.05 * s, .06 * s], 'holz2')
    A.dazu(g, drehkoerper([(.06 * s, 0), (.11 * s, .06 * s), (.12 * s, .16 * s), (.08 * s, .20 * s)], p=(x, y, z - .04 * s)), F('dunkel'), True)
    for f, k, r, h in (('#ff6a1a', .9, .13, .42), ('#ffb02a', 1.2, .09, .30), ('#fff07a', 1.5, .05, .18)):
        A.dazu(g, rohr([(x, y, z + .12 * s), (x + .02 * s, y, z + .12 * s + h * .45 * s), (x - .01 * s, y, z + .12 * s + h * s)], [r * s, r * .7 * s, .006], 7), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x, y - .2 * s, z + .2 * s), (0, 0, 0), watt * s, '#ff9a30', .12)
    l.parent = g.leer


def ziegelstapel_teil(g, x, y, z, nx, ny, nz, saat=0, dreh=0.0):
    """Ordentlich gestapelte Ziegel: nx × ny × nz."""
    q = random.Random(saat)
    m = Matrix.Rotation(dreh, 3, 'Z')
    l = {'ziegel': [], 'ziegel2': [], 'ziegel3': []}
    for k in range(nz):
        for i in range(nx):
            for j in range(ny):
                if k == nz - 1 and q.random() < .25:
                    continue
                p = Vector((x, y, z)) + m @ Vector(((i - (nx - 1) / 2) * .44, (j - (ny - 1) / 2) * .24, .08 + k * .16))
                l[('ziegel', 'ziegel2', 'ziegel3')[(i + j * 2 + k) % 3]].append((tuple(p), (.42, .22, .15), m @ Matrix.Rotation(q.uniform(-.06, .06), 3, 'Z')))
    for f, k in l.items():
        if k:
            block(g, k, f, .03)


# ---------- Gebäude ----------
def zikkurat(gerust=True):
    """Turm-Tempel: gestufter Ziegelturm mit blauem Glasurband, Treppe, oben noch im Bau (Gerüst, Kran)."""
    g = Gruppe('turm')
    stufen = [(3.3, 2.2, .80), (2.55, 1.7, .72), (1.85, 1.25, .66), (1.25, .86, .58)]
    z = 0
    for i, (b, t, h) in enumerate(stufen):
        y = .14 * i
        block(g, [((0, y, z + h / 2), (b, t, h), (0, 0, 0))], ('lehm', 'lehm3', 'lehm', 'lehm3')[i], .07)
        block(g, [((0, y, z + h - .03), (b + .14, t + .14, .11), (0, 0, 0))], 'ziegel', .035)
        block(g, [((0, y - t / 2 - .02, z + h * .52), (b * .94, .05, .17), (0, 0, 0))], 'glasur', .02)
        goldpunkte(g, -b * .42, b * .42, y - t / 2 - .06, z + h * .52, max(3, round(b * 2.2)), .05)
        n = 2 + i % 2
        block(g, [((s * (b / 2 - .04), y - t / 2 + .02, z + h / 2), (.18, .14, h + .02), (0, 0, 0)) for s in (-1, 1)], 'ziegel2', .03)
        ziegel_reihe(g, -b * .46, b * .46, y - t / 2 - .015, z + .10, .16, .06, .40, saat=i * 3)
        z += h
    # Treppe vorn über alle Stufen
    zs, vorher = 0, -1.10 - .62
    for i, (b, t, h) in enumerate(stufen):
        vorn = .14 * i - t / 2
        tief, k = vorn - vorher, (5 if i == 0 else 4)
        st = [((0, vorn - tief + (j + .5) * tief / k, zs + (j + 1) * h / k / 2), (.72 - .08 * i, tief / k * 1.03, (j + 1) * h / k), (0, 0, 0)) for j in range(k)]
        block(g, st, 'lehm2' if i % 2 else 'ziegel3', .03)
        zs, vorher = zs + h, vorn
    for s in (-1, 1):
        tuer(g, s * 1.05, -1.12, .10, .34, .52)
        lampe(g, s * 1.48, -1.22, .95, 1.15, 13)
    for s in (-1, 1):
        tuer(g, s * .65, .14 - .85 - .02, .80 + .12, .22, .34)
    # oben: unfertig, Gerüst und kleiner Kran
    zt = z
    yt = .14 * 3
    ziegelstapel_teil(g, -.30, yt, zt, 2, 2, 2, 5)
    block(g, [((.32, yt - .18, zt + .26), (.44, .22, .52), (0, 0, 0)), ((.32, yt + .18, zt + .18), (.44, .22, .36), (0, 0, 0))], 'ziegel', .03)
    if gerust:
        for x in (-.62, .62):
            for y in (yt - .40, yt + .40):
                dicht(g, [(x, y, zt - .02), (x, y, zt + 1.05)], [.045, .04], 'holz3')
        for zz in (zt + .52, zt + 1.0):
            dicht(g, [(-.68, yt - .40, zz), (.68, yt - .40, zz)], [.04, .04], 'holz2')
            dicht(g, [(-.68, yt + .40, zz), (.68, yt + .40, zz)], [.04, .04], 'holz2')
        block(g, [((0, yt - .40, zt + .54), (1.36, .30, .05), (0, 0, 0))], 'holz', .015)
        dicht(g, [(-.62, yt - .40, zt + .02), (.62, yt - .40, zt + .98)], [.03, .03], 'holz2')
        # Kran: Mast, Ausleger, Seil, Ziegelbündel
        dicht(g, [(.62, yt + .40, zt + 1.0), (.62, yt + .40, zt + 1.55)], [.05, .045], 'holz2')
        dicht(g, [(.40, yt + .40, zt + 1.45), (1.55, yt - .10, zt + 1.62)], [.05, .035], 'holz3')
        dicht(g, [(1.50, yt - .08, zt + 1.60), (1.50, yt - .08, zt + .78)], [.012, .012], 'seil')
        ziegelstapel_teil(g, 1.50, yt - .08, zt + .58, 2, 1, 1, 7)
        block(g, [((1.50, yt - .08, zt + .62), (.95, .30, .05), (0, 0, 0))], 'holz', .015)
    kreuz(g, -.05, yt + .40, zt + 1.05, .62)
    return g


def terrasse():
    """Trommel-Terrasse: Ziegel-Podest unter gestreiftem Sonnensegel, große Pauken, goldene Harfe."""
    g = Gruppe('terrasse')
    block(g, [((0, 0, .26), (3.1, 1.9, .52), (0, 0, 0))], 'lehm', .06)
    block(g, [((0, 0, .50), (3.24, 2.04, .10), (0, 0, 0))], 'ziegel', .03)
    ziegel_reihe(g, -1.45, -.55, -.98, .22, .18, .06, .40, 1)
    ziegel_reihe(g, .55, 1.45, -.98, .22, .18, .06, .40, 2)
    block(g, [((0, -.96, .30), (2.9, .05, .12), (0, 0, 0))], 'glasur', .02)
    block(g, [((0, -1.08 - .19 * i, .40 - .13 * i), (1.0, .22, .80 - .26 * i), (0, 0, 0)) for i in range(3)], 'ziegel3', .03)
    for s in (-1, 1):
        for y in (-.80, .80):
            dicht(g, [(s * 1.42, y, .5), (s * 1.42, y, 2.55 if y > 0 else 2.15)], [.085, .075], 'holz2')
            A.dazu(g, kugel((s * 1.42, y, 2.6 if y > 0 else 2.2), .10, 14), F('gold'), True)
    for i in range(7):
        def f(u, v, i=i):
            x = -1.62 + 3.24 * (i + u) / 7
            vv = min(v, .84) / .84
            z = 2.62 - .48 * vv - .12 * math.sin(math.pi * vv)
            y = .86 - 1.82 * vv
            if v > .84:
                z -= (v - .84) / .16 * .30 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .05 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 14, 30, .06), F('glasur' if i % 2 == 0 else 'creme'), True)
    for x in (-.95, .95):
        lampe(g, x, -.86, 1.70, 1.2, 15)
    for x, y, r, h in ((.25, -.10, .34, .46), (.95, .20, .30, .62), (-.30, .35, .24, .40)):
        A.dazu(g, drehkoerper([(r * .78, 0), (r * 1.06, h * .5), (r, h)], p=(x, y, .55)), F('ziegel'), True)
        A.dazu(g, kugel((x, y, .55 + h), (r * .98, r * .98, .05), 28), F('creme'), True)
        for zz in (.05, h - .05):
            A.dazu(g, ring((x, y, .55 + zz), r * (1.0 if zz > .1 else .82), .05), F('gold'), True)
        for k in range(6):
            w = k * math.pi / 3
            dicht(g, [(x + r * .8 * math.cos(w), y + r * .8 * math.sin(w), .6), (x + r * .98 * math.cos(w), y + r * .98 * math.sin(w), .55 + h - .04)], [.018, .018], 'seil')
    dicht(g, [(-.95, 0, .58), (-1.22, 0, 1.0), (-1.14, 0, 1.52), (-.86, 0, 1.64), (-.62, 0, 1.42), (-.34, 0, 1.50)], [.11, .10, .10, .09, .08, .10], 'gold')
    dicht(g, [(-.95, 0, .58), (-.66, 0, 1.0), (-.34, 0, 1.50)], [.13, .12, .10], 'gold')
    for i in range(5):
        k = (i + 1) / 6
        dicht(g, [Vector((-.95, 0, .58)).lerp(Vector((-.34, 0, 1.50)), k), Vector((-1.16, 0, 1.48)).lerp(Vector((-.46, 0, 1.48)), k)], [.018, .018], 'creme')
    block(g, [((0, .80, 2.75), (.18, .18, .5), (0, 0, 0))], 'dunkel')
    kreuz(g, 0, .80, 2.95, .70)
    return g


def lager():
    """Baumeister-Lager: Zelt, Tisch mit Bauplan, Holzkran mit Ziegelbündel, Feuer."""
    g = Gruppe('lager')
    X, y0, y1, b, top = -.70, -.35, .95, 1.0, 2.15
    for s in (-1, 1):
        for i in range(4):
            def f(u, v, i=i, s=s):
                k = (i + u) / 4
                w = v ** .95
                return Vector((X + s * b * w * (1 + .10 * math.sin(math.pi * v)), y0 + (y1 - y0) * k, top * (1 - w) + .05 * math.sin(math.pi * u) - .07 * math.sin(math.pi * v)))
            A.dazu(g, flaeche(f, 10, 16, .08), F('glasur2' if i % 2 == 0 else 'creme'), True)
        dicht(g, [(X - s * .16, y0 - .08, top + .34), (X + s * b * 1.06, y0 - .08, 0)], [.085, .095], 'dunkel')

        def bahn(u, v, s=s):
            return Vector((X + s * (.05 + v * (.94 - .50 * u * v)), y0 - .02 - .10 * u * v, (top - .08) * (1 - v)))
        A.dazu(g, flaeche(bahn, 8, 14, .06), F('creme'), True)
    A.dazu(g, A.platte([(X - .92, .02), (X + .92, .02), (X, 1.95)], .75, .05, 0), A.mat('#4a2a30', .8))
    kreuz(g, X, y0 - .08, top + .22, .62)
    lampe(g, X, y0 + .02, 1.40, 1.3, 16)
    # Kran: zwei schräge Beine, Ausleger, Seil, Last
    for s in (-1, 1):
        dicht(g, [(.95 + s * .45, .45, 0), (.95, .45, 2.35)], [.09, .07], 'holz2')
    dicht(g, [(.95, .45, 0), (.95, .45, .3)], [.1, .1], 'dunkel')
    dicht(g, [(.55, .45, 2.25), (1.85, -.25, 2.55)], [.075, .05], 'holz3')
    A.dazu(g, ring((.95, .32, 1.05), .30, .06, (math.pi / 2, 0, 0)), F('holz'), True)
    for w in (0, 1.05, 2.1):
        dicht(g, [(.95 - .28 * math.cos(w), .32, 1.05 - .28 * math.sin(w)), (.95 + .28 * math.cos(w), .32, 1.05 + .28 * math.sin(w))], [.03, .03], 'holz2')
    dicht(g, [(1.80, -.22, 2.52), (1.80, -.22, 1.05)], [.014, .014], 'seil')
    ziegelstapel_teil(g, 1.80, -.22, .78, 2, 1, 2, 9)
    block(g, [((1.80, -.22, .80), (.98, .32, .05), (0, 0, 0))], 'holz', .015)
    for s in (-1, 1):
        dicht(g, [(1.80 + s * .45, -.22, .82), (1.80, -.22, 1.05)], [.01, .01], 'seil')
    # Tisch mit Bauplan
    block(g, [((.55, -.85, .56), (1.05, .55, .10), (0, 0, .12))], 'holz3')
    block(g, [((.55 + a * .42, -.85 + c * .2, .26), (.10, .10, .52), (0, 0, .12)) for a in (-1, 1) for c in (-1, 1)], 'dunkel')
    A.dazu(g, flaeche(lambda u, v: Vector((.20 + .62 * u, -1.02 + .36 * v, .63 + .02 * math.sin(math.pi * u))), 10, 4, .03), F('creme'), True)
    for i in range(4):
        dicht(g, [(.30 + .09 * i, -.95, .665), (.30 + .09 * i, -.75 - .02 * i, .665)], [.012, .012], 'glasur')
    for x in (.18, .84):
        dicht(g, [(x, -1.04, .66), (x, -.66, .66)], [.04, .04], 'holz2')
    ziegelstapel_teil(g, -1.55, -.85, 0, 2, 2, 3, 3, .3)
    feuer(g, -.25, -1.05, .85)
    return g


def stube():
    """Tontafel-Stube: Lehmhaus mit Balkenköpfen, Dachterrasse mit Sonnensegel, Pult mit großer Tontafel."""
    g = Gruppe('stube')
    b, y0, y1, h = 1.20, -.40, .75, 1.55
    block(g, [((0, (y0 + y1) / 2, h / 2), (2 * b, y1 - y0, h), (0, 0, 0))], 'lehm3', .14)
    block(g, [((0, (y0 + y1) / 2, h + .06), (2 * b + .16, y1 - y0 + .16, .14), (0, 0, 0))], 'lehm2', .05)
    for s in (-1, 1):
        block(g, [((s * (b - .10), y0 - .02, h + .24), (.22, .14, .30), (0, 0, 0))], 'lehm2', .04)
    block(g, [((x, y0 - .12, h - .16), (.12, .30, .12), (0, 0, 0)) for x in (-.9, -.45, 0, .45, .9)], 'holz2', .025)
    block(g, [((0, y0 - .02, .52), (2 * b * .92, .05, .14), (0, 0, 0))], 'glasur', .02)
    tuer(g, -.42, y0 - .02, 0, .56, .92)
    fenster(g, .52, y0 - .02, .72, .36, .46)
    # Dachterrasse mit Segel
    for s in (-1, 1):
        for y in (y0 + .05, y1 - .05):
            dicht(g, [(s * (b - .12), y, h + .1), (s * (b - .12), y, h + .95)], [.05, .045], 'holz2')
    A.dazu(g, flaeche(lambda u, v: Vector((-(b - .02) + 2 * (b - .02) * u, y0 - .05 + (y1 - y0 + .1) * v, h + .95 - .10 * math.sin(math.pi * u) * math.sin(math.pi * v))), 16, 10, .05), F('ziegel3'), True)
    for i in range(5):
        dicht(g, [(-(b - .02) + 2 * (b - .02) * (i + .5) / 5, y0 - .05, h + .93), (-(b - .02) + 2 * (b - .02) * (i + .5) / 5, y1 + .05, h + .93)], [.03, .03], 'creme')
    kreuz(g, 0, y1 - .05, h + 1.0, .62)
    # Regal mit Tontafeln (offen nach vorn)
    block(g, [((-1.62, .02, .62), (.80, .10, 1.24), (0, 0, 0))], 'holz2', .03)
    block(g, [((-1.62, -.14, .06 + .40 * k), (.86, .40, .07), (0, 0, 0)) for k in range(4)] + [((-1.62 + s * .41, -.14, .62), (.07, .40, 1.24), (0, 0, 0)) for s in (-1, 1)], 'holz', .02)
    for k in range(3):
        for j in range(3):
            block(g, [((-1.86 + .24 * j, -.20, .28 + .40 * k), (.20, .07, .30), (-.18, 0, .05 * (j - 1)))], ('lehm', 'lehm2', 'ziegel3')[(j + k) % 3], .025)
    # Pult mit großer Tontafel und Schriftrolle
    A.dazu(g, drehkoerper([(.24, 0), (.15, .10), (.11, .25), (.17, .46)], p=(.62, -1.0, 0)), F('dunkel'), True)
    r = Matrix.Rotation(math.radians(40), 3, 'X')
    P = lambda x, y, z: Vector((.62, -1.06, .58)) + r @ Vector((x, y, z))
    block(g, [(P(0, 0, 0), (.95, .70, .10), r)], 'holz3', .03)
    block(g, [(P(-.12, 0, .10), (.52, .62, .09), r)], 'lehm3', .04)
    for i in range(5):
        dicht(g, [P(-.32, -.22 + .11 * i, .155), P(.06 - .04 * (i % 2), -.22 + .11 * i, .155)], [.014, .014], 'lehm2')
    A.dazu(g, rohr([P(.30, -.28, .16), P(.30, .28, .16)], [.07, .07], 10), F('creme'), True)
    for y in (-.30, .30):
        A.dazu(g, kugel(P(.30, y, .16), (.09, .03, .09), 14), F('gold'), True)
    lampe(g, -.95, y0 - .14, 1.05, 1.1, 13)
    fass(g, 1.55, -.55, 1.0)
    return g


def ofen():
    """Fladenbrot-Ofen: Lehm-Kuppelofen mit Glut, Tresen mit Fladen, gestreiftes Vordach, Krüge."""
    g = Gruppe('ofen')
    block(g, [((0, .15, .04), (3.2, 2.0, .08), (0, 0, 0))], 'sand', .03)
    # Kuppelofen
    A.dazu(g, drehkoerper([(.82, 0), (.86, .35), (.72, .85), (.40, 1.22), (.14, 1.36), (.0, 1.38)], p=(-1.0, .25, 0)), F('lehm'), True)
    A.dazu(g, ring((-1.0, .25, 1.28), .16, .06), F('lehm2'), True)
    A.dazu(g, A.platte(bogen(-1.0, .05, .62, .56), -.58, .25, .04), F('ziegel2'), True)
    A.dazu(g, A.platte(bogen(-1.0, .08, .46, .44), -.62, .06, .01), A.mat('#ff7a1a', .5, leucht=1.6), 0)
    A.dazu(g, A.platte(bogen(-1.0, .08, .26, .26), -.63, .02, .01), A.mat('#ffd040', .5, leucht=2.0), 0)
    l = licht('POINT', (-1.0, -.85, .35), (0, 0, 0), 30, '#ff8a2a', .2)
    l.parent = g.leer
    for i in range(6):
        w = math.pi * (.15 + .7 * i / 5)
        A.dazu(g, klotz((-1.0 + .86 * math.cos(w + math.pi / 2), .25 - .86 * math.sin(w + math.pi / 2) * .4 - .3, .08), (.14, .12, .10), i), F('ziegel3'))
    # Tresen
    block(g, [((.55, -.45, .42), (1.85, .55, .84), (0, 0, 0))], 'lehm3', .08)
    block(g, [((.55, -.47, .88), (2.0, .66, .10), (0, 0, 0))], 'holz3', .03)
    block(g, [((.55, -.74, .50), (1.7, .05, .14), (0, 0, 0))], 'glasur', .02)
    for i, (x, y) in enumerate(((-.05, -.50), (.32, -.42), (.70, -.52), (1.05, -.40), (.15, -.55), (.88, -.46))):
        A.dazu(g, kugel((x, y, .96 + .045 * (i > 3)), (.20, .17, .035), 20), F('stroh2'), True)
        A.dazu(g, kugel((x - .05, y - .03, .99 + .045 * (i > 3)), (.06, .05, .012), 10), F('holz2'), True)

    def krug(x, y, z, s, m):
        A.dazu(g, drehkoerper([(.09 * s, 0), (.17 * s, .14 * s), (.15 * s, .30 * s), (.07 * s, .38 * s), (.10 * s, .46 * s)], p=(x, y, z)), F(m), True)
        A.dazu(g, ring((x + .16 * s, y, z + .28 * s), .07 * s, .026 * s, (math.pi / 2, 0, 0)), F(m), True)
    krug(1.62, -.75, 0, 1.6, 'ziegel')
    krug(1.95, -.45, 0, 1.3, 'glasur')
    krug(.20, .35, .0, 1.4, 'lehm2')
    # Vordach
    for s in (-1, 1):
        dicht(g, [(.55 + s * 1.0, -.86, 0), (.55 + s * 1.0, -.86, 2.05)], [.07, .06], 'holz2')
        dicht(g, [(.55 + s * 1.0, .45, 0), (.55 + s * 1.0, .45, 2.35)], [.07, .06], 'holz2')
    for i in range(6):
        def f(u, v, i=i):
            x = .55 - 1.12 + 2.24 * (i + u) / 6
            z = 2.38 - .48 * v - .06 * math.sin(math.pi * v)
            y = .50 - 1.45 * v
            if v > .88:
                z -= (v - .88) / .12 * .22 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .04 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 12, 24, .05), F('rot' if i % 2 == 0 else 'creme'), True)
    kreuz(g, .55, .45, 2.40, .62)
    for x in (-.25, 1.35):
        lampe(g, x, -.92, 1.62, 1.1, 14)
    # Dattelkorb
    A.dazu(g, drehkoerper([(.22, 0), (.30, .18), (.32, .30)], p=(-1.65, -.70, 0)), F('stroh2'), True)
    for i in range(7):
        w = i * 2.4
        A.dazu(g, kugel((-1.65 + .13 * math.cos(w) * (i > 0), -.70 + .13 * math.sin(w) * (i > 0), .34 + .05 * (i == 0)), (.08, .06, .07), 12), F('holz'), True)
    return g


def sprechblase(g, x, y, z, s, f, art=0):
    """Comic-Sprechblase mit buntem Gekritzel (Kauderwelsch)."""
    A.dazu(g, kugel((x, y, z), (.42 * s, .10 * s, .30 * s), 28), F('elfenbein'), True)
    A.dazu(g, rohr([(x - .08 * s, y, z - .20 * s), (x - .20 * s, y, z - .42 * s)], [.10 * s, .01], 6), F('elfenbein'), True)
    if art == 0:
        for i in range(3):
            dicht(g, [(x - .24 * s + .18 * s * i, y - .09 * s, z - .05 * s), (x - .18 * s + .18 * s * i, y - .09 * s, z + .10 * s), (x - .12 * s + .18 * s * i, y - .09 * s, z - .02 * s)], [.03 * s] * 3, f)
    elif art == 1:
        for i in range(3):
            A.dazu(g, kugel((x - .20 * s + .20 * s * i, y - .09 * s, z), (.06 * s, .03 * s, .06 * s), 12), F(f), True)
    else:
        dicht(g, [(x - .26 * s, y - .09 * s, z + .05 * s), (x - .1 * s, y - .09 * s, z - .08 * s), (x + .06 * s, y - .09 * s, z + .08 * s), (x + .24 * s, y - .09 * s, z - .05 * s)], [.032 * s] * 4, f)


def kreis():
    """Sprachen-Kreis: runde Ziegelbank, bunte Sitzkissen, rundes Sonnensegel, Sprechblasen voller Kauderwelsch."""
    g = Gruppe('kreis')
    A.dazu(g, _netz('platz', [(1.30 * math.cos(a * .2), 1.30 * math.sin(a * .2) * .9, .03) for a in range(32)], [tuple(range(32))]), F('sand'))
    r, n = 1.25, 22
    for k, m in enumerate(('ziegel', 'ziegel2', 'ziegel3')):
        l = []
        for i in range(n):
            w = -math.pi / 2 + (i + .5) * 2 * math.pi / n
            if min(i, n - 1 - i) < 2.5 or i % 3 != k:
                continue
            l.append(((r * math.cos(w), r * .9 * math.sin(w), .22), (.28, 2 * math.pi * r / n * .96, .44), (0, 0, w)))
        block(g, l, m, .03)
    for i, f in enumerate(('rot', 'glasur', 'gold', 'blatt', 'glasur2', 'rot')):
        w = math.pi * (.15 + .7 * i / 5) + math.pi / 2 * 0
        w = -math.pi / 2 + math.pi * 2 * (i + 1.5) / 9
        A.dazu(g, kugel((.85 * math.cos(w), .85 * .9 * math.sin(w), .14), (.22, .22, .10), 20), F(f), True)
    dicht(g, [(0, .15, 0), (0, .15, 2.30)], [.09, .07], 'holz2')
    A.dazu(g, kugel((0, .15, .03), (.20, .20, .05), 16), F('lehm2'), True)
    for i in range(12):
        w0, w1 = 2 * math.pi * i / 12, 2 * math.pi * (i + 1) / 12
        A.dazu(g, flaeche(lambda u, v, a=w0, e=w1: Vector((1.45 * v * math.cos(a + (e - a) * u), .15 + 1.30 * v * math.sin(a + (e - a) * u), 2.25 - .55 * v - .05 * math.sin(math.pi * v))), 6, 8, .05),
               F('glasur' if i % 2 else 'gold'), True)
    for i in range(12):
        w = 2 * math.pi * (i + .5) / 12
        A.dazu(g, kugel((1.46 * math.cos(w), .15 + 1.31 * math.sin(w), 1.66), (.06, .06, .08), 12), F('rot'), True)
    kreuz(g, 0, .15, 2.30, .55)
    for s, y in ((-1, -.5), (1, -.5)):
        lampe(g, s * 1.25, y - .6, .72, 1.1, 13)
        dicht(g, [(s * 1.25, y - .6, 0), (s * 1.25, y - .6, .55)], [.06, .05], 'holz2')
    sprechblase(g, -1.15, -.3, 2.25, 1.0, 'rot', 0)
    sprechblase(g, 1.18, -.25, 2.05, .9, 'glasur', 1)
    sprechblase(g, .15, -.75, 2.75, .75, 'blatt', 2)
    return g


# ---------- Tiere, Leute, Deko ----------
def kamel(kuh=False, last=False):
    """Dickes, freundliches Kamel: ein großer Höcker, langer gebogener Hals, Schlappmaul."""
    g = Gruppe('kamel')
    k = .88 if kuh else 1.0
    S = lambda p: tuple(c * k for c in p)
    t = [kugel(S((0, .18, 1.30)), tuple(c * k for c in (.42, .78, .44))), kugel(S((0, .25, 1.72)), tuple(c * k for c in (.30, .36, .34))),
         rohr([S((0, -.42, 1.38)), S((0, -.75, 1.62)), S((0, -.88, 2.02)), S((0, -.92, 2.25))], [.22 * k, .17 * k, .14 * k, .14 * k]),
         kugel(S((0, -1.04, 2.30)), tuple(c * k for c in (.18, .30, .17))), kugel(S((0, -1.28, 2.22)), tuple(c * k for c in (.15, .14, .13)))]
    for q in (-1, 1):
        for y in (-.32, .66):
            t.append(rohr([S((q * .22, y, 0)), S((q * .23, y, .45)), S((q * .24, y, .80)), S((q * .26, y * .95, 1.18))], [.085 * k, .075 * k, .10 * k, .17 * k]))
    A.dazu(g, verschmelzen(t, .026, 10), F('kamel2' if kuh else 'kamel'), True)
    for q in (-1, 1):
        A.dazu(g, kugel(S((q * .14, -1.10, 2.42)), (.05 * k, .035 * k, .055 * k), 14), A.mat('#1a1024', .15), True)
        A.dazu(g, kugel(S((q * .14, -1.07, 2.47)), (.09 * k, .05 * k, .03 * k), 14, (0, q * -.3, 0)), F('kamel2'), True)
        A.dazu(g, kugel(S((q * .16, .02 - .99, 2.47)), (.05 * k, .08 * k, .09 * k), 12, (.4, 0, q * .3)), F('kamel2'), True)
        for y in (-.32, .66):
            A.dazu(g, kugel(S((q * .22, y - .05, .05)), (.11 * k, .14 * k, .06 * k), 14), F('kamel2'), True)
        A.dazu(g, kugel(S((q * .07, -1.42, 2.22)), (.025 * k, .02 * k, .02 * k), 10), F('dunkel'), True)
    A.dazu(g, kugel(S((0, -1.36, 2.12)), (.12 * k, .06 * k, .04 * k), 14), F('kamel2'), True)
    A.dazu(g, kugel(S((0, .28, 1.98)), (.20 * k, .18 * k, .10 * k), 14), F('kamel'), True)
    dicht(g, [S((0, .95, 1.35)), S((0, 1.08, 1.0)), S((0, 1.08, .72))], [.05 * k, .04 * k, .06 * k], 'kamel2')
    if not kuh:
        A.dazu(g, ring(S((0, -.85, 1.95)), .16, .04, (.4, 0, 0)), F('rot'), True)
        for i in range(3):
            A.dazu(g, kugel(S((0, -.98 + .02 * i, 1.85 - .08 * i)), (.04, .04, .04), 10), F('gold'), True)
    if last or not kuh:
        D = lambda u, v, kk=1.0: Vector((.48 * kk * math.sin((u - .5) * 3.4), -.30 + .52 * v, 1.30 + .50 * kk * math.cos((u - .5) * 3.4)))
        A.dazu(g, flaeche(lambda u, v: D(u, v), 40, 6, .05), F('rot'), True)
        for v in (0, 1):
            dicht(g, [D(i / 20, v, 1.02) for i in range(21)], [.04] * 21, 'gold')
    if last:  # Ziegelkörbe links und rechts, Bündel oben
        for q in (-1, 1):
            A.dazu(g, drehkoerper([(.22, 0), (.28, .25), (.30, .50)], p=(q * .62, .15, .62)), F('stroh2'), True)
            for z, r in ((.70, .25), (.90, .29), (1.10, .30)):
                A.dazu(g, ring((q * .62, .15, z), r, .035), F('holz3'), True)
            ziegelstapel_teil(g, q * .62, .15, 1.04, 1, 2, 2, 11 + q, math.pi / 2)
            dicht(g, [(q * .62, .15, 1.12), (q * .30, .15, 1.85)], [.025, .025], 'seil')
        ziegelstapel_teil(g, 0, .25, 1.92, 1, 2, 2, 13, math.pi / 2)
        lampe(g, .48, -.48, 1.42, 1.1, 12)
    return g


def dattelpalme(saat=0):
    g = Gruppe('palme')
    q = random.Random(saat)
    p = [(0, 0, 0), (.10, 0, .7), (.05, 0, 1.4), (.22, 0, 2.1), (.18, 0, 2.6)]
    for i in range(10):
        a, e = Vector(p[0]).lerp(Vector(p[-1]), i / 10), Vector(p[0]).lerp(Vector(p[-1]), (i + 1) / 10)
        x = .10 * math.sin(i * .9)
        A.dazu(g, drehkoerper([(.20 - .008 * i, 0), (.17 - .008 * i, .28)], p=(x * .6 + a.x, 0, a.z)), F('palme' if i % 2 else 'holz2'), True)
    top = Vector((.18, 0, 2.65))
    for i in range(9):
        w = i * 2 * math.pi / 9 + q.uniform(-.1, .1)
        c, s = math.cos(w), math.sin(w)
        lg = 1.15 + q.uniform(-.1, .15)

        def blatt(u, v, c=c, s=s, lg=lg):
            breite = .30 * math.sin(math.pi * min(1, u + .06)) ** .6
            r = lg * u
            return top + Vector((c * r - s * (v - .5) * breite, s * r + c * (v - .5) * breite, .35 * math.sin(u * 2.4) - .75 * u * u + (abs(v - .5) * .15)))
        A.dazu(g, flaeche(blatt, 18, 4, .05), F('blatt' if i % 2 else 'blatt2'), True)
    for w in (.4, 2.2, 4.0, 5.3):
        for j in range(3):
            A.dazu(g, kugel((top.x + .17 * math.cos(w) + .05 * j, .17 * math.sin(w), top.z - .18 - .08 * j), (.09, .09, .10), 12), F('ziegel' if j % 2 else 'holz'), True)
    return g


def ziegelstapel():
    g = Gruppe('stapel')
    block(g, [((0, 0, .05), (1.5, 1.0, .10), (0, 0, 0))], 'holz', .02)
    ziegelstapel_teil(g, -.20, 0, .10, 3, 4, 3, 1)
    ziegelstapel_teil(g, .62, -.35, .10, 1, 2, 1, 4, .4)
    block(g, [((.55, -.60, .08), (.42, .22, .15), (0, 0, .9))], 'ziegel3', .03)
    dicht(g, [(.95, .30, 0), (.70, .45, 1.25)], [.04, .04], 'holz3')
    for i in range(5):
        z = .2 + i * .22
        dicht(g, [(.93 - .045 * i * 1.0, .30 + .025 * i, z), (1.13 - .045 * i, .30 + .025 * i - .1, z)], [.02, .02], 'holz3')
    return g


def brennofen():
    """Ziegel-Brennofen: dicke Kuppel aus Ziegeln, Glut im Schlund, Holz davor."""
    g = Gruppe('brennofen')
    A.dazu(g, drehkoerper([(.95, 0), (.98, .45), (.82, .95), (.45, 1.32), (.20, 1.45), (.18, 1.75)], p=(0, 0, 0)), F('ziegel2'), True)
    for z, r in ((.25, .97), (.62, .93), (.98, .74)):
        A.dazu(g, ring((0, 0, z), r, .05), F('ziegel3'), True)
    A.dazu(g, A.platte(bogen(0, .02, .70, .62), -1.02, .25, .04), F('lehm2'), True)
    A.dazu(g, A.platte(bogen(0, .04, .52, .48), -1.06, .06, .01), A.mat('#ff6a14', .5, leucht=1.8), 0)
    A.dazu(g, A.platte(bogen(0, .04, .30, .28), -1.07, .02, .01), A.mat('#ffd040', .5, leucht=2.2), 0)
    l = licht('POINT', (0, -1.35, .35), (0, 0, 0), 34, '#ff8a2a', .2)
    l.parent = g.leer
    for i, x in enumerate((-.7, -.5, .55, .72)):
        dicht(g, [(x, -1.25, .10 + .02 * i), (x + .25, -1.05, .10)], [.08, .08], 'holz2')
    A.dazu(g, kugel((0, 0, 1.78), (.16, .16, .08), 14), F('dunkel'), True)
    return g


def kran():
    """Holzkran mit Seilrad, langem Ausleger und hängendem Ziegelbündel."""
    g = Gruppe('kran')
    for s in (-1, 1):
        dicht(g, [(s * .55, 0, 0), (0, 0, 2.6)], [.10, .07], 'holz2')
        dicht(g, [(s * .55, .5, 0), (0, 0, 2.6)], [.07, .05], 'holz2')
    block(g, [((0, 0, .06), (1.5, .4, .12), (0, 0, 0))], 'dunkel', .03)
    dicht(g, [(-.6, 0, 2.45), (1.55, 0, 2.95)], [.09, .06], 'holz3')
    A.dazu(g, ring((0, -.12, 1.10), .34, .07, (math.pi / 2, 0, 0)), F('holz'), True)
    for w in (0, 1.05, 2.1):
        dicht(g, [(-.33 * math.cos(w), -.12, 1.10 - .33 * math.sin(w)), (.33 * math.cos(w), -.12, 1.10 + .33 * math.sin(w))], [.035, .035], 'holz2')
    dicht(g, [(1.50, 0, 2.92), (1.50, 0, 1.25)], [.016, .016], 'seil')
    dicht(g, [(0, -.12, 1.10), (1.50, 0, 2.92)], [.012, .012], 'seil')
    block(g, [((1.50, 0, 1.02), (.95, .40, .05), (0, 0, 0))], 'holz', .015)
    ziegelstapel_teil(g, 1.50, 0, 1.0, 2, 1, 2, 3)
    for s in (-1, 1):
        dicht(g, [(1.50 + s * .45, 0, 1.06), (1.50, 0, 1.25)], [.01, .01], 'seil')
    return g


def kruege():
    g = Gruppe('kruege')

    def krug(x, y, s, m, kipp=0):
        o = drehkoerper([(.10 * s, 0), (.22 * s, .18 * s), (.20 * s, .42 * s), (.08 * s, .56 * s), (.12 * s, .66 * s)], p=(x, y, 0))
        A.dazu(g, o, F(m), True)
        for q in (-1, 1):
            A.dazu(g, ring((x + q * .17 * s, y, .46 * s), .07 * s, .025 * s, (math.pi / 2, 0, 0)), F(m), True)
        A.dazu(g, ring((x, y, .30 * s), .21 * s, .03 * s), F('gold' if m == 'glasur' else 'lehm2'), True)
    krug(-.30, .10, 1.7, 'ziegel')
    krug(.32, .15, 1.45, 'glasur')
    krug(.0, -.30, 1.2, 'lehm3')
    return g


def ziegelfeld():
    """Ziegelei: frische Ziegel trocknen in Reihen, Holzform, Lehmhaufen mit Schaufel."""
    g = Gruppe('feld')
    A.dazu(g, kugel((-.55, .20, 0), (.55, .48, .32), 24), F('lehm2'), True)
    A.dazu(g, kugel((-.40, .05, .20), (.25, .2, .12), 18), F('lehm'), True)
    dicht(g, [(-.35, .0, .25), (-.10, -.15, .95)], [.035, .035], 'holz3')
    block(g, [((-.42, .06, .18), (.20, .05, .26), (.6, 0, .3))], 'grau', .02)
    q = random.Random(2)
    l = {'lehm3': [], 'lehm': []}
    for r in range(3):
        for i in range(3):
            l['lehm3' if (r + i) % 2 else 'lehm'].append(((.25 + i * .34, -.55 + r * .32, .06), (.28, .16, .11), (0, 0, q.uniform(-.08, .08))))
    for f, k in l.items():
        block(g, k, f, .025)
    for s in (-1, 1):
        block(g, [((.60 + s * .0, .45 + .0, .06), (.75, .06, .10), (0, 0, 0))], 'holz3', .015) if s < 0 else None
    block(g, [((.60, .40 + y, .06), (.75, .05, .10), (0, 0, 0)) for y in (-.11, .11)] + [((.60 + x, .40, .06), (.05, .27, .10), (0, 0, 0)) for x in (-.36, -.12, .12, .36)], 'holz3', .015)
    return g


def sandstein():
    g = Gruppe('sandstein')
    for i, (x, y, r) in enumerate(((-.28, 0, .46), (.38, .02, .33), (.08, -.32, .20))):
        A.dazu(g, klotz((x, y, r * .45), (r * 1.1, r, r * .95), i + 3), F('sand'))
    return g


def oase():
    o = B.teich()
    return o


def fackel_bild():
    g = Gruppe('fackel')
    fackel(g, 0, 0, 1.25, 1.7, 14)
    for i, (x, y, r) in enumerate(((-.16, -.06, .17), (.15, -.06, .14), (0, .12, .13))):
        A.dazu(g, klotz((x, y, r * .5), (r * 1.1, r, r * .8), i + 5), F('sand'))
    return g


def ziegel_symbol():
    """Währung: drei dicke Ziegel, der obere schräg."""
    g = Gruppe('ziegel')
    block(g, [((-.30, 0, .20), (.82, .40, .34), (0, 0, .05))], 'ziegel', .07)
    block(g, [((.36, .05, .20), (.82, .40, .34), (0, 0, -.08))], 'ziegel3', .07)
    block(g, [((.04, -.02, .56), (.82, .40, .34), (0, -.20, .12))], 'ziegel', .07)
    return g


def korb_ziegel():
    g = Gruppe('korb')
    A.dazu(g, drehkoerper([(.30, 0), (.40, .26), (.44, .46)]), F('stroh2'), True)
    for z, r in ((.10, .345), (.27, .41), (.45, .44)):
        A.dazu(g, ring((0, 0, z), r, .045), F('holz3'), True)
    ziegelstapel_teil(g, 0, 0, .30, 1, 2, 2, 5, .3)
    return g


def truhe(auf=False):
    """Turm-Truhe: Holz und Gold, blaue Glasur, offen mit Schein und Ziegeln."""
    g = Gruppe('truhe')
    block(g, [((0, 0, .36), (1.5, .92, .66), (0, 0, 0))], 'ziegel3', .05)
    block(g, [((x, 0, .37), (.17, 1.0, .72), (0, 0, 0)) for x in (-.68, .68)] + [((0, 0, .06), (1.62, 1.0, .13), (0, 0, 0)), ((0, -.02, .68), (1.62, 1.0, .11), (0, 0, 0))], 'gold', .035)
    if not auf:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), -.48 * math.cos(math.pi * u), .72 + .46 * math.sin(math.pi * u))), 30, 4, .07), F('glasur'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, -.50 * math.cos(math.pi * i / 14), .72 + .50 * math.sin(math.pi * i / 14)) for i in range(15)], [.075] * 15, 'gold')
        for x in (-.72, .72):
            A.dazu(g, kugel((x, 0, .72), (.05, .46, .44)), F('glasur'), True)
    else:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), .48 + .34 * math.sin(math.pi * u), .78 + .92 * u)), 30, 4, .07), F('glasur'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, .44 + .30 * math.sin(math.pi * i / 14), .76 + .94 * i / 14) for i in range(15)], [.075] * 15, 'gold')
        A.dazu(g, kugel((0, 0, .74), (.68, .40, .16)), A.mat('#ffd860', .4, leucht=1.6), True)
        ziegelstapel_teil(g, -.25, .05, .78, 1, 2, 2, 3, .4)
        ziegelstapel_teil(g, .30, -.05, .80, 1, 1, 2, 6, -.5)
        licht('POINT', (0, -.1, 1.3), (0, 0, 0), 30, '#ffc040', .2)
    block(g, [((0, -.50, .60), (.30, .12, .34), (0, 0, 0))], 'gold', .05)
    A.dazu(g, kugel((0, -.57, .62), (.055, .03, .065)), F('nacht'), True)
    return g


def stapel_symbol():
    """Quest „Bau den Turm höher“: drei versetzte Etagen, oben schwebt die nächste."""
    g = Gruppe('stapel')
    for i, (x, b) in enumerate(((0, 1.4), (.12, 1.2), (-.06, 1.0))):
        block(g, [((x, 0, .20 + i * .40), (b, .70, .36), (0, 0, 0))], ('ziegel', 'ziegel3', 'ziegel')[i], .07)
    block(g, [((.38, 0, 1.55), (.95, .70, .36), (0, 0, .0))], 'lehm3', .07)
    for i in range(4):
        A.dazu(g, kugel((.38 + (i - 1.5) * .26, -.36, 1.55), (.05, .03, .05), 10), F('gold'), True)
    return g


# ab 1.32.0: Minispiel „Ziegel fangen“ (Wahl Lukas 29.12.2026 statt dem Wimmelbild)
def fangkorb():
    """Tiefer Weidenkorb, breit, mit zwei Henkeln, oben schauen Ziegel heraus."""
    g = Gruppe('fangkorb')
    k = drehkoerper([(.26, 0), (.34, .20), (.40, .46), (.44, .66)])
    k.scale = (1.7, 1.0, 1.0)
    A.dazu(g, k, F('stroh2'), True)
    for z, r in ((.06, .29), (.24, .355), (.45, .40), (.65, .445)):
        o = ring((0, 0, z), r, .04 if z < .6 else .055)
        o.scale = (1.7, 1.0, 1.0)
        A.dazu(g, o, F('holz3'), True)
    for s in (-1, 1):
        A.dazu(g, ring((s * .78, 0, .70), .14, .04, (math.pi / 2, 0, 0)), F('holz3'), True)
    block(g, [((-.28, .02, .62), (.42, .20, .16), (0, .25, .3)), ((.24, -.04, .60), (.42, .20, .16), (0, -.2, -.25))], 'ziegel', .03)
    block(g, [((-.02, .04, .70), (.42, .20, .16), (0, .1, .5))], 'ziegel3', .03)
    return g


def ziegel_eins():
    g = Gruppe('ziegel1')
    block(g, [((0, 0, .17), (.86, .42, .34), (0, 0, 0))], 'ziegel', .07)
    return g


def krug_eins():
    """Krug mit blauer Glasur: der darf nicht in den Korb."""
    g = Gruppe('krug')
    s = 1.6
    A.dazu(g, drehkoerper([(.10 * s, 0), (.22 * s, .18 * s), (.20 * s, .42 * s), (.08 * s, .56 * s), (.12 * s, .66 * s)]), F('glasur'), True)
    for q in (-1, 1):
        A.dazu(g, ring((q * .17 * s, 0, .46 * s), .07 * s, .025 * s, (math.pi / 2, 0, 0)), F('glasur'), True)
    A.dazu(g, ring((0, 0, .30 * s), .21 * s, .03 * s), F('gold'), True)
    return g


def fangen_symbol():
    """Quest „Fang die Ziegel“: Korb, darüber fallen zwei Ziegel."""
    g = fangkorb()
    block(g, [((-.20, 0, 1.25), (.62, .30, .24), (0, .3, .35)), ((.30, 0, 1.75), (.62, .30, .24), (0, -.2, -.5))], 'ziegel3', .05)
    return g


def leute(pose, kleid, haar, *a, **k):
    import wimmel_figuren as WF
    WF.kiste = lambda g, x, y, s=.45, d=0, z=0: ziegelstapel_teil(g, x, y, z - .02, 1, 2, 2, 7, math.pi / 2 + d)
    o = WF.mensch(pose, kleid, haar, *a, **k)
    o.leer.scale = (1.6, 1.6, 1.6)
    return o


def baumeister():
    import wimmel_figuren as WF
    g = WF.mensch('winken', 'blau', 'schwarz', 'mittel', bart=True, tuch='gelb')
    A.dazu(g, rohr([(-.30, -.30, .62), (-.30, -.30, 1.05)], [.07, .07], 10), F('creme'), True)
    A.dazu(g, kugel((-.30, -.30, 1.06), (.08, .08, .03), 12), F('gold'), True)
    g.leer.scale = (1.6, 1.6, 1.6)
    return g


M = {'jugendgottesdienst': (zikkurat, 8), 'lobpreis': (terrasse, 8), 'pfadfinder': (lager, 6), 'bibel': (stube, 12), 'kirchencafe': (ofen, -8), 'jugendkreis': (kreis, 0),
     'kamel': (kamel, 40), 'kamelin': (lambda: kamel(True), -42), 'karren': (lambda: kamel(False, True), 62),
     'palme': (dattelpalme, 0), 'palme2': (lambda: dattelpalme(3), 40), 'ziegelstapel': (ziegelstapel, -18), 'brennofen': (brennofen, 10), 'kran': (kran, -16),
     'kruege': (kruege, 0), 'ziegelfeld': (ziegelfeld, 8), 'sandstein': (sandstein, 0), 'oase': (oase, 0), 'fackel': (fackel_bild, 0),
     'ziegel': (ziegel_symbol, 0), 'korb': (korb_ziegel, 0), 'truhe': (truhe, 16), 'truheauf': (lambda: truhe(True), 16), 'turm': (lambda: zikkurat(False), 0),
     'stapeln': (stapel_symbol, 18), 'maurer': (lambda: leute('haemmern', 'orange', 'braun', bart=True), 20), 'traeger': (lambda: leute('tragen', 'gruen', 'schwarz', 'dunkel'), 30),
     'baumeister': (baumeister, 10), 'fangkorb': (fangkorb, 0), 'ziegel1': (ziegel_eins, 20), 'krug': (krug_eins, 0), 'fangen': (fangen_symbol, 0)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis', 'turm')

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        f, d = M[n]
        r = 1.9 if n in GROSS else 1.2
        o = f()
        o.setzen(0, 0, 0, d)
        if n == 'ziegel':
            o.leer.rotation_euler = (0, 0, math.radians(18))
        licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 330 * r * r, '#ffe3b8', 1.6 * r)  # klare Abendsonne
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#8fa4ff', 4 * r)     # blaue Schattenseite
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 330 * r * r, '#ffc070', 1.5 * r)    # Lichtkante
        rahmen(30 if n in ('ziegel', 'truhe', 'truheauf', 'stapeln', 'fangkorb', 'ziegel1', 'krug', 'fangen') else 32 if n in ('oase', 'ziegelfeld') else 22)
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -3 if n == 'ziegel' else -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        rendern(os.path.join(ziel, n + '.png'))
