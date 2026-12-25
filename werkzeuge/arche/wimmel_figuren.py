# Figuren und Verstecke fürs Wimmelbild „Rette die Tierpaare“ (Event Arche Noah, 1.25.0, Wunsch Lukas 25.12.2026: „echter wimmelbild vibe, schön auch animiert“).
# Jede Figur hat zwei Bilder: a = normal, b = zweite Pose (Leute) oder Augen zu (Tiere). Alle mit derselben Kamera und demselben
# Maßstab, Fußpunkt immer an derselben Stelle (FUSS). Danach wimmel_szene.py (Atlas, Boden, Verstecke).
# Aufruf: python wimmel_figuren.py <rohordner> <proben> [name …]
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bilder as B
from bilder import A, F, farbe, block, dicht, klotz, fass, kiste, heu, lampe, bpy, Vector, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, licht, rendern

PX, GROSS = 130, 560        # Bildpunkte je Einheit, Bildkante
FUSS = (280, 500)           # hier steht die Figur im Bild
AUGE = '#1a1024'


def auge(g, x, y, z, r=.04):
    A.dazu(g, kugel((x, y, z), (r, r * .8, r * 1.15), 14), A.mat(AUGE, .15), True)


def tier(*k, fein=.026, glatt=6):
    return verschmelzen(list(k), fein, glatt)


# ---------- neue Tiere ----------
def affe():
    g, fl, ge = Gruppe('affe'), farbe('#6a3418', '#b06a34', '#e8a868'), farbe('#d89a62', '#ffd9a4', '#fff0d0')
    A.dazu(g, tier(kugel((0, .05, .52), (.30, .27, .36)), kugel((0, -.06, 1.06), (.30, .27, .28)), *[rohr([(q * .18, 0, .3), (q * .24, -.12, .16), (q * .22, -.26, .07)], [.12, .10, .10]) for q in (-1, 1)],
                   rohr([(.26, 0, .74), (.50, -.06, .92), (.46, -.12, 1.28)], [.10, .085, .08]), rohr([(-.26, 0, .74), (-.44, -.10, .52), (-.34, -.22, .36)], [.10, .085, .08])), fl, True)
    A.dazu(g, tier(kugel((-.10, -.23, 1.12), (.12, .09, .12)), kugel((.10, -.23, 1.12), (.12, .09, .12)), kugel((0, -.27, .96), (.17, .12, .11))), ge, True)
    A.dazu(g, kugel((0, -.16, .50), (.20, .13, .25)), ge, True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .32, -.02, 1.08), (.11, .06, .12)), ge, True)
        auge(g, q * .095, -.315, 1.12)
    dicht(g, [(-.09, -.375, .95), (0, -.39, .91), (.09, -.375, .95)], [.014, .018, .014], 'fell')
    A.dazu(g, rohr([(0, .24, .3), (.10, .55, .25), (.34, .62, .55), (.24, .55, .86), (.08, .55, .74)], [.06, .055, .05, .045, .04], 6), fl, True)
    dicht(g, [(.46, -.16, 1.24), (.52, -.22, 1.44), (.44, -.22, 1.60)], [.05, .07, .03], 'gold')  # Banane
    return g


def pinguin():
    g = Gruppe('pinguin')
    A.dazu(g, tier(kugel((0, 0, .50), (.33, .29, .46)), kugel((0, -.02, 1.00), (.25, .24, .25))), F('nacht'), True)
    A.dazu(g, tier(kugel((0, -.12, .48), (.25, .21, .38)), kugel((-.08, -.13, 1.00), (.12, .14, .15)), kugel((.08, -.13, 1.00), (.12, .14, .15))), F('elfenbein'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .36, -.02, .55), (.07, .15, .30), 18, (0, q * -.42, 0)), F('nacht'), True)
        A.dazu(g, kugel((q * .15, -.18, .05), (.13, .19, .06), 16), F('gold'), True)
        auge(g, q * .10, -.262, 1.05)
    dicht(g, [(0, -.24, .97), (0, -.42, .93)], [.075, .01], 'gold')
    A.dazu(g, ring((0, -.01, .80), .225, .06), F('rot'), True)
    return g


def schildkroete():
    g, h = Gruppe('kroete'), farbe('#4f8a3a', '#a8d858', '#e4ffa0')
    A.dazu(g, tier(rohr([(0, -.38, .30), (0, -.58, .50), (0, -.66, .66)], [.13, .12, .13]), kugel((0, -.72, .70), (.17, .19, .16)),
                   *[rohr([(q * .32, y, .26), (q * .42, y * 1.12, .06)], [.13, .13]) for q in (-1, 1) for y in (-.30, .34)], rohr([(0, .48, .2), (0, .68, .14)], [.08, .02])), h, True)
    A.dazu(g, drehkoerper([(.55, .20), (.57, .28), (.50, .46), (.32, .62), (.02, .68)], stauch=(.92, 1.05)), F('holz2'), True)
    A.dazu(g, ring((0, 0, .24), .54, .06, stauch=(.92, 1.05, 1)), F('stroh'), True)
    for x, y, z, r in ((0, 0, .655, .17), (.30, -.10, .53, .13), (-.30, -.10, .53, .13), (.20, .28, .54, .13), (-.20, .28, .54, .13), (0, -.33, .53, .14)):
        A.dazu(g, kugel((x, y, z), (r, r, .055), 18, (y * -1.1, x * 1.1, 0)), F('holz3'), True)
    for q in (-1, 1):
        auge(g, q * .115, -.845, .75, .036)
    return g


