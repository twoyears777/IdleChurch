# Alle Bilder des 48-h-Events „Die Speisung der 5000“ (1.33.0, Wunsch Lukas 30.12.2026: drei neue 48-h-Events nach Babel).
# Gleicher wuchtiger Comic-Look wie Arche und Babel (Bausteine und Farben von dort): See Genezareth am goldenen Nachmittag,
# türkiser See, Blumenhang, bunte Picknickdecken, Brot-Gold, Weidenkörbe. Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/speisung/welt
# Vorschau schneller: Umgebungsvariable SKALA=50 (Prozent der Bildgröße).
import importlib.util
import math
import os
import random
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import bausteine as A
import bilder as B
from bausteine import bpy, Vector, Matrix, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, licht, rendern, rahmen
_s = importlib.util.spec_from_file_location('babel_bilder', os.path.join(HIER, '..', 'babel', 'bilder.py'))
BB = importlib.util.module_from_spec(_s)
_s.loader.exec_module(BB)
import wimmel_figuren as WF  # Arche-Leute: mensch(), schilf()

FARBEN = {
    'brot': ('#5a280c', '#d29c5c', '#fff3d2', 0, .42), 'brot2': ('#52240a', '#c08a4c', '#ffe8bc', 0, .42), 'krume': ('#e9c27e', '#fff1cc', '#ffffff'),
    'fisch': ('#eefaff', '#3a86d6', '#ffffff', .12, .32), 'fisch2': ('#eafff8', '#22a2b0', '#ffffff', .12, .32), 'flosse': ('#2a5ea8', '#64b0f0', '#d6f2ff'), 'flosse2': ('#1c6e7a', '#4cc4c4', '#c8fff2'),
    'weide': ('#8a4f1e', '#d39a48', '#ffe4a4'), 'weide2': ('#6a3a16', '#b07432', '#f4c888'), 'fels': ('#857070', '#d6c4aa', '#fff3dc'), 'fels2': ('#6c5e68', '#b3a294', '#f2e2cc'),
    'tuerkis': ('#11727e', '#2cc0c4', '#b8fff4'), 'blau': ('#1c5a94', '#3d9ee0', '#b8ecff'), 'lila': ('#5a3478', '#a066c4', '#e8c4f8'), 'gelb': ('#c9821a', '#ffc93c', '#fff0ae'),
    'orange': ('#b8521c', '#f58a34', '#ffcc90'), 'gruen': ('#2c7040', '#6cc05a', '#ccf79a'), 'ton': ('#9c4220', '#e27c46', '#ffc49a'), 'ton2': ('#c08a52', '#f4d6a6', '#fff6e0'),
    'oliv': ('#46663e', '#9ab86e', '#eaf8b4'), 'oliv2': ('#34543a', '#75985c', '#cfe8a0'), 'feige': ('#23602c', '#5cb23a', '#d4f27a'), 'netz': ('#8a7450', '#e4d2a4', '#fff8e0'),
    'mohn': ('#b8301a', '#ff6a2e', '#ffc090'), 'rinde': ('#4e3a30', '#93735a', '#dcc0a0'), 'kiesel': ('#3a4250', '#8a94a6', '#e2e8f2'), 'kiesel2': ('#262a34', '#464c5a', '#7a8294'), 'wiese': ('#3f8a34', '#86c848', '#d8f590'), 'kissen': ('#b84870', '#f484a4', '#ffd0dc'),
}


def F(n):
    if n in FARBEN:
        return B.farbe(*FARBEN[n])
    return BB.F(n)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m), True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))


def dicht(g, p, r, m):
    A.dazu(g, rohr(p, r, 6), F(m), True)


def setze(g, sub, p, s=1.0, dreh=(0, 0, 0)):
    """Teil-Gruppe (Brot, Fisch, Korb …) an ihren Platz in der Gruppe g hängen."""
    sub.leer.location, sub.leer.scale, sub.leer.rotation_euler = p, (s, s, s) if isinstance(s, (int, float)) else s, dreh
    sub.leer.parent = g.leer
    return sub


def auge_mat():
    return A.mat('#1a1024', .15)


# ---------- Brot, Fisch, Korb, Decke ----------
def laib_teil(f='brot', schnitte=3, R=.40, H=.30):
    """Runder Brotlaib, unten flach im Ursprung, oben drei schräge helle Einschnitte."""
    g = Gruppe('laib')
    a0 = -.45
    z0 = math.sin(a0)
    prof = []
    for i in range(18):
        a = a0 + (math.pi / 2 - a0) * i / 17
        prof.append((max(.001, R * max(0, math.cos(a)) ** .7), H * (math.sin(a) - z0) / (1 - z0)))
    A.dazu(g, drehkoerper(prof, seg=56), F(f), True)

    def hoehe(r):
        a = math.acos(min(1, r / R) ** (1 / .7))
        return H * (math.sin(a) - z0) / (1 - z0)
    w = math.radians(32)
    d, n = Vector((math.cos(w), math.sin(w), 0)), Vector((-math.sin(w), math.cos(w), 0))
    for k in range(schnitte):
        o = (k - (schnitte - 1) / 2) * R * .40
        L = math.sqrt(max(0, (R * .80) ** 2 - o * o)) * .82
        p = [n * o + d * (-L + 2 * L * i / 12) for i in range(13)]
        p = [Vector((q.x, q.y, hoehe(q.length) - .010)) for q in p]
        rr = [.003 + .040 * math.sin(math.pi * i / 12) ** .6 for i in range(13)]
        A.dazu(g, rohr(p, rr, 6), F('krume'), True)
    return g


def laib(g, p, s=1.0, dreh=(0, 0, 0), f='brot'):
    return setze(g, laib_teil(f), p, s, dreh)


def fisch_teil(art=0):
    """Dicker Comic-Fisch: Kopf nach +X, Seite zur Kamera (−Y), heller Bauch, große Flossen."""
    g = Gruppe('fisch')
    koerper, flosse = ('fisch', 'flosse') if art == 0 else ('fisch2', 'flosse2')
    k = [kugel((0, 0, 0), (.40, .15, .21), 32), kugel((.15, 0, .012), (.25, .155, .20), 32), rohr([(-.26, 0, 0), (-.46, 0, 0)], [.11, .05])]
    A.dazu(g, verschmelzen(k, .016, 6), F(koerper), True)

    def schwanz(u, v):
        q = 2 * u - 1
        return Vector((-.42 - v * (.30 - .13 * (1 - abs(q)) ** 1.5), 0, q * (.045 + .27 * v)))
    A.dazu(g, flaeche(schwanz, 12, 6, .05), F(flosse), True)

    def ruecken(u, v):
        x = -.20 + .34 * u
        zb = .205 * math.sqrt(max(0, 1 - (x / .41) ** 2)) - .03
        return Vector((x - .10 * v * v, 0, zb + v * .16 * math.sin(math.pi * (.15 + .85 * u)) ** .8))
    A.dazu(g, flaeche(ruecken, 12, 5, .04), F(flosse), True)

    def bauch(u, v):
        x = -.16 + .20 * u
        zb = -.205 * math.sqrt(max(0, 1 - (x / .41) ** 2)) + .03
        return Vector((x - .06 * v, 0, zb - v * .09 * math.sin(math.pi * u)))
    A.dazu(g, flaeche(bauch, 8, 4, .04), F(flosse), True)

    for q in (-1, 1):  # beide Seiten: Brustflosse, Kiemenbogen, Auge, Maul
        def seite(u, v, q=q):  # kleiner runder Fächer
            w = (u - .5) * 1.3
            return Vector((.10 - .16 * v * math.cos(w), q * (.150 + .035 * v), -.05 + .16 * v * math.sin(w)))
        A.dazu(g, flaeche(seite, 8, 5, .025), F(flosse), True)
        dicht(g, [(.205, q * .128, .125), (.150, q * .157, .0), (.205, q * .128, -.125)], [.010, .014, .010], flosse)
        A.dazu(g, kugel((.30, q * .112, .055), (.068, .035, .068), 20), F('elfenbein'), True)
        A.dazu(g, kugel((.315, q * .140, .058), (.038, .016, .042), 16), auge_mat(), True)
        A.dazu(g, kugel((.302, q * .152, .078), (.012, .006, .012), 8), A.mat('#ffffff', .3, leucht=1.0), True)
        dicht(g, [(.385, q * .075, -.045), (.408, q * .055, -.03), (.415, q * .04, -.01)], [.009, .011, .008], 'dunkel')
    return g


def fisch(g, p, s=1.0, dreh=(0, 0, 0), art=0):
    return setze(g, fisch_teil(art), p, s, dreh)


def korb_teil(r=.45, h=.40, f='weide', streifen='weide2', henkel=False, voll=True, stauch=(1, 1)):
    """Weidenkorb mit dicken Flechtringen und Wulstrand."""
    g = Gruppe('korb')
    A.dazu(g, drehkoerper([(r * .74, 0), (r * .90, h * .45), (r, h)], seg=56, stauch=stauch), F(f), True)
    for i in range(3):
        z = h * (.16 + .30 * i)
        rr = r * (.76 + .24 * (z / h) ** .8) + .02
        A.dazu(g, ring((0, 0, z), rr, .032, stauch=(stauch[0], stauch[1], 1)), F(streifen), True)
    for i in range(14):  # senkrechte Weidenstäbe zwischen den Ringen
        w = 2 * math.pi * (i + .5) / 14
        p = [(math.cos(w) * stauch[0] * (r * (.76 + .24 * t ** .8) + .008), math.sin(w) * stauch[1] * (r * (.76 + .24 * t ** .8) + .008), h * t) for t in (.04, .5, .94)]
        dicht(g, p, [.016, .018, .016], f)
    A.dazu(g, ring((0, 0, h), r + .01, .05, stauch=(stauch[0], stauch[1], 1)), F(streifen), True)
    A.dazu(g, kugel((0, 0, h - .02), (r * .96 * stauch[0], r * .96 * stauch[1], .02), 32), F('dunkel'), True)
    if henkel:
        A.dazu(g, ring((0, 0, h), r * .92, .045, (math.pi / 2, 0, 0), stauch=(stauch[0], 1.25, 1)), F(streifen), True)
    return g


def korb(g, p, s=1.0, dreh=(0, 0, 0), **k):
    return setze(g, korb_teil(**k), p, s, dreh)


