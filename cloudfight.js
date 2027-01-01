// Cloud War fights in a hall (2026-12-19, user: "add fights to Cloud War like in the dungeons: she goes in and hits the boss,
// automatically, then comes out and taps the next one; more visual than marks that shrink"). A Cloud War defender is fought with
// the dungeon crawl engine (startBattle kind 'cloud'): one hall, the sky-citadel painting, Reina walks to the defender, skills,
// Auto. The fight still lasts `cloudFightSecs(role)` (weak heroes slower, strong ones never one blow): the defender's health
// cannot fall faster than that clock, manual or Auto. Leaving hands the fight to the old background clock (pill "Watch"),
// tapping the pill comes back into the hall. Five defenders are painted for every city (user: "they are the same everywhere,
// only the golden boss, the purple and the blue ones differ"): two blue guards, two purple elites, the golden boss.
const CLOUD_DEF={Boss:['boss'],Elite:['elite1','elite2'],Guard:['guard1','guard2']};
const CLOUD_DEF_NAME={boss:'Sunwing Warlord',elite1:'Duskwing Lancer',elite2:'Amethyst Colossus',guard1:'Cloudguard Sentinel',guard2:'Galehound'};
const CLOUD_DEF_COL={Boss:'#f2b733',Elite:'#a77cf0',Guard:'#5aa6ee'};
const CLOUD_DEF_BOX={guard1:[330,330],guard2:[380,300],elite1:[380,360],elite2:[370,360],boss:[440,380]};
const CLOUD_DEF_F={Guard:.8,Elite:1,Boss:1.2};// strength of the defender against an on-curve hero (WonderScale.foe)
// Open windows and the daily reward limits (gear-data.js cloudWin / cloudKill), as the player reads them.
const cloudLocal=ms=>new Date(ms).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const cloudHms=ms=>{const n=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(n/3600),m=Math.floor(n%3600/60);return h?h+'h '+String(m).padStart(2,'0')+'m':m+'m '+String(n%60).padStart(2,'0')+'s'};
function cloudWinLabel(){const w=WonderGear.cloudWin(),now=Date.now();if(window.innerWidth<=560)return w.open?'closes in '+cloudHms(w.end-now):'opens '+cloudLocal(w.next);return w.open?'closes in '+cloudHms(w.end-now):'opens at '+cloudLocal(w.next)+' · in '+cloudHms(w.next-now)}
function cloudWinTimes(){const d=Math.floor(Date.now()/864e5)*864e5;return WonderGear.cloudWindows.map(([h,m])=>cloudLocal(d+h*36e5)+'–'+cloudLocal(d+h*36e5+m*6e4)).join(' · ')}
const CLOUD_ROLE_WORD={Boss:'golden bosses',Elite:'purple elites',Guard:'blue guards'};
function cloudRewardLine(role){const n=WonderGear.cloudState(S).rk[role]||0,cap=WonderGear.cloudRewardCap[role];return `Rewards today <b class="${n>=cap?'cw-capped':''}">${n}/${cap}</b> ${CLOUD_ROLE_WORD[role]}`}
function cloudDefId(slot){const role=cloudPortalSlots[slot]?.[0]||'Guard',k=cloudPortalSlots.slice(0,slot).filter(x=>x[0]===role).length,l=CLOUD_DEF[role];return l[k%l.length]}
function cloudDefArt(slot){return 'cloud-def-'+cloudDefId(slot)}
function cloudDefName(slot){const id=cloudDefId(slot),n=cloudPortalSlots.slice(0,slot).filter((_,s)=>cloudDefId(s)===id).length;return CLOUD_DEF_NAME[id]+(n?' '+['','II','III','IV'][n]:'')}
// The dungeon-like object startBattle needs for a defender.
function cloudDungeon(run){const place=cloudTerritories()[run.index],name=cloudDefName(run.slot);
 return {id:'cloud',name:place?.name||'Cloud War',label:'CLOUD WAR',boss:name,enemy:[name,name,name],recommended:level(),color:CLOUD_DEF_COL[run.role],art:cloudDefArt(run.slot),gold:0,wishes:0,xp:0}}
