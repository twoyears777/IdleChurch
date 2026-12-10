# Handstrich-SVG: krumme, doppelt nachgezogene Linien, Buntstift-Füllung
import math, random
INK = '#30323a'
class Bild:
    def __init__(s, w, h, seed=1, skala=1.0):
        s.w, s.h, s.r, s.teile, s.defs, s.n, s.skala = w, h, random.Random(seed), [], [], 0, skala
    def _wackel(s, pts, amp):
        r = s.r; out = []
        for i, (x, y) in enumerate(pts):
            out.append((x + r.uniform(-amp, amp), y + r.uniform(-amp, amp)))
        return out
    def _glatt(s, pts):
        if len(pts) == 2:
            (x1, y1), (x2, y2) = pts
            mx, my = (x1+x2)/2 + s.r.uniform(-1.2, 1.2), (y1+y2)/2 + s.r.uniform(-1.2, 1.2)
            return f'M{x1:.1f} {y1:.1f} Q{mx:.1f} {my:.1f} {x2:.1f} {y2:.1f}'
        d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
        p = [pts[0]] + pts + [pts[-1]]
        for i in range(1, len(p)-2):
            x0, y0 = p[i-1]; x1, y1 = p[i]; x2, y2 = p[i+1]; x3, y3 = p[i+2]
            c1 = (x1 + (x2-x0)/6, y1 + (y2-y0)/6); c2 = (x2 - (x3-x1)/6, y2 - (y3-y1)/6)
            d += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {x2:.1f} {y2:.1f}'
        return d
    def linie(s, pts, w=3.2, amp=1.3, doppelt=True, farbe=INK, klasse=''):
        w = w * s.skala; amp = amp * (0.6 + 0.4*s.skala)
        # Überschwinger an Anfang/Ende wie beim schnellen Zeichnen
        (ax, ay), (bx, by) = pts[0], pts[1]; (cx, cy), (dx, dy) = pts[-2], pts[-1]
        ov = s.r.uniform(0.5, 2.5)
        def ueber(p, q):
            l = math.hypot(q[0]-p[0], q[1]-p[1]) or 1
            return (q[0] + (q[0]-p[0])/l*ov, q[1] + (q[1]-p[1])/l*ov)
        pts2 = [ueber(pts[1], pts[0])] + pts[1:-1] + [ueber(pts[-2], pts[-1])] if len(pts) > 1 else pts
        k = f' class="{klasse}"' if klasse else ''
        g = f'<path{k} d="{s._glatt(s._wackel(pts2, amp))}" fill="none" stroke="{farbe}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
        if doppelt:
            g += f'<path{k} d="{s._glatt(s._wackel(pts, amp*1.4))}" fill="none" stroke="{farbe}" stroke-width="{w*0.45:.2f}" stroke-linecap="round" opacity=".55"/>'
        s.teile.append(g); return s
    def kreis_pts(s, cx, cy, rx, ry=None, n=14, start=None, ueber=0.35):
        ry = ry or rx; a0 = start if start is not None else s.r.uniform(0, 6.28)
        return [(cx + rx*math.cos(a0 + t)*s.r.uniform(.94, 1.06), cy + ry*math.sin(a0 + t)*s.r.uniform(.94, 1.06))
                for t in [i*(2*math.pi+ueber)/n for i in range(n+1)]]
    def kreis(s, cx, cy, rx, ry=None, w=3.2, fuell=None, **k):
        pts = s.kreis_pts(cx, cy, rx, ry)
        if fuell: s.fuellen(pts, fuell)
        return s.linie(pts, w=w, **k)
    def fuellen(s, pts, farbe, winkel=None, dichte=3.2, deckung=.85):
        # Buntstift: schräge Striche, leicht über den Rand gemalt
        s.n += 1; cid = f'c{s.n}'
        poly = ' '.join(f'{x+s.r.uniform(-2,2):.1f},{y+s.r.uniform(-2,2):.1f}' for x, y in pts)
        s.defs.append(f'<clipPath id="{cid}"><polygon points="{poly}"/></clipPath>')
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x0, x1, y0, y1 = min(xs)-10, max(xs)+10, min(ys)-10, max(ys)+10
        winkel = winkel if winkel is not None else s.r.uniform(-.9, -.6)
        striche = []
        L = (x1-x0) + (y1-y0); t = -L
        while t < L:
            a = (x0 + t, y1); b = (x0 + t + (y1-y0)/math.tan(-winkel) if winkel else x0+t, y0)
            striche.append(f'M{a[0]:.1f} {a[1]:.1f} L{b[0]+s.r.uniform(-2,2):.1f} {b[1]:.1f}')
            t += dichte * s.r.uniform(.7, 1.3)
        s.teile.append(f'<g clip-path="url(#{cid})" opacity="{deckung}"><path d="{" ".join(striche)}" stroke="{farbe}" stroke-width="{dichte*0.85*s.skala**.5:.1f}" stroke-linecap="round" fill="none"/></g>')
        return s
    def roh(s, txt): s.teile.append(txt); return s
    def svg(s, extra=''):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}" width="{s.w}" height="{s.h}">'
                f'<defs>{"".join(s.defs)}</defs>{extra}{"".join(s.teile)}</svg>')

