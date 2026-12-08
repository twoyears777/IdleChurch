# Werkzeug (ab 0.65.1, Eisdisco, Lukas: „mehr Schlittschuharena“, Zeichnung Claude statt Canva): Eisflächen-Kachel mit
# Kufenspuren und Glitzer (wiese.webp) und Gummimatten-Weg (weg.webp), nahtlos 768 × 768. Bande am Weg: CSS (elemente-10-event.css).
# Aufruf: python3 werkzeuge/eisdisco.py → assets/events/eisdisco/welt/wiese.webp, weg.webp
import math, random, sys
from PIL import Image, ImageDraw
N = 768; S = 3  # 3× zeichnen, dann verkleinern (glatte Kanten)
ziel = sys.argv[1] if len(sys.argv) > 1 else "assets/events/eisdisco/welt"
def kachel(grund, malen):
    im = Image.new('RGB', (N*S, N*S), grund); d = ImageDraw.Draw(im)
    for dx in (-N*S, 0, N*S):          # nahtlos: alles dreifach versetzt zeichnen
        for dy in (-N*S, 0, N*S):
            malen(d, dx, dy)
    return im.resize((N, N), Image.LANCZOS)
random.seed(4)
BOGEN = [(random.uniform(0, N), random.uniform(0, N), random.uniform(90, 260), random.uniform(0, 360), random.uniform(40, 110), random.choice([7, 9])) for _ in range(7)]
FUNKEN = [(random.uniform(0, N), random.uniform(0, N), random.uniform(12, 20)) for _ in range(5)]
FLECKEN = [(random.uniform(0, N), random.uniform(0, N), random.uniform(60, 140), random.uniform(25, 55)) for _ in range(5)]
def eis(d, dx, dy):
    for x, y, rx, ry in FLECKEN:  # leicht hellere Spiegelflächen
        d.ellipse([(x-rx)*S+dx, (y-ry)*S+dy, (x+rx)*S+dx, (y+ry)*S+dy], fill=(214, 239, 251))
    for x, y, r, a0, sp, w in BOGEN:  # Kufenspuren: weiße Bögen
        d.arc([(x-r)*S+dx, (y-r*.55)*S+dy, (x+r)*S+dx, (y+r*.55)*S+dy], a0, a0+sp, fill=(255, 255, 255), width=w*S)
    for x, y, r in FUNKEN:  # kleine Glitzer-Sterne
        cx, cy = x*S+dx, y*S+dy; R = r*S
        d.polygon([(cx, cy-R), (cx+R*.25, cy-R*.25), (cx+R, cy), (cx+R*.25, cy+R*.25), (cx, cy+R), (cx-R*.25, cy+R*.25), (cx-R, cy), (cx-R*.25, cy-R*.25)], fill=(255, 255, 255))
kachel((190, 226, 245), eis).save(f'{ziel}/wiese.webp', 'WEBP', quality=85)
random.seed(9)
NOPPEN = [(x*48+24 + (24 if (y % 2) else 0), y*48+24) for x in range(16) for y in range(16)]
def matte(d, dx, dy):
    for x, y in NOPPEN:
        d.ellipse([(x-7)*S+dx, (y-7)*S+dy, (x+7)*S+dx, (y+7)*S+dy], fill=(56, 66, 104))
        d.ellipse([(x-7)*S+dx, (y-9)*S+dy, (x+5)*S+dx, (y+3)*S+dy], fill=(84, 96, 140))
kachel((66, 77, 118), matte).save(f'{ziel}/weg.webp', 'WEBP', quality=85)
print('ok')
