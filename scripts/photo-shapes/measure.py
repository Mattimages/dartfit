"""
What the product photos say about the darts (owner, 23 Dec: "analyse all the pictures to your modelled shapes").

    python3 scripts/photo-shapes/measure.py [folder for the photos]

Downloads every photo in photos.csv, finds the dart, turns it level and measures the barrel: its outline from
front to back, its colour every quarter of a millimetre, and the colours of the shaft and the flight. The
known length and thickness tell where the barrel ends; where that was off, ends.json has the place seen by eye.
Where a barrel is cut and where it is smooth is learnt from seen.json, barrels somebody looked at (in % from the
front; 'part': a ring here and there); a place in seen.json counts as it stands there. Left out one by one, 92%
of the cut places and 84% of the smooth ones come out right by themselves.
Writes
  packages/catalogue/data/outlines.json   model: 40 letters (radius, A = 0.36 ... / = 1 of the thickest place),
                                          shaft and flight colour, and 'g': 40 letters (A = smooth ... / = cut)
  apps/web/public/darts/paint.png         two rows per model, in the order of that file: the colours, and the
                                          fine outline with its grooves (grey, 240 = the thickest place)
and prints models whose photo has other proportions than the sizes we list. Needs numpy, scipy and pillow, and
a network that lets it reach the hosts in PHOTO_HOSTS. Run it again when photos.csv changes, and look at the
result: a new kind of photo may need its own entry.
"""
import csv, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT=Path(__file__).resolve().parents[2]
C=str(ROOT/'packages/catalogue/data')+'/'
TMP=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/dartfit-photos')
V={}
for v in csv.DictReader(open(C+'variants.csv')): V.setdefault(v['model_id'],[]).append(v)
def load(m):
  im=Image.open(TMP/m).convert('RGBA'); b=Image.new('RGBA',im.size,'white'); b.alpha_composite(im); b=b.convert('RGB')
  if m=='target-dvdb-brass': b=b.crop((0,int(.36*b.height),int(.6*b.width),b.height))
  return b
def strips(im):
  """every elongated thing in the picture, turned so its axis runs left to right"""
  a=np.asarray(im).astype(int); fg=(a.min(2)<238); fg=nd.binary_opening(fg,iterations=1)
  lab,n=nd.label(fg,structure=np.ones((3,3))); out=[]
  for i,s in enumerate(nd.find_objects(lab),1):
    if s is None: continue
    ys,xs=np.nonzero(lab[s]==i)
    if len(ys)<3000: continue
    x=xs+s[1].start; y=ys+s[0].start; c=np.cov(np.vstack([x,y])); w,v=np.linalg.eigh(c)
    if (w[1]/max(w[0],1))**.5<3.2: continue
    ang=np.degrees(np.arctan2(v[1,1],v[0,1]))
    # vertical and 45 degree darts are exactly that
    near=min([0,45,-45,90,-90],key=lambda t:abs(t-ang)); ang=near if abs(near-ang)<4 else ang
    m=(lab==i)
    y0,y1,x0,x1=y.min(),y.max(),x.min(),x.max(); p=6
    box=(max(0,x0-p),max(0,y0-p),min(im.width,x1+p),min(im.height,y1+p))
    ci=im.crop(box); cm=Image.fromarray((m[box[1]:box[3],box[0]:box[2]]*255).astype('uint8'))
    if ang: ci=ci.rotate(ang,resample=Image.BICUBIC,expand=True,fillcolor='white'); cm=cm.rotate(ang,resample=Image.BICUBIC,expand=True)
    out.append((np.asarray(ci).astype(float),np.asarray(cm)>127))
  return out
def widths(m):
  n=m.shape[1]; top=np.full(n,np.nan); bot=np.full(n,np.nan)
  for i in range(n):
    r=np.nonzero(m[:,i])[0]
    if len(r): top[i],bot[i]=r[0],r[-1]+1
  return top,bot
