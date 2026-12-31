import vm from 'node:vm';import fs from 'node:fs';import assert from 'node:assert/strict';
const context=vm.createContext({Math,JSON,Date});vm.runInContext(fs.readFileSync('src/rites.js','utf8').split('\n// RITES_UI')[0]+';globalThis.R=Rites',context);const R=context.R;
let seed=7;const rng=()=>(seed=(seed*1664525+1013904223)%4294967296)/4294967296;
const T0=R.anchor+3600e3,day=864e5;
// Rotation: four rites, R.eventDays days each; the welcome gift is tickets of the running rite.
assert.equal(R.rite(R.period(T0)).id,'moon');assert.equal(R.rite(1).id,'ember');assert.equal(R.rite(4).id,'moon');assert.equal(R.ends(0)-R.anchor,R.eventDays*day);
let s={scales:0};R.state(s,T0);assert.equal(R.tickets(s,'moon'),R.welcome);assert.ok(R.valid(s.rites));
// Costs: 50 a pull, 500 for ten; not enough tickets is refused; the free pull once a UTC day.
assert.equal(R.pull(s,10,rng,T0).ok,true);assert.equal(R.tickets(s,'moon'),R.welcome-500);assert.equal(s.rites.ev.pulls,10);
s.rites.t.moon=40;assert.equal(R.pull(s,1,rng,T0).err,'tickets');
assert.equal(R.pull(s,1,rng,T0,true).ok,true);assert.equal(R.pull(s,1,rng,T0,true).err,'free');assert.equal(R.pull(s,1,rng,T0+day,true).ok,true);
// Luck: never more than 14 pulls in a row without an orb or better.
s={scales:0};R.state(s,T0);s.rites.t.moon=1e6;let run=0,worst=0;
for(let i=0;i<600;i++){const r=R.pull(s,1,rng,T0).results[0];run=['orb','skin','aura','wings','ultra'].includes(r.kind)||r.rarity==='epic'?0:run+1;worst=Math.max(worst,run)}
assert.ok(worst<R.luckMax,'luck guarantee, longest dry run '+worst);
// Wings only at pull 1,800 (user): 1,799 unlucky pulls give no wings and no aura, pull 1,800 gives the wings.
const g={scales:0};R.state(g,T0);g.rites.t.moon=1e8;const never=()=>.999;const kinds=new Set();for(let i=0;i<R.grandAt-1;i++)for(const r of R.pull(g,1,never,T0).results)if(!r.gift)kinds.add(r.kind);
assert.ok(!(g.reinaFashion?.wingSkins||[]).includes('fashion-wing-28')&&!kinds.has('aura')&&kinds.has('orb'));
R.pull(g,1,never,T0);assert.ok(g.reinaFashion.wingSkins.includes('fashion-wing-28')&&g.rites.ev.grand&&R.grandProgress(g,T0)===100);
// A repeat of Star Rites wings gives Celestial Essence; a copy (Rite Seals) goes toward the next star, stardust after the top star.
const rw=R.give(g,g.rites,{kind:'wings',id:'fashion-wing-28',name:'x',rarity:'legend'});assert.equal(rw.ess,25);assert.equal(R.wingTier(g,'fashion-wing-28'),1);
const rc=R.give(g,g.rites,{kind:'wings',id:'fashion-wing-28',name:'x',rarity:'legend',copy:true});assert.equal(rc.tier,2);for(let i=0;i<R.copiesFor(R.wingTiers);i++)R.give(g,g.rites,{kind:'wings',id:'fashion-wing-28',name:'x',rarity:'legend',copy:true});
const d0=g.rites.dust;R.give(g,g.rites,{kind:'wings',id:'fashion-wing-28',name:'x',rarity:'legend',copy:true});assert.equal(g.rites.dust-d0,R.dust.wings);
// No automatic next-rite tickets here (they are Wishwell goals); Moonwell returns its own tickets at 80 ... 585 (reference MagicRite).
assert.ok(!g.rites.t.ember);assert.ok(g.rites.ev.got.includes(90)&&g.rites.ev.got.includes(610)&&!g.rites.ev.got.includes(110));assert.ok(R.orbCount(g)>=1);
{const mw={scales:0};R.state(mw,T0);mw.rites.t.moon=90*50;for(let i=0;i<9;i++)R.pull(mw,10,never,T0);assert.equal(mw.rites.t.moon,900);}
// Starfall Vault: three choices at 340 / 690 / 830.
const st={scales:0};const T2=R.anchor+2*R.eventDays*day+1000;R.state(st,T2);assert.equal(R.rite(st.rites.ev.period).id,'star');st.rites.t.star=1e6;
for(let i=0;i<34;i++)R.pull(st,10,never,T2);assert.equal(R.picksOpen(st),1);assert.equal(R.choose(st,'wings','fashion-wing-31'),null);assert.ok(R.choose(st,'aura','moon'));assert.equal(R.picksOpen(st),0);assert.equal(R.choose(st,'orb','sun'),null);
assert.ok(!(st.reinaFashion?.wingSkins||[]).includes('fashion-wing-31'));
// Celestial Bloom: Total Draw tickets, Jackpot Levels (tickets back, odds up), 50 free pulls at Lv. 6 used before tickets.
const b={scales:0};const T3=R.anchor+3*R.eventDays*day+1000;R.state(b,T3);b.rites.t.bloom=1e6;R.pull(b,10,never,T3);for(let i=0;i<5;i++)R.pull(b,10,never,T3);assert.equal(b.scales,0);
assert.equal(R.jackLevel(b.rites,R.rite(b.rites.ev.period)),3);
for(let i=0;i<19;i++)R.pull(b,10,never,T3);for(let i=0;i<5;i++)R.pull(b,1,never,T3);assert.equal(b.rites.ev.pulls,255);assert.equal(b.rites.ev.fp,45);assert.equal(R.jackLevel(b.rites,R.rite(b.rites.ev.period)),6);
{const t0=b.rites.t.bloom;R.pull(b,10,never,T3);assert.equal(b.rites.t.bloom,t0);assert.equal(b.rites.ev.fp,35);assert.ok(R.valid(b.rites));assert.ok(!R.valid({...b.rites,ev:{...b.rites.ev,fp:-1}}));}
// A new rite resets the counter, keeps tickets and collections.
const keep=g.rites.t.ember,orbs=R.orbCount(g);R.state(g,R.ends(0)+1);assert.equal(g.rites.ev.pulls,0);assert.equal(g.rites.t.ember,keep);assert.equal(R.orbCount(g),orbs);
// Shop: packs once per rite, 1:1 exchange, Stardust Jar.
const p={scales:2000};R.state(p,T0);assert.ok(R.buyPack(p,0,T0));assert.equal(R.buyPack(p,0,T0),null);assert.equal(p.scales,2000-R.packs[0]);
assert.equal(R.exchange(p,50,T0),50);p.rites.dust=400;assert.ok(R.dustBuy(p,'orb','sun',T0));assert.ok(R.dustBuy(p,'pull',null,T0));assert.equal(p.rites.dust,400-R.dust.orbBuy-R.dust.pull);
// Auras: copies raise the tier (max 5), one can be worn; stats from auras and orbs with set bonuses.
const a={};R.state(a,T0);for(let i=0;i<R.copiesFor(R.auraTiers)+2;i++)R.give(a,a.rites,{kind:'aura',id:'ember',name:'',rarity:'mythic'});assert.equal(R.auraTier(a,'ember'),5);assert.equal(a.rites.aura,'ember');
assert.ok(R.wear(a,''));assert.equal(R.wear(a,'star'),false);
for(const [id] of R.orbs)R.give(a,a.rites,{kind:'orb',id,name:'',rarity:'epic'});const bo=R.bonus(a);
assert.equal(bo.damageBonus,5);assert.equal(bo.attackPercent,Math.round((R.auraStats.attackPercent*R.starMul(R.auraTiers)+4)*100)/100);assert.ok(bo.attack>0&&bo.health>0);
// Validation.
for(const x of [g,st,b,p,a])assert.ok(R.valid(x.rites),'valid');
assert.ok(!R.valid({...a.rites,aura:'star'}));assert.ok(!R.valid({...a.rites,t:{nope:5}}));assert.ok(!R.valid({...a.rites,auras:{ember:R.copiesFor(R.auraTiers)+1}}));assert.ok(!R.valid({...a.rites,ev:{...a.rites.ev,luck:16}}));
// Rough rates over many pulls match the table.
const m={scales:0};R.state(m,T0);m.rites.t.moon=1e8;const cnt={};for(let i=0;i<4000;i++)for(const r of R.pull(m,10,rng,T0).results)cnt[r.rarity]=(cnt[r.rarity]||0)+1;
assert.ok(cnt.rare/40000>.12&&cnt.rare/40000<.18,'rare rate '+cnt.rare/40000);
console.log('PASS Rites: win feed, rotation, welcome tickets, costs and the free pull, luck within 15, wings only at pull 1800, no auto next-rite tickets, Moonwell returns, Starfall choices, Bloom Jackpot Levels, new rite keeps tickets, shop and dust, auras and orb sets, validation, rates',JSON.stringify(cnt));
// Starlit Vouchers: universal, swapped 1:1 into the running rite.
const u={};R.state(u,T0);assert.equal(R.addVouchers(u,75,T0),75);assert.equal(R.redeem(u,100,T0),null);const rr=R.redeem(u,75,T0);assert.equal(rr.n,75);assert.equal(R.tickets(u,'moon'),R.welcome+75);assert.equal(R.vouchers(u),0);
assert.ok(R.valid(u.rites));assert.ok(!R.valid({...u.rites,v:-1}));// Win feed: deterministic AI wins from the clock (labelled ai), her own big prizes join under her name, newest first.
{const now=R.anchor+5*day,f1=R.feed({},now,20),f2=R.feed({},now,20);assert.equal(JSON.stringify(f1),JSON.stringify(f2));assert.equal(f1.length,20);assert.ok(f1.every(w=>w.ai&&w.t<=now&&R.feedNames.includes(w.name)));
for(let i=1;i<f1.length;i++)assert.ok(f1[i-1].t>=f1[i].t);
const me=R.feed({name:'Reina',rites:{log:[{t:now-1,kind:'wings',id:'fashion-wing-28'},{t:now-2,kind:'item',id:'exp1'}]}},now,40);assert.ok(me.some(w=>w.me&&w.kind==='wings'&&R.feedPrize(w)==='Moonwell Seraph Wings'));assert.ok(!me.some(w=>w.me&&w.kind==='item'));
const c={};for(let n=0;n<5760;n++){const w=R.feedAt(Math.floor(now/R.feedSlot)-n);if(w){const k=w.kind==='skin'&&R.skinOf(w.id)?.grand?'grand':w.kind;c[k]=(c[k]||0)+1}}const big=(c.wings||0)+(c.pet||0)+(c.grand||0);assert.ok(c.orb>c.aura&&c.aura>big&&big>(c.ultra||0));}
console.log('PASS Rites vouchers');
// Dragon Hoard: grand prize = the SP wings Hoardblade Seraph at pull 1,800 (2026-12-17; the MR elf is a Hoard Skin now), no ultra wings, Dragon Pearls drop, 10 Dragon Scales a pull, Accumulative Rewards, Scale Exchange, Resonance.
{const T1=R.anchor+R.eventDays*day+1000,d={scales:0,owned:['d0']};R.state(d,T1);assert.equal(R.rite(d.rites.ev.period).id,'ember');d.rites.t.ember=1e8;
 const kinds=new Set();let pearls=0;for(let i=0;i<180;i++)for(const r of R.pull(d,10,rng,T1).results){kinds.add(r.kind);if(r.id==='dragonPearl')pearls++}
 assert.ok(!kinds.has('ultra'),'no ultra in Dragon Hoard');assert.ok((d.reinaFashion?.wingSkins||[]).includes('fashion-wing-45')&&R.wingTier(d,'fashion-wing-45')>=1&&d.rites.ev.grand,'SP wings at 1800');assert.ok(!d.owned.includes('d54'),'pet is not the grand prize');assert.equal(R.grandOf(R.rite(d.rites.ev.period)).kind,'wings');assert.equal(R.grandRar(R.rite(d.rites.ev.period)),'SP');assert.ok(R.skinsOf(R.rite(d.rites.ev.period)).some(k=>k.id==='hoarddrake'),'elf is a Hoard Skin');assert.ok(pearls>0);
 assert.equal(d.rites.sc,1800*R.scalesPerPull);assert.equal(d.rites.ev.got.length,0);assert.equal(R.claimable(d).length,8);assert.equal(d.bag.dragonPearl,pearls);
 const tb=d.rites.t.ember;assert.equal(R.claimStep(d,110,rng,T1).length,1);assert.equal(d.rites.t.ember,tb+700);assert.equal(R.claimStep(d,110,rng,T1).length,0);assert.equal(R.claimStep(d,null,rng,T1).length,7);assert.equal(d.rites.ev.got.length,8);assert.equal(d.bag.dragonPearl,pearls+1);assert.equal(R.claimable(d).length,0);
 const t0=d.rites.t.ember;R.state(d,T1);assert.ok(t0>0);
 // Exchange: limits per rite; the pet again = 50 shards
 const sc=d.rites.sc;assert.ok(R.scaleBuy(d,1,T1));assert.ok(R.scaleBuy(d,1,T1));assert.equal(R.scaleBuy(d,1,T1),null);assert.equal(d.rites.sc,sc-4400);
 d.rites.sc+=30000;const pr=R.scaleBuy(d,0,T1);assert.equal(pr.kind,'pet');assert.ok(d.owned.includes('d54')&&pr.isNew,'exchange gives the Hoardflame Dragon pet');
 // Resonance: seven lit pearls + a chosen blessing
 d.bag.dragonPearl=9;assert.equal(R.resonate(d,rng,T1),null);assert.equal(R.resLight(d),1);assert.equal(R.resLight(d,true),6);assert.equal(d.rites.dl,7);assert.equal(d.bag.dragonPearl,2);
 assert.equal(R.resonate(d,rng,T1),null);assert.ok(R.resPick(d,3));const rz=R.resonate(d,rng,T1);assert.equal(rz.id,'chest3');assert.equal(d.rites.dl,0);
 assert.ok(R.valid(d.rites));assert.ok(!R.valid({...d.rites,dl:8}));assert.ok(!R.valid({...d.rites,ev:{...d.rites.ev,sx:{1:3}}}));
 // Exchange only while Dragon Hoard runs; the other rites keep their wings
 const o={scales:0};R.state(o,T0);o.rites.sc=1e5;assert.equal(R.scaleBuy(o,1,T0),null);assert.equal(R.grandOf(R.list[0]).kind,'wings');
 // legacy Dragonfire Crest owners keep its stats and tiers
 const l={reinaFashion:{wingSkins:['fashion-wing-29']},rites:{t:{},auras:{},aura:'',orbs:{},dust:0,ev:null,wc:{'fashion-wing-29':2}}};assert.ok(R.valid(l.rites));assert.equal(R.bonus(l).attack,R.wingStats.attack*R.starMul(R.starsFrom(3,R.wingTiers)));}
