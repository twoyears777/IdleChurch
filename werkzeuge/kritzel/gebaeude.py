import math
from hand import Bild, schatten, INK
PAL = {'rot': '#d0603e', 'dunkelrot': '#a8453a', 'holz': '#b8803f', 'blau': '#3c96d6', 'hellblau': '#a9cfee', 'gelb': '#e2b13f',
       'hellgelb': '#f3d98a', 'gruen': '#5e9a5e', 'hellgruen': '#a8cf8e', 'rosa': '#e08a86', 'tafel': '#3f4b47', 'creme': '#f6ecd2', 'grau': '#9aa0aa'}
PAPIER = '#fbfaf4'
class G(Bild):
    def __init__(s, seed, bunt):
        super().__init__(270, 260, seed, skala=1.72); s.bunt = bunt
    def flaeche(s, pts):
        s.teile.append('<polygon points="%s" fill="%s"/>' % (' '.join(f'{x:.1f},{y:.1f}' for x, y in pts), PAPIER)); return s
    def farbe(s, pts, f, **k):
        if s.bunt: s.fuellen(pts, PAL.get(f, f), **k)
        return s
    def poly(s, pts, f=None, w=3, zu=True, flaeche=True):
        if flaeche: s.flaeche(pts)
        if f: s.farbe(pts, f)
        P = pts + [pts[0]] if zu else pts
        for a, c in zip(P, P[1:]): s.linie([a, c], w=w, amp=1.1)
        return s
    def rechteck(s, x, y, bw, bh, f=None, **k): return s.poly([(x, y), (x + bw, y), (x + bw, y + bh), (x, y + bh)], f, **k)
    def fenster(s, x, y, w=22, h=26, f='hellblau', kreuz=True):
        s.rechteck(x, y, w, h, f, w=2.4)
        if kreuz: s.linie([(x + w/2, y + 2), (x + w/2, y + h - 2)], w=1.8, doppelt=False); s.linie([(x + 2, y + h/2), (x + w - 2, y + h/2)], w=1.8, doppelt=False)
    def tuer(s, x, y, w=30, h=44, f='holz'):
        pts = [(x, y + h), (x, y + 12)] + [(x + w/2 + (w/2)*math.cos(a), y + 12 - 12*math.sin(a)) for a in [math.pi*(1 - i/6) for i in range(1, 6)]] + [(x + w, y + 12), (x + w, y + h)]
        s.poly(pts, f, w=2.6); s.kreis(x + w - 7, y + h/2 + 4, 1.8, w=1.4, doppelt=False)

def kreide(b):  # Kirchlein mit Tafel
    b.rechteck(150, 60, 50, 60, 'creme'); b.poly([(144, 62), (175, 18), (206, 62)], 'dunkelrot')
    b.linie([(175, 18), (175, 2)], w=2.6); b.linie([(168, 8), (182, 8)], w=2.6); b.fenster(164, 74, 22, 24, 'hellgelb', kreuz=False)
    b.rechteck(36, 112, 196, 120, 'hellgelb'); b.poly([(26, 116), (90, 62), (196, 62), (244, 116)], 'rot')
    b.rechteck(54, 132, 104, 70, 'tafel'); b.rechteck(50, 200, 112, 7, 'holz', w=2.2)
    k = '#fdfcf7'
    b.linie([(72, 150), (72, 180)], w=2.2, farbe=k, doppelt=False); b.linie([(62, 160), (82, 160)], w=2.2, farbe=k, doppelt=False)
    b.linie([(98, 168), (92, 158), (98, 154), (104, 160), (110, 154), (116, 158), (110, 168), (104, 176), (98, 168)], w=2, farbe=k, doppelt=False)
    b.kreis(138, 160, 10, w=2, farbe=k, doppelt=False); b.linie([(133, 163), (138, 167), (143, 163)], w=1.6, farbe=k, doppelt=False)
    b.linie([(120, 188), (150, 186)], w=2, farbe=k, doppelt=False)
    b.tuer(182, 186, 32, 46); b.fenster(184, 132, 24, 30)