def fuchs():
    g, o = Gruppe('fuchs'), farbe('#c04a18', '#ff8a34', '#ffc88a')
    A.dazu(g, tier(kugel((0, .12, .52), (.24, .40, .23)), kugel((0, -.24, .60), (.20, .22, .24)), kugel((0, -.44, .90), (.25, .23, .20)), rohr([(0, -.58, .86), (0, -.80, .80)], [.12, .05]),
                   *[rohr([(q * .14, y, .06), (q * .14, y, .45)], [.075, .10]) for q in (-1, 1) for y in (-.26, .36)]), o, True)
    A.dazu(g, tier(kugel((0, -.42, .56), (.13, .12, .20)), kugel((-.12, -.58, .82), (.11, .09, .08)), kugel((.12, -.58, .82), (.11, .09, .08))), F('elfenbein'), True)
    A.dazu(g, kugel((0, -.835, .805), (.045, .04, .038)), F('nacht'), True)
    for q in (-1, 1):
        A.dazu(g, rohr([(q * .15, -.40, 1.02), (q * .20, -.40, 1.26)], [.10, .012], 6), o, True)
        A.dazu(g, kugel((q * .14, -.28, .05), (.085, .11, .06)), F('nacht'), True)
        A.dazu(g, kugel((q * .14, .34, .05), (.085, .11, .06)), F('nacht'), True)
        auge(g, q * .10, -.63, .94, .036)
    A.dazu(g, rohr([(0, .46, .55), (.16, .76, .62), (.24, .88, .90)], [.09, .19, .15], 6), o, True)
    A.dazu(g, rohr([(.24, .88, .92), (.22, .84, 1.22)], [.145, .012], 6), F('elfenbein'), True)
    return g


def hase():
    g, f = Gruppe('hase'), farbe('#a08a78', '#e8d8c0', '#ffffff')
    A.dazu(g, tier(kugel((0, .08, .36), (.27, .32, .31)), kugel((0, -.18, .76), (.23, .22, .21)), *[kugel((q * .22, .10, .18), (.12, .21, .17)) for q in (-1, 1)], *[rohr([(q * .10, -.20, .40), (q * .10, -.30, .06)], [.08, .07]) for q in (-1, 1)]), f, True)
    for q in (-1, 1):
        kn = [(q * .09, -.12, .90), (q * .14, -.10, 1.20), (q * (.17 if q < 0 else .30), -.12, 1.50 if q < 0 else 1.34)]
        A.dazu(g, rohr(kn, [.075, .10, .035], 6), f, True)
        A.dazu(g, rohr([Vector(p) + Vector((0, -.055, 0)) for p in kn[:2]] + [Vector(kn[2]) + Vector((0, -.02, -.06))], [.035, .055, .015], 6), farbe('#e08a8a', '#ffc4b8'), True)
        auge(g, q * .115, -.355, .80, .042)
        A.dazu(g, kugel((q * .14, -.14, .05), (.08, .20, .055)), f, True)
    A.dazu(g, tier(kugel((-.055, -.37, .69), (.07, .06, .055)), kugel((.055, -.37, .69), (.07, .06, .055))), F('elfenbein'), True)
    A.dazu(g, kugel((0, -.41, .735), (.035, .03, .026)), F('rot'), True)
    A.dazu(g, kugel((0, .42, .34), (.12, .11, .12)), F('elfenbein'), True)
    return g


def schwein():
    g, r = Gruppe('schwein'), farbe('#d8687a', '#ffaaa8', '#ffdcd4')
    A.dazu(g, tier(kugel((0, .12, .50), (.35, .48, .33)), kugel((0, -.36, .68), (.28, .24, .26)), *[rohr([(q * .20, y, .05), (q * .20, y, .4)], [.10, .12]) for q in (-1, 1) for y in (-.20, .42)]), r, True)
    A.dazu(g, rohr([(0, -.52, .64), (0, -.68, .63)], [.135, .14], 6), farbe('#c8506a', '#ff9090', '#ffd0c8'), True)
    for q in (-1, 1):
        A.dazu(g, kugel((q * .05, -.77, .64), (.028, .02, .042)), F('fell'), True)
        A.dazu(g, kugel((q * .19, -.36, .92), (.11, .05, .13), 16, (.5, q * .5, 0)), r, True)
        auge(g, q * .13, -.575, .77)
    A.dazu(g, rohr([(0, .58, .55), (.08, .70, .62), (0, .74, .72), (-.06, .70, .62), (.03, .80, .60)], [.045, .04, .04, .035, .02], 6), r, True)
    A.dazu(g, kugel((.18, .0, .70), (.17, .20, .10)), F('fell'), True)
    return g


