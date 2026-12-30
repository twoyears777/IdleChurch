# Alle 3D-Bilder des 48-h-Events „Durchs Rote Meer“ (1.34.0, Wunsch Lukas 30.12.2026: drei weitere 48-h-Events nach dem gleichen
# Prinzip). Sternklare Nacht am Schilfmeer, aber hell und gut lesbar: kühles Mondlicht von vorn, warmes Feuer (die Feuersäule) als
# Kante von hinten. Türkis leuchtende Wasserwände mit Fischen, Sand und Dünen, Zeltlager, Palmen der Oase, Stoffe in Blau, Purpur und
# Scharlach, Akazienholz, Bronze, Manna. Gleicher wuchtiger Comic-Look wie Arche/Babel/Speisung/David (Bausteine per Import aus
# werkzeuge/arche, babel, speisung, david). Reihenfolge:
#   bilder.py <rohordner> <proben> [name …] → MASKE=1 bilder.py <rohordner> <proben> <gebäude …> (Lichtmasken)
#   → banner.py <rohordner> → export.py <rohordner> → boden.py assets/events/rotesmeer/welt
# Vorschau schneller: Umgebungsvariable SKALA=50 (Prozent der Bildgröße).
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
from bausteine import bpy, Vector, Matrix, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, _netz, lin, licht, rendern, bogen, rahmen
from mathutils import noise  # noqa


def _laden(name, datei):
    s = importlib.util.spec_from_file_location(name, os.path.join(HIER, '..', datei))
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


S = _laden('speisung_bilder', 'speisung/bilder.py')  # Korb, Krug, Öllampe, Sonnensegel, Kissen, Fisch …
D = _laden('david_bilder', 'david/bilder.py')        # person() mit freien Armen, Fahne, Kessel, Flamme, Grasbüschel …
BB = S.BB                                             # Babel: Fackel, Dattelpalme

FARBEN = {
    'sand': ('#a4825e', '#ecd4a2', '#fff6dc'), 'sand2': ('#8e6e52', '#d8bc90', '#fbeacb'), 'duene': ('#b08a64', '#f2d8a8', '#fffbe8'),
    'fels': ('#6e5068', '#d0a690', '#ffe6d0'), 'fels2': ('#5c4660', '#b48a80', '#f4d4c4'), 'fels3': ('#7a5a66', '#e0b89c', '#fff0dc'),
    'tafel': ('#7c7a8c', '#e4e0e2', '#ffffff'), 'rille': ('#3a3e5a', '#5a6080', '#8a90b0'),
    'blau': ('#173a8c', '#3474e0', '#b4d6ff'), 'purpur': ('#521a68', '#9a38ac', '#f2b4f6'), 'scharlach': ('#8e1c26', '#e0403c', '#ffa890'),
    'leinen': ('#c4b49e', '#fbf5e8', '#ffffff'), 'nachtblau': ('#1a2254', '#34449c', '#9aaaf2'), 'tuerkis': ('#0d6c78', '#2ccbd0', '#b8fff8'),
    'akazie': ('#7a3c1a', '#c87a3a', '#ffca8a'), 'akazie2': ('#5c2c14', '#a45a2a', '#f2aa70'), 'akazie3': ('#8a4a22', '#de9a52', '#ffe0a6'),
    'bronze': ('#8e4c16', '#e39a3c', '#fff0b0'), 'bronze2': ('#7a3e12', '#c47a2a', '#ffd48a'), 'silber': ('#6e7690', '#dbe2f2', '#ffffff'),
    'leder': ('#5e3016', '#a45c2a', '#eaa66a'), 'leder2': ('#4a2412', '#844622', '#d0864e'), 'teig': ('#d6b47c', '#fff0cc', '#ffffff'),
    'manna': ('#d8b47a', '#fff4d6', '#ffffff'), 'manna2': ('#c08a2a', '#f4c860', '#fff0b8'),
    'wachtel': ('#7a4420', '#c88a4a', '#f8d49a'), 'wachtel2': ('#3e2416', '#74482a', '#b0805a'), 'wachtel3': ('#e0ccaa', '#fff6e2', '#ffffff'),
    'sack': ('#80603e', '#d2aa74', '#f8dcae'),
    'gebraten': ('#6a2a10', '#b8601e', '#f4a650'),
    'ziege': ('#b8aaa0', '#fff8f0', '#ffffff'), 'ziege2': ('#4e3226', '#8a5a3e', '#cc9670'), 'ziege3': ('#22202c', '#46404e', '#8a7e94'), 'horn': ('#6a5a48', '#b8a688', '#f0e4c8'),
    'zelt': ('#4a2e26', '#7e5442', '#c49478'), 'zelt2': ('#c8a878', '#f8e4bc', '#ffffff'),
    'schlange': ('#2e6018', '#7cbc30', '#dcff8c'), 'schlange2': ('#b4841a', '#ffd23c', '#fff2a8'), 'dorn': ('#42281a', '#7e5236', '#c48c60'),
    'wolke': ('#b4acc8', '#fffaf0', '#ffffff'), 'palmgruen': ('#1e6a3a', '#4cb44e', '#c4f47c'),
}
NACHT = '#1a1838'
for _m in (S, D):  # eigene Farben auch für die geliehenen Bausteine (Kissen, Segel, person() …), deren eigene bleiben
    for _k, _v in FARBEN.items():
        _m.FARBEN.setdefault(_k, _v)


def F(n):
    if n in FARBEN:
        return B.farbe(*FARBEN[n])
    return S.F(n)


def glanz(n, rau=.28):
    return B.farbe(*FARBEN[n], rau=rau)


def block(g, liste, m, fase=.035):
    ob = A.kisten(liste)
    ob.modifiers['f'].width, ob.modifiers['f'].segments = fase, 3
    A.dazu(g, ob, F(m) if isinstance(m, str) else m, True)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    return ob


def dicht(g, p, r, m):
    return A.dazu(g, rohr(p, r, 6), F(m) if isinstance(m, str) else m, True)


def stein(g, p, r, saat, m='fels', kanten=.6):
    return A.dazu(g, B.klotz(p, r, saat, kanten), F(m))


setze = S.setze


def leuchtend(farbe, staerke=1.2, rau=.5):
    return A.mat(farbe, rau, leucht=staerke)