def brote_im_korb(g, p, s=1.0, dreh=0, n=5, fische=0, saat=1):
    """Korb voller Brote (und Fische), oben ein Hügel."""
    q = random.Random(saat)
    k = korb(g, p, s, (0, 0, dreh), r=.45, h=.36)
    pl = [(-.20, -.10), (.20, -.12), (.0, .16), (-.22, .20), (.24, .18), (0, -.02)][:n]
    for i, (x, y) in enumerate(pl):
        hoch = .30 + (.08 if i == n - 1 and n > 4 else 0)
        laib(k, (x, y, hoch), .52, (q.uniform(-.25, .25), q.uniform(-.25, .25), q.uniform(0, 6)), 'brot' if i % 3 else 'brot2')
    for j in range(fische):
        fisch(k, ((-.10 + .22 * j), -.20 + .06 * j, .52 + .04 * j), .55, (math.radians(-10), math.radians(-20 + 34 * j), math.radians(18 - 30 * j)), j % 2)
    return k


def fische_im_korb(g, p, s=1.0, dreh=0, n=4):
    """Korb mit Fischen: einer steht hinten hoch, zwei liegen quer mit den Köpfen über dem Rand."""
    k = korb(g, p, s, (0, 0, dreh), r=.45, h=.36)
    for i in range(7):  # Bett aus frischen Blättern
        w = 2 * math.pi * i / 7
        A.dazu(k, kugel((.24 * math.cos(w), .24 * math.sin(w), .36), (.20, .11, .05), 14, (0, 0, w)), F('blatt' if i % 2 else 'feige'), True)
    A.dazu(k, kugel((0, 0, .35), (.36, .36, .07), 24), F('feige'), True)
    lage = ((-.08, .16, .50, 96, -58, 0), (.04, -.12, .44, 12, -6, 30), (-.04, .05, .46, 192, -6, -26), (.18, .12, .52, 66, -50, 0), (.0, -.02, .52, 120, -14, 10))
    for j, (x, y, z, w, kipp, rx) in enumerate(lage[:n]):
        fisch(k, (x, y, z), .60, (math.radians(rx), math.radians(kipp), math.radians(w)), j % 2)
    return k


def decke_teil(b=1.4, t=1.0, farben=('rot', 'gelb'), n=6, saat=0, saum='creme'):
    """Picknickdecke mit breiten Streifen, weich gewellt, Fransen an den Schmalseiten."""
    g = Gruppe('decke')
    q = random.Random(saat)
    ph = q.uniform(0, 6)

    def P(x, y):
        return Vector((x, y, .025 + .018 * math.sin(x * 3.1 + ph) * math.cos(y * 3.7 + ph * .6) + .012 * math.sin(x * 7 + y * 5)))
    for i in range(n):
        A.dazu(g, flaeche(lambda u, v, i=i: P(-b / 2 + b * (i + u) / n, -t / 2 + t * v), 5, 12, .03), F(farben[i % len(farben)]), True)
    for y in (-t / 2, t / 2):
        dicht(g, [P(-b / 2 + b * k / 12, y) + Vector((0, 0, .02)) for k in range(13)], [.024] * 13, saum)
    for s in (-1, 1):
        x = s * b / 2
        dicht(g, [P(x, -t / 2 + t * k / 8) + Vector((0, 0, .02)) for k in range(9)], [.024] * 9, saum)
        for k in range(9):
            y = -t / 2 + t * (k + .5) / 9
            dicht(g, [P(x, y) + Vector((0, 0, .02)), P(x, y) + Vector((s * .10, 0, -.012))], [.016, .012], saum)
    return g


def decke(g, p, dreh=0, **k):
    return setze(g, decke_teil(**k), p, 1.0, (0, 0, math.radians(dreh)))


def kissen(g, x, y, z, f, s=1.0, dreh=0):
    A.dazu(g, kugel((x, y, z + .07 * s), (.22 * s, .18 * s, .08 * s), 24, (0, 0, dreh)), F(f), True)
    for a in (-1, 1):
        for c in (-1, 1):
            A.dazu(g, kugel((x + a * .19 * s * math.cos(dreh) - c * .15 * s * math.sin(dreh), y + a * .19 * s * math.sin(dreh) + c * .15 * s * math.cos(dreh), z + .06 * s), (.035 * s,) * 3, 10), F('gold'), True)


def krug(g, x, y, z=0, s=1.0, m='ton', band='creme'):
    A.dazu(g, drehkoerper([(.10 * s, 0), (.21 * s, .16 * s), (.20 * s, .40 * s), (.08 * s, .54 * s), (.115 * s, .64 * s)], p=(x, y, z)), F(m), True)
    A.dazu(g, ring((x + .17 * s, y, z + .44 * s), .07 * s, .025 * s, (math.pi / 2, 0, 0)), F(m), True)
    A.dazu(g, ring((x, y, z + .30 * s), .208 * s, .028 * s), F(band), True)


def sitzend(pose, kleid, haar, haut='mittel', frau=False, bart=False, tuch=None, kind=False, b=False, brot=False):
    """Arche-Figur (wimmel_figuren.mensch) im Schneidersitz: Körper tiefer, Knie und Füße vorn."""
    o = WF.mensch(pose, kleid, haar, haut, b, frau, bart, tuch, False)
    if pose == 'essen':  # statt Apfel ein Stück Brot
        o.teile[-3].data.materials[0] = F('krume' if brot == 'krume' else 'brot')
    for t in o.teile:
        t.location.z -= .27
    st = B.farbe(*WF.STOFF[kleid])
    for q in (-1, 1):
        A.dazu(o, kugel((q * .17, -.26, .09), (.15, .20, .09), 24, (0, 0, q * -.35)), st, True)
        A.dazu(o, kugel((q * .07, -.43, .05), (.08, .12, .05), 16, (0, 0, q * .5)), F('dunkel'), True)
    if kind:
        o.leer.scale = (.72, .72, .72)
    return o


def leute_setzen(g, liste):
    """liste: (Figur, x, y, Drehung)."""
    for o, x, y, d in liste:
        s = o.leer.scale[0]
        o.setzen(x, y, 0, d, s)
        o.leer.parent = g.leer


def pfuetze(g, cx, cy, rx, ry, saat=0, schaum=True, glanz=True, sand=0.0):
    """Wasserfläche in Türkis (drei Stufen), weißer Schaumrand, Glanzstreifen; optional Sandufer."""
    n = 80

    def rand(w, k=1.0):
        r = 1 + .07 * math.sin(3 * w + saat) + .04 * math.sin(5 * w + 2 * saat)
        return Vector((cx + rx * r * k * math.cos(w), cy + ry * r * k * math.sin(w), 0))
    if sand:
        A.dazu(g, _netz('s', [(p.x, p.y, .006) for p in (rand(2 * math.pi * i / n, 1 + sand) for i in range(n))], [tuple(range(n))]), F('sand'))
    for k, z, f in ((1.0, .020, '#1a9cb4'), (.82, .026, '#2cbccb'), (.55, .032, '#62dcd8')):
        A.dazu(g, _netz('w', [(p.x, p.y, z) for p in (rand(2 * math.pi * i / n, k) for i in range(n))], [tuple(range(n))]), A.mat(f, .6, leucht=.18))
    if schaum:
        p = [rand(2 * math.pi * i / 48, 1.0) + Vector((0, 0, .03)) for i in range(49)]
        A.dazu(g, rohr(p, [.035] * 49, 6), A.mat('#f2fffc', .4, leucht=.15), True)
    if glanz:
        q = random.Random(saat + 9)
        for i in range(4):
            x, y = cx + rx * q.uniform(-.55, .45), cy + ry * q.uniform(-.5, .35)
            A.dazu(g, kugel((x, y, .036), (rx * q.uniform(.10, .2), .03, .012), 16), A.mat('#e8fffb', .3, leucht=.5), True)


def pfahl_lampe(g, x, y, h, s=1.0, watt=14):
    dicht(g, [(x, y, 0), (x, y, h - .2 * s)], [.07 * s, .06 * s], 'holz2')
    B.lampe(g, x, y, h, s, watt)


def bank(g, x0, x1, y, z=0, dreh=0):
    m = Matrix.Rotation(dreh, 3, 'Z')
    c = Vector(((x0 + x1) / 2, y, z))
    P = lambda a, b, h: tuple(c + m @ Vector((a, b, h)))
    L = (x1 - x0) / 2
    for a in (-L * .75, L * .75):
        A.dazu(g, drehkoerper([(.13, 0), (.12, .18)], p=P(a, 0, 0)), F('holz2'), True)
    dicht(g, [P(-L, 0, .27), P(L, 0, .27)], [.13, .13], 'holz3')
    for s in (-1, 1):
        p = Vector(P(s * L, 0, .27))
        e = A.dazu(g, kugel(tuple(p), (.025, .115, .115), 20), F('creme'), True)
        e.rotation_euler = (0, 0, dreh)


def flammen(g, x, y, z, s=1.0, watt=10):
    for f, k, r, h, dy in (('#ff7a1a', 1.1, .085, .36, 0), ('#ffc23a', 1.7, .056, .25, -.045), ('#fff6b8', 2.4, .03, .14, -.075)):  # Tropfenform, innen heller
        prof = [(r * .7, 0), (r, h * .22), (r * .78, h * .52), (r * .32, h * .84), (.001, h)]
        A.dazu(g, drehkoerper([(a * s, b * s) for a, b in prof], seg=20, p=(x, y + dy * s, z)), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x, y - .18 * s, z + .15 * s), (0, 0, 0), watt * s, '#ff9a30', .12)
    l.parent = g.leer


def oellampe(g, x, y, z, s=1.0, watt=10):
    """Tönerne Öllampe mit Tülle nach rechts und Flamme."""
    A.dazu(g, kugel((x, y, z + .07 * s), (.17 * s, .13 * s, .07 * s), 24), F('ton'), True)
    dicht(g, [(x + .10 * s, y, z + .09 * s), (x + .24 * s, y, z + .11 * s)], [.06 * s, .035 * s], 'ton')
    A.dazu(g, kugel((x + .245 * s, y, z + .112 * s), (.036 * s, .036 * s, .03 * s), 12), F('ton'), True)
    A.dazu(g, ring((x - .02 * s, y, z + .13 * s), .06 * s, .02 * s), F('ton'), True)
    dicht(g, [(x - .14 * s, y, z + .08 * s), (x - .22 * s, y, z + .14 * s), (x - .18 * s, y, z + .19 * s)], [.022 * s] * 3, 'ton')
    flammen(g, x + .25 * s, y, z + .12 * s, .8 * s, watt)


def blume(g, x, y, z, f, s=1.0, mitte='nacht'):
    """Anemone/Mohn: fünf runde Blütenblätter, dunkle Mitte."""
    for i in range(5):
        w = i * 2 * math.pi / 5
        A.dazu(g, kugel((x + .075 * s * math.cos(w), y + .075 * s * math.sin(w) * .8, z + .01 * s), (.07 * s, .06 * s, .03 * s), 12, (0, 0, w)), F(f), True)
    A.dazu(g, kugel((x, y, z + .03 * s), (.04 * s, .04 * s, .03 * s), 10), F(mitte), True)


