// CP audit (2026-12-20): does power (CP) follow real combat value? Runs against a save with the real PvP code (Pvp.sim, PetStats.fight).
// node scripts/sim-economy.mjs 1 --premium=<file with the SAVE line of --save> --eval=scripts/audit-cp.js   (1000 fights each side per pair)
const G=WonderGear, base=__save, clone=o=>JSON.parse(JSON.stringify(o));
const N=+(globalThis.AUDN||1000);
function fighter(s,extra){return Pvp.from(G.stats(s,extra),'x')}
// PvP: N fights with A on the left, N with A on the right; same seeds both ways
function fight(A,B){let w=0,acts=0,dA=0,dB=0,crA=0,crB=0,first=0,timeout=0;
 for(let k=0;k<N;k++){for(const sw of [0,1]){const r=sw?Pvp.sim(B,A,1000+k*7919):Pvp.sim(A,B,1000+k*7919);const aWin=sw?(!r.win&&!r.timeout?true:(r.timeout?r.hp[1]>r.hp[0]:false)):r.win;
  if(aWin)w++;acts+=r.acts.length;const ia=sw?1:0;dA+=r.st[ia].dealt;dB+=r.st[1-ia].dealt;crA+=r.st[ia].crits;crB+=r.st[1-ia].crits;if(r.first===ia)first++;if(r.timeout)timeout++;}}
 const n=2*N;return {win:w/n,acts:acts/n,dA:dA/n,dB:dB/n,first:first/n,timeout:timeout/n}}
// PvE model from world.js / dungeon-crawl.js formulas: hero hits every 100/speed s for atk*.64 (crit x critDamage), x(1+dmgB)(1+min(.35,pen/1000));
// pets: petBolt/petBoltPace of the three primary pets. Survival: normal blow x100/(100+.35 def) x(1-dmgR) x(1-dodge), pool hp+shield.
function pve(s){const st=G.stats(s);const crit=Math.min(1,st.crit/100),hit=st.attack*.64*(1+crit*(st.critDamage/100-1))*(1+st.damageBonus/100)*(1+Math.min(.35,st.penetration/1000));
 const hero=hit*st.speed/100;let pet=0;G.petTeam(s).slice(0,3).forEach((id,i)=>{if(id)pet+=G.petBolt(s,i,id,{},()=>.5)/G.petBoltPace(s,i)});
 const ehp=(st.health+st.shieldHealth)*(100+st.defense*.35)/100/(1-st.damageReduction/100)/(1-Math.min(30,st.dodge)/100);
 return {dps:hero+pet,hero,pet,ehp,power:st.power}}
const B0=fighter(base),P0=G.stats(base).power,E0=pve(base);
const pc=(a,b)=>((a/b-1)*100).toFixed(2)+'%';
const lv=n=>WonderProgress.xpAt(n);
const ups=[
 ['Pet +1 star (assist pet d43 3->4)',s=>{s.petStars.d43=4}],
 ['Pet +1 star on 3 assist pets',s=>{s.petStars.d43=4;s.petStars.d34=4;s.petStars.d40=4}],
 ['Lead pet +30 levels',s=>{const id=G.petTeam(s)[0];s.petLevels[id]=(s.petLevels[id]||1)+30}],
 ['Wings room +50 levels',s=>{s.wingroom.lv+=50}],
 ['Gear: every worn piece +20 enhance',s=>{const on=new Set(Object.values(s.equipment.equipped));for(const e of s.equipment.items)if(on.has(e.uid))e.enhance=(e.enhance||0)+20}],
 ['Mount +50 levels',s=>{s.companions.mount.level+=50}],
 ['Elf +50 levels',s=>{s.companions.elf.level+=50}],
 ['Aegis +50 levels',s=>{s.aegis.lv+=50}],
 ['Soulforge +50 levels',s=>{s.sforge.lv+=50}],
 ['Radiance +50 levels',s=>{s.radiance.lv+=50}],
 ['Starmask: every mask +10 levels',s=>{for(const m of Object.values(s.starmask.m||{}))m.l+=10}],
 ['Rank Advance +1 rank',s=>{s.advance.r+=1}],
 ['Hero +10 levels',s=>{s.xp=lv(WonderProgress.level(s.xp)+10)}],
];
const rows=[];
for(const [name,f] of ups){const s=clone(base);try{f(s)}catch(e){rows.push([name,'ERR '+e.message]);continue}
 const A=fighter(s),P=G.stats(s).power,E=pve(s),r=fight(A,B0);
 rows.push([name,pc(P,P0),(r.win*100).toFixed(1)+'%',pc(E.dps,E0.dps),pc(E.ehp,E0.ehp),r.acts.toFixed(1),pc(r.dA,r.dB)]);}
