import fs from 'node:fs';import vm from 'node:vm';
let CLOCK=Date.UTC(2026,11,14,12);class FakeDate extends Date{constructor(...a){a.length?super(...a):super(CLOCK)}static now(){return CLOCK}}
const elements=new Map();function el(key){if(!elements.has(key))elements.set(key,{innerHTML:'',textContent:'',value:'',disabled:false,style:{setProperty(){}},setAttribute(name,value){this[name]=String(value)},classList:{add(){},remove(){},toggle(){}},close(){this.open=false},showModal(){this.open=true},addEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:720,height:520}}});return elements.get(key)}
const context={console,Math,Date:FakeDate,JSON,Number,String,Array,Object,Set,Blob,URL,Promise,document:{body:{dataset:{},classList:{add(){},remove(){},contains(){return false}}},querySelector:el,addEventListener(){},createElement:()=>({click(){}})},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){}},fetch:async()=>({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){}};vm.createContext(context);
vm.runInContext(fs.readFileSync('src/art-meta.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/generated-art.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/progression-data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/pvp.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/fish-catalog.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/gear-data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/gear-ui.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/adventure-data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/adventure-ui.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/boss-art.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/dungeon-crawl.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/exp-dungeon.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/world.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/arena.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/game-polish.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/minigame-engine.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wardrobe-engine.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/party.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/burrow.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/talents.js','utf8'),context);vm.runInContext(fs.readFileSync('src/skills.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/petstats.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/siege.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/vow.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/rites.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wishwell.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/checkin.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/titles.js','utf8'),context);vm.runInContext(fs.readFileSync('src/forge.js','utf8'),context);vm.runInContext(fs.readFileSync('src/gems.js','utf8'),context);vm.runInContext(fs.readFileSync('src/patron.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/challenge.js','utf8'),context);

vm.runInContext(fs.readFileSync('src/trail.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/heroes.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/app.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/garden.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/realms.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/materials.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/compup.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/ladder.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/brawl.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildquests.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildwar.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildauction.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/guildvault.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/gathering.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/allyhelp.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/mirage.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/pact.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/tierup.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/cloudhunt.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/petevo.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wingup.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/wingroom.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/soulforge.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/holyweapon.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/aegis.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/dragon.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/petaura.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/radiance.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/ascent.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/starform.js','utf8'),context);vm.runInContext(fs.readFileSync('src/zephyr.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/lumenvine.js','utf8'),context);vm.runInContext(fs.readFileSync('src/loom.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/starmask.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/moonbloom.js','utf8'),context);vm.runInContext(fs.readFileSync('src/rainbow.js','utf8'),context);vm.runInContext(fs.readFileSync('src/atlas.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/skyship.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/rankrush.js','utf8'),context);vm.runInContext(fs.readFileSync('src/hunthall.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/relics.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/mind.js','utf8'),context);vm.runInContext(fs.readFileSync('src/glyphs.js','utf8'),context);vm.runInContext(fs.readFileSync('src/advance.js','utf8'),context);vm.runInContext(fs.readFileSync('src/unlocks.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/titans.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/grace.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/apparel.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/store.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/powerhall.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/treasure.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/levelrace.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/defenselobby.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/mustdo.js','utf8'),context);vm.runInContext(fs.readFileSync('src/achieve.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/topup.js','utf8'),context);

// Economy simulator (plan step 4): a bot plays every daily activity with the real reward rules, then spends what it has on the
// real upgrade rules; prints power, level and currency balances day by day. node scripts/sim-economy.mjs [days] [--spend]
const DAYS=+(process.argv[2]||30);
context.__setClock=t=>{CLOCK=t};
vm.runInContext(fs.readFileSync('scripts/sim-bot.js','utf8'),context);
const roomArg=process.argv.find(a=>a.startsWith('--rooms='));if(roomArg){const tx=fs.readFileSync(roomArg.slice(8),'utf8');context.__save=JSON.parse(tx.slice(tx.indexOf('SAVE')+4).split('\n')[0]);vm.runInContext('simRoomProbe(__save)',context);process.exit(0);}
const premArg=process.argv.find(a=>a.startsWith('--premium='));if(premArg){const tx=fs.readFileSync(premArg.slice(10),'utf8');context.__save=JSON.parse(tx.slice(tx.indexOf('SAVE')+4).split('\n')[0]);vm.runInContext(process.argv.includes('--stats')?'simStatDump(__save)':process.argv.includes('--pct')?'simPctProbe(__save)':process.argv.includes('--wdiff')?'simWingDiff(__save)':process.argv.includes('--parts')?'simParts(__save)':process.argv.find(a=>a.startsWith('--eval='))?fs.readFileSync(process.argv.find(a=>a.startsWith('--eval=')).slice(7),'utf8'):'simPremium(__save)',context);process.exit(0);}
vm.runInContext(process.argv.includes('--probe')?'simProbe()':`simRun(${DAYS},${JSON.stringify(process.argv.slice(3))})`,context);