console.log('PASS Rites Dragon Hoard');
// Rite skins: each rite rolls only its own; first copy unlocks the elf / mount, copies are tiers, then stardust.
{const T1=R.anchor+R.eventDays*day+3600e3;assert.equal(R.rite(R.period(T1)).id,'ember');
 assert.ok(R.list.every(r=>R.oddsOf(r).skin>0&&R.skinsOf(r).length>=5));assert.equal(new Set(R.allSkins.map(k=>k.id)).size,R.allSkins.length);
 const o={scales:0};R.state(o,T1);o.rites.t.ember=1e6;let got=0,sd=3;const rr=()=>(sd=(sd*1664525+1013904223)%4294967296)/4294967296;
 for(let i=0;i<600;i++){const r=R.pull(o,10,rr,T1);got+=r.results.filter(x=>x.kind==='skin').length;}
 assert.ok(got>=4&&got<=30,'skins in 6000 pulls: '+got);assert.ok(R.valid(o.rites));
 const m={scales:0};R.state(m,T1);const v=m.rites,e=R.skinPrize(R.skinOf('hoardjade')),w=R.skinPrize(R.skinOf('hoard-wyrm'));
 assert.ok(R.give(m,v,{...e}).isNew);assert.ok(m.companionSkins.includes('elf:hoardjade'));R.give(m,v,{...w});assert.ok(m.mountsOwned.includes('hoard-wyrm'));
 for(let i=0;i<R.copiesFor(R.skinTiers)-1;i++)R.give(m,v,{...e});assert.equal(R.skinTier(m,'hoardjade'),R.skinTiers);const d=v.dust;assert.equal(R.give(m,v,{...e}).dust,R.skinDust.ur);assert.equal(v.dust,d+R.skinDust.ur);
 assert.equal(R.bonus(m).attack,Math.round(R.skinStats['elf-ur'].attack*R.starMul(R.skinTiers))+R.skinStats['mount-ur'].attack);assert.ok(R.valid(v));
 assert.equal(R.valid({...v,sk:{nope:1}}),false);assert.equal(R.valid({...v,sk:{hoardjade:R.copiesFor(R.skinTiers)+1}}),false);
 // Moonwell gives only Moonwell skins
 const q={scales:0};R.state(q,T0);q.rites.t.moon=1e6;const mine=new Set(R.skinsBy.moon.map(k=>k.id));let mg=0;for(let i=0;i<600;i++)for(const x of R.pull(q,10,rr,T0).results)if(x.kind==='skin'){mg++;assert.ok(mine.has(x.id),x.id);}
 assert.ok(mg>=1,'moon skins '+mg);const sw=R.skinPrize(R.skinOf('moon-swan'));R.give(q,q.rites,{...sw});assert.ok(q.mountsOwned.includes('moon-swan'));assert.ok(R.valid(q.rites));}