def flamingo():
    g, r = Gruppe('flamingo'), farbe('#e04a78', '#ff8fa8', '#ffd8e0')
    A.dazu(g, tier(kugel((0, .08, .98), (.23, .36, .22)), rohr([(0, -.20, 1.04), (0, -.44, 1.18), (0, -.36, 1.46), (0, -.26, 1.68), (0, -.40, 1.84)], [.13, .085, .07, .07, .09]), kugel((0, -.42, 1.84), (.115, .13, .11)), rohr([(0, .36, 1.0), (0, .62, .92)], [.12, .02]), fein=.02), r, True)
    dicht(g, [(0, -.52, 1.82), (0, -.66, 1.76), (0, -.68, 1.62)], [.065, .055, .012], 'nacht')
    for q in (-1, 1):
        A.dazu(g, kugel((q * .20, .12, 1.0), (.06, .27, .15), 16, (.2, 0, 0)), farbe('#c83264', '#f06a90', '#ffc0d0'), True)
        auge(g, q * .10, -.47, 1.87, .03)
    dicht(g, [(.06, .05, .82), (.06, .08, .42), (.06, .02, 0)], [.045, .045, .04], 'rot')
    dicht(g, [(-.08, .05, .82), (-.08, -.12, .52), (-.02, .16, .42)], [.045, .045, .035], 'rot')
    A.dazu(g, kugel((.06, -.05, .02), (.09, .13, .025)), F('rot'), True)
    return g


def panda():
    g, n = Gruppe('panda'), F('nacht')
    A.dazu(g, tier(kugel((0, .08, .48), (.38, .34, .42)), kugel((0, -.08, 1.06), (.34, .30, .29))), F('elfenbein'), True)
    A.dazu(g, tier(*[rohr([(q * .24, -.06, .72), (q * .40, -.24, .56), (q * .20, -.40, .56)], [.13, .12, .11]) for q in (-1, 1)]), n, True)
    for q in (-1, 1):
        A.dazu(g, rohr([(q * .24, -.12, .18), (q * .34, -.42, .15)], [.16, .15], 6), n, True)
        A.dazu(g, kugel((q * .34, -.555, .16), (.09, .03, .10)), F('fell'), True)
        A.dazu(g, kugel((q * .25, -.02, 1.31), (.12, .07, .12)), n, True)
        A.dazu(g, kugel((q * .135, -.335, 1.09), (.088, .05, .11), 16, (0, q * -.45, 0)), n, True)
        A.dazu(g, kugel((q * .128, -.385, 1.105), (.034, .02, .04), 12), A.mat('#ffffff', .2), True)
    A.dazu(g, kugel((0, -.375, .96), (.14, .08, .10)), F('elfenbein'), True)
    A.dazu(g, kugel((0, -.455, 1.00), (.055, .03, .035)), n, True)
    dicht(g, [(.05, -.50, .30), (.0, -.50, .62), (-.12, -.50, .92)], [.05, .05, .045], 'blatt')
    for x, z, w in ((-.22, .92, .5), (-.02, .96, -.5)):
        A.dazu(g, kugel((x, -.50, z), (.14, .03, .05), 14, (0, w, 0)), F('blatt3'), True)
    return g


def krokodil():
    g, h = Gruppe('krokodil'), farbe('#2f6a3a', '#7ab84a', '#d0f088')
    A.dazu(g, tier(kugel((0, .10, .32), (.30, .60, .22)), kugel((0, -.55, .42), (.24, .24, .18)), rohr([(0, -.62, .40), (0, -1.12, .34)], [.19, .13]), rohr([(0, .60, .30), (.08, 1.02, .20), (.30, 1.30, .14)], [.20, .12, .02]),
                   *[rohr([(q * .24, y, .28), (q * .38, y - .05, .05)], [.11, .09]) for q in (-1, 1) for y in (-.28, .44)], *[kugel((q * .12, -.58, .60), (.085, .09, .09)) for q in (-1, 1)]), h, True)
    A.dazu(g, rohr([(0, -.64, .255), (0, -1.10, .235)], [.16, .11], 6), F('stroh'), True)
    for q in (-1, 1):
        auge(g, q * .13, -.665, .635, .034)
        A.dazu(g, kugel((q * .06, -1.22, .42), (.03, .03, .025)), F('blatt2'), True)
        for i in range(4):
            A.dazu(g, rohr([(q * (.155 - i * .013), -.78 - i * .11, .33), (q * (.165 - i * .013), -.78 - i * .11, .235)], [.032, .005], 6), F('elfenbein'), True)
    for i in range(7):
        A.dazu(g, rohr([(0, -.34 + i * .19, .47 - max(0, i - 4) * .06), (0, -.30 + i * .19, .64 - max(0, i - 4) * .08)], [.075, .01], 6), F('blatt2'), True)
    return g


