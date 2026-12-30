# Missionsflieger (Ultra Selten): Hangar mit rot-weißem Buschflugzeug, Hilfsgüter, Windsack – und ein Huhn, das mitfliegen will.
from bau import *
from bau import _glatt
from landschaft import *
import zeichnen

BLICK = {1: ((.25, -.4, 1.5), 7.2), 10: ((-.05, -.4, 2.0), 8.0)}
ROT, GLUT = '#e2452c', '#ff8a2a'


def farben():
    return dict(
        rot=stoff(ROT, .32, fleck=.04, lack=.5), glut=stoff(GLUT, .4, fleck=.04, lack=.4), creme=stoff('#fbf0d8', .45, fleck=.03, lack=.25),
        weiss=stoff('#fffaf0', .3, lack=.55), gold=stoff('#ffc23a', .28, metall=.55, lack=.4), blech=stoff('#9fb4c4', .38, metall=.45, fleck=.10, skala=2.5, lack=.2),
        blech2=stoff('#8aa0b2', .42, metall=.45, fleck=.10, skala=2.5, lack=.2), dunkel=stoff('#2a2530', .8), beton=stoff('#cfc6b6', .85, fleck=.07, bump=.3),
        holz=holz('#c48a4c'), holzz=holz('#c48a4c', 'z'), holzd=holz('#8d5a2e', 'z'), gummi=stoff('#28282d', .75, bump=.4, skala=5),
        metall=stoff('#b4bcc6', .28, metall=.75), sack=stoff('#d9bd8a', .95, fleck=.08, skala=6, bump=.8), seil=stoff('#8a6236', .9),
        orange=stoff('#ff8420', .6, fleck=.04), blau=stoff('#2f7fc4', .4, lack=.4), huhn=stoff('#fff7ea', .8, fleck=.03), kamm=stoff('#e23428', .5), schnabel=stoff('#ffab2e', .45))


def loft(ringe, m, exp=2.4, seg=40, **kw):
    """Rumpf aus Querschnitten (y, halbe Breite, halbe Höhe, Mitte z) entlang y, Superellipse."""
    r = _glatt(ringe, 6)
    v, f = [], []
    for y, b, h, z in r:
        for j in range(seg):
            a = 2 * math.pi * j / seg
            c, s = math.cos(a), math.sin(a)
            v.append((b * math.copysign(abs(c) ** (2 / exp), c), y, z + h * math.copysign(abs(s) ** (2 / exp), s)))
    for i in range(len(r) - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, a + seg, b + seg, b))
    f += [tuple(range(seg)), tuple(reversed([(len(r) - 1) * seg + j for j in range(seg)]))]
    return teil(netz(v, f), m, **kw)