def blumen_streu(g, punkte, saat=0, s=1.0, boden=lambda x, y: 0):
    q = random.Random(saat)
    for i, (x, y) in enumerate(punkte):
        f = ('rot', 'lila', 'mohn', 'rot', 'elfenbein')[(i + saat) % 5]
        h, z = q.uniform(.14, .26) * s, boden(x, y)
        dicht(g, [(x, y, z - .02), (x + q.uniform(-.03, .03), y, z + h)], [.018 * s, .014 * s], 'blatt')
        A.dazu(g, kugel((x + .05 * s, y, z + .05 * s), (.08 * s, .03 * s, .04 * s), 10, (0, -.6, q.uniform(0, 3))), F('blatt3'), True)
        blume(g, x, y, z + h, f, s, 'nacht' if f in ('rot', 'lila', 'mohn') else 'gold')


def moos(g, x, y, z, r, saat=0):
    """Grüne Polster und Grasbüschel oben auf einem Felsen."""
    A.dazu(g, kugel((x, y, z), (r, r * .8, r * .32), 20), F('feige'), True)
    for k in (-1, 0, 1):
        dicht(g, [(x + k * .05, y - r * .3, z), (x + k * .12, y - r * .3 - .02, z + .20 - .05 * abs(k))], [.03, .006], 'blatt' if k else 'blatt3')


def segel(g, x0, x1, yh, yv, zh, zv, n=7, farben=('tuerkis', 'creme'), lappen=.30, durch=.12, perlen='rot'):
    """Gestreiftes Sonnensegel von hinten (yh, zh) nach vorn (yv, zv), vorn runde Lappen mit Perlen."""
    for i in range(n):
        def f(u, v, i=i):
            x = x0 + (x1 - x0) * (i + u) / n
            vv = min(v, .84) / .84
            z = zh + (zv - zh) * vv - durch * math.sin(math.pi * vv)
            y = yh + (yv - yh) * vv
            if v > .84:
                z -= (v - .84) / .16 * lappen * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .05 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 14, 30, .06), F(farben[i % len(farben)]), True)
        if perlen:
            A.dazu(g, kugel((x0 + (x1 - x0) * (i + .5) / n, yv - .01, zv - lappen - .03), (.06, .06, .07), 14), F(perlen), True)


def zelt_teil(g, X, y0, y1, b, top, f1='tuerkis', f2='creme'):
    """Firstzelt (Nachbau Babel-Lager): Bahnen gestreift, vorn offene Klappen, Kreuz auf dem First."""
    for s in (-1, 1):
        for i in range(4):
            def f(u, v, i=i, s=s):
                k = (i + u) / 4
                w = v ** .95
                return Vector((X + s * b * w * (1 + .10 * math.sin(math.pi * v)), y0 + (y1 - y0) * k, top * (1 - w) + .05 * math.sin(math.pi * u) - .07 * math.sin(math.pi * v)))
            A.dazu(g, flaeche(f, 10, 16, .08), F(f1 if i % 2 == 0 else f2), True)
        dicht(g, [(X - s * .16, y0 - .08, top + .34), (X + s * b * 1.06, y0 - .08, 0)], [.085, .095], 'dunkel')

        def bahn(u, v, s=s):
            return Vector((X + s * (.05 + v * (.94 - .50 * u * v)), y0 - .02 - .10 * u * v, (top - .08) * (1 - v)))
        A.dazu(g, flaeche(bahn, 8, 14, .06), F(f2), True)
    A.dazu(g, A.platte([(X - .92 * b, .02), (X + .92 * b, .02), (X, top * .93)], y1 - .2, .05, 0), A.mat('#2c3a54', .8))
    B.kreuz(g, X, y0 - .08, top + .22, .62)


def netzwand(g, x0, x1, y, zo, tiefe, n=8, m=5, durch=.14, schwimmer=True):
    """Hängendes Fischernetz an einer Stange: Längs- und Querfäden, Korkschwimmer oben und unten."""
    def P(u, v):
        return Vector((x0 + (x1 - x0) * u, y - .04 * math.sin(math.pi * u) * v, zo - tiefe * v - durch * math.sin(math.pi * u) * v * v))
    for i in range(n + 1):
        u = i / n
        dicht(g, [P(u + .02 * math.sin(i * 1.7) * v, v) for v in (0, .25, .5, .75, 1)], [.018] * 5, 'netz')
    for j in range(1, m + 1):
        v = j / m
        dicht(g, [P(i / 10, v) for i in range(11)], [.018] * 11, 'netz')
    if schwimmer:
        for i in range(n):
            u = (i + .5) / n
            A.dazu(g, kugel(P(u, 0) - Vector((0, .02, .0)), (.06, .05, .045), 14), F('gold'), True)
            if i % 2 == 0:
                A.dazu(g, kugel(P(u, 1) - Vector((0, .03, .03)), (.055, .045, .055), 14), F('rot'), True)


def ruder(g, x, y, z0, x1, y1, z1, blatt='holz3'):
    dicht(g, [(x, y, z0), (x1, y1, z1)], [.045, .04], 'holz2')
    d = (Vector((x1, y1, z1)) - Vector((x, y, z0))).normalized()
    p = Vector((x, y, z0)) + d * .22
    w = math.atan2(d.x, d.z)
    block(g, [(tuple(p), (.17, .05, .44), (0, w, 0))], blatt, .03)


def fischerboot_teil(netz=True, korb_an_bord=True, mast=True, lampe=True, auge=True):
    """Kleines bauchiges Fischerboot, Bug nach +X: Bug und Heck hochgezogen, türkiser Streifen, Mast mit gerefftem Segel."""
    g = Gruppe('boot')

    def p(u, v, k=1.0):
        w = 2 * math.pi * u
        s, c = math.sin(w), math.cos(w)
        x = math.copysign(abs(s) ** .85, s) * (1.0 + .32 * v) * k
        y = math.copysign(abs(c) ** .72, c) * (.30 + .26 * v) * k
        return Vector((x, y, .04 + .56 * v + .36 * (abs(x) / 1.32) ** 3 * v))
    for i, m in enumerate(('holz2', 'holz', 'holz3', 'tuerkis')):
        A.dazu(g, flaeche(lambda u, v, i=i: p(u, (i + v * 1.05) / 4), 90, 4, .08), F(m), True)
    dicht(g, [p(i / 70, 1.0, 1.02) for i in range(71)], [.07] * 71, 'dunkel')
    A.dazu(g, _netz('b', [tuple(p(i / 40, .55, .93)) for i in range(40)], [tuple(range(40))]), F('holz2'))
    block(g, [((x, 0, .52), (.22, .86, .08), (0, 0, 0)) for x in (-.40, .38)], 'holz3', .02)
    for s in (-1, 1):  # Steven
        t = p(.25 if s > 0 else .75, 1.0)
        dicht(g, [t, t + Vector((s * .10, 0, .22)), t + Vector((s * .04, 0, .36))], [.08, .07, .055], 'dunkel')
        A.dazu(g, kugel(tuple(t + Vector((s * .04, 0, .40))), .075, 16), F('gold'), True)
    if auge:  # gemaltes Auge vorn am Bug, wie bei alten Booten
        e = p(.285, .62, 1.0)
        A.dazu(g, kugel((e.x, e.y - .045, e.z), (.10, .03, .065), 18), F('elfenbein'), True)
        A.dazu(g, kugel((e.x + .02, e.y - .07, e.z), (.05, .02, .05), 14), auge_mat(), True)
    if mast:
        dicht(g, [(.05, .02, .30), (.05, .02, 2.05)], [.06, .045], 'holz2')
        dicht(g, [(-.75, .02, 1.70), (.85, .02, 1.85)], [.05, .04], 'holz3')
        A.dazu(g, rohr([(-.70, -.03, 1.62), (.05, -.06, 1.66), (.80, -.03, 1.76)], [.10, .14, .09], 8), F('creme'), True)
        for x in (-.40, .05, .48):
            A.dazu(g, ring((x, -.05, 1.66 + .06 * (x + .7)), .12, .025, (0, math.pi / 2, 0)), F('tuerkis'), True)
        dicht(g, [(.05, .02, 2.0), (1.24, .0, .85)], [.012, .012], 'seil')
        dicht(g, [(.05, .02, 2.0), (-1.20, .0, .80)], [.012, .012], 'seil')
        A.dazu(g, kugel((.05, .02, 2.08), (.07, .07, .07), 12), F('gold'), True)
    if netz:  # Netzbündel über der Bordwand
        for i, (x, y, z, r) in enumerate(((-.55, -.10, .62, .26), (-.32, -.22, .58, .22), (-.70, .10, .64, .22))):
            A.dazu(g, kugel((x, y, z), (r * 1.2, r, r * .65), 20), F('netz'), True)
        for j in range(6):
            x = -.84 + .11 * j
            dicht(g, [(x, -.34, .78), (x + .03, -.46, .58), (x, -.43, .34)], [.016] * 3, 'netz')
        for x in (-.80, -.56, -.30):
            A.dazu(g, kugel((x, -.44, .36), (.055, .045, .05), 12), F('gold'), True)
    if korb_an_bord:
        fische_im_korb(g, (.55, .05, .30), .62, .4, 3)
    if lampe:
        dicht(g, [(-1.05, .0, .70), (-1.10, 0, 1.30)], [.035, .03], 'dunkel')
        B.lampe(g, -1.10, 0, 1.22, .95, 11)
    return g


def wellen(g, p, s=1.0):
    """Kleine Schaumkämme (vor Bug und Heck)."""
    for i, (x, y, l, h) in enumerate(p):
        pts = [(x - l * s, y, .03), (x - l * .3 * s, y - .02, .03 + h * s), (x + l * .2 * s, y - .03, .03 + h * 1.1 * s), (x + l * s, y, .03)]
        A.dazu(g, rohr(pts, [.012, .05 * s, .045 * s, .012], 6), A.mat('#f2fffc', .4, leucht=.15), True)


