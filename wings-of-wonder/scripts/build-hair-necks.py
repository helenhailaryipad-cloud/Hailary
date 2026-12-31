#!/usr/bin/env python3
"""The neck does not belong to the hair (user, 2026-12-30, circles at the neck: torn bits of outline beside the curls): below the jaw every hair layer keeps hair only,
whole curls with a clean edge, straight from the paintings. Run it LAST, after build-fitting-v2.py, build-hair-tops.py and build-hair-manes.py: build-hair-necks.py [numbers]"""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
from pathlib import Path
R=Path(__file__).resolve().parent;H=str(R/'art-source/fitting-control')+'/';G=str(R.parent/'src/assets/generated')+'/'
def frame(p):
    W=Image.new('RGBA',(1000,1600));W.paste(Image.open(p).convert('RGBA').resize((1000,1500),Image.LANCZOS),(0,80));return np.array(W).astype(np.float32)
B=frame(H+'base-v2.png');ba=B[...,3]>128
z=Image.new('L',(1000,1600));ImageDraw.Draw(z).polygon([(404,238),(424,238),(431,258),(446,281),(470,301),(489,313),(501,314),(518,305),(560,330),(660,420),(660,460),(330,460),(330,330)],fill=255)
zone=(np.array(z)>0)&nd.binary_dilation(ba,iterations=4)
edge=nd.binary_dilation(ba,iterations=4)&~nd.binary_erosion(ba,iterations=4)
from scipy.spatial import cKDTree
disk=np.hypot(*np.mgrid[-2:3,-2:3])<2.3
def neck(F,n,T=26,free=True):
    P=frame(H+f'hair/hair-{n}.webp');p=P[...,:3];b=B[...,:3];pa=P[...,3]>120
    k=(p*b).sum(-1)/np.maximum((b*b).sum(-1),1);res=np.sqrt(((p-k[...,None]*b)**2).sum(-1))
    res=np.where(ba,res,99);col=res>T;dark=k<.6
    if n in(6,15,19,25):
        yy,xx=np.mgrid[0:1600,0:1000];off=~nd.binary_dilation(ba,iterations=6)
        hs=p[(P[...,3]>250)&off&(yy>110)&(yy<360)];sk=b[nd.binary_erosion(ba,iterations=1)&(yy>200)&(yy<480)&(xx>330)&(xx<620)]
        sk=np.concatenate([sk,sk*.8,sk*.88]);r=np.random.default_rng(1);hs=hs[r.integers(0,len(hs),6000)];sk=sk[r.integers(0,len(sk),9000)]
        q=nd.median_filter(p,size=(3,3,1));K=cKDTree(np.concatenate([hs,sk]));Z=zone;_,j=K.query(q[Z],k=9);v=np.zeros(Z.shape,np.float32);v[Z]=(j<len(hs)).mean(1);col=nd.gaussian_filter(v,1)>.55;dark=dark&False
        col=col|(~ba)
    hair=(col|dark)&pa
    if n==22: hair&=F[...,3]>40
    core=nd.binary_opening(hair&nd.binary_dilation(zone,iterations=8),disk)
    if n in(18,): core|=nd.binary_opening(hair&(res>40)&~dark&zone,iterations=1)
    grow=hair&(~edge|(col&~dark))
    m=nd.binary_dilation(core,iterations=9,mask=grow)|core
    m=nd.binary_closing(np.pad(m,8),iterations=2)[8:-8,8:-8]
    lab,c=nd.label(m);size=nd.sum(m,lab,range(1,c+1)) if c else [];ok=np.zeros(c+1,bool);ok[1:]=np.array(size)>140;m=ok[lab]
    m=nd.binary_fill_holes(m)
    if n in LOCKS: m[:]=False
    inner=nd.binary_erosion(m,iterations=2);iy,ix=nd.distance_transform_edt(~inner,return_distances=False,return_indices=True)
    if n in LOCKS: iy=ix=np.zeros_like(ix)
    src=np.where((F[...,3]>200)[...,None],F[...,:3],p);out=F.copy();lim=m&zone;out[lim,:3]=src[lim];lim=lim&~inner;out[lim,:3]=src[iy[lim],ix[lim]]
    a=nd.gaussian_filter(m.astype(np.float32),.8)*255
    w=nd.gaussian_filter(zone.astype(np.float32),1.2);w[~ (nd.binary_dilation(zone,iterations=3))]=0
    out[...,3]=F[...,3]*(1-w)+a*w
    return out