def rumpf_mat():
    """Weiß, darunter goldener Streifen, unten rot; der Streifen steigt zum Heck an."""
    from bau import _mat, _neu
    k = ('rumpf',)
    if k in _mat:
        return _mat[k]
    m, n, l, p = _neu(k)
    tc, sep = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ')
    l.new(tc.outputs['Object'], sep.inputs[0])
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = -.13
    l.new(sep.outputs[1], mu.inputs[0]); l.new(sep.outputs[2], mu.inputs[2])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
    mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = 0, 1.6
    l.new(mu.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0])
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0, lin(ROT)
    e[1].position, e[1].color = .72 / 1.6, lin('#fffaf0')
    x = e.new(.66 / 1.6); x.color = lin('#ffc23a')
    l.new(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .3
    p.inputs['Coat Weight'].default_value, p.inputs['Coat Roughness'].default_value = .6, .1
    return m


def fluegel(s, F, spann=1.85, t=.62, z=1.56, y=-.10):
    """Eine Tragfläche nach rechts (s=1) oder links; außen rund, Spitze weiß abgesetzt."""
    profil = [(-.50, 0), (-.47, .045), (-.36, .085), (-.15, .10), (.15, .075), (.40, .03), (.50, .008), (.40, -.01), (.0, -.03), (-.36, -.035), (-.47, -.028)]
    def stueck(a, b, m, n=10):
        v, f, k = [], [], len(profil)
        for i in range(n + 1):
            u = a + (b - a) * i / n
            e = max(0, (u - .86) / .14)
            sk = math.sqrt(max(.02, 1 - e * e)) if e > 0 else 1
            for py, pz in profil:
                v.append((s * spann * u, y + py * t * sk, z + .10 * u + pz * t * 1.5 * (sk ** .5)))
        for i in range(n):
            for j in range(k):
                c, d = i * k + j, i * k + (j + 1) % k
                f.append((c, d, d + k, c + k) if s > 0 else (d, c, c + k, d + k))
        f += [tuple(range(k)), tuple(reversed(range(n * k, n * k + k)))]
        me = netz(v, f); me.set_sharp_from_angle(angle=rad(60))
        teil(me, m)
    stueck(0, .60, F['rot']); stueck(.60, .68, F['weiss'], 2); stueck(.68, .76, F['rot'], 2); stueck(.76, 1.0, F['weiss'], 14)
    # Klappe und Strebe
    kasten((s * spann * .36, y + t * .52, z + .035), (spann * .46, .06, .03), F['creme'], .01)
    stange((s * .36, y + .0, .70), (s * spann * .56, y + .02, z + .03), .032, F['weiss'], 14)
    stange((s * .36, y + .14, .70), (s * spann * .56, y + .16, z + .03), .024, F['weiss'], 14)
    kugel((s * spann * .985, y, z + .12), .045, leuchte('#ff4a3a' if s < 0 else '#4dff88', 1.6, '#ff6a58' if s < 0 else '#7dffa6'), fein_=2, licht=True)


def huhn(p, F, dreh_=0, s=1.0, brille=False, kueken=False):
    w = stoff('#ffd94a', .8) if kueken else F['huhn']
    with ort(*p, dreh=dreh_, gross=s):
        with gruppe():
            kugel((0, .04, .26), (.17, .23, .18), w, (-12, 0, 0), fein_=4)
            if not kueken:
                laub([((0, .20, .34), (q * .35, .7, 1), .22, .11, -.2) for q in (-1, -.5, 0, .5, 1)], w)
            kugel((0, -.13, .46), (.115, .115, .125), w, fein_=4)
            rohr([(0, -.02, .32), (0, -.10, .40), (0, -.13, .46)], [.13, .11, .09], w, 14)
            for q in (-1, 1):
                kugel((q * .155, .07, .27), (.05, .15, .11), w, (-16, 0, q * 6), fein_=3)
        with gruppe():
            dreh([(.040, 0), (.001, .10)], F['schnabel'], (0, -.23, .455), (98, 0, 0), seg=12)
            if not kueken:
                for i, (y, z, r) in enumerate(((-.20, .575, .042), (-.14, .60, .05), (-.07, .585, .042))):
                    kugel((0, y, z), (.025, r, r), F['kamm'], fein_=2)
                kugel((0, -.24, .375), (.025, .03, .05), F['kamm'], fein_=2)
            for q in (-1, 1):
                stange((q * .06, .02, .12), (q * .06, .0, .02), .016, F['schnabel'], 8)
                for a in (-30, 0, 30):
                    stange((q * .06, .0, .015), (q * .06 + .06 * math.sin(rad(a)), -.07 * math.cos(rad(a)), .012), .012, F['schnabel'], 6)
        if brille:
            with gruppe():   # Fliegerbrille und Ledermütze
                kugel((0, -.115, .49), (.124, .122, .115), stoff('#8a4f24', .6, lack=.2), fein_=4)
                kugel((0, -.15, .455), (.116, .105, .105), w, fein_=4)
            with gruppe():
                for q in (-1, 1):
                    reif((q * .062, -.236, .50), .046, .014, F['gold'], (78, 0, q * 14), seg=24)
                    dreh([(.044, 0), (.044, .012)], stoff('#7fd0ff', .1, lack=1, leucht=.2), (q * .062, -.232, .50), (78, 0, q * 14), seg=20)
        else:
            for q in (-1, 1):
                kugel((q * .075, -.205, .485), .018, stoff('#1c1210', .2, lack=1), fein_=2)


def flugzeug(p, F, dreh_=0, s=1.0, huhn_=True, stufe=1, luft=False, kipp=(0, 0)):
    """Nase zeigt nach -y. luft: Propeller dreht sich (durchsichtige Scheibe statt Blätter)."""
    with ort(*p, dreh=dreh_, gross=s, kipp=kipp):
        with gruppe():
            loft([(-1.02, .20, .22, .74), (-.98, .30, .32, .75), (-.75, .35, .37, .77), (-.55, .38, .39, .78), (-.28, .40, .40, .79), (.10, .40, .40, .80), (.45, .35, .37, .84),
                  (.85, .25, .29, .92), (1.25, .15, .19, 1.0), (1.55, .08, .12, 1.05)], rumpf_mat(), 2.6)
            loft([(-1.12, .23, .25, .745), (-1.09, .30, .325, .75), (-.98, .345, .365, .757), (-.80, .362, .385, .77)], F['rot'], 2.6)   # Motorhaube
            for sx in (-1, 1):
                stange((sx * .14, -1.10, .74), (sx * .14, -1.135, .74), .075, F['dunkel'], 20)
        with gruppe():   # Auspuff und Kühlrippen
            for sx in (-1, 1):
                for i in range(4):
                    kasten((sx * .352, -.98 + i * .055, .80), (.03, .022, .16), F['dunkel'], .006)
        # Kabine: eigener Aufbau mit Frontscheibe und Seitenfenstern
        glasm = fenster_mat()
        U = [(-.36, -.62, 1.04), (.36, -.62, 1.04), (.34, .66, 1.04), (-.34, .66, 1.04)]
        O = [(-.31, -.26, 1.56), (.31, -.26, 1.56), (.30, .30, 1.56), (-.30, .30, 1.56)]
        with gruppe():
            bm = bmesh.new()
            vs = [bm.verts.new(q) for q in U + O]
            for q in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
                bm.faces.new([vs[k] for k in q])
            for f in bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.045, segments=3, profile=.5, affect='EDGES')['faces']:
                f.smooth = True
            me = bpy.data.meshes.new('n'); bm.to_mesh(me); bm.free()
            teil(me, F['weiss'])

            def feld(a, b, c, d, u0, u1, v0, v1):
                """Scheibe auf dem Viereck a-b (unten) c-d (oben), u nach rechts, v nach oben."""
                a, b, c, d = map(Vector, (a, b, c, d))
                pk = lambda u, v: a.lerp(b, u).lerp(d.lerp(c, u), v)
                q = [pk(u0, v0), pk(u1, v0), pk(u1, v1), pk(u0, v1)]
                n = (q[1] - q[0]).cross(q[3] - q[0]).normalized()
                vv = [x + n * .014 for x in q] + [x - n * .02 for x in q]
                teil(netz(vv, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], False), glasm, licht=True)
            feld(U[0], U[1], O[1], O[0], .10, .475, .14, .88); feld(U[0], U[1], O[1], O[0], .525, .90, .14, .88)
            for u0, u1 in ((.10, .42), (.50, .82)):
                feld(U[1], U[2], O[2], O[1], u0, u1, .16, .86)
                feld(U[3], U[0], O[0], O[3], 1 - u1, 1 - u0, .16, .86)
        with gruppe():   # Flügelwurzel und Tragflächen
            kasten((0, -.10, 1.605), (.72, .60, .09), F['rot'], .04)
            for sx in (-1, 1):
                fluegel(sx, F)
        # Leitwerk mit Kreuz
        with gruppe():
            platte([(-1.02, 0), (-1.60, 0), (-1.76, .56), (-1.68, .63), (-1.48, .63), (-1.34, .55)], .07, F['rot'], (0, 0, 1.08), (0, 0, -90), fase=.03)
            platte([(-1.63, .02), (-1.75, .02), (-1.88, .52), (-1.78, .56)], .05, F['weiss'], (0, 0, 1.08), (0, 0, -90), fase=.02)
        with gruppe():
            for sx in (-1, 1):
                with ort(sx * .042, 1.52, 1.40):
                    kasten((0, 0, 0), (.03, .07, .36), F['gold'], .012)
                    kasten((0, 0, .055), (.028, .23, .07), F['gold'], .012)
        with gruppe():
            for sx in (-1, 1):
                um = [(0, -.22), (.62, -.10), (.70, 0), (.64, .14), (0, .18)]
                bm = [(sx * a, b) for a, b in um]
                platte(bm if sx > 0 else bm[::-1], .05, F['rot'], (0, 1.42, 1.06), (90, 0, 0), fase=.02)
        # Fahrwerk mit dicken Buschreifen
        with gruppe():
            for sx in (-1, 1):
                rohr([(sx * .22, -.18, .50), (sx * .46, -.18, .34), (sx * .58, -.18, .235)], [.045, .04, .035], F['weiss'], 12)
        for sx in (-1, 1):
            rad_((sx * .66, -.18, .235), .235, .085, F)
        with gruppe():
            stange((0, 1.42, .92), (0, 1.52, .72), .03, F['metall'], 10)
        # Heckrad auf einem Klotz-Fahrwerk
        rad_((0, 1.54, .70), .09, .035, F)
        # Propeller
        with ort(0, -1.17, .75), gruppe():
            dreh([(.115, 0), (.105, .07), (.06, .16), (.001, .20)], F['gold'], (0, 0, 0), (90, 0, 0), weich=True, seg=32)
            if luft:
                # verwischte Scheibe und ein schmaler goldener Rand (die gelben Spitzen der Blätter), beide fast durchsichtig
                dreh([(.60, 0), (.60, .012)], glas('#f4f0ea', .26, .03), (0, -.04, 0), (90, 0, 0), seg=48, linie=False)
                reif((0, -.04, 0), .61, .016, glas('#ffd36a', .55, .03), (90, 0, 0), seg=64, linie=False)
            for i in range(0 if luft else 3):
                with ort(kipp=(0, 120 * i + 18)):
                    um = [(-.035, .07), (.035, .07), (.075, .28), (.065, .55), (.02, .645), (-.03, .60), (-.055, .28)]
                    platte(um, .035, F['dunkel'], (0, -.04, 0), (0, 0, 0), fase=.012)
                    platte([(-.035, .52), (.066, .52), (.055, .60), (.02, .65), (-.03, .61)], .042, F['gold'], (0, -.04, 0), fase=.01)
        if huhn_:
            huhn((.80, -.12, 1.735), F, 16, 1.05, brille=True)