function cloudEnemy(g){const r=g.cloudRun,L=WonderScale.levelFor(stats().power||0,WonderProgress.server(S).level||level()),secs=Math.max(8,r.secs),st=WonderScale.foe(L,CLOUD_DEF_F[r.role],secs);
 g.enemy={def:st.def,edef:st.edef};const maxhp=Math.max(50,Math.round(heroPace(g)*secs))/* what she brings in the time of this fight: it falls evenly */,hp=Math.max(1,Math.round(maxhp*r.frac));
 // blows weaker over a long fight, so a 60 s fight hurts about as much as a 15 s dungeon hall
 g.enemy={name:cloudDefName(r.slot),maxhp,hp,attack:Math.round(st.attack*Math.min(1,15/secs)*(r.role==='Boss'?1.15:r.role==='Elite'?1:.85)),special:st.special,def:st.def,edef:st.edef,color:CLOUD_DEF_COL[r.role],boss:r.role==='Boss',accuracy:100,dodge:0,crit:5,critResistance:0,paceT:secs*Math.max(.05,r.frac),pace0:r.frac};
 g.enemyCD=1.8;g.telegraph=0;g.specialCD=4.5;g.attackCD=.5;battleLog(g.enemy.name+' bars the way.')}
// The least health the defender may have now: it falls along the fight clock from where it started (manual and Auto).
function cloudFloor(g){const r=g.cloudRun,a=g.crawl;if(!r||!a||!g.enemy)return 0;const t=a.roomTime-(a.engagedAt??a.roomTime);return Math.max(0,r.frac*(1-t/r.secs))*g.enemy.maxhp}
function drawCloudDefender(c,g){const id=cloudDefId(g.cloudRun.slot),[w,h]=CLOUD_DEF_BOX[id]||[360,340],t=motionAllowed()?g.clock||0:0;
 c.save();c.shadowColor=g.flash>0?'#fff3ba':g.enemy.color;c.shadowBlur=g.flash>0?22:8;c.translate(520,290);c.scale(1+Math.sin(t*2.1)*.016,1+Math.sin(t*2.1+.5)*.012);c.translate(-520,-290);
 const ok=drawArtSprite(c,'cloud-def-'+id,520,292,w,h);c.restore();return ok}
const CLOUD_ECHO=.5;// joining a defender others have beaten: half its health
// Start (or come back to) the fight with a defender.
function cloudCrawl(index,slot){
 const role=cloudPortalSlots[slot]?.[0];if(!role)return;(S.cloud=WonderGear.cloudState(S)).at=index;const lim=cloudEnemyHealth[role];
 const echo=cloudEcho(index,slot);if(cloudDamage(index,slot)>=lim&&!echo){toast('Defeated · returns in '+cloudClock());return}
 if(game?.running&&!game.ended&&game.mode!=='cloud'){toast('Finish or leave your current adventure first.');return}
 let frac=echo?CLOUD_ECHO:Math.max(.05,1-cloudDamage(index,slot)/lim),secs=cloudFightSecs(role)*frac;
 const b=cloudBattle,resume=b&&!b.done&&b.index===index&&b.slot===slot;
 if(!resume&&!WonderGear.cloudWin().open){toast('Cloud War is closed now. It opens at '+cloudLocal(WonderGear.cloudWin().next)+'.');return}
 if(b&&!b.done&&b.index===index&&b.slot===slot){const now=Date.now();if(now>b.start){frac=Math.max(.03,cloudFightHp(b,now));secs=Math.max(4,(b.start+b.dur-now)/1000)}cloudFightStop(false)}
 else if(b&&!b.done)cloudFightStop(true);
 else if(b)cloudFightStop(false);
 if(cwmFight())cloudCrawlStop(game);cwmBack='';
 const field=document.querySelector?.('.cloud-field.map-4');if(field)cloudMapOffset=[field.scrollLeft,field.scrollTop];
 $('#modal')?.open&&$('#modal').close();
 stopGame();screen='dungeon';document.body.dataset.screen=screen;nav();$('#main').scrollTop=0;
 cloudPlayerDuel=index*10+slot;/* her allies leave him to her */
 startBattle('cloud',index,{index,slot,role,frac,secs,echo});
}
// She breaks a fight off for another defender (user 2027-01-01: "I need not finish the one I went into"): what she has done stays as damage, nobody fights on for her.
function cloudCrawlStop(g){const r=g?.cloudRun;if(!r||g.ended)return;g.running=false;g.ended=true;if(r.echo)return;const lim=cloudEnemyHealth[r.role],hits=(S.cloudWarHits??={})[r.index]??=Array(10).fill(0);
 hits[r.slot]=Math.max(hits[r.slot]||0,Math.min(lim-1,Math.floor(lim*(1-g.enemy.hp/g.enemy.maxhp))));save()}
