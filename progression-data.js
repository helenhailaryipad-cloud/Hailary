/* Shared level cap and daily EXP-entry rules. Existing XP keeps its value. */
'use strict';
globalThis.WonderProgress=(()=>{
// Level curve (2026-12-07, user: "first levels fast, then slower, that is progression"; then: "at first there was a level push
// to about 300, even a competition who gets there first"): level L -> L+1 costs need(L) = 40 + 1.681 L + 0.006926 L^2
// (Lv.1 42, Lv.100 277, Lv.300 1,168, Lv.900 7,162, Lv.1499 ~18,100 XP). Totals: Lv.100 ~14.6k, Lv.300 ~149k, Lv.900 ~2.4M,
// Lv.1500 ~9.7M (about 1 day / 10 days / 5 months / 1.8 years at ~15k XP a day). Placeholders.
// Older saves keep their level and its progress: `migrate` (save field `xpc`: none = flat 150 a level, 2 = the first curve, 3 = curve 3).
// Curve 4 (economy pass 2026-12-13): the sim's full-day bot earns ~25k XP a day at Lv. 300 and ~50k at Lv. 1000 (EXP Forest, guardians
// and Dew grow with level), so curve 3 gave Lv. 900 on day ~69 instead of ~5 months. Up to Lv. 300 nothing changes (the early push);
// above it a level costs x (1 + `LATE_K` 2 x (L - 300) / 600): Lv. 900 x3, Lv. 1500 x5. Full-day bot: Lv. 900 ~day 125, Lv. 1200
// ~day 320, Lv. 1500 ~1.8 years; half-day players slower. Placeholders.
const LATE_FROM=300,LATE_K=2;
const need3=L=>Math.round(40+1.681*L+.006926*L*L);
const maxLevel=1500,oldPerLevel=150,curve=4,need=L=>Math.round((40+1.681*L+.006926*L*L)*(L>LATE_FROM?1+LATE_K*(L-LATE_FROM)/600:1)),need2=L=>Math.round(60+5*L+.002*L*L);
const XP_AT=[0,0];for(let L=1;L<maxLevel;L++)XP_AT[L+1]=XP_AT[L]+need(L);
const xpCap=XP_AT[maxLevel],xpAt=L=>XP_AT[Math.max(1,Math.min(maxLevel,L|0))];
const level=xp=>{xp=Math.max(0,xp||0);if(xp>=xpCap)return maxLevel;let lo=1,hi=maxLevel;while(lo<hi){const m=(lo+hi+1)>>1;if(XP_AT[m]<=xp)lo=m;else hi=m-1}return lo};
// progress inside the current level: {cur, need}; at the cap {cur:need, need}
const into=xp=>{const L=level(xp);if(L>=maxLevel){const n=need(maxLevel-1);return {cur:n,need:n}}return {cur:Math.max(0,(xp||0)-XP_AT[L]),need:need(L)}};
// kept for old callers: the cost of the next level at this XP
const xpPerLevelAt=xp=>into(xp).need,xpPerLevel=oldPerLevel;
// Shown EXP (2026-12-07, user photos of the reference's Character EXP bar: Lv. 883 "139.4Q / 242.7Q", Lv. 902 "9.36Q / 355.3Q",
// about +2% a level there): the bar and every EXP reward are SHOWN in a much steeper scale, bigNeed(L) = 1070 e^(0.866 (L-1)^0.537)
// (Lv.1 1,070, Lv.100 ~29M, Lv.300 ~114B, Lv.883 ~243Q, Lv.902 ~354Q, Lv.1500 ~12.5 sextillion). The save keeps its own XP units
// (`xp`, curve 3) so the pace of levelling is unchanged: an amount n earned at level L is shown as n x bigNeed(L) / need(L).
const bigNeed=L=>1070*Math.exp(.866*Math.pow(Math.max(0,Math.min(maxLevel,L|0)-1),.537));
const showXp=(n,L)=>(n||0)*bigNeed(L)/need(Math.max(1,Math.min(maxLevel-1,L|0)));
const bigUnits=[[1e21,'Sx'],[1e18,'Qi'],[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']];
const fmtBig=x=>{x=Math.max(0,x||0);for(const [v,u] of bigUnits)if(x>=v){const y=x/v;return (y>=100?y.toFixed(1):y>=10?y.toFixed(2):y.toFixed(2)).replace(/\.?0+$/,'')+u}return String(Math.round(x))};
// the bar as shown: {cur, need} in the shown scale, `text` like "9.36Q / 355.3Q"
const bar=xp=>{const L=level(xp),p=into(xp),k=bigNeed(L)/need(Math.max(1,Math.min(maxLevel-1,L)));const cur=p.cur*k,nd=p.need*k;return {cur,need:nd,pct:p.need?p.cur/p.need*100:100,text:fmtBig(cur)+' / '+fmtBig(nd)}};
const XP2=[0,0],XP3=[0,0];for(let L=1;L<maxLevel;L++){XP2[L+1]=XP2[L]+need2(L);XP3[L+1]=XP3[L]+need3(L)}
// old level and the share of it already done, from the save's own curve
function oldPlace(x,c){if(c===2||c===3){const T=c===2?XP2:XP3,N=c===2?need2:need3;if(x>=T[maxLevel])return [maxLevel,0];let lo=1,hi=maxLevel;while(lo<hi){const m=(lo+hi+1)>>1;if(T[m]<=x)lo=m;else hi=m-1}return [lo,(x-T[lo])/N(lo)]}const L=Math.min(maxLevel,1+Math.floor(x/oldPerLevel));return [L,(x%oldPerLevel)/oldPerLevel]}
function migrate(s){if(!s||s.xpc===curve)return s;const [L,f]=oldPlace(Math.max(0,+s.xp||0),s.xpc);s.xp=L>=maxLevel?xpCap:XP_AT[L]+Math.floor(Math.min(.999,f)*need(L));s.xpc=curve;return s}
const day=now=>new Date(now===undefined?Date.now():now).toISOString().slice(0,10);
function validDaily(a){return a===undefined||!!a&&typeof a.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.day)&&Number.isFinite(Date.parse(a.day))&&new Date(a.day).toISOString().slice(0,10)===a.day&&(a.bought===undefined||Number.isInteger(a.bought)&&a.bought>=0&&a.bought<=10)&&Number.isInteger(a.used)&&a.used>=0&&a.used<=2+(a.bought||0)&&Number.isSafeInteger(a.completed)&&a.completed>=0&&a.completed<=1e9;}
function daily(s,now){const today=day(now);return s.expDungeon?.day===today?{...s.expDungeon}:{day:today,used:0,completed:s.expDungeon?.completed||0};}
function consume(s,now){if(level(s.xp)>=maxLevel)return false;const a=daily(s,now);if(a.used>=2+(a.bought||0))return false;a.used++;s.expDungeon=a;return true;}
function entries(s,now){const a=daily(s,now);return {free:2,bought:a.bought||0,left:Math.max(0,2+(a.bought||0)-a.used)}}
// Server level (2026-12-14, user: in the reference the top players got very little EXP even with x2 / x3 boosts, the players behind
// them got much more and caught up: the server has a level cap that moves with the server's age). Every save is its own server:
// `S.srv` = when it opened (ms). A save seen for the first time is placed so the server stands at its own level (no shock for old
// saves; a new hero opens a new server). Server level by days open `SRV_PACE` (a bit ahead of a full-day free player). Her level is
// read as "server days" too: more than `SRV_GRACE` 1 day ahead = EXP x (1 - `SRV_PEN` .1 per further day), at least `SRV_MIN` .2;
// more than 1 day behind = EXP x (1 + `SRV_BON` .05 per further day), at most x`SRV_MAX` 3. Applies to every EXP award. Placeholders.
const SRV_PACE=[[0,1],[1,100],[3,190],[7,285],[10,345],[20,460],[30,550],[60,710],[90,820],[120,900],[150,960],[180,1010],[270,1120],[365,1220],[540,1370],[730,1500]];
const SRV_GRACE=1,SRV_PEN=.1,SRV_MIN=.2,SRV_BON=.05,SRV_MAX=3,DAY_MS=864e5;
const srvLevelAt=d=>{if(d<=0)return 1;for(let i=1;i<SRV_PACE.length;i++){const [d1,l1]=SRV_PACE[i],[d0,l0]=SRV_PACE[i-1];if(d<=d1)return l0+(l1-l0)*(d-d0)/(d1-d0)}return maxLevel};
const srvDayOf=L=>{if(L<=1)return 0;for(let i=1;i<SRV_PACE.length;i++){const [d1,l1]=SRV_PACE[i],[d0,l0]=SRV_PACE[i-1];if(L<=l1)return d0+(d1-d0)*(L-l0)/(l1-l0)}return SRV_PACE[SRV_PACE.length-1][0]};
function server(s,now=Date.now()){if(!Number.isFinite(s.srv)||s.srv<=0)s.srv=Math.round(now-srvDayOf(level(s.xp))*DAY_MS);const d=Math.max(0,(now-s.srv)/DAY_MS),L=level(s.xp),ahead=srvDayOf(L)-d;let mul=1;if(L<maxLevel&&ahead>SRV_GRACE)mul=Math.max(SRV_MIN,1-SRV_PEN*(ahead-SRV_GRACE));else if(ahead<-SRV_GRACE)mul=Math.min(SRV_MAX,1+SRV_BON*(-ahead-SRV_GRACE));return {level:Math.min(maxLevel,Math.round(srvLevelAt(d))),day:d,ahead,mul:Math.round(mul*100)/100}}
// EXP Potions (2026-12-14, user photos of the reference's Spinel Shop and potion cards: 1.5x / 2x / 3x, an hour each; "EXP Potions are
// effective only in the EXP Forest; potions of different multipliers keep only the last-used one, the same multiplier stacks the
// duration"). `S.xpPot {m, ms, at}`: multiplier, time left when last written. A potion of another multiplier replaces the running one
// (its time is lost); the same multiplier adds an hour (at most 200 hours). Applied only to the EXP Forest reward (`endExpDungeon`),
// then the server level as for every EXP. Saves from the first build of the same day ({a,b,c}) read as their strongest running potion.
const POT_MS=36e5,POT_MAX=200*POT_MS;
function potState(s,now=Date.now()){const p=s.xpPot;if(!p)return {m:1,ms:0};let m=p.m,ms=p.ms;if(m===undefined){m=p.a>0?3:p.b>0?2:(p.c||0)>0?1.5:1;ms=m===3?p.a:m===2?p.b:p.c||0}ms=Math.max(0,ms-Math.max(0,now-(p.at||now)));return ms>0?{m,ms}:{m:1,ms:0}}
function potMul(s,now=Date.now()){return potState(s,now).m}
function potUse(s,m,now=Date.now()){const v=potState(s,now),ms=(v.m===m?v.ms:0)+POT_MS;if(ms>POT_MAX)return false;s.xpPot={m,ms,at:now};return true}
const validPot=v=>v===undefined||!!v&&typeof v==='object'&&Number.isFinite(v.at)&&v.at>=0&&v.at<=1e15&&(v.m!==undefined?[1.5,2,3].includes(v.m)&&Number.isFinite(v.ms)&&v.ms>=0&&v.ms<=POT_MAX:['a','b'].every(k=>Number.isFinite(v[k])&&v[k]>=0&&v[k]<=POT_MAX)&&(v.c===undefined||Number.isFinite(v.c)&&v.c>=0&&v.c<=POT_MAX));
const validSrv=v=>v===undefined||Number.isFinite(v)&&v>0&&v<1e15;
function award(s,base,bonus=0){const amount=Math.max(0,Math.min(Math.max(0,xpCap-s.xp),Math.floor(base*(1+bonus/100)*server(s).mul)));s.xp+=amount;return amount;}
return {bigNeed,showXp,fmtBig,bar,maxLevel,xpPerLevel,xpPerLevelAt,xpCap,xpAt,need,into,level,migrate,curve,day,validDaily,daily,entries,consume,award,server,srvLevelAt,srvDayOf,validSrv,SRV_PACE,potState,potMul,potUse,validPot};
})();
/* Power scale (2026-12-16, user: "the game is built on power growing all the time; bosses and every difficulty must follow one
   order of numbers, so a player can neither fail to hurt a boss nor kill it in one blow"). One table of what a full-day free
   player has at each hero level (sim 2026-12-16, full profile: [level, ATK, HP, DEF, ELEM DEF, raw power]); every opponent and
   power requirement is a share of it, so the order of numbers is one constant. `mul` 40 = shown power is 40x the stat formula
   (the reference's scale: ~100M after a month, billions later); stats themselves are unchanged. Placeholders. */
globalThis.WonderScale=(()=>{
const mul=40;
const T=[[1,92,975,56,10,1200],[53,3550,20900,950,137,30900],[162,13400,70000,2640,1060,112000],[234,27100,137000,5040,2570,234000],[275,49100,195000,6850,3200,395000],[306,62000,255000,8560,4310,512000],[349,80700,364000,11300,6420,684000],[384,104000,503000,15500,6880,938000],[418,129000,628000,19200,7690,1160000],[450,149000,719000,22800,8620,1350000],[477,171000,833000,26900,9570,1560000],[509,201000,937000,31000,10400,1810000],[541,228000,1090000,37800,11300,2080000],[568,265000,1290000,46100,12300,2440000],[595,295000,1490000,53900,13400,2930000],[622,353000,1830000,65200,14200,3540000],[648,397000,1980000,72600,14900,3960000],[676,445000,2300000,88000,15600,4610000],[705,478000,2570000,101000,16700,5090000],[731,536000,3120000,119000,17400,5840000],[757,583000,3640000,141000,18400,6550000],[785,640000,4240000,165000,19300,7360000],[812,721000,5440000,198000,23000,8820000],[838,833000,6480000,237000,25600,10400000],[865,916000,7670000,277000,29500,12000000],[891,979000,8770000,316000,34700,13400000],[917,1120000,10500000,379000,40400,15800000],[942,1260000,12500000,432000,48300,18300000],[967,1410000,14800000,494000,60600,21100000],[992,1620000,18100000,579000,84000,25400000],[1017,1800000,22000000,682000,104000,30000000],[1042,2110000,28200000,824000,146000,37400000],[1067,2370000,33400000,944000,175000,43800000],[1092,2630000,39800000,1100000,206000,51200000],[1117,2990000,45500000,1250000,239000,59000000],[1142,3310000,51400000,1380000,273000,66500000],[1167,3970000,59800000,1590000,344000,79100000],[1192,4430000,65400000,1740000,370000,87700000],[1217,4980000,72400000,1910000,411000,98000000],[1224,5120000,74300000,1950000,424000,101000000]];
const COL={atk:1,hp:2,def:3,edf:4,raw:5};
function at(L,key){const c=COL[key];L=Math.max(1,Math.min(1500,+L||1));let i=1;while(i<T.length-1&&T[i][0]<L)i++;const a=T[i-1],b=T[i];const k=Math.log(b[c]/a[c])/(b[0]-a[0]);return a[c]*Math.exp(k*(L-a[0]))}
const power=L=>at(L,'raw')*mul;
// Opponent stats for a fight at level L, `f` = how strong against an on-curve hero (1 = equal). Hero damage a second is about
// `dps` x her ATK (arrows, skills, pets, bonuses), so `secs` seconds of fighting at f 1 need hp = dps x ATK x secs x f; a normal
// blow takes `blow` of her HP after her DEF (100 / (100 + DEF x .35)), and power strikes are also cut by her ELEM DEF, so `special`
// gives that part back. Placeholders, measured in the dungeon halls.
const dps=10,blow=.1;
function foe(L,f=1,secs=12){const A=at(L,'atk'),H=at(L,'hp'),D=at(L,'def'),E=at(L,'edf');return {hp:Math.max(50,Math.round(dps*A*secs*f)),attack:Math.max(5,Math.round(blow*H*(100+D*.35)/100*f)),special:(100+E*.35)/100,power:Math.round(power(L)*f)}}
return {mul,T,at,power,foe,dps,blow};
})();
