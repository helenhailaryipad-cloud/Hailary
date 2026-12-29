/* Mini-game simulation and presentation. All gameplay uses simulation time. */
'use strict';
function miniEvent(g,x,y,text,color='#fff0bc'){if(!motionAllowed())return;g.miniFX=g.miniFX||[];g.miniFX.push({x,y,text,color,life:.85});if(g.miniFX.length>28)g.miniFX.shift();}
function tickMiniFX(g,dt){tickImpacts(g,dt);g.miniFX=(g.miniFX||[]).filter(p=>(p.life-=dt)>0);if(g.banner)g.banner.life=Math.max(0,g.banner.life-dt);}
function drawMiniFX(c,g){paintImpacts(c,g);if(!motionAllowed())return;c.save();c.textAlign='center';c.font='bold 19px WonderStory';for(const p of g.miniFX||[]){c.globalAlpha=Math.min(1,p.life*3);c.lineWidth=4;c.strokeStyle='#26362c';c.fillStyle=p.color;const y=p.y-35-(.85-p.life)*32,hw=(c.measureText?.(p.text)?.width||0)/2+8,LW=+(c.canvas?.dataset?.w||720),x=hw*2<LW?Math.max(hw,Math.min(LW-hw,p.x)):p.x;c.strokeText(p.text,x,y);c.fillText(p.text,x,y);}c.restore();}
// ---- Castle Defense ("Guard the Grove") ----------------------------------------------------------------------
// Second roster (2026-12-09, user: "no Reina, no mages / frost, no game pets; simple heroes that differ at a glance,
// levels 1-5; funny-grim zombies; a calm board"). Six heroes, each ONE colour and ONE job: Grumbeard (red dwarf, cannon,
// heavy single hits), Squallop (blue octopus, water jet, slows), Jingle (gold goblin, coin sack, earns coins), Boomdig
// (orange mole, mortar, area blasts), Zapquill (cyan hedgehog, lightning that jumps), Thumpwick (pink pig, drum, neighbours
// attack faster). Two equal heroes merge one level higher (1-5). Zombies: Sludge Slug, Conehound, Pumpkin Snail, Rotwing,
// Barrel Belly and the Rust Warden boss. Art: image-model sheets (scripts/art-source/defense/v2) cut by
// scripts/build-defense-v2.py into td2-<sheet> atlases of 3 x 2 frames; TD2_META = [cell w, cell h, foot x, foot y,
// figure h] per atlas (written by the builder). Visual randomness uses tdRand(), never Math.random().
const TD2_META={"dwarf-1-shoot":[435,293,202,288,240],"boss-walk":[370,315,192,307,300],"slug-death":[380,223,205,219,210],"octopus-5-shoot":[385,246,172,242,240],"dwarf-2-shoot":[372,249,166,241,240],"dwarf-3-shoot":[340,248,144,245,240],"dwarf-4-shoot":[366,247,158,242,240],"dwarf-5-shoot":[383,249,168,246,240],"octopus-1-shoot":[524,271,171,266,240],"octopus-2-shoot":[394,244,169,241,240],"octopus-3-shoot":[338,242,136,241,240],"octopus-4-shoot":[355,245,155,241,240],"goblin-1-shoot":[351,345,143,338,240],"goblin-2-shoot":[275,254,115,251,240],"goblin-3-shoot":[311,311,136,302,240],"goblin-4-shoot":[325,296,139,294,240],"goblin-5-shoot":[312,267,157,266,240],"mole-1-shoot":[116,273,51,271,240],"mole-2-shoot":[114,262,49,260,240],"mole-3-shoot":[112,256,50,254,240],"mole-4-shoot":[116,264,53,262,240],"mole-5-shoot":[114,255,50,254,240],"hedgehog-1-shoot":[547,287,210,275,240],"hedgehog-2-shoot":[458,280,200,258,240],"hedgehog-3-shoot":[403,253,172,246,240],"hedgehog-4-shoot":[469,278,202,262,240],"hedgehog-5-shoot":[436,258,197,252,240],"pig-1-shoot":[398,270,189,246,240],"pig-2-shoot":[283,244,132,241,240],"pig-3-shoot":[293,245,149,241,240],"pig-4-shoot":[313,253,151,244,240],"pig-5-shoot":[310,252,157,241,240],"slug-walk":[466,252,238,243,210],"snail-walk":[337,219,179,217,210],"snail-death":[357,258,203,256,210],"dog-walk":[315,219,157,211,210],"dog-death":[360,247,230,237,210],"fat-walk":[204,217,100,210,210],"fat-death":[270,223,138,217,210],"bird-walk":[269,244,155,211,210],"bird-death":[299,236,175,212,210],"boss-death":[366,303,174,301,300]};
const TD_HEROES=['dwarf','octopus','goblin','mole','hedgehog','pig'];
const TD_FOES=[{id:'slug',name:'Sludge Slug',hp:1,speed:1,h:56,from:1,w:5},{id:'dog',name:'Conehound',hp:.6,speed:1.6,h:64,from:2,w:4},{id:'snail',name:'Pumpkin Snail',hp:2.1,speed:.68,h:70,from:3,w:3},{id:'bird',name:'Rotwing',hp:.8,speed:1.3,h:64,from:5,w:3,fly:true},{id:'fat',name:'Barrel Belly',hp:3,speed:.58,h:84,from:7,w:2}];
const TD_BOSS={id:'boss',name:'Rust Warden',h:130};
const TD_FPS={slug:7,dog:12,snail:6,bird:10,fat:7,boss:7};       // walk frames a second (half while soaked)
const TD_ANIM=.11,TD_DIE=.1;                                     // s per attack frame (frame 2 releases) / per death frame
// Cell of td-fx: 0 starburst, 1 fire blast, 2 ice shatter, 3 ring, 4 sparkles, 5 death poof, 6 ice bolt, 7 sun comet.
const TD_FX={star:0,fire:1,ice:2,ring:3,spark:4,poof:5,bolt:6,comet:7};
// Where a shot leaves, as a share of the hero height from the feet (facing right).
const TD_MUZZLE=[[.56,-.46],[.52,-.36],[.25,-.75],[.12,-.82],[.46,-.52],[.3,-.45]];
// height / width of a hero's box it may fill: Boomdig is a mole on a tall lookout tower (1 x 3 cells)
const TD_FIT=[1.45,1.45,1.45,3.05,1.45,1.45];
const TD_FOE_COL={slug:['#b8d84a','#7e9a2a','#e8f59a'],snail:['#e88a2a','#8a4ab0','#c8e070'],dog:['#9aa86a','#c86a3a','#e8d0a0'],fat:['#9ab06a','#8a4ab0','#d8c090'],bird:['#8a4a90','#b0b86a','#e0c0e8'],boss:['#c86a2a','#6a4a3a','#9ab06a']};
let tdSeed=20261124,tdKeep=null;const tdSil=new Map();
function tdRand(){tdSeed=(Math.imul(tdSeed,1664525)+1013904223)>>>0;return tdSeed/4294967296;}
// Every picture of the screen is fetched and decoded when the game opens (and once from the Mini Games hub), so a
// defender never appears as an empty space when it is built (user: "everything must be preloaded").
const DEFENSE_ART=['td2-board','td-fx','td2-dwarf-1-shoot','td2-dwarf-2-shoot','td2-dwarf-3-shoot','td2-dwarf-4-shoot','td2-dwarf-5-shoot','td2-octopus-1-shoot','td2-octopus-2-shoot','td2-octopus-3-shoot','td2-octopus-4-shoot','td2-octopus-5-shoot','td2-goblin-1-shoot','td2-goblin-2-shoot','td2-goblin-3-shoot','td2-goblin-4-shoot','td2-goblin-5-shoot','td2-mole-1-shoot','td2-mole-2-shoot','td2-mole-3-shoot','td2-mole-4-shoot','td2-mole-5-shoot','td2-hedgehog-1-shoot','td2-hedgehog-2-shoot','td2-hedgehog-3-shoot','td2-hedgehog-4-shoot','td2-hedgehog-5-shoot','td2-pig-1-shoot','td2-pig-2-shoot','td2-pig-3-shoot','td2-pig-4-shoot','td2-pig-5-shoot','td2-slug-walk','td2-slug-death','td2-snail-walk','td2-snail-death','td2-dog-walk','td2-dog-death','td2-fat-walk','td2-fat-death','td2-bird-walk','td2-bird-death','td2-boss-walk','td2-boss-death','ui-btn-gold','ui-btn-violet','ui-result-ribbon','ui-result-burst'];
function defensePreload(){if(tdKeep||typeof Image!=='function')return;tdKeep=DEFENSE_ART.map(id=>{const im=artBitmap(id);im?.decode?.().catch(()=>{});return im;});}
function tdReady(id){const im=artBitmap(id);return im?.complete&&im.naturalWidth?im:null;}
function tdFx(g,kind,x,y,size,life,o={}){if(!motionAllowed())return;(g.tfx??=[]).push({k:TD_FX[kind],x,y,size,life,max:life,delay:o.delay||0,grow:o.grow??1.5,rot:o.rot??tdRand()*6.28,spin:o.spin??(tdRand()-.5)*2,alpha:o.alpha??.9,sq:o.sq||1});if(g.tfx.length>70)g.tfx.shift();}
function tdBurst(g,x,y,n,colors,o={}){if(!motionAllowed())return;g.parts??=[];for(let i=0;i<n&&g.parts.length<220;i++){const a=(o.dir??0)+(o.spread??6.28)*(tdRand()-.5)+(o.dir==null?Math.PI:0),sp=(o.speed||160)*(.45+tdRand()*.8);g.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.lift??60),life:(o.life||.6)*(.7+tdRand()*.5),max:o.life||.6,size:(o.size||4)*(.6+tdRand()*.8),color:colors[i%colors.length],kind:o.kind||'spark',rot:tdRand()*6.28,vr:(tdRand()-.5)*14,grav:o.grav??260});}}
// Floating texts: kind hit (damage), big (cannon / mortar), ice (water), zap, score (+20), energy (+coins), bad (-1), info.
function tdText(g,x,y,text,kind='hit'){if(!motionAllowed()){miniEvent(g,x,y,text);return;}(g.dtx??=[]).push({x:x+(tdRand()-.5)*(kind==='hit'||kind==='ice'||kind==='big'?18:0),y,text:String(text),kind,life:kind==='info'||kind==='score'?1.25:kind==='energy'?1.35:.8,age:0});if(g.dtx.length>40)g.dtx.shift();}
// ---- Castle Defense, loop format (user video of the reference's "CastleDef", 2026-12-09) ----------------------------------
// Foes leave the portal (top left), walk down the left side, along the bottom and up the right side to the crystal gate
// (top right). Reina's heroes stand on a 3 x 3 field in the middle and shoot whatever is in range. Between waves she picks
// one of two hero cards (Refresh for energy); three equal heroes merge into one star higher; every level of the run offers
// three skills. All numbers are placeholders (named constants).
// Portrait field (2026-12-09, user video of the reference): canvas TDW x TDH, the painted board fills it, the road runs
// down the left, along the bottom and up the right; the 3 x 5 tiles fill the middle.
const TDW=600,TDH=900,TD_LOOP=[[63,150],[63,844],[536,844],[536,140]],TD_WAVES=20,TD_BOSS_EVERY=5,TD_STAR=[1,2.3,5,11,24],TD_MERGE=2,TD_CRYSTAL=[536,122];
// Shaped heroes (2026-12-09, second video of the reference): the field is 3 columns x 3 rows at the start (TD_ROWS grows it
// after waves 5 and 10, like the 3 x 5 field of the older photos); every hero covers its own shape of cells (TOWERS[].shape
// [w, h]: 1 cell, 2 across, 2 or 3 tall), shown as small yellow squares on its card. A card is placed by tapping it and then
// a cell; a hero on the field can be dragged to a free place; a card or a hero dropped on an equal hero (same kind and level)
// makes it one level higher. Hand: TD_HAND cards + one Save slot; Refresh deals a new hand for TD_REFRESH coins; a cleared
// wave refills the hand for free. The wave starts only with Activate. The field grows by cell cards (TD_PLOTS), free to place. A card dropped on a
// different hero swaps them (the old hero goes back to the hand); a hero dragged onto the hand goes back too.
const TD_COLS=5,TD_ROWS=8,TD_PITCH=70,TD_TILE=66,TD_GRID_CY=476,TD_HAND=3,TD_REFRESH=15,TD_START_COINS=15,TD_JINGLE=[6,12,20,30,45];
// Coins come only when a wave is cleared (2026-12-21, user: "money is given for passing the level, not for the killed enemies"):
// a base that grows with the wave, plus every Jingle (coin goblin) by its level. Zombies pay no coins.
function tdWaveCoins(w,g){return Math.round((12+w)*(1+.2*(g?tdPerk(g,'bounty'):0)));}
function tdJingleCoins(t,g){return Math.round(TD_JINGLE[t.level-1]*(1+.25*tdPerk(g,'coin')));}
// The field: a TD_ROWS x TD_COLS grid, a 3 x 3 block open at the start (rows TD_START_R.., cols TD_START_C..); more cells come
// as cell cards ("plots"), free (the card was already paid by Refresh; user 2026-12-10), placed by hand next to the open field. Heroes stand only on open cells.
const TD_START_R=3,TD_START_C=1,TD_PLOT_CHANCE=.12,TD_PLOT_FROM=3;
const TD_PLOTS=[{cells:[[0,0]],price:20,w:3},{cells:[[0,0],[0,1]],price:36,w:2},{cells:[[0,0],[1,0]],price:36,w:2},
 {cells:[[0,0],[0,1],[1,1]],price:50,w:1},{cells:[[0,0],[0,1],[1,0]],price:50,w:1},{cells:[[0,0],[1,0],[1,1]],price:50,w:1},{cells:[[0,1],[1,0],[1,1]],price:50,w:1}];
