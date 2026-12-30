# Alle Bilder des 48-h-Events „David gegen Goliath“ (1.33.0, Wunsch Lukas 30.12.2026: drei neue 48-h-Events nach Babel, eigener
# Look je Event). Gleicher wuchtiger Comic-Look wie Babel/Arche (Bausteine und Farben von dort, werkzeuge/arche/, werkzeuge/babel/):
# saftiges Grün, Leinen, Bronze, rote und blaue Fahnen, warmes Holz, klare Morgensonne mit kühlem Himmelsblau. Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/david/welt
# ENTWURF=1 rendert in halber Größe (zum schnellen Ansehen).
import importlib.util
import math
import os
import random
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import bausteine as A
import bilder as B  # Arche
import wimmel_figuren as WF
from bilder import farbe, F as F_ARCHE, lampe, klotz, feuer, kreuz
from bausteine import bpy, Vector, Matrix, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, lin, licht, rendern, bogen, rahmen
_s = importlib.util.spec_from_file_location('babel_bilder', os.path.join(HIER, '..', 'babel', 'bilder.py'))
BB = importlib.util.module_from_spec(_s)
_s.loader.exec_module(BB)

FARBEN = {
    'gras': ('#2c6e2c', '#6cc23e', '#d8f78a'), 'gras2': ('#25602e', '#4fa63c', '#b8e86a'),
    'oliv': ('#46602a', '#94b452', '#e6f4a8'), 'oliv2': ('#3a5226', '#7a9a44', '#cfe692'), 'rinde': ('#4e3a2c', '#8e7458', '#d4bc98'),
    'leinen': ('#cfa874', '#fff0cc', '#ffffff'), 'bronze': ('#8e4c16', '#e39a3c', '#fff0b0'), 'bronze2': ('#7a3e12', '#c47a2a', '#ffd48a'),
    'blau': ('#173f8a', '#3a86e0', '#b4e0ff'), 'kiesel': ('#344462', '#7f97bc', '#eef4ff'), 'kiesel2': ('#454e62', '#9aa6bc', '#f6f8ff'),
    'kiesel3': ('#4e5a6e', '#a8b8c8', '#f8fcff'), 'fels': ('#86745e', '#dccbaa', '#fffaf0'), 'fels2': ('#6c5c4c', '#b8a588', '#f6e8cc'),
    'kaese': ('#c8861e', '#ffd24c', '#fff4c0'), 'rinde_k': ('#a8661a', '#e8a038', '#ffd890'), 'brot': ('#8e4a1a', '#d8913e', '#ffd896'),
    'esel': ('#5e5a6c', '#a49eb2', '#eee8f6'), 'leder': ('#5e3016', '#a45c2a', '#eaa66a'), 'baer': ('#4a2614', '#8c5230', '#d8945e'),
    'schnauze': ('#a87a54', '#e8c296', '#fff0d0'), 'wasser': ('#1f7ab8', '#4cc4ec', '#c8f6ff'), 'ton': ('#9a4a22', '#e0864a', '#ffc896'),
    'gold': ('#c88214', '#ffd23e', '#fff6bc'),
    'rosa': ('#b86878', '#f4a8b4', '#ffe4e8'), 'leinen2': ('#c49a66', '#f4dcae', '#fff8e8'), 'rot2': ('#8a2228', '#c8443a', '#ff9a80'), 'haar_david': ('#5e2412', '#a8502a', '#eaa070'), 'helmbusch': ('#8a1e22', '#e04038', '#ffa088'),
}


def F(n):
    if n in FARBEN:
        return farbe(*FARBEN[n])
    return BB.F(n)  # Babel, sonst Arche


def glanz(n, rau=.28):
    """Wie F, aber glatt glänzend (Kiesel, Bronze)."""
    return farbe(*FARBEN[n], rau=rau)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m) if isinstance(m, str) else m, True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))


def dicht(g, p, r, m):
    A.dazu(g, rohr(p, r, 6), F(m) if isinstance(m, str) else m, True)


def stein(g, p, r, saat, m='fels', kanten=.6):
    A.dazu(g, klotz(p, r, saat, kanten), F(m))


def gesprenkelt(n):
    """Kiesel-Material: wie F, satt glänzend, mit feinen dunklen und hellen Sprenkeln (liest sich als Stein, nicht als Bonbon)."""
    m = farbe(*FARBEN[n], rau=.40)
    t = m.node_tree
    if 'sprenkel' in t.nodes:
        return m
    p = t.nodes['Principled BSDF']
    alt = p.inputs['Base Color'].links[0].from_socket
    tc, vo = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeTexVoronoi')
    vo.name = 'sprenkel'
    vo.inputs['Scale'].default_value = 16
    t.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    for farbe_, grenze, saat in (('#2c3446', .16, 0), ('#ffffff', .10, 1)):
        mp = t.nodes.new('ShaderNodeMapping')
        mp.inputs['Location'].default_value = (saat * 3.7, saat * 1.3, 0)
        v2 = t.nodes.new('ShaderNodeTexVoronoi')
        v2.inputs['Scale'].default_value = 16 if saat == 0 else 11
        t.links.new(tc.outputs['Object'], mp.inputs[0])
        t.links.new(mp.outputs[0], v2.inputs['Vector'])
        k = A.rampe(t, v2.outputs['Distance'], [(grenze * .6, '#8c8c8c'), (grenze, '#000000')])
        mx = t.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        t.links.new(k, mx.inputs[0])
        t.links.new(alt, mx.inputs[6])
        mx.inputs[7].default_value = lin(farbe_)
        alt = mx.outputs[2]
    t.links.new(alt, p.inputs['Base Color'])
    return m


def kiesel(g, p, r, m='kiesel', dreh=(0, 0, 0), licht_an=True, saat=0):
    """Glatter, glänzender Bachkiesel (leicht unregelmäßig, gesprenkelt) mit hellem Glanzpunkt."""
    ob = kugel(p, r, 40, dreh)
    s0 = Vector((saat * 2.3 + p[0] * 5, p[1] * 5, 0))
    for v in ob.data.vertices:
        v.co *= 1 + .07 * B.noise.noise(v.co * (2.2 / max(r)) + s0)
    A.dazu(g, ob, gesprenkelt(m), True)
    if licht_an:
        m2 = Matrix.Rotation(dreh[2], 3, 'Z') @ Matrix.Rotation(dreh[1], 3, 'Y') @ Matrix.Rotation(dreh[0], 3, 'X')
        q = Vector(p) + m2 @ Vector((-r[0] * .34, -r[1] * .40, r[2] * .86))
        A.dazu(g, kugel(tuple(q), (r[0] * .16, r[1] * .10, r[2] * .05), 16, dreh), A.mat('#ffffff', .3, leucht=.35), True)


def fahne(g, x, y, z0, h, m='rot', lang=.85, hoch=.5, saat=0, wimpel=False, rand='gold'):
    """Fahnenstange mit Goldspitze und wehendem Tuch (nach +X)."""
    dicht(g, [(x, y, z0), (x, y, z0 + h)], [.05, .04], 'holz2')
    A.dazu(g, kugel((x, y, z0 + h + .05), .075, 16), F('gold'), True)
    top = z0 + h - .06

    def tuch(u, v):
        k = (1 - .62 * u) if wimpel else 1.0  # Wimpel läuft spitz zu
        zm = top - hoch / 2 - .10 * u * u     # hängt nach außen etwas durch
        return Vector((x + .04 + lang * u, y + .10 * math.sin(u * 5.2 + saat) * u, zm + (v - .5) * hoch * k))
    A.dazu(g, flaeche(tuch, 24, 6, .035), F(m), True)
    if rand:
        dicht(g, [tuch(i / 20, 1.0) for i in range(21)], [.022] * 21, rand)
        dicht(g, [tuch(i / 20, 0.0) for i in range(21)], [.022] * 21, rand)


def kegelbahnen(g, mx, my, profil, n, farben, rx=1.0, ry=1.0, luecke=(), dick=.05, durchhang=.05, nv=10):
    """Zeltwand/-dach aus n Stoffbahnen: profil(v) → (radius, höhe); jede Bahn hängt zwischen den Stangen leicht durch."""
    for i in range(n):
        if i in luecke:
            continue
        w0, w1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n

        def f(u, v, a=w0, e=w1):
            w = a + (e - a) * u
            r, z = profil(v)
            r *= 1 - durchhang * math.sin(math.pi * u) * math.sin(math.pi * min(1, v * 1.1))
            return Vector((mx + r * rx * math.cos(w), my + r * ry * math.sin(w), z))
        A.dazu(g, flaeche(f, 6, nv, dick), F(farben[i % len(farben)]), True)


def zacken(g, mx, my, r, z, n, farben, rx=1.0, ry=1.0, gr=.13):
    """Zackenborte: kleine runde Lappen hängen am Dachrand."""
    for i in range(n):
        w = 2 * math.pi * (i + .5) / n
        A.dazu(g, kugel((mx + r * rx * math.cos(w), my + r * ry * math.sin(w), z - gr * .55), (gr, .03, gr * .9), 16, (0, 0, w + math.pi / 2)), F(farben[i % len(farben)]), True)


def oellampe(g, x, y, z, s=1.0, watt=8):
    """Kleine Tonlampe mit Tülle und Flamme."""
    A.dazu(g, kugel((x, y, z + .06 * s), (.16 * s, .11 * s, .07 * s), 20), F('ton'), True)
    A.dazu(g, rohr([(x + .10 * s, y, z + .07 * s), (x + .22 * s, y, z + .09 * s)], [.05 * s, .035 * s], 8), F('ton'), True)
    A.dazu(g, ring((x - .02 * s, y, z + .12 * s), .05 * s, .016 * s), F('ton'), True)
    for f, k, r, h in (('#ff7a1a', 1.0, .055, .20), ('#ffc22a', 1.4, .035, .14), ('#fff6a0', 1.8, .018, .08)):
        A.dazu(g, rohr([(x + .23 * s, y, z + .10 * s), (x + .235 * s, y, z + (.10 + h * .5) * s), (x + .22 * s, y, z + (.10 + h) * s)], [r * s, r * .7 * s, .004], 7), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x + .23 * s, y - .12 * s, z + .22 * s), (0, 0, 0), watt * s, '#ffa040', .06)
    l.parent = g.leer


def flamme(g, x, y, z, s=1.0, watt=20):
    """Dicke Comic-Flamme aus drei Schichten (Feuerschale, Lagerfeuer)."""
    for f, k, b, h, v in (('#ff5a1a', .9, .24, .80, 0), ('#ff9a1f', 1.1, .17, .58, .10), ('#ffe05a', 1.3, .10, .36, .19)):
        for dx, m in ((0, 1), (-.13, .66), (.14, .58)):
            A.dazu(g, rohr([(x + dx * s, y - v * s, z), (x + dx * 1.3 * s, y - v * s, z + h * m * .35 * s), (x + dx * 1.0 * s + .03 * s, y - v * s, z + h * m * .75 * s), (x + dx * .7 * s, y - v * s, z + h * m * s)],
                             [b * .7 * m * s, b * m * s, b * .5 * m * s, .008], 7), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x, y - .3 * s, z + .4 * s), (0, 0, 0), watt * s, '#ff9a30', .15)
    l.parent = g.leer


def kessel(g, x, y, s=1.0):
    """Dreibein mit hängendem Kessel über einem Feuer."""
    feuer(g, x, y, s * .85)
    for i in range(3):
        w = i * 2 * math.pi / 3 + .3
        dicht(g, [(x + .62 * s * math.cos(w), y + .55 * s * math.sin(w), 0), (x, y, 1.15 * s)], [.04 * s, .03 * s], 'holz2')
    dicht(g, [(x, y, 1.15 * s), (x, y, .78 * s)], [.012 * s, .012 * s], 'dunkel')
    A.dazu(g, drehkoerper([(.06 * s, 0), (.20 * s, .06 * s), (.24 * s, .20 * s), (.20 * s, .32 * s), (.22 * s, .34 * s)], p=(x, y, .44 * s)), F('nacht'), True)
    A.dazu(g, ring((x, y, .78 * s), .20 * s, .018 * s, (math.pi / 2, 0, 0)), F('dunkel'), True)
    A.dazu(g, kugel((x, y, .77 * s), (.19 * s, .19 * s, .02 * s), 20), F('kaese'), True)


