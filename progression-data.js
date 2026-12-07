/* Shared level cap and daily EXP-entry rules. Existing XP keeps its value. */
'use strict';
globalThis.WonderProgress=(()=>{
// Level curve (2026-12-07, user: "first levels fast, then slower, that is progression"): level L -> L+1 costs
// need(L) = 60 + 5 L + 0.002 L^2 (Lv.1 65, Lv.100 580, Lv.400 2,380, Lv.900 6,180, Lv.1499 ~12,050 XP). Totals: Lv.100 ~32k,
// Lv.400 ~470k, Lv.900 ~2.6M, Lv.1500 ~8M (about 2 days / 1 month / 5 months / 1.5 years at ~15k XP a day). Placeholders.
// Saves from the flat 150-per-level curve keep their level and its progress: `migrate` (save field `xpc` = 2).
const maxLevel=1500,oldPerLevel=150,curve=2,need=L=>Math.round(60+5*L+.002*L*L);
const XP_AT=[0,0];for(let L=1;L<maxLevel;L++)XP_AT[L+1]=XP_AT[L]+need(L);
const xpCap=XP_AT[maxLevel],xpAt=L=>XP_AT[Math.max(1,Math.min(maxLevel,L|0))];
const level=xp=>{xp=Math.max(0,xp||0);if(xp>=xpCap)return maxLevel;let lo=1,hi=maxLevel;while(lo<hi){const m=(lo+hi+1)>>1;if(XP_AT[m]<=xp)lo=m;else hi=m-1}return lo};
// progress inside the current level: {cur, need}; at the cap {cur:need, need}
const into=xp=>{const L=level(xp);if(L>=maxLevel){const n=need(maxLevel-1);return {cur:n,need:n}}return {cur:Math.max(0,(xp||0)-XP_AT[L]),need:need(L)}};
// kept for old callers: the cost of the next level at this XP
const xpPerLevelAt=xp=>into(xp).need,xpPerLevel=oldPerLevel;
function migrate(s){if(!s||s.xpc===curve)return s;const x=Math.max(0,+s.xp||0),L=Math.min(maxLevel,1+Math.floor(x/oldPerLevel));s.xp=L>=maxLevel?xpCap:XP_AT[L]+Math.floor((x%oldPerLevel)/oldPerLevel*need(L));s.xpc=curve;return s}
const day=now=>new Date(now===undefined?Date.now():now).toISOString().slice(0,10);
function validDaily(a){return a===undefined||!!a&&typeof a.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.day)&&Number.isFinite(Date.parse(a.day))&&new Date(a.day).toISOString().slice(0,10)===a.day&&Number.isInteger(a.used)&&a.used>=0&&a.used<=2&&Number.isSafeInteger(a.completed)&&a.completed>=0&&a.completed<=1e9;}
function daily(s,now){const today=day(now);return s.expDungeon?.day===today?{...s.expDungeon}:{day:today,used:0,completed:s.expDungeon?.completed||0};}
function consume(s,now){if(level(s.xp)>=maxLevel)return false;const a=daily(s,now);if(a.used>=2)return false;a.used++;s.expDungeon=a;return true;}
function award(s,base,bonus=0){const amount=Math.max(0,Math.min(Math.max(0,xpCap-s.xp),Math.floor(base*(1+bonus/100))));s.xp+=amount;return amount;}
return {maxLevel,xpPerLevel,xpPerLevelAt,xpCap,xpAt,need,into,level,migrate,curve,day,validDaily,daily,consume,award};
})();
