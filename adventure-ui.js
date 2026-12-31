'use strict';
function adventureHub(){const a=globalThis.WonderAdventure.wheelToday(S),ready=globalThis.WonderAdventure.quests.filter(q=>!a.claimed.includes(q.id)&&globalThis.WonderAdventure.progress(S,q)>=q.target).length;return `<section class="adventure-hub"><button onclick="go('quests')">${uiIcon('quests','hub-art-icon')}<span>QUEST JOURNAL</span><strong>Earn more gold</strong><small>${ready?ready+' rewards ready':'Permanent quests · no deadline'}</small></button><button onclick="openBossWheel()">${uiIcon('gold','hub-art-icon')}<span>BOSS TREASURE</span><strong>${a.pending} free spins</strong><small>Spins for bosses defeated today</small></button></section>`;}
// Quest Journal (rebuilt 2026-12-24): one narrow light list; what can be claimed stands first, "Claim all" takes it at once, no explanations.
function questBoard(){
 const W=globalThis.WonderAdventure,a=S.adventure||W.fresh(),wins=S.dungeonWins||0,d=W.dailyForge(S),bounty=Math.floor(wins/3)-a.contracts;
 const where={wins:"go('dungeons')",unique:"go('dungeons')",defense:"go('defense')",merge:"go('merge')",spins:'openBossWheel()'},ico={wins:'dungeons',unique:'quests',defense:'castle',merge:'dragon',spins:'gold'};
 const row=(o)=>({o:o.st==='ready'?0:o.st==='done'?2:1,h:`<article class="qj-row ${o.st}"><i class="qj-ic">${uiIcon(o.icon)}</i><div class="qj-tx"><b>${o.name}${o.tag?` <em>${o.tag}</em>`:''}</b><span>${o.desc}</span><div class="qj-bar"><i style="width:${Math.min(100,o.n/o.of*100)}%"></i><small>${fmt(Math.min(o.n,o.of))} / ${fmt(o.of)}</small></div></div><span class="qj-rw">${o.rw}</span>${o.st==='ready'?`<button class="qj-btn gold" onclick="${o.claim}">${denPlain}Claim</button>`:o.st==='done'?'<span class="qj-ok">✓</span>':`<button class="qj-btn" onclick="${o.go}">${denPlain}Go</button>`}</article>`});
 const gold=n=>`${uiIcon('gold')}<b>${fmt(n)}</b>`;
 const rows=[row({st:d.wins>d.claimed?'ready':d.claimed>=2?'done':'',icon:'craft',name:'Forge keeper',tag:'Daily',desc:'Defeat two guardians today',n:d.wins,of:2,rw:`${uiIcon('synthesis')}<b>${d.wins>d.claimed?d.wins-d.claimed:2}</b>`,claim:'claimForgeQuest()',go:"go('dungeons')"}),
  row({st:bounty>0?'ready':'',icon:'attack',name:'Guild bounty',tag:'Repeats',desc:'Defeat three guardians',n:bounty>0?3:wins%3,of:3,rw:gold(900*Math.max(1,bounty)),claim:'claimContract()',go:"go('dungeons')"}),
  ...W.quests.map(q=>{const n=W.progress(S,q);return row({st:a.claimed.includes(q.id)?'done':n>=q.target?'ready':'',icon:ico[q.kind],name:q.name,desc:q.desc.replace(/\.$/,'').replace(/dungeon boss(es)?/,(m,e)=>e?'guardians':'guardian'),n,of:q.target,rw:gold(q.gold),claim:`claimQuest('${q.id}')`,go:where[q.kind]})})].map((r,i)=>({...r,i})).sort((x,y)=>x.o-y.o||x.i-y.i);
 const ready=rows.filter(r=>r.o===0).length;
 $('#main').innerHTML=`<div class="qj-room"><div class="qj-top"><button data-back onclick="go('home')" aria-label="Back">‹</button><h1>Quest Journal</h1>${ready>1?`<button class="qj-btn gold" onclick="questClaimAll()">${denPlain}Claim all</button>`:''}</div><div class="qj-list">${rows.map(r=>r.h).join('')}</div></div>`;}
