import math, os, json
from hand import Bild, maennchen, INK, schatten
PAL = {'rot': '#d0603e', 'holz': '#b8803f', 'blau': '#3c96d6', 'gelb': '#e2b13f', 'gruen': '#5e9a5e', 'rosa': '#e08a86', 'papier': '#fdfcf7', 'hellblau': '#a9cfee'}
DISP = dict(passant=40, taenzer=44, springer=56, fussball=74, sonne=72, drachen=46, spitzer=64, radiergummi=58, nikolaus=48, tictactoe=56, papierschiff=80, kaffeefleck=50, bueroklammer=24, papierflieger=62, buntstift=40)
SCH = {}
os.makedirs('svg', exist_ok=True)
T = {}
VAR = int(os.environ.get('KRITZEL_VAR', '0'))  # 0/1: zweites Bild fürs Linien-Zittern (Sprite)
def neu(name, w, h, seed=3):
    seed += VAR*1000
    d = DISP[name.split('-')[0].rstrip('123')]
    b = Bild(w, h + 10, seed, skala=2.6/3*w/d); T[name] = b; return b
# Passanten: 2 Laufbilder je Figur
for i, (hut, farbe) in enumerate([(None, None), ('zopf', PAL['rosa']), ('strubbel', PAL['blau'])]):
    for ph in (0, 1):
        b = neu(f'passant{i+1}-{"ab"[ph]}', 60, 100, seed=10+i*3+ph); maennchen(b, 30, 94, 'laufen', ph, hut=hut, farbe=farbe)
for ph in (0, 1):
    b = neu(f'taenzer-{"ab"[ph]}', 70, 110, seed=20+ph); maennchen(b, 35, 104, 'tanzen', ph, hut='strubbel', farbe=PAL['gelb'])
    b = neu(f'springer-{"ab"[ph]}', 90, 110, seed=24+ph); k = maennchen(b, 45, 100, 'springen', ph, hut='zopf', farbe=PAL['gruen'])
    # Springseil
    y = 108 if ph == 0 else 14
    b.linie([(29, 70), (24, (y+70)/2), (45, y), (66, (y+70)/2), (61, 70)], w=2, amp=.8)
# Fußball-Kind + Ball
b = neu('fussball', 110, 100, 30); maennchen(b, 40, 94, 'laufen', 0, farbe=PAL['rot']); b.kreis(84, 84, 9, w=2.6, fuell='#fdfcf7')
b.linie([(80, 80), (84, 86), (89, 81)], w=1.6, doppelt=False)
# Kritzel-Sonne
b = neu('sonne', 120, 120, 31); b.kreis(60, 60, 26, fuell=PAL['gelb'])
for i in range(12):
    a = i*math.pi/6 + b.r.uniform(-.1, .1); b.linie([(60+33*math.cos(a), 60+33*math.sin(a)), (60+50*math.cos(a), 60+50*math.sin(a))], w=3, doppelt=False)