def rad_(p, r, d, F):
    with ort(*p, kipp=(0, 90)), gruppe():
        reif((0, 0, 0), r - d, d, F['gummi'], seg=44)
        dreh([(r - d * 1.4, -d * .6), (r - d * 1.4, d * .6)], F['weiss'], seg=32)
        dreh([(r * .22, -d * .9), (r * .22, d * .9)], F['rot'], seg=20)


def windsack(p, h, F):
    with ort(*p):
        with gruppe():
            dreh([(.20, 0), (.20, .06), (.10, .10)], F['beton'], seg=24)
            stange((0, 0, 0), (0, 0, h), .035, F['weiss'], 14)
            kugel((0, 0, h + .03), .055, F['rot'], fein_=3)
            reif((.10, 0, h - .16), .155, .018, F['metall'], (0, 78, 0), seg=28)
        with gruppe():
            pts = [(.10, 0, h - .16), (.36, -.02, h - .19), (.62, -.03, h - .27), (.86, -.02, h - .40), (1.02, 0, h - .56)]
            for i in range(4):
                r0, r1 = .155 - .026 * i, .155 - .026 * (i + 1)
                rohr([pts[i], tuple((a + b) / 2 + (0, 0, .012)[k] for k, (a, b) in enumerate(zip(pts[i], pts[i + 1]))), pts[i + 1]], [r0, (r0 + r1) / 2, r1], F['orange'] if i % 2 == 0 else F['weiss'], 24)