function tdOpenStart(){const o=Array(TD_ROWS*TD_COLS).fill(false);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[(TD_START_R+r)*TD_COLS+TD_START_C+c]=true;return o;}
function tdIn(r,c){return r>=0&&c>=0&&r<TD_ROWS&&c<TD_COLS;}
function tdOpen(g,r,c){return tdIn(r,c)&&!!g.open?.[r*TD_COLS+c];}
function tdCellXY(g,r,c){return {x:300+(c-(TD_COLS-1)/2)*TD_PITCH,y:TD_GRID_CY+(r-(TD_ROWS-1)/2)*TD_PITCH};}
function tdShape(type){return TOWERS[type]?.shape||[1,1];}
function tdFits(g,type,r,c,skip){const [w,h]=tdShape(type);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!tdOpen(g,r+y,c+x))return false;for(const t of g.towers){if(t===skip)continue;const [tw,th]=tdShape(t.type);if(c<t.col+tw&&t.col<c+w&&r<t.row+th&&t.row<r+h)return false;}return true;}
function tdHeroAt(g,r,c){return g.towers.find(t=>{const [w,h]=tdShape(t.type);return r>=t.row&&r<t.row+h&&c>=t.col&&c<t.col+w;})||null;}
// A plot fits at anchor (r, c): every cell inside the grid and still closed, one of them next to an open cell.
function tdPlotFits(g,k,r,c){const P=TD_PLOTS[k];if(!P)return false;let near=false;for(const [dr,dc] of P.cells){const y=r+dr,x=c+dc;if(!tdIn(y,x)||tdOpen(g,y,x))return false;if(tdOpen(g,y-1,x)||tdOpen(g,y+1,x)||tdOpen(g,y,x-1)||tdOpen(g,y,x+1))near=true;}return near;}
function tdPlotAnchor(g,k,r,c){for(const [dr,dc] of TD_PLOTS[k].cells)if(tdPlotFits(g,k,r-dr,c-dc))return [r-dr,c-dc];return null;}
function tdPlotAny(g,k){for(let r=-1;r<TD_ROWS;r++)for(let c=-1;c<TD_COLS;c++)if(tdPlotFits(g,k,r,c))return [r,c];return null;}
// The shape's anchor (top-left cell) so that it covers the tapped cell, the tapped cell itself tried first.
// Dragging: the cell that puts the shape's middle under the point (x,y), so the green zone sits under the picture (user 2026-12-10).
function tdCellFor(g,type,x,y,self){const raw=tdCellAt(g,x,y),on=raw&&tdHeroAt(g,raw[0],raw[1]);if(on&&on!==self)return raw;const [w,h]=tdShape(type),c=Math.round((x-300)/TD_PITCH+(TD_COLS-1)/2-(w-1)/2),r=Math.round((y-TD_GRID_CY)/TD_PITCH+(TD_ROWS-1)/2-(h-1)/2);return tdIn(r,c)?[r,c]:null;}
function tdAnchor(g,type,r,c,skip){const [w,h]=tdShape(type);for(let dr=0;dr<h;dr++)for(let dc=0;dc<w;dc++)if(tdFits(g,type,r-dr,c-dc,skip))return [r-dr,c-dc];return null;}
function tdCellAt(g,x,y){const c=Math.round((x-300)/TD_PITCH+(TD_COLS-1)/2),r=Math.round((y-TD_GRID_CY)/TD_PITCH+(TD_ROWS-1)/2);if(!tdIn(r,c))return null;const q=tdCellXY(g,r,c);return Math.abs(q.x-x)<=TD_PITCH/2&&Math.abs(q.y-y)<=TD_PITCH/2?[r,c]:null;}
// Footprint box and the feet / centre of a hero; the figure fits its box (a tall shape gets a taller figure).
function tdBox(g,type,r,c){const [w,h]=tdShape(type),a=tdCellXY(g,r,c),b=tdCellXY(g,r+h-1,c+w-1),T=TD_TILE/2;return {x0:a.x-T,y0:a.y-T,x1:b.x+T,y1:b.y+T};}
function tdSeat(g,t){const b=tdBox(g,t.type,t.row,t.col);t.box=b;t.x=(b.x0+b.x1)/2;t.y=b.y1-22-Math.max(0,(b.y1-b.y0-8-tdHeroH(t))/2);t.lane=t.row;t.cell=t.row*TD_COLS+t.col;}
// A hero never spreads far past its own plate (2026-12-21, user: "the pictures are too big", Lv.5 hedgehog / pig covered two neighbours):
// TD_WR = drawn width per height of the hero's art (widest frames), TD_SPILL = how wide it may be against its plate.
const TD_WR=[1.55,1.5,1.3,0,1.8,1.28],TD_SPILL=1.75;
function tdHeroH(t){const b=t.box;if(!b)return 64;const bw=b.x1-b.x0;let H=Math.min(b.y1-b.y0-6,bw*(TD_FIT[t.type]||1.45))*(.92+.04*t.level);
  const wr=TD_WR[t.type];if(wr)H=Math.min(H,bw*TD_SPILL/wr);return Math.round(H);}
function tdMuzzle(t){const H=tdHeroH(t),m=TD_MUZZLE[t.type];return [m[0]*H*(t.face||1),m[1]*H];}
function tdAim(e){return e.y-(e.fly?24:0)-(e.h||44)*.5;}
function tdFoeType(g){const open=TD_FOES.filter(f=>g.wave>=f.from);let r=Math.random()*open.reduce((s,f)=>s+f.w,0);for(const f of open){r-=f.w;if(r<0)return f;}return open[0];}
// Drums: every Thumpwick makes the heroes in the eight cells around it attack faster.
function tdDrumBuff(g){for(const t of g.towers)t.rk=1;for(const p of g.towers){const cfg=TOWERS[p.type];if(cfg.act!=='drum')continue;const b=cfg.buff*(1+.5*(p.level-1))*(1+.3*tdPerk(g,'drum'));const [pw,ph]=tdShape(p.type);for(const t of g.towers){const [tw,th]=tdShape(t.type);if(t!==p&&t.col<=p.col+pw&&p.col<=t.col+tw&&t.row<=p.row+ph&&p.row<=t.row+th)t.rk=Math.min(2.2,t.rk+b);}}}
const TD_SEG=(()=>{let a=0;return TD_LOOP.slice(1).map((q,i)=>{const o=TD_LOOP[i],len=Math.hypot(q[0]-o[0],q[1]-o[1]),v={x0:o[0],y0:o[1],x1:q[0],y1:q[1],len,at:a};a+=len;return v;});})();
const TD_LEN=TD_SEG.reduce((a,v)=>a+v.len,0);
function tdPath(p){p=Math.max(0,Math.min(TD_LEN,p));let i=0;while(i<TD_SEG.length-1&&p>TD_SEG[i].at+TD_SEG[i].len)i++;const v=TD_SEG[i],k=(p-v.at)/v.len;return {x:v.x0+(v.x1-v.x0)*k,y:v.y0+(v.y1-v.y0)*k,seg:i};}
// Run skills (one choice of three at every level): id, name, icon, max, text per pick.
const TD_PERKS=[
 {id:'atk',rar:'b',name:'Keen Edge',icon:'attack',max:8,text:'All heroes deal +12% damage'},
 {id:'speed',rar:'b',name:'Quick Hands',icon:'speed',max:8,text:'Heroes attack +10% faster'},
 {id:'crit',rar:'b',name:'Eagle Eye',icon:'crit',max:6,text:'Crit chance +8%'},
 {id:'critdmg',rar:'p',name:'Deadly Strike',icon:'penetration',max:6,text:'Crit DMG +20%'},
 {id:'range',rar:'c',name:'Far Sight',icon:'accuracy',max:4,text:'Range +8%'},
 {id:'slow',rar:'b',name:'Deep Soak',icon:'wind',max:4,text:'Water slows longer and harder'},
 {id:'splash',rar:'b',name:'Bigger Blasts',icon:'burst',max:4,text:'Mortar blasts +25% wider, +10% damage'},
 {id:'chain',rar:'p',name:'Forked Bolt',icon:'crit',max:3,text:'Lightning jumps to one more zombie'},
 {id:'coin',rar:'c',name:'Fat Purse',icon:'gold',max:4,text:'Goblins bring +25% coins after a wave'},
 {id:'drum',rar:'b',name:'Loud Drums',icon:'speed',max:3,text:'Drum boost +30%'},
 {id:'boss',rar:'p',name:'Giant Slayer',icon:'star',max:4,text:'+25% damage to bosses'},
 {id:'bounty',rar:'c',name:'Treasure Hunter',icon:'gold',max:5,text:'Cleared waves give +20% coins'},
 {id:'xp',rar:'c',name:'Quick Learner',icon:'exp',max:4,text:'Skill levels come +20% sooner'},
 {id:'ward',rar:'c',name:'Gate Ward',icon:'shield',max:3,text:'Gate +2 health now'}];
function tdPerk(g,id){return (g&&g.perks&&g.perks[id])||0;}
function defenseXpNeed(l){return 22+10*l;}
// TD_HP_MUL (2026-12-21, user: the ranking is the time to clear all 20 waves, so a good player must be able to clear them): naive test bots win ~2 of 3 in Normal.
const TD_HP_MUL=.75;
function defenseFoeHp(w){return Math.round((46+w*22)*Math.pow(1.21,w)*TD_HP_MUL);}
// Difficulty (2026-12-21, user: "two or three levels: an easier one for children; the ranked one a little harder"). Kids: weaker,
// slower zombies and a leak never hurts the gate (just for fun, no rewards or ranking); Normal: rewards; Ranked: a little tougher,
// the only mode that counts for the ranking and the best time. Chosen in the lobby, kept per device.
const TD_MODES={kid:{name:'Kids',hp:.5,spd:.85,line:'Easier · just for fun'},normal:{name:'Normal',hp:1,spd:1,line:'Daily rewards'},ranked:{name:'Ranked',hp:1.04,spd:1,line:'Clear all 20 waves fast · ranking'}};
function tdMode(){try{const m=localStorage.getItem('wow-def-mode');return TD_MODES[m]?m:'normal'}catch(e){return 'normal'}}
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
function tdCardRoll(g){if((g.wave||0)>=TD_PLOT_FROM-1&&!(g.hand||[]).some(tdIsPlot)&&!tdIsPlot(g.save)&&Math.random()<TD_PLOT_CHANCE){const open=TD_PLOTS.map((p,k)=>k).filter(k=>tdPlotAny(g,k));if(open.length){let r=Math.random()*open.reduce((t,k)=>t+TD_PLOTS[k].w,0);for(const k of open){r-=TD_PLOTS[k].w;if(r<0)return {plot:k};}return {plot:open[0]};}}
 return {type:Math.floor(Math.random()*TOWERS.length),level:g.wave>=4&&Math.random()<.15?2:1};}
