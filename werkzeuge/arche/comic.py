# Probe „wuchtiger Comic-Look“ (Lukas 25.12.2026: „zu wenig typisch supercell“): dicke Formen, satte Farben, helle Kanten,
# bläuliche Schatten, keine Holzmaserung. Aufruf: python comic.py <zielordner> <proben> <name …>
import math
import os
import random
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import modelle_arche as A
from modelle_arche import bpy, Vector, Matrix, Euler, noise, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, lin, licht, rendern, bogen
from bilder import rahmen


def farbe(d, h, kante=None, metall=0.0, rau=.55):
    """Farbverlauf unten dunkel → oben hell, helle Kanten, dunkle Ecken: wirkt wie handgemalt."""
    def bau(t, p):
        N, L = t.nodes.new, t.links.new
        def misch(a, b, f):
            m = N('ShaderNodeMix')
            m.data_type = 'RGBA'
            for s, w in ((6, a), (7, b)):
                if isinstance(w, str):
                    m.inputs[s].default_value = lin(w)
                else:
                    L(w, m.inputs[s])
            L(f, m.inputs[0])
            return m.outputs[2]
        g, tc, xyz = N('ShaderNodeNewGeometry'), N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ')
        L(tc.outputs['Generated'], xyz.inputs[0])
        r = N('ShaderNodeMapRange')
        r.inputs[1].default_value, r.inputs[2].default_value = .0, .85
        L(xyz.outputs[2], r.inputs[0])
        c = misch(d, h, r.outputs[0])
        ao = N('ShaderNodeAmbientOcclusion')
        ao.inputs['Distance'].default_value = .35
        ar = N('ShaderNodeMapRange')
        ar.inputs[1].default_value, ar.inputs[2].default_value, ar.inputs[3].default_value, ar.inputs[4].default_value = .25, .8, .75, 0
        L(ao.outputs[1], ar.inputs[0])
        c = misch(c, '#2a1838', ar.outputs[0])
        bv, dot = N('ShaderNodeBevel'), N('ShaderNodeVectorMath')
        bv.samples = 6
        bv.inputs[0].default_value = .035
        dot.operation = 'DOT_PRODUCT'
        L(bv.outputs[0], dot.inputs[0])
        L(g.outputs['Normal'], dot.inputs[1])
        k = N('ShaderNodeMapRange')
        k.inputs[1].default_value, k.inputs[2].default_value, k.inputs[3].default_value, k.inputs[4].default_value = .80, .99, .7, 0
        L(dot.outputs['Value'], k.inputs[0])
        am = N('ShaderNodeMath')  # nur Außenkanten, keine Innenecken
        am.operation = 'MULTIPLY'
        L(k.outputs[0], am.inputs[0])
        L(ao.outputs[1], am.inputs[1])
        c = misch(c, kante or '#ffe2b0', am.outputs[0])
        L(c, p.inputs['Base Color'])
        p.inputs['Roughness'].default_value, p.inputs['Metallic'].default_value = rau, metall
    return A.knoten('c' + d + h + str(kante), bau)


def F(n):
    d, h, *r = {'holz': ('#8a4a24', '#cf8142', '#ffcf8f'), 'holz2': ('#7a3d1f', '#b96c34', '#ffc07c'), 'holz3': ('#9a5a2c', '#e09a54', '#ffe0a8'), 'dunkel': ('#4a2418', '#7c4126', '#d08a50'),
                'dach': ('#1f5f86', '#3fa9c9', '#b8f4ff'), 'dach2': ('#1a4f78', '#3494bd', '#a4e8ff'), 'gold': ('#d08a14', '#ffd23e', '#fff6bc'), 'grau': ('#6b6f8c', '#aab2c8', '#e6eeff'),
                'elefant': ('#6a7396', '#a3b0c9', '#dfeaff'), 'creme': ('#e0b983', '#fff0cc', '#ffffff'), 'rot': ('#a82f34', '#e85a45', '#ffb79a'), 'blatt': ('#2f7a35', '#8fcf3e', '#dcf77a'),
                'blatt2': ('#236039', '#5fae46', '#b8e668'), 'elfenbein': ('#e8cfa0', '#fff8e2', '#ffffff'), 'stein': ('#66688a', '#b3b2c4', '#f0ecff'), 'giraffe': ('#e39a35', '#ffcf62', '#fff0ae'), 'fleck': ('#8f4420', '#b8602a', '#dc8a48')}[n]
    return farbe(d, h, *r)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m), True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))


