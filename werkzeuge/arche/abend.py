# Arche Noah, erwachsener Look: Abend nach der Flut, altes Holz, Laternen, Spiegelung im Wasser.
# Aufruf: python abend.py <ziel.png> <breite> <proben>
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arche_modelle import *  # noqa
from arche_modelle import K, _netz, _weich
from mathutils import Matrix, Euler, noise

ziel, B, proben = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
Z = {}


def knoten(name, bau):
    if name not in Z:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        bau(m.node_tree, m.node_tree.nodes['Principled BSDF'])
        Z[name] = m
    return Z[name]


def rampe(t, quelle, stufen):
    r = t.nodes.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stufen):
        e.new(.5)
    for q, (p, c) in zip(e, stufen):
        q.position, q.color = p, lin(c)
    t.links.new(quelle, r.inputs[0])
    return r.outputs[0]


def rausch(t, skala, streck=(1, 1, 1), detail=6):
    c, m, n = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeMapping'), t.nodes.new('ShaderNodeTexNoise')
    m.inputs['Scale'].default_value = streck
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = skala, detail
    t.links.new(c.outputs['Object'], m.inputs[0])
    t.links.new(m.outputs[0], n.inputs['Vector'])
    return n.outputs[0]


def relief(t, p, quelle, kraft, weit=.02):
    b = t.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = kraft, weit
    t.links.new(quelle, b.inputs['Height'])
    t.links.new(b.outputs[0], p.inputs['Normal'])


