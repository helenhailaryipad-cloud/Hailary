/* Mini-game simulation and presentation. All gameplay uses simulation time. */
'use strict';
function miniEvent(g,x,y,text,color='#fff0bc'){if(!motionAllowed())return;g.miniFX=g.miniFX||[];g.miniFX.push({x,y,text,color,life:.85});if(g.miniFX.length>28)g.miniFX.shift();}
function tickMiniFX(g,dt){tickImpacts(g,dt);g.miniFX=(g.miniFX||[]).filter(p=>(p.life-=dt)>0);if(g.banner)g.banner.life=Math.max(0,g.banner.life-dt);}
function drawMiniFX(c,g){paintImpacts(c,g);if(!motionAllowed())return;c.save();c.textAlign='center';c.font='bold 19px WonderStory';for(const p of g.miniFX||[]){c.globalAlpha=Math.min(1,p.life*3);c.lineWidth=4;c.strokeStyle='#26362c';c.fillStyle=p.color;const y=p.y-35-(.85-p.life)*32;c.strokeText(p.text,p.x,y);c.fillText(p.text,p.x,y);}c.restore();}
// ---- Castle Defense ("Guard the Grove") ----------------------------------------------------------------------
// Painted, animated defenders and foes (td-* atlases from scripts/build-defense-art.py), painted effects drawn with
// 'screen' on black (td-fx), suns that pop out of fallen foes and float down from the sky, popping damage numbers.
// Rules and numbers are unchanged; everything below the simulation only draws. Visual randomness uses tdRand(), never
// Math.random(), so the simulation's random sequence (and the balance test) stays the same.
// Atlas layout, must match build-defense-art.py: defenders 4 x 2 cells of 240 x 280, feet at (100, 274), figure 262 tall;
// foes 4 x 3 cells of 224 (feet 112, 218); boss 4 x 1 cells of 288 (feet 144, 282); fx 4 x 2 cells of 256.
const TD_ART={units:['td-reina','td-nyra','td-kael'],cw:240,ch:280,fx:100,fy:274,fh:262,foe:224,boss:288};
// Cell of td-fx: 0 starburst, 1 fire blast, 2 ice shatter, 3 ring, 4 sparkles, 5 death poof, 6 ice bolt, 7 sun comet.
const TD_FX={star:0,fire:1,ice:2,ring:3,spark:4,poof:5,bolt:6,comet:7};
// Shot / cast animation: seconds of the 4 frames (row 1); frame 2 is the release.
const TD_SHOT=[[0,.12,.36,.5,.62],[0,.06,.14,.3,.5],[0,.06,.14,.3,.5]];
// Where the arrow / spell leaves, relative to the defender's feet, in px at the drawn size (110 px tall).
const TD_MUZZLE=[[43,-87],[40,-84],[49,-82]];
const TD_SUN_VALUE=25,TD_DROP_SUN=.3,TD_DROP_VALUE=15;      // placeholders: energy of a sky sun / dropped sun, drop chance
const TD_FOE_TINT=[['#9be36a','#f4e27a','#5f8f2e'],['#c99bff','#ffd2ff','#6a3fb0'],['#ff9a4a','#ffd36a','#b8361c']];
let tdSeed=20261124,tdKeep=null;const tdSil=new Map();
function tdRand(){tdSeed=(Math.imul(tdSeed,1664525)+1013904223)>>>0;return tdSeed/4294967296;}
// Every picture of the screen is fetched and decoded when the game opens (and once from the Mini Games hub), so a
// defender never appears as an empty space when it is built (user: "everything must be preloaded").
const DEFENSE_ART=['td-loop-bg','td-reina','td-nyra','td-kael','td-foes','td-boss','td-fx','td-sun','battle-castle','ui-icons','stat-icons','utility-icons','emberpeak','nyra','kael','ui-btn-gold','ui-btn-violet','ui-result-ribbon','ui-result-burst'];
function defensePreload(){if(tdKeep||typeof Image!=='function')return;tdKeep=DEFENSE_ART.map(id=>{const im=artBitmap(id);im?.decode?.().catch(()=>{});return im;});}
function tdReady(id){const im=artBitmap(id);return im?.complete&&im.naturalWidth?im:null;}
function tdFx(g,kind,x,y,size,life,o={}){if(!motionAllowed())return;(g.tfx??=[]).push({k:TD_FX[kind],x,y,size,life,max:life,delay:o.delay||0,grow:o.grow??1.5,rot:o.rot??tdRand()*6.28,spin:o.spin??(tdRand()-.5)*2,alpha:o.alpha??.9,sq:o.sq||1});if(g.tfx.length>70)g.tfx.shift();}
function tdBurst(g,x,y,n,colors,o={}){if(!motionAllowed())return;g.parts??=[];for(let i=0;i<n&&g.parts.length<220;i++){const a=(o.dir??0)+(o.spread??6.28)*(tdRand()-.5)+(o.dir==null?Math.PI:0),sp=(o.speed||160)*(.45+tdRand()*.8);g.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.lift??60),life:(o.life||.6)*(.7+tdRand()*.5),max:o.life||.6,size:(o.size||4)*(.6+tdRand()*.8),color:colors[i%colors.length],kind:o.kind||'spark',rot:tdRand()*6.28,vr:(tdRand()-.5)*14,grav:o.grav??260});}}
// Floating texts: kind hit (damage), big (sun damage), ice, score (+20), energy (+12 with a sun), bad (-1), info.
function tdText(g,x,y,text,kind='hit'){if(!motionAllowed()){miniEvent(g,x,y,text);return;}(g.dtx??=[]).push({x:x+(tdRand()-.5)*(kind==='hit'||kind==='ice'||kind==='big'?18:0),y,text:String(text),kind,life:kind==='info'||kind==='score'?1.25:kind==='energy'?1.35:.8,age:0});if(g.dtx.length>40)g.dtx.shift();}
// ---- Castle Defense, loop format (user video of the reference's "CastleDef", 2026-12-09) ----------------------------------
// Foes leave the portal (top left), walk down the left side, along the bottom and up the right side to the crystal gate
// (top right). Reina's heroes stand on a 3 x 3 field in the middle and shoot whatever is in range. Between waves she picks
// one of two hero cards (Refresh for energy); three equal heroes merge into one star higher; every level of the run offers
// three skills. All numbers are placeholders (named constants).
const TD_LOOP=[[63,118],[63,461],[659,461],[659,118]],TD_WAVES=20,TD_BOSS_EVERY=5,TD_STAR=[1,3,9,27],TD_CRYSTAL=[659,100];
const TD_GRID=[0,1,2,3,4].flatMap(r=>[0,1,2].map(c=>({row:r,col:c,x:361+(c-1)*96,y:174+r*62}))),TD_UNIT_H=66;
function tdMuzzle(type){const cfg=TOWERS[type];if(cfg.pet)return [0,-40];const m=TD_MUZZLE[type];return [m[0]*TD_UNIT_H/110,m[1]*TD_UNIT_H/110];}
const TD_SEG=(()=>{let a=0;return TD_LOOP.slice(1).map((q,i)=>{const o=TD_LOOP[i],len=Math.hypot(q[0]-o[0],q[1]-o[1]),v={x0:o[0],y0:o[1],x1:q[0],y1:q[1],len,at:a};a+=len;return v;});})();
const TD_LEN=TD_SEG.reduce((a,v)=>a+v.len,0);
function tdPath(p){p=Math.max(0,Math.min(TD_LEN,p));let i=0;while(i<TD_SEG.length-1&&p>TD_SEG[i].at+TD_SEG[i].len)i++;const v=TD_SEG[i],k=(p-v.at)/v.len;return {x:v.x0+(v.x1-v.x0)*k,y:v.y0+(v.y1-v.y0)*k,seg:i};}
// Run skills (one choice of three at every level): id, name, icon, max, text per pick.
const TD_PERKS=[
 {id:'atk',rar:'b',name:'Keen Edge',icon:'attack',max:8,text:'All heroes deal +12% damage'},
 {id:'speed',rar:'b',name:'Quick Draw',icon:'speed',max:8,text:'Heroes shoot +10% faster'},
 {id:'crit',rar:'b',name:'Eagle Eye',icon:'crit',max:6,text:'Crit chance +8%'},
 {id:'critdmg',rar:'p',name:'Deadly Strike',icon:'penetration',max:6,text:'Crit DMG +20%'},
 {id:'range',rar:'c',name:'Far Sight',icon:'accuracy',max:4,text:'Range +8%'},
 {id:'slow',rar:'b',name:'Deep Frost',icon:'wind',max:4,text:'Slow lasts +40% and bites deeper'},
 {id:'splash',rar:'b',name:'Wildfire',icon:'burst',max:4,text:'Fire blasts +25% wider, +10% damage'},
 {id:'boss',rar:'p',name:'Giant Slayer',icon:'star',max:4,text:'+25% damage to bosses'},
 {id:'bounty',rar:'c',name:'Treasure Hunter',icon:'gold',max:5,text:'Foes give +20% energy'},
 {id:'xp',rar:'c',name:'Quick Learner',icon:'exp',max:4,text:'Skill levels come +20% sooner'},
 {id:'ward',rar:'c',name:'Crystal Ward',icon:'shield',max:3,text:'Crystal +2 health now'}];
