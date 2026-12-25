# Modelle für das 48-h-Event „Arche Noah“: per Skript in Blender (bpy) gebaut, keine fremden Vorlagen.
# Bausteine (Kontur, Körperformen, Licht) aus werkzeuge/heiligenacht/, damit beide Welten gleich aussehen.
import math
import os
import random
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'heiligenacht'))
from buehne import *  # noqa: bpy zuerst laden, bringt auch Vector mit
import modelle as K
from_k = ('KONTUR', 'GOLD', 'mat', 'Gruppe', 'kugel', 'quader', 'drehkoerper', 'flaeche', 'rohr', 'verschmelzen', 'ring', '_netz', '_wolle', '_weich')
KONTUR, GOLD, mat, Gruppe, kugel, quader, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, _wolle, _weich = (getattr(K, n) for n in from_k)

HOLZ = ['#b9743a', '#c98345', '#ad6a33', '#c27c3f']
DUNKEL = '#7d4a24'
CREME = ['#fff1d6', '#f8e6c6', '#fdecce']
DACH = ['#e2603f', '#d4512f', '#ea6d49']
REGENBOGEN = ['#ef4444', '#f98a2b', '#ffd23f', '#4fbf5b', '#3f9be8', '#8b5fd6']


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


def fenster(g, x, y, z, b, h, glas='#ffd977', kreuz=True):
    g.dazu(platte(bogen(x, z - .05, b + .13, h + .115), y - .03, .08), mat(DUNKEL, .8), .014, glatt=False)
    g.dazu(platte(bogen(x, z, b, h), y - .045, .05, 0), mat(glas, .3, leucht=.75), 0, glatt=False)
    if kreuz:
        g.dazu(quader((x, y - .05, z + h / 2), (.028, .03, h), .006), mat(DUNKEL, .8), 0)
        g.dazu(quader((x, y - .05, z + h * .52), (b, .03, .028), .006), mat(DUNKEL, .8), 0)


def kreuz(g, x, y, z, h, farbe=GOLD):
    m = mat(farbe, .25, .75, leucht=.12)
    g.dazu(quader((x, y, z + h / 2), (h * .19, h * .17, h), .02), m)
    g.dazu(quader((x, y, z + h * .66), (h * .66, h * .16, h * .19), .02), m)


def blume(g, x, y, z, farbe, s=1.0):
    g.dazu(rohr([(x, y, z - .03), (x, y, z + .09 * s)], [.011 * s] * 2), mat('#3f9a3f', .8), 0)
    for i in range(5):
        a = 2 * math.pi * i / 5
        g.dazu(kugel((x + .042 * s * math.cos(a), y - .006, z + .10 * s + .042 * s * math.sin(a)), (.03 * s, .018 * s, .03 * s), 12), mat(farbe, .6), .008)
    g.dazu(kugel((x, y - .024 * s, z + .10 * s), .024 * s, 12), mat('#ffd23f', .5), 0)


def grasbueschel(g, x, y, z, saat=0, s=1.0):
    r = random.Random(saat)
    for i in range(5):
        a = -.12 + .06 * i
        g.dazu(rohr([(x + a * .35 * s, y, z - .03), (x + a * .7 * s, y - .01, z + .08 * s), (x + a * 1.5 * s, y - .02, z + (.13 + .05 * r.random()) * s)], [.021 * s, .017 * s, .003]), mat('#58b848', .8), .008)


def fels(g, x, y, z, r, saat=0):
    q = random.Random(saat)
    teile = [kugel((x + q.uniform(-.4, .4) * r, y + q.uniform(-.2, .2) * r, z + q.uniform(0, .25) * r), [r * q.uniform(.6, .85) for _ in 'xyz'], 16) for _ in range(4)]
    g.dazu(verschmelzen(teile, r * .12, 3), mat('#a9a7b4', .85))