JOIN={1:120,2:130,4:120,5:130,7:120,8:130,9:125}
def face(F,n):
    """Her face with this hair comes in one piece from the painting (fine light lines ran over the forehead where two pictures met)."""
    P=frame(H+f'hair/hair-{n}.webp');yy=np.mgrid[0:1600,0:1000][0];w=np.clip((yy-JOIN.get(n,118)-14)/8,0,1)*(yy<316)*nd.binary_erosion(ba,iterations=1)*(P[...,3]>250)*~zone
    w=np.minimum(w,nd.gaussian_filter((w>0).astype(np.float32),1.2)*1.4)[...,None];pa,fa=P[...,3:4]*w,F[...,3:4]*(1-w);o=F.copy();o[...,:3]=np.where(pa+fa>0,(P[...,:3]*pa+F[...,:3]*fa)/np.maximum(pa+fa,1e-6),0);o[...,3:4]=pa+fa;return o
def crown(F):
    """The line of the head: where the hair ended exactly on the skull its edge had small teeth."""
    yy,xx=np.mgrid[0:1600,0:1000];m=F[...,3]>128;U=m|(ba&(yy<230));k=nd.binary_dilation(ba,iterations=7)&(yy<185)
    s=nd.gaussian_filter(nd.binary_closing(np.pad(U,12),iterations=5)[12:-12,12:-12].astype(np.float32),2.6)>.42
    band=nd.binary_dilation(~U,iterations=6)&k;w=nd.gaussian_filter(band.astype(np.float32),1.2)*(nd.binary_dilation(band,iterations=2));a=nd.gaussian_filter(s.astype(np.float32),1)*255
    solid=F[...,3]>230;iy,ix=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True);G2=F.copy();c=~solid&(w>0);G2[c,:3]=F[iy[c],ix[c],:3]
    G2[...,3]=F[...,3]*(1-w)+a*w;return G2
# The lock beside her cheek (long hair): taken whole from the painting, corners in thirds of a pixel from (390, 200).
LOCKS={13:[(88,0),(178,0),(178,180),(160,262),(118,320),(165,415),(60,415),(48,250),(92,170)],22:[(104,0),(192,0),(196,180),(150,222),(168,300),(116,300),(100,200),(128,150)]}
def lock(N,n):
    yy0=np.mgrid[0:1600,0:1000][0]
    z=Image.new('L',(1000,1600));ImageDraw.Draw(z).polygon([(390+x/3,200+y/3) for x,y in LOCKS[n]],fill=255);z=np.array(z)>0
    P=frame(H+f'hair/hair-{n}.webp');p=P[...,:3];z&=P[...,3]>200;deep=nd.binary_erosion(z,iterations=4);b=nd.gaussian_filter(p,(1,1,0));skin=np.array([246,190,155],np.float32);k=(b*skin).sum(-1)/(skin@skin);res=np.sqrt(((b-k[...,None]*skin)**2).sum(-1))
    m=nd.binary_dilation(nd.binary_opening((res>34)&z,disk),iterations=2)&z;lab,c=nd.label(m);size=nd.sum(m,lab,range(1,c+1));m=nd.binary_fill_holes(lab==1+int(np.argmax(size)))
    inner=nd.binary_erosion(m,iterations=2);iy,ix=nd.distance_transform_edt(~inner,return_distances=False,return_indices=True);near=nd.binary_dilation(m,iterations=2);c=p.copy();rim=near&~inner&(deep|(yy0>262));c[rim]=p[iy[rim],ix[rim]]*.72
    a=np.clip(nd.gaussian_filter(m.astype(np.float32),.8),0,1)[...,None]*near[...,None];na=N[...,3:4]/255;o=a+na*(1-a);N[...,:3]=np.where(o>0,(c*a+N[...,:3]*na*(1-a))/np.maximum(o,1e-6),N[...,:3]);N[...,3]=o[...,0]*255;return N
