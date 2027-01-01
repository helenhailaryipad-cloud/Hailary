/* Shared, deterministic equipment rules used by the browser and cloud. */
globalThis.WonderGear=(()=>{
const slots=[
{id:'bow',name:'Weapon',item:'Bow',icon:0,base:{attack:28,penetration:8,accuracy:2},enhance:{attack:24,penetration:2,accuracy:.3},offense:true},
{id:'crown',name:'Helmet',item:'Helm',icon:1,base:{health:100,defense:5,critResistance:1},enhance:{health:130,defense:2,critResistance:.4}},
{id:'armor',name:'Armor',item:'Raiment',icon:2,base:{health:120,defense:15,elementalDefense:8},enhance:{defense:18,health:20,elementalDefense:3}},
{id:'leggings',name:'Legguards',item:'Legguards',icon:3,base:{health:95,defense:12,elementalDefense:6},enhance:{health:35,defense:6,elementalDefense:2}},
{id:'boots',name:'Boots',item:'Boots',icon:4,base:{health:55,defense:5,speed:2,dodge:2},enhance:{speed:3,health:15,dodge:.35}},
{id:'bracers',name:'Bracers',item:'Bracers',icon:5,base:{health:45,defense:9,critDamage:3},enhance:{defense:7,health:20,critDamage:.6}},
{id:'necklace',name:'Necklace',item:'Necklace',icon:6,base:{attack:15,penetration:5,elementalAttack:8},enhance:{attack:10,penetration:3,elementalAttack:3},offense:true},
{id:'amulet',name:'Amulet',item:'Amulet',icon:7,base:{attack:10,health:60,penetration:3,elementalAttack:6},enhance:{health:90,attack:4,elementalAttack:2},offense:true},
{id:'spiritguard',name:'Guardian Ring',item:'Spirit Ring',icon:8,base:{defense:10,expBonus:5,shieldHealth:60},enhance:{defense:4,shieldHealth:20}},
{id:'spiritluck',name:'Fortune Ring',item:'Spirit Ring',icon:8,base:{crit:2,health:30},enhance:{crit:2}}
];
const tiers=[
  {tier:1,rarity:'Common',color:'#bcc3c8',prefix:'Dewlight',factor:1,grade:0},
  {tier:2,rarity:'Rare',color:'#79e7a0',prefix:'Fernsilver',factor:1.35,grade:0},
  {tier:3,rarity:'Epic',color:'#65b5ff',prefix:'Moonveil',factor:1.7,grade:1},
  {tier:4,rarity:'Epic',color:'#ba89ff',prefix:'Tideglass',factor:2.1,grade:1},
  {tier:5,rarity:'Legendary',color:'#ffc15a',prefix:'Sunforge',factor:2.5,grade:2},
  {tier:6,rarity:'Legendary',color:'#ff8c70',prefix:'Emberthorn',factor:2.85,grade:2},
  {tier:7,rarity:'Legendary',color:'#889dff',prefix:'Starfall',factor:3.2,grade:2},
  {tier:8,rarity:'Mythic',color:'#ff6b91',prefix:'Dawnfire',factor:3.6,grade:3}
];
const levelsPerTier=48;
// Room for equipment (user 2026-12-26: never limit the bag). Nobody is meant to meet this number: the weakest food piece goes to the Maw long before
// anything good is lost; it only keeps the save small (about 85 bytes a piece; the cloud copy takes 250 KB).
const gearMax=600;
const maxTier=31;
const tierFirst=1;
const requiredLevel=tier=>(tier-1)*levelsPerTier;
const unlockedTier=save=>1+Math.floor(globalThis.WonderProgress.level(save.xp||0)/levelsPerTier);
// A tier opens every `levelsPerTier` levels; its guardians stand 0 / 0 / 12 / 24 / 36 levels above the start of the tier.
const bossLevel=tier=>(tier-1)*levelsPerTier;
const bossTier=save=>Math.min(maxTier,1+Math.floor(globalThis.WonderProgress.level(save.xp||0)/levelsPerTier));
const artTier=tier=>tier<=8?tier:1+(tier-1)%8;
// Gear base stats past T8 grow 15% a tier (was +.4 a tier: T19 8 -> 16.8, T31 12.8 -> 89; 2026-12-16 power pass). Placeholder.
const gearTierGrow=1.15;
for(let tier=9;tier<=maxTier;tier++){
  const style=tiers[artTier(tier)-1];
  tiers.push({...style,tier,rarity:'Mythic',grade:3,prefix:style.prefix+' Ascendant '+tier,
    factor:+(3.6*Math.pow(gearTierGrow,tier-8)).toFixed(2),color:'hsl('+((tier*137)%360)+' 90% 73%)'});
}
const catalog=Object.fromEntries(slots.flatMap(slot=>tiers.map(t=>{const id=slot.id+'-t'+t.tier;return[id,{...t,id,slot:slot.id,name:t.prefix+' '+slot.item,icon:slot.icon,base:slot.base,enhanceBonus:slot.enhance,offense:!!slot.offense}]})));
const labels={attack:'ATK',defense:'DEF',health:'HP',crit:'Crit Rate',accuracy:'Accuracy',dodge:'Dodge',critDamage:'Crit DMG',critResistance:'Crit RES',shieldHealth:'Shield HP',shieldConv:'HP Conversion',shieldHealthPercent:'Shield HP Bonus',elementalAttack:'Elemental ATK',elementalDefense:'Elemental DEF',armor:'Armor',attackInterval:'Attack Interval',healing:'Healing Bloom',speed:'Speed',penetration:'Armor Piercing',attackPercent:'ATK Bonus',healthPercent:'HP Bonus',defensePercent:'DEF Bonus',finalPercent:'All Stats Bonus',penetrationPercent:'ARP Bonus',elementalAttackPercent:'Element ATK Bonus',elementalDefensePercent:'Element DEF Bonus',damageBonus:'DMG Bonus',damageReduction:'DMG Reduction',block:'Block',expBonus:'Adventure EXP'};
const percentKeys=new Set(['crit','finalPercent','attackPercent','healthPercent','defensePercent','damageBonus','damageReduction','block','expBonus','accuracy','dodge','critDamage','critResistance','armor']);
const materialDefs=[{id:'stone',name:'Enhancement Crystal',icon:9,color:'#69dfff'},{id:'shard',name:'Star Shard',icon:10,color:'#d9a1ff'},{id:'gem',name:'Sky Gem',icon:9,color:'#8df5d1'},{id:'essence',name:'Forge Essence',icon:11,color:'#ffc470',art:true},{id:'synthesis',name:'Synthesis Stone',icon:10,color:'#ff9bba'}];
const round=n=>Math.round(n*100)/100;
// ---- Quality ladder ----------------------------------------------------------------------------------------------
// Dungeon guardians drop Blue, Purple and Orange pieces. Orange (2 stars) is the first quality that is crafted on:
// three Orange pieces of one tier and family make a 2-Star Red, and so on up the ladder (`need` pieces of the quality
// below, plus `mats`; every craft also takes enhancement crystals, their main sink besides enhancing, economy map 2026-11-27). Blue and Purple are food for the Glimmer Maw. `bonus` is the share of base stats a quality adds.
// A piece stores its place as the optional field `rank`; pieces from before the ladder are read from their stars.
const gearRanks=[
 {id:'blue',name:'Blue',stars:0,color:'#58b7ff',bonus:0},
 {id:'purple',name:'Purple',stars:1,color:'#b784ff',bonus:.12},
 {id:'orange',name:'Orange',stars:2,color:'#ffa94a',bonus:.24},
 {id:'red2',name:'2-Star Red',stars:2,color:'#ff5d6c',bonus:.3,need:3,min:3,flex:true,places:6,mats:{stone:30}},
 {id:'red3',name:'3-Star Red',stars:3,color:'#ff5d6c',bonus:.36,need:3,flex:true,places:6,mats:{stone:60}},
 {id:'gold4',name:'4-Star Dark Gold',stars:4,color:'#e0a02c',bonus:.48,need:2,mats:{essence:20,stone:100}},
 {id:'pink5',name:'5-Star Pink',stars:5,color:'#ff7ac8',bonus:.6,need:1,mats:{gem:10,stone:150}},
 {id:'relic5',name:'5-Star Relic',stars:5,color:'#ff4fa0',bonus:.72,need:3,mats:{gem:12,essence:20,stone:200}},
 {id:'rainbow',name:'Rainbow',stars:5,color:'#8fe8ff',bonus:.84,need:1,mats:{gem:15,synthesis:3,stone:300}},
 {id:'god',name:'Divine Rainbow',stars:5,color:'#ffe27a',bonus:.96,need:1,mats:{gem:25,synthesis:5,stone:500}},
 // 1-Star Orange (user 2026-11-27): drops from guardians, cannot be crafted with, Maw food. Appended so the saved rank
 // numbers of the others stay; `order` places it between Purple and Orange.
 {id:'orange1',name:'1-Star Orange',stars:1,color:'#ffa94a',bonus:.18,food:true,order:1.5}
];
const legacyRanks=[0,1,2,4,5,6],gearCraftFrom=3,gearNoDevour=7;
// Guardian gear (user 2026-11-27): each of `bossDropCount` pieces rolls its quality: Purple 80%, 1-Star Orange 9.5%,
// Orange (2★) 9.5%, 2-Star Red 1%. Blue only on the Try-out guardian (the first of each tier, slot 0): there Purple 70%,
// Blue 10%. Never a 3-Star Red (that is crafted only).
// Per guardian (user photo of one reference boss's loot, 2026-11-27): six pieces (one Orange, five Purple there), a
// material pouch, small XP items and a gold coffer; `bossBag` is paid on every win. The red oval in that photo was a
// SET STONE (set material), not a pet egg; sets are not built yet. Placeholders.
// Economy pass (2026-12-12, user rule "free play is the slowest pace"): the sim showed crystals, star shards, essence, gems and the
// per-win upgrade items piling up unspent. The Crystal Bundle left the bag, treats 2 -> 1, and Aurora stones, Evolution Ore,
// Badge Ore, Ascension Shards and Spirit Embers became chances in `bossRare`; the bulk materials of every guardian are scaled by
// `bossMatMul` (applied to `bossLootTables` once they are built). Placeholders.
const bossBag=[['exp1',1],['gold1',1],['awakenCore',1],['petTreat',1],['relicDust',1]];
const bossMatMul={stone:.2,shard:.25,gem:.5,essence:.15};
const bossDropCount=6,bossDropTable=[[1,.8],[10,.095],[2,.105]],bossTryoutTable=[[1,.7],[0,.1],[10,.095],[2,.105]],bossDropRanks=bossTryoutTable.map(x=>x[0]);
const bossTryout=id=>encounters.some(e=>e.id===id&&e.slot===0),bossDropsOf=id=>bossTryout(id)?bossTryoutTable:bossDropTable;
function bossDropRank(roll,table=bossDropTable){let acc=0;for(const [rank,p]of table){acc+=p;if(roll<acc)return rank}return table[0][0]}
// Maw food: Blue, Purple and 1-Star Orange. `gearOrder` = place on the ladder (1-Star Orange sits at 1.5).
const gearFood=rank=>rank<2||!!gearRanks[rank]?.food,gearOrder=rank=>gearRanks[rank]?.order??rank;
// Rare guardian drops, each rolled on its own after the three sure pieces. The chances are real and shown in the lobby.
// Rare extras rolled on their own after the gear. No 2-Star Red from guardians since 2026-12-11 (user: "dungeons need not give red gear, she crafts it").
// Level-road system each rare guardian drop belongs to (`rareGate`, checked in bossLoot).
function rareGate(id){id=id.replace(/Sh$/,'');const p={hw:'holy',sd:'dragon',pa:'aura',rx:'rad',ag:'aegis'}[id.slice(0,2)];return {mindChest:'mind',titanKey:'titans',titanSeal:'titans',relicChest:'relics',wsDuskmoth:'wings',wsPolar:'wings',sfKey:'soul',sfTome:'soul'}[id]||(p&&/^(hw|sd|pa|rx|ag)[A-Z]/.test(id)?p:'')}
const bossRare=[{kind:'item',id:'gembox',chance:.1},{kind:'item',id:'dreamStone',chance:.003},{kind:'item',id:'mindChest',chance:.02},{kind:'item',id:'advSigil',chance:.35},{kind:'item',id:'gemR1',chance:.08},{kind:'item',id:'gemS1',chance:.08},{kind:'item',id:'gemW1',chance:.04},{kind:'item',id:'gemG1',chance:.04},{kind:'item',id:'titanKey',chance:.05},{kind:'item',id:'titanSeal',chance:.04},{kind:'item',id:'setStar',chance:.25},{kind:'item',id:'setMoon',chance:.06},{kind:'item',id:'setSun',chance:.02},{kind:'item',id:'enchantScroll',chance:.3},{kind:'item',id:'rebirthStone',chance:.06},{kind:'item',id:'ascendShard',chance:.45},{kind:'item',id:'setAurora',chance:.35},{kind:'item',id:'awakenCore',chance:.5},{kind:'item',id:'badgeOre',chance:.45},{kind:'item',id:'spiritEmber',chance:.4},{kind:'item',id:'petegg',chance:.05},{kind:'item',id:'chest3',chance:.02},{kind:'item',id:'mythPlume',chance:.04},{kind:'item',id:'relicChest',chance:.03},{kind:'item',id:'wsDuskmothSh',chance:.144},{kind:'item',id:'wsPolarSh',chance:.072},{kind:'item',id:'sfKeySh',chance:.096},{kind:'item',id:'sfTomeSh',chance:.048},{kind:'item',id:'hwVerdantSh',chance:.096},{kind:'item',id:'sdAmethystSh',chance:.048},{kind:'item',id:'paStarglintSh',chance:.048},{kind:'item',id:'rxLotusSh',chance:.048},{kind:'item',id:'rxAzureSh',chance:.048},{kind:'item',id:'paRosebloomSh',chance:.048},{kind:'item',id:'sdDawnSh',chance:.048},{kind:'item',id:'hwLilySh',chance:.048},{kind:'item',id:'hwTideSh',chance:.048},{kind:'item',id:'hwSunpetalSh',chance:.048},{kind:'item',id:'agGlacierSh',chance:.096},{kind:'item',id:'agRoseSh',chance:.048}];
function gearRank(entry){return Number.isInteger(entry.rank)?entry.rank:legacyRanks[entry.stars]??0}
function fresh(save){const eq={version:1,nextId:15,items:[],equipped:{},materials:{stone:60,shard:12,gem:4,essence:8,synthesis:0}};for(let i=0;i<slots.length;i++){const slot=slots[i],legacy={bow:'bow',crown:'crown',armor:'armor',boots:'boots',spiritluck:'ring',amulet:'charm'}[slot.id];const entry={uid:i+1,template:slot.id+'-t1',enhance:legacy?(save.upgrades?.[legacy]||0):0,stars:0,gems:0};eq.items.push(entry);eq.equipped[slot.id]=entry.uid}for(const [j,id]of ['bow-t3','boots-t3','spiritguard-t3','spiritluck-t1'].entries())eq.items.push({uid:11+j,template:id,enhance:0,stars:0,gems:0});return eq}
function valid(eq){if(eq===undefined)return true;return !!eq&&eq.version===1&&Number.isSafeInteger(eq.nextId)&&eq.nextId>0&&eq.nextId<1e9&&Array.isArray(eq.items)&&eq.items.length<=gearMax+slots.length&&new Set(eq.items.map(i=>i?.uid)).size===eq.items.length&&eq.items.every(i=>i&&(i.stored===undefined||typeof i.stored==='boolean')&&Number.isSafeInteger(i.uid)&&i.uid>0&&i.uid<eq.nextId&&typeof i.template==='string'&&Object.hasOwn(catalog,i.template)&&Number.isInteger(i.enhance)&&i.enhance>=0&&i.enhance<=enhanceCap(i)&&Number.isInteger(i.stars)&&i.stars>=0&&i.stars<=5&&Number.isInteger(i.gems)&&i.gems>=0&&i.gems<=3&&(i.sk===undefined||Array.isArray(i.sk)&&i.sk.length===gemRules.sockets&&i.sk.every((c,n)=>c===''||gemFits(c,catalog[i.template].slot,n)))&&(i.rank===undefined||Number.isInteger(i.rank)&&i.rank>=0&&i.rank<gearRanks.length&&gearRanks[i.rank].stars===i.stars))&&!!eq.equipped&&Object.keys(eq.equipped).length===10&&slots.every(slot=>eq.equipped[slot.id]===null||eq.items.some(i=>!i.stored&&i.uid===eq.equipped[slot.id]&&catalog[i.template].slot===slot.id))&&!!eq.materials&&materialDefs.every(m=>(m.id==='synthesis'&&eq.materials.synthesis===undefined)||Number.isSafeInteger(eq.materials[m.id])&&eq.materials[m.id]>=0&&eq.materials[m.id]<=1e9)}
function equipBasicSlot(eq,slot){
 const template=slot.id+'-t1';
 const current=eq.items.find(i=>i.uid===eq.equipped[slot.id]);
 if(current?.template===template)return;
 let basic=eq.items.find(i=>i.template===template&&!i.stored)||eq.items.find(i=>i.template===template);
 if(!basic){
  basic={uid:eq.nextId++,template,enhance:0,stars:0,gems:0,starter:true};
  eq.items.push(basic);
 }
 if(basic.stored)basic.stored=false;
 eq.equipped[slot.id]=basic.uid;
}
function equipBasicSet(save){
 const eq=state(save);
 for(const slot of slots)equipBasicSlot(eq,slot);
 save.equipment=eq;
}
function repairLoadout(save){
 const eq=save.equipment;
 if(!eq)return;
 const limit=unlockedTier(save);
 for(const slot of slots){
  const worn=eq.items.find(i=>i.uid===eq.equipped[slot.id]);
  if(!worn||catalog[worn.template].tier>limit)equipBasicSlot(eq,slot);
 }
}
function state(save){const eq=save.equipment||fresh(save);eq.materials.synthesis??=0;return eq}
const stonePrice=1000;
function buyStone(save){if(save.gold<stonePrice)return false;const eq=state(save);save.equipment=eq;save.gold-=stonePrice;eq.materials.synthesis++;return true}
function attributePower(t){return (t.accuracy||0)*12+(t.dodge||0)*18+(t.critDamage||0)*8+(t.critResistance||0)*15+(t.shieldHealth||0)/3+(t.elementalAttack||0)*3+(t.elementalDefense||0)*3}
function detail(entry){const t=catalog[entry.template],base={},enhancement={},star={},gem={},perfect={};for(const [key,n]of Object.entries(t.base)){base[key]=round(n*t.factor);star[key]=round(base[key]*gearRanks[gearRank(entry)].bonus)}for(const [key,n]of Object.entries(t.enhanceBonus))enhancement[key]=round(n*(globalThis.WonderScale.FLAT.has(key)?globalThis.WonderScale.grow(entry.enhance):entry.enhance));if(entry.gems){const key=t.offense?'attack':'health';gem[key]=entry.gems*(t.offense?18:75);gem[t.offense?'penetration':'defense']=entry.gems*(t.offense?4:9)}for(const c of entry.sk||[])if(c)for(const [key,n] of Object.entries(gemStats(c)))gem[key]=round((gem[key]||0)+n);if(t.grade){if(t.offense){perfect.attackPercent=round(t.grade*1.5);perfect.damageBonus=t.grade}else{perfect.healthPercent=round(t.grade*1.2);perfect.defensePercent=round(t.grade*1.5);perfect.damageReduction=round(t.grade*.6)}}if(t.slot==='spiritguard')perfect.expBonus=entry.stars*3;if(t.slot==='crown'&&t.grade>=2)perfect.block=t.grade*1.5;const total={};for(const section of [base,enhancement,star,gem,perfect])for(const [key,n]of Object.entries(section))total[key]=round((total[key]||0)+n);return {template:t,base,enhancement,star,gem,perfect,total,power:Math.round(((total.attack||0)*5+(total.defense||0)*4+(total.health||0)/3+(total.crit||0)*10+(total.speed||0)+(total.penetration||0)*3+(total.attackPercent||0)*20+(total.healthPercent||0)*10+(total.defensePercent||0)*15+(total.damageBonus||0)*20+(total.damageReduction||0)*25+(total.block||0)*15+attributePower(total))*(globalThis.WonderScale?.mul||1))}}
const companionTypes={
 elf:{name:'Elf',title:'Dreamveil',art:'familiar-46',icon:'hud-pet',growth:{attack:6,health:60,penetration:0.2,defense:2}},
 mount:{name:'Mount',title:'Silver Tabby',art:'reina-silver-tabby',icon:'silver-tabby-icon',growth:{attack:3,health:120,penetration:0.1,defense:5}},
 cloak:{name:'Cloak',title:'Moonveil Mantle',art:'gear-armor-t3',icon:'gear-armor-t3',growth:{attack:3,health:120,elementalAttack:3,elementalDefense:3}},
 back:{name:'Back Accessory',title:'Adventurer’s Satchel',art:'hud-bag',icon:'hud-bag',growth:{attack:3,health:65,penetration:0.1,defense:2}},
 footprint:{name:'Footprint',title:'Starlit Steps',art:'reina-walk',icon:'gear-boots-t3',growth:{attack:2,health:50,elementalAttack:2,elementalDefense:2}},
 tail:{name:'Tail',title:'Fox Tail',art:'comp-tail-fox',icon:'comp-icon-tail-fox',growth:{attack:2,health:55,defense:2}}
};
// Appearances for each companion slot. The first one of every slot is free; the rest are bought
// once with gold and listed in save.companionSkins as "slot:id". They change looks only, never stats.
const companionSkinPrice={elf:800,cloak:600,back:500,footprint:300,tail:500};
// Grand looks of a slot are SSR (CompUp.rarOf: cost >= 1000), like the reference's two SSR cloaks among the SR ones.
const companionSkinSSR={footprint:['snow','moons','sparks'],cloak:['phoenix','starnight','sunray','dragonscale','rainbowsilk','peacock'],back:['crystalhalo','harp','twinblades','banner']},companionSkinSSRPrice=1800;
const companionSkins=Object.fromEntries(Object.entries({"elf": [["dreamveil", "Dreamveil"], ["bluebell", "Bluebell"], ["firefly", "Firefly Pixie"], ["rosebud", "Rosebud Sprite"], ["snowdrop", "Snowdrop Sylph"], ["sunny", "Sunbeam Sprite"], ["moonmoth", "Moon Moth"], ["leafling", "Leafling"], ["bubble", "Bubble Nymph"], ["starwisp", "Starwisp"], ["mushroom", "Mushroom Gnome"], ["candy", "Candy Pixie"], ["cloudlet", "Cloud Cherub"], ["acorn", "Acorn Sprite"], ["lotus", "Lotus Fairy"], ["spark", "Thunder Spark"], ["crystal", "Crystal Fairy"], ["honeybee", "Honeybee Fairy"], ["peach", "Peach Blossom"], ["lavender", "Lavender Dream"], ["prism", "Rainbow Prism"]], "cloak": [["moonveil", "Moonveil Mantle"], ["rosepetal", "Rose Petal Cape"], ["leafweave", "Emerald Leaf Cloak"], ["phoenix", "Phoenix Flame Cape"], ["frostfur", "Frost Crystal Mantle"], ["starnight", "Starry Night Cloak"], ["royal", "Royal Crimson Cape"], ["sunray", "Golden Sun Mantle"], ["oceanwave", "Ocean Wave Cape"], ["ravenfeather", "Shadow Raven Cloak"], ["butterfly", "Butterfly Wing Cape"], ["sakura", "Sakura Blossom Cape"], ["autumnleaf", "Autumn Leaf Cloak"], ["rainbowsilk", "Rainbow Silk Cape"], ["dragonscale", "Dragon Scale Mantle"], ["owlfeather", "Snow Owl Cloak"], ["amethyst", "Amethyst Crystal Cape"], ["peacock", "Peacock Feather Cloak"], ["honeycomb", "Honeycomb Amber Cape"], ["cloudmist", "Cloud Mist Mantle"]], "back": [["satchel", "Adventurer’s Satchel"], ["quiver", "Elven Quiver"], ["lute", "Songbird Lute"], ["lanternstaff", "Lantern Staff"], ["spellbooks", "Spellbook Pack"], ["twinblades", "Twin Blades"], ["crystalhalo", "Crystal Halo"], ["bunnypack", "Bunny Backpack"], ["harp", "Golden Harp"], ["banner", "Sky Garden Banner"]], "footprint": [["stars", "Starlit Steps"], ["petals", "Petal Path"], ["embers", "Ember Trail"], ["snow", "Snowflake Steps"], ["leaves", "Leaf Dance"], ["ripples", "Ripple Walk"], ["sparks", "Spark Steps"], ["hearts", "Heart Beats"], ["moons", "Moon Glow"], ["paws", "Rainbow Paws"]], "tail": [["fox", "Fox Tail"], ["kitsune", "Kitsune Tails"], ["tabby", "Tabby Tail"], ["dragon", "Drake Tail"], ["wolf", "Wolf Tail"], ["squirrel", "Squirrel Tail"], ["peacock", "Peacock Train"], ["phoenix", "Phoenix Plumes"], ["imp", "Imp Tail"], ["unicorn", "Unicorn Tail"]]}).map(([key,list])=>[key,list.map(([id,name],i)=>({id,name,cost:!i?0:companionSkinSSR[key]?.includes(id)?companionSkinSSRPrice:companionSkinPrice[key]}))]));
// Star Rites elves (src/rites.js skinsBy, each rite its own): never sold; owned when the rite puts "elf:<id>" in the list.
companionSkins.elf.splice(1,0,...[['hoardember','Emberwhelp Sprite','Dragon Hoard'],['hoardgold','Goldhoard Pixie','Dragon Hoard'],['hoardjade','Jadepearl Sprite','Dragon Hoard'],['hoarddrake','Goldcrest Drakelet','Dragon Hoard'],['hoardastral','Starwhelp Dreamer','Dragon Hoard'],['lunamoth','Lunamoth Sprite','Moonwell Rite'],['moonbun','Moonbun Dreamer','Moonwell Rite'],['moonwisp','Moonwell Wisp','Moonwell Rite'],['starcomet','Cometail Sprite','Starfall Vault'],['starkey','Vaultkey Scholar','Starfall Vault'],['starnova','Nova Pixie','Starfall Vault'],['bloomsakura','Sakura Sprite','Celestial Bloom'],['bloomlotus','Lotus Dreamer','Celestial Bloom'],['bloomhoney','Honeybloom Pixie','Celestial Bloom']].map(([id,name,rite])=>({id,name,cost:Infinity,rite})));
// Limited Editions (src/editions.js): numbered elves, never sold for gold.
companionSkins.elf.push(...[['edonyx','Drakeling Herald · Onyx'],['edcrimson','Drakeling Herald · Crimson Regalia'],['edprism','Drakeling Herald · Prismatic']].map(([id,name])=>({id,name,cost:Infinity,season:'Limited Edition',ed:true})));
// Star Rites UR cloaks (rites.js skinsBy, kind 'cloak', one per rite) and the MR cloak Dreamweave Veil (bag item cloakDream,
// CompUp.useSkinItem): never sold for gold (user photos of the reference's Cloak Looks UR / MR tabs).
// Star Rites UR footprints (rites.js skinsBy, kind 'footprint'; user 2026-12-06: "these traces usually drop in the gacha").
companionSkins.footprint.push(...[['comet','Cometfall Trail','Starfall Vault'],['storm','Stormstride Trail','Starfall Vault'],['lullaby','Lullaby Trail','Moonwell Rite'],['aurora','Aurora Trail','Moonwell Rite'],['verdant','Verdant Whirl','Celestial Bloom'],['papillon','Papillon Trail','Celestial Bloom'],['cinder','Cinderplume Trail','Dragon Hoard']].map(([id,name,rite])=>({id,name,cost:Infinity,rite})));
companionSkins.cloak.push(...[['moonhalo','Moonhalo Vestment','Moonwell Rite'],['starregalia','Starfall Regalia','Starfall Vault'],['bloomcrown','Bloomcrown Mantle','Celestial Bloom'],['hoardflame','Hoardflame Mantle','Dragon Hoard']].map(([id,name,rite])=>({id,name,cost:Infinity,rite})),{id:'dreamweave',name:'Dreamweave Veil',cost:Infinity,mr:true,item:'cloakDream'});
// Ancestral (MR) back looks, each activated and starred by its own item (CompUp.useSkinItem).
companionSkins.back.push({id:'sunwatch',name:'Sunwatch Halo',cost:Infinity,mr:true,item:'backSunwatch'},{id:'rosereliquary',name:'Rosethorn Reliquary',cost:Infinity,mr:true,item:'backRose'});
function companionSkin(save,key){
 const list=companionSkins[key];if(!list)return null;
 return list.find(skin=>skin.id===save.companions?.[key]?.skin)||list[0];
}
function ownsCompanionSkin(save,key,id){
 const skin=companionSkins[key]?.find(skin=>skin.id===id);
 return !!skin&&(skin.cost===0||!!save.companionSkins?.includes(key+':'+id));
}
// Returns true when the skin is now in use; buys it first if needed and affordable.
function useCompanionSkin(save,key,id){
 const skin=companionSkins[key]?.find(skin=>skin.id===id);if(!skin)return false;
 if(skin.rite&&!ownsCompanionSkin(save,key,id))return false;
 if(!ownsCompanionSkin(save,key,id)){
  if(save.gold<skin.cost)return false;
  save.gold-=skin.cost;save.companionSkins=[...(save.companionSkins||[]),key+':'+id];
 }
 (save.companions??={})[key]={...companionState(save,key),skin:id,equipped:true,hidden:false};return true;
}
function validCompanionSkins(list){
 if(list===undefined)return true;
 return Array.isArray(list)&&list.length<=80&&new Set(list).size===list.length&&list.every(entry=>{
  if(typeof entry!=='string')return false;const [key,id]=entry.split(':');
  return entry===key+':'+id&&!!companionSkins[key]?.some(skin=>skin.id===id&&skin.cost>0);});
}
function companionState(save,key){
 return {level:1,tier:1,form:0,hidden:false,equipped:false,...save.companions?.[key]};
}
function validCompanions(data){
 if(data===undefined)return true;
 return data!==null&&typeof data==='object'&&!Array.isArray(data)&&Object.entries(data).every(([key,v])=>
  Object.hasOwn(companionTypes,key)&&v&&Number.isInteger(v.level)&&v.level>=1&&v.level<=COMP_LV_MAX&&Number.isInteger(v.tier)&&v.tier>=1&&v.tier<=COMP_TIER_MAX&&Number.isInteger(v.form)&&v.form>=0&&v.form<=2&&typeof v.hidden==='boolean'&&typeof v.equipped==='boolean'&&(v.skin===undefined||!!companionSkins[key]?.some(skin=>skin.id===v.skin)));
}
// Level / tier caps (raised for compup.js, 2026-12-05: was 100 / 10).
const COMP_LV_MAX=1000,COMP_TIER_MAX=15;
function companionPoints(v){return v.level-1+(v.tier-1)*5}
// Companion upgrades also take the slot's own material from the Material Dungeons (Gameplay -> Material, materials.js).
const companionMat={mount:'matMount',elf:'matElf',cloak:'matCloak',back:'matBack',footprint:'matFootprint',tail:'matTail'};
function companionMatCost(v,tier){return tier?10*v.tier:v.level<10?0:Math.floor(v.level/10)}
function improveCompanion(save,key,tier){
 if(!Object.hasOwn(companionTypes,key))return false;
 const v=companionState(save,key);
 if(tier){
  const eq=state(save),price=5*v.tier;
  const mat=companionMat[key],need=companionMatCost(v,true);
  if(v.tier>=10||v.level<v.tier*5||eq.materials.shard<price||bagCount(save,mat)<need)return false;
  eq.materials.shard-=price;save.equipment=eq;bagTake(save,mat,need);v.tier++;
 }else{
  const mat=companionMat[key],need=companionMatCost(v,false);
  if(v.level>=100||save.gold<100*v.level||bagCount(save,mat)<need)return false;
  save.gold-=100*v.level;bagTake(save,mat,need);v.level++;
 }
 (save.companions??={})[key]=v;return true;
}
function bonuses(save){const eq=state(save),sum={};
 for(const [key,type] of Object.entries(companionTypes)){
  const points=globalThis.WonderScale.grow(companionPoints(companionState(save,key)));
  if(points)for(const [stat,n] of Object.entries(type.growth))sum[stat]=round((sum[stat]||0)+n*points);
 }
for(const slot of slots){const uid=eq.equipped[slot.id];const e=eq.items.find(i=>i.uid===uid);if(e&&catalog[e.template].tier<=unlockedTier(save))for(const [key,n]of Object.entries(detail(e).total))sum[key]=round((sum[key]||0)+n)}return sum}
const petStarts={d0:1,d1:3,d2:5,d3:8};
const familiarGroups=[
 ['Common','#9bcda1',1,65,'Leafcurl|Cinderpip|Shellkin|Ripplefin|Plumwing|Bellvine|Mossprism|Sandfrill|Coralfan|Pebbledrake'],
 ['Rare','#7cbfee',3,135,'Coaljaw|Frostglass|Thorncoil|Stormimp|Lavacrest|Runewing|Copperjaw|Moonshade|Venomfrill|Comettail'],
 ['Epic','#bd9be5',5,195,'Crescentwing|Quartz Hydra|Riftclaw|Bloomwing|Tideglass|Cinder Crown|Hourglass Wisp|Lanternjaw|Glyphwing|Mirrorwyrm'],
 ['Super Rare','#f3bf70',8,285,'Eclipse Halo|Nebula Leviathan|Pearl Seraph|Inferno Mask|Emerald Void|Amethyst Hydra|Mooncoil|Obsidian Flare|Aurora Ribbon|Starborn'],
 ['Fairies','#c5aced',3,145,'Bluebell|Firefly Pixie|Dreamveil|Bubblewing|Leafmask|Wishstar|Frost Sylph|Lunamoth|Rosewing|Prism Fae'],
 // Legendary: only from Star Rites (Dragon Hoard's grand prize, user photos of the reference's dragon gacha), never summoned
 ['Legendary','#ffb347',10,380,'Hoardflame Dragon'],
 // Mythic (MR): only from real-money packs (mrpets.js, 2026-12-16), never summoned, never for gold
 ['Mythic','#ff7ad1',10,420,'Lunaveil Oracle|Twin Nightshade']
];
const familiars=familiarGroups.flatMap(([family,color,start,base,names],group)=>names.split('|').map((name,i)=>{
 const index=4+group*10+i,id='d'+index;
 petStarts[id]=start;
 return {id,name,family,color,type:'dragon',title:group===4?'FAE SPIRIT':'DRAGON SPIRIT',accent:color,rarity:group===4?'Rare':family,power:base+i*2,cost:800+base*12+i*30,portrait:'assets/generated/familiar-'+index+'.webp?v=sharp3'};
}));
const familiarById=Object.fromEntries(familiars.map(p=>[p.id,p]));
const petCap=20;
function petLevel(s,id){return s.petLevels?.[id]??petStarts[id]}
// Pet upgrades (2026-12-01): levels take Pet Treats as well as gold; Rebirth (Rebirth Stones) at the level cap raises the
// cap by `petRebirthStep` and the pet's ATK by `petRebirthAtk` per rebirth, up to `petRebirthMax`; badges are forged
// with Badge Ore. Optional save `S.petRebirth {id:n}` (validated). All numbers are placeholders.
const petRebirthMax=5,petRebirthStep=20,petRebirthAtk=.1;
function petRebirth(s,id){const n=s.petRebirth?.[id];return Number.isInteger(n)&&n>0&&n<=petRebirthMax?n:0}
function petCapOf(s,id){return petCap+petRebirthStep*petRebirth(s,id)+(globalThis.Advance?globalThis.Advance.petCap(s):0)}
function petFeedCost(s,id){const lv=petLevel(s,id);return {gold:lv*100,treats:Math.ceil(lv/4)}}
function petRebirthCost(s,id){const r=petRebirth(s,id);return {stones:2*(r+1),gold:5000*(r+1)}}
function rebirthPet(s,id){
 if(!Object.hasOwn(petStarts,id)||!s.owned.includes(id))return false;
 const r=petRebirth(s,id),c=petRebirthCost(s,id);
 if(r>=petRebirthMax||petLevel(s,id)<petCapOf(s,id)||bagCount(s,'rebirthStone')<c.stones||(s.gold||0)<c.gold)return false;
 bagTake(s,'rebirthStone',c.stones);s.gold-=c.gold;(s.petRebirth??={})[id]=r+1;return true;
}
function badgeCost(s,id){return 2+badgeRank(s,id)}
function emberCost(s){return s.owned.includes('d1')?10*(1+(s.emberStars||0)):50}
function evolveEmber(s){
 const cost=emberCost(s),stars=s.emberStars||0;
 if(stars>=6||(s.emberShards||0)<cost)return false;
 s.emberShards-=cost;
 if(s.owned.includes('d1'))s.emberStars=stars+1;else s.owned.push('d1');
 return true;
}
// Assist slots come in pages of twelve; a page opens when Reina reaches its level.
const assistPages=[1,50,150,300];
function assistSlots(s){const lv=globalThis.WonderProgress.level(s.xp||0);return 12*assistPages.filter(n=>lv>=n).length}
// Spare copies: a summon that lands on a pet she already has adds one. Six spare copies of one rarity can be
// synthesized into a random pet of the next rarity (a new pet, or a spare copy of it if she has it already).
const synthChain={Rare:'Common',Epic:'Rare','Super Rare':'Epic'},synthNeed=6;
function petSpares(s,id){const n=s.petSpares?.[id];return Number.isInteger(n)&&n>0?n:0}
function addPetSpare(s,id,n=1){if(Object.hasOwn(familiarById,id))(s.petSpares??={})[id]=petSpares(s,id)+n}
function synthesizePet(s,tier,ids,rng=Math.random){
 const from=synthChain[tier];if(!from||!Array.isArray(ids)||ids.length!==synthNeed)return null;
 const use={};for(const id of ids){if(familiarById[id]?.rarity!==from)return null;use[id]=(use[id]||0)+1}
 if(Object.entries(use).some(([id,n])=>petSpares(s,id)<n))return null;
 for(const [id,n] of Object.entries(use)){const left=petSpares(s,id)-n;if(left)s.petSpares[id]=left;else delete s.petSpares[id]}
 const pool=familiars.filter(p=>p.rarity===tier),p=pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))],isNew=!s.owned.includes(p.id);
 if(isNew)s.owned.push(p.id);else addPetSpare(s,p.id);
 return {id:p.id,isNew};
}
function petAttack(s,id){return Math.round(((familiarById[id]?.power??[60,150,190,280][Number(id.slice(1))])+12*globalThis.WonderScale.grow(petLevel(s,id)-petStarts[id])+30*(id==='d1'?s.emberStars||0:s.petStars?.[id]||0))*(1+PET_STAR_PCT*(id==='d1'?s.emberStars||0:s.petStars?.[id]||0))*(1+petRebirthAtk*petRebirth(s,id))*(typeof PetEvo!=='undefined'?PetEvo.atkMul(s,id):1)*(globalThis.MrPets?MrPets.atkMul(s):1))}
function petTeam(s){
 const used=new Set([s.dragon]);
 function slots(source,n){
  return Array.from({length:n},(_,i)=>{
   const id=source?.[i];
   if(!Object.hasOwn(petStarts,id)||!s.owned.includes(id)||used.has(id))return null;
   used.add(id);return id;
  });
 }
 return [s.dragon,...slots(s.petPartners,2),...slots(s.petAssist,assistSlots(s))];
}
function badgeRank(s,id){
 const n=s.petBadges?.[id];
 return Number.isInteger(n)&&n>=0&&n<=20?n:0;
}
// Pets lend PET_LEND x their combined ATK to the hero (2026-12-13 economy pass: pets were ~1% of power); their own bolts keep petAttack.
const PET_LEND=3;
function petTeamAttack(s){
 return petTeam(s).reduce((sum,id,slot)=>id?sum+petAttack(s,id)+badgeRank(s,id)*5+(slot<3?petGearBonus(s,slot).atk:0):sum,0);
}
// ---- Pet talents and pet gear. Both belong to the three Primary Pet SLOTS, so they stay when a pet is replaced. ----
// Talents: each slot has fifteen cells (six open at first). Learn inscribes a random talent the slot does not have:
// into an empty open cell, or over a random unlocked one. Seals pay for everything.
const talentCells=15,talentFree=6,talentLearn=60,talentBook=50,talentScroll=400,talentTopScroll=1000,talentSupremeAt=12,talentStart=300;
const petHit=.35,petPace=2.4;
const petTalents=[
 {id:'fang',name:'Keen Fang',kind:'atk',text:'This pet\'s bolts deal 25% more damage.'},
 {id:'surge',name:'Wild Surge',kind:'atk',text:'Each bolt of this pet deals between 90% and 150% of its damage.'},
 {id:'haste',name:'Quick Wing',kind:'atk',text:'This pet strikes 15% more often.'},
 {id:'star',name:'Star Strike',kind:'atk',text:'This pet\'s bolts have a 20% chance to deal double damage.'},
 {id:'pounce',name:'First Pounce',kind:'atk',text:'The first bolt of this pet in every hall deals triple damage.'},
 {id:'bite',name:'Last Bite',kind:'atk',text:'This pet deals 40% more damage to enemies below 30% health.'},
 {id:'giant',name:'Giant Hunter',kind:'atk',text:'This pet deals 30% more damage to bosses.'},
 {id:'bond',name:'Bonded Might',kind:'atk',text:'Reina gains ATK +3%.',stat:['attackPercent',3]},
 {id:'mend',name:'Mending Breath',kind:'def',text:'Every 15 seconds of a fight Reina restores 2% of her maximum health.'},
 {id:'stand',name:'Last Stand',kind:'def',text:'When Reina falls below 30% health she restores 15% at once. Once every 60 seconds.'},
 {id:'hide',name:'Thick Hide',kind:'def',text:'Reina gains HP +4%.',stat:['healthPercent',4]},
 {id:'scale',name:'Scale Guard',kind:'def',text:'Reina gains DEF +4%.',stat:['defensePercent',4]},
 {id:'ward',name:'Spirit Ward',kind:'def',text:'Reina takes 2% less damage.',stat:['damageReduction',2]},
 {id:'step',name:'Lucky Step',kind:'def',text:'Reina gains Dodge +2%.',stat:['dodge',2]},
 {id:'dawn',name:'Dawn Barrier',kind:'def',text:'Reina gains Shield HP +80.',stat:['shieldHealth',80]},
 {id:'stone',name:'Stone Skin',kind:'def',text:'Reina gains Block +3%.',stat:['block',3]},
 // Second shelf of the shop. `top` talents are stronger, cost more, and never come from Learn: only from a scroll.
 {id:'venom',name:'Venom Fang',kind:'atk',text:'Each bolt this pet has already landed in the run adds 6% damage to its next ones, up to 30%.'},
 {id:'flux',name:'Tidal Flux',kind:'atk',text:'Every third bolt of this pet deals 60% more damage.'},
 {id:'apexfury',name:'Apex Fury',kind:'atk',top:true,text:'This pet\'s bolts deal 50% more damage.'},
 {id:'apexstar',name:'Apex Star',kind:'atk',top:true,text:'This pet\'s bolts have a 30% chance to deal triple damage.'},
 {id:'loyal',name:'Loyal Heart',kind:'def',text:'Reina gains Crit Rate +2%.',stat:['crit',2]},
 {id:'swift',name:'Swift Bond',kind:'def',text:'Reina gains Speed +4.',stat:['speed',4]},
 {id:'calm',name:'Calm Mind',kind:'def',text:'Reina gains Crit RES +3%.',stat:['critResistance',3]},
 {id:'apexaegis',name:'Apex Aegis',kind:'def',top:true,text:'Reina takes 5% less damage.',stat:['damageReduction',5]},
 // Counter talents: they answer a hit on Reina.
 {id:'riposte',name:'Riposte',kind:'def',text:'When Reina is hit, this pet strikes back at once for 60% of a bolt. Once every 3 seconds.'},
 {id:'aftershock',name:'Aftershock',kind:'atk',text:'After Reina is hit, the next bolt of this pet deals double damage.'},
 // Third shelf (user photos 2026-11-22 of the reference's common skills; original names, same ideas).
 {id:'power',name:'Fierce Spirit',kind:'atk',text:'This pet\'s ATK +7%: its bolts deal 7% more damage.'},
 {id:'aim',name:'True Aim',kind:'atk',text:'Guardians and bosses can no longer turn this pet\'s bolts aside: +10% damage against them.'},
 {id:'keen',name:'Keen Eye',kind:'atk',text:'This pet\'s bolts have a 7% chance to be critical and deal 150% damage.'},
 {id:'bash',name:'Stunning Bash',kind:'atk',text:'This pet\'s bolts have a 15% chance to stun the enemy, delaying its next attack by 1 second.'},
 {id:'ambush',name:'Ambush',kind:'atk',text:'This pet deals 7% more damage.'},
 {id:'toxin',name:'Toxic Blade',kind:'atk',text:'After a bolt lands there is a 10% chance to poison the enemy: it loses 1% of its maximum health every second for 5 seconds.'},
 {id:'waver',name:'Wavering Tide',kind:'atk',text:'This pet\'s final damage varies between 90% and 120%.'},
 {id:'duelist',name:'Duelist\'s Art',kind:'atk',text:'In Star Duel fights Reina deals 4% more damage for every deployed pet with this talent.'},
 {id:'sturdy',name:'Oak Heart',kind:'def',text:'Pet vigour +6%, shared with Reina: Reina gains HP +3%.',stat:['healthPercent',3]},
 {id:'steady',name:'Steadfast',kind:'def',text:'When a power strike hits Reina there is a 10% chance she shrugs it off with no damage. Once every 15 seconds.'},
 {id:'bulwark',name:'Bulwark',kind:'def',text:'Reina takes 8% less damage from power strikes.'},
 {id:'anchor',name:'Unshaken',kind:'def',text:'Enemies have 2.5% less Crit Rate against Reina.',stat:['critResistance',2.5]},
 {id:'thorn',name:'Thorn Echo',kind:'def',text:'When Reina takes damage there is a 20% chance to strike back for 10% of her ATK.'}
];
const talentOdds={keen:.07,bash:.15,toxin:.1,steady:.1,thorn:.2},talentNums={keenMul:1.5,aim:1.1,power:1.07,ambush:1.07,poisonShare:.01,poisonSecs:5,stun:1,steadyEvery:15,bulwark:.08,thorn:.1,duelist:.04};
const riposteShare=.6,riposteEvery=3;
const talentPrice=id=>talentById[id]?.top?talentTopScroll:talentScroll;
const talentById=Object.fromEntries(petTalents.map(t=>[t.id,t]));
const talentSupreme={name:'Dragon\'s Roar',text:'Every fifth bolt of this pet deals triple damage. Awakens when '+talentSupremeAt+' talents are inscribed in this slot.'};
function talentState(s){
 const t=s.petTalents||{};
 return {seals:t.seals??talentStart,books:t.books??0,slots:[0,1,2].map(i=>{const v=t.slots?.[i]||{};
  return {open:v.open??talentFree,cells:Array.from({length:talentCells},(_,n)=>v.cells?.[n]??null),locks:[...(v.locks||[])],target:v.target||''}})};
}
function validTalents(t){
 if(t===undefined)return true;
 if(!t||typeof t!=='object'||Array.isArray(t)||!Number.isSafeInteger(t.seals)||t.seals<0||!Number.isInteger(t.books)||t.books<0||t.books>9999||!Array.isArray(t.slots)||t.slots.length!==3)return false;
 return t.slots.every(v=>v&&Number.isInteger(v.open)&&v.open>=talentFree&&v.open<=talentCells&&Array.isArray(v.cells)&&v.cells.length===talentCells
  &&v.cells.every((id,n)=>id===null||Object.hasOwn(talentById,id)&&n<v.open)&&new Set(v.cells.filter(Boolean)).size===v.cells.filter(Boolean).length
  &&Array.isArray(v.locks)&&new Set(v.locks).size===v.locks.length&&v.locks.every(n=>Number.isInteger(n)&&n>=0&&n<v.open&&v.cells[n])
  &&(v.target===''||Object.hasOwn(talentById,v.target)));
}
const talentSlot=n=>Number.isInteger(n)&&n>=0&&n<3;
function talentIds(s,slot){return talentSlot(slot)?talentState(s).slots[slot].cells.filter(Boolean):[]}
function supremeReady(s,slot){return talentIds(s,slot).length>=talentSupremeAt}
function addSeals(s,n){const t=talentState(s);t.seals+=Math.max(0,Math.round(n));s.petTalents=t;return t.seals}
function openCellCost(open){return open>=talentCells?null:50*(open-talentFree+1)}
function openTalentCell(s,slot){
 if(!talentSlot(slot))return false;const t=talentState(s),v=t.slots[slot],cost=openCellCost(v.open);
 if(cost===null||t.seals<cost)return false;t.seals-=cost;v.open++;s.petTalents=t;return true;
}
function learnCost(s,slot){return Math.round(talentLearn*(1+.5*talentState(s).slots[slot].locks.length))}
// What a Learn would do: which talent, into which cell, and what it would overwrite. Null when nothing can change.
function rollTalent(s,slot,rng=Math.random){
 const v=talentState(s).slots[slot],pool=petTalents.filter(t=>!t.top&&!v.cells.includes(t.id));if(!pool.length)return null;
 const empty=v.cells.findIndex((id,n)=>n<v.open&&!id),free=v.cells.map((id,n)=>n).filter(n=>n<v.open&&!v.locks.includes(n));
 if(empty<0&&!free.length)return null;
 const weights=pool.map(t=>t.id===v.target?4:1),total=weights.reduce((a,b)=>a+b,0);let at=rng()*total,pick=pool[pool.length-1];
 for(let i=0;i<pool.length;i++){at-=weights[i];if(at<0){pick=pool[i];break}}
 const cell=empty>=0?empty:free[Math.min(free.length-1,Math.floor(rng()*free.length))];
 return {id:pick.id,cell,replaces:v.cells[cell]};
}
function keepTalent(s,slot,roll){
 if(!talentSlot(slot)||!roll||!Object.hasOwn(talentById,roll.id))return false;const t=talentState(s),v=t.slots[slot];
 if(!Number.isInteger(roll.cell)||roll.cell<0||roll.cell>=v.open||v.locks.includes(roll.cell)||v.cells.includes(roll.id))return false;
 v.cells[roll.cell]=roll.id;s.petTalents=t;return true;
}
// Learn: pays seals (and one Prophecy Book when `prophecy`). With prophecy the result is only shown: keepTalent applies it.
function learnTalent(s,slot,rng=Math.random,prophecy=false){
 if(!talentSlot(slot))return null;const t=talentState(s),cost=learnCost(s,slot);
 if(t.seals<cost||prophecy&&t.books<1)return null;
 const roll=rollTalent(s,slot,rng);if(!roll)return null;
 t.seals-=cost;if(prophecy)t.books--;s.petTalents=t;
 if(prophecy)return {...roll,held:true};
 keepTalent(s,slot,roll);return roll;
}
function lockTalent(s,slot,cell){
 if(!talentSlot(slot))return false;const t=talentState(s),v=t.slots[slot];if(!v.cells[cell])return false;
 v.locks=v.locks.includes(cell)?v.locks.filter(n=>n!==cell):[...v.locks,cell];s.petTalents=t;return true;
}
function forgetTalent(s,slot,cell){
 if(!talentSlot(slot))return false;const t=talentState(s),v=t.slots[slot];if(!v.cells[cell])return false;
 v.cells[cell]=null;v.locks=v.locks.filter(n=>n!==cell);s.petTalents=t;return true;
}
function setTalentTarget(s,slot,id){
 if(!talentSlot(slot)||id!==''&&(!Object.hasOwn(talentById,id)||talentById[id].top))return false;const t=talentState(s);t.slots[slot].target=id;s.petTalents=t;return true;
}
// Scroll Nest: a scroll inscribes one chosen talent into the first empty open cell of a slot.
function buyTalentScroll(s,slot,id){
 if(!talentSlot(slot)||!Object.hasOwn(talentById,id))return false;const t=talentState(s),v=t.slots[slot],cell=v.cells.findIndex((x,n)=>n<v.open&&!x);
 if(t.seals<talentPrice(id)||cell<0||v.cells.includes(id))return false;t.seals-=talentPrice(id);v.cells[cell]=id;s.petTalents=t;return true;
}
function buyTalentBook(s){const t=talentState(s);if(t.seals<talentBook||t.books>=9999)return false;t.seals-=talentBook;t.books++;s.petTalents=t;return true}
const sealRates={Common:20,Rare:50,Epic:120,'Super Rare':300},sealGold={gold:1000,seals:100};
function buySeals(s){if(s.gold<sealGold.gold)return false;s.gold-=sealGold.gold;addSeals(s,sealGold.seals);return true}
// Fragment exchange: every spare copy of one rarity becomes seals.
function exchangeSpares(s,rarity){
 const rate=sealRates[rarity];if(!rate)return 0;let copies=0;
 for(const p of familiars)if(p.rarity===rarity&&petSpares(s,p.id)){copies+=petSpares(s,p.id);delete s.petSpares[p.id]}
 if(copies)addSeals(s,copies*rate);return copies*rate;
}
function talentBonus(s){
 const sum={},team=petTeam(s);talentState(s).slots.forEach((v,slot)=>{if(team[slot])for(const id of v.cells){const stat=talentById[id]?.stat;if(stat)sum[stat[0]]=(sum[stat[0]]||0)+stat[1]}});
 return sum;
}
// How many slots hold each healing talent (they add up).
function guardTalents(s){const team=petTeam(s),all=talentState(s).slots.flatMap((v,slot)=>team[slot]?v.cells:[]),n=id=>all.filter(x=>x===id).length;return {mend:n('mend'),stand:n('stand'),steady:n('steady'),bulwark:n('bulwark'),thorn:n('thorn'),duelist:n('duelist')}}
// Pet gear: eight pieces per slot, each with a level (0 = not forged). Ten levels make a tier; crossing into a new
// tier costs shards as well as gold. The set bonus follows the lowest tier among the eight.
const petGearPieces=[{id:'horn',name:'Horn Caps',stat:'atk'},{id:'muzzle',name:'Fang Guard',stat:'atk'},{id:'claw',name:'Claw Gauntlet',stat:'atk'},{id:'collar',name:'Jewelled Collar',stat:'hp'},
 {id:'plate',name:'Chest Plate',stat:'hp'},{id:'brace',name:'Wing Brace',stat:'def'},{id:'ring',name:'Tail Ring',stat:'def'},{id:'orb',name:'Spirit Orb',stat:'atk'}];