def huhn():
    g = Gruppe('huhn')
    A.dazu(g, tier(kugel((0, .06, .44), (.28, .34, .27)), rohr([(0, -.12, .55), (0, -.22, .80)], [.19, .14]), kugel((0, -.23, .86), (.15, .15, .15)), rohr([(0, .30, .52), (0, .54, .80)], [.17, .05])), F('elfenbein'), True)
    for i, (y, z) in enumerate(((-.32, 1.0), (-.22, 1.04), (-.12, .99))):
        A.dazu(g, kugel((0, y, z), (.04, .07, .08)), F('rot'), True)
    A.dazu(g, kugel((0, -.37, .73), (.04, .035, .07)), F('rot'), True)
    dicht(g, [(0, -.36, .86), (0, -.50, .83)], [.055, .008], 'gold')
    for q in (-1, 1):
        A.dazu(g, kugel((q * .26, .10, .46), (.06, .22, .15), 16, (.3, 0, 0)), F('creme'), True)
        auge(g, q * .10, -.33, .90, .03)
        dicht(g, [(q * .11, .02, .22), (q * .11, 0, .02)], [.035, .035], 'gold')
        A.dazu(g, kugel((q * .11, -.06, .02), (.08, .12, .022)), F('gold'), True)
    return g


# ---------- Leute ----------
HAUT = {'hell': ('#c9805a', '#f0b88c', '#ffdcbc'), 'mittel': ('#9a5a34', '#cf8a5a', '#f4bc8c'), 'dunkel': ('#54301e', '#8a5434', '#c08a60')}
STOFF = {'rot': ('#a82f34', '#ee5f48', '#ffb79a'), 'blau': ('#1f5f96', '#43a4dc', '#b8ecff'), 'gelb': ('#c9821a', '#ffc93c', '#fff0ae'), 'gruen': ('#2c7040', '#6cc05a', '#ccf79a'), 'lila': ('#5a3478', '#a066c4', '#e0b8f4'),
         'creme': ('#d8ab74', '#ffe9c0', '#ffffff'), 'orange': ('#b8521c', '#f58a34', '#ffcc90'), 'tuerkis': ('#1a7478', '#40c0b4', '#b4fff0'), 'rosa': ('#b84870', '#f484a4', '#ffd0dc')}
HAAR = {'braun': ('#4a2616', '#7e4a28', '#b87c4c'), 'schwarz': ('#1e1828', '#40344e', '#74648c'), 'blond': ('#c08a30', '#f4cc62', '#fff0ae'), 'rot': ('#8f3a1a', '#d0652a', '#f8a860'), 'grau': ('#8a8698', '#d4d0dc', '#ffffff')}


