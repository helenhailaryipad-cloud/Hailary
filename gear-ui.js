'use strict';
let bagTab='gear',bagSort='slot',gearActionLock=false;
const eqRules=()=>globalThis.WonderGear;
function equipmentStamp(e){return [e.template,e.enhance,e.stars,e.gems].join(':')}
function equipmentIcon(index,extra=''){return `<span class="equipment-art ${extra}" style="--icon-x:${(index%4)*100/3}%;--icon-y:${Math.floor(index/4)*50}%"></span>`}
function gearArt(template){
  return `<img class="gear-illustration" alt="" src="assets/generated/gear-${template.slot}-t${eqRules().artTier(template.tier)}.webp?v=4">`;
}
function equipmentCell(entry,{compact=false,equipped=false,warehouse=false,forge=false,act=null,pressed=null}={}){const r=eqRules(),t=r.catalog[entry.template],q=r.gearRanks[r.gearRank(entry)];
 const action=act?act:forge?`selectForgePiece(${entry.uid})`:warehouse?`transferGear(${entry.uid},${!entry.stored})`:`openEquipment(${entry.uid})`;
 const purpose=warehouse?(entry.stored?'Withdraw ':'Deposit '):'';
 return `<button data-tier="${t.tier}" data-stars="${entry.stars}" class="equipment-cell rarity-${t.grade} q-${q.id} slot-${t.slot} ${equipped?'is-worn':''} ${compact?'compact-cell':''}" style="--rarity:${q.color}" aria-label="${purpose}${t.name}, Tier ${t.tier}, ${entry.stars} stars, ${q.name}, enhance ${entry.enhance}${equipped?', equipped':''}" ${pressed===null?'':'aria-pressed="'+pressed+'"'} onclick="${action}"><span class="gear-tier">T${t.tier}</span>${entry.stars?`<span class="gear-stars">${uiIcon('star','badge-icon')}${entry.stars}</span>`:''}${gearArt(t)}${entry.enhance>0?`<span class="gear-enhance">+${entry.enhance}</span>`:''}${equipped?`<span class="worn-dot">${uiIcon('check','badge-icon')}</span>`:''}${entry.gems?`<span class="gear-gems ${equipped?'worn-gems':''}">${uiIcon('gem','badge-icon')}${entry.gems}</span>`:''}</button>`}
function loadoutCell(eq,slot,compact=false){
 const entry=eq.items.find(i=>i.uid===eq.equipped[slot.id]);
 if(entry)return equipmentCell(entry,{equipped:true,compact});
 return `<span class="empty-gear-slot">${slot.name}</span>`;
}
function equipBasicGear(){
 eqRules().equipBasicSet(S);
 save();
 bag();
}
function equipmentSlotsMarkup(){const r=eqRules(),eq=r.state(S);return r.slots.map(slot=>loadoutCell(eq,slot,true)).join('')}
function bag(){const r=eqRules(),eq=r.state(S),st=stats(),d=item(S.dragon),w=item(S.wings);renderHeroReadout(st);const half=(start)=>r.slots.slice(start,start+5).map(slot=>`<div class="doll-slot">${loadoutCell(eq,slot)}<small>${slot.name}</small></div>`).join('');$('#main').innerHTML=`<div class="bag-top"><div><p class="eyebrow">YOUR EQUIPMENT</p><h1>Equipment</h1></div><button onclick="go('home')">Hero</button></div>${sectionArtwork('scene-equipment','Enchanted equipment and upgrade crystals')}<div class="bag-layout"><section class="doll-panel"><div class="doll-left">${half(0)}</div><div class="bag-doll"><div class="bag-wings" data-tier="${visualTier(fashionWing())}">${wingArt(fashionWing())}</div><img class="bag-avatar" src="${reinaLookPath(false)}" alt="Your equipped ranger"><div class="bag-pet" data-tier="${visualTier(d)}">${dragonSVG(d)}</div></div><div class="doll-right">${half(5)}</div></section><div class="equipment-companions"><button class="equip-special" onclick="filter='wings';openScreen('collection')"><span class="tiny-art">${wingArt(w)}</span><span class="companion-caption"><small>Wings</small><strong>${w.name}</strong></span><b>›</b></button><div class="doll-actions"><button onclick="autoEquipBest()">Equip best</button><button onclick="openHeroStats()">All stats</button></div><button class="equip-special" onclick="filter='dragon';openScreen('collection')"><span class="tiny-art">${dragonSVG(d)}</span><span class="companion-caption"><small>Pet · Lv. ${WonderGear.petLevel(S,d.id)}</small><strong>${d.name}</strong></span><b>›</b></button></div><section class="inventory-panel"><div class="inventory-head"><h2>Your treasures</h2><span>${eq.items.length} equipment pieces</span></div><div class="inventory-materials">${r.materialDefs.map(m=>`<button class="material-summary" aria-label="${m.name}, ${fmt(eq.materials[m.id])}" onclick="materialInfo('${m.id}')">${equipmentIcon(m.icon)}<b>${fmt(eq.materials[m.id])}</b></button>`).join('')}</div><div class="tabs bag-tabs">${[['gear','Gear'],['materials','Materials'],['all','All']].map(([id,label])=>`<button class="${bagTab===id?'active':''}" onclick="bagTab='${id}';bag()">${label}</button>`).join('')}</div><div class="inventory-scroll"><div class="inventory-grid" id="inventoryGrid">${inventoryMarkup(eq)}</div></div><div class="inventory-footer"><button onclick="equipBasicGear()">Equip basic T1</button><span>Tap any item to compare or enhance.</span><div class="row"><button onclick="bagSort=bagSort==='slot'?'power':'slot';bag()">Sort: ${bagSort==='slot'?'slot':'power'}</button>${typeof location!=='undefined'&&new URLSearchParams(location.search).get('debug')==='1'?'<button onclick="equipmentGift()">Test chest</button>':''}</div></div></section></div>`}
function inventoryMarkup(eq){const r=eqRules();let html='';if(bagTab!=='materials'){const items=eq.items.filter(e=>!e.stored).sort((a,b)=>bagSort==='power'?r.detail(b).power-r.detail(a).power:r.slots.findIndex(s=>s.id===r.catalog[a.template].slot)-r.slots.findIndex(s=>s.id===r.catalog[b.template].slot)||r.detail(b).power-r.detail(a).power);html+=items.map(e=>`<div class="inventory-piece">${equipmentCell(e,{equipped:r.equipped(eq,e.uid),forge:screen==='forge'})}<small>${r.catalog[e.template].name}</small></div>`).join('')}if(bagTab!=='gear')html+=r.materialDefs.map(m=>`<button class="material-cell" aria-label="${m.name}, ${fmt(eq.materials[m.id])}" style="--rarity:${m.color}" onclick="materialInfo('${m.id}')">${equipmentIcon(m.icon)}<b>${fmt(eq.materials[m.id])}</b><small>${m.name}</small></button>`).join('');return html}
function statValue(key,value){return fmt(Math.round(value*100)/100)+(pk?'%':'')}
function statLines(values){return Object.entries(values).filter(([,n])=>n!==0).map(([key,n])=>`<div class="gear-stat-line"><span>${statIcon(key,'stat-art')}${eqRules().labels[key]||key}</span><b>+${eqRules().percentKeys.has(key)?(Number.isInteger(n)?n:+n.toFixed(2))+'%':fmt(Math.round(n))}</b></div>`).join('')||'<p class="gear-empty">No bonus yet.</p>'}
function equipmentCompare(eq,entry){const t=eqRules().catalog[entry.template],current=stats(),candidate=eqRules().stats({...S,equipment:{...eq,equipped:{...eq.equipped,[t.slot]:entry.uid}}});const rows=['power','attack','defense','health','crit','speed','penetration','damageBonus','damageReduction','block','expBonus','accuracy','dodge','critDamage','critResistance','shieldHealth','elementalAttack','elementalDefense'].filter(k=>candidate[k]!==current[k]).map(k=>{const diff=Math.round((candidate[k]-current[k])*100)/100;return `<div class="compare-row ${diff>0?'better':'worse'}"><span>${statIcon(k,'stat-art')}${k==='power'?'Hero Power':eqRules().labels[k]||k}</span><span>${heroStatValue(k,current)} → <b>${heroStatValue(k,candidate)}</b></span><em>${diff>0?'+':''}${Number.isInteger(diff)?fmt(diff):diff}${eqRules().percentKeys.has(k)?' pp':''}</em></div>`});return rows.length?rows:['<p class="gear-empty">Same total hero stats as your current item.</p>']}
function priceText(price){if(!price)return 'Maximum reached';const r=eqRules();return Object.entries(price).map(([key,n])=>`${fmt(n)} ${key==='gold'?'gold':r.materialDefs.find(m=>m.id===key)?.name.toLowerCase()}`).join(' + ')}
function openEquipment(uid, view='summary', page=0){
 const rules=eqRules(), eq=rules.state(S), item=eq.items.find(entry=>entry.uid===uid);
 if(!item)return;
 const detail=rules.detail(item), template=detail.template, worn=rules.equipped(eq,uid);
 const allowed=template.tier<=rules.unlockedTier(S), stamp=equipmentStamp(item), quality=rules.gearRanks[rules.gearRank(item)];
 const groups={total:'Total stats',base:'Base stats',enhancement:'Enhancement',star:'Quality bonus',perfect:'Perfect bonuses',gem:'Socketed gems'};
 for(const group of Object.keys(groups)){
  if(!Object.values(detail[group]).some(Number))delete groups[group];
 }
 if(!worn&&allowed)groups.compare='Compare equipped';
 groups.upgrades='Upgrade options';
 if(view!=='summary'&&!Object.hasOwn(groups,view))view='summary';
 let content='',pages=1;
 if(view==='summary'){
  const primary=Object.keys(detail.base).filter(key=>detail.base[key]).slice(0,2);
  content=primary.map(key=>statLines({[key]:detail.total[key]})).join('');
 }else if(view==='upgrades'){
  const options=[['enhance','Enhance'],['star','Gear Crafting'],['gem','Socket gem'],['tierup','Tier-up']];
  pages=options.length;
  page=Math.max(0,Math.min(page,pages-1));
  const [action,label]=options[page],price=rules.cost(item,action);
  const locked=false;
  const available=price&&!locked&&S.gold>=(price.gold||0)&&rules.materialDefs.every(m=>eq.materials[m.id]>=(price[m.id]||0));
  content=action==='tierup'?`<strong>Tier-up</strong><p>Orange (2★) and finer pieces move to the next tier in Gear Crafting · Tier-up. They keep quality, enhancement and gems.</p>
   <button onclick="$('#modal').close();tierUpGo(${uid})">Open Tier-up</button>`:action==='star'?`<strong>Quality · ${quality.name}</strong><p>Finer pieces are made in Gear Crafting out of spare pieces of the quality below.</p>
   <button onclick="equipmentAction(${uid},'star','${stamp}')">Gear Crafting</button>`:`<strong>${label}</strong><p>${locked?'Requires Lv. '+rules.requiredLevel(template.tier+1):priceText(price)}</p>
   <button ${!available?'disabled':''} onclick="equipmentAction(${uid},'${action}','${stamp}')">${label}</button>`;
 }else{
  const entries=view==='compare'?equipmentCompare(eq,item):
   Object.entries(detail[view]).filter(([,value])=>value!==0).map(([key,value])=>statLines({[key]:value}));
  const perPage=window.innerHeight<430?3:6;
  pages=Math.max(1,Math.ceil(entries.length/perPage));
  page=Math.max(0,Math.min(page,pages-1));
  content=entries.slice(page*perPage,(page+1)*perPage).join('');
 }
 const pager=pages>1?`<div class="sheet-pager">
  <button aria-label="Previous" ${page===0?'disabled':''} onclick="openEquipment(${uid},'${view}',${page-1})">‹</button>
  <span>${page+1} / ${pages}</span>
  <button aria-label="Next" ${page===pages-1?'disabled':''} onclick="openEquipment(${uid},'${view}',${page+1})">›</button></div>`:'';
 const heading=`<div class="gear-detail-header" data-tier="${template.tier}" data-stars="${item.stars}" style="--rarity:${quality.color}">
  <div class="detail-item-icon slot-${template.slot}">${gearArt(template)}<span>T${template.tier}</span></div>
  <div class="gear-heading"><h2>${template.name.replace(/ Ascendant \d+/,"")}${item.enhance?' +'+item.enhance:''}</h2>
  <p>${worn?'Equipped · ':''}${quality.name} · T${template.tier}</p>
  <p class="item-power">Power <strong>${fmt(gearCP(detail))}</strong></p></div></div>`;
 const actions=worn?'':`<div class="sheet-actions"><button ${allowed?'':'disabled'} onclick="equipmentAction(${uid},'equip','${stamp}')">${allowed?'Equip item':'Requires Lv. '+rules.requiredLevel(template.tier)}</button>
 <button onclick="confirmSalvage(${uid})">Salvage</button></div>`;
 if(view==='summary'){
  modal(`<section class="sheet-card">${heading}<div class="item-sheet">
   <div class="sheet-values">${content}</div>${actions}
   <div class="quick-gear-links"><button onclick="openEquipment(${uid},'total')">Details</button>
   <button onclick="openEquipment(${uid},'upgrades')">Upgrade</button></div>
   </div></section>`);
  $('#modal').classList.add('gear-modal');
  return;
 }
 const menu=`<div class="sheet-menu" id="gearSections" role="group" aria-label="Item details" hidden>
  ${Object.entries(groups).map(([key,label])=>`<button type="button" aria-pressed="${key===view}" onclick="openEquipment(${uid},'${key}');document.getElementById('gearSectionButton').focus()">${label}</button>`).join('')}</div>`;
 const trigger=`<button type="button" id="gearSectionButton" aria-expanded="false" aria-controls="gearSections" onclick="toggleEquipmentMenu()">${groups[view]} <span aria-hidden="true">▴</span></button>`;
 modal(menu+`<section class="sheet-card">${heading}<div class="item-sheet"><div class="sheet-controls">${trigger}${pager}</div>
 <div class="sheet-values">${content}</div>${actions}</div></section>`);
 $('#modal').classList.add('gear-modal');
}
function toggleEquipmentMenu(){
 const menu=$('#gearSections'),trigger=$('#gearSectionButton');
 menu.hidden=!menu.hidden;
 trigger.setAttribute('aria-expanded',String(!menu.hidden));
 if(menu.hidden)trigger.focus();
 else menu.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
}
const gearDialog=document.querySelector('#modal');
let gearPressOutside=false;
gearDialog.addEventListener('pointerdown',event=>{
 gearPressOutside=!event.target.closest('.sheet-card,.sheet-menu');
});
gearDialog.addEventListener('click',event=>{
 if(!gearDialog.classList.contains('gear-modal'))return;
 if(gearPressOutside&&!event.target.closest('.sheet-card,.sheet-menu'))gearDialog.close();
 else if(event.target.closest('.sheet-card')&&!event.target.closest('button')&&$('#gearSections')&&!$('#gearSections').hidden)toggleEquipmentMenu();
 gearPressOutside=false;
});
gearDialog.addEventListener('cancel',event=>{
 if(gearDialog.classList.contains('gear-modal')&&$('#gearSections')&&!$('#gearSections').hidden){
  event.preventDefault();
  toggleEquipmentMenu();
 }
});
function refreshEquipmentSurface(){if(screen==='cityBag')cityBag();else if(screen==='cityVault')cityVault();else if(screen==='cityDevour')cityDevour();else if(['inventory','forge','warehouse'].includes(screen))gearWorkspace();else if(screen==='bag')bag();else if(screen==='home')home();wallet()}
function equipmentAction(uid,action,expected){if(gearActionLock)return;if(action==='star'){$('#modal').close();go('cityCraft');return}const eq=eqRules().state(S),entry=eq.items.find(i=>i.uid===uid);if(!entry||equipmentStamp(entry)!==expected){toast('This item changed. Open it again.');return}gearActionLock=true;try{const result=eqRules().perform(S,uid,action);if(!result.ok){toast(result.error);return}save();refreshEquipmentSurface();$('#modal').close();openEquipment(uid);toast(action==='equip'?'Item equipped':action==='craft'?'Next tier crafted. All upgrades kept.':'Equipment improved')}finally{setTimeout(()=>gearActionLock=false,220)}}
// Gear Power on cards (2026-12-20): the piece's stats through the hero's combat-formula power (wgCP), like the plate. detail().power stays
// the quick sort / auto-equip score.
function gearCP(d){try{return typeof wgCP==='function'&&d&&d.total?wgCP(d.total):d?.power||0}catch(e){return d?.power||0}}
// How many slots have a spare piece that would make her stronger (cached: asked on every home and Bag render).
let gearBetterKey='',gearBetterN=0,gearBetterGain=0,bestFrom=0;   // gain = the summed share of her power
function gearBetter(){
 const r=eqRules(),eq=r.state(S),open=r.unlockedTier(S),key=[eq.items.length,eq.items.at(-1)?.uid,open,Object.values(eq.equipped).join('.'),eq.items.filter(e=>e.stored).length].join('|');
 if(key===gearBetterKey)return gearBetterN;
 let n=0,gain=0;const base=r.stats(S).power;
 for(const slot of r.slots){const cur=eq.items.find(e=>e.uid===eq.equipped[slot.id]),with_=e=>{const sw=r.enhanceSwap(cur,e);return sw?{...e,enhance:sw[0]}:e};
  const best=eq.items.filter(e=>!e.stored&&e!==cur&&r.catalog[e.template].slot===slot.id&&r.catalog[e.template].tier<=open).map(e=>[r.detail(with_(e)).power,e]).sort((a,b)=>b[0]-a[0])[0];if(!best)continue;
  const e=best[1],items=eq.items.map(x=>x===e?with_(e):x);const p=r.stats({...S,equipment:{...eq,items,equipped:{...eq.equipped,[slot.id]:e.uid}}}).power;if(p>base){n++;gain+=p/base-1}}
 gearBetterKey=key;gearBetterGain=gain;return gearBetterN=n}
function autoEquipBest(){const r=eqRules(),eq=r.state(S),changed=new Set();for(let pass=0;pass<3;pass++){let improved=false;for(const slot of r.slots){let bestUid=eq.equipped[slot.id],bestPower=r.stats({...S,equipment:eq}).power;for(const candidate of eq.items.filter(i=>!i.stored&&r.catalog[i.template].tier<=r.unlockedTier(S)&&r.catalog[i.template].slot===slot.id)){const cur=eq.items.find(e=>e.uid===eq.equipped[slot.id]),sw=r.enhanceSwap(cur,candidate),items=sw?eq.items.map(e=>e===candidate?{...e,enhance:sw[0]}:e===cur?{...e,enhance:sw[1]}:e):eq.items;const power=r.stats({...S,equipment:{...eq,items,equipped:{...eq.equipped,[slot.id]:candidate.uid}}}).power;if(power>bestPower){bestPower=power;bestUid=candidate.uid}}if(bestUid!==eq.equipped[slot.id]){r.enhanceMove(eq.items.find(e=>e.uid===eq.equipped[slot.id]),eq.items.find(e=>e.uid===bestUid));eq.equipped[slot.id]=bestUid;changed.add(slot.id);improved=true}}if(!improved)break}if(changed.size){S.equipment=eq;gearBetterKey='';save();if(screen==='cityBag')cityBag();else bag();toast(changed.size+(changed.size>1?' better pieces on':' better piece on')+(bestFrom?' · ⚔ +'+fmt(Math.max(0,Math.round(stats().power)-bestFrom)):''))}else {const locked=eq.items.filter(i=>!i.stored&&r.catalog[i.template].tier>r.unlockedTier(S)).map(i=>r.catalog[i.template].tier);toast(locked.length?'Best available gear equipped. T'+Math.min(...locked)+' requires Lv. '+r.requiredLevel(Math.min(...locked))+'.':'Your strongest items are already equipped')}}
function confirmSalvage(uid){const r=eqRules(),eq=r.state(S),entry=eq.items.find(i=>i.uid===uid);if(!entry||r.equipped(eq,uid))return;const t=r.catalog[entry.template];modal(`<p class="eyebrow">SALVAGE SPARE EQUIPMENT</p><h2>${t.name}</h2><p>This spare item will become ${3+t.grade*3+entry.enhance} enhancement crystals and ${50*(t.grade+1)} gold. Socketed gems and ${entry.stars} star shards are recovered.</p><p class="rules">This item will be removed. Equipped items are protected.</p><button onclick="openEquipment(${uid})">Keep item</button> <button class="primary" onclick="salvageEquipment(${uid})">Salvage this item</button>`)}
function salvageEquipment(uid){if(gearActionLock)return;gearActionLock=true;try{const result=eqRules().salvage(S,uid);if(!result.ok){toast(result.error);return}save();$('#modal').close();refreshEquipmentSurface();toast('Spare equipment salvaged')}finally{setTimeout(()=>gearActionLock=false,220)}}
function equipmentGift(){const r=eqRules(),eq=r.state(S);S.equipment=eq;eq.materials.stone+=100;eq.materials.shard+=30;eq.materials.gem+=6;eq.materials.essence+=20;r.addDrop(S,3);save();bag();toast('Test chest: crystals, shards, gems, essence and one Epic item')}
// Small item card like the bag's (user 2026-12-10: "material info should be small pop-ups, ours fill the screen"), with where to get it.
const MAT_GET={stone:[['Guardian Hunt',"go('dungeons')"],['Crystal Mine',"rlPick('crystal');go('realms')"],['Challenge',"go('cityExplore')"],['Mini Games',"go('games')"]],
 shard:[['Guardian Hunt',"go('dungeons')"],['Starfall Ruins',"rlPick('shard');go('realms')"],['Castle Defense',"go('defense')"]],
 gem:[['Guardian Hunt',"go('dungeons')"],['Gem Grotto',"rlPick('gem');go('realms')"],['Devour',"go('cityDevour')"]],
 essence:[['Guardian Hunt',"go('dungeons')"],['Essence Spring',"rlPick('essence');go('realms')"]],
 synthesis:[['Guardian Hunt',"go('dungeons')"],['Forge keeper',"go('quests')"],['Essence Spring',"rlPick('essence');go('realms')"]]};
for(const k of Object.keys(MAT_GET))MAT_GET[k].push(['SVIP Shop',"patronPage='shop';patronView=0;go('patron')"]);
// Synthesis stones are the scarce one: the card also sells one for gold (the old Gear page's buyStone).
function matBuySyn(){if(!eqRules().buyStone(S))return toast('Not enough gold.');save();wallet();if(screen==='cityCraft')cityCraft();materialInfo('synthesis')}
function materialInfo(id){const r=eqRules(),m=r.materialDefs.find(m=>m.id===id);if(!m)return;let get=(MAT_GET[id]||[]).map(([n,a])=>'<button class="den-gold" onclick="$(\'#modal\').close();'+a+'">'+denPlain+n+'</button>').join('');if(id==='synthesis')get+='<button class="den-gold" onclick="matBuySyn()">'+denPlain+'Buy 1 · '+fmt(r.stonePrice||1000)+' gold</button>';bagCard(equipmentIcon(m.icon),m.color,m.name,'Material',r.state(S).materials[id],bagNotes[id]+(get?'</p><h3>◆ Acquisition</h3><p>':''),get)}
const HERO_STAT_GROUPS={
basic:['attack','health','penetration','defense','accuracy','dodge','crit','critResistance','shieldHealth','speed'],
advanced:['damageBonus','damageReduction','critDamage','block','elementalAttack','elementalDefense','armor','attackInterval','healing','expBonus']
};
const HERO_STAT_HELP={
attack:'Base damage for arrows and skills. Improved by your weapon and dragon.',
health:'Maximum health. Improved by levels and armor.',
penetration:'Each point increases outgoing damage by 0.1%, up to 35%.',
defense:'Reduces every incoming hit. Its effective reduction is shown as Armor.',
accuracy:'Counters enemy dodge. Your hit chance is Accuracy minus enemy Dodge, capped at 100%. Celestial Arrow always hits.',
dodge:'Chance to evade regular strikes. Accuracy above 100% counters Dodge. Windstep and moving out of danger also evade strikes.',
crit:'Chance for an automatic arrow to critically strike, before enemy Crit RES. Maximum 75%.',
critResistance:'Reduces enemy critical chance by this many percentage points. Maximum 30%.',
shieldHealth:'A barrier at the start of each dungeon, EXP dungeon or friendly spar. Absorbs damage before HP. Guardian Ring upgrades increase it.',
speed:'100 Speed gives one automatic arrow per second. Higher Speed reduces the attack interval.',
damageBonus:'Percentage bonus to all outgoing damage.',
damageReduction:'Additional percentage reduction after defense. Maximum 50%.',
critDamage:'Total damage of a critical arrow compared with a normal arrow. Bracers improve it.',
block:'Chance to halve incoming damage. Maximum 40%.',
elementalAttack:'Extra damage added to Celestial Arrow. Necklace and Amulet upgrades increase it.',
elementalDefense:'Extra defense against power strikes, applied after normal defense.',
armor:'Effective reduction from DEF. DMG Reduction and Block apply separately afterwards.',
attackInterval:'Seconds between automatic arrows before ally effects.',
healing:'Maximum HP restored by Healing Bloom, equal to 25% of maximum health.',
expBonus:'Percentage bonus applied to earned Adventure EXP.'
};
function heroStatValue(key,st){const pk=eqRules().percentKeys.has(key);return key==='attackInterval'?st[key].toFixed(2)+'s':(Number.isInteger(st[key])||!pk?fmt(Math.round(st[key])):st[key].toFixed(Math.abs(st[key])>=100?0:Math.abs(st[key])>=10?1:2).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,''))+(eqRules().percentKeys.has(key)?'%':'')}
function heroAttributesMarkup(group='basic',st=stats()){
return `<div class="hero-attribute-tabs" role="tablist" aria-label="Hero attributes">${[['basic','Basic'],['advanced','Advanced']].map(([id,label])=>`<button role="tab" aria-selected="${id===group}" onclick="showHeroStatTab('${id}')">${label}</button>`).join('')}</div><div class="hero-attribute-grid" role="tabpanel" aria-label="${group==='basic'?'Basic Attributes':'Advanced Stats'}">${HERO_STAT_GROUPS[group].map(key=>`<button class="hero-attribute" onclick="explainHeroStat('${key}')"><span>${statIcon(key,'stat-art')}${eqRules().labels[key]}</span><b>${heroStatValue(key,st)}</b></button>`).join('')}</div><div class="hero-stat-explanation" id="heroStatExplanation" aria-live="polite">Tap an attribute to see how it works.</div>`;
}
function showHeroStatTab(group){if(!Object.hasOwn(HERO_STAT_GROUPS,group))return;const panel=$('#heroAttributes');if(panel)panel.innerHTML=heroAttributesMarkup(group)}
function explainHeroStat(key){if(!Object.hasOwn(HERO_STAT_HELP,key))return;$('#heroStatExplanation').innerHTML=`<strong>${eqRules().labels[key]}</strong><span>${HERO_STAT_HELP[key]}</span>`}
function openHeroStats(){const st=stats();modal(`<div class="hero-stats-dialog"><p class="eyebrow">YOUR COMPLETE ATTRIBUTES</p><h2>${esc(heroNm())} · Level ${level()}</h2><div class="hero-stats-power">${statIcon('power')}<span>Power</span><b>${fmt(st.power)}</b></div><div id="heroAttributes">${heroAttributesMarkup('basic',st)}</div><p class="rules">Your equipped gear, enhancements, stars and gems contribute to these totals.</p></div>`);$('#modal').classList.add('bw-pop','hs-pop')}

function equipmentRewardHtml(reward){if(!reward)return '';return eqRules().materialDefs.filter(m=>reward[m.id]>0).map(m=>`<span class="reward">${equipmentIcon(m.icon)}${reward[m.id]} ${m.name.toLowerCase()}${reward[m.id]>1?'s':''}</span>`).join('')}
function bossLootPreview(id){const r=eqRules(),t=r.bossLootTables[id];if(!t)return '';const drops=r.bossDropsOf(id).map(([n,p])=>[r.gearRanks[n],p]);return `<div class="boss-loot-preview"><strong>Guaranteed boss loot</strong><p>${r.bossDropCount} equipment pieces · ${r.bossGearLabel(id)} · wearable at Lv. ${Math.max(1,r.requiredLevel(r.bossGearTier(id)))}</p><p>${drops.map(([q,p])=>`<b style="color:${q.color}">${q.name} ${+(p*100).toFixed(1)}%</b>`).join(' · ')}</p><small>${t.slots.map(id=>r.slots.find(s=>s.id===id).name).join(' · ')}</small><small>Orange (2★) pieces make a 2-Star Red in Gear Crafting · Blue, Purple and 1-Star Orange feed the Glimmer Maw</small><small>${t.stone} crystals · ${t.shard} star shards · ${t.gem} ${t.gem===1?'gem':'gems'} · ${t.essence} forge essence</small></div>`;}
// What a guardian can drop, with the real chances of the rare things.
function dungeonLoot(){
 const r=eqRules(),tier=r.bossGearTier(lobbyDungeon);bagArtVars();
 const row=(icon,hue,name,note)=>'<div class="loot-row" style="--rarity:'+hue+'"><span>'+icon+'</span><b>'+name+'</b><em>'+note+'</em></div>';
 const piece=(n,note)=>{const q=r.gearRanks[n];return row(gearArt(r.catalog['bow-t'+tier]),q.color,q.name+' piece'+(q.stars?' · '+'★'.repeat(q.stars):''),note)};
 rulesPop('<h2>Guardian drops</h2><p>Every victory gives '+r.bossDropCount+' pieces of equipment'+' of T'+tier+' and a chest. Each piece rolls its quality'+(r.bossTryout(lobbyDungeon)?' (Try-out guardian: Blue pieces too)':'; Blue pieces drop only from the Try-out guardian, the first of each tier')+'. Rare drops are rolled each time.</p><div class="loot-list">'
  +r.bossDropsOf(lobbyDungeon).map(([n,p])=>piece(n,+(p*100).toFixed(1)+'% a piece')).join('')+r.bossBag.map(([id,n])=>row(bagIcon(id),r.bagRarity[r.bagItemById[id].rarity][1],r.bagItemById[id].name+(n>1?' ×'+n:''),'always')).join('')+row(bagIcon('chest1'),r.bagRarity.b[1],'Oak Chest','always')+(()=>{const m=r.materialDefs.find(m=>m.id==='synthesis'),w=S.dungeonWins||0;return row(equipmentIcon(m.icon),m.color,m.name,'every '+r.bossSynEvery+'th guardian · '+(w%r.bossSynEvery)+'/'+r.bossSynEvery)})()
  +r.bossRare.filter(x=>x.kind!=='item'||!r.rareGate||!(g=>g&&typeof Unlocks!=='undefined'&&!window.WOW_NO_GATE&&!Unlocks.open(S,g))(r.rareGate(x.id))).map(x=>x.kind==='gear'?piece(x.rank,Math.round(x.chance*100)+'%'):row(bagIcon(x.id),r.bagRarity[r.bagItemById[x.id].rarity][1],r.bagItemById[x.id].name,(x.chance<.01?+(x.chance*100).toFixed(1):Math.round(x.chance*100))+'%')).join('')+'</div>');
}
function bossDropMarkup(reward){
 const rare=(reward.rare||[]).map(x=>x.kind==='gear'?eqRules().gearRanks[x.rank].name+' piece':eqRules().bagItemById[x.id].name);
 const bagLine=(reward.bag||[]).length?`<p class="boss-bag">Also: ${reward.bag.map(([id,n])=>eqRules().bagItemById[id].name+(n>1?' ×'+n:'')).join(', ')}.</p>`:'';
 const fed=bagLine+(rare.length?`<p class="boss-rare">Rare drop: ${rare.join(', ')}!</p>`:'')+(reward.devoured?`<p>The Glimmer Maw ate the Blue, Purple and 1-Star Orange pieces: +${fmt(reward.devoured)} Maw EXP.</p>`:'');
 if(!reward.entry)return fed;
 const r=eqRules(),eq=r.state(S),e=reward.entry,t=r.catalog[e.template],q=r.gearRanks[r.gearRank(e)],power=stats().power,next=r.stats({...S,equipment:{...eq,equipped:{...eq.equipped,[t.slot]:e.uid}}}).power,diff=next-power;
 return `<section class="boss-drop-card" style="--loot-color:${q.color}"><p class="eyebrow">BOSS EQUIPMENT FOUND</p><div class="boss-drop-row">${(reward.entries||[e]).map(x=>equipmentCell(x,{compact:true})).join('')}</div><div class="boss-drop-heading"><div><h3>${t.name}</h3><strong>${q.name} · T${t.tier}</strong><p class="loot-power">${diff>0?'+'+fmt(diff)+' hero power if equipped':diff<0?'Your equipped item is stronger.':'Same hero power. Compare its attributes.'}</p></div></div>${fed}<div class="row"><button class="primary" onclick="openEquipment(${e.uid})">Compare / Equip / Enhance</button><button onclick="$('#modal').close();openScreen('cityCraft')">Gear Crafting</button></div><small>Five Orange pieces make a 2-Star Red · Blue and Purple feed the Glimmer Maw</small></section>`;
}
function characterSheet(){
 const st=stats();
 $('#main').innerHTML=`<section class="character-folio"><div class="folio-portrait"><img src="${reinaLookPath(false)}" alt="REINA"><h1>${esc(heroNm())}</h1><strong>Level ${level()} · ${fmt(st.power)} Power</strong></div><div id="heroAttributes">${heroAttributesMarkup('basic',st)}</div></section>`;
}
let forgeUid=null,forgeMode='tier',forgeDonors=[];
function setForgeMode(mode){forgeMode='tier';forgeDonors=[];gearWorkspace()}
// The old v301 Forge page only lists pieces; a tap opens Gear Crafting · Tier-up on that piece (QA 2026-12-03: it did nothing).
function selectForgePiece(uid){forgeUid=uid;forgeDonors=[];if(typeof tierUpGo==='function')tierUpGo(uid);else gearWorkspace()}
function buyForgeStone(){if(!eqRules().buyStone(S))return;save();wallet();gearWorkspace();toast('Synthesis stone +1')}
function forgeRecipe(){return `<section class="forge-recipe"><h2>Tier-up</h2><p>Raising a piece's tier now lives in Gear Crafting · Tier-up: the piece keeps its quality, enhancement and gems.</p><button onclick="tierUpGo()">Open Tier-up</button></section>`}
function gearWorkspace(){
 const r=eqRules(),eq=r.state(S);
 const titles={inventory:'Bag',forge:'Gear Crafting',warehouse:'Warehouse'};
 const pieces=eq.items.filter(e=>!e.stored);
 const card=e=>`<div class="inventory-piece">${equipmentCell(e,{equipped:r.equipped(eq,e.uid),forge:screen==='forge'})}<small>${r.catalog[e.template].name}</small></div>`;
 const storage=e=>`<div class="inventory-piece">${equipmentCell(e,{warehouse:true})}</div>`;
 let content='';
 if(screen==='warehouse'){
  const stored=eq.items.filter(e=>e.stored),spares=pieces.filter(e=>!r.equipped(eq,e.uid));
  content=`<section class="warehouse-pane"><h2>Stored gear · ${stored.length}</h2><div class="work-grid">${stored.map(storage).join('')||'<p>Your vault is empty.</p>'}</div></section><section class="warehouse-pane"><h2>Bag · ${spares.length}</h2><div class="work-grid">${spares.map(storage).join('')||'<p>No spare gear to deposit.</p>'}</div></section>`;
 }else{
  content=(screen==='forge'?forgeRecipe():'')+'<div class="work-grid">'+pieces.map(card).join('')+'</div>';
  if(screen==='inventory')content+='<h2>Materials</h2><div class="work-grid">'+r.materialDefs.map(m=>`<button class="storage-slot material-cell" aria-label="${m.name}, ${fmt(eq.materials[m.id])}" onclick="materialInfo('${m.id}')">${equipmentIcon(m.icon)}<strong>${m.name}</strong><small>${fmt(eq.materials[m.id])}</small></button>`).join('')+'</div>';
 }
 $('#main').innerHTML=`<div class="topline"><h1>${titles[screen]}</h1></div><section class="gear-workspace">${content}</section>`;
}
function transferGear(uid,stored){
 const eq=eqRules().state(S),entry=eq.items.find(e=>e.uid===uid);
 if(!entry||eqRules().equipped(eq,uid)||Boolean(entry.stored)===stored)return;
 if(stored)entry.stored=true;else delete entry.stored;
 S.equipment=eq;save();refreshEquipmentSurface();
}

// EXP Potion timer: "3x EXP · 1h 20m" (x3 first, then x2)
function xpPotLabel(){const v=WonderProgress.potState(S),m=Math.ceil(v.ms/6e4);return v.ms>0?v.m+'x EXP Forest · '+(m>=60?Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m':m+'m'):''}
const xpPotClock=ms=>{const t=Math.ceil(ms/1e3),h=Math.floor(t/3600),m=Math.floor(t%3600/60),c=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(c).padStart(2,'0')};
let xpPotTimer=0;
// Home: a free-standing pill at the top centre (2026-12-14, user: "so it is seen at once how many minutes are left; not an icon on an icon").
// Counts down every second while home is open; a tap opens the EXP Forest.
function xpPotHome(){const v=WonderProgress.potState(S);if(!(v.ms>0))return '';clearInterval(xpPotTimer);xpPotTimer=setInterval(()=>{const el=document.querySelector('.city-xppot em');if(!el||screen!=='home'){clearInterval(xpPotTimer);return}const w=WonderProgress.potState(S);if(!(w.ms>0)){clearInterval(xpPotTimer);el.closest('.city-xppot').remove();return}el.textContent=xpPotClock(w.ms)},1000);const m=v.m;return `<button class="city-xppot" onclick="go('expLobby')" aria-label="${esc(xpPotLabel())}">${denPlain}<img src="${artPath('forge-expPot'+(m===1.5?'15':m))}" alt=""><b>${m}x</b><em>${xpPotClock(v.ms)}</em></button>`}
function reinaCharacter(records=false){
 const st=stats(),progress=WonderProgress,cap=level()===progress.maxLevel;
 const xpp=progress.into(S.xp),xp=xpp.cur,xpNeed=xpp.need;
 const rows=[['ATK','attack'],['HP','health'],['ARP','penetration'],['DEF','defense'],['Accuracy','accuracy'],['Dodge','dodge'],['Crit','crit'],['Crit RES','critResistance'],['Shield HP','shieldHealth'],['Crit DMG','critDamage']];
 const attributes=rows.map(([label,key])=>`<div>${statIcon(key,'stat-art')}<span>${label}</span><b>${heroStatValue(key,st)}</b></div>`).join('');
 const history=[['Dungeon victories',S.dungeonWins],['Sparring victories',S.sparWins],['Castle Defense victories',S.defenseWins],['Best Dragon Merge score',S.mergeBest]];
 $('#main').innerHTML=`<section class="reina-sheet"><header><strong>Character</strong><h1>Lv. ${level()} &nbsp;${esc(heroNm())}</h1></header>
 <div class="reina-display"><div class="reina-plinth"></div><div class="reina-sheet-wings">${artImage(S.wings,'')}</div><img class="reina-figure" src="${reinaLookPath(false)}" alt="Reina"><div class="reina-familiar">${dragonSVG(item(S.dragon))}</div>
 <aside><button onclick="go('fashion')">${uiIcon('equipment')}Fashion</button><button onclick="settingsOpen()">${uiIcon('settings')}Settings</button></aside></div>
 <button class="reina-power" aria-label="Combat power and all attributes" onclick="openHeroStats()">${statIcon('power')}${fmt(st.power)}</button>
 <section class="reina-values${records&&typeof Achieve!=='undefined'?' ach-on':''}">${records?(typeof Achieve!=='undefined'?achPanel():`<div class="reina-records">${history.map(([name,n])=>`<div>${name}<b>${fmt(n||0)}</b></div>`).join('')}</div>`):`<div class="reina-exp"><b>EXP</b><div role="progressbar" aria-label="Level experience" aria-valuenow="${xp}" aria-valuemax="${xpNeed}"><i style="width:${100*xp/xpNeed}%"></i><span>${cap?'MAX':progress.bar(S.xp).text}</span></div></div><div class="reina-grid">${attributes}</div><button class="reina-details" onclick="openHeroStats()">All attributes ›</button>`}</section>
 <div class="reina-sheet-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button><button aria-pressed="${!records}" onclick="reinaCharacter()">${uiIcon('hero')}Character</button><button aria-pressed="false" onclick="openTitles('character')">${uiIcon('laurel')}Title${typeof titleDue==='function'&&titleDue()?'<em class="reina-dot"></em>':''}</button></div></section>`;
}

let cityBagFilter='Common',cityBagOrder='slot',vaultSel='',vaultTab='Common',vaultOrder='slot',devourPicks=[];
const bagUseMany=50;
function cityBagPick(mode){
 const r=eqRules(),eq=r.state(S),spares=mode==='Convert';
 const choices=eq.items.filter(e=>!e.stored&&(spares?!e.starter&&!r.equipped(eq,e.uid):r.equipped(eq,e.uid)));
 const pick=e=>{
  const action=spares?`confirmSalvage(${e.uid})`:`openEquipment(${e.uid},'upgrades',${mode==='Gem'?2:mode==='Star'?1:0})`;
  return `<button aria-label="${r.catalog[e.template].name}" onclick="${action}">${gearArt(r.catalog[e.template])}</button>`;
 };
 modal(`<h2>${mode}</h2><p>${spares?'Tap spare gear to turn it into materials.':'Choose equipped gear.'}</p><div class="satchel-choice">${choices.map(pick).join('')||'No eligible equipment.'}</div>`);
}
// ---- Bag contents: stacks, materials and pet items next to the equipment -------------------------------------------
function bagArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--bag-items'))return;root.style.setProperty('--bag-items','url("'+artPath('comp-bag-items')+'")')}
// The sixteen pictures of comp-bag-items (4 x 4), named: never by the place in bagItems (new potions in that list had moved every picture after them: a Pet Egg showed crystals, 2026-12-29)
const BAG_CELLS=['exp1','exp2','gold1','gold2','chest1','chest2','chest3','gearbox','potion','wish','petegg','sealbag','shardbag','stonebag','gembox','essence'];
const bagIcon=id=>{const gi=WonderGear.bagItemById[id];if(gi?.img)return '<img class="bag-ico bag-art al-bagcard" src="'+artPath(gi.img)+'" alt="">';if(gi?.gem)return gemIcon(gi.gem+gi.lv,'bag-ico');if(gi?.hroom&&typeof HolyRoom!=='undefined'&&typeof hwArt==='function'&&typeof heroPainted==='function'&&heroPainted()){const m=HolyRoom.getLook(id);if(m)return '<img class="bag-ico bag-art" src="'+hwArt(m.id)+'" alt="">'}if(WonderGear.bagItemById[id]?.art)return '<img class="bag-ico bag-art" src="'+artPath('forge-'+id)+'" alt="">';const n=Math.max(0,BAG_CELLS.indexOf(id));return '<i class="bag-ico" style="background-position:'+(n%4)/3*100+'% '+Math.floor(n/4)/3*100+'%"></i>'};
const bagHue=k=>WonderGear.bagRarity[k][1];
const bagNum=n=>n>=1e4?new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n):String(n);
const bagNotes={stone:'Enhances equipment and crafts better gear. From every guardian, the Crystal Mine, Challenge and mini games.',shard:'Adds stars to equipment and pets. From every guardian, the Starfall Ruins and Castle Defense.',gem:'For Rainbow and Divine Rainbow crafting. From every guardian and the Gem Grotto.',synthesis:'For Rainbow and Divine Rainbow crafting. Every 15th guardian gives one; also Quest Journal and Essence Spring (3F and up).',essence:'For Dark Gold and 5-Star Relic crafting. From every guardian and the Essence Spring.'};
const bagTabs=['Common','Materials','Pet','ALL'],vaultTabs=['Common','Materials','ALL'];
// What one tab holds, as tiles. where: 'bag' or 'vault'; petTab: the view has its own Pet tab.
function bagThings(tab,where='bag',petTab=true,order='slot'){
 const r=WonderGear,eq=r.state(S),vault=where==='vault',out=[],all=tab==='ALL';
 const stack=(key,icon,n,hue,name,rank=0)=>out.push({key,n,hue,name,rank,html:icon+'<b>'+bagNum(n)+'</b>'});
 const items=want=>{for(const i of r.bagItems){const n=vault?r.vaultCount(S,'i:'+i.id):r.bagCount(S,i.id);if(n&&want(i))stack('i:'+i.id,bagIcon(i.id),n,bagHue(i.rarity),i.name,'bpor'.indexOf(i.rarity))}};
 if(tab==='Common'||all){
  items(i=>all||(!petTab||!i.pet)&&!i.mat);
  const gear=eq.items.filter(e=>vault?e.stored:!e.stored&&!r.equipped(eq,e.uid)).sort((a,b)=>order==='power'?r.detail(b).power-r.detail(a).power:r.slots.findIndex(s=>s.id===r.catalog[a.template].slot)-r.slots.findIndex(s=>s.id===r.catalog[b.template].slot)||a.uid-b.uid);
  for(const e of gear)out.push({key:'g:'+e.uid,gear:e,name:r.catalog[e.template].name,rank:r.catalog[e.template].grade});
 }
 if(tab==='Materials'||all){
  if(!all)items(i=>i.mat);
  for(const m of r.materialDefs){const n=vault?r.vaultCount(S,'m:'+m.id):eq.materials[m.id];if(n>0)stack('m:'+m.id,equipmentIcon(m.icon),n,m.color,m.name,1)}
  if(!vault){const t=r.talentState(S);if(t.seals>0)stack('t:seals',denIcon('misc',0,4,1),t.seals,bagHue('p'),'Talent Seal',1);if(t.books>0)stack('t:books',denIcon('misc',1,4,1),t.books,bagHue('o'),'Prophecy Book',2)}
 }
 if((tab==='Pet'||all)&&!vault){
  if(tab==='Pet')items(i=>i.pet);
  for(const p of r.familiars){const n=r.petSpares(S,p.id);if(n)out.push({key:'p:'+p.id,n,hue:bagHue({Common:'b',Rare:'p',Epic:'o'}[p.rarity]||'r'),name:p.name,rank:2,html:'<img src="'+petPicture(p)+'" alt=""><em class="bag-bar"><u style="width:'+Math.min(100,n/r.synthNeed*100)+'%"></u><span>'+n+'/'+r.synthNeed+'</span></em>'})}
  for(const p of r.familiars){const n=r.petShards(S,p.id);if(n){const goal=S.owned.includes(p.id)?r.petStarCost(S,p.id)||n:r.petShardNeed;out.push({key:'q:'+p.id,n,hue:bagHue({Common:'b',Rare:'p',Epic:'o'}[p.rarity]||'r'),name:p.name+' Shards',rank:2,html:'<img class="bag-shard" src="'+petPicture(p)+'" alt=""><i class="bag-shard-gem">◆</i><em class="bag-bar"><u style="width:'+Math.min(100,n/goal*100)+'%"></u><span>'+n+'/'+goal+'</span></em>'})}}
  if(S.emberShards>0)stack('t:ember',uiIcon('gem'),S.emberShards,bagHue('r'),'Ember Shard',3);
 }
 return order==='power'?out.map((t,i)=>[t,i]).sort((a,b)=>b[0].rank-a[0].rank||a[1]-b[1]).map(x=>x[0]):out;
}
function bagTile(t,click,pressed=null){
 if(t.gear)return equipmentCell(t.gear,{act:click,pressed});
 return `<button class="satchel-stack bag-tile" style="--rarity:${t.hue}" aria-label="${esc(t.name)}, ${t.n}" ${pressed===null?'':'aria-pressed="'+pressed+'"'} onclick="${click}">${denPlain}${t.html}</button>`;
}
const BAG_COLS=8;   // tiles a row in Bag / Warehouse / Devour (user 2026-12-10: "icons smaller"; was 6)
function bagPad(cells,least=24,key='bag'){while(cells.length<least||cells.length%BAG_COLS)cells.push('<span class="bag-empty"></span>');return moreTiles(cells,key)}
// Long bags (user 2026-12-26: never limit the bag): the first `MORE_STEP` tiles are drawn, the next ones when she scrolls near the end; 600 tiles at once
// took 2-3 seconds. How far a grid was unrolled is kept while she stays on the screen, so a redraw does not lose her place.
const MORE_STEP=96,moreRest=new Map(),moreShown=new Map();let moreId=0,moreScreen=0;
function moreTiles(cells,key){
 if(moreScreen!==screenChangedAt){moreScreen=screenChangedAt;moreRest.clear();moreShown.clear()}
 const n=Math.max(MORE_STEP,moreShown.get(key)||0);if(cells.length<=n)return cells.join('');
 for(const [id,x] of moreRest)if(x.key===key)moreRest.delete(id);
 moreRest.set(++moreId,{key,cells:cells.slice(n),n});return cells.slice(0,n).join('')+`<i class="more-tiles" data-more="${moreId}"></i>`;
}
function moreFill(box){
 for(const e of box.querySelectorAll?.('.more-tiles')||[]){const x=moreRest.get(+e.dataset.more);if(!x){e.remove();continue}
  if(e.getBoundingClientRect().top>box.getBoundingClientRect().bottom+500)continue;
  e.insertAdjacentHTML('beforebegin',x.cells.splice(0,MORE_STEP).join(''));x.n+=MORE_STEP;moreShown.set(x.key,x.n);if(!x.cells.length){moreRest.delete(+e.dataset.more);e.remove()}}
}
if(typeof document.addEventListener==='function')document.addEventListener('scroll',e=>{if(moreRest.size&&e.target?.querySelector?.('.more-tiles'))moreFill(e.target)},{capture:true,passive:true});
// Dismantle spare room look copies into the room's essence (2026-12-15, `Spares` in ascent.js)
function bagSpareBtn(id){if(typeof Spares==='undefined')return '';const k=Spares.spare(S,id),e=k&&Spares.worth(id,k);if(!e)return '';const f=Spares.find(id),nm=WonderGear.bagItemById[f.r.ess]?.name||'essence';return '<button class="den-gold" onclick="bagSpareGo(\''+id+'\')">'+denPlain+'Dismantle ×'+k+' · +'+e+' '+esc(nm)+'</button>'}
function bagSpareGo(id){const r=Spares.dismantle(S,id);if(!r)return;save();$('#modal').close();toast('+'+r.n+' '+(WonderGear.bagItemById[r.ess]?.name||'essence'));if(screen==='cityBag')render()}
// ---- Where to get it (2026-12-25): every item card names the places that really give the item, read from their own drop and
// shop lists, and a tap goes there. `whyGet` = the short reason under a grey upgrade button with a "Get more" beside it.
// items whose only door is a room, not a drop list
const ITEM_FROM=[[/^chest1$/,'Guardian Hunt',"go('dungeons')"],[/^sdJade$/,'Star Rites',"go('rites')"],[/^mirShard$/,'Twin Mirage',"go('mirage')"],[/^(mindEssence|mindFlame|mindPrism)$/,'Dreamlight',"mindOpen('cityBag')"],[/^svShard$/,'Skyship Voyage',"skyshipOpen('cityBag')"],[/^gl(Shard|Ess)/,'Elder Glyphs',"glyphsOpen('cityBag')"],
 [/^wonderCard$/,'Wonder Album',"go('album')"],[/^museCard/,'SVIP',"go('patron')"],[/^helpBadge$/,'Ally Help',"allyHelpOpen()"],[/^titanCard$/,'Forgotten Realm',"titanOpen('realm','cityBag')"],[/^dragonPearl$/,'Star Rites',"go('rites')"],
 [/^(huntKey|supremeKey|keyPack)$/,'Sky Cup',"go('rankRush')"],[/^expPot/,'General Store',"go('shop');storeGo('mats')"],[/^superTicket$/,'Day Plan',"go('mustdo')"],[/^td(Ticket|Recruit|Reshuffle|Insight|Rally)$/,'Castle Defense',"go('defense')"]];
function itemSources(id){
 const out=[],lv=level(),add=(name,act,at=0)=>{if(!out.some(x=>x[0]===name))out.push([name,act,at])},t=f=>{try{f()}catch{}},has=v=>JSON.stringify(v||'').includes('"'+id+'"');
 t(()=>{for(const d of MatDun.list){const k=[0,1,2,3].find(k=>MatDun.drops(d.id,k).some(r=>r[0]===id));if(k!==undefined)add(d.name,"skinDunGo('"+d.id+"')",MatDun.unlocked(d.id,k,lv,S)?0:d.open[k])}});
 t(()=>{for(const r of Realms.list)if(r.gear&&[1,5,10,20,31].some(f=>has(r.reward(f))))add(r.name,"rlPick('"+r.id+"');go('realms')",lv>=r.lv?0:r.lv)});
 t(()=>{if(WonderGear.bossItemIds().includes(id))add('Guardian Hunt',"go('dungeons')")});
 t(()=>{if(has(Store.mats))add('General Store',"go('shop');storeGo('mats')")});
 t(()=>{if([Rites.rare,Rites.common,Rites.rareBy,Rites.commonBy,Rites.relicBy,Rites.weaponBy,Rites.treasureBy].some(has))add('Star Rites',"go('rites')")});
 t(()=>{if(has(Ladder.shop))add('Honor Shop',"storeOpen('honor')")});
 t(()=>{if(has(WonderGear.contestShop))add('Contest Shop',"storeOpen('contest')")});
 t(()=>{if(has(WonderGear.cloudShop))add('Cloud Shop',"storeOpen('cloud')")});
 t(()=>{if(S.guild&&has(WonderGear.guildShop))add('Guild Shop',"storeOpen('guild')")});
 t(()=>{if(PetEvo.ware(id))add('Talent Shop',"petOpen('TalentShop')")});
 t(()=>{if(has(AllyHelp.shop))add("Helper's Exchange","allyHelpOpen('shop')")});
 t(()=>{const g=/^gem[RSWG](\d)$/.exec(id);if(!g)return;if(g[1]==='1'||g[1]==='4')add('Gem Shop',"forgeGo('Gem','Gem Shop')");if(g[1]!=='1')add('Synthesize',"forgeGo('Gem','Synthesize')")});
 for(const [re,n,act] of ITEM_FROM)if(re.test(id))add(n,act);
 return out.sort((a,b)=>!!a[2]-!!b[2]).slice(0,4);
}
function getSrcRow(l){return l.length?'<div class="get-row"><small>Where to get it</small><div>'+l.map(([n,a,at])=>'<button class="get-src" '+(at?'disabled':'onclick="$(\'#modal\').close();'+a+'"')+'>'+denPlain+esc(n)+(at?'<em>Lv. '+at+'</em>':'')+'</button>').join('')+'</div></div>':''}
function getRow(id){return getSrcRow(itemSources(id))}
function whyGet(why,id,cls='wg-why'){const miss=id&&/^(No |Not enough |Need )/.test(why);return '<p class="'+cls+(miss?' get':'')+'"><span>'+esc(why)+'</span>'+(miss?'<button class="get-more" onclick="'+(id==='gold'?'goldInfo()':WonderGear.bagItemById[id]?"bagOpen('i:"+id+"')":"materialInfo('"+id+"')")+'">'+denPlain+'Get more</button>':'')+'</p>'}
function goldInfo(){bagCard(uiIcon('gold'),bagHue('o'),'Gold','Currency',S.gold||0,'Pays for almost every upgrade.','',getSrcRow([['Guardian Hunt',"go('dungeons')"],['Gold Vault',"rlPick('gold');go('realms')"],['Sky Garden',"go('garden')"],['Mini Games',"go('games')"]]))}
function bagCard(icon,hue,name,type,have,text,buttons='',more=''){
 popup('<div class="den-item"><div class="den-item-head bag-head" style="--rarity:'+hue+'">'+icon+'<div><b>'+esc(name)+'</b><small>Type: <u>'+type+'</u></small><small>You have: '+fmt(have)+'</small></div></div><h3>◆ Item Description</h3><p>'+text+'</p>'+(buttons?'<div class="den-actions">'+buttons+'</div>':'')+more+'</div>');
}
function bagOpen(key){
 const r=WonderGear,id=key.slice(2),gold=(label,action)=>'<button class="den-gold" onclick="'+action+'">'+denPlain+label+'</button>';
 if(key[0]==='i'){const i=r.bagItemById[id],n=r.bagCount(S,id);if(!i)return;if(!n)return bagCard(bagIcon(id),bagHue(i.rarity),i.name,i.kind,0,i.text,'',getRow(id));// none left: the card still says what it is and where it comes from (2026-12-15: a tap on an empty material tile did nothing)
 const many=Math.min(n,bagUseMany);
  bagCard(bagIcon(id),bagHue(i.rarity),i.name,i.kind,n,i.text,bagSpareBtn(id)+(i.gem?gold('Embed',"$('#modal').close();gemsOpen()")+gold('Synthesize',"$('#modal').close();gmKind='"+i.gem+"';forgeGo('Gem','Synthesize')"):i.keypick?gold('Treasure Keys ×'+n,"huntPackTake('huntKey')")+gold('Royal Keys ×'+n,"huntPackTake('supremeKey')"):i.hunt?gold('Hunt Hall',"$('#modal').close();huntHallOpen('"+i.hunt+"','cityBag')"):i.td?gold('Castle Defense',"$('#modal').close();go('defense')"):i.help?gold('Exchange',"$('#modal').close();allyHelpOpen('shop')"):i.sweep?gold('Auto Sweep',"$('#modal').close();mustTab='sweep';go('mustdo')"):i.comp?gold('Companion',"$('#modal').close();companionKeyNext='"+i.comp+"';go('cityCompanion')"):i.aroom?gold('Aegis',"$('#modal').close();aegisRoomOpen(/^ag(Glacier|Rose|Sunlion|Abyss)$/.test('"+id+"')?'morph':'up','cityBag')"):i.asc&&typeof ASCENT!=='undefined'?gold(ASCENT.get(i.asc).name,"$('#modal').close();"+i.asc+"RoomOpen('"+(/Look/.test(i.kind)?'morph':'up')+"','cityBag')"):i.sship?gold('Skyship',"$('#modal').close();skyshipOpen('cityBag')"):i.rbw?gold('Rainbow Bridge',"$('#modal').close();rainbowOpen('cityBag')"):i.moonb?gold('Moonbloom',"$('#modal').close();moonbloomOpen('cityBag')"):i.catl?gold('Celestial Atlas',"$('#modal').close();atlasOpen('cityBag')"):i.zph?gold('Zephyr Choir',"$('#modal').close();zephyrOpen('cityBag')"):i.frm?gold('Starform',"$('#modal').close();starRoomOpen('cityBag')"):i.vin?gold('Wonder Bloom',"$('#modal').close();vineRoomOpen('cityBag')"):i.loom?gold('Starlit Loom',"$('#modal').close();loomOpen('cityBag')"):i.msk?gold('Starmask',"$('#modal').close();starmaskOpen('cityBag')"):i.rad?gold('Sunring',"$('#modal').close();radRoomOpen(/^rx(Lotus|Azure|Aurora|Ember|Moonveil|Seraph|Eclipse)$/.test('"+id+"')?'morph':'up','cityBag')"):i.aura?gold('Pawlight',"$('#modal').close();auraRoomOpen(/^pa(Starglint|Rosebloom|Chrono|Sunflare|Astral|Tide|Phoenix|Abyss)$/.test('"+id+"')?'morph':'up','cityBag')"):i.droom?gold('Spirit Dragon',"$('#modal').close();dragonRoomOpen(/^sd(Amethyst|Dawn|Jade|Night)$/.test('"+id+"')?'morph':'up','cityBag')"):i.hroom?gold('Hallowed Weapon',"$('#modal').close();holyRoomOpen(/^hw(Verdant|Lily|Magma|Void|Cinder)$/.test('"+id+"')?'morph':'up','cityBag')"):i.sroom?gold('Starforge',"$('#modal').close();soulRoomOpen(/^sf[A-Z]/.test('"+id+"')&&'"+id+"'!=='sfEssence'?'morph':'up','cityBag')"):i.wroom?gold('Wings',"$('#modal').close();wingRoomOpen(/^ws/.test('"+id+"')?'morph':'up','cityBag')"):i.wing?gold('Ascend',"$('#modal').close();wingUpOpen()"):i.titan?(i.mat?'':gold('Use',"bagUse('"+id+"',1)")+(many>1?gold('Use '+many,"bagUse('"+id+"',"+many+")"):''))+gold('Titans',"$('#modal').close();titanOpen('"+(i.titan==='tomb'?'tomb':i.titan==='slot'?'realm':'shrine')+"','bag')"):i.rite?gold('Resonance',"$('#modal').close();riteResonanceGo()"):i.adv?gold('Advance',"$('#modal').close();advanceOpen('bag')"):i.glyph?gold('Elder Glyphs',"$('#modal').close();glyphsOpen('bag')"):i.mind?(i.mat?'':gold('Use',"bagUse('"+id+"',1)")+(many>1?gold('Use '+many,"bagUse('"+id+"',"+many+")"):''))+gold('Dreamlight',"$('#modal').close();mindOpen('bag')"):i.relic?(i.mat?'':gold('Use',"bagUse('"+id+"',1)")+(many>1?gold('Use '+many,"bagUse('"+id+"',"+many+")"):''))+gold('Relics',"$('#modal').close();relicsOpen('bag')"):i.pet?gold('Pets',"$('#modal').close();petOpen('"+(id==='badgeOre'?'Badge':/^(spiritEmber|mythPlume)$/.test(id)?'Evolve':'Formation')+"')"):id==='dreamStone'?gold('Gear Crafting',"$('#modal').close();go('cityCraft')"):id==='ascendShard'?gold('Tier-up',"$('#modal').close();tierUpGo()"):i.mat?gold('Forge',"$('#modal').close();forgeGo('"+(/^(awakenCore|evoOre|enchantScroll|divineSpark)$/.test(id)?'Awaken':'Set')+"','"+({awakenCore:'Awaken',evoOre:'Gear Evolution',enchantScroll:'Enchant',divineSpark:'Deify'}[id]||'Aurora Set')+"')"):gold('Use',"bagUse('"+id+"',1)")+(many>1?gold('Use '+many,"bagUse('"+id+"',"+many+")"):'')),getRow(id))}
 else if(key[0]==='m'){const m=r.materialDefs.find(m=>m.id===id);if(m)bagCard(equipmentIcon(m.icon),m.color,m.name,'Material',r.state(S).materials[id],bagNotes[id])}
 else if(key==='t:seals')bagCard(denIcon('misc',0,4,1),bagHue('p'),'Talent Seal','Pet material',r.talentState(S).seals,'Pays for learning pet talents and for scrolls in the Talent Shop. Dungeon guardians and Jungle Trek chests give seals.',gold('Pet Talent',"$('#modal').close();go('cityPet');talentGo(0)"));
 else if(key==='t:books')bagCard(denIcon('misc',1,4,1),bagHue('o'),'Prophecy Book','Pet material',r.talentState(S).books,'Shows which talent Learn would inscribe before you decide to keep it.',gold('Pet Talent',"$('#modal').close();go('cityPet');talentGo(0)"));
 else if(key==='t:ember')bagCard(uiIcon('gem'),bagHue('r'),'Ember Shard','Pet material',S.emberShards||0,'Raises the stars of the Ember Drake. Every dungeon victory gives ten; once the Drake has 6 stars, victories give 5 star shards instead.');
 else if(key[0]==='q'){const p=r.familiars.find(p=>p.id===id);if(p)bagCard('<img src="'+petPicture(p)+'" alt="">',bagHue({Common:'b',Rare:'p',Epic:'o'}[p.rarity]||'r'),p.name+' Shards','Pet shards',r.petShards(S,id),(S.owned.includes(id)?'Raise the stars of '+esc(p.name)+' in the Pets room Gallery.':r.petShardNeed+' shards unlock '+esc(p.name)+'.')+' Pet Summon gives shards.',gold('Gallery',"$('#modal').close();go('cityPet');petTab('Gallery','"+id+"')"))}
 else if(key[0]==='p'){const p=r.familiars.find(p=>p.id===id);if(p)bagCard('<img src="'+petPicture(p)+'" alt="">',bagHue({Common:'b',Rare:'p',Epic:'o'}[p.rarity]||'r'),p.name,p.rarity+' pet copy',r.petSpares(S,id),'A spare copy of a pet Reina already has. Six copies of one rarity can be synthesized into a pet of the next rarity.',gold('Synthesize',"$('#modal').close();go('cityPet');petTab('Synthesize')"))}
}
function bagGain(g){
 const r=WonderGear,cell=(icon,n,name,hue='#58b7ff')=>'<span class="bag-gain" style="--rarity:'+hue+'">'+icon+(n?'<b>+'+bagNum(n)+'</b>':'')+'<small>'+esc(name)+'</small></span>';
 if(g.kind==='gold')return cell(uiIcon('gold'),g.n,'Gold',bagHue('o'));
 if(g.kind==='xp')return '<span class="bag-gain" style="--rarity:#58b7ff">'+uiIcon('exp')+(g.n?'<b>+'+xpFmt(g.n)+'</b>':'')+'<small>XP</small></span>';
 if(g.kind==='tickets'||g.kind==='pearls')return cell(uiIcon('pearl'),g.n,'Moon Pearls',bagHue('b'));
 if(g.kind==='rose')return cell('<i class="ti-ico bag-ico" style="background-image:url(\''+artPath('titan-items')+'\');background-size:300% 200%;background-position:100% 0"></i>',g.n,'Rose Shards',bagHue('p'));
 if(g.kind==='seals')return cell(denIcon('misc',0,4,1),g.n,'Talent seals',bagHue('p'));
 if(g.kind==='stamina')return cell(bagIcon('stam'),g.n,'Boss energy');
 if(g.kind==='material'){const m=r.materialDefs.find(m=>m.id===g.id);return cell(equipmentIcon(m.icon),g.n,m.name,m.color)}
 if(g.kind==='hoard'){const it=g.id==='soul'?'shadeSoul':'sparrowFeather',st=Rites.hoardStats[g.id];return cell(bagIcon(it),0,Object.entries(st).map(([k,x])=>(r.labels[k]||k)+' +'+(r.percentKeys.has(k)?x+'%':bagNum(x))).join(' · '),bagHue('r'))}
 if(g.kind==='item'){const i=r.bagItemById[g.id];return cell(bagIcon(g.id),g.n,i.name,bagHue(i.rarity))}
 if(g.kind==='gear'){const t=r.catalog[g.template];return cell(gearArt(t),0,'T'+t.tier+' '+t.name,t.color)}
 if(g.kind==='titan'){const Q=Titans.quals[g.q];return cell('<i class="ti-ico bag-ico" style="background-image:url(\''+artPath('titan-pieces')+'\');background-position:'+(g.k/7*100)+'% '+(g.q/11*100)+'%"></i>',g.sm||0,g.sm?'Smelted → Rune Essence':Q.name+' '+Titans.kinds[g.k].name+' Rune',bagHue(g.q>=4?'r':g.q>=3?'o':g.q>=2?'p':'b'))}
 if(g.kind==='mind'){const Q=Mind.quals[g.q];return cell(mindIcon({s:g.s}).replace('mi-ico','mi-ico bag-ico'),g.sm||0,g.sm?'Bag full → Dreamlight Essence':Q.name+' '+Mind.slots[g.s].name+' T'+g.t,bagHue(g.q?'r':'o'))}
 if(g.kind==='relic'){const x=Relics.get(g.id);return cell('<img class="bag-ico bag-art" src="'+artPath('relic-'+g.id)+'" alt="">',g.dust||0,x.name+(g.dust?' ★5 → dust':g.fresh?' (new)':' ★'+g.star),bagHue(x.rar==='ur'?'r':x.rar==='ssr'?'o':'p'))}
 if(g.kind==='album'&&typeof Album!=='undefined'){const c=Album.card(g.id);return c?cell('<img class="bag-ico bag-art al-bagcard" src="'+artPath(c.art)+'" alt="">',0,c.name+(g.fresh?' (new card)':' (+1 copy)'),bagHue('r')):''}
 if(g.kind==='pet'){const p=r.familiars.find(p=>p.id===g.id);return cell('<img src="'+petPicture(p)+'" alt="">',0,p.name+(g.spare?' (copy)':''),bagHue('o'))}
 return '';
}
// Sort (user: "when you press Sort, every chest that can be opened should open"): opens all chests, coffers, bundles and
// seal satchels in the bag (a chest that drops another chest opens that too), shows one window with everything merged,
// then sorts the bag. Pet Eggs, XP items, Sundrops, tickets and set / awaken materials stay for her to use herself.
const BAG_OPEN_KINDS=['Chest','Treasure','Bundle'],BAG_OPEN_IDS=['sealbag'];
function bagSortOpen(redraw=cityBag){
 const r=WonderGear,merged=new Map(),gear=[];let opened=0;
 for(let pass=0;pass<6;pass++){
  const ids=r.bagItems.filter(i=>(BAG_OPEN_KINDS.includes(i.kind)||BAG_OPEN_IDS.includes(i.id))&&r.bagCount(S,i.id)>0).map(i=>i.id);
  if(!ids.length)break;
  for(const id of ids){const n=r.bagCount(S,id),res=r.useBagItem(S,id,n);if(!res.ok)continue;opened+=res.used||n;
   for(const g of res.gains){if(g.kind==='gear'||g.kind==='pet'||g.kind==='relic'||g.kind==='titan'||g.kind==='mind'){gear.push(g);continue}const k=g.kind+':'+(g.id||'');const m=merged.get(k);if(m)m.n=(m.n||0)+(g.n||0);else merged.set(k,{...g})}}
 }
 cityBagOrder='power';
 if(!opened){redraw();toast('Sorted by rarity · no chests to open');return}
 save();refreshEquipmentSurface();redraw();
 popup('<h2>Opened '+opened+' chest'+(opened>1?'s':'')+'</h2><div class="bag-gains">'+[...merged.values()].filter(g=>!(g.kind==='item'&&(BAG_OPEN_IDS.includes(g.id)||BAG_OPEN_KINDS.includes(r.bagItemById[g.id]?.kind)))).concat(gear).map(bagGain).join('')+'</div>');$('#modal').classList.add('bw-pop','bag-recv');
}
function bagUse(id,count,ok){
 const pot=WonderGear.bagItemById[id]?.give?.expPot,run=pot&&WonderProgress.potState(S);
 if(pot&&!ok&&run.ms>0&&run.m!==pot){sureAsk('Use the '+pot+'x potion now?',[['lose',`Your ${run.m}x potion: ${sureTime(run.ms)} of it is left.`],['know','Only one strength works at a time. The same strength adds up.']],'Use '+pot+'x',()=>bagUse(id,count,true));return}
 const r=WonderGear,result=r.useBagItem(S,id,count);
 if(!result.ok){toast(result.error);return}
 if(r.bagItemById[id]?.give?.expPot){save();$('#modal').close();refreshEquipmentSurface();if(screen==='home')render();toast(xpPotLabel());return}
 save();$('#modal').close();refreshEquipmentSurface();
 const left=r.bagCount(S,id);
 popup('<h2>You received</h2><div class="bag-gains">'+result.gains.map(bagGain).join('')+'</div>'+(left?'<div class="den-actions"><button class="den-gold" onclick="bagUse(\''+id+'\',1)">'+denPlain+'Use another · '+left+' left</button></div>':''));$('#modal').classList.add('bw-pop','bag-recv');
}
const satchelWallet=()=>[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([icon,n])=>`<span>${uiIcon(icon)}${new Intl.NumberFormat('en',{notation:'compact'}).format(n)}</span>`).join('');
function cityBag(){
 const r=eqRules(),eq=r.state(S),pet=item(S.dragon);bagArtVars();petArtVars();
 const rails=start=>r.slots.slice(start,start+5).map(slot=>loadoutCell(eq,slot)).join('');
 const things=bagThings(cityBagFilter,'bag',true,cityBagOrder);
 $('#main').innerHTML=`<section class="satchel"><div class="satchel-top"><strong>Bag</strong>${satchelWallet()}</div><h1>Lv. ${level()} &nbsp;${esc(heroNm())}</h1>
 <div class="satchel-stage"><div class="satchel-rail">${rails(0)}</div><div class="satchel-model"><div class="satchel-wings">${artImage(S.wings,'')}</div><img src="${reinaLookPath(false)}" alt="Reina">${gearBetter()?`<button class="bag-best" onclick="bestFrom=Math.round(stats().power);autoEquipBest();bestFrom=0">${denPlain}Equip best<i>${gearBetter()}</i></button>`:''}</div><div class="satchel-rail">${rails(5)}</div></div>
 <div class="satchel-actions${typeof Grace!=='undefined'?' gr6':''}"><button class="bag-slottile bst-w" aria-label="Equipped wings" onclick="chooseSectionPage('wings')">${artImage(S.wings,'')}</button>${typeof Grace!=='undefined'?graceTile():''}${[['gem','Gem','gem'],['star','Star','star'],['equipment','Enhance','enhance']].map(([i,n,k])=>`<button class="gb-btn" onclick="gearBonusPop('${k}')">${uiIcon(i)}${n}<em>Lv. ${eqRules().gearBonusRow(S,k)}</em></button>`).join('')}<button class="bag-slottile bst-p" aria-label="Equipped pet" onclick="selectedPetId=S.dragon;chooseSectionPage('collection')">${dragonSVG(pet)}</button></div>
 <div class="satchel-tabs">${bagTabs.map(t=>`<button aria-pressed="${t===cityBagFilter}" onclick="cityBagFilter='${t}';cityBag()">${denPlain}${t}</button>`).join('')}</div>
 <div class="satchel-scroll"><div class="satchel-grid">${bagPad(things.map(t=>t.gear?equipmentCell(t.gear):bagTile(t,"bagOpen('"+t.key+"')")))}</div></div>
 <div class="satchel-foot"><button onclick="cityBagPick('Convert')">Convert</button><button onclick="bagSortOpen()">Sort</button></div>
 ${satchelNav('Bag')}</section>`;
}
// ---- Bag gear bonuses: Gem / Star / Enhance windows (summed over the WORN pieces; rules gearBonus* in gear-data.js) -----
function gearBonusPop(kind){
 const r=WonderGear,k=r.gearBonusKinds[kind],have=r.gearBonusTotals(S)[kind],at=r.gearBonusRow(S,kind),max=k.step*k.rows;
 const line=o=>Object.entries(o).map(([key,n])=>`<span>${({penetration:'ARP',elementalAttack:'ELEM. ATK',elementalDefense:'ELEM. DEF'})[key]||r.labels[key]||key} <b>+${n.toLocaleString('en')}</b></span>`).join('');
 const rows=Array.from({length:k.rows},(_,i)=>{const n=i+1,need=n*k.step,cls=n<=at?(n===at?'gb-now':'gb-done'):(n===at+1?'gb-next':'');
  return `<div class="gb-row ${cls}"><div class="gb-need"><b>Lv. ${n}</b><small>Total ${need}</small></div><div class="gb-stats">${line(r.gearBonusRowStats(kind,n))}</div><i>${n<=at?'✓':n===at+1?(need-have)+' more':''}</i></div>`}).join('');
 const mode=kind==='gem'?'Gem':kind==='star'?'Star':'Enhance';
 popup(`<h2>${k.name}</h2><p class="gb-cur">Worn gear: <b>${have}/${max}</b> ${k.unit} · ${at?'Lv. '+at+' active':'no bonus yet'}</p><p class="gb-hint">The highest level reached gives its stats.</p><div class="gb-list">${rows}</div><div class="den-actions"><button class="den-gold" onclick="${kind==='gem'?"$('#modal').close();gemsOpen()":"cityBagPick('"+mode+"')"}">${denPlain}Improve</button></div>`);
 $('#modal').classList.add('bw-pop','gb-pop');
 setTimeout(()=>{const l=$('#modal .gb-list'),e=$('#modal .gb-next')||$('#modal .gb-now');if(l&&e)l.scrollTop=e.offsetTop-l.clientHeight/2+e.offsetHeight/2},30);
}
// ---- Warehouse: the first tap chooses a thing, the second tap on it moves it ---------------------------------------
function vaultTap(side,key){
 const mark=side+'|'+key;
 if(vaultSel!==mark){vaultSel=mark;cityVault();return}
 vaultShift();
}
function vaultShift(){
 const r=WonderGear,[side,key]=vaultSel.split('|');let done=false;
 if(key?.[0]==='g'){const eq=r.state(S),e=eq.items.find(x=>x.uid===Number(key.slice(2)));if(e&&!r.equipped(eq,e.uid)){if(e.stored)delete e.stored;else e.stored=true;S.equipment=eq;done=true}}
 else if(key)done=r.vaultMove(S,key,side==='b');
 vaultSel='';if(done)save();cityVault();
}
function cityVault(){
 const r=WonderGear;bagArtVars();petArtVars();
 const stored=bagThings('ALL','vault',false,vaultOrder),mine=bagThings(vaultTab,'bag',false,cityBagOrder).filter(t=>!t.key.startsWith('t:'));
 const tile=side=>t=>bagTile(t,"vaultTap('"+side+"','"+t.key+"')",vaultSel===side+'|'+t.key);
 const picked=[...stored.map(t=>['v',t]),...mine.map(t=>['b',t])].find(([side,t])=>side+'|'+t.key===vaultSel);
 if(!picked)vaultSel='';
 $('#main').innerHTML=`<section class="satchel vault"><div class="satchel-top"><strong>Warehouse</strong>${satchelWallet()}</div>
 <div class="satchel-scroll"><div class="satchel-grid">${bagPad(stored.map(tile('v')),24,'vault')}</div></div>
 <div class="vault-hint">${picked?`<span><b>${esc(picked[1].name)}</b></span><button onclick="vaultShift()">${picked[0]==='v'?'Withdraw':'Deposit'}</button>`:'<span>Double tap the item to deposit or withdraw</span>'}<button onclick="vaultOrder=vaultOrder==='slot'?'power':'slot';cityVault()">Warehouse Sort</button></div>
 <div class="satchel-tabs">${vaultTabs.map(t=>`<button aria-pressed="${t===vaultTab}" onclick="vaultTab='${t}';cityVault()">${denPlain}${t}</button>`).join('')}</div>
 <div class="satchel-scroll"><div class="satchel-grid">${bagPad(mine.map(tile('b')))}</div></div>
 <div class="satchel-foot"><button onclick="bagSortOpen(cityVault)">Sort</button></div>
 ${satchelNav('Warehouse')}</section>`;
}
// ---- Devour: spare equipment feeds the Glimmer Maw ------------------------------------------------------------------
function devourToggle(uid){devourPicks=devourPicks.includes(uid)?devourPicks.filter(x=>x!==uid):[...devourPicks,uid];cityDevour()}
// Maw food = Blue, Purple and 1-Star Orange; Orange (2★) and finer are crafting stock.
const devourFood=()=>WonderGear.devourable(S).filter(e=>WonderGear.gearFood(WonderGear.gearRank(e))).map(e=>e.uid);
// Devour Gear pop-up (user photo 2026-11-27): tier filter, every spare piece, food ticked at first, total EXP, Start.
let devourTier=0,devourSel=null;
// Spare pieces that are safe to feed: food quality of an open tier, and of a tier still closed all but the best one per slot
function devourSafe(){
 const r=WonderGear,open=r.unlockedTier(S),food=r.devourable(S).filter(e=>r.gearFood(r.gearRank(e))),keep=new Map(),t=e=>r.catalog[e.template];
 for(const e of food.filter(e=>t(e).tier>open)){const k=t(e).slot,o=keep.get(k);if(!o||t(e).tier>t(o).tier||t(e).tier===t(o).tier&&r.gearOrder(r.gearRank(e))>r.gearOrder(r.gearRank(o)))keep.set(k,e)}
 const kept=new Set([...keep.values()].map(e=>e.uid));return food.filter(e=>!kept.has(e.uid));
}
function devourPop(tier){
 const r=WonderGear;if(tier!==undefined){devourTier=+tier;devourSel=null}
 const all=r.devourable(S),tiers=[...new Set(all.map(e=>r.catalog[e.template].tier))].sort((a,b)=>b-a);if(!tiers.includes(devourTier))devourTier=0;
 const list=all.filter(e=>!devourTier||r.catalog[e.template].tier===devourTier).sort((a,b)=>r.catalog[b.template].tier-r.catalog[a.template].tier||r.gearOrder(r.gearRank(b))-r.gearOrder(r.gearRank(a))||a.uid-b.uid);
 if(devourSel===null){const safe=new Set(devourSafe().map(e=>e.uid));devourSel=list.filter(e=>safe.has(e.uid)).map(e=>e.uid)}   // the best piece to grow into stays
 devourSel=devourSel.filter(id=>list.some(e=>e.uid===id));
 const exp=list.filter(e=>devourSel.includes(e.uid)).reduce((n,e)=>n+r.devourWorth(e),0);
 popup(`<div class="dv-card"><h2>Devour Gear</h2><div class="dv-top"><select aria-label="Tier" onchange="devourPop(this.value)"><option value="0">Any tier</option>${tiers.map(t=>`<option value="${t}" ${t===devourTier?'selected':''}>T${t}</option>`).join('')}</select><small>Ticked pieces are safe to feed. Orange ★2 is for crafting.</small></div>`
  +(list.length?`<div class="dv-grid">${moreTiles(list.map(e=>equipmentCell(e,{act:'devourTick('+e.uid+')',pressed:devourSel.includes(e.uid)})),'feed'+devourTier)}</div>`:'<p class="dv-none">No spare equipment of this tier.</p>')
  +`<p class="dv-exp">Devour EXP: <b>${fmt(exp)}</b> · ${devourSel.length} chosen</p><button class="dv-go" onclick="devourGo()" ${devourSel.length?'':'disabled'}>${denPlain}Start to Devour</button></div>`);
 $('#modal')?.classList.add('dv-pop');
}
function devourTick(uid){devourSel=devourSel.includes(uid)?devourSel.filter(x=>x!==uid):[...devourSel,uid];const sc=document.querySelector('#modal .dv-grid')?.scrollTop||0;devourPop();const g=document.querySelector('#modal .dv-grid');if(g)g.scrollTop=sc}
function devourGo(){const r=WonderGear,result=r.devourGear(S,devourSel);if(!result.ok){toast(result.error);return}devourSel=null;devourPicks=[];save();if($('#modal').open)$('#modal').close();cityDevour();document.querySelector('.maw-pic')?.classList.add('chomp');toast('+'+fmt(result.gained)+' Maw EXP'+(result.levels?' · Glimmer Maw is now Lv. '+r.devourState(S).level:''))}
function devourAll(){const food=devourFood();devourPicks=food.length===devourPicks.length&&food.every(id=>devourPicks.includes(id))?[]:food;cityDevour()}
function devourAuto(){if(S.autoDevour)delete S.autoDevour;else S.autoDevour=true;save();cityDevour();toast(S.autoDevour?'Blue, Purple and 1-Star Orange drops will go straight to the Maw.':'Auto devour is off.')}
function devourFeed(){
 const r=WonderGear,result=r.devourGear(S,devourPicks);
 if(!result.ok){toast(result.error);return}
 devourPicks=[];save();cityDevour();document.querySelector('.maw-pic')?.classList.add('chomp');
 toast('+'+fmt(result.gained)+' Maw EXP'+(result.levels?' · Glimmer Maw is now Lv. '+r.devourState(S).level:''));
}
function devourInfo(){const r=WonderGear;howPop('Devour',[[howPic('comp-bag-maw'),'Feed the Maw','Spare Blue, Purple and 1-Star Orange gear.'],[uiIcon('power'),'Stats for good','+'+r.devourStep.attack+' ATK, +'+r.devourStep.health+' HP, +'+r.devourStep.defense+' DEF a level.'],[uiIcon('refresh'),'Auto devour','Eats that food as soon as it drops.']],'Worn, stored and Orange (2★) or finer pieces are never eaten.')}
function cityDevour(){
 const r=WonderGear,st=r.devourState(S),bonus=r.devourBonus(S),spare=r.devourable(S),food=devourFood();
 devourPicks=devourPicks.filter(id=>spare.some(e=>e.uid===id));
 const gain=spare.filter(e=>devourPicks.includes(e.uid)).reduce((n,e)=>n+r.devourWorth(e),0),after=r.devourState({devour:st.total+gain}).level;
 const stat=(icon,label,n,step)=>`<span>${uiIcon(icon)}${label} <b>+${fmt(n)}</b>${after>st.level?`<em>+${fmt(step*(after-st.level))}</em>`:''}</span>`;
 $('#main').innerHTML=`<section class="satchel maw-room"><div class="satchel-top"><strong>Devour</strong>${satchelWallet()}</div>
 <div class="maw-stage"><button class="maw-help" aria-label="How Devour works" onclick="devourInfo()">${denPlain}?</button><img class="maw-pic" src="${artPath('comp-bag-maw')}" alt="Glimmer Maw"><div class="maw-info"><h2>Glimmer Maw <b>Lv. ${st.level}${after>st.level?' → '+after:''}</b></h2><div class="maw-bar"><i style="width:${st.need?Math.min(100,st.into/st.need*100):100}%"></i>${gain&&st.need?`<u style="width:${Math.min(100,(st.into+gain)/st.need*100)}%"></u>`:''}<span>${st.need?fmt(st.into)+(gain?' + '+fmt(gain):'')+' / '+fmt(st.need):'Highest level'}</span></div><div class="maw-stats">${stat('attack','ATK',bonus.attack,r.devourStep.attack)}${stat('health','HP',bonus.health,r.devourStep.health)}${stat('defense','DEF',bonus.defense,r.devourStep.defense)}<span>${uiIcon('attack')}Stats Bonus <b>+${bonus.attackPercent||0}%</b>${after>st.level?`<em>+${Math.round(r.devourPct*(after-st.level)*100)/100}%</em>`:''}</span></div><button class="maw-auto" aria-pressed="${!!S.autoDevour}" onclick="devourAuto()">${denPlain}<i></i>Auto devour</button></div></div>
 <div class="satchel-scroll">${spare.length?`<div class="satchel-grid">${bagPad(spare.map(e=>equipmentCell(e,{act:'devourToggle('+e.uid+')',pressed:devourPicks.includes(e.uid)})),16)}</div>`:'<p class="maw-none">No spare equipment in the bag. Dungeon guardians and chests drop more.</p>'}</div>
 <div class="satchel-foot"><span>Chosen: ${devourPicks.length} · +${fmt(gain)} Maw EXP</span><button onclick="devourPop(0)" ${spare.length?'':'disabled'}>${denPlain}Choose</button><button onclick="devourFeed()" ${devourPicks.length?'':'disabled'}>${denPlain}Devour</button></div>
 ${satchelNav('Devour')}</section>`;
}

function satchelNav(here=''){return ` <div class="satchel-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button>${[['hud-bag','Bag',"go('cityBag')"],['hud-forge','Gear Crafting',"go('cityCraft')"],['hud-shop','Warehouse',"go('cityVault')"],['comp-bag-maw','Devour',"go('cityDevour')"]].map(([icon,n,action])=>`<button ${n===here?'aria-current="page"':''} onclick="${action}">${artImage(icon,'')}${n.replace('Gear Crafting','Crafting')}</button>`).join('')}</div>`;}
// ---- Gear Crafting: pieces of one quality make one piece of the next (WonderGear.gearRanks) --------------------------
let craftRank=3,craftTier=null,craftGroup='Equipment',craftSlot=null,craftInputs=[],craftRoute=0,craftCore=null;
function craftFilter(rank,tier,group){if(rank!==craftRank)craftRoute=0;craftRank=rank;craftTier=tier;craftGroup=group;craftInputs=[];craftCore=null;cityCraft()}
function craftSelect(slot){if(slot!==craftSlot)craftCore=null;craftSlot=slot;cityCraft();craftPreview(slot)}
// Input route tabs (Red 3-Star / Dark Gold gear / Pink Gear / Tier-up), as in the reference.
function craftRouteGo(i){craftRoute=i;craftInputs=[];craftCore=null;cityCraft()}
function craftCorePick(){
 const r=WonderGear,list=r.craftCores(S,craftSlot,craftTier,craftRank).sort((a,b)=>r.catalog[b.template].tier-r.catalog[a.template].tier);
 popup('<h2>Choose a piece to tier up</h2><p>'+r.gearRanks[craftRank].name+' · lower than T'+craftTier+'</p>'+(list.length?'<div class="loom-pick">'+list.map(e=>equipmentCell(e,{act:'craftCoreSet('+e.uid+')'})).join('')+'</div>':'<p>No '+r.gearRanks[craftRank].name+' piece of this slot at a lower tier yet.</p>'));
}
function craftCoreSet(uid){craftCore=craftCore===uid?null:uid;if($('#modal').open)$('#modal').close();cityCraft()}
// Item card of the piece a recipe makes (user photos of the reference: tap a slot tile -> what you will get).
function craftPreview(slot){
 const r=WonderGear,q=r.gearRanks[craftRank],from=r.gearRanks[r.craftRecipe(craftRank,craftTier,craftRoute).from],id=slot+'-t'+craftTier,t=r.catalog[id];if(!t)return;
 const card=rank=>r.detail({uid:0,template:id,enhance:0,gems:0,stars:r.gearRanks[rank].stars,rank}),d=card(craftRank),before=card(r.craftRecipe(craftRank,craftTier,craftRoute).from);
 const lab=k=>r.labels[k]||k,val=(k,n)=>'+'+(Number.isInteger(n)?fmt(n):n.toFixed(2))+(r.percentKeys.has(k)?'%':'');
 const base={};for(const sec of [d.base,d.star])for(const [k,n]of Object.entries(sec))base[k]=Math.round((base[k]||0)+n);
 const rows=(o,star)=>Object.entries(o).filter(([,n])=>n).map(([k,n])=>`<p>${star?'<i>★</i>':''}<span>${lab(k)}</span><b>${val(k,n)}</b></p>`).join('');
 const gemKey=t.offense?'ATK / ARP':'HP / DEF',pieces=r.slots.find(x=>x.id===slot)?.name||slot;
 popup(`<div class="gc-card" style="--q:${q.color}"><div class="gc-head"><span class="loom-face q-${q.id}" style="--rarity:${q.color}">${gearArt(t)}<b>T${t.tier}</b>${starPips(q.stars)}</span><div><h2>${esc(t.name.replace(/\s+\d+\s+/,' '))}</h2><p>Gear Power: <b>${fmt(gearCP(d))}</b></p><p>Gear Level <b>${Math.max(1,r.requiredLevel(t.tier))}</b></p><p class="gc-q">${q.name}</p></div></div>
 <h3>Base Stats</h3><div class="gc-rows">${rows(base)}</div>
 ${Object.keys(d.perfect).length?`<h3>Star Line</h3><div class="gc-rows gc-perf">${rows(d.perfect,true)}</div>`:''}
 <h3>Gem Stat</h3><div class="gc-rows gc-gem"><p>◇ <span>Empty socket (${gemKey})</span></p><p>◇ <span>Empty socket (${gemKey})</span></p><p>◇ <span>Empty socket (${gemKey})</span></p></div>
 <p class="gc-note">Made from ${from.name} pieces (Gear Power ${fmt(gearCP(before))}). It keeps the highest enhancement and gems of the pieces you put in.</p>
 <div class="gc-foot"><span>${esc(heroNm())}</span><b>T${t.tier} ${pieces}</b></div></div>`);
 $('#modal')?.classList.add('gc-pop');
}
const craftPool=()=>WonderGear.craftInputs(S,craftGroup,craftTier,craftRank,craftRoute);
const craftFromName=()=>WonderGear.gearRanks[WonderGear.craftRecipe(craftRank,craftTier,craftRoute).from].name;
const craftPlain=(a,b)=>a.enhance-b.enhance||a.gems-b.gems||a.uid-b.uid;
const craftSource=()=>craftRank===WonderGear.gearCraftFrom?'Orange pieces drop from dungeon guardians.':'Make them one step higher in the list on the left.';
// No uid: fill the empty places with the plainest spare pieces. A uid toggles that piece.
function craftAdd(uid){
 const r=WonderGear,pool=craftPool(),need=r.craftRecipe(craftRank,craftTier,craftRoute).need;
 if(uid===undefined){craftInputs=[...craftInputs,...pool.filter(e=>!craftInputs.includes(e.uid)).sort(craftPlain).map(e=>e.uid)].slice(0,need);if(!craftInputs.length)toast('No spare '+craftFromName()+' pieces of T'+craftTier+'. '+craftSource())}
 else if(craftInputs.includes(uid))craftInputs=craftInputs.filter(x=>x!==uid);
 else if(pool.some(e=>e.uid===uid)&&craftInputs.length<need)craftInputs.push(uid);
 if($('#modal').open)$('#modal').close();
 cityCraft();
}
function craftPick(){
 const r=WonderGear,rest=craftPool().filter(e=>!craftInputs.includes(e.uid)).sort(craftPlain);
 popup('<h2>Choose a piece</h2><p>'+craftFromName()+' · T'+craftTier+' · '+craftGroup+'</p>'+(rest.length?'<div class="loom-pick">'+rest.map(e=>equipmentCell(e,{act:'craftAdd('+e.uid+')'})).join('')+'</div>':'<p>No more spare pieces of this kind. '+craftSource()+'</p>'));
}
function craftShow(entries){
 const r=WonderGear,e=entries[0],t=r.catalog[e.template];
 popup('<h2>Crafted</h2><div class="loom-pick">'+entries.slice(0,12).map(x=>equipmentCell(x,{act:"$('#modal').close();openEquipment("+x.uid+")"})).join('')+'</div><p>'+(entries.length>1?entries.length+' × ':'')+r.gearRanks[r.gearRank(e)].name+' · '+t.name+'</p><p>Tap the piece to compare or equip it.</p>');
}
function craftCommit(ok){
 const chance=WonderGear.craftChance(craftRank,craftInputs.length,craftTier,craftRoute);
 if(!ok&&chance>0&&chance<1){const n=craftInputs.length;sureAsk('Try with '+Math.round(chance*100)+'%?',[['lose',`If it fails: ${n===1?'the piece':'all '+n+' pieces'} and the materials.`],['know','Fill every place and it always works.']],'Try it',()=>craftCommit(true));return}
 const r=WonderGear,result=r.craftGear(S,craftSlot,craftTier,craftRank,craftInputs,Math.random,{route:craftRoute,core:craftCore});
 if(!result.ok){toast(result.error);return}
 if(result.success)r.socialNote(S,'Crafted '+r.gearRanks[craftRank].name+' '+r.catalog[result.entry.template].name+'.');
 craftInputs=[];craftCore=null;save();cityCraft();
 if(result.success)craftShow([result.entry]);else toast('The synthesis failed: the pieces are lost.');
}
// Batch: every full recipe the spare pieces allow, for the chosen slot.
function craftBatch(){
 const r=WonderGear,need=r.craftRecipe(craftRank,craftTier).need,count=Math.floor(craftPool().length/need),t=r.catalog[craftSlot+'-t'+craftTier];
 if(!count){toast('Not enough spare pieces for one full recipe.');return}
 popup('<h2>Batch</h2><p>Make <b>'+count+' × '+r.gearRanks[craftRank].name+' '+t.name+'</b> from '+count*need+' '+r.gearRanks[craftRank-1].name+' pieces of T'+craftTier+'?</p><div class="den-actions"><button class="den-gold" onclick="craftBatchRun()">'+denPlain+'Synthesize all</button></div>');
}
function craftBatchRun(){
 const r=WonderGear,need=r.craftRecipe(craftRank,craftTier).need,made=[];
 for(let guard=0;guard<60;guard++){
  const pool=craftPool().sort(craftPlain);if(pool.length<need)break;
  const result=r.craftGear(S,craftSlot,craftTier,craftRank,pool.slice(0,need).map(e=>e.uid));
  if(!result.ok||!result.success)break;made.push(result.entry);
 }
 if(!made.length)return;
 craftInputs=[];save();if($('#modal').open)$('#modal').close();cityCraft();craftShow(made);
}
function craftInfo(){
 howPop('Gear Crafting',[[howPic('gear-bow-t5'),'Put spares in','Same tier and family, any slot.'],[uiIcon('craft'),'Get a better piece','It keeps the best enhancement and gems.'],[uiIcon('star'),'Fill every place','Full = 100%; a failed try loses the pieces.']],'Orange (2★) starts crafting; Blue and Purple feed the Maw.');
}
// Red dot on a quality / tier when the spares for a 100% craft are there (user 2026-12-10, photo of the reference's Gear Crafting:
// "Red Dot: Gears*5(100%)"). Any family for the quality button, the chosen family for the tier buttons.
function craftDot(rank,tier,group){const r=WonderGear,rc=r.craftRecipe(rank,tier);if(!rc)return false;return r.craftInputs(S,group,tier,rank).length>=rc.need}
function craftDotAny(rank){const r=WonderGear,open=Math.min(r.maxTier,r.unlockedTier(S));for(const g of r.gearGroups)for(let t=r.craftTierFrom(rank);t<=open;t++)if(craftDot(rank,t,g))return true;return false}
const craftDotI='<i class="loom-dot" aria-hidden="true">!</i>';
let craftAsideTop=0;
// Star column on a gear tile: always sized to fit five stars inside the tile (user 2026-12-10: "the bottom star is cut off everywhere").
const STAR_PATH='M12 1.5l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.3 5.6 20.9l1.5-7.1L1.7 8.9l7.2-.8z';
// An SVG column, always five star heights tall, so it scales with the tile on every browser (iPad Safari kept the old size).
function starPips(n){if(!n)return '';let g='';for(let i=0;i<n;i++)g+='<path transform="translate(0 '+(i*24)+')" d="'+STAR_PATH+'"/>';return '<small class="pips" aria-hidden="true"><svg class="pips-svg" viewBox="0 -1 24 122" preserveAspectRatio="xMinYMin meet">'+g+'</svg></small>'}
function cityCraft(){
 if(typeof tierUpShown==='function'&&tierUpShown())return tierUpView();
 const r=eqRules(),eq=r.state(S);
 if(!r.craftRecipe(craftRank))craftRank=r.gearCraftFrom;
 const rank=r.gearRanks[craftRank],prev=r.gearRanks[craftRank-1];
 const slots=r.slots.filter(s=>r.gearGroup(s.id+'-t1')===craftGroup);
 if(!slots.some(s=>s.id===craftSlot))craftSlot=slots[0].id;
 const open=Math.min(r.maxTier,r.unlockedTier(S)),mine=eq.items.filter(e=>!e.stored&&!e.starter&&r.gearGroup(e.template)===craftGroup&&[craftRank-1,craftRank].includes(r.gearRank(e)));
 // Every tier T1 ... maxTier can be chosen at any time, whatever her level, highest first (user 2026-12-10).
 const top=r.maxTier,lo=r.craftTierFrom(craftRank),tiers=Array.from({length:top-lo+1},(_,i)=>top-i);
 if(!tiers.includes(craftTier))craftTier=[...new Set(mine.filter(e=>r.gearRank(e)===craftRank-1).map(e=>r.catalog[e.template].tier))].sort((a,b)=>b-a).find(t=>t>=lo)??Math.max(open,lo);
 const routes=r.craftRoutesOf(craftRank,craftTier);if(!routes.some(x=>x.i===craftRoute))craftRoute=routes[0]?.i??0;
 const recipe=r.craftRecipe(craftRank,craftTier,craftRoute);
 const cores=recipe.up?r.craftCores(S,craftSlot,craftTier,craftRank):[];if(craftCore!==null&&!cores.some(e=>e.uid===craftCore))craftCore=null;
 const pool=craftPool();craftInputs=craftInputs.filter(id=>pool.some(e=>e.uid===id));
 const target=r.catalog[craftSlot+'-t'+craftTier],count=craftInputs.length,chance=r.craftChance(craftRank,count,craftTier,craftRoute),least=recipe.min;
 const mats=Object.entries(recipe.mats),its=Object.entries(recipe.items||{}),ready=chance>0&&mats.every(([id,n])=>eq.materials[id]>=n)&&its.every(([id,n])=>r.bagCount(S,id)>=n)&&(!recipe.up||craftCore!==null);
 const pips=q=>starPips(q.stars);
 const face=(t,q)=>`<span class="loom-face q-${q.id}" style="--rarity:${q.color}">${gearArt(t)}<b>T${t.tier}</b>${pips(q)}</span>`;
 const places=Array.from({length:recipe.need},(_,i)=>{const e=pool.find(x=>x.uid===craftInputs[i]);return e?'<span class="loom-in">'+equipmentCell(e,{act:'craftAdd('+e.uid+')',pressed:true})+'<i class="loom-minus" aria-hidden="true">−</i></span>':`<button class="loom-plus" aria-label="Add a piece" onclick="craftPick()">${denPlain}+</button>`}).join('')+Array.from({length:recipe.places-recipe.need},()=>`<span class="loom-lock" title="Opens at a higher tier">${wico('lock')}</span>`).join('');
 const stuff=mats.map(([id,n])=>{const m=r.materialDefs.find(m=>m.id===id),have=eq.materials[id];return `<button class="satchel-stack bag-tile" style="--rarity:${m.color}" aria-label="${m.name}, ${have} of ${n}" onclick="materialInfo('${id}')">${denPlain}${equipmentIcon(m.icon)}<b class="${have<n?'low':''}">${typeof phoneNum==='function'&&have>=1e4?phoneNum(have):bagNum(have)}/${n}</b></button>`}).join('')+its.map(([id,n])=>{const it=r.bagItems.find(x=>x.id===id),have=r.bagCount(S,id);return `<button class="satchel-stack bag-tile" style="--rarity:#7fd0ff" aria-label="${it.name}, ${have} of ${n}" onclick="bagOpen('i:${id}')">${denPlain}${bagIcon(id)}<b class="${have<n?'low':''}">${bagNum(have)}/${n}</b></button>`}).join('');
 $('#main').innerHTML=`<section class="satchel loom"><div class="satchel-top"><strong>Gear Crafting</strong>${satchelWallet()}</div>
 <div class="loom-body"><aside>${r.gearRanks.map((q,n)=>r.craftRecipe(n)?`<button aria-pressed="${craftRank===n}" onclick="craftFilter(${n},null,craftGroup)">${denPlain}${q.name}${craftDotAny(n)?craftDotI:''}</button>${craftRank===n?tiers.map(t=>`<button class="loom-tier" aria-pressed="${t===craftTier}" onclick="craftFilter(craftRank,${t},craftGroup)">${denPlain}T${t} Gear${craftDot(craftRank,t,craftGroup)?craftDotI:''}</button>`).join(''):''}`:'').join('')}</aside>
 <div class="loom-work"><button class="maw-help" aria-label="How crafting works" onclick="craftInfo()">${denPlain}?</button>
 <button class="loom-orbit" aria-label="${rank.name} · ${esc(target.name)}" title="${rank.name} · ${esc(target.name)}" onclick="craftPreview(craftSlot)">${denPlain}${face(target,rank)}</button>
 ${(()=>{const d=r.detail({uid:0,template:craftSlot+'-t'+craftTier,enhance:0,gems:0,stars:rank.stars,rank:craftRank}),b={};for(const sec of [d.base,d.star])for(const [k,n]of Object.entries(sec||{}))b[k]=Math.round((b[k]||0)+n);const st=Object.entries(b).filter(([,n])=>n).slice(0,3).map(([k,n])=>`<span>${r.labels[k]||k} <b>+${fmt(n)}${r.percentKeys.has(k)?'%':''}</b></span>`).join('');return `<div class="loom-info" style="--q:${rank.color}"><strong>T${target.tier} ${esc(target.name)}</strong><em>${rank.name} · Power <b>${fmt(gearCP(d))}</b></em><div>${st}</div></div>`})()}
 ${chance>0?`<b class="loom-rate">Success rate: ${Math.round(chance*100)}%</b>`:`<b class="loom-rate low">At least ${least} ${least===1?'piece':'pieces'}</b>`}
 ${(()=>{const c=recipe.up?(()=>{const e=cores.find(x=>x.uid===craftCore);return e?'<span class="loom-in loom-core">'+equipmentCell(e,{act:'craftCorePick()',pressed:true})+(r.equipped(eq,e.uid)?'<i class="loom-worn">Equipped</i>':'')+'</span>':`<button class="loom-plus loom-core" aria-label="Choose a piece to tier up" onclick="craftCorePick()">${denPlain}+</button>`})():'';return c||stuff?`<div class="loom-row">${c}${stuff}</div>`:''})()}
 <div class="loom-row">${places}</div>
 ${routes.length>1?`<div class="loom-routes">${routes.map(x=>`<button aria-pressed="${x.i===craftRoute}" onclick="craftRouteGo(${x.i})">${denPlain}${x.label}</button>`).join('')}</div>`:''}
 
 <div class="loom-buttons">${craftRank===r.gearCraftFrom?`<button onclick="craftBatch()" ${pool.length>=recipe.need?'':'disabled'}>${denPlain}Batch</button>`:''}<button onclick="craftAdd()" ${pool.length&&count<recipe.need?'':'disabled'}>${denPlain}Add</button><button onclick="craftCommit()" ${ready?'':'disabled'}>${denPlain}Synthesize</button></div>
 <div class="loom-slots">${slots.map(s=>`<button class="loom-slot" aria-label="${r.catalog[s.id+'-t'+craftTier].name}" aria-pressed="${s.id===craftSlot}" onclick="craftSelect('${s.id}')">${denPlain}${face(r.catalog[s.id+'-t'+craftTier],rank)}<em class="${pool.length>=least?'':'low'}">${pool.length}</em></button>`).join('')}</div>
 </div></div><div class="satchel-tabs loom-kinds">${r.gearGroups.map(g=>`<button aria-pressed="${g===craftGroup}" onclick="craftFilter(craftRank,null,'${g}')">${denPlain}${g}</button>`).join('')}</div>${satchelNav('Gear Crafting')}</section>`;
 {const as=document.querySelector?.('#main .loom-body aside');if(as){as.scrollTop=craftAsideTop;const b=as.querySelector?.('.loom-tier[aria-pressed="true"]');if(b&&as.getBoundingClientRect){const r1=as.getBoundingClientRect(),r2=b.getBoundingClientRect();if(r2.top<r1.top||r2.bottom>r1.bottom)as.scrollTop+=r2.top-r1.top-(r1.height-r2.height)/2}as.onscroll=()=>{craftAsideTop=as.scrollTop}}}
}
// ---- Summon room: Basic and Advanced wells, the Mark Shop and the Summon Festival (rules: WonderGear.summon*) --------
let summonPage='Basic',summonSkip=false,markFilter='All';
function summonArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--sum-icons'))return;root.style.setProperty('--sum-icons','url("'+artPath('comp-summon-icons')+'")');root.style.setProperty('--scn-star','url("'+artPath('comp-summon-star')+'")')}
// 0 Star Orb, 1 Rare Mark, 2 Epic Mark, 3 Royal Mark, 4 Festival token, 5 level card
const sumIcon=n=>'<i class="sum-ico" style="background-position:'+(n%3)/2*100+'% '+Math.floor(n/3)*100+'%"></i>';
const markIcon=key=>sumIcon(1+'res'.indexOf(key));
const sumChip=(icon,n,label)=>'<span title="'+label+'">'+icon+bagNum(n)+'</span>';
function summonGo(page){summonPage=page;if(screen==='citySummon')citySummon();else go('citySummon')}
function markTrade(key){if(!WonderGear.markToOrb(S,key)){toast('Not enough marks');return}save();citySummon();toast('+1 Star Orb')}
function summonLeave(){if(summonPage==='Shop')summonGo('Advanced');else go('home')}
// The result window. Cards turn up one after another unless Skip is ticked.
function summonShow(title,results,note=''){
 const cards=results.map((x,i)=>'<span class="sum-card'+(x.feat?' sum-feat':'')+'" style="animation-delay:'+(i*.13).toFixed(2)+'s">'+petCard(x.id,'',(x.feat?'★ ':'')+(x.isNew?'New!':x.shards?'+'+x.shards+' shards':x.spare?'+1 copy':'New!'))+'</span>').join('');
 popup('<div class="den-congrats sum-result'+(summonSkip?'':' sum-reveal')+'" onclick="$(\'#modal\').close()"><h2>'+title+'</h2><div class="den-picker den-summoned">'+cards+'</div>'+(note?'<p>'+note+'</p>':'')+'<small>Tap anywhere to close</small></div>');
}
function summonDo(kind,count){
 const r=WonderGear,before=r.summonState(S).marks,result=r.summonDraw(S,kind,count);
 if(!result.ok){toast(kind==='basic'?'Not enough Moon Pearls or Wish Tickets.':'Not enough prisms or Star Orbs.');return}
 if(typeof trailTick==='function')trailTick('summon',result.results.length);
 const best=result.results.find(x=>x.rarity==='Super Rare');if(best)r.socialNote(S,'Summoned a Super Rare pet: '+r.familiars.find(p=>p.id===best.id).name+'!');
 save();citySummon();
 const after=r.summonState(S).marks,gained=r.markKinds.map(([,key,name])=>after[key]>before[key]?'+'+(after[key]-before[key])+' '+name:'').filter(Boolean);
 summonShow(r.summonWells[kind].name,result.results,gained.length?'Spirit Marks: '+gained.join(' · '):'');
}
// Featured Summon page: this week's Super Rare pet, the spark and next week's pet (rules: WonderGear.feat*).
let featTimer=0;
function featLeftText(now=Date.now()){const t=Math.max(0,WonderGear.featEnds(now)-now),d=Math.floor(t/864e5),h=Math.floor(t%864e5/36e5),m=Math.floor(t%36e5/6e4),sec=Math.floor(t%6e4/1e3),p=n=>String(n).padStart(2,'0');return (d?d+' d ':'')+p(h)+':'+p(m)+':'+p(sec)}
function featTick(){const el=typeof document!=='undefined'&&document.getElementById?.('featLeft');if(!el||screen!=='citySummon'||summonPage!=='Featured'){clearInterval(featTimer);featTimer=0;return}el.textContent=featLeftText()}
function featTake(){
 const got=WonderGear.featClaim(S);if(!got){toast('The spark is not full yet.');return}
 WonderGear.socialNote(S,'Took the featured pet '+WonderGear.familiars.find(p=>p.id===got.id).name+' from the spark!');
 save();citySummon();summonShow('Spark claimed',[got],got.isNew?'A new pet joins the collection.':'+'+got.shards+' shards for its stars.');
}
function featOdds(){
 const r=WonderGear,well=r.summonWells.featured,f=r.featRules,p=r.familiars.find(p=>p.id===r.featPet());
 popup('<h2>'+well.name+'</h2><div class="den-odds sum-odds">'+well.odds.map(([name,chance])=>'<span class="den-'+petRarity[name][1]+'"><b>'+Math.round(chance*100)+'%</b><small>'+name+'</small></span>').join('')+'</div>'
  +'<p>One draw costs a Star Orb or '+well.unit+' prisms. '+Math.round(f.share*100)+'% of the Super Rare results are this week\'s featured pet, <b>'+esc(p.name)+'</b> ('+(well.odds[2][1]*f.share*100).toFixed(1)+'% a draw).</p>'
  +'<p>Every draw adds 1 spark point. At '+f.spark+' points take '+r.petShardNeed+' shards of the featured pet, once a week. Points reset on Monday at 00:00 UTC, when the next pet is featured.</p>'
  +'<p>Shards: Rare '+r.summonShardN.Rare+', Epic '+r.summonShardN.Epic+', Super Rare '+r.summonShardN['Super Rare']+'. '+r.petShardNeed+' shards unlock a pet, more raise its stars. Rare and finer pets leave a Spirit Mark.</p>');
}
function featPage(top,nav,v){
 const r=WonderGear,f=r.featRules,now=Date.now(),p=r.familiars.find(x=>x.id===r.featPet(now)),next=r.featPet(now,1),fe=v.feat,well=r.summonWells.featured;
 const pts=Math.min(fe.pts,f.spark),ready=!fe.took&&fe.pts>=f.spark,until=new Date(r.featEnds(now)).toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'});
 const owned=S.owned.includes(p.id),sh=r.petShards(S,p.id);
 if(!featTimer&&typeof setInterval==='function')featTimer=setInterval(featTick,1000);
 return `<section class="satchel well well-feat">
 ${top}
 <div class="feat-card">
  <button class="maw-help" aria-label="Chances" onclick="featOdds()">${denPlain}?</button>
  <h2>${esc(p.name)}</h2>
  <p class="feat-tags"><span class="feat-rar">${p.rarity}</span><span>${owned?'Collected · '+sh+' shards':'Not collected · '+sh+' / '+r.petShardNeed+' shards'}</span></p>
  <div class="feat-art"><img src="${petPicture(p)}" alt="${esc(p.name)}" draggable="false"></div>
  <p class="feat-until">Featured until ${until} 00:00 UTC · <b id="featLeft">${featLeftText(now)}</b></p>
  <p class="feat-odds">Super Rare ${Math.round(well.odds[2][1]*100)}% · half of them ${esc(p.name)} · Epic ${Math.round(well.odds[1][1]*100)}% · Rare ${Math.round(well.odds[0][1]*100)}%</p>
 </div>
 <div class="feat-spark"><span>Spark</span><i><u style="width:${pts/f.spark*100}%"></u><em>${fe.pts} / ${f.spark}</em></i>${fe.took?'<em class="feat-took">Claimed ✓</em>':`<button class="feat-claim" onclick="featTake()" ${ready?'':'disabled'}>${denPlain}${ready?'Claim':'Claim at '+f.spark}</button>`}<small>${fe.took?'Taken this week. A new spark starts on Monday.':'At '+f.spark+' points take '+r.petShardNeed+' '+esc(p.name)+' shards, once a week.'}</small></div>
 ${sumConsole('featured')}
 <div class="feat-next">${petCard(next,"toast('Featured from next Monday.')",'Next week')}<p><small>Next week</small><b>${esc(r.familiars.find(x=>x.id===next).name)}</b><span>from Monday 00:00 UTC</span></p></div>
 ${nav}</section>`;
}
// The winged console (2026-12-27): one picture with two faces, the words stand on them. Wood and ivy = Basic, gold wings and violet enamel = Advanced, Featured.
function sumConsole(kind){
 const r=WonderGear,well=r.summonWells[kind],basic=kind==='basic',look=basic?'wood':'wing',ph=(document.querySelector('#stage')?.clientWidth||900)<=560;
 const face=n=>`<button class="scn-face scn-x${n}" onclick="summonDo('${kind}',${n})" ${r.summonPay(S,kind,n)?'':'disabled'}>${denPlain}<b>Draw ×${n}</b><small>${fmt(n*well.unit)}${basic?uiIcon('pearl'):uiIcon('prism')} or ${n}${basic?bagIcon('wish'):sumIcon(0)}</small></button>`;
 return `<div class="scn-dock"><div class="scn scn-${look} ${ph?'narrow':'wide'}"><img src="${artPath('comp-summon-'+look+(ph?'-narrow':'-wide'))}" alt="" draggable="false">${face(1)}${face(10)}</div><button class="scn-skip ${look}" aria-pressed="${summonSkip}" onclick="summonSkipToggle()">${denPlain}<i></i>Skip</button></div>`;
}
function summonSkipToggle(){summonSkip=!summonSkip;citySummon()}
function summonOdds(kind){
 const r=WonderGear,well=r.summonWells[kind];
 popup('<h2>'+well.name+'</h2><div class="den-odds sum-odds">'+well.odds.map(([name,chance])=>'<span class="den-'+petRarity[name][1]+'"><b>'+Math.round(chance*100)+'%</b><small>'+name+'</small></span>').join('')+'</div>'
  +(kind==='basic'?'<p>One draw costs a Wish Ticket from the bag or '+well.unit+' Moon Pearls. Every Basic summon counts for the Summon Festival.</p>':'<p>One draw costs a Star Orb or '+well.unit+' prisms. Every '+r.summonPity.epic+' draws give an Epic or finer pet, every '+r.summonPity.top+' a Super Rare one. Each '+10+' draws raise the Summon Level, which opens finer pets in the Mark Shop.</p>')
  +'<p>Every draw gives shards of one pet: Common '+r.summonShardN.Common+', Rare '+r.summonShardN.Rare+', Epic '+r.summonShardN.Epic+', Super Rare '+r.summonShardN['Super Rare']+(kind==='advanced'?' (the guaranteed Super Rare: '+r.petShardNeed+')':'')+'. '+r.petShardNeed+' shards unlock the pet, more shards raise its stars. Rare and finer pets leave a Spirit Mark of their rarity.</p>');
}
function markAsk(id){
 const r=WonderGear,p=r.familiars.find(p=>p.id===id),offer=r.markOffer(S,id);if(!offer)return;
 const owned=S.owned.includes(id);
 popup('<div class="den-item"><div class="den-item-head bag-head" style="--rarity:'+p.color+'"><img src="'+petPicture(p)+'" alt=""><div><b>'+esc(p.name)+'</b><small>Type: <u>'+p.rarity+' pet</u></small><small>This week: '+offer.left+' / '+r.markLimit+'</small></div></div><h3>◆ Item Description</h3><p>'+(owned?'Reina already has this pet: buying gives a spare copy for Synthesize.':'A new pet for the collection.')+' Needs Summon Lv. '+offer.need+'.</p>'
  +(offer.why?'<p class="den-why">'+offer.why+'</p>':'')+'<div class="den-actions"><button class="den-gold" onclick="markBuy(\''+id+'\')" '+(offer.why?'disabled':'')+'>'+denPlain+'Buy · '+markIcon(offer.key)+offer.price+'</button></div></div>');
}
function markBuy(id){
 const result=WonderGear.buyMarkPet(S,id);
 if(!result.ok){toast(result.error);return}
 save();$('#modal').close();citySummon();summonShow('Mark Shop',[{id,spare:result.spare}]);
}
function galaTake(n){if(WonderGear.galaClaim(S,n)){save();citySummon()}}
function galaOpen(n){
 const r=WonderGear,got=r.galaReward(S,n);if(!got)return;
 save();citySummon();
 if(got.kind==='pet')summonShow('Festival reward',[got]);else{bagArtVars();popup('<h2>Festival reward</h2><div class="bag-gains">'+bagGain(got)+'</div>')}
}
function citySummon(){
 const r=WonderGear,v=r.summonState(S),lv=r.summonLevel(S);summonArtVars();bagArtVars();
 if(!['Basic','Advanced','Shop','Gala','Featured'].includes(summonPage))summonPage='Basic';
 const tab=summonPage==='Shop'?'Advanced':summonPage,featDot=r.featDue(S)?'<u class="feat-dot" aria-label="spark ready"></u>':'';
 const nav=`<div class="satchel-nav well-nav"><button data-back aria-label="Back" onclick="summonLeave()">‹</button><button ${tab==='Basic'?'aria-current="page"':''} onclick="summonGo('Basic')">${denPlain}${bagIcon('wish')}Basic</button><button ${tab==='Advanced'?'aria-current="page"':''} onclick="summonGo('Advanced')">${denPlain}${sumIcon(0)}Advanced</button><button class="feat-tab" ${tab==='Featured'?'aria-current="page"':''} onclick="summonGo('Featured')">${denPlain}${sumIcon(3)}Featured${featDot}</button><button ${tab==='Gala'?'aria-current="page"':''} onclick="summonGo('Gala')">${denPlain}${sumIcon(4)}Festival</button></div>`;
 const wishes=sumChip(uiIcon('pearl'),S.pearls||0,'Moon Pearls'),prisms=sumChip(uiIcon('prism'),S.scales,'Prisms');
 const top=(title,chips)=>`<div class="satchel-top"><strong>${title}</strong>${chips}</div>`;
 const sr=r.familiars.filter(p=>p.rarity==='Super Rare').sort((a,b)=>b.power-a.power);
 if(summonPage==='Featured'){$('#main').innerHTML=featPage(top('Featured',sumChip(sumIcon(0),v.orbs,'Star Orbs')+prisms),nav,v);return}
 if(summonPage==='Basic'||summonPage==='Advanced'){
  const basic=summonPage==='Basic',kind=basic?'basic':'advanced',well=r.summonWells[kind];
  // Basic shows simple pets, Advanced the rarest ones: middle, left, right (owner's choice 2026-12-27)
  const crowd=(basic?['d6','d10','d5']:['d43','d42','d40']).map(id=>r.familiars.find(p=>p.id===id));
  const stage=basic
   ?`<div class="well-crowd">${crowd.map((p,i)=>`<img class="crowd-${i}" src="${petPicture(p)}" alt="${esc(p.name)}">`).join('')}</div>`
   :`<button class="well-shop" onclick="summonGo('Shop')">${denPlain}${markIcon('s')}Mark Shop</button><div class="well-orbs">${crowd.map((p,i)=>`<span class="orb-${i}"><i class="wst-lamp"></i><img class="wst-base" src="${artPath('comp-summon-pedestal')}" alt=""><i class="wst-top"></i><img class="wst-pet" src="${p.id==='d43'?artPath('comp-summon-pet43'):petPicture(p)}" alt="${esc(p.name)}"></span>`).join('')}</div>
    <div class="scn-level"><b>Summon Level ${lv.level}</b><span class="scn-stars" role="img" aria-label="${lv.max?'highest level':lv.into+' of '+lv.need+' draws to the next level'}">${Array.from({length:10},(_,i)=>`<i class="${lv.max||i<Math.floor(lv.into/lv.need*10)?'lit':''}"></i>`).join('')}</span><em><b class="hot">Super Rare</b> in ${r.summonPity.top-v.pityS}</em></div>`;
  $('#main').innerHTML=`<section class="satchel well well-${kind}" style="background-image:url('${artPath(basic?'comp-summon-glade':'comp-summon-oracle')}')">
  ${top(basic?'Basic Summon':'Advanced Summon',(basic?sumChip(bagIcon('wish'),r.bagCount(S,'wish'),'Wish Tickets'):sumChip(sumIcon(0),v.orbs,'Star Orbs'))+wishes+prisms)}
  <div class="well-stage"><button class="maw-help" aria-label="Chances" onclick="summonOdds('${kind}')">${denPlain}?</button>${stage}</div>
  ${sumConsole(kind)}
  ${nav}</section>`;
  return;
 }
 if(summonPage==='Shop'){
  const kinds=r.markKinds.filter(([rarity])=>markFilter==='All'||markFilter===rarity).reverse();
  const cards=kinds.flatMap(([rarity,key])=>r.familiars.filter(p=>p.rarity===rarity).map(p=>{const o=r.markOffer(S,p.id);
   return `<button class="shop-card den-${petRarity[rarity][1]} ${o.why?'shut':''}" aria-label="${esc(p.name)}" onclick="markAsk('${p.id}')">${denPlain}<small>Limited: ${o.left}/${r.markLimit}</small><img src="${petPicture(p)}" alt=""><b>${esc(p.name)}</b><em>${o.why&&o.why!=='Not enough marks'?o.why:S.owned.includes(p.id)?'gives a copy':'new pet'}</em><span>${markIcon(key)}${o.price}</span></button>`}));
  $('#main').innerHTML=`<section class="satchel well well-mart">
  ${top('Mark Shop',[...r.markKinds].reverse().map(([,key,name])=>sumChip(markIcon(key),v.marks[key],name)).join(''))}
  <div class="mart-banner" style="background-image:url('${artPath('comp-summon-stall')}')"><h2>Spirit Mark Shop</h2><p>Rare and finer pets leave Marks</p><em>Restock every Monday at 00:00 UTC</em></div>
  <div class="satchel-scroll"><div class="mart-trade"><span>Spare marks → Star Orb</span>${[...r.markKinds].reverse().map(([,key,name])=>`<button ${v.marks[key]<r.markOrbRate[key]?'disabled':''} onclick="markTrade('${key}')">${denPlain}${markIcon(key)}${r.markOrbRate[key]} → ${sumIcon(0)}1</button>`).join('')}</div><p class="mart-note">Summon Level <b>${lv.level}</b> · Rare from Lv. ${r.markNeed.Rare}, Epic from Lv. ${r.markNeed.Epic}, Super Rare from Lv. ${r.markNeed['Super Rare']}</p><div class="mart-grid">${cards.join('')}</div></div>
  <div class="mart-filters">${['All','Super Rare','Epic','Rare'].map(f=>`<button aria-pressed="${f===markFilter}" onclick="markFilter='${f}';citySummon()">${denPlain}${f}</button>`).join('')}</div>
  ${nav}</section>`;
  return;
 }
 const left=Math.max(0,r.galaEnds(Date.now())-Date.now()),days=Math.floor(left/864e5),hours=Math.floor(left%864e5/36e5),mins=Math.floor(left%36e5/6e4),g=v.gala;
 const gift=m=>m.item?bagIcon(m.item):'<img src="'+petPicture(m.pet==='Super Rare'?sr[0]:r.familiars.filter(p=>p.rarity===m.pet)[0])+'" alt="">';
 const miles=r.galaMilestones.map((m,n)=>{const got=g.got.includes(n),ready=!got&&g.tokens>=m.at;
  return `<button class="mile ${got?'got':ready?'ready':''}" aria-label="Reward at ${m.at} tokens" onclick="${ready?'galaOpen('+n+')':"toast('"+(got?'Already taken.':'Needs '+m.at+' Festival tokens.')+"')"}">${denPlain}<span>${gift(m)}${m.pet?'<small>'+m.pet+'</small>':m.n>1?'<small>×'+m.n+'</small>':''}</span><b>${m.at}</b></button>`}).join('');
 const order=r.galaQuests.map((q,n)=>({q,n,state:g.claimed.includes(n)?2:g.basic>=q.need?0:1})).sort((a,b)=>a.state-b.state||a.n-b.n);
 const rows=order.map(({q,n,state})=>`<div class="gala-row ${state===2?'done':''}"><h3>${q.need} Basic summons (<b class="${g.basic>=q.need?'ok':'low'}">${Math.min(g.basic,q.need)}</b>/${q.need})</h3><div><span class="gala-prize">${sumIcon(0)}<b>${q.orbs}</b></span><span class="gala-prize">${sumIcon(4)}<b>${q.tokens}</b></span>${state===0?`<button class="gala-claim" onclick="galaTake(${n})">${denPlain}Claim</button>`:state===1?`<button class="gala-go" onclick="summonGo('Basic')">${denPlain}Summon</button>`:'<em>Claimed</em>'}</div></div>`).join('');
 $('#main').innerHTML=`<section class="satchel well well-gala" style="background-image:url('${artPath('comp-summon-glade')}')">
 ${top('Festival',sumChip(sumIcon(4),g.tokens,'Festival tokens')+sumChip(sumIcon(0),v.orbs,'Star Orbs'))}
 <div class="gala-head"><p>Draw Basic, get <b>Star Orbs</b> · ${days?days+'d '+hours+'h':hours+'h '+mins+'m'} left</p><div class="well-crowd">${sr.slice(0,4).map((p,i)=>`<img class="gala-${i}" src="${petPicture(p)}" alt="${esc(p.name)}">`).join('')}</div></div>
 <div class="gala-track"><span class="gala-tokens">${sumIcon(4)}<b>${g.tokens}</b></span>${miles}</div>
 <div class="satchel-scroll gala-list">${rows}</div>
 <p class="gala-foot">New quests at 00:00 UTC</p>
 ${nav}</section>`;
}

// ---- Sky Contest: Totem War (rules: WonderGear.war*). Gameplay > Sky Contest lists the modes; this room has the
// lobby, the fight and the Contest Shop. ------------------------------------------------------------------------------
let contestPage='War',warFaction=0,warGame=null,warPaid=false,warTimer=0,warFast=false;
const contestModes=[['Star Duel','One against one, by rank','#4f8fe0','guardian-t9','Duel'],['Totem War','Three factions, three totems','#3f9a62','guardian-t12',true],['Storm Brawl','Everyone for themselves','#d0553a','guardian-t20','Brawl'],['Shadow Hunt','Hunt the weekly shadow boss','#7a55d0','guardian-t27','Hunt']];
function warArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--war-icons'))return;root.style.setProperty('--war-icons','url("'+artPath('comp-war-icons')+'")')}
// 0-2 totems (Ember, Tide, Gale), 3 medal, 4-6 emblems, 7 crown
const warIcon=n=>'<i class="war-ico" style="background-position:'+(n%4)/3*100+'% '+Math.floor(n/4)*100+'%"></i>';
function contestGo(page){contestPage=page;if(page!=='Fight')warStop();if(typeof brawlStop==='function')brawlStop();if(screen==='cityContest')cityContest();else go('cityContest')}
function contestLeave(){warStop();if(typeof brawlStop==='function')brawlStop();if(contestPage==='BrawlFight'){brawlGame=null;contestGo('Brawl');return}if(contestPage==='HuntFight'){huntPlay=null;contestGo('Hunt');return}if(['War','Duel','Brawl','Hunt'].includes(contestPage)){go('cityGameplay');playSection=4;cityGameplay()}else contestGo('War')}
// Red dot on a Sky Contest card: rewarded fights or hunts left today, or a damage reward to claim.
function contestDue(open){try{if(open==='Brawl')return Brawl.due(S);if(open==='Hunt')return Hunt.due(S);if(open===true)return WonderGear.contestState(S).runs<WonderGear.warRules.daily}catch{}return false}
function contestList(){
 return '<div class="sky-list">'+contestModes.map(([name,note,color,art,open])=>`<button class="sky-mode ${open?'':'soon'}" style="--tone:${color}" onclick="${open?(open==='Duel'?"duelGo('Qualification')":open===true?"contestGo('War')":"contestGo('"+open+"')"):"toast('"+name+" is not open yet.')"}">${denPlain}<b>${name}</b><small>${note}</small><em>${open==='Duel'?'Every two weeks · now: '+duelWindow(WonderGear.duelState(S)):open==='Brawl'?'Open every day · '+Brawl.state(S).runs+' / '+Brawl.daily+' rewarded fights today':open==='Hunt'?'New shadow every Monday · '+Hunt.left(Hunt.state(S))+' hunts left today':open?'Open every day · '+WonderGear.contestState(S).runs+' / '+WonderGear.warRules.daily+' rewarded fights today':'Coming later'}</em>${bossArtMarkup(art)}${contestDue(open)?'<i class="sky-dot"></i>':''}</button>`).join('')+'</div>';
}
function warRulesShow(){const w=WonderGear.warRules,wi=n=>(warArtVars(),warIcon(n).replace('style="','style="width:56px;'));howPop('Totem War',[[howPic('comp-war-field','cover'),'Three factions',w.team+' each, '+w.length/60+' minutes, all auto.'],[wi(1),'Hold the totems','Each one adds '+Math.round(w.flag*100)+'% to your points.'],[wi(3),'Earn medals','Quests and the final ranking pay.']],'Tap a totem to send '+esc(heroNm())+' · '+w.daily+' rewarded fights a day.')}
function warPrizes(items){return Object.entries(items).map(([id,n])=>'<span class="bag-gain" style="--rarity:'+bagHue(WonderGear.bagItemById[id].rarity)+'">'+bagIcon(id)+'<b>×'+n+'</b></span>').join('')}
function warRankShow(){
 const r=WonderGear;bagArtVars();let from=1;
 popup('<h2>Ranking Reward</h2><div class="war-ranks">'+r.warRanks.map(row=>{const label=row.to===from?String(from):from+'–'+row.to;from=row.to+1;return '<div><b>'+label+'</b><span class="bag-gain" style="--rarity:#ffd86b">'+warIcon(3)+'<b>×'+row.medals+'</b></span>'+warPrizes(row.items)+'</div>'}).join('')+'</div><p>Paid when the fight ends. The first place also counts as a victory on your record.</p>');
}
function warPick(n){warFaction=n;cityContest()}
function warStop(){if(warTimer){clearInterval(warTimer);warTimer=0}}
function contestEnter(){
 const r=WonderGear;warStop();warPaid=r.warStart(S);if(warPaid)save();
 warGame=r.warNew(warFaction,Math.random,typeof Pvp==='object'?Pvp.from(stats(),heroNm(),S):null);contestPage='Fight';cityContest();
 warTimer=setInterval(warTick,warFast?250:500);
}
function warSpeed(){warFast=!warFast;if(warTimer){clearInterval(warTimer);warTimer=setInterval(warTick,warFast?250:500)}warPaint()}
// Skip: play the rest of the fight at once (the same steps, no waiting), then the result
function warSkip(){
 const r=WonderGear,g=warGame;if(!g||g.over||screen!=='cityContest'||contestPage!=='Fight')return;
 for(let n=0;n<20000&&!g.over;n++){const before=g.nextTally;r.warStep(g);if(g.nextTally!==before&&g.lastTally)g.note={text:'+'+g.lastTally.gain+' points',until:g.time+3};r.warQuestsDue(S,g,warPaid)}
 warStop();warFinish();
}
function warSend(n){const g=warGame;if(!g||g.over)return;if(n<0)WonderGear.warHero(g).order=null;else WonderGear.warOrder(g,n);warPaint()}
// One step of the fight, then the picture. The timer calls it; tests call it directly.
function warTick(){
 const r=WonderGear,g=warGame;
 if(!g||screen!=='cityContest'||contestPage!=='Fight'){warStop();return}
 if(typeof document!=='undefined'&&document.hidden)return;
 const before=g.nextTally;r.warStep(g);
 if(g.nextTally!==before&&g.lastTally)g.note={text:'+'+g.lastTally.gain+' points',until:g.time+3};
 const due=r.warQuestsDue(S,g,warPaid);
 if(due.length){if(warPaid)save();toast('Quest: '+due[due.length-1].at+' points'+(warPaid?' · reward sent to the bag':' (practice)'))}
 if(g.over){warStop();warFinish()}else warPaint();
}
function warFinish(){
 const r=WonderGear,g=warGame,result=r.warSettle(S,g,warPaid);if(!result)return;
 save();warPaint();bagArtVars();
 const st=r.warStanding(g),rows=st.list.map((f,i)=>i>2&&!f.hero?'':'<div class="'+(f.hero?'me':'')+'"><b>'+(i+1)+'</b>'+warIcon(4+f.faction)+'<span>'+esc(f.name)+(f.hero?'':' <small>AI</small>')+'</span><em>'+f.points+'</em></div>').join('');
 const best=g.scores.indexOf(Math.max(...g.scores));
 popup('<div class="war-result"><h2>'+(result.rank===1?'First place!':'Rank '+result.rank+' of '+st.list.length)+'</h2><p>'+result.points+' points · '+r.warFactions[best].name+' leads with '+g.scores[best]+'</p>'
  +(result.prize?'<div class="bag-gains"><span class="bag-gain" style="--rarity:#ffd86b">'+warIcon(3)+'<b>×'+result.prize.medals+'</b><small>Contest medals</small></span>'+warPrizes(result.prize.items)+'</div>':'<p>Practice fight: no rewards.</p>')
  +'<div class="war-board">'+rows+'</div>'+warReport(g)+'<div class="den-actions"><button class="den-gold" onclick="$(\'#modal\').close();contestGo(\'War\')">'+denPlain+'Continue</button></div></div>');
}
// Battle report against whoever defeated her last (or the top enemy fighter).
function warReport(g){
 if(!g.stat||typeof pvpReport!=='function')return '';
 const me=WonderGear.warHero(g),foe=me.by!==undefined?g.fighters[me.by]:WonderGear.warStanding(g).list.find(f=>f.faction!==g.faction);
 return foe?pvpReport(me.F,foe.F,[me.st,foe.st],(me.by!==undefined?'Defeated you: ':'Top rival: ')+foe.name,null,'tw-rep'):'';
}
function warClock(n){n=Math.max(0,Math.ceil(n));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
// Moves what is already on the field; the markup itself is written once by cityContest().
function warPaint(){
 const r=WonderGear,g=warGame;if(!g||typeof document.querySelectorAll!=='function')return;
 const q=sel=>document.querySelector(sel),hero=r.warHero(g),w=r.warRules;
 document.querySelectorAll('.tw-f').forEach((el,i)=>{const f=g.fighters[i];el.style.left=f.x+'%';el.style.top=f.y+'%';el.classList.toggle('down',f.dead>0);el.style.setProperty('--hp',Math.round(f.hp/f.maxhp*100)+'%');
  const pop=el.querySelector('.tw-pop'),pp=f.pop,show=pp&&g.time-pp.t<.6&&(f.hero||pp.me);if(pop){pop.className='sb-pop tw-pop'+(show?' on'+(pp.crit?' crit':'')+(pp.miss?' miss':'')+(f.hero?' hurt':''):'');pop.textContent=show?(pp.miss?'MISS':(pp.crit?'CRIT ':'')+'-'+Pvp.short(pp.dmg)+(pp.block?' ⛨':'')+(pp.procs?.length&&typeof pvpProcWord==='function'?' · '+pvpProcWord(pp.procs[0]).text:'')):''}});
 document.querySelectorAll('.tw-totem').forEach((el,i)=>{const t=g.totems[i];el.style.setProperty('--tone',r.warFactions[t.owner].color);el.style.setProperty('--hp',Math.round(t.hp/w.totemHp*100)+'%');el.dataset.owner=t.owner;el.classList.toggle('aim',hero.order===i);el.querySelector('.war-ico').style.backgroundPosition=t.owner/3*100+'% 0%'});
 document.querySelectorAll('.tw-score b').forEach((el,i)=>el.textContent=g.scores[i]);
 const set=(sel,text)=>{const el=q(sel);if(el)el.textContent=text};
 set('.tw-time',warClock(w.length-g.time));set('.tw-next','Tally in '+Math.max(0,Math.ceil(g.nextTally-g.time))+' s');
 set('.tw-mine b',hero.points);const p=hero.pending;set('.tw-pending','This round: '+p.kills+' kills · '+p.assists+' assists · '+p.hits+' totem hits · totems ×'+(1+w.flag*r.warHeld(g,g.faction)).toFixed(1));
 const next=r.warQuests.find((x,n)=>!g.claimed.includes(n));set('.tw-quest',next?'Reach '+next.at+' points: '+Math.min(hero.points,next.at)+' / '+next.at:'All quests done');
 const bar=q('.tw-bar u');if(bar)bar.style.width=(next?Math.min(100,hero.points/next.at*100):100)+'%';
 set('.tw-log',g.note&&g.time<g.note.until?g.note.text:g.log[0]||'The fight begins');
 const auto=q('.tw-auto');if(auto)auto.setAttribute('aria-pressed',hero.order===null);
 const fast=q('.tw-fast');if(fast)fast.setAttribute('aria-pressed',warFast);
}
function contestBuy(id){
 const r=WonderGear;if(!r.buyContest(S,id)){const w=r.contestShop.find(x=>x.id===id);toast(w&&r.wareLeft(S,'contest',w)<1?'Sold out this week.':'Not enough contest medals.');return}
 save();$('#modal').close();cityContest();toast(r.bagItemById[id].name+' sent to the bag');
}
function contestAsk(id){
 const r=WonderGear,i=r.bagItemById[id],ware=r.contestShop.find(w=>w.id===id),v=r.contestState(S);
 popup('<div class="den-item"><div class="den-item-head bag-head" style="--rarity:'+bagHue(i.rarity)+'">'+bagIcon(id)+'<div><b>'+i.name+'</b><small>Type: <u>'+i.kind+'</u></small><small>In the bag: '+r.bagCount(S,id)+'</small></div></div><h3>◆ Item Description</h3><p>'+i.text+'</p>'+(r.wareLeft(S,'contest',ware)<1?'<p class="den-why">Sold out this week (restock Monday 00:00 UTC).</p>':v.medals<ware.price?'<p class="den-why">Not enough contest medals.</p>':'')+'<div class="den-actions"><button class="den-gold" onclick="contestBuy(\''+id+'\')" '+(v.medals<ware.price||r.wareLeft(S,'contest',ware)<1?'disabled':'')+'>'+denPlain+'Buy · '+warIcon(3)+ware.price+'</button></div></div>');
}
function cityContest(){
 const r=WonderGear,v=r.contestState(S),w=r.warRules;warArtVars();bagArtVars();
 if(contestPage==='Duel'){duelRoom();return}
 if(contestPage==='Brawl'||contestPage==='BrawlFight'){brawlRoom();return}
 if(contestPage==='Hunt'||contestPage==='HuntFight'){huntRoom();return}
 if(!['War','Shop','Fight'].includes(contestPage)||contestPage==='Fight'&&!warGame)contestPage='War';
 const medals=sumChip(warIcon(3),v.medals,'Contest medals');
 if(contestPage==='Fight'){
  const g=warGame;
  $('#main').innerHTML=`<section class="satchel tw tw-fight"><div class="tw-top">${r.warFactions.map((f,i)=>`<span class="tw-score ${i===g.faction?'mine':''}" style="--tone:${f.color}">${warIcon(4+i)}<b>0</b></span>`).join('')}<span class="tw-clock"><b class="tw-time"></b><small class="tw-next"></small></span></div>
  <div class="tw-field" style="background-image:url('${artPath('comp-war-field')}')">${g.totems.map((t,i)=>`<button class="tw-totem" aria-label="${r.warFactions[i].name} totem" style="left:${t.x}%;top:${t.y}%" onpointerdown="warSend(${i})">${denPlain}<b class="tw-ring"></b>${warIcon(t.owner)}<i class="tw-hp"></i></button>`).join('')}${g.fighters.map(f=>`<span class="tw-f ${f.hero?'tw-me':''}" style="left:${f.x}%;top:${f.y}%;--tone:${r.warFactions[f.faction].color}">${portrait(['reina','nyra','kael','pip','vesper','briar','orin'][f.face])}<i class="tw-hp"></i><i class="sb-pop tw-pop"></i>${f.hero?'<b>'+esc(heroNm())+'</b>':''}</span>`).join('')}</div>
  <div class="tw-panel"><div class="tw-mine">${warIcon(4+g.faction)}<b>0</b><small>${warPaid?'your points':'practice'}</small><button class="tw-auto" aria-pressed="true" onpointerdown="warSend(-1)">${denPlain}Auto</button><button class="tw-fast" aria-pressed="${warFast}" onclick="warSpeed()">${denPlain}×2</button><button class="tw-skip" onclick="warSkip()">${denPlain}Skip</button></div>
  <p class="tw-quest"></p><i class="tw-bar"><u></u></i></div>
  <div class="satchel-nav well-nav"><button data-back aria-label="Leave the fight" onclick="contestLeave()">‹</button></div></section>`;
  warPaint();return;
 }
 if(contestPage==='Shop'){
  $('#main').innerHTML=`<section class="satchel well well-mart"><div class="satchel-top"><strong>Contest Shop</strong>${medals}</div>
  <div class="mart-banner" style="background-image:url('${artPath('comp-summon-stall')}')"><h2>Contest Shop</h2><p>Win medals in the Sky Contest</p></div>
  <div class="satchel-scroll"><div class="mart-grid">${r.contestShop.map(ware=>{const i=r.bagItemById[ware.id],left=r.wareLeft(S,'contest',ware);return `<button class="shop-card ${v.medals<ware.price||left<1?'shut':''} ${ware.sig?'sig':''}" style="--edge:${bagHue(i.rarity)};--bg:${bagHue(i.rarity)}" aria-label="${i.name}" onclick="contestAsk('${ware.id}')">${denPlain}<small>${ware.sig?'★ ':''}${left}/${ware.limit} this week</small>${bagIcon(ware.id)}<b>${i.name}</b><em>${i.kind}</em><span>${warIcon(3)}${ware.price}</span></button>`}).join('')}</div></div>
  <div class="satchel-nav well-nav"><button data-back aria-label="Back" onclick="contestLeave()">‹</button></div></section>`;
  return;
 }
 $('#main').innerHTML=`<section class="satchel tw tw-lobby" style="background-image:url('${artPath('comp-war-key')}')"><div class="satchel-top"><strong>Totem War</strong>${medals}${sumChip(uiIcon('gold'),S.gold,'Gold')}</div>
 <div class="tw-stage"><p class="tw-when">Open every day · rewarded fights today: <b>${v.runs} / ${w.daily}</b></p><button class="maw-help" aria-label="Rules" onclick="warRulesShow()">${denPlain}?</button>
  <button class="tw-side" onclick="warRankShow()">${denPlain}${warIcon(7)}Ranking<br>Rewards</button><p class="tw-best">Best: <b>${v.best}</b> points · first places: <b>${v.wins}</b></p></div>
 <div class="tw-preview"><h3>Reward Preview</h3><div>${warIcon(3)}${bagIcon('chest2')}${bagIcon('wish')}${bagIcon('exp1')}</div></div>
 <div class="tw-sides">${r.warFactions.map((f,i)=>`<button aria-pressed="${i===warFaction}" style="--tone:${f.color}" onclick="warPick(${i})">${denPlain}${warIcon(4+i)}${f.name}</button>`).join('')}</div>
 <div class="tw-enter"><button class="tw-shop" onclick="contestGo('Shop')">${denPlain}${warIcon(3)}Contest<br>Shop</button><button class="den-gold" onclick="contestEnter()">${denPlain}Enter${v.runs>=w.daily?'<small>practice</small>':''}</button></div>
 <div class="satchel-nav well-nav"><button data-back aria-label="Back" onclick="contestLeave()">‹</button></div></section>`;
}

// ---- Social room: Chat, Friends, Mail, Thank-you Note (rules: WonderGear.social*, chat*, mail*) ---------------------
// Everyone here is an AI adventurer; names carry an "AI" tag. Screen `citySocial`, page in `socialPage`.
let socialPage='Chat',chatChannel='Globe',chatWith=null,chatTimer=0,chatEmoji=false,friendTab='Friends',mailPick=null,mailChecked=[],socialTimer=0;
function socialArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--soc-icons'))return;root.style.setProperty('--soc-icons','url("'+artPath('comp-social-icons')+'")')}
// 0 flowers, 1 heart, 2 empty heart, 3 letter, 4 open letter, 5 thank-you scroll, 6 chat bubble, 7 gift
const socIcon=n=>'<i class="soc-ico" style="background-position:'+(n%4)/3*100+'% '+Math.floor(n/4)/2*100+'%"></i>';
const folk=id=>WonderGear.socialById[id];
const folkFace=id=>portrait(folk(id)?.face||'guest');
const folkLevel=id=>Math.max(1,level()+(folk(id)?.lv||0));
function folkStatus(id){const h=Math.floor(Date.now()/36e5),n=[...(id+h)].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);return n%3===0?{on:true,text:'Online'}:{on:false,text:'Offline for '+(n%2?1+n%50+' min':1+n%9+' h')}}
const socialDue=()=>{const v=WonderGear.socialState(S);return {mail:v.mail.filter(m=>m.kind==='mail'&&!m.claimed).length,notes:v.mail.filter(m=>m.kind==='note'&&!m.claimed).length,requests:v.requests.length}};
function socialOpen(page){if(WonderGear.socialTick(S))save();socialPage=page;if(screen==='citySocial')citySocial();else go('citySocial')}
function socialStop(){if(socialTimer){clearInterval(socialTimer);socialTimer=0}}
function hearts(id){const h=WonderGear.heartsOf(S,id);return Array.from({length:WonderGear.socialRules.hearts},(_,i)=>h>=i+1?socIcon(1):h>i?'<span class="soc-half">'+socIcon(2)+socIcon(1)+'</span>':socIcon(2)).join('')}
// ---- The chat sheet: slides up over the home screen (or fills the room's Chat page). Channels on the left. ----------
const chatEmojis=['😀','😂','😍','👍','🎉','🌸','⚔️','🐉','💖','😢','🙏','✨'];
const chatShortcuts=['Hello everyone!','Thank you!','Good luck!','Who wants to team up?','Let us take the next city!','See you later!'];
// Live AI replies (in-chat preview only): when the page runs inside Claude, `sample` lets an AI adventurer answer her
// own message with a line written by Claude, at most WonderGear.socialRules.liveDaily a day. Elsewhere (gh-pages, tests)
// window.claude is absent and the stock replies stay. Background AI chatter never calls Claude.
let chatAi=null,chatAiOff=false;const chatPending=new Set();
try{window.claude?.use?.('sample').then(f=>{chatAi=f||null;if(f&&document.querySelector('.chat-sheet'))chatRefresh()}).catch(()=>{})}catch{}
const chatLiveOn=()=>!!chatAi&&!chatAiOff;
function chatAsk(r){
 if(!r||!chatLiveOn()||WonderGear.chatLiveLeft(S)<1)return;
 const t=r.reply.t,f=folk(r.reply.from),ch=r.me.ch.startsWith('p:')?'a private talk':'the '+r.me.ch+' channel';
 const recent=WonderGear.socialState(S).chat.filter(c=>c.ch===r.me.ch&&c.t<r.me.t).slice(-4).map(c=>(c.from==='me'?S.name:folk(c.from)?.name||'Someone')+': '+c.text).join('\n');
 const prompt=`You are ${f.name}, a friendly AI adventurer (players see the tag "AI" next to your name) in the cozy fantasy browser RPG "Wings of Wonder", set in Sky Garden: dungeons, pets, guilds, cloud wars, fishing. The player ${S.name} wrote to you in ${ch}. Reply as ${f.name} in one short chat line, at most 25 words, in the same language as the player's message. Stay in character, be warm and playful, no links, no lists, never pretend to be a human.${recent?'\n\nEarlier lines:\n'+recent:''}\n\n${S.name}: ${r.me.text}\n\nReply with the chat line only.`;
 chatPending.add(t);chatFeedOnly();
 chatAi(prompt,{modelTier:'quick',cache:false}).then(({text})=>{if(WonderGear.chatLiveSet(S,t,text))save()})
  .catch(e=>{if(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(e?.code))chatAiOff=true;if(e?.code==='rate_limited')toast('AI friends are resting, try later.')})
  .finally(()=>{chatPending.delete(t);if(document.querySelector('.chat-sheet'))chatRefresh()});
}
function chatLine(c){
 if(c.kind==='sys'||c.kind==='quiz')return `<div class="chat-note ${c.kind}">${esc(c.text)}</div>`;
 if(c.kind==='roll')return `<div class="chat-note roll"><b>${esc(folk(c.from).name)}</b> ${esc(c.text).replace(/(Bonus: )(.*)$/,'$1<u>$2</u>').replace(/rolled (\d+)/,'rolled <i>$1</i>')}</div>`;
 const me=c.from==='me',time=new Date(c.t).toISOString().slice(11,16),f=me?null:folk(c.from);
 const tag=c.srv?`<span class="srv">[S-${c.srv}]</span> `:'',fac=c.fac!==undefined?` <span class="fac" style="color:${cloudFactions[c.fac][3]}">[${cloudFactions[c.fac][0]}]</span>`:'';
 const bub=me&&S.supreme?.bubble?bubbleAt(S.supreme.bubble):'';if(bub)bubbleVars();
 return `<div class="chat-line ${me?'me':''} ${bub?'pb-line':''}" ${bub?'style="--bp:'+bub+'"':''}>${me?'':`<button class="chat-face" aria-label="Mention ${esc(f.name)}" onclick="chatMention('${f.name}')">${denPlain}${folkFace(c.from)}</button>`}<div><b>${me?esc(heroNm()):tag+esc(f.name)+' <small>AI</small>'+fac}<em>${time}</em>${me?'':`<button class="chat-more" aria-label="Hide or block" onclick="chatMsgMenu('${c.from}',${c.t})">${denPlain}⋯</button>`}</b><p>${chatPending.has(c.t)?'<i class="chat-typing">typing…</i>':esc(!me&&typeof Profanity!=='undefined'?Profanity.mask(c.text):c.text)}</p></div></div>`;
}
const chatTarget=()=>chatChannel==='Squad'&&chatWith?'p:'+chatWith:chatChannel;
function chatSheet(){
 const r=WonderGear,v=r.socialState(S),ch=chatTarget(),squad=r.squadOf(S),members=chatWith&&!squad.includes(chatWith)?[...squad,chatWith]:squad;
 const feed=r.chatFeed(S,ch).map(chatLine).join(''),sys=chatChannel==='System';
 const top=chatChannel==='X-server'?`<label class="chat-block"><button class="soc-check" aria-pressed="${v.xblock}" onclick="WonderGear.chatBlockX(S,${!v.xblock});save();chatRefresh()">${denPlain}</button>Block all messages in cross-server channel</label>`
  :chatChannel==='Squad'?`<div class="chat-squad"><button aria-pressed="${!chatWith}" onclick="chatWith=null;chatRefresh()">${denPlain}${socIcon(7)}<b>Team</b></button>${members.map(id=>`<button aria-pressed="${id===chatWith}" onclick="chatWith='${id}';chatRefresh()">${denPlain}${folkFace(id)}<b>${folk(id).name}</b><small>Lv${folkLevel(id)}</small></button>`).join('')}</div>`:'';
 if(!v.rules&&!chatRulesAsked){chatRulesAsked=true;let n=0;const tryShow=()=>{if(WonderGear.socialState(S).rules||!document.querySelector('.chat-sheet')||++n>200){chatRulesAsked=false;return}if($('#modal').open){setTimeout(tryShow,500);return}chatRulesShow(true)};setTimeout(tryShow,150)}
 const ban=chatBanNow();if(ban)chatBanNotice(ban);
 const mute=WonderGear.chatMuteLeft(S),off=sys||mute>0||!!ban,ph=sys?'System messages only':ban?chatBanLine(ban):mute?'Chat paused · '+chatMins(mute)+' left':'Message…';
 return `<div class="chat-sheet over"><button class="chat-fold" aria-label="Close chat" onclick="chatSheetClose()">${denPlain}⌄</button>
  <div class="chat-side">${r.chatChannels.map(c=>`<button aria-pressed="${c===chatChannel}" onclick="chatChannel='${c}';chatWith=null;chatEmoji=false;chatRefresh()">${denPlain}${c}</button>`).join('')}
   <span></span><button class="chat-tool" onclick="chatQuick('📍 I am at Sky Garden · Lv. '+level())">${denPlain}${uiIcon('travel')}Here</button><button class="chat-tool" onclick="chatShortcutsShow()">${denPlain}${socIcon(6)}Phrases</button><button class="chat-tool" onclick="chatSheetClose();go('cityBag')">${denPlain}${uiIcon('equipment')}Bag</button><button class="chat-tool" onclick="chatRulesShow()">${denPlain}${socIcon(8)}Rules</button></div>
  <div class="chat-main">${top}<div class="chat-feed">${feed||`<p class="soc-empty">${v.xblock&&chatChannel==='X-server'?'Cross-server messages are blocked.':'No messages yet. Say hello!'}</p>`}</div>
   ${chatEmoji?`<div class="chat-emoji">${chatEmojis.map(e=>`<button onclick="chatInsert('${e}')">${denPlain}${e}</button>`).join('')}</div>`:''}
   <div class="chat-input"><input id="chatText" maxlength="80" ${off?'disabled':''} placeholder="${ph}" onkeydown="if(event.key==='Enter')chatSend()"><button class="chat-smile" aria-label="Emoji" onclick="chatEmoji=!chatEmoji;chatRefresh()" ${off?'disabled':''}>${denPlain}☺</button><button class="den-gold" onclick="chatSend()" ${off?'disabled':''}>${denPlain}Send</button></div>${chatLiveOn()&&!sys?`<small class="chat-live">✦ Live AI replies today: ${WonderGear.chatLiveLeft(S)}/${WonderGear.socialRules.liveDaily}</small>`:''}</div></div>`;
}
function chatRefresh(){
 const el=document.querySelector('.chat-sheet');if(!el){chatStop();return}
 const box=document.getElementById('chatText'),keep=box?.value||'';
 el.outerHTML=chatSheet();
 const nb=document.getElementById('chatText');if(nb)nb.value=keep;
 const feed=document.querySelector('.chat-feed');if(feed)feed.scrollTop=feed.scrollHeight;
}
function chatStop(){if(chatTimer){clearInterval(chatTimer);chatTimer=0}}
// The timer only swaps the messages when they changed, and keeps the reading position: nothing moves or blinks.
function chatFeedOnly(){
 const feed=document.querySelector('.chat-sheet .chat-feed');if(!feed){chatStop();return}
 const html=WonderGear.chatFeed(S,chatTarget()).map(chatLine).join('');if(!html||feed.dataset.sig===String(html.length)+html.slice(-80))return;
 const atEnd=feed.scrollHeight-feed.scrollTop-feed.clientHeight<24;feed.innerHTML=html;feed.dataset.sig=String(html.length)+html.slice(-80);if(atEnd)feed.scrollTop=feed.scrollHeight;
}
function chatTick(){chatStop();chatTimer=setInterval(()=>{if(!document.querySelector('.chat-sheet')){chatStop();return}chatFeedOnly()},8000)}
function chatSheetOpen(){
 if(WonderGear.socialTick(S))save();socialArtVars();
 const host=document.querySelector('.city-hud')||document.querySelector('#main');if(!host)return;
 document.querySelector('.chat-sheet')?.remove?.();host.insertAdjacentHTML?.('beforeend',chatSheet());
 const el=document.querySelector('.chat-sheet');el?.classList.add('opening');setTimeout(()=>el?.classList.remove('opening'),300);
 const feed=document.querySelector('.chat-feed');if(feed)feed.scrollTop=feed.scrollHeight;chatTick();
}
function chatSheetClose(){document.querySelector('.chat-sheet.over')?.remove();chatStop();chatEmoji=false}
function chatInsert(text){const box=document.getElementById('chatText');if(!box)return;box.value=(box.value+text).slice(0,80);box.focus?.()}
function chatMention(name){chatInsert('@'+name+' ')}
// Chat manners: rules once, a pause for repeated rude words, hide a message, block a player.
let chatRulesAsked=false;
function chatMins(ms){const m=Math.ceil(ms/60000);return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+' min'}
// Chat block from checked reports (online server): warning 1 = 1 day, 2 = 3 days, 3 = a week, then closed for good. She reads, never writes.
const CHAT_BAN_STEPS=['1 day','3 days','1 week','For good'];
function chatBanNow(){return typeof onlineChatBan==='function'?onlineChatBan():null}
function chatBanLeft(b){if(b.left===Infinity)return 'for good';const h=Math.ceil(b.left/36e5),d=Math.floor(h/24);return d?(h%24?d+'d '+(h%24)+'h':d+(d>1?' days':' day')):chatMins(b.left)}
function chatBanLine(b){return b.left===Infinity?'Chat closed for good':'Chat closed · '+chatBanLeft(b)+' left'}
function chatBanToast(b){toast(b.left===Infinity?'Your chat is closed for good. You can still read it.':'Your chat is closed for '+chatBanLeft(b)+'. You can still read it.')}
function chatBanNotice(b){const k=(globalThis.WOW_NS||'')+'wow-chat-ban-seen';if(String(localStorage.getItem(k))===String(b.lvl))return;localStorage.setItem(k,b.lvl);setTimeout(()=>{if($('#modal').open)return;chatBanShow(b)},200)}
function chatBanShow(b){b=b||chatBanNow();if(!b)return;socialArtVars();const forever=b.left===Infinity;
 howPop(forever?'Chat closed for good':'Chat closed: warning '+Math.min(b.lvl,3)+' of 3',[[socIcon(6),'Reported and checked','The team found rude words or insults in your messages.'],[socIcon(5),'Read only',forever?'You can read the chat, but never write again.':'You can read the chat, but cannot write anywhere for '+chatBanLeft(b)+'.'],[socIcon(1),'Be kind',forever?'Everything else in the game stays open.':'Next warning: '+CHAT_BAN_STEPS[Math.min(b.lvl,3)].toLowerCase()+'.']],'',CHAT_BAN_STEPS.map((t,i)=>[['1st','2nd','3rd','Then'][i],t]));
 $('#modal').classList.add('cb-pop');document.querySelectorAll('#modal .hw-modes span').forEach((e,i)=>e.classList.toggle('on',i===Math.min(b.lvl,4)-1))}
function chatRulesShow(first){socialArtVars();
 howPop('Chat rules',[[socIcon(1),'Be kind','Friendly words only. No insults, no bullying.'],[socIcon(6),'No rude words','The filter stops them. Three in a row pause your chat.'],[socIcon(3),'Stay safe','No phone numbers, e-mails, links or passwords.'],[socIcon(8),'Report or block','Tap ⋯ on a message: report, block or hide.']],'Reports from 3 players a day, or a checked report, close your chat: 1 day, 3 days, a week, then for good. You can still read it. False reports break the rules too.');
 if(first)document.querySelector('#modal .hw-steps')?.insertAdjacentHTML('afterend',`<div class="den-actions"><button class="den-gold" onclick="WonderGear.chatRulesOk(S);save();$('#modal').close()">${denPlain}I agree</button></div>`);
}
function chatMsgMenu(id,t){const f=folk(id);popup(`<h2>${esc(f.name)} <small>AI</small></h2><div class="den-actions cm-acts"><button class="den-gold" onclick="chatReportPick('${id}',${t})">${denPlain}Report</button><button onclick="WonderGear.friendBlock(S,'${id}',true);save();$('#modal').close();chatRefresh();toast('${esc(f.name).replace(/'/g,'')} is blocked: you will not see their messages.')">${denPlain}Block player</button><button onclick="WonderGear.chatHide(S,'${id}:${t}');save();$('#modal').close();chatRefresh()">${denPlain}Hide this message</button></div><p>Report = the team gets it and the player is blocked for you at once. Blocked players are in Friends · Blacklist.</p>`)}
const CHAT_REASONS=[['rude','Rude words'],['harass','Insults or bullying'],['spam','Spam or ads'],['scam','Scam or asks for contacts'],['other','Something else']];
function chatReportPick(id,t){const f=folk(id);popup(`<h2>Report ${esc(f.name)}</h2><div class="soc-list cm-why">${CHAT_REASONS.map(([k,n])=>`<button class="cm-r" onclick="chatReport('${id}',${t},'${k}')">${denPlain}${n}</button>`).join('')}</div>`)}
async function chatReport(id,t,reason){const f=folk(id),line=WonderGear.chatFeed(S,chatTarget()).find(c=>c.from===id&&c.t===t);
 WonderGear.friendBlock(S,id,true);WonderGear.chatHide(S,id+':'+t);save();$('#modal').close();chatRefresh();
 const sent=typeof onlineReport==='function'&&await onlineReport(f.name,reason,line?.text||'');
 toast(sent?'Report sent to the team. '+f.name+' is blocked.':f.name+' is blocked. Reports reach the team on the online test server.')}
function chatSend(){
 const box=document.getElementById('chatText'),text=box?.value||'';
 const ban=chatBanNow();if(ban){chatBanToast(ban);return}
 const left=WonderGear.chatMuteLeft(S);if(left){toast('Chat is paused for '+chatMins(left)+' for rude words.');return}
 if(typeof Profanity!=='undefined'&&Profanity.bad(text)){const r=WonderGear.chatStrike(S);save();if(box)box.value='';if(r.paused){chatRefresh();toast('Too many rude messages: chat is paused for '+chatMins(r.paused)+'.')}else toast('Not sent: rude words are not allowed.'+(r.left===1?' One more and chat pauses.':''));return}
 if(typeof Profanity!=='undefined'&&Profanity.contact(text)){toast(Profanity.contactMsg);return}
 const r=WonderGear.chatSay(S,chatTarget(),text);if(!r){toast(chatChannel==='System'?'Nobody can write in System.':'Write something first.');return}
 if(typeof trailTick==='function')trailTick('chat');if(box)box.value='';chatEmoji=false;save();chatRefresh();chatAsk(r);
}
function chatQuick(text){const ban=chatBanNow();if(ban){chatBanToast(ban);return}const r=WonderGear.chatSay(S,chatTarget(),text);if(r){save();if($('#modal').open)$('#modal').close();chatRefresh();chatAsk(r)}else toast('Nobody can write in System.')}
function chatShortcutsShow(){popup('<h2>Phrases</h2><div class="soc-list">'+chatShortcuts.map(t=>`<button class="soc-row" onclick="chatQuick('${t.replace(/'/g,"\\'")}')">${denPlain}${socIcon(6)}<b>${t}</b></button>`).join('')+'</div>')}
function friendChat(id){chatChannel='Squad';chatWith=id;socialOpen('Chat')}
function friendFlower(id){if(WonderGear.sendFlower(S,id)){save();citySocial();toast('Star Candy sent to '+folk(id).name)}else toast('Already sent today, or no candies left.')}
function friendGiftAll(){const r=WonderGear.giftAll(S);save();citySocial();toast(r.sent||r.got?'Sent '+r.sent+' · received '+r.got+' (+'+r.gold+' gold)':'Everything is sent and received for today.')}
function friendPickFlower(){const v=WonderGear.socialState(S);popup('<h2>Send Star Candy</h2><p>A candy raises friendship (hearts). '+(WonderGear.socialRules.giftsPerDay-v.sent.length)+' free ones left today.</p><div class="soc-list">'+v.friends.map(id=>`<button class="soc-row" ${v.sent.includes(id)?'disabled':''} onclick="friendFlower('${id}');$('#modal').close()">${denPlain}${folkFace(id)}<b>${folk(id).name} <small>AI</small></b><span>${v.sent.includes(id)?'Sent':socIcon(0)}</span></button>`).join('')+'</div>')}
function friendRequests(){const v=WonderGear.socialState(S);popup('<h2>Friend Requests</h2>'+(v.requests.length?'<div class="soc-list">'+v.requests.map(id=>`<div class="soc-row">${folkFace(id)}<b>${folk(id).name} <small>AI · Lv. ${folkLevel(id)}</small></b><button class="den-gold" onclick="friendReply('${id}',true)">${denPlain}Accept</button><button onclick="friendReply('${id}',false)">${denPlain}Decline</button></div>`).join('')+'</div>':'<p>No requests right now.</p>'))}
function friendReply(id,yes){WonderGear.friendAnswer(S,id,yes);save();citySocial();friendRequests()}
function friendSuggest(){const v=WonderGear.socialState(S),list=WonderGear.socialFolk.filter(f=>!v.friends.includes(f.id)&&!v.blocked.includes(f.id));popup('<h2>Add Friends</h2><p>Adventurers you have met. They are AI companions of this world.</p>'+(list.length?'<div class="soc-list">'+list.map(f=>`<div class="soc-row">${folkFace(f.id)}<b>${f.name} <small>AI · Lv. ${folkLevel(f.id)}</small></b><button class="den-gold" onclick="friendNew('${f.id}')">${denPlain}Add</button></div>`).join('')+'</div>':'<p>Everyone is already your friend.</p>'))}
function friendNew(id){if(WonderGear.friendAdd(S,id)){save();citySocial();friendSuggest();toast(folk(id).name+' is now your friend')}}
function friendManage(id){popup(`<h2>${folk(id).name} <small>AI</small></h2><p>Lv. ${folkLevel(id)} · ${folkStatus(id).text}</p><div class="den-actions"><button class="den-gold" onclick="$('#modal').close();friendChat('${id}')">${denPlain}Chat</button><button onclick="friendBan('${id}',true)">${denPlain}Blacklist</button></div>`)}
function friendBan(id,on){WonderGear.friendBlock(S,id,on);save();$('#modal').close();citySocial();toast(on?folk(id).name+' is on the blacklist':folk(id).name+' removed from the blacklist')}
// Letters in older saves are signed "Kiki" (a name copied from the reference); they show our own senders.
function mailFrom(m){return ['Kiki','System','Sky Garden Keeper','Wingpost Courier'].includes(m.from)?'Sky Garden Post':m.from}
function mailOpen(id){mailPick=id;if(WonderGear.mailRead(S,id))save();citySocial()}
function mailCheck(id){mailChecked=mailChecked.includes(id)?mailChecked.filter(x=>x!==id):[...mailChecked,id];citySocial()}
function mailAll(kind){const ids=WonderGear.socialState(S).mail.filter(m=>m.kind===kind).map(m=>m.id);mailChecked=ids.every(id=>mailChecked.includes(id))?[]:ids;citySocial()}
function mailTake(kind){
 const v=WonderGear.socialState(S),ids=mailChecked.length?mailChecked:v.mail.filter(m=>m.kind===kind&&(m.id===mailPick||!mailPick)&&!m.claimed).map(m=>m.id);
 const r=WonderGear.mailClaim(S,ids);if(!r.n){toast('Nothing to claim.');return}
 // No "Items Obtained" window to dismiss (user: "open them and put everything in the bag, no confirmation").
 save();mailChecked=[];citySocial();const k=Object.values(r.got).reduce((a,b)=>a+b,0);toast(r.n+(r.n>1?' letters':' letter')+' claimed'+(k?' · '+k+' item'+(k>1?'s':'')+' sent to the bag':''));
}
function mailDrop(){const n=WonderGear.mailDelete(S,mailChecked);mailChecked=[];if(!n){toast('Claim the items first; only claimed letters can be deleted.');return}save();mailPick=null;citySocial();toast(n+' deleted')}
function citySocial(){
 const r=WonderGear;if(r.socialTick(S))save();const v=r.socialState(S),due=socialDue();socialArtVars();bagArtVars();
 socialStop();chatStop();const chatNow=!['Friends','Mail','Notes'].includes(socialPage);if(chatNow)socialPage='Friends';/* the chat is one and the same window everywhere: here too it only slides up */
 const dot=n=>n?'<i class="soc-dot">'+n+'</i>':'';
 const nav=`<div class="satchel-nav well-nav soc-nav"><button data-back aria-label="Back to city" onclick="socialStop();chatStop();go('home')">‹</button>${[['Chat',6,'Chat',0],['Friends',7,'Friends',due.requests],['Mail',3,'Mail',due.mail],['Notes',5,'Thanks',due.notes]].map(([p,i,label,n])=>`<button ${p===socialPage?'aria-current="page"':''} onclick="socialOpen('${p}')">${denPlain}${socIcon(i)}${label}${dot(n)}</button>`).join('')}</div>`;
 let body='';
 if(socialPage==='Friends'){
  const list=friendTab==='Blacklist'?v.blocked:friendTab==='Recent Contacts'?v.recent.filter(id=>!v.blocked.includes(id)):v.friends;
  const card=id=>{const st=folkStatus(id),black=friendTab==='Blacklist';return `<div class="soc-card">${folkFace(id)}<div><b>${folk(id).name} <small>AI</small> <em class="${st.on?'on':''}">${st.text}</em></b><span>Lv. ${folkLevel(id)}</span><span class="soc-hearts">${hearts(id)}</span></div>${black?`<button class="den-gold" onclick="friendBan('${id}',false)">${denPlain}Remove</button>`:`<button class="soc-round" aria-label="Send a Star Candy" onclick="friendFlower('${id}')" ${v.sent.includes(id)?'disabled':''}>${denPlain}${socIcon(0)}</button><button class="soc-round" aria-label="Chat" onclick="friendChat('${id}')">${denPlain}${socIcon(6)}</button><button class="soc-round soc-more" aria-label="More" onclick="friendManage('${id}')">${denPlain}⋯</button>`}</div>`};
  body=`<div class="soc-banner" style="background-image:url('${artPath('comp-social-banner')}')"><strong>Friends</strong><p>Giftable: <b>${r.socialRules.giftsPerDay-v.sent.length}/${r.socialRules.giftsPerDay}</b></p><p>Receivable: <b>${Math.max(0,Math.min(r.socialRules.giftsPerDay,v.friends.length)-v.got)}/${r.socialRules.giftsPerDay}</b></p><span class="soc-count">${v.friends.length}/${r.socialRules.friendsMax}</span></div>
  <div class="satchel-scroll soc-scroll">${(typeof nbFriendRows==='function'?nbFriendRows(friendTab):'')+list.map(card).join('')||'<p class="soc-empty">Nobody here yet.</p>'}</div>
  <div class="soc-actions">${[['Management',8,"toast('Tap ⋯ on a friend to chat or blacklist.')"],['Send Candy',0,'friendPickFlower()'],['Apply',2,'friendRequests()',due.requests],['Add',1,'friendSuggest()'],['Gift All',7,'friendGiftAll()']].map(([n,i,a,c])=>`<button onclick="${a}">${denPlain}${socIcon(i)}${n}${dot(c||0)}</button>`).join('')}</div>
  <div class="soc-tabs">${['Recent Contacts','Friends','Blacklist'].map(t=>`<button aria-pressed="${t===friendTab}" onclick="friendTab='${t}';citySocial()">${denPlain}${t}</button>`).join('')}</div>`;
 }else{
  const kind=socialPage==='Mail'?'mail':'note',list=v.mail.filter(m=>m.kind===kind);
  if(!list.some(m=>m.id===mailPick))mailPick=list[0]?.id??null;
  const m=list.find(x=>x.id===mailPick),stamp=t=>new Date(t).toISOString().slice(2,19).replace('T',' ');
  const letter=m?`<div class="soc-letter">${m.kind==='note'?'':`<h3>${esc(m.title)}</h3>`}<p>${m.kind==='note'?'A note for you:':'Dear '+esc(heroNm())+','}</p><p>${esc(m.text)}</p><em>${esc(mailFrom(m))}${m.kind==='note'?' <small>AI</small>':''}</em><div class="soc-items">${/^Title earned:/.test(m.title)?`<button class="soc-title-go" onclick="go('titles')">${denPlain}Open Titles</button>`:Object.keys(m.items).length?cloudItems(m.items):'<small>No items</small>'}${m.claimed&&Object.keys(m.items).length?'<i class="soc-claimed">Claimed ✓</i>':''}</div></div>`:`<div class="soc-letter"><p class="soc-empty">${kind==='mail'?'No mail.':'No thank-you notes yet.'}</p></div>`;
  body=`<div class="satchel-top"><strong>${kind==='mail'?'Mail':'Thanks'}</strong></div>${letter}
  <div class="satchel-scroll soc-scroll">${list.map(x=>`<div class="soc-mail ${x.id===mailPick?'on':''} ${x.read?'':'new'}" onclick="mailOpen(${x.id})">${socIcon(kind==='mail'?(x.claimed?4:3):5)}<div><b>${kind==='mail'?esc(x.title):esc(x.from)+' <small>AI</small>'}</b><small>${stamp(x.t)}</small></div>${x.claimed?'':'<i class="soc-dot">!</i>'}<button class="soc-check" aria-pressed="${mailChecked.includes(x.id)}" onclick="event.stopPropagation();mailCheck(${x.id})">${denPlain}</button></div>`).join('')}</div>
  <div class="soc-mailbar"><button class="soc-del" onclick="mailDrop()">${denPlain}Delete</button><div class="soc-all"><button class="soc-check" aria-pressed="${list.length&&list.every(x=>mailChecked.includes(x.id))}" onclick="mailAll('${kind}')">${denPlain}</button><span onclick="mailAll('${kind}')">Select All <b>${list.length}/${r.socialRules.mailMax}</b></span></div><button class="den-gold" onclick="mailTake('${kind}')">${denPlain}Claim</button></div>`;
 }
 $('#main').innerHTML=`<section class="satchel soc soc-p-${socialPage.toLowerCase()}">${body}${nav}</section>`;
 if(chatNow)chatSheetOpen();
}
// The strip on the home screen: the latest two World lines; tap it for the chat, the bubble for friends and mail.
function homeChat(){
 if(WonderGear.socialTick(S))save();socialArtVars();const due=socialDue(),n=due.mail+due.notes+due.requests;
 const lines=WonderGear.chatFeed(S,'Globe',Date.now(),2).map(c=>`<div><small>Globe</small> ${c.kind==='sys'?'✦ '+esc(c.text):(c.from==='me'?esc(heroNm()):esc(folk(c.from)?.name||'Adventurer'))+': '+esc(c.text)}</div>`).join('');
 return `<div class="city-chat" role="button" tabindex="0" onclick="chatSheetOpen()">${lines}<button class="city-social" aria-label="Friends and mail" onclick="event.stopPropagation();socialOpen(${due.mail?"'Mail'":due.notes?"'Notes'":"'Friends'"})">${denPlain}${socIcon(6)}${n?'<i class="soc-dot">'+n+'</i>':''}</button></div>`;
}

// ---- Guild room (rules: WonderGear.guild*). Without a guild: a list of AI guilds to join and Found a Guild. --------
let guildPage='Castle',guildTab='Info',guildCrestPick=0,guildPick='attack';
function guildArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--gld-icons'))return;root.style.setProperty('--gld-icons','url("'+artPath('comp-guild-icons')+'")')}
// 0 crest, 1 check-in, 2 gold, 3 prisms, 4 boss, 5 guild coin, 6 blessings, 7 shop
const gldIcon=n=>'<i class="gld-ico" style="background-position:'+(n%4)/3*100+'% '+Math.floor(n/4)*100+'%"></i>';
const gldCrest=c=>'<i class="gld-ico gld-crest" style="background-position:0% 0%;filter:hue-rotate('+[0,110,210,300][c]+'deg)"></i>';
const guildBossArt='guardian-t21';
const gldPower=n=>n>=1e12?(n/1e12).toFixed(2).replace(/\.?0+$/,'')+'T':n>=1e9?(n/1e9).toFixed(2).replace(/\.?0+$/,'')+'B':n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e4?Math.round(n/1e3)+'K':fmt(n);
function guildGo(page,tab){guildPage=page;if(tab)guildTab=tab;if(screen==='cityGuild')cityGuild();else go('cityGuild')}
function guildJoinPick(id){if(WonderGear.guildJoin(S,id)){WonderGear.socialNote(S,'Joined the guild '+S.guild.name+'.');save();guildPage='Castle';guildTab='Info';cityGuild()}}
// Guild pop-ups are light cards (bw-pop sk-pop + gld-pop, CSS "Guild rooms, light look").
function gldPop(html){popup(html);$('#modal').classList.add('bw-pop','sk-pop','gld-pop')}
function guildFound(){
 gldPop(`<h2>Found a Guild</h2><p>Costs ${fmt(WonderGear.guildRules.createGold)} gold. Your first three friends join you.</p><input id="guildName" maxlength="16" placeholder="Guild name (3–16 letters)" class="gld-name"><div class="gld-crests">${[0,1,2,3].map(c=>`<button aria-pressed="${c===guildCrestPick}" onclick="guildCrestPick=${c};this.parentNode.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===${c}))">${denPlain}${gldCrest(c)}</button>`).join('')}</div><div class="den-actions"><button class="den-gold" onclick="guildFoundNow()">${denPlain}Found · ${fmt(WonderGear.guildRules.createGold)} gold</button></div>`);
}
function guildFoundNow(){
 const name=document.getElementById('guildName')?.value||'';
 if(typeof Profanity!=='undefined'&&Profanity.bad(name)){toast('This guild name is not allowed. Choose another one.');return}
 if(!WonderGear.guildCreate(S,name,guildCrestPick)){toast(S.gold<WonderGear.guildRules.createGold?'Not enough gold.':'Name: 3–16 letters or numbers.');return}
 WonderGear.socialNote(S,'Founded the guild '+S.guild.name+'.');save();$('#modal').close();guildPage='Castle';guildTab='Info';cityGuild();toast('Guild founded!');
}
function guildLeaveAsk(){const g=S.guild,own=g.id==='own'&&g.role===0,name=esc(g.name);
 const lost=powerWithout({guild:undefined}),war=S.gwar?.merit||0;
 sureAsk(own?'Disband '+name+'?':'Leave '+name+'?',[['lose',`Academy levels, guild coins (${fmt(g.coins||0)}) and contribution (${fmt(g.contrib||0)}).${surePower(lost)}`],
  own?['lose','The whole guild for good: its level, fund, warehouse and what you built in the castle.']:['lose','The castle and what you built there stay with the guild.'],['lose',(own?'':'Gear you gave to the Guild Warehouse stays there. ')+(war?`This week's Guild War merit (${fmt(war)}).`:'')],
  ['keep','Everything on your hero. Prisms from open auction bids come back.'],['know','No waiting: you can join another guild at once.'+(!own&&g.role===0?' '+folk(g.members[0]).name+' (AI) becomes Guild Master.':'')]],own?'Disband':'Leave',()=>guildLeaveNow(own?1:0),{no:own?'Keep it':'Stay'})}
function guildLeaveNow(dis){const name=S.guild.name;WonderGear.guildLeave(S);WonderGear.socialNote(S,(dis?'Disbanded the guild ':'Left the guild ')+name+'.');save();$('#modal').close();cityGuild()}
const gldClock=ms=>{const t=Math.ceil(ms/1000);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
function guildClaimNow(){if(WonderGear.guildClaimLead(S)){WonderGear.socialNote(S,'Became Guild Master of '+S.guild.name+'.');save();cityGuild();toast('You are the Guild Master now.')}}
setInterval(()=>{const el=document.querySelector('[data-gvac]');if(!el)return;const left=+el.dataset.gvac-Date.now();if(left<=0){if(screen==='cityGuild')cityGuild()}else el.textContent=gldClock(left)},1000);
function guildSignNow(){if(WonderGear.guildSign(S)){save();cityGuild();toast('Signed in: +'+WonderGear.guildRules.signFund+' guild fund')}else toast('Already signed in today.')}
function guildGive(kind){if(WonderGear.guildDonate(S,kind)){save();cityGuild();toast('Thank you for the donation!')}else toast(kind==='gold'?'No gold donations left today, or not enough gold.':'Already donated prisms today, or not enough prisms.')}
function guildUpPop(){
 const r=WonderGear,g=r.guildState(S),R=r.guildRules,max=g.lv>=R.maxLevel,cost=r.guildUpFund(g.lv),can=g.role<=1;
 gldPop(`<h2>Guild Level ${g.lv}${max?'':' → '+(g.lv+1)}</h2>${max?'<p>The guild has reached the highest level.</p>':`<p>Members: ${r.guildCap(g.lv)} → <b>${r.guildCap(g.lv+1)}</b><br>Academy cap: Lv. ${r.guildAcademyCap(g.lv)} → <b>${r.guildAcademyCap(g.lv+1)}</b></p><p>Guild fund: <b>${fmt(g.fund)} / ${fmt(cost)}</b></p>
 ${can?`<div class="den-actions"><button class="den-gold" ${g.fund>=cost?'':'disabled'} onclick="guildUpNow()">${denPlain}Upgrade</button></div>`:'<p>Only the leader or an elder can upgrade. The AI leader upgrades as soon as the fund is full.</p>'}`}`);
}
function guildUpNow(){if(WonderGear.guildUpgrade(S)){save();$('#modal').close();cityGuild();toast('Guild level '+S.guild.lv+'!')}}
function guildEditPop(kind){
 const g=WonderGear.guildState(S),R=WonderGear.guildRules,max=kind==='note'?R.noteMax:R.speakerMax;
 gldPop(`<h2>${kind==='note'?'Guild Announcement':'Edit Speaker'}</h2><p>${kind==='note'?'Every member sees it on the Info page.':'The line members see when someone signs in.'}</p><textarea id="guildText" maxlength="${max}" class="gld-name" rows="3">${esc(g[kind])}</textarea><div class="den-actions"><button class="den-gold" onclick="guildEditNow('${kind}')">${denPlain}Save</button></div>`);
}
function guildEditNow(kind){const t=document.getElementById('guildText')?.value||'';if(typeof Profanity!=='undefined'&&Profanity.bad(t)){toast(Profanity.msg);return}if((kind==='note'?WonderGear.guildNote:WonderGear.guildSpeaker)(S,t)){save();$('#modal').close();cityGuild()}else toast('Write a few words first.')}
function guildBoxNow(i){const items=WonderGear.guildBoxClaim(S,i);if(!items){const b=WonderGear.guildActivity(S).boxes[i];toast(b.claimed?'Already opened today.':'Needs '+b.at+' sign-in activity.');return}save();cityGuild();bagArtVars();gldPop('<h2>Sign-in Chest</h2><div class="bag-gains">'+cloudItems(items)+'</div>')}
function guildEnvOpen(id){
 const r=WonderGear,e=r.guildEnvelopes(S).find(x=>x.id===id);if(!e)return;
 if(!e.claimed&&!e.own){const got=r.guildEnvClaim(S,id);if(got){save();cityGuild();e.takers.push({id:'me',amount:got.amount});e.claimed=true;e.best=[...e.takers].sort((a,b)=>b.amount-a.amount)[0].id}}
 const unit=e.kind==='gold'?uiIcon('gold'):e.kind==='pearls'||e.kind==='wishes'?uiIcon('pearl'):gldIcon(3),who=t=>t.id==='me'?esc(heroNm()):folk(t.id).name+' <small>AI</small>';
 const sender=e.from==='me'?esc(heroNm()):folk(e.from).name+' <small>AI</small>';
 gldPop(`<div class="gld-env-pop"><div class="gld-env big"><i></i></div><h2>${sender}</h2><p>“${esc(e.note)}”</p>${e.claimed&&!e.own?`<p class="gld-env-got">You received <b>${unit} ${e.takers.find(t=>t.id==='me').amount}</b> ${e.kind}</p>`:''}
 <h3>Check Others' Luck · ${e.takers.length}/${e.shares}</h3><div class="gld-board">${e.takers.map(t=>`<div class="${t.id==='me'?'me':''}"><b>${t.id===e.best?'★':''}</b><span>${who(t)}</span><em>${unit} ${t.amount}</em></div>`).join('')}</div></div>`);
}
function guildEnvRecords(){
 const r=WonderGear,list=r.guildEnvelopes(S),mine=list.filter(e=>e.claimed&&!e.own),sent=list.filter(e=>e.own);
 gldPop(`<h2>Surprise Bag Records</h2><div class="gld-board">${mine.map(e=>`<div><b>⬇</b><span>From ${folk(e.from).name} <small>AI</small></span><em>${e.takers.find(t=>t.id==='me').amount} ${e.kind}</em></div>`).join('')}${sent.map(e=>`<div class="me"><b>⬆</b><span>You sent a Surprise Bag</span><em>${e.total} prisms</em></div>`).join('')||''}${mine.length+sent.length?'':'<p>No bags opened or sent today.</p>'}</div>`);
}
function guildEnvSendAsk(){const R=WonderGear.guildRules,g=WonderGear.guildState(S);gldPop(`<h2>Send Surprise Bag</h2><p>${R.envCost} prisms shared out among ${R.envShares} guild members. You gain +${R.envGain} contribution and the guild fund +${R.envCost}.</p><p>Sent today: ${g.envSent}/${R.envSendMax}</p><div class="den-actions"><button class="den-gold" ${g.envSent<R.envSendMax&&S.scales>=R.envCost?'':'disabled'} onclick="guildEnvSendNow()">${denPlain}Send · ${R.envCost} prisms</button></div>`)}
function guildEnvSendNow(){if(WonderGear.guildEnvSend(S)){save();$('#modal').close();cityGuild();toast('Surprise Bag sent!')}else toast('Not enough prisms, or three bags sent today.')}
function guildStrike(){
 const dmg=WonderGear.guildHit(S);if(dmg===null){toast(WonderGear.guildState(S).reserved?'No challenges left today, or the beast is down.':'Book the beast first.');return}
 save();cityGuild();const stage=document.querySelector('.gld-boss-art');if(stage?.insertAdjacentHTML){stage.classList.add('hit');stage.insertAdjacentHTML('beforeend',`<b class="gld-dmg">-${fmt(dmg)}</b>`)}
}
function guildReserveNow(){if(WonderGear.guildReserve(S)){save();cityGuild();toast('The Guild Beast is booked for today!')}else toast('Only the leader books the beast, for '+WonderGear.guildRules.reserveFund+' guild fund.')}
function guildClaimBoss(){
 const r=WonderGear.guildBossClaim(S);if(!r)return;if(r.extra){save();cityGuild();bagArtVars();resultShow({win:true,title:r.levels[r.levels.length-1]+' Beast beaten!',kicker:'Guild Beast · won together',stars:null,body:`<div class="bag-gains"><span class="bag-gain" style="--rarity:#ffcf5a">${gldIcon(5)}<b>+${r.coins}</b><small>Guild coins</small></span>${cloudItems(r.items)}</div>`,buttons:[['Collect','gold','']]});return}
 const R=WonderGear.guildRules,xp=gain(0,0,Math.round(R.bossXp+R.bossXpPerLv*level())).xp;save();cityGuild();bagArtVars();const q=WonderGear.gearRanks[r.quality];
 gldPop('<h2>'+(r.levels.length?r.levels[r.levels.length-1]+' Beast Defeated':'Guild Beast Defeated')+'</h2><p>Won together. Everyone who struck it gets the same reward.</p><div class="bag-gains"><span class="bag-gain" style="--rarity:#ffcf5a">'+gldIcon(5)+'<b>+'+r.coins+'</b><small>Guild coins</small></span><span class="bag-gain" style="--rarity:#b9a2ff">✦<b>+'+xpFmt(xp)+'</b><small>EXP</small></span>'+cloudItems(r.items)+'</div>'+(r.gear?'<p>Divine Beast Drop: <b style="color:'+q.color+'">'+q.name+' '+WonderGear.catalog[r.gear.template].name+'</b> (T'+WonderGear.catalog[r.gear.template].tier+') is in the bag.</p>':'<p>The bag is full: the piece became enhancement stones.</p>'));
}
function guildBeastRules(){const R=WonderGear.guildRules;howPop('Guild Beast',[[howPic(guildBossArt),'One beast a day','Of the tier you have reached.'],[(guildArtVars(),gldIcon(4).replace('style="','style="width:56px;')),R.bossHits+' challenges each','The whole guild brings it down.'],[uiIcon('gift'),'Same reward for all','Strike once and it is yours, with hero EXP.'],[`<img class="hw-img" src="${artPath('garden-d-feast')}" alt="">`,'It rises again','Calm, Fierce, Ancient: more gifts. A full Guild Feast helps.']],'Your own guild books it for '+fmt(R.reserveFund)+' fund · resets 00:00 UTC.')}
function guildBeastPreview(){
 const r=WonderGear,t=r.guildBeastTier(S);bagArtVars();
 gldPop(`<h2>Reward Preview</h2><div class="gld-board gld-prev">${r.guildBossRank.map(x=>{const q=r.gearRanks[x.rank];return `<div><b>All</b><span><i style="color:${q.color}">T${t} ${q.name} gear</i> · ${Object.entries(x.items).map(([id,n])=>r.bagItemById[id].name+' ×'+n).join(', ')} · ${r.guildRules.bossCoins} coins</span></div>`}).join('')}${r.guildBeastLevels.slice(1).map(x=>`<div><b>${x.name}</b><span>${Object.entries(x.items).map(([id,n])=>r.bagItemById[id].name+' ×'+n).join(', ')} · ${x.coins} coins</span></div>`).join('')}</div><p>Everyone who struck once gets every level the guild reaches.</p>`);
}
function guildBuyNow(id){if(WonderGear.guildBuy(S,id)){save();cityGuild();toast(WonderGear.bagItemById[id].name+' sent to the bag')}else{const w=WonderGear.guildShop.find(x=>x.id===id),g=WonderGear.guildState(S);toast(!w||!g?'Join a guild first.':g.lv<w.lv?'Opens at guild Lv. '+w.lv+'.':(g.bought[id]||0)>=w.limit?'Sold out. New stock on Monday.':'Needs '+fmt(w.price-g.coins)+' more guild coins.')}}
function guildLearnNow(){if(WonderGear.guildLearn(S,guildPick)){save();cityGuild()}else toast('Not enough contribution, or the guild level caps this stat.')}
function guildAcademyValue(a,n){const v=Math.round(n*a.step*100)/100;return '+'+fmt(v)+(WonderGear.percentKeys.has(a.key)?'%':'')}
// Bottom bar of the guild room; Guild War (guildwar.js) draws it too.
function guildNav(){return `<div class="satchel-nav well-nav gld-nav"><button data-back aria-label="Back to the castle" onclick="guildGo('Castle')">‹</button>${[['Info','Info',0],['Academy','Academy',6],['Beast','Guild Beast',4],['War','Guild War',-1],['Auction','Auction',-2],['Warehouse','Warehouse',-3],['Shop','Shop',7]].map(([p,n,i])=>`<button ${p===guildPage?'aria-current="page"':''} onclick="guildGo('${p}')">${denPlain}${i===-1?`<img class="gld-ico gw-navico" src="${artPath('gwar-keep')}" alt="">`:i===-2?`<span class="gld-ico ga-navico">${bagIcon('chest3')}</span>`:i===-3?`<span class="gld-ico ga-navico gv-navico">${bagIcon('gearbox')}</span>`:gldIcon(i)}${n}${p==='War'&&typeof GuildWar!=='undefined'&&GuildWar.due(S)||p==='Auction'&&typeof GuildAuction!=='undefined'&&GuildAuction.due(S)?'<i class="gld-dot gw-dot"></i>':''}</button>`).join('')}<button class="gld-quests" onclick="gqTab='daily';go('guildQuests')">${denPlain}<span class="gld-ico ga-navico">${wico('quest')}</span>Quests${typeof GuildQuests!=='undefined'&&GuildQuests.due(S)?'<i class="gld-dot"></i>':''}</button></div>`}
function cityGuild(){
 if(S.guild&&WonderGear.guildVisit(S))save();
 const r=WonderGear,g=r.guildState(S),R=r.guildRules;guildArtVars();bagArtVars();
 const wallet=g?sumChip(gldIcon(5),g.coins,'Guild coins')+sumChip(gldIcon(1),g.contrib,'Contribution'):sumChip(uiIcon('gold'),S.gold,'Gold');
 if(!g){
  const rows=r.guildList.map(t=>{const lv=r.guildLevel(t.exp).lv;return `<div class="gld-row">${gldCrest(t.crest)}<div><b>${t.name}</b><small>Lv. ${lv} · ${t.members.length+1}/${r.guildCap(lv)} members · AI guild${t.away?'<br><b style="color:#b06a00">Guild Master away: the seat is free</b>':''}</small></div><button class="den-gold" onclick="guildJoinPick('${t.id}')">${denPlain}Join</button></div>`}).join('');
  $('#main').innerHTML=`<section class="satchel gld gld-p-join" style="background-image:url('${artPath('comp-guild-hall')}')"><div class="satchel-top"><strong>Guild</strong>${wallet}</div>
  <div class="gld-card"><h2>Join a Guild</h2><p>Guild members sign in, donate, study at the Academy and fight the Guild Beast together. Everyone else here is an AI adventurer.</p>${rows}<button class="den-gold gld-found" onclick="guildFound()">${denPlain}${gldCrest(guildCrestPick)}Found a Guild</button></div>
  <div class="satchel-nav well-nav gld-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button></div></section>`;
  return;
 }
 if(guildPage==='Castle'&&typeof showGuildYard==='function')return showGuildYard();
 if(guildPage==='Journey'&&typeof showCaravan==='function')return showCaravan();
 if(guildPage==='War'&&typeof guildWarRoom==='function')return guildWarRoom();
 if(guildPage==='Auction'&&typeof guildAuctionRoom==='function')return guildAuctionRoom();
 if(guildPage==='Warehouse'&&typeof guildVaultRoom==='function')return guildVaultRoom();
 if(!['Info','Academy','Beast','Shop'].includes(guildPage))guildPage='Info';
 if(!['Info','Member','Ranking','Envelope'].includes(guildTab))guildTab='Info';
 const vacIn=r.guildClaimIn(S),vac=vacIn!==null,leader=g.role===0?esc(heroNm()):vac?'No active Guild Master':folk(g.members[0]).name+' <small>AI</small>',cap=r.guildCap(g.lv);
 let body='',tabs='';
 if(guildPage==='Info'){
  tabs=`<div class="gld-tabs">${[['Info','Info'],['Member','Member'],['Ranking','Ranking'],['Envelope','Red Envelope']].map(([k,n])=>`<button ${k===guildTab?'aria-current="page"':''} onclick="guildGo('Info','${k}')">${denPlain}${n}${k==='Envelope'&&r.guildEnvelopes(S).some(e=>!e.claimed&&!e.own)?'<i class="gld-dot"></i>':''}</button>`).join('')}</div>`;
  if(guildTab==='Info'){
   const act=r.guildActivity(S),up=g.lv<R.maxLevel?r.guildUpFund(g.lv):0;
   const box=(b,i)=>`<button class="gld-box ${b.claimed?'open':b.ready?'ready':''}" onclick="guildBoxNow(${i})">${denPlain}${bagIcon(i?'chest2':'chest1')}<small>${b.claimed?'✓':b.at}</small></button>`;
   const card=(name,val,icon)=>`<div class="gi-card">${icon}<small>${name}</small><b>${val}</b></div>`;
   body=`<div class="gi-body"><div class="gi-stage"><div class="gi-banner">${gldCrest(g.crest)}<b>${esc(g.name)}</b></div>
    <div class="gi-sign"><button class="gi-signbtn ${g.signed?'done':''}" onclick="guildSignNow()">${denPlain}${gldIcon(1)}<b>${g.signed?'Signed':'Sign-in'}</b></button><i class="gld-bar"><u style="width:${Math.min(100,act.points/r.guildSignBoxes[1].at*100)}%"></u><em>${act.points}</em></i>${act.boxes.map(box).join('')}</div></div>
    <div class="gi-panel"><div class="gi-lead"><span>${warIcon(7)}<b>${leader}</b></span><button class="gi-up" onclick="guildUpPop()">${denPlain}Guild Level: <b>${g.lv}</b>${g.lv<R.maxLevel?'<i>↑</i>':''}</button></div>
    ${vac?`<div class="gi-vac"><span>${wico('crown')} The Guild Master has been away for ${R.awayDays}+ days. The seat is free.</span>${vacIn?`<button disabled>${denPlain}Take the lead in <b data-gvac="${Date.now()+vacIn}">${gldClock(vacIn)}</b></button>`:`<button class="den-gold" onclick="guildClaimNow()">${denPlain}Become Guild Master</button>`}</div>`:''}
    ${typeof gatherBanner==='function'?`<div class="gi-extra">${gatherBanner()}${typeof allyHelpButton==='function'?allyHelpButton():''}${typeof glfButtons==='function'?glfButtons():''}</div>`:''}
    <div class="gi-note"><h3>Guild Announcement${g.role<=1?`<button class="gi-edit" onclick="guildEditPop('note')">${denPlain}✎</button>`:''}</h3><p>${esc(g.note)}</p></div>
    <div class="gi-cards">${card('Guild Fund',fmt(g.fund),gldIcon(2))}${card('Guild Members',(g.members.length+1)+'/'+cap,gldIcon(1))}${card('Guild Power',gldPower(r.guildPower(S)),gldIcon(4))}${card('Upgrade Funds',up?gldPower(g.fund)+'/'+gldPower(up):'Max',gldIcon(0))}</div>
    <div class="gi-speak"><span>${wico('horn')}</span><p>${esc(g.speaker)}</p>${g.role<=1?`<button onclick="guildEditPop('speaker')">${denPlain}Edit Speaker</button>`:''}</div>
    <div class="gi-give"><button onclick="guildGive('gold')" ${g.gold<R.goldTimes&&S.gold>=R.goldDonate?'':'disabled'}>${denPlain}${gldIcon(2)}Donate ${fmt(R.goldDonate)} gold <small>${R.goldTimes-g.gold}/${R.goldTimes}</small></button><button onclick="guildGive('gems')" ${g.gems<R.gemTimes&&S.scales>=R.gemDonate?'':'disabled'}>${denPlain}${gldIcon(3)}Donate ${R.gemDonate} prisms <small>${R.gemTimes-g.gems}/${R.gemTimes}</small></button></div>
    <p class="gld-foot"><button class="gld-leave" onclick="guildLeaveAsk()">${denPlain}${g.id==='own'&&g.role===0?'Disband guild':'Leave guild'}</button>Guild chat: Home → chat → Guild</p></div></div>`;
  }else if(guildTab==='Member'){
   const today=id=>[...(g.id+id+g.day)].reduce((h,c)=>(h*31+c.charCodeAt(0))%997,7)%120;
   const rows=[{id:'me',role:g.role},...g.members.map((id,i)=>({id,role:g.role===0||vac&&g.id==='own'?(i===0?1:2):(i===0?0:i===1?1:2)}))].map(m=>m.id==='me'
    ?`<div class="gld-row me">${portrait('reina')}<div><b>${esc(heroNm())}</b><small>Lv. ${level()} · ${r.guildRoles[m.role]} · Power ${gldPower(stats().power)} · Online</small></div><em>${g.contrib}</em></div>`
    :`<div class="gld-row">${folkFace(m.id)}<div><b>${folk(m.id).name} <small>AI</small></b><small>Lv. ${folkLevel(m.id)} · ${r.guildRoles[m.role]} · Power ${gldPower(r.guildFolkPower(m.id,g.lv))} · ${m.role===0&&vac?'Away '+(r.guildList.find(t=>t.id===g.id)?.away||R.awayDays)+'+ days':folkStatus(m.id).text}</small></div><em>${today(m.id)}</em></div>`).join('');
   body=`<div class="gld-card"><h2>Members <small>${g.members.length+1}/${cap}</small></h2><p class="gld-cols"><span>Member</span><span>Contribution today</span></p>${rows}</div>`;
  }else if(guildTab==='Ranking'){
   body=`<div class="gld-card"><h2>Guild Ranking <small>by Guild Power</small></h2>${r.guildRanking(S).map(x=>`<div class="gld-row gld-rank ${x.mine?'me':''}"><b class="gld-no">${x.rank}</b>${gldCrest(x.crest)}<div><b>${esc(x.name)}${x.mine?'':' <small>AI</small>'}</b><small>Lv. ${x.lv} · ${x.members} members</small></div><em>${gldPower(x.power)}</em></div>`).join('')}</div>`;
  }else{
   const envs=r.guildEnvelopes(S);
   body=`<div class="gld-card gld-envs"><h2>Red Envelope<button class="gi-rec" onclick="guildEnvRecords()">${denPlain}Surprise Bag Records</button></h2><div class="gld-env-grid">${envs.map(e=>{const from=e.from==='me'?esc(heroNm()):folk(e.from).name;
    return `<button class="gld-envc ${e.claimed?'claimed':''}" onclick="guildEnvOpen('${e.id}')">${denPlain}<div class="gld-env"><i></i></div><b>${from}${e.from==='me'?'':' <small>AI</small>'}</b><small>“${esc(e.note)}”</small><em>${e.own?'Sent by you':e.claimed?'Claimed · Check Others\' Luck':'Open · '+e.left+' left'}</em></button>`}).join('')}</div>
    <button class="den-gold gld-found" onclick="guildEnvSendAsk()">${denPlain}${gldIcon(3)}Send Surprise Bag</button></div>`;
  }
 }else if(guildPage==='Academy'){
  const acCap=r.guildAcademyCap(g.lv),a=r.guildAcademy.find(x=>x.key===guildPick)||r.guildAcademy[0],lv=g.academy[a.key]||0,cost=r.guildAcademyCost(lv),top=lv>=acCap;
  body=`<div class="gld-card gld-acad"><h2>Guild Academy <small>Cap Lv. ${acCap} at guild Lv. ${g.lv}</small></h2><div class="gld-acgrid">${r.guildAcademy.map(x=>`<button class="${x.key===a.key?'on':''}" onclick="guildPick='${x.key}';cityGuild()">${denPlain}${statIcon(x.key,'gld-stat')}<b>${x.name}</b><small>Lv.${g.academy[x.key]||0}</small></button>`).join('')}</div></div>
  <div class="gld-acdetail">${statIcon(a.key,'gld-stat')}<div><b>${a.name} Lv.${lv}</b><small>Basic ${a.name} ${guildAcademyValue(a,lv)}</small><small>${top?'Raise the guild level to study further':'Next Level: '+guildAcademyValue(a,lv+1)}</small></div><div class="gld-accost"><span>${gldIcon(1)}<b class="${g.contrib>=cost?'':'low'}">${gldPower(g.contrib)}</b>/${gldPower(cost)}</span>${!top&&g.contrib<cost?`<button class="den-gold" onclick="guildGo('Info','Info')">${denPlain}Donate</button>`:`<button class="den-gold" ${top?'disabled':''} onclick="guildLearnNow()">${denPlain}${top?'Max for now':'Upgrade'}</button>`}</div></div>`;
 }else if(guildPage==='Beast'){
  const b=r.guildBoss(S),name=m=>m.id==='me'?esc(heroNm()):folk(m.id).name+' <small>AI</small>',red=r.gearRanks[3];
  const drop=['bow','armor','crown','necklace','boots'].map(slot=>`<span class="gld-drop" style="--rarity:${red.color}">${gearArt({slot,tier:b.tier})}<small>T${b.tier}</small></span>`).join('');
  const reserve=b.reserved?`<button class="den-gold" disabled>${denPlain}Booked ✓</button>`:`<button class="den-gold" ${g.role===0&&g.fund>=R.reserveFund?'':'disabled'} onclick="guildReserveNow()">${denPlain}Reservation Open · ${R.reserveFund} fund</button>`;
  body=`<div class="gld-card gld-bossroom"><h2>T${b.tier} Guild Beast<button class="gi-rec" onclick="guildBeastRules()">${denPlain}?</button></h2><div class="gld-boss-art">${artImage(guildBossArt,'Guild Beast')}</div>
  <div class="glf-lv">${r.guildBeastLevels.map((x,i)=>`<span class="${b.level>i?'won':b.level===i?'on':''}">${b.level>i?'✓ ':''}${x.name}</span>`).join('')}</div>
  <i class="gld-bar boss"><u style="width:${b.barLeft/b.barHp*100}%"></u><em>${!b.reserved?'Not booked yet':b.all?'All three beaten!':gldPower(b.barLeft)+' / '+gldPower(b.barHp)}</em></i>
  <div class="gld-dropbox"><h3>Divine Beast Drop</h3><div>${drop}</div><p>Strike once: the same reward for everyone</p></div>
  <div class="den-actions gld-beastbtns">${reserve}${b.pays?`<button class="den-gold" onclick="guildClaimBoss()">${denPlain}Claim reward</button>`:''}${b.all?(b.pays?'':`<button class="den-gold" disabled>${denPlain}${g.dmg?'All rewards claimed':'You did not attack'}</button>`):`<button class="den-gold" ${!b.reserved||b.hits>=R.bossHits?'disabled':''} onclick="guildStrike()">${denPlain}Conduct challenge · ${R.bossHits-b.hits}/${R.bossHits}</button>`}</div>
  <p class="gld-when">${typeof GuildLife!=='undefined'?`<button class="gi-rec" onclick="guildFeastPop()">${denPlain}Feast: damage +${Math.round((GuildLife.mul(S)-1)*100)}%</button> `:''}<button class="gi-rec" onclick="guildBeastPreview()">${denPlain}Reward Preview</button></p>
  <div class="gld-board">${b.board.map((m,i)=>`<div class="${m.id==='me'?'me':''}"><b>${m.dmg>0?'✓':'·'}</b><span>${name(m)}</span><em>${gldPower(m.dmg)}</em></div>`).join('')}</div></div>`;
 }else{
  body=`<div class="gld-card"><h2>Guild Shop</h2><p>Limits reset every Monday. Higher guild levels open finer wares.</p><div class="mart-grid">${r.guildShop.map(w=>{const i=r.bagItemById[w.id],left=w.limit-(g.bought[w.id]||0),shut=g.lv<w.lv||left<1||g.coins<w.price;
   return `<button class="shop-card ${shut?'shut':''}" style="--edge:${bagHue(i.rarity)}" onclick="guildBuyNow('${w.id}')">${denPlain}<small>Limit ${left}/${w.limit}</small>${bagIcon(w.id)}<b>${i.name}</b><em>${g.lv<w.lv?'Guild Lv. '+w.lv:i.kind}</em><span>${gldIcon(5)}${w.price}</span></button>`}).join('')}</div></div>`;
 }
 warArtVars();
 const nav=guildNav();
 $('#main').innerHTML=`<section class="satchel gld gld-p-${guildPage.toLowerCase()} ${tabs?'gld-tabbed':''} gld-t-${guildTab.toLowerCase()}" style="background-image:url('${artPath('comp-guild-hall')}')"><div class="satchel-top"><strong>Guild</strong>${wallet}</div>${body}${tabs}${nav}</section>`;
}

// ---- Star Duel (rules: WonderGear.duel*). Sky Contest -> Star Duel; contestPage 'Duel', tab in duelTab. -------------
let duelTab='Qualification',duelInfoTab='Qualification';
const duelDate=(t)=>new Date(t).toISOString().slice(5,10);
const duelWho=(pk,k)=>{const p=pk.players[k];return p.me?esc(heroNm()):esc(p.name)+' <small>AI</small>'};
function duelGo(tab){duelTab=tab;contestPage='Duel';if(screen==='cityContest')cityContest();else go('cityContest')}
function duelWindow(v){const R=WonderGear.duelRules,d=n=>duelDate(v.start+n*864e5);
 return v.stage==='qual'?'Qualification: '+d(0)+' – '+d(R.qualDays-1):v.stage==='group'?'Group stage: '+d(R.groupDay)+' (all day)':v.stage==='peak'?'Peak Game: '+d(R.peakDay)+' · a round every '+R.peakHours+' h':'Next season: '+d(R.period)}
function duelInfo(tab){
 if(tab)duelInfoTab=tab;const r=WonderGear,R=r.duelRules,v=r.duelState(S),d=n=>duelDate(v.start+n*864e5),wi=n=>(warArtVars(),warIcon(n).replace('style="','style="width:56px;'));
 const sched={Qualification:[['Starts',d(0)+' 00:00'],['Ends',d(R.qualDays-1)+' 24:00']],Group:[['Group day',d(R.groupDay)]],
  Peak:Array.from({length:R.peakRounds},(_,k)=>['Round '+(k+1),'until '+String(R.peakHours*(k+1)).padStart(2,'0')+':00'])}[duelInfoTab];
 const steps={Qualification:[[wi(4),R.matches+' matches','Over '+R.qualDays+' days; a reward after each.'],[uiIcon('health'),'Full health each match','Strong foes and HP left score more.'],[uiIcon('ranking'),'Top '+R.promote+' go on','They meet in the group stage.']],
  Group:[[howPic('arena-fig-3'),'Groups of '+R.groupSize,'Everyone fights everyone, one day.'],[wi(3),R.groupWin+' points a win','Unfought rounds count as losses.'],[wi(7),'Top two advance','On to the Peak Game.']],
  Peak:[[wi(7),R.peakSize+' in four groups','Knock-out rounds, all on '+d(R.peakDay)+'.'],[uiIcon('health'),'Part of your HP heals','Fight each round before its time.'],[uiIcon('gold'),'Bet and guess','Right bet ×'+R.betPay+', champion '+fmt(R.guessPay)+' gold.']]}[duelInfoTab];
 howPop(duelInfoTab==='Peak'?'Peak Game':duelInfoTab==='Group'?'Group Stage':'Qualification',steps,duelInfoTab==='Peak'?'Rewards arrive by mail when it ends.':'',sched);
 $('#modalBody').insertAdjacentHTML('beforeend',`<div class="duel-infotabs">${['Qualification','Group','Peak'].map(t=>`<button ${t===duelInfoTab?'aria-current="page"':''} onclick="duelInfo('${t}')">${denPlain}${t==='Peak'?'Peak Game':t}</button>`).join('')}</div>`);
}
function duelInspirePop(){
 const r=WonderGear,R=r.duelRules,v=r.duelState(S);
 popup(`<h2>Inspiration</h2><div class="duel-insp"><p>Each one: <b>${R.inspStep}%</b> less damage taken this season.</p><p>Now <b>${v.insp*R.inspStep}%</b> of ${R.inspMax*R.inspStep}% · ${uiIcon('prism')} <b>${R.inspCost}</b> each</p>
 <label class="duel-auto"><button class="soc-check" aria-pressed="${v.auto}" onclick="WonderGear.duelAuto(S,${!v.auto});save();duelInspirePop()">${denPlain}</button>Always buy all of them</label></div>
 <div class="den-actions"><button class="duel-blue" ${v.insp<R.inspMax?'':'disabled'} onclick="duelInspireNow(${R.inspMax})">${denPlain}Buy all</button><button class="den-gold" ${v.insp<R.inspMax?'':'disabled'} onclick="duelInspireNow(1)">${denPlain}Inspire ${v.insp}/${R.inspMax}</button></div>`);
}
function duelInspireNow(n){if(WonderGear.duelInspire(S,n)){save();duelInspirePop();cityContest()}else toast('Not enough prisms, or the cap is reached.')}
function duelRankPop(){
 const r=WonderGear,v=r.duelState(S),q=r.duelQualRank(S),me=Math.round(stats().power);
 const row=(no,name,pts,pow,mine)=>`<div class="duel-rk ${mine?'me':''}"><b class="duel-no n${Math.min(no,4)}">${no||'–'}</b><span>${name}</span><em>Points: <i>${pts}</i></em><small>⚔ ${gldPower(pow)}</small></div>`;
 popup(`<h2>Qualification Rankings</h2><div class="duel-rks">${q.top.slice(0,20).map((a,i)=>row(i+1,esc(a.name)+' <small>AI</small>',a.now,Math.round(me*a.pow),false)).join('')}</div>${row(q.rank,esc(heroNm()),v.pts,me,true)}<p class="duel-note">Adventurers who fought and rank in the top <b>${r.duelRules.promote}</b> enter the group stage.</p>`);
}
function duelRewardsPop(){bagArtVars();let from=1;popup('<h2>Ranking Rewards</h2><div class="war-ranks duel-rw">'+WonderGear.duelRanks.map(x=>{const label=x.to>1e6?x.label:x.label;from=x.to+1;return '<div><b>'+label+'</b>'+warPrizes(x.items)+'</div>'}).join('')+'</div><p>Sent by mail when the Peak Game ends.</p>')}
function duelPick(k){
 const r=WonderGear,R=r.duelRules,pk=r.duelPeak(S),p=pk.players[k],v=r.duelState(S),rd=pk.rounds.find(x=>!x.revealed),m=rd?.matches.find(x=>x.a===k||x.b===k);
 const canBet=v.stage==='peak'&&m&&!m.mine&&!Object.hasOwn(v.bets,rd.k),canGuess=v.day<=R.peakDay&&v.guess===undefined&&!pk.rounds[0]?.revealed;
 popup(`<h2>${p.me?esc(heroNm()):esc(p.name)+' <small>AI</small>'}</h2><p>Power ⚔ ${gldPower(p.power)}</p><div class="den-actions">${canBet?`<button class="den-gold" onclick="duelBetNow(${rd.k},${k})">${denPlain}Bet ${fmt(R.betStake)} gold · round ${rd.k+1}</button>`:''}${canGuess?`<button class="duel-blue" onclick="duelGuessNow(${k})">${denPlain}Guess as champion</button>`:''}</div>${canBet||canGuess?'':'<p>No bet or guess open for this player now.</p>'}`);
}
function duelBetNow(round,k){if(WonderGear.duelBet(S,round,k)){save();$('#modal').close();cityContest();toast('Bet placed.')}else toast('Not enough gold, or this round is closed.')}
function duelGuessNow(k){if(WonderGear.duelGuess(S,k)){save();$('#modal').close();cityContest();toast('Champion guess saved.')}}
// The fight window: both fighters, HP bars and the blows one by one, then the result.
function duelShow(f,title,after){
 const me=esc(heroNm()),foe=esc(f.foe.name)+' <small>AI</small>';
 popup(`<h2>${title}</h2><div class="duel-fight"><div class="duel-side me"><img src="${reinaLookPath(false)}" alt=""><b>${me}</b><i class="gld-bar"><u id="duelA" style="width:${(f.hits[0]?.mine===false?1:1)*100}%"></u></i></div><span class="duel-vs">VS</span><div class="duel-side"><img class="duel-foefig" src="${artPath('arena-fig-'+(1+[...String(f.foe.name)].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,7)%8))}" alt=""><b>${foe}</b><small>⚔ ${gldPower(f.foe.power)}</small><i class="gld-bar boss"><u id="duelB" style="width:100%"></u></i></div><b class="duel-pop" id="duelPop"></b></div><p class="duel-out" id="duelOut">Fighting…</p><button class="duel-skip" id="duelSkip" onclick="window.duelSkipNow=true;this.remove()">${denPlain}Skip</button>`);
 let i=0;const step=()=>{const box=document.getElementById('duelOut');if(!box)return;const h=f.hits[i++];
  if(!h){box.innerHTML=(f.win?'<b class="win">Victory!</b>':'<b class="loss">Defeat</b>')+(after||'')+(f.st&&f.me&&typeof Pvp!=='undefined'?duelReport(f):'');document.getElementById('duelSkip')?.remove();return}
  const a=document.getElementById('duelA'),b=document.getElementById('duelB'),pop=document.getElementById('duelPop');if(a)a.style.width=h.a*100+'%';if(b)b.style.width=h.b*100+'%';
  if(pop){pop.textContent=(h.miss?'MISS':h.dmg?(h.crit?'CRIT -':'-')+fmt(h.dmg):'')+(h.procs||[]).map(pc=>' · '+pvpProcWord(pc).text).join('');pop.className='duel-pop '+(h.mine?'at-foe':'at-me');void pop.offsetWidth;pop.classList.add('go')}if(!window.duelSkipNow)setTimeout(step,380);else step()};
 window.duelSkipNow=false;setTimeout(step,450);
}
function duelReport(f){const lines=Pvp.report(f.me,f.them,{st:f.st}),tip=Pvp.tip(f.me,f.them),b=f.build||Pvp.builds[4];return `<div class="ar-rep duel-rep"><h4>Battle report</h4><p class="ar-rep-foe">${esc(f.foe.name)}: <b>${b.name}</b> · ${b.line}</p><ul>${lines.map(l=>`<li class="${l.ok?'ok':'bad'}">${l.ok?'▲':'▼'} ${esc(l.t)}</li>`).join('')}</ul>${tip.best?`<p class="ar-rep-tip">Best upgrade against such rivals: <b>${tip.best.name}</b> <span class="w">(${esc(tip.best.where)})</span></p>`:''}</div>`}
function duelMatch(){
 const r=WonderGear,v=r.duelState(S);let f=null,title='',after='';
 if(duelTab==='Qualification'){f=r.duelQualFight(S);title='Qualification · Match '+r.duelState(S).n;if(f)after=`<br>+${f.pts} points · participation reward in the bag`}
 else if(duelTab==='Group'){f=r.duelGroupFight(S);title='Group stage · Round '+r.duelState(S).g.length;if(f)after=f.win?'<br>+'+r.duelRules.groupWin+' points':''}
 else if(duelTab==='Peak'||duelTab==='Ultimate'){f=r.duelPeakFight(S);if(f){title=['Round of 32','Round of 16','Group final','Semi-final','Final'][f.round];after=f.win?'<br>HP for the next round: '+r.duelState(S).php+'%':'<br>Out of the Peak Game.'}}
 if(f&&typeof trailTick==='function')trailTick('duel');
 if(!f){toast('No match open right now.');return}
 save();cityContest();duelShow(f,title,after);
}
// Peak Game board (user photos 2026-11-22): four groups of eight, each a small bracket of round-faces around a VS
// emblem; the four group winners meet in the Ultimate Showdown (semi-finals and final, with champion betting).
let duelPeakGroup=null,duelClock=0;
const duelSpots=[[13,9],[13,37],[87,9],[87,37],[13,63],[13,91],[87,63],[87,91]],duelMid=[[36,23],[64,23],[36,77],[64,77]],duelCore=[[50,36],[50,64]];
function duelFace(pk,k,cls=''){
 if(k===null||k===undefined)return `<span class="duel-face unknown ${cls}"><i>?</i></span>`;
 const p=pk.players[k];if(p.me)return `<span class="duel-face me ${cls}"><img src="${reinaLookPath(false)}" alt=""></span>`;
 const h=[...p.name].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);return `<span class="duel-face ${cls}" style="--hue:${h}"><i>${esc(p.name[0])}</i></span>`;
}
const duelShort=(pk,k)=>k===null||k===undefined?'This round':pk.players[k].me?esc(heroNm()):esc(pk.players[k].name.split(' ')[0])+' <small>AI</small>';
function duelCountdown(v){
 const R=WonderGear.duelRules,dayStart=v.start+R.peakDay*864e5,now=Date.now();
 if(v.day<R.peakDay)return ['Top 32 start countdown',dayStart];
 if(v.day>R.peakDay||v.hours>=R.peakRounds*R.peakHours)return ['Season ends in',v.start+R.period*864e5];
 const k=Math.min(R.peakRounds-1,Math.floor(v.hours/R.peakHours));return [k<3?'Round '+(k+1)+' decides in':k===3?'Semi-finals decide in':'Final decides in',dayStart+(k+1)*R.peakHours*36e5];
}
function duelTick(){
 const el=document.querySelector('.duel-count'),b=el?.querySelector?.('b');if(!el?.dataset||!b){clearInterval(duelClock);duelClock=0;return}
 const left=Math.max(0,+el.dataset.to-Date.now()),d=Math.floor(left/864e5),h=Math.floor(left%864e5/36e5),m=Math.floor(left%36e5/6e4),s=Math.floor(left%6e4/1e3);
 b.textContent=(d?d+'d ':'')+(d||h?h+'h ':'')+m+'m '+String(s).padStart(2,'0')+'s';
}
function duelClockOn(){if(!duelClock)duelClock=setInterval(duelTick,1000);duelTick()}
function duelBoard(pk,g){
 const at=(k,i)=>pk.rounds[k]?.matches[i],win=m=>m?m.win:null;
 const slots=Array.from({length:8},(_,j)=>8*g+j),r0=[0,1,2,3].map(j=>at(0,4*g+j)),r1=[0,1].map(j=>at(1,2*g+j)),r2=at(2,g);
 const node=(x,y,k,cls,label)=>`<button class="duel-node ${cls}" style="left:${x}%;top:${y}%" ${k===null||k===undefined?'disabled':`onclick="duelPick(${k})"`}>${denPlain}${duelFace(pk,k,k!==null&&k!==undefined&&pk.players[k].me?'mine':'')}${label?`<small>${label}</small>`:''}</button>`;
 const lines=[[0,0],[1,0],[2,1],[3,1],[4,2],[5,2],[6,3],[7,3]].map(([s,m])=>`<path d="M${duelSpots[s][0]} ${duelSpots[s][1]}H${duelSpots[s][0]<50?24:76}V${duelMid[m][1]}H${duelMid[m][0]}"/>`).join('')
  +duelMid.map(([x,y],m)=>`<path d="M${x} ${y}H50V${duelCore[m<2?0:1][1]}"/>`).join('');
 const lost=(m,k)=>m&&m.win!==null&&m.win!==k?'out':'';
 const champ=win(r2);
 return `<div class="duel-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
  ${slots.map((k,j)=>node(duelSpots[j][0],duelSpots[j][1],k,lost(r0[j>>1],k),duelShort(pk,k))).join('')}
  ${r0.map((m,j)=>node(duelMid[j][0],duelMid[j][1],win(m),lost(r1[j>>1],win(m)),'')).join('')}
  ${r1.map((m,j)=>node(duelCore[j][0],duelCore[j][1],win(m),lost(r2,win(m)),'')).join('')}
  ${champ!==null?`<div class="duel-vs won" style="left:50%;top:50%">${duelFace(pk,champ,'big')}<b>${wico('crown')} ${duelShort(pk,champ)}</b></div>`:`<div class="duel-vs" style="left:50%;top:50%">VS</div>`}</div>`;
}
function duelChampPop(){
 const r=WonderGear,pk=r.duelPeak(S),v=r.duelState(S),last=[...pk.rounds].reverse().find(x=>x.revealed);
 const alive=last?last.matches.map(m=>m.win).filter(k=>k!==null):pk.players.map((_,k)=>k);
 const open=v.guess===undefined&&!pk.rounds[3]?.revealed&&v.day<=r.duelRules.peakDay;
 popup(`<h2>Champ Betting</h2><p>Guess the champion before the semi-finals are decided. A right guess pays <b>${fmt(r.duelRules.guessPay)}</b> gold.</p>${v.guess!==undefined?`<p>Your bet is on: <b>${duelWho(pk,v.guess)}</b></p>`:''}
 <div class="duel-champs">${alive.map(k=>`<button ${open?'':'disabled'} onclick="duelGuessNow(${k})">${denPlain}${duelFace(pk,k)}<b>${duelShort(pk,k)}</b></button>`).join('')}</div>${open?'':'<p class="duel-note">Champion betting is closed.</p>'}`);
}
function duelRecordPop(){
 const r=WonderGear,v=r.duelState(S),pk=r.duelPeak(S),names=['Round of 32','Round of 16','Group final','Semi-final','Final'];
 const peak=pk.rounds.flatMap(rd=>rd.matches.filter(m=>m.mine&&m.win!==null).map(m=>`<div class="${m.win===0?'me':''}"><b>${names[rd.k]}</b><span>vs ${duelWho(pk,m.a===0?m.b:m.a)}</span><em>${m.win===0?'Win':'Loss'}</em></div>`));
 popup(`<h2>Record</h2><div class="gld-board"><div><b>Qual.</b><span>${v.n} fights · ${v.w} wins · ${v.pts} points</span><em></em></div>${v.g.length?`<div><b>Group</b><span>${v.g.filter(x=>x).length} wins · ${v.g.filter(x=>!x).length} losses</span><em></em></div>`:''}${peak.join('')}</div>`);
}
function duelBigTabs(pk,v,R){
 if(duelTab==='Peak'){
  const mine=pk.inn?0:-1;if(duelPeakGroup===null)duelPeakGroup=mine>=0?0:0;const g=duelPeakGroup;
  const canMatch=v.stage==='peak'&&pk.myRound>=0&&pk.myRound<3;
  return {main:`<div class="duel-ghead"><b>Group ${g+1}</b><small>${pk.inn?pk.meAlive?'You fight in Group 1 · HP '+v.php+'%':'You are out of the Peak Game':'Tap a player to bet'}</small></div>${duelBoard(pk,g)}`,
   bar:`<div class="duel-gtabs">${[0,1,2,3].map(i=>`<button ${i===g?'aria-current="page"':''} onclick="duelPeakGroup=${i};cityContest()">${denPlain}Group ${i+1}</button>`).join('')}</div>`,canMatch};
 }
 const semis=pk.rounds[3],fin=pk.rounds[4],w=m=>m?.win??null;
 const finalists=fin?[fin.matches[0].a,fin.matches[0].b]:[null,null],champ=pk.champion;
 const fig=(k,side)=>`<div class="duel-fin ${side}">${k!==null&&pk.players[k].me?`<img src="${reinaLookPath(false)}" alt="">`:`<img class="shade" src="${reinaLookPath(false)}" alt="">`}${champ!==null&&champ===k?'<b class="duel-crown">' + wico('crown') + '</b>':''}
  ${k!==null&&fin&&!fin.revealed&&!pk.players[k].me?`<button class="duel-bet" onclick="duelPick(${k})">${denPlain}Bet</button>`:''}</div>`;
 const canMatch=v.stage==='peak'&&pk.myRound>=3;
 return {main:`<div class="duel-ult">${fig(finalists[0],'l')}${fig(finalists[1],'r')}
  <div class="duel-band"><span>${duelFace(pk,finalists[0])}<b>${finalists[0]===null?'Undetermined':duelWho(pk,finalists[0])}</b></span><i>VS</i><span><b>${finalists[1]===null?'Undetermined':duelWho(pk,finalists[1])}</b>${duelFace(pk,finalists[1])}</span></div></div>`,
  bar:`<div class="duel-panel duel-champ"><h3>Champ Betting<button class="duel-q" onclick="duelInfo('Peak')">${denPlain}?</button></h3><p>Successful guess wins: ${uiIcon('gold')} <b>${fmt(R.guessPay)}</b></p><p>Your bet is on: <b>${v.guess===undefined?'—':duelWho(pk,v.guess)}</b></p>
  ${semis?`<p class="duel-semis">${semis.matches.map(m=>[m.a,m.b].map(k=>m.win===k?'<b>'+duelWho(pk,k)+' ✓</b>':duelWho(pk,k)).join(' vs ')).join('<br>')}</p>`:'<p class="duel-semis">The four group winners of the Peak Game meet here: semi-finals, then the final.</p>'}</div>`,canMatch,champBtn:true};
}
function duelRoom(){
 const r=WonderGear,R=r.duelRules;warArtVars();bagArtVars();
 const paid=r.duelSettle(S);if(paid.mail&&r.duelPlace(S)===1&&typeof titleGrant==='function')titleGrant('duel');if(paid.gold||paid.mail){save();if(paid.mail)toast('Star Duel rewards are in your Mail.');else toast('Bets paid: +'+fmt(paid.gold)+' gold')}
 const v=r.duelState(S),q=r.duelQualRank(S),st=stats(),place=r.duelPlace(S);
 if(!['Qualification','Group','Peak','Ultimate'].includes(duelTab))duelTab='Qualification';
 let panel='',canMatch=false,matchNote='';
 if(duelTab==='Qualification'){
  canMatch=v.stage==='qual'&&v.n<R.matches;matchNote=v.stage!=='qual'?'Closed':v.n>=R.matches?'Done':'';
  panel=`<h3>Qualification <small>Top ${R.promote} go on</small><button class="duel-q" onclick="duelInfo('Qualification')">${denPlain}?</button></h3>
  <div class="duel-stats"><span>Your place:</span><b>${q.rank||'—'}</b><span>Fights left:</span><b>${R.matches-v.n}</b><span>Match Points:</span><b>${v.pts}</b><span>Win Rate:</span><b>${v.n?Math.round(v.w/v.n*100):0}%</b></div>
  <i class="gld-bar duel-hp"><u style="width:${v.n/R.matches*100}%"></u><em>Matches ${v.n} / ${R.matches}</em></i>
  <div class="duel-part"><span>Participation Rewards</span>${Object.entries(r.duelPart).map(([id,n])=>`<span class="bag-gain" style="--rarity:${bagHue(r.bagItemById[id].rarity)}">${bagIcon(id)}<b>×${n}</b></span>`).join('')}</div>`;
 }else if(duelTab==='Group'){
  const g=r.duelGroup(S);
  if(!g)panel=`<h3>Group Stage<button class="duel-q" onclick="duelInfo('Group')">${denPlain}?</button></h3><p class="duel-note">${v.stage==='qual'?'Opens on '+duelDate(v.start+R.groupDay*864e5)+' for the top '+R.promote+' of the qualification.':'Only the top '+R.promote+' of the qualification play here. Your rank: '+(q.rank||'—')+'.'}</p>`;
  else{canMatch=v.stage==='group'&&g.next!==null;matchNote=v.stage!=='group'?'Closed':g.next===null?'Done':'';
   panel=`<h3>Your Group · Round ${Math.min(v.g.length+1,R.groupSize-1)}/${R.groupSize-1}<button class="duel-q" onclick="duelInfo('Group')">${denPlain}?</button></h3><div class="duel-table">${g.standing.map((m,i)=>`<div class="${m.me?'me':''} ${i<2?'up':''}"><b>${i+1}</b><span>${m.me?esc(heroNm()):esc(m.name)+' <small>AI</small>'}</span><em>${m.won}–${m.lost}</em><i>${m.pts}</i></div>`).join('')}</div>
   <p class="duel-note">${g.next!==null?'Next: '+esc(g.members[g.next].name)+' AI':g.top2?'Top two: you enter the Peak Game!':'The group is over.'}</p>`}
 }
 const nav=`<div class="satchel-nav well-nav duel-nav"><button data-back aria-label="Back to Sky Contest" onclick="contestLeave()">‹</button>${[['Qualification',4],['Group',5],['Peak',6],['Ultimate',7]].map(([t,i])=>`<button ${t===duelTab?'aria-current="page"':''} onclick="duelGo('${t}')">${denPlain}${warIcon(i)}${t==='Peak'?'Peak Game':t==='Ultimate'?'Ultimate Showdown':t}</button>`).join('')}</div>`;
 const tool=(icon,label,click)=>`<button class="duel-tool" onclick="${click}">${denPlain}${icon}<small>${label}</small></button>`;
 if(duelTab==='Peak'||duelTab==='Ultimate'){
  const pk=r.duelPeak(S),big=duelBigTabs(pk,v,R),[label,to]=duelCountdown(v);
  $('#main').innerHTML=`<section class="satchel duel-room duel-big duel-t-${duelTab.toLowerCase()}" style="background-image:url('${artPath('comp-war-field')}')">
  <div class="duel-time duel-count" data-to="${to}">${label}: <b></b><button class="duel-q" onclick="duelInfo('Peak')">${denPlain}?</button></div>
  ${big.main}${big.bar}
  <div class="duel-acts">${tool(warIcon(3),'Inspire '+v.insp+'/'+R.inspMax,'duelInspirePop()')}${big.champBtn?`<button class="den-gold duel-match" ${v.day<=R.peakDay&&!pk.rounds[3]?.revealed?'':'disabled'} onclick="duelChampPop()">${denPlain}${v.day<=R.peakDay&&!pk.rounds[3]?.revealed?'Champ Betting':'Bets closed'}</button>`:`<button class="den-gold duel-match" ${big.canMatch?'':'disabled'} onclick="duelMatch()">${denPlain}${big.canMatch?'Match':pk.inn?pk.meAlive?'Wait':'Out':'Watch'}</button>`}${big.champBtn&&big.canMatch?`<button class="den-gold duel-match" onclick="duelMatch()">${denPlain}Match</button>`:tool(bagIcon('chest3'),'Rewards','duelRewardsPop()')}${tool(warIcon(7),'Record','duelRecordPop()')}</div>
  ${nav}</section>`;duelClockOn();return;
 }
 $('#main').innerHTML=`<section class="satchel duel-room duel-t-${duelTab.toLowerCase()}" style="background-image:url('${artPath('comp-war-field')}')">
  <div class="duel-time">${duelWindow(v)}</div>
  <div class="duel-hero"><small>Lv ${level()} ${esc(heroNm())}</small><img src="${reinaLookPath(false)}" alt="Reina"><b>⚔ ${fmt(Math.round(st.power))}</b></div>
  <div class="duel-panel">${panel}</div>
  <div class="duel-acts">${tool(warIcon(3),'Inspire '+v.insp+'/'+R.inspMax,'duelInspirePop()')}<button class="den-gold duel-match" ${canMatch?'':'disabled'} onclick="duelMatch()">${denPlain}${canMatch?'Match':matchNote||'Match'}</button>${tool(warIcon(7),'Rankings','duelRankPop()')}${tool(bagIcon('chest3'),'Rewards','duelRewardsPop()')}</div>
  ${nav}</section>`;
}

let petStripReset=false,petPage='Formation',petFocus=null,emblemFilter='All',petBack='',petBackNext='',petPageNext='';
// Open the Pets room on a page and pet from elsewhere (bag item cards, the home Power Up menu): openScreen reads both.
// The golden wings of the home dock as the bottom bar of a room (2026-12-29, user crossed out the pale strip): put wingBar() first inside the bar and give the bar the class wing-bar.
function wingBar(){return `<i class="wb-a" style="background-image:url('${artPath('dock-tip-plain')}')"></i><i class="wb-b" style="background-image:url('${artPath('dock-band-plain')}')"></i><i class="wb-c" style="background-image:url('${artPath('dock-tip-plain')}')"></i>`}
function petStatsLine(id){if(typeof PetStats==='undefined')return '';const f=PetStats.of(S,id),R=PetStats.role(f.role);return '<div class="den-pstats">'+sgRoleTag(f.role)+'<span>HP <b>'+fmt(Math.round(f.hp))+'</b></span><span>DEF <b>'+fmt(Math.round(f.def))+'</b></span><span>Crit <b>'+Math.round(f.crit)+'%</b></span><span>Speed <b>'+Math.round(f.speed)+'</b></span></div>'}
function petOpen(page,id){petPageNext=page||'';if(id)homePetPick=id;go('cityPet')}
// Leaving the room: back to Wonders when it was opened from the Pets tab there, otherwise to the city.
function petLeave(){if(petBack==='wonders'){petBack='';filter='wings';go('collection')}else go('home')}
const petPages=['Formation','Gallery','Assist','Badge'];
function petTab(page,id){
 if(page==='Badge'&&id&&petPage!=='Badge')emblemFilter='All';petPage=page;petFocus=id||petFocus||S.dragon;cityPet();
}
function setPetTeam(team){
 S.dragon=team[0];S.petPartners=team.slice(1,3);S.petAssist=team.slice(3);
 save();cityPet();
}
function assignPet(slot,id){
 const team=WonderGear.petTeam(S);
 if(!Number.isInteger(slot)||slot<0||slot>=team.length)return;
 if(id===null&&slot===0)return;
 if(id!==null&&(!S.owned.includes(id)||item(id)?.type!=='dragon'))return;
 const previous=team.indexOf(id);
 if(previous===0&&slot!==0&&!team[slot]){toast('Choose another pet for this slot.');return}
 if(id&&previous>=0)team[previous]=team[slot];
 team[slot]=id;
 if(!team[0]){team[0]=id;team[slot]=null}
 $('#modal').close();petFocus=team[slot]||team[0];setPetTeam(team);
}
function recommendPets(){
 const ids=ITEMS.filter(p=>p.type==='dragon'&&S.owned.includes(p.id)).map(p=>p.id);
 const power=id=>WonderGear.petAttack(S,id)+5*WonderGear.badgeRank(S,id);
 ids.sort((a,b)=>power(b)-power(a));
 const primary=ids.slice(0,3),assist=WonderGear.petTeam(S).slice(3).map(id=>primary.includes(id)?null:id);
 petFocus=primary[0];setPetTeam([...Array.from({length:3},(_,i)=>primary[i]||null),...assist]);
}
// Pet rooms (rebuilt after the user's reference photos): painted pets everywhere, cards with a rarity ribbon and stars.
let petMode='Feeding';
const petModes=['Feeding','Gear','Talent'];
// Pet gear and talents (they belong to the Primary Pet slot of the pet on stage).
let gearPick=0,talentSlotPick=0,talentCell=-1,talentTab='Common',talentProphecy=false,talentPending=null,talentLog=[];
// The three icon atlases are handed to CSS once, as variables, so that modals can use them too.
function petArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--pet-tal'))return;
 for(const [key,id] of [['tal','comp-pet-talents'],['gear','comp-pet-gear'],['misc','comp-pet-misc']])root.style.setProperty('--pet-'+key,'url("'+artPath(id)+'")')}
const denIcon=(sheet,n,cols,rows)=>'<i class="den-ico" style="background-image:var(--pet-'+sheet+');background-size:'+cols*100+'% '+rows*100+'%;background-position:'+(n%cols)/(cols-1)*100+'% '+(rows>1?Math.floor(n/cols)/(rows-1)*100:0)+'%"></i>';
// Colour shows strength (green common, red Top); the corner chip shows the kind (sword attack, shield guard).
const talentIcon=id=>{const t=WonderGear.petTalents.find(x=>x.id===id);return denIcon('tal',WonderGear.petTalents.indexOf(t),4,Math.ceil(WonderGear.petTalents.length/4)).replace('class="den-ico"','class="den-ico tal-'+(t?.kind||'atk')+'"')};
const talentKind=t=>(t.top?'Top ':'')+(t.kind==='atk'?'Attack':'Guard');
const talentOf=id=>WonderGear.petTalents.find(t=>t.id===id);
function petGearUp(times){
 const slot=WonderGear.petTeam(S).indexOf(petFocus);let done=0;
 while(done<times&&WonderGear.upgradePetGear(S,slot,gearPick))done++;
 if(!done){const cost=WonderGear.petGearCost(WonderGear.petGearLevels(S,slot)[gearPick]);toast(!cost?'This piece is at its highest level.':S.gold<cost.gold?'Not enough gold.':'Not enough shards for the next tier.');return}
 save();cityPet();
}
function petGearSetInfo(){
 const r=WonderGear;popup('<h2>Gear set</h2><p>Each Primary Pet slot holds eight pieces. Ten levels make one tier (T1 to T10); the first level of a new tier also costs shards.</p><p>The set bonus follows the <b>lowest</b> tier among the eight pieces: the pet in that slot deals <b>+'+r.petGearSetStep+'%</b> bolt damage per tier.</p><p>Horn Caps, Fang Guard, Claw Gauntlet and Spirit Orb add pet ATK (+'+r.petGearStep.atk+' a level). Collar and Chest Plate add Reina HP (+'+r.petGearStep.hp+'). Wing Brace and Tail Ring add Reina DEF (+'+r.petGearStep.def+').</p><p>Gear stays in the slot when you replace the pet.</p>');
}
function talentGo(slot){talentSlotPick=slot;talentCell=-1;talentTab='Common';talentPending=null;petTab('Talent')}
function talentPickSlot(slot){if(WonderGear.petTeam(S)[slot]){talentSlotPick=slot;talentCell=-1;talentPending=null;cityPet()}}
function talentOpen(){if(WonderGear.openTalentCell(S,talentSlotPick)){save();cityPet()}else toast('Not enough talent seals.')}
function talentNote(roll){const t=talentOf(roll.id);return 'Slot '+(talentSlotPick+1)+': '+t.name+(roll.replaces?' replaced '+talentOf(roll.replaces).name:' inscribed')}
function talentLearn(){
 if(talentPending)return;const r=WonderGear,st=r.talentState(S),cost=r.learnCost(S,talentSlotPick);
 const roll=r.learnTalent(S,talentSlotPick,Math.random,talentProphecy);
 if(!roll){toast(st.seals<cost?'Not enough talent seals.':talentProphecy&&st.books<1?'No Prophecy Books. Buy one in the Shop.':'Nothing can change: unlock a talent or open a cell.');return}
 save();
 if(roll.held)talentPending={slot:talentSlotPick,roll};else{talentLog.unshift(talentNote(roll));talentCell=roll.cell;talentTab='Common';toast(talentOf(roll.id).name+' inscribed')}
 cityPet();
}
function talentKeep(yes){
 const p=talentPending;if(!p)return;talentPending=null;
 if(yes&&WonderGear.keepTalent(S,p.slot,p.roll)){save();talentLog.unshift(talentNote(p.roll));talentCell=p.roll.cell}else talentLog.unshift('Slot '+(p.slot+1)+': '+talentOf(p.roll.id).name+' foreseen and let go');
 cityPet();
}
function talentLock(){if(WonderGear.lockTalent(S,talentSlotPick,talentCell)){save();cityPet()}}
function talentForget(ok){const id=WonderGear.talentState(S).slots[talentSlotPick]?.cells[talentCell];if(!id)return;if(!ok){sureAsk('Forget '+talentOf(id).name+'?',[['lose','This talent. Its seals do not come back.'],['know','The cell is free for a new one.']],'Forget',()=>talentForget(true));return}if(WonderGear.forgetTalent(S,talentSlotPick,talentCell)){save();talentCell=-1;cityPet()}}
function talentRow(t,extra=''){return '<div class="den-trow">'+talentIcon(t.id)+'<div><b>'+t.name+'</b><small>'+talentKind(t)+' · passive'+(t.top?' · scroll only':'')+'</small><p>'+t.text+'</p></div>'+extra+'</div>'}
function talentGuide(){const r=WonderGear;if(typeof petArtVars==='function')petArtVars();popup('<h2>Pet talents</h2><p>Learn adds a random talent; a locked one stays (each lock +50% cost).</p><div class="den-tlist">'+r.petTalents.map(t=>talentRow(t)).join('')+'<div class="den-trow">'+denIcon('misc',2,4,1)+'<div><b>'+r.talentSupreme.name+'</b><small>Supreme</small><p>'+r.talentSupreme.text+'</p></div></div></div>')}
function talentLogShow(){popup('<h2>Learning log</h2>'+(talentLog.length?'<div class="den-tlist">'+talentLog.slice(0,20).map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>':'<p>Nothing learned yet in this visit.</p>'))}
function talentTargetPick(){
 const r=WonderGear,v=r.talentState(S).slots[talentSlotPick];
 popup('<h2>Learn target</h2><p>The chosen talent is four times as likely to come up for Slot '+(talentSlotPick+1)+'.</p><div class="den-tlist">'+r.petTalents.filter(t=>!t.top&&!v.cells.includes(t.id)).map(t=>talentRow(t,'<button onclick="talentSetTarget(\''+t.id+'\')">'+denPlain+(v.target===t.id?'Chosen':'Choose')+'</button>')).join('')+'</div>'+(v.target?'<button onclick="talentSetTarget(\'\')">'+denPlain+'No target</button>':''));
}
function talentSetTarget(id){if(WonderGear.setTalentTarget(S,talentSlotPick,id)){save();$('#modal').close();cityPet()}}
function talentBuy(id){
 const r=WonderGear,st=r.talentState(S),v=st.slots[talentSlotPick];
 if(id==='book'){if(!r.buyTalentBook(S)){toast('Not enough talent seals.');return}}
 else if(!r.buyTalentScroll(S,talentSlotPick,id)){toast(v.cells.includes(id)?'Slot '+(talentSlotPick+1)+' already has this talent.':st.seals<r.talentPrice(id)?'Not enough talent seals.':'No empty cell in Slot '+(talentSlotPick+1)+'. Open one or forget a talent.');return}
 else talentLog.unshift('Slot '+(talentSlotPick+1)+': '+talentOf(id).name+' inscribed from a scroll');
 save();if($('#modal').open)$('#modal').close();cityPet();toast(id==='book'?'Prophecy Book bought':talentOf(id).name+' inscribed in Slot '+(talentSlotPick+1));
}
// Tapping a ware shows what it is first (a small item card); buying is the button inside.
function talentWare(id){
 const r=WonderGear,st=r.talentState(S),v=st.slots[talentSlotPick],book=id==='book',t=book?null:talentOf(id);if(!book&&!t)return;
 const price=book?r.talentBook:r.talentPrice(id),has=!book&&v.cells.includes(id),empty=v.cells.some((x,n)=>n<v.open&&!x);
 const why=has?'Slot '+(talentSlotPick+1)+' already has this talent.':!book&&!empty?'No empty cell in Slot '+(talentSlotPick+1)+'. Open one or forget a talent.':st.seals<price?'Not enough talent seals.':'';
 popup('<div class="den-item"><div class="den-item-head">'+(book?denIcon('misc',1,4,1):talentIcon(id))+'<div><b>'+(book?'Prophecy Book':t.name)+'</b><small>Type: <u>'+(book?'Pet talent book':talentKind(t)+' talent scroll')+'</u></small><small>'+(book?'You have: '+st.books:'For: Slot '+(talentSlotPick+1))+'</small></div></div>'
  +'<h3>◆ Item Description</h3><p>'+(book?'Tick Prophecy before Learn: one book shows which talent would be inscribed, and you choose to keep it or let it go.':t.text+' The scroll inscribes it into the first empty cell of the slot.')+'</p>'
  +(why?'<p class="den-why">'+why+'</p>':'')
  +'<div class="den-actions"><button class="den-gold" onclick="talentBuy(\''+id+'\')" '+(why?'disabled':'')+'>'+denPlain+'Buy · '+denIcon('misc',0,4,1)+price+'</button></div></div>');
}
function talentExchange(){
 const r=WonderGear,count=rarity=>r.familiars.filter(p=>p.rarity===rarity).reduce((n,p)=>n+r.petSpares(S,p.id),0);
 popup('<h2>Fragment exchange</h2><p>Turn spare pet copies into talent seals.</p><div class="den-tlist">'+Object.entries(r.sealRates).map(([rarity,rate])=>{const n=count(rarity);return '<div class="den-trow">'+denIcon('misc',0,4,1)+'<div><b>'+rarity+' copies ×'+n+'</b><small>'+rate+' seals each</small></div><button '+(n?'':'disabled')+' onclick="talentTrade(\''+rarity+'\')">'+denPlain+'+'+fmt(n*rate)+'</button></div>'}).join('')
  +'<div class="den-trow">'+denIcon('misc',0,4,1)+'<div><b>'+fmt(r.sealGold.gold)+' gold</b><small>You have '+fmt(S.gold)+'</small></div><button '+(S.gold<r.sealGold.gold?'disabled':'')+' onclick="talentTrade(\'gold\')">'+denPlain+'+'+r.sealGold.seals+'</button></div></div><p>Seals also come from dungeon guardians (+30) and Jungle Trek chests (+10 each).</p>');
}
function talentTrade(kind){
 const got=kind==='gold'?(WonderGear.buySeals(S)?WonderGear.sealGold.seals:0):WonderGear.exchangeSpares(S,kind);
 if(!got)return;save();cityPet();talentExchange();toast('+'+fmt(got)+' talent seals');
}
const petRarity={Common:['Common','c'],Rare:['Rare','r'],Epic:['Epic','e'],'Super Rare':['S.Rare','s'],Legendary:['Legend','l'],Mythic:['MR','m']};
// An empty svg keeps decorateArt() from adding a stock icon to a text button.
const denPlain='<svg class="den-x" width="0" height="0" aria-hidden="true"></svg>';
function petPicture(p){if(typeof MrPets!=='undefined'&&MrPets.is(p.id))return artPath(MrPets.art(S,p.id));return p.portrait||artPath(p.id)}
function petStarCount(id){return id==='d1'?S.emberStars||0:S.petStars?.[id]||0}
// Pet strips in order (user: "if the pets are locked they should go in order, not mixed"): her pets first (deployed,
// then the strongest rarity first), then the locked ones from Common up to Legendary, most shards first.
const PET_RANK=['Common','Rare','Epic','Super Rare','Legendary','Mythic'];
function petOrder(list){const team=WonderGear.petTeam(S),r=p=>PET_RANK.indexOf(p.rarity),sh=p=>WonderGear.petShards?.(S,p.id)||0;
 return list.map((p,i)=>({p,i,own:S.owned.includes(p.id),dep:team.includes(p.id)})).sort((a,b)=>b.own-a.own||(a.own?b.dep-a.dep||r(b.p)-r(a.p):r(a.p)-r(b.p)||sh(b.p)-sh(a.p))||a.i-b.i).map(x=>x.p)}
function petCard(id,click,label,selected=false,dot=false){
 if(!id)return '<button class="den-card den-empty" onclick="'+click+'" aria-label="'+label+'">'+denPlain+'<i>+</i><small>'+label+'</small></button>';
 const p=item(id),[tag,key]=petRarity[p.rarity]||[p.rarity,'r'],stars=petStarCount(id);
 return '<button class="den-card den-'+key+(S.owned.includes(id)?'':' den-locked')+'" aria-pressed="'+selected+'" aria-label="'+esc(p.name)+', '+p.rarity+', '+label+'" onclick="'+click+'"><em>'+tag+'</em>'+(typeof petEvoBadge==='function'?petEvoBadge(id):'')+(S.owned.includes(id)?'':'<i class="den-lockchip" aria-hidden="true">' + wico('lock') + '</i>')+(dot?'<u class="pe-dot" aria-label="can evolve"></u>':'')+'<img src="'+petPicture(p)+'" alt="" draggable="false"><span class="den-stars">'+'★'.repeat(stars)+'</span><b>'+esc(p.name)+'</b><small>'+label+'</small></button>';
}
function pickPet(slot){
 const team=WonderGear.petTeam(S),owned=petOrder(ITEMS.filter(p=>p.type==='dragon'&&S.owned.includes(p.id)));
 popup('<h2>'+ (slot<3?'Primary Pet':'Pet Assist')+'</h2><div class="den-picker">'+owned.map(p=>petCard(p.id,"assignPet("+slot+",'"+p.id+"')",team.includes(p.id)?'Deployed':'Select',team[slot]===p.id)).join('')+'</div>'+(slot&&team[slot]?'<button onclick="assignPet('+slot+',null)">'+denPlain+'Remove</button>':''));
}
// Assist pages and the Synthesize room.
let assistPage=0,synthTier='Rare',synthPicks=[];
function assistTurn(n){const pages=WonderGear.assistPages.length;assistPage=(n+pages)%pages;cityPet()}
function synthSpares(){const from=WonderGear.synthChain[synthTier];return WonderGear.familiars.filter(p=>p.rarity===from&&WonderGear.petSpares(S,p.id)>0)}
function synthFree(id){return WonderGear.petSpares(S,id)-synthPicks.filter(x=>x===id).length}
function synthSet(tier){if(WonderGear.synthChain[tier]){synthTier=tier;synthPicks=[];cityPet()}}
function synthAdd(){
 // Fill the empty places, taking from the pets with the most spare copies first.
 while(synthPicks.length<WonderGear.synthNeed){const next=synthSpares().filter(p=>synthFree(p.id)>0).sort((a,b)=>synthFree(b.id)-synthFree(a.id))[0];if(!next)break;synthPicks.push(next.id)}
 if(!synthPicks.length)toast('No spare '+WonderGear.synthChain[synthTier]+' copies yet. Summon pets to get them.');
 cityPet();
}
function synthDrop(i){synthPicks.splice(i,1);cityPet()}
function synthShow(results){
 const one=results.length===1,r=results[0],p=item(r.id),[tag,key]=petRarity[p.rarity]||[p.rarity,'r'];
 const body=one?'<em class="den-rarity den-'+key+'">'+tag+'</em><div class="den-burst"><img src="'+petPicture(p)+'" alt="'+esc(p.name)+'"></div><h3>'+esc(p.name)+'</h3><b class="den-tag '+(r.isNew?'o':'v')+'">'+(r.isNew?'New pet!':'Already yours · +1 spare copy')+'</b>'
  :'<div class="den-picker">'+results.map(x=>petCard(x.id,'',x.isNew?'New!':'+1 copy')).join('')+'</div>';
 popup('<div class="den-congrats" onclick="$(\'#modal\').close()"><h2>Congratulations</h2>'+body+'<small>Tap anywhere to close</small></div>');
}
function synthRun(batch){
 const need=WonderGear.synthNeed,results=[];
 if(batch){synthPicks=[];for(;;){while(synthPicks.length<need){const next=synthSpares().filter(p=>synthFree(p.id)>0).sort((a,b)=>synthFree(b.id)-synthFree(a.id))[0];if(!next)break;synthPicks.push(next.id)}
   if(synthPicks.length<need)break;const r=WonderGear.synthesizePet(S,synthTier,synthPicks);synthPicks=[];if(!r)break;results.push(r)}}
 else{if(synthPicks.length<need){toast('Add '+need+' spare copies first.');return}const r=WonderGear.synthesizePet(S,synthTier,synthPicks);if(r)results.push(r)}
 synthPicks=[];
 if(!results.length){toast('Not enough spare '+WonderGear.synthChain[synthTier]+' copies ('+need+' needed).');cityPet();return}
 save();cityPet();synthShow(results);
}
function petFeed(){
 // one tap feeds up to ten levels, while treats and gold last
 const from=WonderGear.petLevel(S,petFocus);let n=0;while(n<10&&WonderGear.trainPet(S,petFocus))n++;
 if(n){save();cityPet();toast('Lv. '+from+' → '+(from+n))}
}
function petUnlock(){
 const p=item(petFocus);
 if(typeof MrPets!=='undefined'&&MrPets.is(p.id)){mrPetsOpen(p.id,'cityPet');return}
 if(p.rarity==='Legendary'||S.owned.includes(p.id)||S.gold<p.cost)return;
 S.gold-=p.cost;S.owned.push(p.id);save();cityPet();
}
function starPet(){
 const stars=S.petStars?.[petFocus]||0,price=10*(stars+1);
 if(petFocus==='d1'){
  if(!WonderGear.evolveEmber(S))return;
 }else{
  if(WonderGear.familiarById?.[petFocus]||WonderGear.familiars.some(p=>p.id===petFocus)){if(!WonderGear.starFamiliar(S,petFocus))return}
  else{const eq=WonderGear.state(S);
  if(!S.owned.includes(petFocus)||stars>=6||eq.materials.shard<price)return;
  eq.materials.shard-=price;S.equipment=eq;(S.petStars??={})[petFocus]=stars+1}
 }
 save();cityPet();
}
function forgePetBadge(){
 const r=WonderGear,rank=r.badgeRank(S,petFocus),price=r.badgeCost(S,petFocus);
 if(!S.owned.includes(petFocus)||rank>=20||r.bagCount(S,'badgeOre')<price)return;
 r.bagTake(S,'badgeOre',price);(S.petBadges??={})[petFocus]=rank+1;save();cityPet();
}
function petRebirthGo(){
 if(!WonderGear.rebirthPet(S,petFocus))return;
 save();const n=WonderGear.petRebirth(S,petFocus);cityPet();
 resultShow({title:'Reborn!',kicker:item(petFocus).name,win:true,stars:Math.min(3,n),body:'<p class="pr-note">Rebirth '+n+' · level cap <b>'+WonderGear.petCapOf(S,petFocus)+'</b> · ATK <b>+'+Math.round(n*WonderGear.petRebirthAtk*100)+'%</b></p>',buttons:[['Confirm','gold','']]});
}
function cityPet(){
 petArtVars();
 const stripBefore=document.querySelector('.spirit-room.den .den-strip'),stripX=stripBefore?stripBefore.scrollLeft:0,stripPage=document.querySelector('.spirit-room.den')?.dataset?.page;
 const rules=WonderGear,team=rules.petTeam(S),pets=petOrder(ITEMS.filter(p=>p.type==='dragon'));
 if(!petFocus||petPage==='Formation'&&!team.slice(0,3).includes(petFocus))petFocus=S.dragon;
 if(petPage==='Badge'&&emblemFilter!=='All'&&item(petFocus).rarity!==emblemFilter)petFocus=(pets.find(p=>p.rarity===emblemFilter&&S.owned.includes(p.id))||pets.find(p=>p.rarity===emblemFilter))?.id||S.dragon;
 const p=item(petFocus),owned=S.owned.includes(p.id),lv=rules.petLevel(S,p.id),atk=rules.petAttack(S,p.id),rank=rules.badgeRank(S,p.id),stars=petStarCount(p.id);
 const [tag,key]=petRarity[p.rarity]||[p.rarity,'r'],kind=p.title.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
 const fam=rules.familiars.some(q=>q.id===p.id),shards=rules.state(S).materials.shard,starShards=p.id==='d1'?S.emberShards||0:fam?rules.petStarFund(S,p.id):shards,teamAtk=rules.petTeamAttack(S);
 const switchTo=(page,id)=>"petTab('"+page+"','"+id+"')";
 const art=(q,cls)=>(cls.startsWith('den-main')&&typeof petEvoAura==='function'?petEvoAura(q.id):'')+'<img class="'+cls+'" src="'+petPicture(q)+'" alt="'+esc(q.name)+'" draggable="false">';
 const strip=(list,page)=>'<div class="den-strip">'+list.map(q=>petCard(q.id,switchTo(page,q.id),S.owned.includes(q.id)?'Lv. '+rules.petLevel(S,q.id):'Locked',q.id===p.id,(page==='Gallery'||page==='Evolve')&&typeof PetEvo!=='undefined'&&PetEvo.can(S,q.id))).join('')+'</div>';
 const lineup='<div class="den-lineup">'+team.slice(0,3).map((id,i)=>'<div>'+petCard(id,id?switchTo('Formation',id):'pickPet('+i+')',id?'Lv. '+rules.petLevel(S,id):'Deploy',id===p.id)+(id?'<button class="den-link" onclick="pickPet('+i+')">'+denPlain+'Replace</button>':'<span class="den-link"></span>')+'</div>').join('')+'</div>';
 const power=n=>'<div class="den-power kit-tag">⚔ <b>'+fmt(n)+'</b></div>';
 const up=n=>'<i class="den-up">▲ '+n+'</i>';
 const gem='<span class="den-gem" aria-hidden="true">◆</span>';
 // One purchase line: what you have, what it costs, and the golden button.
 const buy=(m)=>'<div class="den-cost">'+(m.max?'Maximum reached':m.icon+'<b class="'+(m.have<m.cost?'low':'')+'">'+fmt(m.have)+'</b> / '+fmt(m.cost)+' '+m.unit)+'</div>'+(!m.max&&owned&&m.get&&(m.have<m.cost||m.off)?'<button class="den-gold" onclick="'+(m.have<m.cost?m.get:'goldInfo()')+'">'+denPlain+(m.have<m.cost?m.getn:'Get gold')+'</button>':'<button class="den-gold" onclick="'+m.act+'" '+(m.max||m.have<m.cost||m.off?'disabled':'')+'>'+denPlain+(m.max?'Max':m.label)+'</button>');
 const cap=rules.petCapOf(S,p.id),reb=rules.petRebirth(S,p.id),fc=rules.petFeedCost(S,p.id),rc=rules.petRebirthCost(S,p.id),treats=rules.bagCount(S,'petTreat'),stones=rules.bagCount(S,'rebirthStone');
 // Feeding: gold + Pet Treats; at the cap the button turns into Rebirth (Rebirth Stones + gold) until the last rebirth.
 const atCap=lv>=cap,canReborn=atCap&&reb<rules.petRebirthMax;
 const feedOffer=canReborn?{have:stones,cost:rc.stones,unit:'stones · '+fmt(rc.gold)+' gold',label:'Rebirth',act:'petRebirthGo()',get:"bagOpen('i:rebirthStone')",getn:'Get stones',icon:bagIcon('rebirthStone'),off:!owned||S.gold<rc.gold}
  :{have:treats,cost:fc.treats,unit:'treats · '+fmt(fc.gold)+' gold',max:atCap,label:'Fast Feed',act:'petFeed()',get:"bagOpen('i:petTreat')",getn:'Get treats',icon:bagIcon('petTreat'),off:!owned||S.gold<fc.gold};
 const offers={
  Feeding:feedOffer,
  Stars:{have:starShards,cost:fam?rules.petStarCost(S,p.id)??0:10*(stars+1),unit:p.id==='d1'?'Ember shards':fam?esc(p.name)+' shards':'shards',max:stars>=6,label:'Star-up',act:'starPet()',get:"go('citySummon')",getn:'Get shards',icon:gem,off:!owned},
  Badge:{have:rules.bagCount(S,'badgeOre'),cost:rules.badgeCost(S,p.id),unit:'ore',max:rank>=20,label:'Forge Badge',act:'forgePetBadge()',get:"bagOpen('i:badgeOre')",getn:'Get ore',icon:bagIcon('badgeOre'),off:!owned}
 };
 let body,top='';
 if(petPage==='Formation'){
  const flank=team.slice(0,3).filter(id=>id&&id!==p.id).map(id=>item(id));
  top=power(teamAtk)+'<button class="den-rec" onclick="recommendPets()">'+denPlain+'<i>'+wico('paw')+'</i>Best team</button>';
   if(petMode!=='Gear')petMode='Feeding';
   const slot=team.indexOf(p.id),modes='<div class="den-modes">'+[['Feeding',"petMode='Feeding';cityPet()"],['Gear',"petMode='Gear';cityPet()"],['Talent','talentGo('+slot+')']].map(([x,act])=>'<button aria-pressed="'+(x===petMode)+'" onclick="'+act+'">'+denPlain+'Pet '+x+'</button>').join('')+'</div>';
   if(petMode==='Gear'){
    const levels=rules.petGearLevels(S,slot),bonus=rules.petGearBonus(S,slot);if(!(gearPick>=0&&gearPick<levels.length))gearPick=0;
    const piece=rules.petGearPieces[gearPick],lvl=levels[gearPick],cost=rules.petGearCost(lvl),step=rules.petGearStep[piece.stat],label={atk:'Pet ATK',hp:'Hero HP',def:'Hero DEF'}[piece.stat];
    const tile=n=>'<button class="den-gear'+(levels[n]?'':' den-gear-none')+'" aria-pressed="'+(n===gearPick)+'" aria-label="'+rules.petGearPieces[n].name+', level '+levels[n]+'" onclick="gearPick='+n+';cityPet()">'+denPlain+denIcon('gear',n,4,2)+'<em>'+(levels[n]?'T'+rules.petGearTier(levels[n]):'')+'</em><b>'+(levels[n]?'+'+levels[n]:'Forge')+'</b></button>';
    body='<div class="den-stage den-gearstage"><div class="den-gearcol">'+[0,1,2,3].map(tile).join('')+'</div><span class="den-glow"></span>'+art(p,'den-main')+'<div class="den-gearcol den-right">'+[4,5,6,7].map(tile).join('')+'</div></div><div class="kit-plate den-plate"><div class="den-head"><em class="den-rarity den-'+key+'">'+tag+'</em><div><h2>'+esc(p.name)+' · Slot '+(slot+1)+'</h2></div></div>'
     +'<section class="den-panel den-gearinfo"><h3>'+piece.name+' · '+(lvl?'T'+rules.petGearTier(lvl)+' +'+lvl:'not forged yet')+'</h3><p>'+label+' <b>+'+fmt(lvl*step)+'</b>'+(cost?' ▲ <b>+'+fmt((lvl+1)*step)+'</b>':' · highest level')+'</p><p>Set: lowest tier <b>T'+bonus.tier+'</b> · this pet\'s bolts <b>+'+bonus.dmg+'%</b> <u onclick="petGearSetInfo()">How sets work</u></p></section>'
     +'<div class="den-cost">'+(cost?uiIcon('gold')+'<b class="'+(S.gold<cost.gold?'low':'')+'">'+fmt(S.gold)+'</b> / '+fmt(cost.gold)+' gold'+(cost.shard?' · '+gem+'<b class="'+(shards<cost.shard?'low':'')+'">'+shards+'</b> / '+cost.shard+' shards':''):'Highest level reached')+'</div>'
     +'<div class="den-actions"><button class="den-gold" onclick="petGearUp(1)" '+(cost?'':'disabled')+'>'+denPlain+(lvl?'Upgrade':'Forge')+'</button><button class="den-gold" onclick="petGearUp(10)" '+(cost?'':'disabled')+'>'+denPlain+'×10</button></div></div>'
     +modes+lineup;
   }else
  body='<div class="den-stage">'+flank.map((q,i)=>art(q,'den-flank den-flank-'+i)).join('')+'<span class="den-glow"></span>'+art(p,'den-main')+'</div><div class="kit-plate den-plate"><div class="den-head"><em class="den-rarity den-'+key+'">'+tag+'</em><div><h2>'+esc(p.name)+'</h2></div></div>'
   +'<div class="den-exp"><small>LEVEL</small><span><i style="width:'+lv/cap*100+'%"></i><b>'+lv+' / '+cap+'</b></span>'+(reb?'<em class="den-reborn">✦ Rebirth '+reb+' · ATK +'+Math.round(reb*rules.petRebirthAtk*100)+'%</em>':'')+'</div>'
   +'<div class="den-stats"><span>ATK : <b>'+fmt(atk)+'</b>'+(lv<cap?up(12):'')+'</span><span>BADGE : <b>+'+rank*5+'</b>'+(rank<20?up(5):'')+'</span><span>STARS : <b>+'+stars*30+'</b>'+(stars<6?up(30):'')+'</span><span>TEAM : <b>'+fmt(teamAtk)+'</b></span></div>'
   +'<div class="den-starup">'+buy(offers.Feeding)+'</div></div>'
   +modes
   +lineup;
 }else if(petPage==='Assist'){
  top=power(teamAtk);
  const pages=rules.assistPages,open=rules.assistSlots(S)/12,roman=['I','II','III','IV'];
  if(assistPage>=pages.length)assistPage=0;
  const first=3+assistPage*12,locked=assistPage>=open;
  const cells=locked?'<p class="den-lock">Page '+roman[assistPage]+' opens at hero level '+pages[assistPage]+'.</p>'
   :'<div class="den-assists">'+team.slice(first,first+12).map((id,i)=>'<div>'+petCard(id,'pickPet('+(first+i)+')',id?'Lv. '+rules.petLevel(S,id):'Assign')+(id?'<button class="den-link" onclick="pickPet('+(first+i)+')">'+denPlain+'Replace</button>':'<span class="den-link"></span>')+'</div>').join('')+'</div>';
  body='<section class="den-panel den-primary">'+lineup+'</section><section class="den-panel den-grow kit-plate den-plate"><h3 class="den-rule"><span>Pet Assist</span></h3>'+cells
   +'<div class="den-pager"><button aria-label="Previous page" onclick="assistTurn('+(assistPage-1)+')">'+denPlain+'◀</button>'+pages.map((lv,i)=>'<button aria-pressed="'+(i===assistPage)+'" class="'+(i>=open?'den-shut':'')+'" aria-label="Page '+roman[i]+(i>=open?', opens at level '+lv:'')+'" onclick="assistTurn('+i+')">'+denPlain+roman[i]+'</button>').join('')+'<button aria-label="Next page" onclick="assistTurn('+(assistPage+1)+')">'+denPlain+'▶</button></div></section>';
 }else if(petPage==='Gallery'){
  top=power(atk);
  const state=team.includes(p.id)?'Deployed':owned?'Collected':'Not collected';
  const head='<div class="den-head"><em class="den-rarity den-'+key+'">'+tag+'</em><div><h2>'+esc(p.name)+'</h2><small>'+kind+' · '+state+'</small></div></div>';
  body='<div class="den-stage den-solo"><span class="den-glow"></span>'+art(p,'den-main'+(owned?'':' den-dim'))+(owned?'':'<span class="den-notyet">' + wico('lock') + ' Not collected yet</span>')+'<div class="den-side"><button onclick="petTab(\'Summon\')">'+denPlain+'<i>'+wico('orb')+'</i>Summon</button><button onclick="petTab(\'Synthesize\')">'+denPlain+'<i>'+wico('renew')+'</i>Synthesize</button>'+(typeof petEvoView==='function'?(evoGo=>'<button onclick="petTab(\'Evolve\''+(evoGo?',\''+evoGo+'\'':'')+')">'+denPlain+'<i>'+wico('sprout')+'</i>Evolve'+(evoGo?'<u class="pe-dot" aria-label="can evolve"></u>':'')+'</button>')(PetEvo.can(S,p.id)?p.id:PetEvo.first(S)):'')+'</div><p class="den-starrow">'+(stars?'★'.repeat(stars):'<s>☆</s>')+(stars<6?'<u>▲</u>'+'★'.repeat(stars+1):'')+'</p></div>'
   +'<div class="kit-plate den-plate">'+head+'<section class="den-panel"><h3>Pet ATK <b>'+fmt(atk)+'</b>'+(stars<6?' ▲ <b>'+fmt(atk+30)+'</b>':'')+' <span>Star bonus <b>+'+stars*30+'</b>'+(stars<6?' ▲ <b>+'+(stars+1)*30+'</b>':'')+'</span></h3><div class="den-track">'+[1,2,3,4,5,6].map(n=>'<span class="'+(n<=stars?'on':'')+'"><small>★</small><b>+'+n*30+'</b></span>').join('')+'</div>'+petStatsLine(p.id)+(rules.petSpares(S,p.id)?'<p>Spare copies <b>×'+rules.petSpares(S,p.id)+'</b></p>':'')+(fam?'<div class="den-shardbar"><u style="width:'+Math.min(100,owned?rules.petShards(S,p.id)/(rules.petStarCost(S,p.id)||1)*100:rules.petShards(S,p.id)/rules.petShardNeed*100)+'%"></u><span>'+(owned?'Shards <b>'+fmt(rules.petShards(S,p.id))+'</b>'+(rules.petStarCost(S,p.id)?' / '+rules.petStarCost(S,p.id)+' for ★'+(stars+1):''):'Shards <b>'+rules.petShards(S,p.id)+'</b> / '+rules.petShardNeed+' to unlock')+'</span></div><p class="den-hint">'+(typeof MrPets!=='undefined'&&MrPets.is(p.id)?'Mythic Pet: its stars, forms and awakening come only from its three packs. It makes every pet stronger and gets its own active skill in battle.':owned?'Shards come from Pet Summon. A spare copy = '+rules.petShardNeed+' shards.':rules.petShardNeed+' shards from Pet Summon unlock this pet.')+'</p>':'')+'</section>'
   +'<div class="den-starup"><span class="den-orb">'+art(p,'')+'</span>'+(typeof MrPets!=='undefined'&&MrPets.is(p.id)?'<div class="den-cost">'+(owned?MrPets.stars(S,p.id)+'★ · Mythic packs':'Mythic Pet · sold in packs')+'</div><button class="den-gold" onclick="mrPetsOpen(\''+p.id+'\',\'cityPet\')">'+denPlain+(owned?'Packs':'View packs')+'</button>':p.rarity==='Legendary'&&!owned?'<div class="den-cost">Star Rites · Dragon Hoard only</div>':owned?buy(offers.Stars):buy({have:S.gold,cost:p.cost,unit:'gold',label:'Unlock',act:'petUnlock()',icon:uiIcon('gold')}))+'</div></div>'
   +strip(pets,'Gallery');
 }else if(petPage==='Talent'||petPage==='TalentShop'){
  const st=rules.talentState(S);if(!team[talentSlotPick])talentSlotPick=0;
  const v=st.slots[talentSlotPick],filled=v.cells.filter(Boolean).length,misc=n=>denIcon('misc',n,4,1);
  top='<div class="den-chips"><span>'+misc(0)+fmt(st.seals)+'</span><span>'+misc(1)+st.books+'</span><span>'+uiIcon('gold')+fmt(S.gold)+'</span></div>'+power(teamAtk);
  const slots='<div class="den-slots">'+[0,1,2].map(n=>'<button aria-pressed="'+(n===talentSlotPick)+'" '+(team[n]?'':'disabled')+' onclick="talentPickSlot('+n+')">'+(team[n]?'<img src="'+petPicture(item(team[n]))+'" alt="">':denPlain+'<i>+</i>')+'<b>Slot '+(n+1)+'</b></button>').join('')+'</div>';
  if(petPage==='Talent'){
   const cost=rules.learnCost(S,talentSlotPick),openCost=rules.openCellCost(v.open),can=rules.rollTalent(S,talentSlotPick,()=>0)!==null;
   if(!v.cells[talentCell])talentCell=-1;
   const cell=n=>{const id=v.cells[n];
    if(n>=v.open)return '<button class="den-hex den-shut" '+(n===v.open?'onclick="talentOpen()" aria-label="Open this cell for '+openCost+' seals"':'disabled aria-label="Closed cell"')+'>'+denPlain+'<i>' + wico('lock') + '</i>'+(n===v.open?'<small class="'+(st.seals<openCost?'low':'')+'">'+openCost+'</small>':'')+'</button>';
    if(!id)return '<button class="den-hex den-free" disabled aria-label="Empty cell">'+denPlain+'</button>';
    return '<button class="den-hex" aria-pressed="'+(n===talentCell)+'" aria-label="'+talentOf(id).name+(v.locks.includes(n)?', locked':'')+'" onclick="talentCell='+n+';talentTab=\'Common\';cityPet()">'+denPlain+talentIcon(id)+(v.locks.includes(n)?'<u>' + wico('lock') + '</u>':'')+'</button>'};
   const round=(icon,label,act)=>'<button onclick="'+act+'">'+denPlain+'<i>'+icon+'</i>'+label+'</button>';
   let panel;
   if(talentPending){const r=talentPending.roll,t=talentOf(r.id);
    panel='<small class="den-kind">Prophecy · not inscribed yet</small><div class="den-trow">'+talentIcon(t.id)+'<div><b>'+t.name+'</b><small>'+(t.kind==='atk'?'Attack':'Guard')+' · passive</small><p>'+t.text+'</p></div></div><p>'+(r.replaces?'It would replace <b>'+talentOf(r.replaces).name+'</b>.':'It would fill an empty cell.')+'</p><div class="den-actions"><button class="den-gold" onclick="talentKeep(true)">'+denPlain+'Keep</button><button class="den-plain" onclick="talentKeep(false)">'+denPlain+'Let go</button></div>';
   }else if(talentTab==='Supreme'){
    panel='<div class="den-trow">'+misc(2)+'<div><b>'+rules.talentSupreme.name+'</b><small>Supreme · '+(filled>=rules.talentSupremeAt?'awake':'asleep')+'</small><p>'+rules.talentSupreme.text+'</p></div></div><div class="den-exp"><small>TALENTS</small><span><i style="width:'+Math.min(100,filled/rules.talentSupremeAt*100)+'%"></i><b>'+filled+' / '+rules.talentSupremeAt+'</b></span></div>';
   }else if(talentCell>=0){const t=talentOf(v.cells[talentCell]),locked=v.locks.includes(talentCell);
    panel=talentRow(t)+(locked?'<p class="den-hint">Locked: Learn will not overwrite it. Each lock makes Learn 50% dearer.</p>':'')+'<div class="den-actions"><button class="den-plain" onclick="talentLock()">'+denPlain+(locked?'🔓 Unlock':wico('lock') + ' Lock')+'</button><button class="den-plain" onclick="talentForget()">'+denPlain+'Forget</button></div>';
   }else panel='<p class="den-hint">'+(filled?'Tap a talent to read it, lock it or forget it.':'No talent yet. Tap Learn to inscribe a random one.')+'</p>'+(filled&&!v.cells.some((id,n)=>n<v.open&&!id)?'<p class="den-hint"><b>All cells are full: Learn replaces a random unlocked talent.</b></p>':'')+(v.target?'<p class="den-hint">Learn target: <b>'+talentOf(v.target).name+'</b></p>':'');
   body='<div class="den-hexes">'+Array.from({length:rules.talentCells},(_,n)=>cell(n)).join('')+'</div>'
    +'<div class="den-rounds"><span>'+round(wico('report'),'Log','talentLogShow()')+round(wico('book'),'Guide','talentGuide()')+'</span><span>'+round(wico('star'),'Target','talentTargetPick()')+round(wico('purse'),'Shop',"petTab('TalentShop')")+'</span></div>'
    +'<div class="den-modes den-two">'+['Common','Supreme'].map(x=>'<button aria-pressed="'+(x===talentTab&&!talentPending)+'" onclick="talentTab=\''+x+'\';cityPet()">'+denPlain+x+(x==='Common'?' Talents':' Talent')+'</button>').join('')+'</div>'
    +'<div class="kit-plate den-plate den-tplate"><section class="den-panel den-grow den-tpanel">'+panel+'</section>'
    +'<div class="den-learn"><span class="den-cost">'+misc(0)+'<b class="'+(st.seals<cost?'low':'')+'">'+fmt(st.seals)+'</b> / '+cost+'</span><button class="den-gold" onclick="talentLearn()" '+(talentPending||!can||st.seals<cost||talentProphecy&&st.books<1?'disabled':'')+'>'+denPlain+'Learn</button><button class="den-check" aria-pressed="'+talentProphecy+'" onclick="talentProphecy=!talentProphecy;cityPet()">'+denPlain+'<i></i>Prophecy<small>'+misc(1)+'×'+st.books+'</small></button></div></div>'
    +slots;
  }else{
   const empty=v.cells.some((id,n)=>n<v.open&&!id);
   const ware=(id,icon,name,price,note,off,kind='')=>'<button class="den-ware'+(off?' den-off':'')+(kind==='top'?' den-topware':'')+'" onclick="talentWare(\''+id+'\')">'+denPlain+'<b>'+name+'</b><span class="den-wareart">'+icon+(kind?'<i class="den-kindchip" aria-hidden="true">'+(kind==='top'?'★':'')+'</i>':'')+'</span><small>'+note+'</small><em>'+misc(0)+fmt(price)+'</em></button>';
   body='<div class="den-shophead">'+artImage('pairs-sprout','Sprout the shopkeeper')+'<div><button class="den-plain" onclick="talentExchange()">'+denPlain+'✦ Fragment exchange</button></div></div>'
    +slots
    +'<div class="den-wares">'+ware('book',misc(1),'Prophecy Book',rules.talentBook,'Shows a Learn result first',st.seals<rules.talentBook)+(typeof petEvoWares==='function'?petEvoWares():'')
    +rules.petTalents.map(t=>{const has=v.cells.includes(t.id),price=rules.talentPrice(t.id);return ware(t.id,talentIcon(t.id),t.name,price,has?'In Slot '+(talentSlotPick+1)+' already':empty?talentKind(t):'No empty cell',has||!empty||st.seals<price,t.top?'top':t.kind)}).join('')+'</div>';
  }
 }else if(petPage==='Summon'){
  // Pet Summon lives in the room now: Moon Pearls in, shards of a random familiar out (50 unlock it).
  const odds=[['Common','c',45],['Rare','r',35],['Epic','e',16],['Super Rare','s',4]],have=WonderGear.familiars.filter(q=>S.owned.includes(q.id)).length;
  const call=(n)=>'<button class="den-gold" onclick="summonPets('+n+')" '+((S.pearls||0)<n*WonderGear.summonWells.basic.unit?'disabled':'')+'>'+denPlain+'Summon ×'+n+'<small>'+fmt(n*WonderGear.summonWells.basic.unit)+' pearls</small></button>';
  body='<div class="den-forge den-summon"><div class="den-ring"><span class="den-card den-s den-mystery"><em>Pet</em><i>?</i></span></div><div class="kit-plate den-plate"><p class="den-banner">Summon a random pet with Moon Pearls</p>'
   +'<div class="den-odds">'+odds.map(([name,key,n])=>'<span class="den-'+key+'"><b>'+n+'%</b><small>'+name+'</small></span>').join('')+'</div>'
   +'<div class="den-cost">'+uiIcon('pearl')+'<b class="'+((S.pearls||0)<10?'low':'')+'">'+fmt(S.pearls||0)+'</b> Moon Pearls · collected <b>'+have+'</b> / '+WonderGear.familiars.length+'</div>'
   +'<div class="den-actions">'+call(1)+call(10)+'</div>'
   +'<p class="den-note">Every draw gives shards of one pet: 50 shards unlock it, more raise its stars.</p></div></div>';
 }else if(petPage==='Evolve'){top=power(atk);body=petEvoView(p,strip(pets,'Evolve'));   // Pet Evolution (petevo.js)
 }else if(petPage==='Synthesize'){
  const need=rules.synthNeed,from=rules.synthChain[synthTier],[stag,skey]=petRarity[synthTier],[,fkey]=petRarity[from];
  synthPicks=synthPicks.filter((id,i)=>rules.petSpares(S,id)>=synthPicks.slice(0,i+1).filter(x=>x===id).length).slice(0,need);
  const total=synthSpares().reduce((n,q)=>n+rules.petSpares(S,q.id),0);
  const slot=i=>{const id=synthPicks[i];if(!id)return '<button class="den-card den-empty" aria-label="Add a spare copy" onclick="synthAdd()">'+denPlain+'<i>+</i></button>';const q=item(id);return '<button class="den-card den-'+fkey+'" aria-label="Remove '+esc(q.name)+'" onclick="synthDrop('+i+')"><img src="'+petPicture(q)+'" alt=""><b>'+esc(q.name)+'</b></button>'};
  body='<div class="den-synth"><div class="den-tiers">'+['Super Rare','Epic','Rare'].map(t=>'<button aria-pressed="'+(t===synthTier)+'" onclick="synthSet(\''+t+'\')">'+denPlain+t+'</button>').join('')+'</div>'
   +'<div class="den-forge"><div class="den-ring"><span class="den-card den-'+skey+' den-mystery"><em>'+stag+'</em><i>?</i></span></div><div class="kit-plate den-plate"><p class="den-banner">Six '+from+' copies make one '+synthTier+' pet</p>'
   +'<div class="den-mats den-two">'+slot(0)+slot(1)+'</div><div class="den-mats">'+[2,3,4,5].map(slot).join('')+'</div>'
   +'<p class="den-note">Spare copies: <b>'+total+'</b> / '+need+'</p>'
   +'<div class="den-actions"><button class="den-gold" onclick="synthRun(true)" '+(total<need?'disabled':'')+'>'+denPlain+'Batch</button><button class="den-gold" onclick="synthAdd()" '+(synthPicks.length>=need?'disabled':'')+'>'+denPlain+'Add</button><button class="den-gold" onclick="synthRun(false)" '+(synthPicks.length<need?'disabled':'')+'>'+denPlain+'Synthesize</button></div>'
   +'<p class="den-note">Spare copies come from Pet Eggs and the Mark Shop.</p></div></div></div>';
 }else{
  top=power(atk+rank*5);
  const head='<div class="den-head"><em class="den-rarity den-'+key+'">'+tag+'</em><div><h2>'+esc(p.name)+' Badge · Lv. '+rank+'</h2><small>Exclusive to '+esc(p.name)+'</small></div></div>';
  body='<div class="den-stage den-solo"><span class="den-glow"></span>'+art(p,'den-main'+(owned?'':' den-dim'))+(owned?'':'<span class="den-notyet">' + wico('lock') + ' Not collected yet</span>')+'</div>'
   +'<div class="kit-plate den-plate">'+head+'<section class="den-panel"><p>Bonus ATK <b>+'+rank*5+'</b>'+(rank<20?' → <b>+'+(rank+1)*5+'</b>':'')+'</p><div class="den-exp"><small>RANK</small><span><i style="width:'+rank/20*100+'%"></i><b>'+rank+' / 20</b></span></div></section>'
   +'<div class="den-starup"><span class="den-orb">'+art(p,'')+'</span>'+(owned?buy(offers.Badge):'<div class="den-cost">Unlock this pet in Gallery first</div>')+'</div></div>'
   +strip(pets.filter(q=>emblemFilter==='All'||q.rarity===emblemFilter),'Badge')
   +'<div class="den-filters">'+['All',...['Common','Rare','Epic','Super Rare','Legendary','Mythic'].filter(r=>pets.some(q=>q.rarity===r))].map(f=>'<button aria-pressed="'+(emblemFilter===f)+'" onclick="emblemFilter=\''+f+'\';petStripReset=true;cityPet()">'+denPlain+f+'</button>').join('')+'</div>';
 }
 const side=petPage==='Synthesize'||petPage==='Summon'||petPage==='Evolve',inner=petPage==='Talent'||petPage==='TalentShop';   // side rooms of the Gallery and of Formation
 $('#main').innerHTML='<section class="spirit-room den" data-page="'+petPage+'"><div class="den-top"><strong class="den-ribbon">'+(petPage==='TalentShop'?'Talent Shop':petPage)+'</strong>'+top+'</div><div class="den-body">'+body+'</div><div class="spirit-nav wing-bar">'+wingBar()+'<button data-back aria-label="'+(petPage==='TalentShop'?'Back to Talents':inner?'Back to Formation':side?'Back to Gallery':petBack==='wonders'?'Back to Wonders':'Back to city')+'" onclick="'+(petPage==='TalentShop'?'petTab(\'Talent\')':inner?'petTab(\'Formation\')':side?'petTab(\'Gallery\')':'petLeave()')+'">‹</button>'+petPages.map((page,i)=>'<button aria-pressed="'+(page===petPage||side&&page==='Gallery'||inner&&page==='Formation')+'" onclick="petTab(\''+page+'\')">'+(i?denPlain+'<span class="wb-ic">'+wico(['','book','friends','medal'][i])+'</span>':artImage('hud-pet',''))+page+'</button>').join('')+'</div></section>';
 {const st=document.querySelector('.spirit-room.den .den-strip');if(st&&stripX&&stripPage===petPage&&!petStripReset)st.scrollLeft=stripX;petStripReset=false}
}

let companionKey='elf',companionKeyNext='',companionMode='Upgrade',companionPick={};
const companionForms=['Classic','Moonlight','Sunfire'];
function companionModes(key){return key==='back'?['Tier-up','Looks','Equip']:['Upgrade','Tier-up','Looks','Equip']}
function companionTab(key,mode){
 if(!WonderGear.companionTypes[key])return;
 companionKey=key;
 if(mode==='Looks')mode='Looks';
 companionMode=companionModes(key).includes(mode)?mode:companionModes(key)[0];
 cityCompanion();
}
// Art for one appearance of a slot: its card picture, and what the home screen shows.
function companionIcon(key,id){
 if(key==='mount')return artPath(mounts.find(m=>m.id===id)?.icon||mounts[0].icon);
 if(key==='elf')return artPath(id==='dreamveil'?WonderGear.companionTypes.elf.art:'comp-elf-'+id);
 if(key==='footprint')return artPath('comp-step-'+id);
 return artPath('comp-icon-'+key+'-'+id);
}
function companionChoices(key){return key==='mount'?mounts.map(m=>({id:m.id,name:m.name,cost:m.cost,rite:m.rite,season:m.season,ed:m.ed})):WonderGear.companionSkins[key]||[];}
function companionOwns(key,id){return key==='mount'?ownsMount(id):WonderGear.ownsCompanionSkin(S,key,id);}
function companionWorn(key){return key==='mount'?(currentMount()?.id||''):(()=>{const v=WonderGear.companionState(S,key);return v.equipped?WonderGear.companionSkin(S,key).id:''})();}
function companionPicked(key){
 const list=companionChoices(key),pick=companionPick[key];
 return list.find(x=>x.id===pick)||list.find(x=>x.id===(key==='mount'?chosenMount().id:WonderGear.companionSkin(S,key)?.id))||list[0];
}
// Tapping an appearance she already owns puts it on at once (no second tap on Use); unowned ones are only previewed.
function pickCompanion(id){
 const key=companionKey;if(!companionChoices(key).some(x=>x.id===id))return;
 companionPick[key]=id;
 if(key!=='mount'&&companionOwns(key,id)&&companionWorn(key)!==id&&WonderGear.useCompanionSkin(S,key,id)){save();toast(companionChoices(key).find(x=>x.id===id).name+' is on');}
 cityCompanion();
}
function companionAction(action,arg){
 const r=WonderGear,key=companionKey,v=r.companionState(S,key);
 if(action==='upgrade'||action==='tier'){
  if(!r.improveCompanion(S,key,action==='tier'))return;
 }else if(action==='use'){
  const pick=companionPicked(key);
  if(key==='mount'){
   if(riteMountNote(mounts.find(m=>m.id===pick.id)))return;
   if(!ownsMount(pick.id)){if(S.gold<pick.cost){toast('Not enough gold');return}S.gold-=pick.cost;S.mountsOwned=[...new Set([...(S.mountsOwned||[]),pick.id])];}
   S.mountPick=pick.id;S.mountId=pick.id;delete S.ridingSilverTabby;
  }else if(pick.rite&&!companionOwns(key,pick.id)){toast(pick.rite+' exclusive · win it in Star Rites');return}
  else if(!r.useCompanionSkin(S,key,pick.id)){toast('Not enough gold');return}
 }else if(action==='remove'){
  if(key==='mount'){S.mountId='';delete S.ridingSilverTabby}
  else (S.companions??={})[key]={...v,equipped:false};
 }else return;
 save();cityCompanion();
}
// Fairy and footsteps beside Reina on the home screen. Cloak, back accessory and tail are part of her portrait.
// Footsteps on Reina, placed as the user sketched them: single marks that start between her feet and trail away
// behind her to the back-left, smaller with distance, visible beside her leg. (The diagonal trail picture
// comp-step-<id> is only for the cards.)
// Footprints shed little particles of their theme over the marks (2026-12-17, user: "do the footprints have stars, hearts?").
const STEP_FX={stars:'star',petals:'heart',embers:'ember',snow:'snow',leaves:'feather',ripples:'bubble',sparks:'spark',hearts:'heart',moons:'star',paws:'crystal',comet:'star',storm:'spark',lullaby:'star',aurora:'crystal',verdant:'feather',papillon:'heart',cinder:'ember'};
const STEP_FX_AT=[[68,66],[38,51],[39.5,24],[28.5,26],[20,16],[72.5,37]];
function stepFx(id){const kind=STEP_FX[id],k=typeof SUPFX_KINDS!=='undefined'?SUPFX_KINDS.indexOf(kind):-1;if(k<0)return '';let h='';
 for(let i=0;i<12;i++){const [x,y]=STEP_FX_AT[i%6],d=+(3.2+(i%4)*.7).toFixed(2),dx=((i*37)%15)-7,dy=((i*23)%9)-4;
  h+='<i style="left:'+(x+dx)+'%;top:'+(y+dy)+'%;--s:'+(.55+(i%3)*.15).toFixed(2)+';--r:'+((i*61)%360)+'deg;animation-duration:'+d+'s;animation-delay:-'+((i*1.13)%d).toFixed(2)+'s"></i>'}
 return '<span class="sfx sfx-'+kind+' step-sfx" style="--sfx:url('+artPath('supfx-parts')+');--k:'+(k/(SUPFX_KINDS.length-1)*100).toFixed(3)+'%">'+h+'</span>'}
function stepTrack(id,cls){
 const src=artPath('comp-step-'+id+'-mark');
 return '<span aria-hidden="true" class="step-track '+cls+'">'+[0,1,2,3,4,5].map(i=>'<img class="step-'+i+'" src="'+src+'" alt="">').join('')+stepFx(id)+'</span>';
}
// Paint order on the home screen: pets, footsteps, Reina, fairy. The track starts under her heel, so it is drawn
// before her and after the pets.
function cityCompanionEffects(keys=['elf','footprint']){
 return keys.map(key=>{
  const v=WonderGear.companionState(S,key);
  if(!v.equipped||v.hidden||key==='footprint'&&currentMount())return '';
  if(key==='footprint')return stepTrack(WonderGear.companionSkin(S,key).id,'home-steps');
  return '<span aria-hidden="true" class="city-companion-effect fx-'+key+'"><img src="'+companionIcon(key,WonderGear.companionSkin(S,key).id)+'" alt=""></span>';
 }).join('');
}
// Companion room (second pass 2026-12-05, user photos of the reference's Elf room): Upgrade (essence bar + charms),
// Tier-up (Spirit Tierstones, slot stats %), Looks (appearances by rarity with stars; wear / buy here too), Equip
// (six gear pieces). Rules in compup.js.
function cityCompanion(){
 const r=WonderGear,key=companionKey,t=r.companionTypes[key],v=r.companionState(S,key);
 if(companionMode==='Looks')companionMode='Looks';
 const list=companionChoices(key),pick0=companionPicked(key);
 const nav=Object.entries(r.companionTypes).map(([k,x])=>'<button aria-pressed="'+(k===key)+'" onclick="companionTab(\''+k+'\',companionMode)"><img src="'+companionIcon(k,k==='mount'?chosenMount().id:r.companionSkin(S,k).id)+'" alt=""><span>'+x.name+'</span>'+(CompUp.due(S,k)?'<i class="cu-dot"></i>':'')+((k==='cloak'||k==='mount')&&typeof rrTabTag==='function'?rrTabTag(k):'')+'</button>').join('');
 const modes='<div class="comp-modes">'+companionModes(key).map(m=>'<button aria-pressed="'+(m===companionMode)+'" onclick="companionTab(\''+key+'\',\''+m+'\')">'+m+(m==='Upgrade'&&CompUp.due(S,key)&&(!CompUp.upgradeWhy(S,key)&&rushHave(S,WonderGear.companionMat[key])>0||CompUp.charmsOf(key).some((_,i)=>!CompUp.charmWhy(S,key,i)))||m==='Tier-up'&&(key==='back'?CompUp.backDue(S)||CompUp.backSkillDue(S):!CompUp.tierWhy(S,key))||m==='Equip'&&CompUp.gearDue(S,key)||m==='Looks'&&CompUp.lookDue(S,key)?'<i class="cu-dot"></i>':'')+'</button>').join('')+'</div>';
 const top='<div class="comp-top"><strong>'+t.name+'</strong>'+[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([i,n])=>'<span>'+uiIcon(i)+fmt(n)+'</span>').join('')+'</div>';
 const foot=modes+'<div class="comp-nav"><button class="comp-back" data-back aria-label="Back to city" onclick="go(\'home\')">‹</button>'+nav+'</div>';
 const previous=document.querySelector?.('.comp-cards'),scroll=previous?.dataset?.key===key?previous.scrollLeft:0;
 if(companionMode==='Equip'){
  $('#main').innerHTML='<section class="comp-room cu-room" data-mode="Equip">'+top+cuEquipView(key)+foot+'</section>';return;
 }
 const look=registeredLook(),weapon=S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13);
 let pick=pick0,strip='',body;
 if(key==='back'&&companionMode!=='Equip'){
  const b=cuBackStrip(list,pick);pick=b.pick;strip=b.strip;
  body=companionMode==='Tier-up'?cuBackTierBody(pick):cuMorphBody(key,pick);
 }else if(companionMode==='Looks'){
  const rars=['SR','SSR','UR','MR'].filter(x=>list.some(y=>cuRarOf(key,y)===x));
  if(!rars.includes(cuRar))cuRar=cuRarOf(key,pick)||rars[0];
  if(cuRarOf(key,pick)!==cuRar){pick=list.find(y=>cuRarOf(key,y)===cuRar)||pick;companionPick[key]=pick.id;}
  const worn=companionWorn(key);
  const cards=list.filter(x=>cuRarOf(key,x)===cuRar).map(x=>{const own=companionOwns(key,x.id),st=x.rite?(Rites.skinOf?.(x.id)?Rites.skinTier(S,x.id):0):own?CompUp.stars(S,key,x.id):0;
   return '<button class="comp-card r-'+cuRar.toLowerCase()+'" aria-pressed="'+(x.id===pick.id)+'" onclick="pickCompanion(\''+x.id+'\')"><i class="cu-rb">'+cuRar+'</i><img src="'+companionIcon(key,x.id)+'" alt="" loading="lazy"><span>'+esc(x.name)+'</span>'+(worn===x.id?'<em>In use</em>':own?'<em class="st">'+st+'★</em>':'<em class="price">'+(x.rite?'Star Rites':x.mr?'MR item':fmt(x.cost))+'</em>')+'</button>'}).join('');
  strip='<div class="cu-rars">'+rars.map(x=>'<button aria-pressed="'+(x===cuRar)+'" onclick="cuRar=\''+x+'\';companionPick[companionKey]=null;cityCompanion()">'+x+'</button>').join('')+'</div><div class="comp-cards" data-key="'+key+'">'+cards+'</div>';
  const m=cuMorphBody(key,pick);body={stats:m.stats,action:m.action};
 }else body=companionMode==='Tier-up'?cuTierBody(key):cuUpgradeBody(key);
 if(companionMode!=='Looks'&&key!=='back')strip=body.strip||'';
 const fm=CompUp.formsOf(key).length&&companionMode==='Tier-up'?cuFormView(key,v.tier):null;
 const title=fm?fm.title:key==='back'?'T'+CompUp.backTier(S,pick.id)+' '+esc(pick.name):companionMode==='Upgrade'?'Lv.'+v.level+' '+esc(pick.name):companionMode==='Tier-up'?'T'+v.tier+' '+esc(pick.name):esc(pick.name);
 const cp=Object.entries(CompUp.slot(S,key).stats).reduce((a,[k,n])=>a+n*({attack:5,health:1/3,defense:4,penetration:3,elementalAttack:3,elementalDefense:3,accuracy:12,dodge:18}[k]||0),0);
 const preview=fm?fm.stage:key==='mount'?'<img class="comp-figure" src="'+mountedLookPath(pick.id)+'" alt="Reina riding '+esc(pick.name)+'">'
  :key==='elf'?'<img class="comp-figure comp-float" src="'+companionIcon(key,pick.id)+'" alt="'+esc(pick.name)+'">'
  :key==='footprint'?'<span class="cu-stepfig"><img class="comp-figure" src="'+registeredLookPath(look.dress,look.hair,weapon,'','')+'" alt="Reina">'+stepTrack(pick.id,'room-steps')+'</span>'
  :'<img class="comp-figure" src="'+registeredLookPath(look.dress,look.hair,weapon,'',wardrobeExtrasTag({[key]:pick.id}))+'" alt="Reina with '+esc(pick.name)+'">';
 $('#main').innerHTML='<section class="comp-room cu-room'+(key==='back'?' cu-back':'')+'" data-mode="'+companionMode+'">'+top
  +'<div class="comp-stage">'+((key==='cloak'||key==='mount')&&typeof rrHint==='function'?rrHint(key,'cityCompanion'):'')+'<h2>'+title+'</h2><b class="cu-cp">⚔ '+fmt(Math.round(cp))+'</b>'+(key!=='mount'?'<label class="cu-hide"><input type="checkbox" '+(v.hidden?'checked':'')+' onchange="cuHide(\''+key+'\',this.checked)"> Hide</label>':'')+preview+(companionMode==='Upgrade'?cuPrivRibbon():'')+(key==='back'?'<button class="cu-spsk" onclick="cuBackSkills()">'+denPlain+'<i>✦</i><span>Special Skill</span>'+(CompUp.backSkillDue(S)?'<em class="cu-dot"></em>':'')+'</button>':'')+'</div>'
  +strip
  +'<div class="comp-panel"><div class="comp-stats">'+body.stats+'</div><div class="comp-action">'+body.action+'</div></div>'
  +foot+'</section>';
 const st=document.querySelector?.('.comp-cards');if(st)st.scrollLeft=scroll;
}
function fmtCompanion(n){return Number(n.toFixed(1)).toLocaleString('en-US')}

const skinPages=[
 {name:'Wings',title:'Sunset Wings',grow:['Wings room',"wingRoomOpen('up','home')"],icon:'w3',art:['w3','w0','w2'],stats:['health','defense','dodge','critResistance']},
 {name:'Starforge',title:'Abyssal Arrow',grow:['Starforge room',"soulRoomOpen('up','home')"],icon:'hud-skin',art:['arrow'],stats:['attack','penetration','accuracy','dodge']},
 {name:'Holy Weapon',title:'Verdant Bow',grow:['Fashion · Bow',"skinToFashion('Weapons')"],icon:'gear-bow-t1',art:['gear-bow-t1','gear-bow-t3','gear-bow-t7'],stats:['attack','penetration','accuracy','crit','critResistance']},
 {name:'Pawlight',title:'Moonlight Aura',grow:['Pets · Feeding',"go('cityPet')"],icon:'hud-pet',art:['aura'],stats:['attack','health','penetration','defense','accuracy']},
 {name:'Sunring',title:'Starlight',grow:['Sunring room',"radRoomOpen('up','home')"],icon:'hud-dream',art:['radiance'],stats:['health','defense','dodge','critResistance']},
 {name:'Shield',title:'Antique Shield',grow:['Aegis room',"aegisRoomOpen('up','home')"],icon:'hud-reinforce',art:['shield'],stats:['attack','health','penetration','defense','shieldHealth']},
 {name:'Spectral Dragon',title:'Frostglass',grow:['Pets · Evolution',"petOpen('Evolve')"],icon:'familiar-15',art:['familiar-15','familiar-24','familiar-35'],stats:['attack','health','penetration','defense','elementalDefense']}
];
let skinTab=0,skinMode='Upgrade',skinVariant=0,skinHidden=false;
function switchSkin(index,mode,variant){
 if(index!==skinTab)skinHidden=false;
 skinTab=index;skinMode=mode;skinVariant=variant;citySkin();
}
function skinArtwork(page,variant){
 const id=page.art[variant]||page.art[0];
 if(id==='radiance')return '<img src="'+reinaLookPath(false)+'" alt="Reina">';
 if(id==='aura')return dragonSVG(item(S.dragon));
 if(id==='arrow')return '<span class="skin-arrow"><i></i></span>';
 if(id==='shield')return '<span class="skin-shield"><i>✧</i></span>';
 return artImage(id,page.title);
}
// Open the Fashion room on one tab (go('fashion') resets the tab to Garment). Painted heroes have their own room.
function fashionOpen(cat){go('fashion');if(!(typeof heroPainted==='function'&&heroPainted()))changeFashionTab(cat)}
// Appearance opens the real Fashion room on its Wings / Bow tab (the old in-room wardrobe was a dark v301 layout).
function skinToFashion(cat){skinMode='Upgrade';fashionOpen(cat)}
function openSkinAppearance(){skinToFashion(skinTab===0?'Wings':'Weapons')}
// Skin room = one clear overview of the seven spirit-gear rooms (2026-12-12, user: "every icon, unclear what it means"):
// each tab shows the room's own picture and name; the card says in plain words what it is, what it raises, its level,
// the stats it gives now, where its materials drop, and opens the room.
const SKIN_ROOMS=[
 {name:'Wings',room:'Wings room',R:()=>WingRoom,key:'WingRoom',k:'wings',unl:'wings',open:"wingRoomOpen('up','home')",art:()=>typeof wgWorn==='function'?wgWorn():'fashion-wing-37',what:'Wings on your back',text:'One level for all your wings. Feed Wing Plumes and feathers, collect rare wings for stars.',raise:'HP · DEF · Dodge · Crit RES',from:'Skyplume Spire, guardians'},
 {name:'Starforge',room:'Starforge room',R:()=>SoulRoom,key:'SoulRoom',k:'soul',unl:'soul',open:"soulRoomOpen('up','home')",art:()=>'soulforge-'+SoulRoom.look(S),what:'A floating relic at your side',text:'Raise its level with Starforge Essence and lost souls; rare relics add stars.',raise:'ATK · ARP · Accuracy · Dodge',from:'Starforge Hall, Star Rites'},
 {name:'Hallowed Weapon',room:'Hallowed Weapon room',R:()=>HolyRoom,key:'HolyRoom',k:'holy',unl:'holy',open:"holyRoomOpen('up','home')",art:()=>'holyweapon-'+HolyRoom.look(S),what:'Your holy weapon',text:'A second, sacred bow that grows with Hallowed Essence and emblems.',raise:'ATK · ARP · Accuracy · Crit Rate',from:'Hallowed Grove, Star Rites'},
 {name:'Pawlight',room:'Pawlight room',R:()=>AuraRoom,key:'AuraRoom',k:'aura',unl:'aura',open:"auraRoomOpen('up','home')",art:()=>'petaura-'+AuraRoom.look(S),what:'A glowing circle under your pets',text:'Pawlight Essence and ring spirits raise it; the chosen aura shines under your three pets.',raise:'ATK · HP · Accuracy · Crit Rate',from:'Aura Sanctum, Star Rites'},
 {name:'Sunring',room:'Sunring room',R:()=>RadRoom,key:'RadRoom',k:'radiance',unl:'rad',open:"radRoomOpen('up','home')",art:()=>'radiance-'+RadRoom.look(S),what:'A light under your feet',text:'Luminous Essence and star inscriptions raise it; the chosen sunring shines under you.',raise:'HP · DEF · Dodge · Crit RES',from:'Radiant Spire, Star Rites'},
 {name:'Aegis',room:'Aegis room',R:()=>AegisRoom,key:'AegisRoom',k:'aegis',unl:'aegis',open:"aegisRoomOpen('up','home')",art:()=>'aegis-'+AegisRoom.look(S),what:'Your shield',text:'Shield HP takes the hits first in every fight. Aegis Essence and elixirs raise it.',raise:'Shield HP · ATK · HP · ARP · DEF',from:'Aegis Bastion, daily Sky Cup'},
 {name:'Spirit Dragon',room:'Spirit Dragon room',R:()=>DragonRoom,key:'DragonRoom',k:'dragon',unl:'dragon',open:"dragonRoomOpen('up','home')",art:()=>'sdragon-'+DragonRoom.look(S),what:'A spirit dragon beside you',text:'Dragon Ascension Stones and crystals raise its tiers; rare dragons add stars.',raise:'ATK · HP · ARP · DEF · Element DEF',from:"Dragon's Lair, Dragon Hoard"}
];
function skinTry(f,d){try{return f()}catch(e){return d}}
// The dock's Skin button opens the upgrade room itself (user: "each of them is upgraded with materials"): the last room used, else the
// first one open on the Level road. The rooms' bottom switch (`sfSwitch`) shows these seven as picture tabs.
let skinLast='';
function skinOpen(){const ok=q=>typeof Unlocks==='undefined'||Unlocks.open(S,q.unl);const p=SKIN_ROOMS.find(q=>q.k===skinLast&&ok(q))||SKIN_ROOMS.find(ok)||SKIN_ROOMS[0];const f={wings:'wingRoomOpen',soul:'soulRoomOpen',holy:'holyRoomOpen',aura:'auraRoomOpen',radiance:'radRoomOpen',aegis:'aegisRoomOpen',dragon:'dragonRoomOpen'}[p.k];skinTry(()=>({wingRoomOpen:typeof wingRoomOpen==='function'&&wingRoomOpen,soulRoomOpen:typeof soulRoomOpen==='function'&&soulRoomOpen,holyRoomOpen:typeof holyRoomOpen==='function'&&holyRoomOpen,auraRoomOpen:typeof auraRoomOpen==='function'&&auraRoomOpen,radRoomOpen:typeof radRoomOpen==='function'&&radRoomOpen,aegisRoomOpen:typeof aegisRoomOpen==='function'&&aegisRoomOpen,dragonRoomOpen:typeof dragonRoomOpen==='function'&&dragonRoomOpen})[f]('up','home'),null)}
// Daily dungeon of the room (user 2026-12-12, photos of the reference's Auto Sweep: "materials come every day from the dungeons,
// swept; how much depends on the sweep level"): one line above the room tabs: its Material Dungeon at the best 3-star difficulty,
// attempts today, what one sweep brings, and Sweep (all attempts left) / Challenge (opens the dungeon) / + (buy attempts).
const SKIN_DUN={wings:'wing',soul:'soul',holy:'holy',aura:'aura',radiance:'rad',aegis:'aegis',dragon:'dragon'};
function skinDunBar(here){if(typeof MatDun==='undefined')return '';const d=MatDun.get(SKIN_DUN[here]);if(!d)return '';const lv=level(),best=MatDun.best(S,d.id,lv),left=Math.max(0,MatDun.left(S,d.id)),locked=lv<d.open[0];
 const l=MatDun.lootOf(d.id,Math.max(0,best)),per=best>=0?l.mat*MatDun.sweepMul:0;
 const btn=locked?'<span class="sd2-not">' + wico('lock') + ' Lv. '+d.open[0]+'</span>':best>=0&&left>0?'<button class="sd2-go" onclick="skinDunSweep(\''+here+'\')">'+denPlain+'Sweep ×'+left+'</button>':best<0?'<button class="sd2-go v" onclick="skinDunGo(\''+d.id+'\')">'+denPlain+'Challenge</button>':'<button class="sd2-go v" onclick="matBuyPop(\''+d.id+'\')">'+denPlain+'+ Attempts</button>';
 return '<div class="sd2-bar"><span class="sd2-ico">'+bagIcon(d.mat)+'</span><span class="sd2-txt"><b>'+esc(d.name)+(best>=0?' · '+MatDun.diffs[best]:'')+(locked?'':' <i class="sd2-n">'+left+'/'+MatDun.free+'</i>')+'</b><small>'+(locked?'Opens at Lv. '+d.open[0]:best>=0?'Today '+left+'/'+MatDun.free+' · +'+fmt(per)+' a sweep':'Win three stars to sweep · Today '+left+'/'+MatDun.free)+'</small></span>'+btn+'</div>'}
function skinDunGo(id){matPick=id;matDiff=-1;if(typeof playSection!=='undefined')playSection=0;go('cityGameplay')}
function skinDunSweep(here){const d=MatDun.get(SKIN_DUN[here]),lv=level(),best=MatDun.best(S,d.id,lv);if(best<0)return;const all=[];while(MatDun.left(S,d.id)>0){const r=MatDun.raid(S,d.id,best,0,lv);if(!r)break;all.push({id:d.id,...r});if(typeof trailTick==='function')trailTick('matdun')}if(!all.length)return;save();render();matSweepShow(all,{})}
function skinTabs(here){skinLast=here;return skinDunBar(here)+'<div class="wg-rooms sk2-tabs">'+SKIN_ROOMS.map(q=>{const r=skinTry(q.R,null),ok=typeof Unlocks==='undefined'||Unlocks.open(S,q.unl),due=ok&&r&&skinTry(()=>r.due(S),false),on=q.k===here;return '<button class="sk2-tab'+(on?' on':'')+(ok?'':' locked')+'" aria-pressed="'+on+'" onclick="'+(on?'':q.open.replace(",'home'",''))+'">'+denPlain+'<img src="'+artPath(skinTry(q.art,'hud-skin'))+'" alt="">'+'<span>'+q.name+'</span>'+(due?'<i class="sk2-dot"></i>':'')+(ok?'':'<i class="sk2-lock">' + wico('lock') + '</i>')+(typeof rrTabTag==='function'?rrTabTag({wings:'wings',soul:'soul',holy:'bow',aegis:'shield',dragon:'dragon',aura:'aura',radiance:'radiance'}[q.k]):'')+'</button>'}).join('')+'</div>'}
function citySkin(){
 if(skinMode==='Appearance')return reinaAtelier();
 skinTab=Math.max(0,Math.min(SKIN_ROOMS.length-1,skinTab|0));
 const p=SKIN_ROOMS[skinTab],R=skinTry(p.R,null);
 const open=typeof Unlocks==='undefined'||Unlocks.open(S,p.unl),u=typeof Unlocks!=='undefined'?Unlocks.get(p.unl):null;
 const lv=R?skinTry(()=>R.level(S),0):0,lvTxt=!lv?'Not started':p.key==='AegisRoom'&&typeof agTS==='function'?agTS(lv):'Lv. '+lv;
 const bonus=R?skinTry(()=>R.bonus(S),{}):{},keys=Object.keys(bonus).filter(k=>bonus[k]&&typeof WG_STAT!=='undefined'&&WG_STAT[k]);
 const cp=keys.length&&typeof wgCP==='function'?wgCP(bonus):0;
 const rows=keys.slice(0,6).map(k=>'<li><span>'+WG_STAT[k]+'</span><b>+'+wgVal(k,bonus[k])+'</b></li>').join('');
 const statsHtml=open&&rows?'<ul class="sk2-stats">'+rows+'</ul>':'<p class="sk2-raise"><small>Raises</small>'+p.raise+'</p>';
 const tabs=SKIN_ROOMS.map((q,i)=>{const r=skinTry(q.R,null),ok=typeof Unlocks==='undefined'||Unlocks.open(S,q.unl),due=ok&&r&&skinTry(()=>r.due(S),false);return '<button class="sk2-tab'+(i===skinTab?' on':'')+(ok?'':' locked')+'" aria-pressed="'+(i===skinTab)+'" onclick="switchSkin('+i+',\'Upgrade\',0)">'+denPlain+'<img src="'+artPath(skinTry(q.art,'hud-skin'))+'" alt="">'+'<span>'+q.name+'</span>'+(due?'<i class="sk2-dot"></i>':'')+(ok?'':'<i class="sk2-lock">' + wico('lock') + '</i>')+'</button>'}).join('');
 $('#main').innerHTML='<section class="sk2-room"><div class="sk2-top"><button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button><b class="sk2-ribbon">Spirit Gear</b><span class="sk2-power">⚔ '+fmt(stats().power)+'</span></div>'
  +'<div class="sk2-stage"><img src="'+artPath(skinTry(p.art,'hud-skin'))+'" alt="'+p.name+'"></div>'
  +'<div class="sk2-card"><div class="sk2-head"><h2>'+p.name+'</h2><em>'+(open?lvTxt:wico('lock') + ' '+(u?Unlocks.need(u):''))+'</em></div><p class="sk2-what">'+p.what+'</p><p class="sk2-text">'+p.text+'</p>'+statsHtml
  +'<div class="sk2-foot"><small>'+(cp?'Power from it: ⚔ '+fmt(cp)+' · ':'')+'Materials: '+p.from+'</small><button class="sk2-go" onclick="'+p.open+'">'+denPlain+(open?'Open '+p.room:(u?'Opens at '+Unlocks.need(u):'Locked'))+'</button></div></div>'
  +'<div class="sk2-tabs">'+tabs+'</div></section>';
 const t=$('.sk2-tabs');t?.querySelector?.('.on')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
}

const smithPages={
 Forge:['Enhance'],
 Gem:['Embed','Synthesize','Gem Shop'],
 Set:['Aurora Set','Star Set','Moon Set','Sun Set'],
 Awaken:['Awaken','Gear Evolution','Enchant','Deify'],
};
let smithPage='Forge',smithMode='Enhance',smithUid=null;
function smithTab(page,mode){
 smithPage=page;smithMode=mode||smithPages[page][0];cityForge();
}
function cityForge(){
 if(smithPage==='Gem'&&typeof Gems!=='undefined'&&typeof Forge!=='undefined'){gemsView();return}
 if(typeof Forge!=='undefined'){if(smithPage==='Forge'&&typeof forgeEnhanceView==='function'){forgeEnhanceView();return}if(smithPage==='Set'){fgSet=Math.max(0,Forge.sets.findIndex(x=>x.name+' Set'===smithMode));forgeSetView();return}if(smithPage==='Awaken'){if(smithMode==='Awaken'){forgeAwakenView();return}if(smithMode==='Gear Evolution'){forgeEvoView();return}if(smithMode==='Enchant'){forgeEnchantView();return}if(smithMode==='Deify'){forgeDeifyView();return}}}
 const r=eqRules(),eq=r.state(S),pieces=eq.items.filter(e=>!e.stored);
 const e=pieces.find(x=>x.uid===smithUid)||pieces.find(x=>x.uid===eq.equipped.bow)||pieces[0];
 const sub=smithMode,page=smithPage;
 const details=e?r.detail(e):null;
 const tile=x=>{const t=r.catalog[x.template];return '<span class="smith-item" style="--edge:'+t.color+'">'+gearArt(t)+'<b>T'+t.tier+'</b><small>★ '+x.stars+'</small></span>'};
 const rows=obj=>Object.entries(obj).map(([k,n])=>'<span>'+ (r.labels[k]||k)+' <b>'+fmtCompanion(n)+'</b></span>').join('');
 const material=(id)=>{const m=r.materialDefs.find(x=>x.id===id);return '<span class="smith-material">'+equipmentIcon(m.icon)+'<small>'+fmt(eq.materials[id])+'</small></span>'};
 let scene='',panel='',action=sub;
 if(e){
  smithUid=e.uid;
  const t=r.catalog[e.template];
  if(page==='Forge'){
   scene='<strong>Score '+fmt(gearCP(details))+'</strong>';
   panel='<h3>'+ (sub==='Identify'?'Tier-up conditions':sub)+'</h3><p>T'+t.tier+' · '+t.name+'</p><h3>Tier '+t.tier+' Stats</h3><div class="smith-bars">'+Object.entries(details.total).map(([k,n])=>'<div>'+ (r.labels[k]||k)+' <b>'+fmtCompanion(n)+'</b><hr></div>').join('')+'</div>';action=sub==='Identify'?'Free':sub;
  }else if(page==='Gem'){
   scene=Array.from({length:6},(_,i)=>'<div class="smith-socket s'+i+'">'+(i<e.gems?artImage('crystal','Gem'):'◇')+'<small>'+(i<e.gems?'Sky Gem':'Empty')+'</small></div>').join('');
   panel='<h3>'+sub+'</h3><p>'+e.gems+' embedded · '+fmt(eq.materials.gem)+' Sky Gems</p>';action=sub==='Embed'?'Quick Embed':sub;
  }else if(page==='Set'){
   scene='<div class="smith-supplies">'+material('shard')+'<i>◇</i><i>◇</i></div>';
   panel='<h3>'+sub+'</h3><div class="smith-pieces"><span>1 Piece<br>ATK %</span><span>2 Pieces<br>ATK · ARP</span><span>4 Pieces<br>HP · DEF</span></div>';action='Obtain';
  }else if(page==='Awaken'){
   scene='<div class="smith-supplies">'+material('essence')+'</div>';
   panel='<h3>'+sub+' Stats</h3><div class="smith-summary">'+rows(details.base)+'</div>';
  }else{
   scene='<div class="smith-sides">'+material('shard')+material('essence')+'</div>';
   panel='<h3>Basic Bonus</h3><div class="smith-summary">'+rows(details.base)+'</div><h3>Enhancement Bonus</h3><div class="smith-summary">'+(rows(details.enhancement)||'0')+'</div><h3>Set Bonus</h3>';
  }
 }
 const rail=pieces.map(x=>'<button aria-pressed="'+(e===x)+'" onclick="smithUid='+x.uid+';cityForge()"><small>'+esc(r.catalog[x.template].name.replace(/ Ascendant \d+/,'').replace(' Spirit Ring',' Ring'))+'</small>'+tile(x)+'<small>+'+x.enhance+'</small></button>').join('');
 const icons=['hud-forge','hud-gems','hud-gear','hud-reinforce','hud-rank'];
 const old=$('.smith-rail')?.scrollLeft||0;
 $('#main').innerHTML='<section class="spirit-room companion-room smith-room" data-forge="'+page+'"><div class="satchel-top"><strong>Forge</strong>'+[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([i,n])=>'<span>'+uiIcon(i)+fmt(n)+'</span>').join('')+'</div><div class="smith-scene"><div class="smith-rune"></div>'+scene+(e?tile(e):'No equipment')+'</div><div class="smith-panel">'+panel+'</div><div><button class="spirit-gold" disabled>'+action+'</button></div><div class="smith-rail">'+rail+'</div><div class="companion-modes">'+smithPages[page].map(m=>'<button aria-pressed="'+(m===sub)+'" onclick="smithTab(\''+page+'\',\''+m+'\')">'+m+'</button>').join('')+'</div><div class="spirit-nav"><button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button>'+Object.keys(smithPages).map((p,i)=>'<button aria-pressed="'+(p===page)+'" onclick="smithTab(\''+p+'\')">'+artImage(icons[i],'')+p+'</button>').join('')+'</div></section>';
 const strip=$('.smith-rail');if(strip)strip.scrollLeft=old;
}

const dailyPages=['Daily','Time Limited','Retrieve','Weekly Lucky Bag','Auto Sweep'];
const dailyCards=[
 ['Alliance Arena','scene-castle','EXP',5,20],['Gear Dungeon','scene-dungeons','Material',3,30,'dungeons'],
 ['Elf Dungeon','scene-wonders','Material',2,10],['Training','scene-realm','EXP',1,10],
 ['EXP Forest','scene-exp','EXP',2,10,'expLobby'],['Dusk Hall','battle-dungeon','Material',2,10]
];
const timedCards=[
 ['Elemental Shoals','scene-exp','Material',1,5,'20:00'],['Dark Hunt','battle-dungeon','Material',10,0,'21:00'],
 ['Burrow Blitz','scene-castle','EXP',1,10,'21:00'],['Forgotten Realm','scene-realm','Material',2,10,'20:45'],
 ['CloudWar','scene-dungeons','EXP',1,10,'19:30']
];
let dailyPage=0;
function dailyOpen(page){dailyPage=page;cityDaily()}
function dailyTokens(ids){return ids.map(id=>'<span class="daily-token">'+artImage(id,id.replace(/^hud-/,'').replaceAll('-',' '))+'</span>').join('')}
function dailyCalendar(){
 modal('<h2>Event Weekly Calendar</h2>'+timedCards.map(([name,,,,,time])=>'<p>'+name+' · '+time+'</p>').join(''));
}
function cityDaily(){
 const page=dailyPage,timed=page===1,exp=WonderProgress.daily(S),activity=Math.min(2,exp.completed||0)*5;
 let list='',foot='';
 const titles=['Day Plan','Day Plan','Resource Retrieval','Weekly Lucky Bag','Sweep'];
 let banner='<h2>'+titles[page]+'</h2>';
 if(page<2){
  banner+='<button class="daily-calendar" onclick="dailyCalendar()">'+artImage('hud-daily','')+'Weekly Calendar</button><div class="daily-milestones"><b>'+activity+'<small>Activeness</small></b>'+[60,120,180,240,300].map(n=>'<span>'+artImage('hud-chest','Reward chest')+'<small>'+n+'</small></span>').join('')+'</div>';
  list=(timed?timedCards:dailyCards).map(([name,art,kind,max,points,dest])=>{
   const done=name==='EXP Forest'?Math.min(max,exp.used):0;
   const action=timed?'<small>Available at<br>'+dest+'</small>':done>=max?'<b>Completed</b>':dest?'<button onclick="go(\''+dest+'\')">Go</button>':'<button disabled>Go</button>';
   return '<article class="daily-task">'+artImage(art,'')+'<i>'+kind+'</i><div><h3>'+name+'</h3><p>Times　'+done+'/'+max+'</p><p>Activity　'+(name==='EXP Forest'?activity:0)+'/'+points+'</p></div><aside>'+action+'</aside></article>';
  }).join('');
  if(!timed)list='<article class="daily-task">'+artImage('fishing-design-compass','')+'<div><h3>Moonwater Fishing</h3><p>Always open</p></div><aside><button onclick="go(\'fishing\')">Go</button></aside></article>'+list;
 }else if(page===3){
  banner+='<div class="daily-jackpot">'+dailyTokens(['gear-armor-t6','ui-prism','hud-gems'])+'</div><small>Lucky Bag EXP　0 / 55</small>';
  list='<div class="daily-columns"><b>Simple Lucky Bag</b><b>Luxury Lucky Bag</b></div>'+Array.from({length:16},(_,i)=>'<article class="daily-track">'+dailyTokens([['hud-gift','hud-pass','crystal'][i%3]])+'<b>'+ (i+1)+'</b><div>'+dailyTokens(['ui-prism',i%2?'hud-gift':'hud-gems'])+'</div></article>').join('');
  foot='<span>Luxury Lucky Bag</span><button disabled>€15.99 · Preview</button>';
 }else{
  const sweep=page===4,names=sweep?['Mount Dungeon','Wings Dungeon','Elf Dungeon','Shield Dungeon','Cloak Dungeon']:['Dragon Dungeon','Brawl','Q&A Fun','EXP Forest','Dusk Hall'];
  if(sweep)banner+='<small>Grand Sweep Tickets　0</small>';
  list=names.map((name,i)=>'<article class="daily-resource"><header><b>'+name+(sweep?' (Hell)':'')+'</b><small>'+(sweep?'Challenge attempts　0/2':'Retrieval chances　0')+'</small></header><div>'+dailyTokens([['crystal','hud-gems','ui-prism'],['hud-pass','w0','w3'],['hud-pet','crystal'],['hud-reinforce','hud-gems'],['gear-armor-t3','hud-pass']][i])+'<button disabled>'+(sweep?'Sweep unavailable':'Retrieve')+'</button></div></article>').join('');
  foot=sweep?'<label><input type="checkbox"> Auto-purchase</label><label><input type="checkbox" checked> Double Raid</label><button disabled>Auto Sweep</button>':'<label><input type="radio" name="retrieval" checked> Diamond · 100%</label><label><input type="radio" name="retrieval"> Gold · 90%</label><button disabled>Retrieve</button>';
 }
 $('#main').innerHTML='<section class="companion-room spirit-room daily-room daily-page-'+page+'"><div class="satchel-top"><strong>Daily</strong>'+[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([id,n])=>'<span>'+uiIcon(id)+fmt(n)+'</span>').join('')+'</div><header class="daily-banner">'+banner+'</header><div class="daily-list">'+list+'</div>'+(foot?'<div class="daily-foot">'+foot+'</div>':'')+'<nav class="spirit-nav"><button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button>'+dailyPages.map((name,i)=>'<button aria-pressed="'+(i===page)+'" onclick="dailyOpen('+i+')">'+artImage(['hud-daily','hud-event','hud-reward','hud-bag','hud-combat'][i],'')+name+'</button>').join('')+'</nav></section>';
}

const playSections=['Material','Challenge','Team Dungeon','Arena','Sky Contest'];
const playMaterials=['Mount Dungeon','Wings','Starforge','Elf Dungeon'];
const mountTiers=[['Meadow',300],['Clouds',330],['Storm',360],['Starlight',380]];
let playSection=0,playMaterial=0,playTier=3;
// Gameplay -> Challenge: the chapter map and the mini games (it held one lone Mini Games button)
// Treasure Gallop (gallop.js) stands with them: the dungeon she rides through herself
function tglCard(){tglVars();const u=Unlocks.get('gallop'),ok=Unlocks.open(S,u),n=Gallop.left(S);return `<button class="td2-card${ok?'':' locked'}" style="--td2:url('${artPath('chh-meadow')}')" onclick="gallopOpen('cityGameplay')">${denPlain}<span><b>Treasure Gallop</b><small>${Gallop.waits(S)?(Gallop.waits(S)==='boss'?'The boss waits for you':'The last chest waits for you'):n+(n===1?' ride':' rides')+' left today'}</small></span>${tglChest(1,true,true,'td')}${ok?'':`<em class="td2-lock">${wico('lock')} Lv. ${u.lv}</em>`}</button>`}
function challengeCards(){
 const n=S.exploreCleared||0,card=(art,name,line,js)=>`<button class="td2-card" style="--td2:url('${artPath(art)}')" onclick="${js}">${denPlain}<span><b>${name}</b><small>${line}</small></span></button>`,g=typeof ARCADE!=='undefined'&&MINI_GAMES.find(x=>x[0]===ARCADE.game(ARCADE.slot()));
 return `<div class="td2-list">${card('challenge-bg-'+(typeof Challenge!=='undefined'?Challenge.themes[Math.floor(n/9)%Challenge.themes.length].id:'blossom'),'Chapter map','Next stage '+(Math.floor(n/9)+1)+'-'+(n%9+1),"go('cityExplore')")}${tglCard()}${card('comp-minigames-icon','Mini Games',g?'Event now: '+esc(g[2]):'Play and win',"go('games')")}</div>`;
}
function cityGameplay(){
 const name=playSections[playSection],material=playMaterials[playMaterial];
 const mount=playSection===0 && playMaterial===0;
 const title=playSection===0?'Resource Realms':name;
 const GP_TAB_ART=['material','challenge','team','arena','contest'];
 const nav=(names,current,state)=>names.map((n,i)=>`<button aria-pressed="${current===i}" onclick="${state}=${i};cityGameplay()">${state==='playSection'?`<img class="gp-tab-ic" src="${artPath('gp-tab-'+GP_TAB_ART[i])}" alt="">`:''}${n}</button>`).join('');
 const tiers=mountTiers.map(([tier,level],i)=>`<button class="gp-tier" aria-pressed="${playTier===i}" onclick="playTier=${i};cityGameplay()">${artImage('hud-combat','')}<span><b>Mount Dungeon (${tier})</b><small>Unlocks at Lv. ${level}</small></span><i aria-label="Three star slots">☆☆☆</i></button>`).join('');
 const mountPanel=`<div class="gp-tiers">${tiers}</div><div class="gp-rewards"><b>Recommended Level: ${mountTiers[playTier][1]}</b><small>Clear with 3 stars to unlock 2× Sweep.</small><div>${dailyTokens(['hud-pet','hud-gift','ui-prism','hud-pass'])}</div></div><div class="gp-actions"><button onclick="go('cityDaily');dailyOpen(4)">Auto Sweep</button><button disabled>Dungeon Raid<br><small>Free</small></button><button disabled>Double Sweep<br><small>500 crystals</small></button></div>`;
 const destinations=[null,['Mini Games','games'],['EXP Forest','expLobby'],null,null];
 const dest=destinations[playSection];
 if(playSection===0&&matPick!=='realms'&&typeof matDunRoom==='function'){$('#main').innerHTML=`<section class="companion-room spirit-room gp-room md-on">${matDunRoom(`<nav class="spirit-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button>${nav(playSections,playSection,'playSection')}</nav>`)}</section>`;return}
 if(playSection===3&&typeof ladderRoom==='function'){$('#main').innerHTML=`<section class="companion-room spirit-room gp-room md-on ar-on">${ladderRoom(`<nav class="spirit-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button>${nav(playSections,playSection,'playSection')}</nav>`)}</section>`;return}
 const scene=playSection===0?`<div class="md-strip in-realms">${matStrip('realms',level(),1)}</div>`+realmsList():playSection===1?challengeCards():playSection===4?contestList():playSection===2&&typeof teamDungeonList==='function'?teamDungeonList():`<div class="gp-empty">${artImage(['hud-pet','hud-combat','hud-gear','hud-combat','hud-rank'][playSection],'')}${dest?`<button class="spirit-gold" onclick="go('${dest[1]}')">${dest[0]}</button>`:''}</div>`;
 $('#main').innerHTML=`<section class="companion-room spirit-room gp-room"><div class="satchel-top"><strong>${name}</strong>${[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([id,n])=>'<span>'+uiIcon(id)+fmt(n)+'</span>').join('')}</div><div class="gp-banner"><h2>${title}</h2>${playSection===0?'<small>Eight daily dungeons, each gives its own treasure</small>':''}</div><div class="gp-content">${scene}</div><div class="companion-modes"></div><nav class="spirit-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button>${nav(playSections,playSection,'playSection')}</nav></section>`;
}

const bountyPages=['AdvQuest','Adventure Shop','Pet Pass'];
const bountyRanks=['Silver Quests','Gold Quests','Diamond Quests'];
const silverObjectives=[
 ['Spend 500 Cloud Tokens in the Cloud Shop',500],
 ['Complete the Elf Dungeon twice',2],
 ['Complete the Mount Dungeon twice',2],
 ['Complete the Cloak Dungeon twice',2]
];
let bountyPage=0,bountyRank=0;
function cityBounty(){
 const title=bountyPage===0?'Adventure Quest':bountyPages[bountyPage];
 const wallet=[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([id,n])=>'<span>'+uiIcon(id)+fmt(n)+'</span>').join('');
 const track=[500,1000,1500,2000,2500].map((n,i)=>'<div>'+artImage(i<2?'hud-gems':'hud-pass','')+'<small>'+n+'</small></div>').join('');
 const cards=silverObjectives.map(([name,target])=>'<article><header>'+name+' <b>(0/'+target+')</b></header><div>'+dailyTokens(['scene-exp','crystal','ui-prism','hud-pet','hud-quest'])+'<button disabled>Claim</button></div></article>').join('');
 const journal=bountyPage===0;
 const ranks=bountyRanks.map((name,i)=>'<button aria-pressed="'+(i===bountyRank)+'" onclick="bountyRank='+i+';cityBounty()">'+name+'</button>').join('');
 const nav=bountyPages.map((name,i)=>'<button aria-pressed="'+(bountyPage===i)+'" onclick="bountyPage='+i+';cityBounty()">'+artImage(['hud-quest','hud-shop','hud-pet'][i],'')+name+'</button>').join('');
 const empty='<div class="bounty-empty">'+artImage(journal?'hud-quest':['','hud-shop','hud-pass'][bountyPage],'')+'<strong>'+(journal?bountyRanks[bountyRank]:title)+'</strong></div>';
 $('#main').innerHTML='<section class="companion-room spirit-room bounty-room"><div class="satchel-top"><strong>Bounty</strong>'+wallet+'</div><header class="bounty-banner"><h2>'+title+'</h2>'+artImage(journal?'hud-chest':bountyPage===1?'hud-shop':'hud-pet','')+'</header>'+(journal?'<div class="bounty-track"><b>0<small>Adventure EXP</small></b><section>'+track+'</section></div>':'<div></div>')+'<div class="bounty-list">'+(journal&&bountyRank===0?cards:empty)+'</div><div class="companion-modes">'+(journal?ranks:'')+'</div><nav class="spirit-nav"><button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button>'+nav+'</nav></section>';
}

const huntModes=['Sky Guardians','Lone Guardians','Moonless Deep','X-server'];
let huntMode=0,huntFloor=1,huntSlot=0;
// Boss Stats from the hall opens as a light card (CSS "Hunting hall, light look"); modal() clears the class.
function huntPopLight(){$('#modal').classList.add('hunt-pop','den-pop')}
function cityHunting(){
 const bosses=DUNGEONS.filter(d=>d.tier===huntFloor),boss=bosses[huntSlot];
 const mode=huntModes[huntMode],world=huntMode===0;
 const wallet=[['gold',S.gold],['pearl',S.pearls||0],['prism',S.scales]].map(([id,n])=>'<span>'+uiIcon(id)+fmt(n)+'</span>').join('');
 const button=(label,active,action)=>'<button aria-pressed="'+active+'" onclick="'+action+'">'+label+'</button>';
 const modes=huntModes.slice(0,3).map((name,i)=>button(name,huntMode===i,'huntMode='+i+';cityHunting()')).join('');
 const floors=Array.from(new Set(DUNGEONS.map(d=>d.tier))).map(t=>button(t+'F',huntFloor===t,'huntFloor='+t+';huntSlot=0;cityHunting()')).join('');
 const cards=bosses.map((d,i)=>button(artImage(d.art,'')+'<strong>'+d.boss+'</strong><small>Lv. '+d.recommended+'</small>',huntSlot===i,'huntSlot='+i+';cityHunting()')).join('');
 const stamina=WonderAdventure.energyLeft(S);
 const preview='<div class="hunt-title"><b>T'+boss.tier+' · '+boss.boss+'</b><small>Recommended level: '+boss.recommended+'</small></div>'+artImage(boss.art,boss.boss,'hunt-hero')+'<button class="hunt-stats" onclick="inspectBoss(\''+boss.id+'\');huntPopLight()">'+artImage('hud-quest','')+'Boss Stats</button><aside><strong>Rewards</strong>'+[uiIcon('gold'),uiIcon('pearl'),uiIcon('equipment')].map(x=>'<span>'+x+'</span>').join('')+'</aside>';
 const entry='<div class="hunt-energy">'+energyChip()+'</div><button class="spirit-gold" '+(level()<boss.recommended||stamina<WonderAdventure.ENERGY_BOSS?'disabled':'')+' onclick="launchBattle(\'dungeon\',\''+boss.id+'\')">Proceed Now</button>';
 $('#main').innerHTML='<section class="companion-room spirit-room hunt-room"><div class="satchel-top"><strong>'+mode+'</strong>'+wallet+'</div><div class="hunt-scene">'+(world?preview:'<div class="hunt-title">'+mode+'</div>'+artImage(huntMode===3?'hud-clan':'hud-hunting','','hunt-emblem'))+'</div><section class="hunt-picker">'+(world?'<div class="hunt-floors">'+floors+'</div><div class="hunt-cards">'+cards+'</div>'+entry:'')+'</section><div class="companion-modes">'+(huntMode!==3?modes:'')+'</div><nav class="spirit-nav"><button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button>'+button('Boss',huntMode!==3,'huntMode=0;cityHunting()')+button('X-server',huntMode===3,'huntMode=3;cityHunting()')+'</nav></section>';
 if(world)for(const rail of document.querySelectorAll('.hunt-floors,.hunt-cards')){
  const selected=rail.querySelector('[aria-pressed=true]');
  rail.scrollLeft=selected.offsetLeft-(rail.clientWidth-selected.offsetWidth)/2;
 }
}

const exploreTrail=[[24,89],[53,80],[74,69],[40,60],[16,49],[56,39],[85,29],[56,18],[25,8]];
// Vertical tangents give each switchback a smooth turn at its marker.
const exploreTrailPath=exploreTrail.reduce((path,[x,y],i)=>{
 if(i===0)return 'M '+x+' '+y;
 const [previousX,previousY]=exploreTrail[i-1];
 const middleY=(previousY+y)/2;
 return path+' C '+previousX+' '+middleY+' '+x+' '+middleY+' '+x+' '+y;
},'');
function exploreStageLabel(index){
 return (Math.floor(index/9)+1)+'-'+(index%9+1);
}
function exploreRequiredPower(index){return 1500+35*index;}
const exploreBosses=['mistwood','moonfall','emberpeak','coral','frost','honey','storm','crystal','sunspire'];
let exploreFight=null;
function leaveExploreFight(){
 if(exploreFight)clearInterval(exploreFight.timer);
 exploreFight=null;
}
function startExploreFight(index){
 if(exploreFight||screen!=='cityExplore'||index!==(S.exploreCleared||0))return;
 const required=exploreRequiredPower(index),power=stats().power;
 if(power<required){toast('More power needed for stage '+exploreStageLabel(index));return;}
 const fight={index,hp:required,damage:Math.ceil(power/7)};
 exploreFight=fight;
 fight.timer=setInterval(()=>strikeExploreBoss(fight),650);
 cityExplore();
}
function strikeExploreBoss(fight){
 if(!fight||fight!==exploreFight||screen!=='cityExplore')return;
 if(fight.index!==(S.exploreCleared||0)){leaveExploreFight();cityExplore();return;}
 fight.hp=Math.max(0,fight.hp-fight.damage);
 if(fight.hp){
  $('#explore-boss-health').value=fight.hp;
  return;
 }
 leaveExploreFight();
 S.exploreCleared=fight.index+1;
 save();
 cityExplore();
 toast(BOSS_NAMES[exploreBosses[fight.index%9]]+' defeated · Stage '+exploreStageLabel(fight.index)+' cleared');
}
function showExploreFight(fight){
 const boss=exploreBosses[fight.index%9];
 $('#main').innerHTML=`<section class="explore-map explore-battle"><div class="explore-enemy"><small>Stage ${exploreStageLabel(fight.index)}</small><h2>${BOSS_NAMES[boss]}</h2><progress id="explore-boss-health" aria-label="Boss health" max="${exploreRequiredPower(fight.index)}" value="${fight.hp}"></progress></div>${artImage(boss,'','explore-guardian')}<div class="explore-actions"><button class="spirit-gold" onclick="strikeExploreBoss(exploreFight)">Strike</button><button onclick="leaveExploreFight();cityExplore()">Back to map</button></div></section>`;
}
function previewExploreStage(index){
 const cleared=S.exploreCleared||0;
 const status=index<cleared?'Cleared':index===cleared?'Next stage':'Clear the previous stage to unlock';
 modal('<h2>Stage '+exploreStageLabel(index)+'</h2><p>'+status+'</p><p>Power required: '+fmt(exploreRequiredPower(index))+'</p>');
}
function exploreDetail(title){
 const cleared=S.exploreCleared||0, chapter=Math.floor(cleared/9)+1;
 const descriptions={
  'Stage Rewards':'Chapter '+chapter+' · '+cleared%9+' / 9 stages cleared',
  'Clear Battle Pass':'Chapter '+chapter+' · '+cleared%9+' / 9 stages cleared',
  'Assignment':'Clear challenge stage '+exploreStageLabel(cleared)+'.',
  'Clearance Objective':'Reach the gate at stage '+chapter+'-9.',
  'Training Bonus':'Chapter '+chapter+' · Training bonus preview'
 };
 modal('<h2>'+title+'</h2><p>'+descriptions[title]+'</p>');
}
function exploreTool(name,art,destination){
 const action=destination?"go('"+destination+"')":"exploreDetail('"+name+"')";
 return '<button onclick="'+action+'">'+artImage(art,'')+'<small>'+name+'</small></button>';
}
function cityExploreOld(){
 if(exploreFight){showExploreFight(exploreFight);return;}
 const cleared=S.exploreCleared||0, chapter=Math.floor(cleared/9)+1, next=cleared%9;
 const power=stats().power, required=exploreRequiredPower(cleared);
 const markers=exploreTrail.map(([x,y],i)=>{
  const index=cleared-next+i, label=exploreStageLabel(index);
  return `<button class="trail-marker ${i<next?'trail-done':''}" style="left:${x}%;top:${y}%" aria-pressed="${i===next}" aria-label="Preview stage ${label}" onclick="previewExploreStage(${index})">${artImage('explore-marker-'+(i+1),'')}<b>${i<next?'✓ ':''}${label}</b></button>`;
 }).join('');
 const tools=[['Stage Rewards','hud-chest'],['Clear Battle Pass','hud-pass'],['Assignment','hud-quest'],['Clearance Objective','hud-reward'],['Training','hud-upgrade','expLobby']].map(args=>exploreTool(...args)).join('');
 $('#main').innerHTML='<section class="explore-map" aria-label="Challenge chapter '+chapter+'"><div class="trail-field"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+exploreTrailPath+'"/></svg>'+markers+'</div><aside class="trail-benefits"><b>Challenge</b><small>Chapter '+chapter+' · '+next+' / 9</small></aside><div class="trail-bonus">'+exploreTool('Training Bonus','hud-upgrade')+'</div><div class="trail-tools">'+tools+'</div><footer><button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button><div class="trail-next"><button class="spirit-gold" onclick="startExploreFight('+cleared+')" '+(power<required?'disabled':'')+'>Fight Boss</button><small>Power needed for the next stage</small><strong class="'+(power<required?'trail-low':'trail-ready')+'">'+fmt(power)+' / '+fmt(required)+'</strong></div>'+exploreTool('Power Up','hud-reinforce','cityForge')+'</footer></section>';
}

const cloudFactions=[
 ['Galewing','Galehaven','Windwatch','#67dfd9'],
 ['Embercrest','Emberhold','Cinderwatch','#ffa2a6'],
 ['Moonveil','Moonspire','Dusk Watch','#dab6ff'],
 ['Thornhart','Thornhaven','Briar Watch','#a5edb0']
];
// Each row places the capital, two strongholds, then three outposts.
// Each row places the capital, two strongholds, then three outposts (slots: 0 city, 1 / 2 forts, 3 entry island,
// 4 perimeter island, 5 inner island), in % of the 600 x 800 board.
// Cloud War sizes (user 2026-12-11: "we still need two maps, for 2 factions and for 3"): the war changes every UTC week
// (Monday) in turn 3 -> 2 -> 4 factions (`cloudMapCount`); a new war starts the holdings afresh (`cloudMapCheck`).
// 2: Galewing below, Embercrest above (point mirror); 3: Galewing below, the other two in the upper corners
// (one sector turned by 120 degrees, squeezed to the portrait board); 4: the hand-laid quarters.
const cloudSector3=[[0,118],[-128,160],[128,160],[-92,292],[100,292],[0,226]];
const cloudLayouts={
 2:(()=>{const g=[[50,60],[22,69],[78,69],[32,90],[76,89],[50,78]];return [g,g.map(([x,y])=>[100-x,100-y])]})(),
 3:[0,1,2].map(q=>cloudSector3.map(([x,y])=>{const a=q*2*Math.PI/3,c=Math.cos(a),n=Math.sin(a),X=(x*c-y*n)*.8,Y=(x*n+y*c)*1.12;
  return [Math.round((300+X)/6*10)/10,Math.round((400+Y)/8*10)/10]})),
 4:[0,1,3,2].map(turns=>
  [[-11,-9],[-24,-24],[-26,0],[-36,-35],[-43,0],[-32,-16]].map(([x,y])=>{
   for(let turn=0;turn<turns;turn++)[x,y]=[-y,x];
   return [50+x,50+y];
  }))
};
// Where each faction's skyship waits (2: the corners as on the big map; 3: beside the entry island, away from labels).
const cloudShips={2:(_,q)=>q?[552,48]:[48,752],3:(p,q)=>{const [dx,dy]=[[-118,24],[-34,-98],[28,112]][q];return [Math.max(46,Math.min(554,p.x*6+dx)),Math.max(34,Math.min(766,p.y*8+dy))]}};
// Sky painting under each board.
const cloudMapArt={2:'cloud-war-dawn',3:'cloud-war-aurora',4:'cloud-war-heavens'};
const cloudRanks=['Capital','Stronghold','Stronghold','Outpost','Outpost','Outpost'];
const cloudDefenders={
 Outpost:['Guard','Guard','Guard'],
 Stronghold:['Guard','Elite','Guard','Elite','Guard'],
 Capital:['Guard','Elite','Guard','Boss','Guard','Elite','Guard']
};
const duelRanks=['Capital','Fortress','Fortress','Island','Island','Island'];
let cloudCount=4,cloudSanct=0;
// Cloud War modes (2026-12-16, user photos of the reference's five Cloud War modes, each opening on a server day): the war
// of the UTC week is drawn in turn from the modes her server has opened (`WonderProgress.server(S).day`). Codes are kept in
// `S.cloud.mp` (week x 10 + code). Twin / Four Sanctums = the four-faction map plus 2 / 4 sanctum cities (indices 24+) that
// any faction holding its own Holy City may take. Codex page in cloudmodes.js. Placeholders.
const CLOUD_MODES=[
 {code:3,n:3,day:1,id:'three',name:'Three Skies War',art:'cloud-war-aurora',brief:'Three factions meet where their sky roads cross. Open your own cities first; the roads light up as you go.'},
 {code:2,n:2,day:7,id:'two',name:'Twin Skies War',art:'cloud-war-dawn',brief:'The clouds part and two factions face each other across the dawn sky: every defender counts.'},
 {code:4,n:4,day:14,id:'four',name:'Four Winds War',art:'cloud-war-heavens',brief:'Four factions hold their quarters of the sky. Dashed roads lead into the lands of the others.'},
 {code:5,n:4,s:2,day:30,id:'twin',name:'Twin Sanctums',art:'cwm-bg-twin',brief:'Two sanctums of light rise above the clouds. Hold your Holy City, then race the others to them: each sanctum blesses its faction.'},
 {code:6,n:4,s:4,day:60,id:'quad',name:'Four Sanctums',art:'cwm-bg-quad',brief:'Four sanctums awaken at once. The faction that holds most of them shines brightest.'}
];
const cloudModeBy=code=>CLOUD_MODES.find(m=>m.code===code)||CLOUD_MODES[0];
function cloudServerDay(now=Date.now()){try{return WonderProgress.server(S,now).day}catch{return 0}}
const cloudModesOpen=(now=Date.now())=>{const d=cloudServerDay(now),o=CLOUD_MODES.filter(m=>d>=m.day);return o.length?o:[CLOUD_MODES[0]]};
// Which war runs this UTC week; the Journal's test panel can pin one (localStorage `wow-cloud-map`: 2 / 3 / 4, 5 twin, 6 quad).
function cloudModeNow(now=Date.now()){
 try{const f=+localStorage.getItem('wow-cloud-map');if([2,3,4,5,6].includes(f)&&typeof levelToolOn==='function'&&levelToolOn())return cloudModeBy(f)}catch{}
 const open=cloudModesOpen(now),k=WonderGear.cloudWeek(now)-WonderGear.cloudWeek(Date.UTC(2026,11,14));
 return open[((k%open.length)+open.length)%open.length];
}
function cloudMapCount(now=Date.now()){return cloudModeNow(now).n}
const cloudSanctNames=['Dawnhalo Sanctum','Duskhalo Sanctum','Starhalo Sanctum','Moonhalo Sanctum'];
const cloudActive=()=>cloudFactions.slice(0,cloudCount);
// Cloud Hunt beasts on the smaller boards: the k-th spot of CloudHunt.spots maps to the k-th freest open-sky point
// (furthest from every city, at least 120 px apart), worked out once per board.
const cloudHuntSpots={};
function cloudHuntSpot(spot){
 if(cloudCount===4)return spot;
 if(!cloudHuntSpots[cloudCount]){const nodes=cloudLayouts[cloudCount].flat(),c=[];
  for(let x=10;x<=90;x+=4)for(let y=8;y<=92;y+=3){const d=Math.min(...nodes.map(([a,b])=>Math.hypot((a-x)*6,(b-y)*8)));c.push([x,y,d])}
  c.sort((a,b)=>b[2]-a[2]);const pick=[];for(const p of c){if(pick.length>=CloudHunt.spots.length)break;if(pick.every(q=>Math.hypot((q[0]-p[0])*6,(q[1]-p[1])*8)>=120))pick.push([p[0],p[1]])}
  cloudHuntSpots[cloudCount]=pick}
 const i=CloudHunt.spots.findIndex(q=>q[0]===spot[0]&&q[1]===spot[1]);return cloudHuntSpots[cloudCount][i]||spot;
}
const cloudSectorNames=[
 ['Larkspire','Kitewatch','Galehold','Wispwake','Sailfern','Swiftmere'],
 ['Cinderkeep','Ashvault','Flarewatch','Coalpetal','Emberfen','Sparkreef'],
 ['Lunavale','Duskhaven','Veilwatch','Mothmere','Glowtide','Silkmoon'],
 ['Briarcrest','Rootwatch','Mossguard','Dewthorn','Fernwake','Oakwhorl']
];
function cloudTerritories(){
 return cloudLayouts[cloudCount].flatMap((points,i)=>{
  const [owner,capital,fort,color]=cloudFactions[i];
  const names=cloudSectorNames[i];
  return points.map(([x,y],j)=>({owner,color:i===0?'#ffdb70':color,x,y,name:names[j],rank:duelRanks[j]}));
 }).concat(cloudCount===4?cloudSanctNames.slice(0,cloudSanct).map((name,k)=>({owner:'Sanctum',color:'#ffe9a8',x:50,y:50,name,rank:'Sanctum'})):[]);
}
const cloudPortalRewards={
 Island:{personal:1440,armor:'gear-armor-t6'},
 Fortress:{personal:1800,armor:'gear-armor-t7'},
 Capital:{personal:2160,armor:'gear-armor-t8'}
};
const cloudPortalSlots=[
 ['Boss',50,31,16],['Elite',9,31,12],['Elite',91,31,13],['Elite',50,87,14],
 ['Guard',24,14,7],['Guard',24,48,8],['Guard',76,14,9],['Guard',76,48,10],
 ['Guard',34,69,8],['Guard',66,69,7]
];
const cloudEnemyScore={Guard:12,Elite:24,Boss:36};// territory points
const cloudCarnageCost={Guard:33,Elite:66,Boss:99};// Carnage Points a defeat spends from the daily budget (user)
const cloudEnemyHealth={Guard:2,Elite:3,Boss:4};
function cloudScore(index){
 const damage=S.cloudWarHits?.[index]||[];
 return cloudPortalSlots.reduce((sum,[role],slot)=>sum+(damage[slot]>=cloudEnemyHealth[role]?cloudEnemyScore[role]:0),0);
}
const cloudSquads=[['Aeris','Wren'],['Pyra','Flint'],['Selene','Vesper'],['Briar','Rowan']];
const cloudPatrol=[3,4,2,5,1,0];
let cloudBotTimer, cloudPlayerDuel=null;
function cloudBotDamage(index,slot){
 return S.cloudPatrol?.hits[index]?.[slot]||0;
}
function cloudDamage(index,slot){
 return Math.min(cloudEnemyHealth[cloudPortalSlots[slot][0]],cloudBotDamage(index,slot)+(S.cloudWarHits?.[index]?.[slot]||0));
}
function cloudFactionScores(index){
 const section=S.cloudPatrol?.by?.[index]??(index<24?Math.floor(index/6):-1),scores=[cloudScore(index),0,0,0];
 cloudPortalSlots.forEach(([role],slot)=>{
  if(section>=0&&cloudDamage(index,slot)>=cloudEnemyHealth[role]&&(S.cloudWarHits?.[index]?.[slot]||0)<cloudEnemyHealth[role])scores[section]+=cloudEnemyScore[role];
 });
 return scores;
}
function cloudOwner(index){
 const now=cloudFactionScores(index).findIndex(points=>points>=WonderGear.cloudRules.openAt);if(now>=0)return now;
 const held=S.cloud?.held?.[index];return Number.isInteger(held)?held:-1;
}
// ---- Rounds, Carnage Points and the Cloud War windows (rules: WonderGear.cloud*) ------------------------------------
const cloudMine=0;   // Reina fights for Galewing
const cloudOpen=f=>[0,1,2,3,4,5].filter(j=>cloudOwner(f*6+j)===f).length;
// Fog of war (user photo: other factions' cities and cities she cannot open yet sit under clouds; "unveil them with some
// magic when the city is won"). Local roads of a sector (slots: 0 city, 1 corner fort, 2 side fort, 3 entry island,
// 4 perimeter island, 5 inner island). Her faction can open the entry island, then any city joined by a road to one
// it holds.
const cloudLocalRoads=[[0,1],[0,2],[1,2],[1,5],[2,5],[2,4],[3,4],[3,5]];
// Roads between neighbouring sectors (user drew them on the map, 2026-11-28: "for every faction, paths can be opened like
// this"): from a city a faction holds it may push along the dashed road into the next faction's city (Wispwake / Kitewatch
// -> Emberfen, Larkspire -> Lunavale -> Duskhaven, Galehold -> Duskhaven ...). Sectors go clockwise NW, NE, SE, SW.
const cloudSectorRing=[0,6,18,12],cloudAcross=[[0,0],[0,2],[1,2],[1,4],[3,4]];
// Smaller wars: neighbouring sectors are joined capital to capital and by the facing forts
// (2: both forts cross the middle; 3: one fort of each pair, so the roads never cross).
const cloudCross={2:[[0,0],[1,2],[2,1]],3:[[0,0],[1,2]]};
function cloudRoads(){
 const out=[];
 if(cloudCount===4){
  for(const [q,base] of cloudSectorRing.entries()){
   const next=cloudSectorRing[(q+1)%4];
   for(const [a,b] of cloudLocalRoads)out.push([base+a,base+b,false]);
   for(const [a,b] of cloudAcross)out.push([base+a,next+b,true]);
  }
  return out;
 }
 for(let q=0;q<cloudCount;q++)for(const [a,b] of cloudLocalRoads)out.push([q*6+a,q*6+b,false]);
 const ring=cloudCount===2?[[0,1]]:[[0,1],[1,2],[2,0]];
 for(const [qa,qb] of ring)for(const [a,b] of cloudCross[cloudCount])out.push([qa*6+a,qb*6+b,true]);
 return out;
}
// Can faction f open city i now? Its own entry island always; any other city joined by a road to one f holds.
function cloudCanOpen(f,i){
 if(cloudOwner(i)===f)return false;
 if(i>=24)return cloudOwner(f*6)===f;// a sanctum: open to every faction that holds its own Holy City
 if(i===f*6+3)return true;
 return cloudRoads().some(([a,b])=>(a===i&&cloudOwner(b)===f)||(b===i&&cloudOwner(a)===f));
}
function cloudReachable(i){
 return cloudOwner(i)===cloudMine||cloudCanOpen(cloudMine,i);
}
const cloudVeiled=i=>!cloudReachable(i);
const cloudHeld=f=>cloudTerritories().filter((_,i)=>cloudOwner(i)===f).length;
let cloudSeenOpen=null;// cities seen unveiled on the last map render (null until the first render)
const cloudAlive=index=>cloudPortalSlots.filter(([role],slot)=>cloudDamage(index,slot)<cloudEnemyHealth[role]).length;
const cloudClock=()=>{const n=Math.max(0,Math.ceil((WonderGear.cloudWin().next-Date.now())/1000));return String(Math.floor(n/3600)).padStart(2,'0')+':'+String(Math.floor(n%3600/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};// defenders return when the next window opens
const cloudTokenIcon=()=>artImage('hud-cloud','Cloud Tokens','cloud-token');
// A new round brings every defender back; territories taken in the old round stay with their faction.
// A new war (another UTC week, or another number of factions) starts every city afresh.
function cloudMapCheck(now=Date.now()){
 const key=WonderGear.cloudWeek(now)*10+cloudModeNow(now).code,v=S.cloud;if(!v||v.mp===key)return false;
 const had=v.mp!==undefined;v.mp=key;if(!had)return false;// saves from before keep what they hold this week
 v.held={};v.got=[];delete v.ec;delete S.cloudWarHits;S.cloudPatrol={hits:{},last:Date.now()};save();return true;
}
function cloudRoundCheck(){
 cloudMapCheck();
 const owners={};for(let i=0;i<WonderGear.cloudRules.territories;i++){const f=cloudFactionScores(i).findIndex(p=>p>=WonderGear.cloudRules.openAt);if(f>=0)owners[i]=f}
 if(!WonderGear.cloudNewRound(S,owners))return false;
 delete S.cloudWarHits;S.cloudPatrol={hits:{},last:Date.now()};save();return true;
}
// A city of her own faction that has not paid its ownership reward this round shows a chest above it.
const cloudChestReady=i=>cloudOwner(i)===cloudMine&&!WonderGear.cloudState(S).got.includes(i);
function cloudOwnClaim(i){
 const place=cloudTerritories()[i];if(!place||!cloudChestReady(i))return;
 const items=WonderGear.cloudOwnTake(S,i,place.rank);if(!items)return;WonderGear.socialNote(S,'Ownership reward of '+place.name+' collected.');
 save();if($('#modal').open)$('#modal').close();
 const board=document.querySelector('.cloud-four-board');if(board)board.outerHTML=cloudFourBoard(cloudTerritories());
 resultShow({title:'Congratulations!',kicker:'Ownership reward · '+place.name,win:true,body:'<div class="bag-gains">'+cloudItems(items)+'</div><p class="wr-note">'+cloudFactions[cloudMine][0]+' holds '+place.name+'. It pays again next round.</p>',buttons:[['Confirm','gold','']]});
}
// Light tool icons (atlas comp-cloud-tools 5 x 1: shop, faction, points, rank, guide).
const cloudToolIcon=n=>'<i class="cloud-ti" style="background-image:url(\''+artPath('comp-cloud-tools')+'\');background-position:'+n*25+'% 0"></i>';
// Carnage Points are a daily budget (user: "at the reset there is a budget and it is spent as bosses fall"): the save
// keeps what was spent today (`S.cloud.carnage`); the map shows what is left. A defeat spends 10 / 20 / 30 and pays
// its drops only while points are left.
const cloudCarnageLeft=()=>{const v=WonderGear.cloudState(S);return Math.max(0,WonderGear.cloudRules.carnageCap-v.carnage)+v.extra};
// Carnage Flask card (user: weekly stock in the shop, `flaskWeek` flasks); the "+" on the map opens it.
// QA 2026-12-03: a Buy the player cannot afford is disabled and the card says why and where prisms come from (no toast).
function cloudFlaskShow(){
 const r=WonderGear.cloudRules,left=r.flaskWeek-WonderGear.cloudState(S).fw.n,have=S.scales||0,b=n=>'<button class="den-gold'+(have<n*r.flaskPrice?' poor':'')+'" '+(left<n?'disabled':'')+' onclick="cloudFlaskBuy('+n+')">'+denPlain+'×'+n+' '+uiIcon('prism')+n*r.flaskPrice+'</button>';bagArtVars();
 popup('<div class="cls-bal">'+uiIcon('prism')+'<b>'+fmt(have)+'</b></div><div class="cls-card">'+bagIcon('potion')+'<h2>Carnage Flask</h2><p>+'+r.flaskPoints+' Carnage Points each</p><div class="den-actions">'+(left<1?'<button class="den-gold" disabled>'+denPlain+'Sold out until Monday</button>':b(1)+b(10))+'</div>'+(left>0?'<small>'+left+' left this week</small>':'')+'</div>');
 $('#modal').classList.add('cls-pop','cls-one');
}
function cloudFlaskBuy(n){const r=WonderGear.cloudFlask(S,n);if(!r.ok){toast(r.why);return}save();toast('+'+r.points+' Carnage Points');cloudFlaskShow();const pts=document.querySelector('[data-carnage]');if(pts)pts.textContent=cloudCarnageLeft()+' / '+WonderGear.cloudRules.carnageCap}
const cloudClaimable=()=>{const v=WonderGear.cloudState(S);return WonderGear.cloudPointRewards.some((r,n)=>v.carnage>=r.at&&!v.claimed.includes(n))};
// Possible drops of a defeated defender (user: "the city window shows the POSSIBLE rewards; they are not guaranteed"):
// each row [bag item, count, chance] is rolled on its own when the defender falls. Placeholders.
const cloudLoot={Boss:[['chest3',1,.12],['chest2',1,.45],['gembox',1,.25],['wish',1,.35]],Elite:[['chest2',1,.18],['chest1',1,.5],['shardbag',1,.3],['stonebag',1,.3]],
 Guard:[['chest1',1,.25],['gold1',1,.35],['exp1',1,.35],['stonebag',1,.15]]};
const cloudLootRoll=(role,rng=Math.random)=>{const got={};for(const [id,n,p] of cloudLoot[role]||[])if(rng()<p)got[id]=(got[id]||0)+n;return got};
const cloudLootView=role=>{bagArtVars();return (cloudLoot[role]||[]).map(([id,n,p])=>'<span class="bag-gain loot-maybe" style="--rarity:'+bagHue(WonderGear.bagItemById[id].rarity)+'" title="'+WonderGear.bagItemById[id].name+'">'+bagIcon(id)+'<b>'+Math.round(p*100)+'%</b></span>').join('')};
function cloudItems(items){bagArtVars();return Object.entries(items).map(([id,n])=>'<span class="bag-gain"'+(id==='helpBadge'?' role="button" tabindex="0" onclick="allyBadgeCard()"':'')+' style="--rarity:'+bagHue(WonderGear.bagItemById[id].rarity)+'">'+bagIcon(id)+'<b>×'+n+'</b><small>'+WonderGear.bagItemById[id].name+'</small></span>').join('')}
function cloudPointsShow(){
 const r=WonderGear,v=r.cloudState(S);
 popup('<h2>Point Rewards</h2><p>Carnage Points left today: <b>'+(r.cloudRules.carnageCap-v.carnage)+' / '+r.cloudRules.carnageCap+'</b> (spent '+v.carnage+'). Every defeated defender spends some; spending them fills these rewards.</p><div class="cloud-steps">'+r.cloudPointRewards.map((x,n)=>{const got=v.claimed.includes(n),ok=v.carnage>=x.at;
  return '<div class="'+(got?'got':ok?'ready':'')+'"><b>'+x.at+'</b><span class="bag-gains">'+cloudItems(x.items)+'</span>'+(got?'<em>Claimed</em>':ok?'<button class="den-gold" onclick="cloudTake('+n+')">'+denPlain+'Claim</button>':'<em>'+v.carnage+'/'+x.at+'</em>')+'</div>'}).join('')+'</div><p>Resets at 00:00 UTC.</p>');
}
function cloudTake(n){if(WonderGear.cloudClaim(S,n)){save();cloudPointsShow();cloudHud()}}
// Cloud Shop (2026-12-29, user: "a picture and what it costs, and above all how much you have"): her tokens big on top, a picture and a price
// per ware, no other words. A tap opens the ware's small card (name, one line, Buy); its cross goes back to the shop.
let cloudShopBack='';
function cloudShopShow(){
 const r=WonderGear,v=r.cloudState(S);bagArtVars();cloudShopBack='';
 const tile=(id,price,ico,poor,out,act)=>'<button class="cls-w'+(out?' out':poor?' poor':'')+'" aria-label="'+(r.bagItemById[id]?.name||'Carnage Flask')+'" onclick="'+act+'">'+denPlain+bagIcon(id)+'<span>'+(out?'Sold out':ico+fmt(price))+'</span></button>';
 popup('<h2>Cloud Shop</h2><div class="cls-bal">'+cloudTokenIcon()+'<b>'+fmt(v.tokens)+'</b></div><div class="cls-grid">'
  +tile('potion',r.cloudRules.flaskPrice,uiIcon('prism'),(S.scales||0)<r.cloudRules.flaskPrice,v.fw.n>=r.cloudRules.flaskWeek,'cloudShopTo(cloudFlaskShow)')
  +r.cloudShop.map(w=>tile(w.id,w.price,cloudTokenIcon(),v.tokens<w.price,r.wareLeft(S,'cloud',w)<1,"cloudShopTo(cloudWare,'"+w.id+"')")).join('')+'</div>');
 $('#modal').classList.add('cls-pop');
}
function cloudShopTo(f,id){
 f(id);cloudShopBack=screen;
 $('#modal')?.addEventListener?.('close',()=>{if(cloudShopBack&&cloudShopBack===screen)cloudShopShow();cloudShopBack=''},{once:true});
}
function cloudWare(id){
 const r=WonderGear,w=r.cloudShop.find(x=>x.id===id),i=r.bagItemById[id];if(!w)return;const left=r.wareLeft(S,'cloud',w),poor=r.cloudState(S).tokens<w.price;
 popup('<div class="cls-card">'+bagIcon(id)+'<h2>'+i.name+'</h2><p>'+i.text+'</p><button class="den-gold'+(poor?' poor':'')+'" '+(left<1?'disabled':'')+' onclick="cloudBuy(\''+id+'\')">'+denPlain+(left<1?'Sold out until Monday':'Buy '+cloudTokenIcon()+fmt(w.price))+'</button>'+(left>0?'<small>'+left+' left this week</small>':'')+'</div>');
 $('#modal').classList.add('cls-pop','cls-one');
}
function cloudBuy(id){const r=WonderGear;if(!r.buyCloud(S,id)){const w=r.cloudShop.find(x=>x.id===id);toast(w&&r.wareLeft(S,'cloud',w)<1?'Sold out until Monday':'Not enough Cloud Tokens');return}save();cloudShopShow();toast(r.bagItemById[id].name+' sent to the bag')}
function cloudStatusShow(){
 const rows=cloudActive().map((f,i)=>{let held=0,pts=0;for(let t=0;t<WonderGear.cloudRules.territories;t++){if(cloudOwner(t)===i)held++;pts+=cloudFactionScores(t)[i]||0}return {f,i,held,pts}}).sort((a,b)=>b.held-a.held||b.pts-a.pts);
 popup('<h2>Faction Battle Status</h2><p>Defenders return in <b>'+cloudClock()+'</b> (the next Cloud War window). A territory goes to the first faction with '+WonderGear.cloudRules.openAt+' points in it this round, and stays with it after the round.</p><div class="cloud-table"><div><b>Faction</b><b>Territories</b><b>Points this round</b></div>'+rows.map(x=>'<div class="'+(x.i===cloudMine?'me':'')+'"><span style="color:'+x.f[3]+'">'+x.f[0]+(x.i===cloudMine?' (you)':'')+'</span><b>'+x.held+'</b><b>'+x.pts+'</b></div>').join('')+'</div>');
}
// Together: what her faction brought today (AI adventurers, labelled; their part grows through the day) and the shared gifts.
const cloudAllies=['Vesper','Thane','Aeris','Wren','Orin','Juno'];
function cloudTeamList(now=Date.now()){
 const r=WonderGear,v=r.cloudState(S,now),d=new Date(now),hours=d.getUTCHours()+d.getUTCMinutes()/60,seed=n=>[...v.day+n].reduce((h,c)=>(h*31+c.charCodeAt(0))%997,7)/997;
 return [...cloudAllies.map(n=>({n,pts:Math.round(r.cloudRules.carnageCap*(.4+.6*seed(n))*Math.min(1,hours/20)/10)*10})),{n:heroNm(),pts:v.carnage,me:true}];
}
const cloudTeamSum=()=>cloudTeamList().reduce((n,x)=>n+x.pts,0);
const cloudTeamReady=n=>{const v=WonderGear.cloudState(S),T=WonderGear.cloudTeam;return v.carnage>=T.min&&!v.tg?.includes(n)&&cloudTeamSum()>=T.steps[n].at};
const cloudTeamDue=()=>WonderGear.cloudTeam.steps.some((x,n)=>cloudTeamReady(n));
function cloudRankShow(){
 const T=WonderGear.cloudTeam,v=WonderGear.cloudState(S),list=cloudTeamList(),sum=list.reduce((n,x)=>n+x.pts,0),top=T.steps[T.steps.length-1].at,f=cloudFactions[cloudMine],ok=v.carnage>=T.min;
 popup('<h2>Together</h2><p>All of '+f[0]+' fills one goal a day.<br>The same gifts for everyone who helps.</p><div class="cloud-goal"><i style="width:'+Math.min(100,sum/top*100)+'%"></i><b>'+fmt(sum)+' / '+fmt(top)+' Carnage</b></div><p class="cloud-part '+(ok?'ok':'')+'">'+(ok?'✓ You helped today':'Your part: '+v.carnage+' / '+T.min+' Carnage')+'</p>'
  +'<div class="cloud-steps">'+T.steps.map((x,n)=>{const got=v.tg?.includes(n),can=cloudTeamReady(n);return '<div class="'+(got?'got':can?'ready':'')+'"><b>'+fmt(x.at)+'</b><span class="bag-gains">'+cloudItems(x.items)+'</span>'+(got?'<em>Claimed</em>':can?'<button class="den-gold" onclick="cloudTeamTake('+n+')">'+denPlain+'Claim</button>':'<em>'+(sum>=x.at?'Help first':'Filling')+'</em>')+'</div>'}).join('')+'</div>'
  +'<div class="cloud-help">'+list.filter(x=>x.pts>0).map(x=>'<span class="'+(x.me?'me':'')+'">'+esc(x.n)+(x.me?'':' <small>AI</small>')+' <b>'+fmt(x.pts)+'</b></span>').join('')+'</div><p>Starts again at 00:00 UTC.</p>');
}
function cloudTeamTake(n){if(WonderGear.cloudTeamClaim(S,n,cloudTeamSum())){save();cloudRankShow();cloudHud()}}
// A defender someone else has beaten this window: she can still join in once (half the fight, her own full reward).
function cloudEcho(index,slot){
 const role=cloudPortalSlots[slot]?.[0],v=WonderGear.cloudState(S);
 return !!role&&!cloudVeiled(index)&&cloudDamage(index,slot)>=cloudEnemyHealth[role]&&!((S.cloudWarHits?.[index]?.[slot]||0)>=cloudEnemyHealth[role])&&!v.ec?.includes(index*10+slot)&&(v.rk[role]||0)<WonderGear.cloudRewardCap[role]&&cloudCarnageLeft()>0;
}
const cloudNextPick=index=>{const n=cloudNextTarget(index);return n>=0?n:cloudPortalSlots.findIndex((x,slot)=>cloudEcho(index,slot))};
// The one place a won fight is written down and paid (hall and background).
function cloudDefeat(index,slot,echo){
 const role=cloudPortalSlots[slot][0],lim=cloudEnemyHealth[role];
 if(echo){if(!WonderGear.cloudEchoTake(S,index,slot))return null}
 else{const hits=(S.cloudWarHits??={})[index]??=Array(10).fill(0);if(hits[slot]>=lim)return null;hits[slot]=lim}
 const k=WonderGear.cloudKill(S,role,cloudCarnageCost[role]);if(typeof cloudModeKill==='function')cloudModeKill();if(typeof trailTick==='function')trailTick('cloudkill');
 let loot=k.gain?cloudLootRoll(role):{};for(const [id,n] of Object.entries(loot))WonderGear.bagAdd(S,id,n);if(!Object.keys(loot).length)loot=null;
 return {gain:k.gain,capped:k.capped,loot};
}
// Refreshes the clock and the counters at the top of the map without drawing the board again.
function cloudHud(){
 const v=WonderGear.cloudState(S),clock=document.querySelector('[data-round]'),pts=document.querySelector('[data-carnage]'),dot=document.querySelector('.cloud-tool .cloud-dot:not(.team)');
 if(clock)clock.textContent=cloudWinLabel();if(pts)pts.textContent=cloudCarnageLeft()+' / '+WonderGear.cloudRules.carnageCap;if(dot)dot.hidden=!cloudClaimable();const td=document.querySelector('.cloud-dot.team');if(td)td.hidden=!cloudTeamDue();
}
function cloudBotTarget(faction){
 const hit=index=>{if(S.cloudPatrol?.by?.[index]!==undefined&&S.cloudPatrol.by[index]!==faction&&cloudFactionScores(index).some(n=>n>0))return null;
  for(const slot of [4,1,0,5,2,6,3,7,8,9])if(cloudDamage(index,slot)<cloudEnemyHealth[cloudPortalSlots[slot][0]]&&cloudPlayerDuel!==index*10+slot)return {index,slot};return null};
 for(const position of cloudPatrol){
  const index=faction*6+position;
  if(cloudOwner(index)===faction||(faction!==cloudMine&&cloudOwner(index)===cloudMine))continue;
  const t=hit(index);if(t)return t;
 }
 // Its own six held: the AI faction pushes into a neighbour along a road (a city of Reina's faction stays hers).
 if(faction!==cloudMine&&cloudOpen(faction)===6){
  const n=cloudTerritories().length;
  for(let index=0;index<n;index++){
   if(Math.floor(index/6)===faction||cloudOwner(index)===cloudMine||!cloudCanOpen(faction,index))continue;
   const t=hit(index);if(t)return t;
  }
 }
 return null;
}
function cloudPatrolText(faction,slot){
 return cloudSquads[faction].join(' & ')+' · Fighting '+cloudPortalSlots[slot][0];
}
function cloudCapturePanel(index){
 const faction=Math.floor(index/6),scores=cloudFactionScores(index),owner=cloudOwner(index);
 const target=index<24?cloudBotTarget(faction):null;
 const points=scores.map((n,i)=>n?cloudFactions[i][0]+' '+n+'/'+WonderGear.cloudRules.openAt:'').filter(Boolean).join(' · ');
 return '<p>'+(owner<0?'Unowned':cloudFactions[owner][0]+' controls this territory')+' · '+(points||'0/'+WonderGear.cloudRules.openAt+' territory points')+'</p>'+
  (target?.index===index?'<p>'+cloudPatrolText(faction,target.slot)+'</p>':'');
}
function startCloudPatrol(){
 clearInterval(cloudBotTimer);
 S.cloudPatrol??={hits:{},last:Date.now()};
 cloudBotTimer=setInterval(()=>{
  if(screen!=='cloudWar'){clearInterval(cloudBotTimer);return;}
  if(cloudRoundCheck()&&!cloudPlayerDuel){cityCloudWar();return}
  cloudHud();
  if(document.hidden||Date.now()-S.cloudPatrol.last<6500||!WonderGear.cloudWin().open)return;
  let moved=false;
  for(let faction=0;faction<cloudCount;faction++){
   const target=cloudBotTarget(faction);
   if(!target)continue;
   const {index,slot}=target;
   const hits=S.cloudPatrol.hits[index]??=Array(10).fill(0);
   hits[slot]++;(S.cloudPatrol.by??={})[index]=faction;
   moved=true;
  }
  if(!moved)return;
  S.cloudPatrol.last=Date.now();
  save();
  const board=document.querySelector('.cloud-four-board');
  if(board)board.outerHTML=cloudFourBoard(cloudTerritories());
  const panel=document.querySelector('[data-patrol-zone]');
  if(panel){
   const index=Number(panel.dataset.patrolZone);
   panel.innerHTML=cloudCapturePanel(index);
   panel.parentElement.querySelectorAll('.portal-strike').forEach((button,slot)=>{
    const remaining=cloudEnemyHealth[cloudPortalSlots[slot][0]]-cloudDamage(index,slot);
    button.disabled=remaining<=0;
    button.querySelector('progress').value=remaining;
   });
  }
 },1000);
}
function cloudArenaStyle(slot){
 return "--arena-art:url('assets/generated/cloud-arena-"+slot+".webp')";
}
// Cloud War defenders move (user: "the enemies are static, animate them"): four painted frames per defender
// (scripts/build-cloud-foes.py writes CLOUD_FOE_META = frame 0's box in a cell): breathing 0 <-> 1, wind-up 2 before it
// throws its orb, the lunge 3 as it throws, and a recoil with a squash when an arrow lands.
const CLOUD_FOE_META={"7":[52,107,552,525],"8":[54,155,534,477],"9":[49,123,547,509],"10":[47,98,551,534],"12":[51,130,540,502],"13":[45,148,549,484],"14":[50,158,541,474],"16":[52,142,542,490]};
const CLOUD_FOE_IDLE=1.6,CLOUD_FOE_WIND=.5,CLOUD_FOE_LUNGE=.42,CLOUD_FOE_HIT=.2;
function drawCloudFoe(ctx,art,x,floor,width,height,t,nextOrb,orbAt,hurtAt){
 const m=CLOUD_FOE_META[art],im=m?artBitmap('cloud-foe-t'+art):null;
 if(!im?.complete||!im.naturalWidth)return drawArtSprite(ctx,'guardian-t'+art,x,floor,width,height);
 const cell=im.naturalHeight,k=Math.min(width/m[2],height/m[3]),size=cell*k,ox=x-(m[0]+m[2]/2)*k,oy=floor-(m[1]+m[3])*k;
 const lungeK=orbAt!=null?(t-orbAt)/CLOUD_FOE_LUNGE:9,lunge=lungeK>=0&&lungeK<1,wind=!lunge&&nextOrb-t<CLOUD_FOE_WIND&&nextOrb>t,hitK=(t-hurtAt)/CLOUD_FOE_HIT;
 let a,b=null,mix=0;
 if(lunge)a=3;else if(wind)a=2;else{const p=(t%CLOUD_FOE_IDLE)/CLOUD_FOE_IDLE;a=p<.5?0:1;b=1-a;const edge=Math.min(Math.abs(p-.5),p,1-p);mix=edge<.035?.5-edge/.07:0}
 const breath=Math.sin(t*Math.PI*2/CLOUD_FOE_IDLE),dx=(lunge?-16*Math.sin(Math.PI*lungeK):0)+(hitK>=0&&hitK<1?9*(1-hitK):0)+(wind?4:0),sq=hitK>=0&&hitK<1?.05*(1-hitK):0;
 ctx.save();ctx.translate(x+dx,floor);ctx.scale(1+sq+breath*.006,1-sq+breath*.012);ctx.translate(-x,-floor);
 ctx.drawImage(im,a*cell,0,cell,cell,ox,oy,size,size);
 if(mix>0&&b!==null){ctx.globalAlpha*=mix;ctx.drawImage(im,b*cell,0,cell,cell,ox,oy,size,size)}
 ctx.restore();return true;
}
// Ground shadows; each fades with its figure (user: "remove the shadow of a defeated boss").
function cloudArenaFloor(ctx,heroA=1,foeA=1){
 ctx.save();ctx.fillStyle='#1e292ead';
 for(const [x,a] of [[140,heroA],[486,foeA]]){
  if(a<=0)continue;ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(x,366,x===486?77:40,9,0,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
// No automatic jump to the next defender (user: "no auto hop from boss to boss in Cloud War, I choose myself"):
// after a win the fight returns to the city window, where she picks the next one.
let cloudMapOffset=[0,0],cloudAutoNext=false,cloudHallTab='Boss';
const cloudRideMs=1900;
// The hall of a city: who is left, who is back by the round's end, which faction beat whom; tap a row to fight it.
function cloudBossName(slot){return cloudDefName(slot)}
const cloudNextTarget=index=>cloudPortalSlots.findIndex(([role],slot)=>cloudDamage(index,slot)<cloudEnemyHealth[role]);
function cloudHallPick(index,slot){if(cloudBattle&&!cloudBattle.done&&cloudBattle.index===index&&cloudBattle.slot===slot)return;if(cloudDamage(index,slot)>=cloudEnemyHealth[cloudPortalSlots[slot][0]]){toast('Defeated · returns in '+cloudClock());return}cloudRide(index,slot)}
// Pathfinding: Reina rides across the hall on her mount to the chosen defender, then fights it (Boss List tap and
// Auto next). The fight runs on the battle clock below, so the ride is just the start of the next timed fight.
function cloudRide(index,slot){
 if(cloudBattle&&!cloudBattle.done)cloudFightStop(true);
 cloudFightStart(index,slot,cloudRideMs);
 if(screen==='cloudWar')cloudBattleView();
}
function cloudHallTabs(tab,index,slot){cloudHallTab=tab;const hall=document.querySelector('.cloud-hall');if(hall)hall.outerHTML=cloudHall(index,slot)}
function cloudHall(index,current){
 const sector=index<24?Math.floor(index/6):(S.cloudPatrol?.by?.[index]??-1),pts=cloudFactionScores(index)[cloudMine]||0,owner=cloudOwner(index),holy=index<24?cloudOwner(Math.floor(index/6)*6):owner,v=WonderGear.cloudState(S);
 const mine=S.cloudWarHits?.[index]||[],bots=S.cloudPatrol?.hits?.[index]||[];
 const rows=cloudPortalSlots.map(([role],slot)=>{const lim=cloudEnemyHealth[role],down=cloudDamage(index,slot)>=lim,by=down?((mine[slot]||0)>=lim?cloudMine:sector):-1,now=slot===current;
  return `<button class="hall-row role-${role.toLowerCase()} ${now?'now':''}" onclick="cloudHallPick(${index},${slot})">${denPlain}<b>${cloudBossName(slot)}</b><em class="${down?'':'up'}">${now?'Fighting':down?cloudClock():'Refreshed'}</em><span style="color:${by>=0?cloudFactions[by][3]:'#9fb0d8'}">${by>=0?cloudFactions[by][0]:'None'}</span></button>`}).join('');
 const killers=[[esc(heroNm()),cloudMine,mine.filter((n,slot)=>n>=cloudEnemyHealth[cloudPortalSlots[slot][0]]).length],...(sector===cloudMine?cloudSquads[cloudMine].map((n,i)=>[n+' <small>AI</small>',cloudMine,bots.filter((h,slot)=>h>0&&slot%2===i).length]):[])].sort((a,b)=>b[2]-a[2]);
 const dmg=killers.map(([n,f,k],i)=>`<div class="hall-row"><b>${i+1}. ${n}</b><em class="up">${k} defeated</em><span style="color:${cloudFactions[f][3]}">${cloudFactions[f][0]}</span></div>`).join('');
 return `<div class="cloud-hall"><div class="hall-info"><span>Carnage <b>${cloudCarnageLeft()}/${WonderGear.cloudRules.carnageCap}</b></span><span>Territory <b>${pts}</b> <i class="${owner===cloudMine?'ok':''}">${owner===cloudMine?'Occupied':'Not occupied'}</i></span><span>Holy Land <b style="color:${holy>=0?cloudFactions[holy][3]:'#5a6b88'}">${holy>=0?cloudFactions[holy][0]:'None'}</b></span></div>
  <div class="hall-tabs"><button aria-pressed="${cloudHallTab==='Boss'}" onclick="cloudHallTabs('Boss',${index},${current})">${denPlain}Boss List</button><button aria-pressed="${cloudHallTab==='Dmg'}" onclick="cloudHallTabs('Dmg',${index},${current})">${denPlain}DMG Rankings</button></div>
  <div class="hall-list">${cloudHallTab==='Boss'?rows:dmg}</div></div>`;
}
// Cloud War fights run on a clock (user: "each fight about a minute, auto, so you can see Reina fighting, and I can
// still leave to the menus instead of only watching"). A fight lasts CLOUD_FIGHT seconds for a full defender (less if
// it was already hurt); the result is settled by a one-second ticker whatever screen is open, Auto next rides on to the
// next defender, and a small pill on other screens shows the fight and brings her back to it. The canvas only draws.
const CLOUD_FIGHT={Guard:45,Elite:60,Boss:75},CLOUD_BURST={sec:4,cd:8},CLOUD_LOOT_MS=2400;
// Weak heroes fight longer (user 2026-12-16, the reference: below ~150-300M power a defender takes minutes, above that everyone
// takes about the same time, so a 10B player cannot take every boss): a fight lasts CLOUD_FIGHT x (even / her power), at least x1 and
// at most `CLOUD_SLOW_MAX`; `even` = CLOUD_EVEN[role] of an on-curve player's power at the server's level (WonderScale). Placeholders.
const CLOUD_EVEN={Guard:.06,Elite:.08,Boss:.1},CLOUD_SLOW_MAX=4;
function cloudFightSecs(role){let even=0,power=1;try{even=WonderScale.power(WonderProgress.server(S).level)*CLOUD_EVEN[role];power=Math.max(1,stats().power)}catch{}return CLOUD_FIGHT[role]*Math.max(1,Math.min(CLOUD_SLOW_MAX,even/power))}
let cloudBattle=null,cloudBattleTimer=0,cloudViewGen=0;
const CLOUD_PET_SPOTS=[[236,384],[54,396],[318,338]];
function cloudFightStart(index,slot,delay=0){
 const role=cloudPortalSlots[slot][0],limit=cloudEnemyHealth[role],left=Math.max(.05,1-cloudDamage(index,slot)/limit);
 cloudBattle={index,slot,role,hp0:left,start:Date.now()+delay,dur:cloudFightSecs(role)*left*1000,burstAt:0,done:false};
 cloudPlayerDuel=index*10+slot;clearInterval(cloudBattleTimer);cloudBattleTimer=setInterval(cloudFightTick,1000);cloudFightTick();
}
const cloudFightP=(b,now=Date.now())=>Math.max(0,Math.min(1,(now-b.start)/b.dur));
const cloudFightHp=(b,now)=>b.hp0*(1-cloudFightP(b,now));
// Leaving for another defender keeps the damage done so far.
function cloudFightStop(keep){
 const b=cloudBattle;if(!b)return;
 if(keep&&!b.done&&!b.echo&&Date.now()>b.start){const lim=cloudEnemyHealth[b.role],hits=(S.cloudWarHits??={})[b.index]??=Array(10).fill(0);hits[b.slot]=Math.max(hits[b.slot]||0,Math.min(lim-1,Math.floor(lim*(1-cloudFightHp(b)))));save()}
 cloudBattle=null;cloudPlayerDuel=null;clearInterval(cloudBattleTimer);cloudBattleTimer=0;cloudPill();
}
function cloudFightSettle(){
 const b=cloudBattle,{index,slot,role}=b,res=cloudDefeat(index,slot,b.echo),gain=res?.gain||0,loot=res?.loot||null;save();
 b.done=true;b.result={gain,loot};b.doneAt=Date.now();
 const next=cloudNextTarget(index),watching=document.querySelector('.cloud-encounter canvas');
 if(!watching)toast('⚔ '+cloudBossName(slot)+' defeated'+(b.echo?'':' · +'+cloudEnemyScore[role]+' territory points')+(gain?' · −'+gain+' Carnage':' · no Carnage left, no rewards'));
 b.next=cloudAutoNext&&next>=0?next:-1;
}
function cloudFightTick(){
 const b=cloudBattle;if(!b){cloudFightStop(false);return}
 const now=Date.now();
 if(!b.done&&now>=b.start+b.dur)cloudFightSettle();
 if(b.done&&now>=b.doneAt+CLOUD_LOOT_MS){
  if(b.next>=0){const {index}=b,next=b.next;cloudBattle=null;cloudFightStart(index,next,cloudRideMs);if(document.querySelector('.cloud-encounter canvas'))cloudBattleView();return}
  const back=!!document.querySelector('.cloud-encounter canvas'),{index}=b;cloudFightStop(false);
  if(back&&screen==='cloudWar'){cityCloudWar();cloudTerritory(index)}return;
 }
 cloudPill();
}
// The pill on other screens: who she fights and how far; a tap brings the fight back.
function cloudPill(){
 if(typeof document.createElement!=='function'||typeof document.getElementById!=='function')return;
 const stage=document.getElementById('stage')||document.body;let pill=document.getElementById('cloudPill');
 const b=cloudBattle,showing=!!document.querySelector('.cloud-encounter canvas');
 if(!b||showing){pill?.remove();return}
 if(!pill){pill=document.createElement('button');pill.id='cloudPill';pill.className='cloud-pill';pill.onclick=()=>{const b=cloudBattle;if(b&&!b.done)cloudCrawl(b.index,b.slot);else go('cloudWar')};stage.append(pill)}
 const now=Date.now(),txt=b.done?'Victory · '+cloudBossName(b.slot):now<b.start?'Pathfinding · '+cloudBossName(b.slot):cloudBossName(b.slot)+' · '+Math.round(cloudFightHp(b,now)*100)+'% HP';
 pill.innerHTML=`<img src="${reinaLookPath(false)}" alt=""><span><b>⚔ Cloud War</b><small>${txt}</small></span><i>Watch</i>`;
}
function cloudStrike(index,slot){
 const defender=cloudPortalSlots[slot],place=cloudTerritories()[index];
 if(screen!=='cloudWar'||!defender||!place||(Math.floor(index/6)!==cloudMine&&cloudVeiled(index)))return;
 if(cloudDamage(index,slot)>=cloudEnemyHealth[defender[0]]&&!cloudEcho(index,slot))return;
 cloudCrawl(index,slot);// the fight happens in a hall now (cloudfight.js)
}
// The battle view draws the running fight: Reina's volleys, her three pets' bolts, the defender's orbs, damage numbers.
function cloudBattleView(){
 const b=cloudBattle;if(!b||screen!=='cloudWar')return;
 const {index,slot,role}=b,place=cloudTerritories()[index],art=cloudPortalSlots[slot][3],gen=++cloudViewGen,mapOffset=cloudMapOffset;
 $('#modal').close();cloudPill();
 const body=$('#main'),maxHp=role==='Boss'?3000000:role==='Elite'?2100000:1500000;
 body.innerHTML=`<section class="cloud-encounter cf2" style="${cloudArenaStyle(slot)}"><div class="cf-top"><button data-back data-exit aria-label="Leave · keeps fighting">‹</button><h2>${place.name} · ${cloudBossName(slot)}</h2><span class="cf-clock">${wico('time')} <b data-clock></b></span></div><div class="cloud-battlefield"><canvas width="1280" height="840" aria-label="Reina fighting the ${role}"></canvas><label class="cf-hp role-${role.toLowerCase()}"><i>${role==='Boss'?'Golden Boss':role}</i><progress max="1000" value="1000"></progress><b data-enemy-hp></b></label><p data-status class="cf-status">Auto-fighting</p></div><div class="cloud-hall-buttons"><button class="cf-burst" data-burst>${denPlain}${typeof heroWord==='function'?heroWord('cloud'):'Celestial Arrow'}</button><button class="cf-stop" data-stop>${denPlain}Stop</button></div>${cloudHall(index,slot)}</section>`;
 if(typeof body.querySelector!=='function')return;   // test page without a DOM: the fight still runs on the clock
 const canvas=body.querySelector('canvas'),ctx=canvas.getContext('2d'),burst=body.querySelector('[data-burst]'),bar=body.querySelector('progress'),number=body.querySelector('[data-enemy-hp]'),clock=body.querySelector('[data-clock]'),status=body.querySelector('[data-status]');
 const pets=(WonderGear.petTeam(S)||[]).slice(0,3).filter(Boolean).map((id,i)=>({id,i,next:.8+i*.7,kick:0}));
 const actor={clock:0,heroShotAt:-1,spriteIdle:true},g={hitFX:[]},shots=[],bolts=[],nums=[];
 let t=0,last=performance.now(),nextShot=.2,nextOrb=2.2,orb=null,hurt=-9,shownDone=false;
 // Companion skills in the fight (the fight is a timed show, so these are drawn, not scored; dungeons run the real ones): Elf Sparkstrike
 // bolts, Mount heals, Cloak Riptide (an orb is halved), Footprint Fury Trail (arrows crit), Tail Whip (the defender's next orb is late).
 const cmp={elf:CompUp.skillLv(CompUp.comp(S,'elf').level,0,'elf')>0,heal:CompUp.mountHeal(S,Math.max(1000,(WonderGear.stats?.(S)||{}).health||1000)),tide:CompUp.procOn(S,'cloak',4),fury:CompUp.procOn(S,'footprint',2),whip:CompUp.procOn(S,'tail',3)};
 const cx={sparkAt:CompUp.sparkPace,sparks:[],healAt:CompUp.mountEvery,tideUntil:0,tideReady:0,furyUntil:0,furyReady:0,whipReady:0};
 const back=()=>{cloudPill();cityCloudWar();const r=$('.cloud-field.map-4');if(r){r.scrollLeft=mapOffset[0];r.scrollTop=mapOffset[1]}cloudTerritory(index)};
 body.querySelector('[data-exit]').onclick=()=>{cloudViewGen++;back()};
 body.querySelector('[data-stop]').onclick=()=>{cloudViewGen++;cloudFightStop(true);back()};
 const hit=()=>{const c=cloudBattle;if(!c||c.done||Date.now()<c.start||Date.now()<c.burstAt)return;c.start-=CLOUD_BURST.sec*1000;c.burstAt=Date.now()+CLOUD_BURST.cd*1000;shots.push({at:t,big:true});actor.heroShotAt=t};
 burst.onclick=hit;canvas.onclick=hit;
 const dmg=big=>Math.round(maxHp/((cloudBattle?.dur?cloudBattle.dur/1000/(cloudBattle.hp0||1):CLOUD_FIGHT[role])*1.6)*(big?6:.8+Math.random()*.5));
 function frame(now){
  if(gen!==cloudViewGen||!canvas.isConnected||screen!=='cloudWar')return;
  const c=cloudBattle;if(!c){return}
  const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt;actor.clock=t;tickImpacts(g,dt);
  const wall=Date.now(),riding=wall<c.start,hp=c.done?0:cloudFightHp(c,wall);
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,640,420);
  // While she rides to the next defender only the rider is shown (user: "why two Reinas, one standing, one on the mount").
  const foeA=c.done?Math.max(0,1-(wall-c.doneAt)/600):riding?.4:1;cloudArenaFloor(ctx,riding?0:1,c.done&&wall-c.doneAt>=600?0:foeA);
  // Pathfinding overlay while she rides to this defender.
  let path=canvas.parentElement.querySelector('.cloud-path');
  if(riding&&!path){canvas.parentElement.insertAdjacentHTML('beforeend',`<div class="cloud-path" role="status"><img src="${reinaLookPath(true)}" alt="Reina riding"><strong>⚔ Pathfinding</strong><small>to ${cloudBossName(slot)}</small></div>`)}
  if(!riding&&path)path.remove();
  if(!riding){
   if(!c.done&&t>=nextShot){shots.push({at:t,big:false});actor.heroShotAt=t;nextShot=t+.65}
   for(const p of pets){p.kick=Math.max(0,p.kick-dt*2);if(!c.done&&t>=p.next){bolts.push({at:t,from:p.i});p.kick=1;p.next=t+2.4}}
   if(!c.done&&t>=nextOrb){orb=t;nextOrb=t+3.2}
   if(!c.done){
    if(cmp.elf&&t>=cx.sparkAt){cx.sparkAt=t+CompUp.sparkPace;cx.sparks.push(t);nums.push({at:t,n:Math.round(dmg(false)*.3),x:470+Math.random()*40,y:230,spark:true})}
    if(cmp.heal>0&&t>=cx.healAt){cx.healAt=t+CompUp.mountEvery;nums.push({at:t,n:'+'+fmt(cmp.heal),x:130,y:196,heal:true});addImpact(g,140,230,'#9fffb0')}
    if(cmp.fury&&t>=cx.furyReady&&t>=cx.furyUntil&&Math.random()<CompUp.furyChance*.4){cx.furyUntil=t+CompUp.furySecs;cx.furyReady=t+CompUp.furyCd;nums.push({at:t,n:'FURY',x:140,y:176,word:'#ffb36b'})}
   }
  }
  // Pets stand clear of Reina and of each other (user: they hid one another); the one further back is drawn behind her.
  const cloudPetDraw=p=>{const [x,y]=CLOUD_PET_SPOTS[p.i],hop=Math.sin(t*3+p.i)*3+petKickShape(1-p.kick).lunge*6;ctx.save();ctx.globalAlpha=riding?.35:1;if(typeof drawPetEvoGlow==='function')drawPetEvoGlow(ctx,p.id,x,y,72,t+p.i*.9);drawPetAnim(ctx,p.id,x,y-hop,72,72,t+p.i*.37,petKickShape(1-p.kick).atk);ctx.restore()};
  if(!riding)pets.filter(p=>CLOUD_PET_SPOTS[p.i][1]<368).forEach(cloudPetDraw);
  // Figures stand out from the painted hall (user: "Reina and the boss blend into the background"): a white rim and richer colour.
  if(!riding){ctx.save();ctx.shadowColor='#ffffffe6';ctx.shadowBlur=9;ctx.filter='saturate(1.18) contrast(1.06)';drawReina(ctx,actor,140,368,155,220);ctx.restore()}const bowAt=reinaBowPoint(140,368,155,220);
  if(!riding)pets.filter(p=>CLOUD_PET_SPOTS[p.i][1]>=368).forEach(cloudPetDraw);
  if(!c.done||wall-c.doneAt<600){ctx.save();ctx.filter='saturate(1.2) contrast(1.08)';if(role==='Boss'){ctx.shadowColor='#ffd361';ctx.shadowBlur=14}else{ctx.shadowColor='#ffffffe6';ctx.shadowBlur=10}if(t-hurt<.12)ctx.filter='brightness(1.8)';ctx.globalAlpha=foeA;drawCloudFoe(ctx,art,486,369,200,245,t,nextOrb,orb,hurt);ctx.restore()}
  for(let i=shots.length-1;i>=0;i--){const k=(t-shots[i].at)/.3;if(k>=1){const crit=t<cx.furyUntil&&!shots[i].big,n=Math.round(dmg(shots[i].big)*(crit?1.5:1));nums.push({at:t,n,big:shots[i].big||crit,x:470+Math.random()*40,y:200});addImpact(g,480,232,shots[i].big?'#ffe27a':'#fff0c0');hurt=t;shots.splice(i,1)}else{const ax=bowAt[0]+(470-bowAt[0])*k,ay=bowAt[1]+(236-bowAt[1])*k,col=registeredShootBitmap()?.color||'#ffe27a',len=Math.min(ax-bowAt[0],shots[i].big?150:95);
   // a glowing trail behind each arrow, in the bow's colour (the Celestial Arrow's is longer and wider)
   ctx.save();ctx.globalCompositeOperation='lighter';const tr=ctx.createLinearGradient(ax-len,ay,ax,ay);tr.addColorStop(0,'#0000');tr.addColorStop(1,col);ctx.strokeStyle=tr;ctx.lineCap='round';
   ctx.lineWidth=shots[i].big?10:5;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(ax-len,ay+(bowAt[1]-236)*len/(470-bowAt[0])*0);ctx.lineTo(ax-8,ay);ctx.stroke();ctx.lineWidth=shots[i].big?3:1.6;ctx.globalAlpha=.9;ctx.strokeStyle='#ffffffcc';ctx.beginPath();ctx.moveTo(ax-len*.6,ay);ctx.lineTo(ax-8,ay);ctx.stroke();ctx.restore();
   drawGoldenArrow(ctx,ax,ay,shots[i].big?80:54,.02)}}
  for(let i=bolts.length-1;i>=0;i--){const k=(t-bolts[i].at)/.45,sx=CLOUD_PET_SPOTS[bolts[i].from][0]+20,sy=CLOUD_PET_SPOTS[bolts[i].from][1]-42;if(k>=1){nums.push({at:t,n:Math.round(dmg(false)*.35),x:460+Math.random()*50,y:250,pet:true});addImpact(g,478,250,'#9ff0ff','fire');bolts.splice(i,1)}else{const x=sx+(470-sx)*k,y=sy+(250-sy)*k-40*Math.sin(Math.PI*k);softLight(ctx,x,y,12,'150,230,255',.9)}}
  if(orb!==null){const k=(t-orb)/.8;if(k>=1){orb=null;const tide=cmp.tide&&(t<cx.tideUntil||(t>=cx.tideReady&&Math.random()<CompUp.tideChance*.5));if(tide&&t>=cx.tideUntil){cx.tideUntil=t+CompUp.tideSecs;cx.tideReady=t+CompUp.tideCd;nums.push({at:t,n:'RIPTIDE',x:140,y:176,word:'#9fd8ff'})}nums.push({at:t,n:'−'+Math.round(dmg(false)*.2*(tide?1-CompUp.tideCut:1)),x:120,y:170,foe:true});addImpact(g,150,240,tide?'#9fd8ff':'#d08aff');if(cmp.whip&&t>=cx.whipReady&&Math.random()<CompUp.whipChance){cx.whipReady=t+CompUp.whipCd;nextOrb+=CompUp.whipStun;nums.push({at:t,n:'TAIL WHIP',x:470,y:170,word:'#ffd7a0'})}}else{const x=458-314*k,y=226+28*k-26*Math.sin(Math.PI*k);ctx.save();ctx.fillStyle='#ffdbff';ctx.shadowColor='#b65fff';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(x,y,8,0,2*Math.PI);ctx.fill();ctx.restore()}}
  for(let i=cx.sparks.length-1;i>=0;i--){const k=(t-cx.sparks[i])/.3;if(k>=1){addImpact(g,480,240,'#9be8ff');cx.sparks.splice(i,1)}else softLight(ctx,196+(470-196)*k,206+(240-206)*k,10,'155,232,255',.9)}
  paintImpacts(ctx,g);
  for(let i=nums.length-1;i>=0;i--){const n=nums[i],a=(t-n.at)/.9;if(a>=1){nums.splice(i,1);continue}ctx.save();ctx.globalAlpha=1-a;ctx.font=`900 ${n.word?18:n.big?30:n.pet||n.spark||n.heal?16:20}px Georgia`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle=n.foe?'#5a1040':'#3a1a00';ctx.fillStyle=n.word||(n.foe?'#ffb0e0':n.heal?'#b6ffbf':n.spark?'#9be8ff':n.pet?'#bff4ff':n.big?'#ffe27a':'#fff4d0');const txt=typeof n.n==='number'?fmt(n.n):n.n;ctx.strokeText(txt,n.x,n.y-40*a);ctx.fillText(txt,n.x,n.y-40*a);ctx.restore()}
  number.textContent=Math.ceil(hp*100)+'%';bar.value=Math.round(hp*1000);
  const left=Math.max(0,Math.ceil((c.start+c.dur-wall)/1000));clock.textContent=riding?'riding…':c.done?'won':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' left';
  status.textContent=riding?'Pathfinding to '+cloudBossName(slot):c.done?'Victory!':heroNm()+' · '+Math.max(40,100-Math.round(cloudFightP(c,wall)*35))+'% HP · auto-fighting';
  const cd=Math.ceil((c.burstAt-wall)/1000);burst.disabled=riding||c.done||cd>0;burst.lastChild.textContent=cd>0?'Celestial Arrow · '+cd+'s':'Celestial Arrow';
  if(c.done&&!shownDone){shownDone=true;const {gain,loot}=c.result;bagArtVars();canvas.parentElement.insertAdjacentHTML('beforeend',`<div class="cloud-floating-loot" role="status">${loot?'<div class="bag-gains">'+cloudItems(loot)+'</div>':''}<strong>+${cloudEnemyScore[role]} territory points · ${gain?'−'+gain+' Carnage Points':'no Carnage Points left today: no rewards'}</strong></div>`);const hall=body.querySelector('.cloud-hall');if(hall)hall.outerHTML=cloudHall(index,-1)}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
// The city window: a mini-map of its ten defenders. Tap one to choose it (a defeated one shows when it returns),
// then Go fights the chosen defender. Other factions' cities only show their state.
let cloudPick=null;
function cloudChoose(index,slot){
 const role=cloudPortalSlots[slot][0];
 if(cloudDamage(index,slot)>=cloudEnemyHealth[role]&&!cloudEcho(index,slot)){toast(cloudBossName(slot)+' is defeated · returns in '+cloudClock());return}
 cloudPick={index,slot};cloudTerritory(index);
}
function cloudGo(index){
 if(!WonderGear.cloudWin().open){toast('Cloud War is closed now. It opens at '+cloudLocal(WonderGear.cloudWin().next)+'.');return}
 if(cloudVeiled(index)){toast('Hidden in clouds: hold a city joined to it by a road first.');return}
 const slot=cloudPick?.index===index?cloudPick.slot:cloudNextPick(index);
 if(slot<0){toast('Every defender here is defeated. They return in '+cloudClock()+'.');return}
 cloudPick=null;cloudStrike(index,slot);
}
function cloudPortalPreview(place,index){
 const rewards=cloudPortalRewards[place.rank];
 const paths='M50 31 L24 14 L9 31 L24 48 Z M50 31 L76 14 L91 31 L76 48 Z M50 31 V55 M50 55 H34 V69 L50 87 L66 69 V55 Z';
 // Each outer courtyard holds one elite and two guards around its central paving.
 // Plazas of the simple city maps (art-source/cloud/interior-<rank>.webp), % of the map: boss, elites L / R / below,
 // guards far-left up / down, far-right up / down, bottom-left, bottom-right.
 const pads=({Island:[[50,39],[25,39],[76,39],[50,69],[10.5,24],[10.5,60],[88.5,24],[89,60],[26,85],[74,85]],
  Fortress:[[50,37],[27,39],[72.5,39],[50,70],[15,25],[14.5,52],[85,25],[85,52],[27,81],[72.5,81]],
  Capital:[[50,40],[24,44],[75,44],[50,69],[9.5,29],[9,60],[90.5,29],[91,60],[26,85],[75,85]]})[place.rank]||[[50,37],[27,40],[73,40],[50,64],[13,20],[13,52],[87,20],[87,52],[32,82],[68,82]];
 if(false){
  const defenders=cloudPortalSlots.map(([role,x,y,art])=>`<div class="portal-defender" data-role="${role}" style="left:${x}%;top:${y}%"><small>${role==='Boss'?'Golden Boss':role}</small>${artImage('guardian-t'+art,role)}</div>`).join('');
  return `<section class="cloud-portal-preview"><h2>${place.name}</h2><p>${place.owner} · ${place.rank==='Capital'?'Holy City':place.rank}</p><div class="portal-defenders"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${paths}"/></svg>${defenders}</div><p>Boss personal point pool <b>${rewards.personal}</b></p><div>${dailyTokens(['ui-prism','hud-gems',rewards.armor])}</div></section>`;
 }
 const sector=index<24?Math.floor(index/6):-1,mine=!cloudVeiled(index),home=sector===cloudMine,owner=cloudOwner(index),scores=cloudFactionScores(index);
 if(cloudPick?.index!==index||cloudDamage(index,cloudPick.slot)>=cloudEnemyHealth[cloudPortalSlots[cloudPick.slot][0]]&&!cloudEcho(index,cloudPick.slot))cloudPick=mine&&cloudNextPick(index)>=0?{index,slot:cloudNextPick(index)}:null;
 const pick=cloudPick?.slot??-1;
 const defenders=cloudPortalSlots.map(([role,,,art],slot)=>{const lim=cloudEnemyHealth[role],left=lim-cloudDamage(index,slot),join=left<=0&&cloudEcho(index,slot),down=left<=0&&!join;
  return `<button class="portal-defender portal-strike ${slot===pick?'picked':''} ${down?'down':''}${join?'joinable':''}" aria-label="${cloudBossName(slot)}, ${role}${down?', defeated':''}" style="left:${pads[slot][0]}%;top:${pads[slot][1]}%" data-role="${role}" onclick="cloudChoose(${index},${slot})">${denPlain}<small>${slot===pick?'Target':role==='Boss'?'Boss':role}</small>${artImage(cloudDefArt(slot),role)}${slot===pick?`<i class="city-target"><img src="${artPath('reina-avatar')}" alt="Reina"></i>`:''}${join?'<em class="portal-join">Join</em>':down?`<em class="portal-clock">${cloudClock()}</em>`:`<i class="portal-hp"><u style="width:${left/lim*100}%"></u></i>`}</button>`}).join('');
 const rows=cloudFactions.map((f,i)=>[f,i,scores[i]||0]).filter(([,i,n])=>n>0||i===sector||i===cloudMine).sort((a,b)=>b[2]-a[2]);
 const role=pick>=0?cloudPortalSlots[pick][0]:'Boss',joining=pick>=0&&cloudEcho(index,pick);
 return `<section class="cloud-portal-preview cloud-city"><h2>${place.name}</h2><p class="city-owner">Ownership: <b style="color:${owner>=0?cloudFactions[owner][3]:'#fff'}">${owner>=0?cloudFactions[owner][0]:'None'}</b> · ${place.rank==='Capital'?'Holy City':place.rank}</p>
  ${index>=24?(mine?'<p class="cloud-foreign open">A sanctum of light: '+WonderGear.cloudRules.openAt+' points take it for '+cloudFactions[cloudMine][0]+'. It pays the richest ownership reward.</p>':'<p class="cloud-foreign">A sanctum of light. Hold your Holy City ('+cloudSectorNames[cloudMine][0]+') to open it.</p>'):home?'':mine?'<p class="cloud-foreign open">A city of '+place.owner+'. A road from your cities reaches it: '+WonderGear.cloudRules.openAt+' points take it for '+cloudFactions[cloudMine][0]+'.</p>':'<p class="cloud-foreign">A city of '+place.owner+'. Hold a city joined to it by a road to open it.</p>'}
  <div class="portal-defenders" data-terrain="${place.rank}">${defenders}</div>
  <div class="city-points"><b>Current points:</b>${rows.map(([f,i,n],k)=>`<span style="color:${f[3]}">${k+1}. ${f[0]}: ${n}</span>`).join('')}<small>${WonderGear.cloudRules.openAt} points open the city</small></div>
  <div class="city-kill"><h3>Killing Rewards${pick>=0?' · '+cloudBossName(pick):''}</h3>${joining?'<p class="city-join">Already won here by others. Join in: half the fight, your own full reward.</p>':''}<p>${joining?'':`Territory <b>+${cloudEnemyScore[role]}</b> · `}Carnage <b>−${cloudCarnageCost[role]}</b> (${cloudCarnageLeft()} left) · ${cloudRewardLine(role)} · Possible rewards:</p><div class="bag-gains">${cloudLootView(role)}</div></div>
  <div class="den-actions">${cloudChestReady(index)?`<button class="den-gold city-own" onclick="cloudOwnClaim(${index})">${denPlain}Ownership Reward</button>`:''}${WonderGear.cloudWin().open?`<button class="den-gold city-go" onclick="cloudGo(${index})" ${mine&&pick>=0?'':'disabled'}>${denPlain}${joining?'Join in':'Go'}</button>`:`<button class="den-gold city-go" disabled>${denPlain}Opens at ${cloudLocal(WonderGear.cloudWin().next)}</button>`}</div></section>`;
}
function cloudTerritory(index){
 if(cloudRoundCheck())cityCloudWar();
 const place=cloudTerritories()[index];
 modal(cloudPortalPreview(place,index));return;
 const portraits=cloudDefenders[({Island:"Outpost",Fortress:"Stronghold"})[place.rank]||place.rank].map((role,i)=>'<span>'+artImage('guardian-t'+(7+i),'')+'<small>'+role+'</small></span>').join('');
 modal('<h2>'+place.name+'</h2><p>'+place.rank+' · '+place.owner+'</p><div class="cloud-guards">'+portraits+'</div><h3>Killing Rewards</h3><p>Territory points · 30</p>'+dailyTokens(['ui-prism','hud-gems','gear-armor-t6']));
}
function cloudBrief(){
 const m=cloudModeNow(),open=cloudModesOpen(),next=open[(open.indexOf(m)+1)%open.length],cap=WonderGear.cloudRewardCap;
 if($('#modal').open)$('#modal').close();
 howPop(m.name,[[howPic('cloud-def-guard1'),'Come by the clock','Four windows a day; any one is enough.'],
  [howPic('cloud-def-boss'),'Rewards a day',cap.Boss+' golden bosses, '+cap.Elite+' elites, '+cap.Guard+' guards.'],
  [howPic(m.art,'cover'),'Take cities',WonderGear.cloudRules.openAt+' points open a city; gold roads lead on.'],
  [howPic('cloud-def-elite1'),'Nobody takes your boss','Beaten by others? Join in for your own reward.']],
  'New war every Monday (00:00 UTC)'+(next!==m?' · next: '+next.name:'')+'.',WonderGear.cloudWindows.map(([h,mm])=>{const d=Math.floor(Date.now()/864e5)*864e5;return [cloudLocal(d+h*36e5),'to '+cloudLocal(d+h*36e5+mm*6e4)]}));
}
function cloudFourBoard(nodes){
 // A road inside one faction's sector lights up once BOTH of its cities are open (`openAt` points each) for that faction;
 // until then it is a faint line. Roads into another faction's sector are dashed: those cities are not ours to open.
 const route=(a,b)=>{
  const start=nodes[a],end=nodes[b];
  const x=start.x*6,y=start.y*8,dx=(end.x-start.x)*6,dy=(end.y-start.y)*8;
  const bend=.055;
  const path=`M ${x} ${y} Q ${x+dx/2-dy*bend} ${y+dy/2+dx*bend} ${x+dx} ${y+dy}`;
  const sa=Math.floor(a/6),sb=Math.floor(b/6),oa=cloudOwner(a),ob=cloudOwner(b);
  // Lit when one faction holds both ends (gold for hers, the faction's colour for the others).
  if(oa>=0&&oa===ob){const glow=oa===cloudMine?'#ffd86b':cloudFactions[oa][3];
   return `<g fill="none" stroke-linecap="round" pointer-events="none"><path d="${path}" stroke="${glow}" stroke-width="13" opacity=".6" filter="url(#cloudRoadGlow)"/><path d="${path}" stroke="${glow}" stroke-width="5.5"/><path d="${path}" stroke="#fffbe8" stroke-width="1.8"/></g>`}
  // A road she can push along now (one end hers, the other not yet): a bright gold dashed path.
  const push=(oa===cloudMine&&ob!==cloudMine)||(ob===cloudMine&&oa!==cloudMine);
  if(push)return `<g fill="none" stroke-linecap="round" pointer-events="none"><path d="${path}" stroke="#ffd86b" stroke-width="9" opacity=".35" filter="url(#cloudRoadGlow)"/><path d="${path}" stroke="#ffcf4a" stroke-width="3.4" stroke-dasharray="7 7" class="cloud-push"/></g>`;
  if(sa!==sb)return `<path d="${path}" fill="none" stroke="#fff3cf" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round" opacity=".8" pointer-events="none"/>`;
  return `<path d="${path}" fill="none" stroke="${nodes[a].color}" stroke-width="2.2" opacity=".55" stroke-linecap="round" pointer-events="none"/>`;
 };
 const roads=cloudRoads().map(([a,b])=>route(a,b));
 const ships=cloudActive().map((faction,sector)=>{
  const first=sector*6+3, island=nodes[first];
  let x=sector%2?552:48,y=sector<2?49:751;
  // Smaller wars: the skyship waits outside the entry island, away from the board's centre.
  if(cloudCount!==4)[x,y]=cloudShips[cloudCount](island,sector);
  const endX=island.x*6,endY=island.y*8;
  const trail=`M ${x} ${y} Q ${x} ${(y+endY)/2} ${endX} ${endY}`;
  roads.push(`<g fill="none" stroke-linecap="round"><path d="${trail}" stroke="${island.color}" stroke-width="9" opacity=".5" filter="url(#cloudRoadGlow)"/><path d="${trail}" stroke="${island.color}" stroke-width="4"/><path d="${trail}" stroke="#fff7db" stroke-width="2" stroke-dasharray="2 6"/></g>`);
  return `<g transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${faction[0]} skyship to ${island.name}" onclick="cloudTerritory(${first})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cloudTerritory(${first})}" style="cursor:pointer"><rect x="-32" y="-24" width="64" height="54" fill="transparent"/><image href="assets/generated/hud-isle-skyship.webp" x="-24" y="-24" width="48" height="43"/><text y="29" fill="${island.color}" stroke="#152333" stroke-width="3" paint-order="stroke" font-size="11" font-weight="bold">${faction[0]}</text></g>`;
 }).join('');
 const patrols=cloudActive().map((_,faction)=>cloudBotTarget(faction));
 const markers=nodes.map((p,i)=>{
  if(p.rank==='Sanctum')return '';
  const city=p.rank==='Capital',island=p.rank==='Island';
  const faction=p.owner.toLowerCase();
  const castle=faction==='galewing'?'larkspire':faction;
  const variant=['','gate','tower','grove','crystal','spring'][i%6];
  const asset=city?'cloud-sky-'+castle:'cloud-'+faction+'-'+variant;
  const size=city?100:island?48:65,width=city?133:82;
  // Cleaner labels (user: "the map is beautiful but small, too many captions"): only the name on a gold ribbon, a small
  // "Boss: N" pill above it, the owner as a small coloured flag dot; no faction text, no "under attack" line.
  const label=city?p.name:p.name+' '+p.rank;
  const fontSize=city?9.5:7.8;
  const ribbonWidth=Math.ceil(label.length*fontSize*.52)+6;
  const sector=Math.floor(i/6),owner=cloudOwner(i),target=patrols[sector];
  const alive=cloudAlive(i),badge=(owner>=0?cloudFactions[owner][0]+' · ':'')+'Boss: '+alive+(target?.index===i?' · under attack':'');
  const spriteSize=city?size:Math.round(size*.9);
  // Ownership chest (user photos: a big glowing chest beside every city her faction holds; tap to collect): the Winged
  // Chest cell of comp-bag-items (col 2, row 1) at 46 units, to the right of the city, with a pulsing glow and sparkles.
  const cs=24,chest=cloudChestReady(i)?`<g class="cloud-own-chest" role="button" aria-label="Ownership reward of ${p.name}" onclick="event.stopPropagation();cloudOwnClaim(${i})" transform="translate(${p.x*6+spriteSize*.38} ${p.y*8-spriteSize*.38})"><circle r="${cs*.62}" fill="url(#cloudChestGlow)"></circle><g><image href="${artPath('comp-bag-items')}" x="${-cs/2-2*cs}" y="${-cs/2-cs}" width="${4*cs}" height="${4*cs}" clip-path="url(#cloudChestClip)"/></g><path d="M-9 -12l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff8c0"></path><path d="M10 -7l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#fff"></path></g>`:'';
  // Reina's marker over the city she is fighting in (user: "it is unclear where Reina goes").
  // Cloud veil over cities she cannot open (other factions, or not joined to one of hers yet); a city that has just been
  // won by her faction bursts out of its clouds once (golden ring, sparkles, puffs flying apart).
  const veiled=cloudVeiled(i),r=spriteSize*.5,cy=size*.3-spriteSize*.5;
  // (2026-12-24) Nothing on the map moves by itself: one moving puff made the iPad blur and paint the whole board again on every frame.
  const puff=(dx,dy,k)=>`<circle cx="${dx*r}" cy="${cy+dy*r}" r="${k*r}"></circle>`;
  const veil=veiled?`<g class="cloud-veil" fill="#e4ecf7" filter="url(#cloudVeilBlur)" opacity=".72" pointer-events="none">${puff(-.55,.25,.5,6)}${puff(.5,.2,.52,7)}${puff(0,-.15,.62,8)}${puff(-.25,.5,.45,5.5)}${puff(.3,.55,.45,6.5)}${puff(-.7,-.2,.32,7.5)}${puff(.72,-.25,.3,5)}</g>`:'';
  const won=!veiled&&cloudOwner(i)===cloudMine&&cloudSeenOpen&&!cloudSeenOpen.has(i);
  const reveal=won?`<g class="cloud-reveal" pointer-events="none"><circle cy="${cy}" r="${r*.4}" fill="none" stroke="#ffe27a" stroke-width="6"><animate attributeName="r" from="${r*.3}" to="${r*1.9}" dur="1.4s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" dur="1.4s" fill="freeze"/></circle>${[[-1,0],[1,0],[0,-1],[-.7,.6],[.7,.6]].map(([ax,ay])=>`<circle cx="0" cy="${cy}" r="${r*.45}" fill="#fff" filter="url(#cloudVeilBlur)"><animate attributeName="cx" from="0" to="${ax*r*1.8}" dur="1.3s" fill="freeze"/><animate attributeName="cy" from="${cy}" to="${cy+ay*r*1.6}" dur="1.3s" fill="freeze"/><animate attributeName="opacity" from=".95" to="0" dur="1.3s" fill="freeze"/></circle>`).join('')}${[0,1,2,3,4,5].map(k=>`<path d="M0 -6l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill="#fff6b0" transform="translate(${Math.cos(k)*r*.9} ${cy+Math.sin(k*1.7)*r*.7})"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${k*.12}s" fill="freeze"/></path>`).join('')}</g>`:'';
  const here=typeof cloudBattle!=='undefined'&&cloudBattle&&cloudBattle.index===i?`<g class="cloud-reina-mark" transform="translate(0 ${size*.3-spriteSize-6})"><path d="M-6 10 L0 18 L6 10z" fill="#ffd24a"/><circle r="15" fill="#fff" stroke="#ffd24a" stroke-width="3"/><clipPath id="cloudReinaClip"><circle r="13"/></clipPath><image href="${artPath('reina-avatar')}" x="-13" y="-13" width="26" height="26" clip-path="url(#cloudReinaClip)"/></g>`:'';
  return `<g transform="translate(${p.x*6} ${p.y*8})" role="button" tabindex="0" aria-label="${p.owner}: ${p.name}, ${p.rank}" onclick="cloudTerritory(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cloudTerritory(${i})}" style="cursor:pointer"><rect x="${-width/2}" y="${-size*.65}" width="${width}" height="${size+24}" fill="transparent"/><image href="${artPath(asset)}" x="${-spriteSize/2}" y="${size*.3-spriteSize}" width="${spriteSize}" height="${spriteSize}"/>${veil}${reveal}<rect x="-17" y="${size*.3-2}" width="34" height="10" rx="5" fill="#1d2b44" fill-opacity=".6"/><text y="${size*.3+5.6}" fill="#fff" font-size="7" font-weight="700">Boss: <tspan fill="${alive?'#8dff7a':'#ff9a9a'}">${alive}</tspan></text><path d="M${-ribbonWidth/2-4} ${size*.3+10}h${ribbonWidth+8}l-3 6 3 6h${-ribbonWidth-8}l3-6z" fill="url(#cloudRibbon)" stroke="#b07a22" stroke-width="1.2"/><text y="${size*.3+19.2}" fill="#5a3406" font-size="${fontSize}" font-weight="800">${label}</text>${here}</g>`+chest;
 }).join('');
 cloudSeenOpen=new Set(nodes.map((_,k)=>k).filter(k=>!cloudVeiled(k)&&cloudOwner(k)===cloudMine));
 return `<svg class="cloud-four-board" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${cloudCount} faction territories" text-anchor="middle" font-family="system-ui"><defs><filter id="cloudRoadGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="cloudChestClip"><rect x="-12" y="-12" width="24" height="24"/></clipPath><linearGradient id="cloudRibbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c8"/><stop offset="1" stop-color="#f2c45a"/></linearGradient><filter id="cloudVeilBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter><radialGradient id="cloudChestGlow"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc84a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient></defs><image href="${artPath(cloudMapArt[cloudCount])}" width="600" height="800" preserveAspectRatio="xMidYMid slice" pointer-events="none"/><rect width="600" height="800" fill="#416c9a" opacity=".14" pointer-events="none"/>${roads.join('')}${ships}${markers}${typeof cloudHuntLayer==='function'?cloudHuntLayer():''}</svg>`;
}
function cloudLinkedMap(nodes){
 const links=[[0,1],[0,2],[1,3],[1,4],[2,3],[2,5]];
 const bases=cloudLayouts[cloudCount].map((_,i)=>i*6);
 const cityLinks=cloudCount===4?[[0,6],[6,18],[18,12],[12,0]]:[[0,6]];
 const capitalRoad=cityLinks.map(([a,b])=>`<line x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="#ffedbd"/>`).join('');
 const roads=bases.flatMap(base=>links.map(([from,to])=>{
  const a=nodes[base+from],b=nodes[base+to];
  return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${a.color}"/>`;
 })).join('');
 const places=nodes.map((p,i)=>{
  const capital=p.rank==='Capital';
  const art=p.rank==='Island'?'left-explore':(capital?'vale-castle':'vale-tower')+(i<6?1:2);
  const label=cloudCount===2||capital?p.name:p.rank;
  return `<button class="duel-place" data-rank="${p.rank}" style="left:${p.x}%;top:${p.y}%;--banner:${p.color}" aria-label="${p.owner}: ${p.name}, ${p.rank}" onclick="cloudTerritory(${i})"><img src="assets/generated/${art}.webp" alt=""><span>${label}</span>${capital?'<small>'+p.owner+' · Holy City</small>':''}</button>`;
 }).join('');
 return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+capitalRoad+roads+'</svg>'+places;
}
function cityCloudWar(){
 {const m=cloudModeNow();cloudCount=m.n;cloudSanct=m.s||0}
 const previous=$('.cloud-field.map-4');
 const offset=previous&&(previous.dataset?.n??cloudCount)==cloudCount&&[previous.scrollLeft,previous.scrollTop];
 const nodes=cloudTerritories();
 const symbols={Capital:'♛',Stronghold:'♜',Outpost:'⚑'};
 const markers=nodes.map((p,i)=>`<button class="cloud-place" data-rank="${p.rank}" aria-label="${p.owner}: ${p.name}, ${p.rank}" title="${p.name} · ${p.rank}" style="left:${p.x}%;top:${p.y}%;--banner:${p.color}" onclick="cloudTerritory(${i})"><span class="map-token" aria-hidden="true">${symbols[p.rank]}</span></button>`).join('');
 cloudRoundCheck();
 const cv=WonderGear.cloudState(S);
 $('#main').innerHTML='<section class="cloud-war"><div class="cloud-heading"><strong>Cloud War</strong>'+'<span class="cloud-round">'+cloudModeNow().name+' · <b data-round>'+cloudWinLabel()+'</b></span>'+'</div><div class="cloud-field map-4" data-n="'+cloudCount+'"><div class="cloud-map-plane">'+cloudFourBoard(nodes)+'</div></div>'+(true?'<div class="cloud-carnage">'+artImage('hud-rush','')+'<span>Carnage Points<b data-carnage>'+cloudCarnageLeft()+' / '+WonderGear.cloudRules.carnageCap+'</b><button class="cloud-plus" onclick="cloudFlaskShow()" aria-label="Buy Carnage Points">'+denPlain+'+</button></span><span class="cloud-open">'+cloudFactions[cloudMine][0]+' cities open <b>'+cloudOpen(cloudMine)+' / 6</b>'+(cloudHeld(cloudMine)>cloudOpen(cloudMine)?' · <b>+'+(cloudHeld(cloudMine)-cloudOpen(cloudMine))+'</b> taken':'')+'</span></div>':'')+'<button data-back aria-label="Back to city" onclick="go(\'home\')">‹</button><div class="cl-bar ico-bar">'+(true?[[0,'Shop','cloudShopShow()'],[1,'Factions','cloudStatusShow()'],[2,'Points','cloudPointsShow()'],[3,'Together','cloudRankShow()']].map(([icon,name,act])=>'<button class="cloud-tool" onclick="'+act+'">'+denPlain+'<i>'+cloudToolIcon(icon)+'</i><small>'+name+'</small>'+(name==='Points'?'<i class="cloud-dot"'+(cloudClaimable()?'':' hidden')+'></i>':name==='Together'?'<i class="cloud-dot team"'+(cloudTeamDue()?'':' hidden')+'></i>':'')+'</button>').join(''):'')+(typeof cloudHuntTool==='function'?cloudHuntTool():'')+(typeof cloudModesFloat==='function'?cloudModesFloat():'')+'<button class="cloud-tool" onclick="cloudBrief(2)">'+denPlain+'<i>'+cloudToolIcon(4)+'</i><small>Guide</small></button></div></section>';
 {
  cloudPlayerDuel=null;
  startCloudPatrol();if(typeof cloudHuntWatch==='function')cloudHuntWatch();
  const field=$('.cloud-field.map-4');
  // Open on her own quarter: top left on the big map, bottom centre on the smaller ones (Galewing sits below).
  field.scrollLeft=offset?offset[0]:cloudCount===4?0:(field.scrollWidth-field.clientWidth)/2;
  field.scrollTop=offset?offset[1]:cloudCount===4?0:field.scrollHeight;
 }

}

let eliteTab=0,eliteHero='reina',supremePick=null;
// ---- Crown Boutique and Crown Set (rules: WonderGear.supreme*) ------------------------------------------------
const supSet=id=>WonderGear.supremeById[id];
// A piece's picture: dress / hair / bow cards come from the wardrobe art; bubble and frame are drawn in CSS.
// Painted avatar frames (comp-avatar-frames, 4 x 2 atlas in the order of supremeSets), drawn over Reina's avatar.
function frameArtVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--avf'))return;root.style.setProperty('--avf','url("'+artPath('comp-avatar-frames')+'")')}
// Atlas order: the seven Crown Set frames, then WonderGear.avatarFrames; 4 columns x FRAME_ROWS rows.
const FRAME_ROWS=12;
function frameArt(setId,face=true,cls=''){frameArtVars();const g=WonderGear;let n=g.supremeSets.findIndex(x=>x.id===setId);if(n<0)n=g.supremeSets.length+g.avatarFrames.findIndex(x=>x.id===setId);
 return '<span class="sup-frame pf '+cls+'">'+(face?'<img src="'+((typeof reinaFaceUrl==='function'&&reinaFaceUrl())||'assets/generated/reina-avatar.webp')+'" alt="">':'')+'<i class="pf-ring" style="background-position:'+(n%4)/3*100+'% '+Math.floor(n/4)/(FRAME_ROWS-1)*100+'%"></i></span>'}
// Painted chat bubbles (comp-chat-bubbles, 4 x 12 atlas: the seven set bubbles, then WonderGear.chatBubbles).
function bubbleAt(id){const g=WonderGear;let n=g.supremeSets.findIndex(x=>x.id===id);if(n<0)n=g.supremeSets.length+g.chatBubbles.findIndex(x=>x.id===id);return n<0?'':(n%4)/3*100+'% '+Math.floor(n/4)/(FRAME_ROWS-1)*100+'%'}
function bubbleVars(){const root=document.documentElement;if(!root?.style?.setProperty||root.style.getPropertyValue('--avb'))return;root.style.setProperty('--avb','url("'+artPath('comp-chat-bubbles')+'")')}
function bubbleArt(id,text=''){bubbleVars();return '<span class="pb" style="background-position:'+bubbleAt(id)+'"><i>'+text+'</i></span>'}
// Crown Sets for the painted classes (2026-11-30, user: "draw them their own sets"): each set is one painted look of the
// class (`sup<set>` in its looks list, heroes.js; art in the chat asset store). Figures, head close-ups and the weapon
// piece show that look; Wear set puts it on.
function supPainted(){return typeof heroPainted==='function'&&heroPainted()}
function supLookPath(set,...rest){const h=supPainted();return h?artPath(h.art+'-look-sup'+set.id):registeredLookPath(set.dress,set.hair,...rest)}
function supHeadPath(set){const h=supPainted();return h?artPath(h.art+'-face-sup'+set.id):registeredLookPath(set.dress,set.hair,0,'','')}
function supSetName(set){const h=supPainted(),l=h&&h.looks.find(x=>x.sup===set.id);return l?l.name:set.name}
function supHeadCls(){return supPainted()?' pface':''}
function supWeaponPath(set){const h=supPainted();return h?artPath(h.art+'-look-sup'+set.id):artPath('weapon-style-'+set.bow)}
function supPieceArt(set,piece,big=false){
 if(piece==='outfit')return '<img src="'+(supPainted()?supHeadPath(set):artPath('fit-icon-'+set.dress))+'" alt="">';
 if(piece==='hair')return '<img src="'+(supPainted()?supHeadPath(set):artPath('fit-icon-hair-'+set.hair))+'" alt="">';
 if(piece==='weapon')return '<img src="'+supWeaponPath(set)+'" alt="">';
 if(piece==='wings')return '<img src="'+artPath(set.wings)+'" alt="">';
 if(piece==='bubble')return bubbleArt(set.id,big?'Hello!':'');
 return frameArt(set.id,true);
}
function supTile(set,piece,extra=''){const own=WonderGear.supremeCopies(S,set.id,piece);
 return `<button class="sup-tile ${own?'':'locked'} ${screen==='citySupreme'&&supremeSel===piece&&supremePick===set.id?'sel':''}" style="--hue:${set.hue}" onclick="supTap('${set.id}','${piece}')">${denPlain}${supPieceArt(set,piece)}<b>UR</b>${own?'<i class="sup-act">Activated</i>'+(own>1?'<i class="sup-tier">T'+Math.min(WonderGear.supremeRules.pieceStars,own-1)+'</i>':''):'<i class="sup-lock">' + wico('lock') + '</i>'}${extra}</button>`}
// Combat power a piece adds: the difference it makes to stats().power.
function supremeCp(setId,piece){
 const r=WonderGear,own={...(S.supreme?.own||{})},key=setId+':'+piece,with_={...own,[key]:Math.max(1,own[key]||0)},without={...own};delete without[key];
 const sv=S.supreme||{own:{},sale:{period:0,bought:{}}};
 return Math.max(0,Math.round(r.stats({...S,supreme:{...sv,own:with_}}).power-r.stats({...S,supreme:{...sv,own:without}}).power));
}
// Top-up showpieces (user 2026-12-06: "some sets must really attract the buyer to make a top-up"):
// supremeSetCp = power gained if she owned the whole set (every piece at least once), supWornSet = the set she wears in full
// (all six pieces owned and its gown / painted look on), which lights its aura and title on the home screen.
function supremeSetCp(setId){
 const r=WonderGear,own={...(S.supreme?.own||{})},full={...own};for(const p of r.supremePieceIds){const k=setId+':'+p;full[k]=Math.max(1,full[k]||0)}
 const sv=S.supreme||{own:{},sale:{period:0,bought:{}}};
 return Math.max(0,Math.round(r.stats({...S,supreme:{...sv,own:full}}).power-r.stats({...S,supreme:{...sv,own}}).power));
}
function supWornSet(){try{const r=WonderGear,h=supPainted();
 return r.supremeSets.find(set=>r.supremeCount(S,set.id)===r.supremePieceIds.length&&(h?S.hero?.look==='sup'+set.id:registeredLook().dress===set.dress))||null}catch{return null}}
function homeSupAura(){const set=supWornSet();if(!set||currentMount())return '';
 return `<i class="city-supaura" style="--sh:${set.hue};--sh2:${set.hue2}" aria-hidden="true"><i></i>${Array.from({length:10},(_,i)=>`<u style="--i:${i}"></u>`).join('')}</i>`}
// Home showcase of the set on sale (replaces the old Fashion Sale promo icon): the set's figure with wings, its name, the power
// the full set would add, the price and the time left. Opens the Crown Boutique.
function homeElite(){try{const r=WonderGear,R=r.supremeRules,sale=r.supremeSale(),set=sale.set,ms=sale.end-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);
 const n=r.supremeCount(S,set.id),cp=supremeSetCp(set.id);
 return `<button class="city-elite" style="--sh:${set.hue};--sh2:${set.hue2}" onclick="eliteTab=0;go('eliteSale')" aria-label="Crown Boutique: ${esc(supSetName(set))}">${denPlain}<i class="ce-glow"></i><img class="ce-fig" src="${supLookPath(set,set.bow,set.wings,'')}" alt=""><span class="ce-text"><small>ELITE SALE</small><b>${esc(supSetName(set))}</b>${cp?`<em class="ce-cp">⚔ +${fmt(cp)}</em>`:`<em class="ce-cp done">Full set ✓</em>`}<i class="ce-price">€${R.eur.toFixed(2)} <s>€${R.oldEur.toFixed(2)}</s></i><i class="ce-time">${n}/${r.supremePieceIds.length} · ${d?d+'d ':''}${h}h left</i></span></button>`}catch{return ''}}
function supremeStatLines(stats){return Object.entries(stats).map(([k,n])=>'<li>'+(WonderGear.percentKeys.has(k)?'★ Fashion '+(WonderGear.labels[k]||k).replace(' Bonus','')+' +'+n+'%':(WonderGear.labels[k]||k)+' +'+fmt(n))+'</li>').join('')}
let supremeSel=null;
function supTap(setId,piece){if(screen==='citySupreme'){supremeSel=supremeSel===piece?null:piece;supremePick=setId;citySupreme()}else supremeInfo(setId,piece)}
const supStarRow=(n,max)=>'<span class="sup-pstars">'+'★'.repeat(n)+'<i>'+'★'.repeat(max-n)+'</i></span>';
function supremeInfo(setId,piece){
 const r=WonderGear,set=supSet(setId),p=r.supremePieces.find(x=>x.id===piece),stars=r.supremePieceStars(S,setId,piece),own=r.supremeCopies(S,setId,piece);
 const sale=r.supremeSale(),onSale=sale.set.id===setId;
 supPop(`<div class="sup-info"><div class="sup-info-art" style="--hue:${set.hue}">${piece==='outfit'||piece==='wings'?`<img class="sup-figure" src="${supLookPath(set,0,piece==='wings'?set.wings:'','')}" alt="">`:piece==='hair'?`<span class="sup-head${supHeadCls()}"><img src="${supHeadPath(set)}" alt=""></span>`:piece==='weapon'?`<img class="sup-weapon" src="${supWeaponPath(set)}" alt="">`:supPieceArt(set,piece,true)}<b class="sup-cp">⚔ ${fmt(supremeCp(setId,piece))}</b></div>
 <div class="sup-info-head">${supTile(set,piece)}<div><h2>${supSetName(set)} (${p.name})</h2><small>${supStarRow(stars,r.supremeRules.pieceStars)}</small><small>Usage Level: <i>Unlimited</i></small><small>Type: <i>Fashion Materials</i></small></div></div>
 <div class="sup-info-body"><p>${own?'Activated · '+own+(own>1?' copies':' copy'):'Use to activate Fashion Materials'} <b>${supSetName(set)} (${p.name})</b><br>Activated CP: <i>+${fmt(supremeCp(setId,piece))}</i></p>
 <h3>◆ Activation Stats</h3><ul>${supremeStatLines(r.supremePieceStats(setId,piece,stars))}</ul>
 <h3>◆ ${supSetName(set)} (${r.supremeCount(S,setId)}/${r.supremePieceIds.length})</h3><p class="sup-setline"><span>[${r.supremePieceIds.length} Pieces]</span> ${supremeSetBonusText()}</p>
 <p class="sup-where">${onSale?'On sale now in the Crown Boutique: a real-money pack (€10.99 = this piece + 680 prisms), as many as you like (spare copies add tiers).':'Comes back in a later Crown Boutique.'}</p></div></div>`);
}
// Crown Boutique packs are real-money top-ups (EUR 10.99 = the piece + 680 prisms). Payment is NOT connected: the price opens
// an info card; with ?debug=1 a test button pays the pack (elitePay) and counts it like any top-up (fest, SVIP, Grace).
const eliteEuro=n=>'€'+n.toFixed(2);
function eliteAsk(piece){
 const r=WonderGear,R=r.supremeRules,set=r.supremeSale().set,p=r.supremePieces.find(x=>x.id===piece);if(!p)return;
 const dbg=typeof wowTestPay==='function'&&wowTestPay();
 popup(`<div class="tp-pop el-ask"><h2>${p.pack} · ${supSetName(set)}</h2><div class="bag-gains"><span class="bag-gain" style="--rarity:${set.hue}">${supPieceArt(set,piece)}<b>×1</b><small>${p.name} (UR)</small></span><span class="bag-gain" style="--rarity:#c9a2ff">${uiIcon('prism')}<b>+${R.prisms}</b><small>Prisms</small></span></div>
  <p>The same ${R.prisms} prisms as a plain ${eliteEuro(R.eur)} top-up, with an exclusive Crown Set piece as the bonus. Every further copy raises that piece one tier. Only during this set's Crown Boutique.</p>
  ${typeof Grace!=='undefined'?`<p class="tp-grace-line"><img src="${artPath('grace-seal')}" alt="">Thank-you gift: ${esc(Grace.promise(R.eur))} for Starlight Grace</p>`:''}
  <p class="tp-small">Price ${eliteEuro(R.eur)} (was ${eliteEuro(R.oldEur)}). Counts for the Top-up Fest and SVIP. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>
  ${dbg?`<button class="tp-buy" onclick="elitePay('${piece}')">${denPlain}Test purchase</button>`:''}</div>`);
 $('#modal').classList.add('bw-pop');
}
function elitePay(piece){
 const r=WonderGear,R=r.supremeRules,got=r.supremeBuy(S,piece);if(!got)return;
 if(typeof cuPaid==='function')cuPaid(R.eur);
 save();if(typeof wallet==='function')wallet();if(screen==='eliteSale')eliteStore();else if(screen==='citySupreme')citySupreme();else render();bagArtVars();
 popup(`<h2>You received</h2><div class="bag-gains"><span class="bag-gain" style="--rarity:${got.set.hue}">${supPieceArt(got.set,piece)}<b>×1</b><small>${supSetName(got.set)} (${r.supremePieces.find(x=>x.id===piece).name})</small></span><span class="bag-gain" style="--rarity:#c9a2ff">${uiIcon('prism')}<b>+${got.prisms}</b><small>Prisms</small></span></div><p>${got.first?'Activated! The piece now strengthens you'+(piece==='outfit'||piece==='hair'||piece==='weapon'?' and is in your wardrobe.':'.'):'A spare copy: the piece goes up a tier.'}</p>`);$('#modal').classList.add('bw-pop','bag-recv');
}
function eliteStore(){
 const r=WonderGear,R=r.supremeRules,sale=r.supremeSale(),set=sale.set,v=r.supremeState(S);
 const left=Math.max(0,sale.end-Date.now()),d=Math.floor(left/864e5),h=Math.floor(left%864e5/36e5),m=Math.floor(left%36e5/6e4);
 const packs=r.supremePieces.filter(p=>p.tab===eliteTab);
 const figure=piece=>piece==='weapon'?`<div class="el-bow"><img src="${supWeaponPath(set)}" alt="${supSetName(set)} bow"></div>`
  :piece==='wings'?`<div class="el-wings"><img src="${artPath(set.wings)}" alt="${supSetName(set)} wings">${typeof supWingFx==='function'?supWingFx(set.fx,[.04,.08,.92,.84],18):''}</div>`
  :piece==='hair'?`<div class="el-head${supHeadCls()}"><img src="${supHeadPath(set)}" alt="${supSetName(set)} hairstyle"></div>`
  :piece==='bubble'||piece==='frame'?`<div class="el-deco">${supPieceArt(set,piece,true)}</div>`:`<img class="el-fig" src="${supLookPath(set,piece==='outfit'?set.bow:0,piece==='outfit'?set.wings:'','')}" alt="${supSetName(set)}">`;
 const card=p=>{const out=false;
  return `<div class="el-col">${figure(p.id)}<div class="el-tag"><b>UR</b><span>Exclusive<br>${supSetName(set)}</span></div><div class="el-cp">⚔ ${fmt(supremeCp(set.id,p.id))}</div>
  <div class="el-card"><h3>${p.pack}</h3><div class="el-items">${supTile(set,p.id,'<em>1</em>')}<span class="sup-tile gold">${denPlain}${uiIcon('prism')}<em>${R.prisms}</em></span></div>
  <p class="el-old">Original price: <s>${eliteEuro(R.oldEur)}</s> <i class="el-off">-66%</i></p><button class="den-gold el-buy" ${out?'disabled':''} onclick="eliteAsk('${p.id}')">${denPlain}${out?'Sold out':eliteEuro(R.eur)}</button></div></div>`};
 $('#main').innerHTML=`<section class="elite-sale el-t${eliteTab}">
  <div class="el-top">${sumChip(uiIcon('gold'),S.gold,'Gold')}${sumChip(uiIcon('prism'),S.scales||0,'Prisms')}</div>
  <h1 class="el-title">Crown Boutique</h1><p class="el-time">${supSetName(set)} · Remaining Time for Direct Purchase: <b>${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m</b></p>
  <div class="el-cols n${packs.length}">${packs.map(card).join('')}</div>
  ${(()=>{const n=r.supremeCount(S,set.id),cp=supremeSetCp(set.id),pw=stats().power;return `<button class="el-full" onclick="supremePick='${set.id}';go('citySupreme')" style="--sh:${set.hue}">${denPlain}<span class="el-fn">Full set ${n}/${r.supremePieceIds.length}</span><span class="el-fpow">⚔ ${fmt(pw)}${cp?` <i>→</i> <b>${fmt(pw+cp)}</b>`:' ✓'}</span><span class="el-fgift">Wear all six: <b>${esc(set.title)}</b> title and the ${esc(supSetName(set))} aura</span></button>`})()}
  <div class="satchel-nav well-nav el-nav"><button data-back aria-label="Back to city" onclick="go('home')">‹</button>${['Outfit Pack','Weapon Pack','Chat Bubble Pack'].map((t,i)=>`<button ${i===eliteTab?'aria-current="page"':''} onclick="eliteTab=${i};eliteStore()">${denPlain}${t.replace('Chat ','')}</button>`).join('')}<button onclick="supremePick='${set.id}';go('citySupreme')">${denPlain}Crown Set</button>${typeof atelierOpen==='function'?`<button onclick="atelierOpen('eliteSale')">${denPlain}Wings</button>`:''}</div></section>`;
}
function supremeWearSet(setId){
 const r=WonderGear,set=supSet(setId),has=p=>r.supremeCopies(S,setId,p)>0;let worn=0;
 if(supPainted()){if(has('outfit')||has('hair')||has('weapon')){S.hero.look='sup'+setId;worn++}}
 else if(has('outfit')&&ownsOutfit(set.dress)){wearOutfit('reina',set.dress,false);worn++}
 S.atelier??={owned:[]};const legacy=S.reinaFashion??={equipped:0,owned:0};
 if(has('hair')){S.atelier.hair=set.hair;legacy.equipped&=~1;S.reinaLayers={...registeredLook(),hair:fittedHairId(set.hair)};worn++}
 if(has('weapon')){S.atelier.weapon=set.bow;legacy.equipped&=~4;worn++}
 if(has('wings')){legacy.wingSkins=[...new Set([...(legacy.wingSkins||[]),set.wings])];legacy.wingSkin=set.wings;worn++}
 for(const k of ['bubble','frame'])if(has(k)){r.supremeWear(S,k,setId);worn++}
 if(!worn){toast('Get a piece of this set first.');return}
 save();citySupreme();toast(set.name+': '+worn+' piece'+(worn>1?'s':'')+' worn.');
}
// Crown Set pop-ups: light cards (popup + bw-pop sup-pop).
function supPop(html){popup(html);$('#modal').classList.add('bw-pop','sup-pop')}
function supremeStarsPop(setId){const r=WonderGear,set=supSet(setId),st=r.supremeStars(S,setId);
 supPop(`<h2>Activate Stat · ${supSetName(set)}</h2><p>The first copy of a piece activates it. Every further copy you buy raises that piece one tier (T1 to T${r.supremeRules.pieceStars}); each tier adds the piece's full stats once more, so 4 copies (T3) give 4 times the stats. Tap a piece in the set room to see the next tier.</p><p class="sup-stars">${'★'.repeat(st)}<span>${'★'.repeat(r.supremeRules.maxStars-st)}</span></p><div class="gld-board">${r.supremePieces.map(p=>`<div><b>${r.supremeCopies(S,setId,p.id)}</b><span>${p.name}</span><em>${r.supremeCopies(S,setId,p.id)>1?'+'+(r.supremeCopies(S,setId,p.id)-1)+'★':''}</em></div>`).join('')}</div>`)}
function supremeFullPop(setId){const r=WonderGear,set=supSet(setId),st=r.supremeStars(S,setId);
 supPop(`<h2>Full Set Preview · ${supSetName(set)}</h2><div class="sup-full">${r.supremePieces.map(p=>`<div>${supTile(set,p.id)}<div><b>${p.name}</b><ul>${supremeStatLines(r.supremePieceStats(setId,p.id,r.supremePieceStars(S,setId,p.id)))}</ul></div></div>`).join('')}</div><p class="sup-setline"><span>[${r.supremePieceIds.length} Pieces]</span> ${supremeSetBonusText()}</p>`)}
function supremeSetBonusText(){return Object.entries(WonderGear.supremeRules.setBonus).map(([k,n])=>(WonderGear.labels[k]||k)+' +'+n+(WonderGear.percentKeys.has(k)?'%':'')).join(', ')}
// The panel of one piece: its stats now and after the next star, the copies owned, and how to get the next one.
function supremePiecePanel(set,p,st){
 const r=WonderGear,own=r.supremeCopies(S,set.id,p.id),max=st>=r.supremeRules.pieceStars,now=own?r.supremePieceStats(set.id,p.id,st):{},next=r.supremePieceStats(set.id,p.id,own?Math.min(r.supremeRules.pieceStars,st+1):0),onSale=r.supremeSale().set.id===set.id;
 const label=k=>k==='penetration'?'ARP':{attackPercent:'ATK Bonus',healthPercent:'HP Bonus',finalPercent:'All Stats'}[k]||r.labels[k]||k,val=(k,x)=>r.percentKeys.has(k)?x+'%':fmt(x);
 const rows=Object.keys(next).map(k=>`<div><span>${label(k)} ${val(k,now[k]||0)}</span>${max?'':`<b class="up">▲ ${val(k,next[k])}</b>`}</div>`).join('');
 const act=!own?'Activate':max?'Max tier':'Tier-up';
 return `<div class="sup-stats piece"><div class="sup-rows">${rows}</div><div class="sup-pside">${supTile(set,p.id,`<em>${own}</em>`)}<button class="den-gold" ${max?'disabled':''} onclick="supremeGet('${set.id}','${p.id}')">${denPlain}${act}</button><button class="sup-more" onclick="supremeInfo('${set.id}','${p.id}')">${denPlain}Details</button></div></div>`;
}
// Activate / Star-up = buy one more copy of this piece in the Crown Boutique (only the set on sale can be bought).
function supremeGet(setId,piece){
 const r=WonderGear;if(r.supremeSale().set.id!==setId){toast(supSet(setId).name+' comes back in a later Crown Boutique.');return}
 eliteAsk(piece);
}
function citySupreme(){
 const keepSets=document.querySelector('.sup-sets')?.scrollLeft;
 const r=WonderGear,sale=r.supremeSale();if(!supremePick||!supSet(supremePick))supremePick=sale.set.id;
 const set=supSet(supremePick),stars=r.supremeStars(S,set.id),n=r.supremeCount(S,set.id),sel=supremeSel?r.supremePieces.find(p=>p.id===supremeSel):null,selStars=sel?r.supremePieceStars(S,set.id,sel.id):0;
 const total={};for(const p of r.supremePieceIds)if(r.supremeCopies(S,set.id,p))for(const [k,x] of Object.entries(r.supremePieceStats(set.id,p,r.supremePieceStars(S,set.id,p))))total[k]=Math.round(((total[k]||0)+x)*100)/100;
 if(n===r.supremePieceIds.length)for(const [k,x] of Object.entries(r.supremeRules.setBonus))total[k]=(total[k]||0)+x;
 const cp=r.supremePieceIds.reduce((a,p)=>a+(r.supremeCopies(S,set.id,p)?supremeCp(set.id,p):0),0);
// What she has now, and in green what the pieces still missing add (a set she does not own must not read 0, 0, 0).
 const full={};for(const p of r.supremePieceIds)for(const [k,x] of Object.entries(r.supremePieceStats(set.id,p,r.supremePieceStars(S,set.id,p))))full[k]=(full[k]||0)+x;
 for(const [k,x] of Object.entries(r.supremeRules.setBonus))full[k]=(full[k]||0)+x;
 const whole=n===r.supremePieceIds.length,pc=k=>r.percentKeys.has(k),val=(k,x)=>pc(k)?Math.round(x*100)/100+'%':fmt(x),nm=k=>k==='penetration'?'ARP':pc(k)?{attackPercent:'ATK Bonus',healthPercent:'HP Bonus',finalPercent:'All Stats'}[k]||r.labels[k]||k:r.labels[k]||k;
 const keys=['attack','health','defense','penetration'].filter(k=>full[k]).concat(['attackPercent','finalPercent'].filter(k=>full[k])),rows=keys.map(k=>`<div><span>${nm(k)}</span><b>${val(k,total[k]||0)}</b>${whole?'':`<em>▲ ${val(k,full[k]-(total[k]||0))}</em>`}</div>`).join('');
 $('#main').innerHTML=`<section class="sup-room" style="--hue:${set.hue};--hue2:${set.hue2}">
  <div class="sup-top"><strong>Crown Set</strong>${sumChip(uiIcon('gold'),S.gold,'Gold')}${sumChip(uiIcon('prism'),S.scales||0,'Prisms')}</div>
  <div class="sup-stage"><div class="sup-side">${['outfit','hair','bubble'].map(p=>supTile(set,p)).join('')}</div>
   <div class="sup-center ${sel?'piece p-'+sel.id:''}">${sel?(sel.id==='hair'?`<span class="sup-head big${supHeadCls()}"><img src="${supHeadPath(set)}" alt=""></span>`:sel.id==='weapon'?`<img class="sup-bigbow" src="${supWeaponPath(set)}" alt="">`:sel.id==='bubble'||sel.id==='frame'?`<div class="sup-bigdeco">${supPieceArt(set,sel.id,true)}</div>`:`<img src="${supLookPath(set,0,sel.id==='wings'?set.wings:'','')}" alt="">`):`<img class="${n?'':'shade'}" src="${supLookPath(set,set.bow,set.wings,'')}" alt="${supSetName(set)}">`}<span class="sup-ribbon">${set.title}</span><b class="sup-cp">⚔ ${fmt(sel?supremeCp(set.id,sel.id):cp)}${sel||whole?'':`<em>▲ ${fmt(supremeSetCp(set.id))}</em>`}</b></div>
   <div class="sup-side">${['weapon','wings','frame'].map(p=>supTile(set,p)).join('')}</div>
   <button class="sup-round l" onclick="supremeFullPop('${set.id}')">${denPlain}✦<small>Full Set Preview</small></button><button class="sup-round r" onclick="supremeStarsPop('${set.id}')">${denPlain}✧<small>Activate Stat</small></button></div>
  <div class="sup-hd"><h1>${supSetName(set)}${sel?' · '+sel.name:''}</h1><p class="sup-stars">${sel?`${'★'.repeat(selStars)}<span>${'★'.repeat(r.supremeRules.pieceStars-selStars)}</span>`:`${'★'.repeat(stars)}<span>${'★'.repeat(r.supremeRules.maxStars-stars)}</span>`}</p></div>
  ${sel?supremePiecePanel(set,sel,selStars):`<div class="sup-stats"><div class="sup-rows">${rows}</div><button class="den-gold sup-wear" ${n?'':'hidden'} onclick="supremeWearSet('${set.id}')">${denPlain}Wear set</button></div>`}
  <div class="sup-sets">${r.supremeSets.map(x=>`<button class="${x.id===set.id?'on':''} ${r.supremeCount(S,x.id)?'':'none'}" style="--hue:${x.hue}" onclick="supremePick='${x.id}';supremeSel=null;citySupreme()">${denPlain}<img src="${supPainted()?supHeadPath(x):artPath('fit-icon-'+x.dress)}" alt=""><b>${supSetName(x)}</b><small>${r.supremeCount(S,x.id)}/${r.supremePieceIds.length}${x.id===sale.set.id?' · on sale':''}</small></button>`).join('')}</div>
  <div class="satchel-nav well-nav sup-nav"><button data-back aria-label="Back to Fashion" onclick="go('fashion')">‹</button><button onclick="go('fashion')">${denPlain}Wardrobe</button><button onclick="go('eliteSale')">${denPlain}Crown Boutique</button><button aria-current="page">${denPlain}Crown Set</button></div></section>`;
 // The set strip keeps its place, and the chosen set stays in view (user: tapping Sweetheart / Ice Queen jumped the strip back to the start).
 {const strip=document.querySelector('.sup-sets');if(typeof strip?.querySelector==='function'){if(keepSets!=null)strip.scrollLeft=keepSets;const on=strip.querySelector('button.on');if(on){const l=on.offsetLeft-strip.offsetLeft,r=l+on.offsetWidth;if(l<strip.scrollLeft||r>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=Math.max(0,l-(strip.clientWidth-on.offsetWidth)/2)}}}
}

const isleGuilds=['Dawnwing','Moonveil','Embercrest'];
const isleTotems=['Oracle Totem','West Spirit','East Spirit'];
// Colours of the three guilds: the light under a totem shows at a glance who holds it.
const isleHue=['#f0b52e','#8a5fe0','#f07a3c'],isleMarks=[9,4,3];
// Two rewarded battles a UTC day (runTake('isle')); gold, hero EXP and Moon Pearls for a win, a third of the gold for a loss. Placeholders.
const islePay={win:{gold:600,xp:40,pearls:60},loss:{gold:200,xp:15,pearls:20}};
let isleRound=null;
function leaveIsleArena(){
 if(isleRound)clearInterval(isleRound.timer);
 isleRound=null;
}
function startIsleRound(){
 if(screen!=='isleArena')return;
 leaveIsleArena();
 const round={time:90,selected:0,heldBy:-1,held:0,winner:null,targets:[1,2],
  totems:isleTotems.map(()=>({owner:-1,hp:100}))};
 isleRound=round;
 round.timer=setInterval(()=>{if(round===isleRound&&round.winner===null){advanceIsleRound(round);updateIsleArena();round.targets.forEach((target,i)=>showIsleShot(i+1,target));}},1000);
 renderIsleArena();
}
function isleHit(totem,guild,damage){
 if(totem.owner===guild){totem.hp=Math.min(100,totem.hp+damage);return;}
 totem.hp-=damage;
 if(totem.hp<=0){totem.owner=guild;totem.hp=100;}
}
function advanceIsleRound(round){
 // Resolve hits in a rotating order so the same guild does not always hit last.
 for(let turn=0;turn<3;turn++){
  const guild=(round.time+turn)%3;
  if(guild===0)continue;
  const target=round.targets[guild-1];
  isleHit(round.totems[target],guild,14);
 }
 round.time--;
 const owners=round.totems.map(t=>t.owner);
 const holder=owners.every(owner=>owner===owners[0])?owners[0]:-1;
 round.held=holder<0?0:holder===round.heldBy?round.held+1:1;
 round.heldBy=holder;
 if(round.held>=15)round.winner=holder;
 else if(!round.time){
  const majority=isleGuilds.findIndex((_,i)=>owners.filter(owner=>owner===i).length>=2);
  round.winner=majority>=0?majority:owners[0];
 }
 if(round.winner!==null)clearInterval(round.timer);
}
function selectIsleTotem(index){
 if(!isleRound||isleRound.winner!==null)return;
 const r=isleRound,t=r.totems[index];
 r.selected=index;
 const own=t.owner===0,previous=t.hp;
 isleHit(t,0,20);
 const feedback=own?(previous===100?'Fully guarded':'Guard +'+(t.hp-previous)):t.owner===0?'Captured!':'−'+(previous-t.hp)+' HP';
 updateIsleArena();
 showIsleShot(0,index);
 const effect=$('#isle-hit-'+index);
 effect.textContent=feedback;
 effect.getAnimations?.().forEach(animation=>animation.cancel());
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)effect.animate?.([{opacity:1,transform:'translateY(4px)'},{opacity:1,transform:'translateY(-4px)'},{opacity:0,transform:'translateY(-12px)'}],{duration:780,fill:'forwards'});

}
function showIsleShot(guild,target){
 const field=$('.isle-field'),actor=$('#isle-actor-'+guild),icon=$('#isle-totem-'+target+' img');
 if(!field||!actor||!icon)return;
 const f=field.getBoundingClientRect(),a=actor.getBoundingClientRect(),b=icon.getBoundingClientRect();
 const sprite=actor.querySelector('img');
 const scale=Math.min(a.width/(sprite.naturalWidth||a.width),a.height/(sprite.naturalHeight||a.height));
 const w=sprite.naturalWidth*scale||a.width,h=sprite.naturalHeight*scale||a.height;
 const grip=[[.78,.46],[.80,.14],[.24,.25]][guild];
 const x=a.left+(a.width-w)/2+w*grip[0]-f.left,y=a.top+(a.height-h)/2+h*grip[1]-f.top;
 const dx=b.left+b.width/2-f.left-x,dy=b.top+b.height/2-f.top-y;
 const shot=document.createElement('i');
 shot.className='isle-projectile isle-shot-'+guild;shot.setAttribute('aria-hidden','true');shot.style.setProperty('--aim',Math.atan2(dy,dx)+'rad');shot.style.left=x+'px';shot.style.top=y+'px';
 shot.style.color=['#fff2a1','#b391ff','#ff9467'][guild];
 field.appendChild(shot);
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(!reduced)(sprite.closest('.dressed-hero')||sprite).animate?.([{translate:'0 0'},{translate:(-Math.cos(Math.atan2(dy,dx))*3)+'px '+(-Math.sin(Math.atan2(dy,dx))*3)+'px'},{translate:'0 0'}],{duration:180});
 if(!reduced)shot.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:300,fill:'forwards'});
 else shot.style.transform='translate('+dx+'px,'+dy+'px)';
 setTimeout(()=>shot.remove(),340);
 icon.animate?.([{filter:'brightness(1.8)'},{filter:'brightness(1)'}],{duration:220,delay:reduced?0:260});
}
function renderIsleArena(){
 const r=isleRound,left=runsLeft('isle');
 const actors=[reinaLookPath(false),0,0].map((src,i)=>`<div class="isle-fighter" id="isle-actor-${i}"${r?'':` style="left:${isleApproaches[i][i][0]}%;top:${isleApproaches[i][i][1]}%"`}>${i?dressedHero(i===1?'mage':'rogue',null,isleGuilds[i]):`<img src="${src}" alt="" draggable="false">`}<b>${i?'AI':'You'}</b></div>`).join('');
 const lobby=`<div class="isle-how">${[['Tap a totem','You strike it, or guard your own.'],['Hold two','at the end of 90 seconds.'],['Hold all three','for 15 s to win early.']].map(([h,t],i)=>`<div><i>${artImage('explore-marker-'+isleMarks[i],'')}</i><b>${h}</b><span>${t}</span></div>`).join('')}</div>`;
 $('#main').innerHTML=`<section class="isle-arena ia2${r?' play':''}"><div class="isle-heading"><button data-back aria-label="Back" onclick="go('home')">‹</button>${r?`<div class="isle-score">${isleGuilds.map((g,i)=>`<span id="isle-side-${i}" style="--gc:${isleHue[i]}"><b>${i?g:'You'}</b><i>${'<u></u>'.repeat(3)}</i></span>`).join('')}</div><b id="isle-clock"></b>`:'<h1>Totem Arena</h1>'}</div><div class="isle-board"><div class="isle-field">${isleTotems.map((name,i)=>`<div class="isle-station" id="isle-station-${i}"><button class="isle-totem" id="isle-totem-${i}" onclick="selectIsleTotem(${i})" ${r?'':'disabled'}>${artImage('explore-marker-'+isleMarks[i],'')}<b>${name}</b><span id="isle-owner-${i}">Free</span><span class="isle-vital"><progress id="isle-hp-${i}" max="100" value="100" aria-label="${name} health"></progress><strong id="isle-percent-${i}" aria-hidden="true">100%</strong></span><em class="isle-hit" id="isle-hit-${i}"></em></button></div>`).join('')}${actors}</div></div><div class="isle-controls"><strong id="isle-status">${r?'':'Three guilds, three totems'}</strong>${r?'':lobby}<p id="isle-hint">${r?'':left?`Rewards today: ${left} of ${RUN_DAILY} left`:'Rewards are back at 00:00 UTC. You can still practise.'}</p><button class="spirit-gold" ${r?'':'hidden'} id="isle-strike" onclick="selectIsleTotem(isleRound.selected)">${denPlain}<span>Strike</span></button><button class="spirit-gold" id="isle-start" ${r?'hidden':''} onclick="startIsleRound()">${denPlain}Enter arena</button></div></section>`;
 if(r){
  updateIsleArena();
  enableIsleDrag(r);
 }
}
// The end of a battle: pays once, then the shared result window.
function isleResult(r){
 if(r.paid)return;r.paid=true;
 const win=r.winner===0,mine=r.totems.filter(t=>t.owner===0).length,pay=runTake('isle')?islePay[win?'win':'loss']:null;
 const got=pay?gain(pay.gold,pay.pearls,pay.xp):null;
 const tile=(ic,n,name,hue,i)=>`<span class="wr-prize" style="--rarity:${hue};--d:${1+i*.15}s">${uiIcon(ic)}<b>${n}</b><small>${name}</small></span>`;
 setTimeout(()=>{if(isleRound!==r||screen!=='isleArena')return;
  resultShow({title:win?'Victory!':r.winner<0?'A draw':'Defeat',kicker:win?'Dawnwing holds the isle':r.winner<0?'Nobody holds the isle':isleGuilds[r.winner]+' holds the isle',stars:win?Math.max(1,mine):0,win,
   body:pay?`<div class="wr-prizes">${tile('gold','+'+fmt(got.gold),'Gold','#f0b52e',0)}${tile('xp','+'+xpFmt(got.xp),'EXP','#8a7be0',1)}${tile('pearl','+'+got.pearls,'Moon Pearls','#7ab8e8',2)}</div>`:PRACTICE_NOTE,
   buttons:[['Play again','gold','resultClose();startIsleRound()'],['Home','violet',"resultClose();go('home')"]]})},900);
}
function enableIsleDrag(round){
 const hero=$('#isle-actor-0'),field=hero.parentElement,targets=Array.from(field.querySelectorAll('.isle-totem'));
 let pointer=null;
 function targetAt(e){
  return targets.findIndex(node=>{
   const box=node.getBoundingClientRect();
   return e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom;
  });
 }
 function finish(e){
  if(pointer!==e.pointerId)return;
  pointer=null;
  delete hero.dataset.dragging;
  targets.forEach(node=>node.classList.remove('isle-drop'));
  if(hero.hasPointerCapture(e.pointerId))hero.releasePointerCapture(e.pointerId);
  if(isleRound!==round)return;
  const index=e.type==='pointerup'?targetAt(e):-1;
  if(index>=0&&round.winner===null)selectIsleTotem(index);
  else updateIsleArena();
 }
 hero.onpointerdown=e=>{
  if(pointer!==null||round.winner!==null||e.button!==0)return;
  e.preventDefault();
  pointer=e.pointerId;
  hero.setPointerCapture(pointer);
  hero.dataset.dragging='true';
 };
 hero.onpointermove=e=>{
  if(e.pointerId!==pointer||round.winner!==null)return;
  const box=field.getBoundingClientRect(),clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  hero.style.left=clamp(100*(e.clientX-box.left)/box.width,10,90)+'%';
  hero.style.top=clamp(100*(e.clientY-box.top)/box.height,10,85)+'%';
  const index=targetAt(e);
  targets.forEach((node,i)=>node.classList.toggle('isle-drop',i===index));
 };
 hero.onpointerup=hero.onpointercancel=hero.onlostpointercapture=finish;
}
// Three approaches per totem: Reina in front, rival guilds on opposite flanks.
const isleApproaches=[
 [[50,47],[30,24],[70,24]],
 [[29,90],[9,62],[46,50]],
 [[71,90],[54,78],[91,62]]
];
function updateIsleArena(){
 const r=isleRound,done=r.winner!==null;
 [r.selected,...r.targets].forEach((target,i)=>{
  const actor=$('#isle-actor-'+i);
  if(i===0&&actor.dataset.dragging&&!done)return;
  const [x,y]=isleApproaches[target][i];
  actor.style.left=x+'%';
  actor.style.top=y+'%';
  actor.style.zIndex=String(Math.round(y));
 });
 $('#isle-strike').hidden=done;
 $('#isle-strike').lastElementChild.textContent=(r.totems[r.selected].owner===0?'Guard ':'Strike ')+isleTotems[r.selected];
 $('#isle-clock').textContent=Math.floor(r.time/60)+':'+String(r.time%60).padStart(2,'0');
 r.totems.forEach((t,i)=>{
  const button=$('#isle-totem-'+i);button.disabled=done;
  button.setAttribute('aria-pressed',String(!done&&r.selected===i));
  $('#isle-owner-'+i).textContent=t.owner===0?'Yours':isleGuilds[t.owner]||'Free';
  $('#isle-station-'+i).style.setProperty('--gc',isleHue[t.owner]||'#ffffff');
  const bar=$('#isle-hp-'+i);
  bar.value=t.hp;
  bar.dataset.health=t.hp<=30?'low':t.hp<=60?'worn':'full';
  $('#isle-percent-'+i).textContent=t.hp+'%';
 });
 $('#isle-status').textContent=done?(r.winner<0?'No victor':isleGuilds[r.winner]+' wins!'):r.heldBy>=0?isleGuilds[r.heldBy]+' holds all three: '+r.held+' / 15 s':(r.totems[r.selected].owner===0?'You guard the ':'You attack the ')+isleTotems[r.selected];
 $('#isle-hint').textContent=done?'':'Tap a totem, or drag your hero onto it.';
 isleGuilds.forEach((_,i)=>{const n=r.totems.filter(t=>t.owner===i).length;$('#isle-side-'+i).querySelectorAll('u').forEach((u,k)=>u.classList.toggle('on',k<n))});
 $('#isle-start').hidden=!done;
 if(done)isleResult(r);
}


// Synthesize hub (2026-12-08, user: "Synthesize and Gear Crafting are the same; keep crafting, synthesis is something else"):
// Gear Crafting stays the equipment ladder (Bag bar); Synthesize is the place for every "3 / 6 of one into one of the next" recipe:
// gems, pet copies, companion gear and titan runes. Each card opens that system's own synthesis page.
function synthHubRows(){
 const spares=Object.values(S.petSpares||{}).reduce((a,n)=>a+(Number.isInteger(n)?n:0),0);
 let comp=false;try{comp=typeof CompUp!=='undefined'&&CompUp.synthOptions(S).some(o=>o.n>=3)}catch{}
 return [
  ['forge-gemR1','Gems','Three gems of one level make one of the next level.',typeof Marks!=='undefined'&&Marks.gemSynth(),"gmKind=gmKind||'R';forgeGo('Gem','Synthesize')"],
  ['forge-petTreat','Pet copies','Six spare copies of one rarity make a random pet of the next.',spares>=6,"petOpen('Synthesize')"],
  ['forge-compStone','Companion gear','Three pieces of one tier and quality make one of the next quality.',comp,"companionKeyNext='mount';go('cityCompanion');setTimeout(()=>{try{cuSynthPop('mount')}catch(e){}},80)"],
  ['forge-titanKey','Titan runes','Stones of one quality merge into a finer rune.',typeof Titans!=='undefined'&&typeof tiSynDue==='function'&&tiSynDue(),"titanOpen('synth','home')"]
 ];
}
function citySynth(){
 const rows=synthHubRows();
 $('#main').innerHTML=`<section class="sy-room"><div class="sy-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><h2>Synthesize</h2></div>
 <p class="sy-lead">Merge spare things into finer ones. Equipment is made in <b>Gear Crafting</b> (Bag bar).</p>
 <div class="sy-grid">${rows.map(([ic,n,t,dot,go])=>`<button class="sy-card" onclick="${go}">${denPlain}${bagIcon(ic.replace(/^forge-/,''))}<b>${n}</b><span>${t}</span>${dot?'<i class="sy-dot"></i>':''}</button>`).join('')}</div></section>`;
}

/* World Map (2026-12-08, user photos of the reference's World Map: "it changes nothing, it is just where she stands: to be
   away from other players, or if the colour of the place is too bright"). The place pill at the top right of the home screen
   opens the map; a place needs its hero level; Confirm swaps the home background (optional save field S.place = id). */
const PLACES=[
 {id:'garden',name:'Sky Garden',lv:1,x:42,y:41,art:'assets/sunny-garden.webp',note:'Sunny meadows, where it all began.'},
 {id:'grove',name:'Whisperwood Grove',lv:15,x:27,y:22,art:'place-grove',note:'A misty dusk wood of glowing seeds.'},
 {id:'fortress',name:'Amberwatch Fortress',lv:40,x:68,y:19,art:'place-fortress',note:'Autumn ramparts in the evening light.'},
 {id:'bay',name:'Lantern Bay',lv:125,x:78,y:50,art:'place-bay',note:'A calm moonlit cove with hanging lanterns.'},
 {id:'spire',name:'Pharos Spire',lv:250,x:48,y:68,art:'place-spire',note:'A quiet marble terrace above the clouds.'}];
// A look at a place that is not open yet (2026-12-25, user: "I cannot see all the maps, only Lv. 1 and Lv. 15"): the home screen shows it until she goes back or leaves home; nothing is saved.
let placePeek='';
function placePeekId(){return placePeek&&screen==='home'?placePeek:''}
function placeNow(){const id=placePeekId()||S.place;return PLACES.find(p=>p.id===id)||PLACES[0]}
function placeLook(id){if(!PLACES.some(p=>p.id===id))return;try{$('#modal').close()}catch{}go('home');placePeek=id;home()}
function placeBack(){placePeek='';home()}
function placePeekPill(){const p=placePeekId()&&placeNow();return p?`<div class="city-try place"><span><b>${esc(p.name)}</b><small>Opens at Lv. ${p.lv}</small></span><button onclick="go('worldMap')">${denPlain}Map</button><button onclick="placeBack()">${denPlain}Back</button></div>`:''}
function placeOpen(p){return window.WOW_NO_GATE||level()>=p.lv}
function placeBgStyle(){const p=placeNow();if(p.id==='garden')return '';return `--home-bg:url('${artPath(p.art)}')`}
function placeTap(id){const p=PLACES.find(x=>x.id===id);if(!p)return;
 if(!placeOpen(p)){popup(`<div class="pl-ask"><h3>${esc(p.name)}</h3><img class="pl-shot" src="${artPath(p.art)}" alt=""><p>Opens at <b>Lv. ${p.lv}</b></p><small>${p.note}</small><div class="pl-btns"><button class="pl-no" onclick="$('#modal').close()">${denPlain}Cancel</button><button class="pl-yes" onclick="placeLook('${p.id}')">${denPlain}Look around</button></div></div>`);$('#modal').classList.add('bw-pop');return}
 if(p.id===placeNow().id){toast('You are already in '+p.name);return}
 popup(`<div class="pl-ask"><h3>Notice</h3><p>Go to <b>${esc(p.name)}</b>?</p><small>${p.note} It changes only the look of your home screen.</small><div class="pl-btns"><button class="pl-no" onclick="$('#modal').close()">${denPlain}Cancel</button><button class="pl-yes" onclick="placeGo('${p.id}')">${denPlain}Confirm</button></div></div>`);$('#modal').classList.add('bw-pop')}
function placeGo(id){const p=PLACES.find(x=>x.id===id);if(!p||!placeOpen(p))return;S.place=id;save();$('#modal').close();go('home')}
function showWorldMap(){const cur=placeNow();
 $('#main').innerHTML=`<section class="pl-room"><div class="pl-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><h2>World Map</h2></div>
 <div class="pl-mapbox"><div class="pl-map"><img src="${artPath('place-map')}" alt=""><img class="pl-ship" src="${artPath('parade-ship')}" alt="">${PLACES.map(p=>{const open=placeOpen(p);return `<button class="pl-pin${p.id===cur.id?' here':''}${open?'':' lock'}" style="left:${p.x}%;top:${p.y}%" onclick="placeTap('${p.id}')">${denPlain}${p.id===cur.id?`<img class="pl-face" src="${reinaFaceUrl()||artPath('reina-avatar')}" alt="">`:''}<b>${p.name}</b><span>${open?'Lv. '+p.lv:wico('lock') + ' Lv. '+p.lv}</span></button>`}).join('')}<button class="pl-pin pl-fest" style="left:84%;top:81%" onclick="pierOpen('worldMap')">${denPlain}<b>Festival Pier</b><span>The best pairs</span></button></div></div>
 <p class="pl-lead">Tap a place to go there. Locked ones can be visited for a look.</p></section>`}
