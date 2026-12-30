# Baukasten für 3D-Gebäude der Ministries (Blender bpy, alles per Skript, keine fremden Vorlagen).
# Look: echte 3D-Formen mit Licht und Material, dazu die dunkelbraune Kontur der Spielwelt. Die Linien entstehen nicht
# am Modell, sondern aus einem zweiten Bild mit Teile-Nummern (zeichnen.py) – darum sind sie überall gleich dick.
import math
import random
from contextlib import contextmanager
import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

rad = math.radians
_mat, _netze = {}, {}
_M, _G = [Matrix()], [1]
_zaehler = [1, 1]


# ---------- Ort und Gruppen ----------
@contextmanager
def ort(x=0, y=0, z=0, dreh=0, gross=1, kipp=(0, 0)):
    g = gross if isinstance(gross, (tuple, list)) else (gross,) * 3
    m = Matrix.Translation((x, y, z)) @ Euler((rad(kipp[0]), rad(kipp[1]), rad(dreh))).to_matrix().to_4x4() @ Matrix.Diagonal((*g, 1))
    _M.append(_M[-1] @ m)
    yield
    _M.pop()


@contextmanager
def gruppe():
    """Teile einer Gruppe bekommen untereinander nur feine Linien, zu anderen Gruppen die kräftige."""
    _zaehler[0] += 1
    _G.append(_zaehler[0])
    yield
    _G.pop()


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mat.clear(); _netze.clear()
    _M[:] = [Matrix()]; _G[:] = [1]; _zaehler[:] = [1, 1]


def teil(netz, m, p=(0, 0, 0), dreh=(0, 0, 0), gross=1, fein=True, licht=False, glas=False, eigen=True, blatt=False, linie=True):
    """fein=False: keine Linien innerhalb der Gruppe. blatt: auch der Umriss nur fein (Laub). licht: leuchtet nachts. glas: Linien dahinter bleiben sichtbar."""
    ob = bpy.data.objects.new('t', netz)
    bpy.context.scene.collection.objects.link(ob)
    g = gross if isinstance(gross, (tuple, list)) else (gross,) * 3
    lok = Matrix.Translation(p) @ Euler([rad(w) for w in dreh]).to_matrix().to_4x4() @ Matrix.Diagonal((*g, 1))
    ob.matrix_world = _M[-1] @ lok
    if not netz.materials:
        netz.materials.append(m)
    if netz.materials[0] != m:
        ob.material_slots[0].link = 'OBJECT'
        ob.material_slots[0].material = m
    if eigen:
        _zaehler[1] += 1
    ob['gr'], ob['nr'] = _G[-1], (9999 if blatt else _zaehler[1] if fein else 0)
    ob['licht'], ob['glas'] = bool(licht), bool(glas)
    if not linie:
        ob['ohnelinie'] = True
    return ob


# ---------- Farben und Material ----------
def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def _neu(k):
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    _mat[k] = m
    n, l = m.node_tree.nodes, m.node_tree.links
    return m, n, l, n['Principled BSDF']


