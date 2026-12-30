# Fertige Render → WebP in Spielgröße. Aufruf: python3 einsetzen.py <Render-Ordner mit garten/, stream/, flieger/> <Zielordner>
import os
import sys
from PIL import Image

quelle, ziel = sys.argv[1:3]
for modell, id_ in (('garten', 'gemeindegarten'), ('stream', 'livestream'), ('flieger', 'missionsflieger')):
    os.makedirs(f'{ziel}/{id_}', exist_ok=True)
    for name in ('gebaeude', 'gebaeude-10', 'nacht', 'nacht-10', 'hintergrund'):
        pfad = f'{quelle}/{modell}/{name}.png'
        if not os.path.exists(pfad):
            print('fehlt:', pfad)
            continue
        bild = Image.open(pfad)
        if name == 'hintergrund':
            bild.convert('RGB').resize((720, 576), Image.LANCZOS).save(f'{ziel}/{id_}/{name}.webp', quality=88, method=6)
        else:   # vormultipliziert verkleinern, sonst dunkle Säume am Rand
            bild.convert('RGBa').resize((540, 520), Image.LANCZOS).convert('RGBA').save(f'{ziel}/{id_}/{name}.webp', quality=80 if name.startswith('nacht') else 90, method=6)
# ab 1.33.0: der Flieger in der Luft (Gabe „Rückenwind“) → <Zielordner>/flieger.webp, im Spiel assets/welt/flieger.webp
if os.path.exists(f'{quelle}/flieger/flug.png'):
    bild = Image.open(f'{quelle}/flieger/flug.png').convert('RGBa')
    bild.resize((400, round(400 * bild.height / bild.width)), Image.LANCZOS).convert('RGBA').save(f'{ziel}/flieger.webp', quality=88, method=6)
