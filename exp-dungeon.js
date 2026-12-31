'use strict';
let expParty=[];
// EXP Forest base XP grows with her level (economy pass 2026-12-11; was a flat 450). Placeholders.
const EXP_FOREST_BASE=300,EXP_FOREST_PER_LV=2;function expBaseXP(){return EXP_FOREST_BASE+EXP_FOREST_PER_LV*level()}
function expAwardPreview(size){return Math.min(Math.max(0,WonderProgress.xpCap-S.xp),Math.floor(expBaseXP()*(1+size*.5)*(1+(typeof xpBonusNow==='function'?xpBonusNow():stats().expBonus)/100)*WonderProgress.potMul(S)*WonderProgress.server(S).mul));}
function expDungeonCard(){const a=WonderProgress.daily(S),max=level()>=1500;return `<section class="sanctuary-gate">${artImage('scene-exp','The celestial EXP sanctuary','sanctuary-art')}<div class="sanctuary-shade"></div><div><span class="sanctuary-label">${uiIcon('exp')}DAILY EXP</span><h2>EXP Forest</h2><small>${max?'MAX LEVEL':WonderProgress.entries(S).left+' / 2 entries'} · Solo ${xpFmt(expAwardPreview(0))} XP · Party up to ×2</small><button class="primary" onclick="go('expLobby')">${uiIcon('party')}Choose party</button></div></section>`;}

// EXP Forest, the page before the walk (2027-01-01, one look with the other fights: lbyPage in crowdfight.js): the clearing itself. She stands there with the two friends who come along, the Keeper
// of Starlight waits; below the six friends as squares, one line (EXP, entries of the day) and one button. The fight goes on in the very same clearing (expScene, expAllies).
const EXP_CLS={nyra:'caster',kael:'paladin',pip:'saber',vesper:'assassin',briar:'summoner',orin:'caster'};
let expTouched=false;
function expPartyInit(){if(expTouched)return;expTouched=true;if(expParty.length)return;let l=null;try{l=JSON.parse(localStorage.getItem('wow-exp-party')||'null')}catch{}expParty=(Array.isArray(l)?l:['nyra','kael']).filter(id=>ADVENTURERS.some(b=>b.id===id)).slice(0,2)}
function expLobby(){
 expPartyInit();const max=level()>=1500,left=WonderProgress.entries(S).left,n=expParty=expParty.filter(id=>ADVENTURERS.some(b=>b.id===id)).slice(0,2),buy=!max&&expBuyMax()>0,pot=WonderProgress.potState(S),own=['expPot3','expPot2','expPot15'].find(id=>WonderGear.bagCount(S,id));
 const potPic=pot.ms>0?'forge-expPot'+(pot.m===1.5?'15':pot.m):'forge-'+(own||'expPot2');bagArtVars();
 lbyPage({cls:'lby-exp',bg:'mat-arena-forest',name:'EXP Forest',back:"go('home')",bare:true,
  row:ADVENTURERS.map(b=>[portrait(b.id),b.name.split(' ')[0],`toggleExpAlly('${b.id}')`,n.includes(b.id)]),
  line:`<b>+${xpFmt(expAwardPreview(n.length))} EXP</b> · ${max?'Highest level':left?left+' left today':'Back at 00:00 UTC'}${buy?` <button onclick="expBuyPop()" aria-label="Buy an entry">${denPlain}+</button>`:''}`,
  play:[max||left||!buy?'Enter':'Buy an entry',left?'startExpDungeon()':'expBuyPop()',max||!left&&!buy],
  pics:[[`<img src="${artPath(potPic)}" alt="">`,pot.ms>0?pot.m+'x · '+xpPotLabel().split('· ')[1]:'Potion',`bagOpen('i:${own||'expPot2'}')`],['scroll','Rules','expRules()']]});
 crwHunt({calm:1,bg:'mat-arena-forest',pw:2/3,ring:.45,y:($('#main')?.clientWidth||900)<561?.5:.6,team:n.map(id=>{const b=ADVENTURERS.find(b=>b.id===id);return {name:b.name.split(' ')[0],art:id,cls:EXP_CLS[id],col:b.color}}),foe:{art:'keeper'}});}
