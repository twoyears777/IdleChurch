# Entwurf neues Match-Spiel (noch nicht im Spiel): Mose, Paulus, Jakob, Isaak im 3D-Stil der Heiligen Nacht, dazu Hering, Krug, Manna, Welle, Brunnen.
import math
import os
import random
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'heiligenacht'))
from buehne import *  # noqa
import modelle as M
import karawane as T  # braucht mindestens ein Argument (sys.argv[1])
from modelle import Gruppe, KONTUR, GOLD, HAUT, mat, kugel, rohr, quader, ring, flaeche, drehkoerper, arm, fuesse, koerper, kopf, haare, tuch, stab

K = 1.7  # Kontur kräftiger, weil die Figuren klein sind


def mose(pose='stehen'):
    g = Gruppe('mose')
    fuesse(g)
    koerper(g, '#fbeecb', '#2456c4', GOLD, breit=1.12, guertel='#8a4a20')
    m = (0, -.02, 1.42)
    kopf(g, m, HAUT[0], '#f2f0ea', '#fbf9f3', brauen='#d8d4c8', r=.40)
    g.dazu(kugel((0, -.01, m[2] + .395), (.24, .24, .085)), mat('#f2f0ea', .6), 0)
    # langes weißes Haar über die Schultern
    for q in (-1, 1):
        g.dazu(rohr([(q * .36, .04, 1.42), (q * .42, .02, 1.14), (q * .38, -.04, .92)], [.13, .13, .07]), mat('#f2f0ea', .7))
    g.dazu(rohr([(0, .30, 1.45), (0, .40, 1.15), (0, .40, .82)], [.24, .26, .12]), mat('#f2f0ea', .7))
    if pose == 'angriff':
        h = arm(g, (.30, -.02, .97), (.52, -.24, .92), (.58, -.58, 1.05), '#2456c4', HAUT[0], .12)
        g.dazu(rohr([(h.x + .05, h.y + .55, h.z - .62), (h.x, h.y, h.z), (h.x - .05, h.y - .45, h.z + .50)], [.045, .05, .05]), mat('#8a5a2f', .75))
        o = Vector((h.x - .05, h.y - .45, h.z + .50))
        g.dazu(rohr([o, o + Vector((0, -.10, .14)), o + Vector((.06, -.02, .30)), o + Vector((.14, .12, .24))], [.05, .055, .05, .04]), mat('#8a5a2f', .75))
    else:
        h = arm(g, (.30, -.02, .97), (.46, -.14, .74), (.52, -.34, .92), '#2456c4', HAUT[0], .12)
        stab(g, h.x, h.y - .01, 1.85)
    h = arm(g, (-.30, -.02, .97), (-.46, -.16, .72), (-.34, -.42, .74), '#2456c4', HAUT[0], .12)
    # Steintafeln
    for i, d in enumerate((-.10, .10)):
        g.dazu(quader((h.x - .02 + d, h.y - .06 - i * .05, h.z + .14), (.22, .07, .30), .05, (math.radians(-10), 0, math.radians(8))), mat('#b9bdc6', .8))
    return g