function tdPerk(g,id){return (g&&g.perks&&g.perks[id])||0;}
function defenseXpNeed(l){return 22+10*l;}
function defenseFoeHp(w){return Math.round((38+w*20)*Math.pow(1.12,w));}
function defenseFoeCount(w){return 6+Math.floor(w*1.4);}
function defenseCrit(g){return {chance:.05+.08*tdPerk(g,'crit'),mult:1.5+.2*tdPerk(g,'critdmg')};}
function defenseGainXp(g,n){g.xp+=n*(1+.2*tdPerk(g,'xp'));while(g.xp>=defenseXpNeed(g.lvl)){g.xp-=defenseXpNeed(g.lvl);g.lvl++;g.perkDue=(g.perkDue||0)+1;}defenseNextPerk(g);}
function defenseRollPerks(g){const open=TD_PERKS.filter(v=>tdPerk(g,v.id)<v.max),out=[];if(!open.length)return out;const w={p:1,b:3,c:6};const pool=open.slice();while(out.length<3&&pool.length){let sum=pool.reduce((t,v)=>t+w[v.rar],0),r=Math.random()*sum,i=0;for(;i<pool.length-1;i++){r-=w[pool[i].rar];if(r<0)break;}out.push(pool.splice(i,1)[0]);}const rank={p:0,b:1,c:2};return out.sort((x,y)=>rank[x.rar]-rank[y.rar]).map(v=>v.id);}
function defenseNextPerk(g){if(g.perk||!g.perkDue)return;const out=defenseRollPerks(g);if(!out.length){g.perkDue=0;return;}g.perkDue--;g.perk=out;g.perkSel=-1;g.perkRef=0;g.banner=null;if(typeof updateDefenseHUD==='function')updateDefenseHUD();}
function defensePerkRefreshCost(g){return 20*(1+(g.perkRef||0));}
function defensePerkRefresh(g,free){if(!g.perk||(!free&&g.energy<defensePerkRefreshCost(g)))return false;if(!free)g.energy-=defensePerkRefreshCost(g);g.perkRef=(g.perkRef||0)+1;g.perk=defenseRollPerks(g);g.perkSel=-1;return true;}
function defensePickPerk(g,i){if(!g||!g.perk||!g.perk[i])return false;const id=g.perk[i];g.perks[id]=tdPerk(g,id)+1;if(id==='ward'){g.hpMax+=2;g.hp+=2;}g.perk=null;g.perkSel=-1;g.banner=null;defenseNextPerk(g);return true;}
function defenseConfirmPerk(g){return !!g&&!!g.perk&&g.perkSel>=0&&defensePickPerk(g,g.perkSel);}
// Hero cards between waves.
function defenseDraft(g){if(g.draft||g.picks<=0)return;const types=TOWERS.map((_,i)=>i).sort(()=>Math.random()-.5);g.draft={cards:types.slice(0,2),sel:-1,ref:0};}
function defenseRefreshCost(g){return 15*(1+(g.draft?g.draft.ref:0));}
function defenseRefresh(g,free){if(!g.draft||(!free&&g.energy<defenseRefreshCost(g)))return false;if(!free)g.energy-=defenseRefreshCost(g);g.draft.ref++;const was=g.draft.cards.join();let tries=0,types;do{types=TOWERS.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,2);}while(types.join()===was&&tries++<6);g.draft.cards=types;g.draft.sel=-1;return true;}
function defenseMerge(g){let again=true,merged=0;while(again){again=false;for(let type=0;type<TOWERS.length&&!again;type++)for(let lv=1;lv<TD_STAR.length&&!again;lv++){const grp=g.towers.filter(t=>t.type===type&&t.level===lv);if(grp.length>=3){const keep=grp[0];g.towers=g.towers.filter(t=>t!==grp[1]&&t!==grp[2]);keep.level++;defenseUpgraded(g,keep);again=true;merged++;}}}return merged;}
function defenseAddHero(g,type){const used=new Set(g.towers.map(t=>t.cell));let free=TD_GRID.map((_,i)=>i).filter(i=>!used.has(i));let cell;
 if(free.length)cell=free[Math.floor(Math.random()*free.length)];else{const same=g.towers.filter(t=>t.type===type&&t.level===1);if(same.length<2)return false;cell=same[0].cell;}
 const c=TD_GRID[cell],t={type,level:1,cell,row:c.row,col:c.col,lane:c.row,x:c.x,y:c.y,cd:.2,shotAt:-100};g.towers.push(t);defenseBuilt(g,t);defenseMerge(g);return true;}
function defenseConfirm(g){if(!g||!g.draft||g.draft.sel<0||g.ended)return false;const type=g.draft.cards[g.draft.sel];if(!defenseAddHero(g,type)){tdText(g,361,330,'No room','bad');return false;}g.draft=null;g.picks=Math.max(0,g.picks-1);defenseDraft(g);return true;}
function defenseHit(g,shot){const target=g.enemies.find(e=>e.id===shot.target&&e.hp>0&&!e.escaped);if(!target)return;target.hp-=shot.damage;target.hurt=.16;target.kb=shot.type===2?10:shot.type===1?5:6;
 const hx=target.x,hy=target.y-(target.boss?50:30),slowN=tdPerk(g,'slow'),splashN=tdPerk(g,'splash');
 if(shot.type===0){tdFx(g,'star',hx-6,hy,62,.32,{grow:1.3});tdBurst(g,hx-8,hy,6,['#fff6c8','#ffd76a'],{speed:180,life:.35,size:3,grav:120});}
 else if(shot.type===1){tdFx(g,'ice',hx,hy,92,.45,{grow:1.35});tdBurst(g,hx,hy,7,['#e6fbff','#8fdcff','#ffffff'],{speed:150,life:.5,size:5,kind:'shard',grav:300});}
 else{tdFx(g,'fire',hx,hy+4,128,.55,{grow:1.4});tdFx(g,'ring',hx,hy+18,70,.45,{grow:2.4,sq:.45,alpha:.8});tdBurst(g,hx,hy,10,['#ffe08a','#ff9a3c','#fff3c4'],{speed:220,life:.6,size:4,grav:200});}
 tdBurst(g,hx,hy,shot.crit?9:5,['#ffffff',shot.crit?'#d9a6ff':TD_SHOT_COL[shot.type]],{speed:150,life:.4,size:4,grav:0,kind:'glow'});
 if(shot.crit){tdFx(g,'star',hx,hy,110,.45,{grow:1.6});tdFx(g,'ring',hx,hy+10,90,.5,{grow:2.4,sq:.5,alpha:.8});}
 tdText(g,hx,hy-(target.boss?40:30),Math.round(shot.damage)+(shot.crit?'!':''),shot.crit||shot.type===2?'big':shot.type===1?'ice':'hit');
 if(shot.type===1)target.slow=Math.max(target.slow||0,2.8*(1+.4*slowN));
 if(shot.type===2){const r=60*(1+.25*splashN),share=.55+.1*splashN;for(const e of g.enemies){if(e!==target&&e.hp>0&&Math.hypot(e.x-target.x,e.y-target.y)<r){e.hp-=shot.damage*share;e.hurt=.16;e.kb=6;}}}}