def stoff(farbe, rau=.55, metall=0, var=0, fleck=0, skala=3, bump=0, leucht=0, lack=0, durch=0, leuchtfarbe=None):
    """var: jede Insel (Blatt, Ziegel) etwas heller/dunkler. fleck: sanfte Farbwolken. bump: Oberfläche rau. lack: Glanzschicht."""
    k = ('s', farbe, rau, metall, var, fleck, skala, bump, leucht, lack, durch, leuchtfarbe)
    if k in _mat:
        return _mat[k]
    m, n, l, p = _neu(k)
    p.inputs['Base Color'].default_value = lin(farbe)
    p.inputs['Roughness'].default_value = rau
    p.inputs['Metallic'].default_value = metall
    if lack:
        p.inputs['Coat Weight'].default_value, p.inputs['Coat Roughness'].default_value = lack, .12
    if durch:
        p.inputs['Subsurface Weight'].default_value = durch
        p.inputs['Subsurface Radius'].default_value = (.12, .12, .05)
    if leucht:
        p.inputs['Emission Color'].default_value = lin(leuchtfarbe or farbe)
        p.inputs['Emission Strength'].default_value = leucht
    tc = n.new('ShaderNodeTexCoord')
    if var or fleck:
        hsv = n.new('ShaderNodeHueSaturation')
        hsv.inputs['Color'].default_value = lin(farbe)
        summe = n.new('ShaderNodeMath'); summe.operation = 'ADD'; summe.inputs[0].default_value = 1; summe.inputs[1].default_value = 0
        if var:
            g = n.new('ShaderNodeNewGeometry')
            r = n.new('ShaderNodeMapRange'); r.inputs[3].default_value, r.inputs[4].default_value = 1 - var, 1 + var
            oi = n.new('ShaderNodeObjectInfo')
            ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'; fr = n.new('ShaderNodeMath'); fr.operation = 'FRACT'
            l.new(g.outputs['Random Per Island'], ad.inputs[0]); l.new(oi.outputs['Random'], ad.inputs[1]); l.new(ad.outputs[0], fr.inputs[0])
            l.new(fr.outputs[0], r.inputs[0]); l.new(r.outputs[0], summe.inputs[0])
            h = n.new('ShaderNodeMapRange'); h.inputs[3].default_value, h.inputs[4].default_value = .5 - var * .06, .5 + var * .06
            l.new(fr.outputs[0], h.inputs[0]); l.new(h.outputs[0], hsv.inputs['Hue'])
        if fleck:
            no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = skala; no.inputs['Detail'].default_value = 3
            r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = .3, .7
            r.inputs[3].default_value, r.inputs[4].default_value = -fleck, fleck
            l.new(tc.outputs['Object'], no.inputs['Vector']); l.new(no.outputs[0], r.inputs[0]); l.new(r.outputs[0], summe.inputs[1])
        l.new(summe.outputs[0], hsv.inputs['Value']); l.new(hsv.outputs[0], p.inputs['Base Color'])
    if bump:
        no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = skala * 6; no.inputs['Detail'].default_value = 4
        b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .02
        l.new(tc.outputs['Object'], no.inputs['Vector']); l.new(no.outputs[0], b.inputs['Height']); l.new(b.outputs[0], p.inputs['Normal'])
    return m


def holz(farbe, achse='x', rau=.6, tiefe=.28, lack=0, var=.10):
    """Gemasertes Holz: lange Streifen in Richtung achse, jede Insel anders."""
    k = ('h', farbe, achse, rau, tiefe, lack, var)
    if k in _mat:
        return _mat[k]
    m, n, l, p = _neu(k)
    p.inputs['Roughness'].default_value = rau
    if lack:
        p.inputs['Coat Weight'].default_value, p.inputs['Coat Roughness'].default_value = lack, .15
    tc, ma, geo = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeNewGeometry')
    s = {'x': (1.1, 9, 9), 'y': (9, 1.1, 9), 'z': (9, 9, 1.1)}[achse]
    ma.inputs['Scale'].default_value = s
    co = n.new('ShaderNodeCombineXYZ'); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 37
    l.new(geo.outputs['Random Per Island'], mu.inputs[0]); [l.new(mu.outputs[0], co.inputs[i]) for i in range(3)]
    oi = n.new('ShaderNodeObjectInfo'); mu2 = n.new('ShaderNodeVectorMath'); mu2.operation = 'ADD'
    l.new(co.outputs[0], mu2.inputs[0]); mu3 = n.new('ShaderNodeMath'); mu3.operation = 'MULTIPLY'; mu3.inputs[1].default_value = 91
    l.new(oi.outputs['Random'], mu3.inputs[0]); l.new(mu3.outputs[0], mu2.inputs[1])
    l.new(tc.outputs['Object'], ma.inputs[0]); l.new(mu2.outputs[0], ma.inputs['Location'])
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1; no.inputs['Detail'].default_value = 3; no.inputs['Distortion'].default_value = .6
    l.new(ma.outputs[0], no.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    c = Vector(lin(farbe)[:3])
    e[0].position, e[0].color = .34, (*(c * (1 - tiefe * 1.6)), 1)
    e[1].position, e[1].color = .62, (*(c * 1.12), 1)
    x = e.new(.44); x.color = (*(c * (1 - tiefe * .25)), 1)
    l.new(no.outputs[0], r.inputs[0])
    hsv = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange')
    mr.inputs[3].default_value, mr.inputs[4].default_value = 1 - var, 1 + var
    ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'; fr = n.new('ShaderNodeMath'); fr.operation = 'FRACT'
    l.new(geo.outputs['Random Per Island'], ad.inputs[0]); l.new(oi.outputs['Random'], ad.inputs[1]); l.new(ad.outputs[0], fr.inputs[0])
    l.new(fr.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], hsv.inputs['Value'])
    l.new(r.outputs[0], hsv.inputs['Color']); l.new(hsv.outputs[0], p.inputs['Base Color'])
    b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .02
    l.new(no.outputs[0], b.inputs['Height']); l.new(b.outputs[0], p.inputs['Normal'])
    return m