def texture(r,f,L,W,mm,N=96):
  """per place along the barrel: stripes across it, roughness all around it, and ripple of its outline"""
  lum=r['im'][...,:3]@np.array([.3,.59,.11]); p=L/mm; a0,a1=max(0,int(f-1.5*p)),min(len(W),int(f+L+1.5*p))
  X=np.arange(a0,a1); t=np.nan_to_num(r['t'][a0:a1],nan=0); b=np.nan_to_num(r['b'][a0:a1],nan=1)
  I=nd.map_coordinates(lum,[t[None]+np.linspace(.08,.92,40)[:,None]*(b-t)[None],np.repeat(X[None],40,0)],order=1,mode='nearest')
  lo=nd.gaussian_filter1d(I,.9*p,axis=1); rel=(nd.gaussian_filter1d(I,.08*p,axis=1)-lo)/(lo+30)
  half=nd.gaussian_filter1d(b-t,.05*p); level=lambda v: np.sqrt(nd.gaussian_filter1d(v,.55*p))
  # The middle of all heights: a logo is only in one place around the barrel, grooves are everywhere.
  rough=np.sqrt(np.median(nd.gaussian_filter1d(rel**2,.55*p,axis=1),axis=0))
  all3=(level(nd.uniform_filter1d(rel,9,axis=0).mean(0)**2),rough,level(((half-nd.gaussian_filter1d(half,.8*p))/r['D'])**2))
  l=np.log(np.array([np.interp(f+L*(np.arange(N)+.5)/N,X,v) for v in all3])+1e-3)
  return np.vstack([l,l-np.quantile(l,.8,axis=1,keepdims=True),np.ones(N)]).T
SEEN=json.loads((Path(__file__).parent/'seen.json').read_text())
def seen(m,N=96):
  y=np.full(N,np.nan); x=(np.arange(N)+.5)/N*100
  for name,v in (('smooth',0.),('part',.5),('cut',1.)):
    for a,b in SEEN.get(m,{}).get(name,[]): y[(x>a)&(x<b)]=v
  return y
def grooves(tex):
  """0 smooth ... 1 cut, for every model: logistic regression on the barrels somebody looked at, and those as seen"""
  K=[m for m in tex if m in SEEN]; y=np.concatenate([seen(m) for m in K]); A=np.vstack([tex[m] for m in K]); ok=(y==0)|(y==1); A,y=A[ok],y[ok]
  mu,sd=A.mean(0),A.std(0)+1e-9; mu[-1],sd[-1]=0,1; B=(A-mu)/sd; w=np.where(y==1,.5/y.mean(),.5/(1-y.mean())); b=np.zeros(B.shape[1])
  for _ in range(50):
    p=1/(1+np.exp(-B@b)); H=(B*(w*p*(1-p))[:,None]).T@B+.1*np.eye(len(b)); b+=np.linalg.solve(H,B.T@(w*(y-p))-.1*b)
  out={}
  for m,T in tex.items():
    p=1/(1+np.exp(-((T-mu)/sd)@b)); p[:4]=p[4]; s=seen(m); out[m]=np.where(np.isnan(s),p,s)
  return out
SHORT={'target-aspinall-brass','target-dvdb-brass','winmau-humphries-ts'}
def barrel(img,m,ratio,least=1.0):
  """front and rear of the barrel, with the point to the left; None when this isn't a whole barrel"""
  best=None
  for flip in (0,1):
    im,mm=(img[:,::-1],m[:,::-1]) if flip else (img,m)
    t,b=widths(mm); w=b-t; ok=~np.isnan(w)
    if ok.sum()<60: continue
    i0=np.argmax(ok); W=np.where(ok,w,0); W=nd.median_filter(W,5)
    # the point: a long thin start
    for D in np.arange(12,260,1.0):
      thin=W<0.47*D; 
      k=i0
      while k<len(W) and thin[k]: k+=1
      f=k; L=ratio*D
      if f-i0<least*D or f+L*(.97 if least==1 else .9)>=len(W): continue
      d=np.percentile(W[int(f):int(f+.62*L)],96)
      if np.percentile(W[int(f):int(f+.97*L)],99)>1.12*d: continue
      e=abs(d-D)/D
      # Of two answers the thicker one: the other is the steel point, which has the same proportions.
      if e<0.04 and (best is None or d>best['D']*1.15 or (abs(d-best['D'])<.15*best['D'] and e<best['e'])):
        best=dict(D=d,f=f,L=ratio*d,e=e,flip=flip,im=im,m=mm,t=t,b=b,i0=i0)
  return best