# ---------- Gebäude ----------
def bergkanzel():
    """Bergkanzel: Felskanzel auf grünem Blumenhang unter türkisem Sonnensegel, Pult mit Schriftrolle, Picknickdecken davor."""
    g = Gruppe('kanzel')
    H = lambda x, y: max(0, -.62 + .92 * math.sqrt(max(0, 1 - (x / 2.25) ** 2 - ((y - .45) / 1.5) ** 2)))
    A.dazu(g, kugel((0, .45, -.62), (2.25, 1.5, .92), 56), F('wiese'), True)
    block(g, [((0, .48, .72), (1.75, 1.05, .92), (0, 0, 0))], 'fels', .22)
    for i, (x, y, z, r) in enumerate(((-.98, .55, .52, (.50, .58, .52)), (.98, .52, .48, (.46, .56, .48)), (0, 1.02, .92, (.84, .30, .52)),
                                      (-.66, -.02, .34, (.28, .24, .26)), (.70, -.04, .32, (.26, .22, .24)))):
        A.dazu(g, B.klotz((x, y, z), r, i + 11), F('fels2' if i % 2 else 'fels'))
    for x, y, z, r in ((-1.02, .52, .98, .26), (.98, .50, .92, .24), (-.55, 1.05, 1.38, .22), (.60, 1.0, 1.36, .20)):
        moos(g, x, y, z, r)
    zs, vorn = 1.10, -.04
    for i in range(4):
        top = zs - .26 * (i + 1) + .02
        block(g, [((0, vorn - .12 - .23 * i, top / 2), (.84 - .05 * i, .25, top), (0, 0, 0))], 'fels2' if i % 2 else 'fels', .06)
    blumen_streu(g, [(-1.30, .10), (-1.05, -.20), (1.20, .05), (1.45, .35), (-1.62, .55), (1.62, .62), (-1.42, 1.05), (1.38, 1.10), (-.50, -.42), (.48, -.45), (-1.85, .15), (1.88, .20)], 3, 1.3, H)
    # Pult mit Schriftrolle
    A.dazu(g, drehkoerper([(.20, 0), (.12, .08), (.09, .22), (.14, .42)], p=(0, .38, 1.16)), F('holz2'), True)
    r = Matrix.Rotation(math.radians(38), 3, 'X')
    P = lambda x, y, z: Vector((0, .33, 1.70)) + r @ Vector((x, y, z))
    block(g, [(P(0, 0, 0), (.78, .52, .08), r)], 'holz3', .03)
    A.dazu(g, flaeche(lambda u, v: P(-.28 + .56 * u, -.21 + .42 * v, .06 + .02 * math.sin(math.pi * u)), 10, 4, .02), F('creme'), True)
    for x in (-.32, .32):
        A.dazu(g, rohr([P(x, -.25, .09), P(x, .25, .09)], [.06, .06], 8), F('creme'), True)
        for y in (-.28, .28):
            A.dazu(g, kugel(P(x, y, .09), (.05, .03, .05), 12), F('gold'), True)
    for i in range(4):
        dicht(g, [P(-.22, -.13 + .08 * i, .085), P(.20 - .05 * (i % 2), -.13 + .08 * i, .085)], [.011, .011], 'holz2')
    # Sonnensegel auf vier Pfosten, Kreuz obendrauf
    for s in (-1, 1):
        for y, h in ((-.02, 2.45), (1.02, 2.85)):
            dicht(g, [(s * .98, y, .80 if y < 0 else 1.0), (s * .98, y, h)], [.075, .065], 'holz2')
            A.dazu(g, kugel((s * .98, y, h + .04), .085, 14), F('gold'), True)
    segel(g, -1.16, 1.16, 1.06, -.10, 2.88, 2.46, 7, ('tuerkis', 'creme'), .28, .10, 'gelb')
    block(g, [((0, 1.02, 3.04), (.17, .17, .42), (0, 0, 0))], 'dunkel')
    B.kreuz(g, 0, 1.02, 3.16, .74)
    for s in (-1, 1):
        B.lampe(g, s * .98, -.14, 1.88, 1.15, 14)
    # Decken mit Kissen davor, ein Korb Brot an der Treppe
    decke(g, (-1.05, -1.05, 0), 14, b=1.05, t=.70, farben=('rot', 'gelb'), n=5, saat=1)
    decke(g, (1.05, -1.05, 0), -14, b=1.05, t=.70, farben=('blau', 'creme'), n=5, saat=2)
    for x, y, f in ((-1.30, -1.0, 'gelb'), (-.82, -1.12, 'tuerkis'), (.82, -1.12, 'rot'), (1.30, -1.0, 'gelb')):
        kissen(g, x, y, .04, f, 1.0, .2 * x)
    brote_im_korb(g, (.72, -.62, .0), .62, .3, 4, 0, 3)
    krug(g, -.70, -.64, 0, 1.0, 'ton', 'tuerkis')
    return g


def uferbuehne():
    """Uferbühne: Holzbühne am See mit Steg und Boot, goldene Harfe, Trommeln, Lampions an der Leine."""
    g = Gruppe('ufer')
    pfuetze(g, .55, .80, 2.45, 1.30, 2, sand=.08)
    # Bühne auf Pfählen
    zb, x0, x1, y0, y1 = .52, -1.45, 1.05, -.62, .70
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        block(g, [((x0 + (x1 - x0) * (i + .5) / 7, (y0 + y1) / 2, zb), ((x1 - x0) / 7 * .97, y1 - y0, .14), (0, 0, 0)) for i in range(7) if i % 3 == k], m)
    block(g, [((x, y, zb / 2 - .02), (.16, .16, zb), (0, 0, 0)) for x in (x0 + .12, x1 - .12, (x0 + x1) / 2) for y in (y0 + .1, y1 - .1)], 'dunkel')
    block(g, [(((x0 + x1) / 2, y0 - .05, zb - .10), (x1 - x0 + .06, .10, .14), (0, 0, 0))], 'tuerkis', .03)
    block(g, [((-.20, y0 - .17 - .20 * i, (zb - .13) - .17 * i), (.90, .24, .12), (0, 0, 0)) for i in range(2)], 'holz3')
    block(g, [((-.20, y0 - .17 - .20 * i, (zb - .13) / 2 - .17 * i / 2), (.80, .16, (zb - .13) - .17 * i), (0, 0, 0)) for i in range(2)], 'holz2')
    # Steg ins Wasser
    for k, m in enumerate(('holz3', 'holz')):
        block(g, [((x1 + .08 + .20 * i, .74, .40), (.19, .62, .10), (0, 0, 0)) for i in range(7) if i % 2 == k], m, .02)
    block(g, [((x, y, .18), (.12, .12, .44), (0, 0, 0)) for x in (1.35, 2.30) for y in (.46, 1.0)], 'dunkel')
    dicht(g, [(2.30, .46, .40), (2.30, .46, .72)], [.07, .06], 'dunkel')
    for i in range(3):
        A.dazu(g, ring((2.30, .46, .52 + .05 * i), .085, .025), F('seil'), True)
    bt = fischerboot_teil(netz=False, korb_an_bord=False, mast=False, lampe=False)
    setze(g, bt, (1.95, -.02, -.04), .62, (0, 0, math.radians(-8)))
    dicht(g, [(2.30, .46, .62), (2.40, .20, .36), (2.50, .02, .40)], [.014, .014, .014], 'seil')
    # Rahmen mit Lampions und Kreuz
    for x in (x0 + .18, x1 - .18):
        dicht(g, [(x, y1 - .10, zb), (x, y1 - .10, 2.72)], [.085, .07], 'holz2')
        A.dazu(g, kugel((x, y1 - .10, 2.76), .09, 14), F('gold'), True)
    dicht(g, [(x0 + .05, y1 - .10, 2.55), (x1 - .05, y1 - .10, 2.55)], [.08, .08], 'holz3')
    block(g, [(((x0 + x1) / 2, y1 - .10, 2.80), (.16, .16, .42), (0, 0, 0))], 'dunkel')
    B.kreuz(g, (x0 + x1) / 2, y1 - .10, 2.92, .70)
    a, e = Vector((x0 + .18, y1 - .16, 2.40)), Vector((x1 - .18, y1 - .16, 2.40))
    leine = [a.lerp(e, t) - Vector((0, 0, .38 * math.sin(math.pi * t))) for t in (i / 12 for i in range(13))]
    dicht(g, leine, [.012] * 13, 'dunkel')
    for i, t in enumerate((.14, .32, .5, .68, .86)):
        p = a.lerp(e, t) - Vector((0, 0, .38 * math.sin(math.pi * t) + .17))
        f = ('#ffb02a', '#ffd23e', '#ff8a2a', '#ffd23e', '#ffb02a')[i]
        A.dazu(g, kugel(tuple(p), (.13, .13, .15), 20), A.mat(f, .45, leucht=1.4), True)
        for z in (.14, -.14):
            A.dazu(g, ring(tuple(p + Vector((0, 0, z))), .065, .02), F('rot'), True)
        l = licht('POINT', tuple(p - Vector((0, .2, 0))), (0, 0, 0), 6, '#ffb040', .1)
        l.parent = g.leer
    # Harfe (wie Babel) und zwei Trommeln
    hx, hz = -.95, zb + .06
    dicht(g, [(hx, .05, hz), (hx - .27, .05, hz + .45), (hx - .19, .05, hz + 1.0), (hx + .10, .05, hz + 1.13), (hx + .34, .05, hz + .91), (hx + .62, .05, hz + .97)], [.11, .10, .10, .09, .08, .10], 'gold')
    dicht(g, [(hx, .05, hz), (hx + .30, .05, hz + .45), (hx + .62, .05, hz + .97)], [.13, .12, .10], 'gold')
    for i in range(5):
        k = (i + 1) / 6
        dicht(g, [Vector((hx, .05, hz)).lerp(Vector((hx + .62, .05, hz + .97)), k), Vector((hx - .21, .05, hz + .95)).lerp(Vector((hx + .50, .05, hz + .95)), k)], [.018, .018], 'creme')
    for x, y, r, h in ((.18, -.10, .30, .48), (.70, .20, .27, .66)):
        A.dazu(g, drehkoerper([(r * .80, 0), (r * 1.06, h * .5), (r, h)], p=(x, y, zb + .07)), F('tuerkis'), True)
        A.dazu(g, kugel((x, y, zb + .07 + h), (r * .98, r * .98, .05), 28), F('creme'), True)
        for z in (.05, h - .05):
            A.dazu(g, ring((x, y, zb + .07 + z), r * (1.0 if z > .1 else .84), .05), F('gold'), True)
        for k in range(6):
            w = k * math.pi / 3
            dicht(g, [(x + r * .82 * math.cos(w), y + r * .82 * math.sin(w), zb + .12), (x + r * .99 * math.cos(w), y + r * .99 * math.sin(w), zb + .07 + h - .05)], [.018, .018], 'seil')
    for s in (-1, 1):
        pfahl_lampe(g, -.20 + s * 1.05, y0 - .30, 1.20, 1.1, 14)
    return g