# ---------- Wasser ----------
def wasser_mat(unten='#0b3a7c', oben='#46e6e8', leucht=.42, rau=.16):
    """Leuchtendes Wasser: unten tiefes Nachtblau, oben Türkis (Verlauf über die Höhe des Teils), glatt glänzend."""
    def bau(t, p):
        N, L = t.nodes.new, t.links.new
        tc, xyz, r = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeMapRange')
        L(tc.outputs['Generated'], xyz.inputs[0])
        L(xyz.outputs[2], r.inputs[0])
        m = N('ShaderNodeMix')
        m.data_type = 'RGBA'
        m.inputs[6].default_value, m.inputs[7].default_value = lin(unten), lin(oben)
        L(r.outputs[0], m.inputs[0])
        L(m.outputs[2], p.inputs['Base Color'])
        L(m.outputs[2], p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value = leucht
        p.inputs['Roughness'].default_value = rau
    return A.knoten('wasser' + unten + oben + str(leucht), bau)


def schleier_mat(farbe='#58e2ea', deck=.55, leucht=.35):
    """Halb durchsichtige Wasserhaut vor den Fischen (hinten liegt immer ein deckender Wasserkörper)."""
    def bau(t, p):
        N, L = t.nodes.new, t.links.new
        out = [k for k in t.nodes if k.type == 'OUTPUT_MATERIAL'][0]
        p.inputs['Base Color'].default_value = lin(farbe)
        p.inputs['Emission Color'].default_value = lin(farbe)
        p.inputs['Emission Strength'].default_value = leucht
        p.inputs['Roughness'].default_value = .08
        tr, mx = N('ShaderNodeBsdfTransparent'), N('ShaderNodeMixShader')
        mx.inputs[0].default_value = deck
        L(tr.outputs[0], mx.inputs[1])
        L(p.outputs[0], mx.inputs[2])
        L(mx.outputs[0], out.inputs['Surface'])
    return A.knoten('schleier' + farbe + str(deck), bau)


SCHAUM = '#f0fdff'


def fisch_teil(koerper=('#fff2d0', '#ff8a24', '#ffe0a0'), flosse=('#c8461a', '#ff7a2e', '#ffd0a0'), staunen=False):
    """Dicker Comic-Fisch (Nachbau Speisung): Kopf nach +X, Seite zur Kamera (−Y). staunen: Kulleraugen, Brauen hoch, rundes „O“-Maul."""
    g = Gruppe('fisch')
    haut, fl = B.farbe(*koerper, rau=.3), B.farbe(*flosse)
    k = [kugel((0, 0, 0), (.40, .15, .21), 32), kugel((.15, 0, .012), (.25, .155, .20), 32), rohr([(-.26, 0, 0), (-.46, 0, 0)], [.11, .05])]
    A.dazu(g, verschmelzen(k, .016, 6), haut, True)

    def schwanz(u, v):
        q = 2 * u - 1
        return Vector((-.42 - v * (.30 - .13 * (1 - abs(q)) ** 1.5), 0, q * (.045 + .27 * v)))
    A.dazu(g, flaeche(schwanz, 12, 6, .05), fl, True)

    def ruecken(u, v):
        x = -.20 + .34 * u
        zb = .205 * math.sqrt(max(0, 1 - (x / .41) ** 2)) - .03
        return Vector((x - .10 * v * v, 0, zb + v * .16 * math.sin(math.pi * (.15 + .85 * u)) ** .8))
    A.dazu(g, flaeche(ruecken, 12, 5, .04), fl, True)

    def bauch(u, v):
        x = -.16 + .20 * u
        zb = -.205 * math.sqrt(max(0, 1 - (x / .41) ** 2)) + .03
        return Vector((x - .06 * v, 0, zb - v * .09 * math.sin(math.pi * u)))
    A.dazu(g, flaeche(bauch, 8, 4, .04), fl, True)
    au = 1.45 if staunen else 1.0
    for q in (-1, 1):
        def seite(u, v, q=q):
            w = (u - .5) * 1.3
            return Vector((.10 - .16 * v * math.cos(w), q * (.150 + .035 * v), -.05 + .16 * v * math.sin(w)))
        A.dazu(g, flaeche(seite, 8, 5, .025), fl, True)
        dicht(g, [(.205, q * .128, .125), (.150, q * .157, .0), (.205, q * .128, -.125)], [.010, .014, .010], fl)
        A.dazu(g, kugel((.29, q * .112, .06), (.068 * au, .035, .068 * au), 20), F('elfenbein'), True)
        A.dazu(g, kugel((.305 if not staunen else .30, q * (.140 + .006 * staunen), .062), (.032, .016, .036), 16), S.auge_mat(), True)
        A.dazu(g, kugel((.292, q * .154, .082), (.012, .006, .012), 8), A.mat('#ffffff', .3, leucht=.5), True)
        if staunen:  # Brauen weit hoch
            dicht(g, [(.21, q * .125, .17), (.28, q * .135, .20), (.35, q * .118, .17)], [.012, .016, .012], 'dunkel')
    if staunen:  # rundes „O“
        A.dazu(g, ring((.392, 0, -.055), .052, .02, (0, math.pi / 2, 0), (1, 1, 1.15)), F('dunkel'), True)
        A.dazu(g, kugel((.386, 0, -.055), (.02, .05, .058), 14), A.mat('#5a1428', .5), True)
    else:
        for q in (-1, 1):
            dicht(g, [(.385, q * .075, -.045), (.408, q * .055, -.03), (.415, q * .04, -.01)], [.009, .011, .008], 'dunkel')
    return g


FISCHE = [(('#fff2d0', '#ff8a24', '#ffe0a0'), ('#c8461a', '#ff7a2e', '#ffd0a0')), (('#fffbe0', '#ffd02c', '#fff6b0'), ('#d0801a', '#ffb02a', '#ffe8a0')),
          (('#eef8ff', '#3a7ce0', '#ffffff'), ('#20509e', '#4aa6f0', '#c8f0ff')), (('#ffeef4', '#f05a8a', '#ffd0e0'), ('#a8305a', '#ff7aa4', '#ffd6e4')),
          (('#eafff4', '#26b08a', '#c8fff0'), ('#14705a', '#3ccca4', '#c8fff0'))]


def wasserwand(g, x0, x1, y, h, t=.55, fische=5, saat=0, kamm=True, schief=0.0, rund=.35, gischt_unten=True, fischgross=None, nu=48, dichte=1.0, deckel=None, leucht=.42, linien=None, haut=('#58e2ea', .28, .25)):
    """Hohe Wasserwand quer im Bild (Vorderseite −Y): deckender leuchtender Körper, davor Fische, davor eine halb durchsichtige Haut
    mit hellen Strömungslinien, oben eine dicke Schaumrolle mit Spritzern. schief kippt die Oberkante (zur Mitte hin höher)."""
    q = random.Random(saat)
    L = x1 - x0
    gr = max(1.0, h / 2.4)  # große Wände: Schaum, Bläschen und Linien mitwachsen lassen

    def oben(u):  # Oberkante: Wellenberge, Ränder rund abfallend
        r = min(1, u / rund, (1 - u) / rund) if rund else 1
        r = math.sin(r * math.pi / 2) ** .7
        return h * r * (1 + schief * (u - .5)) + .06 * h * math.sin(u * 9 + saat) * r

    def P(u, v, d):  # Vorderfläche bei Tiefe d, leicht nach vorn gewölbt
        x = x0 + L * u
        z = oben(u) * v
        return Vector((x, y + d - .10 * math.sin(math.pi * v) * (1 - abs(2 * u - 1) ** 3), z))
    # Körper: vorn und hinten, dazu der Deckel
    A.dazu(g, flaeche(lambda u, v: P(u, v, 0) + Vector((0, t * .5, 0)), nu, 14, t), wasser_mat(leucht=leucht), True)
    # glänzende Haut direkt auf dem Körper, dann die Fische davor (gut lesbar), dann ein Hauch Wasser darüber
    A.dazu(g, flaeche(lambda u, v: P(u, v, -.015), nu, 14, .01), schleier_mat(*haut), True)
    for i in range(fische):
        u, v = (i + .5 + q.uniform(-.25, .25)) / fische, q.uniform(.25, .72)
        p = P(u, v, -.075)
        k, fl = FISCHE[(i + saat) % len(FISCHE)]
        f = fisch_teil(k, fl)
        rechts = q.random() < .5
        fs = q.uniform(.30, .44) * min(1.0, h / 2.2) if fischgross is None else q.uniform(.75, 1.1) * fischgross
        setze(g, f, tuple(p), (fs, fs * .7, fs), (0, math.radians(q.uniform(-12, 12)), math.pi if rechts else 0))
    if deckel is not None:  # Meeresoberfläche oben drauf (für Ansichten von oben), mit hellen Wellenlinien
        A.dazu(g, flaeche(lambda u, v: Vector((x0 + L * u, y - .05 + (t + .05) * v, oben(u) + .02 + .03 * math.sin(v * 7 + u * 5))), nu, 10, .03), deckel, True)
        for i in range(int(L * 3)):
            u0, v0 = q.uniform(.05, .85), q.uniform(.2, .9)
            pts = [(x0 + L * (u0 + .03 * k), y + t * v0 + .05 * math.sin(k * 1.3), oben(u0 + .03 * k) + .08) for k in range(5)]
            dicht(g, pts, [.01, .025, .03, .025, .01], A.mat('#9ef4ff', .3, leucht=.45))
    # davor nur Strömungslinien und Bläschen (eine Haut vor den Fischen macht sie grau)
    for i in range(int(L * 2.2 * dichte)):  # helle Strömungslinien
        u0, v0 = q.uniform(.08, .92), q.uniform(.15, .8)
        pts = [P(min(.98, u0 + .05 * k), min(.95, v0 + .04 * math.sin(k * 1.4)), -.16) for k in range(4)]
        lg = gr if linien is None else linien
        dicht(g, pts, [.008 * lg, .022 * lg, .02 * lg, .006 * lg], A.mat('#c8fffb', .3, leucht=.5))
    for i in range(int(L * 4 * dichte)):  # Luftbläschen
        p = P(q.uniform(.05, .95), q.uniform(.1, .9), -.17)
        r = q.uniform(.025, .05) * gr
        A.dazu(g, kugel(tuple(p), (r, r * .5, r), 12), A.mat('#e8ffff', .2, leucht=.55), True)
    if kamm:  # Schaumrolle oben und Spritzer
        n = max(60, int(L * 5))
        for d, dick in ((-.07, 1.0), (t * .5, .8)):
            pts = [Vector((x0 + L * i / n, y + d, oben(i / n) + .02)) for i in range(n + 1)]
            A.dazu(g, rohr(pts, [(.06 + .05 * math.sin(i * .9 + saat + d) ** 2) * dick * gr * min(1, 4 * min(i, n - i) / n + .3) for i in range(n + 1)], 6), A.mat(SCHAUM, .35, leucht=.25), True)
        for i in range(int(L * 6 * dichte)):
            u = q.uniform(.04, .96)
            p = Vector((x0 + L * u + q.uniform(-.05, .05) * gr, y + q.uniform(-.25, t), oben(u) + q.uniform(.04, .22) * gr))
            r = q.uniform(.04, .08) * gr
            A.dazu(g, kugel(tuple(p), (r, r, r), 12), A.mat(SCHAUM, .35, leucht=.25), True)
    if gischt_unten:  # Schaum am Fuß
        for i in range(int(L * 5 * dichte)):
            u = (i + q.uniform(0, 1)) / int(L * 5 * dichte)
            p = Vector((x0 + L * u, y - .12 * gr + q.uniform(-.06, .06) * gr, .02))
            r = q.uniform(.07, .13) * gr
            A.dazu(g, kugel(tuple(p), (r * 1.4, r, r * .55), 12), A.mat(SCHAUM, .35, leucht=.25), True)


# ---------- Kleinteile ----------
def vorhang(g, x0, x1, y, z0, z1, farben, n=6, falte=.05, saum='gold', normal=-1):
    """Senkrechter Vorhang aus farbigen Bahnen mit weichen Falten (Vorderseite −Y, mit normal=+1 nach +Y)."""
    for i in range(n):
        def f(u, v, i=i):
            return Vector((x0 + (x1 - x0) * (i + u) / n, y + normal * falte * math.sin(math.pi * u), z0 + (z1 - z0) * v))
        A.dazu(g, flaeche(f, 8, 4, .035), F(farben[i % len(farben)]), True)
    if saum:
        dicht(g, [(x0, y + normal * .03, z1), (x1, y + normal * .03, z1)], [.035, .035], saum)


def seitvorhang(g, x, y0, y1, z0, z1, farben, n=6, falte=.05, s=-1):
    """Vorhang längs Y (Seitenwand bei x, Außenseite in Richtung s)."""
    for i in range(n):
        def f(u, v, i=i):
            return Vector((x + s * falte * math.sin(math.pi * u), y0 + (y1 - y0) * (i + u) / n, z0 + (z1 - z0) * v))
        A.dazu(g, flaeche(f, 8, 4, .035), F(farben[i % len(farben)]), True)


def pfosten(g, x, y, h, r=.07, kopf='gold', fuss='bronze', m='akazie2'):
    dicht(g, [(x, y, 0), (x, y, h)], [r, r * .9], m)
    A.dazu(g, drehkoerper([(r * 1.7, 0), (r * 1.6, .08), (r * 1.1, .14)], p=(x, y, 0)), F(fuss), True)
    A.dazu(g, kugel((x, y, h + r * .4), (r * 1.35, r * 1.35, r * 1.0), 16), F(kopf), True)


def pfahl_fackel(g, x, y, h, s=1.0, watt=14):
    """Fackel auf einem Pfahl (Babel-Fackel)."""
    dicht(g, [(x, y, 0), (x, y, h - .5 * s)], [.065 * s, .055 * s], 'akazie2')
    A.dazu(g, ring((x, y, h - .62 * s), .065 * s, .022 * s), F('seil'), True)
    BB.fackel(g, x, y, h, s, watt)


def pauke(g, x, y, z, r, h=None, m='bronze', schlegel=False):
    """Kesselpauke: Bronzeschale mit hellem Fell, roten Zickzack-Spannseilen, Goldring."""
    h = h or r * .95
    A.dazu(g, drehkoerper([(r * .30, 0), (r * .70, h * .22), (r * .96, h * .62), (r, h)], p=(x, y, z)), glanz(m, .3), True)
    A.dazu(g, ring((x, y, z + h), r * 1.0, r * .07), F('gold'), True)
    A.dazu(g, kugel((x, y, z + h + .005), (r * .97, r * .97, r * .035), 32), F('leinen'), True)
    for i in range(12):
        w0, w1 = 2 * math.pi * i / 12, 2 * math.pi * (i + .5) / 12
        dicht(g, [(x + r * 1.01 * math.cos(w0), y + r * 1.01 * math.sin(w0), z + h * .97), (x + r * .86 * math.cos(w1), y + r * .86 * math.sin(w1), z + h * .40),
                  (x + r * 1.01 * math.cos(w0 + 2 * math.pi / 12), y + r * 1.01 * math.sin(w0 + 2 * math.pi / 12), z + h * .97)], [r * .03] * 3, 'scharlach')
    A.dazu(g, ring((x, y, z + h * .40), r * .86, r * .04), F('gold'), True)
    for i in range(3):
        w = i * 2 * math.pi / 3 + .5
        dicht(g, [(x + r * .55 * math.cos(w), y + r * .55 * math.sin(w), z + h * .2), (x + r * .85 * math.cos(w), y + r * .85 * math.sin(w), z - .0)], [r * .06, r * .05], 'akazie2')
    if schlegel:
        for s in (-1, 1):
            a = Vector((x + s * r * .15, y - r * .55, z + h + .02))
            e = a + Vector((s * r * .55, -r * .35, r * .55))
            dicht(g, [a, e], [r * .045, r * .04], 'akazie3')
            A.dazu(g, kugel(tuple(a), r * .11, 14), F('scharlach'), True)


def tamburin(g, p, r=.26, dreh=(0, 0, 0)):
    """Tamburin: Holzring mit Fell, goldenen Schellen. Ohne Drehung liegt es flach, (90°, 0, 0) zeigt das Fell zur Kamera."""
    t = Gruppe('tamburin')
    A.dazu(t, drehkoerper([(r, 0), (r * 1.02, r * .14), (r, r * .30)]), F('scharlach'), True)
    A.dazu(t, ring((0, 0, r * .30), r * .99, r * .06), F('gold'), True)
    A.dazu(t, kugel((0, 0, r * .30), (r * .95, r * .95, r * .03), 28), F('teig'), True)
    for i in range(7):  # Schellenpaare, ragen weit über den Rand
        w = (i + .5) * 2 * math.pi / 7
        for d in (-.07, .07):
            A.dazu(t, kugel((r * 1.10 * math.cos(w), r * 1.10 * math.sin(w), r * (.15 + d)), (r * .19, r * .19, r * .035), 16), glanz('bronze', .22), True)
        A.dazu(t, kugel((r * 1.10 * math.cos(w), r * 1.10 * math.sin(w), r * .15), r * .05, 8), F('dunkel'), True)
    setze(g, t, p, 1.0, dreh)
    return t


def band_wehend(g, a, richtung, laenge, breite, m, saat=0, wellen=2.5):
    """Wehendes Stoffband von Punkt a in Richtung (x, z) – flach zur Kamera."""
    d = Vector((richtung[0], 0, richtung[1])).normalized()
    n = Vector((-d.z, 0, d.x))

    def f(u, v):
        return Vector(a) + d * laenge * u + n * (.10 * math.sin(u * wellen * math.pi + saat) * u + (v - .5) * breite * (1 - .4 * u)) + Vector((0, -.03 * math.sin(u * 5 + saat), 0))
    A.dazu(g, flaeche(f, 20, 2, .02), F(m), True)


def schlauch(g, x, y, z, s=1.0, m='leder', dreh=0.0):
    """Prall gefüllter Wasserschlauch aus Ziegenleder mit zugebundenem Hals."""
    A.dazu(g, kugel((x, y, z), (.22 * s, .17 * s, .26 * s), 24, (0, .25, dreh)), F(m), True)
    for q in (-1, 1):
        A.dazu(g, kugel((x + q * .14 * s, y - .04 * s, z - .18 * s), (.07 * s, .07 * s, .08 * s), 12), F(m), True)
    dicht(g, [(x, y, z + .2 * s), (x - .03 * s, y, z + .36 * s)], [.07 * s, .05 * s], m)
    A.dazu(g, ring((x - .02 * s, y, z + .30 * s), .06 * s, .02 * s), F('seil'), True)
    A.dazu(g, kugel((x - .06 * s, y - .12 * s, z + .08 * s), (.05 * s, .02 * s, .09 * s), 10), A.mat('#ffffff', .3, leucht=.3), True)


def buendel(g, x, y, z, s=1.0, m='blau', dreh=0.0, knoten='seil'):
    """Stoffbündel: runder Packen, oben zusammengeknotet mit zwei Zipfeln."""
    A.dazu(g, kugel((x, y, z + .20 * s), (.30 * s, .26 * s, .22 * s), 24, (0, 0, dreh)), F(m), True)
    A.dazu(g, kugel((x, y, z + .40 * s), (.09 * s, .09 * s, .07 * s), 14), F(m), True)
    for q in (-1, 1):
        A.dazu(g, kugel((x + q * .09 * s, y - .02 * s, z + .50 * s), (.06 * s, .04 * s, .11 * s), 12, (0, q * .6, 0)), F(m), True)
    A.dazu(g, ring((x, y, z + .38 * s), .10 * s, .025 * s), F(knoten), True)
    dicht(g, [(x - .28 * s, y - .10 * s, z + .20 * s), (x, y - .27 * s, z + .24 * s), (x + .28 * s, y - .10 * s, z + .20 * s)], [.022 * s] * 3, knoten)


def dreh_glatt(profil, seg=48, p=(0, 0, 0)):
    """Drehkörper ohne Spline (Punkte wie angegeben, oben und unten zu) – für flache Teile, bei denen drehkoerper überschwingt."""
    v, f = [], []
    for r, z in profil:
        for j in range(seg):
            w = 2 * math.pi * j / seg
            v.append((p[0] + r * math.cos(w), p[1] + r * math.sin(w), p[2] + z))
    for i in range(len(profil) - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, b, b + seg, a + seg))
    f.append(tuple(reversed(range(seg))))
    f.append(tuple((len(profil) - 1) * seg + j for j in range(seg)))
    return _netz('dreh', v, f)


def manna_teil(r=.30, mitte_hoch=.10):
    """Ein Manna: runde, weiß-goldene Waffel – dicker weicher Rand, oben ein Waffelgitter aus kleinen Mulden, glänzend."""
    g = Gruppe('manna')
    prof = [(r * .90, 0), (r * .97, r * .04), (r, r * .10), (r * .99, r * .16), (r * .95, r * .22), (r * .86, r * .26)]
    prof += [(r * .86 * (1 - k / 6), r * .26 + mitte_hoch * .3 * math.sin(math.pi / 2 * k / 6)) for k in range(1, 7)]
    A.dazu(g, dreh_glatt([(max(.001, a), b) for a, b in prof]), glanz('manna', .32), True)
    A.dazu(g, ring((0, 0, r * .14), r * .97, r * .06), glanz('manna2', .3), True)
    hoehe = lambda x, y: r * .27 + mitte_hoch * .3 * max(0, 1 - (math.hypot(x, y) / (r * .86)) ** 2)
    for i in (-1, 0, 1):  # goldenes Waffelgitter, 3 × 3 Linien
        c = i * r * .36
        e = math.sqrt(max(0, (r * .80) ** 2 - c * c))
        for a in range(2):
            pts = [((c, -e + 2 * e * k / 8) if a else (-e + 2 * e * k / 8, c)) for k in range(9)]
            dicht(g, [(x, y, hoehe(x, y)) for x, y in pts], [r * .035] * 9, glanz('manna2', .3))
    A.dazu(g, kugel((-r * .30, -r * .40, r * .29), (r * .20, r * .06, r * .025), 12, (0, 0, -.5)), A.mat('#ffffff', .2, leucht=.6), True)
    return g


def manna(g, p, s=1.0, dreh=(0, 0, 0)):
    return setze(g, manna_teil(), p, s, dreh)


def mannahaufen(g, x, y, z, rad=.35, n=9, s=.55, saat=0):
    q = random.Random(saat)
    for i in range(n):
        w, r = i * 2.4, rad * math.sqrt((i + .5) / n)
        h = z + .06 * s + (rad - r) * .5
        manna(g, (x + r * math.cos(w), y + r * math.sin(w) * .85, h), s, (q.uniform(-.35, .35), q.uniform(-.35, .35), q.uniform(0, 6)))