function defenseDeath(g,e){const kind=g.wave%3,[c1,c2,c3]=TD_FOE_TINT[kind],y=e.y-(e.boss?48:28),big=e.boss?2.1:1;
 (g.dead??=[]).push({x:e.x,y:e.y,boss:e.boss,kind,t:0,id:e.id,flip:e.flip});
 tdFx(g,'poof',e.x,y,120*big,.75,{grow:1.5});tdFx(g,'star',e.x,y,110*big,.4,{grow:1.6,delay:.03});tdFx(g,'ring',e.x,e.y+14,80*big,.55,{grow:2.6,sq:.42,alpha:.85});
 if(e.boss){tdFx(g,'fire',e.x,y,260,.9,{grow:1.5});tdFx(g,'ring',e.x,y,120,.8,{grow:4,delay:.12});tdFx(g,'spark',e.x,y,220,1,{grow:1.6,delay:.15});g.shake=Math.max(g.shake||0,.55);}
 else g.shake=Math.max(g.shake||0,.12);
 tdBurst(g,e.x,y,e.boss?26:13,[c1,c2,c3,'#ffffff'],{speed:e.boss?320:230,life:.85,size:e.boss?9:6.5,kind:'shard',grav:520,lift:140});
 tdBurst(g,e.x,y,e.boss?22:12,[c2,'#fff6d0'],{speed:e.boss?300:200,life:.6,size:3,grav:90});
 }
function defenseBuilt(g,t){t.born=g.clock;tdFx(g,'ring',t.x,t.y+21,90,.6,{grow:2.2,sq:.4});tdFx(g,'spark',t.x,t.y-30,150,.7,{grow:1.3});tdBurst(g,t.x,t.y,14,['#fff3b8','#ffd76a','#ffffff'],{speed:150,life:.7,size:3,grav:-40,lift:90});tdText(g,t.x,t.y-70,'Built!','info');}
function defenseUpgraded(g,t){t.born=g.clock;tdFx(g,'ring',t.x,t.y+21,100,.7,{grow:2.5,sq:.4});tdFx(g,'star',t.x,t.y-45,150,.5,{grow:1.4});tdBurst(g,t.x,t.y+10,18,['#fff3b8','#ffd76a','#b6ff9a'],{speed:120,life:.9,size:3.5,grav:-120,lift:40,dir:-Math.PI/2,spread:1.4});tdText(g,t.x,t.y-74,'Star '+t.level+'!','info');}
function drawSunOrb(c,x,y,r,t,alpha=1){const im=tdReady('td-sun');c.save();c.globalAlpha=alpha;
 const pulse=1+Math.sin(t*4)*.06;softLight(c,x,y,r*2.3*pulse,'255,196,72',.55);softLight(c,x,y,r*1.3,'255,240,190',.5);
 if(im){c.translate(x,y);c.rotate(t*.6);c.drawImage(im,-r*pulse,-r*pulse,r*2*pulse,r*2*pulse);}else drawArtSprite(c,'grove-sun',x,y+r,r*2,r*2);c.restore();}
function updateDefense(dt){const g=game;if(!g||g.ended||gamePaused||g.perk)return;dt*=g.speed||1;g.clock+=dt;if(typeof defenseClockTick==='function')defenseClockTick(g);tickMiniFX(g,dt);tickDefenseFx(g,dt);
if(g.active&&g.left>0){g.spawn-=dt;if(g.spawn<=0){const boss=g.wave%TD_BOSS_EVERY===0&&g.left===1,maxhp=defenseFoeHp(g.wave)*(boss?6:1),o=tdPath(0);g.enemies.push({id:++g.id,p:0,x:o.x,y:o.y,seg:0,flip:false,hp:maxhp,maxhp,speed:(36+g.wave*1.2)*(boss?.7:1),slow:0,boss,hurt:0,born:g.clock});g.left--;g.spawn=1.3+Math.random()*.5;tdFx(g,'ring',TD_LOOP[0][0],TD_LOOP[0][1]+10,90,.5,{grow:2,sq:.6,alpha:.7});}}
const slowK=Math.max(.25,.45-.05*tdPerk(g,'slow'));
for(const e of g.enemies){e.hurt=Math.max(0,(e.hurt||0)-dt);e.kb=Math.max(0,(e.kb||0)-dt*45);e.slow=Math.max(0,e.slow-dt);if(e.hp>0){e.p+=e.speed*dt*(e.slow>0?slowK:1);const o=tdPath(e.p);e.x=o.x;e.y=o.y;e.seg=o.seg;e.flip=o.seg===1;
 if(e.p>=TD_LEN){e.hp=0;e.escaped=true;const dmg=e.boss?3:1;g.hp-=dmg;g.crystalFlash=.35;g.shake=Math.max(g.shake||0,.3);tdText(g,TD_CRYSTAL[0]-10,TD_CRYSTAL[1]+30,'−'+dmg+' crystal','bad');tdFx(g,'fire',TD_CRYSTAL[0],TD_CRYSTAL[1]+10,110,.5);tdFx(g,'ring',TD_CRYSTAL[0],TD_CRYSTAL[1]+20,140,.6,{grow:2,alpha:.7});}}}g.crystalFlash=Math.max(0,(g.crystalFlash||0)-dt);
// Hits settle on arrival, once per projectile, before choosing fresh targets.
for(const shot of g.shots){shot.elapsed=(shot.elapsed||0)+dt;const target=g.enemies.find(e=>e.id===shot.target&&e.hp>0);if(target){shot.x2=target.x;shot.y2=target.y-(target.boss?50:30);}if(shot.elapsed>=shot.duration)defenseHit(g,shot);}g.shots=g.shots.filter(s=>s.elapsed<s.duration);
for(const e of g.enemies)if(e.hp<=0&&!e.escaped){const en=Math.round(12*(1+.2*tdPerk(g,'bounty')));g.energy+=en;g.kills++;const pts=defensePoints(g,e);g.score=(g.score||0)+pts;defenseDeath(g,e);tdText(g,e.x,e.y-(e.boss?100:72),'+'+pts,'score');tdText(g,e.x+26,e.y-(e.boss?70:46),'+'+en,'energy');defenseGainXp(g,e.boss?30:4+Math.floor(g.wave/3));if(!g.targetAt&&g.score>=DEFENSE_TARGET)defenseTarget(g);}g.enemies=g.enemies.filter(e=>e.hp>0);
const crit=defenseCrit(g),dmgK=g.damageBonus*(1+.12*tdPerk(g,'atk')),rateK=1+.1*tdPerk(g,'speed'),rangeK=1+.08*tdPerk(g,'range');
for(const t of g.towers){t.cd-=dt;if(t.cd>0)continue;const cfg=TOWERS[t.type],reach=cfg.range*rangeK;let target=null;for(const e of g.enemies){if(e.hp<=0||e.escaped||Math.hypot(e.x-t.x,e.y-t.y)>reach)continue;if(!target||e.p>target.p)target=e;}if(!target)continue;
 t.cd=cfg.rate/rateK;t.shotAt=g.clock;t.targetId=target.id;const isCrit=Math.random()<crit.chance,damage=cfg.damage*TD_STAR[t.level-1]*dmgK*(target.boss?1+.25*tdPerk(g,'boss'):1)*(isCrit?crit.mult:1),m=tdMuzzle(t.type),dist=Math.hypot(target.x-t.x,target.y-t.y),style=cfg.shot;
 tdFx(g,'spark',t.x+m[0],t.y+16+m[1],64,.3,{grow:1.5,alpha:.8});tdBurst(g,t.x+m[0],t.y+16+m[1],5,['#ffffff',isCrit?'#d9a6ff':TD_SHOT_COL[style]],{speed:110,life:.35,size:3,grav:0,kind:'glow'});
 g.shots.push({x1:t.x+m[0],y1:t.y+16+m[1],x2:target.x,y2:target.y-(target.boss?50:30),target:target.id,damage,crit:isCrit,color:cfg.color,type:style,elapsed:0,windup:t.type===0?.4:.15,duration:(t.type===0?.4:.15)+.18+dist/900});}
if(g.hp<=0){g.hp=0;updateDefenseHUD();endDefense(false);return;}if(g.active&&g.left===0&&g.enemies.length===0){g.active=false;g.shots=[];g.cleared=g.wave;g.energy+=55;g.picks=Math.min(4,g.picks+(g.wave%TD_BOSS_EVERY===0?2:1));defenseDraft(g);g.banner={text:'WAVE CLEARED · +55 ENERGY',life:2.2};tdFx(g,'spark',360,250,420,1.1,{grow:1.4});if(g.wave>=TD_WAVES){endDefense(true);return;}}updateDefenseHUD();}
function tickDefenseFx(g,dt){
 for(const f of g.tfx||[]){if(f.delay>0)f.delay-=dt;else f.life-=dt;}g.tfx=(g.tfx||[]).filter(f=>f.life>0);
 for(const p of g.parts||[]){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;p.vx*=Math.exp(-1.8*dt);p.rot+=p.vr*dt;}g.parts=(g.parts||[]).filter(p=>p.life>0);
 for(const p of g.dtx||[])p.age+=dt;g.dtx=(g.dtx||[]).filter(p=>p.age<p.life);
 for(const d of g.dead||[])d.t+=dt;g.dead=(g.dead||[]).filter(d=>d.t<.42);
 g.shake=Math.max(0,(g.shake||0)-dt);
}
// ---- drawing ----
function tdSilhouette(im,sx,sy,sw,sh,color){if(typeof document==='undefined'||typeof document.createElement!=='function')return null;const key=im.src+'|'+sx+'|'+sy+'|'+color;let cv=tdSil.get(key);if(!cv){cv=document.createElement('canvas');if(!cv.getContext)return null;cv.width=sw;cv.height=sh;const x=cv.getContext('2d');x.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,sw,sh);tdSil.set(key,cv);}return cv;}
// One cell of an atlas, feet at (x, floor); flash 0..1 lays a white silhouette over it, ice 0..1 a frosty one.
function tdCell(c,im,col,row,cw,ch,fx,fy,x,floor,scale,o={}){const sx=col*cw,sy=row*ch,w=cw*scale,h=ch*scale,dx=-fx*scale,dy=-fy*scale;
 c.save();c.translate(x,floor);if(o.sx||o.sy)c.scale(o.sx||1,o.sy||1);if(o.alpha!=null)c.globalAlpha*=o.alpha;c.drawImage(im,sx,sy,cw,ch,dx,dy,w,h);
 if(o.ice>0){const s=tdSilhouette(im,sx,sy,cw,ch,'#9fe6ff');if(s){c.globalAlpha*=o.ice;c.drawImage(s,dx,dy,w,h);c.globalAlpha/=o.ice;}}
 if(o.flash>0){const s=tdSilhouette(im,sx,sy,cw,ch,o.flashColor||'#ffffff');if(s){c.globalAlpha*=o.flash;c.drawImage(s,dx,dy,w,h);}}c.restore();}