def paulus(pose='stehen'):
    g = Gruppe('paulus')
    fuesse(g)
    koerper(g, '#4f9a3c', '#f4e4bd', None, breit=1.08, guertel='#7a4624', offen=62)
    m = (0, -.02, 1.40)
    kopf(g, m, HAUT[0], None, '#5a341f', brauen='#4a2a18', r=.40)
    # Haarkranz
    def kranz(u, v):
        az = 66 + 228 * u
        return M.kopfpunkt(m, .40 * 1.07, az, 22 - 48 * v)
    g.dazu(flaeche(kranz, 60, 10, .06), mat('#5a341f', .7))
    # Tasche
    g.dazu(rohr([(-.30, -.14, 1.02), (0, -.36, .84), (.33, -.30, .58)], [.028] * 3), mat('#8a4a20', .7), KONTUR * .7)
    g.dazu(quader((.40, -.26, .50), (.26, .15, .24), .05, (0, 0, math.radians(35))), mat('#a85a28', .7))
    g.dazu(quader((.41, -.31, .56), (.27, .09, .13), .04, (0, 0, math.radians(35))), mat('#c47636', .7), KONTUR * .7)
    if pose == 'angriff':
        h = arm(g, (.30, -.02, .97), (.54, .02, 1.12), (.62, -.12, 1.42), '#4f9a3c', HAUT[0], .11)
        hering(g, (h.x, h.y - .06, h.z + .05), (0, -1, .1), 1.15)
        arm(g, (-.30, -.02, .97), (-.44, -.24, .84), (-.38, -.56, .90), '#4f9a3c', HAUT[0], .11)
    else:
        h = arm(g, (.30, -.02, .97), (.46, -.14, .74), (.50, -.36, .80), '#4f9a3c', HAUT[0], .11)
        hering(g, (h.x, h.y - .06, h.z + .04), (.25, -.5, -1), 1.1)
        arm(g, (-.30, -.02, .97), (-.44, -.16, .72), (-.34, -.40, .72), '#4f9a3c', HAUT[0], .11)
    return g


def hering(g, p, d, s=1.0):
    """Zelthering: Holzpflock mit Kerbe, Spitze in Richtung d."""
    p, d = Vector(p), Vector(d).normalized()
    a, b = p - d * .34 * s, p + d * .20 * s
    g.dazu(rohr([a, p, b, b + d * .30 * s], [.085 * s, .08 * s, .07 * s, .010]), mat('#8f5423', .8), KONTUR)
    g.dazu(rohr([a - d * .02, a + d * .05 * s], [.125 * s, .125 * s]), mat('#5fae45', .8), KONTUR)
    g.dazu(rohr([a + d * .14 * s, a + d * .24 * s], [.105 * s, .105 * s]), mat('#fff0c8', .8), KONTUR * .7)


def jakob(pose='stehen'):
    g = Gruppe('jakob')
    fuesse(g)
    koerper(g, '#f6e3b8', '#d2452f', None, breit=1.14, guertel='#6b4327')
    m = (0, -.02, 1.40)
    kopf(g, m, HAUT[1], '#4a2a18', '#5a341f', brauen='#3a2012', r=.40, froh=1.5)
    for i, (h, rr) in enumerate(((.20, .37), (.28, .32))):
        g.dazu(ring((0, 0, m[2] + h), rr, .075, (math.radians((-7, 6)[i]), math.radians((5, -5)[i]), 0)), mat(('#ffd9a0', '#f0a94e')[i], .8))
    g.dazu(kugel((0, .0, m[2] + .31), (.35, .35, .17)), mat('#ffd9a0', .8))
    if pose == 'angriff':
        for q in (-1, 1):
            arm(g, (q * .32, -.02, .97), (q * .58, -.30, .92), (q * .34, -.70, .96), '#d2452f', HAUT[1], .135)
    else:
        for q in (-1, 1):
            arm(g, (q * .32, -.02, .97), (q * .56, -.12, .78), (q * .46, -.40, .96), '#d2452f', HAUT[1], .13)
    return g