// The war map OVER the fight (same day: "I must always be able to open the whole map and jump from one boss to another, to help somebody"): a button under Menu opens it as one pop-up, the fight goes on
// behind it. City -> defender -> Go jumps there at once. The cross goes one step back: city -> map -> fight.
let cwmBack='',cwmTimer=0;
const cwmFight=()=>screen==='dungeon'&&game?.mode==='cloud'&&!!game.cloudRun;
const cwmNow=(index,slot)=>cwmFight()&&!game.ended&&game.cloudRun.index===index&&game.cloudRun.slot===slot;
function cloudMapOver(){if(!cwmFight())return;if(typeof fgmToggle==='function')fgmToggle(false);{const m=cloudModeNow();cloudCount=m.n;cloudSanct=m.s||0}cloudRoundCheck();cwmBack='';
 const board=()=>cloudFourBoard(cloudTerritories());
 modal(`<section class="cwm"><h2>${cloudModeNow().name}</h2><div class="cloud-war"><div class="cloud-field map-4" data-n="${cloudCount}"><div class="cloud-map-plane">${board()}</div></div></div></section>`);
 const field=document.querySelector?.('#modal .cloud-field'),pin=field?.querySelector?.('.cloud-reina-mark');
 if(pin?.getBoundingClientRect){const a=pin.getBoundingClientRect(),b=field.getBoundingClientRect();field.scrollLeft+=a.left-b.left-b.width/2;field.scrollTop+=a.top-b.top-b.height*.5}
 clearInterval(cwmTimer);cwmTimer=setInterval(()=>{const old=document.querySelector?.('#modal[open] .cwm .cloud-four-board');if(!old){clearInterval(cwmTimer);return}if(cloudPatrolStep())old.outerHTML=board()},1000)}
if(typeof document!=='undefined')document.querySelector?.('#modal')?.addEventListener?.('close',()=>{const b=cwmBack;cwmBack='';if(b==='map'&&cwmFight()&&!$('#modal').open)cloudMapOver()});
// Leaving the hall: the fight goes on in the background (old clock), the pill brings her back.
function cloudCrawlHand(g){if(!g||g.mode!=='cloud'||g.ended)return;const r=g.cloudRun,f=Math.max(.02,g.enemy.hp/g.enemy.maxhp),secs=Math.max(4,r.secs*f/Math.max(.01,r.frac));
 g.running=false;g.ended=true;cloudBattle={index:r.index,slot:r.slot,role:r.role,hp0:f,start:Date.now(),dur:secs*1000,burstAt:0,done:false,echo:!!r.echo};cloudPlayerDuel=r.index*10+r.slot;
 clearInterval(cloudBattleTimer);cloudBattleTimer=setInterval(cloudFightTick,1000)}
function cloudCrawlLeave(){const g=game,idx=g?.cloudRun?.index;if(g?.mode==='cloud'&&!g.ended)cloudCrawlHand(g);gamePaused=false;cloudBackToCity(idx)}
function cloudBackToCity(index){resultClose?.();openScreen('cloudWar');if(index!=null&&typeof cloudTerritory==='function')setTimeout(()=>{if(screen==='cloudWar')cloudTerritory(index)},60)}
// Victory or defeat in the hall.
function endCloudCrawl(g,won){cloudPlayerDuel=null;const r=g.cloudRun,{index,slot,role}=r,lim=cloudEnemyHealth[role];
 let gain=0,loot=null,capped=false;
 if(won){const d=cloudDefeat(index,slot,r.echo);if(d)({gain,loot,capped}=d)}
 else if(!r.echo){const hits=(S.cloudWarHits??={})[index]??=Array(10).fill(0);hits[slot]=Math.max(hits[slot]||0,Math.min(lim-1,Math.floor(lim*(1-g.enemy.hp/g.enemy.maxhp))))}
 save();battleHUD();g.cloudRes={gain,loot,capped};
 if(won){g.particles=[];if(g.crawl)g.crawl.shots=[];g.prize={loot:null};g.victoryAt=typeof performance!=='undefined'?performance.now():Date.now();if(lootSeen(g))hallWait(g);else winWait(g,()=>{if(game===g)cloudCrawlResult(g,true)})}
 else cloudCrawlResult(g,false)}
