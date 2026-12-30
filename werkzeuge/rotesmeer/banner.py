# Malt das Event-Banner „Durchs Rote Meer“ (1440×720): sternklarer Nachthimmel hinter der 3D-Szene aus bilder.py (banner-szene.png:
# geteiltes Meer mit Wasserwänden voller Fische, Weg in der Mitte, Leute ziehen durch, vorn Mose mit erhobenem Stab von hinten,
# hinten die Feuersäule). Dazu warmer Schein ums Feuer und eine leichte Vignette. export.py macht daraus Banner + Knopf (Mitte = Mose).
# Aufruf: python banner.py <rohordner>
import random
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R, B, H = sys.argv[1], 1440, 720
yy, xx = np.mgrid[0:H, 0:B].astype(float)

# Himmel: oben tiefes Nachtblau, zum Horizont Violett
k = np.clip(yy / 420, 0, 1)[..., None]
himmel = np.array((16, 22, 70)) * (1 - k) + np.array((92, 70, 160)) * k
c = Image.fromarray(himmel.astype('uint8')).convert('RGBA')
z = ImageDraw.Draw(c)
q = random.Random(11)
for i in range(420):  # Sterne, oben dichter
    x, y = q.uniform(0, B), q.uniform(0, H) ** 1.25 / H ** .25
    r = q.choice((1, 1, 1, 1.5, 1.5, 2, 2.6))
    f = q.choice(((255, 255, 255), (255, 240, 200), (210, 230, 255)))
    z.ellipse((x - r, y - r, x + r, y + r), fill=f + (255,))
    if r > 2.5:  # ein paar funkeln mit Kreuz
        for dx, dy in ((9, 0), (0, 9)):
            z.line((x - dx, y - dy, x + dx, y + dy), fill=f + (220,), width=2)
c = c.filter(ImageFilter.GaussianBlur(.6))

# 3D-Szene drüber (Entwürfe mit SKALA kleiner gerendert: hochziehen)
s = Image.open(f'{R}/banner-szene.png').convert('RGBA')
if s.size != (B, H):
    s = s.resize((B, H), Image.LANCZOS)
c = Image.alpha_composite(c, s)

# Feuerschein: Lage = hellster warmer Bereich der Szene oben in der Mitte
a = np.asarray(s).astype(float)
warm = (a[..., 0] - a[..., 2]) * (a[..., 3] / 255) * ((xx > 400) & (xx < 1040) & (yy < 520))
weich = np.asarray(Image.fromarray(np.clip(warm, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(24)))
fy, fx = np.unravel_index(np.argmax(weich), warm.shape)
print('Feuersäule bei', fx, fy)
d = np.hypot((xx - fx) / 1.0, (yy - fy) / 1.25)
g = Image.new('RGBA', (B, H), (255, 168, 72, 0))
g.putalpha(Image.fromarray((np.clip(1 - d / 420, 0, 1) ** 2 * 95).astype('uint8')))
c = Image.alpha_composite(c, g)

# leichte Vignette, damit die hellen Wände am Rand nicht ziehen
v = np.clip((np.hypot((xx - B / 2) / (B * .62), (yy - H * .55) / (H * .78)) - .55) / .5, 0, 1) ** 1.6 * 110
dunkel = Image.new('RGBA', (B, H), (14, 10, 40, 0))
dunkel.putalpha(Image.fromarray(v.astype('uint8')))
c = Image.alpha_composite(c, dunkel)
c.convert('RGB').save(f'{R}/banner.png')
