# Rendert die Bilder fürs Minispiel „Dem Stern nach“ (Weg der Weisen): Kamele mit Reitern (Laufbilder + Sprung), Hindernisse, Kulisse.
# Aufruf: python karawane.py <zielordner> [name …]   (namen: kamel1 kamel2 kamel3 fels felsturm kruege busch schaf palme zelt ziel)
import math
import os
import random
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buehne import *  # noqa: bpy zuerst laden, bringt auch Vector mit
import modelle as M
from modelle import Gruppe, KONTUR, GOLD, mat, kugel, rohr, quader, ring, flaeche, drehkoerper, verschmelzen

ziel, nur = sys.argv[1], sys.argv[2:]
BILDER = 8      # Laufbilder je Kamel
DREH = 66       # fast von der Seite, Gesicht leicht zur Kamera
FELL = ['#e0a45c', '#c98548', '#efc27e']
DECKE = [('#c22f3c', '#ffd35a'), ('#6b3fb5', '#ffd35a'), ('#138a83', '#ffe9b0')]


def bein(teile, g, x, y, w, knick, huf, z0):
    """Bein aus Ober- und Unterschenkel: w = Schwung, knick = Beugung (Grad)."""
    a, b = math.radians(w), math.radians(w + knick)
    o = Vector((x, y, z0))
    k = o + Vector((0, -math.sin(a) * .42, -math.cos(a) * .42))
    f = k + Vector((0, -math.sin(b) * .40, -math.cos(b) * .40))
    teile.append(rohr([o, k, f], [.17, .098, .088]))
    g.dazu(kugel((f.x, f.y - .03, f.z - .02), (.115, .145, .075), 28, (b * .7, 0, 0)), mat(huf, .7))