function tdIsPlot(card){return !!card&&card.plot!=null;}
// Fill the hand up to TD_HAND cards (the Save slot is kept).
function defenseDeal(g){g.hand=(g.hand||[]).filter(Boolean);while(g.hand.length<TD_HAND)g.hand.push(tdCardRoll(g));g.sel=-1;}
function defenseRefreshCost(){return TD_REFRESH;}
function defenseRefresh(g,free){if(!g||g.ended||(!free&&g.energy<TD_REFRESH))return false;if(!free)g.energy-=TD_REFRESH;g.hand=[];defenseDeal(g);g.refreshed=g.clock;return true;}
// sel: 0..2 = a hand card, TD_HAND = the Save slot.
function tdSelCard(g){return g.sel===TD_HAND?g.save:g.sel>=0?g.hand[g.sel]:null;}
function tdUseCard(g){if(g.sel===TD_HAND)g.save=null;else g.hand.splice(g.sel,1);g.sel=-1;}
// Tap on a hand card: choose it (again = unchoose). Tap on Save: put the chosen hand card there (swapping the saved one back).
function defenseSelect(g,i){if(!g||g.ended)return false;if(i===TD_HAND&&g.sel>=0&&g.sel<TD_HAND){const card=g.hand[g.sel];g.hand.splice(g.sel,1);if(g.save)g.hand.push(g.save);g.save=card;g.sel=-1;return true;}
 const card=i===TD_HAND?g.save:g.hand[i];if(!card)return false;g.sel=g.sel===i?-1:i;return true;}
function defenseLevelUp(g,t){t.level++;tdSeat(g,t);defenseUpgraded(g,t);}
// Put the chosen card on the field at cell (r, c): onto an equal hero = one level higher, else its shape covering that cell.
function defensePlace(g,r,c){const card=tdSelCard(g);if(!card||g.ended)return false;
 if(tdIsPlot(card)){const at=tdPlotAnchor(g,card.plot,r,c);if(!at)return false;const P=TD_PLOTS[card.plot];
  for(const [dr,dc] of P.cells){const y=at[0]+dr,x=at[1]+dc;g.open[y*TD_COLS+x]=true;const q=tdCellXY(g,y,x);tdFx(g,'spark',q.x,q.y,90,.5,{grow:1.3});}tdUseCard(g);g.plotAt=g.clock;return 'plot';}
 const on=tdHeroAt(g,r,c);
 if(on&&on.type===card.type&&on.level===card.level&&on.level<TD_STAR.length){tdUseCard(g);defenseLevelUp(g,on);return 'merge';}
 // Onto a different hero = swap (user 2026-12-10: "swap them for the better ones that drop"): the new hero takes that place,
 // the old one goes back to the hand in the card's slot.
 if(on){const at=tdAnchor(g,card.type,r,c,on);if(!at)return false;const back={type:on.type,level:on.level};g.towers=g.towers.filter(x=>x!==on);g.selected=-1;
  const t={type:card.type,level:card.level,row:at[0],col:at[1],cd:.2,shotAt:-100,face:1};tdSeat(g,t);g.towers.push(t);if(g.sel===TD_HAND)g.save=back;else g.hand[g.sel]=back;g.sel=-1;defenseBuilt(g,t);return 'swap';}
 const at=tdAnchor(g,card.type,r,c);if(!at)return false;const t={type:card.type,level:card.level,row:at[0],col:at[1],cd:.2,shotAt:-100,face:1};tdSeat(g,t);g.towers.push(t);tdUseCard(g);defenseBuilt(g,t);return 'place';}
// Take a hero off the field back into the hand (or Save when the hand is full; user 2026-12-10: "defenders can be taken back").
function defenseTakeBack(g,t){if(!t||g.ended||!g.towers.includes(t))return false;const card={type:t.type,level:t.level};
 if(g.hand.length<TD_HAND)g.hand.push(card);else if(!g.save)g.save=card;else return false;g.towers=g.towers.filter(x=>x!==t);g.selected=-1;return true;}
// Drag a hero: onto an equal hero = they merge, else to a place where its shape fits.
function defenseMoveHero(g,t,r,c){if(!t||g.ended)return false;const on=tdHeroAt(g,r,c);
 if(on&&on!==t&&on.type===t.type&&on.level===t.level&&on.level<TD_STAR.length){g.towers=g.towers.filter(x=>x!==t);defenseLevelUp(g,on);return 'merge';}
 const at=tdAnchor(g,t.type,r,c,t);if(!at)return false;t.row=at[0];t.col=at[1];tdSeat(g,t);t.born=g.clock;return 'move';}
// For tests and the balance bot: play every card it can (heroes merge first, else the first place they fit; plots while coins
// stay above `keep`).
function defenseAutoPlace(g,keep=0){let n=0;for(let guard=0;guard<30;guard++){let ok=false;
 for(let i=0;i<g.hand.length&&!ok;i++){const card=g.hand[i];g.sel=i;
  if(tdIsPlot(card)){const P=TD_PLOTS[card.plot],at=tdPlotAny(g,card.plot);if(at)ok=defensePlace(g,at[0]+P.cells[0][0],at[1]+P.cells[0][1])==='plot';continue;}
  const twin=g.towers.find(t=>t.type===card.type&&t.level===card.level&&t.level<TD_STAR.length);
  if(twin)ok=defensePlace(g,twin.row,twin.col);else for(let r=0;r<TD_ROWS&&!ok;r++)for(let c=0;c<TD_COLS&&!ok;c++)ok=tdFits(g,card.type,r,c)&&defensePlace(g,r,c);}
 if(!ok)break;n++;}g.sel=-1;return n;}
function defenseHit(g,shot){const target=g.enemies.find(e=>e.id===shot.target&&e.hp>0&&!e.escaped);if(!target)return;const k=shot.kind,hx=target.x,hy=tdAim(target),slowN=tdPerk(g,'slow'),splashN=tdPerk(g,'splash');
 const hurt=(e,d,kb)=>{e.hp-=d;e.hurt=.16;e.kb=kb;};hurt(target,shot.damage,k==='ball'?11:k==='shell'?8:k==='water'?4:5);
 if(k==='ball'){tdFx(g,'fire',hx,hy,90,.45,{grow:1.3});tdFx(g,'poof',hx,hy,90,.6,{grow:1.4,alpha:.5});tdBurst(g,hx,hy,8,['#5a4a40','#8a7a6a','#ffcf7a'],{speed:200,life:.5,size:4,grav:300,kind:'shard'});}
 else if(k==='water'){target.slow=Math.max(target.slow||0,2.4*(1+.4*slowN));target.soak=Math.max(.35,.5-.05*slowN);tdBurst(g,hx,hy,12,['#bfe8ff','#5aa8f0','#ffffff'],{speed:170,life:.55,size:4,grav:420,lift:90,kind:'drop'});tdFx(g,'ring',hx,target.y+12,60,.4,{grow:2,sq:.4,alpha:.5});}
 else if(k==='shell'){const r=70*(1+.25*splashN),share=.6+.1*splashN;for(const e of g.enemies)if(e!==target&&e.hp>0&&!e.escaped&&Math.hypot(e.x-target.x,e.y-target.y)<r)hurt(e,shot.damage*share,7);tdFx(g,'fire',hx,hy+6,150,.6,{grow:1.5});tdFx(g,'ring',hx,target.y+14,r*1.6,.55,{grow:2.2,sq:.42,alpha:.85});tdBurst(g,hx,hy,14,['#ffe08a','#ff9a3c','#6a5040'],{speed:240,life:.6,size:4.5,grav:300,kind:'shard'});g.shake=Math.max(g.shake||0,.12);}
 else if(k==='zap'){const hits=[target],pts=[[shot.x1,shot.y1],[hx,hy]];let d=shot.damage;const jumps=(TOWERS[shot.tower].chain||0)+(shot.level-1)+tdPerk(g,'chain');
  for(let j=0;j<jumps;j++){const last=hits[hits.length-1];let best=null,bd=130;for(const e of g.enemies){if(e.hp<=0||e.escaped||hits.includes(e))continue;const dd=Math.hypot(e.x-last.x,e.y-last.y);if(dd<bd){bd=dd;best=e;}}if(!best)break;d*=.7;hurt(best,d,4);hits.push(best);pts.push([best.x,tdAim(best)]);tdText(g,best.x,tdAim(best)-22,Math.round(d),'zap');}
  if(motionAllowed())(g.zaps??=[]).push({pts,life:.24,max:.24});for(const e of hits)tdBurst(g,e.x,tdAim(e),5,['#e8fbff','#6fe0ff'],{speed:150,life:.35,size:3,grav:0,kind:'glow'});}
 if(shot.crit)tdFx(g,'star',hx,hy,110,.45,{grow:1.6});
 tdText(g,hx,hy-(target.boss?44:26),Math.round(shot.damage)+(shot.crit?'!':''),shot.crit||k==='ball'||k==='shell'?'big':k==='water'?'ice':k==='zap'?'zap':'hit');}
function defenseDeath(g,e){const [c1,c2,c3]=TD_FOE_COL[e.kind]||TD_FOE_COL.slug,y=tdAim(e),big=e.boss?2:1;
 (g.dead??=[]).push({x:e.x,y:e.y,kind:e.kind||'slug',h:e.h||44,fly:e.fly,boss:e.boss,t:0,id:e.id,flip:e.flip});
 tdFx(g,'poof',e.x,y,90*big,.6,{grow:1.4,alpha:.55});tdFx(g,'ring',e.x,e.y+12,70*big,.5,{grow:2.4,sq:.42,alpha:.7});
 if(e.boss){tdFx(g,'fire',e.x,y,220,.8,{grow:1.5});tdFx(g,'spark',e.x,y,200,.9,{grow:1.6,delay:.12});g.shake=Math.max(g.shake||0,.55);}else g.shake=Math.max(g.shake||0,.08);
 tdBurst(g,e.x,y,e.boss?22:10,[c1,c2,c3],{speed:e.boss?280:190,life:.75,size:e.boss?8:5.5,kind:'shard',grav:520,lift:120});}
