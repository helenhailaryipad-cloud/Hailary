'use strict';
let pendingRetreat=null;
function paintGameHTML(selector,html){const node=$(selector);if(node&&node.__wonderPaint!==html){node.innerHTML=html;node.__wonderPaint=html;}} // compared with what we wrote, never with innerHTML: the browser and screenFont change that, so the HUD was rebuilt on every frame
// Like paintGameHTML, but compares with the last string it painted (the browser rewrites innerHTML, so a plain compare repaints every frame and eats taps).
function paintOnce(selector,html){const node=$(selector);if(node&&node.__tdPaint!==html){node.innerHTML=html;node.__tdPaint=html;}}
function metric(icon,label,value){return `<span class="hud-metric">${uiIcon(icon)}<span><small>${label}</small><b>${value}</b></span></span>`;}
// Extra reward for the last steps: Midnight egg, Golden egg, the dragon (Dragon Merge steps 10, 11, 12)
function mergeReward(g){const b=[[0,0],[500,20],[750,30],[1000,40],[1500,60],[2500,100]][Math.max(0,Math.min(5,(g.top||0)-MERGE_RICH+1))];return {gold:Math.min(1200,Math.floor(g.score/2))+b[0],wishes:Math.min(60,Math.floor(g.score/40))+b[1],xp:Math.min(120,Math.floor(g.score/15))};}
function requestFinish(){if(!game||game.ended)return;if(game.kind==='merge'){mergeCollectAsk();return;}pendingRetreat={game,paused:gamePaused};$('#modal').addEventListener('close',()=>{if(pendingRetreat)cancelFinish()},{once:true});gamePaused=true;paintGameHTML('#pauseBtn',uiIcon('play')+'Resume');const exp=game.mode==='exp',defense=game.kind==='defense';popup(`<div class="leave-pop"><span class="leave-ico">${uiIcon('back')}</span><h2>${defense?'Finish this defense?':game.kind==='vale'?'Leave the vale?':'Retreat from battle?'}</h2><p>${game.kind==='vale'?'The campaign ends without rewards.':exp?'Today\'s entry is already used. Retreating gives no EXP.':defense?'You keep the rewards for waves already cleared.':'You keep the rewards for cleared halls.'}</p><div class="leave-actions"><button class="leave-stay" onclick="cancelFinish()">${denPlain}${uiIcon('play')}Keep playing</button><button class="leave-go" onclick="confirmFinish()">${denPlain}${uiIcon('back')}${defense?'Finish':'Retreat'}</button></div></div>`);$('#modal').classList.add('leave-modal');}
function cancelFinish(){const pending=pendingRetreat;pendingRetreat=null;$('#modal').close();if(pending&&game===pending.game&&!game.ended){gamePaused=pending.paused;paintGameHTML('#pauseBtn',uiIcon(gamePaused?'play':'pause')+(gamePaused?'Resume':'Pause'));}}
function confirmFinish(){const pending=pendingRetreat;pendingRetreat=null;$('#modal').close();if(pending&&game===pending.game&&!game.ended)finishEarly();}
function enemyTapBounds(g){const e=g.crawl?.enemy;if(!e)return null;const boss=!!g.enemy?.boss;return {left:e.x-(boss?181:104),right:e.x+(boss?181:104),top:e.y-(boss?252:158),bottom:e.y+16};}
function hitsDungeonEnemy(g,x,y){const b=enemyTapBounds(g);return !!b&&g.enemy.hp>0&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;}
const TD_RAR={p:['Purple','#b07af0'],b:['Blue','#5aa8f0'],c:['Common','#7cc86a']};
function defenseOverlayHtml(g){if(!g.perk||g.ended)return '';const cost=defensePerkRefreshCost(g);
 return `<div class="td-ov-in"><h3>Select a stat to activate</h3><p>(<b style="color:${TD_RAR.p[1]}">Purple</b> &gt; <b style="color:${TD_RAR.b[1]}">Blue</b> &gt; <b style="color:${TD_RAR.c[1]}">Common</b>)</p>${g.perk.map((id,i)=>{const v=TD_PERKS.find(q=>q.id===id),n=tdPerk(g,id);return `<button class="td-opt r-${v.rar}" onclick="defensePerk(${i})" aria-pressed="${g.perkSel===i}">${denPlain}<span class="td-pic">${uiIcon(v.icon)}</span><span class="td-ot"><b>${v.name}${n?' · Lv.'+(n+1):''}</b><small>${v.text}</small></span>${g.perkSel===i?'<i class="td-tick">✓</i>':''}</button>`}).join('')}</div>`;}