# ---------------------------------------------------------------- Arche
def rumpf_punkt(w, v, zu=1.0):
    """Punkt der Bordwand: w = Umlauf (0 = hinten, π = vorne), v = 0 Kiel … 1 Reling."""
    lang, breit = 1.42 + .72 * v ** .7, .50 + .42 * v ** .55
    s, c = math.sin(w), math.cos(w)
    x = math.copysign(abs(s) ** .88, s) * lang * zu
    y = math.copysign(abs(c) ** .80, c) * breit * zu
    schwung = .50 * abs(x / 2.14) ** 2.6 * v
    return Vector((x, y, .20 + .98 * v + schwung))


def rumpf(g):
    n = 6
    for i in range(n):
        def f(u, v, i=i):
            p = rumpf_punkt(2 * math.pi * u, (i + v * 1.08) / n)
            raus = 1 + .018 * (1 - v)  # Klinker: jede Planke steht unten etwas über
            return Vector((p.x * raus, p.y * raus, p.z))
        g.dazu(flaeche(f, 150, 3, .07), mat(HOLZ[i % 4], .78), .013)
    # Stöße der Planken und Holznägel vorne
    q = random.Random(4)
    for i in range(n):
        for w in [math.pi + d + q.uniform(-.08, .08) for d in ((-1.0, -.42, .62) if i % 2 else (-.72, .42, .95))]:
            pts = [rumpf_punkt(w, (i + t) / n) * 1.0 for t in (.12, .5, .95)]
            pts = [Vector((p.x * 1.03, p.y * 1.065, p.z)) for p in pts]
            g.dazu(rohr(pts, [.010] * 3, 4), mat('#6b3d1c', .9), 0)
            for s in (-.03, .03):
                p = rumpf_punkt(w + s, (i + .55) / n)
                g.dazu(kugel((p.x * 1.03, p.y * 1.07, p.z), .016, 10), mat('#5a3217', .7), 0)
    # Deck, Reling, Steven
    v, m = [], 90
    for j in range(m):
        p = rumpf_punkt(2 * math.pi * j / m, .84, .97)
        v.append((p.x, p.y, 1.06))
    g.dazu(_netz('deck', v, [tuple(range(m))]), mat('#d79a5c', .85), 0, glatt=False)
    oben = [rumpf_punkt(2 * math.pi * j / 72, 1.0) for j in range(73)]
    g.dazu(rohr(oben, [.062] * 73, 6), mat(DUNKEL, .7))
    for s in (-1, 1):
        pts = [Vector((p.x * 1.03, p.y, p.z)) for p in (rumpf_punkt(s * math.pi / 2, t) for t in (0, .35, .7, 1))]
        e = pts[-1]
        pts += [e + Vector((s * .10, 0, .20)), e + Vector((s * .02, 0, .38))] if s < 0 else [e + Vector((s * .06, 0, .14))]
        g.dazu(rohr(pts, [.085, .085, .085, .085, .08, .065][:len(pts)]), mat(DUNKEL, .7))
        g.dazu(kugel(pts[-1], .095, 24), mat(GOLD, .3, .7))


def dachlagen(g, x0, x1, first, trauf, y0, y1, lagen=4, saat=0):
    """Schindeldach mit First entlang X (vordere und hintere Seite)."""
    for s, y in ((1, y1), (-1, y0)):
        for i in range(lagen):
            def f(u, v, i=i, y=y):
                x = x0 + (x1 - x0) * u
                t = (i + v * (1.12 if i < lagen - 1 else 1.0)) / lagen
                rund = .035 * abs(math.sin((x * 9.5 + (i % 2) * math.pi / 2))) * v
                m = (y0 + y1) / 2
                return Vector((x, m + (y - m) * (t + rund), first + (trauf - first) * (t + rund) + .035 * v))
            g.dazu(flaeche(f, 110, 4, .055), mat(DACH[(i + saat) % 3], .75), .012)
    g.dazu(rohr([(x0 - .02, (y0 + y1) / 2, first + .02), (x1 + .02, (y0 + y1) / 2, first + .02)], [.06, .06]), mat('#a83a22', .75), .014)