function defenseBuilt(g,t){t.born=g.clock;tdFx(g,'ring',t.x,t.y+21,90,.6,{grow:2.2,sq:.4});tdFx(g,'spark',t.x,t.y-30,150,.7,{grow:1.3});tdBurst(g,t.x,t.y,14,['#fff3b8','#ffd76a','#ffffff'],{speed:150,life:.7,size:3,grav:-40,lift:90});tdText(g,t.x,t.y-70,'Built!','info');}
function defenseUpgraded(g,t){t.born=g.clock;tdFx(g,'ring',t.x,t.y+21,100,.7,{grow:2.5,sq:.4});tdFx(g,'star',t.x,t.y-45,150,.5,{grow:1.4});tdBurst(g,t.x,t.y+10,18,['#fff3b8','#ffd76a','#b6ff9a'],{speed:120,life:.9,size:3.5,grav:-120,lift:40,dir:-Math.PI/2,spread:1.4});tdText(g,t.x,t.y-74,'Level '+t.level+'!','info');}
function drawCoin(c,x,y,r,alpha=1){c.save();c.globalAlpha*=alpha;const gr=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);gr.addColorStop(0,'#fff6c0');gr.addColorStop(.6,'#f2c232');gr.addColorStop(1,'#b07a10');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.strokeStyle='#8a5a08';c.lineWidth=Math.max(1,r*.14);c.stroke();c.strokeStyle='rgba(255,250,220,.8)';c.lineWidth=Math.max(1,r*.1);c.beginPath();c.arc(x,y,r*.58,0,Math.PI*2);c.stroke();c.restore();}
function updateDefense(dt){const g=game;if(!g||g.ended||gamePaused||g.perk)return;dt*=g.speed||1;g.clock+=dt;if(typeof defenseClockTick==='function')defenseClockTick(g);tickMiniFX(g,dt);tickDefenseFx(g,dt);
if(g.active&&g.left>0){g.spawn-=dt;if(g.spawn<=0){const boss=g.wave%TD_BOSS_EVERY===0&&g.left===1,ft=boss?null:tdFoeType(g),md=TD_MODES[g.mode]||TD_MODES.normal,maxhp=Math.round(defenseFoeHp(g.wave)*(boss?6:ft.hp)*md.hp),o=tdPath(0);g.enemies.push({id:++g.id,p:0,x:o.x,y:o.y,seg:0,flip:true,hp:maxhp,maxhp,speed:(52+g.wave*1.75)*(boss?.7:ft.speed)*md.spd,slow:0,boss,kind:boss?'boss':ft.id,h:boss?TD_BOSS.h:ft.h,fly:!!(ft&&ft.fly),hurt:0,born:g.clock});g.left--;g.spawn=(boss?1.6:1.3)+Math.random()*.5;tdBurst(g,TD_LOOP[0][0],TD_LOOP[0][1]+6,8,['#b8e0a0','#7fae6a','#e8f5d8'],{speed:70,life:.7,size:5,grav:-30,lift:20,kind:'glow'});}}
for(const e of g.enemies){e.hurt=Math.max(0,(e.hurt||0)-dt);e.kb=Math.max(0,(e.kb||0)-dt*45);e.slow=Math.max(0,e.slow-dt);if(e.hp>0){e.p+=e.speed*dt*(e.slow>0?(e.soak||.45):1);const o=tdPath(e.p);e.x=o.x;e.y=o.y;e.seg=o.seg;e.flip=o.seg!==2;// zombies face the heroes in the middle: right on the left road and the bottom, left on the right road

 if(e.p>=TD_LEN){e.hp=0;e.escaped=true;const dmg=g.mode==='kid'?0:e.boss?3:1;g.hp-=dmg;g.crystalFlash=.35;g.shake=Math.max(g.shake||0,dmg?.3:.1);tdText(g,TD_CRYSTAL[0]-14,TD_CRYSTAL[1]+34,dmg?'−'+dmg+' gate':'Oops!','bad');tdFx(g,'fire',TD_CRYSTAL[0],TD_CRYSTAL[1]+10,110,.5);tdFx(g,'ring',TD_CRYSTAL[0],TD_CRYSTAL[1]+20,140,.6,{grow:2,alpha:.7});}}}g.crystalFlash=Math.max(0,(g.crystalFlash||0)-dt);
// Hits settle on arrival, once per projectile, before choosing fresh targets.
for(const shot of g.shots){shot.elapsed=(shot.elapsed||0)+dt;const target=g.enemies.find(e=>e.id===shot.target&&e.hp>0);if(target){shot.x2=target.x;shot.y2=tdAim(target);}if(shot.elapsed>=shot.duration)defenseHit(g,shot);}g.shots=g.shots.filter(s=>s.elapsed<s.duration);
for(const e of g.enemies)if(e.hp<=0&&!e.escaped){g.kills++;const pts=defensePoints(g,e);g.score=(g.score||0)+pts;defenseDeath(g,e);tdText(g,e.x,e.y-(e.h||44)-34,'+'+pts,'score');defenseGainXp(g,e.boss?30:4+Math.floor(g.wave/3));}g.enemies=g.enemies.filter(e=>e.hp>0);
const crit=defenseCrit(g),dmgK=g.damageBonus*(1+.12*tdPerk(g,'atk')),rateK=1+.1*tdPerk(g,'speed'),rangeK=1+.08*tdPerk(g,'range');tdDrumBuff(g);
for(const t of g.towers){const cfg=TOWERS[t.type];t.cd-=dt*(t.rk||1)*rateK;if(t.cd>0)continue;
 if(cfg.act==='coin'||cfg.act==='drum'){if(!g.active||!g.enemies.length){t.cd=.3;continue;}t.cd=cfg.rate;t.shotAt=g.clock;const H=tdHeroH(t);
  if(cfg.act==='coin'){tdBurst(g,t.x+8*(t.face||1),t.y-H*.6,8,['#ffe27a','#f2b230','#fff6c8'],{speed:110,life:.8,size:4,grav:420,lift:170,kind:'coin'});}
  else tdFx(g,'ring',t.x,t.y+18,130,.7,{grow:2.6,sq:.45,alpha:.7});
  continue;}
 const reach=cfg.range*rangeK;let target=null;for(const e of g.enemies){if(e.hp<=0||e.escaped||Math.hypot(e.x-t.x,e.y-t.y)>reach)continue;if(!target||e.p>target.p)target=e;}if(!target)continue;
 t.cd=cfg.rate;t.shotAt=g.clock;t.targetId=target.id;t.face=target.x<t.x?-1:1;const isCrit=Math.random()<crit.chance,damage=cfg.damage*TD_STAR[t.level-1]*dmgK*(target.boss?1+.25*tdPerk(g,'boss'):1)*(isCrit?crit.mult:1)*(cfg.shot==='shell'?1+.1*tdPerk(g,'splash'):1),m=tdMuzzle(t),x1=t.x+m[0],y1=t.y+16+m[1],ty=tdAim(target),dist=Math.hypot(target.x-x1,ty-y1);
 const fly=cfg.shot==='shell'?.75:cfg.shot==='zap'?.04:.12+dist/(cfg.shot==='water'?820:620);
 g.shots.push({x1,y1,x2:target.x,y2:ty,target:target.id,damage,crit:isCrit,kind:cfg.shot,level:t.level,tower:t.type,elapsed:0,windup:TD_ANIM,duration:TD_ANIM+fly});}
if(g.hp<=0){g.hp=0;updateDefenseHUD();endDefense(false);return;}if(g.active&&g.left===0&&g.enemies.length===0){g.active=false;g.shots=[];g.cleared=g.wave;let wc=tdWaveCoins(g.wave,g);for(const t of g.towers){if(TOWERS[t.type].act!=='coin')continue;const n=tdJingleCoins(t,g);wc+=n;g.coinsMade=(g.coinsMade||0)+n;tdText(g,t.x,t.y-tdHeroH(t)-4,'+'+n,'energy');tdBurst(g,t.x,t.y-tdHeroH(t)*.6,12,['#ffe27a','#f2b230','#fff6c8'],{speed:130,life:.9,size:4,grav:420,lift:190,kind:'coin'});}g.energy+=wc;defenseDeal(g);if(typeof defenseKeep==='function')defenseKeep(g);g.banner={text:'WAVE CLEARED · +'+wc+' COINS',life:2.2};tdFx(g,'spark',TDW/2,TDH/2,420,1.1,{grow:1.4});if(g.wave>=TD_WAVES){endDefense(true);return;}}updateDefenseHUD();}
function tickDefenseFx(g,dt){
 for(const f of g.tfx||[]){if(f.delay>0)f.delay-=dt;else f.life-=dt;}g.tfx=(g.tfx||[]).filter(f=>f.life>0);
 for(const p of g.parts||[]){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;p.vx*=Math.exp(-1.8*dt);p.rot+=p.vr*dt;}g.parts=(g.parts||[]).filter(p=>p.life>0);
 for(const p of g.dtx||[])p.age+=dt;g.dtx=(g.dtx||[]).filter(p=>p.age<p.life);
 for(const d of g.dead||[])d.t+=dt;g.dead=(g.dead||[]).filter(d=>d.t<1.25);for(const z of g.zaps||[])z.life-=dt;g.zaps=(g.zaps||[]).filter(z=>z.life>0);
 g.shake=Math.max(0,(g.shake||0)-dt);
}
// ---- drawing ----
function tdSilhouette(im,sx,sy,sw,sh,color){if(typeof document==='undefined'||typeof document.createElement!=='function')return null;const key=im.src+'|'+sx+'|'+sy+'|'+color;let cv=tdSil.get(key);if(!cv){cv=document.createElement('canvas');if(!cv.getContext)return null;cv.width=sw;cv.height=sh;const x=cv.getContext('2d');x.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,sw,sh);tdSil.set(key,cv);}return cv;}
// One cell of an atlas, feet at (x, floor); flash 0..1 lays a white silhouette over it, ice 0..1 a frosty one.
function tdCell(c,im,col,row,cw,ch,fx,fy,x,floor,scale,o={}){const sx=col*cw,sy=row*ch,w=cw*scale,h=ch*scale,dx=-fx*scale,dy=-fy*scale;
 c.save();c.translate(x,floor);if(o.sx||o.sy)c.scale(o.sx||1,o.sy||1);if(o.alpha!=null)c.globalAlpha*=o.alpha;c.drawImage(im,sx,sy,cw,ch,dx,dy,w,h);
 if(o.ice>0){const s=tdSilhouette(im,sx,sy,cw,ch,'#9fe6ff');if(s){c.globalAlpha*=o.ice;c.drawImage(s,dx,dy,w,h);c.globalAlpha/=o.ice;}}
 if(o.flash>0){const s=tdSilhouette(im,sx,sy,cw,ch,o.flashColor||'#ffffff');if(s){c.globalAlpha*=o.flash;c.drawImage(s,dx,dy,w,h);}}c.restore();}
// One frame of a td2 atlas, feet at (x, floor), figure H px tall (the atlas may load at another size: read it proportionally).
function td2Cell(c,name,f,x,floor,H,o={}){const m=TD2_META[name],im=tdReady('td2-'+name);if(!m||!im)return false;const k=im.naturalWidth/(m[0]*3);tdCell(c,im,f%3,Math.floor(f/3),m[0]*k,m[1]*k,m[2]*k,m[3]*k,x,floor,H/(m[4]*k),o);return true;}
function drawDefender(c,g,t,at){const cfg=TOWERS[t.type],floor=(at?at.y:t.y)+16,X=at?at.x:t.x,H=tdHeroH(t),age=g.clock-(t.shotAt??-100),face=t.face||1;
 const born=t.born!=null?g.clock-t.born:9,pop=born<.45?1+Math.sin(born/.45*Math.PI)*.18*(1-born/.45)-(born<.12?(.12-born)*2:0):1;
 const f=motionAllowed()&&age>=0&&age<5*TD_ANIM?1+Math.floor(age/TD_ANIM):0,breath=motionAllowed()&&!f?Math.sin(g.clock*2.6+t.cell)*.015:0;
 c.save();c.globalAlpha=.26;c.fillStyle='#2a2a1a';c.beginPath();c.ellipse(X,floor+2,H*.42,H*.12,0,0,Math.PI*2);c.fill();c.restore();
 if((t.rk||1)>1.01&&motionAllowed())softLight(c,X,floor-H*.3,H*.7,'255,140,200',.16+.06*Math.sin(g.clock*4));
 if(!td2Cell(c,TD_HEROES[t.type]+'-'+t.level+'-shoot',f,X,floor,H*pop,{sx:face*(1-breath*.5),sy:1+breath,flash:born<.3?(.3-born)/.3*.9:0,flashColor:'#fff4c0'})){c.fillStyle=cfg.color;c.beginPath();c.arc(X,floor-H*.4,H*.35,0,Math.PI*2);c.fill();}}
function drawFoe(c,g,e){const kind=e.kind||'slug',H=e.h||44,kb=(e.kb||0)*(e.flip?-1:1),hurt=e.hurt>0?e.hurt/.16:0,slowed=e.slow>0,lift=e.fly?24+(motionAllowed()?Math.sin(g.clock*5+e.id)*4:0):0,floor=e.y+14-lift;
 const fps=(TD_FPS[kind]||8)*(slowed?.5:1),f=motionAllowed()?Math.floor(g.clock*fps+e.id*1.7)%6:0,enter=e.born!=null?Math.min(1,(g.clock-e.born)/.35):1;
 c.save();c.globalAlpha=e.fly?.16:.28;c.fillStyle='#1d2a14';c.beginPath();c.ellipse(e.x,e.y+14,H*(e.boss?.42:.5),H*.13,0,0,Math.PI*2);c.fill();c.restore();
 const sq=hurt*.08,o={sx:(e.flip?-1:1)*(1+sq),sy:1-sq*.8,flash:hurt>.5?(hurt-.5)*.6:0,ice:slowed?.14:0,alpha:enter};
 if(!td2Cell(c,kind+'-walk',f,e.x+kb,floor,H,o)){c.fillStyle='#7a9a4a';c.beginPath();c.arc(e.x,floor-H*.4,H*.35,0,Math.PI*2);c.fill();}
 if(slowed&&motionAllowed()){for(let i=0;i<3;i++){const a=g.clock*3+i*2.1+e.id;c.fillStyle='rgba(120,190,255,.85)';c.beginPath();c.arc(e.x+Math.sin(a)*H*.35,floor-H*(.3+.3*((g.clock*1.5+i*.33)%1)),2.6,0,Math.PI*2);c.fill();}}
 const w=e.boss?78:Math.max(40,H*.95),y=floor-H*1.05-10,k=Math.max(0,e.hp/e.maxhp);c.save();c.fillStyle='rgba(42,28,16,.7)';tdRound(c,e.x-w/2-2,y-2,w+4,9,4.5);c.fill();
 const hp=c.createLinearGradient(0,y,0,y+5);hp.addColorStop(0,e.boss?'#ffd48a':'#d8ff9e');hp.addColorStop(1,e.boss?'#e0602a':'#46b04a');c.fillStyle=hp;tdRound(c,e.x-w/2,y,Math.max(3,w*k),5,2.5);c.fill();
 if(hurt>0){c.fillStyle=`rgba(255,255,255,${hurt*.7})`;tdRound(c,e.x-w/2,y,Math.max(3,w*k),5,2.5);c.fill();}c.restore();}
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
 for(const p of g.parts||[])if(p.kind==='drop'||p.kind==='coin'){const a=Math.min(1,p.life/p.max*1.8);if(p.kind==='coin'){drawCoin(c,p.x,p.y,p.size*1.2,a);continue;}c.save();c.globalAlpha=a;c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,p.size*.8,0,Math.PI*2);c.fill();c.restore();}
}
// Fallen zombies play their six death frames, the last one holds, then fades.
function drawDefenseDead(c,g){for(const d of g.dead||[]){const f=Math.min(5,Math.floor(d.t/TD_DIE)),a=d.t<.9?1:Math.max(0,1-(d.t-.9)/.35),lift=d.fly?24*Math.max(0,1-d.t/(TD_DIE*4)):0;
 if(!motionAllowed()&&d.t>.2)continue;td2Cell(c,d.kind+'-death',motionAllowed()?f:5,d.x,d.y+14-lift,d.h,{sx:d.flip?-1:1,alpha:a,flash:d.t<.08?.6:0});}}
