# Livestream (Sehr Selten): Studio mit Schüssel, Sendemast, Kabelsalat – und einem Bildschirm, auf dem das Mikro stumm ist.
from bau import *
from bau import _glatt
import zeichnen

BLICK = {1: ((0, -.4, 1.7), 6.6), 10: ((0, -.4, 2.2), 7.4)}
LILA, LILA2, NEON = '#6f4bd0', '#4b2f9e', '#b27bff'


def farben():
    return dict(
        putz=stoff('#f6eedd', .7, fleck=.03, bump=.12), lila=stoff(LILA, .42, fleck=.04, lack=.35), lila2=stoff(LILA2, .5, fleck=.05, lack=.2),
        latte=holz('#d2935a', 'z', var=.14), boden=holz('#b87a45', 'y'), stein=stoff('#cfc8bd', .8, fleck=.07, bump=.25),
        dunkel=stoff('#2c2a3a', .5, fleck=.05), schwarz=stoff('#23222c', .42, lack=.25), metall=stoff('#aeb6c2', .3, metall=.7),
        weiss=stoff('#fbf8f2', .35, lack=.4), gold=stoff('#ffc23a', .28, metall=.55, lack=.4), rot=stoff('#e5392f', .35, lack=.5),
        glas=glas('#e6f4ff', .05, .03, '#ffd98a', .30), neon=leuchte(NEON, .8, '#d0a2ff'), rotlicht=leuchte('#ff3b30', 1.6, '#ff5a48'),
        gummi=stoff('#26262b', .7), blatt=stoff('#4fa83f', .55, var=.28), topf=stoff('#f0e4d0', .6), kiste=stoff('#3c3a4c', .5, fleck=.06),
        kante=stoff('#c9ced6', .3, metall=.6))


def schuessel(p, r, F, dreh_=-20, hoch=38, pf=.5):
    """Satellitenschüssel auf Mast: innen hell, drei Streben zum Empfänger."""
    with ort(*p):
        with gruppe():
            stange((0, 0, 0), (0, 0, pf), .07, F['metall'], 20)
            kasten((0, 0, .04), (.42, .42, .08), F['kante'], .02)
            kugel((0, .02, pf), .12, F['metall'], fein_=3)
        with ort(0, 0, pf, dreh=dreh_, kipp=(90 - hoch, 0)):
            t = .30 * r
            with gruppe():
                # Profil als dünne Schale (außen und innen)
                aussen = [(r * x, t * x * x + .06) for x in (0, .2, .4, .6, .8, 1)]
                innen_ = [(r * x * .985, t * x * x + .10) for x in (1, .8, .6, .4, .2, 0)]
                dreh(aussen + innen_, F['weiss'], weich=False, seg=64, zu=False)
                reif((0, 0, t + .08), r, .035, F['lila'], seg=64)
                for x in (.42, .74):
                    reif((0, 0, t * x * x + .10), r * x, .009, stoff('#cfc9dc', .5), seg=56)
            with gruppe():
                f = r * 1.02
                for i in range(3):
                    a = 2 * math.pi * i / 3 + math.pi / 2
                    stange((r * .80 * math.cos(a), r * .80 * math.sin(a), t * .64 + .10), (0, 0, f), .022, F['metall'], 10)
                dreh([(.05, 0), (.10, .03), (.10, .16), (.06, .22)], F['rot'], (0, 0, f - .08), seg=24)


def sendemast(p, h, F, wellen=True):
    with ort(*p):
        with gruppe():
            b = .20
            ecken = [(b * math.cos(a), b * math.sin(a)) for a in (rad(90), rad(210), rad(330))]
            n = max(3, round(h / .34))
            for x, y in ecken:
                stange((x, y, 0), (x * .35, y * .35, h), .024, F['weiss'], 10)
            for i in range(n):
                z0, z1 = h * i / n, h * (i + 1) / n
                k0, k1 = 1 - .65 * z0 / h, 1 - .65 * z1 / h
                m = F['rot'] if i % 2 else F['weiss']
                for j in range(3):
                    a, c = ecken[j], ecken[(j + 1) % 3]
                    stange((a[0] * k0, a[1] * k0, z0), (c[0] * k1, c[1] * k1, z1), .016, m, 8, linie=False)
                    stange((a[0] * k1, a[1] * k1, z1), (c[0] * k1, c[1] * k1, z1), .016, m, 8, linie=False)
        with gruppe():
            stange((0, 0, h - .02), (0, 0, h + .22), .026, F['metall'], 10)
            kugel((0, 0, h + .28), .085, F['rotlicht'], fein_=3, licht=True)
        if wellen:   # Funkwellen als Neonbögen, zur Kamera gedreht
            with ort(0, 0, h + .28, dreh=28):
                for s in (-1, 1):
                    for i, r in enumerate((.24, .40, .56)):
                        with gruppe():
                            rohr([(s * r * math.cos(rad(w)), 0, r * math.sin(rad(w))) for w in range(-42, 43, 12)], .030, F['neon'], 12, licht=True)


