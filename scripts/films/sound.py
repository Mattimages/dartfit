"""The sound of a film: the ads' band and noises (../ads/sound.py) and what outer space needs on top of that.

python3 sound.py score.json out.wav   (score.json comes from render.mjs: seconds, last, music, cues)
"""
import json
import os
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ads'))
import sound as ads  # noqa: E402
from sound import SR, add, band, bell, clap, hz, noise, pluck, room, secs, shake, snare, stomp, swell, swoosh, thunk, tone, voice, whistle  # noqa: E402

rng = ads.rng

ads.LOUD.update({'stomp': 0.26, 'crash': 0.36, 'moo': 0.2, 'space': 0.13, 'burn': 0.26, 'bubble': 0.13, 'boom': 0.42, 'growl': 0.28, 'snap': 0.26, 'rip': 0.3, 'ufo': 0.13,
                 'beam': 0.14, 'blip': 0.13, 'laser': 0.11, 'rocket': 0.4, 'horn': 0.2, 'riser': 0.2})
small = ads.fx


def fx(name):
    if name == 'stomp':
        return stomp()
    if name == 'crash':
        d = 1.0
        t = secs(d)
        y = band(noise(d), 200, 5000) * np.exp(-t * 7) + 1.2 * np.pad(thunk(60, 0.6), (0, len(t) - int(0.3 * SR)))
        for _ in range(9):
            add(y, thunk(rng.uniform(130, 330), 0.8) * rng.uniform(0.15, 0.4), rng.uniform(0.12, 0.65))
        return y
    if name == 'moo':
        n = int(1.0 * SR)
        k = np.linspace(0, 1, n)
        return voice(128 + 26 * np.sin(np.pi * k ** 0.7) - 14 * k, (330 + 130 * 0, 720), 0.15) * swell(n, 0.12, 0.3)
    if name == 'space':
        d = 2.2
        t = secs(d)
        y = sum(np.sin(2 * np.pi * hz(m) * t * (1 + 0.0009 * i) + i) for i, m in enumerate((57, 64, 69, 76, 83))) / 5
        return (y + 0.25 * band(noise(d), 2500, 9000)) * swell(len(t), 0.35, 0.5)
    if name == 'burn':
        d = 1.9
        t = secs(d)
        return band(noise(d), 90, 1400) * (1 + 0.5 * np.sin(2 * np.pi * 19 * t) * np.sin(2 * np.pi * 7 * t)) * swell(len(t), 0.4, 0.15)
    if name == 'bubble':
        y = np.zeros(int(0.8 * SR))
        for i in range(6):
            t = secs(0.09)
            f = rng.uniform(380, 800)
            add(y, tone(f * (1 + 7 * t)) * np.sin(np.pi * t / 0.09) ** 2, i * 0.1 + rng.uniform(0, 0.05), rng.uniform(0.4, 1))
        return y
    if name == 'boom':
        d = 1.5
        t = secs(d)
        return tone(34 + 60 * np.exp(-t * 14)) * np.exp(-t * 3.2) + 0.35 * band(noise(d), None, 420) * np.exp(-t * 5)
    if name == 'growl':
        n = int(0.75 * SR)
        k = np.linspace(0, 1, n)
        return voice(78 + 22 * np.sin(np.pi * k), (300, 780), 2.2) * swell(n, 0.15, 0.4)
    if name == 'snap':
        t = secs(0.12)
        return band(noise(0.12), 1800, 9000) * np.exp(-t * 90) + 0.6 * np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 120)
    if name == 'rip':
        d = 0.8
        y = ads.rustle(d, 60, 300, 4000)
        c = small('creak')
        y[:len(c)] += 0.5 * c[:len(y)]
        return y
    if name == 'ufo':
        d = 2.6
        t = secs(d)
        return (tone(430 + 150 * np.sin(2 * np.pi * 5.2 * t)) + 0.5 * tone(645 + 220 * np.sin(2 * np.pi * 5.2 * t + 1))) * swell(len(t), 0.25, 0.45)
    if name == 'beam':
        d = 1.5
        t = secs(d)
        return sum(tone(hz(m) * 2 ** (0.5 * t / d)) * (0.6 + 0.4 * np.sin(2 * np.pi * (11 + i) * t)) for i, m in enumerate((64, 71, 76))) * swell(len(t), 0.1, 0.5)
    if name == 'blip':
        t = secs(0.24)
        return (np.sin(2 * np.pi * 988 * t) + 0.3 * np.sin(2 * np.pi * 1976 * t)) * np.exp(-t * 16) * np.minimum(1, t / 0.003)
    if name == 'laser':
        d = 1.0
        t = secs(d)
        return (tone(520 + 700 * t / d) + 0.4 * tone(1040 + 1400 * t / d)) * (0.7 + 0.3 * np.sin(2 * np.pi * 26 * t)) * swell(len(t), 0.08, 0.2)
    if name == 'rocket':
        d = 3.4
        t = secs(d)
        return (band(noise(d), 40, 420) * 1.6 + 0.5 * band(noise(d), 400, 3500)) * (1 + 0.35 * np.sin(2 * np.pi * 13 * t)) * swell(len(t), 0.06, 0.6)
    if name == 'horn':
        t = secs(0.5)
        return sum(np.sin(2 * np.pi * 233 * k * t) / k + np.sin(2 * np.pi * 294 * k * t) / k for k in range(1, 7)) * swell(len(t), 0.05, 0.15)
    if name == 'riser':
        d = 1.1
        t = secs(d)
        return (swoosh(d, 500, 9000)[:len(t)] + 0.4 * tone(220 * 2 ** (2.2 * t / d))) * (t / d) ** 2
    return small(name)


