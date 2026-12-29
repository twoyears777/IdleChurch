# Werkzeug (ab 0.96.0, Wunsch Lukas: „Lichter nachts“): leuchtende Fenster je Gebäude für die Nacht der normalen Welt.
# Erkennt im Gebäudebild die Fenster – blaues Glas (Grund-Look) und kleine hell-gelbe Flecken (beleuchtete Fenster und
# Lämpchen im Lv.-10-Look) – und malt sie warm-gelb. Große gelbe Flächen (Wände, Dächer) fallen weg.
# Gleiche Größe wie das Gebäudebild, transparent; im Spiel liegt es nachts über der Dunkelheit (design/elemente-17g-tageszeit.css).
# Aufruf: python3 werkzeuge/nachtlichter.py → assets/ministries/<id>/nacht.webp, nacht-10.webp
# Optional: python3 werkzeuge/nachtlichter.py vorschau.png → Übersicht aller Gebäude bei Nacht (nur zum Prüfen)
# Nur ein Ministry: python3 werkzeuge/nachtlichter.py vorschau.png juengerschule
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

ORDNER = 'assets/ministries'
WARM = np.array([255, 178, 60], dtype=np.float32)    # Fensterlicht (Rand)
HELL = np.array([255, 236, 160], dtype=np.float32)   # Kern (Mitte jedes Fensters)
MAX_FLECK = 0.012   # gelbe Flecken größer als 1,2 % der Gebäudefläche = Wand/Dach, kein Fenster
MIN_FLECK = 6       # Pixel – kleinere Krümel weglassen
# Stellen, die blau sind, aber nicht leuchten sollen (x0, y0, x1, y1 in Bildpixeln)
AUSNAHMEN = {
    'krabbelgruppe/gebaeude': [(190, 300, 275, 460)],  # blaue Holztür
    'krabbelgruppe/gebaeude-10': [(190, 300, 275, 460)],
}
# Helle Steine und Papier in der Farbe von Lampenlicht: gelbe Flecken nur an diesen Stellen (x0, y0, x1, y1), Glas überall
GELB_NUR = {
    'juengerschule/gebaeude': [(304, 130, 342, 176), (272, 408, 292, 432)],  # Glocke, Türknauf
}


def hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rr = m & (mx == r)
    gg = m & (mx == g) & ~rr
    bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / d[rr]) % 6
    h[gg] = (b - r)[gg] / d[gg] + 2
    h[bb] = (r - g)[bb] / d[bb] + 4
    return h * 60, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx


def fenster(pfad, name=''):
    im = Image.open(pfad).convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255
    rgb, alpha = a[..., :3], a[..., 3]
    h, s, v = hsv(rgb)
    sichtbar = alpha > 0.5
    flaeche = sichtbar.sum()
    glas = sichtbar & (h >= 188) & (h <= 228) & (s > 0.38) & (v > 0.42)
    gelb = sichtbar & (h >= 36) & (h <= 60) & (s > 0.22) & (s < 0.9) & (v > 0.9)
    # helle Flächen (Wände, Zeltstoff) als Ganzes betrachten: ist die Fläche groß, fliegt sie ganz raus
    hell = sichtbar & (h >= 25) & (h <= 70) & (v > 0.72) & (s > 0.06)
    lab, n = ndimage.label(hell)
    gross = np.zeros(n + 1, dtype=bool)
    if n:
        gross[1:] = ndimage.sum(hell, lab, range(1, n + 1)) > MAX_FLECK * flaeche
    gelb &= ~gross[lab]
    if name in GELB_NUR:
        erlaubt = np.zeros_like(gelb)
        for x0, y0, x1, y1 in GELB_NUR[name]:
            erlaubt[y0:y1, x0:x1] = True
        gelb &= erlaubt
    maske = np.zeros_like(sichtbar)
    for teil in (glas, gelb):
        lab, n = ndimage.label(teil)
        if not n:
            continue
        ok = ndimage.sum(teil, lab, range(1, n + 1)) >= MIN_FLECK
        maske |= ok[lab - 1] & (lab > 0)
    for x0, y0, x1, y1 in AUSNAHMEN.get(name, []):
        maske[y0:y1, x0:x1] = False
    # Licht: innen hell (Kern), zum Fensterrahmen hin kräftig orange, weicher Rand
    weich = ndimage.gaussian_filter(maske.astype(np.float32), 0.8)
    tiefe = ndimage.distance_transform_edt(maske)
    kern = np.clip(tiefe / 5.0, 0, 1)[..., None]
    farbe = WARM * (1 - kern) + HELL * kern
    out = np.zeros((*maske.shape, 4), dtype=np.uint8)
    out[..., :3] = farbe.astype(np.uint8)
    out[..., 3] = (np.clip(weich, 0, 1) * alpha * 255).astype(np.uint8)
    return im, Image.fromarray(out, 'RGBA')


def main():
    paare = []
    for mid in sys.argv[2:3] or sorted(os.listdir(ORDNER)):
        for quelle, ziel in (('gebaeude', 'nacht'), ('gebaeude-10', 'nacht-10')):
            p = f'{ORDNER}/{mid}/{quelle}.webp'
            if not os.path.exists(p):
                continue
            im, licht = fenster(p, f'{mid}/{quelle}')
            licht.save(f'{ORDNER}/{mid}/{ziel}.webp', 'WEBP', quality=90, method=6)
            paare.append((im, licht))
    if len(sys.argv) > 1:
        w = 220
        bogen = Image.new('RGBA', (w * 7, w * ((len(paare) + 6) // 7)), (20, 26, 60, 255))
        for k, (im, licht) in enumerate(paare):
            dunkel = Image.new('RGBA', im.size, (16, 24, 78, 0))
            nacht = im.copy()
            schicht = Image.new('RGBA', im.size, (16, 24, 78, 120))
            nacht = Image.alpha_composite(nacht, Image.composite(schicht, dunkel, im.split()[3]))
            nacht = Image.alpha_composite(nacht, licht)
            nacht.thumbnail((w, w))
            bogen.alpha_composite(nacht, ((k % 7) * w, (k // 7) * w))
        bogen.save(sys.argv[1])
    print(len(paare), 'Bilder')


if __name__ == '__main__':
    main()