def brot(g, x, y, z, s=1.0, dreh=0.0):
    """Runder Laib mit zwei Einschnitten."""
    A.dazu(g, kugel((x, y, z + .09 * s), (.22 * s, .20 * s, .12 * s), 28, (0, 0, dreh)), F('brot'), True)
    for k in (-1, 1):
        c, e = math.cos(dreh), math.sin(dreh)
        A.dazu(g, kugel((x + k * .07 * s * c, y + k * .07 * s * e, z + .20 * s), (.025 * s, .13 * s, .012 * s), 12, (0, 0, dreh)), F('creme'), True)


def kaese(g, x, y, z, s=1.0, keil=False):
    """Käselaib: dicke Scheibe mit Rinde, auf Wunsch mit herausgeschnittenem Keil."""
    A.dazu(g, drehkoerper([(.26 * s, 0), (.28 * s, .06 * s), (.28 * s, .14 * s), (.24 * s, .20 * s)], p=(x, y, z)), F('kaese'), True)
    A.dazu(g, ring((x, y, z + .10 * s), .28 * s, .025 * s), F('rinde_k'), True)
    if keil:
        A.dazu(g, A.platte([(x, z + .002), (x + .30 * s, z + .002), (x + .30 * s, z + .20 * s), (x, z + .20 * s)], y - .01, .02, 0), F('creme'))


def krug(g, x, y, z, s, m='ton', henkel=True):
    A.dazu(g, drehkoerper([(.09 * s, 0), (.17 * s, .14 * s), (.15 * s, .30 * s), (.07 * s, .38 * s), (.10 * s, .46 * s)], p=(x, y, z)), F(m), True)
    if henkel:
        A.dazu(g, ring((x + .16 * s, y, z + .28 * s), .07 * s, .026 * s, (math.pi / 2, 0, 0)), F(m), True)
    A.dazu(g, ring((x, y, z + .22 * s), .165 * s, .018 * s), F('creme' if m != 'gold' else 'bronze'), True)


def korb(g, x, y, z=0, s=1.0, inhalt='brot'):
    A.dazu(g, drehkoerper([(.30 * s, 0), (.40 * s, .22 * s), (.44 * s, .42 * s)], p=(x, y, z)), F('stroh2'), True)
    for zz, r in ((.10, .345), (.25, .41), (.42, .44)):
        A.dazu(g, ring((x, y, z + zz * s), r * s, .045 * s), F('holz3'), True)
    if inhalt == 'brot':
        for i, (a, b) in enumerate(((-.16, .05), (.16, .08), (0, -.14))):
            brot(g, x + a * s, y + b * s, z + .30 * s + .04 * s * i, s * .85, i * .9)
    elif inhalt == 'kiesel':
        for i, (a, b) in enumerate(((-.15, .05), (.16, .02), (0, -.14), (.02, .14), (0, 0))):
            kiesel(g, (x + a * s, y + b * s, z + .44 * s + .06 * s * (i == 4)), (.15 * s, .13 * s, .09 * s), ('kiesel', 'kiesel2', 'kiesel3')[i % 3], (0, 0, i))


def grasbuesche(g, punkte, saat=0, h=.32):
    q = random.Random(saat)
    for x, y in punkte:
        for i in range(5):
            w = i * 1.3 + q.uniform(0, 1)
            dicht(g, [(x + .05 * math.cos(w), y + .05 * math.sin(w), 0), (x + .16 * math.cos(w), y + .12 * math.sin(w), h * q.uniform(.7, 1.1))], [.035, .006], 'gras' if i % 2 else 'gras2')


def blumen(g, punkte, farben=('rot', 'gold', 'creme')):
    for i, (x, y) in enumerate(punkte):
        dicht(g, [(x, y, 0), (x, y, .16)], [.012, .012], 'gras2')
        for k in range(5):
            w = k * 2 * math.pi / 5
            A.dazu(g, kugel((x + .045 * math.cos(w), y + .045 * math.sin(w), .17), (.035, .035, .016), 10), F(farben[i % len(farben)]), True)
        A.dazu(g, kugel((x, y, .18), .022, 10), F('gold'), True)


# ---------- Leute ----------
def person(kleid, haar, haut='hell', arme=None, schritt=0.0, bart=False, tuch=None, locken=False, mund='lachen', haarfarbe=None):
    """Figur wie wimmel_figuren.mensch (Arche), aber mit frei gesetzten Armen: arme = {seite: (ellbogen, hand)}.
    seite −1 = rechte Hand der Figur (im Bild links, wenn sie uns anschaut), +1 = linke. Vorne ist −Y."""
    g = Gruppe('person')
    st = F(kleid) if kleid in FARBEN else farbe(*WF.STOFF[kleid])
    ha, hu = farbe(*WF.HAUT[haut]), farbe(*(haarfarbe or WF.HAAR[haar]))
    t = schritt
    for q in (-1, 1):  # Beine, Schuhe (Sandalen)
        dicht(g, [(q * .13, 0, .42), (q * .14, q * t * .6, .22), (q * .14, q * t, .07)], [.095, .085, .075], ha)
        A.dazu(g, kugel((q * .14, q * t - .06, .06), (.10, .16, .07)), F('leder'), True)
    A.dazu(g, drehkoerper([(.30, .28), (.31, .42), (.25, .66), (.26, .84), (.15, .98)], stauch=(1, .80)), st, True)
    A.dazu(g, ring((0, 0, .60), .265, .042, stauch=(1, .80, 1)), F('leder'), True)
    A.dazu(g, kugel((0, -.215, .60), (.06, .03, .055)), F('gold'), True)
    A.dazu(g, kugel((0, -.02, 1.20), (.245, .235, .25), 26), ha, True)
    for q in (-1, 1):
        WF.auge(g, q * .092, -.240, 1.22, .034)
        if mund == 'grimmig':
            A.dazu(g, rohr([(q * .03, -.252, 1.30), (q * .15, -.222, 1.34)], [.024, .020], 6), hu, True)
        else:  # fröhlich gewölbt
            A.dazu(g, rohr([(q * .05, -.252, 1.335), (q * .10, -.255, 1.352), (q * .15, -.236, 1.348)], [.018, .02, .016], 6), hu, True)
        A.dazu(g, kugel((q * .24, -.01, 1.18), (.045, .05, .07)), ha, True)
    A.dazu(g, kugel((0, -.270, 1.155), (.042, .045, .042)), ha, True)
    if mund == 'lachen':  # breites Lächeln
        dicht(g, [(-.085, -.232, 1.098), (-.045, -.252, 1.068), (0, -.258, 1.060), (.045, -.252, 1.068), (.085, -.232, 1.098)], [.014, .024, .027, .024, .014], A.mat('#7a1e26', .5))
    else:
        dicht(g, [(-.06, -.248, 1.075), (0, -.262, 1.055), (.06, -.248, 1.075)], [.014, .016, .014], 'fell')
    if tuch:
        A.dazu(g, WF.tier(kugel((0, .045, 1.27), (.285, .265, .235)), kugel((0, .16, 1.05), (.22, .13, .25))), farbe(*WF.STOFF[tuch]), True)
    elif locken:
        hk = [kugel((0, .06, 1.30), (.262, .24, .20)), kugel((0, .16, 1.12), (.22, .12, .20))]
        for i in range(16):
            h = 1 - 2 * (i + .5) / 16
            w = i * 2.39996
            r = math.sqrt(max(0, 1 - h * h))
            p = Vector((.255 * r * math.cos(w), .03 + .235 * r * math.sin(w), 1.30 + .17 * h))
            if p.y < -.13 and p.z < 1.40:
                continue
            hk.append(kugel(tuple(p), .085, 14))
        hk += [kugel((x, -.17, 1.43), (.09, .08, .07)) for x in (-.12, 0, .12)]
        A.dazu(g, WF.tier(*hk), hu, True)
    else:
        hk = [kugel((0, .05, 1.30), (.268, .245, .205)), kugel((-.10, -.12, 1.42), (.15, .12, .08)), kugel((.10, -.12, 1.41), (.13, .12, .08))]
        A.dazu(g, WF.tier(*hk), hu, True)
    if bart:
        A.dazu(g, WF.tier(kugel((0, -.17, 1.02), (.18, .11, .13)), *[kugel((q * .19, -.07, 1.10), (.065, .11, .12)) for q in (-1, 1)], *[kugel((q * .06, -.245, 1.095), (.07, .04, .032), 14, (0, q * .3, 0)) for q in (-1, 1)]), hu, True)
    arme = arme or {}
    for q in (-1, 1):
        ell, hand = arme.get(q, ((q * .36, -.04, .66), (q * .30, -.16, .50)))
        A.dazu(g, rohr([(q * .22, 0, .84), ell, Vector(ell).lerp(Vector(hand), .7)], [.095, .085, .078], 6), st, True)
        A.dazu(g, kugel(hand, (.075, .075, .075), 16), ha, True)
    return g


def hirtentasche(g, x=-.20, y=-.20, z=.50, s=1.0, gurt=True):
    """Davids Ledertasche an der Hüfte, Gurt quer über die Brust."""
    A.dazu(g, kugel((x, y, z), (.15 * s, .07 * s, .13 * s), 20), F('leder'), True)
    A.dazu(g, kugel((x, y - .04 * s, z + .05 * s), (.15 * s, .05 * s, .08 * s), 16), F('dunkel'), True)
    A.dazu(g, kugel((x, y - .09 * s, z + .02 * s), (.03 * s, .015 * s, .03 * s), 10), F('gold'), True)
    if gurt:
        dicht(g, [(x - .06, y + .06, z + .10), (-.16, -.16, .86), (.10, -.18, .94), (.20, -.02, .96), (.18, .14, .86), (x + .10, y + .22, z + .10)], [.03] * 6, 'leder')


def schleuder_band(g, hand, ende, stein=True):
    """Schleuder: zwei Schnüre von der Hand zur Ledertasche mit Stein."""
    h, e = Vector(hand), Vector(ende)
    m = (h + e) / 2 + Vector((0, 0, .08))
    for d in (-.05, .05):
        dicht(g, [h, m + Vector((d, 0, 0)), e + Vector((d * 1.4, 0, 0))], [.014, .014, .014], 'leder')
    A.dazu(g, kugel(tuple(e), (.10, .06, .07), 16), F('leder'), True)
    if stein:
        kiesel(g, tuple(e + Vector((0, -.03, .03))), (.06, .05, .05), 'kiesel', licht_an=False)


def david(pose='winken'):
    """David: Hirtenjunge mit rotbraunen Locken, Leinenkittel, blaue Schärpe, Ledertasche."""
    arme = {'winken': {1: ((.42, -.02, 1.00), (.40, -.06, 1.40))},
            'stab': {1: ((.38, -.10, .74), (.34, -.20, .74)), -1: ((-.36, -.04, .70), (-.28, -.18, .58))},
            'schleudern': {-1: ((-.46, .08, 1.18), (-.34, .26, 1.66)), 1: ((.40, -.20, .92), (.30, -.46, 1.02))},
            'banner': {1: ((.42, .02, 1.22), (.40, .08, 1.72)), -1: ((-.40, -.18, .92), (-.30, -.46, 1.02))}}[pose]
    g = person('leinen', None, 'hell', arme, .16 if pose in ('schleudern', 'banner') else 0, locken=True, haarfarbe=FARBEN['haar_david'])
    # blaue Schärpe statt Ledergürtel
    A.dazu(g, drehkoerper([(.272, .545), (.282, .60), (.272, .665)], stauch=(1, .80), zu=False), F('blau'), True)
    dicht(g, [(.10, -.21, .60), (.16, -.24, .44), (.14, -.22, .34)], [.04, .035, .03], 'blau')
    hirtentasche(g, -.24, -.10, .50)
    if pose == 'stab':
        dicht(g, [(.34, -.24, .02), (.34, -.24, 1.45), (.36, -.24, 1.66), (.48, -.24, 1.72), (.56, -.24, 1.60), (.52, -.24, 1.50)], [.04] * 6, 'holz3')
    if pose == 'banner':
        schleuder_band(g, (.40, .08, 1.76), (.10, .40, 2.05))
    return g


