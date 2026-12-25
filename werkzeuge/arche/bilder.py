# Alle Bilder des 48-h-Events „Arche Noah“ (1.25.0) im wuchtigen Comic-Look (Lukas 25.12.2026: „zu wenig typisch supercell“):
# dicke Formen, satte Farben, helle Kanten, bläuliche Schatten, keine Holzmaserung. Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/arche/welt
import math
import os
import random
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bausteine as A
from bausteine import bpy, Vector, Matrix, Euler, noise, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, lin, licht, rendern, bogen, rahmen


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
                'blatt2': ('#236039', '#5fae46', '#b8e668'), 'blatt3': ('#5fae36', '#c2ee5a', '#f0ffa8'), 'elfenbein': ('#e8cfa0', '#fff8e2', '#ffffff'), 'stein': ('#66688a', '#b3b2c4', '#f0ecff'), 'giraffe': ('#e39a35', '#ffcf62', '#fff0ae'), 'fleck': ('#8f4420', '#b8602a', '#dc8a48'),
                'stroh': ('#c98a2a', '#f6cf5e', '#fff0ae'), 'stroh2': ('#b87722', '#e8b844', '#ffe794'), 'wolle': ('#cfc4d8', '#fffaf0', '#ffffff'), 'fell': ('#4a3038', '#7a5250', '#b08878'),
                'nacht': ('#241c36', '#463a5e', '#7a6c98'), 'loewe': ('#c97a2a', '#f4b850', '#ffe49a'), 'maehne': ('#8f3a1a', '#cc5f26', '#f49a50'), 'maehne2': ('#6a2618', '#a04420', '#d07838'),
                'haut': ('#c9805a', '#f0b88c', '#ffdcbc'), 'olive': ('#4a2a5e', '#7d4f96', '#c39ada')}[n]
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


def trage(g, p, s, dreh):
    z = olzweig()
    z.leer.location, z.leer.scale, z.leer.rotation_euler = p, (s, s, s), (0, 0, dreh)
    z.leer.parent = g.leer


def elefant(kuh=False, last=False):
    """Wuchtig und ruhig: Schultern, dicke Beine, gesenkter Kopf mit Brauenwulst, kleine Augen."""
    g = Gruppe('elefant')
    t = [kugel((0, .32, 1.02), (.60, .80, .58)), kugel((0, -.18, 1.14), (.58, .52, .56)), kugel((0, .72, 1.05), (.54, .46, .52)),
         kugel((0, -.72, 1.30), (.44, .42, .46)), kugel((-.17, -.80, 1.60), (.22, .24, .17)), kugel((.17, -.80, 1.60), (.22, .24, .17)),
         rohr([(0, -.95, 1.22), (0, -1.20, .92), (0, -1.27, .55), (0, -1.36, .28), (0, -1.56, .22), (0, -1.68, .36)], [.27, .22, .17, .135, .115, .09])]
    for q in (-1, 1):
        t.append(kugel((q * .22, -1.03, 1.42), (.16, .10, .065), 20, (0, q * -.30, 0)))  # Brauenwulst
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
        trage(g, (0, .10, 2.52), .62, 1.3)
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


def fass(g, x, y, s=1.0, z=0):
    A.dazu(g, drehkoerper([(.20 * s, 0), (.27 * s, .22 * s), (.27 * s, .34 * s), (.20 * s, .56 * s)], p=(x, y, z)), F('holz'), True)
    for h, r in ((.10, .235), (.46, .235)):
        A.dazu(g, ring((x, y, z + h * s), r * s, .035 * s), F('gold'), True)


def kiste(g, x, y, s=.45, d=0, z=0):
    m = Matrix.Rotation(d, 3, 'Z')
    P = lambda a, b, c: tuple(Vector((x, y, z)) + m @ Vector((a * s, b * s, c * s)))
    block(g, [(P(0, 0, .5), (s * .92, s * .92, s * .92), m)], 'holz3')
    block(g, [(P(a * .44, b * .44, .5), (s * .20, s * .20, s * 1.04), m) for a in (-1, 1) for b in (-1, 1)] + [(P(0, a * .46, c), (s * .8, s * .12, s * .16), m) for a in (-1, 1) for c in (.10, .90)], 'dunkel', .02)