def kiste(p, g, F, dreh_=0, deckel=True):
    b, t, h = g
    with ort(*p, dreh=dreh_), gruppe():
        kasten((0, 0, h / 2), (b - .05, t - .05, h - .04), holz('#a9713a', 'x'), .01, fein=False)
        for i in range(3):
            z = h * (i + .5) / 3
            for s in (-1, 1):
                kasten((0, s * t / 2, z), (b, .035, h / 3 - .015), F['holz'], .008)
                kasten((s * b / 2, 0, z), (.035, t, h / 3 - .015), holz('#c48a4c', 'y'), .008)
        for sx in (-1, 1):
            for s in (-1, 1):
                kasten((sx * (b / 2 - .05), s * (t / 2 + .025), h / 2), (.09, .03, h), F['holzd'], .008)
                kasten((sx * (b / 2 + .025), s * (t / 2 - .05), h / 2), (.03, .09, h), F['holzd'], .008)
        if deckel:
            for i in range(4):
                kasten((0, -t / 2 + t * (i + .5) / 4, h + .015), (b + .05, t / 4 - .012, .04), F['holz'], .008)


def sack(p, F, dreh_=0, s=1.0):
    with ort(*p, dreh=dreh_, gross=s), gruppe():
        dreh([(.10, 0), (.24, .02), (.27, .14), (.24, .32), (.13, .42), (.06, .46), (.11, .54), (.09, .56)], F['sack'], weich=True, seg=36, gross=(1, .82, 1))
        reif((0, 0, .46), .062, .018, F['seil'], seg=24)


def buecher(p, F, dreh_=0):
    """Bücherstapel mit Schnur (oben Kreuz auf dem Einband)."""
    with ort(*p, dreh=dreh_):
        for i, (f, w) in enumerate((('#8a3324', 4), ('#2c5f8a', -5), ('#7a4a22', 2))):
            z = .055 + i * .105
            with ort(0, 0, z, dreh=w), gruppe():
                kasten((0, 0, 0), (.34, .25, .07), stoff('#fff4da', .8), .005)
                for q in (-1, 1):
                    kasten((-.005, 0, q * .042), (.37, .28, .018), stoff(f, .5, lack=.3), .006)
                kasten((-.182, 0, 0), (.018, .28, .10), stoff(f, .5, lack=.3), .006)
        with ort(0, 0, .335, dreh=2), gruppe():
            kasten((0, 0, 0), (.03, .16, .012), F['gold'], .003)
            kasten((0, .03, 0), (.10, .03, .0115), F['gold'], .003)


def fass(p, F, f='orange'):
    with ort(*p), gruppe():
        dreh([(.20, 0), (.215, .02), (.215, .58), (.20, .60)], F[f], seg=40)
        for z in (.03, .20, .40, .57):
            reif((0, 0, z), .215, .016, F[f], seg=40)
        dreh([(.05, .60), (.05, .63)], F['metall'], (.09, -.05, 0), seg=16)


def bogenpunkt(a, b, h, e=2.25):
    c, s = math.cos(a), math.sin(a)
    return b * math.copysign(abs(c) ** (2 / e), c), h * abs(s) ** (2 / e)


