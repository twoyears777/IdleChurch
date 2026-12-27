# Rendert die Spielbilder fürs Match (assets/match/). Aufruf je Teil: python bilder.py mose|paulus|jakob|isaak|dinge|boden <Arbeitsordner> [einzelne Dinge]
# Danach: python packen.py <Arbeitsordner>. Die vier Figuren und die Welle selbst zeichnet das Spiel live als 3D-Modell (netz.py),
# von ihnen gibt es hier nur je ein Bild fürs Menü und die Knöpfe.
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
    """Ein Feld Fels (1 x 1): viereckiger Brocken, der sein Feld ausfüllt. Mehrere nebeneinander ergeben eine Mauer ohne Lücken."""
    g = Gruppe('fels'); q = random.Random(saat); h = q.uniform(.98, 1.08); v = []
    for z, k in ((-.02, 1.0), (.45, 1.03), (.86, .92), (1.0, .70)):
        for j in range(8):  # acht Punkte: Ecken und Seitenmitten
            w = math.pi / 4 * j; r = k * (.53 if j % 2 == 0 else .69) * q.uniform(.95, 1.05)
            v.append((r * math.cos(w), r * math.sin(w), h * (z + (.05 * math.cos(w - saat) if z > .5 else 0))))
    f = [tuple(reversed(range(8))), tuple(24 + j for j in range(8))] + [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for i in range(3) for j in range(8)]
    ob = M._netz('fels', v, f); m = ob.modifiers.new('fase', 'BEVEL'); m.width, m.segments = .06, 3
    g.dazu(ob, mat(('#86707f', '#917a86')[saat % 2], .9), .032, glatt=False)
    T.block(g, (-.28 + .56 * (saat % 2), -.50, -.02), .16, .11, .24, saat + 4, '#b39aa2', .70, .026)
    return g


def busch(k):
    """Ein Feld Hecke (1 x 1), füllt genau ihr Feld wie der Fels: Die Kante, die man sieht, ist die Kante, die zählt."""
    g = Gruppe('busch'); r = random.Random(k); hoch = .78; teile = [quader((0, 0, hoch * .42), (.86, .86, hoch * .84), .14)]
    rein = lambda v, d: max(d - .515, min(.515 - d, v))  # nichts ragt über das Feld hinaus
    for x, y in ((-.3, .3), (.3, .3), (-.3, -.3), (.3, -.3), (0, .32), (-.32, 0), (.32, 0), (0, -.32), (0, 0)):  # Krone
        d = r.uniform(.17, .29); x, y = rein(x + r.uniform(-.09, .09), d), rein(y + r.uniform(-.09, .09), d)
        teile.append(kugel((x, y, hoch * r.uniform(.72, .92)), (d, d, d * .85), 16))
    for i in range(12):  # Bauch
        w, d = 2 * math.pi * (i + r.uniform(-.3, .3)) / 12, r.uniform(.14, .21); teile.append(kugel((rein(.5 * math.cos(w), d), rein(.5 * math.sin(w), d), r.uniform(.18, .48)), (d, d, d), 16))
    g.dazu(T.verschmelzen(teile, .03, 2), mat(('#35803f', '#3b8a44')[k % 2], .9), .030)
    for i in range(9): blatt(g, r.uniform(-.36, .36), r.uniform(-.38, .30), hoch * 1.02 + .10, r.uniform(0, 6.28), 1, '#83c763', .010)
    return g


def blatt(g, x, y, z, w, gross, farbe, kontur):
    for q in (-.55, .55): g.dazu(kugel((x + .06 * gross * math.cos(w + q), y + .06 * gross * math.sin(w + q), z), (.075 * gross, .034 * gross, .022 * gross), 10, (0, 0, w + q)), mat(farbe, .8), kontur)


def halme(k):
    """Kleine Büschel auf einem Feld Busch, in dem gerade jemand zu sehen ist: Die Hecke klappt dann weg, die grüne Fläche darunter zeichnet das Spiel."""
    g = Gruppe('halme'); r = random.Random(k)
    for x, y in ((-.27, .22), (.24, .27), (.02, -.05), (-.25, -.28), (.29, -.22)):
        for w in (.6, 1.57, 2.5): blatt(g, x + r.uniform(-.06, .06), y + r.uniform(-.06, .06), .06, w + r.uniform(-.3, .3), 1.05, '#9ed070', .014)
    return g