def wachtel_teil(gebraten=False):
    """Wachtel: kugelrund, gesprenkelt, kleiner Kopf mit hellem Streifen, kurzer Schnabel, Schopf (schaut nach +X)."""
    g = Gruppe('wachtel')
    if gebraten:
        A.dazu(g, kugel((0, 0, .18), (.26, .19, .17), 28), glanz('gebraten', .3), True)
        for q in (-1, 1):
            dicht(g, [(-.12, q * .10, .14), (-.26, q * .12, .06), (-.30, q * .12, .04)], [.06, .045, .05], glanz('gebraten', .3))
        A.dazu(g, kugel((-.02, -.10, .30), (.10, .04, .03), 10), A.mat('#ffffff', .2, leucht=.4), True)
        return g
    A.dazu(g, kugel((0, 0, .26), (.30, .24, .25), 32), F('wachtel'), True)
    A.dazu(g, kugel((.15, 0, .21), (.16, .19, .16), 24), F('wachtel3'), True)                       # helle Brust vorn
    A.dazu(g, kugel((-.30, 0, .38), (.11, .08, .05), 14, (0, -.7, 0)), F('wachtel2'), True)          # Stummelschwanz
    for q2 in (-1, 1):  # Flügel: angelegt, etwas dunkler, schräg nach hinten
        A.dazu(g, kugel((-.08, q2 * .175, .31), (.21, .075, .12), 20, (0, -.35, 0)), F('wachtel'), True)
        A.dazu(g, kugel((-.20, q2 * .19, .36), (.10, .05, .06), 14, (0, -.5, 0)), F('wachtel2'), True)
    q = random.Random(3)
    for i in range(12):  # helle Tupfen auf dem Rücken
        w, z = q.uniform(-2.4, 2.4), q.uniform(.34, .48)
        if abs(w) < .5:
            continue
        A.dazu(g, kugel((.22 * math.cos(w) - .06, .22 * math.sin(w), z), (.022, .022, .014), 8), F('wachtel3'), True)
    K = Vector((.24, 0, .52))
    A.dazu(g, kugel(tuple(K), (.14, .13, .13), 24), F('wachtel'), True)
    A.dazu(g, kugel(tuple(K + Vector((.07, 0, -.04))), (.09, .115, .08), 16), F('wachtel3'), True)     # helle Wangen
    A.dazu(g, kugel(tuple(K + Vector((.09, 0, -.10))), (.06, .085, .05), 14), F('dunkel'), True)      # dunkle Kehle
    for q2 in (-1, 1):  # große Comic-Augen
        A.dazu(g, kugel(tuple(K + Vector((.05, q2 * .10, .035))), (.05, .028, .055), 16), F('elfenbein'), True)
        A.dazu(g, kugel(tuple(K + Vector((.075, q2 * .122, .03))), (.026, .012, .032), 12), S.auge_mat(), True)
        A.dazu(g, kugel(tuple(K + Vector((.07, q2 * .132, .05))), (.009, .005, .009), 8), A.mat('#ffffff', .3, leucht=.5), True)
    dicht(g, [K + Vector((.12, 0, .0)), K + Vector((.21, 0, -.03))], [.036, .008], 'gold')           # Schnabel
    dicht(g, [K + Vector((-.01, 0, .11)), K + Vector((.04, 0, .22)), K + Vector((.10, 0, .25))], [.022, .022, .01], 'wachtel2')  # Federschopf
    A.dazu(g, kugel(tuple(K + Vector((.11, 0, .235))), (.05, .022, .035), 12, (0, .5, 0)), F('wachtel2'), True)
    for q2 in (-1, 1):
        dicht(g, [(.04, q2 * .08, .08), (.05, q2 * .08, .0), (.10, q2 * .08, .0)], [.018, .016, .012], 'gold')
    return g


def wachtel(g, p, s=1.0, dreh=0.0, gebraten=False):
    return setze(g, wachtel_teil(gebraten), p, s, (0, 0, dreh))


def ziege_teil(fell='ziege', kopf=None, saat=0):
    """Ziege mit Hörnern, Bart und Schlappohren (schaut nach +X)."""
    g = Gruppe('ziege')
    m = F(fell)
    A.dazu(g, verschmelzen([kugel((0, 0, .70), (.48, .25, .25), 28), kugel((.30, 0, .76), (.22, .22, .24), 24), kugel((-.30, 0, .72), (.22, .22, .22), 24)], .02, 6), m, True)
    for x in (-.30, .28):
        for q in (-1, 1):
            dicht(g, [(x, q * .13, .60), (x + .02, q * .13, .30), (x, q * .13, .06)], [.07, .055, .05], m)
            A.dazu(g, kugel((x + .02, q * .13, .04), (.065, .06, .05), 12), F('horn'), True)
    dicht(g, [(-.44, 0, .82), (-.55, 0, .95)], [.05, .03], m)
    K = Vector((.58, 0, 1.06))
    dicht(g, [(.36, 0, .82), (.50, 0, .98)], [.15, .12], m)
    A.dazu(g, verschmelzen([kugel(tuple(K), (.17, .14, .15), 24), kugel(tuple(K + Vector((.14, 0, -.06))), (.12, .10, .09), 20)], .015, 5), F(kopf or fell), True)
    A.dazu(g, kugel(tuple(K + Vector((.25, 0, -.07))), (.04, .07, .04), 12), F('dunkel'), True)
    for q in (-1, 1):
        dicht(g, [K + Vector((-.04, q * .06, .12)), K + Vector((-.16, q * .10, .30)), K + Vector((-.30, q * .13, .28)), K + Vector((-.34, q * .14, .18))], [.045, .035, .025, .012], 'horn')
        A.dazu(g, kugel(tuple(K + Vector((-.04, q * .17, .0))), (.06, .12, .035), 14, (.5 * q, 0, q * .3)), F(kopf or fell), True)
        A.dazu(g, kugel(tuple(K + Vector((.07, q * .118, .04))), (.045, .03, .045), 14), F('elfenbein'), True)
        A.dazu(g, kugel(tuple(K + Vector((.085, q * .142, .04))), (.022, .012, .028), 10), S.auge_mat(), True)
    dicht(g, [K + Vector((.18, 0, -.14)), K + Vector((.15, 0, -.28))], [.04, .012], 'horn')
    return g


def ziege(g, x, y, s=1.0, dreh=0.0, fell='ziege', kopf=None):
    o = ziege_teil(fell, kopf)
    o.setzen(x, y, 0, dreh, s)
    o.leer.parent = g.leer
    return o


def tafel_teil(b=.62, h=1.0, t=.14, zeilen=5, m='tafel'):
    """Steinerne Tafel mit rundem Kopf, vorn nur Striche (keine Schrift)."""
    g = Gruppe('tafel')
    A.dazu(g, A.platte(bogen(0, 0, b, h), -t / 2, t, .035), F(m), True)
    q = random.Random(int(b * 100) + zeilen)
    for i in range(zeilen):
        z = h * (.14 + .60 * i / max(1, zeilen - 1))
        x0, x1 = -b * .32, -b * .32 + b * .64 * q.uniform(.55, 1.0)
        teile = [(x0, x1)] if q.random() < .5 else [(x0, x0 + (x1 - x0) * .4), (x0 + (x1 - x0) * .52, x1)]
        for a, e in teile:
            dicht(g, [(a, -t / 2 - .004, z), (e, -t / 2 - .004, z)], [.017, .017], 'rille')
    return g


def sandflaeche(g, rx, ry, x=0.0, y=0.0, m='sand2', h=.06):
    A.dazu(g, drehkoerper([(1.0, 0), (.985, h * .6), (.94, h)], p=(x, y, 0), stauch=(rx, ry), seg=96), F(m), True)


def kieselkranz(g, rx, ry, x=0.0, y=0.0, n=30, saat=0, luecke=None):
    q = random.Random(saat)
    for i in range(n):
        w = 2 * math.pi * (i + q.uniform(-.2, .2)) / n
        if luecke and abs(math.atan2(math.sin(w - luecke[0]), math.cos(w - luecke[0]))) < luecke[1]:
            continue
        r = q.uniform(.07, .12)
        stein(g, (x + rx * math.cos(w), y + ry * math.sin(w), r * .3), (r * 1.2, r, r * .7), i + saat, ('fels', 'fels2', 'fels3')[i % 3], .4)


def flamme_hoch(g, x, y, z, s=1.0, watt=40):
    """Hohe Comic-Flamme (Feuersäule): drei Schichten Zungen, außen Orange, innen Weißgelb."""
    zungen = ((-.34, .48, -.16, 0), (-.17, .78, -.08, 1.3), (0, 1.0, .02, 2.4), (.18, .72, .09, 3.1), (.34, .46, .17, .7), (-.06, .60, -.20, 4.0), (.08, .58, .22, 5.1))
    for f, k, b, h, v, w in (('#ff4a14', 1.0, .26, 1.80, 0, 1.0), ('#ff8a1c', 1.25, .20, 1.38, .10, .80), ('#ffc93a', 1.5, .14, .98, .19, .62), ('#fff6b8', 1.9, .08, .56, .25, .42)):
        for dx, m, lean, ph in zungen:
            dx *= w
            pts = [(x + dx * s, y - v * s, z), (x + (dx * 1.25 + lean * .25) * s, y - v * s, z + h * m * .28 * s),
                   (x + (dx * 1.0 + lean * .65 + .07 * math.sin(ph)) * s, y - v * s, z + h * m * .62 * s), (x + (dx * .8 + lean - .05 * math.sin(ph)) * s, y - v * s, z + h * m * s)]
            A.dazu(g, rohr(pts, [b * .80 * (.5 + .5 * m) * s, b * (.55 + .45 * m) * s, b * .50 * m * s, .008], 7), A.mat(f, .5, leucht=k), True)
    l = licht('POINT', (x, y - .45 * s, z + .6 * s), (0, 0, 0), watt * s, '#ff9a30', .25)
    l.parent = g.leer


def feuersaeule(g, x, y, s=1.0, hoch=10.0, watt=160, saat=4):
    """Die Feuersäule fürs Banner: heller Kern, darum steigende Flammenzungen in Gelb, Orange und Rot, oben eine Krone, unten ein Fuß."""
    q = random.Random(saat)
    kern = [(x + .12 * s * math.sin(k * .9), y, hoch * k / 10) for k in range(11)]
    A.dazu(g, rohr(kern, [.55 * s, .50 * s, .46 * s, .44 * s, .44 * s, .46 * s, .48 * s, .50 * s, .52 * s, .45 * s, .10 * s], 10), A.mat('#fff4c0', .5, leucht=2.2), True)
    A.dazu(g, rohr([(px, py + .25 * s, pz) for px, py, pz in kern], [.85 * s, .78 * s, .72 * s, .70 * s, .70 * s, .72 * s, .76 * s, .80 * s, .82 * s, .70 * s, .15 * s], 10), A.mat('#ffc23a', .5, leucht=1.6), True)
    farben = (('#ff4a14', 1.1), ('#ff7a1c', 1.3), ('#ffa82a', 1.5))
    for i in range(24):  # schlanke Zungen, die an der Säule hochlecken (abwechselnd links und rechts, Spitzen nach oben)
        t = (i + q.uniform(0, .6)) / 24
        z0 = hoch * t * .88
        w = (1 if i % 2 else -1) * q.uniform(.55, 1.0)
        l = q.uniform(1.8, 2.8) * s
        f, k = farben[i % 3]
        dy = -q.uniform(.3, .7) * s
        pts = [(x + w * .45 * s, y + dy, z0), (x + w * .85 * s, y + dy, z0 + l * .3), (x + w * .80 * s, y + dy, z0 + l * .62), (x + w * .45 * s, y + dy, z0 + l)]
        r0 = q.uniform(.26, .36) * s
        A.dazu(g, rohr(pts, [r0 * .7, r0, r0 * .55, .01], 7), A.mat(f, .5, leucht=k), True)
    for k in range(7):  # Krone oben
        w = (k - 3) / 3
        pts = [(x + w * .5 * s, y - .3 * s, hoch * .92), (x + w * 1.0 * s, y - .3 * s, hoch + .6 * s), (x + w * 1.1 * s - .2 * s * math.sin(k), y - .3 * s, hoch + (1.6 - .6 * abs(w)) * s)]
        A.dazu(g, rohr(pts, [.45 * s, .30 * s, .01], 7), A.mat(farben[k % 3][0], .5, leucht=1.4), True)
    for k in range(9):  # Fuß: breite Flammen am Boden
        w = (k - 4) / 4
        pts = [(x + w * 1.6 * s, y - .2 * s, 0), (x + w * 1.9 * s, y - .2 * s, .5 * s), (x + w * 1.5 * s, y - .2 * s, 1.1 * s)]
        A.dazu(g, rohr(pts, [.40 * s, .28 * s, .01], 7), A.mat(farben[k % 3][0], .5, leucht=1.3), True)
    for i in range(3):
        l = licht('POINT', (x, y - 1.5 * s, hoch * (.15 + .35 * i)), (0, 0, 0), watt, '#ff9a40', 1.0)
        l.parent = g.leer


def gras(g, punkte, saat=0, h=.30):
    D.grasbuesche(g, punkte, saat, h)


def dornbusch_teil(g, x, y, s=1.0, saat=0, blaetter=True):
    """Kleiner Wüstenbusch (Akazie/Ginster): krumme dunkle Zweige, spitze Dornen, ein paar grüne Blattbüschel."""
    q = random.Random(saat)
    for i in range(9):
        w = i * 2 * math.pi / 9 + q.uniform(-.2, .2)
        l = q.uniform(.45, .70) * s
        a = Vector((x, y, .04 * s))
        m = a + Vector((math.cos(w) * l * .45, math.sin(w) * l * .35, l * .55))
        e = a + Vector((math.cos(w) * l * .85, math.sin(w) * l * .65, l * .85 + q.uniform(-.1, .1) * s))
        dicht(g, [a, m, e], [.05 * s, .035 * s, .012 * s], 'dorn')
        for k in range(3):
            p = a.lerp(e, .35 + .2 * k)
            d = Vector((-math.sin(w), math.cos(w), .4)).normalized() * (1 if k % 2 else -1)
            dicht(g, [p, p + d * .10 * s], [.012 * s, .002], 'horn')
        if blaetter and i % 2 == 0:
            for k in range(3):
                A.dazu(g, kugel(tuple(e + Vector(((k - 1) * .06 * s, (k % 2) * .04 * s, .02 * s + .03 * s * (k == 1)))), (.07 * s, .065 * s, .055 * s), 14), F('palmgruen' if (i + k) % 3 else 'blatt2'), True)


# ---------- Leute ----------
def person(kleid, haar, haut='mittel', arme=None, schritt=0.0, bart=False, tuch=None, mund='lachen', haarfarbe=None, lang=False, umhang=None):
    """David-Figur (frei gesetzte Arme); lang = Gewand bis zum Boden, umhang = Schultertuch in einer Stofffarbe."""
    o = D.person(kleid, haar, haut, arme, schritt, bart, tuch, False, mund, haarfarbe)
    st = D.F(kleid) if kleid in D.FARBEN else B.farbe(*WF.STOFF[kleid])
    if lang:
        A.dazu(o, drehkoerper([(.34, .04), (.33, .16), (.31, .32)], stauch=(1, .82)), st, True)
    if umhang:
        u = D.F(umhang) if umhang in D.FARBEN else B.farbe(*WF.STOFF[umhang])
        A.dazu(o, flaeche(lambda a, v: Vector(((.30 + .10 * v) * math.cos(math.radians(-200 + 220 * a)) * 1.02, .05 + (.27 + .08 * v) * -math.sin(math.radians(-200 + 220 * a)) * .95, .98 - .78 * v + .02 * math.sin(a * 30) * v)), 30, 8, .05), u, True)
    return o