def isaak(pose='stehen'):
    g = Gruppe('isaak')
    fuesse(g)
    koerper(g, '#fff3d6', '#16a3a0', None, breit=1.08, guertel='#7a4624')
    m = (0, -.02, 1.38)
    kopf(g, m, HAUT[1], '#a8a49c', '#d3d0c8', brauen='#8f8b82', r=.38)
    tuch(g, m, .38, '#6fd8cc', lang=.5, band='#fff8e8')  # türkis: von oben sofort anders als Moses weißes Haar
    g.dazu(kugel((0, 0, m[2] + .41), (.22, .22, .065)), mat('#6fd8cc', .8), 0)
    if pose == 'angriff':
        a = arm(g, (.29, -.02, .97), (.48, -.10, 1.30), (.24, -.18, 1.86), '#16a3a0', HAUT[1], .11)
        b = arm(g, (-.29, -.02, .97), (-.48, -.10, 1.30), (-.24, -.18, 1.86), '#16a3a0', HAUT[1], .11)
        krug(g, (0, -.20, 1.86), .85)
    else:
        arm(g, (.29, -.02, .92), (.42, -.22, .66), (.15, -.50, .62), '#16a3a0', HAUT[1], .11)
        arm(g, (-.29, -.02, .92), (-.42, -.22, .66), (-.15, -.50, .62), '#16a3a0', HAUT[1], .11)
        krug(g, (0, -.52, .52), .72)
    return g


def kamm():
    """Wellenkamm, der fliegt: breite Sichel mit Schaumkrone."""
    g = Gruppe('kamm'); q = random.Random(5)
    def wand(u, v):
        a = math.radians(-62 + 124 * u); s = math.sin(math.pi * u) ** .5; w = v * 1.35 * math.pi / 2
        h = .80 * s * math.sin(min(w, math.pi / 2)) - (.18 * s * max(0, w - math.pi / 2)); rr = .92 + .42 * s * (1 - math.cos(w)) * .8
        return Vector((rr * math.sin(a), -rr * math.cos(a) + .75, h + .02))
    g.dazu(flaeche(wand, 40, 12, .12), mat('#35b9f2', .12, leucht=.18), KONTUR * 1.3)
    for i in range(13):
        u = .08 + .84 * i / 12
        g.dazu(kugel(wand(u, .93) + Vector((0, 0, .04)), q.uniform(.11, .17) * (.6 + .6 * math.sin(math.pi * u)), 18), mat('#f2fcff', .5, leucht=.45), KONTUR)
    for i in range(7):
        a = math.radians(q.uniform(-50, 50)); rr = q.uniform(1.25, 1.6)
        g.dazu(kugel((rr * math.sin(a), -rr * math.cos(a) + .75, q.uniform(.1, .7)), q.uniform(.05, .09), 14), mat('#35b9f2', .12, leucht=.18), KONTUR * .8)
    return g


def krug(g, p, s=1.0, f='#e2502a'):
    x, y, z = p
    g.dazu(drehkoerper([(.12 * s, 0), (.24 * s, .12 * s), (.29 * s, .30 * s), (.20 * s, .50 * s), (.11 * s, .58 * s), (.16 * s, .68 * s)], p=p), mat(f, .6))
    g.dazu(ring((x, y, z + .30 * s), .288 * s, .024), mat('#ffe2a6', .6), 0)
    g.dazu(ring((x, y, z + .67 * s), .14 * s, .035 * s), mat(f, .6), KONTUR * .8)
    for q in (-1, 1):
        g.dazu(rohr([(x + q * .13 * s, y, z + .60 * s), (x + q * .31 * s, y, z + .56 * s), (x + q * .25 * s, y, z + .40 * s)], [.03 * s] * 3), mat(f, .7), KONTUR * .8)


def manna(saat=0):
    """Manna: drei goldene Brotfladen mit Kerben, warm leuchtend."""
    g = Gruppe('manna')
    q = random.Random(saat)
    for x, y, z, s in ((-.17, .03, .10, 1.0), (.18, .0, .11, 1.0), (.0, -.05, .29, 1.05)):
        g.dazu(kugel((x, y, z), (.25 * s, .20 * s, .125 * s), 28, (0, 0, q.uniform(-.4, .4))), mat('#f7bd58', .55, leucht=.22), KONTUR * 1.2)
        for k in (-1, 0, 1):
            g.dazu(rohr([(x + k * .10 - .03, y - .11, z + .092), (x + k * .10 + .03, y + .07, z + .118)], [.020, .020]), mat('#fff3cf', .7, leucht=.4), 0)
    return g


