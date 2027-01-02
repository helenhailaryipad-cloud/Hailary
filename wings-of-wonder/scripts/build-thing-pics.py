"""Cloaks, tails and footstep trails as things of their own, big enough to stand alone on the Companions page (comp-big-<kind>-<id>, and the trail itself comp-step-<id>).
Sources: art-source/icons/cloak-*.webp, art-source/icons/tail-<id>-whole.webp, art-source/icons/step-<id>.webp (repainted 2027-01-02)."""
from pathlib import Path
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parent; G=R.parent/'src/assets/generated'; T=0
def put(f,name,size=640,q=86):
    global T
    a=np.array(Image.open(f).convert('RGBA')); a[a[...,3]<12]=0; im=Image.fromarray(a); im=im.crop(im.getbbox()); im.thumbnail((size,size),Image.LANCZOS)
    o=G/f'{name}.webp'; im.save(o,quality=q,alpha_quality=90,method=6); T+=o.stat().st_size
I=R/'art-source/icons'
for f in sorted(I.glob('cloak-*.webp')): put(f,'comp-big-'+f.stem)
for f in sorted(I.glob('tail-*-whole.webp')): put(f,'comp-big-'+f.stem[:-6])
for f in sorted(I.glob('step-*.webp')): put(f,'comp-'+f.stem)
print(T//1024,'KB')
