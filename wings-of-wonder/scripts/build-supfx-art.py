#!/usr/bin/env python3
"""Supreme Set wing effects: seven painted particles (image model, art-source/supfx/<id>.png) -> atlas supfx-parts
(8 x 1 cells of 256 px, order SUPFX_KINDS in app.js), WebP q95. Each particle is trimmed to its glow and centred."""
from PIL import Image
import os
ROOT=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(ROOT,'art-source','supfx');OUT=os.path.join(ROOT,'..','src','assets','generated','supfx-parts.webp')
IDS='ember snow feather star bubble crystal heart spark'.split()
C=256;sheet=Image.new('RGBA',(C*len(IDS),C),(0,0,0,0))
for i,n in enumerate(IDS):
    im=Image.open(os.path.join(SRC,n+'.png')).convert('RGBA')
    a=im.getchannel('A').point(lambda v:255 if v>10 else 0);box=a.getbbox() or (0,0,im.width,im.height)
    im=im.crop(box);s=(C-8)/max(im.size);im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    sheet.alpha_composite(im,(i*C+(C-im.width)//2,(C-im.height)//2))
px=sheet.load()
for y in range(sheet.height):
    for x in range(sheet.width):
        if px[x,y][3]==0:px[x,y]=(0,0,0,0)
sheet.save(OUT,'WEBP',quality=95,method=6);print(OUT,sheet.size)
