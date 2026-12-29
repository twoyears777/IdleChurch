# Gemeindegarten (Selten): Gewächshaus mit Beeten, Bienenstock und viel zu vielen Zucchini.
from bau import *
from bau import _glatt
from landschaft import *
import zeichnen

BLICK = {1: ((0, -.4, 1.5), 6.6), 10: ((0, -.4, 2.1), 7.4)}


def farben():
    return dict(
        rahmen=stoff('#f7f1e2', .45, fleck=.03, lack=.3), rahmen2=stoff('#2f8f6b', .45, fleck=.05, lack=.3),
        gold=stoff('#ffc23a', .28, metall=.55, lack=.4), glas=glas('#d9f5f6', .13, .05, '#ffcf72', .26), hinten=glas('#c4ecec', .88, 0, '#ffd580', .92),
        ziegel=stoff('#c8573a', .8, var=.16, fleck=.06, skala=9, bump=.25), fuge=stoff('#e2c9a6', .9),
        stein=stoff('#d8cbb2', .85, var=.12, fleck=.08, bump=.3), erde=stoff('#6a4128', .95, fleck=.25, skala=14, bump=.9),
        brett=holz('#b9793f'), brettz=holz('#b9793f', 'z'), dunkel=holz('#8a5429', 'z'),
        blatt=stoff('#4fa83f', .55, var=.28), blatt2=stoff('#7cc443', .5, var=.25), blatt3=stoff('#2f8a45', .55, var=.25),
        tomate=stoff('#e8392b', .25, lack=.6), moehre=stoff('#ff8a24', .45, fleck=.08), blech=stoff('#5fb4c9', .35, metall=.35, lack=.3),
        rot=stoff('#d9412f', .35, lack=.5), gummi=stoff('#2b2b30', .7), metall=stoff('#9aa3ad', .35, metall=.7),
        topf=stoff('#cf6a3c', .7, fleck=.08), sonne=stoff('#ffc21f', .5, var=.12), kern=stoff('#6b3d1b', .9, bump=.8),
        rosa=stoff('#ff6f91', .5, var=.2), weiss=stoff('#fff8ec', .5, var=.05))


def zucchini(p, l, dreh_, F, dick=.15, m=None):
    """Dicke grüne Zucchini mit hellen Streifen und Stiel, Länge l, liegt in x-Richtung."""
    with ort(*p, dreh=dreh_[2], kipp=(dreh_[0], dreh_[1])), gruppe():
        r = [.04, dick * .8, dick, dick * 1.08, dick * 1.0, dick * .62]
        pts = [(-l / 2, 0, 0), (-l * .40, 0, .0), (-l * .15, 0, .015), (l * .18, 0, .015), (l * .40, 0, 0), (l * .49, 0, -.005)]
        rohr(pts, r, stoff('#3f8a35', .32, fleck=.14, skala=8, lack=.5), 24)
        for i in range(7):
            a = 2 * math.pi * i / 7 + .3
            q = [(x, (y + (rr + .002) * math.cos(a)), z + (rr + .002) * math.sin(a)) for (x, y, z), rr in zip(pts[1:-1], r[1:-1])]
            rohr(q, [.006, .016, .016, .006], stoff('#a5cf5e', .4), 6, fein=False)
        rohr([(l * .48, 0, 0), (l * .55, .01, .02), (l * .62, .0, .06)], [dick * .42, dick * .30, dick * .36], stoff('#8fb84a', .6), 8)


def salat(p, r, F, saat=0):
    q = random.Random(saat)
    li = []
    for ring_, (n, neig, l) in enumerate(((9, .25, 1.0), (8, .75, .85), (6, 1.6, .65), (4, 4, .45))):
        for i in range(n):
            a = 2 * math.pi * i / n + ring_ * .4 + q.uniform(-.1, .1)
            li.append(((p[0], p[1], p[2] + .02 + ring_ * .02), (math.cos(a), math.sin(a), neig), r * l, r * .75, -.35))
    with gruppe():
        laub(li, F['blatt2'])


def moehrenkraut(p, F, saat=0, sichtbar=True):
    q = random.Random(saat)
    with gruppe():
        dreh([(.005, -.12), (.06, .0), (.065, .05), (.03, .085)], F['moehre'], p, weich=True, seg=18)
        li = []
        for i in range(12):
            a = q.uniform(0, 6.3)
            li.append(((p[0], p[1], p[2] + .07), (math.cos(a) * .5, math.sin(a) * .5, 1), q.uniform(.22, .34), .06, .4))
        laub(li, F['blatt'])


def tomatenstock(p, h, F, saat=0):
    q = random.Random(saat)
    with ort(*p), gruppe():
        stange((0, 0, 0), (0, 0, h), .022, F['brettz'])
        rohr([(.02, 0, 0), (.05, -.02, h * .35), (-.03, -.02, h * .65), (.02, 0, h * .95)], [.018] * 4, F['blatt3'], 8)
        li = []
        for i in range(26):
            z = q.uniform(.15, 1) * h; a = q.uniform(0, 6.3)
            li.append(((.03 * math.cos(a), .03 * math.sin(a), z), (math.cos(a), math.sin(a), .5), q.uniform(.16, .24), .10, .7))
        laub(li, F['blatt'])
        for i in range(8):
            z = q.uniform(.22, .85) * h; a = q.uniform(3.4, 6.2)
            kugel((.13 * math.cos(a), .13 * math.sin(a), z), .058, F['tomate'], fein_=3)