// Castle Defense controls (painted cards and buttons, CSS "CASTLE DEFENSE UI" at the end of stage.css).
// Card picture: frame 1 of the hero's level-1 atlas, figure about 46 px tall in a 40 x 52 box.
function td2CardBg(name,w=40,h=52){const m=typeof TD2_META!=='undefined'&&TD2_META[name];if(!m)return '';const s=h*.86/m[4];return `background-image:url('${artPath('td2-'+name)}');background-size:${(m[0]*3*s).toFixed(1)}px ${(m[1]*2*s).toFixed(1)}px;background-position:${(w/2-m[2]*s).toFixed(1)}px ${(h-3-m[3]*s).toFixed(1)}px`;}
// A hand card like the reference: the hero, its level, and its shape as small yellow squares in the corner.
function tdShapeMarks(type){const [w,h]=tdShape(type);return `<i class="td-shp" style="--w:${w};--h:${h}" aria-hidden="true">${'<s></s>'.repeat(w*h)}</i>`;}
function tdPlotMarks(k){const P=TD_PLOTS[k],w=1+Math.max(...P.cells.map(q=>q[1])),h=1+Math.max(...P.cells.map(q=>q[0]));let o='';for(let r=0;r<h;r++)for(let c=0;c<w;c++)o+=P.cells.some(q=>q[0]===r&&q[1]===c)?'<s></s>':'<s class="no"></s>';return `<i class="td-pshp" style="--w:${w}" aria-hidden="true">${o}</i>`;}
function defenseHandCard(g,card,i){if(card&&card.plot!=null){const n=TD_PLOTS[card.plot].cells.length;return `<button class="td-hc plot" onclick="defenseCard(${i})" aria-pressed="${g.sel===i}" aria-label="${n} new field cell${n>1?'s':''}">${denPlain}${tdPlotMarks(card.plot)}</button>`;}
 if(!card)return `<button class="td-hc empty" onclick="defenseCard(${i})" aria-label="Save slot" ${g.sel>=0&&g.sel<TD_HAND?'':'disabled'}>${denPlain}</button>`;const t=TOWERS[card.type];
 return `<button class="td-hc" onclick="defenseCard(${i})" aria-pressed="${g.sel===i}" aria-label="${t.name} Lv.${card.level}" style="--td-col:${t.color}">${denPlain}<i class="td-fig" aria-hidden="true" style="${td2CardBg(TD_HEROES[card.type]+'-'+card.level+'-shoot',54,54)}"></i>${tdShapeMarks(card.type)}<b class="td-lv">${card.level}</b></button>`;}
function defensePanelHtml(g){
 if(g.ended)return '';
 if(g.perk)return `<p class="td-ph td-wait">Choose a skill on the field</p>`;
 const hand=g.hand.map((c,i)=>defenseHandCard(g,c,i)).join(''),pick=g.sel>=0&&g.sel<TD_HAND;
 return `<div class="td-hand${pick?' picking':''}"><div class="td-hcards">${hand||'<span class="td-hempty">Hand is empty · Refresh for new cards</span>'}</div><div class="td-hsave"><em class="td-savetag">Save</em>${defenseHandCard(g,g.save,TD_HAND)}</div></div><small class="td-hnote">${pick?(tdIsPlot(tdSelCard(g))?'Tap a lit place next to the field · or Save':'Tap a cell on the field · or Save to keep this card'):''}</small>`;}