def feuer(g, x, y, s=1.0):
    for i in range(7):
        w = i * math.pi * 2 / 7
        A.dazu(g, klotz((x + .36 * s * math.cos(w), y + .36 * s * math.sin(w), .07 * s), (.13 * s, .12 * s, .11 * s), i + 2), F('stein'))
    for w in (.5, 2.1):
        c, e = math.cos(w) * .28 * s, math.sin(w) * .28 * s
        dicht(g, [(x - c, y - e, .10 * s), (x + c, y + e, .18 * s)], [.07 * s, .07 * s], 'holz2')
    for f, k, b, h, v in (('#ff5a1a', .9, .24, .80, 0), ('#ff9a1f', 1.1, .17, .58, .10), ('#ffe05a', 1.3, .10, .36, .19)):
        for dx, m in ((0, 1), (-.13, .66), (.14, .58)):
            A.dazu(g, rohr([(x + dx * s, y - v * s, .10 * s), (x + dx * 1.3 * s, y - v * s, .10 * s + h * m * .35 * s), (x + dx * 1.0 * s + .03 * s, y - v * s, .10 * s + h * m * .75 * s), (x + dx * .7 * s, y - v * s, .10 * s + h * m * s)],
                             [b * .7 * m * s, b * m * s, b * .5 * m * s, .008], 7), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x, y - .3 * s, .5 * s), (0, 0, 0), 22 * s, '#ff9a30', .15)
    l.parent = g.leer


def heu(g, x, y, z, rx, ry, rz, saat=0):
    q = random.Random(saat)
    A.dazu(g, kugel((x, y, z), (rx * .92, ry * .92, rz * .92), 24), F('stroh'), True)
    l = []
    for _ in range(46):
        w, h = q.uniform(0, 6.28), q.uniform(.05, .95)
        r = math.sqrt(1 - h * h)
        l.append(((x + rx * r * math.cos(w), y + ry * r * math.sin(w), z + rz * h), (.24, .05, .05), (q.uniform(-.5, .5), q.uniform(-.5, .5), q.uniform(0, 6.28))))
    block(g, l, 'stroh', .012)


def waende(g, b, y0, y1, z0, z1, giebel=0.0, n=8, vorn=True):
    """Haus aus dicken Bohlen; giebel = zusätzliche Höhe in der Mitte der Vorderwand."""
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        l = []
        for i in range(n):
            x = -b + (i + .5) * 2 * b / n
            h = z1 - z0 + giebel * (1 - abs(x) / b)
            for y in ([y0] if vorn else []) + [y1]:
                if i % 3 == k:
                    l.append(((x, y, z0 + h / 2), (2 * b / n * .98, .16, h), (0, 0, 0)))
        t = max(2, round((y1 - y0) / .3))
        for s in (-1, 1):
            l += [((s * b, y0 + (i + .5) * (y1 - y0) / t, (z0 + z1) / 2), (.16, (y1 - y0) / t * .98, z1 - z0), (0, 0, 0)) for i in range(t) if i % 3 == k]
        if l:
            block(g, l, m)


def dielen(g, b, y0, y1, z, n=6):
    for k, m in enumerate(('holz', 'holz3', 'holz2')):
        block(g, [((0, y0 + (i + .5) * (y1 - y0) / n, z), (2 * b, (y1 - y0) / n * .97, .14), (0, 0, 0)) for i in range(n) if i % 3 == k], m)


def lager():
    """Zimmermanns-Lager: dickes Zelt, Bootsrippen im Bau, Werkbank, Feuer."""
    g = Gruppe('lager')
    X, y0, y1, b, top = -.62, -.35, 1.0, 1.05, 2.25
    for s in (-1, 1):
        for i in range(4):
            def f(u, v, i=i, s=s):
                k = (i + u) / 4
                w = v ** .95
                return Vector((X + s * b * w * (1 + .10 * math.sin(math.pi * v)), y0 + (y1 - y0) * k, top * (1 - w) + .05 * math.sin(math.pi * u) - .07 * math.sin(math.pi * v)))
            A.dazu(g, flaeche(f, 10, 16, .08), F('rot' if i % 2 == 0 else 'creme'), True)
        dicht(g, [(X - s * .16, y0 - .08, top + .34), (X + s * b * 1.06, y0 - .08, 0)], [.085, .095], 'dunkel')
        def bahn(u, v, s=s):
            return Vector((X + s * (.05 + v * (.98 - .50 * u * v)), y0 - .02 - .10 * u * v, (top - .08) * (1 - v)))
        A.dazu(g, flaeche(bahn, 8, 14, .06), F('creme'), True)
    A.dazu(g, A.platte([(X - .95, .02), (X + .95, .02), (X, 2.05)], .75, .05, 0), A.mat('#5a2a30', .8))
    kreuz(g, X, y0 - .08, top + .22, .62)
    lampe(g, X, y0 + .02, 1.45, 1.35, 16)
    A.dazu(g, kugel((X, .0, .13), (.46, .24, .13), 20), F('dach'), True)
    for i in range(3):
        y = .05 + i * .42
        dicht(g, [(.52, y, 1.62), (.60, y, .95), (.86, y, .36), (1.22, y, .20), (1.58, y, .36), (1.84, y, .95), (1.92, y, 1.62)], [.10, .115, .13, .135, .13, .115, .10], 'holz3')
    for s in (-1, 1):
        block(g, [((1.22 + s * (.42 + .13 * i), .47, .50 + .28 * i), (.09, 1.25, .25), (0, s * .30, 0)) for i in range(2)], 'holz2')
    dicht(g, [(1.22, -.18, .16), (1.22, 1.1, .16)], [.14, .14], 'dunkel')
    block(g, [((.98, -.72, .58), (1.15, .46, .15), (0, 0, 0))], 'holz3')
    block(g, [((.98 + a * .45, -.72 + c * .13, .26), (.15, .14, .52), (0, 0, 0)) for a in (-1, 1) for c in (-1, 1)], 'dunkel')
    block(g, [((.80, -.74, .70), (.46, .08, .08), (0, 0, .4))], 'dunkel', .02)
    block(g, [((1.0, -.65, .72), (.15, .30, .16), (0, 0, .4))], 'stein', .03)
    feuer(g, -.35, -1.0, .95)
    return g