def beet(p, g, F, dreh_=0):
    """Hochbeet aus Brettern mit Eckpfosten und Erde."""
    b, t, h = g
    with ort(*p, dreh=dreh_), gruppe():
        n = 2
        for i in range(n):
            z = h * (i + .5) / n
            for s in (-1, 1):
                kasten((0, s * t / 2, z), (b, .06, h / n - .012), F['brett'], .015)
                kasten((s * b / 2, 0, z), (.06, t, h / n - .012), holz('#b9793f', 'y'), .015)
        for sx in (-1, 1):
            for sy in (-1, 1):
                kasten((sx * b / 2, sy * t / 2, h * .53), (.10, .10, h * 1.10), F['dunkel'], .02)
        kasten((0, 0, h * .86), (b - .05, t - .05, .08), F['erde'], .03)


def sonnenblume(p, h, F, r=.23, dreh_=0, kipp=14, saat=0):
    q = random.Random(saat)
    with ort(*p, dreh=dreh_):
        with gruppe():
            rohr([(0, 0, 0), (.03, .02, h * .5), (0, 0, h * .92), (0, -.05, h)], [.035, .03, .026, .026], F['blatt3'], 10)
            laub([((0, 0, h * z), (math.cos(a), math.sin(a), .55), .30, .17, .55) for z, a in ((.25, -.4), (.38, 3.5), (.52, -1.0), (.62, 2.6), (.75, -.2))], F['blatt'])
        with ort(0, -.06, h, kipp=(90 - kipp, 0)), gruppe():
            for lage, (n, l, off) in enumerate(((17, 1.0, 0), (17, .85, .5))):
                laub([((r * .42 * math.cos(a), r * .42 * math.sin(a), .01 + lage * .02), (math.cos(a), math.sin(a), .12 + .15 * lage), r * .85 * l, r * .36, .2)
                      for a in (2 * math.pi * (i + off) / n for i in range(n))], F['sonne'])
            dreh([(r * .50, -.02), (r * .52, .03), (r * .36, .07), (.001, .075)], F['kern'], weich=True, seg=28)


def bienenstock(p, F, dreh_=0):
    with ort(*p, dreh=dreh_):
        for x in (-.2, .2):
            for y in (-.16, .16):
                with gruppe():
                    kasten((x, y, .10), (.07, .07, .22), F['dunkel'], .015)
        z = .20
        for i, (f, h) in enumerate((('#ffd34d', .26), ('#fff3d6', .24), ('#ffb52e', .24))):
            with gruppe():
                kasten((0, 0, z + h / 2), (.60, .50, h - .008), holz(f, 'x', tiefe=.10, var=.03), .025)
                kasten((0, -.262, z + h * .58), (.16, .03, .05), F['dunkel'], .01)
            z += h
        with gruppe():
            kasten((0, 0, z + .05), (.72, .62, .10), stoff('#4a90c2', .4, lack=.4), .03)
            kasten((0, -.30, .27), (.34, .14, .03), F['brett'], .01)
            kasten((0, -.255, .315), (.22, .02, .04), stoff('#3a2010', .9), .005)


def biene(p, s, dreh_=0):
    with ort(*p, dreh=dreh_, gross=s), gruppe():
        for i, (x, r) in enumerate(((-.16, .10), (-.07, .15), (.05, .17), (.16, .13))):
            kugel((x, 0, 0), (.09, r, r), stoff('#ffc928' if i % 2 else '#3a2412', .4, lack=.4), fein_=3)
        kugel((.27, 0, .02), .11, stoff('#3a2412', .4), fein_=3)
        for q in (-1, 1):
            kugel((.0, q * .13, .23), (.10, .17, .025), stoff('#e8f7ff', .2, leucht=.25), (q * 28, 0, q * 15), fein_=3)


def schubkarre(p, F, dreh_=0, voll=1):
    """Rote Schubkarre, überladen mit Zucchini."""
    with ort(*p, dreh=dreh_):
        with gruppe():
            # Wanne: unten schmal, oben breit
            def wanne(u, v):
                a = 2 * math.pi * u
                w = .72 + .28 * v
                e = 3.2
                c, s = math.cos(a), math.sin(a)
                x = .62 * w * math.copysign(abs(c) ** (2 / e), c); y = .40 * w * math.copysign(abs(s) ** (2 / e), s)
                return (x, y, .36 + .36 * v + (.05 * c if v > .5 else 0))
            flaeche(wanne, 64, 6, F['rot'], .03)
            kasten((0, 0, .375), (.82, .52, .04), F['rot'], .02)
            pts = [(.62 * math.copysign(abs(math.cos(a)) ** .62, math.cos(a)), .40 * math.copysign(abs(math.sin(a)) ** .62, math.sin(a)), .725 + .05 * math.cos(a)) for a in (2 * math.pi * i / 40 for i in range(41))]
            rohr(pts, .026, stoff('#b8321f', .3, lack=.5), 10)
        with gruppe():
            for s in (-1, 1):
                rohr([(.80, s * .10, .22), (.35, s * .22, .33), (-.45, s * .27, .36), (-1.02, s * .30, .52)], [.032] * 4, F['brett'], 12)
                rohr([(-.86, s * .295, .475), (-1.06, s * .302, .535)], [.045, .045], F['gummi'], 12, weich=False)
                rohr([(-.30, s * .26, .36), (-.42, s * .30, .02), (-.52, s * .30, .02)], [.026] * 3, F['metall'], 10)
        with ort(.80, 0, .22, kipp=(90, 0)), gruppe():
            reif((0, 0, 0), .165, .058, F['gummi'], seg=40)
            dreh([(.12, -.035), (.12, .035)], stoff('#ffd34d', .4, lack=.4), seg=28)
            dreh([(.035, -.07), (.035, .07)], F['metall'], seg=14)
        if voll:
            for q in ((-.18, -.12, .70, .95, 0, -6, 8, .15), (.12, .14, .72, .98, 0, 4, -10, .15), (-.10, .02, .90, 1.00, 0, -8, 24, .155), (.16, -.10, .93, .92, 0, 10, -16, .145),
                      (-.02, .02, 1.12, 1.42, 0, -9, 4, .225)):
                zucchini(q[:3], q[3], q[4:7], F, q[7])