def mensch(pose, kleid, haar, haut='hell', b=False, frau=False, bart=False, tuch=None, kind=False):
    """Kleine Figur mit Kittel und Gürtel. pose: winken, tragen, haemmern, jubeln, laufen, angeln, fegen, essen, rufen, schlafen."""
    g, st, ha, hu = Gruppe('mensch'), farbe(*STOFF[kleid]), farbe(*HAUT[haut]), farbe(*HAAR[haar])
    lauf = pose in ('laufen', 'tragen')
    t = (1 if not b else -1) * (.20 if lauf else 0)
    for q in (-1, 1):  # Beine, Schuhe
        dicht(g, [(q * .13, 0, .42), (q * .14, q * t * .6, .22), (q * .14, q * t, .07 + (.07 if q * t > 0 else 0))], [.095, .085, .075], 'holz2')
        A.dazu(g, kugel((q * .14, q * t - .06, .06 + (.07 if q * t > 0 else 0)), (.10, .16, .07)), F('dunkel'), True)
    A.dazu(g, drehkoerper([(.34 if frau else .30, .16 if frau else .28), (.31, .42), (.25, .66), (.26, .84), (.15, .98)], stauch=(1, .80)), st, True)
    A.dazu(g, ring((0, 0, .60), .265, .042, stauch=(1, .80, 1)), F('holz2'), True)
    A.dazu(g, kugel((0, -.215, .60), (.06, .03, .055)), F('gold'), True)
    A.dazu(g, kugel((0, -.02, 1.20), (.245, .235, .25), 26), ha, True)
    for q in (-1, 1):
        if pose == 'schlafen':
            dicht(g, [(q * .05, -.262, 1.20), (q * .095, -.262, 1.18), (q * .14, -.245, 1.20)], [.016] * 3, 'fell')
        else:
            auge(g, q * .092, -.240, 1.22, .034)
        A.dazu(g, rohr([(q * .05, -.250, 1.325), (q * .14, -.225, 1.308)], [.020, .018], 6), hu, True)
        A.dazu(g, kugel((q * .24, -.01, 1.18), (.045, .05, .07)), ha, True)
    A.dazu(g, kugel((0, -.270, 1.155), (.042, .045, .042)), ha, True)
    if pose in ('jubeln', 'rufen', 'winken', 'essen'):
        A.dazu(g, kugel((0, -.240, 1.06), (.062, .035, .05 if not b else .032), 16), F('rot'), True)
    else:
        dicht(g, [(-.06, -.248, 1.075), (0, -.262, 1.055), (.06, -.248, 1.075)], [.014, .016, .014], 'fell')
    # Haare, Bart, Kopftuch
    if tuch:
        A.dazu(g, tier(kugel((0, .045, 1.27), (.285, .265, .235)), kugel((0, .16, 1.05), (.22, .13, .25))), farbe(*STOFF[tuch]), True)
    else:
        hk = [kugel((0, .05, 1.30), (.268, .245, .205)), kugel((-.10, -.12, 1.42), (.15, .12, .08)), kugel((.10, -.12, 1.41), (.13, .12, .08))]
        if frau:
            hk += [kugel((0, .15, 1.08), (.24, .13, .28))] + [kugel((q * .22, .06, 1.08), (.07, .12, .20)) for q in (-1, 1)]
        A.dazu(g, tier(*hk), hu, True)
    if bart:
        A.dazu(g, tier(kugel((0, -.17, 1.02), (.18, .11, .13)), *[kugel((q * .19, -.07, 1.10), (.065, .11, .12)) for q in (-1, 1)], *[kugel((q * .06, -.245, 1.095), (.07, .04, .032), 14, (0, q * .3, 0)) for q in (-1, 1)]), hu, True)

    def arm(q, ell, hand):
        A.dazu(g, rohr([(q * .22, 0, .84), ell, Vector(ell).lerp(Vector(hand), .7)], [.095, .085, .078], 6), st, True)
        A.dazu(g, kugel(hand, (.075, .075, .075), 16), ha, True)
    if pose == 'winken':
        arm(1, (.42, -.02, 1.00), (.56 if b else .34, -.06, 1.38))
        arm(-1, (-.36, -.04, .66), (-.30, -.16, .50))
    elif pose in ('jubeln', 'rufen'):
        d = .10 if b else 0
        if pose == 'jubeln':
            for q in (-1, 1):
                arm(q, (q * (.40 + d), -.02, 1.02 - d), (q * (.40 + 1.6 * d), -.06, 1.46 - 1.4 * d))
        else:
            for q in (-1, 1):
                arm(q, (q * .42, -.14, .92 + d * .4), (q * .17, -.32, 1.07 + d * .2))
    elif pose == 'tragen':
        for q in (-1, 1):
            arm(q, (q * .36, -.10, .74), (q * .25, -.36, .70))
        kiste(g, 0, -.44, .46, .1, .62 + (.03 if b else 0))
    elif pose == 'haemmern':
        z = 1.46 if not b else .78
        arm(1, (.40, -.10, 1.0 if not b else .78), (.42, -.24, 1.28 if not b else .72))
        dicht(g, [(.42, -.20, z - .22 if not b else .70), (.42, -.36 if not b else -.50, z)], [.032, .032], 'holz3')
        block(g, [((.42, -.38 if not b else -.54, z), (.13, .28, .13), (.6 if not b else 1.4, 0, 0))], 'grau', .03)
        arm(-1, (-.36, -.10, .70), (-.16, -.34, .62))
        block(g, [((.18, -.62, .28), (.80, .16, .16), (0, 0, .06)), ((-.12, -.62, .10), (.12, .3, .2), (0, 0, 0)), ((.48, -.62, .10), (.12, .3, .2), (0, 0, 0))], 'holz3', .03)
    elif pose == 'fegen':
        d = .12 if b else -.12
        arm(1, (.36, -.10, .74), (.16 + d * .3, -.30, .72))
        arm(-1, (-.30, -.12, .80), (.04, -.30, .94))
        dicht(g, [(-.02 - d * .3, -.28, 1.12), (.30 + d, -.44, .22)], [.03, .03], 'holz3')
        A.dazu(g, rohr([(.29 + d, -.44, .26), (.36 + d * 1.3, -.48, .02)], [.05, .15], 6), F('stroh'), True)
    elif pose == 'essen':
        arm(1, (.36, -.16, .82), (.13, -.34, 1.02 if not b else .86))
        A.dazu(g, kugel((.10, -.42, 1.04 if not b else .88), (.10, .08, .09)), F('rot'), True)
        arm(-1, (-.36, -.04, .66), (-.24, -.22, .60))
    elif pose == 'angeln':
        d = .06 if b else 0
        arm(1, (.36, -.12, .76), (.20, -.34, .80))
        arm(-1, (-.32, -.12, .74), (.02, -.34, .72))
        dicht(g, [(-.02, -.28, .66), (.50, -.60, 1.30 + d), (.98, -.85, 1.70 + d)], [.034, .026, .012], 'holz3')
        dicht(g, [(.98, -.85, 1.70 + d), (1.0, -.88, .30)], [.008, .008], 'creme')
        A.dazu(g, kugel((1.0, -.88, .30 + d), (.06, .06, .07)), F('rot'), True)
    elif pose == 'schlafen':
        for q in (-1, 1):
            arm(q, (q * .36, -.10, .70), (q * .08, -.28, .66 if not b else .69))
    else:  # laufen
        for q in (-1, 1):
            arm(q, (q * .34, q * -t * .7, .70), (q * .30, q * -t * 1.5 - .06, .56))
    if kind:
        g.leer.scale = (.72, .72, .72)
    return g