def hangar(F, stufe=1, y0=.10, y1=2.20, b=2.02, h=2.72):
    # Betonboden
    with gruppe():
        kasten((0, (y0 + y1) / 2, .04), (2 * b + .15, y1 - y0 + .3, .08), F['beton'], .02)
    # Wellblech-Dach: Bögen aus einzelnen Bahnen
    bahnen = 6
    for i in range(bahnen):
        a0, a1 = y0 + .10 + (y1 - y0 - .1) * i / bahnen, y0 + .10 + (y1 - y0 - .1) * (i + 1) / bahnen
        def haut(u, v, a0=a0, a1=a1, i=i):
            a = math.pi * u
            wel = .022 * math.cos(v * 2 * math.pi * 3)
            x, z = bogenpunkt(a, b + wel + (.012 if i % 2 else 0), h + wel + (.012 if i % 2 else 0))
            return (x, a0 + (a1 - a0 + .02) * v, .06 + z)
        flaeche(haut, 56, 18, F['blech'] if i % 2 else F['blech2'], .03)
    # Rückwand und Innenraum
    um = [bogenpunkt(math.pi * i / 40, b - .04, h - .04) for i in range(41)]
    platte([(x, z + .05) for x, z in um][::-1], .05, stoff('#6a4a3c', .8, leucht=.05), (0, y1 - .1, 0), fase=0, fein=False)
    # Frontbogen: rot, innen creme
    def band(b0, h0, b1, h1, m, y, d, **kw):
        v, f, n = [], [], 48
        for i in range(n + 1):
            for bb, hh in ((b0, h0), (b1, h1)):
                x, z = bogenpunkt(math.pi * i / n, bb, hh)
                v += [(x, y, z + .04), (x, y + d, z + .04)]
        for i in range(n):
            k = i * 4
            f += [(k, k + 4, k + 6, k + 2), (k + 1, k + 3, k + 7, k + 5), (k, k + 1, k + 5, k + 4), (k + 2, k + 6, k + 7, k + 3)]
        f += [(0, 2, 3, 1), (n * 4, n * 4 + 1, n * 4 + 3, n * 4 + 2)]
        me = netz(v, f); me.set_sharp_from_angle(angle=rad(40))
        teil(me, m, **kw)
    with gruppe():
        band(b + .10, h + .10, b - .12, h - .12, F['rot'], y0 - .06, .26)
        band(b - .02, h - .02, b - .07, h - .07, F['gold'], y0 - .085, .04)
    # Stirnwand oben mit Emblem, unten offenes Tor
    tor = 1.86
    with gruppe():
        n = 40
        pts = [bogenpunkt(math.pi * i / n, b - .10, h - .10) for i in range(n + 1)]
        oben = [(x, z + .04) for x, z in pts if z + .04 > tor]
        xr = max(x for x, z in oben)
        platte([(xr, tor)] + oben + [(-xr, tor)], .12, F['creme'], (0, y0 + .06, 0), fase=0)
        kasten((0, y0 - .02, tor), (2 * xr + .02, .20, .13), F['rot'], .02)
        hoch = lambda x: min(tor - .06, (h - .16) * max(0, 1 - (abs(x) / (b - .13)) ** 2.25) ** (1 / 2.25))
        for s in (-1, 1):   # aufgeschobene Torflügel, oben dem Bogen angepasst
            xi, xa = b - .74, b - .17
            xs = [xi + (xa - xi) * k / 10 for k in range(11)]
            um_ = [(s * xa, .08), (s * xi, .08)] + [(s * x, hoch(x)) for x in xs]
            platte(um_ if s < 0 else um_[::-1], .07, F['glut'], (0, y0 + .20, 0), fase=0)
            for x in (xi + .05, xi + .20, xi + .35, xi + .50):
                kasten((s * x, y0 + .155, (hoch(x) + .10) / 2), (.03, .03, hoch(x) - .12), F['rot'], .008)
    # Emblem: goldenes Kreuz mit Schwingen
    with ort(0, y0 - .05, 2.24), gruppe():
        kasten((0, 0, .02), (.11, .07, .54), F['gold'], .02); kasten((0, 0, .10), (.34, .066, .11), F['gold'], .02)
        for s in (-1, 1):   # drei Schwungfedern je Seite, dicht übereinander, außen rund und leicht nach oben
            for i, (lg, z0) in enumerate(((.86, .115), (.68, .015), (.46, -.085))):
                heb = lambda x: .16 * (x / .86) ** 2
                n = 10
                unten = [(.09 + (lg - .09) * k / n, z0 + heb(.09 + (lg - .09) * k / n)) for k in range(n + 1)]
                rund = [(lg + .05 * math.cos(rad(w)), z0 + heb(lg) + .05 + .05 * math.sin(rad(w))) for w in (-60, -30, 0, 30, 60)]
                oben_ = [(x, z + .10) for x, z in reversed(unten)]
                um_ = [(s * x, z) for x, z in unten + rund + oben_]
                platte(um_ if s > 0 else um_[::-1], .05, F['gold'], (0, .02 + i * .010, 0), fase=.012)
    # innen: warme Lampen, Werkbank, Regal
    for y in (.55, 1.5):
        for x in (-.75, .75):
            with gruppe():
                stange((x, y, 2.05), (x, y, 2.4), .012, F['dunkel'], 6)
                dreh([(.19, 0), (.08, .12), (.04, .16)], F['rot'], (x, y, 1.92), weich=True, seg=24, zu=False)
                kugel((x, y, 1.90), .085, leuchte('#ffd98a', 1.8, '#ffe6a0'), fein_=3, licht=True)
        zeichnen.licht('POINT', (0, y, 1.7), (0, 0, 0), 55, '#ffd9a0', .3)
    # Innenlicht nachts: Rückwand glimmt
    platte([(x * .97, z * .97 + .05) for x, z in um][::-1], .01, leucht_wand(), (0, y1 - .14, 0), fase=0, fein=False, licht=True)
    with gruppe():
        kasten((-1.05, y1 - .45, .72), (1.3, .5, .08), F['holz'], .01); [kasten((x, y1 - .45, .36), (.08, .4, .70), F['holzd'], .01) for x in (-1.6, -.5)]
    kiste((-.95, y1 - .5, .76), (.42, .34, .3), F, 8)
    # Rückwand rechts: Lochwand mit Werkzeug und Ersatzpropeller, Leiter, Regal
    yw = y1 - .20
    with gruppe():
        kasten((.10, yw, 1.28), (1.15, .05, .80), F['creme'], .01)
    with ort(-.10, yw - .06, 1.30, kipp=(0, 35)), gruppe():
        for i in range(2):
            with ort(kipp=(0, 180 * i)):
                platte([(-.04, .04), (.04, .04), (.075, .20), (.05, .36), (-.02, .37), (-.05, .20)], .03, F['holz'], fase=.01)
        dreh([(.06, 0), (.05, .05)], F['gold'], (0, 0, 0), (90, 0, 0), seg=20)
    with gruppe():   # Schraubenschlüssel und Hammer
        for i, (x, f) in enumerate(((.30, 'metall'), (.42, 'rot'), (.54, 'metall'))):
            stange((x, yw - .05, 1.08), (x, yw - .05, 1.46), .022, F[f], 10)
            reif((x, yw - .05, 1.52), .045, .018, F['metall'], (90, 0, 0), seg=18)
    with gruppe():
        for s in (-1, 1):
            stange((1.02 + s * .13, y1 - .75, .08), (0.94 + s * .13, y1 - .28, 1.55), .024, F['holz'], 8)
        for i in range(6):
            t = (i + .6) / 6.3
            q = Vector((1.02, y1 - .75, .08)).lerp(Vector((.94, y1 - .28, 1.55)), t)
            stange(q - Vector((.13, 0, 0)), q + Vector((.13, 0, 0)), .020, F['holz'], 8)
    sack((.30, y1 - .45, .08), F, 0, .8); sack((.66, y1 - .50, .08), F, 30, .72)