def glas(farbe='#bfe6f5', dicht=.35, spiegel=.25, nacht='#ffc85a', nachtdicht=.75):
    """Scheibe: durchsichtig mit Tönung und Glanz."""
    k = ('g', farbe, dicht, spiegel)
    if k in _mat:
        return _mat[k]
    m, n, l, p = _neu(k)
    n.remove(p)
    aus = n['Material Output']
    tr, di, gl = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeEmission'), n.new('ShaderNodeBsdfGlossy')
    tr.inputs[0].default_value = lin(farbe)
    di.inputs[0].default_value, di.inputs[1].default_value = lin(farbe), .85
    gl.inputs['Roughness'].default_value = .06
    a, b = n.new('ShaderNodeMixShader'), n.new('ShaderNodeMixShader')
    a.inputs[0].default_value = dicht
    b.inputs[0].default_value = spiegel   # kein Fresnel: an der Innenseite der Scheibe würde er dunkel spiegeln
    l.new(tr.outputs[0], a.inputs[1]); l.new(di.outputs[0], a.inputs[2])
    l.new(a.outputs[0], b.inputs[1]); l.new(gl.outputs[0], b.inputs[2]); l.new(b.outputs[0], aus.inputs[0])
    m['nacht'], m['nachtdicht'] = nacht, nachtdicht
    return m


def leuchte(farbe, staerke=2.0, nacht=None, nachtdicht=1.0):
    m = stoff(farbe, .4, leucht=staerke)
    m['nacht'], m['nachtdicht'] = nacht or farbe, nachtdicht
    return m


def fenster_mat():
    """Blaues Fensterglas wie bei den anderen Gebäuden, oben heller; nachts warm-gelb."""
    k = ('fenster',)
    if k in _mat:
        return _mat[k]
    m, n, l, p = _neu(k)
    tc, sep, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Generated'], sep.inputs[0]); l.new(sep.outputs[2], r.inputs[0])
    e = r.color_ramp.elements
    e[0].color, e[1].color = lin('#1f7fd0'), lin('#5cc0f6')
    l.new(r.outputs[0], p.inputs['Base Color']); l.new(r.outputs[0], p.inputs['Emission Color'])
    p.inputs['Emission Strength'].default_value = .22
    p.inputs['Roughness'].default_value = .12
    m['nacht'], m['nachtdicht'] = '#ffd268', 1.0
    return m


# ---------- Netze ----------
def netz(v, f, glatt=True):
    me = bpy.data.meshes.new('n')
    me.from_pydata([tuple(x) for x in v], [], f)
    if glatt:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    return me


def _bm(k, bau):
    if k in _netze:
        return _netze[k].copy()
    bm = bmesh.new(); bau(bm)
    me = bpy.data.meshes.new('n'); bm.to_mesh(me); bm.free()
    _netze[k] = me
    return me.copy()


def kasten_netz(g, fase=.03, seg=3):
    k = ('k', tuple(round(x, 4) for x in g), fase, seg)

    def bau(bm):
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=g, verts=bm.verts)
        gross = set()
        if fase:
            r = bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(fase, min(g) * .45), segments=seg, profile=.5, affect='EDGES')
            for f in r['faces']:
                f.smooth = True
    return _bm(k, bau)


def kasten(p, g, m, fase=.03, dreh=(0, 0, 0), seg=3, **kw):
    return teil(kasten_netz(g, fase, seg), m, p, dreh, **kw)


def kugel(p, r, m, dreh=(0, 0, 0), fein_=4, **kw):
    def bau(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=fein_, radius=1)
        for f in bm.faces:
            f.smooth = True
    return teil(_bm(('ku', fein_), bau), m, p, dreh, r, **kw)


def _glatt(pts, n=5):
    """Catmull-Rom durch die Punkte (beliebige Länge der Tupel)."""
    aus, k = [], len(pts)
    for i in range(k - 1):
        a, b, c, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(k - 1, i + 2)]
        for j in range(n):
            t = j / n
            aus.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t
                                   + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in range(len(b))))
    aus.append(tuple(pts[-1]))
    return aus


