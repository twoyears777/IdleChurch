# Modelle für das 48-h-Event „Arche Noah“ (1.25.0), Look „Abend nach der Flut“: altes Holz, Laternen, ruhige Farben, echte Tiere.
# Alles per Skript in Blender (bpy), keine fremden Vorlagen. Körperformen und Licht-Helfer aus werkzeuge/heiligenacht/.
# Bilder rechnet bilder.py, Spielbilder schneidet export.py zu.
import math
import os
import random
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'heiligenacht'))
from buehne import *  # noqa: bpy zuerst laden, bringt auch Vector mit
import modelle as K
from modelle import mat, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, _weich, _wolle  # noqa
from mathutils import Matrix, Euler, noise

KONTUR = K.KONTUR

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


GLUT = 1.0  # Karte: gedämpft, sonst werden Fenster und Flammen weiß


def glut(farbe='#ffb14e', s=7):
    return mat(farbe, .4, leucht=s * GLUT)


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
PL, HP, SCH, BALKEN, PFOSTEN = [], [], [], None, None  # Hölzer, legt anfang() an


def platte(punkte, y, dick, fase=.015):
    """Vieleck in der XZ-Ebene (Vorderseite −Y), nach hinten dick."""
    n = len(punkte)
    v = [(x, y, z) for x, z in punkte] + [(x, y + dick, z) for x, z in punkte]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    f += [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)]
    ob = _netz('platte', v, f)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.select_set(False)
    if fase:
        b = ob.modifiers.new('fase', 'BEVEL')
        b.width, b.segments, b.limit_method = fase, 2, 'ANGLE'
    return ob


def bogen(x, z, b, h):
    """Umriss Rundbogen: Mitte unten (x, z), Breite b, Höhe h."""
    r = b / 2
    return [(x - r, z), (x + r, z)] + [(x + r * math.cos(math.pi * i / 16), z + h - r + r * math.sin(math.pi * i / 16)) for i in range(17)]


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
    dazu(g, platte(bogen(x, z, b, h), y - .026, .03, 0), glut('#ffa51f', 1.9))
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
    dazu(g, platte([(.15 * math.cos(a * math.pi / 14), 2.78 + .15 * math.sin(a * math.pi / 14)) for a in range(28)], y - .08, .03, 0), glut('#ffa51f', 1.9))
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
def elefant(name='elefant', kuh=False):
    """Elefant in natürlichen Farben und Proportionen, schaut nach vorne (−Y); kuh = zierlicher, kurze Stoßzähne."""
    g = Gruppe(name)
    f = mat('#b3a8a2' if kuh else '#a19c9c', .85)
    dkl, innen = mat('#857a76' if kuh else '#757071', .9), mat('#c4a698' if kuh else '#b69b92', .9)
    teile = [kugel((0, .42, 1.04), (.50, .78, .54)), kugel((0, .02, 1.12), (.42, .50, .47)),
             kugel((0, -.52, 1.36), (.31, .34, .37)), kugel((0, -.50, 1.60), (.23, .24, .20))]
    for a in (-.27, .27):
        for b in (-.06, .88):
            teile.append(rohr([(a, b, .05), (a, b, .35), (a * .9, b * .95, .85)], [.165, .15, .20]))
    teile.append(rohr([(0, -.70, 1.36), (0, -.90, 1.10), (0, -.97, .78), (.01, -.99, .48), (.04, -1.09, .27), (.07, -1.24, .29)],
                      [.205, .165, .128, .105, .09, .078]))
    g.dazu(verschmelzen(teile, .024, 10), f)
    for k, (y, z, b) in enumerate(((-.985, 1.10, .11), (-1.055, .98, .105), (-1.09, .86, .10), (-1.10, .74, .09), (-1.095, .62, .082))):  # Rüsselfalten
        g.dazu(rohr([(-b, y + .055, z + .015), (0, y, z), (b, y + .055, z + .015)], [.004, .008, .004], 4), dkl, 0)
    for a in (-.27, .27):
        for i in (-1, 0, 1):  # Zehennägel, halb im Fuß
            g.dazu(kugel((a + i * .085, -.205 + .022 * abs(i), .06), (.036, .022, .036), 16), mat('#d9cfc2', .7), 0)
    for q in (-1, 1):
        for teil in ('ohr', 'innen'):
            ob = kugel((0, 0, 0), 1, 48)
            for v in ob.data.vertices:
                x, y, z = v.co
                breit = .30 * (1 + .30 * z - .12 * z * z)
                if teil == 'innen':
                    x, z = x * .74, z * .78
                X = .27 + x * breit + .025 * math.sin(5 * z + 1) * max(0, x)
                Z = z * .43 - .10 * max(0, -z) * (1 - x)
                Y = y * (.045 if teil == 'ohr' else .012) + .20 * X * X - (.043 if teil == 'innen' else 0)
                v.co = (q * X, Y, Z)
            if q < 0:
                ob.data.flip_normals()
            ob.location = (q * .20, -.40, 1.36)
            ob.rotation_euler = (0, 0, math.radians(q * 26))
            g.dazu(ob, f if teil == 'ohr' else innen, KONTUR if teil == 'ohr' else 0)
        g.dazu(kugel((q * .205, -.785, 1.44), (.036, .026, .042), 20, (0, 0, math.radians(q * 34))), mat('#24140d', .15), 0)
        g.dazu(kugel((q * .205 - .006, -.810, 1.458), .011, 10), mat('#ffffff', .2, leucht=1), 0)
        l = .55 if kuh else 1
        g.dazu(rohr([(q * .155, -.74, 1.18), (q * .195, -.88, 1.18 - .19 * l), (q * .20, -.88 - .22 * l, 1.18 - .27 * l)], [.045, .038, .008]), mat('#f6ead2', .45), .012)
    g.dazu(rohr([(0, 1.17, 1.15), (.05, 1.27, .90), (.06, 1.27, .62)], [.035, .024, .02]), f, .012)
    g.dazu(kugel((.06, 1.27, .56), (.035, .03, .075), 16), mat('#4a4448', .9), .010)
    return g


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
    _augen(g, (-.128, 1.455), .045, .013)
    dazu(g, kugel((0, -.142, 1.42), (.022, .026, .032), 12), mat('#9a6a48', .7), True)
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


def anfang(b, h, proben, sprite=True):
    """Leere Bühne mit Abendlicht. sprite = durchsichtiger Hintergrund und helleres Licht für die Karte."""
    global PL, HP, SCH, BALKEN, PFOSTEN, GLUT
    GLUT = .42 if sprite else 1.0
    leeren()
    Z.clear()
    K._mat.clear()
    PL = [holz(*f) for f in (('#3a2417', '#7a5233'), ('#33201a', '#6c4a33'), ('#412a1a', '#865c3a'), ('#3b2b22', '#776050'))]
    HP = [holz(*f, 'z') for f in (('#4a3423', '#8f6d4b'), ('#402c20', '#7c5d43'), ('#4b3a2d', '#8d7660'))]
    SCH = [holz(*f, 'y') for f in (('#2f2a2a', '#5b514c'), ('#29262a', '#4d4747'), ('#3a302b', '#6b5a4e'), ('#33302a', '#575a45'))]
    BALKEN, PFOSTEN = holz('#24160f', '#4d3322'), holz('#24160f', '#4d3322', 'z')
    einstellen(b, h, proben)
    s = bpy.context.scene
    s.render.film_transparent = sprite
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.view_settings.exposure = 1.25 if sprite else .75
    himmel()


