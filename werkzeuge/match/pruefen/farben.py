# python3 farben.py [Ordner mit farben-<szene>.png aus farben.mjs]
# 1. Tafel je Szene: echt, Grau (nur Helligkeit), Rot-, Grün- und Blauschwäche (Machado 2009, volle Ausprägung) → tafel-<szene>.png
# 2. Misst, wie stark sich alles Wichtige vom Untergrund abhebt. Kontrast = nach WCAG (3 : 1 gilt für wichtige Grafik), Abstand = Lab, ab etwa 20 gut zu unterscheiden.
#    Die Fläche allein schafft 3 : 1 auf hellem Sand selten, deshalb hat alles Wichtige eine dunkle Kontur – die schafft es überall.
import glob, os, sys, numpy as np
from PIL import Image, ImageDraw
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'); AUS = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get('AUS', '/tmp/match-pruefen')).rstrip('/')
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 0, 1) ** (1 / 2.4) - .055)
HELL = np.array([.2126, .7152, .0722])
SICHT = {'Rotschwäche': np.array([[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]]), 'Grünschwäche': np.array([[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.011820, .042940, .968881]]),
         'Blauschwäche': np.array([[1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .303900]])}


def tafel(pfad):
    b = Image.open(pfad).convert('RGB'); a = lin(np.asarray(b) / 255.); fertig = lambda x: Image.fromarray((np.clip(srgb(np.clip(x, 0, 1)), 0, 1) * 255).astype('uint8'))
    teile = [('echt', b), ('Grau', fertig(np.stack([a @ HELL] * 3, -1)))] + [(k, fertig(a @ m.T)) for k, m in SICHT.items()]
    w, h = b.width // 2, b.height // 2; t = Image.new('RGB', (w * 2 + 4, h * 3 + 8))
    for i, (k, q) in enumerate(teile):
        q = q.resize((w, h), Image.LANCZOS); ImageDraw.Draw(q).text((8, h - 14), k, fill='black'); t.paste(q, ((i % 2) * (w + 4), (i // 2) * (h + 4)))
    t.save(pfad.replace('farben-', 'tafel-'))


def bild(name):  # mittlere Farbe ohne die dunkle Kontur
    b = np.asarray(Image.open(f'{W}/assets/match/{name}.webp').convert('RGBA')) / 255.; c = b[..., :3][b[..., 3] > .9]; return lin(c[c.sum(1) > .6]).mean(0)


farbe = lambda h: lin(np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.)
def lab(c):
    x = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]) @ c / np.array([.9505, 1, 1.089]); f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


if __name__ == '__main__':
    for p in sorted(glob.glob(f'{AUS}/farben-*.png')): tafel(p); print('Tafel', os.path.basename(p))
    D = {'Kontur': farbe('#3a2314'), 'Sand': bild('boden'), 'Pflaster': (farbe('#d9b681') + farbe('#cfa973')) / 2, 'Du (grün)': farbe('#25e0a0'), 'Gefahr (rot)': farbe('#ff4a3d')}
    for n, d in (('Fels', 'fels0'), ('Busch', 'busch0'), ('Mauer', 'mauer0'), ('Sturm', 'sturm0'), ('Manna', 'manna'), ('Krug', 'krug'), ('Hering', 'hering'), ('Welle', 'welle'), ('Mose', 'mose'), ('Paulus', 'paulus'), ('Jakob', 'jakob'), ('Isaak', 'isaak')): D[n] = bild(d)
    def zeile(a, b):
        p, q = D[a], D[b]; h = sorted((float(p @ HELL), float(q @ HELL))); ab = lambda m: np.linalg.norm(lab(np.clip(m @ p, 0, 1)) - lab(np.clip(m @ q, 0, 1)))
        print(f'{a:12} auf {b:9} Kontrast {(h[1] + .05) / (h[0] + .05):4.1f} : 1   Abstand {ab(np.eye(3)):3.0f}  ' + '  '.join(f'{k} {ab(m):3.0f}' for k, m in SICHT.items()))
    for b in ('Sand', 'Pflaster', 'Fels', 'Busch', 'Mauer', 'Sturm'): zeile('Kontur', b)
    print()
    for a, b in (('Fels', 'Sand'), ('Fels', 'Pflaster'), ('Busch', 'Sand'), ('Fels', 'Busch'), ('Mauer', 'Sand'), ('Mauer', 'Fels'), ('Sturm', 'Sand'), ('Krug', 'Fels'), ('Krug', 'Sand'), ('Hering', 'Sand'), ('Hering', 'Fels'), ('Welle', 'Sand'), ('Manna', 'Sand'), ('Manna', 'Pflaster'), ('Du (grün)', 'Sand'), ('Gefahr (rot)', 'Sand'), ('Mose', 'Isaak'), ('Mose', 'Paulus'), ('Jakob', 'Paulus'), ('Jakob', 'Fels'), ('Isaak', 'Busch'), ('Paulus', 'Busch')): zeile(a, b)
