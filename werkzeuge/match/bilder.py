# Rendert die Spielbilder fürs Match (assets/match/). Aufruf je Teil: python bilder.py mose|paulus|dinge|boden <Arbeitsordner> [einzelne Dinge]
# Danach: python packen.py <Arbeitsordner>. Mose, Paulus und die Welle selbst zeichnet das Spiel live als 3D-Modell (netz.py),
# von ihnen gibt es hier nur je ein Bild fürs Menü und den Angriffsknopf.
import sys
TEIL, AUS = sys.argv[1], sys.argv[2]
import figuren as F
from figuren import *  # noqa
import math, os, random
os.makedirs(AUS, exist_ok=True)
E = math.radians(52)
PX = 95  # Bildpunkte je Einheit (Figuren: 150)
FB, FH, FHOCH = 510, 620, .80  # Bild einer Figur vor dem Zuschneiden; FHOCH = Bildmitte über dem Boden


def buehne(b, h, hoch, proben=24):
    leeren(); einstellen(b, h, proben); welt('#ffe9c4', .70)
    licht('SUN', (-4.5, -3.5, 12), (0, 0, 0), 3.0, '#fff0d0', .10); licht('SUN', (6, -9, 7), (0, 0, 0), .6, '#dfe8ff', .4)
    kamera((0, -40 * math.cos(E), 40 * math.sin(E) + hoch), (0, 0, hoch), ortho=max(b, h) / PX)


def figur(name):
    """Stehende Figur von vorne für die Auswahl im Menü. Im Spiel laufen die 3D-Modelle aus netz.py."""
    global PX
    PX = 150; buehne(FB, FH, FHOCH); getattr(F, name)('stehen').setzen(0, 0, 0, 0); rendern(f'{AUS}/{name}.png')


def ding(name, b, h, hoch, bau, proben=32, fein=1):
    global PX
    if sys.argv[3:] and name not in sys.argv[3:]: return
    PX = 95 * fein  # fein: Schüsse wachsen mit dem Riesen mit, deshalb mehr Bildpunkte
    buehne(int(b * fein), int(h * fein), hoch, proben); bau(); rendern(f'{AUS}/{name}.png'); PX = 95


def fels(saat):
    g = Gruppe('fels')
    T.block(g, (0, .1, -.02), .95, .72, 1.25, saat, '#c9834c', .62, .034); T.block(g, (.72, -.28, -.02), .60, .50, .80, saat + 4, '#d8945a', .66, .034); T.block(g, (-.70, -.25, -.02), .55, .5, .58, saat + 9, '#e2a368', .66, .034)
    return g


def busch(k):
    g = Gruppe('busch'); r = random.Random(k)
    for lage, (n, rad, z) in enumerate(((10, .72, .32), (6, .36, .52))):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * lage) / n
            g.dazu(kugel((rad * math.cos(a), rad * math.sin(a), z + r.uniform(-.04, .08)), (.40, .38, .38), 20), mat(r.choice(['#4f9a4a', '#5eac52', '#458c46']), .9), .032)
    for i in range(7):
        a = r.uniform(0, 6.28); d = r.uniform(.2, .8)
        g.dazu(kugel((d * math.cos(a), d * math.sin(a) - .1, .86 - .35 * d), .06, 12), mat('#ffb23f', .5), .014)
    return g


def saeule():
    g = Gruppe('saeule'); q = random.Random(3)
    g.dazu(drehkoerper([(.62, 0), (.50, .25), (.44, .7), (.50, 1.1), (.40, 1.42), (.10, 1.5)], 7, .06), mat('#35b9f2', .12, leucht=.2), KONTUR * 1.2)
    for z, n, rad, gr in ((.08, 9, .58, .15), (1.42, 7, .34, .19)):
        for i in range(n):
            a = 2 * math.pi * i / n + z
            g.dazu(kugel((rad * math.cos(a), rad * math.sin(a), z + q.uniform(-.03, .06)), q.uniform(.8, 1.15) * gr, 16), mat('#f2fcff', .5, leucht=.45), KONTUR)
    g.dazu(kugel((0, 0, 1.55), .22, 16), mat('#f2fcff', .5, leucht=.45), KONTUR)


def sturmwolke(k):
    q = random.Random(k); teile = []
    for i in range(9):
        a = 2 * math.pi * i / 9; teile.append(kugel((.48 * math.cos(a), .42 * math.sin(a), .5 + q.uniform(-.1, .15)), q.uniform(.38, .5), 18))
    teile.append(kugel((0, 0, .75), .5, 18))
    g = Gruppe('sturm'); g.dazu(T.verschmelzen(teile, .05, 5), mat(('#fff0cf', '#f4d9a8')[k % 2], 1, weich=.25), .028)