def kajuete():
    """Logbuch-Kajüte: Haus mit großem Dach, runder Rosette und dicker Bibel auf dem Pult."""
    g = Gruppe('kajuete')
    b, y0, y1 = 1.12, -.40, .75
    dielen(g, 1.45, -1.05, .85, .26)
    block(g, [((x, -.98, .12), (.30, .26, .26), (0, 0, 0)) for x in (-1.2, 1.2)], 'stein')
    waende(g, b, y0, y1, .33, 1.65, 1.0)
    block(g, [((s * b, y0 - .06, 1.0), (.20, .22, 1.5), (0, 0, 0)) for s in (-1, 1)] + [((0, y0 - .10, 1.68), (2 * b + .3, .14, .16), (0, 0, 0))], 'dunkel')
    for s in (-1, 1):
        schindeldach(g, ((0, y0 - .42, 2.90), (0, y1 + .2, 2.90)), ((s * 1.55, y0 - .42, 1.42), (s * 1.55, y1 + .2, 1.42)), 5, 4, 7 + s, .09)
        dicht(g, [(0, y0 - .48, 2.92), (s * 1.58, y0 - .48, 1.40)], [.11, .10], 'dunkel')
        lampe(g, s * .98, y0 - .26, 1.28, 1.2, 14)
    dicht(g, [(0, y0 - .5, 2.98), (0, y1 + .25, 2.98)], [.10, .10], 'dunkel')
    fenster(g, -.42, y0 - .06, .62, .52, .82)
    c = (0, y0 - .14, 2.12)
    A.dazu(g, ring(c, .27, .075, (math.pi / 2, 0, 0)), F('gold'), True)
    A.dazu(g, kugel((0, y0 - .10, 2.12), (.26, .03, .26), 28), A.mat('#ffc238', .5, leucht=1.0), True)
    block(g, [((0, y0 - .15, 2.12), (.05, .04, .50), (0, a, 0)) for a in (0, math.pi / 2)], 'dunkel', .01)
    kreuz(g, 0, y0 - .46, 2.86, .66)
    # Pult mit dicker Bibel
    A.dazu(g, drehkoerper([(.24, 0), (.15, .10), (.11, .25), (.17, .46)], p=(.58, -.92, .33)), F('dunkel'), True)
    r = Matrix.Rotation(math.radians(42), 3, 'X')
    P = lambda x, y, z: Vector((.58, -.98, .92)) + r @ Vector((x, y, z))
    block(g, [(P(0, 0, 0), (1.02, .70, .10), r)], 'rot', .03)
    for s in (-1, 1):
        A.dazu(g, flaeche(lambda u, v, s=s: P(s * (.01 + .44 * u), -.29 + .58 * v, .10 + .09 * math.sin(math.pi * min(1, u * 1.1 + .1))), 14, 4, .08), F('creme'), True)
        for i in range(4):
            dicht(g, [P(s * (.09 + .28 * k / 4), .18 - .12 * i, .155 + .09 * math.sin(math.pi * min(1, (.09 + .28 * k / 4) / .44 * 1.1 + .1))) for k in range(5)], [.013] * 5, 'dunkel')
    dicht(g, [P(0, .30, .16), P(.03, -.30, .17), P(.05, -.46, .05)], [.03, .035, .03], 'gold')
    for i, f in enumerate(('dach', 'rot', 'gold')):
        block(g, [((-1.12, -.86, .41 + i * .125), (.46 - .04 * i, .34, .115), (0, 0, .25 * (-1) ** i))], f, .025)
    fass(g, 1.62, -.60, 1.1)
    return g


