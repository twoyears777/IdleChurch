# Zeichen für den Knopf „Himmelfahrt“ auf der Startseite (ab 1.39.2, Wunsch Lukas 01.01.2027: ein Stil mit DESERT).
# Jesus mit erhobenen Armen über einer dicken Wolke, Figuren-Baukasten und Aufbau wie beim DESERT-Knopf (werkzeuge/match/).
# Aufruf: python werkzeuge/himmelfahrt/knopf.py figur|wolke|packen <Arbeitsordner> [Faktor] [Proben]
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'match'))
TEIL, AUS = sys.argv[1:3]
FEIN = float(sys.argv[3]) if sys.argv[3:] else 1
PROBEN = int(sys.argv[4]) if sys.argv[4:] else 48


def szene():
    from figuren import leeren, einstellen, welt, licht, kamera
    leeren(); einstellen(int(900 * FEIN), int(900 * FEIN), PROBEN); welt('#eaf4ff', .72)
    licht('SUN', (-4.5, -7, 8), (0, 0, 1), 3.0, '#fff6e0', .10); licht('SUN', (6, -6, 3), (0, 0, 1), .7, '#a9d4ff', .4)
    kamera((0, -7, 1.25), (0, 0, 1.20), brenn=105)


def figur():
    from figuren import Gruppe, koerper, kopf, rohr, arm, mat, flaeche, HAUT, KONTUR, M
    from buehne import rendern
    from mathutils import Vector
    szene(); g = Gruppe('jesus'); haar = '#5e3419'
    koerper(g, '#fbf3df', None, None, breit=1.12)
    m = (0, -.02, 1.42); kopf(g, m, HAUT[0], haar, '#99602f', brauen='#4f2c17', r=.40, froh=1)
    # helles Lächeln, sonst geht der Mund im braunen Bart unter
    g.dazu(rohr([M.kopfpunkt(m, .40 * f, a, h) + Vector((0, -.07, 0)) for a, h, f in ((-15, -19, 1.02), (-8, -24.5, 1.06), (0, -26.5, 1.08), (8, -24.5, 1.06), (15, -19, 1.02))], [.010, .024, .030, .024, .010]), mat('#fff8ee', .4), .012)
    for q in (-1, 1):  # lange Haare bis auf die Schultern
        g.dazu(rohr([(q * .35, .05, 1.46), (q * .41, .03, 1.18), (q * .36, -.02, .96)], [.13, .13, .07]), mat(haar, .7))
    g.dazu(rohr([(0, .28, 1.45), (0, .36, 1.15), (0, .34, .90)], [.24, .26, .12]), mat(haar, .7))
    # rotes Tuch quer über die Brust, wie auf seiner Karte
    def schaerpe(u, v):
        a = math.radians(-62 + 124 * u); z = .62 + .44 * u - .20 * v; r = (.345 - .10 * max(0, z - .62) / .40) * 1.06
        return Vector((r * math.sin(a), -r * math.cos(a), z))
    g.dazu(flaeche(schaerpe, 40, 8, .04), mat('#c8372c', .8), KONTUR * .8, sub=1)
    for q in (-1, 1):  # Arme segnend nach oben offen
        arm(g, (q * .30, -.02, .97), (q * .58, -.12, 1.00), (q * .72, -.26, 1.34), '#fbf3df', HAUT[0], .12)
    g.setzen(0, 0, 0, 0); rendern(f'{AUS}/figur.png')


def wolke():
    from figuren import Gruppe, kugel, mat, M
    from buehne import rendern
    szene(); g = Gruppe('wolke')
    teile = [kugel((x, y, z), (r, r * .8, r * .9), 32) for x, y, z, r in ((0, 0, .62, .36), (-.38, .02, .56, .30), (.40, .02, .57, .31), (-.72, .04, .48, .22), (.74, .04, .49, .22), (-.20, -.10, .46, .26), (.22, -.10, .46, .26), (-.5, -.05, .42, .2), (.5, -.05, .42, .2))]
    g.dazu(M.verschmelzen(teile, .02, 5), mat('#e3eefb', .9), .03); g.setzen(0, 0, 0, 0); rendern(f'{AUS}/wolke.png')


def packen():
    from PIL import Image, ImageChops, ImageDraw
    KONTUR = (58, 35, 20, 255)  # --menue-kontur
    auf = lambda n: Image.open(f'{AUS}/{n}.png').convert('RGBA')
    schnitt = lambda b: b.crop(b.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())

    def rand(b, d, tiefer=0):
        a = b.getchannel('A'); g = a
        for ring in (d, d * .55):
            for i in range(40): w = math.tau * i / 40; g = ImageChops.lighter(g, ImageChops.offset(a, round(ring * math.cos(w)), round(ring * math.sin(w))))
        dick = g
        for t in range(1, tiefer + 1): dick = ImageChops.lighter(dick, ImageChops.offset(g, 0, t))
        u = Image.new('RGBA', b.size, KONTUR); u.putalpha(dick); u.alpha_composite(b); return u
    G = 960; u = Image.new('RGBA', (G, G + 60)); m, r, my = G / 2, 392, 470
    grund = Image.new('RGBA', u.size); ImageDraw.Draw(grund).ellipse((m - r, my - r, m + r, my + r), fill='#3f9fe6')
    strahl = Image.new('RGBA', u.size); e = ImageDraw.Draw(strahl)
    for i in range(12): w = math.tau * i / 12; e.polygon([(m, my), *[(m + 900 * math.cos(w + o), my + 900 * math.sin(w + o)) for o in (-.13, .13)]], fill='#a8dcff')
    grund.paste(strahl, (0, 0), ImageChops.multiply(strahl.getchannel('A'), grund.getchannel('A')))
    u.alpha_composite(rand(grund, 30, 14))
    k = auf('figur'); b = k.getchannel('A').getbbox(); f = 880 / k.width * 1.0
    k = k.resize((round(k.width * f * 1.12), round(k.height * f * 1.12)), Image.LANCZOS)
    oben = k.getchannel('A').getbbox()[1]; x, y = round(m - k.width / 2), 40 - oben
    lage = Image.new('RGBA', u.size); lage.alpha_composite(k.crop((max(0, -x), max(0, -y), k.width, k.height)), (max(0, x), max(0, y)))
    maske = Image.new('L', u.size, 0); d = ImageDraw.Draw(maske); d.rectangle((0, 0, G, my + 230), fill=255); d.ellipse((m - r, my - r, m + r, my + r), fill=255)
    lage.putalpha(ImageChops.multiply(lage.getchannel('A'), maske)); u.alpha_composite(lage)
    w = schnitt(auf('wolke')); w = w.resize((G - 110, round(w.height * (G - 110) / w.width * .88)), Image.LANCZOS)
    wl = Image.new('RGBA', u.size); wl.alpha_composite(w, (55, u.height - w.height - 85)); u.alpha_composite(rand(wl, 16, 12)); u = schnitt(u)
    u = u.resize((256, round(u.height * 256 / u.width)), Image.LANCZOS); p = os.path.join(HIER, '..', '..', 'assets', 'himmelfahrt'); os.makedirs(p, exist_ok=True); p = os.path.join(p, 'knopf.webp')
    u.save(p, 'WEBP', quality=90, method=6, alpha_quality=92); print(u.size, round(os.path.getsize(p) / 1024, 1), 'KB')


{'figur': figur, 'wolke': wolke, 'packen': packen}[TEIL]()
