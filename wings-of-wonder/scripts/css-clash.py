import re,glob,collections
css=open('src/stage.css').read()
use=collections.defaultdict(collections.Counter)
for f in glob.glob('src/*.js'):
    s=open(f).read(); n=f.split('/')[-1]
    for m in re.finditer(r'class(?:Name)?\s*=\s*[\\]?["\'`]([^"\'`>]*)',s):
        for c in re.findall(r'(?<![\w$-])([a-z][a-z0-9]*-[a-z0-9-]+)',re.sub(r'\$\{[^}]*\}',' ',m.group(1))): use[c][n]+=1
# rules whose selector STARTS with the plain class and where it is defined
defs=collections.defaultdict(list)
for i,l in enumerate(css.split('\n'),1):
    for m in re.finditer(r'(?:^|\})\s*([^{}@]+)\{([^{}]*)\}',l):
        for sel in m.group(1).split(','):
            t=sel.strip(); k=re.match(r'^\.([a-z][a-z0-9]*-[a-z0-9-]+)$',t)
            if k: defs[k.group(1)].append((i,m.group(2)[:70]))
for c,ls in sorted(defs.items()):
    if len(ls)<2 or len(use[c])<2: continue
    span=ls[-1][0]-ls[0][0]
    if span<400: continue
    print(c,dict(use[c]),[(a,b[:46]) for a,b in ls][:4])
