# Packt die Einzelbilder aus bilder.py nach assets/match/ (WebP). Aufruf: python werkzeuge/match/packen.py <Arbeitsordner>
import os, sys
from PIL import Image, ImageEnhance
von, nach = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'match')
os.makedirs(nach, exist_ok=True)
def sichern(b, name, q=86):
    p = os.path.join(nach, name + '.webp'); b.save(p, 'WEBP', quality=q, method=6, alpha_quality=90); print(name, b.size, os.path.getsize(p) // 1024, 'KB')
# Menübilder der Figuren und Knopfbilder von Welle, Griff und Festhalten: leeren Rand wegschneiden
for n, klein in (('mose', 1), ('paulus', 1), ('jakob', 1), ('isaak', 1), ('welle', .6), ('griff', .8), ('fest', .8)):
    if not os.path.exists(f'{von}/{n}.png'): continue
    b = Image.open(f'{von}/{n}.png').convert('RGBA'); k = b.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if k[0] == 0 or k[1] == 0 or k[2] == b.width or k[3] == b.height: print('ABGESCHNITTEN', n, k, b.size)
    b = b.crop(k); sichern(b.resize((round(b.width * klein), round(b.height * klein)), Image.LANCZOS), n, 90)
for n in ('fels0', 'fels1', 'busch0', 'busch1', 'halme0', 'halme1', 'mauer0', 'mauer1', 'mauer2', 'turm0', 'turm1', 'turm2', 'truemmer0', 'truemmer1', 'palme', 'zelt', 'saeule', 'manna', 'sturm0', 'sturm1', 'hering', 'krug', 'brunnen'):
    if os.path.exists(f'{von}/{n}.png'): sichern(Image.open(f'{von}/{n}.png').convert('RGBA'), n)
if os.path.exists(f'{von}/boden.png'): sichern(ImageEnhance.Brightness(ImageEnhance.Color(Image.open(f'{von}/boden.png').convert('RGB')).enhance(.80)).enhance(1.05), 'boden', 80)  # ruhiger Sand, damit Manna und Figuren hervorstechen