def dicht(g, p, r, m):
    A.dazu(g, rohr(p, r, 6), F(m), True)


def kreuz(g, x, y, z, h):
    block(g, [((x, y, z + h / 2), (h * .22, h * .20, h), (0, 0, 0)), ((x, y, z + h * .64), (h * .74, h * .21, h * .22), (0, 0, 0))], 'gold', .03)


def lampe(g, x, y, z, s=1.0, watt=14):
    """Dicke Laterne: goldener Deckel, großes gelbes Glas."""
    glas = A.mat('#ffc22e', .4, leucht=1.5)
    A.dazu(g, kugel((x, y, z), (.11 * s, .11 * s, .15 * s), 24), glas, True)
    A.dazu(g, kugel((x, y - .07 * s, z - .02 * s), (.06 * s, .06 * s, .09 * s), 16), A.mat('#fff3a8', .4, leucht=1.8), True)
    block(g, [((x + a * .11 * s, y + b * .11 * s, z), (.045 * s, .045 * s, .30 * s), (0, 0, 0)) for a in (-1, 1) for b in (-1, 1)] + [((x, y, z - .18 * s), (.32 * s, .32 * s, .07 * s), (0, 0, 0))], 'dunkel', .012)
    A.dazu(g, drehkoerper([(.21 * s, 0), (.20 * s, .04 * s), (.07 * s, .16 * s), (.05 * s, .20 * s)], p=(x, y, z + .14 * s)), F('gold'), True)
    l = licht('POINT', (x, y - .22 * s, z), (0, 0, 0), watt * s, '#ffb03a', .12)
    l.parent = g.leer


def schindeldach(g, first, trauf, lagen, n, saat=0, dick=.075):
    """Wenige große, runde Schindeln. first/trauf = je zwei Eckpunkte."""
    q = random.Random(saat)
    f0, f1, t0, t1 = map(Vector, (*first, *trauf))
    A.dazu(g, _netz('unterdach', [f0, f1, t1, t0], [(0, 1, 2, 3)]), F('dach2'))
    for k, m in enumerate(('dach', 'dach2')):
        l = []
        for r in range(lagen):
            for i in range(n + (r % 2)):
                if (i + r * 2 + q.randrange(2)) % 2 != k:
                    continue
                u0, u1 = max(0, (i - .5 * (r % 2)) / n), min(1, (i + 1 - .5 * (r % 2)) / n)
                v0, v1 = r / lagen, (r + 1.22) / lagen
                a, b = f0.lerp(f1, u0).lerp(t0.lerp(t1, u0), v0), f0.lerp(f1, u1).lerp(t0.lerp(t1, u1), v0)
                c, d = f0.lerp(f1, u0).lerp(t0.lerp(t1, u0), v1), f0.lerp(f1, u1).lerp(t0.lerp(t1, u1), v1)
                x, y = ((b + d) - (a + c)) / 2, ((c + d) - (a + b)) / 2
                lx, ly = x.length, y.length
                x, y = x.normalized(), y.normalized()
                z = x.cross(y).normalized()
                if z.z < 0:
                    z = -z
                mt = Matrix((x, y, z)).transposed() @ Matrix.Rotation(.10, 3, 'X') @ Matrix.Rotation(q.uniform(-.025, .025), 3, 'Z')
                l.append(((a + b + c + d) / 4 + z * dick * .6, (lx * .97, ly, dick), mt))
        block(g, l, m, .028)


def fenster(g, x, y, z, b, h):
    A.dazu(g, A.platte(bogen(x, z - .05, b + .15, h + .12), y - .03, .12, .03), F('dunkel'), True)
    A.dazu(g, A.platte(bogen(x, z, b, h), y - .06, .06, .01), A.mat('#ffb52a', .5, leucht=1.0), 0)
    A.dazu(g, A.platte(bogen(x - b * .05, z + h * .05, b * .55, h * .62), y - .066, .02, .01), A.mat('#ffe67a', .5, leucht=1.2), 0)
    block(g, [((x, y - .085, z + h / 2), (.045, .04, h), (0, 0, 0)), ((x, y - .085, z + h * .48), (b, .04, .045), (0, 0, 0))], 'dunkel', .01)


