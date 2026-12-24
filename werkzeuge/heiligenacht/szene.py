# Rendert die Szene: Hintergrund und jede Figur als eigene durchsichtige Ebene (gleiche Kamera, eigener Schatten).
# Aufruf: python szene.py <zielordner> [probe] [namen …]   (probe = alles zusammen in einem Bild, klein und schnell)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buehne import *
import modelle as M
from bpy_extras.object_utils import world_to_camera_view

ziel, probe = sys.argv[1], 'probe' in sys.argv
nur = [a for a in sys.argv[2:] if a != 'probe']
leeren()
einstellen(*((600, 750, 32) if probe else (1080, 1350, 64)))
nacht()
szenenkamera()
kulisse = [M.stall(), M.haengelaterne(), M.stroh(), M.dorf(), M.baeume()]
boden = M.boden()
M.himmel()
figuren = {  # Name: (Modell, x, y, Drehung, Größe) – Reihenfolge von hinten nach vorne
    'ochse': (M.ochse, -.60, 1.25, 12, .86),
    'esel': (M.esel, .62, 1.25, -12, .84),
    'maria': (M.maria, -1.22, -.05, 26, 1),
    'josef': (M.josef, 1.20, -.02, -24, 1),
    'kind': (M.kind, 0, -.35, 0, 1),
    'hirte': (M.hirte, -2.68, -.75, 30, 1),
    'weiser2': (lambda: M.koenig(2), 2.18, -.80, -26, 1),
    'hirtenkind': (M.hirtenkind, -1.92, -1.62, 24, .92),
    'weiser1': (lambda: M.koenig(1), 1.50, -1.95, -24, 1),
    'schaf': (lambda: M.schaf('schaf'), -2.78, -2.45, 32, 1),
    'schafmuetze': (lambda: M.schaf('schafmuetze', muetze=True, saat=3), -.75, -2.35, 14, .95),
    'weiser3': (lambda: M.koenig(3), 2.86, -1.75, -32, 1),
}
gebaut = {}
for n, (f, x, y, d, s) in figuren.items():
    if nur and n not in nur:
        continue
    gebaut[n] = f().setzen(x, y, 0, d, s)
if probe:
    rendern(ziel)
    sys.exit()
if not nur or 'hintergrund' in nur:
    for g in gebaut.values():
        for t in g.teile:
            t.hide_render = True
    rendern(os.path.join(ziel, 'hintergrund.png'))
for g in kulisse + [boden]:  # Kulisse: unsichtbar, fängt nur Schatten und schattet selbst
    for t in g.teile:
        t.is_shadow_catcher = True
        t.visible_camera = g is boden or g.name == 'stroh'
        if t.modifiers.get('kontur'):
            t.modifiers.remove(t.modifiers['kontur'])
for o in bpy.context.scene.objects:
    if o.name.startswith(('himmel', 'Sphere')) and o.parent is None and o.type == 'MESH':
        o.hide_render = True
sz = bpy.context.scene
sz.render.use_border, sz.render.use_crop_to_border = True, False
for n, g in gebaut.items():
    for m, h in gebaut.items():
        for t in h.teile:
            t.hide_render = m != n
    # nur den Bereich um die Figur rechnen (rundum Platz für den Schatten), der Rest bleibt durchsichtig
    bpy.context.view_layer.update()
    p = [world_to_camera_view(sz, sz.camera, t.matrix_world @ Vector(e)) for t in g.teile for e in t.bound_box]
    x0, x1, y0, y1 = min(q.x for q in p), max(q.x for q in p), min(q.y for q in p), max(q.y for q in p)
    sz.render.border_min_x, sz.render.border_max_x = max(0, x0 - .07), min(1, x1 + .16)
    sz.render.border_min_y, sz.render.border_max_y = max(0, y0 - .05), min(1, y1 + .02)
    rendern(os.path.join(ziel, n + '.png'))
