# Bausteine für die Event-Bilder „Arche Noah“ (1.25.0): Bühne, Materialien, Grundformen. Benutzt von bilder.py.
# Körperformen und Licht-Helfer kommen aus werkzeuge/heiligenacht/. Braucht Blender als Python-Paket (pip install bpy).
import math
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'heiligenacht'))
from buehne import *  # noqa: bpy zuerst laden, bringt auch Vector mit
import modelle as K
from modelle import mat, Gruppe, kugel, drehkoerper, flaeche, rohr, verschmelzen, ring, lin, _netz, _wolle  # noqa
from mathutils import Matrix, Euler, noise  # noqa

Z = {}  # Materialien der laufenden Szene


def knoten(name, bau):
    if name not in Z:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        bau(m.node_tree, m.node_tree.nodes['Principled BSDF'])
        Z[name] = m
    return Z[name]


def rampe(t, quelle, stufen):
    r = t.nodes.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stufen):
        e.new(.5)
    for q, (p, c) in zip(e, stufen):
        q.position, q.color = p, lin(c)
    t.links.new(quelle, r.inputs[0])
    return r.outputs[0]


def kisten(liste):
    """Viele Quader als ein Netz: (Mitte, Größe, Drehung als Euler oder Matrix)."""
    v, f = [], []
    for p, g, d in liste:
        m = d if isinstance(d, Matrix) else Euler(d).to_matrix()
        n = len(v)
        for a in (-.5, .5):
            for b in (-.5, .5):
                for c in (-.5, .5):
                    v.append(Vector(p) + m @ Vector((a * g[0], b * g[1], c * g[2])))
        f += [tuple(n + i for i in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    ob = _netz('kisten', v, f)
    b = ob.modifiers.new('f', 'BEVEL')
    b.width, b.segments = .006, 1
    return ob


def dazu(g, ob, m, glatt=False):
    return g.dazu(ob, m, 0, glatt=glatt)


def platte(punkte, y, dick, fase=.015):
    """Vieleck in der XZ-Ebene (Vorderseite −Y), nach hinten dick."""
    n = len(punkte)
    v = [(x, y, z) for x, z in punkte] + [(x, y + dick, z) for x, z in punkte]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    f += [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)]
    ob = _netz('platte', v, f)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.select_set(False)
    if fase:
        b = ob.modifiers.new('fase', 'BEVEL')
        b.width, b.segments, b.limit_method = fase, 2, 'ANGLE'
    return ob


def bogen(x, z, b, h):
    """Umriss Rundbogen: Mitte unten (x, z), Breite b, Höhe h."""
    r = b / 2
    return [(x - r, z), (x + r, z)] + [(x + r * math.cos(math.pi * i / 16), z + h - r + r * math.sin(math.pi * i / 16)) for i in range(17)]


def himmel():
    w = bpy.data.worlds.new('himmel')
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    hg = t.nodes['Background']
    c, sep = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(c.outputs['Generated'], sep.inputs[0])
    m, n = t.nodes.new('ShaderNodeMapping'), t.nodes.new('ShaderNodeTexNoise')  # Wolkenbänder verschieben den Verlauf
    m.inputs['Scale'].default_value = (1.6, 1.6, 8)
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 2.3, 8
    t.links.new(c.outputs['Generated'], m.inputs[0])
    t.links.new(m.outputs[0], n.inputs['Vector'])
    a = t.nodes.new('ShaderNodeMath')
    a.operation = 'MULTIPLY_ADD'
    a.inputs[1].default_value, a.inputs[2].default_value = .20, -.10
    t.links.new(n.outputs[0], a.inputs[0])
    b = t.nodes.new('ShaderNodeMath')
    t.links.new(sep.outputs[2], b.inputs[0])
    t.links.new(a.outputs[0], b.inputs[1])
    t.links.new(rampe(t, b.outputs[0], [(0, '#f2a45e'), (.10, '#e08a5c'), (.20, '#a86a72'), (.33, '#57557a'), (.55, '#26345a')]), hg.inputs[0])
    hg.inputs[1].default_value = .62


def anfang(b, h, proben):
    """Leere Bühne mit durchsichtigem Hintergrund und satten Farben."""
    leeren()
    Z.clear()
    K._mat.clear()
    einstellen(b, h, proben)
    s = bpy.context.scene
    s.render.film_transparent = True
    s.view_settings.view_transform, s.view_settings.look, s.view_settings.exposure = 'Standard', 'Medium High Contrast', .42
    himmel()


def rahmen(neigung):
    """Kamera so setzen, dass alles genau ins Bild passt (parallel, leicht von oben wie die Karte)."""
    s = bpy.context.scene
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    n = math.radians(neigung)
    rechts, hoch, weg = Vector((1, 0, 0)), Vector((0, math.sin(n), math.cos(n))), Vector((0, -math.cos(n), math.sin(n)))
    u, v = [], []
    for o in s.objects:
        if o.type == 'MESH' and not o.hide_render:
            e = o.evaluated_get(dg)
            for p in e.bound_box if len(e.data.vertices) > 20000 else [w.co for w in e.data.vertices]:
                q = o.matrix_world @ Vector(p)
                u.append(q.dot(rechts))
                v.append(q.dot(hoch))
    b, h = max(u) - min(u), max(v) - min(v)
    m = rechts * (max(u) + min(u)) / 2 + hoch * (max(v) + min(v)) / 2
    kamera(tuple(m + weg * 30), tuple(m), ortho=max(b, h) * 1.04)
    g = 760
    s.render.resolution_x = round(g * b / max(b, h)) + 12
    s.render.resolution_y = round(g * h / max(b, h)) + 12