def mauer(stufe, turm=False):
    """Ein Feld Stadtmauer von Jericho (1 x 1), Turm = Ecke. stufe 0 heil, 1 Risse, 2 kurz vorm Einsturz."""
    g = Gruppe('mauer'); q = random.Random(11 + turm); b, lagen, lh = (1.24, 6, .32) if turm else (1.0, 4, .31)
    for l in range(lagen):
        teile = [(-.25, .5), (.25, .5)] if l % 2 else [(-.375, .25), (0, .5), (.375, .25)]
        for k, (x, w) in enumerate(teile):
            if stufe == 2 and l == lagen - 1 and k == 0: continue  # ein Stein fehlt schon
            raus = (.05 if stufe == 2 and (l + k) % 3 == 0 else 0)
            g.dazu(quader((x * b, -raus, (l + .5) * lh), (w * b, b, lh), .035, (0, 0, math.radians(q.uniform(-2, 2) * stufe))), mat(q.choice(['#ddd2bb', '#d2c5ab', '#e6dcc8']), .9), .022)
    oben = lagen * lh
    zinnen = [(-.36, -.36), (.36, -.36), (.36, .36), (-.36, .36)] if turm else [(0, 0)]
    for k, (x, y) in enumerate(zinnen):
        if stufe == 2 and k == 0: continue
        g.dazu(quader((x * b, y * b, oben + .13), (.40, .40, .28) if turm else (.54, .54, .28), .04, (0, 0, math.radians(7 * stufe * (k % 2 * 2 - 1)))), mat('#eae1cd', .9), .026)
    v = -b / 2 - .03
    def riss(p, d=.030): g.dazu(rohr(p, [d * .5] + [d] * (len(p) - 2) + [d * .4], 6), mat('#4a2a16', 1), 0)
    if stufe >= 1:
        riss([(.10 * b, v, oben), (.02, v, oben * .80), (.16 * b, v, oben * .62), (.06 * b, v, oben * .44)])
        riss([(.10 * b, v, oben + .01), (.16 * b, -.15, oben + .02), (.30 * b, .12, oben + .02), (.26 * b, .42 * b, oben + .02)])
    if stufe >= 2:
        riss([(-.32 * b, v, oben * .78), (-.18 * b, v, oben * .60), (-.30 * b, v, oben * .36), (-.16 * b, v, oben * .12)], .038)
        riss([(.06 * b, v, oben * .44), (.22 * b, v, oben * .28), (.12 * b, v, .04)], .038); riss([(.16 * b, v, oben * .62), (.36 * b, v, oben * .50), (.46 * b, v, oben * .52)])
        for i in range(3): g.dazu(quader((q.uniform(-.4, .4) * b, v - q.uniform(.04, .16), .06), (.15, .12, .12), .03, (.3, .2, q.uniform(0, 3))), mat('#cbad78', .9), .020)
    return g


def truemmer(k):
    """Was nach der siebten Posaune liegen bleibt: flach, man läuft drüber."""
    g = Gruppe('truemmer'); q = random.Random(k)
    for i in range(6):
        x, y, s = q.uniform(-.42, .42), q.uniform(-.36, .36), q.uniform(.14, .27)
        g.dazu(quader((x, y, s * .22), (s * 1.3, s, s * .6), .03, (q.uniform(-.2, .2), q.uniform(-.2, .2), q.uniform(0, 3))), mat(q.choice(['#d0b17e', '#c6a672', '#bd9c68']), .9), .008)
    return g


def saeule():
    g = Gruppe('saeule'); q = random.Random(3)
    g.dazu(drehkoerper([(.62, 0), (.50, .25), (.44, .7), (.50, 1.1), (.40, 1.42), (.10, 1.5)], 7, .06), mat('#35b9f2', .12, leucht=.2), KONTUR * 1.2)
    for z, n, rad, gr in ((.08, 9, .58, .15), (1.42, 7, .34, .19)):
        for i in range(n):
            a = 2 * math.pi * i / n + z
            g.dazu(kugel((rad * math.cos(a), rad * math.sin(a), z + q.uniform(-.03, .06)), q.uniform(.8, 1.15) * gr, 16), mat('#f2fcff', .5, leucht=.45), KONTUR)
    g.dazu(kugel((0, 0, 1.55), .22, 16), mat('#f2fcff', .5, leucht=.45), KONTUR)