# ---------- Verstecke ----------
def busch(n=1):
    g = Gruppe('busch')
    for i, (x, y, z, r) in enumerate(((-.48, .05, .30, .38), (.48, .05, .30, .40), (0, .10, .52, .46), (-.22, -.22, .26, .34), (.26, -.24, .25, .34))):
        A.dazu(g, klotz((x, y, z), (r * 1.05, r, r * .9), i + n * 7), F('blatt' if (i + n) % 2 else 'blatt2'))
    if n == 2:
        for i in range(9):
            w = i * 2.4
            A.dazu(g, kugel((.55 * math.cos(w), -.38 - .08 * math.sin(w * 3), .34 + .26 * math.sin(w)), (.075, .05, .075), 14), F('rot'), True)
    return g


def zelt(f1, f2):
    """Rundes Spitzzelt mit Streifen, Eingang vorn."""
    g = Gruppe('zelt')
    n = 12
    for i in range(n):
        w0, w1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        if i == 8:  # Eingang (vorn)
            continue
        A.dazu(g, flaeche(lambda u, v, a=w0, e=w1: Vector(((.98 + .02 * v) * math.cos(a + (e - a) * u), (.80 + .02 * v) * math.sin(a + (e - a) * u), .85 * v)), 6, 4, .05), farbe(*STOFF[f1 if i % 2 else f2]), True)
    for i in range(n):
        w0, w1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        A.dazu(g, flaeche(lambda u, v, a=w0, e=w1: Vector(((1.14 * (1 - v) ** 1.25 + .03) * math.cos(a + (e - a) * u), (.94 * (1 - v) ** 1.25 + .03) * math.sin(a + (e - a) * u), .78 + 1.15 * v)), 6, 10, .05), farbe(*STOFF[f2 if i % 2 else f1]), True)
        A.dazu(g, kugel((1.12 * math.cos(w0 + .26), .92 * math.sin(w0 + .26), .74), (.15, .13, .12), 14), farbe(*STOFF[f2 if i % 2 else f1]), True)
    A.dazu(g, drehkoerper([(.62, 0), (.62, .5)], stauch=(1, .6), p=(0, .1, 0)), F('nacht'), True)
    dicht(g, [(0, 0, 1.85), (0, 0, 2.25)], [.04, .035], 'holz2')
    A.dazu(g, kugel((0, 0, 2.28), (.09, .09, .09), 16), F('gold'), True)
    return g


def wagen():
    g = Gruppe('wagen')
    block(g, [((0, 0, .62), (1.7, .84, .12), (0, 0, 0))] + [((0, y, .82), (1.7, .08, .30), (0, 0, 0)) for y in (-.40, .40)] + [((x, 0, .82), (.08, .84, .30), (0, 0, 0)) for x in (-.82, .82)], 'holz3', .03)
    for x in (-.52, .52):
        A.dazu(g, ring((x, -.52, .36), .32, .06, (math.pi / 2, 0, 0)), F('dunkel'), True)
        A.dazu(g, kugel((x, -.54, .36), (.09, .06, .09), 14), F('gold'), True)
        for w in (0, .785, 1.57, 2.355):
            dicht(g, [(x - .3 * math.cos(w), -.52, .36 - .3 * math.sin(w)), (x + .3 * math.cos(w), -.52, .36 + .3 * math.sin(w))], [.03, .03], 'holz')
    dicht(g, [(-.8, -.2, .62), (-1.35, -.2, .28)], [.05, .05], 'holz2')
    for i, (x, y) in enumerate(((-.52, .08), (-.18, -.10), (.18, .12), (.52, -.06), (0, .2), (-.35, .25), (.4, .26))):
        A.dazu(g, kugel((x, y, .98 + .10 * (i > 3)), (.25, .24, .22), 20), F(('stroh', 'rot', 'gold', 'blatt3', 'olive', 'stroh2', 'rot')[i]), True)
    return g


def waesche():
    g = Gruppe('waesche')
    for x in (-1.25, 1.25):
        dicht(g, [(x, 0, 0), (x * 1.02, 0, 1.45)], [.07, .06], 'holz2')
    dicht(g, [(-1.25, 0, 1.38), (0, 0, 1.24), (1.25, 0, 1.38)], [.02, .02, .02], 'creme')
    for i, (x, b, h, f) in enumerate(((-.86, .52, .78, 'rot'), (-.24, .56, .92, 'creme'), (.36, .48, .70, 'blau'), (.88, .42, .86, 'gelb'))):
        A.dazu(g, flaeche(lambda u, v, x=x, b=b, h=h: Vector((x + b * (u - .5), .06 * math.sin(u * 9 + i) * v - .02, 1.27 - h * v)), 16, 8, .04), farbe(*STOFF[f]), True)
    return g


def palme():
    g = Gruppe('palme')
    dicht(g, [(0, 0, 0), (.10, 0, .7), (.06, 0, 1.4), (.20, 0, 2.05)], [.17, .13, .115, .10], 'holz2')
    for i in range(8):
        w = i * math.pi / 4 + .2
        c, s = math.cos(w), math.sin(w)
        A.dazu(g, flaeche(lambda u, v, c=c, s=s: Vector((.20 + c * .98 * u - s * (v - .5) * .46 * math.sin(math.pi * min(1, u + .08)) ** .6, s * .98 * u + c * (v - .5) * .46 * math.sin(math.pi * min(1, u + .08)) ** .6, 2.08 + .42 * math.sin(u * 2.2) - .74 * u * u - .3 * abs(v - .5))), 12, 6, .05), F('blatt' if i % 2 else 'blatt3'), True)
    for w in (4.0, 5.2, 2.0):
        A.dazu(g, kugel((.20 + .15 * math.cos(w), .15 * math.sin(w), 1.98), (.12, .12, .13), 16), F('holz'), True)
    return g