def rumpf(u, v, k=1.0):
    w = 2 * math.pi * u
    s, c = math.sin(w), math.cos(w)
    x = math.copysign(abs(s) ** .80, s) * (1.62 + .82 * v ** .8) * k
    y = math.copysign(abs(c) ** .72, c) * (.62 + .42 * math.sin(v * 1.6)) * k
    return Vector((x, y, .05 + 1.30 * v + .62 * (abs(x) / 2.45) ** 3 * v))


def arche():
    g = Gruppe('arche')
    n = 5
    for i in range(n):
        A.dazu(g, flaeche(lambda u, v, i=i: rumpf(u, (i + v * 1.04) / n, 1 + .035 * math.sin(math.pi * min(1, v))), 130, 6, .10), F(('holz', 'holz3', 'holz2')[i % 3]), True)
    dicht(g, [rumpf(j / 70, 1.0, 1.03) for j in range(71)], [.115] * 71, 'dunkel')
    dicht(g, [rumpf(j / 70, .60, 1.05) for j in range(71)], [.065] * 71, 'gold')
    for w in (.30, .37, .63, .70):
        dicht(g, [rumpf(w, t / 8, 1.045) for t in range(9)], [.085] * 9, 'dunkel')
        for t in (.22, .80):
            A.dazu(g, kugel(rumpf(w, t, 1.10), .055, 16), F('gold'), True)
    for s in (-1, 1):  # Steven mit Goldknauf
        p = [rumpf(.25 * s, t, 1.03) for t in (0, .35, .7, 1)]
        p += [p[-1] + Vector((s * .16, 0, .32)), p[-1] + Vector((s * .10, 0, .66))]
        dicht(g, p, [.13, .14, .15, .15, .13, .11], 'dunkel')
        A.dazu(g, kugel(p[-1] + Vector((0, 0, .06)), .17, 24), F('gold'), True)
    p = [rumpf(j / 80, .90, .97) for j in range(80)]
    A.dazu(g, _netz('deck', [(a.x, a.y, 1.24) for a in p], [tuple(range(80))]), F('holz'))
    # Haus an Deck: dicke Bohlen, großes Dach
    b, y0, y1 = 1.36, -.55, .62
    z0, z1 = 1.2, 2.10
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        block(g, [((-b + (i + .5) * 2 * b / 8, y0 + .1, (z0 + z1) / 2), (2 * b / 8 * .98, .2, z1 - z0), (0, 0, 0)) for i in range(8) if i % 3 == k] +
              [((s * (b - .05), y0 + .2 + i * .27, (z0 + z1) / 2 + .2), (.16, .26, z1 - z0 + .4), (0, 0, 0)) for s in (-1, 1) for i in range(4) if i % 3 == k], m)
    block(g, [((x, y0 - .02, 1.66), (.17, .17, 1.0), (0, 0, 0)) for x in (-b, b)], 'dunkel')
    for x in (-.96, .96):
        fenster(g, x, y0 - .02, 1.52, .26, .42)
    schindeldach(g, ((-b - .24, .04, 2.98), (b + .24, .04, 2.98)), ((-b - .30, y0 - .32, 1.98), (b + .30, y0 - .32, 1.98)), 4, 7, 1)
    schindeldach(g, ((-b - .24, .04, 2.98), (b + .24, .04, 2.98)), ((-b - .30, y1 + .3, 1.98), (b + .30, y1 + .3, 1.98)), 4, 7, 2)
    dicht(g, [(-b - .34, .04, 3.05), (0, .04, 3.03), (b + .34, .04, 3.05)], [.10] * 3, 'dunkel')
    # Vorbau mit Tor in der Mitte
    y = -.92
    block(g, [((x, y + .2, 1.75 + (.36 - abs(x)) * .55), (.225, .5, 1.1 + (.36 - abs(x)) * 1.1), (0, 0, 0)) for x in (-.36, -.12, .12, .36)], 'holz3')
    block(g, [((s * .50, y - .02, 1.72), (.17, .18, 1.05), (0, 0, 0)) for s in (-1, 1)], 'dunkel')
    for s in (-1, 1):
        schindeldach(g, ((0, y - .24, 3.02), (0, .1, 3.02)), ((s * .80, y - .24, 2.08), (s * .80, .1, 2.08)), 3, 3, 4 + s)
        dicht(g, [(0, y - .28, 3.04), (s * .82, y - .28, 2.06)], [.085, .08], 'dunkel')
    fenster(g, 0, y - .05, 1.42, .46, .80)
    # Turm
    t = .08
    block(g, [((0, t, 3.15), (.74, .74, .7), (0, 0, 0))], 'holz')
    block(g, [((0, t, 3.50), (.92, .92, .14), (0, 0, 0)), ((0, t, 4.10), (.92, .92, .13), (0, 0, 0))], 'dunkel')
    block(g, [((a * .33, t + c * .33, 3.8), (.14, .14, .56), (0, 0, 0)) for a in (-1, 1) for c in (-1, 1)], 'holz3')
    A.dazu(g, drehkoerper([(.24, 0), (.22, .05), (.15, .18), (.13, .30), (.06, .38)], p=(0, t - .05, 3.60)), F('gold'), True)
    for s in range(4):
        r = Matrix.Rotation(s * math.pi / 2, 3, 'Z')
        P = lambda x, yy, z: r @ Vector((x, yy, 0)) + Vector((0, t, z))
        schindeldach(g, (P(-.05, -.05, 4.86), P(.05, -.05, 4.86)), (P(-.56, -.56, 4.12), P(.56, -.56, 4.12)), 3, 3, 20 + s)
    kreuz(g, 0, t, 4.78, .70)
    # Tor im Rumpf mit Rampe
    A.dazu(g, A.platte(bogen(0, .05, .92, .98), -1.30, .35, .04), F('dunkel'), True)
    A.dazu(g, A.platte(bogen(0, .05, .68, .84), -1.33, .06, .01), A.mat('#ff9d24', .5, leucht=.75), 0)
    block(g, [((0, -1.42 - i * .19, .20 - .055 * i), (.98, .175, .09), (.27, 0, 0)) for i in range(5)], 'holz3')
    for x, z in ((-.72, .98), (.72, .98), (-1.80, 1.16), (1.80, 1.16)):
        lampe(g, x, -1.22 if abs(x) < 1 else -.98, z, 1.25, 16)
    return g