def soldat():
    """Israelitischer Soldat: freundlich, Lederhelm, Speer und kleiner Rundschild."""
    g = person('rot', 'braun', 'mittel', {1: ((.40, -.04, .80), (.36, -.16, .74)), -1: ((-.38, -.12, .74), (-.24, -.36, .70))}, bart=True)
    A.dazu(g, drehkoerper([(.30, 0), (.30, .05), (.27, .16), (.17, .30), (.05, .40), (.0, .42)], p=(0, .04, 1.33)), glanz('bronze', .35), True)
    A.dazu(g, ring((0, .04, 1.35), .30, .04), F('bronze2'), True)
    A.dazu(g, kugel((0, .04, 1.77), .045, 12), F('gold'), True)
    dicht(g, [(.36, -.18, .02), (.36, -.18, 2.05)], [.035, .03], 'holz2')
    A.dazu(g, drehkoerper([(.05, 0), (.08, .08), (.0, .32)], p=(.36, -.18, 2.0)), F('bronze'), True)
    sch = drehkoerper([(.34, 0), (.34, .05), (.24, .10)], p=(0, 0, 0))
    sch.rotation_euler = (math.radians(80), 0, math.radians(8))
    sch.location = (-.26, -.46, .74)
    A.dazu(g, sch, F('leder'), True)
    rr = ring((0, 0, .03), .33, .035)
    rr.rotation_euler, rr.location = sch.rotation_euler, sch.location
    A.dazu(g, rr, F('bronze'), True)
    b = kugel((0, 0, .10), (.09, .09, .06), 16)
    b.rotation_euler, b.location = sch.rotation_euler, sch.location
    A.dazu(g, b, F('bronze'), True)
    return g


def goliath(speer=True):
    """Der Riese: Schuppenpanzer aus Bronze, Helm mit rotem Busch, Riesenspeer, Rundschild, grimmig-komisch."""
    g = Gruppe('goliath')
    haut, bart = farbe('#b8704a', '#f2ae84', '#ffd8bc'), farbe('#16121e', '#3a3046', '#6e6284')
    # roter Umhang hinter den Schultern
    A.dazu(g, flaeche(lambda u, v: Vector(((.50 + .32 * v) * math.cos(math.radians(-170 + 160 * u)) * 1.25, .08 + (.42 + .25 * v) * -math.sin(math.radians(-170 + 160 * u)), 2.28 - 1.95 * v + .04 * math.sin(u * 28) * v)), 40, 10, .05), F('rot2'), True)
    for q in (-1, 1):  # Beine mit Beinschienen, Sandalen
        dicht(g, [(q * .30, -.02, .10), (q * .31, 0, .60), (q * .30, 0, 1.05)], [.15, .17, .21], haut)
        A.dazu(g, drehkoerper([(.17, .14), (.205, .30), (.19, .50), (.165, .56)], p=(q * .30, -.02, 0), stauch=(1, .92)), glanz('bronze2', .35), True)
        A.dazu(g, ring((q * .30, -.02, .56), .165, .03, stauch=(1, .92, 1)), F('gold'), True)
        A.dazu(g, kugel((q * .31, -.12, .07), (.18, .27, .09)), F('leder'), True)
    A.dazu(g, drehkoerper([(.46, .78), (.50, 1.00), (.47, 1.25)], stauch=(1, .80)), F('rot'), True)
    for i in range(16):  # Lederstreifen am Rock
        w = 2 * math.pi * (i + .5) / 16
        block(g, [((.50 * math.cos(w), .40 * math.sin(w), 1.00), (.16, .05, .36), (0, -.10, w + math.pi / 2))], 'leder' if i % 2 else 'bronze2', .02)
    A.dazu(g, drehkoerper([(.47, 1.12), (.58, 1.40), (.66, 1.78), (.64, 2.08), (.46, 2.30), (.20, 2.40)], stauch=(1, .78)), glanz('bronze', .4), True)
    for r_i, z in enumerate((1.36, 1.52, 1.68, 1.84, 2.00)):  # Schuppen
        rad = {1.36: .575, 1.52: .615, 1.68: .65, 1.84: .655, 2.00: .62}[z]
        for i in range(13):
            w = -math.pi * .95 + math.pi * .9 * (i + .5 * (r_i % 2)) / 12
            p = (rad * math.cos(w), rad * .78 * math.sin(w), z)
            A.dazu(g, kugel(p, (.075, .03, .085), 14, (0, 0, w + math.pi / 2)), glanz('bronze2' if (i + r_i) % 2 else 'bronze', .35), True)
    A.dazu(g, ring((0, 0, 1.18), .49, .055, stauch=(1, .80, 1)), F('leder'), True)
    block(g, [((0, -.40, 1.18), (.20, .06, .16), (0, 0, 0))], 'gold', .03)
    for q in (-1, 1):  # Schulterstücke, Arme
        A.dazu(g, kugel((q * .62, 0, 2.18), (.26, .26, .20), 28, (0, q * -.35, 0)), glanz('bronze', .35), True)
        A.dazu(g, ring((q * .64, 0, 2.08), .21, .03, (0, q * -.35, 0)), F('bronze2'), True)
    # rechter Arm (−X) hält den Speer, linker (+X) den Schild
    dicht(g, [(-.62, 0, 2.08), (-.80, -.10, 1.62), (-.78, -.36, 1.38)], [.16, .15, .14], haut)
    A.dazu(g, ring((-.79, -.30, 1.45), .15, .05, (math.radians(-45), 0, 0)), glanz('bronze', .35), True)
    A.dazu(g, kugel((-.78, -.42, 1.36), (.16, .16, .16), 20), haut, True)
    dicht(g, [(.62, 0, 2.08), (.84, -.06, 1.66), (.70, -.40, 1.50)], [.16, .15, .14], haut)
    A.dazu(g, kugel((.66, -.46, 1.50), (.16, .16, .16), 20), haut, True)
    A.dazu(g, ring((.72, -.34, 1.56), .15, .05, (math.radians(-60), 0, math.radians(20))), glanz('bronze', .35), True)
    if speer:
        dicht(g, [(-.78, -.44, .05), (-.78, -.44, 3.65)], [.07, .06], 'holz2')
        for z in (1.18, 1.60):
            A.dazu(g, ring((-.78, -.44, z), .075, .02), F('bronze2'), True)
        A.dazu(g, drehkoerper([(.085, 0), (.13, .12), (.15, .30), (.0, .78)], p=(-.78, -.44, 3.60), stauch=(1, .35)), glanz('bronze', .3), True)
        A.dazu(g, kugel((-.78, -.44, .06), (.08, .08, .10), 14), F('bronze2'), True)
    # Schild
    sch = drehkoerper([(.62, 0), (.62, .06), (.48, .14), (.20, .19), (.0, .20)])
    sch.rotation_euler, sch.location = (math.radians(84), 0, math.radians(-24)), (.94, -.50, 1.40)
    A.dazu(g, sch, glanz('bronze2', .35), True)
    for r, d, m in ((.60, .06, 'gold'), (.40, .035, 'bronze')):
        rr = ring((0, 0, .06 if r > .5 else .145), r, d)
        rr.rotation_euler, rr.location = sch.rotation_euler, sch.location
        A.dazu(g, rr, F(m), True)
    bk = kugel((0, 0, .20), (.13, .13, .10), 20)
    bk.rotation_euler, bk.location = sch.rotation_euler, sch.location
    A.dazu(g, bk, F('gold'), True)
    for i in range(8):
        w = i * math.pi / 4
        n = kugel((.50 * math.cos(w), .50 * math.sin(w), .10), .04, 10)
        n.rotation_euler, n.location = sch.rotation_euler, sch.location
        A.dazu(g, n, F('gold'), True)
    # Kopf: breites Gesicht, Riesennase, dicke Brauen, schwarzer Lockenbart
    K = Vector((0, -.04, 2.72))
    A.dazu(g, kugel(tuple(K), (.36, .34, .37), 32), haut, True)
    for q in (-1, 1):
        A.dazu(g, kugel(tuple(K + Vector((q * .36, .0, -.04))), (.06, .07, .10)), haut, True)
        A.dazu(g, kugel(tuple(K + Vector((q * .135, -.315, .02))), (.064, .036, .052), 16), F('elfenbein'), True)
        A.dazu(g, kugel(tuple(K + Vector((q * .125, -.348, .012))), (.032, .02, .034), 14), A.mat(WF.AUGE, .15), True)
        dicht(g, [K + Vector((q * .26, -.29, .14)), K + Vector((q * .14, -.335, .10)), K + Vector((q * .03, -.36, .04))], [.052, .058, .046], bart)
    A.dazu(g, kugel(tuple(K + Vector((0, -.36, -.05))), (.10, .10, .11), 20), haut, True)
    bk = [kugel(tuple(K + Vector((0, -.22, -.24))), (.30, .18, .22))]
    for i in range(14):
        w = math.pi * (i / 13)
        bk.append(kugel(tuple(K + Vector((-.33 * math.cos(w), -.20 - .12 * math.sin(w), -.18 - .26 * math.sin(w) ** 1.5))), .10, 14))
    bk += [kugel(tuple(K + Vector((0, -.30, -.50))), (.14, .10, .12)), kugel(tuple(K + Vector((-.10, -.26, -.44))), .10, 14), kugel(tuple(K + Vector((.10, -.26, -.44))), .10, 14)]
    A.dazu(g, verschmelzen(bk, .02, 5), bart, True)
    for q in (-1, 1):  # Schnurrbart
        dicht(g, [K + Vector((0, -.43, -.14)), K + Vector((q * .12, -.41, -.14)), K + Vector((q * .22, -.35, -.21))], [.06, .055, .03], bart)
    A.dazu(g, kugel(tuple(K + Vector((0, -.415, -.27))), (.10, .035, .05), 16), F('rot'), True)
    block(g, [(tuple(K + Vector((0, -.442, -.252))), (.13, .02, .026), (0, 0, 0))], 'elfenbein', .008)
    # Helm: Kappe bis zu den Brauen, Wangenklappen, Nasenschutz, roter Busch
    A.dazu(g, drehkoerper([(.395, 0), (.405, .06), (.38, .18), (.28, .30), (.12, .36), (.0, .37)], p=tuple(K + Vector((0, .02, .14))), stauch=(1, .97)), glanz('bronze', .32), True)
    A.dazu(g, ring(tuple(K + Vector((0, .02, .16))), .40, .045, stauch=(1, .97, 1)), F('bronze2'), True)
    for q in (-1, 1):
        A.dazu(g, kugel(tuple(K + Vector((q * .34, -.10, -.02))), (.07, .16, .20), 20), glanz('bronze', .35), True)
    block(g, [(tuple(K + Vector((0, -.39, .10))), (.07, .05, .18), (0, 0, 0))], 'bronze2', .02)
    dicht(g, [K + Vector((0, .02, .48)), K + Vector((0, .02, .56))], [.06, .05], 'bronze2')
    busch = [kugel(tuple(K + Vector((0, -.34 + .76 * (i / 11), .60 + .26 * math.sin(math.pi * i / 11)))), (.09, .14, .15), 16) for i in range(12)]
    busch += [kugel(tuple(K + Vector((0, .44 + .03 * i, .50 - .13 * i))), (.08, .11, .12), 14) for i in range(5)]
    A.dazu(g, verschmelzen(busch, .02, 6), F('helmbusch'), True)
    return g