console.log('PASS Rites Hoard Skins');
// Ticket packs: nine dearer-each-time packs once each, then 500 tickets for packMore prisms without limit; old index 9 still valid.
{const p={scales:1e5};R.state(p,T0);assert.equal(R.packs.length,9);const n=R.packs.length;const t0=R.tickets(p,'moon');
 for(let k=0;k<3;k++)assert.ok(R.buyPack(p,n,T0));assert.equal(p.rites.ev.more,3);assert.equal(R.tickets(p,'moon'),t0+3*R.packTickets);assert.equal(p.scales,1e5-3*R.packMore);
 assert.equal(R.buyPack(p,n+1,T0),null);assert.ok(R.valid(p.rites));p.rites.ev.packs.push(9);assert.ok(R.valid(p.rites));p.rites.ev.packs.push(10);assert.equal(R.valid(p.rites),false);}
console.log('PASS Rites ticket packs');
// Faction Record: deterministic per faction, only the running rite, members from the faction's servers, her prizes in her faction.
{const now=T0+3*864e5,p={name:'Reina'};R.state(p,now);const a=R.factionFeed(p,1,0,now),b=R.factionFeed(p,1,0,now),c=R.factionFeed(p,2,0,now);
 assert.ok(a.length>10);assert.deepEqual(a,b);assert.notDeepEqual(a.map(w=>w.t+w.name),c.map(w=>w.t+w.name));
 const start=R.ends(R.period(now)-1);assert.ok(a.every(w=>w.t>=start&&w.t<=now&&w.server>=11&&w.server<=20&&w.rite===R.rite(R.period(now)).id));
 p.rites.log=[{t:now-1000,kind:'item',id:'chest2',n:2,rarity:'rare'}];assert.ok(R.factionFeed(p,0,0,now).some(w=>w.me&&w.n===2));assert.ok(!R.factionFeed(p,1,0,now).some(w=>w.me));}
