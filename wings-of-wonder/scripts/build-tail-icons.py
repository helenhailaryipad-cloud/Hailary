# The tails of the silver tabby and the wolf as whole fluffy things (2027-01-02: cut out of the worn layer they had torn edges; a companion stands alone and big while it is raised).
import os; from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))
for n in ('tabby','wolf'):
  i=Image.open(f'{H}/art-source/icons/tail-{n}-whole.webp').convert('RGBA'); a=i.getchannel('A').point(lambda v:0 if v<14 else v); i.putalpha(a)
  i=i.crop(a.getbbox()); w=max(i.size); o=Image.new('RGBA',(w,w)); o.paste(i,((w-i.width)//2,(w-i.height)//2))
  o.resize((512,512),Image.LANCZOS).save(f'{H}/../src/assets/generated/comp-icon-tail-{n}.webp',quality=92,method=6)