def bildebene(u, v, d=0.0):
    """Punkt in der Bildebene: u nach rechts, v nach oben, d zur Kamera hin. Für Knopfbilder, die von vorne zu sehen sein sollen."""
    return (u, v * math.sin(E) - d * math.cos(E), v * math.cos(E) + d * math.sin(E))


def griff():
    """Greifende Hand: Knopfbild für Jakobs Angriff."""
    g = Gruppe('griff'); P = bildebene; haut = mat(HAUT[1], .6); k = KONTUR * 1.3
    g.dazu(rohr([P(.30, -.78), P(.17, -.50), P(.08, -.30)], [.25, .25, .23]), mat('#d2452f', .8), k)
    g.dazu(rohr([P(.10, -.34), P(.075, -.27)], [.265, .265]), mat('#f6e3b8', .8), k)
    g.dazu(kugel(P(0, -.02, .02), (.29, .25, .27), 24), haut, k)
    for i, (w, l) in enumerate(((112, .40), (91, .46), (70, .43), (48, .35))):  # Finger, vorne eingekrümmt
        c, q = math.cos(math.radians(w)), math.sin(math.radians(w)); o = (-.17 + .115 * i, .12 - .03 * abs(i - 1.4))
        g.dazu(rohr([P(o[0], o[1], .04), P(o[0] + c * l * .55, o[1] + q * l * .55, .12), P(o[0] + c * l * .92, o[1] + q * l * .86, .26), P(o[0] + c * l * .86, o[1] + q * l * .74, .40)], [.088, .085, .078, .066]), haut, k)
    g.dazu(rohr([P(-.18, -.10, .08), P(-.40, .02, .16), P(-.46, .16, .30), P(-.38, .22, .40)], [.10, .095, .085, .07]), haut, k)


def fest():
    """Zwei Hände, ineinander verhakt: Knopfbild für Jakobs Festhalten."""
    g = Gruppe('fest'); P = bildebene; haut = mat(HAUT[1], .6); k = KONTUR * 1.3
    for q in (-1, 1):
        g.dazu(rohr([P(q * .66, q * -.46), P(q * .47, q * -.32), P(q * .36, q * -.24)], [.20, .20, .185]), mat(('#d2452f', '#2f7dc4')[q > 0], .8), k)
        g.dazu(rohr([P(q * .37, q * -.25), P(q * .33, q * -.22)], [.21, .21]), mat('#f6e3b8', .8), k)
        g.dazu(kugel(P(q * .17, q * -.10, .02), (.21, .19, .20), 24), haut, k)
        for i in range(4):  # Finger greifen über die andere Hand
            v = -.17 + .115 * i
            g.dazu(rohr([P(q * .08, v + .02 * q, .14), P(q * -.06, v + .03 * q, .25 - .02 * i), P(q * -.20, v + .05 * q, .20)], [.062, .064, .054] if q > 0 else [.05, .05, .04]), haut, k * .8)
    g.dazu(rohr([P(.16, .06, .12), P(.05, .22, .18), P(-.12, .25, .16)], [.075, .07, .058]), haut, k)


def sturmwolke(k):
    q = random.Random(k); teile = []
    for i in range(9):
        a = 2 * math.pi * i / 9; teile.append(kugel((.48 * math.cos(a), .42 * math.sin(a), .5 + q.uniform(-.1, .15)), q.uniform(.38, .5), 18))
    teile.append(kugel((0, 0, .75), .5, 18))
    # dunkler Staub (das Hellste im Bild sollen Figuren und Schüsse sein), ohne harten schwarzen Rand und mit Wirbel: sonst sähe er aus wie Felsbrocken
    g = Gruppe('sturm'); g.dazu(T.verschmelzen(teile, .05, 5), mat(('#c98a55', '#b87a48')[k % 2], 1, weich=.25), 0)
    hin, hoch, mitte = Vector((0, -math.cos(E), math.sin(E))), Vector((0, math.sin(E), math.cos(E))), Vector((0, -.04, .58))
    for rr, von, lang in ((.56, .5, 2.5), (.36, 2.9, 2.6), (.16, .2, 2.2)):  # drei Windschwünge, dick in der Mitte, an den Enden auslaufend
        bahn = []
        for i in range(15):
            t = i / 14; a = (1 if k else -1) * (von + lang * t); q2 = rr * (1 - .16 * t); bahn.append(mitte + hin * (1.02 - .95 * q2 * q2) + Vector((1, 0, 0)) * q2 * math.cos(a) + hoch * q2 * math.sin(a) * .9)
        g.dazu(rohr(bahn, [.004 + .036 * math.sin(math.pi * i / 14) for i in range(15)], 8), mat(('#e0b27c', '#d3a26c')[k % 2], 1), 0)