# ---------- Gebäude ----------
def zeltkapelle():
    """Großes rundes Heerlager-Zelt, Bahnen creme/rot, Vordach, Fahnen, offener Eingang mit warmem Licht, Kreuz oben."""
    g = Gruppe('zeltkapelle')
    R, rx, ry, zw = 1.30, 1.0, .82, 1.30
    A.dazu(g, _netz('boden', [(R * rx * math.cos(a * .2), R * ry * math.sin(a * .2), .02) for a in range(32)], [tuple(range(32))]), F('leinen'))
    kegelbahnen(g, 0, 0, lambda v: (R * (1 + .02 * v), zw * v), 16, ('leinen', 'leinen2'), rx, ry, luecke=(11, 12), durchhang=.03)
    kegelbahnen(g, 0, 0, lambda v: (R * 1.03, .05 + .22 * v), 16, ('rot',), rx, ry, luecke=(11, 12), durchhang=0, nv=2)
    kegelbahnen(g, 0, 0, lambda v: (R * 1.035, .30 + .05 * v), 16, ('gold',), rx, ry, luecke=(11, 12), durchhang=0, nv=1, dick=.03)
    # innen: warme Rückwand, Teppich, kleiner Tisch mit Kerze
    kegelbahnen(g, 0, 0, lambda v: (R * .93, zw * v * .98), 16, ('stroh',), rx, ry, luecke=tuple(range(9, 16)), durchhang=0)
    A.dazu(g, A.platte(bogen(0, .02, 1.3, 1.25), .55, .04, 0), A.mat('#ffb54a', .5, leucht=.55), 0)
    l = licht('POINT', (0, -.25, .95), (0, 0, 0), 70, '#ffb040', .25)
    l.parent = g.leer
    block(g, [((0, -.30, .03), (.82, 1.25, .03), (0, 0, 0))], 'rot', .01)
    block(g, [((0, .30, .30), (.62, .36, .56), (0, 0, 0))], 'holz3', .03)
    A.dazu(g, kugel((0, .30, .62), (.36, .22, .04), 20), F('elfenbein'), True)
    lampe(g, 0, .25, .80, 1.0, 10)
    # Türvorhänge zurückgebunden
    for q in (-1, 1):
        x0 = q * R * rx * math.cos(math.radians(270 + q * 22.5 * 1.0))
        dicht(g, [(q * .32, -R * ry * .98, zw), (q * .44, -R * ry * 1.02, .80), (q * .40, -R * ry * 1.0, .05)], [.09, .13, .17], 'rot')
        A.dazu(g, ring((q * .44, -R * ry * 1.02, .80), .13, .03, (math.pi / 2, 0, 0)), F('gold'), True)
    # Dach: Kegel mit Bahnen, Zackenborte, Spitze mit Kreuz
    kegelbahnen(g, 0, 0, lambda v: (R * 1.16 * (1 - v) ** 1.15 + .04, zw - .06 + 1.25 * v), 12, ('rot', 'leinen'), rx, ry, durchhang=.06, nv=12)
    zacken(g, 0, 0, R * 1.17, zw - .02, 24, ('rot', 'rot2'), rx, ry, .14)
    for i in range(12):
        w = 2 * math.pi * i / 12
        A.dazu(g, kugel((R * 1.19 * rx * math.cos(w), R * 1.19 * ry * math.sin(w), zw - .24), (.05, .05, .08), 12), F('gold'), True)
    dicht(g, [(0, 0, zw + 1.1), (0, 0, zw + 1.42)], [.05, .045], 'holz2')
    A.dazu(g, kugel((0, 0, zw + 1.22), (.10, .10, .08), 16), F('gold'), True)
    kreuz(g, 0, 0, zw + 1.36, .62)
    # Vordach auf zwei Stangen
    yv, yd = -R * ry - .02, -R * ry - .78
    for q in (-1, 1):
        dicht(g, [(q * .78, yd, 0), (q * .78, yd, 1.62)], [.06, .055], 'holz2')
        A.dazu(g, kugel((q * .78, yd, 1.68), .07, 14), F('gold'), True)
        lampe(g, q * .78, yd - .10, 1.14, 1.05, 13)
    for i in range(4):
        def f(u, v, i=i):
            x = -.86 + 1.72 * (i + u) / 4
            return Vector((x, yv + (yd - yv) * v, 1.78 - .26 * v + .05 * math.sin(math.pi * u) - .06 * math.sin(math.pi * v)))
        A.dazu(g, flaeche(f, 6, 10, .05), F('rot' if i % 2 == 0 else 'leinen'), True)
    for i in range(8):
        A.dazu(g, kugel((-.86 + 1.72 * (i + .5) / 8, yd - .02, 1.46), (.11, .03, .10), 14), F('rot2' if i % 2 else 'rot'), True)
    # Teppich vor dem Eingang
    block(g, [((0, yd + .05, .015), (.72, 1.30, .03), (0, 0, 0))], 'rot', .01)
    block(g, [((q * .33, yd + .05, .02), (.06, 1.30, .03), (0, 0, 0)) for q in (-1, 1)], 'gold', .01)
    # Fahnen und Abspannseile
    fahne(g, -1.58, .25, 0, 2.55, 'rot', .80, .46, 1)
    fahne(g, 1.52, .25, 0, 2.35, 'blau', .72, .42, 2, wimpel=True)
    for w in (200, 230, 310, 340):
        a = math.radians(w)
        p0 = Vector((R * 1.14 * rx * math.cos(a), R * 1.14 * ry * math.sin(a), zw))
        p1 = Vector((R * 1.6 * rx * math.cos(a), R * 1.6 * ry * math.sin(a), 0))
        dicht(g, [p0, p1], [.012, .012], 'seil')
        block(g, [(tuple(p1 + Vector((0, 0, .06))), (.06, .06, .16), (0, 0, 0))], 'holz2', .01)
    return g


def harfe(g, mitte, s=1.0, dreh=0.0):
    """Große goldene Harfe: Säule vorn, geschwungener Hals, Resonanzkörper hinten, Saiten."""
    m = Matrix.Rotation(dreh, 3, 'Z')
    P = lambda x, z, y=0: tuple(Vector(mitte) + m @ Vector((x * s, y * s, z * s)))
    dicht(g, [P(-.42, .05), P(-.44, .50), P(-.40, 1.10), P(-.34, 1.62)], [.075 * s, .065 * s, .07 * s, .075 * s], 'gold')
    hals = [P(-.36, 1.66), P(-.16, 1.82), P(.10, 1.62), P(.32, 1.44), P(.46, 1.52)]
    dicht(g, hals, [.08 * s, .075 * s, .07 * s, .075 * s, .085 * s], 'gold')
    dicht(g, [P(.44, 1.50), P(.28, 1.00), P(.06, .50), P(-.20, .12)], [.10 * s, .13 * s, .15 * s, .14 * s], 'holz3')
    dicht(g, [P(.49, 1.52, .02), P(.33, 1.02, .02), P(.11, .52, .02), P(-.15, .14, .02)], [.05 * s, .06 * s, .065 * s, .06 * s], 'gold')
    for k in (.3, .55, .8):
        A.dazu(g, kugel(tuple(Vector(P(-.20, .12)).lerp(Vector(P(.44, 1.50)), k) + m @ Vector((0, -.12 * s, 0))), (.06 * s, .03 * s, .06 * s), 12), F('rot'), True)
    block(g, [(P(-.20, .06), (.62 * s, .30 * s, .12 * s), m)], 'gold', .03)
    A.dazu(g, kugel(P(-.34, 1.70), .10 * s, 16), F('gold'), True)
    A.dazu(g, kugel(P(.47, 1.56), .09 * s, 16), F('rot'), True)
    for i in range(8):
        k = (i + .5) / 8
        a = Vector(P(-.34, 1.66)).lerp(Vector(P(.46, 1.50)), k) + m @ Vector((0, 0, (.10 * math.sin(math.pi * k) - .06 * k) * s))
        b = Vector(P(-.16, .14)).lerp(Vector(P(.44, 1.50)), k * .92)
        dicht(g, [a, b], [.012 * s, .012 * s], 'elfenbein')


def harfenhuegel():
    """Felsbühne mit großer goldener Harfe, rotem Teppich, Fahnen, Felsspitze mit Kreuz."""
    g = Gruppe('harfenhuegel')
    A.dazu(g, drehkoerper([(1.62, 0), (1.68, .18), (1.62, .40), (1.50, .52), (1.40, .56)], stauch=(1, .70)), F('fels'), True)
    q = random.Random(4)
    for i in range(15):  # Felsbrocken rund um den Sockel
        w = math.pi * 2 * i / 15 + q.uniform(-.1, .1)
        r = q.uniform(.22, .34)
        stein(g, (1.62 * math.cos(w), 1.62 * .70 * math.sin(w), r * .35), (r * 1.2, r, r * .9), i, 'fels' if i % 3 else 'fels2')
    for i in range(3):  # Stufen vorn
        block(g, [((0, -1.18 - .20 * i, .40 - .13 * i), (1.05 + .12 * i, .30, .14), (0, 0, 0))], 'fels' if i % 2 == 0 else 'fels2', .05)
    block(g, [((0, -.10, .57), (2.30, 1.30, .04), (0, 0, 0))], 'rot', .015)
    block(g, [((0, -.10, .575), (2.06, 1.06, .04), (0, 0, 0))], 'gold', .012)
    block(g, [((0, -.10, .58), (1.94, .94, .04), (0, 0, 0))], 'rot', .012)
    # Felswand hinten mit Spitze und Kreuz
    for i, (x, y, z, r) in enumerate(((-1.1, .62, .9, (.50, .38, .60)), (-.45, .72, 1.15, (.55, .40, .78)), (.30, .74, 1.35, (.52, .40, .95)), (.95, .66, .95, (.48, .38, .62)), (.30, .70, 2.05, (.30, .28, .40)))):
        stein(g, (x, y, z), r, i + 20, 'fels' if i % 2 == 0 else 'fels2', .45)
    kreuz(g, .30, .62, 2.30, .62)
    harfe(g, (-.05, -.18, .58), 1.25, math.radians(-14))
    # Trommel und Hocker
    A.dazu(g, drehkoerper([(.22, 0), (.27, .18), (.22, .36)], p=(.88, -.25, .58)), F('blau'), True)
    A.dazu(g, kugel((.88, -.25, .94), (.22, .22, .02), 20), F('creme'), True)
    for z in (.62, .92):
        A.dazu(g, ring((.88, -.25, z), .225, .022), F('gold'), True)
    A.dazu(g, drehkoerper([(.16, 0), (.12, .10), (.16, .26)], p=(.50, .10, .58)), F('holz3'), True)
    fahne(g, -1.40, .35, .40, 2.10, 'blau', .70, .40, 3)
    fahne(g, 1.30, .35, .40, 2.25, 'rot', .74, .42, 4, wimpel=True)
    for x in (-1.0, 1.0):
        dicht(g, [(x * 1.02, -.95, .50), (x * 1.02, -.95, 1.05)], [.05, .045], 'holz2')
        lampe(g, x * 1.02, -.98, 1.22, 1.1, 13)
    blumen(g, [(-1.55, -1.10), (1.62, -1.0), (-.85, -1.40), (1.15, -1.38)])
    return g


def kleines_zelt(g, x, y, b=.75, t=1.4, h=1.15, f1='leinen', f2='holz3', dreh=0.0, licht_an=True, kreuz_an=False):
    """Firstzelt (Heerlager): zwei Stoffseiten, Bahnen gestreift, offener Eingang vorn."""
    m = Matrix.Rotation(dreh, 3, 'Z')
    P = lambda a, b_, c: tuple(Vector((x, y, 0)) + m @ Vector((a, b_, c)))
    for s in (-1, 1):
        for i in range(4):
            def f(u, v, i=i, s=s):
                k = (i + u) / 4
                return Vector(P(s * b * v * (1 + .08 * math.sin(math.pi * v)), -t / 2 + t * k, h * (1 - v) + .04 * math.sin(math.pi * u) - .05 * math.sin(math.pi * v)))
            A.dazu(g, flaeche(f, 6, 10, .05), F(f1 if i % 2 == 0 else f2), True)
        dicht(g, [P(s * .05, -t / 2 - .04, h + .06), P(s * b * 1.04, -t / 2 - .04, 0)], [.05, .06], 'dunkel')

        def bahn(u, v, s=s):
            return Vector(P(s * (.05 + v * (b * .94 - .45 * u * v)), -t / 2 - .02 - .10 * u * v, (h - .06) * (1 - v)))
        A.dazu(g, flaeche(bahn, 8, 12, .05), F(f1), True)
    A.dazu(g, A.platte([(x - b * .88, .02), (x + b * .88, .02), (x, h * .92)], y - t / 2 + .25, .04, 0), A.mat('#5a3020', .8))
    for s in (-1, 1):
        dicht(g, [P(0, s * t / 2, 0), P(0, s * t / 2, h + .30)], [.045, .04], 'holz2')
    dicht(g, [P(0, -t / 2, h + .02), P(0, t / 2, h + .02)], [.04, .04], 'holz2')
    if licht_an:
        lampe(g, *P(0, -t / 2 + .10, h * .62), .95, 12)
    if kreuz_an:
        kreuz(g, *P(0, -t / 2, h + .26), .50)