# How many times as long as thick the barrel is where its end was set by eye.
END=json.loads((Path(__file__).parent/'ends.json').read_text())
def flightOf(parts):
  best=None
  for img,m in parts:
    w=m.sum(0); h=np.percentile(w[w>0],99) if (w>0).any() else 0
    big=np.nonzero(w>.72*h)[0]
    if len(big)<20 or len(big)>.45*m.shape[1] or h<60: continue
    a,b=big[0],big[-1]; px=img[:,a:b][m[:,a:b]]
    q=(px//40).astype(int); key,cnt=np.unique(q,axis=0,return_counts=True); score=cnt*(1+1.5*(key.max(1)-key.min(1))/6)
    k=key[np.argmax(score)]; c=np.median(px[(q==k).all(1)],0)
    if best is None or len(px)>best[0]: best=(len(px),c)
  return None if best is None else best[1]
def measure(mid):
  vs=V[mid]; v=vs[0]; ratio=float(v['length_mm'])/float(v['diameter_mm']); im=load(mid); c=[]
  for img,m in strips(im):
    r=barrel(img,m,ratio,.45 if mid in SHORT else 1.0)
    if r: c.append(r)
  if not c: return None
  r=max(c,key=lambda r:r['D']); W=nd.median_filter(np.where(np.isnan(r['b']),0,r['b']-r['t']),3)
  # the front starts where the outline leaves the point
  f=r['f']
  f+=int({'one80-vhd-ice-dragon':.312,'winmau-humphries-ts':.022}.get(mid,0)*r['L']); r['f']=f
  pt=np.median(W[r['i0']+(f-r['i0'])//2:max(f-3,r['i0']+(f-r['i0'])//2+1)])
  while f>r['i0'] and W[f-1]>pt*1.18+1: f-=1
  L=r['L']; L0=L
  mean=np.array([r['im'][int(r['t'][i]+.25*(r['b'][i]-r['t'][i])):max(int(r['t'][i]+.25*(r['b'][i]-r['t'][i]))+1,int(r['t'][i]+.75*(r['b'][i]-r['t'][i]))),i].mean(0) if not np.isnan(r['t'][i]) else [255]*3 for i in range(len(W))])
  bestq=(0.10,None); D=r['D']
  for q in range(int(f+.86*L),min(len(W)-int(.55*D),int(f+1.12*L))):
    a=mean[int(q-.3*D):q-1].mean(0); c=mean[q+1:int(q+.5*D)]; sd=c.std(0).mean()/255
    jump=np.abs(a-c.mean(0)).mean()/255+.8*max(0,(W[q-3]-W[q+3])/D)
    edge1=np.abs(mean[max(0,q-2)]-mean[q+2]).mean()/255
    sc=jump+.5*edge1-.5*sd-1.0*abs(q-f-L)/L
    if sc>bestq[0]: bestq=(sc,q)
  if bestq[1]: L=bestq[1]-f
  if mid in END: L=END[mid]*D
  r['L']=L; r['dL']=L/L0-1; N=64; edge=[]
  for k in range(N):
    a=int(f+L*k/N); b=max(a+1,int(f+L*(k+1)/N)); edge.append(float(np.percentile(W[a:b],80)))
  edge=np.array(edge)/np.percentile(edge,95)
  # The same outline finely, with its grooves; and the colours of the shaft and the flight.
  P=192; fine=[]
  for k in range(P):
    a=f+L*k/P; b=f+L*(k+1)/P; i0,i1=int(a),max(int(a)+1,int(np.ceil(b))); fine.append(float(np.mean((r['b']-r['t'])[i0:i1])))
  fine=np.array(fine)/np.percentile(W[f:int(f+L)],95)
  sh=mean[int(f+L+.35*D):int(f+L+1.6*D)]; shaft=np.median(sh,0) if len(sh)>3 else None
  paint=[]
  for k in range(P):
    a=int(f+L*k/P); b=max(a+1,int(np.ceil(f+L*(k+1)/P))); cols=[]
    for i in range(a,min(b,len(W))):
      tt,bb=r['t'][i],r['b'][i]
      if np.isnan(tt): continue
      h=bb-tt; cols.append(r['im'][int(tt+.2*h):max(int(tt+.8*h),int(tt+.2*h)+1),i])
    q=np.concatenate(cols) if cols else np.array([[128,128,128.]])
    paint.append(q.mean(0))
  y0=int(np.nanmin(r['t'][f:int(f+L)]))-3; y1=int(np.nanmax(r['b'][f:int(f+L)]))+3
  cut=r['im'][max(0,y0):y1,max(0,f-int(.3*r['D'])):int(f+L+1.2*r['D'])]
  flight=flightOf(strips(im))
  return dict(texture=texture(r,f,L,W,float(v['length_mm'])),fine=fine,shaft=shaft,flight=flight,dL=r['dL'],ratio=L/r['D'],edge=np.clip(edge,0,1),paint=np.array(paint),D=r['D'],L=L,cut=cut,f0=min(f,int(.3*r['D'])))

LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
def fetch(row):
  f=TMP/row['model_id']
  if f.exists(): return
  u=row['image_url']+('&' if '?' in row['image_url'] else '?')+'width=1200'
  subprocess.run(['curl','-fsSL','--retry','2','--max-time','60','-o',str(f),u],check=True)
def main():
  TMP.mkdir(parents=True,exist_ok=True)
  rows=sorted(csv.DictReader(open(C+'photos.csv')),key=lambda r:r['model_id'])
  with ThreadPoolExecutor(8) as pool: list(pool.map(fetch,rows))
  out,strip,tex={},[],{}
  hexed=lambda c: None if c is None else '#'+''.join(f'{int(round(v)):02x}' for v in c)
  for m in [r['model_id'] for r in rows]:
    r=measure(m)
    if r is None: print('not measured:',m); continue
    e=np.interp((np.arange(40)+.5)/40,(np.arange(64)+.5)/64,np.convolve(np.pad(r['edge'],1,mode='edge'),[.25,.5,.25],'valid'))
    e/=e.max()
    out[m]={'o':''.join(LETTERS[int(round(np.clip((v-.36)/.64,0,1)*63))] for v in e),'s':hexed(r['shaft']),'f':hexed(r['flight'])}
    tex[m]=r['texture']
    strip+=[np.clip(r['paint'],0,255),np.repeat(np.clip(r['fine']*240,0,255)[:,None],3,1)]
    listed=[float(v['length_mm'])/float(v['diameter_mm']) for v in V[m]]
    if not min(listed)*.91<r['ratio']<max(listed)*1.09: print(f"{m}: {r['ratio']:.2f} times as long as thick in the photo, listed {[round(x,2) for x in listed]}")
  for m,g in grooves(tex).items():
    g=np.interp((np.arange(40)+.5)/40,(np.arange(96)+.5)/96,np.convolve(np.pad(g,1,mode='edge'),[.25,.5,.25],'valid'))
    out[m]['g']=''.join(LETTERS[int(round(np.clip(v,0,1)*63))] for v in g)
  (ROOT/'packages/catalogue/data/outlines.json').write_text('{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k,v in out.items())+'\n}\n')
  target=ROOT/'apps/web/public/darts'; target.mkdir(exist_ok=True)
  Image.fromarray(np.array(strip).astype('uint8')).save(target/'paint.png',optimize=True)
  print(len(out),'of',len(rows),'measured')
main()