function drawDefender(c,g,t){const cfg=TOWERS[t.type],floor=t.y+16,H=TD_UNIT_H,age=g.clock-(t.shotAt??-100);
 const born=t.born!=null?g.clock-t.born:9,pop=born<.45?1+Math.sin(born/.45*Math.PI)*.18*(1-born/.45)-(born<.12?(.12-born)*2:0):1;
 if(cfg.pet){const a=motionAllowed()&&age>=0&&age<.4?1-age/.4:0;c.save();if(pop!==1){c.translate(t.x,floor);c.scale(pop,pop);c.translate(-t.x,-floor);}drawPetAnim(c,cfg.pet,t.x,floor,H*1.05,H*1.05,g.clock+t.cell*.37,a);c.restore();return;}
 const im=tdReady(TD_ART.units[t.type]),s=H/TD_ART.fh,seq=TD_SHOT[t.type];
 if(!im){if(t.type===0)return drawReina(c,{clock:g.clock,heroShotAt:t.shotAt??-100,spriteIdle:true},t.x,floor,72*H/110,105*H/110);return drawArtSprite(c,['reina','nyra','kael'][t.type],t.x,floor,70*H/110,105*H/110);}
 let row=0,col=Math.floor(g.clock*5+t.cell*.9)%4;
 if(motionAllowed()&&age>=0&&age<seq[4]){row=1;col=age<seq[1]?0:age<seq[2]?1:age<seq[3]?2:3;}else if(!motionAllowed())col=0;
 const breath=motionAllowed()&&!row?Math.sin(g.clock*2.6+t.cell)*.012:0;
 if(row===1&&age<seq[2]+.05){const m=tdMuzzle(t.type),k=Math.min(1,age/Math.max(.05,seq[2]));softLight(c,t.x+m[0],floor+m[1],14+k*20,cfg.shot===1?'150,220,255':cfg.shot===2?'255,190,80':'255,236,160',.35+k*.45);}
 tdCell(c,im,col,row,TD_ART.cw,TD_ART.ch,TD_ART.fx,TD_ART.fy,t.x,floor,s*pop,{sy:1+breath,sx:1-breath*.5,flash:born<.3?(.3-born)/.3*.9:0,flashColor:'#fff4c0'});}
function drawFoe(c,g,e){const boss=e.boss,im=tdReady(boss?'td-boss':'td-foes'),kind=g.wave%3,floor=e.y+22,kb=e.kb||0,hurt=e.hurt>0?e.hurt/.16:0,slowed=e.slow>0;
 const pace=motionAllowed()?(slowed?3.5:8):0,frame=Math.floor((g.clock*pace+e.id*.37))%4,bob=motionAllowed()&&!boss&&kind===1?Math.sin(g.clock*3+e.id)*4:0,enter=e.born!=null?Math.min(1,(g.clock-e.born)/.35):1;
 c.save();c.globalAlpha=.32;c.fillStyle='#1d3324';c.beginPath();c.ellipse(e.x+kb,e.y+20,boss?44:27,boss?11:8,0,0,Math.PI*2);c.fill();c.restore();
 if(!im){if(boss)drawArtSprite(c,'emberpeak',e.x+kb,floor,110,105);else if(!drawMotionSprite(c,'enemy-motion',kind,e.x+kb,floor,85,83,g.clock+e.id*.17))drawArtSprite(c,['guard-forest','guard-astral','guard-ember'][kind],e.x+kb,floor,75,80);return;}
 const sq=hurt*.09,o={sx:(e.flip?-1:1)*(1+sq),sy:1-sq*.8,flash:hurt*.5,ice:slowed?.2+Math.sin(g.clock*5)*.06:0,alpha:enter};
 if(boss)tdCell(c,im,frame,0,TD_ART.boss,TD_ART.boss,TD_ART.boss/2,TD_ART.boss-6,e.x+kb,floor+6,132/TD_ART.boss,o);
 else tdCell(c,im,frame,kind,TD_ART.foe,TD_ART.foe,TD_ART.foe/2,TD_ART.foe-6,e.x+kb,floor-bob,90/TD_ART.foe,o);
 if(slowed&&motionAllowed()){c.save();c.globalCompositeOperation='screen';drawFxCell(c,TD_FX.spark,e.x+kb,e.y-12,boss?110:70,.35,g.clock);c.restore();}
 // health bar
 const w=boss?78:48,y=e.y-(boss?112:68),k=Math.max(0,e.hp/e.maxhp);c.save();c.fillStyle='#1b120cd0';tdRound(c,e.x-w/2-2,y-2,w+4,10,5);c.fill();
 const hp=c.createLinearGradient(0,y,0,y+6);hp.addColorStop(0,boss?'#ffd48a':'#d8ff9e');hp.addColorStop(1,boss?'#e0602a':'#46b04a');c.fillStyle=hp;tdRound(c,e.x-w/2,y,Math.max(4,w*k),6,3);c.fill();
 if(hurt>0){c.fillStyle=`rgba(255,255,255,${hurt*.7})`;tdRound(c,e.x-w/2,y,Math.max(4,w*k),6,3);c.fill();}c.restore();}