console.log('PASS Rites faction record');
// Dragon Hoard's wide prize table (user photos, 2026-12-06): treasures (3-Star Red coffer, Sun stone, soul, feather), pet shards,
// gear crates and gem boxes; souls / feathers add lasting stats once used, up to hoardMax.
{const T1=R.anchor+R.eventDays*day+1000,d={scales:0,owned:['d0']};R.state(d,T1);d.rites.t.ember=1e8;const seen=new Set();
 for(let i=0;i<1200;i++)for(const r of R.pull(d,10,rng,T1).results)seen.add(r.kind==='item'?r.id:r.kind);
 for(const k of ['hoardCoffer','shadeSoul','sparrowFeather','setSun','gearbox','gembox','compGearStone',...(R.shardPets().length?['shards']:[])])assert.ok(seen.has(k),'drops '+k);
 if(R.shardPets().length)assert.ok(Object.keys(d.petShards||{}).length>0);
 const v=d.rites;v.hs={};for(let i=0;i<R.hoardMax;i++)assert.ok(R.hoardUse(d,'soul',T1));assert.equal(R.hoardUse(d,'soul',T1),false);
 assert.equal(R.bonus(d).attack>=120*R.hoardMax,true);assert.ok(R.valid(v));v.hs.soul=99;assert.ok(!R.valid(v));}
