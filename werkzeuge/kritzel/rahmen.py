import math
from hand import Bild, INK
VIOLETT, HELLV = '#8a63c9', '#cbb6ec'
b = Bild(756, 1285, 501, skala=3.0)
def box(x0, y0, x1, y1, fuell=None, w=2.6, **k):
    pts = [(x0, y0), (x1, y0 + b.r.uniform(-4, 4)), (x1 + b.r.uniform(-3, 3), y1), (x0 + b.r.uniform(-3, 3), y1)]
    if fuell: b.roh('<polygon points="%s" fill="%s"/>' % (' '.join(f'{x:.0f},{y:.0f}' for x, y in pts), fuell))
    for a, c in zip(pts, pts[1:] + [pts[0]]): b.linie([a, c], w=w, amp=2.2, **k)
    return pts
# Kartengrund: Papier, Rand violett schraffiert
aussen = [(10, 12), (746, 8), (748, 1275), (8, 1277)]
b.roh('<polygon points="%s" fill="#faf8f0"/>' % ' '.join(f'{x},{y}' for x, y in aussen))
b.fuellen(aussen, VIOLETT, dichte=9, deckung=.75)
for a, c in zip(aussen, aussen[1:] + [aussen[0]]): b.linie([a, c], w=3.2, amp=2.5)
innen = [(34, 36), (722, 32), (724, 1251), (32, 1253)]
for a, c in zip(innen, innen[1:] + [innen[0]]): b.linie([a, c], w=1.6, amp=2, doppelt=False)
# Felder (Papier mit Karo im Bildfeld)
box(46, 50, 712, 128, '#fdfcf7'); b.linie([(536, 56), (530, 124)], w=2.2)
bild = box(46, 150, 712, 728, '#fdfcf7')
box(66, 742, 690, 806, HELLV); box(46, 822, 712, 1148, '#fdfcf7')
box(46, 1168, 212, 1236, '#fdfcf7')
# Fußleiste: Kirchlein + Edelstein, gekritzelt
k = [(352, 1236), (352, 1200), (378, 1180), (404, 1200), (404, 1236)]
for a, c in zip(k, k[1:]): b.linie([a, c], w=2.4, amp=1.2)
b.linie([(378, 1180), (378, 1156)], w=2.2); b.linie([(368, 1166), (388, 1166)], w=2.2)
gem = [(676, 1160), (700, 1198), (676, 1240), (652, 1198), (676, 1160)]
b.fuellen(gem, VIOLETT, dichte=5); b.linie(gem, w=2.4, amp=1)
# Kritzeleien in den Ecken des Randes
def stern(cx, cy, r):
    p = [(cx + r*math.cos(-math.pi/2 + i*4*math.pi/5), cy + r*math.sin(-math.pi/2 + i*4*math.pi/5)) for i in range(6)]
    b.linie(p, w=2, amp=1, doppelt=False, farbe='#fdfcf7')
stern(22, 140, 10); stern(734, 700, 10); stern(22, 1000, 9)
spir = [(734 + (2 + t*1.3)*math.cos(t), 300 + (2 + t*1.3)*math.sin(t)) for t in [i*.5 for i in range(20)]]
b.linie(spir, w=1.8, amp=.4, doppelt=False, farbe='#fdfcf7')
b.linie([(16, 560), (26, 580), (14, 600), (26, 620)], w=2, doppelt=False, farbe='#fdfcf7')
b.kreis(740, 1100, 6, w=1.8, doppelt=False, farbe='#fdfcf7')
open('svg/rahmen-kritzel.svg', 'w').write(b.svg())
