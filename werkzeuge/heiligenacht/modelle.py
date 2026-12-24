# Modelle für „Die Heilige Nacht“: alles per Skript in Blender (bpy) gebaut, keine fremden Vorlagen.
# Stil wie die Spielwelt: runde Köpfe, kräftige Farben, dunkelbraune Kontur (umgestülpte Hülle, nur für die Kamera sichtbar).
import math
import random
import bpy
from mathutils import Vector

KONTUR = 0.02
_mat = {}


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def mat(farbe, rau=0.55, metall=0.0, leucht=0.0, weich=0.0):
    k = (farbe, rau, metall, leucht, weich)
    if k in _mat:
        return _mat[k]
    m = bpy.data.materials.new(f'm{len(_mat)}')
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(farbe)
    p.inputs['Roughness'].default_value = rau
    p.inputs['Metallic'].default_value = metall
    if leucht:
        p.inputs['Emission Color'].default_value = lin(farbe)
        p.inputs['Emission Strength'].default_value = leucht
    if weich:
        p.inputs['Subsurface Weight'].default_value = weich
        p.inputs['Subsurface Radius'].default_value = (0.12, 0.05, 0.03)
    _mat[k] = m
    return m


def kontur_mat():
    if 'kontur' in _mat:
        return _mat['kontur']
    m = bpy.data.materials.new('kontur')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out, mix = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeMixShader')
    tr, em = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeEmission')
    em.inputs[0].default_value = lin('#2a1810')
    geo, lp = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeLightPath')
    inv, mul = n.new('ShaderNodeMath'), n.new('ShaderNodeMath')
    inv.operation, mul.operation = 'SUBTRACT', 'MULTIPLY'
    inv.inputs[0].default_value = 1
    l.new(geo.outputs['Backfacing'], inv.inputs[1])
    l.new(inv.outputs[0], mul.inputs[0])
    l.new(lp.outputs['Is Camera Ray'], mul.inputs[1])
    l.new(mul.outputs[0], mix.inputs[0])
    l.new(tr.outputs[0], mix.inputs[1])
    l.new(em.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], out.inputs[0])
    _mat['kontur'] = m
    return m


class Gruppe:
    """Sammelt Teile unter einem Empty, damit man eine Figur als Ganzes setzen, drehen und einzeln rendern kann."""
    def __init__(self, name):
        self.name = name
        self.leer = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(self.leer)
        self.teile = []

    def dazu(self, ob, m, kontur=KONTUR, glatt=True, sub=0):
        ob.data.materials.clear()
        ob.data.materials.append(m)
        if glatt and ob.type == 'MESH':
            for f in ob.data.polygons:
                f.use_smooth = True
        if sub:
            s = ob.modifiers.new('sub', 'SUBSURF')
            s.levels = s.render_levels = sub
        if kontur:
            ob.data.materials.append(kontur_mat())
            s = ob.modifiers.new('kontur', 'SOLIDIFY')
            s.thickness, s.offset = kontur, 1
            s.use_flip_normals = True
            s.use_rim = False
            s.material_offset = 1
        ob.parent = self.leer
        self.teile.append(ob)
        return ob

    def setzen(self, x, y, z=0, dreh=0, gross=1):
        self.leer.location = (x, y, z)
        self.leer.rotation_euler = (0, 0, math.radians(dreh))
        self.leer.scale = (gross,) * 3
        return self


def _netz(name, v, f):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.validate()
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def kugel(p, r, seg=40, dreh=(0, 0, 0)):
    r = (r, r, r) if isinstance(r, (int, float)) else r
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=p, rotation=dreh)
    ob = bpy.context.object
    ob.scale = r
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return ob


def quader(p, g, fase=0.03, dreh=(0, 0, 0), seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=dreh)
    ob = bpy.context.object
    ob.scale = g
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = ob.modifiers.new('fase', 'BEVEL')
    b.width, b.segments = fase, seg
    return ob


def drehkoerper(profil, falten=0, tiefe=0.0, seg=72, p=(0, 0, 0), stauch=(1, 1), zu=True):
    """profil: Liste (radius, z) von unten nach oben; falten = Stoff-Falten, unten am stärksten."""
    v, f = [], []
    # Profil glatt nachziehen (Catmull-Rom)
    pts = []
    n = len(profil)
    for i in range(n - 1):
        a, b, c, d = profil[max(0, i - 1)], profil[i], profil[i + 1], profil[min(n - 1, i + 2)]
        for t in (0, .2, .4, .6, .8):
            q = [0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
                        + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)]
            pts.append((max(0.001, q[0]), q[1]))
    pts.append(profil[-1])
    zmin, zmax = pts[0][1], pts[-1][1]
    for r, z in pts:
        s = 1 - (z - zmin) / max(1e-6, zmax - zmin)
        for j in range(seg):
            w = 2 * math.pi * j / seg
            rr = r * (1 + tiefe * s ** 1.3 * math.cos(falten * w + 0.6 * math.sin(2 * w)))
            v.append((p[0] + rr * math.cos(w) * stauch[0], p[1] + rr * math.sin(w) * stauch[1], p[2] + z))
    for i in range(len(pts) - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, b, b + seg, a + seg))
    if zu:
        f.append(tuple(reversed(range(seg))))
        f.append(tuple((len(pts) - 1) * seg + j for j in range(seg)))
    return _netz('dreh', v, f)


def flaeche(fn, nu, nv, dick=0.03):
    """Stoffstück/Haar aus einer Formel fn(u, v) → Punkt, mit Dicke."""
    v = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
    f = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1)
         for i in range(nu) for j in range(nv)]
    ob = _netz('flaeche', v, f)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    s = ob.modifiers.new('dicke', 'SOLIDIFY')
    s.thickness, s.offset = dick, 0
    bpy.ops.object.modifier_apply(modifier='dicke')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.select_set(False)
    return ob