const petGearMax=100,petGearStep={atk:4,hp:30,def:6},petGearSetStep=4;
function petGearLevels(s,slot){return petGearPieces.map((_,i)=>{const n=s.petGear?.[slot]?.[i];return Number.isInteger(n)&&n>0&&n<=petGearMax?n:0})}
const petGearTier=level=>level?1+Math.floor((level-1)/10):0;
function petGearCost(level){return level>=petGearMax?null:{gold:200+level*60,shard:level>0&&level%10===0?4+2*level/10:0}}
function petGearBonus(s,slot){
 const levels=petGearLevels(s,slot),sum={atk:0,hp:0,def:0};levels.forEach((n,i)=>{const stat=petGearPieces[i].stat;sum[stat]+=n*petGearStep[stat]});
 const tier=Math.min(...levels.map(petGearTier));return {...sum,tier,dmg:tier*petGearSetStep};
}
function upgradePetGear(s,slot,piece){
 if(!talentSlot(slot)||!petGearPieces[piece])return false;const levels=petGearLevels(s,slot),cost=petGearCost(levels[piece]);if(!cost||s.gold<cost.gold)return false;
 const eq=state(s);if(eq.materials.shard<cost.shard)return false;
 if(cost.shard){eq.materials.shard-=cost.shard;s.equipment=eq}
 s.gold-=cost.gold;levels[piece]++;s.petGear=[0,1,2].map(i=>i===slot?levels:petGearLevels(s,i));return true;
}
function validPetGear(g){return g===undefined||Array.isArray(g)&&g.length===3&&g.every(row=>Array.isArray(row)&&row.length===petGearPieces.length&&row.every(n=>Number.isInteger(n)&&n>=0&&n<=petGearMax))}
// Damage of one bolt of the pet in `slot`. ctx: first bolt of the hall, enemy health ratio, boss, this pet's bolt number.
function petBolt(s,slot,id,ctx={},rng=Math.random){
 const have=new Set(talentIds(s,slot)),gear=petGearBonus(s,slot);
 let dmg=(petAttack(s,id)+gear.atk)*petHit*(1+gear.dmg/100)*(typeof PetEvo!=='undefined'?PetEvo.boltMul(s,id):1)*(globalThis.MrPets?MrPets.boltMul(s)/MrPets.atkMul(s):1);   // Pet Evolution: bigger bolts (petevo.js)
 if(ctx.mrShield&&id==='d65')dmg*=1.65;   // Twin Nightshade while Moonfall Rite's shield is up (mrpets.js)
 if(have.has('fang'))dmg*=1.25;
 if(have.has('surge'))dmg*=.9+rng()*.6;
 if(have.has('star')&&rng()<.2)dmg*=2;
 if(have.has('pounce')&&ctx.first)dmg*=3;
 if(have.has('bite')&&ctx.enemyRatio<.3)dmg*=1.4;
 if(have.has('giant')&&ctx.boss)dmg*=1.3;
 if(have.has('venom'))dmg*=1+Math.min(5,Math.max(0,(ctx.count||1)-1))*.06;
 if(have.has('flux')&&ctx.count>0&&ctx.count%3===0)dmg*=1.6;
 if(have.has('apexfury'))dmg*=1.5;
 if(have.has('apexstar')&&rng()<.3)dmg*=3;
 if(have.has('aftershock')&&ctx.charged)dmg*=2;
 if(have.has('power'))dmg*=talentNums.power;
 if(have.has('ambush'))dmg*=talentNums.ambush;
 if(have.has('aim')&&ctx.boss)dmg*=talentNums.aim;
 if(have.has('keen')&&rng()<talentOdds.keen){dmg*=talentNums.keenMul;ctx.crit=true}
 if(have.has('waver'))dmg*=.9+rng()*.3;
 if(have.has('bash')&&!ctx.riposte&&rng()<talentOdds.bash)ctx.stun=true;
 if(have.has('toxin')&&!ctx.riposte&&rng()<talentOdds.toxin)ctx.poison=true;
 if(ctx.riposte)dmg*=riposteShare;
 if(have.size>=talentSupremeAt&&ctx.count>0&&ctx.count%5===0)dmg*=3;
 return Math.round(dmg);
}
function petBoltPace(s,slot){return petPace/(talentIds(s,slot).includes('haste')?1.15:1)}
function validPets(s){
 if(!validCompanions(s.companions)||!validCompanionSkins(s.companionSkins))return false;
 // A worn paid appearance must be owned.
 for(const [key,v] of Object.entries(s.companions||{}))if(v.skin!==undefined&&!ownsCompanionSkin(s,key,v.skin))return false;
 for(const [ranks,max] of [[s.petBadges,20],[s.petStars,6]]){
  if(ranks!==undefined&&(!ranks||typeof ranks!=='object'||Array.isArray(ranks)||!Object.entries(ranks).every(([id,n])=>Object.hasOwn(petStarts,id)&&s.owned?.includes(id)&&Number.isInteger(n)&&n>=0&&n<=max)))return false;
 }
 if(!validTalents(s.petTalents)||!validPetGear(s.petGear))return false;
 if(!validBag(s))return false;
 if(!validSummon(s.summon))return false;
 if(!validContest(s.contest))return false;
 if(!validCloud(s.cloud))return false;
 if(!validSocial(s.social))return false;
 if(!validGuild(s.guild))return false; if(!validDuel(s.duel))return false; if(!validSupreme(s.supreme))return false;
 if(s.emberShards!==undefined&&(!Number.isSafeInteger(s.emberShards)||s.emberShards<0))return false;
 if(s.petShards!==undefined&&(!s.petShards||typeof s.petShards!=='object'||Array.isArray(s.petShards)||!Object.entries(s.petShards).every(([id,n])=>Object.hasOwn(familiarById,id)&&Number.isInteger(n)&&n>0&&n<=999999)))return false;
 if(s.petSpares!==undefined&&(!s.petSpares||typeof s.petSpares!=='object'||Array.isArray(s.petSpares)||!Object.entries(s.petSpares).every(([id,n])=>Object.hasOwn(familiarById,id)&&Number.isInteger(n)&&n>0&&n<=9999)))return false;
 if(s.emberStars!==undefined&&(!Number.isInteger(s.emberStars)||s.emberStars<0||s.emberStars>6||!s.owned?.includes('d1')))return false;
 return s.petLevels===undefined||(s.petLevels!==null&&typeof s.petLevels==='object'&&!Array.isArray(s.petLevels)&&Object.entries(s.petLevels).every(([id,n])=>Object.hasOwn(petStarts,id)&&s.owned?.includes(id)&&Number.isInteger(n)&&n>=petStarts[id]&&n<=petCapOf(s,id)))&&(s.petRebirth===undefined||(!!s.petRebirth&&typeof s.petRebirth==='object'&&!Array.isArray(s.petRebirth)&&Object.entries(s.petRebirth).every(([id,n])=>Object.hasOwn(petStarts,id)&&Number.isInteger(n)&&n>=0&&n<=petRebirthMax)))}
function trainPet(s,id){
 if(!Object.hasOwn(petStarts,id)||!s.owned.includes(id))return false;
 const level=petLevel(s,id),c=petFeedCost(s,id);
 if(level>=petCapOf(s,id)||s.gold<c.gold||bagCount(s,'petTreat')<c.treats)return false;
 s.gold-=c.gold;bagTake(s,'petTreat',c.treats);(s.petLevels??={})[id]=level+1;return true;
}
const fashionTraits=Object.freeze({hair:30,clothing:5,weapon:6,wings:12});
// Bag gear bonuses (user photos 2026-12-07: Total Gem / Gear Star / Enhancement Bonus): the summed gems, stars and enhance
// levels of the WORN pieces open rows; the highest row reached gives its stats. Placeholders.
const gearBonusKinds={
 gem:{name:'Total Gem Bonus',unit:'gem levels',step:20,rows:12,per:{attack:25,health:500,penetration:10,defense:10}},
 star:{name:'Gear Star Bonus',unit:'stars',step:5,rows:10,per:{attack:40,health:800,elementalAttack:15,elementalDefense:15}},
 enhance:{name:'Enhancement Bonus',unit:'enhance levels',step:20,rows:40,per:{attack:30,health:600,penetration:12,defense:12}}};