def malgruppe(b):  # Haus mit Paletten-Dach + Staffelei
    b.rechteck(40, 120, 150, 112, 'hellblau')
    pal = [(24, 126), (40, 84), (90, 60), (150, 58), (198, 80), (212, 120), (170, 112), (150, 126), (120, 116), (80, 128)]
    b.poly(pal, 'holz'); b.kreis(166, 92, 8, w=2.2, fuell=None)
    for (x, y, f) in [(60, 98, 'rot'), (90, 80, 'gelb'), (122, 76, 'blau'), (186, 100, 'gruen')]:
        pts = b.kreis_pts(x, y, 10, 8); b.flaeche(pts); b.farbe(pts, f); b.linie(pts, w=2.2)
    b.tuer(98, 186, 32, 46, 'gelb'); b.fenster(54, 146, 28, 28); b.fenster(146, 146, 28, 28)
    for (x, y, f) in [(48, 210, 'rot'), (172, 208, 'gelb'), (60, 132, 'gruen')]:
        pts = b.kreis_pts(x, y, 6, 5); b.farbe(pts, f, dichte=2.4); b.linie(pts, w=1.8, doppelt=False)
    # Staffelei
    b.linie([(214, 234), (230, 120)], w=2.6); b.linie([(256, 234), (232, 120)], w=2.6); b.linie([(232, 150), (236, 236)], w=2.4)
    b.rechteck(206, 132, 54, 50, None)
    for i, f in enumerate(['rot', 'gelb', 'gruen', 'blau']):
        pts = [(212 + j*3, 172 - i*7 - 14*math.sin(j/12*math.pi)) for j in range(15)]
        if b.bunt: b.linie(pts, w=3, doppelt=False, farbe=PAL[f])
def bastelzelt(b):  # gestreiftes Zelt
    top = (128, 40); L, R = (20, 232), (236, 232)
    b.flaeche([top, R, L])
    n = 6
    for i in range(n):
        a = (L[0] + (R[0]-L[0])*i/n, 232); c = (L[0] + (R[0]-L[0])*(i+1)/n, 232)
        b.farbe([top, a, c], 'rot' if i % 2 == 0 else 'creme')
        b.linie([top, a], w=2.2, doppelt=False)
    b.poly([top, R, L], None, flaeche=False)
    b.poly([(108, 232), (128, 160), (148, 232)], 'tafel', w=2.6)
    b.linie([top, (128, 12)], w=2.6); b.poly([(128, 12), (160, 20), (128, 30)], 'gelb', w=2.4)
    # Riesenschere rechts, Klebetube links
    b.kreis(234, 214, 10, w=2.6, fuell=PAL['blau'] if b.bunt else None); b.kreis(256, 202, 10, w=2.6, fuell=PAL['blau'] if b.bunt else None)
    b.poly([(240, 206), (212, 150), (222, 152), (250, 200)], 'grau', w=2.4); b.poly([(246, 210), (206, 168), (210, 160), (252, 204)], 'grau', w=2.4)
    b.poly([(10, 232), (8, 186), (30, 186), (28, 232)], 'gelb', w=2.4); b.rechteck(13, 172, 12, 14, 'rot', w=2.2)
def bibel(b):  # Haus als aufgeschlagenes Buch
    b.rechteck(44, 128, 180, 104, 'creme')
    links = [(30, 132), (34, 92), (80, 70), (134, 88), (134, 132)]; rechts = [(134, 132), (134, 88), (188, 70), (234, 92), (238, 132)]
    b.poly(links, 'hellgelb'); b.poly(rechts, 'hellgelb')
    for k in range(4):
        y = 96 + k*9; b.linie([(48, y + 4 - k), (122, y + 6)], w=1.5, doppelt=False, farbe='#7b7e88'); b.linie([(146, y + 6), (220, y + 4 - k)], w=1.5, doppelt=False, farbe='#7b7e88')
    b.poly([(24, 136), (134, 136), (244, 136), (244, 144), (24, 144)], 'holz', w=2.4)
    b.poly([(126, 88), (126, 66), (140, 66), (140, 88), (133, 82)], 'rot', w=2.2)
    b.tuer(116, 186, 36, 46); b.fenster(62, 162, 30, 30); b.fenster(178, 162, 30, 30)
    b.linie([(134, 152), (134, 176)], w=2.2); b.linie([(126, 160), (142, 160)], w=2.2)