def rohr(punkte, radien, aufl=10):
    """Weiches Rohr durch Punkte mit eigenem Radius je Punkt (Arme, Stäbe, Hörner)."""
    c = bpy.data.curves.new('rohr', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = '3D', 1, aufl, 16
    c.use_fill_caps = True
    s = c.splines.new('BEZIER')
    s.bezier_points.add(len(punkte) - 1)
    for b, p, r in zip(s.bezier_points, punkte, radien):
        b.co, b.radius = p, r
        b.handle_left_type = b.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new('rohr', c)
    bpy.context.scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.convert(target='MESH')
    ob = bpy.context.object
    ob.select_set(False)
    return ob


def verschmelzen(teile, korn=.025, glatt=14):
    bpy.ops.object.select_all(action='DESELECT')
    for t in teile:
        t.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.join()
    ob = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    re = ob.modifiers.new('re', 'REMESH')
    re.mode, re.voxel_size = 'VOXEL', korn
    bpy.ops.object.modifier_apply(modifier='re')
    sm = ob.modifiers.new('sm', 'SMOOTH')
    sm.iterations, sm.factor = glatt, .6
    bpy.ops.object.modifier_apply(modifier='sm')
    ob.select_set(False)
    return ob


def ring(p, r, dick, dreh=(0, 0, 0), stauch=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=dick, location=p, rotation=dreh, major_segments=56, minor_segments=16)
    ob = bpy.context.object
    ob.scale = stauch
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return ob


HAUT = ['#f0b78c', '#d99763', '#8a5636', '#f3c39c']
GOLD = '#ffc21f'


def kopfpunkt(m, r, az, ho):
    """Punkt auf dem Kopf: az = seitlich (0 = vorne), ho = Höhe (0 = Mitte). Vorne ist −Y."""
    a, h = math.radians(az), math.radians(ho)
    return Vector((m[0] + r * math.sin(a) * math.cos(h), m[1] - r * math.cos(a) * math.cos(h), m[2] + r * math.sin(h)))


def kopf(g, m, haut, haar=None, bart=None, zu=False, r=0.36, brauen='#4a2a18', froh=1.0):
    hm = mat(haut, 0.5, weich=0.12)
    g.dazu(kugel(m, (r, r * .95, r * .98)), hm)
    for s in (-1, 1):
        g.dazu(kugel((m[0] + s * r * .97, m[1] + .02, m[2] - .03), (.07, .055, .09)), hm)
        if zu:  # schlafende/lächelnde Augen
            pts = [kopfpunkt(m, r * 1.0, s * 24 + d, h) for d, h in ((-9, 1), (0, -4), (9, 1))]
            g.dazu(rohr(pts, [.012, .016, .012]), mat('#2a1810', .4), 0)
        else:
            a = kopfpunkt(m, r * .955, s * 23, 2)
            dreh = (math.radians(-2), 0, math.radians(s * 23))
            g.dazu(kugel(a, (.05, .03, .072), 24, dreh), mat('#24140d', .15), 0)
            g.dazu(kugel(kopfpunkt(m, r * 1.03, s * 23 - 3, 7.5), .0165, 16), mat('#ffffff', .2, leucht=1), 0)
        b = [kopfpunkt(m, r * 1.01, s * (23 + d), h) for d, h in ((-11, 23), (0, 27), (11, 22))]
        g.dazu(rohr(b, [.014, .022, .012]), mat(brauen, .7), 0)
        g.dazu(kugel(kopfpunkt(m, r * .955, s * 38, -14), (.062, .022, .042), 20, (0, 0, math.radians(s * 38))), mat('#ef8f77', .7), 0)
    g.dazu(kugel(kopfpunkt(m, r * 1.02, 0, -7), (.045, .042, .04), 24), hm, .010)
    mund = [kopfpunkt(m, r * 1.0, d, h) for d, h in ((-13, -21), (0, -21 - 7 * froh), (13, -21))]
    if haar:
        g.dazu(haare(m, r, haar), mat(haar, .6))
    if bart:
        def f(u, v):
            az = -98 + 196 * u
            seite = abs(az) / 98
            oben = -17 + 30 * seite ** 2.4 + (3.5 * math.cos(math.radians(az * 5)) if abs(az) < 40 else 0)
            unten = -78 + 30 * seite
            ho = oben + (unten - oben) * v
            q = kopfpunkt(m, r * (1.03 + .13 * math.sin(math.pi * min(1, v * 1.05)) * (1 - .6 * seite)), az, ho)
            q.z -= .10 * v * (1 - seite) ** .8
            return q
        g.dazu(flaeche(f, 40, 14, .04), mat(bart, .75), KONTUR * .8, sub=1)
        mund = [p + Vector((0, -.055, -.005)) for p in mund]
    g.dazu(rohr(mund, [.010, .016, .010]), mat('#5a2418', .5), 0)


def _weich(a, b, x):
    t = max(0, min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def haare(m, r, farbe, tief=0):
    """Eine durchgehende Haube: vorne Pony, seitlich und hinten länger."""
    def f(u, v):
        az = (360 * u + 180) % 360  # Naht hinten
        vorn = min(az, 360 - az)
        pony = 35 + 6 * math.cos(math.radians(az * 5))
        hinten = -26 - tief + 3 * math.cos(math.radians(az * 8))
        unten = pony + (hinten - pony) * _weich(50, 66, vorn)
        return kopfpunkt(m, r * (1.07 + .02 * math.cos(math.radians(az * 8)) * v), az, 90 + (unten - 90) * v)
    return flaeche(f, 180, 18, .05)


def tuch(g, m, r, farbe, lang=.62, breit=1.14, offen=50, band=None, falten=9):
    """Kopftuch: liegt über dem Kopf und fällt über die Schultern (eine durchgehende Fläche)."""
    def f(u, v):
        az = (360 * u + 180) % 360  # Naht hinten
        vorn = min(az, 360 - az)
        zu = _weich(offen - 2, offen + 20, vorn)
        ende = .36 + (1 - .36) * zu  # vorne nur bis zur Stirn
        w = v * ende
        if w < .5:
            return kopfpunkt(m, r * breit, az, 90 - 90 * (w / .5))
        t = (w - .5) / .5
        rr = r * breit * (1 + .20 * t + .045 * t * math.cos(falten * math.radians(az)))
        a = math.radians(az)
        return Vector((m[0] + rr * math.sin(a), m[1] - rr * math.cos(a) * (1 + .1 * t), m[2] - lang * t))
    g.dazu(flaeche(f, 240, 28, .035), mat(farbe, .8))
    if band:
        g.dazu(ring((m[0], m[1] + .01, m[2] + r * .62), r * .98, .038, (math.radians(-6), 0, 0)), mat(band, .7), KONTUR * .7)


def arm(g, schulter, ellbogen, hand, stoff, haut, dick=.105):
    g.dazu(rohr([schulter, ellbogen, hand], [dick * .95, dick * 1.05, dick * 1.18]), mat(stoff, .75))
    r = (Vector(hand) - Vector(ellbogen)).normalized()
    h = Vector(hand) + r * .055
    g.dazu(kugel(h, .082, 28), mat(haut, .5, weich=.12))
    return h


def fuesse(g, farbe='#6b4327'):
    for s in (-1, 1):
        g.dazu(kugel((s * .15, -.20, .055), (.11, .17, .07)), mat(farbe, .7))


def koerper(g, unter, ueber, saum=None, breit=1.0, hoehe=1.0, guertel=None, offen=34):
    b = breit
    g.dazu(drehkoerper([(.36 * b, .05), (.35 * b, .2), (.29 * b, .55), (.27 * b, .8), (.22 * b, .97), (.10, 1.06)], 9, .05), mat(unter, .8))
    if guertel:
        g.dazu(ring((0, 0, .60), .285 * b, .035), mat(guertel, .7), KONTUR * .7)
    if ueber:
        prof = [(1.02, .15), (1.0, .35), (.93, .6), (.86, .82), (.72, .97), (.36, 1.07)]
        def f(u, v):
            az = offen * (1 - .55 * v) + (360 - 2 * offen * (1 - .55 * v)) * u
            t = v * (len(prof) - 1)
            i = min(len(prof) - 2, int(t))
            t -= i
            r = (prof[i][0] * (1 - t) + prof[i + 1][0] * t) * .425 * b
            z = prof[i][1] * (1 - t) + prof[i + 1][1] * t
            r *= 1 + .045 * (1 - v) * math.cos(8 * math.radians(az))
            a = math.radians(az)
            return Vector((r * math.sin(a), -r * math.cos(a) * .95, z))
        g.dazu(flaeche(f, 72, 20, .045), mat(ueber, .8), sub=1)
        if saum:
            def s(u, v):
                q = f(u, 0)
                return Vector((q.x * 1.035, q.y * 1.035, .115 + .085 * v))
            g.dazu(flaeche(s, 72, 2, .055), mat(saum, .35, .5), KONTUR * .7, sub=1)


def stab(g, x, y, h=1.75, krumm=True, farbe='#8a5a2f'):
    p = [(x, y, .02), (x + .012, y, h * .5), (x, y, h * .86)]
    r = [.032, .034, .034]
    if krumm:
        p += [(x + .03, y, h), (x + .15, y, h + .08), (x + .25, y, h - .02), (x + .21, y, h - .12)]
        r += [.036, .038, .036, .03]
    g.dazu(rohr(p, r), mat(farbe, .75))


# ---------------------------------------------------------------- Figuren
def maria():
    g = Gruppe('maria')
    fuesse(g)
    koerper(g, '#f7efe0', '#2f6fc4', '#ffd98a', offen=40)
    m = (0, -.02, 1.33)
    kopf(g, m, HAUT[0], '#5b3420', froh=1.2, zu=True)
    tuch(g, m, .36, '#8cc7f2', lang=.55)
    arm(g, (-.27, -.02, .93), (-.34, -.20, .68), (-.10, -.40, .78), '#2f6fc4', HAUT[0])
    arm(g, (.27, -.02, .93), (.34, -.20, .68), (.10, -.40, .78), '#2f6fc4', HAUT[0])
    return g


def josef():
    g = Gruppe('josef')
    fuesse(g)
    koerper(g, '#ead9b8', '#9a5b30', None, breit=1.08, guertel='#5a3018')
    m = (0, -.02, 1.38)
    kopf(g, m, HAUT[1], '#4a2a18', '#5a341f', brauen='#3a2012')
    h = arm(g, (.29, -.02, .97), (.44, -.14, .74), (.50, -.33, .92), '#9a5b30', HAUT[1])
    stab(g, h.x, h.y - .01, 1.55, krumm=False)
    # Laterne an der anderen Hand
    h = arm(g, (-.29, -.02, .97), (-.44, -.14, .74), (-.46, -.36, .74), '#9a5b30', HAUT[1])
    laterne(g, (h.x, h.y - .02, h.z - .33))
    return g


def laterne(g, p, gross=1.0):
    x, y, z = p
    s = gross
    ei = mat('#4a3b34', .4, .6)
    g.dazu(quader((x, y, z), (.2 * s, .2 * s, .04 * s), .012), ei, KONTUR * .7)
    g.dazu(quader((x, y, z + .13 * s), (.13 * s, .13 * s, .2 * s), .03), mat('#ffb53a', .4, leucht=5), KONTUR * .5)
    for a in (-1, 1):
        for b in (-1, 1):
            g.dazu(rohr([(x + a * .08 * s, y + b * .08 * s, z), (x + a * .08 * s, y + b * .08 * s, z + .24 * s)], [.013 * s] * 2), ei, 0)
    g.dazu(drehkoerper([(.13 * s, 0), (.12 * s, .03 * s), (.05 * s, .09 * s), (.02 * s, .11 * s)], p=(x, y, z + .24 * s)), ei, KONTUR * .7)
    g.dazu(ring((x, y, z + .385 * s), .045 * s, .011 * s, (math.pi / 2, 0, 0)), ei, 0)


def kind():
    """Krippe mit dem Kind: ruhig und schlicht, kein Strahlenkranz."""
    g = Gruppe('kind')
    holz, dunkel = mat('#9c6434', .75), mat('#7b4a25', .75)
    for y in (-.24, .24):
        g.dazu(rohr([(-.38, y, .03), (.30, y, .44)], [.045] * 2), dunkel)
        g.dazu(rohr([(.38, y, .03), (-.30, y, .44)], [.045] * 2), dunkel)
    for i, (y, z, w) in enumerate(((-.25, .40, 28), (-.31, .52, 28), (.25, .40, -28), (.31, .52, -28))):
        g.dazu(quader((0, y, z), (1.0, .05, .13), .02, (math.radians(w), 0, 0)), holz)
    for s in (-1, 1):
        g.dazu(quader((s * .49, 0, .46), (.05, .56, .24), .02), holz)
    g.dazu(kugel((0, 0, .50), (.47, .27, .12)), mat('#f0bf4c', .9), 0)
    rnd = random.Random(4)
    for i in range(90):
        a = rnd.uniform(0, 6.283)
        x, y = .44 * math.cos(a) * rnd.uniform(.75, 1.05), .27 * math.sin(a) * rnd.uniform(.75, 1.05)
        z = .55 + rnd.uniform(0, .05)
        d = Vector((math.cos(a) * rnd.uniform(.05, .17), math.sin(a) * rnd.uniform(.03, .11), rnd.uniform(-.06, .11)))
        g.dazu(rohr([(x, y, z), tuple(Vector((x, y, z)) + d)], [.014, .007], 3), mat(rnd.choice(['#ffd766', '#f3c14a', '#dca238']), .9), .006)
    # Kind in Windeln, Kopf leicht erhöht, schaut nach vorne oben
    leib = kugel((.06, -.03, .65), (.29, .155, .13), dreh=(0, math.radians(8), 0))
    g.dazu(leib, mat('#fffaf0', .85))
    for x in (-.02, .10, .22):
        g.dazu(ring((x, -.03, .655 - x * .12), .135, .013, (0, math.radians(90 + 16), 0), (1, 1, 1)), mat('#e4d6bd', .85), 0)
    k = (-.26, -.07, .74)
    g.dazu(kugel(k, .155), mat(HAUT[3], .5, weich=.12))
    g.dazu(kugel((k[0] - .015, k[1] + .035, k[2] + .02), (.165, .155, .165)), mat('#fffaf0', .85))
    for s in (-1, 1):
        pts = [kopfpunkt(k, .158, s * 24 + d + 6, h) for d, h in ((-9, 3), (0, -2), (9, 3))]
        g.dazu(rohr(pts, [.006, .010, .006]), mat('#2a1810', .4), 0)
        g.dazu(kugel(kopfpunkt(k, .148, s * 38 + 6, -14), (.028, .012, .02), 16), mat('#ef8f77', .7), 0)
    g.dazu(rohr([kopfpunkt(k, .158, d + 6, h) for d, h in ((-10, -20), (0, -26), (10, -20))], [.005, .008, .005]), mat('#5a2418', .5), 0)
    return g


def hirte():
    g = Gruppe('hirte')
    fuesse(g)
    koerper(g, '#f1e3c4', '#3f7f4c', None, guertel='#7a4624')
    m = (0, -.02, 1.34)
    kopf(g, m, HAUT[1], '#3c2213', '#4a2c1a', brauen='#3a2012', froh=1.3)
    tuch(g, m, .36, '#f6efe0', lang=.5, band='#b5483a')
    h = arm(g, (.28, -.02, .94), (.42, -.14, .72), (.48, -.34, .90), '#3f7f4c', HAUT[1])
    stab(g, h.x, h.y - .01, 1.72)
    h = arm(g, (-.28, -.02, .94), (-.40, -.16, .70), (-.30, -.42, .74), '#3f7f4c', HAUT[1])
    kanne(g, (h.x - .03, h.y - .07, h.z - .08), .85)
    return g


def kanne(g, p, s=1.0):
    """Thermoskanne vom Kirchenkaffee, der kleine Gag am Rand."""
    x, y, z = p
    g.dazu(drehkoerper([(.075 * s, 0), (.08 * s, .02 * s), (.08 * s, .2 * s), (.055 * s, .25 * s)], p=p), mat('#d8483a', .3), KONTUR * .7)
    g.dazu(drehkoerper([(.083 * s, .07 * s), (.083 * s, .12 * s)], p=p), mat('#f7efe0', .4), 0)
    g.dazu(drehkoerper([(.06 * s, .24 * s), (.06 * s, .31 * s), (.05 * s, .33 * s)], p=p), mat('#c9d2da', .25, .8), KONTUR * .7)


def hirtenkind():
    g = Gruppe('hirtenkind')
    fuesse(g)
    koerper(g, '#e7cfa0', '#c9762c', None, guertel='#5a3018')
    m = (0, -.02, 1.32)
    kopf(g, m, HAUT[2], '#24140d', froh=1.6, brauen='#24140d')
    arm(g, (-.27, -.02, .93), (-.36, -.18, .70), (-.13, -.42, .66), '#c9762c', HAUT[2])
    arm(g, (.27, -.02, .93), (.36, -.18, .70), (.13, -.42, .66), '#c9762c', HAUT[2])
    # Lamm auf dem Arm
    lamm = schaf(None, lamm=True, in_gruppe=g, bei=(0, -.42, .62), s=.52)
    return g


def _wolle(p, r, saat, n=70, puff=.20):
    rnd = random.Random(saat)
    bpy.ops.object.select_all(action='DESELECT')
    teile = [kugel(p, [x * .93 for x in r], 24)]
    for i in range(n):  # Fibonacci-Kugel: gleichmäßige Locken
        h = 1 - 2 * (i + .5) / n
        w = i * 2.39996
        q = math.sqrt(1 - h * h)
        o = (p[0] + r[0] * q * math.cos(w), p[1] + r[1] * q * math.sin(w), p[2] + r[2] * h)
        teile.append(kugel(o, puff * min(r) * rnd.uniform(1.0, 1.25), 14))
    bpy.ops.object.select_all(action='DESELECT')
    for t in teile:
        t.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.join()
    ob = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    re = ob.modifiers.new('re', 'REMESH')
    re.mode, re.voxel_size = 'VOXEL', .02 * max(.5, min(r) / .3)
    bpy.ops.object.modifier_apply(modifier='re')
    sm = ob.modifiers.new('sm', 'SMOOTH')
    sm.iterations, sm.factor = 4, .5
    bpy.ops.object.modifier_apply(modifier='sm')
    ob.select_set(False)
    return ob


def schaf(name, muetze=False, lamm=False, in_gruppe=None, bei=(0, 0, 0), s=1.0, saat=1):
    """Schaf, schaut nach vorne (−Y) mit Kopf leicht seitlich."""
    g = in_gruppe or Gruppe(name)
    x, y, z = bei
    P = lambda a, b, c: (x + a * s, y + b * s, z + c * s)
    wolle, haut, dunkel = mat('#fff6e6', .95), mat('#f1cfae', .6, weich=.1), mat('#4a2f22', .7)
    if not in_gruppe:
        for a in (-.17, .17):
            for b in (-.14, .24):
                g.dazu(rohr([P(a, b, .02), P(a, b, .3)], [.055 * s, .06 * s]), dunkel)
    g.dazu(_wolle(P(0, .06, .47), (.34 * s, .40 * s, .30 * s), saat), wolle)
    k = P(0, -.40, .66)
    g.dazu(kugel(k, (.185 * s, .20 * s, .20 * s), dreh=(math.radians(12), 0, 0)), haut)
    g.dazu(_wolle(P(0, -.34, .83), (.17 * s, .15 * s, .10 * s), saat + 5, 26, .42), wolle, KONTUR * .8)
    for q in (-1, 1):
        g.dazu(kugel(P(q * .235, -.36, .70), (.10 * s, .04 * s, .055 * s), 24, (0, math.radians(q * 22), 0)), haut, KONTUR * .8)
        g.dazu(kugel(P(q * .085, -.575, .70), (.03 * s, .02 * s, .042 * s), 20), mat('#24140d', .15), 0)
        g.dazu(kugel(P(q * .085 - .008, -.594, .715), .010 * s, 12), mat('#ffffff', .2, leucht=1), 0)
        g.dazu(kugel(P(q * .125, -.553, .625), (.032 * s, .015 * s, .022 * s), 16), mat('#ef8f77', .7), 0)
    g.dazu(kugel(P(0, -.605, .625), (.038 * s, .02 * s, .024 * s), 16), mat('#7a4030', .5), 0)
    g.dazu(rohr([P(-.045, -.588, .575), P(0, -.594, .558), P(.045, -.588, .575)], [.006 * s, .009 * s, .006 * s]), mat('#5a2418', .5), 0)
    if muetze:
        mz = P(0, -.36, .83)
        g.dazu(drehkoerper([(.20 * s, 0), (.205 * s, .06 * s), (.17 * s, .16 * s), (.07 * s, .235 * s), (.01, .25 * s)], p=mz), mat('#d8362f', .9))
        g.dazu(ring((mz[0], mz[1], mz[2] + .025 * s), .20 * s, .042 * s), mat('#fff6e6', .95), KONTUR * .8)
        g.dazu(_wolle((mz[0], mz[1], mz[2] + .285 * s), (.062 * s,) * 3, 9, 16, .4), mat('#fff6e6', .95), KONTUR * .8)
    return g


def _huftier(name, fell, horn, ohrlang, maul, huf='#3a2418', maehne=None):
    g = Gruppe(name)
    f = mat(fell, .75)
    teile = [kugel((0, .18, .74), (.40, .62, .35)), kugel((0, -.52, 1.20), (.27, .28, .27)),
             rohr([(0, -.10, .84), (0, -.42, 1.12)], [.29, .23])]
    for a in (-.23, .23):
        for b in (-.18, .54):
            teile.append(rohr([(a, b, .06), (a, b, .30), (a * .9, b, .60)], [.095, .10, .17]))
            g.dazu(kugel((a, b - .01, .055), (.115, .125, .075)), mat(huf, .6))
    g.dazu(verschmelzen(teile), f)
    g.dazu(kugel((0, -.74, 1.07), (.205, .19, .165)), mat(maul, .6, weich=.05))
    for q in (-1, 1):
        g.dazu(kugel((q * .085, -.905, 1.10), (.026, .018, .032), 16), mat('#3a2018', .5), 0)
        g.dazu(kugel((q * .135, -.755, 1.285), (.043, .03, .062), 24, (math.radians(-10), 0, math.radians(q * 18))), mat('#24140d', .15), 0)
        g.dazu(kugel((q * .135 - .012, -.785, 1.312), .015, 12), mat('#ffffff', .2, leucht=1), 0)
        g.dazu(rohr([(q * .08, -.725, 1.39), (q * .14, -.73, 1.41), (q * .20, -.69, 1.385)], [.010, .016, .010]), mat('#4a2a18', .7), 0)
        if ohrlang:
            g.dazu(kugel((q * .19, -.44, 1.62), (.075, .05, .25), 28, (math.radians(-6), math.radians(q * 16), 0)), f)
            g.dazu(kugel((q * .192, -.485, 1.62), (.042, .02, .19), 24, (math.radians(-6), math.radians(q * 16), 0)), mat('#e6a893', .7), 0)
        else:
            g.dazu(kugel((q * .36, -.46, 1.27), (.15, .05, .075), 28, (0, math.radians(q * 18), 0)), f)
        if horn:
            g.dazu(rohr([(q * .17, -.46, 1.40), (q * .33, -.47, 1.47), (q * .36, -.50, 1.63)], [.062, .05, .014]), mat('#f7ead0', .45))
    g.dazu(rohr([(-.085, -.885, .985), (0, -.90, .965), (.085, -.885, .985)], [.008, .013, .008]), mat('#5a2418', .5), 0)
    if maehne:
        for i in range(5):
            t = i / 4
            g.dazu(kugel((0, -.62 + .52 * t, 1.47 - .36 * t ** 2), (.075, .11, .10), 20), mat(maehne, .85), KONTUR * .8)
    else:
        g.dazu(_wolle((0, -.60, 1.45), (.13, .09, .07), 3, 18, .5), mat('#7a4424', .85), KONTUR * .8)
    g.dazu(rohr([(0, .75, .9), (.13, .92, .7), (.16, .92, .45)], [.035, .03, .055]), f)
    return g


def ochse():
    return _huftier('ochse', '#b06a32', True, False, '#f3cfa6')


def esel():
    return _huftier('esel', '#959bab', False, True, '#f1ece2', maehne='#4b4c59')


def _krone(g, m, r, zacken=7, stein='#e0403a'):
    au = mat(GOLD, .22, .85)
    z0 = m[2] + r * .72
    def f(u, v):
        a = 2 * math.pi * u
        spitz = abs((u * zacken) % 1 - .5) * 2
        h = .10 + .13 * spitz ** 1.2
        rr = r * .80 * (1 + .10 * v)
        return Vector((m[0] + rr * math.cos(a), m[1] + rr * math.sin(a), z0 + h * v))
    g.dazu(flaeche(f, zacken * 12, 6, .035), au)
    g.dazu(ring((m[0], m[1], z0 + .01), r * .81, .032), au, KONTUR * .7)
    for i in range(zacken):
        a = 2 * math.pi * (i) / zacken
        g.dazu(kugel((m[0] + r * .885 * math.cos(a), m[1] + r * .885 * math.sin(a), z0 + .25), .03, 16), au, KONTUR * .6)
        b = a + math.pi / zacken
        g.dazu(kugel((m[0] + r * .86 * math.cos(b), m[1] + r * .86 * math.sin(b), z0 + .065), .026, 16), mat(stein, .15), 0)


def _pelz(g, breit=1.0):
    for i in range(16):
        a = 2 * math.pi * i / 16
        g.dazu(kugel((.255 * breit * math.sin(a), -.235 * breit * math.cos(a), 1.0 + .02 * math.cos(a)), .078, 18), mat('#fff6e6', .95), KONTUR * .7)


def koenig(nr):
    """1 = Gold, 2 = Weihrauch, 3 = Myrrhe"""
    d = [
        dict(haut=HAUT[0], unter='#ffe3a3', mantel='#c22f3c', haar='#d9d5cc', bart='#efebe2', stein='#3f7fe0', brauen='#b9b4aa'),
        dict(haut=HAUT[2], unter='#f7d9ff', mantel='#6b3fb5', haar='#24140d', bart='#2f1c13', stein='#36b37e', brauen='#24140d'),
        dict(haut=HAUT[1], unter='#d6f3ea', mantel='#138a83', haar='#6b3d1e', bart='#7a4824', stein='#e0403a', brauen='#4a2a18'),
    ][nr - 1]
    g = Gruppe(f'weiser{nr}')
    fuesse(g, '#c98a2b')
    koerper(g, d['unter'], d['mantel'], GOLD, breit=1.05, guertel=GOLD)
    m = (0, -.02, 1.38)
    if nr == 2:  # Turban
        kopf(g, m, d['haut'], None, d['bart'], brauen=d['brauen'])
        for i, (h, rr, dd) in enumerate(((.17, .30, .095), (.27, .26, .10), (.36, .18, .10))):
            g.dazu(ring((0, .0, m[2] + h), rr, dd, (math.radians((-9, 8, -5)[i]), math.radians((6, -8, 5)[i]), 0)), mat('#f4ecff' if i % 2 == 0 else '#e2d0ff', .8))
        g.dazu(kugel((0, .0, m[2] + .40), (.16, .16, .12)), mat('#f4ecff', .8))
        g.dazu(kugel((0, -.375, m[2] + .235), (.06, .035, .075), 24), mat(d['stein'], .12), KONTUR * .7)
        g.dazu(ring((0, -.365, m[2] + .235), .068, .017, (math.pi / 2, 0, 0), (1, 1, 1.2)), mat(GOLD, .22, .85), 0)
    else:
        kopf(g, m, d['haut'], d['haar'], d['bart'], brauen=d['brauen'])
        _krone(g, m, .37, stein=d['stein'])
    _pelz(g, 1.05)
    arm(g, (-.29, -.02, .92), (-.40, -.20, .66), (-.13, -.45, .68), d['mantel'], d['haut'])
    arm(g, (.29, -.02, .92), (.40, -.20, .66), (.13, -.45, .68), d['mantel'], d['haut'])
    au = mat(GOLD, .22, .85)
    y, z = -.55, .72
    if nr == 1:  # Kästchen mit Goldmünzen
        g.dazu(quader((0, y, z + .06), (.32, .22, .15), .025), mat('#8c4a22', .6))
        for a in (-.10, .10):
            g.dazu(quader((a, y, z + .06), (.035, .235, .165), .01), au, KONTUR * .5)
        for i in range(14):
            q = random.Random(i)
            g.dazu(kugel((q.uniform(-.11, .11), y + q.uniform(-.06, .06), z + .15 + q.uniform(0, .05)), (.042, .042, .02), 16, (q.uniform(-.6, .6), q.uniform(-.6, .6), 0)), au, KONTUR * .4)
    elif nr == 2:  # Räuchergefäß
        g.dazu(drehkoerper([(.05, 0), (.10, .015), (.035, .055), (.13, .12), (.145, .17), (.13, .20)], p=(0, y, z - .02)), au)
        g.dazu(drehkoerper([(.14, 0), (.12, .06), (.045, .12), (.02, .16)], p=(0, y, z + .18)), au)
        g.dazu(kugel((0, y, z + .36), .03, 16), mat(d['stein'], .15), KONTUR * .6)
    else:  # Salbgefäß
        g.dazu(drehkoerper([(.08, 0), (.13, .05), (.145, .13), (.09, .22), (.055, .26), (.075, .30)], p=(0, y, z - .03)), mat('#2fae9f', .25))
        g.dazu(ring((0, y, z + .10), .146, .016), au, 0)
        g.dazu(kugel((0, y, z + .31), (.055, .055, .045), 20), au, KONTUR * .7)
    return g


def geschenk(papier, band, muster):
    """Paket: Unterteil und Deckel getrennt, damit der Deckel im Spiel wegfliegen kann."""
    u, d = Gruppe('paket_unten'), Gruppe('paket_deckel')
    pm, bm = mat(papier, .38), mat(band, .28, .25)
    u.dazu(quader((0, 0, .55), (1.5, 1.5, 1.1), .09, seg=5), pm, .035)
    u.dazu(quader((0, 0, .55), (.30, 1.53, 1.09), .03), bm, .022)
    u.dazu(quader((0, 0, .55), (1.53, .30, 1.09), .03), bm, .022)
    rnd = random.Random(3)
    mm = mat(muster, .5)
    for sx in (-1, 1):  # aufgesetzte Punkte auf den beiden Vorderseiten
        for (a, h) in ((.36, .30), (.60, .58), (.34, .80)):
            for t in (-1, 1):
                p = (t * a, -.752, h) if sx < 0 else (.752, t * a, h)
                r = (.058, .012, .058) if sx < 0 else (.012, .058, .058)
                u.dazu(kugel(p, r, 24), mm, 0)
    d.dazu(quader((0, 0, 1.20), (1.68, 1.68, .30), .08, seg=5), pm, .035)
    d.dazu(quader((0, 0, 1.205), (.32, 1.71, .31), .04), bm, .022)
    d.dazu(quader((0, 0, 1.205), (1.71, .32, .31), .04), bm, .022)
    # Schleife: zwei große Schlaufen, zwei Enden, Knoten
    for s in (-1, 1):
        def f(q, v, s=s):
            w = 2 * math.pi * q
            br = .17 + .07 * math.sin(w / 2) ** 2
            x = s * (.02 + .62 * math.sin(w / 2) ** 1.0 * (1 - .16 * math.cos(w)))
            z = 1.47 + .30 * math.sin(w) * -1 * .9 + .16 * math.sin(w / 2)
            return Vector((x * .82 - (v - .5) * .1, (v - .5) * 2 * br + x * -.25, z))
        d.dazu(flaeche(f, 40, 8, .05), bm, .025, sub=1)
        def e(q, v, s=s):
            x = s * (.05 + .55 * q)
            return Vector((x * .75 + (v - .5) * .2, -.12 - .62 * q + (v - .5) * .18, 1.44 - .02 * q - .05 * math.sin(3.1 * q) + (.03 if q < .2 else 0)))
        d.dazu(flaeche(e, 16, 6, .045), bm, .025, sub=1)
    d.dazu(kugel((0, 0, 1.50), (.17, .19, .15)), bm, .025)
    return u, d


def stern(g, p, r, dick=.1, farbe='#ffd23f', leucht=1.6):
    v, f = [], []
    n = 16
    for i in range(n):
        a = math.pi / 2 + 2 * math.pi * i / n
        rr = r * (1.0 if i % 4 == 0 else .62 if i % 2 == 0 else .30)
        v.append((p[0] + rr * math.cos(a), p[1], p[2] + rr * math.sin(a)))
    v += [(p[0], p[1] - dick, p[2]), (p[0], p[1] + dick, p[2])]
    for i in range(n):
        f += [(i, (i + 1) % n, n), ((i + 1) % n, i, n + 1)]
    return g.dazu(_netz('stern', v, f), mat(farbe, .3, leucht=leucht), .03, glatt=False)


# ---------------------------------------------------------------- Kulisse
def stall():
    g = Gruppe('stall')
    rnd = random.Random(8)
    holz = ['#8d5730', '#9a6136', '#84502b', '#a2683b']
    for i in range(13):  # Rückwand aus Brettern
        x = -2.2 + i * (4.4 / 12)
        g.dazu(quader((x, 2.05, 1.05 + (2.2 - abs(x)) * .30), (.355, .09, 2.1 + (2.2 - abs(x)) * .60), .025), mat(rnd.choice(holz), .85), .014)
    for s in (-1, 1):
        for i in range(5):  # Seitenwand halbhoch
            g.dazu(quader((s * 2.28, 1.15, .22 + i * .33), (.09, 1.75, .31), .025), mat(rnd.choice(holz), .85), .014)
        g.dazu(quader((s * 2.3, .22, 1.02), (.23, .23, 2.06), .04), mat('#74441f', .8))
        g.dazu(quader((s * 2.3, 2.1, 1.02), (.23, .23, 2.06), .04), mat('#74441f', .8))
        g.dazu(quader((s * 1.93, .20, 1.72), (.13, .13, .95), .03, (0, math.radians(-45 * s), 0)), mat('#74441f', .8))
    g.dazu(quader((0, .22, 2.08), (5.0, .22, .20), .04), mat('#7d4a24', .8))
    g.dazu(quader((0, .22, 2.62), (.18, .18, 1.0), .03), mat('#74441f', .8))
    # Strohdach: vier Lagen je Seite, unten ausgefranst
    wink = math.atan2(1.25, 2.75)
    for s in (-1, 1):
        for i in range(4):
            def f(u, v, i=i, s=s):
                y = -.42 + 2.95 * u
                l0 = i * .78 - .04
                fr = .07 * math.sin(u * 47 + i * 2) + .05 * math.sin(u * 91 + i)
                l = l0 + (1.0 + fr) * v if i < 3 else l0 + (.92 + fr) * v
                h = 3.36 - l * math.sin(wink) + .10 + (.10 - .07 * (1 - v)) - i * .004 + .025 * math.sin(u * 47 + i * 2) * v
                return Vector((s * l * math.cos(wink), y, h))
            g.dazu(flaeche(f, 90, 8, .11), mat(('#eab64a', '#dca33c', '#eab64a', '#d59a35')[i], .9), .018)
        # Schnee auf dem Dach
        def sch(u, v, s=s):
            y = -.47 + 3.05 * u
            l = (1.18 + .22 * math.sin(u * 13 + s) + .12 * math.sin(u * 29)) * v
            dick = .17 * (1 - v ** 6)
            return Vector((s * l * math.cos(wink), y, 3.58 - l * math.sin(wink) + dick * .7))
        g.dazu(flaeche(sch, 60, 16, .13), mat('#f4f8ff', .8, weich=.05), .018, sub=1)
    return g


def haengelaterne():
    g = Gruppe('haengelaterne')
    g.dazu(rohr([(0, .22, 2.02), (0, .22, 1.96)], [.014] * 2), mat('#4a3b34', .4), 0)
    laterne(g, (0, .22, 1.62), .95)
    return g


def _huegel(x, y):
    """Bodenhöhe: um den Stall herum eben, nach hinten Hügel."""
    fern = _weich(3.0, 9.0, y)
    rand = _weich(3.2, 7, abs(x)) * .25
    return fern * (1.0 + .55 * math.sin(x * .55 + 1.0) + .30 * math.sin(x * 1.1 + y * .5)) + rand * _weich(-1, 4, y)


def boden(nur_flach=False):
    g = Gruppe('boden')
    def f(u, v):
        x, y = -16 + 32 * u, -9 + 27 * v
        k = .018 * math.sin(x * 2.3 + y) * math.sin(y * 1.9 - x * .6)
        return Vector((x, y, _huegel(x, y) + k))
    g.dazu(flaeche(f, 150, 130, .05), mat('#e6eefc', .85, weich=.05), 0)
    return g


def stroh():
    g = Gruppe('stroh')
    def f(u, v):
        a = 2 * math.pi * u
        r = v * (1 + .07 * math.sin(a * 7) + .05 * math.sin(a * 13))
        return Vector((2.05 * r * math.cos(a), .75 + 1.35 * r * math.sin(a), .055 * (1 - v ** 3)))
    g.dazu(flaeche(f, 90, 8, .02), mat('#c9923f', .95), .012)
    rnd = random.Random(2)
    for i in range(170):
        a, r = rnd.uniform(0, 6.283), math.sqrt(rnd.uniform(0, 1.1))
        x, y, w, l = 2.05 * r * math.cos(a), .75 + 1.35 * r * math.sin(a), rnd.uniform(0, 3.14), rnd.uniform(.09, .2)
        g.dazu(rohr([(x, y, .055), (x + l * math.cos(w), y + l * math.sin(w), .06 + rnd.uniform(0, .05))], [.014, .008], 2),
               mat(rnd.choice(['#f3c65a', '#e2ae45', '#ffdb7d']), .9), 0)
    return g


def tanne(g, x, y, h, saat=0):
    z = _huegel(x, y) - .05
    g.dazu(rohr([(x, y, z), (x, y, z + h * .3)], [.09 * h, .08 * h]), mat('#5c3a22', .85))
    for i in range(3):
        b, u = h * (.36 - .085 * i), z + h * (.18 + .25 * i)
        g.dazu(drehkoerper([(b, 0), (b * .93, .03 * h), (b * .5, .19 * h), (.015, .37 * h)], 9, .13, p=(x, y, u)), mat(('#1f6a53', '#257860', '#2c876b')[i], .85))
        g.dazu(drehkoerper([(b * .60, 0), (b * .52, .04 * h), (b * .27, .13 * h), (.012, .235 * h)], 7, .28, p=(x, y, u + .145 * h)), mat('#f4f8ff', .85), 0)


def dorf():
    """Bethlehem auf dem Hügel: schlichte Häuser mit warmen Fenstern."""
    g = Gruppe('dorf')
    rnd = random.Random(11)
    farben = ['#8a86b8', '#9a93c0', '#7c7bae', '#a39bc4']
    warm = mat('#ffc44d', .4, leucht=4)
    for x, y, b, h, kuppel in ((-4.6, 11.5, 1.2, 1.2, 0), (-3.55, 11.0, 1.0, 1.7, 1), (-2.5, 11.6, 1.2, 1.1, 0), (-5.7, 10.7, 1.1, .95, 0),
                               (2.9, 12.0, 1.1, 1.2, 0), (3.9, 11.4, 1.15, 1.75, 1), (5.0, 11.7, 1.2, 1.15, 0), (6.0, 11.0, 1.1, 1.45, 0), (-1.5, 12.4, 1.0, 1.0, 0)):
        z = _huegel(x, y) - .25
        g.dazu(quader((x, y, z + h / 2), (b, 1.0, h), .05), mat(rnd.choice(farben), .85), .025)
        g.dazu(quader((x, y, z + h + .04), (b + .1, 1.1, .12), .05), mat('#f4f8ff', .85), .02)
        if kuppel:
            g.dazu(kugel((x, y, z + h + .05), (.42, .42, .42)), mat('#b9b0d6', .8), .025)
        for i in range(2 if b > 1.05 else 1):
            fx = x + (i - .5) * .5 if b > 1.05 else x
            g.dazu(quader((fx, y - .51, z + h * .62), (.17, .05, .27), .03), warm, 0)
    return g


def baeume():
    g = Gruppe('baeume')
    for x, y, h in ((-4.0, 3.6, 2.7), (-5.3, 5.2, 3.0), (-3.1, 5.8, 2.2), (4.1, 3.9, 2.9), (5.4, 5.0, 2.5), (3.2, 6.2, 2.1), (-6.6, 7, 2.6), (6.8, 7, 2.8)):
        tanne(g, x, y, h)
    return g


def himmel():
    me = _netz('himmel', [(-40, 24, -4), (40, 24, -4), (40, 24, 26), (-40, 24, 26)], [(0, 1, 2, 3)])
    m = bpy.data.materials.new('himmel')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out, em, ramp = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeEmission'), n.new('ShaderNodeValToRGB')
    geo, sep, mp = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value, mp.inputs['From Max'].default_value = -2.5, 9.5
    l.new(geo.outputs['Position'], sep.inputs[0])
    l.new(sep.outputs['Z'], mp.inputs[0])
    l.new(mp.outputs[0], ramp.inputs[0])
    l.new(ramp.outputs[0], em.inputs[0])
    l.new(em.outputs[0], out.inputs[0])
    e = ramp.color_ramp.elements
    e[0].color, e[1].color = lin('#6f7fd6'), lin('#141a4a')
    e[1].position = 1
    x = e.new(.45)
    x.color = lin('#3a429c')
    me.data.materials.append(m)
    me.visible_diffuse = me.visible_glossy = me.visible_shadow = False
    rnd = random.Random(21)
    stern_m = mat('#fff3cf', .5, leucht=3)
    for i in range(90):
        x, z, r = rnd.uniform(-11, 11), rnd.uniform(2.5, 13), rnd.choice([.028, .035, .05])
        k = kugel((x, 23.5, z), r, 10)
        k.data.materials.append(stern_m)
