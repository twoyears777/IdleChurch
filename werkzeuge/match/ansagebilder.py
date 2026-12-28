# Bilder für die Ankündigung von DESERT (Go Lukas 28.12.2026: zeigen, was man im Spiel macht), alle aus Blender: die vier im Angriff,
# ihre Angriffe groß (Flutwelle, Hering, Hand, Krug mit Platscher) und die Stadtmauer von Jericho von vorne.
# Aufruf: python werkzeuge/match/ansagebilder.py kampf-mose|kampf-paulus|kampf-jakob|kampf-isaak|flut|wurf|hand|krug|platsch|jericho <Arbeitsordner> [Faktor]
# Danach: python werkzeuge/match/ansagepacken.py <Arbeitsordner>
import sys
TEIL, AUS = sys.argv[1], sys.argv[2]
FEIN = float(sys.argv[3]) if sys.argv[3:] else 1
sys.argv = [sys.argv[0], TEIL, AUS, '-']
import math, os, random
import bilder as B
from menuebilder import held
from figuren import *  # noqa
WASSER, SCHAUM = ('#35b9f2', .12, .18), ('#f2fcff', .5, .45)
nass = lambda w: mat(w[0], w[1], leucht=w[2])


def buehne(b, h, proben=40):
    leeren(); einstellen(int(b * FEIN), int(h * FEIN), proben); welt('#ffe9c4', .72)
    licht('SUN', (-4.5, -7, 8), (0, 0, 1), 3.0, '#fff0d0', .10); licht('SUN', (6, -5, 4), (0, 0, 1), .9, '#ffb070', .4)


# je Figur: Drehung, Standpunkt der Kamera (zur Seite, Höhe), Ziel (zur Seite, Höhe), Brennweite
KAMPF = {'mose': (-24, .2, .75, .16, 1.20, 78), 'paulus': (22, -.2, .75, .02, 1.12, 86), 'jakob': (-10, 0, .85, 0, 1.06, 86), 'isaak': (12, 0, .7, 0, 1.36, 74)}


def kampf(name):
    """Angriffspose von schräg unten, bis zu den Knien."""
    d, kx, kz, zx, zz, brenn = KAMPF[name]
    buehne(620, 720); kamera((kx, -5.4, kz), (zx, 0, zz), brenn=brenn); held(name, 'angriff', d); rendern(f'{AUS}/kampf-{name}.png')


def flut():
    """Brechende Welle von der Seite, rollt nach rechts. Links bis oben voll, damit dahinter die blaue Fläche weitergeht."""
    buehne(640, 1000); H = 10.0; kamera((0, -30, 0), (0, 0, 0), ortho=H)  # Bild 6,4 breit, 10 hoch; Mitte = 0
    g = Gruppe('flut'); q = random.Random(4)
    # Linie der Vorderseite von unten nach oben: läuft unten vor, höhlt sich in der Mitte aus und bricht oben nach vorne über
    linie = [(2.3, -5.6), (1.35, -4.6), (.45, -3.2), (-.15, -1.6), (-.25, 0), (.05, 1.4), (.75, 2.5), (1.65, 3.05), (2.25, 2.75), (2.45, 3.3), (2.1, 4.1), (1.2, 4.75), (0, 5.2), (-1.2, 5.6)]
    def spline(p, n=9):
        o = []
        for i in range(len(p) - 1):
            a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
            for k in range(n):
                t = k / n; o.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
        return o + [p[-1]]
    def platte(pkt, y, dick, stoff, kontur):
        n = len(pkt); v = [(x, y - dick / 2, z) for x, z in pkt] + [(x, y + dick / 2, z) for x, z in pkt]
        f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
        ob = M._netz('platte', v, f); g.dazu(ob, stoff, kontur, glatt=False)
    s = spline(linie); platte(s + [(-5, 5.6), (-5, -5.6)], 0, .8, nass(WASSER), .07)
    for k, (weg, farbe) in enumerate(((.75, '#5fd0fa'), (1.5, '#1f9be0'))):  # Streifen im Wasser, der Form nach
        st = [(x - weg - .10 * math.sin(i * .16 + k), z * (1 - .05 * k) - .1 * k) for i, (x, z) in enumerate(s)]; m = len(st) - 14
        g.dazu(rohr([(x, -.42, z) for x, z in st[4:m:4]], [.02] + [.13 - .02 * k] * (len(st[4:m:4]) - 2) + [.02]), mat(farbe, .2, leucht=.2), 0)
    for i in range(0, len(s), 3):  # Schaum an der Kante, oben an der Lippe am dicksten
        x, z = s[i]; dick = .16 + .30 * max(0, min(1, (z + 1.5) / 4.5)); g.dazu(kugel((x - .06, -.42 + q.uniform(-.1, .05), z), dick * q.uniform(.85, 1.25), 20), nass(SCHAUM), .055)
    for i in range(5): x, z = s[-60 + i * 7]; g.dazu(kugel((x - .45, -.55, z - .35), q.uniform(.22, .34), 20), nass(SCHAUM), .05)
    for x, z, r in ((2.35, 1.7, .17), (1.7, 1.2, .11), (2.5, .5, .10), (1.2, .1, .14), (2.1, -.9, .12), (1.45, -2.0, .16), (2.4, -2.7, .10), (2.55, 4.6, .12)): g.dazu(kugel((x, -.4, z), r, 16), nass(WASSER if r > .11 else SCHAUM), .045)
    rendern(f'{AUS}/flut.png')