def heuhaufen():
    g = Gruppe('heu')
    heu(g, 0, 0, .10, .85, .62, .78, 3)
    dicht(g, [(.62, -.30, .05), (.46, -.12, 1.25)], [.04, .04], 'holz2')
    for x in (-.1, 0, .1):
        dicht(g, [(.46 + x, -.12, 1.25), (.44 + x * 1.2, -.10, 1.50)], [.025, .015], 'grau')
    return g


def faesser():
    g = Gruppe('faesser')
    fass(g, -.34, .08, 1.5)
    fass(g, .36, .10, 1.5)
    fass(g, .02, -.36, 1.25)
    return g


def kistenturm():
    g = Gruppe('kisten')
    kiste(g, -.36, .06, .68, .06)
    kiste(g, .38, .08, .66, -.10)
    kiste(g, .02, .06, .60, .2, .68)
    return g


def blumen():
    g = Gruppe('blumen')
    for i in range(11):
        w, r = i * 2.4, .12 + .045 * i
        x, y, h = r * math.cos(w), r * math.sin(w) * .7, .30 + .05 * (i % 3)
        dicht(g, [(x, y, 0), (x, y, h)], [.025, .02], 'blatt')
        A.dazu(g, kugel((x, y, h), (.10, .09, .07), 14), F(('rot', 'gold', 'elfenbein')[i % 3]), True)
        A.dazu(g, kugel((x + .08, y, .10), (.12, .05, .05), 12, (0, -.5, 0)), F('blatt3'), True)
    return g


def schilf():
    g = Gruppe('schilf')
    for i in range(13):
        x, y, h = -.6 + .1 * i, .16 * math.sin(i * 2.3), .75 + .35 * math.sin(i * 1.7) ** 2
        dicht(g, [(x, y, 0), (x + .05 * math.sin(i), y, h * .6), (x + .14 * math.sin(i), y, h)], [.05, .042, .012], 'blatt' if i % 2 else 'blatt2')
        if i % 3 == 0:
            A.dazu(g, kugel((x + .14 * math.sin(i), y - .03, h), (.06, .06, .16), 14), F('holz2'), True)
    return g


def korb():
    g = Gruppe('korb')
    A.dazu(g, drehkoerper([(.30, 0), (.40, .22), (.44, .42)]), F('stroh2'), True)
    for z, r in ((.10, .345), (.25, .41), (.42, .44)):
        A.dazu(g, ring((0, 0, z), r, .045), F('holz3'), True)
    for i, (x, y) in enumerate(((-.2, 0), (.2, .02), (0, -.2), (0, .18), (0, 0))):
        A.dazu(g, kugel((x, y, .48 + .10 * (i == 4)), (.17, .17, .16), 18), F(('rot', 'gold', 'rot', 'olive', 'blatt3')[i]), True)
    return g


def truhe(auf=False):
    """Arche-Truhe: Holz und Gold, offen mit Schein und Ölzweigen."""
    g = Gruppe('truhe')
    block(g, [((0, 0, .36), (1.5, .92, .66), (0, 0, 0))], 'holz3', .05)
    block(g, [((x, 0, .37), (.17, 1.0, .72), (0, 0, 0)) for x in (-.68, .68)] + [((0, 0, .06), (1.62, 1.0, .13), (0, 0, 0)), ((0, -.02, .68), (1.62, 1.0, .11), (0, 0, 0))], 'gold', .035)
    if not auf:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), -.48 * math.cos(math.pi * u), .72 + .46 * math.sin(math.pi * u))), 30, 4, .07), F('dach'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, -.50 * math.cos(math.pi * i / 14), .72 + .50 * math.sin(math.pi * i / 14)) for i in range(15)], [.075] * 15, 'gold')
        for x in (-.72, .72):
            A.dazu(g, kugel((x, 0, .72), (.05, .46, .44)), F('dach2'), True)
    else:
        A.dazu(g, flaeche(lambda u, v: Vector((1.5 * (v - .5), .48 + .34 * math.sin(math.pi * u), .78 + .92 * u)), 30, 4, .07), F('dach'), True)
        for x in (-.68, 0, .68):
            dicht(g, [(x, .44 + .30 * math.sin(math.pi * i / 14), .76 + .94 * i / 14) for i in range(15)], [.075] * 15, 'gold')
        A.dazu(g, kugel((0, 0, .74), (.68, .40, .16)), A.mat('#ffd860', .4, leucht=1.6), True)
        for x, y, w, s in ((-.42, -.10, .5, .62), (.05, -.16, -.2, .75), (.44, -.05, .9, .6), (-.12, .16, 1.6, .6)):
            B.trage(g, (x, y, .98), s, w)
        licht('POINT', (0, -.1, 1.3), (0, 0, 0), 30, '#ffc040', .2)
    block(g, [((0, -.50, .60), (.30, .12, .34), (0, 0, 0))], 'gold', .05)
    A.dazu(g, kugel((0, -.57, .62), (.055, .03, .065)), F('nacht'), True)
    return g