def hirtenstab(g, x, y, z=0, h=1.6, kipp=.2, m='holz3', d=.04):
    dicht(g, [(x, y, z), (x + kipp * .5, y, z + h * .5), (x + kipp, y, z + h), (x + kipp + .10 * d / .04, y, z + h + .16 * d / .04), (x + kipp + .22 * d / .04, y, z + h + .06 * d / .04), (x + kipp + .18 * d / .04, y, z + h - .06 * d / .04)], [d] * 6, m)


def hirtenlager():
    """Hirtenlager: kleines Firstzelt, Lagerfeuer mit Kessel, Hirtenstab, zwei Schafe, Holzbank."""
    g = Gruppe('hirtenlager')
    kleines_zelt(g, -.70, .25, .95, 1.6, 1.55, 'leinen', 'blau', kreuz_an=True)
    fahne(g, -.70, 1.05, 1.55, .80, 'rot', .55, .28, 2, wimpel=True, rand=None)
    kessel(g, .55, -.55, 1.0)
    hirtenstab(g, .30, .55, 0, 1.55, .35)
    block(g, [((-.70, -1.18, .34), (1.20, .32, .10), (0, 0, .05))], 'holz3', .03)
    block(g, [((-.70 + a * .44, -1.18, .16), (.12, .26, .32), (0, 0, .05)) for a in (-1, 1)], 'holz2', .03)
    for o, x, y, d, k in ((B.schaf(1), 1.40, .05, -30, .70), (B.schaf(3), 1.30, -.95, -60, .62)):
        o.setzen(x, y, 0, d, k)
        o.leer.parent = g.leer
    # Holzstapel und Wasserschlauch
    for i, (x, z) in enumerate(((-1.75, .10), (-1.55, .10), (-1.65, .28))):
        dicht(g, [(x, -.35, z), (x, .25, z)], [.10, .10], 'holz2')
        A.dazu(g, kugel((x, -.36, z), (.085, .02, .085), 14), F('creme'), True)
    A.dazu(g, kugel((1.0, .70, .30), (.22, .18, .28), 20), F('leder'), True)
    dicht(g, [(1.0, .70, .55), (1.0, .70, .66)], [.05, .04], 'leder')
    grasbuesche(g, [(-1.6, -.9), (1.8, -.6), (-.1, .95)], 3)
    return g


def psalmenfels():
    """Felsnische mit Pult und großer Schriftrolle, Öllampen auf Felsbänken, Olivenbäumchen, Kreuz oben."""
    g = Gruppe('psalmenfels')
    # Felsmassiv hinten
    for i, (x, y, z, r) in enumerate(((-1.20, .30, .55, (.62, .55, .70)), (1.20, .30, .55, (.62, .55, .70)), (-1.05, .40, 1.35, (.52, .48, .55)), (1.05, .40, 1.30, (.55, .48, .55)),
                                      (0, .55, 1.95, (.95, .50, .55)), (-.55, .55, 2.25, (.50, .42, .38)), (.50, .50, 2.20, (.55, .42, .40)), (0, .70, .9, (1.0, .45, 1.1)))):
        stein(g, (x, y, z), r, i + 30, 'fels' if i % 2 == 0 else 'fels2', .4)
    # Nische: dunkle Höhlung mit warmem Schein, Bogen aus Steinen
    A.dazu(g, A.platte(bogen(0, 0, 1.40, 1.85), .02, .30, 0), A.mat('#4a2e22', .9))
    A.dazu(g, A.platte(bogen(0, .3, .95, 1.30), -.01, .03, 0), A.mat('#ffa848', .6, leucht=.45), 0)
    l = licht('POINT', (0, -.25, 1.1), (0, 0, 0), 60, '#ffb048', .2)
    l.parent = g.leer
    for i in range(13):  # Bogensteine
        w = math.pi * i / 12
        stein(g, (-.82 * math.cos(w), -.10, 1.15 + .80 * math.sin(w)), (.22, .18, .20), i + 50, 'fels' if i % 2 else 'fels2', .35)
    for s in (-1, 1):
        for i, z in enumerate((.20, .58, .95)):
            stein(g, (s * .82, -.10, z), (.24, .20, .22), 70 + i + s * 5, 'fels2' if i % 2 else 'fels', .35)
    # Felsbänke mit Öllampen
    for s in (-1, 1):
        block(g, [((s * 1.30, -.30, 1.02), (.55, .36, .12), (0, 0, 0))], 'fels', .05)
        oellampe(g, s * 1.30 - .10, -.30, 1.08, 1.2, 9)
    # Pult mit Schriftrolle
    A.dazu(g, drehkoerper([(.26, 0), (.16, .10), (.12, .30), (.18, .62)], p=(0, -.62, 0)), F('holz2'), True)
    r = Matrix.Rotation(math.radians(38), 3, 'X')
    P = lambda x, y, z: tuple(Vector((0, -.68, .74)) + r @ Vector((x, y, z)))
    block(g, [(P(0, 0, 0), (1.05, .62, .09), r)], 'holz3', .03)
    A.dazu(g, flaeche(lambda u, v: Vector(P(-.40 + .80 * u, -.24 + .48 * v, .06 + .015 * math.sin(math.pi * v))), 12, 6, .02), F('elfenbein'), True)
    for i in range(6):
        for s in (-1, 1):
            dicht(g, [P(s * .05 + s * .02, -.17 + .068 * i, .08), P(s * .34, -.17 + .068 * i, .08)], [.011, .011], 'dunkel')
    for s in (-1, 1):
        A.dazu(g, rohr([P(s * .44, -.30, .10), P(s * .44, .30, .10)], [.075, .075], 10), F('elfenbein'), True)
        A.dazu(g, rohr([P(s * .44, -.38, .10), P(s * .44, .38, .10)], [.03, .03], 8), F('holz2'), True)
        for y in (-.40, .40):
            A.dazu(g, kugel(P(s * .44, y, .10), .05, 12), F('gold'), True)
    kreuz(g, 0, .45, 2.55, .70)
    # Olivenbäumchen rechts, Gras und Blumen
    o = olivenbaum(7, .62)
    o.setzen(1.55, -.35, 0, 20, 1.0)
    o.leer.parent = g.leer
    grasbuesche(g, [(-1.55, -.55), (-.85, -.95), (.75, -.95)], 5)
    blumen(g, [(-1.25, -.85), (.55, -1.05), (-.55, -1.10)], ('creme', 'gold', 'rot'))
    return g


def proviantzelt():
    """Stand unter Sonnensegel: Brote, Käselaibe, Krüge; Körbe und Säcke davor."""
    g = Gruppe('proviant')
    # Tresen
    block(g, [((0, -.40, .42), (2.10, .62, .84), (0, 0, 0))], 'holz3', .06)
    block(g, [((0, -.42, .88), (2.24, .76, .10), (0, 0, 0))], 'holz2', .03)
    block(g, [((0, -.73, .56), (2.04, .05, .22), (0, 0, 0))], 'blau', .02)
    for x in (-.85, 0, .85):
        block(g, [((x, -.74, .40), (.10, .06, .78), (0, 0, 0))], 'holz2', .02)
    for i, (x, y) in enumerate(((-.82, -.50), (-.52, -.30), (-.62, -.62))):
        brot(g, x, y, .93, 1.05, i)
    kaese(g, .05, -.40, .93, 1.1, True)
    kaese(g, .05, -.40, 1.15, .85)
    for i, (x, y) in enumerate(((.55, -.32), (.75, -.62))):
        brot(g, x, y, .93, .9, i + 2)
    krug(g, .98, -.30, .93, 1.0, 'ton')
    # Regal hinten mit Krügen und Käse
    block(g, [((0, .45, .70), (2.1, .26, .06), (0, 0, 0)), ((0, .45, 1.15), (2.1, .26, .06), (0, 0, 0))] + [((x, .45, .58), (.08, .26, 1.16), (0, 0, 0)) for x in (-1.0, 1.0)], 'holz2', .02)
    for i, x in enumerate((-.80, -.40, 0, .40, .80)):
        if i % 2:
            krug(g, x, .45, .73, .85, ('ton', 'blau', 'gold')[i % 3])
        else:
            kaese(g, x, .45, .73, .75)
    for i, x in enumerate((-.70, -.20, .30, .75)):
        brot(g, x, .45, 1.18, .85, i)
    # Sonnensegel
    for sx in (-1, 1):
        dicht(g, [(sx * 1.15, -.86, 0), (sx * 1.15, -.86, 1.95)], [.065, .055], 'holz2')
        dicht(g, [(sx * 1.15, .70, 0), (sx * 1.15, .70, 2.30)], [.065, .055], 'holz2')
        lampe(g, sx * 1.15, -.97, 1.48, 1.1, 14)
    for i in range(6):
        def f(u, v, i=i):
            x = -1.28 + 2.56 * (i + u) / 6
            z = 2.34 - .44 * v - .08 * math.sin(math.pi * v)
            y = .76 - 1.72 * v
            if v > .9:
                z -= (v - .9) / .1 * .22 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2 * .96))
            return Vector((x, y, z + .04 * math.sin(math.pi * u)))
        A.dazu(g, flaeche(f, 12, 24, .05), F('blau' if i % 2 == 0 else 'leinen'), True)
    dicht(g, [(0, .76, 2.30), (0, .76, 2.55)], [.04, .04], 'holz2')
    kreuz(g, 0, .76, 2.45, .62)
    # Körbe, Sack, Amphore davor
    korb(g, -1.55, -.80, 0, .80, 'brot')
    A.dazu(g, kugel((1.58, -.62, .34), (.30, .26, .36), 24), F('leinen'), True)
    A.dazu(g, kugel((1.58, -.62, .72), (.11, .10, .08), 14), F('leinen'), True)
    A.dazu(g, ring((1.58, -.62, .66), .09, .03), F('rot'), True)
    krug(g, 1.62, .05, 0, 1.6, 'ton')
    kaese(g, 1.25, -1.05, 0, .9)
    blumen(g, [(-1.0, -1.15), (.6, -1.20)], ('rot', 'creme'))
    return g


def steinring(g, rx, ry, oeffnung=.42, lagen=2, saat=0, h=.26, mlist=('fels', 'fels2', 'kiesel2')):
    """Trockenmauer im Kreis; vorn (−Y) offen."""
    q = random.Random(saat)
    for lage in range(lagen):
        n = round(2 * math.pi * max(rx, ry) / .40)
        for i in range(n):
            w = -math.pi / 2 + (i + .5 * (lage % 2)) * 2 * math.pi / n
            d = abs(((w + math.pi / 2 + math.pi) % (2 * math.pi)) - math.pi)
            if d < oeffnung:
                continue
            r = q.uniform(.19, .24)
            stein(g, (rx * math.cos(w), ry * math.sin(w), h * .5 + lage * h * .9), (r * 1.15, r * .95, h * .62), saat * 100 + lage * 40 + i, mlist[q.randrange(len(mlist))], .45)