if TEIL in ('mose', 'paulus', 'jakob', 'isaak'):
    figur(TEIL)
elif TEIL == 'dinge':
    # alles, was ein Feld groß ist: 114 Bildpunkte je Feld (fein 1.2), steht dicht an dicht
    for i in (0, 1): ding(f'fels{i}', 125, 155, .42, lambda: fels((3, 12)[i]).setzen(0, 0), fein=1.2)
    for i in (0, 1): ding(f'busch{i}', 118, 150, .36, lambda: busch(i + 2).setzen(0, 0), fein=1.2); ding(f'halme{i}', 100, 84, .05, lambda: halme(i + 6).setzen(0, 0), fein=1.2)
    for i in (0, 1, 2):
        ding(f'mauer{i}', 118, 195, .70, lambda: mauer(i).setzen(0, 0), fein=1.2); ding(f'turm{i}', 145, 245, 1.05, lambda: mauer(i, True).setzen(0, 0), fein=1.2)
    for i in (0, 1): ding(f'truemmer{i}', 125, 100, .08, lambda: truemmer(i + 4).setzen(0, 0), fein=1.2)
    ding('palme', 420, 400, 1.35, lambda: T.palme().setzen(0, 0, 0, 20, 1.0), fein=.75)  # nur Zierde: kleiner, damit alles in ein Sammelbild passt
    ding('zelt', 250, 230, .5, lambda: T.zelt().setzen(0, 0, 0, -18, .92))
    ding('saeule', 160, 190, .65, saeule)
    ding('manna', 110, 100, .16, lambda: manna(5).setzen(0, 0, 0, 0, 1.25))
    for i in (0, 1): ding(f'sturm{i}', 210, 210, .5, lambda: sturmwolke(i))
    ding('welle', 260, 230, .3, lambda: kamm().setzen(0, 0, 0, 180), fein=1.5)
    def h():
        g = Gruppe('h'); hering(g, (-.08, 0, .0), (1, 0, 0), 1.45)
    ding('hering', 130, 60, 0, h, fein=2)
    def k():
        g = Gruppe('k'); krug(g, (0, 0, -.31), .92)
    ding('krug', 84, 84, 0, k, fein=1.6)
    ding('brunnen', 190, 150, .28, lambda: brunnen().setzen(0, 0))
    ding('griff', 160, 200, .0, griff, fein=1.4); ding('fest', 185, 150, .0, fest, fein=1.4)
elif TEIL == 'boden':
    # nur Sand unter der ganzen Karte: 38 Einheiten breit, Mitte = Kartenmitte. Felsrand, Stadt und Palmen zeichnet das Spiel darüber.
    PX = 36
    WE = 38.0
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
    for i in range(110):
        x, y = q.uniform(-18, 18), q.uniform(-18, 18); w = q.uniform(.5, 1.0); g = Gruppe('r')
        if i % 2: g.dazu(rohr([(x - w, y, 0), (x - w * .3, y + .09, 0), (x + w * .3, y - .03, 0), (x + w, y + .06, 0)], [.01, .045, .045, .01]), mat('#d29a58', 1), 0)
        else:
            for k in range(3): g.dazu(kugel((x + q.uniform(-.35, .35), y + q.uniform(-.3, .3), .03), (q.uniform(.07, .14), q.uniform(.06, .1), .06), 14), mat('#b98048', 1), .015)
    rendern(f'{AUS}/boden.png')
print('FERTIG', TEIL)
