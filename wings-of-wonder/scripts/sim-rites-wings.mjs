// Star Rites wings with the proposed mechanics built in. Real odds, rites rotating every 3.5 days, Rite Seals, pull-900 guarantee.
// Variant 'now' = today's game (repeats raise their own wing, every wing counts in full).
// Variant 'ce' = repeats give Celestial Essence (set 10 / grand 25 / ultra 50), spent on copies of any owned wing; catch-up pick every 180 days;
// the strongest pair counts in full, every other pair at `share`.
const SET=[[2,1,.9],[2,1.5,.5],[2,2.25,0],[2,2.25,.9],[2,1.5,1]].map(([fp,hp,cr],i)=>({id:'s'+i,k:'set',fp,hp,cr,max:10,rate:10}));
const GR={moon:{id:'g28',k:'grand',fp:18,hp:3,cr:1.2,max:10,rate:25},star:{id:'g30',k:'grand',fp:18,hp:3,cr:1.2,max:10,rate:25},
 bloom:{id:'g31',k:'grand',fp:18,hp:3,cr:1.2,max:10,rate:25},ember:{id:'g45',k:'grand',fp:18,hp:0,cr:0,def:10,max:10,rate:25}};
const UL={moon:{id:'u32',k:'ultra',fp:28,hp:0,cr:0,max:5,rate:50},bloom:{id:'u42',k:'ultra',fp:28,hp:6,cr:0,max:5,rate:50},star:{id:'u44',k:'ultra',fp:28,hp:0,cr:2,max:5,rate:50}};
const ALL=[...SET,...Object.values(GR),...Object.values(UL)],BY=Object.fromEntries(ALL.map(w=>[w.id,w]));
const NEED=[1,2,2,3,3,4,4,5,5],STEP=.3,copiesFor=st=>st?1+NEED.slice(0,st-1).reduce((a,b)=>a+b,0):0;
const starsOf=(c,max)=>{let st=c?1:0;while(st<max&&c>=copiesFor(st+1))st++;return st};
const ORDER=['moon','ember','star','bloom'],RITE_DAYS=3.5,PACKS=[50,100,150,200,250,300,350,400,450],MORE=500;
function run(eur,months,share,mode,seed,freePerRite=65){
 let a=seed>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const cp={};let ess=0,seals=0,bank=0,pulls=0,lastCatch=0;const rites=Math.floor(months*30/RITE_DAYS);
 const prPerRite=eur/10.99*680*12/365*RITE_DAYS;
 const give=id=>{if(!cp[id]){cp[id]=1;return true}if(mode==='ce')ess+=BY[id].rate;else if(starsOf(cp[id],BY[id].max)<BY[id].max)cp[id]++;return false};
 for(let ri=0;ri<rites;ri++){const rite=ORDER[ri%4],day=ri*RITE_DAYS;bank+=prPerRite;let n=freePerRite,i=0;
  while(i<PACKS.length&&bank>=PACKS[i]){bank-=PACKS[i];n+=10;i++}if(i===PACKS.length)while(bank>=MORE){bank-=MORE;n+=10}
  let got=false,grand=false;
  for(let p=1;p<=n;p++){pulls++;seals++;const x=r();let id=null;
   if(UL[rite]&&x<.00005)id=UL[rite].id;else if(x<.00015)id=GR[rite].id;else if(rite==='moon'&&x<.00315)id=SET[Math.floor((x-.00015)/.003*5)].id;
   if(p===900&&!grand)id=GR[rite].id;if(id){if(id===GR[rite].id)grand=true;if(give(id))got=true}
   if(rite==='moon'&&p===150&&!got&&r()<.5){const miss=SET.filter(w=>!cp[w.id]);if(miss.length){give(miss[Math.floor(r()*miss.length)].id);got=true}}}
  // seals: a missing wing of this rite (set 300, grand 1800), else a copy of this rite's grand
  for(let k=0;k<6;k++){const miss=rite==='moon'?SET.filter(w=>!cp[w.id]):[];
   if(miss.length&&seals>=300){seals-=300;give(miss[0].id);continue}
   if(seals>=1800&&(!cp[GR[rite].id]||([...SET,...Object.values(GR)].every(w=>cp[w.id])&&starsOf(cp[GR[rite].id],10)<10))){seals-=1800;give(GR[rite].id);continue}break}
  if(mode==='ce'&&day-lastCatch>=180){const miss=[...Object.values(GR),...SET].filter(w=>!cp[w.id]);if(miss.length){give(miss[0].id);lastCatch=day}}
  if(mode==='ce')spend();
 }
 function value(c){const own=Object.keys(c).map(id=>({w:BY[id],m:1+STEP*(starsOf(c[id],BY[id].max)-1)}));own.sort((x,y)=>y.w.fp*y.m-x.w.fp*x.m);
  let fp=0,hp=0,cr=0;own.forEach((o,j)=>{const f=j?share:1;fp+=o.w.fp*o.m*f;hp+=o.w.hp*o.m*f;cr+=o.w.cr*o.m*f});return{fp,hp,cr}}
 function spend(){for(let loop=0;loop<200;loop++){let best=null;const v0=value(cp).fp;
   for(const id in cp){const w=BY[id],st=starsOf(cp[id],w.max);if(st>=w.max)continue;const need=copiesFor(st+1)-cp[id],cost=need*w.rate;
    const c2={...cp,[id]:cp[id]+need},g=(value(c2).fp-v0)/cost;if(!best||g>best.g)best={id,g,need,cost}}
   if(!best)return;if(ess>=best.cost){ess-=best.cost;cp[best.id]+=best.need}else{const k=Math.floor(ess/BY[best.id].rate);if(k){ess-=k*BY[best.id].rate;cp[best.id]+=k}return}}}
 const v=value(cp),ids=Object.keys(cp),st=ids.map(id=>starsOf(cp[id],BY[id].max));
 return{n:ids.length,fp:v.fp,hp:v.hp,cr:v.cr,top:Math.max(0,...st),avgSt:st.length?st.reduce((x,y)=>x+y,0)/st.length:0,maxed:ids.filter((id,j)=>st[j]>=BY[id].max).length,pulls,eur:eur*months}}
const RUNS=+process.argv[2]||300,MONTHS=[1,3,6,12,24,36],BUD=[0,30,200,300,400];
const VAR=[['now',1,'now: all count, repeats to own wing'],['ce',.1,'essence, rest 10%'],['ce',.25,'essence, rest 25%'],['ce',1,'essence, rest 100%']];
for(const [mode,share,label] of VAR){console.log('\n== '+label);
 for(const e of BUD){let line='EUR '+String(e).padStart(3)+' |';
  for(const m of MONTHS){const R=[];for(let sd=1;sd<=RUNS;sd++)R.push(run(e,m,share,mode,sd*7919+e));const av=k=>R.reduce((x,y)=>x+y[k],0)/R.length;
   line+=` ${m}m: ${av('n').toFixed(1)}w ★${av('top').toFixed(1)}/${av('avgSt').toFixed(1)} AS+${av('fp').toFixed(0)}% CR${av('cr').toFixed(1)} |`}
  console.log(line)}}
const R=[];for(const e of BUD){const x=[];for(let sd=1;sd<=RUNS;sd++)x.push(run(e,1,1,'now',sd));console.log('pulls a month EUR',e,(x.reduce((a,b)=>a+b.pulls,0)/RUNS).toFixed(0))}