function cloudCrawlResult(g,won){cwmBack='';$('#modal')?.open&&$('#modal').close();/* the map lay over the fight */const r=g.cloudRun,{index,slot,role}=r,res=g.cloudRes||{},next=-1;
 const tile=(icon,n,name,i)=>`<span class="wr-prize" style="--d:${.9+i*.12}s">${icon}<b>${n}</b><small>${name}</small></span>`;
 const tiles=r.echo||!won?[]:[tile(`<img src="${artPath(cloudDefArt(slot))}" alt="">`,'+'+cloudEnemyScore[role],'Territory',0)];
 if(won)tiles.push(tile(uiIcon('attack'),res.gain?'−'+res.gain:'0','Carnage',1));
 Object.entries(res.loot||{}).forEach(([id,n],i)=>{const it=WonderGear.bagItemById?.[id];tiles.push(tile(typeof bagIcon==='function'?bagIcon(id):'',n,it?.name||id,i+2))});
 const body=(won&&r.echo?'<p class="wr-note">Won together: your reward is your own.</p>':'')+(won?(res.capped?`<p class="wr-note">Daily reward limit: ${WonderGear.cloudRewardCap[role]}/${WonderGear.cloudRewardCap[role]} ${CLOUD_ROLE_WORD[role]}. The defeat still counts for your faction.</p>`:res.gain?'':'<p class="wr-note">No Carnage Points left today: the defender falls without rewards.</p>'):`<p class="wr-note">${esc(cloudDefName(slot))} keeps ${g.enemy.hp<g.enemy.maxhp?Math.min(99,Math.ceil(g.enemy.hp/g.enemy.maxhp*100)):100}% health.${r.echo?'':' The damage stays.'}</p>`)+(tiles.length?'<div class="bag-gains dg-wrprizes">'+tiles.join('')+'</div>':'');
 const buttons=won?[['City','gold',`cloudBackToCity(${index})`]]
  :[['Try again','gold',`cloudCrawl(${index},${slot})`],['City','violet',`cloudBackToCity(${index})`]];
 resultShow({title:won?'Victory!':'Retreat',kicker:'CLOUD WAR · '+(cloudTerritories()[index]?.name||''),stars:won?3:0,body,buttons,win:won})}
// The list at the bottom right: the city's ten defenders. A tap on another one jumps to him at once (2027-01-01), nothing ever starts by itself.
function cloudCrawlList(g){const box=$('#crawlList');if(!box)return;const r=g.cloudRun,i=r.index;box.classList?.toggle('free',!!g.free);
 // like her photo of the war hall: always the same order, the golden boss first; a beaten one shows when it returns and which faction beat it
 const ck='<u class="cl-ck"></u>';
 const rows=cloudPortalSlots.map(([role],slot)=>{const lim=cloudEnemyHealth[role],down=cloudDamage(i,slot)>=lim,now=!g.free&&slot===r.slot,cls='role-'+role.toLowerCase(),echo=g.free&&cloudEcho(i,slot),by=cloudBeater(i,slot);
  if(g.free)return hallRow({art:cloudDefArt(slot),name:esc(cloudDefName(slot)),dis:down&&!echo,cls:cls+(down&&!echo?' beat':''),act:`cloudCrawl(${i},${slot})`,st:down&&!echo?ck+(by>=0?`<s>${facEm(by)}${cloudFactions[by][0]}</s>`:''):echo?'Join':'Ready'});
  const hop=!now&&(!down||cloudEcho(i,slot));return `<div class="cl-row ${cls} ${now?'now':''} ${down?'down':''}"${hop?` role="button" onclick="cloudCrawl(${i},${slot})" style="cursor:pointer"`:''}>${foeFace(cloudDefArt(slot))}<b>${esc(cloudDefName(slot))}</b><em>${now?'Fighting':down?ck:role==='Boss'?'Golden Boss':role}</em></div>`}).join('');
 const html=`<b class="cl-head">${esc(cloudTerritories()[i]?.name||'City')}${g.free?` <i>${Math.min(WonderGear.cloudRules.openAt,cloudFactionScores(i)[cloudMine]||0)}/${WonderGear.cloudRules.openAt}</i>`:''}</b>${rows}${g.free?hallOutBtn():''}`;if(box._clh!==html){box._clh=html;box.innerHTML=html;box.classList?.add("cloud-list");const now=!g.free&&box.querySelector?.('.now');if(now&&box.clientHeight)box.scrollTop=Math.max(0,now.offsetTop-box.clientHeight/2+now.offsetHeight/2)/* the one she fights is in sight */}
 // only the clocks run: the rows are never rebuilt under her finger
 const t=cloudClock();for(const el of box.querySelectorAll?.(".cl-ck")||[])if(el.textContent!==t)el.textContent=t}