console.log('PASS Rites Dragon Hoard prize table');
// Moonwell = the wings rite (user 2026-12-06: "in magic rite players win the wings mostly"): four UR wings of its own drop in band
// wingset; each copy is a star; stats count, saves validate; other rites never give them.
{const q={scales:0};R.state(q,T0);q.rites.t.moon=1e8;const ids=new Set(R.wingsBy.moon.map(w=>w.id));let n=0,sk=0;
 for(let i=0;i<1000;i++)for(const x of R.pull(q,10,rng,T0).results){if(x.kind==='wings'&&ids.has(x.id))n++;if(x.kind==='skin')sk++;}
 assert.ok(n>=15&&n<=50,'moon wing set in 10000 pulls: '+n);assert.ok(n>sk,'wings more than skins '+n+'/'+sk);
 for(const id of ids)assert.ok(q.reinaFashion.wingSkins.includes(id));assert.ok(R.valid(q.rites));
 assert.ok((q.rites.ce||0)>0,'repeats become Celestial Essence');assert.equal(R.valid({...q.rites,wc:{'fashion-wing-33':R.copiesFor(R.wingTiers)}}),false);
 const z={};R.state(z,T0);R.give(z,z.rites,{kind:'wings',id:'fashion-wing-34',name:'x',rarity:'mythic'});assert.equal(R.bonus(z).attack,R.wingStatsOf('fashion-wing-34').attack);
 assert.equal(R.wingNameOf('fashion-wing-35'),'Lunar Lace');assert.equal(R.wingRite('fashion-wing-36').id,'moon');
 const T2=R.anchor+2*R.eventDays*day+1000,o={scales:0};R.state(o,T2);o.rites.t.star=1e8;for(let i=0;i<500;i++)for(const x of R.pull(o,10,rng,T2).results)assert.ok(!(x.kind==='wings'&&ids.has(x.id)));}