def eine_kiste():
    g = Gruppe('kiste')
    kiste(g, 0, 0, .9, .35)
    return g


# Name: (Bau, Drehung, Art)
P = lambda *a, **k: (lambda b=False: mensch(*a, b=b, **k))
TIERE = {'affe': (affe, 14), 'pinguin': (pinguin, 18), 'schildkroete': (schildkroete, 48), 'fuchs': (fuchs, 42), 'hase': (hase, 26), 'schwein': (schwein, 40), 'flamingo': (flamingo, 62), 'panda': (panda, 12), 'krokodil': (krokodil, 52), 'huhn': (huhn, 50),
         'elefant': (B.elefant, 40), 'elefantin': (lambda: B.elefant(True), 40), 'giraffe': (B.giraffe, 46), 'zebra': (B.zebra, 48), 'loewe': (B.loewe, 40), 'loewin': (lambda: B.loewe(False), 42), 'schaf': (B.schaf, 40), 'widder': (lambda: B.schaf(5, True), 40)}
LEUTE = {'winker': (P('winken', 'rot', 'braun'), 8), 'jublerin': (P('jubeln', 'gelb', 'schwarz', 'mittel', frau=True), -6), 'traeger': (P('tragen', 'blau', 'braun', bart=True), 34), 'traegerin': (P('tragen', 'gruen', 'rot', frau=True), -30),
         'zimmermann': (P('haemmern', 'orange', 'grau', bart=True), 20), 'fegerin': (P('fegen', 'lila', 'blond', frau=True, tuch='creme'), 10), 'esser': (P('essen', 'tuerkis', 'schwarz', 'dunkel'), -12), 'angler': (P('angeln', 'gelb', 'braun', tuch='gruen'), 0),
         'ruferin': (P('rufen', 'rosa', 'braun', 'mittel', frau=True), 16), 'laeufer': (P('laufen', 'creme', 'schwarz', 'dunkel', bart=True), 44), 'laeuferin': (P('laufen', 'tuerkis', 'rot', frau=True, tuch='rosa'), 44), 'kind1': (P('laufen', 'orange', 'blond', kind=True), 44),
         'kind2': (P('jubeln', 'blau', 'schwarz', 'dunkel', kind=True), 0), 'kind3': (P('winken', 'gruen', 'rot', kind=True, frau=True), -10), 'schlaefer': (P('schlafen', 'rot', 'grau', bart=True), 6)}
DINGE = {'busch': (busch, 0), 'beerenbusch': (lambda: busch(2), 0), 'zelt1': (lambda: zelt('rot', 'creme'), 0), 'zelt2': (lambda: zelt('blau', 'gelb'), 0), 'zelt3': (lambda: zelt('gruen', 'creme'), 0), 'wagen': (wagen, 14), 'waesche': (waesche, -6), 'palme': (palme, 0),
         'heuhaufen': (heuhaufen, 0), 'faesser': (faesser, 0), 'kistenturm': (kistenturm, 0), 'blumen': (blumen, 0), 'schilf': (schilf, 0), 'korb': (korb, 0), 'olivenbaum': (B.baum, 0), 'zypresse': (B.zypresse, 0), 'felsen': (B.felsen, 0), 'laterne': (B.laterne, 0),
         'holzstapel': (B.holzstapel, -26), 'lagerfeuer': (B.lagerfeuer, 0), 'noah': (B.noah, 8), 'truhe': (truhe, 16), 'truheauf': (lambda: truhe(True), 16), 'kiste': (eine_kiste, 0)}


def kamera_fest():
    n = math.radians(22)
    hoch, weg = Vector((0, math.sin(n), math.cos(n))), Vector((0, -math.cos(n), math.sin(n)))
    m = hoch * ((FUSS[1] - GROSS / 2) / PX) - Vector(((FUSS[0] - GROSS / 2) / PX, 0, 0))
    A.kamera(tuple(m + weg * 30), tuple(m), ortho=GROSS / PX)


if __name__ == '__main__':
    ziel, proben = sys.argv[1], int(sys.argv[2])
    os.makedirs(ziel, exist_ok=True)
    alle = {**TIERE, **LEUTE, **DINGE}
    for n in sys.argv[3:] or alle:
        bau, dreh = alle[n]
        for bildnr in ('a',) if n in DINGE else ('a', 'b'):
            A.anfang(GROSS, GROSS, proben)
            o = bau(bildnr == 'b') if n in LEUTE else bau()
            if n in TIERE and bildnr == 'b':  # Augen zu
                augen = {A.mat(AUGE, .15).name, A.mat('#120a18', .12).name}
                for ob in bpy.data.objects:
                    if ob.type == 'MESH' and ob.data.materials and ob.data.materials[0].name in augen:
                        ob.scale.z *= .16
            o.setzen(0, 0, 0, dreh, o.leer.scale[0])
            if n == 'schlaefer':  # liegt im Gras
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