def leucht_wand():
    m = stoff('#8a5f45', .8, leucht=.18)
    m['nacht'], m['nachtdicht'] = '#ffb95e', .62
    return m


def wimpel(a, b, n, durch, F, y=0):
    a, b = Vector(a), Vector(b)
    f = lambda t: a.lerp(b, t) - Vector((0, 0, durch * 4 * t * (1 - t)))
    with gruppe():
        rohr([f(i / 12) for i in range(13)], .012, F['seil'], 6)
        for i in range(n):
            t = (i + .5) / n
            p, q = f(t - .32 / n), f(t + .32 / n)
            me = netz([p, q, (p + q) / 2 - Vector((0, .02, .20))], [(0, 1, 2)], False)
            teil(me, stoff(('#e2452c', '#ffc23a', '#2f7fc4', '#fff6e2')[i % 4], .7))


def gebaeude(stufe=1):
    leeren()
    F = farben()
    random.seed(9)
    hangar(F, stufe)
    flugzeug((-.10, -1.70, 0), F, -14, 1.06, stufe=stufe)
    # Hilfsgüter rechts
    kiste((1.72, -.62, 0), (.74, .60, .50), F, 10); kiste((1.76, -.58, .54), (.50, .44, .36), F, -12)
    buecher((1.55, -1.14, 0), F, 104); sack((2.12, -1.10, 0), F, 0, .95)
    windsack((2.32, -.25, 0), 2.62, F)
    fass((-2.02, -.55, 0), F); fass((-1.62, -.38, 0), F, 'blau')
    if stufe == 10:
        ausbau(F)