const TD_TEXT={hit:['#fffbe0','#ffcf4a','#5a3204',27],ice:['#f2fdff','#7fd6ff','#0f2c4a',26],big:['#fff6c4','#ff9a2c','#4a1606',36],score:['#fffbe0','#ffc93c','#4a2a06',27],energy:['#fffbe0','#ffd54a','#5a3204',21],bad:['#ffe2dc','#ff5a4a','#3a0806',24],info:['#ffffff','#b8ff8a','#123a14',23],zap:['#f2fdff','#6fe0ff','#0f2c4a',23]};
function drawDefenseTexts(c,g){if(!motionAllowed()){drawMiniFX(c,g);return;}c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 for(const p of g.dtx||[]){const [top,bottom,edge,size]=TD_TEXT[p.kind]||TD_TEXT.hit,k=p.age/p.life,inK=Math.min(1,p.age/.14),pop=inK<1?.4+inK*.9-(inK>.75?(inK-.75)*.8:0):1+Math.max(0,.08-(p.age-.14)*.5),rise=(1-Math.pow(1-k,2.2))*(p.kind==='hit'||p.kind==='ice'||p.kind==='big'?34:42),a=k<.65?1:1-(k-.65)/.35;
  const y=Math.max(110,p.y-rise);c.save();c.translate(Math.max(54,Math.min(TDW-54,p.x)),y);c.scale(pop,pop);c.globalAlpha=a;c.font=`900 ${size}px WonderDisplay, Georgia, serif`;
  let x0=0;if(p.kind==='energy'){const w=c.measureText(p.text).width;x0=size*.55;drawCoin(c,-w/2-size*.15,0,size*.42,a);}
  const gr=c.createLinearGradient(0,-size/2,0,size/2);gr.addColorStop(0,top);gr.addColorStop(1,bottom);
  c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=6;c.shadowOffsetY=2;c.lineWidth=size*.28;c.strokeStyle=edge;c.strokeText(p.text,x0,0);c.shadowColor='transparent';
  c.fillStyle=gr;c.fillText(p.text,x0,0);c.restore();}
 c.restore();}
function drawDefenseBanner(c,g){const b=g.banner;if(!b||b.life<=0)return;b.max??=b.life;const t=b.max-b.life,inK=Math.min(1,t/.35),a=Math.min(1,b.life/.4),[title,sub]=b.text.split(' · ');
 const pop=motionAllowed()?(inK<1?.6+inK*.55-(inK>.7?(inK-.7)*.5:0):1):1;c.save();c.globalAlpha=a;
 const y=TDH*.42,band=c.createLinearGradient(0,y-46,0,y+46);band.addColorStop(0,'rgba(30,20,60,0)');band.addColorStop(.25,'rgba(36,22,64,.78)');band.addColorStop(.75,'rgba(36,22,64,.78)');band.addColorStop(1,'rgba(30,20,60,0)');
 c.fillStyle=band;c.fillRect(0,y-46,TDW,92);const line=c.createLinearGradient(0,0,TDW,0);line.addColorStop(0,'rgba(255,215,120,0)');line.addColorStop(.5,'rgba(255,225,140,.95)');line.addColorStop(1,'rgba(255,215,120,0)');
 c.fillStyle=line;c.fillRect(60,y-34,600,2);c.fillRect(60,y+32,600,2);
 if(motionAllowed()){c.save();c.globalCompositeOperation='screen';drawFxCell(c,TD_FX.star,TDW/2,y-4,320*pop,.35*a,t*.4);c.restore();}
 c.translate(TDW/2,y-(sub?8:0));c.scale(pop,pop);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='900 38px WonderDisplay, Georgia, serif';
 const gr=c.createLinearGradient(0,-20,0,20);gr.addColorStop(0,'#fffbe2');gr.addColorStop(.55,'#ffd76a');gr.addColorStop(1,'#e88a1e');c.lineWidth=9;c.strokeStyle='#3a1d06';c.strokeText(title,0,0);c.fillStyle=gr;c.fillText(title,0,0);
 if(sub){c.font='800 19px WonderDisplay, Georgia, serif';c.lineWidth=5;c.strokeStyle='#2a1640';c.strokeText(sub,0,30);c.fillStyle='#f2e6ff';c.fillText(sub,0,30);}c.restore();}
// The calm board (td2-board: crypt gate top left, gatehouse top right) under the top bar; a plain loop if it is missing.
function drawDefenseBoard(c){const im=tdReady('td2-board');if(im){c.drawImage(im,0,0,TDW,TDH);return;}c.fillStyle='#e8eef4';c.fillRect(0,0,TDW,TDH);c.save();c.strokeStyle='#cdbf9c';c.lineWidth=46;c.lineJoin='round';c.beginPath();TD_LOOP.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore();}
// Field like the reference: darker green squares with thin gaps; each hero's shape gets a soft plate in its colour; the chosen
// card lights the free cells; while a hero is dragged, its shape shows green where it fits (red where it does not).
function tdDragCard(g){const d=g&&g.cardDrag;return d?(d.i===TD_HAND?g.save:g.hand[d.i])||null:null;}
function drawDefenseCells(c,g){c.save();const T=TD_TILE,card=tdDragCard(g)||tdSelCard(g),plot=tdIsPlot(card),hero=card&&!plot;
 for(let r=0;r<TD_ROWS;r++)for(let col=0;col<TD_COLS;col++){const q=tdCellXY(g,r,col),x=q.x-T/2,y=q.y-T/2,open=tdOpen(g,r,col);
  if(!open){const can=plot&&tdPlotAnchor(g,card.plot,r,col);c.fillStyle=can?'rgba(255,236,150,.30)':'rgba(140,170,200,.10)';tdRound(c,x,y,T,T,6);c.fill();
   c.setLineDash(can?[]:[4,4]);c.strokeStyle=can?'rgba(240,200,90,.95)':'rgba(100,135,170,.42)';c.lineWidth=can?1.8:1;c.stroke();c.setLineDash([]);continue;}
  const used=!!tdHeroAt(g,r,col);c.fillStyle=used?'rgba(40,90,40,.30)':hero?'rgba(214,255,190,.40)':'rgba(30,80,30,.40)';tdRound(c,x,y,T,T,6);c.fill();
  c.strokeStyle=hero&&!used?'rgba(255,255,220,.8)':'rgba(255,255,255,.24)';c.lineWidth=hero&&!used?1.6:1;c.stroke();}
 for(const t of g.towers){if(g.drag?.moved&&g.drag.t===t)continue;const b=t.box;if(!b)continue;c.fillStyle=TOWERS[t.type].color+'2e';tdRound(c,b.x0+2,b.y0+2,b.x1-b.x0-4,b.y1-b.y0-4,8);c.fill();c.strokeStyle=TOWERS[t.type].color+'66';c.lineWidth=1.4;c.stroke();}
 const cd=g.cardDrag,dc=tdDragCard(g);if(cd&&dc&&cd.cell){const [r0,c0]=cd.cell;let boxes=[],ok=false;
  if(tdIsPlot(dc)){const at=tdPlotAnchor(g,dc.plot,r0,c0);ok=!!at;const a=at||[r0,c0];boxes=(at?TD_PLOTS[dc.plot].cells:[[0,0]]).map(([dr,dcc])=>{const q=tdCellXY(g,a[0]+dr,a[1]+dcc);return {x0:q.x-T/2,y0:q.y-T/2,x1:q.x+T/2,y1:q.y+T/2};});}
  else{const on=tdHeroAt(g,r0,c0),merge=on&&on.type===dc.type&&on.level===dc.level&&on.level<TD_STAR.length,at=merge?[on.row,on.col]:tdAnchor(g,dc.type,r0,c0,on||undefined);ok=!!at;boxes=[at?tdBox(g,merge?on.type:dc.type,at[0],at[1]):tdBox(g,dc.type,r0,c0)];}
  for(const b of boxes){c.fillStyle=ok?'rgba(140,255,120,.42)':'rgba(255,90,80,.32)';tdRound(c,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0,8);c.fill();c.strokeStyle=ok?'#eaffd8':'#ffd0c8';c.lineWidth=2;c.stroke();}}
 const d=g.drag;if(d?.moved&&d.cell){const on=tdHeroAt(g,d.cell[0],d.cell[1]),merge=on&&on!==d.t&&on.type===d.t.type&&on.level===d.t.level&&on.level<TD_STAR.length,at=merge?[on.row,on.col]:tdAnchor(g,d.t.type,d.cell[0],d.cell[1],d.t);
  const b=at?tdBox(g,merge?on.type:d.t.type,at[0],at[1]):tdBox(g,d.t.type,d.cell[0],d.cell[1]);c.fillStyle=at?'rgba(140,255,120,.42)':'rgba(255,90,80,.32)';tdRound(c,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0,8);c.fill();c.strokeStyle=at?'#eaffd8':'#ffd0c8';c.lineWidth=2;c.stroke();}
 c.restore();}