def cafe():
    """Futterkrippen-Café: offener Stall mit Tresen, Krügen, Broten und Heu."""
    g = Gruppe('cafe')
    b, y0, y1 = 1.40, -.35, .80
    dielen(g, 1.5, -.75, .9, .08)
    waende(g, b, y0 + .2, y1, .14, 1.75, 0, 9, False)
    block(g, [((s * b, y0 - .15, 1.0), (.24, .24, 1.95), (0, 0, 0)) for s in (-1, 1)] + [((0, y0 - .18, 1.88), (3.2, .18, .20), (0, 0, 0))], 'dunkel')
    schindeldach(g, ((-1.68, .22, 2.86), (1.68, .22, 2.86)), ((-1.76, -.98, 1.78), (1.76, -.98, 1.78)), 4, 8, 5, .09)
    schindeldach(g, ((-1.68, .22, 2.86), (1.68, .22, 2.86)), ((-1.76, 1.2, 1.85), (1.76, 1.2, 1.85)), 3, 8, 6, .09)
    dicht(g, [(-1.78, .22, 2.94), (1.78, .22, 2.94)], [.11, .11], 'dunkel')
    for s in (-1, 1):  # Schild-Giebel
        block(g, [((s * x, -1.0, 2.0 + (.44 - x) * .45), (.21, .14, .30 + (.44 - x) * .9), (0, 0, 0)) for x in (.11, .33)], 'holz3')
        dicht(g, [(0, -1.08, 2.78), (s * .66, -1.08, 2.02)], [.10, .09], 'gold')
    A.dazu(g, drehkoerper([(.09, 0), (.15, .10), (.13, .24), (.07, .31), (.10, .37)], p=(0, -1.16, 2.08)), F('rot'), True)
    A.dazu(g, ring((.15, -1.16, 2.24), .07, .025, (math.pi / 2, 0, 0)), F('rot'), True)
    kreuz(g, 0, -1.02, 2.74, .62)
    block(g, [((-.78 + i * .36, -.55, .46), (.35, .18, .72), (0, 0, 0)) for i in range(4)], 'holz')
    block(g, [((-.24, -.57, .88), (1.75, .50, .14), (0, 0, 0))], 'holz3')
    block(g, [((0, .62, 1.22), (2.4, .28, .10), (0, 0, 0))], 'dunkel')

    def krug(x, y, z, s, m):
        A.dazu(g, drehkoerper([(.09 * s, 0), (.16 * s, .12 * s), (.14 * s, .26 * s), (.075 * s, .34 * s), (.105 * s, .41 * s)], p=(x, y, z)), F(m), True)
        A.dazu(g, ring((x + .15 * s, y, z + .24 * s), .07 * s, .026 * s, (math.pi / 2, 0, 0)), F(m), True)
    for i, m in enumerate(('rot', 'dach', 'gold', 'rot', 'dach')):
        krug(-.95 + i * .46, .58, 1.27, .85, m)
    krug(-.88, -.55, .95, 1.05, 'rot')
    krug(.42, -.55, .95, .9, 'dach')
    for x, z in ((-.42, 1.03), (-.14, 1.03), (-.28, 1.17)):
        A.dazu(g, kugel((x, -.60, z), (.17, .13, .10), 18), F('giraffe'), True)
    for x in (-.85, .85):
        lampe(g, x, -.66, 1.58, 1.2, 15)
    for s in (-1, 1):
        dicht(g, [(1.15 + s * .32, -1.02, 0), (1.15 - s * .26, -1.02, .62)], [.07, .06], 'dunkel')
        block(g, [((1.15 + s * .27, -.88, .44), (.10, .52, .40), (0, s * .55, 0))], 'holz2')
    heu(g, 1.15, -.90, .46, .42, .28, .26, 3)
    fass(g, -1.60, -.72, 1.15)
    return g


def stall():
    """Tierpaar-Kreis: Rundstall mit dickem Strohdach, Gatter, zwei Schafe."""
    g = Gruppe('stall')
    r, n = 1.22, 20
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        l = []
        for i in range(n):
            w = -math.pi / 2 + (i + .5) * 2 * math.pi / n
            if min(i, n - 1 - i) < 1.5 or i % 3 != k:
                continue
            l.append(((r * math.cos(w), r * math.sin(w), .72), (.15, 2 * math.pi * r / n * .99, 1.44), (0, 0, w)))
        block(g, l, m)
    A.dazu(g, _netz('innen', [(1.14 * math.cos(a * .2), 1.14 * math.sin(a * .2), .03) for a in range(32)], [tuple(range(32))]), F('stroh'))
    block(g, [((s * .62, -1.16, .78), (.22, .22, 1.56), (0, 0, 0)) for s in (-1, 1)] + [((0, -1.20, 1.50), (1.55, .20, .20), (0, 0, 0))], 'dunkel')
    q = random.Random(4)
    A.dazu(g, drehkoerper([(1.66, 0), (1.05, .75), (.45, 1.42), (.12, 1.75)], p=(0, 0, 1.28)), F('stroh'), True)
    for lage in range(4):  # dicke Strohbüschel in Lagen
        t = (lage + .55) / 4
        m = round(9 + 19 * t)
        x, z = 1.62 * t, 3.05 - 1.62 * t
        l = []
        for i in range(m):
            w = (i + .5 * (lage % 2)) * 2 * math.pi / m
            mm = Matrix.Rotation(w, 3, 'Z') @ Matrix.Rotation(.80 + q.uniform(-.05, .05), 3, 'Y')
            l.append(((x * math.cos(w), x * math.sin(w), z + .04), (.66, 2 * math.pi * x / m * 1.02 + .04, .13), mm))
        block(g, l, 'stroh' if lage % 2 else 'stroh2', .05)
    A.dazu(g, ring((0, 0, 2.93), .20, .08), F('gold'), True)
    A.dazu(g, kugel((0, 0, 2.98), (.20, .20, .17), 20), F('stroh2'), True)
    kreuz(g, 0, 0, 3.04, .72)
    l = licht('POINT', (0, -.3, 1.0), (0, 0, 0), 60, '#ffb040', .2)
    l.parent = g.leer
    heu(g, .05, .2, .02, .72, .5, .45, 6)
    for s in (-1, 1):
        lampe(g, s * .90, -1.22, 1.08, 1.15, 13)
        for z in (.20, .46):
            dicht(g, [(s * .78, -1.36, z), (s * 1.75, -.95, z)], [.06, .06], 'holz3')
        for x, y in ((.80, -1.36), (1.75, -.95)):
            dicht(g, [(s * x, y, 0), (s * x, y, .66)], [.09, .085], 'dunkel')
    for o, x, d, k in ((schaf(1), -.26, 26, .52), (schaf(2), .34, -34, .48)):
        o.setzen(x, -1.46 if x < 0 else -1.62, 0, d, k)
        o.leer.parent = g.leer
    return g


