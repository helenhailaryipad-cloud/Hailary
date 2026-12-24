'use strict';
let expParty=[];
// EXP Forest base XP grows with her level (economy pass 2026-12-11; was a flat 450). Placeholders.
const EXP_FOREST_BASE=300,EXP_FOREST_PER_LV=2;function expBaseXP(){return EXP_FOREST_BASE+EXP_FOREST_PER_LV*level()}
function expAwardPreview(size){return Math.min(Math.max(0,WonderProgress.xpCap-S.xp),Math.floor(expBaseXP()*(1+size*.5)*(1+(typeof xpBonusNow==='function'?xpBonusNow():stats().expBonus)/100)*WonderProgress.potMul(S)*WonderProgress.server(S).mul));}
function expDungeonCard(){const a=WonderProgress.daily(S),max=level()>=1500;return `<section class="sanctuary-gate">${artImage('scene-exp','The celestial EXP sanctuary','sanctuary-art')}<div class="sanctuary-shade"></div><div><span class="sanctuary-label">${uiIcon('exp')}DAILY EXP</span><h2>EXP Forest</h2><small>${max?'MAX LEVEL':WonderProgress.entries(S).left+' / 2 entries'} · Solo ${xpFmt(expAwardPreview(0))} XP · Party up to ×2</small><button class="primary" onclick="go('expLobby')">${uiIcon('party')}Choose party</button></div></section>`;}

// EXP Forest lobby (rebuilt 2026-12-24, it is opened every day): the painting, the EXP this run pays, three party places, six big ally
// cards and one gold button; no explanations.
function expLobby(){
 const max=level()>=1500,left=WonderProgress.entries(S).left,n=expParty=expParty.filter(id=>ADVENTURERS.some(b=>b.id===id)).slice(0,2),pot=WonderProgress.potState(S).ms>0,mul=['×1','×1.5','×2'][n.length];
 const face=id=>`<span class="xf-face">${portrait(id)}</span>`;
 const place=k=>{const b=ADVENTURERS.find(b=>b.id===n[k]);return b?`<button class="xf-slot on" onclick="toggleExpAlly('${b.id}')" aria-label="Remove ${b.name}">${denPlain}${face(b.id)}<b>${b.name.split(' ')[0]}</b><small>AI</small></button>`:`<div class="xf-slot"><span class="xf-face empty">+</span><b>Ally</b><small>+50% EXP</small></div>`};
 $('#main').innerHTML=`<div class="xf-room">
  <div class="xf-top"><button data-back onclick="go('home')" aria-label="Back">‹</button><h1>EXP Forest</h1><span class="xf-left${left?'':' none'}">${max?'MAX':left+' left today'}${!max&&expBuyMax()?`<button class="exp-plus" onclick="expBuyPop()" aria-label="Buy an entry">${denPlain}+</button>`:''}</span></div>
  <div class="xf-pic" style="background-image:url('${artPath('scene-exp')}')"><div class="xf-gain"><small>This run gives</small><b>+${xpFmt(expAwardPreview(n.length))} EXP</b>${pot?`<span class="exp-pot"><img src="${artPath('forge-expPot'+(WonderProgress.potMul(S)===1.5?'15':WonderProgress.potMul(S)))}" alt="">${esc(xpPotLabel())}</span>`:''}</div></div>
  <div class="xf-party"><div class="xf-slot on me"><span class="xf-face"><img src="${(typeof reinaFaceUrl==='function'&&reinaFaceUrl())||artPath('reina-avatar')}" alt=""></span><b>${esc(heroNm())}</b><small>Lv. ${level()}</small></div>${place(0)}${place(1)}<div class="xf-mul"><b>${mul}</b><small>EXP</small></div></div>
  <h2>Pick two allies</h2>
  <div class="xf-allies">${ADVENTURERS.map(b=>{const on=n.includes(b.id);return `<button class="xf-ally${on?' on':''}" aria-pressed="${on}" onclick="toggleExpAlly('${b.id}')">${denPlain}${face(b.id)}<b>${b.name.split(' ')[0]}</b><small>AI · ${b.role}</small>${on?'<i>✓</i>':''}</button>`}).join('')}</div>
  <button class="xf-go" ${max||!left&&!expBuyMax()?'disabled':''} onclick="${left?'startExpDungeon()':'expBuyPop()'}">${denPlain}${max?'Highest level reached':left?'Enter':expBuyMax()?'Buy an entry':'Back at 00:00 UTC'}</button></div>`;
 expFace();}