def flaches(farbe, leucht=0.0, alpha=1.0):
    m = bpy.data.materials.new('fl')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o, mi, t, e = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeEmission')
    e.inputs[0].default_value, e.inputs[1].default_value = lin(farbe), 1 + leucht
    mi.inputs[0].default_value = alpha
    l.new(t.outputs[0], mi.inputs[1]); l.new(e.outputs[0], mi.inputs[2]); l.new(mi.outputs[0], o.inputs[0])
    return m


from modelle import lin  # noqa


def scheibe(x, y, r0, r1, farbe, alpha=1.0, z=.012, a0=0, a1=360):
    v, f = [], []
    n = 72
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        v += [(x + r0 * math.cos(a), y + r0 * math.sin(a), z), (x + r1 * math.cos(a), y + r1 * math.sin(a), z)]
    for i in range(n):
        f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    ob = M._netz('scheibe', v, f)
    ob.data.materials.append(flaches(farbe, 0, alpha))
    ob.visible_shadow = False
    ob.visible_diffuse = False
    return ob


def wasserstoss(x, y, richtung, weite=2.6):
    """Eine breite, sich brechende Welle mit Schaumkrone, dahinter flaches Wasser und Tropfen."""
    g = Gruppe('welle')
    blau, tief, hell = mat('#35b9f2', .12, leucht=.18), mat('#1f8fd6', .15, leucht=.12), mat('#f2fcff', .5, leucht=.45)
    br = 40
    def spur(u, v):
        a = math.radians((-br + 2 * br * u) * (.45 + .55 * v))
        r = .55 + (weite - .5) * v
        return Vector((r * math.sin(a), -r * math.cos(a), .05 + .05 * math.sin(v * 14) + .10 * v))
    g.dazu(flaeche(spur, 24, 20, .05), mat('#7fd6fa', .15, leucht=.25), KONTUR)
    def wand(u, v):
        a = math.radians(-br * 1.12 + 2.24 * br * u)
        s = math.sin(math.pi * u) ** .55
        w = v * 1.35 * math.pi / 2
        h = .95 * s * math.sin(min(w, math.pi / 2)) - (.20 * s * max(0, w - math.pi / 2))
        r = weite + .16 + .55 * s * (1 - math.cos(w)) * .75
        return Vector((r * math.sin(a), -r * math.cos(a), h + .02))
    g.dazu(flaeche(wand, 44, 14, .12), blau, KONTUR * 1.3)
    q = random.Random(5)
    for i in range(17):  # Schaumkrone
        u = .07 + .86 * i / 16
        p = wand(u, .93)
        g.dazu(kugel(p + Vector((0, 0, .04)), q.uniform(.13, .20) * (.6 + .6 * math.sin(math.pi * u)), 18), hell, KONTUR)
    for i in range(14):
        a, r = math.radians(q.uniform(-br, br)), weite + q.uniform(.6, 1.35)
        g.dazu(kugel((r * math.sin(a), -r * math.cos(a), q.uniform(.15, 1.0)), q.uniform(.05, .12), 14), blau if i % 3 else hell, KONTUR * .8)
    g.setzen(x, y, 0, richtung)
    return g


def brunnen():
    g = Gruppe('brunnen')
    q = random.Random(2)
    for lage in range(2):
        for i in range(10):
            a = 2 * math.pi * (i + .5 * lage) / 10
            g.dazu(quader((.62 * math.cos(a), .62 * math.sin(a), .13 + .24 * lage), (.40, .24, .23), .06, (0, 0, a + math.pi / 2)), mat(q.choice(['#c9b08a', '#b99c74', '#d8c19c']), .9))
    s = drehkoerper([(.56, .30), (.56, .31)], p=(0, 0, 0))
    g.dazu(s, mat('#36b4e8', .12, leucht=.2), 0)
    return g
