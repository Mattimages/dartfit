"""
Who is better off with which balance? Many made-up throwers, nine barrels that differ only in where their
metal sits, held at the front, in the middle and at the back with two, three and four fingers. What counts is
how much the height at the board varies from throw to throw: a dart that always lands two centimetres too low
is a matter of aiming.  python3 balance.py [throwers] [throws] [out.npz]
"""
import sys
from multiprocessing import Pool
import numpy as np
from lib import Hand, dart, throws

LENGTH = 48.0
BALANCE = np.array([0.41, 0.44, 0.47, 0.50, 0.53, 0.56, 0.59])
# Where the fingers of a usual hand lie (packages/engine/src/hold.ts): from the middle of the grip, mm, + to the point.
FINGERS = {1: [0.0], 2: [-7.1, 7.1], 3: [-14.3, 0.1, 14.3]}
HALF = {1: 8.4, 2: 14.2, 3: 21.0}
HOLD = ('front', 'middle', 'rear')


def middle(hold, fingers):
    start = {'front': 0.08, 'middle': 0.5, 'rear': 0.92}[hold] * LENGTH
    return start + HALF[fingers] if hold == 'front' else start - HALF[fingers] if hold == 'rear' else start


def thrower(rng):
    """Everything about a thrower that isn't measured well is drawn from a wide range on purpose, but only
    throwers who throw like real people stay: see `real`."""
    r = np.radians
    u = rng.uniform
    v, gamma = u(5.4, 7.0), r(u(14, 19))
    k = 1000 * np.exp(u(np.log(0.4), np.log(3)))
    h = Hand(v, u(0, 50), u(0.5, 0.7), gamma, gamma + r(u(-1, 7)), r(-u(260, 560)), k, u(0.5, 4), k * u(0.5, 1),
             u(0.5, 1.2), u(1.5, 6), u(2e-3, 3e-3), u(0.3, 1.5))
    lead = np.concatenate([[u(-3e-3, 3e-3)], u(-2e-3, 2e-3, 3)])
    return h, lead, u(0.5e-3, 2.4e-3)


def noise_of(rng, h, late, count):
    z = rng.standard_normal((count, 7))
    return z * np.array([late] * 4 + [0.1, abs(h.omega) * 0.1, np.radians(1)])


def real(h, lead, late):
    """With a plain dart: most throws within a hand's breadth, and the nose dropping about as fast at release as
    in the 225 filmed throws of James & Potts (2018; median 412 degrees a second)."""
    d, cog = dart(length=LENGTH)
    o = throws(d, h, np.array(FINGERS[2]) / 1000, lead[:3], (cog - LENGTH / 2) / 1000, noise_of(np.random.default_rng(1), h, late, 60))
    turn = np.degrees(o[:, 3]).mean()
    return 0.010 < o[:, 0].std() < 0.060 and -700 < turn < -150


def one(seed_n):
    seed, count = seed_n
    rng = np.random.default_rng(seed)
    while True:
        h, lead, late = thrower(rng)
        if real(h, lead, late):
            break
    noise = noise_of(rng, h, late, count)
    out = np.zeros((3, 3, len(BALANCE), 4))
    for f in (1, 2, 3):
        for p, hold in enumerate(HOLD):
            for b, share in enumerate(BALANCE):
                d, cog = dart(length=LENGTH, balance=share)
                grip = (cog - middle(hold, f)) / 1000  # balance point → middle of the grip, + to the point
                o = throws(d, h, np.array(FINGERS[f]) / 1000, lead[: f + 1], grip, noise)
                hit = o[:, 0]
                out[f - 1, p, b] = [1000 * hit.std(), np.degrees(o[:, 3]).std(), np.degrees(o[:, 1] - o[:, 2]).std(), np.degrees(o[:, 3]).mean()]
    return out


if __name__ == '__main__':
    n, count = int((sys.argv + ['80'])[1]), int((sys.argv + ['', '160'])[2])
    with Pool() as pool:
        res = np.array(pool.map(one, [(1000 + i, count) for i in range(n)], chunksize=1))
    np.savez(sys.argv[3] if len(sys.argv) > 3 else 'balance.npz', res=res, balance=BALANCE)
    _, cog = zip(*[dart(length=LENGTH, balance=b) for b in BALANCE])
    print('barrel balance ', '  '.join(f'{100*b:5.0f}%' for b in BALANCE))
    for f in (1, 2, 3):
        for p, hold in enumerate(HOLD):
            sd = res[:, f - 1, p, :, 0]
            turn = res[:, f - 1, p, :, 2]
            rel = np.median(sd / sd[:, [3]], 0)
            print(f'{f+1} fingers {hold:6s}', '  '.join(f'{x:5.2f} ' for x in rel), f'| spread {np.median(sd[:,3]):.0f} mm | angle in the board, front (44%) against back (56%): {np.median(turn[:,1]):.1f}° {np.median(turn[:,5]):.1f}°')