def stab(g, hand, oben, unten=None, m='akazie2', d=.045):
    """Langer Hirtenstab durch die Hand (von unten bis oben)."""
    h, o = Vector(hand), Vector(oben)
    u = Vector(unten) if unten else h + (h - o).normalized() * .9
    dicht(g, [u, h, o], [d, d, d * .9], m)
    A.dazu(g, kugel(tuple(o), d * 1.3, 12), F(m), True)


def mose(pose='stab_hoch', s=1.0):
    """Mose: weißer Bart, graues Haar, cremefarbenes Gewand bis zum Boden, blauer Umhang, langer Stab.
    pose: stab_hoch (rechter Arm mit Stab hoch, linker Arm ausgestreckt), stab (Stab neben sich), voran (läuft, Stab vorn)."""
    if pose == 'stab_hoch':
        arme = {1: ((.40, -.04, 1.10), (.36, -.06, 1.62)), -1: ((-.44, -.06, 1.00), (-.66, -.10, 1.20))}
    elif pose == 'voran':
        arme = {1: ((.40, -.12, .86), (.36, -.32, 1.0)), -1: ((-.42, -.02, .98), (-.56, -.04, 1.30))}
    else:
        arme = {1: ((.40, -.10, .78), (.38, -.22, .82)), -1: ((-.36, -.04, .66), (-.30, -.16, .52))}
    o = person('creme', 'grau', 'mittel', arme, .08 if pose == 'voran' else 0, bart=True, lang=True, umhang='blau', mund='lachen')
    # langer weißer Bart vorn drüber
    A.dazu(o, verschmelzen([kugel((0, -.20, .96), (.17, .10, .20)), kugel((0, -.22, .80), (.10, .07, .12))], .02, 6), B.farbe(*WF.HAAR['grau']), True)
    h = arme[1][1]
    if pose == 'stab_hoch':
        stab(o, h, (h[0] + .02, h[1], h[2] + .95), (h[0] - .02, h[1], h[2] - .55))
    elif pose == 'voran':
        stab(o, h, (h[0] + .02, h[1] - .08, h[2] + .75), (h[0] - .02, h[1] + .05, .02))
    else:
        stab(o, h, (h[0], h[1], 2.05), (h[0], h[1], .02))
    o.leer.scale = (s, s, s)
    return o


def mirjam(s=1.0):
    """Mirjam tanzt: Tamburin hoch über dem Kopf, rotes Kleid, purpurnes Kopftuch, Bänder fliegen."""
    arme = {1: ((.42, -.06, 1.10), (.30, -.10, 1.62)), -1: ((-.44, -.08, .98), (-.62, -.14, 1.22))}
    o = person('scharlach', 'schwarz', 'mittel', arme, .12, tuch='lila', lang=True, mund='lachen')
    tamburin(o, (.30, -.14, 1.72), .24, (math.radians(80), 0, math.radians(10)))
    for i, f in enumerate(('gold', 'tuerkis', 'purpur')):
        band_wehend(o, (.18 + .06 * i, -.20, 1.56), (.9 - .3 * i, -1), .62 - .06 * i, .06, f, i * 2.1, 2.2)
    A.dazu(o, ring((0, 0, .26), .335, .03, stauch=(1, .82, 1)), F('gold'), True)
    o.leer.scale = (s, s, s)
    return o


def wanderer(art=0, s=1.0):
    """Israelit beim Auszug mit Gepäck. art 0: Mann mit Bündel am Stock über der Schulter, 1: Frau mit Korb auf dem Kopf,
    2: Kind mit kleinem Bündel, 3: Mann mit Sack auf dem Rücken."""
    if art == 0:
        arme = {1: ((.40, -.04, .96), (.22, -.10, 1.06)), -1: ((-.36, -.04, .66), (-.30, -.14, .50))}
        o = person('gruen', 'braun', 'mittel', arme, .18, bart=True, lang=True)
        dicht(o, [(.40, .55, 1.40), (.22, -.10, 1.06), (.08, -.42, .82)], [.03, .03, .03], 'akazie2')
        buendel(o, .44, .62, 1.10, .85, 'scharlach', .3)
    elif art == 1:
        arme = {1: ((.40, -.02, 1.10), (.24, .0, 1.56)), -1: ((-.36, -.04, .66), (-.30, -.14, .50))}
        o = person('purpur', 'braun', 'mittel', arme, .14, tuch='gelb', lang=True)
        k = S.korb(o, (0, 0, 1.48), .62, (0, 0, .3), r=.45, h=.36)
        for i, (x, y) in enumerate(((-.16, .0), (.14, .06), (0, -.12))):
            A.dazu(k, kugel((x, y, .40), (.17, .15, .13), 16), F(('blau', 'leinen', 'scharlach')[i]), True)
    elif art == 2:
        arme = {1: ((.38, -.10, .70), (.24, -.30, .72)), -1: ((-.38, -.10, .70), (-.24, -.30, .72))}
        o = person('tuerkis', 'schwarz', 'mittel', arme, .2)
        buendel(o, 0, -.34, .52, .55, 'gelb')
        o.leer.scale = (.74, .74, .74)
        return o
    else:
        arme = {1: ((.40, .06, 1.0), (.24, .14, 1.10)), -1: ((-.40, .06, 1.0), (-.24, .14, 1.10))}
        o = person('blau', 'schwarz', 'dunkel', arme, .16, bart=True, lang=True)
        A.dazu(o, kugel((0, .34, 1.00), (.30, .22, .34), 24), F('leinen'), True)
        A.dazu(o, ring((0, .34, 1.30), .10, .03), F('seil'), True)
        A.dazu(o, kugel((0, .34, 1.36), (.08, .08, .07), 12), F('leinen'), True)
    o.leer.scale = (s, s, s)
    return o


# ---------- Gebäude ----------
def stiftszelt():
    """Stiftszelt: rechteckiges Zelt mit Bahnen in Blau, Purpur, Scharlach und Leinen, Pfosten mit Goldknäufen, scharlachrotes Dach,
    davor der Vorhof mit weißem Leinenzaun, Bronzebecken, zwei Lampen am offenen Tor, Kreuz auf dem First."""
    g = Gruppe('stiftszelt')
    sandflaeche(g, 2.15, 1.55, 0, .20, 'sand2')
    x0, x1, y0, y1, zw, zf = -1.02, 1.02, -.05, 1.35, 1.22, 2.18
    farben = ('blau', 'purpur', 'scharlach', 'leinen')
    for s in (-1, 1):
        seitvorhang(g, s * x1, y0, y1, 0, zw, farben, 8, .045, s)
    vorhang(g, x0, x1, y1, 0, zw, ('purpur',), 1, 0, None, 1)
    A.dazu(g, A.platte([(x0 + .1, 0), (x1 - .1, 0), (x1 - .1, zw), (x0 + .1, zw)], y1 - .2, .04, 0), A.mat('#2a1c3a', .8))
    A.dazu(g, A.platte([(-.42, .02), (.42, .02), (.42, 1.05), (-.42, 1.05)], y1 - .26, .02, 0), leuchtend('#ffb648', 1.0))  # warmer Schein innen
    A.dazu(g, A.platte([(-.24, .2), (.24, .2), (.24, .85), (-.24, .85)], y1 - .28, .02, 0), leuchtend('#fff0a0', 1.3))
    # Eingang: fünf Pfosten, Vorhangteile links und rechts zurückgebunden
    for x in (-.92, -.46, 0, .46, .92):
        pfosten(g, x, y0 - .06, zw + .06, .065)
    for s in (-1, 1):
        def tuch(u, v, s=s):
            xa = s * (.95 - .45 * u)
            raff = 1 - .55 * math.sin(math.pi * v) ** 2 * (u ** .8)
            return Vector((s * .95 + (xa - s * .95) * raff, y0 + .04 - .05 * math.sin(math.pi * u), zw * v))
        for i, f in enumerate(farben):
            A.dazu(g, flaeche(lambda u, v, i=i, f_=tuch: f_((i + u) / 4, v), 6, 8, .035), F(f), True)
        dicht(g, [(s * .66, y0 - .02, .62), (s * .52, y0 - .06, .60), (s * .44, y0 - .02, .64)], [.035] * 3, 'gold')
    # Dach: Bahnen in Scharlach, Rand mit blauer Borte und Goldschlaufen
    for s in (-1, 1):
        for i in range(6):
            def dach(u, v, i=i, s=s):
                y = (y0 - .22) + (y1 + .22 - (y0 - .22)) * (i + u) / 6
                return Vector((s * (.02 + 1.20 * v), y, zf - (zf - zw + .06) * v - .05 * math.sin(math.pi * u) * v - .06 * math.sin(math.pi * v)))
            A.dazu(g, flaeche(dach, 6, 10, .06), F('scharlach' if i % 2 == 0 else 'purpur'), True)
        dicht(g, [(s * 1.24, y0 - .24, zw - .09), (s * 1.24, y1 + .24, zw - .09)], [.07, .07], 'blau')
        for k in range(9):
            y = y0 - .2 + (y1 - y0 + .4) * k / 8
            A.dazu(g, kugel((s * 1.27, y, zw - .17), (.05, .07, .07), 12), F('gold'), True)
    dicht(g, [(0, y0 - .26, zf + .03), (0, y1 + .26, zf + .03)], [.075, .075], 'gold')
    A.dazu(g, A.platte([(-1.18, zw - .06), (1.18, zw - .06), (0, zf - .02)], y0 - .22, .05, .02), F('blau'), True)
    dicht(g, [(-1.2, y0 - .25, zw - .08), (0, y0 - .25, zf), (1.2, y0 - .25, zw - .08)], [.04, .04, .04], 'gold')
    A.dazu(g, kugel((0, y0 - .28, 1.62), (.17, .04, .17), 20), F('gold'), True)
    B.kreuz(g, 0, y0 - .2, zf + .02, .72)
    # Vorhof: Leinenzaun auf Pfosten mit Silberköpfen, offenes Tor mit bunten Bahnen
    X, Yv, Yh, hz = 1.86, -1.18, 1.62, .66

    def zaun(pts):
        for a, e in zip(pts, pts[1:]):
            a, e = Vector((a[0], a[1], 0)), Vector((e[0], e[1], 0))
            n = max(1, round((e - a).length / .55))
            for k in range(n):
                p, q2 = a.lerp(e, k / n), a.lerp(e, (k + 1) / n)
                d = (q2 - p)
                nrm = Vector((d.y, -d.x, 0)).normalized()

                def f(u, v, p=p, d=d, nrm=nrm):
                    return p + d * u + nrm * .035 * math.sin(math.pi * u) + Vector((0, 0, .06 + (hz - .1) * v - .025 * math.sin(math.pi * u) * v))
                A.dazu(g, flaeche(f, 6, 3, .03), F('leinen'), True)
            for k in range(n + 1):
                p = a.lerp(e, k / n)
                pfosten(g, p.x, p.y, hz + .04, .045, 'silber', 'bronze', 'akazie2')
    zaun([(-.72, Yv), (-X, Yv), (-X, Yh), (X, Yh), (X, Yv), (.72, Yv)])
    for s in (-1, 1):
        dicht(g, [(s * .72, Yv, 0), (s * .72, Yv, 1.30)], [.075, .065], 'akazie2')
        A.dazu(g, kugel((s * .72, Yv, 1.34), .09, 14), F('silber'), True)
        dicht(g, [(s * .72, Yv, 1.22), (s * .96, Yv - .02, 1.26)], [.03, .03], 'dunkel')
        B.lampe(g, s * .96, Yv - .02, .96, .85, 13)
        for i, f in enumerate(('blau', 'purpur', 'scharlach')):
            band_wehend(g, (s * .70, Yv - .04, 1.18 - .05 * i), (-s * .25, -1), .62 - .08 * i, .07, f, i + (s > 0) * 3, 1.5)
    # Bronzebecken auf Fuß rechts vorn
    bx, by = 1.20, -.55
    A.dazu(g, drehkoerper([(.30, 0), (.18, .10), (.12, .40), (.16, .50), (.42, .60), (.46, .72)], p=(bx, by, 0)), glanz('bronze', .3), True)
    A.dazu(g, kugel((bx, by, .70), (.42, .42, .03), 28), wasser_mat('#1a6aa0', '#5ae8ec', .35), True)
    A.dazu(g, ring((bx, by, .72), .45, .035), F('gold'), True)
    gras(g, [(-1.95, -.70), (1.95, .30), (-1.35, -1.30), (1.45, -1.32)], 2, .26)
    return g


def paukenbuehne():
    """Mirjams Paukenbühne: achteckige Holzbühne mit großen Kesselpauken, Tamburinen am Rahmen, wehenden Bändern und Fackeln."""
    g = Gruppe('pauken')
    sandflaeche(g, 2.0, 1.45, 0, .1, 'sand2')
    zb = .40
    A.dazu(g, drehkoerper([(1.40, 0), (1.40, zb - .06), (1.36, zb)], seg=8, p=(0, .15, 0), stauch=(1, .78)), F('akazie2'), True)
    A.dazu(g, drehkoerper([(1.43, zb - .20), (1.43, zb - .10)], seg=8, p=(0, .15, 0), stauch=(1, .78)), F('tuerkis'), True)
    for i in range(8):  # Goldnieten am Band
        w = 2 * math.pi * (i + .5) / 8
        A.dazu(g, kugel((1.44 * math.cos(w) * .93, .15 + 1.44 * .78 * math.sin(w) * .93, zb - .15), .05, 12), F('gold'), True)
    A.dazu(g, drehkoerper([(1.34, zb - .02), (1.34, zb + .02)], seg=8, p=(0, .15, 0), stauch=(1, .78)), F('akazie3'), True)
    for k in range(-5, 6):  # Dielenfugen
        x = k * .24
        y = math.sqrt(max(0, 1 - (x / 1.30) ** 2)) * 1.0
        dicht(g, [(x, .15 - y * .78 * .95, zb + .025), (x, .15 + y * .78 * .95, zb + .025)], [.010, .010], 'akazie2')
    block(g, [((0, -.88 - .22 * i, (zb - .13 * (i + 1)) / 2 + .01), (1.0 - .1 * i, .26, zb - .13 * (i + 1) + .02), (0, 0, 0)) for i in range(2)], 'akazie3', .03)
    # Pauken
    pauke(g, 0, .42, zb, .52, .55, schlegel=True)
    pauke(g, -.78, .05, zb, .36, .40)
    pauke(g, .80, .02, zb, .33, .36)
    tamburin(g, (-.30, -.42, zb + .02), .22, (math.radians(10), 0, 0))
    tamburin(g, (.38, -.48, zb + .02), .20, (math.radians(-8), 0, .5))
    # Rahmen hinten mit hängenden Tamburinen, Girlande und Kreuz
    for s in (-1, 1):
        dicht(g, [(s * 1.12, .78, zb - .05), (s * 1.12, .78, 2.55)], [.085, .07], 'akazie2')
        A.dazu(g, kugel((s * 1.12, .78, 2.60), .10, 14), F('gold'), True)
        for i, f in enumerate(('scharlach', 'gold', 'tuerkis', 'purpur')):
            band_wehend(g, (s * 1.14, .74, 2.46 - .07 * i), (s * 1.0, -.55 - .12 * i), .85 - .08 * i, .09, f, i * 1.7 + s, 2.2)
    dicht(g, [(-1.20, .78, 2.30), (1.20, .78, 2.30)], [.075, .075], 'akazie3')
    for i, x in enumerate((-.62, 0, .62)):
        dicht(g, [(x, .74, 2.28), (x, .74, 2.02 - .12 * (i == 1))], [.012, .012], 'dunkel')
        z = 1.78 - .12 * (i == 1)
        rr = .21 + .04 * (i == 1)
        tamburin(g, (x, .72, z), rr, (math.radians(72), math.radians(8 * (i - 1)), math.radians(-18 * (i - 1))))
        for k, f in enumerate(('scharlach', 'gold', 'tuerkis')):
            band_wehend(g, (x + (k - 1) * .07, .66, z - rr * .9), ((k - 1) * .25 + .1, -1), .42, .05, f, k + i * 3, 2)
    leine = [Vector((-1.12, .70, 2.20)).lerp(Vector((1.12, .70, 2.20)), t) - Vector((0, 0, .32 * math.sin(math.pi * t))) for t in (i / 14 for i in range(15))]
    dicht(g, leine, [.018] * 15, 'gold')
    for i, p in enumerate(leine[1:-1]):
        A.dazu(g, kugel((p.x, p.y - .02, p.z - .10), (.07, .03, .11), 12, (0, 0, 0)), F(('scharlach', 'gold', 'tuerkis', 'purpur')[i % 4]), True)
    block(g, [((0, .78, 2.46), (.16, .16, .34), (0, 0, 0))], 'akazie2')
    B.kreuz(g, 0, .78, 2.56, .70)
    for x, y in ((-1.42, -.62), (1.42, -.62), (-1.48, .62), (1.48, .62)):
        pfahl_fackel(g, x, y, 1.30 if y < 0 else 1.60, .80, 12)
    gras(g, [(-1.85, -.15), (1.85, -.10), (-.95, -1.25), (1.0, -1.25)], 5, .24)
    return g


