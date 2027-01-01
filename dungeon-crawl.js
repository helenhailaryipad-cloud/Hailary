'use strict';
const CRAWL_ROOMS=['Outer Gate','Guardian Hall','Boss Sanctum'];
const BOSS_STANDOFF = 265;
// This lane leaves room above a fully extended wing and below the boss's feet.
const BOSS_LANE = {right:520, top:358, bottom:390};
// Reina's deployed pets (the three Primary Pets) come into every hall with her. They trail behind her and, once the
// enemy is engaged, each sends a bolt every 2.4 s for 35% of its own ATK. This is on top of the ATK they lend Reina.
const PET_SPOTS=[[-74,-22],[-160,0],[-100,66]],PET_HIT=.35,PET_PACE=2.4;
const PET_ULT_FIRST=5,PET_ULT_EVERY=12,PET_ULT_MUL=4,PET_ULT_S=2.1,PET_ULT_Y=180;
// The ultimate's name follows the pet's colour.
function petUltName(id){const col=(typeof item==='function'&&item(id)?.color)||'#ffaa44',n=parseInt(String(col).slice(1,7),16)||0,r=(n>>16)/255,gg=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);let h=0;
 if(mx>mn){const d=mx-mn;h=mx===r?((gg-b)/d+6)%6:mx===gg?(b-r)/d+2:(r-gg)/d+4;h*=60}
 if(mx-mn<.12)return 'Moonlit Howl';return [[22,'Emberstorm'],[62,'Sunburst Roar'],[165,'Verdant Tempest'],[255,'Tidal Crash'],[310,'Starfall Surge'],[345,'Rosefire Rush'],[361,'Emberstorm']].find(x=>h<x[0])[1]}
