import math
from hand import Bild, INK
def kalle(seed=7):
    b = Bild(480, 600, seed); W = 4.2
    # Riesen-Bleistift hinter ihm (rechts), schräg
    p = [(304, 560), (330, 130), (372, 134), (348, 562), (304, 560)]
    b.fuellen(p, '#f2b134'); b.linie(p, w=W)
    t = [(330, 130), (356, 60), (372, 134)]; b.fuellen(t + [(330, 130)], '#f3d9b1'); b.linie(t + [(330, 130)], w=W)
    b.fuellen([(349, 80), (356, 60), (361, 82)], INK, dichte=2); b.linie([(316, 360), (360, 362)], w=2.4, doppelt=False); e = [(304, 560), (348, 562), (344, 584), (308, 582), (304, 560)]; b.fuellen(e, '#e86a8a'); b.linie(e, w=W)
    # Beine + Schuhe
    for (x1, x2) in [(196, 186), (252, 262)]:
        b.linie([(x1, 430), (x1 + (x2-x1)*.5 + (14 if x1 < 220 else -14), 492), (x2, 548)], w=W)
    for (x, d) in [(186, -1), (262, 1)]:
        s = [(x-28*(d<0)-4, 548), (x+28*(d>0)+4, 546), (x+30*(d>0)+6-8*(d<0), 568), (x-30*(d<0)-6+8*(d>0), 570), (x-28*(d<0)-4, 548)]
        b.fuellen(s, '#e05a4a'); b.linie(s, w=W)
    # Hose
    h = [(178, 400), (276, 398), (282, 448), (232, 452), (228, 430), (220, 452), (172, 450), (178, 400)]
    b.fuellen(h, '#5fa8e0'); b.linie(h, w=W)
    # T-Shirt (etwas zu groß) mit Stern
    s = [(170, 262), (280, 258), (320, 300), (300, 322), (282, 306), (280, 404), (176, 406), (174, 308), (152, 326), (132, 302), (170, 262)]
    b.fuellen(s, '#7cc576'); b.linie(s, w=W)
    st = [(226 + 22*math.cos(a)*(1 if i % 2 == 0 else .45), 336 + 22*math.sin(a)*(1 if i % 2 == 0 else .45)) for i, a in enumerate([-math.pi/2 + k*math.pi/5 for k in range(11)])]
    b.fuellen(st, '#ffd24a', dichte=2.4); b.linie(st, w=2.6)
    # Arme: links winkt, rechts hält den Stift
    b.linie([(140, 312), (112, 262), (98, 206)], w=W); b.kreis(96, 196, 13, w=3.2, fuell='#f6d7b8')
    for a in (-2.6, -2.0, -1.4): b.linie([(96 + 12*math.cos(a), 196 + 12*math.sin(a)), (96 + 22*math.cos(a), 196 + 22*math.sin(a))], w=3, doppelt=False)
    b.linie([(310, 312), (326, 300), (336, 290)], w=W); b.kreis(336, 286, 13, w=3.2, fuell='#f6d7b8')
    # Kopf + Haare + Gesicht
    b.kreis(226, 190, 66, 70, w=W, fuell='#f6d7b8')
    for i in range(9):
        a = -2.9 + i*.33; b.linie([(226 + 62*math.cos(a), 190 + 66*math.sin(a)), (226 + 88*math.cos(a + .12), 190 + 92*math.sin(a + .06)), (226 + 70*math.cos(a + .3), 190 + 74*math.sin(a + .3))], w=3.6)
    b.kreis(202, 182, 7, w=3, fuell=INK, doppelt=False); b.kreis(250, 178, 7, w=3, fuell=INK, doppelt=False)
    b.linie([(196, 166), (212, 162)], w=3, doppelt=False); b.linie([(242, 158), (258, 162)], w=3, doppelt=False)
    b.linie([(196, 216), (224, 236), (256, 214)], w=3.6, doppelt=False)
    for (x, y) in [(180, 206), (272, 202)]: b.kreis(x, y, 9, 6, w=0.1, doppelt=False, fuell='#f0959b')
    # Bleistiftstrich auf der Wange
    b.linie([(256, 228), (270, 222)], w=2.2, doppelt=False)
    return b
def hintergrund(seed=8):
    # Karten-Hintergrund 720 x 576: Karopapier mit Rand und Kritzeleien
    b = Bild(720, 576, seed); z = ['<rect width="720" height="576" fill="#faf8f0"/>']
    for k in range(0, 720, 30): z.append(f'<path d="M{k} 0V576" stroke="#c4d6e8" stroke-width="2"/>')
    for k in range(0, 576, 30): z.append(f'<path d="M0 {k}H720" stroke="#c4d6e8" stroke-width="2"/>')
    z.append('<path d="M70 0V576" stroke="#e8a4a4" stroke-width="3"/>')
    b.roh(''.join(z))
    b.linie([(110, 120), (130, 90), (150, 120), (170, 90), (190, 120)], w=3, farbe='#9aa3b5')
    b.kreis(620, 110, 30, w=3, farbe='#f2b134', doppelt=False)
    for i in range(8):
        a = i*math.pi/4; b.linie([(620 + 38*math.cos(a), 110 + 38*math.sin(a)), (620 + 52*math.cos(a), 110 + 52*math.sin(a))], w=3, doppelt=False, farbe='#f2b134')
    b.linie([(560, 470), (600, 440), (640, 470), (680, 440)], w=3, farbe='#9aa3b5')
    b.linie([(100, 480), (140, 470), (130, 500), (170, 490)], w=3, farbe='#e86a8a')
    return b
open('svg/kalle.svg', 'w').write(kalle().svg()); open('svg/kalle-hintergrund.svg', 'w').write(hintergrund().svg())