def maennchen(b, x, y, pose='laufen', phase=0, gross=1.0, hut=None, farbe=None):
    """x,y = Mitte der Füße. pose: laufen, tanzen, stehen, springen. Gebogene Glieder mit Knie/Ellbogen."""
    g = gross; r = b.r
    neig = r.uniform(-4, 4)*g
    kopf = (x + neig + r.uniform(-1.5, 1.5)*g, y - 58*g); hals = (x, y - 49*g); huefte = (x + r.uniform(-1.5, 1.5), y - 24*g)
    schulter = (x + (huefte[0]-x)*.3, y - 44*g)
    if farbe:  # T-Shirt angedeutet
        b.fuellen([(schulter[0]-6*g, schulter[1]-2*g), (schulter[0]+6*g, schulter[1]-2*g), (huefte[0]+5*g, huefte[1]+1), (huefte[0]-5*g, huefte[1]+1)], farbe, dichte=2.4)
    b.kreis(kopf[0], kopf[1], 8.5*g, 9.2*g, w=3*g)
    # Rumpf leicht gebogen
    hals = (x + neig*.8, y - 49*g)
    b.linie([hals, (x + neig*.4 + r.uniform(-3, 3)*g, y - 36*g), huefte], w=3.2*g, amp=1.8)
    s = 1 if phase == 0 else -1
    if pose == 'laufen':
        beine = [[huefte, (x + 7*s*g, y - 12*g), (x + 9*s*g, y)], [huefte, (x - 2*s*g, y - 11*g), (x - 9*s*g, y - 1*g)]]
        arme = [[schulter, (x + 8*s*g, y - 35*g), (x + 13*s*g, y - 28*g)], [schulter, (x - 7*s*g, y - 36*g), (x - 11*s*g, y - 29*g)]]
        fuesse = [((x + 9*s*g, y), 4*s), ((x - 9*s*g, y - 1*g), 4*s)]
    elif pose == 'tanzen':
        beine = [[huefte, (x - 8*g, y - 12*g), (x - 7*g + 3*s*g, y)], [huefte, (x + 10*g, y - 14*g), (x + 6*g, y - (4 if s > 0 else 0)*g)]]
        arme = [[schulter, (x - 12*g, y - 50*g), (x - 10*g - 4*s*g, y - 66*g)], [schulter, (x + 13*g, y - 46*g), (x + 18*g + 3*s*g, y - 58*g)]]
        fuesse = [((x - 7*g + 3*s*g, y), -4), ((x + 6*g, y - (4 if s > 0 else 0)*g), 4)]
    elif pose == 'springen':
        hy = -10*g if s > 0 else 0
        beine = [[huefte, (x - 7*g, y - 12*g + hy), (x - 5*g, y + hy)], [huefte, (x + 7*g, y - 12*g + hy), (x + 5*g, y + hy)]]
        arme = [[schulter, (x - 12*g, y - 38*g), (x - 16*g, y - 30*g)], [schulter, (x + 12*g, y - 38*g), (x + 16*g, y - 30*g)]]
        fuesse = [((x - 5*g, y + hy), -4), ((x + 5*g, y + hy), 4)]
    else:
        beine = [[huefte, (x - 4*g, y - 12*g), (x - 6*g, y)], [huefte, (x + 5*g, y - 12*g), (x + 6*g, y)]]
        arme = [[schulter, (x - 9*g, y - 36*g), (x - 11*g, y - 26*g)], [schulter, (x + 9*g, y - 37*g), (x + 12*g, y - 28*g)]]
        fuesse = [((x - 6*g, y), -4), ((x + 6*g, y), 4)]
    for p in beine + arme:
        m = p[1]; p = [p[0], (m[0] + r.uniform(-2.5, 2.5)*g, m[1] + r.uniform(-2, 2)*g), p[2]]
        b.linie(p, w=3.1*g, amp=1.6)
    for (fx, fy), d in fuesse: b.linie([(fx, fy), (fx + d*g, fy + .5)], w=3*g, doppelt=False)
    # Gesicht: zwei Punkte + Lächeln, leicht schief
    ex = kopf[0] + 2*g*(1 if pose != 'tanzen' else 0)
    b.roh(f'<circle cx="{ex-3*g:.1f}" cy="{kopf[1]-1.5*g:.1f}" r="{1.2*g:.1f}" fill="{INK}"/><circle cx="{ex+3*g:.1f}" cy="{kopf[1]-2*g:.1f}" r="{1.2*g:.1f}" fill="{INK}"/>')
    b.linie([(ex-3.5*g, kopf[1]+2.5*g), (ex, kopf[1]+4.8*g), (ex+3.5*g, kopf[1]+2.2*g)], w=1.6*g, doppelt=False, amp=.4)
    if hut == 'strubbel':
        for i in range(5):
            a = -2.4 + i*.4; b.linie([(kopf[0]+8*g*math.cos(a), kopf[1]+8.5*g*math.sin(a)), (kopf[0]+13*g*math.cos(a+.15), kopf[1]+14*g*math.sin(a+.1))], w=2.2*g, doppelt=False)
    if hut == 'zopf':
        b.linie([(kopf[0]+7*g, kopf[1]-4*g), (kopf[0]+14*g, kopf[1]-2*g), (kopf[0]+15*g, kopf[1]+6*g)], w=2.6*g)
    return kopf

SCHATTEN = '#9a9ca6'
def schatten(b, cx, cy, rx, ry=None, w=2.2):
    ry = ry or rx*0.22; pts = []; n = int(rx/4) + 4
    for i in range(n):
        t = i/(n-1); x = cx - rx + 2*rx*t
        h = ry*math.sqrt(max(0, 1 - ((x-cx)/rx)**2))
        pts.append((x + b.r.uniform(-2, 2), cy + (h if i % 2 else -h)*b.r.uniform(.6, 1)))
    b.linie(pts, w=w, amp=.6, doppelt=False, farbe=SCHATTEN)