function petArtId(id){if(typeof MrPets!=='undefined'&&MrPets.is(id)&&typeof S!=='undefined')return MrPets.art(S,id);return Number(id.slice(1))>3?'familiar-'+id.slice(1):id}
// Pet animation (user: "animate the three pets beside her"): sheets `pet-anim-<art>` from scripts/build-pet-anim.py hold
// three cells (painting, breath, attack); the pet's picture square sits at PET_ANIM_PAD..+PET_ANIM_SQ of a cell, so a
// frame lines up with the plain picture. Idle and strike: see drawPetAnim.
// Units: the cell is drawn as 640 units whatever its pixel size (the sheets are built at 1280 px since 2026-12-01).
const PET_ANIM_CELL=640,PET_ANIM_SQ=492,PET_ANIM_PAD=74,PET_ANIM_IDLE=1.3;
const PET_ANIM_IDS=new Set(['d0','d1','d2','d3',...Array.from({length:51},(_,i)=>'familiar-'+(i+4))]);
// Smooth since 2026-12-06 (user: "the pets jerk somehow, make the animation smoother"); ONE picture since 2026-12-07 (user:
// "smooth animation, not switching the two"): the painted pose (cell 0) is never swapped for another. It breathes from the
// feet (PET_BREATH_*), sways slowly about the feet (PET_SWAY_*), and a strike is squash, stretch and a soft light on the same
// picture (`atk` 0..1, see petKickShape); the caller adds the lunge / hop.
const PET_BREATH_S=2.6,PET_BREATH_Y=.022,PET_BREATH_X=.008,PET_KICK=.5,PET_SWAY_S=5.2,PET_SWAY_DEG=1.6,PET_STRIKE_X=.07,PET_STRIKE_Y=.05,PET_STRIKE_GLOW=16;
// Envelope of one pet strike from f = 0 (fired) to 1 (done): eased in and out; lunge out and back.
function petKickShape(f){f=Math.max(0,Math.min(1,f));const e=x=>x*x*(3-2*x);return {atk:f<=0||f>=1?0:e(Math.min(1,f/.3,(1-f)/.45)),lunge:Math.sin(Math.PI*f)}}
// How far a pet's paws stand above the ground line in its picture (some are painted higher): so its shadow lies right under it. Measured once a picture.
const PET_FEET={};function petFoot(art,im){if(PET_FEET[art]!==undefined)return PET_FEET[art];let v=0;try{const n=128,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d',{willReadFrequently:true}),h=im.naturalHeight;x.drawImage(im,0,0,h,h,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let y=n-1,k=0;for(;y>n/2;y--){k=0;for(let i=0;i<n;i++)if(d[(y*n+i)*4+3]>70)k++;if(k>3)break}if(y>n/2)v=Math.max(0,PET_ANIM_PAD+PET_ANIM_SQ-(y+1)/n*PET_ANIM_CELL-6)}catch{}return PET_FEET[art]=v}
function drawPetAnim(c,id,x,floor,w,h,t,atk){
 const art=petArtId(id),im=typeof artBitmap==='function'?artBitmap('pet-anim-'+art):null;
 if(!im?.complete||!im.naturalWidth)return drawArtSprite(c,art,x,floor,w,h);
 const a=atk===true?1:Math.max(0,Math.min(1,+atk||0)),still=typeof motionAllowed==='function'&&!motionAllowed();
 const b=still?0:Math.sin(t/PET_BREATH_S*Math.PI*2)*(1-a),sy=(1+PET_BREATH_Y*b)*(1-PET_STRIKE_Y*a),sx=(1-PET_BREATH_X*b)*(1+PET_STRIKE_X*a);
 const rot=still?0:Math.sin(t/PET_SWAY_S*Math.PI*2+.8)*PET_SWAY_DEG*Math.PI/180;
 const size=Math.min(w,h),k=size/PET_ANIM_SQ;floor+=petFoot(art,im)*k;const cell=im.naturalHeight,S=PET_ANIM_CELL*k,dx=-size/2-PET_ANIM_PAD*k,dy=-size-PET_ANIM_PAD*k;
 c.save();c.translate(x,floor);c.rotate(rot);c.scale(sx,sy);
 if(a>0)softRim(c,im,0,0,cell,cell,dx,dy,S,S,'rgba(255,246,200,.85)',PET_STRIKE_GLOW,a);
 c.drawImage(im,0,0,cell,cell,dx,dy,S,S);
 c.restore();return true;
}
// The same on the home screen, without a canvas: one SVG picture breathing from the feet, swaying slowly about them, and
// now and then a little pounce (crouch, hop with a stretch, squash on landing), all spline-eased SMIL; `delay` keeps the
// three pets out of step.
const PET_HOME_CYCLE=8.4,PET_HOP=34;
function petAnimSvg(id,delay=0){
 const art=petArtId(id),C=PET_ANIM_CELL,src=artPath('pet-anim-'+art),fx=C/2,fy=PET_ANIM_PAD+PET_ANIM_SQ,ease='.45 0 .55 1';
 const sm=(n,e=ease)=>Array(n).fill(e).join(';');
 const breathe=`<animateTransform attributeName="transform" type="scale" dur="${PET_BREATH_S}s" begin="-${(delay*.7).toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" values="1 1;${1-PET_BREATH_X} ${1+PET_BREATH_Y};1 1" keySplines="${sm(2)}"/>`;
 const sway=`<animateTransform attributeName="transform" type="rotate" dur="${PET_SWAY_S}s" begin="-${(delay*1.3).toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" values="${-PET_SWAY_DEG};${PET_SWAY_DEG};${-PET_SWAY_DEG}" keySplines="${sm(2)}"/>`;
 // pounce: rest, crouch, take off, top, land, settle
 const kt='0;.78;.82;.86;.9;.94;1',cyc=`dur="${PET_HOME_CYCLE}s" begin="-${delay}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${sm(6)}"`;
 const hop=`<animateTransform attributeName="transform" type="translate" ${cyc} values="0 0;0 0;0 0;0 ${-PET_HOP};0 0;0 0;0 0"/>`;
 const squash=`<animateTransform attributeName="transform" type="scale" ${cyc} values="1 1;1 1;1.05 .93;.96 1.07;1.05 .94;1 1;1 1"/>`;
 return `<svg class="pet-anim" viewBox="${PET_ANIM_PAD} ${PET_ANIM_PAD} ${PET_ANIM_SQ} ${PET_ANIM_SQ}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><clipPath id="petAnimCell"><rect width="${C}" height="${C}"/></clipPath><g transform="translate(${fx} ${fy})"><g>${hop}<g>${squash}<g>${sway}<g>${breathe}<g transform="translate(${-fx} ${-fy})" clip-path="url(#petAnimCell)"><image href="${src}" x="0" y="0" width="${C*3}" height="${C}"/></g></g></g></g></g></g></svg>`;
}
function crawlPets(g){
 const a=g.crawl;if(a.pets)return a.pets;
 // `slot` is the pet's Primary Pet slot (its talents and gear live there); `i` is its place in the line behind Reina.
 const team=typeof WonderGear==='undefined'||typeof S==='undefined'?[]:WonderGear.petTeam(S).slice(0,3).map((id,slot)=>({id,slot})).filter(x=>x.id);
 a.pets=team.map(({id,slot},i)=>({id,slot,i,x:petSpot(a.hero,i)[0],y:petSpot(a.hero,i)[1],cd:1.2+i*.8,kick:0,count:0,fired:false,st:typeof PetStats!=='undefined'?PetStats.of(S,id):null}));a.petShots=[];
 return a.pets;
}
// The three pets keep their spacing as a group (user: they stood in a clump and hid each other): near the floor's edges the
// whole group slides (y) or narrows (x) instead of each pet being clamped onto the same line.
const PET_FLOOR=[232,378],PET_LEFT=34;
function petSpot(h,i,shift=0){
 if(typeof game!=='undefined'&&game?.mode==='exp')return [h.x+shift+[-62,-134,-206][i],h.y+[72,96,74][i]];/* the friends stand behind her there, the pets in front */
 const ys=PET_SPOTS.map(o=>o[1]),lo=h.y+Math.min(...ys),hi=h.y+Math.max(...ys);
 const dy=hi>PET_FLOOR[1]?PET_FLOOR[1]-hi:lo<PET_FLOOR[0]?PET_FLOOR[0]-lo:0;
 const far=-Math.min(...PET_SPOTS.map(o=>o[0])),ox=crawlView().OX,left=PET_LEFT-Math.min(130,ox),/* a lying iPad shows more floor: the pets stand clear of her wings there */want=far*(ox>100?1.35:1),room=h.x+shift-left,sx=(room<want?Math.max(.4*far,room):want)/far;
 return [Math.max(left,h.x+shift+PET_SPOTS[i][0]*sx),h.y+PET_SPOTS[i][1]+dy];
}
function movePets(g,dt){
 const a=g.crawl,h=a.hero,shift=g.ally?-44:0;
 for(const p of crawlPets(g)){
  const [tx,ty]=petSpot(h,p.i,shift),k=Math.min(1,dt*(4.4-p.i*.7));
  p.moving=Math.hypot(tx-p.x,ty-p.y)>4;p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k;p.kick=Math.max(0,p.kick-dt);
 }
 for(const shot of a.petShots){shot.life-=dt;if(shot.life<=0&&shot.role!==undefined)petFxAdd(a,{k:'boom',x:shot.tx,y:shot.ty,col:shot.color,life:shot.ult?.8:shot.crit?.62:.48,sz:(shot.sz||1)*(shot.crit?1.45:1)*(shot.ult?1.6:1),crit:shot.crit,ult:shot.ult,role:shot.role,rot:Math.random()*6.3})}
 a.petShots=a.petShots.filter(shot=>shot.life>0);if(a.petFx){for(const f of a.petFx)f.life-=dt;a.petFx=a.petFx.filter(f=>f.life>0)}
}
// Talents that keep Reina alive: Mending Breath (2% every 15 s of a fight) and Last Stand (15% when below 30%, 60 s).
function talentGuard(g,dt){
 const t=g.talents??=WonderGear.guardTalents(S),a=g.crawl;
 if(t.mend&&a.engaged&&!a.exitReady&&g.enemy.hp>0){g.mendCD=(g.mendCD??15)-dt;
  if(g.mendCD<=0){g.mendCD=15;if(g.hp<g.maxhp){const heal=Math.round(g.maxhp*.02*t.mend);g.hp=Math.min(g.maxhp,g.hp+heal);battleLog('Mending Breath restores '+heal+' health.')}}}
 g.standCD=Math.max(0,(g.standCD||0)-dt);
 if(t.stand&&g.hp>0&&g.hp<g.maxhp*.3&&g.standCD<=0){g.standCD=60;const heal=Math.round(g.maxhp*.15*t.stand);g.hp=Math.min(g.maxhp,g.hp+heal);
  if(!g.auto)g.particles.push({text:'LAST STAND +'+heal,x:a.hero.x-60,y:a.hero.y-130,color:'#b6ff9e',life:1.4});battleLog('Last Stand restores '+heal+' health.')}
}
// Power strikes: Steadfast may shrug one off (once every 15 s), Bulwark lowers its damage.
function petShrug(g){const t=g.talents??=WonderGear.guardTalents(S);if(!t.steady||g.clock-(g.steadyAt??-99)<WonderGear.talentNums.steadyEvery)return false;
 if(Math.random()>=1-(1-WonderGear.talentOdds.steady)**t.steady)return false;g.steadyAt=g.clock;return true}
function petBulwark(g){const t=g.talents??=WonderGear.guardTalents(S);return Math.max(.5,1-WonderGear.talentNums.bulwark*t.bulwark)}
// A hit has landed on Reina: pets with Riposte answer at once, pets with Aftershock charge their next bolt.
function petCounter(g){
 const a=g.crawl;if(!a||g.ended||a.exitReady||g.enemy.hp<=0||typeof WonderGear==='undefined'||typeof S==='undefined')return;
 const guard=g.talents??=WonderGear.guardTalents(S);
 for(let k=0;k<guard.thorn;k++)if(Math.random()<WonderGear.talentOdds.thorn){g.particles.push({text:'THORN ECHO',x:a.hero.x-40,y:a.hero.y-150,color:'#9dff8a',life:.9});battleDamage(Math.max(1,Math.round(g.stats.attack*WonderGear.talentNums.thorn)));if(g.ended||a.exitReady||g.enemy.hp<=0)return;break}
 for(const p of crawlPets(g)){
  const have=WonderGear.talentIds(S,p.slot);
  if(have.includes('aftershock'))p.charged=true;
  if(!have.includes('riposte')||g.clock-(p.riposteAt??-99)<WonderGear.riposteEvery)continue;
  p.riposteAt=g.clock;p.kick=PET_KICK;
  petFire(g,p,{life:.3,color:'#7fffd0'});
  g.particles.push({text:'RIPOSTE',x:p.x-20,y:p.y-70,color:'#7fffd0',life:.9});
  battleDamage(WonderGear.petBolt(S,p.slot,p.id,{riposte:true,enemyRatio:g.enemy.hp/g.enemy.maxhp,boss:!!g.enemy.boss,count:0}),false,'pet');
  if(g.ended||a.exitReady||g.transition>0)return;
 }
}
function petSupport(g,dt){
 const a=g.crawl;if(!a||g.ended)return false;
 if(typeof WonderGear!=='undefined'&&typeof S!=='undefined')talentGuard(g,dt);
 if(typeof heroTalentTick==='function')heroTalentTick(g,dt);
 // Mount skills Hearthmane / Verdant Stride: a heal every CompUp.mountEvery seconds while the hero fights.
 if(typeof CompUp!=='undefined'&&typeof S!=='undefined'&&a.engaged&&!a.exitReady&&g.hp>0&&g.hp<g.maxhp&&(CompUp.mountOn(S,0)||CompUp.mountOn(S,1))){
  a.mountCd=(a.mountCd??CompUp.mountEvery)-dt;
  if(a.mountCd<=0){a.mountCd=CompUp.mountEvery;const h=Math.min(g.maxhp-g.hp,CompUp.mountHeal(S,g.maxhp));if(h>0){g.hp+=h;if(!g.auto)g.particles.push({text:'+'+fmt(Math.round(h)),x:a.hero.x,y:a.hero.y-110,color:'#9dff8a',life:1})}}}
 if(a.exitReady||!a.engaged||g.enemy.hp<=0||g.transition>0){g.poison=null;return false}
 if(g.poison){if(g.clock>=g.poison.until)g.poison=null;else{g.poison.acc+=dt;if(g.poison.acc>=1){g.poison.acc-=1;
  g.particles.push({text:'POISON',x:a.enemy.x+30,y:a.enemy.y-120,color:'#b98cff',life:.8});battleDamage(Math.max(1,Math.round(g.enemy.maxhp*WonderGear.talentNums.poisonShare)));if(g.ended||a.exitReady||g.transition>0)return true}}}
 // Elf skill Sparkstrike (active): a bolt every second for 100% of the Elf's ATK (CompUp.sparkPace / sparkShare).
 if(typeof CompUp!=='undefined'&&typeof S!=='undefined'&&CompUp.skillLv(CompUp.comp(S,'elf').level,0,'elf')){
  a.elfCd=(a.elfCd??CompUp.sparkPace)-dt;
  if(a.elfCd<=0){a.elfCd=CompUp.sparkPace;if(g.elfAtk==null)g.elfAtk=CompUp.sparkAtk(S);
   if(a.petShots)a.petShots.push({x:a.hero.x+26,y:a.hero.y-96,tx:a.enemy.x,ty:a.enemy.y-(g.enemy.boss?110:70),life:.3,max:.3,color:'#9be8ff',sz:.8});
   battleDamage(Math.max(1,Math.round(g.elfAtk*CompUp.sparkShare)),false,'pet');if(g.ended||a.exitReady||g.transition>0)return true}}
 const pets=crawlPets(g);
 if(pets.length&&!a.petsHailed){a.petsHailed=true;battleLog(pets.map(p=>item(p.id).name).join(', ')+(pets.length>1?' fight':' fights')+' beside '+heroNm()+'.');}
 // Pet's Ultimate (user 2026-12-11, photo of the reference's fight with the pet's "Blazing Inferno" banner): every
 // PET_ULT_EVERY seconds of fighting the lead pet unleashes its ultimate for PET_ULT_MUL of its bolt; a banner with the pet
 // and the skill's name sweeps across the hall (drawPetUlt). Placeholders.
 const ultPet=pets.find(q=>!(typeof MrPets!=='undefined'&&MrPets.is(q.id)));   // a Mythic pet casts its own skill instead (below)
 if(ultPet){a.ultCd=(a.ultCd??PET_ULT_FIRST)-dt;if(a.ultCd<=0){a.ultCd=PET_ULT_EVERY;const p=ultPet,col=item(p.id).color||'#ffb050';p.kick=PET_KICK;
  g.ult={id:p.id,name:petUltName(p.id),pet:item(p.id).name,col,at:g.clock};(g.skillAt||(g.skillAt={})).ultCD=g.clock;
  petFire(g,p,{life:.4,color:col,sz:2.6,ult:true});
  battleDamage(Math.round(WonderGear.petBolt(S,p.slot,p.id,{enemyRatio:g.enemy.hp/g.enemy.maxhp,boss:!!g.enemy.boss,count:0})*PET_ULT_MUL),false,'ult');battleLog(item(p.id).name+' unleashes '+g.ult.name+'!');
  if(g.ended||a.exitReady||g.transition>0)return true}}
 // Mythic pets (mrpets.js): their own active skill every MrPets.cd seconds, with the ultimate banner
 if(g.mrShieldUntil&&g.clock>g.mrShieldUntil){g.shield=0;g.mrShieldUntil=0}
 if(typeof MrPets!=='undefined')for(const p of pets){const m=MrPets.byId(p.id);if(!m||!MrPets.owns(S,p.id))continue;p.mrCd=(p.mrCd??MrPets.first)-dt;if(p.mrCd>0)continue;p.mrCd=MrPets.cd;p.kick=PET_KICK;
  g.ult={id:p.id,name:m.skill,pet:MrPets.formName(S,p.id),col:m.color,at:g.clock};
  petFire(g,p,{life:.45,color:m.color,sz:3,ult:true});
  const d=WonderGear.petBolt(S,p.slot,p.id,{enemyRatio:g.enemy.hp/g.enemy.maxhp,boss:!!g.enemy.boss,count:0})*MrPets.skillPct(S,p.id)/100*(m.bossMul&&g.enemy.boss?m.bossMul:1);
  if(m.shield){const sh=Math.round(g.maxhp*m.shield);g.shield=Math.max(g.shield||0,sh);g.maxshield=Math.max(g.maxshield||0,sh);g.mrShieldUntil=g.clock+10;g.stunFree=Math.max(g.stunFree||0,0)}
  if(m.stun&&g.enemy.hp>0&&typeof stunFoe==='function'&&stunFoe(g,m.stun))g.particles.push({text:'SHADOW BIND',x:a.enemy.x-40,y:a.enemy.y-160,color:'#d8b4ff',life:1});
  battleDamage(Math.max(1,Math.round(d)),false,'ult');battleLog(m.name+' casts '+m.skill+'!');
  if(g.ended||a.exitReady||g.transition>0)return true}
 for(const p of pets){
  p.cd-=dt;if(p.cd>0)continue;p.cd=WonderGear.petBoltPace(S,p.slot)*(p.st?PetStats.dun(p.st).pace:1);p.kick=PET_KICK;p.count++;
  const ctx={first:!p.fired,enemyRatio:g.enemy.hp/g.enemy.maxhp,boss:!!g.enemy.boss,count:p.count,charged:!!p.charged,mrShield:g.clock<(g.mrShieldUntil||0)};
  let bolt=WonderGear.petBolt(S,p.slot,p.id,ctx),pc=false;if(p.st){const b=PetStats.bolt(p.st,bolt);bolt=b.dmg;pc=b.crit}
  petFire(g,p,{life:.36,color:item(p.id).color,sz:typeof PetEvo!=='undefined'?PetEvo.size(S,p.id):1,crit:!!(ctx.crit||pc)});
  battleDamage(bolt,false,ctx.crit||pc?'crit':'pet');p.fired=true;p.charged=false;
  if(ctx.stun&&g.enemy.hp>0&&(typeof stunFoe!=='function'||stunFoe(g,WonderGear.talentNums.stun))){g.particles.push({text:'STUNNED',x:a.enemy.x+60,y:a.enemy.y+4,color:'#fff3a0',life:1});battleLog('Stunning Bash stuns '+g.enemy.name+'.')}
  if(ctx.poison&&g.enemy.hp>0){g.poison={until:g.clock+WonderGear.talentNums.poisonSecs,acc:0};battleLog('Toxic Blade poisons '+g.enemy.name+'.')}
  if(g.ended||a.exitReady||g.transition>0)return true;
 }
 return false;
}
// Pet stats in the halls (2026-12-19): a Guardian pet may take half of a blow meant for the hero.
function petGuard(g){ if(!g.crawl||typeof PetStats==='undefined')return 1;const pets=crawlPets(g),ch=PetStats.guardChance(pets.map(p=>p.st));
 if(!ch||Math.random()>=ch)return 1;const gp=pets.find(p=>p.st&&p.st.role==='guardian');if(gp)gp.kick=PET_KICK;
 if(!g.auto)g.particles.push({text:'GUARD',x:g.crawl.hero.x-40,y:g.crawl.hero.y-140,color:'#9cc6ff',life:.9});return 1-PetStats.guardCut; }
// Pet Evolution glow in the halls and the Cloud War fight: a soft radial light behind an evolved pet and a thin ring on
// the ground, in the stage colour (Dawnborn green, Starlit blue, Mythic gold). Plain gradients, no ctx.filter (Safari).
function petEvoRgba(hex,a){const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function drawPetEvoGlow(c,id,x,floor,size,t){
 if(typeof PetEvo==='undefined'||typeof S==='undefined')return;
 const n=PetEvo.stage(S,id);if(!n)return;
 const col=PetEvo.stages[n].col,still=typeof motionAllowed==='function'&&!motionAllowed(),pulse=still?1:.92+.08*Math.sin(t*2.1),r=size*(.78+.1*n)*pulse,cy=floor-size*.42;
 c.save();
 const glow=c.createRadialGradient(x,cy,0,x,cy,r);glow.addColorStop(0,petEvoRgba(col,.55+.1*n));glow.addColorStop(.45,petEvoRgba(col,.3+.06*n));glow.addColorStop(1,petEvoRgba(col,0));
 c.globalCompositeOperation='lighter';c.fillStyle=glow;c.beginPath();c.arc(x,cy,r,0,Math.PI*2);c.fill();c.globalCompositeOperation='source-over';
 c.strokeStyle=petEvoRgba(col,.6+.1*n);c.lineWidth=2+n*.7;c.beginPath();c.ellipse(x,floor-1,size*.5,size*.13,0,0,Math.PI*2);c.stroke();
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.beginPath();c.ellipse(x,floor-1,size*.5,size*.13,0,0,Math.PI*2);c.stroke();
 if(!still)for(let k=0;k<2+2*n;k++){const ph=(t*.55+k/(2+2*n))%1,a=k*2.39,px=x+Math.cos(a)*size*.42*(1-ph*.3),py=floor-ph*size*1.05,rr=1.6+n*.5;
  c.fillStyle=petEvoRgba(col,(1-ph)*.9);c.beginPath();c.arc(px,py,rr+1.5,0,Math.PI*2);c.fill();c.fillStyle=`rgba(255,255,255,${(1-ph)*.9})`;c.beginPath();c.arc(px,py,rr*.6,0,Math.PI*2);c.fill()}
 c.restore();
}
// Pets in action (2026-12-19, user: "they fight in dungeons, so let them shoot, jump, explode"): every role moves and shoots its
// own way. Striker leaps and throws a comet, Swift dashes forward with afterimages and fires a streak, Mystic floats on a rune
// circle and casts an orb with orbiting sparks, Guardian stomps (a ring on the floor) and lobs a heavy orb high. A flash at the
// mouth on every shot, an explosion on the enemy where it lands (bigger on a crit, with rays and a star on an ultimate).
const PET_FX_MAX=48,PET_ARC={striker:26,swift:6,mystic:34,guardian:70};
function petFxAdd(a,f){const q=a.petFx||(a.petFx=[]);f.max=f.life;q.push(f);if(q.length>PET_FX_MAX)q.splice(0,q.length-PET_FX_MAX)}
function petFire(g,p,o){const a=g.crawl,role=p.st?p.st.role:'',x=p.x+16+(role==='swift'?26:0),y=p.y-34-(role==='mystic'?12:role==='striker'?10:0);
 a.petShots.push({x,y,tx:a.enemy.x-34+Math.random()*50,ty:a.enemy.y-(g.enemy.boss?110:70)-30+Math.random()*70,life:o.life*(role==='swift'?.7:role==='guardian'?1.25:1),max:o.life*(role==='swift'?.7:role==='guardian'?1.25:1),color:o.color,sz:o.sz||1,crit:o.crit,ult:o.ult,role,seed:Math.random()*6.3});
 p.act=role;petFxAdd(a,{k:'muzzle',x,y,col:o.color,life:.26,sz:(o.sz||1)*(o.ult?1.5:1)});}
function petShotPos(s,t){const amp=(PET_ARC[s.role]??20)*(s.ult?1.4:1);return [s.x+(s.tx-s.x)*t,s.y+(s.ty-s.y)*t-Math.sin(t*Math.PI)*amp]}
function petGlowDot(c,x,y,r,col,alpha){const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.4,col);gr.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=alpha;c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
// A pet's shot is a painted picture in its colour (2027-01-01): striker a star comet, swift a winged arrow, mystic a spirit fox,
// guardian a heavy turning burst. The Ultimate has no shot: the pet itself leaps (drawUltLeap).
const PET_SHOT_PIC={striker:[1,74],swift:[2,70],mystic:[0,74],guardian:[3,52]};
function drawPetShot(c,g,s){
 if(s.ult&&motionAllowed())return;
 const t=1-s.life/s.max,[x,y]=petShotPos(s,t),[u,v]=petShotPos(s,Math.max(0,t-.06)),[n,z0]=PET_SHOT_PIC[s.role]||PET_SHOT_PIC.striker,z=z0*Math.min(1.8,s.sz||1);
 c.save();c.globalAlpha=Math.min(1,t*7);boltPic(c,n,x,y,z,n===3?g.clock*7:Math.atan2(y-v,x-u),petHex(s.color));c.restore()}
function petHex(col){return /^#[0-9a-f]{6}$/i.test(col)?col:'#9fd8ff'}
function drawPetFx(c,f){
 const t=1-f.life/f.max,sz=Math.min(1.8,f.sz||1),col=f.col||'#fff',e=1-(1-t)*(1-t);c.save();
 if(f.k==='muzzle'){petGlowDot(c,f.x,f.y,(8+12*e)*sz,col,(1-t)*.8)}
 // no rings on the floor or around a hit: one painted burst in the pet's colour (crits and the Ultimate bigger)
 else if(f.k==='boom'){const R=(f.ult?150:f.crit?104:74)*sz*(.7+.5*e);c.globalAlpha=Math.min(1,(1-t)*1.6)*.9;hitStar(c,col,f.x,f.y,Math.round(R/6)*6,f.rot)}
 c.restore()}
function drawCrawlPet(c,g,p){
 if(petAway(g,p.id))return;/* it leaps at the foe just now (drawUltLeap) */
 const still=!motionAllowed(),f=1-p.kick/PET_KICK,ks=petKickShape(f),role=p.kick>0?p.act:'';
 let hop=still?0:p.moving?Math.abs(Math.sin(g.clock*9+p.i*1.7))*7:0,lunge=still?0:ks.lunge*14;
 if(!still&&p.kick>0){const L=ks.lunge;if(role==='striker'){hop+=L*28;lunge=L*22}else if(role==='swift'){lunge=Math.sin(Math.PI*Math.min(1,f*1.6))*34}
  else if(role==='mystic'){hop+=Math.sin(Math.PI*f)*16;lunge=L*6}else if(role==='guardian'){hop+=f<.45?Math.sin(Math.PI*f/.45)*18:0;lunge=L*8}}
 c.save();c.fillStyle='rgba(20,28,40,.34)';c.beginPath();c.ellipse(p.x+lunge,p.y+4,Math.max(14,28-hop*.5),7,0,0,Math.PI*2);c.fill();
 drawPetEvoGlow(c,p.id,p.x,p.y+7,76,(g.clock||0)+p.i*.9);
 if(role==='swift'&&!still&&lunge>4)for(const k of [.55,.28]){c.globalAlpha=.32*(1-k);drawPetAnim(c,p.id,p.x+lunge*k,p.y+7-hop,76,76,(g.clock||0)+p.i*.37,0)}
 c.globalAlpha=1;drawPetAnim(c,p.id,p.x+lunge,p.y+7-hop,76,76,(g.clock||0)+p.i*.37,ks.atk);c.restore();
}
function setupCrawl(g){g.crawl={hero:{x:118,y:330,tx:285,ty:310},enemy:{x:520,y:300},engaged:false,exitReady:false,shots:[],danger:null,roomTime:0};}
function crawlRoom(g){const a=g.crawl;a.hero={x:118,y:330,tx:285,ty:310};a.enemy={x:520,y:g.stage===2?BOSS_LANE.top:300};a.engaged=false;a.engagedAt=null;a.exitReady=false;a.shots=[];a.danger=null;a.roomTime=0;g.transition=0;if(a.pets){for(const p of a.pets){[p.x,p.y]=petSpot(a.hero,p.i);p.cd=1.2+p.i*.8;p.kick=0;p.fired=false}a.petShots=[]}}
function moveRanger(x,y){const g=game;if(!g?.crawl||g.ended||gamePaused||!Number.isFinite(x)||!Number.isFinite(y))return;g.crawl.hero.tx=Math.max(84,Math.min(640,x));g.crawl.hero.ty=Math.max(HERO_TOP,Math.min(406,y));}
// Reina never walks up under the HUD cards (user: "do not lift her high behind the stats, half of her is cut off").
const HERO_TOP=282;
function beginCrawlDodge(g){
 const {hero,enemy,danger}=g.crawl;
 const targetY=danger?.y??enemy.y;
 let direction=hero.y>=targetY?1:-1;
 if(hero.y+direction*52>406||hero.y+direction*52<HERO_TOP)direction=-direction;
 hero.tx=hero.x;
 hero.ty=hero.y+direction*52;
 hero.dodgeUntil=g.clock+.22;
}
function walkDungeon(){const g=game;if(!g?.crawl||g.ended||gamePaused)return;if(g.crawl.exitReady){if(g.mode!=='exp')moveRanger(639,316)}else moveRanger(Math.max(100,g.crawl.enemy.x-(g.enemy.boss ? BOSS_STANDOFF : 195)),g.crawl.enemy.y);}
function bindCrawlInput(canvas){canvas.tabIndex=0;canvas.setAttribute('aria-label','Dungeon room. Tap the floor to move, tap an enemy to attack. Arrow keys move, E follows the path.');let pointer=null;const point=e=>{const r=canvas.getBoundingClientRect(),v=crawlView();return {x:(e.clientX-r.left)*v.LW/r.width-v.OX,y:(e.clientY-r.top)*v.LH/r.height-v.OY};};canvas.addEventListener('pointerdown',e=>{if(game?.kind!=='battle'||!game.crawl||game.ended||gamePaused||pointer!==null)return;pointer=e.pointerId;canvas.setPointerCapture?.(pointer);const p=point(e),a=game.crawl;if(game.mode==='chest'){if(chhTap(game,p.x,p.y))return}else if(a.exitReady&&Math.hypot(p.x-649,p.y-316)<43){walkDungeon();return;}game.autoHold=AUTO_HOLD;if(!a.exitReady&&hitsDungeonEnemy(game,p.x,p.y))battleSkill('main');else moveRanger(p.x,p.y);});canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer&&game?.crawl){const p=point(e);moveRanger(p.x,p.y);}});for(const event of ['pointerup','pointercancel'])canvas.addEventListener(event,()=>{pointer=null;});canvas.addEventListener('keydown',e=>{const g=game;if(!g?.crawl||g.ended||gamePaused)return;const delta={ArrowLeft:[-75,0],ArrowRight:[75,0],ArrowUp:[0,-55],ArrowDown:[0,55],a:[-75,0],d:[75,0],w:[0,-55],s:[0,55]}[e.key];if(delta){e.preventDefault();moveRanger(g.crawl.hero.x+delta[0],g.crawl.hero.y+delta[1]);}else if(e.key.toLowerCase()==='e'){e.preventDefault();walkDungeon();}});}
function crawlShot(g,enemy=false,burst=false,strike=null){
 const a=g.crawl;
 if(!enemy)g.heroShotAt=g.clock;
 if(!a||(!strike&&!motionAllowed()))return;
 const h=a.hero,e=a.enemy;
 const from=enemy?(g.enemy.boss?bossMouthPosition(g):{x:e.x,y:e.y-90}):dungeonBowAim(g);
 const target=strike?.danger||h;
 const to=enemy?{x:target.x,y:target.y-88}:{x:e.x,y:e.y-(g.enemy.boss?120:85)};
 const life=enemy?.45:.75;
 a.shots.push({...from,tx:to.x,ty:to.y,life,max:life,enemy,burst,strike});
 
}
function updateCrawl(g,dt){const a=g.crawl;a.roomTime+=dt;if(g.mode==='stage')stgTick(g);movePets(g,dt);for(const p of a.shots)p.life-=dt;const impacts=a.shots.filter(p=>p.strike&&p.life<=0);a.shots=a.shots.filter(p=>p.life>0);const h=a.hero;
if(g.enemy.boss && g.enemy.hp>0 && !a.exitReady) h.tx=Math.min(h.tx,a.enemy.x-BOSS_STANDOFF);
const dist=Math.hypot(h.tx-h.x,h.ty-h.y),step=Math.min(dist,(h.dodgeUntil>g.clock?320:180)*dt);if(dist>.5){h.x+=(h.tx-h.x)/dist*step;h.y+=(h.ty-h.y)/dist*step;}
for(const p of impacts){if(!a.exitReady)enemyStrike(p.strike.multiplier,p.strike.special,p.strike.danger);if(g.ended)return true;}
for(const shot of a.shots){
 if(shot.enemy||shot.released)continue;
 const aim=dungeonBowAim(g);
 Object.assign(shot,{x:aim.x,y:aim.y,tx:a.enemy.x,ty:a.enemy.y-(g.enemy.boss?120:85)});
 if(shot.life<=.37)shot.released=true;
}
if(g.mode==='chest'&&a.exitReady){chhTick(g);return true;}
if(g.mode==='exp'){if(a.exitReady){expNext(g,dt);return true}if(g.expIn!=null){expComes(g);return true}}
if(a.exitReady){if(h.x>610&&Math.abs(h.y-316)<65){g.stage++;crawlRoom(g);battleEnemy();battleLog(g.stage===2?'The final door opens. The boss awaits!':'A new hall opens before you.');}return true;}
let gap=Math.hypot(h.x-a.enemy.x,h.y-a.enemy.y);if(gap<310)a.engaged=true;if(!a.engaged)return true;
if(g.telegraph<=0 && g.enemy.boss){
  // Keep the entire boss silhouette clear of the archer, including across lanes.
  const targetX=Math.max(390,Math.min(BOSS_LANE.right,h.x+BOSS_STANDOFF));
  const targetY=Math.max(BOSS_LANE.top,Math.min(BOSS_LANE.bottom,h.y));
  const dx=targetX-a.enemy.x,dy=targetY-a.enemy.y;
  const distance=Math.hypot(dx,dy);
  if(distance>0){
    const step=Math.min(1,42*dt/distance);
    a.enemy.x+=dx*step;
    a.enemy.y+=dy*step;
  }
}else if(g.telegraph<=0 && gap>145){
  const travel=Math.min(gap-145,58*dt);
  a.enemy.x+=(h.x-a.enemy.x)/gap*travel;
  a.enemy.y+=(h.y-a.enemy.y)/gap*travel;
}
return false;}
// Auto battle in the dungeon halls (user: "make an auto-bot, but the fights must not be very short"). Reina walks to
// the guardian, keeps shooting, steps aside from power strikes (Windstep when ready), heals below AUTO_HEAL_AT, fires
// Celestial Arrow when ready, and walks on through the door. A hall in auto mode lasts at least AUTO_HALL_MIN seconds
// (the boss hall AUTO_BOSS_MIN): until then the guardian cannot drop below the share of its health the clock allows,
// so a strong Reina still sees a real fight. A tap on the floor takes the wheel for AUTO_HOLD seconds.
// The very first guardian of a new hero (beginner tips running, no win yet) takes AUTO_FIRST_MIN a hall, so the first fight is short.
const AUTO_FIRST_MIN=14,AUTO_HEAL_AT=.45,AUTO_HALL_MIN=20,AUTO_BOSS_MIN=20,AUTO_HOLD=2.5,AUTO_KEY='wow-auto-fight';
// never chosen yet: on for everybody who has beaten a guardian (the tips ask a new hero to press it)
function autoFightOn(){try{const v=localStorage.getItem(AUTO_KEY);return v==='1'||v===null&&typeof S!=='undefined'&&S?.dungeonWins>0}catch{return false}}
// Auto off: a held Attack button keeps shooting
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('pointerdown',e=>{if(game&&e.target?.closest?.('#skillMain'))game.holdShot=1},true);for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>{if(typeof game!=='undefined'&&game)game.holdShot=0},true)}
function autoFightToggle(){const g=game;if(!g?.crawl)return;g.auto=!g.auto;if(g.auto&&g.crawl.engaged&&g.enemy&&g.mode!=='cloud'&&g.mode!=='wboss')g.crawl.engagedAt=g.crawl.roomTime-(1-g.enemy.hp/g.enemy.maxhp)*(g.enemy.boss?AUTO_BOSS_MIN:AUTO_HALL_MIN);if(g.mode!=='cloud'&&g.mode!=='wboss')try{localStorage.setItem(AUTO_KEY,g.auto?'1':'0')}catch{}battleLog(g.auto?'Auto battle on: '+(S.name||'REINA')+' fights on '+(typeof heroWord==='function'?heroWord('own'):'her own')+'.':'Auto battle off: you are in control.');autoButton(g);battleHUD()}
function autoButton(g){const b=$('#skillAuto');if(!b)return;hudAttr(b,'aria-pressed',String(!!g.auto));const ca=b.closest?.('.crawl-actions');if(ca)hudCls(ca,'is-auto',!!g.auto);paintGameHTML('#skillAuto',`<img class="auto-art" src="${artPath('tool-auto')}" alt=""><span class="auto-dot"></span><strong>${g.auto?'Auto':'Auto off'}</strong><small>${g.auto?'On':'Off'}</small>`)}
function autoFloor(g){   // the least health the guardian may have right now in auto mode
 if(g.mode==='cloud')return cloudFloor(g);
 if(g.mode==='wboss')return 0;
 if(g.mode==='stage')return stgFloor(g);
 if(g.mode==='chest'){if(!g.auto||!g.enemy)return 0;const t0=g.crawl.roomTime-(g.crawl.engagedAt??g.crawl.roomTime);return Math.max(0,1-t0/chhMin(g))*g.enemy.maxhp}
 if(!g.auto||!g.crawl||!g.enemy)return 0;const min=(g.mode==='dungeon'&&!(S.dungeonWins>0)&&S.tut&&!S.tut.d)?AUTO_FIRST_MIN:g.enemy.boss?AUTO_BOSS_MIN:AUTO_HALL_MIN,t=g.crawl.roomTime-(g.crawl.engagedAt??g.crawl.roomTime);
 return Math.max(0,1-t/min)*g.enemy.maxhp;
}
function autoPilot(g,dt){
 const a=g.crawl;if(!a||g.ended||gamePaused||g.transition>0)return;
 if(a.engaged&&a.engagedAt==null)a.engagedAt=a.roomTime;
 if((g.autoHold=(g.autoHold||0)-dt)>0)return;
 const h=a.hero;
 if(a.exitReady){if(g.mode!=='chest')walkDungeon();return}/* chests are hers to collect */
 const warning=g.telegraph>0||a.shots.some(p=>p.strike?.special);
 if(warning&&g.evade<=0){if(g.dodgeCD<=0){battleSkill('dodge');return}const dz=a.danger;if(dz&&Math.hypot(h.x-dz.x,(h.y-dz.y)/.55)<dz.r+10){moveRanger(h.x-30,h.y+(h.y>=dz.y?60:-60));return}}
 if(g.hp<g.maxhp*AUTO_HEAL_AT&&g.healCD<=0){battleSkill('heal');return}
 const gap=Math.hypot(h.x-a.enemy.x,h.y-a.enemy.y);
 if(!a.engaged||gap>290){walkDungeon();return}
 // the attack skills take turns: the ready one used longest ago goes first
 // the Combat Skill bar's order (skills.js): the ready skill furthest left goes first; skills with Auto unticked are left to her
 const next=typeof Skills!=='undefined'?Skills.next(S,k=>g[k+'CD']<=0):['burst','volley','rain'].filter(k=>g[k+'CD']<=0).sort((x,y)=>(g.skillAt?.[x+'CD']??-1)-(g.skillAt?.[y+'CD']??-1))[0];
 if(next&&gap<=300){battleSkill(next);return}
 // a little footwork while she shoots, so she does not stand still
 if(Math.hypot(h.tx-h.x,h.ty-h.y)<2&&Math.random()<dt*.6)moveRanger(h.x+(Math.random()*40-20),Math.max(HERO_TOP,Math.min(400,a.enemy.y+(Math.random()*90-45))));
}
// The guardian's end (endBattle sets g.victoryAt; the frame loop keeps drawing after the fight ends): it shakes and
// flashes, bursts in rays and a ring, fades out growing, and its loot flies out on arcs and lands on the floor: a chest
// that pops open, gold coins and a glowing orb per equipment piece in its quality colour. "Victory!" rises over it.
// THE LOOT LIES IN THE HALL (2026-12-31, two photos of hers from the reference: glowing globes on the floor, a beam over rare ones, the hero gathers them; ours are lilies of light).
// Every prize of the fight falls out of the boss as a lily in the colour of its quality with its picture inside; rare ones send up a beam. She runs across and each one she passes flies to her, "+ name" beside it.
// A tap goes straight to the result window. Pure picture: everything was paid before. Fights without a list of prizes keep the chest and the coins.
const LOOT_SHOW=4700,LOOT_RUN=[1.55,3.7],LOOT_BACK=[4.4,5.9],LOOT_MAX=14;
function lootDrops(g){
 if(g.drops)return g.drops;const W=WonderGear,l=[],r=typeof bagHue==='function'?k=>bagHue(k):()=>'#b89cff';
 const item=(id,n,rare)=>{const it=W.bagItemById[id];if(it&&n)l.push({html:bagIcon(id),col:r(it.rarity),name:it.shard?it.name+' '+W.bagCount(S,id)+'/'+it.parts:it.name,n,rare:!!rare})};
 const p=g.prize||{},loot=p.loot||{};
 for(const e of loot.entries||[]){const q=W.gearRanks[W.gearRank(e)]||{},t=W.catalog[e.template];if(t)l.push({html:gearArt(t),col:q.color||'#b89cff',name:t.name,n:1,rare:/red|gold|pink|relic|rainbow|god/.test(q.id||'')})}
 const bag={};if(p.chest)bag[p.chest[0]]=(bag[p.chest[0]]||0)+p.chest[1];for(const [id,n] of loot.bag||[])bag[id]=(bag[id]||0)+n;for(const [id,n] of Object.entries(bag))item(id,n);
 for(const x of loot.rare||[])if(x.kind==='item')item(x.id,1,W.bagItemById[x.id]?.rarity==='r'&&!W.bagItemById[x.id].shard);// a beam only over the really rare ones
 if(p.card&&typeof Album!=='undefined'){const k=Album.card(p.card.id);if(k)l.push({html:`<img src="${artPath(k.art)}">`,col:'#ffb35c',name:k.name+' card',n:1,rare:true})}
 for(const [id,n] of Object.entries(g.cloudRes?.loot||{}))item(id,n);
 const m=g.stageRun?.md&&g.stageRun.pay;if(m){item(m.mat,m.n);if(m.exp1)item('exp1',m.exp1);if(m.extra)item(m.extra.id,m.extra.n,true);for(const [id,n] of Object.entries(m.more||{}))item(id,n)}
 if(l.length&&p.pearls)l.push({html:`<img src="${artPath('ui-pearl')}">`,col:'#c9b8ff',name:'Moon Pearls',n:p.pearls});
 // rare ones first, then spread in an oval on the floor; from left to right she passes them all
 l.sort((a,b)=>(b.rare?1:0)-(a.rare?1:0));l.length=Math.min(l.length,LOOT_MAX);
 const x0=g.crawl.hero.x,N=l.length,cols=Math.ceil(N/3),W0=650-x0-50;l.forEach((d,i)=>{const n=(i*5+2)%N,row=n%3,col=Math.floor(n/3);d.x=Math.max(130,x0+50+W0*(col+.5+(row-1)*.3)/Math.max(1,cols));d.y=[306,366,432][row]+(i*37%15)-7;d.at=.55+i*.05});
 for(const d of l){d.got=LOOT_RUN[0]+Math.max(0,Math.min(1,(d.x-46-x0)/Math.max(60,600-x0)))*(LOOT_RUN[1]-LOOT_RUN[0])}
 // two prizes never land in the same moment: the lines stay readable
 [...l].sort((a,b)=>a.got-b.got).forEach((d,i,s)=>{if(i&&d.got<s[i-1].got+.13)d.got=s[i-1].got+.13;d.no=i});
 return g.drops=l;
}
// what is no thing (EXP, Carnage, a limit reached) comes as a line among the others
function lootNotes(g){
 if(g.lootNote)return g.lootNote;const a=[],p=g.prize||{},add=(text,got)=>text&&a.push({text,got}),r=g.cloudRun,m=g.stageRun?.md&&g.stageRun.pay;
 if(g.mode==='dungeon'&&p.gold)add('+'+fmt(p.gold)+' Gold · +'+xpFmt(p.xp||0)+' EXP',1.25);
 if(p.vow)add('Two Wings: '+p.vow,3.75);
 if(m)add('+'+fmt(m.gold)+' Gold'+(m.gear?.length?' · Companion gear ×'+m.gear.length:''),1.25);
 if(r){const c=g.cloudRes||{},cap=WonderGear.cloudRewardCap?.[r.role];if(!r.echo)add('+'+cloudEnemyScore[r.role]+' Territory'+(c.gain?' · '+c.gain+' Carnage':''),1.25);
  if(c.capped)add(`Daily rewards ${cap}/${cap}: no more loot today`,1.7);else if(!c.gain)add('No Carnage left today: no loot',1.7)}
 return g.lootNote=a;
}
// She has seen everything in the hall: then no window follows (user 2026-12-31: "she gathers them, and that is all; then she is ready for the next boss").
function lootSeen(g){return motionAllowed()&&typeof document.createElement==='function'&&!!g?.crawl&&lootDrops(g).length+lootNotes(g).length>0}
// She stays in the hall (user 2026-12-31, photo of the war hall): the list beside her becomes the choice of the next boss, opened when she has gathered, or at once by a tap on the hall.
// Whoever chooses nobody is led out by herself after HALL_OUT seconds (user 2027-01-01: "the fight is over and she just stands there"): to the main menu, from a city to the war map.
// The clock waits while a window, the menu or the chat is open.
const HALL_OUT=8;
function hallFree(g){if(g.free)return;g.free=true;g.out=HALL_OUT;crawlList(g);g.infoAt=0;crawlInfo(g);
 const t=setInterval(()=>{if(game!==g||screen!=='dungeon'){clearInterval(t);return}
  if(!document.hidden&&!$('#modal')?.open&&!document.querySelector('.chat-sheet,.fgm-box:not([hidden]),#wowIdle'))g.out-=.25;
  const n=document.querySelector('.cl-out b'),v=String(Math.max(0,Math.ceil(g.out)));if(n&&n.textContent!==v)n.textContent=v;if(g.out<=0){clearInterval(t);hallOut()}},250)}