def szene(b, h, proben, pfad, kam):
    """Stimmungsbild (Banner, Knopf): die ganze Arche am Wasser."""
    anfang(b, h, proben, False)
    licht('AREA', (-9, -7, 5), (0, 0, 1.8), 900, '#ffb37a', 3)      # letzte Sonne von links
    licht('AREA', (8, -10, 9), (0, 0, 1.5), 420, '#7f95d8', 6)       # kühler Himmel
    licht('AREA', (3, 8, 7), (0, 0, 2.5), 500, '#ff9d66', 3)         # Kante gegen den Abendhimmel
    kamera(*kam)
    landschaft()
    schiff().setzen(0, .2, .10, 9)

    def hin(g, x, y, d, gr):
        g.setzen(x, y, hoehe(x, y), d, gr)
    hin(elefant_echt(False), -1.75, -2.0, 48, .46)
    hin(elefant_echt(True), -2.75, -1.75, 40, .39)
    hin(giraffe_echt(.05), 2.15, -1.75, -50, .47)
    hin(giraffe_echt(-.1), 2.85, -1.45, -28, .42)
    hin(noah(), .72, -2.05, -25, .40)
    rendern(pfad)


# ---------------------------------------------------------------- Bausteine für die Karte
def wandstueck(g, a, b, z0, z1, saat=0, dick=.05, breit=.125, oben=None):
    """Senkrechte Bohlen von a nach b (x, y); oben(t) = zusätzliche Höhe (Giebel)."""
    q = random.Random(saat)
    a, b = Vector((*a, 0)), Vector((*b, 0))
    n = max(1, round((b - a).length / breit))
    w = math.atan2(b.y - a.y, b.x - a.x)
    teile = [[] for _ in HP]
    for i in range(n):
        p = a.lerp(b, (i + .5) / n)
        h = z1 - z0 + (oben((i + .5) / n) if oben else 0)
        teile[q.randrange(3)].append(((p.x, p.y, z0 + h / 2), ((b - a).length / n * .96, dick + q.uniform(0, .015), h), (0, 0, w)))
    for t, m in zip(teile, HP):
        if t:
            dazu(g, kisten(t), m)


def dielen(g, x0, x1, y0, y1, z, saat=0, n=10):
    q = random.Random(saat)
    t = [[] for _ in PL]
    for i in range(n):
        y = y0 + (i + .5) * (y1 - y0) / n
        t[q.randrange(4)].append((((x0 + x1) / 2 + q.uniform(-.02, .02), y, z), (x1 - x0 + q.uniform(-.05, .05), (y1 - y0) / n * .95, .05), (0, 0, 0)))
    for l, m in zip(t, PL):
        if l:
            dazu(g, kisten(l), m)


def balken(g, *liste, mm=None):
    """Runde Balken von Punkt zu Punkt: (a, b, dicke)."""
    for a, b, d in liste:
        dazu(g, rohr([a, tuple(Vector(a).lerp(Vector(b), .5)), b], [d, d * .97, d], 3), mm or BALKEN, True)


def fass(g, x, y, s=1.0, z=0):
    dazu(g, drehkoerper([(.15 * s, 0), (.185 * s, .15 * s), (.19 * s, .22 * s), (.185 * s, .29 * s), (.15 * s, .44 * s)], p=(x, y, z)), HP[0], True)
    for h, r in ((.07, .172), (.37, .172), (.17, .192), (.27, .192)):
        dazu(g, ring((x, y, z + h * s), r * s, .011 * s), mat('#2a2523', .5, .7), True)


def kiste(g, x, y, s=.3, d=0, z=0):
    dazu(g, kisten([((x, y, z + s / 2), (s * .96, s * .96, s * .96), (0, 0, d))]), HP[2])
    c, e = math.cos(d), math.sin(d)
    l = []
    for a in (-1, 1):
        for b in (-1, 1):
            u, v = a * s * .48, b * s * .48
            l.append(((x + u * c - v * e, y + u * e + v * c, z + s / 2), (s * .13, s * .13, s * 1.02), (0, 0, d)))
    dazu(g, kisten(l), BALKEN)


def heu(g, p, r, n=700, saat=0):
    """Heuhaufen aus einzelnen Halmen."""
    q = random.Random(saat)
    l = [[], []]
    for _ in range(n):
        w, h = q.uniform(0, 6.28), q.random() ** .7
        rr = math.sqrt(max(0, 1 - h * h)) * q.uniform(.8, 1.05)
        l[q.randrange(2)].append(((p[0] + r[0] * rr * math.cos(w), p[1] + r[1] * rr * math.sin(w), p[2] + r[2] * h), (q.uniform(.10, .22), .010, .010), (q.uniform(-.6, .6), q.uniform(-.6, .6), q.uniform(0, 6.28))))
    dazu(g, kugel((p[0], p[1], p[2]), (r[0] * .93, r[1] * .93, r[2] * .95), 24), mat('#7d6128', .95), True)
    for t, m in zip(l, (mat('#b9944a', .9), mat('#96742f', .9))):
        o = kisten(t)
        o.modifiers.clear()
        dazu(g, o, m)


def feuer(g, p, s=1.0, watt=30):
    x, y, z = p
    for i in range(9):
        w = i * math.pi * 2 / 9
        dazu(g, kugel((x + .23 * s * math.cos(w), y + .23 * s * math.sin(w), z + .03 * s), (.065 * s, .055 * s, .05 * s), 12), mat('#5b5550', .9), True)
    for w in (.3, 1.4, 2.5):
        c, e = math.cos(w) * .19 * s, math.sin(w) * .19 * s
        balken(g, ((x - c, y - e, z + .04 * s), (x + c, y + e, z + .12 * s), .035 * s))
    q = random.Random(3)
    for i, (f, k) in enumerate((('#ff5a14', 5), ('#ff7d1c', 6), ('#ffa62e', 7), ('#ffc552', 8))):
        for _ in range(3):
            a, b = q.uniform(-.08, .08) * s * (1 - i * .2), q.uniform(-.05, .05) * s
            h = (.42 - .075 * i) * s * q.uniform(.75, 1.1)
            dazu(g, rohr([(x + a, y + b - i * .02 * s, z + .05 * s), (x + a * 1.3, y + b - i * .02 * s, z + .05 * s + h * .4), (x + a * .5 + q.uniform(-.03, .03) * s, y + b - i * .02 * s, z + .05 * s + h)], [.05 * s, .062 * s * (1 - i * .12), .004], 5), glut(f, k * .5), 0)
    l = licht('POINT', (x, y - .1 * s, z + .35 * s), (0, 0, 0), watt, '#ff8a30', .12)
    l.parent = g.leer