def schafpferch():
    """Runder Steinpferch: Mauer, Tor mit Kreuz und Laternen, Sitzsteine, Schafe, Futtertrog."""
    g = Gruppe('pferch')
    rx, ry = 1.45, 1.12
    A.dazu(g, _netz('innen', [(rx * .96 * math.cos(a * .2), ry * .96 * math.sin(a * .2), .02) for a in range(32)], [tuple(range(32))]), F('gras'))
    steinring(g, rx, ry, .40, 3, 1, .24)
    o = olivenbaum(11, .80)
    o.setzen(.10, .70, 0, 0, 1.0)
    o.leer.parent = g.leer
    # Tor
    for s in (-1, 1):
        dicht(g, [(s * .52, -ry - .02, 0), (s * .52, -ry - .02, 1.30)], [.085, .075], 'holz2')
        lampe(g, s * .52, -ry - .14, 1.05, 1.0, 12)
    block(g, [((0, -ry - .02, 1.32), (1.30, .16, .14), (0, 0, 0))], 'holz2', .03)
    kreuz(g, 0, -ry - .02, 1.38, .56)
    for i in range(4):  # offener Torflügel
        block(g, [((-.50 - .12 - i * .11, -ry - .30 - i * .09, .45), (.07, .05, .70), (0, 0, math.radians(40)))], 'holz3', .015)
    block(g, [((-.70, -ry - .45, z), (.55, .05, .07), (0, 0, math.radians(40))) for z in (.25, .66)], 'holz3', .015)
    # Sitzsteine im Kreis, Schafe, Trog
    for i in range(5):
        w = math.radians(200 + i * 35)
        stein(g, (.80 * math.cos(w), .62 * math.sin(w) + .10, .10), (.20, .17, .12), i + 80, 'fels', .3)
    for o, x, y, d, k in ((B.schaf(2), -.55, .0, 30, .60), (B.schaf(4), .60, .10, -40, .58), (B.schaf(6), .15, -.50, 10, .44)):
        o.setzen(x, y, 0, d, k)
        o.leer.parent = g.leer
    block(g, [((.85, -.25, .14), (.24, .70, .22), (0, 0, .4))], 'holz3', .03)
    A.dazu(g, kugel((.85, -.25, .24), (.08, .30, .02), 14, (0, 0, .4)), F('wasser'), True)
    B.heu(g, -.85, .45, .02, .36, .28, .26, 4)
    grasbuesche(g, [(-1.55, -.75), (1.60, -.65), (1.2, -1.15)], 8)
    blumen(g, [(-1.2, -1.15), (.95, -1.30), (-.80, -1.35)])
    return g


# ---------- Deko ----------
def olivenbaum(saat=0, gross=1.0, form=1):
    """Knorriger Ölbaum: gedrehter Stamm, silbergrüne Wolken, ein paar dunkle Oliven. form 2: schlanker, zwei Etagen."""
    g = Gruppe('oelbaum')
    q = random.Random(saat)
    k = gross
    st = [rohr([(0, 0, 0), (.12 * k, 0, .40 * k), (-.06 * k, .02, .85 * k), (.08 * k, 0, 1.15 * k)], [.30 * k, .20 * k, .18 * k, .15 * k]),
          rohr([(0, 0, .70 * k), (-.40 * k, 0, 1.25 * k), (-.62 * k, 0, 1.40 * k)], [.13 * k, .09 * k, .06 * k]),
          rohr([(.05 * k, 0, .85 * k), (.48 * k, 0, 1.30 * k), (.66 * k, .05, 1.45 * k)], [.13 * k, .09 * k, .06 * k]),
          rohr([(-.15 * k, 0, .05), (-.40 * k, -.05, -.02)], [.12 * k, .05 * k]), rohr([(.15 * k, 0, .05), (.38 * k, .08, -.02)], [.11 * k, .05 * k])]
    A.dazu(g, verschmelzen(st, .03, 4), F('rinde'), True)
    wolken = [(-.62, .05, 1.55, .48), (.64, .05, 1.62, .50), (0, .15, 2.00, .58), (-.32, -.30, 1.65, .42), (.34, -.32, 1.72, .44), (.0, -.25, 1.95, .40), (-.85, .2, 1.35, .32), (.85, .2, 1.40, .32)]
    if form == 2:
        wolken = [(-.55, .05, 1.50, .42), (.58, .05, 1.48, .44), (0, -.20, 1.60, .46), (-.10, .10, 2.15, .46), (.30, -.15, 2.30, .36), (-.38, -.10, 2.05, .34), (.05, .05, 2.60, .32)]
    for j, m in enumerate(('oliv', 'oliv2')):
        teile = []
        for i, (x, y, z, r) in enumerate(wolken):
            if (i % 3 == 0) != (j == 1):
                continue
            teile.append(kugel((x * k, y * k, z * k), (r * k * 1.05, r * k * .92, r * k * .72), 24))
            for a in range(5):  # kleine Ballen am Rand: Wolkenkante
                w = a * 2 * math.pi / 5 + q.uniform(0, 1)
                teile.append(kugel(((x + r * .85 * math.cos(w)) * k, (y + r * .7 * math.sin(w)) * k, (z + q.uniform(-.1, .15) * r) * k), r * k * .42, 16))
        A.dazu(g, verschmelzen(teile, .03 * k, 6), F(m), True)
    for i in range(10):
        x, y, z, r = wolken[i % len(wolken)]
        w = q.uniform(0, 2 * math.pi)
        A.dazu(g, kugel(((x + r * .8 * math.cos(w)) * k, (y - r * .7) * k, (z + r * .4 * math.sin(w)) * k), .05 * k, 10), F('olive'), True)
    return g


def heerzelt():
    g = Gruppe('heerzelt')
    kleines_zelt(g, 0, 0, .95, 1.5, 1.45, 'leinen', 'rot')
    fahne(g, 0, .75, 1.45, .75, 'rot', .55, .26, 2, wimpel=True, rand=None)
    for s in (-1, 1):
        dicht(g, [(s * .92, .30, .08), (s * 1.35, .35, 0)], [.012, .012], 'seil')
        dicht(g, [(s * .92, -.40, .08), (s * 1.35, -.45, 0)], [.012, .012], 'seil')
    return g


def rundzelt():
    g = Gruppe('rundzelt')
    kegelbahnen(g, 0, 0, lambda v: (.95, .85 * v), 12, ('blau', 'leinen'), 1, .85, luecke=(8,), durchhang=.02, nv=4)
    kegelbahnen(g, 0, 0, lambda v: (1.10 * (1 - v) ** 1.2 + .03, .80 + 1.05 * v), 12, ('leinen', 'blau'), 1, .85, durchhang=.05)
    zacken(g, 0, 0, 1.11, .82, 16, ('gold', 'rot'), 1, .85, .10)
    A.dazu(g, A.platte(bogen(-.30, .02, .50, .75), -.70, .04, 0), A.mat('#5a3020', .8))
    lampe(g, -.30, -.80, .62, .8, 9)
    fahne(g, 0, 0, 1.70, .70, 'blau', .5, .24, 3, wimpel=True, rand=None)
    return g


def fahne_bild():
    g = Gruppe('fahne')
    fahne(g, 0, 0, 0, 2.6, 'rot', 1.05, .62, 1)
    A.dazu(g, kugel((.55, .02, 2.24), (.16, .05, .16), 20), F('gold'), True)
    fahne(g, 0, 0, 0, 1.75, 'blau', .65, .30, 4, wimpel=True)
    for i, (x, y, r) in enumerate(((-.18, -.05, .16), (.16, -.08, .14), (0, .14, .15))):
        stein(g, (x, y, r * .4), (r * 1.1, r, r * .8), i + 5, 'fels')
    return g


def schafe_gruppe():
    g = Gruppe('schafe')
    for o, x, y, d, k in ((B.schaf(1), -.55, .10, 35, 1.0), (B.schaf(5), .62, .35, -30, .95), (B.schaf(3), .10, -.55, 5, .66)):
        o.setzen(x, y, 0, d, k)
        o.leer.parent = g.leer
    grasbuesche(g, [(-1.0, -.4), (1.1, -.3)], 2, .26)
    return g


def bach():
    """Flaches Bachstück: Wasserband, glatte Kiesel am Ufer und im Wasser, Schilf."""
    g = Gruppe('bach')
    n = 40
    mitte = lambda t: Vector((-1.75 + 3.5 * t, .22 * math.sin(t * 5.2 + .4), 0))
    for k, (b, z, f) in enumerate(((.50, .02, '#2a8ac4'), (.36, .025, '#46b2e2'), (.18, .03, '#7ad6f4'))):
        pts = [mitte(i / n) + Vector((0, b * (1 + .12 * math.sin(i * .9 + k)), z)) for i in range(n + 1)] + [mitte(i / n) - Vector((0, b * (1 + .12 * math.cos(i * .7 + k)), -z)) for i in range(n, -1, -1)]
        A.dazu(g, _netz('w', [tuple(p) for p in pts], [tuple(range(len(pts)))]), A.mat(f, .3))
    for t, d in ((.18, .05), (.45, -.12), (.72, .10)):
        p = mitte(t)
        A.dazu(g, kugel((p.x, p.y + d, .035), (.30, .03, .012), 16), A.mat('#e8fbff', .3, leucht=.5), True)
    q = random.Random(9)
    for i in range(34):
        t = q.uniform(0, 1)
        s = q.choice((-1, 1))
        p = mitte(t) + Vector((0, s * (.52 + q.uniform(0, .25)), 0))
        r = q.uniform(.08, .16)
        kiesel(g, (p.x, p.y, r * .35), (r * 1.25, r, r * .6), ('kiesel', 'kiesel2', 'kiesel3')[i % 3], (0, 0, q.uniform(0, 3)), i % 3 == 0)
    for i, t in enumerate((.30, .58, .86)):
        p = mitte(t)
        kiesel(g, (p.x, p.y + .05 * (i - 1), .05), (.16, .13, .07), 'kiesel2', (0, 0, i), True)
    for t, s in ((.08, 1), (.62, -1), (.95, 1)):
        p = mitte(t) + Vector((0, s * .62, 0))
        for i in range(4):
            dicht(g, [(p.x + i * .05, p.y, 0), (p.x + i * .06 + .03, p.y, .55 + .1 * (i % 2))], [.025, .015], 'gras2')
            if i % 2 == 0:
                A.dazu(g, kugel((p.x + i * .06 + .03, p.y, .55 + .1 * (i % 2)), (.035, .035, .10), 10), F('holz2'), True)
    grasbuesche(g, [(-1.3, .78), (1.4, -.7), (.2, -.85)], 11, .26)
    return g


def steinhaufen():
    g = Gruppe('steinhaufen')
    q = random.Random(2)
    for i, (x, y, z, r) in enumerate(((-.30, .05, .14, .26), (.25, .10, .14, .24), (0, -.25, .12, .22), (-.05, .05, .36, .22), (.42, -.20, .10, .17), (-.48, -.22, .10, .16), (.12, .25, .38, .18), (-.20, -.05, .55, .16))):
        kiesel(g, (x, y, z), (r * 1.25, r, r * .72), ('kiesel', 'kiesel2', 'kiesel3', 'fels')[i % 4], (0, 0, q.uniform(0, 3)), i % 2 == 0)
    return g


def palisade():
    g = Gruppe('palisade')
    q = random.Random(4)
    for i in range(8):
        x = -1.4 + i * .40
        y = .10 * math.sin(i * .8)
        h = q.uniform(1.15, 1.40)
        dicht(g, [(x, y, 0), (x, y, h)], [.16, .15], 'holz2' if i % 2 else 'holz3')
        A.dazu(g, drehkoerper([(.15, 0), (.0, .30)], p=(x, y, h)), F('holz3' if i % 2 else 'holz'), True)
    for z in (.35, .85):
        dicht(g, [(-1.5, .02 + .10 * math.sin(0), z), (-.2, -.06, z + .02), (1.5, .02, z)], [.035, .035, .035], 'seil')
    dicht(g, [(1.10, -.75, 0), (1.05, -.05, .95)], [.07, .06], 'holz2')
    return g


def speere():
    """Speerständer: Holzgestell mit Speeren, Rundschild und Helm."""
    g = Gruppe('speere')
    for s in (-1, 1):
        dicht(g, [(s * .70, .15, 0), (s * .70, .15, 1.0)], [.06, .05], 'holz2')
    dicht(g, [(-.80, .15, .95), (.80, .15, .95)], [.05, .05], 'holz2')
    dicht(g, [(-.80, .15, .35), (.80, .15, .35)], [.045, .045], 'holz2')
    for i in range(5):
        x = -.50 + i * .25
        top = 2.0 + .08 * (i % 2)
        dicht(g, [(x, .30, 0), (x + .02, .05, top)], [.035, .03], 'holz3')
        A.dazu(g, drehkoerper([(.05, 0), (.08, .06), (.09, .16), (.0, .42)], p=(x + .02, .05, top - .02), stauch=(1, .4)), glanz('bronze', .3), True)
    sch = drehkoerper([(.42, 0), (.42, .05), (.32, .10), (.14, .14), (.0, .15)])
    sch.rotation_euler, sch.location = (math.radians(72), 0, math.radians(-6)), (-.20, -.28, .40)
    A.dazu(g, sch, F('rot'), True)
    rr = ring((0, 0, .04), .42, .045)
    rr.rotation_euler, rr.location = sch.rotation_euler, sch.location
    A.dazu(g, rr, glanz('bronze', .35), True)
    rr = ring((0, 0, .10), .25, .03)
    rr.rotation_euler, rr.location = sch.rotation_euler, sch.location
    A.dazu(g, rr, F('gold'), True)
    bk = kugel((0, 0, .15), (.10, .10, .07), 16)
    bk.rotation_euler, bk.location = sch.rotation_euler, sch.location
    A.dazu(g, bk, F('gold'), True)
    A.dazu(g, kugel((.60, .15, 1.10), (.22, .21, .16), 24), glanz('bronze', .35), True)
    A.dazu(g, ring((.60, .15, 1.04), .21, .03), F('bronze2'), True)
    return g