def fischerlager():
    """Fischerlager: gestreiftes Zelt, Netze zum Trocknen, Lagerfeuer mit Fisch am Spieß, Ruder."""
    g = Gruppe('lager')
    zelt_teil(g, -.88, -.30, .95, 1.0, 2.10, 'tuerkis', 'creme')
    B.lampe(g, -.88, -.28, 1.38, 1.25, 15)
    for x in (.42, 1.92):
        dicht(g, [(x, .55, 0), (x, .55, 1.95)], [.08, .065], 'holz2')
        A.dazu(g, kugel((x, .55, 1.99), .085, 14), F('gold'), True)
    dicht(g, [(.30, .55, 1.82), (2.04, .55, 1.82)], [.065, .065], 'holz3')
    netzwand(g, .48, 1.86, .52, 1.78, 1.05, 8, 5, .10)
    ruder(g, 2.18, .20, 0, 2.00, .52, 1.55)
    ruder(g, 2.38, .32, 0, 2.02, .56, 1.42, 'tuerkis')
    # Lagerfeuer mit Spieß
    fx, fy = .55, -.70
    B.feuer(g, fx, fy, .85)
    for s in (-1, 1):
        x = fx + s * .62
        dicht(g, [(x, fy, 0), (x, fy, .88)], [.045, .04], 'holz2')
        dicht(g, [(x, fy, .82), (x - .09, fy, 1.02)], [.035, .03], 'holz2')
        dicht(g, [(x, fy, .82), (x + .09, fy, 1.02)], [.035, .03], 'holz2')
    dicht(g, [(fx - .80, fy, .96), (fx + .82, fy, .96)], [.026, .026], 'holz3')
    for dx in (-.32, .34):
        fisch(g, (fx + dx, fy, .96), .50, (0, 0, 0), 0 if dx < 0 else 1)
    fische_im_korb(g, (1.55, -.55, 0), .72, .3, 3)
    bank(g, -1.25, -.45, -.95, 0, .15)
    A.dazu(g, kugel((-1.62, -.62, .10), (.20, .18, .12), 18), F('netz'), True)
    return g


def feigenbaum_teil(g, x, y, s=1.0, feigen=True):
    """Feigenbaum: dicker krummer Stamm, große runde Laubballen, breite gelappte Blätter, lila Feigen."""
    P = lambda a, b, c: (x + a * s, y + b * s, c * s)
    st = [rohr([P(0, 0, 0), P(.08, 0, .55), P(-.05, 0, 1.05), P(.05, 0, 1.45)], [.26 * s, .20 * s, .18 * s, .16 * s]),
          rohr([P(.0, 0, 1.0), P(-.45, .05, 1.42), P(-.80, .05, 1.70)], [.13 * s, .10 * s, .08 * s]),
          rohr([P(.03, 0, 1.15), P(.48, .02, 1.48), P(.78, .05, 1.80)], [.13 * s, .10 * s, .08 * s]),
          rohr([P(.05, 0, 1.40), P(.08, .15, 1.95)], [.12 * s, .08 * s])]
    for w in (.6, 2.0, 3.6, 5.0):
        st.append(rohr([P(0, 0, .12), P(.30 * math.cos(w), .30 * math.sin(w), 0)], [.14 * s, .05 * s]))
    A.dazu(g, verschmelzen(st, .03 * s, 4), F('rinde'), True)
    q = random.Random(7)
    for i, (a, b, c, r) in enumerate(((-.78, .05, 1.88, .52), (.78, .05, 1.92, .54), (0, .20, 2.25, .66), (-.38, -.25, 1.90, .48), (.40, -.24, 1.98, .50), (.02, -.22, 2.30, .44), (-1.05, .2, 1.62, .36), (1.08, .2, 1.70, .36))):
        A.dazu(g, B.klotz(P(a, b, c), (r * 1.05 * s, r * s, r * .82 * s), i + 30), F(('feige', 'blatt2', 'feige', 'blatt')[i % 4]))
    for i, (a, b, c, w) in enumerate(((-1.25, -.15, 1.55, 3.3), (1.30, -.12, 1.62, -.2), (-.60, -.55, 1.80, 4.2), (.62, -.55, 1.88, 5.2), (0, -.50, 2.55, 4.7), (-.95, -.40, 2.15, 3.9), (1.0, -.40, 2.20, 5.6))):
        c0 = Vector(P(a, b, c))
        d = Vector((math.cos(w), -.35, math.sin(w) * .2 + .2)).normalized()
        nrm = d.cross(Vector((0, 0, 1))).normalized()
        for lap, (dw, l) in enumerate(((0, .46), (.75, .34), (-.75, .34))):  # drei Lappen
            dd = (d * math.cos(dw) + nrm * math.sin(dw)).normalized()
            A.dazu(g, flaeche(lambda u, v, dd=dd, l=l: c0 + dd * l * s * u + (dd.cross(Vector((0, 0, 1))).normalized()) * (v - .5) * .40 * l * s * 2 * math.sin(math.pi * min(1, u * .9 + .1)) ** .7 + Vector((0, 0, .08 * s * math.sin(math.pi * u))), 10, 6, .04 * s), F('blatt' if (i + lap) % 2 else 'feige'), True)
    if feigen:
        for i, (a, b, c) in enumerate(((-.55, -.55, 1.55), (.30, -.62, 1.62), (.85, -.40, 1.50), (-1.0, -.30, 1.38), (-.15, -.58, 1.92), (.60, -.58, 1.95), (-.70, -.50, 2.05))):
            A.dazu(g, kugel(P(a, b, c), (.085 * s, .085 * s, .10 * s), 16), F('olive'), True)
            A.dazu(g, kugel(P(a - .02, b - .06, c + .03), (.02 * s, .01 * s, .02 * s), 8), A.mat('#ffffff', .3, leucht=.5), True)


def lehrstein():
    """Lehrstein: großer flacher Stein als Pult mit offener Schriftrolle unter einem Feigenbaum, Kreuzpfahl mit Laterne."""
    g = Gruppe('lehrstein')
    feigenbaum_teil(g, -.70, .55, 1.0)
    A.dazu(g, B.klotz((.35, -.05, .34), (.95, .66, .40), 41), F('fels2'))
    for i, (x, y, rr) in enumerate(((-.42, -.35, .22), (1.12, -.30, .20), (.95, .35, .26))):
        A.dazu(g, B.klotz((x, y, rr * .5), (rr * 1.2, rr, rr * .9), i + 45), F('fels'))
    r = Matrix.Rotation(math.radians(16), 3, 'X')
    block(g, [((.35, -.12, .74), (1.70, 1.05, .26), r)], 'fels', .11)
    moos(g, -.30, .25, .86, .20)
    moos(g, 1.0, .25, .86, .18)
    P = lambda x, y, z: Vector((.35, -.12, .74)) + r @ Vector((x, y, z))
    A.dazu(g, flaeche(lambda u, v: P(-.56 + 1.12 * u, -.32 + .64 * v, .14 + .03 * math.sin(math.pi * u * 2) ** 2), 16, 4, .02), F('creme'), True)
    for x in (-.62, .62):
        A.dazu(g, rohr([P(x, -.35, .19), P(x, .35, .19)], [.085, .085], 8), F('creme'), True)
        for y in (-.40, .40):
            A.dazu(g, kugel(P(x, y, .19), (.07, .045, .07), 12), F('gold'), True)
    for i in range(5):
        for s in (-1, 1):
            dicht(g, [P(s * .10, -.21 + .095 * i, .15), P(s * (.44 - .07 * (i % 2)), -.21 + .095 * i, .15)], [.014, .014], 'holz2')
    dicht(g, [P(0, .30, .17), P(.02, -.36, .17), P(.04, -.52, .02)], [.022, .026, .022], 'rot')
    A.dazu(g, B.klotz((1.42, -.62, .12), (.28, .24, .16), 44), F('fels'))
    oellampe(g, 1.40, -.64, .24, 1.2, 10)
    # Kreuzpfahl mit Laterne
    dicht(g, [(1.55, .35, 0), (1.55, .35, 2.30)], [.09, .075], 'holz2')
    B.kreuz(g, 1.55, .35, 2.28, .66)
    dicht(g, [(1.55, .35, 1.92), (1.05, .30, 1.98)], [.05, .045], 'dunkel')
    dicht(g, [(1.10, .30, 1.96), (1.10, .30, 1.78)], [.012, .012], 'dunkel')
    B.lampe(g, 1.10, .30, 1.62, 1.15, 14)
    B.lampe(g, -.28, .05, 1.62, 1.0, 12)
    dicht(g, [(-.28, .05, 1.92), (-.30, .1, 2.05)], [.012, .012], 'dunkel')
    for i, (x, f) in enumerate(((-.40, 'rot'), (.35, 'blau'), (1.05, 'gelb'))):
        kissen(g, x, -.98 - .05 * (i % 2), 0, f, 1.3, .2 * (i - 1))
    k = korb(g, (-1.18, -.62, 0), .75, (0, 0, .3), r=.40, h=.42)
    for i, (x, y, w) in enumerate(((-.10, .0, .3), (.12, .05, -.25), (0, -.10, .05))):
        A.dazu(k, rohr([(x - .05 * math.sin(w), y, .25), (x + .10 * math.sin(w), y, .80)], [.08, .08], 8), F('creme'), True)
        A.dazu(k, kugel((x + .10 * math.sin(w), y, .84), (.06, .06, .05), 12), F('gold'), True)
    blumen_streu(g, [(-1.62, .10), (-1.25, .40), (-.20, .62), (1.80, -.20), (1.95, .20), (1.70, -.80)], 1, 1.3)
    return g


