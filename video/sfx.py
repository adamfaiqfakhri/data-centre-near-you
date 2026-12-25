"""Makes the film's sound effects from scratch, timed to cues.json. python3 sfx.py out.wav"""
import json, sys, os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
R = 48000
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cues.json')))
rng = np.random.default_rng(7)
mix = np.zeros((int((C['end'] + 1) * R), 2))
def put(t, x, g=1., pan=0.):
    i = int(t * R)
    if i < 0: x, i = x[-i:], 0
    x = x[:len(mix) - i]
    mix[i:i + len(x), 0] += x * g * min(1, 1 - pan); mix[i:i + len(x), 1] += x * g * min(1, 1 + pan)
T = lambda d: np.arange(int(d * R)) / R
band = lambda x, lo, hi, o=2: sosfilt(butter(o, [lo, hi], 'band', fs=R, output='sos'), x)
low = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=R, output='sos'), x)
noise = lambda d: rng.standard_normal(int(d * R))
def sweep(d, f0, f1, shape=2.):
    k = np.linspace(0, 1, int(d * R)) ** (1 / shape)
    return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** k) / R)
def whoosh(d, lo=250, hi=2400, peak=.55):
    """Noise through a moving filter: three bands cross-faded as it passes."""
    t = np.linspace(0, 1, int(d * R)); n = noise(d); env = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6)
    fs = np.geomspace(lo, hi, 4); pos = np.where(t < peak, t / peak, (1 - t) / (1 - peak)) * 3
    return env * sum(band(n, f * .7, f * 1.4) * np.clip(1 - abs(pos - i), 0, 1) for i, f in enumerate(fs))
def boom(d=2.6, f0=95, f1=30):
    t = T(d); return np.tanh(1.8 * sweep(d, f0, f1, 5) * np.exp(-t * 1.7)) + .35 * low(noise(d), 260) * np.exp(-t * 3) * 3
def pop(f, d=.09):
    t = T(d); return sweep(d, f * 1.5, f, 6) * np.exp(-t * 55)
def thud(f=70, d=.5):
    t = T(d); return sweep(d, f * 2, f, 6) * np.exp(-t * 9) + .5 * band(noise(d), 300, 1400) * np.exp(-t * 45)

B = C['q'] + 2.5
# morning: soft air and a few birds
t = T(B + 2.5); put(0, band(noise(B + 2.5), 200, 900) * np.minimum(1, t) * np.clip((B + 2 - t) / 2, 0, 1), .018)
for s, f, p in [(.15, 3400, -.5), (.42, 3900, -.4), (1.3, 3100, .5), (1.52, 3600, .55), (2.2, 4200, -.2)]:
    k = T(.13); put(s, np.sin(2 * np.pi * (f * k + 260 * np.sin(2 * np.pi * 14 * k) / 14)) * np.hanning(len(k)), .035, p)
# it comes up out of the ground
d = 1.7; k = np.linspace(0, 1, int(d * R)); put(B - 1.5, low(noise(d), 110, 4) * k ** 2 * 6, .30)
put(B, boom(3.2), .85); put(B + .05, band(noise(1.8), 500, 3800) * np.exp(-T(1.8) * 3.2), .10)
for i in range(26): put(B + .1 + rng.random() * 1.3, thud(rng.uniform(140, 420), .16), .07, rng.uniform(-.7, .7))
put(B + .5, whoosh(1.4, 700, 5200, .3), .10)                     # steam
# camera moves
for s, d, g, lo, hi in [(C['q'] + 4.3, 3.6, .34, 160, 1900), (C['johor'] - 1.0, 2.2, .36, 220, 2800), (C['water'] - .5, 1.6, .22, 250, 1800), (C['worry'] - .3, 1.9, .24, 120, 900),
                        (C['states'] - .4, 1.5, .30, 160, 1700), (C['selangor'] - .6, 1.0, .30, 250, 2600), (C['melaka'] - .55, .95, .30, 300, 3000), (C['sarawak'] - .6, 1.0, .36, 250, 3200),
                        (C['sabah'] - .6, 1.0, .34, 250, 3000), (C['guide'] - .1, 2.2, .34, 160, 2200)]: put(s, whoosh(d, lo, hi), g)
# state names on the map, then homes
for i in range(14): put(C['map'] + .7 + i * .075, pop(620 + 55 * (i % 7)), .07, -.6 + i * .09)
for i in range(150): put(C['johor'] + 1.0 + rng.random() ** .8 * 1.1, pop(rng.choice([740, 880, 990, 1175, 1320]), .05), .022, rng.uniform(-.2, .8))
for i in range(60): put(C['homes'] - .9 + 2.6 * (i / 60), pop(330 * 2 ** (i / 30), .07), .055, .2 + .3 * np.sin(i))
put(C['homes'] - 1.0, thud(120, .2), .16)
# water in, water out
def water(d, up):
    x = band(noise(d), 350, 1500) * .6; n = len(x)
    for _ in range(int(d * 30)):
        j = int(rng.random() * n * .92); f = rng.uniform(380, 900); b = sweep(.07, f, f * (1.6 if up else .6)) * np.hanning(int(.07 * R)); b = b[:n - j]; x[j:j + len(b)] += b * .9
    return x * np.minimum(1, np.minimum(T(d) * 5, (d - T(d)) * 2.5))
put(C['water'] - .45, thud(85, .5), .30); put(C['water'] - .3, thud(95, .5), .24); put(C['water'] + .65, water(2.5, 1), .11, .2); put(C['liquid'] + 3.2, water(1.5, 0), .10, .3)
d = C['design'] - C['worry']; put(C['worry'], low(noise(d), 75, 4) * np.hanning(int(d * R)) * 5, .20)   # low unease
# roof off, coolant in, roof on
put(C['liquid'] - .75, thud(60, .7), .42); put(C['liquid'] - .7, whoosh(1.2, 300, 3600, .4), .30)
for i in range(16): put(C['liquid'] + .5 + i * .035, pop(420 * 2 ** (i / 12), .1), .085, -.5 + i / 16)
t = T(3.0); put(C['liquid'] + .9, np.sin(2 * np.pi * 110 * t) * np.sin(2 * np.pi * 3 * t) ** 2 * np.hanning(len(t)), .05)
put(C['still'] - 1.6, whoosh(.95, 300, 2600, .8), .22); put(C['still'] - .72, thud(55, .8), .55)
for i in range(60): put(C['jobs'] + .15 + i * .026, pop(rng.uniform(520, 760), .05), .035, rng.uniform(0, .7))
# each state lands on its cue, then every light comes on
for k in ['selangor', 'melaka', 'sarawak', 'sabah']: put(C[k] + .02, boom(1.5, 85, 38), .55)
for i in range(40): put(C['guide'] + .1 + i * .035, pop(880 * 2 ** (rng.integers(0, 12) / 12), .25), .022, rng.uniform(-.8, .8))
put(C['guide'] + 1.3, boom(3.0, 70, 34), .45); put(C['tap'], pop(900, .12), .16); put(C['tap'] + .05, thud(150, .15), .10)
mix = np.tanh(mix * 1.1); mix[-R // 2:] *= np.linspace(1, 0, R // 2)[:, None]
wavfile.write(sys.argv[1], R, (mix / max(1, abs(mix).max()) * 32000).astype(np.int16)); print('peak', abs(mix).max().round(2), 'seconds', len(mix) / R)
