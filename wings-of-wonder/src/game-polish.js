'use strict';
let pendingRetreat=null;
function paintGameHTML(selector,html){const node=$(selector);if(node&&node.innerHTML!==html){node.innerHTML=html;node.__wonderPaint=html;}}
// Like paintGameHTML, but compares with the last string it painted (the browser rewrites innerHTML, so a plain compare repaints every frame and eats taps).
function paintOnce(selector,html){const node=$(selector);if(node&&node.__tdPaint!==html){node.innerHTML=html;node.__tdPaint=html;}}
function metric(icon,label,value){return `<span class="hud-metric">${uiIcon(icon)}<span><small>${label}</small><b>${value}</b></span></span>`;}
function mergeReward(g){return {gold:Math.min(1200,Math.floor(g.score/2))+(g.won?500:0),wishes:Math.min(300,Math.floor(g.score/8))+(g.won?100:0),xp:Math.min(120,Math.floor(g.score/15))};}
function requestFinish(){if(!game||game.ended)return;if(game.kind==='merge'){finishEarly();return;}pendingRetreat={game,paused:gamePaused};$('#modal').addEventListener('close',()=>{if(pendingRetreat)cancelFinish()},{once:true});gamePaused=true;paintGameHTML('#pauseBtn',uiIcon('play')+'Resume');const exp=game.mode==='exp',defense=game.kind==='defense';popup(`<div class="leave-pop"><span class="leave-ico">${uiIcon('back')}</span><h2>${defense?'Finish this defense?':game.kind==='vale'?'Leave the vale?':'Retreat from battle?'}</h2><p>${game.kind==='vale'?'The campaign ends without rewards.':exp?'Today\'s entry is already used. Retreating gives no EXP.':defense?'You keep the rewards for waves already cleared.':'You keep the rewards for cleared halls.'}</p><div class="leave-actions"><button class="leave-stay" onclick="cancelFinish()">${denPlain}${uiIcon('play')}Keep playing</button><button class="leave-go" onclick="confirmFinish()">${denPlain}${uiIcon('back')}${defense?'Finish':'Retreat'}</button></div></div>`);$('#modal').classList.add('leave-modal');}
function cancelFinish(){const pending=pendingRetreat;pendingRetreat=null;$('#modal').close();if(pending&&game===pending.game&&!game.ended){gamePaused=pending.paused;paintGameHTML('#pauseBtn',uiIcon(gamePaused?'play':'pause')+(gamePaused?'Resume':'Pause'));}}
function confirmFinish(){const pending=pendingRetreat;pendingRetreat=null;$('#modal').close();if(pending&&game===pending.game&&!game.ended)finishEarly();}
function enemyTapBounds(g){const e=g.crawl?.enemy;if(!e)return null;const boss=!!g.enemy?.boss;return {left:e.x-(boss?181:104),right:e.x+(boss?181:104),top:e.y-(boss?252:158),bottom:e.y+16};}
function hitsDungeonEnemy(g,x,y){const b=enemyTapBounds(g);return !!b&&g.enemy.hp>0&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;}
const TD_RAR={p:['Purple','#b07af0'],b:['Blue','#5aa8f0'],c:['Common','#7cc86a']};
function defenseOverlayHtml(g){if(!g.perk||g.ended)return '';const cost=defensePerkRefreshCost(g);
 return `<div class="td-ov-in"><h3>Select a stat to activate</h3><p>(<b style="color:${TD_RAR.p[1]}">Purple</b> &gt; <b style="color:${TD_RAR.b[1]}">Blue</b> &gt; <b style="color:${TD_RAR.c[1]}">Common</b>)</p>${g.perk.map((id,i)=>{const v=TD_PERKS.find(q=>q.id===id),n=tdPerk(g,id);return `<button class="td-opt r-${v.rar}" onclick="defensePerk(${i})" aria-pressed="${g.perkSel===i}">${denPlain}<span class="td-pic">${uiIcon(v.icon)}</span><span class="td-ot"><b>${v.name}${n?' · Lv.'+(n+1):''}</b><small>${v.text}</small></span></button>`}).join('')}</div>`;}