def lagerfeuer():
    g = Gruppe('lagerfeuer')
    kessel(g, 0, 0, 1.25)
    for s in (-1, 1):  # zwei Sitzstämme schräg vorn, Schnittflächen hell
        a0, a1 = (s * 1.50, .05), (s * .98, -.70)
        d = (a1[0] - a0[0], a1[1] - a0[1])
        l = math.hypot(*d)
        d = (d[0] / l, d[1] / l)
        dicht(g, [(a0[0], a0[1], .15), (a1[0], a1[1], .15)], [.15, .15], 'holz2')
        for e, k in ((a0, -1), (a1, 1)):
            dicht(g, [(e[0] + k * d[0] * .0, e[1] + k * d[1] * .0, .15), (e[0] + k * d[0] * .035, e[1] + k * d[1] * .035, .15)], [.125, .125], 'creme')
    for i, (x, y) in enumerate(((-.55, .85), (-.30, .95), (-.42, .90))):  # kleiner Holzstoß hinten
        dicht(g, [(x - .05, y - .30, .08 + .12 * (i == 2)), (x + .30, y + .10, .08 + .12 * (i == 2))], [.07, .07], 'holz2')
    return g


def feuerschale():
    """Bronzene Feuerschale auf drei Beinen mit dicker Flamme: Lichtquelle am Weg."""
    g = Gruppe('feuerschale')
    for i in range(3):
        w = i * 2 * math.pi / 3 + math.pi / 2
        dicht(g, [(.40 * math.cos(w), .40 * math.sin(w), 0), (.22 * math.cos(w), .22 * math.sin(w), .45), (.18 * math.cos(w), .18 * math.sin(w), .80)], [.05, .045, .05], glanz('bronze2', .35))
        A.dazu(g, kugel((.40 * math.cos(w), .40 * math.sin(w), .03), (.07, .07, .04), 12), F('bronze2'), True)
    A.dazu(g, ring((0, 0, .50), .24, .035), F('bronze2'), True)
    A.dazu(g, drehkoerper([(.06, 0), (.30, .06), (.44, .20), (.48, .30)], p=(0, 0, .78)), glanz('bronze', .35), True)
    A.dazu(g, ring((0, 0, 1.08), .48, .05), F('gold'), True)
    for i in range(10):
        w = i * 2 * math.pi / 10
        A.dazu(g, kugel((.48 * math.cos(w), .48 * math.sin(w), .98), .045, 10), F('gold'), True)
    A.dazu(g, kugel((0, 0, 1.05), (.40, .40, .06), 24), A.mat('#ff6a1a', .5, leucht=1.4), True)
    flamme(g, 0, 0, 1.06, 1.1, 22)
    return g


def hirte():
    g = david('stab')
    return g


# ---------- Fahrzeug: Esel mit Proviantkörben ----------
def esel():
    g = Gruppe('esel')
    t = [kugel((0, .15, .98), (.34, .62, .34)), kugel((0, -.28, 1.04), (.32, .30, .34)), kugel((0, .56, 1.0), (.33, .30, .33)),
         rohr([(0, -.40, 1.12), (0, -.58, 1.42), (0, -.68, 1.66)], [.20, .16, .15]), kugel((0, -.78, 1.70), (.17, .22, .18)), kugel((0, -1.00, 1.56), (.15, .17, .14))]
    for q in (-1, 1):
        for y in (-.30, .58):
            t.append(rohr([(q * .17, y, .04), (q * .17, y, .42), (q * .19, y * .95, .90)], [.07, .065, .13]))
    A.dazu(g, verschmelzen(t, .025, 8), F('esel'), True)
    A.dazu(g, kugel((0, -1.05, 1.53), (.14, .13, .12), 20), F('schnauze'), True)
    A.dazu(g, kugel((0, .12, .70), (.26, .48, .10), 20), F('schnauze'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .12, -.90, 1.78), (.04, .035, .05), 14), A.mat(WF.AUGE, .15), True)
        A.dazu(g, kugel((q * .05, -1.17, 1.56), (.025, .02, .02), 10), F('dunkel'), True)
        o = [(q * .08, -.70, 1.84), (q * .16, -.64, 2.10), (q * .22, -.60, 2.34)]
        dicht(g, o, [.065, .085, .02], 'esel')
        dicht(g, [Vector(p) + Vector((0, -.04, 0)) for p in o], [.035, .05, .01], 'rosa')
        for y in (-.30, .58):
            A.dazu(g, kugel((q * .17, y - .02, .04), (.08, .09, .05), 12), F('nacht'), True)
    for i in range(7):  # Mähne
        a = Vector((0, -.70, 1.88)).lerp(Vector((0, -.32, 1.28)), i / 6)
        block(g, [(a, (.08, .12, .16), (-.7, 0, 0))], 'nacht', .03)
    dicht(g, [(0, .86, 1.10), (.03, 1.0, .82), (.03, 1.0, .60)], [.04, .035, .03], 'esel')
    A.dazu(g, kugel((.03, 1.0, .55), (.06, .06, .11), 12), F('nacht'), True)
    # Satteldecke, Körbe mit Brot und Käse
    D = lambda u, v, k=1.0: Vector((.42 * k * math.sin((u - .5) * 3.3), -.18 + .62 * v, .98 + .38 * k * math.cos((u - .5) * 3.3)))
    A.dazu(g, flaeche(lambda u, v: D(u, v), 40, 6, .05), F('rot'), True)
    for v in (0, 1):
        dicht(g, [D(i / 20, v, 1.03) for i in range(21)], [.035] * 21, 'gold')
    for q in (-1, 1):
        x = q * .52
        A.dazu(g, drehkoerper([(.20, 0), (.26, .22), (.28, .44)], p=(x, .12, .62)), F('stroh2'), True)
        for z, r in ((.68, .225), (.86, .27), (1.05, .28)):
            A.dazu(g, ring((x, .12, z), r, .032), F('holz3'), True)
        A.dazu(g, kugel((x, .12, 1.02), (.25, .25, .06), 20), F('leinen'), True)
        k = kugel((x + q * .02, .26, 1.16), (.17, .17, .05), 24, (math.radians(70), 0, 0))
        A.dazu(g, k, F('kaese'), True)
        A.dazu(g, ring((x + q * .02, .25, 1.16), .17, .025, (math.radians(70), 0, 0)), F('rinde_k'), True)
        A.dazu(g, kugel((x - q * .02, .0, 1.10), (.12, .22, .09), 24, (.3, 0, 0)), F('brot'), True)
        for d in (-.08, .02, .12):
            A.dazu(g, kugel((x - q * .02, d, 1.18 - .6 * d), (.08, .02, .012), 10, (.3, 0, 0)), F('creme'), True)
    return g


# ---------- Spiel-Tiere (Schafe treiben) ----------
def baer():
    """Dicker Braunbär auf allen vieren, rundes Gesicht, kleine Ohren, grimmig-komisch."""
    g = Gruppe('baer')
    t = [kugel((0, .20, .78), (.50, .72, .50)), kugel((0, -.25, .92), (.46, .42, .46)), kugel((0, -.70, 1.0), (.32, .30, .30)), kugel((0, -.95, .92), (.17, .18, .14))]
    for q in (-1, 1):
        for y in (-.30, .62):
            t.append(rohr([(q * .26, y, .08), (q * .27, y, .40), (q * .25, y * .9, .75)], [.15, .15, .22]))
            t.append(kugel((q * .26, y - .06, .08), (.16, .20, .09)))
        t.append(kugel((q * .22, -.62, 1.28), (.10, .07, .10)))
    A.dazu(g, verschmelzen(t, .026, 6), F('baer'), True)
    A.dazu(g, kugel((0, -1.0, .90), (.15, .14, .11), 20), F('schnauze'), True)
    A.dazu(g, kugel((0, -1.11, .96), (.07, .05, .05), 16), F('nacht'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .22, -.66, 1.28), (.055, .03, .06), 14), F('schnauze'), True)
        A.dazu(g, kugel((q * .12, -.94, 1.08), (.045, .035, .05), 14), A.mat(WF.AUGE, .15), True)
        A.dazu(g, kugel((q * .105, -.975, 1.10), (.014, .008, .014), 8), A.mat('#ffffff', .3, leucht=.5), True)
        dicht(g, [(q * .19, -.90, 1.155), (q * .12, -.94, 1.15), (q * .05, -.965, 1.12)], [.018, .024, .018], 'nacht')
        for y in (-.30, .62):
            for a in (-.07, 0, .07):
                A.dazu(g, kugel((q * .26 + a, y - .25, .05), (.03, .04, .03), 10), F('elfenbein'), True)
    A.dazu(g, kugel((0, -1.07, .80), (.07, .03, .03), 12), F('rot'), True)
    A.dazu(g, kugel((0, .90, .85), (.10, .10, .10), 14), F('baer'), True)
    return g


def busch():
    """Runder Busch aus weichen Ballen (passt zu den Ölbäumen), ein paar rote Blüten drauf."""
    g = Gruppe('busch')
    q = random.Random(6)
    for j, (m, liste) in enumerate((('gras2', ((-.50, .10, .32, .38), (.50, .10, .32, .40), (0, .20, .40, .44))), ('gras', ((0, .0, .62, .42), (-.28, -.22, .30, .34), (.30, -.24, .30, .34))))):
        teile = []
        for x, y, z, r in liste:
            teile.append(kugel((x, y, z), (r * 1.05, r, r * .9), 24))
            for a in range(4):
                w = a * math.pi / 2 + q.uniform(0, 1)
                teile.append(kugel((x + r * .8 * math.cos(w), y + r * .7 * math.sin(w), z + q.uniform(-.1, .2) * r), r * .45, 16))
        A.dazu(g, verschmelzen(teile, .025, 6), F(m), True)
    for i, (x, y, z) in enumerate(((-.30, -.50, .42), (.20, -.52, .52), (.52, -.32, .36), (-.05, -.38, .86), (-.62, -.22, .44))):
        for k in range(5):
            w = k * 2 * math.pi / 5
            A.dazu(g, kugel((x + .04 * math.cos(w), y, z + .04 * math.sin(w)), (.035, .02, .035), 10), F('rot' if i % 2 == 0 else 'creme'), True)
        A.dazu(g, kugel((x, y - .015, z), .02, 8), F('gold'), True)
    return g


def pferch_spiel():
    """Steinpferch fürs Minispiel: von schräg oben, Öffnung unten in der Mitte."""
    g = Gruppe('pferch_spiel')
    steinring(g, 2.0, 1.45, .34, 2, 3, .28)
    for s in (-1, 1):
        dicht(g, [(s * .70, -1.50, 0), (s * .70, -1.50, .95)], [.09, .08], 'holz2')
        A.dazu(g, kugel((s * .70, -1.50, .98), .09, 14), F('gold'), True)
    B.heu(g, .85, .55, .02, .45, .32, .26, 2)
    return g


# ---------- UI: Kiesel, Tasche, Korb, Truhe, Quest-Symbole ----------
def kiesel_symbol():
    """Währung: drei glatte Bachkiesel, der vordere mit heller Quarzader."""
    g = Gruppe('kiesel')
    kiesel(g, (-.40, .30, .17), (.40, .31, .18), 'kiesel2', (0, 0, .4))
    kiesel(g, (.40, .28, .16), (.36, .28, .17), 'kiesel3', (0, 0, -.5))
    kiesel(g, (0, -.12, .21), (.54, .40, .23), 'kiesel', (0, -.14, .15))
    return g


def kiesel_eins(m='kiesel'):
    g = Gruppe('kiesel1')
    kiesel(g, (0, 0, .23), (.48, .37, .24), m, (0, -.10, .2))
    return g


