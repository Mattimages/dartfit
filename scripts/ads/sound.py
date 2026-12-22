"""The sound of an ad: a small hand-made band and paper noises, all worked out here, so nothing is licensed.

python3 sound.py score.json out.wav   (score.json comes from render.mjs: seconds, rows, music, cues)
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, sosfilt

SR = 48000
rng = np.random.default_rng(7)


def secs(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def band(x, lo, hi):
    if lo and hi:
        sos = butter(2, [lo, hi], 'band', fs=SR, output='sos')
    elif lo:
        sos = butter(2, lo, 'high', fs=SR, output='sos')
    else:
        sos = butter(2, hi, 'low', fs=SR, output='sos')
    return sosfilt(sos, x)


def swell(n, attack, release):
    """0 → 1 → 0 over n samples, with the given parts of it spent rising and falling."""
    k = np.linspace(0, 1, n)
    return np.minimum(1, k / attack) * np.minimum(1, (1 - k) / release)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def tone(freqs, amp=1.0):
    """A sine that follows a list of frequencies, one per sample."""
    return amp * np.sin(2 * np.pi * np.cumsum(freqs) / SR)


# --- instruments ---------------------------------------------------------------------------------------


def pluck(midi, d=0.9, ring=0.994, soft=0.5):
    """A plucked string (Karplus-Strong), tuned between samples."""
    f = hz(midi)
    period = SR / f - soft
    whole, part = int(period), period - int(period)
    x = np.zeros(int(d * SR))
    burst = rng.uniform(-1, 1, whole)
    x[:whole] = np.convolve(burst, [0.25, 0.5, 0.25], 'same')
    loop = np.convolve([1 - soft, soft], [1 - part, part]) * ring
    a = np.zeros(whole + 3)
    a[0] = 1
    a[whole:whole + 3] -= loop
    y = lfilter([1], a, x)
    n = len(y)
    y *= np.minimum(1, (n - np.arange(n)) / (0.04 * SR))
    return y / (np.abs(y).max() + 1e-9)


def bass(midi, d=0.5):
    t = secs(d)
    f = hz(midi)
    y = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return y * np.minimum(1, t / 0.006) * np.exp(-t * 4.5) * np.minimum(1, (d - t) / 0.03)


def tuba(midi, d=0.32):
    t = secs(d)
    f = hz(midi)
    y = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in range(1, 7))
    return y * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.06) * (0.6 + 0.4 * np.exp(-t * 6))


def whistle(midi, d, slide=0.0):
    t = secs(d)
    f = hz(midi) * 2 ** (slide * np.exp(-t * 28) / 12) * (1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.25))
    y = tone(f) + 0.06 * tone(f * 2) + 0.05 * band(noise(d), 1500, 5000)[:len(t)]
    return y * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.05)


def squeeze(notes, d):
    """A squeezebox: two reeds per note, a hair apart."""
    t = secs(d)
    y = np.zeros(len(t))
    for m in notes:
        for off in (0.997, 1.003):
            f = hz(m) * off
            y += sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3, 4, 5))
    return y / len(notes) / 3 * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.04)


def bell(midi, d=1.0):
    t = secs(d)
    f = hz(midi)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + 0.22 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16)) * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.05)


def stomp():
    t = secs(0.26)
    return tone(46 + 85 * np.exp(-t * 38)) * np.exp(-t * 15) + 0.25 * band(noise(0.26), None, 500) * np.exp(-t * 45)


def clap():
    t = secs(0.2)
    env = sum(np.exp(-np.maximum(0, t - o) * 160) * (t >= o) for o in (0, 0.011, 0.021)) * 0.5 + np.exp(-t * 26) * 0.4
    return band(noise(0.2), 900, 3200) * env


def shake(d=0.07):
    t = secs(d)
    return band(noise(d), 5500, None) * np.sin(np.pi * t / d) ** 2


def snare(d=0.13):
    t = secs(d)
    return band(noise(d), 1200, 7000) * np.exp(-t * 30) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40)


def sleigh():
    t = secs(0.22)
    y = sum(np.sin(2 * np.pi * f * t + p) for f, p in ((4100, 0), (5230, 1), (6370, 2), (7450, 3)))
    return y * np.exp(-t * 20) * 0.3 + 0.3 * shake(0.22)


# --- paper noises and other small sounds, one per cue ---------------------------------------------------


def thunk(low=95, bright=0.5):
    t = secs(0.3)
    y = tone(low + 130 * np.exp(-t * 70)) * np.exp(-t * 22)
    return y + bright * band(noise(0.3), 700, 4200) * np.exp(-t * 90)


def rustle(d, grains, lo=1400, hi=8500):
    n = int(d * SR)
    env = np.zeros(n)
    for at in np.sort(rng.uniform(0, 0.85, grains)):
        i = int(at * n)
        tail = np.exp(-np.arange(n - i) / SR * rng.uniform(60, 160)) * rng.uniform(0.3, 1)
        env[i:] += tail
    return band(noise(d), lo, hi) * env


def swoosh(d, lo, hi):
    n = int(d * SR)
    x = noise(d)
    k = np.linspace(0, 1, n)
    low, high = band(x, lo, lo * 3), band(x, hi / 2, hi)
    return (low * (1 - k) + high * k) * np.sin(np.pi * k) ** 1.6


def voice(shape, vowels=(500, 1000), rough=0.0):
    """Someone behind a wall of paper: a buzz through two formants. `shape` = frequency per sample."""
    ph = np.cumsum(shape * (1 + rough * band(rng.standard_normal(len(shape)), None, 60))) / SR
    buzz = 2 * (ph % 1) - 1
    y = band(buzz, vowels[0] * 0.75, vowels[0] * 1.3) + 0.6 * band(buzz, vowels[1] * 0.85, vowels[1] * 1.2)
    return y


def crowd(d, bright=1.0):
    y = band(noise(d), 350, 1300) + 0.5 * bright * band(noise(d), 1300, 3000)
    n = len(y)
    wob = 1 + 0.35 * band(noise(d), None, 7)[:n] / 0.02 * 0.02
    for _ in range(10):
        a, dd = rng.uniform(0, d * 0.6), rng.uniform(0.2, 0.5)
        f = rng.uniform(260, 520)
        v = voice(np.linspace(f, f * rng.uniform(0.9, 1.35), int(dd * SR)), (rng.uniform(600, 850), rng.uniform(1100, 1500)))
        i = int(a * SR)
        v = v[:n - i]
        y[i:i + len(v)] += 0.8 * v * swell(len(v), 0.2, 0.5)
    return y * wob * swell(n, 0.12, 0.55)


# How loud each one is at its loudest moment (the band plays at about 0.12).
LOUD = {'thunk': 0.34, 'slam': 0.4, 'cheer': 0.2, 'crowd': 0.17, 'tada': 0.24, 'boing': 0.2, 'whee': 0.16, 'creak': 0.16, 'bla': 0.24, 'hmm': 0.24, 'grunt': 0.26,
        'clink': 0.2, 'ding': 0.22, 'scan': 0.14, 'rattle': 0.24, 'poof': 0.2, 'swish': 0.13, 'whoosh': 0.12, 'drop': 0.2, 'slip': 0.16, 'grab': 0.13, 'paper': 0.13,
        'pencil': 0.1, 'flicker': 0.12, 'tap': 0.13, 'tick': 0.1}


def level_of(x):
    w = int(0.05 * SR)
    return max(np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, max(1, len(x) - w), w // 2))


def effect(name):
    x = fx(name)
    return x * LOUD[name] / level_of(x)


def fx(name):
    r = rng.uniform
    if name == 'drop':
        t = secs(0.16)
        return 0.5 * thunk(120, 0.7)[:len(t)]
    if name == 'tap':
        t = secs(0.09)
        return 0.55 * (np.sin(2 * np.pi * r(620, 760) * t) * np.exp(-t * 70) + 0.5 * band(noise(0.09), 1500, 6000) * np.exp(-t * 110))
    if name == 'grab':
        return 0.42 * rustle(0.22, 7) + 0.25 * np.pad(thunk(140, 0.3), (0, 0))[:int(0.22 * SR)]
    if name == 'swish':
        return 0.75 * swoosh(0.26, 700, 5200)
    if name == 'whoosh':
        return 0.6 * swoosh(0.5, 300, 3600)
    if name == 'pencil':
        t = secs(0.62)
        return 0.4 * band(noise(0.62), 2200, 7000) * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * t)) * swell(len(t), 0.08, 0.15)
    if name == 'poof':
        t = secs(0.35)
        return 0.7 * band(noise(0.35), 180, 1600) * np.exp(-t * 13) * np.minimum(1, t / 0.01) + 0.22 * np.pad(bell(88, 0.3), (0, len(t) - int(0.3 * SR)))
    if name == 'thunk':
        return 1.0 * thunk()
    if name == 'slam':
        a = np.pad(thunk(62, 0.6) * 1.4, (0, int(0.45 * SR)))
        c = fx('clink')
        a[:len(c)] += 0.8 * c[:len(a)]
        return a
    if name in ('cheer', 'crowd'):
        return (0.5 if name == 'cheer' else 0.42) * crowd(1.5 if name == 'cheer' else 2.0)
    if name == 'creak':
        d = 0.8
        t = secs(d)
        f = 34 + 26 * np.sin(np.pi * t / d) + 6 * np.sin(2 * np.pi * 3 * t)
        ticks = np.diff(np.floor(np.cumsum(f) / SR), prepend=0) > 0
        return 2.6 * band(ticks * 1.0, 500, 1900) * swell(len(t), 0.1, 0.2)
    if name == 'flicker':
        t = secs(0.24)
        return 0.32 * band(np.sign(np.sin(2 * np.pi * 100 * t)), 700, 5000) * (np.sin(2 * np.pi * 17 * t) > 0) + 0.2 * np.pad(fx('tap'), (0, len(t) - int(0.09 * SR)))
    if name == 'slip':
        t = secs(0.38)
        return 0.34 * tone(900 * np.exp(-t * 4.2) + 120) * swell(len(t), 0.05, 0.3)
    if name == 'bla':
        out = np.zeros(int(0.19 * SR))
        n = len(out)
        f = r(165, 230) * np.linspace(1.1, 0.88, n)
        return 1.5 * voice(f, (r(640, 760), r(1080, 1250)), 0.4) * swell(n, 0.16, 0.45)
    if name == 'hmm':
        n = int(0.62 * SR)
        k = np.linspace(0, 1, n)
        return 1.5 * voice(118 + 46 * k ** 2, (260, 900), 0.3) * swell(n, 0.12, 0.3)
    if name == 'grunt':
        n = int(0.34 * SR)
        k = np.linspace(0, 1, n)
        return 1.9 * voice(122 - 34 * k, (420, 950), 0.6) * swell(n, 0.1, 0.5)
    if name == 'clink':
        return 0.42 * (bell(91, 0.5) + 0.6 * bell(98, 0.5))
    if name == 'ding':
        a = np.pad(bell(84, 1.1), (0, int(0.11 * SR)))
        b = np.pad(bell(91, 1.1), (int(0.11 * SR), 0))
        n = min(len(a), len(b))
        return 0.5 * (a[:n] + b[:n])
    if name == 'scan':
        out = np.zeros(int(0.55 * SR))
        for q, m in enumerate((76, 79, 83, 86, 88)):
            v = pluck(m, 0.16, 0.985)
            i = int(q * 0.085 * SR)
            out[i:i + len(v)] += 0.34 * v[:len(out) - i]
        return out
    if name == 'whee':
        t = secs(0.75)
        return 0.36 * tone(520 + 1500 * (t / 0.75) ** 0.7 + 22 * np.sin(2 * np.pi * 8 * t)) * swell(len(t), 0.05, 0.3)
    if name == 'tada':
        out = np.zeros(int(1.2 * SR))
        for at, notes, d in ((0, (67, 71, 74), 0.13), (0.17, (72, 76, 79, 84), 0.85)):
            v = squeeze(notes, d)
            v = v * np.linspace(1, 0.35, len(v))
            i = int(at * SR)
            out[i:i + len(v)] += 0.6 * v
        return out
    if name == 'tick':
        t = secs(0.05)
        return 0.4 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 130)
    if name == 'paper':
        return 0.6 * rustle(0.45, 16)
    if name == 'rattle':
        out = np.zeros(int(0.5 * SR))
        for q in range(6):
            v = thunk(r(150, 210), 0.5)[:int(0.12 * SR)] * r(0.3, 0.55)
            i = int((q * 0.07 + r(0, 0.02)) * SR)
            out[i:i + len(v)] += v
        return out
    if name == 'boing':
        t = secs(0.5)
        return 0.42 * tone(210 + 90 * np.sin(2 * np.pi * (9 - 5 * t) * t) * np.exp(-t * 5) + 110 * t) * np.exp(-t * 5)
    raise SystemExit(f'no sound for "{name}"')


# --- the tunes ------------------------------------------------------------------------------------------
# A chord per bar and a melody of (beat, midi note, length in beats); all but the Christmas one are our own.

# Of each chord: the notes the strings play, and the root and the other note the bass goes between.
C, F, G, AM = ((60, 64, 67), 48, 43), ((60, 65, 69), 53, 48), ((59, 62, 67), 43, 50), ((57, 60, 64), 45, 52)
DM, D7, G7 = ((57, 62, 65), 50, 45), ((57, 60, 66), 50, 45), ((59, 65, 67), 43, 50)
TUNES = {
    'stroll': dict(bpm=112, beats=4, chords=[C, AM, F, G], lead='whistle', tune=[
        (0, 79, .9), (1, 76, .45), (1.5, 79, .45), (2, 84, 1.4), (4, 83, .45), (4.5, 81, .45), (5, 76, 1.4),
        (8, 77, .9), (9, 81, .45), (9.5, 77, .45), (10, 72, 1.4), (12, 74, .45), (12.5, 76, .45), (13, 77, .45), (13.5, 79, .45), (14, 74, 1.4)]),
    'pub': dict(bpm=132, beats=4, chords=[C, F, C, G7], lead='squeeze', tune=[
        (0, 72, .45), (.5, 74, .45), (1, 76, .9), (2, 79, .9), (3, 76, .9), (4, 77, .45), (4.5, 76, .45), (5, 77, .9), (6, 81, 1.6),
        (8, 79, .45), (8.5, 77, .45), (9, 76, .9), (10, 72, .9), (11, 76, .9), (12, 74, .45), (12.5, 76, .45), (13, 74, .9), (14, 71, 1.6)]),
    'march': dict(bpm=116, beats=4, chords=[C, G7, AM, F], lead='whistle', tune=[
        (0, 72, .7), (.75, 72, .2), (1, 76, .9), (2, 79, .9), (3, 76, .9), (4, 77, .7), (4.75, 76, .2), (5, 74, .9), (6, 71, 1.6),
        (8, 72, .7), (8.75, 74, .2), (9, 76, .9), (10, 81, .9), (11, 79, .9), (12, 77, .7), (12.75, 76, .2), (13, 77, .9), (14, 81, 1.6)]),
    'waltz': dict(bpm=150, beats=3, chords=[C, C, F, C, AM, DM, G7, C], lead='bell', tune=[
        (0, 76, 1), (1, 79, 1), (2, 84, 1), (3, 83, 2), (5, 79, 1), (6, 81, 1), (7, 77, 1), (8, 81, 1), (9, 79, 3),
        (12, 76, 1), (13, 72, 1), (14, 76, 1), (15, 77, 2), (17, 74, 1), (18, 71, 1), (19, 74, 1), (20, 77, 1), (21, 76, 3)]),
    # "Jingle Bells", James Pierpont, 1857.
    'jingle': dict(bpm=176, beats=4, chords=[C, C, C, C, F, C, D7, G7], lead='bell', tune=[
        (0, 76, 1), (1, 76, 1), (2, 76, 2), (4, 76, 1), (5, 76, 1), (6, 76, 2), (8, 76, 1), (9, 79, 1), (10, 72, 1.5), (11.5, 74, .5), (12, 76, 4),
        (16, 77, 1), (17, 77, 1), (18, 77, 1.5), (19.5, 77, .5), (20, 77, 1), (21, 76, 1), (22, 76, 1), (23, 76, .5), (23.5, 76, .5),
        (24, 76, 1), (25, 74, 1), (26, 74, 1), (27, 76, 1), (28, 74, 2), (30, 79, 2)]),
}


def add(mix, y, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0:
        y, i = y[-i:], 0
    y = y[:max(0, len(mix) - i)]
    mix[i:i + len(y)] += gain * y


def band_plays(name, seconds, last, hush):
    """The tune, at a tempo that lands a bar line exactly on the last scene, and a closing chord."""
    t = TUNES[name]
    mix = np.zeros(int((seconds + 0.01) * SR))
    per = t['beats']
    bars = max(1, round(last * t['bpm'] / 60 / per))
    beat = last / (bars * per)
    total = int(np.floor((seconds - 1.15) / beat / per)) * per
    quiet = lambda at: any(a - 0.02 <= at < b - 0.02 for a, b in hush)
    cache = {}

    def once(key, make):
        if key not in cache:
            cache[key] = make()
        return cache[key]

    def play(at, y, gain):
        if not quiet(at * beat):
            add(mix, y, at * beat + rng.uniform(-0.004, 0.004), gain * rng.uniform(0.9, 1.05))

    for b in range(total):
        chord, root, other = t['chords'][(b // per) % len(t['chords'])]
        pos = b % per
        low = root if pos == 0 else other
        strum = lambda at, g, up=False: [play(at + q * 0.02, once(('p', m), lambda: pluck(m + 12, 0.7, 0.991)), g) for q, m in enumerate(chord[::-1] if up else chord)]
        if name == 'waltz':
            if pos == 0:
                play(b, once(('b', root), lambda: bass(root, 0.6)), 0.5)
            else:
                strum(b, 0.13)
        elif name == 'march':
            if pos % 2 == 0:
                play(b, once(('t', low), lambda: tuba(low)), 0.36)
                play(b, once('stomp', stomp), 0.4)
            else:
                strum(b, 0.12)
                play(b, snare(), 0.16)
            if pos == 3:
                for q in (0.25, 0.5, 0.75):
                    play(b + q, snare(), 0.07 + q * 0.05)
        elif name == 'pub':
            if pos % 2 == 0:
                play(b, once(('b', low), lambda: bass(low, 0.4)), 0.42)
                play(b, once('stomp', stomp), 0.5)
            else:
                play(b, clap(), 0.36)
                strum(b, 0.13)
            strum(b + 0.5, 0.09, True)
        elif name == 'jingle':
            if pos % 2 == 0:
                play(b, once(('b', low), lambda: bass(low, 0.35)), 0.42)
            else:
                strum(b, 0.12)
            play(b, sleigh(), 0.2 if pos % 2 == 0 else 0.13)
        else:
            if pos % 2 == 0:
                play(b, once(('b', low), lambda: bass(low, 0.5)), 0.42)
                play(b, once('stomp', stomp), 0.3)
            else:
                play(b, clap(), 0.2)
            strum(b, 0.12)
            strum(b + 0.5, 0.1, True)
            play(b + 0.5, shake(), 0.12)

    size = per * len(t['chords'])
    # A short ad begins with the band alone for half a tune's bar count at most: the first bar sets the pace.
    for start in range(0, total, size):
        for at, m, d in t['tune']:
            b = start + at
            if b >= total:
                break
            if t['lead'] == 'whistle':
                play(b, whistle(m, d * beat * 0.95, -1.5 if at % 4 == 0 else 0), 0.13)
            elif t['lead'] == 'squeeze':
                play(b, squeeze((m, m + 12), d * beat * 0.9), 0.17)
            else:
                play(b, bell(m + 12 if name == 'jingle' else m, 0.9), 0.2)

    # The end: one chord that rings out while the address is still on screen.
    for q, m in enumerate((48, 60, 64, 67, 72)):
        add(mix, pluck(m, max(1.1, seconds - total * beat), 0.998), total * beat + q * 0.022, 0.24)
    add(mix, bass(36 + 12, 1.1), total * beat, 0.42)
    fade = int(0.25 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)
    return mix


def room(x):
    """A small living room."""
    n = int(0.34 * SR)
    out = []
    for seed in (1, 2):
        g = np.random.default_rng(seed)
        ir = g.standard_normal(n) * np.exp(-np.arange(n) / SR * 17)
        ir = band(ir, 250, 5200)
        ir /= np.sqrt((ir ** 2).sum())
        size = len(x) + n
        out.append(np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:len(x)])
    return np.stack(out, 1)


def main(score_file, wav):
    score = json.load(open(score_file))
    rows, seconds = score['rows'], score['seconds']
    hush = [(r['at'], r['at'] + r['d']) for r in rows if r['i'] in score['music']['hush']]
    music = band_plays(score['music']['name'], seconds, rows[-1]['at'], hush)
    effects = np.zeros(len(music))
    for c in score['cues']:
        add(effects, effect(c['name']), c['t'])
    # The band steps back for a moment whenever something happens.
    level = np.sqrt(np.maximum(0, lfilter([0.0004], [1, -0.9996], effects ** 2)))
    music *= 1 - 0.45 * np.clip(level / 0.12, 0, 1)
    dry = 0.62 * music + 0.7 * effects
    mix = np.stack([dry, dry], 1) + 0.16 * room(dry)
    mix = np.tanh(mix / np.abs(mix).max() * 1.5) / np.tanh(1.5) * 0.85
    wavfile.write(wav, SR, (mix * 32767).astype(np.int16))


if __name__ == '__main__':
    main(*sys.argv[1:])