// Castle Defense controls (painted cards and buttons, CSS "CASTLE DEFENSE UI" at the end of stage.css).
// Card picture: frame 1 of the hero's level-1 atlas, figure about 46 px tall in a 40 x 52 box.
function td2CardBg(name,w=40,h=52){const m=typeof TD2_META!=='undefined'&&TD2_META[name];if(!m)return '';const s=h*.86/m[4];return `background-image:url('${artPath('td2-'+name)}');background-size:${(m[0]*3*s).toFixed(1)}px ${(m[1]*2*s).toFixed(1)}px;background-position:${(w/2-m[2]*s).toFixed(1)}px ${(h-3-m[3]*s).toFixed(1)}px`;}
function defenseCardHtml(g,i){const type=g.draft.cards[i],t=TOWERS[type],have=g.towers.filter(h=>h.type===type),tag=!have.length?'New hero':have.length+' on the field',merge=have.some(h=>h.level===1)?' · merges!':'';
 return `<button class="td-pick td-card td2" onclick="defenseCard(${i})" aria-pressed="${g.draft.sel===i}" style="--td-col:${t.color}">${denPlain}<i class="td-fig" aria-hidden="true" style="${td2CardBg(TD_HEROES[type]+'-1-shoot')}"></i><span class="td-ptxt"><b>${t.name}</b><small>${TOWER_ROLES[type]}</small><small class="td-tag">${tag}${merge}</small></span></button>`;}
function defensePanelHtml(g){
 if(g.ended)return '';
 if(g.perk)return `<p class="td-ph td-wait">Choose a skill on the field</p>`;
 if(g.draft){const cost=defenseRefreshCost(g);return `<p class="td-ph">New hero · ${g.picks} pick${g.picks===1?'':'s'} left</p><div class="td-picks td-two">${g.draft.cards.map((_,i)=>defenseCardHtml(g,i)).join('')}</div></div>`;}
 return `<p class="td-ph td-wait">${g.active?'Next hero card comes when the wave is cleared':'Start the wave when you are ready'}</p>`;}