def brotstand():
    """Brotkorb-Stand: Theke voller Brot- und Fischkörbe unter blau-weiß gestreiftem Sonnensegel."""
    g = Gruppe('stand')
    x0, x1, yv = -1.20, 1.20, -.50
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        block(g, [((x0 + (x1 - x0) * (i + .5) / 8, yv, .42), ((x1 - x0) / 8 * .97, .14, .84), (0, 0, 0)) for i in range(8) if i % 3 == k], m)
    block(g, [((0, yv + .32, .42), (x1 - x0, .55, .80), (0, 0, 0))], 'holz2')
    block(g, [((0, yv + .22, .90), (x1 - x0 + .22, .80, .12), (0, 0, 0))], 'holz3', .03)
    block(g, [((0, yv - .09, .58), (x1 - x0 - .1, .05, .16), (0, 0, 0))], 'blau', .02)
    for i in range(7):
        A.dazu(g, kugel((x0 + .2 + i * .333, yv - .11, .58), (.04, .02, .04), 10), F('gold'), True)
    brote_im_korb(g, (-.72, yv + .22, .96), .74, .2, 5, 0, 2)
    brote_im_korb(g, (.05, yv + .20, .96), .82, -.3, 6, 0, 5)
    fische_im_korb(g, (.80, yv + .22, .96), .74, .5, 4)
    # Regal hinten mit Broten
    block(g, [((0, .55, .80), (2.3, .30, 1.6), (0, 0, 0))], 'holz2')
    block(g, [((0, .40, .62 + .50 * k), (2.3, .40, .08), (0, 0, 0)) for k in range(3)], 'holz3', .02)
    for k in range(2):
        for i in range(6):
            laib(g, (-.95 + .38 * i, .40, .66 + .50 * k), .42, (0, 0, i * 1.3), 'brot' if (i + k) % 2 else 'brot2')
    for s in (-1, 1):
        dicht(g, [(s * 1.32, yv - .38, 0), (s * 1.32, yv - .38, 2.05)], [.075, .065], 'holz2')
        dicht(g, [(s * 1.32, .78, 0), (s * 1.32, .78, 2.40)], [.075, .065], 'holz2')
    segel(g, -1.45, 1.45, .84, -.95, 2.42, 2.0, 7, ('blau', 'creme'), .26, .08, 'gelb')
    block(g, [((0, .80, 2.58), (.17, .17, .38), (0, 0, 0))], 'dunkel')
    B.kreuz(g, 0, .80, 2.66, .70)
    for x in (-.75, .75):
        dicht(g, [(x, -.90, 1.96), (x, -.90, 1.78)], [.012, .012], 'dunkel')
        B.lampe(g, x, -.90, 1.60, 1.1, 14)
    # Körbe daneben
    k1 = korb(g, (-1.70, -.25, 0), .70, (0, 0, .2), r=.45, h=.40)
    brote_im_korb(g, (-1.68, -.22, .29), .62, .9, 5, 0, 8)
    brote_im_korb(g, (-1.55, -.85, 0), .62, -.4, 4, 0, 9)
    krug(g, 1.62, -.70, 0, 1.55, 'ton', 'tuerkis')
    krug(g, 1.86, -.30, 0, 1.25, 'tuerkis', 'gold')
    return g


def deckenkreis():
    """Deckenkreis: bunte Picknickdecken im Kreis, Kissen, Körbe, Krüge; rundes Segel mit Lampions und Kreuz."""
    g = Gruppe('kreis')
    farben = (('rot', 'gelb'), ('blau', 'creme'), ('lila', 'gelb'), ('tuerkis', 'creme'), ('orange', 'rot'))
    for i, w in enumerate((-28, 30, 90, 150, 208)):
        a = math.radians(w)
        decke(g, (1.30 * math.cos(a), .20 + 1.02 * math.sin(a), 0), w + 90, b=1.25, t=.80, farben=farben[i], n=5, saat=i)
        kissen(g, 1.46 * math.cos(a) - .22 * math.sin(a), .20 + 1.14 * math.sin(a) + .22 * math.cos(a), .05, ('rot', 'gelb', 'blau', 'kissen', 'tuerkis')[i], 1.1, a)
        kissen(g, 1.46 * math.cos(a) + .22 * math.sin(a), .20 + 1.14 * math.sin(a) - .22 * math.cos(a), .05, ('gelb', 'rot', 'gelb', 'tuerkis', 'blau')[i], 1.1, a)
    decke(g, (0, .05, -.01), 0, b=1.15, t=1.05, farben=('creme', 'gelb'), n=5, saat=9, saum='rot')
    dicht(g, [(0, .40, 0), (0, .40, 2.55)], [.09, .07], 'holz2')
    brote_im_korb(g, (-.22, -.05, .04), .78, .3, 5, 2, 4)
    krug(g, .40, -.12, .04, 1.1, 'ton', 'gelb')
    krug(g, .30, .30, .04, .9, 'tuerkis', 'gold')
    fische_im_korb(g, (-.45, .45, .04), .55, -.4, 3)
    for i in range(12):
        w0, w1 = 2 * math.pi * i / 12, 2 * math.pi * (i + 1) / 12
        A.dazu(g, flaeche(lambda u, v, a=w0, e=w1: Vector((1.12 * v * math.cos(a + (e - a) * u), .40 + 1.0 * v * math.sin(a + (e - a) * u), 2.52 - .42 * v - .05 * math.sin(math.pi * v) - .10 * v ** 4 * math.sin(math.pi * u))), 6, 8, .05),
               F('gelb' if i % 2 else 'tuerkis'), True)
    for i in range(12):
        w = 2 * math.pi * i / 12
        p = (1.13 * math.cos(w), .40 + 1.01 * math.sin(w), 2.02)
        if math.sin(w) < .3:
            dicht(g, [p, (p[0], p[1], p[2] - .16)], [.01, .01], 'dunkel')
            A.dazu(g, kugel((p[0], p[1], p[2] - .27), (.10, .10, .12), 18), A.mat('#ffc02a' if i % 2 else '#ffa020', .45, leucht=1.3), True)
            A.dazu(g, ring((p[0], p[1], p[2] - .17), .05, .018), F('rot'), True)
        else:
            A.dazu(g, kugel(p, (.06, .06, .07), 12), F('rot'), True)
    A.dazu(g, kugel((0, .40, 2.54), (.14, .14, .08), 14), F('gold'), True)
    B.kreuz(g, 0, .40, 2.57, .62)
    for s in (-1, 1):
        pfahl_lampe(g, s * 1.85, -.75, 1.05, 1.05, 13)
    return g


# ---------- Fahrzeug, Deko ----------
def karren():
    """Fischerboot auf seiner eigenen kleinen Welle (gleitet über den Weg)."""
    g = Gruppe('karren')
    pfuetze(g, 0, -.02, 1.85, .82, 4)
    wellen(g, [(1.55, -.35, .30, .10), (1.62, .25, .22, .08), (-1.55, -.30, .26, .07), (-1.45, .30, .22, .06), (.40, -.80, .28, .06), (-.55, -.78, .24, .05)])
    for i, (x, y, z) in enumerate(((1.78, -.45, .45), (1.90, -.20, .62), (1.70, .05, .40), (-1.78, -.15, .35))):
        A.dazu(g, kugel((x, y, z), (.06 - .01 * (i % 2),) * 3, 12), A.mat('#e8fffb', .3, leucht=.3), True)
    bt = fischerboot_teil()
    setze(g, bt, (0, 0, -.06), 1.0)
    return g


def boot_deko():
    """Fischerboot am Ufer: auf Sand gezogen, hinten etwas Wasser."""
    g = Gruppe('bootdeko')
    pfuetze(g, -.35, .55, 1.65, .62, 6, sand=0.0)
    A.dazu(g, _netz('sand', [(-.05 + 1.85 * math.cos(2 * math.pi * i / 64) * (1 + .05 * math.sin(6 * math.pi * i / 64)), .05 + .80 * math.sin(2 * math.pi * i / 64), .004) for i in range(64)], [tuple(range(64))]), F('sand'))
    bt = fischerboot_teil(netz=True, korb_an_bord=False, mast=False, lampe=False)
    setze(g, bt, (.15, -.05, .0), 1.0, (math.radians(-4), 0, math.radians(8)))
    ruder(g, -1.30, -.55, .02, -.20, -.62, .14)
    fische_im_korb(g, (1.45, -.40, 0), .55, .2, 3)
    return g


def netze_deko():
    g = Gruppe('netze')
    for x in (-.85, .85):
        dicht(g, [(x, 0, 0), (x, 0, 1.75)], [.08, .065], 'holz2')
        A.dazu(g, kugel((x, 0, 1.79), .085, 14), F('gold'), True)
        A.dazu(g, B.klotz((x, -.05, .06), (.18, .15, .10), 3 + int(x > 0)), F('fels'))
    dicht(g, [(-1.0, 0, 1.62), (1.0, 0, 1.62)], [.06, .06], 'holz3')
    netzwand(g, -.80, .80, -.03, 1.58, 1.0, 8, 5, .10)
    fische_im_korb(g, (.55, -.45, 0), .55, .2, 3)
    return g


def olivenbaum():
    """Knorriger Olivenbaum: gedrehter Stamm, silbergrüne Laubballen, schwarze Oliven."""
    g = Gruppe('olive')
    st = [rohr([(0, 0, 0), (.12, 0, .40), (-.06, 0, .80), (.04, 0, 1.22)], [.25, .19, .17, .15]),
          rohr([(.06, -.02, .22), (.30, -.04, .62), (.22, 0, 1.0), (.10, 0, 1.25)], [.13, .11, .10, .09]),
          rohr([(-.06, .02, .10), (-.26, .04, .45), (-.16, .02, .80)], [.12, .10, .08]),
          rohr([(-.05, 0, 1.20), (-.45, .02, 1.40), (-.78, .05, 1.62)], [.10, .08, .06]), rohr([(.08, 0, 1.22), (.48, .02, 1.42), (.82, .05, 1.60)], [.10, .08, .06]),
          rohr([(0, 0, 1.25), (.05, .08, 1.85)], [.10, .07])]
    for w in (.4, 1.9, 3.3, 4.8):
        st.append(rohr([(0, 0, .14), (.36 * math.cos(w), .30 * math.sin(w), 0)], [.16, .05]))
    A.dazu(g, verschmelzen(st, .025, 4), F('rinde'), True)
    for i, (x, y, z, r) in enumerate(((-.78, .05, 1.66, .40), (.80, .05, 1.68, .42), (0, .15, 2.06, .48), (-.42, -.28, 1.72, .36), (.40, -.30, 1.78, .38), (.02, -.25, 2.14, .34),
                                      (-1.12, .12, 1.48, .30), (1.12, .10, 1.50, .30), (-.40, .30, 2.0, .36), (.42, .30, 2.02, .36), (0, -.35, 1.62, .30))):
        A.dazu(g, B.klotz((x, y, z), (r * 1.15, r, r * .74), i + 50), F(('oliv', 'oliv2')[i % 2]))
    for i, (x, y, z) in enumerate(((-.62, -.52, 1.48), (.30, -.62, 1.55), (.86, -.36, 1.40), (-1.05, -.22, 1.30), (-.10, -.56, 1.88), (.55, -.52, 1.98), (-.30, -.60, 1.30))):
        for k in range(2):
            A.dazu(g, kugel((x + .07 * k, y, z - .05 * k), (.05, .05, .065), 12), F('nacht'), True)
    return g


def feigenbaum():
    g = Gruppe('feige')
    feigenbaum_teil(g, 0, 0, 1.0)
    return g


def blumen_deko():
    g = Gruppe('blumen')
    q = random.Random(4)
    p = []
    for i in range(22):
        w, r = i * 2.4, .10 + .045 * i
        p.append((r * math.cos(w) * 1.15, r * math.sin(w) * .65))
    for i in range(9):  # Blätterbüschel
        w = i * 2 * math.pi / 9
        A.dazu(g, kugel((.62 * math.cos(w), .36 * math.sin(w), .06), (.20, .14, .09), 14, (0, 0, w)), F('blatt' if i % 2 else 'blatt2'), True)
    blumen_streu(g, p, 2, 1.6)
    return g


