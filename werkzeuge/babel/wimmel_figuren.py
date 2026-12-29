# Figuren und Verstecke fürs Wimmelbild „Finde die Sprachpaare“ (Event Turmbau zu Babel, 1.31.0, Nachbau von werkzeuge/arche/wimmel_figuren.py).
# Gesucht werden statt Tierpaaren je zwei Bauleute, die gleich aussehen (gleiche Kleidung, gleiches Werkzeug) – sie sprechen dieselbe Sprache.
# Jede Figur hat zwei Bilder: a = normal, b = zweite Pose (feste Leute) oder Augen zu (gesuchte Bauleute). Kamera und Fußpunkt wie bei der Arche.
# Danach wimmel_szene.py (Atlas, Boden, Verstecke). Aufruf: python wimmel_figuren.py <rohordner> <proben> [name …]
import importlib.util
import math
import os
import sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'arche'))
import wimmel_figuren as WF
from wimmel_figuren import mensch, kamera_fest, AUGE, P
from bausteine import bpy, Vector, kugel, drehkoerper, rohr, ring, licht, rendern
import bausteine as A
_s = importlib.util.spec_from_file_location('babel_bilder', os.path.join(HIER, 'bilder.py'))
BB = importlib.util.module_from_spec(_s)
_s.loader.exec_module(BB)
F, block, dicht = BB.F, BB.block, BB.dicht
# Kisten der Träger werden Ziegel
WF.kiste = lambda g, x, y, s=.45, d=0, z=0: BB.ziegelstapel_teil(g, x, y, z - .02, 1, 2, 2, 7, math.pi / 2 + d)


# ---------- Werkzeug in der Hand oder auf dem Kopf ----------
# Hände der Posen (wimmel_figuren.mensch): winken links unten (-.30, -.16, .50), jubeln beide oben (±.40, -.06, 1.46)
def fladen(g):
    A.dazu(g, kugel((-.34, -.30, .56), (.22, .05, .20), 20, (math.radians(70), 0, 0)), F('lehm3'), True)
    for x, z in ((-.40, .62), (-.28, .50), (-.36, .46)):
        A.dazu(g, kugel((x, -.35, z), (.03, .02, .03), 8), F('lehm2'), True)


def tafel(g):
    block(g, [((-.30, -.30, .62), (.34, .06, .44), (math.radians(-12), 0, math.radians(8)))], 'lehm2', .03)
    for i in range(4):
        block(g, [((-.30, -.335, .74 - i * .08), (.24, .01, .02), (math.radians(-12), 0, math.radians(8)))], 'lehm', .005)


def trommel_vorn(g):  # hängt vorn am Bauch, beide Hände oben mit Schlegeln
    A.dazu(g, drehkoerper([(.22, .50), (.25, .63), (.22, .76)], p=(0, -.40, 0)), F('ziegel'), True)
    A.dazu(g, kugel((0, -.40, .765), (.22, .22, .02), 20), F('creme'), True)
    for z in (.53, .73):
        A.dazu(g, ring((0, -.40, z), .235, .025), F('gold'), True)
    for q in (-1, 1):
        dicht(g, [(q * .40, -.10, 1.46), (q * .30, -.20, 1.80)], [.025, .02], 'holz3')
        A.dazu(g, kugel((q * .30, -.20, 1.82), (.05, .05, .05), 10), F('creme'), True)


def topf_hand(g):
    A.dazu(g, drehkoerper([(.01, .30), (.15, .32), (.21, .44), (.17, .58), (.11, .64), (.14, .68)], p=(-.34, -.22, 0)), F('ziegel3'), True)
    A.dazu(g, ring((-.34, -.22, .50), .20, .025), F('glasur2'), True)


def stab(g):
    dicht(g, [(-.34, -.20, .02), (-.34, -.20, 1.40), (-.30, -.20, 1.58), (-.20, -.20, 1.60), (-.16, -.20, 1.48)], [.035] * 5, 'holz3')


