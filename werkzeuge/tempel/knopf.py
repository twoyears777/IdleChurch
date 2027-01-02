# Zeichen für den Knopf „Salomos Tempel“ auf der Startseite (ab 1.44.0), ein Stil mit Himmelfahrt und DESERT:
# 3D-Tempel mit zwei Kupfersäulen vor einer Strahlenscheibe. Baukasten: werkzeuge/heiligenacht/.
# Aufruf: python werkzeuge/tempel/knopf.py bau|packen <Arbeitsordner> [Faktor] [Proben]
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'match'))
TEIL, AUS = sys.argv[1:3]
FEIN = float(sys.argv[3]) if sys.argv[3:] else 1
PROBEN = int(sys.argv[4]) if sys.argv[4:] else 48


def bau():
    from figuren import leeren, einstellen, welt, licht, kamera, Gruppe, quader, mat, rohr, kugel
    from buehne import rendern
    leeren(); einstellen(int(900 * FEIN), int(900 * FEIN), PROBEN); welt('#eaf4ff', .72)
    licht('SUN', (-4.5, -7, 8), (0, 0, 1), 3.0, '#fff6e0', .10); licht('SUN', (6, -6, 3), (0, 0, 1), .7, '#a9d4ff', .4)
    kamera((0, -7, 2.0), (0, 0, 1.0), brenn=90)
    g = Gruppe('tempel')
    block = lambda p, h, f: quader(p, tuple(2 * v for v in h), f)  # h = halbe Kantenlängen
    stein, fuge, zeder, gold, kupfer = mat('#f3dfae', .8), mat('#e2c37f', .8), mat('#8d5230', .7), mat('#f6bd24', .35), mat('#cf7a3a', .4)
    g.dazu(block((0, 0, .09), (1.16, .62, .09), .04), fuge, .03)
    g.dazu(block((0, .02, .26), (1.02, .52, .08), .04), stein, .03)
    for i in range(3): g.dazu(block((0, .10, .48 + i * .28), (.80, .36, .135), .04), stein if i % 2 == 0 else fuge, .025)
    g.dazu(block((0, -.24, .64), (.25, .06, .32), .05), zeder, .03)
    g.dazu(rohr([(0, -.31, .36), (0, -.31, .92)], [.012, .012]), gold, 0)
    for q in (-1, 1):
        g.dazu(rohr([(q * .62, -.34, .32), (q * .62, -.34, 1.16)], [.135, .115]), kupfer, .03)
        g.dazu(kugel((q * .62, -.34, 1.22), (.19, .19, .13), 32), gold, .03)
    g.dazu(block((0, -.06, 1.42), (1.02, .50, .09), .04), zeder, .03)
    g.dazu(block((0, -.06, 1.60), (.92, .44, .09), .04), stein, .03)
    for x in (-.72, -.36, 0, .36, .72): g.dazu(kugel((x, -.34, 1.76), (.13, .11, .13), 24), gold, .03)
    g.setzen(0, 0, 0, 0); rendern(f'{AUS}/bau.png')


def packen():
    from PIL import Image, ImageChops, ImageDraw
    KONTUR = (58, 35, 20, 255)  # --menue-kontur
    schnitt = lambda b: b.crop(b.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())

    def rand(b, d, tiefer=0):
        a = b.getchannel('A'); g = a
        for ring in (d, d * .55):
            for i in range(40): w = math.tau * i / 40; g = ImageChops.lighter(g, ImageChops.offset(a, round(ring * math.cos(w)), round(ring * math.sin(w))))
        dick = g
        for t in range(1, tiefer + 1): dick = ImageChops.lighter(dick, ImageChops.offset(g, 0, t))
        u = Image.new('RGBA', b.size, KONTUR); u.putalpha(dick); u.alpha_composite(b); return u
    G = 960; u = Image.new('RGBA', (G, G + 60)); m, r, my = G / 2, 392, 470
    grund = Image.new('RGBA', u.size); ImageDraw.Draw(grund).ellipse((m - r, my - r, m + r, my + r), fill='#8a5fd0')
    strahl = Image.new('RGBA', u.size); e = ImageDraw.Draw(strahl)
    for i in range(12): w = math.tau * i / 12; e.polygon([(m, my), *[(m + 900 * math.cos(w + o), my + 900 * math.sin(w + o)) for o in (-.13, .13)]], fill='#c3a0f2')
    grund.paste(strahl, (0, 0), ImageChops.multiply(strahl.getchannel('A'), grund.getchannel('A')))
    u.alpha_composite(rand(grund, 30, 14))
    k = schnitt(Image.open(f'{AUS}/bau.png').convert('RGBA')); b = G - 130; k = k.resize((b, round(k.height * b / k.width)), Image.LANCZOS)
    lage = Image.new('RGBA', u.size); lage.alpha_composite(k, (65, u.height - k.height - 75)); u.alpha_composite(rand(lage, 16, 12)); u = schnitt(u)
    u = u.resize((256, round(u.height * 256 / u.width)), Image.LANCZOS); p = os.path.join(HIER, '..', '..', 'assets', 'tempel'); os.makedirs(p, exist_ok=True); p = os.path.join(p, 'knopf.webp')
    u.save(p, 'WEBP', quality=90, method=6, alpha_quality=92); print(u.size, round(os.path.getsize(p) / 1024, 1), 'KB')


{'bau': bau, 'packen': packen}[TEIL]()