// Castle Defense controls (painted cards and buttons, CSS "CASTLE DEFENSE UI" and "Castle Defense, loop format" at the end of stage.css).
function updateDefenseControls(){const g=game;if(!g||g.kind!=='defense')return;
 const need=defenseXpNeed(g.lvl),pct=Math.min(100,Math.round(g.xp/need*100));
 paintOnce('#tdXp',`<span class="td-wallet${g.energy<TD_REFRESH?' low':''}" aria-label="Coins"><i class="td-coin"></i>${fmt(Math.floor(g.energy))}</span><b>Lv.${g.lvl}</b><span class="td-xpbar"><i style="width:${pct}%"></i></span><em>${Math.floor(g.xp)}/${need}</em><button class="td-cardbtn" onclick="defenseCards()" aria-label="Cards">${denPlain}Cards${typeof DefLobby!=='undefined'&&Object.keys(DefLobby.cards).some(k=>DefLobby.bagN(S,k)>0)?'<i></i>':''}</button><button class="td-x2" onclick="defenseSpeed()" aria-pressed="${g.speed===2}" aria-label="Game speed">${denPlain}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 5l7 7-7 7zM12 5l7 7-7 7z" fill="currentColor"/></svg><span>×${g.speed===2?2:1}</span></button>`);
 paintOnce('#tdOverlay',defenseOverlayHtml(g));
 const owned=TD_PERKS.filter(v=>tdPerk(g,v.id));
 paintOnce('#tdSkills',`<small>Current skills obtained</small><div class="td-skrow">${owned.length?owned.map(v=>`<button class="td-sk" onclick="defenseSkillInfo('${v.id}')" aria-label="${v.name}">${denPlain}${uiIcon(v.icon)}<sup>${tdPerk(g,v.id)}</sup></button>`).join(''):'<span class="td-none">None yet · a new skill comes with every level</span>'}</div>`);
 paintOnce('#tdPanel',defensePanelHtml(g));
 const pc=defensePerkRefreshCost(g),wl=g.ended?'Defense over':g.active?'Wave '+g.wave:'Activate';
 paintOnce('#tdActs',g.perk&&!g.ended?`<button class="td-act td-up td-refresh" onclick="defensePerkRefreshBtn()" ${g.energy<pc?'disabled':''}>${denPlain}<span class="td-btxt"><b>Refresh</b></span><em class="td-cost${g.energy<pc?' short':''}"><i class="td-coin"></i>${pc}</em></button><button class="td-act td-wave td-confirm" onclick="defensePerkConfirm()" ${g.perkSel<0?'disabled':''}>${denPlain}<span class="td-btxt"><b>Confirm</b></span></button>`
  :`<button class="td-act td-up td-refresh" onclick="defenseRefreshPick()" ${g.ended||g.energy<TD_REFRESH?'disabled':''}>${denPlain}<span class="td-btxt"><b>Refresh</b></span><em class="td-cost${g.energy<TD_REFRESH?' short':''}"><i class="td-coin"></i>${TD_REFRESH}</em></button><button id="waveBtn" class="td-act td-wave td-start" onclick="nextWave()" ${g.active||g.ended?'disabled':''}>${denPlain}<span class="td-btxt"><b>${wl}</b>${g.active?`<small>${g.left+g.enemies.length} foes left</small>`:''}</span></button>`);
 const acts=$('#tdActs');if(acts&&acts.classList)acts.classList.toggle('three',false);
}
function updateMergeControls(){const g=game;if(!g||g.kind!=='merge')return;const drop=$('#dropEgg'),breeze=$('#mergeBreeze');if(drop){drop.disabled=g.ended||gamePaused||g.cooldown>0;paintGameHTML('#dropEgg',uiIcon('dragon')+(g.cooldown>0?'Ready in '+g.cooldown.toFixed(1)+'s':'Drop egg'));}if(breeze){breeze.disabled=g.ended||gamePaused||g.nudged;paintGameHTML('#mergeBreeze',uiIcon('wind')+(g.nudged?'Breeze used':'Breeze · 1 left'));}const reward=mergeReward(g);paintGameHTML('#finishBtn',uiIcon('gold')+'Collect · '+fmt(reward.gold));const highest=Math.max(0,...g.balls.map(b=>b.k));paintGameHTML('#eggJourney',EGGS.map((egg,k)=>`<span class="evolution-egg ${k<=highest?'discovered':''}" title="${egg.name}"><span class="generated-egg-preview" style="--egg-col:${k%4};--egg-row:${Math.floor(k/4)}"></span><small>${k+1}</small></span>`).join(''));}
// A hit = the painted star of arena-fx in the colour of the blow, laid over the foe, never added to it: on white armour added light became one white ball (user's photos, 2027-01-01).
// FX_SOFT (2027-01-01, user: "all games flash like this in a fight, I switch it off, my eyes tire"): every burst of a fight is half as strong and smaller; nothing lights up the whole picture, nothing shakes it.
const FX_SOFT=.5;
function hitStar(c,col,x,y,z,an=0){z*=.8;const im=artBitmap('arena-fx');if(!im?.naturalWidth||typeof arfPic!=='function'){drawRasterFX(c,'impact',x,y,z*.8);return}c.save();c.globalAlpha*=FX_SOFT;c.translate(x,y);c.rotate(an);arfPic(c,3,/^#[0-9a-f]{6}$/i.test(col)?col:'#ffb43a',-z/2,-z/2,z,z);c.restore()}
function addImpact(g,x,y,color='#ffe0a0',kind='impact'){if(!motionAllowed())return;g.hitFX=g.hitFX||[];g.hitFX.push({x,y,color,kind,life:.4});if(g.hitFX.length>16)g.hitFX.splice(0,g.hitFX.length-16);}
function tickImpacts(g,dt){if(g.hitFX)g.hitFX=g.hitFX.filter(p=>(p.life-=dt)>0);}
function paintImpacts(c,g){if(!motionAllowed())return;c.save();for(const p of (g.hitFX||[]).slice(-2)){/* at most four bursts, spread over the body: more on one spot added up to a white disc */c.globalAlpha=Math.min(.9,p.life*3.4);const size=Math.round((48+(1-p.life/.4)*52)/6)*6;c.shadowBlur=0;if(p.kind==='impact')hitStar(c,p.color,p.x,p.y,size*1.25,p.x*.05);else drawRasterFX(c,p.kind,p.x,p.y,size);
    if(p.kind==='impact'){
      const progress=1-p.life/.4;
      c.fillStyle=p.color;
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