ads.fx = fx


# --- the synthesiser --------------------------------------------------------------------------------------


def saw(midi, d, cut=1400, detune=0.006, fall=3.0):
    """Two saws a hair apart through a filter that closes."""
    t = secs(d)
    f = hz(midi)
    y = sum(2 * ((f * q * t) % 1) - 1 for q in (1 - detune, 1, 1 + detune)) / 3
    bright = lfilter([1 - np.exp(-2 * np.pi * cut / SR)], [1, -np.exp(-2 * np.pi * cut / SR)], y)
    dull = lfilter([1 - np.exp(-2 * np.pi * cut * 0.25 / SR)], [1, -np.exp(-2 * np.pi * cut * 0.25 / SR)], y)
    k = np.exp(-t * fall)
    return (bright * k + dull * (1 - k)) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.03)


def pad(notes, d):
    y = sum(saw(m, d, 1100, 0.009, 0.4) for m in notes) / len(notes)
    return y * swell(len(y), 0.2, 0.3)


def theremin(midi, d, start):
    t = secs(d)
    f = hz(start) + (hz(midi) - hz(start)) * np.minimum(1, t / 0.16) ** 0.7
    f = f * (1 + 0.016 * np.sin(2 * np.pi * 6.2 * t) * np.minimum(1, t / 0.2))
    return (tone(f) + 0.18 * tone(2 * f)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.07)