def beduinenzelt(g, x0, x1, y0, y1, hv=1.30, hm=1.62, hh=.82, farben=('zelt', 'zelt2'), n=7, kreuz_an=True):
    """Breites Wüstenzelt aus Ziegenhaar-Bahnen: vorn auf Stangen hochgestellt (offen), First in der Mitte, hinten bis zum Boden."""
    ym = (y0 + y1) / 2

    def P(u, v):  # v: 0 vorn … 1 hinten
        x = x0 + (x1 - x0) * u
        if v < .5:
            z = hv + (hm - hv) * math.sin(v / .5 * math.pi / 2)
        else:
            z = hm - (hm - hh) * ((v - .5) / .5) ** 1.3
        sack = .10 * abs(math.sin(u * (n - 1) / 2 * math.pi))  # hängt zwischen den Stangen durch
        return Vector((x, y0 + (y1 - y0) * v, z - sack * math.sin(math.pi * v) - .06 * math.sin(math.pi * v * 2) ** 2))
    for i in range(n):
        A.dazu(g, flaeche(lambda u, v, i=i: P((i + u) / n, v), 6, 16, .06), F(farben[i % 2]), True)
    for k in range(n + 1):  # Fransen vorn
        x = x0 + (x1 - x0) * k / n
        A.dazu(g, kugel((x, y0 - .02, hv - .05), (.05, .05, .07), 10), F('scharlach'), True)
    for x in (x0, x1):  # Seitenwände hinten zu: Umriss in der YZ-Ebene, um Z gedreht an die Seite geschoben
        ob = A.dazu(g, A.platte([(ym - .05, 0), (y1, 0), (y1, hh), (ym, hm - .08), (y0 + .2 * (y1 - y0), hv + .1)], 0, .04, 0), F(farben[0]), True)
        ob.data.transform(Matrix.Rotation(math.pi / 2, 4, 'Z'))
        ob.location = (x, 0, 0)
    A.dazu(g, A.platte([(x0 + .1, 0), (x1 - .1, 0), (x1 - .1, hh), (x0 + .1, hh)], y1 - .05, .04, 0), F(farben[0]), True)
    A.dazu(g, A.platte([(x0 + .15, 0), (x1 - .15, 0), (x1 - .15, hh + .3), (x0 + .15, hh + .3)], y1 - .35, .03, 0), A.mat('#3a2440', .8))
    for k in range(n + 1):
        x = x0 + (x1 - x0) * k / n
        if k % 2 == 0:
            dicht(g, [(x, y0 - .05, 0), (x, y0 - .05, hv + .04)], [.05, .045], 'akazie2')
            dicht(g, [(x, y0 - .05, hv), (x + (.15 if k < n / 2 else -.15), y0 - .55, 0)], [.012, .012], 'seil')
        if k in (2, n - 2):
            dicht(g, [(x, ym, 0), (x, ym, hm + .30)], [.06, .05], 'akazie2')
    if kreuz_an:
        B.kreuz(g, x0 + (x1 - x0) * 2 / n, ym, hm + .26, .56)


def wuestenlager():
    """Wüstenlager: breites Ziegenhaarzelt, rundes Zelt, Lagerfeuer mit Kessel, Wasserschläuche am Dreibein, Ziege."""
    g = Gruppe('lager')
    sandflaeche(g, 2.0, 1.55, 0, .12, 'sand2')
    beduinenzelt(g, -1.65, .45, -.05, 1.25, 1.48, 1.95, .80, ('zelt', 'zelt2'), 7)
    for i, (x, f) in enumerate(((-1.25, 'scharlach'), (-.65, 'blau'), (-.05, 'gelb'))):
        A.dazu(g, kugel((x, .45, .06), (.30, .40, .05), 18), F(f), True)
        S.kissen(g, x, .68, .06, ('purpur', 'scharlach', 'tuerkis')[i], 1.1, 0)
    dicht(g, [(-.60, -.02, 1.48), (-.60, -.04, 1.28)], [.012, .012], 'dunkel')
    B.lampe(g, -.60, -.06, 1.12, 1.05, 14)
    WF_z = WF.zelt('blau', 'creme')
    WF_z.setzen(1.30, .75, 0, 10, .80)
    WF_z.leer.parent = g.leer
    D.kessel(g, .62, -.55, .95)
    # Dreibein mit Wasserschläuchen
    tx, ty = 1.55, -.15
    for i in range(3):
        w = i * 2 * math.pi / 3 + .4
        dicht(g, [(tx + .40 * math.cos(w), ty + .32 * math.sin(w), 0), (tx, ty, 1.35)], [.04, .03], 'akazie2')
    for i, (dx, dz) in enumerate(((-.16, .78), (.17, .82))):
        dicht(g, [(tx, ty, 1.30), (tx + dx, ty - .05, dz + .38)], [.012, .012], 'seil')
        schlauch(g, tx + dx, ty - .06, dz, .85, 'leder' if i else 'leder2', .3 * dx)
    schlauch(g, 1.45, -.95, .22, .80, 'leder', -.4)
    ziege(g, -.70, -.85, .66, 200, 'ziege', None)
    # Feuerholz, Sitzstamm
    for i, (x, z) in enumerate(((-1.62, .10), (-1.42, .10), (-1.52, .27))):
        dicht(g, [(x, -1.0, z), (x, -.45, z)], [.09, .09], 'akazie2')
        A.dazu(g, kugel((x, -1.01, z), (.075, .02, .075), 14), F('creme'), True)
    dicht(g, [(.15, -1.22, .14), (1.05, -1.32, .14)], [.13, .13], 'akazie2')
    gras(g, [(-1.85, -.40), (1.90, .55), (.55, 1.05)], 4, .26)
    return g


def gesetzesfels():
    """Gesetzesfels: Felsmassiv mit Kreuz oben, davor auf einer Felsbank zwei steinerne Tafeln (nur Striche), Öllampen, Stufen, Busch."""
    g = Gruppe('fels')
    sandflaeche(g, 2.1, 1.45, 0, .12, 'sand2')
    for i, (x, y, z, r) in enumerate(((-1.22, .55, .62, (.70, .55, .72)), (1.22, .55, .60, (.70, .55, .70)), (-1.0, .62, 1.42, (.55, .45, .55)), (1.02, .62, 1.38, (.58, .46, .55)),
                                      (0, .78, 2.02, (.92, .50, .55)), (-.52, .70, 2.32, (.48, .40, .40)), (.50, .70, 2.28, (.52, .40, .42)), (0, .80, .95, (1.10, .45, 1.10)))):
        stein(g, (x, y, z), r, i + 61, ('fels', 'fels2', 'fels3')[i % 3], .55)
    block(g, [((0, .10, .30), (2.20, .95, .60), (0, 0, 0))], 'fels3', .18)
    for i in range(3):
        block(g, [((0, -.52 - .20 * i, .26 - .09 * i - .02), (.95 - .06 * i, .24, .52 - .18 * i), (0, 0, 0))], 'fels' if i % 2 else 'fels2', .06)
    for s in (-1, 1):
        t = tafel_teil(.70, 1.12, .15, 5)
        setze(g, t, (s * .40, .12, .59), 1.0, (math.radians(-4), math.radians(s * 5), math.radians(-s * 6)))
    B.kreuz(g, 0, .82, 2.52, .80)
    for x, y, z in ((-1.02, -.18, .62), (1.02, -.16, .62)):
        S.oellampe(g, x, y, z, 1.25, 11)
    stein(g, (1.58, -.75, .14), (.26, .22, .16), 71, 'fels2')
    S.oellampe(g, 1.55, -.78, .26, 1.1, 10)
    dornbusch_teil(g, -1.62, -.55, .85, 4)
    gras(g, [(-1.95, .15), (1.95, .10), (-.95, -1.10), (.95, -1.12), (1.85, -.35)], 6, .26)
    return g


