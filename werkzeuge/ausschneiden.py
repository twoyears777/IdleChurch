# Werkzeug (ab 0.24.0): Canva-Export (Motive auf Weiß) freistellen, Motive trennen und auf Zielmaße bringen.
# Weiß vom Rand her entfernen (Flutfüllung), Motive per scipy.ndimage.label trennen, Maske 2 px schrumpfen.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

def motive(pfad, anzahl, weiss=235, verbinden=25):
    im = Image.open(pfad).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    hell = (a.min(axis=2) >= weiss)
    lbl, _ = ndimage.label(hell)
    rand = set(np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0}
    hg = np.isin(lbl, list(rand))
    vg = ~hg
    vg = ndimage.binary_opening(vg, iterations=1)
    vg = ndimage.binary_fill_holes(vg) & vg | (vg & ~hg)
    gruppen, n = ndimage.label(ndimage.binary_dilation(vg, iterations=verbinden))
    groessen = ndimage.sum(vg, gruppen, range(1, n + 1))
    beste = sorted(np.argsort(groessen)[::-1][:anzahl] + 1, key=lambda g: (round(ndimage.center_of_mass(gruppen == g)[0] / (a.shape[0] / 2)), ndimage.center_of_mass(gruppen == g)[1]))
    alpha = ndimage.binary_erosion(vg, iterations=2)
    rgba = np.dstack([np.asarray(im), (alpha * 255).astype(np.uint8)])
    teile = []
    for g in beste:
        m = (gruppen == g) & alpha
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        stueck = rgba[y0:y1, x0:x1].copy()
        stueck[..., 3] = np.where(m[y0:y1, x0:x1], stueck[..., 3], 0)
        teile.append(Image.fromarray(stueck, 'RGBA'))
    return teile

def setzen(teil, breite, hoehe, ziel, rand_oben=0, rand_seite=0.0, unten=True, mitte=False):
    # passt das Motiv in (breite × hoehe) ein: Höhe bis rand_oben, seitlich rand_seite (Anteil), unten bündig oder mittig
    max_b = breite * (1 - 2 * rand_seite)
    max_h = hoehe - rand_oben
    f = min(max_b / teil.width, max_h / teil.height)
    t = teil.resize((max(1, round(teil.width * f)), max(1, round(teil.height * f))), Image.LANCZOS)
    bild = Image.new('RGBA', (breite, hoehe), (0, 0, 0, 0))
    x = (breite - t.width) // 2
    y = (hoehe - t.height) // 2 if mitte else hoehe - t.height
    bild.alpha_composite(t, (x, y))
    bild.save(ziel, 'WEBP', quality=90)
    return ziel
