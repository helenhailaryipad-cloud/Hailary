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
   player has at each hero level (365-day sim, full profile; rebuilt 2026-12-20, raised for Lv. 234+ on 2027-01-02 when all seven spirit rooms opened by Lv. 200: [level, ATK, HP, DEF, ELEM DEF, raw power]); every opponent and
   power requirement is a share of it, so the order of numbers is one constant. `mul` 40 = shown power is 40x the stat formula
   (the reference's scale: ~100M after a month, billions later); stats themselves are unchanged. Placeholders. */
globalThis.WonderScale=(()=>{
const mul=40;
const T=[[1,92,975,56,10,2732],[53,2460,22000,950,170,31580],[169,12550,81590,3280,1136,163800],[234,26730,144500,5314,2348,293800],[309,62670,313700,10760,4684,622800],[351,90780,482500,15630,6911,895600],[395,138300,799300,25890,7971,1570000],[437,185900,1124000,37500,9320,2247000],[491,249300,1705000,59200,11940,3170000],[567,409000,3134000,121200,16130,5609000],[646,687600,5995000,221800,23410,10500000],[717,996800,9288000,328000,29910,15260000],[775,1263000,13180000,467700,34890,20290000],[827,1569000,17930000,705800,51120,25220000],[868,2087000,24480000,982400,63900,32790000],[907,2684000,32160000,1296000,72930,42320000],[968,3657000,44200000,1892000,125700,75940000],[1017,5064000,61760000,2481000,188700,118900000],[1091,7744000,110100000,3204000,310900,195000000],[1159,12030000,168000000,4643000,471000,296100000],[1226,19320000,257600000,6738000,634700,433300000]];
const COL={atk:1,hp:2,def:3,edf:4,raw:5};
function at(L,key){const c=COL[key];L=Math.max(1,Math.min(1500,+L||1));let i=1;while(i<T.length-1&&T[i][0]<L)i++;const a=T[i-1],b=T[i];const k=Math.log(b[c]/a[c])/(b[0]-a[0]);return a[c]*Math.exp(k*(L-a[0]))}
// x what talents / companion skills of an on-curve player at that level add (pvp.js aiProcs, cpProc below), so needs and the server's
// bots follow the power players see. Cached per level.
const procMulC={};
const procMul=L=>{const k=Math.round(L);if(procMulC[k])return procMulC[k];const P=globalThis.Pvp;if(!P?.aiProcs)return 1;const q=cpProc(P.aiProcs(k));return (procMulC[k]=Math.pow(q.d*q.h,CP_G/2))};
const power=L=>at(L,'raw')*mul*procMul(L);
// Opponent stats for a fight at level L, `f` = how strong against an on-curve hero (1 = equal). Hero damage a second is about
// dpsAt(L) x her ATK (arrows, skills, pets, elf, bonuses; measured in the halls with sim saves: x10 to Lv. 567, ~x22 at Lv. 827,
// ~x44 at Lv. 1018, ~x140 at Lv. 1223, because pets and companions grow faster than her ATK), so `secs` seconds at f 1 need hp = dps x ATK x secs x f; a normal
// blow takes `blow` of her HP after her DEF (100 / (100 + DEF x .35)), and power strikes are also cut by her ELEM DEF, so `special`
// gives that part back. Placeholders, measured in the dungeon halls.
const dps=10,blow=.1,DPS=[[1,10],[567,10],[827,22],[1018,44],[1223,140]];
function dpsAt(L){L=Math.max(1,+L||1);let i=1;while(i<DPS.length-1&&DPS[i][0]<L)i++;const a=DPS[i-1],b=DPS[i];if(L>=b[0])return b[1];return a[1]*Math.pow(b[1]/a[1],(L-a[0])/(b[0]-a[0]))}
// One blow formula for dungeons and PvP (2026-12-20): a foe has DEF = CP_RHO of the curve ATK and ELEM DEF 3% of it (`armour`); her
// blows are cut by them as in pvp.js. HPK = foe health factor that keeps fight lengths where they were measured with the old blows
// (her ATK x up to 1.35 for Armor Piercing, no DEF) and the old quadratic Speed from enhancement (from the 365-day sim 2026-12-20).
const HPK=[[1,0.771],[53,0.771],[169,0.781],[234,0.856],[309,0.761],[351,0.748],[395,0.646],[437,0.58],[491,0.53],[567,0.431],[646,0.364],[717,0.357],[775,0.368],[827,0.372],[868,0.389],[907,0.396],[968,0.305],[1017,0.24],[1091,0.222],[1159,0.203],[1226,0.193]];
function hpK(L){L=Math.max(1,+L||1);let i=1;while(i<HPK.length-1&&HPK[i][0]<L)i++;const a=HPK[i-1],b=HPK[i]||a;if(L<=a[0])return a[1];if(L>=b[0])return b[1];return a[1]+(b[1]-a[1])*(L-a[0])/(b[0]-a[0])}
const armour=L=>{const A=at(L,'atk');return {def:.25*A,edef:.03*A}};
function foe(L,f=1,secs=12){const A=at(L,'atk'),H=at(L,'hp'),D=at(L,'def'),E=at(L,'edf');return {hp:Math.max(50,Math.round(dpsAt(L)*A*secs*f*hpK(L))),...armour(L),attack:Math.max(5,Math.round(blow*H*(100+D*.35)/100*f)),special:(100+E*.35)/100,power:Math.round(power(L)*f)}}
// The level whose usual power is `p` (at most `max`): foes that belong to the SERVER's level (Cloud War, Sky Rally) meet a weaker hero at this level, so she needs longer, but
// she is never struck down with one blow (user photo 2026-12-29: a Lv. 68 hero against a guard with 12 million health).
function levelFor(p,max=1500){let a=1,b=Math.max(1,max);if(!(p<power(b)))return b;while(b-a>1){const m=a+b>>1;if(power(m)<=p)a=m;else b=m}return a}
// Level gains grow with the level, like the reference's Aegis (T95: ATK +111 -> +114 a level): the n-th level adds
// 1 + G x n of its base flat stats (G .015: a room / companion at Lv. 300 gives about 3.3x, at Lv. 800 7x the old linear sum).
// Percent stats (dodge, crit, ...) stay linear. Placeholders.
const G=.015,FLAT=new Set(['attack','health','defense','penetration','elementalAttack','elementalDefense','shieldHealth']);
const grow=n=>n>0?n+G*n*(n+1)/2:0;
function lvAdd(out,per,lv){for(const [k,n] of Object.entries(per||{}))out[k]=(out[k]||0)+n*(FLAT.has(k)?grow(lv):lv);return out}
// Power from the combat formulas (CP audit 2026-12-20, user: "power must show the real use of an upgrade"): power =
// CP_C x sqrt(damage a second x effective health), both measured against a fixed reference opponent (no level in it, so power never
// dips on a level-up): its DEF is CP_RHO of her ATK, its blow CP_KAPPA of her HP, accuracy 100, dodge 10, Crit RES 20, crit 30 x1.5,
// ELEM ATK 5% of its blow, ELEM DEF 3% of her ATK, pierce 20%. The same blow rules as the fights (pvp.js, world.js): DEF against ATK,
// Armor Piercing, ELEM ATK against ELEM DEF, crits, Speed, Dodge, Block, DMG Bonus / Reduction, Shield. Linear in the flat stats.
// Shown on the old scale: CP_C x that ^ CP_G (CP_G .79 keeps the order of numbers of the old additive formula on the level curve,
// a little above it, so nobody's power dropped with the change).
// `f` = a fighter {atk,hp,def,pen,crit,cdmg,cres,acc,dodge,dmgB,dmgR,block,shield,eatk,edef,speed}. Placeholders.
const CP_C=27,CP_G=.79,CP_RHO=.25,CP_KAPPA=.1;
const cl=(n,a,b)=>Math.max(a,Math.min(b,n));
function cpParts(f){const atk=Math.max(1,f.atk||0),hp=Math.max(1,f.hp||0),rd=CP_RHO*atk,pc=Math.min(.75,.9*(f.pen||0)/rd),d=rd*(1-pc);
 const blowO=atk*(1-d/(d+.5*atk))+3*Math.max(0,(f.eatk||0)-.015*atk);
 const dps=blowO*Math.max(1,f.speed||100)/100*cl(((f.acc||100)-10)/100,.05,1)*(1+cl((f.crit||0)-20,0,95)/100*Math.max(0,(f.cdmg||150)/100-1))*Math.max(.2,1+(f.dmgB||0)/100);
 const A=CP_KAPPA*hp,D=(f.def||0)*.8,blowI=A*(1-D/(D+.5*A))+3*Math.max(0,.05*A-.5*(f.edef||0));
 const inc=Math.max(1e-9,blowI*Math.max(.2,1-(f.dmgR||0)/100)*(1-cl(f.dodge||0,0,95)/100)*(1+cl(30-(f.critResistance??f.cres??0),0,30)/100*.5)*(1-Math.min(.6,(f.block||0)/100)*.5));
 const pk=cpProc(f.pr);return {dps:dps*pk.d,ehp:(hp+(f.shield||0))*A/inc*pk.h}}
// Talents and companion skills (f.pr from Pvp.procsOf / aiProcs, 2026-12-20): the share of damage / survival they add in a ~15 s PvP
// duel (pvp.js procCd), so power counts them as the fights do. A full set adds about 15-20% of power (Lv. 882 save: +16%). Placeholders.
function cpProc(pr){if(!pr)return {d:1,h:1};const P=n=>Math.max(0,n||0)/100;
 const d=1+(pr.spark||0)/1.6+P(pr.lash)*.6+P(pr.stun)*P(pr.stunned)*.5+(pr.fury?.02:0)+(pr.thorns?.015:0);
 const h=1+Math.min(.3,((pr.heal||0)+P(pr.regen))*1.5)+Math.min(.2,P(pr.stun)*.5)+(pr.tide?.03:0)+(pr.whip?.025:0);
 return {d,h}}
function cpRaw(f){const p=cpParts(f);return Math.sqrt(p.dps*p.ehp)}
const cp=f=>CP_C*Math.pow(cpRaw(f),CP_G);
// The factor on the flat stats that gives power P (fighters are linear in them).
const cpScale=(f,P)=>Math.pow(Math.max(0,P)/CP_C,1/CP_G)/Math.max(1e-9,cpRaw(f));
return {mul,T,at,power,levelFor,foe,dps,dpsAt,DPS,blow,G,FLAT,grow,lvAdd,cp,cpRaw,cpParts,cpScale,CP_C,CP_G,CP_RHO,CP_KAPPA,HPK,hpK,armour};
})();

// How many of a material may be used now: 0 while she saves it for its Sky Cup day (`RankRush.held`), else what the bag holds.
globalThis.rushHave = (s, id) => typeof RankRush !== 'undefined' && RankRush.held(s, id) ? 0 : globalThis.WonderGear.bagCount(s, id);