def proviantkorb():
    g = Gruppe('korb')
    korb(g, 0, 0, 0, 1.0, None)
    brot(g, -.14, .04, .36, .95, .4)
    kaese(g, .16, .10, .34, .62)
    brot(g, .06, -.18, .44, .75, 1.7)
    A.dazu(g, flaeche(lambda u, v: Vector((-.38 + .30 * u, -.30 + .25 * v, .44 + .10 * math.sin(math.pi * u) - .25 * u * u)), 8, 6, .03), F('rot'), True)
    dicht(g, [(-.44, 0, .40), (0, -.02, .78), (.44, 0, .40)], [.035, .035, .035], 'holz3')
    return g


def tasche():
    """Davids Hirtentasche: flache Ledertasche mit Naht und Schnalle, Klappe offen, Kiesel schauen heraus, zwei davor."""
    g = Gruppe('tasche')
    A.dazu(g, drehkoerper([(.30, 0), (.50, .08), (.58, .28), (.56, .52), (.50, .70)], stauch=(1, .42)), F('leder'), True)
    for i in range(13):  # Ziernaht vorn
        w = math.pi * (.08 + .84 * i / 12)
        A.dazu(g, kugel((-.46 * math.cos(w), -.215, .40 - .30 * math.sin(w)), (.03, .01, .012), 8, (0, -w, 0)), F('creme'), True)
    for i, (x, z) in enumerate(((-.24, .76), (.02, .80), (.26, .75), (-.06, .70))):
        kiesel(g, (x, .0, z), (.17, .13, .12), ('kiesel', 'kiesel2', 'kiesel3', 'kiesel')[i], (math.radians(70), 0, i * .7), i < 3)
    # Klappe: hinten hochgeklappt
    A.dazu(g, flaeche(lambda u, v: Vector((-.50 + 1.0 * u, .20 + .16 * v, .66 + .42 * v - .05 * math.sin(math.pi * u) * v)), 14, 6, .05), F('leder'), True)
    A.dazu(g, kugel((0, .38, 1.08), (.14, .05, .10), 16), F('dunkel'), True)
    block(g, [((0, -.24, .50), (.14, .04, .12), (0, 0, 0))], 'gold', .02)
    dicht(g, [(-.56, .02, .55), (-.66, .06, .95), (-.40, .10, 1.30), (0, .12, 1.42), (.40, .10, 1.30), (.66, .06, .95), (.56, .02, .55)], [.045] * 7, 'leder')
    for i, (x, y) in enumerate(((-.36, -.55), (.30, -.62))):
        kiesel(g, (x, y, .10), (.18, .14, .10), ('kiesel3', 'kiesel')[i], (0, 0, i * 2))
    return g


def truhe(auf=False):
    """Holztruhe mit Bronzebeschlägen; offen voller Kiesel und Gold."""
    g = Gruppe('truhe')
    block(g, [((0, 0, .36), (1.5, .92, .66), (0, 0, 0))], 'holz', .05)
    block(g, [((x, 0, .37), (.17, 1.0, .72), (0, 0, 0)) for x in (-.68, .68)] + [((0, 0, .06), (1.62, 1.0, .13), (0, 0, 0)), ((0, -.02, .68), (1.62, 1.0, .11), (0, 0, 0))], glanz('gold', .35), .035)
    for x in (-.68, .68):
        for z in (.22, .50):
            A.dazu(g, kugel((x, -.51, z), .045, 10), F('bronze2'), True)
    if not auf:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), -.48 * math.cos(math.pi * u), .72 + .46 * math.sin(math.pi * u))), 30, 4, .07), F('rot2'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, -.50 * math.cos(math.pi * i / 14), .72 + .50 * math.sin(math.pi * i / 14)) for i in range(15)], [.075] * 15, glanz('gold', .35))
        for x in (-.72, .72):
            A.dazu(g, kugel((x, 0, .72), (.05, .46, .44)), F('rot2'), True)
    else:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), .48 + .34 * math.sin(math.pi * u), .78 + .92 * u)), 30, 4, .07), F('rot2'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, .44 + .30 * math.sin(math.pi * i / 14), .76 + .94 * i / 14) for i in range(15)], [.075] * 15, glanz('gold', .35))
        A.dazu(g, kugel((0, 0, .74), (.68, .40, .16)), A.mat('#ffd860', .4, leucht=1.6), True)
        q = random.Random(3)
        for i in range(9):
            x, y = -.50 + (i % 5) * .25 + q.uniform(-.05, .05), -.14 + (i // 5) * .24
            kiesel(g, (x, y, .86 + .04 * (i % 2)), (.15, .12, .09), ('kiesel', 'kiesel2', 'kiesel3')[i % 3], (0, 0, q.uniform(0, 3)), i % 2 == 0)
        for i in range(12):
            x, y = q.uniform(-.55, .55), q.uniform(-.25, .25)
            A.dazu(g, drehkoerper([(.08, 0), (.08, .025)], p=(x, y, .90 + q.uniform(0, .08))), F('gold'), True)
        licht('POINT', (0, -.1, 1.3), (0, 0, 0), 30, '#ffc040', .2)
    block(g, [((0, -.50, .60), (.30, .12, .34), (0, 0, 0))], glanz('gold', .35), .05)
    A.dazu(g, kugel((0, -.57, .62), (.055, .03, .065)), F('nacht'), True)
    return g


def schleuder_symbol():
    """Quest „Schleuder“: Schleuder im Schwung – zwei Schnüre vom Knoten zur Ledertasche mit dickem Kiesel, heller Schwungbogen."""
    g = Gruppe('schleuder')
    T = Vector((.42, -.10, .30))  # Tasche mit Stein
    A.dazu(g, kugel(tuple(T), (.36, .16, .26), 24, (0, math.radians(-30), 0)), F('leder'), True)
    kiesel(g, tuple(T + Vector((-.02, -.12, .04))), (.27, .20, .21), 'kiesel', (0, math.radians(-20), .3))
    K = Vector((-.52, -.05, 1.25))
    for d, z in ((-.10, .30), (.12, -.20)):
        dicht(g, [K, K.lerp(T, .45) + Vector((d * 1.6, 0, z)), T + Vector((d * 2.6, 0, z * .55))], [.05, .05, .05], 'leder')
    A.dazu(g, ring(tuple(K + Vector((-.10, 0, .12))), .12, .045, (math.pi / 2, 0, 0)), F('dunkel'), True)
    A.dazu(g, kugel(tuple(K), .08, 14), F('dunkel'), True)
    for i, r in enumerate((.98, 1.18)):  # Schwungbogen
        pts = [Vector((-.05 + r * math.cos(w), .15, .55 + r * .80 * math.sin(w))) for w in [math.radians(-60 + 140 * k / 14) for k in range(15)]]
        dicht(g, pts, [.012] + [.045 - .012 * i] * 13 + [.012], A.mat('#fffbe8', .5, leucht=.25))
    return g


def schafe_symbol():
    """Quest „Schafe treiben“: Schaf mit Hirtenstab."""
    g = Gruppe('schafsym')
    o = B.schaf(2)
    o.setzen(-.05, 0, 0, 28, 1.0)
    o.leer.parent = g.leer
    hirtenstab(g, .52, .30, 0, 1.25, .06, 'holz3', .065)
    return g


def schleuder_krug(gold=False):
    g = Gruppe('krug')
    s = 1.7
    m = glanz('bronze', .25) if False else (F('gold') if gold else F('ton'))
    A.dazu(g, drehkoerper([(.10 * s, 0), (.22 * s, .18 * s), (.20 * s, .42 * s), (.08 * s, .56 * s), (.12 * s, .66 * s)]), m, True)
    for q in (-1, 1):
        A.dazu(g, ring((q * .17 * s, 0, .46 * s), .07 * s, .025 * s, (math.pi / 2, 0, 0)), m, True)
    A.dazu(g, ring((0, 0, .30 * s), .21 * s, .03 * s), F('rot' if gold else 'creme'), True)
    if gold:
        for i in range(5):
            w = -math.pi / 2 + (i - 2) * .45
            A.dazu(g, kugel((.215 * s * math.cos(w), .215 * s * math.sin(w), .30 * s), .03 * s, 10), F('blau'), True)
    return g


# Name: (Bau, Drehung, Kamera-Neigung)
M = {'jugendgottesdienst': (zeltkapelle, 8, 22), 'lobpreis': (harfenhuegel, 6, 22), 'pfadfinder': (hirtenlager, 6, 22), 'bibel': (psalmenfels, 6, 22),
     'kirchencafe': (proviantzelt, -8, 22), 'jugendkreis': (schafpferch, 0, 30),
     'karren': (esel, 62, 22), 'zelt': (heerzelt, 24, 22), 'zelt2': (rundzelt, 0, 22), 'fahne': (fahne_bild, -16, 18), 'olivenbaum': (olivenbaum, 0, 18),
     'olivenbaum2': (lambda: olivenbaum(5, 1.0, 2), 20, 18), 'schafe': (schafe_gruppe, 0, 24), 'schaf': (lambda: B.schaf(4), 40, 22), 'bach': (bach, 0, 34),
     'steinhaufen': (steinhaufen, 0, 26), 'palisade': (palisade, 10, 22), 'speere': (speere, 14, 20), 'hirte': (hirte, 12, 16), 'soldat': (soldat, 10, 16),
     'goliath': (goliath, -14, 14), 'lagerfeuer': (lagerfeuer, 0, 26), 'feuerschale': (feuerschale, 0, 20),
     'kiesel': (kiesel_symbol, 0, 34), 'kiesel1': (kiesel_eins, 0, 30), 'korb': (proviantkorb, 0, 28), 'tasche': (tasche, 14, 24),
     'truhe': (truhe, 16, 30), 'truheauf': (lambda: truhe(True), 16, 30), 'quest-schleuder': (schleuder_symbol, 0, 10), 'quest-schafe': (schafe_symbol, 0, 24),
     'schleuder-david': (lambda: david('schleudern'), 165, 18), 'schleuder-goliath': (goliath, 0, 8), 'schleuder-krug': (schleuder_krug, 0, 16),
     'schleuder-krug-gold': (lambda: schleuder_krug(True), 0, 16), 'schleuder-stein': (kiesel_eins, 0, 24), 'schleuder-zelt': (heerzelt, 18, 16),
     'schafe-schaf': (lambda: B.schaf(4), 82, 48), 'schafe-loewe': (B.loewe, 82, 48), 'schafe-baer': (baer, 82, 48), 'schafe-hirte': (hirte, 52, 44),
     'schafe-pferch': (pferch_spiel, 0, 50), 'schafe-busch': (busch, 0, 48),
     'banner-david': (lambda: david('banner'), 38, 12), 'banner-goliath': (goliath, -30, 10)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis', 'goliath', 'schleuder-goliath', 'banner-goliath', 'schafe-pferch')


def morgenhimmel():
    """Wie bausteine.himmel, aber klarer Morgen: unten warmes Gelb, oben kühles Blau (Fülllicht der Umgebung)."""
    w = bpy.context.scene.world
    t = w.node_tree
    for n in t.nodes:
        if n.type == 'VALTORGB':
            e = n.color_ramp.elements
            for q, (p, c) in zip(e, [(0, '#ffe6a8'), (.10, '#ffd9a0'), (.20, '#c8dcf4'), (.33, '#8cb8ee'), (.55, '#4c82d0')]):
                q.position, q.color = p, lin(c)
    t.nodes['Background'].inputs[1].default_value = .62


if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        A.anfang(760, 760, proben)
        morgenhimmel()
        f, d, neig = M[n]
        r = 1.9 if n in GROSS else 1.2
        o = f()
        o.setzen(0, 0, 0, d, o.leer.scale[0])
        licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 340 * r * r, '#fff1cc', 1.6 * r)  # klare Morgensonne
        licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 120 * r * r, '#9cb8ff', 4 * r)     # kühles Himmelsblau
        licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 300 * r * r, '#ffd88a', 1.5 * r)    # Lichtkante
        rahmen(neig)
        if os.environ.get('ENTWURF'):
            bpy.context.scene.render.resolution_percentage = 50
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.004))
        o = bpy.context.object
        o.is_holdout = True
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        rendern(os.path.join(ziel, n + '.png'))
