# Rendert die Bilder eines Ministries. Aufruf: python3 bauen.py <garten|stream|flieger> <gebaeude|gebaeude-10|hintergrund|flug> <Zielordner> [Faktor, 1 = Zielgröße] [Proben]
import os
import sys
import importlib
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zeichnen as Z

name, was, ziel = sys.argv[1:4]
f, proben = float(sys.argv[4]) if len(sys.argv) > 4 else 2, int(sys.argv[5]) if len(sys.argv) > 5 else 64
M = importlib.import_module(name)
os.makedirs(ziel, exist_ok=True)


def kasten_von(al, schwelle=.02):
    ys, xs = np.where(al > schwelle)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


if was == 'hintergrund':
    M.hintergrund()
    b, h = int(720 * f), int(576 * f)
    Z.motiv(f'{ziel}/{was}.png', b, h, proben, dick=1.3 * f, fein=.7 * f, rand=0, feinstark=.45, grobstark=.62)
elif was == 'flug':   # nur flieger: der Flieger in der Luft, eng beschnitten
    M.flug()
    Z.tageslicht()
    Z.kamera((0, 0, .9), 4.6, 0, 19)
    b = h = int(400 * f)
    al = Z.motiv(f'{ziel}/{was}.png', b, h, proben, dick=1.7 * f, fein=.7 * f, rand=3.4 * f)[..., 3]
    x0, y0, x1, y1 = kasten_von(al)
    Image.open(f'{ziel}/{was}.png').crop((x0, y0, x1, y1)).save(f'{ziel}/{was}.png')
else:
    stufe = 10 if was.endswith('10') else 1
    M.gebaeude(stufe)
    Z.tageslicht()
    ziel_, breite = getattr(M, 'BLICK', {}).get(stufe, ((0, -.4, 1.5), 6.6))
    Z.kamera(ziel_, breite, *getattr(M, 'WINKEL', (28, 15)))
    # großzügig rendern, dann auf 540 × 520 einpassen (unten bündig, seitlich etwas Rand)
    b = h = int(620 * f)
    tag = Z.motiv(f'{ziel}/{was}.png', b, h, proben, dick=2.0 * f, fein=.85 * f, rand=4.2 * f)
    nacht = Z.nachtbild(f'{ziel}/{was}-n.png', b, h, 24)
    x0, y0, x1, y1 = kasten_von(tag[..., 3])
    s = min((540 - 2 * 8) * f / (x1 - x0), (520 - 6) * f / (y1 - y0))
    for a, n in ((tag, was), (nacht, was.replace('gebaeude', 'nacht'))):
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).crop((x0, y0, x1, y1))
        im = im.convert('RGBa').resize((round((x1 - x0) * s), round((y1 - y0) * s)), Image.LANCZOS).convert('RGBA')
        L = Image.new('RGBA', (int(540 * f), int(520 * f)))
        L.paste(im, ((L.width - im.width) // 2, L.height - im.height))
        L.save(f'{ziel}/{n}.png')
    os.remove(f'{ziel}/{was}-n.png')
    print(was, 'Ausschnitt', x0, y0, x1, y1, 'Maßstab', round(s, 3))
