# Packt die Bilder aus ansagebilder.py nach assets/match/ (WebP). Aufruf: python werkzeuge/match/ansagepacken.py <Arbeitsordner>
import os, sys
from PIL import Image
VON, NACH = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'match')
summe = 0
# Name: Breite, Qualität, auf den Inhalt zuschneiden? Klein genug, weil fast alles nur kurz und in Bewegung zu sehen ist
for name, (breit, q, schnitt) in {**{f'kampf-{f}': (440, 78, False) for f in ('mose', 'paulus', 'jakob', 'isaak')}, 'flut': (400, 70, False), 'wurf': (400, 72, True), 'hand': (300, 72, True), 'krug-gross': (180, 74, True), 'platsch': (400, 66, True), 'jericho-turm': (230, 72, True), 'jericho-wand': (210, 72, True), 'jericho-tor': (250, 72, True)}.items():
    if not os.path.exists(f'{VON}/{name}.png'): continue
    b = Image.open(f'{VON}/{name}.png').convert('RGBA')
    if schnitt: b = b.crop(b.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
    b = b.resize((breit, round(b.height * breit / b.width)), Image.LANCZOS); p = os.path.join(NACH, name + '.webp'); b.save(p, 'WEBP', quality=q, method=6, alpha_quality=80); summe += os.path.getsize(p); print(name, b.size, round(os.path.getsize(p) / 1024, 1), 'KB')
print('zusammen', round(summe / 1024), 'KB')