if TEIL in ('mose', 'paulus'):
    figur(TEIL)
elif TEIL == 'dinge':
    for i in (0, 1): ding(f'fels{i}', 300, 250, .45, lambda: fels((3, 12)[i]).setzen(0, 0, 0, (0, 14)[i], 1.0))
    for i in (0, 1): ding(f'busch{i}', 260, 230, .4, lambda: busch(i + 2).setzen(0, 0))
    ding('palme', 420, 400, 1.35, lambda: T.palme().setzen(0, 0, 0, 20, 1.0))
    ding('zelt', 250, 230, .5, lambda: T.zelt().setzen(0, 0, 0, -18, .92))
    ding('saeule', 160, 190, .65, saeule)
    ding('manna', 110, 100, .16, lambda: manna(5).setzen(0, 0, 0, 0, 1.25))
    for i in (0, 1): ding(f'sturm{i}', 210, 210, .5, lambda: sturmwolke(i))
    ding('welle', 260, 230, .3, lambda: kamm().setzen(0, 0, 0, 180), fein=1.5)
    def h():
        g = Gruppe('h'); hering(g, (-.08, 0, .0), (1, 0, 0), 1.45)
    ding('hering', 130, 60, 0, h, fein=2)
elif TEIL == 'boden':
    # ganze Karte samt Rand: 30 Einheiten breit, Mitte = Kartenmitte. Alles, was hier drauf ist, verdeckt niemanden.
    PX = 44
    WE = 30.0
    b = int(WE * PX); hh = int(WE * math.sin(E) * PX)
    leeren(); einstellen(b, hh, 20); welt('#ffe9c4', .55)
    licht('SUN', (-4.5, -3.5, 12), (0, 0, 0), 2.55, '#fff0d0', .10); licht('SUN', (6, -9, 7), (0, 0, 0), .55, '#dfe8ff', .4)
    kamera((0, -60 * math.cos(E), 60 * math.sin(E)), (0, 0, 0), ortho=WE)
    m = bpy.data.materials.new('sand'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; p.inputs['Roughness'].default_value = 1
    tc = n.new('ShaderNodeNewGeometry'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .22; no.inputs['Detail'].default_value = 1.5
    rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
    e[0].position, e[0].color = .43, lin('#dfa866'); e[1].position, e[1].color = .455, lin('#e8b87a'); x = e.new(.57); x.color = lin('#e8b87a'); x = e.new(.595); x.color = lin('#efc78f')
    l.new(tc.outputs['Position'], no.inputs['Vector']); l.new(no.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], p.inputs['Base Color'])
    bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(m)
    q = random.Random(7)
    for i in range(60):
        x, y = q.uniform(-13, 13), q.uniform(-13, 13); w = q.uniform(.5, 1.0); g = Gruppe('r')
        if i % 2: g.dazu(rohr([(x - w, y, 0), (x - w * .3, y + .09, 0), (x + w * .3, y - .03, 0), (x + w, y + .06, 0)], [.01, .045, .045, .01]), mat('#d29a58', 1), 0)
        else:
            for k in range(3): g.dazu(kugel((x + q.uniform(-.35, .35), y + q.uniform(-.3, .3), .03), (q.uniform(.07, .14), q.uniform(.06, .1), .06), 14), mat('#b98048', 1), .015)
    # Rand aus Felsen rund um die Karte (24 x 24), niedrig und dicht, damit klar ist, wo Schluss ist
    i = 0
    for seite in range(4):
        t = -12.6
        while t < 12.8:
            s = q.uniform(.75, 1.15); d = 12.95 + q.uniform(0, .35)
            x, y = ((t, d), (d, -t), (-t, -d - .1), (-d, t))[seite]
            g = Gruppe('rand'); T.block(g, (0, 0, -.02), 1.0 * s, .8 * s, q.uniform(.45, .85), 20 + i, q.choice(['#c9834c', '#d8945a', '#e2a368']), .66, .034); g.setzen(x, y, 0, q.uniform(-20, 20)); i += 1
            t += 1.55 * s
    for x, y, s, r in ((-13.6, 13.9, 1.2, 20), (13.8, 13.6, 1.1, 200), (14.2, -13.0, 1.0, 90)): T.palme().setzen(x, y, 0, r, s)
    rendern(f'{AUS}/boden.png')
print('FERTIG', TEIL)