function drawFxCell(c,k,x,y,size,alpha,rot=0,sq=1){const im=tdReady('td-fx');if(!im)return;const S=im.naturalWidth/4;c.save();c.globalAlpha=alpha;c.translate(x,y);if(sq!==1)c.scale(1,sq);c.rotate(rot);c.drawImage(im,(k%4)*S,Math.floor(k/4)*S,S,S,-size/2,-size/2,size,size);c.restore();}
function tdRound(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);}
function drawDefenseFx(c,g){
 // a soft dark bed under blasts so the glow reads on the bright meadow
 c.save();for(const f of g.tfx||[]){if(f.delay>0||(f.k!==TD_FX.fire&&f.k!==TD_FX.poof))continue;const t=1-f.life/f.max,a=Math.max(0,1-t)*.3,r=f.size*.42*(.6+t*.6),gr=c.createRadialGradient(f.x,f.y,0,f.x,f.y,r);gr.addColorStop(0,`rgba(50,14,30,${a})`);gr.addColorStop(1,'rgba(50,14,30,0)');c.fillStyle=gr;c.fillRect(f.x-r,f.y-r,r*2,r*2);}c.restore();
 c.save();c.globalCompositeOperation='screen';
 for(const f of g.tfx||[]){if(f.delay>0)continue;const t=1-f.life/f.max,a=(t<.12?t/.12:Math.max(0,1-(t-.12)/.88))*f.alpha,sz=f.size*(.45+(f.grow-.45)*(1-Math.pow(1-t,3)));
  drawFxCell(c,f.k,f.x,f.y,sz,a,f.k===TD_FX.ring?0:f.rot+f.spin*t,f.sq);}
 for(const p of g.parts||[])if(p.kind==='glow'){const a=Math.min(1,p.life/p.max*1.6);{const h=p.color||'#ffe9aa';softLight(c,p.x,p.y,p.size*2.6,parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16),a*.8);}}
 for(const p of g.parts||[])if(p.kind==='spark'){const a=Math.min(1,p.life/p.max*1.6);c.globalAlpha=a;c.strokeStyle=p.color;c.lineWidth=p.size*.7;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);c.stroke();}
 c.restore();
 for(const p of g.parts||[])if(p.kind==='shard'){const a=Math.min(1,p.life/p.max*1.8);c.save();c.globalAlpha=a;c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=p.color;c.beginPath();c.moveTo(0,-p.size);c.lineTo(p.size*.55,0);c.lineTo(0,p.size*.9);c.lineTo(-p.size*.5,0);c.closePath();c.fill();c.globalAlpha=a*.6;c.fillStyle='#ffffff';c.beginPath();c.moveTo(0,-p.size);c.lineTo(p.size*.55,0);c.lineTo(0,-p.size*.1);c.closePath();c.fill();c.restore();}
}
// Fallen foes: the sprite flares white, swells and fades while the burst plays.
function drawDefenseDead(c,g){for(const d of g.dead||[]){const im=tdReady(d.boss?'td-boss':'td-foes');if(!im)continue;const k=d.t/.42,s=1+k*.35,o={sx:(d.flip?-1:1)*s,sy:s*(1-k*.25),flash:Math.min(1,.6+k),alpha:1-k};
 if(d.boss)tdCell(c,im,0,0,TD_ART.boss,TD_ART.boss,TD_ART.boss/2,TD_ART.boss-6,d.x,d.y+28,132/TD_ART.boss,o);else tdCell(c,im,0,d.kind,TD_ART.foe,TD_ART.foe,TD_ART.foe/2,TD_ART.foe-6,d.x,d.y+22,90/TD_ART.foe,o);}}
const TD_TEXT={hit:['#fffbe0','#ffcf4a','#5a3204',27],ice:['#f2fdff','#7fd6ff','#0f2c4a',26],big:['#fff6c4','#ff9a2c','#4a1606',36],score:['#fffbe0','#ffc93c','#4a2a06',27],energy:['#fffbe0','#ffd54a','#5a3204',21],bad:['#ffe2dc','#ff5a4a','#3a0806',24],info:['#ffffff','#b8ff8a','#123a14',23]};
function drawDefenseTexts(c,g){if(!motionAllowed()){drawMiniFX(c,g);return;}c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 for(const p of g.dtx||[]){const [top,bottom,edge,size]=TD_TEXT[p.kind]||TD_TEXT.hit,k=p.age/p.life,inK=Math.min(1,p.age/.14),pop=inK<1?.4+inK*.9-(inK>.75?(inK-.75)*.8:0):1+Math.max(0,.08-(p.age-.14)*.5),rise=(1-Math.pow(1-k,2.2))*(p.kind==='hit'||p.kind==='ice'||p.kind==='big'?34:42),a=k<.65?1:1-(k-.65)/.35;
  const y=Math.max(70,p.y-rise);c.save();c.translate(Math.max(54,Math.min(666,p.x)),y);c.scale(pop,pop);c.globalAlpha=a;c.font=`900 ${size}px WonderDisplay, Georgia, serif`;
  let x0=0;if(p.kind==='energy'){const w=c.measureText(p.text).width;x0=size*.55;drawSunOrb(c,-w/2-size*.15,0,size*.42,g.clock,a);}
  const gr=c.createLinearGradient(0,-size/2,0,size/2);gr.addColorStop(0,top);gr.addColorStop(1,bottom);
  c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=6;c.shadowOffsetY=2;c.lineWidth=size*.28;c.strokeStyle=edge;c.strokeText(p.text,x0,0);c.shadowColor='transparent';
  c.fillStyle=gr;c.fillText(p.text,x0,0);c.restore();}
 c.restore();}
function drawDefenseBanner(c,g){const b=g.banner;if(!b||b.life<=0)return;b.max??=b.life;const t=b.max-b.life,inK=Math.min(1,t/.35),a=Math.min(1,b.life/.4),[title,sub]=b.text.split(' · ');
 const pop=motionAllowed()?(inK<1?.6+inK*.55-(inK>.7?(inK-.7)*.5:0):1):1;c.save();c.globalAlpha=a;
 const y=210,band=c.createLinearGradient(0,y-46,0,y+46);band.addColorStop(0,'rgba(30,20,60,0)');band.addColorStop(.25,'rgba(36,22,64,.78)');band.addColorStop(.75,'rgba(36,22,64,.78)');band.addColorStop(1,'rgba(30,20,60,0)');
 c.fillStyle=band;c.fillRect(0,y-46,720,92);const line=c.createLinearGradient(0,0,720,0);line.addColorStop(0,'rgba(255,215,120,0)');line.addColorStop(.5,'rgba(255,225,140,.95)');line.addColorStop(1,'rgba(255,215,120,0)');
 c.fillStyle=line;c.fillRect(60,y-34,600,2);c.fillRect(60,y+32,600,2);
 if(motionAllowed()){c.save();c.globalCompositeOperation='screen';drawFxCell(c,TD_FX.star,360,y-4,320*pop,.35*a,t*.4);c.restore();}
 c.translate(360,y-(sub?8:0));c.scale(pop,pop);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='900 38px WonderDisplay, Georgia, serif';
 const gr=c.createLinearGradient(0,-20,0,20);gr.addColorStop(0,'#fffbe2');gr.addColorStop(.55,'#ffd76a');gr.addColorStop(1,'#e88a1e');c.lineWidth=9;c.strokeStyle='#3a1d06';c.strokeText(title,0,0);c.fillStyle=gr;c.fillText(title,0,0);
 if(sub){c.font='800 19px WonderDisplay, Georgia, serif';c.lineWidth=5;c.strokeStyle='#2a1640';c.strokeText(sub,0,30);c.fillStyle='#f2e6ff';c.fillText(sub,0,30);}c.restore();}