def dreh(profil, m, p=(0, 0, 0), kippen=(0, 0, 0), seg=48, weich=False, zu=True, gross=1, **kw):
    """Drehkörper aus (Radius, Höhe). weich: Profil runden."""
    pr = _glatt(profil) if weich else [tuple(x) for x in profil]
    if not weich:   # harte Kanten: Punkte doppeln, damit das Glätten nicht über Ecken läuft
        d = []
        for i, x in enumerate(pr):
            d += [x] if i in (0, len(pr) - 1) else [x, x]
        pr = d
    v, f = [], []
    for r, z in pr:
        r = max(r, .0005)
        v += [(r * math.cos(2 * math.pi * j / seg), r * math.sin(2 * math.pi * j / seg), z) for j in range(seg)]
    for i in range(len(pr) - 1):
        if not weich and i % 2 == 1:
            continue
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, b, b + seg, a + seg))
    me_glatt = len(f)
    if zu:
        if pr[0][0] > .001:
            f.append(tuple(reversed(range(seg))))
        if pr[-1][0] > .001:
            f.append(tuple((len(pr) - 1) * seg + j for j in range(seg)))
    me = netz(v, f)
    for i in range(me_glatt, len(f)):
        me.polygons[i].use_smooth = False
    return teil(me, m, p, kippen, gross, **kw)


def rohr(pts, r, m, seg=14, weich=True, n=6, zu=True, **kw):
    """Schlauch durch Punkte; r ist eine Zahl oder je Punkt eine."""
    rr = list(r) if isinstance(r, (list, tuple)) else [r] * len(pts)
    q = [tuple(p) + (x,) for p, x in zip(pts, rr)]
    q = _glatt(q, n) if weich and len(q) > 2 else q
    P = [Vector(x[:3]) for x in q]
    v, f = [], []
    t0 = (P[1] - P[0]).normalized()
    a = t0.orthogonal().normalized()
    for i, x in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        a = (a - t * a.dot(t)).normalized()
        b = t.cross(a)
        v += [x + (a * math.cos(2 * math.pi * j / seg) + b * math.sin(2 * math.pi * j / seg)) * q[i][3] for j in range(seg)]
    for i in range(len(P) - 1):
        for j in range(seg):
            k, o = i * seg + j, i * seg + (j + 1) % seg
            f.append((k, o, o + seg, k + seg))
    if zu:
        f += [tuple(reversed(range(seg))), tuple((len(P) - 1) * seg + j for j in range(seg))]
    me = netz(v, f)
    if zu:
        me.polygons[len(f) - 1].use_smooth = me.polygons[len(f) - 2].use_smooth = False
    return teil(me, m, **kw)


def stange(a, b, r, m, seg=16, **kw):
    return rohr([a, b], r, m, seg, weich=False, **kw)


def reif(p, r, d, m, kippen=(0, 0, 0), seg=56, **kw):
    v, f, s2 = [], [], 14
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for j in range(s2):
            b = 2 * math.pi * j / s2
            v.append(((r + d * math.cos(b)) * math.cos(a), (r + d * math.cos(b)) * math.sin(a), d * math.sin(b)))
    for i in range(seg):
        for j in range(s2):
            f.append((i * s2 + j, (i + 1) % seg * s2 + j, (i + 1) % seg * s2 + (j + 1) % s2, i * s2 + (j + 1) % s2))
    return teil(netz(v, f), m, p, kippen, **kw)


