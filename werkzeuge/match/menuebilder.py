# Bilder fürs Menü von DESERT (Wunsch Lukas 27.12.2026: Logo und Menü genretypisch), alle aus Blender: Schriftzug, Gesicht für den Knopf
# auf der Startseite, die vier Figuren groß auf einem Sockel und die Wüste dahinter.
# Aufruf: python werkzeuge/match/menuebilder.py schrift|kopf|wueste|mose|paulus|jakob|isaak <Arbeitsordner> <lilita-one.ttf> [Faktor]
# Danach: python werkzeuge/match/menuepacken.py <Arbeitsordner>
# Schrift: design/schriften/lilita-one.woff, vorher mit fontTools in TTF umwandeln.
import sys
TEIL, AUS, SCHRIFT = sys.argv[1:4]
FEIN = float(sys.argv[4]) if sys.argv[4:] else 1
import math, os
import figuren as F
from figuren import *  # noqa
os.makedirs(AUS, exist_ok=True)
WORT = 'DESERT'


def verlauf(z0, z1):
    """Vorne ein Verlauf von hellgelb nach orangerot, an den Seiten dunkles Rotbraun: So wirkt die Schrift dick."""
    m = bpy.data.materials.new('verlauf'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; p.inputs['Roughness'].default_value = .32
    tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); k = n.new('ShaderNodeMapRange'); k.inputs['From Min'].default_value, k.inputs['From Max'].default_value = z0, z1
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = 0, lin('#ff5a1f'); e[1].position, e[1].color = 1, lin('#fff27a')
    for o, c in ((.36, '#ff9420'), (.62, '#ffc928')): x = e.new(o); x.color = lin(c)
    g = n.new('ShaderNodeSeparateXYZ'); mi = n.new('ShaderNodeMix'); mi.data_type = 'RGBA'; f = n.new('ShaderNodeMapRange'); f.inputs['From Min'].default_value, f.inputs['From Max'].default_value = .12, .30
    l.new(tc.outputs['Object'], se.inputs[0]); l.new(se.outputs['Y'], k.inputs['Value']); l.new(k.outputs[0], r.inputs[0])
    l.new(tc.outputs['Normal'], g.inputs[0]); l.new(g.outputs['Z'], f.inputs['Value']); l.new(f.outputs[0], mi.inputs['Factor'])
    mi.inputs['A'].default_value = lin('#8c1f0c'); l.new(r.outputs[0], mi.inputs['B']); l.new(mi.outputs['Result'], p.inputs['Base Color'])
    return m


def schriftzug():
    schrift = bpy.data.fonts.load(SCHRIFT); m = verlauf(-.02, .74); buchstaben = []
    for i, c in enumerate(WORT):
        d = bpy.data.curves.new(c, 'FONT'); d.body, d.font, d.size, d.extrude, d.bevel_depth, d.bevel_resolution, d.offset = c, schrift, 1, .15, .026, 4, .004
        o = bpy.data.objects.new(c, d); bpy.context.scene.collection.objects.link(o); d.materials.append(m); buchstaben.append(o)
    bpy.context.view_layer.update()
    gross = [1.22, 1.03, 1.0, 1.0, 1.03, 1.22]; breit = [(o.bound_box[4][0] - o.bound_box[0][0]) * s for o, s in zip(buchstaben, gross)]
    luft = [-.005, .01, .012, .012, -.075, 0]  # Abstand zum nächsten Buchstaben, von Hand ausgeglichen
    gesamt = sum(breit) + sum(luft); x = -gesamt / 2; R = 6.6
    for o, s, b, l in zip(buchstaben, gross, breit, luft):
        a = (x + b / 2) / R; mitte = (o.bound_box[4][0] + o.bound_box[0][0]) / 2 * s
        # auf einem Bogen, jeder Buchstabe leicht gekippt
        o.scale = (s,) * 3; o.rotation_euler = (math.pi / 2, a, 0)
        px, pz = R * math.sin(a), R * math.cos(a) - R - (s - 1) * .36
        o.location = (px - mitte * math.cos(a), 0, pz + mitte * math.sin(a)); x += b + l


def schrift():
    leeren(); einstellen(int(1500 * FEIN), int(760 * FEIN), 48); welt('#fff1d8', .75)
    licht('SUN', (-3, -8, 9), (0, 0, 0), 2.6, '#fff4dd', .15); licht('SUN', (5, -9, -2), (0, 0, 0), .5, '#ffd9b0', .5)
    kamera((0, -11, -2.6), (0, 0, .36), brenn=93); schriftzug(); rendern(f'{AUS}/schrift.png')


KOEPFE = {'mose': ((0, -.02, 1.42), .40, '#c9c4b6'), 'paulus': ((0, -.02, 1.40), .40, '#3a2114'), 'jakob': ((0, -.02, 1.40), .40, '#2c170c'), 'isaak': ((0, -.02, 1.38), .38, '#8f8b82')}


