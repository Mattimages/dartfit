"""What balance.py found: weight a little forward against a little back, per grip.  python3 summary.py out.npz"""
import sys
import numpy as np

z = np.load(sys.argv[1])
R, K, B = z['res'], z['kept'], z['balance']
rng = np.random.default_rng(1)
i0 = list(np.round(B, 2)).index(0.5)
HOLD = ('front', 'middle', 'rear')


def ci(d):
    d = d[~np.isnan(d)]
    bs = np.median(d[rng.integers(0, len(d), (4000, len(d)))], 1)
    return f'{np.median(d):+5.1f} [{np.quantile(bs, .025):+.1f}, {np.quantile(bs, .975):+.1f}] {100 * (d < 0).mean():3.0f}%'


for name, mi, share in (('height at the board, % of the spread', 0, 1), ('angle in the board, degrees', 2, 0), ('darts that tumble, %', 3, 0)):
    print(f'\n{name}: barrel balance at 47% minus at 53%. Minus: steadier with the weight forward. Median [95%], share of throwers')
    for f in range(3):
        for p, hold in enumerate(HOLD):
            r = R[:, f, p, :, mi]
            d = r[:, i0 - 1] - r[:, i0 + 1]
            print(f'  {f + 2} fingers {hold:6s}', ci(100 * d / r[:, i0] if share else d), f'| at 50%: {np.nanmedian(r[:, i0]):.1f}, n {np.isfinite(d).sum()}')
print('\nthrowers it took to find one who can, and what they have in common (median)')
for f in range(3):
    for p, hold in enumerate(HOLD):
        k = K[:, f, p]
        k = k[k[:, 0] > 0]
        q = np.median(k, 0)
        print(f'  {f + 2} fingers {hold:6s} tried {k[:, 0].mean():6.1f} | flesh {q[1] / 1000:.1f} N/mm, pinch {q[3]:.1f} N, opens at {q[5]:.2f} m/s, friction {q[6]:.2f}, timing {1000 * q[7]:.1f} ms, thumb {1000 * q[8]:+.1f} ms, finger {1000 * q[13]:+.1f} ms, nose {np.degrees(q[9]):.0f} deg/s')
