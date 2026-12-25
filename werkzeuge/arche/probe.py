# Rendert Probebilder. Aufruf: python probe.py <zielordner> [proben] [name …]   (namen: kapelle elefanten stimmung)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arche_modelle import *  # noqa
from arche_modelle import K, _wolle, _weich, _netz  # noqa

ziel, proben, nur = sys.argv[1], int(sys.argv[2]), sys.argv[3:]


def tag():
    """Morgensonne nach dem Regen: warm von links vorne, kühler Himmel von rechts."""
    welt('#bcd8ff', .62)
    licht('AREA', (-6, -8, 9), (0, 0, 1.2), 1250, '#ffe6bd', 3)
    licht('AREA', (7, -6, 4), (0, 0, 1.2), 330, '#cfe2ff', 5)
    licht('AREA', (2, 7, 7), (0, 0, 1.8), 600, '#ffd79a', 3)


def start(b, h):
    leeren()
    K._mat.clear()
    einstellen(b, h, proben)


def kapelle():
    start(1080, 1040)
    tag()
    kamera((0, -19, 7.2), (0, 0, 1.94), 128)
    arche_kapelle().setzen(0, 0, 0, 14)
    rendern(os.path.join(ziel, 'kapelle.png'))


def elefanten():
    start(1080, 720)
    tag()
    kamera((0, -15, 4.2), (0, 0, .88), 122)
    elefant('e1').setzen(-1.0, .1, 0, 34)
    elefant('e2', True).setzen(1.05, 0, 0, -36, .86)
    rendern(os.path.join(ziel, 'elefanten.png'))


def stimmung():
    """Alles zusammen: Bergwiese nach der Flut mit Regenbogen (Himmel kommt per PIL dahinter)."""
    start(1080, 1350)
    tag()
    kamera((0, -21, 6.6), (0, 0, 2.05), 92)
    w = Gruppe('wiese')
    def boden(u, v):
        x, y = -14 + 28 * u, -9 + 23 * v
        return Vector((x, y, -.125 + (.45 + .22 * math.sin(x * .5 + 1)) * _weich(3, 11, y)))
    w.dazu(flaeche(boden, 90, 70, .05), mat('#7cc957', .95), 0)
    for x, y, bx, h, fa in ((-6.5, 20, 6, 1.5, '#a5dc8c'), (6, 22, 7, 1.9, '#b4e3a0'), (-1.5, 30, 8, 2.3, '#c9ecd0'), (9, 34, 8, 3.0, '#d6eef0'), (-11, 34, 8, 3.2, '#d6eef0')):
        w.dazu(kugel((x, y, -.4), (bx, 3, h), 64), mat(fa, 1), 0)
    for x, y, z, s, saat in ((-3.9, 24, 3.6, .8, 1), (4.3, 26, 4.3, 1.0, 2)):
        teile = [kugel((x + a * s, y, z + b * s), (c * s, .5 * s, c * s * .85), 32) for a, b, c in ((-1.0, -.05, .48), (-.35, .2, .66), (.4, .1, .58), (1.0, -.1, .42))]
        w.dazu(verschmelzen(teile, .06, 12), mat('#ffffff', 1, leucht=.6), 0)
    for x, y, a, b in ((-2.75, -1.6, .8, .30), (2.6, -4.7, .75, .30)):
        w.dazu(kugel((x, y, -.125), (a * 1.10, b * 1.16, .035)), mat('#5da843', .95), 0)
        w.dazu(kugel((x, y, -.115), (a, b, .035)), mat('#8fd0f5', .06), 0)
    q = random.Random(12)
    for i in range(46):
        x, y = q.uniform(-4.2, 4.2), q.uniform(-5.2, 5)
        if abs(x) < 2.9 and -2.9 < y < 2 or abs(x + 1.6) < 1.1 and -4.6 < y < -2.6 or abs(x - 1.3) < 1.0 and -5 < y < -3:
            continue
        (blume(w, x, y, -.10, ['#ff7aa8', '#ffffff', '#ffd23f', '#b58cf0'][i % 4], 1.5) if i % 3 else grasbueschel(w, x, y, -.1, i, 1.5))
    arche_kapelle().setzen(0, .4, 0, 14)
    elefant('e1').setzen(-1.75, -3.5, -.17, 34, .78)
    elefant('e2', True).setzen(1.35, -3.9, -.17, -36, .68)
    K.schaf('s1').setzen(2.75, -1.5, -.115, -30, .62)
    K.schaf('s2', saat=4).setzen(3.15, -1.0, -.115, 20, .56)
    rendern(os.path.join(ziel, 'stimmung.png'))
    from PIL import Image, ImageFilter
    import numpy as np
    vorn = Image.open(os.path.join(ziel, 'stimmung.png')).convert('RGBA')
    y = np.linspace(0, 1, 1350)[:, None, None]
    o, m, u = (np.array(c, float) for c in ((92, 164, 235), (176, 217, 250), (255, 232, 196)))
    h = np.where(y < .3, o + (m - o) * y / .3, m + (u - m) * np.clip((y - .3) / .2, 0, 1)) * np.ones((1, 1080, 1))
    yy, xx = np.mgrid[0:1350, 0:1080]
    s = np.exp(-((xx - 120) ** 2 + (yy - 90) ** 2) / 330 ** 2)[..., None]
    h = h + (np.array([255, 246, 205]) - h) * s * .95
    d = np.hypot(xx - 560, (yy - 640) * 1.0)  # Regenbogen: weich, halb durchsichtig, verblasst nach unten
    t = np.clip((520 - d) / 130, 0, 1)
    fa = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in REGENBOGEN], float)
    bunt = np.stack([np.interp(t * 5, range(6), fa[:, k]) for k in range(3)], -1)
    deck = .62 * np.clip(t / .12, 0, 1) * np.clip((1 - t) / .16, 0, 1) * np.clip((640 - yy) / 330, 0, 1)
    h = h + (bunt * .82 + 255 * .18 - h) * deck[..., None]
    him = Image.fromarray(h.clip(0, 255).astype('uint8')).convert('RGBA')
    alles = Image.alpha_composite(him, vorn)
    glanz = Image.new('RGBA', alles.size, (255, 240, 190, 0))
    glanz.putalpha(Image.fromarray((s[..., 0] * 95).astype('uint8')).filter(ImageFilter.GaussianBlur(20)))
    Image.alpha_composite(alles, glanz).convert('RGB').save(os.path.join(ziel, 'stimmung-fertig.png'))


for n in ('kapelle', 'elefanten', 'stimmung'):
    if not nur or n in nur:
        globals()[n]()
