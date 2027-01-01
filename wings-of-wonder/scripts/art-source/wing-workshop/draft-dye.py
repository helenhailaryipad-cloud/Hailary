from PIL import Image; import numpy as np, colorsys
a=Image.open('wd/wm-a.png').convert('RGBA'); N=['bird','fly','dragon','petal','ice','fairy']
def h(c): return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
PAL={'rose':('#ffd0e4','#e0407e','#7a1a6e'),'sea':('#c8fff4','#1fb4c8','#234a9e'),'sun':('#fff0b0','#f59a2a','#c03048'),'night':('#c9b8ff','#5a48c8','#1c1f5e'),'leaf':('#eaffb8','#4fb04a','#14604e'),'snow':('#ffffff','#b9d4f4','#8f9be0'),'fire':('#ffe08a','#f2502a','#8a1030'),'aurora':('#b6ffd8','#58a8f0','#b05ae8')}
def dye(im,p):
    x=np.asarray(im).astype(float); rgb=x[...,:3]; H,W=x.shape[:2]
    mx=rgb.max(2);mn=rgb.min(2); sat=(mx-mn)/np.maximum(mx,1); L=(rgb@[.3,.59,.11])/255
    k=np.clip((.155-sat)/.05,0,1)   # 1 = pearl, 0 = gold
    yy,xx=np.mgrid[0:H,0:W]; d=np.hypot((xx-W/2)/(W/2),(yy-H*.5)/(H/2)); d=np.clip((d-.12)/.85,0,1)[...,None]
    a,b,c=map(h,PAL[p]); base=np.where(d<.5,a+(b-a)*(d*2),b+(c-b)*(d*2-1))
    t=np.clip((L-.25)/.62,0,1)[...,None]; dark=base*.28; out=np.where(t<.62,dark+(base-dark)*(t/.62),base+(255-base)*((t-.62)/.38)*.75)
    x[...,:3]=rgb*(1-k[...,None])+out*k[...,None]; return Image.fromarray(np.clip(x,0,255).astype('uint8'))
C={n:a.crop((960*(i%3),960*(i//3),960*(i%3)+960,960*(i//3)+960)) for i,n in enumerate(N)}
for n,im in C.items(): im.save(f'wm/{n}.png')
for n,p in [('fly','aurora'),('petal','rose'),('dragon','fire'),('ice','sea'),('bird','night'),('fairy','leaf'),('bird','sun'),('fly','sun')]: dye(C[n],p).save(f'wm/{n}-{p}.png')