function questClaimAll(){const W=globalThis.WonderAdventure,stones=W.claimForge(S)||0;let g=0,k;for(const q of W.quests)g+=W.claim(S,q.id)||0;while((k=W.contract(S)))g+=k;if(!g&&!stones)return;save();wallet();questBoard();toast([g?'+'+fmt(g)+' gold':'',stones?'Synthesis stones +'+stones:''].filter(Boolean).join(' · '))}
function claimForgeQuest(){const n=WonderAdventure.claimForge(S);if(n){save();questBoard();toast('Synthesis stones +'+n)}}
function claimQuest(id){const gold=globalThis.WonderAdventure.claim(S,id);if(!gold)return;save();questBoard();toast('+'+fmt(gold)+' gold · Quest complete');}
function claimContract(){let g=0,k;while((k=globalThis.WonderAdventure.contract(S)))g+=k;if(!g)return;save();questBoard();toast('+'+fmt(g)+' gold · Guild bounty complete');}
let bossWheelSequence=0;
// Boss Roulette screen (user photos of the reference's boss roulette). Light room: title, the wheel with "Claimed"
// ribbons, Attempts, Spin, Skip, then the daily boss-kill milestones that give attempts. Rules in WonderAdventure.
let bossWheelFrom='home',bossWheelAngle=0,bossWheelMsg='';
function openBossWheel(){bossWheelMsg='';if(screen!=='bossWheel')bossWheelFrom=screen==='dungeon'?'dungeons':screen;$('#modal').open&&$('#modal').close();go('bossWheel')}
function bwIcon(r){return r.kind==='prism'?`<img class="bw-ic" src="${artPath('ui-prism')}" alt="">`:r.kind==='voucher'&&typeof riteVoucherIcon==='function'?riteVoucherIcon('bw-ic'):r.kind==='wish'&&typeof bagIcon==='function'?(bagArtVars(),'<span class="bw-ic bw-bag">'+bagIcon('wish')+'</span>'):uiIcon(r.kind==='gold'?'gold':'crystals','bw-ic')}
// colour of a field's square
const BW_HUE={prism:'#e0559a',voucher:'#f0a040',wish:'#4a9df0',stone:'#a873ea',gold:'#6fbf73'};
function bwRows(){const W=globalThis.WonderAdventure,a=W.wheelToday(S),k=W.bossKills(S);
 return W.WHEEL_STEPS.map((n,i)=>({n,i,need:W.stepNeed(i),open:W.stepOpen(S,i),got:a.wheelGot.includes(i),ready:k>=n})).sort((x,y)=>(x.got-y.got)||(y.ready&&y.open)-(x.ready&&x.open)||(x.n-y.n)).map(r=>`<div class="bw-row ${r.got?'got':r.ready&&r.open?'ready':''}"><i class="bw-skull">${uiIcon('dungeons')}</i><span>${r.n} boss${r.n>1?'es':''} <b>(${Math.min(k,r.n)}/${r.n})</b></span>${r.got?'<em>✓</em>':!r.open?`<button class="bw-svipbtn" onclick="go('patron')">${denPlain}SVIP ${r.need}</button>`:r.ready?`<button class="bw-obtain" onclick="bossStep(${r.i})">${denPlain}Take</button>`:'<em class="no">+1 spin</em>'}</div>`).join('');}
function showBossWheel(){const W=globalThis.WonderAdventure,a=W.wheelToday(S),open=a.wheelOpen,left=W.wheel.length-open.length,can=W.spinPool(S).length;bossWheelSequence++;
 $('#main').innerHTML=`<section class="bw-room boss-wheel-panel"><div class="bw-top"><button data-back aria-label="Back" onclick="go(bossWheelFrom||'home')">‹</button><h1>Roulette</h1></div>
 <div class="boss-wheel-wrap"><canvas class="wheel-sparks" aria-hidden="true"></canvas><div class="wheel-pointer" aria-hidden="true"></div><div class="boss-wheel ${a.wheelSkip?'skip':''}" id="bossWheel" data-rotation="${bossWheelAngle}" style="--sector:${360/W.wheel.length}deg;--wheel-angle:${bossWheelAngle}deg">${W.wheel.map((r,i)=>`<span class="${open.includes(i)?'opened':''} k-${r.kind}" style="--slice:${i}" onclick="bossField(${i})"><i class="twg-t" style="--rarity:${BW_HUE[r.kind]}">${bwIcon(r)}<b>${r.prisms||r.voucher||r.wish||r.stone||r.gold}</b></i>${open.includes(i)?'<em>✓</em>':''}</span>`).join('')}<div class="wheel-center" aria-hidden="true"></div></div></div>
 <div class="bw-spinbar"><span class="bw-att">Spins <b>${a.pending}</b></span><button id="bossSpin" class="bw-spin ${a.pending&&can?'due':''}" ${a.pending<1||!can?'disabled':''} onclick="spinBossWheel()">${denPlain}${left?'Spin':'All claimed'}</button><button class="scn-skip bw-sk" aria-pressed="${!!a.wheelSkip}" onclick="S.adventure.wheelSkip=!S.adventure.wheelSkip;save();showBossWheel()">${denPlain}<i></i>Skip</button></div>
 <p id="bossWheelResult" class="bw-result" role="status">${bossWheelMsg?bossWheelMsg+' ':''}${!left?'All prizes taken. New wheel in '+bwNew():left&&!can?'Prisms: SVIP '+Object.values(W.WHEEL_SVIP).join(', '):bossWheelMsg?'':a.pending?'':'Beat bosses to get spins'}</p>
 <div class="bw-head"><b>Bosses today: ${W.bossKills(S)}</b>${bwReady().length>1?`<button class="bw-obtain" data-mk="1" onclick="bossStepAll()">${denPlain}Take all</button>`:`<small>New wheel in ${bwNew()}</small>`}</div>
 <div class="bw-list">${bwRows()}</div><div class="satchel-nav bw-nav"><button data-pic="swords" onclick="go('dungeons')">${denPlain}Hunt</button><button data-pic="star" aria-current="page" onclick="showBossWheel()">${denPlain}Wheel</button><button onclick="energyShop()">${denPlain}${uiIcon('energy')}Energy</button><button data-pic="scroll" onclick="bossWheelRules()">${denPlain}Rules</button></div></section>`;}