def schaf(saat=1, widder=False):
    g = Gruppe('schaf')
    A.dazu(g, A._wolle((0, .10, .66), (.42, .54, .38), saat, 34, .26), F('wolle'), True)
    for a in (-.20, .20):
        for y in (-.20, .40):
            dicht(g, [(a, y, 0), (a, y, .40)], [.095, .10], 'fell')
    A.dazu(g, verschmelzen([kugel((0, -.52, .88), (.21, .22, .23)), kugel((0, -.70, .78), (.15, .14, .13))], .02, 6), F('fell'), True)
    A.dazu(g, A._wolle((0, -.42, 1.08), (.22, .19, .12), saat + 3, 12, .34), F('wolle'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .27, -.46, .92), (.13, .05, .07), 16, (0, math.radians(q * 24), 0)), F('fell'), True)
        A.dazu(g, kugel((q * .118, -.705, .93), (.036, .03, .042), 14), A.mat('#120a18', .12), True)
        if widder:
            dicht(g, [(q * .12, -.42, 1.10), (q * .30, -.32, 1.14), (q * .42, -.36, .94), (q * .38, -.52, .80), (q * .30, -.62, .92)], [.09, .09, .075, .055, .015], 'gold')
    return g


def zebra():
    g = Gruppe('zebra')

    def bau(t, p):
        N, L = t.nodes.new, t.links.new
        c, w, mp = N('ShaderNodeTexCoord'), N('ShaderNodeTexWave'), N('ShaderNodeMapping')
        mp.inputs['Rotation'].default_value = (.4, 0, 0)
        w.bands_direction = 'Y'
        w.inputs['Scale'].default_value, w.inputs['Distortion'].default_value, w.inputs['Detail'].default_value = 1.75, 1.6, 0
        L(c.outputs['Object'], mp.inputs[0])
        L(mp.outputs[0], w.inputs['Vector'])
        L(A.rampe(t, w.outputs[0], [(.44, '#2c2440'), (.50, '#fff6e6')]), p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = .6
    k = [kugel((0, .14, .98), (.38, .60, .38)), rohr([(0, -.28, 1.12), (0, -.52, 1.50), (0, -.62, 1.74)], [.30, .21, .19]),
         rohr([(0, -.60, 1.78), (0, -.84, 1.64), (0, -1.02, 1.50)], [.20, .165, .13])]
    for q in (-1, 1):
        for y in (-.22, .50):
            k.append(rohr([(q * .20, y, .08), (q * .19, y, .5), (q * .14, y, .98)], [.11, .105, .22]))
            A.dazu(g, drehkoerper([(.145, 0), (.115, .16)], p=(q * .20, y, 0)), F('nacht'), True)
        A.dazu(g, kugel((q * .15, -.52, 1.99), (.065, .045, .14), 16, (0, q * .3, 0)), F('creme'), True)
        A.dazu(g, kugel((q * .168, -.76, 1.78), (.038, .05, .055), 14), A.mat('#1a1024', .15), True)
    A.dazu(g, verschmelzen(k, .026, 10), A.knoten('czebra', bau), True)
    A.dazu(g, kugel((0, -1.06, 1.46), (.145, .13, .125), 20), F('nacht'), True)
    for i in range(6):  # dicke Mähne
        a = Vector((0, -.60, 2.02)).lerp(Vector((0, -.06, 1.36)), i / 5)
        block(g, [(a, (.10, .17, .22), (-.8, 0, 0))], 'nacht' if i % 2 else 'creme', .04)
    dicht(g, [(0, .72, 1.12), (.03, .88, .84), (.03, .86, .56)], [.05, .045, .085], 'nacht')
    return g


def loewe(maehne=True):
    """Stehend, breite Brust, ernster Blick; ohne Mähne = Löwin."""
    g = Gruppe('loewe')
    k = [kugel((0, .30, .78), (.35, .60, .34)), kugel((0, -.18, .86), (.40, .38, .42)), kugel((0, .66, .78), (.34, .32, .34)),
         kugel((0, -.58, 1.18), (.30, .28, .28)), kugel((0, -.82, 1.07), (.18, .15, .14)), kugel((0, -.76, .95), (.13, .12, .08)), kugel((-.13, -.81, 1.30), (.14, .08, .055), 16, (0, .38, 0)), kugel((.13, -.81, 1.30), (.14, .08, .055), 16, (0, -.38, 0))]
    for q in (-1, 1):
        for y in (-.26, .66):
            k.append(rohr([(q * .24, y, .10), (q * .24, y, .45), (q * .20, y, .80)], [.135, .125, .20]))
            k.append(kugel((q * .24, y - .07, .09), (.155, .19, .10)))
    A.dazu(g, verschmelzen(k, .026, 6), F('loewe'), True)
    A.dazu(g, kugel((0, -.965, 1.125), (.075, .05, .05), 16), F('nacht'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .125, -.835, 1.225), (.040, .03, .042), 14), A.mat('#1a1024', .15), True)
        A.dazu(g, kugel((q * .245, -.50, 1.42), (.105, .06, .11), 18), F('loewe'), True)
        dicht(g, [(0, -.965, 1.08), (q * .05, -.955, 1.025), (q * .13, -.89, 1.05)], [.014, .016, .01], 'nacht')
    if maehne:
        for lage, (n, r, y, l, m) in enumerate(((13, .30, -.30, .40, 'maehne2'), (11, .25, -.48, .34, 'maehne'))):
            for i in range(n):  # dicke, zurückgekämmte Zacken
                w = 2 * math.pi * (i + .5 * lage) / n
                c, e = math.cos(w), math.sin(w)
                p = Vector((r * c, y, 1.12 + r * e))
                d = Vector((c * l, .16, e * l - .04))
                A.dazu(g, rohr([p, p + d * .5, p + d], [.15, .13, .015], 6), F(m), True)
        A.dazu(g, kugel((0, -.24, 1.02), (.44, .30, .48), 24), F('maehne2'), True)
    dicht(g, [(0, .92, .90), (.10, 1.12, .72), (.14, 1.22, .90), (.12, 1.20, 1.12)], [.06, .05, .045, .04], 'loewe')
    A.dazu(g, kugel((.12, 1.20, 1.20), (.09, .09, .14), 16), F('maehne'), True)
    return g


