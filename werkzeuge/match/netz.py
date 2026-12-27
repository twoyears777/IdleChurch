# Gibt Mose, Paulus, Jakob, Isaak und die Welle als 3D-Netz fürs Match aus (assets/match/<name>.bin), das Spiel zeichnet sie live (js/ansicht/matchgl.js).
# Aufruf: python netz.py <Zielordner> [Anteil Dreiecke, z. B. 0.8]. Dieselben Modelle wie früher die Bildbögen (figuren.py), nur mit weniger Dreiecken.
# Aufbau der Datei: uint32 Punkte, uint32 Ecken, dann je Punkt 16 Byte (int16 Ort x/y/z in 1/8192, uint8 Knochen, uint8 Kontur in 1/2000,
# int8 Normale x/y/z, uint8 Leuchten, uint8 Farbe r/g/b, 1 Byte leer), dann uint16 je Ecke.
import os, struct, sys
import bpy
ZIEL, ANTEIL = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
sys.argv[1:] = ['netz', ZIEL]
import figuren as F
import modelle as M
from buehne import *  # noqa

# Knochen: Was sich im Spiel einzeln bewegt (js/ansicht/matchgl.js)
RUMPF, KOPF, ARM_RECHTS, ARM_LINKS, FUSS_LINKS, FUSS_RECHTS, WAFFE = range(7)
jetzt = [RUMPF]
dazu_alt = M.Gruppe.dazu
def dazu(g, ob, *a, **k):
    ob['knochen'] = jetzt[0]
    return dazu_alt(g, ob, *a, **k)
M.Gruppe.dazu = dazu

def mit(name, vorher, nachher=None):
    alt = getattr(F, name)
    def neu(g, *a, **k):
        jetzt[0] = vorher(a) if callable(vorher) else vorher
        r = alt(g, *a, **k)
        if nachher is not None: jetzt[0] = nachher
        return r
    setattr(F, name, neu)
mit('koerper', RUMPF); mit('kopf', KOPF); mit('stab', WAFFE); mit('hering', WAFFE, ARM_RECHTS); mit('krug', WAFFE)
mit('arm', lambda a: ARM_RECHTS if a[0][0] > 0 else ARM_LINKS)  # was danach kommt, hält diese Hand
def fuesse(g, farbe='#6b4327'):
    for s in (-1, 1):
        jetzt[0] = FUSS_RECHTS if s > 0 else FUSS_LINKS
        g.dazu(kugel_f((s * .16, -.20, .055), (.12, .18, .075)), M.mat(farbe, .7))
    jetzt[0] = RUMPF
kugel_f = M.kugel
F.fuesse = fuesse


def ausgeben(name, g):
    punkte, ecken, teile = [], [], 0
    for ob in g.teile:
        kontur = 0.0
        for m in list(ob.modifiers):
            if m.name.startswith('kontur'): kontur = m.thickness; ob.modifiers.remove(m)
        bpy.context.view_layer.update()
        groesse = max(ob.dimensions)
        dg = bpy.context.evaluated_depsgraph_get(); me = ob.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); da = len(me.loop_triangles); ob.evaluated_get(dg).to_mesh_clear()
        will = int((90 + 760 * min(1.0, groesse)) * ANTEIL)
        if da > will:
            d = ob.modifiers.new('weniger', 'DECIMATE'); d.ratio = will / da
        dg = bpy.context.evaluated_depsgraph_get(); dg.update(); e = ob.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles()
        mw = ob.matrix_world; nm = mw.to_3x3().inverted_safe().transposed(); p = ob.data.materials[0].node_tree.nodes['Principled BSDF']
        farbe = [min(255, round(255 * max(0, c) ** (1 / 2.2))) for c in p.inputs['Base Color'].default_value[:3]]; leucht = p.inputs['Emission Strength'].default_value
        orte = [mw @ q.co for q in me.vertices]; knochen = ob.get('knochen', RUMPF)
        if knochen == KOPF and sum(o.z for o in orte) / len(orte) < 1.05: knochen = RUMPF  # Tasche und Gurt
        basis = len(punkte)
        for q, o in zip(me.vertices, orte):
            n = (nm @ q.normal).normalized()
            punkte.append(struct.pack('<3hBB3bB3BB', *[max(-32767, min(32767, round(c * 8192))) for c in o], knochen, min(255, round(kontur * 2000)), *[round(c * 127) for c in n], min(255, round(leucht * 255)), *farbe, 0))
        for t in me.loop_triangles: ecken += [basis + i for i in t.vertices]
        e.to_mesh_clear(); teile += 1
    assert len(punkte) < 65536
    with open(os.path.join(ZIEL, name + '.bin'), 'wb') as f:
        f.write(struct.pack('<II', len(punkte), len(ecken))); f.write(b''.join(punkte)); f.write(struct.pack(f'<{len(ecken)}H', *ecken))
    print(name, 'Teile', teile, 'Punkte', len(punkte), 'Dreiecke', len(ecken) // 3, 'KB', os.path.getsize(os.path.join(ZIEL, name + '.bin')) // 1024)


NUR = os.environ.get('NUR', 'mose paulus jakob isaak welle').split()  # NUR="jakob isaak" python netz.py … gibt nur diese aus
for name in [n for n in ('mose', 'paulus', 'jakob', 'isaak') if n in NUR]:
    leeren(); M._mat.clear(); jetzt[0] = RUMPF
    ausgeben(name, getattr(F, name)('stehen'))
if 'welle' in NUR:
    leeren(); M._mat.clear(); jetzt[0] = RUMPF
    ausgeben('welle', F.kamm())