def kamel(nr, phase, sprung=False):
    g = Gruppe(f'kamel{nr}')
    fell = mat(FELL[nr - 1], .8)
    w = 2 * math.pi * phase
    hub = .05 * math.sin(2 * w)
    z = .92 + hub
    teile = [kugel((0, .12, z + .10), (.36, .66, .34)), kugel((0, .20, z + .42), (.23, .34, .24))]
    nick = .05 * math.sin(2 * w + .8)
    teile.append(rohr([(0, -.40, z + .06), (0, -.78, z + .10), (0, -.92, z + .46), (0, -.94 - nick, z + .78)], [.24, .19, .145, .13]))
    kx = Vector((0, -1.02 - nick, z + .90))
    teile.append(kugel(kx, (.20, .24, .20)))
    if sprung:
        beine = [(-.19, -.30, 62, -34), (.19, -.30, 40, -40), (-.19, .52, -58, -22), (.19, .52, -38, -34)]
    else:
        beine = []
        for x, y, ph in ((-.19, -.30, 0), (.19, -.30, .5), (-.19, .52, .25), (.19, .52, .75)):  # Passgang, locker gestreckt
            p = w + 2 * math.pi * ph
            beine.append((x, y, 30 * math.sin(p), -max(0, 46 * math.cos(p)) - 3))
    for x, y, a, k in beine:
        bein(teile, g, x, y, a, k, '#5a3a22', z - .04)
    g.dazu(verschmelzen(teile, .024, 12), fell)
    # Kopf
    sch = kx + Vector((0, -.22, -.055))
    g.dazu(kugel(sch, (.165, .19, .135)), mat('#f6dcae', .65, weich=.05))
    for q in (-1, 1):
        g.dazu(kugel(sch + Vector((q * .07, -.165, .045)), (.022, .016, .026), 14), mat('#3a2018', .5), 0)
        g.dazu(kugel(kx + Vector((q * .155, -.13, .06)), (.045, .05, .062), 24), mat('#24140d', .15), 0)
        g.dazu(kugel(kx + Vector((q * .178, -.165, .085)), .017, 12), mat('#ffffff', .2, leucht=1), 0)
        g.dazu(rohr([kx + Vector((q * .145, -.205, .150)), kx + Vector((q * .172, -.13, .165)), kx + Vector((q * .172, -.055, .120))], [.012, .021, .012]), mat('#5a3418', .7), 0)
        g.dazu(kugel(kx + Vector((q * .175, .11, .15)), (.05, .04, .095), 20, (0, math.radians(q * 28), 0)), fell, KONTUR * .8)
    g.dazu(rohr([sch + Vector((-.09, -.135, -.045)), sch + Vector((0, -.175, -.06)), sch + Vector((.09, -.135, -.045))], [.008, .014, .008]), mat('#6a2f1c', .5), 0)
    g.dazu(M._wolle(tuple(kx + Vector((0, -.01, .185))), (.11, .10, .06), nr, 14, .5), mat('#7a4a22', .9), KONTUR * .7)
    # Halfter mit Quasten
    rot, gold = DECKE[nr - 1]
    g.dazu(ring(tuple(kx + Vector((0, -.135, -.03))), .178, .02, (math.radians(76), 0, 0), (1, 1, 1)), mat(rot, .6), KONTUR * .5)
    hm = Vector((0, -.845, z + .30))  # Halsband mit Quasten
    g.dazu(ring(tuple(hm), .172, .032, (math.radians(24), 0, 0)), mat(gold, .4, .5), KONTUR * .6)
    for i in range(12):
        a = 2 * math.pi * i / 12
        p = hm + Vector((.185 * math.cos(a), .172 * math.sin(a), .075 * math.sin(a) - .075))
        g.dazu(kugel(p, (.036, .036, .058), 14), mat(rot if i % 2 else gold, .6), KONTUR * .5)
    # Schwanz
    s = .10 * math.sin(w)
    g.dazu(rohr([(0, .76, z + .16), (s, .90, z + .0), (s * 1.6, .92, z - .22)], [.035, .028, .03]), fell, KONTUR * .8)
    g.dazu(kugel((s * 1.7, .92, z - .27), (.055, .05, .09), 16), mat('#7a4a22', .9), KONTUR * .7)
    # Satteldecke, liegt über Rücken und Höcker
    def decke(u, v, plus=0.0):
        y = -.22 + .80 * u
        t = (v - .5) * 2
        a = t * math.radians(104)
        ho = math.exp(-((y - .20) / .36) ** 2)
        rx, rz = .405 + plus, .36 + .24 * ho * max(0, math.cos(a)) ** 1.5 + plus
        return Vector((rx * math.sin(a), y, z + .12 + rz * math.cos(a) - .05 * (abs(t) > .97)))
    g.dazu(flaeche(decke, 24, 36, .035), mat(rot, .8), KONTUR * .8, sub=1)
    for u0, u1 in ((0, .10), (.90, 1.0)):
        g.dazu(flaeche(lambda u, v, a=u0, b=u1: decke(a + (b - a) * u, v, .012), 3, 36, .035), mat(gold, .45, .4), 0, sub=1)
    for q in (-1, 1):
        for i in range(6):
            p = decke(.05 + .18 * i, .5 + q * .5)
            g.dazu(kugel((p.x, p.y, p.z - .05), (.035, .035, .06), 14), mat(gold, .5, .3), KONTUR * .5)
    # Reiter
    k = M.koenig(nr)
    k.leer.parent = g.leer
    wipp = .035 * math.sin(2 * w - .5)
    k.leer.location = (0, .17, z + .34 + wipp)
    k.leer.rotation_euler = (math.radians(3 * math.sin(2 * w)) + (math.radians(-7) if sprung else 0), 0, math.radians(-14))
    k.leer.scale = (.74,) * 3
    return g


def bild(name, bauen, b, h, mitte, breite, proben=48):
    leeren()
    einstellen(b, h, proben)
    nachtlicht()
    kamera((0, -20, 3.2 + mitte), (0, 0, mitte), ortho=breite)
    bauen()
    rendern(os.path.join(ziel, name + '.png'))


def nachtlicht():
    """Mondkante von links oben, warmes Sternenlicht von rechts vorne – passt zur blauen Wüste."""
    welt('#8d9bea', .75)
    licht('AREA', (3.5, -6, 5.5), (0, 0, 1), 620, '#ffe3b8', 3)
    licht('AREA', (-5, -4, 3.5), (0, 0, 1), 210, '#b6c6ff', 3)
    licht('AREA', (2.5, 4, 5), (0, 0, 1.4), 420, '#ffd07a', 2)


def block(g, p, b, t, h, saat, farbe, spitz=.62, kontur=.026):
    """Kantiger Felsblock: fünf- bis sechseckige Säule, oben schmaler und schräg gekappt. p = Mitte am Boden."""
    q = random.Random(saat)
    n, dr = q.choice((5, 6)), q.uniform(0, 1)
    v = []
    for zi, (z, k) in enumerate(((0, 1.0), (.42, 1.06), (.86, spitz), (1.0, spitz * .62))):
        for j in range(n):
            w = 2 * math.pi * (j + dr) / n
            r = k * q.uniform(.90, 1.10)
            schraeg = .10 * math.cos(w - saat) if zi > 1 else 0
            v.append((p[0] + b * r * math.cos(w), p[1] + t * r * math.sin(w), p[2] + h * (z + schraeg)))
    f = [tuple(reversed(range(n))), tuple(3 * n + j for j in range(n))]
    f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(3) for j in range(n)]
    ob = M._netz('block', v, f)
    m = ob.modifiers.new('fase', 'BEVEL')
    m.width, m.segments = min(b, h) * .09, 3
    return g.dazu(ob, mat(farbe, .9), kontur, glatt=False)