console.log('PASS Rites Moonwell wings');
// Rite Seals: every pull pays a seal; seals buy a copy of a prize of the running rite; grand at the guarantee price; kept across rites.
{const s={scales:0};R.state(s,T0);s.rites.t.moon=1e8;const rite=R.rite(R.period(T0));R.pull(s,10,rng,T0);R.pull(s,1,rng,T0);assert.equal(s.rites.ps,11*R.sealPerPull);
 assert.equal(R.sealBuy(s,'aura',rite.id,T0),null);s.rites.ps=R.sealCost.aura;const a0=s.rites.auras[rite.id]||0;const r=R.sealBuy(s,'aura',rite.id,T0);
 assert.ok(r&&r.kind==='aura');assert.equal(s.rites.auras[rite.id],a0+1);assert.equal(s.rites.ps,0);assert.ok(R.valid(s.rites));
 assert.equal(R.sealBuy(s,'aura','star',T0),null,'other rite aura not sold');assert.ok(!R.sealShop(s,T0).some(x=>x.id===R.ultra.id),'no ultra');
 s.rites.ps=R.sealCost.grand;const g=R.sealBuy(s,'grand',rite.wings,T0);assert.ok(g&&s.reinaFashion.wingSkins.includes(rite.wings));
 s.rites.ps=5;const T3=R.anchor+R.eventDays*day+1000;R.state(s,T3);assert.equal(s.rites.ps,5,'seals kept');assert.equal(R.valid({...s.rites,ps:-1}),false);}
