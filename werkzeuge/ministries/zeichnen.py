# Licht, Kamera, Rendern und Linien. Drei Bilder je Motiv: das echte 3D-Bild, die Teile-Nummern (daraus die Konturen) und die Lichter für die Nacht.
import math
import os
import bpy
import numpy as np
from mathutils import Vector
from PIL import Image
from scipy import ndimage
from bau import lin, rad

KONTUR = np.array([0x33, 0x1d, 0x11]) / 255


def kamera(ziel, breite, dreh=28, hoch=15, weit=60, ortho=True, brenn=50, von=None):
    d = bpy.data.cameras.new('k')
    o = bpy.data.objects.new('k', d)
    bpy.context.scene.collection.objects.link(o)
    z = Vector(ziel)
    if von is None:
        r = Vector((math.sin(rad(dreh)) * math.cos(rad(hoch)), -math.cos(rad(dreh)) * math.cos(rad(hoch)), math.sin(rad(hoch))))
        o.location = z + r * weit
    else:
        o.location = von
    d.clip_end = 300
    if ortho:
        d.type, d.ortho_scale = 'ORTHO', breite
    else:
        d.lens = brenn
    o.rotation_euler = (z - o.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o


def licht(art, p, ziel, staerke, farbe, gross=1.0):
    d = bpy.data.lights.new('l', art)
    d.energy, d.color = staerke, lin(farbe)[:3]
    if art == 'AREA':
        d.size = gross
    elif art == 'SUN':
        d.angle = gross
    else:
        d.shadow_soft_size = gross
    o = bpy.data.objects.new('l', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = p
    o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o


def welt(farbe, staerke):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    n = w.node_tree.nodes['Background']
    n.inputs[0].default_value, n.inputs[1].default_value = lin(farbe), staerke


def tageslicht():
    """Sonne von links vorne oben, kühles Himmelslicht, grüner Widerschein der Wiese (Boden unsichtbar für die Kamera)."""
    welt('#cfe2ff', .72)
    licht('SUN', (-5, -7.5, 9.5), (0, 0, 0), 3.0, '#fff1d6', .06)
    licht('SUN', (8, -5, 4), (0, 0, 0), .55, '#ffe6c8', .5)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.012))
    b = bpy.context.object
    m = bpy.data.materials.new('boden'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin('#7fae62')
    b.data.materials.append(m)
    b.visible_camera = False
    b['boden'] = True


def _einstellen(b, h, proben, rauschfrei=True, exr=False):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples, s.cycles.use_denoising = proben, rauschfrei
    s.cycles.use_adaptive_sampling = proben > 8
    s.cycles.adaptive_threshold = .02
    s.cycles.max_bounces, s.cycles.transparent_max_bounces = 6, 40
    s.cycles.glossy_bounces, s.cycles.diffuse_bounces = 2, 3
    s.cycles.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = b, h, 100
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Raw' if exr else 'Standard'
    s.cycles.pixel_filter_type = 'BOX' if exr else 'BLACKMAN_HARRIS'
    s.cycles.filter_width = .01 if exr else 1.5
    s.render.image_settings.file_format = 'OPEN_EXR' if exr else 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.image_settings.color_depth = '32' if exr else '16'


def _render(pfad):
    bpy.context.scene.render.filepath = pfad
    bpy.ops.render.render(write_still=True)


def _lesen(pfad):
    im = bpy.data.images.load(pfad, check_existing=False)
    im.colorspace_settings.name = 'Non-Color'
    b, h = im.size
    a = np.empty(b * h * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(h, b, 4)[::-1]


def _nummern_mat():
    m = bpy.data.materials.new('nr'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o, e, i = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeEmission'), n.new('ShaderNodeObjectInfo')
    c = n.new('ShaderNodeCameraData')
    s, k = n.new('ShaderNodeSeparateColor'), n.new('ShaderNodeCombineColor')
    l.new(i.outputs['Color'], s.inputs[0]); l.new(s.outputs[0], k.inputs[0]); l.new(s.outputs[1], k.inputs[1]); l.new(c.outputs['View Z Depth'], k.inputs[2])
    l.new(k.outputs[0], e.inputs[0]); l.new(e.outputs[0], o.inputs[0])
    return m


def _aussen(maske, r):
    """Maske um r Pixel weiten (rund, weich)."""
    d = ndimage.distance_transform_edt(~maske)
    return np.clip(r + .5 - d, 0, 1)


def linien(tmp, b, h, dick, fein, tiefe=.30):
    """b, h: Zielgröße des 3D-Bilds; Nummernbild doppelt so groß. dick/fein in Zielpixeln."""
    s, vl = bpy.context.scene, bpy.context.view_layer
    weg = []
    for ob in s.objects:
        if ob.type == 'MESH':
            if ob.get('glas') or ob.get('boden') or ob.get('ohnelinie'):
                weg.append((ob, ob.hide_render)); ob.hide_render = True
            ob.color = (float(ob.get('gr', 0)), float(ob.get('nr', 0)), 0, 1)
    _einstellen(b * 2, h * 2, 1, False, True)
    vl.material_override = _nummern_mat()
    _render(tmp + '-nr.exr')
    vl.material_override = None
    for ob, x in weg:
        ob.hide_render = x
    a = _lesen(tmp + '-nr.exr')
    al = a[..., 3] > .5
    # was hinter Glas liegt, bekommt nur zarte Linien
    glaeser = [ob for ob in s.objects if ob.get('glas')]
    hinter = np.zeros(a.shape[:2], bool)
    if glaeser:
        for ob in glaeser:
            ob.color = (9000, 0, 0, 1)
        for ob, x in weg:
            ob.hide_render = not ob.get('glas')
        vl.material_override = _nummern_mat()
        _render(tmp + '-nr.exr')
        vl.material_override = None
        for ob, x in weg:
            ob.hide_render = x
        hinter = _lesen(tmp + '-nr.exr')[..., 0] > 8000
    gr, nr, z = np.where(al, np.round(a[..., 0]), 0), np.where(al, np.round(a[..., 1]), 0), np.where(al, a[..., 2], 999)

    def kante(x, schwelle=.5):
        k = np.zeros(x.shape, bool)
        d = np.abs(np.diff(x, axis=1)) > schwelle; k[:, 1:] |= d; k[:, :-1] |= d
        d = np.abs(np.diff(x, axis=0)) > schwelle; k[1:] |= d; k[:-1] |= d
        return k & al
    grob = kante(gr)
    lb = ndimage.maximum_filter(nr > 9990, 3)          # Laub: Umriss fein statt kräftig
    blaetter = (grob | kante(nr)) & lb
    klein = (kante(nr) | (kante(z, tiefe) & (nr > 0) & (nr < 9990))) & ~grob & ~lb
    # Sprossen vor einer Scheibe behalten ihre kräftige Linie, auch wenn dahinter Laub liegt
    grob = (grob & ~lb) | (kante(hinter.astype(np.int8)) & ~hinter & (nr < 9990))
    klein &= ~grob
    hinter = ndimage.minimum_filter(hinter, 3)         # nur was ganz hinter der Scheibe liegt, der Rahmen davor bleibt kräftig
    G = np.maximum(_aussen(grob & ~hinter, dick), _aussen(grob & hinter, fein) * .22)
    F = np.maximum(_aussen(klein & ~hinter, fein), _aussen(klein & hinter, fein * .6) * .22)
    F = np.maximum(F, np.maximum(_aussen(blaetter & ~hinter, fein * .5) * .62, _aussen(blaetter & hinter, fein * .5) * .15))
    halb = lambda x: x.reshape(h, 2, b, 2).mean((1, 3))
    return halb(G) , halb(F), halb(al.astype(np.float32))


def motiv(pfad, b, h, proben=64, dick=2.6, fein=1.1, rand=5.0, linie=True, feinstark=.62, grobstark=.92):
    """Fertiges Bild (Float RGBA, unverrechnet) mit Konturen; rand = Außenkontur in Zielpixeln."""
    tmp = pfad.rsplit('.', 1)[0]
    _einstellen(b, h, proben)
    _render(tmp + '-roh.png')
    a = np.asarray(Image.open(tmp + '-roh.png')).astype(np.float32) / 255
    rgb, al = a[..., :3], a[..., 3]
    if linie:
        G, F, voll = linien(tmp, b, h, dick, fein)
        for M, st in ((F, feinstark), (G, grobstark)):
            k = (M * st)[..., None]
            rgb = rgb * (1 - k) + KONTUR * k
        if rand:
            aus = _aussen(voll > .5, rand)
            ndimage.gaussian_filter(aus, .5, output=aus)
            al2 = np.maximum(al, aus)
            rgb = np.where(al2[..., None] > 0, (rgb * al[..., None] + KONTUR * (al2 - al)[..., None]) / np.maximum(al2, 1e-4)[..., None], 0)
            al = al2
        os.remove(tmp + '-nr.exr')
    os.remove(tmp + '-roh.png')
    aus = np.dstack([rgb, al])
    Image.fromarray((np.clip(aus, 0, 1) * 255 + .5).astype(np.uint8)).save(pfad)
    return aus


def nachtbild(pfad, b, h, proben=24):
    """Nur was nachts leuchtet: alle anderen Teile stanzen aus (Holdout)."""
    s = bpy.context.scene
    altw = s.world.node_tree.nodes['Background'].inputs[1].default_value
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    lampen, cache = [], {}
    for ob in s.objects:
        if ob.type == 'LIGHT':
            lampen.append(ob); ob.hide_render = True
        elif ob.type == 'MESH' and not ob.get('boden'):
            if ob.get('licht'):
                m = ob.material_slots[0].material
                f, d = m.get('nacht', '#ffd268'), m.get('nachtdicht', 1.0)
                if (f, d) not in cache:
                    x = bpy.data.materials.new('nl'); x.use_nodes = True
                    n, l = x.node_tree.nodes, x.node_tree.links; n.clear()
                    o, mi, tr, em = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeEmission')
                    em.inputs[0].default_value = lin(f); mi.inputs[0].default_value = d
                    l.new(tr.outputs[0], mi.inputs[1]); l.new(em.outputs[0], mi.inputs[2]); l.new(mi.outputs[0], o.inputs[0])
                    cache[(f, d)] = x
                ob.material_slots[0].link = 'OBJECT'; ob.material_slots[0].material = cache[(f, d)]
            elif ob.get('glas'):
                ob.hide_render = True
            else:
                ob.is_holdout = True
    _einstellen(b, h, proben, False)
    _render(pfad)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = altw
    return np.asarray(Image.open(pfad)).astype(np.float32) / 255