def noah():
    """Kräftiger alter Mann: großer weißer Bart, blauer Umhang, Stab, Laterne."""
    g = Gruppe('noah')
    A.dazu(g, drehkoerper([(.46, 0), (.44, .12), (.36, .62), (.34, .95), (.20, 1.16)], stauch=(1, .82)), F('creme'), True)
    A.dazu(g, ring((0, 0, .60), .37, .055, stauch=(1, .82, 1)), F('gold'), True)
    def umhang(u, v):
        w = math.radians(-128 + 256 * u) + math.pi / 2
        r = .27 + .27 * v + .02 * math.sin(u * 40) * v
        return Vector((r * 1.06 * math.cos(w), r * .92 * math.sin(w), 1.18 - 1.06 * v))
    A.dazu(g, flaeche(umhang, 60, 10, .07), F('dach'), True)
    for u in (0, 1):
        dicht(g, [umhang(u, v / 6) for v in range(7)], [.05] * 7, 'gold')
    A.dazu(g, kugel((0, -.02, 1.38), (.255, .25, .27), 28), F('haut'), True)
    bart = [kugel((0, -.20, 1.24), (.23, .13, .16)), kugel((0, -.27, 1.05), (.20, .12, .20)), kugel((0, -.30, .86), (.12, .09, .16))]
    for q in (-1, 1):
        bart += [kugel((q * .21, -.08, 1.33), (.09, .13, .17)), kugel((q * .09, -.27, 1.315), (.10, .06, .05), 16, (0, q * .3, 0))]
        dicht(g, [(q * .05, -.265, 1.50), (q * .16, -.225, 1.53)], [.036, .030], 'elfenbein')
        A.dazu(g, kugel((q * .095, -.245, 1.435), (.030, .025, .036), 14), A.mat('#1a1024', .15), True)
    A.dazu(g, verschmelzen(bart, .02, 5), F('elfenbein'), True)
    A.dazu(g, kugel((0, -.285, 1.385), (.052, .055, .055), 16), F('haut'), True)
    A.dazu(g, verschmelzen([kugel((0, .06, 1.48), (.285, .27, .22)), kugel((0, .17, 1.30), (.24, .16, .25))], .02, 5), F('elfenbein'), True)
    dicht(g, [(.32, 0, 1.04), (.48, -.12, .86), (.50, -.28, .92)], [.13, .115, .10], 'dach')
    A.dazu(g, kugel((.50, -.34, .94), (.085, .085, .085), 16), F('haut'), True)
    dicht(g, [(.50, -.36, 0), (.50, -.35, .9), (.50, -.34, 1.72), (.42, -.34, 1.90), (.30, -.34, 1.84)], [.05, .048, .055, .055, .05], 'holz2')
    dicht(g, [(-.32, 0, 1.04), (-.48, -.10, .86), (-.50, -.26, .90)], [.13, .115, .10], 'dach')
    A.dazu(g, kugel((-.50, -.32, .90), (.085, .085, .085), 16), F('haut'), True)
    lampe(g, -.50, -.36, .58, 1.15, 12)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .17, -.30, .06), (.12, .18, .08), 16), F('dunkel'), True)
    return g


