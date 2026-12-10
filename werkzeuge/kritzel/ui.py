# Kritzel-Kirche (Event, ab 0.83.0): Boden-Kacheln, Event-Knopf, Banner, Buntstift-Symbole, Papierflieger.
# Schreibt SVGs nach svg/ (Arbeitsordner von bauen.py). Alles Vorschlag Claude.
import math, random
from hand import Bild, INK, schatten
GELB, ROT, BLAU, GRUEN, ROSA, VIOLETT = '#e2b13f', '#d0603e', '#3c96d6', '#5e9a5e', '#e08a86', '#8a63c9'
K = 768  # Kachelgröße Wiese/Weg

def kachel_wiese():
    # Karopapier: Kästchen 32 px (passt 24× in die Kachel, nahtlos), leicht unregelmäßig gedruckt
    z = [f'<rect width="{K}" height="{K}" fill="#f8f6ee"/>']
    for k in range(0, K, 32):
        z.append(f'<path d="M{k + .5} 0V{K}" stroke="#cfdcea" stroke-width="1.6"/><path d="M0 {k + .5}H{K}" stroke="#cfdcea" stroke-width="1.6"/>')
    b = Bild(K, K, 61); b.roh(''.join(z))
    return b

def kachel_weg():
    # Bleistift-Schraffur auf hellem Papier: Strichgruppen, über den Rand hinaus wiederholt (nahtlos)
    b = Bild(K, K, 62); b.roh(f'<rect width="{K}" height="{K}" fill="#ecebe4"/>')
    r = random.Random(62)
    for _ in range(34):
        cx, cy = r.uniform(0, K), r.uniform(0, K); n = r.randint(5, 9); laenge = r.uniform(26, 46)
        a = r.uniform(-.85, -.6) if r.random() < .75 else r.uniform(.6, .85)
        dx, dy = math.cos(a)*laenge/2, math.sin(a)*laenge/2; nx, ny = -math.sin(a)*7, math.cos(a)*7
        for i in range(n):
            ox, oy = cx + nx*(i - n/2) + r.uniform(-2, 2), cy + ny*(i - n/2) + r.uniform(-2, 2)
            for sx in (-K, 0, K):
                for sy in (-K, 0, K):
                    p = [(ox - dx + sx, oy - dy + sy), (ox + dx + sx, oy + dy + sy)]
                    if all(-60 < x < K + 60 and -60 < y < K + 60 for x, y in p):
                        b.r = random.Random(hash((round(ox), round(oy), i)) & 0xffff)  # gleicher Strich in allen Kopien
                        b.linie(p, w=2.2, amp=.8, doppelt=False, farbe='#8e919b')
    # Kiesel (kleine Kringel)
    for _ in range(26):
        cx, cy = r.uniform(0, K), r.uniform(0, K); rr = r.uniform(4, 8)
        for sx in (-K, 0, K):
            for sy in (-K, 0, K):
                if -20 < cx + sx < K + 20 and -20 < cy + sy < K + 20:
                    b.r = random.Random(round(cx*7 + cy)); b.kreis(cx + sx, cy + sy, rr, rr*.75, w=1.8, doppelt=False, farbe='#7d808a')
    return b

def buntstift(b, x, y, laenge, winkel, farbe, dicke=26, w=3.2):
    # Buntstift von (x,y) (Ende) in Richtung winkel; Spitze vorne
    c, s = math.cos(winkel), math.sin(winkel); nx, ny = -s*dicke/2, c*dicke/2
    sp = laenge*.8; e = (x + c*sp, y + s*sp); t = (x + c*laenge, y + s*laenge)
    koerper = [(x + nx, y + ny), (e[0] + nx, e[1] + ny), (e[0] - nx, e[1] - ny), (x - nx, y - ny), (x + nx, y + ny)]
    b.fuellen(koerper, farbe); b.linie(koerper, w=w)
    holz = [(e[0] + nx, e[1] + ny), t, (e[0] - nx, e[1] - ny)]
    b.fuellen(holz + [holz[0]], '#f0d6ae'); b.linie(holz + [holz[0]], w=w)
    m = (t[0] - c*laenge*.07, t[1] - s*laenge*.07)
    b.fuellen([(m[0] + nx*.35, m[1] + ny*.35), t, (m[0] - nx*.35, m[1] - ny*.35)], farbe, dichte=2)
    b.linie([(x + c*laenge*.12 + nx*.9, y + s*laenge*.12 + ny*.9), (x + c*laenge*.12 - nx*.9, y + s*laenge*.12 - ny*.9)], w=w*.6, doppelt=False)