def laub(g, wolken, n, gr, farben, saat=0):
    """Blätter als kleine Flächen auf Ellipsoiden: wolken = [(Mitte, Radien)]."""
    q = random.Random(saat)
    for k, f in enumerate(farben):
        v, fl = [], []
        for _ in range(n // len(farben)):
            p, r = q.choice(wolken)
            h, w = q.uniform(-1, 1), q.uniform(0, 6.28)
            rr = math.sqrt(1 - h * h)
            t = q.uniform(.72, 1.06)
            c = Vector((p[0] + r[0] * rr * math.cos(w) * t, p[1] + r[1] * rr * math.sin(w) * t, p[2] + r[2] * h * t))
            m = Euler((q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(0, 6.28))).to_matrix()
            i = len(v)
            s = gr * q.uniform(.7, 1.3)
            v += [c + m @ Vector(e) * s for e in ((-1, 0, 0), (0, -.32, .08), (1, 0, 0), (0, .32, .08))]
            fl.append((i, i + 1, i + 2, i + 3))
        dazu(g, _netz('laub', v, fl), mat(f, .7))


def grasrand(g, punkte, n=500, saat=0, hoch=(.05, .16)):
    """Grasbüschel am Fuß, damit nichts wie aufgeklebt wirkt."""
    q = random.Random(saat)
    for f in ('#4f6230', '#6f7f3c'):
        v, fl = [], []
        for _ in range(n // 2):
            x, y = q.choice(punkte)
            x, y = x + q.gauss(0, .09), y + q.gauss(0, .05)
            i, w = len(v), q.uniform(0, 6.28)
            c, e = math.cos(w) * .010, math.sin(w) * .010
            v += [(x - c, y - e, -.01), (x + c, y + e, -.01), (x + q.uniform(-.06, .06), y + q.uniform(-.04, .04), q.uniform(*hoch))]
            fl.append((i, i + 1, i + 2))
        dazu(g, _netz('gras', v, fl), mat(f, .85))


def leine(z=.8):
    return fleckig('leinen', '#a08e6e', '#cdbb98', 5, .95, .35, .02)


# ---------------------------------------------------------------- Gebäude der Karte (vorne = −Y, unten = 0)
def g_buehne():
    """Segel-Bühne: Deck mit Mast, gerafftes Segel als Dach, Harfe, Trommeln, Laute."""
    g = Gruppe('buehne')
    dielen(g, -1.75, 1.75, -.85, .85, .42, 1, 13)
    wandstueck(g, (-1.72, -.84), (1.72, -.84), 0, .40, 2, breit=.16)
    wandstueck(g, (-1.72, .8), (-1.72, -.84), 0, .40, 3, breit=.16)
    wandstueck(g, (1.72, .8), (1.72, -.84), 0, .40, 4, breit=.16)
    balken(g, ((-1.78, -.88, .43), (1.78, -.88, .43), .05))
    wandstueck(g, (-1.6, .8), (1.6, .8), .42, 1.55, 5, oben=lambda t: .35 * math.sin(math.pi * t))
    for x in (-1.6, 1.6):
        balken(g, ((x, -.72, .4), (x * .99, -.70, 2.32), .06), ((x, .74, .4), (x, .74, 2.72), .065), mm=PFOSTEN)
    balken(g, ((-1.78, -.72, 2.28), (1.78, -.72, 2.28), .05), ((-1.78, .74, 2.70), (1.78, .74, 2.70), .05), ((0, .84, .4), (0, .84, 3.55), .07))

    def segel(u, v):
        x = -1.72 + 3.44 * u
        haengt = .26 * math.sin(math.pi * (u * 3 % 1)) * math.sin(math.pi * v)
        return Vector((x, .78 - 1.72 * v, 2.76 - .44 * v - haengt * .7 - .10 * math.sin(math.pi * v) - (.16 * abs(math.sin(u * 3 * math.pi)) if v > .97 else 0)))
    dazu(g, flaeche(segel, 90, 24, .02), leine(), True)
    for i in range(5):
        laterne_an(g, (-1.3 + i * .65, -.80, 2.06 - .05 * (i % 2)), 1.25, 10)
    # Harfe
    au = holz('#6b4424', '#a87443', 'z')
    dazu(g, rohr([(-.95, .1, .47), (-1.12, .1, .95), (-1.05, .1, 1.48), (-.86, .1, 1.56), (-.66, .1, 1.36), (-.42, .1, 1.40)], [.055, .05, .045, .04, .035, .045], 5), au, True)
    dazu(g, rohr([(-.95, .1, .47), (-.70, .1, .92), (-.42, .1, 1.40)], [.06, .055, .04], 5), au, True)
    for i in range(9):
        t = (i + 1) / 10
        a, b = Vector((-.95, .1, .47)).lerp(Vector((-.42, .1, 1.40)), t), Vector((-1.06, .1, 1.46)).lerp(Vector((-.46, .1, 1.40)), t)
        dazu(g, rohr([a, b], [.005, .005], 2), mat('#e8d9b0', .4), True)
    # Trommeln, Laute, Podest
    for x, y, r, h in ((.35, -.05, .21, .40), (.78, .12, .16, .52)):
        dazu(g, drehkoerper([(r * .8, 0), (r, h * .5), (r * .95, h)], p=(x, y, .45)), HP[0], True)
        dazu(g, kugel((x, y, .45 + h), (r * .95, r * .95, .02), 24), leine(), True)
        dazu(g, ring((x, y, .45 + h * .95), r * .97, .016), mat('#3a2417', .7), True)
    dazu(g, kugel((1.22, .25, .72), (.17, .07, .23), 24, (0, -.15, 0)), au, True)
    balken(g, ((1.24, .25, .85), (1.34, .30, 1.38), .026))
    dazu(g, kugel((1.215, .185, .74), (.05, .01, .05), 16), mat('#1a0f0a', .8), True)
    dazu(g, kisten([((0, -.98 - .17 * i, .30 - .12 * i), (.95, .19, .06), (0, 0, 0)) for i in range(3)] + [((s * .44, -1.12, .14), (.06, .45, .26), (0, 0, 0)) for s in (-1, 1)]), PL[2])
    kreuz_alt(g, 0, .84, 3.48, .5)
    fass(g, -1.95, -.55, .95)
    grasrand(g, [(x * .1, -.90) for x in range(-20, 21) if abs(x) > 5] + [(-2.0, -.75), (1.9, -.7)], 900, 1)
    return g


def kreuz_alt(g, x, y, z, h):
    dazu(g, kisten([((x, y, z + h / 2), (h * .10, h * .10, h), (0, 0, 0)), ((x, y, z + h * .68), (h * .56, h * .10, h * .10), (0, 0, 0))]), mat('#b98a3e', .3, .95))


def g_lager():
    """Zimmermanns-Lager: Zelt aus Segeltuch, Schiffsrippen im Bau, Werkbank, Holzstapel, Feuer."""
    g = Gruppe('lager')
    first, y0, y1, b = 2.15, -.35, 1.15, 1.05

    def zelt(s):
        def f(u, v):
            h = first - first * v ** .92
            return Vector((-.55 + s * b * v * (1 + .10 * math.sin(math.pi * v)), y0 + (y1 - y0) * u, h - .09 * math.sin(math.pi * v) * math.sin(math.pi * u)))
        return f
    for s in (-1, 1):
        dazu(g, flaeche(zelt(s), 24, 24, .025), leine(), True)
        balken(g, ((-.55 - s * .10, y0 - .04, first + .22), (-.55 + s * b * 1.03, y0 - .04, 0), .035), mm=PFOSTEN)
    dazu(g, platte([(-1.45, .02), (.35, .02), (-.55, 2.0)], .75, .02, 0), mat('#4a3422', .95))
    for s in (-1, 1):  # zurückgeschlagene Zeltbahn
        dazu(g, flaeche(lambda u, v, s=s: Vector((-.55 + s * (.02 + (.42 + .52 * v) * (v ** .9) * (1 - .42 * u) + .50 * v * u * .9), y0 + .02 - .05 * math.sin(u * 7) * v, first * .97 * (1 - v))), 16, 20, .02), leine(), True)
    balken(g, ((-.55, y0 - .1, first + .02), (-.55, y1 + .1, first + .02), .035))
    laterne_an(g, (-.55, .10, 1.42), 1.4, 22)
    dazu(g, kugel((-.75, .35, .12), (.38, .22, .10), 20), fleckig('decke', '#4a2620', '#7a4334', 8), True)
    # Schiffsrippen
    for i in range(4):
        y = -.02 + i * .36
        dazu(g, rohr([(.40, y, 1.75), (.48, y, .92), (.78, y, .30), (1.15, y, .15), (1.52, y, .30), (1.82, y, .92), (1.90, y, 1.75)], [.05, .06, .07, .075, .07, .06, .05], 3), PL[i % 4], True)
    balken(g, ((1.15, -.22, .12), (1.15, 1.25, .12), .08))
    for s, z in ((-1, .55), (-1, .73), (-1, .91), (1, .55), (1, .73)):
        w = .34 + .26 * _weich(.2, 1, z)
        dazu(g, kisten([((1.15 + s * (w + .06), .49, z), (.04, 1.30, .17), (0, s * .22, 0))]), PL[round(z * 10) % 4])
    # Werkbank mit Hammer und Säge, Holzstapel
    dazu(g, kisten([((.62, -.78, .50), (1.0, .40, .07), (0, 0, 0))] + [((.62 + a * .42, -.78 + c * .13, .24), (.07, .07, .48), (0, a * .08, 0)) for a in (-1, 1) for c in (-1, 1)]), HP[0])
    dazu(g, kisten([((.45, -.80, .56), (.30, .03, .03), (0, 0, .5))]), PL[2])
    dazu(g, kisten([((.58, -.73, .575), (.07, .13, .07), (0, 0, .5)), ((.92, -.82, .55), (.32, .09, .012), (0, 0, -.3))]), mat('#8c8a88', .35, .9))
    for i, (x, z) in enumerate(((-1.86, .09), (-1.68, .09), (-1.50, .09), (-1.77, .245), (-1.59, .245), (-1.68, .40))):
        balken(g, ((x, -.55, z), (x, .55, z), .085), mm=PL[i % 4])
        dazu(g, kugel((x, -.56, z), (.075, .012, .075), 16), mat('#b98d5c', .8), True)
    feuer(g, (-.45, -1.02, 0), 1.15, 30)
    fass(g, 1.62, -.62, .85)
    kreuz_alt(g, -.55, y0 - .04, first + .16, .42)
    grasrand(g, [(x * .12, -.45) for x in range(-13, 15)] + [(-1.7, -.6), (1.6, -.8), (1.5, -.3)], 900, 2)
    return g


def g_logbuch():
    """Logbuch-Kajüte: Heck eines Schiffs als Haus, großes Fenster, aufgeschlagene Bibel davor."""
    g = Gruppe('logbuch')
    b, y0, y1 = 1.25, -.55, .75
    dazu(g, kisten([((x, y0 - .02, .16), (.30, .32, .32), (0, 0, 0)) for x in (-1.1, -.4, .4, 1.1)]), fleckig('sockel', '#4a4644', '#807870', 5))
    dielen(g, -1.45, 1.45, -1.05, .80, .34, 3, 11)
    for s in (-1, 1):
        wandstueck(g, (s * b, y0), (s * (b + .02), y1), .36, 1.72, 7 + s)
    wandstueck(g, (-b, y0), (b, y0), .36, 1.72, 6, oben=lambda t: 1.17 * (1 - abs(2 * t - 1)))
    for s in (-1, 1):
        balken(g, ((s * b, y0 - .04, .34), (s * b, y0 - .04, 1.78), .06), mm=PFOSTEN)
        schindeln(g, ((0, y0 - .30, 2.92), (0, y1 + .2, 2.92)), ((s * 1.58, y0 - .30, 1.52), (s * 1.58, y1 + .2, 1.52)), 12, .15, 11 + s)
        balken(g, ((0, y0 - .32, 2.93), (s * 1.60, y0 - .32, 1.50), .042))
        laterne_an(g, (s * .93, y0 - .14, 1.42), 1.45, 13)
    balken(g, ((-b - .05, y0 - .05, 1.74), (b + .05, y0 - .05, 1.74), .05))
    lichtfenster(g, -.34, y0 - .03, .78, .44, .82)
    lichtfenster(g, .60, y0 - .03, .98, .30, .52)
    c = (0, y0 - .06, 2.22)
    dazu(g, ring(c, .20, .032, (math.pi / 2, 0, 0)), mat('#8a6128', .35, .9), True)
    dazu(g, platte([(.19 * math.cos(a * math.pi / 14), 2.22 + .19 * math.sin(a * math.pi / 14)) for a in range(28)], y0 - .055, .03, 0), glut('#ffa51f', 1.9))
    dazu(g, kisten([((0, y0 - .075, 2.22), (.38, .015, .018), (0, a, 0)) for a in (0, math.pi / 2)]), BALKEN)
    # Lesepult mit Bibel
    dazu(g, drehkoerper([(.20, 0), (.12, .06), (.065, .16), (.06, .40), (.11, .52)], p=(.62, -.98, .36)), HP[0], True)
    pult = Matrix.Rotation(math.radians(38), 3, 'X')
    P = lambda x, y, z: Vector((.62, -1.02, .98)) + pult @ Vector((x, y, z))
    dazu(g, kisten([(P(0, 0, 0), (.74, .50, .04), pult)]), HP[1])
    dazu(g, kisten([(P(0, 0, .03), (.64, .42, .02), pult)]), mat('#4a1f18', .6))
    for s in (-1, 1):
        dazu(g, flaeche(lambda u, v, s=s: P(s * (.01 + .29 * u), -.19 + .38 * v, .045 + .055 * math.sin(math.pi * min(1, u * 1.15 + .08))), 14, 4, .03), mat('#eadfbf', .85), True)
        for i in range(6):
            z = .15 - .055 * i
            dazu(g, rohr([P(s * (.05 + .22 * k / 5), z, .066 + .055 * math.sin(math.pi * min(1, (.05 + .22 * k / 5) / .29 * 1.15 + .08))) for k in range(6)], [.006] * 6, 2), mat('#6a5a44', .9), True)
    # Bücherstapel, Kiste, Fass, Anker
    for i, f in enumerate(('#5a2a20', '#2c3f46', '#5d4a24', '#3a2f44')):
        dazu(g, kisten([((-1.02, -.86, .40 + i * .075), (.34 - .02 * i, .25, .066), (0, 0, .25 * (-1) ** i))]), mat(f, .7))
    kiste(g, -1.62, -.55, .40, .2)
    fass(g, 1.70, -.55, .95)
    dazu(g, kisten([((0, -1.18, .18), (.75, .20, .05), (0, 0, 0)), ((0, -1.36, .07), (.80, .20, .05), (0, 0, 0))]), PL[2])
    kreuz_alt(g, 0, y0 - .28, 2.90, .48)
    grasrand(g, [(x * .12, -1.10) for x in range(-12, 13) if abs(x) > 3] + [(-1.65, -.8), (1.7, -.78)], 900, 3)
    return g


def g_schenke():
    """Futterkrippen-Café: offener Stall mit Tresen, Fässern, Krügen und Heu."""
    g = Gruppe('schenke')
    b, y0, y1 = 1.45, -.45, .85
    dielen(g, -1.6, 1.6, -.75, .9, .06, 5, 11)
    wandstueck(g, (-b, y1), (b, y1), .08, 1.75, 8)
    for s in (-1, 1):
        wandstueck(g, (s * b, y0 + .1), (s * b, y1), .08, 1.75, 9 + s)
        balken(g, ((s * b, y0, 0), (s * b, y0, 1.95), .07), ((s * b, y0, 1.42), (s * (b - .42), y0, 1.88), .04), mm=PFOSTEN)
    balken(g, ((-1.7, y0, 1.90), (1.7, y0, 1.90), .065))
    schindeln(g, ((-1.75, .25, 2.75), (1.75, .25, 2.75)), ((-1.75, -.92, 1.80), (1.75, -.92, 1.80)), 11, .15, 14)
    schindeln(g, ((-1.75, .25, 2.75), (1.75, .25, 2.75)), ((-1.75, 1.2, 1.90), (1.75, 1.2, 1.90)), 5, .2, 15)
    balken(g, ((-1.8, .25, 2.77), (1.8, .25, 2.77), .05))
    # Giebelchen mit Kreuz
    wandstueck(g, (-.42, -.82), (.42, -.82), 2.0, 2.05, 16, dick=.3, breit=.10, oben=lambda t: .62 * (1 - abs(2 * t - 1)))
    for s in (-1, 1):
        schindeln(g, ((0, -1.05, 2.82), (0, .1, 2.82)), ((s * .60, -1.05, 1.98), (s * .60, .1, 1.98)), 7, .14, 17 + s)
        balken(g, ((0, -1.07, 2.82), (s * .62, -1.07, 1.96), .035))
    dazu(g, platte(bogen(0, 2.10, .22, .34), -1.0, .03, 0), glut('#ffa51f', 1.9))
    kreuz_alt(g, 0, -.98, 2.80, .46)
    # Tresen, Regal, Krüge, Brote
    wandstueck(g, (-1.02, -.50), (.62, -.50), .08, .74, 18, breit=.137)
    dazu(g, kisten([((-.20, -.52, .78), (1.80, .42, .06), (0, 0, 0))]), PL[2])
    dazu(g, kisten([((0, .74, z), (2.3, .20, .04), (0, 0, 0)) for z in (.98, 1.34)]), PL[0])
    q = random.Random(5)
    ton = [fleckig(f'ton{i}', a, c, 9, .7, .2) for i, (a, c) in enumerate((('#7a3f24', '#a8623c'), ('#5a4a3c', '#8a7660'), ('#33505a', '#567884')))]

    def krug(x, y, z, s, m):
        dazu(g, drehkoerper([(.05 * s, 0), (.085 * s, .07 * s), (.075 * s, .15 * s), (.04 * s, .20 * s), (.055 * s, .235 * s)], p=(x, y, z)), m, True)
        dazu(g, ring((x + .085 * s, y, z + .14 * s), .04 * s, .010 * s, (math.pi / 2, 0, 0)), m, True)
    for z in (1.0, 1.36):
        for i in range(10):
            krug(-1.02 + i * .22 + q.uniform(-.03, .03), .72, z, q.uniform(.8, 1.05), ton[q.randrange(3)])
    for x, s, m in ((-.92, 1.3, 0), (-.68, .8, 2), (.40, 1.1, 1), (.58, .75, 0)):
        krug(x, -.52, .81, s, ton[m])
    for x in (-.32, -.14, .04):
        dazu(g, kugel((x, -.54, .85), (.105, .075, .055), 18, (0, 0, .3)), fleckig('brot', '#8a5526', '#c98f4c', 8), True)
    for x in (-.95, 0, .95):
        laterne_an(g, (x, -.50, 1.62), 1.5, 15)
    # Futterkrippe mit Heu, Fässer
    for s in (-1, 1):
        balken(g, ((1.12 + s * .30, -1.02, 0), (1.12 - s * .20, -1.02, .55), .032), ((1.12 + s * .30, -.72, 0), (1.12 - s * .20, -.72, .55), .032))
        dazu(g, kisten([((1.12 + s * .25, -.87, .42), (.04, .46, .36), (0, s * .55, 0))]), PL[1])
    heu(g, (1.12, -.87, .44), (.36, .24, .17), 500, 3)
    heu(g, (-1.85, -.15, 0), (.36, .34, .42), 800, 4)
    fass(g, -1.55, -.80, 1.05)
    fass(g, 1.80, -.35, 1.05)
    grasrand(g, [(x * .12, -.78) for x in range(-13, 14)] + [(1.75, -.6), (-1.6, -1.0), (1.1, -1.1)], 900, 4)
    return g


def g_stall():
    """Tierpaar-Kreis: runder Stall mit Reetdach, zwei Schafe am Gatter."""
    g = Gruppe('stall')
    q = random.Random(9)
    r, n = 1.28, 34
    teile = [[] for _ in HP]
    for i in range(n):
        w = -math.pi / 2 + (i + .5) * 2 * math.pi / n
        d = abs((w + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi)
        if d < .42:
            continue
        teile[q.randrange(3)].append(((r * math.cos(w), r * math.sin(w), .72), (.05, 2 * math.pi * r / n * .97, 1.44), (0, 0, w)))
    for t, m in zip(teile, HP):
        dazu(g, kisten(t), m)
    dazu(g, _netz('boden', [(1.25 * math.cos(a * .2), 1.25 * math.sin(a * .2), .03) for a in range(32)], [tuple(range(32))]), mat('#8a6d35', .95))
    dazu(g, rohr([(1.22 * math.cos(a), 1.22 * math.sin(a), 1.42) for a in [i * math.pi / 20 for i in range(41)]], [.05] * 41, 3), BALKEN, True)
    for w in (-.44, .44, -1.05, 1.05):
        x, y = 1.34 * math.sin(w), -1.34 * math.cos(w)
        balken(g, ((x, y, 0), (x, y, 1.55), .06), mm=PFOSTEN)
    # Reetdach: viele Halme in Lagen
    halme = [[] for _ in range(3)]
    first, trauf, R = 3.05, 1.18, 1.72
    neig = math.atan2(first - trauf, R)
    for lage in range(6):
        for i in range(330):
            w = q.uniform(0, 2 * math.pi)
            t = (lage + .55 + q.uniform(-.25, .30)) / 6
            x = R * t
            m = Matrix.Rotation(w, 3, 'Z') @ Matrix.Rotation(neig + q.uniform(-.05, .02), 3, 'Y') @ Matrix.Rotation(q.uniform(-.10, .10), 3, 'Z')
            halme[q.randrange(3)].append(((x * math.cos(w), x * math.sin(w), first - (first - trauf) * t + .05 + q.uniform(0, .04)), (.50, .035, .022), m))
    for t, f in zip(halme, (('#5e4a28', '#a88a50'), ('#4f3e24', '#8f7341'), ('#6b5836', '#b89a62'))):
        o = kisten(t)
        o.modifiers.clear()
        dazu(g, o, holz(f[0], f[1], 'x', .95))
    bpy.ops.mesh.primitive_cone_add(radius1=R * .97, depth=first - trauf, vertices=48, location=(0, 0, (first + trauf) / 2 - .03))
    dazu(g, bpy.context.object, mat('#85693a', .95))
    dazu(g, drehkoerper([(.26, 0), (.22, .10), (.10, .20), (.05, .28)], p=(0, 0, 2.90)), mat('#5a4526', .95), True)
    kreuz_alt(g, 0, 0, 3.12, .50)
    # Innen: Licht und Heu, davor Gatter und Schafe
    laterne_an(g, (0, -1.10, 1.22), 1.5, 14)
    l = licht('POINT', (0, -.3, 1.0), (0, 0, 0), 45, '#ff9438', .2)
    l.parent = g.leer
    heu(g, (.15, .25, .02), (.7, .5, .35), 700, 6)
    for s in (-1, 1):
        laterne_an(g, (s * 1.02, -1.10, 1.02), 1.25, 9)
        for x0, x1 in ((.62, 1.75),):
            for z in (.18, .40):
                balken(g, ((s * x0, -1.32, z), (s * x1, -.88, z), .028))
            for t in (0, .5, 1):
                x, y = x0 + (x1 - x0) * t, -1.32 + .44 * t
                balken(g, ((s * x, y, 0), (s * x, y, .56), .036), mm=PFOSTEN)
    a, c = schaf_echt(1), schaf_echt(2)
    for o, x, y, d, s in ((a, -.24, -1.42, 24, .56), (c, .36, -1.62, -38, .52)):
        o.setzen(x, y, 0, d, s)
        o.leer.parent = g.leer
    grasrand(g, [(1.5 * math.sin(w * .1), -1.4 * math.cos(w * .1)) for w in range(-13, 14) if abs(w) > 4], 700, 5)
    return g


# ---------------------------------------------------------------- weitere Tiere
def _augen(g, p, x, r):
    for q in (-1, 1):
        dazu(g, kugel((q * x, p[0], p[1]), r, 12), mat('#0f0a08', .08), True)


def schaf_echt(saat=1, widder=False):
    g = Gruppe('schaf')
    wolle, haut = fleckig('wolle', '#a89c86', '#d8cdb6', 7, .98, .8, .03), mat('#4a3a30', .8)
    dazu(g, _wolle((0, .08, .56), (.27, .44, .27), saat, 110, .15), wolle, True)
    for a in (-.13, .13):
        for b in (-.18, .34):
            dazu(g, rohr([(a, b, .01), (a, b + .015, .20), (a, b, .42)], [.032, .030, .05], 5), haut, True)
    dazu(g, verschmelzen([rohr([(0, -.26, .66), (0, -.42, .80)], [.15, .12]), rohr([(0, -.42, .84), (0, -.56, .77), (0, -.66, .69)], [.105, .085, .055])], .02, 6), haut, True)
    dazu(g, _wolle((0, -.34, .86), (.13, .12, .09), saat + 3, 26, .32), wolle, True)
    for q in (-1, 1):
        dazu(g, kugel((q * .16, -.40, .84), (.085, .025, .038), 14, (0, math.radians(q * 22), 0)), haut, True)
        if widder:
            dazu(g, rohr([(q * .06, -.40, .94), (q * .17, -.32, .98), (q * .23, -.33, .85), (q * .20, -.45, .77), (q * .17, -.52, .84)], [.045, .042, .035, .025, .008], 6), mat('#8d7a5c', .7), True)
    _augen(g, (-.505, .84), .073, .016)
    return g


def zebra():
    g = Gruppe('zebra')

    def bau(t, p):
        c, w, mp = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeTexWave'), t.nodes.new('ShaderNodeMapping')
        mp.inputs['Rotation'].default_value = (.35, 0, 0)
        w.bands_direction = 'Y'
        w.inputs['Scale'].default_value, w.inputs['Distortion'].default_value = 2.6, 2.2
        w.inputs['Detail'].default_value, w.inputs['Detail Scale'].default_value = 1, 1.1
        t.links.new(c.outputs['Object'], mp.inputs[0])
        t.links.new(mp.outputs[0], w.inputs['Vector'])
        t.links.new(rampe(t, w.outputs[0], [(.44, '#1c1714'), (.54, '#d9d0c0')]), p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = .85
    fell, dkl = knoten('zebra', bau), mat('#1c1714', .85)
    t = [kugel((0, .12, 1.02), (.25, .52, .27)), kugel((0, -.24, 1.05), (.23, .28, .28)), kugel((0, .46, 1.07), (.25, .27, .27))]
    for a in (-.14, .14):
        t.append(rohr([(a, -.30, .05), (a, -.28, .48), (a, -.27, .95)], [.045, .05, .11]))
        t.append(rohr([(a, .60, .05), (a, .66, .46), (a, .52, .98)], [.045, .055, .15]))
        for y in (-.30, .60):
            dazu(g, drehkoerper([(.062, 0), (.048, .08)], p=(a, y, .0)), dkl, True)
    t += [rohr([(0, -.34, 1.16), (0, -.60, 1.44), (0, -.72, 1.62)], [.21, .15, .12]), rohr([(0, -.70, 1.66), (0, -.90, 1.53), (0, -1.08, 1.38)], [.125, .105, .075])]
    dazu(g, verschmelzen(t, .024, 8), fell, True)
    dazu(g, kugel((0, -1.10, 1.375), (.078, .072, .070), 18), dkl, True)
    for q in (-1, 1):
        dazu(g, kugel((q * .085, -.64, 1.83), (.034, .025, .10), 14, (0, math.radians(q * 16), 0)), fell, True)
    _augen(g, (-.83, 1.62), .098, .023)
    for i in range(16):
        k = i / 15
        p = Vector((0, -.70, 1.80)).lerp(Vector((0, -.20, 1.34)), k)
        dazu(g, kisten([(p, (.04, .10, .16), (-.7, 0, 0))]), dkl if i % 3 else mat('#d9d0c0', .85))
    dazu(g, rohr([(0, .70, 1.15), (.03, .80, .92), (.03, .80, .55)], [.028, .02, .045], 5), dkl, True)
    return g


def loewe(maehne=True):
    """Löwe, liegt ruhig im Gras; ohne Mähne = Löwin."""
    g = Gruppe('loewe')
    fell = fleckig('loewe', '#8f7048', '#b8976a', 3, .9, .15)
    t = [kugel((0, .40, .36), (.27, .62, .30)), kugel((0, .78, .34), (.32, .34, .31)), kugel((0, -.10, .46), (.27, .33, .36)),
         rohr([(0, -.12, .62), (0, -.32, .86)], [.23, .20]), kugel((0, -.42, .94), (.185, .20, .185)), kugel((0, -.60, .87), (.10, .10, .085))]
    for a in (-1, 1):
        t.append(rohr([(a * .17, -.05, .28), (a * .19, -.40, .10), (a * .19, -.78, .075)], [.12, .085, .072]))
        t.append(kugel((a * .19, -.82, .07), (.085, .11, .065)))
        t.append(rohr([(a * .30, .85, .30), (a * .40, .55, .16), (a * .40, .30, .07)], [.17, .12, .07]))
    dazu(g, verschmelzen(t, .024, 8), fell, True)
    dkl = mat('#2a1a12', .7)
    dazu(g, kugel((0, -.685, .905), (.042, .028, .028), 14), dkl, True)
    dazu(g, rohr([(-.06, -.655, .82), (0, -.69, .845), (.06, -.655, .82)], [.006, .008, .006], 3), dkl, True)
    for q in (-1, 1):
        dazu(g, kugel((q * .135, -.36, 1.11), (.055, .035, .060), 16), fell, True)
        dazu(g, kugel((q * .078, -.590, .995), (.024, .014, .018), 14), mat('#1a100a', .1), True)
    if maehne:
        q = random.Random(4)
        for f, tief, n, k in (('#3a2416', .10, 90, 1.0), ('#5d3d22', .0, 70, .90), ('#805a34', -.10, 46, .72)):
            l = []
            for i in range(n):  # weiche Strähnen, fallen vom Gesicht nach hinten und unten
                w = 2 * math.pi * i / n * 7.13
                rr = q.uniform(.20, .33) * k
                x, z = rr * math.cos(w), rr * 1.05 * math.sin(w)
                p = Vector((x, -.36 + tief + q.uniform(-.03, .05), .90 + z))
                raus = Vector((x * .55, .13, z * .45 - .13))
                l.append(rohr([p, p + raus * .6, p + raus + Vector((0, .02, -.05))], [.052, .050, .012], 4))
            dazu(g, verschmelzen(l, .016, 2), mat(f, .95), True)
        dazu(g, kugel((0, -.14, .80), (.30, .24, .36), 24), mat('#3a2416', .95), True)
    dazu(g, rohr([(.10, 1.05, .30), (.42, 1.10, .10), (.62, .80, .05)], [.035, .028, .024], 5), fell, True)
    dazu(g, kugel((.66, .72, .06), (.05, .09, .05), 14), mat('#3d2414', .9), True)
    return g


def taube():
    g = Gruppe('taube')
    w = mat('#ded9d0', .8)
    dazu(g, verschmelzen([kugel((0, 0, .30), (.15, .26, .15)), kugel((0, -.22, .47), (.095, .10, .095)), rohr([(0, -.12, .36), (0, -.21, .45)], [.12, .09])], .015, 8), w, True)
    for s in (-1, 1):
        dazu(g, kugel((s * .125, .08, .32), (.045, .26, .11), 20, (.12, 0, 0)), mat('#c9c3b9', .85), True)
        dazu(g, rohr([(s * .05, .0, .16), (s * .05, -.02, .0)], [.014, .012], 4), mat('#a8553c', .7), True)
    dazu(g, kisten([((0, .36, .24), (.15, .26, .02), (.25, 0, 0))]), w)
    dazu(g, rohr([(0, -.31, .465), (0, -.37, .45)], [.022, .004], 5), mat('#5a4a40', .6), True)
    _augen(g, (-.275, .495), .070, .013)
    zweig(g, (0, -.36, .44), .32)
    return g


# ---------------------------------------------------------------- Deko, Währung, Lasttier
def zweig(g, p, s=1.0, gross=False):
    """Ölzweig: gebogener Zweig mit schmalen Blättern und Oliven, liegt quer (X)."""
    p = Vector(p)
    pts = [Vector((-.5 + i * .25, -.0, .12 * math.sin(i * .8 - .6))) for i in range(5)]
    dazu(g, rohr([p + q * s for q in pts], [.030 * s, .027 * s, .022 * s, .017 * s, .008 * s], 5), mat('#6b4a2a', .8), True)
    farben = ('#6f9a3c', '#8db552', '#567d30') if gross else ('#5f8038', '#7b9a4c', '#4a6a2e')
    for i in range(13):
        t = i / 12
        k = t * 4
        a = pts[min(3, int(k))].lerp(pts[min(4, int(k) + 1)], k - int(k))
        seite = 1 if i % 2 else -1
        w = seite * (.95 - .45 * t) if i < 12 else 0
        l = (.36 - .10 * abs(t - .45)) * s

        def blatt(u, v, a=a, w=w, l=l):
            b = .085 * s * math.sin(math.pi * min(1, u * .97 + .03)) ** .8
            y = (v - .5) * 2 * b
            d = Vector((math.cos(w), 0, math.sin(w)))
            n = Vector((-math.sin(w), 0, math.cos(w)))
            return p + a * s + d * l * u + n * y + Vector((0, -.05 * s * math.sin(math.pi * u) - .30 * abs(y), 0))
        dazu(g, flaeche(blatt, 14, 6, .012 * s), mat(farben[i % 3], .45), True)
    for x, z in ((-.30, -.17), (.02, -.20), (.10, .22)) if not gross else ((-.33, -.19), (-.02, -.22), (.12, .24), (.13, -.17)):
        dazu(g, kugel(p + Vector((x, -.06, z)) * s, (.072 * s, .068 * s, .092 * s), 20), mat('#3f4a24' if x < .05 else '#4a2a3c', .25), True)


def laterne_pfahl():
    g = Gruppe('pfahl')
    balken(g, ((0, 0, 0), (.03, 0, 1.55), .05), ((-.02, 0, 1.48), (.42, 0, 1.55), .034), ((.02, 0, 1.18), (.26, 0, 1.50), .026), mm=PFOSTEN)
    dazu(g, rohr([(.36, 0, 1.52), (.36, 0, 1.40)], [.008, .008], 3), mat('#1d1512', .5, .6), True)
    laterne_an(g, (.36, 0, 1.22), 1.9, 24)
    for x, y, r in ((-.10, -.08, .09), (.10, -.06, .07), (.02, .10, .08)):
        dazu(g, kugel((x, y, .03), (r, r, r * .7), 14), mat('#5b5550', .9), True)
    grasrand(g, [(-.12, -.10), (.12, -.10), (0, -.12)], 160, 1)
    return g


def olivenbaum(saat=0):
    g = Gruppe('olive')
    rinde = fleckig('rinde', '#4a4036', '#8a7c69', 6, .95, .9, .05)
    t = [rohr([(-.05, 0, -.02), (.10, 0, .45), (-.05, 0, .95), (.05, 0, 1.35)], [.24, .17, .15, .10]), rohr([(.12, .03, -.02), (-.04, 0, .5), (.15, 0, 1.0)], [.17, .12, .10]),
         rohr([(-.02, 0, .85), (-.35, 0, 1.25), (-.62, 0, 1.55)], [.12, .08, .04]), rohr([(.08, 0, .85), (.42, 0, 1.25), (.68, 0, 1.60)], [.12, .08, .04]), rohr([(0, 0, 1.2), (.05, .1, 1.9)], [.09, .03])]
    dazu(g, verschmelzen(t, .025, 3), rinde, True)
    w = [((-.62, 0, 1.72), (.46, .42, .34)), ((.66, 0, 1.78), (.48, .42, .36)), ((.02, .05, 2.12), (.58, .48, .42)), ((-.25, -.2, 1.78), (.42, .32, .30)), ((.30, -.22, 1.85), (.42, .32, .30))]
    for p, r in w:
        dazu(g, kugel(p, [x * .72 for x in r], 16), mat('#2b3420', .95), True)
    laub(g, w, 7000, .058, ('#4d5f36', '#6b7d4c', '#8c9a6c', '#3c4c2c'), saat)
    grasrand(g, [(-.2, -.18), (.2, -.18), (0, -.2)], 200, 2)
    return g


def zypresse():
    g = Gruppe('zypresse')
    balken(g, ((0, 0, 0), (0, 0, .5), .07), mm=PFOSTEN)
    w = [((0, 0, .45 + i * .27), ((.30, .30, .30) if i < 3 else (.30 - (i - 2) * .036,) * 2 + (.30,))) for i in range(9)]
    for p, r in w:
        dazu(g, kugel(p, [x * .75 for x in r], 14), mat('#1f2a1c', .95), True)
    laub(g, w, 6000, .045, ('#2f4228', '#3f5533', '#51663e'), 3)
    grasrand(g, [(-.15, -.1), (.15, -.1)], 160, 2)
    return g


def felsen(saat=0):
    g = Gruppe('fels')
    stein = fleckig('fels', '#45413f', '#8a827a', 4, .9, .8, .05)
    for i, (x, y, r) in enumerate(((-.25, 0, .42), (.35, -.05, .32), (.02, -.28, .22), (.62, -.2, .14))):
        ob = kugel((x, y, r * .35), (r * 1.15, r, r * .85), 28)
        for v in ob.data.vertices:
            v.co *= 1 + .55 * noise.noise(v.co * (1.5 / r) + Vector((i * 7 + saat, 0, 0)))
        dazu(g, ob, stein, True)
    grasrand(g, [(-.5, -.35), (-.2, -.45), (.2, -.48), (.6, -.38)], 380, 3)
    return g


def teich():
    """Restwasser der Flut: Tümpel mit Schilf, Steinen und Spiegelung."""
    g = Gruppe('teich')

    def rand(w, k=1.0):
        r = 1 + .10 * math.sin(3 * w + .5) + .06 * math.sin(5 * w)
        return Vector((1.45 * r * k * math.cos(w), .80 * r * k * math.sin(w), 0))
    n = 72
    ufer = [rand(2 * math.pi * i / n, 1.10) for i in range(n)]
    dazu(g, _netz('ufer', [(p.x, p.y, .005) for p in ufer], [tuple(range(n))]), fleckig('schlamm', '#2f281c', '#574a34', 4, .9, .3))

    def wasser(t, p):
        p.inputs['Base Color'].default_value = lin('#3f6a80')
        p.inputs['Roughness'].default_value = .06
        relief(t, p, rausch(t, 2.4, (1, 3, 1), 3), .12, .05)
    dazu(g, _netz('wasser', [(p.x, p.y, .02) for p in (rand(2 * math.pi * i / n) for i in range(n))], [tuple(range(n))]), knoten('teichwasser', wasser))
    q = random.Random(5)
    for i in range(16):
        w = q.uniform(0, 6.28)
        p, r = rand(w, 1.07), q.uniform(.05, .14)
        dazu(g, kugel((p.x, p.y, r * .3), (r * 1.3, r, r * .8), 14), fleckig('fels', '#45413f', '#8a827a', 4, .9, .8, .05), True)
    for i in range(46):
        w = q.choice((q.uniform(.5, 1.7), q.uniform(2.6, 3.7), q.uniform(5.5, 6.1)))
        p, h, s = rand(w, q.uniform(.92, 1.08)), q.uniform(.45, 1.0), q.uniform(-.15, .15)
        dazu(g, rohr([(p.x, p.y, 0), (p.x + s * .3, p.y, h * .6), (p.x + s, p.y, h)], [.016, .012, .003], 3), mat(('#5f6f34', '#7a7f40', '#4b5c2c')[i % 3], .8), True)
        if i % 4 == 0:
            dazu(g, kugel((p.x + s * .8, p.y, h * .88), (.028, .028, .10), 10), mat('#4a2c18', .9), True)
    grasrand(g, [tuple(rand(i * .13, 1.12))[:2] for i in range(48)], 900, 6, (.04, .13))
    return g


def boot():
    """Kleines Beiboot, liegt im Gras, mit Netz und Laterne."""
    g = Gruppe('boot')

    def p(u, v, k=1.0):
        w = 2 * math.pi * u
        x = math.copysign(abs(math.sin(w)) ** .9, math.sin(w)) * (.80 + .32 * v) * k
        y = math.copysign(abs(math.cos(w)) ** .8, math.cos(w)) * (.20 + .24 * v) * k
        return Vector((x, y, .02 + .40 * v + .16 * abs(x) ** 2.4 * v))
    for i in range(5):
        dazu(g, flaeche(lambda u, v, i=i: p(u, (i + v * 1.1) / 5, 1 + .012 * (1 - v)), 90, 2, .035), PL[(i * 3) % 4], True)
    dazu(g, rohr([p(i / 60, 1.0) for i in range(61)], [.030] * 61, 3), BALKEN, True)
    dazu(g, _netz('b', [tuple(p(i / 40, .45, .98)) for i in range(40)], [tuple(range(40))]), PL[1])
    dazu(g, kisten([((x, 0, .37), (.16, .78, .035), (0, 0, 0)) for x in (-.45, .35)]), PL[2])
    balken(g, ((-1.0, -.30, .52), (.95, -.16, .50), .022))
    dazu(g, kugel((-1.08, -.31, .52), (.17, .02, .06), 14), HP[0], True)
    laterne_an(g, (.35, -.05, .52), 1.35, 10)
    grasrand(g, [(x * .1, -.30) for x in range(-9, 10)], 420, 7)
    return g


def holzstapel():
    g = Gruppe('stapel')
    k = 0
    for r, n in enumerate((5, 4, 3)):
        for i in range(n):
            x = (i - (n - 1) / 2) * .25
            balken(g, ((x, -.55, .12 + r * .215), (x, .5, .12 + r * .215), .115), mm=PL[k % 4])
            dazu(g, kugel((x, -.555, .12 + r * .215), (.102, .012, .102), 18), fleckig('hirn', '#8f6538', '#c79a62', 14, .85, 0), True)
            k += 1
    balken(g, ((.80, -.30, 0), (.60, -.25, .85), .024))
    dazu(g, kisten([((.61, -.27, .84), (.05, .24, .13), (0, .2, 0))]), mat('#8c8a88', .35, .9))
    grasrand(g, [(x * .1, -.58) for x in range(-7, 9)], 380, 8)
    return g


def vorraete():
    g = Gruppe('vorraete')
    fass(g, -.42, .05, 1.2)
    kiste(g, .18, .10, .46, .15)
    kiste(g, .22, .06, .30, -.2, .46)
    fass(g, .02, -.38, .8)
    dazu(g, kugel((.58, -.22, .17), (.20, .17, .20), 24), leine(), True)
    dazu(g, kugel((.58, -.22, .37), (.06, .06, .05), 14), leine(), True)
    laterne_an(g, (-.42, .05, .66), 1.3, 9)
    grasrand(g, [(x * .1, -.45 if -3 < x < 3 else -.25) for x in range(-6, 8)], 380, 9)
    return g


def lagerfeuer():
    g = Gruppe('feuer')
    feuer(g, (0, 0, 0), 1.5, 30)
    for s in (-1, 1):
        balken(g, ((s * .55, -.28, .10), (s * .72, .32, .10), .10), mm=PL[0])
    grasrand(g, [(-.6, -.3), (.6, -.3), (-.3, -.42), (.3, -.42)], 240, 4)
    return g


def lastelefant():
    """Elefant mit Decke, Truhen und Laterne: bringt die Ölzweige."""
    g = elefant_echt(False)
    decke = fleckig('decke', '#4a2620', '#7a4334', 8)
    dazu(g, flaeche(lambda u, v: Vector((.545 * math.sin((u - .5) * 3.0) * 1.0, .06 + .74 * v, 1.04 + .585 * math.cos((u - .5) * 3.0) + .012)), 40, 8, .03), decke, True)
    for u in (0, 1):
        dazu(g, rohr([(.55 * math.sin((u - .5) * 3.0), .06 + .74 * k / 6, 1.05 + .585 * math.cos((u - .5) * 3.0)) for k in range(7)], [.022] * 7, 4), mat('#b98a3e', .5, .6), True)
    for s in (-1, 1):
        kiste(g, s * .66, .42, .40, 0, .90)
    dazu(g, kisten([((0, .44, 1.70), (.62, .60, .10), (0, 0, 0))]), PL[2])
    kiste(g, -.12, .52, .34, .1, 1.74)
    dazu(g, kugel((.20, .30, 1.86), (.16, .15, .14), 20), leine(), True)
    for z, x in ((1.98, .14), (1.95, .02), (2.03, .24)):
        zweig(g, (x, .22, z), .42)
    for y in (.20, .66):
        dazu(g, rohr([(.60 * math.sin(a), y, 1.10 + .66 * math.cos(a)) for a in [-1.7 + i * .34 for i in range(11)]], [.014] * 11, 3), mat('#6b5a45', .9), True)
    laterne_an(g, (.68, .02, 1.16), 1.6, 14)
    return g