def palmblatt(g):
    dicht(g, [(-.30, -.18, .50), (-.36, -.24, 1.10), (-.30, -.30, 1.50)], [.025, .02, .01], 'palme')
    for i in range(7):
        z = .95 + i * .08
        for q in (-1, 1):
            dicht(g, [(-.35 + i * .007, -.25, z), (-.35 + q * .20, -.28, z - .12)], [.035, .01], 'blatt')


def seil(g):
    for i in range(4):
        A.dazu(g, ring((-.30, -.24, .44 + i * .045), .15 - i * .012, .035), F('seil'), True)


def brett(g):
    block(g, [((-.36, -.22, .82), (.10, .06, 1.25), (0, math.radians(-8), 0))], 'holz2', .02)


def fackel(g):  # schräg nach außen, damit die Flamme nicht vors Gesicht kommt
    dicht(g, [(-.30, -.18, .40), (-.46, -.18, 1.16)], [.04, .05], 'holz3')
    A.dazu(g, ring((-.45, -.18, 1.12), .06, .025), F('gold'), True)
    A.dazu(g, kugel((-.48, -.18, 1.28), (.09, .09, .16), 14), A.mat('#ffb030', .4, leucht=3), True)
    A.dazu(g, kugel((-.48, -.19, 1.31), (.05, .05, .10), 12), A.mat('#fff2a0', .4, leucht=4), True)


def kelle(g):
    dicht(g, [(-.30, -.18, .46), (-.30, -.22, 1.02)], [.025, .025], 'holz3')
    A.dazu(g, kugel((-.30, -.24, 1.06), (.11, .11, .06), 14, (math.radians(60), 0, 0)), F('grau'), True)


def korb_kopf(g):
    A.dazu(g, drehkoerper([(.01, 1.42), (.22, 1.42), (.30, 1.50), (.34, 1.64)]), F('stroh2'), True)
    for i, (x, y) in enumerate(((-.12, 0), (.12, .02), (0, -.12), (0, .1))):
        A.dazu(g, kugel((x, y, 1.66), (.11, .11, .10), 14), F(('gold', 'rot', 'olive', 'gold')[i]), True)


def waschtuch(g):
    A.dazu(g, kugel((0, -.12, 1.52), (.42, .04, .14), 18), F('creme'), True)
    for x in (-.25, 0, .25):
        A.dazu(g, kugel((x, -.15, 1.44), (.06, .02, .05), 8), F('glasur'), True)


def kopf_krug(g):
    A.dazu(g, drehkoerper([(.01, 1.42), (.08, 1.42), (.19, 1.50), (.22, 1.64), (.13, 1.78), (.09, 1.86), (.13, 1.90)]), F('ziegel3'), True)
    A.dazu(g, ring((0, 0, 1.62), .21, .03), F('glasur'), True)


def mit(pose, kleid, haar, haut='hell', ding=None, **k):
    def bau(b=False):
        g = mensch(pose, kleid, haar, haut, **k)
        if ding:
            ding(g)
        return g
    return bau


# Gesuchte Bauleute (je zwei gleiche im Bild). Name: (Bau, Drehung). Farben + Werkzeug so gewählt, dass keine zwei Sorten gleich aussehen.
BAULEUTE = {
    'maurer': (mit('haemmern', 'orange', 'braun', bart=True), 20),
    'ziegler': (mit('tragen', 'gruen', 'schwarz', 'dunkel', tuch='gelb'), 30),
    'wasser': (mit('winken', 'blau', 'schwarz', 'mittel', kopf_krug, frau=True), 8),
    'baecker': (mit('winken', 'creme', 'blond', 'hell', fladen, bart=True), 10),
    'schreiber': (mit('winken', 'lila', 'grau', 'hell', tafel, bart=True), 12),
    'musiker': (mit('jubeln', 'rot', 'schwarz', 'dunkel', trommel_vorn), 0),
    'toepfer': (mit('winken', 'tuerkis', 'braun', 'mittel', topf_hand), 14),
    'hirte': (mit('winken', 'creme', 'braun', 'mittel', stab, bart=True, tuch='rot'), 10),
    'gaertner': (mit('winken', 'gruen', 'blond', 'hell', palmblatt), 12),
    'seiler': (mit('winken', 'gelb', 'rot', 'hell', seil), 8),
    'zimmerer': (mit('winken', 'orange', 'schwarz', 'dunkel', brett, bart=True, tuch='creme'), 16),
    'fackel': (mit('winken', 'rot', 'braun', 'hell', fackel, frau=True, tuch='gelb'), 10),
    'koechin': (mit('winken', 'rosa', 'schwarz', 'mittel', kelle, frau=True, tuch='creme'), 6),
    'haendler': (mit('winken', 'lila', 'schwarz', 'mittel', korb_kopf, frau=True), 10),
    'waescher': (mit('jubeln', 'blau', 'blond', 'hell', waschtuch, frau=True), 0),
}