// The worn look's face is cut from the portrait a moment later on a fresh start.
function expFace(k=0){const img=document.querySelector?.('.xf-slot.me img');if(!img||screen!=='expLobby'||k>10)return;const u=typeof reinaFaceUrl==='function'?reinaFaceUrl():'';if(u){if(img.getAttribute('src')!==u)img.src=u;return}setTimeout(()=>expFace(k+1),400)}
function toggleExpAlly(id){if(!ADVENTURERS.some(b=>b.id===id))return;if(expParty.includes(id))expParty=expParty.filter(x=>x!==id);else if(expParty.length<2)expParty.push(id);else{toast('Two allies at most: remove one first.');return}expLobby();}
function createExpDungeon(){return {id:'moonfall',name:'EXP Forest',label:'THE PATH OF GROWTH',boss:'Keeper of Starlight',enemy:['Starlight Sentinel','Astral Guardian','Keeper of Starlight'],recommended:level(),difficulty:Math.max(.7,stats().attack/220),color:'#c1bdff',gold:0,wishes:0,xp:450};}
function startExpDungeon(){if(game?.running&&!game.ended)return;const party=[...new Set(expParty.filter(id=>ADVENTURERS.some(b=>b.id===id)))].slice(0,2);if(!WonderProgress.consume(S)){expLobby();if(level()<1500&&expBuyMax())return expBuyPop();toast(level()>=1500?heroNm()+' has reached level 1500.':'Both daily entries have been used.');return;}const run={party:[...party],multiplier:1+party.length*.5,baseXP:expBaseXP(),day:S.expDungeon.day};save();stopGame();screen='dungeon';document.body.dataset.screen=screen;nav();$('#main').scrollTop=0;startBattle('exp','moonfall',run);}
function expSupport(g,dt){if(g.mode!=='exp'||g.ended||g.crawl?.exitReady||!g.crawl?.engaged||g.enemy.hp<=0)return false;g.supportCD=(g.supportCD||2.5)-dt;if(g.supportCD>0)return false;g.supportCD=2.5;for(const id of g.expRun.party){if(g.ended||g.crawl.exitReady)break;const bot=ADVENTURERS.find(b=>b.id===id);crawlShot(g);battleDamage(Math.round(g.stats.attack*.2));battleLog(bot.name.split(' ')[0]+' supports '+heroNm()+'.');}return g.ended||g.crawl.exitReady;}
function endExpDungeon(g,won){if(won){S.expDungeon.completed++;if(typeof trailTick==='function')trailTick('expdun')}const earned=gain(0,0,won?Math.floor(g.expRun.baseXP*g.expRun.multiplier*WonderProgress.potMul(S)):0),left=WonderProgress.entries(S).left;modal(`<p class="eyebrow">${won?'EXP FOREST CLEARED':'EXP FOREST ATTEMPT ENDED'}</p><h2>${won?'Your light grows stronger.':'A new lesson for the next journey.'}</h2><p>${g.expRun.party.length+1} member${g.expRun.party.length?'s':''} · ×${g.expRun.multiplier} experience</p><div class="exp-victory">+${xpFmt(earned.xp)} XP</div><p>${esc(heroNm())} · Level ${level()} / 1500<br>${left} / 2 daily entries remaining</p><div class="row"><button class="primary" onclick="$('#modal').close();openScreen('expLobby')">Back to the EXP Forest</button><button onclick="$('#modal').close();openScreen('dungeons')">Other dungeons</button></div>`);battleHUD();}

// EXP Forest purchases (user photo 2026-12-14 of the reference's Number of purchases: SVIP 9 three a day, SVIP 12 four). Bought entries
// come on top of the 2 free ones, only for that UTC day (unused ones burn at 00:00 UTC). Placeholders.
const EXP_BUY_PRICE=40;
function expBuyMax(){return typeof Patron!=='undefined'?Patron.perk(S,'expBuy')||0:0}
let expBuyN=1;
function expBuyPop(){const a=WonderProgress.daily(S),b=a.bought||0,max=expBuyMax(),room=Math.max(0,max-b),lv=typeof Patron!=='undefined'?Patron.level(S):0;expBuyN=Math.max(room?1:0,Math.min(expBuyN,room));
  const v=typeof Patron!=='undefined'?Patron.perks.expBuy.v:[];let nx=-1;for(let k=lv+1;k<v.length;k++)if(v[k]>max){nx=k;break}
  const crown=(n,txt,cls)=>`<div class="mb-lv ${cls}"><span>👑<b>SVIP ${n}</b></span><small>${txt}</small></div>`;
  popup(`<div class="md-pop mb-pop"><h2>Number of purchases</h2><p>${max?`Spend <b>${fmt(expBuyN*EXP_BUY_PRICE)}</b> prisms to buy <b>${expBuyN}</b> EXP Forest entr${expBuyN===1?'y':'ies'}?`:'EXP Forest entries can be bought from SVIP '+(nx>0?nx:4)+'.'}</p>
    <div class="mb-row">${crown(lv,`Can buy <b>${b}/${max}</b> a day`,'now')}${nx>0?`<i>➜</i>${crown(nx,`Can buy <b>${v[nx]}</b> a day`,'next')}`:''}</div>
    ${max?`<div class="mb-step"><button onclick="expBuyN=Math.max(1,expBuyN-1);expBuyPop()">${denPlain}−</button><b>${expBuyN}</b><button onclick="expBuyN++;expBuyPop()">${denPlain}+</button></div>`:''}
    <div class="den-actions"><button class="den-gold" onclick="$('#modal').close();go('patron')">${denPlain}Upgrade SVIP</button><button class="den-gold" ${!room||(S.scales||0)<expBuyN*EXP_BUY_PRICE?'disabled':''} onclick="expBuy()">${denPlain}Buy Now</button></div></div>`);}
function expBuyRule(s,n,now){const a=WonderProgress.daily(s,now),b=a.bought||0,max=typeof Patron!=='undefined'?Patron.perk(s,'expBuy')||0:0;n=Math.min(n,max-b);if(n<1||(s.scales||0)<n*EXP_BUY_PRICE)return 0;s.scales-=n*EXP_BUY_PRICE;a.bought=b+n;s.expDungeon=a;return n}
function expBuy(){const n=expBuyRule(S,expBuyN);if(!n)return toast('Not enough prisms or no purchases left today');save();$('#modal').close();render();}
