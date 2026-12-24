# Licht, Kamera und Render-Einstellungen für „Die Heilige Nacht“.
import math
import bpy
from mathutils import Vector
from modelle import lin


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import modelle
    modelle._mat.clear()


def einstellen(b, h, proben=96):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = proben
    s.cycles.use_denoising = True
    s.cycles.transparent_max_bounces = 64
    s.cycles.max_bounces = 5
    s.render.resolution_x, s.render.resolution_y = b, h
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'


def welt(farbe, staerke):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    n = w.node_tree.nodes['Background']
    n.inputs[0].default_value = lin(farbe)
    n.inputs[1].default_value = staerke


def licht(art, p, ziel, staerke, farbe, gross=1.0):
    d = bpy.data.lights.new('l', art)
    d.energy, d.color = staerke, lin(farbe)[:3]
    if art == 'AREA':
        d.size = gross
    else:
        d.shadow_soft_size = gross
    o = bpy.data.objects.new('l', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = p
    o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o


def kamera(p, ziel, brenn=70, ortho=None):
    d = bpy.data.cameras.new('k')
    d.lens = brenn
    if ortho:
        d.type, d.ortho_scale = 'ORTHO', ortho
    o = bpy.data.objects.new('k', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = p
    o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o


def studio():
    """Warmes Licht für die Figuren-Porträts und Pakete."""
    welt('#a9b6e6', .75)
    licht('AREA', (-3.5, -5, 5.5), (0, 0, .8), 560, '#fff0dc', 3)
    licht('AREA', (4, -2.5, 2.5), (0, 0, .8), 170, '#dbe5ff', 3)
    licht('AREA', (1.5, 4, 4), (0, 0, 1), 330, '#ffd08a', 2)


def rendern(pfad):
    bpy.context.scene.render.filepath = pfad
    bpy.ops.render.render(write_still=True)


def nacht():
    """Mondlicht von links vorne, warmes Laternenlicht aus dem Stall, sanftes Vorderlicht für die Gesichter."""
    welt('#5a6fd0', .55)
    licht('AREA', (-7, -9, 10), (0, 0, .5), 950, '#a9bfff', 4)
    licht('AREA', (2, -13, 4.5), (0, 0, 1), 760, '#ffdfb6', 5)
    licht('POINT', (0, .05, 1.72), (0, 0, 0), 95, '#ff9f3d', .16)
    licht('POINT', (0, 1.1, 2.2), (0, 0, 0), 60, '#ffb257', .3)
    licht('AREA', (0, 18, 7), (0, 9, 1), 600, '#93a6ff', 6)


def szenenkamera():
    return kamera((0, -17, 6.0), (0, 0, 1.78), 62)
