# Werkzeug (ab 0.24.0, Weihnachts-Event): Schnee-Wiese und Schneeweg aus den normalen Bildern färben (spart Canva-Guthaben).
# Aufruf: python3 werkzeuge/schnee.py  → assets/events/weihnachten/welt/wiese.webp und weg.webp
from PIL import Image
import numpy as np

def schnee(quelle, ziel, basis, schatten, kontrast):
    im = np.asarray(Image.open(quelle).convert('RGB')).astype(np.float32) / 255
    g = im.mean(axis=2)
    g = np.clip((g - g.mean()) * kontrast + 0.6, 0, 1)[..., None]
    out = np.array(schatten) * (1 - g) + np.array(basis) * g
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(ziel, 'WEBP', quality=82)

schnee('assets/welt/wiese.webp', 'assets/events/weihnachten/welt/wiese.webp', [0.97, 0.985, 1.0], [0.74, 0.83, 0.94], 1.8)
schnee('assets/welt/weg.webp', 'assets/events/weihnachten/welt/weg.webp', [0.86, 0.88, 0.92], [0.66, 0.70, 0.78], 1.6)