function drawDefensePortal(c,g){const spawning=g.active&&g.left>0,k=spawning?.6+.4*Math.sin(g.clock*5):.3;softLight(c,TD_LOOP[0][0],TD_LOOP[0][1]-14,62,'150,230,150',k*.55);}
function drawDefenseCrystal(c,g){const f=g.crystalFlash>0?g.crystalFlash/.35:0;softLight(c,TD_CRYSTAL[0],TD_CRYSTAL[1],50+Math.sin(g.clock*2)*4,f>0?'255,70,60':'255,200,120',f>0?.8:.22);}
// Shots: an iron cannonball with a smoke trail, a water jet of droplets, a mortar shell on a high arc, lightning that
// jumps (g.zaps). tdShotAt gives the position at a moment of the flight.
const TD_CRIT_RGB='216,160,255';
function tdShotAt(s,k=0){const t=Math.min(1,Math.max(0,(s.elapsed-s.windup)/(s.duration-s.windup)-k)),arc=s.kind==='shell'?Math.sin(t*Math.PI)*110:s.kind==='ball'?Math.sin(t*Math.PI)*14:0;return {t,x:s.x1+(s.x2-s.x1)*t,y:s.y1+(s.y2-s.y1)*t-arc};}
function drawDefenseShots(c,g){
 for(const z of g.zaps||[]){const a=z.life/z.max,path=[];z.pts.forEach((p,i)=>{if(!i){path.push(p);return;}const q=z.pts[i-1],n=5;for(let j=1;j<=n;j++){const k=j/n,jit=j<n?14:0;path.push([q[0]+(p[0]-q[0])*k+(tdRand()-.5)*jit,q[1]+(p[1]-q[1])*k+(tdRand()-.5)*jit]);}});
  c.save();c.lineJoin='round';c.lineCap='round';for(const [w,col] of [[9,`rgba(90,210,255,${.35*a})`],[4,`rgba(150,235,255,${.9*a})`],[1.6,`rgba(255,255,255,${a})`]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();path.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();}c.restore();}
 for(const s of g.shots){if(s.elapsed<s.windup||s.kind==='zap')continue;const p=tdShotAt(s),x=p.x,y=p.y;
  if(s.kind==='water'){const n=9;for(let i=n;i>=0;i--){const q=tdShotAt(s,i*.035);if(q.t<=0)continue;const r=(i===0?6:4.2)*(1-i/n*.5);c.fillStyle=`rgba(80,160,240,${.85-i*.06})`;c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fill();c.fillStyle='rgba(235,250,255,.9)';c.beginPath();c.arc(q.x-r*.3,q.y-r*.3,r*.35,0,Math.PI*2);c.fill();}continue;}
  if(motionAllowed())for(let i=6;i>=1;i--){const q=tdShotAt(s,i*.05);if(q.t<=0)continue;const k=1-i/7;c.fillStyle=s.kind==='shell'?`rgba(255,170,80,${.35*k})`:`rgba(170,160,150,${.4*k})`;c.beginPath();c.arc(q.x,q.y,(s.kind==='shell'?7:6)*(.5+k*.6),0,Math.PI*2);c.fill();}
  if(s.crit)softLight(c,x,y,26,TD_CRIT_RGB,.55);
  if(s.kind==='shell'){softLight(c,x,y,20,'255,180,90',.5);c.save();c.translate(x,y);c.rotate(Math.atan2(s.y2-s.y1,s.x2-s.x1)+(p.t-.5)*2.4);c.fillStyle='#4a3a30';c.beginPath();c.ellipse(0,0,8,5.5,0,0,Math.PI*2);c.fill();c.fillStyle='#ff9a3c';c.beginPath();c.arc(5,0,3,0,Math.PI*2);c.fill();c.restore();}
  else{const gr=c.createRadialGradient(x-2.5,y-2.5,1,x,y,8);gr.addColorStop(0,'#9a9088');gr.addColorStop(1,'#1e1a18');c.fillStyle=gr;c.beginPath();c.arc(x,y,7.5,0,Math.PI*2);c.fill();}}}
// Top HUD like the reference: points plate left, wave ribbon centre, gate gems + coins right; no bar across the field.
// On a phone the 600 units of the field are only ~375 px wide: the same three plates, shorter and drawn bigger (the coins stand in the dock).
function drawDefenseTopSmall(c,g,K){const cw=+(typeof document!=='undefined'&&document.querySelector('#game')?.dataset?.cw)||371,/* the close cross stands top right */W=TDW/K-60*TDW/cw/K,plate=(x,w)=>{c.fillStyle='rgba(255,251,240,.93)';tdRound(c,x,6,w,46,12);c.fill();c.strokeStyle='rgba(206,170,96,.9)';c.lineWidth=1.5;c.stroke()};
 c.save();c.scale(K,K);c.lineJoin='round';c.textBaseline='middle';const rk=g.mode==='ranked';
 plate(6,76);c.textAlign='center';c.font='700 13px Arial, sans-serif';c.fillStyle='#7a5a2a';c.fillText(rk?'Time':'Points',44,19);c.font='900 18px Arial, sans-serif';c.fillStyle='#c0661a';c.fillText(rk?clockText(g.clock||0):fmt(g.score||0),44,39,70);
 plate(W-86,82);for(let i=0;i<6;i++){const gx=W-76+i*12.4,gy=19,fill=i*2<g.hp;c.fillStyle=fill?(g.hp<=4?'#ff6a5a':'#5ec890'):'#d8ccb2';c.strokeStyle='#7a6448';c.lineWidth=1;c.beginPath();c.moveTo(gx,gy-6);c.lineTo(gx+5,gy);c.lineTo(gx,gy+6);c.lineTo(gx-5,gy);c.closePath();c.fill();c.stroke()}
 c.font='900 17px Arial, sans-serif';c.fillStyle=g.hp<=4?'#c0402a':'#3a7a50';c.fillText(g.hp+'/'+g.hpMax,W-45,39);
 const w=W-200,x=97,rib=c.createLinearGradient(0,6,0,40);rib.addColorStop(0,'#fff2c8');rib.addColorStop(1,'#f0cf80');c.fillStyle=rib;c.beginPath();c.moveTo(x-9,7);c.lineTo(x+w+9,7);c.lineTo(x+w,23);c.lineTo(x+w+9,39);c.lineTo(x-9,39);c.lineTo(x,23);c.closePath();c.fill();c.strokeStyle='#b8873a';c.lineWidth=1.4;c.stroke();
 c.font='900 19px WonderDisplay, Georgia, serif';c.fillStyle='#6a3a10';c.fillText('Wave '+Math.max(1,g.wave)+'/'+TD_WAVES,x+w/2,24,w-6);
 const s=g.perk?'Choose a skill':g.active?(g.left+g.enemies.length)+' zombies left':g.ended?'':g.towers.length?'Press Activate':'Place a hero';c.font='800 14px Arial, sans-serif';c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=4;c.strokeText(s,x+w/2,52);c.fillStyle='#4a3414';c.fillText(s,x+w/2,52);c.restore()}
function drawDefenseTop(c,g){const cw=+(typeof document!=='undefined'&&document.querySelector('#game')?.dataset?.cw)||600;if(cw<470)return drawDefenseTopSmall(c,g,Math.min(1.5,560/cw));
 c.save();c.lineJoin='round';
 c.fillStyle='rgba(255,251,240,.9)';tdRound(c,8,8,170,52,12);c.fill();c.strokeStyle='rgba(206,170,96,.9)';c.lineWidth=1.6;c.stroke();
 c.textBaseline='middle';c.textAlign='left';c.font='700 12px WonderStory, Georgia, serif';c.fillStyle='#8a6a3a';
 // Ranked: the clear time is the result, so the plate shows the running clock and the best clear (2026-12-21, user: "I cleared Ranked, how fast?")
 if(g.mode==='ranked'){c.fillText('Best clear',18,23);c.fillText('Time',18,45);c.textAlign='right';c.font='900 14px WonderDisplay, Georgia, serif';c.fillStyle='#6a4416';c.fillText(S.defenseClear?clockText(S.defenseClear):'—',170,23);c.font='900 17px WonderDisplay, Georgia, serif';c.fillStyle='#c0661a';c.fillText(clockText(g.clock||0),170,45);}
 else{c.fillText('Highest points',18,23);c.fillText('Current points',18,45);
 c.textAlign='right';c.font='900 14px WonderDisplay, Georgia, serif';c.fillStyle='#6a4416';c.fillText(fmt(Math.max(S.deflobby?.best||0,g.score||0)),170,23);c.fillStyle='#c0661a';c.fillText(fmt(g.score||0),170,45);}
 const w=190,x=(TDW-w)/2,rib=c.createLinearGradient(0,10,0,48);rib.addColorStop(0,'#fff2c8');rib.addColorStop(1,'#f0cf80');c.fillStyle=rib;c.beginPath();c.moveTo(x-12,12);c.lineTo(x+w+12,12);c.lineTo(x+w,30);c.lineTo(x+w+12,48);c.lineTo(x-12,48);c.lineTo(x,30);c.closePath();c.fill();c.strokeStyle='#b8873a';c.lineWidth=1.6;c.stroke();
 c.textAlign='center';c.font='900 20px WonderDisplay, Georgia, serif';c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=4;const title='Wave '+Math.max(1,g.wave)+'/'+TD_WAVES;c.strokeText(title,TDW/2,31);c.fillStyle='#6a3a10';c.fillText(title,TDW/2,31);
 c.font='700 12px WonderStory, Georgia, serif';const sub=g.perk?'Level up! Choose a skill':g.active?(g.left+g.enemies.length)+' zombies left':g.ended?'':g.towers.length?'Press Activate to start':'Place a hero';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3.5;c.strokeText(sub,TDW/2,60);c.fillStyle='#5a4420';c.fillText(sub,TDW/2,60);
 c.fillStyle='rgba(255,251,240,.9)';tdRound(c,TDW-128,8,120,52,12);c.fill();c.strokeStyle='rgba(206,170,96,.9)';c.lineWidth=1.6;c.stroke();
 for(let i=0;i<6;i++){const gx=TDW-117+i*18,gy=21,fill=i*2<g.hp;c.fillStyle=fill?(g.hp<=4?'#ff6a5a':'#5ec890'):'#d8ccb2';c.strokeStyle='#7a6448';c.lineWidth=1.2;c.beginPath();c.moveTo(gx,gy-6);c.lineTo(gx+5,gy);c.lineTo(gx,gy+6);c.lineTo(gx-5,gy);c.closePath();c.fill();c.stroke();}
 drawCoin(c,TDW-110,45,9);c.textAlign='left';c.font='900 17px Arial, sans-serif';c.fillStyle='#6a4416';c.fillText(fmt(Math.floor(g.energy)),TDW-98,45);c.textAlign='right';c.fillStyle=g.hp<=4?'#c0402a':'#3a7a50';c.fillText(g.hp+'/'+g.hpMax,TDW-14,45);
 c.restore();}
function drawDefense(){const c=$('#game').getContext('2d'),g=game;c.clearRect(0,0,TDW,TDH);c.save();if(g.shake>0&&motionAllowed()){const k=g.shake*14;c.translate((tdRand()-.5)*k,(tdRand()-.5)*k);}
 c.fillStyle='#e8eef4';c.fillRect(-20,-20,TDW+40,TDH+40);drawDefenseBoard(c);drawDefensePortal(c,g);drawDefenseCells(c,g);
 const sel=g.towers[g.selected];if(sel&&TOWERS[sel.type].range){const r=TOWERS[sel.type].range*(1+.08*tdPerk(g,'range'));c.save();c.strokeStyle='rgba(255,236,160,.8)';c.fillStyle='rgba(255,236,160,.1)';c.setLineDash([8,7]);c.lineWidth=2;c.beginPath();c.arc(sel.x,sel.y+10,r,0,Math.PI*2);c.fill();c.stroke();c.restore();}
 drawDefenseCrystal(c,g);
 // draw back to front: lower figures overlap upper ones
 const items=[...g.towers.filter(t=>!(g.drag?.moved&&g.drag.t===t)).map(t=>({y:t.y+16,f:()=>{if(t===g.towers[g.selected]){const b=t.box;c.save();c.strokeStyle='#fff2b7';c.lineWidth=3;c.shadowColor='#ffe08a';c.shadowBlur=10;tdRound(c,b.x0+1,b.y0+1,b.x1-b.x0-2,b.y1-b.y0-2,9);c.stroke();c.restore();}drawDefender(c,g,t);}})),...g.enemies.map(e=>({y:e.y+.5,f:()=>drawFoe(c,g,e)}))].sort((a,b)=>a.y-b.y);
 drawDefenseDead(c,g);for(const it of items)it.f();for(const t of g.towers)if(!(g.drag?.moved&&g.drag.t===t))drawLevelPips(c,t);if(g.drag?.moved){c.save();c.globalAlpha=.85;drawDefender(c,g,g.drag.t,{x:g.drag.x,y:g.drag.y+10});c.restore();}
 drawDefenseShots(c,g);drawDefenseFx(c,g);paintImpacts(c,g);drawDefenseTexts(c,g);drawBattleAtmosphere(c,g);c.restore();
 drawDefenseTop(c,g);if(!g.perk)drawDefenseBanner(c,g);
 if(g.ended){c.fillStyle='rgba(16,30,36,.55)';c.fillRect(0,0,TDW,TDH);}}
// Level tag centred at the bottom of the hero's own plate, a pill in the hero's colour (2026-12-21, user circled corner tags that sat on the seam
// with the next hero: unclear whose they were).
function drawLevelPips(c,t){const b=t.box;if(!b)return;c.save();const x=b.x1-7,y=b.y1-6,n=String(t.level);
c.font='900 26px Arial, sans-serif';c.textAlign='right';c.textBaseline='alphabetic';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#3a2208';c.strokeText(n,x,y);c.fillStyle='#ffffff';c.fillText(n,x,y);c.restore();}
const MERGE_STEP=1/120;
// Nest walls follow the painted frame (2026-12-17, user: "the walls are a square, the picture is wider"): measured from the cut-out
// well of battle-merge on the 720 x 520 canvas. Straight side walls NEST_L / NEST_R, a bowl-shaped floor NEST_FLOOR (polyline, the
// nest's feathers rise at the sides), eggs are dropped between NEST_DROP_L / NEST_DROP_R. Circle-vs-segment collisions.
const NEST_WIDE={W:720,H:520,L:30,R:690,DL:48,DR:672,FLOOR:[[30,345],[50,372],[72,398],[96,426],[122,449],[160,458],[210,466],[260,478],[300,486],[420,486],[460,478],[510,466],[560,458],[598,449],[624,426],[648,398],[670,372],[690,345]]};
// On a phone held upright (2026-12-25) the nest stands on its end: 520 wide and NEST_TALL_H high (about the same room for eggs), so the eggs are
// drawn ~40% bigger. The painted frame is scaled to 520 and its pillars are made longer (drawMergeBoard, NEST_TALL_CUT = the piece of pillar in the picture's px).
const NEST_K=520/720,NEST_TALL_CUT=[118,340],NEST_TALL_H=Math.round(520*NEST_K+2*(NEST_TALL_CUT[1]-NEST_TALL_CUT[0])*520/540*NEST_K);
const NEST_TALL={W:520,H:NEST_TALL_H,L:30*NEST_K,R:520-30*NEST_K,DL:48*NEST_K,DR:520-48*NEST_K,FLOOR:NEST_WIDE.FLOOR.map(([x,y])=>[x*NEST_K,NEST_TALL_H-(520-y)*NEST_K])};
let NEST=NEST_WIDE;
// An upright screen gets the tall field: every phone, and an iPad where the tall field is drawn at least as big as the wide one (2026-12-25). `room` = what the title and buttons need.
const FIELD_ROOM=220;
function fieldUpright(ratio){if(typeof window==='undefined')return false;const w=window.innerWidth,h=window.innerHeight;return w<=560?h>w:(h-FIELD_ROOM)/ratio>w/720}
function nestPick(){NEST=fieldUpright(NEST_TALL_H)?NEST_TALL:NEST_WIDE;return NEST}
function nestDropX(x,r){return Math.max(NEST.DL+r,Math.min(NEST.DR-r,x))}
function nestHit(x,y,r){if(x-r<NEST.L||x+r>NEST.R)return true;for(let i=1;i<NEST.FLOOR.length;i++){const [ax,ay]=NEST.FLOOR[i-1],[bx,by]=NEST.FLOOR[i],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));if(Math.hypot(x-ax-u*dx,y-ay-u*dy)<r)return true}return false}
function nestFloorY(x,r){let lo=60,hi=NEST.H+20;if(nestHit(x,lo,r))return lo;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(nestHit(x,m,r))hi=m;else lo=m}return lo}
function constrainEgg(b){if(b.x-b.r<NEST.L){b.x=NEST.L+b.r;if(b.vx<0)b.vx=-b.vx*.25;}if(b.x+b.r>NEST.R){b.x=NEST.R-b.r;if(b.vx>0)b.vx=-b.vx*.25;}
 for(let i=1;i<NEST.FLOOR.length;i++){const [ax,ay]=NEST.FLOOR[i-1],[bx,by]=NEST.FLOOR[i],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((b.x-ax)*dx+(b.y-ay)*dy)/(dx*dx+dy*dy))),cx=ax+u*dx,cy=ay+u*dy,ox=b.x-cx,oy=b.y-cy,d=Math.hypot(ox,oy);if(d>=b.r)continue;
  const nx=d>.001?ox/d:0,ny=d>.001?oy/d:-1;b.x+=nx*(b.r-d);b.y+=ny*(b.r-d);const vn=b.vx*nx+b.vy*ny;if(vn<0){const impact=-vn,k=impact>70?1.18:1;b.vx-=k*vn*nx;b.vy-=k*vn*ny;if(impact>70)b.squash=Math.min(.2,impact/1800);}if(ny<-.3)b.floor=1;}}