function hallOut(){const g=game;if(!g?.free)return;gamePaused=false;openScreen(g.mode==='cloud'?'cloudWar':'home')}
const hallOutBtn=()=>`<button class="cl-out" onclick="hallOut()">${denPlain}Exit <b></b></button>`;
function hallWait(g){const run=()=>{document.removeEventListener('pointerdown',tap,true);if(game===g)hallFree(g)},tap=e=>{if(e.target?.id==='game'&&performance.now()-g.victoryAt>700)run()};document.addEventListener('pointerdown',tap,true);setTimeout(run,LOOT_RUN[1]*1000+250)}
function hallRow(o){return `<button class="cl-row cl-go ${o.cls||''}" ${o.dis?'disabled':''} onclick="${o.act}" aria-label="${o.name}">${denPlain}${foeFace(o.art)}<b>${o.name}</b><em>${o.st||''}</em></button>`}
function hallNext(g){const d=g.dungeon,A=WonderAdventure,cost=A.bossEnergy(d.tier),L=level();
 const row=DUNGEONS.filter(x=>x.tier===d.tier),names=bossNames(row.map(x=>x.boss));return row.map((x,i)=>{const t=WonderGear.bossTryout(x.id),done=t&&A.tryoutDone(S,x.tier),far=L<x.recommended;return hallRow({art:x.art||x.id,name:names[i].replace('<br>',' '),dis:done||far,cls:done||far?'off':'',act:`lobbyDungeon='${x.id}';launchBattle('dungeon','${x.id}')`,st:done?'Defeated':far?'Lv. '+x.recommended:t?'Free':uiIcon('energy')+cost})}).join('')}
