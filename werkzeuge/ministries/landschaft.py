# Landschaft für Kartenhintergründe im Freien: Himmel, Wolken, Hügel, Berge, Bäume, Gras.
from bau import *


def himmel(stufen, staerke=1.0):
    """Himmelskuppel mit Farbverlauf. stufen = [(Höhe 0…1 über dem Horizont, Farbe), …]. Wirft keinen Schatten."""
    m = bpy.data.materials.new('himmel'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o, e, tc, sep, r = (n.new('ShaderNode' + k) for k in ('OutputMaterial', 'Emission', 'TexCoord', 'SeparateXYZ', 'ValToRGB'))
    l.new(tc.outputs['Generated'], sep.inputs[0]); l.new(sep.outputs[2], r.inputs[0]); l.new(r.outputs[0], e.inputs[0]); l.new(e.outputs[0], o.inputs[0])
    el = r.color_ramp.elements
    while len(el) < len(stufen):
        el.new(.5)
    for x, (h, f) in zip(el, sorted(stufen)):
        x.position = .5 + h * .5
    for x, (h, f) in zip(sorted(el, key=lambda x: x.position), sorted(stufen)):
        x.color = lin(f)
    e.inputs[1].default_value = staerke
    k = kugel((0, 0, 0), 120, m, fein_=5, linie=False)
    k.visible_shadow = False
    k.visible_diffuse = False


def wolke(p, s, saat=0, farbe='#ffffff', leucht=.55):
    """Dicke runde Wolke, unten flach."""
    q = random.Random(saat)
    m = stoff(farbe, .95, leucht=leucht)
    with ort(*p, gross=s), gruppe():
        for i, (x, z, r) in enumerate(((0, .28, .62), (-.62, .10, .44), (.66, .12, .48), (-1.08, -.04, .28), (1.16, -.02, .30), (.28, .46, .46), (-.32, .40, .42))):
            kugel((x + q.uniform(-.06, .06), q.uniform(-.1, .1), z), (r, r * .7, r * .82), m, fein_=4, linie=False)


def deckt(ob):
    """Ohne eigene Kontur, verdeckt aber Linien dahinter bzw. darunter (sonst scheinen Stämme durch den Boden)."""
    if 'ohnelinie' in ob:
        del ob['ohnelinie']
    ob['gr'] = ob['nr'] = 0
    return ob


def boden(fn, farbe, x=(-60, 60), y=(-12, 90), **kw):
    """Gewellter Wiesenboden, Höhe fn(x, y)."""
    return deckt(flaeche(lambda u, v: ((lambda a, b: (a, b, fn(a, b)))(x[0] + (x[1] - x[0]) * u, y[0] + (y[1] - y[0]) * v * v)), 120, 90, stoff(farbe, .95, fleck=.10, skala=.8), .02, linie=False, **kw))


def berg(y, hoehe, farbe, saat=0, breite=70, leucht=.35, schnee=None, spitze=0.0):
    """Bergkette als flache Kulisse; schnee = Farbe der Kappe auf dem höchsten Gipfel."""
    q = random.Random(saat)
    ph = [q.uniform(0, 6.28) for _ in range(5)]
    def h(x):
        w = sum(a * math.sin(x * f + p) for a, f, p in zip((.30, .20, .10, .05, .03), (.09, .19, .43, .9, 1.7), ph))
        return hoehe * (.58 + w)
    n = 220
    um = [(-breite, -6), (breite, -6)] + [(breite - 2 * breite * i / n, h(breite - 2 * breite * i / n)) for i in range(n + 1)]
    platte(um, .2, stoff(farbe, .95, leucht=leucht), (0, y, 0), fase=0, linie=False)


def gipfel(p, b, h, farbe, schnee='#fff4ea', leucht=.35):
    """Einzelner großer Berg mit Schneekappe, flache Kulisse."""
    def rand_(t):   # t 0…1 von links nach rechts
        s = 1 - abs(2 * t - 1)
        return h * (s ** 1.35) * (.94 if s < .9 else .92 + .02 * math.sin(t * 90))
    n = 60
    pts = [(-b + 2 * b * i / n, rand_(i / n)) for i in range(n + 1)]
    platte([(b, -4)] + pts[::-1] + [(-b, -4)], .2, stoff(farbe, .95, leucht=leucht), p, fase=0, linie=False)
    kap = [(x, z) for x, z in pts if z > h * .60]
    zack = [(kap[0][0] + (kap[-1][0] - kap[0][0]) * i / 10, h * (.60 + (.10 if i % 2 else -.015))) for i in range(1, 10)]
    platte(kap[::-1] + zack, .2, stoff(schnee, .9, leucht=leucht + .15), (p[0], p[1] - .3, p[2]), fase=0, linie=False)


def baum(p, s, F, saat=0, frucht=None, laub_=None, stamm='#7a4f2c'):
    """Runder Obstbaum mit dichtem Laub und Früchten."""
    q = random.Random(saat)
    m = laub_ or F['blatt']
    with ort(*p, gross=s):
        with gruppe():
            rohr([(0, 0, 0), (.05, 0, .5), (-.02, 0, 1.0)], [.15, .11, .09], stoff(stamm, .9, fleck=.1), 12)
            rohr([(.02, 0, .7), (.28, 0, 1.15)], [.07, .05], stoff(stamm, .9), 8); rohr([(.02, 0, .75), (-.28, 0, 1.2)], [.07, .05], stoff(stamm, .9), 8)
        with gruppe():
            for i, (x, z, r) in enumerate(((0, 1.75, .72), (-.52, 1.40, .52), (.54, 1.42, .52), (.05, 1.28, .5))):
                busch((x, .04 * i, z), (r, r * .9, r * .86), m, saat * 10 + i, 170, .19, .11, '#3f7d33')
            for i in range(14 if frucht else 0):
                a, z = q.uniform(3.4, 6.0), q.uniform(-.5, .8)
                k = math.sqrt(1 - z * z)
                kugel((.92 * k * math.cos(a), .70 * k * math.sin(a), 1.52 + .56 * z), .075, frucht, fein_=2, fein=False)


def gras(p, F, n=9, h=.22, saat=0, m=None):
    q = random.Random(saat)
    li = [((p[0] + q.uniform(-.08, .08), p[1] + q.uniform(-.05, .05), p[2]), (q.uniform(-.6, .6), q.uniform(-.3, .1), 1), h * q.uniform(.7, 1.2), .035, .6) for _ in range(n)]
    laub(li, m or F['blatt2'])