def buehne():
    g = Gruppe('buehne')
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        block(g, [((0, -.80 + i * .32, .44), (3.0, .31, .16), (0, 0, 0)) for i in range(6) if i % 3 == k] +
              [((-1.25 + i * .5, -.84, .20), (.48, .16, .42), (0, 0, 0)) for i in range(6) if i % 3 == k] +
              [((-1.17 + i * .39, .72, 1.18), (.38, .16, 1.5), (0, 0, 0)) for i in range(7) if (i + 1) % 3 == k], m)
    block(g, [((s * 1.42, y, 1.25 if y < 0 else 1.45), (.24, .24, 2.3 if y < 0 else 2.8), (0, 0, 0)) for s in (-1, 1) for y in (-.72, .74)] + [((0, -.90, .50), (3.2, .16, .16), (0, 0, 0))], 'dunkel')
    A_ = lambda i: 'rot' if i % 2 == 0 else 'creme'
    for i in range(7):  # gestreiftes Segeldach mit runden Lappen
        def f(u, v, i=i):
            x = -1.72 + 3.44 * (i + u) / 7
            vv = min(v, .82) / .82
            z = 2.98 - .62 * vv - .16 * math.sin(math.pi * vv)
            y = .92 - 2.0 * vv
            if v > .82:
                z -= (v - .82) / .18 * .34 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .06 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 14, 30, .06), F(A_(i)), True)
    for x in (-1.0, 0, 1.0):
        lampe(g, x, -.86, 1.88, 1.3, 16)
    # goldene Harfe, zwei Trommeln
    dicht(g, [(-.92, 0, .55), (-1.18, 0, 1.0), (-1.10, 0, 1.55), (-.82, 0, 1.68), (-.58, 0, 1.45), (-.28, 0, 1.52)], [.11, .10, .10, .09, .08, .10], 'gold')
    dicht(g, [(-.92, 0, .55), (-.62, 0, 1.0), (-.28, 0, 1.52)], [.13, .12, .10], 'gold')
    for i in range(5):
        k = (i + 1) / 6
        dicht(g, [Vector((-.92, 0, .55)).lerp(Vector((-.28, 0, 1.52)), k), Vector((-1.12, 0, 1.5)).lerp(Vector((-.4, 0, 1.5)), k)], [.018, .018], 'creme')
    for x, y, r, h in ((.30, -.22, .30, .50), (.92, .05, .27, .74)):
        A.dazu(g, drehkoerper([(r * .82, 0), (r * 1.08, h * .5), (r, h)], p=(x, y, .52)), F('rot'), True)
        A.dazu(g, kugel((x, y, .52 + h), (r * .98, r * .98, .05), 28), F('creme'), True)
        for z in (.04, h - .04):
            A.dazu(g, ring((x, y, .52 + z), r * (1.0 if z > .1 else .86), .05), F('gold'), True)
    block(g, [((0, -1.05 - .22 * i, .30 - .17 * i), (1.1, .26, .16), (0, 0, 0)) for i in range(2)], 'holz3')
    block(g, [((0, .80, 3.2), (.2, .2, .7), (0, 0, 0))], 'dunkel')
    kreuz(g, 0, .80, 3.35, .74)
    return g