// one small picture per prize: the thing inside the globe, the tinted lily around it (made once, when both pictures are there)
function lootSprite(d){
 if(d.sp)return d.sp;const lily=artBitmap('loot-lily');if(!lily?.complete||!lily.naturalWidth)return null;
 if(!d.el){const t=document.createElement('div');t.innerHTML=d.html;d.el=t.firstElementChild;if(d.el?.tagName==='IMG'){d.el.loading='eager';d.pic=new Image();d.pic.src=d.el.src}}
 let im=d.pic,cut=null;if(!im){im=artBitmap('comp-bag-items');const m=/position:\s*([\d.]+)% ([\d.]+)%/.exec(d.html);if(m&&im?.naturalWidth){const w=im.naturalWidth/4,h=im.naturalHeight/4;cut=[Math.round(m[1]/100*3)*w,Math.round(m[2]/100*3)*h,w,h]}}
 if(!im?.complete||!im.naturalWidth||!d.pic&&!cut)return null;
 const s=200,cv=document.createElement('canvas'),lv=document.createElement('canvas');cv.width=cv.height=lv.width=lv.height=s;const x=cv.getContext('2d'),y=lv.getContext('2d');x.imageSmoothingQuality=y.imageSmoothingQuality='high';
 const gl=x.createRadialGradient(s/2,s*.42,4,s/2,s*.42,s*.4);gl.addColorStop(0,'#ffffffd0');gl.addColorStop(.5,d.col+'b0');gl.addColorStop(1,d.col+'20');x.fillStyle=gl;x.beginPath();x.arc(s/2,s*.42,s*.35,0,7);x.fill();
 const [sx,sy,sw,sh]=cut||[0,0,im.naturalWidth,im.naturalHeight],k=s*.5/Math.max(sw,sh);x.drawImage(im,sx,sy,sw,sh,s/2-sw*k/2,s*.42-sh*k/2,sw*k,sh*k);
 y.drawImage(lily,0,0,s,s);y.globalCompositeOperation='source-atop';y.globalAlpha=.5;y.fillStyle=d.col;y.fillRect(0,0,s,s);x.drawImage(lv,0,0);x.globalAlpha=.55;x.drawImage(lily,0,0,s,s);
 return d.sp=cv;
}
function drawLoot(c,g,k){
 const l=lootDrops(g),a=g.crawl,h=a.hero,v=crawlView(),ex=g.lootFrom.ex,ey=a.enemy.y-110;const from=g.lootFrom;
 // she runs over the floor; her pets go along
 const t=Math.max(0,Math.min(1,(k-LOOT_RUN[0])/(LOOT_RUN[1]-LOOT_RUN[0]))),q=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,was=h.x;
 if(l.length)h.x=from.x+(600-from.x)*q,h.y=from.y+(364-from.y)*Math.min(1,t*3)-(t>0&&t<1&&motionAllowed()?Math.abs(Math.sin(k*9))*7:0);for(const p of a.pets||[])if(p&&Number.isFinite(p.x))p.x+=h.x-was;
 // then she walks back to her place and waits for the next boss
 if(l.length&&k>LOOT_BACK[0]){const z=Math.min(1,(k-LOOT_BACK[0])/(LOOT_BACK[1]-LOOT_BACK[0])),r=z*z*(3-2*z),o=h.x;h.x=600+(from.x-600)*r;h.y=364+(from.y-364)*r-(z<1&&motionAllowed()?Math.abs(Math.sin(k*9))*6:0);for(const p of a.pets||[])if(p&&Number.isFinite(p.x))p.x+=h.x-o}
 if(g.free&&(g.freeAt??0)<k){g.freeAt=k+1;crawlList(g)}
 const pop=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3),R=88;
 for(const d of [...l].sort((x,y)=>x.y-y.y)){
  const u=(k-d.at)/.7;if(u<0)continue;const sp=lootSprite(d);let x=ex+(d.x-ex)*pop(u),y=ey+(d.y-ey)*pop(u)-Math.sin(Math.min(1,u)*Math.PI)*120,s=1,al=1;
  const w=(k-d.got)/.34;if(w>=1){if(!d.done){d.done=true;if(typeof wowSfx==='function')try{wowSfx('coin')}catch{}}continue}
  if(w>0){const z=w*w;x+=(h.x-x)*z;y+=(h.y-95-y)*z;s=1-.55*z;al=1-.3*z}
  // the beam of a rare prize
  if(d.rare&&u>=1&&w<=0){const top=-v.OY-10,b=.55+.25*Math.sin(k*7+d.x),gr=c.createLinearGradient(0,y-30,0,top);gr.addColorStop(0,d.col);gr.addColorStop(1,d.col+'10');c.save();c.globalAlpha=b;c.fillStyle=gr;c.fillRect(x-9,top,18,y-30-top);c.globalAlpha=Math.min(1,b+.2);c.fillStyle='#ffffffcc';c.fillRect(x-2.5,top,5,y-30-top);c.restore()}
  if(u>=1){c.save();c.globalAlpha=.3*al;c.fillStyle='#2a1a4a';c.beginPath();c.ellipse(x,y-3,R*.33*s,6*s,0,0,7);c.fill();c.restore()}
  if(sp){c.save();c.globalAlpha=al;const m=R*(d.rare?1.18:1)*s;c.drawImage(sp,x-m/2,y-m*.95+(u>=1&&w<=0?Math.sin(k*3+d.x)*2:0),m,m);c.restore()}
  else softLight(c,x,y-R*.5,R*.4*s,'255,240,200',.8*al);
 }
 // what she has just gathered: newest below, four at most, above the fighters
 const lines=[...l,...lootNotes(g)].filter(d=>k>d.got+.3&&k<d.got+2.1).sort((x,y)=>x.got-y.got).slice(-4),K=crawlHudK(),step=30*K,y0=-v.OY+crawlSafe().t+8+96*K;c.textAlign='left';c.lineJoin='round';
 lines.forEach((d,i)=>{const f=k-d.got-.3,al=Math.min(1,f*6,(1.8-f)*3),fs=Math.round(20*K),tx=d.text||'+'+(d.n>1?fmt(d.n)+' ':' ')+d.name;c.save();c.globalAlpha=Math.max(0,al);c.font='800 '+fs+'px WonderRound,Arial,sans-serif';const w=c.measureText(tx).width,x=360-w/2,y=y0+i*step;c.lineWidth=5;c.strokeStyle='#3a1f4a';c.strokeText(tx,x,y);c.fillStyle=d.rare?'#ffe08a':'#fff8e6';c.fillText(tx,x,y);c.restore()});
}
// the end of a won fight: show the result when the picture has played, or at once on a tap
function winWait(g,fn,ms){
 let on=false;const run=()=>{if(on)return;on=true;clearTimeout(t);document.removeEventListener?.('pointerdown',tap,true);fn()},t=setTimeout(run,ms??(!lootSeen(g)?DUNGEON_WIN_SHOW:lootDrops(g).length?LOOT_SHOW:3300));
 const tap=e=>{if(!g.free&&e.target?.id==='game'&&game===g&&(performance.now()-g.victoryAt)>900)run()};document.addEventListener?.('pointerdown',tap,true);
}
function drawCrawlVictory(c,g){
 const now=typeof performance!=='undefined'?performance.now():Date.now(),k=g.victoryK??(now-g.victoryAt)/1000,e=g.crawl.enemy;
 if(!g.lootFrom){g.hitFX=[];g.effects=[];g.crawl.petFx=[];g.crawl.petShots=[];g.lootFrom={x:g.crawl.hero.x,y:g.crawl.hero.y,ex:e.x};if(g.foeB)g.foeB.v=0;document.querySelector?.('.crawl-actions')?.classList?.add('won')}
 const ex=g.lootFrom.ex,ey=e.y-110;if(lootDrops(g).length&&!g.freeHands){if(typeof registeredBareBitmap==='function'&&!(typeof heroSaber==='function'&&heroSaber()))registeredBareBitmap();if(k>1.2)g.freeHands=true}const back=lootSeen(g)?(k-LOOT_BACK[0])/(LOOT_BACK[1]-LOOT_BACK[0]):-1;if(k>1.15&&motionAllowed())e.x=back>0&&back<1?-2000:2000;/* she looks where she runs */
 const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
 c.save();
 // the guardian: shake + white flash, then a fade out as it swells
 if(k<1.1){const fade=1-ease((k-.45)/.65),shake=k<.5?Math.sin(k*70)*6*(1-k/.5):0,sc=1+ease((k-.45)/.65)*.25;
  c.save();c.globalAlpha=fade;c.translate(e.x+shake,e.y);c.scale(.88*sc,.88*sc);c.translate(-520,-290);
  try{drawDungeonCreature(c,{...g,clock:0,enemy:{...g.enemy,hp:1}})}catch{}c.restore();
  if(k<.6){c.globalCompositeOperation='lighter';c.globalAlpha=.55*(1-k/.6);const w=c.createRadialGradient(ex,ey,0,ex,ey,170);w.addColorStop(0,'#ffffff');w.addColorStop(1,'#ffffff00');c.fillStyle=w;c.beginPath();c.arc(ex,ey,170,0,7);c.fill();c.globalCompositeOperation='source-over'}}
 // painted beams and feathers of light
 if(k>.25&&k<2&&typeof fxRays==='function'){fxRays(c,6,'#ffc94f',ex,ey,330,(k-.25)/1.75);fxRays(c,7,'#fff0c0',ex,ey,250,(k-.4)/1.3)}
 // loot on arcs
 const ranks=((g.prize?.loot?.entries)||[]).slice(0,6).map(x=>WonderGear.gearRanks[WonderGear.gearRank(x)]?.color||'#b89cff');
 const real=lootSeen(g);
 const items=[...(real?[]:[{kind:'chest',tx:360,ty:400,at:.55}]),...Array.from({length:real?0:8},(_,i)=>({kind:'coin',tx:250+i*30+(i%2)*9,ty:420+(i%3)*12,at:.6+i*.06})),...(real?[]:ranks).map((col,i)=>({kind:'orb',col,tx:300+i*42-(ranks.length-1)*21+60,ty:356,at:.75+i*.1}))];
 for(const it of items){const t=(k-it.at)/.75;if(t<0)continue;const q=ease(t),x=ex+(it.tx-ex)*q,y=ey+(it.ty-ey)*q-Math.sin(Math.min(1,t)*Math.PI)*150,land=t>=1?Math.abs(Math.sin((k-it.at-.75)*9))*Math.max(0,1-(k-it.at-.75)*2)*10:0;
  if(it.kind==='chest'){const im=artBitmap(k>1.6?'trek-chest-open':'trek-chest'),sz=86;if(im?.complete&&im.naturalWidth){if(k>1.6){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,(k-1.6)*2)*.8;const gl=c.createRadialGradient(x,y-30,0,x,y-30,90);gl.addColorStop(0,'#fff3b0');gl.addColorStop(1,'#ffd36a00');c.fillStyle=gl;c.beginPath();c.arc(x,y-30,90,0,7);c.fill();c.restore()}c.drawImage(im,x-sz/2,y-sz-land,sz,sz)}}
  else if(it.kind==='coin'){const r=9;c.save();c.translate(x,y-land);c.scale(Math.abs(Math.cos(k*6+it.tx)),1);const gr=c.createRadialGradient(-3,-3,1,0,0,r);gr.addColorStop(0,'#fff6c0');gr.addColorStop(.6,'#ffcf3e');gr.addColorStop(1,'#b07a10');c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='#8a5a08';c.lineWidth=1.4;c.stroke();c.restore()}
  else{const r=13;c.save();c.globalCompositeOperation='lighter';const gl=c.createRadialGradient(x,y-land,0,x,y-land,r*2.6);gl.addColorStop(0,'#ffffff');gl.addColorStop(.35,it.col);gl.addColorStop(1,'#0000');c.fillStyle=gl;c.beginPath();c.arc(x,y-land,r*2.6,0,7);c.fill();c.restore()}}
 if(real)drawLoot(c,g,k);
 // banner: with loot on the floor it makes room for the lines after a moment
 if(k>.5&&!(real&&k>LOOT_RUN[0]+.35)){const t=ease((k-.5)/.5),y=190-18*t;c.save();c.globalAlpha=Math.min(1,(k-.5)*3,real?(LOOT_RUN[0]+.35-k)*4:1);c.textAlign='center';c.font='bold 64px WonderDisplay';c.lineWidth=8;c.strokeStyle='#5a3208';c.strokeText('Victory!',360,y);
  const gr=c.createLinearGradient(0,y-50,0,y);gr.addColorStop(0,'#fffbe0');gr.addColorStop(1,'#ffc23e');c.fillStyle=gr;c.fillText('Victory!',360,y);c.restore()}
 c.restore();
}
function crawlHUD(g){const a=g.crawl;if(!a)return;const buttons=$('#crawlCombatButtons');if(buttons)buttons.hidden=a.exitReady||g.ended;
 const heal=$('#skillHeal');if(heal)heal.hidden=g.hp>=g.maxhp||a.exitReady||g.ended;
 const dodged=g.particles.some(p=>p.text==='EVADED'||p.text==='DODGED');
 const warning=(g.telegraph>0||a.shots.some(p=>p.strike?.special))&&!a.exitReady&&!g.ended;
 const cue=g.ended?(g.won?'Boss defeated':'Retreat'):a.exitReady?'Hall cleared':warning&&g.evade<=0?(g.dodgeCD>0?'Incoming strike! Move aside':'Incoming strike! Tap Dodge'):dodged?'Dodged!':g.evade>0?'Evading':g.auto?'Auto battle · '+(S.name||'REINA')+' fights on '+(typeof heroWord==='function'?heroWord('own'):'her own'):a.engaged?'Tap the enemy to attack':'Tap the floor to move';
 const cueEl=$('#crawlCue');if(cueEl&&cueEl.textContent!==cue)cueEl.textContent=cue;
 const dodge=$('#skillDodge');if(dodge?.dataset&&dodge.dataset.warning!==String(warning))dodge.dataset.warning=String(warning);
crawlList(g);crawlInfo(g);const route=$('#dungeonRoute');if(route)paintGameHTML('#dungeonRoute',CRAWL_ROOMS.map((label,i)=>`<span class="${i===g.stage?'current':i<g.stage?'cleared':''}">${i<g.stage?uiIcon('check'):i+1} ${label}</span>`).join('<b>›</b>'));const objective=$('#dungeonObjective');if(objective)hudText(objective,g.ended?(g.won?'Boss defeated! Your treasure is ready.':'Retreat, upgrade and try again.'):a.exitReady?'Hall cleared! Tap the glowing arrow on the right.':g.stage===2?'Final boss: '+g.enemy.name+' · Dodge the incoming strike!':a.engaged?'Defeat the guardian to open the next hall.':'Explore the hall. Tap the floor to guide REINA.');}
// Boss List beside the skill wheel (the reference's fight shows its bosses and the energy): the three halls of this run
// with their guardians (Defeated / Fighting / Hall n) and, in Guardian Hunt, the energy chip.
function crawlList(g){if(!$('#crawlList')||g.mode==='stage')return;if(g.mode==='dungeon'&&!g.free){/* one boss, his name stands on his card: nothing to list before he is beaten */paintGameHTML('#crawlList','');return}if(g.mode==='cloud'){cloudCrawlList(g);return}if(g.mode==='wboss'){rallyList(g);return}if(g.mode==='chest'){chhList(g);return}const free=g.free&&g.mode==='dungeon';$('#crawlList').classList?.toggle('free',!!free);const rows=free?hallNext(g):CRAWL_ROOMS.map((label,i)=>{if(g.mode==='dungeon'&&i<2)return '';const done=i<g.stage||i===g.stage&&(g.enemy.hp<=0||g.crawl.exitReady),st=done?'done':i===g.stage?'now':'next',name=g.dungeon?.enemy?.[i]||label;
 return `<div class="cl-row ${st}"><b>${i===2&&g.mode!=='dungeon'?'Boss · ':''}${name}</b><span>${st==='done'?'Defeated':st==='now'?'Fighting':g.mode==='exp'?i+1:'<u>Hall </u>'+(i+1)}</span></div>`}).join('');
 const en=g.mode==='dungeon'&&typeof energyChip==='function'&&typeof S!=='undefined'&&S.adventure?`<div class="cl-en"><span>Energy</span>${energyChip()}</div>`:'';
 paintGameHTML('#crawlList',`<div class="cl-head">${free?'Next boss':g.mode==='dungeon'?'Boss':'Boss List'}</div>${rows}${en}${free?hallOutBtn():''}`)}
