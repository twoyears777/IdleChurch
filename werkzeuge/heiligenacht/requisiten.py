# Rendert einzelne Bilder: Pakete (Unterteil/Deckel getrennt), Auftritte der Figuren, Stern, Knopf auf der Startseite.
# Aufruf: python requisiten.py <zielordner> [name …]
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buehne import *
import modelle as M

ziel, nur = sys.argv[1], sys.argv[2:]
PAKETE = {'rot': ('#e0322f', '#ffc72e', '#ffe9b0'), 'blau': ('#2f6fd8', '#f3f6ff', '#bcd6ff'), 'gruen': ('#1f8f5a', '#ffc72e', '#d9f2c4')}


def neu(b, h, k, proben=64):
    leeren()
    einstellen(b, h, proben)
    studio()
    kamera(*k)


def paket(name, farben):
    neu(720, 760, ((0, -9.5, 4.6), (0, 0, .92), 88))
    u, d = M.geschenk(*farben)
    for g in (u, d):
        g.setzen(0, 0, 0, 38)
    for teil, weg in ((u, d), (d, u)):
        for t in teil.teile:
            t.hide_render = False
        for t in weg.teile:
            t.hide_render = True
        rendern(os.path.join(ziel, f'{teil.name}_{name}.png'))


def auftritt(name, liste, breite=4.0, hoehe=2.1, mitte=None):
    neu(900, int(900 * hoehe / breite), ((0, -14, 3.4), (0, 0, mitte or hoehe * .46), 36 * 14.2 / max(breite, hoehe)))
    for f, x, y, d, s in liste:
        f().setzen(x, y, 0, d, s)
    rendern(os.path.join(ziel, f'auftritt_{name}.png'))


AUFTRITTE = {
    'familie': lambda: auftritt('familie', [(M.maria, -1.0, .2, 20, 1), (M.josef, 1.05, .25, -16, 1), (M.kind, 0, -.45, 0, 1)], 3.7, 2.8, 1.02),
    'hirten': lambda: auftritt('hirten', [(M.hirte, -.95, .3, 14, 1), (M.hirtenkind, .1, .1, 0, .94), (lambda: M.schaf('a', muetze=True, saat=3), 1.05, -.2, -18, 1.05), (lambda: M.schaf('b'), -.45, -1.0, 18, .9)], 3.8, 3.1, 1.02),
    'tiere': lambda: auftritt('tiere', [(M.ochse, -.72, 0, 16, 1), (M.esel, .78, 0, -16, 1)], 3.4, 2.15),
    'weiser1': lambda: auftritt('weiser1', [(lambda: M.koenig(1), 0, 0, 0, 1)], 2.3, 2.75),
    'weiser2': lambda: auftritt('weiser2', [(lambda: M.koenig(2), 0, 0, 0, 1)], 2.3, 2.75),
    'weiser3': lambda: auftritt('weiser3', [(lambda: M.koenig(3), 0, 0, 0, 1)], 2.3, 2.75),
}


def stern():
    neu(420, 420, ((0, -10, .6), (0, 0, 0), 120))
    M.stern(M.Gruppe('stern'), (0, 0, 0), 1.25, .28, leucht=.55)
    rendern(os.path.join(ziel, 'stern.png'))


def knopf():
    neu(420, 420, ((0, -12, 5.2), (0, 0, .82), 178))
    M.kind().setzen(0, 0, 0, 12, 1)
    M.stern(M.Gruppe('stern'), (0, .3, 1.40), .46, .12, leucht=.6)
    rendern(os.path.join(ziel, 'knopf.png'))


for n, f in PAKETE.items():
    if not nur or n in nur:
        paket(n, f)
for n, f in AUFTRITTE.items():
    if not nur or n in nur:
        f()
for n, f in (('stern', stern), ('knopf', knopf)):
    if not nur or n in nur:
        f()