# Feste Leute wie bei der Arche (andere Namen als die Gesuchten), Träger tragen Ziegel
LEUTE = {n: WF.LEUTE[n] for n in ('winker', 'jublerin', 'traeger', 'traegerin', 'zimmermann', 'fegerin', 'esser', 'angler', 'ruferin', 'laeufer', 'laeuferin', 'kind1', 'kind2', 'kind3', 'schlaefer')}
LEUTE['baumeister'] = (lambda b=False: (lambda g: (setattr(g.leer, 'scale', (1, 1, 1)), g)[1])(BB.baumeister()), 10)
DINGE = {'busch': WF.DINGE['busch'], 'zelt1': WF.DINGE['zelt1'], 'zelt2': WF.DINGE['zelt2'], 'zelt3': WF.DINGE['zelt3'], 'wagen': WF.DINGE['wagen'], 'waesche': WF.DINGE['waesche'],
         'heuhaufen': WF.DINGE['heuhaufen'], 'schilf': WF.DINGE['schilf'], 'korb': WF.DINGE['korb'],
         'palme': (BB.dattelpalme, 0), 'palme2': (lambda: BB.dattelpalme(3), 40), 'kruege': (BB.kruege, 0), 'ziegelstapel': (BB.ziegelstapel, -18), 'sandstein': (BB.sandstein, 0),
         'brennofen': (BB.brennofen, 10), 'kamel': (BB.kamel, 40), 'kamelin': (lambda: BB.kamel(True), -42), 'fackelstab': (BB.fackel_bild, 0),
         'truhe': (BB.truhe, 16), 'truheauf': (lambda: BB.truhe(True), 16)}

if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    alle = {**BAULEUTE, **LEUTE, **DINGE}
    for n in sys.argv[3:] or alle:
        bau, dreh = alle[n]
        for bildnr in ('a',) if n in DINGE else ('a', 'b'):
            A.anfang(WF.GROSS, WF.GROSS, proben)
            o = bau(bildnr == 'b') if n in LEUTE else bau()
            if n in BAULEUTE and bildnr == 'b':  # Augen zu
                augen = {A.mat(AUGE, .15).name}
                for ob in bpy.data.objects:
                    if ob.type == 'MESH' and ob.data.materials and ob.data.materials[0].name in augen:
                        ob.scale.z *= .16
            o.setzen(0, 0, 0, dreh, o.leer.scale[0])
            if n == 'schlaefer':  # liegt im Sand
                o.leer.rotation_euler, o.leer.location = (math.radians(-24), math.radians(82), math.radians(8)), (-.7, 0, .27)
            r = 1.2
            licht('AREA', (-4 * r, -5 * r, 6 * r), (0, 0, r * .5), 330 * r * r, '#ffe3b8', 1.6 * r)
            licht('AREA', (6 * r, -5 * r, 3 * r), (0, 0, r * .5), 110 * r * r, '#8fa4ff', 4 * r)
            licht('AREA', (3 * r, 5 * r, 5 * r), (0, 0, r * .8), 330 * r * r, '#ffc070', 1.5 * r)
            kamera_fest()
            bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.004))
            ob = bpy.context.object
            ob.is_holdout = True
            ob.visible_shadow = ob.visible_diffuse = ob.visible_glossy = False
            rendern(os.path.join(ziel, f'{n}-{bildnr}.png'))
