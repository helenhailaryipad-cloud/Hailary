/* Shared level cap and daily EXP-entry rules. Existing XP keeps its value. */
'use strict';
globalThis.WonderProgress=(()=>{
// Level curve (2026-12-07, user: "first levels fast, then slower, that is progression"; then: "at first there was a level push
// to about 300, even a competition who gets there first"): level L -> L+1 costs need(L) = 40 + 1.681 L + 0.006926 L^2
// (Lv.1 42, Lv.100 277, Lv.300 1,168, Lv.900 7,162, Lv.1499 ~18,100 XP). Totals: Lv.100 ~14.6k, Lv.300 ~149k, Lv.900 ~2.4M,
// Lv.1500 ~9.7M (about 1 day / 10 days / 5 months / 1.8 years at ~15k XP a day). Placeholders.
// Older saves keep their level and its progress: `migrate` (save field `xpc`: none = flat 150 a level, 2 = the first curve).
const maxLevel=1500,oldPerLevel=150,curve=3,need=L=>Math.round(40+1.681*L+.006926*L*L),need2=L=>Math.round(60+5*L+.002*L*L);
const XP_AT=[0,0];for(let L=1;L<maxLevel;L++)XP_AT[L+1]=XP_AT[L]+need(L);
const xpCap=XP_AT[maxLevel],xpAt=L=>XP_AT[Math.max(1,Math.min(maxLevel,L|0))];
const level=xp=>{xp=Math.max(0,xp||0);if(xp>=xpCap)return maxLevel;let lo=1,hi=maxLevel;while(lo<hi){const m=(lo+hi+1)>>1;if(XP_AT[m]<=xp)lo=m;else hi=m-1}return lo};
// progress inside the current level: {cur, need}; at the cap {cur:need, need}
const into=xp=>{const L=level(xp);if(L>=maxLevel){const n=need(maxLevel-1);return {cur:n,need:n}}return {cur:Math.max(0,(xp||0)-XP_AT[L]),need:need(L)}};
// kept for old callers: the cost of the next level at this XP
const xpPerLevelAt=xp=>into(xp).need,xpPerLevel=oldPerLevel;
const XP2=[0,0];for(let L=1;L<maxLevel;L++)XP2[L+1]=XP2[L]+need2(L);
// old level and the share of it already done, from the save's own curve
function oldPlace(x,c){if(c===2){if(x>=XP2[maxLevel])return [maxLevel,0];let lo=1,hi=maxLevel;while(lo<hi){const m=(lo+hi+1)>>1;if(XP2[m]<=x)lo=m;else hi=m-1}return [lo,(x-XP2[lo])/need2(lo)]}const L=Math.min(maxLevel,1+Math.floor(x/oldPerLevel));return [L,(x%oldPerLevel)/oldPerLevel]}
function migrate(s){if(!s||s.xpc===curve)return s;const [L,f]=oldPlace(Math.max(0,+s.xp||0),s.xpc);s.xp=L>=maxLevel?xpCap:XP_AT[L]+Math.floor(Math.min(.999,f)*need(L));s.xpc=curve;return s}
const day=now=>new Date(now===undefined?Date.now():now).toISOString().slice(0,10);
function validDaily(a){return a===undefined||!!a&&typeof a.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.day)&&Number.isFinite(Date.parse(a.day))&&new Date(a.day).toISOString().slice(0,10)===a.day&&Number.isInteger(a.used)&&a.used>=0&&a.used<=2&&Number.isSafeInteger(a.completed)&&a.completed>=0&&a.completed<=1e9;}
function daily(s,now){const today=day(now);return s.expDungeon?.day===today?{...s.expDungeon}:{day:today,used:0,completed:s.expDungeon?.completed||0};}
function consume(s,now){if(level(s.xp)>=maxLevel)return false;const a=daily(s,now);if(a.used>=2)return false;a.used++;s.expDungeon=a;return true;}
function award(s,base,bonus=0){const amount=Math.max(0,Math.min(Math.max(0,xpCap-s.xp),Math.floor(base*(1+bonus/100))));s.xp+=amount;return amount;}
return {maxLevel,xpPerLevel,xpPerLevelAt,xpCap,xpAt,need,into,level,migrate,curve,day,validDaily,daily,consume,award};
})();
