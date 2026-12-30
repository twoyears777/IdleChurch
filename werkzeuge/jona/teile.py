# Bausteine fürs 48-h-Event „Jona und der große Fisch“ (1.33.0): Farben, Sturm-Licht, Wasser mit Gischt, Planken, Sturmlaterne,
# Netz, Comic-Fisch, der große Wal und Leute. Gleicher wuchtiger Comic-Look wie Babel/Arche – Grundformen, Materialien und
# Kamera kommen per Import aus werkzeuge/arche/ (bausteine.py, bilder.py, wimmel_figuren.py). Benutzt von bilder.py.
import math
import os
import random
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import bausteine as A
import bilder as B
import wimmel_figuren as WF
from bilder import farbe, F as F_ARCHE, lampe, klotz, fass, kiste, feuer, kreuz, fenster, schindeldach, waende  # noqa
from bausteine import bpy, Vector, Matrix, Euler, noise, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, lin, licht, rendern, bogen, rahmen  # noqa

FARBEN = {
    'wal': ('#1b4c9e', '#3f92ea', '#b8e8ff'), 'wal2': ('#163f88', '#2f76d0', '#9ed6ff'), 'bauch': ('#e2d2bc', '#fff8ea', '#ffffff'),
    'rille': ('#b49c80', '#dcc6a4', '#f4e4c8'), 'zunge': ('#a83a58', '#f0708c', '#ffc4d0'),
    'petrol': ('#0c4a5a', '#1f93a2', '#a0f2ff'), 'petrol2': ('#0a3c4a', '#177684', '#82dcec'), 'tuerkis': ('#11726c', '#38c6b2', '#bcfff0'),
    'planke': ('#6e4428', '#b98450', '#ffd9a0'), 'planke2': ('#5a361e', '#9c6a3e', '#f0c48c'), 'planke3': ('#80562f', '#d29e62', '#ffe8b8'),
    'treibholz': ('#6a5c54', '#ab9c8c', '#f0e6d6'), 'messing': ('#9a6410', '#f4bc3a', '#fff2aa'), 'eisen': ('#22263a', '#4a536e', '#a8b4d4'),
    'fels': ('#3c4560', '#7e8aa8', '#d6e2f6'), 'fels2': ('#4a4b62', '#9297ac', '#e6eaf6'), 'sand': ('#b38c58', '#ebcb90', '#fff4d0'),
    'weiss': ('#a9b6c8', '#f8f6f0', '#ffffff'), 'segel': ('#c2a276', '#fbe8c4', '#ffffff'), 'seil': ('#a8803c', '#e8c47a', '#fff0b8'),
    'rizinus': ('#1c5e34', '#47a84a', '#c6f27c'), 'rizinus2': ('#15502d', '#3a903f', '#aade6a'), 'stiel': ('#741c2a', '#c23c46', '#ff9c92'),
    'tang': ('#1d4a2a', '#4a8c3a', '#ace46a'), 'seepocke': ('#7e786e', '#c8bea8', '#eee4d0'), 'koralle': ('#b0365a', '#ff6e8e', '#ffd0dc'),
    'orange': ('#b8521c', '#ff9430', '#ffd690'), 'zitrone': ('#c98a1a', '#ffd23c', '#fff4b0'), 'qualle': ('#8a3c9e', '#d07ae6', '#ffd8ff'),
    'moewe': ('#b6bccc', '#ffffff', '#ffffff'), 'moewe2': ('#5c6680', '#9aa4bc', '#e4eaf6'),
}
NACHT = '#1a2148'  # dunkles Blau für Augen und Münder


def F(n):
    if n in FARBEN:
        return farbe(*FARBEN[n])
    return F_ARCHE(n)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m), True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    return ob


def dicht(g, p, r, m):
    return A.dazu(g, rohr(p, r, 6), F(m), True)


def einhaengen(g, teil, ort=(0, 0, 0), dreh=(0, 0, 0), gross=1.0):
    """Fertige Untergruppe (Fisch, Wal, Figur) an die Gruppe g hängen: Ort, Drehung (Grad, XYZ), Größe."""
    teil.leer.location = ort
    teil.leer.rotation_euler = tuple(math.radians(w) for w in dreh)
    teil.leer.scale = (gross * teil.leer.scale[0],) * 3
    teil.leer.parent = g.leer
    return teil


# ---------- Bühne: Sturm-Dämmerung, aber hell genug ----------
def sturmhimmel():
    """Welt-Hintergrund (nur fürs Umgebungslicht): warmes Leuchten am Horizont, oben Petrol – kühle Schatten, warme Kanten."""
    w = bpy.data.worlds.new('sturm')
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    hg = t.nodes['Background']
    c, sep = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(c.outputs['Generated'], sep.inputs[0])
    t.links.new(A.rampe(t, sep.outputs[2], [(0, '#f0b27a'), (.10, '#a8c4c0'), (.22, '#5f98a8'), (.36, '#3a6a88'), (.55, '#26446a')]), hg.inputs[0])
    hg.inputs[1].default_value = .66


