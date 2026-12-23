"""Does the simulation do what was measured? James & Potts (2018), 225 filmed throws of one dart."""
import numpy as np
from scipy.optimize import curve_fit
from lib import Dart, Hand, FIN, fly, throws, dart
r = np.radians
# Their dart, by their own table: 26.7 g, balance at 48.5 mm, 78 mm ahead of where the air pushes.
theirs = Dart(26.7e-3, 18.1e-6, 78e-3, FIN['S'], FIN['cna'], 0.25, 3.54e-3, 48.5e-3)
def wave(d, v=6.0):
    """Fits a damped sine to the angle between the dart and its path."""
    s = [0, 0, v * np.cos(r(16.5)), v * np.sin(r(16.5)), r(19.4), r(-412)]
    _, a = fly(d, s, board=50, log=True)
    a = a[~np.isnan(a)][:160]
    t = np.arange(len(a)) * 0.005
    f = lambda t, A, z, w, p, b, c: A * np.exp(-z * w * t) * np.sin(w * np.sqrt(1 - z * z) * t + p) + b + c * t
    p, _ = curve_fit(f, t, a, [np.abs(a).max(), 0.1, 15.7, 0, 0, 0], maxfev=20000)
    return 2 * np.pi / (p[2] * np.sqrt(1 - p[1] ** 2)) * v, p[1]
w, z = wave(theirs)
print(f'their dart in the air: one wobble every {w:.2f} m (measured 2.16 ± 0.35, their formula 2.38), damping {z:.2f} (measured 0.11 ± 0.05)')
d, cog = dart(24.9, 57.4, 0.5, 7.08)
print(f'our parts list for their dart: {d.m*1000:.1f} g (26.7), inertia {d.I*1e6:.1f} (18.1), balance {24.5+cog:.1f} mm from the tip (calculated by them 54, measured 48.5)')
# The hand lets go of a still dart, all fingers at once: nothing may happen to it but gravity.
h = Hand(6.0, 0, 1e9, r(16.5), r(16.5), 0, 1500, 2, 1000, 0.8, 3, 2.3e-3, 0.5)
o = throws(d, h, [0.007, -0.007], [0, 0, 0], 0, np.zeros((1, 7)))
print(f'let go at once, no turning: {np.degrees(o[0,3]):.2f} degrees a second')