function gearBonusTotals(save){const eq=state(save),out={gem:0,star:0,enhance:0};for(const uid of Object.values(eq.equipped||{})){const e=eq.items.find(x=>x.uid===uid);if(!e)continue;out.gem+=(e.gems||0)+(e.sk||[]).reduce((a,c)=>a+(gemParse(c)?.lv||0),0);out.star+=gearRanks[gearRank(e)]?.stars||0;out.enhance+=e.enhance||0}return out}
function gearBonusRowStats(kind,n){const k=gearBonusKinds[kind],o={};if(n>0)for(const [key,v] of Object.entries(k.per))o[key]=v*n;return o}
function gearBonusRow(save,kind){const k=gearBonusKinds[kind];return Math.min(k.rows,Math.floor(gearBonusTotals(save)[kind]/k.step))}
function gearBonus(save){const out={};for(const kind of Object.keys(gearBonusKinds))for(const [key,n] of Object.entries(gearBonusRowStats(kind,gearBonusRow(save,kind))))out[key]=(out[key]||0)+n;return out}
// Talents / companion skills for power (WonderScale.cp counts them; pvp.js procsOf). Elf Sparkstrike as a share of her ATK.
function statProcs(save,atk){const P=globalThis.Pvp;if(!P?.procsOf||!save)return null;let pr;try{pr=P.procsOf(save)}catch(e){return null}if(pr.sparkAtk){pr.spark=pr.sparkAtk/Math.max(1,atk);delete pr.sparkAtk}return pr}
function stats(save,extra){const b=bonuses(save);
 for(const [key,n] of Object.entries(gearBonus(save)))b[key]=(b[key]||0)+n;
 const look=save.reinaFashion?.equipped||0;
 if((look&1)||save.atelier?.hair)b.health=(b.health||0)+fashionTraits.hair;
 if(look&2)b.defense=(b.defense||0)+fashionTraits.clothing;
 if((look&4)||save.atelier?.weapon)b.attack=(b.attack||0)+fashionTraits.weapon;
 if(/^(?:w[0-3]|fashion-wing-(?:[1-9]|1\d|2\d|3[0-9]|4[0-9]|50))$/.test(save.reinaFashion?.wingSkin))b.shieldHealth=(b.shieldHealth||0)+fashionTraits.wings;
 const bowBonus=['roseguard','starfall','lilyveil','emberleaf'].reduce((total,id)=>{
   const rank=save.fashionBows?.[id];
   return Number.isSafeInteger(rank)&&rank>0 ? total+rank*20 : total;
 },0);
 // Pet talents that strengthen Reina, and the gear of every slot that has a pet in it.
 for(const [key,n] of Object.entries(talentBonus(save)))b[key]=(b[key]||0)+n;
 petTeam(save).slice(0,3).forEach((id,slot)=>{if(!id)return;const gear=petGearBonus(save,slot);b.health=(b.health||0)+gear.hp;b.defense=(b.defense||0)+gear.def});
 for(const [key,n] of Object.entries(devourBonus(save)))b[key]=(b[key]||0)+n;
 for(const [key,n] of Object.entries(guildBonus(save)))b[key]=(b[key]||0)+n;
 for(const [key,n] of Object.entries(supremeBonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Rites!=='undefined')for(const [key,n] of Object.entries(Rites.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Titles!=='undefined')for(const [key,n] of Object.entries(Titles.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Forge!=='undefined')for(const [key,n] of Object.entries(Forge.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Patron!=='undefined')for(const [key,n] of Object.entries(Patron.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof WingUp!=='undefined')for(const [key,n] of Object.entries(WingUp.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof WingRoom!=='undefined')for(const [key,n] of Object.entries(WingRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof SoulRoom!=='undefined')for(const [key,n] of Object.entries(SoulRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof HolyRoom!=='undefined')for(const [key,n] of Object.entries(HolyRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof AuraRoom!=='undefined')for(const [key,n] of Object.entries(AuraRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof RadRoom!=='undefined')for(const [key,n] of Object.entries(RadRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof StarForm!=='undefined')for(const [key,n] of Object.entries(StarForm.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Moonbloom!=='undefined')for(const [key,n] of Object.entries(Moonbloom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Skyship!=='undefined')for(const [key,n] of Object.entries(Skyship.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Rainbow!=='undefined')for(const [key,n] of Object.entries(Rainbow.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Atlas!=='undefined')for(const [key,n] of Object.entries(Atlas.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Zephyr!=='undefined')for(const [key,n] of Object.entries(Zephyr.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Lumenvine!=='undefined')for(const [key,n] of Object.entries(Lumenvine.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Loom!=='undefined')for(const [key,n] of Object.entries(Loom.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Mirage!=='undefined')for(const [key,n] of Object.entries(Mirage.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Pact!=='undefined')for(const [key,n] of Object.entries(Pact.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Sewing!=='undefined')for(const [key,n] of Object.entries(Sewing.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Season!=='undefined')for(const [key,n] of Object.entries(Season.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Editions!=='undefined')for(const [key,n] of Object.entries(Editions.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Atelier!=='undefined')for(const [key,n] of Object.entries(Atelier.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Starmask!=='undefined')for(const [key,n] of Object.entries(Starmask.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof ASCENT!=='undefined')for(const [key,n] of Object.entries(ASCENT.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof DragonRoom!=='undefined')for(const [key,n] of Object.entries(DragonRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof AegisRoom!=='undefined')for(const [key,n] of Object.entries(AegisRoom.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Apparel!=='undefined')for(const [key,n] of Object.entries(Apparel.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Relics!=='undefined')for(const [key,n] of Object.entries(Relics.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Album!=='undefined')for(const [key,n] of Object.entries(Album.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Mind!=='undefined')for(const [key,n] of Object.entries(Mind.bonus(save)))b[key]=(b[key]||0)+n;if(typeof Glyphs!=='undefined')for(const [key,n] of Object.entries(Glyphs.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Advance!=='undefined')for(const [key,n] of Object.entries(Advance.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof CompUp!=='undefined')for(const [key,n] of Object.entries(CompUp.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Titans!=='undefined')for(const [key,n] of Object.entries(Titans.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Grace!=='undefined')for(const [key,n] of Object.entries(Grace.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof cloudLaurelBonus==='function')for(const [key,n] of Object.entries(cloudLaurelBonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Lake!=='undefined'&&Lake.bonus)for(const [key,n] of Object.entries(Lake.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Garden!=='undefined'&&Garden.bonus)for(const [key,n] of Object.entries(Garden.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Vow!=='undefined')for(const [key,n] of Object.entries(Vow.bonus(save)))b[key]=(b[key]||0)+n;
 if(typeof Talents!=='undefined')for(const [key,n] of Object.entries(Talents.bonus(save)))b[key]=(b[key]||0)+n;
 if(extra)for(const [key,n] of Object.entries(extra))b[key]=(b[key]||0)+n;
 const cards=globalThis.MoonwaterFish.totals(save.fishCards);
 const lv=globalThis.WonderProgress.level(save.xp),d=petTeamAttack(save)*PET_LEND,w=[40,120,180,240][Number(save.wings[1])];const fin=1+(b.finalPercent||0)/100,attack=Math.round(((85+lv*7+d+(b.attack||0))*(1+(b.attackPercent||0)/100)+(cards.attack||0)+bowBonus)*fin),defense=Math.round(((52+lv*4+w+(b.defense||0))*(1+(b.defensePercent||0)/100)+(cards.defense||0))*fin),health=Math.round(((900+lv*75+(b.health||0))*(1+(b.healthPercent||0)/100)+(cards.health||0))*fin),crit=round(Math.min(75,8+(b.crit||0))),speed=100+(b.speed||0),penetration=round((b.penetration||0)*(1+(b.penetrationPercent||0)/100)),damageBonus=round(b.damageBonus||0),damageReduction=round(Math.min(50,b.damageReduction||0)),block=round(Math.min(40,b.block||0)),expBonus=round(b.expBonus||0);const accuracy=round(100+(b.accuracy||0)),dodge=round(Math.min(30,b.dodge||0)),critDamage=round(165+(b.critDamage||0)),critResistance=round(Math.min(30,b.critResistance||0)),shieldHealth=Math.round(((b.shieldHealth||0)+health*(b.shieldConv||0)/100)*(1+(b.shieldHealthPercent||0)/100))+(cards.shieldHealth||0),elementalAttack=Math.round((b.elementalAttack||0)*(1+(b.elementalAttackPercent||0)/100))+(cards.elementalAttack||0),elementalDefense=Math.round((b.elementalDefense||0)*(1+(b.elementalDefensePercent||0)/100))+(cards.elementalDefense||0),armor=round(100-10000/(100+defense*.35)),attackInterval=round(100/speed),healing=Math.round(health*.25);
const advanced={accuracy,dodge,critDamage,critResistance,shieldHealth,elementalAttack,elementalDefense,armor,attackInterval,healing};
return {attack,defense,health,crit,speed,penetration,damageBonus,damageReduction,block,expBonus,...advanced,level:lv,power:Math.floor(globalThis.WonderScale.cp({pr:statProcs(save,attack),atk:attack,hp:health,def:defense,pen:penetration,crit,cdmg:critDamage,cres:critResistance,acc:accuracy,dodge,dmgB:damageBonus,dmgR:damageReduction,block,shield:shieldHealth,eatk:elementalAttack,edef:elementalDefense,speed})*globalThis.WonderScale.mul)}}
// Enhance cap rises with the piece's tier (economy pass 2026-12-12: gold piled up because every piece stopped at +20):
// T1 +20, every tier +`enhancePerTier` 10 (T31 +320). Cost per level: gold 150 + 100 x level, crystals 3 + level / 2 (was 2 + level / 4),
// so enhancing is the endless gold and crystal sink. Placeholders.
const enhancePerTier=10,enhanceTop=20+enhancePerTier*30;
function enhanceCap(entry){const t=catalog[entry?.template];return t?20+enhancePerTier*(t.tier-1):20}
// Enhancement follows the SLOT on equip (2026-12-12, like companion gear): the new piece takes the worn piece's level (up to its
// own cap) and the old piece the rest, so changing gear never throws enhancing away. Returns [new level, old level].
function enhanceSwap(oldE,newE){if(!oldE||!newE||oldE===newE)return null;const a=oldE.enhance||0,b=newE.enhance||0,n=Math.max(b,Math.min(a,enhanceCap(newE))),o=Math.min(enhanceCap(oldE),a+b-n);return [n,Math.max(0,o)]}
function enhanceMove(oldE,newE){const r=enhanceSwap(oldE,newE);if(r){newE.enhance=r[0];oldE.enhance=r[1]}}
function cost(entry,action){const t=catalog[entry.template];if(action==='enhance')return entry.enhance>=enhanceCap(entry)?null:{gold:150+entry.enhance*100,stone:3+Math.floor(entry.enhance/2)};if(action==='gem')return entry.gems>=3?null:{gold:150*(entry.gems+1),gem:1};if(action==='craft')return t.tier>=maxTier?null:{gold:500*(t.grade+1),essence:3*(t.grade+1),stone:5*(t.grade+1),synthesis:t.tier};return null}
function equipped(eq,uid){return Object.values(eq.equipped).includes(uid)}
// Crafting keeps three families apart: a piece is only made from spare pieces of its own family and tier.
const gearGroups=['Equipment','Necklace & Amulet','Rings'];
function gearGroup(template){const slot=catalog[template]?.slot||'';return ['necklace','amulet'].includes(slot)?gearGroups[1]:slot.startsWith('spirit')?gearGroups[2]:gearGroups[0]}
// 2-Star Red: `craftWide` Orange pieces = 100%; always works from
// three pieces, at count / places. `places` = shown places, the rest locked.
// 2-Star Red (from Orange) and 3-Star Red (from 2-Star Red) need more pieces on higher tiers. 2-Star Red keeps `min` 3 with a lower chance; 3-Star Red needs the full count.
const craftWide=tier=>tier>=19?6:tier>=12?5:tier>=6?4:3;
// Input routes (2026-12-10): a quality can be made from more than
// one lower quality (tabs "Red 3-Star", "Dark Gold gear", "Pink Gear") or by Tier-up = one piece of the SAME quality from a lower
// tier (worn ones too). Divine Rainbow: 5-Star Relic (dearer, skips Rainbow) | Rainbow. Rainbow keeps one route (1 Relic); + the route's pieces of the target tier + fewer materials; the piece keeps its uid and climbs. Route 0 is
// the quality's own `need` / `mats` from the quality below. Placeholder materials.
const craftRoutes={
 gold4:[{from:'red3'},{up:true,from:'red3',mats:{essence:8,stone:40}}],
 pink5:[{from:'gold4'},{up:true,from:'gold4',mats:{gem:4,stone:60}}],
 relic5:[{from:'red3',need:3,mats:{gem:12,essence:20,stone:200}},{from:'gold4',need:1,mats:{gem:12,stone:200}},{from:'pink5',need:1,mats:{gem:2,stone:100}},{up:true,from:'red3',need:3,mats:{gem:5,essence:8,stone:80}}],
 god:[{from:'relic5',need:1,mats:{gem:40,synthesis:8,stone:800}},{from:'rainbow'}]
};
const rankIndex=id=>gearRanks.findIndex(q=>q.id===id);
// With `tier`, only the routes whose input quality exists at that tier.
function craftRoutesOf(rank,tier){const r=gearRanks[rank];if(!r?.need)return [];const list=craftRoutes[r.id]||[{}];return list.map((x,i)=>({i,up:!!x.up,from:x.from?rankIndex(x.from):rank-1,label:x.up?'Tier-up':({red3:'Red 3-Star',gold4:'Dark Gold gear',pink5:'Pink Gear',relic5:'5-Star Relic',rainbow:'Rainbow'})[x.from]||gearRanks[x.from?rankIndex(x.from):rank-1].name})).filter(x=>tier==null||craftTierFrom(x.from)<=tier)}
// Lowest craftable tier per quality.
const craftTierMin=3,craftTierBy={gold4:5,pink5:10,relic5:8,rainbow:14,god:15};
const craftTierFrom=rank=>craftTierBy[gearRanks[rank]?.id]||craftTierMin;
// Dreamland Stone (bag item): Rainbow = base x grow^(tier-from), Divine Rainbow from Relic x godRelic, from Rainbow x1.
const dreamRule={item:'dreamStone',base:6,grow:1.72,from:14,godRelic:2.4};
function craftItems(id,rt,tier){if(id!=='rainbow'&&id!=='god')return {};const n=dreamRule.base*Math.pow(dreamRule.grow,Math.max(0,tier-dreamRule.from))*(id==='god'&&rt.from!=='rainbow'?dreamRule.godRelic:1);return {[dreamRule.item]:Math.max(1,Math.round(n))}}
function craftRecipe(rank,tier=craftTierFrom(rank),route=0){const r=gearRanks[rank];if(!r?.need||tier<craftTierFrom(rank))return null;if(route&&!craftRoutesOf(rank,tier).some(x=>x.i===route))return null;const list=craftRoutes[r.id]||[{}],rt=list[route]||list[0],first=route===0||!list[route];const need=rt.need??(r.flex?craftWide(tier):r.need),min=first?(r.min||need):need;return {need,min,flex:first&&!!r.flex&&need>min,places:Math.max(need,r.places||6),mats:rt.mats||r.mats||{},items:craftItems(r.id,rt,tier),from:rt.from?rankIndex(rt.from):rank-1,up:!!rt.up,route:list[route]?route:0,routes:list.length}}
// Pieces of the same quality and slot from a lower tier that a Tier-up route can lift (worn pieces included).
function craftCores(save,slotId,tier,rank){const eq=state(save);return eq.items.filter(e=>!e.starter&&!e.stored&&gearRank(e)===rank&&catalog[e.template]?.slot===slotId&&catalog[e.template].tier<tier)}
// Spare pieces that can go into a craft of quality `rank` at `tier` in the family `group`: any slot of that family.
function craftInputs(save,group,tier,rank,route=0){const eq=state(save),from=craftRecipe(rank,tier,route)?.from??rank-1;return eq.items.filter(e=>!e.starter&&!e.stored&&!equipped(eq,e.uid)&&catalog[e.template].tier===tier&&gearGroup(e.template)===group&&gearRank(e)===from)}
// "The more gear added, the higher the success rate": a flexible recipe works with fewer pieces at a lower chance.
function craftChance(rank,count,tier=craftTierFrom(rank),route=0){const r=craftRecipe(rank,tier,route);if(!r||count<r.min)return 0;return Math.min(1,count/r.need)}
// Makes one piece for `slotId` at `tier` and quality `rank` out of the pieces `uids`. The pieces and materials are
// spent even when the craft fails. The new piece keeps the highest enhancement and gems among the pieces put in.
function craftGear(save,slotId,tier,rank,uids,rng=Math.random,opt={}){
 const route=opt.route||0,recipe=craftRecipe(rank,tier,route),template=slotId+'-t'+tier;
 if(!recipe||!Object.hasOwn(catalog,template))return {ok:false,error:'Unknown recipe.'};
 const eq=state(save),pool=new Set(craftInputs(save,gearGroup(template),tier,rank,route).map(e=>e.uid)),ids=Array.isArray(uids)?[...new Set(uids)]:[];
 const core=recipe.up?craftCores(save,slotId,tier,rank).find(e=>e.uid===opt.core):null;
 if(recipe.up&&!core)return {ok:false,error:'Put in a '+gearRanks[rank].name+' piece of a lower tier.'};
 if(!ids.length||ids.length!==uids.length||ids.length>recipe.need||ids.some(id=>!pool.has(id)))return {ok:false,error:'Put in spare '+gearRanks[recipe.from].name+' pieces of this tier and kind.'};
 if(ids.length<recipe.min)return {ok:false,error:'At least '+recipe.min+' pieces.'};
 if(materialDefs.some(m=>(recipe.mats[m.id]||0)>eq.materials[m.id]))return {ok:false,error:'Not enough materials.'};
 if(Object.entries(recipe.items||{}).some(([id,n])=>bagCount(save,id)<n))return {ok:false,error:'Not enough Dreamland Stones.'};
 const used=eq.items.filter(e=>ids.includes(e.uid)),chance=craftChance(rank,ids.length,tier,route),success=chance>=1||rng()<chance;
 eq.items=eq.items.filter(e=>!ids.includes(e.uid));for(const m of materialDefs)eq.materials[m.id]-=recipe.mats[m.id]||0;save.equipment=eq;for(const [id,n] of Object.entries(recipe.items||{}))bagTake(save,id,n);
 if(!success)return {ok:true,success:false,chance};
 if(core){core.template=template;core.enhance=Math.max(core.enhance,...used.map(e=>e.enhance));core.gems=Math.max(core.gems,...used.map(e=>e.gems));return {ok:true,success:true,chance,entry:core,up:true}}
 const entry={uid:eq.nextId++,template,enhance:Math.max(...used.map(e=>e.enhance)),stars:gearRanks[rank].stars,gems:Math.max(...used.map(e=>e.gems)),rank};
 eq.items.push(entry);return {ok:true,success:true,chance,entry};
}
// ---- Gear Tier-up (2026-12-01, UI in tierup.js) -----------------------------------------------------------------------
// An Orange (2★) or finer piece climbs to the next tier in place: same uid, slot, quality, enhancement, gems and stars.
// Cost per CURRENT tier n: n Ascension Shards (bag item), n x `stone` enhancement crystals, n x `gold` gold. The new
// tier must be open for her level (`unlockedTier`). Always succeeds. Placeholders.
const tierUpRules={item:'ascendShard',shard:1,stone:25,gold:1500,from:2};
const tierUpFit=e=>!!e&&!e.starter&&gearOrder(gearRank(e))>=tierUpRules.from&&!gearRanks[gearRank(e)].food;
function tierUpCost(entry){const t=catalog[entry?.template];if(!t||t.tier>=maxTier)return null;const n=t.tier;return {ascendShard:n*tierUpRules.shard,stone:n*tierUpRules.stone,gold:n*tierUpRules.gold}}
function tierUpList(save){const eq=state(save);return eq.items.filter(e=>!e.stored&&tierUpFit(e))}
// '' when the piece can go up now, otherwise the reason (first that applies).
function tierUpWhy(save,uid){
 const eq=state(save),e=eq.items.find(x=>x.uid===uid);if(!e)return 'Choose a piece.';
 if(e.stored)return 'Withdraw this piece from the Warehouse first.';
 if(!tierUpFit(e))return 'Only Orange (2★) or finer pieces can tier up.';
 const t=catalog[e.template],c=tierUpCost(e);if(!c)return 'Already at the highest tier.';
 if(t.tier+1>unlockedTier(save))return 'T'+(t.tier+1)+' opens at hero level '+requiredLevel(t.tier+1)+'.';
 if(bagCount(save,tierUpRules.item)<c.ascendShard)return 'Not enough Ascension Shards.';
 if(eq.materials.stone<c.stone)return 'Not enough enhancement crystals.';
 if((save.gold||0)<c.gold)return 'Not enough gold.';
 return '';
}
function tierUpGear(save,uid,rng=Math.random){
 const why=tierUpWhy(save,uid);if(why)return {ok:false,error:why};
 const eq=state(save),e=eq.items.find(x=>x.uid===uid),t=catalog[e.template],c=tierUpCost(e),before=detail(e).power;
 bagTake(save,tierUpRules.item,c.ascendShard);eq.materials.stone-=c.stone;save.gold-=c.gold;
 e.template=t.slot+'-t'+(t.tier+1);save.equipment=eq;
 return {ok:true,entry:e,from:t.tier,to:t.tier+1,cost:c,before,after:detail(e).power};
}
function perform(save,uid,action,donors=[]){const eq=state(save);const i=eq.items.find(e=>e.uid===uid);if(!i)return {ok:false,error:'Item not found.'};if(i.stored)return {ok:false,error:'Withdraw this item first.'};if(action==='star')return {ok:false,error:'Stars are made in Gear Crafting.'};if(action==='craft')return {ok:false,error:'Tier-up is in the Forge.'};if(action==='equip'||action==='craft'){
 if(action==='craft'&&i.starter)return {ok:false,error:'Use a spare item for tier synthesis.'};
 const target=catalog[i.template].tier+(action==='craft'?1:0);
 if(target<=maxTier&&target>unlockedTier(save))return {ok:false,error:'T'+target+' unlocks at hero level '+requiredLevel(target)+'.'};
}if(action==='equip'){const t=catalog[i.template];if(eq.equipped[t.slot]===uid)return {ok:false,error:'Already equipped.'};save.equipment=eq;enhanceMove(eq.items.find(e=>e.uid===eq.equipped[t.slot]),i);eq.equipped[t.slot]=uid;return {ok:true,entry:i}}const price=cost(i,action);if(!price)return {ok:false,error:'This upgrade is already complete.'};if((price.gold||0)>save.gold||materialDefs.some(m=>(price[m.id]||0)>eq.materials[m.id]))return {ok:false,error:'Not enough gold or materials.'};save.equipment=eq;save.gold-=price.gold||0;for(const m of materialDefs)eq.materials[m.id]-=price[m.id]||0;if(action==='enhance')i.enhance++;else if(action==='gem')i.gems++;else if(action==='craft'){const t=catalog[i.template];i.template=t.slot+'-t'+(t.tier+1)}return {ok:true,entry:i}}
function salvage(save,uid){const eq=state(save),i=eq.items.find(e=>e.uid===uid);if(i?.starter)return {ok:false,error:'Keep your basic equipment set.'};if(i?.stored)return {ok:false,error:'Withdraw this item first.'};if(!i||equipped(eq,uid))return {ok:false,error:'Equipped items cannot be salvaged.'};const t=catalog[i.template];save.equipment=eq;eq.items=eq.items.filter(e=>e.uid!==uid);eq.materials.stone+=3+t.grade*3+i.enhance;eq.materials.shard+=i.stars;eq.materials.gem+=i.gems;save.gold+=50*(t.grade+1);return {ok:true}}
// A full equipment list feeds its weakest food piece (Blue, Purple, 1-Star Orange) to the Maw when the new one is better (2026-12-26: a player who
// never opened the bag lost every better drop for one crystal).
const pieceWorth=(tier,rank)=>tier*(1+gearRanks[rank].bonus);
function makeRoom(save,eq,tier,rank){const food=devourable(save).filter(e=>gearFood(gearRank(e))).map(e=>[pieceWorth(catalog[e.template].tier,gearRank(e)),e.uid]).sort((a,b)=>a[0]-b[0])[0];if(food&&food[0]<pieceWorth(tier,rank))devourGear(save,[food[1]])}
function addDrop(save,tier=1,slotId=null,rank=0){const eq=state(save);if(eq.items.length>=gearMax){save.equipment=eq;makeRoom(save,eq,tier,rank)}if(eq.items.length>=gearMax){save.equipment=eq;eq.materials.stone+=1;return {converted:true}}const allowed=tiers.filter(t=>t.tier<=tier),t=allowed[allowed.length-1],slot=slots.find(s=>s.id===slotId)||slots[Math.floor(Math.random()*slots.length)],entry={uid:eq.nextId++,template:slot.id+'-t'+t.tier,enhance:0,stars:gearRanks[rank].stars,gems:0};if(rank)entry.rank=rank;save.equipment=eq;eq.items.push(entry);return entry}
const bossLootTables={
mistwood:{slots:['bow','boots','bracers'],enhance:1,stars:1,stone:12,shard:3,gem:1,essence:2},
moonfall:{slots:['crown','necklace','spiritguard'],enhance:1,stars:1,stone:16,shard:4,gem:1,essence:3},
emberpeak:{slots:['armor','leggings','amulet'],enhance:2,stars:1,stone:20,shard:5,gem:1,essence:4},
coral:{slots:['necklace','spiritluck','boots'],enhance:2,stars:1,stone:24,shard:6,gem:2,essence:5},
frost:{slots:['armor','crown','leggings'],enhance:2,stars:2,stone:28,shard:7,gem:2,essence:6},
honey:{slots:['bracers','amulet','spiritguard'],enhance:2,stars:2,stone:32,shard:8,gem:2,essence:7},
storm:{slots:['bow','boots','necklace'],enhance:3,stars:2,stone:38,shard:10,gem:3,essence:9},
crystal:{slots:['crown','spiritluck','amulet'],enhance:3,stars:3,stone:44,shard:12,gem:3,essence:11},
sunspire:{slots:slots.map(s=>s.id),enhance:4,stars:4,stone:55,shard:15,gem:4,essence:14}
};
const guardianNames=['Jade Antlerwolf','Sapphire Bastion','Ruby Gryphon','Gilded Serpent','Amethyst Dreamwing','Coral Hydra','Glacier Mammoth','Ember Mantis','Mossback Tusk','Moonveil Fox','Pearlclaw','Obsidian Minotaur','Voltfang Wyvern','Rosewood Hart','Ivory Sphinx','Astral Scorpion','Mistborn Qilin','Copperhide','Tide Leviathan','Crystal Owl','Storm Chimera','Lava Basilisk','Diamond Lion','Aurora Phoenix','Celestial Dragon'];
const tierGuardians=guardianNames.map((name,index)=>{
 const tier=index+7,id='guardian-t'+tier;
 const source=bossLootTables[['storm','crystal','sunspire'][index%3]];
 bossLootTables[id]={...source};
 return {name,id,tier};
});
const artworkIds=Object.keys(bossLootTables);
for(const t of Object.values(bossLootTables))for(const [k,m] of Object.entries(bossMatMul))if(t[k])t[k]=Math.max(1,Math.round(t[k]*m));
const encounters=[];
for(let tier=1;tier<=maxTier;tier++){
 const originals=tier===1?artworkIds.slice(0,4):[artworkIds[tier+2]];
 for(let slot=0;slot<5;slot++){
  const original=originals[slot];
  const art=original||artworkIds[(tier*5+slot*7)%artworkIds.length];
  const id=original||'trial-'+tier+'-'+(slot+1);
  if(!original)bossLootTables[id]={...bossLootTables[art]};
  encounters.push({id,art,tier,slot});
 }
}
// The guardian's own tier decides the gear (user 2026-12-27: at Lv. 850, T18, she hunted T15 guardians on purpose to collect a T15 set):
// a T15 guardian drops T15 pieces, whatever the hero's level. Before, every guardian rolled by the hero's level.
const bossGearTier=id=>encounters.find(e=>e.id===id)?.tier||1;
const bossGearLabel=id=>'T'+bossGearTier(id);
// A guardian drops `bossDropCount` pieces of one tier, each with a quality from `bossDropTable`, best first. With Auto
// devour on, the food (Blue, Purple, 1-Star Orange) goes straight to the Maw. `entry` is the best piece that stayed in the bag.
const bossSynEvery=15;
function bossLoot(save,id,random=Math.random){
 const table=bossLootTables[id];if(!table)return null;
 const eq=state(save);save.equipment=eq;const materials=Object.fromEntries(materialDefs.map(m=>[m.id,table[m.id]||0]));
 for(const m of materialDefs)eq.materials[m.id]+=materials[m.id];
 // One Synthesis Stone for every `bossSynEvery` guardians beaten (user 2026-12-10: "1 purple rhombus for 15 bosses in the dungeon").
 const wins=save.dungeonWins||0;if(wins>0&&wins%bossSynEvery===0){eq.materials.synthesis++;materials.synthesis++}
 if(typeof HunterPick!=='undefined')HunterPick.add(save);
 const tier=bossGearTier(id),entries=[];let converted=false;
 for(let i=0;i<bossDropCount;i++){
  const rank=bossDropRank(random(),bossDropsOf(id)),slot=table.slots[Math.min(table.slots.length-1,Math.max(0,Math.floor(random()*table.slots.length)))],drop=addDrop(save,tier,slot,rank);
  if(drop.converted){converted=true;materials.stone+=1}else entries.push(drop);
 }
 // with a full list a piece of this very haul may have fed the Maw to make room for a better one
 for(let i=entries.length-1;i>=0;i--)if(!eq.items.includes(entries[i])){entries.splice(i,1);converted=true}
 entries.sort((a,b)=>gearOrder(gearRank(b))-gearOrder(gearRank(a)));
 const rare=entries.filter(e=>gearRank(e)>=gearCraftFrom).map(e=>({kind:'gear',rank:gearRank(e)}));
 // a full gear list turns each new piece into one crystal (was 5 + 15 a win: the biggest crystal source in the sim)
 for(const [id,n] of bossBag)bagAdd(save,id,n);
 for(const r of bossRare){
  // a rare drop that belongs to a system the hero has not opened yet is skipped (a Lv. 10 hero got a Hallowed Weapon skin)
  const gate=r.kind==='item'&&rareGate(r.id);if(gate&&globalThis.Unlocks&&!globalThis.WOW_NO_GATE&&!globalThis.Unlocks.open(save,gate))continue;
  if(!(random()<r.chance*(r.kind==='item'&&globalThis.Advance?globalThis.Advance.dropMul(save,r.id):1)))continue;
  if(r.kind==='item'){bagAdd(save,r.id,1);rare.push(r)}
  else{const drop=addDrop(save,tier,table.slots[Math.floor(Math.random()*table.slots.length)],r.rank);if(!drop.converted){entries.unshift(drop);rare.push(r)}}
 }
 let devoured=0;
 if(save.autoDevour){const food=entries.filter(e=>gearFood(gearRank(e)));if(food.length){devoured=devourGear(save,food.map(e=>e.uid)).gained||0;for(const e of food)entries.splice(entries.indexOf(e),1)}}
 return {...materials,entry:entries[0]||null,entries,converted,devoured,rare,bag:bossBag};
}
function grant(save,type,won,score=0){const eq=state(save);save.equipment=eq;let stones=type==='dungeon'?(won?12:3):type==='defense'?(won?8:2):type==='spar'?(won?2:0):Math.min(7,Math.floor(score/180));eq.materials.stone+=stones;let shard=won&&(type==='dungeon'||type==='defense')?3:0;eq.materials.shard+=shard;if(won&&type==='dungeon'){eq.materials.essence+=2;eq.materials.gem+=1}return {stone:stones,shard,gem:won&&type==='dungeon'?1:0,essence:won&&type==='dungeon'?2:0}}
// ---- Bag ---------------------------------------------------------------------------------------------------------
// Things Reina carries besides equipment. Stacks live in the optional save field `bag` {id:n}; what is put away in
// the warehouse lives in `vault` {key:n} with keys "i:<item>" and "m:<material>". All numbers are placeholders.
const bagStackMax=99999,bagStarter={exp1:3,gold1:2,chest1:1,stam:1,petegg:1,petTreat:20,badgeOre:6};
const bagRarity={b:['Common','#58b7ff'],p:['Rare','#b784ff'],o:['Epic','#ffa94a'],r:['Legendary','#ff5d6c']};
// Typed gems and sigils (user photos 2026-12-07 of the reference's Ruby / Sapphire / two engravings): every piece has 4 gem
// sockets and 2 sigil sockets (field `sk`, 6 codes like 'R3' or ''); three of one level make the next. Placeholders.
const gemKinds=[
 {k:'R',name:'Ruby',sigil:false,slots:['bow','necklace','amulet','spiritguard','spiritluck'],lv1:{attack:29,penetration:7}},
 {k:'S',name:'Sapphire',sigil:false,slots:['crown','necklace','armor','leggings','boots','bracers'],lv1:{health:120,defense:7}},
 {k:'W',name:'Emberwyrm Sigil',sigil:true,slots:['bow','necklace','amulet','spiritguard','spiritluck'],lv1:{accuracy:.3,crit:.3,elementalAttack:12}},
 {k:'G',name:'Galeray Sigil',sigil:true,slots:['crown','armor','leggings','boots','bracers'],lv1:{dodge:.3,critResistance:.3,elementalDefense:12}}];
const gemRules={maxLv:8,grow:1.875,gemSockets:4,sockets:6,synth:3,synthGold:[0,500,1200,2500,5000,9000,15000,24000]};
const gemKind=k=>gemKinds.find(g=>g.k===k);
function gemParse(code){if(typeof code!=='string'||code.length<2)return null;const g=gemKind(code[0]),lv=Number(code.slice(1));return g&&Number.isInteger(lv)&&lv>=1&&lv<=gemRules.maxLv&&String(lv)===code.slice(1)?{g,lv}:null}
function gemStats(code){const p=gemParse(code),o={};if(!p)return o;for(const [k,v] of Object.entries(p.g.lv1))o[k]=percentKeys.has(k)?round(v*p.lv):Math.round(v*gemRules.grow**(p.lv-1));return o}
function gemFits(code,slot,n){const p=gemParse(code);return !!p&&p.g.slots.includes(slot)&&p.g.sigil===(n>=gemRules.gemSockets)}
const gemSlotNames=g=>g.slots.map(id=>slots.find(x=>x.id===id).name).join(', ');
const bagItems=[
 {id:'exp1',name:'Dew of Wisdom',kind:'Experience',rarity:'b',text:'A drop of morning wisdom. Gives a little EXP (more at higher levels).',give:{xp:150}},
 {id:'exp2',name:'Star of Wisdom',kind:'Experience',rarity:'p',text:'A fallen star of knowledge. Gives a lot of EXP (more at higher levels).',give:{xp:1500}},
 {id:'gold1',name:'Coin Pouch',kind:'Treasure',rarity:'b',text:'A small pouch of coins. Gives 500 gold.',give:{gold:500}},
 {id:'gold2',name:'Coin Coffer',kind:'Treasure',rarity:'o',text:'A coffer filled to the brim. Gives 5,000 gold.',give:{gold:5000}},
 {id:'chest1',name:'Oak Chest',kind:'Chest',rarity:'b',text:'Gold, enhancement crystals and one small surprise.',give:{gold:300,stone:3},pick:['exp1','gold1']},
 {id:'chest2',name:'Moon Chest',kind:'Chest',rarity:'p',text:'Gold, crystals, star shards, one Purple piece of equipment and a surprise.',give:{gold:800,stone:6,shard:2,gear:0,rank:1},pick:['exp1','wish','sealbag']},
 {id:'chest3',name:'Winged Chest',kind:'Chest',rarity:'r',text:'Gold, gems, forge essence, an Orange piece of the next tier, a Star of Wisdom and a rare surprise.',give:{gold:2000,gem:3,essence:5,gear:1,rank:2,item:{exp2:1}},pick:['petegg','wish','gembox']},
 {id:'gearbox',name:"Armourer's Crate",kind:'Chest',rarity:'o',text:'One Orange piece of equipment of the tier Reina can wear: crafting stock for 2-Star Red and finer.',give:{gear:0,rank:2}},
 {id:'expPot15',name:'1.5x EXP Potion',kind:'Potion',rarity:'b',art:true,text:'EXP x1.5 in the EXP Forest for 1 hour. Same strength adds an hour; another strength replaces it.',give:{expPot:1.5}},
 {id:'expPot2',name:'2x EXP Potion',kind:'Potion',rarity:'p',art:true,text:'EXP x2 in the EXP Forest for 1 hour. Same strength adds an hour; another strength replaces it.',give:{expPot:2}},
 {id:'expPot3',name:'3x EXP Potion',kind:'Potion',rarity:'r',art:true,text:'EXP x3 in the EXP Forest for 1 hour. Same strength adds an hour; another strength replaces it.',give:{expPot:3}},
 {id:'stam',name:'Sundrop',kind:'Energy',rarity:'b',art:true,text:'+24 boss energy, any time. Keeps as long as you like.',give:{stamina:1}},
 {id:'wish',name:'Wish Ticket',kind:'Ticket',rarity:'p',text:'One Meadow Call (or 200 Moon Pearls when used).',give:{pearls:200}},
 {id:'petegg',name:'Pet Egg',kind:'Pet',rarity:'o',pet:true,text:'Hatches into one random pet. A pet she already has becomes a spare copy.',give:{pet:1}},
 {id:'sealbag',name:'Seal Satchel',kind:'Pet',rarity:'p',pet:true,text:'Holds 50 talent seals for the Pet Talent room.',give:{seals:50}},
 {id:'shardbag',name:'Star Shard Pouch',kind:'Bundle',rarity:'p',text:'Holds 10 star shards.',give:{shard:10}},
 {id:'stonebag',name:'Crystal Bundle',kind:'Bundle',rarity:'b',text:'Holds 20 enhancement crystals.',give:{stone:20},art:true},
 {id:'gembox',name:'Jewel Box',kind:'Bundle',rarity:'o',text:'Holds 3 sky gems and one Lv.1 Ruby, Sapphire or sigil.',give:{gem:3},pick:['gemR1','gemS1','gemW1','gemG1'],art:true},
 {id:'essence',name:'Essence Vial',kind:'Bundle',rarity:'p',text:'Holds 5 forge essence.',give:{essence:5},art:true},
 // Forge materials (user photos 2026-11-27): set stones and awakening crystals. Own pictures `forge-<id>`, no `give`.
 {id:'setAurora',name:'Aurora Set Stone',kind:'Set Material',rarity:'p',mat:true,art:true,text:'Forges the Aurora Set onto a slot with T4 Orange (2★) or finer gear (Forge). The set stays with the slot.'},
 {id:'setStar',name:'Star Set Stone',kind:'Set Material',rarity:'o',mat:true,art:true,text:'With Aurora Set Stones it raises a slot from the Aurora Set to the Star Set (T7 and up).'},
 {id:'setMoon',name:'Moon Set Stone',kind:'Set Material',rarity:'o',mat:true,art:true,text:'Raises a slot from the Star Set to the Moon Set (T12 and up).'},
 {id:'setSun',name:'Sun Set Stone',kind:'Set Material',rarity:'r',mat:true,art:true,text:'With Moon Set Stones it raises a slot from the Moon Set to the Sun Set (T16 and up).'},
 {id:'awakenCore',name:'Awakening Crystal',kind:'Awaken Material',rarity:'o',mat:true,art:true,text:'Makes one piece of worn gear stronger (Forge, Awaken). It stays when you change the piece.'},
 {id:'evoOre',name:'Evolution Ore',kind:'Evolution Material',rarity:'p',mat:true,art:true,text:'Turns into Awakening Crystals.',gone:1},
 {id:'enchantScroll',name:'Enchant Scroll',kind:'Enchant Material',rarity:'o',mat:true,art:true,text:'Redraws a slot\'s unlocked enchant lines (Forge, Enchant). Each locked line costs one more scroll.'},
 {id:'petTreat',name:'Pet Treat',kind:'Pet Material',rarity:'p',mat:true,art:true,pet:true,text:'Feeds a pet in the Pets room: every level takes treats as well as gold. Every dungeon guardian brings one.'},
 {id:'badgeOre',name:'Badge Ore',kind:'Pet Material',rarity:'o',mat:true,art:true,pet:true,text:'Forges a pet\'s badge one rank higher (Pets room, Badge). Dungeon guardians drop it.'},
 {id:'rebirthStone',name:'Rebirth Stone',kind:'Pet Material',rarity:'r',mat:true,art:true,pet:true,text:'Rebirth: a pet at its level cap is reborn: +20 levels to its cap and +10% ATK, up to five times.'},
 {id:'ascendShard',name:'Ascension Shard',kind:'Tier-up Material',rarity:'o',mat:true,art:true,text:'Raises Orange (2★) or finer gear one tier; a T5 piece takes 5. Guardians, Contest and Owl’s Perchs.'},
 {id:'spiritEmber',name:'Spirit Ember',kind:'Pet Material',rarity:'o',mat:true,art:true,pet:true,text:'Evolves a pet (Pets room, Evolve). Dungeon guardians often bring one; the Scroll Nest sells a few a week.'},
 {id:'mythPlume',name:'Mythic Plume',kind:'Pet Material',rarity:'r',mat:true,art:true,pet:true,text:'For a pet\'s higher evolution stages (Starlit and Mythic). Dungeon guardians drop it now and then.'},
 {id:'dreamStone',name:'Dreamland Stone',kind:'Tier-up Material',rarity:'r',mat:true,art:true,text:'Makes Rainbow and Divine Rainbow gear in Gear Crafting. Daily Top-up rows from EUR 54.99; guardians, rarely.'},
 {id:'divineSpark',name:'Divine Spark',kind:'Deify Material',rarity:'r',mat:true,art:true,text:'Turns into Awakening Crystals.',gone:1},
 {id:'matMount',name:'Steed Charm',kind:'Companion Material',rarity:'p',mat:true,art:true,comp:'mount',text:'+10 Glow Points for your Mount (Companion room, Upgrade). From Material Dungeons.'},
 {id:'matElf',name:'Fairy Dew',kind:'Companion Material',rarity:'p',mat:true,art:true,comp:'elf',text:'+10 Glow Points for your Elf (Companion room, Upgrade). From Material Dungeons.'},
 {id:'matCloak',name:'Moonsilk Spool',kind:'Companion Material',rarity:'p',mat:true,art:true,comp:'cloak',text:'+10 Glow Points for your Cloak (Companion room, Upgrade). From Material Dungeons.'},
 {id:'matBack',name:'Wayfarer Buckle',kind:'Back Accessory Essence',rarity:'p',mat:true,art:true,comp:'back',text:'+20 tier points for a Back Accessory look (Companion room, Tier-up). From the Satchel Material Dungeon.'},
 {id:'matFootprint',name:'Starstep Pebble',kind:'Companion Material',rarity:'p',mat:true,art:true,comp:'footprint',text:'+10 Glow Points for your Footprint (Companion room, Upgrade). From Material Dungeons.'},
 {id:'matTail',name:'Plume Tuft',kind:'Companion Material',rarity:'p',mat:true,art:true,comp:'tail',text:'+10 Glow Points for your Tail (Companion room, Upgrade). From Material Dungeons.'},
 // Companion growth (src/compup.js): Tier-up stones, three charms with usage limits, Spirit Dust for companion gear.
 {id:'compStone',name:'Spirit Tierstone',kind:'Companion Tier-up',rarity:'o',mat:true,art:true,comp:'elf',text:'+20 tier points for a companion (Companion room, Tier-up). From the companions\' Material Dungeons.'},
 {id:'charmDust',name:'Stardust Charm',kind:'Companion Charm',rarity:'p',mat:true,art:true,comp:'elf',text:'ATK +5 for good on a companion; 2 a companion level. From the companions\' Material Dungeons.'},
 {id:'charmMist',name:'Mistveil Charm',kind:'Companion Charm',rarity:'p',mat:true,art:true,comp:'elf',text:'HP +50 for good on a companion; 2 a companion level. From the companions\' Material Dungeons.'},
 {id:'fruitWind',name:'Windbell Fruit',kind:'Mount Feed',rarity:'p',mat:true,art:true,comp:'mount',text:'HP +60 for good for the mount; 2 a mount level. From the Mount Material Dungeon.'},
 {id:'fruitDusk',name:'Duskglow Fruit',kind:'Mount Feed',rarity:'p',mat:true,art:true,comp:'mount',text:'DEF +3 for good for the mount; 2 a mount level. From the Mount Material Dungeon.'},
 {id:'fruitDrake',name:'Drakeblood Fruit',kind:'Mount Feed',rarity:'r',mat:true,art:true,comp:'mount',text:'HP +240, DEF +12, Mount Stats +1% for good; 2 a mount tier. Rare in the Mount Material Dungeon.'},
 {id:'backEssFine',name:'Fine Pack Essence',kind:'Back Accessory Essence',rarity:'o',mat:true,art:true,comp:'back',text:'+100 tier points for a Back Accessory look (Companion room, Tier-up). From the Satchel Material Dungeon.'},
 {id:'backEssAdv',name:'Grand Pack Essence',kind:'Back Accessory Essence',rarity:'r',mat:true,art:true,comp:'back',text:'+300 tier points for a Back Accessory look (Companion room, Tier-up). Rare in the Satchel Material Dungeon.'},
 {id:'backTome',name:'Pack Skill Tome',kind:'Back Accessory Skill Tome',rarity:'o',mat:true,art:true,comp:'back',text:'Raises the first Special Skill of a Back Accessory look. From Star Rites (Celestial Bloom).'},
 {id:'backTomePlus',name:'Grand Pack Skill Tome',kind:'Back Accessory Skill Tome',rarity:'r',mat:true,art:true,comp:'back',text:'Raises the bonus Special Skills of a Back Accessory look. From Star Rites (Celestial Bloom).'},
 {id:'backSunwatch',name:'Sunwatch Halo',kind:'Back Accessory Skin · MR',rarity:'r',mat:true,art:true,comp:'back',text:'First one activates the MR back look Sunwatch Halo; each more lights a star (max 10). Star Rites only.'},
 {id:'backRose',name:'Rosethorn Reliquary',kind:'Back Accessory Skin · MR',rarity:'r',mat:true,art:true,comp:'back',text:'First one activates the MR back look Rosethorn Reliquary; each more lights a star (max 10). Star Rites only.'},
 {id:'cloakDream',name:'Dreamweave Veil',kind:'Cloak Skin · MR',rarity:'r',mat:true,art:true,comp:'cloak',text:'First one activates the MR cloak Dreamweave Veil; each more lights a star (max 10). Star Rites only.'},
 {id:'clawTide',name:'Tidefang Clawmark',kind:'Footprint Feed',rarity:'p',mat:true,art:true,comp:'footprint',text:'ELEM. ATK +3 for good for the footprint; 2 a footprint level. From the Starstep Material Dungeon.'},
 {id:'clawDune',name:'Dunefang Clawmark',kind:'Footprint Feed',rarity:'p',mat:true,art:true,comp:'footprint',text:'ELEM. DEF +3 for good for the footprint; 2 a footprint level. From the Starstep Material Dungeon.'},
 {id:'clawSun',name:'Sunfang Clawmark',kind:'Footprint Feed',rarity:'r',mat:true,art:true,comp:'footprint',text:'ELEM. ATK / DEF +6, Footprint Stats +2% for good; 2 a footprint tier. Rare in the Starstep dungeon.'},
 {id:'capeRime',name:'Rimefrost Mantlet',kind:'Cloak Feed',rarity:'p',mat:true,art:true,comp:'cloak',text:'ELEM. ATK +3 for good for the cloak; 2 a cloak level. From the Cloak Material Dungeon.'},
 {id:'capeTide',name:'Tidewhisper Mantlet',kind:'Cloak Feed',rarity:'p',mat:true,art:true,comp:'cloak',text:'ELEM. DEF +3 for good for the cloak; 2 a cloak level. From the Cloak Material Dungeon.'},
 {id:'capeSeer',name:"Seer's Mantlet",kind:'Cloak Feed',rarity:'r',mat:true,art:true,comp:'cloak',text:'ELEM. ATK / DEF +6, Cloak Stats +2% for good; 2 a cloak tier. Rare in the Cloak Material Dungeon.'},
 {id:'charmSun',name:'Sunblessed Charm',kind:'Companion Charm',rarity:'r',mat:true,art:true,comp:'elf',text:'ATK +20, HP +200 and +1% companion stats for good; 2 a companion tier. Rare in companion dungeons.'},
 {id:'compGearStone',name:'Gear Ascension Gem',kind:'Companion Gear Tier-up',rarity:'r',mat:true,art:true,comp:'elf',text:'Advances Red companion gear one tier (tier N takes N gems). Companion dungeons; smelting Red gear.'},
 {id:'hoardCoffer',name:'Hoard Coffer',kind:'Chest',rarity:'r',art:true,text:'A Dragon Hoard treasure: one 3-Star Red piece of equipment of the tier Reina can wear.',give:{gear:0,rank:4}},
 {id:'shadeSoul',name:'Shade Soul',kind:'Hoard Treasure',rarity:'r',art:true,text:'A Dragon Hoard treasure. Use it: ATK +120 and Accuracy +0.6% for good (up to 20 souls).',give:{hoard:'soul'}},
 {id:'sparrowFeather',name:'Violet Sparrow Feather',kind:'Hoard Treasure',rarity:'r',art:true,text:'A Dragon Hoard treasure. Use it: HP +1,200 and Dodge +0.4% for good (up to 20 feathers).',give:{hoard:'feather'}},
 {id:'compFire',name:'Spirit Firestone',kind:'Companion Gear Refinement',rarity:'r',mat:true,art:true,comp:'elf',text:'Kindles Red companion gear: level N takes N firestones. Rare in harder companion dungeons.'},
 {id:'compDust',name:'Spirit Dust',kind:'Companion Gear Material',rarity:'p',mat:true,art:true,comp:'elf',text:'Enhances companion gear (Companion room, Equip). Smelting spare companion gear gives it.'},
 {id:'wingPlume',name:'Wing Plume',kind:'Wings Essence',rarity:'p',mat:true,art:true,wroom:true,text:'+10 Glow Points for the Wings room level; also raises owned wings in Wing Ascension. Skyplume Spire.'},
 // Starforge room (2026-12-06, src/soulforge.js): essence, three souls with lasting stats, the copies of the five relic looks.
 {id:'sfEssence',name:'Starforge Essence',kind:'Starforge Level-up',rarity:'p',mat:true,art:true,sroom:true,text:'+10 Glow Points for the Starforge level. From Starforge Hall (Material).'},
 {id:'soulKnight',name:'Valiant Knight Soul',kind:'Starforge Soul',rarity:'o',mat:true,art:true,sroom:true,text:'ATK +3 for good in the Starforge room; limit 12 a Starforge level. From Starforge Hall.'},
 {id:'soulShade',name:'Shade Stalker Soul',kind:'Starforge Soul',rarity:'o',mat:true,art:true,sroom:true,text:'Accuracy +0.03% for good in the Starforge room; limit 4 a Starforge level. From Starforge Hall.'},
 {id:'soulHoly',name:'Sacred Blade Soul',kind:'Starforge Soul',rarity:'r',mat:true,art:true,sroom:true,text:'ATK +6, Accuracy +0.06%, Starforge Stats +0.2% for good; 1 a Starforge level. Rare in Starforge Hall.'},
 {id:'agBreak',name:'Barrier Breakthrough Stone',kind:'Aegis Breakthrough Material',rarity:'o',mat:true,art:true,aroom:true,text:'Aegis breakthrough after every 4th tier; needs tier / 4 stones. From Aegis Bastion and the Sky Cup.'},
 {id:'agEssence',name:'Aegis Essence',kind:'Aegis Material',rarity:'p',mat:true,art:true,aroom:true,text:'+10 Glow Points for the Aegis; counts for the Sky Cup. From Aegis Bastion (Material).'},
 {id:'agSun',name:'Sunward Elixir',kind:'Aegis Stats Elixir',rarity:'o',mat:true,art:true,aroom:true,text:'Use in the Aegis room: Shield HP +50 each, for good. The higher the Aegis tier, the higher the usage limit.'},
 {id:'agDual',name:'Twilight Elixir',kind:'Aegis Stats Elixir',rarity:'r',mat:true,art:true,aroom:true,text:'Shield HP +50, DEF +1.2, Shield HP Bonus +0.1% for good (Aegis room). Limit rises with the Aegis tier.'},
 {id:'agMoon',name:'Moonward Elixir',kind:'Aegis Stats Elixir',rarity:'o',mat:true,art:true,aroom:true,text:'Use in the Aegis room: DEF +1.2 each, for good. The higher the Aegis tier, the higher the usage limit.'},
 {id:'agGlacier',name:'Glacier Ward',kind:'Aegis Skin · SSR',rarity:'o',mat:true,art:true,aroom:true,text:'Unlocks the SSR shield Glacier Ward; each copy adds a star (max 20). Guardians, Aegis Bastion.'},
 {id:'agRose',name:'Rosethorn Bulwark',kind:'Aegis Skin · SSR',rarity:'o',mat:true,art:true,aroom:true,text:'Unlocks the SSR shield Rosethorn Bulwark; each copy adds a star. Guardians, Aegis Bastion.'},
 {id:'agSunlion',name:'Sunlion Aegis',kind:'Aegis Skin · UR',rarity:'r',mat:true,art:true,aroom:true,text:'Unlocks the UR shield Sunlion Aegis; copies add stars. Star Rites (Starfall Vault), Sky Cup No.1.'},
 {id:'agWildhorn',name:'Wildhorn Totem',kind:'Aegis Skin · UR',rarity:'r',mat:true,art:true,aroom:true,text:'Unlocks the UR shield Wildhorn Totem; copies add stars. Star Rites (Celestial Bloom), Sky Cup No.1.'},
 {id:'agArcforge',name:'Arcforged Bastion',kind:'Aegis Skin · MR',rarity:'r',mat:true,art:true,aroom:true,text:'Unlocks the MR shield Arcforged Bastion; copies add stars. Star Rites only (Starfall Vault).'},
 {id:'agSeraph',name:'Seraphwing Aegis',kind:'Aegis Skin · MR',rarity:'r',mat:true,art:true,aroom:true,text:'Unlocks the MR shield Seraphwing Aegis; copies add stars. Star Rites only (Moonwell Rite).'},
 {id:'agDragon',name:'Dragonflame Rampart',kind:'Aegis Skin · MR',rarity:'r',mat:true,art:true,aroom:true,text:'Unlocks the MR shield Dragonflame Rampart; copies add stars. Star Rites only (Dragon Hoard).'},
 {id:'agTome1',name:'Basic Barrier Tome',kind:'Barrier Skill Book',rarity:'b',mat:true,art:true,aroom:true,text:'Raises a Basic Shield Skill (Aegis room, Skill). Star Rites (Starfall Vault) and the daily Sky Cup.'},
 {id:'agTome2',name:'Intermediate Barrier Tome',kind:'Barrier Skill Book',rarity:'p',mat:true,art:true,aroom:true,text:'Raises an Intermediate Shield Skill (Aegis room, Skill button). Star Rites: Starfall Vault, Celestial Bloom.'},
 {id:'agTome3',name:'Advanced Barrier Tome',kind:'Barrier Skill Book',rarity:'o',mat:true,art:true,aroom:true,text:'Raises an Advanced Shield Skill (Aegis room, Skill button). Star Rites: Starfall Vault, Celestial Bloom.'},
 {id:'agTome4',name:'Supreme Barrier Tome',kind:'Barrier Skill Book',rarity:'r',mat:true,art:true,aroom:true,text:'Raises a Grand Shield Skill (Aegis room, Skill button). Star Rites only.'},
 {id:'huntKey',name:'Treasure Key',kind:'Key',rarity:'p',mat:true,art:true,hunt:'gear',text:'An exquisite key that opens the Gear Hunt (Hunt Hall): one key = one draw of equipment and gear materials.'},
 {id:'supremeKey',name:'Royal Key',kind:'Key',rarity:'o',mat:true,art:true,hunt:'supreme',text:'One draw in the Royal Hunt (Hunt Hall), where the 5-Star Pink weapon waits.'},
 {id:'keyPack',name:'Hunt Key Selectable Pack',kind:'Selectable Chest',rarity:'o',mat:true,art:true,keypick:true,text:'Pick a Treasure Key (Gear Hunt) or a Royal Key (Royal Hunt). A Sky Cup reward.'},
 {id:'superTicket',name:'Grand Sweep Ticket',kind:'Ticket',rarity:'o',mat:true,art:true,sweep:true,text:'One free x2 sweep of every material dungeon at its best 3-star level; attempts stay. The last chest of the Day Plan gives one.'},
 {id:'agAbyss',name:'Abyssal Carapace',kind:'Aegis Skin · UR',rarity:'r',mat:true,art:true,aroom:true,text:'Unlocks the UR shield Abyssal Carapace; copies add stars. Star Rites (Celestial Bloom), Sky Cup No.1.'},
 {id:'paEssence',name:'Pawlight Essence',kind:'Pawlight Material',rarity:'p',mat:true,art:true,aura:true,text:'+10 Glow Points for the Pawlight. From Aura Sanctum (Material).'},
 {id:'paOcean',name:'Ocean Ring Spirit',kind:'Pawlight Spirit',rarity:'o',mat:true,art:true,aura:true,text:'ARP +3 for good in the Pawlight room; limit 10 a Pawlight level. From Aura Sanctum.'},
 {id:'paHoly',name:'Holy Ring Spirit',kind:'Pawlight Spirit',rarity:'r',mat:true,art:true,aura:true,text:'ARP +6, DEF +6, Pawlight Bonus +2% for good; limit 1 per 10 Pawlight levels. Aura Sanctum, now and then.'},
 {id:'paMeteor',name:'Meteor Ring Spirit',kind:'Pawlight Spirit',rarity:'o',mat:true,art:true,aura:true,text:'DEF +3 for good in the Pawlight room; limit 10 a Pawlight level. From Aura Sanctum.'},
 {id:'paStarglint',name:'Starglint Ring',kind:'Pawlight Skin · SSR',rarity:'o',mat:true,art:true,aura:true,text:'Unlocks the SSR pawlight Starglint Ring; each copy adds a star (max 10), Pawlight Bonus +5%. Aura Sanctum.'},
 {id:'paRosebloom',name:'Rosebloom Ring',kind:'Pawlight Skin · SSR',rarity:'o',mat:true,art:true,aura:true,text:'Unlocks the SSR pawlight Rosebloom Ring; each copy adds a star (max 10), Pawlight Bonus +5%. Aura Sanctum.'},
 {id:'paChrono',name:'Chronoweave Sigil',kind:'Pawlight Skin · UR',rarity:'r',mat:true,art:true,aura:true,text:'Unlocks the UR pawlight Chronoweave Sigil; each copy adds a star (max 10) with its stats again. Star Rites only.'},
 {id:'paSunflare',name:'Sunflare Sigil',kind:'Pawlight Skin · UR',rarity:'r',mat:true,art:true,aura:true,text:'Unlocks the UR pawlight Sunflare Sigil; each copy adds a star (max 10) with its stats again. Star Rites only.'},
 {id:'paAstral',name:'Astral Bloom Sigil',kind:'Pawlight Skin · UR',rarity:'r',mat:true,art:true,aura:true,text:'Unlocks the UR pawlight Astral Bloom Sigil; each copy adds a star (max 10), stats again. Star Rites only.'},
 {id:'paTide',name:'Tidecloud Sigil',kind:'Pawlight Skin · UR',rarity:'r',mat:true,art:true,aura:true,text:'Unlocks the UR pawlight Tidecloud Sigil; each copy adds a star (max 10) with its stats again. Star Rites only.'},
 {id:'paPhoenix',name:'Phoenix Sigil',kind:'Pawlight Skin · UR',rarity:'r',mat:true,art:true,aura:true,text:'Unlocks the UR pawlight Phoenix Sigil; each copy adds a star (max 10) with its stats again. Star Rites only.'},
 {id:'paAbyss',name:'Abyss Wyrm Sigil',kind:'Pawlight Skin · UR',rarity:'r',mat:true,art:true,aura:true,text:'Unlocks the UR pawlight Abyss Wyrm Sigil; each copy adds a star (max 10) with its stats again. Star Rites only.'},
 {id:'rxEssence',name:'Luminous Essence',kind:'Sunring Material',rarity:'p',mat:true,art:true,rad:true,text:'+10 Glow Points for the Sunring. From Radiant Spire (Material).'},
 {id:'rxFallen',name:'Fallen Star Inscription',kind:'Sunring Inscription',rarity:'o',mat:true,art:true,rad:true,text:'HP +60 for good in the Sunring room; limit 10 a Sunring level. From Radiant Spire.'},
 {id:'rxHoly',name:'Holy Star Inscription',kind:'Sunring Inscription',rarity:'r',mat:true,art:true,rad:true,text:'HP +120, DEF +6, Sunring Bonus +2% for good; limit 1 per 10 levels. Radiant Spire, now and then.'},
 {id:'rxWaken',name:'Waken Star Inscription',kind:'Sunring Inscription',rarity:'o',mat:true,art:true,rad:true,text:'DEF +3 for good in the Sunring room; limit 10 a Sunring level. From Radiant Spire.'},
 {id:'rxLotus',name:'Lotus Heart',kind:'Sunring Skin · SSR',rarity:'o',mat:true,art:true,rad:true,text:'Unlocks the SSR sunring Lotus Heart; each copy adds a star (max 20). Radiant Spire, guardians.'},
 {id:'rxAzure',name:'Azure Whirl',kind:'Sunring Skin · SSR',rarity:'o',mat:true,art:true,rad:true,text:'Unlocks the SSR sunring Azure Whirl; each copy adds a star (max 20). Radiant Spire, guardians.'},
 {id:'rxAurora',name:'Aurora Crown',kind:'Sunring Skin · UR',rarity:'r',mat:true,art:true,rad:true,text:'Unlocks the UR sunring Aurora Crown; each copy adds a star (max 20). Star Rites only.'},
 {id:'rxEmber',name:'Sunforge Star',kind:'Sunring Skin · UR',rarity:'r',mat:true,art:true,rad:true,text:'Unlocks the UR sunring Sunforge Star; each copy adds a star (max 20). Star Rites only.'},
 {id:'rxMoonveil',name:'Moonveil Rune',kind:'Sunring Skin · UR',rarity:'r',mat:true,art:true,rad:true,text:'Unlocks the UR sunring Moonveil Rune; each copy adds a star (max 20). Star Rites only.'},
 {id:'rxSeraph',name:'Seraph Halo',kind:'Sunring Skin · MR',rarity:'r',mat:true,art:true,rad:true,text:'Unlocks the MR sunring Seraph Halo; each copy adds a star (max 20). Star Rites only.'},
 {id:'rxEclipse',name:'Eclipse Corona',kind:'Sunring Skin · UR',rarity:'r',mat:true,art:true,rad:true,text:'Unlocks the UR sunring Eclipse Corona; each copy adds a star (max 20). Star Rites only.'},
 {id:'sdStone',name:'Dragon Ascension Stone',kind:'Spirit Dragon Material',rarity:'p',mat:true,art:true,droom:true,text:'+300 Glow Points for the Spirit Dragon\'s tier and stars. From Dragon\'s Lair (Material).'},
 {id:'sdVirid',name:'Virid Crystal',kind:'Spirit Dragon Crystal',rarity:'o',mat:true,art:true,droom:true,text:'ARP +3 for good in the Spirit Dragon room; limit 20 a dragon tier. From Dragon\'s Lair.'},
 {id:'sdOcean',name:'Tidal Crystal',kind:'Spirit Dragon Crystal',rarity:'o',mat:true,art:true,droom:true,text:'DEF +3 for good in the Spirit Dragon room; limit 20 a dragon tier. From Dragon\'s Lair.'},
 {id:'sdLotus',name:'Lotus Crystal',kind:'Spirit Dragon Crystal',rarity:'r',mat:true,art:true,droom:true,text:'ARP +6, DEF +6, Dragon Bonus +2% for good; limit 1 per 5 dragon tiers. Dragon\'s Lair, now and then.'},
 {id:'sdAmethyst',name:'Amethyst Blaze Dragon',kind:'Spirit Dragon Skin · UR',rarity:'r',mat:true,art:true,droom:true,text:'Unlocks the UR dragon Amethyst Blaze; each copy adds a star (max 10), Dragon Bonus +10%. Dragon\'s Lair.'},
 {id:'sdDawn',name:'Dawnlight Dragon',kind:'Spirit Dragon Skin · UR',rarity:'r',mat:true,art:true,droom:true,text:'Unlocks the UR dragon Dawnlight; each copy adds a star, Dragon Bonus +10%. Dragon\'s Lair, guardians.'},
 {id:'sdJade',name:'Jadecrown Dragon',kind:'Spirit Dragon Skin · SP',rarity:'r',mat:true,art:true,droom:true,text:'Unlocks the SP dragon Jadecrown: huge stats, ATK / HP Bonus; copies add stars. Wyrm’s Hoard, in Star Rites.'},
 {id:'sdNight',name:'Nightfire Dragon',kind:'Spirit Dragon Skin · SP',rarity:'r',mat:true,art:true,droom:true,text:'Unlocks the SP dragon Nightfire: huge stats, DMG / ATK Bonus; copies add stars. Star Rites (Dragon Hoard).'},
 {id:'hwEssence',name:'Hallowed Essence',kind:'Hallowed Weapon Material',rarity:'p',mat:true,art:true,hroom:true,text:'+10 Glow Points for the Hallowed Weapon. From Hallowed Grove (Material).'},
 {id:'hwSilver',name:'Silverleaf Emblem',kind:'Hallowed Weapon Emblem',rarity:'o',mat:true,art:true,hroom:true,text:'Crit Rate +0.02% for good (Hallowed Weapon room). Limit rises with the weapon\'s level.'},
 {id:'hwSeraph',name:'Seraph Emblem',kind:'Hallowed Weapon Emblem',rarity:'r',mat:true,art:true,hroom:true,text:'Crit Rate / Crit RES +0.04%, Hallowed Stats +0.2% for good. Limit = the weapon\'s level.'},
 {id:'hwMoon',name:'Moonveil Emblem',kind:'Hallowed Weapon Emblem',rarity:'o',mat:true,art:true,hroom:true,text:'Crit RES +0.02% for good (Hallowed Weapon room). Limit rises with the weapon\'s level.'},
 {id:'hwVerdant',name:'Verdant Absolution',kind:'Hallowed Weapon Skin · SSR',rarity:'o',mat:true,art:true,hroom:true,text:'Unlocks the SSR weapon Verdant Absolution; each copy adds a star. Guardians, Hallowed Grove.'},
 {id:'hwLily',name:'Frostlily Grace',kind:'Hallowed Weapon Skin · SSR',rarity:'o',mat:true,art:true,hroom:true,text:'Unlocks the SSR weapon Frostlily Grace; each copy adds a star. Guardians, Hallowed Grove.'},
 {id:'hwTide',name:'Tidecall',kind:'Hallowed Weapon Skin · SSR',rarity:'o',mat:true,art:true,hroom:true,text:'Unlocks the SSR weapon Tidecall in your class\'s form; copies add stars (max 20). Guardians, Hallowed Grove.'},
 {id:'hwSunpetal',name:'Sunpetal',kind:'Hallowed Weapon Skin · SSR',rarity:'o',mat:true,art:true,hroom:true,text:'Unlocks the SSR weapon Sunpetal in your class\'s form; copies add stars (max 20). Guardians, Hallowed Grove.'},
 {id:'hwMagma',name:'Magmaspire',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Magmaspire; copies add stars. Star Rites only (Moonwell Rite).'},
 {id:'hwVoid',name:'Voidchain',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Voidchain; copies add stars. Star Rites only (Starfall Vault).'},
 {id:'hwCinder',name:'Cinderbark',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Cinderbark; copies add stars. Star Rites only (Dragon Hoard).'},
 {id:'hwStarlace',name:'Starlace',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Starlace in your class\'s form; copies add stars. Star Rites only (Moonwell Rite).'},
 {id:'hwComet',name:'Cometshard',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Cometshard in your class\'s form; copies add stars. Star Rites only (Starfall Vault).'},
 {id:'hwWyrm',name:'Wyrmfang',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Wyrmfang in your class\'s form; copies add stars. Star Rites only (Dragon Hoard).'},
 {id:'hwPrism',name:'Prismheart',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Prismheart in your class\'s form; copies add stars. Star Rites only (Celestial Bloom).'},
 {id:'hwBloom',name:'Petalstorm',kind:'Hallowed Weapon Skin · UR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the UR weapon Petalstorm in your class\'s form; copies add stars. Star Rites only (Celestial Bloom).'},
 {id:'hwDawn',name:'Aurelian Dawn',kind:'Hallowed Weapon Skin · MR',rarity:'r',mat:true,art:true,hroom:true,text:'Unlocks the MR Aurelian Dawn, the grandest Hallowed Weapon: All Stats Bonus. Star Rites, rare.'},
 {id:'sfKey',name:'Duskwing Key',kind:'Starforge Skin · SSR',rarity:'o',mat:true,art:true,sroom:true,text:'Unlocks the SSR relic Duskwing Key; each copy adds a star (max 10). Guardians, Starforge Hall.'},
 {id:'sfTome',name:'Verdant Psalm',kind:'Starforge Skin · SSR',rarity:'o',mat:true,art:true,sroom:true,text:'Unlocks the SSR relic Verdant Psalm; each copy adds a star (max 10). Guardians, Starforge Hall.'},
 {id:'sfScepter',name:'Moonlit Scepter',kind:'Starforge Skin · UR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the UR relic Moonlit Scepter; copies add stars. Star Rites only (Moonwell, Starfall).'},
 {id:'sfLantern',name:'Phoenix Lantern',kind:'Starforge Skin · UR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the UR relic Phoenix Lantern; copies add stars. Star Rites only (Moonwell, Starfall).'},
 {id:'sfOrrery',name:'Celestial Orrery',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Celestial Orrery; copies add stars. Star Rites only (Starfall Vault).'},
 {id:'sfTwinblade',name:'Dragonfang Twinblade',kind:'Starforge Skin · UR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the UR relic Dragonfang Twinblade; copies add stars. Star Rites only (Moonwell, Starfall).'},
 {id:'sfRunewheel',name:'Starlit Rune Wheel',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Starlit Rune Wheel; copies add stars. Star Rites only (Starfall Vault).'},
 {id:'sfHarp',name:'Mistveil Harp',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Mistveil Harp; copies add stars. Star Rites only (Celestial Bloom).'},
 {id:'sfTalon',name:'Magma Talon',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Magma Talon; copies add stars. Star Rites only (Dragon Hoard).'},
 {id:'sfHelm',name:'Valkyrie Helm',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Valkyrie Helm; copies add stars. Star Rites only (Moonwell Rite).'},
 {id:'sfScythe',name:'Gloomreaper Scythe',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Gloomreaper Scythe; copies add stars. Star Rites only (Moonwell Rite).'},
 {id:'sfScales',name:'Celestial Scales',kind:'Starforge Skin · MR',rarity:'r',mat:true,art:true,sroom:true,text:'Unlocks the MR relic Celestial Scales; copies add stars. Star Rites only (Starfall Vault).'},
 // Wings room (2026-12-06, src/wingroom.js): three feathers with lasting stats and the copies of the two dungeon wings.
 {id:'featherHawk',name:'Skyhawk Feather',kind:'Wings Feather',rarity:'p',mat:true,art:true,wroom:true,text:'HP +60 for good in the Wings room; limit 12 a wings level. From Skyplume Spire.'},
 {id:'featherFinch',name:'Lilac Finch Feather',kind:'Wings Feather',rarity:'p',mat:true,art:true,wroom:true,text:'Dodge +0.03% for good in the Wings room; limit 4 a wings level. From Skyplume Spire.'},
 {id:'featherSun',name:'Sunphoenix Feather',kind:'Wings Feather',rarity:'r',mat:true,art:true,wroom:true,text:'HP +120, Dodge +0.06%, Wings Stats +0.2% for good; 1 a wings level. Rare in Skyplume Spire.'},
 {id:'wsDuskmoth',name:'Duskmoth Wings',kind:'Wings Skin · UR',rarity:'r',mat:true,art:true,wroom:true,text:'Unlocks the UR Duskmoth Wings; each copy adds a star (max 10). Guardians, Skyplume Spire.'},
 {id:'wsPolar',name:'Polar Plume Wings',kind:'Wings Skin · UR',rarity:'r',mat:true,art:true,wroom:true,text:'Unlocks the UR Polar Plume Wings; each copy adds a star (max 10). Guardians, Skyplume Spire.'},
 {id:'wingQuill',name:'Starlight Quill',kind:'Wing Material',rarity:'r',mat:true,art:true,wing:true,text:'Lights a star of owned wings in Wing Ascension (at Lv. 10, 20, 30, 40, 50). Rare in Skyplume Spire.'},
 // Relics (2026-12-02, src/relics.js): dust unlocks and stars relics; a Relic Chest holds dust and sometimes a relic copy.
 {id:'dragonPearl',name:'Dragon Pearl',kind:'Dragon Pearl',rarity:'r',mat:true,art:true,rite:true,text:'Light seven on the stone dragon (Dragon Hoard, Resonance) for a blessing. Dragon Hoard pulls and exchange.'},
 {id:'relicDust',name:'Relic Dust',kind:'Relic Material',rarity:'o',mat:true,art:true,relic:true,text:'Unlocks relics and lights their stars (Relics room). One from every guardian; Shadow Hunt and shops.'},
 {id:'relicChest',name:'Relic Chest',kind:'Chest',rarity:'r',art:true,relic:true,text:'15 Relic Dust and a 20% chance at a random relic copy: a new relic unlocks, an owned one gains a star.',give:{item:{relicDust:15},relic:true}},
 {id:'mindEssence',name:'Dreamlight Essence',kind:'Dreamlight Material',rarity:'p',mat:true,art:true,mind:true,text:'Raises the nine things of Dreamlight. Spare dream pieces turn into it.'},
 {id:'advSigil',name:'Ascent Sigil',kind:'Material',rarity:'p',art:true,mat:true,adv:true,text:'Lights the marks of Rank Advance (Phase 2). Guardians drop it; every rank-up gives more.'},
 {id:'mindChest',name:'Dream Reliquary',kind:'Chest',rarity:'o',art:true,mind:true,text:'Holds one of the nine things of Dreamlight, now and then a red one.',give:{mind:true}},
 // Ancient Titans (2026-12-02, src/titans.js): a key for the Tomb Chamber, a casket with one rune stone, the summon-slot card.
 {id:'titanKey',name:"Seeker's Compass",kind:'Tomb Searching Item',rarity:'p',mat:true,art:true,titan:'tomb',text:'Opens the lit chamber\'s chest in Tomb Searching (Ancient Titans). Guardians, Forgotten Realm, Stone Trader.'},
 {id:'titanTorch',name:'Ember Torch',kind:'Tomb Searching Item',rarity:'p',mat:true,art:true,titan:'tomb',text:'Lights the way to the Grand Hall in Tomb Searching instead of prisms. Stone Trader, Forgotten Realm.'},
 {id:'titanSeal',name:'Sealed Rune Casket',kind:'Chest',rarity:'o',art:true,titan:'shrine',text:'Holds one rune stone for the Ancient Titans: Purple 60%, Orange 35%, Red 5%.',give:{titan:true}},
 {id:'rosePouch',name:'Rose Shard Bundle',kind:'Chest',rarity:'p',art:true,titan:'shrine',text:'20 Rose Shards for synthesizing Moonlit and Sunlit Titan runes. Only from Star Rites.',give:{rose:20}},
 {id:'titanCard',name:'Titan Summon Card',kind:'Titan Material',rarity:'r',mat:true,art:true,titan:'slot',text:'Opens Titan summon slots: slot 2 takes 3, slot 3 takes 6. From the Forgotten Realm.'},
 // Ally Help (2026-12-05, src/allyhelp.js): the token of the Otter’s Shed, sent with the thank-you notes of helped allies.
 // Castle Defense event cards (2026-12-09): the Grove Ticket adds a rewarded run; the four cards help inside a run (limits per run).
 {id:'tdTicket',name:'Grove Ticket',kind:'Event',rarity:'o',mat:true,art:true,td:true,text:'Adds one rewarded run to Castle Defense (use it in the lobby with the + beside the chances).'},
 {id:'tdRecruit',name:'Recruit Card',kind:'Event',rarity:'p',mat:true,art:true,td:true,text:'Castle Defense: one more hero card in your hand (up to 3 a run).'},
 {id:'tdReshuffle',name:'Reshuffle Card',kind:'Event',rarity:'p',mat:true,art:true,td:true,text:'Castle Defense: deal a new hand of hero cards for free (up to 6 a run).'},
 {id:'tdInsight',name:'Insight Card',kind:'Event',rarity:'p',mat:true,art:true,td:true,text:'Castle Defense: refresh the skill choice for free (up to 6 a run).'},
 {id:'tdRally',name:'Rally Card',kind:'Event',rarity:'p',mat:true,art:true,td:true,text:'Castle Defense: mend 4 crystal health (up to 2 a run).'},
 {id:'helpBadge',name:'Help Badge',kind:'Token',rarity:'o',mat:true,art:true,help:true,text:'Spend in the Helper\'s Exchange. Allies you help send them with a thank-you note.'},
];
for(const g of gemKinds)for(let lv=1;lv<=gemRules.maxLv;lv++)bagItems.push({id:'gem'+g.k+lv,name:'Lv.'+lv+' '+g.name,kind:g.sigil?'Sigil':'Gem',rarity:'bbppoorr'[lv-1],mat:true,gem:g.k,lv,text:Object.entries(gemStats(g.k+lv)).map(([k,v])=>(labels[k]||k)+' +'+v+(percentKeys.has(k)?'%':'')).join(', ')+'. Fits '+{R:'weapon and jewelry',S:'helmet, necklace and armor pieces',W:'weapon and jewelry',G:'helmet and armor pieces'}[g.k]+'.'+(lv<gemRules.maxLv?' 3 make the next level.':'')});
// Shards of looks (2027-01-01, user's photo of "5 shards make the weapon"; she: yes): what used to drop as a whole, very rare copy now drops as pieces of it, `shardParts` of them make one copy. The odds are the old
// ones times the parts, so the pace is the same, only now it can be seen. Bag item `<copy>Sh` {shard: copy id, parts}; made in Synthesize or in the look's room (`shardTake`, `Shards` in synthhub.js).
const shardParts={SSR:8,UR:12},shardOf=c=>({...c,id:c.id+'Sh',name:c.name+' Shard',kind:'Shard',shard:c.id,parts:shardParts[/\bUR\b/.test(c.kind)?'UR':'SSR']});
function addShard(c){const x=shardOf(c),where=c.text.trim().split(/(?<=\.) /).pop();x.text=x.parts+' shards make one '+c.name+' (Synthesize). '+where;c.text=c.text.slice(0,c.text.length-where.length)+'Made of '+x.parts+' shards.';return x}
bagItems.push(...['wsDuskmoth','wsPolar','sfKey','sfTome','hwVerdant','hwLily','hwTide','hwSunpetal','sdAmethyst','sdDawn','paStarglint','paRosebloom','rxLotus','rxAzure','agGlacier','agRose'].map(id=>addShard(bagItems.find(i=>i.id===id))));
const bagItemById=Object.fromEntries(bagItems.map(i=>[i.id,i]));
// how many copies can be made now; take the shards, the copy goes into the bag
function shardReady(s,copy){const x=bagItemById[copy+'Sh'];return x?Math.floor(bagCount(s,x.id)/x.parts):0}
function shardTake(s,copy){if(shardReady(s,copy)<1)return false;bagTake(s,copy+'Sh',bagItemById[copy+'Sh'].parts);bagAdd(s,copy,1);return true}
// a look of a room (R) can be activated or gets a star now: copies in the bag and those its shards are enough for
function lookCan(R,s,m){const st=R.stars(s,m.id);if(st>=R.starMax)return false;return R.have(s,m.item)+shardReady(s,m.item)>=(R.need2?R.need2(m.id,st):R.ascNeed[st])}
// an expected number of drops: 1.44 = one for sure and a second one in 44% of the runs
const dropRoll=(v,rng)=>Math.floor(v)+(rng()<v%1?1:0);
const bagOf=s=>s.bag||{...bagStarter},vaultOf=s=>s.vault||{};
function bagCount(s,id){const n=bagOf(s)[id];return Number.isInteger(n)&&n>0?n:0}
function bagTake(s,id,n){if(!(n>0))return true;const bag=bagOf(s);if((bag[id]||0)<n)return false;bag[id]-=n;if(!bag[id])delete bag[id];s.bag=bag;if(typeof RankRush!=='undefined')try{RankRush.spend(s,id,n)}catch{}return true}
// Evolution Ore and Divine Spark went into the one crystal of Awaken (2027-01-01): whatever still brings them (old letters, lots) pays crystals
const bagGone={evoOre:['awakenCore',1],divineSpark:['awakenCore',5],mindFlame:['mindEssence',60],mindPrism:['mindEssence',80]};   // an old stone -> the one that took its place
function bagMerge(s){for(const [id,[to,k]] of Object.entries(bagGone)){if(s.bag?.[id]){const n=s.bag[id];delete s.bag[id];bagAdd(s,to,n*k)}const v=s.vault;if(v?.['i:'+id]){v['i:'+to]=Math.min(bagStackMax,(v['i:'+to]||0)+v['i:'+id]*k);delete v['i:'+id]}}return s}
function bagAdd(s,id,n=1){if(bagGone[id])[id,n]=[bagGone[id][0],n*bagGone[id][1]];if(!Object.hasOwn(bagItemById,id)||!(n>0))return 0;const bag=bagOf(s);bag[id]=Math.min(bagStackMax,(bag[id]||0)+Math.round(n));s.bag=bag;return bag[id]}
function bagStacks(s){const bag=bagOf(s);return bagItems.filter(i=>bag[i.id]>0).map(i=>({id:i.id,n:bag[i.id],item:i}))}
// Places taken in the bag: every stack and every piece of equipment that is not in the warehouse.
function vaultCount(s,key){const n=vaultOf(s)[key];return Number.isInteger(n)&&n>0?n:0}
function vaultKeyOk(key){return typeof key==='string'&&(key.startsWith('i:')?Object.hasOwn(bagItemById,key.slice(2)):key.startsWith('m:')&&materialDefs.some(m=>m.id===key.slice(2)))}
// Moves a whole stack between the bag and the warehouse.
function vaultMove(s,key,store){
 if(!vaultKeyOk(key))return false;
 const id=key.slice(2),vault={...vaultOf(s)},item=key[0]==='i',eq=state(s),bag=bagOf(s);
 const here=item?bag[id]||0:eq.materials[id]||0,there=vault[key]||0,n=store?here:there;
 if(!n)return false;
 if(store)vault[key]=there+n;else delete vault[key];
 if(item){if(store)delete bag[id];else bag[id]=Math.min(bagStackMax,here+n);s.bag=bag}
 else{eq.materials[id]=store?0:here+n;s.equipment=eq}
 s.vault=vault;return true;
}
function eggPet(s,rng){
 const roll=rng(),tier=roll<.04?'Super Rare':roll<.2?'Epic':roll<.55?'Rare':'Common',pool=familiars.filter(p=>p.rarity===tier),p=pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];
 const had=s.owned.includes(p.id);if(had)addPetSpare(s,p.id);else s.owned.push(p.id);
 return {kind:'pet',id:p.id,spare:had};
}
// Opens or drinks `count` of one stack. Returns what Reina gained, as a list the UI can show.
function useBagItem(s,id,count=1,rng=Math.random){
 const item=bagItemById[id],have=bagCount(s,id);count=Math.min(have,Math.max(1,Math.floor(count)));
 if(!item||!have)return {ok:false,error:'Nothing to use.'};
 if(item.mat)return {ok:false,error:'Used in the Forge.'};
 const eq=state(s),sum={},note=(key,n)=>{if(n)sum[key]=(sum[key]||0)+n},gains=[];let used=0;
 for(;used<count;used++){
  const g=item.give||{};
  if(g.stamina){const a=globalThis.WonderAdventure,day=a.dailyDungeon(s),back=Math.min(day.spent,a.ENERGY_BOSS),st=a.state(s);if(back)st.dungeonDay={...day,spent:day.spent-back};if(back<a.ENERGY_BOSS)st.energyExtra=(st.energyExtra||0)+a.ENERGY_BOSS-back;note('stamina',a.ENERGY_BOSS)}
  if(g.expPot){if(!globalThis.WonderProgress.potUse(s,g.expPot))break}
  if(g.xp)note('xp',globalThis.WonderProgress.award(s,g.xp));
  if(g.gold){s.gold+=g.gold;note('gold',g.gold)}
  if(g.tickets){s.pearls=(s.pearls||0)+Math.round(g.tickets/5);note('pearls',Math.round(g.tickets/5))}
  if(g.pearls){s.pearls=(s.pearls||0)+g.pearls;note('pearls',g.pearls)}
  if(g.seals){addSeals(s,g.seals);note('seals',g.seals)}
  for(const m of materialDefs)if(g[m.id]){eq.materials[m.id]+=g[m.id];s.equipment=eq;note('m:'+m.id,g[m.id])}
  if(g.gear!==undefined){const drop=addDrop(s,Math.min(maxTier,unlockedTier(s)+g.gear),null,g.rank||0);if(drop.converted)note('m:stone',5);else gains.push({kind:'gear',uid:drop.uid,template:drop.template})}
  if(g.pet)gains.push(eggPet(s,rng));
  for(const [other,n] of Object.entries(g.item||{})){bagAdd(s,other,n);note('i:'+other,n)}
  if(g.album&&typeof Album!=='undefined'){const r=Album.add(s,g.album);if(r)gains.push({kind:'album',id:g.album,fresh:r.fresh})}
  if(g.relic&&typeof Relics!=='undefined'){const c=Relics.chestRoll(s,rng);if(c)gains.push({kind:'relic',...c})}
  if(g.rose&&typeof Titans!=='undefined'){Titans.data(s).rs+=g.rose;note('rose',g.rose)}
  if(g.hoard&&typeof Rites!=='undefined'){if(!Rites.hoardUse(s,g.hoard))break;note('hoard:'+g.hoard,1)}
  if(g.mind&&typeof Mind!=='undefined'){const r=Mind.chestRoll(s,rng);gains.push({kind:'mind',s:r.p.s,q:r.p.q,t:r.p.t,sm:r.smelt||0})}
  if(g.titan&&typeof Titans!=='undefined'){const p=Titans.sealRoll(s,rng);if(p)gains.push({kind:'titan',k:p.k,q:p.q,t:p.t,sm:p.sm||0})}
  if(item.pick){const other=item.pick[Math.min(item.pick.length-1,Math.floor(rng()*item.pick.length))];bagAdd(s,other,1);note('i:'+other,1)}
 }
 if(!used)return {ok:false,error:item.give?.expPot?'Already 200 hours stored.':item.give?.hoard?'Already at the top: '+(typeof Rites!=='undefined'?Rites.hoardMax:20)+' used.':'Nothing to use.'};
 const bag=bagOf(s);if(bag[id]>used)bag[id]-=used;else delete bag[id];s.bag=bag;
 for(const [key,n] of Object.entries(sum))gains.unshift(key.startsWith('hoard:')?{kind:'hoard',id:key.slice(6),n}:key.startsWith('m:')?{kind:'material',id:key.slice(2),n}:key.startsWith('i:')?{kind:'item',id:key.slice(2),n}:{kind:key,n});
 return {ok:true,used,gains};
}
// ---- Devour: spare equipment feeds the Glimmer Maw; its level strengthens Reina ----------------------------------
const devourStep={attack:6,health:60,defense:5},devourMax=200;
function devourNeed(level){return 40+level*20}
function devourWorth(entry){const t=catalog[entry.template];return Math.round(10*t.tier+15*t.grade+8*gearOrder(gearRank(entry))+2*entry.enhance)}
function devourState(s){let into=Number.isSafeInteger(s.devour)?s.devour:0,level=0;const total=into;while(level<devourMax&&into>=devourNeed(level)){into-=devourNeed(level);level++}return {level,into,need:level>=devourMax?0:devourNeed(level),total}}
// every Maw level also ATK% / HP / DEF Bonus +devourPct (2026-12-13: the flat stats alone were ~0.5% of power at Maw Lv. 94)
const devourPct=.05;
function devourBonus(s){const level=devourState(s).level,p=Math.round(level*devourPct*100)/100;const o={attack:level*devourStep.attack,health:level*devourStep.health,defense:level*devourStep.defense};if(p){o.attackPercent=p;o.healthPercent=p;o.defensePercent=p}return o}
// Relic and finer pieces are never food.
function devourable(s){const eq=state(s);return eq.items.filter(e=>!e.stored&&!e.starter&&!equipped(eq,e.uid)&&(gearRank(e)<gearNoDevour||gearFood(gearRank(e))))}
// Feeds spare pieces to the Maw. Stars and gems on them come back as shards and gems, as with salvage.
function devourGear(s,uids){
 const eq=state(s),ok=new Set(devourable(s).map(e=>e.uid)),ids=[...new Set(uids)];
 if(!ids.length||!ids.every(id=>ok.has(id)))return {ok:false,error:'Only spare equipment from the bag can be devoured.'};
 const before=devourState(s);let gained=0;
 for(const e of eq.items.filter(e=>ids.includes(e.uid))){gained+=devourWorth(e);eq.materials.shard+=e.stars;eq.materials.gem+=e.gems}
 if(typeof Patron!=='undefined')gained=Math.round(gained*(1+Patron.perk(s,'devour')/100));
 eq.items=eq.items.filter(e=>!ids.includes(e.uid));s.equipment=eq;s.devour=before.total+gained;
 return {ok:true,gained,levels:devourState(s).level-before.level};
}
function validBag(s){
 const counts=(o,ok)=>o===undefined||!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,n])=>ok(k)&&Number.isInteger(n)&&n>0&&n<=1e9);
 return counts(s.bag,k=>Object.hasOwn(bagItemById,k))&&counts(s.vault,vaultKeyOk)&&(s.devour===undefined||Number.isSafeInteger(s.devour)&&s.devour>=0&&s.devour<=1e12)&&(s.autoDevour===undefined||typeof s.autoDevour==='boolean');
}
// ---- Summon --------------------------------------------------------------------------------------------------------
// Two wells. Basic: a Wish Ticket from the bag or Moon Pearls (wishes retired 2026-12-14). Advanced: a Star Orb or prisms (save.scales); it has a
// Summon Level and two guarantees. Rare and finer pets also leave Spirit Marks, the money of the Moth’s Attic. The
// Festival pays Star Orbs and tokens for Basic summons made today; tokens open the month's milestones.
// Optional save field `summon`; every number here is a placeholder.
const summonWells={
 // Basic = little things for pets, many of them, and now and then shards of a simple pet (user 2026-12-31: "Advanced is the pet summon, Basic just some materials"); goods: [bag item, how many, chance].
 basic:{name:'Meadow Call',unit:200,goods:[['petTreat',3,.24],['badgeOre',1,.12],['gold1',1,.09],['spiritEmber',1,.07],['sealbag',1,.05],['rebirthStone',1,.03]],odds:[['Common',.21],['Rare',.14],['Epic',.04],['Super Rare',.01]]},
 advanced:{name:'Starlight Call',unit:32,odds:[['Rare',.5],['Epic',.38],['Super Rare',.12]]},
 featured:{name:'Guest of the Week',unit:32,odds:[['Rare',.5],['Epic',.38],['Super Rare',.12]]}
};
const summonPity={epic:10,top:40},summonLevelStep=10,summonLevelMax=20,summonDupGold=100;
const markKinds=[['Rare','r','Rare Mark'],['Epic','e','Epic Mark'],['Super Rare','s','Royal Mark']],markKey=Object.fromEntries(markKinds.map(([rarity,key])=>[rarity,key]));
const markPrice=20,markLimit=3,markNeed={Rare:1,Epic:5,'Super Rare':10};
// Spare marks (pets are capped at markLimit a week) trade for Star Orbs of the Advanced well (economy map 2026-11-27).
const markOrbRate={r:10,e:4,s:2};
function markToOrb(s,key,now=Date.now()){const rate=markOrbRate[key];if(!rate)return false;const v=summonState(s,now);if((v.marks[key]||0)<rate)return false;v.marks[key]-=rate;v.orbs=(v.orbs||0)+1;s.summon=v;return true}
const galaQuests=[10,20,30,40,50,60,70,80].map((need,i)=>({need,orbs:[1,1,2,2,2,2,2,3][i],tokens:i<6?5:10}));
const galaMilestones=[{at:20,item:'petegg',n:1},{at:45,item:'sealbag',n:2},{at:80,pet:'Epic'},{at:120,item:'chest3',n:1},{at:180,pet:'Super Rare'}];
const utcDay=now=>new Date(now).toISOString().slice(0,10);
function utcWeek(now){const d=new Date(now);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return utcDay(d)}   // Monday
// Guest of the Week (2026-12-02): one Super Rare familiar a UTC week (Monday 00:00 from `featRules.anchor`), in the fixed
// order of `featPool`. Draws cost like Advanced (a Star Orb or prisms); `share` of the Super Rare results are the featured
// pet. Every draw adds a spark point; at `spark` points she may take a whole `petShardNeed` of its shards once a week.
// Optional `summon.feat {week, pts, took}`; points reset with the week. Placeholders.
const featRules=Object.freeze({anchor:Date.UTC(2026,10,30),share:.5,spark:80}),weekMs=7*864e5;
const featPool=familiars.filter(p=>p.rarity==='Super Rare').map(p=>p.id);
function featIndex(now){return Math.floor((now-featRules.anchor)/weekMs)}
function featPet(now=Date.now(),ahead=0){const n=featPool.length;return featPool[((featIndex(now)+ahead)%n+n)%n]}
function featEnds(now=Date.now()){return featRules.anchor+(featIndex(now)+1)*weekMs}
function galaEnds(now){const d=new Date(now);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)}
// The record as of `now`: the shop restocks on Monday, quests reset at 00:00 UTC, the Festival season is a month.
function summonState(s,now=Date.now()){
 const v=s.summon||{},day=utcDay(now),week=utcWeek(now),season=day.slice(0,7),g=v.gala||{},fresh=g.season===season,today=fresh&&g.day===day;
 return {adv:v.adv||0,pityE:v.pityE||0,pityS:v.pityS||0,orbs:v.orbs||0,marks:{r:0,e:0,s:0,...v.marks},
  shop:v.shop?.week===week?{week,bought:{...v.shop.bought}}:{week,bought:{}},
  gala:{season,day,basic:today?g.basic:0,claimed:today?[...g.claimed]:[],tokens:fresh?g.tokens:0,got:fresh?[...g.got]:[]},
  feat:v.feat?.week===week?{week,pts:v.feat.pts,took:!!v.feat.took}:{week,pts:0,took:false}};
}
function summonLevel(s){const adv=s.summon?.adv||0,level=Math.min(summonLevelMax,1+Math.floor(adv/summonLevelStep));return {level,into:level>=summonLevelMax?summonLevelStep:adv%summonLevelStep,need:summonLevelStep,max:level>=summonLevelMax}}
// What a draw would be paid with: tickets or orbs first, then the currency. null when she cannot afford it.
function summonPay(s,kind,count){
 const well=summonWells[kind];if(!well||![1,10].includes(count))return null;
 if(kind==='basic')return bagCount(s,'wish')>=count?{item:'wish',n:count}:(s.pearls||0)>=count*well.unit?{pearls:count*well.unit}:null;
 return (s.summon?.orbs||0)>=count?{orbs:count}:s.scales>=count*well.unit?{scales:count*well.unit}:null;
}
// Pet shards (user: "shards, 50 of them = a pet, come from Pet Summon"): a draw gives shards of ONE pet
// (`summonShardN` by rarity, the Super Rare guarantee a whole `petShardNeed`). 50 shards of a pet she lacks unlock it;
// shards of a pet she has raise its stars (`petStarShards`). A spare copy counts as 50 shards for stars.
const petShardNeed=50,summonShardN=Object.freeze({Common:25,Rare:20,Epic:15,'Super Rare':10}),petStarShards=Object.freeze([50,100,150,200,250,300]),PET_STAR_PCT=.1;
function petShards(s,id){const n=s.petShards?.[id];return Number.isInteger(n)&&n>0?n:0}
function addPetShards(s,id,n){
 if(!Object.hasOwn(familiarById,id)||!(n>0))return false;
 let have=petShards(s,id)+n,isNew=false;
 if(!s.owned.includes(id)&&have>=petShardNeed){s.owned.push(id);have-=petShardNeed;isNew=true}
 if(have)(s.petShards??={})[id]=have;else if(s.petShards)delete s.petShards[id];
 return isNew;
}
// Shards a star-up can use: her shards of the pet plus 50 for every spare copy.
function petStarFund(s,id){return petShards(s,id)+petSpares(s,id)*petShardNeed}
function petStarCost(s,id){const st=s.petStars?.[id]||0;return st>=petStarShards.length?null:petStarShards[st]}
function starFamiliar(s,id){
 if(familiarById[id]?.rarity==='Mythic')return false;   // Mythic stars only from their packs (mrpets.js)
 const cost=petStarCost(s,id);if(!familiarById[id]||!s.owned.includes(id)||cost===null||petStarFund(s,id)<cost)return false;
 let left=petShards(s,id)-cost;
 while(left<0){const sp=petSpares(s,id)-1;if(sp)s.petSpares[id]=sp;else delete s.petSpares[id];left+=petShardNeed}
 if(left)(s.petShards??={})[id]=left;else if(s.petShards)delete s.petShards[id];
 (s.petStars??={})[id]=(s.petStars?.[id]||0)+1;return true;
}
function summonPet(s,rarity,rng,n=summonShardN[rarity],pool=familiars.filter(p=>p.rarity===rarity)){
 const p=pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];
 const had=s.owned.includes(p.id),isNew=addPetShards(s,p.id,n);
 return {id:p.id,rarity,shards:n,isNew,spare:had,have:petShards(s,p.id)};
}
function summonDraw(s,kind,count=1,rng=Math.random,now=Date.now()){
 const pay=summonPay(s,kind,count);if(!pay)return {ok:false,error:summonWells[kind]?'Not enough to summon.':'Unknown summon.'};
 const v=summonState(s,now),well=summonWells[kind],results=[];
 if(pay.item){const bag=bagOf(s);if(bag[pay.item]>pay.n)bag[pay.item]-=pay.n;else delete bag[pay.item];s.bag=bag}
 if(pay.pearls)s.pearls-=pay.pearls;if(pay.scales)s.scales-=pay.scales;if(pay.orbs)v.orbs-=pay.orbs;
 for(let i=0;i<count;i++){
  let roll=rng(),rarity=well.odds[well.odds.length-1][0],goods=null;
  for(const g of well.goods||[]){if(roll<g[2]){goods=g;break}roll-=g[2]}
  if(goods){v.gala.basic++;bagAdd(s,goods[0],goods[1]);results.push({item:goods[0],n:goods[1]});continue}
  for(const [name,chance] of well.odds){if(roll<chance){rarity=name;break}roll-=chance}
  if(kind==='advanced'){
   v.adv++;v.pityE++;v.pityS++;
   if(v.pityS>=summonPity.top)rarity='Super Rare';else if(v.pityE>=summonPity.epic&&rarity==='Rare')rarity='Epic';
   var whole=v.pityS>=summonPity.top;if(rarity==='Super Rare')v.pityS=0;if(rarity!=='Rare')v.pityE=0;
  }else if(kind==='featured'){v.feat.pts++;var whole=false}
  else{v.gala.basic++;var whole=false}
  if(markKey[rarity])v.marks[markKey[rarity]]++;
  if(kind==='featured'&&rarity==='Super Rare'){
   const id=featPet(now),hit=rng()<featRules.share,pool=hit?[familiarById[id]]:familiars.filter(p=>p.rarity===rarity&&p.id!==id);
   results.push({...summonPet(s,rarity,rng,summonShardN[rarity],pool),feat:hit});
  }else results.push(summonPet(s,rarity,rng,whole?petShardNeed:summonShardN[rarity]));
 }
 s.summon=v;return {ok:true,results,pay};
}
// Moth’s Attic: a chosen pet for Spirit Marks of its rarity, a few of each a week, opened by the Summon Level.
function markOffer(s,id,now=Date.now()){
 const p=familiarById[id],key=markKey[p?.rarity];if(!key)return null;
 const v=summonState(s,now),left=markLimit-(v.shop.bought[id]||0),level=summonLevel(s).level,need=markNeed[p.rarity];
 return {key,price:markPrice,left,need,have:v.marks[key],why:level<need?'Summon Lv. '+need:left<1?'Sold out this week':v.marks[key]<markPrice?'Not enough marks':''};
}
function buyMarkPet(s,id,now=Date.now()){
 const offer=markOffer(s,id,now);if(!offer||offer.why)return {ok:false,error:offer?.why||'Not sold here.'};
 const v=summonState(s,now);v.marks[offer.key]-=offer.price;v.shop.bought[id]=(v.shop.bought[id]||0)+1;
 const spare=s.owned.includes(id);if(spare)addPetSpare(s,id);else s.owned.push(id);
 s.summon=v;return {ok:true,spare};
}
function galaClaim(s,n,now=Date.now()){
 const q=galaQuests[n],v=summonState(s,now);if(!q||v.gala.claimed.includes(n)||v.gala.basic<q.need)return false;
 v.gala.claimed.push(n);v.orbs+=q.orbs;v.gala.tokens+=q.tokens;s.summon=v;return true;
}
function galaReward(s,n,rng=Math.random,now=Date.now()){
 const m=galaMilestones[n],v=summonState(s,now);if(!m||v.gala.got.includes(n)||v.gala.tokens<m.at)return null;
 v.gala.got.push(n);s.summon=v;
 if(m.item){bagAdd(s,m.item,m.n);return {kind:'item',id:m.item,n:m.n}}
 return {kind:'pet',...summonPet(s,m.pet,rng,petShardNeed)};
}
// The spark: at `featRules.spark` points this week she takes a whole pet's worth of the featured pet's shards, once.
function featDue(s,now=Date.now()){const f=summonState(s,now).feat;return !f.took&&f.pts>=featRules.spark}
function featClaim(s,now=Date.now()){
 if(!featDue(s,now))return null;
 const v=summonState(s,now),id=featPet(now);v.feat.took=true;s.summon=v;
 const had=s.owned.includes(id),isNew=addPetShards(s,id,petShardNeed);
 return {id,rarity:familiarById[id].rarity,shards:petShardNeed,isNew,spare:had,have:petShards(s,id),feat:true};
}
function validSummon(v){
 if(v===undefined)return true;
 const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9,list=(a,max)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(n=>Number.isInteger(n)&&n>=0&&n<max),date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
 return !!v&&typeof v==='object'&&!Array.isArray(v)&&[v.adv,v.pityE,v.pityS,v.orbs].every(int)&&v.pityE<=summonPity.epic&&v.pityS<=summonPity.top
  &&!!v.marks&&Object.keys(v.marks).length===3&&markKinds.every(([,key])=>int(v.marks[key]))
  &&!!v.shop&&date(v.shop.week)&&!!v.shop.bought&&typeof v.shop.bought==='object'&&!Array.isArray(v.shop.bought)&&Object.entries(v.shop.bought).every(([id,n])=>Object.hasOwn(familiarById,id)&&Number.isInteger(n)&&n>0&&n<=markLimit)
  &&!!v.gala&&date(v.gala.day)&&v.gala.season===v.gala.day.slice(0,7)&&int(v.gala.basic)&&int(v.gala.tokens)&&list(v.gala.claimed,galaQuests.length)&&list(v.gala.got,galaMilestones.length)
  &&(v.feat===undefined||!!v.feat&&typeof v.feat==='object'&&!Array.isArray(v.feat)&&date(v.feat.week)&&int(v.feat.pts)&&typeof v.feat.took==='boolean'&&(!v.feat.took||v.feat.pts>=featRules.spark));
}
// ---- Sky Contest: Totem War ----------------------------------------------------------------------------------------
// Three factions of five fight over three totems for three minutes. Reina leads one faction; everyone else is an AI
// adventurer scaled to her. Every 30 seconds each fighter's kills, assists and totem hits turn into points, raised
// by 20% for every totem the faction holds at that moment. Points open quests during the fight and decide the final
// ranking. Rewards are paid for two fights a UTC day (later fights are practice). Optional save field `contest`
// {medals, day, runs, best, wins}. Every number is a placeholder.
const warFactions=[{id:'ember',name:'Ember',color:'#ff7a4a'},{id:'tide',name:'Tide',color:'#5aa8ff'},{id:'gale',name:'Gale',color:'#63d98a'}];
const warTotems=[{x:18,y:26},{x:82,y:26},{x:50,y:70}],warHomes=[{x:8,y:10},{x:92,y:10},{x:50,y:92}];   // percent of the field picture
const warRules={length:180,tally:30,step:.5,team:5,kill:12,assist:6,hit:2,flag:.2,totemHp:600,respawn:6,speed:11,reach:9,daily:2,hero:1.25};
const warNames=['Nyra','Kael','Pip','Vesper','Briar','Orin','Lumi','Thane','Sable','Wren','Juno','Corin','Maeve','Dax'];
const warQuests=[{at:70,medals:5,item:'exp1',n:1},{at:175,medals:10,item:'gold1',n:1},{at:350,medals:20,item:'wish',n:1}];
const warRanks=[{to:1,medals:35,items:{chest2:1,wish:2}},{to:3,medals:30,items:{chest1:2,wish:1}},{to:6,medals:25,items:{chest1:1,wish:1}},{to:10,medals:20,items:{chest1:1}},{to:15,medals:15,items:{exp1:1}}];
// Every shop has its speciality (`sig`: cheaper, bigger weekly limit) and sells the common wares with weekly limits
// (economy map 2026-11-27). Contest medals: equipment for crafting. Cloud tokens: chests. Guild coins: materials.
const contestShop=[{id:'gearbox',price:40,limit:7,sig:true},{id:'sealbag',price:30,limit:5,sig:true},{id:'wish',price:15,limit:5},{id:'exp2',price:20,limit:5},{id:'gembox',price:50,limit:3},{id:'chest2',price:60,limit:3},{id:'ascendShard',price:45,limit:5},{id:'relicDust',price:30,limit:10},{id:'petegg',price:80,limit:1},{id:'chest3',price:200,limit:1}];
// Weekly purchase counts of the limited shops, Monday 00:00 UTC. Optional save field S.shopWeek {week, b{"shop:id":n}}.
const shopWeek=now=>Math.floor((Math.floor(now/864e5)+3)/7);
function weekBuys(s,now=Date.now()){const w=shopWeek(now);if(!s.shopWeek||s.shopWeek.week!==w)s.shopWeek={week:w,b:{}};return s.shopWeek}
function wareLeft(s,shop,ware,now=Date.now()){return ware.limit?Math.max(0,ware.limit-(weekBuys(s,now).b[shop+':'+ware.id]||0)):Infinity}
function wareTake(s,shop,ware,now=Date.now()){const b=weekBuys(s,now).b,k=shop+':'+ware.id;b[k]=(b[k]||0)+1}
function validShopWeek(v){return v===undefined||!!v&&typeof v==='object'&&Number.isSafeInteger(v.week)&&!!v.b&&typeof v.b==='object'&&Object.entries(v.b).every(([k,n])=>/^(contest|cloud):[A-Za-z0-9]+$/.test(k)&&Number.isInteger(n)&&n>=0&&n<=99)}
function contestState(s,now=Date.now()){const v=s.contest||{},day=utcDay(now);return {medals:v.medals||0,day,runs:v.day===day?v.runs:0,best:v.best||0,wins:v.wins||0}}
// `me` = the hero's stat fighter (Pvp.from(stats())): fighters then trade real stat blows (Pvp.hit; the AI are stat fighters
// at .64-.92 of her power); totems are still struck with the plain `atk`. Without it the plain power model.
const warGap=3.4; // seconds between stat blows of an even fighter
function warNew(faction=0,rng=Math.random,me=null){
 const P=globalThis.Pvp,stat=!!(me&&P),myP=stat?P.power(me):0,lv=stat?me.level||P.levelOf(myP):1,pm=stat?P.poolMul(lv):1;
 const g={time:0,nextTally:warRules.tally,over:false,faction,scores:[0,0,0],log:[],claimed:[],lastTally:null,stat,vs:100+lv*.55,
  totems:warTotems.map((t,i)=>({...t,owner:i,hp:warRules.totemHp,dmg:[0,0,0]})),fighters:[]};
 let name=0;
 for(let f=0;f<3;f++)for(let n=0;n<warRules.team;n++){
  const hero=f===faction&&n===0,power=hero?warRules.hero:.8+rng()*.35,home=warHomes[f];
  const x={id:g.fighters.length,faction:f,hero,name:hero?((typeof S!=='undefined'&&S?.name)||'Reina'):warNames[name++],face:hero?0:1+(name-1)%6,power,maxhp:Math.round(900*power),hp:Math.round(900*power),atk:Math.round(60*power),
   x:home.x+(n-2)*3,y:home.y,target:f,order:null,dead:0,kills:0,assists:0,hits:0,pending:{kills:0,assists:0,hits:0},points:0,hurtBy:[]};
  if(stat){x.F=hero?me:P.ai(myP*power/warRules.hero,Math.floor(rng()*1e9)+x.id,x.name);x.maxhp=x.hp=Math.max(1,(x.F.hp+x.F.shield)*pm);x.cd=rng()*warGap;x.n=0;x.form=1-P.luck+rng()*P.luck*2;
   x.st={hits:0,crits:0,misses:0,blocked:0,dealt:0,skills:0,big:0}}
  g.fighters.push(x);
 }
 return g;
}
const warHeld=(g,f)=>g.totems.filter(t=>t.owner===f).length;
const warHero=g=>g.fighters.find(f=>f.hero);
function warOrder(g,totem){if(Number.isInteger(totem)&&totem>=0&&totem<3&&!g.over){warHero(g).order=totem;return true}return false}
// Where an AI fighter goes: mostly to an enemy totem (the weakest one), sometimes home to defend.
function warThink(g,f,rng){
 const foes=g.totems.map((t,i)=>i).filter(i=>g.totems[i].owner!==f.faction),mine=g.totems.map((t,i)=>i).filter(i=>g.totems[i].owner===f.faction);
 if(!foes.length)return mine[Math.floor(rng()*mine.length)];
 if(mine.length&&rng()<.3)return mine[Math.floor(rng()*mine.length)];
 return rng()<.6?foes.slice().sort((a,b)=>g.totems[a].hp-g.totems[b].hp)[0]:foes[Math.floor(rng()*foes.length)];
}
function warTally(g){
 const rows=[];
 for(const f of g.fighters){
  const p=f.pending,base=p.kills*warRules.kill+p.assists*warRules.assist+p.hits*warRules.hit,held=warHeld(g,f.faction),gain=Math.round(base*(1+warRules.flag*held));
  f.points+=gain;g.scores[f.faction]+=gain;if(f.hero)g.lastTally={...p,base,held,gain};
  f.pending={kills:0,assists:0,hits:0};rows.push(gain);
 }
 return rows;
}
// One step of the fight (warRules.step seconds).
function warStep(g,rng=Math.random){
 if(g.over)return g;
 const dt=warRules.step;g.time=Math.round((g.time+dt)*10)/10;
 for(const f of g.fighters){
  if(f.dead>0){f.dead-=dt;if(f.dead<=0){f.dead=0;f.hp=f.maxhp;f.hurtBy=[];const home=warHomes[f.faction];f.x=home.x;f.y=home.y;f.target=f.hero&&f.order!==null?f.order:warThink(g,f,rng)}continue}
  if(f.hero&&f.order!==null)f.target=f.order;else if(rng()<.04)f.target=warThink(g,f,rng);
  const t=g.totems[f.target],dx=t.x-f.x,dy=t.y-f.y,far=Math.hypot(dx,dy),spot=warRules.reach*.55;
  if(far>spot){const move=Math.min(far-spot,warRules.speed*dt);f.x+=dx/far*move;f.y+=dy/far*move}
 }
 for(const f of g.fighters){
  if(f.dead>0)continue;
  const t=g.totems[f.target];if(Math.hypot(t.x-f.x,t.y-f.y)>warRules.reach)continue;
  const foes=g.fighters.filter(o=>o.faction!==f.faction&&!o.dead&&Math.hypot(o.x-f.x,o.y-f.y)<=warRules.reach*1.6);
  if(g.stat)f.cd=Math.max(0,f.cd-dt);
  if(foes.length){
   const o=foes.sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];let hit;
   if(g.stat){if(f.cd>0)continue;f.cd+=warGap*g.vs/Math.max(20,f.F.speed);const P=globalThis.Pvp,sk=++f.n%P.skillEvery===0,h=P.meleeHit?P.meleeHit(f,o,g.time,warGap,rng,sk):P.hit(f.F,o.F,rng,sk);hit=h.total??(h.miss?0:Math.max(1,Math.round(h.dmg*f.form)));
    const st=f.st;if(h.miss)st.misses++;else{st.hits++;st.big=Math.max(st.big,h.dmg);if(h.crit)st.crits++;if(sk)st.skills++}st.dealt+=hit;if(h.block)o.st.blocked++;if(h.stun)o.cd=Math.max(0,o.cd)+h.stun;if(h.back){f.hp=Math.max(1,f.hp-h.back);o.st.dealt+=h.back}o.pop={t:g.time,dmg:hit,miss:h.miss&&!h.extra,crit:h.crit,block:h.block,me:f.hero,procs:h.procs};const ev=g.ev||=[];if(ev.push({a:f.id,o:o.id,dmg:hit,miss:h.miss&&!h.extra,crit:h.crit,block:h.block,skill:sk})>60)ev.shift()}
   else hit=Math.round(f.atk*dt*(.8+rng()*.4));
   o.hp-=hit;if(!o.hurtBy.includes(f.id))o.hurtBy.push(f.id);
   if(o.hp<=0){o.hp=0;o.dead=warRules.respawn;o.by=f.id;f.kills++;f.pending.kills++;
    for(const id of o.hurtBy)if(id!==f.id){const a=g.fighters[id];a.assists++;a.pending.assists++}
    g.log.unshift(f.name+' defeated '+o.name);g.log.length=Math.min(g.log.length,6)}
  }else if(t.owner!==f.faction){
   const hit=Math.round(f.atk*dt);t.hp-=hit;t.dmg[f.faction]+=hit;f.hits++;f.pending.hits++;const ev=g.ev||=[];if(ev.push({a:f.id,spot:f.target})>60)ev.shift();
   if(t.hp<=0){const taker=t.dmg.indexOf(Math.max(...t.dmg));g.log.unshift(warFactions[taker].name+' took the '+warFactions[g.totems.indexOf(t)].name+' totem');g.log.length=Math.min(g.log.length,6);t.owner=taker;t.hp=warRules.totemHp;t.dmg=[0,0,0]}
  }else if(t.hp<warRules.totemHp)t.hp=Math.min(warRules.totemHp,t.hp+Math.round(f.atk*dt*.25));
 }
 if(g.time>=g.nextTally){warTally(g);g.nextTally+=warRules.tally}
 if(g.time>=warRules.length)g.over=true;
 return g;
}
function warStanding(g){const list=g.fighters.slice().sort((a,b)=>b.points-a.points||a.id-b.id);return {list,rank:list.findIndex(f=>f.hero)+1}}
const warRankPrize=rank=>warRanks.find(r=>rank<=r.to)||warRanks[warRanks.length-1];
// Quest rewards go to the bag as soon as her points reach them (only in a rewarded fight).
function warQuestsDue(s,g,paid){
 const hero=warHero(g),out=[];
 warQuests.forEach((q,n)=>{if(hero.points>=q.at&&!g.claimed.includes(n)){g.claimed.push(n);if(paid){const v=contestState(s);v.medals+=q.medals;s.contest=v;bagAdd(s,q.item,q.n)}out.push(q)}});
 return out;
}
function warStart(s,now=Date.now()){const v=contestState(s,now),paid=v.runs<warRules.daily;if(typeof trailTick==='function')trailTick('contest');if(paid){v.runs++;s.contest=v}return paid}
function warSettle(s,g,paid,now=Date.now()){
 if(!g.over||g.settled)return null;g.settled=true;
 const {rank}=warStanding(g),hero=warHero(g),prize=warRankPrize(rank),v=contestState(s,now),won=g.scores[g.faction]===Math.max(...g.scores);
 v.best=Math.max(v.best,hero.points);
 if(paid){v.medals+=prize.medals;if(rank===1)v.wins++;for(const [id,n] of Object.entries(prize.items))bagAdd(s,id,n)}
 s.contest=v;return {rank,points:hero.points,prize:paid?prize:null,won};
}
function buyContest(s,id){
 const ware=contestShop.find(w=>w.id===id),v=contestState(s);if(!ware||v.medals<ware.price||wareLeft(s,'contest',ware)<1)return false;
 v.medals-=ware.price;s.contest=v;wareTake(s,'contest',ware);bagAdd(s,id,1);return true;
}
function validContest(v){const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;return v===undefined||!!v&&typeof v==='object'&&!Array.isArray(v)&&[v.medals,v.runs,v.best,v.wins].every(int)&&v.runs<=warRules.daily&&typeof v.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.day)}
// ---- Cloud War: rounds, Carnage Points, Point Rewards, Crane’s Deck --------------------------------------------------
// A round lasts one UTC hour; when it ends the defenders of every territory return, and each territory keeps the
// faction that took it (`held`). Defeating a defender earns Carnage Points (up to `carnageCap` a UTC day) and as many
// Cloud Tokens. Optional save field `cloud {round, held, day, carnage, claimed, tokens, mp}` (mp = week x 10 + factions of the war the holdings belong to); numbers are placeholders.
const cloudRules={roundMs:36e5,carnageCap:1320,openAt:96,territories:28,factions:4,
 // Carnage Flask (user): prisms for more Carnage Points, `flaskWeek` a week (Monday 00:00 UTC). Bought points wait in a
 // pool (`extra`) and are spent after the free daily points.
 flaskPrice:12,flaskPoints:60,flaskWeek:90};
const cloudWeek=now=>Math.floor((Math.floor(now/864e5)+3)/7);
const cloudPointRewards=[{at:165,items:{chest1:1}},{at:330,items:{wish:1}},{at:660,items:{chest2:1}},{at:990,items:{gembox:1}},{at:1320,items:{chest3:1}}];
const cloudShop=[{id:'chest2',price:200,limit:7,sig:true},{id:'chest3',price:700,limit:2,sig:true},{id:'petegg',price:400,limit:2},{id:'stonebag',price:60,limit:5},{id:'shardbag',price:150,limit:5},{id:'wish',price:80,limit:5},{id:'exp2',price:120,limit:3},{id:'gearbox',price:260,limit:2},
 {id:'ascendShard',price:300,limit:5},{id:'awakenCore',price:190,limit:12},{id:'enchantScroll',price:120,limit:10},{id:'relicDust',price:60,limit:20},{id:'titanKey',price:400,limit:3}];// economy pass 2026-12-15: tokens piled (100k unspent after 180 days), six more wares
// Ownership reward: once a round for every city her faction holds, by the city's rank; shown as a chest on the map.
const cloudOwnReward={Sanctum:{chest3:4,chest2:4,gembox:4,awakenCore:4,gold2:6,stonebag:6},Capital:{chest3:2,chest2:4,wish:4,gembox:2,gold2:4,stonebag:4},Fortress:{chest2:2,chest1:4,shardbag:4,stonebag:2,gold1:4},Island:{chest1:4,gold1:2,exp1:4,shardbag:2}};// placeholders; more tiles like the reference's ownership chest
// Cloud War opens at set hours (2026-12-19, user: "3-4 times a day by the clock: after the reset at night, early morning, by day,
// in the evening; nobody has to do all four"): `cloudWindows` = [UTC start hour, minutes open]. A round is one window: the
// defenders return when a window opens and ownership chests pay once a window. Placeholders.
const cloudWindows=[[0,90],[5,90],[11,90],[19,90]];
function cloudWin(now=Date.now()){
 const day0=Math.floor(now/864e5)*864e5,starts=[-1,0,1].flatMap(k=>cloudWindows.map(([h,m])=>[day0+k*864e5+h*36e5,m*6e4]));
 const cur=starts.find(([a,len])=>now>=a&&now<a+len),last=starts.filter(([a])=>a<=now).pop(),next=starts.find(([a])=>a>now);
 if(!cur&&globalThis.WOW_CLOUD_OPEN)return {open:true,start:now,end:next[0],last:last[0],next:next[0]};// tests: always open
 return {open:!!cur,start:cur?cur[0]:null,end:cur?cur[0]+cur[1]:null,last:last[0],next:next[0]};
}
const cloudRound=now=>new Date(cloudWin(now).last).toISOString().slice(0,13);
const cloudRoundEnds=now=>{const w=cloudWin(now);return w.open?w.end:w.next};
// Daily reward limit per kind of defender (user: "like world bosses elsewhere: hit them as often as you like, rewards only from a
// few; e.g. 5 golden bosses a day, then nothing more from them"): a defeat past the limit still counts for the faction (territory
// points) but spends no Carnage and pays no tokens or drops. `cloudKill` is the one place a defeat is paid.
// One visit a day is enough (2027-01-01, user: "four times a day for the rewards only strains; take them once a day, and whoever wants to play more helps the others"): half as many defenders pay, each pays double
// (cost and loot rolls in gear-ui.js), and a city's gift comes once a UTC day, twice as big. Later windows are for helping; the event call is silent after the first visit (schedule.js).
const cloudRewardCap={Boss:3,Elite:4,Guard:5};
function cloudKill(s,role,cost,now=Date.now()){
 const v=cloudState(s,now),n=v.rk[role]||0;if(n>=(cloudRewardCap[role]||0))return {gain:0,capped:true};
 s.cloud=v;const gain=cloudGain(s,cost,now);if(gain){const w=cloudState(s,now);w.rk[role]=n+1;s.cloud=w}return {gain,capped:false};
}
// Together (2026-12-26, user: "today people compete for bosses instead of helping each other"): the Carnage Rankings are gone. The whole faction fills one
// goal a day; everybody who brought at least `min` Carnage gets the same gifts. Optional `tg` [steps taken today].
const cloudTeam={min:165,steps:[{at:1650,items:{chest1:1,gold1:1}},{at:3300,items:{chest2:1}},{at:4950,items:{gembox:1,wish:1}}]};
function cloudTeamClaim(s,n,sum,now=Date.now()){
 const x=cloudTeam.steps[n],v=cloudState(s,now);if(!x||sum<x.at||v.carnage<cloudTeam.min||v.tg?.includes(n))return null;
 v.tg=[...(v.tg||[]),n];s.cloud=v;for(const [id,k] of Object.entries(x.items))bagAdd(s,id,k);return x.items;
}
// A defender an ally or another faction has already beaten this window can still be joined once by her (`ec`: territory x 10 + slot): her own full
// reward, no territory points. So nobody can take a boss away from anybody.
function cloudEchoTake(s,index,slot,now=Date.now()){
 const v=cloudState(s,now),k=index*10+slot;if(v.ec?.includes(k))return false;v.ec=[...(v.ec||[]),k];s.cloud=v;return true;
}
function cloudState(s,now=Date.now()){
 const v=s.cloud||{},day=utcDay(now),today=v.day===day;
 const round=v.round||cloudRound(now);
 const wk=cloudWeek(now);
 return {...(v.mp!==undefined?{mp:v.mp}:{}),...(v.at!==undefined?{at:v.at}:{}),...(today&&v.tg?.length?{tg:[...v.tg]}:{}),...(v.round===cloudRound(now)&&v.ec?.length?{ec:[...v.ec]}:{}),...(v.mk?{mk:{...v.mk}}:{}),...(v.mc?{mc:[...v.mc]}:{}),round,held:{...v.held},day,carnage:today?v.carnage:0,claimed:today?[...v.claimed]:[],tokens:v.tokens||0,rk:today&&v.rk?{...v.rk}:{},got:today?[...(v.got||[])]:[],extra:v.extra||0,fw:v.fw&&v.fw.week===wk?{...v.fw}:{week:wk,n:0}};
}
// True when a new round began since the save was last touched; `owners` are the territories taken in the old round.
function cloudNewRound(s,owners={},now=Date.now()){
 const v=cloudState(s,now),round=cloudRound(now);if(s.cloud?.round===round)return false;
 for(const [i,f] of Object.entries(owners))if(Number.isInteger(f)&&f>=0&&f<cloudRules.factions)v.held[i]=f;
 v.round=round;delete v.ec;s.cloud=v;return true;
}
function cloudGain(s,points,now=Date.now()){
 const v=cloudState(s,now),want=Math.max(0,Math.round(points)),free=Math.min(want,cloudRules.carnageCap-v.carnage),bought=Math.min(want-free,v.extra),gain=free+bought;
 v.carnage+=free;v.extra-=bought;v.tokens+=Math.round(gain*(typeof MustDo!=='undefined'?MustDo.timedMul('tokens',now):1)*(typeof cloudSanctMul==='function'?cloudSanctMul():1));s.cloud=v;if(gain)if(typeof trailTick==='function')trailTick('carnage',gain);return gain;
}
function cloudFlask(s,count=1,now=Date.now()){
 const v=cloudState(s,now),r=cloudRules,n=Math.min(count,r.flaskWeek-v.fw.n);
 if(n<1)return {ok:false,why:'Weekly limit reached ('+r.flaskWeek+')'};
 if((s.scales||0)<n*r.flaskPrice)return {ok:false,why:'Not enough prisms'};
 s.scales-=n*r.flaskPrice;v.fw.n+=n;v.extra+=n*r.flaskPoints;s.cloud=v;return {ok:true,n,points:n*r.flaskPoints};
}
function cloudClaim(s,n,now=Date.now()){
 const r=cloudPointRewards[n],v=cloudState(s,now);if(!r||v.claimed.includes(n)||v.carnage<r.at)return null;
 v.claimed.push(n);s.cloud=v;const items=cloudPointItems(s,n,now);for(const [id,k] of Object.entries(items))bagAdd(s,id,k);return items;
}
// The caller knows the city is held by her faction (the owner comes from this round's fights or `held`).
function cloudOwnTake(s,index,rank,now=Date.now()){
 const items=cloudOwnReward[rank],v=cloudState(s,now);
 if(!items||!Number.isInteger(index)||index<0||index>=cloudRules.territories||v.got.includes(index))return null;
 v.got.push(index);v.round=cloudRound(now);s.cloud=v;for(const [id,n] of Object.entries(items))bagAdd(s,id,n);return items;
}
// Cloud War is for something one can see (2027-01-01, user's photos of the reference: its shop and its point rewards feed one system): every week two looks, one SSR and one UR, of rooms she has open; their shards are at Crane's Deck
// and in the last daily point reward. No new system: the shards become the look in Synthesize.
function cloudShards(s,now=Date.now()){
 const w=shopWeek(now),h=id=>{let n=w*2654435761>>>0;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n},U=globalThis.Unlocks,open=x=>{const g=x.asc||rareGate(x.id);return !U||globalThis.WOW_NO_GATE||!g||U.open(s,g)};
 const pick=parts=>bagItems.filter(x=>x.shard&&x.parts===parts&&open(x)).sort((a,b)=>h(a.id)-h(b.id))[0];
 return [[pick(shardParts.SSR),110,8],[pick(shardParts.UR),130,8]].filter(x=>x[0]).map(([x,price,limit])=>({id:x.id,price,limit}));
}
const cloudWares=(s,now=Date.now())=>[...cloudShards(s,now),...cloudShop];
const cloudPointItems=(s,n,now=Date.now())=>{const r=cloudPointRewards[n],x=n===cloudPointRewards.length-1&&cloudShards(s,now)[0];return x?{[x.id]:1,...r.items}:r.items};
// A golden boss drops what the shop sells too (2027-01-01, user): the first one of a day always a shard of the week's SSR look, every further rewarded one sometimes a shard of the UR look
const cloudBossUr=.25,cloudBossShard=(s,n,rng=Math.random,now=Date.now())=>{const [a,b]=cloudShards(s,now);return n===1?a?.id||'':b&&rng()<cloudBossUr?b.id:''};
function buyCloud(s,id){const w=cloudWares(s).find(w=>w.id===id),v=cloudState(s);if(!w||v.tokens<w.price||wareLeft(s,'cloud',w)<1)return false;v.tokens-=w.price;s.cloud=v;wareTake(s,'cloud',w);bagAdd(s,id,1);return true}
function validCloud(v){
 if(v===undefined)return true;
 const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
 return !!v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.round==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}$/.test(v.round)&&typeof v.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.day)
  &&int(v.carnage)&&v.carnage<=cloudRules.carnageCap&&int(v.tokens)&&Array.isArray(v.claimed)&&new Set(v.claimed).size===v.claimed.length&&v.claimed.every(n=>Number.isInteger(n)&&n>=0&&n<cloudPointRewards.length)
  &&(v.got===undefined||Array.isArray(v.got)&&new Set(v.got).size===v.got.length&&v.got.every(n=>Number.isInteger(n)&&n>=0&&n<cloudRules.territories))&&!!v.held&&typeof v.held==='object'&&!Array.isArray(v.held)&&Object.entries(v.held).every(([i,f])=>/^\d+$/.test(i)&&Number(i)<cloudRules.territories&&Number.isInteger(f)&&f>=0&&f<cloudRules.factions)
  &&(v.at===undefined||Number.isInteger(v.at)&&v.at>=0&&v.at<cloudRules.territories)&&(v.tg===undefined||Array.isArray(v.tg)&&new Set(v.tg).size===v.tg.length&&v.tg.every(n=>Number.isInteger(n)&&n>=0&&n<cloudTeam.steps.length))&&(v.ec===undefined||Array.isArray(v.ec)&&new Set(v.ec).size===v.ec.length&&v.ec.every(n=>Number.isInteger(n)&&n>=0&&n<cloudRules.territories*10))
  &&(v.extra===undefined||int(v.extra))&&(v.rk===undefined||!!v.rk&&typeof v.rk==='object'&&!Array.isArray(v.rk)&&Object.entries(v.rk).every(([k,n])=>k in cloudRewardCap&&int(n)&&n<=12))&&(v.mp===undefined||int(v.mp))&&(v.mk===undefined||!!v.mk&&typeof v.mk==='object'&&!Array.isArray(v.mk)&&Object.entries(v.mk).every(([c,n])=>/^[2-6]$/.test(c)&&int(n)))&&(v.mc===undefined||Array.isArray(v.mc)&&new Set(v.mc).size===v.mc.length&&v.mc.every(c=>Number.isInteger(c)&&c>=2&&c<=6))&&(v.fw===undefined||!!v.fw&&Number.isSafeInteger(v.fw.week)&&int(v.fw.n)&&v.fw.n<=cloudRules.flaskWeek);
}
// ---- Social: chat, friends, flowers, mail and thank-you notes ------------------------------------------------------
// There are no other players: everyone here is an AI adventurer and is labelled so. Optional save field `social`
// {day, sent[], got, hearts{id:n}, friends[], requests[], blocked[], recent[], mail[], nextId, chat[]}. Placeholders.
const socialFolk=[
 {id:'nyra',name:'Nyra',face:'nyra',lv:4,sex:'f'},{id:'kael',name:'Kael',face:'kael',lv:9,sex:'m'},{id:'pip',name:'Pip',face:'pip',lv:-3,sex:'m'},
 {id:'vesper',name:'Vesper',face:'vesper',lv:6,sex:'m'},{id:'briar',name:'Briar',face:'briar',lv:1,sex:'f'},{id:'orin',name:'Orin',face:'orin',lv:12,sex:'m'},
 {id:'wren',name:'Wren',face:'wren',lv:-1,sex:'f'},{id:'juno',name:'Juno',face:'juno',lv:3,sex:'f'},{id:'lumi',name:'Lumi',face:'lumi',lv:7,sex:'f'},{id:'thane',name:'Thane',face:'thane',lv:-5,sex:'m'}
];
const socialRules={friendsMax:20,giftsPerDay:10,flowerHeart:10,heartPoints:100,hearts:5,receiveGold:20,mailMax:30,chatKeep:30,chatEvery:25e3,liveDaily:30,liveMax:160};
const socialById=Object.fromEntries(socialFolk.map(f=>[f.id,f]));
// Channels of the chat sheet (reference: System, Squad, Globe, X-server, Guild, Faction). Squad = her first three
// friends; 'Squad' is the team line, 'p:<id>' a talk with one member. Old saves used World / Cross-server.
const chatChannels=['System','Squad','Globe','X-server','Guild','Faction'],chatOld={World:'Globe','Cross-server':'X-server'};
const factionLines=['Galewing, gather at Larkspire for the next round!','Two Holy City defenders left, push now!','Embercrest is weak at Ashvault, let us take it.',
 'Who holds Kitewatch? The chest is up.','Ride with me to the Golden Boss.','Remember: 96 points open a city.','Our roads are almost lit, one more island!'];
const guildLines=['Guild boss in ten minutes, do not forget.','Thanks for the donation!','Who needs a Star Shard Pouch?','Welcome to our new member!'];
const quizBook=[{q:'Which colour is the Holy City of Galewing?',a:'gold'},{q:'How many cities does one faction hold?',a:'six'},{q:'What does a Pet Egg hatch into?',a:'a pet'},
 {q:'Which quality comes after Orange?',a:'red'},{q:'How many pieces make a 2-Star Red?',a:'three'},{q:'What eats Blue, Purple and 1-Star Orange gear?',a:'the maw'}];
const chatLines=['Anyone up for the Moonfall guardian?','Just hatched a Pet Egg, it was an Epic!','Cloud War round starts soon, Galewing gather at Larkspire!',
 'Tip: 1-Star Orange gear is great food for the Glimmer Maw.','Who has a spare Star Shard Pouch to trade?','The Jungle Trek dragon finally fell, three chests!',
 'Good luck on your summons today!','Three Orange pieces make a 2-Star Red, do not devour them.','Harvest Pairs under a minute, new record!',
 'Totem War tip: hold two totems and your points grow.','Thanks for the candy, friend!','Mind the Golden Boss, it hits hard.',
 'Is the Pet Festival worth it? Star Orbs are nice.','Fishing at dawn gives the rarest catches, I think.','Let us clear the EXP trial together.'];
const chatReplies=['Hello! Nice to meet you.','Good luck out there!','Haha, same here.','See you in the dungeon!','Sounds good to me.','Thank you, friend!','On my way!'];
const thankLines=['With your help I cleared the EXP trial and got great rewards. Thank you!','Your arrows saved me at the Moonfall gate. Thanks!',
 'We took a city in Cloud War thanks to you!','Thank you for the candy, here is a little something back.'];
const hashOf=str=>{let h=7;for(const c of String(str))h=(h*31+c.charCodeAt(0))%2147483647;return h};
function socialState(s,now=Date.now()){
 const v=s.social||{},day=utcDay(now),today=v.day===day;
 return {day,sent:today?[...(v.sent||[])]:[],got:today?v.got||0:0,hearts:{...v.hearts},friends:v.friends?[...v.friends]:['nyra','kael','pip','vesper'],
  requests:v.requests?[...v.requests]:['briar','wren'],blocked:[...(v.blocked||[])],recent:[...(v.recent||[])],mail:(v.mail||[]).map(m=>({...m,items:{...m.items}})),
  nextId:v.nextId||1,chat:(v.chat||[]).map(c=>({...c,ch:chatOld[c.ch]||c.ch})),sys:(v.sys||[]).map(n=>({...n})),xblock:!!v.xblock,post:v.post||'',stamp:v.post||((v.mail||[]).some(m=>m.title==='Morning Parcel'&&utcDay(m.t)===v.day)?v.day:''),live:v.live&&v.live.day===day?v.live.n:0,rules:!!v.rules,mute:v.mute?{...v.mute,s:[...v.mute.s]}:null,hide:[...(v.hide||[])]};
}
function heartsOf(s,id){const pts=socialState(s).hearts[id]||0;return Math.min(socialRules.hearts,pts/socialRules.heartPoints)}
function mailSend(v,m,now){v.mail.unshift({id:v.nextId++,kind:m.kind||'mail',title:m.title,text:m.text,from:m.from,items:m.items||{},t:now,read:false,claimed:!Object.keys(m.items||{}).length});
 while(v.mail.length>socialRules.mailMax){const old=[...v.mail].reverse().findIndex(x=>x.claimed);v.mail.splice(old>=0?v.mail.length-1-old:v.mail.length-1,1)}}
// New UTC day: the daily courier letter and one or two thank-you notes from friends. Returns how many arrived.
// The courier letters carry their own day stamp `post` (QA 2026-12-03): a System note or an event letter written first on a
// new UTC day stamped `day` and so swallowed that day's Morning Parcel (on a fresh save also the welcome letter). Saves from
// before `post`: today's Morning Parcel in the box means the courier has been.
function socialTick(s,now=Date.now(),rng=Math.random){
 const v=socialState(s,now);if(v.stamp===v.day){return 0}
 const first=!v.post&&!v.mail.some(m=>m.kind==='note'||m.title==='Welcome to Sky Garden'||m.title==='Morning Parcel');
 if(first)mailSend(v,{title:'Welcome to Sky Garden',from:'Sky Garden Post',text:'Your letters and gifts land here. Open them whenever you like: everything inside goes straight to your bag.',items:{chest1:1}},now);
 mailSend(v,{title:'Morning Parcel',from:'Sky Garden Post',text:'A small bundle for today\'s adventures. Fair winds!',items:{exp1:1,gold1:1}},now);
 const notes=1+(rng()<.5?1:0);
 for(let i=0;i<notes&&v.friends.length;i++){const f=v.friends[Math.floor(rng()*v.friends.length)];mailSend(v,{kind:'note',title:'Thank-you Note',from:socialById[f].name,text:thankLines[Math.floor(rng()*thankLines.length)],items:{stonebag:1}},now)}
 v.stamp=v.day;v.post=v.day;s.social=socialPack(v);return 1+notes+(first?1:0);
}
function socialPack(v){const out={day:v.day,sent:v.sent,got:v.got,hearts:v.hearts,friends:v.friends,requests:v.requests,blocked:v.blocked,recent:v.recent,mail:v.mail,nextId:v.nextId,chat:v.chat};if(v.sys.length)out.sys=v.sys;if(v.xblock)out.xblock=true;if(v.post)out.post=v.post;if(v.live)out.live={day:v.day,n:v.live};if(v.rules)out.rules=true;if(v.mute)out.mute=v.mute;if(v.hide&&v.hide.length)out.hide=v.hide.slice(-60);return out}
// A line in the System channel about something that happened to her (a victory, a summon, a craft...).
function socialNote(s,text,now=Date.now()){const v=socialState(s,now);v.sys.push({text:String(text).replace(/[<>]/g,'').slice(0,120),t:now});v.sys=v.sys.slice(-20);s.social=socialPack(v)}
// Event helpers: a letter with bag items into her mail (Two Wings ranking rewards), and intimacy from an event gift.
function mailGift(s,m,now=Date.now()){const v=socialState(s,now);mailSend(v,m,now);s.social=socialPack(v)}
function socialGiftHearts(s,id,n,now=Date.now()){if(!socialById[id])return false;const v=socialState(s,now);v.hearts[id]=Math.min(socialRules.hearts*socialRules.heartPoints,(v.hearts[id]||0)+Math.max(0,Math.floor(n)));s.social=socialPack(v);return true}
function chatBlockX(s,on){const v=socialState(s);v.xblock=!!on;s.social=socialPack(v);return v.xblock}
const squadOf=s=>{const v=socialState(s);return v.friends.filter(id=>!v.blocked.includes(id)).slice(0,3)};
// Star Candy for friends (flowers before 2026-12-28, ids stay): up to ten sent and ten received a day. Gift All does both for every friend.
function sendFlower(s,id,now=Date.now()){
 const v=socialState(s,now);if(!v.friends.includes(id)||v.sent.includes(id)||v.sent.length>=socialRules.giftsPerDay)return false;
 v.sent.push(id);if(typeof trailTick==='function')trailTick('flower');v.hearts[id]=Math.min(socialRules.hearts*socialRules.heartPoints,(v.hearts[id]||0)+socialRules.flowerHeart);s.social=socialPack({...v,day:v.day});return true;
}
function giftAll(s,now=Date.now()){
 let sent=0;for(const id of socialState(s,now).friends)if(sendFlower(s,id,now))sent++;
 const v=socialState(s,now),got=Math.max(0,Math.min(socialRules.giftsPerDay,v.friends.length)-v.got);
 v.got+=got;s.gold+=got*socialRules.receiveGold;for(const id of v.friends.slice(0,got))v.hearts[id]=Math.min(socialRules.hearts*socialRules.heartPoints,(v.hearts[id]||0)+socialRules.flowerHeart);
 s.social=socialPack(v);return {sent,got,gold:got*socialRules.receiveGold};
}
function friendAnswer(s,id,yes){const v=socialState(s);if(!v.requests.includes(id))return false;v.requests=v.requests.filter(x=>x!==id);if(yes&&v.friends.length<socialRules.friendsMax&&!v.friends.includes(id))v.friends.push(id);s.social=socialPack(v);return true}
function friendAdd(s,id){const v=socialState(s);if(!socialById[id]||v.friends.includes(id)||v.blocked.includes(id)||v.friends.length>=socialRules.friendsMax)return false;v.friends.push(id);v.requests=v.requests.filter(x=>x!==id);s.social=socialPack(v);return true}
function friendBlock(s,id,on=true){const v=socialState(s);if(!socialById[id])return false;v.blocked=v.blocked.filter(x=>x!==id);v.friends=v.friends.filter(x=>x!==id||!on);if(on)v.blocked.push(id);s.social=socialPack(v);return true}
function mailClaim(s,ids){
 const v=socialState(s),got={};let n=0;
 for(const m of v.mail)if(ids.includes(m.id)&&!m.claimed){m.claimed=true;m.read=true;n++;for(const [id,k] of Object.entries(m.items)){bagAdd(s,id,k);got[id]=(got[id]||0)+k}}
 s.social=socialPack(v);return {n,got};
}
function mailDelete(s,ids){const v=socialState(s),before=v.mail.length;v.mail=v.mail.filter(m=>!(ids.includes(m.id)&&m.claimed));s.social=socialPack(v);return before-v.mail.length}
function mailRead(s,id){const v=socialState(s),m=v.mail.find(m=>m.id===id);if(!m)return null;m.read=true;s.social=socialPack(v);return m}
// The chat feed: AI lines come every 25 s, picked from the clock, so they are the same after a reload; her own lines
// and the answers to them are kept (`chat`, last 30).
// The feed of one channel. AI lines come every 25 s, picked from the clock (same after a reload); her own lines and
// the answers are kept (`chat`, last 30). Lines: {ch,from,text,t,kind} with kind chat / roll / quiz / sys, and for
// X-server a server number and a faction (`srv`, `fac`).
function chatFeed(s,channel,now=Date.now(),count=24){
 channel=chatOld[channel]||channel;
 const v=socialState(s,now),out=[],slot=Math.floor(now/socialRules.chatEvery),pool=socialFolk.filter(f=>!v.blocked.includes(f.id));
 const salt=hashOf(channel)>>>0,pick=(k,len,x)=>{const P=[7,11,13,17,19,23].find(p=>len%p)||1;return ((k%len)*P+salt+x)%len};// a line or speaker never repeats in the next few slots
 const mix=k=>{const h=Math.imul(hashOf(channel+k),2654435761)>>>0;return [h,Math.imul(h^(h>>>15),2246822519)>>>0]};
 if(channel==='System'){
  out.push({ch:'System',from:'sys',kind:'sys',text:'Welcome to Sky Garden! Everyone in this chat is an AI adventurer.',t:0});
  for(const n of v.sys)out.push({ch:'System',from:'sys',kind:'sys',text:n.text,t:n.t});
 }else if(channel==='X-server'&&v.xblock){return []}
 else if(!channel.startsWith('p:')){
  const squad=squadOf(s);
  for(let k=slot-count+1;k<=slot;k++){
   const [h,g]=mix(k),t=k*socialRules.chatEvery;
   if(channel==='Squad'){if(!squad.length||h%2)continue;out.push({ch:channel,kind:'chat',from:squad[g%squad.length],text:chatLines[pick(k,chatLines.length,0)],t});continue}
   const f=pool[pick(k,pool.length,3)];
   if(channel==='Guild'){
    // People talk; now and then somebody wins the roll for a piece of gear (every line used to be a dice roll, 2026-12-30).
    if(k%6)out.push({ch:channel,kind:'chat',from:f.id,text:guildLines[pick(k,guildLines.length,0)],t});
    else out.push({ch:channel,kind:'roll',from:f.id,text:'rolled highest! Bonus: T'+(1+(g>>>4)%8)+' '+slots[(g>>>9)%slots.length].name+' ('+gearRanks[2+(g>>>13)%3].name+')',t});
   }else if(channel==='X-server'){
    const q=quizBook[Math.floor(k/24)%quizBook.length];
    if(k%24===0)out.push({ch:channel,kind:'quiz',from:'sys',text:q.q,t});
    else if(k%24<4)out.push({ch:channel,kind:'chat',from:f.id,srv:10+g%90,fac:g%4,text:(h%4?q.a:quizBook[(h>>>3)%quizBook.length].a),t});
    else if(k%24===4)out.push({ch:channel,kind:'quiz',from:'sys',text:'The riddle has come to an end. The answer was: '+q.a+'. Thanks for playing, adventurers!',t});
    else out.push({ch:channel,kind:'chat',from:f.id,srv:10+g%90,fac:g%4,text:chatLines[pick(k,chatLines.length,0)],t});
   }else if(channel==='Faction')out.push({ch:channel,kind:'chat',from:f.id,text:factionLines[pick(k,factionLines.length,0)],t});
   else out.push({ch:channel,kind:'chat',from:f.id,text:chatLines[pick(k,chatLines.length,0)],t});
  }
 }
 if(channel==='Globe'&&globalThis.Editions)try{for(const n of globalThis.Editions.news(s,now,now-count*socialRules.chatEvery))out.push({ch:channel,kind:'sys',from:'sys',edition:true,text:n.text,t:n.t})}catch{}
 for(const c of v.chat)if(c.ch===channel)out.push({kind:'chat',...c});
 const hid=new Set(v.hide);return out.filter(c=>!hid.has(c.from+':'+c.t)).sort((a,b)=>a.t-b.t).slice(-count);
}
function chatSay(s,channel,text,now=Date.now(),rng=Math.random){
 channel=chatOld[channel]||channel;
 const clean=String(text).replace(/[<>]/g,'').trim().slice(0,80);if(!clean||channel==='System')return null;
 const v=socialState(s,now),me={ch:channel,from:'me',text:clean,t:now};v.chat.push(me);
 const to=channel.startsWith('p:')?channel.slice(2):null,squad=squadOf(s),pool=channel==='Squad'&&squad.length?squad.map(id=>socialById[id]):socialFolk.filter(f=>!v.blocked.includes(f.id));
 const who=to||pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))].id;
 const reply={ch:channel,from:who,text:chatReplies[Math.floor(rng()*chatReplies.length)],t:now+1500};v.chat.push(reply);
 if(to&&!v.recent.includes(to))v.recent.unshift(to);v.recent=v.recent.slice(0,10);
 v.chat=v.chat.slice(-socialRules.chatKeep);s.social=socialPack(v);return {me,reply};
}
// Live replies: in the in-chat preview an AI adventurer may answer her own message with a line written by Claude
// (the page asks; the rules only count and store). At most `liveDaily` a UTC day; anything else keeps the stock reply.
function chatLiveLeft(s,now=Date.now()){return Math.max(0,socialRules.liveDaily-socialState(s,now).live)}
function chatLiveSet(s,t,text,now=Date.now()){
 const v=socialState(s,now),c=v.chat.find(x=>x.t===t&&x.from!=='me'),clean=String(text).replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,socialRules.liveMax);
 if(!c||!clean||v.live>=socialRules.liveDaily||(globalThis.Profanity&&(globalThis.Profanity.bad(clean)||globalThis.Profanity.contact(clean))))return false;c.text=clean;c.live=true;v.live++;s.social=socialPack(v);return true;
}
function validSocial(v){
 if(v===undefined)return true;
 const ids=a=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(x=>Object.hasOwn(socialById,x)),int=n=>Number.isSafeInteger(n)&&n>=0;
 return !!v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.day)&&ids(v.sent)&&v.sent.length<=socialRules.giftsPerDay&&int(v.got)&&v.got<=socialRules.giftsPerDay
  &&!!v.hearts&&typeof v.hearts==='object'&&Object.entries(v.hearts).every(([k,n])=>Object.hasOwn(socialById,k)&&int(n)&&n<=socialRules.hearts*socialRules.heartPoints)
  &&ids(v.friends)&&v.friends.length<=socialRules.friendsMax&&ids(v.requests)&&ids(v.blocked)&&ids(v.recent)&&int(v.nextId)
  &&Array.isArray(v.mail)&&v.mail.length<=socialRules.mailMax&&v.mail.every(m=>m&&int(m.id)&&m.id<v.nextId&&['mail','note'].includes(m.kind)&&[m.title,m.text,m.from].every(x=>typeof x==='string'&&x.length<=300)&&Number.isFinite(m.t)&&typeof m.read==='boolean'&&typeof m.claimed==='boolean'&&!!m.items&&Object.entries(m.items).every(([k,n])=>Object.hasOwn(bagItemById,k)&&int(n)&&n<=9999))
  &&(v.xblock===undefined||v.xblock===true)&&(v.post===undefined||typeof v.post==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.post))&&(v.sys===undefined||Array.isArray(v.sys)&&v.sys.length<=20&&v.sys.every(n=>n&&typeof n.text==='string'&&n.text.length<=120&&Number.isFinite(n.t)))&&Array.isArray(v.chat)&&v.chat.length<=socialRules.chatKeep&&v.chat.every(c=>c&&typeof c.ch==='string'&&c.ch.length<=20&&(c.from==='me'||Object.hasOwn(socialById,c.from))&&typeof c.text==='string'&&c.text.length<=(c.from==='me'?80:socialRules.liveMax)&&(c.live===undefined||c.live===true)&&Number.isFinite(c.t))
  &&(v.live===undefined||!!v.live&&typeof v.live.day==='string'&&Number.isInteger(v.live.n)&&v.live.n>=0&&v.live.n<=socialRules.liveDaily)
  &&(v.rules===undefined||v.rules===true)&&(v.hide===undefined||Array.isArray(v.hide)&&v.hide.length<=60&&v.hide.every(k=>typeof k==='string'&&k.length<=40))
  &&(v.mute===undefined||!!v.mute&&Array.isArray(v.mute.s)&&v.mute.s.length<=chatMuteRules.strikes&&v.mute.s.every(Number.isFinite)&&Number.isFinite(v.mute.u)&&Number.isFinite(v.mute.d)&&Number.isInteger(v.mute.l)&&v.mute.l>=0&&v.mute.l<=chatMuteRules.maxLevel);
}
// Chat manners: rules agreed once; rude messages are refused and counted. chatMuteRules.strikes refused messages within
// chatMuteRules.windowMs pause her chat for baseMs x 2^level (at most maxMs); the level drops by one for every coolMs without a pause.
const chatMuteRules={strikes:3,windowMs:10*60*1000,baseMs:10*60*1000,maxMs:24*3600*1000,maxLevel:8,coolMs:3*24*3600*1000};
function chatRulesOk(s){const v=socialState(s);v.rules=true;s.social=socialPack(v)}
function chatMuteLeft(s,now=Date.now()){const m=socialState(s,now).mute;return m&&m.u>now?m.u-now:0}
function chatStrike(s,now=Date.now()){const v=socialState(s,now),R=chatMuteRules,m=v.mute||{s:[],u:0,l:0,d:0};
 if(m.d&&m.l>0){const drop=Math.floor((now-m.d)/R.coolMs);if(drop>0){m.l=Math.max(0,m.l-drop);m.d=now}}
 m.s=m.s.filter(x=>now-x<R.windowMs);m.s.push(now);let paused=0;
 if(m.s.length>=R.strikes){paused=Math.min(R.maxMs,R.baseMs*2**m.l);m.u=now+paused;m.l=Math.min(R.maxLevel,m.l+1);m.d=now;m.s=[]}
 v.mute=m;s.social=socialPack(v);return {paused,left:paused?0:R.strikes-m.s.length}}
function chatHide(s,key){const v=socialState(s);if(!v.hide.includes(key))v.hide.push(key);s.social=socialPack(v)}
// ---- Guild ---------------------------------------------------------------------------------------------------------
// One guild at a time: join one of the AI guilds or found her own. Every member besides Reina is an AI adventurer.
// Optional save field `guild` {id, name, crest, role, lv, fund, contrib, coins, academy{stat:lv}, note, speaker, members,
// day, signed, gold, gems, hits, dmg, bossDone, box, reserved, envGot{}, envSent, week, bought{}}. Saves from the first
// pass hold `exp` and `skills{atk,hp,def}` instead of `lv` and `academy`; guildState() reads both. Daily counters reset
// at 00:00 UTC, the shop on Monday. All numbers are placeholders.
const guildRules={createGold:2000,maxLevel:10,memberBase:20,memberStep:10,levelExp:1000,
 signFund:200,signContrib:20,signCoins:20,signActivity:200,aiActivity:100,
 goldDonate:1000,goldTimes:3,goldFund:1000,goldGain:50,gemDonate:50,gemTimes:1,gemFund:1500,gemGain:150,
 bossHits:3,bossHp:60000,bossHpPow:10,bossCoins:100,bossXp:300,bossXpPerLv:3,reserveFund:300,academyCost:100,academyPerLevel:3,noteMax:120,speakerMax:60,
 envCost:100,envShares:5,envSendMax:3,envGain:50,awayDays:3,claimMs:36e5};
const guildUpFund=lv=>2000*lv*lv;
const guildSignBoxes=[{at:300,items:{chest1:1}},{at:500,items:{chest2:1,wish:1}}];
const guildAcademy=[{key:'attack',name:'ATK',step:100},{key:'health',name:'HP',step:1000},{key:'penetration',name:'ARP',step:30},{key:'defense',name:'DEF',step:75},
 {key:'dodge',name:'Dodge',step:.33},{key:'accuracy',name:'Accuracy',step:.33},{key:'attackPercent',name:'ATK%',step:1.25},{key:'healthPercent',name:'HP Bonus',step:1.25},
 {key:'damageBonus',name:'DMG Bonus',step:.75},{key:'defensePercent',name:'DEF Bonus',step:1.25},{key:'elementalAttack',name:'ELEM. ATK',step:50},{key:'elementalDefense',name:'ELEM. DEF',step:50}];
// Academy scale 2 (2026-12-18): 30 levels at most (3 a guild level); older saves (no `av`) had 50 levels at 3/5 of these steps.
const guildAcademyOld=50;
const guildAcademyKeys=new Set(guildAcademy.map(a=>a.key)),guildOldSkills={atk:'attack',hp:'health',def:'defense'};
const guildList=[{id:'dawn',name:'Dawnfeather',crest:0,exp:4200,members:['nyra','kael','wren','juno','lumi']},{id:'moon',name:'Moonbloom',crest:1,exp:2300,away:4,members:['vesper','briar','thane']},
 {id:'star',name:'Starwhisper',crest:2,exp:6900,members:['orin','pip','lumi','wren','juno','thane']}];
// Other AI guilds that only appear in the ranking.
const guildRivals=[{id:'thorn',name:'Thornveil',crest:3,lv:6},{id:'silver',name:'Silverbough',crest:1,lv:5},{id:'lark',name:'Lark Haven',crest:0,lv:3},{id:'ember',name:'Emberglade',crest:2,lv:7},{id:'mist',name:'Mistral Crown',crest:3,lv:4}];
const guildCrests=4,guildRoles=['Leader','Elder','Member'];
const guildNoteText='Welcome! Check in every day, donate and fight the Guild Beast together.',guildSpeakerText='The brave adventurer has logged in and signed in!';
const guildShop=[{id:'stonebag',price:40,lv:1,limit:5},{id:'wish',price:60,lv:1,limit:3},{id:'exp2',price:90,lv:2,limit:3},{id:'shardbag',price:120,lv:3,limit:3},
 {id:'chest2',price:200,lv:4,limit:2},{id:'gembox',price:260,lv:5,limit:2},{id:'petegg',price:400,lv:6,limit:1},{id:'chest3',price:800,lv:8,limit:1}];
// Guild Beast rewards by damage rank: a piece of the beast's tier in this quality, plus chests and guild coins.
// One reward for everybody who struck the beast (2026-12-26, user: "more players must never lower the reward of the others"); it was paid by damage place.
const guildBossRank=[{to:99,rank:3,items:{chest2:1,wish:1}}];
// Levels of the Beast (2026-12-26, user: strong guild bosses with several difficulties): the same day's damage goes on after it falls: it rises Fierce, then Ancient
// (`hp` = share of the first health the whole guild must have dealt by then). Every level reached pays everybody who struck. `g.bst` = extra levels paid today.
const guildBeastLevels=[{name:'Calm',hp:1},{name:'Fierce',hp:1.4,coins:60,items:{chest1:2}},{name:'Ancient',hp:1.9,coins:120,items:{chest2:1,gembox:1}}];
const guildEnvNotes=['Good luck, everyone!','Thanks for the help against the beast!','A little something for the brave.','Happy hunting, friends!','For our newest members!','May the wind carry you!'];
function guildLevel(exp){let lv=1,left=exp;while(lv<guildRules.maxLevel&&left>=guildRules.levelExp*lv){left-=guildRules.levelExp*lv;lv++}return {lv,into:left,need:lv>=guildRules.maxLevel?0:guildRules.levelExp*lv}}
const guildCap=lv=>guildRules.memberBase+guildRules.memberStep*lv;
const guildClean=(text,max)=>String(text).replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,max);
function guildState(s,now=Date.now()){
 const g=s.guild;if(!g)return null;
 const day=utcDay(now),today=g.day===day,week=utcWeek(now),academy={};
 for(const [k,n] of Object.entries(g.skills||{}))if(guildOldSkills[k])academy[guildOldSkills[k]]=n;
 Object.assign(academy,g.academy);
 if(g.av!==2)for(const k of Object.keys(academy))academy[k]=Math.min(guildAcademyCap(guildRules.maxLevel),Math.ceil(academy[k]*3/5));
 const out={...g,av:2,lv:g.lv??guildLevel(g.exp||0).lv,fund:g.fund??0,note:g.note??guildNoteText,speaker:g.speaker??guildSpeakerText,academy,day,signed:today&&g.signed,
  gold:today?g.gold:0,gems:today?g.gems:0,hits:today?g.hits:0,dmg:today?g.dmg:0,bossDone:today&&g.bossDone,bst:today?g.bst||0:0,box:today?g.box||0:0,reserved:g.role!==0||today&&!!g.reserved,
  envGot:today?{...g.envGot}:{},envSent:today?g.envSent||0:0,week,bought:g.week===week?{...g.bought}:{},members:[...g.members]};
 delete out.skills;delete out.exp;return out;
}
const guildPack=g=>{const out={...g};out.members=[...g.members];if(g.role!==0)delete out.reserved;return out};
const guildFresh=(t,role,members)=>({id:t.id,name:t.name,crest:t.crest,role,lv:t.lv,fund:t.fund||0,contrib:0,coins:0,academy:{},av:2,members,day:'',signed:false,gold:0,gems:0,hits:0,dmg:0,bossDone:false,week:'',bought:{}});
function guildJoin(s,id,now=Date.now()){
 const t=guildList.find(x=>x.id===id);if(!t||s.guild)return false;
 const lv=guildLevel(t.exp);s.guild=guildFresh({...t,lv:lv.lv,fund:lv.into*2},2,[...t.members]);s.guild.seen=utcDay(now);if(t.away)s.guild.vac=now;return true;
}
// Guild Master away (2026-12-18, like the reference): a leader who has not come in for `awayDays` UTC days loses the seat and
// becomes a Member; the seat stands empty (`vac` = since when) and any member may take it `claimMs` after that (here: her).
// An AI guild whose AI leader is away (`away` in guildList) has an empty seat from the moment she joins. Guilds never vanish.
const guildDays=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
function guildVisit(s,now=Date.now()){const g=s.guild;if(!g)return false;const d=utcDay(now);if(g.seen===d)return false;
 if(g.role===0&&g.id!=='own'&&g.seen&&guildDays(g.seen,d)>=guildRules.awayDays){g.role=2;g.vac=now}g.seen=d;return true}
const guildClaimIn=(s,now=Date.now())=>{const g=s.guild;return g&&g.vac!==undefined&&g.role!==0?Math.max(0,g.vac+guildRules.claimMs-now):null};
function guildClaimLead(s,now=Date.now()){if(guildClaimIn(s,now)!==0)return false;s.guild.role=0;delete s.guild.vac;return true}
function guildCreate(s,name,crest=0){
 const clean=String(name).replace(/[^A-Za-z0-9 '\-]/g,'').trim().slice(0,16);
 if(s.guild||clean.length<3||s.gold<guildRules.createGold||!Number.isInteger(crest)||crest<0||crest>=guildCrests)return false;
 s.gold-=guildRules.createGold;const friends=(s.social?.friends||['nyra','kael','pip']).slice(0,3);
 s.guild=guildFresh({id:'own',name:clean,crest,lv:1},0,friends);return true;
}
// Leaving keeps nothing: guild coins, contribution and academy levels stay with the guild.
function guildLeave(s){if(!s.guild)return false;if(s.guild.id==='own')delete s.gyard;delete s.guild;delete s.gvault;return true}
// In an AI guild the AI leader raises the level as soon as the fund allows it.
function guildGain(g,fund,contrib,coins){g.fund+=fund;g.contrib+=contrib;g.coins+=coins;
 while(g.role===2&&g.lv<guildRules.maxLevel&&g.fund>=guildUpFund(g.lv)){g.fund-=guildUpFund(g.lv);g.lv++}}
function guildUpgrade(s,now=Date.now()){const g=guildState(s,now);if(!g||g.role>1||g.lv>=guildRules.maxLevel||g.fund<guildUpFund(g.lv))return false;g.fund-=guildUpFund(g.lv);g.lv++;s.guild=guildPack(g);return true}
function guildNote(s,text,now=Date.now()){const g=guildState(s,now),t=guildClean(text,guildRules.noteMax);if(!g||g.role>1||!t)return false;g.note=t;s.guild=guildPack(g);return true}
function guildSpeaker(s,text,now=Date.now()){const g=guildState(s,now),t=guildClean(text,guildRules.speakerMax);if(!g||g.role>1||!t)return false;g.speaker=t;s.guild=guildPack(g);return true}
function guildSign(s,now=Date.now()){const g=guildState(s,now),r=guildRules;if(!g||g.signed)return false;g.signed=true;if(typeof trailTick==='function')trailTick('guildsign');guildGain(g,r.signFund,r.signContrib,r.signCoins);s.guild=guildPack(g);return true}
function guildDonate(s,kind,now=Date.now()){
 const g=guildState(s,now),r=guildRules;if(!g)return false;
 if(kind==='gold'){if(g.gold>=r.goldTimes||s.gold<r.goldDonate)return false;s.gold-=r.goldDonate;g.gold++;guildGain(g,r.goldFund,r.goldGain,r.goldGain)}
 else if(kind==='gems'){if(g.gems>=r.gemTimes||s.scales<r.gemDonate)return false;s.scales-=r.gemDonate;g.gems++;guildGain(g,r.gemFund,r.gemGain,r.gemGain)}
 else return false;
 s.guild=guildPack(g);return true;
}
// AI members: power, the hour they check in, today's contribution. Everything follows from their id and the day.
// AI guildmates' power follows the hero's level on the power scale (2026-12-16): .5-1.3x an on-curve player of it, +3% a guild level.
const guildFolkPower=(id,lv)=>{const L=typeof S!=='undefined'&&S?.xp!==undefined?globalThis.WonderProgress.level(S.xp):100;return Math.round(globalThis.WonderScale.power(L)*(.5+hashOf('pow'+id)%80/100)*(1+lv*.03))};
function guildPower(s,now=Date.now()){const g=guildState(s,now);if(!g)return 0;return stats(s).power+g.members.reduce((n,id)=>n+guildFolkPower(id,g.lv),0)}
function guildRanking(s,now=Date.now()){
 const g=guildState(s,now),mine=g?.id;
 const rows=[...guildList.map(t=>({id:t.id,name:t.name,crest:t.crest,lv:guildLevel(t.exp).lv,members:t.members.length+1,power:t.members.reduce((n,id)=>n+guildFolkPower(id,guildLevel(t.exp).lv),0)+30000})),
  ...guildRivals.map(t=>{const members=8+hashOf(t.id)%12;/* on the same power scale as every other guild (they stood at 0.3M beside 9B) */return {...t,members,power:Math.round(members*guildFolkPower('gp'+t.id,t.lv)*(.35+hashOf('gq'+t.id)%26/100))}})].filter(x=>x.id!==mine);
 if(g)rows.push({id:g.id,name:g.name,crest:g.crest,lv:g.lv,members:g.members.length+1,power:guildPower(s,now),mine:true});
 return rows.sort((a,b)=>b.power-a.power).map((x,i)=>({...x,rank:i+1}));
}
// Daily sign-in activity: her check-in plus the AI members who have checked in by now; two chests to open.
function guildActivity(s,now=Date.now()){
 const g=guildState(s,now);if(!g)return null;const hours=(now%864e5)/36e5;
 const ai=g.members.filter(id=>hashOf('sign'+id+g.day)%12<=hours).length,points=(g.signed?guildRules.signActivity:0)+ai*guildRules.aiActivity;
 return {points,ai,boxes:guildSignBoxes.map((b,i)=>({...b,ready:points>=b.at,claimed:!!(g.box&1<<i)}))};
}
function guildBoxClaim(s,i,now=Date.now()){
 const a=guildActivity(s,now),b=a?.boxes[i];if(!b||!b.ready||b.claimed)return null;
 const g=guildState(s,now);g.box|=1<<i;s.guild=guildPack(g);for(const [id,n] of Object.entries(b.items))bagAdd(s,id,n);return b.items;
}
// Red envelopes (Surprise Bags): AI members send a few every day, each split into five shares; one is kept for Reina.
// Her own bag costs prisms and is shared out among the AI members.
function guildEnvShares(id,total,n){const w=Array.from({length:n},(_,j)=>1+hashOf(id+'#'+j)%9),sum=w.reduce((a,b)=>a+b,0);return w.map(x=>Math.max(1,Math.round(total*x/sum)))}
function guildEnvelopes(s,now=Date.now()){
 const g=guildState(s,now);if(!g)return [];const r=guildRules,list=[];
 g.members.forEach((id,i)=>{const h=hashOf('env'+id+g.day);if(i>1&&h%3)return;
  const kind=h%4===0?'pearls':'gold',total=kind==='gold'?300+h%5*100:20+h%4*10,eid=id+'-'+g.day,shares=guildEnvShares(eid,total,r.envShares);
  const takers=g.members.filter(x=>x!==id).slice(0,r.envShares-1).map((x,j)=>({id:x,amount:shares[j]}));
  const got=g.envGot[eid];if(got)takers.push({id:'me',amount:got});
  list.push({id:eid,from:id,note:guildEnvNotes[h%guildEnvNotes.length],kind,total,shares:r.envShares,mineShare:shares[r.envShares-1],takers,claimed:!!got,left:r.envShares-takers.length});
 });
 for(let k=0;k<g.envSent;k++){const eid='me'+k+'-'+g.day,shares=guildEnvShares(eid,r.envCost,r.envShares);
  list.push({id:eid,from:'me',note:'From Reina, with love!',kind:'prisms',total:r.envCost,shares:r.envShares,takers:g.members.slice(0,r.envShares).map((x,j)=>({id:x,amount:shares[j]})),claimed:true,own:true,left:0})}
 for(const e of list){const best=[...e.takers].sort((a,b)=>b.amount-a.amount)[0];e.best=best?.id}
 return list;
}
function guildEnvClaim(s,id,now=Date.now()){
 const e=guildEnvelopes(s,now).find(x=>x.id===id);if(!e||e.own||e.claimed)return null;
 const g=guildState(s,now);g.envGot[id]=e.mineShare;s.guild=guildPack(g);
 if(e.kind==='gold')s.gold+=e.mineShare;else s.pearls=(s.pearls||0)+e.mineShare;return {kind:e.kind,amount:e.mineShare};
}
function guildEnvSend(s,now=Date.now()){
 const g=guildState(s,now),r=guildRules;if(!g||g.envSent>=r.envSendMax||(s.scales||0)<r.envCost)return false;
 s.scales-=r.envCost;g.envSent++;guildGain(g,r.envCost,r.envGain,0);s.guild=guildPack(g);return true;
}
// Guild Beast: one a day, of the tier Reina has reached. In her own guild the leader books it first (from the fund);
// AI guilds always have it booked. The AI members' damage grows through the day; her three hits add to it.
const guildBeastTier=s=>Math.min(maxTier,unlockedTier(s));
// Guild Beast HP on the power scale (2026-12-16): (`bossHpPow` 10 + 2 a guild level) x an on-curve player's power at her level
// (or her own power when higher).
function guildBossHp(s){const g=guildState(s);return g?Math.round(Math.max(globalThis.WonderScale.power(globalThis.WonderProgress.level(s.xp)),stats(s).power)*(guildRules.bossHpPow+2*g.lv)):0}
function guildReserve(s,now=Date.now()){const g=guildState(s,now);if(!g||g.reserved||g.role!==0||g.fund<guildRules.reserveFund)return false;g.fund-=guildRules.reserveFund;g.reserved=true;s.guild=guildPack(g);return true}
function guildAiDamage(s,now=Date.now()){
 const g=guildState(s,now);if(!g||!g.reserved)return (g?.members||[]).map(id=>({id,dmg:0}));const hp=guildBossHp(s)*(typeof GuildLife!=='undefined'?GuildLife.mul(s,now):1),hours=(now%864e5)/36e5;
 return g.members.map(id=>{const h=hashOf(g.id+id+g.day);return {id,dmg:Math.round(hp*(.08+(h%10)/100)*Math.min(1,hours/20))}});
}
function guildBoss(s,now=Date.now()){
 const g=guildState(s,now);if(!g)return null;const ai=guildAiDamage(s,now),hp=guildBossHp(s),total=ai.reduce((n,x)=>n+x.dmg,0)+g.dmg;
 const board=[...ai,{id:'me',dmg:g.dmg}].sort((a,b)=>b.dmg-a.dmg);
 const lv=guildBeastLevels.filter(x=>total>=hp*x.hp).length,next=guildBeastLevels[Math.min(lv,guildBeastLevels.length-1)],from=lv?guildBeastLevels[Math.min(lv,guildBeastLevels.length-1)-1].hp:0;
 return {level:lv,all:lv>=guildBeastLevels.length,name:next.name,barHp:hp*(next.hp-from),barLeft:Math.max(0,hp*next.hp-total),pays:!!g.dmg&&lv>0&&(!g.bossDone||(g.bst||0)<lv-1),hp,left:Math.max(0,hp-total),dead:total>=hp,board,rank:board.findIndex(x=>x.id==='me')+1,hits:g.hits,done:g.bossDone,reserved:g.reserved,tier:guildBeastTier(s)};
}
function guildHit(s,rng=Math.random,now=Date.now()){
 const g=guildState(s,now);if(!g||!g.reserved||g.hits>=guildRules.bossHits||guildBoss(s,now).all)return null;
 const dmg=Math.round(stats(s).power*(.8+rng()*.4)*1.5*(typeof MustDo!=='undefined'?MustDo.timedMul('guildhit',now):1)*(typeof GuildLife!=='undefined'?GuildLife.mul(s,now):1));g.hits++;g.dmg+=dmg;if(typeof trailTick==='function')trailTick('guildhit');guildGain(g,0,10,10);s.guild=guildPack(g);return dmg;
}
function guildBossClaim(s,rng=Math.random,now=Date.now()){
 const b=guildBoss(s,now),g=guildState(s,now);if(!b||!b.dead||!b.pays)return null;
 const more={coins:0,items:{},levels:[]};for(let i=(g.bst||0)+1;i<b.level;i++){const x=guildBeastLevels[i];more.coins+=x.coins;more.levels.push(x.name);for(const [id,n] of Object.entries(x.items))more.items[id]=(more.items[id]||0)+n}
 if(more.levels.length)g.bst=b.level-1;g.coins+=more.coins;for(const [id,n] of Object.entries(more.items))bagAdd(s,id,n);
 if(g.bossDone){s.guild=guildPack(g);return {extra:true,coins:more.coins,items:more.items,levels:more.levels,rank:b.rank,gear:null}}
 const prize=guildBossRank.find(x=>b.rank<=x.to);g.bossDone=true;g.coins+=guildRules.bossCoins;s.guild=guildPack(g);
 for(const [id,n] of Object.entries(prize.items))bagAdd(s,id,n);
 const gear=addDrop(s,b.tier,slots[Math.floor(rng()*slots.length)].id,prize.rank);
 if(typeof GuildAuction!=='undefined')GuildAuction.fromBeast(s,now);
 for(const [id,n] of Object.entries(prize.items))more.items[id]=(more.items[id]||0)+n;
 return {coins:guildRules.bossCoins+more.coins,items:more.items,levels:more.levels,rank:b.rank,gear:gear.uid?gear:null,quality:prize.rank};
}
function guildBuy(s,id,now=Date.now()){
 const g=guildState(s,now),w=guildShop.find(x=>x.id===id);if(!g||!w||g.lv<w.lv||(g.bought[id]||0)>=w.limit||g.coins<w.price)return false;
 g.coins-=w.price;g.bought[id]=(g.bought[id]||0)+1;s.guild=guildPack(g);bagAdd(s,id,1);return true;
}
// Academy: contribution points raise twelve stats for Reina; the cap grows with the guild level.
const guildAcademyCost=lv=>guildRules.academyCost*(lv+1);
const guildAcademyCap=lv=>lv*guildRules.academyPerLevel;
function guildLearn(s,key,now=Date.now()){
 const g=guildState(s,now);if(!g||!guildAcademyKeys.has(key))return false;const lv=g.academy[key]||0,cost=guildAcademyCost(lv);
 if(lv>=guildAcademyCap(g.lv)||g.contrib<cost)return false;g.contrib-=cost;g.academy[key]=lv+1;s.guild=guildPack(g);return true;
}
function guildBonus(s){const g=s.guild?guildState(s):null;if(!g)return {};const out={};for(const a of guildAcademy){const n=g.academy[a.key]||0;if(n)out[a.key]=Math.round(n*a.step*100)/100}return out}
function validGuild(g){
 if(g===undefined)return true;
 const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12,date=x=>x===''||typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x),opt=(x,f)=>x===undefined||f(x);
 const levels=(o,keys,max)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,n])=>keys.has(k)&&Number.isInteger(n)&&n>=0&&n<=max);
 const text=max=>x=>typeof x==='string'&&x.length>0&&x.length<=max&&!/[<>]/.test(x);
 return !!g&&typeof g==='object'&&!Array.isArray(g)&&(g.id==='own'||guildList.some(x=>x.id===g.id))&&typeof g.name==='string'&&g.name.length>=3&&g.name.length<=16&&/^[A-Za-z0-9 '\-]+$/.test(g.name)
  &&Number.isInteger(g.crest)&&g.crest>=0&&g.crest<guildCrests&&[0,1,2].includes(g.role)&&[g.contrib,g.coins,g.dmg].every(int)&&opt(g.exp,int)&&opt(g.fund,int)&&date(g.day)&&date(g.week)
  &&opt(g.lv,n=>Number.isInteger(n)&&n>=1&&n<=guildRules.maxLevel)&&(g.lv!==undefined||g.exp!==undefined)
  &&opt(g.note,text(guildRules.noteMax))&&opt(g.speaker,text(guildRules.speakerMax))&&opt(g.box,n=>Number.isInteger(n)&&n>=0&&n<1<<guildSignBoxes.length)
  &&opt(g.reserved,x=>typeof x==='boolean')&&opt(g.vac,n=>Number.isSafeInteger(n)&&n>=0)&&opt(g.seen,date)&&opt(g.envSent,n=>Number.isInteger(n)&&n>=0&&n<=guildRules.envSendMax)
  &&opt(g.envGot,o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).length<=20&&Object.entries(o).every(([k,n])=>k.length<=40&&int(n)&&n<=1e5))
  &&typeof g.signed==='boolean'&&typeof g.bossDone==='boolean'&&(g.bst===undefined||Number.isInteger(g.bst)&&g.bst>=0&&g.bst<guildBeastLevels.length)&&Number.isInteger(g.gold)&&g.gold>=0&&g.gold<=guildRules.goldTimes&&Number.isInteger(g.gems)&&g.gems>=0&&g.gems<=guildRules.gemTimes
  &&Number.isInteger(g.hits)&&g.hits>=0&&g.hits<=guildRules.bossHits
  &&opt(g.skills,o=>levels(o,new Set(Object.keys(guildOldSkills)),guildRules.maxLevel*2))&&opt(g.av,n=>n===2)&&opt(g.academy,o=>levels(o,guildAcademyKeys,g.av===2?guildAcademyCap(guildRules.maxLevel):guildAcademyOld))
  &&Array.isArray(g.members)&&g.members.length<=20&&new Set(g.members).size===g.members.length&&g.members.every(id=>Object.hasOwn(socialById,id))
  &&!!g.bought&&typeof g.bought==='object'&&Object.entries(g.bought).every(([id,n])=>guildShop.some(w=>w.id===id&&Number.isInteger(n)&&n>0&&n<=w.limit));
}
// ---- Sky Contest: Star Duel ----------------------------------------------------------------------------------------
// A two-week season (UTC days from `duelRules.anchor`): Qualification on days 1-3 (15 one-on-one auto-fights against AI
// adventurers, HP does not recover within a day; points for winning, for the foe's strength and for HP left), the top
// 160 of the field reach the Group stage on day 4 (ten in a group, everyone fights everyone, top two go on), the Peak
// Game on day 5 (32 players, five knock-out rounds, HP carries from match to match, bets on other matches and a
// champion guess), then the results and rewards by mail. Everyone else is an AI adventurer. Optional save field
// `duel` {season, n, w, pts, hp, hpDay, insp, auto, g[], p[], php, bets{round:slot}, guess, done}. Placeholders.
const duelRules={anchor:Date.UTC(2026,10,21),period:14,qualDays:3,groupDay:3,peakDay:4,matches:15,promote:160,field:1200,groupSize:10,peakSize:32,peakRounds:5,
 peakHours:4,peakRest:.6,ptsLow:30,ptsTop:460,ptsExp:3.7,powLow:.66,powTop:.3,inspCost:45,inspStep:7,inspMax:5,winBase:20,winPower:10,winHp:10,lossPts:5,groupWin:3,betStake:1000,betPay:2.5,guessPay:5000};
const duelPart={exp1:1,gold1:1};
const duelRanks=[{to:1,label:'Champion',items:{chest3:2,gembox:2,wish:5}},{to:2,label:'Runner-up',items:{chest3:1,gembox:2,wish:3}},{to:4,label:'Top 4',items:{chest2:2,gembox:1,wish:2}},
 {to:8,label:'Top 8',items:{chest2:1,gembox:1}},{to:16,label:'Top 16',items:{chest2:1,shardbag:1}},{to:32,label:'Top 32',items:{chest1:2,shardbag:1}},{to:160,label:'Top 160',items:{chest1:1,stonebag:1}},
 {to:1e9,label:'Participant',items:{stonebag:1}}];
const duelNames=['Bjorn','Mira','Talon','Seren','Rook','Ilsa','Kestrel','Faye','Corin','Liora','Dax','Nim','Ysolde','Garrick','Pell','Ondine','Marco','Mawi','Sable','Quill'];
function duelSeason(now=Date.now()){
 const r=duelRules,d=Math.floor((now-r.anchor)/864e5),season=Math.floor(d/r.period),day=d-season*r.period,start=r.anchor+season*r.period*864e5;
 const stage=day<r.qualDays?'qual':day===r.groupDay?'group':day===r.peakDay?'peak':'rest';
 return {season,day,start,stage,hours:(now-start-day*864e5)/36e5};
}
// The AI field: final qualification points, power (relative to Reina's) and a name, all from the season and the slot.
const duelMix=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0};
function duelAi(season,i){const h=hashOf('duel'+season+':'+i),u=(h%1000)/1000,m=duelMix(h+i*7919);return {i,name:duelNames[m%duelNames.length]+' S-'+(5000+Math.floor(m/97)%400),pts:Math.round(duelRules.ptsLow+duelRules.ptsTop*u**duelRules.ptsExp),pow:duelRules.powLow+u*duelRules.powTop+(h%7)/100}}
function duelField(season){const out=[];for(let i=0;i<duelRules.field;i++)out.push(duelAi(season,i));return out}
function duelState(s,now=Date.now()){
 const se=duelSeason(now),v=s.duel&&s.duel.season===se.season?s.duel:{},today=utcDay(now);
 return {...se,n:v.n||0,w:v.w||0,pts:v.pts||0,hp:v.hpDay===today?v.hp??100:100,hpDay:today,insp:v.insp||0,auto:!!v.auto,g:[...(v.g||[])],p:[...(v.p||[])],php:v.php??100,
  bets:{...v.bets},guess:v.guess,done:v.done||0};
}
function duelPack(s,v){const out={season:v.season,n:v.n,w:v.w,pts:v.pts,hp:v.hp,hpDay:v.hpDay,insp:v.insp,g:v.g,p:v.p,php:v.php,bets:v.bets,done:v.done};if(v.auto)out.auto=true;if(v.guess!==undefined)out.guess=v.guess;s.duel=out}
// Qualification ranking: the AI field gathers its points over the three days.
function duelQualRank(s,now=Date.now()){
 const v=duelState(s,now),r=duelRules,prog=v.stage==='qual'?Math.min(1,(now-v.start)/(r.qualDays*864e5)):1,field=duelField(v.season);
 const ai=field.map(a=>({...a,now:Math.round(a.pts*Math.min(1,prog*(.75+(hashOf('qp'+a.i)%50)/100)))})).sort((a,b)=>b.now-a.now||a.i-b.i);
 const rank=v.n?1+ai.filter(a=>a.now>v.pts).length:0;
 return {rank,top:ai.slice(0,30),qualified:v.n>0&&rank<=r.promote&&v.stage!=='qual',open:v.stage==='qual'};
}
// Measured (2026-12-26, 100 simulated days, four kinds of players): health carried from match to match, one defeat ended the day, about 5 of the
// 15 matches were ever fought and nobody ever reached the group stage. Now every qualification match starts at full health, the field scores and
// stands closer to her (`pts*`, `pow*`), and between the rounds of the Peak Game `peakRest` of the lost health comes back.
// One duel: turn by turn until one side falls. Inspiration lowers the damage Reina takes.
function duelSim(me,op,rng=Math.random){
 const maxA=me.power*12,maxB=op.power*12;let a=maxA*me.hp,b=maxB*op.hp;const hits=[];
 for(let t=0;t<40&&a>0&&b>0;t++){const mine=t%2===0,dmg=Math.round((mine?me.power*(me.boost||1):op.power)*(2.2+rng()*1.2)*(mine?1:1-(me.red||0)));if(mine)b-=dmg;else a-=dmg;hits.push({mine,dmg,a:Math.max(0,a)/maxA,b:Math.max(0,b)/maxB})}
 const ha=Math.max(0,a)/maxA,hb=Math.max(0,b)/maxB;return {win:ha>0&&(hb<=0||ha>=hb),hp:ha,opHp:hb,hits};
}
// PvP by stats (2026-12-19): Star Duel fights are played from her real stats against a stat sheet of the rival's build (Pvp.duel);
// Inspiration adds DMG Reduction, Duelist's Art adds ATK. duelSim stays as the fallback without pvp.js.
function duelFight(s,me,op,rng){if(typeof Pvp==='undefined')return duelSim(me,op,rng);const A=Pvp.scaleTo(Pvp.from(stats(s),s.name,s),me.power);A.atk*=me.boost||1;A.dmgR=Math.min(80,A.dmgR+(me.red||0)*100);const B=Pvp.ai(op.power,hashOf('duelfoe:'+(op.name||'')),op.name);const f=Pvp.duel(A,B,Math.floor(rng()*1e9),me.hp);f.me=A;f.them=B;f.build=Pvp.build(hashOf('duelfoe:'+(op.name||'')));return f}
const duelRed=v=>v.insp*duelRules.inspStep/100;
const duelBoost=s=>1+guardTalents(s).duelist*talentNums.duelist;
function duelInspire(s,count=1,now=Date.now()){
 const v=duelState(s,now),r=duelRules,n=Math.min(count,r.inspMax-v.insp);if(n<1||(s.scales||0)<n*r.inspCost)return 0;
 s.scales-=n*r.inspCost;v.insp+=n;duelPack(s,v);return n;
}
function duelAuto(s,on,now=Date.now()){const v=duelState(s,now);v.auto=!!on;duelPack(s,v);return v.auto}
function duelAutoBuy(s,now){const v=duelState(s,now);if(v.auto&&v.insp<duelRules.inspMax)duelInspire(s,duelRules.inspMax-v.insp,now)}
// The rival of the next qualification match (the same one duelQualFight will meet).
function duelNext(s,now=Date.now()){const v=duelState(s,now),r=duelRules;if(v.stage!=='qual'||v.n>=r.matches)return null;const a=duelAi(v.season,hashOf('q'+v.season+':'+v.n)%r.field);return {name:a.name,power:Math.max(1,Math.round(stats(s).power*a.pow))}}
function duelQualFight(s,rng=Math.random,now=Date.now()){
 duelAutoBuy(s,now);const v=duelState(s,now),r=duelRules;if(v.stage!=='qual'||v.n>=r.matches)return null;
 const power=stats(s).power,foe=duelAi(v.season,hashOf('q'+v.season+':'+v.n)%r.field),opPower=Math.max(1,Math.round(power*foe.pow));
 const f=duelFight(s,{power,hp:1,red:duelRed(v),boost:duelBoost(s)},{power:opPower,hp:1,name:foe.name},rng);
 const pts=f.win?r.winBase+Math.round(r.winPower*Math.min(2,opPower/power))+Math.round(r.winHp*f.hp):r.lossPts;
 v.n++;if(f.win)v.w++;v.pts+=pts;if(typeof trailTick==='function')trailTick('contest');duelPack(s,v);for(const [id,k] of Object.entries(duelPart))bagAdd(s,id,k);
 return {...f,pts,foe:{name:foe.name,power:opPower},items:duelPart};
}
// Group stage: Reina (slot 0) and nine AI adventurers ranked near her; a round-robin by the circle method.
function duelGroup(s,now=Date.now()){
 const v=duelState(s,now),q=duelQualRank(s,now),r=duelRules,power=stats(s).power;if(!q.qualified)return null;
 const field=duelField(v.season).sort((a,b)=>b.pts-a.pts||a.i-b.i),near=Math.min(field.length-10,Math.max(0,q.rank-5));
 const members=[{me:true,name:'me',power},...field.slice(near,near+r.groupSize-1).map(a=>({name:a.name,i:a.i,power:Math.round(power*a.pow)}))];
 const rounds=[];const ring=members.map((_,i)=>i);
 for(let k=0;k<r.groupSize-1;k++){const pairs=[];for(let j=0;j<r.groupSize/2;j++)pairs.push([ring[j],ring[r.groupSize-1-j]]);rounds.push(pairs);ring.splice(1,0,ring.pop())}
 const shown=v.stage==='group'?v.g.length:r.groupSize-1,table=members.map(m=>({...m,pts:0,won:0,lost:0}));
 rounds.forEach((pairs,k)=>{if(k>=shown)return;for(const [a,b] of pairs){let aw;
  if(a===0||b===0){const res=v.g[k];aw=a===0?res===1:res!==1}else{const pa=members[a].power,pb=members[b].power;aw=(hashOf('g'+v.season+':'+k+':'+a)%1000)/1000<pa/(pa+pb)}
  const w=aw?a:b,l=aw?b:a;table[w].pts+=r.groupWin;table[w].won++;table[l].lost++}});
 const standing=[...table].sort((x,y)=>y.pts-x.pts||y.power-x.power);
 const next=v.stage==='group'&&v.g.length<r.groupSize-1?rounds[v.g.length].map(p=>p.includes(0)?p[0]===0?p[1]:p[0]:null).find(x=>x!==null):null;
 return {members,table,standing,next,done:v.stage!=='qual'&&v.stage!=='group'||v.g.length>=r.groupSize-1,top2:standing.slice(0,2).some(m=>m.me)};
}
function duelGroupFight(s,rng=Math.random,now=Date.now()){
 duelAutoBuy(s,now);const v=duelState(s,now),gr=duelGroup(s,now);if(v.stage!=='group'||!gr||gr.next===null)return null;
 const foe=gr.members[gr.next],f=duelFight(s,{power:gr.members[0].power,hp:1,red:duelRed(v),boost:duelBoost(s)},{power:foe.power,hp:1,name:foe.name},rng);
 v.g.push(f.win?1:0);duelPack(s,v);return {...f,foe:{name:foe.name,power:foe.power}};
}
// Peak Game: 32 players in a knock-out bracket. Reina takes slot 0 if she finished top two of her group.
function duelPeak(s,now=Date.now()){
 const v=duelState(s,now),r=duelRules,gr=v.day>=r.peakDay?duelGroup(s,now):null,inn=!!(gr&&gr.top2&&gr.done),power=stats(s).power;
 const field=duelField(v.season).sort((a,b)=>b.pts-a.pts||a.i-b.i).slice(0,r.peakSize);
 const players=field.map(a=>({name:a.name,i:a.i,power:Math.round(power*a.pow)}));if(inn)players[0]={me:true,name:'me',power};
 const rounds=[];let alive=players.map((_,k)=>k);
 for(let k=0;k<r.peakRounds;k++){
  const herIn=inn&&alive.includes(0),revealed=v.day>r.peakDay||v.stage==='peak'&&(v.hours>=r.peakHours*(k+1)||herIn&&v.p.length>k),matches=[];
  for(let j=0;j<alive.length;j+=2){const a=alive[j],b=alive[j+1],mine=inn&&(a===0||b===0),other=a===0?b:a;let win;
   if(mine)win=v.p.length>k?(v.p[k]===1?0:other):revealed?other:null;
   else{const pa=players[a].power,pb=players[b].power;win=(hashOf('p'+v.season+':'+k+':'+a)%1000)/1000<pa/(pa+pb)?a:b}
   matches.push({a,b,mine,win:revealed||mine?win:null})}
  rounds.push({k,matches,revealed});if(!revealed)break;alive=matches.map(m=>m.win);
 }
 const mineAll=rounds.flatMap(rd=>rd.matches.filter(m=>m.mine)),lostAt=mineAll.findIndex(m=>m.win!==null&&m.win!==0);
 const meAlive=inn&&lostAt<0,myRound=meAlive?rounds.findIndex(rd=>rd.matches.some(m=>m.mine&&m.win===null)):-1;
 const final=rounds.length===r.peakRounds&&rounds[r.peakRounds-1].revealed?rounds[r.peakRounds-1].matches[0].win:null;
 return {players,rounds,inn,meAlive,myRound,lostAt,champion:final,php:v.php};
}
function duelPeakFight(s,rng=Math.random,now=Date.now()){
 duelAutoBuy(s,now);const v=duelState(s,now),pk=duelPeak(s,now);if(v.stage!=='peak'||!pk.inn||pk.myRound<0||v.hours>=duelRules.peakHours*(pk.myRound+1)||v.php<=0)return null;
 const m=pk.rounds[pk.myRound].matches.find(x=>x.a===0||x.b===0),foe=pk.players[m.a===0?m.b:m.a];
 const f=duelFight(s,{power:pk.players[0].power,hp:v.php/100,red:duelRed(v),boost:duelBoost(s)},{power:foe.power,hp:1,name:foe.name},rng);
 v.p.push(f.win?1:0);v.php=f.win?Math.max(1,Math.round((f.hp+(1-f.hp)*duelRules.peakRest)*100)):0;duelPack(s,v);return {...f,foe:{name:foe.name,power:foe.power},round:pk.myRound};
}
// Bets: before a round is revealed, stake gold on one AI player of an AI match; a right guess pays stake x betPay.
function duelBet(s,round,slot,now=Date.now()){
 const v=duelState(s,now),pk=duelPeak(s,now),rd=pk.rounds[round],r=duelRules;if(v.stage!=='peak'||!rd||rd.revealed||Object.hasOwn(v.bets,round)||s.gold<r.betStake)return false;
 const m=rd.matches.find(x=>x.a===slot||x.b===slot);if(!m||m.a===0&&pk.inn||m.b===0&&pk.inn)return false;
 s.gold-=r.betStake;v.bets[round]=slot;duelPack(s,v);return true;
}
function duelGuess(s,slot,now=Date.now()){const v=duelState(s,now),pk=duelPeak(s,now);if(v.day>duelRules.peakDay||v.guess!==undefined||pk.rounds[3]?.revealed||!Number.isInteger(slot)||slot<0||slot>=duelRules.peakSize)return false;v.guess=slot;duelPack(s,v);return true}
// Her place in the season (null while it is still open) and the settlement: bets, the guess, and the rewards by mail.
function duelPlace(s,now=Date.now()){
 const v=duelState(s,now),r=duelRules;if(!v.n)return null;const q=duelQualRank(s,now);if(v.stage==='qual')return null;if(!q.qualified)return q.rank;
 const gr=duelGroup(s,now);if(!gr.done)return null;if(!gr.top2)return Math.min(r.promote,Math.max(33,q.rank));
 const pk=duelPeak(s,now);if(pk.lostAt>=0)return [32,16,8,4,2][pk.lostAt];return pk.champion===0?1:null;
}
function duelSettle(s,now=Date.now()){
 const v=duelState(s,now),r=duelRules,pk=duelPeak(s,now),paid={gold:0,mail:null};
 for(const [k,slot] of Object.entries(v.bets)){const bit=1<<k,rd=pk.rounds[k];if(v.done&bit||!rd?.revealed)continue;const m=rd.matches.find(x=>x.a===slot||x.b===slot);v.done|=bit;if(m&&m.win===slot){const g=Math.round(r.betStake*r.betPay);s.gold+=g;paid.gold+=g}}
 if(v.guess!==undefined&&!(v.done&32)&&pk.champion!==null){v.done|=32;if(pk.champion===v.guess){s.gold+=r.guessPay;paid.gold+=r.guessPay}}
 const place=duelPlace(s,now);
 if(place!==null&&!(v.done&64)&&(v.day>r.peakDay)){const row=duelRanks.find(x=>place<=x.to);v.done|=64;
  const sv=socialState(s,now);mailSend(sv,{title:'Star Duel: '+row.label,from:'Arena Herald',text:'Your Star Duel season ended at place '+place+'. Here are your rewards.',items:row.items},now);s.social=socialPack(sv);paid.mail=row}
 if(v.done!==(s.duel?.season===v.season?s.duel.done||0:0)||paid.gold)duelPack(s,v);return paid;
}
function validDuel(v){
 if(v===undefined)return true;const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max,r=duelRules;
 return !!v&&typeof v==='object'&&!Array.isArray(v)&&Number.isInteger(v.season)&&int(v.n,r.matches)&&int(v.w,v.n)&&int(v.pts,1e5)&&int(v.hp,100)&&typeof v.hpDay==='string'&&v.hpDay.length<=10
  &&int(v.insp,r.inspMax)&&(v.auto===undefined||v.auto===true)&&Array.isArray(v.g)&&v.g.length<r.groupSize&&v.g.every(x=>x===0||x===1)&&Array.isArray(v.p)&&v.p.length<=r.peakRounds&&v.p.every(x=>x===0||x===1)
  &&int(v.php,100)&&!!v.bets&&typeof v.bets==='object'&&Object.entries(v.bets).every(([k,x])=>/^[0-4]$/.test(k)&&int(x,r.peakSize-1))&&(v.guess===undefined||int(v.guess,r.peakSize-1))&&int(v.done,127);
}
// ---- Crown Sets and the Crown Boutique ------------------------------------------------------------------------
// (user photos 2026-11-22). A set has five pieces: outfit (a dress), hair accessory (a hairstyle), weapon (a bow), chat
// bubble and avatar frame. Owning a piece activates its stats for good (worn or not); five pieces add the set bonus;
// every extra copy of a piece adds a star to the set (up to 10, +5% of the set's piece stats each). Pieces are sold in
// the Crown Boutique for prisms (the reference sells them for money; this prototype has in-game currency only):
// one set rotates every four days, each pack has a purchase limit per rotation. Buying a piece also unlocks the dress,
// hairstyle or bow in the wardrobe. Optional save field `supreme` {own{"set:piece":copies}, bubble, frame,
// sale{period, bought{piece:n}}}. All numbers are placeholders.
// Packs are not limited (user: "they are sold for real money, buy as many as you like"); `limit` is no longer used.
const supremePieces=[{id:'outfit',name:'Outfit',pack:'Outfit Pack',tab:0},{id:'hair',name:'Hair Accessory',pack:'Hair Accessory Pack',tab:0},
 {id:'weapon',name:'Weapon',pack:'Weapon Pack',tab:1},{id:'wings',name:'Wings',pack:'Wings Pack',tab:1},{id:'bubble',name:'Chat Bubble',pack:'Chat Bubble Pack',tab:2},{id:'frame',name:'Avatar Frame',pack:'Avatar Pack',tab:2}];
// Each set has its own exclusive gown and matching wings (painted for the sets, never sold for gold), plus a hairstyle
// and a bow from the wardrobe. Set ids stay as first published (saves keep "ember:outfit" etc.).
const supremeSets=[
 {id:'ember',name:'Phoenix Empress',title:'Flame Herald',dress:'phoenix',wings:'fashion-wing-21',hair:20,bow:15,hue:'#ff7a3a',hue2:'#ffd36b',fx:'ember'},
 {id:'frost',name:'Crystal Snow Queen',title:'Snow Regent',dress:'snowqueen',wings:'fashion-wing-22',hair:17,bow:19,hue:'#7fc8ff',hue2:'#e8f6ff',fx:'snow'},
 {id:'jade',name:'Peacock Jade',title:'Jade Sovereign',dress:'peacock',wings:'fashion-wing-23',hair:16,bow:23,hue:'#2fc0b0',hue2:'#ffd36b',fx:'feather'},
 {id:'star',name:'Starlit Galaxy',title:'Star Seer',dress:'galaxy',wings:'fashion-wing-24',hair:18,bow:21,hue:'#8a6aff',hue2:'#c8d8ff',fx:'star'},
 {id:'mermaid',name:'Mermaid Princess',title:'Pearl of the Tides',dress:'mermaid',wings:'fashion-wing-25',hair:22,bow:16,hue:'#3fd0d8',hue2:'#e8d8ff',fx:'bubble'},
 {id:'icequeen',name:'Ice Queen',title:'Winter Sovereign',dress:'icequeen',wings:'fashion-wing-26',hair:14,bow:2,hue:'#3f6aff',hue2:'#dff0ff',fx:'crystal'},
 {id:'love',name:'Sweetheart',title:'Heart of Roses',dress:'sweetheart',wings:'fashion-wing-27',hair:8,bow:10,hue:'#ff5a8a',hue2:'#ffd0e0',fx:'heart'},
 {id:'skydragon',name:'Celestial Dragon Empress',title:'Azure Dragon Sovereign',dress:'dragonempress',wings:'fashion-wing-39',hair:19,bow:64,hue:'#3f8aff',hue2:'#ffd56b',fx:'spark'}];
// Paid pieces (user: "bought for real money, so the stats must be better"): strong flat stats plus a percentage that
// keeps them useful at any level. Every extra copy of a piece is a tier for THAT piece (T1..T5): each tier adds its
// full stats once more, as in the reference (4 copies = T3 = 4 x the stats). The set row of 10 stars shows the stars of all its pieces together. Placeholders, tuned later.
const supremeStats={outfit:{attack:150,health:6000,defense:150,healthPercent:3},hair:{attack:300,defense:150,penetration:150,defensePercent:3},
 weapon:{attack:300,health:3000,penetration:150,attackPercent:3},wings:{attack:200,health:4000,defense:100,damageBonus:3},
 bubble:{attack:300,defense:150,penetration:150,critResistance:3},frame:{attack:300,defense:150,penetration:150,crit:2}};
// showPct (economy pass 2026-12-13): every Crown Boutique piece also gives All Stats Bonus (finalPercent: ATK, HP and DEF after every other
// bonus), so a EUR 10.99 piece stays a ~4% jump at any level (its flat stats alone fell to ~0.3% of a day-90 player's power); the full
// set adds 10% more. Placeholders.
const supremeRules={showPct:{finalPercent:4},setBonus:{attack:200,attackPercent:8,healthPercent:8,finalPercent:10},starStep:1,pieceStars:5,maxStars:10,eur:10.99,oldEur:31.99,prisms:680,saleStart:Date.UTC(2026,10,14),saleDays:4};
const supremeById=Object.fromEntries(supremeSets.map(x=>[x.id,x])),supremePieceIds=supremePieces.map(p=>p.id);
// Avatar frames of their own (user photos of the reference's Avatar tab: many themed frames, each with stats and
// tiers). Kept in S.supreme.frames {id: copies}; the worn frame (S.supreme.frame) is a set id or one of these. Owning a
// frame activates its stats for good; every further copy is a tier (T1..T20), each tier adds the base stats once more.
// Fashion themes are the WEAK, plentiful line (user: "these are not Crown Sets, they are weak, but even weak ones there
// must be many so there is a choice"): only SR and SSR, all for gold, stats well below the Crown Set pieces.
const themeRarStats={sr:{attack:100,health:1500,defense:40},ssr:{attack:140,health:2000,defense:55}};
const themeRarPrice={sr:{gold:5000},ssr:{gold:12000}};
const avatarFrames=[
 ['starmoon','Star-Moon','ssr'],['inferno','Inferno Charm','ssr'],['arcade','Arcade','ssr'],['fairy','Fairy Garden','ssr'],
 ['lantern','Lantern Festival','ssr'],['seaside','Seaside','ssr'],['idol','Idol Stage','ssr'],['ocean','Ocean Wave','ssr'],['hourglass','Hourglass','ssr'],
 ['rose','Rose Balloon','sr'],['dragonling','Dragonling Gift','sr'],['pumpkin','Pumpkin Night','sr'],['harvest','Harvest','sr'],['pirate','Pirate Cove','sr'],
 ['clockwork','Clockwork','sr'],['holly','Winter Holly','sr'],
 // third pass: 24 more themes
 ['melody','Melody','ssr'],['northlight','Northern Lights','ssr'],['royal','Royal Court','ssr'],['knight','Silver Knight','ssr'],['storm','Thunderstorm','ssr'],
 ['gem','Crystal Gems','ssr'],['gothic','Gothic Rose','ssr'],['lotus','Lotus Pond','ssr'],
 ['sakura','Sakura Spring','sr'],['meadow','Daisy Meadow','sr'],['candy','Candy Land','sr'],['teaparty','Tea Party','sr'],['bunny','Spring Bunny','sr'],
 ['carnival','Carnival','sr'],['library','Grand Library','sr'],['snowfall','Snowfall','sr'],['oasis','Desert Oasis','sr'],['tropic','Tropical Bloom','sr'],
 ['papillon','Butterfly Dream','sr'],['kitty','Kitty Cafe','sr'],['foxwood','Fox Forest','sr'],['owl','Night Owl','sr'],['honey','Honey Bee','sr'],['rainbow','Rainbow Sky','sr']
].map(([id,name,rar])=>({id,name,rar,price:themeRarPrice[rar],stats:themeRarStats[rar]}));
// Fashion themes (user photos of the reference's Adventure Shop: a frame and a bubble come as a pair, with a gown and a
// weapon of the same theme). Every own frame has a bubble, a gown (dress id 'th'+id, painted on the base body like the
// other gowns, in the wardrobe) and a bow (weapon style number) of its theme.
const themeBows={rose:24,dragonling:25,pumpkin:26,harvest:27,pirate:28,clockwork:29,holly:30,lantern:31,seaside:32,idol:33,ocean:34,hourglass:35,arcade:36,inferno:37,fairy:38,starmoon:39,
 sakura:40,meadow:41,candy:42,teaparty:43,bunny:44,carnival:45,library:46,melody:47,snowfall:48,northlight:49,oasis:50,tropic:51,papillon:52,kitty:53,
 foxwood:54,royal:55,knight:56,owl:57,storm:58,gem:59,honey:60,rainbow:61,gothic:62,lotus:63};
for(const f of avatarFrames){f.dress='th'+f.id;f.bow=themeBows[f.id]}
const themeOfDress=id=>avatarFrames.find(f=>f.dress===id)||null,themeOfBow=n=>avatarFrames.find(f=>f.bow===n)||null;
const bubbleStatsBy={sr:{health:1200,defense:50,penetration:50},ssr:{health:1600,defense:70,penetration:70}};
const chatBubbles=avatarFrames.map(f=>({id:f.id,name:f.name,rar:f.rar,price:f.price,dress:f.dress,bow:f.bow,stats:bubbleStatsBy[f.rar]}));
const decoKinds={frame:{list:avatarFrames,store:'frames'},bubble:{list:chatBubbles,store:'bubbles'}};
const frameRules={maxTier:20},frameById=Object.fromEntries(avatarFrames.map(x=>[x.id,x])),bubbleById=Object.fromEntries(chatBubbles.map(x=>[x.id,x]));
const decoById=kind=>kind==='frame'?frameById:bubbleById;
const decoCopies=(s,kind,id)=>(s.supreme?.[decoKinds[kind].store]||{})[id]||0;
const decoTier=(s,kind,id)=>Math.min(frameRules.maxTier,Math.max(0,decoCopies(s,kind,id)-1));
function decoStats(kind,id,tier=0){const out={};for(const [k,n] of Object.entries(decoById(kind)[id]?.stats||{}))out[k]=Math.round(n*(1+tier)*100)/100;return out}
// One more copy: the first activates it (and wears it if nothing of its kind is worn), later ones raise its tier.
function decoBuy(s,kind,id,now=Date.now()){
 const f=decoById(kind)[id];if(!f||decoCopies(s,kind,id)&&decoTier(s,kind,id)>=frameRules.maxTier)return null;
 const cur=f.price.gold?'gold':'scales',cost=f.price[cur];if((s[cur]||0)<cost)return null;
 const v=supremeState(s,now),st=decoKinds[kind].store;s[cur]-=cost;v[st][id]=(v[st][id]||0)+1;if(!v[kind])v[kind]=id;supremePack(s,v);
 return {id,copies:v[st][id],tier:decoTier(s,kind,id),cost,cur};
}
const frameCopies=(s,id)=>decoCopies(s,'frame',id),frameTier=(s,id)=>decoTier(s,'frame',id),frameStats=(id,t)=>decoStats('frame',id,t),frameBuy=(s,id,now)=>decoBuy(s,'frame',id,now);
function supremeSale(now=Date.now()){
 const r=supremeRules,len=r.saleDays*864e5,period=Math.floor((now-r.saleStart)/len);
 return {period,set:supremeSets[((period%supremeSets.length)+supremeSets.length)%supremeSets.length],end:r.saleStart+(period+1)*len};
}
function supremeState(s,now=Date.now()){
 const v=s.supreme||{},sale=supremeSale(now),same=v.sale?.period===sale.period;
 return {own:{...v.own},frames:{...v.frames},bubbles:{...v.bubbles},bubble:v.bubble||'',frame:v.frame||'',sale:{period:sale.period,bought:same?{...v.sale.bought}:{}}};
}
function supremePack(s,v){const out={own:v.own,sale:v.sale};if(v.frames&&Object.keys(v.frames).length)out.frames=v.frames;if(v.bubbles&&Object.keys(v.bubbles).length)out.bubbles=v.bubbles;if(v.bubble)out.bubble=v.bubble;if(v.frame)out.frame=v.frame;s.supreme=out}
const supremeCopies=(s,setId,piece)=>(s.supreme?.own||{})[setId+':'+piece]||0;
const supremeCount=(s,setId)=>supremePieceIds.filter(p=>supremeCopies(s,setId,p)>0).length;
const supremePieceStars=(s,setId,piece)=>Math.min(supremeRules.pieceStars,Math.max(0,supremeCopies(s,setId,piece)-1));
const supremeStars=(s,setId)=>Math.min(supremeRules.maxStars,supremePieceIds.reduce((n,p)=>n+Math.max(0,supremeCopies(s,setId,p)-1),0));
function supremePieceStats(setId,piece,stars=0){const out={};for(const [k,n] of Object.entries(supremeStats[piece]))out[k]=Math.round(n*(1+stars*supremeRules.starStep)*100)/100;return {...out,...supremeRules.showPct}}
function supremeBonus(s){
 const out={},add=o=>{for(const [k,n] of Object.entries(o))out[k]=Math.round(((out[k]||0)+n)*100)/100};
 if(!s.supreme)return out;
 for(const set of supremeSets){let n=0;
  for(const p of supremePieceIds)if(supremeCopies(s,set.id,p)>0){n++;add(supremePieceStats(set.id,p,supremePieceStars(s,set.id,p)))}
  if(n===supremePieceIds.length)add(supremeRules.setBonus)}
 for(const kind of ['frame','bubble'])for(const f of decoKinds[kind].list)if(decoCopies(s,kind,f.id))add(decoStats(kind,f.id,decoTier(s,kind,f.id)));
 return out;
}
// A pack is a REAL-MONEY top-up (user 2026-12-06, photos of the reference's Crown Boutique: EUR 10.99 = the UR piece + 680
// prisms, the same prisms the plain top-up gives for that price, so the piece is the bonus for players who top up
// without playing the gacha). Called only once a payment succeeded (payment is NOT connected). One copy of the piece
// + `prisms`; the first copy also unlocks the wardrobe item.
function supremeBuy(s,piece,now=Date.now()){
 const v=supremeState(s,now),sale=supremeSale(now),p=supremePieces.find(x=>x.id===piece),r=supremeRules;
 if(!p)return null;
 s.scales=(s.scales||0)+r.prisms;v.sale.bought[piece]=(v.sale.bought[piece]||0)+1;
 const key=sale.set.id+':'+piece,first=!v.own[key];v.own[key]=(v.own[key]||0)+1;supremePack(s,v);
 if(first){const set=sale.set;
  if(piece==='outfit'){s.costumes??={};s.costumes.owned??=[];if(!s.costumes.owned.includes(set.dress))s.costumes.owned.push(set.dress)}
  if(piece==='wings'){s.reinaFashion??={owned:0,equipped:0};s.reinaFashion.wingSkins=[...new Set([...(s.reinaFashion.wingSkins||[]),set.wings])]}
  if(piece==='hair'||piece==='weapon'){s.atelier??={owned:[]};s.atelier.owned??=[];const id=piece+(piece==='hair'?set.hair:set.bow);if(!s.atelier.owned.includes(id))s.atelier.owned.push(id)}
  if(piece==='bubble'&&!v.bubble||piece==='frame'&&!v.frame){v[piece]=set.id;supremePack(s,v)}}
 return {set:sale.set,piece,first,copies:v.own[key],prisms:r.prisms};
}
function supremeWear(s,kind,setId){if(!['bubble','frame'].includes(kind))return false;const v=supremeState(s);if(setId&&!(decoById(kind)[setId]?decoCopies(s,kind,setId):supremeCopies(s,setId,kind)))return false;v[kind]=setId||'';supremePack(s,v);return true}
function validSupreme(v){
 if(v===undefined)return true;const int=n=>Number.isInteger(n)&&n>=0&&n<=999;
 return !!v&&typeof v==='object'&&!Array.isArray(v)&&!!v.own&&typeof v.own==='object'&&Object.entries(v.own).every(([k,n])=>{const [a,b]=k.split(':');return Object.hasOwn(supremeById,a)&&supremePieceIds.includes(b)&&int(n)})
  &&(v.bubble===undefined||Object.hasOwn(supremeById,v.bubble)&&(v.own[v.bubble+':bubble']||0)>0||Object.hasOwn(bubbleById,v.bubble)&&(v.bubbles?.[v.bubble]||0)>0)&&[['frames',frameById],['bubbles',bubbleById]].every(([st,by])=>v[st]===undefined||!!v[st]&&typeof v[st]==='object'&&!Array.isArray(v[st])&&Object.entries(v[st]).every(([k,n])=>Object.hasOwn(by,k)&&int(n)))
  &&(v.frame===undefined||Object.hasOwn(supremeById,v.frame)&&(v.own[v.frame+':frame']||0)>0||Object.hasOwn(frameById,v.frame)&&(v.frames?.[v.frame]||0)>0)
  &&!!v.sale&&Number.isInteger(v.sale.period)&&!!v.sale.bought&&Object.entries(v.sale.bought).every(([k,n])=>{const p=supremePieces.find(x=>x.id===k);return p&&int(n)});
}
// One spare piece on its way between two heroes (no uid): the same limits as in `valid`.
function pieceOk(i){return !!i&&typeof i==='object'&&typeof i.template==='string'&&Object.hasOwn(catalog,i.template)&&Number.isInteger(i.enhance)&&i.enhance>=0&&i.enhance<=enhanceCap(i)&&Number.isInteger(i.stars)&&i.stars>=0&&i.stars<=5&&Number.isInteger(i.gems)&&i.gems>=0&&i.gems<=3&&(i.sk===undefined||Array.isArray(i.sk)&&i.sk.length===gemRules.sockets&&i.sk.every((c,n)=>c===''||gemFits(c,catalog[i.template].slot,n)))&&(i.rank===undefined||Number.isInteger(i.rank)&&i.rank>=0&&i.rank<gearRanks.length&&gearRanks[i.rank].stars===i.stars)}
return Object.freeze({cloudShards,cloudBossShard,cloudBossUr,cloudWares,cloudPointItems,lookCan,addShard,shardReady,shardTake,dropRoll,bagMerge,gearMax,pieceOk,bagStackMax,bossItemIds:()=>[...bossBag.map(x=>x[0]),...bossRare.filter(r=>r.kind==='item').map(r=>r.id)],chatRulesOk,chatMuteLeft,chatStrike,chatHide,chatMuteRules,rareGate,cloudWin,cloudWindows,cloudKill,guildBeastLevels,cloudTeam,cloudTeamClaim,cloudEchoTake,cloudRewardCap,bossSynEvery,bossLevel,bossTier,tierFirst,craftTierMin,craftTierFrom,petRebirth,petCapOf,petFeedCost,petRebirthCost,rebirthPet,badgeCost,petRebirthMax,petRebirthStep,petRebirthAtk,bagTake,companionMat,companionMatCost,petShardNeed,summonShardN,petStarShards,petShards,addPetShards,petStarFund,petStarCost,starFamiliar,wareLeft,validShopWeek,markOrbRate,markToOrb,themeBows,themeOfDress,themeOfBow,chatBubbles,bubbleById,decoKinds,decoById,decoCopies,decoTier,decoStats,decoBuy,avatarFrames,frameRules,frameById,frameCopies,frameTier,frameStats,frameBuy,supremePieceStars,supremePieceIds,supremePieces,supremeSets,supremeStats,supremeRules,supremeById,supremeSale,supremeState,supremePack,supremeCopies,supremeCount,supremeStars,supremePieceStats,supremeBonus,supremeBuy,supremeWear,validSupreme,talentOdds,talentNums,duelBoost,duelRules,duelPart,duelRanks,duelSeason,duelAi,duelField,duelState,duelQualRank,duelNext,duelSim,duelInspire,duelAuto,duelQualFight,duelGroup,duelGroupFight,duelPeak,duelPeakFight,duelBet,duelGuess,duelPlace,duelSettle,validDuel,guildRules,guildUpFund,guildVisit,guildClaimIn,guildClaimLead,guildDays,guildSignBoxes,guildAcademy,guildList,guildRivals,guildCrests,guildRoles,guildShop,guildBossRank,guildLevel,guildCap,guildState,guildJoin,guildCreate,guildLeave,guildUpgrade,guildNote,guildSpeaker,guildSign,guildDonate,guildFolkPower,guildPower,guildRanking,guildActivity,guildBoxClaim,guildEnvelopes,guildEnvClaim,guildEnvSend,guildBeastTier,guildBossHp,guildReserve,guildBoss,guildHit,guildBossClaim,guildBuy,guildAcademyCost,guildAcademyCap,guildLearn,guildBonus,validGuild,socialNote,mailGift,socialGiftHearts,chatBlockX,squadOf,socialFolk,socialRules,socialById,chatChannels,socialState,heartsOf,socialTick,sendFlower,giftAll,friendAnswer,friendAdd,friendBlock,mailClaim,mailDelete,mailRead,chatFeed,chatSay,chatLiveLeft,chatLiveSet,validSocial,cloudOwnReward,cloudOwnTake,cloudRules,cloudWeek,cloudFlask,cloudPointRewards,cloudShop,cloudRound,cloudRoundEnds,cloudState,cloudNewRound,cloudGain,cloudClaim,buyCloud,validCloud,warFactions,warTotems,warRules,warQuests,warRanks,contestShop,contestState,warNew,warHeld,warHero,warOrder,warTally,warStep,warStanding,warRankPrize,warQuestsDue,warStart,warSettle,buyContest,validContest,summonWells,summonPity,summonLevelMax,featRules,featPool,featPet,featEnds,featDue,featClaim,summonDupGold,markKinds,markPrice,markLimit,markNeed,galaQuests,galaMilestones,galaEnds,summonState,summonLevel,summonPay,summonDraw,markOffer,buyMarkPet,galaClaim,galaReward,validSummon,bossRare,bossBag,bossMatMul,gearRanks,gearRank,gearFood,gearOrder,gearCraftFrom,gearNoDevour,bossDropRanks,bossDropTable,bossTryoutTable,bossTryout,bossDropsOf,bossDropCount,bossDropRank,craftRecipe,craftRoutesOf,craftCores,craftWide,craftInputs,craftChance,craftGear,tierUpRules,tierUpCost,tierUpList,tierUpWhy,tierUpGear,gearGroups,gearGroup,bagStarter,bagRarity,bagItems,bagItemById,bagCount,bagAdd,bagStacks,vaultCount,vaultMove,useBagItem,devourStep,devourPct,devourMax,devourNeed,devourWorth,devourState,devourBonus,devourable,devourGear,validBag,riposteShare,riposteEvery,talentCells,talentFree,talentLearn,talentBook,talentScroll,talentTopScroll,talentPrice,talentSupremeAt,talentSupreme,petTalents,talentState,talentIds,supremeReady,addSeals,openCellCost,openTalentCell,learnCost,rollTalent,keepTalent,learnTalent,lockTalent,forgetTalent,setTalentTarget,buyTalentScroll,buyTalentBook,sealRates,sealGold,buySeals,exchangeSpares,talentBonus,guardTalents,petGearPieces,petGearMax,petGearStep,petGearSetStep,petGearLevels,petGearTier,petGearCost,petGearBonus,upgradePetGear,petBolt,petBoltPace,petHit,petPace,assistPages,assistSlots,synthChain,synthNeed,petSpares,addPetSpare,synthesizePet,fashionTraits,companionTypes,companionSkins,companionSkin,ownsCompanionSkin,useCompanionSkin,companionState,companionPoints,improveCompanion,petTeam,petTeamAttack,badgeRank,familiars,emberCost,evolveEmber,petLevel,petAttack,petCap,validPets,trainPet,slots,tiers,stonePrice,buyStone,maxTier,requiredLevel,unlockedTier,artTier,catalog,labels,percentKeys,materialDefs,fresh,valid,repairLoadout,equipBasicSet,state,detail,bonuses,stats,gearBonusKinds,gearBonusTotals,gearBonusRowStats,gearBonusRow,gearBonus,enhanceCap,enhancePerTier,enhanceTop,enhanceSwap,enhanceMove,gemKinds,gemRules,gemKind,gemParse,gemStats,gemFits,cost,equipped,perform,salvage,addDrop,grant,tierGuardians,encounters,bossGearTier,bossGearLabel,bossLoot,bossLootTables});
})();