def taube():
    g = Gruppe('taube')
    A.dazu(g, verschmelzen([kugel((0, 0, .38), (.23, .33, .22)), kugel((0, -.28, .64), (.165, .165, .165)), rohr([(0, -.14, .48), (0, -.25, .60)], [.18, .15])], .018, 6), F('wolle'), True)
    for s in (-1, 1):
        for i in range(3):
            A.dazu(g, kugel((s * (.21 + .015 * i), .10 + .10 * i, .44 - .07 * i), (.055, .27, .10), 18, (.25, 0, 0)), F('wolle'), True)
        dicht(g, [(s * .08, 0, .20), (s * .08, -.03, 0)], [.032, .035], 'rot')
        A.dazu(g, kugel((s * .125, -.385, .68), (.028, .03, .034), 14), A.mat('#1a1024', .15), True)
    for a in (-.10, 0, .10):
        block(g, [((a, .46, .32), (.13, .36, .06), (.2, 0, -a * 2))], 'wolle', .025)
    dicht(g, [(0, -.42, .63), (0, -.55, .59)], [.055, .008], 'gold')
    trage(g, (0, -.56, .56), .42, .1)
    return g


def teich():
    g = Gruppe('teich')
    n = 72

    def rand(w, k=1.0):
        r = 1 + .10 * math.sin(3 * w + .5) + .05 * math.sin(5 * w)
        return Vector((1.35 * r * k * math.cos(w), .85 * r * k * math.sin(w), 0))
    for k, z, f in ((1.0, .02, '#2f9fd0'), (.80, .025, '#48bfe4'), (.52, .03, '#74dcf2')):
        A.dazu(g, _netz('w', [(p.x, p.y, z) for p in (rand(2 * math.pi * i / n, k) for i in range(n))], [tuple(range(n))]), A.mat(f, .35))
    for x, y, b in ((-.35, .18, .34), (.42, -.18, .26), (-.10, -.36, .18)):  # Glanzstreifen
        A.dazu(g, kugel((x, y, .032), (b, .035, .012), 16), A.mat('#e4fbff', .3, leucht=.5), True)
    q = random.Random(5)
    for i in range(17):
        w = i * 2 * math.pi / 17
        p, r = rand(w, 1.08), q.uniform(.14, .24)
        A.dazu(g, klotz((p.x, p.y, r * .3), (r * 1.2, r, r * .85), i), F('stein'))
    for w, m in ((2.4, 4), (.75, 4), (3.4, 3)):
        for i in range(m):
            p, h = rand(w + i * .13, .97), q.uniform(.55, .95)
            dicht(g, [(p.x, p.y, 0), (p.x + q.uniform(-.10, .10), p.y, h)], [.035, .02], 'blatt')
            if i % 2 == 0:
                dicht(g, [(p.x, p.y, 0), (p.x + .03, p.y, h * 1.05)], [.02, .02], 'blatt2')
                A.dazu(g, kugel((p.x + .03, p.y, h * 1.05), (.055, .055, .15), 14), F('holz2'), True)
    for x, y, r in ((.72, .22, .20), (.45, .38, .15)):
        A.dazu(g, kugel((x, y, .05), (r, r * .8, .025), 20), F('blatt'), True)
    return g


def boot():
    g = Gruppe('boot')

    def p(u, v, k=1.0):
        w = 2 * math.pi * u
        x = math.copysign(abs(math.sin(w)) ** .85, math.sin(w)) * (.85 + .35 * v) * k
        y = math.copysign(abs(math.cos(w)) ** .75, math.cos(w)) * (.28 + .26 * v) * k
        return Vector((x, y, .03 + .50 * v + .20 * abs(x) ** 2.4 * v))
    for i in range(3):
        A.dazu(g, flaeche(lambda u, v, i=i: p(u, (i + v * 1.05) / 3), 80, 4, .08), F(('holz', 'holz3', 'dach')[i]), True)
    dicht(g, [p(i / 60, 1.0) for i in range(61)], [.075] * 61, 'dunkel')
    A.dazu(g, _netz('b', [tuple(p(i / 40, .5, .95)) for i in range(40)], [tuple(range(40))]), F('holz2'))
    block(g, [((x, 0, .46), (.24, .92, .09), (0, 0, 0)) for x in (-.45, .40)], 'holz3')
    dicht(g, [(-1.15, -.42, .72), (.85, -.12, .62)], [.045, .045], 'creme')
    A.dazu(g, kugel((-1.28, -.44, .73), (.28, .045, .12), 18), F('rot'), True)
    lampe(g, .42, 0, .72, 1.15, 12)
    return g


