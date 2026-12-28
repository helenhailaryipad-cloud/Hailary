/* Gear Tier-up: an Orange (2★) or finer piece climbs one tier in place (rules: WonderGear.tierUp* in gear-data.js). */
// TIERUP_UI ---------------------------------------------------------------------------------------------------------
// A page of Gear Crafting (`cityCraft` hands over while `tierUpShown()`): the aside's "Tier-up" button opens it, the
// quality buttons there go back to crafting. It stays open only on the visit it was opened in (`tierUpAt` =
// `screenChangedAt` of that visit), so Gear Crafting opened from elsewhere starts on crafting as before.
let tierUpOn=false,tierUpAt=-1,tierUpUid=null;
function tierUpShown(){return tierUpOn&&tierUpAt===screenChangedAt}
function tierUpOpen(){tierUpOn=true;tierUpAt=screenChangedAt;tierUpView()}
function tierUpGo(uid){go('cityCraft');if(uid!=null)tierUpUid=uid;tierUpOpen()}
function tierUpLeave(rank){tierUpOn=false;craftFilter(rank,null,craftGroup)}
function tierUpTab(on){return `<button class="tu-tab" aria-pressed="${on}" onclick="tierUpOpen()">${denPlain}<i>⇧</i>Tier-up</button>`}
function tierUpPick(uid){tierUpUid=uid;tierUpView()}
function tierUpKind(g){craftGroup=g;tierUpUid=null;tierUpView()}
// Her pieces that can climb, worn first, then highest tier and quality.
function tierUpPieces(group){
 const r=WonderGear,eq=r.state(S),worn=new Set(Object.values(eq.equipped));
 return r.tierUpList(S).filter(e=>!group||r.gearGroup(e.template)===group).sort((a,b)=>(worn.has(b.uid)-worn.has(a.uid))||r.catalog[b.template].tier-r.catalog[a.template].tier||r.gearOrder(r.gearRank(b))-r.gearOrder(r.gearRank(a))||a.uid-b.uid);
}
function tierUpFace(e,tier){
 const r=WonderGear,t=r.catalog[e.template.replace(/-t\d+$/,'-t'+tier)],q=r.gearRanks[r.gearRank(e)];
 return `<span class="loom-face tu-face q-${q.id}" style="--rarity:${q.color}">${gearArt(t)}<b>T${t.tier}</b>${starPips(q.stars)}${e.enhance?'<em>+'+e.enhance+'</em>':''}</span>`;
}
// Only the stats the new tier changes (the tier factor lifts base and quality stats; enhancement, gems stay).
// `most` caps the rows (base stats first) so the page fits 590 x 690; the rest is counted in one line.
function tierUpStats(now,next,most=99){
 const r=WonderGear,val=(k,n)=>n.toLocaleString('en',{maximumFractionDigits:1})+(r.percentKeys.has(k)?'%':'');
 const keys=Object.keys(next.total).filter(k=>Math.abs((next.total[k]||0)-(now.total[k]||0))>=.05).sort((a,b)=>(b in now.base)-(a in now.base)),more=keys.length-most;
 return keys.slice(0,most).map(k=>{const big=Math.max(Math.abs(now.total[k]||0),Math.abs(next.total[k]))>=100,cut=n=>big?Math.round(n):Math.round(n*10)/10,a=cut(now.total[k]||0),b=cut(next.total[k]),d=cut(b-a);
  return `<p><span>${r.labels[k]||k}</span><b>${val(k,a)}</b><i>→</i><b class="tu-up">${val(k,b)}</b><small>+${val(k,d)}</small></p>`}).join('')+(more>0?`<p class="tu-more">and ${more} more ${more===1?'stat rises':'stats rise'}</p>`:'');
}
function tierUpCostTiles(e){
 const r=WonderGear,c=r.tierUpCost(e);if(!c)return '';const eq=r.state(S),stone=r.materialDefs.find(m=>m.id==='stone'),have=[r.bagCount(S,'ascendShard'),eq.materials.stone,S.gold||0];
 const tile=(icon,n,need,name,act)=>`<button class="tu-cost" aria-label="${name}, ${n} of ${need}" onclick="${act}">${denPlain}<span class="tu-ci">${icon}</span><b class="${n<need?'low':''}">${name==='Gold'?(need>=1e4?bagNum(need):fmt(need)):(n>=1e4?Math.floor(n/1000)+'K':n)+'/'+bagNum(need)}</b><small>${name}</small></button>`;
 return tile(bagIcon('ascendShard'),have[0],c.ascendShard,'Shards','tierUpShardInfo()')+tile(equipmentIcon(stone.icon),have[1],c.stone,'Crystals',"materialInfo('stone')")+tile(uiIcon('gold'),have[2],c.gold,'Gold',"toast('Gold: dungeons, chests and the Coin Coffer.')");
}
function tierUpShardInfo(){const i=WonderGear.bagItemById.ascendShard;bagCard(bagIcon(i.id),bagHue(i.rarity),i.name,i.kind,WonderGear.bagCount(S,i.id),i.text)}
function tierUpView(){
 const r=WonderGear,eq=r.state(S),worn=new Set(Object.values(eq.equipped)),list=tierUpPieces(craftGroup);
 if(!list.some(e=>e.uid===tierUpUid))tierUpUid=list[0]?.uid??null;
 const e=list.find(x=>x.uid===tierUpUid),aside=`<aside>${r.gearRanks.map((q,n)=>r.craftRecipe(n)?`<button aria-pressed="false" onclick="tierUpLeave(${n})">${denPlain}${q.name}</button>`:'').join('')}</aside>`;
 let work;
 const help=`<button class="tu-help" aria-label="How Tier-up works" onclick="tierUpHelp()">${denPlain}?</button>`;
 if(!e)work=`<div class="tu-empty">${help}<h2>Tier-up</h2><p>No Orange (2★) or finer ${craftGroup==='Equipment'?'equipment':craftGroup.toLowerCase()} yet.</p><p>Make them in Gear Crafting from Orange pieces, or win them from dungeon guardians.</p></div>`;
 else{
  const t=r.catalog[e.template],q=r.gearRanks[r.gearRank(e)],c=r.tierUpCost(e),why=r.tierUpWhy(S,e.uid),now=r.detail(e);
  const next=c?r.detail({...e,template:t.slot+'-t'+(t.tier+1)}):null;
  work=`<div class="tu-card" style="--q:${q.color}">${help}<div class="tu-head"><h2>${esc(t.name.replace(/ Ascendant \d+/,''))}</h2><small>${q.name}${worn.has(e.uid)?' · <u>Worn</u>':''}</small></div>
  <div class="tu-pair">${tierUpFace(e,t.tier)}<i class="tu-arrow">➜</i>${next?tierUpFace(e,t.tier+1):'<span class="tu-max">Max tier</span>'}</div>
  ${next?`<p class="tu-power">Gear Power <b>${fmt(gearCP(now))}</b> → <b class="tu-up">${fmt(gearCP(next))}</b> <small>+${fmt(Math.max(0,gearCP(next)-gearCP(now)))}</small></p>
  <div class="tu-stats">${tierUpStats(now,next,why?3:4)}</div>
  ${why?'':`<p class="tu-keep">Keeps its quality, +${e.enhance} and ${e.gems} ${e.gems===1?'gem':'gems'} · T${t.tier+1} needs Lv. ${r.requiredLevel(t.tier+1)}</p>`}
  <div class="tu-costs">${tierUpCostTiles(e)}</div>`:''}
  ${why?`<p class="tu-why">${why}</p>`:''}
  <button class="tu-go" onclick="tierUpCommit()" ${why?'disabled':''}>${denPlain}Tier-up</button></div>`;
 }
 const cells=list.map(x=>`<span class="tu-cell">${equipmentCell(x,{act:'tierUpPick('+x.uid+')',pressed:x.uid===tierUpUid,equipped:worn.has(x.uid)})}${worn.has(x.uid)?'<em>Worn</em>':''}</span>`).join('');
 $('#main').innerHTML=`<section class="satchel loom tu-room"><div class="satchel-top"><strong>Gear Crafting</strong>${satchelWallet()}</div>
 <div class="loom-body">${aside}<div class="loom-work tu-work">${list.length?`<div class="tu-list" aria-label="Your pieces">${cells}</div>`:''}${work}</div></div>
 <div class="satchel-tabs loom-kinds">${r.gearGroups.map(g=>`<button aria-pressed="${g===craftGroup}" onclick="tierUpKind('${g}')">${denPlain}${g}</button>`).join('')}</div>${satchelNav('Gear Crafting')}</section>`;
 tierUpAt=screenChangedAt;
}
function tierUpHelp(){
 const R=WonderGear.tierUpRules,sm=id=>`<img class="hw-img" style="max-width:40px;max-height:52px" src="${artPath(id)}" alt="">`;
 howPop('Tier-up',[
  [sm('gear-armor-t3')+'<i>→</i>'+sm('gear-armor-t4'),'Climb a tier','The same piece, one tier higher.'],
  [uiIcon('enhance'),'Keeps everything','Quality, enhancement, gems and stars stay.'],
  [howPic('forge-ascendShard'),'Pay with shards',`A T5 piece: ${R.shard*5} shards, ${R.stone*5} crystals, ${fmt(R.gold*5)} gold.`]],
  'Orange (2★) or finer · a new tier opens every ' + (WonderGear.bossLevel(2)) + ' levels.');
}
function tierUpCommit(){
 const r=WonderGear,res=r.tierUpGear(S,tierUpUid);if(!res.ok){toast(res.error);return}
 const e=res.entry,t=r.catalog[e.template],before=r.detail({...e,template:t.slot+'-t'+res.from}),after=r.detail(e);
 r.socialNote(S,'Raised '+t.name+' to T'+res.to+'.');save();tierUpView();
 resultShow({title:'Tier Up!',kicker:esc(t.name)+' · T'+res.from+' → T'+res.to,win:true,score:res.after,label:'Gear Power',
  body:`<div class="tu-res">${tierUpFace(e,res.from)}<i class="tu-arrow">➜</i>${tierUpFace(e,res.to)}</div><div class="tu-stats tu-resstats">${tierUpStats(before,after)}</div>`,
  buttons:[['Confirm','gold','']]});
 tierUpAt=screenChangedAt;
}