def tower(p, F, h=2.75):
    """Kontrollturm: Schaft, Balkon, verglaste Kanzel, Radar."""
    with ort(*p):
        with gruppe():
            dreh([(.62, 0), (.62, .14), (.54, .14), (.46, h)], F['creme'], seg=8 * 6)
            for z, f in ((h * .32, 'rot'), (h * .74, 'rot')):
                r = .54 - .08 * (z - .14) / (h - .14)
                dreh([(r + .012, -.16), (r - .010, .16)], F[f], (0, 0, z), seg=48, zu=False)
        for z in (h * .53,):
            with ort(.25, -.41, z, dreh=28), gruppe():
                platte(bogen(.28, .46), .06, F['weiss'], (0, 0, -.23), fase=.01)
                platte(bogen(.19, .37), .06, fenster_mat(), (0, -.02, -.185), fase=.005, licht=True)
        with ort(0, 0, h):
            with gruppe():
                dreh([(.50, -.18), (.78, 0), (.78, .08)], F['weiss'], seg=8, kippen=(0, 0, 22.5))
            with gruppe():   # Geländer
                e = [(.75 * math.cos(rad(45 * i + 22.5)), .75 * math.sin(rad(45 * i + 22.5))) for i in range(9)]
                for i in range(8):
                    stange((*e[i], .08), (*e[i], .34), .02, F['rot'], 8, linie=False)
                    for z in (.22, .34):
                        stange((*e[i], z), (*e[i + 1], z), .02, F['rot'], 8, linie=False)
            with gruppe():   # Kanzel: acht schräge Scheiben
                r0, r1, z0, z1 = .52, .66, .16, .82
                dreh([(.55, .06), (.55, .20)], F['creme'], seg=8, kippen=(0, 0, 22.5))
                for i in range(8):
                    a, b = rad(45 * i + 22.5), rad(45 * i + 67.5)
                    q = [Vector((r0 * math.cos(a), r0 * math.sin(a), z0)), Vector((r0 * math.cos(b), r0 * math.sin(b), z0)), Vector((r1 * math.cos(b), r1 * math.sin(b), z1)), Vector((r1 * math.cos(a), r1 * math.sin(a), z1))]
                    mi = Vector((math.cos((a + b) / 2), math.sin((a + b) / 2), 0)) * .03
                    teil(netz(q + [x - mi for x in q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], False), fenster_mat(), licht=True)
                    stange(q[0], q[3], .032, F['weiss'], 10)
                    stange(q[0], q[1], .028, F['weiss'], 10); stange(q[3], q[2], .030, F['weiss'], 10)
            with gruppe():
                dreh([(.80, .82), (.80, .90), (.60, 1.06), (.12, 1.20)], F['rot'], seg=8, kippen=(0, 0, 22.5))
            with gruppe():
                stange((.0, 0, 1.15), (.0, 0, 1.52), .028, F['metall'], 10)
                kugel((0, 0, 1.56), .065, leuchte('#ff4a3a', 1.6, '#ff6a58'), fein_=3, licht=True)
            with ort(.34, -.14, 1.10, dreh=24), gruppe():   # Radar
                stange((0, 0, -.05), (0, 0, .14), .03, F['metall'], 10)
                flaeche(lambda u, v: ((u - .5) * .56, .10 * (2 * u - 1) ** 2 * -1 - .05, .14 + .20 * v), 14, 4, F['weiss'], .025)


def ausbau(F):
    """Ab Lv. 10: Tower, goldenes Kreuz auf dem Bogen, Wimpel, Landelichter, Küken im Gänsemarsch."""
    tower((-2.30, 1.10, 0), F)
    kreuz((0, .16, 2.80), .78, F['gold'])
    wimpel((-1.62, -.02, 1.98), (-.02, -.06, 1.80), 6, .10, F); wimpel((.02, -.06, 1.80), (1.62, -.02, 1.98), 6, .10, F)
    for i, (x, y) in enumerate(((-1.75, -1.55), (-1.25, -2.75), (2.15, -2.2), (2.45, -1.55))):
        with ort(x, y, 0), gruppe():
            dreh([(.13, 0), (.13, .05), (.07, .10)], F['dunkel'], seg=24)
            kugel((0, 0, .14), (.075, .075, .09), leuchte('#5fd0ff' if i % 2 else '#ffd34a', 1.3, '#8fdcff' if i % 2 else '#ffe27a'), fein_=3, licht=i < 2)   # die rechten liegen in der Welt hinter dem Namensschild
    for i, (x, y, w) in enumerate(((.80, -2.62, 60), (1.18, -2.78, 78), (1.58, -2.66, 100))):
        huhn((x, y, 0), F, w - 40, .74, kueken=True)


def akazie(p, s, saat=0):
    """Schirmakazie mit flachen Laubdecken."""
    q = random.Random(saat)
    st = stoff('#6b4528', .9, fleck=.1)
    with ort(*p, gross=s):
        with gruppe():
            rohr([(0, 0, -.2), (.08, 0, .7), (-.02, 0, 1.25)], [.13, .08, .07], st, 10)
            for x, z in ((-.62, 1.85), (.60, 1.95), (.05, 2.1)):
                rohr([(0, 0, 1.15), (x * .5, 0, 1.55), (x, 0, z)], [.06, .045, .03], st, 8)
        with gruppe():
            for i, (dx, dz, rr) in enumerate(((0, 2.22, .95), (-.72, 1.95, .66), (.72, 2.02, .70))):
                busch((dx, .05 * i, dz), (rr, rr * .75, rr * .24), stoff('#6f9a3a', .8, var=.22), saat * 9 + i, 190, .19, .11, '#51752a')