def mannastand():
    """Manna-Stand: Theke mit Körben voller Manna, Grill mit Wachteln über Glut, purpur-weißes Sonnensegel, Lampen, Kreuz."""
    g = Gruppe('manna')
    sandflaeche(g, 2.15, 1.45, 0, .10, 'sand2')
    x0, x1, yv = -1.20, 1.00, -.45
    for k, m in enumerate(('akazie3', 'akazie', 'akazie2')):
        block(g, [((x0 + (x1 - x0) * (i + .5) / 7, yv, .42), ((x1 - x0) / 7 * .97, .14, .84), (0, 0, 0)) for i in range(7) if i % 3 == k], m)
    block(g, [(((x0 + x1) / 2, yv + .32, .42), (x1 - x0, .55, .80), (0, 0, 0))], 'akazie2')
    block(g, [(((x0 + x1) / 2, yv + .22, .90), (x1 - x0 + .2, .80, .12), (0, 0, 0))], 'akazie3', .03)
    block(g, [(((x0 + x1) / 2, yv - .09, .58), (x1 - x0 - .1, .05, .16), (0, 0, 0))], 'purpur', .02)
    for i in range(6):
        A.dazu(g, kugel((x0 + .2 + i * .36, yv - .11, .58), (.04, .02, .04), 10), F('gold'), True)
    for i, (x, s_, n) in enumerate(((-.78, .72, 7), (-.02, .80, 8), (.66, .66, 6))):
        k = S.korb(g, (x, yv + .22, .96), s_, (0, 0, .3 * i), r=.45, h=.34)
        mannahaufen(k, 0, 0, .32, .26, n, .78, i)
    for j in range(5):
        manna(g, (x1 - .10, yv - .02, .96 + .075 * j), .62, (0, 0, j * .7))
    # Regal hinten mit Mannastapeln und Honigkrügen
    block(g, [((x0 / 2 + x1 / 2, .55, .85), (x1 - x0 + .1, .30, 1.7), (0, 0, 0))], 'akazie2')
    block(g, [((x0 / 2 + x1 / 2, .40, .70 + .52 * k), (x1 - x0 + .1, .40, .08), (0, 0, 0)) for k in range(2)], 'akazie3', .02)
    for i in range(5):
        for j in range(3):
            manna(g, (-1.0 + .44 * i, .40, .75 + .07 * j), .55, (0, 0, i + j))
    for i, x in enumerate((-.85, -.35, .15, .62)):
        S.krug(g, x, .42, 1.26, .62, ('ton', 'tuerkis', 'ton2', 'ton')[i], ('creme', 'gold', 'ton', 'gold')[i])
    for s, x in ((-1, x0 - .12), (1, x1 + .12)):
        dicht(g, [(x, yv - .38, 0), (x, yv - .38, 2.05)], [.075, .065], 'akazie2')
        dicht(g, [(x, .78, 0), (x, .78, 2.40)], [.075, .065], 'akazie2')
    S.segel(g, x0 - .25, x1 + .25, .84, -.95, 2.42, 2.0, 7, ('purpur', 'leinen'), .26, .08, 'gold')
    block(g, [(((x0 + x1) / 2, .80, 2.58), (.17, .17, .38), (0, 0, 0))], 'dunkel')
    B.kreuz(g, (x0 + x1) / 2, .80, 2.66, .70)
    for s, x in ((-1, x0 - .12), (1, x1 + .12)):
        dicht(g, [(x, yv - .38, 1.62), (x + s * .30, yv - .40, 1.66)], [.03, .03], 'dunkel')
        B.lampe(g, x + s * .30, yv - .40, 1.30, .95, 14)
    # Grill rechts: Steinsockel, Glut, zwei Spieße mit Wachteln
    gx, gy = 1.62, -.30
    block(g, [((gx, gy, .30), (.70, .95, .60), (0, 0, 0))], 'fels2', .10)
    block(g, [((gx, gy, .62), (.62, .86, .06), (0, 0, 0))], 'nacht', .02)
    for i in range(9):
        A.dazu(g, B.klotz((gx + (i % 3 - 1) * .17, gy + (i // 3 - 1) * .24, .66), (.09, .08, .05), i + 90), leuchtend('#ff6a1a' if i % 2 else '#ffb03a', 1.3))
    l = licht('POINT', (gx, gy - .4, .9), (0, 0, 0), 14, '#ff9a30', .2)
    l.parent = g.leer
    for s in (-1, 1):
        dicht(g, [(gx + s * .32, gy - .40, .60), (gx + s * .32, gy - .40, .98)], [.03, .03], 'dunkel')
        dicht(g, [(gx + s * .32, gy + .40, .60), (gx + s * .32, gy + .40, .98)], [.03, .03], 'dunkel')
    for k, dy in enumerate((-.18, .18)):
        dicht(g, [(gx - .36, gy + dy, .95), (gx + .36, gy + dy, .95)], [.016, .016], 'silber')
        for j, dx in enumerate((-.16, .14)):
            wachtel(g, (gx + dx, gy + dy, .82), .62, math.pi / 2 * (1 if j else -1), True)
    S.krug(g, -1.70, -.65, 0, 1.25, 'ton', 'tuerkis')
    mannakorb = S.korb(g, (-1.72, -.05, 0), .70, (0, 0, .2), r=.45, h=.40)
    mannahaufen(mannakorb, 0, 0, .36, .32, 9, .52, 7)
    for i, (x, y, d) in enumerate(((.65, -1.0, .8), (1.0, -.95, -1.2))):
        wachtel(g, (x, y, 0), .55, d)
    return g


def feuerkreis():
    """Feuersäulen-Kreis: Sitzsteine im Kreis um eine Steinsäule mit Bronzeschale und hoher Flamme (die Feuersäule), Kreuz an der Säule."""
    g = Gruppe('feuerkreis')
    sandflaeche(g, 2.05, 1.50, 0, .15, 'sand2')
    kieselkranz(g, 1.92, 1.36, 0, .15, 40, 3, (-math.pi / 2, .30))
    for i in range(9):
        w = math.radians(-90 + 360 * (i + .5) / 9)
        x, y = 1.40 * math.cos(w), .15 + 1.0 * math.sin(w)
        if abs(math.sin(w) + 1) < .05:
            continue
        stein(g, (x, y, .14), (.36, .30, .17), i + 101, ('fels3', 'fels', 'fels2')[i % 3], .35)
        if i % 3 == 1:  # gefaltete Decke auf jedem dritten Stein
            d = math.atan2(math.sin(w), math.cos(w)) + math.pi / 2
            block(g, [((x, y, .30), (.40, .30, .05), (0, 0, d))], ('scharlach', 'blau', 'purpur')[i // 3], .02)
            block(g, [((x, y, .30), (.10, .31, .055), (0, 0, d))], 'gold', .01)
    # Säule
    A.dazu(g, drehkoerper([(.52, 0), (.50, .10), (.40, .18), (.40, .26)], p=(0, .15, 0)), F('fels2'), True)
    for k in range(4):
        A.dazu(g, drehkoerper([(.34, 0), (.36, .12), (.36, .26), (.34, .32)], p=(0, .15, .26 + .32 * k)), F('fels3' if k % 2 else 'fels'), True)
    A.dazu(g, drehkoerper([(.38, 0), (.48, .08), (.46, .14)], p=(0, .15, 1.54)), F('fels2'), True)
    A.dazu(g, drehkoerper([(.10, 0), (.36, .06), (.58, .22), (.64, .34)], p=(0, .15, 1.66)), glanz('bronze', .3), True)
    A.dazu(g, ring((0, .15, 2.0), .64, .06), F('gold'), True)
    for i in range(12):
        w = i * 2 * math.pi / 12
        A.dazu(g, kugel((.64 * math.cos(w), .15 + .64 * math.sin(w), 1.90), .05, 10), F('gold'), True)
    A.dazu(g, kugel((0, .15, 1.98), (.56, .56, .06), 24), leuchtend('#ff6a1a', 1.4), True)
    flamme_hoch(g, 0, .15, 1.98, 1.15, 60)
    block(g, [((0, -.22, .78), (.36, .06, .52), (0, 0, 0))], 'akazie2', .02)
    B.kreuz(g, 0, -.26, .58, .42)
    S.krug(g, .55, -.30, 0, 1.0, 'ton', 'tuerkis')
    S.krug(g, -.62, -.28, 0, .85, 'tuerkis', 'gold')
    return g


# ---------- Fahrzeug ----------
def rad(g, p, R=.48, speichen=8, felge='akazie2', speiche='akazie3', nabe='bronze', dick=.07, dreh=(0, 0, 0)):
    """Speichenrad, steht in der XZ-Ebene (Achse längs Y)."""
    w = Gruppe('rad')
    A.dazu(w, ring((0, 0, 0), R, dick, (math.pi / 2, 0, 0)), F(felge), True)
    A.dazu(w, ring((0, -dick * .6, 0), R * .90, dick * .35, (math.pi / 2, 0, 0)), F(nabe), True)
    for i in range(speichen):
        a = 2 * math.pi * (i + .5) / speichen
        dicht(w, [(0, 0, 0), (R * .95 * math.cos(a), 0, R * .95 * math.sin(a))], [dick * .55, dick * .42], speiche)
    A.dazu(w, kugel((0, 0, 0), (R * .20, R * .32, R * .20), 20), F(nabe), True)
    A.dazu(w, kugel((0, -R * .32, 0), (R * .08, R * .05, R * .08), 12), F('dunkel'), True)
    return setze(g, w, p, 1.0, dreh)


def teigtrog(g, x, y, z, s=1.0, dreh=0.0, tuch='scharlach'):
    """Länglicher Teigtrog aus Holz, darin ein praller Teigberg, halb mit einem Tuch zugedeckt (2. Mose 12,34)."""
    t = Gruppe('trog')
    A.dazu(t, drehkoerper([(.30, 0), (.40, .14), (.44, .26)], stauch=(1.55, .80)), F('akazie3'), True)
    A.dazu(t, ring((0, 0, .26), .44, .035, stauch=(1.55, .80, 1)), F('akazie2'), True)
    A.dazu(t, kugel((0, 0, .26), (.62, .32, .16), 28), F('teig'), True)
    A.dazu(t, flaeche(lambda u, v: Vector((-.70 + .80 * u, (v - .5) * .78, .26 + .17 * math.sin(math.pi * v) ** .8 * (1 - .4 * u) + .015)), 10, 10, .025), F(tuch), True)
    for q in (-1, 1):
        A.dazu(t, kugel((q * .70, 0, .22), (.08, .10, .05), 12), F('akazie2'), True)
    setze(g, t, (x, y, z), s, (0, 0, dreh))


def karren():
    """Handkarren beim Auszug: zwei große Räder, Bündel, Teigtröge, Wasserschlauch; ein Mann zieht an der Deichsel (fährt nach +X)."""
    g = Gruppe('karren')
    zb = .58
    block(g, [((-.20, 0, zb), (1.50, .86, .10), (0, 0, 0))], 'akazie3', .03)
    for y in (-.44, .44):
        block(g, [((-.20, y, zb + .16), (1.50, .07, .26), (0, 0, 0))], 'akazie', .02)
        for x in (-.90, -.20, .50):
            block(g, [((x, y, zb + .12), (.09, .09, .40), (0, 0, 0))], 'akazie2', .02)
    for x in (-.94, .54):
        block(g, [((x, 0, zb + .16), (.07, .86, .26), (0, 0, 0))], 'akazie', .02)
    for q in (-1, 1):  # Räder und Achse
        rad(g, (-.25, q * .56, .48), .48, 8)
    dicht(g, [(-.25, -.62, .48), (-.25, .62, .48)], [.05, .05], 'akazie2')
    for q in (-1, 1):  # Deichsel
        dicht(g, [(.50, q * .34, zb), (1.10, q * .39, .72), (1.65, q * .41, .80)], [.05, .045, .04], 'akazie2')
    dicht(g, [(1.60, -.42, .80), (1.60, .42, .80)], [.03, .03], 'akazie2')
    # Ladung
    teigtrog(g, -.55, -.10, zb + .05, .72, .10, 'scharlach')
    teigtrog(g, .05, .14, zb + .05, .62, -.15, 'blau')
    buendel(g, -.62, .22, zb + .05, .78, 'purpur')
    buendel(g, .30, -.20, zb + .05, .70, 'tuerkis')
    buendel(g, -.20, .05, zb + .32, .66, 'gelb')
    schlauch(g, .40, .22, zb + .30, .62, 'leder', .4)
    A.dazu(g, rohr([(-.95, -.36, zb + .38), (-.95, .36, zb + .38)], [.14, .14], 10), F('leinen'), True)  # Rolle Decke
    for y in (-.18, .18):
        A.dazu(g, ring((-.95, y, zb + .38), .145, .02, (0, math.pi / 2, 0)), F('scharlach'), True)
    # der Mann an der Deichsel (schaut nach +X)
    arme = {q: ((q * .40, -.02, .80), (q * .41, -.14, .72)) for q in (-1, 1)}
    o = person('gruen', 'braun', 'mittel', arme, .20, bart=True, lang=True, tuch='creme')
    o.setzen(1.04, 0, 0, 90)
    o.leer.rotation_euler = (math.radians(8), 0, math.radians(90))  # lehnt sich ins Ziehen
    o.leer.parent = g.leer
    return g


# ---------- Deko ----------
def fackel_deko():
    g = Gruppe('fackel')
    pfahl_fackel(g, 0, 0, 1.62, 1.25, 16)
    for i, (x, y, r) in enumerate(((-.19, -.08, .17), (.17, -.07, .14), (0, .14, .14))):
        stein(g, (x, y, r * .5), (r * 1.1, r, r * .8), i + 5, 'fels3')
    gras(g, [(-.34, .06), (.32, .08)], 7, .22)
    return g


def zelt_deko():
    g = Gruppe('zelt')
    D.kleines_zelt(g, 0, .20, .98, 1.6, 1.62, 'purpur', 'leinen', licht_an=True)
    D.fahne(g, 0, 1.0, 1.62, .70, 'scharlach', .55, .28, 2, wimpel=True, rand=None)
    buendel(g, .95, -.62, 0, .62, 'blau')
    S.krug(g, -1.05, -.55, 0, 1.0, 'ton', 'tuerkis')
    return g


def zelt2_deko():
    g = Gruppe('zelt2')
    z = WF.zelt('blau', 'creme')
    setze(g, z, (0, .15, 0), 1.0)
    A.dazu(g, kugel((0, -.95, .03), (.55, .30, .04), 20), F('scharlach'), True)
    for i in range(5):
        A.dazu(g, kugel((-.42 + .21 * i, -1.22, .03), (.04, .06, .02), 8), F('gold'), True)
    schlauch(g, 1.0, -.45, .26, .85, 'leder', -.3)
    buendel(g, -1.0, -.45, 0, .60, 'gelb')
    return g


def palme_deko():
    """Zwei Dattelpalmen der Oase (Babel-Palme), Gras und Steine am Fuß."""
    g = Gruppe('palmen')
    p1 = BB.dattelpalme(2)
    setze(g, p1, (-.25, .10, 0), 1.05)
    p2 = BB.dattelpalme(5)
    setze(g, p2, (.55, -.12, 0), .72, (0, math.radians(-10), 0))
    gras(g, [(-.55, -.25), (.05, -.40), (.85, -.45), (-.20, .35)], 8, .30)
    for i, (x, y, r) in enumerate(((.20, -.45, .14), (-.62, .05, .16))):
        stein(g, (x, y, r * .5), (r * 1.2, r, r * .8), i + 15, 'fels3')
    return g


def duene_deko():
    """Flache Dünen mit Windrippeln, Felsbrocken und einem trockenen Busch."""
    g = Gruppe('duene')
    for i, (x, y, rx, ry, h) in enumerate(((-.55, .20, 1.30, .80, .62), (.75, .32, 1.05, .70, .44), (.10, -.38, .95, .50, .24))):
        A.dazu(g, kugel((x, y, 0), (rx, ry, h), 48), F('duene' if i != 1 else 'sand'), True)
        for k in range(4):  # Rippeln
            t = (k + 1) / 5
            pts = []
            for j in range(9):
                a = math.pi * (.15 + .7 * j / 8)
                xx, yy = x + rx * t * math.cos(a) * 1.02, y - ry * t * math.sin(a) * .9
                zz = h * math.sqrt(max(0, 1 - (xx - x) ** 2 / rx ** 2 - (yy - y) ** 2 / ry ** 2))
                pts.append((xx, yy, zz + .012))
            dicht(g, pts, [.012] * 9, 'leinen' if k % 2 else 'sand2')
    for i, (x, y, r) in enumerate(((1.45, -.30, .28), (1.20, -.52, .16), (-1.55, -.35, .22))):
        stein(g, (x, y, r * .45), (r * 1.2, r, r * .85), i + 31, ('fels', 'fels3', 'fels2')[i])
    dornbusch_teil(g, -1.15, -.48, .55, 2)
    gras(g, [(.75, -.55), (-.35, -.75)], 3, .22)
    return g


def wasserwand_deko():
    g = Gruppe('wasserwand')
    sandflaeche(g, 1.75, .70, 0, -.25, 'sand2', .03)
    wasserwand(g, -1.45, 1.45, 0, 2.15, .60, 5, 4, rund=.30)
    for i, (x, y) in enumerate(((-.85, -.55), (.65, -.62), (0, -.78))):  # Muscheln am feuchten Sand
        A.dazu(g, kugel((x, y, .04), (.07, .055, .03), 12, (0, 0, i)), F(('leinen', 'scharlach', 'gold')[i]), True)
    return g


def krug_deko():
    g = Gruppe('kruege')
    S.krug(g, -.30, .15, 0, 1.70, 'ton', 'tuerkis')
    S.krug(g, .30, .25, 0, 1.30, 'ton2', 'ton')
    schlauch(g, .55, -.30, .27, 1.0, 'leder', -.4)
    schlauch(g, -.45, -.40, .24, .90, 'leder2', .5)
    return g


def ziegen_deko(n=3):
    g = Gruppe('ziegen')
    if n == 1:
        ziege(g, 0, 0, 1.0, 210, 'ziege2', None)
        return g
    ziege(g, -.55, .20, .95, 205, 'ziege', None)
    ziege(g, .55, .35, .90, -25, 'ziege2', None)
    ziege(g, .10, -.45, .62, 190, 'ziege3', None)
    gras(g, [(-.95, -.40), (.95, -.30)], 9, .24)
    return g


def wachteln_deko():
    g = Gruppe('wachteln')
    for i, (x, y, d, s_) in enumerate(((-.50, .10, .5, 1.0), (.40, .20, 2.7, .92), (.0, -.35, 1.2, .85), (-.95, -.30, .2, .70))):
        wachtel(g, (x, y, 0), s_, d)
    for i in range(7):  # Mannakrümel im Sand
        manna(g, (-.70 + .25 * i, -.75 + .1 * (i % 2), 0), .22, (0, 0, i))
    gras(g, [(.95, -.35), (-1.25, .15)], 2, .22)
    return g


def wagenrad_deko():
    """Rad eines Streitwagens steckt schief im Sand (2. Mose 14,25 – „Rad ab“), daneben ein Stück Deichsel."""
    g = Gruppe('wagenrad')
    A.dazu(g, kugel((0, .05, -.05), (1.05, .70, .30), 40), F('duene'), True)
    rad(g, (0, .05, .52), .72, 6, 'scharlach', 'akazie3', 'gold', .09, (math.radians(10), math.radians(28), math.radians(-24)))
    dicht(g, [(.35, -.15, .18), (.95, -.42, .10), (1.25, -.50, .16)], [.06, .055, .05], 'akazie2')
    for k in range(3):  # Splitter am Bruch
        dicht(g, [(1.25, -.50, .16), (1.35 + .03 * k, -.52 - .04 * k, .22 + .04 * (k - 1))], [.03, .006], 'akazie3')
    for i, (x, y) in enumerate(((-.70, -.35), (.55, -.55), (-.30, -.58))):
        A.dazu(g, kugel((x, y, .02), (.16, .11, .07), 14), F('sand'), True)
    gras(g, [(-.95, .10), (.95, .25)], 3, .22)
    return g


def mose_deko():
    g = Gruppe('mose')
    setze(g, mose('stab_hoch'), (0, 0, 0), 1.0, (0, 0, math.radians(12)))
    return g


def mirjam_deko():
    g = Gruppe('mirjam')
    setze(g, mirjam(), (0, 0, 0), 1.0, (0, 0, math.radians(-12)))
    return g


# ---------- UI, Truhe ----------
def manna_symbol(n=3):
    """Währung: drei Mannawaffeln, eine hinten, zwei vorn, leicht glänzend."""
    g = Gruppe('manna3')
    if n == 1:
        manna(g, (0, 0, 0), 1.0, (math.radians(30), 0, 0))
        return g
    manna(g, (0, .16, .22), 1.0, (math.radians(62), 0, 0))
    manna(g, (-.25, -.05, .10), .92, (math.radians(48), math.radians(-16), math.radians(14)))
    manna(g, (.25, -.10, .06), .92, (math.radians(44), math.radians(14), math.radians(-16)))
    return g


def buendel_symbol():
    """Kleiner Vorratssack: bauchig, oben mit rotem Band zugebunden, Rüschen, ein türkiser Flicken."""
    g = Gruppe('kiste')
    A.dazu(g, drehkoerper([(.30, 0), (.42, .10), (.47, .30), (.43, .52), (.30, .66), (.17, .74), (.14, .78)], stauch=(1, .9)), F('sack'), True)
    A.dazu(g, ring((0, 0, .76), .15, .04, stauch=(1, .9, 1)), F('scharlach'), True)
    for i in range(8):
        w = 2 * math.pi * i / 8
        A.dazu(g, kugel((.10 * math.cos(w), .09 * math.sin(w), .88), (.07, .045, .11), 12, (0, .5 * math.cos(w), w)), F('sack'), True)
    for q in (-1, 1):  # Schleife
        dicht(g, [(.0, -.15, .76), (q * .10, -.20, .70), (q * .14, -.21, .58)], [.03, .028, .02], 'scharlach')
        A.dazu(g, kugel((q * .09, -.16, .80), (.08, .04, .05), 12, (0, q * .5, 0)), F('scharlach'), True)
    vorn = lambda x, d=0: -math.sqrt(max(0, .465 ** 2 - x * x)) * .9 - d
    A.dazu(g, flaeche(lambda u, v: Vector((-.24 + .28 * u, vorn(-.24 + .28 * u, .012), .15 + .24 * v)), 6, 6, .02), F('tuerkis'), True)
    for k in range(6):  # Stiche am Flicken
        x = -.25 + .30 * (k % 3) / 2
        A.dazu(g, kugel((x, vorn(x, .03), .14 + .26 * (k // 3)), (.022, .01, .007), 8), F('leinen'), True)
    return g


def mannakrug():
    """Goldener Mannakrug: bauchiger Goldkrug mit zwei Henkeln, oben quillt Manna heraus."""
    g = Gruppe('mannakrug')
    gold = B.farbe('#b87a10', '#ffd040', '#fff6c0', .35, .25)
    A.dazu(g, drehkoerper([(.30, 0), (.38, .06), (.50, .30), (.48, .55), (.30, .78), (.24, .86), (.32, .96)]), gold, True)
    A.dazu(g, ring((0, 0, .96), .32, .045), F('gold'), True)
    for z in (.20, .62):
        A.dazu(g, ring((0, 0, z), .50 if z < .5 else .43, .03), F('tuerkis'), True)
    for i in range(10):
        w = i * 2 * math.pi / 10
        A.dazu(g, kugel((.505 * math.cos(w), .505 * math.sin(w), .42), (.04, .04, .04), 10), F('scharlach' if i % 2 else 'tuerkis'), True)
    for q in (-1, 1):
        dicht(g, [(q * .30, 0, .80), (q * .58, 0, .78), (q * .58, 0, .52), (q * .46, 0, .42)], [.05, .05, .05, .05], gold)
    A.dazu(g, kugel((0, 0, .95), (.28, .28, .06), 20), F('manna'), True)
    for i, (x, y, z, rx) in enumerate(((0, 0, 1.0, 50), (-.14, -.08, .98, 35), (.15, -.06, .98, 40), (0, .10, 1.04, 20), (-.05, -.12, 1.10, 55))):
        manna(g, (x, y, z), .55, (math.radians(rx), math.radians(10 * i - 20), i))
    A.dazu(g, kugel((-.22, -.40, .48), (.06, .02, .12), 10), A.mat('#ffffff', .2, leucht=.6), True)
    return g


def tafel_symbol():
    g = Gruppe('tafel')
    setze(g, tafel_teil(.80, 1.10, .17, 5), (0, 0, 0), 1.0, (math.radians(-6), 0, math.radians(8)))
    return g


def truhe(auf=False):
    """Reisekiste aus Akazienholz mit Bronzebeschlägen und Seilgriffen (keine Lade, kein Gold außen); offen voller Gold und Silber."""
    g = Gruppe('truhe')
    b, t, h = 1.70, 1.0, .78
    for i, m in enumerate(('akazie', 'akazie3', 'akazie')):  # drei dicke Bretter vorn
        block(g, [((0, -t / 2 + .02, .06 + h * (i + .5) / 3), (b - .04, .06, h / 3 * .94), (0, 0, 0))], m, .03)
    block(g, [((0, .04, h / 2 + .04), (b - .06, t - .06, h), (0, 0, 0))], 'akazie2', .04)
    for q in (-1, 1):
        block(g, [((q * (b / 2 - .02), 0, h / 2 + .04), (.06, t - .04, h - .02), (0, 0, 0))], 'akazie', .03)
    for x in (-b / 2 + .06, b / 2 - .06):  # Bronzeecken
        for y in (-t / 2 + .04, t / 2 - .04):
            block(g, [((x, y, h / 2 + .04), (.16, .16, h + .04), (0, 0, 0))], glanz('bronze', .3), .03)
    for x in (-.45, .45):  # Bronzebänder
        block(g, [((x, -t / 2 - .01, h / 2 + .04), (.14, .05, h), (0, 0, 0))], glanz('bronze', .3), .02)
        for z in (.18, .42, .66):
            A.dazu(g, kugel((x, -t / 2 - .045, z), (.035, .02, .035), 10), F('bronze2'), True)
    block(g, [((0, .02, .03), (b + .04, t + .04, .08), (0, 0, 0))], glanz('bronze', .3), .03)  # Sockelleiste rundum
    for x in (-.70, .70):
        for y in (-.36, .36):
            block(g, [((x, y, -.01), (.16, .16, .10), (0, 0, 0))], 'akazie2', .03)
    for q in (-1, 1):  # Seilgriffe
        A.dazu(g, ring((q * (b / 2 + .05), 0, .52), .17, .04, (0, math.pi / 2, 0), (1, 1, .8)), F('seil'), True)
        for y in (-.14, .14):
            A.dazu(g, kugel((q * (b / 2 + .02), y, .58), .05, 10), F('bronze'), True)
    block(g, [((0, -t / 2 - .04, h - .02), (.30, .05, .30), (0, 0, 0))], glanz('bronze', .3), .03)
    A.dazu(g, kugel((0, -t / 2 - .07, h - .04), (.045, .02, .065), 12), F('nacht'), True)

    def deckel(lg, p, w):
        d = Gruppe('deckel')
        prof = lambda u: .30 * math.sin(math.pi * u) ** .7  # gewölbt
        for i in range(5):
            A.dazu(d, flaeche(lambda u, v, i=i: Vector((-b / 2 + b * (i + u) / 5, -t / 2 + t * v, .04 + prof(v) + .0)), 6, 12, .08), F('akazie3' if i % 2 else 'akazie'), True)
        for x in (-b / 2 + .04, b / 2 - .04):
            A.dazu(d, A.platte([(-t / 2 + t * k / 12, .04 + prof(k / 12)) for k in range(13)] + [(t / 2, 0), (-t / 2, 0)], 0, .06, .02), F('akazie2'), True)
            d.teile[-1].data.transform(Matrix.Rotation(math.pi / 2, 4, 'Z'))
            d.teile[-1].location = (x + .03, 0, 0)
        for x in (-.45, .45, -b / 2 + .08, b / 2 - .08):
            dicht(d, [(x, -t / 2 + t * k / 12 - (.03 if k == 0 else 0), .08 + prof(k / 12)) for k in range(13)], [.06] * 13, glanz('bronze', .3))
        block(d, [((0, -t / 2 - .02, .04), (b + .04, .08, .10), (0, 0, 0))], glanz('bronze', .3), .03)
        block(d, [((0, -t / 2 - .06, -.02), (.22, .05, .20), (0, 0, 0))], glanz('bronze', .3), .03)
        return setze(lg, d, p, 1.0, (w, 0, 0))
    if not auf:
        deckel(g, (0, 0, h + .04), 0)
    else:
        deckel(g, (0, t / 2 + .02, h + .04), math.radians(-108))
        A.dazu(g, kugel((0, .02, h - .04), (.76, .44, .26), 32), A.mat('#ffc83a', .3, leucht=.45), True)  # Goldberg
        q = random.Random(5)
        for i in range(60):  # Münzen liegen auf dem Berg, leicht schräg
            x, y = q.uniform(-.68, .68), q.uniform(-.38, .38)
            e = 1 - (x / .76) ** 2 - ((y - .02) / .44) ** 2
            if e < .05:
                continue
            z = h - .04 + .26 * math.sqrt(e) + .005
            ob = A.dazu(g, drehkoerper([(.085, 0), (.085, .025)], seg=20), glanz('manna2', .2) if i % 4 == 0 else F('gold'), True)
            ob.location, ob.rotation_euler = (x, y, z), (-1.1 * y + q.uniform(-.25, .25), 1.1 * x + q.uniform(-.25, .25), 0)
        silber = B.farbe('#8a92aa', '#eef2fa', '#ffffff', .6, .2)
        A.dazu(g, drehkoerper([(.14, 0), (.13, .03), (.04, .06), (.035, .18), (.12, .24), (.16, .34), (.165, .40)], p=(-.40, .02, h + .14)), silber, True)  # Silberkelch
        ob = A.dazu(g, drehkoerper([(.10, 0), (.24, .05), (.30, .14), (.29, .16)]), silber, True)                   # Silberschale
        ob.location, ob.rotation_euler = (.38, .10, h + .18), (math.radians(-28), 0, 0)
        A.dazu(g, drehkoerper([(.12, 0), (.20, .10), (.17, .30), (.08, .40), (.11, .48)], p=(.05, .22, h + .14)), F('gold'), True)    # Goldkanne
        A.dazu(g, ring((.20, .22, h + .44), .07, .02, (math.pi / 2, 0, 0)), F('gold'), True)
        berg = lambda x, y: h - .04 + .26 * math.sqrt(max(0, 1 - (x / .76) ** 2 - ((y - .02) / .44) ** 2))
        for i, (x, y) in enumerate(((-.12, -.20), (.24, -.18), (-.52, -.12))):  # Armreifen, schräg im Gold
            A.dazu(g, ring((x, y, berg(x, y) + .05), .10, .025, (math.radians(55 + 15 * i), 0, i)), F('gold') if i % 2 else silber, True)
        for i, (x, y, c) in enumerate(((-.28, -.26, '#e8203a'), (.06, -.28, '#2a8cff'), (.48, -.22, '#2ad07a'), (-.60, -.02, '#c040ff'))):  # Edelsteine
            A.dazu(g, kugel((x, y, berg(x, y) + .03), (.065, .055, .05), 14), A.mat(c, .15, leucht=.5), True)
        licht('POINT', (0, -.7, 1.7), (0, 0, 0), 18, '#ffc040', .3)
    return g


# ---------- Minispiel „Teil das Meer!“ ----------
def welle():
    """Wasserberg, der nach rechts ausbricht: Körper als dicke Profilplatte, Röhre innen dunkler, Schaumkrone, Gischt."""
    g = Gruppe('welle')
    prof = [(-1.35, 0), (-1.10, .22), (-.80, .60), (-.48, 1.05), (-.15, 1.42), (.18, 1.64), (.50, 1.62), (.78, 1.45), (.96, 1.20), (1.0, .98), (.90, .84),
            (.74, .86), (.60, .98), (.46, 1.0), (.36, .86), (.34, .62), (.46, .36), (.74, .16), (1.10, .04), (1.30, 0)]
    A.dazu(g, A.platte(prof, -.40, .80, .10), wasser_mat('#0b3a7c', '#5aeef0', .42), True)
    # Röhre: dunkleres Inneres der Krümmung
    A.dazu(g, kugel((.56, -.42, .86), (.20, .04, .26), 24, (0, math.radians(-25), 0)), wasser_mat('#062a5e', '#1a70a8', .30), True)
    # helle Strömungslinien entlang der Form
    for k, (a, e) in enumerate(((.10, .55), (.18, .50), (.26, .45))):
        pts = []
        for i in range(9):
            t = a + (e - a) * i / 8
            j = t * (len(prof) - 1)
            p0, p1 = prof[int(j)], prof[min(len(prof) - 1, int(j) + 1)]
            x, z = p0[0] + (p1[0] - p0[0]) * (j % 1), p0[1] + (p1[1] - p0[1]) * (j % 1)
            pts.append((x * (.86 - .14 * k), -.42, z * (.86 - .14 * k)))
        dicht(g, pts, [.012] + [.03] * 7 + [.012], A.mat('#c8fffb', .3, leucht=.5))
    # Schaumkrone und Lippe
    krone = [(-.40, 1.20), (-.15, 1.46), (.18, 1.68), (.50, 1.66), (.80, 1.48), (.99, 1.22), (1.04, .98), (.94, .82), (.80, .82)]
    sch = A.mat(SCHAUM, .35, leucht=.25)
    A.dazu(g, rohr([(x, -.40, z) for x, z in krone], [.05, .09, .12, .13, .12, .11, .10, .08, .05], 8), sch, True)
    A.dazu(g, rohr([(x, .30, z - .02) for x, z in krone[:7]], [.04, .07, .09, .10, .09, .08, .07], 8), sch, True)
    q = random.Random(7)
    for i in range(26):  # Gischt fliegt nach rechts oben
        a = q.uniform(0, 1)
        x, z = .30 + .95 * a + q.uniform(-.1, .1), 1.40 + .55 * math.sin(math.pi * a) + q.uniform(-.1, .2)
        r = q.uniform(.03, .08) * (1.3 - a * .6)
        A.dazu(g, kugel((x, q.uniform(-.45, .35), z), (r, r, r), 12), sch, True)
    for i in range(14):  # Schaum am Fuß rechts
        x = .55 + .85 * i / 13
        r = q.uniform(.06, .12)
        A.dazu(g, kugel((x, q.uniform(-.45, .3), .04 + q.uniform(0, .08)), (r * 1.4, r, r * .8), 12), sch, True)
    return g


def leute_gruppe(liste):
    """liste: (Figur, x, y, Drehung)."""
    g = Gruppe('leute')
    for o, x, y, d in liste:
        sc = o.leer.scale[0]
        o.setzen(x, y, 0, d, sc)
        o.leer.parent = g.leer
    return g


def meer_leute():
    return leute_gruppe([(wanderer(3), 0, -.05, 176), (wanderer(1), -.82, .55, 184), (wanderer(0), .80, .45, 172)])


def meer_mose():
    g = Gruppe('mose')
    setze(g, mose('stab_hoch'), (0, 0, 0), 1.0, (0, 0, math.radians(172)))
    return g


def meer_fisch():
    g = Gruppe('fisch')
    setze(g, fisch_teil(*FISCHE[0], staunen=True), (0, 0, 0), 1.0, (0, math.radians(-6), 0))
    return g


def quest_meer():
    """Quest-Bild: zwei Wasserwände, dazwischen der trockene Weg."""
    g = Gruppe('qmeer')
    block(g, [((0, .3, -.02), (1.3, 3.4, .06), (0, 0, 0))], 'sand', .02)
    for s in (-1, 1):
        w = Gruppe('wand')
        wasserwand(w, -1.6, 1.8, 0, 1.45, 1.5, 3, 3 + s, rund=0, fischgross=.32, dichte=.6, deckel=wasser_mat('#123c8c', '#2a78d0', .30))
        setze(g, w, (s * .62, .3, 0), 1.0, (0, 0, math.radians(90 * -s)))
    for i, (x, y) in enumerate(((-.15, -.9), (.18, -.4), (-.10, .2))):
        A.dazu(g, kugel((x, y, .02), (.07, .05, .03), 10, (0, 0, i)), F(('leinen', 'scharlach', 'gold')[i]), True)
    for k, y in enumerate((-.6, .6, 1.6)):  # warmer Schein der Feuersäule auf dem Weg
        l = licht('POINT', (0, y, .9), (0, 0, 0), 25, '#ffb060', .3)
        l.parent = g.leer
    return g


# ---------- Minispiel „Folge der Wolke“ ----------
def wolke_leute():
    return leute_gruppe([(mose('voran'), 0, .95, 180), (wanderer(1), -.75, .05, 186), (wanderer(3), .70, .10, 174), (wanderer(2), -.18, -.55, 182), (wanderer(0), .55, -.75, 178)])


def wolkensaeule(hoch=4.0, saat=1):
    """Wolkensäule: dicke Wolkenballen, die sich nach oben schrauben, weiß mit goldenem Leuchten im Inneren."""
    g = Gruppe('wolke')
    q = random.Random(saat)
    weiss, gold = B.farbe('#b8b0cc', '#fffaf0', '#ffffff'), B.farbe('#d6a456', '#fff0c4', '#ffffff')
    n = int(hoch * 6)
    for i in range(n):
        t = i / (n - 1)
        z = .25 + hoch * t
        rad = .55 + .25 * math.sin(math.pi * t * 1.0) ** 2 + (.45 if t > .86 else 0) * (t - .86) / .14 + (.30 * (1 - t / .12) if t < .12 else 0)
        w = i * 2.2
        for k in range(2):
            a = w + k * math.pi
            r = q.uniform(.38, .55) * (1 + .5 * (t > .86))
            A.dazu(g, kugel((rad * .55 * math.cos(a), rad * .45 * math.sin(a), z + q.uniform(-.1, .1)), (r, r * .9, r * .85), 24), weiss if (i + k) % 3 else gold, True)
    A.dazu(g, kugel((0, 0, hoch * .55), (.45, .45, hoch * .45), 24), leuchtend('#ffd77a', .9), True)
    for i in range(4):
        l = licht('POINT', (0, -.9, .6 + hoch * i / 3.4), (0, 0, 0), 40, '#ffcc66', .5)
        l.parent = g.leer
    return g


def quest_wolke():
    return wolkensaeule(2.2, 3)


def fels_rund(g, p, r, saat, m='fels'):
    """Runder, dicker Comic-Felsbrocken (weich, nicht kantig)."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=p)
    ob = bpy.context.object
    for v in ob.data.vertices:
        v.co *= 1 + .16 * noise.noise(v.co * 1.1 + Vector((saat * 3.1, 0, 0))) + .04 * noise.noise(v.co * 3.5 + Vector((0, saat, 0)))
        v.co = Vector((v.co.x * r[0], v.co.y * r[1], max(v.co.z, -.35) * r[2]))
    return A.dazu(g, ob, F(m), True)


def wolke_fels():
    g = Gruppe('fels')
    fels_rund(g, (0, 0, .40), (.62, .50, .52), 81, 'fels')
    fels_rund(g, (.58, -.18, .20), (.32, .28, .28), 82, 'fels3')
    fels_rund(g, (-.52, -.22, .14), (.25, .22, .20), 83, 'fels2')
    for i, (x, y, r) in enumerate(((.20, -.62, .07), (-.25, -.55, .05), (.85, -.35, .06))):
        fels_rund(g, (x, y, r * .5), (r * 1.3, r, r), 90 + i, 'fels3')
    gras(g, [(.30, -.50), (-.75, -.10)], 6, .22)
    return g


def wolke_dorn():
    g = Gruppe('dorn')
    dornbusch_teil(g, 0, 0, 1.2, 11)
    return g


def schlange():
    """Zusammengerollte Wüstenschlange, Kopf hoch, Zunge raus – grün mit gelbem Bauchband, eher komisch als gruselig."""
    g = Gruppe('schlange')
    pts, rr = [], []
    n = 60
    for i in range(n):
        t = i / (n - 1)
        a = t * 2.6 * 2 * math.pi
        r = .62 * (1 - t * .78)
        pts.append((r * math.cos(a), r * math.sin(a) * .9, .10 + .16 * t + (.0 if t < .9 else (t - .9) * 4.5)))
        rr.append(.035 + .095 * math.sin(math.pi * min(1, t * 1.15)) ** .5)
    pts += [(-.02, -.06, .75), (.06, -.14, .92)]
    rr += [.085, .08]
    A.dazu(g, rohr(pts, rr, 10), F('schlange'), True)
    for i in range(0, n - 6, 3):  # gelbe Rautenflecken
        p = Vector(pts[i])
        A.dazu(g, kugel(tuple(p + Vector((0, 0, rr[i] * .85))), (rr[i] * .55, rr[i] * .55, rr[i] * .25), 12), F('schlange2'), True)
    K = Vector((.10, -.20, .98))
    A.dazu(g, kugel(tuple(K), (.15, .17, .11), 24, (0, 0, .4)), F('schlange'), True)
    for q in (-1, 1):
        A.dazu(g, kugel(tuple(K + Vector((q * .08, -.06, .07))), (.055, .05, .055), 14), F('elfenbein'), True)
        A.dazu(g, kugel(tuple(K + Vector((q * .085, -.10, .075))), (.026, .015, .034), 10), S.auge_mat(), True)
    dicht(g, [K + Vector((0, -.16, -.03)), K + Vector((.0, -.30, -.04)), K + Vector((-.03, -.36, -.02))], [.012, .01, .006], 'scharlach')
    dicht(g, [K + Vector((0, -.30, -.04)), K + Vector((.04, -.36, -.06))], [.01, .006], 'scharlach')
    return g


def wachtel_bild():
    g = Gruppe('wachtel')
    wachtel(g, (0, 0, 0), 1.0, 0)
    return g


# ---------- Banner ----------
def banner_szene():
    """Das geteilte Meer in Zentralperspektive: links und rechts hohe Wasserwände mit Fischen, dazwischen der nasse Meeresboden,
    die Israeliten ziehen hindurch, vorn Mose mit erhobenem Stab (von hinten), hinten die Feuersäule. Himmel malt banner.py."""
    g = Gruppe('banner')
    block(g, [((0, 20, -.03), (6.0, 50, .06), (0, 0, 0))], 'sand2', .02)
    q = random.Random(3)
    for i in range(16):  # Pfützen und Muscheln
        x, y = q.uniform(-1.7, 1.7), q.uniform(1, 26)
        A.dazu(g, kugel((x, y, .0), (q.uniform(.25, .55), q.uniform(.18, .35), .012), 20), wasser_mat('#1a6aa0', '#5ae8ec', .35), True)
    for i in range(20):
        x, y = q.uniform(-1.8, 1.8), q.uniform(.5, 14)
        A.dazu(g, kugel((x, y, .02), (.08, .06, .03), 10, (0, 0, i)), F(('leinen', 'scharlach', 'gold', 'tuerkis')[i % 4]), True)
    for s in (-1, 1):
        w = Gruppe('wand')
        wasserwand(w, *((-3, 42) if s < 0 else (-42, 3)), 0, 6.6, 2.0, 14, 11 + s, rund=.0, fischgross=1.05, nu=90, dichte=.22, schief=.55 * s, leucht=.36, linien=1.6, haut=('#40b8e0', .16, .12))  # nach der Drehung laufen beide nach +Y
        setze(g, w, (s * 2.3, 0, 0), 1.0, (0, 0, math.radians(90 * -s)))
    # Leute ziehen durch (von hinten)
    leute = [(wanderer(3), -.95, 5.6, 178), (wanderer(1), .90, 6.4, 184), (wanderer(0), -.15, 8.6, 176), (wanderer(2), 1.05, 9.8, 182), (wanderer(1), -1.10, 11.4, 180),
             (wanderer(3), .45, 13.2, 176), (wanderer(0), -.60, 15.6, 182), (wanderer(1), .90, 17.8, 178), (wanderer(3), -.25, 20.4, 180), (wanderer(0), .60, 23.0, 184),
             (wanderer(2), -.80, 25.0, 180), (wanderer(3), .20, 27.5, 178)]
    for o, x, y, d in leute:
        sc = o.leer.scale[0]
        o.setzen(x, y, 0, d, sc)
        o.leer.parent = g.leer
    m = mose('stab_hoch')
    m.setzen(0, 2.2, 0, 180, 1.0)
    m.leer.parent = g.leer
    # Feuersäule am Ende des Weges
    feuersaeule(g, 0, 36, 1.5, 12.0, 100)
    return g


def banner_rendern(ziel, proben):
    A.anfang(1440, 720, proben)
    nachthimmel()
    banner_szene()
    licht('AREA', (-6, -8, 14), (0, 10, 0), 1400, '#d2dcff', 10)   # Mond
    licht('AREA', (6, -6, 6), (0, 10, 2), 450, '#8a84ff', 12)       # violettes Fülllicht
    A.kamera((0, -3.6, 1.9), (0, 20, 3.2), 30)
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = 1440, 720
    if os.environ.get('SKALA'):
        s.render.resolution_percentage = int(os.environ['SKALA'])
    rendern(os.path.join(ziel, 'banner-szene.png'))


# ---------- Bühne ----------
def nachthimmel():
    """Umgebungslicht der Sternennacht: unten Feuerglut am Horizont, dann Violett, oben Nachtblau – kräftig, damit nichts absäuft."""
    w = bpy.context.scene.world
    t = w.node_tree
    for n in t.nodes:
        if n.type == 'VALTORGB':
            for q, (p, c) in zip(n.color_ramp.elements, [(0, '#ffb878'), (.10, '#d6a0c0'), (.22, '#9a96e0'), (.36, '#6a7ad0'), (.55, '#3c56b0')]):
                q.position, q.color = p, lin(c)
    t.nodes['Background'].inputs[1].default_value = .72


def lichter(r):
    licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 330 * r * r, '#d2dcff', 1.6 * r)  # Mondlicht: hell, kühl
    licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 140 * r * r, '#8a84ff', 4 * r)    # violettes Fülllicht
    licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 300 * r * r, '#ff9a48', 1.5 * r)   # Feuersäule: warme Kante von hinten


def lichter_ui(r):
    """Für Symbole (Währung, Truhe …): warm und neutral, damit Weiß/Gold auch klein stimmen."""
    licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 300 * r * r, '#fff2e0', 1.6 * r)
    licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#b8c0ff', 4 * r)
    licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 260 * r * r, '#ffb060', 1.5 * r)


UI = ('manna', 'kiste', 'stand', 'tafel', 'truhe', 'truheauf', 'wolke-manna')

# Name: (Bau, Drehung, Neigung der Kamera)
M = {'jugendgottesdienst': (stiftszelt, 6, 22), 'lobpreis': (paukenbuehne, 8, 22), 'pfadfinder': (wuestenlager, 6, 22), 'bibel': (gesetzesfels, 6, 22),
     'kirchencafe': (mannastand, -8, 22), 'jugendkreis': (feuerkreis, 0, 26),
     'karren': (karren, -22, 24),
     'fackel': (fackel_deko, 0, 20), 'zelt': (zelt_deko, 20, 22), 'zelt2': (zelt2_deko, -10, 22), 'palme': (palme_deko, 0, 18), 'duene': (duene_deko, 0, 30),
     'wasserwand': (wasserwand_deko, 0, 18), 'mose': (mose_deko, 0, 14), 'mirjam': (mirjam_deko, 0, 14), 'ziege': (lambda: ziegen_deko(1), 0, 22),
     'ziegen': (ziegen_deko, 0, 24), 'wachteln': (wachteln_deko, 0, 30), 'krug': (krug_deko, 0, 22), 'wagenrad': (wagenrad_deko, 0, 24),
     'manna': (manna_symbol, 0, 24), 'kiste': (buendel_symbol, 0, 24), 'stand': (mannakrug, 0, 22), 'tafel': (tafel_symbol, 0, 12),
     'truhe': (truhe, 16, 26), 'truheauf': (lambda: truhe(True), 16, 26),
     'quest-meer': (quest_meer, 28, 50), 'meer-welle': (welle, 0, 8), 'meer-leute': (meer_leute, 0, 40), 'meer-mose': (meer_mose, 0, 10), 'meer-fisch': (meer_fisch, 0, 4),
     'quest-wolke': (quest_wolke, 0, 14), 'wolke-leute': (wolke_leute, 0, 42), 'wolke-saeule': (wolkensaeule, 0, 12), 'wolke-manna': (lambda: manna_symbol(1), 0, 40),
     'wolke-wachtel': (wachtel_bild, 0, 34), 'wolke-fels': (wolke_fels, 0, 36), 'wolke-dorn': (wolke_dorn, 0, 36), 'wolke-schlange': (schlange, 0, 42),
     'banner': (None, 0, 0)}
GROSS = ('jugendgottesdienst', 'lobpreis', 'pfadfinder', 'bibel', 'kirchencafe', 'jugendkreis')
SCHWEBEN = ('manna', 'wolke-manna', 'meer-fisch', 'tafel', 'stand')  # unten nichts abschneiden

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    for n in sys.argv[3:] or M:
        if n == 'banner':
            banner_rendern(ziel, proben)
            continue
        A.anfang(760, 760, proben)
        nachthimmel()
        f, d, neig = M[n]
        r = 1.9 if n in GROSS else 1.2
        o = f()
        o.setzen(0, 0, 0, d, o.leer.scale[0])
        (lichter_ui if n in UI else lichter)(r)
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