// Meadow without a castle: the painted loop board (td-loop-bg) under the top bar; a plain sand loop if the picture is missing.
function drawDefenseBoard(c){const im=tdReady('td-loop-bg');if(im){c.drawImage(im,0,56,720,464);return;}c.fillStyle='#86bf86';c.fillRect(0,56,720,464);c.save();c.strokeStyle='#d9b878';c.lineWidth=46;c.lineJoin='round';c.beginPath();TD_LOOP.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore();}
function drawDefenseCells(c,g){const t=g.clock;c.save();for(const cell of TD_GRID){const used=g.towers.some(h=>h.cell===cell.row*3+cell.col),a=used?.34:.16;c.strokeStyle=`rgba(255,246,200,${a+.2})`;c.fillStyle=`rgba(255,250,215,${a*.55})`;c.lineWidth=2;c.beginPath();c.ellipse(cell.x,cell.y+20,32,11,0,0,Math.PI*2);c.fill();c.stroke();}c.restore();}
function drawDefensePortal(c,g){const t=g.clock,spawning=g.active&&g.left>0,k=spawning?.6+.4*Math.sin(t*6):.35;softLight(c,TD_LOOP[0][0],TD_LOOP[0][1]-20,70,'120,190,255',k*.7);}
function drawDefenseCrystal(c,g){const f=g.crystalFlash>0?g.crystalFlash/.35:0;softLight(c,TD_CRYSTAL[0],TD_CRYSTAL[1],60+Math.sin(g.clock*2)*5,f>0?'255,70,60':'255,170,200',f>0?.8:.28);}
// Shots: a glowing head with a fading trail of light and twinkling stars behind it (user, 2026-12-09: the reference's shooting animation is beautiful),
// purple for a crit. tdShotAt gives the position at a moment of the flight; the same function feeds the particles of update.
const TD_SHOT_RGB=['255,224,138','143,220,255','255,154,60'],TD_SHOT_COL=['#ffe08a','#8fdcff','#ff9a3c'],TD_CRIT_RGB='216,160,255';
function tdShotAt(s,k=0){const t=Math.min(1,Math.max(0,(s.elapsed-s.windup)/(s.duration-s.windup)-k)),arc=s.type===2?Math.sin(t*Math.PI)*35:0;return {t,x:s.x1+(s.x2-s.x1)*t,y:s.y1+(s.y2-s.y1)*t-arc};}
function drawDefenseShots(c,g){for(const s of g.shots){if(s.elapsed<s.windup)continue;const p=tdShotAt(s),x=p.x,y=p.y,rgb=s.crit?TD_CRIT_RGB:TD_SHOT_RGB[s.type],angle=Math.atan2(s.y2-s.y1-(s.type===2?Math.cos(p.t*Math.PI)*35*Math.PI:0),s.x2-s.x1);
  if(motionAllowed())for(let i=7;i>=1;i--){const q=tdShotAt(s,i*.05);if(q.t<=0)continue;const k=1-i/8;softLight(c,q.x,q.y,(s.type===2?15:11)*(.5+k*.7),rgb,.5*k);
   if(i%2===0){c.save();c.translate(q.x+Math.sin(g.clock*9+i)*3,q.y+Math.cos(g.clock*7+i)*3);c.rotate(g.clock*3+i);c.globalAlpha=.9*k;c.fillStyle='#fff8d8';c.beginPath();for(let a=0;a<8;a++){const r=a%2?1.3:4.2,t=a*Math.PI/4;c.lineTo(Math.cos(t)*r,Math.sin(t)*r);}c.closePath();c.fill();c.restore();}}
  if(s.crit)softLight(c,x,y,30,TD_CRIT_RGB,.6);
  if(s.type===0){softLight(c,x-8,y,22,s.crit?TD_CRIT_RGB:'255,230,150',.55);drawSpell(c,'arrow',x,y,70,38,g.clock,angle);continue;}
  if(!tdReady('td-fx')){drawSpell(c,s.type===2?'fire':'wind',x,y,55,38,g.clock,angle);continue;}
  const size=s.type===2?96:84,shift=s.type===2?.26:.38;c.save();c.globalCompositeOperation='screen';softLight(c,x,y,s.type===2?34:26,rgb,.55);
  drawFxCell(c,s.type===2?TD_FX.comet:TD_FX.bolt,x-Math.cos(angle)*size*shift,y-Math.sin(angle)*size*shift,size,1,angle);c.restore();}}
function drawDefenseTop(c,g){const top=c.createLinearGradient(0,0,0,58);top.addColorStop(0,'rgba(48,30,18,.94)');top.addColorStop(1,'rgba(70,44,24,.86)');c.fillStyle=top;c.fillRect(0,0,720,56);
 const line=c.createLinearGradient(0,0,720,0);line.addColorStop(0,'rgba(255,214,120,.2)');line.addColorStop(.5,'rgba(255,226,150,1)');line.addColorStop(1,'rgba(255,214,120,.2)');c.fillStyle=line;c.fillRect(0,55,720,2);
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='900 22px WonderDisplay, Georgia, serif';c.lineWidth=5;c.strokeStyle='#2a1606';const title='WAVE '+Math.max(1,g.wave)+' / '+TD_WAVES;c.strokeText(title,360,20);const gr=c.createLinearGradient(0,10,0,30);gr.addColorStop(0,'#fff6d6');gr.addColorStop(1,'#f2c46a');c.fillStyle=gr;c.fillText(title,360,20);
 c.font='700 15px WonderStory, Georgia, serif';c.fillStyle='#f6e8c8';c.fillText(g.perk?'Level up! Choose a skill':g.active?(g.left+g.enemies.length)+' foes remaining':g.ended?'':'Pick a hero card, then start the wave',360,43);
 for(let i=0;i<TD_WAVES;i++){const x=16+i*13.5,y=47,done=i<g.cleared,now=g.active&&i===g.wave-1,bossW=(i+1)%TD_BOSS_EVERY===0;c.fillStyle=done?'#ffd76a':now?'#ff9a5a':'#5a4030';c.strokeStyle=bossW?'#ff8a6a':'#1d1006';c.lineWidth=1.4;c.beginPath();c.arc(x,y,bossW?4.4:3.2,0,Math.PI*2);c.fill();c.stroke();}
 // crystal health: small gems on the right of the bar
 for(let i=0;i<g.hpMax;i++){const x=620+(i%7)*12,y=14+Math.floor(i/7)*13,on=i<g.hp;c.fillStyle=on?(g.hp<=4?'#ff7a6a':'#9ef0c0'):'#29372d';c.strokeStyle='#1a120a';c.lineWidth=1.3;c.beginPath();c.moveTo(x,y-5);c.lineTo(x+4.5,y);c.lineTo(x,y+5);c.lineTo(x-4.5,y);c.closePath();c.fill();c.stroke();}
 c.restore();}
function drawDefense(){const c=$('#game').getContext('2d'),g=game;c.clearRect(0,0,720,520);c.save();if(g.shake>0&&motionAllowed()){const k=g.shake*14;c.translate((tdRand()-.5)*k,(tdRand()-.5)*k);}
 c.fillStyle='#86bf86';c.fillRect(-20,-20,760,560);drawDefenseBoard(c);drawDefensePortal(c,g);drawDefenseCells(c,g);
 const sel=g.towers[g.selected];if(sel){const r=TOWERS[sel.type].range*(1+.08*tdPerk(g,'range'));c.save();c.strokeStyle='rgba(255,236,160,.8)';c.fillStyle='rgba(255,236,160,.1)';c.setLineDash([8,7]);c.lineWidth=2;c.beginPath();c.arc(sel.x,sel.y+10,r,0,Math.PI*2);c.fill();c.stroke();c.restore();}
 drawDefenseCrystal(c,g);
 // draw back to front: lower figures overlap upper ones
 const items=[...g.towers.map((t,i)=>({y:t.y+16,f:()=>{if(i===g.selected){c.save();c.strokeStyle='#fff2b7';c.lineWidth=3;c.shadowColor='#ffe08a';c.shadowBlur=10;c.beginPath();c.ellipse(t.x,t.y+20,36,13,0,0,Math.PI*2);c.stroke();c.restore();}drawDefender(c,g,t);drawLevelPips(c,t);}})),...g.enemies.map(e=>({y:e.y+.5,f:()=>drawFoe(c,g,e)}))].sort((a,b)=>a.y-b.y);
 for(const it of items)it.f();
 drawDefenseDead(c,g);drawDefenseShots(c,g);drawDefenseFx(c,g);paintImpacts(c,g);drawDefenseTexts(c,g);drawBattleAtmosphere(c,g);c.restore();
 drawDefenseTop(c,g);if(!g.perk)drawDefenseBanner(c,g);
 if(g.ended){c.fillStyle='rgba(16,30,36,.55)';c.fillRect(0,0,720,520);}}