def fels(hoch=False):
    g = Gruppe('fels')
    if hoch:
        block(g, (0, .10, -.02), .44, .36, 1.78, 3, '#b56a42', .50)
        block(g, (.42, -.05, -.02), .30, .26, .95, 8, '#cc8450', .60)
        block(g, (-.42, -.10, -.02), .26, .24, .62, 12, '#dc9a60', .66)
    else:
        block(g, (-.08, .10, -.02), .42, .34, .72, 4, '#b56a42', .64)
        block(g, (.38, -.08, -.02), .28, .25, .46, 9, '#cc8450', .68)
        block(g, (-.48, -.12, -.02), .22, .20, .30, 15, '#dc9a60', .70)
    return g


def kruege():
    g = Gruppe('kruege')
    def krug(x, y, z, s, f, dreh=0):
        g.dazu(drehkoerper([(.12 * s, 0), (.24 * s, .12 * s), (.29 * s, .30 * s), (.20 * s, .50 * s), (.11 * s, .58 * s), (.15 * s, .68 * s)], p=(x, y, z)), mat(f, .7), .024)
        g.dazu(ring((x, y, z + .30 * s), .288 * s, .022, stauch=(1, 1, 1)), mat('#ffe2a6', .6), 0)
        g.dazu(ring((x, y, z + .67 * s), .14 * s, .035 * s), mat(f, .6), .018)
        for q in (-1, 1):
            g.dazu(rohr([(x + q * .13 * s, y, z + .60 * s), (x + q * .31 * s, y, z + .56 * s), (x + q * .25 * s, y, z + .40 * s)], [.03 * s] * 3), mat(f, .7), .018)
    krug(-.27, .05, 0, .95, '#d2673a')
    krug(.29, 0, 0, .85, '#b9502f')
    krug(.0, -.28, 0, .62, '#e88a4c')
    return g


def busch():
    g = Gruppe('busch')
    r = random.Random(4)
    for i in range(26):
        a, n = r.uniform(0, 6.283), r.uniform(.15, 1.1)
        d = Vector((math.cos(a) * math.sin(n), math.sin(a) * math.sin(n), math.cos(n)))
        l = r.uniform(.42, .66)
        g.dazu(rohr([d * .05, d * l * .55 + Vector((0, 0, .05)), d * l + Vector((r.uniform(-.08, .08), 0, -.05))], [.034, .026, .012], 4), mat(r.choice(['#7d5a34', '#8f6a3e', '#6b4a2a']), .9), .016)
        g.dazu(kugel(d * l * .95, (.085, .075, .065), 16), mat(r.choice(['#5f9a54', '#4d8749', '#78ad5e']), .85), .016)
    for p in ((.2, -.42, .32), (-.25, -.38, .42), (.02, -.36, .60)):
        g.dazu(kugel(p, .05, 16), mat('#e84a42', .3), .012)
    return g


def palme():
    g = Gruppe('palme')
    pts = [(.0, 0, 0), (.10, 0, .9), (.30, 0, 1.8), (.62, 0, 2.6)]
    g.dazu(rohr(pts, [.17, .135, .12, .11]), mat('#9a6a40', .9), .026)
    for i in range(9):
        t = (i + .6) / 9.5
        x = .02 + .60 * t ** 1.8
        g.dazu(ring((x, 0, 2.55 * t), .155 - .04 * t, .022, (0, math.radians(18 * t), 0)), mat('#7a4f2c', .9), 0)
    o = Vector((.63, 0, 2.62))
    for i in range(9):
        a = 2 * math.pi * i / 9 + .2
        def blatt(u, v, a=a):
            l = 1.25 * u
            br = .20 * math.sin(math.pi * min(1, u * .96 + .04)) ** .7
            h = .42 * math.sin(u * 2.0) - .75 * u ** 2.1
            q = (v - .5) * 2
            zack = 1 - .22 * (abs((u * 9) % 1 - .5) * 2) * abs(q)
            return o + Vector((math.cos(a) * l - math.sin(a) * q * br * zack, math.sin(a) * l + math.cos(a) * q * br * zack, h - .10 * abs(q)))
        g.dazu(flaeche(blatt, 36, 6, .03), mat(('#3f9a63', '#2f8455', '#55ad6c')[i % 3], .75), .022)
    for x, y in ((-.08, -.12), (.10, -.14), (.02, -.02)):
        g.dazu(kugel(o + Vector((x, y, -.10)), .095, 20), mat('#8a5226', .6), .018)
    return g