const bwNew=()=>{const m=Math.ceil((864e5-Date.now()%864e5)/6e4);return m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m'};
const bwReady=()=>{const W=WonderAdventure,a=W.wheelToday(S),k=W.bossKills(S);return W.WHEEL_STEPS.map((n,i)=>i).filter(i=>!a.wheelGot.includes(i)&&W.stepOpen(S,i)&&k>=W.WHEEL_STEPS[i])};
function bossStepAll(){let n=0;for(const i of bwReady())if(WonderAdventure.stepClaim(S,i))n++;if(n){save();showBossWheel();toast('+'+n+' spins')}}
function bossStep(i){if(WonderAdventure.stepClaim(S,i)){save();showBossWheel();toast('+1 spin')}}
function bossField(i){const r=WonderAdventure.wheel[i],info={prism:['Prisms','Currency','Precious gems for the Raccoon’s Nook, Crown Boutique and more.'],voucher:['Starlit Vouchers','Draw token','Swap 1:1 for tickets of the running Star Rite.'],wish:['Wish Ticket','Summon ticket','One Meadow Call.'],stone:['Crystals','Material','Used to enhance equipment.'],gold:['Gold','Currency','Spend it in shops and on upgrades.']}[r.kind];
 popup(`<div class="bw-item"><div class="bw-item-head">${bwIcon(r)}<div><h2>${info[0]}</h2><p>Amount: <b>${r.prisms||r.voucher||r.wish||r.stone||r.gold}</b></p><p>Type: <b>${info[1]}</b></p></div></div><p>${info[2]}</p>${(S.adventure?.wheelOpen||[]).includes(i)?'<p class="bw-claimed">Claimed today</p>':''}</div>`);$('#modal').classList.add('bw-pop')}
function bossWheelRules(){const A=WonderAdventure,st=A.WHEEL_STEPS,sv=Object.entries(A.WHEEL_SVIP);howPop('Boss Roulette',[[howPic('guardian-t9'),'Defeat guardians',`${st[0]}, ${st[1]}, ${st[2]} ... ${st[st.length-1]} today: a spin each.`],[howPic('wheel-emerald'),'Spin','Never the same field twice a day.'],[uiIcon('prism'),'Prisms with SVIP','One each at SVIP 4, 5 and 6, after all else.']],`Spins ${sv.map(([i])=>st[i]).join(' / ')} need SVIP ${sv.map(([,v])=>v).join(' / ')} · unused spins carry over.`)}
function trailWheelSparks(wheel, sequence) {
  const canvas = wheel.parentElement.querySelector('.wheel-sparks');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {width, height} = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const density = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  ctx.scale(density, density);
  const start = performance.now();
  const sparks = Array.from({length: 84}, (_, i) => ({
    born: (i / 84) ** 1.4 * 2180, angle: i * 2.4 + Math.random() * .24,
    life: 330 + Math.random() * 470, size: width * (.004 + Math.random() * .005),
    gold: i % 4 !== 0
  }));
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    if (sequence !== bossWheelSequence || !wheel.isConnected || (wheel.closest('dialog')&&!wheel.closest('dialog').open)) return;
    const elapsed = now - start;
    for (const spark of sparks) {
      const t = (elapsed - spark.born) / spark.life;
      if (t <= 0 || t >= 1) continue;
      const angle = spark.angle + .36 * t;
      const radius = width * (.416 + .086 * t);
      const x = width * .508 + radius * Math.cos(angle);
      const y = height * .495 + radius * Math.sin(angle);
      const r = spark.size * (1 - .42 * t);
      const tint = spark.gold ? '255,202,90' : '105,247,193';
      const glow = ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'#fff9db');
      glow.addColorStop(.24,'rgba(' + tint + ',.96)');
      glow.addColorStop(1,'rgba(' + tint + ',0)');
      ctx.globalAlpha = Math.sin(Math.PI * t) ** .65;
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (elapsed < 3000) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
function spinBossWheel() {
  const button = $('#bossSpin');
  if (!button || button.disabled) return;
  const prize = globalThis.WonderAdventure.spin(S);
  if (!prize) return;
  button.disabled = true;
  save();
  const seq = ++bossWheelSequence, wheel = $('#bossWheel'), result = $('#bossWheelResult');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || !!S.adventure.wheelSkip;
  wheel.querySelector('.wheel-winner')?.classList.remove('wheel-winner');
  result.classList.remove('wheel-reveal');
  result.textContent = 'Your reward is on its way…';
  const previous = Number(wheel.dataset.rotation || 0);
  const landing = 360 - (prize.index + .5) * 360 / globalThis.WonderAdventure.wheel.length;
  const angle = previous + 1440 + (landing - previous % 360 + 360) % 360;
  wheel.dataset.rotation = String(angle); bossWheelAngle = angle; wheel.classList.toggle('skip', !!S.adventure.wheelSkip);
  let finished = false;
  function reveal(event) {
    if (event && (event.target !== wheel || event.propertyName !== '--wheel-angle')) return;
    if (finished) return;
    finished = true;
    wheel.removeEventListener('transitionend', reveal);
    if (seq !== bossWheelSequence || !wheel.isConnected) return;
    wheel.children[prize.index].classList.add('wheel-winner', 'opened');
    bossWheelMsg = 'You won ' + prize.label + '!'; result.textContent = bossWheelMsg;
    if (typeof wallet === 'function') wallet();
    setTimeout(() => { if (wheel.isConnected && screen === 'bossWheel') showBossWheel(); }, 1500);
    result.classList.add('wheel-reveal');
    const remaining = S.adventure.pending;
    button.disabled = remaining === 0;

  }
  wheel.style.setProperty('--wheel-angle', angle + 'deg');
  if (reduced) reveal();
  else {
    wheel.addEventListener('transitionend', reveal);
    trailWheelSparks(wheel, seq);
    setTimeout(reveal, 3100);
  }
}
function drawDungeonCreature(c,g){if(g.mode==='cloud'){drawCloudDefender(c,g);return}if(g.mode==='wboss'){drawRallyBoss(c,g);return}if(g.enemy.boss){drawMajesticBoss(c,g);return;}const row=g.stageRun?.row??Math.max(0,DUNGEONS.findIndex(d=>d.id===g.source))%3;if(!drawMotionSprite(c,'enemy-motion',row,520,290,260,230,g.clock))drawArtSprite(c,['guard-forest','guard-astral','guard-ember'][row],520,290,235,215);}
// Boss energy chip and shop (rules in WonderAdventure: 300 free a day, 20 per guardian, 10 for 60 prisms, a Secret
// Shop deal on some days).
function energyChip(){const A=WonderAdventure,ex=S.adventure?.energyExtra||0;return `<span class="en-chip">${uiIcon('energy')}<b>${A.energyFree(S)}</b>/${A.energyCap(S)}${ex?` <i>+${ex}</i>`:''}<button class="en-plus" onclick="energyShop()" aria-label="Get energy">${denPlain}+</button></span>`}
function energyShop(){const A=WonderAdventure,b=A.ENERGY_BUY,ex=S.adventure?.energyExtra||0,deal=A.dealLeft(S)>0;
 const row=(n,label)=>`<div class="en-row"><span>${uiIcon('energy')}<b>+${n*b.n}</b><small>${label}</small></span><button class="en-buy" ${(S.scales||0)<n*b.price?'disabled':''} onclick="energyBuy(${n})">${denPlain}<img src="${artPath('ui-prism')}" alt="">${fmt(n*b.price)}</button></div>`;
 const have=WonderGear.bagCount(S,'stam');bagArtVars();
 popup(`<div class="en-shop"><h2>Boss Energy</h2><p>Free today <b>${A.energyFree(S)}/${A.energyCap(S)}</b>${ex?` · extra <b>${ex}</b>`:''}. A guardian costs ${WonderGear.bossTier(S)>8?A.ENERGY_BOSS:A.bossEnergy(WonderGear.bossTier(S))}.</p><div class="en-row tonic"><span>${bagIcon('stam')}<b>×${have}</b><small>+${A.ENERGY_DEAL.e} energy each</small></span><i><button class="en-buy" ${have?'':'disabled'} onclick="energyDrink(1)">${denPlain}Use 1</button><button class="en-buy" ${have>=5?'':'disabled'} onclick="energyDrink(5)">${denPlain}Use 5</button></i></div>${deal?`<div class="en-row deal"><span>${bagIcon('stam')}<b>×${A.ENERGY_DEAL.n}</b><small>Raccoon’s Nook · <i class="em-left">${energyDealClock()}</i></small></span><button class="en-buy" onclick="energyMerchant()">${denPlain}<img src="${artPath('ui-prism')}" alt="">${A.ENERGY_DEAL.price}</button></div>`:''}${row(1,'energy')}${row(2,'one guardian')}${row(10,'five guardians')}${row(30,'fifteen guardians')}<p class="en-have">You have <img src="${artPath('ui-prism')}" alt=""><b>${fmt(S.scales||0)}</b> prisms</p></div>`);$('#modal').classList.add('bw-pop')}
function energyDrink(n){const r=WonderGear.useBagItem(S,'stam',n);if(!r.ok)return;save();energyShop();if(screen==='dungeons'||screen==='cityHunting'||screen==='bossWheel')render()}
function energyBuy(n){const got=WonderAdventure.buyEnergy(S,n);if(!got){toast('Not enough prisms');return}save();wallet();toast('+'+got+' energy');energyShop();if(screen==='dungeons'||screen==='cityHunting'||screen==='bossWheel')render()}
const energyDealClock=()=>{const n=WonderAdventure.dealLeft(S);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
// The Raccoon’s Nook drops in after a beaten guardian (rolled when its loot window opens): five minutes to catch the Sundrops.
function energyDealRoll(tier){const A=WonderAdventure;if(typeof tutActive==='function'&&tutActive()||level()<10||!A.dealRoll(S,Math.random,Date.now(),A.bossEnergy(tier||WonderGear.bossTier(S))))return false;save();
 // another window is open: it waits for that one, never lost unseen
 const show=()=>{if(!A.dealLeft(S)||screen==='title')return;if($('#modal').open){setTimeout(show,500);return}energyMerchant()};setTimeout(show,900);return true}
let energyDealTimer=0;
function energyMerchant(){const D=WonderAdventure.ENERGY_DEAL;if(!WonderAdventure.dealLeft(S)){toast('The Raccoon’s Nook is gone for today.');return}bagArtVars();
 popup(`<div class="em-card"><div class="em-pic" style="background-image:url('${artPath('comp-secret-shop')}')"></div><h2>Raccoon’s Nook</h2><p class="em-sub">Only here for <b class="em-left">${energyDealClock()}</b></p><div class="em-row"><span class="em-tile">${bagIcon(D.item)}<b>×${D.n}</b></span><span class="em-txt"><b>Sundrops</b><small>+${D.e} energy each, ${D.n*D.e} in all. They keep in your bag.</small></span></div><button class="em-buy" onclick="energyDeal()">${denPlain}<s>${fmt(D.was)}</s><img src="${artPath('ui-prism')}" alt="prisms"><b>${D.price}</b></button></div>`);
 energyDealTick()}
function energyDealTick(){clearInterval(energyDealTimer);energyDealTimer=setInterval(()=>{const l=document.querySelectorAll('.em-left');if(!l.length){clearInterval(energyDealTimer);return}if(!WonderAdventure.dealLeft(S)){clearInterval(energyDealTimer);if($('#modal .em-card'))$('#modal').close();return}l.forEach(e=>{const t=energyDealClock();if(e.textContent!==t)e.textContent=t})},1000)}
function energyDeal(){const got=WonderAdventure.buyDeal(S);if(!got){toast('Not enough prisms.');return}save();wallet();$('#modal').close();toast(got+' Sundrops are in your bag');if(['rites','dungeons','shop'].includes(screen))render()}
