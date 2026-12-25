# Rechnet die Rohbilder (durchsichtiger Hintergrund). Aufruf: python bilder.py <zielordner> <proben> <name …>  („alle“ = alles)
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import modelle_arche as A
from modelle_arche import bpy, Vector, licht, kamera, rendern

# Name: (Modell, Drehung, Bildbreite px, Bildhöhe px)
G = {'jugendgottesdienst': (A.schiff, 12), 'lobpreis': (A.g_buehne, 9), 'pfadfinder': (A.g_lager, 8), 'bibel': (A.g_logbuch, 14), 'kirchencafe': (A.g_schenke, -10), 'jugendkreis': (A.g_stall, 0)}
D = {'elefant': (lambda: A.elefant_echt(False), 42), 'elefantin': (lambda: A.elefant_echt(True), -48), 'giraffe': (lambda: A.giraffe_echt(.05), 48), 'giraffe2': (lambda: A.giraffe_echt(-.08), -42),
     'zebra': (A.zebra, 58), 'loewe': (lambda: A.loewe(True), 64), 'loewin': (lambda: A.loewe(False), -62), 'schaf': (lambda: A.schaf_echt(1), 40), 'widder': (lambda: A.schaf_echt(5, True), -42),
     'noah': (A.noah, 12), 'taube': (A.taube, 62), 'laterne': (A.laterne_pfahl, 0), 'olivenbaum': (A.olivenbaum, 0), 'zypresse': (A.zypresse, 0), 'felsen': (A.felsen, 0),
     'teich': (A.teich, 0), 'boot': (A.boot, 14), 'holzstapel': (A.holzstapel, -24), 'vorraete': (A.vorraete, 0), 'lagerfeuer': (A.lagerfeuer, 0)}
S = {'karren': (A.lastelefant, 68)}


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
    g = 760 if b >= h else 760
    s.render.resolution_x = round(g * b / max(b, h)) + 12
    s.render.resolution_y = round(g * h / max(b, h)) + 12


def abendlicht(r):
    licht('AREA', (-5 * r, -5 * r, 4 * r), (0, 0, r * .5), 330 * r * r, '#ffdcbc', 2 * r)
    licht('AREA', (5 * r, -6 * r, 5 * r), (0, 0, r * .5), 260 * r * r, '#b4c2ea', 4 * r)
    licht('AREA', (2 * r, 5 * r, 5 * r), (0, 0, r * .8), 300 * r * r, '#ffb888', 2 * r)


if __name__ == '__main__':
    ziel, proben, namen = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
    os.makedirs(ziel, exist_ok=True)
    alle = {**G, **D, **S}
    for n in alle if namen == ['alle'] else namen:
        if n == 'banner':
            A.szene(1440, 720, proben, os.path.join(ziel, 'banner.png'), ((0, -16.5, 2.6), (0, 0, 2.55), 62))
            continue
        if n == 'zweig':
            A.anfang(560, 560, proben)
            abendlicht(1)
            g = A.Gruppe('zweig')
            A.zweig(g, (0, 0, 0), 1, True)
            g.leer.rotation_euler = (0, math.radians(-32), 0)
            rahmen(0)
        else:
            f, d = alle[n]
            A.anfang(760, 760, proben)
            abendlicht(1.9 if n in G else 1.2)
            f().setzen(0, 0, 0, d)
            rahmen(20 if n in G else 30 if n == 'teich' else 16)
            bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.004))  # schneidet alles unter dem Boden weg
            o = bpy.context.object
            o.is_holdout = True
            o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        rendern(os.path.join(ziel, n + '.png'))
