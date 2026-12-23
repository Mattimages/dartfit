"""How far from the balance point can two fingers still hold a dart? Same throwers as balance.py; what counts is
in how many of their throws the dart turns more than 45 degrees off its path before it reaches the board.
python3 reach.py [throwers] [throws]"""
import sys
from multiprocessing import Pool
import numpy as np
from lib import dart, throws
from balance import FINGERS, LENGTH, noise_of, real, thrower

OFF = [0, 2, 4, 6, 8, 10, 12]  # mm from the balance point to the middle of the grip


def one(a):
    seed, count, pinch = a
    rng = np.random.default_rng(seed)
    while True:
        h, lead, late = thrower(rng)
        if real(h, lead, late):
            break
    if pinch:
        h.pinch = pinch
    n = noise_of(rng, h, late, count)
    d, _ = dart(length=LENGTH)
    out = []
    for f in (1, 2):
        for side in (1, -1):
            for off in OFF:
                o = throws(d, h, np.array(FINGERS[f]) / 1000, lead[: f + 1], side * off / 1000, n)
                out.append((np.abs(np.degrees(o[:, 1] - o[:, 2])) > 45).mean())
    return np.array(out).reshape(2, 2, -1)


if __name__ == '__main__':
    n, count = int((sys.argv + ['100'])[1]), int((sys.argv + ['', '40'])[2])
    for pinch in (0, 3, 6, 10, 15):
        with Pool() as pool:
            r = np.array(pool.map(one, [(5000 + i, count, pinch) for i in range(n)]))
        print(f'pinch {pinch or "1.5-6"} N;', 'mm from the balance point:', *OFF)
        for f in (0, 1):
            for s, name in enumerate(('nearer the point', 'nearer the flight')):
                print(f'   {f+2} fingers, {name:18s}', ' '.join(f'{100*x:4.0f}%' for x in r[:, f, s].mean(0)))
