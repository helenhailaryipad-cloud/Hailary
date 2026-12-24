import sys;sys.path.insert(0,'scripts');sys.argv=['build-mounted.py','none']
import importlib.util
s=importlib.util.spec_from_file_location('bm','scripts/build-mounted.py');bm=importlib.util.module_from_spec(s);s.loader.exec_module(bm)
import numpy as np;from PIL import Image,ImageFilter
E=bm.arr(Image.open('scripts/art-source/fitting-control/male/ride/empty-silver-tabby.webp').convert('RGBA'));B=bm.B
d=bm.diff(B,E);da=np.abs(B[...,3]-E[...,3]);m=((d>20)|(da>90))&(B[...,3]>128)
R=bm.rider_mask()&bm.box(395,40,600,760);z=bm.box(395,40,690,745);m=(m|R)&z
m=bm.dilate(bm.erode(m,1),1)&z;near=bm.dilate(R,6);o=np.zeros_like(m)
for c in bm.components(m):
    if c.sum()>120 and (c&near).any():o|=c
o=bm.fill_holes(o,2500)
o&=bm.dilate(R,9)|bm.box(572,40,690,418)|bm.box(412,592,522,748)
soft=np.array(Image.fromarray((o*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)/255
q=B.copy();q[...,3]=q[...,3]*soft;im=Image.fromarray(q.astype(np.uint8)).crop((0,44,1024,980));im.save('src/assets/generated/fit-control-mount-rider.webp',quality=95,method=6)
b=Image.new('RGB',im.size,(70,130,190));b.paste(im,(0,0),im);b.crop((300,0,760,760)).save('/tmp/rider.png');print(im.getbbox())