def giebeldach(g, x, first, trauf, halb, y0, y1, lagen=4, saat=0):
    """Schindeldach mit First entlang Y (Giebel zeigt nach vorne)."""
    for s in (-1, 1):
        for i in range(lagen):
            def f(u, v, i=i, s=s):
                y = y0 + (y1 - y0) * u
                t = (i + v * (1.12 if i < lagen - 1 else 1.0)) / lagen
                return Vector((x + s * halb * t, y, first + (trauf - first) * t + .03 * v))
            g.dazu(flaeche(f, 30, 4, .055), mat(DACH[(i + saat) % 3], .75), .012)
    for s in (-1, 1):  # helles Ortgangbrett
        g.dazu(rohr([(x, y0 - .02, first + .01), (x + s * halb, y0 - .02, trauf + .02)], [.038, .038], 4), mat('#fff6e2', .7), .012)


def wimpel(g, a, b, durch, n, versatz=0):
    a, b = Vector(a), Vector(b)
    P = lambda t: a.lerp(b, t) - Vector((0, 0, durch * 4 * t * (1 - t)))
    g.dazu(rohr([P(i / 10) for i in range(11)], [.011] * 11, 4), mat('#fff6e2', .8), .006)
    for i in range(n):
        t = (i + .5) / n
        p, d = P(t), (P(min(1, t + .01)) - P(max(0, t - .01))).normalized() * .062
        ob = _netz('w', [p - d, p + d, p + Vector((0, -.02, -.15)), p - d + Vector((0, .015, 0)), p + d + Vector((0, .015, 0)), p + Vector((0, -.005, -.15))],
                   [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
        g.dazu(ob, mat(REGENBOGEN[(i + versatz) % 6], .7, leucht=.08), .009, glatt=False)


def huegel(g, bx=2.35, by=1.35):
    g.dazu(drehkoerper([(1.0, -.12), (1.03, 0), (.97, .10), (.80, .17), (.4, .19), (.01, .23)], 11, .022, 120, stauch=(bx, by)), mat('#76c653', .9))
    g.dazu(drehkoerper([(.99, -.26), (1.035, -.16), (1.03, -.06), (.9, .0)], 7, .02, 120, stauch=(bx, by)), mat('#a9743f', .9))


def arche_kapelle():
    g = Gruppe('kapelle')
    huegel(g)
    for x, y, r, s in ((-1.75, -.55, .20, 1), (1.62, -.62, .17, 2), (1.95, -.30, .13, 5), (-1.15, -.75, .12, 3)):
        fels(g, x, y, .12, r, s)
    rumpf(g)
    q = random.Random(3)
    # Langhaus auf dem Deck
    for i in range(5):
        g.dazu(quader((0, .02, 1.16 + i * .135), (2.36, .98, .137), .018), mat(CREME[i % 3], .85), .010)
    for x in (-1.18, 1.18):
        g.dazu(quader((x, -.47, 1.43), (.09, .09, .72), .02), mat(DUNKEL, .8), .012)
    for x in (-.86, .86):
        fenster(g, x, -.48, 1.27, .26, .40)
    dachlagen(g, -1.36, 1.36, 2.42, 1.76, -.68, .76)
    # Kapellen-Giebel in der Mitte
    for i in range(6):
        g.dazu(quader((0, -.34, 1.16 + i * .15), (.98, .90, .152), .018), mat(CREME[(i + 1) % 3], .85), .010)
    g.dazu(platte([(-.49, 2.0), (.49, 2.0), (0, 2.56)], -.79, .7), mat(CREME[0], .85), .012, glatt=False)
    for x in (-.49, .49):
        g.dazu(quader((x, -.79, 1.56), (.09, .09, .92), .02), mat(DUNKEL, .8), .012)
    giebeldach(g, 0, 2.66, 1.93, .66, -.95, .5)
    # Rundfenster in Regenbogenfarben
    c = (0, -.81, 1.98)
    g.dazu(ring(c, .235, .038, (math.pi / 2, 0, 0)), mat(DUNKEL, .75), .012)
    for i in range(6):
        a0, a1 = math.pi / 2 + i * math.pi / 3, math.pi / 2 + (i + 1) * math.pi / 3
        pts = [(0, 1.98)] + [(.225 * math.cos(a0 + (a1 - a0) * j / 6), 1.98 + .225 * math.sin(a0 + (a1 - a0) * j / 6)) for j in range(7)]
        g.dazu(platte(pts, -.835, .03, 0), mat(REGENBOGEN[i], .3, leucht=.55), 0, glatt=False)
        g.dazu(rohr([(0, -.845, 1.98), (.225 * math.cos(a0), -.845, 1.98 + .225 * math.sin(a0))], [.011] * 2, 4), mat(DUNKEL, .8), 0)
    g.dazu(kugel((0, -.845, 1.98), (.05, .02, .05), 16), mat(GOLD, .3, .6), 0)
    for x in (-.23, .23):
        fenster(g, x, -.80, 1.24, .20, .36)
    # Glockenturm
    t = .10
    g.dazu(quader((0, t, 2.72), (.52, .50, .34), .02), mat(CREME[1], .85), .012)
    g.dazu(quader((0, t, 2.91), (.62, .60, .07), .02), mat(DUNKEL, .8), .012)
    for x in (-.23, .23):
        for y in (-.22, .22):
            g.dazu(quader((x, t + y, 3.13), (.075, .075, .42), .015), mat('#fff6e2', .8), .012)
    g.dazu(drehkoerper([(.155, 0), (.15, .03), (.105, .09), (.09, .18), (.05, .235), (.01, .245)], p=(0, t, 3.0)), mat(GOLD, .22, .8, leucht=.08), .014)
    g.dazu(kugel((0, t, 2.995), .038, 16), mat('#a8741a', .4, .6), .008)
    g.dazu(quader((0, t, 3.35), (.62, .60, .06), .02), mat(DUNKEL, .8), .012)
    v = [(-.38, t - .37, 3.38), (.38, t - .37, 3.38), (.38, t + .37, 3.38), (-.38, t + .37, 3.38), (0, t, 3.88)]
    g.dazu(_netz('helm', v, [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]), mat(DACH[1], .75), .022, glatt=False)
    kreuz(g, 0, t, 3.80, .50)
    # Tor in der Bordwand mit Rampe
    g.dazu(platte(bogen(0, .30, .74, .80), -.99, .24), mat(DUNKEL, .8), .018, glatt=False)
    g.dazu(platte(bogen(0, .30, .56, .69), -1.005, .05, 0), mat('#7a4218', .8, leucht=.25), 0, glatt=False)
    g.dazu(platte(bogen(0, .30, .40, .50), -1.012, .02, 0), mat('#c9742a', .8, leucht=.35), 0, glatt=False)
    K.schaf(None, in_gruppe=g, bei=(0, -1.13, .16), s=.50)
    for i in range(8):
        k = i / 7
        g.dazu(quader((0, -1.06 - .62 * k, .335 - .20 * k), (.66 + .10 * k, .105, .05), .012, (math.radians(18), 0, 0)), mat(HOLZ[i % 4], .8), .010)
    for s in (-1, 1):
        g.dazu(rohr([(s * .35, -1.02, .40), (s * .41, -1.72, .18)], [.035, .035]), mat(DUNKEL, .8), .010)
    # Seile/Wimpel vom Turm zu Bug und Heck
    wimpel(g, (-.28, .40, 3.34), (-2.12, .10, 2.02), .16, 9)
    wimpel(g, (.28, .40, 3.34), (2.18, .10, 1.80), .16, 9, 3)
    # Giraffen schauen hinten aus der Arche
    giraffe_kopf(g, 1.62, .02, 1.05, 1.15, -24, .62)
    giraffe_kopf(g, -1.66, .05, 1.05, .88, 22, .58)
    for i, (x, y) in enumerate(((-2.0, -.42), (-1.5, -.86), (-.72, -1.13), (.80, -1.10), (1.28, -.92), (2.1, -.12))):
        z = .17 - .10 * _weich(.75, 1.0, math.hypot(x / 2.35, y / 1.35))
        blume(g, x, y, z, ['#ff7aa8', '#ffffff', '#ffd23f', '#b58cf0'][i % 4], 1.25)
        grasbueschel(g, x + .17, y - .03, z, i, 1.1)
    return g


# ---------------------------------------------------------------- Tiere
def giraffe_kopf(g, x, y, z, hals, dreh, s=1.0):
    """Hals und Kopf einer Giraffe (für das Deck); dreh = Blickrichtung in Grad."""
    fell, fleck = mat('#ffcf5c', .75), mat('#b8692c', .8)
    a = math.radians(dreh)
    def P(px, py, pz):
        return Vector((x + (px * math.cos(a) - py * math.sin(a)) * s, y + (px * math.sin(a) + py * math.cos(a)) * s, z + pz * s))
    h = hals / s
    D = lambda d=0: (0, 0, a + d)
    g.dazu(verschmelzen([rohr([P(0, .16, 0), P(0, .06, h * .55), P(0, 0, h)], [.21 * s, .155 * s, .135 * s]), kugel(P(0, -.06, h + .13), (.215 * s, .225 * s, .21 * s), dreh=D())], .03 * s, 10), fell)
    for i in range(7):  # Flecken am Hals, flach aufgesetzt
        t = (i + .6) / 7.5
        w = (-.75, .6, -.15, .85, -.6, .25, -.8)[i]
        r = .185 - .05 * t
        yy = .16 - .19 * t + .04 * t * t
        g.dazu(kugel(P(r * math.sin(w), yy - r * math.cos(w) * .93, h * t), (.062 * s, .03 * s, .078 * s), 16, D(w)), fleck, 0)
    sch = P(0, -.27, h + .05)
    g.dazu(kugel(sch, (.155 * s, .16 * s, .115 * s), dreh=D()), mat('#ffe9bf', .65, weich=.05))
    for q in (-1, 1):
        g.dazu(kugel(P(q * .055, -.42, h + .085), (.017 * s, .012 * s, .021 * s), 12), mat('#7a4424', .5), 0)
        augep = P(q * .125, -.235, h + .20)
        g.dazu(kugel(augep, (.036 * s, .028 * s, .052 * s), 20, D(q * .35)), mat('#24140d', .15), 0)
        g.dazu(kugel(augep + (P(-.008, -.026, .02) - P(0, 0, 0)), .013 * s, 10), mat('#ffffff', .2, leucht=1), 0)
        g.dazu(kugel(P(q * .29, -.0, h + .22), (.13 * s, .035 * s, .06 * s), 24, (0, math.radians(-q * 22), a)), fell, .014)
        g.dazu(rohr([P(q * .085, -.02, h + .28), P(q * .10, -.01, h + .47)], [.03 * s, .024 * s]), fell, .012)
        g.dazu(kugel(P(q * .10, -.01, h + .49), .048 * s, 18), mat('#7a4424', .8), .012)
    g.dazu(rohr([P(-.06, -.405, h + .005), P(0, -.425, h - .012), P(.06, -.405, h + .005)], [.006 * s, .010 * s, .006 * s], 4), mat('#7a3a20', .5), 0)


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


def regenbogen(g, m, r, dick=.13):
    for i, fa in enumerate(REGENBOGEN):
        rr = r - i * dick
        g.dazu(rohr([(m[0] + rr * math.cos(math.pi * j / 24), m[1], m[2] + rr * math.sin(math.pi * j / 24)) for j in range(25)], [dick * .52] * 25, 6), mat(fa, .6, leucht=.35), 0)