def ear13(N):
    """13: her ear, the lock before it and the strand under it in one piece from the painting (the ear had been half see-through)."""
    P=frame(H+'hair/hair-13.webp');z=Image.new('L',(1000,1600));ImageDraw.Draw(z).polygon([(330+x/4.333,170+y/4.333) for x,y in [(98,126),(180,120),(380,175),(480,170),(508,240),(520,370),(500,465),(478,478),(440,545),(430,607),(420,680),(345,680),(340,590),(372,500),(385,462),(238,352),(186,240)]],fill=255)
    a=nd.gaussian_filter((np.array(z)>0).astype(np.float32),.9)[...,None]*P[...,3:4]/255;n=N[...,3:4]/255;o=a+n*(1-a);N[...,:3]=np.where(o>0,(P[...,:3]*a+N[...,:3]*n*(1-a))/np.maximum(o,1e-6),N[...,:3]);N[...,3]=o[...,0]*255;return N
LONG=(12,13,19,20,22)
def shoulders(N):
    """Long hair lies behind her shoulders (the mane): what was left of it in front of them goes."""
    yy,xx=np.mgrid[0:1600,0:1000];face=~zone&(yy<314)&(xx>440)&(xx<530);w=nd.binary_dilation(ba,iterations=6)&(yy>296)&~face
    N[...,3]*=1-nd.gaussian_filter(w.astype(np.float32),1.2);return N
def braid11():
    """11, her own braid: it runs on a little behind her ear and neck (a light slit of the background showed beside them)."""
    f=G+'fit-control-hair-11-back.webp';F=np.array(Image.open(G+'fit-control-hair-11.webp').convert('RGBA')).astype(np.float32);m=F[...,3]>200;yy=np.mgrid[0:F.shape[0],0:F.shape[1]][0]
    g=nd.binary_dilation(m,iterations=12)&nd.binary_dilation(ba,iterations=7)&(yy>170)&(yy<460)&(np.arange(1000)<470)&(np.arange(1000)>335)&~m;iy,ix=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=2),return_distances=False,return_indices=True)
    F[g,:3]=F[iy[g],ix[g],:3]*.8;F[g,3]=255;Image.fromarray(np.clip(F,0,255).astype(np.uint8)).save(f,quality=95,method=6)
if __name__=='__main__':
    import sys
    if '11' in sys.argv: braid11();sys.argv=[a for a in sys.argv if a!='11'];(len(sys.argv)>1 or sys.exit())
    for n in [int(a) for a in sys.argv[1:]] or [n for n in range(1,27) if n!=11]:
        f=G+f'fit-control-hair-{n}.webp';F=np.array(Image.open(f).convert('RGBA')).astype(np.float32);N=neck(face(F,n) if n<11 or n==13 else F,n)
        if n in (13,14,15,16,18,23,25,26): N=crown(N)
        if n in LONG: N=shoulders(N)
        if n in LOCKS: N=lock(N,n)
        if n==13: N=ear13(N)
        N[N[...,3]<8]=0
        Image.fromarray(np.clip(N,0,255).astype(np.uint8)).save(f,quality=95,method=6);print(n,end=' ',flush=True)

# Last of all (2026-12-31): scraps of the painting far below the chin (a pale speck on the chest of hairs 6 and 7) are no hair.
from scipy import ndimage as _N
import numpy as _np
for _f in sorted((Path(__file__).resolve().parent.parent / 'src/assets/generated').glob('fit-control-hair-*.webp')):
    _im = Image.open(_f).convert('RGBA'); _a = _np.array(_im); _l, _n = _N.label(_a[..., 3] > 0, _np.ones((3, 3)))
    if _n < 2: continue
    _s = _N.sum(_a[..., 3] > 20, _l, range(1, _n + 1)); _o = _N.find_objects(_l)
    _bad = [k + 1 for k in range(_n) if 12 < _s[k] < .03 * _s.max() and _o[k][0].start > 330 * _im.height / 1600]
    if _bad: _a[_np.isin(_l, _bad)] = 0; Image.fromarray(_a).save(_f, quality=95, method=6); print('scraps gone', _f.name)
