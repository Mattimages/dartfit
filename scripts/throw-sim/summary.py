import numpy as np,sys
z=np.load(sys.argv[1]);R=z['res'];B=z['balance'];rng=np.random.default_rng(1);H=['front','middle','rear'];i0=list(np.round(B,2)).index(.5)
def ci(d): bs=np.median(d[rng.integers(0,len(d),(4000,len(d)))],1); return f'{np.median(d):+.1f} [{np.quantile(bs,.025):+.1f},{np.quantile(bs,.975):+.1f}] {100*(d<0).mean():3.0f}%'
for name,mi,un in [('height at the board (mm per 100 mm of spread)',0,100),('angle in the board (degrees)',2,0),('turn at release (deg/s)',1,0)]:
  print('\n'+name+': barrel at 47% minus barrel at 53%; − = weight forward is steadier. median [95%], share of throwers')
  for f in range(3):
    print('  ',f+2,' | '.join(f'{H[p]:6s} '+ci((R[:,f,p,i0-1,mi]-R[:,f,p,i0+1,mi])*(un/R[:,f,p,i0,mi] if un else 1)) for p in range(3)))
print('\nIs forward weight worth MORE to a front holder than to a middle or rear holder? (front − other, height %, − = yes)')
for f in range(3):
  d=100*(R[:,f,:,i0-1,0]-R[:,f,:,i0+1,0])/R[:,f,:,i0,0]
  print('  ',f+2,'vs middle',ci(d[:,0]-d[:,1]),'| vs rear',ci(d[:,0]-d[:,2]))
print('\nwhere you hold it, same balanced barrel: median spread mm, angle deg, throws tumbling (angle sd>20)')
for f in range(3): print('  ',f+2,' | '.join(f'{H[p]} {np.median(R[:,f,p,i0,0]):.0f} mm {np.median(R[:,f,p,i0,2]):.1f}° {100*(R[:,f,p,i0,2]>20).mean():.0f}%' for p in range(3)))