b.roh(f'<circle cx="51" cy="55" r="2.6" fill="{INK}"/><circle cx="69" cy="55" r="2.6" fill="{INK}"/>'); b.linie([(48, 66), (60, 74), (72, 65)], w=2.4, doppelt=False)
# Drachen
b = neu('drachen', 90, 150, 32); pts = [(45, 6), (78, 44), (45, 92), (12, 44), (45, 6)]
b.fuellen(pts, PAL['rosa']); b.linie(pts, w=3); b.linie([(45, 6), (45, 92)], w=2, doppelt=False); b.linie([(12, 44), (78, 44)], w=2, doppelt=False)
b.linie([(45, 92), (38, 108), (52, 122), (40, 136), (50, 148)], w=1.8, doppelt=False)
for (x, y) in [(41, 106), (49, 122), (42, 136)]: b.linie([(x-6, y-3), (x+6, y+3)], w=3, doppelt=False, farbe=PAL['blau'])
# Spitzer mit Spänen
b = neu('spitzer', 110, 90, 33); pts = [(10, 40), (70, 34), (74, 82), (14, 86), (10, 40)]
b.fuellen(pts, PAL['blau']); b.linie(pts); b.kreis(44, 58, 10, w=2.4)
b.linie([(54, 52), (104, 30)], w=9, doppelt=False, farbe=PAL['gelb']); b.linie([(54, 52), (104, 30)], w=2.4)
for (x, y) in [(20, 88), (34, 86), (82, 84)]: b.linie([(x, y), (x+5, y-4), (x+9, y), (x+5, y+2)], w=1.8, doppelt=False)
# Radiergummi + Krümel
b = neu('radiergummi', 100, 60, 34); pts = [(8, 30), (70, 14), (90, 34), (28, 52), (8, 30)]
b.fuellen([(8, 30), (40, 22), (58, 44), (28, 52)], PAL['rosa']); b.fuellen([(40, 22), (70, 14), (90, 34), (58, 44)], PAL['blau']); b.linie(pts); b.linie([(40, 22), (58, 44)], w=2)
for (x, y) in [(10, 56), (20, 58), (70, 54), (86, 50), (94, 56)]: b.kreis(x, y, 1.8, w=1.4, doppelt=False)
# Haus vom Nikolaus (in einem Strich)
b = neu('nikolaus', 90, 100, 35)
P=[(15, 95), (15, 45), (75, 45), (15, 95), (75, 95), (75, 45), (45, 10), (15, 45), (75, 95)]
for a, c in zip(P, P[1:]): b.linie([a, c], w=2.8, amp=1.2)
# Tic-Tac-Toe
b = neu('tictactoe', 100, 100, 36)
for k in (35, 65): b.linie([(k, 8), (k+1, 92)], w=2.6); b.linie([(8, k), (92, k+1)], w=2.6)
for (cx, cy) in [(20, 20), (50, 50), (80, 80)]: b.linie([(cx-8, cy-8), (cx+8, cy+8)], w=2.4, doppelt=False, farbe=PAL['rot']); b.linie([(cx+8, cy-8), (cx-8, cy+8)], w=2.4, doppelt=False, farbe=PAL['rot'])
for (cx, cy) in [(80, 20), (20, 80)]: b.kreis(cx, cy, 9, w=2.4, doppelt=False, farbe=PAL['blau'])
b.linie([(10, 10), (90, 90)], w=2, doppelt=False, farbe=PAL['rot'])
# Papierschiff in Pfütze
b = neu('papierschiff', 120, 80, 37); b.fuellen(b.kreis_pts(60, 66, 54, 11, ueber=0), PAL['hellblau'], deckung=.7); b.kreis(60, 66, 54, 11, w=2.2)
pts = [(30, 52), (90, 52), (78, 66), (42, 66), (30, 52)]; b.fuellen(pts, '#fdfcf7'); b.linie(pts); b.linie([(48, 52), (60, 18), (72, 52)], w=3)
# Kaffeefleck
b = neu('kaffeefleck', 100, 100, 38); b.kreis(50, 50, 38, 34, w=5, farbe='#b88a5a', doppelt=False); b.kreis(78, 20, 4, w=2, farbe='#b88a5a', doppelt=False)
# Büroklammer
b = neu('bueroklammer', 50, 110, 39); b.linie([(32, 30), (32, 90), (25, 100), (14, 92), (14, 14), (22, 4), (36, 6), (40, 16), (40, 96)], w=3, farbe='#8a8f99')
# Papierflieger (statt Van)
b = neu('papierflieger', 120, 70, 40); pts = [(4, 34), (116, 8), (46, 42), (4, 34)]; b.fuellen(pts, '#fdfcf7'); b.linie(pts)
pts = [(46, 42), (116, 8), (58, 64), (46, 42)]; b.fuellen(pts, '#e4e7ee'); b.linie(pts); b.linie([(46, 42), (42, 54)], w=2)
# Buntstift (Währung)
b = neu('buntstift', 120, 120, 41); pts = [(20, 84), (78, 26), (98, 46), (40, 104), (20, 84)]; b.fuellen(pts, PAL['gelb']); b.linie(pts)
pts = [(78, 26), (106, 12), (98, 46)]; b.fuellen(pts + [(78, 26)], '#f0d6ae'); b.linie(pts + [(78, 26)])
b.fuellen([(100, 14), (106, 12), (104, 20)], PAL['rot']); b.linie([(20, 84), (10, 104), (40, 104)], w=3); b.fuellen([(20, 84), (10, 104), (40, 104)], PAL['rosa'])
b.linie([(30, 92), (88, 36)], w=1.6, doppelt=False)
for n, b in T.items():
    if n.startswith(('passant', 'taenzer', 'fussball')): schatten(b, b.w/2 if not n.startswith('fussball') else 44, b.h - 13, 14)
    if n.startswith('springer'): schatten(b, b.w/2, b.h - 9, 16)
    if n.startswith('spitzer'): schatten(b, 44, 92, 36)
    if n.startswith('radiergummi'): schatten(b, 50, 58, 40)
    if n.startswith('papierschiff'): pass
    if n.startswith('nikolaus'): schatten(b, 45, 100, 34)
    if n.startswith('fussball'): schatten(b, 84, 95, 10, 2.5)
for n, b in T.items(): open(f'svg/{n}.svg', 'w').write(b.svg())
json.dump({n: [b.w, b.h] for n, b in T.items()}, open('svg/_mass.json', 'w'))
print(len(T))