def wurf():
    buehne(640, 200); kamera((0, -20, 0), (0, 0, 0), ortho=6.4); g = Gruppe('wurf')
    for p, r, f in (([(2.65, 0), (.55, 0), (-.9, 0), (-2.9, 0)], [.50, .47, .41, .04], '#8f5423'), ([(2.75, 0), (2.35, 0)], [.72, .72], '#5fae45'), ([(1.75, 0), (1.15, 0)], [.60, .60], '#fff0c8')): g.dazu(rohr([(x, 0, z) for x, z in p], r), mat(f, .8), .07)
    rendern(f'{AUS}/wurf.png')


def hand():
    """Jakobs Hand von vorne (Knopfbild „griff“) mit langem Ärmel, der unten aus dem Bild läuft."""
    buehne(560, 1100); kamera((0, -40 * math.cos(B.E), 40 * math.sin(B.E)), B.bildebene(.04, -.62), ortho=2.55); B.griff()
    g = Gruppe('aermel'); g.dazu(rohr([B.bildebene(.17, -.50), B.bildebene(.34, -.95), B.bildebene(.60, -2.3)], [.25, .27, .34]), mat('#d2452f', .8), KONTUR * 1.3); rendern(f'{AUS}/hand.png')


def topf():
    buehne(300, 300); kamera((0, -12, .9), (0, 0, 0), ortho=1.0); g = Gruppe('krug'); krug(g, (0, 0, -.40), 1.12); g.setzen(0, 0, 0, 0); rendern(f'{AUS}/krug-gross.png')


def platsch():
    """Zerplatzter Krug von oben: großer Wasserfleck mit Zacken, Schaum und Scherben. Die Mitte ist überall Wasser."""
    buehne(700, 700); kamera((0, 0, 20), (0, .0001, 0), ortho=7.0); g = Gruppe('platsch'); q = random.Random(8); n = 13; teile = [kugel((0, 0, .1), (2.0, 2.0, .45), 40)]
    for i in range(n):
        a = math.tau * i / n + q.uniform(-.09, .09); l = q.choice((2.35, 2.75, 3.05)); r = q.uniform(.20, .32)
        teile += [rohr([(1.4 * math.cos(a), 1.4 * math.sin(a), .2), (l * .8 * math.cos(a), l * .8 * math.sin(a), .2), (l * math.cos(a), l * math.sin(a), .2)], [.55, r * .75, r]), kugel((l * math.cos(a), l * math.sin(a), .2), r, 18)]
    g.dazu(T.verschmelzen(teile, .05, 3), nass(WASSER), .06)
    for i in range(16): a = math.tau * i / 16 + q.uniform(-.1, .1); r = q.uniform(1.45, 1.95); g.dazu(kugel((r * math.cos(a), r * math.sin(a), .5), q.uniform(.14, .32), 18), nass(SCHAUM), .045)
    for i in range(7): a = math.tau * i / 7 + .3; r = q.uniform(2.3, 3.0); g.dazu(quader((r * math.cos(a), r * math.sin(a), .75), (q.uniform(.4, .6), q.uniform(.28, .4), .12), .04, (q.uniform(-.4, .4), q.uniform(-.4, .4), q.uniform(0, 3))), mat('#e2502a', .6), .05)
    rendern(f'{AUS}/platsch.png')