console.log('SYSTEMS  name | CP | PvP win vs equal twin | PvE dmg/s | PvE survival | blows/fight | dmg dealt vs twin');
for(const r of rows)console.log(r.join(' | '));
// mirror check
const m=fight(B0,B0);console.log('MIRROR win',m.win,'acts',m.acts.toFixed(1),'first mover share',m.first,'timeouts',m.timeout);
console.log('BASE',JSON.stringify({P0,pveDps:E0.dps|0,hero:E0.hero|0,pet:E0.pet|0,ehp:E0.ehp|0}));
// ---- per stat: what one stat upgrade does to CP and to fights ----
const probes=[['ATK +3%',{attack:G.stats(base).attack*.03/1.6}],['HP +3%',{health:G.stats(base).health*.03/1.3}],['DEF +3%',{defense:G.stats(base).defense*.03/1.3}],
 ['Armor Pierce +10%',{penetration:G.stats(base).penetration*.1}],['Element ATK +20%',{elementalAttack:G.stats(base).elementalAttack*.2}],['Element DEF +20%',{elementalDefense:G.stats(base).elementalDefense*.2}],
 ['Shield HP +50%',{shieldHealth:G.stats(base).shieldHealth*.5}],['Crit DMG +20 pts',{critDamage:20}],['Speed +30',{speed:30}],['Accuracy +20',{accuracy:20}],
 ['Block +5',{block:5}],['DMG Bonus +3',{damageBonus:3}],['DMG Reduction +3',{damageReduction:3}],['Crit Rate +5 (capped 75)',{crit:5}],['Crit RES +5 (capped 30)',{critResistance:5}],['Dodge +5 (capped 30)',{dodge:5}]];
console.log('\nSTATS  name | CP | PvP win | blows/fight | dmg dealt vs twin');
for(const [name,x] of probes){const A=fighter(base,x),P=G.stats(base,x).power,r=fight(A,B0);console.log([name,pc(P,P0),(r.win*100).toFixed(1)+'%',r.acts.toFixed(1),pc(r.dA,r.dB)].join(' | '))}
// ---- CP gaps built by real upgrades along three routes ----
function bis(make,target){let lo=0,hi=4000;for(let i=0;i<30;i++){const m=(lo+hi)/2,s=make(m);if(G.stats(s).power<target)lo=m;else hi=m}return make(hi)}
const routes={
 'Offense (Soulforge + Hallowed + lead pet)':m=>{const s=clone(base);s.sforge.lv+=Math.round(m*.5);s.holyw.lv+=Math.round(m*.5);return s},
 'Defense (Radiance + Aegis + Wings)':m=>{const s=clone(base);s.radiance.lv+=Math.round(m*.4);s.aegis.lv+=Math.round(m*.3);s.wingroom.lv+=Math.round(m*.3);return s},
 'Companions (all six +levels)':m=>{const s=clone(base);for(const k of Object.keys(s.companions))s.companions[k].level+=Math.round(m*.25);return s},
};
console.log('\nGAPS  route | target | CP | PvP win | blows | dmg dealt vs twin');
const built={};
for(const g of [0,.05,.1,.15,.3])for(const [rn,mk] of Object.entries(routes)){const s=g?bis(mk,P0*(1+g)):clone(base);const P=G.stats(s).power,A=fighter(s),r=fight(A,B0);built[rn+g]=A;
 console.log([rn,'+'+g*100+'%',pc(P,P0),(r.win*100).toFixed(1)+'%',r.acts.toFixed(1),pc(r.dA,r.dB)].join(' | '))}
console.log('\nSAME CP, different routes (+10% each):');
const ks=Object.keys(routes);for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const r=fight(built[ks[i]+.1],built[ks[j]+.1]);console.log(ks[i],'vs',ks[j],(r.win*100).toFixed(1)+'%')}
// ---- luck: how wide is a single fight ----
console.log('\nLUCK: form +-'+Pvp.luck*100+'% per side per fight, blow spread +-'+Pvp.spread*100+'%');
// ---- pets: Pet Siege (pets vs pets) ----
const team=G.petTeam(base).slice(0,5).filter(Boolean);
const mk=(bump,atkMul)=>team.map((id,i)=>{const st=PetStats.of(base,id);const sb=i===0&&bump?1:0;const o={stars:PetStats.starsOf(base,id)+sb,evo:PetEvo?PetEvo.stage(base,id):0,badge:G.badgeRank(base,id),level:G.petLevel(base,id)};const atk=G.petAttack(base,id)*(sb?1.1:1)*(i>0||!bump?atkMul:1);return PetStats.build(id,atk,o)});
function pf(A,B){let w=0;for(let k=0;k<N;k++){if(PetStats.fight(A,B,1+k*31).win)w++;const r=PetStats.fight(B,A,1+k*31);if(!r.win)w++}return w/(2*N)}
console.log('\nPET SIEGE (5 pets vs 5 pets, real PetStats.fight)');
console.log('team with lead pet +1 star vs same team:',(pf(mk(1,1),mk(0,1))*100).toFixed(1)+'%');
for(const g of [.05,.1,.2,.3])console.log(`lead pet +1 star vs a team with +${g*100}% ATK on all pets:`,(pf(mk(1,1),mk(0,1+g))*100).toFixed(1)+'%');
console.log('one pet share of hero ATK through lending:',(G.petAttack(base,team[0])*3/G.stats(base).attack*100).toFixed(2)+'%','whole team:',(G.petTeamAttack(base)*3/G.stats(base).attack*100).toFixed(1)+'%');
// luck sensitivity
for(const L of [.3,.15,.08]){Pvp.luck=L;const s=bis(routes['Companions (all six +levels)'],P0*1.1),s5=bis(routes['Companions (all six +levels)'],P0*1.05);console.log('luck +-'+L*100+'%: +5% CP wins',(fight(fighter(s5),B0).win*100).toFixed(1)+'%',' +10% CP wins',(fight(fighter(s),B0).win*100).toFixed(1)+'%')}
Pvp.luck=.3;