def kamera_(F, tally=True):
    """Studiokamera, schaut nach -y."""
    with gruppe():
        kasten((0, .05, 0), (.26, .52, .30), F['schwarz'], .04)
        kasten((0, .10, .17), (.10, .34, .06), F['kante'], .02)
        rohr([(0, -.10, .16), (0, -.08, .27), (0, .20, .27), (0, .24, .16)], .024, F['schwarz'], 10)
        kasten((-.16, .02, .02), (.05, .26, .16), F['lila'], .015)
    with gruppe():
        for r, y0, y1, m in ((.115, -.21, -.32, 'schwarz'), (.135, -.32, -.42, 'dunkel'), (.155, -.42, -.52, 'schwarz')):
            stange((0, y0, 0), (0, y1, 0), r, F[m], 32)
        stange((0, -.515, 0), (0, -.53, 0), .120, stoff('#5a7fe0', .08, lack=1, leucht=.15), 32)
        kugel((-.045, -.52, .05), (.03, .012, .03), stoff('#ffffff', .2, leucht=1), fein_=2, fein=False)
    if tally:
        kugel((.09, -.16, .19), .038, F['rotlicht'], fein_=3, licht=True)
    with gruppe():
        kasten((.02, .38, .13), (.20, .04, .15), F['schwarz'], .015, (-18, 0, 0))


def kamera_stativ(p, F, dreh_=0, h=1.12, kipp=0):
    with ort(*p, dreh=dreh_):
        with gruppe():
            for i in range(3):
                a = rad(90 + 120 * i)
                x, y = math.cos(a), math.sin(a)
                stange((x * .06, y * .06, h - .22), (x * .25, y * .25, h * .42), .035, F['schwarz'], 12)
                stange((x * .24, y * .24, h * .45), (x * .42, y * .42, .02), .024, F['metall'], 12)
                kugel((x * .42, y * .42, .03), .042, F['gummi'], fein_=2)
            stange((0, 0, h - .45), (0, 0, h - .12), .035, F['metall'], 12)
            kugel((0, 0, h - .18), .075, F['schwarz'], fein_=3)
            stange((.02, .05, h - .16), (.18, .60, h - .34), .018, F['schwarz'], 8)
        with ort(0, 0, h, kipp=(kipp, 0)):
            kamera_(F)


def stummschild(p, b, h, F, dreh_=0, kipp=-6):
    """Flachbildschirm auf Rollwagen: Mikrofon, rot durchgestrichen."""
    with ort(*p, dreh=dreh_):
        with gruppe():   # Koffer mit Rollen
            kasten((0, .06, .30), (b * .80, .46, .42), F['kiste'], .02)
            for sx in (-1, 1):
                for z in (.10, .50):
                    kasten((sx * b * .40, -.17, z), (.10, .05, .08), F['kante'], .015)
                kasten((sx * b * .395, -.175, .30), (.035, .03, .40), F['kante'], .01)
                kugel((sx * b * .30, -.08, .06), (.045, .06, .06), F['gummi'], fein_=2)
            kasten((0, -.175, .52), (b * .80, .03, .035), F['kante'], .01)
            kasten((0, -.18, .30), (.22, .04, .10), F['kante'], .015)
            stange((0, .08, .5), (0, .08, .75), .05, F['metall'], 14)
        with ort(0, .02, .62 + h / 2, kipp=(kipp, 0)):
            with gruppe():
                kasten((0, 0, 0), (b, .10, h), F['schwarz'], .035)
            with gruppe():
                kasten((0, -.052, 0), (b - .10, .012, h - .10), bildschirm(), .0, licht=True)
            s = h * .82
            y = -.066
            w = leuchte('#ffffff', .9, '#ffffff')
            with ort(0, y, -s * .02), gruppe():
                r = s * .125
                kaps = [(r * math.cos(rad(a)), s * .24 + r * math.sin(rad(a))) for a in range(0, 181, 15)] + [(r * math.cos(rad(a)), -s * .02 + r * math.sin(rad(a))) for a in range(180, 361, 15)]
                platte(kaps, .02, w, fase=.004, licht=True)
                rohr([(s * .22 * math.cos(rad(a)), 0, -s * .01 + s * .22 * math.sin(rad(a))) for a in range(180, 361, 15)], s * .030, w, 8, licht=True)
                stange((0, 0, -s * .23), (0, 0, -s * .34), s * .030, w, 8, licht=True)
                stange((-s * .12, 0, -s * .345), (s * .12, 0, -s * .345), s * .032, w, 8, licht=True)
            with ort(0, y - .03, 0), gruppe():
                stange((-s * .34, 0, s * .36), (s * .34, 0, -s * .36), s * .050, leuchte('#ff3b30', 1.1, '#ff4a3c'), 12, licht=True)