function expRules(){howPop('EXP Forest',[[howPic('mat-arena-forest','cover'),'Three foes, one clearing','They come one after another; the last is the Keeper.'],[portrait('kael'),'Friends bring EXP','Each one adds half: two friends double it.'],[`<img src="${artPath('forge-expPot2')}" alt="">`,'EXP Potions work here','1.5, 2 or 3 times the EXP for an hour.']],'Two walks a day, new ones at 00:00 UTC.')}
function toggleExpAlly(id){if(!ADVENTURERS.some(b=>b.id===id))return;expTouched=true;if(expParty.includes(id))expParty=expParty.filter(x=>x!==id);else{if(expParty.length>1)expParty.shift();expParty.push(id)}try{localStorage.setItem('wow-exp-party',JSON.stringify(expParty))}catch{}expLobby();}
// ---- the fight in the clearing
function expScene(c,LW,LH,OY){const im=artBitmap('mat-arena-forest');if(!im?.complete||!im.naturalWidth)return false;const k=Math.max(LW/im.naturalWidth,LH/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;c.drawImage(im,(LW-w)/2,Math.min(0,Math.max(LH-h,OY+350-h*.445)),w,h);return true}
// the friends stand behind her, one farther back, one nearer; a helper's blow is seen: the knight runs in, the mage throws a comet
const EXP_AT=[[-88,-58],[-158,8]];
function expAllies(c,g,h,front){
 (g.expRun?.party||[]).forEach((id,i)=>{if((i===1)!==front)return;const b=ADVENTURERS.find(b=>b.id===id),e=g.crawl.enemy,x=h.x+EXP_AT[i][0],y=h.y+EXP_AT[i][1],t=motionAllowed()?(g.clock-(g.expHit?.[id]??-9))/.62:9,near=!!ARF_NEAR[EXP_CLS[id]],on=t>=0&&t<1,go=on&&near?Math.sin(Math.PI*Math.min(1,t)):0,moving=motionAllowed()&&Math.hypot(h.tx-h.x,h.ty-h.y)>2;
  const X=x+(e.x-110-x)*go,Y=y+(e.y+6-y)*go*.8-(moving?Math.abs(Math.sin(g.clock*8+i))*5:0),H=i?172:160;
  c.save();c.globalAlpha=.3;c.fillStyle='#2f1f4a';c.beginPath();c.ellipse(X,y+(e.y+6-y)*go*.8+2,H*.2,7,0,0,7);c.fill();c.restore();
  c.save();c.shadowColor='rgba(255,252,240,.95)';c.shadowBlur=CRAWL_RIM;drawArtSprite(c,id,X,Y,H*.8,H);c.restore();
  if(on&&!near&&t<.6&&g.enemy.hp>0){const p=t/.6,z=74,ex=e.x,ey=e.y-(g.enemy.boss?110:70),sx=X+34,sy=Y-H*.6,an=Math.atan2(ey-sy,ex-sx);c.save();c.translate(sx+(ex-sx)*p,sy+(ey-sy)*p);c.rotate(an);arfPic(c,EXP_CLS[id]==='summoner'?0:1,b.color,-z*.8,-z*.5,z,z);c.restore()}});}
// The next foe comes to her: no doors, no other hall.
function expNext(g,dt){const a=g.crawl;g.expWait=(g.expWait||0)+dt;if(g.expWait<.8)return;g.expWait=0;const {x,y}=a.hero;g.stage++;crawlRoom(g);Object.assign(a.hero,{x,y});if(a.pets)for(const p of a.pets)[p.x,p.y]=petSpot(a.hero,p.i);a.enemy.x=900;g.expIn=g.clock;battleEnemy();battleLog(g.stage===2?'The Keeper of Starlight appears!':'The next guardian comes.')}
function expComes(g){if(g.expIn==null)return;const f=Math.min(1,(g.clock-g.expIn)/.75);g.crawl.enemy.x=520+380*Math.pow(1-f,2);if(f>=1)g.expIn=null}
function createExpDungeon(){return {id:'moonfall',name:'EXP Forest',label:'THE PATH OF GROWTH',boss:'Keeper of Starlight',enemy:['Starlight Sentinel','Astral Guardian','Keeper of Starlight'],recommended:level(),difficulty:Math.max(.7,stats().attack/220),color:'#c1bdff',gold:0,wishes:0,xp:450};}
function startExpDungeon(){if(game?.running&&!game.ended)return;const party=[...new Set(expParty.filter(id=>ADVENTURERS.some(b=>b.id===id)))].slice(0,2);if(!WonderProgress.consume(S)){expLobby();if(level()<1500&&expBuyMax())return expBuyPop();toast(level()>=1500?heroNm()+' has reached level 1500.':'Both daily entries have been used.');return;}const run={party:[...party],multiplier:1+party.length*.5,baseXP:expBaseXP(),day:S.expDungeon.day};save();stopGame();screen='dungeon';document.body.dataset.screen=screen;nav();$('#main').scrollTop=0;startBattle('exp','moonfall',run);}
function expSupport(g,dt){if(g.mode!=='exp'||g.ended||g.crawl?.exitReady||!g.crawl?.engaged||g.enemy.hp<=0)return false;g.supportCD=(g.supportCD||2.5)-dt;if(g.supportCD>0)return false;g.supportCD=2.5;for(const id of g.expRun.party){if(g.ended||g.crawl.exitReady)break;const bot=ADVENTURERS.find(b=>b.id===id);(g.expHit??={})[id]=g.clock;battleDamage(Math.round(g.stats.attack*.2));battleLog(bot.name.split(' ')[0]+' supports '+heroNm()+'.');}return g.ended||g.crawl.exitReady;}
function endExpDungeon(g,won){const lv0=level();if(won){S.expDungeon.completed++;if(typeof vowWin==='function')vowWin();if(typeof trailTick==='function')trailTick('expdun')}const earned=gain(0,0,won?Math.floor(g.expRun.baseXP*g.expRun.multiplier*WonderProgress.potMul(S)*sideMul()):0),left=WonderProgress.entries(S).left,lv=level(),up=lv-lv0;
 // The shared result window (2026-12-24; was a plain card with three lines of text): EXP won, the level bar, Once more while entries are left.
 const p=WonderProgress.into(S.xp),pct=lv>=1500?100:Math.max(1,Math.min(100,p.cur/p.need*100)),again=left>0&&lv<1500;
 resultShow({title:won?'Victory!':'Not this time',kicker:'EXP Forest · ×'+g.expRun.multiplier+' EXP',win:won,stars:won?3:0,
  body:`<div class="xf-res">${won?`<b>+${xpFmt(earned.xp)} EXP</b>`:'<span>Grow stronger and come back!</span>'}<span>Lv. ${lv}${up>0?` <em>+${up}</em>`:''}</span><div><i style="width:${pct}%"></i></div></div>`,
  buttons:[...(again?[[won?`Once more · ${left}`:'Try again','gold','startExpDungeon()']]:[]),...(won?[]:[['Upgrade',again?'violet':'gold',"openScreen('powerHall')"]]),['Done',again||!won?'violet':'gold',"openScreen('expLobby')"]]});battleHUD();}

// EXP Forest purchases (user photo 2026-12-14 of the reference's Number of purchases: SVIP 9 three a day, SVIP 12 four). Bought entries
// come on top of the 2 free ones, only for that UTC day (unused ones burn at 00:00 UTC). Placeholders.
const EXP_BUY_PRICE=40;
function expBuyMax(){return typeof Patron!=='undefined'?Patron.perk(S,'expBuy')||0:0}
let expBuyN=1;
function expBuyPop(){const a=WonderProgress.daily(S),b=a.bought||0,max=expBuyMax(),room=Math.max(0,max-b),lv=typeof Patron!=='undefined'?Patron.level(S):0;expBuyN=Math.max(room?1:0,Math.min(expBuyN,room));
  const v=typeof Patron!=='undefined'?Patron.perks.expBuy.v:[];let nx=-1;for(let k=lv+1;k<v.length;k++)if(v[k]>max){nx=k;break}
  const crown=(n,txt,cls)=>`<div class="mb-lv ${cls}"><span>${wico('crown')}<b>SVIP ${n}</b></span><small>${txt}</small></div>`;
  popup(`<div class="md-pop mb-pop"><h2>Number of purchases</h2><p>${max?`Spend <b>${fmt(expBuyN*EXP_BUY_PRICE)}</b> prisms to buy <b>${expBuyN}</b> EXP Forest entr${expBuyN===1?'y':'ies'}?`:'EXP Forest entries can be bought from SVIP '+(nx>0?nx:4)+'.'}</p>
    <div class="mb-row">${crown(lv,`Can buy <b>${b}/${max}</b> a day`,'now')}${nx>0?`<i>➜</i>${crown(nx,`Can buy <b>${v[nx]}</b> a day`,'next')}`:''}</div>
    ${max?`<div class="mb-step"><button onclick="expBuyN=Math.max(1,expBuyN-1);expBuyPop()">${denPlain}−</button><b>${expBuyN}</b><button onclick="expBuyN++;expBuyPop()">${denPlain}+</button></div>`:''}
    <div class="den-actions"><button class="den-gold" onclick="$('#modal').close();go('patron')">${denPlain}Upgrade SVIP</button><button class="den-gold" ${!room||(S.scales||0)<expBuyN*EXP_BUY_PRICE?'disabled':''} onclick="expBuy()">${denPlain}Buy Now</button></div></div>`);}
function expBuyRule(s,n,now){const a=WonderProgress.daily(s,now),b=a.bought||0,max=typeof Patron!=='undefined'?Patron.perk(s,'expBuy')||0:0;n=Math.min(n,max-b);if(n<1||(s.scales||0)<n*EXP_BUY_PRICE)return 0;s.scales-=n*EXP_BUY_PRICE;a.bought=b+n;s.expDungeon=a;return n}
function expBuy(){const n=expBuyRule(S,expBuyN);if(!n)return toast('Not enough prisms or no purchases left today');save();$('#modal').close();render();}