def holz(d, h, achse='x', rau=.72):
    def bau(t, p):
        q = rausch(t, 3.0, {'x': (.55, 9, 9), 'z': (9, 9, .55), 'y': (9, .55, 9)}[achse], 9)
        t.links.new(rampe(t, q, [(.30, d), (.72, h)]), p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = rau
        relief(t, p, q, .55)
    return knoten(f'holz{d}{h}{achse}', bau)


def fleckig(name, d, h, skala, rau=.9, kraft=.4, weit=.03):
    def bau(t, p):
        q = rausch(t, skala)
        t.links.new(rampe(t, q, [(.32, d), (.68, h)]), p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = rau
        relief(t, p, q, kraft, weit)
    return knoten(name, bau)


def giraffenfell():
    def bau(t, p):
        c, v = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeTexVoronoi')
        v.feature = 'DISTANCE_TO_EDGE'
        v.inputs['Scale'].default_value = 5.2
        t.links.new(c.outputs['Object'], v.inputs['Vector'])
        t.links.new(rampe(t, v.outputs[0], [(.045, '#d9b98a'), (.085, '#7d4a26')]), p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = .85
    return knoten('giraffe', bau)


def glut(farbe='#ffb14e', s=7):
    return mat(farbe, .4, leucht=s)


def kisten(liste):
    """Viele Quader als ein Netz: (Mitte, Größe, Drehung als Euler oder Matrix)."""
    v, f = [], []
    for p, g, d in liste:
        m = d if isinstance(d, Matrix) else Euler(d).to_matrix()
        n = len(v)
        for a in (-.5, .5):
            for b in (-.5, .5):
                for c in (-.5, .5):
                    v.append(Vector(p) + m @ Vector((a * g[0], b * g[1], c * g[2])))
        f += [tuple(n + i for i in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    ob = _netz('kisten', v, f)
    b = ob.modifiers.new('f', 'BEVEL')
    b.width, b.segments = .006, 1
    return ob


def dazu(g, ob, m, glatt=False):
    return g.dazu(ob, m, 0, glatt=glatt)


# ---------------------------------------------------------------- Schiff
PL = [holz('#3a2417', '#7a5233'), holz('#33201a', '#6c4a33'), holz('#412a1a', '#865c3a'), holz('#3b2b22', '#776050')]
BALKEN, PFOSTEN = holz('#24160f', '#4d3322'), holz('#24160f', '#4d3322', 'z')
SCH = [holz(a, b, 'y') for a, b in (('#2f2a2a', '#5b514c'), ('#29262a', '#4d4747'), ('#3a302b', '#6b5a4e'), ('#33302a', '#575a45'))]


def wand(w, v, raus=1.0):
    lang, breit = 2.35 + 1.0 * v ** .8, .55 + .62 * v ** .5
    s, c = math.sin(w), math.cos(w)
    x = math.copysign(abs(s) ** .92, s) * lang * raus
    y = math.copysign(abs(c) ** .74, c) * breit * raus
    return Vector((x, y, .04 + 1.62 * v + .80 * abs(x / 3.35) ** 2.5 * v))


def laterne_an(g, p, s=1.0, watt=9):
    x, y, z = p
    dazu(g, kisten([((x, y, z + .10 * s), (.10 * s, .10 * s, .018 * s), (0, 0, 0)), ((x, y, z - .10 * s), (.10 * s, .10 * s, .018 * s), (0, 0, 0))]
                   + [((x + a * .042 * s, y + b * .042 * s, z), (.010 * s, .010 * s, .2 * s), (0, 0, 0)) for a in (-1, 1) for b in (-1, 1)]), mat('#1d1512', .5, .6))
    dazu(g, kugel((x, y, z - .01), (.028 * s, .028 * s, .055 * s), 12), glut('#ff9a2e', 9), True)
    l = licht('POINT', (x, y - .10 * s, z), (x, y, 0), watt, '#ff9a3c', .05)
    l.parent = g.leer


def lichtfenster(g, x, y, z, b, h):
    dazu(g, platte(bogen(x, z - .02, b + .07, h + .055), y - .02, .05, 0), BALKEN)
    dazu(g, platte(bogen(x, z, b, h), y - .026, .03, 0), glut('#ff8a1f', 1.7))
    dazu(g, kisten([((x, y - .03, z + h / 2), (.014, .02, h), (0, 0, 0)), ((x, y - .03, z + h * .36), (b, .02, .014), (0, 0, 0)), ((x, y - .03, z + h * .66), (b, .02, .014), (0, 0, 0))]), BALKEN)


def schindeln(g, first, trauf, lagen, breit=.13, saat=1, luecke=None):
    """first/trauf: je (links, rechts) als Punkte; einzelne, leicht krumme Schindeln."""
    q = random.Random(saat)
    a, b = Vector(first[0]), Vector(first[1])
    c, d = Vector(trauf[0]), Vector(trauf[1])
    ex, ab = (b - a).normalized(), ((c - a) - (c - a).project(b - a)).normalized()
    nn = ex.cross(ab)
    if nn.z < 0:
        nn = -nn
    m = Matrix((ex, ab, nn)).transposed()
    if m.determinant() < 0:
        m = Matrix((-ex, ab, nn)).transposed()
    stapel = [[] for _ in SCH]
    for i in range(lagen):
        t = (i + .5) / lagen
        l, r = a.lerp(c, t), b.lerp(d, t)
        L = (r - l).length
        n = max(1, round(L / breit))
        tief = (c - a).dot(ab) / lagen
        for k in range(n + (i % 2)):
            s = (k + (.5 if i % 2 == 0 else 0)) * L / n
            p = l + ex * min(max(s, 0), L) + nn * (.012 + q.uniform(0, .012)) + ab * q.uniform(-.015, .02)
            if luecke and luecke(p):
                continue
            stapel[q.choice((0, 0, 1, 1, 2, 3))].append((p, (L / n * .95, tief * 1.45, .022), m @ Euler((q.uniform(-.02, .02) - .06, q.uniform(-.03, .03), q.uniform(-.03, .03))).to_matrix()))
    for s, mm in zip(stapel, SCH):
        if s:
            dazu(g, kisten(s), mm)


def schiff():
    g = Gruppe('schiff')
    n = 13
    q = random.Random(2)
    for i in range(n):
        def f(u, v, i=i):
            p = wand(2 * math.pi * u, (i + v * 1.10) / n, 1 + .011 * (1 - v))
            return p
        dazu(g, flaeche(f, 170, 2, .06), PL[(i * 7) % 4], True)
    for v0, d in ((.50, .050), (.80, .055), (1.0, .062)):  # Barkhölzer und Reling
        dazu(g, rohr([wand(2 * math.pi * j / 80, v0, 1.012) for j in range(81)], [d] * 81, 3), BALKEN, True)
    for w in [math.pi + d for d in (-1.2, -.95, -.7, -.45, .45, .7, .95, 1.2)]:  # Spanten außen
        dazu(g, rohr([wand(w, t / 6, 1.02) for t in range(7)], [.036] * 7, 3), PFOSTEN, True)
    naegel = [wand(math.pi + q.uniform(-1.35, 1.35), (i + .55) / n, 1.018) for i in range(n) for _ in range(16)]
    for p in naegel:
        dazu(g, kugel(p, .010, 6), mat('#120c0a', .6, .5))
    for s in (-1, 1):
        pts = [wand(s * math.pi / 2, t, 1.015) for t in (0, .3, .6, 1)]
        e = pts[-1]
        pts += [e + Vector((s * .16, 0, .34)), e + Vector((s * .17, 0, .62 if s < 0 else .40))]
        dazu(g, rohr(pts, [.085, .085, .08, .08, .065, .045][:len(pts)], 4), BALKEN, True)
    v = [wand(2 * math.pi * j / 90, .88, .97) for j in range(90)]
    dazu(g, _netz('deck', [(p.x, p.y, 1.46) for p in v], [tuple(range(90))]), PL[2])
    # Langhaus: senkrechte Bohlen, zwei Fensterreihen
    b, y0, y1, zu, zo = 1.95, -.66, .70, 1.40, 2.42
    boh = [[] for _ in range(3)]
    HP = [holz('#4a3423', '#8f6d4b', 'z'), holz('#402c20', '#7c5d43', 'z'), holz('#4b3a2d', '#8d7660', 'z')]
    k = round(2 * b / .125)
    for i in range(k):
        boh[q.randrange(3)].append(((-b + (i + .5) * 2 * b / k, y0, (zu + zo) / 2), (.120, .05 + q.uniform(0, .015), zo - zu), (0, 0, 0)))
    for i in range(11):
        for s in (-1, 1):
            y = y0 + (i + .5) * (y1 - y0) / 11
            boh[q.randrange(3)].append(((s * b, y, (zu + zo) / 2 + .32 * (1 - abs(y) / .7)), (.05, .118, zo - zu + .64 * (1 - abs(y) / .7)), (0, 0, 0)))
    for l, m in zip(boh, HP):
        dazu(g, kisten(l), m)
    dazu(g, kisten([((x, y0 - .03, 1.92), (.085, .085, 1.04), (0, 0, 0)) for x in (-b, -1.3, -.62, .62, 1.3, b)]), PFOSTEN)
    dazu(g, kisten([((0, y0 - .035, 2.40), (2 * b + .1, .08, .08), (0, 0, 0))]), BALKEN)
    for x in (-1.62, -.96, .96, 1.62):
        lichtfenster(g, x, y0 - .03, 1.83, .20, .36)
    first = 3.18
    schindeln(g, ((-b - .22, .02, first), (b + .22, .02, first)), ((-b - .22, y0 - .26, 2.30), (b + .22, y0 - .26, 2.30)), 11, .125, 1)
    schindeln(g, ((-b - .22, .02, first), (b + .22, .02, first)), ((-b - .22, y1 + .26, 2.30), (b + .22, y1 + .26, 2.30)), 6, .16, 2)
    dazu(g, rohr([(-b - .26, .02, first + .02), (0, .02, first), (b + .26, .02, first + .03)], [.045] * 3, 3), BALKEN, True)
    # Kapellen-Vorbau
    y = -.98
    vb = [[] for _ in range(3)]
    for i in range(9):
        x = -.50 + (i + .5) * 1.0 / 9
        h = 2.52 + (.5 - abs(x)) * 1.62 - 1.40
        vb[q.randrange(3)].append(((x, y + .2, 1.40 + h / 2), (.108, .5, h), (0, 0, 0)))
    for l, m in zip(vb, HP):
        dazu(g, kisten(l), m)
    dazu(g, kisten([((s * .51, y - .03, 1.98), (.085, .10, 1.16), (0, 0, 0)) for s in (-1, 1)]), PFOSTEN)
    for s in (-1, 1):
        schindeln(g, ((0, y - .16, 3.44), (0, .1, 3.44)), ((s * .74, y - .16, 2.34), (s * .74, .1, 2.34)), 11, .13, 5 + s)
        dazu(g, rohr([(0, y - .18, 3.43), (s * .75, y - .18, 2.31)], [.04, .035], 3), BALKEN, True)
    lichtfenster(g, 0, y - .06, 1.72, .34, .74)
    c = (0, y - .085, 2.78)
    dazu(g, ring(c, .155, .022, (math.pi / 2, 0, 0)), BALKEN, True)
    dazu(g, platte([(.15 * math.cos(a * math.pi / 14), 2.78 + .15 * math.sin(a * math.pi / 14)) for a in range(28)], y - .08, .03, 0), glut('#ff9026', 1.7))
    dazu(g, kisten([((0, y - .092, 2.78), (.30, .015, .013), (0, a, 0)) for a in (0, math.pi / 3, -math.pi / 3)]), BALKEN)
    # Turm mit spitzem Helm
    t = .02
    tb = [((s * (.29 if ax else 0) + (0 if ax else (i - 2) * .125), t + (s * .29 if not ax else (i - 2) * .125), 3.42), (.05 if ax else .118, .118 if ax else .05, .72), (0, 0, 0)) for s in (-1, 1) for ax in (0, 1) for i in range(5)]
    dazu(g, kisten(tb), HP[1])
    dazu(g, kisten([((0, t, 3.80), (.70, .70, .06), (0, 0, 0)), ((0, t, 4.30), (.72, .72, .06), (0, 0, 0))]), BALKEN)
    dazu(g, kisten([((a * .27, t + c2 * .27, 4.05), (.07, .07, .48), (0, 0, 0)) for a in (-1, 1) for c2 in (-1, 1)]), PFOSTEN)
    dazu(g, drehkoerper([(.15, 0), (.14, .03), (.10, .10), (.085, .19), (.045, .24), (.01, .25)], p=(0, t, 3.93)), mat('#8a6128', .35, .9), True)
    l = licht('POINT', (0, t - .1, 4.22), (0, 0, 0), 9, '#ff9a3c', .05)
    l.parent = g.leer
    e = .42
    for s in (0, 1, 2, 3):
        r = Matrix.Rotation(s * math.pi / 2, 3, 'Z')
        P = lambda x, yy, z: r @ Vector((x, yy, 0)) + Vector((0, t, z))
        schindeln(g, (P(-.012, -.012, 5.52), P(.012, -.012, 5.52)), (P(-e, -e, 4.30), P(e, -e, 4.30)), 13, .115, 20 + s)
    au = mat('#b98a3e', .3, .95)
    dazu(g, kisten([((0, t, 5.76), (.035, .035, .52), (0, 0, 0)), ((0, t, 5.84), (.26, .035, .035), (0, 0, 0))]), au)
    # Tor mit Rampe ins Gras
    dazu(g, platte(bogen(0, .14, .86, 1.10), -1.17, .22, 0), BALKEN)
    dazu(g, platte(bogen(0, .14, .70, 1.0), -1.185, .04, 0), holz('#3a2010', '#8a5426', 'z'))
    l = licht('POINT', (0, -1.50, .98), (0, 0, 0), 15, '#ff8a30', .10)
    l.parent = g.leer
    dazu(g, kisten([((q.uniform(-.02, .02), -1.27 - i * .118, .235 - .033 * i), (.86 + q.uniform(-.03, .03), .108, .045), (.27, 0, q.uniform(-.015, .015))) for i in range(11)]), PL[2])
    laterne_an(g, (0, -1.30, .98), 1.3, 3)
    for x, z in ((-.62, 1.02), (.62, 1.02), (-1.75, 1.35), (1.75, 1.35), (-2.65, 1.62), (2.65, 1.62)):
        w = [wand(math.pi - s2 * .01 * k2, .80, 1.05) for s2 in (1 if x > 0 else -1,) for k2 in range(150)]
        p = min(w, key=lambda a: abs(a.x - x))
        laterne_an(g, (p.x, p.y - .07, p.z - .20), 1.25, 11)
    # Taue vom Turm
    for s in (-1, 1):
        e = Vector((s * 3.38, 0, 2.95 if s < 0 else 2.75))
        a = Vector((s * .3, t, 4.28))
        dazu(g, rohr([a.lerp(e, k3 / 10) - Vector((0, 0, .5 * (k3 / 10) * (1 - k3 / 10))) for k3 in range(11)], [.011] * 11, 2), mat('#6b5a45', .9), True)
    return g


# ---------------------------------------------------------------- Tiere, Noah
def elefant_echt(kuh):
    g = elefant('e', kuh)
    haut = fleckig('haut', '#6a625d', '#857c76', 9, .92, .5, .02)
    for i, o in enumerate(g.teile):
        for m in [m for m in o.modifiers if m.name == 'kontur']:
            o.modifiers.remove(m)
    alt = {id(mat('#b3a8a2', .85)), id(mat('#a19c9c', .85)), id(mat('#c4a698', .9)), id(mat('#b69b92', .9))}
    for o in g.teile:
        if id(o.data.materials[0]) in alt or o.data.materials[0] in (mat('#b3a8a2', .85), mat('#a19c9c', .85), mat('#c4a698', .9), mat('#b69b92', .9)):
            o.data.materials[0] = haut
        elif o.data.materials[0] == mat('#ffffff', .2, leucht=1):
            o.hide_render = True
    return g


def giraffe_echt(kopf=0.0):
    g = Gruppe('giraffe')
    f = giraffenfell()
    t = [kugel((0, .10, 1.62), (.27, .52, .33)), kugel((0, -.18, 1.75), (.25, .30, .32))]
    for a in (-.15, .15):
        for y in (-.24, .46):
            t.append(rohr([(a, y, .04), (a, y + .02, .62), (a * .95, y - .02, 1.05), (a * .8, y * .85, 1.55)], [.058, .050, .072, .15]))
    kx = Vector((kopf, -1.02, 3.42))
    t += [rohr([(0, -.26, 1.80), (kopf * .2, -.52, 2.45), (kopf * .7, -.78, 3.05), kx + Vector((0, .08, 0))], [.25, .155, .115, .10]),
          rohr([kx + Vector((0, .06, .03)), kx + Vector((0, -.18, -.06)), kx + Vector((0, -.38, -.17))], [.115, .098, .066])]
    dazu(g, verschmelzen(t, .026, 8), f, True)
    dunkel = mat('#3a261a', .8)
    for q in (-1, 1):
        dazu(g, kugel(kx + Vector((q * .17, .10, .07)), (.10, .02, .04), 16, (0, math.radians(-q * 15), 0)), f, True)
        dazu(g, rohr([kx + Vector((q * .045, .05, .10)), kx + Vector((q * .05, .09, .24))], [.022, .024], 4), dunkel, True)
        dazu(g, kugel(kx + Vector((q * .098, -.08, .02)), .022, 12), mat('#0f0a08', .1), True)
    dazu(g, rohr([(0, -.10, 2.08), (kopf * .2, -.36, 2.55), (kopf * .7, -.64, 3.10), kx + Vector((0, .17, .05))], [.03] * 4, 4), mat('#5a3520', .95), True)
    dazu(g, rohr([(0, .60, 1.72), (.04, .72, 1.35), (.05, .70, 1.0)], [.03, .016, .035], 4), dunkel, True)
    return g


def noah():
    g = Gruppe('noah')
    dazu(g, drehkoerper([(.30, 0), (.27, .3), (.21, .8), (.23, 1.1), (.10, 1.27)], 8, .09), fleckig('robe', '#4a3526', '#7a5b40', 7), True)
    dazu(g, drehkoerper([(.27, .45), (.255, .8), (.255, 1.1), (.12, 1.30)], 7, .08), fleckig('mantel', '#2c3a44', '#4a5c66', 6), True)
    dazu(g, kugel((0, 0, 1.43), (.125, .135, .155), 24), mat('#9a6a48', .7), True)
    dazu(g, kugel((0, .035, 1.47), (.145, .145, .15), 24), mat('#b9b2a6', .95), True)
    dazu(g, kugel((0, -.10, 1.32), (.09, .06, .12), 20), mat('#cfc8ba', .95), True)
    dazu(g, rohr([(.36, -.12, 0), (.35, -.1, .9), (.37, -.1, 1.72)], [.018, .02, .022], 4), PFOSTEN, True)
    dazu(g, rohr([(.21, 0, 1.13), (.32, -.06, .98), (.35, -.10, 1.08)], [.07, .06, .045]), fleckig('mantel', '#2c3a44', '#4a5c66', 6), True)
    laterne_an(g, (-.30, -.16, .72), 1.4, 7)
    dazu(g, rohr([(-.21, 0, 1.13), (-.29, -.08, .92), (-.30, -.15, .88)], [.07, .06, .04]), fleckig('mantel', '#2c3a44', '#4a5c66', 6), True)
    return g


# ---------------------------------------------------------------- Landschaft
def hoehe(x, y):
    ufer = -3.15 + .55 * math.sin(x * .55 + .6) + .25 * math.sin(x * 1.5)
    h = .42 * _weich(ufer - .5, ufer + 1.6, y) - .20
    h += .05 * noise.noise((x * .7, y * .7, 0)) + .8 * _weich(3, 16, y) * (1 + .6 * noise.noise((x * .15, y * .15, 3)))
    return h


def landschaft():
    g = Gruppe('land')
    nx, ny = 180, 180
    v = [(-16 + 32 * i / nx, -8 + 30 * (j / ny) ** 1.4, 0) for i in range(nx + 1) for j in range(ny + 1)]
    v = [(x, y, hoehe(x, y)) for x, y, _ in v]
    f = [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)]
    dazu(g, _netz('boden', v, f), fleckig('erde', '#2b2a18', '#56592c', 1.6, .95, .5, .06), True)
    q = random.Random(7)  # Gras: einzelne Halme
    for k, (a, b) in enumerate((('#2f3d1a', '#5d7030'), ('#4a4d20', '#8a8240'))):
        v, f = [], []
        for _ in range(42000):
            y = -4.2 + 13 * q.random() ** 1.7
            x = q.uniform(-1, 1) * (4.2 + .33 * (y + 5))
            h = hoehe(x, y)
            if h < .03 or (abs(x) < 3.0 and -1.0 < y < 1.0) or (abs(x) < .5 and -2.7 < y < -1) or noise.noise((x * 1.1, y * 1.1, 9 + k)) < -.12:
                continue
            l, w, n = q.uniform(.05, .15), q.uniform(0, 6.28), len(v)
            dx, dy = math.cos(w) * .007, math.sin(w) * .007
            kx, ky = q.uniform(-.05, .05), q.uniform(-.04, .04)
            v += [(x - dx, y - dy, h - .01), (x + dx, y + dy, h - .01), (x + kx, y + ky, h + l)]
            f.append((n, n + 1, n + 2))
        dazu(g, _netz('gras', v, f), fleckig(f'gras{k}', a, b, 2.5, .8, 0))
    stein = fleckig('stein', '#2f2d2e', '#6a645e', 4, .85, .7, .05)
    for i in range(34):
        x = q.uniform(-5, 5)
        y = -3.15 + .55 * math.sin(x * .55 + .6) + .25 * math.sin(x * 1.5) + q.uniform(-.1, .7)
        r = q.uniform(.05, .22) * (1.3 if abs(x) > 2 else .7)
        ob = kugel((x, y, hoehe(x, y) + r * .15), (r * q.uniform(1, 1.5), r, r * .7), 20)
        for w in ob.data.vertices:
            w.co *= 1 + .5 * noise.noise(w.co * (2.2 / r) + Vector((i, 0, 0)))
        dazu(g, ob, stein, True)

    def berg(name, farbe, dunst, z1):
        def bau(t, p):
            geo, sep, mr = t.nodes.new('ShaderNodeNewGeometry'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeMapRange')
            t.links.new(geo.outputs['Position'], sep.inputs[0])
            t.links.new(sep.outputs[2], mr.inputs[0])
            mr.inputs[1].default_value, mr.inputs[2].default_value = 0, z1
            c = rampe(t, mr.outputs[0], [(0, dunst), (.85, farbe)])
            p.inputs['Base Color'].default_value = (.02, .02, .03, 1)
            p.inputs['Roughness'].default_value = 1
            t.links.new(c, p.inputs['Emission Color'])
            p.inputs['Emission Strength'].default_value = .85
        return knoten(name, bau)
    for y, h, saat, a, d in ((26, 5.0, 1, '#3d4257', '#a97a62'), (42, 11.0, 5, '#5d5a74', '#c98f6c')):
        n = 260
        v, f = [], []
        for i in range(n + 1):
            x = -40 + 80 * i / n
            z = h * (.52 + .62 * noise.fractal((x * .07, saat, 0), 1.0, 2.1, 6)) + (5.5 * math.exp(-((x + 4) / 9) ** 2) if saat == 5 else 0)
            v += [(x, y, -1), (x, y + 1, max(.3, z))]
            if i:
                f.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
        dazu(g, _netz('berg', v, f), berg(f'berg{saat}', a, d, h))

    def wasser(t, p):
        p.inputs['Base Color'].default_value = lin('#0d1b24')
        p.inputs['Roughness'].default_value = .045
        relief(t, p, rausch(t, 2.2, (.8, 3.2, 1), 4), .10, .05)
    dazu(g, _netz('wasser', [(-40, -20, 0), (40, -20, 0), (40, 6, 0), (-40, 6, 0)], [(0, 1, 2, 3)]), knoten('wasser', wasser))


def himmel():
    w = bpy.data.worlds.new('himmel')
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    hg = t.nodes['Background']
    c, sep = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(c.outputs['Generated'], sep.inputs[0])
    m, n = t.nodes.new('ShaderNodeMapping'), t.nodes.new('ShaderNodeTexNoise')  # Wolkenbänder verschieben den Verlauf
    m.inputs['Scale'].default_value = (1.6, 1.6, 8)
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 2.3, 8
    t.links.new(c.outputs['Generated'], m.inputs[0])
    t.links.new(m.outputs[0], n.inputs['Vector'])
    a = t.nodes.new('ShaderNodeMath')
    a.operation = 'MULTIPLY_ADD'
    a.inputs[1].default_value, a.inputs[2].default_value = .20, -.10
    t.links.new(n.outputs[0], a.inputs[0])
    b = t.nodes.new('ShaderNodeMath')
    t.links.new(sep.outputs[2], b.inputs[0])
    t.links.new(a.outputs[0], b.inputs[1])
    t.links.new(rampe(t, b.outputs[0], [(0, '#f2a45e'), (.10, '#e08a5c'), (.20, '#a86a72'), (.33, '#57557a'), (.55, '#26345a')]), hg.inputs[0])
    hg.inputs[1].default_value = .62


leeren()
Z.clear()
K._mat.clear()
PL = [holz('#3a2417', '#7a5233'), holz('#33201a', '#6c4a33'), holz('#412a1a', '#865c3a'), holz('#3b2b22', '#776050')]
BALKEN, PFOSTEN = holz('#24160f', '#4d3322'), holz('#24160f', '#4d3322', 'z')
SCH = [holz(a, b, 'y') for a, b in (('#2f2a2a', '#5b514c'), ('#29262a', '#4d4747'), ('#3a302b', '#6b5a4e'), ('#33302a', '#575a45'))]
einstellen(B, B * 5 // 4, proben)
s = bpy.context.scene
s.render.film_transparent = False
s.view_settings.view_transform = 'AgX'
s.view_settings.look = 'AgX - Medium High Contrast'
s.view_settings.exposure = .75
himmel()
licht('AREA', (-9, -7, 5), (0, 0, 1.8), 900, '#ffb37a', 3)      # letzte Sonne von links
licht('AREA', (8, -10, 9), (0, 0, 1.5), 420, '#7f95d8', 6)       # kühler Himmel
licht('AREA', (3, 8, 7), (0, 0, 2.5), 500, '#ff9d66', 3)         # Kante gegen den Abendhimmel
kamera((0, -16.5, 2.6), (0, 0, 2.15), 62)
landschaft()
schiff().setzen(0, .2, .10, 9)
def hin(g, x, y, d, gr):
    g.setzen(x, y, hoehe(x, y), d, gr)
hin(elefant_echt(False), -1.75, -2.0, 48, .46)
hin(elefant_echt(True), -2.75, -1.75, 40, .39)
hin(giraffe_echt(.05), 2.15, -1.75, -50, .47)
hin(giraffe_echt(-.1), 2.85, -1.45, -28, .42)
hin(noah(), .72, -2.35, -25, .40)
rendern(ziel)