def anfang(b, h, proben):
    A.anfang(b, h, proben)
    sturmhimmel()
    if os.environ.get('VORSCHAU'):
        bpy.context.scene.render.resolution_percentage = 50


def lichter(r, kalt=1.0):
    """Klares Hauptlicht (cremeweiß), türkises Fülllicht, kühle Sturmkante von hinten."""
    licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 350 * r * r, '#fff0dc', 1.6 * r)
    licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 125 * r * r * kalt, '#86d2ea', 4 * r)
    licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 300 * r * r * kalt, '#a6eaff', 1.5 * r)


def boden_weg():
    """Unsichtbarer Boden: schneidet alles unter z = 0 ab (Wasser-Unterseiten, eingegrabene Rümpfe)."""
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.004))
    o = bpy.context.object
    o.is_holdout = True
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


# ---------- Wasser ----------
def wasser(g, rx, ry, x=0.0, y=0.0, z=.02, saat=1, gischt=True, kamm=True, n=72):
    """Wasserfläche in Ringen (Petrol am Rand, Türkis innen), Glanzstreifen, Wellenkämme und weiße Gischt am Rand."""
    q = random.Random(saat)

    def rand(w, k=1.0):
        r = 1 + .07 * math.sin(3 * w + saat) + .04 * math.sin(5 * w + 2 * saat)
        return Vector((x + rx * r * k * math.cos(w), y + ry * r * k * math.sin(w), 0))
    for k, dz, f in ((1.0, 0, '#1a7290'), (.84, .004, '#2596b0'), (.60, .008, '#3cb8c8'), (.30, .012, '#64d0da')):
        A.dazu(g, _netz('w', [(p.x, p.y, z + dz) for p in (rand(2 * math.pi * i / n, k) for i in range(n))], [tuple(range(n))]), A.mat(f, .28))
    for i in range(5):  # Glanzstreifen
        w, k = q.uniform(0, 6.28), q.uniform(.25, .7)
        p = rand(w, k)
        A.dazu(g, kugel((p.x, p.y, z + .016), (rx * q.uniform(.10, .18), ry * .035, .01), 14), A.mat('#e8fdff', .3, leucht=.45), True)
    if kamm:  # kleine Wellenkämme: weißer Bogen auf dem Wasser
        for i in range(4):
            w, k = q.uniform(0, 6.28), q.uniform(.4, .8)
            p = rand(w, k)
            b = rx * q.uniform(.12, .2)
            dicht(g, [(p.x - b, p.y, z + .02), (p.x, p.y - .02, z + .06), (p.x + b, p.y, z + .02)], [.012, .035, .012], 'weiss')
    if gischt:  # Schaumrand: dicker Wulst und Bläschen genau am Rand
        sch = A.mat('#f2fcff', .45)
        pts = [rand(2 * math.pi * i / 96, 1.0) + Vector((0, 0, z + .03)) for i in range(97)]
        A.dazu(g, rohr(pts, [.06 * (1 + .4 * math.sin(i * 1.7) ** 2) for i in range(97)], 6), sch, True)
        for i in range(n // 2):
            w = 2 * math.pi * (i + q.uniform(-.3, .3)) / (n // 2)
            p, r = rand(w, q.choice((.95, 1.04, 1.08))), q.uniform(.045, .085)
            A.dazu(g, kugel((p.x, p.y, z + .02), (r * 1.4, r * 1.1, r * .6), 12), sch, True)


def gischtring(g, rx, ry, x=0.0, y=0.0, z=.02, n=26, saat=3, dick=1.0):
    """Weißer Schaumkranz, wo etwas aus dem Wasser ragt: dicker Wulst und ein paar Bläschen."""
    q = random.Random(saat)
    sch = A.mat('#f2fcff', .45)
    pts = [(x + rx * (1 + .05 * math.sin(5 * w)) * math.cos(w), y + ry * (1 + .05 * math.sin(5 * w)) * math.sin(w), z + .03 * dick) for w in (2 * math.pi * i / 48 for i in range(49))]
    A.dazu(g, rohr(pts, [.065 * dick * (1 + .35 * math.sin(7 * i * .13)) for i in range(49)], 6), sch, True)
    for i in range(n):
        w = 2 * math.pi * (i + q.uniform(-.25, .25)) / n
        r = q.uniform(.05, .09) * dick
        k = q.choice((.9, 1.08, 1.15))
        A.dazu(g, kugel((x + rx * k * math.cos(w), y + ry * k * math.sin(w), z + r * .4), (r * 1.3, r * 1.1, r * .7), 12), sch, True)


def wellenberg(g, rx, ry, h, x=0.0, y=0.0, saat=2, schaum=True):
    """Gewölbter Wasserberg (eigene Welle): oben hell türkis, Rand dunkler, weißer Schaumrand und Glanz."""
    q = random.Random(saat)
    nk, nw = 10, 64
    v, f = [(x, y, h)], []

    def rr(w):
        return 1 + .06 * math.sin(3 * w + saat) + .035 * math.sin(7 * w + 2 * saat)
    for i in range(1, nk + 1):
        k = i / nk
        for j in range(nw):
            w = 2 * math.pi * j / nw
            v.append((x + rx * k * rr(w) * math.cos(w), y + ry * k * rr(w) * math.sin(w), h * (1 - k ** 2.2) + .01))
    for j in range(nw):
        f.append((0, 1 + j, 1 + (j + 1) % nw))
    for i in range(nk - 1):
        for j in range(nw):
            a, b = 1 + i * nw + j, 1 + i * nw + (j + 1) % nw
            f.append((a, b, b + nw, a + nw))
    ob = _netz('welle', v, f)
    A.dazu(g, ob, farbe('#1a86a6', '#62d8e6', '#e6ffff', 0, .25), True)
    for i in range(6):
        w, k = q.uniform(0, 6.28), q.uniform(.3, .75)
        A.dazu(g, kugel((x + rx * k * math.cos(w), y + ry * k * math.sin(w), h * (1 - k ** 2.2) + .03), (rx * q.uniform(.08, .14), ry * .04, .012), 14), A.mat('#f0feff', .3, leucht=.5), True)
    if schaum:
        gischtring(g, rx * .99, ry * .99, x, y, 0, 34, saat + 1, 1.2)


def spritzer(g, p, s=1.0, saat=2, n=7):
    """Ein paar Tropfen, die hochspritzen."""
    q = random.Random(saat)
    m = F('weiss')
    for i in range(n):
        w = 2 * math.pi * i / n + q.uniform(-.3, .3)
        r = q.uniform(.2, .45) * s
        h = q.uniform(.15, .45) * s
        A.dazu(g, kugel((p[0] + r * math.cos(w), p[1] + r * math.sin(w) * .6, p[2] + h), (.05 * s, .05 * s, .07 * s), 10), m, True)


# ---------- Holz, Seil, Laterne ----------
def planken(g, x0, x1, y0, y1, z, dick=.12, saat=0, laengs=False):
    """Steg-/Deckplanken mit kleinen Fugen. laengs=False: Planken laufen quer (in X), Fugen in Y-Richtung."""
    q = random.Random(saat)
    n = max(2, round((y1 - y0 if not laengs else x1 - x0) / .30))
    l = {'planke': [], 'planke3': [], 'planke2': []}
    for i in range(n):
        f = ('planke', 'planke3', 'planke2')[(i + q.randrange(2)) % 3]
        if laengs:
            b = (x1 - x0) / n
            l[f].append(((x0 + (i + .5) * b, (y0 + y1) / 2, z - dick / 2 + q.uniform(-.01, .01)), (b * .94, y1 - y0, dick), (0, 0, q.uniform(-.008, .008))))
        else:
            b = (y1 - y0) / n
            l[f].append((((x0 + x1) / 2 + q.uniform(-.04, .04), y0 + (i + .5) * b, z - dick / 2 + q.uniform(-.01, .01)), (x1 - x0, b * .94, dick), (0, 0, q.uniform(-.008, .008))))
    for f, k in l.items():
        if k:
            block(g, k, f, .03)


def pfahl(g, x, y, z0, z1, r=.10, seil=True, m='planke2'):
    dicht(g, [(x, y, z0), (x, y, z1)], [r, r * .92], m)
    A.dazu(g, kugel((x, y, z1), (r * .92, r * .92, r * .35), 14), F('planke3'), True)
    if seil:
        for i in range(2):
            A.dazu(g, ring((x, y, z1 - .16 - i * .06), r * 1.05, .028), F('seil'), True)


def seilrolle(g, x, y, z, r=.22, n=4):
    for i in range(n):
        A.dazu(g, ring((x, y, z + .035 + i * .05), r - i * .025, .04), F('seil'), True)


def sturmlaterne(g, x, y, z, s=1.0, watt=14, haken=True, farbe_='rot'):
    """Sturmlaterne: dicker gelber Glaskolben im Drahtkorb, rote Kappe und Fuß, Henkel oben."""
    A.dazu(g, drehkoerper([(.15 * s, 0), (.16 * s, .03 * s), (.13 * s, .07 * s)], p=(x, y, z - .21 * s)), F(farbe_), True)
    A.dazu(g, drehkoerper([(.10 * s, 0), (.135 * s, .10 * s), (.135 * s, .22 * s), (.10 * s, .32 * s)], p=(x, y, z - .16 * s)), A.mat('#ffc22e', .4, leucht=1.6), True)
    A.dazu(g, kugel((x, y - .055 * s, z - .01 * s), (.06 * s, .06 * s, .095 * s), 16), A.mat('#fff3a8', .4, leucht=2.0), True)
    for i in range(4):
        w = math.pi / 4 + i * math.pi / 2
        dicht(g, [(x + .15 * s * math.cos(w), y + .15 * s * math.sin(w), z - .16 * s), (x + .155 * s * math.cos(w), y + .155 * s * math.sin(w), z), (x + .15 * s * math.cos(w), y + .15 * s * math.sin(w), z + .16 * s)], [.016 * s] * 3, 'eisen')
    A.dazu(g, drehkoerper([(.17 * s, 0), (.16 * s, .035 * s), (.08 * s, .13 * s), (.045 * s, .17 * s)], p=(x, y, z + .155 * s)), F(farbe_), True)
    if haken:
        A.dazu(g, ring((x, y, z + .40 * s), .09 * s, .018 * s, (math.pi / 2, 0, 0)), F('eisen'), True)
    l = licht('POINT', (x, y - .25 * s, z), (0, 0, 0), watt * s, '#ffb03a', .12)
    l.parent = g.leer


def tuer(g, x, y, z, b, h, m='planke2'):
    """Rundbogentür mit Holzrahmen und warmem Licht von innen."""
    A.dazu(g, A.platte(bogen(x, z - .02, b + .18, h + .14), y - .02, .14, .03), F(m), True)
    A.dazu(g, A.platte(bogen(x, z, b, h), y - .06, .06, .01), A.mat('#ffa82a', .5, leucht=1.0), 0)
    A.dazu(g, A.platte(bogen(x - b * .08, z + h * .05, b * .5, h * .6), y - .066, .02, .01), A.mat('#ffe27a', .5, leucht=1.2), 0)


def bullauge(g, x, y, z, r=.17, licht_an=True, normal_y=True):
    """Rundes Fenster mit Messingring."""
    rot = (math.pi / 2, 0, 0)
    A.dazu(g, ring((x, y, z), r, r * .28, rot), F('messing'), True)
    A.dazu(g, kugel((x, y + .02, z), (r * .95, .03, r * .95), 20), A.mat('#ffb52a', .5, leucht=1.1 if licht_an else 0), True)
    A.dazu(g, kugel((x - r * .25, y - .005, z + r * .25), (r * .35, .02, r * .3), 12), A.mat('#ffe88a', .5, leucht=1.3 if licht_an else 0), True)


def rettungsring(g, x, y, z, r=.26, dreh=(math.pi / 2, 0, 0)):
    """Weißer Ring mit vier roten Feldern."""
    A.dazu(g, ring((x, y, z), r, r * .34, dreh), F('weiss'), True)
    m = Euler(dreh).to_matrix()
    for i in range(4):
        w0 = i * math.pi / 2 + math.pi / 4 - .38
        pts = [Vector((x, y, z)) + m @ Vector((r * math.cos(w0 + k * .19), r * math.sin(w0 + k * .19), 0)) for k in range(5)]
        dicht(g, pts, [r * .37] * 5, 'rot')


def netz(g, fn, nu, nv, m='seil', dick=.016):
    """Fischernetz: Gitter aus fn(u, v) als Drahtmodell (Maschen)."""
    v = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
    f = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    ob = _netz('netz', v, f)
    w = ob.modifiers.new('w', 'WIREFRAME')
    w.thickness, w.use_even_offset = dick, True
    A.dazu(g, ob, F(m), True)
    return ob


def feuerkorb(g, x, y, z, s=1.0, watt=22):
    """Eiserner Feuerkorb auf drei Beinen mit dicker Flamme."""
    for i in range(3):
        w = i * 2 * math.pi / 3 + .4
        dicht(g, [(x + .30 * s * math.cos(w), y + .30 * s * math.sin(w), 0), (x + .20 * s * math.cos(w), y + .20 * s * math.sin(w), z)], [.035 * s, .03 * s], 'eisen')
    for k, zz in enumerate((z, z + .14 * s, z + .28 * s)):
        A.dazu(g, ring((x, y, zz), (.20 + .06 * k) * s, .025 * s), F('eisen'), True)
    for i in range(8):
        w = i * math.pi / 4
        dicht(g, [(x + .20 * s * math.cos(w), y + .20 * s * math.sin(w), z), (x + .32 * s * math.cos(w), y + .32 * s * math.sin(w), z + .30 * s)], [.02 * s] * 2, 'eisen')
    A.dazu(g, kugel((x, y, z + .14 * s), (.22 * s, .22 * s, .10 * s), 16), A.mat('#ff7a1a', .5, leucht=1.8), True)
    for f, k, b, h, v in (('#ff5a1a', .9, .17, .62, 0), ('#ff9a1f', 1.1, .12, .46, .06), ('#ffe05a', 1.3, .07, .30, .12)):
        for dx, mm in ((0, 1), (-.09, .7), (.10, .62)):
            A.dazu(g, rohr([(x + dx * s, y - v * s, z + .16 * s), (x + dx * 1.3 * s, y - v * s, z + .16 * s + h * mm * .35 * s), (x + dx * s + .02 * s, y - v * s, z + .16 * s + h * mm * .75 * s), (x + dx * .7 * s, y - v * s, z + .16 * s + h * mm * s)],
                         [b * .7 * mm * s, b * mm * s, b * .5 * mm * s, .006], 7), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x, y - .3 * s, z + .5 * s), (0, 0, 0), watt * s, '#ff9a30', .15)
    l.parent = g.leer


def trommel(g, x, y, z, r, h, m):
    A.dazu(g, drehkoerper([(r * .80, 0), (r * 1.04, h * .5), (r, h)], p=(x, y, z)), F(m), True)
    A.dazu(g, kugel((x, y, z + h), (r * .97, r * .97, .04), 28), F('segel'), True)
    for zz, rr in ((.05, .84), (h - .04, 1.0)):
        A.dazu(g, ring((x, y, z + zz), r * rr, .04), F('messing'), True)
    for k in range(8):
        w0, w1 = k * math.pi / 4, (k + .5) * math.pi / 4
        dicht(g, [(x + r * .86 * math.cos(w0), y + r * .86 * math.sin(w0), z + .08), (x + r * 1.0 * math.cos(w1), y + r * 1.0 * math.sin(w1), z + h - .06)], [.016, .016], 'seil')


# ---------- Ellipsoid-Helfer (Augen, Mund, Rillen genau auf der Haut) ----------
def ell(c, r, th, ph, aussen=1.0):
    """Punkt auf einem Ellipsoid: th = Winkel ab der Spitze (+X), ph = rund um X (0 = Kameraseite −Y, π/2 = oben)."""
    p = Vector((r[0] * math.cos(th), -r[1] * math.sin(th) * math.cos(ph), r[2] * math.sin(th) * math.sin(ph))) * aussen
    return Vector(c) + p


def ell_normal(c, r, p):
    d = Vector(p) - Vector(c)
    return Vector((d.x / r[0] ** 2, d.y / r[1] ** 2, d.z / r[2] ** 2)).normalized()


def fleck(g, c, r, th, ph, gr, mat, aussen=1.0, seiten=(1,)):
    """Flaches Ellipsoid (gr = breit, dick, hoch) auf die Haut legen, dünne Seite zeigt nach außen. seiten (1, -1) = beide Seiten."""
    for s in seiten:
        p = ell(c, r, th, ph, aussen)
        p.y *= 1 if s == 1 else -1
        p.y += 0 if s == 1 else 2 * c[1]
        n = ell_normal(c, r, p)
        k = kugel(tuple(p), gr, 20)
        k.rotation_mode = 'QUATERNION'
        k.rotation_quaternion = Vector((0, -1, 0)).rotation_difference(n)
        A.dazu(g, k, mat, True)


def linie(g, c, r, punkte, rad, m, seiten=(1,), aussen=1.012):
    """Linie auf der Haut (Mund, Rillen): punkte = [(th, ph), …]."""
    for s in seiten:
        pts = []
        for th, ph in punkte:
            p = ell(c, r, th, ph, aussen)
            if s == -1:
                p.y = 2 * c[1] - p.y
            pts.append(p)
        A.dazu(g, rohr(pts, [rad] * len(pts), 6), m if not isinstance(m, str) else F(m), True)


def auge(g, c, r, th, ph, s=1.0, seiten=(1,), zu=False, blick=(0.0, 0.0)):
    """Großes Comic-Auge: weiß, dunkle Pupille mit Glanzpunkt (zu = geschlossener Bogen)."""
    if zu:
        linie(g, c, r, [(th - .10 * s, ph + .02), (th, ph - .05), (th + .10 * s, ph + .02)], .022 * s, A.mat(NACHT, .4), seiten)
        return
    fleck(g, c, r, th, ph, (.15 * s, .06 * s, .17 * s), A.mat('#ffffff', .25), 1.0, seiten)
    fleck(g, c, r, th - .03 * s + blick[0], ph - .01 + blick[1], (.085 * s, .05 * s, .105 * s), A.mat(NACHT, .15), 1.035, seiten)
    fleck(g, c, r, th - .055 * s + blick[0], ph + .05 + blick[1], (.03 * s, .03 * s, .03 * s), A.mat('#ffffff', .2, leucht=1.0), 1.06, seiten)


# ---------- Comic-Fisch ----------
def fisch(koerper='silber', flosse='petrol', s=1.0, glanz=True, mund=True, name='fisch'):
    """Dicker Comic-Fisch, schaut nach +X: Rücken dunkel, Bauch hell, Schwanzflosse, Rückenflosse, großes Auge."""
    g = Gruppe(name)
    if koerper == 'silber':
        haut = farbe('#eaf6ff', '#2a68cc', '#ffffff', .18, .22)  # unten hell, oben blau, glänzend
    elif koerper in FARBEN:
        d, h, k = FARBEN[koerper]
        haut = farbe(h, d, k)
    else:
        haut = F(koerper)
    c, r = (.12 * s, 0, 0), (.50 * s, .19 * s, .29 * s)
    A.dazu(g, verschmelzen([kugel((.15 * s, 0, 0), (.47 * s, .19 * s, .29 * s)), kugel((-.10 * s, 0, 0), (.40 * s, .17 * s, .26 * s)), kugel((-.32 * s, 0, 0), (.28 * s, .13 * s, .19 * s)),
                            rohr([(-.42 * s, 0, 0), (-.64 * s, 0, .0)], [.12 * s, .07 * s])], .02 * s, 9), haut, True)
    fm = F(flosse)

    def fl(fn, nu=14, nv=6):
        A.dazu(g, flaeche(fn, nu, nv, .05 * s), fm, True)
    # Schwanzflosse: zwei runde Lappen mit Kerbe
    fl(lambda u, v: Vector(((-.56 - v * (.40 - .24 * math.sin(math.pi * u)) * (1 - .25 * abs(2 * u - 1) ** 4)) * s, 0, (u - .5) * (.22 + .70 * v) * s)), 16, 8)
    # Rückenflosse und Bauchflosse
    fl(lambda u, v: Vector(((-.32 + .48 * u - .18 * v * u) * s, 0, (.22 + .24 * v * math.sin(math.pi * u ** .8) ** .7) * s)))
    fl(lambda u, v: Vector(((-.34 + .24 * u - .08 * v) * s, 0, (-.18 - .12 * v * math.sin(math.pi * u) ** .7) * s)), 8, 4)
    # Brustflosse: kleiner runder Lappen an der Seite
    A.dazu(g, kugel((-.02 * s, -.20 * s, -.06 * s), (.14 * s, .03 * s, .07 * s), 14, (0, .5, -.3)), fm, True)
    auge(g, c, r, .62, .42, .46 * s, (1, -1))
    if koerper == 'silber':  # silberner Streifen an der Flanke
        linie(g, c, r, [(.75, -.05), (1.3, -.02), (1.9, .0), (2.5, -.02)], .035 * s, A.mat('#e4f6ff', .2, .5), (1, -1), 1.0)
    if mund:
        linie(g, c, r, [(.12, -.30), (.22, -.44), (.32, -.40)], .018 * s, A.mat(NACHT, .4), (1, -1))
    if glanz:
        fleck(g, c, r, 1.45, 1.0, (.10 * s, .012 * s, .025 * s), A.mat('#ffffff', .2, leucht=.7), 1.02)
    return g


# ---------- Der große Wal ----------
WAL_KOPF = ((.45, 0, .74), (1.10, .80, .74))


def wal(fontaene=True, kipp=70, zu=False, schwanz=1.0, name='wal', bauch=True, maul=1.0):
    """Großer freundlicher Comic-Wal, schaut nach +X: blauer Rücken, heller Bauch mit Rillen, großes Auge, Lächeln,
    dicke Brustflossen, Schwanz nach oben, Fontäne. kipp = Drehung der Schwanzflosse um die Längsachse (90 = von der Seite ganz zu sehen)."""
    g = Gruppe(name)
    c, r = WAL_KOPF
    t = Vector((-2.02, 0, .90 + .45 * schwanz))
    k = [kugel(c, r), kugel((-.10, 0, .70), (.95, .74, .64)), kugel((-.55, 0, .68), (.85, .64, .55)),
         rohr([(-.9, 0, .66), (-1.45, 0, .74 + .06 * schwanz), (-1.85, 0, .80 + .25 * schwanz), t], [.50, .34, .20, .12])]
    A.dazu(g, verschmelzen(k, .032, 8), F('wal'), True)
    if bauch:
        bc, br = (.52, 0, .58), (1.08, .765, .62)
        A.dazu(g, verschmelzen([kugel(bc, br), kugel((-.15, 0, .56), (.95, .71, .52)), kugel((-.55, 0, .55), (.86, .60, .45)), rohr([(-1.0, 0, .58), (-1.5, 0, .64)], [.42, .24])], .03, 6), F('bauch'), True)
        for ph in (-.30, -.62, -.94, -1.26):  # Bauchrillen
            linie(g, bc, br, [(.42, ph), (.75, ph), (1.15, ph), (1.55, ph)], .02, 'rille', (1, -1), 1.008)
    # Gesicht
    auge(g, c, r, .95, .52, 1.15, (1, -1), zu, (-.04, 0))
    linie(g, c, r, [(.20, -.20), (.45, -.32), (.80, -.34), (1.08, -.25), (1.22, -.10)], .028 * maul, A.mat(NACHT, .4), (1, -1))
    linie(g, c, r, [(1.15, -.02), (1.24, -.12), (1.30, -.16)], .02, A.mat(NACHT, .4), (1, -1))
    linie(g, c, r, [(.80, .80), (.92, .86), (1.04, .82)], .028, 'wal2', (1, -1), 1.01)  # Augenbraue
    fleck(g, c, r, 1.25, .12, (.13, .025, .08), A.mat('#ff86a0', .6), 1.005, (1, -1))  # Bäckchen
    fleck(g, c, r, 1.87, 1.57, (.10, .02, .06), A.mat('#0e2a5a', .4), 1.0)  # Blasloch
    # Brustflossen: flach, nach hinten unten außen
    for q in (-1, 1):
        A.dazu(g, kugel((-.05, q * .76, .30), (.44, .08, .17), 24, (q * .30, -.35, -q * .25)), F('wal2'), True)
    # Schwanzflosse (zwei Lappen), um die Längsachse gekippt, damit sie von der Seite zu sehen ist
    sf = Gruppe('flosse')
    A.dazu(sf, verschmelzen([kugel((-.20, .36, 0), (.26, .42, .055), 24, (0, 0, .45)), kugel((-.20, -.36, 0), (.26, .42, .055), 24, (0, 0, -.45)), kugel((.02, 0, 0), (.16, .16, .07))], .018, 5), F('wal'), True)
    einhaengen(g, sf, tuple(t + Vector((-.04, 0, .02))), (kipp, 15 + 45 * schwanz, 0))
    if fontaene:
        fontaene_bauen(g, (.12, 0, 1.42), float(fontaene))
    return g


def fontaene_bauen(g, p, s=1.0):
    """Wasserfontäne: dicke Säule, oben ein Schirm aus Bögen mit Tropfen."""
    wm = farbe('#6fcdf0', '#e6fbff', '#ffffff', 0, .2)
    x, y, z = p
    A.dazu(g, rohr([(x, y, z - .05), (x - .02 * s, y, z + .30 * s), (x + .02 * s, y, z + .62 * s), (x, y, z + .80 * s)], [.07 * s, .09 * s, .11 * s, .13 * s], 8), wm, True)
    top = Vector((x, y, z + .82 * s))
    A.dazu(g, kugel(tuple(top), (.20 * s, .20 * s, .13 * s), 18), wm, True)
    for i in range(7):
        w = i * 2 * math.pi / 7 + .2
        d = Vector((math.cos(w), math.sin(w) * .8, 0))
        pts = [top, top + d * .22 * s + Vector((0, 0, .10 * s)), top + d * .42 * s + Vector((0, 0, .02 * s)), top + d * .55 * s - Vector((0, 0, .20 * s))]
        A.dazu(g, rohr(pts, [.09 * s, .075 * s, .055 * s, .035 * s], 6), wm, True)
        A.dazu(g, kugel(tuple(pts[-1] - Vector((0, 0, .07 * s))), (.05 * s, .05 * s, .07 * s), 10), wm, True)
    for i in range(6):
        w = i * 2 * math.pi / 6 + .5
        A.dazu(g, kugel((x + .70 * s * math.cos(w), y + .55 * s * math.sin(w), z + .45 * s), (.04 * s, .04 * s, .055 * s), 10), wm, True)


# ---------- Leute ----------
def gesicht(g, z, haar, haut='hell', bart=False, tuch=None, augen='offen', mund='froh', frau=False, muetze=None):
    """Kopf wie die Wimmel-Leute (werkzeuge/arche/wimmel_figuren.py), mit eigenen Gesichtern: augen offen/zu/grimmig, mund froh/grimm/schnarch."""
    ha, hu = farbe(*WF.HAUT[haut]), farbe(*WF.HAAR[haar])
    d = z - 1.20
    A.dazu(g, kugel((0, -.02, 1.20 + d), (.245, .235, .25), 26), ha, True)
    for q in (-1, 1):
        if augen == 'zu':
            dicht(g, [(q * .05, -.262, 1.20 + d), (q * .095, -.266, 1.185 + d), (q * .14, -.25, 1.20 + d)], [.016] * 3, 'fell')
        else:
            WF.auge(g, q * .092, -.240, 1.22 + d, .034)
            if augen == 'grimmig':  # halb zugekniffen: Lid oben
                A.dazu(g, kugel((q * .092, -.236, 1.255 + d), (.05, .035, .028), 12), ha, True)
        if augen == 'grimmig':
            A.dazu(g, rohr([(q * .04, -.252, 1.300 + d), (q * .15, -.228, 1.33 + d)], [.024, .02], 6), hu, True)
        else:
            A.dazu(g, rohr([(q * .05, -.250, 1.325 + d), (q * .14, -.225, 1.308 + d)], [.020, .018], 6), hu, True)
        A.dazu(g, kugel((q * .24, -.01, 1.18 + d), (.045, .05, .07)), ha, True)
    A.dazu(g, kugel((0, -.270, 1.155 + d), (.042, .045, .042)), ha, True)
    if mund == 'froh':
        A.dazu(g, kugel((0, -.240, 1.07 + d), (.062, .035, .045), 16), F('rot'), True)
    elif mund == 'schnarch':
        A.dazu(g, kugel((0, -.238, 1.065 + d), (.04, .03, .04), 16), A.mat('#5a1a20', .5), True)
    else:  # grimm: Mundwinkel nach unten
        dicht(g, [(-.07, -.244, 1.052 + d), (0, -.262, 1.078 + d), (.07, -.244, 1.052 + d)], [.015, .017, .015], 'fell')
    if muetze:  # Zipfelmütze, gestreift, Bommel hängt zur Seite
        for i in range(5):
            a, b = i / 5, (i + 1) / 5
            def mz(u, v, a=a, b=b):
                t = a + (b - a) * v
                w = 2 * math.pi * u
                rr = .27 * (1 - t) ** .9 + .02
                c = Vector((.42 * t * t, .05, 1.30 + d + .45 * t - .25 * t * t * t))
                return c + Vector((rr * math.cos(w), rr * math.sin(w) * .95, 0))
            A.dazu(g, flaeche(mz, 24, 3, .03), F(muetze[i % 2]), True)
        A.dazu(g, ring((0, .05, 1.30 + d), .265, .05, stauch=(1, .95, 1)), F(muetze[1]), True)
        A.dazu(g, WF.tier(kugel((.44, .05, 1.48 + d), .09)), F(muetze[1]), True)
    elif tuch:
        A.dazu(g, WF.tier(kugel((0, .045, 1.27 + d), (.285, .265, .235)), kugel((0, .16, 1.05 + d), (.22, .13, .25))), farbe(*WF.STOFF[tuch]), True)
    else:
        hk = [kugel((0, .05, 1.30 + d), (.268, .245, .205)), kugel((-.10, -.12, 1.42 + d), (.15, .12, .08)), kugel((.10, -.12, 1.41 + d), (.13, .12, .08))]
        if frau:
            hk += [kugel((0, .15, 1.08 + d), (.24, .13, .28))]
        A.dazu(g, WF.tier(*hk), hu, True)
    if bart:
        A.dazu(g, WF.tier(kugel((0, -.17, 1.02 + d), (.18, .11, .13)), *[kugel((q * .19, -.07, 1.10 + d), (.065, .11, .12)) for q in (-1, 1)],
                          *[kugel((q * .06, -.245, 1.095 + d), (.07, .04, .032), 14, (0, q * .3, 0)) for q in (-1, 1)]), hu, True)
    return ha


def jona_figur(sitzen=True, kleid='lila', haar='braun'):
    """Jona: brauner Bart, lila Kittel. sitzen = sitzt mit verschränkten Armen und schmollt (Jona 4)."""
    g = Gruppe('jona')
    st = farbe(*WF.STOFF[kleid])
    z0 = -.12 if sitzen else 0
    if sitzen:
        for q in (-1, 1):  # Oberschenkel nach vorn, Unterschenkel runter
            dicht(g, [(q * .13, -.02, .42 + z0), (q * .14, -.30, .44 + z0), (q * .15, -.36, .20 + z0), (q * .15, -.38, .02)], [.11, .10, .085, .075], 'holz2')
            A.dazu(g, kugel((q * .15, -.44, .06), (.10, .16, .07)), F('dunkel'), True)
        A.dazu(g, drehkoerper([(.30, .28), (.31, .42), (.25, .66), (.26, .84), (.15, .98)], stauch=(1, .80), p=(0, 0, z0)), st, True)
        A.dazu(g, flaeche(lambda u, v: Vector((-.30 + .60 * u, -.06 - .30 * v, .44 + z0 + .02 * math.sin(math.pi * u))), 10, 6, .06), st, True)  # Rock über den Knien
    else:
        A.dazu(g, drehkoerper([(.30, .28), (.31, .42), (.25, .66), (.26, .84), (.15, .98)], stauch=(1, .80)), st, True)
    A.dazu(g, ring((0, 0, .60 + z0), .265, .042, stauch=(1, .80, 1)), F('holz2'), True)
    g.leer['z0'] = z0
    ha = gesicht(g, 1.20 + z0, haar, 'mittel', bart=True, augen='grimmig', mund='grimm')
    for q in (-1, 1):  # verschränkte Arme
        A.dazu(g, rohr([(q * .22, 0, .84 + z0), (q * .30, -.16, .66 + z0), (-q * .10, -.27, .72 + z0)], [.095, .088, .08], 6), st, True)
        A.dazu(g, kugel((-q * .16, -.24, .74 + z0 + .02 * q), (.07, .07, .07), 16), ha, True)
    return g
