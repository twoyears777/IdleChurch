#!/usr/bin/env python3
"""Zeichnet die Bilder der Leisten oben und unten (ab 1.37.0, Wunsch Lukas 31.12.2026: Kirchen-Look) als SVG nach assets/hud/.
Aufruf: python3 werkzeuge/hud/bauen.py   – ohne Canva, ohne Zusatzpakete. Danach: npm run dateien.
holz-oben/holz-unten = helles Holz, fenster-* = Kirchenfenster der Knöpfe unten, scheibe = Baumscheibe der runden Knöpfe."""
import math
import random
from pathlib import Path

ZIEL = Path(__file__).resolve().parents[2] / 'assets' / 'hud'
KONTUR, GOLD = '#3a2314', '#e0b355'


def svg(w, h, inhalt):
    return (f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}' "
            f"preserveAspectRatio='none'>{inhalt}</svg>\n")


def holz(w, h, seed):
    random.seed(seed)
    o = f"<rect width='{w}' height='{h}' fill='#d8a96c'/><rect width='{w}' height='2.5' fill='#fff' opacity='.25'/>"
    for i in range(int(h / 7)):
        y, x = 6 + i * 7 + random.uniform(-1.5, 1.5), random.uniform(-40, 60)
        while x < w:
            l = random.uniform(50, 150)
            o += (f"<path d='M{x:.0f} {y:.1f}q{l / 4:.0f} {random.uniform(-2.5, 2.5):.1f} {l / 2:.0f} 0t{l / 2:.0f} 0' fill='none' "
                  f"stroke='#a97440' stroke-width='1.5' stroke-linecap='round' opacity='.42'/>")
            x += l + random.uniform(20, 90)
    return svg(w, h, o)


def fenster(a, b, mitte, w=78, h=60):
    p = f"M4 {h - 4}V30C5 17 22 8 {w / 2} 3C{w - 22} 8 {w - 5} 17 {w - 4} 30V{h - 4}Z"
    cx, cy = w / 2, h / 2 + 4
    o = f"<defs><clipPath id='c'><path d='{p}'/></clipPath></defs><g clip-path='url(#c)'><rect width='{w}' height='{h}' fill='{a}'/>"
    winkel = [math.radians(i * 36 - 108) for i in range(11)]
    punkt = lambda t: f"{cx + 70 * math.cos(t):.1f} {cy + 70 * math.sin(t):.1f}"
    for i in range(1, 10, 2):
        o += f"<path d='M{cx} {cy}L{punkt(winkel[i])} {punkt(winkel[i + 1])}Z' fill='{b}'/>"
    for t in winkel[:10]:
        o += f"<path d='M{cx} {cy}L{punkt(t)}' stroke='{KONTUR}' stroke-width='1.8' opacity='.8'/>"
    o += (f"<circle cx='{cx}' cy='{cy}' r='23' fill='{mitte}' stroke='{KONTUR}' stroke-width='2'/>"
          f"<path d='M9 31Q12 17 27 11' stroke='#fff' stroke-width='3' stroke-linecap='round' fill='none' opacity='.6'/></g>"
          f"<path d='{p}' fill='none' stroke='{KONTUR}' stroke-width='7'/><path d='{p}' fill='none' stroke='{GOLD}' stroke-width='3'/>")
    return svg(w, h, o)


SCHEIBE = svg(60, 60, "<path d='M30 2C40 1 50 6 55 16S60 38 53 48 38 59 28 58 8 54 4 43 1 22 8 12 20 3 30 2z' fill='#8a5429' stroke='#3a2314' stroke-width='3'/>"
              "<path d='M30 7C39 6 47 10 51 18S55 37 49 45 37 54 28 53 12 49 9 41 7 23 13 15 22 8 30 7z' fill='#f3d9a8'/>"
              "<path d='M31 12c9-1 15 5 17 13s-2 17-10 21-18 2-23-5-3-17 2-22 9-7 14-7z' fill='none' stroke='#d9ad6d' stroke-width='1.6'/>")
BILDER = {
    'holz-oben': holz(420, 80, 9), 'holz-unten': holz(420, 84, 5), 'scheibe': SCHEIBE,
    'fenster-blau': fenster('#3f97cf', '#6fbbe6', '#e4f4fc'), 'fenster-tuerkis': fenster('#35a08e', '#6cc7b7', '#e2f6f1'),
    'fenster-rot': fenster('#d9573f', '#ee8a72', '#fdeae4'), 'fenster-lila': fenster('#8265bd', '#a98fd9', '#efe8fb'),
    'fenster-gold': fenster('#d18a2c', '#ebb45f', '#fdf1da'),
}
if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    for name, inhalt in BILDER.items():
        (ZIEL / f'{name}.svg').write_text(inhalt, encoding='utf-8')
    print(len(BILDER), 'Bilder in', ZIEL)