def elefant(kuh=False, last=False):
    """Wuchtig und ruhig: Schultern, dicke Beine, gesenkter Kopf mit Brauenwulst, kleine Augen."""
    g = Gruppe('elefant')
    t = [kugel((0, .32, 1.02), (.60, .80, .58)), kugel((0, -.18, 1.14), (.58, .52, .56)), kugel((0, .72, 1.05), (.54, .46, .52)),
         kugel((0, -.72, 1.30), (.44, .42, .46)), kugel((-.17, -.80, 1.60), (.22, .24, .17)), kugel((.17, -.80, 1.60), (.22, .24, .17)),
         rohr([(0, -.95, 1.22), (0, -1.20, .92), (0, -1.27, .55), (0, -1.36, .28), (0, -1.56, .22), (0, -1.68, .36)], [.27, .22, .17, .135, .115, .09])]
    for q in (-1, 1):
        t.append(kugel((q * .22, -1.03, 1.42), (.15, .10, .065), 20, (0, q * .35, 0)))  # Brauenwulst
        for y in (-.32, .82):
            t.append(rohr([(q * .32, y, .0), (q * .32, y, .35), (q * .30, y * .9, .95)], [.225, .20, .27]))
    A.dazu(g, verschmelzen(t, .03, 5), F('elefant'), True)
    for q in (-1, 1):
        def ohr(u, v, q=q):
            w = 2 * math.pi * u
            r = v * (1 + .10 * math.sin(3 * w))
            return Vector((q * (.38 + .40 * (1 + math.cos(w)) * .5 * r + .10 * r), -.62 + .30 * r * (.5 + .5 * math.cos(w)) , 1.26 + .50 * r * math.sin(w) - .10 * r))
        A.dazu(g, flaeche(ohr, 48, 10, .09), F('elefant'), True)
        A.dazu(g, kugel((q * .245, -1.075, 1.325), (.048, .035, .048), 16), A.mat('#1a1024', .15), True)
        l = .55 if kuh else .85
        dicht(g, [(q * .22, -1.02, 1.08), (q * .30, -1.30, .88), (q * .30, -1.30 - .34 * l, .92), (q * .25, -1.30 - .52 * l, 1.12)], [.095, .088, .065, .015], 'elfenbein')
        A.dazu(g, ring((q * .285, -1.25, .915), .098, .032, (.9, 0, 0)), F('gold'), True)
        for y in (-.32, .82):
            for a in (-.11, 0, .11):
                A.dazu(g, kugel((q * .32 + a, y - .205 + abs(a) * .3, .07), (.055, .05, .06), 14), F('elfenbein'), True)
    dicht(g, [(0, 1.14, 1.25), (.05, 1.32, .95), (.05, 1.30, .62)], [.06, .045, .07], 'elefant')
    if not kuh or last:  # Satteldecke mit Goldborte
        D = lambda u, v, k=1.0: Vector((.66 * k * math.sin((u - .5) * 3.3), .02 + .66 * v, 1.06 + .60 * k * math.cos((u - .5) * 3.3)))
        A.dazu(g, flaeche(lambda u, v: D(u, v), 40, 6, .05), F('dach'), True)
        for v in (0, 1):
            dicht(g, [D(i / 20, v, 1.02) for i in range(21)], [.045] * 21, 'gold')
        for u in (0, 1):
            dicht(g, [D(u, i / 4, 1.02) for i in range(5)], [.055] * 5, 'gold')
    if last:
        block(g, [((0, .36, 1.98), (.72, .56, .50), (0, 0, 0))], 'holz3', .05)
        block(g, [((a * .33, .36 + c * .25, 1.98), (.13, .13, .56), (0, 0, 0)) for a in (-1, 1) for c in (-1, 1)] + [((0, .36, 2.24), (.80, .64, .10), (0, 0, 0))], 'dunkel', .03)
        A.zweig(g, (0, .20, 2.42), .8, True)
        lampe(g, .62, -.12, 1.50, 1.2, 12)
    return g