// Castle Defense controls (painted cards and buttons, CSS "CASTLE DEFENSE UI" and "Castle Defense, loop format" at the end of stage.css).
function updateDefenseControls(){const g=game;if(!g||g.kind!=='defense')return;
 const need=defenseXpNeed(g.lvl),pct=Math.min(100,Math.round(g.xp/need*100));
 paintOnce('#tdXp',`<b>Lv.${g.lvl}</b><span class="td-xpbar"><i style="width:${pct}%"></i></span><em>${Math.floor(g.xp)}/${need}</em><button class="td-cardbtn" onclick="defenseCards()" aria-label="Cards">${denPlain}Cards${typeof DefLobby!=='undefined'&&Object.keys(DefLobby.cards).some(k=>DefLobby.bagN(S,k)>0)?'<i></i>':''}</button><button class="td-x2" onclick="defenseSpeed()" aria-pressed="${g.speed===2}" aria-label="Game speed">${denPlain}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 5l7 7-7 7zM12 5l7 7-7 7z" fill="currentColor"/></svg><span>×${g.speed===2?2:1}</span></button>`);
 paintOnce('#tdOverlay',defenseOverlayHtml(g));
 const owned=TD_PERKS.filter(v=>tdPerk(g,v.id));
 paintOnce('#tdSkills',`<small>Current skills obtained</small><div class="td-skrow">${owned.length?owned.map(v=>`<button class="td-sk" onclick="defenseSkillInfo('${v.id}')" aria-label="${v.name}">${denPlain}${uiIcon(v.icon)}<sup>${tdPerk(g,v.id)}</sup></button>`).join(''):'<span class="td-none">None yet · a new skill comes with every level</span>'}</div>`);
 paintOnce('#tdPanel',defensePanelHtml(g));
 const cost=g.draft?defenseRefreshCost(g):0,pick=!!((g.draft||g.perk)&&!g.ended),wl=g.ended?'Defense over':g.active?'Wave '+g.wave:g.nextAt!=null?'Start now':'Start wave '+(g.wave+1);
 paintOnce('#tdActs',`${pick?(g.perk?`<button class="td-act td-up td-refresh" onclick="defensePerkRefreshBtn()" ${g.energy<defensePerkRefreshCost(g)?'disabled':''}>${denPlain}<span class="td-btxt"><b>Refresh</b></span><em class="td-cost${g.energy<defensePerkRefreshCost(g)?' short':''}">${uiIcon('gold')}${defensePerkRefreshCost(g)}</em></button><button class="td-act td-wave td-confirm" onclick="defensePerkConfirm()" ${g.perkSel<0?'disabled':''}>${denPlain}<span class="td-btxt"><b>Confirm</b></span></button>`:`<button class="td-act td-up td-refresh" onclick="defenseRefreshPick()" ${g.energy<cost?'disabled':''}>${denPlain}<span class="td-btxt"><b>Refresh</b></span><em class="td-cost${g.energy<cost?' short':''}">${uiIcon('gold')}${cost}</em></button><button class="td-act td-wave td-confirm" onclick="defenseConfirmPick()" ${g.draft.sel<0?'disabled':''}>${denPlain}<span class="td-btxt"><b>Confirm</b></span></button>`):''}<button id="waveBtn" class="td-act td-wave td-start" onclick="nextWave()" ${g.active||g.ended||g.perk?'disabled':''}>${denPlain}<i class="td-bico">${uiIcon(g.active?'castle':'play')}</i><span class="td-btxt"><b>${wl}</b><small>${g.ended?'':g.active?(g.left+g.enemies.length)+' foes left':g.nextAt!=null?'Wave '+(g.wave+1)+' in '+Math.max(0,Math.ceil(g.nextAt-g.clock))+' s':TD_WAVES+' waves · boss every '+TD_BOSS_EVERY+'th'}</small></span></button>`);
 const acts=$('#tdActs');if(acts&&acts.classList)acts.classList.toggle('three',pick);
}
function updateMergeControls(){const g=game;if(!g||g.kind!=='merge')return;const drop=$('#dropEgg'),breeze=$('#mergeBreeze');if(drop){drop.disabled=g.ended||gamePaused||g.cooldown>0;paintGameHTML('#dropEgg',uiIcon('dragon')+(g.cooldown>0?'Ready in '+g.cooldown.toFixed(1)+'s':'Drop egg'));}if(breeze){breeze.disabled=g.ended||gamePaused||g.nudged;paintGameHTML('#mergeBreeze',uiIcon('wind')+(g.nudged?'Breeze used':'Breeze · 1 left'));}const reward=mergeReward(g);paintGameHTML('#finishBtn',uiIcon('gold')+'Collect · '+fmt(reward.gold));const highest=Math.max(0,...g.balls.map(b=>b.k));paintGameHTML('#eggJourney',EGGS.map((egg,k)=>`<span class="evolution-egg ${k<=highest?'discovered':''}" title="${egg.name}"><span class="generated-egg-preview" style="--egg-col:${k%4};--egg-row:${Math.floor(k/4)}"></span><small>${k+1}</small></span>`).join(''));}
function addImpact(g,x,y,color='#ffe0a0',kind='impact'){if(!motionAllowed())return;g.hitFX=g.hitFX||[];g.hitFX.push({x,y,color,kind,life:.4});if(g.hitFX.length>16)g.hitFX.splice(0,g.hitFX.length-16);}
function tickImpacts(g,dt){if(g.hitFX)g.hitFX=g.hitFX.filter(p=>(p.life-=dt)>0);}
function paintImpacts(c,g){if(!motionAllowed())return;c.save();c.globalCompositeOperation='screen';for(const p of g.hitFX||[]){c.globalAlpha=Math.min(1,p.life*4);const size=40+(1-p.life/.4)*55;c.shadowColor=p.color;c.shadowBlur=14;drawRasterFX(c,p.kind,p.x,p.y,size);
    if(p.kind==='impact'){
      const progress=1-p.life/.4;
      c.fillStyle=p.color;
      c.globalCompositeOperation='lighter';
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7+p.x*.03;
        const radius=(10+i%3*5)*progress;
        c.beginPath();
        c.arc(p.x+Math.cos(angle)*radius,p.y+Math.sin(angle)*radius,2.3*(1-progress)+.3,0,Math.PI*2);
        c.fill();
      }
    }}c.restore();}
// Light pill (QA 2026-12-03): ivory with a gold rim; `ink` = text colour.
function canvasPill(c,text,x,y,width=190,ink='#5a3a10'){c.save();c.beginPath();c.roundRect?c.roundRect(x-width/2,y-19,width,36,18):c.rect(x-width/2,y-19,width,36);c.fillStyle='#fffaf0f0';c.shadowColor='#2a4a7a40';c.shadowBlur=8;c.fill();c.shadowBlur=0;c.strokeStyle='#e2bf6e';c.lineWidth=2;c.stroke();c.font='bold 17px WonderStory';c.textAlign='center';c.fillStyle=ink;c.fillText(text,x,y+5,width-12);c.restore();}
// The back anchor follows the actual contained image, never viewport percentages.
function rangerBackAnchor(imageBox,naturalWidth,naturalHeight,stageBox){const scale=Math.min(imageBox.width/naturalWidth,imageBox.height/naturalHeight),w=naturalWidth*scale,h=naturalHeight*scale;return {x:imageBox.left-stageBox.left+(imageBox.width-w)/2+w*.5,y:imageBox.top-stageBox.top+(imageBox.height-h)/2+h*.32};}