def vorraete():
    g = Gruppe('vorraete')
    fass(g, -.50, .10, 1.35)
    kiste(g, .24, .12, .64, .12)
    kiste(g, .28, .10, .42, -.2, .66)
    fass(g, -.08, -.42, .85)
    A.dazu(g, kugel((.62, -.34, .24), (.27, .23, .27), 24), F('creme'), True)
    A.dazu(g, kugel((.62, -.34, .53), (.10, .10, .08), 14), F('creme'), True)
    A.dazu(g, ring((.62, -.34, .46), .09, .03), F('rot'), True)
    lampe(g, -.50, .10, 1.02, 1.3, 12)
    return g


def lagerfeuer():
    g = Gruppe('feuer')
    feuer(g, 0, 0, 1.3)
    for s in (-1, 1):
        dicht(g, [(s * .72, -.34, .16), (s * .95, .40, .16)], [.16, .16], 'holz2')
        A.dazu(g, kugel((s * .715, -.355, .16), (.135, .03, .135), 18), F('creme'), True)
    return g


def olzweig():
    """Ölzweig (Währung): wenige große Blätter, drei dicke Oliven."""
    g = Gruppe('zweig')
    dicht(g, [(-.62, 0, -.10), (-.2, 0, .02), (.2, 0, .02), (.52, 0, .12)], [.07, .06, .05, .03], 'holz2')
    for i, (x, w, l) in enumerate(((-.36, 2.0, .46), (-.30, -1.15, .44), (-.02, 1.35, .52), (.06, -1.0, .50), (.30, .95, .48), (.34, -.55, .46), (.48, .22, .46))):
        d, n = Vector((math.cos(w), 0, math.sin(w))), Vector((-math.sin(w), 0, math.cos(w)))
        A.dazu(g, flaeche(lambda u, v, x=x, d=d, n=n, l=l: Vector((x, -.02, .02)) + d * l * u + n * (v - .5) * .36 * l * 1.6 * math.sin(math.pi * min(1, u * .95 + .05)) ** .7 + Vector((0, -.10 * math.sin(math.pi * u) + .5 * abs(v - .5) * .12, 0)), 16, 8, .05), F('blatt3' if i % 2 else 'blatt'), True)
    for x, z in ((-.14, -.22), (.16, -.26), (.12, .26)):
        A.dazu(g, kugel((x, -.16, z), (.115, .11, .145), 24), F('olive'), True)
        A.dazu(g, kugel((x - .04, -.25, z + .05), (.03, .015, .04), 12), A.mat('#ffffff', .3, leucht=.6), True)
    return g


M = {'pfadfinder': (lager, 6), 'bibel': (kajuete, 12), 'kirchencafe': (cafe, -8), 'jugendkreis': (stall, 0), 'zebra': (zebra, 48), 'loewe': (loewe, 40), 'loewin': (lambda: loewe(False), -42), 'schaf': (schaf, 40), 'widder': (lambda: schaf(5, True), -40),
     'noah': (noah, 10), 'taube': (taube, 58), 'teich': (teich, 0), 'boot': (boot, 14), 'vorraete': (vorraete, 0), 'lagerfeuer': (lagerfeuer, 0), 'zweig': (olzweig, 0),
     'jugendgottesdienst': (arche, 10), 'lobpreis': (buehne, 8), 'elefant': (elefant, 40), 'elefantin': (lambda: elefant(True), -44), 'karren': (lambda: elefant(False, True), 62), 'giraffe': (giraffe, 46), 'giraffe2': (giraffe, -40),
     'olivenbaum': (baum, 0), 'zypresse': (zypresse, 0), 'felsen': (felsen, 0), 'laterne': (laterne, 0), 'holzstapel': (holzstapel, -26)}

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        f, d = M[n]
        r = 1.9 if n in ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis') else 1.2
        o = f()
        o.setzen(0, 0, 0, d)
        if n == 'zweig':  # schräg: füllt das Symbol besser
            o.leer.rotation_euler = (0, math.radians(-38), 0)
        licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 330 * r * r, '#ffe3b8', 1.6 * r)  # klare Abendsonne
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#8fa4ff', 4 * r)     # blaue Schattenseite
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 330 * r * r, '#ffc070', 1.5 * r)    # Lichtkante
        rahmen(0 if n == 'zweig' else 32 if n == 'teich' else 22)
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -3 if n == 'zweig' else -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        rendern(os.path.join(ziel, n + '.png'))