function mergePair(g,a,b){const k=a.k+1,r=EGGS[k].r,egg={x:(a.x+b.x)/2,y:(a.y+b.y)/2,k,r,vx:(a.vx+b.vx)*.35,vy:Math.min(-28,(a.vy+b.vy)*.2),age:0,angle:((a.angle||0)+(b.angle||0))/2,spin:0,squash:.2};if(r<a.r)egg.from=a.r*1.25/r;constrainEgg(egg);g.balls=g.balls.filter(v=>v!==a&&v!==b);g.balls.push(egg);if(k>=MERGE_RICH&&k>(g.top||0)&&k<EGGS.length-1)g.say=[g.clock,k];if(k>MERGE_TWIN)g.callT=0;g.top=Math.max(g.top||0,k);const points=2**k*10;g.score+=points;g.combo=(g.clock-(g.lastMergeAt??-100)<1.4?(g.combo||0)+1:1);g.lastMergeAt=g.clock;egg.pop=1;mergePaint(g,1,egg.x,egg.y,r*(4+k*.35),.6);mergePaint(g,0,egg.x,egg.y,r*(3.4+k*.3),.7,.05);mergePaint(g,3,egg.x,egg.y,r*2.2,.55,0,2.4);if(k>=4)mergePaint(g,0,egg.x,egg.y,r*7,.9,.12);if(!motionAllowed())miniEvent(g,egg.x,egg.y,'+'+points+(g.combo>1?' · CHAIN '+g.combo:''),EGGS[k].c);if(motionAllowed()){g.fx=g.fx||[];g.bursts=g.bursts||[];g.bursts.push({x:egg.x,y:egg.y,r,c:EGGS[k].c,t:0,big:k>=4,text:'+'+points,chain:g.combo>1?'CHAIN ×'+g.combo:''});const n=12+k*2;for(let i=0;i<n&&g.fx.length<120;i++){const angle=i*Math.PI*2/n+Math.random()*.3,sp=150+Math.random()*170+k*12;g.fx.push({x:egg.x+Math.cos(angle)*r*.6,y:egg.y+Math.sin(angle)*r*.6,vx:Math.cos(angle)*sp,vy:Math.sin(angle)*sp-60,color:EGGS[k].c,life:.55+Math.random()*.35,max:.9,size:3+Math.random()*4+k*.4,star:i%3===0});}for(const old of [a,b])for(let i=0;i<4;i++){const angle=Math.random()*Math.PI*2;g.fx.push({x:old.x,y:old.y,vx:Math.cos(angle)*120,vy:Math.sin(angle)*120-120,color:EGGS[old.k].c,life:.6,max:.6,shard:old.k,size:old.r*.35,rot:Math.random()*6,vr:(Math.random()-.5)*12});}g.shake=Math.max(g.shake||0,k>=4?.35:.15);}if(k===EGGS.length-1&&!g.finale){g.finaleAt=g.clock;g.miniFX=[];g.finale=g.clock+MERGE_FINALE_S;g.cooldown=MERGE_FINALE_S;g.overflow=0;if(g.bursts?.length)g.bursts[g.bursts.length-1].text='';g.shake=Math.max(g.shake||0,.6);}return false;}
// Two 9s always find each other (2026-12-25, user: "it must reach the 10th, it must not fall out at the 9th"): after MERGE_CALL_S side by side in one
// nest without touching, the two Rainbow crystals rise, glide through the others on a thread of light and join. The nest cannot fill up meanwhile.
// The same holds for every step above (MERGE_TWIN = the first of these kinds).
const MERGE_CALL_S=1.6,MERGE_CALL_V=210,MERGE_TWIN=8;
function mergeCall(g,h){if(g.finale){g.callT=0;return}let two=g.balls.filter(b=>b.call);if(two.length!==2||two[0].k!==two[1].k){for(const b of two){b.call=0;b.vx=b.vy=0}two=[];for(let k=EGGS.length-2;k>=MERGE_TWIN&&two.length<2;k--)two=g.balls.filter(b=>b.k===k).slice(0,2)}if(two.length<2){g.callT=0;return}g.callT=(g.callT||0)+h;if(g.callT<MERGE_CALL_S)return;g.overflow=0;
 const [a,b]=two;if(!a.call){a.call=b.call=1;g.balls=[...g.balls.filter(v=>v!==a&&v!==b),a,b];miniEvent(g,NEST.W/2,172,'They found each other!','#ffe998')}
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,v=Math.min(MERGE_CALL_V,60+(g.callT-MERGE_CALL_S)*260);a.vx=dx/d*v;a.vy=dy/d*v;b.vx=-dx/d*v;b.vy=-dy/d*v}
function drawMergeCall(c,g){const two=g.balls.filter(b=>b.call);if(two.length!==2)return;const [a,b]=two;c.save();c.lineCap='round';for(const [w,al] of [[26,.16],[12,.3],[4,.9]]){c.strokeStyle='rgba(255,240,190,'+al+')';c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}c.restore()}
function stepEggPhysics(g,h){mergeCall(g,h);for(const b of g.balls){if(b.call){b.age+=h;b.x+=b.vx*h;b.y+=b.vy*h;continue}b.age+=h;if(b.floor)b.vx*=Math.exp(-3*h);b.floor=0;b.vy+=440*h;b.x+=b.vx*h;b.y+=b.vy*h;b.vx*=Math.exp(-.75*h);b.angle=(b.angle||0)+b.vx*h/b.r*.45;b.squash=Math.max(0,(b.squash||0)-h*1.4);b.pop=Math.max(0,(b.pop||0)-h*2.1);constrainEgg(b);if(!b.landed&&b.squash>.06){b.landed=1;mergePaint(g,3,b.x,b.y+b.r*.85,b.r*2.4,.4,0,1.8);mergePaint(g,0,b.x,b.y+b.r*.8,b.r*1.8,.35);}}const merged=new Set();for(let pass=0;pass<6;pass++){for(let i=0;i<g.balls.length;i++)for(let j=i+1;j<g.balls.length;j++){const a=g.balls[i],b=g.balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),sum=a.r+b.r,same=a.k===b.k&&a.k<EGGS.length-1&&!merged.has(a)&&!merged.has(b);/* twins join as soon as they LOOK touching: eggs are drawn MERGE_EGG_FIT bigger than their circles */if(d>(same?sum*MERGE_EGG_FIT+1:sum+.05)||(a.call||b.call)&&!same)continue;if(same){if(mergePair(g,a,b))return;merged.add(g.balls[g.balls.length-1]);i=-1;break;}const nx=d>.001?dx/d:1,ny=d>.001?dy/d:0,ia=1/(a.r*a.r),ib=1/(b.r*b.r),mass=ia+ib,over=Math.max(0,sum-d-.02)*.8;a.x-=nx*over*ia/mass;a.y-=ny*over*ia/mass;b.x+=nx*over*ib/mass;b.y+=ny*over*ib/mass;const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel<0){const impulse=-(1+(rel< -80?.12:0))*rel/mass;a.vx-=impulse*nx*ia;a.vy-=impulse*ny*ia;b.vx+=impulse*nx*ib;b.vy+=impulse*ny*ib;if(rel< -100){a.squash=b.squash=Math.min(.16,-rel/2000);}}}for(const b of g.balls)constrainEgg(b);} }
// The Celestial Dragon is born (2026-12-25): the other eggs burst one after another, the dragon egg floats to the middle and grows, then the result.
const MERGE_FINALE_S=4.2,MERGE_FULL_S=3;
function stepMergeFinale(g,h){const t=g.clock-g.finaleAt,top=g.balls.find(b=>b.k===EGGS.length-1);for(const b of g.balls){b.age+=h;b.squash=Math.max(0,(b.squash||0)-h*1.4);b.pop=Math.max(0,(b.pop||0)-h*2.1);b.vx=b.vy=0}
 if(top){const k=Math.min(1,h*2.6);top.x+=(NEST.W/2-top.x)*k;top.y+=(NEST.H*(NEST.H<600?.57:.5)-top.y)*k;top.angle=(top.angle||0)*(1-k);top.r=EGGS[top.k].r*(1+.42*Math.min(1,t/1.6))}
 if(t>.35&&g.balls.length>1&&t>=(g.finalePop||0)){g.finalePop=t+Math.min(.14,1.8/g.balls.length);const b=g.balls.filter(v=>v!==top).sort((x,y)=>x.y-y.y)[0];if(b){g.balls=g.balls.filter(v=>v!==b);mergePaint(g,1,b.x,b.y,b.r*3.6,.5);mergePaint(g,3,b.x,b.y,b.r*2.4,.45)}}}