def zelt():
    """Rundes Lagerzelt mit Streifen, Zackenborte, Wimpel und warmem Licht im Eingang."""
    g = Gruppe('zelt')
    n = 12
    def haut(u0, u1, unten):
        def f(u, v):
            a = 2 * math.pi * (u0 + (u1 - u0) * u)
            if unten:
                r, z = 1.12 - .06 * v, .02 + .82 * v
            else:
                r, z = 1.30 * (1 - v) ** 1.25 + .03, .80 + 1.05 * v
                if v < .02:
                    z -= .13 * (1 - abs(u * 2 - 1))  # Zacken unten am Dach
            return Vector((r * math.sin(a), -r * math.cos(a), z))
        return f
    for i in range(n):
        m = mat(('#c8453b', '#ffe6b3')[i % 2], .85)
        if i not in (0, n - 1):
            g.dazu(flaeche(haut(i / n, (i + 1) / n, True), 6, 6, .04), m, .02)
        g.dazu(flaeche(haut(i / n, (i + 1) / n, False), 8, 14, .04), mat(('#c8453b', '#ffe6b3')[(i + 1) % 2], .85), .02)
    g.dazu(quader((0, -.55, .40), (.95, .05, .80), .02), mat('#ffb640', .5, leucht=1.6), 0)
    for q in (-1, 1):  # zurückgeschlagene Tücher
        g.dazu(rohr([(q * .52, -1.0, .80), (q * .50, -1.04, .42), (q * .60, -1.02, .04)], [.07, .06, .12]), mat('#ffe6b3', .85), .02)
    g.dazu(rohr([(0, 0, 1.80), (0, 0, 2.22)], [.03, .025]), mat('#8a5a2f', .8), .016)
    g.dazu(flaeche(lambda u, v: Vector((.42 * u, .03 * math.sin(u * 6), 2.18 - .11 * u - .22 * v * (1 - u))), 10, 4, .02), mat('#ffc72e', .7), .016)
    return g


def zielbild():
    """Bethlehem am Ende der Etappe: der Stall mit warmem Licht, davor zwei Palmen – ohne Figuren (die stehen in der Krippe)."""
    s = M.stall()
    M.haengelaterne()
    M.stroh()
    s.setzen(0, 0, 0, 0)
    licht('POINT', (0, .0, 1.5), (0, 0, 0), 130, '#ff9f3d', .16)
    licht('POINT', (0, 1.1, 2.1), (0, 0, 0), 90, '#ffb257', .3)
    palme().setzen(-3.0, .6, 0, 180, 1.05)
    palme().setzen(2.9, .9, 0, 20, .9)


def schaf():
    M.schaf('zaehl', muetze=True, saat=3).setzen(0, 0, 0, 62, 1.0)


def kamele(nr):
    for i in range(BILDER + 1):
        bild(f'kamel{nr}_{i}', lambda i=i: kamel(nr, i / BILDER if i < BILDER else .1, i == BILDER).setzen(0, 0, 0, DREH), 300, 330, 1.36, 3.05, 40)


ALLES = {
    'kamel1': lambda: kamele(1), 'kamel2': lambda: kamele(2), 'kamel3': lambda: kamele(3),
    'fels': lambda: bild('fels', fels, 300, 240, .40, 1.6),
    'felsturm': lambda: bild('felsturm', lambda: fels(True), 300, 420, .88, 2.35),
    'kruege': lambda: bild('kruege', kruege, 300, 260, .36, 1.6),
    'busch': lambda: bild('busch', busch, 300, 260, .36, 1.7),
    'schaf': lambda: bild('schaf', schaf, 300, 300, .60, 1.8),
    'palme': lambda: bild('palme', lambda: palme().setzen(-.3, 0), 420, 520, 1.6, 4.0),
    'zelt': lambda: bild('zelt', zelt, 440, 420, 1.08, 3.0),
    'ziel': lambda: bild('ziel', zielbild, 900, 560, 1.75, 8.6, 64),
}
if __name__ == '__main__':
    if nur and nur[0] == 'probe':
        bild('probe_kamel', lambda: kamel(int(nur[1]), float(nur[2]), len(nur) > 3).setzen(0, 0, 0, DREH), 300, 330, 1.36, 3.05, 24)
    else:
        for n, f in ALLES.items():
            if not nur or n in nur:
                f()
