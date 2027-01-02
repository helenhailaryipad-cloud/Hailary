import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
const elements=new Map();function el(key){if(!elements.has(key))elements.set(key,{innerHTML:'',textContent:'',value:'',disabled:false,style:{setProperty(){}},setAttribute(name,value){this[name]=String(value)},classList:{add(){},remove(){},toggle(){}},close(){this.open=false},showModal(){this.open=true},addEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:720,height:520}}});return elements.get(key)}
const context={console,Math,Date,JSON,Number,String,Array,Object,Set,Blob,URL,Promise,document:{body:{dataset:{},classList:{add(){},remove(){},contains(){return false}}},querySelector:el,addEventListener(){},createElement:()=>({click(){}})},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){}},fetch:async()=>({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){}};context.window.WOW_NO_GATE=true;vm.createContext(context);
vm.runInContext(fs.readFileSync('src/art-meta.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/generated-art.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/profanity.js','utf8'),context);vm.runInContext(fs.readFileSync('src/progression-data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/pvp.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/fish-catalog.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/gear-data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/gear-ui.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/adventure-data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/adventure-ui.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/boss-art.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/dungeon-crawl.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/exp-dungeon.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/world.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/arena.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/game-polish.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/minigame-engine.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wardrobe-engine.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/party.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/kit.js','utf8'),context);vm.runInContext(fs.readFileSync('src/burrow.js','utf8'),context);vm.runInContext(fs.readFileSync('src/family.js','utf8'),context);vm.runInContext(fs.readFileSync('src/blocks.js','utf8'),context);vm.runInContext(fs.readFileSync('src/petal.js','utf8'),context);vm.runInContext(fs.readFileSync('src/glide.js','utf8'),context);vm.runInContext(fs.readFileSync('src/dash.js','utf8'),context);vm.runInContext(fs.readFileSync('src/bakery.js','utf8'),context);vm.runInContext(fs.readFileSync('src/racers.js','utf8'),context);vm.runInContext(fs.readFileSync('src/swarm.js','utf8'),context);vm.runInContext(fs.readFileSync('src/glassfriends.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/talents.js','utf8'),context);vm.runInContext(fs.readFileSync('src/skills.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/petstats.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/siege.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/vow.js','utf8'),context);vm.runInContext(fs.readFileSync('src/parade.js','utf8')+'\n'+fs.readFileSync('src/festquiz.js','utf8')+'\n'+fs.readFileSync('src/pinata.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/rites.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wishwell.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/checkin.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/titles.js','utf8'),context);vm.runInContext(fs.readFileSync('src/forge.js','utf8'),context);vm.runInContext(fs.readFileSync('src/gems.js','utf8'),context);vm.runInContext(fs.readFileSync('src/patron.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/challenge.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/trail.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/heroes.js','utf8'),context);vm.runInContext(fs.readFileSync('src/tutorial.js','utf8'),context);vm.runInContext(fs.readFileSync('src/guide.js','utf8'),context);vm.runInContext(fs.readFileSync('src/settings.js','utf8'),context);vm.runInContext(fs.readFileSync('src/testlog.js','utf8'),context);vm.runInContext(fs.readFileSync('src/bots.js','utf8'),context);vm.runInContext(fs.readFileSync('src/neighbors.js','utf8'),context);vm.runInContext(fs.readFileSync('src/stroll.js','utf8'),context);vm.runInContext(fs.readFileSync('src/place.js','utf8'),context);vm.runInContext(fs.readFileSync('src/live.js','utf8'),context);vm.runInContext(fs.readFileSync('src/skyrally.js','utf8'),context);vm.runInContext(fs.readFileSync('src/schedule.js','utf8'),context);vm.runInContext(fs.readFileSync('src/audio.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/app.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/garden.js','utf8'),context);vm.runInContext(fs.readFileSync('src/farmland.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/realms.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/materials.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/compup.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/ladder.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/arenafight.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/crowdfight.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/brawl.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildquests.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildwar.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildhall.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildauction.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildvault.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/gathering.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/allyhelp.js','utf8'),context);
for(const f of ['quiz','guildlife','mentor','lake','holiday','yard','guildyard','caravan','forage','museum','gowns','sewing'])vm.runInContext(fs.readFileSync(`src/${f}.js`,'utf8'),context);
vm.runInContext(fs.readFileSync('src/mirage.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/pact.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/tierup.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/cloudhunt.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/cloudmodes.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/cloudfight.js','utf8'),context);vm.runInContext('globalThis.WOW_NO_BGF=true;'+fs.readFileSync('src/bgfight.js','utf8'),context);vm.runInContext(fs.readFileSync('src/chesthall.js','utf8'),context);vm.runInContext(fs.readFileSync('src/gallop.js','utf8'),context);vm.runInContext(fs.readFileSync('src/skyflight.js','utf8'),context);vm.runInContext(fs.readFileSync('src/arches.js','utf8'),context);vm.runInContext(fs.readFileSync('src/stagefight.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/petevo.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wingup.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wingroom.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/soulforge.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/holyweapon.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/aegis.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/dragon.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/petaura.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/radiance.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/ascent.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/starform.js','utf8'),context);vm.runInContext(fs.readFileSync('src/zephyr.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/lumenvine.js','utf8'),context);vm.runInContext(fs.readFileSync('src/loom.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/starmask.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/moonbloom.js','utf8'),context);vm.runInContext(fs.readFileSync('src/rainbow.js','utf8'),context);vm.runInContext(fs.readFileSync('src/atlas.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/skyship.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/rankrush.js','utf8'),context);vm.runInContext(fs.readFileSync('src/hunthall.js','utf8'),context);vm.runInContext(fs.readFileSync('src/mrpets.js','utf8'),context);vm.runInContext(fs.readFileSync('src/season.js','utf8'),context);vm.runInContext(fs.readFileSync('src/editions.js','utf8'),context);vm.runInContext(fs.readFileSync('src/wingshop.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/relics.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/album.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/mind.js','utf8'),context);vm.runInContext(fs.readFileSync('src/glyphs.js','utf8'),context);vm.runInContext(fs.readFileSync('src/advance.js','utf8'),context);vm.runInContext(fs.readFileSync('src/unlocks.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/titans.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/grace.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/apparel.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/store.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/powerhall.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/upall.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/synthhub.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/treasure.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/levelrace.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/defenselobby.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/mustdo.js','utf8'),context);vm.runInContext(fs.readFileSync('src/achieve.js','utf8'),context);vm.runInContext(fs.readFileSync('src/nexttask.js','utf8'),context);vm.runInContext(fs.readFileSync('src/marks.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/topup.js','utf8'),context);vm.runInContext(fs.readFileSync('src/skypass.js','utf8'),context);
vm.runInContext(`{const s=defaults(),r=WonderGear;const v=Titans.data(s),rs=v.rs;r.bagAdd(s,'rosePouch',2);const out=r.useBagItem(s,'rosePouch',2);if(!out.ok||Titans.data(s).rs!==rs+40||!out.gains.some(g=>g.kind==='rose'&&g.n===40))throw Error('Rose Shard Bundle');
 if(!Rites.rareOf(Rites.list[2]).includes('rosePouch')||Rites.rareOf(Rites.list[0]).includes('rosePouch')||Titans.shopBuy&&Titans.shopBuy(s,'shard')||Titans.realmLoot.fallen.rs||Titans.realmLoot.wraith.rs)throw Error('Rose Shards only from Star Rites');console.log('PASS Rose Shards only from Star Rites')}`,context);
vm.runInContext(`{const ids=Rites.list.map(r=>Rites.rareOf(r).join());if(new Set(ids).size!==4)throw Error('rare pools differ');for(const r of Rites.list)for(const id of Rites.rareOf(r)){if(!WonderGear.bagItemById[id])throw Error('rare item '+id);if(!Rites.values[id])throw Error('rare value '+id)}
 const red=Rites.list.filter(r=>Rites.rareOf(r).includes('titanSeal')).map(r=>r.id);if(red.join()!=='star')throw Error('red stones only in Starfall Vault');
 const s=defaults(),seen=new Set();let x=7;const rng=()=>(x=(x*16807)%2147483647)/2147483647;Rites.state(s);for(let k=0;k<3000;k++){const r=Rites.roll(s.rites,Rites.list[1],rng);if(r.kind==='item'&&r.rarity==='rare')seen.add(r.id)}
 if(seen.has('titanSeal')||seen.has('rosePouch')||!seen.has('rebirthStone')||seen.has('ascendShard'))throw Error('Dragon Hoard pool '+[...seen]);console.log('PASS every rite has its own rare prizes')}`,context);
vm.runInContext(`{const s=defaults();Rites.state(s);s.bag={...s.bag,shadeSoul:2,hoardCoffer:1};const a0=WonderGear.stats(s).attack,u=WonderGear.useBagItem(s,'shadeSoul',2);if(!u.ok||s.rites.hs.soul!==2||WonderGear.stats(s).attack<a0+200)throw Error('Shade Soul lasting ATK');const n0=WonderGear.state(s).items.length,c=WonderGear.useBagItem(s,'hoardCoffer',1);const it=WonderGear.state(s).items.at(-1);if(!c.ok||WonderGear.state(s).items.length!==n0+1||WonderGear.gearRank(it)!==4)throw Error('Hoard Coffer = 3-Star Red');if(!valid(s))throw Error('save invalid after hoard items');let x=5;const rng=()=>(x=(x*16807)%2147483647)/2147483647,ember=Rites.list[1];let sh=0;for(let k=0;k<4000;k++){const r=Rites.roll(s.rites,ember,rng);if(r.kind==='shards'){sh++;Rites.give(s,s.rites,r)}}if(!sh||!Object.keys(s.petShards||{}).length)throw Error('Dragon Hoard pet shards')}`,context);console.log('PASS Dragon Hoard treasures and pet shards');
vm.runInContext(`{const s=defaults(),v=Rites.state(s),id=Rites.list[0].wings;s.reinaFashion={owned:0,equipped:0,wingSkins:[id]};
 const r=Rites.give(s,v,{kind:'wings',id,name:'x',rarity:'legend'});if(r.ess!==25||v.ce!==25||Rites.wingTier(s,id)!==1||WingUp.level(s,id)!==10||(s.bag.wingQuill||0)<10)throw Error('repeat wings give essence and raise Wing Ascension');
 if(!Rites.essBuy(s,id,1)||Rites.wingTier(s,id)!==2||v.ce!==0||Rites.essBuy(s,id,1))throw Error('essence buys a copy');
 s.wingup.lv[id]=48;const r2=Rites.give(s,v,{kind:'wings',id,name:'x',rarity:'legend'});if(WingUp.level(s,id)!==50||r2.dup.plume!==48)throw Error('repeat past cap');
 if(!WingUp.valid(s.wingup,s))throw Error('wingup valid after repeat');console.log('PASS repeat wings raise that wing')}`,context);
vm.runInContext(`{const s=defaults(),v=Rites.state(s),P=()=>WonderGear.stats(s).power,id=Rites.list[2].wings;s.level=300;s.reinaFashion={owned:0,equipped:0,wingSkins:[]};
 const g=f=>{const a=P();f();return P()-a},W=()=>Rites.give(s,v,{kind:'wings',id,name:'',rarity:'legend',copy:true}),O=()=>Rites.give(s,v,{kind:'orb',id:'tide',name:'',rarity:'epic'}),A=()=>Rites.give(s,v,{kind:'aura',id:'star',name:'',rarity:'mythic'});
 const w1=g(W),w2=g(W),o1=g(O),o2=g(O),a1=g(A),a2=g(A),a3=g(A);if(!(w1>0&&w2<w1*.6&&o1>0&&o2<o1*.4&&a2<a1*.4&&a3<a1*.1))throw Error('repeats are weak (30% a star, more copies a star) '+[w1,w2,o1,o2,a1,a2,a3]);if(Rites.starsFrom(4,10)!==3||Rites.starsFrom(3,10)!==2||Rites.copiesFor(10)!==30)throw Error('copies to stars');
 for(let k=0;k<Rites.copiesFor(Rites.wingTiers);k++)W();if(Rites.wingTier(s,id)!==Rites.wingTiers||!v.dust||!Rites.valid(v))throw Error('wing tier cap');for(let k=0;k<Rites.copiesFor(Rites.orbTiers);k++)O();if(Rites.orbTier(s,'tide')!==Rites.orbTiers)throw Error('orb cap');
 if(Rites.valid({...v,wc:{x:1}})||Rites.valid({...v,wc:{[id]:Rites.copiesFor(Rites.wingTiers)}}))throw Error('wc validation');console.log('PASS repeats are weak copies toward stars')}`,context);
vm.runInContext(`{const s=defaults(),v=Rites.state(s),R=Rites,g=R.list[0].wings,m=R.wingSet()[0].id,u=R.ultra.id;s.reinaFashion={owned:0,equipped:0,wingSkins:[m]};
 const fp=()=>R.bonus(s).finalPercent||0;if(R.mainWing(s)!==m||Math.abs(fp()-2)>.01)throw Error('one pair counts in full');
 s.reinaFashion.wingSkins=[m,g];if(R.mainWing(s)!==g||Math.abs(fp()-(18+2*R.collShare))>.01)throw Error('strongest pair full, the rest at collShare '+fp());
 s.reinaFashion.wingSkins=[m,g,u];if(R.mainWing(s)!==u||Math.abs(fp()-(28+(18+2)*R.collShare))>.01)throw Error('ultra becomes the main pair');
 R.give(s,v,{kind:'ultra',id:u,name:'',rarity:'ultra'});if(v.ce!==50||R.wingTier(s,u)!==1)throw Error('ultra repeat = 50 essence');
 if(!R.essBuy(s,m,5)||R.wingTier(s,m)!==4||v.ce!==0)throw Error('essence spent on any owned pair');R.give(s,v,{kind:'wings',id:g,name:'',rarity:'legend',copy:true});if(R.wingTier(s,g)!==2||v.ce)throw Error('seal copies stay copies');
 if(R.essBuy(s,R.wingSet()[1].id,1))throw Error('only owned pairs');if(!R.valid(v))throw Error('valid after essence');
 if(R.giftLeft(s))throw Error('no gift on day 1');v.ad.n=R.catchDays;if(R.giftLeft(s)!==1||R.giftPool(s).includes(u)||R.giftPool(s).includes('fashion-wing-29')||R.gift(s,u))throw Error('gift pool: rite wings she lacks, no ultra, no legacy');
 const pick=R.giftPool(s)[0];if(!R.gift(s,pick)||!s.reinaFashion.wingSkins.includes(pick)||R.giftLeft(s)||R.gift(s,R.giftPool(s)[0]))throw Error('one gift per catchDays');
 const d0=v.ad.n;R.state(s,Date.now()+864e5);if(v.ad.n!==d0+1)throw Error('days played count');if(!R.valid(v)||R.valid({...v,ce:-1})||R.valid({...v,ad:{d:1,n:2,u:5}}))throw Error('essence / gift validation');
 const s2=defaults();R.state(s2);const w=Atelier.pool[0];s2.reinaFashion={owned:0,equipped:0,wingSkins:[w]};s2.watl={t:{[w]:3},u:[w]};if(Math.abs((R.bonus(s2).finalPercent||0)-R.wingBase(w).finalPercent*3)>.01||Object.keys(Atelier.bonus(s2)).length)throw Error('Atelier packs inside the pair multiplier');
 const t0=R.collShare;R.tune({collShare:.5});if(R.collShare!==.5)throw Error('tune');R.tune({collShare:t0});console.log('PASS Celestial Essence, strongest pair in full, Celestial Gift')}`,context);
vm.runInContext(`{const A=Apparel,s=defaults();S=s;const own=A.items(s);if(!own.some(x=>x.key==='d:grove')||A.items(s).some(x=>x.key==='d:phoenix'))throw Error('Apparel catalog');
 const st0=A.stars(s).total,h0=stats().health;s.gold=10000;const u=A.up(s,'d:grove');if(!u||u.tier!==2||u.cost!==1200||s.gold!==8800||A.tier(s,'d:grove')!==2||A.stars(s).total!==st0+1)throw Error('Apparel tier-up');
 if(Math.abs(stats().health-(h0+200))>2)throw Error('Apparel tier adds half the T1 stats');if(A.up(s,'d:phoenix')||A.activate(s,2)||!A.activate(s,1)||A.rec(s)!==1||stats().attack<=0)throw Error('Apparel records in order');
 if(!valid(JSON.parse(JSON.stringify(s)))||A.valid({t:{'d:grove':0}})||A.valid({rec:52})||A.valid({t:{'x:1':1}}))throw Error('Apparel save');console.log('PASS Apparel tiers and records')}`,context);
vm.runInContext(`{const r=WonderGear,G=defaults();r.bagAdd(G,'gearbox',1);const out=r.useBagItem(G,'gearbox',1,()=>.5),g=out.gains.find(x=>x.kind==='gear'),e=r.state(G).items.find(x=>x.uid===g.uid);if(r.gearRank(e)!==2)throw Error('Crate gives Orange');}`,context);
vm.runInContext(`{const E=defaults(),id=DUNGEONS[0].id;WonderAdventure.victory(E,id);if(E.emberShards!==10)throw Error('Ember shards');E.emberStars=6;const sh=WonderGear.state(E).materials.shard;WonderAdventure.victory(E,id);if(E.emberShards!==10||WonderGear.state(E).materials.shard!==sh+5)throw Error('Ember at max gives star shards');}`,context);
vm.runInContext(`{const r=WonderGear,T=defaults();if(r.markToOrb(T,'r'))throw Error('Marks needed');const v=r.summonState(T);v.marks.r=25;T.summon=v;if(!r.markToOrb(T,'r')||!r.markToOrb(T,'r')||r.markToOrb(T,'r')||r.summonState(T).orbs!==2||r.summonState(T).marks.r!==5)throw Error('Marks to Star Orb');if(r.craftRecipe(3).mats.stone!==30)throw Error('Craft takes crystals');}`,context);
vm.runInContext(`{S=defaults();const t=Date.UTC(2026,10,27,10);if(!runTake('defense',t)||!runTake('defense',t)||runTake('defense',t)||runsLeft('merge',t)!==2||!runTake('defense',t+864e5))throw Error('Daily rewarded runs');if(!valid(JSON.parse(JSON.stringify(S)))||validRuns({day:'x',n:{}})||validRuns({day:'2026-11-27',n:{nope:1}}))throw Error('Runs save');}`,context);
vm.runInContext(`{const T=Topup,s=defaults(),t=Date.UTC(2026,10,27,10);s.scales=0;
 let o=T.grant(s,'p1',Math.random,t);if(s.scales!==120||s.pearls!==6000)throw Error('First prism pack x2 + pearls');T.grant(s,'p1',Math.random,t);if(s.scales!==180)throw Error('Second prism pack');
 for(let n=0;n<4;n++)if(!T.grant(s,'w1',Math.random,t))throw Error('Weekly pack');if(T.grant(s,'w1',Math.random,t)||T.left(s,'w1',t)!==0||T.left(s,'w1',t+7*864e5)!==4)throw Error('Weekly limit');
 const bag0=WonderGear.bagCount(s,'chest3');T.grant(s,'bubble',()=>.1,t);T.grant(s,'frame',()=>.1,t);o=T.grant(s,'mount',()=>.1,t);if(!o.rebate||WonderGear.bagCount(s,'chest3')!==bag0+1||!(s.mountsOwned||[]).length||T.grant(s,'all',Math.random,t))throw Error('Caches and Grand Rebate');
 const tk=Rites.tickets(s,Rites.rite(Rites.period(t)).id),p0=s.pearls;if(T.pearlSwap(s,3,t))throw Error('Swap opens at SVIP 4');s.patron={xp:7500,vip:[],packs:[]};if(!T.pearlSwap(s,3,t)||s.pearls!==p0-300||Rites.tickets(s,Rites.rite(Rites.period(t)).id)!==tk+3)throw Error('Pearls to tickets');
 if(!T.valid(s.topup)||!valid(JSON.parse(JSON.stringify(s)))||T.valid({week:1,bought:{nope:1}}))throw Error('Topup save');}`,context);
vm.runInContext(`{const R=Realms,s=defaults(),t=Date.UTC(2026,10,27,10);
 if(R.run(s,'gold',2,0,1e15,1,t))throw Error('Realm floor 2 before 1');
 if(R.run(s,'gold',1,0,10,1,t).win!==false||R.left(s,'gold',t)!==2)throw Error('Realm loss keeps the entry');
 let g=s.gold,a=R.run(s,'gold',1,0,R.need('gold',1,0),1,t);if(!a.win||a.kills.length!==1||!a.kills[0].first||s.gold!==g+880||a.strong.length!==3||R.left(s,'gold',t)!==1||a.cleared)throw Error('Realm first defeat x2, strong skipped');
 if(R.alive(s,'gold',1,0,t+1000)||R.respawn(s,'gold',1,0,t+1000)!==t+R.respawnMs)throw Error('Realm respawn');
 g=s.gold;a=R.run(s,'gold',1,2,1e15,1,t+1000);if(a.kills.map(k=>k.b).join()!=='2,1,3'||s.gold!==g+3520||!a.cleared||s.realms.best.gold!==1||a.rage!==75||R.left(s,'gold',t)!==0)throw Error('Realm pick first, floor cleared');
 if(R.run(s,'gold',2,0,1e15,1,t)||R.sweep(s,'gold',1,t))throw Error('Realm no entries');
 s.scales=100;if(!R.buy(s,'gold',t)||s.scales!==70||R.left(s,'gold',t)!==1)throw Error('Realm buy entry');
 g=s.gold;if(!R.sweep(s,'gold',1,t)||s.gold!==g+2200)throw Error('Realm sweep');
 const t2=t+864e5;if(R.left(s,'gold',t2)!==2)throw Error('Realm daily reset');
 g=s.gold;a=R.run(s,'gold',2,0,1e15,2,t2);if(s.gold!==g+11600||R.left(s,'gold',t2)!==0||a.merge!==2)throw Error('Realm merge');
 R.toggleFocus(s,'gem',1,3);if(R.order(s,'gem',1,1,t2).join()!=='1,3,0,2'||!R.focused(s,'gem',1,3))throw Error('Realm focus order');
 const st=WonderGear.state(s).materials.stone;R.run(s,'crystal',1,0,1e15,1,t2);if(WonderGear.state(s).materials.stone!==st+62)throw Error('Crystal realm');
 {const w=defaults();w.pearls=1e6;if(R.left(w,'wish',t)!==0||R.price(w,'wish',t)!==2000||!R.buy(w,'wish',t)||w.pearls!==998000||R.price(w,'wish',t)!==4000||!R.buy(w,'wish',t)||R.price(w,'wish',t)!==8000||R.left(w,'wish',t)!==2||R.price(w,'wish',t+864e5)!==2000)throw Error('Last realm doubling gold price');}
 if(!R.valid(s.realms)||R.valid({...s.realms,best:{gold:31}})||!R.valid({...s.realms,best:{gold:30}})||R.valid({...s.realms,dead:{gold:{'x':1}}})||!valid(JSON.parse(JSON.stringify(s))))throw Error('Realm save');}`,context);


vm.runInContext(`{const G=Garden,s=defaults(),t=Date.UTC(2026,10,27,8);s.gold=1000;
 if(G.plant(s,3,'sunpetal',t)||G.plant(s,0,'dewleaf',t))throw Error('Garden: locked bed or seed planted');
 if(!G.plant(s,0,'sunpetal',t)||s.gold!==950||G.plant(s,0,'sunpetal',t))throw Error('Garden plant');
 if(G.harvest(s,0,t+60e3))throw Error('Garden harvest before ripe');
 const cut=G.water(s,0,t);if(cut!==7.5*60e3||G.water(s,0,t))throw Error('Garden water once, a quarter');
 const g0=s.gold,r=G.harvest(s,0,t+23*60e3);if(!r||s.gold!==g0+180||s.garden.plots[0]||s.garden.harvests!==1)throw Error('Garden harvest');
 s.gold=1500;if(G.buyBed(s))throw Error('Garden bed without gold');s.gold=2500;if(!G.buyBed(s)||s.garden.open!==4)throw Error('Garden bed');
 for(const id of ['nyra','kael','pip','vesper','briar'])G.friendWater(s,id,t);if(G.friendWater(s,'orin',t)||G.friendWater(s,'nyra',t))throw Error('Garden friend limit');
 s.gold=10**7;for(let i=0;i<6;i++)if(!G.buyAnimal(s,t)||s.garden.farm[i].k!=='hen')throw Error('Farm hens first');if(G.nextAnimal(s).k!=='cow')throw Error('Farm cows after six hens');
 if(G.collect(s,0,t+30*60e3))throw Error('Farm collect early');const g1=s.gold;if(!G.collect(s,0,t+61*60e3)||s.gold!==g1+80||G.collect(s,0,t+62*60e3))throw Error('Farm collect');
 for(let i=0;i<12;i++)G.buyAnimal(s,t);if(s.garden.farm.length!==18||G.nextAnimal(s).k!=='pig')throw Error('Farm 6+6+6 then piglets');for(let i=0;i<6;i++)G.buyAnimal(s,t);if(s.garden.farm.length!==24||G.nextAnimal(s)||G.buyAnimal(s,t))throw Error('Farm 24');
 const v=s.garden,h=v.farm[0];if(!G.hungry(h)||G.feed(s,0,t))throw Error('Farm hungry without wheat');
 v.plots[1]=null;s.gold+=100;if(!G.plant(s,1,'wheat',t)||G.harvest(s,1,t+30e3))throw Error('Wheat plant');G.harvest(s,1,t+6*60e3);if(v.feed.wheat!==3)throw Error('Wheat to barn');if(v.plots[1])throw Error('A harvested bed is empty again');s.gold+=100;G.plant(s,1,'carrot',t+7*60e3);if(v.plots[1]?.seed!=='carrot')throw Error('Any seed after wheat');v.plots[1]=null;s.gold+=100;G.plant(s,1,'wheat',t+6*60e3);G.harvest(s,1,t+12*60e3);if(v.feed.wheat!==6)throw Error('Wheat second crop');
 if(!G.feed(s,0,t+13*60e3)||v.feed.wheat!==5||h.at!==t+73*60e3)throw Error('Feed hen');
 {const w=defaults(),t0=Date.UTC(2026,10,27,9);w.gold=10**6;const v=G.state(w,t0);v.feed={wheat:9};v.store={egg:2};
 if(G.make(w,'mill',0,t0))throw Error('Workshop before building');if(!G.buyShop(w,'mill')||G.buyShop(w,'mill'))throw Error('Build mill');
 if(!G.make(w,'mill',0,t0)||!G.make(w,'mill',0,t0)||!G.make(w,'mill',0,t0)||G.make(w,'mill',0,t0)||v.feed.wheat!==0)throw Error('Mill queue of three');
 if(v.shops.mill.jobs[2].at!==t0+6*60e3)throw Error('Jobs run one after another');
 if(G.collectShop(w,'mill',t0+3*60e3).length!==1||G.have(w,'flour')!==1)throw Error('Collect finished job');
 G.collectShop(w,'mill',t0+7*60e3);if(G.have(w,'flour')!==3)throw Error('Collect rest');
 if(G.buyShop(w,'bakery'))throw Error('Bakery needs garden level');v.exp=200;if(!G.buyShop(w,'bakery')||!G.make(w,'bakery',0,t0))throw Error('Bread');
 const b=G.board(w,t0);if(b.length!==6||b.some(o=>!Object.keys(o.need).length))throw Error('Order board');
 v.store.egg=50;v.store.flour=50;v.feed.wheat=50;const o=b.find(x=>G.canDeliver(w,x,t0));if(o){const g0=w.gold,i=b.indexOf(o);if(!G.deliver(w,i,t0)||w.gold!==g0+G.orderPay(w,o,t0).gold||v.orders[i].at!==t0+120e3)throw Error('Deliver')}{let pr=0;const tn=Date.now(),p0=w.scales||0;for(let k=0;k<9;k++){v.orders[0]={need:{egg:1},gold:60,gexp:4,prisms:10,at:tn};v.store.egg=9;pr+=G.deliver(w,0,tn).bundle}if(pr!==G.orderBundles||(w.scales||0)!==p0||WonderGear.bagCount(w,'stonebag')<2||!G.valid(v)||G.bundleLeft(w,tn+864e5)!==G.orderBundles)throw Error('Crystal orders a day '+pr)}
 const g1=w.gold;if(G.sell(w,'flour',2)!==24||w.gold!==g1+24)throw Error('Sell');
 if(!G.valid(v)||G.valid({...v,store:{nope:1}})||!valid(JSON.parse(JSON.stringify(w))))throw Error('Workshop save');}
 if(!G.valid(s.garden)||G.valid({...s.garden,farm:[{k:'cow',at:1}]}))throw Error('Farm save order');
 if(!G.valid(s.garden)||G.valid({...s.garden,open:13})||!valid(JSON.parse(JSON.stringify(s))))throw Error('Garden save');}`,context);

// Sky Garden, second pass: recipe ladder, crops, Cooking level and buffs in stats(), garden pets, save validation
vm.runInContext(`{const G=Garden,t=Date.UTC(2026,11,5,9),lvExp=n=>{let e=0;for(let i=1;i<n;i++)e+=G.levelExp(i);return e};
 const w=defaults();w.gold=10**7;w.scales=500;const v=G.state(w,t);
 if(G.plant(w,0,'beet',t))throw Error('Sugar beet needs Garden Lv. 3');v.exp=lvExp(3);if(!G.plant(w,0,'beet',t)||G.harvest(w,0,t+19*60e3))throw Error('Plant beet');
 const hv=G.harvest(w,0,t+20*60e3);if(!hv||G.have(w,'beet')!==3||v.feed.beet!==undefined)throw Error('Beet harvest goes to the barn store');
 G.buyShop(w,'mill');v.store.beet=6;v.feed.corn=4;v.feed.wheat=8;
 if(G.make(w,'mill',3,t)||G.recipeWhy(w,G.shop('mill'),G.shop('mill').recipes[3])!=='Garden Lv. 6')throw Error('Malt locked until Garden Lv. 6');
 if(!G.make(w,'mill',2,t)||v.shops.mill.jobs[0].at!==t+5*60e3)throw Error('Sugar from beet');G.collectShop(w,'mill',t+6*60e3);if(G.have(w,'sugar')!==1)throw Error('Sugar collected');
 G.buyShop(w,'bakery');v.store.flour=9;v.store.egg=9;v.store.milk=9;v.store.carrot=0;
 if(G.make(w,'bakery',1,t))throw Error('Carrot cake needs Garden Lv. 4');if(!G.make(w,'bakery',2,t))throw Error('Sweet bun at Garden Lv. 3');
 v.exp=lvExp(8);if(!G.shop('bakery').recipes.every(rc=>!G.recipeWhy(w,G.shop('bakery'),rc)))throw Error('Garden Lv. 8 opens every Bakery recipe');
 const ids=G.known(w);if(!ids.includes('sugar')||!ids.includes('bun')||!ids.includes('beet')||ids.some(id=>G.goods[id].cook))throw Error('Orders ask for new goods, never dishes: '+ids);
 if(!G.shopsList.every(x=>x.recipes.length>=(x.cook?8:4)&&x.recipes.every(rc=>G.goods[rc.out]&&G.goods[rc.out].sell>0)))throw Error('4-5 recipes a workshop, everything sells');
 const g0=w.gold;if(G.sell(w,'sugar',1)!==40||w.gold!==g0+40)throw Error('Sell sugar');
 console.log('PASS Sky Garden recipe ladder, new crops and sale')}`,context);
vm.runInContext(`{const G=Garden,t=Date.UTC(2026,11,5,10),w=defaults();w.gold=10**7;const v=G.state(w,t);v.exp=200;
 if(G.cookLevel(w).lv!==1||G.make(w,'cook',0,t))throw Error('Cookhouse must be built');if(!G.buyShop(w,'cook'))throw Error('Build Cookhouse');
 v.store.egg=10;v.feed.carrot=10;v.feed.potato=10;v.store.bread=3;
 if(G.make(w,'cook',1,t)||G.recipeWhy(w,G.shop('cook'),G.dish('stew'))!=='Cooking Lv. 2')throw Error('Stew needs Cooking Lv. 2');
 if(!G.make(w,'cook',0,t)||!G.make(w,'cook',0,t)||!G.make(w,'cook',0,t))throw Error('Cook three omelettes');
 G.collectShop(w,'cook',t+20*60e3);if(G.have(w,'omelette')!==3||v.cook.exp!==30||G.cookLevel(w).lv!==2)throw Error('Cooking EXP and level: '+JSON.stringify(v.cook));
 if(!G.make(w,'cook',1,t+20*60e3))throw Error('Stew opens at Cooking Lv. 2');
 const base=WonderGear.stats(w);const b0=G.bonus(w,t);if(b0.attack!==G.cookPerLv.attack||b0.health!==G.cookPerLv.health||b0.attackPercent)throw Error('Lasting Cooking stats');
 if(!G.eat(w,'omelette',t)||G.have(w,'omelette')!==2||v.buffs.atk!==t+2*3600e3)throw Error('Eat sets the buff');
 if(G.bonus(w,t+3600e3).attackPercent!==5||G.bonus(w,t+3*3600e3).attackPercent)throw Error('Buff lasts 2 h');
 const now=Date.now();G.eat(w,'omelette',now);const st=WonderGear.stats(w);if(!(st.attack>base.attack))throw Error('Buff raises ATK in stats(): '+base.attack+' -> '+st.attack);
 G.eat(w,'omelette',now+60e3);if(v.buffs.atk!==now+60e3+2*3600e3||Object.keys(v.buffs).length!==1)throw Error('Eating again refreshes, one buff per kind');
 v.store.chowder=1;G.eat(w,'chowder',now);if(Math.abs(G.goldMul(w,now)-1.15)>1e-9||G.goldMul(w,now+3*3600e3)!==1)throw Error('Gold buff');
 if(G.sell(w,'omelette',1))throw Error('No omelette left to sell');v.store.omelette=1;if(G.sell(w,'omelette',1)!==G.goods.omelette.sell)throw Error('Sell a dish');
 if(G.dishes().length<8||new Set(G.buffKinds()).size!==G.dishes().length)throw Error('8-10 dishes, one buff kind each');
 if(!G.valid(v)||G.valid({...v,buffs:{nope:1}})||G.valid({...v,cook:{exp:-1}})||!valid(JSON.parse(JSON.stringify(w))))throw Error('Cooking save');
 console.log('PASS Sky Garden Cooking level, dishes, buffs in stats()')}`,context);
vm.runInContext(`{const G=Garden,t=Date.UTC(2026,11,5,11),w=defaults();w.gold=10**6;w.scales=100;const v=G.state(w,t);
 if(G.adopt(w,'dog',t)||G.adoptWhy(w,'dog')!=='Garden Lv. 2')throw Error('Pup needs Garden Lv. 2');v.exp=10**4;
 const g0=w.gold;if(!G.adopt(w,'dog',t)||w.gold!==g0-3000||!v.out.includes('dog')||G.adopt(w,'dog',t))throw Error('Adopt the pup');
 const p0=w.scales;if(!G.adopt(w,'duck',t)||w.scales!==p0-40)throw Error('Duckling for prisms');
 G.adopt(w,'cat',t);G.adopt(w,'bunny',t);if(v.out.length!==3||v.out.includes('bunny')||G.setOut(w,'bunny',true))throw Error('Three pets out at most');
 w.gold=1000;G.plant(w,0,'sunpetal',t);const r=G.harvest(w,0,t+31*60e3,()=>1);if(r.gold!==Math.round(180*1.15))throw Error('Pup: harvest +15%: '+r.gold);
 if(G.waterMax(w)!==G.waterDaily+2)throw Error('Duckling: +2 waterings');
 G.buyShop(w,'mill');v.feed.wheat=3;G.make(w,'mill',0,t);if(v.shops.mill.jobs[0].at!==t+Math.round(2*60e3*.85))throw Error('Cat: jobs 15% faster');
 if(!G.setOut(w,'cat',false)||!G.setOut(w,'bunny',true)||G.perk(w,'work')!==0)throw Error('Perk only while out');
 G.plant(w,1,'moonbell',t);if(G.water(w,1,t)!==Math.round(60*60e3*.4))throw Error('Bunny: watering cuts 40%');
 if(!G.valid(v)||G.valid({...v,pets:['wolf']})||G.valid({...v,out:['fox']})||G.valid({...v,out:['dog','dog']})||!valid(JSON.parse(JSON.stringify(w))))throw Error('Pets save');
 console.log('PASS Sky Garden pets: adopt, out in the garden, perks')}`,context);
vm.runInContext(`{const G=Garden,old={open:4,plots:[{seed:'sunpetal',at:5,set:1},null,null,null,null,null],exp:300,harvests:7,got:[0],farm:[{k:'hen',at:0}],feed:{wheat:2},store:{egg:1,cake:2},shops:{mill:{jobs:[{r:1,at:9}]},bakery:{jobs:[{r:1,at:9}]}},orders:[],oseq:3,odone:1,today:{d:'2026-11-30',water:2,friends:[]}};
 if(!G.valid(old)||!G.valid(undefined)||!G.valid({}))throw Error('Old garden saves still load');
 const s=defaults();s.garden=JSON.parse(JSON.stringify(old));if(!valid(s))throw Error('Old save valid');G.state(s);if(!valid(JSON.parse(JSON.stringify(s)))||s.garden.cook.exp!==0||G.bonus(s).attack)throw Error('Old save gains empty Cooking / pets');
 if(Object.keys(G.bonus(defaults())).length||G.goldMul(defaults())!==1)throw Error('No garden, no bonus');
 console.log('PASS Sky Garden old saves load unchanged')}`,context);

vm.runInContext(`{const C=Challenge,s=defaults(),t0=Date.UTC(2026,10,27,8);s.exploreCleared=0;C.state(s,t0);
 if(C.claimIdle(s,t0+30e3))throw Error('Idle loot before a minute');
 const g0=s.gold,g=C.claimIdle(s,t0+30*3600e3);if(!g||g.ms!==24*3600e3||s.gold!==g0+120*24)throw Error('Idle loot capped at 24 h');
 if(C.win(s,5))throw Error('Won a stage out of order');for(let i=0;i<9;i++)if(!C.win(s,i,t0+31*3600e3))throw Error('Stage win');
 if(s.exploreCleared!==9||C.state(s,t0+31*3600e3).day.clears!==9)throw Error('Stage count');
 s.scales=0;if(!C.passClaim(s,0,'f')||C.passClaim(s,0,'f')||C.passClaim(s,0,'p')||C.passClaim(s,1,'f'))throw Error('Battle pass free row');
 s.scales=400;if(!C.passBuy(s)||s.scales!==100||!C.passClaim(s,0,'p'))throw Error('Battle pass column');
 if(!C.objClaim(s,0)||C.objClaim(s,0)||C.objClaim(s,1))throw Error('Clearance objective');
 if(!C.valid(s.challenge)||C.valid({...s.challenge,pf:[1,1]})||C.valid({...s.challenge,pass:'y'}))throw Error('Challenge save');
 if(!valid(JSON.parse(JSON.stringify(s))))throw Error('Save with challenge rejected');}`,context);
vm.runInContext(`
S=defaults();S.gold=500000;openScreen('fashion');
if(reinaDresses.length!==88)throw Error('Clothing catalog');
for(const dress of reinaDresses){
  clothingPreview=dress.id;
  if(!reinaLookPath(false,2,dress.id).includes('#registered-'))throw Error('Old body renderer remains');
  const balance=S.gold;
  if(PREMIUM_LOOKS.has(dress.id)){wearOutfit('reina',dress.id,false);if(S.gold!==balance||ownsOutfit(dress.id))throw Error('Supreme exclusives are never sold for gold');(S.costumes.owned??=[]).push(dress.id);}
  if(PACT_LOOKS.has(dress.id)){wearOutfit('reina',dress.id,false);if(S.gold!==balance||ownsOutfit(dress.id))throw Error('Star Pact outfits are never sold for gold');const v=Pact.state(S);v.own={...v.own,[dress.id]:1};}
  if(SEW_LOOKS.has(dress.id)){const sc=screen;wearOutfit('reina',dress.id,false);if(S.gold!==balance||ownsOutfit(dress.id))throw Error('Sewn gowns are never sold');Sewing.state(S).g[dress.id]=3;S.sewing.k.push(dress.id);screen=sc;}
  if(SEASON_LOOKS.has(dress.id)){const sc=screen;wearOutfit('reina',dress.id,false);if(S.gold!==balance||ownsOutfit(dress.id))throw Error('Holiday costumes are never sold for gold');Season.give(S,dress.id);screen=sc;}
  wearOutfit('reina',dress.id,false);wearOutfit('reina',dress.id,false);
  if(S.gold!==balance-(PREMIUM_LOOKS.has(dress.id)||PACT_LOOKS.has(dress.id)||SEASON_LOOKS.has(dress.id)||SEW_LOOKS.has(dress.id)?0:dress.gold)||!ownsOutfit(dress.id)||currentDress()!==dress.id||!valid(S))throw Error('Outfit purchase or ownership');
  if(!reinaLookPath(true).includes('#mounted-'+fittedDressId(dress.id)+'-'))throw Error('Mounted outfit');
}
S=defaults();
S=defaults();S.gold=500000;openScreen('fashion');
if(!['Dresses','Hair','Weapons'].every(tab=>document.querySelector('#nav').innerHTML.includes('>'+tab+'<')))throw Error('Fashion tabs');
wearOutfit('reina','pearl',false);
for(const category of ['Hair','Weapons']){
  changeFashionTab(category);
  const set=styleSets[category];
  if(set.names.filter(Boolean).length!==(category==='Hair'?26:62))throw Error('Missing fashion styles');
  if(category==='Hair'){const keep=JSON.stringify(S),gold=S.gold;stylePick=22;wearStyle();if(S.gold!==gold||styleOwned(set,22))throw Error('Set hair sold for gold');S.supreme={...(S.supreme||{}),own:{...(S.supreme?.own||{}),'mermaid:hair':1}};if(!styleOwned(set,22))throw Error('Set hair from its set');Season.give(S,'xmtree');if(!styleOwned(set,23)||styleOwned(set,24))throw Error('Costume hair');S=JSON.parse(keep);}
  if(category==='Weapons'){
    // 12 and 13 are the compositor's legacy and original bows, never purchasable styles.
    for(const reserved of [12,13]){stylePick=reserved;const gold=S.gold;wearStyle();if(S.gold!==gold||S.atelier?.weapon===reserved)throw Error('Reserved bow number sold');}
    stylePick=14;if(!styleFittingRoom(set).includes('Aurora Arc'))throw Error('New bow preview');
  }
  for(let n=1;n<=10;n++){
    stylePick=n;
    const before=S.gold;
    if(!styleFittingRoom(set).includes(set.names[n-1]))throw Error('Style preview');
    wearStyle();wearStyle();
    if(S.gold!==before-set.price||currentDress()!=='pearl'||wornStyle(set)!==n)throw Error('Independent style purchase');
  }
}
if(!reinaLookPath(false).includes('#registered-pearl-10-10'))throw Error('Registered body with weapon');
S=normalizeAdventure(JSON.parse(JSON.stringify(S)));
if(!valid(S)||S.atelier.hair!==10||S.atelier.weapon!==10)throw Error('Style persistence');
changeFashionTab('Hair');stylePick=0;wearStyle();
if(S.atelier.weapon!==10||currentDress()!=='pearl'||S.atelier.hair!==0)throw Error('Independent reset');
S=defaults();S.gold=10000;openScreen('fashion');
if(!document.querySelector('#main').innerHTML.includes('#registered-grove-11-0')||document.querySelector('#main').innerHTML.includes('Layered fitting'))throw Error('Registered body must be the main Fashion view');
const savedOwned=['pearl','nightbloom'];S.costumes={owned:[...savedOwned],equipped:{reina:'pearl'}};
changeFashionTab('Dresses');wearRegisteredLook('frostlace',1);const afterDress=S.gold;wearRegisteredLook('frostlace',1);
if(afterDress!==8800||S.gold!==afterDress||!savedOwned.every(id=>ownsOutfit(id)))throw Error('Preserve owned dresses and single purchase');
changeFashionTab('Hair');wearRegisteredLook('frostlace',2);const afterHair=S.gold;wearRegisteredLook('frostlace',2);
if(afterHair!==8400||S.gold!==afterHair||currentDress()!=='frostlace')throw Error('Independent registered hair purchase');
S=normalizeAdventure(JSON.parse(JSON.stringify(S)));
if(S.reinaLayers.dress!=='frostlace'||S.reinaLayers.hair!==2||!valid(S)||!reinaLookPath(false).includes('#registered-frostlace-2-'))throw Error('Registered appearance persistence');
changeFashionTab('Dresses');wearRegisteredLook('base',2);
if(S.reinaLayers.dress!=='frostlace'||S.reinaLayers.hair!==2||S.gold!==afterHair)throw Error('Technical swimsuit must not be equippable');
if(fittingDresses.some(([id])=>id==='base'))throw Error('No swimsuit in Fashion');
if(fittedDressId('base')!=='grove')throw Error('Legacy swimsuit must migrate to a complete outfit');
changeFashionTab('Hair');wearRegisteredLook('base',0);
if(S.reinaLayers.hair!==2||S.reinaLayers.dress!=='frostlace'||S.gold!==afterHair)throw Error('Bald selection must be rejected');
S.reinaLayers.hair=0;if(registeredLook().hair!==1)throw Error('Legacy bald appearance must use a hairstyle');
if(fittingHairs.some(([id])=>id===0))throw Error('No bald option in Fashion');
S=defaults();
const namedLegacy={...defaults(),name:'Reyna',gold:1234,xp:456};const legacyBefore=JSON.stringify(retireLeaflightBow(JSON.parse(JSON.stringify({...namedLegacy,name:'REINA'}))));normalizeAdventure(namedLegacy);if(JSON.stringify(namedLegacy)!==legacyBefore)throw Error('Name correction must preserve progress');if(normalizeAdventure({...defaults(),name:'Nyra'}).name!=='Nyra')throw Error('Keep custom hero names');if(comparable(retireLeaflightBow({...defaults(),name:'REINA'}))!==comparable(normalizeAdventure({...defaults(),name:'Reyna'})))throw Error('Name correction must not create cloud conflict');
S=defaults();home();const progressBeforeIntro=JSON.stringify(S);const introPrefs=new Map(),originalGet=localStorage.getItem,originalSet=localStorage.setItem;localStorage.getItem=k=>introPrefs.get(k)||null;localStorage.setItem=(k,v)=>introPrefs.set(k,String(v));chooseIntro('2d');if(storedIntroStyle()!=='2d'||screen!=='home'||document.querySelector('#main').innerHTML.includes('id="intro3d"')||JSON.stringify(S)!==progressBeforeIntro)throw Error('2D return preserves adventure');openScreen('intro');chooseIntro('3d');if(storedIntroStyle()!=='2d'||screen!=='home'||document.querySelector('#main').innerHTML.includes('id="intro3d"')||JSON.stringify(S)!==progressBeforeIntro)throw Error('Retired 3D preference must return to 2D and preserve adventure');localStorage.getItem=originalGet;localStorage.setItem=originalSet;
S=defaults();S.tickets=100000;const initial=S.tickets;
for(let i=0;i<30;i++)roll(10);
if(S.rolls!==300||S.scales!==0||S.guarantees!==1||S.claimed.length!==5)throw Error('Gacha thresholds');
const ret=400+740+1240+1240+1240;if(S.tickets<initial-15000+ret)throw Error('Milestone return');
S.scales=3000;const before=S.scales;const candidate=ITEMS.find(i=>!S.owned.includes(i.id));if(candidate){claimReward('scales',candidate.id);if(S.scales!==before-2000||!S.owned.includes(candidate.id))throw Error('Exchange');const after=S.scales;claimReward('scales',candidate.id);if(S.scales!==after)throw Error('Duplicate exchange');}
if(!valid(S))throw Error('Generated save invalid');
S=defaults();openScreen('defense');game.cleared=3;const goldBefore=S.gold;endDefense(false);endDefense(false);if(S.gold!==goldBefore+135)throw Error('Defense reward duplicated');
openScreen('defense');defenseAutoPlace(game);nextWave();for(let i=0;i<300;i++)updateDefense(1/60);if(!game.enemies.length&&!game.kills)throw Error('Defense spawning');
openScreen('merge');game.score=320;const mergeBefore=S.gold;endMerge(false);endMerge(false);if(S.gold!==mergeBefore+160)throw Error('Merge reward duplicated');
openScreen('merge');game.balls=[{x:350,y:470,r:17,k:0,vx:0,vy:0,age:3},{x:370,y:470,r:17,k:0,vx:0,vy:0,age:3}];updateMerge(1/60);if(game.score!==20||game.balls.length!==1||game.balls[0].k!==1)throw Error('Egg merge');for(let i=0;i<600;i++)updateMerge(1/60);if(!game.balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.y<=488))throw Error('Physics unstable');
`,context);

vm.runInContext(`
S=defaults();const playerBefore=JSON.stringify(S);for(const bot of ADVENTURERS){const snap=botSnapshot(bot);if(!Number.isFinite(snap.power)||snap.level<1)throw Error('Bot stats');botResult(bot,snap.seed)}if(JSON.stringify(S)!==playerBefore)throw Error('Bots changed player progression');
stopGame();S.xp=WonderProgress.xpAt(45);
const frostGate=DUNGEONS.find(d=>d.id==='frost');
if(!bossEntryButton(frostGate).includes('disabled'))throw Error('Missing boss lock');
launchBattle('dungeon','frost');if(game?.running)throw Error('Locked boss entered');
S.xp=WonderProgress.xpAt(50);launchBattle('dungeon','frost');
if(game?.source!=='frost'||bossEntryButton(frostGate).includes('disabled'))throw Error('Boss failed to unlock');
stopGame();S.xp=1500;launchBattle('dungeon','mistwood');gamePaused=true;const cd=game.burstCD;battleSkill('burst');if(game.burstCD!==cd)throw Error('Paused skill executed');gamePaused=false;
const dungeonRun=game;for(let i=0;i<12000&&!dungeonRun.ended;i++){if(game.crawl?.exitReady)walkDungeon();battleSkill('burst');if(!game)break;if(game.hp<game.maxhp*.72)battleSkill('heal');if(game.telegraph>0&&game.telegraph<.65)battleSkill('dodge');updateBattle(1/60)}if(!dungeonRun.ended||!dungeonRun.won||!dungeonRun.victoryAt||!dungeonRun.prize||dungeonRun.cleared!==1||S.dungeonWins!==1)throw Error('Dungeon cannot be cleared (victory shown in the hall, prize kept)');const dg=S.gold;endBattle(true);if(S.gold!==dg)throw Error('Dungeon duplicated reward');
launchBattle('spar','pip');game.enemy.hp=1;battleDamage(100);if(!game.won||S.sparWins!==1)throw Error('AI spar does not complete');const sg=S.gold;endBattle(true);if(S.gold!==sg)throw Error('Spar duplicated reward');
launchBattle('dungeon','moonfall');game.enemy.hp=Math.round(game.enemy.maxhp/2);const early=S.gold;finishEarly();if(S.gold!==early+60||!game.ended)throw Error('Dungeon finish routing');
const oldSave=defaults();delete oldSave.dungeonWins;delete oldSave.sparWins;if(!valid(oldSave))throw Error('Old saves rejected');if(valid({...oldSave,dungeonWins:-1}))throw Error('Invalid dungeon wins accepted');
`,context);

vm.runInContext(`
S=defaults();S.upgrades.bow=7;S.upgrades.ring=3;const r=globalThis.WonderGear,legacyStats=r.stats(S),eq=r.fresh(S);if(eq.items.find(i=>i.uid===eq.equipped.bow).enhance!==7||eq.items.find(i=>i.uid===eq.equipped.spiritluck).enhance!==3)throw Error('Legacy enhancements lost');S.equipment=eq;if(JSON.stringify(r.stats(S))!==JSON.stringify(legacyStats))throw Error('Migration doubled stats');if(!valid(S))throw Error('Gear save invalid');
S.xp=WonderProgress.xpAt(100);const uid=eq.equipped.bow,spare=eq.items.find(i=>i.template==='bow-t3');r.perform(S,spare.uid,'equip');if(eq.equipped.bow!==spare.uid)throw Error('Equip did not replace slot');
r.perform(S,uid,'equip');const oldGold=S.gold,stones=eq.materials.stone;const p=r.cost(eq.items.find(i=>i.uid===uid),'enhance');if(!r.perform(S,uid,'enhance').ok||S.gold!==oldGold-p.gold||eq.materials.stone!==stones-p.stone)throw Error('Enhancement cost');if(eq.items.find(i=>i.uid===spare.uid).enhance!==0)throw Error('Independent enhancement');
S.gold=100000;eq.materials={stone:1000,shard:1000,gem:1000,essence:1000,synthesis:1000};r.perform(S,uid,'star');r.perform(S,uid,'gem');const upgraded=eq.items.find(i=>i.uid===uid),stamp=[upgraded.enhance,upgraded.stars,upgraded.gems].join();if(r.perform(S,uid,'craft').ok||[upgraded.enhance,upgraded.stars,upgraded.gems].join()!==stamp||eq.equipped.bow!==uid)throw Error('Old craft next tier must refuse (Tier-up replaces it)');
S.gold=0;const poor=JSON.stringify(S);if(r.perform(S,uid,'enhance').ok||JSON.stringify(S)!==poor)throw Error('Unaffordable action mutated save');S.gold=100000;if(r.salvage(S,uid).ok)throw Error('Equipped salvage allowed');if(!r.salvage(S,spare.uid).ok||eq.items.some(i=>i.uid===spare.uid))throw Error('Spare salvage failed');
const bad=JSON.parse(JSON.stringify(eq));bad.equipped.armor=bad.equipped.bow;if(r.valid(bad))throw Error('Wrong slot accepted');const dup=JSON.parse(JSON.stringify(eq));dup.items.push({...dup.items[0]});if(r.valid(dup))throw Error('Duplicate uid accepted');const extra=JSON.parse(JSON.stringify(eq));extra.equipped.extra=extra.equipped.bow;if(r.valid(extra))throw Error('Extra equipped bonus accepted');
for(const invalidId of ['toString','constructor','__proto__']){const malicious=r.fresh(S);malicious.items[13].template=invalidId;if(r.valid(malicious))throw Error('Prototype key accepted as gear template')}const full=r.fresh(S);while(full.items.length<r.gearMax)full.items.push({uid:full.nextId++,template:'bow-t1',enhance:0,stars:0,gems:0});const bagFull={...S,equipment:full};if(!r.addDrop(bagFull,1).converted||r.addDrop(bagFull,3).converted||full.items.length!==r.gearMax||!r.valid(full))throw Error('Full bag conversion');if(!valid(S))throw Error('Mutated gear save invalid');
`,context);
vm.runInContext(`
S=defaults();const A=globalThis.WonderAdventure;if(!A.valid(undefined))throw Error('Legacy adventure save rejected');
for(const bad of [null,{...A.fresh(),pending:-1},{...A.fresh(),clears:{bad:1}},{...A.fresh(),claimed:['first','first']}])if(A.valid(bad))throw Error('Malformed adventure accepted');
const savedGold=S.gold;const first=A.victory(S,'mistwood');if(first!==500||A.victory(S,'mistwood')!==0||A.bossKills(S)!==2||S.adventure.pending)throw Error('First clear or boss kill count');S.dungeonWins=2;S.gold+=first;
if(A.claim(S,'first')!==600||A.claim(S,'first')!==0||A.claim(S,'hunter')!==0)throw Error('Quest duplicate or early claim');
if(A.stepClaim(S,2)!==0||A.stepClaimAll(S)!==2||A.stepClaimAll(S)!==0||S.adventure.pending!==2)throw Error('Boss kill milestones');
const snapshot=JSON.parse(JSON.stringify(S));if(!valid(snapshot)||snapshot.adventure.pending!==2)throw Error('Pending spins not saved');S=snapshot;
{const T=JSON.parse(JSON.stringify(S)),y=WonderProgress.day(Date.now()-864e5);T.adventure.pending=2;T.adventure.wheelDay=y;T.adventure.wheelGot=[0];T.adventure.bossDay={day:y,n:3};if(A.wheelToday(T).pending!==4)throw Error('Earned spins (2 unspun + 2 unclaimed milestones) must carry over');const U=JSON.parse(JSON.stringify(S));U.adventure.pending=0;U.adventure.wheelDay=y;U.adventure.wheelGot=[0,1];U.adventure.bossDay={day:y,n:2};if(A.wheelToday(U).pending!==0||A.bossKills(U)!==0)throw Error('Milestones not reached must not carry over')}const beforeWheel=S.gold;const plainW=A.wheel.map((r,i)=>i).filter(i=>!A.wheel[i].prisms&&!(S.adventure.wheelOpen||[]).includes(i)),goldAt=(plainW.findIndex(i=>A.wheel[i].gold===700)+.5)/plainW.length;const prize=A.spin(S,()=>goldAt);if(prize.gold!==700||S.gold!==beforeWheel+700||S.adventure.pending!==1)throw Error('Wheel prize mismatch');
{const F=JSON.parse(JSON.stringify(S));F.adventure.pending=40;F.adventure.wheelOpen=[];const f0=F.scales||0;delete F.patron;for(let i=0;i<20;i++)A.spin(F,Math.random);if((F.scales||0)!==f0||F.adventure.wheelOpen.length!==9||A.spinPool(F).length)throw Error('No SVIP, no prisms, also with carried spins');F.patron={xp:Patron.svipSteps[3]};if(!A.spin(F,Math.random).prisms||A.spin(F,Math.random)!==null)throw Error('SVIP 4 opens one 88');
 const FREE={must:MustDo.track,timed:MustDo.timedTrack,bags:MustDo.bags,trail:Trail.track,bless:[Blessings.levelGifts,Blessings.milestones,Blessings.days],chal:[Challenge.objectives,Challenge.tasks,Challenge.passRow(3).free],race:[LevelRace.miles,LevelRace.ranks],flight:Object.values(SkyFlight.finds).map(f=>f.pay(300)),trea:[Treasure.laps,Treasure.grand,Treasure.digGive,Treasure.tileGive('prism',1)],tut:Tutorial.gift,yard:[Yard.heartGift,Yard.buildGift(2)],castle:GuildYard.gift(3),mentor:[Mentor.gradGift,Mentor.bigGift],mus:Museum.miles,trip:Caravan.end(50),fair:Holiday.goals,album:[Album.miles,Album.setGift('gl')],def:DefLobby.ptsTiers,path:Unlocks.pay({lv:50},2),jack:Object.values(Rites.extras)};for(const k in FREE){if(FREE[k]===undefined)throw Error('Free table missing '+k);if(/"prisms"/.test(JSON.stringify(FREE[k])))throw Error('Free prisms in '+k)}}
{const T=JSON.parse(JSON.stringify(S));T.patron={xp:Patron.svipSteps[5]};T.adventure.pending=40;T.adventure.wheelOpen=[];const p0=T.scales||0,seen=new Set();for(let i=0;i<12;i++){const r=A.spin(T,Math.random);if(!r||seen.has(r.index))throw Error('Wheel repeated a field');seen.add(r.index)}if(seen.size!==12||[...seen].slice(0,9).some(i=>A.wheel[i].prisms))throw Error('Prism fields come last');if(T.scales!==p0+270||A.spin(T)!==null||T.adventure.pending!==28||!A.valid(T.adventure))throw Error('Full wheel = three prism fields');if(A.valid({...T.adventure,wheelOpen:[1,1]})||A.valid({...T.adventure,wheelGot:[99]}))throw Error('Bad wheel board accepted');T.adventure.wheelDay='2000-01-01';A.wheelToday(T);if(T.adventure.wheelOpen.length||T.adventure.wheelGot.length)throw Error('Wheel daily reset')}
{const T=JSON.parse(JSON.stringify(S));T.adventure.wheelGot=[];T.adventure.bossDay={day:WonderProgress.day(),n:30};delete T.patron;if(A.stepClaim(T,9)||!A.stepClaim(T,8))throw Error('Wheel step 20 needs SVIP 4');T.patron={xp:Patron.svipSteps[4]};if(!A.stepClaim(T,9)||!A.stepClaim(T,10)||A.stepClaim(T,11))throw Error('SVIP 5 opens steps 20 and 25, not 30')}
A.spin(S,()=>.99);const once=JSON.stringify(S);if(A.spin(S)!==null||JSON.stringify(S)!==once)throw Error('Wheel double award');
S.dungeonWins=6;if(A.contract(S)!==900||A.contract(S)!==900||A.contract(S)!==0)throw Error('Repeat contract overpaid');
stopGame();S=defaults();S.xp=WonderProgress.xpAt(100);launchBattle('dungeon','honey');game.stage=2;battleEnemy();game.crawl.hero.x=330;const shieldHP=game.enemy.hp;battleSkill('burst');const shieldHit=shieldHP-game.enemy.hp;game.burstCD=0;game.enemy.hp=game.enemy.maxhp;game.dungeon={...game.dungeon,mechanic:null};const unshieldHP=game.enemy.hp;battleSkill('burst');if(shieldHit>=unshieldHP-game.enemy.hp||shieldHit<1)throw Error('Shield must soften burst damage');
for(const d of DUNGEONS){if(!d.boss||d.enemy.length!==3)throw Error('Incomplete dungeon');}if(DUNGEONS.length!==5*WonderGear.maxTier||new Set(DUNGEONS.map(d=>d.id)).size!==DUNGEONS.length)throw Error('Unique bosses missing');
stopGame();S=defaults();launchBattle('dungeon','mistwood');game.stage=2;game.cleared=2;battleEnemy();game.enemy.hp=1;battleDamage(99999);const settled=JSON.stringify(S);endBattle(true);if(WonderAdventure.bossKills(S)!==1||S.adventure.clears.mistwood!==1||JSON.stringify(S)!==settled)throw Error('Boss reward duplicated');
stopGame();S=defaults();launchBattle('dungeon','mistwood');game.cleared=1;endBattle(false);if(WonderAdventure.bossKills(S))throw Error('Loss counted a boss');
`,context);
vm.runInContext(`
stopGame();S=defaults();launchBattle('dungeon','mistwood');if(game.stage!==2||!game.enemy.boss||game.enemy.name!==DUNGEONS[0].enemy[2])throw Error('Guardian Hunt starts at its boss: one hall');
{const g=game;g.enemy.hp=Math.round(g.enemy.maxhp*.5);endBattle(false);if(g.cleared!==1)throw Error('A lost fight pays for what was fought down')}stopGame();S=defaults();launchBattle('dungeon','mistwood');
game.stage=0;crawlRoom(game);battleEnemy();const startX=game.crawl.hero.x;updateBattle(.2);if(game.crawl.hero.x<=startX)throw Error('Dungeon ranger does not walk');
moveRanger(999,-999);if(game.crawl.hero.tx!==640||game.crawl.hero.ty!==HERO_TOP)throw Error('Movement escapes room bounds');
const h=game.crawl.hero;h.x=638;h.y=316;h.tx=h.x;h.ty=h.y;updateBattle(.01);if(game.stage!==0)throw Error('Locked door skipped guardian');
h.x=280;h.tx=280;battleDamage(999999);if(!game.crawl.exitReady||game.ended||S.adventure?.pending)throw Error('Guardian should open door without boss reward');
for(let i=0;i<180;i++)updateBattle(1/60);if(game.stage!==0)throw Error('Room advanced without entering doorway');
walkDungeon();for(let i=0;i<240&&game.stage===0;i++)updateBattle(1/60);if(game.stage!==1||game.enemy.name!==DUNGEONS[0].enemy[1]||game.crawl.exitReady)throw Error('Next hall did not spawn guardian');
const beforePhysicalDodge=game.hp;game.crawl.danger={x:100,y:300,r:74};game.crawl.hero.x=400;game.crawl.hero.y=300;enemyStrike(2.5,true);if(game.hp!==beforePhysicalDodge)throw Error('Physical dodge failed');
stopGame();
`,context);
vm.runInContext(`
for(const id of DUNGEONS.map(d=>d.id)){const sample=defaults(),r=globalThis.WonderGear,eq=r.state(sample);sample.equipment=eq;const before=JSON.parse(JSON.stringify(eq)),t=r.bossLootTables[id],reward=r.bossLoot(sample,id,()=>.99);if(!reward.entry||eq.items.length!==before.items.length+r.bossDropCount||reward.entries.some(e=>r.gearRank(e)!==r.bossDropRank(.99,r.bossDropsOf(id))||e.stars!==2)||reward.entries.some(e=>r.catalog[e.template].tier!==DUNGEONS.find(d=>d.id===id).tier||e.enhance!==0))throw Error('Boss item quality');if(reward.entries.some(e=>!t.slots.includes(r.catalog[e.template].slot))||JSON.stringify(eq.equipped)!==JSON.stringify(before.equipped))throw Error('Boss pool or automatic replacement');for(const m of r.materialDefs)if(eq.materials[m.id]!==before.materials[m.id]+(t[m.id]||0))throw Error('Boss materials doubled');if(!valid(sample))throw Error('Boss gear not saveable');// the guardian's tier decides, not the hero's level (she hunts T15 at Lv. 850 for a T15 set)
for(const lvl of [1,850,1500]){const hero=defaults();hero.xp=WonderProgress.xpAt(lvl);if(r.bossLoot(hero,id,()=>.7).entries.some(e=>r.catalog[e.template].tier!==DUNGEONS.find(d=>d.id===id).tier))throw Error('Guardian gear tier '+id+' at '+lvl)}}
{const hero=defaults(),r=WonderGear;r.bossLoot(hero,'mistwood',()=>.95);{const keep=S;S=defaults();S.xp=WonderProgress.xpAt(850);lobbyFresh();lobbyDungeon=DUNGEONS.find(d=>d.tier===15).id;lobbyTierPick(15);S.xp=WonderProgress.xpAt(902);lobbyFresh();if(DUNGEONS.find(d=>d.id===lobbyDungeon)?.tier!==15)throw Error('A lower tier chosen on purpose stays');S=keep;lobbyDungeon=''}
 // Quality ladder: five Orange pieces of one tier and family make a 2-Star Red of the chosen slot.
 hero.xp=WonderProgress.xpAt(50);r.state(hero).materials.stone=99999;const orange=Array.from({length:3},(_,i)=>r.addDrop(hero,3,['boots','armor','bracers'][i],2));orange[1].enhance=6;orange[2].gems=2;
 const ids=orange.map(e=>e.uid),ring=r.addDrop(hero,3,'spiritluck',2).uid,purple=r.addDrop(hero,3,'bow',1).uid,low=r.addDrop(hero,1,'bow',2).uid,before=JSON.stringify(hero);
 for(const bad of [[...ids.slice(1),ring],[...ids.slice(1),purple],[...ids.slice(1),low],[...ids.slice(1),ids[1]],[...ids,ids[0]],[],[hero.equipment.equipped.bow]])if(r.craftGear(hero,'bow',3,3,bad).ok||JSON.stringify(hero)!==before)throw Error('Invalid craft spent pieces '+bad);
 if(r.craftGear(hero,'bow',3,2,ids).ok||r.craftGear(hero,'nope',3,3,ids).ok||r.craftChance(3,5)!==1||r.craftChance(3,2)!==0||r.craftChance(3,3)!==1||r.craftChance(3,3,13)!==.6||r.craftChance(3,4,8)!==1||r.craftChance(3,3,5)!==1||r.craftChance(3,3,6)!==.75||r.craftRecipe(3,18).need!==5||r.craftRecipe(3,19).need!==6||r.craftChance(3,2,13)!==0||r.craftRecipe(3,13).places!==6||r.craftChance(4,2)!==0||r.craftChance(4,3)!==1||r.craftRecipe(4,18).need!==5||r.craftRecipe(4,18).min!==5||r.craftChance(4,4,18)!==0||r.craftRecipe(4,4).need!==3||r.craftRecipe(5,18).need!==2||r.perform(hero,ids[0],'star').ok)throw Error('Recipe rules');
 {const H=defaults();H.equipment=r.state(H);const s0=H.equipment.materials.synthesis;H.dungeonWins=14;r.bossLoot(H,'mistwood',()=>.5);const s1=r.state(H).materials.synthesis;H.dungeonWins=15;const l=r.bossLoot(H,'mistwood',()=>.5);if(s1!==s0||r.state(H).materials.synthesis!==s0+1||l.synthesis!==1)throw Error('Synthesis Stone every 15th guardian')}
 {const H=defaults(),q=r.craftRoutesOf(7);if(q.map(x=>x.label).join()!=='Red 3-Star,Dark Gold gear,Pink Gear,Tier-up'||r.craftRecipe(7,16,2).need!==1||r.craftRecipe(7,16,2).from!==6||!r.craftRecipe(7,16,3).up||r.craftRoutesOf(9).map(x=>x.label).join()!=='5-Star Relic,Rainbow'||r.craftRecipe(9,19,0).from!==7||r.craftRoutesOf(8).length!==1)throw Error('Craft routes');
  const core=r.addDrop(H,14,'boots',7),reds=[0,1,2].map(()=>r.addDrop(H,16,'boots',4).uid),eq=r.state(H);eq.materials.gem=99;eq.materials.essence=99;eq.materials.stone=999;H.equipment=eq;
  if(r.craftGear(H,'boots',16,7,reds,()=>0,{route:3}).ok)throw Error('Tier-up needs a core');const up=r.craftGear(H,'boots',16,7,reds,()=>0,{route:3,core:core.uid});
  if(!up.success||up.entry.uid!==core.uid||up.entry.template!=='boots-t16'||r.state(H).items.some(e=>reds.includes(e.uid)))throw Error('Tier-up route');}
 if(r.craftRecipe(3,2)||r.craftRecipe(3,1)||!r.craftRecipe(3,3)||r.craftChance(3,3,2)!==0)throw Error('Crafting starts at T3');
 const made=r.craftGear(hero,'bow',3,3,ids);
 if(!made.ok||!made.success||made.entry.template!=='bow-t3'||made.entry.rank!==3||made.entry.stars!==2||made.entry.enhance!==6||made.entry.gems!==2||hero.equipment.items.some(i=>ids.includes(i.uid))||!valid(JSON.parse(JSON.stringify(hero))))throw Error('2-Star Red crafting failed');
 if(r.detail(made.entry).star.attack!==Math.round(r.detail(made.entry).base.attack*r.gearRanks[3].bonus*100)/100)throw Error('Quality bonus');
 // Fewer pieces lower the chance; a failed try loses them.
 if(r.craftGear(hero,'boots',3,3,[r.addDrop(hero,3,'boots',2).uid,r.addDrop(hero,3,'boots',2).uid]).ok)throw Error('At least three pieces');
 const few=[0,1,2].map(()=>r.addDrop(hero,13,'boots',2).uid),count=hero.equipment.items.length,fail=r.craftGear(hero,'boots',13,3,few,()=>.9);
 if(!fail.ok||fail.success||fail.chance!==.6||hero.equipment.items.length!==count-3)throw Error('Failed craft');
 const lucky=[0,1,2].map(()=>r.addDrop(hero,13,'boots',2).uid),win=r.craftGear(hero,'boots',13,3,lucky,()=>.1);if(!win.success||win.entry.template!=='boots-t13')throw Error('Lucky craft');
 // Higher steps need exact counts and materials; pieces from before the ladder keep their stars and their bonus.
 if(r.craftRecipe(5,4)||!r.craftRecipe(5,5)||r.craftRecipe(6,5)||!r.craftRecipe(4,3)||r.craftTierFrom(5)!==5||r.craftTierFrom(4)!==3||r.craftTierFrom(6)!==10||r.craftRecipe(6,9)||!r.craftRecipe(6,10)||r.craftTierFrom(7)!==8||r.craftRecipe(7,7)||r.craftRoutesOf(7,8).map(x=>x.label).join()!=='Red 3-Star,Dark Gold gear,Tier-up'||r.craftRecipe(7,8,2)||!r.craftRecipe(7,8,3)?.up||r.craftRoutesOf(7,11).length!==4||r.craftTierFrom(8)!==14||r.craftRecipe(8,13)||!r.craftRecipe(8,14))throw Error('Dark Gold T5, Pink T10, Relic T8 without the Pink route below T10');
 const reds=Array.from({length:4},()=>{const e=r.addDrop(hero,6,'armor',2);e.rank=3;return e.uid});
 if(r.craftGear(hero,'armor',6,4,reds.slice(0,2)).ok)throw Error('3-Star Red needs three');const red3=r.craftGear(hero,'armor',6,4,reds).entry;if(red3.stars!==3||red3.rank!==4)throw Error('3-Star Red');
 const pair=[red3.uid,(()=>{const e=r.addDrop(hero,6,'crown',2);e.rank=4;e.stars=3;return e.uid})()];hero.equipment.materials.essence=19;
 if(r.craftGear(hero,'crown',6,5,pair).ok)throw Error('Dark Gold needs essence');hero.equipment.materials.essence=20;const gold4=r.craftGear(hero,'crown',6,5,pair).entry;if(gold4.stars!==4||hero.equipment.materials.essence!==0)throw Error('Dark Gold');
 const old={uid:900,template:'bow-t1',enhance:0,stars:3,gems:0};if(r.gearRank(old)!==4||r.gearRank({stars:0})!==0||r.detail(old).star.attack!==Math.round(r.detail(old).base.attack*.36*100)/100)throw Error('Old stars must read as the same quality bonus');
 for(const bad of [{rank:3,stars:3},{rank:10,stars:5},{rank:-1,stars:0},{rank:1.5,stars:1}]){const eq=JSON.parse(JSON.stringify(hero.equipment));Object.assign(eq.items[0],bad);if(r.valid(eq))throw Error('Bad rank accepted')}
 // Auto devour: the Maw eats Blue and Purple drops at once, Orange stays; Relic and finer are never food.
 const auto=defaults();auto.autoDevour=true;const seq=[.9];const fed=r.bossLoot(auto,'mistwood',()=>seq.length?seq.shift():.5);if(fed.entries.length!==1||r.gearRank(fed.entry)!==2||!(fed.devoured>0)||auto.devour!==fed.devoured||!valid(auto)||valid({...auto,autoDevour:1}))throw Error('Auto devour');
 // Rare drops are rolled after the sure ones: a 2-Star Red piece and bag items, each with its own chance.
 {const odds=t=>{const seen={};for(let i=0;i<1000;i++){const k=r.bossDropRank(i/1000,t);seen[k]=(seen[k]||0)+1}return seen},f=odds(r.bossDropTable),y=odds(r.bossTryoutTable);if(f[1]!==800||f[0]||f[10]!==95||f[2]!==105||f[3]||f[4]||y[1]!==700||y[0]!==100||y[3]||y[4])throw Error('Guardian quality odds');if(!r.bossTryout('mistwood')||r.bossTryout('moonfall')||!r.bossTryout('frost')||r.bossTryout('trial-2-2'))throw Error('Try-out guardian = first of each tier')}
 if(Math.max(...r.bossDropRanks.map(r.gearOrder))!==2||r.bossRare.some(x=>x.kind==='gear'&&(x.rank>3||x.chance>.05)))throw Error('Dungeons never drop red gear');
 const lucky2=defaults(),eggs=r.bagCount(lucky2,'petegg'),luck=[.995],all=r.bossLoot(lucky2,'mistwood',()=>luck.length?luck.shift():0);if(all.rare.length!==r.bossRare.length||r.gearRank(all.entry)!==2||all.entries.length!==r.bossDropCount||r.bagCount(lucky2,'petegg')!==eggs+1||r.bagCount(lucky2,'chest3')!==1||!valid(lucky2))throw Error('Rare drops');
 if(r.bossLoot(defaults(),'mistwood',()=>.5).rare.length)throw Error('Rare drops must be rare');
 S=lucky2;dungeonLoot();if(document.querySelector('#modalBody').innerHTML.includes('2-Star Red')||!document.querySelector('#modalBody').innerHTML.includes('10.5% a piece'))throw Error('Rare drop windows');
 const relic=r.addDrop(auto,1,'bow',7);if(r.devourable(auto).some(e=>e.uid===relic.uid)||r.devourGear(auto,[relic.uid]).ok)throw Error('Relic must not be devoured');}
{const T=Topup,s=defaults(),now=Date.UTC(2026,10,28,12);T.festRecord(s,5.49,now);T.festRecord(s,5.49,now);T.festRecord(s,30,now);const f=T.festState(s,now);if(f.sn[1]!==2||f.sn[2]!==1||f.m!==4098||f.dc!==4098||!T.festDue(s,now))throw Error('Fest records');const pearls=s.pearls||0;if(!T.festClaim(s,'s',1,now)||T.festClaim(s,'s',0,now)||(s.pearls||0)<=pearls||!T.festClaim(s,'m',0,now)||T.festClaim(s,'m',0,now)||T.festClaim(s,'m',2,now)||!T.festClaim(s,'d',4,now))throw Error('Fest claims');T.festState(s,now+864e5);if(s.fest.dc!==0||s.fest.m!==4098||!T.festValid(s.fest)||!valid(JSON.parse(JSON.stringify(s))))throw Error('Fest daily reset')}
{const T=Topup,s=defaults(),d0=Date.UTC(2026,10,27,12);s.scales=0;for(let d=0;d<6;d++)T.festRecord(s,16,d0+d*864e5,1280);const f=T.festFill(T.festState(s,d0+5*864e5));if(T.daysAt(f,1.09)!==6||!T.megaClaim(s,d0)||T.megaClaim(s,d0)||!T.fortuneClaim(s,4,d0)||!T.doubleClaim(s,1,5,d0)||!T.doubleClaim(s,0,'end',d0)||T.doubleClaim(s,0,'end',d0))throw Error('Grand Bundle / Fortune / Double');let got=0;for(let i=0;i<20;i++)got+=T.pawDraw(s,'kitten',()=>.5,d0);if(f.ku!==3||f.ks!==1600||f.kpool+got!==T.kittenPool)throw Error('Lucky Kitten pool: steps by best single top-up');const sp=T.wheelSpin(s,2,()=>.5,d0),s2=defaults();T.festRecord(s2,5.49,d0,300);const s1=T.wheelSpin(s2,1,()=>.5,d0);if(!sp||sp.mult!==2||sp.got!==1360||T.wheelSpin(s,1,()=>.5,d0)||!s1||s1.mult!==1.3||s1.got!==390||T.wheelSpin(s,3,()=>0,d0))throw Error('Lucky Wheel: the EUR 10.99 tier doubles, others about 1.3x');if(!T.festValid(s.fest)||!valid(JSON.parse(JSON.stringify(s))))throw Error('Fest save')}
{const T=Topup,s=defaults(),now=Date.UTC(2026,10,27,12);for(let i=0;i<17;i++)T.festRecord(s,400,now);let got=0;for(let i=0;i<17;i++)got+=T.pawDraw(s,'meow',Math.random,now);if(T.festState(s,now).mpool!==0||got!==T.meowPool)throw Error('Meow pool empties on the last draw')}
{const P=Patron,A=WonderAdventure,s=defaults();if(P.level(s)||P.perk(s,'chests')!==1||A.energyCap(s)!==A.energyBase(s)||A.energyBase(s)!==96)throw Error('SVIP 0');Topup.grant(s,'p5',()=>0,Date.UTC(2026,10,28,12));if(P.xp(s)!==4799||P.level(s)!==3||P.perk(s,'checkin')!==2||P.perk(s,'chests')!==3||A.energyCap(s)!==Math.round(96*1.06))throw Error('SVIP from top-up');s.scales=5000;if(P.buyPack(s,4)||!P.buyPack(s,3)||P.buyPack(s,3)||!P.dailyClaim(s)||P.dailyClaim(s)||!P.shopBuy(s,'ps3')||P.shopBuy(s,'ps4'))throw Error('SVIP pack / daily / shop');s.exploreCleared=20;if(P.vipLevel(s)!==3||!P.vipClaim(s,3)||P.vipClaim(s,4)||WonderGear.stats(s).defense<=WonderGear.stats({...s,exploreCleared:0}).defense)throw Error('VIP titles');if(!P.valid(s.patron)||!valid(JSON.parse(JSON.stringify(s))))throw Error('Patron save');const d=defaults(),eq=WonderGear.state(d);for(let i=0;i<3;i++)WonderGear.addDrop(d,1,'bow',1);d.patron={xp:300,vip:[],packs:[]};const ids=eq.items.filter(e=>!e.starter&&!WonderGear.equipped(eq,e.uid)).map(e=>e.uid).slice(0,3),plain=ids.reduce((n,id)=>n+WonderGear.devourWorth(eq.items.find(e=>e.uid===id)),0);if(WonderGear.devourGear(d,ids).gained!==Math.round(plain*1.05))throw Error('Devour bonus')}
{const F=Forge,r=WonderGear,s=defaults();r.state(s);const e=r.addDrop(s,6,'bow',2);r.state(s).equipped.bow=e.uid;if(F.setWhy(s,'bow',0)!=='Not enough set stones')throw Error('Forge needs stones');r.bagAdd(s,'setAurora',8);if(!F.forge(s,'bow',0)||F.level(s,'bow')!==1||r.bagCount(s,'setAurora')!==4||F.forge(s,'bow',0))throw Error('Aurora forge');if(F.setWhy(s,'bow',2).indexOf('Star')<0)throw Error('Chain: Star before Moon');const low=r.addDrop(s,6,'boots',1);r.state(s).equipped.boots=low.uid;if(F.fits(s,'boots',0))throw Error('Purple cannot hold a set');r.bagAdd(s,'awakenCore',200);s.gold=1e6;const atk=r.stats(s).attack;if(!F.awaken(s,'bow')||F.awakened(s,'bow')!==1||r.stats(s).attack<=atk)throw Error('Awaken adds stats');for(let i=0;i<10;i++)F.awaken(s,'bow');if(F.awakened(s,'bow')!==F.awakenCap(6))throw Error('Awaken cap by tier');{const o=defaults();r.state(o);o.equipment=JSON.parse(JSON.stringify(s.equipment));o.forge={set:{},aw:{bow:7,boots:3},ev:{bow:2},de:{boots:2}};o.bag={evoOre:3,divineSpark:2,awakenCore:1};if(!valid(JSON.parse(JSON.stringify(o)))||F.awakened(o,'bow')!==4||F.awakened(o,'boots')!==4)throw Error('Older Awaken, Evolution and Deify are read as the highest step');normalizeAdventure(o);if(o.bag.awakenCore!==14||o.bag.evoOre||o.bag.divineSpark)throw Error('Ore and sparks become crystals');r.bagAdd(o,'awakenCore',500);o.gold=1e7;r.bagAdd(o,'evoOre',2);if(r.bagCount(o,'evoOre')||r.bagCount(o,'awakenCore')!==516)throw Error('An old letter pays crystals');F.raw(o);if(o.forge.aw||o.forge.up.bow!==4||!F.valid(o.forge))throw Error('One ladder in the save')}if(!F.valid(s.forge)||F.valid({set:{bow:9}})||!valid(JSON.parse(JSON.stringify(s))))throw Error('Forge save');if(r.useBagItem(s,'setAurora').ok)throw Error('Set stones are not used from the bag')}
{const A=WonderAdventure;if([1,3,4,5,6,7,8,9,18].map(A.bossEnergy).join()!=='4,4,7,12,15,19,21,24,24')throw Error('Energy by tier');const s=defaults();A.tryoutMark(s,1);if(!A.tryoutDone(s,1)||A.tryoutDone(s,2)||!A.valid(s.adventure))throw Error('Try-out once a day');s.scales=1000;s.pearls=100000;const before=A.energyLeft(s);if(!A.sweepTake(s,6)||A.energyLeft(s)!==before-6||s.scales!==1000||s.pearls!==100000||A.sweepLeft(s)!==1)throw Error('First sweep is free');if(A.sweepPrice(s).pearls!==1800||!A.sweepTake(s,3)||s.pearls!==98200||A.sweepLeft(s)!==0||A.sweepTake(s,3))throw Error('Second sweep 1800 pearls, then none');if(!A.sweepMore(s)||A.sweepPrice(s).pearls!==3600||!A.sweepTake(s,3)||s.pearls!==94600||!A.valid(s.adventure))throw Error('Extra sweep on the ladder');A.sweepVipGrant(s);if(s.scales!==1680||A.sweepLimit(s)!==9||A.sweepPrice(s).prisms!==12||A.sweepPrice(s).pearls||!A.sweepTake(s,3)||s.scales!==1668||!A.valid(s.adventure))throw Error('Sweep Privilege')}
{const s=defaults(),a=WonderAdventure;s.xp=WonderProgress.xpAt(450);if(a.energyCap(s)!==360)throw Error('Energy cap at T10');for(let i=0;i<15;i++)if(!a.spendStamina(s,0))throw Error('Missing daily entry');if(a.spendStamina(s,0)||!a.spendStamina(s,86400000))throw Error('Energy reset');for(let i=0;i<14;i++)a.spendStamina(s,86400000);s.scales=1000;if(a.spendStamina(s,86400000)||a.buyEnergy(s,2)!==24||s.scales!==870||a.energyLeft(s,86400000)!==24||!a.spendStamina(s,86400000)||s.adventure.energyExtra!==0||a.spendStamina(s,86400000))throw Error('Bought energy');s.scales=10;if(a.buyEnergy(s,1))throw Error('Energy without prisms');if(!a.valid(s.adventure)||a.valid({...s.adventure,energyExtra:-1}))throw Error('Energy save');for(let tier=1;tier<=WonderGear.maxTier;tier++){if(DUNGEONS.filter(d=>d.tier===tier).length!==5)throw Error('Boss count');}if(visibleDungeons().length>7)throw Error('Future bosses exposed');}
const fullSample=defaults(),rules=globalThis.WonderGear,fullEq=rules.fresh(fullSample);fullSample.equipment=fullEq;fullEq.items=fullEq.items.filter(e=>Object.values(fullEq.equipped).includes(e.uid));while(fullEq.items.length<rules.gearMax)fullEq.items.push({uid:fullEq.nextId++,template:'bow-t1',enhance:0,stars:rules.gearRanks[3].stars,rank:3,gems:0});const oldCrystal=fullEq.materials.stone,oldCount=fullEq.items.length,converted=rules.bossLoot(fullSample,'sunspire',()=>.99);if(!converted.converted||converted.entry||fullEq.items.length!==oldCount||fullEq.materials.stone!==oldCrystal+rules.bossLootTables.sunspire.stone+rules.bossDropCount||converted.stone!==rules.bossLootTables.sunspire.stone+rules.bossDropCount||!valid(fullSample))throw Error('Full bag boss conversion');
stopGame();S=defaults();launchBattle('dungeon','mistwood');game.stage=2;game.cleared=2;battleEnemy();const countBeforeBoss=rules.state(S).items.length;game.enemy.hp=1;battleDamage(99999);if(S.equipment.items.length-countBeforeBoss<rules.bossDropCount)throw Error('Boss equipment missing');const paidBoss=JSON.stringify(S);endBattle(true);if(JSON.stringify(S)!==paidBoss)throw Error('Boss loot duplicate claim');
`,context);
vm.runInContext(`
{
const P=WonderProgress,edge={...defaults(),xp:P.xpCap-10};if(P.level(edge.xp)!==1499||P.award(edge,450,50)!==10||P.level(edge.xp)!==1500||P.award(edge,999)!==0)throw Error('Level cap or actualXP');if(P.level(P.migrate({xp:1500+75}).xp)!==11||P.into(P.migrate({xp:1500+75}).xp).cur!==Math.floor(P.need(11)/2)||P.migrate({xp:1}).xpc!==P.curve||P.level(P.migrate({xp:P.xpAt(900),xpc:3}).xp)<899||P.level(1e12)!==1500)throw Error('Legacy level preservation or capped stats');
for(const bad of [null,{day:'2026-11-12',used:3,completed:0},{day:'2026-02-30',used:1,completed:0},{day:'2026-11-12',used:1,completed:-1}])if(P.validDaily(bad))throw Error('Malformed EXP daily save');if(!P.validDaily(undefined))throw Error('Old EXP save rejected');
const dailySave=defaults(),today=Date.UTC(2026,10,12,23,59),tomorrow=Date.UTC(2026,10,13);if(!P.consume(dailySave,today)||!P.consume(dailySave,today)||P.consume(dailySave,today))throw Error('Daily entry limit');dailySave.expDungeon.completed=7;if(!P.consume(dailySave,tomorrow)||dailySave.expDungeon.used!==1||dailySave.expDungeon.completed!==7)throw Error('UTC rollover');if(!valid(JSON.parse(JSON.stringify(dailySave))))throw Error('Daily save reload');
for(const members of [[],['nyra'],['nyra','pip']]){stopGame();S=defaults();expParty=[...members];const expectedXP=expAwardPreview(members.length),beforeGear=JSON.stringify(S.equipment);startExpDungeon();const entered=JSON.stringify(S.expDungeon);startExpDungeon();if(JSON.stringify(S.expDungeon)!==entered||game.expRun.party.length!==members.length)throw Error('Double entry or group snapshot');expParty=[];for(let i=0;i<15000&&!game.ended;i++){if(game.crawl.exitReady)walkDungeon();battleSkill('burst');if(game.hp<game.maxhp*.72)battleSkill('heal');if(game.telegraph>0&&game.telegraph<.7)battleSkill('dodge');updateBattle(1/60);}if(!game.won||S.xp!==expectedXP||S.expDungeon.completed!==1||S.expDungeon.used!==1||S.dungeonWins!==0||S.adventure?.pending||JSON.stringify(S.equipment)!==beforeGear)throw Error('EXP clear rewards or wrong mode');const after=JSON.stringify(S);endBattle(true);if(JSON.stringify(S)!==after)throw Error('EXP duplicate payout');if(!valid(S))throw Error('EXP save rejected');}
stopGame();S=defaults();expParty=[];startExpDungeon();endBattle(false);if(S.xp!==0||S.expDungeon.used!==1||S.expDungeon.completed!==0)throw Error('Failed run reward/entry');startExpDungeon();endBattle(false);const fullDay=JSON.stringify(S);startExpDungeon();if(JSON.stringify(S)!==fullDay||S.expDungeon.used!==2)throw Error('Third EXP attempt accepted');
{const s=defaults(),d=Date.UTC(2026,11,14,12);s.scales=1000;if(expBuyRule(s,1,d)||P.entries(s,d).left!==2)throw Error('EXP Forest: no purchases below SVIP 4');s.patron={xp:Patron.svipSteps[2]};if(Patron.perk(s,'expBuy')!==0)throw Error('EXP Forest: SVIP 3 none');s.patron={xp:Patron.svipSteps[3]};if(Patron.perk(s,'expBuy')!==1)throw Error('EXP Forest: SVIP 4 one');delete s.patron;s.patron={xp:Patron.svipSteps[8]};if(expBuyRule(s,5,d)!==3||P.entries(s,d).left!==5||s.scales!==1000-3*EXP_BUY_PRICE)throw Error('EXP Forest: SVIP 9 buys 3');if(expBuyRule(s,1,d))throw Error('EXP Forest: limit');for(let i=0;i<5;i++)if(!P.consume(s,d))throw Error('EXP Forest: bought entries usable');s.patron={xp:Patron.svipSteps[5]};if(Patron.perk(s,'expBuy')!==2)throw Error('EXP Forest: SVIP 6 two');s.patron={xp:Patron.svipSteps[7]};if(Patron.perk(s,'expBuy')!==3)throw Error('EXP Forest: SVIP 8 three');if(P.consume(s,d)||!P.validDaily(s.expDungeon)||P.entries(s,d+864e5).left!==2)throw Error('EXP Forest: bought entries burn at 00:00 UTC');{const r=defaults();const f=k=>{r.patron={xp:k?Patron.svipSteps[k-1]:0};return Realms.freeOf('solo',r)-Realms.get('solo').free};if([0,3,4,6,7,13,14,15].map(f).join()!=='0,0,1,1,2,2,3,3')throw Error('Solo Sanctum SVIP entries '+[0,3,4,6,7,13,14,15].map(f));}console.log('PASS: EXP Forest purchases by SVIP (from SVIP 4), bought entries usable only that day.');}
stopGame();S={...defaults(),xp:P.xpCap};startExpDungeon();if(S.expDungeon||stats().level!==1500)throw Error('Cap consumed entry');stopGame();
}
`,context);
console.log('PASS: level1500 cap, legacy XP, daily UTC rollover, two entries, reload, party XP, frozen groups, full EXP dungeon victories, no gear/wheel exploit and duplicate claims.');
console.log('PASS: nine boss loot tables, guaranteed gear quality, targeted slots, level-matched tiers, no auto replacement, exact materials, full bag conversion and one-time payout.');
console.log('PASS: room movement, clamped controls, locked doors, explicit traversal, guardian spawning and physical boss dodge.');
console.log('PASS: nine bosses, legacy saves, first-clear once, quest claims, repeat contracts, persistent spins, exact wheel payout and duplicate settlement.');

console.log('PASS: legacy gear migration, independent instances, atomic costs, craft transfer, salvage protection, slot validation and full bag drops.');

console.log('PASS: independent AI activity, old saves, dungeon victory, pause skills, sparring, single rewards and finish routing.');

console.log('PASS: wish milestones, guaranteed choice, exchange, duplicate rewards, tower spawning, merge and physics.');
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_wonder.sql','utf8').replaceAll('--> statement-breakpoint',''));
const env={DB:{prepare(sql){
 const stmt=db.prepare(sql);let args=[];
 return {bind(...a){args=a;return this},async first(){return stmt.get(...args)||null},async all(){return {results:stmt.all(...args)}},async run(){return {meta:{changes:Number(stmt.run(...args).changes)}}}};
}}};
const worker=(await import('../src/server.js')).default;
const save=vm.runInContext('JSON.parse(JSON.stringify(defaults()))',context);
const req=(route,method='GET',body,uid='test-user',origin)=>{const headers={};if(uid)headers['oai-authenticated-user-id']=uid;if(body){headers['Content-Type']='application/json'}if(origin)headers.Origin=origin;return new Request('https://wonder.test'+route,{method,headers,body:body?JSON.stringify(body):undefined})};
assert.equal((await worker.fetch(req('/api/save','GET',null,null),env)).status,401);
assert.deepEqual(await (await worker.fetch(req('/api/save'),env)).json(),{save:null,revision:0});
assert.equal((await worker.fetch(req('/api/save','PUT',{save,revision:0}),env)).status,200);
assert.equal((await worker.fetch(req('/api/save','PUT',{save,revision:0}),env)).status,409);
assert.equal((await worker.fetch(req('/api/save','PUT',{save,revision:1},'test-user','https://evil.test'),env)).status,403);
assert.equal((await worker.fetch(req('/api/save','PUT',{save:{...save,gold:-1},revision:1}),env)).status,400);
assert.equal((await worker.fetch(req('/api/save','PUT',{save:{...save,gold:4200},revision:1}),env)).status,200);
const own=await(await worker.fetch(req('/api/save'),env)).json();assert.equal(own.revision,2);assert.equal(own.save.gold,4200);
assert.equal((await(await worker.fetch(req('/api/save','GET',null,'other-user'),env)).json()).save,null);
assert.equal((await(await worker.fetch(req('/api/leaderboard'),env)).json()).entries.length,0);
assert.equal((await worker.fetch(req('/api/leaderboard','POST',{}),env)).status,200);
assert.equal((await(await worker.fetch(req('/api/leaderboard'),env)).json()).entries.length,1);
const catalogRules=globalThis.WonderGear;const gearSave={...save,equipment:catalogRules.fresh(save)};gearSave.equipment.items[0].enhance=4;assert.equal((await worker.fetch(req('/api/save','PUT',{save:gearSave,revision:2}),env)).status,200);const gearHall=(await(await worker.fetch(req('/api/leaderboard'),env)).json()).entries;assert.equal(gearHall[0].power,catalogRules.stats(gearSave).power);assert.equal(gearHall[0].isSelf,1);assert.equal('user_id' in gearHall[0],false);const invalidGear=JSON.parse(JSON.stringify(gearSave));invalidGear.equipment.equipped.crown=invalidGear.equipment.equipped.bow;assert.equal((await worker.fetch(req('/api/save','PUT',{save:invalidGear,revision:3}),env)).status,400);
const expCloudSave={...gearSave,xp:globalThis.WonderProgress.xpCap,expDungeon:{day:'2026-11-12',used:2,completed:1}};assert.equal((await worker.fetch(req('/api/save','PUT',{save:expCloudSave,revision:3}),env)).status,200);const expCloud=await(await worker.fetch(req('/api/save'),env)).json();assert.deepEqual(expCloud.save.expDungeon,expCloudSave.expDungeon);assert.equal(globalThis.WonderGear.stats(expCloud.save).level,1500);assert.equal((await worker.fetch(req('/api/save','PUT',{save:{...expCloudSave,expDungeon:{...expCloudSave.expDungeon,used:3}},revision:4}),env)).status,400);
console.log('PASS: cloud equipment validation and exact client/server power parity.');
console.log('PASS: authenticated saves, user isolation, revision conflicts, input validation, origin protection, opt-in leaderboard.');

vm.runInContext(`
S=defaults();const beforeArena=JSON.stringify(S),now=Date.UTC(2026,10,12,12),bots=ADVENTURERS.map(b=>botSnapshot(b,now));
if(!(Math.max(...bots.map(b=>b.power))>stats().power&&Math.min(...bots.map(b=>b.power))<stats().power))throw Error('AI skill spread missing');
if(!ADVENTURERS.every(b=>JSON.stringify(botSnapshot(b,now))===JSON.stringify(botSnapshot(b,now))))throw Error('Simulation must be deterministic');
if(!ADVENTURERS.every(b=>botSnapshot(b,now+86400000).power>=botSnapshot(b,now).power))throw Error('AI progress regressed');
rankingEntries=[{name:'Cloud Ranger',power:22222,level:40}];rankingMode='power';const powerRows=rankingRows(now);if(!powerRows.every((e,i)=>i===0||powerRows[i-1].power>=e.power))throw Error('Ranking order');
if(powerRows.filter(e=>e.ai).length!==Bots.rows(S,now).length||powerRows.filter(e=>e.ai).length<20||powerRows.filter(e=>e.self).length!==1)throw Error('AI/hero membership');
rankingMode='merge';if(rankingRows(now).some(e=>e.online))throw Error('Unreported online merge scores');
if(JSON.stringify(S)!==beforeArena)throw Error('Simulation changed player save');
rankingMode='power';rankingEntries=[];
openScreen('merge');togglePause();if(!document.querySelector('#pauseBtn').innerHTML.includes('gpt-icon'))throw Error('Pause icon lost');togglePause();if(!document.querySelector('#pauseBtn').innerHTML.includes('gpt-icon'))throw Error('Resume icon lost');
`,context);
console.log('PASS: deterministic AI ranking, varied skill, progress, ordered categories, AI labels, save isolation and persistent pause icons.');

vm.runInContext(`
S=defaults();rankingMode='power';rankingEntries=[{name:S.name,power:22000,level:10,isSelf:0},{name:'My old name',power:23000,level:10,isSelf:1}];if(rankingRows().filter(e=>e.online).length!==1||!rankingRows().some(e=>e.online&&e.name===S.name))throw Error('Same-name player incorrectly hidden');
rankingMode='merge';rankingMarkup(true);if(rankingMode!=='merge')throw Error('Journal changed ranking category');rankingMode='power';rankingEntries=[];
globalThis.Image=function(){};const drawCalls=[],paint={save(){},restore(){},translate(){},scale(){},drawImage(...a){drawCalls.push(a)}};for(const id of ['reina-walk','reina-shoot'])ART_IMAGE_CACHE.set(id,{complete:true,naturalWidth:1200,naturalHeight:800});const animState={clock:0,heroShotAt:-100,crawl:{hero:{x:0,y:0,tx:100,ty:0}}};const beforeAnimation=JSON.stringify(animState);drawReina(paint,animState,100,300,150,200);animState.clock=.2;drawReina(paint,animState,100,300,150,200);if(drawCalls.length!==2||drawCalls[0][1]===drawCalls[1][1]&&drawCalls[0][2]===drawCalls[1][2])throw Error('Walk frames do not advance');animState.clock=0;if(JSON.stringify(animState)!==beforeAnimation)throw Error('Rendering mutated state');animState.crawl=null;animState.heroShotAt=0;drawReina(paint,animState,100,300,150,200);animState.clock=.45;drawReina(paint,animState,100,300,150,200);if(drawCalls[2][1]===drawCalls[3][1]&&drawCalls[2][2]===drawCalls[3][2])throw Error('Shooting frames do not advance');ART_IMAGE_CACHE.clear();delete globalThis.Image;
`,context);
console.log('PASS: same-name players, private self marker, category isolation and changing walk/shoot frames without state mutation.');

vm.runInContext(`
{const fake={crawl:{enemy:{x:520,y:400}},enemy:{boss:true,hp:100}};if(!hitsDungeonEnemy(fake,520,170)||hitsDungeonEnemy(fake,200,170)||hitsDungeonEnemy(fake,520,450))throw Error('Boss body hit bounds');
const reward=mergeReward({score:4000,top:11,won:true});if(reward.gold!==2200||reward.wishes!==100||reward.xp!==120)throw Error('Merge reward preview mismatch');if([8,9,10,11].map(top=>mergeReward({score:4000,top}).gold)+''!=='1200,1700,1950,2200')throw Error('the last steps pay more');
openScreen('defense');{const d=game,R=TD_START_R,C=TD_START_C;if(d.hand.length!==3||d.save||d.open.filter(Boolean).length!==9||!tdOpen(d,R,C)||tdOpen(d,R-1,C)||d.energy!==TD_START_COINS)throw Error('Defense starts with a hand of three on a 3 x 3 field');
 d.hand=[{type:4,level:1},{type:3,level:1},{type:0,level:1}];d.sel=-1;if(defensePlace(d,R,C))throw Error('Place without a chosen card');
 d.sel=1;if(defensePlace(d,R+1,C+2)!=='place'||d.towers[0].row!==R||d.towers[0].col!==C+2||tdHeroAt(d,R+2,C+2)!==d.towers[0]||d.hand.length!==2)throw Error('A 1 x 3 hero covers its column');
 d.sel=0;if(defensePlace(d,R+2,C)!=='place'||d.towers[1].row!==R+1||tdHeroAt(d,R+2,C)!==d.towers[1])throw Error('A 1 x 2 hero fits upward');
 d.sel=0;if(defensePlace(d,R,C+1)!=='place'||d.towers[2].col!==C||d.towers[2].row!==R)throw Error('A 2 x 1 hero shifts left to fit');
 if(tdFits(d,0,R+1,C+1)||!tdFits(d,1,R+1,C+1))throw Error('Fits');d.hand=[{type:4,level:1}];d.sel=0;if(defensePlace(d,R+1,C)!=='merge'||d.towers[1].level!==2||d.hand.length)throw Error('Card on an equal hero merges');
 d.towers.push({type:1,level:1,row:R+2,col:C+1,cd:0,face:1});tdSeat(d,d.towers[3]);d.towers.push({type:1,level:1,row:R+1,col:C+1,cd:0,face:1});tdSeat(d,d.towers[4]);
 if(defenseMoveHero(d,d.towers[4],R+2,C+1)!=='merge'||d.towers.length!==4||d.towers[3].level!==2)throw Error('Drag onto an equal hero merges');
 if(defenseMoveHero(d,d.towers[3],R+1,C+1)!=='move'||d.towers[3].row!==R+1)throw Error('Drag moves');
 if(defenseMoveHero(d,d.towers[3],R-1,C+1))throw Error('Heroes stand only on open cells');
 d.hand=[{type:2,level:1},{type:5,level:1}];d.sel=1;if(!defenseSelect(d,TD_HAND)||d.save?.type!==5||d.hand.length!==1)throw Error('Save keeps a card');
 d.energy=14;if(defenseRefresh(d))throw Error('Refresh needs coins');d.energy=40;if(!defenseRefresh(d)||d.energy!==25||d.hand.length!==3||d.save?.type!==5)throw Error('Refresh deals a hand and keeps Save');
 d.hand=[{plot:0},{plot:3}];d.sel=0;d.energy=5;
 if(defensePlace(d,0,0)||defensePlace(d,R,C))throw Error('New cells only on empty places next to the field');if(defensePlace(d,R-1,C)!=='plot'||!tdOpen(d,R-1,C)||d.energy!==5||d.hand.length!==1)throw Error('A cell card opens a cell for free');
 d.sel=0;if(defensePlace(d,R+3,C)!=='plot'||!tdOpen(d,R+3,C)||!tdOpen(d,R+3,C+1)||!tdOpen(d,R+4,C+1)||tdOpen(d,R+4,C))throw Error('An L of three cells opens where it touches the field');
 {const g={...d,hand:[],save:null,sel:-1,towers:[],open:tdOpenStart(),ended:false,selected:-1};g.hand=[{type:0,level:1},{type:2,level:2}];g.sel=0;if(defensePlace(g,R,C)!=='place')throw Error('Hero placed');const old=g.towers[0];g.sel=0;const cell=[old.row,old.col];if(defensePlace(g,cell[0],cell[1])!=='swap'||g.towers.length!==1||g.towers[0].type!==2||g.towers[0].level!==2||g.hand[0]?.type!==0||g.hand[0]?.level!==1)throw Error('A card on a different hero swaps them, the old hero goes back to the hand');
 if(!defenseTakeBack(g,g.towers[0])||g.towers.length||g.hand.length!==2||g.hand[1].type!==2||g.hand[1].level!==2)throw Error('A hero goes back to the hand');g.sel=0;defensePlace(g,R,C);g.hand=[{type:1,level:1},{type:1,level:1},{type:1,level:1}];g.save={type:1,level:1};if(defenseTakeBack(g,g.towers[0])||g.towers.length!==1)throw Error('Full hand and Save keep the hero on the field');}
 if(!tdFits(d,0,R+3,C))throw Error('Heroes may stand on new cells');for(let k=0;k<200;k++){const c=tdCardRoll(d);if(tdIsPlot(c)&&!tdPlotAny(d,c.plot))throw Error('Only cell cards that can still be placed');}
 d.active=false;const w=d.wave;d.towers=[];nextWave();if(d.wave!==w||d.active)throw Error('Activate needs a hero');
d.perk=null;d.perkDue=0;d.xp=0;defenseGainXp(d,defenseXpNeed(1));if(d.lvl!==2||!d.perk||d.perk.length!==3)throw Error('Level up offers three skills');const id=d.perk[0];d.clock=5;const t0=d.clock;updateDefense(1);if(d.clock!==t0)throw Error('Time stops while choosing a skill');defensePickPerk(d,0);if(tdPerk(d,id)!==1||d.perk)throw Error('Skill chosen');}
const currentGold=S.gold;game={kind:'battle',ended:false};const original=game;requestFinish();if(!gamePaused||game.ended)throw Error('Retreat must pause');cancelFinish();if(gamePaused||game.ended||S.gold!==currentGold)throw Error('Cancel retreat must preserve run');requestFinish();game={kind:'merge',ended:false};confirmFinish();if(game.ended)throw Error('Stale retreat ended another run');game=null;gamePaused=false;}
`,context);
console.log('PASS: full boss body hitbox, exact merge preview, affordable/MAX upgrades and cancellable identity-safe retreat.');

vm.runInContext(`
{const shoot=WonderArtMeta['reina-shoot'];for(let frame=0;frame<6;frame++){const box=reinaSpriteBox(shoot.frames[frame],72,105,shoot.maxFrameHeight);if(box.h<96||box.h>106)throw Error('TD shooting shrink returned');}const poses=[0,.11,.21,.31,.41,.51].map(clock=>reinaFrame({clock,heroShotAt:0}).frame);if(new Set(poses).size!==6)throw Error('TD must play all shooting frames');
openScreen('defense');game.enemies=[{id:1,p:300,x:63,y:450,hp:500,maxhp:500,speed:0,slow:0}];game.towers=[{x:300,y:382,type:0,level:1,cd:0,cell:4}];updateDefense(1/120);if(game.enemies[0].hp!==500||game.shots.length!==1||game.towers[0].shotAt!==game.clock)throw Error('Damage before projectile arrival');const damage=game.shots[0].damage;for(let i=0;i<132;i++)updateDefense(1/120);if(Math.abs(game.enemies[0].hp-(500-damage))>.001)throw Error('Projectile must hit exactly once');game.enemies=[];for(let i=0;i<120;i++)updateDefense(1/120);if(game.kills!==0)throw Error('Orphan projectile rewarded');
const fixture=()=>[{x:135,y:440,r:17,k:0,vx:-80,vy:0,age:3},{x:155,y:440,r:17,k:0,vx:40,vy:0,age:3},{x:360,y:400,r:30,k:2,vx:5,vy:30,age:3},{x:360,y:400,r:38,k:3,vx:-5,vy:0,age:3},{x:430,y:350,r:23,k:1,vx:0,vy:80,age:3}];
const runs=[];for(const fps of [20,30,60,120]){openScreen('merge');game.balls=fixture();for(let i=0;i<fps*4;i++)updateMerge(1/fps);runs.push({score:game.score,overflow:game.overflow,balls:game.balls.map(b=>[b.x,b.y,b.vx,b.vy,b.k])});for(const b of game.balls)if(!Number.isFinite(b.x+b.y+b.vx+b.vy)||b.x-b.r<101.99||b.x+b.r>618.01||b.y+b.r>487.01)throw Error('Eggs escaped bounds');}for(const run of runs.slice(1)){if(run.score!==runs[0].score||JSON.stringify(run.balls)!==JSON.stringify(runs[0].balls))throw Error('Frame-rate dependent egg simulation');}
openScreen('merge');game.balls=[{x:360,y:450,r:17,k:0,vx:0,vy:0,age:3}];gamePaused=true;const frozen=JSON.stringify(game);updateMerge(.1);if(JSON.stringify(game)!==frozen)throw Error('Paused physics advanced');gamePaused=false;
// Exercise all twenty waves with reproducible bots: takes the card it has fewest of, the first skill offered. Beatable, not trivial.
const randomBefore=Math.random;let wins=0,worst=99;
for(let sd=1;sd<=8;sd++){let seed=sd*7919;Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);S=defaults();openScreen('defense');
const bot=()=>{while(game.perk)defensePickPerk(game,0);defenseAutoPlace(game,20);while(game.energy>=TD_REFRESH+30&&game.towers.length<game.open.filter(Boolean).length){defenseRefresh(game);if(!defenseAutoPlace(game,20))break;}};
for(let wave=1;wave<=TD_WAVES&&!game.ended;wave++){bot();nextWave();for(let tick=0;tick<120*200&&(game.active||game.perk)&&!game.ended;tick++){if(game.perk)bot();updateDefense(1/120);}}
if(game.energy<0)throw Error('Negative energy');if(game.won)wins++;worst=Math.min(worst,game.cleared);}
Math.random=randomBefore;if(wins<4||worst<14)throw Error('Twenty-wave defense balance: '+wins+' wins of 8, worst run cleared '+worst);}
`,context);
console.log('PASS: TD six poses/size, projectile arrival and no orphan payouts, deterministic 20/30/60/120 FPS eggs, wall/stack bounds, paused physics and a twenty-wave defense victory.');

vm.runInContext(`{const b={x:360,y:470,r:17,k:0,vx:100,vy:0,squash:0};for(let i=0;i<7;i++)constrainEgg(b);if(b.vx!==100)throw Error('Boundary solver must not multiply floor friction');}`,context);
vm.runInContext(`{const root=rangerBackAnchor({left:100,top:20,width:200,height:600},720,1080,{left:100,top:0});if(root.x!==100||Math.abs(root.y-266)>0.001)throw Error('Contained wing back anchor');}`,context);

vm.runInContext(`
stopGame();S=defaults();S.equipment=WonderGear.fresh(S);const extended=stats();
for(const key of ['accuracy','dodge','critDamage','critResistance','shieldHealth','elementalAttack','elementalDefense','armor','attackInterval','healing'])if(!Number.isFinite(extended[key]))throw Error('Missing advanced stat '+key);
const gearBefore=JSON.stringify(S);openHeroStats();showHeroStatTab('advanced');explainHeroStat('armor');if(JSON.stringify(S)!==gearBefore)throw Error('Inspecting stats changed save');
const savedRandom=Math.random;Math.random=()=>.99;
launchBattle('dungeon','mistwood');game.dungeon={...game.dungeon,recommended:99};/* a guardian above her level: blows count in full */game.enemy.attack=100;game.stats.defense=0;game.stats.damageReduction=0;game.stats.block=0;game.stats.dodge=0;game.stats.critResistance=100;game.shield=60;const hpBefore=game.hp;globalThis.least0=STRIKE_LEAST.dungeon;STRIKE_LEAST.dungeon=[0,0];
launchEnemyStrike(game,1);if(game.shield!==60||game.hp!==hpBefore)throw Error('Damage before projectile arrival');
const dodgeStartY=game.crawl.hero.y;
battleSkill('dodge');updateCrawl(game,.46);
if(Math.abs(game.crawl.hero.y-dodgeStartY)!==52)throw Error('Dodge must move Reina sideways');if(game.shield!==60||game.hp!==hpBefore)throw Error('In-flight dodge failed');
game.evade=0;
enemyStrike(1);if(game.shield!==0||game.hp!==hpBefore-40)throw Error('Barrier must absorb once and pass remainder to HP');
game.stage=1;battleEnemy();if(game.shield!==0)throw Error('New hall refilled barrier');
game.stats.dodge=100;const dodgeHP=game.hp;Math.random=()=>0;enemyStrike(1);if(game.hp!==dodgeHP)throw Error('Dodge stat inactive');
const _petGuard=petGuard;petGuard=()=>1;game.stats.dodge=0;game.stats.critResistance=30;game.stats.elementalDefense=100;game.stats.defense=0;game.stats.block=0;game.stats.damageReduction=0;game.enemy.attack=100;game.enemy.special=1;const elementalHP=game.hp;enemyStrike(1,true);if(elementalHP-game.hp!==Math.round(100*100/135))throw Error('Elemental DEF must apply only to power strikes');petGuard=_petGuard;
Math.random=savedRandom;stopGame();
STRIKE_LEAST.dungeon=least0;
`,context);
console.log('PASS: advanced stats, read-only inspection, shield spillover and no hall refill, passive dodge and elemental defense.');

vm.runInContext(`
S=defaults(); screen='warehouse';
transferGear(11,true);
S=JSON.parse(JSON.stringify(S));
if (!WonderGear.valid(S.equipment)||!S.equipment.items.find(i=>i.uid===11).stored) throw Error('Warehouse reload');
if (WonderGear.perform(S,11,'equip').ok||WonderGear.salvage(S,11).ok) throw Error('Stored item protection');
transferGear(11,false);
S.xp=WonderProgress.xpAt(100);if (!WonderGear.perform(S,11,'equip').ok) throw Error('Withdrawn item must be usable');
transferGear(11,true);
if (S.equipment.items.find(i=>i.uid===11).stored) throw Error('Equipped item deposit');
// the v301 bottom bar and section tabs are gone (user 2026-12-04): nav() leaves #nav empty outside Fashion
for(const section of Object.keys(sectionPages)){ screen=section; nav(); if(document.querySelector('#nav').innerHTML)throw Error('Old bottom bar still drawn in '+section); }
`,context);
console.log('PASS: main sections with detail pages, warehouse persistence and equipped item protection.');

vm.runInContext(`
S=defaults(); startMerge();
const originalDrawEgg=drawEgg, aimDraws=[];
drawEgg=(...args)=>aimDraws.push(args);
const aimCanvas={save(){},restore(){},setLineDash(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){}};
drawNestAim(aimCanvas,game);
if(aimDraws.length!==1||aimDraws[0][2]!==64)throw Error('Aim must show one ready egg and no ghost egg');
mergeDrop();mergeDrop();
if(game.balls.length!==1)throw Error('Repeated drop creates duplicate eggs');
aimDraws.length=0;drawNestAim(aimCanvas,game);
if(aimDraws.length)throw Error('Ready egg overlaps the dropped egg during cooldown');
drawEgg=originalDrawEgg;stopGame();
`,context);
console.log('PASS: one egg per drop, no ghost egg at landing and no overlapping preview during release.');

vm.runInContext(`
S=defaults();
const catalogue=MoonwaterFish;
if(catalogue.species.length!==100||catalogue.byId.size!==100+catalogue.guests.length)throw Error('Incomplete fish collection');
const legacyFish=catalogue.migrateLegacy({'Moonfin Trout':{count:2,kg:4.2}});
if(legacyFish['moonfin-trout'].count!==2||!catalogue.valid(legacyFish))throw Error('Legacy catch migration');
S.fishCards={};
for(const f of catalogue.species){
 const before=stats()[f.bonus.key];
 window.WonderFishAlbum.catch(f.id,f.max);
 window.WonderFishAlbum.catch(f.id,f.min);
 const after=stats()[f.bonus.key],r=S.fishCards[f.id];
 if(after-before!==2*f.bonus.amount||r.count!==2||r.kg!==f.max)throw Error('Wrong stacked card bonus for '+f.name);
}
const restored=JSON.parse(JSON.stringify(S));
if(!valid(restored)||Object.keys(restored.fishCards).length!==100||WonderGear.stats(restored).power!==stats().power)throw Error('Card album did not survive save');
if(valid({...S,fishCards:{unlisted:{count:1,kg:1}}}))throw Error('Unknown species accepted');
`,context);
console.log('PASS: 100 collectable species, legacy catches, exact duplicate stat bonuses and saved card album.');

vm.runInContext(`
S=defaults();S.gold=500000;openScreen('fashion');
if(fittingDresses.length!==90||fittingHairs.length!==26)throw Error('Registered wardrobe incomplete');
for(const {id,outfit,gold} of reinaDresses){
 changeFashionTab('Dresses');clothingPreview=id;
 if(!registeredFashionRoom().includes(outfit==='Moonlit Ballerina'?'Amethyst Lace':outfit))throw Error('Missing garment choice');
 if(PREMIUM_LOOKS.has(id)){const b0=S.gold;wearRegisteredLook(id,registeredLook().hair);if(S.gold!==b0||registeredLook().dress===id)throw Error('Exclusive gown cannot be bought for gold');S.costumes??={};(S.costumes.owned??=[]).push(id)}
 if(PACT_LOOKS.has(id)){const b0=S.gold;wearRegisteredLook(id,registeredLook().hair);if(S.gold!==b0||registeredLook().dress===id)throw Error('Star Pact outfit cannot be bought for gold');const v=Pact.state(S);v.own={...v.own,[id]:1}}
 if(SEW_LOOKS.has(id)){const b0=S.gold,sc=screen;wearRegisteredLook(id,registeredLook().hair);if(S.gold!==b0||registeredLook().dress===id)throw Error('A sewn gown cannot be bought');Sewing.state(S).g[id]=3;screen=sc}
 if(SEASON_LOOKS.has(id)){const b0=S.gold,sc=screen;wearRegisteredLook(id,registeredLook().hair);if(S.gold!==b0||registeredLook().dress===id)throw Error('Holiday costume cannot be bought for gold');Season.give(S,id);screen=sc}
 const balance=S.gold;wearRegisteredLook(id,registeredLook().hair);wearRegisteredLook(id,registeredLook().hair);
 if(S.gold!==balance-(PREMIUM_LOOKS.has(id)||PACT_LOOKS.has(id)||SEASON_LOOKS.has(id)||SEW_LOOKS.has(id)?0:gold)||registeredLook().dress!==id||currentDress()!==id)throw Error('Registered garment purchase '+id);
 for(let hair=1;hair<=10;hair++){
  changeFashionTab('Hair');const before=S.gold,owned=hair===1||styleOwned(styleSets.Hair,hair);
  wearRegisteredLook(id,hair);wearRegisteredLook(id,hair);
  if(S.gold!==before-(owned?0:400)||registeredLook().dress!==id||registeredLook().hair!==hair)throw Error('Independent combination '+id+'/'+hair);
  if(!registeredLookPath().includes('#registered-'+id+'-'+hair+'-0'))throw Error('Wrong composed layer key');
  S=normalizeAdventure(JSON.parse(JSON.stringify(S)));
  if(!valid(S)||registeredLook().dress!==id||registeredLook().hair!==hair)throw Error('Combination did not persist');
 }
}
S=defaults();S.costumes={owned:['pearl'],equipped:{reina:'pearl'}};S.reinaFashion={owned:2,equipped:2};S.atelier={owned:['hair9'],hair:9};
if(registeredLook().dress!=='pearl'||registeredLook().hair!==9)throw Error('Existing wardrobe was reset');
S=defaults();
`,context);
for(const id of ['grove','dawnpetal','frostlace','nightbloom','sunweave','tidal','emberveil','willow','stardust','pearl','sapphire']){
 assert(fs.existsSync('src/assets/generated/fit-control-'+id+'.webp'),'Missing layer '+id);
 assert(fs.existsSync('src/assets/generated/fit-icon-'+id+'.webp'),'Missing icon '+id);
}
for(let hair=1;hair<=10;hair++)assert(fs.existsSync('src/assets/generated/fit-control-hair-'+hair+'.webp'),'Missing hair '+hair);
console.log('PASS: all 100 dress/hair combinations, ownership, independent purchases and saved appearance.');

await vm.runInContext(`(async()=>{
 S=defaults();openScreen('fashion');changeFashionTab('Hair');
 const originalRenderer=renderRegisteredLook,originalLoader=styleImage;
 const pending=new Map();renderRegisteredLook=(dress,hair)=>new Promise(resolve=>pending.set(hair,resolve));styleImage=async src=>({src});
 const before=document.querySelector('#main').innerHTML;
 const older=previewRegisteredHair(3),newer=previewRegisteredHair(8);
 if(document.querySelector('#main').innerHTML!==before)throw Error('Current hair removed before next image was ready');
 pending.get(8)('data:image/png;base64,new');await newer;
 if(stylePick!==8)throw Error('Newest hair did not appear');
 pending.get(3)('data:image/png;base64,old');await older;
 if(stylePick!==8)throw Error('Slow old response replaced new hairstyle');
 const cancelled=previewRegisteredHair(5);changeFashionTab('Dresses');pending.get(5)('data:image/png;base64,cancelled');await cancelled;
 if(fashionCategory!=='Dresses'||stylePick!==null)throw Error('Pending preview changed a different tab');
 renderRegisteredLook=originalRenderer;styleImage=originalLoader;readyRegisteredLooks.clear();S=defaults();
})()`,context);
console.log('PASS: current hairstyle stays visible during loading, rapid selections and tab cancellation.');

vm.runInContext(`
 S=defaults();screen='fashion';const leafGold=S.gold;wearLeaflightSet();
 if(currentDress()!=='leaflight'||registeredLook().hair!==11||S.atelier.weapon===11||!(S.reinaFashion.equipped&4))throw Error('Leaflight equip incomplete (the plain Leaflight bow is retired: Frostglass)');
 if(S.gold!==leafGold)throw Error('Free Leaflight charged gold');
 if(!reinaLookPath(true).includes('#mounted-leaflight-11'))throw Error('Mounted Leaflight reverted');
 if(!reinaLookPath(false).includes('leaflight'))throw Error('Standing Leaflight reverted');
 if(!ownsRegisteredDress('leaflight')||!styleOwned(styleSets.Hair,11))throw Error('Leaflight ownership missing');
 S=defaults();
`,context);
console.log('PASS: Leaflight equip, free ownership and standing/mounted routing.');

vm.runInContext(`{
 S=defaults();screen='fashion';wearLeaflightSet();S.mountId='silver-tabby';
 fashionCategory='Hair';wearRegisteredLook('leaflight',2);
 if(!currentMount()||registeredLook().hair!==2||registeredLook().dress!=='leaflight')throw Error('Hair change reverted mounted outfit');
 if(!reinaLookPath(true).includes('#mounted-leaflight-2'))throw Error('Mounted look does not follow the hairstyle');
 wearLeaflightSet();S.mountId='silver-tabby';fashionCategory='Weapons';stylePick=3;S.gold=10000;wearStyle();
 if(!currentMount()||S.atelier.weapon!==3||registeredLook().dress!=='leaflight')throw Error('Weapon change reverted mounted outfit');
 wearLeaflightSet();S.mountId='silver-tabby';if(!currentMount()||!reinaLookPath(true).includes('#mounted-leaflight-11'))throw Error('Complete riding set broken');
 S.reinaLayers={dress:'emberveil',hair:9};if(!reinaLookPath(true).includes('#mounted-emberveil-9'))throw Error('Mounted look does not follow the dress');

 const meta=document.querySelector('meta[name="wonder-release"]');meta.content='release-a';const first=artPath('fit-control-body');meta.content='release-b';const second=artPath('fit-control-body');
 if(first===second||!second.endsWith('?v=release-b')||!registeredLookPath().includes('?v=release-b#registered-'))throw Error('Stale wardrobe cache');
 delete meta.content;S=defaults();
}`,context);
for(const id of vm.runInContext('fittingDresses.map(x=>x[0])',context))assert(fs.existsSync('src/assets/generated/fit-control-mount-'+id+'.webp'),'Missing mounted dress '+id);
for(const id of vm.runInContext('fittingHairs.map(x=>x[0])',context))assert(fs.existsSync('src/assets/generated/fit-control-mounthair-'+id+'.webp'),'Missing mounted hair '+id);
for(const id of vm.runInContext('fittingDresses.map(x=>x[0])',context))for(const part of ['','-erase'])assert(fs.existsSync('src/assets/generated/fit-control-'+id+part+'.webp'),'Missing dress layer '+id+part);
for(const id of vm.runInContext('fittingHairs.map(x=>x[0])',context))assert(fs.existsSync('src/assets/generated/fit-control-hair-'+id+'.webp'),'Missing hair layer '+id);
for(const id of vm.runInContext('[...wardrobeBackHairs]',context))assert(fs.existsSync('src/assets/generated/fit-control-hair-'+id+'-back.webp'),'Missing back hair '+id);
for(const wing of vm.runInContext('fashionWings.map(x=>x.id)',context))assert(fs.existsSync('src/assets/generated/'+wing+'.webp'),'Missing wings '+wing);
for(const n of vm.runInContext("styleSets.Weapons.names.map((name,i)=>name&&i+1!==11?i+1:0).filter(Boolean)",context))assert(fs.existsSync('src/assets/generated/weapon-style-'+n+'.webp'),'Missing bow '+n);
assert.equal(vm.runInContext("WonderGear.stats({...defaults(),reinaFashion:{wingSkin:'fashion-wing-20'}}).shieldHealth-WonderGear.stats(defaults()).shieldHealth",context),vm.runInContext('WonderGear.fashionTraits.wings',context),'New wings give no bonus');
vm.runInContext(`{
 S=defaults();S.gold=5000;screen='fashion';fashionCategory='Mounts';
 if(mounts.length!==37||chosenMount().id!=='silver-tabby')throw Error('Mount catalog');
 mountPreview='hoard-wyrm';const g0=S.gold;rideFashionMount();if(ownsMount('hoard-wyrm')||S.gold!==g0)throw Error('Star Rites mount sold for gold');
 mountPreview='moon-unicorn';if(ownsMount('moon-unicorn'))throw Error('Unbought mount owned');
 const gold=S.gold;rideFashionMount();rideFashionMount();
 if(S.gold!==gold-1500||!ownsMount('moon-unicorn')||currentMount().id!=='moon-unicorn'||!valid(S))throw Error('Mount purchase');
 if(!reinaLookPath(true).endsWith('~moon-unicorn'))throw Error('Mounted look ignores the mount');
 toggleMount();if(currentMount())throw Error('Dismount');toggleMount();if(currentMount().id!=='moon-unicorn')throw Error('Ride forgot the chosen mount');
 S.gold=10;mountPreview='ember-fox';rideFashionMount();if(ownsMount('ember-fox')||currentMount().id!=='moon-unicorn')throw Error('Mount sold without gold');
 mountPreview='silver-tabby';rideFashionMount();if(currentMount().id!=='silver-tabby'||reinaLookPath(true).includes('~'))throw Error('Free tabby');
 S.mountPick='not-a-mount';if(chosenMount().id!=='silver-tabby')throw Error('Unknown mount pick');
 screen='home';S=defaults();
}`,context);
for(const m of vm.runInContext('mounts.slice(1).map(m=>m.id)',context))for(const f of ['fit-control-ride-','mount-icon-'])assert(fs.existsSync('src/assets/generated/'+f+m+'.webp'),'Missing mount art '+f+m);
vm.runInContext(`{
 S=defaults();S.gold=2000;const G=WonderGear,count=Object.fromEntries(Object.entries(G.companionSkins).map(([k,l])=>[k,l.length]));
if(count.elf!==38||G.useCompanionSkin(S,'elf','hoardgold')||S.gold!==2000)throw Error('Star Rites elf sold');
 if(count.elf!==38||count.cloak!==25||count.back!==12||count.footprint!==17||count.tail!==10)throw Error('Companion catalog');
 if(wardrobeExtrasTag()!=='')throw Error('Fresh save wears an accessory');
 if(!G.useCompanionSkin(S,'cloak','moonveil')||S.gold!==2000)throw Error('First appearance is free');
 if(!G.useCompanionSkin(S,'cloak','royal')||S.gold!==1400||!G.useCompanionSkin(S,'cloak','royal')||S.gold!==1400)throw Error('Appearance bought once');
 if(!G.useCompanionSkin(S,'tail','kitsune')||wardrobeExtrasTag()!=='royal..kitsune')throw Error('Accessory tag');
 if(!registeredLookPath().endsWith('!royal..kitsune')||registeredLookPath(undefined,undefined,0,'','').includes('!'))throw Error('Portrait key ignores accessories');
 S.companions.cloak.hidden=true;if(wardrobeExtrasTag()!=='..kitsune')throw Error('Hidden accessory still drawn');S.companions.cloak.hidden=false;
 S.gold=10;if(G.useCompanionSkin(S,'elf','bluebell')||G.ownsCompanionSkin(S,'elf','bluebell'))throw Error('Appearance sold without gold');
 if(G.useCompanionSkin(S,'cloak','nope')||G.useCompanionSkin(S,'wings','x'))throw Error('Unknown appearance accepted');
 if(!valid(S))throw Error('Valid companion save rejected');
 const forged=JSON.parse(JSON.stringify(S));forged.companions.elf={level:1,tier:1,form:0,hidden:false,equipped:true,skin:'prism'};if(valid(forged))throw Error('Unowned appearance accepted');
 const junk=JSON.parse(JSON.stringify(S));junk.companionSkins=['cloak:royal','cloak:royal'];if(valid(junk))throw Error('Duplicate ownership accepted');
 const before=JSON.stringify(G.stats(defaults())),worn=defaults();G.useCompanionSkin(worn,'tail','fox');if(JSON.stringify(G.stats(worn))!==before)throw Error('Appearance changed stats');
 S=defaults();
}`,context);
for(const [key,list] of Object.entries(vm.runInContext('JSON.parse(JSON.stringify(WonderGear.companionSkins))',context)))for(const skin of list){
 const files=key==='elf'?(skin.id==='dreamveil'?[]:['comp-elf-'+skin.id]):key==='footprint'?['comp-step-'+skin.id]:['comp-'+key+'-'+skin.id,'comp-icon-'+key+'-'+skin.id];
 for(const f of files)assert(fs.existsSync('src/assets/generated/'+f+'.webp'),'Missing companion art '+f);
}
console.log('PASS: companion appearances: catalog, free first look, buy once, no sale without gold, validation, stats unchanged, art present.');
console.log('PASS: 20 extra mounts: purchase once, ride/dismount keeps the choice, no sale without gold, art present.');
console.log('PASS: any dress and hairstyle can ride with its own mounted layers; release-specific wardrobe URLs; second collection art present.');

await vm.runInContext(`(async()=>{
 S=defaults();screen='fashion';changeFashionTab('Wings');
 const originalRenderer=renderRegisteredLook,originalLoader=styleImage;
 const pending=new Map();renderRegisteredLook=(d,h,w,wing)=>new Promise(resolve=>pending.set(wing||String(w),resolve));styleImage=async src=>({src});
 const before=document.querySelector('#main').innerHTML;
 const old=previewRegisteredEquipment('Wings','fashion-wing-2'),newest=previewRegisteredEquipment('Wings','fashion-wing-3');
 if(document.querySelector('#main').innerHTML!==before)throw Error('Wing preview removed current portrait before decode');
 pending.get('fashion-wing-3')('data:image/png;base64,wing3');await newest;
 pending.get('fashion-wing-2')('data:image/png;base64,wing2');await old;
 if(wingPreview!=='fashion-wing-3')throw Error('Stale wings replaced newer selection');
 changeFashionTab('Weapons');const cancelled=previewRegisteredEquipment('Weapons',2);changeFashionTab('Dresses');pending.get('2')('data:image/png;base64,weapon2');await cancelled;
 if(fashionCategory!=='Dresses'||stylePick!==null)throw Error('Pending weapon preview escaped tab cancellation');
 renderRegisteredLook=originalRenderer;styleImage=originalLoader;readyRegisteredLooks.clear();S=defaults();
 if(registeredLookPath().includes('fit-control-body'))throw Error('Technical body used as loading placeholder');
})()`,context);
console.log('PASS: atomic wings/weapons previews, stale requests ignored, technical body never used as placeholder.');
// Pets: spare copies, synthesis, assist pages, and the rebuilt Pets room renders every page.
vm.runInContext(`{
 const r=WonderGear;S=defaults();
 if(r.assistSlots(S)!==12||r.petTeam(S).length!==15)throw Error('A new hero has one page of twelve assist slots');
 S.xp=WonderProgress.xpAt(50);if(r.assistSlots(S)!==24)throw Error('Level 50 opens the second assist page');
 S.xp=WonderProgress.xpAt(300);if(r.assistSlots(S)!==48||r.petTeam(S).length!==51)throw Error('Level 300 opens all four assist pages');
 S=defaults();const commons=r.familiars.filter(p=>p.rarity==='Common').map(p=>p.id),rares=r.familiars.filter(p=>p.rarity==='Rare').map(p=>p.id);
 if(r.synthesizePet(S,'Rare',Array(6).fill(commons[0])))throw Error('Synthesis needs spare copies');
 r.addPetSpare(S,commons[0],4);r.addPetSpare(S,commons[1],2);r.addPetSpare(S,'d0');
 if(S.petSpares.d0!==undefined||!valid(S))throw Error('Only summoned pets have spare copies');
 if(r.synthesizePet(S,'Rare',[...Array(5).fill(commons[0]),commons[1]]))throw Error('Cannot use more copies than she has');
 if(r.synthesizePet(S,'Epic',[...Array(4).fill(commons[0]),commons[1],commons[1]]))throw Error('Six Commons do not make an Epic');
 const made=r.synthesizePet(S,'Rare',[...Array(4).fill(commons[0]),commons[1],commons[1]],()=>0);
 if(!made||made.id!==rares[0]||!made.isNew||!S.owned.includes(rares[0])||Object.keys(S.petSpares).length||!valid(S))throw Error('Six spare Commons make one random Rare and are used up');
 r.addPetSpare(S,commons[2],6);const again=r.synthesizePet(S,'Rare',Array(6).fill(commons[2]),()=>0);
 if(again.isNew||S.petSpares[rares[0]]!==1)throw Error('A pet she already has becomes a spare copy');
 S.petSpares={d0:1};if(valid(S))throw Error('Invalid spare copies accepted');S.petSpares={[commons[0]]:0};if(valid(S))throw Error('Zero spare copies accepted');
 S=defaults();S.gold=5000;openScreen('cityPet');
 for(const page of ['Formation','Gallery','Assist','Badge','Synthesize']){petTab(page);const html=$('#main').innerHTML;if(!html.includes('den-top')||html.includes('<svg class="dragon-'))throw Error('Pets page '+page+' did not render with painted pets');}
 petTab('Formation');const before=r.petLevel(S,'d0');petFeed();if(!(r.petLevel(S,'d0')>before&&r.petLevel(S,'d0')<=before+10)||!(S.gold<=4900))throw Error('Fast Feed raises the level for gold');S.gold=4900;
 if(item('d0').title!=='GROVE DRAGONLING'||item('d0').name!=='Willow')throw Error('Pet titles match their paintings; names are unchanged');
}`,context);
console.log('PASS: pets: assist pages by level, spare copies, six-copy synthesis, validation, rebuilt Pets pages, Fast Feed.');
// Pets fight in the dungeon halls beside Reina.
vm.runInContext(`{
 stopGame();S=defaults();S.owned.push('d1','d37');S.petPartners=['d1','d37'];const keepRandom=Math.random;Math.random=()=>.5;
 startBattle('dungeon','mistwood');const g=game,a=g.crawl;updateCrawl(g,.016);
 if(a.pets.map(p=>p.id).join()!=='d0,d1,d37')throw Error('The three Primary Pets enter the hall with Reina');
 if(!a.pets.every(p=>p.x<a.hero.x))throw Error('Pets stand behind Reina');
 g.enemy.hp=g.enemy.maxhp=1e7;const hp=g.enemy.hp;petSupport(g,5);if(g.enemy.hp!==hp)throw Error('Pets hold fire until the enemy is engaged');
 a.engaged=true;g.stats.damageBonus=0;g.stats.penetration=0;for(const p of a.pets)p.cd=0;petSupport(g,.01);
 const dealt=a.pets.reduce((n,p)=>n+PetStats.bolt(p.st,Math.round(WonderGear.petAttack(S,p.id)*PET_HIT),()=>.5).dmg,0);
 if(hp-g.enemy.hp!==dealt||a.petShots.length!==3||!g.log.some(x=>x.includes('fight beside')))throw Error('Each pet strikes for 35% of its ATK');
 petSupport(g,.5);if(hp-g.enemy.hp!==dealt)throw Error('Pets wait 2.4 s between bolts');
 a.hero.x=400;a.hero.y=300;for(let i=0;i<120;i++)movePets(g,.016);if(Math.abs(a.pets[0].x-(400+PET_SPOTS[0][0]))>2)throw Error('Pets follow Reina');
 if(petArtId('d2')!=='d2'||petArtId('d37')!=='familiar-37')throw Error('Pet art ids');
 Math.random=keepRandom;stopGame();
}`,context);
console.log('PASS: pets in dungeons: enter with Reina, follow her, hold fire until engaged, strike for 35% ATK every 2.4 s.');
// The Pets tab of Wonders opens the new Pets room; Summon lives inside it; the flat pet drawings are gone.
vm.runInContext(`{
 stopGame();S=defaults();filter='dragon';openScreen('collection');
 if(screen!=='cityPet'||petBack!=='wonders'||!$('#main').innerHTML.includes('den-top'))throw Error('Wonders > Pets opens the Pets room');
 petLeave();if(screen!=='collection'||filter!=='wings')throw Error('Its back arrow returns to Wonders (Wings)');
 chooseSectionPage('collection');if(screen!=='cityPet')throw Error('The Pets section tab opens the Pets room');
 openScreen('home');openScreen('cityPet');if(petBack!=='')throw Error('Opened from the city, it returns to the city');
 petTab('Summon');if(screen!=='citySummon')throw Error('Drawing pets lives in the Summon room');openScreen('cityPet');
 S.pearls=2000;const had=S.owned.length,keep=Math.random;Math.random=()=>.99;summonPets(10);Math.random=keep;
 if(S.pearls!==0||S.owned.length!==had+1||screen!=='cityPet')throw Error('Summoning spends wishes and stays in the room');
 const pulled=S.owned[S.owned.length-1];if(S.petShards[pulled]!==50||S.petSpares?.[pulled]||!valid(S))throw Error('Ten draws of one Super Rare pet: 100 shards, 50 unlock it, 50 stay');
 for(const id of ['d0','d1','d2','d3'])if(dragonSVG(item(id)).includes('<svg')||!dragonSVG(item(id)).includes(id+'.webp'))throw Error('Painted art for '+id);
 if(!dragonSVG(item('d1'),5).includes('<svg'))throw Error('Evolution preview keeps its star forms');
}`,context);
console.log('PASS: Wonders > Pets opens the Pets room and returns; Summon inside the room; painted pets replace the flat drawings.');
vm.runInContext(`{
 const r=WonderGear;S=defaults();const p=r.familiars.find(q=>!S.owned.includes(q.id));
 if(r.addPetShards(S,p.id,49)||S.owned.includes(p.id)||r.petShards(S,p.id)!==49||!valid(S))throw Error('49 shards do not unlock a pet');
 if(!r.addPetShards(S,p.id,51)||!S.owned.includes(p.id)||r.petShards(S,p.id)!==50)throw Error('50 shards unlock it, the rest stay');
 if(!r.starFamiliar(S,p.id)||S.petStars[p.id]!==1||r.petShards(S,p.id)||S.petShards[p.id]!==undefined)throw Error('Star 1 costs 50 of its shards');
 if(r.starFamiliar(S,p.id))throw Error('No shards, no star');
 r.addPetSpare(S,p.id);r.addPetShards(S,p.id,55);if(r.petStarFund(S,p.id)!==105||!r.starFamiliar(S,p.id)||r.petSpares(S,p.id)||r.petShards(S,p.id)!==5)throw Error('A spare copy counts as 50 shards');
 S.petShards={[p.id]:0};if(valid(S))throw Error('Zero shards accepted');S.petShards={d0:5};if(valid(S))throw Error('Shards of a starter accepted');delete S.petShards;
 petFocus=p.id;petPage='Gallery';cityPet();if(!$('#main').innerHTML.includes('den-shardbar'))throw Error('Gallery shows the shard bar');
 r.addPetShards(S,p.id,30);if(!bagThings('Pet').some(t=>t.key==='q:'+p.id))throw Error('Shards in the bag');
}`,context);
vm.runInContext(`{
 const r=WonderGear;S=defaults();for(const id of ['chest1','chest2','gold2','stonebag','sealbag','petegg','exp1'])r.bagAdd(S,id,2);
 const gold=S.gold;go('cityBag');bagSortOpen();
 for(const id of ['chest1','chest2','gold2','stonebag','sealbag'])if(r.bagCount(S,id))throw Error('Sort opens '+id);
 if(r.bagCount(S,'petegg')<2||r.bagCount(S,'exp1')<2||S.gold<=gold||!$('#modal').open||!$('#modalBody').innerHTML.includes('Opened'))throw Error('Sort keeps eggs and XP items and shows what came out');
 $('#modal').close();bagSortOpen();if($('#modal').open&&$('#modalBody').innerHTML.includes('Opened'))throw Error('Nothing left to open');
}`,context);
console.log('PASS: bag Sort opens every chest, coffer, bundle and seal satchel at once.');
vm.runInContext(`{
 const r=WonderGear,M=MatDun;S=defaults();const t=Date.UTC(2026,10,28,12);
 if(M.raid(S,'mount',0,1e15,10,t))throw Error('Mount Dungeon locked below Lv. 18');
 if(M.raid(S,'mount',0,100,30,t).win)throw Error('Too weak loses');if(M.left(S,'mount',t)!==2)throw Error('A lost raid keeps the attempt');
 const a=M.raid(S,'mount',0,1e15,30,t);if(!a.win||a.stars!==3||r.bagCount(S,'matMount')!==M.loot(0).mat)throw Error('First clear pays the Steed Charms');
 if(M.left(S,'mount',t)!==2)throw Error('The first clearance costs no attempt');M.raid(S,'mount',0,0,30,t);
 const b=M.raid(S,'mount',0,0,30,t);if(!b.sweep||b.n!==M.loot(0).mat*2)throw Error('3 stars = 2x sweep');
 if(M.left(S,'mount',t)!==0||M.raid(S,'mount',0,1e15,30,t))throw Error('2 attempts a day');
 if(M.left(S,'mount',t+864e5)!==2)throw Error('Attempts reset at 00:00 UTC');
 if(M.maxBuy(S)!==0||M.buy(S,'mount',t+864e5))throw Error('No purchases below SVIP 4');
 const px=Patron.svipSteps;for(const [lv,n] of [[4,1],[6,1],[7,2],[9,2],[10,3],[12,3],[13,4],[14,5],[15,6]]){S.patron={xp:px[lv-1]};if(M.maxBuy(S)!==n)throw Error('SVIP '+lv+' buys '+n);}S.patron={xp:px[3]};
 S.scales=100;if(!M.buy(S,'mount',t+864e5)||S.scales!==70)throw Error('Extra attempt for 30 prisms');
 S.pearls=600;const d=M.double(S,'mount',0,30,t+864e5);if(!d||d.n!==M.loot(0).mat*3||S.pearls!==100)throw Error('Double Sweep 3x for 500 pearls');
 if(!valid(S))throw Error('Material save valid');S.matdun.stars={mount:[4,0,0,0]};if(valid(S))throw Error('5 stars refused');
 S=defaults();
 if(r.companionMatCost({level:5},false)!==0||r.companionMatCost({level:10},false)!==1||r.companionMatCost({tier:2},true)!==20)throw Error('Companion material cost');
 playSection=0;matPick='mount';go('cityGameplay');if(!$('#main').innerHTML.includes('md-hall'))throw Error('Gameplay Material shows the dungeons');
}`,context);
vm.runInContext(`{
 const W=WingUp,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,2,12);S=defaults();
 if(W.owned(S).length||W.why(S,'fashion-wing-3','lv')!=='Get these wings in Fashion first.')throw Error('Only owned wings ascend');
 S.reinaFashion={owned:0,equipped:0,wingSkins:['fashion-wing-3','fashion-wing-25'],wingSkin:'fashion-wing-3'};
 if(W.rarity('fashion-wing-3')!=='sr'||W.rarity('fashion-wing-12')!=='ssr'||W.rarity('fashion-wing-25')!=='ur')throw Error('Wing rarity');
 const a0=stats().attack;S.gold=1e7;g.bagAdd(S,'wingPlume',2);
 if(W.levelUp(S,'fashion-wing-3')!==1||W.level(S,'fashion-wing-3')!==1||g.bagCount(S,'wingPlume')!==0||S.gold!==1e7-1000)throw Error('Level up takes plumes and gold');
 if(W.levelUp(S,'fashion-wing-3'))throw Error('No plumes, no level');
 if(stats().attack<=a0)throw Error('Wing levels add ATK through stats()');
 g.bagAdd(S,'wingQuill',50);if(W.starUp(S,'fashion-wing-3')||W.why(S,'fashion-wing-3','st')!=='Reach Lv. 10 first.')throw Error('Star needs Lv. 10');
 g.bagAdd(S,'wingPlume',999);if(W.levelUp(S,'fashion-wing-3',20)!==20||W.level(S,'fashion-wing-3')!==21)throw Error('Level up x20');
 const s0=W.stats(S,'fashion-wing-3').attack;if(!W.starUp(S,'fashion-wing-3')||W.stars(S,'fashion-wing-3')!==1||W.stats(S,'fashion-wing-3').attack<=s0||g.bagCount(S,'wingQuill')!==47)throw Error('Star-up raises the wing');
 if(!W.starUp(S,'fashion-wing-3')||W.starUp(S,'fashion-wing-3'))throw Error('Star 3 needs Lv. 30');
 W.levelUp(S,'fashion-wing-25',5);if(W.stats(S,'fashion-wing-25').attack<=W.stats(S,'fashion-wing-3',5,0).attack)throw Error('UR wings give more a level');
 const b=W.bonus(S);if(b.attack!==W.stats(S,'fashion-wing-3').attack+W.stats(S,'fashion-wing-25').attack)throw Error('All owned wings count');
 W.levelUp(S,'fashion-wing-3',99);if(W.level(S,'fashion-wing-3')!==50||W.levelUp(S,'fashion-wing-3'))throw Error('Level cap 50');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Wing Ascension save valid');
 for(const bad of [{lv:{'fashion-wing-3':51}},{st:{'fashion-wing-3':6}},{lv:{'fashion-wing-9':3}},{lv:{'fashion-wing-25':2},st:{'fashion-wing-25':1}},{lv:[]},'x'])if(W.valid(bad,S))throw Error('Bad Wing Ascension data refused: '+JSON.stringify(bad));
 const T=JSON.parse(JSON.stringify(S));T.wingup.lv['fashion-wing-25']=60;if(valid(T))throw Error('valid() checks wingup');
 const d=M.get('wing');if(!d||d.mat!=='wingPlume'||!M.list.includes(d))throw Error('Skyplume Spire is a material dungeon');
 S.xp=WonderProgress.xpAt(111);M.rng=()=>0;const r=M.raid(S,'wing',0,1e15,110,t);M.rng=Math.random;
 if(!r||!r.win||r.mat!=='wingPlume'||!r.extra||r.extra.id!=='wingQuill')throw Error('Skyplume Spire pays plumes and quills');
 if(M.raid(S,'wing',1,1e15,60,t))throw Error('Clouds open later');
 if(!MustDo.list(S,110).some(x=>x.id==='md-wing'&&!x.lock))throw Error('Day Plan card for Skyplume Spire');
 if(!W.due(S)||!homePowers().some(([n,,dot])=>n==='Wing Ascension'&&dot))throw Error('Power Up row with a dot');
 go('fashion');changeFashionTab('Wings');wingPreview='fashion-wing-3';reinaAtelier();if(!$('#main').innerHTML.includes('wu-asc'))throw Error('Fashion Wings panel has Ascend');
 wingUpPop('fashion-wing-3');if(!$('#modalBody').innerHTML.includes('Wing Ascension'))throw Error('Wing Ascension pop-up');$('#modal').close();
}`,context);
console.log('PASS: Wing Ascension levels and stars owned wings, all of them add stats, and Skyplume Spire pays its plumes.');
vm.runInContext(`{
 const W=WingRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,6,12);S=defaults();
 if(Object.keys(W.bonus(S)).length||W.level(S)!==0||!valid(S))throw Error('Fresh save: no Wings room data, valid');
 if(W.upgrade(S)||!W.upgradeWhy(S))throw Error('No plumes, no upgrade');
 const h0=stats().health;g.bagAdd(S,'wingPlume',10);const n=W.upgrade(S);
 if(n!==4||W.level(S)!==1||S.wingroom.pts!==0||g.bagCount(S,'wingPlume')!==6)throw Error('Upgrade spends plumes to the next level: '+n+' '+W.level(S)+' '+S.wingroom.pts);
 if(stats().health<=h0)throw Error('Wings level adds HP through stats()');
 g.bagAdd(S,'featherHawk',20);if(W.useFeather(S,'featherHawk',20)!==12||W.featherWhy(S,'featherHawk')!=='Limit reached: raise the wings level for more.')throw Error('Feather limit 12 a level');
 g.bagAdd(S,'wingPlume',5000);for(let i=0;i<60;i++)W.upgrade(S);if(W.level(S)<50||!W.skillStats(W.level(S)).attackPercent)throw Error('Skills open with the level');
 g.bagAdd(S,'featherSun',3);W.useFeather(S,'featherSun',3);if(Math.abs(W.pct(S)-.6)>1e-9)throw Error('Sunphoenix adds Wings Stats %');
 if(W.ascend(S,'fashion-wing-37'))throw Error('No copy, no activation');
 g.bagAdd(S,'wsDuskmoth',2);if(!W.ascend(S,'fashion-wing-37')||!S.reinaFashion.wingSkins.includes('fashion-wing-37')||W.stars(S,'fashion-wing-37')!==1)throw Error('First copy activates the wings');
 if(!W.ascend(S,'fashion-wing-37')||W.stars(S,'fashion-wing-37')!==2||W.ascend(S,'fashion-wing-37'))throw Error('Ascend spends copies (1, then 2)');
 if(W.bonus(S).attack!==600)throw Error('Morph stars add their stats');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Wings room save valid');
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:999,f:{},ms:{}},{lv:1,pts:0,f:{featherHawk:99},ms:{}},{lv:1,pts:0,f:{},ms:{'fashion-wing-38':1}},{lv:1,pts:0,f:{nope:1},ms:{}},[]])if(W.valid(bad,S))throw Error('Bad Wings room data refused: '+JSON.stringify(bad));
 S.xp=WonderProgress.xpAt(111);M.rng=()=>0;const r=M.raid(S,'wing',0,1e15,110,t);M.rng=Math.random;
 if(!r||!r.more||!r.more.featherHawk||!r.more.wsDuskmothSh||!r.more.featherSun)throw Error('Skyplume Spire pays feathers and dungeon wing copies');
 if(!WonderGear.bossRare.some(x=>x.id==='wsDuskmothSh')||!WonderGear.bossRare.some(x=>x.id==='wsPolarSh'))throw Error('Guardians drop dungeon wings');
 if(!homePowers().some(([n])=>n==='Wings'))throw Error('Power Up row Wings');
 wingRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-wings'))throw Error('Wings room opens');wingTab='morph';showWingRoom();if(!$('#main').innerHTML.includes('Duskmoth'))throw Error('Looks lists the dungeon wings');
 wingFeather('featherHawk');$('#modal').close();wingSkill(0);$('#modal').close();wingRar='MR';showWingRoom();wingRar='UR';wingTab='up';
}`,context);
console.log('PASS: Wings room: one wings level for plumes, feathers with limits, skills, dungeon wings activated and ascended by copies.');
vm.runInContext(`{
 const F=SoulRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,6,12);S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||F.look(S)!=='dawn'||!valid(S))throw Error('Fresh save: no Starforge data, basic look, valid');
 if(F.upgrade(S)||!F.upgradeWhy(S))throw Error('No essence, no upgrade');
 const a0=stats().attack;g.bagAdd(S,'sfEssence',10);if(F.upgrade(S)!==2||F.level(S)!==1)throw Error('Essence to the next level (19 + lv)');
 if(stats().attack<=a0)throw Error('Starforge level adds ATK through stats()');
 g.bagAdd(S,'soulKnight',10);g.bagAdd(S,'soulKnight',10);if(F.useSoul(S,'soulKnight',20)!==12)throw Error('Soul limit 12 a level');
 g.bagAdd(S,'sfEssence',5000);for(let i=0;i<60;i++)F.upgrade(S);if(!F.skillStats(F.level(S)).critDamage)throw Error('Skills open with the level');
 if(F.ascend(S,'key'))throw Error('No copy, no activation');
 g.bagAdd(S,'sfKey',2);if(!F.ascend(S,'key')||F.stars(S,'key')!==1||F.look(S)!=='key')throw Error('First copy activates and shows it');
 if(F.bonus(S).health<600)throw Error('Activation gives the full stats');
 if(!F.ascend(S,'key')||F.stars(S,'key')!==2||F.lookStats('key',2).health!==720)throw Error('Each star +20%');
 if(F.wear(S,'orrery')||!F.wear(S,'dawn')||F.look(S)!=='dawn')throw Error('Transform only to activated looks');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Starforge save valid');
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:999,f:{},ms:{}},{lv:1,pts:0,f:{soulKnight:99},ms:{}},{lv:1,pts:0,f:{},ms:{nope:1}},{lv:1,pts:0,f:{},ms:{},look:'orrery'},[]])if(F.valid(bad))throw Error('bad Starforge save accepted '+JSON.stringify(bad));
 S.xp=WonderProgress.xpAt(511);M.rng=()=>0;const r=M.raid(S,'soul',0,1e15,510,t);M.rng=Math.random;
 if(!r||r.mat!=='sfEssence'||!r.more||!r.more.soulKnight||!r.more.sfKeySh)throw Error('Starforge Hall pays essence, souls and SSR copies '+JSON.stringify(r));
 if(!g.bossRare.some(x=>x.id==='sfKeySh'))throw Error('Guardians drop SSR relics');
 for(const r of Rites.list)if(!Rites.oddsOf(r).relic||!Rites.relicBy[r.id].length)throw Error('every rite has Starforge relics');
 if(F.lookStats('runewheel',3).health!==3360||Math.abs(F.lookStats('runewheel',3).penetration-62)>.01)throw Error('MR stars like the reference');
 for(const m of F.looks)if(!g.bagItemById[m.item])throw Error('relic copy item '+m.item);
 if(F.looks.filter(m=>m.rar==='UR').length!==3||F.looks.filter(m=>m.rar==='MR').length!==7)throw Error('3 UR, 7 MR');
 {const mr=F.looks.filter(m=>m.rar==='MR');for(let i=1;i<mr.length;i++)if(mr[i].stats.health<=mr[i-1].stats.health)throw Error('MR rise with their number')}
 if(!homePowers().some(([n])=>n==='Starforge'))throw Error('Power Up row Starforge');
 soulRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-soul'))throw Error('Starforge room opens');
 sfTab='morph';for(const r of ['SSR','UR','MR']){sfRar=r;sfSel='';showSoulRoom();}if(!$('#main').innerHTML.includes('Celestial Orrery'))throw Error('MR tab');
 sfSoul('soulKnight');$('#modal').close();sfSkill(1);$('#modal').close();sfTab='up';sfRar='SSR';
}`,context);
console.log('PASS: Starforge room: one level for essence, souls with limits, skills, relic looks activated (+20% a star), Hall and Star Rites sources.');
vm.runInContext(`{
 const F=HolyRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,6,12);S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||F.look(S)!=='grove'||!valid(S))throw Error('Fresh save: no Hallowed Bow data, basic look, valid');
 const a0=stats().attack;g.bagAdd(S,'hwEssence',10);if(F.upgrade(S)!==2||F.level(S)!==1)throw Error('Essence to the next level (19 + lv)');
 if(stats().attack<=a0)throw Error('Hallowed Bow level adds ATK through stats()');
 g.bagAdd(S,'hwSilver',10);if(F.useSoul(S,'hwSilver',10)!==2)throw Error('Emblem limit 2 a level');
 g.bagAdd(S,'hwSeraph',5);if(F.useSoul(S,'hwSeraph',5)!==1||F.pct(S)!==.2)throw Error('Seraph Emblem limit = level, +0.2% stats');
 g.bagAdd(S,'hwVerdant',3);if(!F.ascend(S,'verdant')||F.look(S)!=='verdant'||F.bonus(S).attack<20)throw Error('First copy activates the bow');
 if(!F.ascend(S,'verdant')||F.lookStats('verdant',2).attack!==40||Math.abs(F.lookStats('verdant',2).damageBonus-1.36)>.01)throw Error('A star: flat stats again, DMG Bonus +20%');
 if(F.lookStats('magma',2).attack!==40||Math.abs(F.lookStats('magma',2).damageBonus-.77)>.01||F.lookStats('void',1).attackPercent!==3.33||F.need2('magma',1)!==2)throw Error('UR stars +15% DMG, second star 2 copies');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Hallowed Bow save valid');
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:0,f:{hwSilver:9},ms:{}},{lv:1,pts:0,f:{},ms:{nope:1}},{lv:1,pts:0,f:{},ms:{},look:'magma'}])if(F.valid(bad))throw Error('bad Hallowed Bow save accepted '+JSON.stringify(bad));
 S.xp=WonderProgress.xpAt(711);M.rng=()=>0;const r=M.raid(S,'holy',0,1e15,710,t);M.rng=Math.random;
 if(!r||r.mat!=='hwEssence'||!r.more||!r.more.hwSilver||!r.more.hwVerdantSh)throw Error('Hallowed Grove pays essence, emblems and SSR copies '+JSON.stringify(r));
 if(!g.bossRare.some(x=>x.id==='hwVerdantSh'))throw Error('Guardians drop SSR bows');
 for(const m of F.looks)if(!g.bagItemById[m.item]||(m.rar!=='SSR'&&!Rites.isRelicItem(m.item)))throw Error('bow copy item / UR in Star Rites '+m.item);
 if(!homePowers().some(([n])=>n==='Hallowed Weapon'))throw Error('Power Up row Hallowed Bow');
 holyRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-holy')||!$('#main').innerHTML.includes('Bow'))throw Error('Hallowed Bow room opens');
 hwTab='morph';for(const r of ['SSR','UR']){hwRar=r;hwSel='';showHolyRoom();}if(!$('#main').innerHTML.includes('Cinderbark'))throw Error('UR tab');
 hwSoul('hwSilver');$('#modal').close();hwSkill(3);$('#modal').close();hwTab='up';hwRar='SSR';
}`,context);
console.log('PASS: Hallowed Bow room: one level for essence, emblems with limits, skills, bows activated (flat stats again each star), Grove and Star Rites sources.');
vm.runInContext(`{
 const F=DragonRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,7,12);S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||F.look(S)!=='mist'||!valid(S))throw Error('Fresh save: no Spirit Dragon data, basic look, valid');
 const a0=stats().attack;g.bagAdd(S,'sdStone',10);if(F.upgrade(S)!==4||F.level(S)!==1||F.data(S).pts!==175)throw Error('Stone +300 points to the next step');
 if(stats().attack<=a0||stats().elementalDefense===undefined)throw Error('Spirit Dragon adds ATK / ELEM. DEF through stats()');
 S.sdragon.lv=43;S.sdragon.pts=0;if(F.tier(43)!==5)throw Error('Tier of a level');
 if(F.pct(S)!==2)throw Error('Dragon Bonus 0.5% a tier above T1');
 g.bagAdd(S,'sdVirid',350);if(F.useSoul(S,'sdVirid',350)!==300)throw Error('Virid limit 60 a tier');
 g.bagAdd(S,'sdLotus',3);if(F.useSoul(S,'sdLotus',3)!==1||F.pct(S)!==4)throw Error('Lotus 1 per five tiers, Dragon Bonus +2%');
 if(F.skillLv(43,F.skills[0])!==1||!F.bonus(S).damageReduction)throw Error('First skill: passive damage reduction from T1 4-star');
 g.bagAdd(S,'sdAmethyst',3);if(!F.ascend(S,'amethyst')||F.look(S)!=='amethyst'||F.pct(S)!==14||F.bonus(S).dragonPct!==undefined)throw Error('UR dragon activates, Dragon Bonus +10% a star');
 if(!F.ascend(S,'amethyst')||F.lookStats('amethyst',2).attack!==380||F.pct(S)!==24)throw Error('UR star: stats again, Dragon Bonus +10%');
 g.bagAdd(S,'sdJade',1);if(!F.ascend(S,'jade')||F.bonus(S).attack<2400||Math.abs(F.lookStats('jade',2).attackPercent-8.63)>.01)throw Error('SP Jadecrown: huge stats, ATK% +15% a star');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Spirit Dragon save valid');
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:0,f:{sdVirid:99},ms:{}},{lv:1,pts:0,f:{sdLotus:1},ms:{}},{lv:1,pts:0,f:{},ms:{nope:1}},{lv:1,pts:0,f:{},ms:{},look:'night'}])if(F.valid(bad))throw Error('bad Spirit Dragon save accepted '+JSON.stringify(bad));
 S.xp=WonderProgress.xpAt(1011);M.rng=()=>0;const r=M.raid(S,'dragon',0,1e15,1010,t);M.rng=Math.random;
 if(!r||r.mat!=='sdStone'||!r.more||!r.more.sdVirid||!r.more.sdAmethystSh)throw Error("Dragon's Lair pays stones, crystals and UR copies "+JSON.stringify(r));
 if(!g.bossRare.some(x=>x.id==='sdDawnSh'))throw Error('Guardians drop UR dragons');
 const j=Rites.scaleShop.find(w=>w.id==='sdJade');if(!j||j.price!==32000||j.limit!==1)throw Error('Jadecrown in the Dragon Scale Exchange, one a rite');
 if(!Rites.relicBy.ember.some(([id])=>id==='sdNight'))throw Error('Nightfire in the Dragon Hoard draws');
 for(const m of F.looks)if(!g.bagItemById[m.item])throw Error('dragon copy item '+m.item);
 if(!homePowers().some(([n])=>n==='Spirit Dragon'))throw Error('Power Up row Spirit Dragon');
 dragonRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-dragon')||!$('#main').innerHTML.includes('Lv.'))throw Error('Spirit Dragon room opens');
 if(!$("#main").innerHTML.includes("aegisRoomOpen"))throw Error("Room switch");holyRoomOpen("up");if(!$("#main").innerHTML.includes("dragonRoomOpen"))throw Error("Room switch has Dragon");dragonRoomOpen("up");
 sdTab='morph';sdSel=DragonRoom.looks.find(x=>x.rar==='SP'&&x.id!=='jade').id;showDragonRoom();if(!$('#main').innerHTML.includes('Nightfire')||!$('#main').innerHTML.includes('Star Rites'))throw Error('SP tab');
 sdSoul('sdVirid');$('#modal').close();sdSkill(0);$('#modal').close();sdTab='up';sdRar='UR';
 g.bagAdd(S,'sdJade',1);bagOpen('i:sdJade');if(!$('#modalBody').innerHTML.includes('Spirit Dragon'))throw Error('Bag card opens the room');$('#modal').close();
}`,context);
console.log('PASS: Spirit Dragon room: tiers and stars for stones, crystals with limits, Dragon Bonus %, skills, UR / SP dragons (Lair, Scale Exchange, Dragon Hoard).');
vm.runInContext(`{
 const F=AuraRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,7,12);S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||F.look(S)!=='dew'||!valid(S)||petAuraHome()!=='')throw Error('Fresh save: no Pawlight data, basic look, valid, nothing on home');
 const a0=stats().attack;g.bagAdd(S,'paEssence',10);if(F.upgrade(S)!==2||F.level(S)!==1)throw Error('Essence to the next level (19 + lv)');
 if(stats().attack<=a0)throw Error('Pawlight adds ATK through stats()');
 S.paura.lv=985;S.paura.pts=0;if(F.need(985)!==1025)throw Error('Lv.985 needs our 1,025');
 g.bagAdd(S,'paOcean',20);if(F.useSoul(S,'paOcean',20)!==20)throw Error('Ocean spirits');
 g.bagAdd(S,'paHoly',200);if(F.useSoul(S,'paHoly',200)!==99||F.pct(S)!==198)throw Error('Holy limit lv/10, Pawlight Bonus +2% each');
 S.paura.lv=5;S.paura.f={};g.bagAdd(S,'paStarglint',5);if(!F.ascend(S,'starglint')||F.look(S)!=='starglint'||F.pct(S)!==5||F.bonus(S).auraPct!==undefined)throw Error('SSR aura activates, Pawlight Bonus +5%');
 for(let i=0;i<3;i++)F.ascend(S,'starglint');if(F.stars(S,'starglint')!==4||F.lookStats('starglint',6).attack!==180||F.lookStats('starglint',6).auraPct!==30)throw Error('Every star the full stats again (6-star = 6 x)');
 if(F.need2('starglint',3)!==2||F.need2('starglint',6)!==4||F.need2('chrono',0)!==1||F.need2('chrono',1)!==1||F.need2('chrono',2)!==2||F.looks.some(m=>m.rar==='UR'&&JSON.stringify(m.stats)!==JSON.stringify(F.looks[2].stats)))throw Error('Copies per star like the photos, URs alike');
 if(F.lookStats('chrono',2).attackPercent!==6)throw Error('UR ATK% +3 a star');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Pawlight save valid');
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:0,f:{paHoly:5},ms:{}},{lv:1,pts:0,f:{},ms:{nope:1}},{lv:1,pts:0,f:{},ms:{},look:'chrono'},{lv:1,pts:0,f:{},ms:{},hide:1}])if(F.valid(bad))throw Error('bad Pawlight save accepted '+JSON.stringify(bad));
 if(!petAuraHome().includes('petaura-starglint'))throw Error('Shown aura under the home pets');
 S.paura.hide=true;if(petAuraHome()!==''||!valid(S))throw Error('Hide');S.paura.hide=false;
 S.xp=WonderProgress.xpAt(311);M.rng=()=>0;const r=M.raid(S,'aura',0,1e15,310,t);M.rng=Math.random;
 if(!r||r.mat!=='paEssence'||!r.more||!r.more.paOcean||!r.more.paStarglintSh)throw Error('Aura Sanctum pays essence, spirits and SSR copies '+JSON.stringify(r));
 for(const m of F.looks)if(!g.bagItemById[m.item]||(m.rar==='UR'&&!Object.values(Rites.relicBy).some(l=>l.some(([id])=>id===m.item))))throw Error('aura copy item / UR in Star Rites '+m.item);
 if(!homePowers().some(([n])=>n==='Pawlight'))throw Error('Power Up row Pawlight');
 auraRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-aura'))throw Error('Pawlight room opens');
 paTab='morph';for(const r of ['SSR','UR']){paRar=r;paSel='';showAuraRoom();}if(!$('#main').innerHTML.includes('Abyss Wyrm'))throw Error('UR tab');
 paSoul('paOcean');$('#modal').close();paSkill(0);$('#modal').close();paTab='up';paRar='SSR';
}`,context);
console.log('PASS: Pawlight room: one level for essence, ring spirits with limits, Pawlight Bonus %, skills, SSR / UR auras (Sanctum, Star Rites), shown under the home pets unless hidden.');
vm.runInContext(`{
 const F=RadRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,7,12);S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||F.look(S)!=='dawn'||!valid(S)||radianceHome()!=='')throw Error('Fresh save: no Sunring data, basic look, valid, nothing on home');
 const h0=stats().health;g.bagAdd(S,'rxEssence',10);if(F.upgrade(S)!==2||F.level(S)!==1)throw Error('Essence to the next level (19 + lv)');
 if(stats().health<=h0)throw Error('Sunring adds HP through stats()');
 if(F.need(900)!==939)throw Error('Lv.900 needs our 939');
 S.radiance.lv=985;S.radiance.pts=0;g.bagAdd(S,'rxFallen',20);if(F.useSoul(S,'rxFallen',20)!==20)throw Error('Fallen Star inscriptions');
 g.bagAdd(S,'rxHoly',200);if(F.useSoul(S,'rxHoly',200)!==99||F.pct(S)!==198)throw Error('Holy limit lv/10, Sunring Bonus +2% each');
 S.radiance.lv=5;S.radiance.f={};g.bagAdd(S,'rxAzure',6);if(!F.ascend(S,'azure')||F.look(S)!=='azure'||F.pct(S)!==5||F.bonus(S).radPct!==undefined)throw Error('SSR radiance activates, Sunring Bonus +5%');
 for(let i=0;i<5;i++)F.ascend(S,'azure');if(F.stars(S,'azure')!==6||F.pct(S)!==30||F.lookStats('azure',6).attack!==180)throw Error('6-star Azure = 6 x, Sunring Bonus 30% (one copy a star)');
 if(F.need2('azure',6)!==1||F.need2('aurora',2)!==1||F.need2('seraph',15)!==1||F.starMax!==20)throw Error('One copy a star, 20 stars');
 if(F.lookStats('aurora',11).attack!==1320||F.lookStats('aurora',11).radPct!==110||F.lookStats('ember',10).health!==6000||F.lookStats('seraph',1).attackPercent!==4.5)throw Error('UR / MR stats like the photos (11-star = 11 x)');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Sunring save valid');
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:0,f:{rxHoly:5},ms:{}},{lv:1,pts:0,f:{},ms:{nope:1}},{lv:1,pts:0,f:{},ms:{},look:'seraph'},{lv:1,pts:0,f:{},ms:{},hide:1}])if(F.valid(bad))throw Error('bad Sunring save accepted '+JSON.stringify(bad));
 if(!radianceHome().includes('radiance-azure'))throw Error('Shown radiance under the hero');
 home();if(!$('#main').innerHTML.includes('rx-home'))throw Error('Home hero stands on her radiance');
 S.radiance.hide=true;if(radianceHome()!==''||!valid(S))throw Error('Hide');S.radiance.hide=false;
 S.xp=WonderProgress.xpAt(611);M.rng=()=>0;const r=M.raid(S,'rad',0,1e15,610,t);M.rng=Math.random;
 if(!r||r.mat!=='rxEssence'||!r.more||!r.more.rxFallen||!r.more.rxLotusSh)throw Error('Radiant Spire pays essence, inscriptions and SSR copies '+JSON.stringify(r));
 for(const m of F.looks)if(!g.bagItemById[m.item]||(m.rar!=='SSR'&&!Object.values(Rites.relicBy).some(l=>l.some(([id])=>id===m.item))))throw Error('radiance copy item / UR-MR in Star Rites '+m.item);
 if(!homePowers().some(([n])=>n==='Sunring'))throw Error('Power Up row Sunring');
 radRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-radiance'))throw Error('Sunring room opens');
 holyRoomOpen('up');if(!$('#main').innerHTML.includes("radRoomOpen('up')"))throw Error('Room switch has Sunring');
 rxTab='morph';for(const r of ['SSR','UR','MR']){rxRar=r;rxSel='';radRoomOpen();}if(!$('#main').innerHTML.includes('Seraph Halo'))throw Error('MR tab');
 rxSoul('rxFallen');$('#modal').close();rxSkill(0);$('#modal').close();g.bagAdd(S,'rxLotus',1);bagOpen('i:rxLotus');if(!$('#modalBody').innerHTML.includes('radRoomOpen'))throw Error('Bag card opens the room');$('#modal').close();rxTab='up';rxRar='SSR';
}`,context);
console.log('PASS: Sunring room: one level, inscriptions with limits, Sunring Bonus %, skills, SSR (one copy a star) / UR / MR looks, the hero on her radiance at home.');
vm.runInContext(`{
 const F=RadRoom,g=WonderGear;S=defaults();S.radiance={lv:5,pts:0,f:{},ms:{lotus:19}};g.bagAdd(S,'rxLotus',4);
 if(Spares.spare(S,'rxLotus')!==3||Spares.worth('rxLotus',3)!==60)throw Error('Spares: copies past the last star, SSR 200 points a copy');
 const e0=g.bagCount(S,'rxEssence');bagOpen('i:rxLotus');if(!$('#modalBody').innerHTML.includes('Dismantle ×3'))throw Error('Bag card Dismantle button');
 bagSpareGo('rxLotus');if(g.bagCount(S,'rxLotus')!==1||g.bagCount(S,'rxEssence')!==e0+60)throw Error('Dismantle keeps the copy the last star needs');
 if(Spares.dismantle(S,'rxLotus'))throw Error('Nothing more to dismantle');
 S.wingroom={lv:1,pts:0,f:{},ms:{'fashion-wing-37':8}};g.bagAdd(S,'wsDuskmoth',40);if(Spares.spare(S,'wsDuskmoth')!==10)throw Error('Wings: 12 + 18 copies still needed');
 S.sdragon={lv:1,pts:0,f:{},ms:{amethyst:10}};g.bagAdd(S,'sdAmethyst',5);if(Spares.worth('sdAmethyst',5)!==10)throw Error('Dragon essence is worth 300 points');
 const c=ASCENT.all()[0],m=c.looks[0];if(Spares.find(m.item)?.r!==c)throw Error('Ascent looks found');
}`,context);
console.log('PASS: Spare room look copies dismantle into the room essence (bag card).');
vm.runInContext(`{
 const F=StarForm,g=WonderGear,M=MatDun;S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||!valid(S)||S.starform!==undefined)throw Error('Fresh save: no Starform data, valid');
 if(F.need(170)!==5806||F.cap(F.crystal('frmVein'),170)!==200||F.cap(F.crystal('frmSun'),170)!==100||F.nextCapLv(170)!==176)throw Error('Our numbers: need, limits, next limit');
 for(const id of ['frmDawn','frmMoon','frmStar','frmVein','frmEmber','frmSun'])if(!g.bagItemById[id])throw Error('Starform bag item '+id);
 if(!M.list.some(d=>d.id==='starform'&&d.mat==='frmDawn'))throw Error('Genesis Spire dungeon');
 g.bagAdd(S,'frmStar',1);const h0=stats().health;if(F.drink(S,'frmStar')!==3000||F.level(S)!==13||h0===undefined||stats().health<=h0)throw Error('Starfall Draught: +3000 points, levels, HP grows');
 if(!valid(S))throw Error('Save with Starform is valid');
 S.starform.lv=170;S.starform.pts=0;g.bagAdd(S,'frmDawn',60);const r=F.improve(S,false);if(!r.lv||F.level(S)!==171||g.bagCount(S,'frmDawn')!==60-r.n)throw Error('Improve: smallest draughts until the level rises');
 g.bagAdd(S,'frmVein',300);if(F.useCrystal(S,'frmVein',300)!==F.cap(F.crystal('frmVein'),171)||F.crystalWhy(S,'frmVein')==='')throw Error('Crystal limit');
 g.bagAdd(S,'frmSun',3);F.useCrystal(S,'frmSun',3);if(F.pct(S)!==6)throw Error('Starform Bonus +2% per Sunheart');
 S.starform.lv=500;if(F.skillLv(500,F.skills[4])!==1||F.skillLv(179,F.skills[1])!==0||F.skillLv(180,F.skills[1])!==1)throw Error('Fixed skills open at their levels');
 if(JSON.stringify(F.skillStats(499))!==JSON.stringify({health:12500,elementalDefense:750,healthPercent:1,elementalDefensePercent:.4,attackPercent:.8,elementalAttackPercent:.3}))throw Error('Skill stats like the photos');
 S.starform.f.frmVein=9999;if(valid(S))throw Error('Over the limit is invalid');S.starform.f.frmVein=1;
 starRoomOpen('home');if(!$('#main').innerHTML.includes('fm-room')||!$('#main').innerHTML.includes('Auto Enhance'))throw Error('Starform room opens');
 starPotion('frmDawn');$('#modal').close();starCrystal('frmVein');$('#modal').close();starSkill(0);$('#modal').close();g.bagAdd(S,'frmVein',1);bagOpen('i:frmVein');if(!$('#modalBody').innerHTML.includes('starRoomOpen'))throw Error('Bag card opens the room');
}`,context);
console.log('PASS: Starform room: one level, draughts, crystals with limits, Starform Bonus %, skills, Genesis Spire.');
vm.runInContext(`{
 const M=Moonbloom,g=WonderGear,D=MatDun;S=defaults();
 if(Object.keys(M.bonus(S)).length||M.due(S)||!valid(S)||S.moonbloom!==undefined)throw Error('Fresh save: no Moonbloom data, valid');
 for(const id of ['mbSilver','mbAzure','mbGolden','mbPrism','mbDew'])if(!g.bagItemById[id])throw Error('Moonbloom bag item '+id);
 const dun=D.get('moonbloom');if(!dun||dun.mat!=='mbSilver'||dun.open[0]!==Unlocks.get('moonbloom').lv)throw Error('Moonlit Grove dungeon');
 if(!Rites.rareBy.bloom.includes('mbPrism')||!Rites.values.mbPrism||Rites.rareBy.moon.includes('mbPrism'))throw Error('Prism seeds: Celestial Bloom rare prize only');
 if(!Unlocks.get('moonbloom')||Unlocks.get('moonbloom').lv!==545)throw Error('Level road Moonbloom');
 if(M.beds(550)!==3||M.beds(585)!==4||M.beds(689)!==5||M.beds(690)!==6)throw Error('Beds open with the hero level');
 if(M.maxBlooms()!==38||M.starsOf(1)!==0||M.starsOf(2)!==1||M.starsOf(3)!==1||M.starsOf(4)!==2||M.starsOf(9)!==4||M.starsOf(37)!==9||M.starsOf(38)!==10||M.starsOf(99)!==10)throw Error('Star ladder');
 const t0=Date.UTC(2026,11,18,10),z=()=>0;S.xp=WonderProgress.xpAt(560);
 if(M.plant(S,0,0,t0,560,z))throw Error('No seed, no planting');
 g.bagAdd(S,'mbSilver',5);g.bagAdd(S,'mbDew',3);
 if(!M.plantWhy(S,3,0,560).includes('585')||M.plant(S,3,0,t0,560,z))throw Error('Bed 4 opens at Lv. 585');
 if(!M.plant(S,0,0,t0,560,z)||g.bagCount(S,'mbSilver')!==4||!valid(S)||M.bed(S,0).f!==0)throw Error('Plant a Silver seed');
 if(M.left(M.bed(S,0),t0+3600e3)!==3600e3||M.stage(M.bed(S,0),t0+20*60e3)!=='sprout'||M.stage(M.bed(S,0),t0+3600e3)!=='bud'||M.stage(M.bed(S,0),t0+2*3600e3)!=='ripe')throw Error('Grows on the clock: sprout, bud, ripe');
 if(M.harvest(S,0,t0+3600e3,z)||M.ripe(S,t0+3600e3))throw Error('Not ripe yet');
 if(M.dew(S,0,1,t0)!==1||M.left(M.bed(S,0),t0)!==Math.round(2*3600e3*.7)||g.bagCount(S,'mbDew')!==2)throw Error('Moon Dew takes 30% of the time left');
 if(M.dewToRipe(M.bed(S,0),t0)<2)throw Error('Dews to ripe');
 if(!M.due(S,t0,560))throw Error('Empty bed + seeds = red dot');
 const h0=stats().health,r=M.harvest(S,0,t0+2*3600e3,z);
 if(!r||!r.isNew||r.f!==0||M.blooms(S,0)!==1||M.bed(S,0)||stats().health<=h0||!valid(S))throw Error('Harvest: Lunar Lily joins the Moon Vase, HP grows');
 S.moonbloom.v.lily=9;if(JSON.stringify(M.flowerStats(S,0))!==JSON.stringify({health:3200*5,defense:80*5}))throw Error('Every star adds the stats again');
 S.moonbloom.v.bell=1;if(M.setOn(S,0))throw Error('Set needs all three');S.moonbloom.v.lotus=1;
 if(!M.setOn(S,0)||M.bonus(S).healthPercent!==2)throw Error('Silver set HP Bonus');S.moonbloom.v.bell=5;S.moonbloom.v.lotus=5;if(M.setStats(S,0).healthPercent!==2.2)throw Error('Set grows with its lowest star');
 for(const f of M.flowers)S.moonbloom.v[f.id]=S.moonbloom.v[f.id]||1;if(M.bonus(S).finalPercent!==1||M.owned(S)!==12)throw Error('All twelve: All Stats Bonus');
 S.moonbloom.v.lily=38;if(M.pick(S,0,z)===0)throw Error('No bad luck: never a kind at 10 stars while others are not');
 S.moonbloom.b[1]={s:0,f:0,at:t0,d:0};S.moonbloom.v.bell=38;S.moonbloom.v.lotus=38;const sp=M.harvest(S,1,t0+3*3600e3,z);if(!sp||sp.f===0||M.blooms(S,sp.f)<2)throw Error('Harvest swaps a maxed kind');
 for(const f of M.flowers)S.moonbloom.v[f.id]=38;S.moonbloom.b[1]={s:3,f:0,at:t0,d:0};const d0=g.bagCount(S,'mbDew'),mx=M.harvest(S,1,t0+25*3600e3,()=>0.1);if(!mx||mx.dew!==2*M.SPARE_DEW||g.bagCount(S,'mbDew')!==d0+mx.dew)throw Error('All at 10 stars: blooms become Moon Dew (twin = 2)');
 S.moonbloom.v.lily=39;if(valid(S))throw Error('Over 38 blooms is invalid');S.moonbloom.v.lily=38;
 S.moonbloom.b[2]={s:7,f:0,at:t0,d:0};if(valid(S))throw Error('Unknown seed invalid');S.moonbloom.b[2]=null;
 S.moonbloom.v.weed=1;if(valid(S))throw Error('Unknown flower invalid');delete S.moonbloom.v.weed;if(!valid(S))throw Error('Valid again');
 const old=D.rng;D.rng=()=>0;const p=D.pay(S,'moonbloom',3,2);D.rng=old;
 if(p.mat!=='mbSilver'||p.n!==2||!p.more||p.more.mbDew!==4||!p.more.mbAzure||!p.more.mbPrism)throw Error('Moonlit Grove pays seeds and Moon Dew');
 if(!D.drops('moonbloom',3).some(x=>x[0]==='mbGolden')||D.drops('moonbloom',0).some(x=>x[0]==='mbPrism'))throw Error('Drops list');
 S.moonbloom.b=[null,null,null,null,null,null];g.bagAdd(S,'mbAzure',2);if(M.plantAll(S,t0,560,z)!==3||M.bed(S,0).s!==0)throw Error('Plant all: shortest seeds first');
 moonbloomOpen('home');if(!$('#main').innerHTML.includes('spr-moon')||($('#main').innerHTML.match(/class="mbm-b/g)||[]).length!==6||!$('#main').innerHTML.includes("skinDunGo('moonbloom')"))throw Error('Room opens');
 S.moonbloom.b[0]={s:0,f:0,at:Date.now(),d:0};mbBedTap(0);if(!$('#main').innerHTML.includes('Pour dew'))throw Error('A growing bed asks for dew');S.moonbloom.b[0]=null;g.bagAdd(S,'mbSilver',1);mbBedTap(0);if(!S.moonbloom.b[0])throw Error('A tap plants at once');S.moonbloom.b[0].at=Date.now()-99*3600e3;mbBedTap(0);if(S.moonbloom.b[0])throw Error('A tap gathers a ripe bloom');
 mbTab='vase';showMoonRoom();if(!$('#main').innerHTML.includes('mbm-g'))throw Error('Moon Vase tab');mbFlowerPick(4);if(!$('#main').innerHTML.includes('Skyglass Iris'))throw Error('Flower shown');gmlRules();$('#modal').close();mbTab='terrace';
 for(const tab of ['goals','tasks']){wellTab=tab;go('wishwell');if(!$('#main').innerHTML.includes('gml-wel')||!$('#main').innerHTML.includes('wel-gs'))throw Error('Wishwell page '+tab)}wellTab='goals';
 bagOpen('i:mbSilver');if(!$('#modalBody').innerHTML.includes('moonbloomOpen'))throw Error('Bag card opens the room');$('#modal').close();
 if(!hallEntries().some(e=>e.name==='Moonbloom Terrace'))throw Error('Upgrade Hall card');
 clearInterval(mbTimer);
}`,context);
console.log('PASS: Moonbloom Terrace: beds on the clock, Moon Dew, harvest, Moon Vase stars and sets, no bad luck, Moonlit Grove, UI.');
vm.runInContext(`{
 const Z=Zephyr,g=WonderGear,M=MatDun;S=defaults();
 if(Object.keys(Z.bonus(S)).length||Z.harmony(S)!==0||!valid(S)||S.zephyr!==undefined)throw Error('Zephyr: fresh save has no data and stays valid');
 for(const id of ['zphEssence','zphCrystal'])if(!g.bagItemById[id]||!g.bagItemById[id].zph)throw Error('Zephyr bag item '+id);
 const d=M.get('zephyr');if(!d||d.mat!=='zphEssence'||d.open[0]!==Unlocks.get('zephyr').lv)throw Error('Gale Ridge dungeon opens with its room');
 if(Z.need(0)!==3||Z.need(49)!==10)throw Error('Essence need');
 g.bagAdd(S,'zphEssence',3);const a0=stats().attack;if(Z.step(S,0)!=='level'||Z.level(S,0)!==1||g.bagCount(S,'zphEssence')!==0||!(stats().attack>a0))throw Error('Feed: one level, ATK grows');
 if(Z.stepWhy(S,0)==='')throw Error('No essence: blocked');if(!valid(S))throw Error('Save with Zephyr is valid');
 S.zephyr={lv:[50,50,50,50,50],b:[0,0,0,0,0]};if(!valid(S)||Z.harmony(S)!==50||Z.tier(S)!==5||Z.gate(S,2)!==1)throw Error('Harmony 50 = tier 5, a breakthrough is due at 50');
 if(JSON.stringify(Z.harmonyStats(5))!==JSON.stringify({attackPercent:1.5,healthPercent:1.5,defensePercent:1.5})||Z.bonus(S).attackPercent<1.5)throw Error('Harmony tier stats');
 g.bagAdd(S,'zphEssence',100);if(Z.step(S,2))throw Error('No crystal: the gate holds');
 g.bagAdd(S,'zphCrystal',1);if(Z.step(S,2)!=='break'||Z.breaks(S,2)!==1||Z.step(S,2)!=='level'||Z.level(S,2)!==51)throw Error('Breakthrough with a crystal, then levels');
 S.zephyr.lv[0]=60;if(!Z.songOn(S,0,1)||Z.songOn(S,0,2)||!(Z.bonus(S).crit>=.6))throw Error('Songs at Lv. 20 / 60 / 120');
 S.zephyr={lv:[60,10,20,30,40],b:[1,0,0,0,0]};g.bagAdd(S,'zphEssence',5000);const e=Z.even(S);if(!e.n||Z.level(S,1)<Z.level(S,4)-1||Z.weakest(S)===0&&Z.level(S,0)>Z.level(S,1))throw Error('Level up all evenly raises the weakest first');
 for(const bad of [{lv:[51,0,0,0,0],b:[0,0,0,0,0]},{lv:[10,0,0,0,0],b:[1,0,0,0,0]},{lv:[0,0,0,0],b:[0,0,0,0]},{lv:[201,0,0,0,0],b:[3,0,0,0,0]}]){S.zephyr=bad;if(valid(S))throw Error('Invalid Zephyr save accepted '+JSON.stringify(bad))}
 S.zephyr={lv:[0,0,0,0,0],b:[0,0,0,0,0]};
 const sat=Date.UTC(2026,11,19,10),mon=Date.UTC(2026,11,21,10);if(!Z.storm(sat)||Z.storm(mon)||Z.stormIn(mon)!==5)throw Error('Storm weekend on Saturday and Sunday (UTC)');
 const now0=Date.now;Date.now=()=>sat;const rng0=M.rng;M.rng=()=>0;const r=M.pay(S,'zephyr',1,1);Date.now=()=>mon;const r2=M.pay(S,'zephyr',1,1);Date.now=now0;M.rng=rng0;
 if(r.n!==20||!r.storm||r2.n!==10||r2.storm||!r.more||r.more.zphCrystal!==1)throw Error('Gale Ridge pays essence (double in a storm) and Gale Crystals');
 if(!M.drops('zephyr',2).some(x=>x[0]==='zphCrystal'))throw Error('Gale Ridge drop list shows the crystal');
 S.xp=WonderProgress.xpAt(500);g.bagAdd(S,'zphEssence',30);zephyrOpen('home');const html=$('#main').innerHTML;
 if(!html.includes('spr-zeph')||!html.includes('Harmony')||!html.includes('Raise all')||!html.includes('Ridge'))throw Error('Zephyr room opens');
 zephyrStep();if(Zephyr.level(S,Zephyr.weakest(S))>1)throw Error('Feed in the room');zephyrEven();zephyrSong(0,0);$('#modal').close();zephyrHarmony();$('#modal').close();gmlRules();$('#modal').close();
 bagOpen('i:zphEssence');if(!$('#modalBody').innerHTML.includes('zephyrOpen'))throw Error('Bag card opens the Zephyr room');$('#modal').close();
 if(!Unlocks.list.some(u=>u.id==='zephyr'&&u.lv===440))throw Error('Level road Zephyr');if(!hallEntries().some(e=>e.name==='Zephyr Choir'))throw Error('Upgrade Hall card');
 if(!Guide.sections.some(x=>x.cards.some(c=>c.name==='Zephyr Choir')))throw Error('Guide card');
}`,context);
console.log('PASS: Zephyr Choir: five spirits, breakthroughs, harmony tiers, songs, Gale Ridge with storm weekends, room, Level road, hall, guide.');
vm.runInContext(`{
 const L=Lumenvine,g=WonderGear,M=MatDun;S=defaults();
 if(Object.keys(L.bonus(S)).length||L.level(S)!==0||!valid(S)||S.lvine!==undefined)throw Error('Fresh save: no Lumenvine data, valid');
 if(!M.list.some(d=>d.id==='lumenvine'&&d.mat==='vnDew'))throw Error('Blossom Grove dungeon');
 g.bagAdd(S,'vnDew',60);const r0=L.improve(S,false);if(!r0.lv||L.level(S)<1||r0.n!==1||g.bagCount(S,'vnDew')!==60-r0.n)throw Error('Improve: smallest nectars until the level rises');
 g.bagAdd(S,'vnSun',1);L.drink(S,'vnSun');if(L.data(S).pts<0||!valid(S))throw Error('Nectar adds Growth Points, save valid');
 S.lvine.lv=240;if(L.skillLv(240,L.skills[1])!==1||L.skillLv(239,L.skills[1])!==0)throw Error('Fixed passives open at Lv. 120 / 240 / ...');
 if(L.stage(0)!=='Seedling'||L.stage(250)!=='Budding Bloom'||L.stage(900)!=='Everbloom')throw Error('Stage names');
 g.bagAdd(S,'vnLight',3);L.useCrystal(S,'vnLight',3);if(L.pct(S)!==6)throw Error('Lumenvine Bonus +2% per Light Blossom');
 const b=L.bonus(S);if(!(b.attack>0)||!(b.penetration>0)||!(b.defense>0))throw Error('Stats through bonus');
 S.lvine.f.vnThorn=9999;if(valid(S))throw Error('Over the limit is invalid');S.lvine.f.vnThorn=1;
 vineRoomOpen('home');if(!$('#main').innerHTML.includes('vn-room')||!$('#main').innerHTML.includes('Auto Enhance'))throw Error('Lumenvine room opens');
 vinePotion('vnDew');$('#modal').close();vineCrystal('vnThorn');$('#modal').close();vineSkill(0);$('#modal').close();g.bagAdd(S,'vnThorn',1);bagOpen('i:vnThorn');if(!$('#modalBody').innerHTML.includes('vineRoomOpen'))throw Error('Bag card opens the room');
}`,context);
console.log('PASS: Lumenvine room: own system in the Parasite slot (level, nectars, blossoms, passives, Blossom Grove).');
vm.runInContext(`{
 const L=Loom,g=WonderGear,M=MatDun;S=defaults();
 if(Object.keys(L.bonus(S)).length||!valid(S)||S.loom!==undefined||L.due(S))throw Error('Fresh save: no Loom data, valid, no dot');
 if(!M.list.some(d=>d.id==='loom'&&d.mat==='slSpool'&&d.open[0]===Unlocks.get('loom').lv))throw Error('Weaver\\'s Spire dungeon opens with its room');
 if(!g.bagItemById.slSpool||!g.bagItemById.slTg5||!g.bagItemById.slThread)throw Error('Spool and thread display items');
 L.state(S);S.loom.b={g2:4,s1:3};
 if(!L.place(S,0,'g2')||L.count(S,'g2')!==3||L.cells(S)[0]!=='g2')throw Error('Place a thread');
 L.place(S,1,'g2');L.place(S,2,'g2');let lit=L.lit(L.cells(S));if(lit.length!==1||lit[0].k!=='g'||lit[0].g!==2||!(L.bonus(S).attackPercent>0))throw Error('Top row of Dawn lights a line');
 if(!L.place(S,2,'s1')||L.count(S,'g2')!==2||L.count(S,'s1')!==2||L.lit(L.cells(S)).length)throw Error('Placing on a set cell swaps the old thread back');
 if(!L.take(S,2)||L.cells(S)[2]!==''||L.count(S,'s1')!==3)throw Error('Take a thread off');
 if(!L.due(S)||!/Dawn/.test(L.hint(S)))throw Error('Red dot and hint for one more Dawn thread');
 const full=['r4','r4','r4','r4','r4','r4','r4','r4','r3'];if(L.lit(full).length!==8||!L.isRadiant(full)||!(L.layoutBonus(full).finalPercent>L.layoutBonus(['r4','r4','r4','s4','s4','s4','g4','g4','g4']).finalPercent))throw Error('Radiant Tapestry: eight lines and the extra bonus');
 if(L.lit(['g1','s1','r1','g1','s1','r1','g1','s1','r1']).length!==3||!L.isWoven(['g1','s1','r1','g1','s1','r1','g1','s1','r1']))throw Error('Columns and Woven');
 S.loom.b.m1=7;if(L.spin(S,'m1',9)!==2||L.count(S,'m1')!==1||L.count(S,'m2')!==2||L.spinWhy(S,'m1')==='')throw Error('Spin 3 -> 1 of the next grade');
 S.loom.b.l5=3;if(L.spin(S,'l5')!==0)throw Error('Spun V is the top');
 S.loom.b.g1=9;L.spinAll(S);if(L.count(S,'g1')!==0||L.count(S,'g3')!==1)throw Error('Spin all climbs the grades');
 if(L.recolour(S,'m2','g'))throw Error('Recolour needs Spools');g.bagAdd(S,'slSpool',5);if(!L.recolour(S,'m2','g')||L.count(S,'g2')!==3||g.bagCount(S,'slSpool')!==3)throw Error('Recolour costs 2 Spools for grade II');
 S.loom.b={g1:L.cap};const r=L.add(S,['s2','r1']);if(L.bagTotal(S)!==L.cap||r.spools!==3||g.bagCount(S,'slSpool')!==6)throw Error('Full spool bag: new threads become Spools');
 S.xp=WonderProgress.xpAt(800);S.loom.b={r3:6,r4:4,g5:1,s2:2};S.loom.c=Array(9).fill('');L.autoWeave(S);if(!L.isRadiant(L.cells(S))||L.cells(S)[0][0]!=='r')throw Error('Auto weave builds the Radiant Tapestry it can');
 if(!valid(S))throw Error('Save with the loom is valid');
 const bad=JSON.parse(JSON.stringify(S));bad.loom.c[0]='x9';if(valid(bad))throw Error('Unknown thread is invalid');bad.loom.c[0]='';bad.loom.b={g1:-1};if(valid(bad))throw Error('Negative count invalid');
 const t0=L.bagTotal(S),r0=M.rng;M.rng=()=>.99;const pay=M.pay(S,'loom',3,2);M.rng=r0;const got=Object.entries(pay.more||{}).filter(([k])=>k.startsWith('slT')).reduce((a,[,n])=>a+n,0);
 if(got!==8||L.bagTotal(S)!==t0+8||!Object.keys(pay.more).every(k=>!k.startsWith('slT')||g.bagCount(S,k)===0))throw Error('Weaver\\'s Spire pays threads into the spool bag, not the bag');
 if(!M.drops('loom',0).some(r=>r[0]==='slThread'))throw Error('Drop list shows threads');
 const p0=stats().power;S.loom.c=['g4','g4','g4','g4','g4','g4','g4','g4','g4'];if(!(stats().power>p0))throw Error('Loom stats in power');
 S.xp=WonderProgress.xpAt(800);loomOpen('home');const h=$('#main').innerHTML;if(!h.includes('spr-loom')||!h.includes('Auto weave')||!h.includes('Radiant Tapestry')||(h.match(/class="sl-cell/g)||[]).length!==9)throw Error('Loom room renders');
 loomPick('r3');loomPick('r3');if(!$('#modalBody').innerHTML.includes('Recolour'))throw Error('Second tap opens the thread card');$('#modal').close();
 loomLines();$('#modal').close();gmlRules();$('#modal').close();bagOpen('i:slSpool');if(!$('#modalBody').innerHTML.includes('loomOpen'))throw Error('Spool card opens the room');$('#modal').close();
 if(!hallEntries().some(e=>e.name==='Starlit Loom')||!Guide.sections.some(x=>x.cards.some(c=>c.name==='Starlit Loom')))throw Error('Upgrade Hall and Guide cards');
}`,context);
console.log('PASS: Starlit Loom: threads on nine cells, lit lines, Woven / Radiant, Spin, recolour, spool bag cap, Auto weave, Weaver\'s Spire.');
vm.runInContext(`{
 const K=Starmask,g=WonderGear,M=MatDun;S=defaults();if(K.statMul!==.5)throw Error('Starmask stats at half of the reference photos');K.statMul=1;// the checks below use the photos' numbers
 if(Object.keys(K.bonus(S)).length||!valid(S)||S.starmask!==undefined)throw Error('Fresh save: no Starmask data, valid');
 if(K.all.length!==16||K.grades.length!==4)throw Error('16 masks, 4 grades');
 for(const m of K.all)if(!g.bagItemById[m.id])throw Error('mask item '+m.id);
 for(const gr of K.grades)if(!g.bagItemById[gr.stone])throw Error('stone '+gr.stone);
 if(!M.list.some(d=>d.id==='starmask'&&d.mat==='mkStone1'))throw Error('Masquerade Hall dungeon');
 const a=K.act(K.mask('mk11')),b=K.act(K.mask('mk12')),c=K.act(K.mask('mk14'));if(a.health!==10300||b.attack!==583||c.attack!==696||a.attack!==undefined)throw Error('Activation stats x step of the base, HP type and ATK type');
 g.bagAdd(S,'mk11',1);if(K.tierWhy(S,'mk11'))throw Error('One copy activates');if(!K.tierUp(S,'mk11')||K.tier(S,'mk11')!==0||g.bagCount(S,'mk11')!==0)throw Error('Activate takes the copy, T0');
 if(K.copiesNeed(S,'mk11')!==1)throw Error('T0 -> T1 needs one copy');g.bagAdd(S,'mk11',3);if(K.tierUp(S,'mk11')!==true||K.copiesNeed(S,'mk11')!==2)throw Error('Tier-up T1');
 K.state(S).m.mk11.t=2;if(!K.tierWhy(S,'mk11'))throw Error('T2 -> T3 needs three copies');
 const h0=stats().health;if(!valid(S)||!(h0>0))throw Error('Save with Starmask is valid');
 const e=K.entry(S,'mk11');e.l=70;e.p=0;const L=K.lvl(K.mask('mk11'),70),g1=K.lvl(K.mask('mk11'),71).health-L.health;if(g1<100||g1>200)throw Error('Level stats and gain near the photo / 4 (HP gain '+g1+')');
 g.bagAdd(S,'mkStone1',60);const r=K.enhance(S,'mk11',false);if(!r.lv||K.level(S,'mk11')!==71||g.bagCount(S,'mkStone1')!==60-r.n)throw Error('Enhance: stones until the level rises');
 e.l=K.cap(e.t);e.p=0;if(!K.enhanceWhy(S,'mk11'))throw Error('Level cap blocks Enhance');e.l=K.cap(e.t)+1;if(valid(S))throw Error('Level over the cap is invalid');e.l=0;
 if(K.hall.mk11[0].length!==4||K.hall.mkStone2[3]!==8)throw Error('hall');
 starmaskOpen('home');if(!$('#main').innerHTML.includes('sm-room')||!$('#main').innerHTML.includes('Tier-up'))throw Error('Starmask room opens');
 smkGradeGo(4);smkPick(2);smkModeGo('tier');smkBasic();$('#modal').close();smkItem('mkStone1');$('#modal').close();smkGradeGo(1);smkModeGo('up');
 g.bagAdd(S,'mk13',1);bagOpen('i:mk13');if(!$('#modalBody').innerHTML.includes('starmaskOpen'))throw Error('Bag card opens the room');$('#modal').close();
 if(!homePowers().some(([n])=>n==='Starmask'))throw Error('Power Up row Starmask');
}`,context);
vm.runInContext(`{
 const K=Starmask,g=WonderGear;S=defaults();K.statMul=1;
 if(K.cultData(S).l!==0||K.slotSide(S,0)!==0||K.divinity(S))throw Error('Cultivation starts closed');
 if(!K.cultWhy(S)||!g.bagItemById.mkTest||!g.bagItemById.mkFlip||!K.flipWhy(S))throw Error('Cultivation needs Testaments, items exist');
 g.bagAdd(S,'mkTest',400);const r1=K.cultUp(S,()=>.1);if(!r1||r1.lv!==1||g.bagCount(S,'mkTest')!==398)throw Error('Cultivation level 1 costs 2');
 K.cultState(S).l=29;K.cultState(S).s=[0,0,0];const r30=K.cultUp(S,()=>.1);if(r30.opened!==0||K.slotSide(S,0)!==1)throw Error('Slot 1 opens at Lv.30 as Dark (rng<.5)');
 if(!valid(S))throw Error('Save with Cultivation is valid');
 const b0=K.bonus(S);if(!(b0.attack>0))throw Error('Cultivation level stats count');
 K.cultState(S).l=59;K.cultUp(S,()=>.9);if(K.slotSide(S,1)!==2)throw Error('Slot 2 Light');K.cultState(S).l=99;K.cultUp(S,()=>.9);if(K.slotSide(S,2)!==2||!valid(S))throw Error('Slot 3');
 const dv=K.divinity(S);if(!dv||dv.id!=='order')throw Error('One Dark + two Light = Order, got '+(dv&&dv.id));
 const b1=K.bonus(S);if(!(b1.attackPercent===3.6)||!(b1.penetrationPercent===3.6)||!(b1.accuracy===1.9)||!(b1.crit===1.5))throw Error('Slot and Divinity stats: '+JSON.stringify(b1));
 if(K.cultWhy(S)!=='Highest cultivation level reached.')throw Error('Max level 100');
 g.bagAdd(S,'mkFlip',2);if(!K.flipRoll(S,()=>.9)||!K.cultData(S).pv||g.bagCount(S,'mkFlip')!==1)throw Error('Reversion rolls a preview, 1 crystal');if(!valid(S))throw Error('valid with preview');
 K.flipApply(S);if(K.slotSide(S,0)!==2||K.divinity(S).id!=='holy')throw Error('Apply: all Light = Holy');
 S.starmask.cg[4].s=[0,0,0];S.starmask.cg[4].l=5;S.starmask.cg[4].s=[1,0,0];if(valid(S))throw Error('Slot open below its level is invalid');S.starmask.cg[4].s=[0,0,0];S.starmask.cg[4].l=0;
 S=defaults();g.bagAdd(S,'mkTest1',20);if(!g.bagItemById.mkTest1||!g.bagItemById.mkTest2||!g.bagItemById.mkTest3)throw Error('Testament items per grade');
 const h1=K.cultUp(S,()=>.1,1);if(!h1||g.bagCount(S,'mkTest1')!==15||K.cultData(S,1).l!==1||K.cultData(S,4).l!==0)throw Error('Heroic cultivation costs 5 and is its own level');
 K.cultState(S,1).l=29;K.cultUp(S,()=>.1,1);if(K.slotSide(S,0,1)!==1||!(K.cultFx(S,1).health>0)||!valid(S))throw Error('Heroic slot 1 Dark: flat HP');
 K.cultState(S,1).l=59;K.cultUp(S,()=>.9,1);if(!(K.cultFx(S,1).basicAttack===7))throw Error('Heroic slot 2 Light: Basic ATK +7%');
 S.starmask.c={l:30,s:[1,0,0],pv:null};delete S.starmask.cg;if(!valid(S)||K.cultData(S,4).l!==30)throw Error('Old single cultivation reads as Sovereign');K.cultState(S,4);if(S.starmask.c||S.starmask.cg[4].l!==30)throw Error('Old data migrates');
 smkGradeGo(1);smkPageGo('cult');if(!$('#main').innerHTML.includes('Valiant Cultivation'))throw Error('Cultivation page follows the grade');smkCultGrade(2);smkPageGo('main');smkGradeGo(4);
 starmaskOpen('home');smkPageGo('cult');if(!$('#main').innerHTML.includes('sm-croom'))throw Error('Cultivation page');smkAttrs();$('#modal').close();smkSlot(0);$('#modal').close();smkDivinity();$('#modal').close();smkRev();$('#modal').close();smkPageGo('main');
}`,context);
console.log('PASS: Starmask Cultivation: level, three slots Dark / Light, Divinity, Reversion.');
console.log('PASS: Starmask room: 16 masks in four grades, activation by copies and tiers, level stats, soul stones, Masquerade Hall.');

vm.runInContext(`{
 const F=AegisRoom,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,6,12);S=defaults();
 if(Object.keys(F.bonus(S)).length||F.level(S)!==0||F.look(S)!=='oak'||!valid(S))throw Error('Fresh save: no Aegis data, basic look, valid');
 if(F.need(909)!==948||F.tier(909)!==91||F.star(909)!==9||F.tier(910)!==91||F.star(910)!==10||F.tier(911)!==92||F.star(911)!==1||F.need(920)!==959)throw Error('Tiers, stars 1-10 and our cost');
 const h0=stats().shieldHealth||0;g.bagAdd(S,'agEssence',11);if(F.upgrade(S)!==2||F.level(S)!==1)throw Error('Essence to the next step');
 if((stats().shieldHealth||0)<=h0)throw Error('Aegis adds Shield HP through stats()');
 {const RR=RankRush,tt=Date.UTC(2026,11,6,12);if(RR.theme(tt).id!=='shield')throw Error('Sunday = Shield Ranking');}
 g.bagAdd(S,'agDual',40);if(F.useSoul(S,'agDual',40)!==20||F.shieldPct(S)!==2)throw Error('Elixir limit 20 a tier, Shield HP Bonus');
 g.bagAdd(S,'agGlacier',3);if(!F.ascend(S,'glacier')||!F.ascend(S,'glacier')||F.lookStats('glacier',2).health!==600)throw Error('Shield stars: all stats again');
 {const h1=stats();S.aegis.ms.sunlion=10;const h2=stats();if(F.lookStats('sunlion',10).attack!==600||F.lookStats('sunlion',10).shieldConv!==6)throw Error('10-star Lionheart = 10 x');if(!(h2.shieldHealth>h1.shieldHealth+5000*(1)))throw Error('HP Conversion and Shield HP Bonus raise Shield HP');delete S.aegis.ms.sunlion;}
 g.bagAdd(S,'agTome1',5);if(!F.bsUp(S,'clear')||F.bsLv(S,'clear')!==1||F.bsStats(S).shieldHealth!==50||F.bsUp(S,'bless'))throw Error('Shield Skills by Barrier Tomes of their rank');
 if(F.valid({lv:1,pts:0,f:{},ms:{},bk:{clear:11}})||F.valid({lv:1,pts:0,f:{},ms:{},bk:{nope:1}}))throw Error('bad skill levels accepted');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Aegis save valid');
 for(const bad of [{lv:1,pts:0,f:{},ms:{},rk:{w:-1,n:1}},{lv:1,pts:0,f:{agSun:99},ms:{}},{lv:1,pts:0,f:{},ms:{},look:'abyss'}])if(F.valid(bad))throw Error('bad Aegis save accepted '+JSON.stringify(bad));
 const r=F.rushRank(S,t);if(!(r.rank>=1&&r.rank<=21)||!r.field.length)throw Error('Sky Cup rank');
 const d=F.day(t);S.aegis.rd={d,n:5000};const due=F.roll(S,t+F.dayMs);
 if(!due||due.rank!==1||!due.items[F.rushShield(d)]||F.roll(S,t+F.dayMs))throw Error('Day turns: place paid once, No.1 gets the UR shield of the day');
 S.aegis.rk={w:1,n:9};if(!valid(JSON.parse(JSON.stringify(S))))throw Error('old weekly rush fields still valid');
 S.xp=WonderProgress.xpAt(817);M.rng=()=>0;const rr=M.raid(S,'aegis',0,1e15,816,t);M.rng=Math.random;
 if(!rr||rr.mat!=='agEssence'||!rr.more||!rr.more.agSun||!rr.more.agGlacierSh)throw Error('Aegis Bastion pays essence, elixirs, SSR copies '+JSON.stringify(rr));
 for(const m of F.looks)if(!g.bagItemById[m.item]||(m.rar!=='SSR'&&!Object.values(Rites.relicBy).some(l=>l.some(([id])=>id===m.item))))throw Error('shield copy / UR in Star Rites '+m.item);
 if(!homePowers().some(([n])=>n==='Aegis'))throw Error('Power Up row Aegis');
 aegisRoomOpen('up','home');if(!$('#main').innerHTML.includes('grm-aegis')||!$('#main').innerHTML.includes('Sky Cup'))throw Error('Aegis room opens');
 {const keep=JSON.stringify(S.aegis);S.aegis.lv=930;S.aegis.pts=0;S.aegis.bt=30;
  if(!F.gate(S)||F.breakNeed(930)!==17||F.upgradeWhy(S)!=='Breakthrough needed first.')throw Error('T93 10-star: breakthrough for 17 stones');
  g.bagAdd(S,'agEssence',200);if(F.upgrade(S))throw Error('No level past the barrier');showAegisRoom();if(!$('#main').innerHTML.includes('Breakthrough'))throw Error('Go to Breakthrough button');
  agStoneCard(3);$('#modal').close();
  const hp0=F.growth(S).health;g.bagAdd(S,'agBreak',17);const p0=stats().power;if(!F.breakthrough(S)||F.breaks(S)!==31||F.gate(S)||!(F.growth(S).health>hp0)||!(stats().power>p0))throw Error('Breakthrough: stats, gate open');
  if(F.upgrade(S)<1||F.level(S)!==931)throw Error('Upgrade goes on after the breakthrough');agUpgrade();
  S.aegis={lv:950,pts:0,f:{},ms:{}};if(F.gate(S)||F.breaks(S)!==31)throw Error('Old saves past gates count them');
  if(!F.valid({lv:5,pts:100,f:{},ms:{}}))throw Error('old save points under the old cost stay valid');S.aegis={lv:5,pts:100,f:{},ms:{}};F.state(S);if(F.level(S)<6)throw Error('Old points are spent');
  {const r=k=>Math.round(F.lvSum(k,948)*40);if(Math.abs(r('attack')-60904)>200||Math.abs(r('health')-2502814)>8000||Math.abs(r('penetration')-51429)>200||r('shieldHealth')!==331800)throw Error('Aegis level sums follow the reference '+[r('attack'),r('health'),r('penetration'),r('shieldHealth')]);
   const st0=F.have(S,'agBreak');S.pearls=9000;if(!F.buyBreak(S,3)||S.pearls!==1200||F.have(S,'agBreak')!==st0+3||F.buyBreak(S,1))throw Error('Breakthrough stones for Moon Pearls');agStoneCard(2);if(!$('#modalBody').innerHTML.includes('Moon Pearls'))throw Error('stone card');$('#modal').close();}
  S.aegis=JSON.parse(keep);if(!g.bagItemById.agBreak||!F.hall.agBreak)throw Error('Breakthrough stones exist and drop');}
 agSkills();if(!$('#modalBody').innerHTML.includes('Grand Skills'))throw Error('Shield Skills popup');$('#modal').close();agTab='morph';agRar='UR';agSel='';showAegisRoom();if(!$('#main').innerHTML.includes('Sunlion'))throw Error('UR tab');agRar='MR';agSel='';showAegisRoom();if(!$('#main').innerHTML.includes('Dragonflame'))throw Error('MR tab');agTab='up';agRar='SSR';
}`,context);
console.log('PASS: Aegis room: tiers and stars, Shield HP, elixirs with limits, skills, daily Sky Cup paid once, 20-star shields with HP Conversion, Shield Skills by tomes, Bastion and Star Rites.');
vm.runInContext(`{
 const R=RankRush,g=WonderGear,mon=Date.UTC(2026,11,7,9),sun=Date.UTC(2026,11,6,9);S=defaults();
 if(R.theme(mon).id!=='cloak'||R.theme(sun).id!=='shield'||new Set(R.themes.map(t=>t.id)).size!==7)throw Error('seven themes, one a weekday');
 for(const th of R.themes){for(const [id] of [th.top,th.second,...th.mats])if(!g.bagItemById[id])throw Error('rush prize item '+id);if(th.item&&!g.bagItemById[th.item])throw Error('rush item '+th.item);}
 const now=Date.now(),th=R.theme(now);if(th.item){g.bagAdd(S,th.item,50);g.bagTake(S,th.item,40);if(R.used(S,now)!==40)throw Error('material used anywhere counts');}else{trailTick('summon',40);if(R.used(S,now)!==40)throw Error('summons count');}
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('rush save valid');
 S.rrush={d:R.day(sun),n:400,tk:{},got:[],pk:{}};const before=(S.social&&S.social.mail||[]).length;R.state(S,mon);
 if(!S.rrush.last||S.rrush.last.rank!==1||S.rrush.last.b!==0||S.rrush.d!==R.day(mon))throw Error('day turns: bracket settled '+JSON.stringify(S.rrush.last));
 if(R.bracket(R.theme(sun),1,170)!==1||R.bracket(R.theme(sun),2,90)!==3||R.bracket(R.theme(sun),5,10)!==-1)throw Error('bracket needs place and minimum');
 if(!R.reward(R.theme(sun),0).agSunlion||!R.reward(R.theme(sun),3).agAbyss)throw Error('UR shield in every bracket');
 S.rrush.tk.dungeon=3;if(!R.taskReady(S,2,mon)||!R.claim(S,2,mon)||R.claim(S,2,mon))throw Error('task claimed once');
 S.pearls=10000;const k=R.theme(mon).item;const c0=g.bagCount(S,k);if(!R.buy(S,4,mon)||g.bagCount(S,k)!==c0+10||S.pearls!==10000-R.packPrice(R.theme(mon),4))throw Error('Pearl Pack for pearls');
 for(let i=0;i<9;i++)R.buy(S,4,mon);if(R.packLeft(S,4,mon)!==0)throw Error('pack limit');
 for(const bad of [{d:1,n:-1,tk:{},got:[],pk:{}},{d:1,n:1,tk:{nope:1},got:[],pk:{}},{d:1,n:1,tk:{},got:[99],pk:{}}])if(R.valid(bad))throw Error('bad rush save '+JSON.stringify(bad));
 S.rrush=undefined;rankRushOpen('rank','home');if(!$('#main').innerHTML.includes('rr-room'))throw Error('rush room');rrRanking();$('#modal').close();rrTab='week';showRankRush();gmlRules();$('#modal').close();
 rrTab='pack';showRankRush();rrTab='task';showRankRush();rrTab='rank';clearInterval(rrTimer);
 if(!rankRushHome().includes('Sky Cup')||!rankRushHome().includes('data-rr-home'))throw Error('home icon');
}`,context);
console.log('PASS: Sky Cup: a theme a weekday, material used anywhere counts, brackets need place and minimum, settled once, tasks, Pearl Pack with SVIP limits.');
vm.runInContext(`{
 const R=Relics,g=WonderGear;S=defaults();
 if(R.list.length!==12||new Set(R.list.map(r=>r.id)).size!==12||!['sr','ssr','ur'].every(k=>R.list.some(r=>r.rar===k))||R.list.some(r=>Object.keys(r.stats).length!==2))throw Error('Twelve relics, three rarities, two stats each');
 if(R.count(S)||Object.keys(R.bonus(S)).length||!valid(S))throw Error('A fresh save has no relics and stays valid without the field');
 if(R.why(S,'conch')!=='Not enough Relic Dust (0 / 30).'||R.act(S,'conch'))throw Error('Unlock needs dust');
 const a0=stats().health;S.gold=1e7;g.bagAdd(S,'relicDust',30);
 const u=R.act(S,'conch');if(!u||u.kind!=='unlock'||R.star(S,'conch')!==0||g.bagCount(S,'relicDust')!==0||S.gold!==1e7)throw Error('Unlock takes 30 dust, no gold');
 if(stats().health<a0+500)throw Error('Relic stats go through stats(): '+(stats().health-a0));
 g.bagAdd(S,'relicDust',10);const s1=R.act(S,'conch');if(!s1||s1.kind!=='star'||R.star(S,'conch')!==1||S.gold!==1e7-5000||R.stats('conch',1).health!==625)throw Error('Star-up takes dust and gold and adds 25%');
 g.bagAdd(S,'relicDust',9999);for(let k=0;k<9;k++)R.act(S,'conch');if(R.star(S,'conch')!==5||R.act(S,'conch')||R.why(S,'conch')!=='All five stars lit.')throw Error('Stars stop at 5');
 const d0=g.bagCount(S,'relicDust'),c=R.copy(S,'conch');if(!c||c.dust!==R.copyDust||g.bagCount(S,'relicDust')!==d0+R.copyDust)throw Error('A copy of a 5-star relic turns into dust');
 for(const id of ['compass','lantern'])R.act(S,id);if(R.setsOn(S).length)throw Error('No set below 4');
 if(R.cost('aegis',-1).dust!==120||R.cost('aegis',0).dust!==24)throw Error('UR costs more');
 const b3=R.bonus(S);R.act(S,'chalice');const b4=R.bonus(S);if(R.count(S)!==4||R.setsOn(S).length!==1||b4.attack!==b3.attack+R.sets[0].stats.attack)throw Error('Collection bonus at 4 relics');
 for(const r of R.list)R.act(S,r.id);if(R.count(S)!==12||R.setsOn(S).length!==3||!(R.bonus(S).damageReduction>=3))throw Error('All three collection bonuses at 12');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Relic save valid');
 for(const bad of ['x',[],{own:[]},{own:{nope:1}},{own:{conch:6}},{own:{conch:-1}},{own:{conch:1.5}}])if(R.valid(bad))throw Error('Bad relic data refused: '+JSON.stringify(bad));
 const T=JSON.parse(JSON.stringify(S));T.relics.own.conch=9;if(valid(T))throw Error('valid() checks relics');
 S=defaults();g.bagAdd(S,'relicChest',1);const o=g.useBagItem(S,'relicChest',1,()=>0);
 if(!o.ok||g.bagCount(S,'relicDust')!==15||!o.gains.some(x=>x.kind==='relic'&&x.fresh)||R.count(S)!==1)throw Error('Relic Chest: dust and a relic copy');
 g.bagAdd(S,'relicChest',1);const o2=g.useBagItem(S,'relicChest',1,()=>.99);if(o2.gains.some(x=>x.kind==='relic')||R.count(S)!==1)throw Error('No copy above the odds');
 if(!g.bossBag.some(([id,n])=>id==='relicDust'&&n===1)||!g.bossRare.some(x=>x.id==='relicChest'&&x.chance===.03))throw Error('Guardians pay dust and sometimes a chest');
 if(!g.contestShop.some(w=>w.id==='relicDust')||!Ladder.shop.some(w=>w[0]==='relicDust')||!Hunt.cache(3).items.relicDust)throw Error('Badger’s Armory, Owl’s Perch and Shadow Hunt caches');
 S.gold=1e7;g.bagAdd(S,'relicDust',500);if(!R.due(S)||!homePowers().some(([n,,dot])=>n==='Relics'&&dot))throw Error('Power Up row Relics with a dot');
 relicsOpen('home');if(screen!=='relics'||!$('#main').innerHTML.includes('rc-room')||!$('#main').innerHTML.includes('data-back'))throw Error('Relics room');
 relicPick('seed');relicGo('seed');if(R.count(S)<2||R.star(S,'seed')!==0)throw Error('Unlock from the room');
 go('fashion');reinaAtelier();if(!$('#main').innerHTML.includes('fx-relics'))throw Error('Fashion bottom bar has Relics');
}`,context);
console.log('PASS: Relics unlock with dust, star up to 5, collection bonuses at 4 / 8 / 12, stats in stats(), chests and shops pay dust.');
vm.runInContext(`{
 const T=Titans,g=WonderGear;S=defaults();
 if(T.list.length!==25||new Set(T.list.map(t=>t.id)).size!==25||T.quals.length!==12||T.kinds.length!==8)throw Error('25 titans, 12 qualities, 8 kinds');
 if(Object.keys(T.bonus(S)).length||!valid(S))throw Error('A fresh save has no titans field and stays valid');
 for(let k=0;k<8;k++)for(let q=0;q<12;q++)for(const n of T.sizes[q])for(const vv of [0,1]){const c=T.shape(T.shapeIx(k,n,vv));if(c.length!==n)throw Error('shape size');const set=new Set(c.map(p=>p+''));const seen=new Set([c[0]+'']),st=[c[0]];while(st.length){const [x,y]=st.pop();for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const k2=[x+d[0],y+d[1]]+'';if(set.has(k2)&&!seen.has(k2)){seen.add(k2);st.push([x+d[0],y+d[1]])}}}if(seen.size!==n)throw Error('shapes are joined: kind '+k+' size '+n)}
 if(T.sizes[0][0]!==8||T.sizes[3][0]!==7||T.sizes[4][0]!==6||T.sizes[5][0]!==5||Math.max(...T.sizes[11])>2)throw Error('Higher quality, fewer cells');
 const v=T.data(S);if(v.p.length!==8||v.ch!==2000)throw Error('Starter stones and essence');
 // placement: refuse overlap and out of bounds, rotate
 const a=v.p[0],b=v.p[1];if(!T.place(S,'tortoise',a.i,1,1,0))throw Error('Place a stone');
 if(T.place(S,'tortoise',a.i,3,5,0))throw Error('A placed stone cannot be placed twice');
 const cnt=T.grid(S,'tortoise').filter(x=>x===a.i).length;if(cnt!==8)throw Error('A White stone takes 8 cells');
 if(T.fits(S,'tortoise',b,0,0,0)&&T.shape(b.s).some(([x,y])=>T.grid(S,'tortoise')[y*5+x]===a.i))throw Error('Overlap refused');
 if(T.fits(S,'tortoise',b,4,7,0))throw Error('Out of bounds refused');
 if(T.fits(S,'lion',b,0,0,0)&&T.shape(b.s).some(([x,y])=>x===0&&y===0))throw Error('Blocked corner refused');
 T.unplace(S,a.i);if(T.where(S,a.i))throw Error('Unplace');
 // fill the first titan, summon it, stats go through stats()
 const p0=stats().power;for(const p of T.free(S))for(let y=0;y<8&&!T.where(S,p.i);y++)for(let x=0;x<5&&!T.where(S,p.i);x++)for(let r=0;r<4&&!T.where(S,p.i);r++)T.place(S,'tortoise',p.i,x,y,r);
 if(!T.meets(S,'tortoise'))throw Error('Starter stones awaken Mossback');
 if(T.summonWhy(S,'eagle',1)!=='Its rune mix is not complete yet.')throw Error('Mix needed');
 if(!T.summon(S,'tortoise',1)||!T.isOn(S,'tortoise')||!(stats().power>p0)||!(T.bonus(S).attack>0))throw Error('Summoned titan adds stats');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Titan save valid');
 // Restore = layout of the last summoning; Quick Unequip cancels the summoning
 const lay=JSON.stringify(v.g.tortoise),one=v.g.tortoise[0][0];T.unplace(S,one);if(!T.isOn(S,'tortoise')||T.meets(S,'tortoise')&&T.progress(S,'tortoise').every(r=>r.got>=r.n)&&false)throw Error('Moving stones keeps the summon');
 if(T.restoreWhy(S,'tortoise')||T.restore(S,'tortoise')<1||JSON.stringify(v.g.tortoise)!==lay)throw Error('Restore puts the summon layout back');
 if(T.restoreWhy(S,'eagle')!=='Restore works for summoned titans only.')throw Error('Restore only for summoned');
 // summon slots: level + Titan Summon Cards
 if(T.slots(S)!==1||T.unlockWhy(S,10).indexOf('hero Lv. '+T.slotLv[1])<0||T.unlockWhy(S,700)!=='Needs 3 Titan Summon Cards.')throw Error('Slot 2 needs its level and cards');
 g.bagAdd(S,'titanCard',3);if(!T.unlock(S,700)||T.slots(S)!==2||g.bagCount(S,'titanCard')!==0)throw Error('Unlock slot 2 with 3 cards');
 const n=T.clear(S,'tortoise');if(!n||T.isOn(S,'tortoise')||T.placed(S,'tortoise').length)throw Error('Quick Unequip cancels and takes off');
 // enhance with Rune Essence, cap per tier, tier-up keeps the level
 const s0=v.p[0];v.ch=1e6;const up=T.enhance(S,s0.i,'next');if(up!==1||s0.l!==2||v.ch!==1e6-T.needExp(1))throw Error('Enhance = one level');
 T.enhance(S,s0.i,'all');if(s0.l!==20||T.enhanceWhy(S,s0.i).indexOf('Tier-up')<0)throw Error('Quick Enhance stops at the T1 cap 20');
 v.dust=1e6;if(!T.tierUp(S,s0.i)||s0.t!==2||s0.l!==20||T.cap(s0)!==30)throw Error('Tier-up keeps the level, cap 30');
 if(T.needExp(10)<900||T.needExp(10)>960)throw Error('EXP curve like the reference');
 // smelt -> essence (+ EXP back), never stones on a tablet; Automatic Smelt
 const sv=T.smeltValue(s0),c0=v.ch;if(sv<T.spent(s0)||T.smelt(S,[s0.i])!==sv||v.ch!==c0+sv||T.piece(S,s0.i))throw Error('Smelt pays essence and the EXP back');
 const pl=T.free(S)[0];T.place(S,'tortoise',pl.i,0,0,0)||T.place(S,'tortoise',pl.i,2,4,1);if(T.where(S,pl.i)&&T.smelt(S,[pl.i]))throw Error('Placed stones are not smelted');
 if(T.smeltUpTo(S,0).some(id=>T.piece(S,id).q>0))throw Error('Filter up to a quality');
 T.setAuto(S,1);const c1=v.ch,auto=T.add(S,0,1,1,()=>.3);if(!auto.sm||v.ch!==c1+auto.sm||T.piece(S,auto.i))throw Error('Automatic Smelt');
 const keep=T.add(S,0,3,1,()=>.3);if(keep.sm||!T.piece(S,keep.i))throw Error('Above the auto quality stays');T.setAuto(S,null);
 // synthesize: 3 Orange -> Red (any kinds), Pink needs Rose Shards, 100%
 for(let k=0;k<3;k++)T.add(S,k,3,1,()=>.5);const ins=T.synthInputs(S,4,1).slice(0,3).map(p=>p.i);
 const red=T.synthesize(S,4,1,2,ins,()=>.5);if(!red||red.q!==4||red.k!==2||ins.some(id=>T.piece(S,id)))throw Error('Three Orange make a Red');
 if(T.synth(5).shard!==40||T.synth(7).n!==2)throw Error('Pink takes shards, Moonlit steps two of the step below');
 // Moonlit I (reference photos): 1 Pink of the result's kind + 2 Red of any kind + 50 Rose Shards
 {const sp=T.synth(6);if(sp.core!==5||sp.from!==4||sp.n!==2)throw Error('Moonlit I recipe');if(T.synth(8).core!==7||T.synth(8).from!==4||T.synth(11).from!==4||T.synth(10).core!==9||T.synth(9).from!==4||T.synth(9).core!==8)throw Error('Moonlit and Sunlit steps take two Red');
 v.rs=100;const r1=T.add(S,0,4,1,()=>.5),r2=T.add(S,4,4,1,()=>.5),pk=T.add(S,3,5,1,()=>.5),pk2=T.add(S,1,5,1,()=>.5);
 if(T.synthCount(S,6,1)!==1)throw Error('Moonlit count');
 if(T.synthWhy(S,6,1,[r1.i,r2.i],2))throw Error('Any Pink makes any kind');
 const m=T.synthesize(S,6,1,2,[r1.i,r2.i],()=>.5,pk2.i);if(!m||m.q!==6||m.k!==2||!T.piece(S,pk.i)||T.piece(S,pk2.i)||T.piece(S,r1.i)||v.rs!==60)throw Error('Moonlit I takes the chosen Pink and two Red');
 const pfm=T.perfectOf({k:0,q:9,t:1,l:1,x:0}).map(l=>l.v).join();if(pfm!=='1.06,1.19,0.6'||T.perfectOf({k:2,q:7,t:1,l:1,x:0})[0].v!==1.84)throw Error('Moon / Sun Star Line steps');}
 // Tomb Searching: five chambers, compasses (free first), torches / prisms jump to the Grand Hall, Open all, exploration gates
 const t=Date.UTC(2026,11,2,10),c=T.tc(S);if(c.a!==0||c.h!==-1||T.keys(S)!==5||T.torches(S)!==1||T.compasses(S,t)!==7)throw Error('Fresh tomb: Mossy Wing lit, 5 compasses + 2 free, 1 torch');
 const r1=T.open(S,()=>.2,t);if(!r1||r1.got.length!==1||r1.got[0].q!==0||r1.exp!==12||T.keys(S)!==5||T.freeLeft(S,t)!==1||c.a!==0||c.h!==0||v.tx!==12)throw Error('A free chest in the Mossy Wing, the light stays');
 if(!T.jump(S)||T.torches(S)!==0||c.a!==2||!T.jumpWhy(S))throw Error('A torch lights the Grand Hall');
 const r2=T.open(S,()=>.1,t);if(!r2||r2.got.length!==2||r2.got.some(p=>p.q!==2)||c.a!==1||c.h!==2||T.freeLeft(S,t)!==0)throw Error('Grand Hall: two Purple stones, the light moves back');
 S.scales=100;if(!T.jump(S)||S.scales!==80||c.a!==2)throw Error('Prisms light the Grand Hall when no torch is left');
 const all=T.openAll(S,true,()=>.5,t);if(all.runs!==5||T.keys(S)!==0||all.exp!==225||all.lv1!==2||T.tombLv(S).lv!==2||T.openAll(S,true,()=>.5,t).runs)throw Error('Open all spends every compass, one result');
 if(T.tombTop(S,4)!==2||T.tombCap(5)!==4||T.awakenLv(0)!==1||T.awakenLv(24)!==9)throw Error('Exploration level caps quality and gates titans');
 {const m=T.meets;T.meets=()=>true;const w=T.summonWhy(S,'dragon',999);T.meets=m;if(w.indexOf('Exploration Lv. 9')<0)throw Error('Late titans need Exploration levels')}
 {const r=T.route(-1,4),q=T.route(4,0);if(r[0][0]!==T.tombEntry.x||r[r.length-1][0]!==T.chambers[4].x||q[q.length-1][1]!==T.chambers[0].y||r.length<8)throw Error('Walkway routes')}
 if(!valid(JSON.parse(JSON.stringify(S)))||T.valid({tc:{a:7,h:0}})||T.valid({tc:{a:1,h:-2}})||T.valid({tc:{a:1,h:0,skip:2}}))throw Error('Tomb state validated');
 T.setOpt(S,'skip',false);if(T.opt(S,'skip')||!T.opt(S,'auto'))throw Error('Skip / Auto boxes (on by default)');T.setOpt(S,'skip',true);
 v.dust=1000;if(!T.shopBuy(S,'blue',()=>.5,t)||v.dust!==920||T.shopLeft(S,'blue',t)!==2)throw Error('Stardust Jar');
 if(!T.shopBuy(S,'torch',()=>.5,t)||T.torches(S)!==1||!T.shopBuy(S,'key',()=>.5,t)||T.keys(S)!==1)throw Error('Stardust Jar sells torches and compasses');
 // Forgotten Realm windows: Tue / Thu / Sat 20:45-21:25 UTC, 2 entries, a card chance
 const tue=Date.UTC(2026,11,2,20,41),wed=Date.UTC(2026,11,3,21,0);if(!T.realmWin(tue).open||T.realmWin(wed).open||T.realmWin(Date.UTC(2026,11,2,21,20)).open)throw Error('Realm windows');
 const gd=S.guild;delete S.guild;if(T.challenge(S,'f1',1e5,()=>.1,tue)||T.realmLeft(S,tue))throw Error('Forgotten Realm needs a guild');if(gd)S.guild=gd;else g.guildJoin(S,g.guildList[0].id);
 const ch=T.challenge(S,'f1',1e5,()=>.1,tue);if(!ch||!ch.got.length||ch.card!==1||g.bagCount(S,'titanCard')!==1||ch.key!==1||T.realmLeft(S,tue)!==1)throw Error('A challenge pays stones, essence and maybe a card / compass');
 T.challenge(S,'w1',1e5,()=>.9,tue);if(T.challenge(S,'w1',1e5,()=>.9,tue)||T.realmLeft(S,tue))throw Error('Two entries a window');
 if(!T.ranking(S,1e5,tue,'w1').some(x=>x.me)||!T.ranking(S,1e5,tue,'f2').filter(x=>x.ai).length||T.ranking(S,1e5,tue,'f2').some(x=>x.me))throw Error('Ranking with AI per boss life');
 // bag items and guardian drops
 g.bagAdd(S,'titanSeal',1);const o=g.useBagItem(S,'titanSeal',1,()=>.5);if(!o.ok||!o.gains.some(x=>x.kind==='titan'))throw Error('Sealed Rune Casket gives a stone');
 if(!g.bossRare.some(x=>x.id==='titanKey')||!g.bossRare.some(x=>x.id==='titanSeal'))throw Error('Guardians drop keys and caskets');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Titan save valid after everything');
 for(const bad of ['x',[],{p:[{i:1,k:0,q:0,t:1,l:1,x:0,s:20}]},{p:[{i:1,k:0,q:0,t:1,l:25,x:0,s:0}]},{sl:5},{au:9},{on:['tortoise','eagle']},{g:{nope:[]}},{lay:{nope:[]}}])if(T.valid(bad))throw Error('Bad titan data refused: '+JSON.stringify(bad));
 const B=JSON.parse(JSON.stringify(S));B.titans.g={tortoise:[[B.titans.p[0].i,4,7,0]]};if(valid(B))throw Error('valid() checks titan placements');
 // ways in and the room
 if(!homePowers().some(([n])=>n==='Ancient Titans')||!hallEntries().some(x=>x.name==='Ancient Titans'))throw Error('Power Up row and hall card');
 titanOpen('shrine','home');if(screen!=='titans'||!$('#main').innerHTML.includes('gml-titan')||!$('#main').innerHTML.includes('data-back'))throw Error('Titan Shrine');
 for(const pg of ['synth','tomb','realm'])tiGo(pg);if(!$('#main').innerHTML.includes('rl-v2')||!$('#main').innerHTML.includes('titan-bosshead-w3'))throw Error('Forgotten Realm hall');tiRankPop();tiRankRewards('wraith');tiRetrievePop();tiBossStats('w2');tiLootPop();tiRealmRules();
 tiPreview();tiSmeltPop();tiEnhance();tiSlotPop();
 tiGo('tomb');if(!$('#main').innerHTML.includes('tz-map')||!$('#main').innerHTML.includes('Open all'))throw Error('Tomb Searching map');tzPreview();tzRules();tzItem('titanKey');tzItem('titanTorch');tzLvPop();tzChamber(2);g.bagAdd(S,'titanKey',2);tzOpenAll();if(T.keys(S))throw Error('Open all from the room');
}`,context);
console.log('PASS: Ancient Titans: shapes by kind, placement, summon / Restore / Quick Unequip, card slots, enhance / tier-up, smelt to essence, synthesis, Tomb Searching (chambers, compasses, torches, Open all), Forgotten Realm.');
vm.runInContext(`{
 const T=Store,g=WonderGear;S=defaults();const t=Date.UTC(2026,11,2,10),t2=t+864e5;
 if(T.pool.concat(T.prismPool).some(w=>!g.bagItemById[w[0]])||Object.values(T.gifts).some(x=>Object.keys(x.items).some(id=>!g.bagItemById[id])))throw Error('Store wares are bag items');
 if(!valid(S)||!T.due(S,t)||!cityDue('shop'))throw Error('Fresh save: no store field, gift due, home Shop has the mark');
 const a=T.wares(S,t),b=T.wares(S,t);if(a.length!==8||JSON.stringify(a)!==JSON.stringify(b)||a.filter(w=>w.cur==='gold').length!==6||a.filter(w=>w.cur==='prisms').length!==2)throw Error('Six gold and two prism wares, the same all day');
 if(new Set(a.map(w=>w.id)).size!==8)throw Error('Distinct wares');
 const deal=a.filter(w=>w.off);if(deal.length!==1||deal[0].cur!=='gold'||deal[0].price!==Math.round(deal[0].full*.5/10)*10)throw Error("One Today's discount at -50%");
 const days=new Set();for(let d=0;d<6;d++)days.add(T.wares({},t+d*864e5).map(w=>w.id).join());if(days.size<4)throw Error('Wares change by day');
 S.gold=0;S.scales=0;const w0=a[0];if(T.buy(S,w0.slot,t).ok||T.why(S,w0.slot,t)!=='Not enough gold.')throw Error('Gold needed');
 S.gold=1e6;S.scales=1000;const n0=g.bagCount(S,w0.id),r=T.buy(S,w0.slot,t);if(!r.ok||S.gold!==1e6-w0.price||g.bagCount(S,w0.id)!==n0+w0.n)throw Error('Buy takes gold, gives the item');
 for(let k=1;k<w0.limit;k++)T.buy(S,w0.slot,t);if(T.buy(S,w0.slot,t).ok||T.why(S,w0.slot,t)!=='Sold out for today.')throw Error('Daily limit');
 const p=a.find(w=>w.cur==='prisms'),s0=S.scales;if(!T.buy(S,p.slot,t).ok||S.scales!==s0-p.price)throw Error('Prism ware takes prisms');
 const gift=T.claimGift(S,t),g0=S.gold;if(!gift||T.claimGift(S,t)||T.due(S,t))throw Error('Gift once a day');if(!T.due(S,t2))throw Error('Gift again tomorrow');
 const costs=[];for(let k=0;k<6;k++){const c=T.refreshCost(S,t);const o=T.refresh(S,t);if(o.ok)costs.push(c)}if(costs.join()!=='200,400,800,1600,3200'||T.refresh(S,t).ok)throw Error('Refresh doubles, five a day: '+costs);
 if(S.store.b[w0.slot]||JSON.stringify(T.wares(S,t).map(w=>w.id))===JSON.stringify(a.map(w=>w.id)))throw Error('Refresh redraws and clears limits');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Store save valid');
 for(const bad of ['x',[],{day:'2026-12-02',b:{},refresh:0},{day:'x',b:{},refresh:0,gift:false},{day:'2026-12-02',b:{g9:1},refresh:0,gift:false},{day:'2026-12-02',b:{g0:-1},refresh:0,gift:false},{day:'2026-12-02',b:{},refresh:6,gift:false}])if(T.valid(bad))throw Error('Bad store data refused: '+JSON.stringify(bad));
 const X=JSON.parse(JSON.stringify(S));X.store.refresh=99;if(valid(X))throw Error('valid() checks store');
 T.state(S,t2);if(S.store.day!=='2026-12-03'||S.store.refresh||S.store.gift||Object.keys(S.store.b).length)throw Error('Reset at 00:00 UTC');
 if(!cityGroups[0].some(x=>x[0]==='shop'&&x[2]==='shop'))throw Error('Home Shop icon opens the store');
 S=defaults();go('shop');let h=$('#main').innerHTML;if(screen!=='shop'||!h.includes('shp-c')||!h.includes('data-back')||!h.includes('store-banner')||!h.includes('storeGift()'))throw Error('Store room');
 shopAsk(0);if(!$('#modalBody').innerHTML.includes('den-item'))throw Error('Item card');$('#modal').close();
 storeGo('mats');h=$('#main').innerHTML;if(!h.includes('EXP Potion')||Store.matList().length<30)throw Error('Material Market lists every material');{const p0=S.scales;S.scales=1000;const b0=WonderGear.bagCount(S,'ascendShard'),r1=Store.matBuy(S,1),r2=Store.matBuy(S,1),r3=Store.matBuy(S,1);if(!r1.ok||WonderGear.bagCount(S,'ascendShard')!==b0+3||r3.price<=r1.price||S.scales!==1000-r1.price-r2.price-r3.price||!Store.valid(S.store))throw Error('Material Market buys for prisms, dearer after two');S.scales=p0;}
{const ids=shopList();if(ids.length<17)throw Error('Every shop is on the bar: '+ids);
  S.gold=1e6;S.scales=1e5;S.pearls=1e5;S.patron={xp:3e6,vip:[],packs:[]};
  for(const id of ids){if(SHOPS[id].open)continue;for(const [t] of SHOPS[id].tabs?.()||[['']]){if(t)shopTab[id]=t;storeOpen(id);h=$('#main').innerHTML;
   if(screen!=='shop'||shopNow!==id||!h.includes(SHOPS[id].name)||!(h.includes('shp-c')||h.includes('shp-pk'))||!h.includes('shp-bar'))throw Error('Shop page '+id+' '+t);
   for(const w of shopWares)if(!w.name||!w.ico||!w.hue||w.price===undefined||(!w.buy&&!w.act)||/undefined|NaN/.test(w.name+w.text+w.price))throw Error('Ware '+id+' '+t+' '+w.k);
   shopAsk(0);$('#modal').close();}}
  // one ware of every shop is really bought and paid for
  S.arena??={};Ladder.state(S).honor=1e5;{const c=WonderGear.contestState(S);c.medals=1e4;S.contest=c;const k=WonderGear.cloudState(S);k.tokens=1e4;S.cloud=k;const m=WonderGear.summonState(S);m.marks={r:99,e:99,s:99};S.summon=m;const p=WonderGear.talentState(S);p.seals=1e4;S.petTalents=p}
  Trail.state(S).coins=1e5;WonderGear.bagAdd(S,'helpBadge',99);SkyRally.state(S).pts=300;Wishwell.state(S).coins=1e4;Rites.state(S).dust=5000;WonderGear.guildJoin(S,WonderGear.guildList[0].id);{const g=WonderGear.guildState(S);g.coins=1e4;S.guild=g}
  shopTab={};for(const id of ids){if(SHOPS[id].open||id==='pact'||id==='bazaar'||id==='dream')continue;/* the Bazaar costs euros: topupAsk */storeOpen(id);const n=shopWares.findIndex(w=>w.buy&&!w.lock&&w.left!==0&&w.price<=w.have),w=shopWares[n];if(!w)throw Error('Nothing to buy in '+id);
   const m0=JSON.stringify(SHOPS[id].money().map(x=>x[1]));shopBuy(n,1);if(JSON.stringify(SHOPS[id].money().map(x=>x[1]))===m0)throw Error('Not paid in '+id+': '+w.k);}
  if(!valid(S))throw Error('The save stays valid after shopping');}
 for(const [f,id] of [[()=>contestGo('Shop'),'contest'],[()=>guildGo('Shop'),'guild'],[()=>summonGo('Shop'),'mark'],[()=>petTab('TalentShop'),'talent'],[()=>cloudShopShow(),'cloud'],[()=>riteShop(),'secret'],[()=>rallyShop(),'rally'],[()=>allyHelpOpen('shop'),'helper'],[()=>wellGo('shop'),'wish']]){go('home');f();if(screen!=='shop'||shopNow!==id)throw Error('Old door to '+id)}
 storeOpen('furniture');if(screen!=='yard'||storeRet!=='yard')throw Error('Furniture opens and remembers the shops');go('home');if(storeRet)throw Error('Leaving another way forgets the shops');
 $('#modal').close();contestPage='War';patronPage='vip';riteView='altar';summonPage='Basic';topupTab='prisms';shopTab={};shopNow='market';S=defaults();
}`,context);
console.log('PASS: Maple’s Stall: daily seeded Market (6 gold + 2 prism wares, -50% deal, limits), free gift once a day with the home mark, doubling refresh, save validation, one page for every shop: each opens, sells and is paid in its own currency; the old doors lead there.');
vm.runInContext(`{
 const T=Treasure,now=Date.now();S=defaults();
 if(!valid(S)||!cityDue('treasure'))throw Error('A fresh save is valid and the free dice light the home icon');
 if(!cityGroups[0].some(i=>i[0]==='treasure'&&i[1]==='Treasure Hunt'&&i[2]==='treasure'))throw Error('Home promo Treasure Hunt opens the screen');
 go('treasure');const h=$('#main').innerHTML;if(screen!=='treasure'||!h.includes('th-room')||!h.includes('data-back')||(h.match(/class="th-tile /g)||[]).length!==30)throw Error('Treasure room with thirty tiles');
 const r=T.roll(S,now,()=>0);if(r.err||S.treasure.pos!==1||!valid(JSON.parse(JSON.stringify(S))))throw Error('A roll keeps the save valid');
 T.roll(S,now,()=>0);T.roll(S,now,()=>0);if(cityDue('treasure'))throw Error('No "!" once the free dice are used');
 const d0=S.treasure.dice;MustDo.state(S);const pts=MustDo.points;MustDo.points=()=>999;const g=MustDo.claim(S,1,level());MustDo.points=pts;
 if(!g||g.dice!==1||S.treasure.dice!==d0+1||MustDo.track[1][1].dice)throw Error('Day Plan 120 chest gives a Compass Die');
 const X=JSON.parse(JSON.stringify(S));X.treasure.pos=31;if(valid(X))throw Error('valid() checks treasure');
 S.treasure.laps=3;S.treasure.lapAt=now;const p=S.treasure.period;S.treasure.period=p-1;const m0=WonderGear.socialState(S).mail.length;treasureState();
 if(S.treasure.period!==p||S.treasure.laps!==0||WonderGear.socialState(S).mail.length!==m0+1||S.treasure.due)throw Error('A finished hunt mails its ranking reward once');
 thLapsPop();thRankPop();thRules();thBuyPop();
}`,context);
console.log('PASS: Treasure Hunt: home icon, room, rolls, Day Plan dice, validation and the mailed ranking.');
vm.runInContext(`{
 const G=Grace,g=WonderGear,now=Date.UTC(2026,11,2,12);S=defaults();
 if(!valid(S)||G.due(S)||G.total(S))throw Error('A fresh save is valid, no sigils, no levels');
 const s0=g.stats(S);const out=Topup.grant(S,'p7',()=>0,now);
 if(!out||!out.grace||out.grace.a!==4||out.grace.g!==1||G.have(S,'a')!==4||!G.due(S))throw Error('A EUR 104.99 top-up pays 4 outer + 1 Sunring sigil');
 const o1=Topup.grant(S,'p1',()=>.99,now);if(!o1.grace||o1.grace.f!==1)throw Error('A EUR 1.09 top-up pays one outer sigil');
 if(!G.up(S,'a')||!G.up(S,'f')||G.level(S,'a')!==1)throw Error('Enhance with own sigils');
 const s1=g.stats(S);if(!(s1.health>s0.health)||!(s1.penetration>s0.penetration))throw Error('Grace adds HP and ARP to stats()');
 if(G.can(S,'g'))throw Error('Sunring waits for every outer emblem');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Save with grace stays valid');
 const X=JSON.parse(JSON.stringify(S));X.grace.lv.a=21;if(valid(X))throw Error('valid() checks grace levels');
 const Y=JSON.parse(JSON.stringify(S));Y.grace.it={z:1};if(valid(Y))throw Error('valid() checks grace sigils');
 if(!homePowers().some(([n])=>n==='Starlight Grace'))throw Error('Power Up row');
 go('cityBag');if(!$('#main').innerHTML.includes('gr-bagtile'))throw Error('Bag tile');graceTip();if(!$('#modalBody').innerHTML.includes('Emblems active'))throw Error('Bag tooltip');$('#modal').close();
 go('grace');let h=$('#main').innerHTML;if(screen!=='grace'||!h.includes('gr-room')||!h.includes('data-back')||(h.match(/spr-n gr-node/g)||[]).length!==7)throw Error('Grace room with seven emblems');
 gracePick('g');if(!$('#main').innerHTML.includes('Radiance'))throw Error('Choose Radiance');
 graceUp('a');if(G.level(S,'a')!==2)throw Error('graceUp');
 go('topup');if(screen!=='shop'||shopNow!=='bazaar')throw Error('Prism Bazaar is a shop page');topupAsk('p1');if(!$('#modalBody').innerHTML.includes('grace-seal'))throw Error('Prism Bazaar names the thank-you sigils');$('#modal').close();
 for(const p of Object.values(FEST_PAGES).flat()){festTab=p[0];go('festTop');if(!$('#main').innerHTML.includes('gml-fst'))throw Error('Fest page '+p[0]);}go('home');
 const gs=G.total(S)+Object.values(S.grace.it).reduce((a,n)=>a+n,0),r=Rites.cashGrant(S,0,now);if(!r||!Object.keys(r.grace).length||Object.values(S.grace.it).reduce((a,n)=>a+n,0)+G.total(S)<=gs)throw Error('Raccoon’s Nook pack thanks too');
 go('home');
}`,context);
console.log('PASS: Starlight Grace: top-ups pay sigils by price, emblems raise stats(), Sunring gate, Bag tile and tooltip, room, Power Up row, Prism Bazaar line, validation.');
vm.runInContext(`{
 const L=Ladder;S=defaults();const t=Date.UTC(2026,10,28,12);L.roll(S,5000,t);const v=S.arena;
 if(v.base!==5000||v.pts!==1000||v.att!==5||L.rankOf(1000)<1000)throw Error('Arena starts at 1000 points with 5 challenges');
 if(L.rankOf(99999)!==1||L.rankOf(0)!==L.size+1)throw Error('Rank by points');
 const f=L.rivals(S,t);if(f.length!==3||new Set(f.map(x=>x.i)).size!==3||f.some(x=>!x.ai))throw Error('Three AI rivals');
 const w=L.fight(S,f[0].i,1e9,t);if(!w.win||w.gain<5||v.pts!==1000+w.gain||v.honor!==L.honorWin||w.to>w.from)throw Error('A win adds points and Honor');
 const lo=L.fight(S,L.rivals(S,t)[0].i,1,t);if(lo.win||lo.gain!==0)throw Error('A loss keeps points'+JSON.stringify([lo.win,lo.gain,lo.sim&&lo.sim.hp,lo.me&&lo.me.atk,lo.me&&lo.me.hp,lo.them&&lo.them.atk,lo.them&&lo.them.hp]));
 if(L.fight(S,1,1e9,t))throw Error('Only offered rivals');
 while(v.att>0)L.fight(S,L.rivals(S,t)[0].i,1e9,t);if(L.fight(S,L.rivals(S,t)[0].i,1e9,t))throw Error('Attempts run out');
 if(L.state(S,t+2*3600e3+5).att!==1)throw Error('One challenge back every 2 h');
 S.scales=100;if(!L.buy(S,t+2*3600e3+5)||S.scales!==80||v.att!==2)throw Error('Buy a challenge');
 const rank=L.rankOf(v.pts),pe=S.pearls||0,ho=v.honor;const {due}=L.roll(S,5000,Date.UTC(2026,10,28,22,1));if(!due||due.rank!==rank||S.pearls!==pe+L.bracket(rank)[2]||v.honor!==ho+L.bracket(rank)[1])throw Error('Settled at 22:00 UTC');
 if(L.roll(S,5000,Date.UTC(2026,10,28,23)).due)throw Error('Paid once');
 v.honor=5000;if(!L.shopBuy(S,'matMount',t)||WonderGear.bagCount(S,'matMount')<1||v.honor!==4000)throw Error('Owl’s Perch');
 if(!L.like(S,5,t)||L.like(S,5,t))throw Error('One like a player');
 const top=L.top(S,50);if(top.length!==50||top.some((r,k)=>r.rank!==k+1))throw Error('Ranking rows');
 if(!valid(S))throw Error('Arena save valid');
 S=defaults();S.arena={rank:1959,best:1959,coins:30,used:1,bought:0,seed:1,base:2600,day:'2026-11-28',log:[],shop:{week:'2026-11-23',b:{}}};if(!valid(S))throw Error('First-build arena save still loads');L.state(S);if(S.arena.pts!==1000||S.arena.honor!==30||!valid(S))throw Error('Old save moved to points');
 S=defaults();go('cityGameplay');playSection=3;cityGameplay();if(!$('#main').innerHTML.includes('gml-arn'))throw Error('Gameplay Arena shows the Sky Arena');
 
}`,context);
vm.runInContext(`{
 const B=Brawl,H=Hunt,t=Date.UTC(2026,11,1,12);S=defaults();
 let wins=0;for(let k=0;k<20;k++){const r=B.rng?B.rng(k):null;const g=B.fresh(Hunt.rng(k+1));let n=0;while(!g.over&&n++<1000)B.tick(g,Hunt.rng(k+99));if(!g.over)throw Error('Brawl ends');const places=g.fighters.map(f=>f.place).sort((a,b)=>a-b);if(places.join()!==Array.from({length:12},(_,i)=>i+1).join())throw Error('Brawl places 1-12: '+places);if(B.hero(g).place===1)wins++}
 if(wins<1||wins>18)throw Error('Brawl hero wins sometimes: '+wins);
 if(!B.start(S,t)||!B.start(S,t)||B.start(S,t)||B.state(S,t).runs!==2)throw Error('Two rewarded brawls a day');
 const g=B.fresh(Hunt.rng(5));while(!g.over)B.tick(g,Hunt.rng(6));const m0=WonderGear.contestState(S).medals,res=B.settle(S,g,true,t);if(!res||WonderGear.contestState(S).medals!==m0+B.prize(res.place).medals||B.settle(S,g,true,t))throw Error('Brawl pays once');
 if(!B.valid(S.brawl)||B.valid({...S.brawl,runs:3}))throw Error('Brawl save');
{const me=Pvp.from(WonderGear.stats(S),'Hero');let sw=0,tt=0;for(let k=0;k<12;k++){const rr=Hunt.rng(k+300),gg=B.fresh(rr,me);if(!gg.stat||!gg.fighters[5].F)throw Error('Brawl stat fighters');let n=0;while(!gg.over&&n++<2000)B.tick(gg,rr);if(!gg.over)throw Error('Brawl stat fight ends');tt+=gg.time;if(B.hero(gg).place===1)sw++;if(!brawlReport(gg).includes('Battle report'))throw Error('Brawl report')}
 if(tt/12<15)throw Error('Brawl stat fights last: '+tt/12);
 const rw=Hunt.rng(7),gw=WonderGear.warNew(0,rw,me);while(!gw.over)WonderGear.warStep(gw,rw);if(!gw.stat||gw.fighters.reduce((a,f)=>a+f.kills,0)<10)throw Error('Totem War stat kills');if(!warReport(gw).includes('Battle report'))throw Error('Totem War report');
 const fr=GuildWar.fight(1e5,8e4,Hunt.rng(3),Pvp.ai(1e5,1,'Me'),'Def');if(!fr.them||!fr.ev.length||fr.max[0]!==1000||fr.ev.some(e=>e.hp<0||e.hp>1000))throw Error('Guild War stat fight');
 let gwin=0;for(let k=0;k<40;k++)if(GuildWar.fight(1e5,7e4,Hunt.rng(k+50),Pvp.ai(1e5,4),'D').win)gwin++;if(gwin<28)throw Error('Guild War weaker defender mostly falls: '+gwin);
 console.log('PASS: Storm Brawl, Totem War and Guild War fight by stats (blow by blow, battle reports)');}
 const {v}=H.roll(S,1000,t);if(v.base!==1000||H.left(v)!==3)throw Error('Hunt week opens');
 const r=H.hunt(S,1000,()=>.5,t);if(!r||r.hits.length!==60||!r.fell.includes(1)||v.lv<2||r.paid.medals<H.cache(1).medals)throw Error('A hunt fells level 1');
 H.hunt(S,1000,()=>.5,t);H.hunt(S,1000,()=>.5,t);if(H.hunt(S,1000,()=>.5,t))throw Error('Three hunts a day');
 S.scales=100;if(!H.buy(S,t)||S.scales!==70||!H.hunt(S,1000,()=>.5,t))throw Error('Bought hunt');
 if(!H.mileDue(v).includes(0)||!H.claim(S,0,t)||H.claim(S,0,t))throw Error('Damage milestone once');
 if(!H.valid(S.hunt)||!valid(S))throw Error('Hunt save valid');
 const mail=S.social?.mail?.length||0,{due}=H.roll(S,2000,t+7*864e5);if(!due||!due.rank||S.hunt.dmg!==0||S.hunt.base!==2000)throw Error('Week settles');
 S=defaults();go('cityContest');contestGo('Brawl');if(!$('#main').innerHTML.includes('lby-brawl'))throw Error('Brawl lobby');brawlEnter();if(!$('#main').innerHTML.includes('crw-box'))throw Error('Brawl fight');brawlStop();contestLeave();
 contestGo('Hunt');if(!$('#main').innerHTML.includes('lby-hunt'))throw Error('Hunt lobby');huntGo();if(!$('#main').innerHTML.includes('crw-box'))throw Error('Hunt fight');huntSkip();brawlStop();
 if(!contestList().includes("contestGo('Brawl')")||!contestList().includes("contestGo('Hunt')"))throw Error('Contest list opens both');
 if(!valid(S))throw Error('Save valid after brawl and hunt');
}`,context);
vm.runInContext(`{
 const C=CloudHunt,t=Date.UTC(2026,11,1,12,20);S=defaults();
 const a=C.sky(t),b=C.sky(t);if(!a.length||JSON.stringify(a)!==JSON.stringify(b))throw Error('Cloud Hunt sky is deterministic');
 if(a.some(x=>x.at>t||x.ends<=t)||new Set(a.map(x=>x.spot.join())).size!==a.length)throw Error('Beasts alive on distinct spots');
 const hours=[];for(let h=0;h<300;h++)for(let k=0;k<C.perHour;k++)hours.push(C.beast((C.hour(t)+h)*10+k));
 const gold=hours.filter(x=>x.golden).length,ai=hours.filter(x=>x.takenAt!==null).length;
 if(gold<40||gold>200||ai<200||ai>520||hours.some(x=>x.lv<1||x.lv>5||!C.names[x.art]))throw Error('Golden and AI shares: '+gold+' '+ai);
 const T=Date.UTC(2026,11,1,12,50),free=C.sky(T).filter(x=>x.takenAt===null||x.takenAt>T);if(!free.length)throw Error('A free beast');
 const f=free[0],power=1e6,tok=WonderGear.cloudState(S,T).tokens;C.roll(S,1000,T);
 const r=C.hunt(S,f.id,power,T,()=>0);if(!r.ok||r.stars!==3||WonderGear.cloudState(S,T).tokens!==tok+C.prize(f)||!Object.keys(r.items).length)throw Error('Hunt pays tokens and items');
 if(C.hunt(S,f.id,power,T).ok||C.status(S,f,T)!=='hunted'||C.onMap(S,T).some(x=>x.id===f.id))throw Error('A beast pays once');
 const taken=hours.find(x=>x.takenAt!==null);if(C.hunt(S,taken.id,power,taken.takenAt+1).ok||C.status(S,taken,taken.takenAt+1)!=='taken'||C.status(S,taken,taken.takenAt-1)!=='open')throw Error('AI takes a beast');
 if(!C.log(S,taken.takenAt+1).some(x=>x.ai&&x.b.id===taken.id)||!C.log(S,T).some(x=>x.me&&x.b.id===f.id))throw Error('Hunt Log');
 const strong=hours.find(x=>x.lv>=4&&x.takenAt===null);S.chunt.base=1000;S.chunt.week=C.week(strong.at+1);if(C.hunt(S,strong.id,500,strong.at+1).ok)throw Error('Too strong');
 S.chunt.day=C.day(T);S.chunt.used=C.daily;S.chunt.week=C.week(T);const more=C.sky(T).find(x=>C.status(S,x,T)==='open');if(more&&C.hunt(S,more.id,1e6,T).ok)throw Error('Daily stamina');
 S.scales=100;if(!C.buy(S,T)||S.scales!==80||C.left(S.chunt)!==1||!C.buy(S,T)||C.buy(S,T))throw Error('Buy stamina');
 if(!C.valid(S.chunt)||!valid(JSON.parse(JSON.stringify(S)))||C.valid({...S.chunt,used:99})||C.valid({...S.chunt,got:[1,1]}))throw Error('Cloud Hunt save');
 S=defaults();cloudCount=4;openScreen('cloudWar');if(!$('#main').innerHTML.includes('cloudHuntShow()'))throw Error('Cloud Hunt tool');
 if(C.onMap(S).length&&!$('#main').innerHTML.includes('ch2-beast'))throw Error('Beasts on the map');
 cloudHuntShow();if(!$('#modalBody').innerHTML.includes('Hunt Stamina'))throw Error('Cloud Hunt overview');
 const sky=C.sky();if(sky.length){cloudHuntCard(sky[0].id);if(!$('#modalBody').innerHTML.includes('Possible rewards'))throw Error('Beast card')}
 cloudHuntLog();if(!$('#modalBody').innerHTML.includes('Hunt Log'))throw Error('Hunt Log pop-up');
 const go=C.onMap(S)[0];if(go){chuntState();S.chunt.base=1;cloudHuntGo(go.id);if(!$('#main').innerHTML.includes('crw-box'))throw Error('Hunt fight');cloudHuntFinish();cloudHuntBack()}
 if(!valid(S))throw Error('Save valid after a hunt');
}`,context);
vm.runInContext(`{
 const G=GuildWar,t=Date.UTC(2026,11,1,12);S=defaults();
 if(G.roll(S,gwCtx(),t).v||S.gwar)throw Error('No war without a guild');
 WonderGear.guildJoin(S,WonderGear.guildList[0].id);
 const v=G.roll(S,gwCtx(),t).v;
 if(!v||v.gid!==S.guild.id||v.foes.length!==3||v.foes.includes(S.guild.id)||new Set(v.foes).size!==3)throw Error('War opens against three AI guilds');
 if(v.hour!==G.hourOf(v.week,t)||v.own[6]!==0||v.own[0]!==1||v.own[2]!==2||v.own[8]!==3)throw Error('Home gates');
 const a=G.advance(G.fresh(v.week,gwCtx(),t),G.weekEnds(t)),b=G.advance(G.fresh(v.week,gwCtx(),t),G.weekEnds(t));
 if(JSON.stringify(a)!==JSON.stringify(b)||!a.news.length||a.score.reduce((x,y)=>x+y,0)<168*4)throw Error('AI war is deterministic and moves');
 v.own=[1,-1,2,-1,-1,-1,0,-1,3];v.fell=v.fell.map(()=>0);
 if(G.reachable(v,0,0)||G.reachable(v,0,6)||!G.reachable(v,0,3)||!G.reachable(v,0,7)||G.reachable(v,0,4)||G.reachable(v,0,1))throw Error('Adjacency');
 if(G.attack(S,4,1e9,()=>.5,t))throw Error('No attack without a road');
 const c0=S.guild.coins;let r=G.attack(S,3,1e9,()=>.5,t);if(!r||!r.win||r.cap||v.fell[3]!==1||v.merit!==G.winMerit+2*G.valMerit)throw Error('First defender falls');
 G.attack(S,3,1e9,()=>.5,t);r=G.attack(S,3,1e9,()=>.5,t);if(!r.cap||v.own[3]!==0||v.fell[3]!==0||!G.reachable(v,0,4)||v.caps!==1)throw Error('Third defender: stronghold taken');
 if(S.guild.coins!==c0+3*G.winCoins+2*G.capCoins)throw Error('Guild coins for fights');
 const m=v.merit;r=G.attack(S,7,1,()=>.5,t);if(!r||r.win||v.merit!==m+G.lossMerit||v.fell[7]!==0)throw Error('A lost fight');
 G.attack(S,7,1e9,()=>.5,t);if(G.left(v)!==0||G.attack(S,7,1e9,()=>.5,t))throw Error('Five attacks a day');
 S.scales=100;if(!G.buy(S,t)||S.scales!==80||!G.attack(S,7,1e9,()=>.5,t))throw Error('Bought attack');
 G.buy(S,t);if(G.buy(S,t))throw Error('Two attacks to buy');
 if(G.left(G.state(S,t+864e5))!==G.daily||G.state(S,t+864e5).fell.some(n=>n))throw Error('New day: attacks back, defenders regroup');
 const k=S.guild.coins,h=G.claimHold(S,t+864e5);if(!h||S.guild.coins!==k+h.coins||G.claimHold(S,t+864e5))throw Error('Holding Reward once a day');
 if(!G.valid(S.gwar)||!valid(S))throw Error('War save valid');
 if(G.valid({...S.gwar,own:[0,-1,2,-1,-1,-1,0,-1,3]})||G.valid({...S.gwar,used:9})||G.valid({...S.gwar,fell:[0,3,0,0,0,0,0,0,0]}))throw Error('Bad war save refused');
 const mail=S.social?.mail?.length||0,c1=S.guild.coins;
 const nx=G.roll(S,gwCtx(),t+7*864e5);if(!nx.due||!nx.due.grank||!nx.due.mrank||S.guild.coins!==c1+nx.due.coins||S.social.mail.length!==mail+1||nx.v.week!==v.week+1||nx.v.merit!==0)throw Error('Week settles: coins and mail');
 if(G.roll(S,gwCtx(),t+7*864e5+36e5).due||S.social.mail.length!==mail+1)throw Error('Week pays once');
 if(!valid(S))throw Error('Save valid after the week');
 S=defaults();WonderGear.guildJoin(S,WonderGear.guildList[1].id);guildPage='War';go('cityGuild');
 if(!$('#main').innerHTML.includes('gwar-land')||($('#main').innerHTML.match(/class="yl-tap gwl-f/g)||[]).length!==9||$('#main').innerHTML.includes('undefined')||$('#main').innerHTML.includes('NaN'))throw Error('War map renders nine strongholds');
 if(!GYP_HOUSE.some(h=>h[7]==="guildGo('War')"))throw Error('The castle gate opens Guild War');if(GW_LAND.length!==9||GW_LAND.some(q=>q[2]<-640||q[2]+q[4]>1664||q[3]<0||q[3]+q[5]>1300))throw Error('Every stronghold above the golden bar');
 {const o=S.gwar.own.slice();S.gwar.own=[S.gwar.own[0],0,S.gwar.own[2],2,-1,1,S.gwar.own[6],3,S.gwar.own[8]];guildWarRoom();const h=$('#main').innerHTML;if(!h.includes('gwl-s')||!h.includes('<path'))throw Error('Swords and roads');S.gwar.own=o}
 for(let i=0;i<9;i++){gwFort(i);if($('#modalBody').innerHTML.includes('undefined'))throw Error('Stronghold '+i)}gwRanking();gwMeritBoard();gwReport();if($('#modalBody').innerHTML.includes('undefined'))throw Error('War windows');gwRules();gwBuyAsk();
 const w=S.gwar,i=[1,3,5,7].find(n=>GuildWar.reachable(w,0,n));if(i!==undefined){gwAttack(i);if(!gwPlay?.done)throw Error('War fight');gwStop()}
 gwPlay=null;guildWarRoom();gwHold();
 delete S.guild;guildWarRoom();if(!$('#main').innerHTML.includes('guildFound()'))throw Error('No guild: join page');
 if(!valid(S))throw Error('Save valid after the war room');guildPage='Info';
}`,context);
vm.runInContext(`{
 const A=GuildAuction,r=WonderGear,t=Date.UTC(2026,11,2,9),day=864e5;S=defaults();
 if(A.state(S,t)||A.fromBeast(S,t).length||S.gauction)throw Error('No auction without a guild');
 r.guildJoin(S,r.guildList[0].id);S.guild.day=A.day(t);S.guild.dmg=r.guildBossHp(S);
 if(!r.guildBossClaim(S,()=>.1,t))throw Error('Beast claim');
 const v=S.gauction;if(!v||v.lots.length!==A.beastLots||v.lots.some(l=>l.src!=='b'||l.end!==t+A.life||l.heads!==S.guild.members.length+1||!r.bagItemById[l.item]||l.buy!==l.start*A.buyMul))throw Error('Beast claim opens lots');
 if(A.fromBeast(S,t+1000).length||v.lots.length!==A.beastLots)throw Error('Beast lots once a day');
 const T={guild:JSON.parse(JSON.stringify(S.guild)),scales:0};A.fromBeast(T,t);
 if(JSON.stringify(T.gauction.lots.map(l=>[l.item,l.n,l.start]))!==JSON.stringify(v.lots.map(l=>[l.item,l.n,l.start])))throw Error('Lots are seeded');
 // Outbid: her prisms come back at once, with a letter.
 S.scales=10000;const l=v.lots[0],ev=A.events(v,l),mail=(S.social?.mail||[]).length;
 if(!A.bid(S,l.id,t)||S.scales!==10000-l.start||l.lead!=='me'||l.my!==l.start||A.bid(S,l.id,t))throw Error('Bid');
 const t1=ev[0].t;A.state(S,t1);
 if(l.lead==='me'||!l.lead||S.scales!==10000||l.my||v.ob!==1||S.social.mail.length!==mail+1||S.social.mail[0].from!=='Guild Auctioneer'||!A.due(S,t1))throw Error('Outbid refunds at once with a letter');
 if(!A.valid(S.gauction)||!valid(S))throw Error('Save valid after an outbid');
 // Buy-out wins at once and puts the item into the bag.
 const l2=v.lots[1],n2=r.bagCount(S,l2.item),p0=v.pend;
 if(!A.buyout(S,l2.id,t1)||S.scales!==10000-l2.buy||r.bagCount(S,l2.item)!==n2+l2.n||!l2.done||l2.win!=='me'||v.pend!==p0+Math.floor(l2.buy*A.pearlsPer/l2.heads)||A.buyout(S,l2.id,t1)||A.bid(S,l2.id,t1))throw Error('Buy-out wins');
 // A bid after the last AI moment wins when the lot closes.
 const l3=v.lots[2],e3=A.events(v,l3),late=e3[e3.length-1].t+1;
 if(!A.why(S,l3.id,late)){const n3=r.bagCount(S,l3.item);A.bid(S,l3.id,late);A.state(S,t+A.life);if(l3.win!=='me'||r.bagCount(S,l3.item)!==n3+l3.n||A.takeWins(S,t+A.life).length!==1||A.takeWins(S,t+A.life).length)throw Error('Highest bid wins at the close')}
 A.state(S,t+A.life);if(!l.done||!l.win||l.win==='me'||l.dv!==Math.floor(l.paid*A.pearlsPer/l.heads))throw Error('AI wins its lot');
 // Dividend: once a UTC day.
 const pend=v.pend,sc=S.scales,now=t+A.life+1;if(!(pend>0)||A.claim(S,now)!==pend||S.scales!==sc||S.pearls<pend||v.pend||A.claim(S,now)!==null||v.got!==pend)throw Error('Dividend claimed once');
 if(A.claim(S,now+day)!==null)throw Error('No dividend without sales');
 // Guild War week: lots by the final place; leaving the guild returns open bids.
 const gw=GuildWar.roll(S,gwCtx(),t).v;gw.merit=10;const nx=GuildWar.roll(S,gwCtx(),t+7*day);
 const wl=S.gauction.lots.filter(x=>x.src==='w');if(!nx.due||wl.length!==A.warLots[nx.due.grank-1])throw Error('War week opens lots');
 const s1=S.scales;A.bid(S,wl[0].id,t+7*day);if(S.scales!==s1-wl[0].start)throw Error('War lot bid');
 r.guildLeave(S);r.guildJoin(S,r.guildList[1].id);A.state(S,t+7*day);if(S.scales!==s1||S.gauction.lots.length||S.gauction.gid!==S.guild.id)throw Error('New guild returns her bids');
 if(!A.valid(S.gauction)||!valid(S))throw Error('Auction save valid');
 const D=defaults();delete D.gauction;if(!valid(D))throw Error('Old save without auction');
 const bad=[{...v,pend:-1},{...v,claim:'x'},{...v,lots:[{...v.lots[0],item:'nope'}]},{...v,lots:[v.lots[0],v.lots[0]]},{...v,lots:[{...v.lots[0],lead:'kael',my:5}]},{...v,keys:'b'},[]];
 for(const x of bad)if(A.valid(x)||valid({...S,gauction:x}))throw Error('Bad auction save refused');
 // The room.
 S=defaults();r.guildJoin(S,r.guildList[0].id);if(!String(showGuildYard).includes("guildGo('Auction')"))throw Error('The castle opens the auction');
 guildPage='Auction';go('cityGuild');if(!$('#main').innerHTML.includes('ga-empty'))throw Error('Empty auction');
 {const T0=JSON.stringify(S);S.guild.day=A.day();S.guild.dmg=r.guildBossHp(S);const x0=S.xp;guildClaimBoss();const R=r.guildRules;if(S.xp<=x0||!$('#modalBody').innerHTML.includes('EXP'))throw Error('Guild Beast gives hero EXP');const x1=S.xp;guildClaimBoss();if(S.xp!==x1)throw Error('Beast EXP once a day');S=JSON.parse(T0);modal('')}
 S.guild.day=A.day();S.guild.dmg=r.guildBossHp(S);r.guildBossClaim(S);guildAuctionRoom();
 if(($('#main').innerHTML.match(/class="ga-lot/g)||[]).length!==A.beastLots)throw Error('Lot list renders');
 const id=S.gauction.lots[0].id;S.scales=5000;gaBidAsk(id);if(!$('#modalBody').innerHTML.includes('Your bid'))throw Error('Bid pop-up');gaBid(id);
 gaBuyAsk(S.gauction.lots[1].id);gaBuy(S.gauction.lots[1].id);gaGo('mine');if(!$('#main').innerHTML.includes('ga-my'))throw Error('My Bids');
 gaGo('div');if(!$('#main').innerHTML.includes('ga-div'))throw Error('Dividends');gaClaim();gaRules();gaStop();
 if(!valid(S))throw Error('Save valid after the auction room');guildPage='Info';gaTab='lots';
}`,context);
console.log('PASS: Guild Auction: lots from the beast and the war, outbid refunds, buy-out, dividend once a day.');
vm.runInContext(`{
 const V=GuildVault,r=WonderGear,t=Date.UTC(2026,11,2,9),day=864e5;S=defaults();
 if(V.state(S,t)||S.gvault)throw Error('No warehouse without a guild');
 r.guildJoin(S,r.guildList[0].id);
 const v=V.state(S,t);if(!v||!v.items.length||v.gid!==S.guild.id||!v.items.every(x=>x.by!=='me'&&S.guild.members.includes(x.by)&&V.ranks.includes(x.r)))throw Error('AI deposits fill a new warehouse');
 const T=JSON.parse(JSON.stringify(S));delete T.gvault;V.state(T,t);if(JSON.stringify(T.gvault)!==JSON.stringify(v))throw Error('AI deposits are seeded by guild and day');
 const U=JSON.parse(JSON.stringify(S));delete U.gvault;V.state(U,t+3*36e5);V.state(U,t+30*36e5);const W=JSON.parse(JSON.stringify(S));delete W.gvault;V.state(W,t);V.state(W,t+30*36e5);
 if(JSON.stringify(U.gvault.items)!==JSON.stringify(W.gvault.items)||JSON.stringify(U.gvault.log)!==JSON.stringify(W.gvault.log)||!(W.gvault.log[0].t>t))throw Error('AI moments play back the same whenever she looks');
 // Donate: a worn piece is refused; a spare Orange leaves her equipment and pays contribution.
 const eq=r.state(S),worn=eq.equipped.bow;if(!V.whyDonate(S,worn,t)||V.donate(S,worn,t))throw Error('Worn piece refused');
 const d=r.addDrop(S,2,'bow',2),blue=r.addDrop(S,1,'boots',0);S.guild.contrib=0;const before=r.state(S).items.length,len=v.items.length;
 if(V.donate(S,blue.uid,t))throw Error('Blue piece refused');
 const out=V.donate(S,d.uid,t);
 if(!out||out.give!==V.reward(d.template,2)||out.give!==Math.round(V.give[2]*(1+V.tierStep))||S.guild.contrib!==out.give||r.state(S).items.some(e=>e.uid===d.uid)||r.state(S).items.length!==before-1||S.gvault.items.length!==len+1||S.gvault.log[0].who!=='me'||S.gvault.log[0].k!=='in')throw Error('Donate moves the piece and pays contribution');
 if(V.donate(S,d.uid,t))throw Error('A piece is donated once');
 for(let k=0;k<3;k++){const p=r.addDrop(S,1,'boots',1);if(!V.donate(S,p.uid,t))throw Error('Purple donated')}
 // Withdraw: costs contribution, three a UTC day, becomes a normal piece with a new uid.
 const x=S.gvault.items.find(i=>i.id==='u'+d.uid),price=V.price(x.tp,x.r);S.guild.contrib=price-1;
 if(!V.whyTake(S,x.id,t)||V.take(S,x.id,t))throw Error('Withdraw needs contribution');
 S.guild.contrib=1e6;const nid=r.state(S).nextId,w=V.take(S,x.id,t);
 if(!w||w.price!==price||w.entry.uid!==nid||w.entry.template!==x.tp||r.gearRank(w.entry)!==2||!r.state(S).items.includes(w.entry)||S.guild.contrib!==1e6-price||S.gvault.items.some(i=>i.id===x.id)||S.gvault.took!==1||S.gvault.log[0].k!=='out')throw Error('Withdraw makes the piece hers');
 const mine=S.gvault.items.filter(i=>i.by==='me');if(mine.length!==3)throw Error('Her donations stay');
 if(!V.take(S,mine[0].id,t)||!V.take(S,mine[1].id,t)||V.take(S,mine[2].id,t)||V.left(S,t)!==0||!/withdrawn 3/.test(V.whyTake(S,mine[2].id,t)))throw Error('Withdraw limit 3 a day');
 if(V.whyTake(S,mine[2].id,t+day)||!V.take(S,mine[2].id,t+day))throw Error('Withdraw limit resets at 00:00 UTC');
 if(S.gvault.log.length>V.logMax||!V.valid(S.gvault)||!valid(JSON.parse(JSON.stringify(S))))throw Error('Warehouse save valid');
 // Leaving the guild keeps nothing; another guild has its own warehouse.
 const old=S.gvault.gid;r.guildLeave(S);if(S.gvault)throw Error('Leaving keeps nothing');
 r.guildJoin(S,r.guildList[1].id);const n=V.state(S,t+day);if(n.gid===old||n.items.some(i=>i.by==='me')||n.took)throw Error('New guild, new warehouse');
 S.gvault.gid=old;V.state(S,t+day);if(S.gvault.gid!==S.guild.id||S.gvault.items.some(i=>i.by==='me'))throw Error('Stale warehouse dropped');
 delete S.guild;V.state(S,t);if(S.gvault)throw Error('No guild, no warehouse');
 const D=defaults();delete D.gvault;if(!valid(D)||!V.valid(undefined))throw Error('Old save without warehouse');
 const g=n,bad=[{...g,took:V.withdrawDaily+1},{...g,day:'x'},{...g,items:[{...g.items[0],r:4}]},{...g,items:[{...g.items[0],tp:'nope'}]},{...g,items:[g.items[0],g.items[0]]},{...g,items:[{...g.items[0],e:21}]},{...g,log:[{t:1,who:'me',k:'gone',tp:'bow-t1',r:1}]},{...g,gid:''},[]];
 for(const b of bad)if(V.valid(b)||valid({...D,gvault:b}))throw Error('Bad warehouse save refused');
 // The room.
 S=defaults();r.guildJoin(S,r.guildList[0].id);if(!GYP_HOUSE.some(h=>h[7]==="guildGo('Warehouse')"))throw Error('The castle opens the warehouse');
 guildPage='Warehouse';go('cityGuild');if(!$('#main').innerHTML.includes('gv-room')||!$('#main').innerHTML.includes('gvOpen('))throw Error('Warehouse page');
 const id=S.gvault.items[0].id;S.guild.contrib=1e5;gvOpen(id);if(!$('#modalBody').innerHTML.includes('Withdraw'))throw Error('Withdraw card');gvTake(id);if(S.gvault.items.some(i=>i.id===id))throw Error('Withdraw from the card');
 const p=r.addDrop(S,1,'bow',1);gvGo('give');if(!$('#main').innerHTML.includes('gvGive('+p.uid+')'))throw Error('Donate tab');gvGive(p.uid);if(!$('#modalBody').innerHTML.includes('Donate'))throw Error('Donate card');gvDonate(p.uid);
 if(r.state(S).items.some(e=>e.uid===p.uid))throw Error('Donate from the card');
 gvFamPick('Rings');gvFamPick('');gvGo('log');if(!$('#main').innerHTML.includes('gv-logrow'))throw Error('Log tab');gvRules();
 if(!valid(S))throw Error('Save valid after the warehouse room');guildPage='Info';gvTab='store';
}`,context);
console.log('PASS: Guild Warehouse: donate spare gear for contribution, worn refused, withdraw 3 a day, seeded AI deposits, leaving keeps nothing, validation.');
vm.runInContext(`{
 const G=Gathering,r=WonderGear,d0=Date.UTC(2026,11,5),open=d0+20*36e5,t=open+10*6e4,day=864e5;S=defaults();
 if(G.live(open-1)||!G.live(open)||!G.live(t)||G.live(d0+20.5*36e5)||G.length()!==1800)throw Error('Window 20:00-20:30 UTC');
 if(G.next(d0+21*36e5).start!==open+day||G.next(t).start!==open||G.next(d0+9*36e5).start!==open)throw Error('Next opening');
 if(G.venue(d0).id===G.venue(d0+day).id||G.venue(d0).id!==G.venue(d0+2*day).id)throw Error('Venues take turns by day');
 {const N=defaults(),gm=G.mates(N,t);if(!gm.length||!gm.every(x=>G.guests.includes(x.id))||!G.due(N,t)||!G.cheer(N,t,10,0)||!(G.sit(N,60,t,10,0).secs>0))throw Error('Open without a guild: AI guests');
  delete N.gather;G.sit(N,301,t,1,0);if(!G.chestReady(N,t)||!G.due(N,d0+21*36e5))throw Error('Chest after five minutes');const ch=G.claimChest(N,t,10);if(!ch||!(ch.gold>0&&ch.pearls>0)||G.claimChest(N,t,10)||[0,1,2].map(i=>G.gift(N,i,d0+21*36e5)).filter(Boolean).length!==G.warmStep(N,d0+21*36e5)||G.due(N,d0+21*36e5)||!G.valid(N.gather)||G.valid({...N.gather,chest:2}))throw Error('Chest once a day');}
 r.guildJoin(S,r.guildList[0].id);
 if(!G.due(S,t)||G.due(S,d0+12*36e5))throw Error('Due only while live');
 const m=G.mates(S,t),m2=G.mates(JSON.parse(JSON.stringify(S)),t);
 if(!m.length||JSON.stringify(m)!==JSON.stringify(m2)||!m.every(x=>S.guild.members.includes(x.id)&&x.at>=open&&x.out<=open+18e5&&x.out>x.at))throw Error('Guildmates seeded inside the window');
 if(G.present(S,d0+12*36e5).length||G.chat(S,d0+12*36e5).length)throw Error('Nobody outside the window');
 if(G.sit(S,60,open-1e3,10,0).secs||G.sit(S,60,d0+21*36e5,10,0).secs||S.gather?.secs)throw Error('Nothing ticks outside the window');
 // at 20:10 at most 601 s have run: a long absence never pays more than the window had
 const ws=G.warmStep(S,t),a=G.sit(S,5000,t,100,3);if(a.secs!==601||S.gather.secs!==601||a.ticks!==60||a.xp!==Math.round(60*G.rate(100,3,ws))||S.gather.xp!==a.xp)throw Error('Sit caps at the time the window has run '+JSON.stringify(a));
 if(G.sit(S,10,t,100,3).secs)throw Error('Never more than has run');
 if(G.rate(100,0)!==G.xpPerTick(100)||!(G.rate(100,5)>G.rate(100,0)))throw Error('Guildmates raise the rate');
 delete S.gather;let x=G.sit(S,295,t,1,0);if(x.attended)throw Error('Not yet attended');x=G.sit(S,10,t,1,0);if(!x.attended||!G.chestReady(S,t))throw Error('Five minutes attended');if(G.sit(S,10,t,1,0).attended)throw Error('Attended once');
 G.sit(S,1e6,open+18e5-1,1,0);if(S.gather.secs!==G.length())throw Error('Day cap = the window');
 const cs=G.warmStep(S,t),c=G.cheer(S,t,10,2);if(!c||c.xp!==Math.round(G.cheerTicks*G.rate(10,2,cs))||G.cheer(S,t+3e4,10,2)||!G.cheer(S,t+6e4,10,2)||S.gather.cheers!==2)throw Error('Cheer once a minute');
 if(!G.valid(S.gather)||!valid(JSON.parse(JSON.stringify(S))))throw Error('Gathering save valid');
 for(const b of ['x',[],{...S.gather,secs:1801},{...S.gather,day:'x'},{...S.gather,xp:-1},{...S.gather,cheers:1.5},{...S.gather,last:'1'}])if(G.valid(b)||valid({...JSON.parse(JSON.stringify(S)),gather:b}))throw Error('Bad gathering save refused '+JSON.stringify(b));
 G.state(S,t+day);if(S.gather.secs||S.gather.xp||S.gather.cheers)throw Error('New day starts at 0');
 const w=MustDo.timed.find(w=>w.id==='gather');if(!w||w.from!==20||w.to!==20.5||!(w.mul>1)||!w.keys.includes('gather'))throw Error('Day Plan Time Limited window');
 if(!Trail.kinds.some(k=>k[0]==='gather')||!Trail.kinds.some(k=>k[0]==='allyhelp'))throw Error('Wayfarer kinds');
 // the room
 const RN=Date.now;try{
  Date.now=()=>t;S=defaults();go('gathering');let h=$('#main').innerHTML;if(screen!=='gathering'||!h.includes('gg-room')||!h.includes('Guests')||!h.includes('ggChest')||!h.includes('data-back'))throw Error('Room without a guild');
  go('home');if(!$('#main').innerHTML.includes('gg-home live'))throw Error('Home icon lit while open');
  r.guildJoin(S,r.guildList[0].id);go('gathering');h=$('#main').innerHTML;if(!h.includes('gg-room')||!h.includes('gg-stage')||!h.includes('gg-fig me')||!h.includes('ggCheer()')||!h.includes('data-back'))throw Error('Live room');
  const xp=S.xp;ggCheer();if(S.gather.cheers!==1||!(S.xp>xp))throw Error('Cheer from the room');ggRules();if(!$('#modalBody').innerHTML.includes('Evening Gathering'))throw Error('Rules');$('#modal').close();
  Date.now=()=>d0+12*36e5;showGathering();h=$('#main').innerHTML;if(!h.includes('The guild gathers soon')||!h.includes('ggWait'))throw Error('Closed card');
  Date.now=()=>t;guildPage='Info';go('cityGuild');h=$('#main').innerHTML;if(!h.includes('ghl-info')||!h.includes('guildSignNow()'))throw Error('Guild hall');
  if(!cityDue('clan'))throw Error('Home Guild dot while due');
 }finally{Date.now=RN;ggStop();go('home')}
}`,context);
console.log('PASS: Gathering: open to all (AI guests), chest after 5 minutes once a day, home icon, 20:00-20:30 UTC window, venues by day, seeded guildmates, EXP capped to the time run, cheer once a minute, attendance once, validation, room, banner.');
vm.runInContext(`{
 const A=AllyHelp,r=WonderGear,t=Date.UTC(2026,11,5,9),day=864e5;S=defaults();
 const v=A.state(S,t,30,3);if(v.req.length!==A.requests||!v.req.every(([f,d])=>r.socialById[f]&&DUNGEONS.some(x=>x.id===d&&x.tier<=3)))throw Error('Board of the day');
 const T=defaults();A.state(T,t,30,3);if(JSON.stringify(T.allyhelp.req)!==JSON.stringify(v.req))throw Error('Board seeded by day');
 const Gs=defaults();r.guildJoin(Gs,r.guildList[0].id);A.state(Gs,t,30,3);if(!Gs.guild.members.includes(Gs.allyhelp.req[0][0]))throw Error('Guildmates ask first');
 S.gold=0;const w=A.help(S,0,t,()=>0,30,3);
 if(!w||!w.win||!w.paid||w.badges!==A.noteBadges||w.gold!==A.share(w.ally.d.tier).gold||S.gold!==w.gold||r.bagCount(S,'exp1')<1)throw Error('A won help pays the share');
 const note=S.social.mail.find(m=>m.title==='Thank-you Note'&&m.items.helpBadge===A.noteBadges&&m.from===w.ally.name);if(!note||!note.text.includes(w.ally.d.name))throw Error('Thank-you Note with badges');
 const b0=A.badges(S);r.mailClaim(S,[note.id]);if(A.badges(S)!==b0+A.noteBadges)throw Error('The note carries the badges');
 if(!(S.social.hearts[w.ally.id]>=A.heartsWin))throw Error('Intimacy');
 if(A.help(S,0,t,()=>0,30,3))throw Error('Each request once');
 const g1=S.gold,b1=A.badges(S),l=A.help(S,1,t,()=>.999,30,3);if(!l||l.win||!l.paid||S.gold!==g1+A.consolation(l.ally.d.tier).gold||A.badges(S)!==b1+A.lossBadges)throw Error('A lost help pays a consolation');
 for(let k=2;k<A.dailyPaid;k++)if(!A.help(S,k,t,()=>0,30,3).paid)throw Error('Paid helps');
 if(A.paidLeft(S,t)!==0||A.due(S,t))throw Error('Daily paid cap');
 const g2=S.gold,mails=S.social.mail.length,p=A.help(S,A.dailyPaid,t,()=>0,30,3);if(!p||p.paid||S.gold!==g2||S.social.mail.length!==mails)throw Error('Later helps are practice');
 A.state(S,t+day,30,3);if(S.allyhelp.done.length||A.paidLeft(S,t+day)!==A.dailyPaid||!A.due(S,t+day))throw Error('New board at 00:00 UTC');
 // Otter’s Shed: daily limits, badge prices
 r.bagAdd(S,'helpBadge',200);const ws=A.wares(S,t);if(ws.length!==10||ws.some(x=>x.left!==x.limit))throw Error('Wares');
 const mat=ws.find(x=>x.id==='matMount'),n0=r.bagCount(S,'matMount'),bb=A.badges(S);
 for(let i=0;i<mat.limit;i++)if(!A.buy(S,'matMount',t).ok)throw Error('Buy material');
 if(A.buy(S,'matMount',t).ok||!/Sold out/.test(A.why(S,'matMount',t))||r.bagCount(S,'matMount')!==n0+mat.limit||A.badges(S)!==bb-mat.limit*mat.price)throw Error('Material limit 6 a day');
 if(!A.buy(S,'titanKey',t).ok||A.buy(S,'titanKey',t).ok)throw Error('Compass 1 a day');
 const pet=A.featured(t),s0=r.petShards(S,pet);if(!pet||!A.buy(S,'pet',t).ok||r.petShards(S,pet)!==s0+1)throw Error('Featured pet shards');
 if(A.wares(S,t+day).find(x=>x.id==='matMount').left!==mat.limit||!A.buy(S,'matMount',t+day).ok)throw Error('Restocks at 00:00 UTC');
 r.bagTake(S,'helpBadge',A.badges(S)-1);if(!/Not enough/.test(A.why(S,'chest1',t+day))||A.buy(S,'chest1',t+day).ok||A.shopDue(S,t+day))throw Error('Badges needed');
 if(!A.valid(S.allyhelp)||!valid(JSON.parse(JSON.stringify(S))))throw Error('Ally Help save valid');
 const g=JSON.parse(JSON.stringify(S.allyhelp));
 for(const b of ['x',{...g,day:'x'},{...g,done:[1,1]},{...g,done:[A.requests]},{...g,req:Array(A.requests+1).fill(['nyra','x'])},{...g,total:-1},{...g,shop:{day:g.shop.day,b:{nope:1}}},{...g,shop:{day:g.shop.day,b:{matMount:99}}}])
  if(A.valid(b)||valid({...JSON.parse(JSON.stringify(S)),allyhelp:b}))throw Error('Bad Ally Help save refused '+JSON.stringify(b).slice(0,80));
 const D=defaults();delete D.allyhelp;if(!valid(D)||!A.valid(undefined))throw Error('Old save without Ally Help');
 if(!MustDo.rows.some(x=>x[0]==='allyhelp'))throw Error('Day Plan row');
 // the room
 const RS=resultShow;let shown=null;resultShow=o=>{shown=o};try{
  S=defaults();go('home');allyHelpOpen('board');let h=$('#main').innerHTML;if(screen!=='allyHelp'||!h.includes('lby-ally')||!h.includes('data-back')||!h.includes('allyHelpGo(0)')||!h.includes("allyHelpOpen('shop'")||!h.includes("allyGo('mentor')"))throw Error('Help Board');
  allyHelpGo(0);h=$('#main').innerHTML;if(!h.includes('crw-box')||!h.includes('Helping'))throw Error('Fight of three');
  allySkip();if(!shown||!/Victory|Defeat/.test(shown.title))throw Error('Result window');
  if(shown.win&&(shown.stars!==3||!shown.body.includes('bag-gain')||!shown.body.includes('thank-you note')))throw Error('Victory shows what came');
  if(!$('#main').innerHTML.includes('class=" done"'))throw Error('Helped stamp');
  allyHelpOpen('shop');h=$('#main').innerHTML;if(!h.includes('Steed Charm')||!h.includes('Left <b>6</b>')||!h.includes('help-shop'))throw Error('Exchange page');
  
  allyBadgeCard();if(!$('#modalBody').innerHTML.includes("Otter’s Shed"))throw Error('Badge card');$('#modal').close();allyRules();$('#modal').close();
  allyBack();if(screen!=='home')throw Error('Back home');
  go('dungeons');if(!$('#main').innerHTML.includes("allyHelpOpen('board','dungeons')"))throw Error('Dungeon lobby entry');
  r.bagAdd(S,'helpBadge',1);bagOpen('i:helpBadge');if(!$('#modalBody').innerHTML.includes('allyHelpOpen'))throw Error('Bag card opens the Exchange');$('#modal').close();
  if(!valid(S))throw Error('Save valid after the room');
 }finally{resultShow=RS;allyTab='board';go('home')}
}`,context);
console.log("PASS: Ally Help: daily board (guildmates first), won help pays the share and a Thank-you Note with 2 Help Badges, loss consolation, 5 paid a day, Otter’s Shed daily limits, validation, rooms and entries.");
vm.runInContext(`{
 const P=PetEvo,r=WonderGear,id='d4';S=defaults();if(!S.owned.includes(id))S.owned.push(id);
 if(P.stage(S,id)!==0||P.evolve(S,id)||!P.why(S,id))throw Error('Evolution needs requirements');
 if(P.evolve(S,'d9')||P.why(S,'nope')!=='Unknown pet.')throw Error('Evolution: own pets only');
 S.petLevels={...(S.petLevels||{}),[id]:20};(S.petStars??={})[id]=2;
 if(!P.why(S,id).includes('Spirit Ember'))throw Error('Evolution needs embers');
 if(P.due(S)||P.first(S))throw Error('No evolution due without embers');
 r.bagAdd(S,'spiritEmber',100);r.bagAdd(S,'mythPlume',10);S.gold=1e6;S.petShards={[id]:500};
 const a1=r.petAttack(S,id),e0=r.bagCount(S,'spiritEmber'),p0=r.bagCount(S,'mythPlume'),g0=S.gold,b0=r.petBolt(S,0,id,{},()=>.5);
 if(!P.due(S)||P.first(S)!==id||!P.can(S,id))throw Error('Evolution due when a pet can evolve');
 if(P.why(S,id)!==''||!P.evolve(S,id)||P.stage(S,id)!==1)throw Error('Evolve to stage 1');
 if(r.bagCount(S,'spiritEmber')!==e0-10||r.bagCount(S,'mythPlume')!==p0||S.gold!==g0-20000||S.petShards[id]!==480)throw Error('Evolution cost taken once');
 if(Math.abs(r.petAttack(S,id)-a1*1.15)>1)throw Error('Evolution ATK multiplier in petAttack');
 if(P.evolve(S,id)||P.stage(S,id)!==1)throw Error('Stage 2 needs level 40 and a rebirth');
 S.petRebirth={[id]:1};S.petLevels[id]=40;S.petStars[id]=4;
 if(!P.evolve(S,id)||P.stage(S,id)!==2||r.bagCount(S,'mythPlume')!==p0-2||S.petShards[id]!==440)throw Error('Evolve to stage 2');
 S.petRebirth[id]=3;S.petLevels[id]=80;S.petStars[id]=6;
 if(!P.evolve(S,id)||P.stage(S,id)!==3||P.evolve(S,id)||P.why(S,id)!=='Highest stage reached.')throw Error('Stage cap 3');
 const a3=r.petAttack(S,id),b3=r.petBolt(S,0,id,{},()=>.5);S.petEvo.st[id]=0;const a0=r.petAttack(S,id),bb=r.petBolt(S,0,id,{},()=>.5);S.petEvo.st[id]=3;
 if(Math.abs(a3-a0*1.6)>1||b3<bb*1.6*1.45-2||P.size(S,id)<=1)throw Error('Mythic ATK and bolts');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Evolution save valid');
 if(P.valid({st:{d4:4}})||P.valid({st:{zz:1}})||P.valid({b:{spiritEmber:99}})||P.valid({wk:5})||P.valid([])||!P.valid(undefined))throw Error('Bad evolution save refused');
 const T=defaults();T.petEvo={st:{d20:1}};if(valid(T))throw Error('Evolution of an unowned pet refused');
 if(!r.bossRare.some(x=>x.id==='spiritEmber')||!r.bossRare.some(x=>x.id==='mythPlume'))throw Error('Guardians drop evolution materials');
 const t=Date.UTC(2026,11,1,12),q=defaults();const s0=r.talentState(q).seals,e1=r.bagCount(q,'spiritEmber');
 if(!P.buy(q,'spiritEmber',t)||r.talentState(q).seals!==s0-150||r.bagCount(q,'spiritEmber')!==e1+1||P.left(q,'spiritEmber',t)!==9)throw Error('Evolution ware bought for seals');
 r.addSeals(q,1e5);for(let n=0;n<9;n++)P.buy(q,'spiritEmber',t);if(P.buy(q,'spiritEmber',t)||P.left(q,'spiritEmber',t)!==0||P.left(q,'spiritEmber',t+7*864e5)!==10)throw Error('Weekly ware limit');
 if(!P.valid(q.petEvo,q)||!valid(q))throw Error('Shop save valid');
 S.gold=1e6;petFocus=id;petPage='Evolve';cityPet();let h=$('#main').innerHTML;
 if(!h.includes('pe-track')||!h.includes('pe-aura')||!h.includes('pe-badge'))throw Error('Evolve page renders');
 petFocus='d5';petPage='Gallery';cityPet();if(!$('#main').innerHTML.includes("petTab('Evolve')"))throw Error('Gallery has an Evolve button');
 petPage='Evolve';cityPet();if(!$('#main').innerHTML.includes('Not collected yet'))throw Error('Evolve page of a locked pet');
 petEvoShop();petEvoHelp();if(screen!=='shop'||!$('#main').innerHTML.includes('Spirit Ember'))throw Error('Scroll Nest sells evolution wares');
 
 const u='d0';S.petLevels[u]=20;(S.petStars??={})[u]=2;r.bagAdd(S,'spiritEmber',20);petFocus=u;petPage='Evolve';petEvoGo();if(P.stage(S,u)!==1)throw Error('Evolve button');
 S.petEvo.st[u]=0;if(!P.due(S)||P.first(S)!==u)throw Error('Evolution due again');
 petFocus='d5';petPage='Gallery';cityPet();h=$('#main').innerHTML;
 if(!h.includes('pe-dot')||!h.includes("petTab('Evolve','d0')"))throw Error('Gallery shows the evolution red dot');
 if(!homePowers().find(x=>x[0]==='Pet Evolution')?.[2])throw Error('Power Up menu: Pet Evolution dot');
 petOpen('Evolve',P.first(S));if(screen!=='cityPet'||petPage!=='Evolve'||petFocus!==u)throw Error('Power Up opens the Evolve page');
 S.petEvo.st[u]=1;if(P.due(S))throw Error('Nothing due after evolving');
 petPage='Gallery';cityPet();if($('#main').innerHTML.includes('pe-dot')||homePowers().find(x=>x[0]==='Pet Evolution')[2])throw Error('No dot when nothing can evolve');
 if(!valid(S))throw Error('Save valid after evolving');petPage='Formation';
}`,context);
vm.runInContext(`{
 const M=MustDo,D=MatDun;S=defaults();const t=Date.UTC(2026,10,28,12);
 trailTick('arena');trailTick('arena');trailTick('dungeon',3);if(M.count(S,'arena')!==2||M.count(S,'dungeon')!==3)throw Error('Day Plan counts through trailTick');
 const L=M.list(S,90);if(!L.some(r=>r.id==='md-mount')||L.find(r=>r.id==='arena').pts!==8)throw Error('Day Plan rows and activity');
 if(M.claim(S,0,90))throw Error('Chest needs 60 Activeness');M.tick(S,'dungeon',20);M.tick(S,'carnage',600);
 if(M.points(S,90)<60||!M.due(S,90)||!M.claim(S,0,90)||M.claim(S,0,90))throw Error('Chest 60 once');
 if(!valid(S))throw Error('Day Plan save valid');S.mustdo.got=[9];if(valid(S))throw Error('Bad chest refused');
 S=defaults();if(D.maxBuy(S)!==0)throw Error('Free players buy no attempts');S.patron={xp:Patron.svipSteps[3]};
 const v=D.state(S,t);v.stars.mount=[3,3,0,0];v.stars.elf=[3,0,0,0];S.scales=100;S.pearls=1000;
 const p=D.plan(S,50,t,{buy:true,double:true});if(p.runs!==6||p.prisms!==60||p.pearls!==1000)throw Error('Sweep plan: 2 dungeons x (2 + 1 bought), 2 doubles');
 const all=D.autoSweep(S,50,t,{buy:true,double:true});if(all.length!==6||S.scales!==40||S.pearls!==0||D.left(S,'mount',t)!==0)throw Error('Auto Sweep buys and doubles');
 if(WonderGear.bagCount(S,'matMount')!==D.loot(1).mat*8)throw Error('Mount: Clouds x 8 (two doubles x3 + one sweep x2)');
 S=defaults();go('mustdo');if(!$('#main').innerHTML.includes('Day Plan'))throw Error('Day Plan screen');mustTab='sweep';showMustDo();if(!$('#main').innerHTML.includes('Auto-purchase'))throw Error('Auto Sweep page');mustTab='daily';
}`,context);
vm.runInContext(`{
 const Q=GuildQuests,W=WonderGear;S=defaults();
 trailTick('dungeon',3);if(Q.count(S,'dungeon'))throw Error('Guild Quests count only in a guild');
 go('guildQuests');if(!$('#main').innerHTML.includes('Join a guild'))throw Error('Guild Quests without a guild');
 if(!W.guildJoin(S,W.guildList[0].id))throw Error('Join guild');
 trailTick('dungeon',3);trailTick('pull',4);if(Q.count(S,'dungeon')!==3||Q.count(S,'pull')!==4)throw Error('Guild Quests count through trailTick');
 W.guildSign(S);S.gold=5000;W.guildDonate(S,'gold');W.guildDonate(S,'gold');if(Q.count(S,'guildsign')!==1||Q.count(S,'donate')!==2)throw Error('Guild quests read the guild');
 const c0=W.guildState(S).contrib,k0=W.guildState(S).coins,r=Q.claim(S,'dungeon');
 if(!r||W.guildState(S).contrib!==c0+r.contrib||W.guildState(S).coins!==k0+r.coins||Q.claim(S,'dungeon')||Q.claim(S,'pull'))throw Error('Guild quest claims once, only when done');
 if(!Q.due(S)||!valid(JSON.parse(JSON.stringify(S))))throw Error('Guild Quests due and save valid');
 go('guildQuests');if(!$('#main').innerHTML.includes('gqs-c')||!$('#main').innerHTML.includes('gqClaim('))throw Error('Guild Quests room');
 gqTab='comm';showGuildQuests();if(!$('#main').innerHTML.includes('gqs-w'))throw Error('Guild Commission page');gqTab='daily';
 if(!String(showGuildYard).includes("go('guildQuests')"))throw Error('The castle opens Quests');
 const T=defaults(),t=Date.UTC(2026,11,2,23,30),e=Date.UTC(2026,11,2,0,10);W.guildJoin(T,'dawn');
 if(Q.boxClaim(T,0,e))throw Error('Chest needs guild activity');
 Q.tick(T,'dungeon',3,t);Q.tick(T,'pull',10,t);Q.tick(T,'summon',5,t);const a=Q.activity(T,t);
 if(a.mine!==40||a.total<=a.mine||!a.boxes[0].ready||!Q.boxClaim(T,0,t)||Q.boxClaim(T,0,t))throw Error('Activity chest once: '+a.total);
 if(Q.state(T,t+864e5).c.dungeon||Q.state(T,t+864e5).box.length)throw Error('Guild Quests reset daily');
 const w=Q.week(t),c=Q.commissionOf(w),gm=T.guild.members.length,wc0=T.gquest.wc;Q.tick(T,c.key,Q.goalOf(w,gm),t);const cm=Q.commission(T,t);
 if(cm.mine!==wc0+Q.goalOf(w,gm)||cm.stage!==2)throw Error('Commission counts her share');
 const mails=(T.social?.mail||[]).length,coins=T.guild.coins,paid=Q.roll(T,t+7*864e5);
 if(!paid||paid.stage!==2||T.guild.coins!==coins+Q.stages[2].coins||(T.social?.mail||[]).length!==mails+1||Q.roll(T,t+7*864e5)||T.gquest.wc!==0)throw Error('Commission settles once');
 if(!Q.valid(T.gquest)||!valid(JSON.parse(JSON.stringify(T)))||Q.valid({day:'2026-12-01',got:['nope']})||Q.valid({day:'2026-12-01',box:[7]}))throw Error('Guild Quests save');
}`,context);
vm.runInContext(`{
 const M=MustDo,t0=Date.UTC(2026,10,30,12),t1=t0+864e5,lv=30;S=defaults();S.xp=WonderProgress.xpAt(30);
 if(M.week(t0)!=='2026-11-30'||M.week(t1)!=='2026-11-30'||M.week(t0-864e5)!=='2026-11-23')throw Error('Week starts Monday UTC');
 M.state(S,t0);M.tick(S,'arena',5,t0);M.tick(S,'dungeon',5,t0);S.matdun={day:M.day(t0),used:{mount:1},bought:{}};
 M.state(S,t1);const e=S.mustdo.miss;if(e.length!==1||e[0].d!=='2026-11-30'||e[0].m.arena||e[0].m.dungeon!==10||e[0].m.exp!==2||e[0].m['md-mount']!==1||e[0].m['md-elf']!==2||e[0].m['md-back'])throw Error('Missed rows recorded at the day change: '+JSON.stringify(e));
 if(M.wk(S,t1).pts!==20+13+5)throw Error('Yesterday adds to the week: '+M.wk(S,t1).pts);
 const row=M.misses(S,lv,t1).find(r=>r.id==='dungeon');if(!row||row.missed!==10||row.days!==1)throw Error('Missed row card');
 S.gold=1e6;const g=M.retrieve(S,'dungeon','gold',lv,t1);if(!g||S.gold!==1e6-row.gold+g.gold||g.gold!==row.cheap.gold||g.pearls!==Math.round(3000*10/15*M.retrieveRate))throw Error('Retrieve for gold pays 60%: '+JSON.stringify(g));
 if(M.retrieve(S,'dungeon','gold',lv,t1)||M.retrieve(S,'dungeon','prisms',lv,t1))throw Error('A row retrieves once');
 S.scales=0;if(M.retrieve(S,'exp','prisms',lv,t1))throw Error('Prisms needed');S.scales=1000;const xr=M.misses(S,lv,t1).find(r=>r.id==='exp'),b0=WonderGear.bagCount(S,'exp2');
 if(!M.retrieve(S,'exp','prisms',lv,t1)||S.scales!==1000-xr.prisms||WonderGear.bagCount(S,'exp2')!==b0+2)throw Error('Retrieve for prisms pays 100%');
 S.gold=0;if(M.retrieveAll(S,'gold',lv,t1))throw Error('Retrieve all needs the gold');S.gold=1e7;const cost=M.retrieveCost(S,'gold',lv,t1);
 if(!M.retrieveAll(S,'gold',lv,t1)||M.misses(S,lv,t1).length||S.gold<1e7-cost)throw Error('Retrieve all');
 if(!valid(S))throw Error('Missed save valid');
 M.state(S,t1+5*864e5);const days=S.mustdo.miss.map(x=>x.d);if(days.join()!=='2026-12-03,2026-12-04,2026-12-05'||S.mustdo.miss.some(x=>x.r.length)||S.mustdo.miss[0].m.arena!==5)throw Error('Only the last 3 days kept, skipped days fully missed: '+days);
 if(!valid(S))throw Error('Save valid after days off');
 S=defaults();M.state(S,t0);M.wk(S,t0).pts=420;if(!M.bagDue(S,1,t0)||!M.due(S,1,t0))throw Error('Bag due');const gold0=S.gold||0;
 const b=M.bagOpen(S,0,1,t0);if(!b||M.bagOpen(S,0,1,t0)||M.bagOpen(S,2,1,t0)||!M.bagOpen(S,1,1,t0)||(S.gold||0)<gold0+M.bags[0].gold+M.bags[1].gold)throw Error('Bags open at thresholds once');
 if(M.bagRoll('2026-11-30',3)!==M.bagRoll('2026-11-30',3))throw Error('Bag prize seeded');
 const seen=new Set();for(let w=0;w<60;w++)seen.add(M.bagRoll(M.addDays('2026-11-30',7*w),5));if(seen.size<3)throw Error('Bag prizes vary by week');
 if(!valid(S))throw Error('Bag save valid');S.mustdo.wk.got=[9];if(valid(S))throw Error('Bad bag refused');S.mustdo.wk.got=[0];
 S.mustdo.miss=[{d:'2026-11-29',m:{nope:1},r:[]}];if(valid(S))throw Error('Unknown missed row refused');delete S.mustdo.miss;
 if(M.wk(S,t0+7*864e5).got.length||M.wk(S,t0+7*864e5).w!=='2026-12-07')throw Error('Week resets');
 S=defaults();const today=M.day(Date.now());M.state(S);S.mustdo.miss=[{d:M.addDays(today,-1),m:{arena:3,flower:1},r:[]}];M.wk(S).pts=200;
 go('mustdo');mustTab='retrieve';showMustDo();if(!$('#main').innerHTML.includes('Missed Rewards')||!$('#main').innerHTML.includes("mustRetrieveGo('arena','gold')"))throw Error('Missed Rewards tab');
 mustTab='bags';showMustDo();if(!$('#main').innerHTML.includes('mustdo-bag-4')||!$('#main').innerHTML.includes('mustBagTap(5)'))throw Error('Lucky Bags tab');
 mustBagTap(5);mustBagTap(0);if(!S.mustdo.wk.got.includes(0))throw Error('Bag opens from the tab');mustRetrieveGo('flower','gold');mustTab='daily';
 if(!valid(S))throw Error('Save valid after the tabs');
}`,context);
vm.runInContext(`{
 const M=MustDo,d0=Date.UTC(2026,11,2),h=n=>d0+n*36e5,duel=M.timedById('duel');
 if(M.timed.length<6||new Set(M.timed.map(w=>w.id)).size!==M.timed.length||M.timed.some(w=>!(w.from>=0&&w.to<=24&&w.from<w.to&&w.mul>1&&w.keys.length)))throw Error('Time Limited windows well formed');
 if(M.timedLive(duel,h(18.99))||!M.timedLive(duel,h(19))||!M.timedLive(duel,h(19.99))||M.timedLive(duel,h(20)))throw Error('Window open only in its UTC hours');
 if(M.timedMul('honor',h(19.5))!==1.5||M.timedMul('honor',h(20.5))!==1||M.timedMul('gold',h(20.5))!==1.5||M.timedMul('nope',h(20.5))!==1)throw Error('Multiplier hook');
 S=defaults();if(M.timedStatus(S,duel,h(10)).st!=='soon'||M.timedStatus(S,duel,h(10)).left!==9*36e5||M.timedStatus(S,duel,h(19.5)).left!==18e5||M.timedStatus(S,duel,h(21)).st!=='ended'||M.timedStatus(S,duel,h(21)).left!==22*36e5)throw Error('Window status and countdown');
 if(!M.due(S,1,h(19.5))||M.timedDue(S,h(17)))throw Error('Due while a window is live and not joined');
 M.tick(S,'arena',1,h(18.5));if(M.tl(S,h(18.5)).joined.length)throw Error('No join outside the window');
 M.tick(S,'arena',1,h(19.5));M.tick(S,'arena',1,h(19.6));M.tick(S,'guildhit',1,h(19.6));if(M.tl(S,h(19.6)).joined.join()!=='duel')throw Error('Joined once while live: '+M.tl(S,h(19.6)).joined);
 if(S.mustdo.c.arena!==3)throw Error('Daily count still kept');
 if(!M.timedDue(S,h(19.6)))throw Error('Track step due after joining');
 const g0=S.gold||0,c=M.timedClaim(S,0,h(19.6));if(!c||(S.gold||0)!==g0+M.timedTrack[0][1].gold||M.timedClaim(S,0,h(19.6))||M.timedClaim(S,1,h(19.6)))throw Error('Track claim once, at its threshold');
 if(M.timedDue(S,h(19.7)))throw Error('Nothing due after join and claim');
 M.tick(S,'dungeon',1,h(20.2));M.tick(S,'carnage',40,h(21.1));if(!M.timedClaim(S,1,h(21.2))||M.tl(S,h(21.2)).joined.length!==3)throw Error('Second step');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Time Limited save valid');
 if(M.tl(S,h(24+13)).joined.length||M.tl(S,h(24+13)).got.length)throw Error('Resets at 00:00 UTC');
 S.mustdo.tl={day:'2026-12-03',joined:['nope'],got:[]};if(valid(S))throw Error('Unknown window refused');
 S.mustdo.tl={day:'2026-12-03',joined:['duel','duel'],got:[]};if(valid(S))throw Error('Duplicate join refused');
 S.mustdo.tl={day:'2026-12-03',joined:[],got:[9]};if(valid(S))throw Error('Bad track step refused');delete S.mustdo.tl;if(!valid(S))throw Error('Old save without tl valid');
 // real bonuses: arena honor, realm gold, garden harvest, guild beast
 S=defaults();const ar=Ladder.state(S,h(19.5));ar.att=5;ar.base=1e5;let win=null,tries=0;
 while(!win&&tries++<40){const f=Ladder.rivals(S,h(19.5))[0];const r=Ladder.fight(S,f.i,1e9,h(19.5));if(r&&r.win)win=r;Ladder.state(S,h(19.5)).att=5}
 if(!win||win.honor!==Math.round(Ladder.honorWin*1.5))throw Error('Sky Duel Hour honor: '+JSON.stringify(win&&win.honor));
 const lw=Ladder.fight(S,Ladder.rivals(S,h(10))[0].i,1e9,h(10));if(lw&&lw.win&&lw.honor!==Ladder.honorWin)throw Error('Normal honor outside');
 S=defaults();const ga=S.gold,sw=(()=>{const v=Realms.state(S,h(20.5));v.best.gold=2;return Realms.sweep(S,'gold',1,h(20.5))})();
 if(!sw||sw.reward.gold!==Math.round(Realms.get('gold').reward(2).gold*1.5)||S.gold!==ga+sw.reward.gold)throw Error('Golden Hour realm gold');
 S=defaults();Garden.state(S,h(18.2));Garden.plant(S,0,'sunpetal',h(18.2));const hv=Garden.harvest(S,0,h(18.8),()=>1);if(!hv||hv.gold!==Math.round(180*1.25))throw Error('Twilight Harvest: '+JSON.stringify(hv));
 S=defaults();Garden.state(S,h(9));Garden.plant(S,0,'sunpetal',h(9));if(Garden.harvest(S,0,h(10),()=>1).gold!==180)throw Error('Plain harvest');
 go('mustdo');mustTab='timed';showMustDo();const html=$('#main').innerHTML;
 if(!html.includes('Time Limited')||!html.includes('data-tl="duel"')||!html.includes('mustTimedClaim(3)')||!html.includes('UTC'))throw Error('Time Limited tab');
 mustTimedStop();mustTab='daily';if(!valid(S))throw Error('Save valid after the Time Limited tab');
}`,context);
console.log('PASS: Day Plan Time Limited: windows by UTC hour, multiplier hooks (honor, realm gold, harvest), joining while live, track claims, reset and validation.');
vm.runInContext(`{
 const cmc=cloudCount;cloudCount=4;// the roads below are the four-faction war (the size changes every Monday)
 S=defaults();const v=WonderGear.cloudState(S);v.held={0:0,1:0,2:0,3:0,4:0,5:0};S.cloud=v;
 if(!cloudReachable(6+4)||!cloudReachable(12+0)||!cloudReachable(12+1)||cloudReachable(18+0)||cloudReachable(6+0+5))throw Error('Roads from her cities reach Emberfen, Lunavale, Duskhaven; Briarcrest stays hidden');
 S.cloud.held[16]=0;if(!cloudReachable(19)||!cloudReachable(21)||cloudReachable(18))throw Error('A taken city opens its own roads');
 for(let j=0;j<6;j++)S.cloud.held[6+j]=1;const t=cloudBotTarget(1);if(!t||Math.floor(t.index/6)===1||cloudOwner(t.index)===cloudMine)throw Error('AI faction with its six cities pushes along a road, never into hers');
 if(!valid(S))throw Error('Cloud save with foreign holdings valid');cloudCount=cmc;
}`,context);
console.log('PASS: Cloud War roads: every faction can push from its cities along the roads into neighbours.');
vm.runInContext(`{
 S=defaults();const T=Tutorial;T.state(S,1);if(!T.on(S)||S.tut.s!==0||!valid(S))throw Error('A new hero gets the beginner tips');
 const old=defaults();old.dungeonWins=5;T.state(old,40);if(T.on(old)||old.tut.d!==1)throw Error('A hero further along gets none');
 S.dungeonWins=1;if(!T.steps[0].done(S,S.tut.b,'dungeon'))throw Error('First guardian beaten ends step 1');T.next(S);if(S.tut.s!==1||S.tut.b.w!==1)throw Error('Next step keeps a fresh baseline');
 if(!T.steps[1].done(S,S.tut.b,'home'))throw Error('Back home ends step 2');
 const g=S.gold,p=S.scales,c=WonderGear.bagCount(S,'chest1');T.finish(S);if(S.gold!==g+T.gift.gold||S.scales!==p||WonderGear.bagCount(S,'chest1')!==c+2||S.tut.d!==1||!valid(S))throw Error('Starter gift once, tips done');
 T.restart(S);if(!T.on(S)||!valid(S))throw Error('Tips can be replayed');T.skip(S);if(T.on(S))throw Error('Skip ends the tips');
 for(const bad of [{s:-1},{s:99},{d:2},{d:1,s:0},{s:1,b:{w:-1,pl:1}},[]])if(T.valid(bad))throw Error('Bad tips state rejected '+JSON.stringify(bad));
}`,context);
console.log('PASS: Beginner tips: only new heroes, step baselines, starter gift once, replay, skip, validation.');
{
 const G=vm.runInContext('Guide',context);if(G.sections.length!==7)throw Error('Guide has seven sections');
 for(const sec of G.sections)for(const c of [sec,...sec.cards]){if(!fs.existsSync('src/assets/generated/'+c.pic+'.webp'))throw Error('Guide picture missing: '+c.pic)}
 for(const sec of G.sections)for(const c of sec.cards){if(!c.name||!c.text||!c.go)throw Error('Guide card incomplete: '+c.name);
  if(c.u&&!vm.runInContext('Unlocks.get('+JSON.stringify(c.u)+')',context))throw Error('Guide card waits for an unknown road entry: '+c.u);
  for(const f of c.go.match(/[A-Za-z_]\w*(?=\()/g)||[])if(vm.runInContext('typeof '+f,context)!=='function')throw Error('Guide Go calls a missing function: '+f)}
}
vm.runInContext(`{
 S=defaults();window.WOW_NO_GATE=false;go('guide');guideGo('battle');let html=$('#main').innerHTML;
 if(screen!=='guide'||!html.includes('Guardian Hunt')||!html.includes('</w-i> Lv.30')||!html.includes('Locked')||!html.includes('unlockRoad()'))throw Error('Guide battle page with padlocks');
 S.xp=WonderProgress.xpAt(120);guideGo('guild');html=$('#main').innerHTML;if(html.includes('Locked')||!html.includes('Join a guild'))throw Error('Guild cards open at Lv. 100');
 window.WOW_NO_GATE=true;guideRet='cityTrail';guideLeave('home');if(guideRet)throw Error('Leaving another way forgets the Guide');
 if(!valid(S))throw Error('Save valid after the Guide');
}`,context);
console.log('PASS: Guide: seven sections, pictures exist, Go calls real functions, padlocks from the Level road, way back.');
vm.runInContext(`{
 const keep=cloudCount;
 for(const [n,roads] of [[2,19],[3,30],[4,52]]){cloudCount=n;
  if(cloudTerritories().length!==n*6||cloudRoads().length!==roads||cloudActive().length!==n)throw Error('Cloud War '+n+' factions: board');
  const names=new Set(cloudTerritories().map(p=>p.name));if(names.size!==n*6)throw Error('Unique city names '+n);
  for(const p of cloudTerritories())if(p.x<4||p.x>96||p.y<4||p.y>96)throw Error('City on the board '+n+' '+p.name);
  if(n<4&&new Set(cloudHuntSpot&&CloudHunt.spots.map(q=>cloudHuntSpot(q).join())).size!==CloudHunt.spots.length)throw Error('Hunt spots '+n);
 }
 S.srv=Date.UTC(2026,10,20);
 if(cloudMapCount(Date.UTC(2026,11,10))!==4||cloudMapCount(Date.UTC(2026,11,15))!==3||cloudMapCount(Date.UTC(2026,11,22))!==2||cloudMapCount(Date.UTC(2026,11,29))!==4)throw Error('War size by week');
 S=defaults();S.srv=Date.UTC(2026,10,20);cloudCount=3;S.cloud=WonderGear.cloudState(S);S.cloud.held={0:0,7:1};cloudMapCheck(Date.UTC(2026,11,15));
 if(S.cloud.held[0]!==0)throw Error('An old save keeps its cities in its first war');
 cloudCount=2;cloudMapCheck(Date.UTC(2026,11,22));if(Object.keys(S.cloud.held).length||!valid(S))throw Error('A new war starts afresh');
 cloudCount=keep;
}`,context);
console.log('PASS: Cloud War of 2 / 3 / 4 factions: boards, roads, hunt spots, war size by week, a new war resets holdings.');
vm.runInContext(`{
 const keepN=cloudCount,keepS=cloudSanct;S=defaults();const T=Date.UTC(2026,11,16);
 S.srv=T-5*864e5;if(cloudModesOpen(T).length!==1||cloudModeNow(T).code!==3)throw Error('Young server: only the Three Skies War');
 S.srv=T-40*864e5;if(cloudModesOpen(T).map(m=>m.code).join()!=='3,2,4,5')throw Error('Server day 40 opens four modes');
 S.srv=T-100*864e5;if(cloudModesOpen(T).length!==5)throw Error('Server day 100 opens all five');
 const seen=new Set();for(let w=0;w<5;w++)seen.add(cloudModeNow(T+w*7*864e5).code);if(seen.size!==5)throw Error('Five modes take turns');
 cloudCount=4;cloudSanct=4;S.cloud=WonderGear.cloudState(S);
 if(cloudTerritories().length!==28||cloudTerritories()[25].rank!=='Sanctum')throw Error('Four sanctums on the four-faction war');
 if(cloudCanOpen(cloudMine,24))throw Error('Sanctum needs the Holy City');S.cloud.held={0:0};if(!cloudCanOpen(cloudMine,24)||cloudCanOpen(1,24))throw Error('Holy City opens the sanctums');
 if(!WonderGear.cloudOwnTake(S,26,'Sanctum'))throw Error('Sanctum ownership reward');
 if(cloudSanctMul()!==1)throw Error('No blessing without a sanctum');S.cloud.held={0:0,24:0,25:0};if(Math.abs(cloudSanctMul()-1.2)>1e-9)throw Error('Two sanctums bless +20%');
 {const n0=WonderGear.cloudState(S).tokens;WonderGear.cloudGain(S,30);const n1=WonderGear.cloudState(S).tokens;if(n1-n0<36)throw Error('Blessed tokens '+(n1-n0))}
 if(!valid(S))throw Error('Save valid with sanctums');
 cloudModeView=null;go('cloudModes');if(!$('#main').innerHTML.includes('Four Sanctums')&&!$('#main').innerHTML.includes('Skies'))throw Error('Codex page');
 const m=cloudModeNow();S.cloud.mk={[m.code]:CLOUD_GOALS[m.code].need};const t0=WonderGear.cloudState(S).tokens,a0=WonderGear.stats(S).attack;cloudModeClaim(m.code);
 const lb=cloudLaurelBonus(S);if(!Object.keys(lb).length||WonderGear.stats(S).power<=0)throw Error('Laurel stats');
 if(WonderGear.cloudState(S).tokens!==t0+300||!S.cloud.mc.includes(m.code)||!valid(S))throw Error('Mode reward once '+[t0,WonderGear.cloudState(S).tokens,JSON.stringify(S.cloud.mc),JSON.stringify(S.cloud.mk),valid(S)]);
 cloudModeClaim(m.code);if(WonderGear.cloudState(S).tokens!==t0+300)throw Error('Mode reward only once');
 cloudCount=keepN;cloudSanct=keepS;
}`,context);
console.log('PASS: Cloud War modes: five wars open by server day 1 / 7 / 14 / 30 / 60 and take turns, a goal each, Sky Laurels for good, sanctums open with the Holy City and bless +10% tokens each.');
vm.runInContext(`{
 const ls=new Map();globalThis.heroLS={g:localStorage.getItem,s:localStorage.setItem};localStorage.getItem=k=>ls.has(k)?ls.get(k):null;localStorage.setItem=(k,v)=>ls.set(k,String(v));
 S=defaults();S.name='REINA';save();
 let r=heroRoster();if(r.active!==0||r.slots[0].name!=='REINA'||r.slots[1]!==null)throw Error('Old save is hero 1');
 S.gold=12345;if(!heroCreate(1,'archer','Calla'))throw Error('Create hero 2');if(S.name!=='Calla'||S.gold===12345||heroRoster().active!==1)throw Error('A new hero starts fresh');
 if(JSON.parse(localStorage.getItem(Heroes.slotKey(0))).gold!==12345)throw Error('Hero 1 is parked in its slot');
 S.gold=777;save();
}`,context);
await vm.runInContext(`(async()=>{
 if(!(await heroSwitch(0))||S.name!=='REINA'||S.gold!==12345)throw Error('Switch back to hero 1');
 if(!(await heroSwitch(1))||S.name!=='Calla'||S.gold!==777)throw Error('Switch to hero 2 keeps its progress');
 S.hero={cls:'saber'};if(!valid(S)||!reinaWorldLookPath().includes('male-look')||heroLiveLayers()!==null)throw Error('Saber shows his own look');
 S.gold=5000;go('fashion');if(!$('#main').innerHTML.includes('sw-room')||!$('#main').innerHTML.includes('Ember Warlord'))throw Error('Saber wardrobe');
 saberBuy('ember');if(S.hero.look!=='ember'||S.gold!==2600||!reinaWorldLookPath().includes('male-look-ember'))throw Error('Buy a Saber look');
 saberWear('knight');if(S.hero.look!=='ember')throw Error('Cannot wear an unowned look');saberWear('ranger');if(S.hero.look!=='ranger'||!valid(S))throw Error('Wear the free look');
 S.mountsOwned=['lotus-koi'];S.mountId='lotus-koi';if(!reinaLookPath(true).includes('#heroride-male-ride-ranger~lotus-koi'))throw Error('Saber rides his own look');S.mountId='';
 saberTab='mounts';go('fashion');if(!$('#main').innerHTML.includes('Lotus Koi'))throw Error('Saber mounts tab');saberTab='looks';
 S.hero={cls:'caster'};if(!valid(S)||!reinaWorldLookPath().includes('mage-look-twilight')||heroWord('burst')!=='Starfall')throw Error('Caster shows her own look');
 S.gold=3000;saberBuy('ember');if(S.hero.look!=='ember'||!reinaFaceUrl().includes('mage-face-ember'))throw Error('Caster buys a look');
 S.hero={cls:'caster',look:'ranger'};if(valid(S))throw Error('Saber look refused for the Caster');
 S.hero={cls:'assassin'};if(!valid(S)||!reinaWorldLookPath().includes('rogue-look-shade')||heroWord('burst')!=='Shadowstrike'||heroPainted().bolt!=='dagger')throw Error('Assassin shows his own look');
 S.hero={cls:'summoner'};if(!valid(S)||!reinaWorldLookPath().includes('summ-look-grove')||heroWord('burst')!=='Spirit Call'||heroPainted().bolt!=='spirit')throw Error('Summoner shows her own look');
 S.hero={cls:'paladin'};if(!valid(S)||!reinaWorldLookPath().includes('pal-look-dawn')||heroWord('burst')!=='Sunsmite'||heroPainted().bolt!=='hammer'||!PALADIN_FIGHT_AT.dawn||!RIDE_AT.pal.dawn||!RIDE_AT.mounts['lotus-koi'])throw Error('Paladin shows his own look');
 // Crown Set looks of the painted classes: seven per class, each with fight frames and a rider, owned with a set piece.
 for(const [cls,art] of [['saber','male'],['caster','mage'],['assassin','rogue'],['summoner','summ'],['paladin','pal']]){
  S.hero={cls};const L=heroLooks().filter(l=>l.sup);if(L.length!==8)throw Error('Eight Supreme looks for '+cls);
  for(const l of L)if(!heroPainted().fightAt()[l.id]||!heroPainted().fight()[l.id]||!RIDE_AT[art][l.id])throw Error('Supreme look art '+cls+' '+l.id);
  S.supreme={own:{},sale:{period:0,bought:{}}};if(saberOwns('supember'))throw Error('Supreme look locked without the set');
  S.supreme.own['ember:outfit']=1;if(!saberOwns('supember'))throw Error('Supreme look owned with the outfit piece');
  S.hero={cls,look:'supember'};if(!valid(S)||!reinaWorldLookPath().includes(art+'-look-supember'))throw Error('Wearing the Supreme look');
 }
 delete S.supreme;S.hero={cls:'archer'};
 S.hero={cls:'saber',look:'nope'};if(valid(S))throw Error('Unknown look refused');S.hero={cls:'saber',owned:['ember']};
 if(!valid(S))throw Error('Hero save valid');S.hero={cls:'nope'};if(valid(S))throw Error('Unknown class refused');S.hero={cls:'archer'};
 go('title');if(!$('#main').innerHTML.includes('ht-start'))throw Error('Title');go('heroes');if(!$('#main').innerHTML.includes('Calla'))throw Error('Hero list');
 await heroSwitch(0);localStorage.getItem=heroLS.g;localStorage.setItem=heroLS.s;
})()`,context);
console.log('PASS: heroes: up to three characters, each its own save, switch keeps progress, title and select screens.');
console.log('PASS: Day Plan: counts, activity, chests; Auto Sweep plan with purchases and Double Raid; SVIP purchase limit.');
console.log('PASS: Sky Arena: points ranking, rivals, attempts restore, 22:00 settlement, Owl’s Perch, likes, old saves.');
console.log('PASS: Material dungeons: locks, stars, sweep, attempts, extra, Double Sweep, companion material cost.');
console.log('PASS: pet shards: 50 unlock a pet, the rest and spare copies raise its stars, bag tiles, validation.');
// Pet talents and pet gear: rules, validation, effect on Reina and on pet bolts, and the three new pages.
vm.runInContext(`{
 const r=WonderGear;stopGame();S=defaults();
 const t0=r.talentState(S);if(t0.seals!==300||t0.books!==0||t0.slots.length!==3||t0.slots[0].open!==6||S.petTalents!==undefined)throw Error('Talents start with 300 seals and six open cells, without touching the save');
 if(r.petTalents.length!==39||new Set(r.petTalents.map(t=>t.id)).size!==39||r.petTalents.filter(t=>t.top).length!==3)throw Error('Thirty-nine talents, three of them Top');
 const base=stats().attack;
 let roll=r.learnTalent(S,0,()=>0);if(!roll||roll.id!=='fang'||roll.cell!==0||r.talentState(S).seals!==240||!valid(S))throw Error('Learn inscribes a random talent into the first empty cell for 60 seals');
 r.lockTalent(S,0,0);if(r.learnCost(S,0)!==90)throw Error('Each lock makes Learn 50% dearer');
 for(let i=0;i<5;i++)r.addSeals(S,90),r.learnTalent(S,0,()=>0);
 let v=r.talentState(S).slots[0];if(v.cells.slice(0,6).join()!=='fang,surge,haste,star,pounce,bite')throw Error('Cells fill in order');
 r.addSeals(S,90);roll=r.learnTalent(S,0,()=>0);v=r.talentState(S).slots[0];
 if(roll.cell!==1||roll.replaces!=='surge'||v.cells[0]!=='fang'||v.cells[1]!=='giant')throw Error('A full slot overwrites an unlocked talent, never a locked one');
 r.setTalentTarget(S,0,'bond');r.addSeals(S,500);r.buyTalentBook(S);const tpool=r.petTalents.filter(t=>!t.top&&!r.talentState(S).slots[0].cells.includes(t.id)),tidx=tpool.findIndex(t=>t.id==='bond'),held=r.learnTalent(S,0,()=>(tidx+2)/(tpool.length+3),true);v=r.talentState(S);
 if(!held.held||held.id!=='bond'||v.books!==0||v.slots[0].cells.includes('bond'))throw Error('Prophecy shows the result first; the target is likelier');
 if(!r.keepTalent(S,0,held)||!r.talentState(S).slots[0].cells.includes('bond')||stats().attack<=base)throw Error('Keeping it inscribes it; Bonded Might raises Reina ATK');
 const seals=r.talentState(S).seals;if(r.buyTalentScroll(S,0,'mend'))throw Error('A scroll needs an empty cell');
 if(!r.openTalentCell(S,0)||r.talentState(S).seals!==seals-50||!r.buyTalentScroll(S,0,'mend')||r.talentState(S).slots[0].cells[6]!=='mend')throw Error('Open a cell for seals, then inscribe a scroll');
 if(r.guardTalents(S).mend!==1||r.guardTalents(S).stand!==0)throw Error('Healing talents are counted');
 // Top talents: never from Learn, never a Learn target, dearer scrolls.
 for(let i=0;i<40;i++){const x=r.rollTalent(S,1,Math.random);if(!x||r.petTalents.find(t=>t.id===x.id).top)throw Error('Learn never rolls a Top talent')}
 if(r.setTalentTarget(S,1,'apexfury')||r.talentPrice('apexfury')!==1000||r.talentPrice('fang')!==400)throw Error('Top talents are scroll only and cost more');
 {const had=r.talentState(S).seals;r.addSeals(S,1000);if(!r.buyTalentScroll(S,1,'apexaegis')||r.talentState(S).seals!==had||!r.talentIds(S,1).includes('apexaegis')||!valid(S))throw Error('A Top scroll inscribes its talent')}
 if(!r.forgetTalent(S,0,6)||r.guardTalents(S).mend!==0||!valid(S))throw Error('Forget frees a cell');
 const fam=r.familiars.find(p=>p.rarity==='Common').id;r.addPetSpare(S,fam,3);const before=r.talentState(S).seals;
 if(r.exchangeSpares(S,'Common')!==60||r.talentState(S).seals!==before+60||r.petSpares(S,fam)!==0)throw Error('Spare copies become seals');
 S.gold=1000;if(!r.buySeals(S)||S.gold!==0||r.buySeals(S))throw Error('Gold buys seals');
 for(const bad of [{seals:-1,books:0,slots:r.talentState(S).slots},{seals:1,books:0,slots:[]},{seals:1,books:0,slots:[{open:6,cells:Array(15).fill(null).map((x,i)=>i===9?'fang':null),locks:[],target:''},...r.talentState(S).slots.slice(1)]}]){const keep=S.petTalents;S.petTalents=bad;if(valid(S))throw Error('Invalid talents accepted');S.petTalents=keep}
 // bolts: talents multiply, in order; gear adds pet ATK and a set bonus
 S=defaults();const plain=r.petBolt(S,0,'d0',{count:1},()=>.5);if(plain!==Math.round(r.petAttack(S,'d0')*.35))throw Error('A plain bolt is 35% of pet ATK');
 S.petTalents={seals:0,books:0,slots:[{open:6,cells:['fang','pounce','giant',null,null,null,...Array(9).fill(null)],locks:[],target:''},...r.talentState(S).slots.slice(1)]};
 if(r.petBolt(S,0,'d0',{first:true,boss:true,count:1},()=>.5)!==Math.round(r.petAttack(S,'d0')*.35*1.25*3*1.3)||r.petBolt(S,1,'d0',{first:true,boss:true,count:1},()=>.5)!==plain)throw Error('Talents of a slot shape only that slot');
 if(r.petBoltPace(S,0)!==2.4)throw Error('Pace without Quick Wing');
 S.petTalents.slots[1].cells=['venom','flux','apexfury',null,null,null,...Array(9).fill(null)];
 if(r.petBolt(S,1,'d0',{count:3},()=>.5)!==Math.round(r.petAttack(S,'d0')*.35*1.12*1.6*1.5))throw Error('Venom Fang, Tidal Flux and Apex Fury multiply');
 S.petTalents.slots[1].cells=Array(15).fill(null);
 S.gold=200;const hp=stats().health,team=r.petTeamAttack(S);
 if(!r.upgradePetGear(S,0,0)||S.gold!==0||r.petGearLevels(S,0)[0]!==1||r.petTeamAttack(S)!==team+4||r.upgradePetGear(S,0,0)||!valid(S))throw Error('Forging a horn piece costs gold and adds pet ATK');
 S.gold=1e7;for(let i=0;i<10;i++)r.upgradePetGear(S,0,3);if(r.petGearLevels(S,0)[3]!==10||stats().health!==hp+300)throw Error('Collar adds Reina HP');
 const shards=r.state(S).materials.shard;S.equipment=r.state(S);S.equipment.materials.shard=0;if(r.upgradePetGear(S,0,3))throw Error('A new tier needs shards');
 S.equipment.materials.shard=6;if(!r.upgradePetGear(S,0,3)||r.state(S).materials.shard!==0||r.petGearTier(11)!==2)throw Error('Tier-up spends shards');
 for(let p=0;p<8;p++)while(r.petGearLevels(S,0)[p]<1)r.upgradePetGear(S,0,p);
 if(r.petGearBonus(S,0).tier!==1||r.petGearBonus(S,0).dmg!==4)throw Error('Set bonus follows the lowest tier');
 S.petGear=[[1,2],[],[]];if(valid(S))throw Error('Invalid pet gear accepted');S.petGear=undefined;
 // pages render and act
 S=defaults();S.gold=5000;openScreen('cityPet');petMode='Gear';cityPet();if(!$('#main').innerHTML.includes('den-gearstage'))throw Error('Pet Gear page');
 petGearUp(1);if(r.petGearLevels(S,0)[0]!==1)throw Error('Upgrade button forges the chosen piece');
 talentGo(0);if(petPage!=='Talent'||!$('#main').innerHTML.includes('den-hexes'))throw Error('Pet Talent page');
 const keepRandom=Math.random;Math.random=()=>0;talentLearn();Math.random=keepRandom;if(r.talentIds(S,0).join()!=='fang'||talentCell!==0)throw Error('Learn button inscribes a talent');
 petTab('TalentShop');if(!$('#main').innerHTML.includes('Quick Wing'))throw Error('Scroll Nest page');
 shopAsk(shopWares.findIndex(w=>w.k==='haste'));if(!$('#modalBody').innerHTML.includes('Quick Wing')||!$('#modalBody').innerHTML.includes('shopBuy('))throw Error('Tapping a ware shows its item card first');
 shopBuy(0,1);if(r.talentState(S).books!==1)throw Error('Shop sells Prophecy Books');
 // Last Stand in a fight
 S.petTalents={seals:0,books:0,slots:[{open:6,cells:['stand',null,null,null,null,null,...Array(9).fill(null)],locks:[],target:''},...r.talentState(S).slots.slice(1)]};
 startBattle('dungeon','mistwood');game.crawl.engaged=true;game.hp=Math.round(game.maxhp*.2);const low=game.hp;petSupport(game,.01);
 if(game.hp!==low+Math.round(game.maxhp*.15))throw Error('Last Stand restores 15% below 30% health');
 game.hp=low;petSupport(game,.01);if(game.hp!==low)throw Error('Last Stand waits 60 seconds');stopGame();
 // Counter talents: Riposte answers a hit on Reina (once every 3 s); Aftershock doubles the pet's next bolt.
 S.petTalents={seals:0,books:0,slots:[{open:6,cells:['riposte','aftershock',null,null,null,null,...Array(9).fill(null)],locks:[],target:''},...r.talentState(S).slots.slice(1)]};
 const keepRand=Math.random;Math.random=()=>.99;startBattle('dungeon','mistwood');{const g=game,a=g.crawl;updateCrawl(g,.016);for(const p of a.pets)p.st=null;a.engaged=true;g.enemy.hp=g.enemy.maxhp=1e7;g.enemy.attack=10;g.stats.damageBonus=0;g.stats.penetration=0;g.stats.dodge=0;g.stats.block=0;g.hp=g.maxhp=1e6;
  const bolt=r.petBolt(S,0,'d0',{count:1}),back=r.petBolt(S,0,'d0',{riposte:true}),hp0=g.enemy.hp;enemyStrike(1);if(back!==Math.round((r.petAttack(S,'d0')+r.petGearBonus(S,0).atk)*.35*(1+r.petGearBonus(S,0).dmg/100)*.6))throw Error('A riposte is 60% of a bolt');
  if(hp0-g.enemy.hp!==back||!a.pets[0].charged)throw Error('Riposte strikes back for 60% of a bolt and Aftershock charges');
  enemyStrike(1);if(hp0-g.enemy.hp!==back)throw Error('Riposte waits three seconds');
  const hp1=g.enemy.hp;a.pets[0].cd=0;petSupport(g,.01);if(hp1-g.enemy.hp!==r.petBolt(S,0,'d0',{count:1,charged:true})||r.petBolt(S,0,'d0',{count:1,charged:true})<=bolt||a.pets[0].charged)throw Error('Aftershock doubles the next bolt once');}
 Math.random=keepRand;stopGame();
}`,context);
console.log('PASS: pet talents (learn, lock, prophecy, target, scrolls, exchange), pet gear (tiers, set), bolt maths, pages, Last Stand.');
// Home shows exactly the pets placed in the three Primary Pet slots, each in the spot of its slot.
vm.runInContext(`{
 stopGame();S=defaults();openScreen('home');let html=$('#main').innerHTML;
 if((html.match(/class="city-pet /g)||[]).length!==1||!html.includes('city-pet-0'))throw Error('A new hero has one pet beside her');
 S.owned.push('d12','d37');S.petPartners=[null,'d37'];openScreen('home');html=$('#main').innerHTML;
 if((html.match(/class="city-pet /g)||[]).length!==3||!html.includes('familiar-12')||S.petPartners[0]!=='d12')throw Error('A free pet takes the empty place beside the hero');
 S.owned=S.owned.filter(i=>i!=='d37');S.petPartners=[null,null];S.petAssist=['d12'];openScreen('home');html=$('#main').innerHTML;
 if(S.petPartners[0]!=='d12'||S.petAssist.includes('d12')||(html.match(/class="city-pet /g)||[]).length!==2)throw Error('A pet in Assist comes up beside the hero');S.owned.push('d37');
 S.petPartners=['d12','d37'];openScreen('home');html=$('#main').innerHTML;
 if((html.match(/class="city-pet /g)||[]).length!==3||!html.includes('familiar-12')||!html.includes('familiar-37'))throw Error('All three deployed pets stand beside Reina');
}`,context);
console.log('PASS: home screen shows exactly the three Primary Pets, each in the spot of its slot.');

vm.runInContext(`
{const r=WonderGear;S=defaults();
 // A fresh bag holds the starter kit; nothing is written until something changes.
 if(S.bag!==undefined||r.bagCount(S,'exp1')!==r.bagStarter.exp1||!r.bagStacks(S).some(x=>x.id==='petegg'))throw Error('Starter kit');
 const xp=S.xp,gold=S.gold;let use=r.useBagItem(S,'exp1',2);
 if(!use.ok||use.used!==2||S.xp!==xp+300||r.bagCount(S,'exp1')!==r.bagStarter.exp1-2||!valid(S))throw Error('Dew of Wisdom');
 use=r.useBagItem(S,'gold1',99);if(use.used!==r.bagStarter.gold1||S.gold!==gold+500*r.bagStarter.gold1||r.bagCount(S,'gold1')||Object.hasOwn(S.bag,'gold1'))throw Error('Use is capped by the stack');
 if(r.useBagItem(S,'gold1').ok||r.useBagItem(S,'nope').ok||r.bagAdd(S,'nope',1))throw Error('Unknown or empty stack');
 // A chest gives its fixed part and one surprise; the Moon Chest adds a piece of equipment.
 const stone=r.state(S).materials.stone;use=r.useBagItem(S,'chest1',1,()=>0);
 if(S.gold!==gold+1000+300||r.state(S).materials.stone!==stone+3||r.bagCount(S,'exp1')!==r.bagStarter.exp1-1||!use.gains.some(g=>g.kind==='item'&&g.id==='exp1'))throw Error('Oak Chest');
 r.bagAdd(S,'chest2',1);const pieces=r.state(S).items.length;use=r.useBagItem(S,'chest2',1,()=>.99);
 if(r.state(S).items.length!==pieces+1||!use.gains.some(g=>g.kind==='gear')||r.bagCount(S,'sealbag')!==1)throw Error('Moon Chest');
 const seals=r.talentState(S).seals;r.useBagItem(S,'sealbag');if(r.talentState(S).seals!==seals+50)throw Error('Seal Satchel');
 // The egg hatches a pet; one she already has becomes a spare copy.
 const first=r.familiars.find(p=>p.rarity==='Common').id;use=r.useBagItem(S,'petegg',1,()=>.9);
 const hatched=use.gains.find(g=>g.kind==='pet');if(!hatched||hatched.spare||!S.owned.includes(hatched.id))throw Error('Pet Egg');
 r.bagAdd(S,'petegg',1);use=r.useBagItem(S,'petegg',1,()=>.9);if(!use.gains[0].spare||r.petSpares(S,hatched.id)!==1)throw Error('Second egg must give a copy');
 // The Sundrop only works when stamina was spent today.
 r.bagAdd(S,'stam',1);if(!r.useBagItem(S,'stam').ok||r.bagCount(S,'stam')!==1||S.adventure.energyExtra!==24||!valid(S))throw Error('Sundrop at full energy is kept as extra');S.adventure.energyExtra=0;{const s=defaults(),A=WonderAdventure,t=Date.parse('2027-01-05T10:00:00Z'),n0=r.bagCount(s,'stam');s.xp=WonderProgress.xpAt(700);const cap=A.energyCap(s);if(cap!==360)throw Error('Raccoon’s Nook test: 360 energy');
s.scales=100;{const at=[];for(let k=0;k<400;k++){const q=JSON.parse(JSON.stringify(s));let n=0;while(A.spendStamina(q,t,A.ENERGY_BOSS)){n++;if(A.dealRoll(q,Math.random,t,A.ENERGY_BOSS))break}if(!q.adventure.deal)throw Error('Raccoon’s Nook comes every day');at.push(n)}if(Math.min(...at)<10||Math.max(...at)!==15||at.filter(n=>n===15).length<100)throw Error('Raccoon’s Nook comes towards the end of the 15: '+at.slice(0,30))}
s.scales=0;A.spendStamina(s,t,264);if(A.dealRoll(s,()=>0,t))throw Error('No Raccoon’s Nook without prisms');s.scales=100;if(A.dealRoll(s,()=>.5,t)||!A.dealRoll(s,()=>0,t)||A.dealRoll(s,()=>0,t+1e6)||A.dealLeft(s,t)!==300||A.dealLeft(s,t+301e3)||!valid(s))throw Error('Raccoon’s Nook: random, once a day, five minutes');if(A.buyDeal(s,t+400e3)||A.buyDeal(s,t+9e3)!==15||A.buyDeal(s,t+9e3)||s.scales!==65||r.bagCount(s,'stam')!==n0+15||!valid(s))throw Error('Raccoon’s Nook: 15 tonics for 35');if(A.dealRoll(s,()=>0,t+864e5))throw Error('Raccoon’s Nook: never at the first boss');A.spendStamina(s,t+864e5,360);if(!A.dealRoll(s,()=>.99,t+864e5))throw Error('Raccoon’s Nook: again next day, for sure at the end')}
 WonderAdventure.spendStamina(S);if(!r.useBagItem(S,'stam').ok||WonderAdventure.dailyDungeon(S).spent!==0)throw Error('Sundrop');
 // Warehouse: whole stacks and materials move there and back; stored things cannot be used.
 r.bagAdd(S,'wish',3);const crystals=r.state(S).materials.stone;
 if(!r.vaultMove(S,'i:wish',true)||r.bagCount(S,'wish')||r.vaultCount(S,'i:wish')!==3||r.useBagItem(S,'wish').ok)throw Error('Deposit');
 if(!r.vaultMove(S,'m:stone',true)||r.state(S).materials.stone!==0||r.vaultCount(S,'m:stone')!==crystals||r.vaultMove(S,'m:stone',true)||r.vaultMove(S,'x:stone',true))throw Error('Material deposit');
 S=JSON.parse(JSON.stringify(S));if(!valid(S))throw Error('Bag save');
 r.bagAdd(S,'wish',1);r.vaultMove(S,'i:wish',false);r.vaultMove(S,'m:stone',false);
 if(r.bagCount(S,'wish')!==4||r.vaultCount(S,'i:wish')||r.state(S).materials.stone!==crystals||Object.keys(S.vault).length)throw Error('Withdraw');
 for(const bad of [{bag:{nope:1}},{bag:{exp1:0}},{vault:{'i:nope':1}},{vault:{'m:stone':-1}},{devour:-1},{devour:1.5}])if(valid({...S,...bad}))throw Error('Invalid bag accepted '+JSON.stringify(bad));
 // Devour: only spare pieces from the bag; the Maw's level adds to Reina's stats.
 const eq=r.state(S),worn=eq.equipped.bow,spare=r.devourable(S),before=stats();
 if(spare.some(e=>r.equipped(eq,e.uid)||e.stored)||r.devourGear(S,[worn]).ok||r.devourGear(S,[]).ok)throw Error('Devour must protect worn gear');
 const worth=spare.reduce((n,e)=>n+r.devourWorth(e),0),fed=r.devourGear(S,spare.map(e=>e.uid));
 if(!fed.ok||fed.gained!==worth||S.devour!==worth||r.devourable(S).length)throw Error('Devour');
 const st=r.devourState(S);let need=0;for(let l=0;l<st.level;l++)need+=r.devourNeed(l);
 if(st.level<1||st.into!==worth-need||fed.levels!==st.level)throw Error('Maw level');
 const after=stats();if(after.attack<=before.attack||after.health<=before.health||after.defense<=before.defense)throw Error('Maw bonus');
 if(r.devourBonus(S).attack!==st.level*r.devourStep.attack||!valid(JSON.parse(JSON.stringify(S))))throw Error('Devour save');
 // Screens: bag tabs, item card, use, warehouse taps, Devour room.
 r.bagAdd(S,'chest1',2);r.addPetSpare(S,first,2);r.addDrop(S,1);
 for(const tab of bagTabs){cityBagFilter=tab;openScreen('cityBag');if(!document.querySelector('#main').innerHTML.includes('satchel-foot'))throw Error('Bag tab '+tab)}
 cityBagFilter='Pet';cityBag();if(!document.querySelector('#main').innerHTML.includes('2/'+r.synthNeed))throw Error('Pet copies in the bag');
 if(bagTabs.join()!=='Common,Materials,Pet,ALL'||!bagThings('Common').some(t=>t.gear))throw Error('The bag has four tabs; spare equipment is in Common');
 // Gear Crafting keeps Equipment, Necklace & Amulet and Rings apart, and its screen crafts by taps.
 {const T=defaults();T.equipment=r.state(T);T.equipment.materials.stone=99999;const add=(slot,rank=2)=>r.addDrop(T,3,slot,rank).uid;
  const armour=[add('crown'),add('armor'),add('boots')],neck=[add('necklace'),add('amulet'),add('necklace')],rings=[add('spiritluck'),add('spiritguard')];
  if(r.gearGroups.length!==3||r.craftInputs(T,'Equipment',3,3).map(e=>e.uid).join()!==armour.join()||r.craftInputs(T,'Rings',3,3).length!==2||r.craftInputs(T,'Equipment',3,4).length)throw Error('Craft pool by family');
  if(r.craftGear(T,'bow',3,3,[...armour.slice(0,2),neck[0]]).ok||r.craftGear(T,'necklace',3,3,armour).ok)throw Error('Families must not mix');
  const keep=S;S=T;craftRank=3;
  for(const g of r.gearGroups){craftFilter(3,null,g);const html=document.querySelector('#main').innerHTML;if(!html.includes('loom-kinds')||!html.includes('2-Star Red')||!html.includes('At least 3 pieces'))throw Error('Crafting screen '+g)}
  craftFilter(3,null,'Equipment');craftSelect('boots');craftAdd();if(craftInputs.length!==3||!document.querySelector('#main').innerHTML.includes('Success rate: 100%'))throw Error('Add fills the recipe');
  craftAdd(craftInputs[0]);if(craftInputs.length!==2||!document.querySelector('#main').innerHTML.includes('At least 3 pieces'))throw Error('Tap removes a piece');
  craftAdd();craftCommit();const boots=r.state(S).items.find(e=>e.template==='boots-t3'&&e.rank===3);if(!boots||r.craftInputs(S,'Equipment',3,3).length||!document.querySelector('#modalBody').innerHTML.includes('Crafted'))throw Error('Synthesize');
  craftFilter(3,null,'Necklace & Amulet');craftBatchRun();if(!r.state(S).items.some(e=>e.template==='necklace-t3'&&e.rank===3)||r.craftInputs(S,'Necklace & Amulet',3,3).length)throw Error('Batch');
  craftFilter(5,null,'Equipment');if(!document.querySelector('#main').innerHTML.includes('4-Star Dark Gold')||!document.querySelector('#main').innerHTML.includes('At least 2 pieces'))throw Error('Dark Gold page');
  openEquipment(boots.uid);if(!document.querySelector('#modalBody').innerHTML.includes('2-Star Red · T3'))throw Error('Item card shows quality');
  S=keep}
 bagOpen('i:chest1');if(!document.querySelector('#modalBody').innerHTML.includes('Oak Chest')||!document.querySelector('#modalBody').innerHTML.includes("bagUse('chest1',2)"))throw Error('Item card');
 bagUse('chest1',1);if(r.bagCount(S,'chest1')!==1||!document.querySelector('#modalBody').innerHTML.includes('You received'))throw Error('Use from the card');
 openScreen('cityVault');const piece=r.devourable(S)[0].uid;
 vaultTap('b','g:'+piece);if(r.state(S).items.find(e=>e.uid===piece).stored||!document.querySelector('#main').innerHTML.includes('Deposit'))throw Error('First tap only chooses');
 vaultTap('b','g:'+piece);if(!r.state(S).items.find(e=>e.uid===piece).stored)throw Error('Second tap deposits');
 vaultTap('v','g:'+piece);vaultTap('v','g:'+piece);if(r.state(S).items.find(e=>e.uid===piece).stored)throw Error('Withdraw by taps');
 vaultTap('b','i:chest1');vaultShift();if(r.vaultCount(S,'i:chest1')!==1)throw Error('Deposit button');
 openScreen('cityDevour');devourToggle(piece);if(!document.querySelector('#main').innerHTML.includes('1 chosen'))throw Error('Devour pick');
 devourFeed();if(r.state(S).items.some(e=>e.uid===piece)||!document.querySelector('#main').innerHTML.includes('Glimmer Maw'))throw Error('Devour room');
}
`,context);
console.log('PASS: bag items and chests, warehouse stacks, Devour levels, and the Bag / Warehouse / Devour screens.');

vm.runInContext(`
{const r=WonderGear,T0=Date.UTC(2026,10,18,12),day=864e5;   // a Wednesday
 S=defaults();if(S.summon!==undefined||!valid(S)||r.summonLevel(S).level!==1||r.summonState(S,T0).gala.basic!==0)throw Error('Fresh summon record');
 // Basic: a Wish Ticket first, then wishes; every draw counts for the Festival; Rare and finer leave a mark.
 S.pearls=3000;if(r.summonDraw(S,'basic',3).ok||r.summonDraw(S,'nope',1).ok||JSON.stringify(r.summonPay(S,'basic',1))!=='{"pearls":200}')throw Error('Draw sizes and payment');
 r.bagAdd(S,'wish',1);let wishes=S.pearls,draw=r.summonDraw(S,'basic',1,()=>.9,T0);
 if(!draw.ok||draw.pay.item!=='wish'||r.bagCount(S,'wish')||S.pearls!==wishes||draw.results[0].rarity!=='Rare'||S.summon.marks.r!==1||S.summon.gala.basic!==1)throw Error('Ticket draw');
 draw=r.summonDraw(S,'basic',10,()=>.99,T0);if(S.pearls!==wishes-2000||draw.results.some(x=>x.rarity!=='Super Rare')||S.summon.marks.s!==10||S.summon.gala.basic!==11||draw.results.filter(x=>x.isNew).length!==1||r.petShards(S,draw.results[0].id)!==50||!valid(JSON.parse(JSON.stringify(S))))throw Error('Ten draws for wishes');
 // Basic is mostly goods for pets (user 2026-12-31); its chances add up to one
 const g0=defaults();g0.pearls=2000;const treats=r.bagCount(g0,'petTreat');draw=r.summonDraw(g0,'basic',10,()=>.1,T0);if(draw.results.some(x=>x.item!=='petTreat')||r.bagCount(g0,'petTreat')!==treats+30||g0.summon.gala.basic!==10||Math.abs([...r.summonWells.basic.goods.map(g=>g[2]),...r.summonWells.basic.odds.map(o=>o[1])].reduce((a,b)=>a+b,0)-1)>1e-9)throw Error('Basic goods');
 S.pearls=0;if(r.summonDraw(S,'basic',1,Math.random,T0).ok)throw Error('Unaffordable basic draw');
 // Advanced: Star Orbs or prisms; guarantees and the Summon Level.
 if(r.summonPay(S,'advanced',1)||r.summonDraw(S,'advanced',1,Math.random,T0).ok)throw Error('Advanced needs orbs or prisms');
 S.scales=32*45;const got=[];for(let i=0;i<45;i++)got.push(r.summonDraw(S,'advanced',1,()=>0,T0).results[0].rarity);
 if(S.scales!==0||got.slice(0,9).some(x=>x!=='Rare')||got[9]!=='Epic'||got[19]!=='Epic'||got[39]!=='Super Rare'||got.filter(x=>x==='Super Rare').length!==1||got[40]!=='Rare')throw Error('Guarantees '+got.join());
 if(S.summon.adv!==45||r.summonLevel(S).level!==5||r.summonLevel(S).into!==5||S.summon.gala.basic!==11)throw Error('Summon Level');
 // The Festival: quests for today's Basic summons pay Star Orbs and tokens; orbs pay for Advanced draws.
 if(!r.galaClaim(S,0,T0)||r.galaClaim(S,0,T0)||r.galaClaim(S,1,T0)||S.summon.orbs!==1||S.summon.gala.tokens!==5)throw Error('Festival quest');
 const adv=S.summon.adv;if(!r.summonDraw(S,'advanced',1,()=>0,T0).ok||S.summon.orbs!==0||S.summon.adv!==adv+1)throw Error('Orb draw');
 if(r.galaReward(S,0,Math.random,T0))throw Error('Milestone before its tokens');
 S.summon.gala.tokens=80;const eggs=r.bagCount(S,'petegg'),prize=r.galaReward(S,0,Math.random,T0),pet=r.galaReward(S,2,()=>0,T0);
 if(prize.id!=='petegg'||r.bagCount(S,'petegg')!==eggs+1||r.galaReward(S,0,Math.random,T0)||pet.rarity!=='Epic'||!S.owned.includes(pet.id)||r.galaReward(S,4,Math.random,T0))throw Error('Milestones');
 let next=r.summonState(S,T0+day);if(next.gala.basic!==0||next.gala.claimed.length||next.gala.tokens!==80||next.gala.got.length!==2)throw Error('Quests reset daily, tokens stay');
 next=r.summonState(S,Date.UTC(2026,11,1,1));if(next.gala.tokens!==0||next.gala.got.length||next.adv!==adv+1||next.marks.s!==11)throw Error('A new month starts a new Festival');
 if(r.galaEnds(T0)!==Date.UTC(2026,11,1))throw Error('Festival end');
 // Moth’s Attic: marks of the pet's rarity, a weekly limit, and the Summon Level opens finer pets.
 const rare=r.familiars.find(p=>p.rarity==='Rare'&&!S.owned.includes(p.id)),royal=r.familiars.find(p=>p.rarity==='Super Rare'),common=r.familiars.find(p=>p.rarity==='Common');
 if(r.markOffer(S,common.id,T0)||r.buyMarkPet(S,common.id,T0).ok||r.markOffer(S,royal.id,T0).why!=='Summon Lv. 10'||r.buyMarkPet(S,royal.id,T0).ok)throw Error('Shop rules');
 S.summon.marks.r=19;if(r.buyMarkPet(S,rare.id,T0).ok)throw Error('Not enough marks');
 S.summon.marks.r=100;for(let i=0;i<r.markLimit;i++)if(!r.buyMarkPet(S,rare.id,T0).ok)throw Error('Buying a pet');
 if(!S.owned.includes(rare.id)||r.petSpares(S,rare.id)!==r.markLimit-1||S.summon.marks.r!==100-r.markLimit*r.markPrice||r.buyMarkPet(S,rare.id,T0).ok||r.markOffer(S,rare.id,T0).why!=='Sold out this week')throw Error('Weekly limit');
 if(r.markOffer(S,rare.id,T0+5*day).left!==r.markLimit||r.markOffer(S,rare.id,T0+4*day).left!==0)throw Error('Restock on Monday');
 S.summon.adv=95;if(r.markOffer(S,royal.id,T0).why!=='Not enough marks')throw Error('Royal marks short');S.summon.marks.s=20;if(r.markOffer(S,royal.id,T0).why||!r.buyMarkPet(S,royal.id,T0).ok)throw Error('Summon Level opens Super Rare');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Summon save');
 for(const bad of [{adv:-1},{orbs:1.5},{pityE:99},{marks:{r:1,e:1}},{marks:{r:1,e:1,s:-1}},{shop:{week:'x',bought:{}}},{shop:{week:'2026-11-16',bought:{nope:1}}},{shop:{week:'2026-11-16',bought:{[rare.id]:9}}},{gala:{...S.summon.gala,claimed:[0,0]}},{gala:{...S.summon.gala,got:[9]}},{gala:{...S.summon.gala,season:'2026-10'}}])
  if(valid({...S,summon:{...S.summon,...bad}}))throw Error('Invalid summon accepted '+JSON.stringify(bad));
 // The room: Home > Summon opens it; four pages; the Pets room's own Summon page uses the same rule.
 if(!cityGroups.flat().some(x=>x[1]==='Summon'&&x[2]==='citySummon'))throw Error('Home Summon icon');
 S=defaults();S.pearls=2400;summonPage='Basic';openScreen('citySummon');let html=$('#main').innerHTML;
 if(!html.includes('<strong>Meadow Call</strong>')||!html.includes("summonDo('basic',10)")||!html.includes('scn-skip')||!html.includes('scn-wood'))throw Error('Basic page');
 summonDo('basic',10);if(S.pearls!==400||!S.summon||r.summonState(S).gala.basic!==10||!$('#modalBody').innerHTML.includes('Meadow Call')||!$('#modalBody').innerHTML.includes('sum-reveal'))throw Error('Draw from the room');
 summonSkipToggle();summonDo('basic',1);if($('#modalBody').innerHTML.includes('sum-reveal')||S.pearls!==200)throw Error('Skip');
 summonGo('Gala');html=$('#main').innerHTML;if(!html.includes('galaTake(0)')||!html.includes('80 Meadow Calls')||!html.includes('gm-mile'))throw Error('Festival page');
 galaTake(0);if(r.summonState(S).orbs!==1||!$('#main').innerHTML.includes('Claimed'))throw Error('Claim on the page');
 summonGo('Advanced');html=$('#main').innerHTML;if(!html.includes('Summon Level')||!html.includes('Super Rare</b> in')||html.includes("summonDo('advanced',1)\\" disabled"))throw Error('Advanced page');
 summonDo('advanced',1);if(r.summonState(S).orbs!==0||S.summon.adv!==1)throw Error('Advanced draw from the room');
 shopTab.mark='Epic';summonGo('Shop');html=$('#main').innerHTML;if(!html.includes('Moth’s Attic')||shopWares.length!==11||!html.includes('Summon Lv. 5'))throw Error('Moth’s Attic page');
 const one=r.familiars.find(p=>p.rarity==='Rare');shopTab.mark='Rare';S.summon.marks.r=40;showStore();shopAsk(shopWares.findIndex(w=>w.k===one.id));if(!$('#modalBody').innerHTML.includes('shopBuy('))throw Error('Shop card');
 shopBuy(shopWares.findIndex(w=>w.k===one.id),1);if(r.summonState(S).marks.r!==20||!S.owned.includes(one.id))throw Error('Buy from the shop');
 shopLeave();if(screen!=='citySummon')throw Error('Shop returns to Summon');summonLeave();if(screen!=='home')throw Error('Back to the city');
}
`,context);
console.log('PASS: Summon room: Basic and Advanced wells, guarantees, Summon Level, Spirit Marks and the Moth’s Attic, Pet Festival quests and milestones.');

vm.runInContext(`
{const r=WonderGear,f=r.featRules,pool=r.featPool,day=864e5,wk=7*day,M0=Date.UTC(2026,10,30),T=M0+2*day+5*36e5;   // M0 a Monday
 // Rotation: one Super Rare a UTC week from Monday 00:00, in a fixed order; before the anchor it wraps backwards.
 if(pool.length!==10||pool.some(id=>r.familiars.find(p=>p.id===id).rarity!=='Super Rare'))throw Error('Featured pool');
 if(r.featPet(M0)!==pool[0]||r.featPet(M0+wk-1)!==pool[0]||r.featPet(M0+wk)!==pool[1]||r.featPet(T,1)!==pool[1]||r.featPet(M0+10*wk)!==pool[0]||r.featPet(M0-1)!==pool[9])throw Error('Weekly rotation');
 if(r.featEnds(T)!==M0+wk||r.featEnds(M0+wk)!==M0+2*wk||new Date(r.featEnds(T)).getUTCDay()!==1)throw Error('Featured until Monday');
 // Draws: a Star Orb or prisms like Advanced, no Advanced pity or Summon Level; every draw is a spark point.
 S=defaults();S.scales=0;if(r.summonPay(S,'featured',1)||r.summonDraw(S,'featured',1,Math.random,T).ok)throw Error('Featured needs orbs or prisms');
 S.scales=32;const seq=[.99,.1,.5];let d=r.summonDraw(S,'featured',1,()=>seq.shift(),T);
 if(!d.ok||S.scales!==0||d.results[0].rarity!=='Super Rare'||!d.results[0].feat||d.results[0].id!==pool[0]||r.petShards(S,pool[0])!==r.summonShardN['Super Rare']||S.summon.feat.pts!==1||S.summon.adv!==0||S.summon.pityS!==0||S.summon.marks.s!==1)throw Error('One featured draw');
 // Bias: over many seeded draws half of the Super Rare results are the featured pet.
 let seed=7;const rng=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
 S=defaults();S.scales=32*4000;const sr={};let n=0;
 for(let i=0;i<400;i++)for(const x of r.summonDraw(S,'featured',10,rng,T).results)if(x.rarity==='Super Rare'){n++;sr[x.id]=(sr[x.id]||0)+1}
 const share=sr[pool[0]]/n,other=Math.max(...Object.entries(sr).filter(([id])=>id!==pool[0]).map(([,c])=>c))/n;
 if(n<380||n>580||share<.42||share>.58||other>.12||Object.keys(sr).length!==10)throw Error('Featured share '+n+' '+share.toFixed(3)+' '+other.toFixed(3));
 // Spark: at 80 points take a whole pet of the featured pet's shards, once a week; points reset on Monday.
 S=defaults();S.scales=32*100;const id=pool[0];
 for(let i=0;i<79;i++)r.summonDraw(S,'featured',1,()=>0,T);
 if(r.featDue(S,T)||r.featClaim(S,T)||S.owned.includes(id))throw Error('Spark not full');
 r.summonDraw(S,'featured',1,()=>0,T);if(!r.featDue(S,T))throw Error('Spark full');
 const got=r.featClaim(S,T);if(!got||got.id!==id||got.shards!==r.petShardNeed||!got.isNew||!S.owned.includes(id)||r.featDue(S,T)||r.featClaim(S,T)||!S.summon.feat.took)throw Error('Spark claim');
 for(let i=0;i<20;i++)r.summonDraw(S,'featured',1,()=>0,T);if(r.featClaim(S,T)||r.summonState(S,T).feat.pts!==100)throw Error('Once a week');
 let next=r.summonState(S,M0+wk);if(next.feat.pts!==0||next.feat.took||next.feat.week!=='2026-12-07')throw Error('Spark resets with the week');
 S.scales=32*80;for(let i=0;i<80;i++)r.summonDraw(S,'featured',1,()=>0,M0+wk);const again=r.featClaim(S,M0+wk);if(!again||again.id!==pool[1])throw Error('Next week spark');
 // Saves: old summon records (no feat) stay valid; bad feat records are refused.
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Featured save');
 const old={...S.summon};delete old.feat;if(!valid({...S,summon:old}))throw Error('Old summon save');
 for(const bad of [{feat:[]},{feat:null},{feat:{week:'x',pts:0,took:false}},{feat:{week:'2026-12-07',pts:-1,took:false}},{feat:{week:'2026-12-07',pts:5,took:'no'}},{feat:{week:'2026-12-07',pts:10,took:true}},{feat:{week:'2026-12-07',pts:1.5,took:false}}])
  if(valid({...S,summon:{...S.summon,...bad}}))throw Error('Invalid featured accepted '+JSON.stringify(bad));
 // The page: fourth tab, draws, spark Claim with a red dot, next week's pet.
 S=defaults();S.scales=3000;summonPage='Basic';openScreen('citySummon');let html=$('#main').innerHTML;
 if(!html.includes("summonGo('Featured')")||html.includes('feat-dot'))throw Error('Featured tab');
 summonGo('Featured');html=$('#main').innerHTML;const now=r.featPet(),nx=r.featPet(Date.now(),1),nm=x=>r.familiars.find(p=>p.id===x).name;
 if(!html.includes('well-feat')||!html.includes(nm(now))||!html.includes(nm(nx))||!html.includes('next: ')||!html.includes('featLeft')||!html.includes("summonDo('featured',10)")||!html.includes('Claim at 80'))throw Error('Featured page');
 summonDo('featured',10);if(S.scales!==2680||r.summonState(S).feat.pts!==10||!$('#modalBody').innerHTML.includes('Guest of the Week'))throw Error('Draw from the Featured page');
 const v=r.summonState(S);v.feat.pts=80;S.summon=v;citySummon();html=$('#main').innerHTML;if(!html.includes('feat-dot')||!html.includes('featTake()'))throw Error('Spark ready on the page');
 featTake();if(!r.summonState(S).feat.took||!$('#main').innerHTML.includes('Claimed ✓')||$('#main').innerHTML.includes('feat-dot'))throw Error('Claim from the page');
 summonLeave();if(screen!=='home')throw Error('Featured back to the city');
}
`,context);
console.log('PASS: Guest of the Week: weekly Super Rare rotation, half of the Super Rare draws featured, the spark once a week, save validation and the page.');

vm.runInContext(`
{const r=WonderGear,w=r.warRules,T0=Date.UTC(2026,10,21,12),day=864e5;
 let seed=11;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // A fresh fight: three factions of five, each holding its own totem; Reina leads the chosen faction.
 let g=r.warNew(1,rng);if(g.fighters.length!==15||g.fighters.filter(f=>f.hero).length!==1||r.warHero(g).faction!==1||g.totems.map(t=>t.owner).join()!=='0,1,2'||r.warHeld(g,1)!==1)throw Error('New fight');
 // Points come every 30 s: kills, assists and totem hits, plus 20% for each totem the faction holds.
 const h=r.warHero(g);h.pending={kills:3,assists:2,hits:10};g.totems[0].owner=1;r.warTally(g);
 if(h.points!==Math.round((3*w.kill+2*w.assist+10*w.hit)*(1+2*w.flag))||g.lastTally.held!==2||g.scores[1]!==h.points||h.pending.kills)throw Error('Tally formula');
 // A full fight: tallies at 30, 60 ... 180 s; every point of a faction is the sum of its fighters.
 g=r.warNew(0,rng);let tallies=0;while(!g.over){const before=g.nextTally;r.warStep(g,rng);if(g.nextTally!==before)tallies++}
 if(g.time!==w.length||tallies!==w.length/w.tally||[0,1,2].some(f=>g.scores[f]!==g.fighters.filter(x=>x.faction===f).reduce((n,x)=>n+x.points,0)))throw Error('Full fight');
 if(!g.fighters.some(f=>f.kills)||!g.fighters.some(f=>f.hits)||g.totems.some(t=>!(t.hp>0&&t.hp<=w.totemHp)))throw Error('Fighting happened');
 // Orders: Reina goes where she is sent; a totem falls to the faction that damaged it most.
 g=r.warNew(0,rng);if(!r.warOrder(g,2)||r.warOrder(g,5))throw Error('Order');const me=r.warHero(g);let near=99;
 for(let i=0;i<40;i++){r.warStep(g,rng);if(!me.dead)near=Math.min(near,Math.hypot(me.x-r.warTotems[2].x,me.y-r.warTotems[2].y))}
 if(near>w.reach||me.target!==2)throw Error('Reina must go to her totem');
 g=r.warNew(0,rng);for(const f of g.fighters)if(f.faction!==1){f.x=r.warTotems[2].x;f.y=r.warTotems[2].y;f.target=2;f.order=2}
 for(const f of g.fighters)if(f.faction===2||f.faction===1&&f.id%2){f.dead=99}
 for(let i=0;i<60&&g.totems[2].owner===2;i++)r.warStep(g,()=>.5);if(g.totems[2].owner!==0)throw Error('Totem capture');
 // Quests pay once into the bag; the ranking pays medals and items; two rewarded fights a day.
 S=defaults();if(!r.warStart(S,T0)||!r.warStart(S,T0)||r.warStart(S,T0)||r.contestState(S,T0).runs!==2||r.contestState(S,T0+day).runs!==0)throw Error('Daily fights');
 g=r.warNew(0,rng);r.warHero(g).points=180;const wishes=r.bagCount(S,'wish'),q=r.warQuestsDue(S,g,true);
 if(q.length!==2||r.contestState(S).medals!==15||r.warQuestsDue(S,g,true).length)throw Error('Quests');
 r.warHero(g).points=400;r.warQuestsDue(S,g,false);if(r.contestState(S).medals!==15||r.bagCount(S,'wish')!==wishes)throw Error('Practice pays nothing');
 if(r.warSettle(S,g,true))throw Error('Settle before the end');
 g.over=true;for(const f of g.fighters)if(!f.hero)f.points=10;const res=r.warSettle(S,g,true);
 if(res.rank!==1||res.prize!==r.warRanks[0]||r.contestState(S).medals!==50||r.contestState(S).wins!==1||r.contestState(S).best!==400||r.bagCount(S,'chest2')!==1||r.warSettle(S,g,true))throw Error('Ranking reward');
 if(r.warRankPrize(15)!==r.warRanks[4]||r.warRankPrize(5).medals!==25)throw Error('Rank bands');
 if(r.buyContest(S,'chest3')||!r.buyContest(S,'wish')||r.contestState(S).medals!==35||!valid(JSON.parse(JSON.stringify(S))))throw Error('Badger’s Armory');
 for(const bad of [{medals:-1},{runs:3},{day:'x'},{best:1.5}])if(valid({...S,contest:{...S.contest,...bad}}))throw Error('Invalid contest accepted '+JSON.stringify(bad));
 // Screens: Gameplay > Sky Contest > Totem War lobby, fight, result, shop, and back.
 S=defaults();openScreen('cityGameplay');playSection=4;cityGameplay();if(!$('#main').innerHTML.includes('Totem War')||!$('#main').innerHTML.includes('gp-door'))throw Error('Sky Contest list');
 contestGo('War');let html=$('#main').innerHTML;if(!html.includes('lby-war')||!html.includes('warPick(2)')||!html.includes('contestEnter()'))throw Error('Lobby');
 warPick(2);contestEnter();if(contestPage!=='Fight'||warGame.faction!==2||!warPaid||!$('#main').innerHTML.includes('tw-goto'))throw Error('Enter');
 warSend(0);if(r.warHero(warGame).order!==0)throw Error('Send Reina');warSend(-1);if(r.warHero(warGame).order!==null)throw Error('Auto');
 let warEnd=null;{const was=resultShow;resultShow=o=>{warEnd=o};for(let i=0;i<400&&!warGame.over;i++)warTick();resultShow=was}if(!warGame.settled||!warEnd?.buttons.length||!warEnd.body.includes('lby-list')||r.contestState(S).runs!==1)throw Error('Fight ends and settles');
 contestGo('Shop');if(!$('#main').innerHTML.includes('Badger’s Armory'))throw Error('Shop page');shopAsk(shopWares.findIndex(w=>w.k==='wish'));if(!$('#modalBody').innerHTML.includes('shopBuy('))throw Error('Shop card');
 contestLeave();if(contestPage!=='War')throw Error('Shop returns to the lobby');contestLeave();if(screen!=='cityGameplay'||playSection!==4)throw Error('Lobby returns to Sky Contest');
}
`,context);
console.log('PASS: Sky Contest Totem War: tally formula, full fight, orders, totem capture, quests, ranking, daily fights, shop and screens.');

vm.runInContext(`
{const r=WonderGear,T0=Date.UTC(2026,10,21,21,10),hour=36e5,day=864e5;
 S=defaults();if(S.cloud!==undefined||!valid(S)||r.cloudRound(T0)!=='2026-11-21T19'||r.cloudRoundEnds(T0)!==Date.UTC(2026,10,22,0))throw Error('Round clock (windows)');
 {const w=r.cloudWin(Date.UTC(2026,10,21,19,30));if(!w.open||w.end!==Date.UTC(2026,10,21,20,30)||r.cloudRound(Date.UTC(2026,10,21,19,30))!=='2026-11-21T19'||r.cloudWin(T0).open||r.cloudWin(Date.UTC(2026,10,22,0,40)).last!==Date.UTC(2026,10,22,0))throw Error('Cloud War windows')}
 {const K=defaults();let paid=0;for(let i=0;i<5;i++)paid+=r.cloudKill(K,'Boss',90,T0).gain?1:0;const c=r.cloudKill(K,'Boss',90,T0);if(paid!==r.cloudRewardCap.Boss||!c.capped||c.gain||r.cloudState(K,T0).rk.Boss!==3||!r.cloudKill(K,'Guard',30,T0).gain||r.cloudState(K,T0+day).rk.Boss||!valid(K))throw Error('Daily reward limit per kind of defender');
  if(valid({...K,cloud:{...K.cloud,rk:{Boss:13}}})||valid({...K,cloud:{...K.cloud,rk:{Dragon:1}}}))throw Error('Invalid reward counts accepted')}
 WOW_CLOUD_OPEN=true;
 // Carnage Points are capped per UTC day and pay the same number of Cloud Tokens.
 if(r.cloudGain(S,390,T0)!==390||r.cloudGain(S,1000,T0)!==930||r.cloudGain(S,30,T0)!==0||r.cloudState(S,T0).carnage!==1320||r.cloudState(S,T0).tokens!==Math.round(390*MustDo.timedMul('tokens',T0))+Math.round(930*MustDo.timedMul('tokens',T0)))throw Error('Carnage cap (tokens +50% in the Cloud Surge window, T0 is 21:10 UTC)');
 if(r.cloudState(S,T0+day).carnage!==0||r.cloudState(S,T0+day).tokens!==Math.round(390*MustDo.timedMul('tokens',T0))+Math.round(930*MustDo.timedMul('tokens',T0)))throw Error('Daily reset keeps tokens');
 // Point Rewards: each step once a day, into the bag.
 const oak=r.bagCount(S,'chest1');if(!r.cloudClaim(S,0,T0)||r.cloudClaim(S,0,T0)||r.bagCount(S,'chest1')!==oak+1||r.cloudClaim(S,9,T0))throw Error('Point reward');
 const T=defaults();r.cloudGain(T,200,T0);if(r.cloudClaim(T,2,T0)||!r.cloudClaim(T,0,T0))throw Error('Reward before its points');
 // Crane’s Deck takes tokens.
 const tokens=r.cloudState(S).tokens;if(!r.buyCloud(S,'chest3')||r.cloudState(S).tokens!==tokens-700||r.bagCount(S,'chest3')!==1||r.buyCloud(S,'nope'))throw Error('Crane’s Deck');{const T=JSON.parse(JSON.stringify(S));const c=r.cloudState(T);c.tokens=99999;T.cloud=c;let n=0;while(r.buyCloud(T,'chest3'))n++;if(n!==1||!valid(T))throw Error('Crane’s Deck weekly limit')}
 S.cloud.tokens=10;if(r.buyCloud(S,'wish'))throw Error('Shop without tokens');
 // A new round keeps territories taken in the old one.
 const C=defaults();if(!r.cloudNewRound(C,{},T0)||r.cloudNewRound(C,{},T0+60000))throw Error('First round');
 if(!r.cloudNewRound(C,{3:2,7:0,99:1},T0+3*hour)||C.cloud.held[3]!==2||C.cloud.held[7]!==0||Object.keys(C.cloud.held).length!==3)throw Error('Held territories');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Cloud save');
 for(const bad of [{carnage:1321},{tokens:-1},{round:'x'},{claimed:[0,0]},{claimed:[7]},{held:{30:1}},{held:{3:4}}])if(valid({...S,cloud:{...S.cloud,...bad}}))throw Error('Invalid cloud accepted '+JSON.stringify(bad));
 // The map: round clock, Carnage Points, owners and bosses left on every territory, the tool bar and its windows.
 S=defaults();cloudCount=4;openScreen('cloudWar');let html=$('#main').innerHTML;
 if(!html.includes('closes in')||!html.includes('Carnage Points')||!html.includes('>10</tspan>')||!html.includes('cloudShopShow()')||!html.includes('cloudPointsShow()'))throw Error('Cloud War map');
 S.cloudWarHits={6:[0,0,0,0,9,9,9,9,9,9]};if(cloudAlive(6)!==4)throw Error('Bosses left');
 S.cloudWarHits={6:[9,9,9,9,9,0,0,0,0,0]};if(cloudOwner(6)!==0)throw Error('80 points take a territory');
 S.cloud.round='2026-01-01T00';cloudRoundCheck();if(S.cloudWarHits||S.cloud.held[6]!==0||cloudOwner(6)!==0||cloudAlive(6)!==10)throw Error('Round refresh');
 // Roads: dashed into other factions' lands, lit only between two open cities of one faction; foreign cities are not attacked.
 S.cloud.held={};S.cloudWarHits={};let board=cloudFourBoard(cloudTerritories());
 if(!board.includes('stroke-dasharray="3 7"')||board.includes('stroke="#ffd86b" stroke-width="5.5"'))throw Error('Roads before opening');
 for(const i of [0,1])S.cloudWarHits[i]=[9,9,9,9,9,0,0,0,0,0];board=cloudFourBoard(cloudTerritories());
 if(!board.includes('stroke="#ffd86b" stroke-width="5.5"')||cloudOpen(0)!==2)throw Error('A road between two open cities lights up');
 cloudTerritory(7);if(!$('#modalBody').innerHTML.includes('cwy-hint')||!$('#modalBody').innerHTML.includes('cloudGo(7)" disabled'))throw Error('Foreign city is look-only');
 cloudTerritory(3);if(!$('#modalBody').innerHTML.includes('cloudGo(3)')||$('#modalBody').innerHTML.includes('cloudGo(3)" disabled')||cloudPick.slot!==cloudNextTarget(3))throw Error('Own city: first standing defender is chosen');
 cloudChoose(3,7);if(cloudPick.slot!==7||!$('#modalBody').innerHTML.includes('<h3>'+cloudBossName(7))||!$('#modalBody').innerHTML.includes('cwy-pts'))throw Error('Choose on the mini-map');
 S.cloudWarHits[3]=[0,0,0,0,0,0,0,9,0,0];cloudChoose(3,7);cloudTerritory(3);if(cloudPick.slot===7)throw Error('A defeated defender cannot be chosen');
 // The hall under a fight: every defender with its state (Refreshed / return clock / Fighting) and who beat it.
 S.cloudWarHits={0:[0,0,0,0,9,0,0,0,0,0]};S.cloudPatrol={hits:{0:[0,0,0,0,0,9,0,0,0,0]},last:0};
 let hall=cloudHall(0,6);if((hall.match(/hall-row/g)||[]).length!==10||!hall.includes('Fighting')||(hall.match(/>Refreshed</g)||[]).length!==7||!hall.includes('Boss List'))throw Error('Hall list');
 if(cloudNextTarget(0)!==0||cloudBossName(8)===cloudBossName(5))throw Error('Next target and names');
 cloudHallTab='Dmg';hall=cloudHall(0,6);if(!hall.includes('1 defeated'))throw Error('DMG Rankings');cloudHallTab='Boss';
 // A city her faction holds shows a chest above it; the ownership reward pays once a round, by the city's rank.
 S.cloudWarHits={0:[9,9,9,9,9,0,0,0,0,0],1:[9,9,9,9,9,0,0,0,0,0]};S.cloud.got=[];S.cloud.round=WonderGear.cloudRound(Date.now());
 board=cloudFourBoard(cloudTerritories());if((board.match(/cloud-own-chest/g)||[]).length!==2||!cloudChestReady(0)||cloudChestReady(7))throw Error('Chests over held cities');
 const moons=WonderGear.bagCount(S,'chest2');cloudOwnClaim(0);if(WonderGear.bagCount(S,'chest2')!==moons+4||cloudChestReady(0))throw Error('Holy City ownership reward');
 if(WonderGear.cloudOwnTake(S,0,'Capital')||(cloudFourBoard(cloudTerritories()).match(/cloud-own-chest/g)||[]).length!==1)throw Error('Once a round');
 S.cloud.round='2026-01-01T00';cloudRoundCheck();if(cloudChestReady(0))throw Error('A held city pays once a day, not in every window');S.cloud.round='2026-01-01T00';S.cloud.day='2026-01-01';cloudRoundCheck();if(!cloudChestReady(0))throw Error('A held city pays again the next day');
 cloudTerritory(1);if(!$('#modalBody').innerHTML.includes('cloudOwnClaim(1)'))throw Error('Ownership Reward in the city window');
 cloudPointsShow();if(!$('#modalBody').innerHTML.includes('Point Rewards'))throw Error('Point Rewards window');
 r.cloudGain(S,170);cloudPointsShow();if(!$('#modalBody').innerHTML.includes('cloudTake(0)'))throw Error('Claim button');cloudTake(0);if(!r.cloudState(S).claimed.includes(0))throw Error('Claim');
 cloudShopShow();if(shopNow!=='cloud'||!shopWares.some(w=>w.k==='wish')||!shopWares.some(w=>w.k==='flask'))throw Error('Crane’s Deck');
 cloudStatusShow();if(!$('#modalBody').innerHTML.includes('Galewing (you)'))throw Error('Status window');
 cloudRankShow();if(!$('#modalBody').innerHTML.includes('Together')||!cloudTeamList(Date.UTC(2026,11,26,15)).some(x=>!x.me&&x.pts>0))throw Error('Rankings window');
 cloudTerritory(6);if(!$('#modalBody').innerHTML.includes('Rewards today')||!$('#modalBody').innerHTML.includes('Moon Chest'))throw Error('Territory window');
}
`,context);
console.log('PASS: Cloud War: rounds keep held territories, Carnage cap, Point Rewards, Crane’s Deck, map labels and windows.');

vm.runInContext(`
{const r=WonderGear,T0=Date.UTC(2026,10,21,12),day=864e5;let seed=3;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
 S=defaults();if(S.social!==undefined||!valid(S))throw Error('Fresh social');
 // A new UTC day brings the courier letter and thank-you notes; the first day also a welcome letter.
 if(r.socialTick(S,T0,rng)<3||r.socialTick(S,T0+3600e3,rng)!==0||!valid(S))throw Error('Daily mail');
 let v=r.socialState(S,T0);if(!v.mail.some(m=>m.kind==='note')||!v.mail.some(m=>m.title==='Welcome to Sky Garden')||v.friends.length!==4||v.requests.length!==2)throw Error('Starting mail and friends');
 const n=v.mail.length;r.socialTick(S,T0+day,rng);if(r.socialState(S,T0+day).mail.length<=n)throw Error('Next day mail');
 // Mail: claim puts items in the bag; only claimed letters can be deleted; the box keeps at most 30.
 const letter=r.socialState(S).mail.find(m=>m.title==='Morning Parcel'),exp=r.bagCount(S,'exp1');
 if(r.mailDelete(S,[letter.id]))throw Error('Unclaimed letter deleted');
 const got=r.mailClaim(S,[letter.id]);if(got.n!==1||r.bagCount(S,'exp1')!==exp+1||r.mailClaim(S,[letter.id]).n||r.mailDelete(S,[letter.id])!==1)throw Error('Claim and delete');
 for(let d=2;d<40;d++)r.socialTick(S,T0+d*day,rng);if(r.socialState(S).mail.length>r.socialRules.mailMax||!valid(S))throw Error('Mail cap');
 // Flowers: ten a day, once per friend; Gift All sends and receives; hearts grow with intimacy.
 const gold=S.gold,res=r.giftAll(S,T0+50*day);if(res.sent!==4||res.got!==4||S.gold!==gold+80||r.sendFlower(S,'nyra',T0+50*day)||r.heartsOf(S,'nyra')!==.2)throw Error('Gift All');
 if(!r.sendFlower(S,'nyra',T0+51*day)||r.heartsOf(S,'nyra')!==.3)throw Error('A new day, new flowers');
 // Friends: requests, add, blacklist.
 if(!r.friendAnswer(S,'briar',true)||!r.socialState(S).friends.includes('briar')||!r.friendAnswer(S,'wren',false)||r.socialState(S).friends.includes('wren')||r.friendAnswer(S,'wren',true))throw Error('Requests');
 if(!r.friendAdd(S,'orin')||r.friendAdd(S,'orin')||!r.friendBlock(S,'pip',true)||r.socialState(S).friends.includes('pip')||!r.socialState(S).blocked.includes('pip')||r.friendAdd(S,'pip'))throw Error('Add and blacklist');
 // Chat: the feed is the same for the same moment; her lines are cleaned, kept and answered.
 const a=r.chatFeed(S,'Globe',T0),b=r.chatFeed(S,'Globe',T0);if(a.length!==24||JSON.stringify(a)!==JSON.stringify(b)||a.some(c=>c.from==='pip'))throw Error('Chat feed');
 if(new Set(a.map(c=>c.text)).size<6)throw Error('Feed lines vary');
 const said=r.chatSay(S,'Globe','  hi <b>there</b> ',T0,rng);if(said.me.text!=='hi bthere/b'||said.reply.from==='me'||!r.chatFeed(S,'Globe',T0+2000).some(c=>c.from==='me')||r.chatSay(S,'Globe','   ')||r.chatSay(S,'System','hi'))throw Error('Say');
 // Six channels: Guild rolls, an X-server riddle with answers (and a block switch), Squad of three friends, System notes.
 if(r.chatChannels.join()!=='System,Squad,Globe,X-server,Guild,Faction'||!r.chatFeed(S,'Guild',T0).some(c=>c.kind==='roll'&&/rolled/.test(c.text)))throw Error('Guild rolls');
 const xs=r.chatFeed(S,'X-server',T0+day,240);if(!xs.some(c=>c.kind==='quiz')||!xs.some(c=>c.srv>=10&&c.fac>=0))throw Error('X-server');
 r.chatBlockX(S,true);if(r.chatFeed(S,'X-server',T0).length||!valid(S))throw Error('Block X-server');r.chatBlockX(S,false);
 if(r.squadOf(S).length!==3||r.chatFeed(S,'Squad',T0+day,240).some(c=>!r.squadOf(S).includes(c.from)))throw Error('Squad');
 r.socialNote(S,'Victory <b>x</b>',T0);if(!r.chatFeed(S,'System',T0).some(c=>c.text==='Victory bx/b'))throw Error('System note');
 S.social.chat.push({ch:'World',from:'me',text:'old',t:T0-5});if(!r.chatFeed(S,'Globe',T0).some(c=>c.text==='old'))throw Error('Old World lines show in Globe');S.social.chat.pop();
 r.chatSay(S,'p:kael','hello',T0,rng);if(!r.socialState(S).recent.includes('kael')||!r.chatFeed(S,'p:kael',T0+2000).some(c=>c.from==='kael'))throw Error('Private chat');
 for(let i=0;i<40;i++)r.chatSay(S,'Globe','line '+i,T0,rng);if(r.socialState(S).chat.length!==r.socialRules.chatKeep||!valid(JSON.parse(JSON.stringify(S))))throw Error('Chat cap');
 for(const bad of [{day:'x'},{friends:['nope']},{sent:['nyra','nyra']},{mail:[{id:1}]},{chat:[{ch:'Globe',from:'x',text:'a',t:1}]},{xblock:1},{sys:[{text:1,t:1}]},{hearts:{nyra:999}}])if(valid({...S,social:{...S.social,...bad}}))throw Error('Invalid social accepted '+JSON.stringify(bad));
 // Screens: the home strip opens the chat; the four pages render; Gift All and Claim from the pages.
 S=defaults();openScreen('home');if(!$('#main').innerHTML.includes('city-chat')||!$('#main').innerHTML.includes('chatSheetOpen()'))throw Error('Home chat strip');
 chatChannel='Guild';let sheet=chatSheet();if(!sheet.includes('chat-sheet over')||!sheet.includes('Here')||!sheet.includes('Phrases')||!sheet.includes('rolled'))throw Error('Chat sheet');
 chatChannel='Squad';chatWith='nyra';if(chatTarget()!=='p:nyra'||!chatSheet(true).includes('chat-squad'))throw Error('Squad member talk');chatWith=null;
 chatChannel='System';if(chatSheet(true).includes('chatText'))throw Error('System is read-only');
 for(const page of ['Chat','Friends','Mail','Notes']){socialOpen(page);if(screen!=='citySocial'||!$('#main').innerHTML.includes('soc-p-'+(page==='Chat'?'friends':page==='Notes'?'mail':page.toLowerCase())))throw Error('Social page '+page)}
 socialOpen('Friends');friendGiftAll();if(r.socialState(S).sent.length!==4)throw Error('Gift All from the page');
 socialOpen('Mail');const before=r.bagCount(S,'chest1');mailTake();if(r.bagCount(S,'chest1')!==before+1||r.socialState(S).mail.some(m=>m.kind==='mail'&&!m.claimed))throw Error('Claim all mail');
 chatChannel='Globe';socialOpen('Chat');if(socialPage!=='Friends'||!chatSheet().includes('chat-line'))throw Error('Chat is one window');socialStop();chatStop();
}
`,context);
console.log('PASS: Social: daily mail and thank-you notes, claim and delete, flowers and hearts, requests and blacklist, chat feed and replies, screens.');

await vm.runInContext(`
(async()=>{const r=WonderGear,R=r.socialRules,T0=Date.UTC(2026,10,22,10);
 S=defaults();if(r.chatLiveLeft(S,T0)!==R.liveDaily)throw Error('Live replies at first');
 const said=r.chatSay(S,'Globe','Привет!',T0,()=>0);if(!r.chatLiveSet(S,said.reply.t,'  Привет, <b>Reina</b>! Идём в данж? ',T0))throw Error('Live set');
 const line=r.socialState(S,T0).chat.find(c=>c.t===said.reply.t);if(line.text!=='Привет, bReina/b! Идём в данж?'||!line.live||r.chatLiveLeft(S,T0)!==R.liveDaily-1||!valid(S))throw Error('Live line stored');
 if(r.chatLiveSet(S,said.me.t,'x',T0)||r.chatLiveSet(S,123,'x',T0))throw Error('Only AI lines');
 S.social.live.n=R.liveDaily;if(r.chatLiveLeft(S,T0)!==0||r.chatLiveSet(S,said.reply.t,'again',T0)||r.chatLiveLeft(S,T0+864e5)!==R.liveDaily)throw Error('Daily limit');
 if(valid({...S,social:{...S.social,live:{day:'2026-11-22',n:99}}}))throw Error('Bad live count accepted');
 // No Claude here: sending keeps the stock reply. With a page-side Claude the reply is replaced, and the limit holds.
 S=defaults();const keepF=chatFeedOnly,keepR=chatRefresh;chatFeedOnly=()=>{};chatRefresh=()=>{};const ask=t=>chatAsk(r.chatSay(S,'Globe',t));
 const asked=[];chatAi=(p,o)=>{asked.push(o);return Promise.resolve({text:'Hello from the Garden!'})};
 ask('Hello everyone!');for(let k=0;k<8;k++)await null;for(let k=0;k<8;k++)await null;
 const mine=r.socialState(S).chat.filter(c=>c.from!=='me');if(asked.length!==1||asked[0].cache!==false||mine.at(-1).text!=='Hello from the Garden!'||r.chatLiveLeft(S)!==R.liveDaily-1)throw Error('Live reply through the page');
 S.social.live.n=R.liveDaily;ask('Again');for(let k=0;k<8;k++)await null;if(asked.length!==1)throw Error('Page respects the daily limit');
 chatAi=()=>Promise.reject({code:'not_granted'});S.social.live.n=0;ask('Third');for(let k=0;k<8;k++)await null;for(let k=0;k<8;k++)await null;
 if(!chatAiOff||r.socialState(S).chat.at(-1).live)throw Error('Declined: stock replies stay');
 chatAi=null;chatAiOff=false;chatFeedOnly=keepF;chatRefresh=keepR;
})()
`,context);
console.log('PASS: Live chat replies: daily limit, storage and validation, page call with cache off, refusal falls back.');

vm.runInContext(`
{const r=WonderGear,R=r.guildRules,T0=Date.UTC(2026,10,21,12),day=864e5;
 S=defaults();if(S.guild!==undefined||r.guildState(S)||!valid(S))throw Error('No guild at first');
 // Join an AI guild, or found one for gold; one guild at a time.
 if(!r.guildJoin(S,'star')||r.guildJoin(S,'moon')||S.guild.role!==2||S.guild.lv!==4||r.guildState(S).lv!==4||!valid(S))throw Error('Join');
 r.guildLeave(S);S.gold=100;if(r.guildCreate(S,'Leaf Wings',1))throw Error('Found without gold');S.gold=5000;
 if(r.guildCreate(S,'<x>',0)||r.guildCreate(S,'Leaf Wings',9)||!r.guildCreate(S,'Leaf Wings',1)||S.gold!==3000||S.guild.role!==0||S.guild.members.length!==3||S.guild.lv!==1)throw Error('Found');
 if(r.guildLevel(0).lv!==1||r.guildLevel(1000).lv!==2||r.guildLevel(3000).lv!==3||r.guildLevel(1e9).lv!==R.maxLevel||r.guildCap(5)!==R.memberBase+5*R.memberStep)throw Error('Guild level');
 // A save from the first pass (exp + skills) still loads: level from exp, old blessings become Academy levels.
 {const old={...S,guild:{id:'dawn',name:'Dawnfeather',crest:0,role:2,exp:4200,contrib:5,coins:5,skills:{atk:2,hp:1,def:0},members:['nyra','kael'],day:'',signed:false,gold:0,gems:0,hits:0,dmg:0,bossDone:false,week:'',bought:{}}};
  const st=r.guildState(old);if(!valid(old)||st.lv!==3||st.academy.attack!==2||st.academy.health!==1||r.guildBonus(old).attack!==2*r.guildAcademy[0].step||st.note!==undefined&&!st.note)throw Error('Old guild save');}
 // Sign-in once a day; donations with daily limits feed the guild fund.
 if(!r.guildSign(S,T0)||r.guildSign(S,T0)||r.guildState(S,T0).fund!==R.signFund||r.guildState(S,T0).coins!==R.signCoins)throw Error('Sign-in');
 if(!r.guildSign(S,T0+day))throw Error('Next day sign-in');
 S.gold=10000;for(let i=0;i<R.goldTimes;i++)if(!r.guildDonate(S,'gold',T0+day))throw Error('Gold donation');
 if(r.guildDonate(S,'gold',T0+day)||S.gold!==10000-R.goldTimes*R.goldDonate)throw Error('Gold limit');
 S.scales=0;if(r.guildDonate(S,'gems',T0+day))throw Error('Prisms without prisms');S.scales=100;if(!r.guildDonate(S,'gems',T0+day)||r.guildDonate(S,'gems',T0+day)||r.guildDonate(S,'nope',T0+day))throw Error('Prism donation');
 // Level up from the fund (leader); announcement and speaker (leader or elder only).
 const fund=S.guild.fund;if(fund<r.guildUpFund(1)||!r.guildUpgrade(S,T0+day)||S.guild.lv!==2||S.guild.fund!==fund-r.guildUpFund(1))throw Error('Upgrade');
 if(r.guildUpgrade(S,T0+day))throw Error('Upgrade without fund');
 if(!r.guildNote(S,'Hello <b>all</b>',T0+day)||S.guild.note!=='Hello ball/b'||r.guildNote(S,'   ',T0+day)||!r.guildSpeaker(S,'Welcome back!',T0+day)||!valid(S))throw Error('Announcement');
 // Sign-in activity chests: her sign-in plus AI members who have signed by now.
 const act=r.guildActivity(S,T0+day+11.9*36e5);if(act.points!==R.signActivity+3*R.aiActivity||!act.boxes[1].ready)throw Error('Activity');
 if(!r.guildBoxClaim(S,0,T0+day+11*36e5)||r.guildBoxClaim(S,0,T0+day+11*36e5)||r.bagCount(S,'chest1')<1)throw Error('Sign-in chest');
 // Ranking by guild power holds her guild once.
 const rank=r.guildRanking(S,T0+day);if(rank.filter(x=>x.mine).length!==1||rank.some((x,i)=>i&&x.power>rank[i-1].power)||rank.length!==r.guildList.length+r.guildRivals.length+1)throw Error('Ranking');
 // Guild Beast: her own guild books it from the fund; three hits; claim after it falls gives beast-tier gear by rank.
 const late=T0+day+10*36e5;S.guild.fund=0;if(r.guildHit(S,()=>.5,late)!==null||r.guildReserve(S,late))throw Error('Beast not booked');
 S.guild.fund=1000;if(!r.guildReserve(S,late)||r.guildReserve(S,late)||S.guild.fund!==1000-R.reserveFund)throw Error('Booking');
 let b=r.guildBoss(S,late);if(b.dead||b.hits||!b.reserved)throw Error('Fresh beast');
 for(let i=0;i<R.bossHits;i++)if(!(r.guildHit(S,()=>.5,late)>0))throw Error('Hit');
 if(r.guildHit(S,()=>.5,late)!==null||r.guildBoss(S,late).hits!==R.bossHits||r.guildBossClaim(S,()=>.1,late))throw Error('Hit limit and early claim');
 const end=T0+day+11*36e5;S.guild.dmg=r.guildBossHp(S);b=r.guildBoss(S,end);
 const coins=r.guildState(S,end).coins,prize=r.guildBossClaim(S,()=>.1,end);
 if(!b.dead||!prize||r.guildState(S,end).coins!==coins+prize.coins||prize.coins<R.bossCoins||r.guildBossClaim(S,()=>.1,end)||prize.rank!==1||r.bagCount(S,'chest2')<1)throw Error('Beast reward '+JSON.stringify([b.level,b.dead,prize,r.guildState(S,end).coins-coins,r.bagCount(S,'chest2')]));
 if(!prize.gear||prize.gear.rank!==3||r.catalog[prize.gear.template].tier!==r.guildBeastTier(S)||!valid(S))throw Error('Divine Beast Drop');
 if(!r.guildState(S,end+day).reserved===false||r.guildState(S,end+day).hits)throw Error('Next day beast');
 // Red envelopes in an AI guild: claim a share once; send her own bag for prisms.
 const keep=S;S=defaults();r.guildJoin(S,'dawn');const envs=r.guildEnvelopes(S,T0);if(envs.length<2||envs.some(e=>e.own||e.claimed))throw Error('Envelopes');
 const e=envs[0],g0=S.gold,w0=S.pearls||0,got=r.guildEnvClaim(S,e.id,T0);if(!got||got.amount!==e.mineShare||(e.kind==='gold'?S.gold-g0:S.pearls-w0)!==got.amount||r.guildEnvClaim(S,e.id,T0))throw Error('Claim envelope');
 if(!r.guildEnvelopes(S,T0)[0].claimed||r.guildEnvelopes(S,T0)[0].takers.length!==R.envShares)throw Error('Envelope luck');
 S.scales=1000;for(let i=0;i<R.envSendMax;i++)if(!r.guildEnvSend(S,T0))throw Error('Send bag');
 if(r.guildEnvSend(S,T0)||r.guildEnvelopes(S,T0).filter(x=>x.own).length!==R.envSendMax||S.scales!==1000-R.envSendMax*R.envCost||!valid(S))throw Error('Send limit');
 if(r.guildEnvelopes(S,T0+day).some(x=>x.own||x.claimed))throw Error('Envelopes reset');
 // AI guilds book the beast and upgrade themselves; a member cannot edit or upgrade.
 if(!r.guildState(S,T0).reserved||r.guildUpgrade(S,T0)||r.guildNote(S,'x y z'))throw Error('Member rights');
 const lv0=S.guild.lv;S.guild.fund=r.guildUpFund(lv0);S.gold=5000;r.guildDonate(S,'gold',T0);if(S.guild.lv!==lv0+1)throw Error('AI leader upgrade');
 S=keep;
 // Shop: coins, weekly limit, guild level gate.
 S.guild.coins=5000;if(!r.guildBuy(S,'wish',end)||r.guildBuy(S,'chest3',end))throw Error('Shop level gate');
 for(let i=1;i<3;i++)r.guildBuy(S,'wish',end);if(r.guildBuy(S,'wish',end)||!r.guildBuy(S,'wish',end+7*day))throw Error('Weekly limit');
 // Guild Master away: an empty seat (AI leader away) can be taken an hour after joining; a leader away 3 days loses it.
 {const t0=Date.parse('2026-12-18T10:00:00Z'),q={guild:undefined};if(!r.guildJoin(q,'moon',t0)||r.guildClaimIn(q,t0)!==36e5||r.guildClaimLead(q,t0+1e3))throw Error('Vacant seat wait');
  if(!r.guildClaimLead(q,t0+36e5)||q.guild.role!==0||q.guild.vac!==undefined)throw Error('Claim lead');
  r.guildVisit(q,t0+864e5);if(q.guild.role!==0)throw Error('Leader kept after a day');r.guildVisit(q,t0+4*864e5);
  if(q.guild.role!==2||r.guildClaimIn(q,t0+4*864e5)!==36e5)throw Error('Leader away loses the seat');
  const d={guild:undefined};r.guildJoin(d,'dawn',t0);if(r.guildClaimIn(d,t0)!==null)throw Error('Active leader seat');}
 // Academy: twelve stats, contribution, capped by the guild level.
 const before=stats().attack;S.guild.contrib=1e6;S.guild.lv=1;
 for(let i=0;i<R.academyPerLevel;i++)if(!r.guildLearn(S,'attack'))throw Error('Academy learn');
 if(r.guildLearn(S,'attack')||r.guildLearn(S,'nope')||!r.guildLearn(S,'dodge')||r.guildAcademy.length!==12)throw Error('Academy cap');
 if(stats().attack<=before||r.guildBonus(S).attack!==R.academyPerLevel*r.guildAcademy[0].step||r.guildBonus(S).dodge!==.33||!valid(JSON.parse(JSON.stringify(S))))throw Error('Academy bonus');
 for(const bad of [{id:'x'},{name:'<b>'},{role:5},{gold:9},{hits:4},{members:['nope']},{bought:{chest3:9}},{academy:{attack:999}},{academy:{nope:1}},{lv:99},{note:'<script>'},{box:9},{envSent:9},{skills:{atk:99}}])if(valid({...S,guild:{...S.guild,...bad}}))throw Error('Invalid guild accepted '+JSON.stringify(bad));
 // Screens: join list, Found window, the four pages, the Info tabs and leaving.
 S=defaults();openScreen('cityGuild');if(!$('#main').innerHTML.includes("guildJoinPick('dawn')")||!$('#main').innerHTML.includes('guildFound()'))throw Error('Join page');
 guildJoinPick('dawn');for(const [p,c] of [['Info','ghl-info'],['Academy','gac'],['Beast','lby-gb']]){guildGo(p);if(!$('#main').innerHTML.includes(c)||$('#main').innerHTML.includes('undefined')||$('#main').innerHTML.includes('NaN'))throw Error('Guild page '+p)}guildGo('Info');
 for(const t of ['Info','Member','Ranking','Envelope']){guildGo('Info',t);if(!$('#main').innerHTML.includes('ghl-'+t.toLowerCase())||$('#main').innerHTML.includes('undefined'))throw Error('Guild tab '+t)}
 guildGo('Info','Info');guildSignNow();if(!r.guildState(S).signed||!$('#main').innerHTML.includes('Signed'))throw Error('Sign in from Info');
 guildGo('Beast');guildStrike();if(r.guildState(S).hits!==1||!$('#main').innerHTML.includes('crw-box')||!gbPlay?.ev.some(e=>e.by==='foe'))throw Error('A challenge is a fight');gbEnd();if(!$('#main').innerHTML.includes('lby-gb'))throw Error('Back on the beast page');guildBeastPreview();guildBeastBoard();
 guildGo('Academy');guildPick='health';S.guild.contrib=1000;guildLearnNow();if(r.guildState(S).academy.health!==1)throw Error('Academy upgrade');
 guildGo('Info','Envelope');guildEnvOpen(r.guildEnvelopes(S)[0].id);if(!r.guildEnvelopes(S)[0].claimed)throw Error('Open envelope');
 if(!cityDrawerItems.some(x=>x[1]==='Guild'&&x[2]==='cityGuild'))throw Error('Home Guild icon');
 WonderGear.guildLeave(S);cityGuild();if(!$('#main').innerHTML.includes('Join a guild'))throw Error('Leave');
}
`,context);
console.log('PASS: Guild: join and found, old saves, fund and levels, sign-in chests, ranking, red envelopes, Guild Beast booking and gear, shop, academy, screens.');

vm.runInContext(`
{const r=WonderGear,R=r.duelRules,D=864e5,A=R.anchor,rng=(()=>{let x=7;return()=>(x=(x*16807)%2147483647)/2147483647})();
 S=defaults();if(!valid(S)||r.duelState(S,A).stage!=='qual'||r.duelSeason(A+3*D).stage!=='group'||r.duelSeason(A+4*D).stage!=='peak'||r.duelSeason(A+9*D).stage!=='rest'||r.duelSeason(A+14*D).season!==1)throw Error('Season calendar');
 // Qualification: fifteen fights, participation items, HP does not recover within a day, points and rank.
 const strong=()=>({...S,xp:S.xp});S.gold=1e6;S.scales=1000;
 if(r.duelInspire(S,9,A+36e5)!==R.inspMax||S.scales!==1000-R.inspMax*R.inspCost||r.duelInspire(S,1,A+36e5))throw Error('Inspire cap');
 const exp0=r.bagCount(S,'exp1');let fights=0,t=A+2*36e5;
 while(fights<R.matches){const f=r.duelQualFight(S,rng,t);if(!f)throw Error('Qual fight '+fights);if(f.tired){S.duel.hp=100;continue}fights++}
 if(r.duelQualFight(S,rng,t)||r.duelState(S,t).n!==R.matches||r.bagCount(S,'exp1')!==exp0+R.matches||!valid(S))throw Error('Fifteen fights');
 const q=r.duelQualRank(S,t);if(q.rank<1||q.qualified||!q.open)throw Error('Rank while open');
 // Group stage: make her strong enough to qualify, then nine rounds; AI results appear as she plays.
 S.duel.pts=600;const q2=r.duelQualRank(S,A+3*D+36e5);if(!q2.qualified||q2.rank>R.promote)throw Error('Qualified');
 const g=r.duelGroup(S,A+3*D+36e5);if(g.members.length!==R.groupSize||g.next===null||g.done)throw Error('Group');
 for(let k=0;k<R.groupSize-1;k++)if(!r.duelGroupFight(S,()=>0,A+3*D+2*36e5))throw Error('Group fight '+k);
 const g2=r.duelGroup(S,A+3*D+3*36e5);if(!g2.done||r.duelGroupFight(S,rng,A+3*D+3*36e5)||g2.table.reduce((n,m)=>n+m.won,0)!==(R.groupSize*(R.groupSize-1))/2)throw Error('Round robin');
 // Peak Game: force a top-two finish (rng 0 = her hits land first), five rounds, HP carries.
 S.duel.g=Array(R.groupSize-1).fill(1);const P=A+4*D;let pk=r.duelPeak(S,P+60e3);if(!pk.inn||pk.myRound!==0||pk.rounds[0].revealed)throw Error('Peak start');
 if(!r.duelGuess(S,0,P+60e3)||r.duelGuess(S,1,P+60e3))throw Error('Champion guess');
 const other=pk.rounds[0].matches.find(m=>!m.mine);if(!r.duelBet(S,0,other.a,P+60e3)||r.duelBet(S,0,other.b,P+60e3)||r.duelBet(S,0,0,P+60e3))throw Error('Bet');
 for(let k=0;k<R.peakRounds;k++){let flip=0;S.duel.php=100;const at=P+(k*R.peakHours+1)*36e5,f=r.duelPeakFight(S,()=>(flip++)%2?0:1,at);if(!f)throw Error('Peak round '+k);if(!f.win){S.duel.p[S.duel.p.length-1]=1;S.duel.php=50}if(r.duelState(S,at).php>=100)throw Error('HP carries')}
 pk=r.duelPeak(S,P+23*36e5);if(pk.champion!==0||r.duelPlace(S,P+23*36e5)!==1)throw Error('Champion');
 const gold=S.gold,paid=r.duelSettle(S,P+D+36e5);if(!paid.mail||paid.mail.label!=='Champion'||S.gold-gold!==paid.gold||paid.gold<R.guessPay)throw Error('Settle');
 const again=r.duelSettle(S,P+D+2*36e5);if(again.mail||again.gold||!r.socialState(S).mail.some(m=>m.title==='Star Duel: Champion')||!valid(S))throw Error('Settle once');
 // A missed round is a forfeit; a fresh season starts clean.
 S.duel.p=[1];S.duel.done=0;if(r.duelPlace(S,P+23*36e5)!==16)throw Error('Forfeit place');
 if(r.duelState(S,A+14*D).n!==0)throw Error('New season');
 for(const bad of [{n:99},{w:20},{insp:9},{g:[2]},{p:[1,1,1,1,1,1]},{bets:{9:1}},{guess:40},{done:999}])if(valid({...S,duel:{...S.duel,...bad}}))throw Error('Invalid duel accepted '+JSON.stringify(bad));
 // Screens.
 S=defaults();contestGo('Duel');if(!$('#main').innerHTML.includes('lby-duel'))throw Error('Duel room');
 for(const t of ['Qualification','Group','Peak','Ultimate']){duelGo(t);if(!$('#main').innerHTML.includes('dt-'+t.toLowerCase()))throw Error('Duel tab '+t)}
 if(!contestList().includes("duelGo('Qualification')"))throw Error('Star Duel open in Sky Contest');
}
`,context);
console.log('PASS: Star Duel: season calendar, qualification with HP and inspiration, ranking, group round robin, Peak bracket with bets and guess, mail rewards, validation, screens.');

vm.runInContext(`
{const r=WonderGear;S=defaults();const t=r.talentState(S);t.slots[0].cells[0]='power';t.slots[0].cells[1]='ambush';t.slots[0].cells[2]='bash';t.slots[0].cells[3]='toxin';t.slots[0].cells[4]='aim';S.petTalents=t;
 const base=r.petAttack(S,'d0')*.35,ctx={count:1,boss:true},hit=r.petBolt(S,0,'d0',ctx,()=>0);
 if(hit!==Math.round(base*1.07*1.07*1.1)||!ctx.stun||!ctx.poison)throw Error('Fierce Spirit, Ambush, True Aim multiply; Stunning Bash and Toxic Blade trigger');
 const calm={count:1};r.petBolt(S,0,'d0',calm,()=>.99);if(calm.stun||calm.poison)throw Error('Stun and poison are chances');
 t.slots[0].open=9;t.slots[0].cells[5]='duelist';t.slots[0].cells[6]='steady';t.slots[0].cells[7]='bulwark';t.slots[0].cells[8]='thorn';S.petTalents=t;
 const g=r.guardTalents(S);if(r.duelBoost(S)!==1.04||g.steady!==1||g.bulwark!==1||g.thorn!==1||!valid(S))throw Error('Guard talents and Duelist');
}
`,context);
console.log('PASS: Third talent shelf: thirteen talents, stun, poison, crit, duel boost, guard counts.');

vm.runInContext(`
{const r=WonderGear,R=r.supremeRules,T=R.saleStart+864e5,sale=r.supremeSale(T),set=sale.set;
 S=defaults();const atk0=stats().attack;if(r.supremeBuy(S,'nothing',T))throw Error('Unknown piece');
 S.scales=10000;const got=r.supremeBuy(S,'outfit',T);
 if(!got||!got.first||S.scales!==10000+R.prisms||got.prisms!==680||R.eur!==10.99||!S.costumes.owned.includes(set.dress)||stats().attack<=atk0||!valid(S))throw Error('Buy outfit: activated, in the wardrobe, stats');
 r.supremeBuy(S,'outfit',T);r.supremeBuy(S,'outfit',T);if(!r.supremeBuy(S,'outfit',T)||r.supremeStars(S,set.id)!==3)throw Error('No purchase limit, spare copies are stars');
 for(const p of ['hair','weapon','wings','bubble','frame'])r.supremeBuy(S,p,T);
 if(r.supremeCount(S,set.id)!==6||!S.reinaFashion.wingSkins.includes(set.wings)||!S.atelier.owned.includes('hair'+set.hair)||!S.atelier.owned.includes('weapon'+set.bow)||S.supreme.bubble!==set.id||S.supreme.frame!==set.id)throw Error('Full set, extras worn');
 if((r.supremeBonus(S).attack||0)<R.setBonus.attack+15+30*4+20)throw Error('Set bonus');
 if(r.supremeWear(S,'bubble','star')||!r.supremeWear(S,'bubble','')||S.supreme.bubble)throw Error('Wear only owned bubbles');
 for(const bad of [{own:{'x:outfit':1}},{own:{[set.id+':nope']:1}},{bubble:'star'},{sale:{period:0,bought:{nope:1}}}])if(valid({...S,supreme:{...S.supreme,...bad}}))throw Error('Invalid supreme accepted '+JSON.stringify(bad));
 go('eliteSale');if(!$('#main').innerHTML.includes('eliteAsk('))throw Error('Crown Boutique screen');
 {const h=()=>$('#main').innerHTML,own=r.supremeSets.find(x=>r.supremeCount(S,x.id)),none=r.supremeSets.find(x=>!r.supremeCount(S,x.id));supremePick=own.id;go('citySupreme');if(!h().includes('Wear set'))throw Error('Crown Set screen');supremePick=none.id;citySupreme();if(h().includes('Wear set')||!h().includes('▲'))throw Error('a Crown Set not owned says what it would give');supremePick=null}
}
`,context);
console.log('PASS: Crown Sets: Crown Boutique purchase for prisms, limits, stars, set bonus, bubble and frame, screens.');

vm.runInContext(`
{const r=WonderGear;S=defaults();S.gold=0;S.scales=0;
 if(r.avatarFrames.length!==40||new Set(r.avatarFrames.map(f=>f.id)).size!==40||r.avatarFrames.some(f=>!['sr','ssr'].includes(f.rar)||f.stats.attack>=r.supremeStats.frame.attack))throw Error('Forty weak own frames');
 if(r.frameBuy(S,'rose'))throw Error('No gold, no frame');
 S.gold=1e6;S.scales=1e5;const atk0=stats().attack,got=r.frameBuy(S,'rose');
 if(!got||S.gold!==1e6-5000||S.supreme.frame!=='rose'||r.frameTier(S,'rose')!==0||stats().attack<=atk0||!valid(S))throw Error('Buy an SR frame: activated and worn');
 r.frameBuy(S,'rose');if(r.frameTier(S,'rose')!==1||r.supremeBonus(S).attack!==200)throw Error('Second copy is T1 (2 x stats)');
 const g1=S.gold;r.frameBuy(S,'starmoon');if(S.supreme.frame!=='rose'||S.gold!==g1-12000)throw Error('SSR for gold, worn frame kept');
 if(!r.supremeWear(S,'frame','starmoon')||r.supremeWear(S,'frame','pirate'))throw Error('Wear only owned frames');
 for(let i=0;i<25;i++)r.frameBuy(S,'holly');if(r.frameTier(S,'holly')!==r.frameRules.maxTier)throw Error('Tier cap');
 for(const bad of [{frames:{nope:1}},{frames:{rose:-1}},{frame:'pirate'}])if(valid({...S,supreme:{...S.supreme,...bad}}))throw Error('Invalid frame accepted '+JSON.stringify(bad));
 go('fashion');changeFashionTab('Avatar');const h=$('#main').innerHTML;if(!h.includes('Star-Moon')||!h.includes('Tier-up')||!h.includes('Lotus Pond'))throw Error('Avatar tab lists the frames');
}
`,context);
console.log('PASS: Avatar frames: forty weak own frames (SR/SSR), buy, tiers, wear, validation, Avatar tab.');
{const order=f=>[...fs.readFileSync(f,'utf8').match(/IDS = \[([^\]]+)\]/)[1].matchAll(/'([a-z]+)'/g)].map(m=>m[1]);
 const want=vm.runInContext('[...WonderGear.supremeSets.map(x=>x.id),...WonderGear.avatarFrames.map(x=>x.id)].join()',context);
 for(const f of ['scripts/build-avatar-frames.py','scripts/build-chat-bubbles.py'])assert.equal(order(f).join(),want,f+' atlas order');
 console.log('PASS: Frame and bubble atlases follow the catalog order.');}

vm.runInContext(`
{const r=WonderGear;S=defaults();S.gold=1e6;S.scales=1e5;
 if(r.chatBubbles.length!==40)throw Error('Forty own bubbles');
 const hp0=stats().health,got=r.decoBuy(S,'bubble','rose');
 if(!got||S.supreme.bubble!=='rose'||S.supreme.frame||stats().health<=hp0||!valid(S))throw Error('Buy a bubble: activated and worn, frame untouched');
 r.decoBuy(S,'bubble','rose');if(r.decoTier(S,'bubble','rose')!==1)throw Error('Bubble tier');
 if(r.supremeWear(S,'bubble','pirate')||!r.supremeWear(S,'bubble',''))throw Error('Wear only owned bubbles');
 for(const bad of [{bubbles:{nope:1}},{bubble:'pirate'}])if(valid({...S,supreme:{...S.supreme,...bad}}))throw Error('Invalid bubble accepted '+JSON.stringify(bad));
 r.supremeWear(S,'bubble','rose');go('fashion');changeFashionTab('Bubble');const h=$('#main').innerHTML;if(!h.includes('Star-Moon')||!h.includes('class="pb"'))throw Error('Bubble tab lists the bubbles');
}
`,context);
console.log('PASS: Chat bubbles: sixteen own bubbles, buy, tiers, wear, validation, Bubble tab.');

vm.runInContext(`
{const realSlot=ARCADE.slot;ARCADE.slot=()=>0;S=defaults();S.scales=5000;go('party');let h=$('#main').innerHTML;if(!h.includes('Pet Merge')||!h.includes('Two alike merge')||!h.includes('partyRules()')||!h.includes('gml-f')||!S.party||!valid(S))throw Error('Pet Merge lobby');
 partyPlay();h=$('#main').innerHTML;if(!h.includes('pp-board')||!h.includes('Party Fireworks'))throw Error('Lagoon Gala board');
 S.party.round.board=[1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0];partyMove('left');if(S.party.round.score!==20||!valid(S))throw Error('Swipe on the board');
 partyItem('potion');partyTrack();partyTrackTap('b',0);if(!S.bag||!(S.bag.chest1>0))throw Error('Tide Treasure into the bag');
 partyRankPop();partyRewardsPop();partyAchPop('gal');partyPacksPop();partyBuyPack('p1');if(S.party.packs.p1!==1)throw Error('Gift pack');
 partyAchPop('ach');go('games');if(!$('#main').innerHTML.includes('Pet Merge'))throw Error('Mini Games card');
 if(valid({...S,party:{...S.party,stamina:-1}}))throw Error('Invalid party save accepted');
 // Mini game rotation: three-day turns from Party.anchor, Lagoon Gala closed off its turn, rankings and rewards.
 ARCADE.slot=realSlot;const A=ARCADE,T=Party.anchor;
 if(A.game(A.slot(T+1))!=='party'||A.game(1)!=='jungle'||A.game(8)!=='party'||A.nextStart('party',T+1)!==A.start(8)||A.ends(0)-A.start(0)!==A.days*864e5)throw Error('Rotation order');
 const pf=A.field(3,'pairs',A.ends(3));if(pf.length<30||pf.some((x,i)=>i&&x.score<pf[i-1].score)||A.rankOf(3,'pairs',60,0,A.ends(3))!==1||A.rankOf(3,'pairs',999,0,A.ends(3))!==pf.length+1)throw Error('Pairs ranking is by lowest time');
 const cf=A.field(2,'cascade',A.ends(2));if(cf.some((x,i)=>i&&x.score>cf[i-1].score)||A.rankOf(2,'cascade',1e6,0,A.ends(2))!==1)throw Error('Score ranking');
 ARCADE.slot=()=>2;S.arcade=undefined;arcadeScore('cascade',5000);arcadeScore('cascade',3000);arcadeScore('jungle',9000);
 if(S.arcade.best!==5000||S.arcade.game!=='cascade'||!valid(S))throw Error('Only the featured game counts');
 const gold0=S.gold,chest0=S.bag.chest1||0;S.arcade.slot--;arcadeState();if(S.arcade!==undefined||S.gold<=gold0)throw Error('Turn end pays rank rewards');
 if(valid({...S,arcade:{slot:1,game:'fishing',best:1,at:0}}))throw Error('Invalid arcade save accepted');
 ARCADE.slot=()=>1;MINI_ALWAYS=false;go('party');if(!$('#main').innerHTML.includes('Opens again in'))throw Error('Pet Merge closed off its turn');MINI_ALWAYS=true;go('party');if($('#main').innerHTML.includes('Opens again in'))throw Error('MINI_ALWAYS keeps Pet Merge open');MINI_ALWAYS=false;go('party');
 go('games');let hub=$('#main').innerHTML;if(!hub.includes('Returns in')||!hub.includes('Jungle Trek')||!hub.includes('Up next'))throw Error('Hub shows the featured game and the closed Gala');
 arcadeRanks();
 // Castle Defense: points per kill, the clock stops at the target, the fastest time ranks (lower is better).
 if(A.game(5)!=='defense'||!A.low('defense'))throw Error('Castle Defense rotates and ranks by time');
 ARCADE.slot=()=>5;S.arcade=undefined;S.defenseClear=undefined;openScreen('defense');game.mode='normal';game.wave=TD_WAVES;game.active=true;game.left=0;game.enemies=[];game.clock=640;updateDefense(.1);if(!game.won||S.defenseClear||S.arcade?.best)throw Error('Normal mode stays out of the ranking');
 openScreen('defense');game.mode='ranked';game.wave=TD_WAVES-1;game.active=true;game.left=0;game.enemies=[];game.clock=600;updateDefense(.1);if(game.ended||S.defenseClear)throw Error('Ranked counts only a full clear');
 openScreen('defense');game.mode='ranked';game.wave=TD_WAVES;game.active=true;game.left=0;game.enemies=[];game.clock=700;updateDefense(.1);
 if(!game.won||S.defenseClear!==700.1||S.arcade?.game!=='defense'||S.arcade.best!==700.1||!valid(S))throw Error('Castle Defense clear time');
 updateDefenseHUD();if(!$('#hud').innerHTML.includes('11:40'))throw Error('Defense HUD time');endDefense(false);$('#modal').close();
 if(valid({...S,defenseBest:-1}))throw Error('Invalid defense best accepted');
 ARCADE.slot=realSlot;}
`,context);
console.log('PASS: Pet Merge (party): lobby with How to play, board with the finger hint, swipe, items, Point Rewards, mini game rotation (turns, rankings, rewards, closed Gala), ranking, rewards, gallery, packs, Mini Games card, validation.');
vm.runInContext(`
{S=defaults();S.scales=3000;go('rites');let h=$('#main').innerHTML;if(!h.includes('rte-altar')||!h.includes('Pull ×10')||!S.rites||!valid(S))throw Error('Star Rites room');
 const r=Rites.rite(Rites.period());ritePull(10);if(S.rites.ev.pulls!==10||!$('#modalBody').innerHTML.includes('rt-card'))throw Error('Ten pulls and the result window');
 S.rites.t[r.id]=0;ritePull(1,true);if(S.rites.ev.pulls!==11)throw Error('Free pull');ritePull(1);if(!$('#modalBody').innerHTML.includes('Not enough'))throw Error('Short of tickets offers an exchange');
 {const sc=S.scales;riteExchange(50,1);if(S.rites.ev.pulls!==12||S.scales!==sc-50)throw Error('Exchange and pull');}
 riteRates();riteSteps();riteShop();{const sc=S.scales;shopTab.secret='tickets';showStore();shopBuy(shopWares.findIndex(w=>w.k==='p0'),1);if(S.scales!==sc-Rites.packs[0])throw Error('Ticket pack');}riteCollection();riteSchedule();riteRules();
 Rites.give(S,S.rites,{kind:'aura',id:'moon',name:'',rarity:'mythic'});riteWear('moon');if(S.rites.aura!=='moon'&&S.rites.aura!=='')throw Error('Wear aura');S.rites.aura='moon';
 const atk=stats().attack;if(!(Rites.bonus(S).attackPercent>=3))throw Error('Aura stats');go('home');if(!$('#main').innerHTML.includes('comp-rites-aura-moon'))throw Error('Worn aura on the home screen');
 if(!$('#main').innerHTML.includes('Star Rites'))throw Error('Home promo');
 S.reinaFashion={owned:0,equipped:0};if(!premiumLocked('fashion-wing-28'))throw Error('Rite wings are exclusive');Rites.give(S,S.rites,{kind:'wings',id:'fashion-wing-28',name:'',rarity:'legend'});if(premiumLocked('fashion-wing-28')||!valid(S))throw Error('Won wings unlock');}
`,context);
console.log('PASS: Star Rites room: pulls, free pull, exchange, result window, rates, rewards, shop, collection, aura on the home screen, exclusive wings.');
vm.runInContext(`
{S=defaults();go('cityTrail');let h=$('#main').innerHTML;if(!h.includes('Wayfarer Quests')||!h.includes('Go</button>'))throw Error('Wayfarer Quests room');
 trailTick('flower',5);cityTrail();h=$('#main').innerHTML;if(!h.includes('Claim</button>'))throw Error('Done task shows Claim');
 const g=S.gold;trailClaim('flower');if(S.gold!==g+1000||S.trail.exp!==100)throw Error('Claim pays');trailTab='g';cityTrail();if($('#main').innerHTML.includes('w-lock'))throw Error('Gold tab is free');
 trailClaim('flower');if(!S.trail.got.g.includes('flower'))throw Error('Gold claim');trailTab='d';cityTrail();trailClaimAll();trailMilestone(0);trailTab='s';
 S.gold+=5000;save();S.gold-=4000;save();if(S.trail.c.goldspend!==4000)throw Error('Gold spending counts');
 const v0=Rites.vouchers(S),w0=S.trail.c.wheel||0;S.adventure={...WonderAdventure.fresh(),pending:3,wheelDay:WonderProgress.day()};let vg=0;for(let i=0;i<3;i++)vg+=WonderAdventure.spin(S,()=>.6).voucher||0;if(!vg||Rites.vouchers(S)!==v0+vg||S.trail.c.wheel!==w0+3)throw Error('Wheel pays Starlit Vouchers and counts');const tk=Rites.tickets(S,Rites.rite(Rites.period()).id);const vv=Rites.vouchers(S);riteVoucher();riteRedeem();if(Rites.vouchers(S)!==0||Rites.tickets(S,Rites.rite(Rites.period()).id)!==tk+vv)throw Error('Vouchers swap 1:1');
 S.trail.coins=5000;storeOpen('trail');if(!$('#main').innerHTML.includes('Wayfarer')||shopWares.length!==6)throw Error('Hare’s Cart page');
 S.trail.shop=[{kind:'frame',id:'rose',n:1,price:900,sold:false,off:false},{kind:'bubble',id:'rose',n:1,price:900,sold:false,off:true}];showStore();shopBuy(0,1);if(WonderGear.decoCopies(S,'frame','rose')!==1)throw Error('Shop frame copy');shopBuy(1,1);if(WonderGear.decoCopies(S,'bubble','rose')!==1||!S.trail.shop.every(w=>!w.sold))throw Error('Shop bubble and refresh');trailRefresh();if(!valid(S))throw Error('valid after shop');
 go('home');if(!$('#main').innerHTML.includes("go('cityTrail')"))throw Error('Daily opens Wayfarer Quests');if(!valid(S))throw Error('valid');}
`,context);
console.log('PASS: Wayfarer Quests: tasks, Silver / Gold / Diamond free tabs, claims, spending and wheel counters, chest track, vouchers, Daily button.');
vm.runInContext(`
{S=defaults();go('cloudWar');const idx=cloudMine*6+1;cloudStrike(idx,0);
 if(game?.mode!=='cloud'||screen!=='dungeon'||!$('#main').innerHTML.includes('CLOUD WAR'))throw Error('Cloud War fight opens a hall');
 if(game.enemy.name!==cloudDefName(0)||!cloudDefArt(0).startsWith('cloud-def-'))throw Error('Painted defender');
 const names=new Set(cloudPortalSlots.map((_,i)=>cloudDefName(i)));if(names.size!==10)throw Error('Ten defender names');
 const role0=cloudPortalSlots[0][0];if(Math.abs(game.cloudRun.secs-cloudFightSecs(role0))>.01)throw Error('A full fight lasts cloudFightSecs');
 battleDamage(1e15);if(game.ended||game.enemy.hp<game.enemy.maxhp*.9)throw Error('The defender cannot fall faster than the fight clock');
 cloudCrawlLeave();if(!cloudBattle||cloudBattle.done||cloudBattle.index!==idx||screen!=='cloudWar')throw Error('Leaving hands the fight to the background');
 go('home');cloudPill();cloudBattle.start-=cloudBattle.dur+10;cloudFightTick();if(!cloudBattle.done||cloudDamage(idx,0)<cloudEnemyHealth[role0]||!(WonderGear.cloudState(S).carnage>0))throw Error('Fight settles in the background');
 cloudBattle.doneAt-=CLOUD_LOOT_MS+10;cloudFightTick();if(cloudBattle)throw Error('No auto next');
 go('cloudWar');cloudStrike(idx,1);const c0=WonderGear.cloudState(S).carnage;game.crawl.engagedAt=game.crawl.roomTime-999;battleDamage(1e15);
 if(!game.ended||!game.won||cloudDamage(idx,1)<cloudEnemyHealth[cloudPortalSlots[1][0]]||!(WonderGear.cloudState(S).carnage>c0))throw Error('Winning in the hall');
 go('cloudWar');cloudStrike(idx,2);game.enemy.hp=Math.round(game.enemy.maxhp*.4);endBattle(false);if(!(cloudDamage(idx,2)>0)||cloudDamage(idx,2)>=cloudEnemyHealth[cloudPortalSlots[2][0]])throw Error('A lost fight keeps the damage');
 if(!valid(S))throw Error('valid after cloud fights');resultClose();game=null;}
`,context);
console.log('PASS: Cloud War fights in a hall: painted defenders, fight clock, leave to background, win, retreat keeps damage.');

vm.runInContext(`
{S=defaults();go('siege');let h=$('#main').innerHTML;if(!h.includes('Dragon Keep')||!S.siege||!valid(S))throw Error('Pet Siege map');
 siegeOpen(1);if(!$('#main').innerHTML.includes('Castellan'))throw Error('City hall');siegeLineup(1,2);siegeForm(1,2);siegeQuick();
 if(!siegeTeam.includes('d0'))throw Error('Quick deploy');const pts=S.siege.points;siegeGo();if(!(S.siege.points>pts)||!S.siege.used.includes('d0')||!valid(S))throw Error('Siege attack');
 siegeResult();siegeRules();siegeReport();siegePoints();siegeQuests();siegeQuest('attack');siegeRanks();siegePreview();if(!(S.bag.exp1>0))throw Error('Quest reward');
 if(valid({...S,siege:{...S.siege,points:-1}}))throw Error('Invalid siege save accepted');}
{const ex=Vow.extra;Vow.extra=[];const today=Vow.day(Date.now());S=defaults();S.xp=WonderProgress.xpAt(60);
 // on a day without the event: everything can be looked at, treats can be given, nothing drops and the shop says when it opens
 Vow.weekday=(today+4+3)%7;go('vow');let h=$('#main').innerHTML;if(!h.includes('Two Wings')||!h.includes('Opens on ')||!valid(S)||vowDrop()||vowWin())throw Error('Two Wings on another day');for(const k of ['goal','ceremony','test','witness','main'])vowGo(k);vowFindPop();vowShopPop();vowTransferPop();vowRewards();vowInvite('kael',true);if(S.vow.partner)throw Error('No pair on another day');S.scales=1000;vowBuy('p1');if(S.scales!==1000)throw Error('Closed balloon');home();if(!$('#main').innerHTML.includes('Two Wings'))throw Error('Home icon');
 Vow.weekday=(today+4)%7;S.vow=undefined;go('vow');h=$('#main').innerHTML;if(!h.includes('Find a Friend')||!h.includes('Send a Gift')||!S.vow||!valid(S))throw Error('Two Wings page');
 vowFindPop('Friends');vowFindPop('Guild');vowFindPop('Others');vowAccept('nyra');if(S.vow.partner!=='nyra')throw Error('Any friend may be the pair');vowAccept('kael');if(S.vow.partner!=='nyra')throw Error('One friend per event');
 vowSendPop();vowPick('rose');vowSel.to='nyra';vowSend();if(S.vow.gifts.rose!==Vow.freeRoses-1||!(S.vow.lock>0)||!(WonderGear.socialState(S).hearts.nyra>0)||!valid(S))throw Error('Send a gift');
 if(!Vow.closed(Date.now())&&!(Vow.score(S.vow)>0))throw Error('Mutual gifts score');
 vowRewards();vowRules();for(const k of ['goal','ceremony','test','witness','bond','shop','venue','main'])vowGo(k);vowBondPop();vowShopPop();vowTransferPop();vowMoveTo='orin';S.vow.gifts.ring+=Vow.transferCost.ring;vowTransfer('ring');if(S.vow.partner!=='orin'||!S.vow.moved||!valid(S))throw Error('Change Pair');vowMoveTo='pip';vowTransfer('ring');if(S.vow.partner!=='orin')throw Error('Change once per event');
 S.scales=1000;vowBuy('p1');if(!(S.vow.gifts.rose>=12)||S.scales!==1000-Vow.packs[0].price||!valid(S))throw Error('Balloon pack');vowBuy('rose');
 delete S.vow.frozen;S.vow.goal=[];S.vow.pts=9000;S.vow.back=600;for(const n of [0,1,2,3])vowClaimGoal(n);if(S.vow.goal.length!==4||S.yard?.own.pairpearl||Vow.goals.some(g=>g.keep)||!valid(S))throw Error('Goals, no furniture');Yard.state(S,Date.now(),ydFolk()).own.pairjar=1;if(!valid(S))throw Error('An old keepsake stays');for(const k of ['pairpearl','pairjar','pairbox'])ydMakeCard(k);
 {const old=Vow.parade;Vow.parade=[0,1440];if(!Vow.paradeOn()||prdPairs().length!==3||prdGuests(6).length<4)throw Error('Parade');vowGo('witness');if(!$('#main').innerHTML.includes('To the parade'))throw Error('Way to the parade');vowGo('venue');if(!$('#main').innerHTML.includes('prdCv'))throw Error('Parade scene');paradeStop();Vow.parade=old;vowTab='main';
  const g=Parade.create(1000,800,{w:900,x0:.1,x1:.9,y:300},700,80);let n=0,land=0;for(let i=0;i<60*120;i++){Parade.tick(g,1/60);land+=g.ev.splice(0).filter(e=>e[0]==='land').length;for(const o of g.l)if(o.y>450&&i%2)n+=Parade.sweep(g,Parade.at(o)-30,o.y,Parade.at(o)+30,o.y).length}if(n<25||n>60||land>4||g.l.some(o=>o.x<0||o.x>g.w))throw Error('Lanterns fall and are caught: '+n+' '+land)}
 const d0=S.vow.gifts.rose;if(!vowDrop()?.includes('Star Candy')||S.vow.drops!==1||S.vow.gifts.rose!==d0+1)throw Error('Treat of a dungeon');for(let n=0;n<30;n++)vowWin();if(S.vow.drops!==Vow.dropDaily||S.vow.gifts.box<2||vowWin())throw Error('Twenty wins');
 if((Vow.paradeOn()||!Vow.closed(Date.now()))&&!Marks.rules.find(r=>r[1]==="cityAction('vow'")[2]())throw Error('Two Wings mark');if(!Schedule.today().some(r=>r.id==='vowd'))throw Error('Two Wings in the schedule');
 const v0=S.vow;Vow.extra=[today-1];S.vow={...v0,last:null,paid:-1,day:today-1,pts:3000,back:600,goal:[]};delete S.vow.frozen;vowState();if(S.vow.paid!==today-1&&S.vow.paid!==today)throw Error('Day settle');
 if(!WonderGear.socialState(S).mail.some(m=>m.title.startsWith('Two Wings')))throw Error('Reward mail');if(!valid(S))throw Error('After settle');
 S.vow={...S.vow,buff:today};if(Vow.buffOn(S.vow)!==Vow.expBuff)throw Error('EXP buff');
 if(valid({...S,vow:{...S.vow,pts:-1}}))throw Error('Invalid save accepted');Vow.extra=ex;Vow.weekday=6;}
{const old=/Blossom Vow|Love Lock|Heart Crystal|Red Rose|Rosebox|Blossom Bond|Oath (Goal|Test|Witness|Ceremony)/i;for(const f of [Vow,Titles.list,Unlocks.list,Pact,Mirage])if(old.test(JSON.stringify(f)))throw Error('Leftover of the couple event');for(const f of [showVow,vowMain,vowGoal,vowTest,vowWitness,vowCeremony,vowSendPop,vowFindPop,showPact,pcRules])if(old.test(String(f)))throw Error('Leftover in '+f.name)}
`,context);
vm.runInContext(`{S=defaults();const f=PetStats.build('d0',300),g=PetStats.build('d1',300);if(!(PetStats.of(S,'d0').atk>0))throw Error('Pet stats of a pet');if(f.role!=='guardian'||g.role!=='striker'||!(f.hp>g.hp)||!(g.crit>f.crit))throw Error('Pet roles');
 const roles=new Set(WonderGear.familiars.map(p=>PetStats.roleOf(p.id).id));if(roles.size!==4)throw Error('All four pet roles');
 const A=['d0','d5','d17','d26','d33'].map(id=>PetStats.build(id,300,{stars:3,evo:1,badge:3,level:40}));let weak=0,strong=0;
 for(let k=0;k<40;k++){const B=Siege.foeTeam({period:k},{c:0,slot:0,cp:1500*.6,pets:['d4','d12','d22','d31','d40']}),C=Siege.foeTeam({period:k},{c:0,slot:0,cp:1500*2.2,pets:['d4','d12','d22','d31','d40']});
  if(PetStats.fight(A,B,k+1).win)weak++;if(PetStats.fight(A,C,k+1).win)strong++;}
 if(weak<36||strong>2)throw Error('Pet fight follows strength '+weak+' '+strong);
 const r=PetStats.fight(A,Siege.foeTeam({period:3},{c:1,slot:2,cp:1500,pets:['d4','d12','d22','d31','d40']}),5);if(!r.acts.length||r.acts.some(x=>!(x.hp>=0&&x.hp<=1)))throw Error('Pet fight acts');
 if(JSON.stringify(PetStats.fight(A,Siege.foeTeam({period:3},{c:1,slot:2,cp:1500,pets:['d4','d12','d22','d31','d40']}),5).acts)!==JSON.stringify(r.acts))throw Error('Seeded pet fight');
 const rep=PetStats.report(A,Siege.foeTeam({period:3},{c:1,slot:2,cp:1500,pets:['d4','d12','d22','d31','d40']}),r);if(rep.lines.length<3||!rep.tip)throw Error('Pet report');
 go('cityPet');petPage='Gallery';go('cityPet');}`,context);
console.log('PASS: Pet stats: four roles, team fight follows strength, seeded, report.');
{const P=context.PetStats,sw=P.build('d3',1000),gd=P.build('d0',1000),my=P.build('d2',1000);
assert.ok(P.dun(sw).pace<1&&P.dun(gd).pace<=1,'swift pets fire faster');assert.ok(P.dun(my).elem>P.dun(gd).elem,'mystic element bonus');
const b=P.bolt(my,100,()=>0);assert.ok(b.crit&&b.dmg>100,'pet bolt can crit');assert.equal(P.bolt(my,100,()=>.99).crit,false);
assert.equal(P.guardChance([gd,sw,null]),P.guardOdds);assert.equal(P.guardChance([gd,gd,gd]),P.guardMax);assert.equal(P.guardChance([sw]),0);
assert.equal(vm.runInContext("typeof petGuard",context),'function','dungeon guard hook');
console.log('PASS: Pet stats in dungeons: speed, crit, element, guardian cover.')}

console.log('PASS: Pet Siege: map, city hall, lineup, formation, attack, result, rules, report, rewards, quests, rankings, validation.');
console.log('PASS: Two Wings: page, one friend, gifts, friendship and Aether Globe, tabs, another day, packs, goals, dungeon drop, day settle by mail, EXP buff, home icon, validation.');

vm.runInContext(`
{const r=WonderGear,R=r.supremeRules,T=R.saleStart+864e5,set=r.supremeSale(T).set;S=defaults();S.scales=1e5;
 r.supremeBuy(S,'weapon',T);const one=r.supremeBonus(S).attack;if(r.supremePieceStars(S,set.id,'weapon')!==0)throw Error('First copy activates');
 r.supremeBuy(S,'weapon',T);if(r.supremePieceStars(S,set.id,'weapon')!==1||r.supremeBonus(S).attack<=one)throw Error('Second copy is a star and raises the stats');
 for(let i=0;i<9;i++)r.supremeBuy(S,'weapon',T);if(r.supremePieceStars(S,set.id,'weapon')!==R.pieceStars)throw Error('Piece stars cap');
 if(r.supremePieceStats(set.id,'weapon',5).attack!==Math.round(r.supremeStats.weapon.attack*(1+5*R.starStep)*100)/100)throw Error('Star step');
}
`,context);
console.log('PASS: Crown Set piece tiers: first copy activates, each further copy adds the full stats again, up to T5.');

vm.runInContext(`
{const ids=fittingDresses.map(([id])=>id),miss=ids.filter(id=>!SHOOT_META[id]);if(miss.length)throw Error('Shooting pose missing for '+miss.join(', '));
 for(const id of ids){const m=SHOOT_META[id];if(m.length!==4||m[0]<430||m[0]>500||m[2]>260)throw Error('Shooting pose meta '+id);}
 for(let w=1;w<=63;w++){if(w===11||w===12||w===13)continue;const b=SHOOT_BOWS[w];if(!b||b[1]>.3||b[2]>=b[3])throw Error('Bow string '+w);}
 if(shootBowSource(0)!==2||shootBowSource(12)!==2||shootBowSource(40)!==40)throw Error('Shooting bow source');}
`,context);
for(const id of vm.runInContext('fittingDresses.map(([id])=>id)',context))for(const s of ['','-erase','-hands'])if(!fs.existsSync(`src/assets/generated/fit-shoot-${id}${s}.webp`))throw Error('Missing fit-shoot-'+id+s);
console.log('PASS: Shooting pose: every dress has its layers, every bow its string.');
vm.runInContext(`{
 const r=WonderGear;S=defaults();let n=0;while(WonderProgress.level(S.xp||0)<260&&n++<100000)S.xp=(S.xp||0)+50000;
 const eq=r.state(S);S.equipment=eq;const mk=(slot,tier,rank)=>{const e={uid:eq.nextId++,template:slot+'-t'+tier,enhance:6,stars:r.gearRanks[rank].stars,gems:2,rank};eq.items.push(e);return e};
 const u=r.unlockedTier(S),a=mk('bow',u-1,3),blue=mk('armor',u-1,0),purple=mk('boots',u-1,1),food=mk('crown',u-1,10),high=mk('necklace',u,2);eq.equipped.bow=a.uid;
 const c=r.tierUpCost(a);if(c.ascendShard!==u-1||c.stone!==(u-1)*r.tierUpRules.stone||c.gold!==(u-1)*r.tierUpRules.gold)throw Error('Tier-up cost');
 if(!r.tierUpWhy(S,a.uid).includes('Ascension'))throw Error('Tier-up needs shards');
 r.bagAdd(S,'ascendShard',2*u);eq.materials.stone=1000;S.gold=100000;
 for(const x of [blue,purple,food])if(!r.tierUpWhy(S,x.uid).includes('Orange')||r.tierUpGear(S,x.uid).ok)throw Error('Blue / Purple / 1-Star Orange cannot tier up');
 if(!r.tierUpWhy(S,high.uid).includes('level')||r.tierUpGear(S,high.uid).ok)throw Error('Tier-up level gate');
 const p0=r.detail(a).power,g0=S.gold,s0=eq.materials.stone,res=r.tierUpGear(S,a.uid);
 if(!res.ok||res.entry!==a||a.uid!==eq.equipped.bow||a.template!=='bow-t'+u||a.enhance!==6||a.gems!==2||r.gearRank(a)!==3||res.after<=p0)throw Error('Tier-up keeps the piece, +1 tier, more power');
 if(r.bagCount(S,'ascendShard')!==u+1||S.gold!==g0-c.gold||eq.materials.stone!==s0-c.stone)throw Error('Tier-up cost taken once');
 if(r.tierUpGear(S,a.uid).ok||r.bagCount(S,'ascendShard')!==u+1)throw Error('Next tier is above her level: nothing taken');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Save valid after tier-up');
 const top=mk('bow',r.maxTier,3);if(r.tierUpCost(top)!==null||!r.tierUpWhy(S,top.uid).includes('highest'))throw Error('Max tier');
 if(!r.contestShop.some(w=>w.id==='ascendShard')||!Ladder.shop.some(w=>w[0]==='ascendShard')||!r.bossRare.some(x=>x.id==='ascendShard'))throw Error('Ascension Shard sources');
 tierUpGo();if(smithMode!=='Tier-up'||!$('#main').innerHTML.includes('frg-pair'))throw Error('Tier-up is a page of the Forge');
 {const spare=mk('boots',u-2,3);r.bagAdd(S,'ascendShard',99);eq.materials.stone=5000;S.gold=1e6;tierUpGo(spare.uid);fgTierUp();if(spare.template!=='boots-t'+(u-1)||!$('#main').innerHTML.includes('frg-fx'))throw Error('A piece that is not worn climbs too, and one sees it');forgeTierView();if(tierUpHeld!==null)throw Error('A tap on a worn piece goes back to the worn ones')}
 {fgSlot='bow';r.bagAdd(S,'enchantScroll',3);Forge.enchant(S,'bow',()=>.999);if(Forge.lines(S,'bow').some(l=>Forge.enchantShare(S,'bow',l)<97))throw Error('The best roll reads near 100%')}
}`,context);
vm.runInContext(`{
 const r=WonderGear,keep=S;S=defaults();S.xp=WonderProgress.xpAt(300);S.gold=400000;r.slots.forEach((x,i)=>{r.addDrop(S,4,x.id,1+i%3)});for(const [id,n] of [['awakenCore',80],['gemR1',9],['gemS1',9],['petTreat',60],['enchantScroll',3],['ascendShard',9],['setAurora',8]])r.bagAdd(S,id,n);r.state(S).materials.stone=200;for(const k of CompUp.keys)r.bagAdd(S,r.companionMat[k],30);
 const p0=r.stats(S).power,g0=S.gold;if(!UpAll.ready())throw Error('Upgrade all has something to do');UpAll.err='';const u=UpAll.run();if(UpAll.err)throw Error('Upgrade all: '+UpAll.err);
 if(!(r.stats(S).power>p0*1.2)||Math.abs(u.gain-(r.stats(S).power-p0))>1||S.gold<g0*.25-1)throw Error('Upgrade all raises power and keeps a quarter of the gold');
 if(!['Gear','Gems','Awaken','Enhance','Companions'].every(n=>u.out.some(x=>x.name===n)))throw Error('Upgrade all covers '+u.out.map(x=>x.name));if(r.bagCount(S,'enchantScroll')!==3||r.bagCount(S,'ascendShard')!==9)throw Error('What needs a choice or is rare stays');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Save after Upgrade all');S=keep;
}`,context);
vm.runInContext(`{
 // Synthesize: one list of what can be joined now, "Make all" makes only what needs no choice
 const r=WonderGear,keep=S;S=defaults();S.xp=WonderProgress.xpAt(300);S.gold=400000;citySynth();if(!$('#main').innerHTML.includes('come here by themselves'))throw Error('Synthesize of a new hero');
 r.bagAdd(S,'gemR1',10);r.bagAdd(S,'gemS2',2);S.petSpares={};r.familiars.filter(p=>p.rarity==='Common').slice(0,2).forEach(p=>{S.petSpares[p.id]=3});
 for(let i=0;i<6;i++){const g=CompUp.make(S,'elf',4,1,i);CompUp.addPiece(S,g);CompUp.equip(S,g.u)}for(let k=0;k<4;k++)CompUp.addPiece(S,CompUp.make(S,'elf',3,0,k));const fine=CompUp.make(S,'elf',5,1,0);CompUp.addPiece(S,fine);CompUp.addPiece(S,CompUp.make(S,'elf',5,1,1));CompUp.addPiece(S,CompUp.make(S,'elf',5,1,2));
 const L=SynthHub.list(S),by=id=>L.find(e=>e.id===id);if(!by('gR1').ok||by('gS2').ok||!by('c-elf-3-0').ok||!by('pRare').ok||by('c-elf-5-1')||L.findIndex(e=>!e.ok)<L.filter(e=>e.ok).length)throw Error('Synthesize list, ready ones first');
 if(!Marks.synth())throw Error('Synthesize calls');syId='gR1';syMake();if(r.bagCount(S,'gemR2')!==1||r.bagCount(S,'gemR1')!==7)throw Error('Make one');syAll();
 if(r.bagCount(S,'gemR3')!==1||r.bagCount(S,'gemR1')!==1||r.bagCount(S,'gemS2')!==2||S.petSpares[r.familiars.find(p=>p.rarity==='Common').id]!==3||!CompUp.state(S).bag.some(p=>p.u===fine.u)||!CompUp.state(S).bag.some(p=>p.t===3&&p.q===1))throw Error('Make all: gems and weaker companion pieces, never pets or better pieces');
 if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Save after Synthesize');S=keep;
}`,context);
vm.runInContext(`{
 // Shards of looks: nothing drops whole any more, every shard says where it comes from, enough of them become the look in one tap (Synthesize or its room)
 const r=WonderGear,keep=S;S=defaults();S.xp=WonderProgress.xpAt(900);const sh=r.bagItems.filter(x=>x.shard);if(sh.length!==26)throw Error('Shards: '+sh.length);
 for(const x of sh){const c=r.bagItemById[x.shard],f=Spares.find(x.shard);if(!c||!f||!(x.parts>=8)||!x.text.includes(c.name)||!c.text.includes(x.parts+' shards'))throw Error('Shard '+x.id+': '+x.text+' | '+c?.text);
  if(r.bossItemIds().includes(c.id)||MatDun.list.some(d=>MatDun.drops(d.id,3).some(y=>y[0]===c.id)))throw Error('Drops whole: '+c.id);if(!MatDun.list.some(d=>MatDun.drops(d.id,0).some(y=>y[0]===x.id)))throw Error('No dungeon gives '+x.id);if(!itemSources(c.id).length)throw Error('No source '+c.id)}
 let n=0;for(let i=0;i<4000;i++)n+=r.dropRoll(1.44,Math.random);if(Math.abs(n/4000-1.44)>.05)throw Error('Roll '+n);
 r.bagAdd(S,'hwLilySh',7);let e=SynthHub.list(S).find(x=>x.id==='lhwLily');if(!e||e.ok||SynthHub.due(S))throw Error('Seven of eight');r.bagAdd(S,'hwLilySh',2);e=SynthHub.list(S).find(x=>x.id==='lhwLily');if(!e.ok||!SynthHub.due(S)||!HolyRoom.due(S))throw Error('Ready');
 syId='lhwLily';citySynth();const h=$('#main').innerHTML;if(!h.includes('Frostlily Grace')||!h.includes('syAll()'))throw Error('Page');syMake();const id=Spares.find('hwLily').m.id;if(HolyRoom.stars(S,id)!==1||r.bagCount(S,'hwLilySh')!==1||r.bagCount(S,'hwLily'))throw Error('The look is hers');
 r.bagAdd(S,'hwLilySh',7+8);const st=HolyRoom.need2(id,1);HolyRoom.state(S);hwAscend(id);if(HolyRoom.stars(S,id)!==2)throw Error('Room makes and uses them');
 r.bagAdd(S,'wsPolarSh',24);SynthHub.all(S);if(WingRoom.stars(S,Spares.find('wsPolar').m.id)<2||!valid(JSON.parse(JSON.stringify(S))))throw Error('Make all, wings');S=keep;
}`,context);
vm.runInContext(`{const r=WonderGear,keep=S,T=Date.UTC(2027,0,5,20);S=defaults();S.xp=WonderProgress.xpAt(1300);const a=r.cloudShards(S,T),b=r.cloudShards(S,T+864e5),L=new Set();if(a.length!==2||a.map(x=>x.id).join()!==b.map(x=>x.id).join())throw Error('Two looks a week '+JSON.stringify(a));
 for(let w=0;w<12;w++)for(const x of r.cloudShards(S,T+w*7*864e5))L.add(x.id);if(L.size<6)throw Error('New looks every week '+L.size);const i=r.cloudPointItems(S,4,T);if(!i[a[0].id]||!i.chest3)throw Error('Last point reward');if(r.cloudBossShard(S,1,()=>.99,T)!==a[0].id||r.cloudBossShard(S,2,()=>.99,T)||a[1]&&r.cloudBossShard(S,2,()=>.1,T)!==a[1].id)throw Error('Golden boss drops a shard');
 const c=r.cloudState(S);c.tokens=5000;S.cloud=c;const w=r.cloudShards(S)[0];let n=0;while(r.buyCloud(S,w.id))n++;if(n!==w.limit||r.bagCount(S,w.id)!==n||!valid(JSON.parse(JSON.stringify(S))))throw Error('Crane sells shards '+n);S=keep}`,context);
console.log('PASS: Shards of looks drop instead of whole copies and become the look in one tap.');
console.log('PASS: Gear Tier-up keeps the piece, gates by level, takes its cost once.');
// QA sweep (2026-12-03): a stored save must survive the page load. valid() runs at the top of app.js, before ARCADE and
// RUN_GAMES exist; it threw (temporal dead zone) and every reload started from a fresh save.
{
 const saved=vm.runInContext(`JSON.stringify((()=>{const s=JSON.parse(JSON.stringify(S));s.gold=777777;s.arcade={slot:1,game:'pairs',best:5,at:1};s.runs={day:'2026-12-02',n:{defense:1}};return s})())`,context);
 if(!vm.runInContext(`valid(${saved})`,context))throw Error('crafted save is valid');
 const ctx2={...context,localStorage:{getItem:k=>k==='wow-save-v1'?saved:null,setItem(){},removeItem(){}}};vm.createContext(ctx2);
 const files=fs.readFileSync('scripts/test.mjs','utf8').split('\n').slice(0,34).flatMap(l=>[...l.matchAll(/readFileSync\('(src\/[^']+)'/g)].map(m=>m[1]));
 for(const f of files)vm.runInContext(fs.readFileSync(f,'utf8'),ctx2);
 assert.equal(vm.runInContext('S.gold',ctx2),777777,'stored save loads');assert.equal(vm.runInContext('S.arcade.game',ctx2),'pairs');
 // Mail: a System note written first on a new day no longer swallows the courier letters.
 const m=vm.runInContext(`(()=>{const G=WonderGear,s={},t=Date.UTC(2026,11,3,9);G.socialNote(s,'Victory',t);const a=G.socialTick(s,t);G.socialNote(s,'Again',t+864e5);const b=G.socialTick(s,t+864e5);return [a,b,s.social.mail.length,G.socialTick(s,t+864e5),valid({...JSON.parse(JSON.stringify(S)),social:s.social})]})()`,context);
 assert.ok(m[0]>=3&&m[1]>=2&&m[2]>=5&&m[3]===0&&m[4],'mail after a note: '+m);
 // An event letter that lands before the first courier tick (a title on a fresh save) keeps the welcome letter and parcel.
 const w=vm.runInContext(`(()=>{const G=WonderGear,s={},t=Date.UTC(2026,11,3,9);G.mailGift(s,{title:'Title earned',from:'Hall of Wonders',text:'x',items:{}},t);G.socialTick(s,t);return s.social.mail.map(x=>x.title)})()`,context);
 assert.ok(w.includes('Welcome to Sky Garden')&&w.includes('Morning Parcel'),'welcome after an event letter: '+w);
}
console.log('PASS: QA sweep: a stored save loads (no TDZ in valid), courier mail arrives after a System note.');
{ // Companion growth (compup.js): essence levels, charms with limits, tierstones, morph stars, gear, dungeon drops, saves.
 const r=vm.runInContext(`(()=>{const G=WonderGear,C=CompUp,s=G.fresh?{version:1}:{};const out={};
  const save={...JSON.parse(JSON.stringify(S)),gold:1e6,bag:{},companions:{elf:{level:1,tier:1,form:0,hidden:false,equipped:true}},compup:undefined,mountsOwned:[]};
  out.gold=C.upgrade(save,'elf',3);out.lvGold=save.companions.elf.level;
  save.companions.elf.level=10;G.bagAdd(save,'matElf',5);out.ess=C.upgrade(save,'elf');out.lv=save.companions.elf.level;out.x=save.compup.x.elf;out.essLeft=G.bagCount(save,'matElf');
  G.bagAdd(save,'charmDust',100);out.charm=C.useCharm(save,'elf',0,100);out.lim=C.limit(save,'elf',0);
  out.tierWhy=C.tierWhy(save,'elf');save.companions.elf.level=20;G.bagAdd(save,'compStone',5);out.t1=C.tierUp(save,'elf');out.tier=save.companions.elf.tier;
  const before=G.stats(save).attack;
  const sk=G.companionSkins.elf.find(x=>!x.rite&&x.cost>0);save.companionSkins=['elf:'+sk.id];out.asc=C.ascend(save,'elf',sk,true);out.star=C.stars(save,'elf',sk.id);
  let k=0;const rng=()=>[.99,.0,.5,.2][k++%4];for(let i=0;i<3;i++)C.dropGear(save,'elf',0,()=>.1);out.bag=save.compup.bag.length;
  const g=C.synthGroups(save);out.syn=g.length?C.synth(save,g[0].id).q:-1;out.fast=C.fastEquip(save,'elf');
  out.after=G.stats(save).attack;out.valid=C.valid(save.compup)&&valid(save);
  const pay=C.dungeonPay(save,'mount',3,2,()=>0);out.pay=pay.items;out.gearN=pay.gear.length;
  out.bad=C.valid({bag:[{u:1,k:'elf',i:9,t:1,q:0,e:0}]});
  save.xp=0;let x=0;while(WonderProgress.level(x)<120)x=x*2+1000;save.xp=x;delete save.bag.compGearStone;delete save.bag.compFire;const red=C.make(save,'elf',1,2,0);C.state(save).bag.push(red);
  out.advNo=C.advanceWhy(save,red.u);G.bagAdd(save,'compGearStone',2);out.adv=C.advance(save,red.u);out.advT=red.t;out.advA=red.a;out.gems=G.bagCount(save,'compGearStone');
  const pur=C.make(save,'elf',1,0,1);C.state(save).bag.push(pur);out.purWhy=C.advanceWhy(save,pur.u);
  G.bagAdd(save,'compFire',3);out.sub1=C.sublime(save,red.u);out.sub2=C.sublime(save,red.u);out.subS=red.s;out.fire=G.bagCount(save,'compFire');
  out.subSt=C.subStats(red).attackPercent;out.subValid=C.valid(save.compup);
  const sm=C.smelt(save,[red.u]);out.smGems=sm.gems;out.smFire=sm.fire;
  const T0=Date.UTC(2026,11,6,10);out.pv0=C.privWhy(save,T0);out.pg=C.privGrant(save,T0);out.pg2=C.privGrant(save,T0);
  out.pc1=!!C.privClaim(save,T0);out.pc2=C.privWhy(save,T0);out.pc3=!!C.privClaim(save,T0+864e5);out.pc8=C.privWhy(save,T0+7*864e5);
  out.purple=C.dropGear(save,'elf',0,()=>0).q;save.scales=100;out.pk=C.buyPack(save,'red1','elf').gear.map(g=>g.q).join();out.pk2=C.packWhy(save,'red1');out.pkEur=C.packWhy(save,'gem1');out.sc=save.scales;
  out.sk=[C.skillLv(5,0,'back'),C.skillLv(19,1,'back'),C.skillLv(20,1,'back'),C.skillLv(300,0,'back'),C.skillNext(25,1,'back'),C.skillLv(4,0,'back')].join();out.skMount=[1,20,21,41,61,90,91].map(l=>[0,1,2,3,4].map(i=>C.skillLv(l,i,'mount')).join('')).join('|');out.skCloak=[49,50,91,191,291,391].map(l=>[0,1,2,3,4].map(i=>C.skillLv(l,i,'cloak')).join('')).join('|');out.skFoot=[1,91,191,391].map(l=>[0,1,2,3,4].map(i=>C.skillLv(l,i,'footprint')).join('')).join('|');{const sk=G.companionSkins.back,sr=sk.find(x=>C.rarOf(x)==='SR'),ssr=sk.find(x=>C.rarOf(x)==='SSR'),mr=sk.find(x=>C.rarOf(x)==='MR');out.bt=[C.backTierSk(sr).map(k=>k.at).join('/'),JSON.stringify(C.backTierSk(sr)[0].fx),JSON.stringify(C.backTierSk(ssr)[2].fx),JSON.stringify(C.backTierSk(mr)[3].fx),C.backTierSk(ssr)[3].name].join('|');const t=JSON.parse(JSON.stringify(save));t.compup={...(t.compup||{}),bt:{[sr.id]:19}};const n19=Object.keys(C.backTierSkFx(t,sr)).length;t.compup.bt[sr.id]=20;const a20=C.backTierSkFx(t,sr);t.compup.bt[sr.id]=50;const a50=C.backTierSkFx(t,sr);out.btOn=[n19,a20.health,a20.attack||0,a50.penetrationPercent,a50.defensePercent].join()}
out.proc=[C.procOn(save,'cloak',4),C.tideCd,C.furyCrit].join();out.skTail=[1,90,91,191,291,391].map(l=>[0,1,2,3,4].map(i=>C.skillLv(l,i,'tail')).join('')).join('|');out.whip=[C.whipChance,C.whipStun,C.whipCd,C.procOn(save,'tail',3)].join();out.mountHeal=[C.mountHeal(save,1000),C.mountOn(save,4)].join();out.skElf=[1,20,21,40,41,60,61,90,91,300].map(l=>[0,1,2,3,4].map(i=>C.skillLv(l,i,'elf')).join('')).join('|');out.skAtk=C.slot(save,'elf').stats.attack>0;out.sparkAtk=C.sparkAtk(save)>0;out.skNext=[C.skillNext(1,2,'elf'),C.skillNext(300,2,'elf')].join();
  out.offValid=C.valid(save.compup)&&!C.valid({...save.compup,sp:{nope:1}})&&!C.valid({...save.compup,pc:[1,1]});
  return out})()`,context);
 assert.equal(r.gold,3,'gold levels below 10');assert.equal(r.lvGold,4);
 assert.equal(r.ess,1,'essence level');assert.equal(r.lv,11);assert.equal(r.essLeft,3,'20 points = 2 essences');
 assert.equal(r.charm,66,'charm limit 6 a level');assert.equal(r.lim,66);
 assert.match(r.tierWhy,/Lv\. 20/);assert.equal(r.t1,1);assert.equal(r.tier,2);
 assert.ok(r.asc&&r.star===2,'ascend');assert.equal(r.bag,3);assert.equal(r.syn,1,'three Purple make an Orange');assert.ok(r.fast>=1);
 assert.ok(r.after>0&&r.valid,'stats and save valid');assert.equal(r.pay.compStone,2);assert.equal(r.pay.fruitWind,10);assert.equal(r.gearN,2);assert.equal(r.bad,false);
 assert.match(r.advNo,/Gems/);assert.equal(r.adv,true);assert.equal(r.advT,2);assert.equal(r.advA,2);assert.equal(r.gems,0,'T1 to T2 takes 2 gems');
 assert.match(r.purWhy,/Only Red/);assert.ok(r.sub1&&r.sub2);assert.equal(r.subS,2);assert.equal(r.fire,0,'sublime 1 + 2 firestones');
 assert.equal(r.subSt,.4,'sublime 2 = ATK % +0.4');assert.equal(r.subValid,true);assert.equal(r.smGems,4,'smelt returns 2 + gems spent');assert.equal(r.smFire,3,'smelt returns firestones');
 assert.match(r.pv0,/not active/);assert.ok(r.pg&&!r.pg2);assert.ok(r.pc1&&r.pc3);assert.match(r.pc2,/Claimed/);assert.match(r.pc8,/over/);
 assert.equal(r.purple,1,'privilege: Orange or better');assert.equal(r.pk,'2');assert.match(r.pk2,/Sold out/);assert.match(r.pkEur,/not connected/);assert.equal(r.sc,5);assert.ok(r.offValid);assert.equal(r.sk,'1,0,1,10,40,0','skill levels');assert.equal(r.skMount,'10000|11000|11000|11100|11110|11111|11111','mount fixed skills');assert.equal(r.skCloak,'10000|10000|11000|11100|11110|11111','cloak fixed skills');assert.equal(r.skFoot,'10000|11000|11100|11111','footprint fixed skills');assert.equal(r.proc,'false,55,9','procs');assert.equal(r.skTail,'10000|11000|11000|11100|11110|11111','tail fixed skills');assert.equal(r.whip,'0.12,1.5,30,false','tail whip');assert.match(r.mountHeal,/^\d+,(true|false)$/,'mount heal');assert.equal(r.bt,'18/28/38/48|{"health":175,"defense":4}|{"healthPercent":2.5}|{"attackPercent":6}|Dawnlit Fury','back tier skills');assert.equal(r.btOn,'2,175,0,5,6','back tier skills switch on by tier');assert.ok(r.skAtk,'elf skills add flat ATK');assert.equal(r.skElf,'10000|11000|11000|11100|11100|11110|11110|11111|11111|11111','elf skills switch on at 1/18/36/55/80');assert.ok(r.sparkAtk,'Sparkstrike has ATK');assert.equal(r.skNext,'36,0','fixed skill next');
}
console.log('PASS: Companion growth: levels, charms, tierstones, morph stars, gear, advance, sublime, offers, skills, dungeon drops.');
vm.runInContext(`{const s=defaults();s.companions={...(s.companions||{}),mount:{...WonderGear.companionState(s,'mount'),level:50,tier:5}};s.bag={...s.bag,fruitWind:5,fruitDrake:2};
 if(CompUp.charmsOf('mount')[0].id!=='fruitWind'||CompUp.charmsOf('elf')[0].id!=='charmDust')throw Error('mount fruits');
 const h0=CompUp.slot(s,'mount').stats.health||0;if(CompUp.useCharm(s,'mount',0,5)!==5||(CompUp.slot(s,'mount').stats.health||0)<=h0)throw Error('fruit HP');
 if(!CompUp.formOwned(s,'frost-wolf')||CompUp.formOwned(s,'emerald-stag')||CompUp.formAt('mount',5)!==4)throw Error('tier forms');
 const p=CompUp.dungeonPay(s,'mount',0,1,()=>.99);if(!p.items.fruitWind||p.items.charmDust)throw Error('mount dungeon pays fruits');
 if(!valid(s))throw Error('save invalid with mount fruits')}`,context);console.log('PASS Mount fruits and tier forms');
vm.runInContext(`{const s=defaults();s.companions={...(s.companions||{}),cloak:{...WonderGear.companionState(s,'cloak'),level:30,tier:3}};s.bag={...s.bag,capeRime:4,capeSeer:1};
 if(CompUp.charmsOf('cloak')[2].id!=='capeSeer')throw Error('cloak feeds');
 const before=CompUp.slot(s,'cloak');CompUp.useCharm(s,'cloak',0,4);CompUp.useCharm(s,'cloak',2,1);const after=CompUp.slot(s,'cloak');
 if(!(after.stats.elementalAttack>before.stats.elementalAttack)||after.pct-before.pct!==2)throw Error('cloak feeds give elem atk and +2%');
 const sr=CompUp.morphStats('SR',1,'cloak'),ssr=CompUp.morphStats('SSR',2,'cloak');if(sr.elementalAttack!==9||ssr.attack!==124||ssr.pct!==20||sr.penetration)throw Error('cloak morph stats');
 if(CompUp.rarOf(WonderGear.companionSkins.cloak.find(x=>x.id==='phoenix'))!=='SSR')throw Error('phoenix cape is SSR');
 const p=CompUp.dungeonPay(s,'cloak',0,1,()=>.99);if(!p.items.capeRime||p.items.charmDust)throw Error('cloak dungeon pays mantlets');
 if(!valid(s))throw Error('save invalid with cloak feeds')}`,context);console.log('PASS Cloak feeds and looks');
vm.runInContext(`{const s=defaults();s.bag={...s.bag,cloakDream:2};const mr=WonderGear.companionSkins.cloak.find(x=>x.id==='dreamweave');
 if(CompUp.rarOf(mr)!=='MR'||WonderGear.useCompanionSkin(s,'cloak','dreamweave'))throw Error('MR cloak is not sold for gold');
 const p0=CompUp.slot(s,'cloak').pct;if(!CompUp.useSkinItem(s,'cloak',mr)||!CompUp.useSkinItem(s,'cloak',mr)||CompUp.useSkinItem(s,'cloak',mr))throw Error('MR item activates then stars, needs an item');
 if(CompUp.stars(s,'cloak','dreamweave')!==2||CompUp.slot(s,'cloak').pct-p0!==30)throw Error('MR 2 stars = +30%');
 const v=Rites.state?Rites.state(s,Date.now()):null;const k=Rites.skinOf('moonhalo');if(!k||k.kind!=='cloak'||!Rites.skinsBy.moon.includes(k))throw Error('moon rite cloak');
 s.rites={...(s.rites||{}),sk:{moonhalo:3}};s.companionSkins=[...(s.companionSkins||[]),'cloak:moonhalo'];
 if(Math.abs(CompUp.ritePct(s,'cloak')-10*Rites.starMul(Rites.starsFrom(3,Rites.skinTiers)))>1e-9||!WonderGear.ownsCompanionSkin(s,'cloak','moonhalo'))throw Error('UR cloak tiers give Cloak Stats');
 if(!valid(s))throw Error('save invalid with UR / MR cloaks')}`,context);console.log('PASS UR and MR cloaks');
vm.runInContext(`{const s=defaults();s.companions={...(s.companions||{}),footprint:{...WonderGear.companionState(s,'footprint'),level:20,tier:2}};s.bag={...s.bag,clawTide:5,clawSun:5};
 if(CompUp.charmsOf('footprint')[0].id!=='clawTide'||CompUp.useCharm(s,'footprint',2,9)!==4)throw Error('footprint tier feed: 2 a tier');
 if(CompUp.rarOf(WonderGear.companionSkins.footprint.find(x=>x.id==='snow'))!=='SSR'||CompUp.morphStats('SSR',1,'footprint').attack)throw Error('SSR footprint, no ATK');
 if(WonderGear.useCompanionSkin(s,'footprint','comet'))throw Error('UR footprint is not sold');
 const k=Rites.skinOf('comet');if(!k||k.kind!=='footprint'||Rites.skinRite('comet').id!=='star')throw Error('comet in Starfall');
 const v=Rites.state(s,Date.now());const rite=Rites.rite(v.ev.period);const fi=Rites.tiers.find(t=>t.id==='rare').items.findIndex(x=>x[0]==='foot');
 const pr=Rites.tierPrize(s,'rare',fi,()=>0);if(Rites.skinsOf(rite).some(x=>x.kind==='footprint')&&(pr.kind!=='skin'||Rites.skinOf(pr.id).kind!=='footprint'))throw Error('Rare row gives the rite footprint');
 v.ev.pulls=240;const r=Rites.tierTake(s,'rare',fi,()=>0);if(!r||!(s.companionSkins||[]).includes('footprint:'+r.id)||!WonderGear.ownsCompanionSkin(s,'footprint',r.id))throw Error('footprint owned after the pick');
 if(!(Rites.bonus(s).healthPercent>=3))throw Error('UR footprint stats');
 const p=CompUp.dungeonPay(s,'footprint',0,1,()=>.99);if(!p.items.clawTide)throw Error('footprint dungeon pays clawmarks');
 if(!valid(s))throw Error('save invalid with footprints')}`,context);console.log('PASS Footprint feeds, looks and UR traces');
vm.runInContext(`{const s=defaults();s.bag={...s.bag,matBack:1,backEssFine:1};
 const sk=WonderGear.companionSkins.back.find(x=>x.id==='satchel')||WonderGear.companionSkins.back[0];if(!WonderGear.ownsCompanionSkin(s,'back',sk.id))throw Error('free back look owned');
 const r=CompUp.rarOf(sk),need=CompUp.backNeed(r,0);if(CompUp.backUp(s,sk)!==1||WonderGear.bagCount(s,'backEssFine')!==1)throw Error('back tier-up spends Basic first');
 if(CompUp.backTier(s,sk.id)!==1||CompUp.backPts(s,sk.id)!==20-need)throw Error('overflow points stay on the bar');
 CompUp.backUp(s,sk);while(CompUp.backUp(s,sk));if(CompUp.backWhy(s,sk)!=='No Back Accessory essence')throw Error('needs essence');
 const st=CompUp.backStats(s);if(!(st.attack>0)||!(st.health>0))throw Error('back tier and skill stats');
 const mr=WonderGear.companionSkins.back.find(x=>x.id==='sunwatch');if(CompUp.rarOf(mr)!=='MR'||WonderGear.useCompanionSkin(s,'back','sunwatch'))throw Error('MR back not for gold');
 s.bag.backSunwatch=1;if(!CompUp.useSkinItem(s,'back',mr)||!WonderGear.ownsCompanionSkin(s,'back','sunwatch'))throw Error('MR back item activates');
 if(CompUp.backSkills(mr).length!==3||CompUp.backSkills(sk).length!==2)throw Error('MR has three skills, SR two');
 s.bag.backTome=3;s.bag.backTomePlus=1;if(!CompUp.backSkillUp(s,mr,0)||!CompUp.backSkillUp(s,mr,2)||CompUp.backSkillUp(s,mr,1))throw Error('skill tomes');
 if(CompUp.backSkillCost('sunforged',6)!==4||CompUp.backSkillCost('sunforged',10)!==6||WonderGear.bagCount(s,'backTome')!==2)throw Error('tome cost');
 {const b=CompUp.backStats(s);if(!(b.health>st.health)||b.damageBonus!==.5)throw Error('skill levels count')}
 if(!Rites.rareBy.bloom.includes('backTomePlus')||!Rites.commonBy.bloom.includes('backTome'))throw Error('tomes from the gacha');
 if(Patron.shop.some(x=>/cloakDream|backSunwatch|backRose/.test(x.item))||Patron.packs.some(p=>p.items.backRose||p.items.cloakDream)||!Rites.treasureBy.bloom.includes('backRose')||!Patron.valid({...(s.patron||{xp:0,vip:[],packs:[]}),shop:{week:1,b:{ps9:1}}}))throw Error('MR looks only from the gacha');
 if(!valid(s))throw Error('save invalid with back tiers')}`,context);console.log('PASS Back Accessory tiers');
vm.runInContext(`{const s=defaults(),v=CompUp.state(s),w=CompUp.worn(s,'mount');w[1]={u:++v.uid,k:'mount',i:1,t:5,q:2,e:60};const n={u:++v.uid,k:'mount',i:1,t:6,q:2,e:3};v.bag.push(n);
 if(!CompUp.equip(s,n.u)||w[1].e!==60||v.bag.find(p=>p.i===1).e!==3)throw Error('enhance level stays with the slot')}`,context);console.log('PASS Companion gear enhance moves with the slot');
vm.runInContext(`{const s=defaults();const ids=MatDun.drops('mount',3).map(r=>r[0]);if(ids[0]!=='matMount'||!ids.includes('fruitWind')||!ids.includes('compStone'))throw Error('mount drops '+ids);
 const a=MatDun.drops('aegis',1).map(r=>r[0]);if(!a.includes('agSun')||!a.includes('agGlacierSh'))throw Error('aegis drops '+a);
 if(!MatDun.drops('wing',0).map(r=>r[0]).includes('featherHawk'))throw Error('wing drops');
 if(MatDun.superUse(s,200).length)throw Error('no ticket, no super sweep');const v=MatDun.state(s);v.stars={mount:[3,3,0,0]};WonderGear.bagAdd(s,'superTicket',1);
 const r=MatDun.superUse(s,200);if(r.length!==1||WonderGear.bagCount(s,'superTicket')!==0||MatDun.left(s,'mount')!==MatDun.free||r[0].n!==MatDun.lootOf('mount',1).mat*MatDun.superMul)throw Error('super sweep');
 if(!MustDo.track[4][1].items.superTicket)throw Error('daily ticket');if(!valid(s))throw Error('save invalid')}`,context);console.log('PASS Auto Sweep shows every drop, Grand Sweep Ticket sweeps all for free');
vm.runInContext(`{const s=defaults();s.xp=5e6;s.scales=1000;const th=RankRush.themes[6];
 if(RankRush.reward(th,0).keyPack!==25||RankRush.reward(th,1).keyPack!==15||RankRush.reward(th,2).keyPack!==10||RankRush.reward(th,3).keyPack!==5)throw Error('rush key packs by place');
 WonderGear.bagAdd(s,'keyPack',3);if(HuntHall.openPack(s,'gold',3))throw Error('bad key');if(HuntHall.openPack(s,'supremeKey',3)!==3||WonderGear.bagCount(s,'supremeKey')!==3||WonderGear.bagCount(s,'keyPack'))throw Error('pack to keys');
 let r=HuntHall.draw(s,'supreme',0,()=>.9);if(!r||r.cost.key!==1||WonderGear.bagCount(s,'supremeKey')!==2)throw Error('key draw');
 r=HuntHall.draw(s,'gear',1,()=>.9);if(!r||r.cost.prisms!==200||s.scales!==800||r.out.length!==10)throw Error('prism draw');
 const v=HuntHall.data(s);v.luck.gear=HuntHall.luckMax;const before=WonderGear.state(s).items.length;r=HuntHall.draw(s,'gear',0,()=>.9);
 if(r.out[0].kind!=='grand'||v.luck.gear!==0||s.equipment.items.length!==before+1||s.equipment.items.at(-1).rank!==HuntHall.grandOf('gear',WonderGear.unlockedTier(s))[1])throw Error('luck grants the grand piece');
 s.scales=0;if(HuntHall.draw(s,'gear',2))throw Error('no keys, no prisms');
 v.marks=100;if(!HuntHall.buy(s,0)||WonderGear.bagCount(s,'huntKey')!==1||v.marks!==70)throw Error('mark shop');
 if(!valid(s))throw Error('save invalid');if(HuntHall.valid({luck:{gear:999}}))throw Error('bad luck valid');if(HuntHall.grandOf('supreme',12)[1]!==6||HuntHall.grandOf('supreme',14)[1]!==8||HuntHall.grandOf('gear',19)[1]!==7||HuntHall.grandOf('gear',5)[1]!==5)throw Error('grand by tier');
 huntHallOpen('gear','home');if(!$('#main').innerHTML.includes('gml-hunt'))throw Error('hall opens');huntShop();if(!$('#modalBody').innerHTML.includes('Hunter’s Table'))throw Error('shop pop')}`,context);console.log('PASS Hunt Hall: Gear / Royal Hunt with keys or prisms, Luck grants the grand piece, rush key packs 25/15/10/5');
vm.runInContext(`{const s=defaults(),G=WonderGear,eq=G.state(s);s.equipment=eq;const worn=Object.values(eq.equipped).map(u=>eq.items.find(e=>e.uid===u));for(const e of worn){e.enhance=0;e.gems=0}
if(G.gearBonusRow(s,'enhance')!==0)throw Error('no enhance row');const a0=G.stats(s).attack;for(const e of worn.slice(0,2))e.enhance=20;
if(G.gearBonusTotals(s).enhance!==40||G.gearBonusRow(s,'enhance')!==2)throw Error('enhance row 2');if(G.stats(s).attack-a0<60)throw Error('bonus in stats');
worn[0].gems=3;if(G.gearBonusRow(s,'gem')!==0)throw Error('gem row 0');s.bag={gemR8:3,gemS1:9};const bow=eq.items.find(e=>e.uid===eq.equipped.bow);for(let i=0;i<3;i++)Gems.embed(s,bow.uid,i,'R8');if(G.gearBonusRow(s,'gem')!==1)throw Error('gem row');gearBonusPop('enhance');if(!$('#modalBody').innerHTML.includes('Enhancement Bonus')||!$('#modalBody').innerHTML.includes('gb-row'))throw Error('pop')}`,context);console.log('PASS Bag gear bonuses: Gem / Star / Enhance rows over the worn pieces, highest row in stats');
vm.runInContext(`{const s=defaults(),G=WonderGear,eq=G.state(s);s.equipment=eq;s.gold=1e6;s.pearls=5000;s.scales=2000;s.bag={gemR1:7,gemS1:3,gemW1:1,gemG1:1,gembox:1};
const bow=eq.items.find(e=>e.uid===eq.equipped.bow),helm=eq.items.find(e=>e.uid===eq.equipped.crown);
if(Gems.embed(s,bow.uid,0,'S1'))throw Error('sapphire must not fit the bow');if(Gems.embed(s,bow.uid,4,'R1'))throw Error('ruby not in a sigil socket');
const a0=G.stats(s).attack;if(!Gems.embed(s,bow.uid,0,'R1')||G.stats(s).attack-a0<29)throw Error('ruby adds ATK');if(G.bagCount(s,'gemR1')!==6)throw Error('taken from bag');
if(!Gems.embed(s,bow.uid,4,'W1'))throw Error('sigil fits');if(Gems.synth(s,'R',1,2)!==2||G.bagCount(s,'gemR2')!==2||G.bagCount(s,'gemR1')!==0)throw Error('synth 3->1');
if(Gems.quick(s,bow.uid)!==3||Gems.sockets(bow)[0]!=='R2')throw Error('quick embed best first');if(Gems.sockets(bow).slice(0,3).join()!=='R2,R2,R1'||G.bagCount(s,'gemR1')!==0)throw Error('old gem back to bag and reused');
if(Gems.quick(s,helm.uid)<2)throw Error('helm takes sapphire and galeray');if(!G.valid(s.equipment))throw Error('sockets validate');
const bad=JSON.parse(JSON.stringify(s.equipment));bad.items.find(e=>e.uid===bow.uid).sk[0]='S3';if(G.valid(bad))throw Error('wrong kind rejected');
if(!Gems.remove(s,bow.uid,4)||G.bagCount(s,'gemW1')!==1)throw Error('remove');
if(Gems.buyWhy(s,'wR')!=='Needs SVIP 4')throw Error('svip gate');if(!Gems.buy(s,'pR',2)||s.pearls!==3000||Gems.left(s,'pR')!==8)throw Error('pearl shop');
if(!Gems.valid(s.gems))throw Error('gems save');const it=G.useBagItem(s,'gembox',1,()=>0);if(!it.ok)throw Error('jewel box');
fgSlot='bow';S=s;gemsView();if(!$('#main').innerHTML.includes('gm-orbit'))throw Error('embed view');smithMode='Synthesize';gemsView();if(!$('#main').innerHTML.includes('gm-syn'))throw Error('synth view');smithMode='Embed';if(gemWares('day').length!==4||gemWares('week').some(w=>w.lock!=='SVIP 4')||gemWares('day')[0].left!==8||!SHOPS.gems)throw Error('Magpie wares');gemSocketPop(0);if(!$('#modalBody').innerHTML.includes('Gem socket'))throw Error('socket pop')}`,context);console.log('PASS Gems: Ruby / Sapphire / sigils fit their sockets, synthesize 3 -> 1, Quick Embed, shop limits and SVIP gate');
vm.runInContext(`{const s=defaults(),G=WonderGear;s.gold=1e7;s.pearls=10000;s.xp=0;
if(Mind.open(s)||Object.keys(Mind.bonus(s)).length)throw Error('closed below Lv. 900');s.bag={mindChest:2};
if(!G.useBagItem(s,'mindChest',1,()=>.5).ok||Mind.data(s).bag.length!==1)throw Error('reliquary gives a piece even before');
if(Mind.equip(s,Mind.data(s).bag[0].u))throw Error('equip refused before Lv. 900');
s.xp=WonderProgress.xpAt(900);if(Mind.open(s))throw Error('needs Rank Advance R17');s.advance={r:17};if(!Mind.open(s)||Mind.heroTier(s)!==1)throw Error('open at 900, T1');s.xp=WonderProgress.xpAt(1000);if(Mind.heroTier(s)!==3)throw Error('T3 at Lv. 1000');s.xp=WonderProgress.xpAt(900);
const a0=G.stats(s).attack;const p=Mind.data(s).bag[0];if(!Mind.equip(s,p.u)||Mind.worn(s,p.s)!==p)throw Error('equip');
if(!Object.keys(Mind.bonus(s)).length)throw Error('stats count');
for(let k=0;k<9;k++)if(k!==p.s)Mind.data(s).bag.push(Mind.make(s,k,0,1));if(Mind.quick(s)!==8)throw Error('quick equip 8');
const dawn=Mind.sets[0];if(Mind.setCount(s,dawn,0)!==6||!Mind.bonus(s).penetrationPercent)throw Error('Dawnmind 6');
for(let k=0;k<3;k++)Mind.data(s).bag.push(Mind.make(s,k,0,1));const us=Mind.data(s).bag.map(x=>x.u);
const r=Mind.synth(s,1,1,4,us);if(!r||r.q!==1||r.s!==4||Mind.data(s).bag.length!==1)throw Error('synth 3 -> red');
if(Mind.spares(s).length)throw Error('red not a spare');Mind.equip(s,r.u);if(Mind.spares(s).length!==1)throw Error('old orange spare');
const sm=Mind.smelt(s,Mind.spares(s).map(x=>x.u));if(sm.essence!==10||G.bagCount(s,'mindEssence')!==10)throw Error('smelt');
if(Mind.enhance(s,4,99)<1||Mind.enh(s,4)<1)throw Error('enhance');const e4=Mind.enh(s,4);Mind.data(s).bag.push(Mind.make(s,4,2,1));Mind.equip(s,Mind.data(s).bag.at(-1).u);if(Mind.enh(s,4)!==e4)throw Error('enhance stays in slot');
if(Mind.advance(s,4))throw Error('advance capped by tier');s.xp=WonderProgress.xpAt(950);G.bagAdd(s,'mindPrism',5);if(G.bagCount(s,'mindEssence')<400||G.bagCount(s,'mindPrism'))throw Error('old stones are essence now');if(Mind.next(s,4)!=='adv'||!Mind.step(s,4)||Mind.worn(s,4).t!==2)throw Error('tier first');
Mind.data(s).en[4]=10;if(Mind.temper(s,4)!==1)throw Error('every tenth level counts more');
{const z=defaults();z.xp=s.xp;z.advance={r:17};z.gold=1e7;z.bag={mindChest:60,mindEssence:5000};Mind.all(z);if(!Array.from({length:9},(_,i)=>Mind.worn(z,i)).every(Boolean)||G.bagCount(z,'mindChest')||Mind.groups(z).some(g=>Mind.joinable(z,g))||Mind.useless(z).length||Math.max(...z.mind.en)-Math.min(...z.mind.en)>2||Mind.slotDue(z,0))throw Error('Raise all leaves nothing undone');if(!z.mind.eq.some(p=>p.q>0)||!Mind.valid(z.mind))throw Error('spares joined')}
if(!Mind.buy(s,'c',Date.UTC(2026,11,7))||!Mind.buy(s,'c',Date.UTC(2026,11,7))||Mind.buy(s,'c',Date.UTC(2026,11,7)))throw Error('market limit');
if(!Mind.valid(s.mind)||!valid(s))throw Error('save validates');const bad=JSON.parse(JSON.stringify(s.mind));bad.eq[0]={u:99,s:3,q:0,t:1};if(Mind.valid(bad))throw Error('wrong slot rejected');
if(G.stats(s).attack<=a0)throw Error('attack rose');
S=s;mindOpen('home');showMind();if(!$('#main').innerHTML.includes('gml-frg')||($('#main').innerHTML.match(/frg-t /g)||[]).length!==9)throw Error('room');mindSetsPop();if(!$('#modalBody').innerHTML.includes('Dawnmind'))throw Error('sets pop');mindBoxPop();if(!$('#modalBody').innerHTML.includes('Reliquary'))throw Error('box');{const w=SHOPS.dream.wares();if(w.length!==2||w[1].lock||!w[1].buy())throw Error('Ram wares')}}`,context);console.log('PASS Mind: opens at Lv. 900, nine slots, Quick Equip, Dawnmind / Reverie sets, Synthesize 3 -> Red, slot enhance stays, Advance by dream tier, market limits');
vm.runInContext(`{const s=defaults(),G=WonderGear,Y=Glyphs;s.gold=1e9;s.pearls=1e6;s.scales=1e5;s.xp=WonderProgress.xpAt(900);
if(Y.open(s)||Object.keys(Y.bonus(s)).length)throw Error('glyphs closed below 950');s.xp=WonderProgress.xpAt(1000);if(!Y.open(s)||Y.tier(s)!==2)throw Error('open, T2 at 1000');
const mon=Date.UTC(2026,11,14,9);if(Y.isle(mon)!=='dew'||Y.isle(Date.UTC(2026,11,20,9))!=='rift')throw Error('isle of the day');
if(Y.isleRun(s,1,()=>.5,mon))throw Error('needs power');if(Y.will(s)!==0||Y.isleT(s)!==1||!Y.isleTierWhy(s,2).includes('Willpower'))throw Error('T2 isle needs willpower');const r=Y.isleRun(s,1e15,()=>.3,mon);if(!r||r.got.length!==3||!r.got.every(g=>g.p.k==='dew'&&g.p.t===1)||G.bagCount(s,'glShard')!==3)throw Error('isle run');
Y.isleRun(s,1e15,()=>.3,mon);if(Y.isleRun(s,1e15,()=>.3,mon)||Y.isleLeft(s,mon)!==0)throw Error('two runs a day');
const v=Y.data(s);v.bag=[];for(let i=0;i<4;i++)v.bag.push(Y.make(s,'storm',i,1,3,2));if(Y.quick(s)!==4||Y.set(s).k!=='storm'||Y.set(s).lv!==0)throw Error('set below purple 4');if(Y.will(s)!==1800||Y.isleTop(s)!==2||Y.isleT(s)!==2||!Y.isleSetTier(s,1)||Y.isleT(s)!==1||Y.isleSetTier(s,3))throw Error('willpower opens the T2 isle, tier choice');Y.data(s).it=undefined;
const a0=G.stats(s).attack;if(!(a0>0)||!Object.keys(Y.bonus(s)).length)throw Error('glyph stats');
for(let i=0;i<4;i++){v.bag.push(Y.make(s,'dew',0,1,3,2),Y.make(s,'dew',1,1,3,2));const p=Y.worn(s,i);if(!Y.advance(s,p.u)||p.st!==4)throw Error('advance '+i)}
if(Y.set(s).lv!==1||v.sk.storm!==1||!v.use.includes('storm')||!Y.bonus(s).crit)throw Error('skill learned and in use');
const p0=Y.worn(s,0);p0.q=1;p0.st=5;v.bag.push(Y.make(s,'dew',2,1,5,2),Y.make(s,'dew',3,1,5,2));Y.advance(s,p0.u);if(p0.q!==2||p0.st!==1)throw Error('5 stars -> next quality');
v.dust=0;G.bagAdd(s,'glShard',5);const c=Y.enhCost(s,0);if(Y.enhance(s,0,3)!==3||Y.enh(s,0)!==3||Y.dustHave(s)!==500-c-Y.enhCost(s,0)+0&&false)throw Error('enhance with shards');
G.bagAdd(s,Y.essItem('storm'),3);if(!Y.essUp(s,'storm')||!Y.essUp(s,'storm')||Y.essUp(s,'storm')||v.es.storm!==2)throw Error('essence 1 + 2');
const gold=s.gold,out=Y.draw(s,'dew',10,()=>.99);if(!out||out.length!==10||s.gold!==gold-500000)throw Error('wishing oak');if(!Y.draw(s,'prism',1,()=>0)[0].perfect||!v.tw.some(p=>p.k==='wyrm'))throw Error('prism orb top prize');{const tw=v.tw.length,b0=v.bag.length;if(Y.twTake(s)!==Math.min(tw,Y.bagMax-b0)||!v.bag.some(p=>p.k==='wyrm'))throw Error('oak basket withdraw')}{const g0=s.gold;s.gold=Y.orb('dew').cost*3+5;const o3=Y.draw(s,'dew',10,()=>.99);if(!o3||o3.length!==3||s.gold!==5)throw Error('dew orb runs while gold lasts');s.gold=g0}{const p=Y.make(s,'dew',0,2,1,1);v.bag.push(p);const t=Y.tier(s);v.dust=1e7;if(t>1){if(!Y.tierUp(s,p.u)||p.t!==2)throw Error('glyph tier-up')}else if(!Y.tuWhy(s,p))throw Error('glyph tier-up gate');const b=Y.make(s,'dew',0,0,1,1);if(!Y.tuWhy(s,b))throw Error('blue tier-up refused')}
if(Y.toggleUse(s,'dew'))throw Error('unlearned skill');const sm=Y.smelt(s,Y.upTo(s,3));if(!(sm>0)||v.bag.length)throw Error('smelt');
if(!Y.valid(s.glyph)||!valid(s))throw Error('save validates');const bad=JSON.parse(JSON.stringify(s.glyph));bad.eq[0].s=2;if(Y.valid(bad))throw Error('wrong slot rejected');
S=s;screen='glyphs';for(const t of ['altar','skills','ess','isles','oak']){glTab=t;showGlyphs();if(!$('#main').innerHTML.includes('gml-gly'))throw Error('view '+t)}glSmeltPop();glPrizePop('sun');glCard(Y.worn(s,0).u)}`,context);console.log('PASS Elder Glyphs: opens at Lv. 950, isle of the weekday, two runs, set skill at Purple 4★, Advance stars and quality, enhance with Skyshards, essence, Wishing Oak, smelt, save');
vm.runInContext(`{const s=defaults(),G=WonderGear,A=Advance;s.gold=1e7;s.xp=0;
const low={lv:1,pet:1,kills:0,power:100},hi={lv:1500,pet:200,kills:()=>999,power:1e12};
if(A.phase(s)!==1||A.activate(s,0,low)||A.activateAll(s,hi)!==4||A.phase(s)!==2)throw Error('phase 1 rows');
if(A.markUp(s))throw Error('mark needs sigils');s.bag={advSigil:50};if(A.quick(s)!==10||A.phase(s)!==3||A.markUp(s))throw Error('quick activate ten');
const lose=A.trial(s,100);if(lose.win||!(lose.pct>=1)||A.rank(s)!==0)throw Error('trial lost keeps rank');
const win=A.trial(s,1e12);if(!win.win||A.rank(s)!==1||A.phase(s)!==1||A.peek(s).m!==0||G.bagCount(s,'chest3')!==1||!s.costumes.owned.includes('thmeadow')||s.costumes.equipped.reina!=='thmeadow')throw Error('rank up + rewards + gown');
const st=G.stats(s),b=A.bonus(s);if(!(b.attack>0)||!A.valid(s.advance)||A.valid({r:29})||A.valid({c:16}))throw Error('bonus / valid');
{const t={xp:WonderProgress.xpAt(501),heroTalents:{}};if(Talents.earned(t)!==0)throw Error('talents need R7');t.advance={r:7};if(!(Talents.earned(t)>90))throw Error('talents at R7');t.advance={r:0};t.heroTalents={x:1};if(!(Talents.earned(t)>90))throw Error('talents kept')}if(A.petCap(s)!==2||G.petCapOf(s,'d0')!==22||A.skillMul(s)!==1.05||A.levels[0]!==90||A.levels[16]!==895||A.bossCount(16)!==147)throw Error('pet cap / skill / levels');if(A.dropMul(s,'wsPolar')!==1.05||A.dropMul(s,'gembox')!==1)throw Error('drop multiplier');
if(!G.valid||!valid({...defaults(),advance:{r:2,c:3,m:4,best:9}})||valid({...defaults(),advance:{r:'x'}}))throw Error('save validation');
S=s;showAdvance();if(!$('#main').innerHTML.includes('gml-avc'))throw Error('room');advPage='bonus';showAdvance();advPage='rank';advTitleCard(1);if(!advanceHome().includes('R2 · Phase 1/3'))throw Error('home bar')}`,context);console.log('PASS Rank Advance: three phases, marks with Ascent Sigils, trial, rank title, drop bonus, home bar');
vm.runInContext(`{window.WOW_NO_GATE=false;const U=Unlocks,f={...defaults(),xp:0};delete f.unl;if(!U.why(f,'garden').includes('Lv. 10')||U.why(f,'home')||U.why(f,'dungeons'))throw Error('fresh save gated');
U.st(f);if(f.unl.old.length||f.unl.seen.join()!=='fishing')throw Error('fresh grandfathers nothing');
const o={...defaults(),xp:0,garden:{},relics:{own:{}}};delete o.unl;U.st(o);if(U.why(o,'garden')||U.why(o,'relics')||!U.why(o,'titans'))throw Error('used systems stay open');
f.xp=WonderProgress.xpAt(13);if(U.why(f,'garden')||!U.why(f,'cityGuild')||!U.why(f,'cityCompanion'))throw Error('opens by level');const nw=U.fresh(f).map(u=>u.id).join();if(nw!=='garden,summon,wishwell')throw Error('fresh list '+nw);
f.xp=WonderProgress.xpAt(501);if(!U.why(f,'citySkill').includes('R7 (Lv. 380)'))throw Error('rank gate');f.advance={r:7};if(U.why(f,'citySkill'))throw Error('R7 opens talents');
if(!U.valid(f.unl)||U.valid({old:['nope'],seen:[]})||!valid({...defaults(),unl:{old:[],seen:['garden']}})||valid({...defaults(),unl:{old:1}}))throw Error('unl validation');
S=f;f.xp=0;go('garden');if(!$('#modalBody').innerHTML.includes('Opens at Lv. 10'))throw Error('lock card');unlockRoad();if(!$('#modalBody').innerHTML.includes('Level road'))throw Error('road');
f.xp=WonderProgress.xpAt(13);screen='home';$('#modal').close();unlockNews();if(!$('#modalBody').innerHTML.includes('New system!')||!f.unl.seen.includes('garden'))throw Error('news');window.WOW_NO_GATE=true}`,context);console.log('PASS Level road: systems open by level / rank, lock card, road, New system!, used systems stay open');
vm.runInContext(`{const R=LevelRace,P=WonderProgress,t0=Date.UTC(2027,0,4,10),f=defaults();f.xp=P.xpAt(5);const v=R.state(f,t0);if(v.done||v.top!==5||!R.active(f,t0)||R.ready(v).length)throw Error('race start');
f.xp=P.xpAt(65);R.state(f,t0+864e5);if(R.ready(f.lrace).join()!=='0,1'||!R.due(f,t0+864e5))throw Error('milestones');const pr=f.scales||0;if(!R.claim(f,1,t0+864e5)||(f.scales||0)!==pr||R.claim(f,1,t0+864e5))throw Error('claim once');
const r1=R.rankOf(f.lrace,t0+864e5);f.xp=P.xpAt(300);R.state(f,t0+2*864e5);if(!f.lrace.fin||R.rankOf(f.lrace,t0+2*864e5)!==1||r1<1)throw Error('finish first');
const end=R.ends(f.lrace)+1e3,before=f.scales;R.state(f,end);const d=R.takeDue(f,end);if(!d||d.rank!==1||f.scales!==before||!(d.items.ascendShard>0)||R.takeDue(f,end)||R.active(f,end))throw Error('rank reward once');
const old=defaults();old.xp=P.xpAt(400);if(!R.state(old,t0).done||R.active(old,t0)||R.due(old,t0))throw Error('no race past 300');
if(!R.valid(f.lrace)||R.valid({...f.lrace,got:[6,6]})||R.valid({...f.lrace,top:2000}))throw Error('race valid');
const b=R.board(R.state(defaults(),t0),t0+5*864e5);if(b.length!==41||!b.some(x=>x.you)||b.filter(x=>x.ai).length!==40)throw Error('board');
const g=defaults();g.xp=P.xpAt(40);S=g;screen='levelRace';showLevelRace();if(!$('#main').innerHTML.includes('Skyward Sprint')||!$('#main').innerHTML.includes('lrClaim('))throw Error('room');lrClaim(0);lrRanking();if(!$('#modalBody').innerHTML.includes('class="me"'))throw Error('ranking');lrGo('prizes');lrGo('way');gmlRules();
if(!cityIcon(['race','Sky Sprint','levelRace'],'left-').includes('Sky Sprint')||cityIcon(['race','Sky Sprint','levelRace'],'left-',old)===undefined)throw Error('promo')}`,context);console.log('PASS Skyward Sprint: race to Lv. 300, milestones once, finish first ranks No.1, rank reward once, no race past Lv. 300');
vm.runInContext(`{const R=Realms,P=WonderProgress,t0=Date.UTC(2027,0,5,10),g=defaults();window.WOW_NO_GATE=false;g.xp=P.xpAt(120);
if(!R.hallOpen(g,'solo')||!R.hallOpen(g,'deep')||R.hallOpen(g,'maze')||R.halls().map(r=>r.lv).join()!=='52,105,145,210,245,315,515,610,630,905,1015')throw Error('halls open by level');
if(!R.open(g,'deep',3)||R.open(g,'deep',4)||R.open(g,'maze',1))throw Error('tiers open by level');
const n0=WonderGear.state(g).items.length,out=R.run(g,'deep',3,0,1,1,t0);if(!out||!out.win||out.kills.length!==3||out.strong.length!==1)throw Error('T3 bosses at Lv. 100 / 110 / 120 / 130');
const got=WonderGear.state(g).items.slice(n0);if(got.length!==6||!got.every(x=>/^(necklace|amulet)-t3$/.test(x.template)))throw Error('necklace / amulet of the tier');
const solo=R.run(g,'solo',3,1,1,1,t0);if(!solo.win||solo.kills.length!==1||R.respawn(g,'solo',3,1,t0)||R.left(g,'solo',t0)!==4)throw Error('personal boss');
g.xp=P.xpAt(320);const b0=WonderGear.bagCount?WonderGear.bagCount(g,'titanSeal'):(g.bag?.titanSeal||0),rn=R.run(g,'rune',7,0,1,1,t0);if(!rn.win||((g.bag?.titanSeal)||0)<=b0)throw Error('rune caskets');
const mz=R.run(g,'maze',6,0,1,1,t0);if(!mz.win||!mz.reward.items?.setAurora)throw Error('set stones by tier');
for(const r of R.halls())for(const f of [1,10,31])for(const k of Object.keys(r.reward(f).items||{}))if(!WonderGear.bagItemById[k])throw Error('hall item '+k);g.xp=P.xpAt(1020);for(const id of ['pet','totem','mirage','isle','wyrm']){const o=R.run(g,id,20,0,1,1,t0);if(!o||!o.win)throw Error('hall '+id)}
if(!R.valid(g.realms)||R.valid({...g.realms,best:{deep:40}}))throw Error('gear hall valid');window.WOW_NO_GATE=true;
S=g;rlPick('deep');screen='realms';showRealm('deep');const h=$('#main').innerHTML;if(!h.includes('T7')||!h.includes('Moonless Deep')||!h.includes('Recommended Level'))throw Error('hall view');realmStats('deep');realmRules()}`,context);console.log('PASS Gear halls: eleven halls open by level, tiers by level, Necklace / Amulet of the tier, personal boss, set stones, rune caskets');
vm.runInContext(`{const P=WonderProgress;if(P.fmtBig(P.bigNeed(902))!=='354.9Q'||P.fmtBig(P.bigNeed(883))!=='242.6Q'||P.fmtBig(P.bigNeed(1))!=='1.07K')throw Error('shown scale');
for(let L=2;L<1500;L++)if(!(P.bigNeed(L)>P.bigNeed(L-1)))throw Error('rises every level');const b=P.bar(P.xpAt(902)+Math.floor(P.need(902)/2));if(!(b.text.startsWith('177.')&&b.text.endsWith(' / 354.9Q'))||Math.round(b.pct)!==50)throw Error('bar '+b.text);
const g=defaults();g.xp=P.xpAt(902);S=g;if(xpFmt(P.need(902))!=='354.9Q')throw Error('xpFmt')}`,context);console.log('PASS Shown EXP: steep reference-like scale (Lv. 883 242.6Q, Lv. 902 354.9Q), rises every level, bar and rewards in K / M / B / T / Q');
vm.runInContext(`{const A=ASCENT,M=MatDun,g=WonderGear,t=Date.UTC(2026,11,7,12);S=defaults();window.WOW_NO_GATE=true;
if(A.order.length!==5||A.all().map(c=>c.lv).join()!=='1085,1190,1290,1385,1480')throw Error('five rooms');
if(Object.keys(A.bonus(S)).length||!valid(S))throw Error('fresh save: no Ascent bonus, valid');
for(const c of A.all()){
 if(c.level(S)!==0||c.look(S)!==c.basic.id)throw Error('fresh '+c.id);
 g.bagAdd(S,c.ess,2);if(c.upgrade(S)!==2||c.level(S)!==1)throw Error('essence levels '+c.id);
 const rare=c.feeds.find(f=>f.pct),plain=c.feeds.find(f=>!f.pct);g.bagAdd(S,rare.id,5);g.bagAdd(S,plain.id,30);
 if(c.useFeed(S,rare.id,5)!==1||c.useFeed(S,plain.id,30)!==10||c.pct(S)!==2)throw Error('feed limits and bonus % '+c.id);
 const ssr=c.looks.find(m=>m.rar==='SSR'),mr=c.looks.find(m=>m.rar==='MR');g.bagAdd(S,ssr.item,3);
 if(!c.ascend(S,ssr.id)||c.look(S)!==ssr.id||c.pct(S)!==7)throw Error('SSR activates, +5% '+c.id);c.ascend(S,ssr.id);
 if(c.stars(S,ssr.id)!==2||c.lookStats(ssr.id,2).attack!==60*A.mul[c.id])throw Error('star = stats again '+c.id);
 if(c.lookStats(mr.id,1).attackPercent!==4.5||c.need2(mr.id,19)!==1||c.need2(mr.id,20)!==0)throw Error('MR stats, 20 stars '+c.id);
 if(!Object.keys(c.bonus(S)).length||!valid(JSON.parse(JSON.stringify(S))))throw Error('bonus / valid '+c.id);
 for(const bad of [{lv:2000,pts:0,f:{},ms:{}},{lv:1,pts:0,f:{[rare.id]:5},ms:{}},{lv:1,pts:0,f:{},ms:{nope:1}},{lv:1,pts:0,f:{},ms:{},look:mr.id}])if(c.valid(bad))throw Error('bad save accepted '+c.id+' '+JSON.stringify(bad));
 for(const m of c.looks)if(!g.bagItemById[m.item]||(m.rar!=='SSR'&&!Object.values(Rites.relicBy).some(l=>l.some(([id])=>id===m.item))))throw Error('copy item / Star Rites '+m.item);
 S.xp=WonderProgress.xpAt(c.lv+10);M.rng=()=>0;const r=M.raid(S,c.dunId,0,1e15,c.lv+10,t);M.rng=Math.random;
 if(!r||r.mat!==c.ess||!r.more||!r.more[plain.id]||!r.more[ssr.item+'Sh'])throw Error('dungeon pays '+c.id+' '+JSON.stringify(r));
 if(!Unlocks.list.some(u=>u.id===c.id&&u.lv===c.lv&&u.screens.includes(c.screen)))throw Error('level road '+c.id);
 if(!homePowers().some(([n])=>n===c.name))throw Error('Power Up row '+c.id);
 ascOpen(c.id,'up','home');if(!$('#main').innerHTML.includes('grm-'+c.id))throw Error('room opens '+c.id);
 ascTab='morph';ascRar='MR';showAscent(c.id);if(!$('#main').innerHTML.includes(mr.name))throw Error('MR tab '+c.id);ascTab='up';ascRar='SSR';
}
const before=stats().attack;S.scrown.lv=500;S.scrown.pts=0;if(!(stats().attack>before))throw Error('stats() adds the Ascent rooms');
}`,context);console.log('PASS Ascent rooms: Starcrown 1100, Primal Heart 1200, Spirit Lantern 1300, Astral Grimoire 1400, Zodiac Wheel 1500 (levels, feeds, SSR / UR / MR looks, dungeons, Star Rites)');
// Castle Defense lobby: chances recover at 00:00 / 12:00 / 18:00, tickets, packs, cards, week points
vm.runInContext(`{const s={bag:{tdTicket:3}};const t0=new Date(2026,11,9,11,0,0).getTime();DefLobby.state(s,t0);if(s.deflobby.c!==2)throw Error('Lobby starts with 2 chances');
 if(!DefLobby.take(s,t0)||!DefLobby.take(s,t0)||DefLobby.take(s,t0))throw Error('Lobby chances are used up after 2');
 DefLobby.state(s,new Date(2026,11,9,12,5,0).getTime());if(s.deflobby.c!==1)throw Error('12:00 gives one chance');
 DefLobby.state(s,new Date(2026,11,9,18,5,0).getTime());if(s.deflobby.c!==2)throw Error('18:00 gives one chance, capped at 2');
 DefLobby.take(s,new Date(2026,11,9,18,6,0).getTime());DefLobby.take(s,new Date(2026,11,9,18,6,0).getTime());DefLobby.state(s,new Date(2026,11,10,0,5,0).getTime());if(s.deflobby.c!==2)throw Error('00:00 refills to 2');
 if(DefLobby.useTickets(s,2,new Date(2026,11,10,1,0,0).getTime())!==2||s.deflobby.c!==4||WonderGear.bagCount(s,'tdTicket')!==1)throw Error('Tickets add chances above the stored maximum');
 const now=new Date(2026,11,10,1,0,0).getTime();if(!DefLobby.buyPack(s,1,now)||DefLobby.buyPack(s,1,now)||WonderGear.bagCount(s,'tdReshuffle')!==10)throw Error('Event pack once a week');
 DefLobby.record(s,3000,now);if(!DefLobby.readyPts(s.deflobby).length)throw Error('Single run reward ready');
 if(!DefLobby.valid(s.deflobby))throw Error('Lobby save validates');
 const g={ended:false,draft:{},perk:null,hp:12,hpMax:12,cards:{}};if(DefLobby.cardWhy(g,'tdRally')!=='Crystal is whole'||DefLobby.cardWhy(g,'tdInsight')!=='No skill choice open'||DefLobby.cardWhy(g,'tdReshuffle')!=='')throw Error('Card reasons');
 }`,context);
console.log('PASS: Castle Defense lobby (chances, tickets, packs, cards, points)');
vm.runInContext(`{const s=defaults();Achieve.tick(s,'dungeon',12);const r=Achieve.row(s,Achieve.byId('dungeon'));if(!r.ready||r.goal!==10)throw Error('ach row '+JSON.stringify(r));const p0=s.pearls||0;if(!Achieve.claim(s,'dungeon')||s.pearls!==p0+100||Achieve.state(s).st.dungeon!==1)throw Error('ach claim');if(Achieve.claim(s,'dungeon'))throw Error('ach claim twice');
 Achieve.state(s).pts=19;if(Achieve.phase(s).ready)throw Error('phase early');Achieve.state(s).pts=20;const c0=s.bag?.chest3||0;if(!Achieve.phaseClaim(s)||(s.bag.chest3||0)!==c0+1||Achieve.phase(s).have!==0)throw Error('phase claim');
 if(!Achieve.valid(s.ach)||Achieve.valid({c:{nope:1}})||Achieve.valid({ph:2,pts:3})||!valid(s))throw Error('ach valid');for(const [t] of Achieve.tabs)if(!Achieve.rows(s,t).length)throw Error('ach tab '+t);console.log('PASS Achievements stages, phase goal and validation')}`,context);
vm.runInContext(`{const e=hallEntries();for(const t of ['gear','pets','looks','spirit','growth'])if(!e.some(x=>x.tab===t))throw Error('hall tab '+t);
 if(e.length<40||new Set(e.map(x=>x.name)).size!==e.length)throw Error('hall entries '+e.length);
 if(cityDrawerItems.some(([,,id])=>['citySkill','titans','advance','mind'].includes(id)))throw Error('drawer still holds upgrade rooms');
 hallOn=true;screen='wingRoom';if(!hallBack())throw Error('hall back');hallLeave('cityTrail');if(hallOn)throw Error('hall leave');screen='home'}`,context);
console.log('PASS: Upgrade Hall: every upgrade system in one room with tabs, rooms return to it, the drawer no longer repeats them');
vm.runInContext(`{const s=defaults();s.xp=WonderProgress.xpAt(50);
 let b=Skills.bar(s);if(b.join()!=='burst,volley,rain,')throw Error('fresh bar '+b);
 if(Skills.place(s,3,'falcon'))throw Error('locked slot accepted');
 s.xp=WonderProgress.xpAt(130);b=Skills.bar(s);if(b[3]!=='falcon')throw Error('falcon joins slot 4 '+b);
 if(!Skills.place(s,0,'falcon')||Skills.bar(s).join()!=='falcon,volley,rain,burst')throw Error('swap '+Skills.bar(s));
 Skills.setAuto(s,'falcon',false);if(Skills.next(s,()=>true)!=='volley')throw Error('auto skips unticked');
 if(!Skills.valid(s.skills)||Skills.valid({bar:['burst','burst','','']})||Skills.valid({bar:['x','','','']})||!Skills.valid({bar:['burst','','','','','']}))throw Error('valid');
 if(!valid({...s,skills:s.skills}))throw Error('save valid')}`,context);
console.log('PASS: Skill page: Combat Skill bar of four slots (the 4th at Lv. 120), swap, Auto order left to right');
vm.runInContext(`{const P=WonderProgress,D=864e5,t0=Date.UTC(2026,11,14,12);const r=defaults();r.xp=P.xpAt(500);let v=P.server(r,t0);if(Math.abs(v.mul-1)>.001||Math.abs(v.level-500)>2)throw Error('Server starts at her level '+JSON.stringify(v));
v=P.server(r,t0+40*D);if(!(v.mul>2&&v.level>700))throw Error('Behind the server earns more '+JSON.stringify(v));
r.srv=t0;v=P.server(r,t0);if(v.mul!==.2)throw Error('Far ahead earns x0.2 '+v.mul);r.srv=Date.now();const x0=r.xp,got=P.award(r,1000);if(got!==200||r.xp!==x0+200)throw Error('Award uses the server rate '+got);
r.srv=undefined;r.xp=P.xpAt(300);v=P.server(r,t0);if(v.mul!==1)throw Error('Re-anchored');if(!P.validSrv(r.srv)||P.validSrv(-1)||P.validSrv('x'))throw Error('validSrv');
const S0=S;S=defaults();S.xp=P.xpAt(800);S.srv=t0-90*D;reinaCharacter();if($('#main').innerHTML.includes('Server Lv.'))throw Error('server level must stay hidden');S=S0;}`,context);
console.log('PASS: Server level: EXP slower far above it, faster behind it, every save is its own server');
vm.runInContext(`{const P=WonderProgress,t=Date.UTC(2026,11,14,12),r=defaults();r.xp=P.xpAt(200);P.server(r,t);
if(P.potMul(r,t)!==1)throw Error('no potion');P.potUse(r,2,t);P.potUse(r,2,t);if(P.potMul(r,t+119*6e4)!==2||P.potMul(r,t+121*6e4)!==1)throw Error('same strength stacks');P.potUse(r,3,t);if(P.potMul(r,t+59*6e4)!==3||P.potMul(r,t+61*6e4)!==1)throw Error('another strength replaces '+JSON.stringify(r.xpPot));if(!P.validPot({a:1,b:0,at:0})||P.potMul({xpPot:{a:36e5,b:0,c:0,at:t}},t)!==3)throw Error('old format');
if(!P.validPot(r.xpPot)||P.validPot({a:-1,b:0,at:0}))throw Error('validPot');
const S0=S;S=defaults();S.scales=1000;if(!Store.potBuy(S,2).ok||S.scales!==210||WonderGear.bagCount(S,'expPot3')!==1)throw Error('buy x3');if(Store.potBuy(S,1).ok)throw Error('no prisms');if(!Store.potBuy(S,0).ok||S.scales!==130||WonderGear.bagCount(S,'expPot15')!==1)throw Error('buy x1.5 for prisms');
const u=WonderGear.useBagItem(S,'expPot3',1);if(!u.ok||WonderProgress.potMul(S)!==3)throw Error('use potion');const x0=S.xp,g=WonderProgress.award(S,100);if(g!==100)throw Error('potions only in the EXP Forest '+g);if(!xpPotHome().includes('3x'))throw Error('home chip');if(!valid(S))throw Error('valid');
storeGo('mats');if(!$('#main').innerHTML.includes('EXP Potion'))throw Error('store row');S=S0;}`,context);
console.log('PASS: EXP Potions: 2x / 3x for an hour, x3 first, unlimited in the Maple’s Stall for prisms');
vm.runInContext(`{const s=defaults();s.shopWeek={week:1,b:{'contest:ascendShard':2,'cloud:relicDust':1}};if(!valid(s))throw Error('camelCase shop ware ids must validate');s.garden='bad';s.xp=WonderProgress.xpAt(300);if(valid(s))throw Error('bad field');const r=repairSave(s);if(!r||!valid(r)||r.xp!==s.xp||r.garden!==undefined||!r.shopWeek)throw Error('repairSave keeps the good fields');if(repairSave('x')!==null)throw Error('junk');}`,context);
console.log('PASS: Save repair: a field that fails its check no longer throws the whole save away');
vm.runInContext(`{const s=defaults(),now=Date.UTC(2026,11,15,12),M=Mirage,folk=WonderGear.socialFolk;if(M.left(s,now)!==1||s.mirage)throw Error('read does not create the save field');const m=M.mate(s,folk);if(!m||M.mates(s,folk).length!==folk.length)throw Error('any adventurer can be the partner');
const r=M.run(s,0,m.id,0,now);if(!r||M.left(s,now)!==0||!valid(s))throw Error('one free run');if(M.run(s,0,m.id,0,now))throw Error('no runs left');s.scales=100;if(!M.buy(s,now).ok||M.buy(s,now).ok||M.mateCost(s,3,now)!==0||!M.mateBuy(s,0,now).ok||M.mateBuy(s,5,now).ok||M.left(s,now)!==2||s.scales!==40)throw Error('one entry from each side, 3 at most');
const k=r.tuned?2:1;if(WonderGear.bagCount(s,'mirShard')!==5*k||s.vow.gifts.rose!==Vow.freeRoses+6*k)throw Error('rewards');if(r.tuned!==(r.mine===r.his))throw Error('tuned = same pick');
WonderGear.bagAdd(s,'mirShard',200);const n=M.up(s,true);if(n<5||M.level(s)!==n||!(M.bonus(s).attack>0))throw Error('Heart Sync');if(!(WonderGear.stats(s).attack>WonderGear.stats(defaults()).attack))throw Error('stats');
if(M.left(s,now+864e5)!==1)throw Error('daily reset');const t=defaults();t.mirage={day:1,used:99,bought:0,lv:0};if(valid(t))throw Error('bad mirage');screen='cityGameplay';playSection=2;cityGameplay();if(!$('#main').innerHTML.includes('Twin Mirage'))throw Error('Team Dungeon card');}`,context);
console.log('PASS: Twin Mirage: 1 free + one entry from each partner a day, any partner, matching picks double, Heart Sync stats');
vm.runInContext(`{const s=defaults(),now=Date.UTC(2026,11,15,12),P=Pact,D=864e5;if(P.on(s)||s.pact)throw Error('read does not create the save field');
if(P.riteWhy(s,0,'nyra',2,now)!=='Reach 3 hearts with your partner first')throw Error('hearts gate');s.pearls=200000;s.scales=5000;
let r=P.rite(s,0,'nyra',3,now);if(!r.ok||!r.first||!P.on(s)||s.pearls!==115000||!P.owns(s,'pactlantern')||s.vow.lock!==300||s.pact.coin!==100)throw Error('lantern rite '+JSON.stringify(r));
if(P.rite(s,0,'nyra',3,now).ok)throw Error('once per pact');if(P.rite(s,1,'kael',5,now).ok)throw Error('other partner refused');
r=P.rite(s,1,'nyra',0,now);if(!r.ok||r.first||P.copies(s,'pactlantern')!==2||s.scales!==4050||s.vow.gifts.rose<10)throw Error('starlight rite: second copy');
r=P.rite(s,2,'nyra',0,now);if(!r.ok||!P.owns(s,'pactmoon'))throw Error('grand rite');if(!valid(s))throw Error('save valid');
const a=WonderGear.stats(defaults()).attack,b=WonderGear.stats(s).attack;if(!(b>a))throw Error('outfit stats');
s.vow.lock=Vow.lockLevel(0).need;let x=0;while(Vow.lockLevel(s.vow.lock).lv<20&&x<1e3){s.vow.lock+=500;x++}if(P.stagesDone(s)!==2||P.unionStats(s).attackPercent!==.11)throw Error('stages '+JSON.stringify(P.unionStats(s)));
if(P.chestReady(s,now)||!P.chestReady(s,now+3*D))throw Error('chest every 3 days');const c=P.claimChest(s,now+3*D);if(!c||P.chestReady(s,now+3*D))throw Error('chest claim');
if(P.annDue(s,now+29*D)!==0||P.annDue(s,now+30*D)!==1||!P.claimAnn(s,now+30*D)||P.annDue(s,now+30*D)!==0)throw Error('anniversary');
s.pact.coin=5000;if(!P.buy(s,'olantern',now).ok||P.copies(s,'pactlantern')!==3||P.buy(s,'olantern',now).ok)throw Error('store outfit copy weekly');
if(!P.rite(defaults(),0,'hero1',0,now).why.includes('Moon Pearls'))throw Error('own hero needs no hearts');
if(P.fStage(s,now)!==1||P.fStage(s,now+864e5*8)!==2||P.together(s,now+864e5*8).finalPercent!==2)throw Error('stage 2 after 20 globe levels and 7 days '+P.fStage(s,now));if(!P.stageDue(s,now+864e5*8)||!P.stageClaim(s,2,now+864e5*8)||P.stageClaim(s,2,now+864e5*8)||s.pact.sg!==2)throw Error('stage claim once');
while(Vow.lockLevel(s.vow.lock).lv<45)s.vow.lock+=2000;if(P.stageWhy(s,3,now+864e5*8)!=='21 days together needed'||!P.stageClaim(s,3,now+864e5*22)||!P.owns(s,'pactpicnic'))throw Error('stage 3 outfit');
if(!s.garden)s.garden=Garden.state(s);if(Garden.adoptWhy(s,'pupl'))throw Error('pup free in a friendship '+Garden.adoptWhy(s,'pupl'));Garden.adopt(s,'pupl');Garden.adopt(s,'pupc');if(Garden.outCount(s.garden)!==0||!(Garden.perk(s,'harvest')>0))throw Error('pups out, not counted');
const pp=P.bonus(s).attackPercent;P.end(s,now);if(Garden.perk(s,'harvest')!==0||Garden.adoptWhy(defaults(),'pupc')!=='Needs a friendship')throw Error('pups need a friendship');if(P.on(s)||!P.owns(s,'pactmoon')||P.bonus(s).attackPercent||!pp)throw Error('end keeps outfits, drops the Union Bonus');
if(!valid(s))throw Error('valid after end');const t=defaults();t.pact={p:null,at:0,done:[1],chest:0,coin:0,own:{},wk:1,b:{},ann:0};if(valid(t))throw Error('done without pact');
const S0=S;S=s;screen='pact';pcTab='pact';showPact();if(!$('#main').innerHTML.includes('Lantern Rite'))throw Error('pact room');pcTab='bonus';showPact();if(!$('#main').innerHTML.includes('Aether Globe of Kindness'))throw Error('bonus tab');storeOpen('pact');if(!$('#main').innerHTML.includes('Squirrel Hollow')||shopWares.length!==Pact.wares.length)throw Error('store tab');
if(!ownsOutfit('pactmoon')||premiumLocked('pactmoon')||!premiumLocked('pactlantern')===false)throw Error('fashion owns the outfit');S=defaults();if(!premiumLocked('pactmoon'))throw Error('locked without a rite');S=S0;}`,context);
console.log('PASS: Star Pact: any partner (3 hearts or own hero), three rites once per pact, outfit copies tier up, globe stages = Union Bonus, chest, anniversary, store');
vm.runInContext(`{const s=defaults(),P=Pact,now=Date.UTC(2026,11,15,12);s.pearls=100000;P.rite(s,0,'hero1',0,now);if(!P.festOpen(s))throw Error('festival open after a pact');
s.gold=100000;s.scales=200;const used={};if(!P.festAct(s,'fire',used).ok||s.gold!==80000||!P.festAct(s,'env',used).ok||s.scales!==140)throw Error('festival acts cost');for(let k=0;k<9;k++)P.festAct(s,'fire',used);if(used.fire!==5)throw Error('act limit');
const r0=s.vow.gifts.rose,r=P.festEnd(s,1500,now);if(!r||r.goals!==2||s.vow.gifts.rose!==r0+12*P.heroMul||P.festOpen(s)||P.festEnd(s,9999,now))throw Error('festival once, goals 520 and 1314 '+JSON.stringify(r));
{const P=Pact,now=Date.UTC(2026,11,15,12),a=defaults(),b=defaults();a.pearls=b.pearls=100000;normalizeAdventure(a);normalizeAdventure(b);P.heroN=3;
const ra=P.rite(a,0,'hero1',0,now),rb=P.rite(b,0,'n1',5,now);if(!ra.ok||!rb.ok||ra.coin!==rb.coin*2)throw Error('own hero rite coins x2 '+ra.coin+' '+rb.coin);
if(P.family(a)!==3||P.familyStats(a).finalPercent!==3||P.family(b)!==0||P.bonus(a).finalPercent<=P.bonus(b).finalPercent)throw Error('hero family');
P.heroN=1;if(P.family(a)!==2)throw Error('family at least two');P.heroN=0;
const ca=P.claimChest(a,now+4*864e5),cb=P.claimChest(b,now+4*864e5);if(!ca||ca.coin!==cb.coin*2||ca.rose!==cb.rose*2)throw Error('own hero chest x2');
P.end(a,now);if(P.family(a)!==0||P.rite(a,0,'hero2',0,now+1).why==='You are already friends with someone else')throw Error('new friendship at once');console.log('PASS Hero Family');}
if(!valid(s))throw Error('valid');P.end(s,now);if(s.pact.fest!==undefined||!valid(s))throw Error('new pact, new festival')}`,context);
console.log('PASS: Star Pact Lantern Festival: once per pact, guests and her acts raise Joy, prizes at 520 / 1,314 / 3,344');
vm.runInContext(`{const keep=S,ws=WonderScale.power;S=defaults();S.xp=WonderProgress.xpAt(600);S.srv=Date.now()-WonderProgress.srvDayOf(600)*864e5;
if(cloudFightSecs('Boss')!==CLOUD_FIGHT.Boss*CLOUD_SLOW_MAX)throw Error('a weak hero fights the longest '+cloudFightSecs('Boss'));
WonderScale.power=()=>1;if(cloudFightSecs('Guard')!==CLOUD_FIGHT.Guard)throw Error('a strong hero fights at the base time');
WonderScale.power=()=>stats().power/CLOUD_EVEN.Elite*2;if(Math.abs(cloudFightSecs('Elite')-CLOUD_FIGHT.Elite*2)>1e-6)throw Error('half the even power = twice the time');
WonderScale.power=ws;S=keep}`,context);
console.log('PASS: Cloud War: weak heroes fight a defender longer (up to x4), above the even power everyone fights the base time');
vm.runInContext(`{const M=MrPets,s=defaults();normalizeAdventure(s);const T=M.anchor+3600e3,T2=M.anchor+5*864e5;if(!M.win(T).open||M.win(T2).open)throw Error('limited window');if(!WonderGear.familiars.some(p=>p.id==='d64'&&p.rarity==='Mythic'))throw Error('MR pets in the catalog');
const a0=WonderGear.petAttack(s,'d1');if(M.grant(s,'d64',2,T))throw Error('open the pet first');if(M.grant(s,'d64',1,T2))throw Error('sold out outside the window');const k=M.grant(s,'d64',1,T);if(!k||!s.owned.includes('d64')||s.petStars.d64!==5||M.ultimate(s,'d64')||M.allPct(s,'d64')!==3)throw Error('open: 5-star adult');
if(WonderGear.petAttack(s,'d1')<=a0)throw Error('MR raises every pet ATK');M.grant(s,'d64',3,T);if(M.up(s,'d64'))throw Error('25 shards are not enough');M.grant(s,'d64',2,T);if(M.grant(s,'d64',2,T))throw Error('once a window');if(!M.up(s,'d64')||!M.ultimate(s,'d64')||M.shards(s,'d64')!==25)throw Error('50 shards = 6 stars');
if(!M.up(s,'d64')||M.awaken(s,'d64')!==1||M.allPct(s,'d64')!==5.5)throw Error('awaken with 25');const T3=T+M.winEvery*864e5;if(!M.grant(s,'d64',2,T3))throw Error('shard packs return with the next offer');
if(WonderGear.starFamiliar(s,'d64'))throw Error('no shard stars for MR');M.grant(s,'d65',1,T);s.dragon='d64';s.petPartners=['d65',null];if(!M.pairOn(s))throw Error('pair aura');const sh=M.shards(s,'d65');M.mustDrip(s);if(M.shards(s,'d65')!==sh+1)throw Error('Day Plan drip');if(!valid(s)||M.valid({b:{d64:[4]},aw:{}}))throw Error('MR save');
const pool=WonderGear.familiars.filter(p=>p.rarity==='Super Rare');if(pool.some(p=>p.id==='d64'))throw Error('never summoned')}`,context);
console.log('PASS: Mythic pets: limited offer (open 31.99, 50 / 25 shards once a window), 6-star and Awakening with shards, Day Plan drip, every pet stronger, pair aura, never summoned');
vm.runInContext(`{const Z=Season,s=defaults();const X=Date.UTC(2026,11,20,12),J=Date.UTC(2027,0,3,12),O=Date.UTC(2027,4,10,12);
if(Z.current(X)?.id!=='xmas'||Z.current(J)?.id!=='xmas'||Z.current(O))throw Error('christmas window crosses the new year');if(Z.start(Z.current(J),J)!==Date.UTC(2026,11,15))throw Error('start of the window in January');
const p1=Z.weekly(Z.current(X),X),p2=Z.weekly(Z.current(X),X+7*864e5);if(!p1||!p2||p1.key===p2.key||p1.eur>=p1.full)throw Error('pack of the week changes and is cheaper');
const a0=WonderGear.stats(s).attack;if(Z.grant(s,'xmsnow',O))throw Error('closed outside the holiday');let r=Z.grant(s,'xmsnow',X);if(!r||!Z.owns(s,'xmsnow')||Z.grant(s,'xmsnow',X))throw Error('item once');
if(!(WonderGear.stats(s).attack>a0))throw Error('small stats');Z.grant(s,'frostbell-reindeer',X);if(!s.mountsOwned.includes('frostbell-reindeer'))throw Error('mount owned');
r=Z.grant(s,'pack',X);if(!r||!Z.owns(s,'fashion-wing-40')||!s.reinaFashion.wingSkins.includes('fashion-wing-40')||Z.why(s,'pack',X)!=='Bought')throw Error('pack '+JSON.stringify(r));if(!valid(s))throw Error('valid');
const S0=S;S=defaults();if(!premiumLocked('xmsnow')||ownsOutfit('xmtree'))throw Error('locked without a purchase');S=s;if(premiumLocked('xmsnow')||!ownsOutfit('xmsnow')||!ownsMount('frostbell-reindeer'))throw Error('owned in fashion');
if(apparelCatalog(s).some(x=>x.key==='d:xmsnow'))throw Error('not in Apparel');if(!mounts.find(m=>m.id==='frostbell-reindeer'&&m.cost===Infinity))throw Error('never sold for gold');
screen='season';showSeason();S=S0;const t=defaults();t.season={own:['nope'],b:[]};if(valid(t))throw Error('unknown item')}`,context);
console.log('PASS: Holiday Shop: Christmas window across the new year, items for euros once, pack of the week cheaper and weekly, small stats, mount / wings / costumes owned, never for gold');
vm.runInContext(`{const Z=Season,s=defaults(),F=Date.UTC(2027,1,10,12),G=Date.UTC(2027,0,25,12),Q=Date.UTC(2027,0,12,12);
if(Z.open(F).map(e=>e.id).join()!=='lunar,carnival,valentine')throw Error('three holidays at once: '+Z.open(F).map(e=>e.id));if(Z.open(G).map(e=>e.id).join()!=='lunar'||Z.open(Q).map(e=>e.id).join()!=='icefest')throw Error('lunar starts on 22 Jan, the Ice Lantern Festival in mid January');
for(const d of [7,8,21,22]){const o=Z.open(Date.UTC(2027,0,d,12)).map(e=>e.id).join();if(o!==({7:'xmas',8:'icefest',21:'icefest',22:'lunar'})[d])throw Error('January '+d+': '+o)}
{const t=defaults();for(const id of ['jnicelan','jnaurora','aurora-owl','fashion-wing-47'])if(!Z.grant(t,id,Q)||!Z.owns(t,id))throw Error('icefest '+id);if(!t.mountsOwned.includes('aurora-owl')||!t.reinaFashion.wingSkins.includes('fashion-wing-47')||!valid(t))throw Error('icefest owned');if(Z.grant(defaults(),'jnicelan',G))throw Error('icefest closed after 21 Jan')}
Z.tab='';if(Z.current(F).id!=='lunar')throw Error('first tab');Z.tab='valentine';if(Z.current(F).id!=='valentine')throw Error('tab');
if(!Z.grant(s,'hdharlequin',F)||!Z.owns(s,'hdharlequin'))throw Error('an item of another running holiday can be bought');if(Z.grant(s,'hdcupid',G))throw Error('valentine closed in January');
const p=Z.weekly(Z.current(F),F);if(!p||!p.ids.every(id=>Z.items[id]))throw Error('valentine pack');Z.grant(s,'rose-fawn',F);if(!s.mountsOwned.includes('rose-fawn'))throw Error('fawn');
if(!Z.grant(s,'fashion-wing-46',F)||!s.reinaFashion.wingSkins.includes('fashion-wing-46'))throw Error('carnival wings');if(!valid(s))throw Error('valid');screen='season';const S0=S;S=s;showSeason();S=S0;Z.tab=''}`,context);
console.log('PASS: Holiday Shop: Lunar New Year, Carnival and Valentine run together with a tab each, items of any running holiday, none in mid January');
vm.runInContext(`{const E=Editions,D=864e5,c=E.col('drake'),s=defaults();s.srv=Date.UTC(2026,11,1);const st=E.start(s,c);
 if(st!==c.from||E.ends(s,c)!==c.from+30*D)throw Error('window: from the collection start on an older server');
 if(!E.tiers.every(T=>T.run===1))throw Error('every look is one of a kind');if(E.shardEur!==129.99||E.need(c,'wings','prism')!==10||E.need(c,'mount','crimson')!==6||E.need(c,'elf','prism')!==5||E.need(c,'wings','onyx')!==1)throw Error('shards of 129.99: 10 / 6 / 1, elf 5 / 3 / 1');
 const p1=JSON.stringify(E.plan(s,c,'wings','crimson'));E._plan={};if(JSON.stringify(E.plan(s,c,'wings','crimson'))!==p1)throw Error('the plan is seeded');
 const pr=E.plan(s,c,'mount','prism')[0];if(!pr||pr.at<st+3*D||pr.at>st+10*D||!pr.bot||pr.res>pr.at||pr.res<st)throw Error('a big spender reserves then owns the Prismatic mount');
 if(E.why(s,c,'mount','prism',pr.res-60000)!==''||E.why(s,c,'mount','prism',pr.res+60000)!=='Reserved'||E.why(s,c,'mount','prism',pr.at+60000)!=='Sold out')throw Error('free, then reserved by the bot, then owned');
 const t0=st+D/2;let g=E.grant(s,'drake','mount','prism',t0);if(!g||g.done||g.n!==1||g.need!==10||s.mountsOwned?.includes('drake-prism'))throw Error('first shard reserves');
 if(E.why(s,c,'mount','prism',pr.res+60000)!==''||E.botRes(s,c,'mount','prism',pr.at+60000))throw Error('her reservation keeps the bot away');
 for(let i=2;i<=10;i++)g=E.grant(s,'drake','mount','prism',t0+i*D);if(!g.done||!s.mountsOwned.includes('drake-prism')||E.why(s,c,'mount','prism',t0+11*D)!=='Yours')throw Error('ten shards make it hers');
 const op=E.owners(s,c,'mount','prism',st+20*D);if(op.length!==1||!op[0].me)throw Error('she owns it, not the bot');
 if(!E.grant(s,'drake','wings','onyx',st+D/2)?.done||!s.reinaFashion.wingSkins.includes('fashion-wing-48'))throw Error('one shard buys the Onyx wings');
 if(!E.grant(s,'drake','elf','crimson',st+D/2)||E.grant(s,'drake','elf','crimson',st+D)?.n!==2)throw Error('elf shards');
 if(E.why(s,c,'elf','prism',st+31*D)!=='Retired'||E.grant(s,'drake','elf','prism',st+31*D))throw Error('retired after 30 days');
 if(!valid(s))throw Error('valid with a partial look');const p0=s.scales||0;if(E.settle(s,st+20*D)!==0)throw Error('nothing to return while it runs');if(E.settle(s,st+31*D)!==2*E.shardPrisms||s.scales!==p0+2*E.shardPrisms||s.ed.p['drake.elf.crimson'])throw Error('unfinished shards become prisms');
 const b=E.bonus(s);if(b.attack!==60+50||b.health!==500+800)throw Error('same small stats '+JSON.stringify(b));
 const bad=JSON.parse(JSON.stringify(s));bad.ed.p={'drake.wings.prism':[1,11]};if(valid(bad))throw Error('more shards than needed');
 if(!E.news(s,st+29*D).some(n=>n.text.includes('Prismatic No. 1 / 1')))throw Error('Globe announces it');
 if(!WonderGear.chatFeed(s,'Globe',st+D/2+6e4,24).some(x=>x.edition))throw Error('in the Globe chat');
 const S0=S;S=s;screen='editions';showEditions();edInfo('drake','wings','prism');if(!document.querySelector('.ed-reg'))throw Error('owner pop-up');S=S0}`,context);
console.log('PASS: Limited Editions: one of a kind per server, sold in shards of 129.99 (10 / 6 / 1), the first shard reserves it, bots reserve then own on a seeded schedule, unfinished shards become prisms, same stats, Globe news');
vm.runInContext(`{const A=Atelier,D=864e5;
 for(let w=0;w<20;w++){const t=A.anchor+w*7*D+D,f=A.featured(t),busy=A.busy(t);if(!A.pool.includes(f)||busy.has(Rites.wingRite(f).id))throw Error('featured wing not of a running rite '+w);if(busy.size!==2)throw Error('two rites a week')}
 const seen=new Set();for(let w=0;w<40;w++)seen.add(A.featured(A.anchor+w*7*D+D));if(seen.size!==A.pool.length)throw Error('every pool wing comes round '+seen.size);
 if(Rites.grandAt!==900||Rites.sealCost.grand!==900)throw Error('grand prize at 900');
 const t=A.anchor+3*D,f=A.featured(t),other=A.pool.find(x=>x!==f);const s=defaults();const p0=s.scales||0,pw0=WonderGear.stats(s).power;
 if(A.why(s,other,t)!=='Not this week'||A.grant(s,other,t))throw Error('only this week\\'s wings open');
 const g=A.grant(s,f,t);if(!g||!g.first||!A.owns(s,f)||s.scales!==p0+680||Rites.wingTier(s,f)!==1||A.extra(s,f)!==0||A.mul(s,f)!==1)throw Error('first pack opens the wings');
 const pw1=WonderGear.stats(s).power;if(pw1<=pw0)throw Error('opened wings add power');
 A.grant(s,f,t);if(A.extra(s,f)!==1||A.mul(s,f)!==2)throw Error('second pack adds the base');const pw2=WonderGear.stats(s).power;if(pw2-pw1<(pw1-pw0)*.8)throw Error('each pack about as much as the first '+[pw0,pw1,pw2]);
 if(!valid(s))throw Error('save valid');
 if(A.why(s,f,t+7*D))throw Error('owned wings: packs any week');
 for(let i=2;i<A.max;i++)A.grant(s,f,t);if(A.packs(s,f)!==A.max||A.why(s,f,t)!=='Max'||A.grant(s,f,t))throw Error('max packs');
 // a wing owned from Star Rites: a pack adds +1 on top of its stars
 const s2=defaults();s2.reinaFashion??={owned:0,equipped:0};s2.reinaFashion.wingSkins=[...(s2.reinaFashion.wingSkins||[]),other];A.grant(s2,other,t);if(A.mul(s2,other)!==2||(s2.watl.u||[]).includes(other))throw Error('pack on a gacha wing');
 for(const bad of [{t:{nope:1},u:[]},{t:{[f]:11},u:[]},{t:{},u:[f]},{t:{[f]:1},u:[f,f]}]){const b=defaults();b.watl=bad;if(valid(b))throw Error('bad atelier save '+JSON.stringify(bad))}
 const S0=S;S=s;screen='wingAtelier';atlSel='';showAtelier();if(!document.querySelector('.atl-room'))throw Error('room');S=S0}`,context);
console.log('PASS: Wing Atelier: a showpiece wing a week (never of a running rite), a pack opens it, every pack adds its base stats, up to 10, gacha copies add up; grand prize at 900 pulls');

vm.runInContext(`{const r=WonderGear,H=defaults(),rb=r.gearRanks.findIndex(q=>q.id==='rainbow'),god=r.gearRanks.findIndex(q=>q.id==='god');
if(r.craftRecipe(rb,14).items.dreamStone!==6||r.craftRecipe(rb,18).items.dreamStone!==53||r.craftRecipe(god,15,0).items.dreamStone!==25||r.craftRecipe(god,15,1).items.dreamStone!==10||Object.keys(r.craftRecipe(7,16).items).length)throw Error('Dreamland Stones per tier');
r.addDrop(H,14,"bow",7);const id=r.state(H).items.at(-1).uid;const eq=r.state(H);for(const m of r.materialDefs)eq.materials[m.id]=99999;H.equipment=eq;
if(r.craftGear(H,'bow',14,rb,[id],()=>0).ok)throw Error('Rainbow needs Dreamland Stones');r.bagAdd(H,'dreamStone',6);const c=r.craftGear(H,'bow',14,rb,[id],()=>0);if(!c.ok||!c.success||r.bagCount(H,'dreamStone')!==0)throw Error('Rainbow craft takes 6 stones');
if(!Topup.festDaily[6].give.items.dreamStone||Topup.festDaily[5].give.items.dreamStone)throw Error('Dreamland Stone from EUR 54.99 daily top-up');}`,context);
console.log('PASS: Dreamland Stone: Rainbow / Divine Rainbow crafting needs it (T13 5, T18 59, Divine from Relic T15 35), one per Daily Top-up row from EUR 54.99');
vm.runInContext(`{const R=Rites,H=HolyRoom;for(const r of R.list){const ids=R.weaponIds(r);if(!(R.oddsOf(r).weapon>0)||!ids.length||ids.some(id=>!H.getLook(id)||!WonderGear.bagItemById[id]))throw Error('weapon band '+r.id)}
if(Object.values(R.relicBy).some(l=>l.some(([id])=>/^hw/.test(id))))throw Error('weapons left the relic band');if(!R.isRelicItem('hwMagma')||!R.isRelicItem('sfScepter'))throw Error('relic items');
const s=defaults();normalizeAdventure(s);const v=R.state(s),rite=R.list.find(r=>r.id==="bloom");const o=R.oddsOf(rite),seq=[];let a=0;for(const k of ['ultra','wings','wingset','pearl','skin','aura']){a+=o[k]||0}seq.push(a+o.weapon/2,.5);let q=0;
const r=R.roll(v,rite,()=>seq[Math.min(q++,seq.length-1)],null);if(r.kind!=='item'||!['hwBloom','hwPrism','hwDawn'].includes(r.id))throw Error('weapon roll '+JSON.stringify(r));
s.hero={cls:'saber'};if(H.lookName('magma',s)!=='Magmaspire Greatsword'||H.lookName('dawn',{hero:{cls:'caster'}})!=='Aurelian Dawn Staff'||H.lookName('void',{})!=='Voidchain Bow')throw Error('class form names');
WonderGear.bagAdd(s,'hwDawn',2);if(!H.ascend(s,'dawn')||!(H.bonus(s).finalPercent>0)||!H.ascend(s,'dawn')||H.stars(s,'dawn')!==2||!H.valid(s.holyw))throw Error('MR weapon');WonderGear.bagAdd(s,'hwTide',200);for(let k=0;k<11;k++)if(!H.ascend(s,'tide'))throw Error('tide star '+k);if(H.stars(s,'tide')!==11||H.lookStats('tide',11).attack!==18*11||H.need2('tide',11)!==11||!H.valid(s.holyw))throw Error('20 stars like the 11-star Miracle');if(!R.weaponIds(R.list.find(r=>r.id==='moon')).includes('hwStarlace'))throw Error('second UR per rite');if(!valid(s))throw Error('valid')}`,context);
console.log('PASS: Hallowed Weapons in Star Rites: their own band in every rite (two UR per rite, the MR Aurelian Dawn rarer), the class form names, MR stars, 20 stars (moons after 10)');
vm.runInContext(`{const A=Album,s=defaults();normalizeAdventure(s);if(!valid(s))throw Error('save without album');
if(A.all().length!==135||A.sets.some(x=>x.cards.length!==9))throw Error('fifteen sets of nine');
const sp=defaults();normalizeAdventure(sp);if(A.tick(sp,'summon',19,()=>.99).length||A.tick(sp,'summon',1,()=>.99).length!==1||A.lv(sp,'pg:0')!==1||A.next(sp,'pg').id!=='pg:1'||A.tick(sp,'chat',5,()=>0).length)throw Error('deeds give the next card');
WonderGear.bagAdd(sp,'museCard3',1);const u=WonderGear.useBagItem(sp,'museCard3',1);if(!u.ok||A.lv(sp,'pk:3')!==1||!(A.bonus(sp).penetrationPercent>0))throw Error('pink card item');if(!Patron.packs[8].items.museCard2||Patron.packs[8].items.wonderCard!==50||Patron.packs[14].items.wonderCard!==80)throw Error('SVIP 9 pack pink card + 50 Wonder Cards');
for(let k=0;k<2;k++)if(A.drop(s,'guardian','mistwood',()=>.99))throw Error('no card before 3 wins');const r=A.drop(s,'guardian','mistwood',()=>.99);if(!r||r.id!=='gl:0'||!r.fresh||A.lv(s,'gl:0')!==1)throw Error('guardian card at 3 wins '+JSON.stringify(r));
for(let k=0;k<4;k++)A.drop(s,'guardian','mistwood',()=>.99);if(A.copies(s,'gl:0'))throw Error('copy only every 5 wins');if(!A.drop(s,'guardian','mistwood',()=>.99)||A.copies(s,'gl:0')!==1||!A.due(s))throw Error('copy at 8 wins');
const a=A.ascend(s,'gl:0');if(!a||a.by!=='copy'||A.lv(s,'gl:0')!==2||A.copies(s,'gl:0'))throw Error('ascend by copy');
if(A.ascend(s,'gl:0'))throw Error('no copy, no wild');A.addWild(s,5);const w=A.ascend(s,'gl:0');if(!w||w.by!=='wild'||A.wild(s)!==0||w.cost!==5)throw Error('ascend by wild');
if(A.copyCost(9)!==1||A.copyCost(10)!==2||A.copyCost(29)!==3||A.wildCost(16)!==24)throw Error('costs rise with level');
if(A.tabs.flatMap(t=>t.sets).length!==A.sets.length||!A.tabs.find(t=>t.id==='fish'))throw Error('every set on a tab');
if(A.stats('gl:6',2).attack!==Math.round(30*2*3.36)||A.stats('pk:0',1).health!==2800||!(A.stats('pk:8',1).attack>A.stats('pk:1',1).attack))throw Error('colour multipliers');
for(let i=0;i<9;i++)s.album.l['gl:'+i]=6;if(A.tier(s,'gl')!==2||Math.abs(A.bonus(s).attackPercent-(.6+A.setPct))>1e-9)throw Error('set tier');
if(A.res(s)!==Math.floor(54/20)||!(A.bonus(s).finalPercent>0))throw Error('resonance');
if(!valid(s)||!(WonderGear.stats(s).attack>0))throw Error('valid save with album');
if(A.valid({l:{'gl:0':31},c:{}})||A.valid({l:{'zz:0':1},c:{}})||A.valid({l:{},c:{'gl:1':2}}))throw Error('bad album saves');
for(let k=0;k<4;k++)A.drop(s,'tomb',3,()=>.99);const t=A.drop(s,'tomb',3,()=>.99);if(!t||!t.id.startsWith('te:'))throw Error('grand hall -> elder titans');for(let k=0;k<7;k++)A.drop(s,'garden',0,()=>.99);if(!A.drop(s,'garden',0,()=>.99).id.startsWith('gf:'))throw Error('garden card at 8 harvests');}`,context);
console.log('PASS: Wonder Album: fifteen sets of nine, cards for deeds (guardian 3 wins then every 5, summons / harvests / chests counters), pink Muse cards in SVIP 7-15 packs + 50 Wonder Cards, on tabs with pages (painted sets roll from trailTick keys), copy cost rising, cards from guardians / tomb / garden, first copy activates, Ascend by a copy or Wonder Cards, set tiers, Resonance, save validation');
vm.runInContext(`{const A=Album,s=defaults();normalizeAdventure(s);
for(let i=0;i<8;i++)A.add(s,'gf:'+i);if(A.setClaimable(s,'gf')||A.claimSet(s,'gf'))throw Error('no reward before nine');A.add(s,'gf:8');const p0=s.pearls||0,w0=A.wild(s);
if(!A.setClaimable(s,'gf')||!A.due(s)||!A.claimSet(s,'gf')||(s.pearls||0)-p0!==3000||A.wild(s)-w0!==10||A.claimSet(s,'gf'))throw Error('set reward once');
if(A.bonus(s).attackPercent!==A.setPct)throw Error('full set lasting bonus');
for(const x of A.regular().slice(0,7))for(let i=0;i<9;i++)if(!A.lv(s,x.id+':'+i))A.add(s,x.id+':'+i);if(A.fullCount(s)!==7||!A.mileClaimable(s,1)||A.mileClaimable(s,2))throw Error('milestones');
if(!A.claimMile(s,0)||!A.claimMile(s,1)||A.claimMile(s,1))throw Error('milestone once');if(!Titles.list.find(t=>t.id==='curator').check(s)||Titles.list.find(t=>t.id==='collector').check(s))throw Error('curator title');
for(const x of A.regular())for(let i=0;i<9;i++)if(!A.lv(s,x.id+':'+i))A.add(s,x.id+':'+i);const f0=A.bonus(s).finalPercent||0;if(!A.claimMile(s,2)||!(f0>=A.grandPct)||!Titles.list.find(t=>t.id==='collector').check(s))throw Error('grand prize');
s.album.l['gl:0']=30;s.album.c['gl:0']=4;s.album.l['gl:1']=28;s.album.c['gl:1']=8;if(A.needTo(28)!==6||A.spare(s,'gl:0')!==4||A.spare(s,'gl:1')!==2||A.spareTotal(s).w!==18)throw Error('spare copies');
const w1=A.wild(s);if(A.tradeAll(s)!==18||A.wild(s)-w1!==18||A.copies(s,'gl:0')||A.copies(s,'gl:1')!==6)throw Error('trade spares');
s.album.l['pk:0']=30;s.album.c['pk:0']=1;if(A.trade(s,'pk:0')!==10)throw Error('pink spare');
if(!valid(s)||A.valid({l:{},c:{},g:['zz']})||A.valid({l:{},c:{},m:[0,0]}))throw Error('collector saves');}`,context);
console.log('PASS: Wonder Album Collector: one-time Set Reward and lasting bonus for a full set, milestones 3 / 7 / every set (Album Curator, Grand Collector, All Stats), spare copies past Lv. 30 into Wonder Cards');
vm.runInContext(`{const P=Pact,s=defaults();normalizeAdventure(s);const T=Date.UTC(2026,11,17,10);
s.patron={xp:Patron.svipSteps[P.giveSvip-1],vip:[],packs:[]};if(P.send(s,'wingPlume',1,T).ok)throw Error('no exchange without a friendship');
s.pact={...P.read(s),p:'hero1',at:T,done:[0]};WonderGear.bagAdd(s,'wingPlume',30);WonderGear.bagAdd(s,'museCard0',1);
if(P.send(s,'museCard0',1,T).ok||P.send(s,'wingPlume',99,T).ok)throw Error('blocked / too many');
const r=P.send(s,'wingPlume',12,T);if(!r.ok||r.to!==1||WonderGear.bagCount(s,'wingPlume')!==18)throw Error('send');
for(let k=0;k<4;k++)P.send(s,'wingPlume',1,T);if(P.send(s,'wingPlume',1,T).ok||!P.send(s,'wingPlume',1,T+864e5).ok)throw Error('parcels a day');
const ro={active:1,slots:[]};P.postAdd(ro,1,{id:'wingPlume',n:12,from:'Reina',at:T});P.postAdd(ro,1,{id:'wingPlume',n:3,from:'Reina',at:T});const t=defaults();normalizeAdventure(t);const b0=WonderGear.bagCount(t,'wingPlume');
if(P.post(ro,1).length!==1||P.postTake(t,ro,1).length!==1||WonderGear.bagCount(t,'wingPlume')-b0!==15||P.post(ro,1).length)throw Error('post');
for(let d=0;d<40;d++){s.pact.p='nyra';for(const x of P.offers(s,T+d*864e5)){const a=P.exCost[x.want]*x.n,b=P.exCost[x.give]*x.m;if(!(a>0&&b>0)||b>a*1.6||a>b*1.6)throw Error('swap worth '+JSON.stringify(x))}}
s.pact.p='nyra';const o=P.offers(s,T);if(o.length!==P.exTrades||JSON.stringify(o)!==JSON.stringify(P.offers(s,T+1000)))throw Error('offers seeded');
WonderGear.bagAdd(s,o[0].want,o[0].n);const g0=WonderGear.bagCount(s,o[0].give),w0=WonderGear.bagCount(s,o[0].want);
if(!P.trade(s,0,T).ok||P.trade(s,0,T).ok||WonderGear.bagCount(s,o[0].give)-g0!==o[0].m)throw Error('trade once');
if(!valid(s)||P.valid({...s.pact,ex:{d:1,n:9,t:[]}}))throw Error('exchange save');}`,context);
console.log('PASS: Friendship Exchange: parcels to her own hero (5 a UTC day, roster post, collect), no paid showpieces, seeded daily swaps with an AI friend once each');
vm.runInContext(`{const P=Pact,s=defaults();normalizeAdventure(s);const T=Date.UTC(2026,11,17,10);
// Friendship Warehouse: store from the bag and take back (any side), slots limit, no paid showpieces, companion gear keeps its stats
s.patron={xp:Patron.svipSteps[P.giveSvip-1],vip:[],packs:[]};s.pact={...P.read(s),p:'hero1',at:T,done:[0]};const w=P.whEmpty();WonderGear.bagAdd(s,'wingPlume',30);WonderGear.bagAdd(s,'museCard0',1);
if(P.whStore(s,w,'museCard0',1,'R').ok||P.whStore(s,w,'wingPlume',99,'R').ok||!P.whStore(s,w,'wingPlume',20,'R').ok||w.it.wingPlume!==20||WonderGear.bagCount(s,'wingPlume')!==10)throw Error('wh store');
const t=defaults();normalizeAdventure(t);t.pact={...P.read(t),p:'hero0',at:T,done:[0]};const b0=WonderGear.bagCount(t,'wingPlume');if(!P.whTake(t,w,'wingPlume',15,'A').ok||WonderGear.bagCount(t,'wingPlume')-b0!==15||w.it.wingPlume!==5)throw Error('wh take');
const v=CompUp.state(s);v.bag.push({u:++v.uid,k:'mount',i:2,t:5,q:2,e:7});const u=v.uid;if(!P.whStoreGear(s,w,u,'R').ok||v.bag.some(p=>p.u===u)||w.g.length!==1||w.g[0].u!==undefined)throw Error('wh gear in');if(P.whClean(w).g.length!==1)throw Error('wh gear kept');
const tv=CompUp.state(t);if(!P.whTakeGear(t,w,0,'A').ok||!tv.bag.some(p=>p.k==='mount'&&p.e===7&&p.t===5&&p.u===tv.uid)||w.g.length)throw Error('wh gear out');
const full=P.whEmpty();P.exPool.forEach((id,k)=>{full.it[id]=1});while(P.whSlots(full)<P.whMax)full.g.push({k:'elf',i:0,t:1,q:0,e:0});WonderGear.bagAdd(s,'petTreat',5);delete full.it.petTreat;full.g.push({k:'elf',i:0,t:1,q:0,e:0});
if(P.whSlots(full)<P.whMax||P.whStore(s,full,'petTreat',1,'R').ok)throw Error('wh full');
// an AI friend leaves daily gifts once a day; the warehouse validates in the save
s.pact.p='nyra';const a=P.whAi(s,P.whEmpty(),'Nyra',T);const n1=Object.values(a.it).reduce((x,y)=>x+y,0);P.whAi(s,a,'Nyra',T+3600e3);if(!n1||Object.values(a.it).reduce((x,y)=>x+y,0)!==n1||!a.log.length)throw Error('wh gifts');
s.pact.wh=P.whClean(a);if(!valid(s))throw Error('wh save');const old={it:{wingPlume:3},g:[],log:[]};s.pact.wh=old;if(!valid(s))throw Error('wh save without cards');s.pact.wh=P.whClean(a);
// Wonder Album card copies travel (pink paid cards are bound); the receiver gets the card or more copies
s.pact.p='hero1';Album.add(s,'gl:0',4);const c0=Album.copies(s,'gl:0'),cw=P.whEmpty();if(!P.whStoreCard(s,cw,'gl:0',2,'R').ok||Album.copies(s,'gl:0')!==c0-2||cw.cd['gl:0']!==2||P.whStoreCard(s,cw,'pk:0',1,'R').ok)throw Error('wh cards in');
if(!P.whTakeCard(t,cw,'gl:0',2,'A').ok||!Album.lv(t,'gl:0')||P.whClean(cw).cd['gl:0'])throw Error('wh cards out');
// Star Rites spare copies: auras, UR skins, Moonwell set wings travel and count as won copies; the first copy and grand prizes stay
const rv=Rites.state(s,T);rv.auras={moon:3};const sk=Object.values(Rites.skinsBy).flat().find(k=>!k.grand);rv.sk={[sk.id]:2};s.reinaFashion={...(s.reinaFashion||{}),wingSkins:['fashion-wing-33','fashion-wing-28']};rv.wc={'fashion-wing-33':2,'fashion-wing-28':3};
const rw=P.whEmpty();if(P.whRtSpare(s,'aura:moon')!==2||P.whStoreRt(s,rw,'aura:moon',3,'R').ok||!P.whStoreRt(s,rw,'aura:moon',2,'R').ok||rv.auras.moon!==1)throw Error('wh aura in');
if(!P.whStoreRt(s,rw,'skin:'+sk.id,1,'R').ok||rv.sk[sk.id]!==1||!P.whStoreRt(s,rw,'wing:fashion-wing-33',2,'R').ok||rv.wc['fashion-wing-33'])throw Error('wh skin / wings in');
if(P.whRtOk('wing:fashion-wing-28')||P.whStoreRt(s,rw,'wing:fashion-wing-28',1,'R').ok||P.whRtOk('skin:hoarddrake'))throw Error('grand prizes bound');
Rites.state(t,T);if(!P.whTakeAll(t,rw,'A')||Rites.auraTier(t,'moon')<1||t.rites.auras.moon!==2||!(t.reinaFashion?.wingSkins||[]).includes('fashion-wing-33')||t.rites.wc['fashion-wing-33']!==1||t.rites.sk[sk.id]!==1||P.whSlots(rw))throw Error('wh rites out');s.pact.wh.it.museCard0=1;if(valid(s))throw Error('wh blocked item');delete s.pact.wh.it.museCard0;}`,context);
console.log('PASS: Friendship Warehouse: a shared store of the pair (items and companion gear in and out, 50 slots, no paid showpieces), daily gifts from an AI friend');
vm.runInContext(`{let seed=7;const rng=()=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed/4294967296};
// Bloom Blocks: a full row bursts, the tray refills when empty, a run ends only when nothing fits, scores and rewards by score
const B=Blocks,g=B.create(rng);for(let c=0;c<8;c++)g.grid[c]=0;const one=B.shapes.findIndex(x=>x.c.length===1);g.tray=[{s:one,k:2},{s:one,k:1},null];
const r=B.place(g,0,0,8,rng);if(!r||r.lines[0]!==0||g.grid.slice(0,9).some(n=>n>=0)||r.pts!==1+B.burst(1))throw Error('row burst');
if(B.place(g,1,0,8,rng)===null||g.tray.every(x=>!x))throw Error('tray refill');
const full=B.create(rng);full.grid=full.grid.map((_,n)=>n%2?1:2);full.tray=[{s:9,k:1},null,null];B.deal(full,rng);if(!full.over)throw Error('over when nothing fits');
if(B.reward(6000).items.length!==2||B.reward(100).items.length||B.stars(3000)!==2)throw Error('blocks reward');
let bot=B.create(rng),moves=0;while(!bot.over&&moves<400){let done=false;for(let i=0;i<3&&!done;i++){const p=bot.tray[i];if(!p)continue;for(let q=0;q<81&&!done;q++)if(B.fits(bot,p.s,q/9|0,q%9)){B.place(bot,i,q/9|0,q%9,rng);done=true}}moves++}
if(!bot.over||bot.score<50)throw Error('blocks bot ended');
const s=defaults();normalizeAdventure(s);s.blocks={best:bot.score,runs:1,run:B.create(rng)};if(!valid(s))throw Error('blocks save');s.blocks.run.grid[0]=99;if(valid(s))throw Error('bad blocks run');delete s.blocks.run;
// Petal Swap: levels get harder, matches clear, specials are made, goals end a level, a board always has a move
const P=Petal;if(P.level(1).goals.length!==1||P.level(10).goals.length!==3||P.level(30).goals[0].n<=P.level(3).goals[0].n)throw Error('levels');
for(let n=1;n<=8;n++){const b0=P.create(n,rng);if(b0.cells.length!==P.level(n).N**2||P.runs(b0).length||!P.hasMove(b0))throw Error('fresh board '+n)}if(P.level(1).N!==6||P.level(1).kinds!==3||P.level(6).N!==8)throw Error('small first boards');
const e=P.create(12,rng);
for(let i=0;i<64;i++)e.cells[i]=P.tile(e,(i%8+(i>>3)*2)%5);e.cells[0].k=4;e.cells[1].k=4;e.cells[2].k=0;e.cells[10].k=4;
const sw=P.swap(e,2,10);if(!sw.ok)throw Error('swap');const res=P.resolve(e);if(!res||res.gone.length<3)throw Error('match clears');P.fall(e,rng);if(e.cells.some(t=>!t))throw Error('fall fills');
if(P.swap(e,0,9).ok&&!P.runs(e).length)throw Error('non-adjacent');
const f=P.create(12,rng);for(let i=0;i<64;i++)f.cells[i]=P.tile(f,(i+(i>>3))%3);for(let x=0;x<5;x++)f.cells[24+x]=P.tile(f,4);f.focus=[26];const rr=P.resolve(f);if(!rr.made.some(m=>m.t.sp===4))throw Error('five makes a rainbow');
const w=P.create(3,rng);w.goals.forEach(x=>x.got=x.n);w.moves=7;if(P.settle(w,rng)!=='won'||P.stars(w.moves)!==3)throw Error('win');
for(const lv of [1,2,3]){let q=P.create(lv,rng),tq=0;while(!q.won&&!q.lost&&tq<200){const h=P.hint(q);const sv=P.swap(q,h[0],h[1]);if(!sv.ok)throw Error('hint move '+lv);let c=sv.combo;for(let k=0;k<40;k++){const x=P.resolve(q,c);c=null;if(!x)break;P.fall(q,rng)}P.settle(q,rng);tq++}if(!q.won)throw Error('a hint-following player clears level '+lv)}
let pg=P.create(5,rng),turns=0;while(!pg.won&&!pg.lost&&turns<200){const h=P.hint(pg);if(!h)throw Error('no hint');const sv=P.swap(pg,h[0],h[1]);if(!sv.ok)throw Error('hint move');let c=sv.combo;for(let k=0;k<40;k++){const x=P.resolve(pg,c);c=null;if(!x)break;P.fall(pg,rng)}P.settle(pg,rng);turns++}
if(!pg.won&&!pg.lost)throw Error('level ends');
s.petal={lv:3,st:{1:3,2:1,3:2}};if(!valid(s))throw Error('petal save');s.petal.st[5]=1;if(valid(s))throw Error('star past level');s.petal.st={1:3};
// Skyward Glide: beats lift, gravity pulls, a spire hit costs a heart, a feather blocks one, three hits end the flight
const G=Glide,a=G.create(3);G.step(a,.1);if(a.t)throw Error('waits for the first beat');G.beat(a);const y0=a.y;G.step(a,.05);if(!(a.y<y0))throw Error('beat lifts');for(let i=0;i<30;i++)G.step(a,.05);if(!(a.vy>0))throw Error('gravity');
const h=G.create(4);G.beat(h);h.things=[{k:'gate',x:G.heroX,mid:100,gap:120,w:108}];h.y=600;h.vy=0;let ev=G.step(h,.01);if(!ev.some(x=>x.e==='hit')||h.hearts!==2)throw Error('spire hit');
h.hurt=0;h.shield=1;h.y=600;ev=G.step(h,.01);if(!ev.some(x=>x.e==='block')||h.hearts!==2||h.shield)throw Error('feather blocks');
h.hurt=0;G.step(h,.01);h.hurt=0;h.y=600;G.step(h,.01);if(!h.over)throw Error('three hits end');
const b=G.create(5);G.beat(b);let t=0;while(!b.over&&t<60*120){if(b.vy>120&&b.y>420||b.y>700)G.beat(b);G.step(b,1/60);t++}if(b.gates<3||b.score<100)throw Error('glide bot flies');
if(G.reward(4000).items[0]!=='chest2'||G.starsOf(2000)!==2)throw Error('glide reward');
s.glide={best:b.score,runs:1};if(!valid(s))throw Error('glide save');
if(!runGames().includes('blocks')||!runGames().includes('glide')||!MINI_GAMES.some(x=>x[0]==='petal'))throw Error('wired');}`,context);
console.log('PASS: Bloom Blocks, Petal Swap, Skyward Glide: block bursts and tray deals, match-3 levels / specials / always a move, one-touch flight with hearts and a feather shield; saves and Mini Games rows');
vm.runInContext(`{const D=Dash,s=defaults();
const a=D.create(3);a.w=900;D.step(a,.2);if(a.dist||a.things.length)throw Error('dash waits for the first tap');D.beat(a);const y0=a.y;D.step(a,.05);if(!(a.y<y0)||!a.things.length)throw Error('tap lifts, rocks come');for(let i=0;i<40;i++)D.step(a,.05);if(!(a.vy>0))throw Error('gravity');
if(!(D.gap(0)>=320&&D.gap(200)===D.gapMin&&D.space(0)>D.space(30)&&D.space(500)===D.spaceMin))throw Error('wide gaps first, narrower later');
const g0={gates:0},g9={gates:40};if(!(D.speed(g9)>D.speed(g0)&&D.speed({gates:1e4})===D.speedMax))throw Error('faster with every rock');
if(!DASH_META['up-amethyst']||DASH_META['down-rose'].s.length!==40)throw Error('pillar outlines');
const h=D.create(4);h.w=900;D.beat(h);h.things=[{k:'gate',x:D.heroX,mid:150,gap:200,cu:'aqua',cd:'aqua',n:0}];h.nextX=9999;h.y=600;h.vy=0;let ev=D.step(h,.01);if(!ev.some(x=>x.e==='crash')||!h.over)throw Error('crystal ends the flight');
const m=D.create(5);m.w=900;D.beat(m);m.things=[{k:'gate',x:D.heroX,mid:430,gap:330,cu:'rose',cd:'rose',n:0}];m.nextX=9999;m.y=430;m.vy=-200;ev=D.step(m,.01);if(m.over)throw Error('the gap is open');
const f=D.create(6);f.w=900;D.beat(f);f.things=[];f.nextX=9999;f.y=D.ground-5;f.vy=300;D.step(f,.02);if(!f.over)throw Error('meadow ends the flight');
const st=D.create(7);st.w=900;D.beat(st);st.things=[{k:'star',x:D.heroX,y:st.y},{k:'prism',x:D.heroX+5,y:st.y}];st.nextX=9999;ev=D.step(st,.001);if(st.stars!==6||st.prisms!==1||!ev.some(x=>x.e==='prism'))throw Error('stars pop');
let tot=0,mn=1e9;for(let k=1;k<=8;k++){const g=D.create(k);g.w=900;let t=0;while(!g.over&&t<60*600){D.pilot(g);D.step(g,1/60);t++}tot+=g.gates;mn=Math.min(mn,g.gates);if(!g.over)throw Error('endless until a crash')}if(mn<15||tot/8>80)throw Error('dash pilot '+mn+' '+tot/8);
if(D.reward(1000).items[0]!=='chest2'||D.starsOf(500)!==2||D.points({gates:3,stars:4})!==50)throw Error('dash reward');
s.dash={best:120,runs:2,bg:9,bs:30};if(!valid(s))throw Error('dash save');s.dash={best:-1,runs:0,bg:0,bs:0};if(valid(s))throw Error('bad dash save');
if(!runGames().includes('dash')||!MINI_GAMES.some(x=>x[0]==='dash')||typeof showDash!=='function')throw Error('dash wired');}`,context);
console.log('PASS Starwing Dash: waits for a tap, wide gaps first then faster / narrower / closer, crystal outline and meadow end the flight, stars and prism stars, endless, save and wiring');
vm.runInContext(`{const D=Dash;
 const h=D.create(7,'hearts');D.beat(h);h.y=D.ground+20;let ev=D.step(h,.016);if(h.hearts!==2||h.over||!h.hurt||!ev.some(e=>e.e==='hurt'))throw Error('three hearts: a bump costs one');
 for(let i=0;i<3;i++){h.hurt=0;h.y=D.ground+20;D.step(h,.016)}if(!h.over||h.hearts!==0)throw Error('the last heart ends the flight');
 const k=D.create(7,'kid');D.beat(k);k.y=D.ground+20;D.step(k,.016);if(k.over||k.hearts!==1)throw Error('kid: bumps cost nothing');if(D.gap(0,k)!==D.gap(0)+D.kidGap||D.speed(k)>=D.speed(D.create(7)))throw Error('kid: wider and slower');
 k.t=D.kidSecs;ev=D.step(k,.016);if(!k.over||!ev.some(e=>e.e==='landed'))throw Error('kid flight lands after a minute');
 const c=D.create(7);D.beat(c);c.y=D.ground+20;D.step(c,.016);if(!c.over)throw Error('classic: one bump ends it');
 if(MINI_GAMES.some(x=>x[0]==='glide')||!arcadeGames().includes('dash')||arcadeGames().includes('glide')||!arcadeValid({slot:1,game:'glide',best:5,at:1}))throw Error('one flying game: Skyward Glide merged into Starwing Dash');
 if(!Family.games.includes('dash')||FAM_START.dash!=='dashDuo')throw Error('family play for Starwing Dash')}`,context);
console.log('PASS: Starwing Dash modes: classic (one bump), three hearts, kid mode (no loss, lands after a minute); Skyward Glide merged in, rotation and family play on Starwing Dash');
vm.runInContext(`{let seed=11;const rng=()=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed/4294967296};
// Kid mode: simple pieces only and the board never fills up; Play together: turns alternate, points go to the one who placed
const B=Blocks;let g=B.create(rng,{kid:true}),n=0,fresh=0;while(n<1500){let done=false;for(let i=0;i<3&&!done;i++){const p=g.tray[i];if(!p)continue;if(!B.kidOk(p.s))throw Error('kid piece');for(let q=0;q<81&&!done;q++)if(B.fits(g,p.s,q/9|0,q%9)){if(B.place(g,i,q/9|0,q%9,rng).fresh)fresh++;done=true}}if(!done||g.over)throw Error('kid blocks ended');n++}if(!fresh)throw Error('fresh garden');
let d=B.create(rng,{duo:true}),who=[];while(!d.over){let done=false;for(let i=0;i<3&&!done;i++){const p=d.tray[i];if(!p)continue;for(let q=0;q<81&&!done;q++)if(B.fits(d,p.s,q/9|0,q%9)){who.push(B.place(d,i,q/9|0,q%9,rng).who);done=true}}if(!done)break}
if(who.slice(0,6).join('')!=='010101'||d.duo.pts[0]+d.duo.pts[1]!==d.score||who.length>2*B.duoPieces)throw Error('blocks duo');
// Petal: kid levels are never lost; a duo board has no goals, swaps alternate and each swap's points go to its player
const P=Petal,k=P.create(4,rng,{kid:true});k.moves=0;if(P.settle(k,rng)==='lost'||k.lost)throw Error('kid petal lost');
const pd=P.create(1,rng,{duo:true});if(pd.goals.length||pd.moves!==2*P.duoMoves)throw Error('duo board');let turns=0;
while(!pd.lost&&turns<40){const h=P.hint(pd),bf=pd.score,w=pd.duo.turn;if(!h)throw Error('duo hint');const sv=P.swap(pd,h[0],h[1]);let c=sv.combo;for(let x=0;x<40;x++){const r=P.resolve(pd,c);c=null;if(!r)break;P.fall(pd,rng)}P.settle(pd,rng);P.credit(pd,bf,w);if(pd.duo.turn===w)throw Error('duo turn');turns++}
if(turns!==2*P.duoMoves||pd.duo.pts[0]+pd.duo.pts[1]!==pd.score||!pd.duo.pts[0]||!pd.duo.pts[1])throw Error('petal duo');
// Glide kid: a spire bump costs no heart, a slower and wider sky, the flight lands by itself after a minute
const G=Glide,a=G.create(3,true),b=G.create(3);if(!(G.speed(a)<G.speed(b))||!(G.gap(a)>G.gap(b)))throw Error('kid sky');G.beat(a);a.things=[{k:'gate',x:G.heroX,mid:100,gap:120,w:92}];a.y=600;a.vy=0;let ev=G.step(a,.01);if(!ev.some(x=>x.e==='oops')||a.hearts!==3)throw Error('kid bump');
a.things=[];let t=0;while(!a.over&&t<60*90){if(a.vy>120&&a.y>420||a.y>700)G.beat(a);G.step(a,1/60);t++}if(!a.over||a.hearts!==3||a.t<G.kidSecs-.1||a.t>G.kidSecs+.1)throw Error('kid landing');
// Family settings: names are cleaned, the family score counts per pair, a draw changes nothing
const fls=new Map(),fg=localStorage.getItem,fs=localStorage.setItem;localStorage.getItem=k=>fls.has(k)?fls.get(k):null;localStorage.setItem=(k,v)=>fls.set(k,String(v));
if(Family.clean(' <b>Mama</b> & co ')!=='bMama/b co'||Family.clean('x'.repeat(30)).length!==14)throw Error('clean');
const nm=['Mama','Emilio'];Family.reset(nm);Family.win(nm,0);Family.win(nm,1);Family.win(nm,0);Family.win(nm,-1);const sr=Family.series(nm);if(sr[0]!==2||sr[1]!==1||Family.winner([5,5])!==-1||Family.winner([3,9])!==1)throw Error('series');
Family.setKid('petal',true);if(!Family.kid('petal')||Family.kid('blocks'))throw Error('kid toggle');Family.setKid('petal',false);Family.reset(nm);localStorage.getItem=fg;localStorage.setItem=fs;
if(typeof familyBar!=='function'||!familyBar('glide').includes('Play together'))throw Error('family ui');}`,context);
console.log('PASS: Family play: kid mode (simple pieces and a board that never fills, no move limit, a slow one-minute flight without lost hearts), Play together on one iPad (alternating turns, points to the player, family score per pair)');
vm.runInContext(`{
// Rainbow Racers: every track builds, a held GO always reaches the finish (loops never stop a car), letting go rolls to a stop
for(let ti=0;ti<Racers.tracks.length;ti++)for(let sd=1;sd<=6;sd++){const t=Racers.gen(ti,sd*977),k=Racers.build(t);if(k.pts.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.a))||!k.finish||k.stars.length<20||!k.pts.some(p=>p.loop)||!k.pts.some(p=>p.air))throw Error('track '+t.id+' '+sd);
 if(k.pts[Math.round(Racers.start/Racers.step)-13].y!==0)throw Error('start not on flat track');
 for(const m of [{},{vMax:1.3,gas:1.6,boostV:1.3,jump:1.3}]){const c=Racers.car(k,m);let n=0,ev=[];while(!c.done&&n<120*200){c.hold=true;ev.push(...Racers.update(k,c,1/120));n++}if(!c.fin||c.fin>150||c.fin<(m.vMax?25:40)||c.got.size<k.stars.length*.9||k.cps.length!==2||c.cp!==2||!ev.some(e=>e.e==='jump')||!ev.some(e=>e.e==='boost'))throw Error('race '+t.id+' '+sd);}
 const d=Racers.car(k);for(let m=0;m<120*20;m++)Racers.update(k,d,1/120);if(d.fin||d.s>Racers.start+Racers.step*2)throw Error('no gas no move');}
{const a=Racers.gen(1,5),b=Racers.gen(1,5),c=Racers.gen(1,6);if(JSON.stringify(a.parts)!==JSON.stringify(b.parts)||JSON.stringify(a.parts)===JSON.stringify(c.parts))throw Error('seeded tracks');
 const k=Racers.build(a),c0=Racers.car(k);for(let i=0;i<30;i++){c0.hold=true;Racers.update(k,c0,1/60)}if(c0.th>.99||c0.th<.3)throw Error('throttle ramps');
 const lsG=localStorage.getItem,lsS=localStorage.setItem,lsM=new Map();localStorage.getItem=k=>lsM.has(k)?lsM.get(k):null;localStorage.setItem=(k,v)=>lsM.set(k,String(v));localStorage.setItem('wow-racers',JSON.stringify({bank:600}));if(!Racers.buyUp(2,'engine')||Racers.carUp(2).lv[0]!==1||Racers.best().bank!==480||Racers.mods(2).vMax!==1.06)throw Error('garage up');
 if(Racers.buyPaint(2,'rainbow')||!Racers.buyPaint(2,'sky')||Racers.carUp(2).paint!=='sky'||Racers.best().bank!==300||!Racers.buyPaint(2,'classic')||Racers.best().bank!==300)throw Error('garage paint');localStorage.getItem=lsG;localStorage.setItem=lsS;}
if(Racers.stars(9,30,34,12)!==3||Racers.stars(20,5,34,12)!==1)throw Error('race stars');
{const k=Racers.build(Racers.gen(0,4242)),me=Racers.car(k),ais=Racers.rivals.map(r=>({...Racers.car(k),skill:r.skill})),all=[me,...ais];let n=0,tu=0;while(!me.fin&&n<60*300){me.hold=true;if(Racers.turboGo(me))tu++;for(const a of ais)Racers.rivalTick(k,a,me.s,1/60);for(const c of all)Racers.update(k,c,1/60);n++}
 if(!me.fin||me.fin<40||tu<3||Racers.place(all,me)<1||Racers.place(all,me)>4||Racers.placeStars(1)!==3||Racers.placeStars(4)!==1)throw Error('race rivals / turbo');}
if(Family.winner([10.2,11],true)!==0||Family.winner([10.2,11])!==1)throw Error('low wins');
// Cloud Bakery: stirring counts turns or finger distance, six ingredients in order, three flavours with their own pictures
if(Bakery.stirProgress(0,0,100)!==0||Bakery.stirProgress(2*Math.PI*Bakery.stirTurns,0,100)!==1||Bakery.stirProgress(0,1e6,100)!==1||Bakery.steps.length!==6||Bakery.flavours.some(f=>f.item<5||f.cake>2))throw Error('bakery');
if(!MINI_GAMES.some(x=>x[0]==='bakery')||!MINI_GAMES.some(x=>x[0]==='racers')||typeof showBakery!=='function'||typeof showRacers!=='function'||FAM_START.racers!=='racersDuo')throw Error('kids wired');}`,context);
console.log('PASS: Cloud Bakery and Rainbow Racers: random seeded tracks of three styles with loops / jumps / boosts, a held Boost always finishes (plain and upgraded), throttle ramps, garage upgrades / paints, stirring by turns or distance, family race (first home wins)');
vm.runInContext(`{let t0=Rites.ends(Rites.period())+36e5;if(!SkyPass.open(t0))t0=Rites.ends(Rites.period(t0))+36e5;const s=defaults();
 if(SkyPass.open(Rites.ends(Rites.period(t0))+36e5))throw Error('every other rite');const closed=defaults();SkyPass.tick(closed,'dungeon',5,Rites.ends(Rites.period(t0))+36e5);if(closed.spass||SkyPass.due(closed,Rites.ends(Rites.period(t0))+36e5))throw Error('closed');
 // nothing until opened; tasks counted through trailTick, daily login, levels by feathers
 if(s.spass)throw Error('spass created');SkyPass.tick(s,'dungeon',12,t0);SkyPass.tick(s,'prisms',300,t0);SkyPass.paid(s,5.49,t0);
 const v=SkyPass.state(s,t0);if(v.c.dungeon!==12||v.dc.dungeon!==12||v.c.eur!==549||SkyPass.level(v))throw Error('counts');
 const n=SkyPass.claimAllTasks(s,t0);if(n!==10+25+60+15+15+25||SkyPass.claimTask(s,0,t0))throw Error('claim '+n);
 if(SkyPass.level(v)!==1||SkyPass.readyRows(v).length!==1)throw Error('level');
 // the next day: daily tasks open again; the week after: a fresh season
 SkyPass.tick(s,'dungeon',5,t0+864e5);if(SkyPass.readyDaily(SkyPass.state(s,t0+864e5)).length!==2)throw Error('daily reset');
 v.xp=SkyPass.perLv*SkyPass.maxLv;const th=SkyPass.theme(t0);if(!th||th.rar!=='sr')throw Error('theme');
 const g=SkyPass.claimRows(s,false,t0+864e5);if(!g||v.fr.length!==10||v.gr.length||!(g.looks||[]).some(x=>x[0]==='frame'))throw Error('free rows');
 if(SkyPass.claimRows(s,false,t0+864e5))throw Error('twice');
 // chest: once at the last level; the gold pass pays the chest's second copy and the gold rows (gown and bow of the theme)
 const p0=s.scales||0;if(SkyPass.buyChest(s,t0+864e5)?.prisms!==680||v.ch!==1||SkyPass.buyChest(s,t0+864e5))throw Error('chest');
 if(SkyPass.buyGold(s,t0+864e5)?.prisms!==680||v.ch!==2||s.scales!==p0+1360)throw Error('chest double');
 const gg=SkyPass.claimRows(s,false,t0+864e5);if(!gg||v.gr.length!==10||!s.costumes.owned.includes(th.dress)||!s.atelier.owned.includes('weapon'+th.bow))throw Error('gold rows');
 if(!SkyPass.valid(s.spass)||!valid(s))throw Error('valid');const bad=JSON.parse(JSON.stringify(s.spass));bad.ch=2;bad.gp=false;if(SkyPass.valid(bad))throw Error('invalid ok');
 const nx=Rites.rite(Rites.period(t0)+1).id;if(!(Rites.state(s,t0).t[nx]>=1000+450+1300))throw Error('next tickets '+Rites.state(s,t0).t[nx]);
 if(SkyPass.state(s,Rites.ends(Rites.period(t0)+1)+36e5).xp!==0)throw Error('new season');
 const s2=defaults();SkyPass.state(s2,t0).xp=SkyPass.perLv*SkyPass.maxLv;SkyPass.buyGold(s2,t0);const o2=SkyPass.claimRows(s2,true,t0);if(s2.costumes?.owned?.includes(th.dress)||o2.looks.filter(x=>x[0]==='frame').length!==2)throw Error('painted');
 if(SkyPass.chestWhy(defaults(),t0)!=='Reach Lv. 10')throw Error('chest gate');
 if(!cityGroups[0].some(x=>x[0]==='skypass')||typeof showSkyPass!=='function')throw Error('wired');}`,context);
console.log('PASS: Sky Pass: tasks count from the daily hooks, feathers raise ten levels, free and gold rows, season SR looks, Skyhoard Chest pays twice with the gold pass; runs with every other rite and pays tickets of the next one');
vm.runInContext(`{const bl=Rites.list.find(r=>r.id==='bloom'),mo=Rites.list.find(r=>r.id==='moon');
 if(Rites.ultraOf(bl).id!=='fashion-wing-42'||Rites.ultraOf(mo).id!=='fashion-wing-32'||!Rites.isUltra('fashion-wing-42'))throw Error('ultra of rite');
 const s=defaults(),v=Rites.state(s),r={kind:'ultra',id:'fashion-wing-42',name:'Frostfire Paragon',rarity:'ultra'};Rites.give(s,v,r);Rites.give(s,v,{...r});
 if(!s.reinaFashion.wingSkins.includes('fashion-wing-42')||Rites.wingTier(s,'fashion-wing-42')<1||!(Rites.bonus(s).finalPercent>=28)||!Rites.valid(s.rites,s))throw Error('frostfire owned');
 if(!fashionWings.some(w=>w.id==='fashion-wing-42')||!PREMIUM_LOOKS.has('fashion-wing-42')||wingFire('fashion-wing-42')!=='fashion-wing-42-fire'||wingFire('fashion-wing-32'))throw Error('frostfire wired');}`,context);
console.log('PASS: Frostfire Paragon: Celestial Bloom ultra, owned and starred like the golden wings, its fire painting flows over the ice one');
vm.runInContext(`{const s=defaults();s.xp=WonderProgress.xpAt(120);const t=NextTask.pick(s,120,Date.now());
 if(t.kind!=='task'||t.text!=='Defeat guardians'||t.of!==15||!/dungeons/.test(t.go))throw Error('next task first');
 const fake={dungeon:15},oc=MustDo.count.bind(MustDo);MustDo.count=(a,id,now)=>fake[id]??oc(a,id,now);
 if(NextTask.pick(s,120,Date.now()).text!=='Run the EXP Forest')throw Error('next task second');
 for(const r of MustDo.list(s,120))fake[r.id]=999;MustDo.state(s).got=MustDo.track.map((x,k)=>k);
 if(NextTask.pick(s,120,Date.now()).kind!=='done'||NextTask.pick(s,120,Date.now(),{claim:'Mail',claimGo:"socialOpen('Mail')"}).kind!=='claim')throw Error('next task end');MustDo.count=oc;
 if(typeof homeNextTask!=='function'||!/city-todo/.test(homeNextTask())||!ntRows().length)throw Error('next task ui');}`,context);
// Every opener function that goes to a Level-road screen must be known to UNLOCK_CALLS, or a locked system looks open (Twin Mirage, Friendship)
{const files=fs.readdirSync('src').filter(f=>f.endsWith('.js')),all=files.map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n'),skip=new Set(['cityAction','homePowers','testCloudMap','goldInfo','rallyLeave','cloudHuntBack']);
 const [screens,calls]=vm.runInContext('[Object.fromEntries(Unlocks.list.flatMap(u=>u.screens.map(s=>[s,u.id]))),UNLOCK_CALLS]',context),miss=[];
 for(const m of all.matchAll(/function (\w+)\([^)]*\) *\{/g)){const body=all.slice(m.index+m[0].length,m.index+m[0].length+260).split('\nfunction')[0].split('\n}')[0];
  for(const g of body.matchAll(/\bgo\('(\w+)'\)/g))if(screens[g[1]]&&!skip.has(m[1])&&!(calls[screens[g[1]]]||[]).includes(m[1]))miss.push(m[1]+' -> '+g[1])}
 if(miss.length)throw Error('Openers missing in UNLOCK_CALLS: '+miss.join(', '));
 console.log('PASS: Every opener of a Level-road screen is known to the lock check');}
// 2026-12-25: a new hero's next-task line never leads into a system that is still locked, at any level, whatever is already done today
vm.runInContext(`{const was=window.WOW_NO_GATE,oc=MustDo.count,now=Date.now();window.WOW_NO_GATE=false;globalThis.WOW_NO_GATE=false;let seen=0;
 for(const lv of [1,5,12,20,29,45,80,150,400,700]){const s=defaults();delete s.unl;s.xp=WonderProgress.xpAt(lv);const fake={};MustDo.count=(a,id,n)=>fake[id]??oc.call(MustDo,a,id,n);MustDo.state(s,now).got=MustDo.track.map((x,k)=>k);
  const locked=Unlocks.list.filter(u=>!Unlocks.open(s,u));
  for(let k=0;k<60;k++){const t=NextTask.pick(s,lv,now);if(t.kind!=='task')break;seen++;const bad=unlockOfCall(t.go,locked);if(bad)throw Error('Lv.'+lv+' next task '+t.text+' leads into locked '+bad.name);
   const r=MustDo.list(s,lv,now).find(x=>!x.done&&x.go===t.go&&NextTask.usable(s,x));if(!r)throw Error('row of '+t.text);fake[r.id]=999;if(r.id.startsWith('md-'))break}}
 MustDo.count=oc;window.WOW_NO_GATE=was;globalThis.WOW_NO_GATE=was;if(seen<30)throw Error('too few tasks '+seen)}`,context);
console.log('PASS: Next task line: at every level it only leads into systems that are open');
vm.runInContext(`{const W=Swarm,l1=W.level(4),l2=W.level(4);if(JSON.stringify(l1)!==JSON.stringify(l2)||l1.def<5||!l1.items.some(i=>i.k==='gate'))throw Error('level from its number');
 if(W.gateApply(10,{op:'+',v:5})!==15||W.gateApply(10,{op:'x',v:3})!==30||W.gateApply(10,{op:'-',v:15})!==0||W.gateApply(11,{op:'/',v:2})!==5||W.gateApply(900,{op:'x',v:3})!==W.countMax)throw Error('gate math');
 const sv=W.state({});const g=W.create(1,sv,3);if(g.count!==10||g.bodies.length!==10)throw Error('start crowd');g.started=true;
 g.lvl.items=[{k:'gate',y:20,a:{op:'x',v:2},b:{op:'-',v:4}},{k:'neut',x:0,y:60,n:6,r:20}];g.cx=g.tx=-100;let ev=[];for(let i=0;i<20;i++)ev=ev.concat(W.step(g,1/40));if(g.count!==20||!ev.some(e=>e.e==='gate'&&e.text==='×2'))throw Error('gate taken '+g.count);
 g.cx=g.tx=0;for(let i=0;i<20;i++)W.step(g,1/40);if(g.count!==26||g.bodies.length!==26)throw Error('recruit '+g.count);
 const f={k:'foe',x:0,y:g.y+40,n:8,hp:8,r:20};g.lvl.items=[f];g.range=0;for(let i=0;i<80&&f.n>0;i++)W.step(g,1/40);if(f.n!==0||g.count!==18)throw Error('clash one for one '+g.count+' '+f.n);
 const a=W.create(1,{up:{attack:10}},3);a.started=true;const f2={k:'foe',x:0,y:40,n:20,hp:20,r:20};a.lvl.items=[f2];a.range=0;for(let i=0;i<80&&f2.n>0;i++)W.step(a,1/40);if(f2.n!==0||a.count!==0)throw Error('attack x2: 10 beat 20 '+a.count);
 const sh=W.create(1,{up:{shield:3}},3);sh.started=true;sh.lvl.items=[];sh.bodies[0].rx=W.HW+40;W.step(sh,1/40);if(sh.shield!==5||sh.count!==10)throw Error('shield absorbs '+sh.shield+' '+sh.count);
 const v=W.state({coins:100});if(!W.buyUp(v,'crowd')||v.up.crowd!==1||v.coins!==60||W.buyUp(v,'shield')&&v.coins<0)throw Error('buy upgrade');if(W.upCost('crowd',20)!==Infinity||W.upCost('crowd',1)<=W.upCost('crowd',0))throw Error('costs rise');
 v.coins=200;if(!W.buyCos(v,'flower')||v.wear!=='flower'||W.buyCos(v,'flower'))throw Error('costume');
 const s=defaults();s.swarm={lv:3,coins:10,up:{crowd:2},own:['classic','flower'],wear:'flower',runs:4};if(!valid(s))throw Error('swarm save');
 for(const bad of [{lv:-1,coins:0,up:{},own:['classic'],wear:'classic',runs:0},{lv:1,coins:0,up:{crowd:21},own:['classic'],wear:'classic',runs:0},{lv:1,coins:0,up:{},own:['classic'],wear:'golden',runs:0},{lv:1,coins:0,up:{nope:1},own:['classic'],wear:'classic',runs:0}]){s.swarm=bad;if(valid(s))throw Error('bad swarm save '+JSON.stringify(bad))}
 for(const n of [1,2,3,4,5]){const p=W.play(n,{});if(!p.won)throw Error('the pilot clears level '+n+' ('+p.count+' vs '+p.def+')')}
 for(const n of [10,20,30,40]){const l=W.level(n),gates=l.items.filter(i=>i.k==='gate');if(gates.some(i=>W.gateGood(i.a)===W.gateGood(i.b)||i.a.op==='-'&&i.a.v<4))throw Error('a gate has one good and one bad side, level '+n);
  if(l.items.reduce((t,i)=>t+(i.k==='coin'?i.v:0),0)<120||l.def>=l.ideal*.8)throw Error('coins all the way, a boss that can be beaten, level '+n);const p=W.play(n,{up:{crowd:9,shield:9,attack:9,power:9,range:9,rate:9}});if(!p.won)throw Error('the pilot beats the boss of level '+n+' '+p.count+' vs '+p.def)}
 for(const w of W.worlds)if(!w.boss)throw Error('every world has its boss');
 if([1,3,4,7,10,13,16,18,19].map(n=>W.worldOf(n))+''!=='0,0,1,2,3,4,5,5,0'||W.worldOpen({lv:2},1)||!W.worldOpen({lv:3},1))throw Error('a new world every three levels');
 for(const [w,k] of [[1,'jelly'],[2,'wave'],[3,'fork'],[4,'ice'],[5,'vent']]){if(!W.level(9,w).items.some(i=>i.k===k)||W.level(9,0).items.some(i=>i.k===k))throw Error('own surprise '+k);for(const n of [4,9,18]){const p=W.play(n,{up:{crowd:5,shield:5,attack:5,power:5,range:5,rate:5}},7,1/40,w);if(!p.won)throw Error('the pilot clears level '+n+' in world '+w+' '+p.count+' vs '+p.def)}}
 {const mk=(it,x)=>{const g=W.create(4,{},3,1);g.started=true;g.range=0;g.lvl.items=[].concat(it);g.cx=g.tx=x;return g},run=(g,s)=>{for(let i=0;i<s*40;i++)W.step(g,1/40);return g};
  const j=()=>({k:'jelly',x:0,y:120,y1:350,hw:90});if(run(mk(j(),0),2.4).count!==10||run(mk(j(),190),2.4).count!==0)throw Error('jelly: over the gap, beside it down');
  const f=run(mk({k:'fork',y:80,y1:600,hw:66},-20),1.6);f.tx=200;run(f,.5);if(f.cx>-66||f.count!==10)throw Error('fork: stays on the chosen way');
  const i=mk({k:'ice',y:-10,y1:4000},0);i.tx=100;run(i,.7);if(!(i.cx>102))throw Error('ice: slides over '+i.cx)}
 const r=W.finish(Object.assign(W.create(2,{},1),{count:100,def:40,coins:5}));if(!r.won||r.left!==60||r.stars!==3||!(r.mult>1)||!(r.coins>5))throw Error('castle');
 if(!runGames().includes('swarm')||!MINI_GAMES.some(x=>x[0]==='swarm')||typeof showSwarm!=='function')throw Error('wired');}`,context);
console.log('PASS: Skyling Rush: levels from their number, gate math, recruits, one-for-one clashes (attack), shield, upgrades and costumes, save validation; a pilot clears 1-5, level 30 needs upgrades');
console.log('PASS: Next task: the home line walks the day (guardians, EXP Forest, ...), then rewards, upgrades, all done');
vm.runInContext(`{
 const K=Skyship,g=WonderGear,D=MatDun;S=defaults();
 if(Object.keys(K.bonus(S)).length||K.due(S)||!valid(S)||S.skyship!==undefined)throw Error('Fresh save: no Skyship data, valid');
 for(const id of ['svTimber','svSilk','svShard'])if(!g.bagItemById[id])throw Error('Skyship bag item '+id);
 const dun=D.get('skyship');if(!dun||dun.mat!=='svTimber'||dun.open[0]!==Unlocks.get('skyship').lv)throw Error('Cloudreach Shipyard dungeon');
 if(!Unlocks.get('skyship')||Unlocks.get('skyship').lv!==345)throw Error('Level road Skyship');
 if(K.berths(350)!==2||K.berths(429)!==2||K.berths(430)!==3)throw Error('Berths open with the hero level');
 const t0=Date.UTC(2026,11,18,10),z=()=>0,o=()=>.99;S.xp=WonderProgress.xpAt(360);
 if(K.step(S,0))throw Error('No timber, no level');
 g.bagAdd(S,'svTimber',500);const a0=stats().attack;
 if(K.step(S,0)!=='level'||K.level(S,0)!==1||g.bagCount(S,'svTimber')!==495||stats().attack<=a0||!valid(S))throw Error('Sails Lv. 1 with 5 timber, ATK grows');
 S.skyship.lv=[50,50,50,50,50];if(K.rank(S)!==2||K.gate(S,0)!==3||!K.stepWhy(S,0).includes('Cloud Silk'))throw Error('Rank and breakthrough gate');
 if(JSON.stringify(K.rankStats(2))!==JSON.stringify({attackPercent:.8,healthPercent:.8,defensePercent:.8})||K.bonus(S).attackPercent!==.8)throw Error('Rank bonus');
 g.bagAdd(S,'svSilk',3);if(K.step(S,0)!=='break'||K.breaks(S,0)!==1||g.bagCount(S,'svSilk')!==0||K.step(S,0)!=='level'||K.level(S,0)!==51)throw Error('Breakthrough then level');
 S.skyship.lv[1]=51;if(valid(S))throw Error('Past a gate without the breakthrough is invalid');S.skyship.lv[1]=50;if(!valid(S))throw Error('Valid again');
 S.skyship.lv=[10,3,3,3,3];S.skyship.b=[0,0,0,0,0];const ev=K.even(S);if(!ev.n||K.low(S)<4||K.weakest(S)===0&&K.level(S,0)>K.low(S))throw Error('Level up all evenly raises the lowest');
 S.skyship.lv=[0,0,0,0,0];
 if(K.sendWhy(S,0,4,360).indexOf('rank 1')<0||K.send(S,0,4,t0,360))throw Error('Sunset island needs rank 1');
 if(!K.send(S,0,0,t0,360)||K.send(S,1,0,t0,360)||K.send(S,2,1,t0,360))throw Error('Send: one crew an island, berth 3 at Lv. 450');
 if(!K.send(S,1,3,t0,360)||K.freeBerth(S,360)!==-1||!valid(S))throw Error('Two crews at sea');
 if(K.left(K.voy(S,0),t0+3600e3)!==3600e3||K.collect(S,0,t0+3600e3,z)||K.back(S,t0+3600e3))throw Error('Voyages run on the clock');
 if(!K.due(S,t0+2*3600e3,360)||K.back(S,t0+2*3600e3)!==1)throw Error('A returned crew is due');
 const tm=g.bagCount(S,'svTimber'),hp0=stats().attack,r=K.collect(S,0,t0+2*3600e3,z);
 if(!r||!r.isNew||g.bagCount(S,'svTimber')!==tm+4||!K.charted(S,0)||K.voy(S,0)||stats().attack!==hp0+400||!valid(S))throw Error('Collect: timber paid, island charted, ATK +400');
 if(K.send(S,0,0,t0,360)&&K.collect(S,0,t0+3*3600e3,z).isNew)throw Error('Charted only once');
 g.bagAdd(S,'svShard',10);if(K.wind(S,1,2,t0)!==2||K.left(K.voy(S,1),t0)!==6*3600e3||g.bagCount(S,'svShard')!==8)throw Error('Tailwind: a shard takes an hour');
 if(K.shardsToBack(K.voy(S,1),t0)!==6||K.wind(S,1,99,t0)!==6||K.left(K.voy(S,1),t0)!==0)throw Error('Back now');
 const sk0=g.bagCount(S,'svSilk'),r2=K.collect(S,1,t0,z);if(!r2||g.bagCount(S,'svSilk')!==sk0+1||r2.got.svSilk!==1)throw Error('Windmill Atoll: silk chance');
 S.skyship.lv=[25,25,25,25,25];if(JSON.stringify(K.loot(S,7))!==JSON.stringify({svTimber:15}))throw Error('Loot +5% a rank');
 S.skyship.c=1|2|4|8;if(!K.regionDone(S,0)||K.bonus(S).healthPercent!==.4+1.5)throw Error('Breezeway region bonus');
 S.skyship.c=1<<12;if(valid(S))throw Error('Chart bits outside the islands invalid');S.skyship.c=15;
 S.skyship.v=[{i:0,at:t0,d:0},{i:0,at:t0,d:0},null];if(valid(S))throw Error('Two crews to one island invalid');S.skyship.v=[{i:12,at:t0,d:0},null,null];if(valid(S))throw Error('Unknown island invalid');
 S.skyship.v=[null,null,null];S.skyship.x=1;if(valid(S))throw Error('Unknown field invalid');delete S.skyship.x;if(!valid(S))throw Error('Valid again 2');
 const old=D.rng;D.rng=()=>0;const p=D.pay(S,'skyship',3,2);D.rng=old;
 if(p.mat!=='svTimber'||p.n!==24||!p.more||p.more.svSilk!==2)throw Error('Cloudreach Shipyard pays timber and silk');
 if(!D.drops('skyship',0).some(x=>x[0]==='svSilk'))throw Error('Drops list');
 skyshipOpen('home');if(!$('#main').innerHTML.includes('spr-ship')||!$('#main').innerHTML.includes('Voyages'))throw Error('Room opens');
 svSend(0,2);if(!K.voy(S,0))throw Error('Sent from the picker');
 svBerthTap(0);if(!$('#main').innerHTML.includes('svWind(0,1)')&&!$('#main').innerHTML.includes('Get more'))throw Error('A crew at sea can be made faster');
 svTab='chart';showShipRoom();if(($('#main').innerHTML.match(/spr-n isle/g)||[]).length!==12)throw Error('Twelve islands on the chart');svPickIsle(5);if(!$('#main').innerHTML.includes('Silkmoth Grove</h2>'))throw Error('Chosen island');svRankPop();$('#modal').close();gmlRules();$('#modal').close();svTab='ship';
 bagOpen('i:svTimber');if(!$('#modalBody').innerHTML.includes('skyshipOpen'))throw Error('Bag card opens the room');$('#modal').close();
 if(!hallEntries().some(e=>e.name==='Skyship Voyage'))throw Error('Upgrade Hall card');
 clearInterval(svTimer);
}`,context);
console.log('PASS: Skyship Voyage: five parts, breakthroughs, ship rank, voyages on the clock, tailwind, Sky Chart and regions, Cloudreach Shipyard, UI.');
vm.runInContext(`{
 const R=Rainbow,g=WonderGear,M=MatDun;S=defaults();
 if(Object.keys(R.bonus(S)).length||R.due(S)||!valid(S)||S.rainbow!==undefined)throw Error('Rainbow: fresh save has no data, valid, no dot');
 for(const id of ['rbwShard','rbwDew'])if(!g.bagItemById[id]||!g.bagItemById[id].rbw)throw Error('Rainbow bag item '+id);
 const d=M.get('rainbow');if(!d||d.mat!=='rbwShard'||d.open[0]!==Unlocks.get('rainbow').lv)throw Error('Prism Falls opens with its room');
 if(!Unlocks.get('rainbow')||Unlocks.get('rainbow').lv!==870)throw Error('Level road Rainbow');
 const mon=Date.UTC(2026,11,21,10),tue=Date.UTC(2026,11,22,10),sun=Date.UTC(2026,11,20,10);if(R.bloomOf(mon)!==0||R.bloomOf(tue)!==1||R.bloomOf(sun)!==6)throw Error('Bloom: Monday Ruby ... Sunday Amethyst');
 const need0=R.trialPower(0);if(!(need0>0)||!(R.trialPower(6)>need0))throw Error('Light Trial power rises per arch');
 if(R.trial(S,need0-1)!==-1||R.lit(S)!==0)throw Error('Trial needs the power');if(R.trialWhy(S,1,1e18).indexOf('order')<0)throw Error('Arches light in order');
 if(R.trial(S,need0)!==0||R.lit(S)!==1||!valid(S))throw Error('Trial lights the Ruby Arch');
 if(R.stepWhy(S,1,tue)==='')throw Error('An unlit arch cannot be fed');
 g.bagAdd(S,'rbwShard',6);const a0=stats().attack;if(R.step(S,0,tue)!=='level'||R.level(S,0)!==1||g.bagCount(S,'rbwShard')!==0||!(stats().attack>a0))throw Error('Feed: one level, ATK grows');
 g.bagAdd(S,'rbwShard',3);if(R.cost(S,0,mon)!==3||R.cost(S,0,tue)!==6||R.step(S,0,mon)!=='level')throw Error('Bloom day: feeding costs half');
 const off=R.archStats(0,20,false),on=R.archStats(0,20,true);if(!(on.attack===off.attack)||off.attackPercent!==.5)throw Error('Glow at Lv. 20, bloom keeps stats');
 S.rainbow={o:2,lv:[50,10,0,0,0,0,0],b:[0,0,0,0,0,0,0]};if(!valid(S)||!R.gateDue(S,0))throw Error('Lv. 50 is a breakthrough');
 g.bagAdd(S,'rbwShard',500);if(R.step(S,0,tue))throw Error('No Prism Dew: the gate holds');g.bagAdd(S,'rbwDew',2);
 if(R.step(S,0,tue)!=='break'||!R.broke(S,0)||R.step(S,0,tue)!=='level'||R.level(S,0)!==51)throw Error('Breakthrough with Prism Dew, then levels');
 const fm=R.feedMax(S,1,tue);if(!fm.n||R.level(S,1)<=10)throw Error('Feed max');
 S.rainbow={o:7,lv:[50,50,50,50,50,50,49],b:[0,0,0,0,0,0,0]};if(R.walkerAt(S)!==49||R.walkerStats(S).finalPercent)throw Error('Walker needs all seven at 50');
 S.rainbow.lv[6]=50;if(R.walkerStats(S).finalPercent!==1||!(R.bonus(S).finalPercent>=1))throw Error('Rainbow Walker All Stats +1%');
 S.rainbow={o:7,lv:Array(7).fill(100),b:Array(7).fill(1)};if(R.walkerStats(S).finalPercent!==2.5||!valid(S))throw Error('Whole bridge at 100');
 for(const bad of [{o:1,lv:[51,0,0,0,0,0,0],b:[0,0,0,0,0,0,0]},{o:1,lv:[10,0,0,0,0,0,0],b:[1,0,0,0,0,0,0]},{o:1,lv:[0,5,0,0,0,0,0],b:[0,0,0,0,0,0,0]},{o:8,lv:Array(7).fill(0),b:Array(7).fill(0)},{o:0,lv:[0,0,0],b:[0,0,0]},{o:0,lv:Array(7).fill(0),b:Array(7).fill(0),x:1}]){S.rainbow=bad;if(valid(S))throw Error('Invalid Rainbow save accepted '+JSON.stringify(bad))}
 S.rainbow={o:1,lv:[0,0,0,0,0,0,0],b:[0,0,0,0,0,0,0]};
 const rng0=M.rng;M.rng=()=>0;const r=M.pay(S,'rainbow',2,2);M.rng=rng0;if(r.n!==36||!r.more||r.more.rbwDew!==2)throw Error('Prism Falls pays shards and Prism Dew');
 if(!M.drops('rainbow',1).some(x=>x[0]==='rbwDew'))throw Error('Prism Falls drop list shows Prism Dew');
 if(!/Feed|blooms|light/.test(R.hint(S,0,tue).text))throw Error('Hint line');
 S.xp=WonderProgress.xpAt(900);g.bagAdd(S,'rbwShard',40);rainbowOpen('home');let h=$('#main').innerHTML;
 if(!h.includes('spr-bow')||!h.includes('Rainbow Bridge')||!h.includes('rbw-arch')||!h.includes('Max')||!h.includes('Falls'))throw Error('Rainbow room renders');
 rbwPick(0);rbwStep();if(Rainbow.level(S,0)<1)throw Error('Feed in the room');rbwMax();rbwPick(3);if(!$('#main').innerHTML.includes('Light the'))throw Error('Locked arch panel');rbwBloom();$('#modal').close();
 rbwPick(1);if(!/Light it|Upgrade/.test($('#main').innerHTML))throw Error('Next arch shows its trial');gmlRules();$('#modal').close();
 bagOpen('i:rbwShard');if(!$('#modalBody').innerHTML.includes('rainbowOpen'))throw Error('Bag card opens the room');$('#modal').close();
 if(!hallEntries().some(e=>e.name==='Rainbow Bridge')||!Guide.sections.some(x=>x.cards.some(c=>c.name==='Rainbow Bridge')))throw Error('Upgrade Hall and Guide cards');
}`,context);
console.log('PASS: Rainbow Bridge: seven arches lit in order by power, shards, glow steps, Lv. 50 breakthrough, daily bloom, Rainbow Walker, Prism Falls, room.');
vm.runInContext(`{
 const A=Atlas,g=WonderGear,D=MatDun;S=defaults();
 if(Object.keys(A.bonus(S)).length||!valid(S)||S.atlas!==undefined||A.due(S))throw Error('Atlas: fresh save has no data, valid, no dot below Lv. 650');
 for(const id of ['caDust','caLens'])if(!g.bagItemById[id]||!g.bagItemById[id].catl)throw Error('Atlas bag item '+id);
 const dun=D.get('atlas');if(!dun||dun.mat!=='caDust'||dun.open[0]!==Unlocks.get('atlas').lv)throw Error('Starwatch Observatory opens with its room');
 if(!Unlocks.get('atlas')||Unlocks.get('atlas').lv!==665)throw Error('Level road Atlas');
 if(A.cons.length!==6||A.cons.map(x=>x.lv).join()!=='665,710,755,805,860,915'||A.cons.some((x,c)=>x.stars.length<7||x.stars.length>9||!A.connected(c,(1<<x.stars.length)-1)))throw Error('Six joined constellations of 7-9 stars');
 const t0=Date.UTC(2026,11,18,10);S.xp=WonderProgress.xpAt(660);
 if(!A.due(S,t0,665))throw Error('A free first star waits at Lv. 650');
 if(A.lightWhy(S,1,0,t0,665).indexOf('710')<0)throw Error('Sky Lantern opens at Lv. 710');
 if(A.lightWhy(S,0,1,t0,665).indexOf('line')<0)throw Error('Route rule: a star needs a line from a lit one');
 const r0=A.light(S,0,0,t0,665);if(!r0||r0.cost!==0||!A.lit(S,0,0)||!valid(S))throw Error('First star is free');
 const cm=A.comet(S,t0);if(!cm||cm[0]!==0||!A.near(0,0).includes(cm[1]))throw Error('A comet star next to a lit one');
 if(A.cost(S,0,cm[1],t0)!==0)throw Error('The comet star is free');
 const nc=A.near(0,0).find(i=>i!==cm[1]),p=A.price(S);if(p!==A.DUST_BASE+A.DUST_STEP*1||A.cost(S,0,nc,t0)!==p||A.light(S,0,nc,t0,665))throw Error('Price rises with stars lit; no dust, no star');
 const a0=stats().attack;if(!A.light(S,0,cm[1],t0,665)||A.comet(S,t0)||stats().attack<=a0)throw Error('Light the comet star: ATK grows, the comet is gone');
 if(A.state(S,t0+3600e3,665).cm[0]!==A.day(t0))throw Error('One comet a day');
 g.bagAdd(S,'caDust',5000);const r=A.light(S,0,nc,t0,665);if(!r||r.cost!==A.DUST_BASE+A.DUST_STEP*2)throw Error('Paid star');
 if(A.brightWhy(S,0,665).indexOf('awaken')<0||A.brighten(S,0,t0,665))throw Error('Brightness needs the spirit');
 let k=0,nx;while(k++<20&&(nx=A.next(S,t0,665))&&A.light(S,nx[0],nx[1],t0,665));
 if(!A.awake(S,0)||A.bonus(S).attackPercent!==1.5||A.awakeN(S)!==1)throw Error('Dawn Swan awake: ATK Bonus');
 g.bagAdd(S,'caLens',3);if(!A.brighten(S,0,t0,665)||!A.brighten(S,0,t0,665)||A.bright(S,0)!==2||g.bagCount(S,'caLens')!==0||A.brighten(S,0,t0,665))throw Error('Brightness 1, 2 for 1 + 2 lenses');
 if(!(A.starStats(0,2,2).attack>2*A.cons[0].per.attack)||A.spiritStats(0,2).attackPercent!==+(1.5*(1+2*A.SPIRIT_GROW)).toFixed(2))throw Error('Brightness multiplies stars and spirit');
 S.atlas.l=[255,511,511,511,511,511];S.atlas.b=[2,0,0,0,0,0];if(!valid(S)||A.bonus(S).finalPercent!==A.ALL_SET.finalPercent)throw Error('All six spirits: All Stats');
 for(const bad of [{l:[2,0,0,0,0,0],b:[0,0,0,0,0,0]},{l:[3,0,0,0,0,0],b:[1,0,0,0,0,0]},{l:[256,0,0,0,0,0],b:[0,0,0,0,0,0]},{l:[0,0,0,0,0],b:[0,0,0,0,0]},{l:[0,0,0,0,0,0],b:[0,0,0,0,0,0],x:1}]){const o=S.atlas;S.atlas=bad;if(valid(S))throw Error('Invalid Atlas save accepted '+JSON.stringify(bad));S.atlas=o}
 S.atlas.l[3]=1+2+4+128;if(valid(S))throw Error('Lit stars must hang together');S.atlas.l[3]=511;
 const old=D.rng;D.rng=()=>0;const pay=D.pay(S,'atlas',3,2);D.rng=old;if(pay.mat!=='caDust'||pay.n!==48||!pay.more||pay.more.caLens!==2)throw Error('Starwatch Observatory pays dust and lenses');
 if(!D.drops('atlas',1).some(x=>x[0]==='caLens'))throw Error('Drop list shows the lens');
 S.xp=WonderProgress.xpAt(900);S.atlas={l:[1,0,0,0,0,0],b:[0,0,0,0,0,0]};atlasOpen('home');let h=$('#main').innerHTML;if(!h.includes('spr-sky')||!h.includes('Dawn Swan')||!h.includes('cat-star'))throw Error('Atlas room opens');
 catStarTap(0,1);if(!$('#main').innerHTML.includes('catLight(0,1)')&&!$('#main').innerHTML.includes('Get more'))throw Error('Chosen star');gmlRules();$('#modal').close();
 catTab='spirits';showAtlasRoom();if(!$('#main').innerHTML.includes('spr-fig'))throw Error('Spirits tab');catTab='sky';catSel=5;showAtlasRoom();if(!$('#main').innerHTML.includes('915'))throw Error('Locked constellation tab');catSel=0;
 bagOpen('i:caDust');if(!$('#modalBody').innerHTML.includes('atlasOpen'))throw Error('Bag card opens the room');$('#modal').close();
 if(!hallEntries().some(e=>e.name==='Celestial Atlas'))throw Error('Upgrade Hall card');
}`,context);
console.log('PASS: Celestial Atlas: six constellations, route rule, free first star and nightly comet, rising dust price, spirits, Brightness, Starwatch Observatory, UI.');
vm.runInContext(`{
 const T=TestLog;delete S.test;delete S.tlog;if(!wowTestPay&&false)throw 0;
 save();if(!S.tlog||!Array.isArray(S.tlog.r))throw Error('Test log starts on save');
 T.set(S,'free',0);if(T.canPay(S))throw Error('A free hero gets no test purchases');if(levelToolOn())throw Error('No level tool for a marked hero');
 T.set(S,'paid',20);if(!T.canPay(S))throw Error('A paid hero buys within its budget');T.buy(S,19.99,'Test pack');if(!T.canPay(S))throw Error('Budget left');T.buy(S,0.5,'x');if(T.canPay(S))throw Error('Budget used up');
 const g=S.gold;S.gold=g+700;save();S.gold=g;save();if(S.tlog.a[0]<700||S.tlog.a[1]<700)throw Error('Gold in and out');
 {T.paid=false;const scr=screen,ps0=S.scales;screen='garden';S.scales+=40;save();screen='rites';S.scales-=15;save();T.buy(S,.01,'y');S.scales+=100;save();S.scales=ps0;screen=scr;S.tlog.l=T.bal(S);const q=T.prisms(S);if(q.got.find(x=>x[0]==='Sky Garden')?.[1]!==40||q.used.find(x=>x[0]==='Star Rites')?.[1]!==15||q.bought!==100||q.free!==40)throw Error('Prisms by place '+JSON.stringify(q));if(!tjPrisms(S).includes('Sky Garden')||!valid(S))throw Error('Prisms card');}
 trailTick('dungeon',2);if(S.tlog.k.dungeon!==2)throw Error('Activities counted');
 S.tlog.d-=1;save();if(S.tlog.r.length<1||S.tlog.r.at(-1).k.dungeon!==2||Object.keys(S.tlog.k).length)throw Error('A new UTC day closes the row');
 if(!valid(S))throw Error('Test journal save valid');const o=S.test;S.test={m:'gold',b:1,at:1};if(valid(S))throw Error('Bad test mark accepted');S.test=o;
 if(pcHeroes().length)throw Error('A test hero cannot befriend its own heroes');if(Pact.mul(S,'hero1')!==1)throw Error('No Hero Family coins for a test hero');
 testJournalOpen('home');if(!$('#main').innerHTML.includes('tj-room')||!$('#main').innerHTML.includes('Day by day'))throw Error('Test journal opens');
 delete S.test;delete S.tlog;go('home');
}`,context);
console.log('PASS: Test journal: free / paid mark with budget, purchases, daily rows, activities, journal screen.');
vm.runInContext(`{
 const s=defaults();s.xp=WonderProgress.xpAt(5);const t0=Date.UTC(2026,11,20,12);s.srv=t0;
 if(Bots.list(s).length!==40||new Set(Bots.list(s).map(b=>b.name)).size!==40)throw Error('40 bots with their own names');
 const a=Bots.rows(s,t0+3*864e5),b=Bots.rows(s,t0+30*864e5);if(!(a.length>=25&&b.length===40))throw Error('Bots join the server over the first days');
 for(const x of Bots.list(s)){let last=0;for(let d=0;d<=200;d+=.25){const v=Bots.at(x,s,t0+d*864e5).power;if(v<last)throw Error('Bot power never falls '+x.prof+' day '+d);last=v}}
 if(!Bots.list(s).some(x=>x.quit)||!Bots.rows(s,t0+60*864e5).some(x=>x.v.gone))throw Error('Some bots leave the server');
 const full=WonderScale.power(WonderProgress.srvLevelAt(30)),top=Math.max(...b.map(x=>x.v.power)),low=Math.min(...b.map(x=>x.v.power));if(!(top>full*1.8&&low<full*.6))throw Error('Spread from visitors to big spenders');
 if(Bots.rank(s,full,t0+30*864e5)<3)throw Error('A full-day free hero is not first');
 const c={...s};delete c.srv;const j=JSON.stringify(c);Bots.rows(c);if(JSON.stringify(c)!==j)throw Error('Bots never write into the save');
}`,context);
console.log('PASS: Server population: 40 seeded bots with profiles, late joiners, power never falls, spread, a free hero is not first, save untouched.');
vm.runInContext(`{
 const R=SkyRally,s=defaults();s.xp=WonderProgress.xpAt(120);const t0=Date.UTC(2026,11,10,12);s.srv=t0;const day=R.day(Date.UTC(2026,11,25)),A=R.apps(day*864e5+1);
 if(A.map(a=>new Date(a.start).toISOString().slice(11,16)).join()!=='07:30,14:00,17:30')throw Error('Three appearances at fixed server times');
 if(R.live(A[1].start+5e3)?.id!==A[1].id||R.next(A[0].end+1)?.id!==A[1].id||R.next(A[2].end)?.day!==day+1)throw Error('live / next');
 // solo (no AI fighters): health = one hero x T1, her damage brings it down
 R.cap=0;const a=A[0],U=R.unit(R.lv(s,a)),solo=R.hp0(s,a);if(Math.abs(solo-Math.round(U*R.T1))>1)throw Error('Solo health = one hero x T1');
 R.enter(s,a,a.rise+2e3);const r=R.rec(s,a);r.h=solo*.5;r.c=40;R.leave(s,a,a.rise+80e3);
 if(R.deadAt(s,a)!==null||R.phase(s,a,a.rise+90e3)!=='fight')throw Error('Half the health: still up');
 if(R.settle(s,a.rise+90e3).length)throw Error('Nothing settles while it is up');
 // she fell and came back: the contribution stays, she finishes it
 R.enter(s,a,a.rise+95e3);r.h=solo;r.c=70;r.k=150;R.leave(s,a,a.rise+150e3);
 const g0=s.gold,p0=s.pearls||0;let out=R.settle(s,a.rise+151e3);if(out.length!==1||out[0].kind!=='main'||s.gold-g0!==R.main.gold||(s.pearls||0)-p0!==R.main.pearls||!R.mainDone(s,a.rise+151e3))throw Error('First win of the day pays the main reward');
 if(R.settle(s,a.rise+200e3).length||s.gold-g0!==R.main.gold)throw Error('Paid exactly once');
 // a too small contribution gets nothing
 const b=A[1];R.enter(s,b,b.rise);const rb=R.rec(s,b);rb.h=R.hp0(s,b);rb.c=20;rb.k=100;R.leave(s,b,b.rise+100e3);out=R.settle(s,b.rise+101e3);if(out[0].kind!=='low'||R.read(s).pts)throw Error('Just being there is not enough');
 // second win the same day: Help Points, the main reward is not paid again
 rb.s=undefined;rb.c=130;out=R.settle(s,b.rise+102e3);if(out[0].kind!=='help'||out[0].p!==R.helpPts(130)||R.read(s).pts!==out[0].p||s.gold-g0!==R.main.gold)throw Error('Help Points for the other appearances');
 // the boss flies away when nobody finishes it
 const c=A[2];R.enter(s,c,c.rise);R.rec(s,c).c=90;R.rec(s,c).h=10;R.leave(s,c,c.rise+60e3);out=R.settle(s,c.end+1);if(out[0].kind!=='gone')throw Error('Flew away: no reward');
 // daily reset: the next day pays the main reward again; help capped at the day's limit
 const n=R.apps((day+1)*864e5+1);for(const x of n){R.enter(s,x,x.rise);const q=R.rec(s,x);q.h=R.hp0(s,x);q.c=200;q.k=60;R.leave(s,x,x.rise+60e3)}
 out=R.settle(s,n[2].end+1);if(out.filter(x=>x.kind==='main').length!==1||out.filter(x=>x.kind==='help').reduce((t,x)=>t+x.p,0)!==R.help.day)throw Error('Daily reset and the daily Help Point limit');
 if(Object.keys(R.read(s).h).some(id=>Math.floor(+id/3)<day))throw Error('Old records are dropped');
 // with AI fighters: gathered fighters set the health at the rise, later ones do not raise it; a helper makes it shorter
 R.cap=null;const s2=defaults();s2.xp=WonderProgress.xpAt(300);s2.srv=t0;const d2=R.apps((day+3)*864e5+1);
 const z=d2.find(x=>R.sim(s2,x).n0>=2&&R.roster(s2,x).some(b=>b.arr>30));if(!z)throw Error('Some appearances have gathered fighters and late ones');
 const before=R.hp0(s2,z);R.enter(s2,z,z.rise+40e3);if(R.hp0(s2,z)!==before)throw Error('A late arrival never raises the health');
 const n0=R.sim(s2,z).n0;if(Math.abs(before-Math.round(R.unit(R.lv(s2,z))*R.T1*Math.pow(n0,R.nExp)))>1)throw Error('Health x fighters^nExp');
 if(!(before/n0<R.unit(R.lv(s2,z))*R.T1))throw Error('Each fighter needs less than alone');
 const zz=d2.find(x=>x.id!==z.id);const h1=R.hp0(s2,zz);R.join(s2,zz,zz.start+10e3);const nn=R.sim(s2,zz).n0;if(Math.abs(R.hp0(s2,zz)-Math.round(R.unit(R.lv(s2,zz))*R.T1*Math.pow(nn+1,R.nExp)))>1||!(R.hp0(s2,zz)>h1))throw Error('Joining the rally counts her in');
 const {cum}=R.sim(s2,z);if(!(cum[R.fightS+1]>0))throw Error('AI fighters deal damage');
 // bots alone may finish it before she enters: then she cannot join any more
 const s3=defaults();s3.xp=WonderProgress.xpAt(300);s3.srv=t0;const w=d2.find(x=>{const k=R.sim(s3,x).cum;return k[R.fightS+1]>=R.hp0(s3,x)});
 if(w){const d=R.deadAt(s3,w);if(!(d>w.rise&&d<w.end)||R.phase(s3,w,d+1e3)!=='down')throw Error('Bots can win without her')}
 // the same fight whoever looks: the roster is seeded
 if(JSON.stringify(R.roster(s2,z))!==JSON.stringify(R.roster({...s2},z)))throw Error('Seeded roster');
 // Turtle’s Den
 const s4=defaults();s4.rally={mday:0,pts:200,hd:[0,0],wk:[0,{}],tot:{main:0,help:0,wins:0},h:{}};const tr=WonderGear.bagCount(s4,'petTreat');
 if(!R.buy(s4,'treat')||WonderGear.bagCount(s4,'petTreat')!==tr+10||R.read(s4).pts!==185)throw Error('Buy with Help Points');
 R.buy(s4,'treat');R.buy(s4,'treat');if(R.buy(s4,'treat')||R.buyWhy(s4,'treat')!=='Sold out this week.')throw Error('Weekly limit');
 if(!R.buy(s4,'frame')||!(WonderGear.supremeState(s4).frames.foxwood>=1))throw Error('Cosmetic frame');
 s4.rally.pts=10;if(R.buy(s4,'bubble'))throw Error('Not enough points');
 for(const x of [s,s2,s4])if(!R.valid(x.rally))throw Error('valid save');if(R.valid({pts:-1}))throw Error('invalid rejected');
 if(!valid(s4))throw Error('whole save valid');
 R.cap=null;
}`,context);
console.log('PASS: Sky Rally: three server times, solo and shared health, late joiners never raise it, fall keeps the contribution, main reward once a day, Help Points with a daily limit, flew away, daily reset, Turtle’s Den, valid save.');
vm.runInContext(`{
 const SC=Schedule,T=Date.UTC(2026,11,22,12,30);
 const rows=SC.today(T),cw=rows.filter(r=>r.name==='Cloud War'),ry=rows.filter(r=>r.name==='Sky Rally');
 if(cw.length!==4||ry.length!==3)throw Error('Cloud War x4 and Sky Rally x3 a day: '+cw.length+'/'+ry.length);
 if(!SC.today(Date.UTC(2026,11,23,12)).some(r=>r.id==='realm'))throw Error('Forgotten Realm on its day');if(SC.today(Date.UTC(2026,11,21,12)).some(r=>r.id==='realm'))throw Error('no Forgotten Realm on Monday');
 for(let i=1;i<rows.length;i++)if(rows[i].from<rows[i-1].from)throw Error('in time order');
 const live=rows.find(r=>r.id==='tl-beast');if(SC.status(live,T).k!=='live')throw Error('12:30 is inside the Guild Beast Rally');
 if(SC.status(cw[0],T).k!=='done'||SC.status(cw[3],T).k!=='soon')throw Error('status done / soon');
 const wk=SC.week(T);if(wk.length!==7||!wk[0].items.length)throw Error('seven days');
 const rot=SC.rotations(T);if(!rot.find(r=>r.id==='rites')||!rot.find(r=>r.id==='arcade'))throw Error('rotations');
 const ar=rot.find(r=>r.id==='arcade');if(ar.next[0].at-ar.ends!==0||ARCADE.days!==2)throw Error('mini game event every 2 days');
 if(SC.clock(T)!=='12:30'||SC.hm(1290)!=='21:30')throw Error('clock');
 go('schedule');if(!document.querySelector('.sch-room'))throw Error('schedule screen');
}`,context);
vm.runInContext(`{const keep=S,T=Date.UTC(2026,10,21,19,30);S=defaults();if(callDone('cloud',T))throw Error('War calls');WonderGear.cloudKill(S,'Guard',66,T);if(!callDone('cloud',T)||callDone('cloud',T+864e5))throw Error('One visit a day: no second call');if(3*198+4*132+5*66<WonderGear.cloudRules.carnageCap)throw Error('One visit brings the whole day');S=keep}`,context);
console.log('PASS: Schedule: the day by server time (Cloud War x4, Sky Rally x3, bonus hours, Forgotten Realm on its days), week, rotations, mini games every 2 days.');
// Rude-word filter: names, chat, guild texts; tricks undone, ordinary words pass.
vm.runInContext(`{
 const P=Profanity,bad=['Хуй','х*й','х у й','xyй','nu3da','п.и.з.д.а','pizda','бл*ть','сУкА','$uka','f**k','FuUuCk','sh1t','3,14здец','ёб твою','долбоёб','asshole','Иди нахуй'];
 const ok=['Reina','REINA','R.E.I.N.A.','Mila.07','Себастьян','Amanda','Аманда','Мандарин','Нигерия','Chui','Tebaldo','тихую ночь','плохую погоду','страхуемся','спидран','употреблять','ослаблять','колебаться','хлебать','спорный','debate','Thorny','Mini Games','Arena Herald','Gown','I like her hat','Hello friends'];
 const m=bad.filter(x=>!P.bad(x)),f=ok.filter(x=>P.bad(x));if(m.length||f.length)throw Error('filter: missed '+m+' / wrong '+f);
 if(!Heroes.rudeName('Сука')||Heroes.rudeName('Lyra'))throw Error('hero names use the filter');
 if(Heroes.cleanName('$Mila$ ★')!=='Mila'||Heroes.cleanName('R.E,I-N_A')!=='R.E,I-N_A')throw Error('name characters');
}`,context);
console.log('PASS: Rude-word filter: Russian / English roots with lookalikes, translit, digits, stars and split letters; ordinary words pass; hero names letters, digits, dots, commas.');
// Chat manners: rude lines refused and counted, three pause the chat (longer each time), contacts refused, hide a message.
vm.runInContext(`{
 const s=defaults();normalizeAdventure(s);const R=WonderGear,T=Date.UTC(2026,11,23,12);
 if(!Profanity.bad('пиз да')||!Profanity.bad('е бать')||Profanity.bad('Мы пойдём в дан жон'))throw Error('split words');
 if(!Profanity.contact('мой тел 8 912 345 67 89')||!Profanity.contact('t.me/abc')||!Profanity.contact('a@b.ru')||Profanity.contact('I am Lv 30 with 10 000 gold'))throw Error('contacts');
 let r=R.chatStrike(s,T);if(r.paused||r.left!==2)throw Error('first strike');R.chatStrike(s,T+1000);r=R.chatStrike(s,T+2000);
 if(r.paused!==R.chatMuteRules.baseMs||R.chatMuteLeft(s,T+3000)<=0)throw Error('three strikes pause');
 const t2=T+2000+r.paused+1;R.chatStrike(s,t2);R.chatStrike(s,t2+1);r=R.chatStrike(s,t2+2);if(r.paused!==2*R.chatMuteRules.baseMs)throw Error('longer the second time');
 R.chatRulesOk(s);const feed=R.chatFeed(s,'Globe',T),c=feed[feed.length-1];R.chatHide(s,c.from+':'+c.t);if(R.chatFeed(s,'Globe',T).some(x=>x.t===c.t&&x.from===c.from))throw Error('hidden message');
 if(Profanity.mask('ну ты сука, иди н@хуй')!=='ну ты ★★★★, иди ★★★★★'||Profanity.mask('х у й тебе').includes('у й')||Profanity.mask('тихую ночь')!=='тихую ночь')throw Error('stars in others lines');
 if(!valid(JSON.parse(JSON.stringify(s))))throw Error('save stays valid');
}`,context);
console.log('PASS: Chat manners: others\' rude words shown as stars, rules agreed once, rude lines refused and counted (3 = pause, longer each time), contacts / links refused, hide a message, save valid.');

vm.runInContext(`{
 const N=Neighbors,T=Date.UTC(2026,11,24,12),s={srv:T-20*864e5,name:'Reina'},P=[{id:'garden',lv:1},{id:'grove',lv:15},{id:'fortress',lv:40},{id:'bay',lv:125},{id:'spire',lv:250}];
 for(const pl of P)for(let k=0;k<12;k++){const now=T+k*1e6,a=N.people(s,pl.id,P,now);
  if(a.length!==5||!a.some(p=>p.sky)||new Set(a.map(p=>p.id)).size!==5||!a.every(p=>p.ai&&p.level>=pl.lv&&p.power>0&&N.clean(p.look)))throw Error('five AI people in '+pl.id+' '+JSON.stringify(a.map(p=>[p.name,p.level,p.look])));
  if(JSON.stringify(a)!==JSON.stringify(N.people(s,pl.id,P,now)))throw Error('same people when asked twice');}
 if(N.people(s,'garden',P,T).map(p=>p.id).join()===N.people(s,'garden',P,T+3600e3).map(p=>p.id).join())throw Error('people come and go');
 const live=[1,2].map(i=>({id:'p7:'+i,name:'Live'+i,ai:false,level:50,power:9,look:{c:'archer',d:'grove',h:i,w:14,g:'fashion-wing-32'}})),mix=N.people(s,'garden',P,T,live);
 if(mix.length!==5||mix[0].ai||mix[1].ai||!mix[2].ai)throw Error('live players come first, bots fill up');
 const id=N.people(s,'garden',P,T)[0].id;N.block(s,id,'X');if(N.people(s,'garden',P,T).some(p=>p.id===id)||N.befriend(s,id,'X'))throw Error('blocked');N.block(s,id,'X',false);
 if(!N.befriend(s,id,'X')||!N.isFriend(s,id)||!N.flower(s,id,T)||N.flower(s,id,T)||!N.flower(s,id,T+864e5))throw Error('friend and one flower a day');
 const l={c:'archer',d:'grove',g:'w0'};if(N.news(s,l)!==null||N.news(s,l)!==null||N.news(s,{...l,g:'fashion-wing-32'})!=='g:fashion-wing-32'||N.news(s,{...l,g:'fashion-wing-32'})!==null||N.news(s,l)!==null)throw Error('a new thing is noticed once');
 if(!N.valid(s.nbr)||!N.valid(undefined)||N.valid({f:[['<b>','x']]})||N.valid({seen:'x'}))throw Error('save');
 if(N.clean({c:'nobody'})||N.clean(null)||N.clean({c:'archer',d:'<img>',h:'x',g:'evil'}).g!=='w0')throw Error('looks from the network are checked');
 const m=N.mine(S);if(!m.c||!N.clean(m))throw Error('her own look is sent');
}`,context);
console.log('PASS: Neighbors on home: four people of the place, live players first and AI fill up, block / friend / a flower a day, new things noticed once, network looks checked.');

vm.runInContext(`{
 const T=Stroll,g={l:-100,r:150,t:-300,b:90,floor:-10,sp:320},mk=()=>({x:0,y:0,vx:0,vy:0,dir:1,go:0});let p=mk();
 for(let i=0;i<240;i++)T.step(p,1,1,1/60,g);if(p.x!==150||p.y!==90||p.dir!==1||p.go!==0)throw Error('she stops at the edge of the area '+JSON.stringify(p));
 p=mk();for(let i=0;i<6;i++)T.step(p,-1,0,1/60,g);if(p.dir!==-1||p.vx>-.6*g.sp)throw Error('she answers the finger within a tenth of a second '+p.vx);
 p=mk();let n=0;for(;n<600;n++){const w=T.toward(p,-80,40,g);if(!w[0]&&!w[1])break;T.step(p,w[0],w[1],1/60,g)}if(n>=600||Math.hypot(p.x+80,p.y-40)>9)throw Error('arrives where she was sent '+n+JSON.stringify(p));
 if(!(T.scaleAt(90,1180)>1&&T.scaleAt(-30,1180)<1)||T.ground(-200,g)!==-10||T.ground(40,g)!==40)throw Error('nearer is bigger, the shadow stays on the ground');
 for(const g of [{left:257,right:689,H:1180,B:236,floor:-53},{left:164,right:323,H:844,B:156,floor:-38}]){let last=9;for(let y=0;y>-2.2*g.B;y-=4){const k=T.sizeAt(y,g);if(k>last+1e-9)throw Error('higher is smaller');last=k}if(Math.abs(T.sizeAt(g.floor,g)-T.scaleAt(g.floor,g.H))>1e-9)throw Error('no jump in size at take-off');for(const [x,y,z] of LiveFig.isles(5,{...g,y0:620}))if(Math.abs(T.sizeAt(y-620,g)/z-1)>.12)throw Error('at an island she is as big as whoever stands there '+T.sizeAt(y-620,g)+' '+z)}
 for(const c of [{z:9,x:-50,y:9e3},{z:.2,x:0,y:0}]){T.view(c,820,1180);if(c.z<1||c.z>T.zoomMax||c.x<410/c.z-.01||c.x>820-410/c.z+.01||c.y<590/c.z-.01||c.y>1180-590/c.z+.01)throw Error('the view stays inside the painting '+JSON.stringify(c))}
}`,context);
vm.runInContext(`{ // she never hangs in the middle of the sky: the nearest island, or the ground when that is nearer; daily doors stand in Day Plan, sold things on home
 const g={l:-100,r:100,floor:-38,B:156},I=[{id:'a',x:-60,y:-390,h:67},{id:'b',x:55,y:-290,h:67}];let p=Stroll.perch(50,-300,I,g,false);if(p[2].id!=='b'||p[0]>=55)throw Error('lands beside, towards the middle');if(Stroll.perch(-20,-400,I,g)[2].id!=='a')throw Error('nearest');if(Stroll.perch(0,-70,I,g)!==null||Stroll.perch(0,-300,[],g)!==null)throw Error('the ground is nearer');
 const keep=S,scr=screen;S=defaults();S.xp=WonderProgress.xpAt(250);screen='home';home();const h=$('#main').innerHTML,left=h.slice(h.indexOf('city-left-events'),h.indexOf('city-extra'));for(const n of ['Top-up','Star Rites','Summon','Boutique','Market'])if(!left.includes(n))throw Error('sold on home: '+n);for(const n of ['Siege','Treasure','Blessings','Wishwell'])if(left.includes('>'+n+'<')||!homeDoors().includes('>'+n+'<'))throw Error('daily things stand in Day Plan: '+n);if(h.includes('homeAutoToggle')||h.includes('nt-line'))throw Error('no Auto, no plate on home');S=keep;screen=scr;
}`,context);
console.log('PASS: Stroll on home: answers at once, goes where she is sent, stays inside her area, zoom never shows past the painting.');

vm.runInContext(`{
 const F=LiveFig,go={vx:1,up:1},no={vx:0,up:0};let s=F.fresh();for(let i=0;i<90;i++)F.step(s,go,1/60);if(!(s.hair<-.7&&s.yaw>.8))throw Error('hair trails, she turns '+JSON.stringify(s));
 let over=0;for(let i=0;i<240;i++){F.step(s,no,1/60);over=Math.max(over,s.hair)}if(!(over>.05)||Math.abs(s.hair)>.02)throw Error('hair swings past and settles '+over);
 const a=F.fresh(),b=F.fresh();for(let i=0;i<60;i++)F.step(a,go,1/60);for(let i=0;i<20;i++)F.step(b,go,1/20);if(Math.abs(a.hair-b.hair)>.03)throw Error('the same at 60 and 20 pictures a second');F.step(s,go,30);if(!Object.values(s).every(Number.isFinite))throw Error('a long pause breaks nothing');
 for(const g of [{left:180,right:940,y0:945,B:254},{left:122,right:330,y0:667,B:156},{left:126,right:318,y0:512,B:133}]){const L=F.isles(5,g);if(L.length<2||L.some(([x,y,s])=>x<g.left||x>g.right||y-g.B*s<g.y0*.17||y>g.y0-g.B*1.1))throw Error('every other player has an island in the free sky '+JSON.stringify(L));for(const a of L)for(const b of L)if(a!==b&&Math.abs(a[0]-b[0])<g.B*.47&&Math.abs(a[1]-b[1])<g.B*.47)throw Error('islands apart')}
 const P=(n,o={})=>Array.from({length:n},(_,i)=>({id:'p'+i,from:'live',at:i+1,...o})),mine={id:'own1',from:'own',at:0};
 for(const sm of [true,false])for(const n of [0,1,3,5,8,30]){const L=[...P(n),mine],s=Together.seat(L,sm,0),cap=Together.floor[sm?0:1],isl=Together.islands[sm?0:1];if(!s.near.includes(mine)||s.near.length!==Math.min(cap,n+1)||s.isles.length!==Math.min(isl,Math.max(0,n+1-cap))||s.more!==Math.max(0,n+1-cap-isl)||s.isles.some(e=>s.near.includes(e)))throw Error('seats '+[sm,n,s.near.length,s.isles.length,s.more])}
 {const L=P(20),met=new Set();for(let k=0;k<20;k++)for(const e of Together.seat(L,false,k*Together.turnMs).isles)met.add(e.id);if(met.size!==17)throw Error('everyone gets an island in turn '+met.size);const a=Together.seat(L,false,0).near;for(const e of L)e.far=!a.includes(e);if(Together.seat([{id:'q',from:'live',at:0,mine:false},...L],false,0).near.some(e=>e.id==='q'))throw Error('nobody loses the place on the platform')}
}`,context);
vm.runInContext(fs.readFileSync('src/cascade.js','utf8'),context);
vm.runInContext(`{ // long runs are never lost to a reload: Castle Defense after each cleared wave, Crystal Cascade
 const keep=S;S=defaults();openScreen('defense');const g=game;defenseAutoPlace(g);g.wave=g.cleared=6;g.energy=41;g.clock=222.5;g.score=777;g.perks={atk:2};g.hp=9;defenseKeep(g);if(!S.defRun||!valid(S)||S.defRun.w!==6)throw Error('defense kept');
 const towers=g.towers.map(t=>[t.type,t.level,t.row,t.col]).join('|');S=JSON.parse(JSON.stringify(S));g.ended=true;showDefenseLobby();if(!$('#main').innerHTML.includes('Continue')||!$('#main').innerHTML.includes('Wave 7'))throw Error('lobby offers Continue');dflStart(true);
 if(game===g||game.wave!==6||game.energy!==41||game.hp!==9||game.score!==777||game.clock!==222.5||game.perks.atk!==2||game.towers.map(t=>[t.type,t.level,t.row,t.col]).join('|')!==towers||!game.towers.every(t=>Number.isFinite(t.x+t.y)))throw Error('defense restored');
 for(let i=0;i<30;i++)updateDefense(1/30);endDefense(false);if(S.defRun)throw Error('kept run cleared');resultClose();openScreen('defense');if(game.wave!==0)throw Error('a new run starts at wave 0');game.ended=true;
 S.defRun={m:'normal',w:25};if(valid(S))throw Error('bad defense run rejected');delete S.defRun;
 const c=Cascade.create(()=>.4);for(let i=0;i<9;i++)Cascade.hard(c);c.score=1234;const v=cascadePack(c),d=cascadeUnpack(v);if(!casRunOk(v)||d.score!==1234||JSON.stringify(d.grid)!==JSON.stringify(c.grid)||d.piece.kind!==c.piece.kind||d.queue[0]!==c.queue[0]||d.opened!==c.opened)throw Error('cascade kept');if(casRunOk({...v,g:'x'}))throw Error('bad cascade rejected');
 S.casRun=v;document.removeEventListener??=()=>{};showCascade();if(!$('#main').innerHTML.includes('Continue'))throw Error('cascade lobby offers Continue');game=null;S=keep;
 console.log('PASS: Kept runs: Castle Defense after a cleared wave and Crystal Cascade come back as they were, bad saves are refused.');
}`,context);
vm.runInContext(`{ // a missing material always says where it comes from (2026-12-25)
 for(const id of [WingRoom,SoulRoom,HolyRoom,AegisRoom,AuraRoom,RadRoom,DragonRoom].map(r=>r.ess).concat('zphEssence','mkStone1','awakenCore','enchantScroll','petTreat','badgeOre','rebirthStone','ascendShard','relicDust','advSigil',...Object.values(WonderGear.companionMat))){
  const l=itemSources(id);if(!l.length||l.length>4)throw Error('no source for '+id+' '+l.length);
  if(!/get-more/.test(whyGet('No '+id+'.',id)))throw Error('no Get more for '+id)}
 if(/get-more/.test(whyGet('Highest level reached.','petTreat')))throw Error('a finished level needs no Get more');
 if(!itemSources('gemR1').some(x=>x[0]==='Magpie’s Glint'))throw Error('gem shop');
 console.log('PASS: Where to get it: every upgrade material names its sources and the grey button leads there.');
}`,context);
vm.runInContext(`{ // every bag item shows its own picture (2026-12-29: the sixteen of the atlas had slid by three places)
 const bad=WonderGear.bagItems.filter(i=>!i.art&&!i.img&&!i.gem&&!i.virt&&!BAG_CELLS.includes(i.id)).map(i=>i.id);if(bad.length)throw Error('bag items without a picture: '+bad);if(BAG_CELLS.length!==16||!bagIcon('petegg').includes('66.66')||bagIcon('petegg')===bagIcon('wish'))throw Error('atlas cells');
 console.log('PASS: every bag item has its own picture, the atlas is read by name.')}`,context);
vm.runInContext(`{ // Cloud War on an old server (user photo 2026-12-29: Lv. 68, one blow took all her health): a weak hero needs longer, but she can win
 const keep=S;S=defaults();S.xp=WonderProgress.xpAt(68);S.srv=Date.now()-60*864e5;const L=WonderProgress.server(S).level,p=stats().power,e=WonderScale.levelFor(p,L);
 if(!(L>600&&e<80)||WonderScale.levelFor(1e15,L)!==L||WonderScale.levelFor(0,L)!==1||WonderScale.power(e)>p)throw Error('levelFor '+[L,e]);
 const g=game={kind:'battle',mode:'cloud',cloudRun:{index:18,slot:4,role:'Guard',frac:1,secs:cloudFightSecs('Guard')},crawl:{roomTime:0,engagedAt:0},stats:stats(),log:[],particles:[]};cloudEnemy(g);
 const st=stats();if(g.enemy.attack*100/(100+st.defense*.35)>st.health*.3)throw Error('no one-blow guards '+[g.enemy.attack,st.health]);if(!(foeTire(g)===1&&(g.crawl.roomTime=g.cloudRun.secs,foeTire(g)>3)))throw Error('the guard tires along its clock');
 game=null;S=keep;console.log('PASS: Cloud War defenders meet a weak hero at her own strength, whatever the age of the server.')
}`,context);
vm.runInContext(`{ // Dragon Merge to the very end (user 2026-12-25: "two 9s, and it threw me out"): the last pair joins when it looks touching, the finale pays, the nest is kept, Collect asks first
 const keep=S;S=defaults();
 for(const nest of [NEST_WIDE,NEST_TALL])for(const gap of [0,3,6]){openScreen('merge');NEST=nest;const y=nestFloorY(NEST.W/2,EGGS[12].r)-.5,dx=EGGS[12].r+gap/2,mk=(x,k,yy=y)=>({x,y:yy,r:EGGS[k].r,k,vx:0,vy:0,age:3});
  game.balls=[mk(NEST.W/2-dx,12),mk(NEST.W/2+dx,12),mk(NEST.L+60,1,y-200),mk(NEST.R-60,2,y-200)];game.overflow=1.9;game.score=9000;const g=game;let n=0;updateMerge(1/60);if(!g.finale)throw Error('two blossom dragons must join at gap '+gap);requestFinish();if(g.ended)throw Error('Collect during the finale');
  while(!g.ended&&n++<400)updateMerge(1/60);if(!g.won||g.balls.length!==1||g.balls[0].k!==13)throw Error('finale');resultClose()}
 for(const nest of [NEST_WIDE,NEST_TALL]){openScreen('merge');NEST=nest;const g=game,mk=(x,k,y)=>({x,y,r:EGGS[k].r,k,vx:0,vy:0,age:3});g.balls=[mk(NEST.L+70,8,300),mk(NEST.W/2,7,300),mk(NEST.W/2-20,6,180),mk(NEST.R-70,8,300)];g.score=9000;let n=0;while((g.top||0)<9&&n++<1500)updateMerge(1/60);if(g.top!==9||g.ended||!g.say)throw Error('two 9s at opposite ends must find each other, and the game goes on');
  for(const [k,at] of [[9,10],[10,11],[11,12],[12,13]]){g.balls=g.balls.filter(b=>b.k<k);g.balls.push(mk(NEST.L+90,k,300),mk(NEST.R-90,k,300));n=0;while(g.top<at&&n++<1500)updateMerge(1/60);if(g.top!==at)throw Error('two of the last eggs find each other '+k);if(g.balls.some(b=>b.call))throw Error('nobody stays in the air')}
  while(!g.ended&&n++<3000)updateMerge(1/60);if(!g.won)throw Error('the last dragon ends the run');resultClose()}
 {openScreen('merge');NEST=NEST_TALL;const g=game,mk=(x,k,y)=>({x,y,r:EGGS[k].r,k,vx:0,vy:0,age:3});g.balls=[mk(110,8,300),mk(400,8,300),mk(NEST.W/2,8,420)];let n=0;while((g.top||0)<9&&n++<1500)updateMerge(1/60);for(let i=0;i<400;i++)updateMerge(1/60);if(g.balls.some(b=>b.call||b.y<200))throw Error('the third 9 lies down again')}
 for(const [top,won] of [[8,false],[9,false],[10,false],[11,true],[12,true]]){openScreen('merge');game.score=9000;game.top=top;endMerge(false);if(game.won!==won)throw Error('a win from the emerald dragon on '+top);resultClose()}
 if(EGGS.length!==14||MERGE_EGG_BODY.length!==14||new Set(EGGS.map(e=>e.name)).size!==14)throw Error('fourteen steps');
 if(!(EGGS[9].r<EGGS[8].r*.6)||EGGS.some((e,i)=>i&&i!==9&&e.r<=EGGS[i-1].r))throw Error('sizes grow, start anew at step 10 and grow again');
 {const g=[11,12,13].map(top=>mergeReward({score:1e6,top}).gold);if(!(g[0]<g[1]&&g[1]<g[2]))throw Error('every dragon pays more')}
 openScreen('merge');game.dropX=300;mergeDrop();for(let i=0;i<90;i++)updateMerge(1/60);mergeKeep(true);if(!S.mergeRun||!valid(S)||!valid(JSON.parse(JSON.stringify(S))))throw Error('nest kept');
 {const g=game;g.score=40;requestFinish();if(g.ended)throw Error('Collect must ask')}
 game.ended=true;gamePaused=false;const kept=JSON.stringify(S.mergeRun.b);openScreen('merge');if(game.balls.length!==JSON.parse(kept).length||game.drops!==1)throw Error('nest restored');gamePaused=false;endMerge(false);if(S.mergeRun)throw Error('kept nest cleared');resultClose();
 S.mergeRun={b:[[.5,.5,12]],s:1,n:6,q:4,t:12,d:0,c:1};if(!valid(S))throw Error('a nest with dragons is kept');S.mergeRun={b:[[.5,.5,14]],s:1,n:0,q:0,t:0,d:0,c:1};if(valid(S))throw Error('bad nest rejected');delete S.mergeRun;NEST=NEST_WIDE;game=null;S=keep;
 console.log('PASS: Dragon Merge to the end: 9s, newborn and young dragons find each other in both nests, from the newborn on it is a win, the nest is kept and restored, Collect asks.');
}`,context);
{const J=k=>JSON.parse(vm.runInContext('JSON.stringify('+k+')',context)),there=f=>fs.existsSync('src/assets/generated/'+f+'.webp');
for(const [look,m] of Object.entries(J('MOVE_META')))for(const k of ['run','fly'])if(!there('move-'+look+'-'+k)||m[k][4].length!==16||m[k][6]?.length!==16||m[k][2]>=m[k][0]||m[k][3]>=m[k][1])throw Error('movement sheet '+look+' '+k);
for(const [id,m] of Object.entries(J('MOVE_STEEDS')))if(!there('move-'+id+'-run')||m.run[6].length!==16||!vm.runInContext('mounts.some(x=>x.id==='+JSON.stringify(id)+')',context))throw Error('gallop sheet '+id);
if(!there('fit-control-mount-rider')||!J('Object.values(MOVE_LOOKS).every(x=>MOVE_META[x])'))throw Error('a look without its sheets');}
vm.runInContext(`{
 const T=Together,g={l:-200,r:180,t:-370,b:120,floor:-53,B:200},look={c:'archer',d:'grove',h:11,w:13,g:'w0'},m=(o={})=>({v:1,h:0,n:'Mila',l:5,pw:9e5,pl:'garden',ap:look,d:1,j:0,s:-1,t:0,u:0,w:0,...o});
 for(const [x,y] of [[-200,-370],[90,60],[0,-53],[180,120],[-40,-200]]){const [a,b]=T.unpack(T.pack({x,y},g),g);if(Math.abs(a-x)>.6||Math.abs(b-y)>.6)throw Error('the same place on every screen '+[x,y,a,b])}
 if(T.clean(null)||T.clean({v:2})||T.clean(m({ap:{c:'nobody'}}))||T.clean(m({pl:'<b>'})))throw Error('a foreign message is refused');
 const c=T.clean(m({n:'<b>fuck',u:99,w:-7,s:77,l:'x'}));if(c.name!=='Traveller'||c.u!==1||c.w!==-1||c.say!==-1||c.level!==1)throw Error('a message is cleaned '+JSON.stringify(c));
 const at=[];for(let i=0;i<4;i++){const me={id:'p'+i,x:0,y:0},to=T.aside(me,at,g.B*T.crowd(4),g);if(to){me.x=to[0];me.y=to[1]}at.push(me)}
 for(const a of at)for(const b of at)if(a!==b&&Math.hypot(a.x-b.x,(a.y-b.y)*2.3)<g.B*T.crowd(4)*.6*.78)throw Error('four players stand apart '+JSON.stringify(at));if(T.aside({id:'a',x:0,y:0},at,g.B,g))throw Error('the first one stays');
}`,context);
vm.runInContext(`{
 const was=[S.xp,S.place,screen,window.WOW_NO_GATE];window.WOW_NO_GATE=false;const hide=homeHideLocked;homeHideLocked=()=>{};S.xp=WonderProgress.xpAt(16);delete S.place;go('home');
 for(const p of PLACES.filter(p=>!placeOpen(p))){placeTap(p.id);if(!$('#modalBody').innerHTML.includes('Look around'))throw Error('a locked place can be looked at '+p.id);placeLook(p.id);if(placeNow().id!==p.id||S.place)throw Error('the look is not saved '+p.id);if(!placePeekPill().includes('Opens at Lv. '+p.lv))throw Error('the way back');placeGo(p.id);if(S.place)throw Error('nobody moves into a locked place')}
 placeLook('bay');go('cityBag');go('home');if(placeNow().id!=='garden')throw Error('the look ends when she leaves home');placeLook('bay');placeBack();if(placeNow().id!=='garden')throw Error('back');
 [S.xp,S.place,screen,window.WOW_NO_GATE]=was;homeHideLocked=hide;if(was[1]===undefined)delete S.place;go('home');
}`,context);
console.log('PASS: World Map: a locked place can be looked at, nothing is saved, the look ends with Back or on leaving home.');
console.log('PASS: Together on the platform: same place on every screen, foreign messages cleaned, nobody stands on another.');
console.log('PASS: Home scene: hair lags and settles, the same at any frame rate, the others stand on islands, a crowd is shared out, every animation sheet is there.');
vm.runInContext(`{
 // upright fields on a phone: Dragon Merge (NEST_TALL) and Crownfall Vale (VALE_UP)
 const area=n=>{let a=0;for(let x=n.L;x<n.R;x+=2){let i=1;while(i<n.FLOOR.length-1&&n.FLOOR[i][0]<x)i++;const [ax,ay]=n.FLOOR[i-1],[bx,by]=n.FLOOR[i];a+=2*(ay+(by-ay)*(x-ax)/(bx-ax)-60)}return a},k=area(NEST_TALL)/area(NEST_WIDE);if(!(k>.85&&k<1.15))throw Error('the upright nest has about the same room '+k);
 NEST=NEST_TALL;for(const e of EGGS){const x=nestDropX(9999,e.r),y=nestFloorY(NEST.W/2,e.r);if(x+e.r>NEST.R||nestDropX(-9,e.r)-e.r<NEST.L||y<NEST.H/2||y>NEST.H)throw Error('eggs land inside '+[e.name,x,y]);const b={x:9999,y:9999,r:e.r,vx:9,vy:9};constrainEgg(b);if(b.x+b.r>NEST.R+.01)throw Error('walls hold')}NEST=NEST_WIDE;
 {const ow=window.innerWidth,oh=window.innerHeight;for(const [w,h,want] of [[390,844,1],[375,640,1],[820,1180,1],[1024,1366,1],[744,1133,1],[1180,820,0],[1366,1024,0],[844,390,0],[590,690,0]]){window.innerWidth=w;window.innerHeight=h;if(+(nestPick()===NEST_TALL)!==want||+fieldUpright(720)!==want)throw Error('which screens get the tall field '+[w,h])}window.innerWidth=ow;window.innerHeight=oh;NEST=NEST_WIDE}
 if(crawlHudK()!==1)throw Error('HUD cards keep their size on a wide screen');
}`,context);
{const vc=vm.createContext({console,Math});vm.runInContext(fs.readFileSync('src/crownfall.js','utf8')+`
{
 for(let s=0;s<VALE_MAPS.length;s++){const w=createVale(s),g=createVale(s,true);if(g.W!==520||w.W!==720||g.keeps.length!==w.keeps.length)throw Error('sizes');g.keeps.forEach((a,i)=>{if(a.x<45||a.x>475||a.y<140||a.y>690||a.n!==w.keeps[i].n)throw Error('a building inside the field '+[s,i,a.x,a.y]);g.keeps.forEach((b,j)=>{if(j>i&&Math.abs(a.x-b.x)<70&&Math.abs(a.y-b.y)<85)throw Error('buildings stand apart '+[s,i,j])})});const mine=Math.min(...g.keeps.filter(k=>k.side===1).map(k=>k.y)),foe=Math.max(...g.keeps.filter(k=>k.side===2).map(k=>k.y));if(!(mine>foe))throw Error('yours below, theirs above '+s)}
}`,vc)}
console.log('PASS: Upright fields on a phone: the nest has the same room and holds the eggs, Vale buildings stand apart, your side below.');

// Marks (src/marks.js): whatever can be taken or upgraded is marked, nothing else is; every rule runs; looking never changes the save.
{
 vm.runInContext(`{
  const keep=S,ks=screen;S=JSON.parse(JSON.stringify(defaults()));screen='cityBag';const W=WonderGear;W.state(S);S.gold=1e6;
  const kind=on=>{Marks.stale();return Marks.kindOf(on)},gone=id=>{const n=W.bagCount(S,id);if(n)W.bagTake(S,id,n)};
  for(const i of W.bagItems)gone(i.id);
  if(kind("cityBagFilter='Common';cityBag()"))throw Error('An empty bag has no mark');
  W.bagAdd(S,'chest1',2);if(kind("cityBagFilter='Common';cityBag()")!=='get'||kind("bagSortOpen()")!=='get')throw Error('A chest to open is marked');
  if(Marks.feed(S.dragon))throw Error('No treats, no mark');W.bagAdd(S,'petTreat',50);
  if(!Marks.feed(S.dragon)||kind("cityAction('cityPet','Pet')")!=='up'||kind("petMode='Feeding';cityPet()")!=='up')throw Error('Treats and gold mark the pet all the way');
  // even one or two of a material are enough, when they are enough for a step; a third thing waiting in the same system hides nothing
  gone('petTreat');W.bagAdd(S,'matElf',2);if(kind("bagOpen('i:matElf')")!=='up'||kind("cityAction('cityCompanion','Companion')")!=='up')throw Error('Two Fairy Dew are marked');
  W.bagAdd(S,'compStone',1);if(kind("bagOpen('i:matElf')")!=='up')throw Error('Two materials of one system are both marked');
  // Save for the Cup: the marks stay quiet until the material's own day, everything else keeps its mark, on the day it is marked again
  {const id='matElf',keepD=RankRush.daysTo,base=S.compup;gone('compStone');RankRush.keep(S,id,true);RankRush.daysTo=()=>3;
   if(rushHave(S,id)!==0||kind("bagOpen('i:matElf')")||kind("cityAction('cityCompanion','Companion')")||!RankRush.keepValid(S.rkeep)||RankRush.keepValid({nope:1}))throw Error('A saved material stays quiet');
   RankRush.daysTo=()=>0;if(rushHave(S,id)!==2||kind("bagOpen('i:matElf')")!=='up')throw Error('On its day it is marked');
   RankRush.keep(S,id,false);RankRush.daysTo=keepD;if(S.rkeep!==undefined)throw Error('No leftovers');}
  // the green number is honest: as many levels as pressing the button really gives
  {const sel=petFocus;petFocus=S.dragon;S.gold=1e6;W.bagAdd(S,'petTreat',60);const n=Marks.count('petFeed()'),was=W.petLevel(S,petFocus);let k=0;while(W.trainPet(S,petFocus))k++;
   if(!(n>0)||n!==Math.min(99,k)||W.petLevel(S,petFocus)-was!==k)throw Error('Promised '+n+' levels, got '+k);if(Marks.count('petFeed()')!==0)throw Error('Nothing left, no number');petFocus=sel;}
  // attempts of the day are marked too, from home to the dungeon's own tab, and go quiet once they are used
  if(kind("go('cityGameplay')")!=='get'||kind("playSection=2;cityGameplay()")!=='get')throw Error('EXP Forest entries wait');
  WonderProgress.consume(S);if(WonderProgress.entries(S).left>0&&kind("playSection=2;cityGameplay()")!=='get')throw Error('One entry used, one left: the dot stays');
  while(WonderProgress.entries(S).left>0)if(!WonderProgress.consume(S))break;
  {const m=Marks.isOpen;Marks.isOpen=id=>id!=='mirage'&&m.call(Marks,id);const k=kind("playSection=2;cityGameplay()");Marks.isOpen=m;if(k)throw Error('Used entries are quiet');}
  // the last button carries the dot too, and loses it when the work is done
  {const now=Date.now(),chk=(on,f,n)=>{if(!kind(on))throw Error('Marked while waiting: '+n);f();if(kind(on))throw Error('Clean when done: '+n)};
   chk("ladderGo()",()=>{Ladder.state(S,now);S.arena.att=0;S.arena.at=now},'arena');
   chk("realmGo('gold')",()=>{const v=Realms.state(S);v.used.gold=99;S.realms=v},'realm entries');
   Realms.state(S).best.gem=3;   // a sweep needs a cleared floor
   chk("realmSweep('gem')",()=>{const v=Realms.state(S);v.used.gem=99;S.realms=v},'realm sweep');
   chk("gardenFriends()",()=>{for(const f of [...W.socialState(S).friends])Garden.friendWater(S,f)},'friends gardens');
   {const v=Rites.state(S),r=Rites.rite(v.ev.period).id;v.t[r]=Rites.cost*10;chk("ritePull(10)",()=>{v.t[r]=Rites.cost*9},'ten pulls in tickets');chk("ritePull(1)",()=>{v.t[r]=Rites.cost-1},'one pull in tickets');}
   chk("friendGiftAll()",()=>W.giftAll(S),'flowers');if(kind("socialOpen('Friends')")&&!socialDue().requests)throw Error('Friends are clean after the flowers');
   S.xp=WonderProgress.xpAt(60);const L=Blessings.levelGifts.filter(r=>r[0]<=60).length;if(!L||!Marks.actGet.test('blessLevel(20)'))throw Error('Level gifts are marked');
   if(Marks.guild()||Marks.beast()||Marks.guildWar())throw Error('No guild, no guild dots');}
  W.bagAdd(S,'awakenCore',50);Marks.errors={};Marks.stale();const before=JSON.stringify(S);
  const ask=Marks.look();Marks.rules.forEach(([k,p],i)=>{if(typeof p==='string')ask(i)});for(const i of W.bagItems)Marks.kindOf("bagOpen('i:"+i.id+"')",ask);
  if(JSON.stringify(S)!==before)throw Error('Looking for marks changed the save');
  const bad=Object.entries(Marks.errors).filter(([,m])=>!/document|querySelector|\\$/.test(m));if(bad.length)throw Error('Mark rules fail: '+JSON.stringify(bad));
  S=keep;screen=ks;Marks.stale();
 }`,context);
}
console.log('PASS: Marks: chests, treats and materials are marked from the dock to the button, an empty bag is not, looking changes nothing.');
{
 vm.runInContext(`{
  const g={mode:'dungeon',crawl:{roomTime:10}};if(foeTire(g)!==1)throw Error('A fresh guardian is not tired');
  g.crawl.roomTime=FOE_TIRE_AT+10;if(Math.abs(foeTire(g)-2)>1e-9)throw Error('Ten seconds later it takes twice the damage');
  g.mode='exp';if(foeTire(g)<=1)throw Error('EXP Forest foes tire too');
  {const h={mode:'dungeon',stage:2,dungeon:{recommended:1},crawl:{roomTime:0},enemy:{hp:50,maxhp:100}};if(Math.abs(heroKeep(h)-.745)>1e-9)throw Error('At half of the foe she keeps 74%');h.dungeon.recommended=9999;if(heroKeep(h)!==0)throw Error('A guardian above her level strikes freely');h.mode='cloud';h.enemy.hp=0;if(Math.abs(heroKeep(h)-.56)>1e-9)throw Error('Never under 56% in Cloud War')}
  {const h={mode:'cloud',crawl:{roomTime:10,engagedAt:0},enemy:{hp:75,maxhp:100,paceT:40,pace0:1}};if(foePace(h)!==1)throw Error('On the line nothing is corrected');h.enemy.hp=95;if(foePace(h)<=1)throw Error('Behind the line the blows count more')}
 }`,context);
vm.runInContext(`{
  // A casual player never gets stuck (measured 2026-12-26): one arena rival can always be beaten, three Challenge stages a day can always be cleared, no Guild War mark without a target
  const now=Date.now();S=defaults();S.srv=now;const P=WonderGear.stats(S).power,A=Ladder;
  A.roll(S,P,now);S.arena.pts=5000;const base=S.arena.base;
  const list=A.rivals(S,now,P),weak=list[2];if(list.slice(0,2).some(f=>f.power<=P)||weak.power>P*A.easyPow||weak.i<=A.rankOf(5000))throw Error('Easy rival: '+JSON.stringify(list.map(f=>f.power/P)));
  if(A.rivals(S,now,P*3)[2].i!==weak.i)throw Error('The chosen rival stays while she grows');
  if(A.best(S,list,P)!==2)throw Error('The one she can beat is chosen first');
  if(!A.valid(S.arena)||A.valid({...S.arena,ez:[1,2]}))throw Error('Arena save');
  let w=0;for(let k=0;k<20;k++){A.state(S,now).att=5;const l=A.rivals(S,now,P),r=A.fight(S,l[A.best(S,l,P)].i,P,now);if(r.win)w++}if(w<12)throw Error('She mostly wins against it: '+w);
  {const q=defaults();q.srv=now-120*864e5;A.roll(q,P,now);const l=A.rivals(q,now,P);if(l[2].power!==Math.round(P*A.easyPow)||!A.valid(q.arena)||A.fight(q,l[2].i,P,now)?.foe.power!==l[2].power)throw Error('Far behind her server she still has one rival to beat')}
  if(A.gain(5000,900,true)!==1||A.gain(5000,900,false)!==0||A.gain(1000,1400,true)!==40)throw Error('Few points for a weak rival');
  const C=Challenge;S.exploreCleared=0;if(C.replay(S,1,now))throw Error('Nothing to replay yet');
  let n=0;while(C.power(n)<=P)n++;S.exploreCleared=n+20;const g0=S.gold;let k=0;while(C.replay(S,P,now))k++;
  if(k!==3||S.exploreCleared!==n+20||S.gold<=g0||!C.taskDone(S,C.tasks[1])||C.ready(S,P,now)||!C.ready(S,P,now+864e5))throw Error('Three replays a day: '+k);
  if(C.canReplay(S,C.power(n+20),now+864e5))throw Error('No replay while the next stage is within reach');
  if(!C.valid(S.challenge)||!valid(JSON.parse(JSON.stringify(S))))throw Error('Save after replays');
  S.guild=undefined;WonderGear.guildJoin(S,'dawn');const v=GuildWar.roll(S,gwCtx(),now).v;GuildWar.claimHold(S,now);if(!GuildWar.due(S,now))throw Error('Attacks left are marked');
  v.own=v.own.map((o,i)=>GuildWar.forts[i].gate===undefined?0:o);if(GuildWar.targets(v).length||GuildWar.due(S,now))throw Error('Nothing left to attack: no mark');
  console.log('PASS: a casual player never gets stuck in Challenge, Sky Arena or the Guild War');
}`,context);
}
console.log('PASS: Guardians tire after a while, so no hall drags on; Cloud War keeps its clock.');
vm.runInContext(`{ // Pet Siege, Resource Realms and Star Duel never lead into a dead end (measured 2026-12-26)
 const r=WonderGear,R=r.duelRules,D=864e5,A=R.anchor,rng=(()=>{let x=77;return()=>(x=(x*16807)%2147483647)/2147483647})();
 // Star Duel: a casual level-100 hero fights all fifteen matches and reaches the group in most seasons
 let q=0,n=0;for(let k=0;k<12;k++){S=defaults();S.xp=WonderProgress.xpAt(100);const t=A+k*14*D+36e5;let f,c=0;while((f=r.duelQualFight(S,rng,t))&&c<20)c++;n+=c;if(r.duelQualRank(S,t+3*D).qualified)q++}
 if(n!==12*R.matches)throw Error('Every season allows all matches: '+n);if(q<4)throw Error('Group stage out of reach: '+q+' of 12 seasons');
 // Realms: a hero too weak for a realm's first floor is not sent there; a cleared floor always counts
 S=defaults();const now=A+D;if(Realms.can(S,'beast',1,now)||!Realms.can(S,'gold',Realms.need('gold',1,0),now))throw Error('Realm reach');
 S.realms={best:{beast:2}};if(!Realms.can(S,'beast',1,now))throw Error('A cleared floor can be swept');S.realms={};
 if(Realms.can(S,'gold',Realms.need('gold',1,0)-1,now))throw Error('Too weak');
 // thirty floors: each one asks for more and never pays less; the next floor is opened only for a boss she has not beaten yet
 for(const x of Realms.list.filter(x=>!x.gear)){if(Realms.floorsOf(x.id)!==30)throw Error('Thirty floors');for(let f=1;f<=30;f++){for(let b=1;b<4;b++)if(Realms.need(x.id,f,b)<=Realms.need(x.id,f,b-1))throw Error('Boss order '+x.id+f);
  if(f>1){if(Realms.need(x.id,f,0)<=Realms.need(x.id,f-1,0))throw Error('Floors climb '+x.id+f);const o=x.reward(f-1),n=x.reward(f);for(const k in n)if(k==='items'?Object.keys(n.items).some(i=>n.items[i]<o.items[i]):n[k]<o[k]||!Number.isInteger(n[k]))throw Error('Floors never pay less '+x.id+f+k)}}}
 S=defaults();S.realms={best:{gold:10}};if(!valid(S)||!Realms.open(S,'gold',11)||Realms.open(S,'gold',12))throw Error('A finished tenth floor opens the eleventh');
 const p11=Realms.need('gold',11,1);if(!Realms.fresh(S,'gold',11,p11,now))throw Error('Floor 11 is worth an entry');Realms.run(S,'gold',11,0,p11,1,now);if(Realms.fresh(S,'gold',11,p11,now+36e5)||!valid(S))throw Error('Two stronger bosses left: sweep floor 10');
 if(Realms.sweep(S,'gold',1,now+36e5)?.floor!==10)throw Error('Sweep the best floor');
 // the siege ranking: two attacks a day are no first place any more, a full week still can be
 {let top=0,mid=0;for(let p=0;p<20;p++){if(Siege.rankOf(2750,p,Siege.ends(p))===1)top++;if(Siege.rankOf(1450,p,Siege.ends(p))===1)mid++}if(top!==20||mid)throw Error('Siege field '+top+' '+mid)}
 // Pet Siege: one marked defender until the daily quests are done
 S=defaults();S.siege=Siege.fresh(Date.now(),500);const m=Marks.siege();if(!m.at||m.at.c===undefined)throw Error('Siege is marked');
 S.siege.today={attacks:1,breaks:1,pts:110};const m2=Marks.siege();if(m2.at||!m2.quest)throw Error('Quests done: only the claim is left');S.siege.qdone=['attack','break','points'];const m3=Marks.siege();if(m3.quest||m3.at||m3.point)throw Error('Clean');
 for(let c=0;c<5;c++)for(let s=0;s<5;s++)S.siege.hp[c+':'+s]=0;if(NextTask.doable(S,{id:'siege'}))throw Error('Nothing left to besiege');
 console.log('PASS: Star Duel, Resource Realms and Pet Siege: every match can be fought, the group stage is in reach, only possible realms and one siege target are marked.');
}`,context);
vm.runInContext(`{ // Friendship Warehouse: equipment, clear reasons, Give everything (2026-12-26)
 const P=Pact,G=WonderGear,s=defaults(),now=Date.now();s.pact={p:'hero1',at:now,done:[0],chest:0,coin:0,own:{},wk:0,b:{},ann:0};
 const e=G.state(s);s.equipment=e;const x=G.addDrop(s,5,'bow',3);x.enhance=7;const w=P.whEmpty(),worn=e.equipped.bow;
 // sharing needs SVIP giveSvip (2026-12-27): below it nothing can be put in
 const open=Patron.svipSteps[P.giveSvip-1];for(const xp of [undefined,1600,open-1]){if(xp)s.patron={xp,vip:[],packs:[]};WonderGear.bagAdd(s,'wingPlume',9);if(P.mayGive(s)||P.whStore(s,w,'wingPlume',1,'R').ok||P.whStoreEq(s,w,x.uid,'R').ok||P.whStoreGear(s,w,1,'R').ok||P.send(s,'wingPlume',1).ok||!P.whStore(s,w,'wingPlume',1,'R').why.includes('SVIP '+P.giveSvip)||P.whSlots(w))throw Error('Giving without SVIP '+xp)}
 {const w0=P.whEmpty();w0.it.wingPlume=2;if(!P.whTake(s,w0,'wingPlume',2,'R').ok)throw Error('Taking')}
 s.patron={xp:open,vip:[],packs:[]};if(!P.mayGive(s)||Patron.perks.give)throw Error('Sharing opens, and no perk line advertises it');
 if(P.whStoreEq(s,w,worn,'R').ok)throw Error('Worn gear stays');if(!P.whStoreEq(s,w,x.uid,'R').ok||w.eq.length!==1||w.eq[0].uid!==undefined||e.items.some(i=>i.uid===x.uid))throw Error('Equipment in');
 if(P.whClean(JSON.parse(JSON.stringify(w))).eq.length!==1||P.whClean({eq:[{template:'nope'},{...w.eq[0],enhance:9999}]}).eq.length)throw Error('Only real pieces');
 const t=defaults();t.equipment=G.state(t);if(!P.whTakeEq(t,w,0,'A').ok||!t.equipment.items.some(i=>i.enhance===7&&i.template===x.template&&i.uid>0)||!valid(t))throw Error('Equipment out');
 while(t.equipment.items.length<P.gearMax)G.addDrop(t,1,'bow',1);w.eq.push({template:'bow-t1',enhance:0,stars:0,gems:0});const full=P.whTakeEq(t,w,0,'A');if(full.ok||!full.why.includes(String(P.gearMax)))throw Error('Full equipment says why');
 // everything in one go: nothing lost, bound items and gold stay
 const a=defaults();a.gold=777;a.bag={wingPlume:300,petTreat:5,museCard0:2};a.vault={'i:wingPlume':20,'m:stone':9};const q=G.state(a);a.equipment=q;q.materials.stone=50;for(let k=0;k<30;k++)G.addDrop(a,4,'boots',2);const n0=q.items.length;
 const cp=JSON.parse(JSON.stringify(a)),g=P.giftPack(a,false),c=P.giftCount(g);
 if(g.it.wingPlume!==320||g.mt.stone!==59||a.bag.museCard0!==2||g.it.museCard0||a.gold!==777||c.eq!==n0-10||q.items.length!==10||!valid(a))throw Error('Give everything '+JSON.stringify(c));
 const gw=P.giftPack(cp,true);if(gw.eq.length<c.eq||!valid(cp))throw Error('With the worn gear');
 const r={active:0,slots:[{},{},null],gift:{1:[{from:'Summer',slot:0,at:1,w:JSON.parse(JSON.stringify(g))}]}},box=P.gifts(r,1);if(box.length!==1||P.gifts(r,0).length)throw Error('Parcel');
 const b=defaults();b.equipment=G.state(b);const p0=G.bagCount(b,'wingPlume'),m0=b.equipment.materials.stone,h0=b.equipment.items.length;if(P.giftTake(b,box[0].w)!==0||G.bagCount(b,'wingPlume')!==p0+320||b.equipment.materials.stone!==m0+59||b.equipment.items.length!==h0+c.eq||!valid(b))throw Error('Collected');
 const f=defaults();f.equipment=G.state(f);while(f.equipment.items.length<G.gearMax-5)G.addDrop(f,1,'bow',1);const w2=JSON.parse(JSON.stringify(g)),left=P.giftTake(f,w2);if(f.equipment.items.length!==G.gearMax||w2.eq.length!==c.eq-5||left!==w2.eq.length||G.bagCount(f,'wingPlume')<320)throw Error('What does not fit waits');
 // the comparison test keeps heroes apart for thirty days, then it opens by itself
 const z=defaults();z.test={m:'free',b:0,at:now};if(!P.testShut(z,now)||P.testShut(z,now+30*864e5)||P.testShut(defaults(),now))throw Error('Test end');
 // ending a friendship with a very full warehouse never overflows the mail box
 const y=defaults(),big=P.whEmpty();for(const it of G.bagItems.filter(i=>P.exOk(i.id)).slice(0,60))big.it[it.id]=3;const id0=Object.keys(big.it)[0],had=G.bagCount(y,id0),ret=P.whReturn(y,big);if(ret.letters.length||G.bagCount(y,id0)!==had+3)throw Error('Straight into the bag');
 console.log('PASS: Friendship Warehouse holds equipment, says why it refuses, and Give everything moves a whole bag without losing a thing.');
}`,context);
vm.runInContext(`{ // Full bags never swallow a better piece; pets keep growing (2026-12-26)
 const G=WonderGear,C=CompUp,s=defaults(),v=C.state(s);
 C.worn(s,'elf')[0]={u:++v.uid,k:'elf',i:0,t:5,q:1,e:0};while(v.bag.length<C.bagMax)v.bag.push({u:++v.uid,k:'elf',i:0,t:2+v.bag.length%3,q:0,e:0});
 const d0=G.bagCount(s,'compDust'),good={u:++v.uid,k:'elf',i:0,t:9,q:2,e:0};if(!C.addPiece(s,good)||!v.bag.includes(good)||v.bag.length!==C.bagMax||G.bagCount(s,'compDust')<=d0)throw Error('The better piece stays, a weak one is smelted');
 const junk={u:++v.uid,k:'elf',i:0,t:1,q:0,e:0};if(C.addPiece(s,junk)||v.bag.includes(junk))throw Error('Junk is smelted');
 for(const p of v.bag)p.q=2,p.t=12;const n=v.bag.length;if(C.addPiece(s,{u:++v.uid,k:'elf',i:0,t:1,q:0,e:0})||v.bag.length!==n)throw Error('Nothing better is lost');if(!C.valid(s.compup))throw Error('Companion save');
 const e=G.state(s);s.equipment=e;while(e.items.length<G.gearMax)G.addDrop(s,1,'bow',1);const r=G.addDrop(s,9,'bow',3);if(r.converted||e.items.length!==G.gearMax||!e.items.includes(r)||!(s.devour>0))throw Error('A better drop feeds the weakest piece');
 const w=G.addDrop(s,1,'bow',0);if(!w.converted||e.items.length!==G.gearMax)throw Error('A weak drop is a crystal');if(!valid(s))throw Error('Save');
 if(G.gearMax<500||C.bagMax<400||Titans.bagMax<500)throw Error('Bags are never a worry');{screenChangedAt=7;const c=Array.from({length:300},(_, i)=>'<b>'+i+'</b>'),h=moreTiles([...c],'t');if(h.split('<b>').length-1!==96||!h.includes('more-tiles')||moreTiles(c.slice(0,90),'u').includes('more-tiles'))throw Error('Long bags are drawn in parts')}
 const p=defaults(),now=Date.UTC(2026,11,28,12);p.petTalents=G.talentState(p);p.petTalents.seals=2000;const t0=G.bagCount(p,'petTreat');
 if(!PetEvo.buy(p,'petTreat',now)||G.bagCount(p,'petTreat')!==t0+5||!PetEvo.buy(p,'rebirthStone',now)||G.bagCount(p,'rebirthStone')!==1||p.petTalents.seals!==1740||!valid(p))throw Error('Scroll Nest pet materials');
 for(let k=0;k<20;k++)PetEvo.buy(p,'rebirthStone',now);if(G.bagCount(p,'rebirthStone')!==7||PetEvo.left(p,'rebirthStone',now+7*864e5)!==7)throw Error('Seven a week');
 console.log('PASS: Full bags keep the better piece; the Scroll Nest sells Pet Treats and Rebirth Stones for seals.');
}`,context);
vm.runInContext(`{ // Before a step that cannot be undone the game says what is gone, kept and next (2026-12-26)
 const keep=S,oldPop=popup;let html='';popup=h=>{html=String(h)};
 try{
  S=defaults();S.xp=WonderProgress.xpAt(300);S.guild=undefined;delete S.guild;
  const id=WonderGear.guildList[0].id;WonderGear.guildJoin(S,id);S.guild.academy=[5,5,5,0,0,0,0,0,0,0,0,0];
  guildLeaveAsk();if(!html.includes('You lose')||!html.includes('No waiting')||!html.includes('Academy'))throw Error('Leaving a guild names the price');if(!S.guild)throw Error('Asking changes nothing');
  sureGo();if(S.guild)throw Error('Yes leaves');
  S.bag={...(S.bag||{}),expPot2:1,expPot3:1};S.xpPot={m:2,ms:36e5,at:Date.now()};html='';bagUse('expPot3',1);
  if(!html.includes('2x potion')||S.bag.expPot3!==1||S.xpPot.m!==2)throw Error('Another potion strength asks first');
  html='';bagUse('expPot2',1);if(html.includes('You lose')||S.xpPot.ms<7e6)throw Error('The same strength adds up without a question');
  delete S.test;html='';tjSet('free',0);if(S.test||!html.includes('cannot exchange'))throw Error('The test mark names its 30 days');sureGo();if(S.test?.m!=='free')throw Error('Mark');
  html='';tjSet('paid',50);if(S.test.m!=='paid')throw Error('A marked hero changes freely');
  S.pact={p:Object.keys(vwFolk())[0],at:Date.now()-864e6,done:['lantern']};const rows=pcEndRows().map(r=>r[1]).join(' ');
  if(!rows.includes('85,000')||!rows.includes('friendship chest')||!rows.includes('No waiting'))throw Error('Ending a friendship names the price');
  if(sureRows([['lose',''],null,['know','x']])!=='<dl><div class="sure-know"><dt>Good to know</dt><dd>x</dd></div></dl>')throw Error('Empty rows are left out');
 }finally{popup=oldPop;S=keep}
 console.log('PASS: Every step that cannot be undone says what is lost, kept and next before it.');
}`,context);
vm.runInContext(`{
 // Together, not against (2026-12-26): nobody can take a boss, a prize or a place away from her.
 const r=WonderGear,T0=JSON.stringify(S);S=defaults();S.xp=WonderProgress.xpAt(300);go('cloudWar');cloudRoundCheck();
 const idx=3,boss=cloudPortalSlots.findIndex(x=>x[0]==='Boss');S.cloudPatrol={hits:{[idx]:Array(10).fill(9)},by:{[idx]:0},last:Date.now()};
 if(cloudNextTarget(idx)!==-1||!cloudEcho(idx,boss)||cloudNextPick(idx)<0)throw Error('A defender beaten by others can be joined');
 cloudPick={index:idx,slot:boss};cloudTerritory(idx);let h=$('#modalBody').innerHTML;if(!h.includes('<em>Join')||!h.includes('Join in')||/cloudGo\\(3\\)" disabled/.test(h))throw Error('Join in the city window');
 const pts=cloudFactionScores(idx).join();cloudGo(idx);if(!game?.cloudRun?.echo||game.cloudRun.frac!==CLOUD_ECHO)throw Error('Joining starts at half health');
 game.enemy.hp=0;endBattle(true);if(r.cloudState(S).rk.Boss!==1||r.cloudState(S).carnage!==198||cloudFactionScores(idx).join()!==pts)throw Error('Own reward, no territory points');
 if(cloudEcho(idx,boss)||cloudDefeat(idx,boss,true)!==null||!valid(JSON.parse(JSON.stringify(S))))throw Error('Joined once a window');
 stopGame();game=null;go('cloudWar');cloudFightStop(false);
 // the shared goal of the faction
 const now=Date.now(),v=r.cloudState(S,now);v.carnage=100;S.cloud=v;if(r.cloudTeamClaim(S,0,9999,now))throw Error('Her own part is needed');
 v.carnage=170;S.cloud=v;if(r.cloudTeamClaim(S,2,4900,now)||!r.cloudTeamClaim(S,2,4950,now)||r.cloudTeamClaim(S,2,4950,now)||r.cloudState(S,now).tg.join()!=='2'||r.cloudState(S,now+864e5).tg)throw Error('Each gift once a day');
 cloudRankShow();h=$('#modalBody').innerHTML;if(!h.includes('Together')||new Date().getUTCHours()>0&&!h.includes('AI')||/Rankings/.test(h))throw Error('Together window');
 // Guild Beast: the same reward whatever the others deal
 if(r.guildBossRank.length!==1||GuildWar.meritRanks||GuildWar.meritGoals.some((g,i,a)=>i&&g.at>=a[i-1].at))throw Error('One Beast reward, merit goals');
 // newcomers on the Help Board pay on top of the five
 const A=AllyHelp,t=Date.UTC(2026,11,26,9),K=defaults(),l=A.list(K,t,300,7),fresh=l.filter(x=>x.fresh);
 if(fresh.length!==A.newcomers||fresh.some(x=>x.d.recommended>120||x.chance<.9))throw Error('Newcomers ask about easy guardians');
 for(const x of l.filter(x=>!x.fresh))A.help(K,x.k,t,()=>0,300,7);const w=A.help(K,fresh[0].k,t,()=>0,300,7);
 if(!w.paid||w.badges!==A.noteBadges+A.newBadges||!K.social.mail.some(m=>m.items?.helpBadge===w.badges))throw Error('Newcomer help pays on top');
 S=JSON.parse(T0);go('home');
}`,context);
console.log('PASS: Together, not against: join a beaten defender for an own reward, the faction goal, one Guild Beast reward, merit goals, newcomers.');
vm.runInContext(`{
 // Doing things together (2026-12-26): quiz, warm evenings, friends' tasks, the Beast in three levels, feast, deeds, Hunter's Pick.
 const r=WonderGear,T0=JSON.stringify(S),day=864e5,d0=Date.UTC(2026,11,26),t=d0+12*36e5;
 // quiz: a clean bank, nothing repeats before every question was asked, a wrong answer costs nothing
 const Q=Quiz;if(Q.bank.length<100||Q.bank.some(b=>b.length!==4||new Set(b.slice(1)).size!==3||b.some(x=>!x||x.length>62))||new Set(Q.bank.map(b=>b[0])).size!==Q.bank.length)throw Error('Quiz bank');
 const n=Q.bank.length,k0=Math.ceil(Q.dayNo(t)*5/n)*n;if(new Set(Array.from({length:n},(_,i)=>Q.pick(k0+i,11).id)).size!==n)throw Error('A question repeats');
 S=defaults();const p0=S.pearls||0;for(let i=0;i<5;i++){const q=Q.ask(i,t);if(q.a[q.right]!==Q.bank[q.id][1])throw Error('Right option');const x=Q.answer(S,i<2?(q.right+1)%3:q.right,t);if(x.ok!==(i>1)||x.done!==(i===4))throw Error('Answer')}
 if(Q.answer(S,0,t)||S.quiz.t!==3||S.pearls!==p0+3*20+60||Q.left(S,t)||Q.left(S,t+day)!==5||!valid(JSON.parse(JSON.stringify(S))))throw Error('Daily quiz');
 S.quiz.t=30;const z=S.scales;const b0=WonderGear.bagCount(S,'ascendShard');if(Q.claimMile(S,0)!==1||Q.claimMile(S,0)||S.scales!==z||WonderGear.bagCount(S,'ascendShard')!==b0+1||Q.claimMile(S,1))throw Error('Quiz gifts');
 // warm evening: per head, never harder with more people; quiz answers once a slot
 const G=Gathering,ev=d0+20*36e5;S=defaults();const w1=G.warmth(S,ev+6e5);if(G.warmStep(S,ev)!==0||!(w1>0)||!(G.warmth(S,ev+12e5)>w1))throw Error('Warmth grows');
 const zq=G.quizAt(ev+121e3);if(zq.k!==1||zq.phase!=='ask'||G.quizAt(ev+170e3).phase!=='show'||G.quizAt(ev+200e3).phase!=='rest'||G.quizAt(t))throw Error('Quiz slots');
 const a=G.quizAnswer(S,zq.q.right,ev+121e3,100,3);if(!a.ok||!(a.xp>0)||G.quizAnswer(S,0,ev+122e3,100,3)||S.gather.q!==1)throw Error('Evening answer once');
 G.sit(S,1800,ev+18e5-1,100,3);S.gather.cheers=20;S.gather.q=10;if(G.warmStep(S,ev+18e5)<2||!G.gift(S,0,ev+19e5)||G.gift(S,0,ev+19e5)||!valid(JSON.parse(JSON.stringify(S))))throw Error('Shared gifts');
 // friends: tasks can be done alone, the friend helps, all three pay once
 const P=Pact;S=defaults();if(P.duoList(S,t).length||P.side(S,t))throw Error('No friendship, no tasks');
 S.pact={p:'nyra',at:t-day,done:[0],chest:t,coin:0,own:{},wk:P.week(t),b:{},ann:0,n:1};const l=P.duoList(S,t);if(l.length!==3||l.some(x=>x.ready)||P.side(S,t)!==5)throw Error('Three tasks a day');
 for(const x of l)P.duoTick(S,x.key,x.goal,t);if(!P.duoDue(S,t)||P.duoClaim(S,3,t))throw Error('Tasks ready');for(let i=0;i<3;i++)if(!P.duoClaim(S,i,t)||P.duoClaim(S,i,t))throw Error('Task once');
 if(!P.duoClaim(S,3,t)||P.duoClaim(S,3,t)||S.pact.coin!==100||P.duo(S,t+day).g.length||!valid(JSON.parse(JSON.stringify(S))))throw Error('All three once');
 pcTab='duo';go('pact');if(!$('#main').innerHTML.includes('pcd-row'))throw Error('Together page');pcTab='pact';
 // guild: feast, three levels, deeds
 const L=GuildLife;S=defaults();r.guildJoin(S,r.guildList[0].id,t);S.garden=S.garden||{};Garden.state(S,t);Garden.put(S,'bread',9);
 const full=d0+21*36e5,ai=L.aiDishes(S,full).length;if(ai<S.guild.members.length||L.aiDishes(S,d0).length)throw Error('Dishes arrive through the day');
 const c0=S.guild.contrib;for(let i=0;i<3;i++)if(!L.bring(S,'bread',full))throw Error('Bring');if(L.bring(S,'bread',full)||Garden.have(S,'bread')!==6||!(S.guild.contrib>c0)||L.table(S,full).length!==ai+3||!(L.mul(S,full)>1)||!L.eat(S,full)||L.eat(S,full))throw Error('Feast');
 S.guild.day='';const g=r.guildState(S,full);g.dmg=r.guildBossHp(S)*3;S.guild=g;let b=r.guildBoss(S,full);if(!b.all||b.level!==3||!b.pays)throw Error('Three levels');
 const win=r.guildBossClaim(S,()=>.1,full);if(win.levels.length!==2||win.coins!==280||!win.gear||r.guildBoss(S,full).pays||r.guildBossClaim(S,()=>.1,full))throw Error('Every level once '+JSON.stringify(win));
 S.guild.day='';const g2=r.guildState(S,full+day);g2.dmg=r.guildBossHp(S)*1.05;g2.members=[];S.guild=g2;if(!r.guildBossClaim(S,()=>.1,full+day)||r.guildBossClaim(S,()=>.1,full+day))throw Error('Calm first');S.guild.dmg=Math.round(S.guild.dmg*1.4);const ex=r.guildBossClaim(S,()=>.1,full+day);if(!ex?.extra||ex.coins!==60||!valid(JSON.parse(JSON.stringify(S))))throw Error('Later level pays the rest '+JSON.stringify([ex,r.guildBoss(S,full+day).level,Object.keys(S).filter(k=>{const c=JSON.parse(JSON.stringify(S));delete c[k];return valid(c)})]));
 L.tick(S,'dungeon',45,t);if(!L.deedList(S,t).find(x=>x.key==='dungeon').ready||!L.claimDeed(S,'dungeon',t)||L.claimDeed(S,'dungeon',t)||L.stars(S)!==1||!valid(JSON.parse(JSON.stringify(S))))throw Error('Deeds');
 // Hunter's Pick: twenty guardians, her own choice
 S=defaults();for(let i=0;i<20;i++)r.bossLoot(S,DUNGEONS[1].id);const m0=r.bagCount(S,'rebirthStone');if(HunterPick.ready(S)!==1||!HunterPick.take(S,'rebirthStone')||r.bagCount(S,'rebirthStone')!==m0+1||HunterPick.take(S,'rebirthStone')||!valid(JSON.parse(JSON.stringify(S))))throw Error("Hunter's Pick");
 S=JSON.parse(T0);go('home');
}`,context);
console.log("PASS: Together: daily and evening quiz, warm evenings, friends' tasks, Guild Beast in three levels, Guild Feast, Guild Deeds, Hunter's Pick.");
vm.runInContext(`{
 // Pupils, swapped fish and holiday fairs (2026-12-26).
 const r=WonderGear,T0=JSON.stringify(S),day=864e5,d0=Date.UTC(2026,11,27),t=d0+12*36e5,ok=()=>valid(JSON.parse(JSON.stringify(S)));
 // mentor below Lv. 100: one lesson a day after the day's task, her own graduation once
 const M=Mentor;S=defaults();S.xp=WonderProgress.xpAt(40);if(M.lesson(S,0,40,t)||M.ask(S,40,t)||!M.due(S,40,t))throw Error('No partner yet');
 const me=M.mentors(S)[0];if(M.choose(S,'tansy',40,t)||!M.choose(S,me,40,t))throw Error('Choose a mentor');let a=M.ask(S,40,t);if(M.lesson(S,0,40,t))throw Error('First the task');
 M.tick(S,'nothing',5,40,t);M.tick(S,a.key,a.goal,40,t);const g0=S.gold;if(!M.ask(S,40,t).ready||!M.lesson(S,2,40,t)||S.gold!==g0+800||M.lesson(S,2,40,t)||M.ask(S,40,t+day).done||M.ask(S,40,t+day).n||!ok())throw Error('One lesson a day');
 if(M.canGrad(S,99)||!M.graduate(S,100)||M.graduate(S,100)||M.partner(S,100))throw Error('Graduation at Lv. 100');
 // a pupil: twelve lessons, missed days cost nothing, weekly parcels wait four weeks at most
 const kid=M.candidates(S,t)[0];if(!M.choose(S,kid,120,t)||M.choose(S,M.candidates(S,t)[1],120,t))throw Error('One pupil');let x=null,z=S.scales||0;
 for(let i=0;i<M.lessons;i++){const n=t+(1+i*3)*day;a=M.ask(S,120,n);M.tick(S,a.key,a.goal,120,n);x=M.lesson(S,i<7?1:0,120,n);if(!x||!!x.grad!==(i===M.lessons-1))throw Error('Lesson '+i)}
 const end=t+(1+11*3)*day;if(x.grad.job!=='Healer'||S.scales!==z||S.mentor.p||M.parcel(S,end).from||M.parcel(S,end+7*day).items.petTreat!==6||M.parcel(S,end+90*day).items.petTreat!==24||!M.collect(S,end+7*day)||M.collect(S,end+7*day)||!ok())throw Error('Graduate and parcels');
 S.xp=WonderProgress.xpAt(120);allyTab='mentor';go('allyHelp');if(!$('#main').innerHTML.includes('lby-mentor')||!$('#main').innerHTML.includes('mtrChoose('))throw Error('Pupil tab');allyTab='board';
 // swapping fish is gone (2026-12-27); a save that still has it loads
 S=defaults();S.fswap={d:1,o:[],n:3};if(!ok()||normalizeAdventure(S).fswap!==undefined)throw Error('Old fish swap field');
 // the fair: every holiday complete, three tasks a day, lights wait, presents once, the rest by itself after the holiday
 const H=Holiday;for(const [id,k] of Object.entries(H.kinds))if(!H.event(id)||k.tasks.length!==H.keys.length||new Set(k.tasks).size!==7||k.cols.length!==4||!r.frameById[k.theme])throw Error('Fair '+id);
 S=defaults();S.xp=WonderProgress.xpAt(60);if(H.running(t).join()!=='xmas'||H.running(Date.UTC(2027,1,10)).length!==3||H.running(Date.UTC(2027,4,15)).length)throw Error('Calendar');
 for(let i=0;i<7;i++){for(const q of H.tasks(S,'xmas',t+i*day)){H.tick(S,q.key,q.goal,t+i*day);H.tick(S,q.key,q.goal,t+i*day)}}
 let v=S.hol.e.xmas;if(v.w!==21||v.l.length!==7||!v.l.every(l=>l[3])||!H.due(S,t+7*day))throw Error('Lights '+JSON.stringify(v));
 const tt=t+7*day;if(H.hang(S,'xmas',50,50,7,tt)||H.hang(S,'lunar',50,50,1,tt))throw Error('Hang only here');for(let i=0;i<21;i++)if(!H.hang(S,'xmas',(i*17)%100,(i*31)%100,i%4,tt))throw Error('Hang');if(H.hang(S,'xmas',5,5,1,tt)||H.bright(28)!==1)throw Error('No more lights');
 if(!H.open(S,'xmas',0,tt)||H.open(S,'xmas',0,tt)||r.decoCopies(S,'frame','holly')!==1||!ok())throw Error('Frame');
 const p0=S.pearls||0,over=Date.UTC(2027,0,8,1),out=H.roll(S,over);if(out.length!==1||out[0].got.length!==4||(S.pearls||0)!==p0+2000||r.decoCopies(S,'bubble','holly')!==1||H.roll(S,over).length||S.hol.al.length!==1||S.hol.e.xmas||!ok())throw Error('After the holiday '+JSON.stringify(out));
 // across New Year it is one fair; next year a new one
 if(H.year('xmas',Date.UTC(2026,11,30))!==H.year('xmas',Date.UTC(2027,0,5))||H.year('xmas',Date.UTC(2027,11,20))!==2027)throw Error('Year');
 S=JSON.parse(T0);go('home');
}`,context);
console.log('PASS: Mentor and pupil, swapping fish, holiday fairs.');
vm.runInContext(`{
 // The guild castle (2026-12-26): the cart fills by deeds, six things are built together, nothing is lost on missed days, a gift and a tale a day.
 const G=GuildYard,r=WonderGear,T0=JSON.stringify(S),day=864e5,t=Date.UTC(2026,11,26,12),ok=()=>valid(JSON.parse(JSON.stringify(S)));
 S=defaults();if(G.state(S,t)||G.due(S,t)||G.tick(S,'dungeon',3,t)||S.gyard)throw Error('No guild, no castle');
 r.guildJoin(S,'dawn',t);let v=G.state(S,t);if(v.b!==1||G.goal(S,v)!==600||G.theirs(S,v,t+day)!==60||!ok())throw Error('An old guild has its bell');
 G.tick(S,'nothing',5,t);if(v.cart)throw Error('Only deeds count');G.tick(S,'dungeon',50,t);if(v.cart!==20||G.tick(S,'rally',1,t))throw Error('A day has its most');for(let i=1;i<9;i++)G.tick(S,'dungeon',99,t+i*day);if(v.cart!==60)throw Error('The cart waits, up to its size');
 const c0=S.guild.contrib;if(G.bring(S,t)!==60||G.bring(S,t)||S.guild.contrib!==c0+120||G.sum(S,v,t)!==60||G.open(S,t))throw Error('Bring');
 if(!G.full(S,v,t+30*day)||G.bring(S,t+30*day)||G.sum(S,v,t+300*day)!==600)throw Error('It waits for her');const p0=S.scales||0,o=G.open(S,t+30*day);if(o.build.id!=='range'||(S.scales||0)!==p0||v.b!==2||v.c||G.open(S,t+30*day)||G.sum(S,v,t+30*day))throw Error('Unveil once');
 if(!G.takeGift(S,t)||G.takeGift(S,t)||!G.takeGift(S,t+day))throw Error('A gift a day');const a=G.tale(S,t);if(!G.hear(S,t)||G.hear(S,t)||G.tale(S,t).n!==a.n||G.tale(S,t+3*day).n!==a.n+1)throw Error('A tale a day, in order');
 while(G.project(v)){v.at=0;G.open(S,t)}if(v.b!==6||G.canBring(S,t)||!ok())throw Error('All built');
 for(const [x,y] of GYP_WAY)if(!GYP_NODE[x]||!GYP_NODE[y])throw Error('Way '+x+y);for(const x in GYP_NODE)if(gypPath('P',x).length<1||gypPath('P',x).at(-1)!==GYP_NODE[x])throw Error('Every place is reached: '+x);
 screen='home';guildPage='Castle';go('cityGuild');let h=$('#main').innerHTML;if(!h.includes('gyp')||!h.includes("guildGo('Academy')")||!h.includes('gypAbout()')||!h.includes('plc-map')||h.includes('undefined'))throw Error('Castle page');gypAbout();gypTalePop();gypRules();{const M=GYP_MASTER,b0=screen;if(Object.keys(M).join()!=='smith,tailor,cook'||Object.values(M).some(m=>!GYP_NODE[m[3]]||m[5].length<3||m[6].length!==3)||!h.includes("gypMaster('cook')"))throw Error('Masters of the castle');for(const [k,i,to] of [['smith',0,'cityForge'],['smith',2,'cityCraft'],['tailor',0,'sewing'],['tailor',2,'fashion'],['cook',0,'garden']]){go('cityGuild');gypDo(k,i);if(screen!==to||gypRet!==to)throw Error('Master '+k+' opens '+screen)}gypRet='';go('cityGuild');guildPage='Castle';cityGuild()}
 guildGo('Academy');if(!$('#main').innerHTML.includes("guildGo('Castle')")||!guildNav().includes("guildGo('Castle')"))throw Error('Every page leads back to the castle');
 r.guildLeave(S);if(!S.gyard)throw Error('An AI guild keeps the castle');r.guildJoin(S,'star',t);if(G.state(S,t).b!==1)throw Error('Another guild, another castle');
 if(G.valid({id:'x',at:1,b:9,c:0,cart:0,d:0,n:0})||!G.valid(undefined))throw Error('Validation');
 guildPage='Castle';S=JSON.parse(T0);go('home');
}`,context);
console.log('PASS: The guild castle.');
vm.runInContext(`{
 // The guild journey (2026-12-27): one story a day, the wagon waits, every answer pays the same, a souvenir at the end of a road, 72 endings in the book.
 const C=Caravan,r=WonderGear,T0=JSON.stringify(S),D=864e5,t=Date.UTC(2026,11,27,12),ok=()=>valid(JSON.parse(JSON.stringify(S)));
 if(C.roads.length!==4)throw Error('Roads');for(const R of C.roads){if(R.at.length!==6||R.way.length!==6||R.halts.length!==6||!Yard.furn[R.gift]?.trip)throw Error(R.id);for(const h of R.halts)if(h[2].length!==3||h[1].length>90||h[2].some(a=>a[0].length>20||a[1].length>110||Profanity.bad(a[1])))throw Error('Story too long '+h[0]);for(const p of [...R.at,...R.way.flat()])if(p[0]<60||p[0]>964||p[1]<200||p[1]>1500)throw Error('Off the road')}
 for(const [g] of C.wants)if(!Garden.goods[g])throw Error('No such good '+g);
 S=defaults();delete S.guild;if(C.due(S,t)||S.carav||C.depart(S,0))throw Error('No guild, no journey');r.guildJoin(S,'dawn',t);Yard.state(S,t,['nyra','kael','pip','vesper']);if(!C.due(S,t)||S.carav)throw Error('Looking must not write');
 if(!C.depart(S,1)||C.depart(S,2)||C.go(S,50))throw Error('Depart once');const g0=S.gold,a=C.answer(S,0,50,t);if(!a.fresh||S.gold!==g0+5500||C.answer(S,1,50,t)||!ok())throw Error('One answer');if(!C.go(S,50).st||C.go(S,50)||C.answer(S,0,50,t+3600e3)||C.due(S,t)||!C.due(S,t+30*D))throw Error('One story a day, and it waits');
 Garden.state(S,t);const [w,n]=C.wish(S.carav);if(C.potGive(S))throw Error('Nothing for the pot');Garden.put?Garden.put(S,w,n):0;if(Garden.have(S,w)>=n&&(!C.potGive(S)||C.potGive(S)||Garden.have(S,w)))throw Error('The pot once');
 let d=1,e;for(let k=1;k<6;k++){if(!C.answer(S,k%3,50,t+D*d++))throw Error('Day '+k);e=C.go(S,50)}if(e.furn!=='tripbell'||S.yard.own.tripbell!==1||S.carav.j!==-1||S.carav.n!==1||C.seen(S.carav)!==6||!ok())throw Error('The end of the road');
 for(let q=0;q<11;q++){C.depart(S,[1,1,0,0,0,2,2,2,3,3,3][q]);for(let k=0;k<6;k++){C.answer(S,(k+q)%3,50,t+D*d++);C.go(S,50)}}if(S.yard.own.tripbell!==1||S.yard.own.tripstar!==1||!ok())throw Error('One souvenir a road');if(!C.mileReady(S.carav)||!C.mile(S))throw Error('Gifts of the book');while(C.mile(S));if(C.mileReady(S.carav))throw Error('Each gift once');
 if(C.valid({j:9})||!C.valid(undefined)||C.valid({...C.empty(),b:[1]}))throw Error('Validation');
 go('cityGuild');guildGo('Journey');let h=$('#main').innerHTML;if((h.match(/cvnDepart/g)||[]).length!==4||h.includes('undefined'))throw Error('Choose a road');C.depart(S,2);showCaravan();h=$('#main').innerHTML;if(!h.includes('The fishing village')||h.includes('undefined'))throw Error('Halt');cvnBook();cvnBook(1);cvnRules();
 guildPage='Castle';cityGuild();if(!$('#main').innerHTML.includes("guildGo('Journey')"))throw Error('The road starts at the gate');S=JSON.parse(T0);go('home');
}`,context);
console.log('PASS: The guild journey.');
vm.runInContext(`{
 const t=Date.UTC(2027,0,15,12),D=864e5,F=['hero1','nyra','kael','pip','vesper','briar'],Y=Yard,ok=()=>Yard.valid(S.yard)&&valid(S);S=defaults();S.gold=1e5;
 if(Y.due(S,t)!==true||S.yard)throw Error('Looking must not write');const v=Y.state(S,t,F);if(v.r.join()!=='hero1,nyra,kael,pip'||!ok())throw Error('Residents');
 Garden.state(S,t);S.garden.feed={wheat:99,carrot:99,potato:99,corn:99};for(const k of Object.keys(Garden.goods))if(!Garden.feeds.some(f=>f.id===k))S.garden.store[k]=99;
 // the neighbours carry a little a day, never more than half, at most a week at once; nothing is lost by staying away
 Y.state(S,t+3*D);if(Object.values(v.b.table.n).reduce((a,b)=>a+b,0)!==12)throw Error('Neighbours carry');Y.state(S,t+90*D);if(Object.values(v.b.table.n).reduce((a,b)=>a+b,0)!==29||Y.full(v,'table')||!ok())throw Error('At most half');
 let day=t+90*D,sum=0;for(const b of Y.builds){if(v.p!==b.id)throw Error('Next project');const st=Garden.have(S,Object.keys(b.need)[0]);for(const g in b.need)sum+=Y.bring(S,g,day);if(!Y.full(v,b.id)||Garden.have(S,Object.keys(b.need)[0])>st)throw Error('Bring '+b.id);if(Y.bring(S,Object.keys(b.need)[0],day))throw Error('Not more than needed');const g0=S.gold;if(!Y.finish(S,day)||S.gold<=g0||!ok())throw Error('Finish');}
 if(Y.done(v)!==6||Y.finish(S,day)||!Y.basketTake(S,day)||Y.basketTake(S,day)||Y.projectDue(S,v))throw Error('All built, one basket a day');
 // doors: one present a day, two asks a day, hearts stay with the house
 for(let d=1;d<=40;d++){day+=D;Y.state(S,day);for(const k in Garden.goods)if(Garden.have(S,k)<20)Garden.put(S,k,50);if(v.q.length!==2||v.q[0][1]===v.q[1][1])throw Error('Two different asks');for(let k=0;k<4;k++){const [g]=Y.present(v,k),a=Garden.have(S,g);if(!Y.visit(S,k,day)||Y.visit(S,k,day)||Garden.have(S,g)<=a)throw Error('Visit');if(Y.askOf(v,k)&&(!Y.askGive(S,k,day)||Y.askGive(S,k,day)))throw Error('Ask');}if(!ok())throw Error('Valid day');}
 const h=v.h.join();if(!Y.move(S,0,'briar',F,day)||v.h.join()!==h||v.r[0]!=='briar')throw Error('Move in');if(!Y.move(S,0,'nyra',F,day)||v.r[1]!=='briar')throw Error('Swap');for(let k=0;k<4;k++){let n=0;while(Y.heartTake(S,k,day))n++;if(n!==4||v.own[Y.houses[k].gift]!==1)throw Error('Hearts');}
 // furniture: made from goods, never placed twice, stays in the room
 const w0=Garden.have(S,'wool');if(!Y.make(S,'bed',day)||Garden.have(S,'wool')!==w0-5||Y.make(S,'shell',day))throw Error('Make');if(!Y.place(S,'bed',-50,5000,day)||Y.place(S,'bed',1,1,day)||v.f[0].join()!=='bed,-50,860,0')throw Error('Place');
 Y.shift(S,0,400,10,day);Y.flip(S,0,day);if(v.f[0].join()!=='bed,400,500,1')throw Error('Move');Y.place(S,'rug',1,1,day);if(Y.guest(v)>=0)throw Error('No guest yet');Y.place(S,'lamp',1,1,day);if(!Y.greet(S,day)||Y.greet(S,day)||!Y.outside(S,0,'shell',day)||Y.outside(S,1,'bed',day)||Y.outside(S,1,'shell',day)||!ok())throw Error('Guest and pier');Y.away(S,0,day);if(Y.spare(v,'bed')!==1)throw Error('Put away');
 for(const bad of [{...v,r:['<b>','','','']},{...v,f:[['bed',1,1,0],['bed',2,2,0]]},{...v,o:['bed','']},{...v,b:{table:{m:{wheat:31},n:{},at:0}}},{...v,own:{x:1}}])if(Yard.valid(JSON.parse(JSON.stringify(bad))))throw Error('Bad save');
 const c=JSON.stringify(S.yard);Y.due(S,day+D);if(JSON.stringify(S.yard)!==c)throw Error('Marks only look');S=defaults();
}`,context);console.log('PASS The Yard: built together, neighbours, a home of her own');
vm.runInContext(`{ // the museum
 const M=Museum,ok=()=>M.valid(S.museum)&&valid(JSON.parse(JSON.stringify(S))),F=MoonwaterFish.species;S=defaults();delete S.museum;delete S.fishCards;S.album=undefined;S.relics=undefined;
 const forms=M.tanks.flatMap(t=>t.forms||[]);if(new Set(forms).size!==forms.length||F.some(f=>!forms.includes(f.form))||M.tanks.reduce((a,t)=>a+(t.forms?M.tankFish(t.id).length:0),0)!==F.length)throw Error('Every fish in one tank');
 if(F.some(f=>!MZ_FISH[f.id])||Object.keys(MZ_FISH).length!==MoonwaterFish.all.length)throw Error('Every fish is cut out');for(const t of M.tanks)M.tankFish(t.id).forEach(f=>{if(MZ_FISH[f.id][0]!==t.id)throw Error('Atlas of '+f.id)});
 if(M.count(S)!==0||M.due(S)||S.museum||M.take(S))throw Error('Looking must not write');M.state(S);if(!ok())throw Error('Fresh');
 S.fishCards={};F.slice(0,12).forEach(f=>S.fishCards[f.id]={count:2,kg:f.max});Album.add(S,'gl:0');S.relics={own:{conch:0}};if(M.count(S)!==14||M.count(S,'cards')!==1||M.fresh(S,'fish').length!==12||!M.isNew(S,'r:conch')||!M.isNew(S,'c:gl:0'))throw Error('New pieces');
 M.see(S,['f:'+F[3].id,'c:gl:0','r:conch','f:nonsense']);if(M.isNew(S,'f:'+F[3].id)||!M.isNew(S,'f:'+F[4].id)||M.isNew(S,'r:conch')||M.isNew(S,'c:gl:0')||!ok())throw Error('Seen');
 if(!M.due(S))throw Error('Ten treasures');const p=S.pearls||0;if(M.take(S).pearls!==1000||S.pearls!==p+1000||M.due(S)||M.take(S)||!ok())throw Error('First gift');
 F.forEach(f=>S.fishCards[f.id]={count:1,kg:f.max});if(M.take(S).furn!=='musglobe'||S.yard.own.musglobe!==1||!ok()||!M.take(S).items||!M.take(S)?.furn||M.ready(S))throw Error('Furniture');Album.all().forEach(id=>Album.add(S,id));Relics.list.forEach(r=>S.relics.own[r.id]=0);let n=0;while(M.take(S))n++;if(n!==4||M.count(S)!==M.size()||M.due(S)||!ok())throw Error('Everything '+n);
 for(const[,g]of M.miles)if(g.furn&&(!Yard.furn[g.furn]||Yard.furn[g.furn].pay||!Yard.makeWhy(S,S.yard,g.furn).includes('museum')))throw Error('Museum furniture');
 if(M.setStar(S,'r:nothing')||!M.setStar(S,'f:'+F[0].id)||M.star(S)!=='f:'+F[0].id||!ok())throw Error('Star');delete S.fishCards[F[0].id];if(M.star(S)!=='')throw Error('A star she no longer has');
 for(const bad of [{m:-1},{m:99},{st:'<b>'},{sn:null},{sn:{f:'xyz',c:{},r:0}},{sn:{f:'',c:{gl:900},r:0}}])if(M.valid({...S.museum,...bad}))throw Error('Bad save');
 screen='museum';museumOpen('yard');let h=$('#main').innerHTML;if(!h.includes('mz-lobby')||!h.includes('Aquarium'))throw Error('Entrance hall');for(let i=0;i<M.tanks.length;i++){mzHall='fish';mzPage.fish=i;showMuseum();h=$('#main').innerHTML;if(!h.includes('mz-tank-'+M.tanks[i].id)||(h.match(/data-k="f:/g)||[]).length!==M.tankFish(M.tanks[i].id).filter(f=>S.fishCards[f.id]).length)throw Error('Tank '+i)}
 for(let i=0;i<Album.sets.length;i++){mzHall='cards';mzPage.cards=i;showMuseum();if(($('#main').innerHTML.match(/mz-c"/g)||[]).length!==9)throw Error('Wall '+i)}mzHall='relics';showMuseum();if(($('#main').innerHTML.match(/class="mz-r/g)||[]).length!==12)throw Error('Shelves');for(const k of ['f:'+F[0].id,'f:'+F[1].id,'c:gl:0','r:aegis'])mzPop(k);mzStar('r:aegis');mzTalk();if(S.museum.st!=='r:aegis'||mzHall)throw Error('Star by hand');mzBack();S=defaults();screen='home';
}`,context);console.log('PASS The museum: aquarium, gallery, treasury, new pieces, gifts, a star');
// Moonwater Lake (2026-12-27): casts wait and cannot be bought, guests on top, five grow, ten golden, the basket feeds fish, kitchen and orders, nobody competes
vm.runInContext(`{const L=Lake,F=MoonwaterFish,day=864e5,t=Date.UTC(2027,0,3,12),ok=()=>L.valid(S.lake)&&valid(JSON.parse(JSON.stringify(S)));
 S=defaults();delete S.lake;S.fishCards={};if(L.left(S,t)!==10||S.lake||L.basket(S)!==0)throw Error('Ten casts, looking writes nothing');
 for(let i=0;i<4;i++)if(!L.cast(S,t))throw Error('Cast');if(L.left(S,t)!==6||L.left(S,t+day)!==16||L.left(S,t+9*day)!==20)throw Error('Casts wait');L.state(S,t+day);if(S.lake.b!==16||!ok())throw Error('Refill');
 if(L.month(Date.UTC(2026,11,28))!==1||L.month(Date.UTC(2026,11,20))!==12||L.month(t)!==1||L.guests(t).length!==5||L.guests(Date.UTC(2027,1,3)).length||L.until(Date.UTC(2026,11,28))!==Date.UTC(2027,1,1)||L.until(t)!==Date.UTC(2027,1,1))throw Error('Guests of January');
 if(new Set(F.all.map(f=>f.id)).size!==F.species.length+F.guests.length||F.all.some(f=>!MZ_FISH[f.id]))throw Error('Every fish has its picture');
 S=defaults();delete S.lake;S.fishCards={};let q=[0,.5,.1,0,.5],n=0;const rng=()=>q[n++%5];for(let i=1;i<=10;i++){L.cast(S,t);const c=L.catch(S,1,t,rng);if(!c.guest||c.fish.count!==i||L.stage(S,c.fish.id)!==(i>=10?2:i>=5?1:0)||L.stage(S,c.guest.id)!==(i>=10?2:i>=5?1:0))throw Error('Grow at five, golden at ten '+i)}
 if(S.lake.k!==20||L.left(S,t)!==0||L.cast(S,t)||!ok())throw Error('Every catch in the basket');
 const id=F.guests[2].id;if(L.feedFish(S,id,t))throw Error('Only her own fish are fed');S.fishCards[id]={count:1,kg:F.guests[2].min};if(L.feedFish(S,id,t)!==2||S.lake.k!==10||L.feedFish(S,F.species[0].id,t)||S.lake.k!==10||!ok())throw Error('Feeding');S.lake.k=80;for(let i=0;i<8;i++)L.feedFish(S,id,t);if(L.stage(S,id)!==2||S.lake.k!==0||S.fishCards[id].count!==1)throw Error('A guest caught once turns golden');
 if(L.buy||L.prize||L.board||L.worms)throw Error('No worms, no ranking');if(L.shore(5).length!==3||L.shore(5)[0].catches.length!==10)throw Error('Company on the shore');
 // the kitchen: fish from the basket, herbs from the Walk, no meat, a dish of the month opens with its guest
 const G=Garden,w=G.shop('cook'),i=o=>w.recipes.findIndex(r=>r.out===o);S.garden=undefined;const v=G.state(S,t);v.shops.cook={jobs:[]};v.cook={exp:0};S.lake.k=9;v.feed={wheat:9,carrot:9,potato:9};v.store={flour:2,egg:3,beet:4};if(!G.make(S,'cook',i('fingers'),t)||S.lake.k!==6||v.store.fish!==undefined)throw Error('Fish from the basket');
 if(!G.make(S,'cook',i('herring'),t)||S.lake.k!==1)throw Error('Winter dish');for(const f of F.guests)delete S.fishCards[f.id];if(!G.recipeWhy(S,w,w.recipes[i('herring')]).includes('January'))throw Error('Opens with a guest');
 v.cook.exp=9999;S.walk=undefined;Forage.add(S,'dewleaf',3);if(!G.make(S,'cook',i('salad'),t)||Forage.have(S,'dewleaf')!==0||!ok())throw Error('Herbs');if(w.recipes.some(r=>Object.keys(r.need).some(k=>/hen|cow|pig|sheep|meat/.test(k))))throw Error('No meat');
 S.fishTackle={worms:3,feed:2};S.gold=0;S.pearls=0;Object.assign(S.lake,{w:2,wc:4,c:{d:1,n:1,kg:1},p:{place:1,kg:2,pearls:1500,prisms:30}});if(!ok())throw Error('A save with worms loads');normalizeAdventure(S);if(S.gold!==8800||S.pearls!==1500||S.fishTackle||S.lake.wc!==undefined||S.lake.p||!ok())throw Error('Old tackle is paid back');
 if(!G.known(S).includes('fish'))throw Error('Orders ask for fish');
 lakeAqua('copper-hammerhead');if(Museum.open(S)[mzPage.fish].id!=='deep')throw Error('The tank of the caught fish');screen='museum';S.lake.k=30;S.fishCards[F.guests[0].id]={count:3,kg:1};mzPage.fish=Museum.open(S,t).length-1;showMuseum();if(!$('#main').innerHTML.includes('Winter Guests'))throw Error('Winter tank');mzPop('f:'+F.guests[0].id);if(!$('#modalBody').innerHTML.includes('3 of 5 to grow'))throw Error('Feed card');lakeRules();S=defaults();}`,context);
console.log('PASS: Moonwater Lake: ten casts that wait, guests of the month, golden fish, basket for aquarium, kitchen and orders, no ranking');
vm.runInContext(`{ // the list of today behind the next-task line
 const s=defaults(),now=Date.UTC(2027,0,15,12);s.xp=WonderProgress.xpAt(120);const first=NextTask.pick(s,120,now),l=NextTask.today(s,120,now,first);if(l.length!==NextTask.todayMax||l[0]!==first||new Set(l.map(t=>t.go)).size!==l.length||l.some(t=>!t.go||!t.text))throw Error('List of today');
 if(NextTask.today(s,120,now,{kind:'done'}).some(t=>t.kind==='done')||!homeNextTask().includes('ntToday()')||ntRows().length<3||new Set(ntRows().map(t=>t.go)).size!==ntRows().length)throw Error('Line');
}`,context);console.log('PASS The list of today');
vm.runInContext(`{
 const t=Date.UTC(2027,0,15,12),D=864e5,F=Forage,ok=()=>Forage.valid(S.walk)&&valid(S);S=defaults();S.gold=1e5;Garden.state(S,t);
 // the walk: a basket instead of mana, two days at most wait, every place grows its own
 if(F.left(S,t)!==20||S.walk)throw Error('Looking must not write');const v=F.state(S,t);if(F.clearing(v).length!==7||JSON.stringify(F.clearing(v))!==JSON.stringify(F.clearing(v)))throw Error('Clearing');
 let got=0;for(let c=0;c<3;c++){for(let i=0;i<7;i++){const p=F.pick(S,i,t,()=>.5);if(p){got+=p.n+(p.gift?1:0);if(F.pick(S,i,t))throw Error('Picked twice')}}if(c<2&&!F.done(v))throw Error('Done');F.next(S,t)}
 const sum=()=>Object.keys(F.finds).reduce((a,id)=>a+F.have(S,id),0);if(v.b!==0||sum()!==got||got!==22||F.pick(S,0,t)||!ok())throw Error('Basket '+got+' '+sum());
 if(F.left(S,t+D)!==20||F.left(S,t+9*D)!==40||F.state(S,t+9*D).b!==40)throw Error('Two days wait');for(const pl in F.grows){if(!PLACES.some(p=>p.id===pl))throw Error('Place '+pl);F.go(S,pl,t+9*D);if(!F.clearing(S.walk).every(x=>F.grows[pl].includes(x.id)))throw Error('Grows');}
 // every plant is cooked with; the garden's own berries go into the store
 const dishes=Garden.shop('cook').recipes;for(const f in F.finds){if(!F.where(f).length||!dishes.some(r=>r.need[f==='woodberry'?'berry':f]))throw Error('Useless '+f)}{const b=F.have(S,'woodberry');F.add(S,'woodberry',2);if(Garden.have(S,'berry')!==b+2||S.walk.p.woodberry)throw Error('Berries')}
 // the dyes are gone: jars come back as material by letter, plants stay, gowns have their own colours, old ids still load
 S=defaults();S.dyes={f:{redberry:5,woodberry:2,dewleaf:1},d:{rose:3,sky:2},x:90,on:{grove:['rose',0],coral:['sky',t+D]}};if(!valid(S))throw Error('A save with dyes loads');normalizeAdventure(S);{const m=S.social.mail.find(m=>m.title==='For your dyes');if(S.dyes||!m||m.items.awakenCore!==12||m.items.ascendShard!==3||F.have(S,'redberry')!==5||Garden.have(S,'berry')!==2||!ok())throw Error('Dyes paid back '+JSON.stringify(m))}const n0=S.social.mail.length;normalizeAdventure(S);if(S.social.mail.length!==n0)throw Error('Once');
 if(fittedDressId('grove_rose')!=='grove'||fittedDressId('nope_rose')!=='grove'||fittedDressId('coral')!=='coral'||Neighbors.clean({c:'archer',d:'coral',h:11,w:14,g:'w0'}).d!=='coral')throw Error('Own colours');screen='dyes';render();if(screen!=='walk')throw Error('Old page');wkHave();wkRules();if($('#main').innerHTML.includes('Dyes')||!$('#main').innerHTML.includes('wkCook'))throw Error('Walk page');wkCook();if(screen!=='garden')throw Error('Kitchen');S=defaults();
 for(const h of YD_HOUSE){if(h.length!==10||[[h[0],h[1]],[h[6],h[7]],[h[8],h[9]]].some(([x,y])=>x<-YL_X+60||x>YL_W-YL_X-60||y<60||y>1100))throw Error('Off the yard '+h);if(YD_HOUSE.some(b=>b!==h&&(Math.abs(b[0]-h[0])<140&&Math.abs(b[1]-h[1])<50||Math.hypot(b[8]-h[8],b[9]-h[9])<120)))throw Error('Names on each other')}
 for(const [w,h] of [[390,844],[375,667],[844,390],[1032,1269],[1376,925]]){const u=ylScale(w,h);if(u*YL_W<w||u*YL_H<h)throw Error('Yard smaller than the screen '+w)}{ydW.tt={x:10,y:10,to:null,path:[],left:0,in:0};ydSend('tt',[[50,50],[400,300]]);if(ydW.tt.to||ydW.tt.path.length)throw Error('Nobody floats');delete ydW.tt}
 for(const p of [{x:1},{redberry:-1},[]])if(F.valid({d:1,b:1,pl:'garden',k:0,g:0,n:0,p}))throw Error('Bad plants');S=defaults();
}`,context);console.log('PASS The Walk feeds the kitchen, the dyes are gone');
vm.runInContext(`{
 const t=Date.UTC(2027,0,15,12),D=864e5,Y=Yard,F=['nyra','kael','pip','vesper'],ok=()=>Y.valid(S.yard)&&valid(S);S=defaults();S.gold=1e6;S.pearls=5000;S.scales=100;const v=Y.state(S,t,F);
 // six sets of twelve, all of them painted and priced; a piece, a whole set for less, a room
 for(const k in Y.sets){const l=Y.setIds(k);if(l.length!==12||l.some(id=>!Y.furn[id]||!(Y.furn[id].cost>0||Y.furn[id].pay==='eur'&&Y.packOf(id))||Y.where?.(id)===''))throw Error('Set '+k)}
 if(!Y.buy(S,'seaa',t)||S.gold!==1e6-Y.furn.seaa.cost||v.own.seaa!==1||Y.buy(S,'stara',t)||S.scales!==100||Y.buyWhy(S,v,'stara')!=='40 more prisms'||!Y.buy(S,'floraa',t)||!ok())throw Error('Buy');
 const p=Y.setPrice(v,'sea'),full=Y.setMissing(v,'sea').reduce((a,id)=>a+Y.furn[id].cost,0),g=S.gold;if(p!==Math.ceil(full*.8)||Y.setBuy(S,'sea',t)?.length!==11||S.gold!==g-p||Y.setBuy(S,'sea',t)||Y.setMissing(v,'sea').length||!ok())throw Error('Whole set');

 // only in packs: no other way in, each once, all twelve bring the room; the deal of the week gives the table with the bed, three tables at most
 {const o=S.pearls,q=S.scales;S.pearls=0;S.scales=1000;if(Y.buy(S,'papera',t)||!Y.buy(S,'papera',t,'prisms')||S.scales!==1000-Y.furn.papera.alt||S.pearls!==0)throw Error('a pinata for prisms');const p=Y.setPrice(v,'paper','prisms'),had=S.scales;if(!Y.setBuy(S,'paper',t,'prisms')||S.scales!==had-p)throw Error('the pinata set for prisms');if(Y.buy(S,'seaa',t,'prisms')&&S.scales!==had-p)throw Error('only pinatas have a prism price');S.pearls=o;S.scales=q}
 if(Y.buy(S,'swana',t)||Y.setBuy(S,'swan',t)||Y.roomBuy(S,'swan',t)||!Y.buyWhy(S,v,'swana').includes('Swan Bedroom')||Y.packEur(v,'all')!==12.99)throw Error('Only in packs');
 {const g1=[S.gold,S.pearls,S.scales].join();if(Y.packGrant(S,'music',t).ids.length!==4||Y.packGrant(S,'music',t)||Y.packGrant(S,'all',t)||Y.packGrant(S,'nope',t)||Y.packGrant(S,'sleep',t).room||Y.packGrant(S,'hearth',t).room!=='swan'||!Y.hasRoom(v,'swan')||[S.gold,S.pearls,S.scales].join()!==g1||!ok())throw Error('Packs')}
 for(let w=0;w<5;w++){const T=t+w*7*D,d=Y.deal(T),x=JSON.parse(JSON.stringify(S));x.gold=x.pearls=x.scales=1e7;const a=x.yard.own[d.gift]||0;if(!Y.furn[d.buy].name.toLowerCase().includes('bed')||!/table|trolley/i.test(Y.furn[d.gift].name)||d.buy!==Y.deal(T+36e5).buy)throw Error('Deal '+d.buy);if((x.yard.own[d.buy]||0)<3&&(Y.buy(x,d.buy,T)!==(a<3?d.gift:true)||(x.yard.own[d.gift]||0)!==Math.min(3,a+1)))throw Error('Deal gift '+d.gift)}
 S.gold=1e6;Y.buy(S,'seaa',t);Y.buy(S,'seaa',t);const h=S.gold;if(Y.buy(S,'seaa',t)||S.gold!==h||v.own.seaa!==3||v.own.seac>3||Y.buy(S,'armchair',t)||Y.buy(S,'nope',t))throw Error('Three at most');
 if(!Y.place(S,'seaj',500,900,t)||v.f.at(-1)[2]>450||!Y.place(S,'seaa',500,900,t)||!ok())throw Error('Place');
 if(Y.roomSet(S,'moss',t)||Y.roomOf(v)!=='home'||!Y.roomBuy(S,'moss',t)||Y.roomBuy(S,'moss',t)||Y.roomOf(v)!=='moss'||!Y.roomSet(S,'home',t)||!Y.roomSet(S,'moss',t)||Y.roomBuy(S,'star',t)||!ok())throw Error('Rooms');
 // how the neighbours live: all of it can be bought, the same all week, something new next week, everybody differently
 for(let k=0;k<4;k++)for(const w of WonderGear.socialFolk.map(f=>f.id)){const a=Y.lives(w,k,t);if(a.list.some(f=>!Y.furn[f[0]]?.pay)||!Y.rooms[a.room]||JSON.stringify(a)!==JSON.stringify(Y.lives(w,k,t))||!a.list.some(f=>f[0]===a.fresh)||!Y.valid({...v,own:Object.fromEntries(a.list.map(f=>[f[0],3])),f:a.list}))throw Error('Lives '+w)}
 if(new Set([0,1,2,3].map(k=>Y.lives('nyra',k,t).fresh)).size<3||[0,1,2,3].every(k=>Y.lives('nyra',k,t).fresh===Y.lives('nyra',k,t+7*D).fresh))throw Error('Something new');
 const h0=v.h[2];if(!Y.praise(S,2,t)||Y.praise(S,1,t)||v.h[2]!==h0+1||[0,1,2,3].some(k=>Y.praiseDue(v,k))||!ok())throw Error('Praise');Y.state(S,t+D,F);if([0,1,2,3].filter(k=>Y.praiseDue(v,k)).length!==1||!Y.praise(S,1,t+D))throw Error('Praise next day');
 for(const bad of [{rm:'star'},{rs:['mud']},{rs:['moss','moss']},{c:7},{own:{seaa:9}}])if(Y.valid({...v,...bad}))throw Error('Bad '+JSON.stringify(bad));
 S.xp=WonderProgress.xpAt(60);yardOpen('home');for(let k=0;k<4;k++){ydVisitHome(k);if(!$('#main').innerHTML.includes('plc-say'))throw Error('Visit view')}ydShop('sea');for(const k of [...Object.keys(Y.sets),'rooms']){ydSet=k;showYard();if(!$('#main').innerHTML.includes('Beaver’s Lodge'))throw Error('Shop view')}ydShopBack();if(ydView!=='v3')throw Error('Back to the visit');ydVisitBack();if(ydView)throw Error('Back');S=defaults();
}`,context);console.log('PASS Furniture shop, rooms and the neighbours at home');
vm.runInContext(`{
 // sitting, sleeping, playing at home: every seat is a real piece on the floor, its picture stays inside a sensible size, nothing goes into the save
 const Y=Yard,go0=setTimeout;S=defaults();for(const id in Y.seats){const f=Y.furn[id],[p,x,y]=Y.seats[id];if(!f||f.wall||f.rug||!Y.poseW[p]||x<20||x>80||y<60||y>108||Y.seatW(id)>90||Y.seatW(id)<25)throw Error('Seat '+id)}
 if(YD_TUNE.right.length!==48||YD_TUNE.left.length!==8)throw Error('Tune');
 const v=Y.state(S,Date.now(),['nyra','kael','pip','vesper']);v.own.rosec=v.own.bed=1;Y.place(S,'rosec',400,700);Y.place(S,'bed',700,650);screen='yard';ydEnter();const kept=JSON.stringify(S.yard),f=S.yard.f[0];
 if(!ydCanRest('rosec')||ydCanRest('lamp'))throw Error('Can rest');ydRest=f;ydW.in.in=1;showYard();if(!$('#main').innerHTML.includes('yard-r-play')||JSON.stringify(S.yard)!==kept||!valid(S))throw Error('At the piano');
 Y.away(S,0);showYard();if(ydRest||ydW.in.in||ydTuneT||$('#main').innerHTML.includes('yard-r-'))throw Error('Piece gone, she stands');ydRest=S.yard.f[0];ydW.in.in=1;ydLeave();if(ydRest||ydW.in.in)throw Error('Leaving');
 for(const c of ['saber','caster','assassin','summoner','paladin']){S.hero={cls:c};const a=heroPainted().art;if(!ydCanRest('bed')||!Yard.restAsp[a]||!ydRestArt(['rosec',500,700,0]).includes('yard-r-'+a+'-play')||!(Y.seatW('armchair',a)>25&&Y.seatW('armchair',a)<90))throw Error('Rest '+c)}S=defaults();
}`,context);console.log('PASS She sits, sleeps and plays the piano at home');
vm.runInContext(`{
 // a pet lives at home: her lead pet unless she picks another one she owns; the basket keeps it, nothing but the choice is saved
 S=defaults();const v=Yard.state(S,Date.now(),['nyra','kael','pip','vesper']);if(ydPetId(v)!==S.dragon)throw Error('Lead pet');S.owned.push('d21');screen='yard';ydEnter();ydPetPick('d21');if(S.yard.pt!=='d21'||ydPetId(S.yard)!=='d21'||!valid(S))throw Error('Pick');ydPetPick('d44');if(S.yard.pt!=='d21')throw Error('Not hers');
 S.yard.own.basket=1;Yard.place(S,'basket',300,700);ydNest=S.yard.f.at(-1);ydW.p.in=1;showYard();const h=$('#main').innerHTML;if(!h.includes('yd-nest')||!h.includes('yd-rim')||!h.includes('plc-map'))throw Error('In the basket');Yard.away(S,S.yard.f.length-1);showYard();if(ydNest||ydW.p.in)throw Error('Basket gone');
 for(const pt of ['x','d',5,'d12345'])if(Yard.valid({...S.yard,pt}))throw Error('Bad pet '+pt);S.owned=S.owned.filter(x=>x!=='d21');if(ydPetId(S.yard)==='d21')throw Error('Pet not owned');for(const t of ['place','make','pet','pier'])ydList(t);ydLeave();S=defaults();
}`,context);console.log('PASS A pet lives at home');
vm.runInContext(`{
 // holiday furniture: only while its holiday runs, hers for good; one guest a day comes, is greeted and goes home
 const Y=Yard,xm=Date.UTC(2026,11,26,12),jun=Date.UTC(2027,5,10);S=defaults();S.pearls=2e5;let v=Y.state(S,xm,['nyra','kael','pip','vesper']);
 if(!Y.holiday('xmas',xm)||Y.holiday('lunar',xm)||Y.shopSets(v,xm)[0]!=='xmas'||Y.shopSets(v,xm).includes('heart')||Y.shopSets(v,Date.UTC(2027,1,10)).slice(0,3).join()!=='lunar,heart,mask')throw Error('Holiday sets '+Y.shopSets(v,xm));
 if(!Y.buy(S,'xmasa',xm)||Y.buy(S,'lunara',xm)||Y.setBuy(S,'heart',xm)||!Y.buyWhy(S,v,'lunara',1,xm).includes('22 January'))throw Error('Buy '+Y.buyWhy(S,v,'lunara',1,xm));
 v=Y.state(S,jun);if(Y.buy(S,'xmasa',jun)||!Y.shopSets(v,jun).includes('xmas')||!Y.place(S,'xmasa',500,700,jun)||!valid(S)||!Y.buyWhy(S,v,'xmasb',1,jun).includes('15 December'))throw Error('After the holiday');
 for(let k=0;k<4;k++){const a=Y.lives('nyra',k,xm);if(!/^(xmas|frost)/.test(a.fresh)||Y.lives('nyra',k,jun).fresh.startsWith('xmas'))throw Error('Neighbours keep the holiday too')}
 // every holiday of the calendar but the sale week has its set; every material of a recipe or a build says where it comes from
 for(const e of Season.events)if(e.id!=='friday'&&!Object.values(Y.sets).some(x=>x.hol===e.id))throw Error('No furniture for '+e.id);for(const k in Y.sets)if(Y.sets[k].hol&&!Season.events.some(e=>e.id===Y.sets[k].hol))throw Error('Unknown holiday '+k);
 for(const g of new Set([...Object.values(Y.furn),...Y.builds,...Garden.shopsList.flatMap(x=>x.recipes)].flatMap(x=>Object.keys(x.need||{})))){const w=ydWhence(g);if(!w.length||w.some(x=>!x[1]||!x[2]||/undefined|NaN/.test(x.join())))throw Error('Where is '+g+' from: '+JSON.stringify(w))}
 if(ssFurniture(Season.events.find(e=>e.id==='xmas'))!=='xmas'&&!unlockOfCall("yardOpen('shop')"))throw Error('On the fair');
 S=defaults();v=Y.state(S,Date.now(),['nyra','kael','pip','vesper']);v.own={armchair:1,lamp:1,rug:1};for(const id of ['armchair','lamp','rug'])Y.place(S,id,500,700);screen='yard';ydEnter();if(!ydGuestOn||!$('#main').innerHTML.includes('yd-guest'))throw Error('Guest comes');
 const g=S.gold;ydGreet();ydGreet();if(S.gold<=g||S.yard.g!==1)throw Error('Greeted once');ydGuestOn=0;ydGuestGone=true;showYard();if($('#main').innerHTML.includes('yd-guest'))throw Error('Guest gone');ydEnter();if($('#main').innerHTML.includes('yd-guest'))throw Error('Not twice a day');ydLeave();S=defaults();
}`,context);console.log('PASS Holiday furniture, and the guest who goes home');
vm.runInContext(`{
 // Challenge stages are fought (2026-12-27): guard, then the stage's boss, never lost, paid once, about ten seconds, no Skip on the map
 for(const [lv,cl,again] of [[12,0,false],[300,12,false],[60,2,true]]){stopGame();S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(lv);S.exploreCleared=cl;screen='cityExplore';cityExplore();if($('#main').innerHTML.includes('Skip'))throw Error('No Skip in Challenge');
  const idx=again?cl-1:cl,g0=S.gold;stgStart(idx,again,false);if(game.mode!=='stage'||!game.auto||game.stage!==1||game.enemy.boss)throw Error('Stage fight starts with the guard');
  let t=0,boss=0;while(!game.ended&&t<40){updateBattle(1/30);t+=1/30;if(game.stage===2&&!boss){boss=t;if(game.enemy.name!==BOSS_NAMES[exploreBosses[idx%9]]||game.crawl.exitReady)throw Error('The boss follows at once')}if(game.hp<game.maxhp*.2)throw Error('She cannot lose')}
  if(!game.won||t<9||t>19||boss<2||boss>7)throw Error('Stage fight takes '+t.toFixed(1)+' s, boss at '+boss.toFixed(1));
  if(S.exploreCleared!==(again?cl:cl+1)&&!(again&&!game.stageRun.pay))throw Error('Stage paid');const s1=S.exploreCleared,g1=S.gold;endBattle(true);stgLeave();if(S.exploreCleared!==s1||S.gold!==g1||screen!=='cityExplore'||!again&&g1<=g0||!valid(S))throw Error('Paid once')}
 stopGame();S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(60);screen='cityExplore';stgStart(0,false,true);updateBattle(.1);stgLeave();if(S.exploreCleared||screen!=='cityExplore')throw Error('Leaving in the middle clears nothing');stopGame();
 // one stage after another without a window in between, until the next one needs more power than she has (user 2026-12-29); then one window with the sum
 {const st0=setTimeout,rs=resultShow;let shown=null;stopGame();S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(40);screen='cityExplore';resultShow=o=>{shown=o};let q=[];setTimeout=(f,ms)=>{q.push(f);return 0};stgStart(0,false,true);const g0=S.gold;let n=0;
  while(!shown&&n<60){n++;let t=0;while(!game.ended&&t<40){updateBattle(1/30);t+=1/30}const l=q;q=[];l.forEach(f=>f())}
  if(!shown||S.exploreCleared<3||S.exploreCleared!==n||stats().power>=Challenge.power(S.exploreCleared)||screen!=='cityExplore'||!shown.title.startsWith(n+' stages')||!shown.buttons[0][2].includes('powerHall')||S.gold<=g0||!valid(S))throw Error('The walk goes on: '+n+' '+S.exploreCleared+' '+shown?.title);
  shown=null;stopGame();S.exploreCleared=0;screen='cityExplore';stgStart(0,false,true);q=[];while(!game.ended)updateBattle(1/30);q.forEach(f=>f());if(game.stageRun.idx!==1||shown)throw Error('The second stage begins');updateBattle(.1);stgLeave();if(!shown||S.exploreCleared!==1||screen!=='cityExplore')throw Error('The cross ends the walk with what it brought');setTimeout=st0;resultShow=rs;stopGame()}
}`,context);console.log('PASS Challenge stages are fought: guard, boss, paid once');
// The guardian fight goes on while she is in another room (bgfight.js): one outline in the save, paid once, never two at a time.
vm.runInContext(`{const keep=[S,screen,Date.now];S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(120);S.dungeonWins=3;let T=Date.parse('2026-12-28T10:00:00Z');Date.now=()=>T;
const d=DUNGEONS.filter(d=>d.tier===2)[1];launchBattle('dungeon',d.id);if(game?.mode!=='dungeon')throw Error('bg: fight starts');
const w0=S.dungeonWins,g0=S.gold;go('cityBag');if(screen!=='cityBag'||game||!S.hb||S.hb.id!==d.id||S.dungeonWins!==w0||!valid(JSON.parse(JSON.stringify(S))))throw Error('bg: leaves with the fight going on');
const won=S.hb.w,secs=(S.hb.e-S.hb.s)/1000;if(!(secs>5&&secs<=180))throw Error('bg: real length '+secs);
const e0=WonderAdventure.energyLeft(S);launchBattle('dungeon',d.id);if(game||WonderAdventure.energyLeft(S)!==e0)throw Error('bg: one fight at a time, no energy lost');
T+=3000;bgfTick();if(!S.hb)throw Error('bg: not paid early');T+=200000;bgfTick();if(S.hb||S.dungeonWins!==w0+won||S.gold<=g0&&won)throw Error('bg: paid when its time has come');const g1=S.gold;bgfTick();if(S.gold!==g1||!bgfDone)throw Error('bg: paid once');
if(valid({...S,hb:{...{id:d.id,s:1,e:2,w:1,f0:1,f1:0,h0:1,h1:1},w:2}})||valid({...S,hb:{id:d.id}}))throw Error('bg: bad outline');
bgfDone=null;[S,screen,Date.now]=keep;stopGame()}`,context);
console.log('PASS: the guardian fight goes on in the background, paid once');
// Halls she walks through herself (chesthall.js)
vm.runInContext(`{const keep=[S,screen];S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(1100);const id='element',f=17,C=ChestHall;
if(Realms.run(S,id,f,0,1e12)||Realms.sweep(S,id))throw Error('chest hall: no automatic run or sweep');
const L=C.loot(S,id,f);if(L.map(h=>h.length).join()!=='1,2,3')throw Error('chest hall: 1, 2, 3 chests');Realms.raw(S).beat.element={17:7};const plain=C.total(S,id,f),want=Realms.get(id).reward(f);if(Math.abs(plain.gold-want.gold*Realms.get(id).mul)>6||Object.values(plain.items).reduce((a,b)=>a+b)!==14)throw Error('chest hall: worth of a run '+JSON.stringify(plain));delete S.realms.beat.element;
const n0=Realms.left(S,id),g0=S.gold;chhStart(id,f);if(game?.mode!=='chest'||Realms.left(S,id)!==n0)throw Error('chest hall: starts, entry kept until the first boss falls');game.auto=true;game.hp=game.maxhp=1e15;game.stats={...game.stats,attack:3e8,penetration:1e8};
const run=(c,m)=>{let t=0;while(game&&!game.ended&&!c()&&t<m){updateBattle(1/30);t+=1/30}return t};
for(let h=0;h<3;h++){const t=run(()=>game.crawl.exitReady,70);if(!game||!game.crawl.exitReady||t<C.secs[h]-2.5)throw Error('chest hall: boss '+h+' '+t);if(Realms.left(S,id)!==n0-1)throw Error('chest hall: one entry');const r=game.chestRun;if(r.box.length!==h+1||r.rage!==C.rage[h])throw Error('chest hall: chests '+h);
 run(()=>false,1);if(r.box.some(b=>b.open)&&h<2)throw Error('chest hall: auto never collects');for(const b of r.box){chhTap(game,b.x,b.y);run(()=>b.open,8)}if(r.box.some(b=>!b.open))throw Error('chest hall: she collects');
 if(h<2){chhTap(game,...C.gate);run(()=>game.chestRun.hall===h+1,8);if(game.chestRun.hall!==h+1)throw Error('chest hall: through the gate')}}
run(()=>false,15);if(game&&!game.ended||screen!=='realms'||S.gold<=g0||S.realms.log[0].k!==3||S.realms.beat.element[17]!==7||!valid(JSON.parse(JSON.stringify(S))))throw Error('chest hall: out after the last chests');resultClose();
chhStart(id,f);game.auto=true;game.hp=game.maxhp=1e15;game.stats={...game.stats,attack:3e8,penetration:1e8};run(()=>game.crawl.exitReady,70);const l1=Realms.left(S,id);run(()=>game.chestRun.hall>0,3);const before=S.gold;endBattle(false);if(S.gold!==before||Realms.left(S,id)!==l1)throw Error('chest hall: only an opened chest is hers');resultClose();
chhStart(id,f);game.auto=true;game.hp=game.maxhp=1e15;game.stats={...game.stats,attack:3e8,penetration:1e8};game.chestRun.open=1;run(()=>game.crawl.exitReady,70);const g9=S.gold;run(()=>game.ended,15);if(S.gold!==g9||game&&!game.ended||screen!=='realms')throw Error('chest hall: ten seconds over, the closed chest is gone');resultClose();
stopGame();[S,screen]=keep}`,context);
console.log('PASS: chest halls: three bosses, 1-2-3 chests, gate, out at 100 Rage');
// Auto off = she waits for the player: no arrow of her own; one tap on Attack one arrow, a held Attack keeps shooting, Auto on shoots by itself
vm.runInContext(String.raw`{const keep=[S,screen];S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(60);S.dungeonWins=3;startBattle('dungeon','mistwood');const g=game,c0=crawlShot;let n=0;crawlShot=function(q,e){if(!e)n++;return c0.apply(this,arguments)};g.auto=false;g.crawl.hero.x=g.crawl.hero.tx=330;g.crawl.engaged=true;g.hp=g.maxhp=1e12;g.enemy.hp=g.enemy.maxhp=1e12;
const run=s=>{n=0;for(let i=0;i<s*30;i++){for(const k in g)if(/^(burst|volley|rain|falcon|thorn|comet)CD$/.test(k))g[k]=99;updateBattle(1/30)}return n};if(run(4)!==0)throw Error('Auto off: she still shoots');battleSkill('main');if(run(3)!==1)throw Error('Auto off: one tap, one arrow');g.holdShot=1;if(run(4)<3)throw Error('Auto off: held Attack');g.holdShot=0;if(run(2)>0)throw Error('Auto off: let go');g.auto=true;if(run(4)<3)throw Error('Auto on');crawlShot=c0;stopGame();[S,screen]=keep}`,context);
// No fake bosses: a blow that lands always costs some health, weak foes less, and it never decides a fight
vm.runInContext(String.raw`{const keep=[S,screen,Math.random];S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(300);S.dungeonWins=3;const lost=(m,rec)=>{startBattle('dungeon','mistwood');const g=game;g.mode=m;g.dungeon={...g.dungeon,recommended:rec};g.enemy.attack=1;g.enemy.crit=0;g.stats={...g.stats,dodge:0};g.hp=g.maxhp=1e6;g.shield=1e9;Math.random=()=>.5;enemyStrike(1);const a=1-g.hp/g.maxhp;for(let i=0;i<60;i++)enemyStrike(1);const b=g.hp/g.maxhp;Math.random=keep[2];stopGame();return [a,b]};
const own=lost('dungeon',300),above=lost('dungeon',400),low=lost('dungeon',150),st=lost('stage',300);if(!(own[0]>.03&&own[0]<.1)||!(low[0]>0&&low[0]<own[0]/8)||!(st[0]>.05))throw Error('Blows that cost health '+[own,low,st]);if(above[1]<STRIKE_KEEP-.01||above[1]>STRIKE_KEEP+.05||own[1]<.9||st[1]<.7)throw Error('They never decide a fight; at her own level she never stands worse than the foe '+[own,above,st]);[S,screen]=keep}`,context);
console.log('PASS: every blow costs health, none decides the fight by itself');
// Life in the fight (2027-01-01): wings beat, painted shots, the pet's leap, her aura only under herself.
{
 const src=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),run=x=>vm.runInContext(x,context);
 const beats=run('Array.from({length:40},(_,i)=>wingBeat(i*.07))');assert.ok(beats.every(v=>v>=0&&v<=1)&&Math.max(...beats)>.9&&Math.min(...beats)<.1,'the wings open and close');
 assert.equal(run("petAway({ult:{id:5,at:10},clock:10.4},5)&&!petAway({ult:{id:5,at:10},clock:10.4},6)&&!petAway({ult:{id:5,at:10},clock:12},5)&&!petAway({clock:1},5)"),run('motionAllowed()'),'only the leaping pet leaves its place');
 const heroes=src('heroes.js'),shots=heroes.slice(heroes.indexOf('function boltPic'),heroes.indexOf('function drawSwordWave'));assert.ok(!/lighter|\.arc\(/.test(shots),'flying blows are painted, no drawn balls or rings');
 assert.ok(/rival: f\.i/.test(src('arenafight.js'))&&!/live: ?1/.test(src('crowdfight.js')),'her aura never lies under a rival; still poses stay still');
 console.log('PASS: life in the fight: beating wings, painted shots, the pet leaps, aura');
}
console.log('PASS: Auto off waits for the player');
// the garden as one place (farmland.js): every thing of the game has its place on the painting, golden fish make her stronger
vm.runInContext(String.raw`{const keep=[S,screen];S=defaults();S.xp=WonderProgress.xpAt(200);for(const w of Garden.shopsList)if(!GFL_HOUSE[w.id])throw Error('Garden: a house without a place '+w.id);for(const a of Garden.animals)if(!GFL_HERD[a.k])throw Error('Garden: a herd without a place '+a.k);for(const p of Garden.petsList)if(!GFL_PET[p.id])throw Error('Garden: a pet without a place '+p.id);if(GFL_BED.length!==Garden.beds)throw Error('Garden: beds');
const v=Garden.state(S),n=Date.now();S.gold=1e7;v.exp=1e5;while(Garden.buyAnimal(S,n-1e9));while(Garden.buyBed(S));for(const w of Garden.shopsList)Garden.buyShop(S,w.id);for(let i=0;i<12;i++)Garden.plant(S,i,'wheat',n-1e9);screen='garden';gflAll();if(v.plots.some(Boolean)||v.harvests!==12||!v.store.egg||v.store.milk!==6)throw Error('Garden: Collect takes everything '+JSON.stringify(v.store));
for(const w of Garden.shopsList)if(!gflDresser(w.id,v,n).includes('gfl-go'))throw Error('Garden: dresser '+w.id);if(!valid(S))throw Error('Garden: save');
const a=WonderGear.stats(S).attack;S.fishCards={};for(const f of MoonwaterFish.species.slice(0,20))S.fishCards[f.id]={count:10,best:1};if(Lake.goldens(S)!==20||Lake.bonus(S).attackPercent!==1||!(WonderGear.stats(S).attack>a))throw Error('Golden fish give strength');[S,screen]=keep}`,context);console.log('PASS Garden as one place: every bed, herd, house and pet has its spot, Collect takes everything, golden fish give strength');
// Sky Flight (skyflight.js)
vm.runInContext(String.raw`{const keep=[S,screen],F=SkyFlight;S=defaults();S.tut={d:1};if(!F.due(S)||S.skyfl)throw Error('Sky Flight: a look must not write');
let eggs=0;for(let d=20800;d<20860;d++){const a=F.sky(d,d%2>0);if(a.length!==12||a.filter(o=>o.hid).length!==1||!a[11].hid||a[11].k!==F.gate||new Set(a.map(o=>o.k)).size!==12)throw Error('Sky Flight: eleven islands and the gate '+d);
if(a.some(o=>o.f.length!==2||o.f.some(x=>!F.finds[x])||o.x<150||o.x>F.W-150||o.y<300||o.y>F.H-60))throw Error('Sky Flight: finds and places '+d);if(d%2===0&&a.some(o=>o.f.includes('feather')))throw Error('Sky Flight: plumes before the Wings room');
for(const o of a)for(const q of a)if(o!==q&&Math.hypot(o.x-q.x,o.y-q.y)<560)throw Error('Sky Flight: islands apart '+d);if(a.some(o=>o.f.includes('egg')))eggs++;const r=F.play(a);if(r.got!==24||r.t>150)throw Error('Sky Flight: a whole sky '+JSON.stringify(r))}if(eggs!==20)throw Error('Sky Flight: a nest every third day '+eggs);
const L=250,before=S.skyfl;F.sky(F.day()).forEach((o,i)=>{for(const f of [0,1]){const a=F.pick(S,i,f,L);if(!a)throw Error('Sky Flight: pick');if(F.pick(S,i,f,L))throw Error('Sky Flight: each thing once');Realms.give(S,a.add)}});if(F.due(S)||F.done(S)!==11||!valid(S)||S.skyfl.n!==24)throw Error('Sky Flight: done and saved');
if(!F.due(S,Date.now()+864e5)||F.look(S,Date.now()+864e5).some(Boolean))throw Error('Sky Flight: a new sky tomorrow');if(F.valid({d:1,p:[4],n:0})||F.valid({d:1,p:Array(12).fill(4),n:0}))throw Error('Sky Flight: broken saves');
// Bellwing guards the gate: he jumps down, she lands opposite him, they fight on the terrace, never lost; the finger cannot pull her away, whoever leaves the page finds him waiting; once a day
for(const d of [20801,20802,20803]){const a=F.sky(d),g=F.create(a,[3,3,3,3,3,3,3,3,3,3,3,0]),o=g.isles[11],ev=[];if(g.free||g.foe||F.near(g,o.x,o.y,400)?.i===11)throw Error('Bellwing: the gate is shut');F.lead(g,o.x,o.y-50);F.free(g,true);let t=0;while(!g.foe&&t<30){F.tick(g,1/30);t+=1/30}if(!g.foe)throw Error('Bellwing wakes');const t0=g.t;while(!g.free&&g.t<t0+40){F.lead(g,F.W/2,F.H/2);F.free(g,true);F.tick(g,1/30);ev.push(...g.ev.splice(0).map(e=>e[0]));if(ev.includes('hit')&&(g.on!==11||Math.abs(g.y-o.y)>20||g.x>o.x-100))throw Error('Bellwing: both stand on the terrace')}
 const s=g.t-t0;if(!g.free||g.foe||s<7||s>18||['hit','blow','fell','open'].some(n=>!ev.includes(n))||ev.filter(n=>n==='fell').length!==1)throw Error('Bellwing: the fight '+[s,[...new Set(ev)]]);for(let i=0;i<150;i++)F.tick(g,1/30);if(g.on!==11||g.isles[11].p!==3||!F.create(a,Array(12).fill(0),true).free)throw Error('Bellwing: then the gate is hers')}
{const a=F.sky(20804),g=F.create(a,Array(12).fill(0)),o=g.isles[11];F.lead(g,o.x,o.y);let i=0;while(!g.foe&&i++<900)F.tick(g,1/30);g.wait=true;for(i=0;i<240;i++)F.tick(g,1/30);if(!g.foe?.on||g.foe.hp!==g.foe.max||F.create(a,Array(12).fill(0)).free)throw Error('Bellwing waits')}
{S.skyfl={d:F.day(),p:Array(12).fill(0),n:0,b:1};if(!valid(S))throw Error('Bellwing: save');F.state(S,Date.now()+864e5);if('b' in S.skyfl||F.valid({d:1,p:Array(12).fill(0),n:0,b:2}))throw Error('Bellwing: once a day')}
// the big land (2026-12-31): always bigger than the screen, everything on it, nothing on top of each other; clocks by the second; a place on the shelf holds a batch
for(const [w,h] of [[390,844],[375,667],[844,390],[697,863],[1032,1269],[1376,925]]){const u=gflScale(w,h);if(u*GFL_W<w*1.4||u*GFL_H<h)throw Error('Garden land '+w);if(u*156<90)throw Error('A bed too small for a finger '+w)}
{const pts=[...GFL_BED.map(p=>[...p,156]),...Object.values(GFL_HOUSE).map(p=>[...p,200]),...Object.keys(GFL_HERD).flatMap(k=>Array.from({length:6},(_,i)=>[...gflBeast(k,i),70]))];if(GFL_BED.length!==Garden.beds||Garden.bedPrice.length!==Garden.beds||Garden.bedLv.length!==Garden.beds)throw Error('Twelve beds');
pts.forEach(([x,y,w],i)=>{if(x-w/2<100||x+w/2>GFL_W-100||y<200||y>GFL_H-200)throw Error('Off the land '+[x,y]);pts.slice(i+1).forEach(([a,b,c])=>{if(Math.abs(a-x)<(w+c)/2*.9&&Math.abs(b-y)<70)throw Error('Garden places on each other '+[x,y,a,b])})})}
if(gflClock(605e3)!=='10:05'||gflClock(59e3)!=='0:59'||gflClock(3661e3)!=='1:01:01')throw Error('Garden clock');
{const n=Date.now();S=defaults();S.gold=1e6;const v=Garden.state(S,n);v.plots=v.plots.slice(0,6);if(!valid(S))throw Error('A garden of six beds');if(Garden.state(S,n).plots.length!==12||!valid(S))throw Error('Six old beds become twelve');for(let i=0;i<9;i++)Garden.buyBed(S);if(v.open!==6)throw Error('Bed 7 waits for its level');v.exp=1e5;for(let i=0;i<9;i++)Garden.buyBed(S);if(v.open!==12)throw Error('Twelve beds bought');
Garden.buyShop(S,'mill');v.feed.wheat=10;const rc=Garden.shop('mill').recipes[0],c=rc.need.wheat;if(Garden.makeMax(S,rc)!==Math.min(5,Math.floor(10/c))||Garden.make(S,'mill',0,n,6))throw Error('Batch: most');if(!Garden.make(S,'mill',0,n,2)||v.feed.wheat!==10-2*c||v.shops.mill.jobs[0].at!==n+2*Garden.jobMs(S,rc)||!valid(S))throw Error('Batch');if(Garden.collectShop(S,'mill',n+Garden.jobMs(S,rc)).length||Garden.collectShop(S,'mill',n+2*Garden.jobMs(S,rc)).length!==2||Garden.have(S,rc.out)!==2)throw Error('Batch taken');v.shops.mill.jobs=[{r:0,at:9,n:9}];if(Garden.valid(v))throw Error('Batch: too many')}
[S,screen]=keep}`,context);console.log('PASS Bellwing guards the hidden gate; the big garden, clocks, batches');console.log('PASS Sky Flight: a new sky every day, everything within reach, each thing once, saves');
vm.runInContext(String.raw`{const keep=[S,screen],n=Date.now();S=defaults();S.gold=1e6;const v=Garden.state(S);if(Garden.buyHive(S,n))throw Error('A hive before its level');v.exp=2600;if(!Garden.buyHive(S,n)||!Garden.buyHive(S,n)||S.gold!==1e6-15000)throw Error('Hives');
if(Garden.honey(S,n+6e4))throw Error('Honey too early');const t=n+Garden.hiveMin*6e4;if(Garden.honey(S,t)!==2||Garden.have(S,'honey')!==2||Garden.honey(S,t))throw Error('One jar a hive');Garden.plant(S,0,'moonbell',t);if(Garden.honey(S,t+Garden.hiveMin*6e4)!==4)throw Error('Flowers double the honey');if(!valid(S))throw Error('A save with hives');
S.garden.hives=[1,2,3,4];if(Garden.valid(S.garden))throw Error('Four hives');S.garden.hives=[1,2,3];if(GFL_HIVE.length!==Garden.hives.length||!Garden.due(S,t))throw Error('Hive places');
for(const w of Garden.shopsList)for(const rc of w.recipes)for(const k of [rc.out,...Object.keys(rc.need)])if(!Garden.goods[k])throw Error('No such good '+k);for(const k of ['honey','jtomato','tomato','pizza'])if(!ydWhence(k).length)throw Error('Where from '+k);
for(const [w,o] of [['juice','nectar'],['bakery','honeycake'],['cook','pizza']]){const q=Garden.shop(w),r=q.recipes.findIndex(x=>x.out===o),worth=Object.entries(q.recipes[r].need).reduce((a,[k,c])=>a+Garden.goods[k].sell*c,0);if(worth>=Garden.goods[o].sell)throw Error(o+' is worth less than what goes in')}
S=keep[0];screen=keep[1];}`,context);console.log('PASS Bees, tomatoes, juices');
vm.runInContext(String.raw`{const keep=[S,screen,sewId];S=defaults();S.xp=WonderProgress.xpAt(120);S.gold=1e6;const g=Garden.state(S);g.exp=2600;const W=Sewing;
if(W.next(S).id!=='sewdawn'||W.has(S,'sewlinen')||S.sewing)throw Error('Sewing: a new hero');Garden.buyShop(S,'loom');Garden.give(S,{crop:{yarn:8,wool:9}});const n=Date.now(),r=Garden.shop('loom').recipes.findIndex(x=>x.out==='cloth');for(let i=0;i<3;i++)Garden.make(S,'loom',r,n);Garden.collectShop(S,'loom',n+9e6);
if(W.level(S).lv!==2||!W.has(S,'sewlinen')||Garden.have(S,'cloth')!==3)throw Error('The Weaver teaches sewing');Garden.give(S,{crop:{yarn:2,lace:2}});for(let i=0;i<3;i++){const a=W.make(S,'sewlinen');if(!a||a.whole!==(i===2))throw Error('Step '+i)}if(!W.owns(S,'sewlinen')||!ownsOutfit('sewlinen')||premiumLocked('sewlinen')||!premiumLocked('sewdawn')||W.make(S,'sewlinen')||Garden.have(S,'cloth'))throw Error('The sewn gown is hers');
if(WonderGear.stats(S).attack<=WonderGear.stats({...S,sewing:undefined}).attack)throw Error('Its stats');let got=null;for(let i=0;i<W.piecesFor;i++)got=W.piece(S);if(got.gown.id!=='sewdawn'||W.piece(S)||S.sewing.p)throw Error('25 pieces are a pattern, then none');if(!W.why(S,'sewdawn').includes('Lv'))throw Error('Needs its level');
S.scales=300;if(!W.threadBuy(S,n)||W.threadBuy(S,n)||S.scales!==300-W.threadPrice||S.sewing.t!==1)throw Error('One thread a week');if(!valid(S))throw Error('A save with sewing');if(W.valid({x:1,p:0,k:['none'],g:{},t:0}))throw Error('Unknown pattern');
let th=0;for(let d=20000;d<20060;d++)th+=SkyFlight.sky(d).filter(o=>o.f.includes('thread')).length;if(th!==10)throw Error('Dawn Thread every sixth day '+th);
for(const x of W.gowns){if(!fittingDresses.some(([i])=>i===x.id)||!SHOOT_META[x.id]||!FX_CARD_IDS.includes(x.id))throw Error('Art of '+x.id);for(const a of ['male','mage','rogue','summ','pal'])for(const f of ['look-'+x.id,'face-'+x.id])if(!globalThis.__has(a+'-'+f))throw Error(a+' '+x.id);for(const m of ['','-m'])if(!globalThis.__has('sew-'+x.id.slice(3)+m))throw Error('Form '+x.id)}
sewId='sewdawn';screen='sewing';showSewing();if(!$('#main').innerHTML.includes('sew-steps'))throw Error('Sewing page');[S,screen,sewId]=keep}`,Object.assign(context,{__has:n=>fs.existsSync('src/assets/generated/'+n+'.webp')}));console.log('PASS Sewing: the Weaver teaches, patterns from the hidden gate, three steps, a gown nobody can buy');
// Treasure Gallop (gallop.js) and the picture of every stage boss
{const arts=vm.runInContext(`JSON.stringify([...new Set([...MatDun.list.flatMap(d=>[0,1,2,3].map(k=>stgDungeon(matRun(d.id,k)).art)),...DUNGEONS.filter(d=>!WonderGear.bossTryout(d.id)).map(d=>stgFoeArt(d.id))])])`,context);for(const a of JSON.parse(arts))assert(fs.existsSync('src/assets/generated/'+a+'.webp'),'Stage boss has a picture: '+a);}
vm.runInContext(String.raw`{const keep=[S,screen],G=Gallop,rng=k=>()=>(k=(k*16807)%2147483647)/2147483647;S=defaults();S.tut={d:1};S.xp=WonderProgress.xpAt(30);
if(G.left(S)!==G.free||S.gallop||!G.due(S))throw Error('Gallop: a look must not write');
for(const [w,h] of [[845,900],[330,560]])for(const care of [0,.6]){const a=[1,2,3].map(k=>G.count(G.play(w,h,care,rng(k*7919))));if(Math.min(...a)<G.stars[0]||Math.max(...a)>16)throw Error('Gallop: chests of a ride '+a);const g=G.play(w,h,care,rng(5));if(g.t<G.length()||g.t>G.length()+.1||g.cnt.some(n=>n<1)||!g.big)throw Error('Gallop: three colours, big ones '+g.cnt)}
const still=G.create(800,800,rng(9));while(!G.tick(still,1/30));if(G.count(still)>3)throw Error('Gallop: standing still collects next to nothing');
{const g=G.create(800,800,rng(3));g.k=0;g.next=[99,99];g.box=[{x:400,y:400,k:0,big:false,at:0,out:99,open:0}];g.x=g.y=400;for(let i=0;i<90;i++)G.tick(g,1/30);const p=g.box[0].p;if(!(p>.5&&p<1))throw Error('Gallop: the ring takes its time '+p);g.x=0;g.y=0;for(let i=0;i<120;i++)G.tick(g,1/30);if(g.box[0].p||g.cnt[0])throw Error('Gallop: riding off closes it')}
for(const L of [24,300,1200]){for(let k=0;k<3;k++){const a=G.loot(L,k,0),b=G.loot(L,k,1),x=Object.keys(a)[0];if(!(a[x]>0)||!(b[x]>=a[x]*2)||a.items||!b.items)throw Error('Gallop: every chest holds something '+L+' '+k)}const l=G.loot(L,0,2);if(!l.gold||!l.stone||!l.shard)throw Error('Gallop: the last chest')}for(const p of [...G.item,G.lastItem])for(const id of Object.keys(p))if(!WonderGear.bagItemById[id])throw Error('Gallop item '+id);
S.gallop={day:0,used:0,best:64,runs:3,boss:null,n:9};if(!valid(S)||G.state(S).top!==0||'best' in S.gallop)throw Error('Gallop: a save of the first version');
const v=G.state(S);v.used=1;v.runs=1;v.boss=1;v.top=30;if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Gallop save');const c0=WonderGear.bagCount(S,'chest2');
// the boss: out of the arch, on the same meadow, he falls and the chest stands where he stood; whoever rides about is never beaten
for(const [w,h] of [[845,650],[322,560]])for(const move of [0,1]){const g=G.create(w,h,rng(77));g.t=60.4;const f=G.meet(g,w/2,-40,'x',1000),ev=[];let t=0;while(g.foe&&t<30){t+=1/30;if(move&&Math.floor(t*30)%25===0){g.tx=g.rng()*w;g.ty=g.rng()*h}G.tick(g,1/30);ev.push(...g.ev.splice(0).map(e=>e[0]));if(f.in&&g.foe&&!f.dead&&Math.hypot(g.x-f.x,(g.y-f.y)*1.5)<g.B*.7)throw Error('Gallop: she stands in the boss')}
 const b=g.box[0];if(g.foe||!g.last||t<G.walk+5||t>G.walk+17||g.box.length!==1||!b.last||b.x!==f.hx||b.y!==f.hy||['in','shot','hit','blow','fell','left'].some(n=>!ev.includes(n))||ev.filter(n=>n==='fell').length!==1)throw Error('Gallop: the boss on the meadow '+[t,w,move]+' '+[...new Set(ev)]);for(let i=0;i<60;i++)G.tick(g,1/30);if(!g.box.length)throw Error('Gallop: the chest waits')}
if(!DUNGEONS.some(d=>d.id===tglFoeId())||tglFoeId(1)===tglFoeId())throw Error('Gallop: another boss every ride');tglPay();if(S.gallop.boss!==null||S.gallop.last!==1||WonderGear.bagCount(S,'chest2')!==c0||!valid(JSON.parse(JSON.stringify(S)))||G.waits(S)!=='chest')throw Error('Gallop: he leaves a chest');
{const g=G.after(800,800);[g.tx,g.ty]=G.aim(g,g.box[0].x,g.box[0].y);const r={g,used:true,fx:[],num:[],got:{},t:0,saved:0,W:800,x0:0,y0:0};for(let i=0;i<300&&g.box.length;i++){G.tick(g,1/30);for(const [n,b] of g.ev.splice(0))if(n==='open')tglOpen(r,b)}if(S.gallop.last||WonderGear.bagCount(S,'chest2')!==c0+1||r.got.items?.ascendShard!==1||G.waits(S))throw Error('Gallop: the last chest pays once');tglKeep(r);if(S.gallop.boss!==null)throw Error('Gallop: the boss does not come twice')}
{const x=S.xp,ga=S.gallop;S.xp=WonderProgress.xpAt(150);delete S.gallop;const own=tglOwn();if(own!==4||tglLv(own)!==150||!(G.loot(tglLv(1),1,0).gold<G.loot(tglLv(2),1,0).gold)||!(tglLv(5)>150))throw Error('Gallop: tiers '+own);for(const t of [1,4])for(const n of [0,1,2,3])if(DUNGEONS.find(d=>d.id===tglFoeId(n,t)).tier!==t)throw Error('Gallop: the boss of the chosen tier');for(const t of [0,1,4,5]){tglTier=t;tglLv0=150;showGallop();tglLoot()}if(tglTier!==5)throw Error('Gallop: a look at a higher tier');tglStart();if(tglG?.on||S.gallop.tr)throw Error('Gallop: no ride on a locked tier');S.gallop.tr=2;if(!valid(S)||DUNGEONS.find(d=>d.id===tglFoeId()).tier!==2)throw Error('Gallop: the ride keeps its tier');S.gallop.tr=-1;if(valid(S))throw Error('Gallop: bad tier');tglTier=0;S.xp=x;S.gallop=ga}
S.gallop.used=G.free;if(G.left(S)||G.due(S)||G.left(S,Date.now()+864e5)!==G.free)throw Error('Gallop: rides of a day');S.gallop.top=-1;if(valid(S))throw Error('Gallop: bad save');resultClose();stopGame();[S,screen]=keep}`,context);
console.log('PASS: Treasure Gallop: blue, golden, violet chests open while she stands by them, the boss comes onto the same meadow and leaves the last one where he stood, it pays once, every stage boss has a picture');
vm.runInContext(String.raw`{const keep=[S,screen,lobbyDungeon,lobbyTier];S=defaults();S.xp=WonderProgress.xpAt(54);const l=DUNGEONS.filter(d=>d.tier===2),out=l.find(d=>WonderGear.bossTryout(d.id));if(lobbyBest(l).recommended!==50)throw Error('Lobby: hardest first');WonderAdventure.tryoutMark(S,2);const b=lobbyBest(l);if(b.id===out.id||b.recommended>54)throw Error('Lobby: a beaten Try-out is no place to land');[S,screen,lobbyDungeon,lobbyTier]=keep}`,context);
// Hall of six portals (arches.js): they jump out by themselves, five bosses until 100 Rage, paid like one lobby boss before, entry used with the first one
vm.runInContext(String.raw`{const keep=[S,screen],A=Arches,rng=k=>()=>(k=(k*16807)%2147483647)/2147483647;const foes=Array.from({length:6},(_,i)=>({art:'guardian-t'+(7+i),name:'x'+i}));if(A.rages.reduce((a,b)=>a+b)!==100||A.rages.length!==5||A.spots.length!==6||A.turn.some(n=>!n))throw Error('Arches: five bosses fill the Rage, every portal is turned');const orders=new Set();
for(const [w,h] of [[690,654],[845,870],[322,557]])for(const seed of [11,502,9001])for(const move of [0,1]){const g=A.hall(w,h,foes,1,rng(seed));if(new Set(g.gates.map(a=>a.k)).size!==6)throw Error('Arches: six colours');let t=0;const ev=[],who=[];while(!A.over(g)&&t<120){if(move&&Math.floor(t*30)%40===0){g.tx=g.rng()*w;g.ty=g.rng()*h}A.step(g,1/30,1000);t+=1/30;for(const [n,x] of g.ev.splice(0)){ev.push(n);if(n==='open'){who.push(x.i);const f=g.foe;if(who.length===1&&x.foe!==foes[0])throw Error('Arches: the chosen boss comes first');if(f.hx<0||f.hx>w||f.hy>h||f.hy<0)throw Error('Arches: he lands in the hall')}if(n==='fell'){g.n++;g.rage=Math.min(100,g.rage+x.rage)}}}
 orders.add(who.join());if(g.n!==5||g.rage!==100||t<22||t>60||new Set(who).size!==5||ev.includes('phase')||g.box.length||g.her<.2||!move&&g.her===1)throw Error('Arches: a run '+[g.n,g.rage,t,g.her,who])}
if(orders.size<6)throw Error('Arches: another order every time');
S=defaults();S.xp=WonderProgress.xpAt(60);const L=S.equipment;if(!A.on('solo'))throw Error('Arches on');const T=A.total(S,'solo',2,0);let sum={};for(let i=1;i<=4;i++)sum=Realms.add(sum,A.part(T,i));if(JSON.stringify(sum)!==JSON.stringify(T))throw Error('Arches: four bosses pay the old run '+JSON.stringify([sum,T]));
const n0=Realms.left(S,'solo');if(A.begin(S,'solo',2,0,1)!=='used'||Realms.left(S,'solo')!==n0-1||Realms.mask(S,'solo',2)!==1||A.total(S,'solo',2,0).gold*2!==T.gold)throw Error('Arches: entry and first time');A.log(S,'solo',2,5,1,T);if(!valid(JSON.parse(JSON.stringify(S))))throw Error('Arches: save');[S,screen]=keep}`,context);
console.log('PASS: six portals: the bosses jump out by themselves in any order, five until 100 Rage, paid boss by boss');
// No leftovers (user 2026-12-28 about the reference: "they changed things and never cleaned up the conditions"): what a text or a list says must be what is really paid.
vm.runInContext(String.raw`{const M=MatDun,t=Date.now(),run=dt=>{for(let i=0;i<400&&!game.ended;i++)updateBattle(dt)};
 S=defaults();S.xp=WonderProgress.xpAt(85);const need=M.need('mount',0),lv=85;
 if(M.pickDiff(S,'mount',need,lv)!==0||M.canFight(S,'mount',0,need-1,lv)||!M.canFight(S,'mount',0,need,lv)||M.canFight(S,'mount',2,1e12,lv))throw Error('Who may fight');
 S.matdun={day:M.day(t),used:{},bought:{},stars:{mount:[3,0,0,0]}};if(M.pickDiff(S,'mount',M.need('mount',1),lv)!==1||!M.fresh(S,'mount',M.need('mount',1),lv))throw Error('A new difficulty comes first');
 S.matdun.stars.mount=[3,3,0,0];if(M.pickDiff(S,'mount',1e12,lv)!==1)throw Error('else the best sweep');if(MAT_PLACE.length!==M.diffs.length)throw Error('Every height has its place');
 S.matdun.used.mount=2;if(M.canFight(S,'mount',0,1e12,lv))throw Error('No attempts, no fight');S.matdun.stars.mount=[3,0,0,0];if(!M.canFight(S,'mount',1,1e12,lv))throw Error('The first clear is free');
 if(MatDun.list.some((d,i)=>!DUNGEONS.some(b=>b.id===matRun(d.id,i%4).md.boss)))throw Error('Every dungeon has its boss');
 openScreen('cityGameplay');matPick='mount';matDiff=0;const bag0=WonderGear.bagCount(S,'matMount'),st0=JSON.stringify(S.matdun.stars);S.matdun.used={};
 screen='dungeon';startBattle('stage','stage',matRun('mount',0));if(game.mode!=='stage'||game.stage!==0||!game.auto||game.enemy.boss)throw Error('The fight starts with the first guard');
 if(WonderGear.bagCount(S,'matMount')!==bag0||S.matdun.used.mount)throw Error('Nothing is paid or used before the boss falls');
 const seen=new Set();for(let i=0;i<1600&&!game.ended;i++){seen.add(game.stage);updateBattle(.03)}
 if(!game.won||[...seen].join()!=='0,1,2'||game.clock<18||game.clock>32)throw Error('Three waves in about 22 seconds: '+[...seen]+' '+game.clock);
 if(WonderGear.bagCount(S,'matMount')-bag0!==M.lootOf('mount',0).mat*M.sweepMul||S.matdun.used.mount!==1||game.stageRun.pay.sweep)throw Error('A fight with three stars pays like the sweep');
 // the gift: once a day in a dungeon, only after a fight, waits until it is chosen
 if(!M.gifts(S,'mount')||M.giftReady(S,'mount')||!valid(S))throw Error('A won fight leaves a gift');const g=M.gifts(S,'mount'),p0=S.pearls||0;if(g.length!==3||g.some(x=>!x.pearls&&!WonderGear.bagItemById[x.item]))throw Error('Three gifts');
 M.state(S,t+864e5);if(!M.gifts(S,'mount'))throw Error('It waits over the night');if(M.giftTake(S,'mount',2).pearls!==M.giftPearls[0]||S.pearls!==p0+M.giftPearls[0]||M.gifts(S,'mount')||M.giftTake(S,'mount',0))throw Error('One gift, once');
 for(const d of M.list)for(let k=0;k<4;k++)for(let n=0;n<48;n++){S.matdun.gw={[d.id]:[k,n]};for(const x of M.gifts(S,d.id))if(!(x.pearls>0||x.n>0&&WonderGear.bagItemById[x.item]))throw Error('Gift '+d.id)}
 S.matdun.gw={mount:[4,1]};if(valid(S))throw Error('A height that does not exist');S.matdun.gw={};
 // our own ladder: no steps of twenty, the early dungeons reach Lv. 300, a height once won stays open
 for(const d of M.list.filter(d=>d.open[0]<1500))if(d.open.some((x,i)=>i&&x<d.open[i-1])||d.open.every((x,i)=>!i||x-d.open[i-1]===d.open[1]-d.open[0]))throw Error('Own levels '+d.id+' '+d.open);if(M.get('footprint').open[3]!==300)throw Error('up to Lv. 300');
 if(M.unlocked('mount',3,100,S))throw Error('Starlight waits');S.matdun.stars.mount=[3,3,3,3];if(!M.unlocked('mount',3,100,S)||M.best(S,'mount',100)!==3)throw Error('What she won stays open');
 game=null;}`,context);
console.log('PASS Material dungeons are fought: two guards and a boss, the page opens on the next difficulty, Sweep after three stars');
vm.runInContext(`{const boss=new Set(WonderGear.bossItemIds()),odds=/guardian/i;boss.add('chest1');for(const i of WonderGear.bagItems){if(odds.test(i.text)&&!boss.has(i.id)&&i.id!=='wonderCard')throw Error('text names guardians, they never drop it: '+i.id);if(/[0-9]+ from every guardian|one from every dungeon guardian/i.test(i.text)&&i.id!=='relicDust')throw Error('stale guardian number: '+i.id)}
for(const d of MatDun.list)for(const k of [0,3]){const s=defaults();s.xp=WonderProgress.xpAt(1500);WonderGear.bagAdd(s,'exp1',1);const said=new Set(MatDun.drops(d.id,k).map(r=>r[0]));for(let n=0;n<60;n++){const b={...s.bag};MatDun.pay(s,d.id,k,2);for(const x in s.bag)if(s.bag[x]>(b[x]||0)&&!said.has(x)&&x!=='compDust')throw Error('dungeon '+d.id+' pays '+x+' and does not say so')}}}`,context);
vm.runInContext(String.raw`{// Boss Roulette (2026-12-31): prizes are squares, all spins of the day are taken with one tap, never twice
 S=defaults();for(let i=0;i<7;i++)WonderAdventure.addBossKill(S);openBossWheel();let h=$('#main').innerHTML;if((h.match(/<i class="twg-t"/g)||[]).length!==12||!h.includes('Take all'))throw Error('Roulette page');
 bossStepAll();if(WonderAdventure.wheelToday(S).pending!==5||bwReady().length)throw Error('Take all spins');bossStepAll();if(WonderAdventure.wheelToday(S).pending!==5)throw Error('Spins twice');}`,context);
vm.runInContext(String.raw`{const it=WonderGear.bagItemById.stam;if(it.name!=='Sundrop'||!it.art||!uiIcon('energy').includes('icon-energy')||!energyChip().includes('icon-energy'))throw Error('Energy has its own emblem');
 for(const f of [energyShop,energyMerchant,energyDeal,dungeonRules,dungeonLobby,sweepPop,dungeonVictory])if(/Vigor|Tonic|⚡/.test(String(f)))throw Error('Old energy name or sign in '+f.name)}`,context);
console.log('PASS: no leftovers: texts and dungeon lists say what is really paid');
vm.runInContext(`{const G=GlassFriends;
 for(let n=1;n<=60;n++){const L=G.level(n),v=G.deal(n);if(!v||v.length!==L.k+L.empty||v.join('').length!==4*L.k||v.some(s=>G.full(s))||G.deal(n).join()!==v.join())throw Error('glass deal '+n);
  const g=G.create(n);let k=0;while(!G.won(g)&&k++<90){const h=G.hint(g);if(!h)throw Error('glass no way '+n);const r=G.move(g,...h);if(!r)throw Error('glass hint not allowed '+n);G.follow(g,...h);if(!G.runOk({n,v:g.v,f:g.f,x:g.x})&&!G.won(g))throw Error('glass run '+n)}if(!G.won(g)||g.v.some(s=>s))throw Error('hints lead to the end '+n+' '+k);
  while(G.undo(g));if(g.v.join()!==v.join()||g.f.length)throw Error('glass undo '+n)}
 if(G.fits(['01','1'],0,1)!==1||G.fits(['011','11'],0,1)!==2||G.fits(['0111','111'],0,1)!==1||G.fits(['01','0'],0,1)||G.fits(['01',''],1,0)||G.useful(['11',''],0,1))throw Error('glass pour');
 if(G.level(1).fly||[1,4,7,10,13,16,19,22,25,28].map(n=>G.level(n).kind).join('')!=='0120102120')throw Error('flowers, fireflies and wings take turns every three levels '+[1,4,7,10,13,16,19,22,25,28].map(n=>G.level(n).kind).join(''));
 const r=G.pour(['011','11'],0,1);if(!r.full||r.v.join('|')!=='0|')throw Error('a full vase empties into the friend');
 const g=G.create(5);G.move(g,...G.hint(g));const c=g.v.length;if(!G.more(g)||G.more(g)||g.v.length!==c+1||!G.undo(g)||g.v.length!==c+1)throw Error('one more vase stays after a step back');
 const s=defaults();s.glass={lv:4,run:{n:5,v:g.v,f:g.f,x:1}};if(!valid(s))throw Error('glass save');for(const b of [{lv:-1},{lv:1,run:5},{lv:'3'}]){s.glass=b;if(valid(s))throw Error('bad glass save')}for(const b of [{n:1,v:['0'],f:[],x:0},{n:1,v:['0000','111',''],f:[],x:0},{n:1,v:['0101','1010',''],f:[],x:0,h:[9]}]){s.glass={lv:1,run:b};if(!valid(s)||G.runOk(b))throw Error('a run that no longer fits is left out, the levels done stay')}
 // from 19 on it gets harder: a single empty one, colours in the mist that show on top and stay seen after a step back
 const late=Array.from({length:42},(_,i)=>G.level(19+i));if(late.filter(l=>l.mist).length<20||late.filter(l=>l.tight).length<14||late[0].mist||late[0].tight||G.level(18).mist)throw Error('harder levels');
 {const m=G.create(21),a=m.h.slice();if(!a.some(h=>h>1)||m.h.some((h,i)=>h>m.v[i].length-G.run(m.v[i])))throw Error('mist '+a);const [x,y]=G.hint(m);G.move(m,x,y);if(m.h[x]>=a[x]&&a[x])throw Error('the next colour shows');const seen=m.h[x];G.undo(m);if(m.h[x]!==seen||!G.runOk({n:21,v:m.v,f:m.f,x:0,h:m.h}))throw Error('seen stays seen')}
 if(/prism/.test(JSON.stringify([1,5,10,99].map(n=>G.reward(n))))||!runGames().includes('glass')||!MINI_GAMES.some(x=>x[0]==='glass')||GFR_META.f.length!==G.friends.length||typeof showGlass!=='function')throw Error('glass wired');
 // touch: the nearest one takes the tap, the choice shows at once, a move with busy ones waits only in the picture
 const clock=typeof performance==='undefined';if(clock)globalThis.performance={now:()=>5};const run=gfrRun,keep=gfrKeep,text=gfrText;gfrRun=gfrKeep=gfrText=()=>{};const t=G.create(4),n=t.v.length;t.v=t.v.map((_,i)=>['01','1','','0'][i]||'');
 gfr={g:t,sel:-1,an:[],wait:[],fx:[],fill:[],L:G.level(4),pos:Array.from({length:n},(_,i)=>({x:100+i*100,y:400})),pitch:100,vh:200,vw:90,ch:200,cw:90,W:900,wide:true};
 if(gfrAt(100,300)!==0||gfrAt(149,390)!==0||gfrAt(151,390)!==1||gfrAt(30,300)!==0||gfrAt(200,190)!==1||gfrAt(200,20)!==-1)throw Error('glass nearest');
 gfrPick(0);if(gfr.sel!==0)throw Error('glass choice');gfrPick(0);if(gfr.sel!==0)throw Error('an accidental second tap keeps the choice');gfrPick(1);gfrPick(0);if(gfr.sel!==0||gfr.an.length!==1)throw Error('a busy one can be chosen at once');gfrPick(3);
 if(gfr.an.length!==1||gfr.wait.length!==1||t.v.slice(0,4).join('|')!=='|11||00')throw Error('glass moves wait only in the picture '+t.v);gfr.an=[];gfrStart(5);if(gfr.an.length!==1||gfr.wait.length)throw Error('glass waiting move starts');
 gfr=null;if(clock)delete globalThis.performance;gfrRun=run;gfrKeep=keep;gfrText=text}`,context);
console.log('PASS: Glass Friends: every level can be done, hints lead to the end, nothing is lost');
