# Dirt-Kirche (Kurz-Event block-2026): kleiner Voxel-Renderer + selbst gezeichnete 16×16-Texturen (Vorschlag Claude).
# Keine fremden Texturen: alles hier per Zufall mit festem Startwert erzeugt. Nur PIL + numpy.
# Welt-Achsen: x nach rechts, y nach oben, z nach hinten. Sichtbare Flächen: oben (+y), vorn/links (-z), rechts (+x).
# Ein Modell = dict {(x, y, z): material}. Eine Zelle ist `cs` Texel groß; Texturen laufen über Weltkoordinaten weiter,
# so sehen 2×2×2 Zellen (cs=8) wie ein 16er-Block aus und es gehen trotzdem halbe Blöcke (Kreuz, Boxen, Stufen).
import random
import numpy as np
from PIL import Image, ImageFilter

T = 16


def hx(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


class Tex:
    """Erzeugt die 16×16-Texturen einer Palette. Rückgabe: float32 (16, 16, 4), Werte 0–255."""

    def __init__(self, pal, seed=7):
        self.p = pal; self.seed = seed; self.cache = {}

    def r(self, name):
        return random.Random(f'{self.seed}-{name}')

    def get(self, mat, flaeche):
        key = (mat, flaeche)
        if key not in self.cache: self.cache[key] = self.bauen(mat, flaeche)
        return self.cache[key]

    def leer(self, farbe, a=255):
        t = np.zeros((T, T, 4), np.float32); t[..., :3] = hx(farbe); t[..., 3] = a; return t

    def rauschen(self, t, r, farben, gewichte=None):
        for y in range(T):
            for x in range(T):
                t[y, x, :3] = hx(r.choices(farben, gewichte)[0])
        return t

    def bauen(self, mat, fl):
        p = self.p; r = self.r(mat + fl)
        if '@' in mat:  # Variante verschoben (Animation): 'wasser@3' = 3 Texel nach rechts, 'fall@4' = 4 Texel nach unten
            basis, k = mat.split('@'); t = self.get(basis, fl).copy()
            return np.roll(t, int(k), axis=0 if basis == 'fall' else 1)
        if '~' in mat: mat = mat.split('~')[0]  # Variante mit eigenem Zufall (z. B. 'wasser~1' = zweites Bild)
        if mat.startswith('#'):  # Flachfarbe mit leichtem Pixelrauschen (Deko, Figuren)
            t = self.leer(mat)
            for y in range(T):
                for x in range(T): t[y, x, :3] *= r.uniform(.94, 1.04)
            return np.clip(t, 0, 255)
        if mat == 'gras' and fl == 'oben' or mat == 'laub':
            farben = p['gras'] if mat == 'gras' else p['laub']
            t = self.rauschen(self.leer('#000000'), r, farben, [3, 4, 3, 1][:len(farben)])
            if mat == 'laub':  # Löcher: kleine dunkle Flecken (1–2 Texel), dazwischen helle Blattspitzen
                for _ in range(16):
                    x, y = r.randrange(T), r.randrange(T); t[y, x, :3] = hx(p['laubdunkel'])
                    if r.random() < .5: t[y, (x + 1) % T, :3] = hx(p['laubdunkel']) * 1.15
                for _ in range(10): t[r.randrange(T), r.randrange(T), :3] = hx(farben[2]) * 1.12
            else:
                for _ in range(6): t[r.randrange(T), r.randrange(T), :3] = hx(farben[2]) * 1.12
            return np.clip(t, 0, 255)
        if mat == 'gras':  # Seite: Erde mit überhängender, unregelmäßiger Grasnarbe
            t = self.bauen('erde', 'seite')
            for x in range(T):
                tief = r.choice([2, 3, 3, 4, 4, 5])
                for y in range(tief): t[y, x, :3] = hx(r.choice(p['gras'][:3]))
                if r.random() < .3: t[tief, x, :3] = hx(p['gras'][1])
            return t
        if mat in ('erde', 'weg'):
            t = self.rauschen(self.leer('#000000'), r, p['erde'], [4, 4, 2, 1])
            for _ in range(7):  # kleine Steinchen
                x, y = r.randrange(T), r.randrange(T); t[y, x, :3] = hx(p['kiesel'])
            return t
        if mat == 'sand':
            return self.rauschen(self.leer('#000000'), r, p['sand'], [4, 3, 2])
        if mat in ('bruch', 'kies'):  # Bruchstein: unregelmäßige Steine (Voronoi), dunkle Fugen, helle Kante oben links
            pts = [(r.uniform(0, T), r.uniform(0, T)) for _ in range(9 if mat == 'bruch' else 14)]
            farben = [hx(r.choice(p['stein'])) for _ in pts]
            near = np.zeros((T, T), int)
            for y in range(T):
                for x in range(T):
                    d = [min(abs(x + .5 - px), T - abs(x + .5 - px)) ** 2 + min(abs(y + .5 - py), T - abs(y + .5 - py)) ** 2 for px, py in pts]
                    near[y, x] = int(np.argmin(d))
            t = self.leer('#000000')
            for y in range(T):
                for x in range(T):
                    n = near[y, x]; c = farben[n].copy()
                    if near[(y + 1) % T, x] != n or near[y, (x + 1) % T] != n: c = hx(p['fuge'])
                    elif near[(y - 1) % T, x] != n or near[y, (x - 1) % T] != n: c = c * 1.18
                    elif near[(y + 2) % T, x] != n or near[y, (x + 2) % T] != n: c = c * .86
                    t[y, x, :3] = np.clip(c * r.uniform(.95, 1.05), 0, 255)
            return t
        if mat in ('bretter', 'dach', 'bretterhell'):  # 4 Bretter à 4 Zeilen, versetzte Stöße, Maserung
            basis = {'bretter': p['holz'], 'dach': p['dach'], 'bretterhell': p['holzhell']}[mat]
            t = self.leer('#000000')
            for b in range(4):
                c = hx(basis[b % len(basis)]); stoss = r.randrange(3, 13)
                maser = set()  # zwei gerade Maserungs-Striche je Brett (eine Zeile, 3–6 Texel lang)
                for _ in range(2):
                    zeile, x0 = b * 4 + r.randrange(3), r.randrange(T)
                    maser |= {(zeile, x0 + i) for i in range(r.randint(3, 6))}
                for y in range(b * 4, b * 4 + 4):
                    for x in range(T):
                        f = c * r.uniform(.96, 1.03)
                        if y == b * 4 + 3: f = c * .66
                        elif x == stoss: f = c * .72
                        elif (y, x) in maser or (y, x - T) in maser: f = c * .86
                        elif y == b * 4: f = c * 1.08
                        t[y, x, :3] = f
            return np.clip(t, 0, 255)
        if mat == 'stamm':
            if fl == 'oben':
                t = self.leer(p['holzhell'][0])
                for y in range(T):
                    for x in range(T):
                        d = max(abs(x - 7.5), abs(y - 7.5))
                        t[y, x, :3] = hx(p['rinde'][0]) if d > 6.5 else hx(p['holzhell'][int(d) % 2])
                return t
            t = self.leer('#000000')
            for x in range(T):
                c = hx(r.choice(p['rinde']))
                for y in range(T): t[y, x, :3] = c * (r.uniform(.8, 1.05) if r.random() < .35 else 1)
            return t
        if mat == 'ziegel':
            t = self.leer(p['moertel'])
            for y in range(T):
                for x in range(T):
                    reihe = y // 4; ox = 4 if reihe % 2 else 0
                    if y % 4 == 3 or (x + ox) % 8 == 7: continue
                    t[y, x, :3] = hx(p['ziegel'][(reihe + (x + ox) // 8) % len(p['ziegel'])]) * r.uniform(.92, 1.05)
            return np.clip(t, 0, 255)
        if mat == 'putz':
            t = self.rauschen(self.leer('#000000'), r, p['putz'], [6, 3, 1])
            return t
        if mat == 'glas':
            t = self.leer(p['glas'], 70)
            t[0, :, :] = t[-1, :, :] = t[:, 0, :] = t[:, -1, :] = np.append(hx(p['glasrand']), 255)
            for i in range(3, 7): t[i, i + 1, :] = np.append(hx('#ffffff'), 210)
            t[10, 11, :] = t[11, 12, :] = np.append(hx('#ffffff'), 180)
            return t
        if mat == 'scheibe':  # Fenster: Glas-Texel mit hellem Rahmen alle 8 Texel, Glanz schräg
            t = self.leer(p['glas'], 235)
            for y in range(T):
                for x in range(T):
                    if x % 8 == 0 or y % 8 == 0: t[y, x, :] = np.append(hx(p['glasrand']), 255)
                    elif (x - y) % 8 in (3, 4) and (x % 8) < 5: t[y, x, :3] = hx('#e8f6ff')
                    elif (x + y) % 3 == 0: t[y, x, :3] *= .94
            return t
        if mat == 'tuer':  # Tür: dunkle senkrechte Bretter, Rahmen, Griff
            t = self.leer(p['dach'][0])
            for y in range(T):
                for x in range(T):
                    c = hx(p['tuer'][(x // 4) % 2]) * r.uniform(.95, 1.04)
                    if x % 4 == 3: c = c * .7
                    t[y, x, :3] = c
            t[7:9, 11:13, :3] = hx('#e0b23a')
            return np.clip(t, 0, 255)
        if mat == 'fall':  # Wasserfall: senkrechte helle/dunkle Streifen (wandern per 'fall@k' nach unten)
            t = self.rauschen(self.leer('#000000'), r, p['wasser'], [4, 3, 1])
            for x in range(T):
                if r.random() < .45:
                    y0 = r.randrange(T)
                    for i in range(r.randint(3, 7)): t[(y0 + i) % T, x, :3] = hx('#bfe4ff') if i < 2 else hx(p['wasser'][2]) * 1.12
            return np.clip(t, 0, 255)
        if mat == 'fenster':  # leuchtendes Fenster (Abend): Rahmen + warmes Licht
            t = self.leer(p['licht'])
            t[0, :, :3] = t[-1, :, :3] = t[:, 0, :3] = t[:, -1, :3] = hx(p['holz'][0])
            t[7:9, :, :3] = hx(p['holz'][0]); t[:, 7:9, :3] = hx(p['holz'][0])
            return t
        if mat.startswith('wolle'):
            c = p['wolle'][mat.split(':')[1]]; t = self.leer(c)
            for y in range(T):
                for x in range(T):
                    f = .92 if (x + y) % 4 == 0 or (x - y) % 4 == 0 else 1
                    t[y, x, :3] *= f * r.uniform(.96, 1.04)
            return np.clip(t, 0, 255)
        if mat == 'gold':
            t = self.rauschen(self.leer('#000000'), r, p['gold'], [3, 3, 1])
            t[0, :, :3] = hx('#fff6b8'); t[:, 0, :3] = hx('#fff6b8')
            return t
        if mat == 'box':  # Lautsprecher: dunkles Gehäuse, Membran auf den Seiten
            t = self.rauschen(self.leer('#000000'), r, ['#2a2b33', '#30313a', '#26272e'])
            if fl == 'seite':
                for y in range(T):
                    for x in range(T):
                        d = ((x - 7.5) ** 2 + (y - 7.5) ** 2) ** .5
                        if d < 2: t[y, x, :3] = hx('#9aa0b0')
                        elif d < 5.2: t[y, x, :3] = hx('#4a4c58') if int(d) % 2 else hx('#5c5f6e')
                        elif d < 6.4: t[y, x, :3] = hx('#15161b')
            return t
        if mat == 'lampe':
            t = self.rauschen(self.leer('#000000'), r, p['lampe'], [3, 2, 1])
            t[0, :, :3] = t[:, 0, :3] = t[-1, :, :3] = t[:, -1, :3] = hx(p['lampe'][2])
            return t
        if mat == 'geist':  # Bauplan: hellblau durchscheinend, weiße Linien an den Blockgrenzen
            t = self.leer(p.get('geist', '#cfe8ff'), 75)
            w = np.append(hx(p.get('geistlinie', '#ffffff')), 200)
            t[0, :, :] = w; t[:, 0, :] = w
            return t
        if mat == 'wasser':
            t = self.rauschen(self.leer('#000000'), r, p['wasser'], [4, 3, 1])
            for _ in range(4):
                y, x = r.randrange(T), r.randrange(T - 3)
                t[y, x:x + 3, :3] = hx(p['wasser'][2]) * 1.15
            for _ in range(2): t[r.randrange(T), r.randrange(T), :3] = hx('#e8f6ff')
            return np.clip(t, 0, 255)
            for i in range(3): y = r.randrange(T); t[y, r.randrange(T - 4):, :3] = hx('#bfe6ff') if False else t[y, :, :3]
            return t
        if mat == 'geruest':  # Bauholz-Gerüst: Rahmen, innen offen, eine Strebe
            t = np.zeros((T, T, 4), np.float32); c = np.append(hx(p['holz'][1]), 255); d = np.append(hx(p['holz'][0]) * .7, 255)
            t[0:2, :] = c; t[-2:, :] = c; t[:, 0:2] = c; t[:, -2:] = c
            for i in range(T): t[i, max(0, min(T - 1, i)), :] = d
            return t
        if mat == 'laubhell':
            t = self.rauschen(self.leer('#000000'), r, p['laubhell'], [3, 4, 3, 1])
            for _ in range(22): t[r.randrange(T), r.randrange(T), :3] = hx(p['laubhell'][3]) * .75
            return t
        if mat == 'nadel':  # Fichtennadeln: dunkel, kleine helle Spitzen
            t = self.rauschen(self.leer('#000000'), r, p['nadel'], [3, 4, 2])
            for _ in range(14): t[r.randrange(T), r.randrange(T), :3] = hx(p['nadel'][0]) * 1.25
            return np.clip(t, 0, 255)
        if mat == 'birke':  # Birkenstamm: weiß mit schwarzen Querstrichen; oben Jahresringe
            if fl == 'oben': return self.bauen('stamm', 'oben')
            t = self.rauschen(self.leer('#000000'), r, ['#e8e4d8', '#dcd7c8', '#f2efe6'], [3, 2, 2])
            for _ in range(5):
                y, x = r.randrange(T), r.randrange(T - 4)
                t[y, x:x + r.randint(2, 4), :3] = hx('#2e2a26')
            return t
        if mat == 'fichtenstamm':
            if fl == 'oben': return self.bauen('stamm', 'oben')
            t = self.leer('#000000')
            for x in range(T):
                c = hx(r.choice(['#4a3322', '#3e2a1b', '#553b27']))
                for y in range(T): t[y, x, :3] = c * r.uniform(.9, 1.05)
            return t
        if mat.startswith('erz'):  # Stein mit bunten Erz-Brocken (eigene Farben, kein Original-Muster)
            t = self.rauschen(self.leer('#000000'), r, p['stein'], [3, 3, 2, 2])
            f = hx(mat.split(':')[1])
            for _ in range(5):
                x, y = r.randrange(1, T - 2), r.randrange(1, T - 2)
                t[y:y + 2, x:x + 2, :3] = f; t[y, x, :3] = np.minimum(f * 1.35, 255); t[y + 1, x + 1, :3] = f * .7
            return t
        if mat == 'stein':
            return self.rauschen(self.leer('#000000'), r, p['stein'], [3, 3, 2, 2])
        if mat == 'dunkel':  # Höhle innen
            return self.rauschen(self.leer('#000000'), r, ['#1b1714', '#211c18', '#16120f'])
        if mat == 'acker':  # Ackerboden: dunkle Erde mit Furchen (oben), Seite wie Erde
            if fl != 'oben': return self.bauen('erde', 'seite')
            t = self.rauschen(self.leer('#000000'), r, ['#5a3a22', '#4e321d', '#634029'])
            for y in range(0, T, 4): t[y, :, :3] *= .7
            return t
        if mat == 'kuerbis':  # orange mit senkrechten Rillen, oben Stiel
            t = self.leer('#e8892a')
            for x in range(T):
                f = .78 if x % 4 == 0 else (1.08 if x % 4 == 2 else 1)
                for y in range(T): t[y, x, :3] *= f * r.uniform(.95, 1.04)
            if fl == 'oben': t[6:10, 6:10, :3] = hx('#5c7a2a'); t[7:9, 7:9, :3] = hx('#3e5a1a')
            return np.clip(t, 0, 255)
        if mat == 'melone':  # grün mit hellen Streifen
            t = self.leer('#3f8f2e')
            for x in range(T):
                for y in range(T):
                    if (x + (y // 5)) % 5 == 0: t[y, x, :3] = hx('#8fc95a')
                    t[y, x, :3] *= r.uniform(.94, 1.05)
            return np.clip(t, 0, 255)
        if mat == 'regal':  # Bücherregal: Bretter oben/unten/Mitte, bunte Buchrücken
            if fl == 'oben': return self.bauen('bretter', 'oben')
            t = self.bauen('bretter', 'seite').copy()
            farben = ['#b8453a', '#3a6fd8', '#4fae3c', '#e0b23a', '#8e4fc9', '#e8e2d0', '#d46a2e']
            for reihe in (1, 9):
                x = 1
                while x < T - 1:
                    w = r.choice([1, 2, 2]); h = r.choice([5, 6, 6])
                    c = hx(r.choice(farben))
                    for xx in range(x, min(x + w, T - 1)):
                        for yy in range(reihe + 6 - h, reihe + 6): t[yy, xx, :3] = c * (1.15 if xx == x else 1)
                    x += w
            return np.clip(t, 0, 255)
        if mat == 'werkbank':  # eigene Werkbank: Holzplatte mit Raster, Seiten mit Säge/Hammer als Pixel
            t = self.bauen('bretter', 'seite').copy()
            if fl == 'oben':
                t = self.bauen('bretterhell', 'oben').copy()
                for i in (5, 10): t[i, :, :3] *= .7; t[:, i, :3] *= .7
                t[0, :, :3] = t[-1, :, :3] = t[:, 0, :3] = t[:, -1, :3] = hx('#5a3a20')
                return np.clip(t, 0, 255)
            t[0:2, :, :3] = hx('#5a3a20')
            for i in range(3, 10): t[i, 3, :3] = hx('#9aa0aa'); t[i, 4, :3] = hx('#c8ccd4') if i % 2 else hx('#9aa0aa')  # Säge
            t[10:13, 3:5, :3] = hx('#6b4a2a')
            t[4:6, 9:14, :3] = hx('#7a7f88'); t[6:13, 11, :3] = hx('#6b4a2a')  # Hammer
            return np.clip(t, 0, 255)
        if mat == 'heu':  # Strohballen/Bienenkorb: gelbe Halme, oben/unten Band
            t = self.rauschen(self.leer('#000000'), r, ['#d9b94a', '#c9a83c', '#e6c95e'], [3, 3, 2])
            for y in (4, 11): t[y, :, :3] = hx('#8a6a2a')
            return t
        raise ValueError(mat)


def projektion(art):
    # Pixel pro Texel für die Achsen x, y, z
    if art == 'iso':
        return np.array([1., .5]), np.array([0., -1.]), np.array([1., -.5])
    if art == 'front':  # 2,5D: Vorderseite fast frontal, Dach als kurzer Streifen nach oben rechts
        return np.array([1., 0.]), np.array([0., -1.]), np.array([.375, -.5])
    raise ValueError(art)


LICHT = {'oben': 1.0, 'vorn': .82, 'rechts': .64}


def rendern(modell, tex, cs=8, art='iso', geist=None, nacht=None, leuchtend=(), kontur=None, glanz=False, grenzen=None):
    """Malt das Modell (Maler-Algorithmus von hinten nach vorn). Rückgabe: PIL RGBA in Texel-Auflösung.
    geist = Menge von Zellen, die nur als halbdurchsichtiger Bau-Umriss erscheinen (Baustelle).
    nacht = (r, g, b)-Faktor für Abendlicht; Materialien in `leuchtend` bleiben hell."""
    ex, ey, ez = projektion(art); geist = geist or set()
    durchsichtig = {'glas', 'geruest', 'laub'}
    pts = []
    for (x, y, z) in (grenzen or modell):  # grenzen = Zellen für gleiche Bildgröße/-lage (z. B. beide Bilder eines Sprites)
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1): pts.append(((x + dx) * ex + (y + dy) * ey + (z + dz) * ez) * cs)
    pts = np.array(pts); lo = np.floor(pts.min(0)) - 2; hi = np.ceil(pts.max(0)) + 2
    W, H = int(hi[0] - lo[0]), int(hi[1] - lo[1])
    bild = np.zeros((H, W, 4), np.float32)
    fest = np.zeros((H, W), np.float32)  # Deckkraft nur aus festen Blöcken (ohne Bauplan) – für die Kontur
    P = lambda x, y, z: (x * ex + y * ey + z * ez) * cs - lo
    reihenfolge = sorted(modell, key=lambda v: (v[0] - v[2] + v[1], v[1], v[0]))
    gy, gx = np.mgrid[0:H, 0:W]; gx = gx + .5; gy = gy + .5

    def flaeche(Q, a, b, texel, faktor, alpha=1.0, geist_rand=False, hell=False):
        xs = [Q[0], Q[0] + a[0], Q[0] + b[0], Q[0] + a[0] + b[0]]; ys = [Q[1], Q[1] + a[1], Q[1] + b[1], Q[1] + a[1] + b[1]]
        x0, x1 = max(int(np.floor(min(xs))), 0), min(int(np.ceil(max(xs))), W); y0, y1 = max(int(np.floor(min(ys))), 0), min(int(np.ceil(max(ys))), H)
        if x0 >= x1 or y0 >= y1: return
        M = np.array([[a[0], b[0]], [a[1], b[1]]]); inv = np.linalg.inv(M)
        px = gx[y0:y1, x0:x1] - Q[0]; py = gy[y0:y1, x0:x1] - Q[1]
        s = inv[0, 0] * px + inv[0, 1] * py; t = inv[1, 0] * px + inv[1, 1] * py
        e = 1e-6; m = (s >= -e) & (s < 1 - e) & (t >= -e) & (t < 1 - e)
        if not m.any(): return
        su = np.clip((s * cs).astype(int), 0, cs - 1); tv = np.clip((t * cs).astype(int), 0, cs - 1)
        farbe = texel(su, tv).copy()
        if geist_rand:
            farbe[..., :3] *= .9 + .1 * faktor
        else:
            f = faktor
            if nacht is not None and not hell: farbe[..., :3] *= np.array(nacht) * f
            elif not hell: farbe[..., :3] *= f
            if glanz and not hell:  # obere/linke Kante einer Fläche minimal heller, untere dunkler (knackige Blockkanten)
                farbe[..., :3] *= np.where((tv == cs - 1)[..., None], .9, 1.0)
        a_ = farbe[..., 3:4] / 255 * alpha
        ziel = bild[y0:y1, x0:x1]; mm = m[..., None]
        neu_rgb = farbe[..., :3] * a_ + ziel[..., :3] * (1 - a_)
        neu_a = a_[..., 0] * 255 + ziel[..., 3] * (1 - a_[..., 0])
        ziel[..., :3] = np.where(mm, neu_rgb, ziel[..., :3]); ziel[..., 3] = np.where(m, neu_a, ziel[..., 3])
        if not geist_rand:
            f_ = fest[y0:y1, x0:x1]; f_[...] = np.where(m, np.maximum(f_, a_[..., 0] * 255), f_)

    def leer(n, mat):
        o = modell.get(n)
        if o is None: return True
        if n in geist and mat not in geist: return True
        return o in durchsichtig and o != mat

    for v in reihenfolge:
        x, y, z = v; mat = modell[v]; ist_geist = v in geist; hell = mat in leuchtend
        for name, nb, Q, a, b, uw, vw in (
            ('oben', (x, y + 1, z), P(x, y + 1, z + 1), ex * cs, -ez * cs, lambda s: x * cs + s, lambda t: -(z + 1) * cs + t),
            ('vorn', (x, y, z - 1), P(x, y + 1, z), ex * cs, -ey * cs, lambda s: x * cs + s, lambda t: -(y + 1) * cs + t),
            ('rechts', (x + 1, y, z), P(x + 1, y + 1, z), ez * cs, -ey * cs, lambda s: z * cs + s, lambda t: -(y + 1) * cs + t)):
            if not leer(nb, mat) and not ist_geist: continue
            if ist_geist and nb in geist: continue
            tx = tex.get(mat, 'oben' if name == 'oben' else 'seite') if not ist_geist else tex.get('geist', 'x')
            texel = (lambda tx_, uw_, vw_: lambda su, tv: tx_[np.mod(vw_(tv), T), np.mod(uw_(su), T)])(tx, uw, vw)
            flaeche(Q, a, b, texel, LICHT[name], geist_rand=ist_geist, hell=hell)
    im = Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8), 'RGBA')
    im.info['fest'] = Image.fromarray(np.clip(fest, 0, 255).astype(np.uint8), 'L')
    if kontur: im = umranden(im, kontur)
    im.info['anker'] = (lambda x, y, z: tuple(P(x, y, z)))  # Weltpunkt → Pixel (für Zusammensetzen)
    return im


def umranden(im, farbe='#1d1a17', dicke=1):
    a = im.info.get('fest', im.getchannel('A')).point(lambda v: 255 if v > 200 else 0)
    gross = a.filter(ImageFilter.MaxFilter(2 * dicke + 1))
    rand = Image.new('RGBA', im.size, farbe); rand.putalpha(gross)
    rand.alpha_composite(im); return rand


def leuchten(im, farbe='#ffb347', radius=6, staerke=.9, maske=None):
    """Weicher Lichtschein um helle Stellen (Abend-Entwurf)."""
    src = maske if maske is not None else im
    a = np.asarray(src.convert('RGBA')).astype(np.float32)
    hell = (a[..., :3].max(-1) > 225) & (a[..., 3] > 0)
    m = Image.fromarray((hell * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))
    m = m.point(lambda v: int(min(255, v * staerke * 2.2)))
    schein = Image.new('RGBA', im.size, farbe); schein.putalpha(m)
    out = Image.new('RGBA', im.size); out.alpha_composite(schein); out.alpha_composite(im); return out


def gross(im, f):
    return im.resize((im.width * f, im.height * f), Image.NEAREST)


def kachel(tex, mat, n=16, fl='oben', hell=1.0, fugen=None):
    """Draufsicht-Kachel aus n×n Blöcken (nahtlos)."""
    t = tex.get(mat, fl)[..., :3] * hell
    reihen = []
    for by in range(n):
        reihe = []
        for bx in range(n):
            reihe.append(t)
        reihen.append(np.concatenate(reihe, 1))
    k = np.concatenate(reihen, 0)
    if fugen is not None:
        k[::T, :, :] *= fugen; k[:, ::T, :] *= fugen
    return Image.fromarray(np.clip(k, 0, 255).astype(np.uint8), 'RGB')