def symbol_stern():
    # Event-Währung klein (Rangliste, Quests): drei Buntstifte im Bündel
    b = Bild(256, 256, 71, skala=1.0)
    buntstift(b, 40, 212, 200, -1.05, BLAU, 30, 6); buntstift(b, 70, 222, 200, -1.25, GELB, 30, 6); buntstift(b, 104, 226, 196, -1.5, ROT, 30, 6)
    return b

def symbol_spenden():
    b = Bild(512, 512, 72); buntstift(b, 80, 440, 420, -.85, GELB, 70, 12)
    return b

def symbol_knopf():
    # Event-Knopf: Zettel mit gekritzelter Kirche, Buntstift daneben
    b = Bild(256, 256, 73); z = [(24, 30), (214, 20), (226, 220), (34, 232)]
    b.roh('<polygon points="%s" fill="#fdfcf7"/>' % ' '.join(f'{x},{y}' for x, y in z))
    b.linie(z + [z[0]], w=7, amp=2)
    for k in range(52, 220, 26): b.linie([(40, k), (214, k - 6)], w=2, amp=.6, doppelt=False, farbe='#bcd0e6')
    haus = [(70, 196), (70, 128), (120, 92), (170, 128), (170, 196), (70, 196)]
    b.fuellen(haus, '#f3d98a'); b.linie(haus, w=7)
    dach = [(60, 134), (120, 86), (180, 134)]; b.linie(dach, w=7)
    b.linie([(120, 90), (120, 48)], w=7); b.linie([(104, 62), (136, 62)], w=7)
    tuer = [(108, 196), (108, 160), (132, 160), (132, 196)]; b.fuellen(tuer + [tuer[0]], ROT); b.linie(tuer, w=6)
    buntstift(b, 150, 236, 120, -1.2, ROT, 26, 6)
    return b

def banner():
    # Banner „Kritzel-Kirche“ (wie Rave: Band mit Enden), Schrift Patrick Hand (render.cjs bettet sie ein)
    b = Bild(720, 360, 74)
    for s in (-1, 1):
        cx = 360 + s*300
        ende = [(cx - 50*s, 120), (cx + 50*s, 104), (cx + 24*s, 168), (cx + 56*s, 232), (cx - 50*s, 232)]
        b.fuellen(ende, '#cbb6ec'); b.linie(ende + [ende[0]], w=6)
    band = [(70, 96), (650, 86), (656, 254), (64, 262), (70, 96)]
    b.roh('<polygon points="%s" fill="#fdfcf7"/>' % ' '.join(f'{x},{y}' for x, y in band))
    b.fuellen(band, '#e4d8f6', dichte=6, deckung=.9); b.linie(band, w=6.5, amp=2)
    b.roh('<text x="360" y="208" text-anchor="middle" font-family="Patrick Hand" font-size="112" fill="#30323a" '
          'transform="rotate(-2 360 180)" letter-spacing="1">Kritzel-Kirche</text>')
    b.linie([(150, 226), (330, 222), (360, 230), (560, 218)], w=4, amp=1.5, doppelt=False, farbe=ROT)
    return b

ALLE = {'ui-wiese': kachel_wiese, 'ui-weg': kachel_weg, 'ui-stern': symbol_stern, 'ui-spenden': symbol_spenden,
        'ui-event': symbol_knopf, 'ui-event-banner': banner}
for n, f in ALLE.items(): open(f'svg/{n}.svg', 'w').write(f().svg())