def cafe(b):  # Café mit Markise + Sprechblase
    b.rechteck(36, 100, 190, 132, 'rosa'); b.poly([(26, 104), (60, 70), (202, 70), (236, 104)], 'blau')
    n = 7; y0, y1 = 140, 166
    for i in range(n):
        x0 = 30 + i*200/n; x1 = 30 + (i+1)*200/n
        pts = [(x0, y0), (x1, y0), (x1, y1 - (6 if i % 2 else 0)), ((x0 + x1)/2, y1 + 4), (x0, y1 - (6 if i % 2 else 0))]
        b.flaeche(pts); b.farbe(pts, 'creme' if i % 2 else 'blau'); b.poly(pts, None, w=2.2, flaeche=False)
    b.fenster(48, 176, 50, 40, kreuz=False); b.tuer(168, 186, 34, 46, 'gelb')
    b.kreis(122, 196, 12, 8, w=2.4); b.linie([(122, 204), (122, 232)], w=2.4)
    # Tasse auf dem Dach + Dampf
    b.poly([(112, 56), (150, 56), (146, 76), (116, 76)], 'creme', w=2.4); b.kreis(154, 64, 6, w=2.2)
    for x in (122, 132, 142): b.linie([(x, 50), (x - 4, 40), (x + 3, 30), (x - 2, 20)], w=1.8, doppelt=False)
    # Sprechblase mit Ausrufezeichen
    bl = b.kreis_pts(212, 38, 34, 22, ueber=0); bl.append((196, 62)); bl.append((186, 72)); bl.append((204, 58))
    b.flaeche(bl); b.farbe(bl, '#ffffff'); b.linie(b.kreis_pts(212, 38, 34, 22, start=2.2), w=2.6); b.linie([(194, 58), (186, 72), (204, 59)], w=2.4)
    b.linie([(206, 26), (207, 42)], w=3.4, doppelt=False); b.kreis(207, 50, 1.8, w=2, doppelt=False)
    b.linie([(220, 26), (221, 42)], w=3.4, doppelt=False); b.kreis(221, 50, 1.8, w=2, doppelt=False)
def flieger(b):  # Turm mit Windsack + Papierfliegern
    b.rechteck(60, 140, 160, 92, 'hellgruen'); b.poly([(50, 144), (140, 104), (230, 144)], 'gruen')
    b.rechteck(110, 36, 60, 76, 'creme'); b.poly([(102, 40), (140, 6), (178, 40)], 'rot')
    b.fenster(124, 54, 32, 26, kreuz=True)
    b.tuer(122, 184, 36, 48, 'holz'); b.fenster(78, 170, 26, 26); b.fenster(176, 170, 26, 26)
    b.linie([(178, 40), (178, 8)], w=2.4); b.poly([(178, 10), (224, 16), (222, 28), (178, 26)], 'gelb', w=2.2)
    for x in (192, 206): b.linie([(x, 12), (x, 26)], w=1.8, doppelt=False, farbe=PAL['rot'] if b.bunt else INK)
    for (x, y, sk) in [(22, 70, 1), (226, 92, -1)]:
        pts = [(x, y), (x + 34*sk, y - 8), (x + 12*sk, y + 4)]; b.flaeche(pts + [pts[0]]); b.poly(pts, None, w=2.2, flaeche=False)
        b.linie([(x + 12*sk, y + 4), (x + 10*sk, y + 12)], w=1.8, doppelt=False)
        b.linie([(x - 6*sk, y + 10), (x - 22*sk, y + 16), (x - 30*sk, y + 10)], w=1.4, doppelt=False, farbe='#9a9ca6')
ALLE = dict(kreide=kreide, malgruppe=malgruppe, bastelzelt=bastelzelt, bibel=bibel, cafe=cafe, flieger=flieger)
for i, (n, f) in enumerate(ALLE.items()):
    for bunt in (False, True):
        b = G(300 + i, bunt); schatten(b, 135, 240, 118, 9, w=2.2/1.72); f(b)
        open(f'svg/geb-{n}-{"bunt" if bunt else "skizze"}.svg', 'w').write(b.svg())
