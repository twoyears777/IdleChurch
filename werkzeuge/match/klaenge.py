# Erzeugt die zwei eigenen Klänge fürs Match-Spiel (keine fremde Aufnahme, nur gerechnet): python werkzeuge/match/klaenge.py
# posaune.mp3 = Widderhorn: zwei Töne, tief nach hoch. mauerfall.mp3 = Grollen mit fallenden Steinen.
import os, subprocess, wave
import numpy as np
R = 44100; q = np.random.default_rng(7); nach = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'sounds')


def sichern(name, x):
    x = x / np.max(np.abs(x)) * .89; n = int(.02 * R); x[-n:] *= np.linspace(1, 0, n)
    with wave.open('/tmp/_klang.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/_klang.wav', '-b:a', '64k', os.path.join(nach, name + '.mp3')], check=True); os.remove('/tmp/_klang.wav')
    print(name, round(len(x) / R, 2), 's', os.path.getsize(os.path.join(nach, name + '.mp3')) // 1024, 'KB')


def tief(x, hz):  # weicher Tiefpass über die Frequenzen
    f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(np.fft.rfft(x) / (1 + (f / hz) ** 4), len(x))


def horn():
    t = np.arange(int(1.25 * R)) / R; hoch = 1 / (1 + np.exp(-(t - .30) * 60))  # springt nach 0,3 s eine Quinte hinauf
    f = 174 * (1 + .5 * hoch) * (1 - .10 * np.exp(-t * 22)) * (1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .5) * 4, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / R; laut = np.minimum(1, t / .035) * np.clip((1.25 - t) / .45, 0, 1) ** .8 * (.72 + .28 * hoch) * (1 - .45 * np.exp(-((t - .30) / .022) ** 2))
    x = sum(np.sin(k * ph + .3 * k) * k ** -.75 * np.clip(laut * 1.25 - .035 * k, 0, 1) for k in range(1, 15))  # lauter = mehr Obertöne, wie bei Blech
    return np.tanh(x * .55) + tief(q.normal(size=len(t)), 2400) * .10 * laut


def einsturz():
    t = np.arange(int(2.1 * R)) / R; huell = np.minimum(1, t / .05) * np.exp(-t * 1.7)
    x = tief(q.normal(size=len(t)), 130) * 9 * huell + tief(q.normal(size=len(t)), 900) * 1.1 * huell * (.6 + .4 * np.sin(2 * np.pi * 9 * t))
    for _ in range(46):  # einzelne Steine
        a = int(q.uniform(0, 1.25) ** 1.2 * R); n = int(q.uniform(.05, .16) * R); s = np.arange(n) / R; hz = q.uniform(85, 420)
        x[a:a + n] += (np.sin(2 * np.pi * hz * s * (1 - .8 * s)) * .9 + tief(q.normal(size=n), 2600) * .7) * np.exp(-s * 38) * q.uniform(.25, 1) * np.exp(-a / R * .9)
    return np.tanh(x * .9)


sichern('posaune', horn()); sichern('mauerfall', einsturz())
