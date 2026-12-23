"""The simulation (throw.c) from Python, and darts made of their parts."""
import ctypes, os, subprocess, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
_so = os.path.join(tempfile.gettempdir(), 'dartfit-throw.so')
if not os.path.exists(_so) or os.path.getmtime(_so) < os.path.getmtime(HERE + '/throw.c'):
    subprocess.run(['cc', '-O3', '-ffast-math', '-fno-finite-math-only', '-shared', '-fPIC', '-o', _so, HERE + '/throw.c', '-lm'], check=True)
C = ctypes.CDLL(_so)
D = ctypes.c_double


class Dart(ctypes.Structure):
    _fields_ = [(n, D) for n in ('m', 'I', 'ac', 'S', 'cna', 'cd', 'r', 'tip')]


class Hand(ctypes.Structure):
    _fields_ = [(n, D) for n in ('v', 'a', 'R', 'gamma', 'psi', 'omega', 'k', 'c', 'kt', 'mu', 'pinch', 'pad', 'open')]


C.release.restype = D
_p = lambda a: a.ctypes.data_as(ctypes.POINTER(D))

# James & Potts 2018 (Sports Engineering): the flight they measured the throws with.
FIN = dict(S=15.55e-4, cna=1.69)


def dart(barrel_g=23.0, length=48.0, balance=0.5, diameter=6.8, stem=44.7, cd=0.25, fin=FIN):
    """balance: the barrel's own balance point as a share of its length. Metal shifted evenly along it.
    Returns the dart, and its balance point in mm from the front of the barrel."""
    g = 6 * (balance - 0.5)
    x = (np.arange(400) + 0.5) / 400 * length
    w = 1 + g * (2 * x / length - 1)
    parts = [(barrel_g - 1.4) * w / w.sum(), x], [np.full(20, 1.0 / 20), -32 * 0.84 * (np.arange(20) + 0.5) / 20], \
        [np.full(20, 0.4 / 20), 11 * (np.arange(20) + 0.5) / 20], \
        [np.full(40, 0.6 / 40), length + stem * (np.arange(40) + 0.5) / 40], \
        [np.full(40, 1.2 / 40), length + stem - 17.6 + 50.3 * (0.12 + 0.88 * (np.arange(40) + 0.5) / 40)]
    m = np.concatenate([p[0] for p in parts])
    at = np.concatenate([p[1] for p in parts])
    cog = (m * at).sum() / m.sum()
    inertia = (m * (at - cog) ** 2).sum()
    # Where the air pushes: 17.5 mm into the fin.
    ac = length + stem - 17.6 + 17.5 - cog
    return Dart(m.sum() / 1000, inertia * 1e-9, ac / 1000, fin['S'], fin['cna'], cd, diameter / 2000, (cog + 32) / 1000), cog


def fly(d, start, board=2.07, log=False):
    out = np.zeros(4)
    trace = np.full(200, np.nan)
    C.fly(ctypes.byref(d), _p(np.array(start, float)), D(board), _p(out), _p(trace) if log else None)
    return out, trace


def throws(d, h, at, lead, grip, noise, board=2.07):
    out = np.zeros((len(noise), 5))
    noise = np.ascontiguousarray(noise)
    C.throws(ctypes.byref(d), ctypes.byref(h), len(at), _p(np.array(at, float)), _p(np.array(lead, float)), D(grip),
             D(board), len(noise), _p(noise), _p(out))
    return out