def bildschirm():
    k = ('schirm',)
    from bau import _mat, _neu
    if k in _mat:
        return _mat[k]
    m, n, l, p = _neu(k)
    tc, sep, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Generated'], sep.inputs[0]); l.new(sep.outputs[2], r.inputs[0])
    e = r.color_ramp.elements
    e[0].color, e[1].color = lin('#3b2a9e'), lin('#3f8df0')
    l.new(r.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .85
    p.inputs['Base Color'].default_value = lin('#101020'); p.inputs['Roughness'].default_value = .25
    m['nacht'], m['nachtdicht'] = '#5a6cf0', 1.0
    return m


def kabel(pts, farbe, F, r=.032):
    with gruppe():
        rohr([(x, y, r + .012) if len(q) == 0 else (x, y, q[0]) for x, y, *q in pts], r, stoff(farbe, .4, lack=.4), 10, n=9)


def trommel(p, F, dreh_=0):
    with ort(*p, dreh=dreh_):
        with ort(0, 0, .30, kipp=(90, 0)):
            with gruppe():
                for z in (-.14, .14):
                    dreh([(.06, z - .015), (.27, z - .015), (.27, z + .015), (.06, z + .015)], F['rot'], seg=40)
                stange((0, 0, -.18), (0, 0, .18), .05, F['metall'], 14)
            with gruppe():
                for z in (-.09, -.03, .03, .09):
                    reif((0, 0, z), .19, .036, stoff('#ff9d2e', .45, lack=.3), seg=40)
        with gruppe():
            for y in (-.20, .20):
                rohr([(-.24, y, .02), (-.05, y, .30), (.0, y, .64), (.05, y, .30), (.24, y, .02)], .022, F['schwarz'], 8, weich=False)
            stange((0, -.20, .64), (0, .20, .64), .03, F['schwarz'], 10)


def buehne_innen(F, z0):
    """Durchs Fenster zu sehen, zur Kamera gedreht: kleine Bühne mit leuchtendem Kreuz, Pult, Gitarre."""
    kasten((-.1, 0, z0), (3.2, 2.6, .06), F['boden'], 0, fein=False)
    kasten((-1.62, 0, 1.25), (.03, 2.7, 2.0), stoff('#4b2f9e', .6, leucht=.2), 0, fein=False)
    with ort(-.82, -.24, z0, dreh=28):
        with gruppe():
            kasten((.35, .04, .9), (3.0, .05, 1.9), stoff('#5a3cc0', .6, leucht=.22), 0, fein=False)
            kasten((0, -.36, .09), (1.9, .74, .14), F['latte'], .02)
        for i, x in enumerate((-.86, -.74, -.62, .62, .74, .86)):
            kasten((x, 0, .92), (.045, .03, 1.42), leuchte('#ff7cc4' if i % 2 else '#7cbcff', 1.0, '#ff9ed6' if i % 2 else '#a5d0ff'), .01, licht=True, fein=False)
        with ort(0, -.02, .52), gruppe():
            kasten((0, 0, .46), (.13, .05, .92), leuchte('#ffe9a8', 1.3, '#fff3cf'), .015, licht=True)
            kasten((0, 0, .62), (.56, .045, .13), leuchte('#ffe9a8', 1.3, '#fff3cf'), .015, licht=True)
        with ort(.42, -.48, .16), gruppe():   # Pult mit Buch
            kasten((0, 0, .24), (.26, .20, .48), F['boden'], .02)
            kasten((0, -.03, .52), (.38, .28, .05), F['weiss'], .015, (16, 0, 0))
        with ort(-.42, -.46, .16), gruppe():   # Hocker mit Gitarre
            for sx in (-1, 1):
                stange((sx * .13, -.02, 0), (sx * .08, 0, .30), .02, F['schwarz'], 8)
            dreh([(.15, .30), (.15, .35)], F['schwarz'], seg=24)
            for z, r in ((.50, .15), (.69, .115)):
                stange((.0, -.06, z), (.0, -.13, z), r, stoff('#f09a3e', .3, lack=.8), 24)
            stange((0, -.12, .58), (0, -.135, .58), .05, F['dunkel'], 16)
            kasten((0, -.10, .96), (.05, .04, .42), F['boden'], .01)


def strahler(p, F, farbe, ziel=(0, -1, -.6), s=1.0):
    """Scheinwerfer mit Torblenden."""
    d = Vector(ziel).normalized(); p = Vector(p)
    with gruppe():
        stange(p - d * .14 * s, p + d * .10 * s, .105 * s, F['schwarz'], 22)
        stange(p + d * .10 * s, p + d * .15 * s, .13 * s, F['schwarz'], 22)
        stange(p + d * .145 * s, p + d * .165 * s, .108 * s, leuchte(farbe, 1.8, farbe), 22, licht=True)
        rohr([p + Vector((-.14 * s, 0, 0)), p + Vector((-.13 * s, 0, .17 * s)), p + Vector((.13 * s, 0, .17 * s)), p + Vector((.14 * s, 0, 0))], .018 * s, F['metall'], 8, weich=False)


def pflanze(p, r, F, saat=0):
    with ort(*p):
        with gruppe():
            dreh([(r * .7, 0), (r * .95, r * 1.7), (r * 1.05, r * 1.7), (r * 1.05, r * 1.9), (r * .85, r * 1.9)], F['topf'], seg=32)
        q = random.Random(saat)
        with gruppe():
            laub([((0, 0, r * 1.7), (math.cos(a), math.sin(a), h), r * l, r * .55, .5) for a, h, l in ((q.uniform(0, 6.3), q.uniform(.7, 3), q.uniform(2.2, 3.6)) for _ in range(20))], F['blatt'])


def haus(F, stufe):
    W, L, H = 3.5, 2.9, 2.35
    w, l = W / 2, L / 2
    fx0, fx1, fz0, fz1 = -1.48, .52, .42, 1.92      # großes Studiofenster
    tx0, tx1, tz1 = .80, 1.50, 1.82                  # Tür
    P = F['putz']
    # Sockel und Boden
    with gruppe():
        kasten((0, 0, .09), (W + .14, L + .14, .18), F['stein'], .03)
        kasten(((tx0 + tx1) / 2, -l - .26, .05), (.98, .42, .10), F['stein'], .03)
    # Front: Putz um Fenster und Tür herum
    d = .16
    with gruppe():
        y = -l + d / 2
        for x0, x1, z0, z1 in ((-w, fx0, .15, H), (fx0, fx1, .15, fz0), (fx0, fx1, fz1, H), (fx1, tx0, .15, H), (tx0, tx1, tz1, H), (tx1, w, .15, H)):
            kasten(((x0 + x1) / 2, y, (z0 + z1) / 2), (x1 - x0 + .002, d, z1 - z0 + .002), P, 0, fein=False)
    # Seite: senkrechte Holzlatten auf dunklem Grund
    with gruppe():
        kasten((w - .05, .02, (H + .15) / 2), (.10, L - .06, H - .15), F['dunkel'], 0)
        n = 17
        for i in range(n):
            yy = -l + .10 + (L - .16) * i / (n - 1)
            if 5 <= i <= 10:
                for z0, z1 in ((.18, .98), (1.72, H)):
                    kasten((w + .02, yy, (z0 + z1) / 2), (.07, .115, z1 - z0), F['latte'], .012)
            else:
                kasten((w + .02, yy, (H + .18) / 2), (.07, .115, H - .18), F['latte'], .012)
    kasten((-w + .06, .12, H / 2 + .1), (.10, L - .26, H - .2), P, 0)
    kasten((0, l - .05, H / 2 + .1), (W - .02, .10, H - .2), P, 0)
    # Seitenfenster
    with ort(w + .03, -l + .10 + (L - .16) * 7.5 / 16, 1.35, dreh=90), gruppe():
        fenster(1.02, .66, F, 2)
    # Dach mit lila Attika
    with gruppe():
        kasten((0, 0, H + .02), (W, L, .10), stoff('#8f8a99', .8, fleck=.06), 0)
        for s in (-1, 1):
            kasten((0, s * l, H + .10), (W + .20, .20, .42), F['lila'], .035)
            kasten((s * w, 0, H + .10), (.20, L - .19, .42), F['lila'], .0)
        for s in (-1, 1):
            kasten((0, s * l, H + .33), (W + .28, .28, .06), F['weiss'], .02)
            kasten((s * w, 0, H + .33), (.28, L - .27, .06), F['weiss'], .0)
    # Neonstreifen unter der Attika
    with gruppe():
        stange((-w - .02, -l - .10, H - .14), (w + .06, -l - .10, H - .14), .026, F['neon'], 10, licht=True)
        stange((w + .10, -l - .06, H - .14), (w + .10, l, H - .14), .026, F['neon'], 10, licht=True)
    # Fensterrahmen und Glas
    with gruppe():
        y = -l - .02
        for x in (fx0, fx1):
            kasten((x, y, (fz0 + fz1) / 2), (.10, .16, fz1 - fz0 + .10), F['lila2'], .02)
        for z in (fz0, fz1):
            kasten(((fx0 + fx1) / 2, y - .01, z), (fx1 - fx0 + .12, .18, .10), F['lila2'], .02)
        kasten(((fx0 + fx1) / 2, y - .06, fz0 - .06), (fx1 - fx0 + .26, .26, .07), F['weiss'], .02)
        for x in (fx0 + (fx1 - fx0) / 3, fx0 + 2 * (fx1 - fx0) / 3):
            kasten((x, y + .02, (fz0 + fz1) / 2), (.05, .07, fz1 - fz0), F['lila2'], .012)
    kasten(((fx0 + fx1) / 2, -l + .03, (fz0 + fz1) / 2), (fx1 - fx0, .012, fz1 - fz0), F['glas'], 0, glas=True, licht=True, fein=False)
    sl = glas('#ffffff', .40, 0)
    for x, b in ((-1.22, .17), (-1.03, .06), (.18, .13)):
        platte([(x - b / 2 - .12, .75), (x + b / 2 - .12, .75), (x + b / 2 + .12, 1.45), (x - b / 2 + .12, 1.45)], .004, sl, (0, -l + .01, 0), fase=0, glas=True, fein=False)
    buehne_innen(F, .30)
    zeichnen.licht('POINT', (-.2, -1.25, 1.75), (0, 0, 0), 38, '#ffe9d0', .2)
    zeichnen.licht('POINT', (-1.15, -1.25, 1.55), (0, 0, 0), 30, '#fff0e4', .2)
    # Tür
    with ort((tx0 + tx1) / 2, -l, .10):
        b, h = tx1 - tx0, tz1 - .10
        with gruppe():
            for s in (-1, 1):
                kasten((s * b / 2, -.02, h / 2), (.10, .20, h + .06), F['lila2'], .02)
            kasten((0, -.03, h), (b + .10, .22, .10), F['lila2'], .02)
        with gruppe():
            kasten((0, .02, h / 2), (b - .08, .07, h - .06), F['lila'], .02)
            kasten((.02, -.03, h * .64), (b * .50, .03, h * .46), fenster_mat(), .015, licht=True)
            stange((-b * .32, -.09, h * .32), (-b * .32, -.09, h * .62), .024, F['gold'], 12)
    # rote Aufnahme-Lampe über der Tür
    with ort((tx0 + tx1) / 2, -l - .10, 2.02), gruppe():
        kasten((0, .02, 0), (.52, .14, .24), F['schwarz'], .04)
        kasten((0, -.055, 0), (.43, .03, .16), F['rotlicht'], .02, licht=True)
        kugel((0, -.075, 0), (.05, .02, .05), leuchte('#ffffff', 1.2, '#ffffff'), fein_=3, licht=True)
    # rundes Play-Schild über dem Fenster
    with ort(-.48, -l - .16, H + .40):
        with ort(kipp=(90, 0)):
            with gruppe():
                dreh([(.50, -.06), (.50, .06)], F['weiss'], seg=56)
                reif((0, 0, .06), .50, .045, F['gold'], seg=64)
                dreh([(.44, .061), (.44, .075)], F['lila'], seg=56)
                reif((0, 0, .075), .375, .022, F['neon'], seg=56, licht=True)
        with gruppe():
            r = .22
            platte([(-r * .60, -r * .95), (r * 1.05, 0), (-r * .60, r * .95)], .05, leuchte('#fff6dc', 1.0, '#fff1c4'), (0, -.09, 0), fase=.015, licht=True)
    kreuz((1.15, -l - .02, H + .36), .74, F['gold'])


def fenster(b, h, F, n=2):
    """Fenster mit blauem Glas, Mitte bei (0,0,0), schaut nach -y."""
    kasten((0, .0, 0), (b, .04, h), fenster_mat(), 0, licht=True)
    for x in (-b / 2, b / 2):
        kasten((x, -.03, 0), (.08, .12, h + .08), F['weiss'], .015)
    for z in (-h / 2, h / 2):
        kasten((0, -.035, z), (b + .08, .13, .08), F['weiss'], .015)
    for i in range(1, n):
        kasten((-b / 2 + b * i / n, -.03, 0), (.045, .06, h), F['weiss'], .01)
    sl = glas('#ffffff', .45, 0)
    platte([(-b * .34, -h * .32), (-b * .24, -h * .32), (-b * .12, h * .32), (-b * .22, h * .32)], .004, sl, (0, -.03, 0), fase=0, glas=True, fein=False)


def gebaeude(stufe=1):
    leeren()
    F = farben()
    random.seed(5)
    haus(F, stufe)
    W, L, H = 3.5, 2.9, 2.35
    if stufe == 1:
        schuessel((.95, .10, H + .06), .86, F, 4, 36, .62)
        sendemast((-1.22, .55, H + .06), 1.55, F)
        with gruppe():   # Klimakasten
            kasten((-.15, .75, H + .26), (.60, .50, .40), F['kante'], .03)
    else:
        ausbau(F, H)
    # davor: Kamera, Bildschirm, Kabelsalat
    if stufe == 1:
        kamera_stativ((-1.72, -2.35, 0), F, 118, 1.10)
    stummschild((1.30, -2.32, 0), 1.42, .92, F, 10)
    kabel([(1.15, -1.80, .10), (1.05, -2.0), (.55, -1.95), (.15, -2.25), (.45, -2.62), (.80, -2.40), (.45, -2.10), (-.10, -2.45), (-.60, -2.75), (-1.0, -2.45), (-1.5, -2.40), (-1.66, -2.30, .5)], '#ff8a24', F)
    kabel([(.95, -1.80, .10), (.70, -2.15), (.10, -2.0), (-.45, -2.15), (-.30, -2.62), (.15, -2.72), (.30, -2.38), (-.15, -2.10), (-.75, -2.10), (-1.0, -2.75), (-.55, -2.98), (0, -2.90), (.55, -2.85), (.95, -2.45)], '#23a7d8', F)
    kabel([(1.35, -1.80, .10), (1.10, -2.05), (.35, -2.40), (-.35, -2.32), (-.80, -2.42), (-.95, -2.15), (-.55, -1.95), (-.2, -2.25)], '#2b2b33', F)
    trommel((-.62, -2.02, 0), F, 24)
    pflanze((2.05, -1.45, 0), .20, F, 3)
    if stufe == 1:
        pflanze((2.02, -.85, 0), .16, F, 5)


def drohne(p, F, dreh_=0, s=1.0):
    with ort(*p, dreh=dreh_, gross=s, kipp=(8, 6)):
        with gruppe():
            kugel((0, 0, 0), (.24, .20, .10), F['weiss'], fein_=4)
            kugel((0, -.16, -.03), .06, F['schwarz'], fein_=3)
            for a in (45, 135, 225, 315):
                x, y = math.cos(rad(a)), math.sin(rad(a))
                stange((x * .15, y * .12, .02), (x * .42, y * .38, .06), .026, F['lila'], 10)
                stange((x * .42, y * .38, .02), (x * .42, y * .38, .12), .042, F['schwarz'], 14)
        for i, a in enumerate((45, 135, 225, 315)):
            x, y = .42 * math.cos(rad(a)), .38 * math.sin(rad(a))
            with gruppe():
                dreh([(.21, .125), (.21, .14)], glas('#e8f2ff', .55, 0), (x, y, 0), seg=32, glas=True)
            kugel((x, y, .0), .03, leuchte('#6dff9c' if i < 2 else '#ff5a48', 2, '#7dffa6' if i < 2 else '#ff6a58'), fein_=2, licht=True)


def kran(p, F):
    """Kamerakran: Sockel, langer Arm, Kamera oben links, Gegengewicht."""
    with ort(*p):
        with gruppe():
            for i in range(3):
                a = rad(90 + 120 * i)
                stange((0, 0, .45), (.42 * math.cos(a), .42 * math.sin(a), .04), .035, F['schwarz'], 12)
                kugel((.42 * math.cos(a), .42 * math.sin(a), .05), .06, F['gummi'], fein_=2)
            stange((0, 0, .30), (0, 0, .95), .055, F['metall'], 16)
            kugel((0, 0, .97), .10, F['lila'], fein_=3)
        a, b = Vector((.55, .10, .62)), Vector((-.62, -.05, 2.30))
        with gruppe():
            stange(a, b, .045, F['weiss'], 12)
            stange(a + Vector((0, 0, .16)), b + Vector((.02, 0, .06)), .020, F['metall'], 8)
            for i in range(6):
                t = (i + .5) / 6
                q = a.lerp(b, t)
                stange(q, q + Vector((0, 0, .15 - .09 * t)), .014, F['metall'], 6)
        with gruppe():
            for i in range(3):
                q = a + Vector((-.02 + i * .075, .0, -.02 - i * .03))
                stange(q - Vector((.03, 0, -.02)), q + Vector((.03, 0, -.02)), .15, F['rot'] if i == 1 else F['schwarz'], 26)
        with ort(b.x - .04, b.y, b.z - .22, dreh=62, kipp=(-12, 0)):
            kamera_(F)


def ausbau(F, H):
    """Ab Lv. 10: Regieturm mit Glasband, zwei Schüsseln, Scheinwerferbrücke, Kamerakran, Drohne."""
    # Regieturm rechts hinten
    with ort(.72, .45, H + .06):
        b, t, h = 1.75, 1.55, 1.18
        with gruppe():
            kasten((0, 0, h / 2), (b, t, h), F['putz'], .03)
            kasten((0, 0, h + .10), (b + .22, t + .22, .24), F['lila'], .035)
            kasten((0, 0, h + .24), (b + .28, t + .28, .06), F['weiss'], .02)
        with ort(0, -t / 2 - .01, .62), gruppe():
            fenster(b - .36, .56, F, 3)
        with ort(b / 2 + .01, 0, .62, dreh=90), gruppe():
            fenster(t - .36, .56, F, 3)
        with gruppe():
            stange((-b / 2 - .06, -t / 2 - .08, h - .06), (b / 2 + .08, -t / 2 - .08, h - .06), .024, F['neon'], 10, licht=True)
            stange((b / 2 + .08, -t / 2 - .04, h - .06), (b / 2 + .08, t / 2, h - .06), .024, F['neon'], 10, licht=True)
        schuessel((.22, .05, h + .24), .80, F, 6, 36, .55)
    schuessel((-.35, .90, H + .06), .50, F, -24, 34, .55)
    sendemast((-1.25, .60, H + .06), 1.75, F)
    # Scheinwerfer auf der Attika
    for x, f in ((-1.45, '#ff7ac8'), (.38, '#6fd0ff')):
        strahler((x, -1.62, H + .58), F, f, (.10 if x < 0 else -.15, -1, -.35), 1.25)
    kran((-1.72, -2.35, 0), F)
    drohne((-2.05, -1.35, 3.35), F, 20, 1.05)


def hintergrund():
    """Im Studio: Bühne mit leuchtendem Kreuz und Lichtstäben, links Kamera, rechts Regieplatz, Mitte vorne frei."""
    leeren()
    F = farben()
    random.seed(2)
    q = random.Random(4)
    # Dielenboden
    for i in range(-14, 14):
        kasten((i * .34 + .17, -1.0, -.05), (.33, 11, .10), holz('#b9743f', 'y', lack=.35), .012, fein=False)
    kasten((0, -1.0, -.13), (12, 11, .06), F['dunkel'], 0)
    kasten((0, -1.0, 5.3), (12, 11, .1), stoff('#2c1d52', .9), 0, fein=False)      # dunkle Decke mit Balken
    for y in (2.2, .2, -1.8):
        kasten((0, y, 5.1), (12, .25, .35), stoff('#3a2869', .9), .03)
    # Rückwand: Holzlamellen in der Mitte, Akustikpolster an den Seiten
    for i in range(33):
        x = -2.0 + i * .125
        kasten((x, 3.1, 2.6), (.085, .10, 5.2), holz('#a9622f', 'z'), .015)
    kasten((0, 3.2, 2.6), (12, .10, 5.4), stoff('#3b2466', .8), 0)
    for s in (-1, 1):
        for i in range(3):
            for j in range(6):
                f = ('#6b45c4', '#5a38ae', '#7c57d6')[(i * 2 + j) % 3]
                with ort(s * (2.55 + i * .92), 3.08, .45 + j * .92), gruppe():
                    kasten((0, 0, 0), (.88, .16, .88), stoff(f, .9, fleck=.05), .06)
                    for k in range(-1, 2):
                        kasten((k * .24, -.09, 0), (.035, .03, .80), stoff('#4b2f96', .9), .01)
    # Seitenwände
    for s in (-1, 1):
        kasten((s * 4.7, -1, 2.6), (.1, 9, 5.4), stoff('#e8cfa8', .8, fleck=.04), 0)
        for i in range(5):
            with ort(s * 4.62, 2.1 - i * 1.25, 1.9), gruppe():
                kasten((0, 0, 0), (.12, .95, 2.5), stoff('#7c57d6' if i % 2 else '#c98a4e', .9, fleck=.05), .05)
    # Bühne in zwei Stufen, Kante mit Lichtleiste
    for z, b, t, y in ((.11, 5.4, 2.6, 1.75), (.33, 4.2, 1.7, 2.15)):
        with gruppe():
            kasten((0, y, z), (b, t, .22), holz('#c07a42', 'x', lack=.3), .02)
            kasten((0, y - t / 2 - .012, z + .02), (b - .1, .02, .05), leuchte('#ffb45e', 1.3), .005)
    # leuchtendes Kreuz
    with ort(0, 2.98, 1.15), gruppe():
        kasten((0, .02, .95), (.42, .04, 2.06), F['lila2'], .02); kasten((0, .02, 1.32), (1.42, .04, .42), F['lila2'], .02)
        kasten((0, -.03, .95), (.26, .06, 1.90), leuchte('#ffdf9a', 1.02), .02); kasten((0, -.03, 1.32), (1.26, .058, .26), leuchte('#ffdf9a', 1.02), .02)
    zeichnen.licht('POINT', (0, 2.45, 2.4), (0, 0, 0), 90, '#ffdf9c', .4)
    # Lichtstäbe
    for s in (-1, 1):
        for i, (x, hh, f) in enumerate(((1.25, 2.7, '#ff8ccb'), (1.55, 2.2, '#b98cff'), (1.85, 2.9, '#ffb36b'))):
            with gruppe():
                kasten((s * x, 2.72, .47), (.16, .16, .06), F['schwarz'], .01)
                stange((s * x, 2.72, .50), (s * x, 2.72, .50 + hh), .038, leuchte(f, 1.15), 12)
        zeichnen.licht('POINT', (s * 1.6, 2.2, 1.6), (0, 0, 0), 40, '#ff9ed0', .3)
    # Instrumente: E-Piano, Hocker mit Gitarre, Mikrofonständer
    with ort(-1.35, 1.95, .44, dreh=12):
        with gruppe():
            kasten((0, 0, .72), (1.15, .34, .13), F['schwarz'], .025); kasten((0, -.10, .79), (1.02, .16, .02), F['weiss'], .003)
            for i in range(14):
                if i % 7 not in (2, 6):
                    kasten((-.47 + i * .072, -.07, .805), (.032, .10, .02), F['schwarz'], .003)
        with gruppe():
            for sx in (-1, 1):
                stange((sx * .4, -.14, 0), (-sx * .3, .10, .66), .024, F['metall'], 8)
    with ort(1.45, 2.0, .44, dreh=-14):
        with gruppe():
            for sx in (-1, 1):
                stange((sx * .22, -.08, 0), (sx * .14, 0, .52), .026, F['holz'] if 'holz' in F else F['latte'], 8)
            dreh([(.21, .50), (.21, .57)], F['latte'], seg=28)
        with ort(0, -.10, .58, kipp=(-8, 6)), gruppe():
            for z, r in ((.25, .26), (.60, .20)):
                stange((0, .05, z), (0, -.07, z), r, stoff('#ef9a3f', .25, lack=.8), 36)
            stange((0, -.06, .40), (0, -.078, .40), .085, F['dunkel'], 24)
            kasten((0, -.05, 1.05), (.075, .05, .75), F['dunkel'], .015); kasten((0, -.05, 1.48), (.12, .05, .18), F['latte'], .02)
    with ort(0, 1.65, .44), gruppe():
        dreh([(.17, 0), (.16, .04), (.02, .06)], F['schwarz'], seg=28)
        stange((0, 0, .04), (0, 0, 1.18), .018, F['metall'], 10)
        stange((0, 0, 1.18), (0, -.06, 1.32), .035, F['schwarz'], 14); kugel((0, -.075, 1.36), .062, F['metall'], fein_=3)
    # Traverse mit Scheinwerfern
    with gruppe():
        for y, z in ((.95, 3.75), (1.25, 3.75), (1.10, 3.98)):
            stange((-4.6, y, z), (4.6, y, z), .035, F['metall'], 10)
        for i in range(36):
            x = -4.5 + i * .25
            stange((x, .95, 3.75), (x + .125, 1.10, 3.98), .014, F['metall'], 6, linie=False); stange((x + .125, 1.10, 3.98), (x + .25, 1.25, 3.75), .014, F['metall'], 6, linie=False)
    for x, f in ((-2.7, '#ff9ad2'), (-1.35, '#ffd08a'), (1.35, '#ffd08a'), (2.7, '#a9b6ff')):
        strahler((x, .92, 3.45), F, f, (-x * .18, -.55, -1), 1.75)
    # links vorne: große Studiokamera auf Stativ, schaut zur Bühne
    with ort(-2.55, -.95, 0, dreh=0):
        kamera_stativ((0, 0, 0), F, 152, 1.55)
    # rechts vorne: Regiepult mit zwei Bildschirmen
    with ort(2.95, -.45, 0, dreh=-34):
        with gruppe():
            kasten((0, 0, .80), (1.75, .75, .08), F['latte'], .02)
            for sx in (-1, 1):
                kasten((sx * .78, 0, .39), (.08, .62, .78), F['dunkel'], .02)
        for sx, bild in ((-.42, 0), (.44, 1)):
            with ort(sx, .14, .84, dreh=-sx * 24):
                with gruppe():
                    stange((0, .05, 0), (0, .05, .28), .03, F['metall'], 10); kasten((0, .05, .01), (.30, .20, .02), F['schwarz'], .005)
                    kasten((0, 0, .46), (.80, .06, .50), F['schwarz'], .025); 
                with gruppe():
                    kasten((0, -.033, .46), (.73, .01, .43), bildschirm(), 0)
                    if bild == 0:   # Pegel
                        for i in range(7):
                            hh = (.10, .22, .30, .18, .26, .13, .20)[i]
                            kasten((-.27 + i * .09, -.043, .28 + hh / 2), (.055, .01, hh), leuchte('#7dffb0' if hh < .25 else '#ffd34d', 1), .003)
                    else:   # Vorschau: Kreuz auf der Bühne
                        kasten((0, -.043, .44), (.06, .01, .30), leuchte('#ffe7b0', 1.2), .003); kasten((0, -.043, .50), (.20, .0095, .055), leuchte('#ffe7b0', 1.2), .003)
        with gruppe():   # Mischpult
            kasten((0, -.18, .88), (1.0, .32, .07), F['schwarz'], .02, (8, 0, 0))
            for i in range(9):
                kasten((-.42 + i * .105, -.20 + .05 * math.sin(i * 1.9), .925), (.05, .035, .03), (F['rot'], F['weiss'], F['lila'])[i % 3], .006, (8, 0, 0))
        with gruppe():   # Kaffeebecher, was sonst
            dreh([(.055, 0), (.065, .15), (.052, .15), (.045, .03)], F['weiss'], (.72, -.18, .84), seg=24)
    # Kabel über den Boden, Pflanzen
    kabel([(-2.9, -1.1), (-2.2, -.7), (-2.5, -.1), (-3.3, .3), (-3.6, 1.2), (-3.1, 1.9)], '#ff8a24', F, .035)
    kabel([(2.7, -.6), (2.5, .1), (3.2, .6), (3.6, 1.4), (3.2, 2.2)], '#2aa9dc', F, .035)
    pflanze((-3.75, 2.2, 0), .32, F, 5); pflanze((3.85, 2.25, 0), .32, F, 8)
    zeichnen.welt('#e6c9f0', .42)
    zeichnen.licht('AREA', (-2.5, -4.5, 4.6), (0, 1, .6), 330, '#ffdcb0', 3)
    zeichnen.licht('AREA', (3, -4, 4.2), (0, 1, .6), 210, '#f3d0ff', 3)
    zeichnen.kamera((0, 3.0, 1.60), 0, ortho=False, brenn=31, von=(0, -6.3, 2.15))