function drawLevelPips(c,t){c.save();const txt='Lv.'+t.level,w=34,x=t.x-w/2,y=t.y+24;c.fillStyle='rgba(42,26,14,.82)';tdRound(c,x,y,w,14,7);c.fill();c.strokeStyle=t.level>=3?'#ffd76a':'#e8c46e';c.lineWidth=1.2;c.stroke();c.fillStyle='#fff3c8';c.font='800 10px WonderDisplay, Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,t.x,y+7.5);c.restore();}
const MERGE_STEP=1/120;
function constrainEgg(b){if(b.x-b.r<102){b.x=102+b.r;if(b.vx<0)b.vx=-b.vx*.25;}if(b.x+b.r>618){b.x=618-b.r;if(b.vx>0)b.vx=-b.vx*.25;}if(b.y+b.r>487){const impact=b.vy;b.y=487-b.r;if(b.vy>0)b.vy=impact>70?-impact*.18:0;if(impact>70)b.squash=Math.min(.2,impact/1800);}}
function mergePair(g,a,b){const k=a.k+1,r=EGGS[k].r,egg={x:(a.x+b.x)/2,y:(a.y+b.y)/2,k,r,vx:(a.vx+b.vx)*.35,vy:Math.min(-28,(a.vy+b.vy)*.2),age:0,angle:((a.angle||0)+(b.angle||0))/2,spin:0,squash:.2};constrainEgg(egg);g.balls=g.balls.filter(v=>v!==a&&v!==b);g.balls.push(egg);const points=2**k*10;g.score+=points;g.combo=(g.clock-(g.lastMergeAt??-100)<1.4?(g.combo||0)+1:1);g.lastMergeAt=g.clock;egg.pop=1;mergePaint(g,1,egg.x,egg.y,r*(4+k*.35),.6);mergePaint(g,0,egg.x,egg.y,r*(3.4+k*.3),.7,.05);mergePaint(g,3,egg.x,egg.y,r*2.2,.55,0,2.4);if(k>=4)mergePaint(g,0,egg.x,egg.y,r*7,.9,.12);if(!motionAllowed())miniEvent(g,egg.x,egg.y,'+'+points+(g.combo>1?' · CHAIN '+g.combo:''),EGGS[k].c);if(motionAllowed()){g.fx=g.fx||[];g.bursts=g.bursts||[];g.bursts.push({x:egg.x,y:egg.y,r,c:EGGS[k].c,t:0,big:k>=4,text:'+'+points,chain:g.combo>1?'CHAIN ×'+g.combo:''});const n=12+k*2;for(let i=0;i<n&&g.fx.length<120;i++){const angle=i*Math.PI*2/n+Math.random()*.3,sp=150+Math.random()*170+k*12;g.fx.push({x:egg.x+Math.cos(angle)*r*.6,y:egg.y+Math.sin(angle)*r*.6,vx:Math.cos(angle)*sp,vy:Math.sin(angle)*sp-60,color:EGGS[k].c,life:.55+Math.random()*.35,max:.9,size:3+Math.random()*4+k*.4,star:i%3===0});}for(const old of [a,b])for(let i=0;i<4;i++){const angle=Math.random()*Math.PI*2;g.fx.push({x:old.x,y:old.y,vx:Math.cos(angle)*120,vy:Math.sin(angle)*120-120,color:EGGS[old.k].c,life:.6,max:.6,shard:old.k,size:old.r*.35,rot:Math.random()*6,vr:(Math.random()-.5)*12});}g.shake=Math.max(g.shake||0,k>=4?.35:.15);}if(k===7&&!g.finale){g.finale=g.clock+2.6;g.cooldown=2.6;g.shake=Math.max(g.shake||0,.6);miniEvent(g,egg.x,Math.max(120,egg.y-r-24),'CELESTIAL DRAGON BORN!','#ffe998');if(g.miniFX&&g.miniFX.length)g.miniFX[g.miniFX.length-1].life=2.4;for(let i=0;i<3;i++)mergePaint(g,0,egg.x,egg.y,r*(6+i*2),.9,.1);}return false;}
function stepEggPhysics(g,h){for(const b of g.balls){b.age+=h;if(b.y+b.r>=486.9)b.vx*=Math.exp(-3*h);b.vy+=440*h;b.x+=b.vx*h;b.y+=b.vy*h;b.vx*=Math.exp(-.75*h);b.angle=(b.angle||0)+b.vx*h/b.r*.45;b.squash=Math.max(0,(b.squash||0)-h*1.4);b.pop=Math.max(0,(b.pop||0)-h*2.1);constrainEgg(b);if(!b.landed&&b.squash>.06){b.landed=1;mergePaint(g,3,b.x,b.y+b.r*.85,b.r*2.4,.4,0,1.8);mergePaint(g,0,b.x,b.y+b.r*.8,b.r*1.8,.35);}}const merged=new Set();for(let pass=0;pass<6;pass++){for(let i=0;i<g.balls.length;i++)for(let j=i+1;j<g.balls.length;j++){const a=g.balls[i],b=g.balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),sum=a.r+b.r;if(d>sum+.05)continue;if(a.k===b.k&&a.k<7&&!merged.has(a)&&!merged.has(b)){if(mergePair(g,a,b))return;merged.add(g.balls[g.balls.length-1]);i=-1;break;}const nx=d>.001?dx/d:1,ny=d>.001?dy/d:0,ia=1/(a.r*a.r),ib=1/(b.r*b.r),mass=ia+ib,over=Math.max(0,sum-d-.02)*.8;a.x-=nx*over*ia/mass;a.y-=ny*over*ia/mass;b.x+=nx*over*ib/mass;b.y+=ny*over*ib/mass;const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel<0){const impulse=-(1+(rel< -80?.12:0))*rel/mass;a.vx-=impulse*nx*ia;a.vy-=impulse*ny*ia;b.vx+=impulse*nx*ib;b.vy+=impulse*ny*ib;if(rel< -100){a.squash=b.squash=Math.min(.16,-rel/2000);}}}for(const b of g.balls)constrainEgg(b);} }
function updateMerge(dt){const g=game;if(!g||g.ended||gamePaused)return;g.physicsCarry=(g.physicsCarry||0)+Math.min(.1,Math.max(0,dt));let steps=0;while(g.physicsCarry+1e-9>=MERGE_STEP&&steps++<12){g.physicsCarry-=MERGE_STEP;g.clock+=MERGE_STEP;g.cooldown=Math.max(0,g.cooldown-MERGE_STEP);tickMiniFX(g,MERGE_STEP);stepEggPhysics(g,MERGE_STEP);if(g.ended)return;if(g.finale&&g.clock>=g.finale){endMerge(true);return;}const overflow=g.balls.some(b=>b.age>2&&b.y-b.r<140&&Math.abs(b.vy)<65);g.overflow=overflow?g.overflow+MERGE_STEP:Math.max(0,g.overflow-MERGE_STEP*2);if(g.overflow>=2&&!g.finale){endMerge(false);return;}}
g.fx=(g.fx||[]).filter(p=>(p.life-=dt)>0);for(const p of g.fx){p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.shard?520:160)*dt;p.vx*=Math.exp(-2.2*dt);if(p.rot!==undefined)p.rot+=p.vr*dt;}g.bursts=(g.bursts||[]).filter(b=>(b.t+=dt)<1.1);g.shake=Math.max(0,(g.shake||0)-dt);mergeHUD();}
function eggLanding(g){const r=EGGS[g.next].r,x=Math.max(102+r,Math.min(618-r,g.dropX));let y=487-r,contact=null;
 for(const ball of g.balls){
  const dx=x-ball.x,sum=r+ball.r;
  if(Math.abs(dx)>=sum)continue;
  const hitY=ball.y-Math.sqrt(sum*sum-dx*dx);
  if(hitY<y){y=hitY;contact=ball;}
 }
 return {x,y:Math.max(80,y),r,blocked:y<80,match:contact?.k===g.next?contact:null};
}
function drawNestAim(c,g){
 if(g.cooldown>0)return;
 const r=EGGS[g.next].r,x=Math.max(102+r,Math.min(618-r,g.dropX));
 drawEgg(c,x,64,r,g.next);
}
function drawMerge(){const c=$('#game').getContext('2d'),g=game;c.save();if(g.shake>0&&motionAllowed())c.translate((Math.random()-.5)*16*g.shake,(Math.random()-.5)*16*g.shake);c.fillStyle='#d9efe9';c.fillRect(-20,-20,760,560);drawMergeBoard(c);
if(!g.ended)drawNestAim(c,g);
for(const b of motionAllowed()?(g.bursts||[]):[])drawMergeBurst(c,b,'back');for(const b of g.balls){c.save();c.translate(b.x,b.y);const squash=motionAllowed()?(b.squash||0):0,pop=motionAllowed()?(b.pop||0):0,grow=pop?1+Math.sin((1-pop)*Math.PI*2.6)*pop*.32-(pop>.85?(pop-.85)*3.2:0):1;c.rotate(motionAllowed()?Math.max(-.35,Math.min(.35,b.angle||0)):0);c.scale((1+squash)*grow,(1-squash)*grow);if(pop>.2){c.shadowColor=EGGS[b.k].c;c.shadowBlur=40*pop;}drawEgg(c,0,0,b.r,b.k);if(pop>.55){c.globalCompositeOperation='lighter';c.globalAlpha=(pop-.55)*1.6;c.fillStyle='#fff';c.beginPath();c.arc(0,0,b.r*1.02,0,Math.PI*2);c.fill();}c.restore();}if(motionAllowed())drawMergeFx(c,g);{const now=performance.now()/1000,dt=Math.min(.05,now-(g.paintAt||now));g.paintAt=now;drawMergePaint(c,g,dt);}drawMiniFX(c,g);drawBattleAtmosphere(c,g);if(g.overflow>0)canvasPill(c,'NEST FULL · '+Math.max(0,2-g.overflow).toFixed(1)+'s',360,119,220,'#a3302a');c.restore();if(g.ended){c.fillStyle='#eef6fcb0';c.fillRect(0,0,720,520);canvasPill(c,g.won?'A CELESTIAL WONDER WAS BORN':'A NEST FULL OF DREAMS',360,255,410);}}
// Light nest (QA 2026-12-03, visual rule): the painted board's dark teal well is turned into a pale jade once per picture
// (pixels by "teal-ness": greener / bluer than red, dark, saturated); the frame, flowers and gems keep their colours.
// MERGE_BOARD_TINT = target colour, MERGE_BOARD_MIX = how far the teal moves to it. Falls back to the painting as is.
const MERGE_BOARD_TINT=[.9,.97,.95],MERGE_BOARD_MIX=.9;let mergeBoardCache=null;
function mergeBoardBitmap(){const img=artBitmap('battle-merge');if(!img?.complete||!img.naturalWidth)return null;if(mergeBoardCache?.src===img.src)return mergeBoardCache.cv;let cv=img;try{const w=img.naturalWidth,h=img.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,w,h),p=d.data,[tr,tg,tb]=MERGE_BOARD_TINT,cl=v=>v<0?0:v>1?1:v;for(let i=0;i<p.length;i+=4){const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0,t=cl(((g+b)/2-r-.12)/.15)*cl((.78-mx)/.16)*cl((sat-.35)/.15)*MERGE_BOARD_MIX;if(!t)continue;const l=.97+.25*((g+b)/2-.38);p[i]=255*cl(r*(1-t)+tr*l*t);p[i+1]=255*cl(g*(1-t)+tg*l*t);p[i+2]=255*cl(b*(1-t)+tb*l*t)}x.putImageData(d,0,0);cv=k}catch(e){cv=img}mergeBoardCache={src:img.src,cv};return cv}
function drawMergeBoard(c){const img=mergeBoardBitmap();if(!img){drawArtScene(c,'battle-merge',720,520,1);return}const W=img.width,H=img.height,sc=Math.max(720/W,520/H),sw=720/sc,sh=520/sc;c.drawImage(img,(W-sw)/2,(H-sh)/2,sw,sh,0,0,720,520)}
// Merge effects: a flash and two shock rings, turning light rays, sparks with trails, shards of the two old eggs.
function drawMergeBurst(c,b){
 const t=b.t,R=b.r,col=b.c;c.save();c.globalCompositeOperation='lighter';
 if(t<.45){const a=1-t/.45,rays=b.big?12:8;c.save();c.translate(b.x,b.y);c.rotate(t*2.4);c.globalAlpha=a*.55;
  for(let i=0;i<rays;i++){c.rotate(Math.PI*2/rays);const g=c.createLinearGradient(0,0,0,-R*(2.2+t*5));g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(-R*.14,0);c.lineTo(0,-R*(2.2+t*5));c.lineTo(R*.14,0);c.fill();}c.restore();}
 if(t<.35){const a=1-t/.35,rad=R*(1+t*4.5),g=c.createRadialGradient(b.x,b.y,0,b.x,b.y,rad);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.35,col+'cc');g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,rad,0,Math.PI*2);c.fill();}
 for(const [d,w] of [[0,10],[.12,6]]){const tt=t-d;if(tt<0||tt>.55)continue;const a=1-tt/.55;c.globalAlpha=a;c.strokeStyle=d?'#fff':col;c.lineWidth=w*a+1;c.shadowColor=col;c.shadowBlur=18;c.beginPath();c.arc(b.x,b.y,R*(1.05+tt*5.2),0,Math.PI*2);c.stroke();}
 c.restore();
}
// Painted pops (user: "when eggs merge, a bigger pop; when they fall, a pop too"): sprites of the cascade-fx sheet
// (0 starburst, 1 crystal blast, 2 streak, 3 ring) drawn with 'screen' blending; size in canvas px.
const MERGE_FX=typeof Image!=='undefined'?new Image():null;if(MERGE_FX&&typeof artPath==='function')MERGE_FX.src=artPath('cascade-fx');
function mergePaint(g,kind,x,y,size,life,delay=0,grow=1.5){if(!motionAllowed())return;(g.pfx||(g.pfx=[])).push({kind,x,y,size,life,max:life,delay,grow,rot:Math.random()*6.3});if(g.pfx.length>40)g.pfx.shift();}
function drawMergePaint(c,g,dt){const img=MERGE_FX;if(!g.pfx?.length||!img?.complete||!img.naturalWidth)return;const S=img.naturalWidth/2;c.save();c.globalCompositeOperation='screen';
 for(const f of g.pfx){if(f.delay>0){f.delay-=dt;continue;}f.life-=dt;const t=1-Math.max(0,f.life)/f.max,a=t<.15?t/.15:Math.max(0,1-(t-.15)/.85),sz=f.size*(.35+(f.grow-.35)*(1-Math.pow(1-t,3)));
  c.globalAlpha=a*.85;c.save();c.translate(f.x,f.y);c.rotate(f.rot+t*.8);c.drawImage(img,(f.kind%2)*S,Math.floor(f.kind/2)*S,S,S,-sz/2,-sz/2,sz,sz);c.restore();}
 c.restore();g.pfx=g.pfx.filter(f=>f.life>0);}
