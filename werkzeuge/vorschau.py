# Werkzeug (ab 1.17.2, Hotfix iPhone-Abstürze, Go Lukas): kleine Kopien der Kartenbilder für die Kacheln der Sammlung.
# Aufruf: npm run vorschau (nach neuen oder geänderten Kartenbildern, danach npm run dateien).
# Die Kacheln sind rund 72 px groß (× 3 Gerätepixel ≈ 216 px), geladen wurden bisher die vollen Bilder (bis 720 × 576).
# Welche Bilder eine Vorschau bekommen, steht als Muster in design/assets.js (VORSCHAU_MUSTER) – hier dieselbe Regel.
# werkzeuge/vorschau-stand.json merkt die Prüfsumme jeder Quelle; tests/vorschau.test.mjs meldet fehlende oder veraltete Kopien.
import hashlib
import json
import re
import sys
from pathlib import Path
from PIL import Image

WURZEL = Path(__file__).resolve().parent.parent
ZIEL = WURZEL / 'assets' / 'vorschau'
STAND = WURZEL / 'werkzeuge' / 'vorschau-stand.json'
# Muster → Verkleinerung (Vorschlag Claude: Hintergrund 720×576 → 288×230, Gebäude 540×520 → 216×208, Figur 480×600 → 240×300)
REGELN = [
    (re.compile(r'^assets/ministries/[^/]+/hintergrund\.webp$'), 0.4),
    (re.compile(r'^assets/ministries/[^/]+/gebaeude[^/]*\.webp$'), 0.4),
    (re.compile(r'^assets/mitarbeiter/(?![^/]*-fullart)[^/]+\.webp$'), 0.5),
    (re.compile(r'^assets/karten/hintergrund-[^/]+\.webp$'), 0.4),
]
QUALITAET = 82


def faktor(pfad):
    for muster, f in REGELN:
        if muster.match(pfad):
            return f
    return None


def pruef(datei):
    return hashlib.sha256(datei.read_bytes()).hexdigest()[:16]


def main():
    alt = json.loads(STAND.read_text()) if STAND.exists() else {}
    neu = {}
    gemacht = 0
    for datei in sorted((WURZEL / 'assets').rglob('*.webp')):
        pfad = datei.relative_to(WURZEL).as_posix()
        if pfad.startswith('assets/vorschau/'):
            continue
        f = faktor(pfad)
        if f is None:
            continue
        ziel = ZIEL / datei.relative_to(WURZEL / 'assets')
        summe = pruef(datei)
        neu[pfad] = summe
        if ziel.exists() and alt.get(pfad) == summe and '--alle' not in sys.argv:
            continue
        im = Image.open(datei)
        im = im.convert('RGBA' if 'A' in im.getbands() or im.mode == 'P' else 'RGB')
        gross = (max(1, round(im.width * f)), max(1, round(im.height * f)))
        ziel.parent.mkdir(parents=True, exist_ok=True)
        im.resize(gross, Image.LANCZOS).save(ziel, 'WEBP', quality=QUALITAET, method=6)
        gemacht += 1
    # Kopien ohne Quelle entfernen
    weg = 0
    if ZIEL.exists():
        for datei in ZIEL.rglob('*.webp'):
            if 'assets/' + datei.relative_to(ZIEL).as_posix() not in neu:
                datei.unlink()
                weg += 1
    STAND.write_text(json.dumps(neu, indent=1, sort_keys=True) + '\n')
    print(f'{len(neu)} Vorschaubilder, {gemacht} neu erzeugt, {weg} entfernt')


if __name__ == '__main__':
    main()