// Info under the fight (user 2026-12-11: "besides the fight we have no chat and no information"): the day's task for this
// kind of fight (Day Plan row with its count, tap = nothing while fighting) and the latest Globe chat lines; a tap on
// the chat opens the chat sheet over the hall (the fight goes on). Refreshed every CRAWL_INFO_MS.
const CRAWL_INFO_MS=2500;
function crawlInfo(g){
 const el=$('#crawlInfo');if(!el||typeof S==='undefined'||g.mode==='stage')return;const now=Date.now();if(now-(g.infoAt||0)<CRAWL_INFO_MS&&el.childElementCount)return;g.infoAt=now;
 let task='';try{if(typeof MustDo!=='undefined'&&g.mode!=='chest'&&g.mode!=='cloud'){const id=g.mode==='exp'?'exp':'dungeon',r=MustDo.list(S,typeof level==='function'?level():1,now).find(x=>x.id===id);
  if(r)task=`<div class="ci-task"><span>${esc(r.name)}</span><em>${r.n}/${r.times}</em></div>`}}catch{}
 // the same strip as on the home screen (homeChat): same words, same look, same size
 let chat='';try{if(typeof WonderGear!=='undefined'&&WonderGear.chatFeed){socialArtVars();const lines=chatStripLines();
  chat=`<div class="ci-chat chat-strip" role="button" tabindex="0" onclick="chatSheetOpen()">${lines}${socIcon(6)}</div>`}}catch{}
 paintGameHTML('#crawlInfo',task+chat);
}
// Figures stand out in the halls: a white rim (shadowBlur, which iPad Safari draws) and a soft coloured light pool on
// the floor under each of them.
const CRAWL_RIM=10;
// a soft light on the floor (chests, gates)
function crawlSpot(c,x,y,r,rgb){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+',.45)');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.32,0,0,7);c.fill();c.restore()}
// A shadow right under the soles (user 2027-01-01 circled the pool of light that lay in front of her feet: she and the foe seemed to hover over a white puddle).
function crawlShade(c,x,y,r){c.save();c.translate(x,y);c.scale(1,.2);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(26,20,44,.62)');g.addColorStop(.55,'rgba(26,20,44,.36)');g.addColorStop(1,'rgba(26,20,44,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()}
// Full-screen halls (user 2026-12-11, photo of the reference's fight: "Бой"): the canvas is 720 wide and as tall as the
// screen (canvas.dataset.fit 'crawl', see gameLoop); a tall painting of the hall fills it and the 720 x 520 floor of the
// fight is drawn CRAWL_FLOOR of the way down (OY). The HUD cards stay at the top, the skill wheel and the Boss List below.
const CRAWL_FLOOR=.5,CRAWL_MIN_H=760;// LW = logical width (720 upright, more in a wide window), OX = where the 720-wide floor starts
function crawlView(){const cv=typeof document!=='undefined'?document.querySelector('#game'):null,LH=Math.max(520,+cv?.dataset?.h||520),LW=Math.max(720,+cv?.dataset?.w||720);return {LW,OX:Math.round((LW-720)/2),LH,OY:LH>580?Math.round(Math.max(0,Math.min(LH-560,LH*CRAWL_FLOOR-345))):0}}
function drawCrawl(c,g){const a=g.crawl,h=a.hero,e=a.enemy,index=Math.max(0,DUNGEONS.findIndex(d=>d.id===g.source)),color=g.dungeon.color,{LW,OX,LH,OY}=crawlView(); c.clearRect(0,0,LW,LH);const bg=c.createLinearGradient(0,0,0,LH);bg.addColorStop(0,['#416b74','#626783','#925c68'][index%3]);bg.addColorStop(1,'#233e59');c.fillStyle=bg;c.fillRect(0,0,LW,LH);
if(!(g.mode==='stage'&&stgScene(c,g,LW,LH,OY))&&!(g.mode==='exp'&&expScene(c,LW,LH,OY))&&!(g.mode==='wboss'&&rallyScene(c,LW,LH,OY))&&!(g.mode==='chest'&&chhScene(c,g,LW,LH,OY))&&!(LH>600&&drawArtScene(c,g.mode==='cloud'?'cloud-hall-tall':'battle-hall-tall',LW,LH,1)))drawArtScene(c,'battle-dungeon',LW,LH,1);
c.save();c.translate(OX,OY);
// Soften the painted scenery before drawing the combatants and effects.
// (user: "Reina and the bosses blend into the background"): a light veil over the busy painting, a little darker at the
// edges, so the figures stand out; canvas filters are not used (iPad Safari ignores them).
c.fillStyle=g.mode==='wboss'?'rgba(60,40,110,.06)':g.mode==='cloud'?'rgba(48,78,128,.22)':g.mode==='exp'?'rgba(244,238,226,.12)':'rgba(240,236,226,.24)';c.fillRect(-OX,(LH>600?0:77)-OY,LW,LH>600?LH:375);
{const v=c.createRadialGradient(360,330,120,360,330,LH>600?Math.max(620,LW*.6):470);v.addColorStop(0,'rgba(20,30,40,0)');v.addColorStop(1,'rgba(20,30,40,.30)');c.fillStyle=v;c.fillRect(-OX,(LH>600?0:77)-OY,LW,LH>600?LH:375)}
// End doorway opens only after the guardian is defeated.
c.save();
if(a.exitReady){
  c.shadowColor='#ffcf60';
  c.shadowBlur=motionAllowed()?12+3*Math.sin(g.clock*3):12;
}
if(g.mode!=='dungeon'&&g.mode!=='exp'&&g.mode!=='cloud'&&g.mode!=='wboss'&&g.mode!=='stage'&&g.mode!=='chest')drawAtlasIcon(c,a.exitReady?'play':'lock',649,316,62);
c.restore();

if(g.mode==='chest'){chhGate(c,g);chhChests(c,g)}
g.live=1;drawSkyDragon(c,g);if(g.enemy.hp>0)drawSkillBack(c,g);if(g.mode==='wboss')drawRallyAllies(c,g,e,false);if(g.enemy.hp>0){crawlShade(c,e.x,e.y-2,g.enemy.boss?112:82);c.save();c.shadowColor='rgba(255,250,235,.95)';c.shadowBlur=CRAWL_RIM;c.translate(e.x,e.y);c.scale(g.enemy.boss?.88:.68,g.enemy.boss?.88:.68);c.translate(-520,-290);drawDungeonCreature(c,{...g,clock:motionAllowed()?g.clock:0});c.restore();}if(g.mode==='wboss')drawRallyAllies(c,g,e,true);

// Pets standing farther back are drawn before Reina, nearer ones after her.
for(const f of motionAllowed()&&a.petFx?a.petFx:[])if(f.k==='stomp'||f.k==='rune')drawPetFx(c,f);
const crew=crawlPets(g);if(g.expRun)expAllies(c,g,h,false);for(const p of crew)if(p.y<=h.y)drawCrawlPet(c,g,p);
crawlShade(c,h.x-2,h.y+2,46);
c.save();
c.shadowColor='rgba(255,252,240,.95)';
c.shadowBlur=CRAWL_RIM;
const ryLeft=typeof rallyDownLeft==='function'?rallyDownLeft(g):0;if(ryLeft>0)drawRallyDown(c,g,h,ryLeft);else drawReina(c,g,h.x,h.y+5,135,180);
c.restore();
for(const p of crew)if(p.y>h.y)drawCrawlPet(c,g,p);
for(const shot of motionAllowed()?a.petShots:[]){if(shot.role!==undefined){drawPetShot(c,g,shot);continue}const t=1-shot.life/shot.max,x=shot.x+(shot.tx-shot.x)*t,y=shot.y+(shot.ty-shot.y)*t-Math.sin(t*Math.PI)*20;boltPic(c,1,x,y,64*Math.min(1.8,shot.sz||1),Math.atan2(shot.ty-shot.y-60*Math.cos(t*Math.PI),shot.tx-shot.x),petHex(shot.color))}
for(const f of motionAllowed()&&a.petFx?a.petFx:[])if(f.k==='boom'||f.k==='muzzle')drawPetFx(c,f);
drawUltLeap(c,g);if(g.expRun)expAllies(c,g,h,true);else if(g.ally){drawArtSprite(c,g.ally.id,h.x-55,h.y,65,105);}
for(const p of motionAllowed()?a.shots:[]){if(!p.enemy&&p.life>.37)continue;const t=p.enemy?1-p.life/p.max:Math.max(0,1-p.life/.37),x=p.x+(p.tx-p.x)*t,dy=p.ty-p.y,initial=bowSlope*Math.abs(p.tx-p.x),y=p.y+(p.enemy?dy*t:initial*t+(dy-initial)*t*t);drawSpell(c,p.enemy?'fire':'arrow',x,y,p.burst?98:70,45,g.clock,Math.atan2(p.enemy?dy:initial+2*(dy-initial)*t,p.tx-p.x));}
const beam=g.effects.findLast?.(f=>f.type==='beam');/* only the newest hit light: several on one spot added up to a white ball that swallowed the foe */for(const fx of motionAllowed()?g.effects:[]){if(fx.type==='dodge'||fx.type==='beam'&&beam&&fx!==beam)continue;c.save();c.globalAlpha=Math.min(1,fx.life*2)*(fx.type==='beam'?.5:1);if(fx.type==='beam'){hitStar(c,'#ffb43a',e.x,e.y-60,110,g.clock*.7);}else drawSpell(c,fx.type==='heal'?'heal':'wind',h.x,h.y-45,150,130,g.clock);c.restore();}paintImpacts(c,g);drawSkillFlash(c,g);drawBattleAtmosphere(c,g);c.globalAlpha=1;if(g.mode==='chest')chhWords(c,g);
for(const p of g.particles){
 if(p.text==='EVADED'||p.text==='DODGED')continue;
 if(p.dmg){/* the stack walks with the foe, so rows never run into each other */c.save();c.translate(p.ex!==undefined?e.x-p.ex:0,p.ey!==undefined?e.y-p.ey:0);crawlNumber(c,p);c.restore();continue}
 if(p.bossDamage){
  const age=1-p.life, moving=motionAllowed();
  const x=p.x+(moving?p.direction*36*age:0);
  const y=p.y+(moving?-38*age*(2-age):30*age);
  c.save();c.globalAlpha=Math.min(1,p.life*3);c.textAlign='center';
  c.font='bold '+(p.burst?33:28)+'px WonderStory';c.lineWidth=4;c.lineJoin='round';
  c.strokeStyle='#532e27';c.fillStyle=p.burst?'#ffd46a':'#fff3ce';
  c.strokeText(p.text,x,y);c.fillText(p.text,x,y);c.restore();continue;
 }
 c.globalAlpha=Math.min(1,p.life);c.fillStyle=p.color;c.font='bold 24px WonderStory';c.strokeStyle='#24445c';c.lineWidth=3;c.strokeText(p.text,p.x,p.y);c.fillText(p.text,p.x,p.y);}c.globalAlpha=1;
c.restore();
c.save();c.translate(OX,0);drawPetUlt(c,g,LH,OY);c.restore();
drawCrawlHud(c,g,color,LW);}
// Hit numbers (user 2026-12-11, the reference's fight): big, chunky, outlined; a short pop-in, then they rise and fade.
// Kinds: '' plain hit, 'crit' (gold, "Crit" in front), 'burst' skills, 'pet' pets and the Elf (lilac), 'ult' Pet's Ultimate.
const CRAWL_NUM={'':[38,'#ffffff','#ffe7a6','#4a2a08'],crit:[54,'#fff3a0','#ff9a1e','#6a2400'],burst:[46,'#fff6c8','#ffc23e','#5a3208'],pet:[34,'#f2e6ff','#b98cff','#34185e'],ult:[62,'#fff4c0','#ff6a2a','#5a1400'],hurt:[34,'#ffe1d6','#ff7a5c','#5a1408']};
function crawlNumber(c,p){
 const st=CRAWL_NUM[p.kind]||CRAWL_NUM[''],age=1.15-p.life,moving=motionAllowed(),pop=moving&&age<.14?(p.row!=null?1.2-age/.14*.2:1.45-age/.14*.45):1;
 const y=p.y-(moving?(p.row!=null?16:52)*Math.min(1,age/1.15)*(2-Math.min(1,age/1.15)):0);
 c.save();c.globalAlpha=Math.max(0,Math.min(1,p.life*3.2));c.translate(p.x,y);c.scale(pop,pop);c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
 const size=st[0];let x0=0;
 if(p.kind==='crit'){c.font='900 '+Math.round(size*.5)+'px WonderDisplay,Arial Black,sans-serif';const cw=c.measureText('Crit').width;c.font='900 '+size+'px WonderDisplay,Arial Black,sans-serif';const nw=c.measureText(p.text).width;x0=(cw+6)/2;
  c.font='900 '+Math.round(size*.5)+'px WonderDisplay,Arial Black,sans-serif';c.lineWidth=6;c.strokeStyle=st[3];c.fillStyle='#ffb43a';c.strokeText('Crit',-nw/2-6+x0-cw/2,-4);c.fillText('Crit',-nw/2-6+x0-cw/2,-4)}
 c.font='900 '+size+'px WonderDisplay,Arial Black,sans-serif';
 const gr=c.createLinearGradient(0,-size*.8,0,0);gr.addColorStop(0,st[1]);gr.addColorStop(1,st[2]);
 c.lineWidth=Math.max(6,size*.16);c.strokeStyle=st[3];c.strokeText(p.text,x0,0);c.fillStyle=gr;c.fillText(p.text,x0,0);c.restore();
}
// The Pet's Ultimate banner: a light ribbon in the pet's colour sweeps in from the right with the pet and the skill's name,
// holds, then fades (PET_ULT_S). It sits high in the hall, just under the HUD cards (user 2026-12-11: low down the skill
// wheel and the Boss List covered it), centred, clear of both bottom corners.
function drawPetUlt(c,g,LH,OY){
 const u=g.ult;if(!u)return;const t=g.clock-u.at;if(t<0||t>PET_ULT_S)return;
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3),slide=motionAllowed()?(1-ease(t/.3))*760:0,fade=t>PET_ULT_S-.35?(PET_ULT_S-t)/.35:1;
 const K=crawlHudK(),cy=(K>1.15||g.mode==='cloud'&&(document.querySelector('#stage')?.clientWidth||1000)<1000)&&g.mode!=='stage'?crawlSafe().t+8+62*K+74:OY+(LH-OY>900||g.mode==='stage'&&LH-OY>560?478:440),/* where nobody stands (2026-12-30): on the empty floor below the fighters, on a phone (skills and list lie there) between the cards and their heads */rgb=petEvoRgba(u.col,1).slice(5,-3);
 c.save();c.globalAlpha=Math.max(0,fade);c.translate(slide,0);
 // ribbon
 c.beginPath();c.moveTo(-10,cy-30);c.lineTo(740,cy-40);c.lineTo(740,cy+36);c.lineTo(-20,cy+30);c.closePath();
 const band=c.createLinearGradient(-20,0,740,0);band.addColorStop(0,'rgba('+rgb+',0)');band.addColorStop(.3,'rgba('+rgb+',.6)');band.addColorStop(.8,'rgba('+rgb+',.85)');band.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=band;c.fill();
 {const l=c.createLinearGradient(-20,0,740,0);l.addColorStop(0,'rgba(255,236,170,0)');l.addColorStop(.2,'rgba(255,236,170,.9)');l.addColorStop(.85,'rgba(255,236,170,.9)');l.addColorStop(1,'rgba(255,236,170,0)');c.strokeStyle=l;c.lineWidth=3;c.beginPath();c.moveTo(-10,cy-30);c.lineTo(740,cy-40);c.moveTo(-20,cy+30);c.lineTo(740,cy+36);c.stroke()}
 // name
 c.textAlign='center';c.lineJoin='round';c.font='italic 900 40px WonderDisplay,Arial Black,sans-serif';c.lineWidth=8;c.strokeStyle='#4a1a06';c.strokeText(u.name,360,cy+16,420);
 const tg=c.createLinearGradient(0,cy-18,0,cy+16);tg.addColorStop(0,'#fffbe6');tg.addColorStop(1,'#ffc94a');c.fillStyle=tg;c.fillText(u.name,360,cy+16,420);
 c.font='bold 17px WonderStory';c.lineWidth=5;c.strokeStyle='#3a1e08';const lab=u.pet+"'s Ultimate";c.strokeText(lab,360,cy-24);c.fillStyle='#ffe7a6';c.fillText(lab,360,cy-24);
 c.restore();
}
// Light hall HUD (QA 2026-12-03, visual rule): two ivory glass cards with a gold rim float on the painting (no dark band):
// the hero card (face, level, HP, shield) and the hall card (room, guardian, boss bar).
function crawlCard(C,X,Y,w,h,r){bakeDraw(C,'card'+[w,h,r],X-14,Y-14,w+28,h+30,c=>{const x=X,y=Y;c.save();c.shadowColor='#2a4a7a40';c.shadowBlur=10;c.shadowOffsetY=2;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);const f=c.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#fffdf6f2');f.addColorStop(1,'#f8ecd2f0');c.fillStyle=f;c.fill();c.restore();c.save();c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.strokeStyle='#e2bf6e';c.lineWidth=2;c.stroke();c.restore()})}
function crawlBar(c,x,y,w,h,k,fill){c.save();c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,h/2);else c.rect(x,y,w,h);c.fillStyle='#ece2cc';c.fill();c.strokeStyle='#d9b768';c.lineWidth=1.5;c.stroke();c.clip();c.fillStyle=fill;c.fillRect(x,y,w*Math.max(0,Math.min(1,k)),h);c.restore()}
// On a narrow screen (phone) both cards are drawn crawlHudK() times bigger and the health is short (14.4M), else nobody can read them.
function crawlHudK(){const cv=typeof document!=='undefined'?document.querySelector('#game'):null,w=(+cv?.dataset?.cw||720)*720/Math.max(720,+cv?.dataset?.w||720);return Math.max(1,Math.min(1.58,620/w))}
// The hall fills the whole screen (user 2026-12-28: "no such white strips at the top"): the cross lies on it, top right. The foe's card stands left of it (r); on a phone, where both
// cards take the width, they stand under it (t). Logical units.
function crawlSafe(){const cv=typeof document!=='undefined'?document.querySelector('#game'):null,cw=+cv?.dataset?.cw||0;if(!cw)return {r:0,t:0,s:1};const s=Math.max(720,+cv.dataset.w||720)/cw,phone=cw<=560;return phone?{r:0,t:Math.round(60*s),s}:{r:Math.round(80*s),t:0,s}}
// The bars glide to their new length instead of jumping; a new foe starts full at once.
function barEase(g,k,v,of){v=Math.max(0,Math.min(1,v||0));const b=g[k];if(!b||b.of!==of||!motionAllowed()){g[k]={v,of,at:g.clock||0};return v}const dt=Math.max(0,(g.clock||0)-b.at);b.at=g.clock||0;b.v+=(v-b.v)*(1-Math.exp(-dt*7));if(Math.abs(b.v-v)<.002)b.v=v;return b.v}
function drawCrawlHud(c,g,color,LW=720){const sf=crawlSafe();c.save();c.translate(0,sf.t);const K=crawlHudK(),big=K>1.15&&typeof WonderProgress!=='undefined',num=n=>big||g.mode==='wboss'?WonderProgress.fmtBig(n):Math.ceil(n).toLocaleString('en-US'),heroHealth=barEase(g,'hpB',g.hp/g.maxhp,g),foeHealth=barEase(g,'foeB',g.enemy.hp/g.enemy.maxhp,g.enemy);c.save();c.translate(10*(1-K),8*(1-K));c.scale(K,K);crawlCard(c,10,8,222,62,14);c.textAlign='left';(typeof heroSaber==='function'&&heroSaber()&&saberHudFace(c,40,31,46))||reinaHudFace(c,40,31,46)||drawAtlasIcon(c,'hero',40,31,46);c.fillStyle='#7a4a12';c.font='800 13px WonderRound,Arial,sans-serif';c.textAlign='center';c.fillText('Lv. '+level(),40,63);c.textAlign='left';c.fillStyle='#4a3010';c.font='800 '+(big?17:16)+'px WonderRound,Arial,sans-serif';c.fillText('HP '+num(Math.max(0,g.hp))+' / '+num(g.maxhp),71,31,151);crawlBar(c,71,40,150,13,heroHealth,heroHealth>.5?'#4cc46e':heroHealth>.25?'#f0a832':'#e5485e');if(g.maxshield>0&&g.shield>0)crawlBar(c,71,57,150,6,g.shield/g.maxshield,'#46b8e0');c.restore();
 if(g.victoryAt&&(performance.now()-g.victoryAt)>1150){c.restore();return}// he is gone, his card too
 // Foe card mirrors hers at the right edge (user 2026-12-13 circled the centred hall card): name, HP bar, hall, foe's face.
 c.save();c.translate(LW-720+710*(1-K)-sf.r,8*(1-K));c.scale(K,K);const fw=222,fx=720-10-fw,tx=720-71,boss=g.enemy.boss,foe=(boss&&!big?'BOSS · ':'')+g.enemy.name;crawlCard(c,fx,8,fw,62,14);crawlFoeFace(c,g,720-40,38,50);
 c.textAlign='right';c.fillStyle=boss?'#a3302a':'#4a3010';c.font='800 16px WonderRound,Arial,sans-serif';c.fillText(foe,tx,31,151);
 crawlBar(c,tx-150,40,150,13,foeHealth,boss?'#e5485e':'#f08a3c');c.fillStyle='#8a5a14';c.font='800 '+(big?14:12)+'px WonderRound,Arial,sans-serif';c.fillText('HP '+num(Math.max(0,g.enemy.hp))+' / '+num(g.enemy.maxhp),tx,66,150);c.textAlign='left';c.restore();c.restore()}
// The foe's head and shoulders in a round frame (its own animated sprite, still, clipped).
// where the face is on a painted foe: x, y (share of the picture), side of the cut-out (share of its width)
const FOE_FACE={'cloud-def-boss':[.5,.2,.3],'cloud-def-elite1':[.52,.24,.3],'cloud-def-elite2':[.36,.21,.34],'cloud-def-guard1':[.5,.2,.3],'cloud-def-guard2':[.18,.42,.38],'rally-boss':[.16,.19,.24],
 // every guardian's own face: middle and width in shares of its picture (2026-12-29: the Honeythorn King's round picture showed its legs)
 keeper:[.25,.25,.3],mistwood:[.21,.29,.36],moonfall:[.25,.3,.28],emberpeak:[.25,.24,.32],'guardian-t31':[.13,.34,.34],coral:[.37,.2,.32],'guardian-t15':[.15,.55,.42],frost:[.2,.2,.36],'guardian-t22':[.42,.62,.34],'guardian-t29':[.2,.32,.42],'guardian-t20':[.13,.39,.34],honey:[.42,.36,.4],'guardian-t27':[.17,.5,.36],'guardian-t7':[.16,.39,.36],'guardian-t25':[.18,.24,.46],storm:[.35,.3,.3],crystal:[.33,.32,.36],'guardian-t12':[.38,.2,.34],'guardian-t30':[.1,.35,.28],'guardian-t10':[.17,.28,.36],'guardian-t17':[.5,.47,.4],sunspire:[.28,.3,.36],'guardian-t8':[.12,.47,.32],'guardian-t13':[.32,.34,.4],'guardian-t11':[.27,.37,.3],'guardian-t18':[.19,.41,.42],'guardian-t9':[.13,.31,.34],'guardian-t16':[.11,.42,.34],'guardian-t23':[.12,.3,.34],'guardian-t21':[.12,.3,.36],'guardian-t28':[.13,.32,.36],'guardian-t26':[.27,.42,.34],'guardian-t14':[.35,.31,.3],'guardian-t19':[.12,.33,.32],'guardian-t24':[.11,.33,.38]};
// Reina's real face in what she wears (the old silver-haired elf only until it has been cut out)
let hudFaceIm=null;function reinaHudFace(c,x,y,size){if(!hudFaceIm||performance.now()-hudFaceIm.at>2000){const u=typeof reinaFaceUrl==='function'?reinaFaceUrl():'';if(!hudFaceIm||u&&u!==hudFaceIm.src){const im=new Image;if(u)im.src=u;hudFaceIm={src:u,im}}hudFaceIm.at=performance.now()}const im=hudFaceIm.im;if(!im?.complete||!im.naturalWidth)return false;
 c.save();c.beginPath();c.arc(x,y,size/2,0,Math.PI*2);c.closePath();c.fillStyle='#f3e6c8';c.fill();c.clip();c.drawImage(im,x-size/2,y-size/2,size,size);c.restore();c.save();c.beginPath();c.arc(x,y,size/2,0,Math.PI*2);c.lineWidth=2.5;c.strokeStyle='#e8c46a';c.stroke();c.restore();return true}
function crawlFoeFace(c,g,x,y,size){const boss=g.enemy.boss,k=size*(boss?1.5/285:1.9/230);c.save();c.beginPath();c.arc(x,y,size/2,0,Math.PI*2);c.closePath();c.fillStyle='#f3e6c8';c.fill();c.clip();const fid=g.mode==='cloud'?'cloud-def-'+cloudDefId(g.cloudRun.slot):g.mode==='wboss'?'rally-boss':boss?g.mode==='exp'?'keeper':g.dungeon?.art||g.source:'',fp=FOE_FACE[fid],fim=fp&&artBitmap(fid);if(fp){if(fim?.complete&&fim.naturalWidth){const w=fim.naturalWidth,s=w*fp[2];c.drawImage(fim,w*fp[0]-s/2,fim.naturalHeight*fp[1]-s/2,s,s,x-size/2,y-size/2,size,size)}}else{c.translate(x,y);c.scale(k,k);const fc=boss?[520,215]:[[463,142],[523,108],[467,140]][g.stageRun?.row??Math.max(0,DUNGEONS.findIndex(d=>d.id===g.source))%3];c.translate(-fc[0],-fc[1]);try{drawDungeonCreature(c,{...g,clock:0,flash:0})}catch(e){}}c.restore();c.save();c.beginPath();c.arc(x,y,size/2,0,Math.PI*2);c.lineWidth=2.5;c.strokeStyle=boss?'#e5485e':'#e8c46a';c.stroke();c.restore()}

// Every skill has a picture of its own (2027-01-01, user: "more rays and flashes; in 2D it would be boring without them"): `drawSkillBack` = what opens BEHIND the foe (beams, feathers, roses), `drawSkillFlash` = what
// strikes in front (falling stars, the hawk, the column of light, a burst). Cells of arena-fx; the foe is never covered longer than a moment, no drawn rings.
const SKILL_FLASH_S=.95,SKILL_FX={ultCD:['#ffb04a',6,1.25],burstCD:['#ffcf5a',6,1],volleyCD:['#7ee07a',7,1],rainCD:['#ffe08a',6,.8],falconCD:['#5fe0c0',7,.85],thornCD:['#ff7fb0',10,1],cometCD:['#a78bff',6,1.1],dodgeCD:['#9fe4ff',7,.45]};
function skillMoments(g,f){const a=g.crawl;if(!motionAllowed()||!g.skillAt||!a||typeof fxRays!=='function'||!artBitmap('arena-fx')?.naturalWidth)return;
 for(const [k,at] of Object.entries(g.skillAt)){const p=(g.clock-at)/SKILL_FLASH_S,m=SKILL_FX[k];if(!m||p<0||p>1)continue;const o=k==='dodgeCD'?a.hero:a.enemy,hi=k==='dodgeCD'?70:g.enemy.boss?125:80;f(k,p,k==='ultCD'&&g.ult?.col||m[0],m,o.x,o.y-hi,o.y,hi)}}
// LIFE IN THE FIGHT (2027-01-01, the user: "nothing has to be switched off, I would rather add: that one sees all the auras, that the
// wings beat, that little stars fly out of them"). Picture only, no number changes. g.live (a hall or the arena) = drawn; the still poses
// of crowdfight.js stay without.
// heroFightParts(pose): her look and her wings apart ('' standing, 'shoot', 'bare' = gathering), the wings cut at their root into two
// halves that fade into each other, so each can beat about the shoulder. Null until painted (then the whole picture is drawn as before).
const fightPartCache=new Map();
function heroFightParts(pose){
 if(typeof document==='undefined'||typeof WonderWardrobe==='undefined'||!motionAllowed())return null;
 const wings=fashionWing()?.id||'';if(!wings||!wingFlap(wings))return null;
 const {dress,hair}=registeredLook(),weapon=S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13),tag=wardrobeExtrasTag(),key=[pose,dress,hair,weapon,wings,tag].join('/');
 if(!fightPartCache.has(key)){
  if(fightPartCache.size>3)fightPartCache.delete(fightPartCache.keys().next().value);
  const e={body:null};fightPartCache.set(key,e);ensureWardrobeCatalog();
  const no=pose==='bare'?['wingsBack','weapon','weaponBack','gripFingers']:['wingsBack'],sh=pose==='shoot'?'shoot':'',fire=wingFire(wings);
  Promise.all([composeWardrobeCanvas(dress,hair,weapon,wings,tag,WonderWardrobe.slots.filter(s=>!no.includes(s)),sh),composeWardrobeCanvas(dress,hair,weapon,wings,tag,['wingsBack'],sh),fire?composeWardrobeCanvas(dress,hair,weapon,fire,tag,['wingsBack'],sh):null]).then(([body,wing,hot])=>{
   const gl=bowGlow(wing),o=wingFlapOrigin(gl.bowBox,wings);e.root=[o[0]/100,o[1]/100];e.box=gl.bowBox;e.glow=gl.glowCanvas;e.col=gl.glowColor;e.fx=supWingFxKind(wings)||'spark';e.n=wingFxN(wings)+6;
   e.halves=wingHalves(wing,e.root[0],e.box);e.hot=hot?wingHalves(hot,e.root[0],e.box):null;e.body=body}).catch(()=>fightPartCache.delete(key));
 }
 const e=fightPartCache.get(key);return e?.body?e:null;
}
function wingHalves(im,rx,box){// each half only as big as its wing (at = its place in the picture, in shares)
 const W=im.width*.6,H=im.height*.6,y0=Math.max(0,box[1]-.01),y1=Math.min(1,box[1]+box[3]+.01);
 return [-1,1].map(s=>{const x0=s<0?Math.max(0,box[0]-.01):rx-.05,x1=s<0?rx+.05:Math.min(1,box[0]+box[2]+.01),v=document.createElement('canvas');v.width=Math.max(2,Math.round((x1-x0)*W));v.height=Math.max(2,Math.round((y1-y0)*H));
  const x=v.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,-x0*W,-y0*H,W,H);const e=.045*W,m=(rx-x0)*W,a=x.createLinearGradient(m-e,0,m+e,0);
  a.addColorStop(s<0?.55:0,s<0?'#000':'#0000');a.addColorStop(s<0?1:.45,s<0?'#0000':'#000');x.globalCompositeOperation='destination-in';x.fillStyle=a;x.fillRect(0,0,v.width,v.height);return {im:v,at:[x0,y0,x1-x0,y1-y0]}});
}
// One beat of the wings: a slow raise, a quick stroke down (0 folded ... 1 wide).
const WING_BEAT_S=1.35;
function wingBeat(t){const p=(t/WING_BEAT_S)%1;return p<.62?.5-.5*Math.cos(Math.PI*p/.62):.5+.5*Math.cos(Math.PI*(p-.62)/.38)}
function drawFightWings(c,e,t,X,Y,W,H){
 const b=wingBeat(t),rx=X+e.root[0]*W,ry=Y+e.root[1]*H;
 if(e.glow){c.save();c.shadowBlur=0;c.globalAlpha*=.3+.3*b;c.drawImage(e.glow,X,Y,W,H);c.restore()}
 const hot=e.hot?.5+.5*Math.sin(t*.63):0;
 e.halves.forEach(({im,at},i)=>{const s=i?1:-1,A=[X-rx+at[0]*W,Y-ry+at[1]*H,at[2]*W,at[3]*H];c.save();c.translate(rx,ry);c.rotate(s*(.1-.2*b));c.scale(.84+.18*b,1);softImage(c,im,...A);if(hot>.02){c.globalAlpha*=hot;c.shadowBlur=0;c.drawImage(e.hot[i].im,...A)}c.restore()});
}
// What flies out of the wings: the painted particles of supfx-parts, their kind by the worn wings; feathers and snow sink, the rest rises.
function drawWingSparks(c,kind,n,t,X,Y,W,H,box,z){
 const im=artBitmap('supfx-parts'),k=Math.max(0,SUPFX_KINDS.indexOf(kind));if(!im?.naturalWidth)return;const q=im.naturalHeight,sink=kind==='snow'||kind==='feather';
 c.save();c.shadowBlur=0;const al=c.globalAlpha;
 for(let i=0;i<n;i++){const life=1.5+(i*.37%1)*1.3,p=((t+i*.618*life)/life)%1,side=i%2?1:-1,u=.14+.36*((i*.377)%1),v=(i*.618)%1;
  const x=X+(box[0]+box[2]*(.5+side*u))*W+side*p*z*4.2,y=Y+(box[1]+box[3]*(sink?.1+.45*v:.25+.6*v))*H+(sink?1:-1)*p*z*5.5+Math.sin(p*7+i)*z*.25,r=z*(.95+.8*((i*.53)%1))*(1-p*.35);
  c.globalAlpha=al*Math.min(1,p*6,(1-p)*2.2);c.save();c.translate(x,y);c.rotate((kind==='spark'||kind==='star'?.5:1.4)*side*p+i);c.drawImage(im,k*q,0,q,q,-r,-r,r*2,r*2);c.restore()}
 c.restore();
}
// The aura of Star Rites and the Sunring she wears lie under her feet in a fight too, as on the home screen.
function drawHeroAura(c,t,w,rival){
 if(rival)return;/* hers, not the rival's */const a=S.rites?.aura,sun=typeof RadRoom!=='undefined'&&S.radiance&&!RadRoom.data(S).hide?RadRoom.look(S):'';if(!a&&!sun)return;
 c.save();c.shadowBlur=0;const al=c.globalAlpha,pul=motionAllowed()?Math.sin(t*2.1):0;
 if(sun){const im=artBitmap('radiance-'+sun);if(im?.naturalWidth){const W=w*1.25*(1+.02*pul),H=W*im.naturalHeight/im.naturalWidth*.42;c.globalAlpha=al*(.82+.12*pul);c.drawImage(im,-W/2,-H*.52,W,H)}}
 if(a){const im=artBitmap('comp-rites-aura-'+a);if(im?.naturalWidth){const W=w*1.35*(1+.03*pul),H=W*im.naturalHeight/im.naturalWidth*.8;c.globalAlpha=al*(.88+.12*pul);c.drawImage(im,-W/2,-H*.56,W,H)}}
 c.restore();
}
// Painted heroes carry their wings in the painting: their own sparks (a Crown Set look: those of the set).
function paintedFx(){const id=typeof saberLook==='function'?saberLook().id:'',set=(WonderGear.supremeSets||[]).find(s=>'sup'+s.id===id);return set?[set.fx||'star',16]:['spark',10]}
// The pet's Ultimate: the pet itself, grown big, leaps over the hall onto the foe and bursts in its own light.
const ULT_LEAP=[.12,.72];
function petAway(g,id){const u=g.ult,t=u?g.clock-u.at:9;return !!u&&u.id===id&&motionAllowed()&&t>ULT_LEAP[0]&&t<1.15}
function drawUltLeap(c,g){
 const u=g.ult,a=g.crawl;if(!u||!a||!motionAllowed())return;const t=g.clock-u.at;if(t<ULT_LEAP[0]||t>1.25)return;
 const from=(a.pets||[]).find(p=>p.id===u.id)||{x:a.hero.x-80,y:a.hero.y},e=a.enemy,q=Math.min(1,(t-ULT_LEAP[0])/(ULT_LEAP[1]-ULT_LEAP[0])),k=q*q*(3-2*q),d=e.x<from.x?-1:1,z=76+46*Math.sin(Math.PI*Math.min(1,q*.72))/* never as big as the hero (user) */;
 const x=from.x+(e.x-d*46-from.x)*k,y=from.y+(e.y-20-from.y)*k-Math.sin(Math.PI*Math.pow(q,.8))*215,out=Math.max(0,(t-ULT_LEAP[1])/.4),col=/^#[0-9a-f]{6}$/i.test(u.col)?u.col:'#ffb050';
 if(t>ULT_LEAP[1]-.04)fxRays(c,6,col,e.x,e.y-90,210,Math.min(1,(t-ULT_LEAP[1]+.04)/.56));
 c.save();if(q<1)for(const s of [.16,.08]){const Q=Math.max(0,q-s),K=Q*Q*(3-2*Q);c.globalAlpha=.3;drawPetAnim(c,u.id,from.x+(e.x-d*46-from.x)*K,from.y+(e.y-20-from.y)*K-Math.sin(Math.PI*Math.pow(Q,.8))*215,z*.9,z*.9,g.clock,0)}
 c.globalAlpha=Math.max(0,1-out);c.translate(x,y);if(d<0)c.scale(-1,1);c.rotate(-.22+.44*q);if(out<1)drawPetAnim(c,u.id,0,0,z,z,g.clock,1);c.restore();
 if(t>ULT_LEAP[1]){const p=Math.min(1,(t-ULT_LEAP[1])/.5),Z=150+150*p;c.save();c.globalAlpha=1-p;arfPic(c,3,col,e.x-Z/2,e.y-90-Z/2,Z,Z);c.restore()}
}
// The Spirit Dragon flies through the fight: in from the left above her, breathes painted comets at the foe, flies on. Every SKY_DRAGON s.
const SKY_DRAGON=15,SKY_DRAGON_S=3.1,SKY_DRAGON_COL={amethyst:'#c04bff',dawn:'#ffc64a',jade:'#3fdc78',mist:'#8fd6ff',night:'#ff5a2a'};
function drawSkyDragon(c,g){
 const a=g.crawl;if(!a||!motionAllowed()||typeof DragonRoom==='undefined'||!S.sdragon)return;
 if(!a.exitReady&&g.enemy.hp>0&&a.engaged){if(g.dragonAt==null)g.dragonAt=g.clock+2.4;else if(g.clock>g.dragonAt+SKY_DRAGON)g.dragonAt=g.clock}
 const t=g.clock-(g.dragonAt??1e9);if(t<0||t>SKY_DRAGON_S)return;const id=DragonRoom.look(S),im=artBitmap('sdragon-'+id);if(!im?.naturalWidth)return;
 const e=a.enemy,{OX,OY}=crawlView(),col=SKY_DRAGON_COL[id]||'#8fd6ff',ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},inn=ease(t/.9),out=ease((t-2.2)/.9),top=crawlSafe().t-OY,z=top>-60?250:310,hx=Math.max(150,e.x-330),hy=Math.max(70,top+z*.5);
 const x=-OX-220+(hx+OX+220)*inn+(1000+OX-hx)*out,y=hy-90*(1-inn)-170*out+Math.sin(g.clock*3.2)*9,w=z*im.naturalWidth/Math.max(im.naturalWidth,im.naturalHeight),h=z*im.naturalHeight/Math.max(im.naturalWidth,im.naturalHeight),b=Math.sin(g.clock*6.4);
 c.save();c.globalAlpha=Math.min(1,t*4);c.translate(x,y);c.rotate(-.1+.1*inn-.2*out+.02*b);c.scale(1+.035*b,1-.035*b);c.shadowColor=col;c.shadowBlur=14;softImage(c,im,-w/2,-h/2,w,h);c.restore();
 const mx=x+z*.24,my=y-z*.26,tx=e.x,ty=e.y-95;
 for(let i=0;i<3;i++){const q=(t-1.05-i*.28)/.34;if(q<0)continue;if(q<1){const Z=120+40*q,X=mx+(tx-mx)*q,Y=my+(ty-my)*q;c.save();c.globalAlpha=Math.min(1,q*6);c.translate(X,Y);c.rotate(Math.atan2(ty-my,tx-mx));arfPic(c,1,col,-Z*.62,-Z/2,Z,Z);c.restore()}
  else if(q<2.4){const p=(q-1)/1.4,Z=130+120*p;if(i===2)fxRays(c,6,col,tx,ty,190,p);c.save();c.globalAlpha=1-p;c.translate(tx,ty);c.rotate(i*2);arfPic(c,3,col,-Z/2,-Z/2,Z,Z);c.restore()}}
}
function drawSkillBack(c,g){skillMoments(g,(k,p,col,m,x,y,foot,hi)=>{
 if(k==='thornCD'){fxRays(c,6,col,x,y,hi*1.9,p);const z=hi*3.5*(.5+.5*Math.min(1,p*3));c.save();c.globalAlpha=Math.min(1,p*5,(1-p)*2.2);arfPic(c,10,col,x-z/2,foot+hi*.12-z*.94,z,z);c.restore();return}
 fxRays(c,m[1],/^#[0-9a-f]{6}$/i.test(col)?col:m[0],x,y,hi*2.3*m[2],p)})}
function drawSkillFlash(c,g){skillMoments(g,(k,p,col,m,x,y,foot,hi)=>{
 if(k==='dodgeCD')return;col=/^#[0-9a-f]{6}$/i.test(col)?col:m[0];c.save();
 if(k==='rainCD')for(let i=0;i<4;i++){const q=(p-i*.13)/.42;if(q<0||q>1)continue;const z=hi*(1.15+i%2*.4),d=(1-q)*hi*2.6;c.globalAlpha=Math.min(1,q*5,(1-q)*4);arfPic(c,8,col,x-z*.85-d+(i-1.5)*hi*.35,y-z*.8-d*.8,z,z)}
 else if(k==='falconCD'){const q=Math.min(1,p/.5),z=hi*2.1,d=(1-q*q)*hi*3;c.globalAlpha=Math.min(1,p*8,Math.max(0,1-(p-.45)/.25));arfPic(c,9,col,x-z*.62-d,y-z*.72-d*.8,z,z)}
 else if(k==='cometCD'||k==='ultCD'){const z=hi*2.5,q=Math.min(1,p*5);c.globalAlpha=Math.min(1,p*9,(1-p)*1.9)*.92;arfPic(c,11,col,x-z/2,foot+hi*.1-z*.93*q,z,z*q)}
 if(k!=='thornCD'&&p>.12){const z=hi*(1.1+.7*p);c.globalAlpha=Math.max(0,1-(p-.12)/.5);c.translate(x,y);c.rotate(g.skillAt[k]);arfPic(c,3,col,-z/2,-z/2,z,z)}
 c.restore()})}