def fell():
    """Große klare Giraffenflecken auf warmem Gelb."""
    def bau(t, p):
        N, L = t.nodes.new, t.links.new
        c, v = N('ShaderNodeTexCoord'), N('ShaderNodeTexVoronoi')
        v.feature = 'DISTANCE_TO_EDGE'
        v.inputs['Scale'].default_value, v.inputs['Randomness'].default_value = 3.6, .75
        L(c.outputs['Object'], v.inputs['Vector'])
        L(A.rampe(t, v.outputs[0], [(.075, '#ffd071'), (.10, '#b8622c'), (.5, '#8f4420')]), p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = .6
    return A.knoten('cfell', bau)


def giraffe():
    g = Gruppe('giraffe')
    k = [kugel((0, .10, 1.32), (.38, .60, .40)), rohr([(0, -.20, 1.45), (0, -.42, 2.05), (0, -.55, 2.70)], [.29, .19, .155]), kugel((0, -.62, 2.82), (.19, .22, .18)), rohr([(0, -.68, 2.80), (0, -.98, 2.66)], [.15, .125])]
    for q in (-1, 1):
        for y in (-.20, .42):
            k.append(rohr([(q * .19, y, 0), (q * .18, y, .6), (q * .13, y, 1.25)], [.12, .105, .20]))
    A.dazu(g, verschmelzen(k, .026, 12), fell(), True)
    A.dazu(g, kugel((0, -1.03, 2.63), (.135, .12, .115), 20), F('fleck'), True)
    for s in (-1, 1):
        dicht(g, [(s * .08, -.58, 2.94), (s * .10, -.56, 3.14)], [.04, .035], 'giraffe')
        A.dazu(g, kugel((s * .10, -.56, 3.17), .065, 16), F('fleck'), True)
        A.dazu(g, kugel((s * .25, -.52, 2.90), (.12, .04, .065), 16, (0, s * -.3, 0)), F('giraffe'), True)
        A.dazu(g, kugel((s * .155, -.75, 2.86), (.035, .045, .05), 14), A.mat('#1a1024', .15), True)
        for y in (-.20, .42):
            A.dazu(g, drehkoerper([(.14, 0), (.115, .14)], p=(s * .20, y, 0)), F('fleck'), True)
    dicht(g, [(0, .60, 1.40), (.03, .74, 1.05), (.03, .74, .80)], [.04, .035, .07], 'fleck')
    return g


def klotz(p, r, saat, kanten=1.0):
    """Kantiger Brocken aus wenigen Flächen."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=p)
    ob = bpy.context.object
    for v in ob.data.vertices:
        v.co *= 1 + kanten * .30 * noise.noise(v.co * 1.4 + Vector((saat * 3.1, 0, 0)))
        v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
    d = ob.modifiers.new('d', 'DECIMATE')
    d.ratio = .45
    b = ob.modifiers.new('b', 'BEVEL')
    b.width, b.segments = min(r) * .06, 2
    return ob


def baum():
    g = Gruppe('baum')
    A.dazu(g, verschmelzen([rohr([(0, 0, 0), (.06, 0, .5), (-.02, 0, 1.2)], [.30, .20, .20]), rohr([(0, 0, .8), (-.45, 0, 1.4)], [.15, .10]), rohr([(0, 0, .8), (.48, 0, 1.4)], [.15, .10])], .03, 3), F('holz2'), True)
    for i, (x, y, z, r) in enumerate(((-.62, .05, 1.62, .50), (.64, .05, 1.66, .52), (0, .15, 2.12, .62), (-.30, -.32, 1.66, .46), (.36, -.34, 1.74, .48), (.02, -.30, 2.02, .42))):
        A.dazu(g, klotz((x, y, z), (r * 1.05, r, r * .86), i), F('blatt' if i in (2, 4, 5, 0) else 'blatt2'))
    return g


def zypresse():
    g = Gruppe('zypresse')
    dicht(g, [(0, 0, 0), (0, 0, .5)], [.13, .11], 'holz2')
    for i, (z, r) in enumerate(((.62, .44), (1.08, .42), (1.55, .35), (2.0, .26), (2.40, .16))):
        A.dazu(g, klotz((0, 0, z), (r, r, .42), i + 9, .6), F('blatt2' if i % 2 else 'blatt'))
    return g


def felsen():
    g = Gruppe('felsen')
    for i, (x, y, r) in enumerate(((-.28, 0, .46), (.38, .02, .33), (.08, -.32, .20))):
        A.dazu(g, klotz((x, y, r * .45), (r * 1.1, r, r * .95), i + 3), F('stein'))
    return g


def laterne():
    g = Gruppe('laterne')
    dicht(g, [(0, 0, 0), (.03, 0, .8), (-.02, 0, 1.55)], [.13, .10, .11], 'holz2')
    dicht(g, [(-.10, 0, 1.46), (.25, 0, 1.56), (.56, 0, 1.52)], [.08, .075, .06], 'dunkel')
    lampe(g, .46, 0, 1.12, 1.9, 14)
    A.dazu(g, klotz((-.16, -.08, .06), (.17, .14, .13), 5), F('stein'))
    A.dazu(g, klotz((.17, -.06, .05), (.13, .12, .10), 6), F('stein'))
    return g


def holzstapel():
    g = Gruppe('stapel')
    k = 0
    for r, n in enumerate((3, 2, 1)):
        for i in range(n):
            x, z = (i - (n - 1) / 2) * .46, .22 + r * .39
            dicht(g, [(x, -.6, z), (x, 0, z), (x, .6, z)], [.215] * 3, 'holz2')
            A.dazu(g, kugel((x, -.61, z), (.18, .03, .18), 24), F('creme'), True)
            A.dazu(g, ring((x, -.635, z), .095, .014, (math.pi / 2, 0, 0)), F('holz3'), True)
            k += 1
    return g


M = {'jugendgottesdienst': (arche, 10), 'lobpreis': (buehne, 8), 'elefant': (elefant, 40), 'elefantin': (lambda: elefant(True), -44), 'karren': (lambda: elefant(False, True), 62), 'giraffe': (giraffe, 46), 'giraffe2': (giraffe, -40),
     'olivenbaum': (baum, 0), 'zypresse': (zypresse, 0), 'felsen': (felsen, 0), 'laterne': (laterne, 0), 'holzstapel': (holzstapel, -26)}

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        s = bpy.context.scene
        s.view_settings.view_transform, s.view_settings.look, s.view_settings.exposure = 'Standard', 'Medium High Contrast', .42
        f, d = M[n]
        r = 1.9 if n in ('jugendgottesdienst', 'lobpreis') else 1.2
        f().setzen(0, 0, 0, d)
        licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 330 * r * r, '#ffe3b8', 1.6 * r)  # klare Abendsonne
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#8fa4ff', 4 * r)     # blaue Schattenseite
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 330 * r * r, '#ffc070', 1.5 * r)    # Lichtkante
        rahmen(22)
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        rendern(os.path.join(ziel, n + '.png'))
