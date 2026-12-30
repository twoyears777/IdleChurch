# Verkleinert die Deko-Bilder einer Event-Welt (assets/deko/<name>.webp) auf das, was das iPhone braucht: 3 × die größte Breite in px,
# mit der das Bild in design/eventwelt/<welt>.js steht (Deko wird in festen px gezeichnet, iPhone = 3 Bildpunkte je px).
# Ab 1.34.0 (Prüfung 30.12.2026): Die Export-Skripte liefern die Deko 2–4 × zu groß, das kostet je Event-Karte etwa 5 MB Grafikspeicher.
# Aufruf: python3 werkzeuge/deko_verkleinern.py <welt> […]          → zeigt nur, was sich ändern würde
#         python3 werkzeuge/deko_verkleinern.py --los <welt> […]    → schreibt die Bilder (danach npm run dateien)
# Nach einem neuen Export (werkzeuge/<event>/export.py) einfach nochmal laufen lassen.
import os
import re
import sys
from PIL import Image

W = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LOS = '--los' in sys.argv
WELTEN = [a for a in sys.argv[1:] if a != '--los']
FAKTOR, QUALITAET = 3, 88  # Bildpunkte je px; WEBP-Qualität wie in den Export-Skripten


def breiten(welt):
    """{bild: größte Breite in px} aus design/eventwelt/<welt>.js (direkte Einträge und Helfer wie licht(…), feuer(…))."""
    text = open(f'{W}/design/eventwelt/{welt}.js').read()
    groesste = {}

    def merken(bild, b):
        groesste[bild] = max(groesste.get(bild, 0), b)
    # Helfer: const name = (block, dy, seite, rand, verz, breite = 62) => ({ bild: seite === 'links' ? 'a.webp' : 'b.webp', …
    helfer = {}
    for m in re.finditer(r"const (\w+) = \(([^)]*)\) => \(\{ bild: seite === 'links' \? '([^']+)' : '([^']+)'", text):
        params = [p.strip() for p in m.group(2).split(',')]
        nr = next(i for i, p in enumerate(params) if p.startswith('breite'))
        helfer[m.group(1)] = (nr, int(params[nr].split('=')[1]), m.group(3), m.group(4))
    for name, (nr, std, a, b) in helfer.items():
        for m in re.finditer(rf"(?<![\w.]){name}\(([^)]*)\)", text):
            args = [x.strip() for x in m.group(1).split(',')]
            if len(args) < 4 or not args[0][:1].isdigit():
                continue  # die Definition selbst
            b_px = int(float(args[nr])) if len(args) > nr else std
            merken(a if "'links'" in args[2] else b, b_px)
    for zeile in text.splitlines():
        m, n = re.search(r"bild: '([^']+\.webp)'", zeile), re.search(r"breite: (\d+)", zeile)
        if m and n:
            merken(m.group(1), int(n.group(1)))
    return groesste


vorher = nachher = 0
for welt in WELTEN:
    for bild, b_px in sorted(breiten(welt).items()):
        p = f'{W}/assets/deko/{bild}'
        if not os.path.exists(p):
            continue  # z. B. Bilder aus assets/events/<welt>/
        im = Image.open(p)
        ziel = FAKTOR * b_px
        groesse = os.path.getsize(p)
        if im.width <= ziel * 1.1:
            continue
        neu = im.resize((ziel, round(im.height * ziel / im.width)), Image.LANCZOS)
        vorher += im.width * im.height * 4
        nachher += neu.width * neu.height * 4
        print(f'{bild}: {im.width}×{im.height} → {neu.width}×{neu.height} (breite {b_px} px)', end='')
        if LOS:
            neu.save(p, 'WEBP', quality=QUALITAET, method=6)
            print(f', {groesse // 1024} → {os.path.getsize(p) // 1024} KB')
        else:
            print()
print(f'Grafikspeicher entpackt: {vorher / 1e6:.1f} → {nachher / 1e6:.1f} MB' + ('' if LOS else '  (nur angezeigt, --los schreibt)'))