def held(name, pose, dreh=0):
    """Figur mit entschlossenem Blick: kräftige Brauen, innen tief und außen hoch."""
    g = getattr(F, name)(pose); m, r, farbe = KOEPFE[name]
    for q in (-1, 1): g.dazu(rohr([M.kopfpunkt(m, r * 1.07, q * a, h) for a, h in ((6, 12), (10, 14.5), (21, 20.5), (32, 25), (38, 26))], [.006, .030, .036, .024, .005]), mat(farbe, .7), .012)
    return g.setzen(0, 0, 0, dreh)


def kopf():
    leeren(); einstellen(int(900 * FEIN), int(900 * FEIN), 48); welt('#ffe9c4', .72)
    licht('SUN', (-4.5, -7, 8), (0, 0, 1), 3.0, '#fff0d0', .10); licht('SUN', (6, -6, 3), (0, 0, 1), .8, '#ffb070', .4)
    kamera((-.5, -7, 1.15), (.10, 0, 1.12), brenn=125); held('mose', 'angriff', -8); rendern(f'{AUS}/kopf.png')


def rund(profil, n=64):
    """Runder Stein mit geraden Kanten: profil = [(Halbmesser, Höhe)] von unten nach oben."""
    v = [(r * math.cos(2 * math.pi * j / n), r * math.sin(2 * math.pi * j / n), z) for r, z in profil for j in range(n)]; k = len(profil) - 1
    f = [tuple(reversed(range(n))), tuple(k * n + j for j in range(n))] + [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k) for j in range(n)]
    ob = M._netz('rund', v, f); m = ob.modifiers.new('fase', 'BEVEL'); m.width, m.segments = .03, 3
    return ob


def gross(name):
    leeren(); einstellen(int(620 * FEIN), int(780 * FEIN), 48); welt('#ffe9c4', .72)
    licht('SUN', (-4.5, -7, 8), (0, 0, 1), 3.0, '#fff0d0', .10); licht('SUN', (6, -5, 4), (0, 0, 1), .9, '#ffb070', .4)
    kamera((0, -9, 1.75), (0, 0, .79), brenn=121)
    s = Gruppe('sockel'); s.dazu(rund([(.86, 0), (.86, .22), (.76, .22), (.76, .30)]), mat('#e6cfa2', .9), .034, glatt=False)
    for i in range(12):
        w = 2 * math.pi * (i + .5) / 12; s.dazu(quader((.84 * math.cos(w), .84 * math.sin(w), .12), (.05, .25, .09), .02, (0, 0, w)), mat('#cf9f5e', .9), 0)
    s.setzen(0, 0, -.30); held(name, 'stehen', -10); rendern(f'{AUS}/{name}-gross.png')


def wueste():
    """Hintergrund der Menüs: Dünen, Jericho in der Ferne, Palmen und Zelt am Rand. Mitte und Vordergrund bleiben ruhig, dort steht die Bedienung."""
    leeren(); einstellen(int(1600 * FEIN), int(760 * FEIN), 40); welt('#ffe0b0', .75)
    licht('SUN', (-6, -5, 7), (0, 0, 0), 3.0, '#ffe6b8', .10); kamera((0, -20, 4.2), (0, 0, 2.6), brenn=48)
    g = Gruppe('duenen')
    for x, y, r, h, f in ((0, -4, 26, 1.0, '#eebd77'), (-9, 5, 11, 2.0, '#e8ad66'), (9.5, 6, 12, 2.3, '#e5a65f'), (0, 15, 22, 3.0, '#dc9a58'), (-15, 20, 14, 5.2, '#cf8a52'), (16, 21, 15, 5.8, '#cf8a52')): g.dazu(kugel((x, y, -.6), (r, r * .55, h), 90), mat(f, 1), 0)
    st = Gruppe('jericho'); q = random.Random(4)
    for x in range(-5, 6):
        st.dazu(quader((x * 1.05, 0, .75), (1.07, .8, 1.5), .05), mat(q.choice(['#ddc79c', '#d4bb8c', '#e4d0a8']), .9), .05); st.dazu(quader((x * 1.05 - .25, 0, 1.62), (.42, .8, .34), .04), mat('#ead8b2', .9), .045)
    for x, h in ((-5.6, 2.6), (-2.1, 2.9), (2.1, 2.9), (5.6, 2.6)):
        st.dazu(quader((x, -.2, h / 2), (1.35, 1.2, h), .06), mat('#dcc598', .9), .05)
        for k in (-.45, 0, .45): st.dazu(quader((x + k, -.2, h + .16), (.30, 1.2, .34), .04), mat('#ead8b2', .9), .045)
    st.dazu(quader((0, -.45, .55), (.95, .2, 1.15), .08), mat('#7a4a26', .9), .05); st.setzen(0, 12.5, 2.0, 0, .92)
    for x, y, z, w, s in ((-9.6, 1.5, 1.0, 15, 2.3), (-7.9, 4.5, 1.6, 200, 1.7), (9.9, 2.4, 1.1, 160, 2.4), (8.2, 6.5, 1.9, 30, 1.6)): T.palme().setzen(x, y, z, w, s)
    T.zelt().setzen(-5.4, 7.0, 1.75, 18, 1.15)
    rendern(f'{AUS}/wueste.png')


if __name__ == '__main__': {'schrift': schrift, 'kopf': kopf, 'wueste': wueste}.get(TEIL, lambda: gross(TEIL))()