def jericho():
    """Drei Stücke Stadtmauer von vorne, schon mit Rissen: Turm, Wand, Tor. Im Spiel steht jedes für sich und fällt einzeln."""
    for name, b, h in (('turm', 2.2, 4.6), ('wand', 2.0, 3.3), ('tor', 2.4, 3.7)):
        q = random.Random(len(name) + 3); rb, rh = b + .5, h + 1.1; buehne(int(rb * 150), int(rh * 150)); kamera((0, -30, h / 2 + 2.2), (0, 0, h / 2 + .1), ortho=max(rb, rh)); g = Gruppe(name); lh = .46; lagen = round(h / lh)
        for l in range(lagen):
            x = -b / 2 - (.0 if l % 2 else .30)
            while x < b / 2 - .05:
                w = q.uniform(.55, .80); l0, r0 = max(x, -b / 2), min(x + w, b / 2); x += w
                if r0 - l0 < .16: continue
                if name == 'tor' and l < 5:  # Steine enden an der Tür
                    if l0 > -.56 and r0 < .56: continue
                    if l0 < -.56 < r0: r0 = -.56
                    if l0 < .56 < r0: l0 = .56
                    if r0 - l0 < .08: continue
                g.dazu(quader(((l0 + r0) / 2, q.uniform(-.05, .02), (l + .5) * lh), (r0 - l0, 1.0, lh), .05, (0, 0, math.radians(q.uniform(-1.5, 1.5)))), mat(q.choice(['#ddd2bb', '#d2c5ab', '#e6dcc8', '#cdbf9f']), .9), .028)
        k = 3 if name != 'wand' else 2
        for i in range(k):
            if name == 'tor' and i == 1: continue
            g.dazu(quader(((i - (k - 1) / 2) * b / k * 1.04, -.05, lagen * lh + .24), (b / k * .66, 1.1, .52), .06, (0, math.radians(q.uniform(-7, 7)), 0)), mat('#eae1cd', .9), .034)
        if name == 'tor':
            g.dazu(quader((0, .15, 1.05), (1.20, .3, 2.25), .10), mat('#6b3f1f', .9), .034)
            for i in range(-1, 2): g.dazu(quader((i * .36, -.02, 1.05), (.07, .1, 2.1), .02), mat('#4a2a16', .9), 0)
            g.dazu(quader((0, -.42, 2.36), (1.6, .4, .34), .06), mat('#a8743c', .9), .034)
        def riss(p, d=.05): g.dazu(rohr([(x * b / 2, -.60, z * h) for x, z in p], [d * .4] + [d] * (len(p) - 2) + [d * .3], 6), mat('#4a2a16', 1), 0)
        riss([(.35, 1.0), (.10, .84), (.42, .70), (.18, .56), (.40, .42)]); riss([(-.75, .92), (-.45, .76), (-.72, .60), (-.50, .46)] if name != 'tor' else [(-.85, .80), (-.65, .66), (-.88, .50), (-.70, .34)], .04)
        if name != 'tor': riss([(.18, .56), (-.25, .44), (-.05, .28), (-.40, .10)]); riss([(.60, .34), (.40, .20), (.70, .06)], .04)
        rendern(f'{AUS}/jericho-{name}.png')


if TEIL.startswith('kampf-'): kampf(TEIL[6:])
else: {'flut': flut, 'wurf': wurf, 'hand': hand, 'krug': topf, 'platsch': platsch, 'jericho': jericho}[TEIL]()
