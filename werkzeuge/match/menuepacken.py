# Setzt die Bilder aus menuebilder.py zusammen und packt sie nach assets/match/ (WebP). Aufruf: python werkzeuge/match/menuepacken.py <Arbeitsordner>
import math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
VON, NACH = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'match')
KONTUR = (58, 35, 20, 255)  # --menue-kontur
auf = lambda n: Image.open(f'{VON}/{n}.png').convert('RGBA')


def sichern(b, name, q=88):
    p = os.path.join(NACH, name + '.webp'); b.save(p, 'WEBP', quality=q, method=6, alpha_quality=92); print(name, b.size, round(os.path.getsize(p) / 1024, 1), 'KB')


def rand(b, d, tiefer=0, farbe=KONTUR):
    """Dicke runde Kontur um alles, unten auf Wunsch dicker (harter Schatten)."""
    a = b.getchannel('A'); g = a
    for ring in (d, d * .55):
        for i in range(40): w = math.tau * i / 40; g = ImageChops.lighter(g, ImageChops.offset(a, round(ring * math.cos(w)), round(ring * math.sin(w))))
    dick = g
    for t in range(1, round(tiefer) + 1): dick = ImageChops.lighter(dick, ImageChops.offset(g, 0, t))
    u = Image.new('RGBA', b.size, farbe); u.putalpha(dick); u.alpha_composite(b); return u


def schnitt(b): return b.crop(b.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def leinwand(b, w, h, x, y): u = Image.new('RGBA', (w, h)); u.alpha_composite(b, (round(x), round(y))); return u


def schrift():
    b = auf('schrift'); k = b.width / 1500; return rand(ImageEnhance.Color(b).enhance(1.08), 19 * k, 13 * k), k


def logo():
    """Schrift vor der aufgehenden Wüstensonne."""
    s = schnitt(schrift()[0]); w, h = s.size; hoch = round(h * .40) + 24; F = 2; u = Image.new('RGBA', (w * F, (h + hoch) * F)); d = ImageDraw.Draw(u); r = h * .84 * F; x, y = w * F / 2, 24 * F + r * 1.24
    zacken = [(x + q * math.sin(a), y - q * math.cos(a)) for i in range(49) for a in (math.tau * i / 48,) for q in (r * (1.24 if i % 4 == 0 else 1.13 if i % 4 == 2 else 1.02),)]
    d.polygon(zacken, fill='#ff5a2a'); d.ellipse((x - r, y - r, x + r, y + r), fill='#ffb52e'); d.ellipse((x - r * .80, y - r * .80, x + r * .80, y + r * .80), fill='#ffd95a')
    u = u.resize((w, h + hoch), Image.LANCZOS); u.paste((0, 0, 0, 0), (0, hoch + round(h * .55), w, h + hoch)); sonne = rand(u, 17 * w / 1130, 0); sonne.alpha_composite(s, (0, hoch)); sonne = schnitt(sonne)
    sichern(sonne.resize((720, round(sonne.height * 720 / sonne.width)), Image.LANCZOS), 'logo')


def knopf():
    """Zeichen für die Startseite: Mose schaut aus einer Sonne heraus, darunter der Schriftzug."""
    G = 960; u = Image.new('RGBA', (G, G + 60)); m, r = G / 2, 392; my = 500
    grund = Image.new('RGBA', u.size); d = ImageDraw.Draw(grund); d.ellipse((m - r, my - r, m + r, my + r), fill='#ff7a2f')
    strahl = Image.new('RGBA', u.size); e = ImageDraw.Draw(strahl)
    for i in range(12): w = math.tau * i / 12; e.polygon([(m, my + 60), *[(m + 900 * math.cos(w + o), my + 60 + 900 * math.sin(w + o)) for o in (-.13, .13)]], fill='#ffc23a')
    grund.paste(strahl, (0, 0), ImageChops.multiply(strahl.getchannel('A'), grund.getchannel('A')))
    u.alpha_composite(rand(grund, 30, 14))
    k = schnitt(auf('kopf')); k = k.resize((round(k.width * 1000 / k.height), 1000), Image.LANCZOS); kopf = leinwand(k, *u.size, m - k.width * .47, 48)
    maske = Image.new('L', u.size, 0); f = ImageDraw.Draw(maske); f.rectangle((0, 0, G, my), fill=255); f.ellipse((m - r, my - r, m + r, my + r), fill=255)
    kopf.putalpha(ImageChops.multiply(kopf.getchannel('A'), maske)); u.alpha_composite(kopf)
    s = schnitt(schrift()[0]); s = s.resize((G - 8, round(s.height * (G - 8) / s.width)), Image.LANCZOS); u.alpha_composite(s, (4, u.height - s.height - 2)); u = schnitt(u)
    sichern(u.resize((256, round(u.height * 256 / u.width)), Image.LANCZOS), 'knopf', 90)


def figuren():
    for n in ('mose', 'paulus', 'jakob', 'isaak'):
        b = auf(n + '-gross'); k = b.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
        if k[0] == 0 or k[1] == 0 or k[2] == b.width or k[3] == b.height: print('ABGESCHNITTEN', n, k, b.size)
        sichern(b.resize((460, round(b.height * 460 / b.width)), Image.LANCZOS), n + '-gross')  # alle gleich groß, damit nichts springt


def wueste():
    b = auf('wueste'); w, h = b.size; himmel = Image.new('RGB', (1, h)); oben, unten = (64, 166, 226), (255, 226, 160)
    for y in range(h): t = min(1, y / (h * .46)) ** 1.25; himmel.putpixel((0, y), tuple(round(a + (c - a) * t) for a, c in zip(oben, unten)))
    himmel = himmel.resize((w, h)).convert('RGBA'); sonne = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(sonne); x, y = w * .5, h * .40
    for i in range(16): a = math.tau * i / 16; d.polygon([(x, y), *[(x + w * math.cos(a + o), y + w * math.sin(a + o)) for o in (-.09, .09)]], fill=(255, 246, 205, 46))
    himmel.alpha_composite(sonne); himmel.alpha_composite(b)
    b = himmel.convert('RGB').filter(ImageFilter.GaussianBlur(w / 1600 * 1.6)); b = ImageEnhance.Color(b).enhance(.86)
    sichern(b.resize((1400, round(h * 1400 / w)), Image.LANCZOS), 'wueste', 78)


for teil in sys.argv[2:] or ('logo', 'knopf', 'figuren', 'wueste'): globals()[teil]()