def picknick(farben, leute, korbart='brot', saat=0, b=1.95, t=1.30, dreh=0):
    g = Gruppe('picknick')
    decke(g, (0, 0, 0), dreh, b=b, t=t, farben=farben, n=6, saat=saat)
    leute_setzen(g, leute)
    if korbart == 'brot':
        brote_im_korb(g, (.02, -.32, .04), .55, .4, 4, 1, saat + 3)
    elif korbart == 'fisch':
        fische_im_korb(g, (.05, -.30, .04), .55, .4, 3)
    return g


def decke1():
    return picknick(('rot', 'gelb'), [(sitzend('winken', 'gruen', 'schwarz', 'mittel', bart=True), -.50, .26, 15), (sitzend('essen', 'blau', 'schwarz', 'mittel', frau=True, tuch='rot'), .42, .26, -15),
                                       (sitzend('jubeln', 'orange', 'braun', 'mittel', kind=True), .70, -.30, -20)], 'brot', 1)


def decke2():
    return picknick(('blau', 'creme'), [(sitzend('essen', 'lila', 'grau', 'mittel', frau=True, tuch='gelb'), -.42, .20, 18), (sitzend('essen', 'rot', 'schwarz', 'dunkel', kind=True), .45, .14, -18)], 'fisch', 2, 1.70, 1.15)


def satt_gruppe(nr):
    if nr == 1:
        l = [(sitzend('winken', 'rot', 'schwarz', 'mittel', bart=True), -.52, .30, 12), (sitzend('rufen', 'gelb', 'braun', 'mittel', frau=True, tuch='tuerkis'), .48, .30, -12),
             (sitzend('jubeln', 'blau', 'schwarz', 'mittel', kind=True), -.68, -.34, 18), (sitzend('winken', 'rosa', 'braun', 'hell', kind=True, frau=True), .70, -.36, -18)]
        f = ('lila', 'gelb')
    elif nr == 2:
        l = [(sitzend('rufen', 'tuerkis', 'schwarz', 'dunkel', bart=True), -.66, .10, 16), (sitzend('winken', 'orange', 'braun', 'mittel'), 0, .32, 0),
             (sitzend('jubeln', 'lila', 'schwarz', 'mittel', frau=True), .66, .08, -16)]
        f = ('tuerkis', 'creme')
    else:
        l = [(sitzend('winken', 'creme', 'grau', 'mittel', bart=True), -.55, .28, 12), (sitzend('rufen', 'rot', 'grau', 'mittel', frau=True, tuch='lila'), .52, .30, -12),
             (sitzend('jubeln', 'gruen', 'blond', 'hell', kind=True), .02, -.36, 0)]
        f = ('orange', 'rot')
    g = Gruppe('gruppe')
    decke(g, (0, -.08, 0), 0, b=2.15, t=1.45, farben=f, n=6, saat=nr + 10)
    leute_setzen(g, l)
    return g


def leute_mit_korb(kind, fische):
    """Arche-Figur „tragen“, die Kiste wird ein Korb voller Brote (und Fische)."""
    alt = WF.kiste
    WF.kiste = lambda g, x, y, s=.45, d=0, z=0: brote_im_korb(g, (x, y + .02, z - .10), .58, .2, 5, fische, 3)
    if kind:
        o = WF.mensch('tragen', 'blau', 'schwarz', 'mittel', kind=True)
    else:
        o = WF.mensch('tragen', 'creme', 'braun', 'mittel', bart=True, tuch=None)
        dicht(o, [(.22, -.02, .98), (-.20, -.10, .62)], [.07, .07], 'rot')  # Schärpe
    WF.kiste = alt
    o.leer.scale = (1.6, 1.6, 1.6) if not kind else (1.6 * .78,) * 3
    return o


def schilf_deko():
    g = Gruppe('schilf')
    pfuetze(g, .05, .10, 1.05, .50, 3)
    s = WF.schilf()
    setze(g, s, (0, .15, 0), 1.0)
    for i, (x, y) in enumerate(((-.70, -.30), (.75, -.25))):
        A.dazu(g, B.klotz((x, y, .06), (.18, .14, .10), i + 2), F('fels'))
    return g


def fels_deko():
    g = Gruppe('fels')
    for i, (x, y, r) in enumerate(((-.30, 0, .48), (.40, .04, .34), (.10, -.34, .22))):
        A.dazu(g, B.klotz((x, y, r * .45), (r * 1.1, r, r * .95), i + 21), F('fels' if i != 1 else 'fels2'))
    for x, y, z in ((-.30, .05, .64), (.45, .02, .46)):
        for k in (-1, 0, 1):
            dicht(g, [(x + k * .05, y, z - .04), (x + k * .12, y - .02, z + .18 - .05 * abs(k))], [.03, .006], 'blatt' if k else 'blatt3')
    blumen_streu(g, [(-.75, -.20), (.78, -.22), (-.10, -.58), (.45, -.50)], 5, 1.3)
    return g


def steg_deko():
    g = Gruppe('steg')
    pfuetze(g, 0, .25, 1.55, .78, 8)
    for k, m in enumerate(('holz3', 'holz', 'holz2')):
        block(g, [((-.10, -.65 + .21 * i, .34), (.78, .20, .09), (0, 0, 0)) for i in range(8) if i % 3 == k], m, .02)
    block(g, [((x, y, .14), (.11, .11, .38), (0, 0, 0)) for x in (-.45, .25) for y in (-.62, .25, .82)], 'dunkel')
    for x in (-.45, .25):
        dicht(g, [(x, .82, .30), (x, .82, .70)], [.065, .06], 'dunkel')
        A.dazu(g, kugel((x, .82, .72), (.075, .075, .04), 12), F('gold'), True)
    for i in range(3):
        A.dazu(g, ring((.25, .82, .48 + .05 * i), .08, .024), F('seil'), True)
    dicht(g, [(.25, .82, .52), (.55, .60, .05), (.85, .70, .04)], [.015, .015, .015], 'seil')
    A.dazu(g, kugel((-.75, .25, .06), (.10, .10, .07), 12), F('gold'), True)
    return g


def koerbe():
    g = Gruppe('koerbe')
    korb(g, (-.42, .08, 0), .95, (0, 0, .2), r=.45, h=.40)
    fische_im_korb(g, (.45, .10, 0), .92, -.3, 4)
    brote_im_korb(g, (-.02, -.05, .40), .82, .6, 5, 0, 6)
    brote_im_korb(g, (.30, -.62, 0), .55, .2, 4, 0, 7)
    return g


def kruege():
    g = Gruppe('kruege')
    krug(g, -.30, .10, 0, 1.75, 'ton', 'creme')
    krug(g, .34, .16, 0, 1.45, 'tuerkis', 'gold')
    krug(g, .02, -.30, 0, 1.15, 'ton2', 'ton')
    return g


def laterne():
    """Öllampe am Pfahl: Holzpfahl, kleine Schale obendrauf, Tonlampe mit Flamme."""
    g = Gruppe('laterne')
    dicht(g, [(0, 0, 0), (.015, 0, .60), (0, 0, 1.12)], [.12, .095, .09], 'holz2')
    for z in (.84, .92):  # Seilwicklung
        A.dazu(g, ring((0, 0, z), .095, .026), F('seil'), True)
    A.dazu(g, drehkoerper([(.06, 0), (.22, .06), (.30, .14)], p=(0, 0, 1.10)), F('ton2'), True)
    A.dazu(g, ring((0, 0, 1.24), .30, .035), F('gold'), True)
    oellampe(g, -.06, -.02, 1.18, 1.35, 16)
    for i, (x, y, r) in enumerate(((-.19, -.08, .18), (.18, -.06, .15), (0, .14, .14))):
        A.dazu(g, B.klotz((x, y, r * .5), (r * 1.1, r, r * .8), i + 5), F('fels'))
    blumen_streu(g, [(-.36, -.16), (.34, -.20), (.30, .10)], 3, .9)
    return g


# ---------- UI, Truhe, Minispiele ----------
def brot_symbol():
    g = Gruppe('brot')
    laib(g, (0, 0, 0), 1.0, (0, 0, 0))
    return g


def korb_fische():
    g = Gruppe('kiste')
    fische_im_korb(g, (0, 0, 0), 1.0, .2, 4)
    return g


def stand_korb():
    """Der Weidenkorb des Jungen: fünf Brote, zwei Fische, Henkel."""
    g = Gruppe('stand')
    k = korb(g, (0, 0, 0), 1.0, (0, 0, 0), r=.50, h=.40, henkel=True)
    for i, (x, y, z, w) in enumerate(((-.27, -.12, .40, .2), (.0, -.16, .44, -.3), (.27, -.11, .40, .5), (-.14, .12, .54, 1.0), (.14, .12, .55, 2.0))):
        laib(k, (x, y, z), .50, (math.radians(24 if y < 0 else 10), math.radians(-12 * x / .27), w))
    fisch(k, (-.18, -.10, .66), .60, (math.radians(30), math.radians(-14), math.radians(172)), 0)
    fisch(k, (.18, -.02, .74), .60, (math.radians(30), math.radians(-14), math.radians(8)), 1)
    return g