console.log('PASS Rites seals');
// Something new (2026-12-16): pull 150 = a prize she lacks when nothing new came, pull 300 = a rite skin or aura she lacks,
// a rite of 100+ pulls with nothing new moves the next rite's gift to pull 60.
{ const nv={scales:0};R.state(nv,T0);nv.rites.t.moon=1e6;const nev=()=>.999;const gifts=[];
  for(let i=0;i<300;i++)for(const r of R.pull(nv,1,nev,T0).results)if(r.gift)gifts.push([nv.rites.ev.pulls,r.gift,r.isNew]);
  assert.deepEqual(gifts.map(g=>g[0]+g[1]),R.feedRand(R.period(T0),77)<R.rareShare?['150new','300rare']:['150new'],'novelty gifts '+JSON.stringify(gifts));assert.ok(gifts.every(g=>g[2]),'gifts are new');
  const T1=T0+R.eventDays*864e5;const nx=R.rite(R.period(T1)).id;nv.rites.t[nx]=1e6;R.state(nv,T1);assert.ok(nv.rites.fav!==R.period(T1),'a rite with new prizes earns no favour');
  const f={scales:0};R.state(f,T0);f.rites.t.moon=1e6;f.rites.rel={};for(let i=0;i<120;i++)R.pull(f,1,()=>.9,T0);f.rites.ev.nw=0;R.state(f,T1);f.rites.t[nx]=1e6;assert.equal(f.rites.fav,R.period(T1));
  let at=0;for(let i=0;i<80&&!at;i++)for(const r of R.pull(f,1,nev,T1).results)if(r.gift==='new')at=f.rites.ev.pulls;assert.equal(at,R.newAtFav,'favour gift at 60');
  assert.ok(R.valid(f.rites)&&R.valid(nv.rites),'valid with rel / fav / nw');
  { const al={scales:0};R.state(al,T0);al.rites.t.moon=1e6;let x=11;const rg=()=>(x=(x*16807)%2147483647)/2147483647;const seq=[];for(let i=0;i<4000;i++)for(const r of R.pull(al,1,rg,T0).results)if(!r.gift&&(r.kind==='skin'||r.kind==='wings'))seq.push(r.isNew?1:0);
    assert.ok(seq.length>5,'showpieces '+seq.length);assert.ok(R.valid(al.rites)&&(al.rites.ln===0||al.rites.ln===1),'ln saved'); }
  console.log('PASS Rites something new'); }