function drawMergeFx(c,g){
 for(const b of g.bursts||[])drawMergeBurst(c,b);
 c.save();
 for(const b of g.bursts||[]){const t=b.t,sc=t<.18?.3+t/.18*1.1:t<.3?1.4-(t-.18)/.12*.4:1,a=t>.8?1-(t-.8)/.3:1;c.save();c.globalAlpha=Math.max(0,a);c.translate(b.x,b.y-b.r-18-t*40);c.scale(sc,sc);c.textAlign='center';c.font='900 34px WonderStory';c.lineWidth=7;c.strokeStyle='#3a1a00';c.strokeText(b.text,0,0);const tg=c.createLinearGradient(0,-26,0,4);tg.addColorStop(0,'#fff8d0');tg.addColorStop(1,'#ffc23a');c.fillStyle=tg;c.fillText(b.text,0,0);if(b.chain){c.font='900 20px WonderStory';c.lineWidth=5;c.strokeText(b.chain,0,24);c.fillStyle='#8affd0';c.fillText(b.chain,0,24);}c.restore();}
 for(const p of g.fx||[]){const a=Math.max(0,Math.min(1,p.life/(p.max||.65)));
  if(p.shard!==undefined){c.save();c.globalAlpha=a;c.translate(p.x,p.y);c.rotate(p.rot);c.beginPath();c.moveTo(0,-p.size);c.lineTo(p.size*.8,p.size*.6);c.lineTo(-p.size*.7,p.size*.5);c.closePath();c.clip();drawEgg(c,0,0,p.size*1.2,p.shard);c.restore();continue;}
  c.globalCompositeOperation='lighter';c.globalAlpha=a;
  if(p.px!==undefined){c.strokeStyle=p.color||'#ffe9a0';c.lineWidth=(p.size||4)*.7;c.lineCap='round';c.beginPath();c.moveTo(p.px-(p.x-p.px)*2.5,p.py-(p.y-p.py)*2.5);c.lineTo(p.x,p.y);c.stroke();}
  const s=(p.size||4)*(.6+a*.6);
  if(p.star){c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const ang=i*Math.PI/4,rr=i%2?s*.35:s*1.6;c.lineTo(p.x+Math.cos(ang)*rr,p.y+Math.sin(ang)*rr);}c.fill();}
  else softLight(c,p.x,p.y,s*2.2,'255,236,190');
 }
 c.restore();
}