def kiste(p, F, dreh_=0, n=5, saat=0, b=.72):
    """Obstkiste voller Zucchini."""
    q = random.Random(saat)
    with ort(*p, dreh=dreh_):
        with gruppe():
            for i in range(3):
                z = .06 + i * .115
                for s in (-1, 1):
                    kasten((0, s * .24, z), (b, .03, .095), F['brett'], .008)
                    kasten((s * (b / 2 - .015), 0, z), (.03, .46, .095), holz('#b9793f', 'y'), .008)
            for sx in (-1, 1):
                for sy in (-1, 1):
                    kasten((sx * (b / 2 - .05), sy * .21, .18), (.05, .05, .36), F['dunkel'], .008)
            kasten((0, 0, .02), (b, .48, .03), F['brett'], .008)
        for i in range(n):
            zucchini((q.uniform(-.03, .03), -.15 + .30 * (i % 3) / 2, .30 + .13 * (i // 3)), b * .92, (0, q.uniform(-5, 5), q.uniform(-7, 7)), F, .095)


def giesskanne(p, F, dreh_=0):
    with ort(*p, dreh=dreh_), gruppe():
        dreh([(.17, 0), (.18, .03), (.16, .30), (.165, .33)], F['blech'], weich=False, seg=36)
        reif((0, 0, .06), .178, .012, F['blech'], seg=36); reif((0, 0, .31), .165, .012, F['blech'], seg=36)
        rohr([(.14, 0, .10), (.28, 0, .20), (.40, 0, .38)], [.045, .035, .028], F['blech'], 14)
        dreh([(.028, 0), (.075, .07), (.07, .085)], F['blech'], (.39, 0, .37), (0, 42, 0), seg=24)
        rohr([(-.14, 0, .08), (-.30, 0, .18), (-.26, 0, .38), (-.05, 0, .47), (.11, 0, .33)], [.02] * 5, F['blech'], 12)


def topfpflanze(p, r, F, m='blatt', bluete=None, saat=0, h=1.0):
    q = random.Random(saat)
    with ort(*p):
        with gruppe():
            dreh([(r * .62, 0), (r * .85, r * 1.05), (r * 1.0, r * 1.05), (r * 1.02, r * 1.35), (r * .85, r * 1.35), (r * .82, r * 1.22)], F['topf'], seg=32)
            dreh([(.001, r * 1.2), (r * .84, r * 1.2)], F['erde'], seg=20)
        with gruppe():
            busch((0, 0, r * 1.35 + r * .75 * h), (r * 1.15, r * 1.15, r * 1.0 * h), F[m], saat, 70, r * .55, r * .32)
            if bluete:
                for i in range(12):
                    a, z = q.uniform(3.0, 6.6), q.uniform(-.1, .95)
                    s = math.sqrt(1 - z * z) if z < 1 else 0
                    kugel((r * 1.2 * s * math.cos(a), r * 1.2 * s * math.sin(a), r * 1.35 + r * .75 * h + z * r * h), r * .17, F[bluete], fein_=2, fein=False)


def rose(p, r, m, richtung=(0, -1, .2)):
    """Kleine Rosenblüte aus Blättern."""
    d = Vector(richtung).normalized(); x = d.orthogonal().normalized(); y = d.cross(x)
    li = []
    for k, (n, neig, l) in enumerate(((5, .35, 1), (5, 1.0, .85), (3, 2.4, .7))):
        for i in range(n):
            a = 2 * math.pi * i / n + k * .7
            li.append((Vector(p) + d * .01 * k, x * math.cos(a) + y * math.sin(a) + d * neig, r * l, r * .95, -.3))
    laub(li, m)


def lichterkette(a, b, n, durchhang, farben_=('#ffd76a',), r=.045):
    a, b = Vector(a), Vector(b)
    pts = [a.lerp(b, i / 12) - Vector((0, 0, durchhang * 4 * (i / 12) * (1 - i / 12))) for i in range(13)]
    with gruppe():
        rohr(pts, .010, stoff('#3a2a1c', .8), 6)
        for i in range(n):
            t = (i + .5) / n
            p = a.lerp(b, t) - Vector((0, 0, durchhang * 4 * t * (1 - t) + .05))
            kugel(p, (r, r, r * 1.25), leuchte(farben_[i % len(farben_)], 1.6), fein_=2, licht=True)


def gewaechshaus(F, W=3.5, L=3.3, stufe=1):
    """Giebel zeigt nach -y. Sockel aus Ziegeln, weißer Rahmen, Glas, innen Pflanzen und Lampen."""
    hs, hw, hf = .52, 1.92, 3.12     # Sockel, Traufe, First
    w, l = W / 2, L / 2
    q = random.Random(4)
    # Sockel: Mauerkern und einzelne Ziegel vorne/rechts
    with gruppe():
        kasten((0, 0, hs / 2), (W - .04, L - .04, hs), F['fuge'], .01, fein=False)
        reihen = 4
        for i in range(reihen):
            z = hs * (i + .5) / reihen
            for art in (0, 1):
                n = 9 if art == 0 else 8
                lg = (W if art == 0 else L) / n
                for k in range(n + (i % 2)):
                    u = -(W if art == 0 else L) / 2 + (k + (.5 if i % 2 == 0 else 0)) * lg
                    br = lg - .03 if (i % 2 == 0 or 0 < k < n) else lg / 2 - .03
                    if i % 2 and k == 0: u += lg / 4
                    if i % 2 and k == n: u -= lg / 4
                    if art == 0:
                        if abs(u) < .56 and stufe:
                            continue
                        kasten((u, -l, z), (br, .07, hs / reihen - .025), F['ziegel'], .014, seg=2, fein=False)
                    else:
                        kasten((w, u, z), (.07, br, hs / reihen - .025), F['ziegel'], .014, seg=2, fein=False)
        kasten((-w / 2 - .27, -l, hs + .03), (w - .50, .20, .07), F['stein'], .02); kasten((w / 2 + .27, -l, hs + .03), (w - .50, .20, .07), F['stein'], .02)
        kasten((w, 0, hs + .03), (.20, L + .1, .07), F['stein'], .02)
    # Boden innen
    kasten((0, 0, .03), (W - .1, L - .1, .06), F['stein'], .0, fein=False)
    # Glas
    kw = dict(glas=True, licht=True, fein=False)
    dach = math.hypot(w, hf - hw); wi = math.degrees(math.atan2(hf - hw, w))
    kh = dict(kw)
    kasten((-w + .02, 0, (hs + hw) / 2), (.015, L, hw - hs), F['hinten'], 0, **kh)
    kasten((w - .02, 0, (hs + hw) / 2), (.015, L, hw - hs), F['glas'], 0, **kw)
    for s in (-1, 1):
        kasten((s * w / 2, 0, (hw + hf) / 2), (dach, L, .015), F['glas' if s > 0 else 'hinten'], 0, (0, s * wi, 0), **(kw if s > 0 else kh))
    giebel = [(-w, hs), (w, hs), (w, hw), (0, hf), (-w, hw)]
    platte(giebel, .015, F['glas'], (0, -l + .02, 0), fase=0, **kw)
    platte(giebel, .015, F['hinten'], (0, l - .02, 0), fase=0, **kh)
    # Rahmen
    R, d = F['rahmen'], .085
    with gruppe():
        for sx in (-1, 1):
            for y in (-l, l):
                kasten((sx * w, y, (hs + hw) / 2 + .05), (.15, .15, hw - hs + .02), R, .03)
        for y in (-l, l):                          # Giebel: Traufbalken und Sprossen
            kasten((0, y, hw), (W + .05, .11, .12), R, .025)
            for x in ((-1.18, 1.18) if y < 0 else (-1.18, 0, 1.18)):
                hx = hw + (hf - hw) * (1 - abs(x) / w)
                kasten((x, y, (hs + hx) / 2), (d, .09, hx - hs), R, .02)
            for x in (-.60, 0, .60):
                hx = hw + (hf - hw) * (1 - abs(x) / w)
                kasten((x, y, (hw + hx) / 2), (d * .8, .08, hx - hw), R, .02)
            for s in (-1, 1):                      # Ortgang
                kasten((s * w / 2, y - .03 * (1 if y < 0 else -1), (hw + hf) / 2 + .03), (dach + .16, .13, .14), F['rahmen2'], .03, (0, s * wi, 0))
        for s in (-1, 1):                          # Seiten
            kasten((s * w, 0, hw), (.12, L + .05, .13), F['rahmen2'], .025)
            kasten((s * w, 0, (hs + hw) / 2 + .12), (.07, L, .06), R, .015)
            for i in range(1, 5):
                y = -l + L * i / 5
                kasten((s * w, y, (hs + hw) / 2), (.08, d, hw - hs), R, .02)
                kasten((s * w / 2, y, (hw + hf) / 2 + .02), (dach, d * .9, .07), R, .02, (0, s * wi, 0))
            for t in (.36, .70):
                kasten((s * w * (1 - t), 0, hw + (hf - hw) * t + .02), (.06, L, .06), R, .015, (0, s * wi, 0))
        # First mit Zierkugeln
        kasten((0, 0, hf + .06), (.16, L + .22, .13), F['rahmen2'], .04)
        for i in range(8):
            y = -l + L * (i + .5) / 8
            if stufe == 10 and abs(y) < .62:
                continue
            dreh([(.035, 0), (.05, .05), (.02, .09), (.03, .12), (.001, .20)], F['rahmen2'], (0, y, hf + .10), weich=True, seg=14)
    kreuz((0, -l - .02, hf + .06), .62, F['gold'])
    # Dachluke offen
    with ort(w * .52, .35, hw + (hf - hw) * .48 + .09, kipp=(0, wi - 24)), gruppe():
        for y in (-.30, .30):
            kasten((0, y, .06), (.72, .06, .06), R, .015)
        for x in (-.36, .36):
            kasten((x, 0, .06), (.06, .66, .06), R, .015)
        kasten((0, 0, .06), (.70, .60, .015), F['glas'], 0, **kw)
    # Doppeltür, ein Flügel offen
    with ort(0, -l - .02, 0):
        with gruppe():
            for s in (-1, 1):
                kasten((s * .55, 0, .92), (.12, .16, 1.84), F['rahmen2'], .03)
            kasten((0, 0, 1.86), (1.24, .17, .14), F['rahmen2'], .03)
            kasten((0, -.10, .045), (1.35, .42, .09), F['stein'], .03)
        for s, w_ in ((-1, 0), (1, -62)):
            with ort(s * .49, -.03, .10, dreh=w_), gruppe():
                b = .48
                for x in (.03, b - .03):
                    kasten((-s * x, 0, .85), (.075, .06, 1.68), R, .015)
                for z in (.04, .56, 1.10, 1.66):
                    kasten((-s * b / 2, 0, z), (b - .07, .05, .075), R, .015)
                kasten((-s * b / 2, 0, .30), (b - .06, .035, .48), F['rahmen2'], .01)
                kasten((-s * b / 2, 0, 1.12), (b - .06, .012, 1.05), F['glas'], 0, **kw)
                kugel((-s * (b - .04), -.06, .84), .035, F['gold'], fein_=2)
    # helle Schlieren auf dem Glas wie bei den anderen Fenstern
    schlier = glas('#ffffff', .42, 0)
    ks = dict(glas=True, fein=False)
    for t, y, b in ((.24, -.55, .20), (.24, -.18, .08), (.62, .62, .20), (.62, .98, .08)):
        x, z = w * (1 - t), hw + (hf - hw) * t + .03
        with ort(x, y, z, kipp=(0, wi)):
            platte([(-b / 2 - .12, -.26), (b / 2 - .12, -.26), (b / 2 + .12, .26), (-b / 2 + .12, .26)], .004, schlier, (0, 0, 0), (90, 0, 90), fase=0, **ks)
    for x, z, b in ((-1.42, 1.35, .16), (-1.24, 1.35, .06), (1.36, 1.55, .12)):
        platte([(x - b / 2 - .12, z - .3), (x + b / 2 - .12, z - .3), (x + b / 2 + .12, z + .3), (x - b / 2 + .12, z + .3)], .004, schlier, (0, -l - .0, 0), fase=0, **ks)
    # Innenleben
    innen(F, w, l, hs, hw, hf)


def innen(F, w, l, hs, hw, hf):
    q = random.Random(11)
    for s in (-1, 1):                              # Pflanztische links und rechts
        with gruppe():
            kasten((s * (w - .42), 0, hs + .18), (.62, 2 * l - .4, .06), F['brett'], .01, fein=False)
        for i in range(6):
            y = -l + .42 + i * (2 * l - .84) / 5
            topfpflanze((s * (w - .42), y, hs + .21), .15, F, ('blatt', 'blatt2', 'blatt3')[i % 3], (None, 'tomate', 'rosa', None, 'sonne', None)[(i + (s > 0) * 2) % 6], saat=i + 9 * s, h=1.35)
    for i, (x, y) in enumerate(((-.62, .5), (.62, .9), (-.5, 1.25))):
        tomatenstock((x, y, .05), 1.9, F, i)
    # Zitronenbaum hinten
    with ort(.05, 1.0, .05):
        with gruppe():
            rohr([(0, 0, 0), (.03, 0, .6), (0, 0, 1.3)], [.06, .05, .045], F['dunkel'], 10)
            busch((0, 0, 1.75), (.62, .55, .55), F['blatt3'], 5, 130, .22, .11)
            for i in range(10):
                a, z = q.uniform(3.2, 6.2), q.uniform(-.4, .7)
                kugel((.60 * math.cos(a) * math.sqrt(1 - z * z), .54 * math.sin(a) * math.sqrt(1 - z * z), 1.75 + .52 * z), (.06, .06, .075), F['sonne'], fein_=2, fein=False)
    # Hängelampen
    for x in (-.7, .7):
        zeichnen.licht('POINT', (x, -.2, 1.9), (x, -.2, 0), 55, '#ffe9b8', .35)
    for x, y in ((-.55, -.6), (.55, -.6), (0, .15)):
        z = 2.02
        with gruppe():
            stange((x, y, z + .1), (x, y, hw + (hf - hw) * (1 - abs(x) / w)), .010, F['metall'], 6)
            kugel((x, y, z), .085, leuchte('#ffe08a', 2.2, '#fff0b8'), fein_=3, licht=True)
            dreh([(.16, .05), (.06, .13), (.03, .16)], F['rahmen2'], (x, y, z), weich=True, seg=20, zu=False)


def gebaeude(stufe=1):
    leeren()
    F = farben()
    random.seed(3)
    gewaechshaus(F, stufe=stufe)
    W, L = 3.5, 3.3
    # Weg vor der Tür
    q = random.Random(2)
    with gruppe():
        for i, (x, y, r) in enumerate(((.02, -2.12, .30), (-.12, -2.52, .27), (.20, -2.80, .24), (.38, -2.38, .20))):
            dreh([(r * .96, 0), (r, .03), (r * .92, .06)], F['stein'], (x, y, 0), (0, 0, q.uniform(0, 60)), seg=9, gross=(1.1, .85, 1))
    # links: Hochbeet mit Salat, Möhren, Tomaten
    beet((-1.32, -2.42, 0), (1.55, .78, .40), F)
    for i, x in enumerate((-1.92, -1.55)):
        salat((x, -2.60, .37), .21, F, i); 
    salat((-1.18, -2.62, .37), .22, F, 7)
    for i in range(4):
        moehrenkraut((-.88 + (i % 2) * .16, -2.66 + (i // 2) * .20, .37), F, i)
    for i, x in enumerate((-1.90, -1.45, -1.02)):
        tomatenstock((x, -2.18, .36), .82, F, i + 20)
    # rechts vorne: die Schubkarre
    schubkarre((1.38, -2.62, 0), F, 14)
    giesskanne((-.32, -2.18, 0), F, 200)
    # rechte Seite: Bienenstock, Töpfe
    bienenstock((2.42, -.95, 0), F, 14)
    biene((2.45, -1.75, 1.45), .52, 150); biene((2.72, -1.0, 1.72), .45, 20); biene((1.95, -1.9, 1.22), .42, -30)
    for i, y in enumerate((-.25, .22, .70, 1.18)):
        topfpflanze((2.02, y, 0), .17, F, 'blatt', ('rosa', 'sonne', 'weiss', 'rosa')[i], i + 40)
    # Sonnenblumen links am Haus
    for i, (x, y, h) in enumerate(((-2.08, -1.52, 2.15), (-2.34, -1.75, 1.62))):
        sonnenblume((x, y, 0), h, F, .30, 12 - 8 * i, 10, i)
    if stufe == 10:
        ausbau(F)


def ausbau(F):
    """Ab Lv. 10: Glaslaterne auf dem First, Rosenbogen, Lichterketten, noch mehr Zucchini."""
    hf, l, w = 3.12, 1.65, 1.75
    kw = dict(glas=True, licht=True, fein=False)
    # Laterne
    with ort(0, 0, hf - .12, gross=.82):
        with gruppe():
            kasten((0, 0, .14), (1.05, 1.05, .20), F['rahmen2'], .04)
            for sx in (-1, 1):
                for sy in (-1, 1):
                    kasten((sx * .42, sy * .42, .60), (.10, .10, .75), F['rahmen'], .02)
            for s in (-1, 1):
                kasten((0, s * .42, .60), (.06, .06, .75), F['rahmen'], .015); kasten((s * .42, 0, .60), (.06, .06, .75), F['rahmen'], .015)
            kasten((0, 0, 1.0), (1.10, 1.10, .12), F['rahmen2'], .03)
        for s in (-1, 1):
            kasten((0, s * .42, .60), (.84, .015, .75), F['glas'], 0, **kw); kasten((s * .42, 0, .60), (.015, .84, .75), F['glas'], 0, **kw)
        kugel((0, 0, .62), .15, leuchte('#ffe08a', 2.2, '#fff0b8'), fein_=3, licht=True)
        with gruppe():
            dreh([(.60, 0), (.56, .12), (.42, .36), (.20, .56), (.001, .66)], F['rahmen2'], (0, 0, 1.05), weich=True, seg=48)
            for i in range(8):
                a = 2 * math.pi * i / 8 + .2
                rohr([(q * math.cos(a), q * math.sin(a), 1.055 + z) for q, z in ((.60, 0), (.56, .12), (.42, .36), (.20, .56), (.02, .66))], .022, F['rahmen'], 8)
            reif((0, 0, 1.07), .60, .035, F['gold'])
            stange((0, 0, 1.6), (0, 0, 2.02), .022, F['gold'])
            kugel((0, 0, 1.74), .06, F['gold'], fein_=3)
        # goldene Biene als Wetterfahne
        with ort(0, 0, 2.12, dreh=0), gruppe():
            kasten((0, 0, -.06), (.62, .03, .03), F['gold'], .01)
            dreh([(.001, 0), (.055, .01), (.001, .12)], F['gold'], (.30, 0, -.06), (0, 90, 0), seg=16)
            kugel((0, 0, .09), (.17, .09, .11), F['gold'], fein_=3); kugel((.18, 0, .11), .07, F['gold'], fein_=3)
            for s in (-1, 1):
                kugel((-.03, s * .07, .23), (.09, .03, .11), F['gold'], (s * 20, 20, 0), fein_=3)
    # Rosenbogen um die Tür
    with ort(0, -l - .30, 0):
        q = random.Random(8)
        pts = [(-.80, 0, 0), (-.80, 0, 1.2), (-.74, 0, 1.78), (-.42, 0, 2.18), (0, 0, 2.32), (.42, 0, 2.18), (.74, 0, 1.78), (.80, 0, 1.2), (.80, 0, 0)]
        with gruppe():
            rohr(pts, .045, F['rahmen'], 12); rohr([(x, .24, z) for x, y, z in pts], .045, F['rahmen'], 12)
        fein_ = _glatt(pts, 9)
        with gruppe():
            li = []
            for p in fein_:
                for _ in range(9):
                    a = q.uniform(0, 6.3)
                    d = Vector((q.uniform(-1, 1), q.uniform(-1.2, .3), q.uniform(-.4, 1)))
                    li.append((Vector(p) + Vector((q.uniform(-.07, .07), q.uniform(-.05, .28), q.uniform(-.06, .06))), d, q.uniform(.12, .19), .10, .3))
            laub(li, F['blatt3'])
        with gruppe():
            for i, p in enumerate(fein_[4:-4:3]):
                rose((p[0] + q.uniform(-.08, .08), -.08, p[2] + q.uniform(-.06, .08)), .115, F['rosa'] if i % 3 else F['weiss'], (q.uniform(-.4, .4), -1, q.uniform(0, .5)))
    # Lichterketten an Giebel und Seite
    lichterkette((-1.78, -1.78, 1.98), (0, -1.80, 3.20), 7, .16)
    lichterkette((0, -1.80, 3.20), (1.78, -1.78, 1.98), 7, .16)
    lichterkette((1.86, -1.75, 1.92), (1.86, 1.7, 1.92), 11, .18)
    # Kistenstapel
    kiste((2.30, -2.42, 0), F, 14, 6, 1); kiste((2.34, -2.38, .40), F, 24, 5, 2, .66)


def dorfkirche(p, s, dreh_=0):
    """Kleine Dorfkirche in der Ferne."""
    w, d = stoff('#fff3dc', .7, leucht=.12), stoff('#d9603f', .7, var=.05)
    with ort(*p, gross=s, dreh=dreh_), gruppe():
        kasten((0, 0, .5), (1.0, 1.6, 1.0), w, .02)
        platte([(-.62, .96), (.62, .96), (0, 1.62)], 1.7, d, (0, 0, 0), fase=.02)
        kasten((0, -.95, .85), (.56, .56, 1.7), w, .02)
        dreh([(.46, 1.68), (.001, 2.75)], d, (0, -.95, 0), (0, 0, 45), seg=4)
        kasten((0, -.95, 2.92), (.05, .05, .42), stoff('#ffc23a', .3, metall=.5), .01); kasten((0, -.95, 2.98), (.24, .05, .05), stoff('#ffc23a', .3, metall=.5), .01)
        platte(bogen(.24, .42), .04, stoff('#7a4f2c', .8), (0, -1.24, .0), fase=0)
        platte(bogen(.14, .30), .04, fenster_mat(), (0, -1.24, .85), fase=0)


def zaun(a, b, n, m, h=.62):
    """Weißer Lattenzaun von a nach b."""
    a, b = Vector(a), Vector(b)
    with gruppe():
        for z in (h * .32, h * .72):
            stange(a + Vector((0, .04, z)), b + Vector((0, .04, z)), .028, m, 8)
        w = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
        for i in range(n):
            q = a.lerp(b, (i + .5) / n)
            platte([(-.055, 0), (.055, 0), (.055, h * .86), (0, h), (-.055, h * .86)], .035, m, q, (0, 0, w), fase=.008)


def bohnen(p, F, h=1.7, saat=0):
    """Stangenbohnen: Zelt aus vier Stangen, dicht bewachsen."""
    q = random.Random(saat)
    with ort(*p):
        with gruppe():
            for k in range(4):
                a = rad(45 + 90 * k)
                stange((.36 * math.cos(a), .36 * math.sin(a), 0), (-.05 * math.cos(a), -.05 * math.sin(a), h), .022, F['dunkel'], 8)
        with gruppe():
            li = []
            for k in range(4):
                a = rad(45 + 90 * k)
                for i in range(34):
                    t = i / 34 * .92
                    r = .36 - .40 * t
                    d = a + q.uniform(-1.6, 1.6)
                    li.append(((r * math.cos(a), r * math.sin(a), h * t), (math.cos(d), math.sin(d), q.uniform(-.1, .6)), q.uniform(.13, .21), .11, .5))
            laub(li, F['blatt'])
            for i in range(14):
                k, t = q.randrange(4), q.uniform(.15, .85)
                a = rad(45 + 90 * k); r = .42 - .38 * t
                kugel((r * math.cos(a), r * math.sin(a) - .05, h * t), .042, F['tomate'], fein_=2, fein=False)


def hintergrund():
    """Draußen im Garten am Morgen: Beete und Obstbäume links und rechts, Dorfkirche auf dem Hügel, Mitte ruhig."""
    leeren()
    F = farben()
    random.seed(2)
    q = random.Random(3)
    himmel([(-1, '#ffe9b0'), (.0, '#ffedbd'), (.10, '#ffe3b4'), (.24, '#c9e6e8'), (.45, '#83cdf0'), (.9, '#4fb0e8')], 1.0)
    for x, y, z, s, k in ((-9.5, 60, 14.5, 3.6, 1), (11, 66, 17.5, 4.0, 2), (1.5, 75, 20.5, 2.8, 3), (24, 70, 12, 3.0, 4), (-25, 70, 19, 3.4, 5)):
        wolke((x, y, z), s, k, '#fff8ea')
    berg(80, 9.0, '#a9cfc0', 4, leucht=.45)
    berg(62, 6.4, '#97c78a', 7, leucht=.40)
    # Hügel mit Kirche
    def hoehe(x, y):
        return 2.6 * math.exp(-((x + 7.5) / 9) ** 2 - ((y - 30) / 9) ** 2) + 2.1 * math.exp(-((x - 11) / 9) ** 2 - ((y - 27) / 8) ** 2) + max(0, y - 14) * .035
    boden(hoehe, '#86c04f')
    dorfkirche((-6.0, 26.5, hoehe(-6.0, 26.5) - .05), 1.45, 14)
    for x, y, s in ((-9.4, 25, 1.0), (-3.6, 27, .9), (8.2, 25, 1.15), (10.6, 26, 1.3), (13.0, 25, 1.1), (5.9, 28, .9), (-12.0, 26, 1.2)):
        with ort(x, y, hoehe(x, y), gross=s), gruppe():
            stange((0, 0, 0), (0, 0, .7), .10, F['dunkel'], 8)
            kugel((0, 0, 1.35), (.80, .75, .92), stoff('#5da544', .9, fleck=.18, skala=4), fein_=3, linie=False)
    # Weg aus Trittsteinen
    platte([(-.95, -9), (.95, -9), (.42, 11), (-.42, 11)], .03, stoff('#e6cd99', .95, fleck=.10, skala=2.5), (0, 0, .02), (90, 0, 0), fase=0, linie=False)
    for i in range(13):
        y = -4.6 + i * 1.05
        with ort(q.uniform(-.14, .14), y, .03, dreh=q.uniform(-20, 20)), gruppe():
            dreh([(.40, 0), (.44, .035), (.40, .06)], F['stein'], kippen=(0, 0, 0), seg=9, gross=(1.15, .82, 1))
    # Zaun hinten
    W = stoff('#fff8ea', .6, var=.03)
    zaun((-7.5, 8.2, 0), (-1.0, 8.2, 0), 25, W, .95); zaun((1.0, 8.2, 0), (7.5, 8.2, 0), 25, W, .95)
    # Rosenbogen am Weg
    with gruppe():
        for y in (8.0, 8.35):
            rohr([(-.95, y, 0), (-.95, y, 1.7), (-.62, y, 2.28), (0, y, 2.48), (.62, y, 2.28), (.95, y, 1.7), (.95, y, 0)], .04, W, 10)
    with gruppe():
        li = []
        for i in range(210):
            t = i / 210
            a = math.pi * (t * 1.44 - .22)
            x, z = -.98 * max(-1, min(1, math.cos(a) * 1.05)), (1.62 + .85 * math.sin(a)) if 0 < a < math.pi else 1.62 * (1 - min(1, abs(a if a < 0 else a - math.pi) / .7))
            d = q.uniform(0, 6.3)
            li.append(((x, 8.15 + q.uniform(-.2, .2), z), (math.cos(d), -.5, math.sin(d)), q.uniform(.14, .22), .11, .4))
        laub(li, F['blatt'])
        for i in range(30):
            a = math.pi * (i + .5) / 30
            kugel((-1.0 * math.cos(a), 7.92, 1.62 + .87 * math.sin(a) + q.uniform(-.06, .06)), .085, F['rosa' if i % 3 else 'weiss'], fein_=3, fein=False)
    # Sonnenblumen vor dem Zaun
    for i, x in enumerate((-6.3, -5.5, -4.7, -3.9, -3.1, -2.3, 2.3, 3.1, 3.9, 4.7, 5.5, 6.3)):
        sonnenblume((x + q.uniform(-.1, .1), 7.7, 0), 1.75 + .35 * math.sin(i * 2.1), F, .33, q.uniform(-14, 14), 10, i)
    # Obstbäume
    apfel = stoff('#e8392b', .3, lack=.6)
    baum((-4.9, 4.6, 0), 1.85, F, 1, apfel); baum((5.0, 4.4, 0), 1.9, F, 2, F['sonne'], F['blatt2'])
    # Beete links und rechts, von hinten nach vorne
    for s in (-1, 1):
        beet((s * 2.75, 3.6, 0), (2.1, 1.0, .42), F); beet((s * 2.95, 1.1, 0), (2.2, 1.1, .42), F); beet((s * 3.05, -1.55, 0), (2.2, 1.2, .42), F)
    for i in range(4):
        salat((-3.45 + i * .47, 3.45, .42), .24, F, i)
    for x in (2.2, 2.75, 3.3):
        bohnen((x, 3.6, .38), F, 1.45, int(x * 10))
    for x in (-3.65, -2.95, -2.25):
        tomatenstock((x, 1.15, .40), 1.05, F, int(-x * 10))
    for i in range(6):
        moehrenkraut((2.2 + (i % 3) * .72, .85 + .45 * (i // 3), .40), F, i)
    for i in range(4):
        salat((2.35 + i * .48, -1.7, .42), .27, F, 20 + i)
    for i in range(3):
        busch((-3.7 + i * .68, -1.55, .62), (.34, .32, .30), F['blatt3'], 40 + i, 90, .17, .10)
        for k in range(8):
            a = q.uniform(3.3, 6.1)
            kugel((-3.7 + i * .68 + .30 * math.cos(a), -1.55 + .28 * math.sin(a), .62 + q.uniform(-.12, .2)), .05, F['tomate'], fein_=2, fein=False)
    bienenstock((-4.6, -.2, 0), F, 24)
    giesskanne((1.62, -.75, .0), F, 160)
    kiste((-1.75, 2.35, 0), F, 14, 5, 3, .72)
    # Gras und Blümchen
    for i in range(130):
        x, y = q.uniform(-7.5, 7.5), q.uniform(-4.5, 7.2)
        if abs(x) < 1.0 or (1.5 < abs(x) < 4.4 and any(abs(y - b) < .8 for b in (3.6, 1.1, -1.55))):
            continue
        gras((x, y, 0), F, 7, .20, i)
        if i % 3 == 0:
            kugel((x + .1, y - .05, .13), .055, F[('weiss', 'rosa', 'sonne')[i % 9 // 3]], fein_=2, fein=False)
    for x, y, s in ((-1.9, 6.0, .16), (2.0, 5.6, .15)):
        biene((x, y, 2.3), s, 30)
    zeichnen.welt('#e9f1ff', .62)
    zeichnen.licht('SUN', (-9, -5, 9), (0, 0, 0), 3.9, '#ffe2ae', .03)
    zeichnen.kamera((0, 4.0, 1.75), 0, ortho=False, brenn=33, von=(0, -8.4, 2.75))