function drawMergeFinale(c,g){const t=g.clock-g.finaleAt;mergeWords(c,Math.min(1,t*2),NEST.H<600?66:NEST.H*.5-250,mergeDragonName(EGGS.length-1),'You did it all')}
// The first egg of every step from the Midnight egg on: big words over the nest for MERGE_SAY_S, the game goes on.
const MERGE_SAY=['Small, but full of stars','Merge two: a dragon hatches','You won! Can you go higher?','One more: the greatest of all'],MERGE_SAY_S=3.2,MERGE_SHRINK_S=1.1;   // SHRINK: the Midnight egg appears as big as the two 9s and packs itself together
function drawMergeSay(c,g){const t=g.clock-g.say[0];if(t<0||t>MERGE_SAY_S)return;mergeWords(c,Math.min(1,t*3,(MERGE_SAY_S-t)*2),NEST.H<600?170:196,EGGS[g.say[1]].name+'!',MERGE_SAY[g.say[1]-MERGE_RICH])}
function mergeWords(c,a,y,head,line){const wide=NEST.H<600,K=wide?.9:1;c.save();c.globalAlpha=a;c.textAlign='center';c.lineJoin='round';for(const [txt,size,dy,col] of [[head,46*K,0,'#ffe07a'],[line,24*K,34*K,'#fff8e6']]){c.font='800 '+Math.round(size)+'px Georgia,serif';c.lineWidth=size*.16;c.strokeStyle='#3a2458';c.strokeText(txt,NEST.W/2,y+dy);c.fillStyle=col;c.fillText(txt,NEST.W/2,y+dy)}c.restore()}
// The nest is too full: a red line at the limit and a clear count; joining two eggs or a lower stack stops it.
function drawNestFull(c,g){const left=Math.max(0,MERGE_FULL_S-g.overflow);c.save();c.strokeStyle='rgba(229,72,94,.85)';c.lineWidth=3;c.setLineDash?.([12,8]);c.beginPath();c.moveTo(NEST.L,140);c.lineTo(NEST.R,140);c.stroke();c.setLineDash?.([]);c.restore();canvasPill(c,'Nest is full! '+Math.ceil(left)+' s',NEST.W/2,119,220,'#a3302a')}
function updateMerge(dt){const g=game;if(!g||g.ended||gamePaused)return;g.physicsCarry=(g.physicsCarry||0)+Math.min(.1,Math.max(0,dt));let steps=0;while(g.physicsCarry+1e-9>=MERGE_STEP&&steps++<12){g.physicsCarry-=MERGE_STEP;g.clock+=MERGE_STEP;g.cooldown=Math.max(0,g.cooldown-MERGE_STEP);tickMiniFX(g,MERGE_STEP);if(g.finale)stepMergeFinale(g,MERGE_STEP);else stepEggPhysics(g,MERGE_STEP);if(g.ended)return;if(g.finale&&g.clock>=g.finale){endMerge(true);return;}const overflow=g.balls.some(b=>b.age>2&&b.y-b.r<140&&Math.abs(b.vy)<65);g.overflow=overflow?g.overflow+MERGE_STEP:Math.max(0,g.overflow-MERGE_STEP*2);if(g.overflow>=MERGE_FULL_S&&!g.finale){endMerge(false);return;}}
g.fx=(g.fx||[]).filter(p=>(p.life-=dt)>0);for(const p of g.fx){p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.shard?520:160)*dt;p.vx*=Math.exp(-2.2*dt);if(p.rot!==undefined)p.rot+=p.vr*dt;}g.bursts=(g.bursts||[]).filter(b=>(b.t+=dt)<1.1);g.shake=Math.max(0,(g.shake||0)-dt);mergeHUD();}
function eggLanding(g){const r=EGGS[g.next].r,x=nestDropX(g.dropX,r);let y=nestFloorY(x,r),contact=null;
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
 const r=EGGS[g.next].r,x=nestDropX(g.dropX,r);
 drawEgg(c,x,64,r,g.next);
}
function drawMerge(){const c=$('#game').getContext('2d'),g=game;c.save();if(g.shake>0&&motionAllowed())c.translate((Math.random()-.5)*16*g.shake,(Math.random()-.5)*16*g.shake);drawMergeHolo(c,g);drawMergeBoard(c);
if(!g.ended)drawNestAim(c,g);
drawMergeCall(c,g);for(const b of motionAllowed()?(g.bursts||[]):[])drawMergeBurst(c,b,'back');for(const b of g.balls){c.save();c.translate(b.x,b.y);const squash=motionAllowed()?(b.squash||0):0,pop=motionAllowed()?(b.pop||0):0,grow=pop?1+Math.sin((1-pop)*Math.PI*2.6)*pop*.32-(pop>.85?(pop-.85)*3.2:0):1;c.rotate(motionAllowed()?Math.max(-.35,Math.min(.35,b.angle||0)):0);const shrink=b.from&&motionAllowed()&&b.age<MERGE_SHRINK_S?1+(b.from-1)*Math.pow(1-b.age/MERGE_SHRINK_S,2):1;c.scale((1+squash)*grow*shrink,(1-squash)*grow*shrink);const gp=.5+.5*Math.sin((motionAllowed()?performance.now()/1000:0)*MERGE_GLOW_SPEED+b.x*.013+b.k*1.7);drawEgg(c,0,0,b.r,b.k,mergeGlowOn()?[EGGS[b.k].c,Math.max(40*pop,(3+b.r*.05)*(.6+.4*gp))]:(pop>.2?[EGGS[b.k].c,40*pop]:null));if(pop>.55){c.globalCompositeOperation='lighter';c.globalAlpha=(pop-.55)*1.6;c.fillStyle='#fff';c.beginPath();c.arc(0,0,b.r*1.02,0,Math.PI*2);c.fill();}c.restore();}{const gt=motionAllowed()?performance.now()/1000:0;for(const b of g.balls)drawEggShine(c,b,gt);}if(motionAllowed())drawMergeFx(c,g);{const now=performance.now()/1000,dt=Math.min(.05,now-(g.paintAt||now));g.paintAt=now;drawMergePaint(c,g,dt);}drawMiniFX(c,g);if(g.overflow>0&&!g.finale)drawNestFull(c,g);if(g.finale)drawMergeFinale(c,g);else if(g.say)drawMergeSay(c,g);c.restore();if(g.ended&&!g.won){c.fillStyle='#eef6fc90';c.fillRect(0,0,NEST.W,NEST.H)}}
// Hologram nest (2026-12-17, user: "not a pale flat colour, a cellular hologram"): the painted board's dark teal well is cut out
// once per picture (pixels by "teal-ness": greener / bluer than red, dark, saturated; MERGE_BOARD_MIX = how much), so the
// animated hex-cell hologram drawn under it (drawMergeHolo) shows through; frame, flowers and gems keep their colours.
const MERGE_BOARD_TINT=[.9,.97,.95],MERGE_BOARD_MIX=1;let mergeBoardCache=null;
function mergeBoardBitmap(){const img=artBitmap('battle-merge');if(!img?.complete||!img.naturalWidth)return null;if(mergeBoardCache?.src===img.src)return mergeBoardCache.cv;let cv=img;try{const w=img.naturalWidth,h=img.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,w,h),p=d.data,[tr,tg,tb]=MERGE_BOARD_TINT,cl=v=>v<0?0:v>1?1:v;for(let i=0;i<p.length;i+=4){const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0,t=cl(((g+b)/2-r-.12)/.15)*cl((.78-mx)/.16)*cl((sat-.35)/.15)*MERGE_BOARD_MIX;if(!t)continue;p[i+3]=p[i+3]*(1-t)}x.putImageData(d,0,0);cv=k}catch(e){cv=img}mergeBoardCache={src:img.src,cv};return cv}
// Nest background: a still dark dusk sky painting (merge-sky; user 2026-12-18: "a sky, not honeycombs, dark, closer to the game"). MERGE_HOLO_HEX = hex radius; MERGE_HOLO_LIT = how many cells glow at a time.
const MERGE_HOLO_HEX=22,MERGE_HOLO_LIT=0;let mergeHoloGrid=null;
function mergeHexPath(c,x,y,s){c.moveTo(x+s,y);for(let i=1;i<6;i++)c.lineTo(x+s*Math.cos(i*Math.PI/3),y+s*Math.sin(i*Math.PI/3));c.closePath()}
function mergeHoloCells(){const s=MERGE_HOLO_HEX,dx=s*1.5,dy=s*Math.sqrt(3),out=[];for(let i=-1;i*dx<760;i++)for(let j=-1;j*dy<560;j++)out.push([i*dx,j*dy+(i&1?dy/2:0)]);return out}
function drawMergeHolo(c,g){
 const bg=c.createLinearGradient(0,0,0,NEST.H);bg.addColorStop(0,'#23285c');bg.addColorStop(.6,'#3a3a72');bg.addColorStop(1,'#2f5a72');c.fillStyle=bg;c.fillRect(-20,-20,NEST.W+40,NEST.H+40);
 // still dusk sky painting (cover, cropped at the sides): no animation, it must not draw the eye
 const sky=artBitmap('merge-sky');if(sky?.complete&&sky.naturalWidth){const h=NEST.H+40,w=h*sky.naturalWidth/sky.naturalHeight;c.drawImage(sky,NEST.W/2-w/2,-20,w,h)}
}
// Egg glow: a soft halo in the egg's colour that breathes (phase per egg, stronger for higher eggs) and a rim light.
const MERGE_GLOW_SPEED=2.2;
function mergeGlowOn(){return typeof document==='undefined'||!document.documentElement.classList.contains('fx-noglow')}
function drawEggGlow(c,b,t){const col=EGGS[b.k].c,phase=(b.x*.013+b.k*1.7),p=.5+.5*Math.sin(t*MERGE_GLOW_SPEED+phase),str=.8+.05*b.k,R=b.r*(1.7+.25*p),gr=c.createRadialGradient(b.x,b.y,b.r*.55,b.x,b.y,R);
 gr.addColorStop(0,mergeRgba(col,(.55+.35*p)*str));gr.addColorStop(.45,mergeRgba(col,(.28+.22*p)*str));gr.addColorStop(1,mergeRgba(col,0));c.fillStyle=gr;c.beginPath();c.arc(b.x,b.y,R,0,Math.PI*2);c.fill()}
function mergeRgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${Math.max(0,Math.min(1,a)).toFixed(3)})`}
function drawEggShine(c,b,t){c.save();c.globalCompositeOperation='lighter';
 // a little star glint travelling over each egg every few seconds
 const cyc=(t*.32+b.k*.21+b.x*.002)%1;if(cyc<.18){const f=cyc/.18,a=Math.sin(f*Math.PI),gx=b.x-b.r*.42+f*b.r*.3,gy=b.y-b.r*.5+f*b.r*.12,L=b.r*.32*a;c.strokeStyle=`rgba(255,255,255,${.9*a})`;c.lineWidth=1.6;c.beginPath();c.moveTo(gx-L,gy);c.lineTo(gx+L,gy);c.moveTo(gx,gy-L);c.lineTo(gx,gy+L);c.stroke();c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.arc(gx,gy,2+b.r*.03,0,Math.PI*2);c.fill()}
 c.restore()}
function drawMergeBoard(c){const img=mergeBoardBitmap();if(NEST===NEST_TALL)return void drawMergeBoardTall(c,img||artBitmap('battle-merge'));if(!img){drawArtScene(c,'battle-merge',720,520,1);return}const W=img.width,H=img.height,sc=Math.max(720/W,520/H),sw=720/sc,sh=520/sc;c.drawImage(img,(W-sw)/2,(H-sh)/2,sw,sh,0,0,720,520)}
// The frame for the upright nest: the picture's top, its pillars twice more (mirrored, so vines and columns run on without a seam), its bottom.
function drawMergeBoardTall(c,img){if(!img||img.complete===false)return;const W=img.width||img.naturalWidth,H=img.height||img.naturalHeight,s=520/H*NEST_K,sw=720/520*H,sx=(W-sw)/2,u=H/540,[a,b]=NEST_TALL_CUT.map(v=>v*u),cut=b-a;let y=0;
 const strip=(sy,sh,flip)=>{const h=sh*s;if(flip){c.save();c.translate(0,y+h);c.scale(1,-1);c.drawImage(img,sx,sy,sw,sh,0,0,520,h+.6);c.restore()}else c.drawImage(img,sx,sy,sw,sh,0,y,520,h+.6);y+=h};
 strip(0,b);strip(a,cut,true);strip(a,cut);strip(b,H-b)}
// Merge effects: a flash and two shock rings, turning light rays, sparks with trails, shards of the two old eggs.
function drawMergeBurst(c,b){
 const t=b.t,R=b.r,col=b.c;c.save();c.globalCompositeOperation='lighter';
 if(t<.45){const a=1-t/.45,rays=b.big?12:8;c.save();c.translate(b.x,b.y);c.rotate(t*2.4);c.globalAlpha=a*.55;
  for(let i=0;i<rays;i++){c.rotate(Math.PI*2/rays);const g=c.createLinearGradient(0,0,0,-R*(2.2+t*5));g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(-R*.14,0);c.lineTo(0,-R*(2.2+t*5));c.lineTo(R*.14,0);c.fill();}c.restore();}
 if(t<.35){const a=1-t/.35,rad=R*(1+t*4.5),g=c.createRadialGradient(b.x,b.y,0,b.x,b.y,rad);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.35,col+'cc');g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,rad,0,Math.PI*2);c.fill();}
 for(const [d,w] of [[0,10],[.12,6]]){const tt=t-d;if(tt<0||tt>.55)continue;const a=1-tt/.55;c.globalAlpha=a;c.strokeStyle=d?'#fff':col;c.beginPath();c.arc(b.x,b.y,R*(1.05+tt*5.2),0,Math.PI*2);c.globalAlpha=a*.3;c.lineWidth=w*a+13;c.strokeStyle=col;c.stroke();c.globalAlpha=a;c.lineWidth=w*a+1;c.strokeStyle=d?'#fff':col;c.stroke();}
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
 for(const b of g.bursts||[]){const t=b.t,sc=t<.18?.3+t/.18*1.1:t<.3?1.4-(t-.18)/.12*.4:1,a=t>.8?1-(t-.8)/.3:1;c.save();c.globalAlpha=Math.max(0,a);c.translate(Math.max(80,Math.min(640,b.x)),b.y-b.r-18-t*40);c.scale(sc,sc);c.textAlign='center';c.font='900 34px WonderStory';c.lineWidth=7;c.strokeStyle='#3a1a00';c.strokeText(b.text,0,0);const tg=c.createLinearGradient(0,-26,0,4);tg.addColorStop(0,'#fff8d0');tg.addColorStop(1,'#ffc23a');c.fillStyle=tg;c.fillText(b.text,0,0);if(b.chain){c.font='900 20px WonderStory';c.lineWidth=5;c.strokeText(b.chain,0,24);c.fillStyle='#8affd0';c.fillText(b.chain,0,24);}c.restore();}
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