def truhe(auf=False):
    """Großer geflochtener Deckelkorb mit goldenem Band; offen überquellend mit Broten und Fischen."""
    g = Gruppe('truhe')
    st = (1.0, .72)
    korb(g, (0, 0, 0), 1.0, (0, 0, 0), r=.80, h=.90, stauch=st)
    for z in (.50, .59):
        A.dazu(g, ring((0, 0, z), .80 + .015, .045, stauch=(st[0], st[1], 1)), F('gold'), True)
    for i in range(8):  # Goldnieten auf dem Band
        w = math.pi * (1.1 + .8 * i / 7)
        A.dazu(g, kugel((.82 * math.cos(w), .82 * st[1] * math.sin(w), .545), (.035, .035, .035), 10), F('gold'), True)
    A.dazu(g, kugel((0, -.60, .62), (.17, .06, .21), 20), F('gold'), True)
    A.dazu(g, kugel((0, -.655, .62), (.05, .03, .065), 12), F('nacht'), True)
    for s in (-1, 1):
        A.dazu(g, ring((s * .86, 0, .72), .14, .05, (math.pi / 2, 0, 0)), F('weide2'), True)

    def deckel(lg, p, w):
        d = Gruppe('deckel')
        A.dazu(d, drehkoerper([(.87, 0), (.85, .10), (.70, .26), (.40, .38), (.001, .42)], seg=56, stauch=st), F('weide'), True)
        for i in range(16):  # Flechtstäbe vom Rand zur Mitte
            a = 2 * math.pi * (i + .5) / 16
            pts = [(r * math.cos(a) * st[0], r * math.sin(a) * st[1], z + .012) for r, z in ((.84, .10), (.70, .26), (.42, .375), (.16, .41))]
            dicht(d, pts, [.022, .022, .02, .015], 'weide2')
        A.dazu(d, ring((0, 0, .05), .875, .06, stauch=(st[0], st[1], 1)), F('gold'), True)
        A.dazu(d, ring((0, 0, .22), .735, .035, stauch=(st[0], st[1], 1)), F('weide2'), True)
        A.dazu(d, kugel((0, 0, .45), (.13, .13, .10), 20), F('gold'), True)
        A.dazu(d, ring((0, 0, .44), .10, .03), F('gold'), True)
        return setze(lg, d, p, 1.0, (w, 0, 0))
    if not auf:
        deckel(g, (0, 0, .90), 0)
    else:
        deckel(g, (0, .77, 1.50), math.radians(-104))
        A.dazu(g, kugel((0, 0, .90), (.72, .50, .14)), A.mat('#ffd860', .4, leucht=1.6), True)
        q = random.Random(3)
        lagen = [(-.46, -.16, .86), (-.16, -.24, .88), (.16, -.24, .88), (.46, -.16, .86), (-.52, .16, .88), (-.18, .12, .92), (.18, .12, .92), (.52, .16, .88),
                 (-.30, -.06, 1.06), (.02, -.08, 1.10), (.32, -.04, 1.06), (-.12, .14, 1.12), (.18, .16, 1.12), (.0, .02, 1.26)]
        for i, (x, y, z) in enumerate(lagen):
            laib(g, (x, y, z), .56, (q.uniform(.1, .45), q.uniform(-.3, .3), q.uniform(0, 6)), 'brot' if i % 4 else 'brot2')
        fisch(g, (-.40, -.05, 1.22), .66, (math.radians(25), math.radians(-48), math.radians(165)), 0)
        fisch(g, (.40, -.03, 1.24), .66, (math.radians(25), math.radians(-48), math.radians(15)), 1)
        fisch(g, (.02, .18, 1.40), .62, (0, math.radians(-75), math.radians(90)), 0)
        licht('POINT', (0, -.6, 1.9), (0, 0, 0), 18, '#ffc040', .3)
    return g


def brot_gebrochen():
    """Quest „Brot brechen“: Laib in zwei Hälften, innen helle Krume, Krümel fliegen."""
    g = Gruppe('gebrochen')
    for s in (-1, 1):
        h = laib_teil('brot')
        # Hälfte: Schnittfläche als heller Halbkreis, der Rest des Laibs wird an der Mitte abgeschnitten (Boolean)
        bpy.ops.mesh.primitive_cube_add(size=2, location=(-s * 1.0, 0, 0))
        c = bpy.context.object
        c.scale = (1, 1, 1)
        for t in h.teile:
            m = t.modifiers.new('b', 'BOOLEAN')
            m.operation, m.object = 'DIFFERENCE', c
        c.parent = h.leer
        c.hide_render = True
        prof = []
        for i in range(17):
            a = -.45 + (math.pi / 2 + .45) * i / 16
            prof.append((.40 * max(0, math.cos(a)) ** .7 * .93, .30 * (math.sin(a) - math.sin(-.45)) / (1 - math.sin(-.45)) * .93 + .01))
        pts = [(-p[0], p[1]) for p in reversed(prof)] + [(p[0], p[1]) for p in prof[:-1]]
        pl = A.platte(pts, -.02, .04, .01)
        pl.rotation_euler = (0, 0, math.pi / 2)
        h.dazu(pl, F('krume'), 0, glatt=True)
        q = random.Random(4 + s)
        for i in range(9):  # kleine Poren in der Krume
            y, z = q.uniform(-.26, .26), q.uniform(.04, .22)
            h.dazu(kugel((-s * .022, y, z), (.006, .016 + .012 * (i % 3), .012 + .01 * (i % 2)), 8), F('ton2'), 0, glatt=True)
        setze(g, h, (s * .30, .05 * (s > 0), .06 * (s > 0)), 1.0, (0, math.radians(s * 10), math.radians(s * 40)))
    for i, (x, y, z, r) in enumerate(((-.02, -.10, .52, .045), (.08, -.05, .62, .035), (-.10, -.04, .66, .03), (.02, -.08, .74, .025), (.13, -.12, .48, .03))):
        A.dazu(g, B.klotz((x, y, z), (r, r * .9, r * .8), i + 60), F('krume'))
    return g


def teller():
    """Quest „Alle satt!“: Tonteller mit Brot und Fisch."""
    g = Gruppe('teller')
    A.dazu(g, drehkoerper([(.30, 0), (.70, .05), (.82, .12)], seg=56), F('ton2'), True)
    A.dazu(g, ring((0, 0, .14), .77, .06), F('ton2'), True)
    A.dazu(g, ring((0, 0, .175), .77, .03), F('tuerkis'), True)
    A.dazu(g, ring((0, 0, .135), .60, .018), F('tuerkis'), True)
    laib(g, (-.22, .12, .06), .72, (0, 0, .5))
    fisch(g, (.18, -.12, .17), .92, (math.radians(-6), 0, math.radians(-28)), 0)
    return g


def stein():
    """Grauer runder Stein (Minispiel „Brot brechen“: nicht treffen)."""
    g = Gruppe('stein')
    A.dazu(g, B.klotz((0, 0, .30), (.46, .38, .31), 81, .32), F('kiesel'))
    for x, z, r in ((-.26, .46, .03), (.32, .30, .035), (-.06, .18, .025), (.12, .52, .02), (-.36, .24, .02)):  # dunkle Sprenkel
        A.dazu(g, kugel((x, -.34 + abs(x) * .22, z), (r, .02, r * .8), 10), F('kiesel2'), True)

    return g


def fisch_bild(art=0):
    g = Gruppe('fischbild')
    fisch(g, (0, 0, 0), 1.0, (0, math.radians(-8), 0), art)
    return g


def satt_fisch():
    g = Gruppe('sattfisch')
    fisch(g, (0, 0, .10), 1.0, (math.radians(-10), 0, math.radians(-20)), 0)
    return g


def satt_korb(art):
    g = Gruppe('sattkorb')
    if art == 'brot':
        brote_im_korb(g, (0, 0, 0), 1.0, .3, 6, 0, 11)
    else:
        fische_im_korb(g, (0, 0, 0), 1.0, .3, 5)
    return g


# Name: (Bau, Drehung, Neigung der Kamera)
M = {'jugendgottesdienst': (bergkanzel, 6, 22), 'lobpreis': (uferbuehne, 10, 22), 'pfadfinder': (fischerlager, 6, 22), 'bibel': (lehrstein, 8, 22), 'kirchencafe': (brotstand, -8, 22), 'jugendkreis': (deckenkreis, 0, 30),
     'karren': (karren, -22, 26),
     'boot': (boot_deko, -16, 26), 'netze': (netze_deko, 10, 22), 'olivenbaum': (olivenbaum, 0, 18), 'feigenbaum': (feigenbaum, 0, 18), 'blumen': (blumen_deko, 0, 30),
     'decke1': (decke1, 0, 34), 'decke2': (decke2, 0, 34), 'junge': (lambda: leute_mit_korb(True, 2), 26, 20), 'juenger': (lambda: leute_mit_korb(False, 0), -24, 20),
     'schilf': (schilf_deko, 0, 26), 'fels': (fels_deko, 0, 24), 'steg': (steg_deko, 18, 30), 'koerbe': (koerbe, 0, 26), 'kruege': (kruege, 0, 22), 'laterne': (laterne, 0, 20),
     'brot': (brot_symbol, 0, 32), 'kiste': (korb_fische, 0, 24), 'stand': (stand_korb, 0, 28), 'truhe': (truhe, 16, 26), 'truheauf': (lambda: truhe(True), 16, 26),
     'quest-brot': (brot_gebrochen, 0, 24), 'quest-satt': (teller, 0, 42),
     'brot-laib': (brot_symbol, 0, 22), 'brot-fisch': (fisch_bild, 0, 6), 'brot-stein': (stein, 0, 22),
     'satt-gruppe1': (lambda: satt_gruppe(1), 0, 36), 'satt-gruppe2': (lambda: satt_gruppe(2), 0, 36), 'satt-gruppe3': (lambda: satt_gruppe(3), 0, 36),
     'satt-korb-brot': (lambda: satt_korb('brot'), 0, 34), 'satt-korb-fisch': (lambda: satt_korb('fisch'), 0, 28), 'satt-fisch': (satt_fisch, 0, 40)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis')
SCHWEBEN = ('brot', 'brot-laib', 'brot-fisch', 'satt-fisch', 'quest-brot')  # unten nichts abschneiden

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        f, d, neig = M[n]
        r = 1.9 if n in GROSS else 1.2
        o = f()
        o.setzen(0, 0, 0, d, o.leer.scale[0])
        licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 330 * r * r, '#ffdfae', 1.6 * r)  # warme tiefe Nachmittagssonne
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#8fb4ff', 4 * r)     # kühle Schattenseite (See)
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 330 * r * r, '#ffc070', 1.5 * r)    # Lichtkante
        rahmen(neig)
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -3 if n in SCHWEBEN else -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        if os.environ.get('SKALA'):
            bpy.context.scene.render.resolution_percentage = int(os.environ['SKALA'])
        if os.environ.get('MASKE'):  # nur die Lichtquellen weiß, alles andere schwarz (export.py baut daraus die Lichter a/b)
            for m in bpy.data.materials:
                if not m.use_nodes:
                    continue
                p = m.node_tree.nodes.get('Principled BSDF')
                hell = p is not None and p.inputs['Emission Strength'].default_value >= .7
                nodes, links = m.node_tree.nodes, m.node_tree.links
                e, out = nodes.new('ShaderNodeEmission'), [k for k in nodes if k.type == 'OUTPUT_MATERIAL']
                e.inputs['Color'].default_value = (1, 1, 1, 1) if hell else (0, 0, 0, 1)
                e.inputs['Strength'].default_value = 1
                for k in out:
                    links.new(e.outputs[0], k.inputs['Surface'])
            for o in bpy.data.objects:
                if o.type == 'LIGHT':
                    o.hide_render = True
            bpy.context.scene.world.use_nodes = False
            bpy.context.scene.world.color = (0, 0, 0)
            bpy.context.scene.view_settings.view_transform = 'Standard'
            bpy.context.scene.view_settings.look = 'None'
            bpy.context.scene.view_settings.exposure = 0
            bpy.context.scene.cycles.use_denoising = False
            n = n + '-maske'
        rendern(os.path.join(ziel, n + '.png'))
