'use strict';
(()=>{
const ids=Object.keys(globalThis.WonderGear.bossLootTables);
const quests=[
{id:'first',name:'First light',desc:'Defeat your first dungeon boss.',kind:'wins',target:1,gold:600},
{id:'hunter',name:'Boss hunter',desc:'Defeat 5 dungeon bosses.',kind:'wins',target:5,gold:1500},
{id:'legend',name:'A growing legend',desc:'Defeat 15 dungeon bosses.',kind:'wins',target:15,gold:3500},
{id:'explorer',name:'Beyond the garden',desc:'Clear 3 different dungeons.',kind:'unique',target:3,gold:1800},
{id:'cartographer',name:'Sky cartographer',desc:'Clear 9 different dungeons.',kind:'unique',target:9,gold:5000},
{id:'defender',name:'Guardian of the grove',desc:'Win Castle Defense twice.',kind:'defense',target:2,gold:1600},
{id:'merger',name:'Dragon dreamer',desc:'Reach 600 points in Dragon Merge.',kind:'merge',target:600,gold:1000},
{id:'treasure',name:'Fortune finder',desc:'Spin the boss reward wheel 5 times.',kind:'spins',target:5,gold:1200}];
const wheel=[{label:'88 prisms',prisms:88,kind:'prism'},{label:'15 Starlit Vouchers',voucher:15,kind:'voucher'},{label:'2 Wish Tickets',wish:2,kind:'wish'},{label:'10 Starlit Vouchers',voucher:10,kind:'voucher'},{label:'88 prisms',prisms:88,kind:'prism'},{label:'20 crystals',stone:20,kind:'stone'},{label:'3 Wish Tickets',wish:3,kind:'wish'},{label:'30 Starlit Vouchers',voucher:30,kind:'voucher'},{label:'88 prisms',prisms:88,kind:'prism'},{label:'700 gold',gold:700,kind:'gold'},{label:'2 Wish Tickets',wish:2,kind:'wish'},{label:'10 Starlit Vouchers',voucher:10,kind:'voucher'}];
// Boss Roulette (user photos of the reference's boss roulette: three 88-prism fields on a 12-field wheel, a spin never
// lands on a claimed field, spins come from daily boss-kill milestones, everything resets at 00:00 UTC). Boss kills =
// dungeon guardians beaten today (each costs boss energy) (addBossKill). Optional save fields: a.wheelDay, a.wheelOpen
// [field indices claimed today], a.wheelGot [milestone indices claimed today], a.bossDay {day,n}, a.wheelSkip.
const WHEEL_STEPS=[1,2,3,4,6,7,9,12,15,20,25,30];// 1-9 as on the reference's wheel (user photo 2026-12-12), the rest ours
// SVIP gates (user photo 2026-12-16 of the reference's World Boss wheel: "20 kills SVIP4, 25 SVIP5, 30 SVIP6; a free player never gets the 88s"):
// steps 20 / 25 / 30 need SVIP 4 / 5 / 6, and a spin lands on the prism fields only when nothing else is left.
const WHEEL_SVIP={9:4,10:5,11:6};
function wheelSvip(s){return typeof Patron!=='undefined'?Patron.level(s):0}
function stepNeed(i){return WHEEL_SVIP[i]||0}
function stepOpen(s,i){return wheelSvip(s)>=stepNeed(i)}
function wheelToday(s){const a=state(s),day=globalThis.WonderProgress.day();if(a.wheelDay!==day){const got=a.wheelGot||[],n=a.bossDay&&a.bossDay.day===a.wheelDay?a.bossDay.n:0,left=WHEEL_STEPS.filter((st,i)=>n>=st&&!got.includes(i)&&stepOpen(s,i)).length;a.pending=Math.min(wheel.length,(a.pending||0)+left);a.wheelDay=day;a.wheelOpen=[];a.wheelGot=[]}a.wheelOpen=a.wheelOpen||[];a.wheelGot=a.wheelGot||[];return a;}
function bossKills(s){const a=s.adventure||{},day=globalThis.WonderProgress.day();return a.bossDay?.day===day?a.bossDay.n:0;}
function addBossKill(s,n=1){const a=wheelToday(s),day=globalThis.WonderProgress.day();a.bossDay={day,n:bossKills(s)+n};}
function stepClaim(s,i){const a=wheelToday(s);if(!(i>=0&&i<WHEEL_STEPS.length)||a.wheelGot.includes(i)||bossKills(s)<WHEEL_STEPS[i]||!stepOpen(s,i))return 0;a.wheelGot.push(i);a.pending++;return 1;}
function stepClaimAll(s){let n=0;for(let i=0;i<WHEEL_STEPS.length;i++)n+=stepClaim(s,i);return n;}
const fresh=()=>({clears:{},claimed:[],pending:0,spins:0,contracts:0});
const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
// Boss energy (user: "300 energy free a day = 15 bosses; to open the whole roulette you need 30 bosses, so you buy
// 300 more; 60 prisms per 10 energy; sometimes the Secret Shop has it for 28 prisms, 90% off"). A dungeon guardian
// entry costs ENERGY_BOSS. The free ENERGY_DAY refills at 00:00 UTC (dungeonDay.spent counts it); bought energy waits
// in a.energyExtra (kept across days) and is used after the free energy. The Secret Shop drops in by itself after a
// guardian she has beaten (user 2026-12-28: "it pops up at random after any of the bosses, one has to catch it; once a day, no more"; then: "mostly towards the end of
// the first cycle, never at the first boss, and it must come every day, without it there is no roulette"): from `from` of the free energy spent on, `odds` a fight, and for sure with the fight after which
// the free energy no longer pays another one; at most once a UTC day, open for `mins` minutes (a.deal {d: day, u: until, b: bought}); 15 Vigor Tonics = 300 energy, they wait in the bag as long as she likes. Numbers are placeholders.
const staminaLimit=300,ENERGY_BOSS=20,ENERGY_BUY={n:10,price:60},ENERGY_DEAL={n:15,item:'stam',e:20,price:35,was:1800,from:.65,odds:.12,mins:5};
// Energy per guardian by tier (user photos 2026-11-27): T1-3 3, T4 6, T5 10, T6 12, T7 16, T8 18, T9+ 20. The Try-out
// guardian (first of a tier) is free, once per tier per UTC day. Boss Sweep: a guardian cleared before can be swept
// (instant win) SWEEP_DAILY times a UTC day for its energy + SWEEP_PRISMS prisms. Placeholders.
const ENERGY_TIER=[[9,20],[8,18],[7,16],[6,12],[5,10],[4,6],[1,3]],SWEEP_DAILY=10,SWEEP_PRISMS=10;
// Boss Sweep without the privilege (user 2026-11-27): 2 sweeps a UTC day, the first for energy only, the second for
// energy + 2,000 Moon Pearls; "+" adds one more sweep (up to SWEEP_EXTRA), each priced on the doubling ladder
// (4,000, 8,000 ...). Sweep Privilege (permanent, EUR 10.99, real payment not connected): +8 sweeps a day (10) at
// energy + SWEEP_PRISMS prisms each, and SWEEP_VIP_REBATE prisms at once.
const SWEEP_BASE=2,SWEEP_EXTRA=4,SWEEP_PEARLS=2000,SWEEP_VIP={eur:10.99,plus:8,rebate:680};
function bossEnergy(tier){for(const [t,n]of ENERGY_TIER)if(tier>=t)return n;return 3}
function tryoutDone(s,tier,now){const a=s.adventure,day=WonderProgress.day(now);return a?.tryDay?.day===day&&a.tryDay.t.includes(tier)}
function tryoutMark(s,tier,now){const a=state(s),day=WonderProgress.day(now);if(a.tryDay?.day!==day)a.tryDay={day,t:[]};if(!a.tryDay.t.includes(tier))a.tryDay.t.push(tier)}
function sweepDay(s,now){const a=s.adventure,day=WonderProgress.day(now);return a?.sweepDay?.day===day?a.sweepDay:{day,n:0,x:0}}
function sweepUsed(s,now){return sweepDay(s,now).n}
function sweepLimit(s,now){const p=typeof Patron!=='undefined'?Patron.perk(s,'sweep'):0;return (s.adventure?.sweepVip?SWEEP_BASE+SWEEP_VIP.plus:SWEEP_BASE+(sweepDay(s,now).x||0))+p}
function sweepLeft(s,now){return Math.max(0,sweepLimit(s,now)-sweepUsed(s,now))}
// What the next sweep costs besides energy: {prisms} with the privilege, else {pearls} on the ladder (first one free).
function sweepPrice(s,now){const k=sweepUsed(s,now);return s.adventure?.sweepVip?{prisms:SWEEP_PRISMS,pearls:0}:{prisms:0,pearls:k?SWEEP_PEARLS*2**(k-1):0}}
function sweepMore(s,now){if(s.adventure?.sweepVip)return false;const d=sweepDay(s,now);if((d.x||0)>=SWEEP_EXTRA)return false;state(s).sweepDay={...d,x:(d.x||0)+1};return true}
function sweepTake(s,cost,now){const p=sweepPrice(s,now);if(sweepLeft(s,now)<1||(s.scales||0)<p.prisms||(s.pearls||0)<p.pearls||energyLeft(s,now)<cost)return false;if(!spendStamina(s,now,cost))return false;s.scales=(s.scales||0)-p.prisms;if(p.pearls)s.pearls-=p.pearls;const d=sweepDay(s,now);state(s).sweepDay={...d,n:d.n+1};return true}
function sweepVipGrant(s){const a=state(s);if(a.sweepVip)return false;a.sweepVip=true;s.scales=(s.scales||0)+SWEEP_VIP.rebate;globalThis.Topup?.festRecord?.(s,SWEEP_VIP.eur,Date.now(),SWEEP_VIP.rebate);globalThis.Patron?.addEur?.(s,SWEEP_VIP.eur);globalThis.Grace?.thank(s,SWEEP_VIP.eur);return true}
function dailyDungeon(s,now){
 const day=WonderProgress.day(now),record=s.adventure?.dungeonDay;
 return record?.day===day?record:{day,spent:0,wins:0};
}
// Free energy by tier (user photos 2026-12-13 of a new account in the reference: Lv. 122, T3 World Boss, Energy 75/75, 3 a boss):
// ENERGY_ROUNDS 25 entries of the hero's own tier, at most staminaLimit 300 (T1-3 75, T4 150, T5 250, T6+ 300). Placeholders.
const ENERGY_ROUNDS=25;
function energyBase(s){const t=globalThis.WonderGear?.bossTier?globalThis.WonderGear.bossTier(s||{}):9;return Math.min(staminaLimit,ENERGY_ROUNDS*bossEnergy(t));}
function energyCap(s){return Math.round(energyBase(s)*(1+(typeof Patron!=='undefined'?Patron.perk(s,'energy'):0)/100));}
function energyFree(s,now){return Math.max(0,energyCap(s)-dailyDungeon(s,now).spent);}
function energyLeft(s,now){return energyFree(s,now)+(s.adventure?.energyExtra||0);}
function spendStamina(s,now,cost=ENERGY_BOSS){
 const daily=dailyDungeon(s,now),free=Math.max(0,energyCap(s)-daily.spent),extra=s.adventure?.energyExtra||0;
 if(free+extra<cost)return false;
 const take=Math.min(free,cost),a=state(s);a.dungeonDay={...daily,spent:daily.spent+take};if(cost>take)a.energyExtra=extra-(cost-take);return true;
}
function buyEnergy(s,packs=1){packs=Math.max(1,Math.floor(packs));const price=packs*ENERGY_BUY.price;if((s.scales||0)<price)return 0;s.scales-=price;const a=state(s);a.energyExtra=(a.energyExtra||0)+packs*ENERGY_BUY.n;return packs*ENERGY_BUY.n;}
function dealOdds(s,now,cost=ENERGY_BOSS){const free=energyFree(s,now);return free<cost?1:1-free/energyCap(s)<ENERGY_DEAL.from?0:ENERGY_DEAL.odds;}
function dealRoll(s,rng=Math.random,now=Date.now(),cost=ENERGY_BOSS){const a=state(s),day=WonderProgress.day(now);if(a.deal?.d===day||(s.scales||0)<ENERGY_DEAL.price||rng()>=dealOdds(s,now,cost))return false;a.deal={d:day,u:now+ENERGY_DEAL.mins*6e4,b:0};return true;}
function dealLeft(s,now=Date.now()){const d=s.adventure?.deal;return d&&!d.b?Math.max(0,Math.ceil((d.u-now)/1000)):0;}
function buyDeal(s,now=Date.now()){if(!dealLeft(s,now)||(s.scales||0)<ENERGY_DEAL.price)return 0;s.scales-=ENERGY_DEAL.price;globalThis.WonderGear.bagAdd(s,ENERGY_DEAL.item,ENERGY_DEAL.n);state(s).deal.b=1;return ENERGY_DEAL.n;}
const dayRx=/^\d{4}-\d{2}-\d{2}$/;
function valid(a){return a===undefined||!!a&&(a.deal===undefined||!!a.deal&&dayRx.test(a.deal.d)&&Number.isFinite(a.deal.u)&&a.deal.u>0&&(a.deal.b===0||a.deal.b===1))&&(a.tryDay===undefined||!!a.tryDay&&dayRx.test(a.tryDay.day)&&Array.isArray(a.tryDay.t)&&a.tryDay.t.length<=64&&a.tryDay.t.every(t=>Number.isInteger(t)&&t>0&&t<=64))&&(a.sweepDay===undefined||!!a.sweepDay&&dayRx.test(a.sweepDay.day)&&Number.isInteger(a.sweepDay.n)&&a.sweepDay.n>=0&&a.sweepDay.n<=SWEEP_BASE+Math.max(SWEEP_EXTRA,SWEEP_VIP.plus)+5&&(a.sweepDay.x===undefined||Number.isInteger(a.sweepDay.x)&&a.sweepDay.x>=0&&a.sweepDay.x<=SWEEP_EXTRA))&&(a.sweepVip===undefined||typeof a.sweepVip==='boolean')&&(a.dungeonDay===undefined||(a.dungeonDay&&/^\d{4}-\d{2}-\d{2}$/.test(a.dungeonDay.day)&&int(a.dungeonDay.spent)&&a.dungeonDay.spent<=staminaLimit*2&&int(a.dungeonDay.wins)))&&(a.forgeQuest===undefined||(a.forgeQuest&&/^\d{4}-\d{2}-\d{2}$/.test(a.forgeQuest.day)&&int(a.forgeQuest.wins)&&a.forgeQuest.wins<=2&&int(a.forgeQuest.claimed)&&a.forgeQuest.claimed<=a.forgeQuest.wins))&&!!a.clears&&typeof a.clears==='object'&&!Array.isArray(a.clears)&&Object.keys(a.clears).length<=ids.length&&Object.entries(a.clears).every(([id,n])=>ids.includes(id)&&int(n))&&Array.isArray(a.claimed)&&a.claimed.length<=quests.length&&new Set(a.claimed).size===a.claimed.length&&a.claimed.every(id=>quests.some(q=>q.id===id))&&['pending','spins','contracts'].every(k=>int(a[k]))&&(a.wheelOpen===undefined||Array.isArray(a.wheelOpen)&&a.wheelOpen.length<=wheel.length&&new Set(a.wheelOpen).size===a.wheelOpen.length&&a.wheelOpen.every(i=>int(i)&&i<wheel.length))&&(a.wheelGot===undefined||Array.isArray(a.wheelGot)&&new Set(a.wheelGot).size===a.wheelGot.length&&a.wheelGot.every(i=>int(i)&&i<WHEEL_STEPS.length))&&(a.wheelDay===undefined||/^\d{4}-\d{2}-\d{2}$/.test(a.wheelDay))&&(a.bossDay===undefined||!!a.bossDay&&/^\d{4}-\d{2}-\d{2}$/.test(a.bossDay.day)&&int(a.bossDay.n))&&(a.energyExtra===undefined||int(a.energyExtra))&&(a.energyDeal===undefined||/^\d{4}-\d{2}-\d{2}$/.test(a.energyDeal))&&(a.wheelSkip===undefined||typeof a.wheelSkip==='boolean')&&(a.wheelBonus===undefined||!!a.wheelBonus&&typeof a.wheelBonus==='object');}
function state(s){if(!s.adventure)s.adventure=fresh();return s.adventure;}
function progress(s,q){const a=s.adventure||fresh();return q.kind==='wins'?s.dungeonWins||0:q.kind==='unique'?Object.values(a.clears).filter(n=>n>0).length:q.kind==='defense'?s.defenseWins:q.kind==='merge'?s.mergeBest:a.spins;}
function dailyForge(s){
 const day=globalThis.WonderProgress.day(),previous=s.adventure?.forgeQuest;
 const record=previous?.day===day?previous:{day,wins:0,claimed:0};
 return {...record,wins:Math.min(2,Math.max(record.wins,dailyDungeon(s).wins))};
}
function claimForge(s){const daily=dailyForge(s),amount=daily.wins-daily.claimed;if(amount<=0)return 0;
 const eq=globalThis.WonderGear.state(s);s.equipment=eq;eq.materials.synthesis+=amount;
 daily.claimed=daily.wins;state(s).forgeQuest=daily;return amount;}
// Ember shards only raise the Ember Drake (6 stars). Once it is at 6 stars a guardian pays EMBER_TO_STAR star shards
// instead of 10 ember shards (economy map 2026-11-27: ember shards had no use after 260).
const EMBER_TO_STAR=5;
function victory(s,id){if(!ids.includes(id))return 0;if((s.emberStars||0)>=6&&globalThis.WonderGear?.state){const eq=globalThis.WonderGear.state(s);s.equipment=eq;eq.materials.shard=(eq.materials.shard||0)+EMBER_TO_STAR}else s.emberShards=(s.emberShards||0)+10;const a=state(s),first=!a.clears[id];a.clears[id]=(a.clears[id]||0)+1;addBossKill(s);const today=dailyDungeon(s),daily=dailyForge(s);a.dungeonDay={...today,wins:today.wins+1};daily.wins=Math.min(2,daily.wins+1);a.forgeQuest=daily;return first?500+ids.indexOf(id)*150:0;}
function claim(s,id){const a=state(s),q=quests.find(q=>q.id===id);if(!q||a.claimed.includes(id)||progress(s,q)<q.target)return 0;a.claimed.push(id);s.gold+=q.gold;return q.gold;}
function contract(s){const a=state(s);if(Math.floor((s.dungeonWins||0)/3)<=a.contracts)return 0;a.contracts++;s.gold+=900;return 900;}
// Fields the next spin may land on: the plain ones first; one 88-prism field each at SVIP 4 / 5 / 6. Without SVIP none, also not with spins carried over (user 2026-12-27: prisms are never free).
function spinPool(s){const a=wheelToday(s),shut=wheel.map((r,i)=>i).filter(i=>!a.wheelOpen.includes(i)),plain=shut.filter(i=>!wheel[i].prisms);return plain.length?plain:a.wheelOpen.filter(i=>wheel[i].prisms).length<Object.values(WHEEL_SVIP).filter(n=>wheelSvip(s)>=n).length?shut:[]}
function spin(s,random=Math.random){const a=wheelToday(s),closed=spinPool(s);if(a.pending<1||!closed.length)return null;const index=closed[Math.min(closed.length-1,Math.max(0,Math.floor(random()*closed.length)))],reward=wheel[index];a.pending--;a.spins++;a.wheelOpen=[...a.wheelOpen,index];if(typeof trailTick==='function')trailTick('wheel');s.gold+=reward.gold||0;s.scales=(s.scales||0)+(reward.prisms||0);if(reward.voucher&&typeof Rites!=='undefined')Rites.addVouchers(s,reward.voucher);if(reward.wish&&globalThis.WonderGear?.bagAdd)globalThis.WonderGear.bagAdd(s,'wish',reward.wish);if(reward.stone){const eq=globalThis.WonderGear.state(s);s.equipment=eq;eq.materials.stone+=reward.stone}return {index,...reward};}
globalThis.WonderAdventure={energyCap,energyBase,ENERGY_ROUNDS,ENERGY_TIER,SWEEP_DAILY,SWEEP_PRISMS,bossEnergy,tryoutDone,tryoutMark,sweepUsed,sweepLeft,sweepTake,sweepLimit,sweepPrice,sweepMore,sweepVipGrant,SWEEP_BASE,SWEEP_EXTRA,SWEEP_PEARLS,SWEEP_VIP,ENERGY_BOSS,ENERGY_BUY,ENERGY_DEAL,energyFree,energyLeft,buyEnergy,dealOdds,dealRoll,dealLeft,buyDeal,WHEEL_STEPS,WHEEL_SVIP,stepNeed,stepOpen,wheelToday,bossKills,addBossKill,stepClaim,stepClaimAll,ids,quests,wheel,staminaLimit,dailyDungeon,spendStamina,fresh,valid,state,progress,victory,claim,contract,spin,spinPool,dailyForge,claimForge};
})();