def hintergrund():
    """Landepiste im Abendlicht: großer Berg mit Schneekappe, Akazien, Lämpchen an der Bahn, Kisten am Rand, Mitte ruhig."""
    leeren()
    F = farben()
    random.seed(2)
    q = random.Random(6)
    himmel([(-1, '#ffc46e'), (.0, '#ffd37c'), (.07, '#ffbe72'), (.17, '#ff9f78'), (.30, '#e98a9c'), (.48, '#a67fc0'), (.9, '#5f6fc4')], 1.0)
    # Sonne mit weichem Hof
    for r, f, st in ((3.1, '#ffe9a8', 1.0), (2.3, '#fff6d2', 1.15)):
        with gruppe():
            dreh([(r, 0), (r, .1)], leuchte(f, st), (17.0, 100 - st, 8.2), (90, 0, 0), seg=64, linie=False)
    for x, y, z, s, k, f in ((-19, 88, 25, 4.4, 1, '#ffd9b8'), (20, 92, 27, 4.8, 2, '#ffcdb8'), (1, 95, 33, 3.6, 3, '#ffd2c4'), (33, 90, 17, 3.4, 4, '#ffdcae'), (-34, 90, 15, 3.6, 5, '#ffdcae')):
        wolke((x, y, z), s, k, f, .62)
    gipfel((-9.5, 84, 0), 27, 21, '#9c7fa6', '#fff0e2', .42)
    berg(76, 7.6, '#a9849a', 3, leucht=.42)
    berg(64, 5.4, '#a98a78', 8, leucht=.40)
    berg(52, 3.2, '#a39a5c', 11, leucht=.38)
    boden(lambda x, y: .9 * math.exp(-((x + 14) / 8) ** 2 - ((y - 26) / 10) ** 2) + .8 * math.exp(-((x - 15) / 8) ** 2 - ((y - 24) / 10) ** 2) - .13, '#b9b04e')
    # Piste mit Spuren
    platte([(-3.3, -9), (3.3, -9), (1.0, 46), (-1.0, 46)], .03, stoff('#e0b57c', .95, fleck=.10, skala=1.4), (0, 0, .02), (-90, 0, 0), fase=0, linie=False)
    for s in (-1, 1):
        platte([(s * .80 - .16, -9), (s * .80 + .16, -9), (s * .30 + .06, 38), (s * .30 - .06, 38)], .03, stoff('#cf9f66', .95, fleck=.12, skala=2.4), (0, 0, .028), (-90, 0, 0), fase=0, linie=False)
        for i in range(9):   # weiße Randsteine und Lämpchen
            y = -4.2 + i * 2.6
            x = s * (3.35 - (y + 9) * .0445)
            if i % 2:
                with ort(x, y, 0), gruppe():
                    dreh([(.15, 0), (.15, .06), (.08, .12)], F['dunkel'], seg=24); kugel((0, 0, .17), (.09, .09, .11), leuchte('#ffe27a', 1.4), fein_=3)
            else:
                with ort(x, y, 0, dreh=q.uniform(-20, 20)), gruppe():
                    kugel((0, 0, .06), (.26, .19, .15), stoff('#fff4e0', .8, fleck=.06), fein_=3)
    # Akazien
    for x, y, s, k in ((-5.3, 5.5, 1.75, 1), (6.0, 6.8, 1.9, 2), (-8.6, 15, 2.0, 3), (9.6, 17, 2.1, 4), (-5.0, 24, 1.6, 5), (5.8, 27, 1.7, 6), (15, 25, 2.0, 7), (-15, 26, 2.1, 8)):
        akazie((x, y, -.22), s, k)
    # links: Fässer und Werkzeug, rechts: Hilfsgüter
    with ort(-3.95, -.2, 0, gross=1.12):
        fass((0, .3, 0), F, 'orange'); fass((-.62, .62, 0), F, 'blau' if 'blau' in F else 'orange')
    kiste((-3.75, -1.75, 0), (.95, .75, .62), F, 14); sack((-3.0, -1.35, 0), F, 0, 1.05)
    kiste((3.85, -.3, 0), (1.05, .9, .74), F, -8); kiste((3.95, -.2, .78), (.8, .7, .55), F, 9); sack((3.05, -.75, 0), F, 0, 1.2); sack((3.55, -1.5, 0), F, 30, 1.05); buecher((3.9, -.35, 1.37), F, 110)
    # Gras
    mg = stoff('#8f9a3a', .8, var=.2)
    for i in range(170):
        x, y = q.uniform(-8.5, 8.5), q.uniform(-4.8, 13)
        if abs(x) < 3.5 - (y + 9) * .0445:
            continue
        gras((x, y, 0), F, 8, .30, i, mg)
    zeichnen.welt('#ffd9c0', .58)
    zeichnen.licht('SUN', (6, -7, 7), (0, 0, 0), 3.4, '#ffcf96', .03)
    zeichnen.licht('SUN', (9, 30, 9), (0, 0, 0), 1.3, '#ff9e6a', .05)
    zeichnen.kamera((0, 4.0, 1.95), 0, ortho=False, brenn=33, von=(0, -8.4, 2.6))


def flug():
    """Der Flieger in der Luft, Nase nach rechts, leicht im Steigflug (fliegt im Spiel über die Karte). Das Huhn ist an Bord."""
    leeren()
    F = farben()
    flugzeug((0, 0, 0), F, 66, 1.0, luft=True, kipp=(-21, 5))