def platte(umriss, dick, m, p=(0, 0, 0), kippen=(0, 0, 0), fase=.02, **kw):
    """Umriss in x/z, Dicke in y (nach vorne = -y). Kanten gefast."""
    bm = bmesh.new()
    vs = [bm.verts.new((x, dick / 2, z)) for x, z in umriss]
    fl = bm.faces.new(vs)
    bm.normal_update()
    r = bmesh.ops.extrude_face_region(bm, geom=[fl])
    bmesh.ops.translate(bm, vec=(0, -dick, 0), verts=[x for x in r['geom'] if isinstance(x, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if fase:
        kanten = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > rad(40)]
        r = bmesh.ops.bevel(bm, geom=kanten, offset=min(fase, dick * .45), segments=2, profile=.5, affect='EDGES')
        for f in r['faces']:
            f.smooth = True
    me = bpy.data.meshes.new('n'); bm.to_mesh(me); bm.free()
    return teil(me, m, p, kippen, **kw)


def bogen(b, h, n=16):
    """Umriss Tür/Fenster mit Rundbogen: Breite b, Gesamthöhe h, Unterkante z=0."""
    r = b / 2
    return [(-r, 0), (r, 0)] + [(r * math.cos(math.pi * i / n), h - r + r * math.sin(math.pi * i / n)) for i in range(n + 1)]


def flaeche(fn, nu, nv, m, dick=.03, **kw):
    """Fläche aus fn(u, v), mit Dicke."""
    P = [[Vector(fn(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    N = [[None] * (nv + 1) for _ in range(nu + 1)]
    for i in range(nu + 1):
        for j in range(nv + 1):
            a = P[min(i + 1, nu)][j] - P[max(i - 1, 0)][j]
            b = P[i][min(j + 1, nv)] - P[i][max(j - 1, 0)]
            N[i][j] = a.cross(b).normalized()
    v = [P[i][j] + N[i][j] * dick / 2 for i in range(nu + 1) for j in range(nv + 1)] + [P[i][j] - N[i][j] * dick / 2 for i in range(nu + 1) for j in range(nv + 1)]
    o, w, f = (nu + 1) * (nv + 1), nv + 1, []
    for i in range(nu):
        for j in range(nv):
            a, b, c, d = i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1
            f += [(a, b, c, d), (o + d, o + c, o + b, o + a)]
    rand = [i * w for i in range(nu)] + [nu * w + j for j in range(nv)] + [i * w + nv for i in range(nu, 0, -1)] + [j for j in range(nv, 0, -1)]
    for i, a in enumerate(rand):
        b = rand[(i + 1) % len(rand)]
        f.append((b, a, o + a, o + b))
    me = netz(v, f)
    me.set_sharp_from_angle(angle=rad(50))
    return teil(me, m, **kw)


# ---------- Laub ----------
def _blatt(m4, l, b, falte=.35, haeng=.35, n=5):
    v = []
    for i in range(n + 1):
        t = i / n
        w = b * math.sin(math.pi * min(1, t * .92 + .06)) ** .8 * (1 - .25 * t)
        z = -haeng * l * t * t
        v += [m4 @ Vector((-w / 2, l * t, z + falte * w / 2)), m4 @ Vector((0, l * t, z)), m4 @ Vector((w / 2, l * t, z + falte * w / 2))]
    f = []
    for i in range(n):
        a = i * 3
        f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    return v, f


def laub(liste, m, **kw):
    """liste: (Punkt, Richtung, Länge, Breite[, Hängen]) – alles in einem Netz, jedes Blatt eigene Insel."""
    v, f = [], []
    for e in liste:
        p, r, l, b = e[:4]
        r = Vector(r).normalized()
        hoch = Vector((0, 0, 1)) if abs(r.z) < .97 else Vector((random.random() - .5, random.random() - .5, 0)).normalized()
        x = r.cross(hoch).normalized(); z = x.cross(r)
        m4 = Matrix.Translation(p) @ Matrix((x, r, z)).transposed().to_4x4()
        a, c = _blatt(m4, l, b, haeng=e[4] if len(e) > 4 else .3)
        o = len(v)
        v += a; f += [tuple(i + o for i in q) for q in c]
    return teil(netz(v, f), m, blatt=True, **kw)


def busch(p, r, m, saat=1, n=150, l=.16, b=.09, innen='#2f6b2f'):
    q = random.Random(saat)
    r = r if isinstance(r, (tuple, list)) else (r,) * 3
    kugel(p, tuple(x * .86 for x in r), stoff(innen, .9, fleck=.2), blatt=True)
    li = []
    for i in range(n):
        z = 1 - 2 * (i + .5) / n
        if z < -.55:
            continue
        a = i * 2.39996 + q.uniform(-.2, .2)
        s = math.sqrt(1 - z * z)
        d = Vector((s * math.cos(a), s * math.sin(a), z))
        k = q.uniform(.78, .98)
        li.append((Vector(p) + Vector((d.x * r[0], d.y * r[1], d.z * r[2])) * k, d + Vector((q.uniform(-.5, .5), q.uniform(-.5, .5), q.uniform(-.2, .6))), l * q.uniform(.8, 1.25), b * q.uniform(.8, 1.2)))
    laub(li, m)


def kreuz(p, h, m, dreh_=0, dick=None):
    d = dick or h * .16
    with ort(*p, dreh=dreh_), gruppe():
        kasten((0, 0, h / 2), (d, d, h), m, d * .22)
        kasten((0, 0, h * .66), (h * .62, d * .94, d), m, d * .22)