# Per tune: tempo, a chord per bar (bass note, chord) and a melody of (beat, note, length).
TUNES = {
    'space': dict(bpm=104, chords=[(45, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (40, (56, 59, 64))],
                  tune=[(0, 76, 1.4), (1.5, 72, .45), (2, 69, 1.8), (4, 77, 1.4), (5.5, 76, .45), (6, 72, 1.8), (8, 74, .9), (9, 77, .9), (10, 81, 1.8), (12, 80, 1.4), (13.5, 76, .45), (14, 71, 1.7)]),
    'drive': dict(bpm=128, chords=[(48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (41, (60, 65, 69))],
                  tune=[(0, 79, .9), (1, 76, .45), (1.5, 79, .9), (2.5, 84, 1.4), (4, 83, .9), (5, 79, .45), (5.5, 74, 2.2), (8, 76, .9), (9, 79, .45), (9.5, 84, .9), (10.5, 88, 1.4), (12, 86, .9), (13, 84, .45), (13.5, 81, 2.2)]),
    'night': dict(bpm=112, chords=[(45, (57, 60, 64)), (41, (57, 60, 65)), (48, (55, 60, 64)), (43, (55, 59, 62))],
                  tune=[(0, 76, 1.4), (1.5, 81, .45), (2, 84, 1.9), (4, 83, .9), (5, 81, .9), (6, 76, 1.9), (8, 79, 1.4), (9.5, 84, .45), (10, 83, 1.9), (12, 81, .9), (13, 79, .9), (14, 74, 1.9)]),
}


def synth_plays(name, seconds, last, drop):
    t = TUNES[name]
    mix = np.zeros(int((seconds + 0.01) * SR))
    # A bar line falls on the last scene (or on the moment everything explodes).
    mark = drop or last
    bars = max(1, round(mark * t['bpm'] / 240))
    beat = mark / (bars * 4)
    total = int((seconds - 0.9) / beat / 4) * 4
    kept = {}

    def once(key, make):
        if key not in kept:
            kept[key] = make()
        return kept[key]

    play = lambda b, y, g: add(mix, y, b * beat, g)
    for b in range(total):
        at = b * beat
        low, chord = t['chords'][(b // 4) % 4]
        # Just before the big moment the drums hold their breath.
        breath = drop and drop - 2 * beat - 0.01 <= at < drop - 0.01
        full = not drop or at >= drop - 0.01
        if b % 4 == 0:
            play(b, once(('pad', chord), lambda: pad(chord, 4 * beat * 1.05)), 0.17)
        if not breath:
            if name == 'space':
                if b % 2 == 0:
                    play(b, stomp(), 0.36)
                else:
                    play(b, clap(), 0.2)
                for q, up in ((0, 0), (0.5, 12)):
                    play(b + q, once(('b', low + up), lambda: ads.bass(low + up, 0.35)), 0.36)
                play(b + 0.5, shake(), 0.12)
            else:
                play(b, stomp(), 0.55)
                if b % 2 == 1:
                    play(b, clap(), 0.36)
                    play(b, snare(0.2), 0.2)
                for q in (0, 0.5):
                    play(b + q, once(('s', low, q), lambda: saw(low - 12 + (12 if q else 0), 0.46 * beat, 900, 0.004, 9)), 0.42)
                    play(b + q + 0.25, shake(0.05), 0.1)
        # Quick broken chords on top.
        notes = [*chord, chord[1] + 12]
        for q in range(4):
            m = notes[(b * 4 + q) % 4] + 12
            play(b + q / 4, once(('a', m), lambda: saw(m, 0.3 * beat, 2600, 0.003, 14)), 0.1 if full else 0.065)
    prev = t['tune'][-1][1]
    for start in range(0, total, 16):
        for at, m, d in t['tune']:
            b = start + at
            if b >= total or (drop and b * beat < drop - 0.02):
                continue
            y = theremin(m, d * beat, prev) if name == 'space' else saw(m, d * beat, 3200, 0.007, 2) + 0.3 * tone(np.full(int(d * beat * SR), hz(m)))[:len(secs(d * beat))]
            play(b, y, 0.15 if name == 'space' else 0.2)
            prev = m
    low, chord = t['chords'][0]
    end = seconds - total * beat
    y = pad((*chord, chord[0] + 12), end)
    add(mix, y * np.linspace(1, 0, len(y)), total * beat, 0.3)
    add(mix, stomp(), total * beat, 0.5)
    fade = int(0.2 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)
    return mix


def main(score_file, wav):
    score = json.load(open(score_file))
    name, seconds, last = score['music']['name'], score['seconds'], score['last']
    if name in TUNES:
        music = synth_plays(name, seconds, last, score['music'].get('drop'))
        music *= 0.12 / (np.sqrt((music ** 2).mean()) + 1e-9)
    else:
        music = ads.band_plays(name, seconds, last, [])
    effects = np.zeros(len(music))
    for c in score['cues']:
        add(effects, ads.effect(c['name']), c['t'])
    level = np.sqrt(np.maximum(0, lfilter([0.0004], [1, -0.9996], effects ** 2)))
    music *= 1 - 0.45 * np.clip(level / 0.12, 0, 1)
    dry = 0.62 * music + 0.7 * effects
    mix = np.stack([dry, dry], 1) + 0.16 * room(dry)
    mix = np.tanh(mix / np.abs(mix).max() * 1.5) / np.tanh(1.5) * 0.85
    wavfile.write(wav, SR, (mix * 32767).astype(np.int16))


if __name__ == '__main__':
    main(*sys.argv[1:])
