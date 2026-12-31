'use strict';
const $=s=>document.querySelector(s), fmt=n=>Math.floor(n).toLocaleString('en-US');
const ITEMS=[
{id:'d0',type:'dragon',name:'Willow',title:'GROVE DRAGONLING',color:'#8bc7aa',accent:'#eff2b3',rarity:'Rare',cost:0,power:60,desc:'A curious little guardian of the enchanted grove.'},
{id:'d1',type:'dragon',name:'Emberheart',title:'EMBER DRAKE',color:'#e79272',accent:'#ffe3a0',rarity:'Epic',cost:2200,power:150,desc:'Warm-hearted, fearless, and a little mischievous.'},
{id:'d2',type:'dragon',name:'Moonwhisper',title:'MOON DRAGON',color:'#b8a4e2',accent:'#c9edfa',rarity:'Epic',cost:2800,power:190,desc:'Carries a thousand constellations beneath her wings.'},
{id:'d3',type:'dragon',name:'Aurora',title:'STAR DRAGON',color:'#9ad8df',accent:'#ffe5ba',rarity:'Legendary',cost:5000,power:280,desc:'Her golden antlers catch the first morning light.'},
{id:'w0',type:'wings',name:'Dewlight',title:'GROVE WINGS',color:'#9bcbb9',accent:'#f6edc3',rarity:'Rare',cost:0,power:40,desc:'Soft as a summer breeze. Your first pair of wings.'},
{id:'w1',type:'wings',name:'Roseveil',title:'BLOSSOM WINGS',color:'#e4a7c3',accent:'#fff0d7',rarity:'Epic',cost:1800,power:120,desc:'A cascade of rose petals and golden starlight.'},
{id:'w2',type:'wings',name:'Starweaver',title:'ASTRAL WINGS',color:'#aa9bdd',accent:'#d4efff',rarity:'Epic',cost:2600,power:180,desc:'Woven from moonlight, made for impossible dreams.'},
{id:'w3',type:'wings',name:'Sunfall',title:'SERAPH WINGS',color:'#edcf87',accent:'#fff9df',rarity:'Legendary',cost:4400,power:240,desc:'Six brilliant plumes touched by the morning sun.'}
];
ITEMS.push(...globalThis.WonderGear.familiars);
const GEAR=[{id:'bow',name:'Verdant Bow',stat:'Attack',bonus:24},{id:'crown',name:'Moonstone Crown',stat:'Health',bonus:130},{id:'armor',name:'Grove Robes',stat:'Defense',bonus:18},{id:'boots',name:'Windstep Boots',stat:'Speed',bonus:3},{id:'ring',name:'Dawn Ring',stat:'Critical',bonus:2},{id:'charm',name:'Wish Pendant',stat:'Health',bonus:90}];
// hero EXP as shown (WonderProgress.showXp: the reference-like steep scale at the current level)
function xpFmt(n){return WonderProgress.fmtBig(WonderProgress.showXp(n,WonderProgress.level(S.xp||0)))}
const KEY=(globalThis.WOW_NS||'')+'wow-save-v1';const defaults=()=>({version:1,name:'REINA',gold:3500,tickets:0,scales:0,xp:0,xpc:4,owned:['d0','w0'],dragon:'d0',wings:'w0',rolls:0,claimed:[],guarantees:0,upgrades:{bow:0,crown:0,armor:0,boots:0,ring:0,charm:0},defenseWins:0,mergeBest:0,dungeonWins:0,sparWins:0,atelier:{owned:['hair11'],hair:11},revision:0,updated:0});
function valid(s){return s&&mergeRunOk(s.mergeRun)&&defRunOk(s.defRun)&&casRunOk(s.casRun)&&s.version===1&&(s.xpc===undefined||s.xpc===2||s.xpc===3||s.xpc===4)&&globalThis.WonderProgress.validSrv(s.srv)&&globalThis.WonderProgress.validPot(s.xpPot)&&(s.first===undefined||Number.isInteger(s.first)&&s.first>=0&&s.first<=3)&&(s.lvgift===undefined||Array.isArray(s.lvgift)&&s.lvgift.length<=40&&s.lvgift.every(n=>Number.isInteger(n)&&n>0&&n<=1500))&&(s.exploreCleared===undefined||Number.isSafeInteger(s.exploreCleared)&&s.exploreCleared>=0&&s.exploreCleared<=1e12)&&globalThis.WonderGear.validPets(s)&&(s.valeChapter===undefined||Number.isInteger(s.valeChapter)&&s.valeChapter>=0&&s.valeChapter<4)&&['gold','tickets','scales','xp','rolls','guarantees','defenseWins','mergeBest','revision','updated'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<=(k==='updated'?1e15:1e12))&&['dungeonWins','sparWins'].every(k=>s[k]===undefined||Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<=1e12)&&globalThis.WonderProgress.validDaily(s.expDungeon)&&globalThis.WonderAdventure.valid(s.adventure)&&MoonwaterFish.valid(s.fishCards)&&globalThis.WonderGear.valid(s.equipment)&&typeof s.name==='string'&&s.name.length>0&&s.name.length<=24&&Array.isArray(s.owned)&&s.owned.length<=ITEMS.length&&new Set(s.owned).size===s.owned.length&&s.owned.includes('d0')&&s.owned.includes('w0')&&s.owned.every(id=>ITEMS.some(i=>i.id===id))&&s.owned.includes(s.dragon)&&s.owned.includes(s.wings)&&ITEMS.find(i=>i.id===s.dragon)?.type==='dragon'&&ITEMS.find(i=>i.id===s.wings)?.type==='wings'&&Array.isArray(s.claimed)&&s.claimed.length<=5&&s.claimed.every(n=>[15,30,60,135,240].includes(n))&&GEAR.every(g=>Number.isInteger(s.upgrades?.[g.id])&&s.upgrades[g.id]>=0&&s.upgrades[g.id]<=20)&&(s.party===undefined||typeof Party==='undefined'||Party.valid(s.party))&&Rites.valid(s.rites)&&(typeof MrPets==='undefined'||MrPets.valid(s.mrpet))&&Trail.valid(s.trail)&&arcadeValid(s.arcade)&&(s.defenseBest===undefined||Number.isFinite(s.defenseBest)&&s.defenseBest>0)&&(s.defenseClear===undefined||Number.isFinite(s.defenseClear)&&s.defenseClear>0)&&(s.siege===undefined||typeof Siege==='undefined'||Siege.valid(s.siege))&&(s.vow===undefined||typeof Vow==='undefined'||Vow.valid(s.vow))&&(typeof Burrow==='undefined'||Burrow.valid(s.burrow))&&(typeof Blocks==='undefined'||Blocks.valid(s.blocks))&&(typeof Petal==='undefined'||Petal.valid(s.petal))&&(typeof Glide==='undefined'||Glide.valid(s.glide))&&(typeof Dash==='undefined'||Dash.valid(s.dash))&&(typeof Swarm==='undefined'||Swarm.valid(s.swarm))&&(typeof GlassFriends==='undefined'||GlassFriends.valid(s.glass))&&(typeof Talents==='undefined'||Talents.valid(s.heroTalents))&&(typeof Skills==='undefined'||Skills.valid(s.skills))&&(typeof Wishwell==='undefined'||Wishwell.valid(s.wishwell))&&(typeof Blessings==='undefined'||Blessings.valid(s.blessings))&&(typeof Titles==='undefined'||Titles.valid(s.titles)&&(typeof Topup==='undefined'||!Topup.festValid||Topup.festValid(s.fest))&&(typeof Forge==='undefined'||Forge.valid(s.forge))&&(typeof Patron==='undefined'||Patron.valid(s.patron)))&&(typeof Challenge==='undefined'||Challenge.valid(s.challenge))&&(typeof Garden==='undefined'||Garden.valid(s.garden))&&(typeof Realms==='undefined'||Realms.valid(s.realms))&&(typeof MatDun==='undefined'||MatDun.valid(s.matdun))&&(typeof Ladder==='undefined'||Ladder.valid(s.arena))&&(typeof Brawl==='undefined'||Brawl.valid(s.brawl)&&Hunt.valid(s.hunt))&&(typeof GuildWar==='undefined'||GuildWar.valid(s.gwar))&&(typeof GuildAuction==='undefined'||GuildAuction.valid(s.gauction))&&(typeof GuildVault==='undefined'||GuildVault.valid(s.gvault))&&(typeof CloudHunt==='undefined'||CloudHunt.valid(s.chunt))&&(typeof PetEvo==='undefined'||PetEvo.valid(s.petEvo,s))&&(typeof WingUp==='undefined'||WingUp.valid(s.wingup,s))&&(typeof WingRoom==='undefined'||WingRoom.valid(s.wingroom,s))&&(typeof SoulRoom==='undefined'||SoulRoom.valid(s.sforge))&&(typeof HolyRoom==='undefined'||HolyRoom.valid(s.holyw))&&(typeof DragonRoom==='undefined'||DragonRoom.valid(s.sdragon))&&(typeof AuraRoom==='undefined'||AuraRoom.valid(s.paura))&&(typeof StarForm==='undefined'||StarForm.valid(s.starform))&&(typeof Moonbloom==='undefined'||Moonbloom.valid(s.moonbloom))&&(typeof Skyship==='undefined'||Skyship.valid(s.skyship))&&(typeof Rainbow==='undefined'||Rainbow.valid(s.rainbow))&&(typeof Atlas==='undefined'||Atlas.valid(s.atlas))&&(typeof Zephyr==='undefined'||Zephyr.valid(s.zephyr))&&(typeof Lumenvine==='undefined'||Lumenvine.valid(s.lvine))&&(typeof Loom==='undefined'||Loom.valid(s.loom))&&(typeof Mirage==='undefined'||Mirage.valid(s.mirage))&&(typeof Gallop==='undefined'||Gallop.valid(s.gallop))&&(typeof Pact==='undefined'||Pact.valid(s.pact))&&(typeof Quiz==='undefined'||Quiz.valid(s.quiz))&&(typeof Mentor==='undefined'||Mentor.valid(s.mentor))&&(typeof Lake==='undefined'||Lake.valid(s.lake))&&(typeof Holiday==='undefined'||Holiday.valid(s.hol))&&(typeof Yard==='undefined'||Yard.valid(s.yard))&&(typeof Dyes==='undefined'||Dyes.valid(s.dyes))&&(typeof Forage==='undefined'||Forage.valid(s.walk))&&(typeof Museum==='undefined'||Museum.valid(s.museum))&&(typeof GuildLife==='undefined'||GuildLife.valid(s.gfeast,s.gdeeds)&&HunterPick.valid(s.hpick))&&(typeof BgFight==='undefined'||BgFight.valid(s.hb))&&(typeof GuildYard==='undefined'||GuildYard.valid(s.gyard))&&(typeof Caravan==='undefined'||Caravan.valid(s.carav))&&(typeof Season==='undefined'||Season.valid(s.season)&&(typeof Editions==='undefined'||Editions.valid(s.ed))&&(typeof Neighbors==='undefined'||Neighbors.valid(s.nbr)))&&(typeof Atelier==='undefined'||Atelier.valid(s.watl))&&(typeof SkyPass==='undefined'||SkyPass.valid(s.spass))&&(typeof Starmask==='undefined'||Starmask.valid(s.starmask))&&(typeof RadRoom==='undefined'||RadRoom.valid(s.radiance)&&(typeof ASCENT==="undefined"||ASCENT.valid(s)))&&(typeof AegisRoom==='undefined'||AegisRoom.valid(s.aegis))&&(typeof RankRush==='undefined'||RankRush.valid(s.rrush)&&RankRush.keepValid(s.rkeep))&&(typeof HuntHall==='undefined'||HuntHall.valid(s.hunt2))&&((typeof Gems==='undefined'||Gems.valid(s.gems))&&(typeof Mind==='undefined'||Mind.valid(s.mind)&&(typeof Glyphs==='undefined'||Glyphs.valid(s.glyph)))&&(typeof Advance==='undefined'||Advance.valid(s.advance))&&(typeof Relics==='undefined'||Relics.valid(s.relics))&&(typeof Album==='undefined'||Album.valid(s.album)))&&(typeof CompUp==='undefined'||CompUp.valid(s.compup))&&(typeof Apparel==='undefined'||Apparel.valid(s.apparel))&&(typeof Grace==='undefined'||Grace.valid(s.grace))&&(typeof Titans==='undefined'||Titans.valid(s.titans))&&(typeof Store==='undefined'||Store.valid(s.store))&&(typeof Treasure==='undefined'||Treasure.valid(s.treasure))&&(typeof LevelRace==='undefined'||LevelRace.valid(s.lrace))&&(typeof SkyRally==='undefined'||SkyRally.valid(s.rally))&&(typeof DefLobby==='undefined'||DefLobby.valid(s.deflobby))&&(typeof MustDo==='undefined'||MustDo.valid(s.mustdo))&&(typeof Achieve==='undefined'||Achieve.valid(s.ach))&&(typeof GuildQuests==='undefined'||GuildQuests.valid(s.gquest))&&(typeof Gathering==='undefined'||Gathering.valid(s.gather))&&(typeof AllyHelp==='undefined'||AllyHelp.valid(s.allyhelp))&&(typeof Heroes==='undefined'||Heroes.validHero(s.hero))&&(typeof Unlocks==='undefined'||Unlocks.valid(s.unl))&&(typeof Tutorial==='undefined'||Tutorial.valid(s.tut))&&(typeof TestLog==='undefined'||TestLog.valid(s.test,s.tlog))&&validRuns(s.runs)&&(s.pearls===undefined||Number.isSafeInteger(s.pearls)&&s.pearls>=0&&s.pearls<=1e12)&&(s.coupons===undefined||Number.isSafeInteger(s.coupons)&&s.coupons>=0&&s.coupons<=1e9)&&(typeof Topup==='undefined'||Topup.valid(s.topup)&&Topup.stoneValid(s.spack))&&globalThis.WonderGear.validShopWeek(s.shopWeek)&&(s.place===undefined||typeof s.place==='string'&&s.place.length<=12)&&(s.fishTackle===undefined||!!s.fishTackle&&['worms','feed'].every(k=>Number.isInteger(s.fishTackle[k])&&s.fishTackle[k]>=0&&s.fishTackle[k]<=9999))}
// The plain Leaflight bow (weapon 0 and its copy 11) is retired (user 2026-11-27: "this bow again with her, remove it"):
// whoever still wears it gets the Frostglass bow (legacy weapon, bit 4), owned for free.
function retireLeaflightBow(s){const a=s.atelier,w=a?.weapon;if(w&&w!==11)return s;if(a)delete a.weapon;const f=s.reinaFashion??={owned:0,equipped:0};f.owned|=4;f.equipped|=4;return s}
// Wishes retired (2026-12-14, user: "remove wishes, move everything to Moon Pearls"): saved wishes become pearls once, 5 : 1.
const WISH_PEARL=5;function wishesToPearls(s){if(s.tickets>0){s.pearls=(s.pearls||0)+Math.round(s.tickets/WISH_PEARL);s.tickets=0}return s}
function heroNm(){return (typeof S!=='undefined'&&S&&S.name)||'Reina'}
function normalizeAdventure(s){delete s.fswap;globalThis.Lake?.refund(s);WonderProgress.migrate(s);wishesToPearls(s);if(/^(reyna|reina)$/i.test(s.name))s.name='REINA';globalThis.WonderGear.repairLoadout(s);return retireLeaflightBow(s)}
// repairSave (2026-12-15, iPad check): one optional field that fails its check (a shop key the validator did not expect) used to throw the WHOLE save away on reload. Now every field that passes is kept, the rest fall back to the defaults, and the original is kept under KEY+'-broken'.
function repairSave(v){try{if(!v||typeof v!=='object'||Array.isArray(v))return null;if(valid(v))return v;let c=defaults();const keys=Object.keys(v),left=[...keys];for(let pass=0;pass<3&&left.length;pass++)for(const k of [...left]){const t={...c,[k]:v[k]};let ok=false;try{ok=valid(t)}catch{}if(ok){c=t;left.splice(left.indexOf(k),1)}}return left.length*2<keys.length&&valid(c)?c:null}catch{return null}}
let S=retireLeaflightBow(defaults());try{const raw=localStorage.getItem(KEY),v=JSON.parse(raw),r=repairSave(v);if(r){if(r!==v)try{localStorage.setItem(KEY+'-broken',raw)}catch{}S=normalizeAdventure(r)}}catch{}if(typeof Unlocks!=='undefined')Unlocks.st(S);
const INTRO_KEY='wow-intro-style-v1';
function storedIntroStyle(){return '2d'}
let screen=globalThis.location?.search==='?screen=cloudWar'?'cloudWar':globalThis.location?.search==='?screen=games'?'games':storedIntroStyle()==='2d'?'home':'intro',filter='dragon',loop=0,game=null,saveTimer=0,cloudReady=false,cloudBlocked=false,cloudStatus='Connecting…',cloudRevision=0,cloudBusy=false,gamePaused=false;
const item=id=>ITEMS.find(i=>i.id===id),level=()=>globalThis.WonderProgress.level(S.xp),gearLevel=id=>S.upgrades[id]||0;
function stats(){return globalThis.WonderGear.stats(S)}
// An open pop-up lies over the whole page, so the message goes into it while it is open (it stood blurred behind the veil).
function toastHome(){const e=$('#toast'),m=$('#modal'),to=m?.open?m:$('#stage');if(to?.append&&e?.parentElement&&e.parentElement!==to){to.append(e);if(to===m)m.addEventListener('close',toastHome,{once:true})}if(to&&to===m)e.style.setProperty('--tt',(m.scrollTop||0)+(m.clientHeight||0)*.4+'px')}
function toast(t){toastHome();$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),3000)}
// Durable copy in the artifact's own database (user: "where did my game go, start all over?" - the chat viewer's browser
// storage can come back empty). Only in the claude.ai preview (window.claude with the `db` + `user` capabilities); one
// private document data/users/<id>/save holding the save as a JSON string. The newer of local / stored wins on load.
let dbSaveRef=null,dbSaveTimer=0,dbSaveLast='';
function dbSaveWrite(){if(!dbSaveRef)return;clearTimeout(dbSaveTimer);dbSaveTimer=setTimeout(()=>{const json=JSON.stringify(S);if(json===dbSaveLast)return;if(json.length>250000)return;dbSaveLast=json;dbSaveRef.set({json,updated:S.updated||0}).catch(()=>{dbSaveLast=''})},2500)}
async function initDbSave(){try{
 if(!globalThis.claude?.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
 const id=await user.id();if(!id)return;const ref=typeof heroDbInit==='function'?await heroDbInit(db,id):db.doc('data/users/'+id+'/save');const snap=await ref.get();dbSaveRef=ref;
 if(snap.exists){const d=snap.data();let remote=null;try{remote=JSON.parse(d.json)}catch{}
  remote=repairSave(remote);if(remote&&(remote.updated||0)>(S.updated||0)){S=normalizeAdventure(remote);dbSaveLast=d.json;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}
   if(!game){render();toast('Progress restored from your saved copy')}return}}
 dbSaveWrite();
}catch{}}
// The fishing page (an iframe) reads the live save through this; `S` is not a window property.
function fishSave(){return S}
function save(){if(typeof Marks!=='undefined')Marks.stale();reconcileLeaflightMount();if(typeof trailSpend==='function')trailSpend();if(typeof TestLog!=='undefined')try{TestLog.onSave(S)}catch{}S.updated=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('Device storage is unavailable. Export a backup.')}wallet();dbSaveWrite();if(typeof onlineSave==='function')onlineSave();if(cloudReady&&!cloudBlocked){clearTimeout(saveTimer);saveTimer=setTimeout(syncCloud,900)}}
function wallet(){const compact=n=>n>=1000?new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n):fmt(n);for(const [id,value,icon,label] of [['gold',S.gold,'◈','gold'],['scales',S.scales,'◇','prisms'],['pearls',S.pearls||0,'◦','pearls']]){const cell=$('#'+id);if(!cell)continue;cell.innerHTML=(id==='pearls'?`<img class="pearl-ico" src="${artPath('ui-pearl')}" alt="">`:uiIcon(id==='gold'?'gold':id==='tickets'?'wishes':'prism'))+compact(value)+' <small>'+label+'</small>';cell.title=fmt(value)+' '+label;cell.setAttribute('aria-label',fmt(value)+' '+label)}}
// Every EXP bonus % in force now (stats, Two Wings No.1, SVIP, timed Day Plan window): gain() and the EXP previews share it.
function xpBonusNow(){return stats().expBonus+(typeof Vow!=='undefined'&&S.vow?Vow.buffOn(S.vow):0)+(typeof Patron!=='undefined'?Patron.perk(S,'exp'):0)+(typeof MustDo!=='undefined'?Math.round((MustDo.timedMul('xp')-1)*100):0)}
function gain(g,t,x){if(g>0&&typeof Garden!=='undefined'&&Garden.goldMul)g=Math.round(g*Garden.goldMul(S));const awardedXP=globalThis.WonderProgress.award(S,x,xpBonusNow());S.gold+=g;S.pearls=(S.pearls||0)+t;save();return {gold:g,pearls:t,wishes:t,xp:awardedXP}}
// A small pop-up card in the middle of the screen (Pets room): same dialog, compact look, no Menu button.
function popup(html){modal(html);$('#modal').classList.add('den-pop','bw-pop')/* one light card for every pop-up (2026-12-18, user: "consistency is the key") */}
// Text left pale from the old dark dialogs: any light text that sits on a light surface turns dark ink (pictures and coloured bands keep theirs).
function popLum(c){const m=String(c).match(/[\d.]+/g);if(!m||m.length<3)return null;const a=m.length>3?+m[3]:1;const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return{l:.2126*f(+m[0])+.7152*f(+m[1])+.0722*f(+m[2]),a}}
function popBack(el,stop){for(let e=el;e&&e!==stop.parentElement;e=e.parentElement){const s=getComputedStyle(e);if(s.backgroundImage&&s.backgroundImage!=='none'){if(/url\(/.test(s.backgroundImage))return 0;const cols=s.backgroundImage.match(/rgba?\([^)]*\)|color\([^)]*\)/g)||[];const ls=cols.map(c=>{if(c.startsWith('color('))return{l:.5,a:1};return popLum(c)}).filter(Boolean).filter(x=>x.a>.4);if(ls.length)return Math.min(...ls.map(x=>x.l))}const b=popLum(s.backgroundColor);if(b&&b.a>.4)return b.l}return 1}
// One readable size in every pop-up (2026-12-22, user: "bigger font, simplicity, visibility"): text set smaller than POP_MIN px is raised to it,
// names / titles smaller than POP_MIN_B to that. Tiny counters on item tiles (corner numbers) keep their size so they still fit the tile.
let POP_MIN=15,POP_MIN_B=16;
function popFont(m){if(typeof scrMins==='function')scrMins();/* titles stay clear of the cross; a centred title keeps the same room on both sides */for(const h of m.querySelectorAll('h2')){const c=getComputedStyle(h);if(c.textAlign!=='center'||h.closest('[class*=head]'))h.style.setProperty('padding-left','0','important')}for(const e of m.querySelectorAll('p,span,small,em,b,strong,label,div,li,td,h3,h4,i')){if(!e.offsetParent||!e.childNodes.length||e.closest('.kit-own'))continue;let own=false;for(const c of e.childNodes)if(c.nodeType===3&&c.textContent.trim()){own=true;break}if(!own)continue;let t=e.parentElement,tile=false;for(let k=0;k<3&&t&&t!==m;k++,t=t.parentElement){if(t.querySelector(':scope>img,:scope>i>img')&&t.getBoundingClientRect().width<96){tile=true;break}}if(tile)continue;const cs=getComputedStyle(e),f=parseFloat(cs.fontSize);/* a count in the corner of a small picture: always one size, never two lines */if(cs.position==='absolute'&&/^[+×x]?[\d.,]+[KMB]?$/.test(e.textContent.trim())){if(f<13)e.style.setProperty('font-size','13px','important');e.style.setProperty('white-space','nowrap');continue}const sm=/^(SMALL|I|SUP|SUB)$/.test(e.tagName),bold=/^(B|STRONG|H3|H4)$/.test(e.tagName)||+cs.fontWeight>=700,min=sm?POP_MIN-1:bold?POP_MIN_B:POP_MIN;if(f<min)e.style.setProperty('font-size',min+'px','important')}}
// The first lines of a card never run under its cross (2026-12-24): a line that reaches it gets that much room on its right.
function popClear(m){const x=m.querySelector(':scope>.dialog-dismiss');if(!x||!x.offsetParent||m.scrollTop>2)return;const r=x.getBoundingClientRect();if(!r.width)return;for(const e of [...m.querySelectorAll('h2,h3,p')].slice(0,6)){const q=e.getBoundingClientRect();if(q.top<r.bottom-3&&q.bottom>r.top+3&&q.right>r.left-2&&q.left<r.left){const p=parseFloat(getComputedStyle(e).paddingRight)||0,need=q.right-r.left+4;if(p<need){e.style.setProperty('padding-right',Math.ceil(need)+'px','important');if(getComputedStyle(e).textAlign==='center')e.style.setProperty('padding-left',Math.ceil(need)+'px','important')}}}}
function popInk(){const m=$('#modal');if(!m?.open||!m.classList.contains('bw-pop'))return;popFont(m);popClear(m);if(typeof marksSoon==='function')marksSoon();if(typeof wowTestPay==='function'&&wowTestPay()){/* test purchases: the 'not connected' notes say it is free instead */const w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(/not connected/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/Real-money payments? (are|is) not connected in this prototype yet[^.]*\.|Real-money payments are not connected yet[^.]*\.|Payment is not connected yet\.?|Real-money payment is not connected/g,'Test mode: purchases are free, nothing is charged.')}/* dark tiles and buttons left from the brown dialogs become light ivory with a gold rim */m.querySelectorAll('#modalBody :is(button,li,.rt-row>*,[class*=tile],[class*=card])').forEach(e=>{if(e.closest('svg,canvas,.ri-stage,.wr-card,.shp-t,.twg-t'))return;const st=getComputedStyle(e);if(/url\(/.test(st.backgroundImage))return;const cols=(st.backgroundImage.match(/rgba?\([^)]*\)/g)||[]).concat(st.backgroundColor).map(popLum).filter(x=>x&&x.a>.5);if(!cols.length||Math.max(...cols.map(x=>x.l))>.18)return;e.style.setProperty('background','linear-gradient(#fffdf6,#f6e9c8)','important');e.style.setProperty('border','1px solid #e2c47a','important');e.style.setProperty('box-shadow','0 2px 5px #8a5a1022','important')});m.querySelectorAll('#modalBody *').forEach(e=>{if(e.closest('svg,canvas,.ri-stage,.wr-card,.shp-t,.twg-t'))return;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const s=getComputedStyle(e),c=popLum(s.webkitTextFillColor&&s.webkitTextFillColor!==s.color&&!/rgba\(0, 0, 0, 0\)/.test(s.webkitTextFillColor)?s.webkitTextFillColor:s.color);if(!c||c.l<.55)return;if(popBack(e,m)<.45)return;e.style.setProperty('color','#4a3820','important');e.style.setProperty('-webkit-text-fill-color','#4a3820','important');e.style.setProperty('text-shadow','none','important')});if(typeof popRows==='function')popRows(m)}
// Rules and help as a small light card, never full screen (user 2026-12-11: "rules on every tab: small pop-ups").
function rulesPop(html){popup(html);$('#modal').classList.add('bw-pop','sk-pop')}
// Short picture rules (user 2026-12-21: "nobody reads that much text; 2-3 sentences, what the point is"). steps = [[picture html, head 2-4 words,
// one short line], ...] (3, at most 4); modes = optional [[name, few words], ...] chips; foot = one short line. howPic(art id) = a picture of an art id.
function howPic(id,cls=''){return `<img class="hw-img ${cls}" src="${artPath(id)}" alt="">`}
// Before a step that cannot be undone the game says what is gone, what stays and what comes next (user, 2026-12-26, after two weeks lost to a rule
// another game never mentioned). rows = [['lose' | 'keep' | 'know', text]]; empty texts are left out. `fn` runs on yes, `back` (or just closing) on no.
let sureFn=null,sureBack=null;
const SURE_LAB={lose:'You lose',keep:'You keep',know:'Good to know'};
const sureRows=rows=>`<dl>${Object.keys(SURE_LAB).map(k=>[k,rows.filter(r=>r&&r[0]===k&&r[1].trim())]).filter(x=>x[1].length).map(([k,l])=>`<div class="sure-${k}"><dt>${SURE_LAB[k]}</dt>${l.map(r=>`<dd>${r[1]}</dd>`).join('')}</div>`).join('')}</dl>`;
const surePower=n=>n>0?` Power −${WonderProgress.fmtBig(n)}.`:'';
function sureAsk(title,rows,yes,fn,o={}){sureFn=fn;sureBack=o.back||null;popup(`<div class="sure-pop"><h2>${title}</h2>${sureRows(rows)}<div class="sure-acts"><button onclick="sureNo()">${denPlain}${o.no||'Not now'}</button><button class="sure-yes" onclick="sureGo()">${denPlain}${yes}</button></div></div>`)}
function sureGo(){const f=sureFn;sureFn=sureBack=null;$('#modal').close();f?.()}
function sureNo(){const b=sureBack;sureFn=sureBack=null;$('#modal').close();b?.()}
// how much shown power a hero loses with these parts of the save gone
function powerWithout(part){try{return Math.max(0,WonderGear.stats(S).power-WonderGear.stats({...S,...part}).power)}catch(e){return 0}}
const sureTime=ms=>{const m=Math.max(0,Math.floor(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+'d '+h+'h':h?h+'h '+String(m%60).padStart(2,'0')+'m':m+'m'};
const sureDay=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
function howPop(title,steps,foot='',modes=null){popup(`<h2 class="hw-t">${title}</h2><div class="hw-steps">${steps.map(([p,h,l])=>`<div class="hw-step"><div class="hw-art">${p||''}</div><p><b>${h}</b>${l||''}</p></div>`).join('')}</div>${modes&&modes.length?`<div class="hw-modes">${modes.map(([b,t])=>`<span><b>${b}</b>${t||''}</span>`).join('')}</div>`:''}${foot?`<p class="hw-foot">${foot}</p>`:''}`);$('#modal').classList.add('bw-pop','hw-pop')}
// Result window of the mini games (Crystal Cascade, Crownfall Vale): painted ribbon, light burst, stars, a score that
// counts up, prize tiles and painted buttons. o = {title, kicker, score, label, stars (0-3, null = none), win, body, buttons:[[label,'gold'|'violet',js]]}.
function resultShow(o){if(typeof document.createElement!=='function'||typeof ($('#stage')||document.body)?.appendChild!=='function')return;resultClose();const el=document.createElement('div');el.id='resultCard';el.className='wr-end'+(o.win?' win':' lose');
 const stars=o.stars==null?'':`<div class="wr-stars">${[0,1,2].map(i=>`<i class="${i<o.stars?'on':''}" style="--d:${.55+i*.28}s"></i>`).join('')}</div>`;
 el.innerHTML=`<div class="wr-card"><i class="wr-burst"></i><div class="wr-ribbon"><b>${o.title}</b></div>${o.kicker?`<p class="wr-kicker">${o.kicker}</p>`:''}${stars}
 ${o.score!=null?`<div class="wr-score"><small>${o.label||'Score'}</small><b data-to="${o.score}">0</b></div>`:''}<div class="wr-body">${o.body||''}</div>
 <div class="wr-buttons">${o.buttons.map(([t,c,js])=>`<button class="wr-btn ${c}" onclick="resultClose();${js}">${denPlain}<span>${t}</span></button>`).join('')}</div></div>`;
 ($('#stage')||document.body).appendChild(el);if(typeof screenChangedAt!=='undefined')screenChangedAt=Date.now();
 resultFitTitle(el);
 // a prize is a coloured square; a tap says its name (2026-12-31)
 el.addEventListener?.('click',e=>{const t=e.target?.closest?.('.wr-prize,.bag-gain'),n=t?.querySelector('small')?.textContent?.trim();if(!n||t.closest('button,[onclick]'))return;let s=el.querySelector('.wr-say');if(!s){s=document.createElement('p');s.className='wr-say';el.querySelector('.wr-body').after(s)}s.textContent=n});
 const b=el.querySelector('.wr-score b');if(b){const to=+b.dataset.to,t0=performance.now(),run=now=>{const k=Math.min(1,(now-t0)/1100);b.textContent=fmt(Math.round(to*(1-Math.pow(1-k,3))));if(k<1&&el.isConnected)requestAnimationFrame(run)};setTimeout(()=>requestAnimationFrame(run),350)}
 if(o.win)for(let i=0;i<34;i++){const c=document.createElement('i');c.className='wr-confetti';c.style.cssText=`left:${5+Math.random()*90}%;--dx:${(Math.random()-.5)*260}px;--hue:${['#ffd76a','#c07aff','#7ad8ff','#ff7aa8','#8affc0'][i%5]};animation-delay:${.3+Math.random()*.6}s`;el.appendChild(c)}}
// The title must stay on the ribbon's band (2026-12-17, user: "the result text overlaps"): long titles shrink to RESULT_BAND of the ribbon width.
const RESULT_BAND=.6;function resultFitTitle(el){const rb=el.querySelector?.('.wr-ribbon'),b=rb?.querySelector('b');if(!b||!rb.clientWidth)return;let fs=parseFloat(getComputedStyle(b).fontSize)||28;const max=rb.clientWidth*RESULT_BAND;b.style.letterSpacing='.02em';while(b.scrollWidth>max&&fs>13){fs-=1;b.style.fontSize=fs+'px'}}
function resultClose(){document.getElementById?.('resultCard')?.remove()}
function modal(html,closeLabel='Close'){const closeButton=$('#modal').querySelector?.(':scope > button');if(closeButton){closeButton.innerHTML=uiIcon('close');closeButton.title=closeLabel;closeButton.setAttribute('aria-label',closeLabel)}$('#modal').className='bw-pop';/* one light card for every dialog (2026-12-18); every room adds its own pop-up classes after opening; none may leak into the next pop-up */$('#modalBody').classList.toggle('result-screen',html.includes('class="rewards"')||html.includes('class="exp-victory"'));$('#modalBody').innerHTML=(html.includes('class="rewards"')||html.includes('class="exp-victory"')?'<div class="result-medallion">'+uiIcon('laurel')+'</div>':'')+html;$('#modal').showModal();$('#modal').scrollTop=0;requestAnimationFrame(()=>{decorateArt();popInk()});setTimeout(popInk,120)}
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function visualTier(it){return Math.max(0,Math.min(3,Number(it.id.slice(1))||0))}
function tierGlow(it){const tier=visualTier(it);return [' drop-shadow(0 1px 1px #e0f4e766)',` drop-shadow(0 0 3px ${it.color}66)`,` drop-shadow(0 0 7px ${it.color}aa) drop-shadow(0 0 15px ${it.accent}55)`,` drop-shadow(0 0 9px ${it.accent}dd) drop-shadow(0 0 22px ${it.color}aa)`][tier]}
const petShapes={
 d0:{fur:'#b6c596',light:'#fff1cf',ears:'M33 50C12 10 29 0 39 36L45 49 M53 45C52 12 71 0 68 22L64 51',tail:'M65 81Q87 65 84 83Q81 95 68 89'},
 d1:{fur:'#d47643',light:'#fff1cf',ears:'M25 51L20 19L45 39 M55 39L80 19L75 52',tail:'M60 87Q88 88 91 51Q106 87 83 95Q72 100 60 92'},
 d2:{fur:'#8975ab',light:'#eee3ff',ears:'M25 52L21 30L43 41 M55 41L79 30L75 53',tail:'M33 84L44 97L50 92L56 97L68 83'},
 d3:{fur:'#c89770',light:'#ffe6bd',ears:'M35 52Q6 52 12 34Q32 34 42 48 M59 48Q71 32 89 34Q91 51 64 54',tail:'M65 83Q76 66 84 69Q82 84 68 89'}
};
function dragonSVG(it,stars){
 if(it.portrait)return `<img class="pet-portrait" src="${it.portrait}" alt="${it.name}" draggable="false">`;
 // The four first pets have paintings too; the old flat drawing remains only where a star form is asked for.
 if(stars===undefined&&/^d[0-3]$/.test(it.id))return `<img class="pet-portrait" src="${artPath(it.id)}" alt="${it.name}" draggable="false">`;
 stars??=S.emberStars||0;
 const p=petShapes[it.id],owl=it.id==='d2';
 const extraTails=it.id==='d1'&&stars>=5?
  '<g fill="#e57632" stroke="#763a31"><path d="M48 87Q4 92 9 47Q21 67 34 63Q32 76 48 87Z"/>'+
  (stars===6?'<path d="M55 80Q90 63 83 24Q106 43 96 70Q82 85 55 89Z" fill="#ffbc49"/><path d="M16 63Q1 51 7 29Q18 51 29 49Z" fill="#ffd56a"/>':'')+'</g>':'';
 const antlers=it.id==='d3'?'<path d="M40 43L33 26L29 10M34 28L22 21 M60 43L67 26L71 10M66 28L78 21" fill="none" stroke="#d8ad61" stroke-width="4"/>':'';
 return `<svg class="pet-portrait" viewBox="0 0 104 104" role="img" aria-label="${it.name}, ${it.title}"><g stroke="#594636" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="${p.fur}">${extraTails}${antlers}<path d="${p.tail}"/><ellipse cx="51" cy="78" rx="24" ry="20"/><ellipse cx="50" cy="80" rx="13" ry="15" fill="${p.light}" stroke="none"/><path d="${p.ears}"/><path d="M23 58Q23 34 49 35Q77 33 78 58Q79 76 52 80Q25 77 23 58Z"/><g fill="${p.light}" stroke="none"><ellipse cx="39" cy="59" rx="${owl?13:8}" ry="9"/><ellipse cx="61" cy="59" rx="${owl?13:8}" ry="9"/></g><g fill="#322c30"><ellipse cx="40" cy="58" rx="3.5" ry="5"/><ellipse cx="60" cy="58" rx="3.5" ry="5"/></g><g fill="white" stroke="none"><circle cx="39" cy="56" r="1.4"/><circle cx="59" cy="56" r="1.4"/></g><path d="M46 65Q50 62 54 65L50 70Z" fill="${owl?'#efb052':'#694844'}"/><ellipse cx="36" cy="94" rx="9" ry="4"/><ellipse cx="64" cy="94" rx="9" ry="4"/></g></svg>`;
}
function upgradePet(id){
 if(!WonderGear.trainPet(S,id))return;
 save();collection();toast(item(id).name+' · Lv. '+WonderGear.petLevel(S,id));
}

function wingArt(it){return `<span class="wing-sprite raised-wing-pair wing-${it.id} tier-${visualTier(it)}" role="img" aria-label="${it.name} wings" style="--visual-tier:${visualTier(it)};--wing-art:url('${artPath(it.id)}');filter:${tierGlow(it).trim()||'none'}"><span class="raised-half raised-left"></span><span class="raised-half raised-right"></span></span>`}


function art(it){return it.type==='dragon'?dragonSVG(it):wingArt(it)}
const sectionPages={
home:[['home','City'],['profile','Profile'],['attributes','Attributes'],['fashion','Fashion']],
bag:[['bag','Loadout'],['inventory','Bag'],['forge','Crafting'],['warehouse','Warehouse']],
dungeons:[['dungeons','Bosses'],['realms','Realms'],['expLobby','EXP Dungeon']],
games:[['games','All games'],['defense','Castle Defense'],['merge','Dragon Merge'],['vale','Crownfall Vale'],['jungle','Jungle Trek'],['pairs','Harvest Pairs'],['burrow','Burrow Blitz'],['blocks','Bloom Blocks'],['petal','Petal Swap'],['dash','Starwing Dash'],['dash','Starwing Dash'],['bakery','Cloud Bakery'],['racers','Rainbow Racers'],['swarm','Skyling Rush'],['glass','Glass Friends'],['cascade','Crystal Cascade'],['party','Pet Merge']],
collection:[['collection','Pets'],['wings','Wings']],
cards:[['cards','Fish Journal']],
more:[['more','Menu'],['rankings','Rankings'],['quests','Quests'],['settings','Journal']]
};
const NAV_OFF=true;
function nav(){
if(screen==='fashion'){
 $('#nav').innerHTML=['Dresses','Hair','Weapons','Wings','Mounts'].map(name=>`<button aria-pressed="${fashionCategory===name}" onclick="changeFashionTab('${name}')">${name}</button>`).join('');
 return;
}
// The v301 bottom bar (Hero / Gear / Dungeons / Mini Games / Wonders / Cards / More) and its section tabs are gone
// (user 2026-12-04, circled them: "probably unnecessary"): the home dock and each room's Back / Menu lead everywhere.
if(NAV_OFF){$('#nav').innerHTML='';return}
const selected=screen==='collection'&&filter==='wings'?'wings':screen;
const active=Object.keys(sectionPages).find(section=>sectionPages[section].some(([id])=>id===selected))||'dungeons';
const tabs=sectionPages[active].map(([id,label])=>`<button aria-current="${selected===id?'page':'false'}" onclick="chooseSectionPage('${id}')">${label}</button>`).join('');
$('#nav').innerHTML='<div class="section-tabs" aria-label="Section pages">'+tabs+'</div>'+[['home','♧','Hero'],['bag','▣','Gear'],['dungeons','⚔','Dungeons'],['games','♜','Mini Games'],['collection','◇','Wonders'],['cards','▤','Cards'],['more','☰','More']].map(([id,icon,label])=>`<button class="${active===id?'active':''}" onclick="go('${id}')"><span class="navico">${uiIcon(({home:'hero',bag:'equipment',dungeons:'dungeons',games:'castle',collection:'dragon',cards:'quests',more:'more'})[id])}</span><span class="nav-label">${label}</span></button>`).join('')}

function intro(){chooseIntro('2d')}


function chooseIntro(){try{localStorage.setItem(INTRO_KEY,'2d')}catch{}openScreen('home')}
function chooseSectionPage(id){
 if(id==='wings'||id==='collection'){filter=id==='wings'?'wings':'dragon';go('collection');return}
 go(id);
}
function moreMenu(){$('#main').innerHTML=`<div class="game-section-title">${uiIcon('more')}<h1>Sky Garden</h1></div><div class="royal-launcher">${[['heroes','scene-settings','Heroes','more'],['rankings','scene-ranking','Rankings','ranking'],['quests','scene-quests','Quests','quests'],['settings','scene-settings','Journal','settings']].map(([id,scene,label,icon])=>`<button class="launcher-tile" aria-label="${label}" onclick="go('${id}')">${artImage(scene,label)}<span class="launcher-shade"></span><span class="launcher-icon">${uiIcon(icon)}</span><strong>${label}</strong></button>`).join('')}</div>`;}

function stopGame(){$('#game')?._resize?.disconnect();delete document.body.dataset.playing;window.Wonder3D?.dispose();window.WonderEffects?.clear();clearInterval(worldTimer);clearInterval(rankingTimer);cancelAnimationFrame(loop);loop=0;if(game){game.running=false;game=null}gamePaused=false}
// The cross goes ONE step back (user 2026-12-29, a line drawn Bag -> Devour -> cross: it threw her out to the main screen). `trail` = the screens on the way here; pages of one bottom bar count as one step (Bag, Crafting, Warehouse, Devour: the cross of the last three leads to the page she came in by).
const TRAIL_BARS=[['cityBag','cityCraft','cityVault','cityDevour'],['fashion','citySupreme','relics','eliteSale']],TRAIL_SKIP=['title','heroes','heroNew','dungeon','arena','isleArena'];
let trail=[],backTap=0;
function trailStep(id){if(id==='home'||TRAIL_SKIP.includes(id)){trail=[];return}const at=trail.indexOf(id);if(at>=0){trail.length=at+1;return}const bar=TRAIL_BARS.find(b=>b.includes(id)),first=bar?trail.findIndex(x=>bar.includes(x)):-1;if(first>=0)trail.length=first+1;trail.push(id)}
function trailBack(){const prev=trail.length>1&&trail[trail.length-1]===screen?trail[trail.length-2]:'';return Date.now()-backTap<60&&!(game?.running&&!game.ended)&&prev?prev:''}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{backTap=e.target?.closest?.('#main [data-back]')?Date.now():0},true);
function go(id){if(id==='home'){const prev=trailBack();backTap=0;if(prev)id=prev}if(id==='profile')id='character';if(id==='citySkin'&&typeof skinOpen==='function')return skinOpen();if(id==='home'&&typeof hallBack==='function'&&hallBack())id='powerHall';// Upgrade Hall: rooms opened from it go back to it
if(id==='defense')id='defenseLobby';if(typeof Unlocks!=='undefined'&&Unlocks.why(S,id)){unlockCard(id);return}// the old v301 profile page is retired (user: "what is this?"); Character is the hero page
if(screen==='home'&&id!=='home'&&$('#city-drawer')?.hidden)returnToDrawer=false;if(game?.running&&!game.ended){if(typeof bgfCan==='function'&&bgfCan()){bgfLeave(id);return}if(game.mode==='chest'){chhLeave(id);return}if(game.mode==='cloud'){cloudCrawlHand(game);gamePaused=false;openScreen(id);return}/* the war fight goes on by the clock */leaveAsk(id);return}openScreen(id)}
// One clean window when a running game is left: what happens, Keep playing or Leave. No Menu pill, no extra buttons.
function leaveAsk(id){if(game?.kind==='merge'){if(game.finale){endMerge(true);return}if(game.drops){mergeKeep(true);game.running=false;game.ended=true;gamePaused=false;openScreen(id);toast('Your nest is kept.');return}}const was=gamePaused;gamePaused=true;leaveTo=id;popup(`<div class="leave-pop"><span class="leave-ico">${uiIcon('back')}</span><h2>Leave this game?</h2><p>This run ends without a reward.<br>Your progress and collection are safe.</p><div class="leave-actions"><button class="leave-stay" onclick="leaveStay(${was})">${denPlain}${uiIcon('play')}Keep playing</button><button class="leave-go" onclick="leaveNow()">${denPlain}${uiIcon('back')}Leave</button></div></div>`);$('#modal').classList.add('leave-modal');$('#modal').addEventListener('close',()=>{if(leaveTo!==null){leaveTo=null;gamePaused=was}},{once:true})}
let leaveTo=null;
function leaveStay(was){leaveTo=null;gamePaused=was;$('#modal').close()}
function leaveNow(){const id=leaveTo||'games';leaveTo=null;if(game){game.running=false;game.ended=true}gamePaused=false;$('#modal').close();openScreen(id)}
let selectedFishCard='',cardsBack='';
window.WonderFishAlbum={
 read:()=>S.fishCards||MoonwaterFish.deviceRecords(),
 catch(id,kg){
  S.fishCards??=MoonwaterFish.deviceRecords();
  const old=MoonwaterFish.recordCatch(S.fishCards,id,kg);
  save();
  return old;
 },
 open(id){
  selectedFishCard=MoonwaterFish.byId.has(id)?id:'';
  cardsBack=screen==='fishing'?'fishing':'';// back from the card book returns to the lake when opened there
  go('cards');
 }
};
function showFishJournal(){
 const query=selectedFishCard?'?fish='+encodeURIComponent(selectedFishCard):'';
 selectedFishCard='';
 $('#main').innerHTML='<iframe class="album-frame" title="Fish Journal" src="fish-journal.html'+query+'"></iframe>';
}
// Double-tap guard (user: "we double tap and it drops back to the main menu"): the second tap of a double tap used
// to land on whatever the NEW screen has under the finger (often a Back or Menu button). Clicks in the first 450 ms
// after a screen change are ignored.
let screenChangedAt=0;
// Resume after a reload (user: "games drop to the main menu in the middle of play"). The in-chat preview reloads
// when a new version is published, and iPad Safari can reload a heavy page under memory pressure; both used to land on
// the home screen. The last screen is remembered for 30 minutes and reopened on start; a game that was running comes
// back to its lobby or to the Mini Games list (its run cannot be restored).
const LAST_SCREEN_KEY='wow-last-screen',RESUME_AS={world:'home',wish:'home',jungle:'games',merge:'games',defense:'games',vale:'games',dungeon:'dungeons',isleArena:'home',cityExplore:'home',cityBounty:'cityTrail',intro:'home'};
function rememberScreen(id){try{localStorage.setItem(LAST_SCREEN_KEY,JSON.stringify({id,t:Date.now()}))}catch{}}
function resumeScreen(){try{const v=JSON.parse(localStorage.getItem(LAST_SCREEN_KEY)||'null');if(!v||typeof v.id!=='string'||Date.now()-v.t>30*60e3)return null;const id=v.id==='merge'&&typeof S!=='undefined'&&S.mergeRun?'merge':v.id==='defense'&&typeof S!=='undefined'&&S.defRun?'defenseLobby':RESUME_AS[v.id]||v.id;return id==='home'||(typeof Unlocks!=='undefined'&&Unlocks.why(S,id))?null:id}catch{return null}}
// Only the second tap of a double tap is ignored, the one at the SAME place (2026-12-30, user: "you press and it jumps out at once"): whoever closes a window and presses another button is heard at once.
let lastTapAt=[0,-999,-999];const sameTap=(e,t=Date.now())=>t-lastTapAt[0]<450&&Math.hypot((e.clientX||0)-lastTapAt[1],(e.clientY||0)-lastTapAt[2])<44;
document.addEventListener?.("click",e=>{if(!e.isTrusted)return;const t=Date.now(),twin=sameTap(e,t);lastTapAt=[t,e.clientX||0,e.clientY||0];if(twin&&t-screenChangedAt<450&&e.target.closest?.('button,a,[onclick]')){e.stopPropagation();e.preventDefault()}},true);
/* the shared painted rooms (one style, stage.css "One style"): terrace, workshop, pet garden, dusk, hall */
function roomArtVars(){const r=document.documentElement;if(!r?.style?.setProperty||r.style.getPropertyValue?.('--rm-terrace'))return;for(const n of ['terrace','workshop','petgarden','dusk','hall'])r.style.setProperty('--rm-'+n,`url('${artPath('room-'+n)}')`);for(const n of ['frame','bar'])r.style.setProperty('--kit-'+n,`url('${artPath('kit-'+n)}')`)/* the two plates of the game: .kit-plate, .kit-tag */}
function openScreen(id){screenChangedAt=Date.now();trailStep(id);roomArtVars();if(id!=='home'&&/^Tap: .+fingers: zoom/.test($('#toast')?.textContent||''))$('#toast').classList?.remove('show');/* the home hint stays at home */if(typeof blkClean==='function')blkClean();/* never leave a dragged Bloom Blocks piece over another screen */if(id!=='home'){wingTry='';if(typeof placePeek!=='undefined')placePeek=''}resultClose();rememberScreen(id);if(typeof Unlocks!=='undefined')try{Unlocks.visit(S,id)}catch{}if(typeof storeLeave==='function')storeLeave(id);if(typeof hallLeave==='function')hallLeave(id);if(typeof guideLeave==='function')guideLeave(id);if(screen==='cascade'&&id!=='cascade'&&typeof cascadeStop==='function')cascadeStop();if(screen==='party'&&id!=='party'&&typeof partyStop==='function')partyStop();if(screen==='siege'&&id!=='siege'&&typeof siegeStop==='function')siegeStop();if(screen==='vow'&&id!=='vow'&&typeof vowStop==='function')vowStop();if(screen==='isleArena')leaveIsleArena();if(screen==='cityExplore')leaveExploreFight();if(id==='eliteSale')elitePiece='outfit';if(id==='cityHunting'){huntMode=0;huntFloor=WonderGear.unlockedTier(S);huntSlot=0;}if(id==='cityBounty'){bountyPage=0;bountyRank=0;}if(id==='cityGameplay'){playSection=0;playMaterial=0;playTier=3;}if(id==='cityDaily')dailyPage=0;if(id==='cityForge'){smithPage='Forge';smithMode='Enhance';smithUid=null;}if(id==='citySkin'){skinTab=0;skinMode='Upgrade';skinVariant=0;skinHidden=false;}if(id==='cityCompanion'){companionKey=companionKeyNext||'elf';companionKeyNext='';companionMode='Upgrade';}if(id==='cityPet'){petPage=petPageNext||'Formation';petPageNext='';petFocus=homePetPick||S.dragon;homePetPick=null;petBack=petBackNext;petBackNext='';}const restoreDrawer=id==='home'&&returnToDrawer;if(id==='home'){cityExpanded=true;returnToDrawer=false;}if(id==='fashion'){stylePick=null;clothingPreview=undefined;reinaPreview=S.reinaFashion?.equipped || 0;wingPreview=S.reinaFashion?.wingSkin||'';fashionCategory='Dresses';}stopGame();screen=id;nav();render();if(restoreDrawer)toggleCityDrawer();$('#main').scrollTop=0;$('#main').scrollLeft=0;window.WonderEffects?.enter?.()}
function render(){if(typeof Unlocks!=='undefined')Unlocks.st(S);document.body.classList?.toggle?.('painted-hero',!!(typeof heroPainted==='function'&&heroPainted()));if(screen==='profile')screen='character';if(screen==='glide')screen='dash';if(screen==='world')screen='home';if(screen==='cityBounty')screen='cityTrail';document.body.classList.remove('is-3d');document.body.dataset.screen=screen;wallet();nav();if(screen==='isleArena')renderIsleArena();else if(screen==='eliteSale')eliteStore();else if(screen==='citySupreme')citySupreme();else if(screen==='cloudWar')cityCloudWar();else if(screen==='cityExplore')cityExplore();else if(screen==='cityHunting')cityHunting();else if(screen==='cityBounty')cityBounty();else if(screen==='cityGameplay')cityGameplay();else if(screen==='cityDaily')cityDaily();else if(screen==='cityForge')cityForge();else if(screen==='citySkin')citySkin();else if(screen==='cityCompanion')cityCompanion();else if(screen==='cityPet')cityPet();else if(screen==='cityCraft')cityCraft();else if(screen==='citySynth')citySynth();else if(screen==='worldMap')showWorldMap();else if(screen==='pier')showPier();else if(screen==='cityBag')cityBag();else if(screen==='cityVault')cityVault();else if(screen==='citySummon')citySummon();else if(screen==='cityContest')cityContest();else if(screen==='citySocial')citySocial();else if(screen==='cityGuild')cityGuild();else if(screen==='cityDevour')cityDevour();else if(screen==='character')reinaCharacter();else if(screen==='fashion')(typeof heroSaber==='function'&&heroSaber()?saberFashion():reinaAtelier());else if(screen==='attributes')characterSheet();else if(['inventory','forge','warehouse'].includes(screen))gearWorkspace();else if(screen==='profile')heroProfile();else if(screen==='home')home();else if(screen==='intro')intro();else if(screen==='more')moreMenu();else if(screen==='bag')bag();else if(screen==='collection')collection();else if(screen==='wish'){screen='home';home()}else if(screen==='games')games();else if(screen==='cards')showFishJournal();else if(screen==='fishing')$('#main').innerHTML=`<iframe title="Moonwater Fishing" src="fishing.html" style="display:block;width:100%;height:100%;min-height:290px;border:0;border-radius:12px"></iframe>`;else if(screen==='world')realm();else if(screen==='rankings')rankings();else if(screen==='quests')questBoard();else if(screen==='expLobby')expLobby();else if(screen==='dungeons'){lobbyFresh();dungeonLobby()}else if(screen==='settings')settings();else if(screen==='defense')startDefense();else if(screen==='merge')startMerge();else if(screen==='jungle')showJungle();else if(screen==='pairs')showPairs();else if(screen==='burrow')showBurrow();else if(screen==='blocks'&&typeof showBlocks==='function')showBlocks();else if(screen==='petal'&&typeof showPetal==='function')showPetal();else if(screen==='glide'&&typeof showGlide==='function')showGlide();else if(screen==='dash'&&typeof showDash==='function')showDash();else if(screen==='bakery'&&typeof showBakery==='function')showBakery();else if(screen==='racers'&&typeof showRacers==='function')showRacers();else if(screen==='citySkill')citySkill();else if(screen==='wishwell')showWishwell();else if(screen==='blessings')showBlessings();else if(screen==='titles')showTitles();else if(screen==='bossWheel')showBossWheel();else if(screen==='garden')showGarden();else if(screen==='realms')showRealms();else if(screen==='topup')showTopup();else if(screen==='patron')showPatron();else if(screen==='festTop'){topupTab='fest';showTopup()}else if(screen==='cascade')showCascade();else if(screen==='party')showParty();else if(screen==='rites')showRites();else if(screen==='cityTrail')cityTrail();else if(screen==='mustdo')showMustDo();else if(screen==='guildQuests')showGuildQuests();else if(screen==='gathering')showGathering();else if(screen==='allyHelp')showAllyHelp();else if(screen==='quiz')showQuiz();else if(screen==='relics')showRelics();else if(screen==='album')showAlbum();else if(screen==='mind')showMind();else if(screen==='glyphs')showGlyphs();else if(screen==='advance')showAdvance();else if(screen==='wingRoom')showWingRoom();else if(screen==='soulRoom')showSoulRoom();else if(screen==='holyRoom')showHolyRoom();if(screen==='dragonRoom')showDragonRoom();if(screen==='auraRoom')showAuraRoom();if(screen==='starRoom')showStarRoom();if(screen==='zephyrRoom')showZephyrRoom();if(screen==='vineRoom')showVineRoom();if(screen==='loomRoom')showLoomRoom();if(screen==='starmask')showStarmask();if(screen==='radRoom')showRadRoom();else if(typeof ASCENT!=='undefined'&&ASCENT.screens[screen])showAscent(ASCENT.screens[screen]);else if(screen==='aegisRoom')showAegisRoom();else if(screen==='rankRush')showRankRush();else if(screen==='huntHall')showHuntHall();else if(screen==='mrPets')showMrPets();else if(screen==='titans')showTitans();else if(screen==='grace')showGrace();else if(screen==='shop')showStore();else if(screen==='powerHall')showPowerHall();else if(screen==='treasure')showTreasure();else if(screen==='skyRally')showSkyRally();else if(screen==='levelRace')showLevelRace();else if(screen==='guide')showGuide();else if(screen==='schedule'&&typeof showSchedule==='function')showSchedule();else if(screen==='bridgeRoom')showBridgeRoom();else if(screen==='moonRoom')showMoonRoom();else if(screen==='shipRoom')showShipRoom();else if(screen==='atlasRoom')showAtlasRoom();else if(screen==='title')showTitle();else if(screen==='heroes')showHeroes();else if(screen==='heroNew')showHeroNew();else if(screen==='siege')showSiege();else if(screen==='vow')showVow();else if(screen==='vale')startVale();else if(screen==='defenseLobby')showDefenseLobby();if(screen==='mirage'&&typeof showMirage==='function')showMirage();if(screen==='gallop')showGallop();if(screen==='swarm'&&typeof showSwarm==='function')showSwarm();if(screen==='glass'&&typeof showGlass==='function')showGlass();if(screen==='pact'&&typeof showPact==='function')showPact();if(screen==='yard'&&typeof showYard==='function')showYard();if(screen==='walk'&&typeof showWalk==='function')showWalk();if(screen==='museum'&&typeof showMuseum==='function')showMuseum();if(screen==='dyes'&&typeof showDyes==='function')showDyes();if(screen==='season'&&typeof showSeason==='function')showSeason();else if(screen==='editions'&&typeof showEditions==='function')showEditions();if(screen==='wingAtelier'&&typeof showAtelier==='function')showAtelier();if(screen==='skyPass'&&typeof showSkyPass==='function')showSkyPass();if(screen==='cloudModes'&&typeof showCloudModes==='function')showCloudModes();if(screen==='testJournal'&&typeof showTestJournal==='function')showTestJournal();requestAnimationFrame(decorateArt);if(typeof unlockChips==='function')requestAnimationFrame(unlockChips);if(screen==='home'&&typeof unlockNews==='function'&&!(typeof tutActive==='function'&&tutActive()))setTimeout(unlockNews,700);if(screen==='home'&&typeof firstAuto==='function'&&!window.WOW_NO_GATE&&!(typeof tutActive==='function'&&tutActive()))setTimeout(firstAuto,900)}
function renderHeroReadout(st){const fr=S.supreme?.frame&&(WonderGear.supremeById[S.supreme.frame]||WonderGear.frameById[S.supreme.frame]);$('#profileReadout').innerHTML=`<div class="profile-face ${fr?'framed':''}"><img src="assets/generated/reina-avatar.webp" alt="Reina">${fr&&typeof frameArt==='function'?frameArt(fr.id,false,'pf-head'):''}<b>Lv. ${level()}</b></div><div class="profile-vitals"><strong aria-label="Combat power ${fmt(st.power)}">${uiIcon('power')}<small>Power</small>${fmt(st.power)}</strong><span class="profile-hp">HP ${fmt(st.health)}</span></div>`;}
// Every mount shares one rider pose and saddle, so each dress and hairstyle fits all of them.
// `base` is the mount under the bald rider (scripts/build-mounted.py); the Silver Tabby is free.
const mounts = [
  {id:'silver-tabby', name:'Silver Tabby', rarity:'Common', icon:'mount-icon-silver-tabby', rider:'reina-silver-tabby', base:'fit-control-mount-base', cost:0},
  // Star Rites mounts (src/rites.js skinsBy, each rite its own): never sold for gold, owned when the rite adds them to S.mountsOwned.
  ...[['hoard-wyrm','Goldhoard Wyrm','UR','Dragon Hoard'],['ember-salamander','Cinder Salamander','SSR','Dragon Hoard'],['moon-swan','Moonwell Swan','UR','Moonwell Rite'],['crescent-lynx','Crescent Lynx','SSR','Moonwell Rite'],
    ['star-whale','Starfall Skywhale','UR','Starfall Vault'],['meteor-hound','Meteor Hound','SSR','Starfall Vault'],['petal-qilin','Petal Qilin','UR','Celestial Bloom'],['bloom-capy','Blossom Capybara','SSR','Celestial Bloom']].map(([id,name,rarity,rite])=>({id,name,rarity,icon:'mount-icon-'+id,base:'fit-control-ride-'+id,cost:Infinity,rite})),
  // Holiday Shop mount (season.js): bought for euros in its holiday, never for gold.
  {id:'frostbell-reindeer', name:'Frostbell Reindeer', rarity:'SR', icon:'mount-icon-frostbell-reindeer', base:'fit-control-ride-frostbell-reindeer', cost:Infinity, season:'Holiday Shop'},
  {id:'frostpaw-bear', name:'Frostpaw Polar Bear', rarity:'SR', icon:'mount-icon-frostpaw-bear', base:'fit-control-ride-frostpaw-bear', cost:Infinity, season:'Holiday Shop'},
  {id:'fortune-lion', name:'Fortune Lion', rarity:'SR', icon:'mount-icon-fortune-lion', base:'fit-control-ride-fortune-lion', cost:Infinity, season:'Holiday Shop'},
  {id:'aurora-owl', name:'Aurora Snow Owl', rarity:'SR', icon:'mount-icon-aurora-owl', base:'fit-control-ride-aurora-owl', cost:Infinity, season:'Holiday Shop'},
  {id:'drake-onyx', name:'Sovereign Drake · Onyx', rarity:'SR', icon:'mount-icon-drake-onyx', base:'fit-control-ride-drake-onyx', cost:Infinity, season:'Limited Edition', ed:true},
  {id:'drake-crimson', name:'Sovereign Drake · Crimson Regalia', rarity:'SR', icon:'mount-icon-drake-crimson', base:'fit-control-ride-drake-crimson', cost:Infinity, season:'Limited Edition', ed:true},
  {id:'drake-prism', name:'Sovereign Drake · Prismatic', rarity:'SR', icon:'mount-icon-drake-prism', base:'fit-control-ride-drake-prism', cost:Infinity, season:'Limited Edition', ed:true},
  {id:'rose-fawn', name:'Rosepetal Fawn', rarity:'SR', icon:'mount-icon-rose-fawn', base:'fit-control-ride-rose-fawn', cost:Infinity, season:'Holiday Shop'},
  ...[["moon-unicorn", "Moonlight Unicorn"], ["emerald-stag", "Emerald Stag"], ["ember-fox", "Ember Fox"], ["azure-drake", "Azure Drake"], ["golden-gryphon", "Golden Gryphon"], ["frost-wolf", "Frost Wolf"], ["rose-pegasus", "Rose Pegasus"], ["star-kirin", "Starlight Kirin"], ["amethyst-panther", "Amethyst Panther"], ["sunfire-lion", "Sunfire Lion"], ["cloud-ram", "Cloud Ram"], ["tide-turtle", "Tide Turtle"], ["thunder-tiger", "Thunder Tiger"], ["snow-owl", "Snowfeather Owl"], ["rainbow-phoenix", "Rainbow Phoenix"], ["midnight-steed", "Midnight Steed"], ["honey-bear", "Honey Bear"], ["lotus-koi", "Lotus Koi"], ["moon-rabbit", "Moon Rabbit"], ["bamboo-panda", "Bamboo Panda"]].map(([id,name])=>({id,name,rarity:'Rare',icon:'mount-icon-'+id,base:'fit-control-ride-'+id,cost:1500}))
];
function ownsMount(id){return id==='silver-tabby'||Boolean(S.mountsOwned?.includes(id))||(typeof CompUp!=='undefined'&&CompUp.formOwned(S,id));}
// A Star Rites mount she does not own yet: say where it comes from instead of a price (true = handled).
// Fishing opens twice a UTC day for an hour (user 2026-12-04: "fishing 1 or 2 times a day, by time, not always"); the
// evening window is Moonlit Fishing (MustDo.timed 'moon', rarer fish). [from, to] hours UTC, placeholders.
const FISH_TIMES=[[12,13],[22,23]];
// Open all day for now (2026-12-10, user: "Emilio wants to fish, make it available, no time limit for now"): set false to bring the windows back.
const FISH_ALWAYS=true;
// Home pets glow by rarity (2026-12-05): halo, ground ring and rising sparkles in the rarity colour, more for rarer pets
// Active garden dish buffs as a small ivory chip beside the Garden icon (icon + time left); taps go to the garden's Cooking tab.
function homeDishBuffs(){let b=[];try{b=Garden.activeBuffs(S)}catch{}if(!b.length)return '';return '<span class="city-dish" aria-label="Active dish buffs">'+b.slice(0,3).map(x=>{const m=Math.ceil(x.left/60000);return '<span title="'+esc(x.dish.buff.text)+'"><img src="'+gdGood(x.dish.out)+'" alt=""><b>'+(m>=60?Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):''):m+'m')+'</b></span>'}).join('')+(b.length>3?'<em>+'+(b.length-3)+'</em>':'')+'</span>'}
const HOME_PET_RAR={Common:'c',Rare:'r',Epic:'e','Super Rare':'s',Legendary:'l',Mythic:'l'};
const HOME_PET_SPARKS={c:2,r:3,e:4,s:6,l:8};
function homePetGlow(rk){return '<span class="hp-glow" aria-hidden="true"><b></b><u></u>'+'<i></i>'.repeat(HOME_PET_SPARKS[rk]||3)+'</span>'}
function fishTimes(){return FISH_TIMES}
function fishWindow(now=Date.now()){
 const d=new Date(now),day=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()),h=3600e3;
 if(FISH_ALWAYS)return {open:true,always:true,starts:day,ends:day+864e5};
 for(const [a,b] of FISH_TIMES){const s=day+a*h,e=day+b*h;if(now>=s&&now<e)return {open:true,starts:s,ends:e}}
 const next=Math.min(...[0,1].flatMap(k=>FISH_TIMES.map(([a])=>day+k*864e5+a*h)).filter(t=>t>now));return {open:false,next};
}
setInterval(()=>{const b=document.querySelector('.city-extra :is(.fish-open,.fish-shut):not(.gg-badge)');if(b)b.outerHTML=fishBadge();const g=document.querySelector('.city-left-events .gg-home');if(g&&typeof gatherHomeIcon==='function')g.outerHTML=gatherHomeIcon()},30000);
function fishClock(ms){const m=Math.max(0,Math.ceil(ms/6e4));return m>=60?Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m':m+'m'}
function fishLocalHour(h){const t=new Date(Date.UTC(2026,0,1,h));return t.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}
function fishBadge(){const w=fishWindow();if(w.always)return '<em class="fish-open">Open</em>';return w.open?`<em class="fish-open">Open · ${fishClock(w.ends-Date.now())}</em>`:`<em class="fish-shut">in ${fishClock(w.next-Date.now())}</em>`}
function riteMountNote(m){if(m?.ed&&!ownsMount(m.id)){if(typeof editionsOpen==='function')editionsOpen();return true}if(m?.season&&!ownsMount(m.id)){if(typeof seasonOpen==='function')seasonOpen();return true}if(!m?.rite||ownsMount(m.id))return false;toast(m.rite+' exclusive · win it in Star Rites');return true;}
function currentMount(){
  reconcileLeaflightMount();
  const id = S.mountId === undefined && S.ridingSilverTabby ? 'silver-tabby' : S.mountId;
  return mounts.find(mount => mount.id === id);
}
// Every dress and hairstyle has its own layer for the riding pose, so any look can ride.
function leaflightMountCompatible(){return true;}
function reconcileLeaflightMount(){
 if(!leaflightMountCompatible()&&(S.mountId||S.ridingSilverTabby)){
  S.mountId='';delete S.ridingSilverTabby;return true;
 }
 return false;
}
// The mount Reina last chose in Fashion; riding and dismounting keep that choice.
function chosenMount(){return mounts.find(m=>m.id===S.mountPick&&ownsMount(m.id))||mounts[0];}
// Home "Auto battle" tool (user replaced the old Realm / Combat icons): turns dungeon auto battle on or off for the next
// fights (the same setting as the Auto button in the halls); the tool shows a green ring while it is on.
let homePetPick=null;// the pet the Pets room opens on (petOpen)
function homeAutoToggle(btn){const on=!(typeof autoFightOn==='function'&&autoFightOn());try{localStorage.setItem('wow-auto-fight',on?'1':'0')}catch{}
 if(btn){btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',String(on))}toast(on?'Auto battle on: Reina fights the dungeons on her own.':'Auto battle off: you steer in the dungeons.')}
function toggleMount(){
  if(!leaflightMountCompatible()){toast('This combination is shown standing. The complete Leaflight set supports riding.');return;}
  S.mountId = currentMount() ? '' : chosenMount().id;
  delete S.ridingSilverTabby;
  save();
  if(screen==='profile')heroProfile();else home();
  document.querySelector('.mount-toggle')?.focus?.({preventScroll:true});
}
const partyWardrobe = {
  paladin:{label:'Paladin', outfit:'Roseguard', id:'roseguard', gold:1200},
  mage:{label:'Storm mage', outfit:'Starfall', id:'starfall', gold:1200},
  healer:{label:'Priestess', outfit:'Lilyveil', id:'lilyveil', gold:1200},
  rogue:{label:'Rogue', outfit:'Emberleaf', id:'emberleaf', gold:1200}
};
const outfitCatalog=Object.fromEntries(Object.values(partyWardrobe).map(item=>[item.id,item]));
outfitCatalog.moonblossom={id:'moonblossom',outfit:'Moonblossom',gold:1200};
const reinaDresses = [
  ['dawnpetal','Sky Courier'], ['frostlace','Moonlit Ballerina'],
  ['nightbloom','Garden Apothecary'], ['sunweave','Masquerade Countess'],
  ['tidal','Amber Dancer'], ['emberveil','Northern Wayfarer'],
  ['willow','Iridescent Moth Queen'], ['stardust','Cloudfleet Captain'],
  ['pearl','Cherry Blossom Kimono'], ['sapphire','Clockwork Artisan'],
  // Second collection
  ['aurora','Aurora Sorceress'], ['rosethorn','Rosethorn Duelist'], ['seafoam','Seafoam Siren'], ['ravenwing','Ravenwing Huntress'],
  ['sunflower','Sunflower Shepherdess'], ['frostqueen','Frostqueen Regalia'], ['autumn','Autumn Minstrel'], ['starlit','Starlit Astronomer'],
  ['coral','Coral Corsair'], ['jade','Jade Empress'],
  // Crown Set exclusives: only from the Crown Boutique (supremeSets in gear-data.js), never for gold
  ['phoenix','Phoenix Empress'], ['snowqueen','Crystal Snow Queen'], ['peacock','Peacock Jade'], ['galaxy','Starlit Galaxy'],
  ['mermaid','Mermaid Princess'], ['icequeen','Ice Queen'], ['sweetheart','Sweetheart'], ['dragonempress','Celestial Dragon Empress'],
  // Star Pact union outfits (pact.js): only from the union rites and the Squirrel Hollow, never for gold
  ['pactlantern','Lantern Promise'], ['pactmoon','Moonlit Accord'], ['pactpicnic','Blossom Picnic'], ['pactcomet','Twin Comet'],
  // Holiday Shop costumes (season.js): bought for euros in their holiday, never for gold
  ['xmsnow','Snowman Costume'], ['xmtree','Christmas Tree Costume'], ['xmpenguin','Penguin Costume'], ['xmelf','Christmas Elf Costume'], ['xmfairy','Snow Fairy Costume'], ['xmangel','Christmas Angel Costume'],
  ['hdqipao','Lantern Qipao Costume'], ['hdlion','Lion Dance Costume'], ['hdharlequin','Harlequin Costume'], ['hdvenice','Venetian Masquerade Costume'], ['hdcupid','Cupid Costume'], ['hdrose','Rose Bouquet Costume'], ['jnicelan','Ice Lantern Costume'], ['jnaurora','Aurora Skater Costume']
].map(([id,outfit])=>({id,outfit,gold:1200,reinaOnly:true}));
// Fashion themes: one gown per own avatar frame (WonderGear.avatarFrames: frame + bubble + gown + bow of one theme).
// Gold price by the theme's rarity (placeholders).
const THEME_GOWNS={rose:'Rose Balloon Gala',dragonling:'Dragonling Festival',pumpkin:'Pumpkin Night Witch',harvest:'Harvest Maiden',pirate:'Pirate Captain',
 clockwork:'Clockwork Engineer',holly:'Winter Holly',lantern:'Lantern Festival',seaside:'Seaside Summer',idol:'Idol Stage',ocean:'Ocean Wave',
 hourglass:'Hourglass Chronomancer',arcade:'Neon Arcade',inferno:'Inferno Charm',fairy:'Fairy Garden',starmoon:'Star-Moon Empress',
 sakura:'Sakura Spring',meadow:'Daisy Meadow',candy:'Candy Land',teaparty:'Tea Party',bunny:'Spring Bunny',carnival:'Carnival Ringmaster',
 library:'Grand Scholar',melody:'Melody Concert',snowfall:'Snowfall Coat',northlight:'Northern Lights',oasis:'Desert Oasis',tropic:'Tropical Bloom',
 papillon:'Butterfly Dream',kitty:'Kitty Cafe',foxwood:'Fox Ranger',royal:'Royal Court',knight:'Silver Knight',owl:'Night Owl',storm:'Thunderstorm',
 gem:'Crystal Gems',honey:'Honey Bee',rainbow:'Rainbow Sky',gothic:'Gothic Rose',lotus:'Lotus Pond'};
const THEME_GOLD={sr:2500,ssr:5000};
for(const f of WonderGear.avatarFrames)reinaDresses.push({id:f.dress,outfit:THEME_GOWNS[f.id],gold:THEME_GOLD[f.rar],reinaOnly:true,theme:f.id});
const PREMIUM_LOOKS=new Set(['fashion-wing-45','fashion-wing-42','fashion-wing-43','fashion-wing-44','phoenix','snowqueen','peacock','galaxy','fashion-wing-21','fashion-wing-22','fashion-wing-23','fashion-wing-24','mermaid','icequeen','sweetheart','fashion-wing-25','fashion-wing-26','fashion-wing-27','fashion-wing-28','fashion-wing-29','fashion-wing-30','fashion-wing-31','fashion-wing-32','fashion-wing-33','fashion-wing-34','fashion-wing-35','fashion-wing-36','fashion-wing-37','fashion-wing-38','dragonempress','fashion-wing-39','weapon:64']);
const RITE_WINGS={'fashion-wing-45':'Dragon Hoard (grand prize)','fashion-wing-42':'Celestial Bloom (ultra prize)','fashion-wing-32':'Moonwell Rite (ultra prize)','fashion-wing-44':'Starfall Vault (ultra prize)','fashion-wing-28':'Moonwell Rite','fashion-wing-29':'Dragon Hoard','fashion-wing-30':'Starfall Vault','fashion-wing-31':'Celestial Bloom','fashion-wing-33':'Moonwell Rite','fashion-wing-34':'Moonwell Rite','fashion-wing-35':'Moonwell Rite','fashion-wing-36':'Moonwell Rite','fashion-wing-43':'Moonwell Rite'};
function wingDungeonNote(id){return typeof WingRoom!=='undefined'&&WingRoom.getMorph(id)}
// Crown Set bows of their own (only from the Crown Boutique's Weapon Pack, never for gold).
const SUPREME_BOWS=new Set([64]);
const PACT_LOOKS=new Set(['pactlantern','pactmoon','pactpicnic','pactcomet']);
// Holiday Shop looks (season.js): owned when bought there, never sold for gold, not in Apparel.
const SEASON_LOOKS=new Set(['xmsnow','xmtree','xmpenguin','xmelf','xmfairy','xmangel','fashion-wing-40','fashion-wing-41','hdqipao','hdlion','hdharlequin','hdvenice','hdcupid','hdrose','fashion-wing-46','jnicelan','jnaurora','fashion-wing-47']);
const EDITION_LOOKS=new Set(['fashion-wing-48','fashion-wing-49','fashion-wing-50']);
const premiumLocked=id=>(PREMIUM_LOOKS.has(id)||PACT_LOOKS.has(id)||SEASON_LOOKS.has(id)||EDITION_LOOKS.has(id))&&!(ownsOutfit(id)||S.reinaFashion?.wingSkins?.includes(id)||S.reinaFashion?.wingSkin===id);
function premiumNote(id){if(EDITION_LOOKS.has(id)&&typeof editionsOpen==='function')return editionsOpen('fashion');if(SEASON_LOOKS.has(id)&&typeof seasonOpen==='function')return seasonOpen('fashion');if(PACT_LOOKS.has(id))return toast('Friendship outfit · perform a friendship rite (drawer → Friendship)');if(wingDungeonNote(id))return toast('Dungeon wings · copies drop from dungeon guardians and Skyplume Spire (Wings room, Looks)');if(typeof Atelier!=='undefined'&&Atelier.pool.includes(id)&&(Atelier.featured()===id||Atelier.owns(S,id)))return atelierOpen('fashion',id);if(RITE_WINGS[id])return toast(typeof Atelier!=='undefined'&&Atelier.pool.includes(id)?'Star Rites · or the Wing Atelier in its week (Crown Boutique → Wings)':'Star Rites exclusive · win it in '+RITE_WINGS[id]);toast('Crown Set exclusive · find it in the Crown Boutique')}
for(const dress of reinaDresses)outfitCatalog[dress.id]=dress;
outfitCatalog.leaflight={id:'leaflight',outfit:'Leaflight',gold:0,reinaOnly:true};
let clothingPreview;
function currentDress(){
  return (S.reinaFashion?.equipped & 2) ? (S.costumes?.equipped?.reina || 'moonblossom') : '';
}
// Card meta read from the card's own action, so URLs (data URIs in the chat preview) do not matter:
// rarity frame (UR exclusive, SSR premium, SR basic), owned (lock otherwise) and worn (tick).
function fashionCardMeta(click){
  let m;
  if((m=click.match(/previewRegisteredDress\('([^']+)'\)/))){const id=m[1],th=WonderGear.themeOfDress(id);return {r:th?th.rar:PACT_LOOKS.has(id)||SEASON_LOOKS.has(id)?'sr':PREMIUM_LOOKS.has(id)?'ur':['leaflight','grove','base'].includes(id)?'sr':'ssr',own:ownsRegisteredDress(id)&&!premiumLocked(id),worn:registeredLook().dress===id}}
  if((m=click.match(/previewRegisteredHair\((\d+)\)/))){const n=+m[1];return {r:SET_HAIRS[n]?SET_HAIRS[n].rar:n>=12?'ssr':'sr',own:n<=1||styleOwned(styleSets.Hair,n),worn:registeredLook().hair===n}}
  if((m=click.match(/previewRegisteredEquipment\('Weapons',(-?\d+)\)/))){const n=+m[1],th=WonderGear.themeOfBow(n);return {r:th?th.rar:SUPREME_BOWS.has(n)?'ur':n>=14?'ssr':'sr',own:styleOwned(styleSets.Weapons,n),worn:wornStyle(styleSets.Weapons)===n}}
  if((m=click.match(/previewRegisteredEquipment\('Wings','([^']*)'\)/))){const id=m[1],n=+(id.match(/(\d+)$/)||[0,0])[1];return {r:!id||SEASON_LOOKS.has(id)?'sr':/^fashion-wing-/.test(id)?(n>=21?'ur':n>=11?'ssr':'sr'):'sr',own:!premiumLocked(id)&&wingSkinPrice(id)===0,worn:(S.reinaFashion?.wingSkin||'')===id}}
  if((m=click.match(/mountPreview='([^']+)'/))){const id=m[1];const mr=mounts.find(x=>x.id===id)?.rarity;return {r:id==='silver-tabby'?'sr':mr==='UR'?'ur':'ssr',own:ownsMount(id),worn:(currentMount()?.id||'')===id}}
  return {r:'sr',own:true,worn:false};
}
// Garment cards in the Fashion room: Reina in the dress, head to thighs, from one atlas (scripts/build-fashion-cards.py,
// 10 columns, this order). A dress missing here falls back to its fit-icon.
const FX_CARD_IDS=['leaflight','grove','dawnpetal','frostlace','nightbloom','sunweave','tidal','emberveil','willow','stardust','pearl','sapphire','aurora','rosethorn','seafoam','ravenwing','sunflower','frostqueen','autumn','starlit','coral','jade','phoenix','snowqueen','peacock','galaxy','mermaid','icequeen','sweetheart','thstarmoon','thinferno','tharcade','thfairy','thlantern','thseaside','thidol','thocean','thhourglass','throse','thdragonling','thpumpkin','thharvest','thpirate','thclockwork','thholly','thmelody','thnorthlight','throyal','thknight','thstorm','thgem','thgothic','thlotus','thsakura','thmeadow','thcandy','thteaparty','thbunny','thcarnival','thlibrary','thsnowfall','thoasis','thtropic','thpapillon','thkitty','thfoxwood','thowl','thhoney','thrainbow','dragonempress','pactlantern','pactmoon','pactpicnic','pactcomet','xmsnow','xmtree','xmpenguin','xmelf','xmfairy','xmangel','hdqipao','hdlion','hdharlequin','hdvenice','hdcupid','hdrose','jnicelan','jnaurora'];
function fxDressArt(click,icon){const m=click.match(/previewRegisteredDress\('([^']+)'\)/),i=m?FX_CARD_IDS.indexOf(m[1]):-1;if(i<0)return `<img src="${icon}" alt="">`;const rows=Math.ceil(FX_CARD_IDS.length/10);const r=document.documentElement;if(r?.style?.setProperty&&!r.style.getPropertyValue('--fx-cards'))r.style.setProperty('--fx-cards','url("'+artPath('fashion-cards')+'")');return `<em class="fx-dcard" style="background-image:var(--fx-cards);background-position:${(i%10)*100/9}% ${Math.floor(i/10)*100/(rows-1)}%;background-size:1000% ${rows*100}%"></em>`}
// Fashion Bow cards: each bow laid diagonally, from one atlas (scripts/build-fashion-bows.py, 10 columns, this order).
const FX_BOW_IDS=[0,-1,1,2,3,4,5,6,7,8,9,10,11,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64];
function fxBowArt(click){const m=click.match(/previewRegisteredEquipment\('Weapons',(-?\d+)\)/),i=m?FX_BOW_IDS.indexOf(+m[1]):-1;if(i<0)return '';const r=document.documentElement;if(r?.style?.setProperty&&!r.style.getPropertyValue('--fx-bows'))r.style.setProperty('--fx-bows','url("'+artPath('fashion-bows')+'")');const rows=Math.ceil(FX_BOW_IDS.length/10);return `<em class="fx-dcard" style="background-image:var(--fx-bows);background-position:${(i%10)*100/9}% ${Math.floor(i/10)*100/(rows-1)}%;background-size:1000% ${rows*100}%"></em>`}
function fashionCard(name,icon,selected,click){
  if(screen!=='fashion')return `<button class="fashion-card" aria-pressed="${selected}" onclick="${click}"><img src="${icon}" alt=""><span>${name}</span></button>`;
  const m=fashionCardMeta(click);
  return `<button class="fashion-card fx-card r-${m.r} ${m.own?'':'locked'} ${m.worn?'worn':''}" aria-pressed="${selected}" onclick="${click}">${denPlain}<i class="fx-art">${fxBowArt(click)||fxDressArt(click,icon)}</i><b class="fx-rar">${m.r.toUpperCase()}</b>${m.worn?'<i class="fx-tick">✓</i>':m.own?'':'<i class="fx-lock">' + wico('lock') + '</i>'}${apparelChip(click)}<span>${name}</span></button>`;
}
// Apparel key of a Fashion card's action (garment d:, hairstyle h:, bow w:), '' for the rest.
function apparelKey(click){let m;
 if((m=click.match(/previewRegisteredDress\('([^']+)'\)/)))return 'd:'+m[1];
 if((m=click.match(/previewRegisteredHair\((\d+)\)/)))return 'h:'+m[1];
 if((m=click.match(/previewRegisteredEquipment\('Weapons',(-?\d+)\)/)))return 'w:'+m[1];
 return '';}
function apparelChip(click){const k=apparelKey(click);return k&&Apparel.item(S,k)?`<i class="sup-tier">T${Apparel.tier(S,k)}</i>`:''}
function apparelUp(key){const r=Apparel.up(S,key);if(!r)return toast(Apparel.why(S,key)||'Cannot tier up');save();render();toast('Tier-up: T'+r.tier+' · −'+fmt(r.cost)+' gold')}
const FX_TABS=[['Dresses','Garment','fit-icon-grove'],['Weapons','Bow','weapon-style-14'],['Avatar','Avatar',''],['Bubble','Bubble',''],['Hair','Hair','fit-icon-hair-12'],['Wings','Wings','fashion-wing-11'],['Mounts','Mounts','mount-icon-moon-unicorn']];
// Avatar frames and chat bubbles (user photos of the reference's Fashion: Avatar and Bubble tabs). They come from the
// Crown Sets; here they are shown, activated / tiered up (when their set is on sale) and worn.
let decoPick={Avatar:'',Bubble:''};
// Avatar and Bubble tabs: the Crown Set pieces (UR) and the frames / bubbles of their own (WonderGear.decoKinds),
// best rarity first, as in the reference. A set piece is bought with its set in the Crown Boutique; an own one is bought
// here (each copy = a tier).
const FRAME_RAR={mr:0,ur:1,ssr:2,sr:3};
function decoRoom(cat){
 const r=WonderGear,kind=cat==='Avatar'?'frame':'bubble',worn=S.supreme?.[kind]||'',list=r.decoKinds[kind].list;
 const art=(id,big)=>kind==='frame'?frameArt(id,big):bubbleArt(id,big?'Hello!':'');
 const all=[...list.filter(f=>f.rar==='mr'),...r.supremeSets.map(x=>({id:x.id,name:x.name,rar:'ur',set:x})),...list.filter(f=>f.rar!=='mr')].sort((a,b)=>FRAME_RAR[a.rar]-FRAME_RAR[b.rar]);
 const sel=all.find(x=>x.id===decoPick[cat])||all.find(x=>x.id===worn)||all[0];decoPick[cat]=sel.id;
 const info=f=>f.set?{own:r.supremeCopies(S,f.id,kind),tier:r.supremePieceStars(S,f.id,kind),max:r.supremeRules.pieceStars,stats:t=>r.supremePieceStats(f.id,kind,t)}
  :{own:r.decoCopies(S,kind,f.id),tier:r.decoTier(S,kind,f.id),max:r.frameRules.maxTier,stats:t=>r.decoStats(kind,f.id,t)};
 const i=info(sel),max=i.own&&i.tier>=i.max,now=i.own?i.stats(i.tier):{},next=i.stats(i.own?Math.min(i.max,i.tier+1):0);
 const label=k=>k==='penetration'?'ARP':r.percentKeys.has(k)&&k==='finalPercent'?'All Stats':(r.labels[k]||k),val=(k,x)=>r.percentKeys.has(k)?x+'%':fmt(x);
 const rows=Object.keys(next).map(k=>`<div><span>${label(k)} <b>${val(k,now[k]||0)}</b></span>${max?'':`<em class="up">▲ ${val(k,i.own?Math.round((next[k]-(now[k]||0))*100)/100:next[k])}</em>`}</div>`).join('');
 const cards=all.map(f=>{const o=info(f);
  return `<button class="fashion-card fx-card r-${f.rar} ${o.own?'':'locked'} ${worn===f.id?'worn':''}" aria-pressed="${f.id===sel.id}" onclick="decoPick['${cat}']='${f.id}';reinaAtelier()">${denPlain}<i class="fx-art fx-deco">${art(f.id,false)}</i><b class="fx-rar">${f.rar.toUpperCase()}</b>${worn===f.id?'<i class="fx-tick">✓</i>':o.own?'':'<i class="fx-lock">' + wico('lock') + '</i>'}${o.tier?`<i class="sup-tier">T${o.tier}</i>`:''}<span>${f.name}</span></button>`}).join('');
 let act=!i.own?'Activate':max?'Max tier':'Tier-up',dis=max,note;
 if(sel.set){const onSale=r.supremeSale().set.id===sel.id;dis=dis||!onSale;note=i.own?'Owned · T'+i.tier:onSale?'Crown Set · on sale now':'Crown Set · in a later Crown Boutique'}
 else{const cur=sel.price.gold?'gold':'scales',cost=sel.price[cur];dis=dis||(S[cur]||0)<cost;note=(i.own?'Owned '+i.own+' · T'+i.tier+' · ':'')+(max?'':fmt(cost)+(cur==='gold'?' gold':' prisms'))}
 const buy=sel.set?`supremeGet('${sel.id}','${kind}')`:`decoGet('${kind}','${sel.id}')`;
 const panel=`<div class="fx-stats">${rows}</div><div class="fx-pick"><span class="fx-ptile r-${sel.rar} fx-deco">${art(sel.id,false)}</span><b>${sel.name}</b><small>${note}</small>
  <button class="fx-btn" ${dis?'disabled':''} onclick="${buy}">${denPlain}${act}</button>
  ${i.own?`<button class="fx-btn alt" onclick="WonderGear.supremeWear(S,'${kind}','${worn===sel.id?'':sel.id}');save();render()">${denPlain}${worn===sel.id?'Unequip':'Equip'}</button>`:''}</div>`;
 const stage=`<div class="fashion-stage"><h2>${sel.name} (${kind==='frame'?'Frame':'Bubble'})</h2><div class="fx-bigdeco">${art(sel.id,true)}</div>${sel.set?'':themeChips(r.frameById[sel.id])}</div>`;
 return fashionShowcase({portrait:'',alt:'',title:sel.name,bonus:'',owned:true,price:0,equipped:true,action:'',stage,cards,panel});
}
// The four pieces of a fashion theme as chips (owned = gold tick); a tap jumps to that piece in its Fashion tab.
function themeChips(th){
 if(!th)return '';const g=WonderGear,own=[g.decoCopies(S,'frame',th.id)>0,g.decoCopies(S,'bubble',th.id)>0,ownsRegisteredDress(th.dress),styleOwned(styleSets.Weapons,th.bow)];
 const go_=[`themeJump('Avatar','${th.id}')`,`themeJump('Bubble','${th.id}')`,`themeJump('Dresses','${th.dress}')`,`themeJump('Weapons',${th.bow})`];
 return `<div class="fx-theme"><b>${th.name} theme ${own.filter(Boolean).length}/4</b>${['Frame','Bubble','Gown','Bow'].map((t,i)=>`<button class="${own[i]?'on':''}" onclick="${go_[i]}">${denPlain}${own[i]?'✓ ':''}${t}</button>`).join('')}</div>`;
}
function themeJump(tab,id){
 if(tab==='Avatar'||tab==='Bubble'){decoPick[tab]=id;changeFashionTab(tab);document.querySelector('.fx-grid [aria-pressed="true"]')?.scrollIntoView?.({block:'nearest'});return}
 changeFashionTab(tab);(tab==='Dresses'?previewRegisteredDress(id):previewRegisteredEquipment('Weapons',id)).then(()=>
  document.querySelector('.fx-grid [aria-pressed="true"]')?.scrollIntoView?.({block:'nearest'}));
}
function decoGet(kind,id){const g=WonderGear.decoBuy(S,kind,id),f=WonderGear.decoById(kind)[id];if(!g)return toast('Not enough '+(f.price.gold?'gold':'prisms'));
 save();render();toast(g.copies===1?f.name+' activated':'Tier-up: T'+g.tier)}
const frameGet=id=>decoGet('frame',id);
// Wardrobe Book (user photos of the reference): the stars of all fashion open record rows T1-T51 in order; the highest
// activated row gives its stats and the Wardrobe Bonus % (src/apparel.js). Below: the collection counts as before.
function apparelRecords(){
 const r=WonderGear,A=Apparel,c=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`,sets=r.supremeSets,st=A.stars(S),rec=A.rec(S);
 const dresses=fittingDresses.filter(([id])=>ownsRegisteredDress(id)&&!premiumLocked(id)).length,hairs=fittingHairs.filter(([n])=>n<=1||styleOwned(styleSets.Hair,n)).length;
 const bows=styleSets.Weapons.names.filter((n,i)=>n&&styleOwned(styleSets.Weapons,i+1)).length,wings=(S.reinaFashion?.wingSkins||[]).length,mts=mounts.filter(m=>ownsMount(m.id)).length;
 const deco=p=>sets.filter(x=>r.supremeCopies(S,x.id,p)).length;
 const chips=n=>{const o=A.rowStats(n);return `<i>ATK +${fmt(o.attack)}</i><i>HP +${fmt(o.health)}</i><i>ARP +${fmt(o.penetration)}</i><i>DEF +${fmt(o.defense)}</i><i class="ap-pct">Wardrobe Bonus +${A.rowPct(n)}%</i>`};
 const rows=Array.from({length:A.rows},(_,i)=>i+1).map(n=>{const need=A.need(n),done=n<=rec,can=A.canActivate(S,n),cur=n===rec;
  const btn=cur?'<b class="ap-on">Active</b>':done?'<b class="ap-done">✓</b>':can?`<button onclick="apparelActivate(${n})">${denPlain}Activate</button>`:`<b class="ap-need">${st.total<need?'Need '+fmt(need):'After T'+(n-1)}</b>`;
  return `<div class="ap-row ${cur?'cur':done?'done':can?'can':''}" ${n===Math.max(1,rec+(can?1:0))?'data-ap-here':''}><em>T${n}</em><div><span>Total fashion stars <b>${fmt(Math.min(st.total,need))}/${fmt(need)}</b></span><p>${chips(n)}</p></div>${btn}</div>`}).join('');
 const bonus=A.bonus(S);
 popup(`<div class="ap-pop"><h2>Wardrobe Book</h2>
  <div class="ap-head"><div class="ap-star"><b>★ ${fmt(st.total)}</b><small>fashion stars</small></div><div class="ap-parts"><span>Garments · Bows · Hair <b>${st.fashion}</b></span><span>Frames · Bubbles <b>${st.deco}</b></span><span>Crown Set pieces <b>${st.supreme}</b></span><span>Wings <b>${st.wings}</b></span><span>Mounts <b>${st.mounts}</b></span></div></div>
  <p class="ap-now">${rec?`Record T${rec} active · Wardrobe Bonus +${A.rowPct(rec)}%`:'No record activated yet'} · from all owned fashion: ATK +${fmt(bonus.attack||0)}, HP +${fmt(bonus.health||0)}, DEF +${fmt(bonus.defense||0)}</p>
  <p class="ap-hint">Stars = the tier of every garment, bow and hairstyle you own (Tier-up in Fashion), frames, bubbles, Crown Set pieces, wings and mounts. Only the highest activated record counts.</p>
  <div class="ap-list">${rows}</div>
  <h3>Collection</h3><div class="ap-coll">${c('Garments',dresses+' / '+fittingDresses.length)}${c('Fashion Bows',bows+' / '+styleSets.Weapons.names.filter(Boolean).length)}${c('Avatar Frames',deco('frame')+r.avatarFrames.filter(f=>r.frameCopies(S,f.id)).length+' / '+(sets.length+r.avatarFrames.length))}${c('Bubbles',deco('bubble')+r.chatBubbles.filter(f=>r.decoCopies(S,'bubble',f.id)).length+' / '+(sets.length+r.chatBubbles.length))}${c('Hairstyles',hairs+' / '+fittingHairs.length)}${c('Wings',wings+' / '+fashionWings.length)}${c('Mounts',mts+' / '+mounts.length)}${c('Crown Sets complete',sets.filter(x=>r.supremeCount(S,x.id)===r.supremePieceIds.length).length+' / '+sets.length)}</div></div>`);
 $('#modal').classList.add('bw-pop','ap-modal');
 const here=document.querySelector('#modal [data-ap-here]'),list=document.querySelector('#modal .ap-list');if(here&&list)list.scrollTop=Math.max(0,here.offsetTop-list.offsetTop-8);
}
function apparelActivate(n){if(!Apparel.activate(S,n))return toast('Not enough fashion stars');save();render();apparelRecords();toast('Apparel Record T'+n+' activated')}
function fashionShowcase({portrait,alt,title,bonus,owned,price,equipped,action,cards,extra='',stage='',panel='',alt2='',excl=''}){
  const category=fashionCategory;
  const tabs=['Dresses','Hair','Weapons','Wings','Mounts'].map(tab=>`<button aria-pressed="${tab===category}" onclick="changeFashionTab('${tab}')">${tab}</button>`).join('');
  const current=stats();
  const active={Dresses:Boolean(currentDress()), Hair:Boolean(wornStyle(styleSets.Hair)), Weapons:Boolean(wornStyle(styleSets.Weapons)),Wings:Boolean(S.reinaFashion?.wingSkin),Mounts:false};
  const [key,amount]={Dresses:['defense',WonderGear.fashionTraits.clothing],Hair:['health',WonderGear.fashionTraits.hair],Weapons:['attack',WonderGear.fashionTraits.weapon],Wings:['shieldHealth',WonderGear.fashionTraits.wings]}[category]||['',0];
  const delta=(Number(Boolean(bonus))-Number(active[category]))*amount;
  const fields=[['attack','ATK'],['health','HP'],['defense','DEF']];
  if(category==='Wings')fields.push(['shieldHealth','Shield HP']);
  const rows=fields.map(([stat,label])=>{
    const change=stat===key?delta:0;
    return `<div><span>${label}</span><b>${fmt(current[stat])}</b><em>${change>0?'+'+change:change||''}</em></div>`;
  }).join('');
  if(screen==='fashion'){
    const pick=cards.match(/aria-pressed="true"[^>]*>(?:<svg[^>]*><\/svg>)?(?:<i class="fx-art">)?<img src="([^"]+)"/),art=pick?pick[1]:'',artHtml=(cards.match(/aria-pressed="true"[^>]*>(?:<svg[^>]*><\/svg>)?<i class="fx-art">(<em class="fx-dcard"[^>]*><\/em>)/)||[0,''])[1];
    const meta=(cards.match(/class="fashion-card fx-card r-(\w+)[^"]*" aria-pressed="true"/)||[0,'sr'])[1];
    const statRows=fields.map(([stat,label])=>{const change=stat===key?delta:0;return `<div><span>${label} <b>${fmt(current[stat])}</b></span>${change?`<em class="${change>0?'up':'down'}">${change>0?'▲ '+change:'▼ '+(-change)}</em>`:''}</div>`}).join('');
    const pickClick=(cards.match(/aria-pressed="true" onclick="([^"]+)"/)||[0,''])[1],pd=pickClick.match(/previewRegisteredDress\('([^']+)'\)/),pw=pickClick.match(/previewRegisteredEquipment\('Weapons',(\d+)\)/);
    const pickTheme=pd?WonderGear.themeOfDress(pd[1]):pw?WonderGear.themeOfBow(+pw[1]):null;
    // Apparel: a garment / bow / hairstyle shows its own activation stats (▲ = next tier) and a Tier-up button when owned.
    const ak=apparelKey(pickClick),ai=ak?Apparel.find(S,ak):null;let apRows='',apBtn='',apNote='';
    if(ai){const g=WonderGear,tier=ai.own?Apparel.tier(S,ak):1,max=tier>=Apparel.maxTier,now=Apparel.stats(ai,tier),next=Apparel.stats(ai,Math.min(Apparel.maxTier,tier+1));
     const lab=k=>k==='penetration'?'ARP':g.percentKeys.has(k)&&k==='finalPercent'?'All Stats':(g.labels[k]||k),val=(k,x)=>g.percentKeys.has(k)?x+'%':fmt(x);
     apRows=Object.keys(now).map(k=>`<div><span>${lab(k)} <b>${val(k,now[k])}</b></span>${ai.own&&!max?`<em class="up">▲ ${val(k,Math.round((next[k]-now[k])*100)/100)}</em>`:''}</div>`).join('');
     if(ai.own){apNote=' · T'+tier;apBtn=max?`<button class="fx-btn alt ap-up" disabled>${denPlain}Max tier T${tier}</button>`:`<button class="fx-btn alt ap-up" ${Apparel.why(S,ak)?'disabled':''} onclick="apparelUp('${ak}')">${denPlain}Tier-up · ${fmt(Apparel.cost(ai,tier))}<span class="ap-g"> gold</span></button>`}}
    const btn=equipped?'Equipped':owned?'Equip':excl?'Exclusive':PREMIUM_LOOKS.has(String(action.match(/'([^']+)'/)?.[1]||''))?'Exclusive':'Buy';
    return `<section class="fashion-showcase fx-room" data-category="${category}">
    <div class="fx-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><strong>Fashion</strong><span class="fx-wallet">${uiIcon('gold')}<b>${fmt(S.gold)}</b></span><span class="fx-wallet">${uiIcon('prism')}<b>${fmt(S.scales||0)}</b></span></div>
    <div class="fx-stage">${stage||`<div class="fashion-stage"><div class="fashion-model"><img src="${portrait}" alt="${alt}"></div>${themeChips(pickTheme)}</div>`}<span class="fx-cp">⚔ ${fmt(current.power)}</span>
      <button class="fx-round l" onclick="apparelRecords()">${denPlain}<i>${wico('scroll')}</i><small>Wardrobe Book</small>${Apparel.due(S)?'<i class="ap-dot"></i>':''}</button></div>
    <div class="fx-panel">${panel||`<div class="fx-stats${ai?' ap-stats':''}">${ai?apRows:statRows}</div><div class="fx-pick"><span class="fx-ptile r-${meta}">${artHtml||(art?`<img src="${art}" alt="">`:'')}</span><b>${title}</b><small>${bonus?bonus+' · ':''}${owned?'Owned'+apNote:excl||fmt(price)+' gold'}</small><button class="fx-btn" ${equipped||(!owned&&!excl&&S.gold<price)?'disabled':''} onclick="${action}">${denPlain}${btn}</button>${alt2}${apBtn}</div>`}</div>
    <div class="fx-tabs" role="group" aria-label="Fashion categories">${FX_TABS.map(([id,label,ic])=>`<button aria-pressed="${id===category}" onclick="changeFashionTab('${id}')">${denPlain}${ic?`<img src="${artPath(ic)}" alt="">`:`<i class="fx-tabico">${id==='Avatar'?'◯':'💬'}</i>`}<span>${label}</span></button>`).join('')}</div>
    <div class="fashion-cards fx-grid">${cards}</div>${extra}
    <div class="fx-nav"><button aria-current="page">${denPlain}<b>${wico('gown')}</b><span>Fashion</span></button><button onclick="go('citySupreme')">${denPlain}<b>${wico('crown')}</b><span>Crown Set</span></button><button class="fx-relics" onclick="relicsOpen('fashion')">${denPlain}<b>${wico('orb')}</b><span>Relics</span>${typeof Relics!=='undefined'&&Relics.due(S)?'<i class="fx-dot"></i>':''}</button><button onclick="go('eliteSale')">${denPlain}<b>${wico('casket')}</b><span>Crown Boutique</span></button></div></section>`;
  }
  return `<section class="fashion-showcase" data-category="${category}">
    ${stage||`<div class="fashion-stage"><div class="fashion-model"><img src="${portrait}" alt="${alt}"></div><span class="fashion-power">${uiIcon('power')} ${fmt(current.power)}</span></div>`}
    <div class="fashion-detail"><div class="fashion-values">${rows}</div><div class="fashion-selection"><h2>${title}</h2><small>${bonus?bonus+' · ':''}${owned?'Owned':excl||fmt(price)+' gold'}</small><button class="primary" ${equipped||(!owned&&!excl&&S.gold<price)?'disabled':''} onclick="${action}">${equipped?'Equipped':owned?'Equip':'Buy &amp; equip'}</button></div></div>
    ${screen==='fashion'?'<button class="leaflight-set" onclick="wearLeaflightSet()">Wear Leaflight set</button><button class="leaflight-set supreme-link" onclick="go(\'citySupreme\')">Crown Set</button>':''}<div class="fashion-picker">${screen==='fashion'?`<div class="fashion-tabs" role="group" aria-label="Fashion categories">${tabs}</div>`:''}<div class="fashion-cards">${cards}</div></div>${extra}</section>`;
}
function fittingRoom(){return registeredFashionRoom();}
const outfitColors={roseguard:320,starfall:195,lilyveil:65,emberleaf:345,moonblossom:235};
function ownsOutfit(id){
  return !id || (typeof Pact!=='undefined'&&PACT_LOOKS.has(id)&&Pact.owns(S,id)) || (typeof Season!=='undefined'&&SEASON_LOOKS.has(id)&&Season.owns(S,id)) || Boolean(S.costumes?.owned?.includes(id)) || (id==='moonblossom' && Boolean(S.reinaFashion?.owned & 2));
}
function dressedHero(hero,outfit,label){
  const look=outfitCatalog[outfit], native=partyWardrobe[hero];
  if(hero==='reina')return '<span class="dressed-hero"><img src="'+reinaLookPath(false,look?2:0,look?.id||'')+'" alt="'+label+'"></span>';
  const tint=look && look.id!==native.id?' style="filter:grayscale(1) sepia(.85) saturate(2.4) hue-rotate('+outfitColors[outfit]+'deg)"':'';
  return '<span class="dressed-hero" role="img" aria-label="'+label+'"><img src="'+artPath('party-'+hero+'-base')+'" alt=""><img src="'+artPath('party-'+hero+'-wear-'+(look?native.id:'classic'))+'" alt=""'+tint+'></span>';
}
function wardrobe(hero,outfit=S.costumes?.equipped?.[hero] || (hero==='reina' && (S.reinaFashion?.equipped & 2)?'moonblossom':'')){
  const label=hero==='reina'?'Reina':partyWardrobe[hero].label, item=outfitCatalog[outfit];
  const current=S.costumes?.equipped?.[hero] || (hero==='reina' && (S.reinaFashion?.equipped & 2)?'moonblossom':'');
  const choices=[{id:'',outfit:'Classic'},...Object.values(outfitCatalog).filter(o=>!o.reinaOnly||o.id===outfit)];
  const action=current===outfit?'Equipped':ownsOutfit(outfit)?'Equip':'Buy & equip · '+fmt(item.gold)+' gold';
  modal(`<div class="outfit-room"><h2>${label} · Wardrobe</h2>${dressedHero(hero,outfit,label)}${hero==='reina'&&outfit?'<small>+'+WonderGear.fashionTraits.clothing+' Defense</small>':''}<div class="outfit-options">${choices.map(o=>`<button aria-pressed="${o.id===outfit}" onclick="wardrobe('${hero}','${o.id}')">${o.outfit}</button>`).join('')}</div><button class="primary" ${current===outfit||(!ownsOutfit(outfit)&&S.gold<item.gold)?'disabled':''} onclick="wearOutfit('${hero}','${outfit}')">${action}</button></div>`);
}
function wearOutfit(hero,outfit,showWardrobe=true){
  if(outfitCatalog[outfit]?.reinaOnly&&hero!=='reina')return;
  if((hero!=='reina'&&!partyWardrobe[hero])||(outfit&&!outfitCatalog[outfit]))return;
  const closet=S.costumes??={};closet.owned??=[];closet.equipped??={};
  if(!ownsOutfit(outfit)&&premiumLocked(outfit)){premiumNote(outfit);return}
  if(!ownsOutfit(outfit)){
    const price=outfitCatalog[outfit].gold;
    if(S.gold<price)return;
    S.gold-=price;closet.owned.push(outfit);
  }
  closet.equipped[hero]=outfit;
  if(hero==='reina'){
    const pieces=S.reinaFashion??={owned:0,equipped:0};
    pieces.equipped=outfit?pieces.equipped|2:pieces.equipped&~2;
    if(outfit==='moonblossom')pieces.owned|=2;
    S.reinaLayers={...registeredLook(),dress:fittedDressId(outfit)};
  }
  if(hero==='reina'&&screen==='fashion')reinaPreview=S.reinaFashion.equipped;
  if(hero==='reina')clothingPreview=outfit;
  save();render();if(showWardrobe)wardrobe(hero,outfit);
}
const reinaPieces = [
  {bit:1, slot:'Hair', classic:'Silver waves', name:'Lilac waves', price:400},
  {bit:2, slot:'Dress &amp; boots', classic:'Grove silk set', name:'Violet silk set', price:1200},
  {bit:4, slot:'Weapon', classic:'Golden bough', name:'Frostglass bow', price:800}
];
let reinaPreview=0,wingPreview='',fashionCategory='Dresses';
const fashionWingNames=['Verdant Veins','Amber Monarch','Swanlight','Scarlet Phoenix','Glacier Shards','Violet Nocturne','Opal Skimmer','Clockwork Halo','Cherry Petals','Midnight Moth',
  'Aurora Veil','Rose Thorn','Seashell Pearl','Raven Night','Sunflower Gold','Frost Crystal','Autumn Maple','Starmap','Coral Reef','Jade Phoenix','Phoenix Flame','Crystal Frost','Peacock Jade','Starlit Galaxy','Mermaid Fins','Ice Queen','Sweetheart','Moonwell Seraph','Dragonfire Crest','Starfall Comet','Celestial Bloom','Aurelian Sunwings','Crimson Masquerade','Nightbloom Nocturne','Lunar Lace','Starveil Illusion','Duskmoth','Polar Plume','Dragon Empress','Snowflake Wings','Angel Feather Wings','Frostfire Paragon','Eclipse Covenant','Prismheart Aurora','Hoardblade Seraph','Carnival Plume','Ice Lantern','Sovereign Drake Onyx','Sovereign Drake Crimson','Sovereign Drake Prismatic'];
const fashionWings=fashionWingNames.map((name,i)=>({name,id:'fashion-wing-'+(i+1),cost:1000}));

const wingLights=['#7ad996','#ffb34e','#cce9ff','#ff7039','#87d9ff','#bf7df1','#7be8e0','#e9b35e','#ff9ec2','#a89bff','#6fe3c4','#e0455f','#9fe6e0','#7f8fc9','#ffd24a','#bfe8ff','#ff8a3c','#8fa0ff','#ff8f7a','#58d6a0','#ff7a3a','#9fdcff','#3fd0b8','#9a7aff','#5fe0e0','#4f8aff','#ff7aa8','#c9b8ff','#ff7a3a','#5fe0d0','#ff9ad0','#ffd36a','#ff4a6a','#a77bff','#cfe6ff','#ff9ad8','#b27aff','#d8ecff','#5fa8ff','#cfe8ff','#ffe9a8','#ffd36a','#c9b8ff','#9fe6ff','#ffb34e','#ff7ad0'];
function wingFittingRoom(){
  const worn=S.reinaFashion?.wingSkin||'';
  const choices=[{id:'',name:'Original'},...fashionWings];
  if(worn&&!choices.some(it=>it.id===worn))choices.push(fashionWing(worn));
  const selected=choices.find(it=>it.id===wingPreview)||choices[0];
  const cards=choices.map(it=>fashionCard(it.name,artPath(fashionWing(it.id).id),selected.id===it.id,`previewRegisteredEquipment('Wings','${it.id}')`)).join('');
  const price=wingSkinPrice(selected.id);
  const portrait=registeredLookPath(undefined,undefined,S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13),fashionWing(selected.id).id);
  const accent=wingLights[fashionWings.indexOf(selected)]||'#c7b5ff';
  const stage=`<div class="fashion-stage wing-gallery" style="--wing-light:${accent}">
    <h2>${selected.name}</h2>
    <div class="fashion-model"><img src="${portrait}" alt="Reina wearing ${selected.name}"></div>
  </div>`;
  return fashionShowcase({portrait,alt:'Reina',title:selected.name,bonus:selected.id?'+'+WonderGear.fashionTraits.wings+' Shield HP':'',owned:price===0,price,equipped:selected.id===worn,action:'wearFashionWings()',stage,cards,excl:premiumLocked(selected.id)?((WonderGear.supremeSets||[]).some(set=>set.wings===selected.id)?'Crown Boutique only':wingDungeonNote(selected.id)?'Dungeons only':typeof Atelier!=='undefined'&&Atelier.featured()===selected.id?'Wing Atelier · this week':typeof Atelier!=='undefined'&&Atelier.pool.includes(selected.id)?'Star Rites · Wing Atelier':'Star Rites only'):'',alt2:screen==='fashion'&&typeof wingUpButton==='function'?wingUpButton(selected.id)+(typeof wingRoomOpen==='function'?`<button class="fx-btn alt wu-asc wg-fxbtn" onclick="wingRoomOpen(wingDungeonNote('${selected.id}')?'morph':'up','fashion')">${denPlain}Wings room${WingRoom.due(S)?'<i class="wu-dot"></i>':''}</button>`:''):'',extra:screen==='citySkin'?`<button class="shared-fashion" onclick="switchSkin(0,'Upgrade',0)">Back to Wings</button>`:'' });
}
// Mounts tab: Reina in her current look on the chosen mount.
let mountPreview='';
function mountFittingRoom(){
  const selected=mounts.find(m=>m.id===mountPreview)||chosenMount(),riding=currentMount()?.id===selected.id,owned=ownsMount(selected.id);
  const cards=mounts.map(m=>fashionCard(m.name,artPath(m.icon),m.id===selected.id,`mountPreview='${m.id}';reinaAtelier()`)).join('');
  const portrait=mountedLookPath(selected.id);
  const stage=`<div class="fashion-stage mount-gallery"><h2>${selected.name}</h2><div class="fashion-model"><img src="${portrait}" alt="Reina riding ${selected.name}"></div></div>`;
  return fashionShowcase({portrait,alt:'Reina',title:selected.name,bonus:'',owned,price:selected.cost,equipped:riding,action:'rideFashionMount()',stage,cards,excl:selected.rite?selected.rite+' exclusive':selected.season?'Holiday Shop only':''});
}
function rideFashionMount(){
  if(screen!=='fashion'||fashionCategory!=='Mounts')return;
  const mount=mounts.find(m=>m.id===mountPreview);if(!mount)return;
  if(riteMountNote(mount))return;
  if(!ownsMount(mount.id)){if(S.gold<mount.cost){toast('Not enough gold');return}S.gold-=mount.cost;S.mountsOwned=[...new Set([...(S.mountsOwned||[]),mount.id])];}
  S.mountPick=mount.id;S.mountId=mount.id;delete S.ridingSilverTabby;
  save();reinaAtelier();toast('Riding '+mount.name);
}
function wearFashionWings(){
  if((screen!=='fashion'&&!(screen==='citySkin'&&skinMode==='Appearance'))||fashionCategory!=='Wings')return;
  const price=wingSkinPrice(wingPreview);
  if(premiumLocked(wingPreview)){premiumNote(wingPreview);return}
  if(S.gold<price)return;
  const state=S.reinaFashion??={owned:0,equipped:0};
  S.gold-=price;
  if(wingPreview)state.wingSkins=[...new Set([...(state.wingSkins||[]),wingPreview])];
  state.wingSkin=wingPreview;
  save();reinaAtelier();
}
// Try on at home (2026-12-17, user: "I want to see them, put them on the main menu as a trial"): rite wings shown on the
// home hero until she leaves home or takes them off; nothing is owned or saved.
let wingTry='';
function wingTryId(){return wingTry&&screen==='home'?wingTry:''}
function wingTryOn(id){if(typeof heroSaber==='function'&&heroSaber())return toast('Only Reina wears wings');wingTry=id;try{$('#modal').close()}catch{}go('home')}
function wingTryOff(){wingTry='';home()}
function wingTryPill(){const id=wingTryId();if(!id)return '';const w=fashionWing(id);return `<div class="city-try"><span>Trying on · <b>${esc(w.name||id)}</b></span><button onclick="wingTryOff()">Take off</button></div>`}
function fashionWing(id=wingTryId()||S.reinaFashion?.wingSkin){
  const cosmetic=fashionWings.find(it=>it.id===id);if(cosmetic)return cosmetic;
  return ITEMS.find(it=>it.type==='wings'&&it.id===id)||item(S.wings);
}
const fabricStyles={
  dawnpetal:['e85e88','ffe4b9',(u,v)=>(Math.cos(u/8)*Math.cos(v/8))**4],
  frostlace:['69bdde','eefaff',(u,v)=>Math.cos(u/6)+Math.cos(v/6)>1.38],
  nightbloom:['35385c','d39ce3',(u,v)=>Math.abs(Math.sin(u/13)*Math.cos(v/9))**6],
  sunweave:['dc971d','fff3ac',u=>Math.cos(u/5)>.89],
  tidal:['208792','90eddf',(u,v)=>(.5+.5*Math.sin(v/8+2*Math.sin(u/17)))**9],
  emberveil:['aa3636','ffab68',(u,v)=>Math.cos(v/7+Math.abs(u%42-21)/5)>.72],
  willow:['578551','d9dc9b',(u,v)=>Math.max(0,Math.sin(u/9+Math.cos(v/14))*Math.cos(v/9))**3],
  stardust:['6439a6','ecdbff',(u,v)=>Math.cos(u/4)*Math.cos(v/7)>.81],
  pearl:['e6d8c0','be9299',(u,v)=>Math.cos(u/11)+Math.cos(v/11)<-1.65],
  sapphire:['23549b','dec77b',(u,v)=>Math.cos(u/7)+Math.cos(v/7)>1.15]
};
// Each panel is cut relative to the waist. The mounted pose drapes the skirt backwards.
const dressCuts = {
  dawnpetal:[
    'M-19 0 Q-35 23 -71 58 Q-99 85 -102 115 Q-80 133 -52 120 Q-28 145 1 128 Q25 143 49 123 Q73 128 83 111 Q66 60 20 0Z',
    'M-18 0 Q-51 39 -77 69 Q-63 89 -40 82 Q-23 99 -1 84 Q19 99 39 82 Q55 88 68 72 Q48 37 17 0Z',
    'M-18 0 Q-34 25 -50 42 Q-37 58 -20 48 Q-7 65 7 49 Q26 60 37 47 Q48 50 49 39 L17 0Z'],
  frostlace:[
    'M-40 -73 Q-26 -85 -9 -74 L8 -68 Q23 -68 31 -52 L45 -20 L25 -25 L19 16 L4 3 L-11 28 L-18 7 L-41 22 L-37 2 L-69 12 Q-53 -28 -40 -73Z',
    'M-29 -74 Q-12 -51 25 -50 L32 -39 Q-6 -41 -42 -61Z'],
  nightbloom:[
    'M-39 -72 Q-53 -50 -55 -7 Q-59 61 -104 153 Q-78 166 -47 148 L-57 183 Q-17 163 2 120 L12 64 L-12 -57Z',
    'M-36 -73 Q-14 -74 4 -61 Q4 -12 29 18 L9 44 Q-5 12 -16 -18 L-26 18 L-47 30 Q-36 -15 -36 -73Z'],
  sunweave:[
    'M-20 -2 L20 -2 L62 63 Q51 74 33 69 Q18 80 2 73 Q-16 80 -31 71 Q-49 76 -67 66Z',
    'M-18 -1 L-12 1 L-39 69 L-53 69Z M-3 1 L2 1 L-6 74 L-18 73Z M11 1 L16 1 L41 69 L29 70Z'],
  tidal:[
    'M-18 -1 L19 -1 Q33 30 34 74 Q36 119 58 149 Q27 172 -10 160 Q-46 171 -76 146 Q-42 112 -34 67 Q-29 28 -18 -1Z',
    'M-17 1 Q12 22 32 65 Q12 49 -19 48 Q-42 46 -52 65 Q-42 20 -17 1Z',
    'M-37 -73 Q-16 -86 7 -65 Q18 -59 26 -46 Q3 -53 -6 -49 Q-30 -51 -47 -60Z'],
  emberveil:[
    'M-36 -72 L-18 -74 L-9 -52 L8 -66 L18 -61 L22 -26 L12 -6 L38 47 L15 36 L4 11 L-10 19 L-30 55 L-61 70 L-31 0 L-42 -26Z',
    'M-33 -70 L-19 -73 L-6 -45 L-16 -49 L-12 -32Z M10 -64 L17 -60 L9 -43 L0 -36Z'],
  willow:[
    'M-38 -72 Q-28 -80 -12 -71 Q-16 -53 7 -59 L22 -48 Q12 -19 16 -5 L43 45 L15 40 L4 56 L-14 45 L-38 59 L-39 42 L-61 47 Q-43 23 -27 -6 L-37 -34Z',
    'M-36 -70 Q-25 -57 -19 -49 Q-29 -38 -41 -36 Q-42 -49 -53 -48 Q-52 -58 -36 -70Z'],
  stardust:[
    'M-37 -72 Q-19 -84 -8 -67 Q-33 -37 -21 -7 L-6 11 Q-14 61 -3 112 L-15 168 Q-48 190 -97 175 Q-63 131 -54 78 Q-48 40 -44 -12Z',
    'M8 -65 L21 -55 Q23 -28 16 -3 Q27 57 52 112 L66 159 Q51 175 30 175 Q20 118 4 79 L-7 7 Q8 -26 8 -65Z',
    'M-38 -71 L-26 -77 Q-24 -48 -9 -31 L-17 -17 Q-37 -38 -38 -71Z'],
  pearl:[
    'M-19 0 L19 0 Q57 31 80 86 Q102 114 104 143 Q74 170 45 159 Q15 178 -14 161 Q-56 176 -87 153 Q-103 160 -114 143 Q-86 69 -56 42Z',
    'M-18 0 L18 0 Q46 34 69 65 Q44 76 22 63 Q0 81 -25 64 Q-53 77 -74 66 Q-53 27 -18 0Z',
    'M-38 -69 Q-25 -84 -12 -68 L-18 -54 Q-35 -48 -47 -55Z'],
  sapphire:[
    'M-36 -73 L-14 -73 L0 -54 L12 -63 L24 -49 L14 -7 L47 28 L28 39 L13 21 L4 9 L-9 17 Q-28 43 -64 61 L-51 31 L-32 0 L-39 -35Z',
    'M-31 -71 L-17 -73 L-3 -50 L-11 -47Z M-23 -18 L17 -23 L16 -16 L-25 -10Z M-27 -6 L16 -11 L17 -5 L-29 2Z']
};
function tailoredPanels(ctx,id,pose){
  const [fabric,edge]=fabricStyles[id];
  ctx.save();
  if(pose==='stand')ctx.transform(2,0,0,2,270,312);
  else ctx.transform(1.46,0,-.47,1.34,401,224);
  ctx.lineJoin='round';
  dressCuts[id].forEach((outline,index)=>{
    const path=new Path2D(outline);
    const silk=ctx.createLinearGradient(-85,-16,69,30);
    silk.addColorStop(0,'#'+edge);silk.addColorStop(.23,'#'+fabric);
    silk.addColorStop(.44,'#'+edge);silk.addColorStop(.54,'#'+fabric);
    silk.addColorStop(.82,'#'+fabric);silk.addColorStop(1,'#'+edge);
    ctx.fillStyle=silk;ctx.fill(path);
    ctx.save();ctx.clip(path);
    const shade=ctx.createLinearGradient(-48,22,54,38);
    shade.addColorStop(0,'#27172e44');shade.addColorStop(.48,'#261b3500');shade.addColorStop(1,'#291b3c55');
    ctx.fillStyle=shade;ctx.fillRect(-120,-85,230,280);
    ctx.lineWidth=1.15;ctx.strokeStyle='#'+edge+'aa';
    for(const end of [-79,-43,-20,16,49,77]){
      ctx.beginPath();ctx.moveTo(end*.15,0);ctx.quadraticCurveTo(end*.6,76,end,173);ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle='#493548';ctx.lineWidth=2.1;ctx.stroke(path);
    ctx.strokeStyle='#'+edge;ctx.lineWidth=index===0?1.2:.85;ctx.stroke(path);
  });
  ctx.restore();
}
const dressImages=new Map();
const clothingMasks=new Map();
async function costumePixels(url){
  const sprite=new Image();
  sprite.src=url;
  await sprite.decode();
  const canvas=document.createElement('canvas');
  canvas.width=sprite.naturalWidth;canvas.height=sprite.naturalHeight;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(sprite,0,0);
  return {canvas,ctx,pixels:ctx.getImageData(0,0,canvas.width,canvas.height)};
}
async function clothingMask(pose){
  const [green,violet,parts]=await Promise.all([costumePixels(artPath('look-'+pose+'-1')),costumePixels(artPath('look-'+pose+'-3')),costumePixels(artPath('parts-'+pose))]);
  const a=green.pixels.data,b=violet.pixels.data,mask=new Float32Array(a.length/4);
  for(let i=0;i<a.length;i+=4){
    if(parts.pixels.data[i]===96&&b[i+3]&&b[i+2]>b[i+1]+5){
      const change=Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])));
      mask[i/4]=Math.min(1,Math.max(0,(change-10)/25));
    }
  }
  return mask;
}
async function makeCostume(url,id,pose){
  if(!clothingMasks.has(pose))clothingMasks.set(pose,clothingMask(pose));
  const [{canvas,ctx,pixels},mask]=await Promise.all([costumePixels(url),clothingMasks.get(pose)]);
  const [cloth,trim,pattern]=fabricStyles[id],rgb=hex=>hex.match(/../g).map(c=>parseInt(c,16));
  const base=rgb(cloth),accent=rgb(trim),data=pixels.data;
  for(let p=0;p<mask.length;p++){
    if(!mask[p])continue;
    const i=p*4,x=p%canvas.width,y=Math.floor(p/canvas.width);
    const light=Math.min(1.8,Math.max(.2,(data[i]+data[i+1]+data[i+2])/345))**.86;
    const t=pattern(x+.26*y,y-.15*x)*.68;
    for(let c=0;c<3;c++)data[i+c]=data[i+c]*(1-mask[p])+((1-t)*base[c]+t*accent[c])*light*mask[p];
  }
  ctx.putImageData(pixels,0,0);
  if(pose==='ride'){
    // The saddle, bent arms and near leg share the mounted silhouette.
    // Confine the tailoring to the rider's visible fabric.
    tailoredPanels(ctx,id,pose);
    const panels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    for(let p=0;p<mask.length;p++){
      const coverage=mask[p];
      if(!coverage)continue;
      for(let c=0;c<3;c++){
        const i=p*4+c;
        data[i]+=coverage*(panels[i]-data[i]);
      }
    }
    ctx.putImageData(pixels,0,0);
    return URL.createObjectURL(await new Promise(resolve=>canvas.toBlob(resolve,'image/png')));
  }
  // Keep the hand resting on the belt in front of the fitted garment.
  const hand=new Path2D(pose==='stand'
    ? 'M152 277 Q161 266 173 266 Q200 244 227 257 L239 269 L230 283 L211 278 L196 298 L177 315 L158 315 L144 300Z'
    : 'M374 243 Q391 237 405 249 L436 274 L453 282 L449 296 L424 301 L398 289 L367 267Z');
  const original=ctx.getImageData(0,0,canvas.width,canvas.height);
  tailoredPanels(ctx,id,pose);
  const foreground=document.createElement('canvas');
  foreground.width=canvas.width;foreground.height=canvas.height;
  foreground.getContext('2d').putImageData(original,0,0);
  ctx.save();ctx.clip(hand);ctx.drawImage(foreground,0,0);ctx.restore();
  return URL.createObjectURL(await new Promise(resolve=>canvas.toBlob(resolve,'image/png')));
}
document.addEventListener('load',async event=>{
  const img=event.target;
  if(img.tagName!=='IMG')return;
  const src=img.src;
  const plain=img.parentElement?.classList.contains('fashion-model') && !src.includes('#') && /(?:atelier-[a-z]+|look-stand-\d+|ranger-cartoon)\.webp(?:\?|$)/.test(src);
  const match=plain?[null,0,0]:src.match(/(look-(stand|ride)-[2367]\.webp)(?:\?[^#]*)?#dress-([a-z]+)$/);
  if(!match||!fabricStyles[match[3]])return;
  try{
    if(!dressImages.has(src))dressImages.set(src,makeCostume(src.split('#')[0],match[3],match[2]));
    const rendered=await dressImages.get(src);
    if(img.src===src)img.src=rendered;
  }catch{dressImages.delete(src);clothingMasks.delete(match[2]);}
},true);
const styleSets={
  Hair:{slot:'hair',bit:1,price:400,bonus:'+30 HP',classic:'Original hair',legacy:'Lilac waves',names:['Chestnut Pixie','Pearl Braided Bun','Cherry Bob','Copper Curls','Double Moon Buns','Golden Crown Braid','Storm Asymmetrical Bob','Rose Twin Tails','Lagoon Side Braid','Onyx Topknot','Lavender Braid',
    'Moonsilver Cascade','Sunset Ponytail','Midnight Waves','Rosegold Pixie','Emerald Twin Braids','Snowbell Bob','Violet Star Buns','Golden Halo','Crimson Curls','Mint Curls',
    'Mermaid Tresses','Evergreen Crown','Snowflake Sylph','Angel Curls','Holly Pigtails']},
  Weapons:{slot:'weapon',bit:4,price:800,bonus:'+6 Attack',classic:'Original bow',legacy:'Frostglass bow',names:['Rosewood Thorn','Glacier Recurve','Swanfeather','Amber Sunwheel','Indigo Crescent','Ruby Dragon','Tide Serpent','Raven Thorn','Clockwork Compound','Orchid Butterfly','Azure Laurel',null,null,
    'Aurora Arc','Thornrose Longbow','Pearl Tide','Ravenfeather','Sunflower Bough','Frostspire','Maple Whisper','Stargazer','Corsair Coral','Jade Phoenix',
    // Fashion theme bows 24-39 (WonderGear.themeBows)
    'Balloon Ribbon','Gift Wing','Pumpkin Lantern','Wheat Sheaf','Anchor Corsair','Cogwheel Repeater','Holly Bell','Crimson Lantern','Shell Breeze','Encore Star','Tidecrest','Sandglass','Pixel Blaster','Heartflame','Vine Bloom','Crescent Moon',
    'Sakura Bough','Daisy Chain','Candy Cane','Teatime','Bunny Hop','Big Top','Scholar Quill','Violin Scroll','Snowman','Northern Glow','Oasis Lamp','Hibiscus',
    'Papillon','Kitten Paw','Fox Tail','Royal Crown','Knight Laurel','Owl Feather','Thunderclap','Amethyst Shard','Honeycomb','Rainbow Arc','Black Rose','Lotus Koi',
    // Crown Set bow 64 (Celestial Dragon Empress, Crown Boutique only)
    'Azure Dragon Bow']}
};
let stylePick=null;
function changeFashionTab(tab){++fashionPreviewRequest;fashionCategory=tab;if(tab==='Wings'){wingPreview=S.reinaFashion?.wingSkin||fashionWings[0].id;}if(tab==='Mounts')mountPreview=currentMount()?.id||chosenMount().id;stylePick=null;clothingPreview=undefined;reinaAtelier()}
function wornStyle(set){
  return S.atelier?.[set.slot] || ((S.reinaFashion?.equipped & set.bit)?-1:0);
}
// Set hairs (2026-12-17, user: "mermaid hair, Christmas-tree hair: hair that matches the dress, like a set"): they come only with
// their outfit (the Mermaid Princess Crown Set's Hair Accessory, the Holiday Shop costumes), never for gold.
const SET_HAIRS={22:{name:'Mermaid Princess Crown Set',rar:'ur',own:s=>(s.supreme?.own?.['mermaid:hair']||0)>0,go:"go('eliteSale')"},23:{name:'Christmas Tree Costume',rar:'sr',own:s=>typeof Season!=='undefined'&&Season.owns(s,'xmtree'),go:"go('season')"},24:{name:'Snow Fairy Costume',rar:'sr',own:s=>typeof Season!=='undefined'&&Season.owns(s,'xmfairy'),go:"go('season')"},25:{name:'Christmas Angel Costume',rar:'sr',own:s=>typeof Season!=='undefined'&&Season.owns(s,'xmangel'),go:"go('season')"},26:{name:'Christmas Elf Costume',rar:'sr',own:s=>typeof Season!=='undefined'&&Season.owns(s,'xmelf'),go:"go('season')"}};
function styleOwned(set,n){
  if(n===11)return true;
  if(set?.slot==='hair'&&SET_HAIRS[n]&&SET_HAIRS[n].own(S))return true;
  if(n<=0)return n===0||Boolean((S.reinaFashion?.owned||0)&set.bit);
  return S.atelier?.owned?.includes(set.slot+n)||false;
}
function wearStyle(){
  const set=styleSets[fashionCategory],n=stylePick;
  if((screen!=='fashion'&&!(screen==='citySkin'&&skinMode==='Appearance'))||!set||!Number.isInteger(n)||n< -1||n>set.names.length||(n>0&&!set.names[n-1]))return;
  const wardrobe=S.atelier??={owned:[]};
  if(!styleOwned(set,n)){
    if(set.slot==='weapon'&&SUPREME_BOWS.has(n)){toast('Crown Boutique only: the Weapon Pack of its Crown Set');return}
    if(set.slot==='hair'&&SET_HAIRS[n]){toast('Comes with the '+SET_HAIRS[n].name);return}
    if(S.gold<set.price){toast('Not enough gold');return}
    S.gold-=set.price;
    if(n>0)wardrobe.owned.push(set.slot+n);
  }
  const legacy=S.reinaFashion??={equipped:0,owned:0};
  legacy.equipped=n===-1?legacy.equipped|set.bit:legacy.equipped&~set.bit;
  if(n===-1)legacy.owned|=set.bit;
  wardrobe[set.slot]=Math.max(0,n);
  if(set.slot==='hair')S.reinaLayers={...registeredLook(),hair:fittedHairId(n)};
  reinaPreview=legacy.equipped;
  save();reinaAtelier();
}
function styleFittingRoom(set){
  // The plain Leaflight bow (0 and its copy 11) is not offered in the Bow tab (user: "remove it, it is not like the others").
  const worn=wornStyle(set),pick=stylePick??(set.slot==='weapon'&&(worn===0||worn===11)?-1:worn);
  const owned=styleOwned(set,pick),equipped=pick===worn;
  const name=n=>n===-1?set.legacy:n===0?set.classic:set.names[n-1];
  const img=n=>set.slot==='hair'?artPath('fit-icon-hair-'+n):n===11?leaflightIcon('bow'):artPath('weapon-style-'+n);
  const legacyIcons=set.slot==='hair'?['silver','lilac']:['gold','frost'];
  const cards=[...(set.slot==='weapon'?[]:[0]),-1,...set.names.map((_,i)=>i+1).filter(n=>set.names[n-1]&&!(set.slot==='weapon'&&n===11))].map(n=>fashionCard(name(n),n>0?img(n):artPath('atelier-icon-'+legacyIcons[-n]),n===pick,`previewRegisteredEquipment('Weapons',${n})`)).join('');
  const mask=(S.reinaFashion?.equipped||0)&~set.bit;
  const look={...S.atelier,[set.slot]:Math.max(0,pick)};
  const portrait=reinaLookPath(false,pick===-1?mask|set.bit:mask,currentDress(),look);
  return fashionShowcase({portrait,alt:'Reina · '+name(pick),title:name(pick),bonus:pick?set.bonus:'',owned,price:set.price,equipped,action:'wearStyle()',cards,excl:set.slot==='weapon'&&SUPREME_BOWS.has(pick)&&!owned?'Crown Boutique only':'',extra:screen==='citySkin'?`<button onclick="switchSkin(skinTab,'Looks',skinVariant)">Back to Holy Weapon</button>`:''});
}
// A single, uncut head/body sprite owns every anatomical landmark.
// Garments and hair are registered to this 500 x 800 coordinate system.
const fittingTemplate={width:500,height:800,body:{x:0,y:40,width:500,height:750},
  hand:[[199,289],[215,279],[233,279],[245,283],[247,289],[230,289],[244,295],[247,301],[238,302],[246,307],[244,313],[235,313],[244,319],[240,323],[223,317],[211,317],[201,324],[189,318]]};
let fittingControlDress='grove',fittingControlHair=1;
const fittingDresses=[['leaflight','Leaflight'],['grove','Emerald Leaves'],...reinaDresses.map(({id,outfit})=>[id,id==='frostlace'?'Amethyst Lace':outfit])];
const fittingHairs=styleSets.Hair.names.map((name,i)=>[i+1,name]);
// Apparel (src/apparel.js): every garment, Fashion Bow and hairstyle as a catalog entry with `own` read from the save s.
// Exclusives (PREMIUM_LOOKS) are left out: they tier up as Crown Set pieces. The hidden Leaflight bow (0 / 11) too.
function apparelCatalog(s){
 const out=[],own=s.atelier?.owned||[],cos=s.costumes?.owned||[],free=['base','grove','leaflight'];
 for(const [id,name] of fittingDresses){if(PREMIUM_LOOKS.has(id)||PACT_LOOKS.has(id)||SEASON_LOOKS.has(id))continue;const th=WonderGear.themeOfDress(id);
  out.push({key:'d:'+id,cat:'dress',name,rar:th?th.rar:free.includes(id)?'sr':'ssr',gold:outfitCatalog[id]?.gold??1200,
   own:free.includes(id)||cos.includes(id)||(id==='frostlace'&&(cos.includes('moonblossom')||Boolean((s.reinaFashion?.owned||0)&2)))})}
 for(const [n,name] of fittingHairs)out.push({key:'h:'+n,cat:'hair',name,rar:SET_HAIRS[n]?SET_HAIRS[n].rar:n>=12?'ssr':'sr',gold:styleSets.Hair.price,own:n<=1||n===11||own.includes('hair'+n)||!!SET_HAIRS[n]?.own(S)});
 out.push({key:'w:-1',cat:'bow',name:styleSets.Weapons.legacy,rar:'sr',gold:styleSets.Weapons.price,own:Boolean((s.reinaFashion?.owned||0)&4)});
 styleSets.Weapons.names.forEach((name,i)=>{const n=i+1;if(!name||n===11||SUPREME_BOWS.has(n))return;const th=WonderGear.themeOfBow(n);
  out.push({key:'w:'+n,cat:'bow',name,rar:th?th.rar:n>=14?'ssr':'sr',gold:th?THEME_GOLD[th.rar]:styleSets.Weapons.price,own:own.includes('weapon'+n)})});
 return out;
}
if(typeof Apparel!=='undefined')Apparel.catalog=apparelCatalog;
// These slots are traced on the SAME 1024 x 1536 master. Never re-fit heads.
// Clip paths are renderer geometry, and the original atlas is retained unchanged.
const leaflightSlots={
 hairBack:'M350 100 L430 140 L444 218 L419 290 L405 358 L401 416 L369 470 L337 509 L305 541 L310 579 L291 613 L286 665 L290 736 L177 742 L171 627 L216 592 L230 549 L264 499 L306 432 L322 365 L337 293 L348 238 L340 182 Z',
 hairFront:'M315 0 H640 V260 H540 L548 231 Q558 234 568 234 Q552 216 565 192 Q579 165 564 137 Q541 124 517 91 Q499 66 478 69 Q455 70 442 94 Q426 119 413 124 L370 106 Q364 109 374 119 L399 143 L404 170 L377 162 L337 134 Z',
 dress:'M351 270 Q369 268 391 287 Q413 323 450 338 Q493 354 542 358 Q577 357 598 338 L592 297 L603 299 Q624 329 625 362 L616 414 L594 476 L612 530 L623 583 Q640 616 647 655 L672 730 L688 798 L703 868 L708 944 L707 1010 L700 1078 L690 1108 L699 1248 L700 1536 H70 V1130 L123 1004 L166 908 L185 836 L215 778 L270 750 L285 700 L310 627 L363 583 L408 542 L435 490 L426 445 L408 412 L395 389 Q397 355 384 318 L369 290 Z',
 bow:'M766 93 H897 V1173 H675 V1058 L694 1035 L733 979 L769 912 L787 848 L788 812 L774 789 L749 771 L757 742 L782 729 L788 589 L778 578 L764 552 L777 515 L801 481 L822 438 L831 387 L830 337 L803 265 L781 215 L763 181 Z',
 grip:'M746 639 Q767 633 784 644 Q798 638 813 647 Q839 655 837 680 Q840 701 820 718 Q800 733 781 721 Q761 712 752 692 Q741 675 746 639 Z'
};
function leaflightIcon(slot){const key=artPath('fit-control-leaflight')+'#leaflight-icon-'+slot;return readyRegisteredLooks.get(key)||key;}
async function renderLeaflightIcon(slot){
 // Icons come from the same per-pixel layers the compositor wears.
 const layer=await styleImage(artPath({hair:'fit-control-hair-11',dress:'fit-control-leaflight',bow:'fit-control-bow-11'}[slot]));
 const c=document.createElement('canvas');c.width=500;c.height=800;const ctx=c.getContext('2d');
 if(slot==='bow'){ctx.save();ctx.translate(0,40);ctx.scale(500/1024,750/1536);ctx.clip(new Path2D(leaflightSlots.bow));ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(layer,0,0,500,800);ctx.restore();}
 else ctx.drawImage(layer,0,0,500,800);
 const box={hair:[80,40,240,365],dress:[30,165,335,620],bow:[325,75,125,550]}[slot];
 const icon=document.createElement('canvas');icon.width=144;icon.height=160;const out=icon.getContext('2d');
 const scale=Math.min(136/box[2],152/box[3]);out.drawImage(c,...box,(144-box[2]*scale)/2,(160-box[3]*scale)/2,box[2]*scale,box[3]*scale);
 return icon.toDataURL('image/png');
}
function wearLeaflightSet(){
 if(screen!=='fashion')return;
 S.reinaLayers={dress:'leaflight',hair:11};
 S.atelier??={owned:[]};S.atelier.owned??=[];
 for(const id of ['hair11','weapon11'])if(!S.atelier.owned.includes(id))S.atelier.owned.push(id);
 S.atelier.hair=11;retireLeaflightBow(S);
 S.costumes??={owned:[],equipped:{}};S.costumes.owned??=[];S.costumes.equipped??={};
 if(!S.costumes.owned.includes('leaflight'))S.costumes.owned.push('leaflight');
 S.costumes.equipped.reina='leaflight';
 S.reinaFashion??={owned:0,equipped:0};S.reinaFashion.equipped=(S.reinaFashion.equipped|2)&~1;
 stylePick=null;clothingPreview=undefined;++fashionPreviewRequest;
 save();reinaAtelier();toast('Leaflight set equipped');
}

let wardrobeCatalogReady=false,wardrobeBowFit=null;
// The bow in her hand is drawn larger than the art's own fit (user, twice: "the bow is very small, make it bigger everywhere").
// Standing look (2026-12-13, user circled the bow: "she holds the bow wrong", string toward her): the bow is no longer mirrored, so its
// string faces her. Held in front (2026-12-17, user: "the hand is in front, the bow behind: wrong"): the bow is in the front slot `weapon`,
// a snapshot of her fist is drawn back over the grip. Then (same day, user photos of the reference: the arm hangs down, the bow lies low and
// diagonal across the front of her hips): TURN -1.15 (the long limb crosses her body up-left, the short one sticks out down-right), the string
// in front with the bow (STRBACK 0), PAD 160 so the tip is not cut. STRBACK / HEAD / FLIP keep the other variants that were tried.
const WARDROBE_BOW_SCALE=1.85,WARDROBE_BOW_TURN=-1.15,WARDROBE_BOW_BACK=0,WARDROBE_BOW_SLOT='weapon',WARDROBE_BOW_PAD=160,WARDROBE_BOW_STRBACK=0,WARDROBE_BOW_HEAD=0,WARDROBE_BOW_FLIP=0;// almost her height, like the reference's bows; the pad keeps its string inside the picture
// Hair layers rebuilt by scripts/build-fitting-v2.py; the others still use the shared front/back split.
const wardrobePixelHairs=new Set([3,9,10,11]);
// Second collection (painted on the bald body): these hang down her back, behind body and clothes.
const wardrobeBackHairs=new Set([12,13,19,20,22]);
// Head and neck stay in front of the bow's upper limb (hairFront draws itself after the bow anyway).
const wardrobeHeadPath='M120 -200 H372 V196 Q352 206 322 212 L248 222 L178 212 L120 196 Z';
// Her whole arm with its sleeve lies over the bow, the bow passes behind it and in front of her waist (2026-12-30, user: "one sees how the hand holds the bow": only the fist had been cut out and stuck on).
const wardrobeArmPath='M296 196 L330 196 L372 262 L420 340 L418 392 L386 400 L364 380 L352 356 L326 319 L304 283 L293 244 Z';
const wardrobeGripPath='M378 360 Q386 351 397 360 Q413 364 411 374 L405 383 Q399 394 390 393 L378 385 L370 374 Z';
function ensureWardrobeCatalog(){
 if(wardrobeCatalogReady)return;
 const bodyAsset='fit-control-body';
 // Every outfit is a painting of the fixed body, extracted per pixel by
 // scripts/build-fitting-v2.py: one garment layer, plus a mask of the body
 // parts it hides. Neck, wrists, hands and legs need no clip paths.
 for(const [id] of fittingDresses)
  WonderWardrobe.register({id:'dress:'+id,kind:'dress',frame:[500,800],bodyErase:'fit-control-'+id+'-erase',layers:[{slot:'garmentFront',asset:'fit-control-'+id}]});
 for(const id of ['win1','win2','win3'])WonderWardrobe.register({id:'dress:'+id,kind:'dress',frame:[500,800],bodyErase:'fit-control-'+id+'-erase',layers:[{slot:'garmentFront',asset:'fit-control-'+id}]});   // the best pairs on the ship (parade.js), never in the shop
 WonderWardrobe.register({id:'dress:swim',kind:'dress',frame:[500,800],bodyErase:'fit-control-swim-erase',layers:[{slot:'garmentFront',asset:'fit-control-swim'}]});
 // Hair tails render behind the same body; cap and face-framing strands render last.
 const hairFront='M0 0 H500 V154 H285 V195 H262 V154 H220 V204 H194 V154 H0 Z';
 for(const [id] of fittingHairs){
  const asset='fit-control-hair-'+id;
  // Per-pixel hair layers sit wholly in front; gaps beside the ear are filled in the art.
  // Lavender Braid falls behind the shoulder: below the ear it sits behind the body, capes and sleeves.
  if(id===11){WonderWardrobe.register({id:'hair:11',kind:'hair',layers:[{slot:'hairBack',asset:'fit-control-hair-11-back',clip:'M0 60 H235 V800 H0 Z'},{slot:'hairFront',asset,exclude:['M0 135 H215 V800 H0 Z']}]});continue;}
  // Every hairstyle but 11 is a 1024 painting on the bald base (1-10 repainted 2026-12-01), one front layer (+ back layer).
  if(id!==11){WonderWardrobe.register({id:'hair:'+id,kind:'hair',bodyCoverage:HAIR_COVER[id],layers:[...(wardrobeBackHairs.has(id)?[{slot:'hairBack',asset:asset+'-back'}]:[]),{slot:'hairFront',asset}]});continue;}
  if(wardrobePixelHairs.has(id)){WonderWardrobe.register({id:'hair:'+id,kind:'hair',layers:[{slot:'hairFront',asset:'fit-control-hair-'+id}]});continue;}
  const layers=[{slot:'hairBack',asset,exclude:[hairFront]},{slot:'hairFront',asset,clip:hairFront}];
  WonderWardrobe.register({id:'hair:'+id,kind:'hair',layers});
 }
 // Grip position (fraction of the art's width) and drawn height of each bow; 12 reuses art 2.
 const bowGrip={1:.593,2:.695,3:.713,4:.594,5:.59,6:.619,7:.654,8:.634,9:.669,10:.573,14:.60,15:.60,16:.58,17:.60,18:.61,19:.62,20:.62,21:.62,22:.56,23:.62,
  24:.63,25:.62,26:.60,27:.58,28:.58,29:.59,30:.58,31:.69,32:.60,33:.61,34:.59,35:.58,36:.59,37:.58,38:.64,39:.59,
  40:.57,41:.59,42:.57,43:.56,44:.61,45:.56,46:.72,47:.58,48:.67,49:.56,50:.57,51:.55,52:.63,53:.65,54:.58,55:.56,56:.60,57:.61,58:.55,59:.59,60:.58,61:.61,62:.59,63:.64,64:.60};
 // Opaque artwork bounds, including rotation, retain a 12px canvas margin.
 const bowHeight={1:301,2:308,3:319,4:306,5:295,6:340,7:303,8:300,9:279,10:313};
 for(let id=1;id<=64;id++){
  let layers;
  if(id===11||id===13)layers=[
   {slot:'weapon',asset:'fit-control-bow-11',clip:wardrobeLeafPath('bow')},
   {slot:'weapon',asset:'fit-control-bow-11',strokeOnly:true,stroke:{path:'M375.48828125 123.49609375 L336.42578125 567.83203125',color:'#d2ae58',width:1.07421875}},
   {slot:'gripFingers',asset:'fit-control-bow-11',clip:wardrobeLeafPath('grip')}
  ];
  else{
   const sourceId=id===12?2:id,gx=Math.min(.95,bowGrip[sourceId]+WARDROBE_BOW_BACK),H=(bowHeight[sourceId]||312)*WARDROBE_BOW_SCALE;
   const bow={asset:'weapon-style-'+sourceId,handle:{x:gx,y:.5,height:H},transform:{x:390,y:375,rotation:WARDROBE_BOW_TURN,flipX:WARDROBE_BOW_FLIP}};
   // The string runs behind her (weaponBack), the bow itself in front of body and arm (user 2026-12-17: "hand in front, bow behind: wrong").
   const sb=SHOOT_BOWS[sourceId],band=WARDROBE_BOW_STRBACK&&sb&&wardrobeStringBand(sb,gx,H);
   layers=[...(band?[{slot:'weaponBack',...bow,clip:band},{slot:WARDROBE_BOW_SLOT,...bow,exclude:[band]}]:[{slot:WARDROBE_BOW_SLOT,...bow}]),
    {slot:'gripFingers',snapshot:true,clip:wardrobeArmPath},
    ...(WARDROBE_BOW_HEAD?[{slot:'gripFingers',snapshot:true,clip:wardrobeHeadPath}]:[])];
  }
  WonderWardrobe.register({id:'weapon:'+id,kind:'weapon',layers});
 }
 wardrobeBowFit={grip:bowGrip,height:bowHeight};
 wardrobeCatalogReady=true;
}
// A thin band around a bow's painted straight string, in frame units (SHOOT_BOWS: art aspect, string x, nock ys as fractions).
function wardrobeStringBand([aspect,sx,top,bot],gx,H,half=5){
 const W=H*aspect,c=Math.cos(WARDROBE_BOW_TURN),n=Math.sin(WARDROBE_BOW_TURN),x=W*(sx-gx),pt=(dx,y)=>[390+(x+dx)*c-y*n,375+(x+dx)*n+y*c].map(v=>v.toFixed(1)).join(' ');
 const y0=H*(top-.5)-4,y1=H*(bot-.5)+4;
 return `M${pt(-half,y0)} L${pt(half,y0)} L${pt(half,y1)} L${pt(-half,y1)} Z`;
}
// Convert authored atlas paths into the canonical frame once, without moving anatomy.
function wardrobeLeafPath(slot){
 return {path:leaflightSlots[slot],matrix:{a:500/1024,b:0,c:0,d:750/1536,e:0,f:40}};
}
// Large wings reach past the 500-wide figure frame; portraits with wings are this much wider on each side.
const wardrobeWingPad=140,wardrobeWingTop=100;
// Shooting pose for battles (user: "is that how you hold a bow when you shoot?"). Built by scripts/build-shoot.py:
// its own bald body with the bow arm stretched toward the foe and the other hand drawn back to her cheek, one garment
// layer per dress (painted on that pose by the image model), the standing hair. SHOOT_META = [grip x, grip y, string
// hand x, y] in frame units. SHOOT_BOWS = [width / height of the bow art, string x, top and bottom nock y] as
// fractions of the art: the painted straight string is cut out and drawn pulled back to her hand instead.
const SHOOT_META={"aurora":[467.3,181.6,224.6,149.4],"autumn":[467.8,182.6,224.6,146.7],"coral":[475.1,182.4,224.6,147.7],"dawnpetal":[467.3,181.4,224.6,148.9],"dragonempress":[467.3,181.8,224.6,149.4],"emberveil":[467.3,181.8,224.6,146.7],"frostlace":[467.3,181.1,221.2,148.6],"frostqueen":[467.8,183.3,224.6,148.6],"galaxy":[476.1,182.3,221.2,149.4],"grove":[467.3,182.6,224.6,146.7],"hdcupid":[481.9,178.9,217.3,145.7],"hdharlequin":[467.3,181.8,221.2,146.7],"hdlion":[467.8,180.4,224.6,146.7],"hdqipao":[467.3,182.1,224.6,149.4],"hdrose":[468.3,182.3,216.8,144.5],"hdvenice":[467.3,182.8,224.6,148.9],"icequeen":[468.3,182.3,224.6,145.7],"jade":[467.3,179.6,224.6,147.9],"jnaurora":[467.3,181.8,224.6,149.1],"jnicelan":[467.8,180.6,219.7,147.2],"leaflight":[459.5,181.6,217.8,144.5],"mermaid":[467.3,181.6,217.3,149.4],"nightbloom":[467.3,182.3,224.6,146.9],"pactcomet":[468.3,181.6,224.6,149.4],"pactlantern":[467.3,181.1,224.6,146.0],"pactmoon":[468.3,182.6,217.8,148.4],"pactpicnic":[467.3,181.4,217.3,149.4],"peacock":[468.3,182.1,217.8,148.6],"pearl":[476.1,181.5,224.6,148.4],"phoenix":[468.8,182.3,217.3,147.9],"ravenwing":[466.8,181.8,224.6,146.9],"rosethorn":[467.8,181.1,224.6,146.9],"sapphire":[467.3,181.3,219.7,146.7],"seafoam":[472.2,181.9,224.6,147.9],"snowqueen":[472.2,182.3,221.2,148.4],"stardust":[467.8,182.3,224.6,146.4],"starlit":[470.2,181.6,224.6,148.9],"sunflower":[467.3,181.6,224.6,149.4],"sunweave":[467.8,180.7,224.6,148.9],"sweetheart":[467.3,181.4,217.8,148.6],"tharcade":[467.3,181.8,224.6,149.1],"thbunny":[481.9,181.3,218.8,145.7],"thcandy":[467.8,181.8,224.6,146.7],"thcarnival":[467.8,181.8,224.6,146.4],"thclockwork":[467.3,182.1,220.2,146.4],"thdragonling":[467.8,182.1,224.6,146.7],"thfairy":[467.3,181.6,216.8,143.5],"thfoxwood":[466.8,182.6,224.6,146.7],"thgem":[467.8,180.6,224.6,146.7],"thgothic":[467.3,182.3,224.6,148.9],"thharvest":[467.8,181.8,219.7,146.7],"thholly":[467.8,181.8,217.8,148.4],"thhoney":[467.8,181.1,224.6,148.9],"thhourglass":[467.8,181.8,224.6,148.4],"thidol":[469.2,182.1,224.6,146.7],"thinferno":[467.8,182.1,217.3,148.9],"thkitty":[467.3,182.3,224.6,148.4],"thknight":[469.2,181.8,224.6,149.4],"thlantern":[467.3,180.9,224.6,148.4],"thlibrary":[467.3,181.1,224.6,147.7],"thlotus":[467.8,182.3,224.6,149.4],"thmeadow":[467.3,182.6,219.7,148.4],"thmelody":[467.3,181.8,218.3,145.7],"thnorthlight":[467.8,181.1,218.3,146.7],"thoasis":[467.3,181.8,224.6,146.7],"thocean":[472.7,182.1,219.7,143.3],"thowl":[467.3,181.6,224.6,149.1],"thpapillon":[468.3,181.6,217.3,149.1],"thpirate":[467.3,181.4,224.6,146.7],"thpumpkin":[467.8,182.1,224.6,145.7],"thrainbow":[467.8,181.9,217.8,147.4],"throse":[467.3,182.1,218.8,146.9],"throyal":[467.8,181.4,224.6,149.1],"thsakura":[467.8,181.8,224.6,146.4],"thseaside":[469.2,180.6,217.8,149.4],"thsnowfall":[468.8,180.6,224.6,146.7],"thstarmoon":[467.8,182.1,224.6,149.4],"thstorm":[467.3,182.1,224.6,146.9],"thteaparty":[467.3,181.8,224.6,146.9],"thtropic":[467.3,181.8,221.7,149.4],"tidal":[474.1,181.8,224.6,147.9],"willow":[468.8,182.1,224.6,146.7],"xmangel":[467.8,184.3,217.3,148.4],"xmelf":[467.3,180.4,217.8,148.6],"xmfairy":[467.3,182.8,220.7,148.9],"xmpenguin":[460.9,182.3,224.6,148.9],"xmsnow":[468.3,181.1,224.6,145.7],"xmtree":[467.8,181.1,217.3,148.9]};
const SHOOT_BOWS={1:[0.398,0.1,0.144,0.836,0.006],2:[0.352,0.066,0.165,0.829,0.006],3:[0.334,0.069,0.166,0.832,0.006],4:[0.396,0.06,0.147,0.841,0.006],5:[0.398,0.057,0.128,0.862,0.006],6:[0.349,0.067,0.149,0.84,0.006],7:[0.378,0.129,0.153,0.823,0.006],8:[0.394,0.125,0.149,0.809,0.006],9:[0.416,0.098,0.164,0.834,0.006],10:[0.386,0.049,0.124,0.858,0.006],14:[0.382,0.061,0.004,0.996,0.121,0.125],15:[0.388,0.069,0.002,0.995,0.122,0.119],16:[0.420,0.077,0.034,0.961,0.095,0.091],17:[0.386,0.083,0.100,0.970,0.044,0.109],18:[0.379,0.061,0.002,0.996,0.13,0.115],19:[0.386,0.069,0.004,0.995,0.136,0.155],20:[0.375,0.062,0.004,0.995,0.128,0.13],21:[0.412,0.121,0.125,0.891,0.007,0.017],22:[0.405,0.057,0.002,0.996,0.126,0.123],23:[0.398,0.103,0.027,0.968,0.109,0.076],24:[0.343,0.083,0.027,0.927,0.097,0.081],25:[0.386,0.130,0.016,0.982,0.122,0.129],26:[0.362,0.079,0.055,0.970,0.067,0.116],27:[0.373,0.096,0.029,0.948,0.116,0.097],28:[0.373,0.081,0.098,0.895,0.037,0.031],29:[0.370,0.077,0.007,0.995,0.122,0.132],30:[0.398,0.094,0.002,0.996,0.13,0.135],31:[0.373,0.067,0.004,0.996,0.127,0.132],32:[0.379,0.071,0.004,0.996,0.122,0.131],33:[0.377,0.076,0.004,0.984,0.127,0.12],34:[0.379,0.080,0.005,0.995,0.134,0.134],35:[0.370,0.072,0.004,0.995,0.13,0.136],36:[0.380,0.070,0.005,0.970,0.129,0.109],37:[0.375,0.076,0.037,0.966,0.102,0.103],38:[0.370,0.077,0.009,0.995,0.122,0.125],39:[0.379,0.075,0.005,0.993,0.129,0.131],40:[0.379,0.071,0.039,0.955,0.097,0.101],41:[0.384,0.070,0.005,0.995,0.124,0.125],42:[0.393,0.073,0.002,0.996,0.128,0.137],43:[0.386,0.060,0.057,0.995,0.077,0.136],44:[0.373,0.091,0.004,0.996,0.145,0.15],45:[0.388,0.083,0.007,0.996,0.131,0.138],46:[0.346,0.088,0.004,0.993,0.136,0.125],47:[0.371,0.058,0.023,0.995,0.124,0.121],48:[0.438,0.237,0.034,0.998,0.132,0.135],49:[0.391,0.073,0.005,0.970,0.127,0.118],50:[0.384,0.065,0.005,0.995,0.129,0.13],51:[0.404,0.058,0.007,0.963,0.125,0.095],52:[0.362,0.094,0.005,0.980,0.152,0.137],53:[0.445,0.205,0.034,0.977,0.142,0.119],54:[0.400,0.121,0.037,0.996,0.119,0.128],55:[0.377,0.062,0.005,0.980,0.133,0.123],56:[0.361,0.084,0.004,0.963,0.135,0.1],57:[0.352,0.076,0.005,0.988,0.146,0.141],58:[0.384,0.074,0.009,0.996,0.127,0.141],59:[0.386,0.074,0.007,0.988,0.132,0.129],60:[0.388,0.065,0.007,0.995,0.129,0.133],61:[0.379,0.080,0.005,0.971,0.122,0.107],62:[0.388,0.083,0.005,0.993,0.126,0.135],63:[0.388,0.078,0.005,0.957,0.126,0.089],64:[0.396,0.077,0.105,0.889,0.028,0.008]};
// Fifth and sixth number: how far from the nocks the string is tied (its beads); only the string between them is cut out, never the wood.
// User: "bows can be bigger: it is a weapon, it should look threatening, not only flowers".
const SHOOT_PAD=120,SHOOT_TOP=130,SHOOT_BOW_SCALE=1.9;
// the body's own ear where a hairstyle was painted with the ear a little lower (two tips showed)
const HAIR_COVER={2:['M279 98 H304 V130 H279 Z'],13:['M279 98 H304 V130 H279 Z']};
const shootBowSource=w=>!w||w===11||w===12||w===13?2:w;
// Her raised forearm (and its sleeve) lies over the hair (user photo, 2026-12-30: hair shone through the wrist).
const SHOOT_ARM='M40 126 L178 132 L190 124 L208 124 L222 132 L223 148 L214 161 L204 164 L142 167 L104 182 L40 196 Z',SHOOT_FIST='M430 158 H500 V214 H430 Z';
// Curls on the side of the raised arm hang behind her: they pass behind the arm and show again below it (user, 2026-12-30).
// full curls leave no empty spot in the slit between arm and shoulder (user, twice: she circled it): the same curls once more, moved over
const SHOOT_FILL={4:[[26,4],[-14,2]],8:[[34,-4],[-6,-6]],14:[[14,-4],[-16,-4]],25:[[14,0]]};
function shootHair(id){
 if(![1,2,3,4,5,6,7,8,10,12,13,14,17,18,19,20,22,23,24,25].includes(+id))return 'hair:'+id;const key='hair:'+id+':shoot';
 if(!WonderWardrobe.get(key))WonderWardrobe.register({id:key,kind:'hair',bodyCoverage:HAIR_COVER[id],layers:[{slot:'hairFront',asset:'fit-control-hair-'+id,exclude:['M0 143 H224 L238 153 V800 H0 Z',...({10:['M211 117 H227 V150 H206 V132 Z'],23:['M216 133 H234 V153 H216 Z']}[id]||[])]},{slot:'hairBack',asset:'fit-control-hair-'+id,rect:[0,7,500,800],clip:'M0 142 H239 V800 H0 Z'},...(SHOOT_FILL[id]||[]).map(([x,y])=>({slot:'hairBack',asset:'fit-control-hair-'+id,rect:[x,y,500,800],clip:'M128 146 H216 V182 H128 Z'}))].concat((WonderWardrobe.get('hair:'+id)?.layers||[]).filter(l=>l.slot==='hairBack'))});
 return key;
}
function shootRegister(d,full=d){
 const id='shoot:'+full;
 if(!WonderWardrobe.get(id))WonderWardrobe.register({id,kind:'dress',bodyErase:'fit-shoot-'+d+'-erase',layers:[{slot:'garmentFront',asset:dyeArt('fit-shoot-',full)},...[SHOOT_ARM,SHOOT_FIST].flatMap(clip=>[{slot:'accessoriesFront',asset:'fit-shoot-body',rect:[0,40,500,750],clip},{slot:'accessoriesFront',asset:dyeArt('fit-shoot-',full),clip}])]});
 return id;
}
// The bow stands upright in her fist, string toward her, belly toward the foe; returns the item id.
function shootBowGeom(d,weapon){
 const src=shootBowSource(weapon),b=SHOOT_BOWS[src]||SHOOT_BOWS[2],[gx,gy,hx,hy]=SHOOT_META[d],grip=wardrobeBowFit?.grip?.[src]??.6,h=(wardrobeBowFit?.height?.[src]||312)*SHOOT_BOW_SCALE,w=h*b[0],left=gx-w*grip,top=gy-h/2,sx=left+w*b[1];
 return {src,grip,h,gx,gy,hand:[hx,hy],string:sx,tips:[[sx,top+h*(b[2]+(b[5]?b[4]:0))],[sx,top+h*(b[3]-(b[5]||0))]],cut:[top+h*(b[2]+(b[4]??.05)),top+h*(b[3]-(b[5]??b[4]??.05))]};
}
function shootBowRegister(d,weapon){
 const g=shootBowGeom(d,weapon),id='shootbow:'+d+':'+g.src;
 if(!WonderWardrobe.get(id))WonderWardrobe.register({id,kind:'weapon',layers:[{slot:'weapon',asset:'weapon-style-'+g.src,handle:{x:g.grip,y:.5,height:g.h},transform:{x:g.gx,y:g.gy,rotation:0},
  exclude:[`M${(g.string-6.5).toFixed(1)} ${g.cut[0].toFixed(1)} H${(g.string+6.5).toFixed(1)} V${g.cut[1].toFixed(1)} H${(g.string-6.5).toFixed(1)} Z`]}]});
 return id;
}
// The worn look in the shooting pose, with wings, at 2x; null until painted (or for a dress without the pose).
let registeredShootCache=null;
function registeredShootBitmap(){
 if(typeof document==='undefined'||typeof WonderWardrobe==='undefined')return null;
 registeredShootCache??=new WardrobeCache(4);
 const {dress,hair}=dyedLook(),plain=Dyes.split(dress)[0];if(!SHOOT_META[plain])return null;
 const weapon=S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13),wings=fashionWing()?.id||'',tag=wardrobeExtrasTag(),key=[dress,hair,weapon,wings,tag].join('/');
 if(!registeredShootCache.has(key)){
  const entry={image:null};registeredShootCache.set(key,entry);
  Promise.resolve(globalThis.wowArtLazy?.(['fit-shoot-body','fit-shoot-'+plain])).then(()=>Promise.all([composeWardrobeCanvas(dress,hair,weapon,wings,tag,null,'shoot'),composeWardrobeCanvas(dress,hair,weapon,wings,tag,['weapon'],'shoot')])).then(([c,bow])=>{{const gl=bowGlow(bow);entry.glow=gl.glowCanvas;entry.box=gl.bowBox;entry.color=gl.glowColor}entry.image=c;entry.geom=shootBowGeom(plain,weapon)}).catch(()=>registeredShootCache.delete(key));
 }
 const e=registeredShootCache.get(key);return e?.image?e:null;
}
// Fashion wings sit this much lower than the fit box once did (user 2026-12-17: "too high on the neck, they belong under the shoulder blades").
const WING_DROP=40;
// Wings whose root is painted low in their picture sit higher by this many frame px (user 2026-12-18: Starfall Comet sat too low).
const WING_LIFT={'fashion-wing-30':45};
const WING_ROOT={w0:[490,68],w1:[517,9],w2:[453,4],w3:[494,4]};// [root y, top of the art] in the 700 px starter wing pictures
// Cloak, back accessory and tail worn behind Reina (Companion screen). The tag "cloak.back.tail"
// travels inside portrait keys so cached portraits never show a stale accessory.
const wardrobeExtraKinds=['cloak','back','tail'],wardrobeExtraSlots={cloak:'cloakBack',back:'backItem',tail:'tailBack'};
function wardrobeExtrasTag(override){
 const ids=wardrobeExtraKinds.map(kind=>{
  if(override&&kind in override)return override[kind]||'';
  const v=WonderGear.companionState(S,kind);return v.equipped&&!v.hidden?WonderGear.companionSkin(S,kind).id:'';
 });
 return ids.some(Boolean)?ids.join('.'):'';
}
async function composeWardrobeCanvas(dress,hair,weapon=0,wings='',tag=wardrobeExtrasTag(),only=null,pose=''){
 ensureWardrobeCatalog();
 dress=fittedDressId(dress);const [plain,dyed]=Dyes.split(dress);
 if(dyed&&!WonderWardrobe.get('dress:'+dress))WonderWardrobe.register({id:'dress:'+dress,kind:'dress',frame:[500,800],bodyErase:'fit-control-'+plain+'-erase',layers:[{slot:'garmentFront',asset:dyeArt('fit-control-',dress)}]});
 const shoot=pose==='shoot'&&SHOOT_META[plain]?plain:'';
 const extras=(tag||'').split('.').map((id,i)=>{
  const kind=wardrobeExtraKinds[i];if(!id||!WonderGear.companionSkins[kind]?.some(skin=>skin.id===id))return null;
  const key='extra:'+kind+':'+id;
  if(!WonderWardrobe.get(key))WonderWardrobe.register({id:key,kind:'extra',layers:[{slot:wardrobeExtraSlots[kind],asset:'comp-'+kind+'-'+id}]});
  return key;
 }).filter(Boolean);
 const body='fit-control-body';
 // Wings grow from the shoulder blades (user: "they are on her bottom, they must come from the back"): fashion wings are
 // fitted so their root lands near y 185-200 of the 500 x 800 body; the square starter wings w0-w3 have their root low in
 // the picture (WING_ROOT, y of 700) and are scaled so the root sits at y 210 and the tips stay inside the top padding.
 if(wings&&!WonderWardrobe.get('wings:'+wings)){const r=WING_ROOT[wings];const layer=r?{slot:'wingsBack',asset:wings,rect:(k=>[228-350*k,232-r[0]*k,700*k,700*k])(Math.min(.75,(232+wardrobeWingTop-2)/(r[0]-r[1])))}:{slot:'wingsBack',asset:wings,fit:[-135,-140+WING_DROP-(WING_LIFT[wings]||0),720,600],minTop:2-wardrobeWingTop};
  WonderWardrobe.register({id:'wings:'+wings,kind:'wings',layers:[layer]})}
 return WonderWardrobe.render({dress:shoot?shootRegister(shoot,dress):'dress:'+dress,hair:shoot?shootHair(fittedHairId(hair)):'hair:'+fittedHairId(hair),weapon:shoot?shootBowRegister(shoot,weapon):weapon?'weapon:'+weapon:null,wings:wings?'wings:'+wings:null,extras,body:shoot?'fit-shoot-body':body,only,pad:Math.max(wings?wardrobeWingPad:0,shoot?SHOOT_PAD:0,weapon?WARDROBE_BOW_PAD:0),padTop:Math.max(wings?wardrobeWingTop:0,shoot?SHOOT_TOP:0),
  createCanvas:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},load:id=>dyeImage(id)});
}
async function composeRegisteredReina(dress,hair){
 return (await composeWardrobeCanvas(dress,hair)).toDataURL('image/png');
}
async function openFittingControl(dress=fittingControlDress,hair=fittingControlHair){
  if(!fittingDresses.some(([id])=>id===dress)||!fittingHairs.some(([id])=>id===hair))return;
  fittingControlDress=dress;fittingControlHair=hair;
  const previous=document.querySelector('.fit-control-portrait')?.src;
  $('#main').innerHTML=`<section class="fit-control">
    <header><h2>Reina · Layered fitting</h2><button onclick="reinaAtelier()">Back</button></header>
    <div class="fit-control-stage"><img class="fit-control-portrait" ${previous?`src="${previous}"`:'hidden'} alt="Reina wearing the selected dress and hairstyle"><span class="fit-control-status" role="status">Preparing outfit…</span></div>
    <div class="fit-control-options"><fieldset><legend>Dresses</legend>${fittingDresses.map(([id,name])=>`<button aria-pressed="${dress===id}" onclick="openFittingControl('${id}',${hair})"><img src="${id==='leaflight'?leaflightIcon('dress'):artPath('fit-control-'+(id==='base'?'body':id))}" alt=""><small>${name}</small></button>`).join('')}</fieldset>
    <fieldset><legend>Hair</legend>${fittingHairs.map(([id,name])=>`<button aria-pressed="${hair===id}" onclick="openFittingControl('${dress}',${id})">${id?`<img src="${id===11?leaflightIcon('hair'):artPath('hair-style-'+id)}" alt="">`:'<span class="fit-no-hair">∅</span>'}<small>${name}</small></button>`).join('')}</fieldset></div>
  </section>`;
  const target=document.querySelector('.fit-control-portrait');
  try{
    const result=await composeRegisteredReina(dress,hair);
    if(!target.isConnected)return;
    target.src=result;target.hidden=false;
    target.alt=`Reina · ${fittingDresses.find(([id])=>id===dress)[1]} · ${fittingHairs.find(([id])=>id===hair)[1]}`;
    document.querySelector('.fit-control-status').textContent='';
  }catch{
    if(target.isConnected)document.querySelector('.fit-control-status').textContent='Could not load this outfit. Tap its icon to retry.';
  }
}
const hairstyleEyes=[[81.38, 79.2, 118.19, 88.0], [79.44, 112.0, 118.19, 120.53], [82.34, 75.35, 122.06, 83.72], [94.94, 79.17, 125.94, 86.67], [81.38, 78.4, 117.22, 86.4], [84.28, 88.14, 124.0, 98.34], [77.5, 74.94, 110.44, 82.83], [83.31, 58.1, 110.44, 65.1], [79.89, 82.76, 118.39, 90.38], [68.34, 109.98, 105.61, 117.6]];
const fittedGrips={"grove": [375, 337], "violet": [373, 337], "dawnpetal": [353, 350], "frostlace": [389, 319], "nightbloom": [370, 327], "sunweave": [377, 328], "tidal": [376, 338], "emberveil": [356, 337], "willow": [376, 339], "stardust": [349, 330], "pearl": [360, 331], "sapphire": [345, 338]};
class WardrobeCache extends Map{
 constructor(limit=24){super();this.limit=limit;}
 set(key,value){if(this.has(key))this.delete(key);super.set(key,value);while(this.size>this.limit)this.delete(this.keys().next().value);return this;}
}
const styleRenderCache=new WardrobeCache(),styleSourceCache=new Map();
function styleImage(url){
  if(url.startsWith('data:')){const image=new Image();image.src=url;return image.decode().then(()=>image);}
  if(!styleSourceCache.has(url)){
    const image=new Image();image.src=url;
    styleSourceCache.set(url,image.decode().then(()=>image).catch(err=>{styleSourceCache.delete(url);throw err}));
  }
  return styleSourceCache.get(url);
}
// Every standing Reina uses the same complete body, including its head.
function fittedDressId(id){
  if(id==='moonblossom')return 'frostlace';
  if(/^win[123]$/.test(id))return id;   // the clothes of the best three pairs (parade.js)
  if(id==='swim')return 'swim';   // Moonpool Springs swimsuit (gathering.js), never in the shop
  const [plain,dyed]=Dyes.split(id);if(dyed)return fittingDresses.some(([key])=>key===plain)&&Dyes.list[dyed]?id:fittedDressId(plain);   // a dyed gown: "<gown>_<dye>"
  return fittingDresses.some(([key])=>key===id)?id:'grove';
}
function fittedHairId(id){return fittingHairs.some(([key])=>key===id)?id:1;}
function registeredLook(){
  const look=S.reinaLayers||{};
  return {dress:fittedDressId(look.dress??currentDress()),hair:fittedHairId(look.hair??S.atelier?.hair)};
}
function ownsRegisteredDress(id){return ['base','grove','leaflight'].includes(id)||ownsOutfit(id)||(id==='frostlace'&&ownsOutfit('moonblossom'));}
const readyRegisteredLooks=new WardrobeCache();
let fashionPreviewRequest=0;
async function previewRegisteredSelection(category,id){
  const request=++fashionPreviewRequest,look=registeredLook();
  const choices=category==='Hair'?fittingHairs:fittingDresses;
  if(!choices.some(([key])=>key===id))return;
  const dress=category==='Dresses'?id:look.dress,hair=category==='Hair'?id:look.hair;
  const key=registeredLookKey(dyeOn(dress),hair,0);
  try{
    const result=await renderRegisteredLook(dyeOn(dress),hair,0);
    await styleImage(result);readyRegisteredLooks.set(key,result);
    if(request!==fashionPreviewRequest||screen!=='fashion'||fashionCategory!==category)return;
    if(category==='Hair')stylePick=hair;else clothingPreview=dress;
    reinaAtelier();
  }catch{toast('Could not load this style. Please try again.');}
}
function previewRegisteredHair(hair){return previewRegisteredSelection('Hair',hair);}
function previewRegisteredDress(dress){return previewRegisteredSelection('Dresses',dress);}
function registeredLookKey(dress,hair,weapon=0,wings='',tag=wardrobeExtrasTag()){
 const release=artPath('fit-control-body').split('?')[1]||'';
 return 'wardrobe-placeholder.svg'+(release?'?'+release:'')+'#registered-'+dress+'-'+hair+'-'+weapon+(wings?'~'+wings:'')+(tag?'!'+tag:'');
}
function registeredLookPath(dress=dyedLook().dress,hair=registeredLook().hair,weapon=0,wings='',tag=wardrobeExtrasTag()){
 dress=fittedDressId(dress);hair=fittedHairId(hair);
 const key=registeredLookKey(dress,hair,weapon,wings,tag);
 return readyRegisteredLooks.get(key)||key;
}
async function previewRegisteredEquipment(category,id){
 const request=++fashionPreviewRequest,{dress,hair}=dyedLook();
 const weapon=category==='Weapons'?(id>0?id:id===-1?12:13):(S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13));
 const wings=category==='Wings'?fashionWing(id).id:'';
 try{
  const result=await renderRegisteredLook(dress,hair,weapon,wings);await styleImage(result);
  readyRegisteredLooks.set(registeredLookKey(dress,hair,weapon,wings),result);
  if(request!==fashionPreviewRequest||fashionCategory!==category)return;
  if(category==='Wings')wingPreview=id;else stylePick=id;
  reinaAtelier();
 }catch{toast('Could not load this style. Please try again.');}
}
async function renderRegisteredLook(dress,hair,weapon,wings='',tag=wardrobeExtrasTag()){
 return (await composeWardrobeCanvas(dress,hair,weapon,wings,tag)).toDataURL('image/png');
}
// A hairstyle for sale or on a card (2026-12-30, user: "the hair must be seen whole, not part of an ear or a cut head"): the picture is cut out by the HAIR's own bounds, however long it is, with the head and as much of the figure as stands
// beside it; below it fades away, so nothing ends in a hard line. `only` = slots to draw (the cards show the bare figure). Src keys: #hairshot-<dress>-<hair>, #hairlook-<picture of a painted class>.
function hairShotPath(dress,hair){const k='wardrobe-placeholder.svg#hairshot-'+dress+'-'+hair;return readyRegisteredLooks.get(k)||k}
function hairLookPath(id){const k='wardrobe-placeholder.svg#hairlook-'+id;return readyRegisteredLooks.get(k)||k}
function alphaBox(cv,y0=0,y1=1){const w=cv.width,h=cv.height,a=Math.floor(h*y0),b=Math.ceil(h*y1),d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,a,w,b-a).data;let l=w,r=0,t=h,u=0;for(let j=0;j<b-a;j+=2)for(let i=0;i<w;i+=2)if(d[(j*w+i)*4+3]>50){if(i<l)l=i;if(i>r)r=i;if(j+a<t)t=j+a;if(j+a>u)u=j+a}return {l,r,t,b:u}}
function fadeCut(src,l,t,r,b,fade=.2){const c=document.createElement('canvas');c.width=Math.round(r-l);c.height=Math.round(b-t);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,-l,-t);x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,c.height*(1-fade),0,c.height);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);return c}
async function renderHairShot(dress,hair,only=null){
 const full=await composeWardrobeCanvas(dress,hair,0,'','',only),mane=await composeWardrobeCanvas(dress,hair,0,'','',['hairBack','hairFront']),H=full.height,h=alphaBox(mane),f=alphaBox(full),fh=f.b-f.t,m=fh*.015;
 const top=Math.max(0,h.t-m),bottom=Math.min(H,Math.max(h.t+fh*.3,h.b+fh*.07)),side=alphaBox(full,top/H,bottom/H),l=Math.max(0,Math.min(h.l,side.l)-m),r=Math.min(full.width,Math.max(h.r,side.r)+m);
 return fadeCut(full,l,top,r,bottom,.16);
}
async function renderHairLook(id){
 const im=await styleImage(artPath(id)),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);
 // men wear it short: head and shoulders; a woman's may hang to her waist
 const f=alphaBox(c),fh=f.b-f.t,b=f.t+fh*(/^(male|rogue|pal)-/.test(id)?.27:.4),s=alphaBox(c,f.t/c.height,b/c.height),m=fh*.015;return fadeCut(c,Math.max(0,s.l-m),Math.max(0,f.t-m),Math.min(c.width,s.r+m),b,.2);
}
// Makes the picture behind such a key; shops call it as soon as they open, so the hair is there when it is tapped.
async function hairReady(key){
 const m=key.match(/#hair(shot|look)-(.+)$/),p=m&&m[2].match(/^([a-z0-9_]+)-(\d+)$/);if(!m)return key;
 if(!styleRenderCache.has(key))styleRenderCache.set(key,(m[1]==='look'?renderHairLook(m[2]):renderHairShot(p[1],+p[2])).then(c=>c.toDataURL('image/png')));
 try{const u=await styleRenderCache.get(key);readyRegisteredLooks.set(key,u);return u}catch{styleRenderCache.delete(key);return ''}
}
document.addEventListener('load',async event=>{
  const img=event.target;if(img.tagName!=='IMG')return;
  const shot=img.src.match(/#hair(shot|look)-(.+)$/);
  if(shot){const src=img.src,u=await hairReady('wardrobe-placeholder.svg#hair'+shot[1]+'-'+shot[2]);if(!u)img.alt='Hairstyle';else if(img.src===src)img.src=u;return}
  const src=img.src,icon=src.match(/#leaflight-icon-(hair|dress|bow)$/);
  if(icon){try{if(!styleRenderCache.has(src))styleRenderCache.set(src,renderLeaflightIcon(icon[1]));const result=await styleRenderCache.get(src);readyRegisteredLooks.set(src,result);if(img.src===src)img.src=result;}catch{img.alt='Style';}return;}
  if(typeof saberRideLoad==='function'&&saberRideLoad(img,src))return;
  const ride=src.match(/#mounted-([a-z_]+)-(\d+)(?:~([a-z-]+))?$/);
  if(ride&&fittingDresses.some(([id])=>id===Dyes.split(ride[1])[0])){
   if(!styleRenderCache.has(src))styleRenderCache.set(src,composeMountedCanvas(ride[1],+ride[2],ride[3]||'silver-tabby').then(canvas=>canvas.toDataURL('image/png')));
   try{const result=await styleRenderCache.get(src);readyRegisteredLooks.set(mountedLookKey(ride[1],+ride[2],ride[3]||'silver-tabby'),result);if(img.src===src)img.src=result;}
   catch{styleRenderCache.delete(src);img.alt='Could not load Reina. Please reopen the garden.';}
   return;
  }
  const match=src.match(/#registered-([a-z_]+)-(\d+)-(\d+)(?:~([a-z0-9-]+))?(?:!([a-z.]+))?$/);
  if(!match||!(match[1]==='swim'||fittingDresses.some(([id])=>id===Dyes.split(match[1])[0])))return;
  if(!styleRenderCache.has(src))styleRenderCache.set(src,renderRegisteredLook(match[1],+match[2],+match[3],match[4]||'',match[5]||''));
  try{const result=await styleRenderCache.get(src);readyRegisteredLooks.set(registeredLookKey(match[1],+match[2],+match[3],match[4]||'',match[5]||''),result);if(img.src===src)img.src=result;}
  catch{styleRenderCache.delete(src);img.alt='Could not load Reina. Please reopen Fashion.';}
},true);
// Canvas battles consume exactly the same assembled portrait as the wardrobe.
const registeredCombatCache=new WardrobeCache(8);
let lastRegisteredCombatImage=null;
// noWings: the same portrait without wings, for games that draw the wings themselves so they can beat.
// Reina's real face for the home profile ring: the worn look without wings, cropped to the head (alpha scan), cached
// per look. Until it is ready the painted avatar shows; img.pf2-face is swapped when the crop is done.
// Puts the worn look's face into a picture that was drawn with the avatar because the crop was not ready yet.
function faceWhenReady(sel,scr,k=0){const img=document.querySelector?.(sel);if(!img||screen!==scr||k>10)return;const u=reinaFaceUrl();if(u){if(img.tagName==='image')img.setAttribute('href',u);else if(img.getAttribute('src')!==u)img.src=u;return}setTimeout(()=>faceWhenReady(sel,scr,k+1),400)}
const reinaFaceCache=new Map();
function reinaFaceUrl(){
 if(typeof heroSaber==='function'&&heroSaber())return artPath(heroArt('face'));
 if(typeof document==='undefined'||typeof document.createElement!=='function')return '';
 const {dress,hair}=dyedLook(),key=dress+'/'+hair;if(reinaFaceCache.has(key))return reinaFaceCache.get(key)||'';
 const img=registeredCombatBitmap(true);
 if(!img){setTimeout(()=>{if(reinaFaceUrl()){const f=document.querySelector('.pf2-face');if(f)f.src=reinaFaceUrl()}},400);return ''}
 try{
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);
  const d=x.getImageData(0,0,W,H).data,op=(i,j)=>d[(j*W+i)*4+3]>60;
  let top=0;for(let j=0;j<H&&!top;j+=2)for(let i=Math.floor(W*.3);i<W*.7;i+=2)if(op(i,j)){top=j;break}
  let bot=H-1;for(let j=H-1;j>top;j-=4){let hit=false;for(let i=0;i<W;i+=4)if(op(i,j)){hit=true;break}if(hit){bot=j;break}}
  const fh=bot-top,band=top+fh*.15;let sx=0,n=0;for(let j=Math.floor(top+fh*.1);j<band;j+=2)for(let i=Math.floor(W*.25);i<W*.75;i+=2)if(op(i,j)){sx+=i;n++}
  const cx=n?sx/n:W/2,side=fh*.215,cy=top+fh*.086,/* the whole head, its top inside the round frame too */o=document.createElement('canvas');o.width=o.height=256;
  const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,cx-side/2,cy-side/2,side,side,0,0,256,256);
  const url=o.toDataURL('image/png');reinaFaceCache.set(key,url);return url;
 }catch{reinaFaceCache.set(key,'');return ''}
}
function registeredCombatBitmap(noWings){
 if(typeof Image==='undefined')return null;
 const {dress,hair}=dyedLook(),weapon=S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13);
 const wings=noWings?'':fashionWing()?.id||'',key=dress+'/'+hair+'/'+weapon+'/'+wings+'/'+wardrobeExtrasTag()+(noWings?'/bare':'');
 if(!registeredCombatCache.has(key)){
  const entry={image:null};registeredCombatCache.set(key,entry);
  renderRegisteredLook(dress,hair,weapon,wings).then(styleImage).then(image=>{entry.image=image;}).catch(()=>registeredCombatCache.delete(key));
 }
 const image=registeredCombatCache.get(key)?.image;
 if(noWings)return image||null;
 if(image)lastRegisteredCombatImage=image;
 return image||lastRegisteredCombatImage;
}
// Jungle Trek animates the shot: it needs the figure without her bow, the bow alone, and the fingers that close over
// the grip, all in the same 500 x 800 frame (canvases at 2x, no wings). Null until all three are painted.
const registeredCombatParts=new WardrobeCache(4);
function registeredCombatLayers(withWings){
 if(typeof document==='undefined'||typeof WonderWardrobe==='undefined')return null;
 const {dress,hair}=dyedLook(),weapon=S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13),tag=wardrobeExtrasTag(),wings=withWings&&fashionWing()?.id||'',key=dress+'/'+hair+'/'+weapon+'/'+tag+'/'+wings;
 if(!registeredCombatParts.has(key)){
  const entry={ready:false};registeredCombatParts.set(key,entry);
  const hand=['weapon','gripFingers'],rest=WonderWardrobe.slots.filter(slot=>!hand.includes(slot));
  Promise.all([rest,['weapon'],['gripFingers','hairFront','accessoriesFront']].map(only=>composeWardrobeCanvas(dress,hair,weapon,wings,tag,only)))
   .then(([figure,bow,fingers])=>Object.assign(entry,{figure,bow,fingers,ready:true})).catch(()=>registeredCombatParts.delete(key));
 }
 const entry=registeredCombatParts.get(key);
 return entry?.ready?entry:null;
}
// Home Reina is alive (user: "she stands like a statue"): the worn look as two layers of the same size (everything but
// the wings, and the wings alone), stacked in .hero-live and animated in CSS: she breathes, the wings beat slowly.
const heroLiveCache=new Map();
function heroLiveLayers(){
 if(typeof heroSaber==='function'&&heroSaber())return null;
 if(typeof document==='undefined'||typeof WonderWardrobe==='undefined')return null;
 const {dress,hair}=dyedLook(),weapon=S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13),wings=fashionWing()?.id||'',tag=wardrobeExtrasTag(),key=[dress,hair,weapon,wings,tag].join('/');
 if(!heroLiveCache.has(key)){
  const entry={};heroLiveCache.set(key,entry);ensureWardrobeCatalog();
  // The bow is held in front (2026-12-17): string behind the body, bow over it, then her fist, head and front hair over the bow.
  const front=['gripFingers','hairFront','accessoriesFront'],hand=['wingsBack','weaponBack','weapon',...front],rest=WonderWardrobe.slots.filter(slot=>!hand.includes(slot));
  const fire=wingFire(wings);
  Promise.all([composeWardrobeCanvas(dress,hair,weapon,wings,tag,rest),wings?composeWardrobeCanvas(dress,hair,weapon,wings,tag,['wingsBack']):null,composeWardrobeCanvas(dress,hair,weapon,wings,tag,['weapon']),fire?composeWardrobeCanvas(dress,hair,weapon,fire,tag,['wingsBack']):null,composeWardrobeCanvas(dress,hair,weapon,wings,tag,['weaponBack']),composeWardrobeCanvas(dress,hair,weapon,wings,tag,front)])
   .then(([body,wing,bow,fw,str,top])=>{entry.body=body.toDataURL('image/png');entry.str=str.toDataURL('image/png');entry.front=top.toDataURL('image/png');entry.wings=wing?wing.toDataURL('image/png'):'';entry.wingsFire=fw?fw.toDataURL('image/png'):'';if(wing){const wg=bowGlow(wing);entry.wingGlow=wg.glow;entry.wingColor=wg.glowColor;entry.wingBox=wg.bowBox;entry.wingFx=supWingFxKind(wings);entry.wingFxN=wingFxN(wings);entry.wingsRb=wingRainbow(wings);if(wingFlap(wings)){entry.flap=wingFlapOrigin(wg.bowBox,wings);entry.wingAR=wing.width/wing.height}}entry.bow=bow.toDataURL('image/png');Object.assign(entry,bowGlow(bow));entry.ready=true;
    const old=screen==='home'&&document.querySelector('.city-hero:not(.riding) img.winged-portrait');if(old)old.outerHTML=heroLiveHtml(entry)})
   .catch(()=>heroLiveCache.delete(key));
 }
 const e=heroLiveCache.get(key);return e?.ready?e:null;
}
// Wings shimmer in Fashion too (user 2026-11-28: "wings with the shimmer in Fashion too"): the stage picture is one
// portrait (`registered-<dress>-<hair>-<weapon>~<wings>`); for it we compose the wings alone and the rest alone at the same
// size, keep the part of the wings the body does not cover, and lay a halo BEHIND the portrait (`.fxw-glow`) and the
// running colour bands over the visible wings (`.fxw-sweep`, masked to them). Applied whenever a stage picture loads.
const fxWingCache=new Map();
function fxWingKey(src){
 if(!src)return '';if(src.includes('#registered-'))return src;
 for(const [k,v] of readyRegisteredLooks)if(v===src&&k.includes('#registered-'))return k;return '';
}
function fxWingApply(img){
 if(typeof document==='undefined'||!img?.isConnected||screen!=='fashion'||typeof WonderWardrobe==='undefined')return;
 const box=img.parentElement;box.querySelectorAll('.fxw-glow,.fxw-sweep,.fxw-fire,.fxw-flap,.sfx').forEach(e=>e.remove());img.classList.remove('fxw-hidden');
 if(img.closest('.fx-room')?.dataset.category==='Hair')return;
 const key=fxWingKey(img.getAttribute('src')),m=key.match(/#registered-(.+?)-(\d+)-(-?\d+)~([^!]+)(?:!(.*))?$/);if(!m)return;
 const [,dress,hair,weapon,wings,tag='']=m;
 let e=fxWingCache.get(key);
 if(!e){e={};fxWingCache.set(key,e);ensureWardrobeCatalog();
  const rest=WonderWardrobe.slots.filter(slot=>slot!=='wingsBack');
  const fire=wingFire(wings);
  Promise.all([composeWardrobeCanvas(dress,+hair,+weapon,wings,tag,['wingsBack']),composeWardrobeCanvas(dress,+hair,+weapon,wings,tag,rest),fire?composeWardrobeCanvas(dress,+hair,+weapon,fire,tag,['wingsBack']):null]).then(([wing,body,fw])=>{
   const vis=document.createElement('canvas');vis.width=wing.width;vis.height=wing.height;const v=vis.getContext('2d');
   v.drawImage(wing,0,0);v.globalCompositeOperation='destination-out';v.drawImage(body,0,0,wing.width,wing.height);
   if(fw){const f=document.createElement('canvas');f.width=fw.width;f.height=fw.height;const x=f.getContext('2d');x.drawImage(fw,0,0);x.globalCompositeOperation='destination-out';x.drawImage(body,0,0,fw.width,fw.height);e.fire=f.toDataURL('image/png')}
   const g=bowGlow(wing);e.glow=g.glow;e.color=g.glowColor;e.box=g.bowBox;e.fx=supWingFxKind(wings);e.fxn=wingFxN(wings);e.rb=wingRainbow(wings);e.mask=vis.toDataURL('image/png');if(wingFlap(wings)){e.flap=wingFlapOrigin(g.bowBox,wings);e.ar=wing.width/wing.height;e.wing=wing.toDataURL('image/png');e.body=body.toDataURL('image/png');e.fireFull=fw?fw.toDataURL('image/png'):'';e.rbClass=e.rb?' rb':''}e.ready=true;
   const again=()=>{const cur=document.querySelector('.fx-stage .fashion-model>img:not(.fxw-fire)');if(cur&&fxWingKey(cur.getAttribute('src'))===key&&!cur.parentElement.querySelector('.fxw-glow'))fxWingApply(cur)};again();setTimeout(again,500);setTimeout(again,1500);
  }).catch(()=>fxWingCache.delete(key));
 }
 if(!e.ready)return;
 box.style.setProperty('--wing-glow',e.color);
 if(e.flap){// the showpiece wings flap: the stage picture hides, the body without wings stands over two swinging wing halves
  img.classList.add('fxw-hidden');
  const wi=`<img class="wf-glow" src="${e.glow}" alt=""><img class="wf-wing" src="${e.wing}" alt="">${e.fireFull?`<img class="wf-wing wf-fire" src="${e.fireFull}" alt="">`:''}<i class="wf-sweep" style="-webkit-mask-image:url(${e.wing});mask-image:url(${e.wing})"></i>`;
  img.insertAdjacentHTML('afterend',`<div class="fxw-flap${e.rbClass}${e.fireFull?' ff':''}"><div class="wf-fit" style="--ar:${e.ar.toFixed(4)}">${flapHalves(wi,e.flap)}<img class="wf-body" src="${e.body}" alt=""></div></div>`);
  if(e.fire)img.insertAdjacentHTML('afterend',ffFx(e.box));else if(e.fx)img.insertAdjacentHTML('afterend',supWingFx(e.fx,e.box,e.fxn||SUPFX_N));
  return;
 }
 if(e.fire)img.insertAdjacentHTML('afterend',`<img class="fxw-fire" src="${e.fire}" alt="">`);
 if(e.rb)img.insertAdjacentHTML('afterend',`<img class="fxw-fire fxw-rb" src="${e.mask}" alt="">`);
 img.insertAdjacentHTML('beforebegin',`<i class="fxw-glow" style="background-image:url(${e.glow})"></i>`);
 if(e.fire)img.insertAdjacentHTML('afterend',ffFx(e.box));else if(e.fx)img.insertAdjacentHTML('afterend',supWingFx(e.fx,e.box,e.fxn||SUPFX_N));
 img.insertAdjacentHTML('afterend',`<i class="fxw-sweep" style="-webkit-mask-image:url(${e.mask});mask-image:url(${e.mask})"></i>`);
}
document.addEventListener?.('load',ev=>{const t=ev.target;if(t?.matches?.('.fx-stage .fashion-model>img:not(.fxw-fire)'))fxWingApply(t)},true);
// The bow glows (user: "and animated, glowing all over", photos of the reference's flaming bows): from a canvas holding
// the bow alone, its own colour (mean of its brightest, most saturated pixels) and a soft halo picture of that colour.
// Faint alpha haze around a painting (resize leftovers) must not glow: it drew a lit rectangle behind Frostfire Paragon (2026-12-17).
const BOW_GLOW_HAZE=48;
// The halo fades out before the picture's edge (wings that reach the edge showed a lit straight-edged box, user 2026-12-17).
const BOW_GLOW_EDGE=12;
function bowGlow(bow){
 const w=bow.width,h=bow.height,k=Math.min(1,320/Math.max(w,h)),sw=Math.round(w*k),sh=Math.round(h*k),t=document.createElement('canvas');t.width=sw;t.height=sh;
 const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(bow,0,0,sw,sh);const d=x.getImageData(0,0,sw,sh).data;let r=0,g=0,b=0,n=0;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<160)continue;const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),wgt=(mx-mn)*mx/255;r+=d[i]*wgt;g+=d[i+1]*wgt;b+=d[i+2]*wgt;n+=wgt}
 const [R,G,B]=n?[r/n/255,g/n/255,b/n/255]:[1,.82,.47],mx=Math.max(R,G,B),mn=Math.min(R,G,B),dd=mx-mn||1e-6;
 const hue=Math.round(60*(mx===R?((G-B)/dd+6)%6:mx===G?(B-R)/dd+2:(R-G)/dd+4));
 const color=`hsl(${hue},100%,62%)`;
 // A real soft halo, blurred in JS (iPad Safari ignores the canvas `filter`; scaling a tiny copy up gave a blocky slab,
 // user: "strange glow"): the bow's alpha at 1/6 size, three box-blur passes each way for a tight and a wide halo,
 // their sum with a soft falloff, tinted with the bow's colour; drawn up to full size (it is smooth, so no blocks).
 const q=Math.min(1,1/6),gw=Math.max(8,Math.round(w*q)),gh=Math.max(8,Math.round(h*q)),pad=BOW_GLOW_PAD,GW=gw+2*pad,GH=gh+2*pad;
 const sm=document.createElement('canvas');sm.width=GW;sm.height=GH;const sx=sm.getContext('2d',{willReadFrequently:true});
 sx.drawImage(bow,pad,pad,gw,gh);const A=sx.getImageData(0,0,GW,GH),src=new Float32Array(GW*GH);
 for(let i=0;i<src.length;i++){const a=A.data[i*4+3];src[i]=a<BOW_GLOW_HAZE?0:a/255}
 const blur=(f,r)=>{const t=new Float32Array(f.length);let a=f;for(let pass=0;pass<3;pass++){
   for(let y=0;y<GH;y++){let acc=0;const row=y*GW;for(let x=-r;x<=r;x++)acc+=a[row+Math.min(GW-1,Math.max(0,x))];
    for(let x=0;x<GW;x++){t[row+x]=acc/(2*r+1);acc+=a[row+Math.min(GW-1,x+r+1)]-a[row+Math.max(0,x-r)]}}
   const u=new Float32Array(f.length);
   for(let x=0;x<GW;x++){let acc=0;for(let y=-r;y<=r;y++)acc+=t[Math.min(GH-1,Math.max(0,y))*GW+x];
    for(let y=0;y<GH;y++){u[y*GW+x]=acc/(2*r+1);acc+=t[Math.min(GH-1,y+r+1)*GW+x]-t[Math.max(0,y-r)*GW+x]}}
   a=u}return a};
 const tight=blur(src,2),wide=blur(src,6),[cr,cg,cb]=(()=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=color;c.fillRect(0,0,1,1);return c.getImageData(0,0,1,1).data})();
 for(let i=0;i<src.length;i++){const px=i%GW,py=(i/GW)|0,ed=Math.min(px-pad,pad+gw-1-px,py-pad,pad+gh-1-py),fade=Math.max(0,Math.min(1,ed/BOW_GLOW_EDGE));const v=Math.min(1,tight[i]*2.4+wide[i]*2.6);const al=Math.pow(v,.85)*BOW_GLOW_MAX*fade;
  A.data[i*4]=cr;A.data[i*4+1]=cg;A.data[i*4+2]=cb;A.data[i*4+3]=Math.round(al*255)}
 sx.putImageData(A,0,0);
 const o=document.createElement('canvas');o.width=w;o.height=h;const y=o.getContext('2d');y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';
 y.drawImage(sm,pad,pad,gw,gh,0,0,w,h);
 // where the bow is (fractions of the picture), for the sparks that rise from it
 let x0=sw,y0=sh,x1=0,y1=0;for(let yy=0;yy<sh;yy+=2)for(let xx=0;xx<sw;xx+=2)if(d[(yy*sw+xx)*4+3]>120){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}
 const box=x1>x0?[x0/sw,y0/sh,(x1-x0)/sw,(y1-y0)/sh]:[.6,.3,.3,.4];
 return {glow:o.toDataURL('image/png'),glowColor:color,glowCanvas:o,bowBox:box};
}
// Painted heroes (every class but the archer) are one picture: on the home screen it breathes and sways like Reina's live
// layers, over a soft halo, with sparks in the look's own colour (2026-12-01, user: "the new heroes stand like statues").
function heroPaintedLive(){
 if(!(typeof heroPainted==='function'&&heroPainted()))return '';
 const col=(typeof saberLook==='function'&&saberLook()?.col)||'#ffd36a';
 return `<div class="hero-live painted" style="--bow-glow:${col}"><i class="hl-phalo"></i><img class="hl-body" src="${reinaWorldLookPath()}" alt="${esc(S.name||'Hero')}" draggable="false">${bowSparks([.22,.12,.56,.66])}</div>`;
}
// Crown Set wings carry a signature effect (2026-12-06, showpiece step 4; user: "some sets must really attract the buyer"):
// painted particles (atlas supfx-parts, build-supfx-art.py) drift around the wings: embers rise, snow and crystals fall,
// feathers sway down, stars twinkle, bubbles and hearts float up. Left and right of the body only, never over the face.
const SUPFX_KINDS=['ember','snow','feather','star','bubble','crystal','heart','spark'],SUPFX_N=18;
// The Star Rites grand wings carry particles too (2026-12-07, user: "animate them too").
// Frostfire Paragon (Star Rites ultra): its fire painting flows over the ice one (CSS "Frostfire wings").
// Frostfire wings like the user's video of the reference (2026-12-17): snow drifts off the ice wings, embers fly off the fire ones,
// each set only in its own phase of the 10 s flow (CSS ff-ice / ff-hot); on home a floor glow turns from frost to flame.
function ffFx(box,floor){return `<span class="ff-ice" aria-hidden="true">${supWingFx('snow',box,14)}</span><span class="ff-hot" aria-hidden="true">${supWingFx('ember',box,20)}</span>${floor?'<i class="ff-floor" aria-hidden="true"></i>':''}`}
function wingRainbow(id){return typeof Rites!=='undefined'&&Rites.ultraPrism&&id===Rites.ultraPrism.id}
// Showpiece wings flap (2026-12-18, user: "these last four colourful wings: not only shimmer, they should be animated"): Frostfire Paragon,
// Eclipse Covenant, Prismheart Aurora, Hoardblade Seraph. The wing picture is shown twice, cut at the wing root into a left and a right
// half, and each half swings about the root (CSS "Showpiece wings flap": a slow raise, a fast downstroke that narrows the wing).
// WING_FLAP = the root's height in the wing art (fraction, measured on the paintings); the root's x is the middle of the wings.
// Every pair flaps since 2026-12-18 (user: "even the simplest wings look beautiful swaying like this"); roots measured per picture.
const WING_FLAP={'fashion-wing-1':0.62,'fashion-wing-2':0.65,'fashion-wing-3':0.51,'fashion-wing-4':0.52,'fashion-wing-5':0.6,'fashion-wing-6':0.6,'fashion-wing-7':0.52,'fashion-wing-8':0.55,'fashion-wing-9':0.48,'fashion-wing-10':0.55,'fashion-wing-11':0.57,'fashion-wing-12':0.58,'fashion-wing-13':0.59,'fashion-wing-14':0.58,'fashion-wing-15':0.6,'fashion-wing-16':0.59,'fashion-wing-17':0.59,'fashion-wing-18':0.57,'fashion-wing-19':0.59,'fashion-wing-20':0.56,'fashion-wing-21':0.62,'fashion-wing-22':0.58,'fashion-wing-23':0.6,'fashion-wing-24':0.56,'fashion-wing-25':0.53,'fashion-wing-26':0.79,'fashion-wing-27':0.48,'fashion-wing-28':0.62,'fashion-wing-29':0.45,'fashion-wing-30':0.79,'fashion-wing-31':0.68,'fashion-wing-32':0.6,'fashion-wing-33':0.43,'fashion-wing-34':0.51,'fashion-wing-35':0.64,'fashion-wing-36':0.69,'fashion-wing-37':0.46,'fashion-wing-38':0.62,'fashion-wing-39':0.52,'fashion-wing-40':0.58,'fashion-wing-41':0.42,'fashion-wing-42':0.57,'fashion-wing-43':0.62,'fashion-wing-44':0.57,'fashion-wing-45':0.63,'fashion-wing-46':0.54,'fashion-wing-47':0.57,'fashion-wing-48':0.5,'fashion-wing-49':0.48,'fashion-wing-50':0.51,'w0':0.85,'w1':0.75,'w2':0.65,'w3':0.71};
function wingFlap(id){return WING_FLAP[id]||0}
function wingFlapOrigin(box,id){return [(box[0]+box[2]/2)*100,(box[1]+box[3]*wingFlap(id))*100]}
// Like wings in the wind (2026-12-18, user: "still static, I want them as if in the wind"): each half is a chain of three joints
// (root, a third out, two thirds out); every joint carries the rest of the wing and swings a little later than the one before, so a
// wave runs from the shoulder to the tips. Only the leaf layers are clipped (a clipped parent would cut its children).
function flapHalves(inner,o){const f=n=>n.toFixed(2)+'%',st=`--rx:${f(o[0])};--ry:${f(o[1])}`;
 // two moving halves + a still root layer on top that fades softly into them, so no cut line ever shows (2026-12-18)
 return ['l','r'].map(k=>`<div class="wf-half wf-${k}" style="${st}"><div class="wf-cut wf-h">${inner}</div></div>`).join('')+`<div class="wf-half wf-base" style="${st}">${inner}</div>`}
function wingFire(id){return typeof Rites!=='undefined'&&Rites.ultraFrost&&id===Rites.ultraFrost.id?Rites.ultraFrost.fire:''}
const RITE_WING_FX={'fashion-wing-45':'spark','fashion-wing-42':'spark','fashion-wing-44':'crystal','fashion-wing-28':'spark','fashion-wing-30':'star','fashion-wing-31':'ember'};
// Every pair of wings sheds its own particles (2026-12-17, user: "UR wings float hearts / feathers, but not all; let them all"):
// the kind by theme, fewer on the plain gold line (SR 1-10: 8, SSR 11-20: 12, UR 21+: 18). Supreme sets keep their set fx.
const WING_FX={1:'feather',2:'spark',3:'feather',4:'ember',5:'crystal',6:'star',7:'bubble',8:'spark',9:'heart',10:'star',11:'star',12:'heart',13:'bubble',14:'feather',15:'spark',16:'snow',17:'ember',18:'star',19:'bubble',20:'feather',29:'ember',32:'spark',33:'heart',34:'crystal',35:'star',36:'heart',37:'star',38:'snow',40:'snow',41:'feather',43:'spark',46:'star',47:'snow',48:'spark',49:'ember',50:'crystal'};
function wingNum(id){const m=String(id||'').match(/^fashion-wing-(\d+)$/);return m?+m[1]:0}
function supWingFxKind(wingId){let set='';try{set=(WonderGear.supremeSets||[]).find(x=>x.wings===wingId)?.fx||''}catch{}return set||RITE_WING_FX[wingId]||WING_FX[wingNum(wingId)]||''}
function wingFxN(wingId){const n=wingNum(wingId);return n>=21?18:n>=11?12:8}
function supWingFx(kind,box,n=SUPFX_N){const k=SUPFX_KINDS.indexOf(kind);if(k<0)return '';
 const [bx,by,bw,bh]=box||[.1,.15,.8,.5];let h='';
 for(let i=0;i<n;i++){const u=(i*0.618034+.07)%1,v=(i*0.381966+.13)%1,side=i%2,fx=side?.6+u*.42:-.02+u*.42;
  const x=(bx+bw*fx)*100,y=(by+bh*(.04+.92*v))*100,s=(.65+((i*7)%5)*.14).toFixed(2),d=+(3+(i%5)*.6).toFixed(2),t=((i*1.37)%d).toFixed(2);
  h+=`<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--s:${s};--r:${(i*47)%360}deg;animation-duration:${d}s;animation-delay:-${t}s"></i>`}
 return `<span class="sfx sfx-${kind}" style="--sfx:url(${artPath('supfx-parts')});--k:${(k/(SUPFX_KINDS.length-1)*100).toFixed(3)}%" aria-hidden="true">${h}</span>`}
function heroLiveHtml(e){const wi=e.wings?`${e.wingGlow?`<img class="hl-wglow" src="${e.wingGlow}" alt="" draggable="false">`:''}<img class="hl-wings" src="${e.wings}" alt="" draggable="false">${e.wingsFire?`<img class="hl-wings ff-fire" src="${e.wingsFire}" alt="" draggable="false">`:''}<i class="hl-wsweep" style="-webkit-mask-image:url(${e.wings});mask-image:url(${e.wings})"></i>`:'';return `<div class="hero-live${e.wingsFire?' ff':''}${e.wingsRb?' rb':''}${e.flap?' flap':''}" style="--bow-glow:${e.glowColor||'#ffd36a'};--wing-glow:${e.wingColor||'#ffd36a'}">${e.wings?(e.flap?`<div class="wf-set"><div class="wf-fit" style="--ar:${e.wingAR.toFixed(4)}">${flapHalves(wi,e.flap)}</div></div>`:wi):''}${e.bow?`<img class="hl-glow" src="${e.glow}" alt="" draggable="false">`:''}${e.str?`<img class="hl-bow hl-str" src="${e.str}" alt="" draggable="false">`:''}<img class="hl-body" src="${e.body}" alt="Reina" draggable="false">${e.bow?`<img class="hl-bow" src="${e.bow}" alt="" draggable="false"><i class="hl-sweep" style="-webkit-mask-image:url(${e.bow});mask-image:url(${e.bow})"></i>`:''}${e.front?`<img class="hl-bow hl-front" src="${e.front}" alt="" draggable="false">`:''}${e.bow?bowSparks(e.bowBox):''}${e.wingsFire?ffFx(e.wingBox,true):e.wingFx?supWingFx(e.wingFx,e.wingBox,e.wingFxN||SUPFX_N):''}</div>`}
// Sparks of the bow's colour rise from along the bow, each on its own delay (CSS `bow-spark`).
function bowSparks(b){if(!b)return '';let h='';for(let i=0;i<BOW_SPARKS;i++){const t=(i*0.618)%1,x=(b[0]+b[2]*(.15+.7*((i*0.37)%1)))*100,y=(b[1]+b[3]*t)*100;h+=`<i class="hl-spark${i%3?'':' big'}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;animation-delay:-${(i*0.43%2.6).toFixed(2)}s;animation-duration:${(2.2+(i%4)*.35).toFixed(2)}s"></i>`}return `<span class="hl-sparks">${h}</span>`}
const BOW_SPARKS=9,BOW_GLOW_PAD=0,BOW_GLOW_MAX=.8;
function reinaWorldLookPath(){
 if(typeof heroSaber==='function'&&heroSaber())return artPath(heroArt('look'));
 return registeredLookPath(undefined,undefined,S.atelier?.weapon||((S.reinaFashion?.equipped&4)?12:13),fashionWing().id);
}
function reinaLookPath(riding,mask=S.reinaFashion?.equipped||0,shared=S.costumes?.equipped?.reina,styles=S.atelier){
  if(!riding&&arguments.length<=1&&typeof heroSaber==='function'&&heroSaber())return artPath(heroArt('look'));
  if(!riding)return registeredLookPath(arguments.length>=3&&shared!==currentDress()?fittedDressId(shared):undefined,undefined,styles?.weapon||((mask&4)?12:13));
  return mountedLookPath();
}
// Riding pose: one fixed base (Reina on the Silver Tabby) plus the same dress and hair, painted
// on that base and extracted per pixel by scripts/build-mounted.py.
function mountedLookKey(dress,hair,mount='silver-tabby'){
 const release=artPath('fit-control-mount-base').split('?')[1]||'';
 return 'wardrobe-placeholder.svg'+(release?'?'+release:'')+'#mounted-'+dress+'-'+hair+(mount==='silver-tabby'?'':'~'+mount);
}
function mountedLookPath(mount=currentMount()?.id||'silver-tabby'){
 if(typeof heroSaber==='function'&&heroSaber())return saberRidePath(mount);
 const {dress,hair}=dyedLook(),key=mountedLookKey(dress,hair,mount);
 return readyRegisteredLooks.get(key)||key;
}
async function composeMountedCanvas(dress,hair,mount='silver-tabby'){
 const steed=mounts.find(m=>m.id===mount)||mounts[0];
 const [base,cloth,locks]=await Promise.all([steed.base,dyeArt('fit-control-mount-',dress),'fit-control-mounthair-'+hair].map(id=>dyeImage(id)));
 // 1024 x 980: the 936-row riding frame sits 44 rows down, so tall hair above it is not cut (2026-12-10).
 const c=document.createElement('canvas');c.width=1024;c.height=MOUNT_H;const ctx=c.getContext('2d');
 const tall=locks.naturalHeight*1024/locks.naturalWidth>950,hy=tall?0:MOUNT_TOP,hh=tall?MOUNT_H:936;
 const part=(y0,y1)=>{ctx.save();ctx.beginPath();ctx.rect(0,y0,1024,y1-y0);ctx.clip();ctx.drawImage(locks,0,hy,1024,hh);ctx.restore();};
 ctx.drawImage(base,0,MOUNT_TOP,1024,936);
 // Hair that hangs down her back: below the ear it goes behind capes and sleeves.
 const behind=hair===11||wardrobeBackHairs.has(hair);
 if(behind)part(MOUNT_TOP+138,MOUNT_H);
 ctx.drawImage(cloth,0,MOUNT_TOP,1024,936);
 if(behind)part(0,MOUNT_TOP+140);else ctx.drawImage(locks,0,hy,1024,hh);
 return c;
}
const MOUNT_TOP=44,MOUNT_H=980;

function registeredFashionRoom(){
  const look=registeredLook(),isHair=fashionCategory==='Hair';
  const selected=isHair?(stylePick??look.hair):(clothingPreview??look.dress);
  const choices=isHair?fittingHairs:fittingDresses;
  const chosen=choices.some(([id])=>id===selected)?selected:(isHair?look.hair:look.dress);
  const dress=isHair?look.dress:chosen,hair=isHair?chosen:look.hair;
  const owned=isHair?chosen<=1||styleOwned(styleSets.Hair,chosen):ownsRegisteredDress(chosen);
  const price=isHair?400:(outfitCatalog[chosen]?.gold??1200),setHair=isHair&&!owned?SET_HAIRS[chosen]:null;
  const cards=choices.map(([id,name])=>fashionCard(name,id==='leaflight'?leaflightIcon('dress'):isHair?artPath('fit-icon-hair-'+id):(id==='base'?registeredLookPath('base',look.hair):artPath('fit-icon-'+id)),chosen===id,isHair?`previewRegisteredHair(${id})`:`previewRegisteredDress('${id}')`)).join('');
  const bonus=isHair?(chosen?styleSets.Hair.bonus:''):(!['base','grove'].includes(chosen)?'+'+WonderGear.fashionTraits.clothing+' Defense':'');
  return fashionShowcase({portrait:isHair&&screen==='fashion'?hairShotPath(dyeOn(dress),hair):registeredLookPath(dyeOn(dress),hair),alt:'Reina · '+choices.find(([id])=>id===chosen)[1],title:choices.find(([id])=>id===chosen)[1],bonus,owned,price,equipped:chosen===(isHair?look.hair:look.dress),action:`wearRegisteredLook('${dress}',${hair})`,cards,excl:setHair?'With the '+setHair.name:'',alt2:!isHair&&owned&&chosen in DYE_TONES&&screen==='fashion'&&Marks.isOpen('yard')?`<button class="fx-btn alt fx-dye" onclick="dyGown='${chosen}';dyesOpen(screen,'wear')">${denPlain}Dye</button>`:''});
}
function wearRegisteredLook(dress,hair){
  if(screen!=='fashion'||!fittingDresses.some(([id])=>id===dress)||!fittingHairs.some(([id])=>id===hair))return;
  const isHair=fashionCategory==='Hair';
  const owned=isHair?hair<=1||styleOwned(styleSets.Hair,hair):ownsRegisteredDress(dress);
  if(!isHair&&premiumLocked(dress)){premiumNote(dress);return}
  if(isHair&&!owned&&SET_HAIRS[hair]){toast('Comes with the '+SET_HAIRS[hair].name);return}
  const price=owned?0:isHair?400:(outfitCatalog[dress]?.gold??1200);
  if(S.gold<price){toast('Not enough gold');return;}
  S.gold-=price;
  S.reinaLayers={dress,hair};
  S.reinaFashion??={owned:0,equipped:0};
  if(isHair){
    S.atelier??={owned:[]};S.atelier.owned??=[];
    if(hair&&!S.atelier.owned.includes('hair'+hair))S.atelier.owned.push('hair'+hair);
    S.atelier.hair=hair;S.reinaFashion.equipped&=~1;
  }else{
    S.costumes??={owned:[],equipped:{}};S.costumes.owned??=[];S.costumes.equipped??={};
    const premium=!['base','grove'].includes(dress);
    if(premium&&!S.costumes.owned.includes(dress))S.costumes.owned.push(dress);
    S.costumes.equipped.reina=premium?dress:'';
    S.reinaFashion.equipped=premium?S.reinaFashion.equipped|2:S.reinaFashion.equipped&~2;
  }
  reinaPreview=S.reinaFashion.equipped;save();reinaAtelier();
}
function wingSkinPrice(id){
  if(!id||S.owned.includes(id)||S.reinaFashion?.wingSkin===id||S.reinaFashion?.wingSkins?.includes(id))return 0;
  return fashionWings.find(it=>it.id===id)?.cost??Math.floor(item(id).cost/2);
}
function reinaLookPrice(){
  const owned=(S.reinaFashion?.owned || 0) | (ownsOutfit('moonblossom')?2:0);
  return reinaPieces.reduce((sum,p)=>sum+((reinaPreview & p.bit) && !((S.reinaFashion?.equipped||0) & p.bit) && !(owned & p.bit) ? p.price : 0),wingSkinPrice(wingPreview));
}
function previewReina(mask){
  reinaPreview=mask & 7;
  reinaAtelier();
}
function wearReinaLook(){
  if(screen!=='fashion'&&!(screen==='citySkin'&&skinMode==='Appearance'))return;
  const price=reinaLookPrice();
  if(S.gold<price){toast('Not enough gold');return}
  S.gold-=price;
  const changedDress=Boolean((reinaPreview^(S.reinaFashion?.equipped||0))&2);
  const wingSkins=[...new Set([...(S.reinaFashion?.wingSkins||[]),S.reinaFashion?.wingSkin,wingPreview].filter(Boolean))];
  S.reinaFashion={wingSkins,wingSkin:wingPreview,owned:(S.reinaFashion?.owned || 0) | reinaPreview,equipped:reinaPreview};
  if(changedDress&&S.costumes?.equipped)S.costumes.equipped.reina=reinaPreview&2?'moonblossom':'';
  save();reinaAtelier();
}
function reinaAtelier(){
  const price=reinaLookPrice(), equipped=reinaPreview===(S.reinaFashion?.equipped || 0)&&wingPreview===(S.reinaFashion?.wingSkin||'');
  const inSkin=screen==='citySkin';
  if(!inSkin)nav();
  if(!inSkin&&['Avatar','Bubble'].includes(fashionCategory)){$('#main').innerHTML=decoRoom(fashionCategory);return}
  if(!inSkin&&['Dresses','Hair'].includes(fashionCategory)){
    const previous=document.querySelector('.fashion-showcase');
    const scroll=previous?.dataset?.category===fashionCategory?previous.querySelector('.fashion-cards').scrollTop:0;
    $('#main').innerHTML=registeredFashionRoom();
    const gallery=document.querySelector('.fashion-cards');if(gallery)gallery.scrollTop=scroll;
    return;
  }
  if(styleSets[fashionCategory]||fashionCategory==='Wings'||fashionCategory==='Mounts'||(!inSkin&&fashionCategory==='Dresses')){
    const previous=document.querySelector('.fashion-showcase');
    const scroll=previous?.dataset?.category===fashionCategory?previous.querySelector('.fashion-cards').scrollTop:0;
    $('#main').innerHTML=fashionCategory==='Mounts'?mountFittingRoom():fashionCategory==='Wings'?wingFittingRoom():styleSets[fashionCategory]?styleFittingRoom(styleSets[fashionCategory]):fittingRoom();
    const gallery=document.querySelector('.fashion-cards');
    if(gallery)gallery.scrollTop=scroll;
    return;
  }
  const traits=WonderGear.fashionTraits;
  const pieceBonus={1:'+'+traits.hair+' HP',2:'+'+traits.clothing+' Defense',4:'+'+traits.weapon+' Attack'};
  const wings=['',...ITEMS.filter(it=>it.type==='wings').map(it=>it.id)].map(id=>`<button aria-pressed="${wingPreview===id}" onclick="wingPreview='${id}';reinaAtelier()">${id?item(id).name:'Original'}${id?`<small>+${traits.wings} Shield HP · ${wingSkinPrice(id)?fmt(wingSkinPrice(id))+' gold':'Unlocked'}</small>`:''}</button>`).join('');
  const rows=reinaPieces.filter(p=>p.bit===({Accessories:1,Clothing:2,Weapons:4})[fashionCategory]).map(p=>{
    const picked=Boolean(reinaPreview & p.bit),owned=p.bit===2?ownsOutfit('moonblossom'):Boolean((S.reinaFashion?.owned || 0) & p.bit);
    return `<fieldset><legend>${p.slot}</legend><div><button aria-pressed="${!picked}" onclick="previewReina(${reinaPreview & ~p.bit})">${p.classic}</button><button aria-pressed="${picked}" onclick="previewReina(${reinaPreview | p.bit})">${p.name}<small>${pieceBonus[p.bit]} · ${owned?'Owned':fmt(p.price)+' gold'}</small></button></div></fieldset>`;
  }).join('');
  $('#main').innerHTML=`<section class="reina-atelier"><div class="atelier-portrait"><h1>Reina</h1><div class="fashion-model"> ${fashionCategory==='Wings'?`<span class="fashion-plumes">${wingArt(fashionWing(wingPreview))}</span>`:''}<img src="${reinaLookPath(false,reinaPreview)}" alt="Reina wearing the selected pieces"></div></div><div class="atelier-controls"><h2>${inSkin?(fashionCategory==='Wings'?'Wing appearance':'Weapon appearance'):'Fashion'}</h2>${inSkin?`<button onclick="switchSkin(skinTab,'Looks',skinVariant)">Back to ${skinPages[skinTab].name}</button>`:''}${fashionCategory==='Clothing'?'<button onclick="wardrobe(\'reina\')">Shared outfits</button>':''}${fashionCategory==='Wings'?'<fieldset><legend>Wing appearance</legend><div class="wing-choices">'+wings+'</div></fieldset>':rows}<div class="atelier-actions"><button class="primary" ${equipped||price>S.gold?'disabled':''} onclick="wearReinaLook()">${equipped?'Equipped':price?'Buy &amp; equip · '+fmt(price)+' gold':'Equip'}</button></div>${price>S.gold?'<small>Not enough gold</small>':''}</div></section>`;
}
const fashionSeasons = [
  {hero:'paladin', tier:5}, {hero:'mage', tier:4},
  {hero:'healer', tier:2}, {hero:'rogue', tier:6}
];
const fashionBowPrice = 1200;
function activeFashionSale(now=Date.now()){
  const start = Date.UTC(2026,10,14), duration = 4*86400000;
  const period = Math.floor((now-start)/duration);
  return {...fashionSeasons[((period%4)+4)%4], end:start+(period+1)*duration};
}
let fashionTimer;
function fashionSale(){
  clearTimeout(fashionTimer);
  const sale=activeFashionSale(), item=partyWardrobe[sale.hero];
  const rank=S.fashionBows?.[item.id] || 0;
  const hours=Math.ceil((sale.end-Date.now())/3600000);
  modal(`<section class="fashion-sale"><h2>${item.outfit} Collection</h2><small>Fashion Sale · ${Math.floor(hours/24)}d ${hours%24}h</small><div class="fashion-offers"><article>${dressedHero(sale.hero,item.id,item.outfit)}<h3>${item.outfit} Outfit</h3><button onclick="wardrobe('${sale.hero}','${item.id}')">Try on</button></article><article><img src="${artPath('gear-bow-t'+sale.tier)}" alt="${item.outfit} bow"><h3>${item.outfit} Bow</h3><span>Rank ${rank} → ${rank+1} · +20 ATK</span><button ${S.gold<fashionBowPrice?'disabled':''} onclick="buyFashionBow('${item.id}')">${rank?'Upgrade':'Unlock'} · ${fmt(fashionBowPrice)} gold</button></article></div></section>`);
  fashionTimer=setTimeout(()=>{if($('#modal').open && document.querySelector('.fashion-sale')) fashionSale()},Math.min(3600000,sale.end-Date.now()+10));
}
function buyFashionBow(id){
  if(id!==partyWardrobe[activeFashionSale().hero].id){fashionSale();return}
  if(S.gold<fashionBowPrice)return;
  const bows=S.fashionBows??={};
  bows[id]=(bows[id]||0)+1;
  S.gold-=fashionBowPrice;
  save();home();fashionSale();
}
let cityExpanded=true;
// The dock is our own (2026-12-26, owner: "the icons at the very bottom stand as in the other game, not like that"): two open wings and the hero's portrait ring in the middle. Left wing = who is with her, right wing = what she has.
// Locked systems leave their wing (homeHideLocked); the ring stays in the middle.
/* the middle of the wings is the Upgrade Hall with our winged emerald; the hero's face stands only once, in the plate top left (user 2026-12-26) */
function homeDock(){const g=cityGroups[2],put=l=>l.map(k=>cityIcon(g.find(i=>i[0]===k))).join('');
 return `<div class="city-dock wdock" style="--wtip:url('${artPath('dock-tip-plain')}');--wband:url('${artPath('dock-band-plain')}')"><div class="wd-side l">${put(['pet','companion','skin'])}</div><button class="city-icon wd-hero" onclick="go('powerHall')" aria-label="Upgrade Hall"><span class="city-glyph"><img class="wd-face" src="${artPath('dock-heart')}" alt=""><img class="wd-ring" src="${artPath('dock-ring')}" alt=""></span><span class="city-caption">Upgrade</span></button><div class="wd-side r">${put(['bag','fashion','forge'])}</div></div>`}
const cityGroups=[
 [['top-up','Top-up','topup'],['first','First Top-up','firstPack'],['mrpet','Mythic Pets','mrPets'],['season','Holiday Shop','season'],['edition','Limited','editions'],['shop','Market','shop'],['benefits','Blessings','blessings'],['summon','Summon','citySummon'],['hunt','Gear Hunt','huntHall'],['fest','Top-up Fest','festTop'],['treasure','Treasure Hunt','treasure'],['race','Sky Sprint','levelRace'],['skypass','Sky Pass','skyPass'],['rally','Sky Rally','skyRally']],
 // No duplicates (user 2026-12-07): Master of Gear opened the same Forge page as Reinforce; Rush Rank the same room as the Ranking
 // Rush card top right; DailyGift the Quest Journal of the Quest Board. Couple (= Two Wings) left the drawer.
 // User (same day): Guild lives in the drawer (with its "!"), Fashion took its promo place (and left the drawer).
 // 'Discord' promo removed (QA 2026-12-03): a brand name with no screen behind it.
// Promotions: only events with a working screen (user: "too messy"). ValuePass, GoldPass, SuperPack, DreamPass,
 // FestEvent, SpendRank and Chain Buy had nothing behind them; Rush Rank only repeated the Rank button. Bring an icon
 // back here when its screen exists.
 [['siege','Pet Siege','siege'],['vow','Two Wings','vow'],['elite','Crown Boutique','sale'],['snow','Wishwell','wishwell']],
 [['character','Character','character'],['bag','Bag','cityBag'],['pet','Pet','cityPet'],['companion','Companion','cityCompanion'],['skin','Skin','citySkin'],['forge','Forge','cityForge'],['fashion','Fashion','fashion']]
];
// Drawer items with no screen yet are left out (QA 2026-12-03); add them back with their screen:
// ['upgrade','Advance'],['isle','Otherworld'],['challenge','Fane'],['gems','Element'],['gacha','BonusCard']
const cityDrawerItems=[
 ['clan','Guild','cityGuild'],['summon','Synthesize','citySynth'],['rank','Rankings','rankings'],
 ['pass','Gallery','petGallery'],['cards','Cards','album'],['treasure','Titles','titles'],['reinforce','Assist','petAssist'],['pact','Friendship','pact'],['isle','Expedition','isleArena'],['schedule','Schedule','schedule'],['guide','Guide','guide'],['tips','Tips','tips']
];
// More stands in the right column, its menu opens right beside it (2026-12-26, owner's drawing: More and Expedition change places). Placed from the button itself; a tap anywhere else closes it.
function drawerPlace(){const p=$('#city-drawer'),b=$('#city-drawer-toggle'),h=$('.city-hud');if(!p?.getBoundingClientRect||!b?.getBoundingClientRect||!h?.getBoundingClientRect||p.hidden)return;
 const H=h.getBoundingClientRect(),B=b.getBoundingClientRect(),w=Math.min(520,B.left-H.left-14);p.style.width=w+'px';p.style.left=(B.left-H.left-8-w)+'px';
 const t=Math.max(66,Math.min(B.top-H.top-22,H.height-p.offsetHeight-120));p.style.top=t+'px';p.style.setProperty('--py',(B.top-H.top+B.height/2-t)+'px')}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{const p=document.getElementById('city-drawer');if(p&&!p.hidden&&screen==='home'&&!e.target.closest?.('#city-drawer,#city-drawer-toggle,dialog'))toggleCityDrawer()},true);
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('resize',()=>drawerPlace());
function toggleCityDrawer(){
 returnToDrawer=false;
 const panel=$('#city-drawer'),toggle=$('#city-drawer-toggle');
 panel.hidden=!panel.hidden;
 toggle.setAttribute('aria-expanded',String(!panel.hidden));
 if(!panel.hidden){
  drawerPlace();cityExpanded=false;
  $('.city-hud').dataset.expanded='false';
  const fold=$('.city-fold');
  fold.setAttribute('aria-expanded','false');fold.setAttribute('aria-label','Show events');
 }
}
// The left side of home in two groups (2026-12-31, user: "what is sold stands at the very top ... what does not happen every day need not stand there all the time"): what is sold, then what is played.
// Two Wings shows on its day and the day before, Sky Rally and the evening Gathering from an hour before, Pet Siege while something is left to do there today; the rest of the time they wait in More.
const HOME_SALE=['top-up','first','season','edition','shop','elite','mrpet','skypass','fest'],HOME_PLAY=['gacha','benefits','summon','hunt','treasure','snow','siege','vow','rally','gather','race'],HOME_SOON=36e5;
function homeRests(icon,now=Date.now()){try{switch(icon){
 case 'vow':return !Vow.open(now)&&Vow.day(Vow.next(now))-Vow.day(now)>1;
 case 'rally':{const a=SkyRally.live(now);return !a&&!((SkyRally.next(now)?.start??Infinity)-now<=HOME_SOON)}
 case 'gather':return !Gathering.live(now)&&Gathering.next(now).start-now>HOME_SOON;
 case 'siege':{const x=Marks.siege();return !(x.quest||x.point||x.at)}
}}catch{}return false}
function homeEvent(icon){return icon==='gacha'?homeGacha():icon==='gather'?(typeof gatherHomeIcon==='function'?gatherHomeIcon():''):cityIcon(cityGroups[0].concat(cityGroups[1]).find(i=>i[0]===icon),'left-')}
let returnToDrawer=false;
// Hero select opened from the home drawer: its back button returns home (from the title screen it returns to the title).
var heroesBack='';
function returnToMenu(){
 const dialog=$('#modal');
 if(dialog.open)dialog.close();
 if(screen==='cards'&&cardsBack){const b=cardsBack;cardsBack='';go(b);return}
 go('home');
}
function cityDrawerAction(index){
 returnToDrawer=true;
 const [,label,target]=cityDrawerItems[index];
 heroesBack=target==='heroes'?'home':'';
 if(target==='tips'&&typeof tutRestart==='function'){returnToDrawer=false;tutRestart();return}
 if(target==='petGallery'||target==='petAssist'){go('cityPet');petTab(target==='petGallery'?'Gallery':'Assist');return}
 if(target){go(target);return}
 modal('<h2>'+label+'</h2><p>This section is in development.</p>');
}
function cityDrawerMarkup(){
 return '<nav class="city-drawer" id="city-drawer" aria-label="More activities" hidden>'+cityDrawerItems.map(([icon,label,target],i)=>'<button class="city-icon" data-go="'+(target||'')+'" onclick="cityDrawerAction('+i+')"><span class="city-glyph"><img'+(icon==='heroes'?' class="drawer-face" src="'+(reinaFaceUrl()||homeArt('reina-avatar')):' src="'+homeArt('drawer-'+icon))+'" alt=""></span>'+(!['summon','treasure'].includes(icon)&&cityDue(icon)?'<i class="city-notice" aria-hidden="true">!</i>':'')+'<span class="city-caption">'+label+'</span></button>').join('')+HOME_PLAY.filter(k=>homeRests(k)).map(homeEvent).join('')+'</nav>';
}
function cityAction(target,label){
 if(target==='sale')go('eliteSale');
 else if(target==='ride')toggleMount();
 else if(target==='collection')chooseSectionPage('collection');
 else if(target)go(target);
 else modal('<h2>'+esc(label)+'</h2><p>This activity is not available yet.</p>');
}
const cityArtVersion = document.querySelector('meta[name="wonder-release"]')?.content;
// A red "!" only when there is really something to take or upgrade there (user: "icons must be clean; the mark only
// shows when there is something to upgrade"). Icons without a working screen never carry it.
// Star Rites on the home screen (user: "the gacha must be shown on the main screen"): a big card with the running
// rite's wings, its name, time left and a "Free pull" badge when today's free pull is unused.
// Columns of the home left grid (2026-12-18, user: "even rows, no lonely icon below"): full rows where the count allows, never more than 4.
function homeCols(n){if(n<=4)return Math.max(1,n);let st=null;try{st=document.querySelector('#stage')}catch{}const tall=!st||!st.clientWidth||st.clientHeight/st.clientWidth>=1.3;
 // Tall screens: three columns down the left side (2026-12-21, user: four columns ran onto the wings), up to 6 rows.
 if(tall&&Math.ceil(n/3)<=6)return 3;const R=tall?5:4;for(const c of [3,4])if(n%c===0&&n/c<=R)return c;return Math.min(4,Math.ceil(n/R))}
if(typeof window.addEventListener==='function')window.addEventListener('resize',()=>homeLeftFit());
// Left icons: three columns whenever they fit above the pets and Garden, else the old 3-4 column rule (2026-12-21, user saw four columns
// on her iPad: the tall-stage ratio test missed a stage that is only a little taller than wide). Measured after every home render.
function homeLeftFit(){try{
 const e=document.querySelector('.city-left-events');if(!e)return;
 const icons=[...e.querySelectorAll('.city-icon')].filter(x=>x.offsetParent),n=icons.length;if(n<=4)return;
 const set=c=>{e.style.setProperty('--cols',c);e.classList.toggle('cols3',c===3)};
 const pets=[...document.querySelectorAll('.city-pet')].map(p=>p.getBoundingClientRect()).filter(r=>r.width),g=document.querySelector('.city-garden'),gTop=g?g.getBoundingClientRect().top:1e9;
 // right under the power plate; on a phone clear of her wings and of the pet, too (nothing ever lies on a hero)
 const hud=e.closest('.city-hud'),HR=hud.getBoundingClientRect();e.style.removeProperty('top');
 {const pb=Math.max(...['.city-status','.city-svip','[onclick*="patron"]'].map(q=>{const x=hud.querySelector(q),r=x?.getBoundingClientRect();return r&&r.width&&(q==='.city-status'||r.left<HR.left+HR.width*.5&&HR.width<=560)?Math.max(r.bottom,...(q==='.city-status'?[]:[...x.querySelectorAll('*')].map(c=>c.getBoundingClientRect().bottom))):0})),t=pb-HR.top+(HR.width<=560?9:4);if(pb&&t<e.getBoundingClientRect().top-HR.top)e.style.setProperty('top',t+'px','important')}
 const B=Math.min(HR.height*.2,HR.width*.4),y0=HR.top+Math.max(HR.height*.655,HR.height*.72),free=HR.width>560?null:[[HR.left+HR.width*.6-B*.3,y0-B*1.4],[HR.left+HR.width*.22,HR.top+HR.height*.65]];
 const hits=()=>icons.some(x=>{const r=x.getBoundingClientRect();if(!r.width)return false;if(r.bottom>gTop-4)return true;if(free&&free.some(([l,t])=>r.right>l&&r.bottom+14>t))return true;
  return pets.some(p=>{const sx=p.width*.14,sy=p.height*.1;return r.left<p.right-sx&&r.right>p.left+sx&&r.bottom>p.top+sy&&r.top<p.bottom-sy})});
 // Pictures as big as the room allows (2026-12-30, user: "the icons on the left are tiny"): three columns, every row only as high as what is in it; measured once at 36 px, the rest is arithmetic (one layout of home costs a lot).
 for(const k of ['--hglyph','--hcap','width','max-width'])e.style.removeProperty(k);e.classList.remove('lf-big','lf-nb','lf-s1','lf-s2','lf-s3');
 // Close together and in proportion to the screen (2026-12-31, user: "move all icons closer to each other; on the phone they are as big as on the iPad"): the caption goes with the picture, a column is just as wide as its longest caption.
 {const W=e.closest('#stage')?.clientWidth||800,phone=W<=560,cap=phone?Math.round(W*.087):Math.min(54,Math.round(W*.064)),low=phone?24:34,rows=Math.ceil(n/3);
  if(rows<=8){set(3);e.classList.add('lf-big');e.classList.toggle('lf-row',n%3>0);const size=g=>{e.style.setProperty('--hglyph',g+'px');e.style.setProperty('--hcap',Math.max(phone?(innerHeight<740?9.6:10.4):11.4,Math.min(14.2,g*.27)).toFixed(1)+'px')};size(cap);
   const words=[...e.querySelectorAll('.city-caption,small.city-time')].filter(x=>x.offsetParent);
   for(let g=cap,k=0,nb=0;k<12;k++){if(g<low){if(nb)break;nb=1;e.classList.add('lf-nb');g=cap}size(g);const r=document.createRange();let w=g+6;for(const x of words){r.selectNodeContents(x);w=Math.max(w,r.getBoundingClientRect().width+(x.matches('.city-caption')?(phone?13:19):3))}
    e.style.setProperty('max-width','none','important');e.style.setProperty('width',Math.ceil(w*3)+'px','important');if(!hits())return;
    const last=Math.max(...icons.map(x=>x.getBoundingClientRect().bottom));g-=Math.max(2,Math.floor((last-gTop+4)/rows/1.35))}
   if(phone)return;e.classList.remove('lf-big','lf-nb');for(const k of ['--hglyph','--hcap','width','max-width'])e.style.removeProperty(k)}}
 // three columns first (big, normal, small, smallest pictures), then four; a short last row starts at the left (2026-12-21, user circled
 // four columns with Wishwell alone on the pet)
 const S4=['','lf-s1','lf-s2','lf-s3'],clr=()=>e.classList.remove(...S4.filter(Boolean));
 for(const c of [3,4]){if(Math.ceil(n/c)>7)continue;for(const k of S4){set(c);clr();if(k)e.classList.add(k);if(!hits())return}}
 set(4);clr();e.classList.add('lf-s3');
}catch{}}
function homeGacha(){if(typeof Rites==='undefined')return '';try{const r=Rites.rite(Rites.period());
 // Star Rites as a home icon like the others (2026-12-18, user: the square card was "limp, not noticeable"): painted altar left-rites and the red dot for a free pull (the time left is in the room).
 return `<button class="city-icon city-rites" onclick="go('rites')" aria-label="Star Rites: ${esc(r.name)}"><span class="city-glyph"><img src="${homeArt('left-rites')}" alt="">${cityDue('gacha')?'<i class="city-notice" aria-hidden="true">!</i>':''}</span><span class="city-caption">Star Rites</span></button>`}catch{return ''}}
function cityDue(icon){try{switch(icon){
 case 'benefits':{const v=Blessings.state(S);return Blessings.ready(S)||Blessings.levelGiftDue(S)||Blessings.milestones.some(([at])=>v.n>=at&&!v.got.includes(at))}
 case 'gacha':return Rites.freeReady(S)||Rites.picksOpen(S)>0;
 case 'fest':return Topup.festDue(S);
 case 'bag':return typeof gearBetter==='function'&&gearBetter()>0;
 case 'rush':return typeof RankRush!=='undefined'&&(RankRush.due(S)||RankRush.canUse(S));
 case 'hunt':return typeof HuntHall!=='undefined'&&HuntHall.due(S);
 case 'skypass':return typeof SkyPass!=='undefined'&&SkyPass.due(S);
 case 'rally':return typeof SkyRally!=='undefined'&&SkyRally.due(S);
 case 'shop':return typeof Store!=='undefined'&&Store.due(S);
 case 'cards':return typeof Album!=='undefined'&&Album.due(S);
 case 'treasure':return Treasure.due(S);
 case 'race':return typeof LevelRace!=='undefined'&&LevelRace.due(S);
 case 'goldpass':return Patron.due(S);
 case 'snow':{const v=Wishwell.state(S);return Wishwell.due(S)>0||Wishwell.tasks.some(t=>!v.done.includes(t.id)&&Wishwell.progress(S,t)>=t.goal)}
 case 'clan':{const g=WonderGear.guildState(S);return !!g&&(!g.signed||typeof Gathering!=='undefined'&&Gathering.due(S))}
 case 'summon':return WonderGear.bagCount(S,'wish')>0||(WonderGear.summonState(S).orbs||0)>0||!!WonderGear.featDue?.(S);
 case 'rewards':return homeClaims().length>0;
 case 'rewards-old':{const A=WonderAdventure,a=A.state(S),d=A.dailyForge(S);return A.quests.some(q=>!a.claimed.includes(q.id)&&A.progress(S,q)>=q.target)||d.wins>d.claimed||Math.floor((S.dungeonWins||0)/3)>a.contracts}
 case 'upgrade':{const eq=WonderGear.state(S),m=eq.materials||{};return Object.values(eq.equipped).some(uid=>{const e=eq.items.find(x=>x.uid===uid),c=e&&WonderGear.cost(e,'enhance');return c&&S.gold>=c.gold&&(m.stone||0)>=c.stone})}
 default:return false}}catch{return false}}
// The two round tools above the Quest Board (user photos of the reference, 2026-11-27): Claim lists every reward that
// is waiting right now and jumps there; Power Up lists the ways to grow stronger (red dot where something can be done
// now) and a big Guardian Hunt button. Light pop-over cards above the icons.
function homeTry(f){try{return !!f()}catch{return false}}
function homeClaims(){
 const A=globalThis.WonderAdventure,list=[
  ['Daily Blessings',"go('blessings')",()=>cityDue('benefits')],
  ['Wayfarer Quests',"go('cityTrail')",()=>Trail.ready(S)>0],
  ['Quest Journal',"go('quests')",()=>{const a=A.state(S),d=A.dailyForge(S);return A.quests.some(q=>!a.claimed.includes(q.id)&&A.progress(S,q)>=q.target)||d.wins>d.claimed||Math.floor((S.dungeonWins||0)/3)>a.contracts}],
  ['Challenge rewards',"go('cityExplore')",()=>{const d=Challenge.due(S);return d.idle||d.pass||d.obj||d.task}],
  ['Boss Roulette',"openBossWheel()",()=>{const W=A,a=W.wheelToday(S),k=W.bossKills(S);return a.pending>0&&W.spinPool(S).length>0||W.WHEEL_STEPS.some((n,i)=>k>=n&&!a.wheelGot.includes(i)&&W.stepOpen(S,i))}],
  ['Wishwell',"go('wishwell')",()=>cityDue('snow')],
  ['Star Rites free pull',"go('rites')",()=>cityDue('gacha')],
  ['Mail',"socialOpen('Mail')",()=>socialDue().mail>0],
  ['Guild sign-in',"go('cityGuild')",()=>cityDue('clan')],
  ['Titles',"openTitles('home')",()=>titleDue()],
  ['Sky Garden',"go('garden')",()=>Garden.due(S)],
  ['Moonbloom ripe',"moonbloomOpen('home')",()=>typeof Moonbloom!=='undefined'&&Moonbloom.ripe(S)>0],
  ['Skyship crew back',"skyshipOpen('home')",()=>typeof Skyship!=='undefined'&&Skyship.back(S)>0],
  ['Comet star (free)',"atlasOpen('home')",()=>typeof Atlas!=='undefined'&&!!Atlas.comet(S)],
 ];
 return list.filter(([,,f])=>homeTry(f));
}
function homePowers(){
 const r=WonderGear;
 return [
  ['Resource Realms',"realmFrom='home';go('realms')",()=>Realms.list.some(r=>!r.gear&&Realms.left(S,r.id)>0)],
  ['Enhance Equipment',"forgeGo('Forge','Enhance')",()=>cityDue('upgrade')],
  ['Gear Crafting',"go('cityCraft')",()=>false],
  ['Set Forge',"forgeGo('Set','Aurora Set')",()=>typeof Forge!=='undefined'&&WonderGear.slots.some(x=>!Forge.setWhy(S,x.id,Forge.level(S,x.id)<4?Forge.level(S,x.id):3))],
  ['Awaken',"forgeGo('Awaken','Awaken')",()=>typeof Forge!=='undefined'&&WonderGear.slots.some(x=>!Forge.awakenWhy(S,x.id))],
  ['Star Talents',"go('citySkill')",()=>Talents.left(S)>0],
  ['Pet Feeding',"go('cityPet')",()=>false],
  ['Wings',"wingRoomOpen('up','home')",()=>typeof WingRoom!=='undefined'&&WingRoom.due(S)],
  ['Starforge',"soulRoomOpen('up','home')",()=>typeof SoulRoom!=='undefined'&&SoulRoom.due(S)],
  ['Hallowed Weapon',"holyRoomOpen('up','home')",()=>typeof HolyRoom!=='undefined'&&HolyRoom.due(S)],
  ['Pawlight',"auraRoomOpen('up','home')",()=>typeof AuraRoom!=='undefined'&&AuraRoom.due(S)],
  ['Starform',"starRoomOpen('home')",()=>typeof StarForm!=='undefined'&&StarForm.due(S)],   ['Zephyr Choir',"zephyrOpen('home')",()=>typeof Zephyr!=='undefined'&&Zephyr.due(S)],
  ['Skyship Voyage',"skyshipOpen('home')",()=>typeof Skyship!=='undefined'&&Skyship.due(S)],
  ['Rainbow Bridge',"rainbowOpen('home')",()=>typeof Rainbow!=='undefined'&&Rainbow.due(S,rbwPower())],
  ['Moonbloom Terrace',"moonbloomOpen('home')",()=>typeof Moonbloom!=='undefined'&&Moonbloom.due(S)],
  ['Celestial Atlas',"atlasOpen('home')",()=>typeof Atlas!=='undefined'&&Atlas.due(S)],
  ['Wonder Bloom',"vineRoomOpen('home')",()=>typeof Lumenvine!=='undefined'&&Lumenvine.due(S)],
  ['Starlit Loom',"loomOpen('home')",()=>typeof Loom!=='undefined'&&Loom.due(S)],
  ['Starmask',"starmaskOpen('home')",()=>typeof Starmask!=='undefined'&&Starmask.due(S)],
  ['Sunring',"radRoomOpen('up','home')",()=>typeof RadRoom!=='undefined'&&RadRoom.due(S)],
  ['Spirit Dragon',"dragonRoomOpen('up','home')",()=>typeof DragonRoom!=='undefined'&&DragonRoom.due(S)],
  ['Aegis',"aegisRoomOpen('up','home')",()=>typeof AegisRoom!=='undefined'&&AegisRoom.due(S)],
  ...(typeof ASCENT!=='undefined'?ASCENT.all().map(c=>[c.name,c.id+"RoomOpen('up','home')",()=>c.due(S)]):[]),
  ['Wing Ascension',"wingUpOpen()",()=>typeof WingUp!=='undefined'&&WingUp.due(S)],
  ['Rank Advance',"advanceOpen('home')",()=>typeof Advance!=='undefined'&&advDue()],
  ['Dreamlight',"mindOpen('home')",()=>typeof Mind!=='undefined'&&Mind.due(S)],
  ['Relics',"relicsOpen('home')",()=>typeof Relics!=='undefined'&&Relics.due(S)],
  ['Starlight Grace',"graceOpen('home')",()=>typeof Grace!=='undefined'&&Grace.due(S)],
  ['Ancient Titans',"titanOpen('shrine','home')",()=>typeof Titans!=='undefined'&&Titans.due(S,WonderProgress.level(S.xp))],
  ['Pet Evolution',"petOpen('Evolve',PetEvo.first(S))",()=>typeof PetEvo!=='undefined'&&PetEvo.due(S)],
  ['Devour Spare Gear',"go('cityDevour')",()=>r.devourable(S).length>0],
  ['Guild Academy',"go('cityGuild')",()=>false],
  ['Upgrade Frame',"fashionOpen('Avatar')",()=>false],
  ['Upgrade Bubble',"fashionOpen('Bubble')",()=>false],
  ['Companions',"go('cityCompanion')",()=>false],
 ].map(([n,a,f])=>[n,a,homeTry(f)]);
}
function homeMenu(kind,btn){
 const old=document.querySelector('.hm-pop');if(old){const same=old.dataset.kind===kind;old.remove();if(same)return}
 const rows=kind==='claim'?homeClaims().map(([n,a])=>[n,a,true]):homePowers();
 const el=document.createElement('div');el.className='hm-pop';el.dataset.kind=kind;
 el.innerHTML=`<b class="hm-head">${kind==='claim'?'Claim':'Power Up'}</b><div class="hm-list">${rows.length?rows.map(([n,a,dot])=>`<button class="hm-row" onclick="document.querySelector('.hm-pop')?.remove();${a.replace(/"/g,'&quot;')}">${denPlain}${n}${dot&&kind!=='claim'?'<i></i>':''}</button>`).join(''):'<p class="hm-none">Nothing to claim right now.</p>'}</div>${kind==='power'?`<button class="hm-boss" onclick="document.querySelector('.hm-pop')?.remove();go('dungeons')">${denPlain}<span>Guardian Hunt</span><img src="${artPath('guardian-t21')}" alt=""></button>`:''}`;
 (btn.closest('.city-hud')||document.body).append(el);
 if(typeof unlockChips==='function')unlockChips();
 const r=btn.getBoundingClientRect(),h=el.parentElement.getBoundingClientRect();el.style.left=Math.max(4,Math.min(h.width-el.offsetWidth-4,r.left-h.left+r.width/2-el.offsetWidth/2))+'px';el.style.top=Math.max(4,r.top-h.top-el.offsetHeight-8)+'px';
 setTimeout(()=>document.addEventListener('pointerdown',function off(e){if(!el.contains(e.target)&&!btn.contains(e.target)){el.remove();document.removeEventListener('pointerdown',off,true)}},true),0);
}
// Crown Boutique as a plain promo icon beside Two Wings (user 2026-12-07: the big card was "colourful like a newspaper"):
// painted icon + caption + time-left chip like Two Wings; opens the sale on its first tab.
function eliteLeftLabel(){try{const ms=Math.max(0,WonderGear.supremeSale().end-Date.now()),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d?d+'d '+h+'h':h+'h '+Math.floor(ms%36e5/6e4)+'m'}catch{return ''}}
// Home captions stay one short line (2026-12-18, one look for every home icon); the full name stays in aria-label.
// Every door of the home screen has one painted picture of one family (2026-12-31, the owner's own sheet: gold, amethyst, feathers, one clear thing each, the name on a small ribbon). Old art id -> hi-<name>; whoever shows a door (home, More,
// dock, the fight's Menu, running events) asks homeArt.
const HOME_ART={"left-top-up":"hi-topup","left-shop":"hi-shop","left-benefits":"hi-blessings","left-summon":"hi-summon","left-hunt":"hi-hunt","left-fest":"hi-fest","left-treasure":"hi-treasure","left-race":"hi-sprint","skypass-chest":"hi-pass","left-rally":"hi-rally","left-siege":"hi-siege","left-vow":"hi-wings","left-elite":"hi-boutique","left-snow":"hi-wishwell","left-rites":"hi-rites","familiar-64u":"hi-mythic","mount-icon-drake-prism":"hi-limited","garden-icon":"hi-garden","drawer-yard":"hi-home","left-explore":"hi-challenge","drawer-more":"hi-more","fishing-crowned-goldfish":"hi-fishing","comp-minigames-icon":"hi-games","cloud-war-citadel":"hi-war","wing-menu-daily":"hi-daily","wing-menu-gameplay":"hi-gameplay","wing-menu-bounty":"hi-bounty","wing-menu-hunting":"hi-hunting","tool-rewards":"hi-claim","tool-auto":"hi-auto","tool-mount":"hi-mount","parade-shiptall":"hi-parade","drawer-clan":"hi-m-guild","drawer-summon":"hi-m-synth","drawer-rank":"hi-m-rank","drawer-pass":"hi-m-gallery","drawer-cards":"hi-m-cards","drawer-treasure":"hi-m-titles","drawer-reinforce":"hi-m-assist","drawer-pact":"hi-m-pact","drawer-isle":"hi-m-isle","drawer-schedule":"hi-m-schedule","drawer-guide":"hi-m-guide","drawer-tips":"hi-m-tips","hud-pet":"hi-pet","hud-companion":"hi-companion","hud-skin":"hi-skin","hud-bag":"hi-bag","hud-fashion":"hi-fashion","hud-forge":"hi-forge"};
function homeArt(id){return artPath(HOME_ART[id]||id)}
const HOME_SHORT={'Holiday Shop':'Holiday','Top-up Fest':'Fest','Treasure Hunt':'Treasure','Crown Boutique':'Boutique','Pet Siege':'Siege','Sky Pass':'Pass','Sky Rally':'Rally','Isle Expedition':'Expedition','Mythic Pets':'Mythic','Sky Sprint':'Sprint'};
function homeCap(l){return HOME_SHORT[l]||l}
function cityIcon([icon,label,target=''], artPrefix='hud-'){
 if(icon==='more')return '<button class="city-icon city-more" id="city-drawer-toggle" aria-label="More" aria-controls="city-drawer" aria-expanded="false" onclick="toggleCityDrawer()"><span class="city-glyph"><img class="city-four" src="'+homeArt('drawer-more')+'" alt=""></span><span class="city-caption">More</span></button>';
 if(icon==='race'&&(typeof LevelRace==='undefined'||!LevelRace.active(S)&&!LevelRace.due(S)))return '';
 if(icon==='first'){if(typeof Topup==='undefined'||!Topup.firstOpen(S))return '';return `<button class="city-icon city-first" onclick="firstPackShow()" aria-label="${label}"><span class="city-glyph"><img src="${artPath('hi-starter')}" alt=""></span><span class="city-caption">${['Starter','Mount Pack','Elf Pack'][Topup.firstStage(S)]}</span></button>`}
 if(icon==='edition'){if(typeof Editions==='undefined')return '';const c=Editions.current();if(!c||!Editions.open(S,c))return '';const l=Editions.free(S,c),all=c.items.length*Editions.tiers.length;return `<button class="city-icon city-edition" onclick="editionsOpen('home')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt('mount-icon-drake-prism')}" alt="">${cityDue('edition')?'<i class="city-notice" aria-hidden="true">!</i>':''}</span><span class="city-caption">${homeCap(label)}</span><small class="city-time">${l}/${all} left</small></button>`}
 if(icon==='season'){if(typeof Season==='undefined')return '';const e=Season.current()||(typeof Holiday==='undefined'?null:Holiday.event(Holiday.running()[0]));if(!e)return '';return `<button class="city-icon city-season" onclick="seasonOpen('home')" aria-label="${label}"><span class="city-glyph"><img src="${artPath('hi-day-'+e.id)}" alt="">${cityDue('season')?'<i class="city-notice" aria-hidden="true">!</i>':''}</span><span class="city-caption">${homeCap(label)}</span></button>`}
 if(icon==='skypass'){if(typeof SkyPass==='undefined'||!SkyPass.open()&&!SkyPass.due(S))return '';const n=Date.now(),ms=SkyPass.ends(n)-n,h=Math.floor(ms/36e5);return `<button class="city-icon city-vow city-skypass" onclick="skyPassOpen('pass','home')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt('skypass-chest')}" alt="">${cityDue('skypass')?'<i class="city-notice" aria-hidden="true">!</i>':''}</span><span class="city-caption">${homeCap(label)}</span><small class="city-time">${h>=24?Math.floor(h/24)+'d '+h%24+'h':h+'h '+Math.floor(ms%36e5/6e4)+'m'}</small></button>`}
 if(icon==='rally'){if(typeof SkyRally==='undefined')return '';try{if(rallySettle().length)setTimeout(rallyNewsShow,400)}catch{}return `<button class="city-icon city-vow city-rally" onclick="go('skyRally')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt('left-rally')}" alt="">${cityDue('rally')?'<i class="city-notice" aria-hidden="true">!</i>':''}</span><span class="city-caption">${homeCap(label)}</span><small class="city-time">${rallyHomeTime()}</small></button>`}
 if(icon==='mrpet'){if(typeof MrPets==='undefined'||!MrPets.win().open)return '';return `<button class="city-icon city-mrpet" onclick="mrPetsOpen('','home')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt('familiar-64u')}" alt=""></span><span class="city-caption">${homeCap(label)}</span></button>`}
 const notice=cityDue(icon)?'<i class="city-notice" aria-hidden="true">!</i>':'';
 if(icon==='vow')return `<button class="city-icon city-vow" onclick="cityAction('${target}','${label}')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt('left-vow')}" alt=""></span><span class="city-caption">${homeCap(label)}</span><small class="city-time">${typeof vowLeftLabel==='function'?(Vow.open()?'':'in ')+vowLeftLabel():''}</small></button>`;
 if(icon==='elite')return `<button class="city-icon city-vow city-elite-ico" onclick="elitePiece='outfit';cityAction('${target}','${label}')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt('left-elite')}" alt=""></span><span class="city-caption">${homeCap(label)}</span><small class="city-time">${eliteLeftLabel()}</small></button>`;
 return `<button class="city-icon" onclick="cityAction('${target}','${label}')" aria-label="${label}"><span class="city-glyph"><img src="${homeArt(icon==='cloud-war-citadel'?icon:artPrefix+icon)}${cityArtVersion?'?v='+cityArtVersion:''}" alt="">${notice}</span><span class="city-caption">${homeCap(label)}</span></button>`;
}
function foldCityMenu(button){
 const drawer=$('#city-drawer');if(drawer&&!drawer.hidden)toggleCityDrawer();
 cityExpanded=!cityExpanded;
 const hud=button.closest('.city-hud');
 hud.dataset.expanded=String(cityExpanded);
 button.setAttribute('aria-expanded',String(cityExpanded));
 button.setAttribute('aria-label',cityExpanded?'Hide events':'Show events');
}
function cityTool(icon,label,action){
 const on=icon==='auto'?(typeof autoFightOn==='function'&&autoFightOn()):icon==='mount'?!!currentMount():null;
 return `<button class="city-tool${on===null?'':' tool-'+icon+(on?' on':'')}" aria-label="${label}" title="${label}"${on===null?'':` aria-pressed="${on}"`} onclick="${action.replace(/"/g,'&quot;')}"><img src="${homeArt((['rewards','upgrade','auto','mount'].includes(icon)?'tool-':'hud-')+icon)}" alt="">${on===null?'':`<small class="tool-cap">${icon==='auto'?'Auto':'Mount'}</small>`}${icon!=='upgrade'&&cityDue(label.toLowerCase())?'<i class="city-notice" aria-hidden="true">!</i>':''}</button>`;
}
// Home nameplate (2026-12-10): one winged plaque, the worn title (or the supreme set title, or Overlord's Aura) over the name.
function homeNameplate(){return `<div class="city-np np2">${S.guild?.name?`<i class="np-g">[${esc(S.guild.name)}]</i>`:''}<b class="np-n">${typeof Advance!=='undefined'&&Advance.rank(S)>0?`<i class="np-r">[R${Advance.rank(S)}]</i>`:''}${esc(heroNm())}</b></div>`}
function home(){if(typeof petFill==='function')petFill();
 if(typeof Unlocks!=='undefined')Unlocks.st(S);
 if(typeof titlesCheck==='function')titlesCheck();
 if(S.guild&&WonderGear.guildVisit(S))save();
 if(typeof vowInvitation==='function')vowInvitation();
 if(typeof titansRealmState==='function')titansRealmState();
 const mount=currentMount(),st=stats(),scene=typeof sceneOn==='function'&&sceneOn();// the hero, pets and the place are drawn by src/live.js on one canvas; without WebGL the old still pictures below
 // Beside Reina stand exactly the pets placed in the three Primary Pet slots (Pet -> Formation), each in its own spot.
 const pets=WonderGear.petTeam(S).slice(0,3).map((id,slot)=>id?{...item(id),slot}:null).filter(Boolean);
 const short=[cityGroups[0][0],cityGroups[1].find(i=>i[0]==='elite'),cityGroups[0].find(i=>i[0]==='edition')].filter(Boolean);// Limited Editions stay in sight when the column is folded (cityIcon draws nothing when no collection runs)
 const evH=HOME_SALE.map(homeEvent).join(''),prH=HOME_PLAY.filter(k=>!homeRests(k)).map(homeEvent).join(''),hN=(evH+prH).split('class="city-icon').length-1,hCols=homeCols(hN);
 $('#main').innerHTML=`<section class="city-hud" data-expanded="${cityExpanded}" style="${placeBgStyle()}"><button class="city-status pf2" onclick="go('profile')" aria-label="Profile: ${esc(heroNm())}, level ${level()}, power ${fmt(st.power)}"><img class="pf2-face" src="${reinaFaceUrl()||artPath('reina-avatar')}" alt=""><img class="pf2-plate" src="${artPath('hud-profile')}" alt="">${S.supreme?.frame&&typeof frameArt==='function'?frameArt(S.supreme.frame,false,'pf-city'):''}<span class="pf2-band"><b>${esc(heroNm())}</b><span class="${fmt(st.power).length>11?'pf2-long':''}"><i>⚔&#xFE0E;</i>${fmt(st.power)}</span></span><i class="pf2-xp"><u style="width:${Math.min(100,(p=>p.cur/p.need*100)(WonderProgress.into(S.xp)))}%"></u></i><i class="pf2-flame"></i><i class="pf2-shine"></i><span class="pf2-lv">${level()}</span></button>${xpPotHome()}
 ${typeof patronHome==='function'?patronHome():`<button class="city-rank" onclick="go('rankings')"><img src="${artPath('hud-rank')}" alt="">Rank</button>`}<div class="city-wallet"><span title="Gold ${fmt(S.gold||0)}">${uiIcon('gold')}<b>${homeNum(S.gold)}</b></span><span class="cw-free" title="Moon Pearls ${fmt(S.pearls||0)}"><img src="${artPath('ui-pearl')}" alt="Moon Pearls"><b>${homeNum(S.pearls)}</b></span><button class="cw-paid" onclick="go('topup')" aria-label="Prisms, top up"><img src="${artPath('ui-prism')}" alt="Prisms"><b>${homeNum(S.scales)}</b><i>+</i></button></div>${typeof scheduleHome==='function'?scheduleHome():''}<button class="city-place" onclick="go('worldMap')"><img src="${artPath('place-map')}" alt="">${esc(placeNow().name)}</button>
 ${typeof rankRushHome==='function'&&rankRushHome()||`<button class="city-event" onclick="go('rankings')"><img src="${artPath('hud-event')}" alt=""><small>Hall of Wonders</small><strong>${esc(heroNm())}</strong></button>`}
 ${typeof unlockPreview==='function'?unlockPreview():''}
 <div class="city-left-events${hCols===3?' cols3':''}" style="--cols:${hCols}"><div class="city-top">${evH}</div><div class="city-top city-compact">${short.map(item=>cityIcon(item,'left-')).join('')}${homeGacha()}</div>
 <button class="city-fold" aria-label="${cityExpanded?'Hide events':'Show events'}" aria-expanded="${cityExpanded}" aria-controls="city-promotions" onclick="foldCityMenu(this)"><span class="city-fold-disc" aria-hidden="true"></span></button>
 <div id="city-promotions" class="city-promos"><i class="lf-br"></i>${prH}</div></div>
 <div class="city-extra"><button class="city-icon" onclick="go('fishing')" aria-label="Fishing"><span class="city-glyph"><img src="${homeArt('fishing-crowned-goldfish')}" alt=""></span><span class="city-caption">Fishing</span>${fishBadge()}</button>${cityIcon(['more','More','more'])}${cityIcon(['cloud-war-citadel','Cloud War','cloudWar'])}</div>
 ${scene?'':`${mount&&!(typeof heroSaber==='function'&&heroSaber())?`<div class="city-wings riding${/^w[0-3]$/.test(fashionWing().id)?' starter':''}${wingRainbow(fashionWing().id)?' rb':''}">${(id=>{const base=artImage(id,'Reina’s wings'),fire=wingFire(id)?`<img class="ff-fire" src="${artPath(wingFire(id))}" alt="">`:'';return wingFlap(id)?base.replace('<img','<img data-wfhide="1"')+flapHalves(`<img src="${artPath(id)}" alt="">${fire}`,[50,wingFlap(id)*100]):base+fire})(fashionWing().id)}</div>`:''}<div class="city-id">${homeNameplate()}${typeof editionTag==='function'?editionTag():''}</div>`}${wingTryPill()||(typeof placePeekPill==='function'?placePeekPill():'')}${scene?'':`${cityCompanionEffects(['footprint'])}${pets.map(pet=>{const evo=typeof PetEvo!=='undefined'?PetEvo.stage(S,pet.id):0;const rk=HOME_PET_RAR[pet.rarity]||'r';return `<div class="city-pet city-pet-${pet.slot} pr-${rk}${evo?' pe-lit pe-l'+evo:''}"${evo?` style="--pe:${PetEvo.stages[evo].col}"`:''} title="${esc(pet.name)}">${homePetGlow(rk)}${typeof petAuraHome==='function'?petAuraHome():''}${evo?petEvoAura(pet.id,'pe-home'):''}${typeof petAnimSvg==='function'&&PET_ANIM_IDS.has(petArtId(pet.id))?petAnimSvg(pet.id,pet.slot*1.9):`<img src="${pet.portrait||artPath(pet.id)}" alt="${esc(pet.name)}" draggable="false">`}</div>`}).join('')}<div class="city-hero${mount?' riding':''}"${(w=>w?` style="--sh:${w.hue};--sh2:${w.hue2}"`:'')(!mount&&typeof supWornSet==='function'?supWornSet():null)}>${typeof homeSupAura==='function'?homeSupAura():''}${!mount&&typeof radianceHome==='function'?radianceHome():''}${S.rites?.aura&&!mount?`<img class="rite-aura" src="${artPath('comp-rites-aura-'+S.rites.aura)}" alt="${Rites.auras[S.rites.aura]}">`:''}${mount?`<img src="${reinaLookPath(true)}" alt="Reina">`:(heroLive=>heroLive?heroLiveHtml(heroLive):(heroPaintedLive()||`<img class="winged-portrait" src="${reinaWorldLookPath()}" alt="Reina">`))(heroLiveLayers())}</div>${cityCompanionEffects(['elf'])}`}
 <div class="city-jobs">${[['Daily','mustdo'],['Gameplay','cityGameplay'],['Bounty','cityTrail'],['Hunting','dungeons']].map(([name,id])=>`<button onclick="${id==='mustdo'?"mustTab='daily';":''}go('${id}')"><img src="${homeArt('wing-menu-'+name.toLowerCase())}" alt="">${name}${id==='mustdo'&&typeof MustDo!=='undefined'&&MustDo.due(S,level())?'<em class="job-dot"></em>':''}</button>`).join('')}</div>
 <div class="city-skills"><button class="city-tool tool-games" onclick="go('games')" aria-label="Mini Games"><img src="${homeArt('comp-minigames-icon')}" alt=""><small class="tool-cap">Games</small></button>${cityTool('auto','Auto battle','homeAutoToggle(this)')}${cityTool('mount','Mount','toggleMount()')}</div>
 <div class="city-quick">${cityTool('rewards','Rewards',"homeMenu('claim',this)")}</div>
 <button class="city-garden" aria-label="Sky Garden" onclick="if(event.target.closest('.city-dish'))gardenTab='cook';go('garden')"><img src="${homeArt('garden-icon')}" alt="">${homeTry(()=>Garden.due(S))?'<i class="city-notice" aria-hidden="true">!</i>':''}<small>Garden</small>${homeDishBuffs()}</button><button class="city-reward" aria-label="Home" onclick="yardOpen('home')"><img src="${homeArt('drawer-yard')}" alt=""><small>Home</small></button><button class="city-icon city-minigames corner" onclick="go('cityExplore')" aria-label="Challenge"><span class="city-glyph"><img src="${homeArt('left-explore')}" alt=""></span><span class="city-caption">Challenge</span></button>${typeof homeNextTask==='function'?homeNextTask():`<button class="city-quest" onclick="go('quests')"><img src="${homeArt('hud-quest')}" alt=""> Quest Board</button>`}
 ${homeChat()}${cityDrawerMarkup()}${homeDock()}</section>`;
 if(scene)sceneHome($('#main').querySelector('.city-hud'));if(typeof homeHideLocked==='function')homeHideLocked();if(typeof callSide==='function')try{callSide()}catch{}rideWingsFit();homeLeftFit();homeRightFit();if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{homeLeftFit();homeRightFit();strollGeo=null;if(typeof nbHome==='function')nbHome()});
}
// Right column never piles up (2026-12-19, user photo: the evening Gathering icon "Ball" hid under Daily in landscape): the
// icons start under the Sky Cup card and Daily ... start under the last icon; when that would run into the Auto / pet
// tools the Rush card drops its picture (class rush-slim). Positions are measured, so every screen shape works.
// the balances never reach the clock (phone: the power plate): big sums make the wings a little smaller
function homeWalletFit(hud){const w=hud.querySelector('.city-wallet'),c=hud.querySelector('.city-clock'),pl=hud.querySelector('.city-status');if(!w||!w.offsetHeight)return;w.style.removeProperty('--ph');
 const lim=(c?.offsetHeight?c:pl)?.getBoundingClientRect().right-(c?.offsetHeight?-6:4);let h=w.offsetHeight;while(lim&&h>20&&w.getBoundingClientRect().left<lim)w.style.setProperty('--ph',--h+'px','important')}
function homeRightFit(){
 const hud=document.querySelector('#main .city-hud');if(!hud?.querySelector||!hud.offsetHeight)return;homeWalletFit(hud);
 const ex=hud.querySelector('.city-extra'),jobs=hud.querySelector('.city-jobs'),rush=hud.querySelector('.city-rush'),pv=hud.querySelector('.city-preview'),sk=hud.querySelector('.city-skills');if(!ex||!jobs)return;if(sk){const c=hud.querySelector('.city-left-events.lf-big');for(const k of ['--hglyph','--hcap']){const v=c?.style.getPropertyValue(k);v?sk.style.setProperty(k,v):sk.style.removeProperty(k)}}
 const fit=()=>{ex.style.removeProperty('top');jobs.style.removeProperty('top');const H=hud.getBoundingClientRect().top;
  if(pv){pv.style.removeProperty('top');if(rush)pv.style.setProperty('top',(rush.getBoundingClientRect().bottom-H+4)+'px','important')}
  const above=pv||rush;if(above){const rb=above.getBoundingClientRect().bottom-H+4;if(ex.getBoundingClientRect().top-H<rb)ex.style.setProperty('top',rb+'px','important')}
  const eb=ex.getBoundingClientRect().bottom-H+6;const jr=jobs.getBoundingClientRect(),jt=Math.max(eb,sk?Math.min(jr.top-H,sk.getBoundingClientRect().top-H-9-jr.height):jr.top-H);if(Math.abs(jt-(jr.top-H))>.5)jobs.style.setProperty('top',jt+'px','important');
  return !sk||jobs.getBoundingClientRect().bottom<=sk.getBoundingClientRect().top-6};
 // as big as the icons on the left, or the next smaller size that still fits
 ex.style.removeProperty('--hglyph');{const c=hud.querySelector('.city-left-events.lf-big')?.style.getPropertyValue('--hcap');c?ex.style.setProperty('--hcap',c):ex.style.removeProperty('--hcap')}const own=()=>ex.querySelector('.city-glyph')?.offsetWidth||0;
 const ok=()=>{if(!fit())return false;const was=own(),big=hud.querySelector('.city-left-events.lf-big')?.querySelector('.city-glyph')?.offsetWidth||0;for(let g=big;g>was+1;g-=4){ex.style.setProperty('--hglyph',g+'px');if(fit())return true}ex.style.removeProperty('--hglyph');return fit()};
 hud.classList.remove('rush-slim','rx-tight','rx-one','rx-two');if(ok())return;hud.classList.add('rush-slim');if(ok())return;hud.classList.add('rx-tight');if(ok())return;
 // still ONE column at the edge (user drew it, 2026-12-30: the second column stood in the middle of the islands): the pictures get a little smaller, two by two only when even 34 px (phone 29) do not fit
 hud.classList.add('rx-one');for(let g=Math.min(46,own()||46),lo=hud.offsetWidth<=560?29:34;g>=lo;g-=g>36?2:1){ex.style.setProperty('--hglyph',g+'px');if(fit())return}ex.style.removeProperty('--hglyph');hud.classList.remove('rx-one');
 hud.classList.add('rx-two');if(ok())return;
 const H=hud.getBoundingClientRect().top,jr=jobs.getBoundingClientRect();jobs.style.setProperty('top',Math.max(0,sk.getBoundingClientRect().top-H-6-jr.height)+'px','important')
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('resize',()=>homeRightFit());
// Riding wings stay on her back on every screen (user 2026-12-10: "the wings keep falling"): the wings box is placed from the RIDER
// PICTURE's drawn box (object-fit contain letterboxes it differently per screen shape), not from % of the home screen.
// [centre x, top, height] in rider-picture units, measured at 820 x 1180 where the user had placed them.
const RIDE_WING_FIT={wing:[.3887,-.3114,.8661],starter:[.4726,-.3658,.8661]};
function rideWingsFit(){
 const hero=document.querySelector('.city-hud .city-hero.riding'),wg=document.querySelector('.city-hud .city-wings.riding');if(!hero?.querySelector||!wg?.querySelector)return;
 const img=hero.querySelector('img'),wi=wg.querySelector('img');if(!img||!wi)return;
 for(const i of [img,wi])if(!i.dataset.rwf){i.dataset.rwf=1;i.addEventListener('load',()=>rideWingsFit())}
 if(!img.naturalWidth||!wi.naturalWidth||!hero.offsetWidth)return;
 const hw=hero.offsetWidth,hh=hero.offsetHeight,s=Math.min(hw/img.naturalWidth,hh/img.naturalHeight),cw=img.naturalWidth*s,ch=img.naturalHeight*s,cx=hero.offsetLeft+(hw-cw)/2,cy=hero.offsetTop+(hh-ch)/2;
 const f=RIDE_WING_FIT[wg.classList.contains('starter')?'starter':'wing'],h=f[2]*ch,w=h*wi.naturalWidth/wi.naturalHeight,l=cx+f[0]*cw-w/2,t=cy+f[1]*ch;
 Object.assign(wg.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px',transformOrigin:(hero.offsetLeft+hw/2-l)+'px '+(hero.offsetTop+hh-t)+'px'});
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('resize',()=>rideWingsFit());
function heroProfile(){const mount=currentMount(),st=stats(),d=item(S.dragon),w=item(S.wings);renderHeroReadout(st);$('#main').innerHTML=`<div class="profile"><div class="profile-bg"></div><aside class="profile-panel stats-panel"><p class="eyebrow">ELVEN RANGER</p><h2>${esc(heroNm())}</h2><span class="level-pill">LEVEL ${level()}</span><div class="progress"><b style="width:${level()>=1500?100:(p=>p.cur/p.need*100)(WonderProgress.into(S.xp))}%"></b></div><small class="xp">${level()>=1500?'MAX LEVEL · 1500':WonderProgress.bar(S.xp).text+' XP'}</small><div class="power" role="button" tabindex="0" onclick="openHeroStats()" onkeydown="if(event.key==='Enter')openHeroStats()"><small>${uiIcon('power','power-art')}COMBAT POWER · ALL STATS</small><strong>${fmt(st.power)}</strong></div>${[['Attack',st.attack,'attack'],['Defense',st.defense,'defense'],['Health',st.health,'health'],['Critical',st.crit+'%','crit'],['Speed',st.speed,'speed'],['Accuracy',st.accuracy+'%','accuracy'],['Dodge',st.dodge+'%','wind'],['Shield HP',st.shieldHealth,'shield']].map(([n,v,i])=>`<div class="stat"><span>${uiIcon(i,'stat-art')}${n}</span><b>${typeof v==='number'?fmt(v):v}</b></div>`).join('')}<button class="primary hero-equipment-link" onclick="go('bag')">Equipment ›</button></aside><div class="hero-stage"><div class="hero-visual"><div class="scene-atmosphere" aria-hidden="true"><div class="godrays"></div><div class="volumetric-fog"></div></div><div class="stage-halo"></div><div class="party-formation" role="group" aria-label="Reina’s party">${Object.entries(partyWardrobe).map(([id,item])=>`<button class="party-member party-${id}" aria-label="${item.label} wardrobe" onclick="wardrobe('${id}')">${dressedHero(id,S.costumes?.equipped?.[id],item.label)}</button>`).join('')}</div>${mount ? `<img class="avatar mounted-reina" src="${reinaLookPath(true)}" alt="Reina riding ${mount.name}">` : `<img class="avatar" src="${reinaWorldLookPath()}" alt="REINA, silver-haired elven ranger">`}<button class="fashion-sale-link" onclick="fashionSale()">Fashion Sale</button><button class="mount-toggle" type="button" aria-pressed="${Boolean(mount)}" onclick="toggleMount()">Mount</button><div class="companion" data-tier="${visualTier(d)}">${dragonSVG(d)}<span>${d.name}</span></div></div></div></div><div class="location-badge"><span>✧</span> SKY GARDEN <small>Sanctuary of the first wish</small></div>`}
function gearDetail(id){const slot={ring:'spiritluck',charm:'amulet'}[id]||id;openEquipment(globalThis.WonderGear.state(S).equipped[slot])}
function upgrade(id){const slot={ring:'spiritluck',charm:'amulet'}[id]||id,eq=globalThis.WonderGear.state(S),uid=eq.equipped[slot],entry=eq.items.find(i=>i.uid===uid);if(entry)equipmentAction(uid,'enhance',equipmentStamp(entry))}

function applyEmberEvolution(){
 if(!WonderGear.evolveEmber(S))return;
 save();showPetGallery('d1');toast(S.emberStars?'Emberheart · '+S.emberStars+' stars':'Emberheart unlocked');
}
function emberProgress(){
 const stars=S.emberStars||0,shards=S.emberShards||0,cost=WonderGear.emberCost(S),owned=S.owned.includes('d1');
 const previews=[5,6].map(n=>`<figure>${dragonSVG(item('d1'),n)}<figcaption>${n}★ · ${n===5?'Adult':'Ultimate'}</figcaption></figure>`).join('');
 return `<section class="ember-progress"><strong aria-label="${stars} of 6 stars">${'★'.repeat(stars)}${'☆'.repeat(6-stars)}</strong>
 ${stars<6?`<span>${shards} / ${cost} shards · +10 per dungeon boss</span><button ${shards<cost?'disabled':''} onclick="applyEmberEvolution()">${owned?'Star up · +30 ATK':'Summon Emberheart'}</button>`:'<span>Ultimate form unlocked</span>'}
 <details><summary>Evolution preview</summary><div class="ember-forms">${previews}</div></details></section>`;
}
let selectedPetId=null;
const galleryGroups=['Common','Rare','Epic','Super Rare','Fairies','Original'];
// Basic summon from the Pets room and the old gallery; the Summon room (citySummon) has both wells.
function summonPets(count){
 const result=WonderGear.summonDraw(S,'basic',count);
 if(!result.ok)return;
 save();if(screen==='cityPet')cityPet();else showPetGallery();
 summonShow('Summon',result.results,'',['basic',count,'summonPets('+count+')']);
}

function showPetGallery(id=selectedPetId||S.dragon){
 const pet=item(id),rules=WonderGear,lv=rules.petLevel(S,id),attack=rules.petAttack(S,id);
 selectedPetId=id;
 const owned=S.owned.includes(id),active=S.dragon===id,maxed=lv>=rules.petCap;
 const cost=lv*100;
 const group=pet.family||'Original';
 const filters=galleryGroups.map(g=>{
  const first=ITEMS.find(p=>p.type==='dragon'&&(p.family||'Original')===g);
  return `<button aria-pressed="${g===group}" onclick="showPetGallery('${first.id}')">${g}</button>`;
 }).join('');
 const portraits=ITEMS.filter(p=>p.type==='dragon'&&(p.family||'Original')===group).map(p=>`<button class="pet-choice" aria-pressed="${p.id===id}" onclick="showPetGallery('${p.id}')" style="--pet-color:${p.color}">${dragonSVG(p)}<strong>${p.name}</strong><small>Lv. ${rules.petLevel(S,p.id)}</small></button>`).join('');
 $('#main').innerHTML=`<section class="pet-gallery" style="--pet-color:${pet.color}">
 <header><div><small>${pet.rarity} · ${pet.title}</small><h1>${pet.name}</h1></div><strong>Lv. ${lv}</strong></header>
 <div class="pet-gallery-stage">${dragonSVG(pet)}</div>
 <div class="pet-gallery-panel"><strong>ATK ${attack} ${owned&&!maxed?'<em>→ '+(attack+12)+'</em>':''}</strong>
 <div class="pet-gallery-actions">${owned?`<button ${active?'disabled':''} onclick="equip('${id}')">${active?'Equipped':'Equip'}</button><button class="primary" ${maxed||S.gold<cost?'disabled':''} onclick="upgradePet('${id}')">${maxed?'Max level':'Upgrade · '+fmt(cost)+' gold'}</button>`:`<button class="primary" ${S.gold<pet.cost?'disabled':''} onclick="buy('${id}')">Unlock · ${fmt(pet.cost)} gold</button>`}</div></div>
 ${id==='d1'?emberProgress():''}<div class="pet-filter">${filters}</div><div class="pet-gallery-roster" aria-label="Choose a pet">${portraits}</div><div class="pet-draw"><button ${(S.pearls||0)<200?'disabled':''} onclick="summonPets(1)">Summon ×1 · 200 pearls</button><button ${(S.pearls||0)<2000?'disabled':''} onclick="summonPets(10)">Summon ×10 · 2,000 pearls</button><details><summary>Summon chances</summary>Common 45% · Rare 35% (includes fairies) · Epic 16% · Super Rare 4%. Duplicates give 100 gold.</details></div></section>`;
}
// The Pets tab of Wonders opens the Pets room; its back arrow returns to Wonders (Wings).
function collection(){if(filter==='dragon'){petBackNext='wonders';openScreen('cityPet');return}nav();$('#main').innerHTML=`<div class="topline"><div><p class="eyebrow">A COLLECTION OF WONDERS</p><h1>Wonders</h1></div><span class="badge">${S.owned.length} / ${ITEMS.length} collected</span></div>${sectionArtwork('scene-wonders','Pets and luminous wings in the sanctuary')}<div class="tabs"><button class="${filter==='dragon'?'active':''}" onclick="filter='dragon';collection()">Pets</button><button class="${filter==='wings'?'active':''}" onclick="filter='wings';collection()">Wings</button></div><div class="grid collection-grid">${ITEMS.filter(i=>i.type===filter).map(i=>{const owned=S.owned.includes(i.id),equipped=S[i.type==='dragon'?'dragon':'wings']===i.id;return `<article class="card ${equipped?'selected':''}"><div class="wonder-card-status"><span class="rarity">${i.rarity.toUpperCase()}</span>${equipped?'<span class="equipped">EQUIPPED</span>':''}</div><div class="art">${art(i)}</div><p class="eyebrow">${i.title}</p><h3>${i.name}${i.type==='dragon'?' · Lv. '+WonderGear.petLevel(S,i.id):''}</h3><p>${i.desc}</p><div class="item-footer"><span>+${i.type==='dragon'?WonderGear.petAttack(S,i.id):i.power} ${i.type==='dragon'?'ATK':'DEF'}</span><button class="${equipped?'':'primary'}" ${equipped?'disabled':''} onclick="${owned?`equip('${i.id}')`:`buy('${i.id}')`}">${equipped?'Equipped':owned?'Equip':fmt(i.cost)+' gold'}</button></div>${owned&&i.type==='dragon'?`<button class="pet-upgrade" ${WonderGear.petLevel(S,i.id)>=WonderGear.petCap||S.gold<100*WonderGear.petLevel(S,i.id)?'disabled':''} onclick="upgradePet('${i.id}')">${WonderGear.petLevel(S,i.id)>=WonderGear.petCap?'Max level':'Upgrade · '+fmt(100*WonderGear.petLevel(S,i.id))+' gold'}</button>`:''}</article>`}).join('')}</div>`}
function equip(id){const i=item(id);if(!S.owned.includes(id))return;S[i.type==='dragon'?'dragon':'wings']=id;save();collection();toast(i.name+' equipped')}
function buy(id){const i=item(id);if(S.owned.includes(id))return;if(S.gold<i.cost){toast('Not enough gold. Adventures earn gold.');return}S.gold-=i.cost;S.owned.push(id);S[i.type==='dragon'?'dragon':'wings']=id;save();collection();toast(i.name+' joined your collection')}
const MILESTONES=[[15,400],[30,740],[60,1240],[135,1240],[240,1240]];
function wish(){$('#main').innerHTML=`<div class="topline"><div><p class="eyebrow">THE WISHING TREE</p><h1>Wishes</h1></div><span class="badge">Every wish is free to earn</span></div><div class="split"><section class="panel summon"><div class="summon-tree">${artImage('scene-wishes','The crystal wishing tree')}</div><h2>A wonder is waiting.</h2><p>Pets, wings, gold, and a little stardust. What will your next wish bring?</p><div class="row"><button class="primary" onclick="roll(1)">Wish ×1 · 50</button><button class="primary" onclick="roll(10)">Wish ×10 · 500</button></div></section><section class="panel"><p class="eyebrow">YOUR JOURNEY</p><h2>${fmt(S.rolls)} wishes made</h2><div class="progress"><b style="width:${S.rolls%300/3}%"></b></div><p class="rules">${300-S.rolls%300} wishes until your next guaranteed choice.<br>Progress and currencies never expire.</p>${MILESTONES.map(([n,v])=>`<div class="milestone ${S.claimed.includes(n)?'done':''}"><span>${n} wishes</span><span>${S.claimed.includes(n)?'✓ Received':fmt(v)+' wishes returned'}</span></div>`).join('')}<div class="row" style="margin-top:18px"><button onclick="exchange()">Trade 2,000 prisms</button><button ${S.guarantees<1?'disabled':''} onclick="chooseReward('guarantee')">Choose reward (${S.guarantees})</button></div></section></div><details class="panel wish-rules" style="margin-top:20px"><summary>Wish chances & guarantees</summary><p class="eyebrow">OPEN RULES · OUR PROTOTYPE ECONOMY</p><p class="rules">Per wish: 1% dragon, 1% wings, 18% bonus 50 wishes, 10% synthesis stone, 70% gold (50–150). Within dragons and wings, unowned items are equally likely. Duplicates give 300 gold. Every wish gives 10 scales. Choose an unowned dragon or pair of wings for 2,000 scales, or after each 300 wishes. If everything is collected, your choice gives 1,000 gold. Milestone returns are automatic and awarded once. Wishes and scales carry over. No real-money purchases.</p></details>`}
function roll(n){if(S.tickets<n*50){toast('Not enough wishes. Play adventures or claim a test gift.');return}S.tickets-=n*50;let gold=0,bonus=0,synthesis=0,found=[],returns=0;const before=S.rolls;for(let j=0;j<n;j++){S.rolls++;const r=Math.random();if(r<.02){const type=r<.01?'dragon':'wings';const pool=ITEMS.filter(i=>i.type===type&&!S.owned.includes(i.id));if(pool.length){const it=pool[Math.floor(Math.random()*pool.length)];S.owned.push(it.id);found.push(it)}else gold+=300}else if(r<.20)bonus+=50;else if(r<.30)synthesis++;else gold+=50+Math.floor(Math.random()*101)}for(const [at,v]of MILESTONES)if(S.rolls>=at&&!S.claimed.includes(at)){S.claimed.push(at);returns+=v}S.guarantees+=Math.floor(S.rolls/300)-Math.floor(before/300);if(synthesis){S.equipment=WonderGear.state(S);S.equipment.materials.synthesis+=synthesis}S.gold+=gold;S.tickets+=bonus+returns;save();wish();modal(`<p class="eyebrow">YOUR WISHES ANSWERED</p><h2>${found.length?'A new wonder!':'A little closer to magic.'}</h2>${found.map(i=>`<div class="art" style="height:150px">${art(i)}</div><h3>${i.name}${i.type==='dragon'?' · Lv. '+WonderGear.petLevel(S,i.id):''}</h3>`).join('')}<div class="rewards"><span class="reward">${fmt(gold)} gold</span><span class="reward">${n*10} scales</span>${synthesis?`<span class="reward">${synthesis} synthesis stone(s)</span>`:''}${bonus?`<span class="reward">${bonus} bonus wishes</span>`:''}${returns?`<span class="reward">${fmt(returns)} milestone wishes</span>`:''}</div><p>${S.guarantees?'A guaranteed choice is ready in the Wishing Tree.':'All milestone returns have been added automatically.'}</p>`)}
function exchange(){if(S.scales<2000){toast('Collect '+fmt(2000-S.scales)+' more prisms');return}chooseReward('scales')}
function chooseReward(source){if(source==='scales'&&S.scales<2000||source==='guarantee'&&S.guarantees<1)return;const pool=ITEMS.filter(i=>!S.owned.includes(i.id));modal(`<p class="eyebrow">CHOOSE YOUR WONDER</p><h2>Made for you.</h2><p>${source==='scales'?'Trade 2,000 scales':'Use one guaranteed choice'}.</p><div class="reward-choices">${pool.map(i=>`<button onclick="claimReward('${source}','${i.id}')"><span class="tiny-art">${art(i)}</span>${i.name}</button>`).join('')||`<button onclick="claimReward('${source}','gold')">Collection complete · Claim 1,000 gold</button>`}</div>`)}
function claimReward(source,id){if(source==='scales'){if(S.scales<2000)return}else if(source==='guarantee'){if(S.guarantees<1)return}else return;if(id!=='gold'&&(!item(id)||S.owned.includes(id)))return;if(id==='gold'&&S.owned.length<ITEMS.length)return;if(source==='scales')S.scales-=2000;else S.guarantees--;if(id==='gold')S.gold+=1000;else S.owned.push(id);save();$('#modal').close();wish();toast(id==='gold'?'1,000 gold received':item(id).name+' joined your collection')}
// Mini Games covers: fetched in the background soon after the game starts, and never lazy, so the page opens complete.
const GAME_COVERS=['burrow-cover','cover-jungle','pairs-cover','cascade-cover','comp-party-bg','cover-fishing','td2-cover','cover-merge-v2','cover-crownfall'],gameCoverCache=[];
function preloadGameCovers(){if(typeof Image==='undefined'||gameCoverCache.length)return;for(const id of GAME_COVERS){const image=new Image();image.decoding='async';image.src=artPath(id);image.decode?.().catch(()=>{});gameCoverCache.push(image)}}
function eagerArt(html){return html.replaceAll('loading="lazy" decoding="async"','loading="eager" decoding="sync" fetchpriority="high"')}
/* the covers come with the Mini Games page, the Castle Defense pictures with its lobby (2026-12-30: 60 pictures loaded at every start slowed down the first windows) */
// Mini Games hub (user: "all games in one place, names on the main field, not hidden under sub-tabs"): every game is a
// tile with its cover, name and best result on one screen; a tap starts it. The old portal layout below is unused.
// The Jungle Trek cover shows the playing class (2026-11-30): cover-jungle-<art> for a painted hero.
function gameArt(id){const h=id==='cover-jungle'&&typeof heroPainted==='function'&&heroPainted();return h?'cover-jungle-'+h.art:id}
const MINI_GAMES=[['party','comp-party-bg','Pet Merge','Merge the pets',()=>'Best '+fmt(S.party?.best||0)],
 ['glass','glass-cover','Glass Friends','Easy · pour the colours',()=>typeof GlassFriends==='undefined'?'':GlassFriends.woken(S.glass)+' / 24 friends'],
 ['jungle','cover-jungle','Jungle Trek','Run and shoot',()=>'Best '+fmt(S.jungleBest||0)],
 ['pairs','pairs-cover','Harvest Pairs','Match the pairs',()=>'Best '+(S.pairsBest?Pairs.clock(S.pairsBest):'—')],
 ['cascade','cascade-cover','Crystal Cascade','Falling crystals',()=>'Best '+fmt(S.cascadeBest||0)],
 ['merge','cover-merge-v2','Dragon Merge','Merge the eggs',()=>'Best '+fmt(S.mergeBest||0)],
 ['defense','td2-cover','Castle Defense','Clear 20 waves, fastest time',()=>'Best '+(S.defenseClear?clockText(S.defenseClear):'—')],
 ['vale','cover-crownfall','Crownfall Vale','Castle conquest',()=>'Four battlefields'],
 ['burrow','burrow-cover','Burrow Blitz','Tap the critters',()=>typeof Burrow==='undefined'?'':(Burrow.runsLeft(burrowState())?'1 attempt today':'Best today '+fmt(burrowState().best))],
 ['blocks','blocks-cover','Bloom Blocks','Easy · no timer',()=>'Best '+fmt(S.blocks?.best||0)],
 ['petal','petal-cover','Petal Swap','Easy · level map',()=>'Level '+((S.petal?.lv||0)+1)],
 ['dash','dash-cover','Starwing Dash','Easy · endless flight',()=>'Best '+fmt(S.dash?.best||0)],
 ['bakery','bake-cover','Cloud Bakery','Kids · bake a cake',()=>typeof Bakery==='undefined'?'':(Bakery.count()?wico('cake') + ' '+Bakery.count()+' cakes':'Mix, bake, eat!')],
 ['racers','race-cover','Rainbow Racers','Kids · toy car race',()=>'Loops and jumps'],
 ['swarm','swarm-cover','Skyling Rush','Crowd run',()=>'Level '+((S.swarm?.lv||0)+1)],
 ['quiz','blessings-banner','Sky Quiz','Five questions a day',()=>typeof Quiz==='undefined'?'':(Quiz.left(S)?Quiz.left(S)+(Quiz.left(S)===1?' question left':' questions today'):'New ones at 00:00 UTC')]];
// Mini game rotation (user: "the mini games except fishing take turns, 2-3 days each, and the rankings go by them"):
// one featured game every ARCADE.days UTC days from Party.anchor. Pet Merge (party.js) opens only on its turn (its own event,
// ranking and Point Rewards); the others stay open all the time, but only runs of the featured game count for its
// ranking (optional save field S.arcade {slot, game, best, at}); rank rewards go into the bag when the turn ends.
// arcadeGames / arcadeValid are hoisted functions: valid() runs when the save loads (line 21), long before ARCADE exists.
function arcadeGames(){return ['party','jungle','cascade','pairs','merge','defense','blocks','dash']}
function arcadeValid(a){return a===undefined||!!a&&Number.isSafeInteger(a.slot)&&(arcadeGames().includes(a.game)||a.game==='glide')&&Number.isFinite(a.best)&&a.best>=0&&Number.isFinite(a.at)}
const ARCADE={days:2,order:arcadeGames(),
 scale:{jungle:[2400,4600],cascade:[3000,14000],pairs:[150,72],merge:[1500,6000],defense:[1080,660],blocks:[700,3600],glide:[800,4200],dash:[300,1500]}, // AI finals (placeholders); pairs and defense = seconds, lower is better
 ranks:[[1,{gold:3000,items:{chest3:1,wish:3}}],[3,{gold:2000,items:{chest3:1,wish:2}}],[10,{gold:1200,items:{chest2:1,wish:1}}],[30,{gold:600,items:{chest1:2}}],[1e9,{gold:200,items:{chest1:1}}]],
 slot(now=Date.now()){return Math.floor((now-Party.anchor)/(this.days*864e5))},
 game(slot){const n=this.order.length;return this.order[((slot%n)+n)%n]},
 start(slot){return Party.anchor+slot*this.days*864e5},ends(slot){return this.start(slot+1)},
 nextStart(id,now=Date.now()){const k0=this.slot(now)+1;for(let k=k0;k<k0+this.order.length;k++)if(this.game(k)===id)return this.start(k);return this.start(k0)},
 low(game){return game==='pairs'||game==='defense'},
 field(slot,game,now=Date.now()){const [lo,hi]=this.scale[game],st=this.start(slot),f=Math.min(1,Math.max(0,(now-st)/(this.days*864e5*.75))),n=Party.aiNames.length;
  return Party.aiNames.map((name,i)=>{const fin=lo+Math.pow(Party.mix(slot+313,i),1.6)*(hi-lo);
   if(this.low(game))return (i+1)/n*.8<=f?{name,ai:true,score:Math.round(fin*10)/10,at:st+i*6e5}:null;
   return {name,ai:true,score:Math.round(fin*Math.pow(f,.7)/10)*10,at:st+i*6e5}}).filter(x=>x&&x.score>0)
   .sort((a,b)=>(this.low(game)?a.score-b.score:b.score-a.score)||a.at-b.at)},
 rankOf(slot,game,best,at,now=Date.now()){if(!best)return 0;const low=this.low(game);return 1+this.field(slot,game,now).filter(x=>low?(x.score<best||x.score===best&&x.at<=at):(x.score>best||x.score===best&&x.at<=at)).length},
 tier(rank){return this.ranks.find(([to])=>rank<=to)[1]},
 // Prize pet of the turn (2026-12-19, user: "first place gives shards of some pet, that makes you want to play"): a Super Rare familiar in turn,
 // shards by place: #1 a whole pet (50), top 3 30, top 10 20, top 30 10, everyone who played 5.
 petShards:[[1,50],[3,30],[10,20],[30,10],[1e9,5]],
 pet(slot){const P=WonderGear.featPool,n=P.length;return P[((slot*3+5)%n+n)%n]},
 petName(id){return WonderGear.familiars.find(p=>p.id===id)?.name||'pet'},
 shardsFor(rank){return this.petShards.find(([to])=>rank<=to)[1]},
 valid(a){return arcadeValid(a)}};
// Every mini game open all the time for now (2026-12-21, user: "Emilio loves to play them any time; later, for all servers, by time"):
// MINI_ALWAYS true opens Pet Merge outside its turn too. Set it false to open Pet Merge only on its event turn again.
var MINI_ALWAYS=true;
function arcadeOpen(id){return MINI_ALWAYS||id!=='party'||ARCADE.game(ARCADE.slot())==='party'}
function arcadeShow(game,v){return ARCADE.low(game)?clockText(v):fmt(v)}
// Settles a finished turn (rank rewards into the bag) and returns this turn's record, if any.
function arcadeState(){const cur=ARCADE.slot();if(S.arcade&&S.arcade.slot===cur&&S.arcade.game!==ARCADE.game(cur))S.arcade=undefined;const a=S.arcade;if(S.party&&S.party.period!==Party.period()){partyState();save()}if(a&&a.slot!==cur){S.arcade=undefined;
  if(a.best>0&&a.game!=='party'){const rank=ARCADE.rankOf(a.slot,a.game,a.best,a.at,ARCADE.ends(a.slot)),give=ARCADE.tier(rank),name=MINI_GAMES.find(r=>r[0]===a.game)[2];
   S.gold+=give.gold;for(const [k,n] of Object.entries(give.items))WonderGear.bagAdd(S,k,n);const pet=ARCADE.pet(a.slot),shards=ARCADE.shardsFor(rank);WonderGear.addPetShards(S,pet,shards);if(rank===1&&typeof titleGrant==='function')titleGrant('arcade');
   WonderGear.socialNote?.(S,`${name} ranking ended: rank ${rank}, rewards sent to the bag, +${shards} ${ARCADE.petName(pet)} shards`);save();setTimeout(()=>toast(`${name} ranking: rank ${rank} · +${shards} ${ARCADE.petName(pet)} shards`),400)}}
 return S.arcade&&S.arcade.slot===cur?S.arcade:null}
function arcadeScore(game,score){const slot=ARCADE.slot();if(ARCADE.game(slot)!==game||!(score>0))return;if(typeof trailTick==='function')trailTick('arcade');arcadeState();
 const a=S.arcade||(S.arcade={slot,game,best:0,at:0});if(!a.best||(ARCADE.low(game)?score<a.best:score>a.best)){a.best=score;a.at=Date.now()}}
function arcadeMine(){const slot=ARCADE.slot(),game=ARCADE.game(slot);
 if(game==='party'){const v=S.party&&S.party.period===Party.period()?S.party:null;return {best:v?.best||0,rank:v?Party.rankOf(v.best,v.bestAt,v.period):0}}
 const a=arcadeState();return {best:a?.best||0,rank:a?ARCADE.rankOf(slot,game,a.best,a.at):0}}
function arcadeRanks(){const slot=ARCADE.slot(),game=ARCADE.game(slot),row=MINI_GAMES.find(r=>r[0]===game),me=arcadeMine();
 const list=(game==='party'?Party.field(Party.period()):ARCADE.field(slot,game)).slice(0,30);
 const prize=mgPrize(slot,true)+(game==='party'?'':`<p class="mg-rk-note">Also when the turn ends: #1 ${fmt(ARCADE.ranks[0][1].gold)} gold + Winged Chest · top 3 · top 10 · top 30 · everyone who played</p>`);
 popup(`<div class="mg-rk"><h2>${row[2]} · Ranking</h2><p class="mg-rk-note">Ends in ${partyClock(ARCADE.ends(slot)-Date.now()).replace(/ \d+s$/,'')} · everyone else is an AI adventurer</p>
  <div class="mg-rk-me">You: <b>${me.best?arcadeShow(game,me.best):'no result yet'}</b>${me.rank?` · rank <b>#${me.rank}</b>`:''}</div>${prize}
  <ol class="mg-rk-list">${list.map(x=>`<li><span>${esc(x.name)} <small>AI</small></span><b>${arcadeShow(game,x.score)}</b></li>`).join('')}</ol></div>`)}
// Prize pet of the turn on the banner and in the ranking: its picture, "#1 = whole pet", shards for every place.
function mgPrize(slot,big){const id=ARCADE.pet(slot),p=WonderGear.familiars.find(x=>x.id===id);if(!p)return '';return `<span class="mg-prize${big?' big':''}"><img src="${petPicture(p)}" alt=""><span><b>Prize: ${esc(p.name)}</b><small>#1 whole pet · top 3: 30 shards · top 10: 20 · everyone: 5+</small></span></span>`}
function games(){preloadGameCovers();
 // The featured game of this turn is a wide banner on top (time left, your best and rank, Play, Ranking); up next
 // under it; the other six games in a 3 x 2 grid. Pet Merge off its turn shows when it returns.
 const slot=ARCADE.slot(),fid=ARCADE.game(slot),ev=MINI_GAMES.find(r=>r[0]===fid),rest=MINI_GAMES.filter(r=>r!==ev),me=arcadeMine();
 const left=partyClock(ARCADE.ends(slot)-Date.now()).replace(/ \d+s$/,''),soon=t=>partyClock(t-Date.now()).replace(/ \d+m \d+s$/,'').replace(/ \d+s$/,'');
 const pets=fid==='party'?[8,10,5].map((t,i)=>`<img class="mg-ev-pet p${i}" src="${partyArt(t)}" alt="">`).join(''):'';
 const next=[1,2].map(k=>MINI_GAMES.find(r=>r[0]===ARCADE.game(slot+k))[2]);
 $('#main').innerHTML=eagerArt(`<section class="mg-hub"><div class="mg-head"><button class="mg-back" data-back onclick="go('home')" aria-label="Back to the main screen">‹</button><h1>Mini Games</h1><button class="mg-help" onclick="miniGameRules()">${denPlain}How to play</button></div>
  <div class="mg-event ${fid==='party'?'':'cover'}" role="button" onclick="go('${fid}')"><span class="mg-ev-art">${artImage(gameArt(ev[1]),ev[2])}</span><span class="mg-ev-veil"></span>${pets}<span class="mg-ev-text"><i>EVENT · ${ARCADE.days}-DAY RANKING</i>${mgPrize(slot)}<b>${ev[2]}</b><small>${ev[3].replace(/^Event · /,'')}</small><em>Ends in ${left} · Best ${me.best?arcadeShow(fid,me.best):'—'}${me.rank?' · Rank #'+me.rank:''}</em><span class="mg-ev-btns"><span class="mg-ev-go">Play</span><span class="mg-ev-rk" onclick="event.stopPropagation();arcadeRanks()">Ranking</span></span></span></div>
  <p class="mg-next">Up next: <b>${next[0]}</b> in ${soon(ARCADE.ends(slot))}, then <b>${next[1]}</b></p>
  <div class="mg-label"><span>All games</span></div>
  <div class="mg-grid">${rest.map(([id,art,name,sub,best])=>{const shut=!arcadeOpen(id);return `<button class="mg-tile ${shut?'shut':''}" onclick="go('${id}')">${denPlain}<span class="mg-art">${id==='party'?pmCover():artImage(gameArt(art),name)}${shut?`<i class="mg-shut">Returns in ${soon(ARCADE.nextStart(id))}</i>`:''}</span>${id==='burrow'?'<i class="mg-badge">DAILY</i>':''}<b>${name}</b><small>${sub.replace(/^Event · /,'')}</small><em>${shut?'Rotating event':best()}</em></button>`}).join('')}</div></section>`);
}
// Pet Merge tile: the beach painting alone did not say what the game is (owner could not find it), so the tile shows a little
// 2 x 2 board of the chosen pet set: two alike pets on top, the bigger pets they merge into below.
function pmCover(){const t=[1,1,2,3],c=['#cfe8ff','#cfe8ff','#d6f2c8','#ffd2cc'];return `<span class="pmc">${artImage(gameArt('comp-party-bg'),'Pet Merge')}<span class="pmc-board">${t.map((n,i)=>`<span class="pmc-t" style="background:${c[i]}"><img src="${partyArt(n)}" alt=""></span>`).join('')}<i class="pmc-plus">+</i></span></span>`}
function gamesOld(){$('#main').innerHTML=eagerArt(`<div class="game-section-title">${uiIcon('castle')}<h1>Mini Games</h1><span>PLAY · WIN · GROW</span></div><div class="game-portals"><article class="game-portal"><div class="portal-illustration">${artImage('comp-party-bg','Beach party')}</div><div class="portal-shade"></div><div class="portal-game-info"><small>Event · merge the pets</small><div class="booth-title"><h2>Pet Merge</h2><span>Best score · ${fmt(S.party?.best||0)}</span></div><button class="primary" onclick="go('party')">Join the party</button></div></article><article class="game-portal"><div class="portal-illustration">${artImage('cover-jungle','Jungle Trek: Reina runs at the dragon')}</div><div class="portal-shade"></div><div class="portal-game-info"><div class="booth-title"><h2>Jungle Trek</h2><span>Best score · ${fmt(S.jungleBest||0)}</span></div><button class="primary" onclick="go('jungle')">Enter the jungle</button></div></article><article class="game-portal"><div class="portal-illustration">${artImage('pairs-cover','Harvest basket')}</div><div class="portal-shade"></div><div class="portal-game-info"><small>Match and collect</small><div class="booth-title"><h2>Harvest Pairs</h2><span>Best time · ${S.pairsBest?Pairs.clock(S.pairsBest):'—'}</span></div><button class="primary" onclick="go('pairs')">Start harvest</button></div></article><article class="game-portal"><div class="portal-illustration">${artImage('cascade-cover','Crystal tower')}</div><div class="portal-shade"></div><div class="portal-game-info"><small>Falling crystal magic</small><div class="booth-title"><h2>Crystal Cascade</h2><span>Best score · ${fmt(S.cascadeBest||0)}</span></div><button class="primary" onclick="go('cascade')">Cast the crystals</button></div></article><article class="game-portal"><div class="portal-illustration">${artImage('cover-fishing','A moon fish leaps at the line')}</div><div class="portal-shade"></div><div class="portal-game-info"><small>Moonwater Lagoon</small><div class="booth-title"><h2>Fishing</h2><span>Moonwater Lagoon</span></div><button class="primary" onclick="go('fishing')">Cast a line</button></div></article>${[{id:'defense',art:'td2-cover',title:'Castle Defense',sub:'Guard the Grove',icon:'castle',gold:800,wishes:50,xp:100},{id:'merge',art:'cover-merge-v2',title:'Dragon Merge',sub:'A Little Wonder',icon:'dragon',gold:'1,700 max',wishes:'By score',xp:'By score'},{id:'vale',art:'cover-crownfall',title:'Crownfall Vale',sub:'Castle conquest',icon:'castle',gold:450,wishes:17,xp:70}].map(g=>`<article class="game-portal"><div class="portal-illustration">${artImage(g.art,g.title+' adventure')}</div><div class="portal-shade"></div><span class="portal-emblem">${uiIcon(g.icon)}</span><div class="portal-game-info"><small>${g.sub}</small><div class="booth-title"><h2>${g.title}</h2><span>${g.id==='vale'?'Four battlefields':g.id==='merge'?'Best score · '+fmt(S.mergeBest):'Victories · '+fmt(S.defenseWins)}</span></div><div class="portal-prizes"><span>${uiIcon('gold')}${g.gold}</span><span>${uiIcon('pearl')}${g.wishes}</span><span>${uiIcon('exp')}${g.xp}</span></div><button class="primary" onclick="go('${g.id}')">${uiIcon('play')}Play</button></div></article>`).join('')}</div><button class="game-info-button" onclick="miniGameRules()">${uiIcon('quests')}How to play</button>`);}
function miniGameRules(){const p=WonderGear.familiars.find(x=>x.id===ARCADE.pet(ARCADE.slot()));howPop('What the games give',[[uiIcon('gift'),runDailyMax()+' rewarded runs a day','Gold, XP and chests. Then practice.'],[p?`<img class="hw-img" src="${petPicture(p)}" alt="">`:uiIcon('ranking'),'Event game','Changes every '+ARCADE.days+' days. #1 wins a pet.'],[howPic('bake-cover','cover'),'Kids games','Just for fun: nothing to win or lose.']],'A new day starts at 00:00 server time.')}

function gameShell(title,sub,controls,arenaActions=''){document.body.dataset.playing=screen;const inDungeon=screen==='dungeon'&&/^(DUNGEON|GUARDIAN HUNT|EXP FOREST)/.test(sub),inSpar=sub.startsWith('FRIENDLY'),inCloud=sub.startsWith('CLOUD WAR'),inRally=sub.startsWith('SKY RALLY'),inMat=sub.startsWith('MATERIAL DUNGEON'),inStage=inMat||sub.startsWith('CHALLENGE ·'),inChest=sub.startsWith('CHEST HALL');$('#main').innerHTML=`<div class="topline"><button class="dungeon-back" data-back aria-label="${inMat?'Material dungeons':inStage?'Chapter map':inRally?'Sky Rally · your contribution stays':inCloud?'City · the fight goes on':inDungeon?'Other dungeons':inSpar?'Home':'Mini Games'}" onclick="${inChest?'chhLeave()':inStage?'stgLeave()':inRally?'rallyLeave()':inCloud?'cloudCrawlLeave()':`go('${inDungeon?'dungeons':inSpar?'home':'games'}')`}">‹</button><div><p class="eyebrow">${sub}</p><h1>${title}</h1></div></div>${(inCloud||sub.includes('GUARDIAN HUNT'))&&typeof fightDock==='function'&&!(typeof tutActive==='function'&&tutActive())?fightDock():''}<div class="game-layout"><div><div class="game-hud" id="hud"></div><div class="canvas-wrap"><canvas id="game" width="720" height="520" aria-label="${title} touch game"></canvas>${arenaActions}</div></div><aside class="panel game-action-dock"><div class="controls">${controls}</div><p class="rules" id="gameHelp" hidden></p><div class="row game-panel-actions"><button class="help-btn" onclick="showGameHelp()">${uiIcon('quests')}Help</button><button id="pauseBtn" onclick="togglePause()">${uiIcon('pause')}Pause</button><button id="finishBtn" onclick="requestFinish()">${uiIcon('close')}Finish</button></div></aside></div>`}
function showGameHelp(){if(game&&!game.ended){gamePaused=true;$('#pauseBtn').innerHTML=uiIcon('play')+'Resume'}rulesPop('<h2>How to play</h2><p>'+esc($('#gameHelp').textContent)+'</p><p>Close this window and tap Resume to continue.</p>')}
function togglePause(){if(!game||game.ended)return;gamePaused=!gamePaused;paintGameHTML('#pauseBtn',uiIcon(gamePaused?'play':'pause')+(gamePaused?'Resume':'Pause'))}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!game.ended){gamePaused=true;paintGameHTML('#pauseBtn',uiIcon('play')+'Resume')}if(document.hidden&&cloudReady)syncCloud()});
function finishEarly(){if(!game||game.ended)return;if(screen==='vale')endVale(false);else if(screen==='defense')endDefense(false);else if(game.kind==='battle')endBattle(false);else endMerge(false)}
function motionAllowed(){return !(typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)&&!(typeof wowFx==='function'&&!wowFx())}
// Keeps a fight smooth on a slower iPad (2026-12-24): when pictures take longer than GAME_SLOW_MS on average, the canvas draws a step coarser
// (never below the logical size); when that does not help (power saving runs at 30 anyway), it goes back and stays. For this visit only.
const GAME_SLOW_MS=24,GAME_Q_FRAMES=50;let gameQ={max:3,lock:false};
function gameQStep(st,ms,scale){if(gameQ.lock||window.WOW_FPS===30)return false;st.n++;st.sum+=ms;if(st.n<GAME_Q_FRAMES)return false;const avg=st.sum/st.n;st.n=0;st.sum=0;
 if(st.was){const was=st.was;st.was=null;if(avg>was.avg*.9){gameQ.max=was.max;gameQ.lock=true;return true}}
 if(avg<=GAME_SLOW_MS||scale<=1.05)return false;st.was={avg,max:gameQ.max};gameQ.max=Math.max(1,scale*.78);return true}
function gameLoop(update,draw){
 const canvas=$('#game');let scaleNow=1;const qs={n:0,sum:0,was:null};
 function fitCanvas(){
  const box=canvas.getBoundingClientRect();
  // full-screen dungeon halls: 720 wide and as tall as the box (crawlView in dungeon-crawl.js)
  if(canvas.dataset?.fit==='crawl'&&box.width>0&&box.height>0){/* a wide window (iPad lying down) shows MORE of the hall, not a bigger piece of it: at least CRAWL_MIN_H logical units high */const lh=720*box.height/box.width,mh=CRAWL_MIN_H;canvas.dataset.h=String(Math.round(Math.max(mh,Math.min(1500,lh))));canvas.dataset.w=String(lh>=mh?720:Math.round(Math.min(2200,mh*box.width/box.height)));}if(box.width>0)canvas.dataset.cw=String(Math.round(box.width));
  const LW=+canvas.dataset.w||720,LH=+canvas.dataset.h||520;
  const scale=scaleNow=Math.min(gameQ.max,Math.max(1,box.width*(window.devicePixelRatio||1)/LW));
  const w=Math.round(LW*scale),h=Math.round(LH*scale);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  const ctx=canvas.getContext('2d');ctx.setTransform(w/LW,0,0,h/LH,0,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 }
 if(canvas.getContext){fitCanvas();if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(fitCanvas);observer.observe(canvas);canvas._resize=observer;}}
 let prev=0;const frame=t=>{if(!game)return;if(window.WOW_FPS===30&&prev&&t-prev<30){loop=requestAnimationFrame(frame);return}if(prev&&t-prev<200&&!gamePaused&&canvas.getContext&&gameQStep(qs,t-prev,scaleNow))fitCanvas();const dt=prev?Math.min((t-prev)/1000,game.kind==='merge'||game.kind==='defense'?.1:.035):0;prev=t;if(!gamePaused&&!game.ended)update(dt);if(!game)return;draw();if(gamePaused){const cv=$('#game'),c=cv.getContext('2d'),LW=+cv.dataset.w||720,LH=+cv.dataset.h||520;c.fillStyle='#eef6fcc4';c.fillRect(0,0,LW,LH);c.fillStyle='#5a3a10';c.font='32px WonderDisplay';c.textAlign='center';c.fillText('Adventure paused',LW/2,LH/2-5);c.fillStyle='#6a5a40';c.font='16px WonderStory';c.fillText('Tap Resume to continue',LW/2,LH/2+30)}loop=requestAnimationFrame(frame)};loop=requestAnimationFrame(frame)}
const sceneImage=typeof Image!=='undefined'?new Image():null,unitImage=typeof Image!=='undefined'?new Image():null,petImage=typeof Image!=='undefined'?new Image():null;if(sceneImage){sceneImage.src='assets/sunny-garden.webp';unitImage.src='assets/ranger-cartoon.webp';petImage.src='assets/dragon-cartoon.webp'}
// Castle Defense heroes (2026-12-09, second roster): one colour and one job each; art td2-<hero>-<level>-shoot.
// damage per hit at level 1, rate = s between attacks, range in canvas px; act coin / drum = no shot (coins / drum boost);
// shape [w, h] = cells the hero covers on the field (like the reference: 1 cell, 2 across, 2 or 3 tall).
const TOWERS=[{name:'Grumbeard',color:'#c8402a',damage:72,rate:1.7,range:380,shot:'ball',shape:[2,1]},{name:'Squallop',color:'#2f6fd8',damage:15,rate:.9,range:345,shot:'water',shape:[1,1]},
 {name:'Jingle',color:'#a07a10',damage:0,rate:4.5,range:0,act:'coin',coins:3,shape:[1,1]},{name:'Boomdig',color:'#d8701a',damage:44,rate:2.1,range:415,shot:'shell',shape:[1,3]},
 {name:'Zapquill',color:'#1aa0c8',damage:24,rate:1.1,range:370,shot:'zap',chain:2,shape:[1,2]},{name:'Thumpwick',color:'#d8407a',damage:0,rate:2.4,range:0,act:'drum',buff:.18,shape:[1,2]}];
const TOWER_ROLES=['Cannon: heavy hits','Water jet: slows zombies','Coin sack: earns coins','Mortar: area blasts','Lightning: jumps between zombies','Drum: neighbours attack faster'];
let defResume=false;
function startDefense(){defensePreload();gameShell('Guard the Grove','CASTLE DEFENSE · '+TD_MODES[tdMode()].name.toUpperCase()+' · '+TD_WAVES+' WAVES','<div id="defenseVitals" class="defense-vitals td-vitals"></div><div id="tdXp" class="td-xp"></div><div id="tdSkills" class="td-skills"></div><div id="tdPanel" class="td-panel"></div><div class="td-bottom"><button class="td-back" data-back onclick="requestFinish()" aria-label="Leave">‹</button><div id="tdActs" class="td-acts"></div></div>','<div id="tdOverlay" class="td-overlay"></div>');game={kind:'defense',mode:tdMode(),running:true,ended:false,wave:0,cleared:0,hp:12,hpMax:12,energy:TD_START_COINS,towers:[],enemies:[],shots:[],spawn:0,left:0,active:false,selected:-1,clock:0,kills:0,lvl:1,xp:0,speed:1,perks:{},perk:null,perkSel:-1,perkRef:0,perkDue:0,hand:[],save:null,sel:-1,open:tdOpenStart(),drag:null,damageBonus:(1+Math.min(.75,stats().attack/1500))*(1+stats().damageBonus/100),id:0};defenseDeal(game);if(defResume&&S.defRun&&defRunOk(S.defRun))defenseRestore(game,S.defRun);else delete S.defRun;defResume=false;$('#gameHelp').textContent='Zombies leave the crypt (top left) and walk the road to your gate (top right). Your heroes stand on the field in the middle; each covers its own shape of cells (the yellow squares on its card). Tap a card, then a cell to place it; drag a hero to move it. A card or hero dropped on an equal hero (same kind and level) makes it one level higher, up to level 5; a card dropped on a different hero swaps them, and a hero dragged onto your cards goes back to the hand. Save keeps one card for later; Refresh deals a new hand for '+TD_REFRESH+' coins; a cleared wave refills the hand. Activate starts the wave. The field starts with 3 x 3 open cells; free cell cards open more: tap one, then an empty place next to the field. Grumbeard fires cannonballs, Squallop slows, Jingle brings coins when a wave is cleared, Boomdig blasts groups, Zapquill sends jumping lightning, Thumpwick drums so the heroes next to him attack faster. Every level of the run gives a skill. Clear all '+TD_WAVES+' waves; in Ranked mode the faster you clear them, the higher your place. Your hero grants +'+Math.round((game.damageBonus-1)*100)+'% damage.';const canvas=$('#game');if(canvas.dataset){canvas.dataset.w=TDW;canvas.dataset.h=TDH;}canvas.width=TDW;canvas.height=TDH;tdPointer(canvas);tdHandDrag();updateDefenseHUD();gameLoop(updateDefense,drawDefense)}
function defenseCard(i){const g=game;if(!g||g.kind!=='defense'||g.ended||gamePaused||g.perk)return;if((g.noTapUntil||0)>performance.now())return;if(defenseSelect(g,i))updateDefenseControls()}
function defenseRefreshPick(){const g=game;if(!g||g.kind!=='defense'||g.ended||gamePaused)return;if(!defenseRefresh(g))void 0;updateDefenseHUD()}
// Field touches: with a card chosen, a tap places it; otherwise press a hero and drag it (a short tap shows its range).
// Drag a card from the hand with a finger: a picture of the card follows it, the field shows where it would land
// (green / red, lit cells for a cell card), letting go over the field places it, over Save puts it there.
function tdHandDrag(){if(window._tdHandDrag)return;window._tdHandDrag=true;let d=null;
 // The dragged card floats above the finger; the green zone is taken under the CARD'S centre (user 2026-12-10: it showed lower than the picture).
 const field=e=>{const c=$('#game');if(!c||!game)return null;const r=c.getBoundingClientRect(),x=e.clientX,y=e.clientY-(d?.ghost?d.ghost.offsetHeight/2+18:0);if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;const px=(x-r.left)*TDW/r.width,py=(y-r.top)*TDH/r.height,k=d&&(d.i===TD_HAND?game.save:game.hand[d.i]);return k&&!tdIsPlot(k)?tdCellFor(game,k.type,px,py):tdCellAt(game,px,py);};
 const end=()=>{if(d?.ghost)d.ghost.remove();if(game)game.cardDrag=null;d=null;};
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button.td-hc:not(.empty)');const g=game;if(!b||g?.kind!=='defense'||g.ended||gamePaused||g.perk)return;
  const m=/defenseCard\((\d+)\)/.exec(b.getAttribute('onclick')||'');if(!m)return;end();d={i:+m[1],sx:e.clientX,sy:e.clientY,id:e.pointerId,b,moved:false};},true);
 document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const g=game;if(!g||g.kind!=='defense'||g.ended){end();return;}
  if(!d.moved){if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<10)return;d.moved=true;const r=d.b.getBoundingClientRect();d.ghost=document.createElement('div');d.ghost.className='td-ghost';d.ghost.style.width=r.width+'px';d.ghost.style.height=r.height+'px';d.ghost.innerHTML=d.b.innerHTML;d.ghost.style.cssText+=';--td-col:'+(d.b.style.getPropertyValue('--td-col')||'#4a7a6a');document.body.appendChild(d.ghost);g.cardDrag={i:d.i,cell:null};}
  e.preventDefault();d.ghost.style.transform=`translate(${e.clientX-d.ghost.offsetWidth/2}px,${e.clientY-d.ghost.offsetHeight-18}px) scale(1.15)`;g.cardDrag={i:d.i,cell:field(e)};},{passive:false});
 const up=e=>{if(!d||e.pointerId!==d.id)return;const g=game,was=d;if(!was.moved){d=null;return;}g.noTapUntil=performance.now()+400;const cell=e.type==='pointerup'?field(e):null;
  const save=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.td-hsave');end();if(!g||g.ended||g.perk)return;
  if(cell){g.sel=was.i;const r=defensePlace(g,cell[0],cell[1]);if(!r){void 0;g.sel=-1;}}
  else if(save&&was.i<TD_HAND){g.sel=was.i;defenseSelect(g,TD_HAND);}
  updateDefenseHUD();};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);}
function tdPointer(canvas){const pt=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*TDW/r.width,y:(e.clientY-r.top)*TDH/r.height};};
 canvas.addEventListener('pointerdown',e=>{const g=game;if(g?.kind!=='defense'||g.ended||gamePaused||g.perk)return;const p=pt(e),cell=tdCellAt(g,p.x,p.y);
  // A chosen card that cannot go where the finger lands on a hero lets go of the card, and the hero can be dragged as usual
  // (user 2026-12-10: with a cell card chosen she could not move or change her heroes).
  if(tdSelCard(g)){if(!cell)return;const r=defensePlace(g,cell[0],cell[1]);if(r||!tdHeroAt(g,cell[0],cell[1])){if(!r)void 0;updateDefenseHUD();return;}g.sel=-1;updateDefenseControls();}
  const t=cell&&tdHeroAt(g,cell[0],cell[1]);if(!t){g.selected=-1;return;}g.drag={t,x:p.x,y:p.y,sx:p.x,sy:p.y,moved:false,cell};try{canvas.setPointerCapture(e.pointerId)}catch{}});
 // Over the hand strip below the field: letting go there takes the hero back into the hand (`defenseTakeBack`).
 const overHand=e=>!!document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.td-hand');
 // Off the field the hero follows the finger as a card picture (the canvas cannot draw outside itself).
 let ghost=null;const handLit=(on,e,t)=>{const h=document.querySelector('.td-hand');if(h)h.classList.toggle('takeback',!!on);
  const out=e&&t&&!tdInside(e);if(out&&!ghost){ghost=document.createElement('div');ghost.className='td-ghost';ghost.innerHTML=defenseHandCard(game,{type:t.type,level:t.level},-1).replace(/^<button[^>]*>|<\/button>$/g,'');const s=document.querySelector('.td-hc')?.getBoundingClientRect().width||64;ghost.style.cssText=`width:${s}px;height:${s}px;--td-col:${TOWERS[t.type].color}`;document.body.appendChild(ghost);}
  if(!out&&ghost){ghost.remove();ghost=null;}if(ghost)ghost.style.transform=`translate(${e.clientX-ghost.offsetWidth/2}px,${e.clientY-ghost.offsetHeight-18}px) scale(1.15)`;};
 const tdInside=e=>{const r=canvas.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;};
 canvas.addEventListener('pointermove',e=>{const g=game,d=g?.drag;if(!d)return;const p=pt(e);d.x=p.x;d.y=p.y;d.cell=tdCellFor(g,d.t.type,p.x,p.y+10-tdShape(d.t.type)[1]*TD_PITCH/2,d.t);if(Math.hypot(p.x-d.sx,p.y-d.sy)>10)d.moved=true;if(d.moved)handLit(overHand(e),e,d.t);});
 const up=e=>{const g=game,d=g?.drag;if(!d)return;g.drag=null;handLit(false);if(!d.moved){g.selected=g.towers.indexOf(d.t);void 0;updateDefenseControls();return;}
  if(e.type==='pointerup'&&overHand(e)){if(!defenseTakeBack(g,d.t))void 0;updateDefenseHUD();return;}
  if(d.cell&&!defenseMoveHero(g,d.t,d.cell[0],d.cell[1]))void 0;g.selected=-1;updateDefenseHUD();};
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',e=>{handLit(false);if(game)game.drag=null;});}
function defensePerk(i){const g=game;if(!g||g.kind!=='defense'||g.ended||!g.perk)return;if(g.perkSel===i){defensePerkConfirm();return;}g.perkSel=i;updateDefenseControls()}
function defensePerkConfirm(){const g=game;if(!g||g.kind!=='defense'||g.ended||!g.perk)return;if(defenseConfirmPerk(g))updateDefenseHUD();else void 0}
function defensePerkRefreshBtn(){const g=game;if(!g||g.kind!=='defense'||g.ended||!g.perk)return;if(!defensePerkRefresh(g))void 0;updateDefenseHUD()}
function defenseSpeed(){const g=game;if(!g||g.kind!=='defense')return;g.speed=g.speed===2?1:2;updateDefenseControls()}
function defenseSkillInfo(id){const g=game,v=TD_PERKS.find(p=>p.id===id);if(!g||!v)return;toast(v.name+' ×'+tdPerk(g,id)+' · '+v.text)}
function nextWave(){if(!game||game.kind!=='defense'||game.active||game.ended||gamePaused||game.perk)return;if(!game.towers.length){void 0;return;}game.sel=-1;game.wave++;game.left=defenseFoeCount(game.wave);game.spawn=.4;game.active=true;game.banner={text:'WAVE '+game.wave+(game.wave%TD_BOSS_EVERY===0?' · BOSS APPROACHING':' · DEFEND THE CRYSTAL'),life:1.9};const wb=$('#waveBtn');if(wb)wb.disabled=true;updateDefenseHUD()}
function updateDefenseHUD(){if(!game)return;paintGameHTML('#defenseVitals',metric('laurel','Score',fmt(game.score||0))+metric('ranking','Time',clockText(game.clock))+metric('castle','Wave',game.wave+' / '+TD_WAVES)+metric('health','Gate',game.hp+' / '+game.hpMax)+metric('gold','Coins',game.energy));paintGameHTML('#hud',metric('laurel','Score',fmt(game.score||0))+metric('ranking','Time',clockText(game.clock))+metric('castle','Wave',game.wave+' / '+TD_WAVES)+metric('health','Gate',game.hp+' / '+game.hpMax)+metric('gold','Coins',game.energy)+metric('dungeons','Defeated',game.kills));updateDefenseControls();}

// Castle Defense ranks by time (2026-12-21, user: "all 20 waves by time; the faster you clear it, the higher the place"): only a Ranked run that
// clears all TD_WAVES counts, its clock (build time between waves included, pauses excluded) is the result (`S.defenseClear`). Points stay for the pass.
function clockText(sec){const t=Math.floor(sec);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function defensePoints(g,e){return e.boss?200:10*g.wave}
let defenseClockShown=-1;
function defenseClockTick(g){const t=Math.floor(g.clock);if(t!==defenseClockShown&&!g.ended){defenseClockShown=t;updateDefenseHUD()}}
function defenseClearRecord(g){g.clear=Math.round(g.clock*10)/10;const record=!S.defenseClear||g.clear<S.defenseClear;if(record)S.defenseClear=g.clear;g.record=record;
 if(S.arcade&&S.arcade.game==='defense'&&S.arcade.best<300)delete S.arcade.best;arcadeScore('defense',g.clear);}
// Daily rewarded runs (2026-11-27, economy map): games without their own daily limit pay only RUN_DAILY runs a UTC
// day each; later runs are practice (no gold, wishes, XP or materials). Optional save field S.runs {day, n{game:count}}.
// A kept Crystal Cascade run (cascade.js): g = the well row by row ('.' empty, 0-6 a crystal), p the falling kind, q the queue, s score, l rows, v level, c streak, o chests opened.
function casRunOk(v){const n=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;return v===undefined||!!v&&typeof v==='object'&&typeof v.g==='string'&&/^[.0-6]{200}$/.test(v.g)&&n(v.p,0,6)&&Array.isArray(v.q)&&v.q.length<=20&&v.q.every(x=>n(x,0,6))&&n(v.s,0,1e9)&&n(v.l,0,1e6)&&n(v.v,1,1e5)&&n(v.c,-1,1e5)&&n(v.o,0,3)}
// Hoisted for validRuns(): valid() runs when the save loads, before these constants exist.
function runGames(){return ['defense','merge','spar','vale','trek','blocks','glide','swarm','dash','isle','glass']}
function runDailyMax(){return 2}
const RUN_DAILY=runDailyMax(),RUN_GAMES=runGames();
function runDay(now=Date.now()){const d=new Date(now).toISOString().slice(0,10);if(!S.runs||S.runs.day!==d)S.runs={day:d,n:{}};return S.runs}
function runsLeft(k,now){return Math.max(0,RUN_DAILY-(runDay(now).n[k]||0))}
function runTake(k,now){if(!runsLeft(k,now))return false;const v=runDay(now);v.n[k]=(v.n[k]||0)+1;return true}
function validRuns(v){return v===undefined||!!v&&typeof v==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(v.day)&&!!v.n&&typeof v.n==='object'&&Object.entries(v.n).every(([k,n])=>runGames().includes(k)&&Number.isInteger(n)&&n>=0&&n<=runDailyMax())}
const PRACTICE_NOTE='<p class="wr-practice">Practice run: today\'s '+RUN_DAILY+' rewarded runs are used. Rewards return at 00:00 UTC.</p>';
// A long defense is never lost to a reload (2026-12-25): the run is kept after every cleared wave, S.defRun; the lobby offers Continue. Kept when the page hides between
// waves too; hidden in the middle of a wave, that wave starts again (the clock runs on, so a Ranked time stays honest).
function defCard(c){return !c?null:c.plot!=null?[-1,c.plot]:[c.type,c.level]}
function defCardBack(c){return !c?null:c[0]===-1?{plot:c[1]}:{type:c[0],level:c[1]}}
function defenseKeep(g=game,write=true){if(!g||g.kind!=='defense'||g.ended||!g.cleared||g.cleared>=TD_WAVES)return;if(g.active){if(S.defRun)S.defRun.c=Math.round(g.clock*10)/10}
 else S.defRun={m:g.mode,w:g.cleared,h:Math.round(g.hp),H:g.hpMax,e:Math.round(g.energy),t:g.towers.map(t=>[t.type,t.level,t.row,t.col]),o:Array.from({length:TD_ROWS*TD_COLS},(_,i)=>g.open[i]?1:0).join(''),d:g.hand.map(defCard),v:defCard(g.save),c:Math.round(g.clock*10)/10,k:g.kills,l:g.lvl,x:Math.round(g.xp),p:{...g.perks},q:(g.perkDue||0)+(g.perk?1:0),s:g.score||0};
 if(write)save()}
function defRunOk(v){const n=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,card=c=>c===null||Array.isArray(c)&&c.length===2&&n(c[0],-1,9)&&n(c[1],c[0]===-1?0:1,9);return v===undefined||!!v&&typeof v==='object'&&['kid','normal','ranked'].includes(v.m)&&n(v.w,1,19)&&n(v.h,1,99)&&n(v.H,1,99)&&n(v.e,0,1e6)&&Array.isArray(v.t)&&v.t.length<=40&&v.t.every(t=>Array.isArray(t)&&t.length===4&&n(t[0],0,9)&&n(t[1],1,5)&&n(t[2],0,9)&&n(t[3],0,9))&&typeof v.o==='string'&&/^[01]{10,99}$/.test(v.o)&&Array.isArray(v.d)&&v.d.length<=5&&v.d.every(card)&&card(v.v)&&Number.isFinite(v.c)&&v.c>=0&&v.c<1e6&&n(v.k,0,1e6)&&n(v.l,1,999)&&n(v.x,0,1e6)&&!!v.p&&typeof v.p==='object'&&Object.entries(v.p).every(([k,x])=>/^[a-z]{2,8}$/.test(k)&&n(x,0,20))&&n(v.q,0,50)&&n(v.s,0,1e9)}
function defenseRestore(g,v){if(!TD_MODES[v.m]||v.o.length!==TD_ROWS*TD_COLS||v.t.some(t=>!TOWERS[t[0]]))return false;Object.assign(g,{mode:v.m,wave:v.w,cleared:v.w,hp:v.h,hpMax:v.H,energy:v.e,open:[...v.o].map(x=>x==='1'),clock:v.c,kills:v.k,lvl:v.l,xp:v.x,perks:{...v.p},perkDue:v.q,score:v.s,hand:v.d.map(defCardBack).filter(Boolean),save:defCardBack(v.v),sel:-1});
 g.towers=v.t.map(([type,lv,row,col])=>{const t={type,level:lv,row,col,cd:.2,shotAt:-100,face:1};tdSeat(g,t);return t});defenseNextPerk(g);return true}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden)defenseKeep()});
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('pagehide',()=>defenseKeep());
function endDefense(won){const g=game;if(!g||g.ended)return;delete S.defRun;g.ended=true;g.running=false;g.won=won;updateDefenseControls();const kid=g.mode==='kid',paid=!kid&&(won||g.cleared>0)&&(typeof DefLobby!=='undefined'?DefLobby.take(S):runTake('defense'));g.practice=!kid&&(won||g.cleared>0)&&!paid;g.kidRun=kid;const gold=!paid?0:won?1500:g.cleared*45,tickets=!paid?0:won?80:Math.round(g.cleared*2.4),xp=!paid?0:won?160:g.cleared*6;if(won&&!kid)S.defenseWins++;if(won&&g.mode==='ranked')defenseClearRecord(g);if(!kid&&typeof DefLobby!=='undefined')DefLobby.record(S,g.score||0);const gearReward=paid?globalThis.WonderGear.grant(S,'defense',won):null;const earned=gain(gold,tickets,xp);defenseResult(g,won,gold,tickets,earned.xp,gearReward)}
// Result window (shared resultShow): stars = won under DEFENSE_STARS[0] seconds (3), under DEFENSE_STARS[1] (2), won (1);
// target (2), won (1); a loss shows no stars.
const DEFENSE_STARS=[780,960];
function defenseResult(g,won,gold,tickets,xp,gear){if(typeof document.getElementById!=='function')return;const tile=(icon,n,name,hue,i)=>`<span class="wr-prize" style="--rarity:${hue};--d:${1.4+i*.15}s">${icon}<b>${n}</b><small>${name}</small></span>`;
 const stars=won?(g.clock<DEFENSE_STARS[0]?3:g.clock<DEFENSE_STARS[1]?2:1):0;
 const ranked=g.mode==='ranked'&&won,mine=ranked&&ARCADE.game(ARCADE.slot())==='defense'?arcadeMine():null;
 resultShow({win:won,title:won?(g.kidRun?'Well done!':'Victory!'):'The grove holds',kicker:(g.mode==='ranked'?'Ranked · ':'')+'Guard the Grove · '+g.cleared+' of '+TD_WAVES+' waves',stars,score:ranked?null:g.score||0,label:'Points',
  body:(ranked?`<div class="td-clear"><small>Clear time${g.record?' · new best!':''}</small><b>${clockText(g.clock)}</b></div><p class="wr-line">Best clear ${clockText(S.defenseClear||g.clock)}${mine&&mine.rank?' · place '+mine.rank+' in the ranking':' · the faster, the higher your place'}</p>`:`<p class="wr-line">${won?'All '+TD_WAVES+' waves in '+clockText(g.clock)+(g.record?' · new best':''):'Defeated '+g.kills+' · '+clockText(g.clock)}</p>`)+(gold||tickets||xp?`<div class="wr-prizes">${tile(uiIcon('gold'),'+'+fmt(gold),'Gold','#ffcf5a',0)}${tile(uiIcon('pearl'),'+'+tickets,'Moon Pearls','#8fc4ef',1)}${tile(uiIcon('exp'),'+'+xpFmt(xp),'XP','#8fd0ff',2)}</div>`:g.kidRun?'<p class="wr-practice">Kids mode · just for fun</p>':g.practice?(typeof DefLobby!=='undefined'?DefLobby.practiceNote():PRACTICE_NOTE):'<p class="wr-practice">Clear a wave to earn rewards. Try again!</p>')+(gear?`<div class="rewards td-gear">${equipmentRewardHtml(gear)}</div>`:''),
  buttons:[['Play again','gold',"openScreen('defense')"],['Lobby','violet',"openScreen('defenseLobby')"]]});}
// Ten eggs (2026-12-12, user: "8 eggs is too easy for Emilio, he finishes in 7 minutes; add levels up to 9-10"): Starfire and Rainbow
// crystal sit between Dragon heart and the hatching Celestial dragon, which stays the finale. Eggs are a little smaller so ten fit.
// Fourteen steps (2026-12-29, user: "Emilio gets to the 10th without trouble; something harder", then "it may stay unfinished, it is interesting when there is
// still somewhere to go"): 10 = Midnight egg, 11 = Golden egg, 12 = the emerald dragon hatches (MERGE_BORN, counted from 0: from here on the run is a WIN, it goes
// on), 13 = the blossom dragon flies, 14 = the white-gold Celestial Dragon (the finale). Every step has its own strong colour (user: "when they look alike you get mixed up").
// Drops rise with the best egg made, so the last steps do not take four times as long.
const MERGE_BORN=11,MERGE_RICH=9,MERGE_DROP_STEPS=[[12,6,7],[11,5,7],[10,4,6],[9,4,5],[8,3,4],[6,2,3],[5,1,3],[0,0,2]];
function mergeDragonName(k){return EGGS[k].name+'!'}
function mergeDropTier(g){const t=g&&g.top||0,[,lo,hi]=MERGE_DROP_STEPS.find(([at])=>t>=at);return lo+Math.floor(Math.random()*(hi-lo+1))}
// Big eggs smaller (2026-12-21, user: "Emilio only reaches the 9th egg, two 9s never find room; the 7th, 8th are too big"): from the Sun egg on the radius grows
// ~6-7 a step instead of 8-16 (was 46 / 55 / 65 / 77 / 90 / 106), so two Rainbow crystals fit side by side in the nest.
// The size starts anew at step 10 (2026-12-29, her idea: "always smaller and they become dots; one of them suddenly shrinks to half, and from there they grow again"): 1-9 grow
// 22 ... 75, the Midnight egg is packed together to 38, then 52, 74, 97 and the last dragon 112 (it ends the run). The nest is free again just when it was full.
const EGGS=[{r:22,c:'#91ed91',name:'Dewdrop'},{r:27,c:'#70d9ff',name:'Sky pearl'},{r:33,c:'#c99cff',name:'Moon egg'},{r:39,c:'#ff9fc6',name:'Blossom egg'},{r:46,c:'#ffcf60',name:'Sun egg'},{r:53,c:'#70eedb',name:'Aurora egg'},{r:60,c:'#ad83ff',name:'Dragon heart'},{r:67,c:'#ff7a5a',name:'Starfire egg'},{r:75,c:'#d8c8ff',name:'Rainbow crystal'},{r:38,c:'#8f9be6',name:'Midnight egg'},{r:52,c:'#ffd257',name:'Golden egg'},{r:74,c:'#7fe6cf',name:'Emerald Dragon'},{r:97,c:'#ff7fc4',name:'Blossom Dragon'},{r:112,c:'#ffe6a6',name:'Celestial Dragon'}];
function startMerge(){gameShell('Dragon Merge','TOUCH TO DROP AN EGG',`<div class="next-egg-card"><p class="eyebrow">NEXT EGG</p><div id="nextEgg"></div></div><div id="eggJourney" class="egg-journey" aria-label="Dragon evolution"></div><button class="primary" id="dropEgg" onclick="mergeDrop()">${uiIcon('dragon')}Drop egg</button><button id="mergeBreeze" onclick="mergeNudge()">${uiIcon('wind')}Gentle breeze · 1 per run</button>`);{const n=nestPick(),cv=$('#game'),up=n.W!==720;if(up&&cv?.dataset){cv.dataset.w=n.W;cv.dataset.h=n.H}$('#main').classList?.toggle?.('nest-up',up)}game={kind:'merge',running:true,ended:false,balls:[],score:0,next:mergeDropTier(),queued:mergeDropTier(),top:0,dropX:NEST.W/2,cooldown:0,overflow:0,clock:0,nudged:false,won:false,fx:[]};$('#gameHelp').textContent='Drag or tap above the nest to aim. Release to drop. Matching eggs merge on contact. Keep the stack low. At step 12 a dragon hatches: that is a win, and two more dragons wait above it. Tap Collect to keep your earned rewards.';const canvas=$('#game');let activePointer=null;const aim=e=>{const r=canvas.getBoundingClientRect();game.dropX=nestDropX((e.clientX-r.left)*NEST.W/r.width,EGGS[game.next].r)};canvas.addEventListener('pointerdown',e=>{if(!game||game.kind!=='merge'||gamePaused||game.ended||activePointer!==null)return;activePointer=e.pointerId;aim(e);canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(e.pointerId===activePointer&&game?.kind==='merge')aim(e)});canvas.addEventListener('pointerup',e=>{if(e.pointerId===activePointer&&game?.kind==='merge'){activePointer=null;aim(e);mergeDrop()}});canvas.addEventListener('pointercancel',e=>{if(e.pointerId===activePointer)activePointer=null});mergeHUD();gameLoop(updateMerge,drawMerge);if(S.mergeRun&&mergeRunOk(S.mergeRun)&&S.mergeRun.b.length){mergeUnpack(game,S.mergeRun);mergeAskContinue()}}
function mergeHUD(){const g=game;paintGameHTML('#hud',metric('laurel','Score',fmt(g.score))+metric('ranking','Best',fmt(S.mergeBest))+metric('gold','Gold',fmt(mergeReward(g).gold)));paintGameHTML('#nextEgg',`<span class="egg-preview generated-egg-preview" style="--egg-col:${g.queued%4};--egg-row:${Math.floor(g.queued/4)}"></span><strong>${EGGS[g.queued].name}</strong>`);updateMergeControls();}

function mergeDrop(){const g=game;if(!g||g.kind!=='merge'||g.ended||gamePaused||g.cooldown>0)return;const k=g.next,r=EGGS[k].r;g.drops=(g.drops||0)+1;g.balls.push({x:nestDropX(g.dropX,r),y:80,r,k,vx:0,vy:0,age:0,angle:0,spin:0,squash:0,pop:.55});if(typeof mergePaint==='function')mergePaint(g,0,nestDropX(g.dropX,r),80,r*3,.4);g.next=g.queued;g.queued=mergeDropTier(g);g.cooldown=.65;mergeHUD();mergeKeep()}
// The run is kept in the save (2026-12-25, user: "I had two 9s and it threw me out"): a reload, leaving the screen or a closed iPad never loses the nest.
// S.mergeRun {b:[[x, y share of the nest, kind]], s score, n next, q queued, t best kind, d breeze used, c drops}. Written at most every MERGE_KEEP_MS, and when the page hides or she leaves.
const MERGE_KEEP_MS=6000;let mergeKeptAt=0;
function mergeKeep(now=false){const g=game;if(!g||g.kind!=='merge'||g.ended||!g.drops)return;if(!now&&Date.now()-mergeKeptAt<MERGE_KEEP_MS)return;mergeKeptAt=Date.now();S.mergeRun=mergePack(g);save()}
function mergePack(g){return {b:g.balls.slice(0,120).map(b=>[Math.round((b.x-NEST.L)/(NEST.R-NEST.L)*1e4)/1e4,Math.round(b.y/NEST.H*1e4)/1e4,b.k]),s:g.score,n:g.next,q:g.queued,t:g.top||0,d:g.nudged?1:0,c:g.drops||0}}
function mergeRunOk(v){const EGGS_TOP=13/* EGGS.length - 1; valid() runs before EGGS exists */,n=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;return v===undefined||!!v&&typeof v==='object'&&Array.isArray(v.b)&&v.b.length<=120&&v.b.every(b=>Array.isArray(b)&&b.length===3&&b[0]>=-.2&&b[0]<=1.2&&b[1]>=-.2&&b[1]<=1.2&&n(b[2],EGGS_TOP))&&n(v.s,1e9)&&n(v.n,EGGS_TOP)&&n(v.q,EGGS_TOP)&&n(v.t,EGGS_TOP)&&n(v.d,1)&&n(v.c,1e6)}
function mergeUnpack(g,v){g.balls=v.b.map(([x,y,k])=>{const b={x:NEST.L+x*(NEST.R-NEST.L),y:y*NEST.H,r:EGGS[k].r,k,vx:0,vy:0,age:0,angle:0,spin:0,squash:0};constrainEgg(b);return b});g.score=v.s;g.next=v.n;g.queued=v.q;g.top=v.t;g.nudged=!!v.d;g.drops=v.c;g.lastMergeAt=-100;mergeHUD()}
function mergeAskContinue(){const g=game,v=S.mergeRun;gamePaused=true;const best=EGGS[Math.max(0,...v.b.map(b=>b[2]))].name;popup(`<div class="leave-pop"><span class="leave-ico">${uiIcon('dragon')}</span><h2>Your nest is waiting</h2><p>${fmt(v.s)} points · best: ${best}<br>A new game gives this nest up.</p><div class="leave-actions"><button class="leave-stay" onclick="$('#modal').close()">${denPlain}${uiIcon('play')}Continue</button><button class="leave-go" onclick="mergeFresh()">${denPlain}New game</button></div></div>`);$('#modal').classList.add('leave-modal');$('#modal').addEventListener('close',()=>{if(game===g&&!g.ended)gamePaused=false},{once:true})}
function mergeFresh(){delete S.mergeRun;save();if(game?.kind==='merge')game.ended=true;$('#modal').close();gamePaused=false;openScreen('merge')}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden)mergeKeep(true)});
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('pagehide',()=>mergeKeep(true));
function mergeCollectAsk(){const g=game;if(!g||g.kind!=='merge'||g.ended||g.finale)return;if(!g.score){endMerge(false);return}const was=gamePaused;gamePaused=true;const gold=mergeReward(g).gold;popup(`<div class="leave-pop"><span class="leave-ico">${uiIcon('gold')}</span><h2>End this nest?</h2><p>You get ${fmt(gold)} gold now.<br>${mergeNextGoal(g.top||0)}</p><div class="leave-actions"><button class="leave-stay" onclick="$('#modal').close()">${denPlain}${uiIcon('play')}Keep playing</button><button class="leave-go" onclick="mergeCollect()">${denPlain}Collect</button></div></div>`);$('#modal').classList.add('leave-modal');$('#modal').addEventListener('close',()=>{if(game===g&&!g.ended)gamePaused=was},{once:true})}
function mergeNextGoal(top){const k=top<MERGE_BORN?MERGE_BORN:top+1;return k<EGGS.length?'The '+EGGS[k].name+' at step '+(k+1)+' brings more.':''}
function mergeCollect(){$('#modal').close();gamePaused=false;endMerge(false)}
function mergeNudge(){const g=game;if(!g||g.kind!=='merge'||g.ended||gamePaused)return;if(g.nudged){toast('The breeze has already visited');return}g.nudged=true;miniEvent(g,NEST.W/2,NEST.H/2,'A gentle breeze','#b9f3e7');for(const b of g.balls){b.vx+=(Math.random()-.5)*160;b.vy-=70}updateMergeControls();toast('A gentle breeze stirs the nest')}
function drawEgg(c,x,y,r,k,glow){generatedEgg(c,x,y,r,k,glow);}
function endMerge(won){const g=game;if(!g||g.ended)return;if(g.finale||(g.top||0)>=MERGE_BORN)won=true;delete S.mergeRun;g.ended=true;g.running=false;g.won=won;updateMergeControls();S.mergeBest=Math.max(S.mergeBest,g.score);arcadeScore('merge',g.score);const paid=g.score>0&&runTake('merge'),prizes=paid?mergeReward(g):{gold:0,wishes:0,xp:0},gold=prizes.gold,tickets=prizes.wishes,xp=prizes.xp;const gearReward=paid?globalThis.WonderGear.grant(S,'merge',won,g.score):null;const earned=gain(gold,tickets,xp);
 const tile=(icon,n,name,hue,i)=>`<span class="wr-prize" style="--rarity:${hue};--d:${1.4+i*.15}s">${icon}<b>${n}</b><small>${name}</small></span>`,top=g.balls.reduce((m,b)=>Math.max(m,b.k),g.top||0),stars=won?3:g.score>=1500?2:g.score>=500?1:0;
 resultShow({win:won,title:won?mergeDragonName(top):top>=MERGE_RICH?'So close!':'Nice try!',kicker:(won?'Step ':EGGS[top].name+' · step ')+(top+1)+' of '+EGGS.length,stars,score:g.score||0,label:'Points',
  body:(paid&&(gold||tickets||xp)?`<div class="wr-prizes">${tile(uiIcon('gold'),'+'+fmt(gold),'Gold','#ffcf5a',0)}${tile(uiIcon('pearl'),'+'+tickets,'Moon Pearls','#8fc4ef',1)}${tile(uiIcon('exp'),'+'+xpFmt(earned.xp),'XP','#8fd0ff',2)}</div>`:(g.score>0?PRACTICE_NOTE:'<p class="wr-practice">Merge a few eggs to earn rewards. Try again!</p>'))+(gearReward?`<div class="rewards td-gear">${equipmentRewardHtml(gearReward)}</div>`:''),
  buttons:[['Play again','gold',"openScreen('merge')"],['Mini Games','violet',"openScreen('games')"]]});}
// Journal (rebuilt 2026-12-24): the hero's card, the save, and the test tools; the second Hall of Wonders list and the long cloud text are gone.
async function settings(){const st=(n,l)=>`<li><b>${n}</b><span>${l}</span></li>`,face=typeof reinaFaceUrl==='function'&&reinaFaceUrl();
 $('#main').innerHTML=`<div class="qj-room jr-room"><div class="qj-top"><button data-back onclick="go('home')" aria-label="Back">‹</button><h1>Journal</h1></div><div class="qj-list">
 <section class="jr-card jr-hero"><span class="jr-face"><img src="${face||artPath('reina-avatar')}" alt=""></span><div><label>Hero name<input id="heroName" maxlength="24" value="${esc(heroNm())}"></label><button class="qj-btn gold" onclick="rename()">${denPlain}Save name</button></div>
 <ul>${st(level(),'Level')}${st(fmt(S.dungeonWins||0),'Guardians beaten')}${st(fmt(S.defenseWins||0),'Castles defended')}${st(fmt(S.mergeBest||0),'Dragon Merge best')}</ul></section>
 <section class="jr-card"><h2>Your save</h2><p id="cloudState">${esc(cloudStatus)}</p><div class="jr-btns"><button class="qj-btn" onclick="syncCloud(true)">${denPlain}Sync now</button><button class="qj-btn" onclick="downloadSave()">${denPlain}Export</button><button class="qj-btn" onclick="$('#importFile').click()">${denPlain}Import</button></div><input type="file" id="importFile" accept=".json,application/json" hidden onchange="importSave(this)"><p class="jr-note">Export makes a backup file you can keep.</p><div id="conflictActions"></div></section>
 <div class="jr-tools">${typeof location!=='undefined'&&new URLSearchParams(location.search).get('debug')==='1'?`<section class="panel" style="margin-top:18px"><p class="eyebrow">FREE PROTOTYPE GIFT</p><h2>More room to explore.</h2><p>Unlimited test gifts. No payment, no advertisements.</p><button class="primary" onclick="testGift()">Claim 3,000 gold + 1,000 Moon Pearls</button></section>`:''}${levelToolOn()?`<section class="panel" style="margin-top:18px"><p class="eyebrow">TEST TOOL</p><h2>Set hero level</h2><p>Jumps to a level (1-1500) to test the rooms that open at Lv. 100 ... 1500. Keeps everything else.</p><div class="row"><input id="testLevel" type="number" min="1" max="1500" value="${level()}" style="max-width:110px;background:#fffaf0;color:#4a3410;border:1px solid #e3c577"><button class="primary" onclick="testSetLevel(+$('#testLevel').value)">Set level</button>${[300,900,1100,1500].map(n=>`<button onclick="testSetLevel(${n})">Lv. ${n}</button>`).join('')}</div><h2 style="margin-top:14px">Cloud War map</h2><p>Shows a war of 2, 3 or 4 factions now (normally it changes every Monday).</p><div class="row">${[2,3,4].map(n=>`<button onclick="testCloudMap(${n})">${n} factions</button>`).join('')}<button onclick="testCloudMap(5)">Twin Sanctums</button><button onclick="testCloudMap(6)">Four Sanctums</button><button onclick="testCloudMap(0)">By week</button></div></section>`:''}</div></div></div>`;faceWhenReady('.jr-face img','settings');if(cloudBlocked)showConflict()}
function rename(){const n=(typeof Heroes!=='undefined'?Heroes.cleanName($('#heroName').value):$('#heroName').value.trim());if(!n){toast('Please enter a name');return}if(typeof Heroes!=='undefined'&&(Heroes.rudeName(n)||Heroes.rudeName($('#heroName').value))){toast('This name is not allowed. Choose another one.');return}S.name=n.slice(0,24);save();toast('Hero name saved')}
// Test tool: set the hero level. On with ?debug=1, or in the chat preview (its page sets window.WOW_LEVEL_TOOL).
// Test purchases (payment NOT connected): ?debug=1, or the chat preview where the owner plays with free test purchases (window.WOW_TEST_PAY).
function wowTestPay(){try{if(typeof TestLog!=='undefined'&&typeof S!=='undefined'&&S&&!TestLog.canPay(S))return false;return new URLSearchParams(location.search).get('debug')==='1'||window.WOW_TEST_PAY===true}catch(e){return false}}
function levelToolOn(){try{if(globalThis.WOW_SERVER||typeof S!=='undefined'&&S&&S.test)return false;return new URLSearchParams(location.search).get('debug')==='1'||window.WOW_LEVEL_TOOL===true}catch(e){return false}}
// Stars 11-20 of room looks (Aegis, Sunring, Hallowed Weapon, Ascent rooms) are little golden wings, our own symbol (user 2026-12-16; were moons).
// Our own star symbols (user 2026-12-16): stars 1-10 golden feathers, 11-20 golden wings, 21-30 winged crowns.
function pipKind(n){return n>20?'crown':n>10?'wing':'feather'}
function pipImg(k){return '<img class="wpip pip-'+k+'" src="'+artPath('ui-pip-'+k)+'" alt="'+k+'">'}
function wingPip(){return pipImg('wing')}
function pipRow(lit,len=10){const k=pipKind(lit),on=lit-(k==='crown'?20:k==='wing'?10:0);return '<div class="wg-stars pips-'+k+'">'+Array.from({length:len},(_,i)=>'<i class="'+(i<on?'on':'')+'">'+pipImg(k)+'</i>').join('')+'</div>'}
function pipBadge(n){const k=pipKind(n);return (n-(k==='crown'?20:k==='wing'?10:0))+pipImg(k)}
function testCloudMap(n){try{n?localStorage.setItem('wow-cloud-map',n):localStorage.removeItem('wow-cloud-map')}catch{}go('cloudWar')}
function testSetLevel(n){n=Math.max(1,Math.min(1500,Math.floor(+n)||1));S.xp=WonderProgress.xpAt(n);S.xpc=WonderProgress.curve;delete S.srv;save();toast('Level set to '+n+'.');settings()}
function testGift(){gain(3000,5000,0);toast('Test gift received. Have fun exploring!')}
function downloadSave(){const b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='wings-of-wonder-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
async function importSave(input){const f=input.files?.[0];if(!f)return;try{if(f.size>400000)throw Error();const s=repairSave(JSON.parse(await f.text()));if(!s)throw Error();modal(`<h2>Restore this adventure?</h2><p>${esc(s.name)} · Level ${globalThis.WonderProgress.level(s.xp)} · ${s.owned.length} wonders<br>Your current progress will be replaced.</p><button class="primary" id="confirmImport">Restore save</button>`);$('#confirmImport').onclick=()=>{s.revision=cloudRevision;S=normalizeAdventure(s);save();$('#modal').close();settings();toast('Adventure restored')};}catch{toast('This save file is invalid or incompatible.')}input.value=''}
const startupState=JSON.stringify(S);
function comparable(s){const c={...s};delete c.revision;delete c.updated;return JSON.stringify(c)}
async function initCloud(){try{const r=await fetch('/api/save');if(!r.ok)throw Error();const b=await r.json();cloudRevision=b.revision||0;if(b.save&&valid(b.save)){const remote=normalizeAdventure(b.save);if(comparable(remote)!==comparable(S)){const untouched=JSON.stringify(S)===startupState&&S.updated===0&&!game;if(untouched){S=remote;S.revision=b.revision;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}else{cloudBlocked=true;cloudStatus='Different local and cloud adventures found. Choose which to keep in your journal.'}}}cloudReady=true;cloudStatus=cloudBlocked?cloudStatus:'Cloud connected · progress saved to your account';if(!game)render();else wallet();if(!cloudBlocked)syncCloud();else{if(screen==='settings')showConflict()}}catch{cloudStatus='Local save active. Cloud connection is not available yet.';if(screen==='settings')settings()}}
async function syncCloud(manual=false){if(manual&&!cloudReady){await initCloud();if(!cloudReady){toast(cloudStatus);return false}}if(!cloudReady||cloudBusy||cloudBlocked){if(manual&&!cloudBlocked)toast(cloudStatus);if(cloudBlocked&&screen==='settings')showConflict();return false}cloudBusy=true;const data=JSON.parse(JSON.stringify(S)),snapshot=data.updated;try{const r=await fetch('/api/save',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({save:data,revision:cloudRevision})});if(r.status===409){cloudBlocked=true;cloudStatus='Another device saved newer progress. Choose which adventure to keep.';if(screen==='settings')showConflict();return false}if(!r.ok)throw Error();const b=await r.json();cloudRevision=b.revision;S.revision=b.revision;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}cloudStatus='Cloud saved · '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});if(manual)toast('Cloud save complete');if(S.updated!==snapshot)setTimeout(syncCloud,1000);return true}catch{cloudStatus='Cloud temporarily unavailable. Your local save is safe.';if(manual)toast(cloudStatus);return false}finally{cloudBusy=false;if($('#cloudState'))$('#cloudState').textContent=cloudStatus}}
function showConflict(){if(!$('#conflictActions'))return;$('#cloudState').textContent=cloudStatus;$('#conflictActions').innerHTML='<button onclick="resolveCloud(false)">Use cloud adventure</button> <button onclick="resolveCloud(true)">Keep this device adventure</button>'}
async function resolveCloud(keepLocal){try{const r=await fetch('/api/save');if(!r.ok)throw Error();const b=await r.json();cloudRevision=b.revision;if(!keepLocal&&valid(b.save)){S=normalizeAdventure(b.save);S.revision=b.revision;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}cloudBlocked=false;cloudStatus='Cloud connected';wallet();if(keepLocal){S.updated=Date.now();await syncCloud()}settings();toast('Save conflict resolved')}catch{toast('Cannot reach the cloud. Try again later.')}}
async function loadLeaderboard(){await loadRankingPlayers();if(!$('#leaderboard'))return;$('#leaderboard').innerHTML=rankingMarkup(true);}

async function publishProfile(){if(!cloudReady||cloudBlocked){toast('Connect and sync your cloud save first');return}if(!await syncCloud()){toast('Save to the cloud before sharing your hero.');return}try{const r=await fetch('/api/leaderboard',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});if(!r.ok)throw Error();toast('Your hero joined the Hall of Wonders');loadLeaderboard()}catch{toast('The hall is unavailable. Please try again.')}}
{const back=globalThis.location?.search?null:resumeScreen();if(back){screen=back;try{render()}catch(e){screen='home';render()}}else{if(!globalThis.location?.search&&typeof showTitle==='function')screen='title';render()}}initDbSave();if(typeof onlineBoot==='function')onlineBoot();initCloud().finally(()=>{
 if(S.fishCards===undefined){
  const legacy=MoonwaterFish.deviceRecords();
  if(Object.keys(legacy).length){S.fishCards=legacy;save();if(!game && screen!=='fishing')render()}
 }
});

// Quick feed "+" (2026-12-12, user photo of the Mount fruit card: "the tiles a bit bigger and just a +, tapped they are used up by themselves,
// in the rush speed matters"): every feed tile of the upgrade rooms (companion charms / fruits, room feathers / souls / crystals) gets a green
// "+" that uses as many as the limit and the bag allow at once, no window, no caption; a tap on the tile itself still opens its card.
const QUICK_FEED={wingFeather:'wingFeed',sfSoul:'sfFeed',hwSoul:'hwFeed',agSoul:'agFeed',paSoul:'paFeed',rxSoul:'rxFeed',sdSoul:'sdFeed',ascFeedPop:'ascFeed',starCrystal:'starFeed',vineCrystal:'vineFeed'};
function quickLeft(k,id){const R={wingFeather:()=>WingRoom.featherLeft(S,id),sfSoul:()=>SoulRoom.soulLeft(S,id),hwSoul:()=>HolyRoom.soulLeft(S,id),agSoul:()=>AegisRoom.soulLeft(S,id),paSoul:()=>AuraRoom.soulLeft(S,id),rxSoul:()=>RadRoom.soulLeft(S,id),sdSoul:()=>DragonRoom.soulLeft(S,id),ascFeedPop:()=>ASCENT.get(ascKey).feedLeft(S,id),starCrystal:()=>StarForm.crystalLeft(S,id),vineCrystal:()=>Lumenvine.crystalLeft(S,id)}[k];try{return R?R():0}catch{return 0}}
function quickFeedId(on){const m=/^(\w+)\('([^']+)'(?:,(\d+))?\)/.exec(on||'');if(!m)return null;if(m[1]==='cuCharmCard'){const ch=typeof CompUp!=='undefined'&&CompUp.charmsOf(m[2])[+m[3]];return ch?{item:ch.id,left:Math.max(0,CompUp.limit(S,m[2],+m[3])-CompUp.used(S,m[2],+m[3])),run:()=>{CompUp.useCharm(S,m[2],+m[3],1e6);save();cityCompanion()}}:null}const f=QUICK_FEED[m[1]];return f&&typeof window[f]==='function'?{item:m[2],left:quickLeft(m[1],m[2]),run:()=>window[f](m[2],1e6)}:null}
function quickFeed(ev,el){ev.stopPropagation();ev.preventDefault();const btn=el.closest('button'),on=btn&&btn.getAttribute('onclick'),q=quickFeedId(on);if(!q)return;const before=WonderGear.bagCount(S,q.item),t=window.toast;window.toast=()=>{};try{q.run()}finally{window.toast=t}const used=before-WonderGear.bagCount(S,q.item);quickPlus();const nb=[...document.querySelectorAll('#main button')].find(b=>b.getAttribute('onclick')===on);if(!used){if(nb)nb.click();return}if(nb){const f=document.createElement('i');f.className='qf-float';f.textContent='×'+fmt(used);nb.appendChild(f);setTimeout(()=>f.remove(),1100)}}
function quickPlus(){document.querySelectorAll('#main button.wg-fe, #main button.cu-charm').forEach(b=>{if(b.querySelector('.qf-plus')||!quickFeedId(b.getAttribute('onclick')))return;const q=quickFeedId(b.getAttribute('onclick'));const p=document.createElement('span');const n=WonderGear.bagCount(S,q.item);p.className='qf-plus'+(n>0?' n':' off')+(n>0&&q.left<=0?' full':'');p.textContent=n>0?''+(n<1000?n:Math.floor(n/1000)+'K'):'';p.setAttribute('role','button');p.setAttribute('aria-label','Use all');p.setAttribute('onclick','quickFeed(event,this)');b.appendChild(p)})}
// One readable size on every screen too (2026-12-22, user: "the font is tiny, you need a magnifier; fewer words, bigger letters, like children's games"):
// text set smaller than SCR_MIN px in a room is raised to it (bold names to SCR_MIN_B, small / i to SCR_MIN_S). Counters inside item tiles keep their
// size so they still fit; home, title and hero screens are laid out by hand and are left alone. Each element is looked at once.
// Wider stages (iPad, computer) get one step bigger text (2026-12-23, user: "bigger font, readable text").
let SCR_MIN=14,SCR_MIN_B=15,SCR_MIN_S=12;function scrMins(){const w=(document.getElementById('stage')||document.body).clientWidth||innerWidth,big=w>=640;SCR_MIN=big?16:14;SCR_MIN_B=big?17:15;SCR_MIN_S=big?14:12;POP_MIN=big?16:15;POP_MIN_B=big?17:16}
const SCR_SKIP=new Set(['home','title','heroes','heroNew','dungeon']),scrSeen=new WeakSet();
// labels whose own CSS size is meant (round tool captions, packed bottom bars): the block "Rooms on a phone" sizes them
// SCR_ANY: the same on every device
const SCR_ANY='.shp-c *,.shp-pk *,.tp-room .tp-tile b,.gml-tiles em,.kr-node small,.ra-orb em,.rl-sc *,.rl-dg .rl-side .rl-ic span,.rl-rew h3,.rl-rew .rl-shared',SCR_OWN='.wing-bar button,.cu-sks b,.ti-tool span,.ti-slots,.th-tools span,.th-dice small,.gld-nav button,.al-head span,.al-tab,.ssv-part *,.ra-rowtag,.tp-gift,.sch-st,.sch-time *,.fm-btns button,.pl-pin *,.zc-sb small,.sk2-tab span,.rl-rew h3,.fx-tabs span,.equipment-cell span,.cu-room .comp-stats *,.loom .satchel-stack>b,.md-loot b,.md-raid';
// Wallets on a phone (2026-12-25): 9,000,000 -> 9M, 900,000 -> 900K, so the top bar stays inside the screen; the full number is in the tooltip.
// the balances on home: whole up to 99,999 (phone 9,999), then 123K, 4.5M
function homeNum(n){n=Math.floor(n||0);const w=(document.querySelector('#stage')||{}).clientWidth||1024;return n>=(w>560?1e5:1e4)?phoneNum(n):fmt(n)}
function phoneNum(n){for(const [d,u] of [[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])if(n>=d){const v=n/d;return (v>=100?Math.floor(v):Math.floor(v*10)/10)+u}return ''+n}
function phoneWallets(m){const st=document.getElementById('stage');if(!st||st.clientWidth>560)return;
 for(const e of m.querySelectorAll('[class*="-top"] :is(span,button,b),[class*=wallet] :is(span,b),[class*=chip],[class*=-wal]'))for(const c of e.childNodes)if(c.nodeType===3&&/^\s*\d{1,3}([.,\s\u00a0]\d{3})+\s*$/.test(c.data)){const n=+c.data.replace(/\D/g,'');if(n<1e4)continue;const r=e.getBoundingClientRect();if(!r.width||r.top>76)continue;e.title=c.data.trim();c.data=phoneNum(n)}}

/* a raised label that no longer fits its box (bottom bars, tabs) steps back down just enough, never below its own size */
function scrFit(up){for(let pass=0;pass<2&&up.length;pass++){const fix=[];for(const it of up){const [e,f,min,lo]=it,inl=getComputedStyle(e).display==='inline',box=inl?e.parentElement:e;if(!box)continue;const need=inl?e.getBoundingClientRect().width:e.scrollWidth,avail=inl?box.clientWidth:e.clientWidth;if(avail>0&&need>avail+1){const cur=parseFloat(e.style.fontSize)||min,v=Math.max(lo,Math.floor(cur*avail/need*.95*10)/10);if(v<cur)fix.push([e,v])}}for(const [e,v] of fix)e.style.setProperty('font-size',v+'px','important');up=fix.map(([e])=>up.find(x=>x[0]===e))}}
function screenFont(){const m=document.getElementById('main');if(!m||SCR_SKIP.has(typeof screen==='string'?screen:''))return;scrMins();phoneWallets(m);const up=[];for(const e of m.querySelectorAll('p,span,small,em,b,strong,label,div,li,td,h3,h4,i,button')){if(scrSeen.has(e))continue;if(!e.offsetParent)continue;if(e.matches(SCR_ANY)||SCR_MIN<16&&e.matches(SCR_OWN)){scrSeen.add(e);continue}scrSeen.add(e);let own=false;for(const c of e.childNodes)if(c.nodeType===3&&c.textContent.trim()){own=true;break}if(!own)continue;let t=e.parentElement,tile=false;for(let k=0;k<3&&t&&t!==m;k++,t=t.parentElement){if(t.querySelector(':scope>img,:scope>i>img,:scope>canvas')&&t.getBoundingClientRect().width<96){tile=true;break}}if(tile)continue;const cs=getComputedStyle(e),f=parseFloat(cs.fontSize);if(!f||(f>=SCR_MIN_B&&cs.whiteSpace!=='nowrap'))continue;const sm=/^(SMALL|I|SUP|SUB)$/.test(e.tagName),bold=/^(B|STRONG|H3|H4)$/.test(e.tagName)||+cs.fontWeight>=700,min=sm?SCR_MIN_S:bold?SCR_MIN_B:SCR_MIN;if(f<min){e.style.setProperty('font-size',min+'px','important');up.push([e,f,min,f])}else if(cs.whiteSpace==='nowrap'&&f>11)up.push([e,f,f,Math.max(10,f*.72)])}const all=up.slice();scrFit(up);scrEven(all)}
// labels of one bar share one size (2026-12-25): "Daily" stood at 15 px beside "Lucky Bags" at 11; the smallest one that fits sets the size for its row
function scrEven(all){const rows=new Map();for(const [e] of all){const b=e.closest('button');if(!b||!b.parentElement)continue;const k=b.parentElement;if(!rows.has(k))rows.set(k,[]);rows.get(k).push([e,b])}
 for(const [,l] of rows){if(l.length<3)continue;const by={};for(const it of l){const t=it[0]===it[1]?'self':it[0].tagName;(by[t]=by[t]||[]).push(it[0])}for(const t in by){const g=by[t];if(g.length<3||new Set(g.map(e=>e.closest('button'))).size!==g.length)continue;const z=g.map(e=>parseFloat(getComputedStyle(e).fontSize)),m=Math.min(...z);if(m<11||Math.max(...z)-m<.5)continue;g.forEach((e,i)=>{if(z[i]>m)e.style.setProperty('font-size',m+'px','important')})}}}
(function(){let pend=0;const go=()=>{pend=0;if(typeof kitPass==='function')kitPass();quickPlus();if(typeof rushKeepRow==='function')rushKeepRow();screenFont();if(typeof marksSoon==='function')marksSoon();if(typeof footSoon==='function')footSoon()};const start=()=>{if(typeof MutationObserver==='undefined'||typeof document.getElementById!=='function')return;const m=document.getElementById('main');if(!m)return;new MutationObserver(()=>{if(!pend)pend=requestAnimationFrame(go)}).observe(m,{childList:true,subtree:true});go()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();

// Not a web page (2026-12-18): a long press never starts a text selection or the browser's callout, except in fields she types in.
(function(){const typing=t=>t&&t.closest&&t.closest('input,textarea,[contenteditable=""],[contenteditable=true]');
 document.addEventListener('selectstart',e=>{if(!typing(e.target))e.preventDefault()});
 document.addEventListener('contextmenu',e=>{if(!typing(e.target))e.preventDefault()})})();

// Fixed corner buttons follow the game's own left edge when the iPad is turned sideways (the stage is centred there).
function stageLeftVar(){const st=document.getElementById('stage');if(st){const r=st.getBoundingClientRect(),d=document.documentElement.style;d.setProperty('--stl',Math.max(0,Math.round(r.left))+'px');d.setProperty('--str',Math.max(0,Math.round(innerWidth-r.right))+'px');if(r.width){d.setProperty('--sw',Math.round(r.width)+'px');d.setProperty('--sh',Math.round(r.height)+'px')}}}
if(typeof window!=='undefined'&&typeof MutationObserver!=='undefined'){addEventListener('resize',stageLeftVar);new MutationObserver(()=>requestAnimationFrame(stageLeftVar)).observe(document.body,{attributes:true,attributeFilter:['data-screen']});setTimeout(stageLeftVar,300);if(typeof ResizeObserver!=='undefined')new ResizeObserver(stageLeftVar).observe(document.getElementById('stage')||document.body)}
// Bringing something into view moves only the lists inside the game: the browser's own scrollIntoView / focus also moved the page around it (the game slid under its edge).
(()=>{
 if(typeof Element==='undefined'||!Element.prototype?.scrollIntoView)return;
 Element.prototype.scrollIntoView=function(o){
  const b=o===false?'end':o?.block||'start',i=o?.inline||'nearest',smooth=o?.behavior==='smooth';
  const to=(a0,a1,p0,p1,m)=>{const a=a1-a0,p=p1-p0;if(m==='center')return a0-p0-(p-a)/2;if(m==='start')return a0-p0;if(m==='end')return a1-p1;return a0<p0||a>p?a0-p0:a1>p1?a1-p1:0};
  for(let n=this.parentElement;n&&n!==document.body&&n!==document.documentElement&&n.id!=='stage'&&n.id!=='main';n=n.parentElement){
   const c=getComputedStyle(n),v=/auto|scroll/.test(c.overflowY)&&n.scrollHeight>n.clientHeight+1,h=/auto|scroll/.test(c.overflowX)&&n.scrollWidth>n.clientWidth+1;if(!v&&!h)continue;
   const q=this.getBoundingClientRect(),r=n.getBoundingClientRect(),l=r.left+n.clientLeft,t=r.top+n.clientTop,y=v?to(q.top,q.bottom,t,t+n.clientHeight,b):0,x=h?to(q.left,q.right,l,l+n.clientWidth,i):0;
   if(x||y)n.scrollBy({left:x,top:y,behavior:smooth?'smooth':'instant'});
  }
 };
 const focus=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(o){return focus.call(this,{preventScroll:true,...o})};
})();
// The game never slides about under a finger (user photo 2026-12-30: the whole page pulled down, a white strip above it, the dock gone): a drag that starts on something that cannot scroll that way does not reach the page around it.
(()=>{
 if(typeof document==='undefined'||!document.addEventListener)return;let x=0,y=0,way=null;
 const pan=(e,v)=>{for(let n=e?.nodeType===1?e:e?.parentElement;n&&n!==document.documentElement;n=n.parentElement){const big=v?n.scrollHeight-n.clientHeight:n.scrollWidth-n.clientWidth;if(big<2)continue;const o=getComputedStyle(n)[v?'overflowY':'overflowX'];if(o==='auto'||o==='scroll'){n.style.overscrollBehavior='contain';return true}}return false};   // contain: a list that has reached its end does not pull the page either
 document.addEventListener('touchstart',e=>{const t=e.touches[0];x=t.clientX;y=t.clientY;way=null;pan(e.target,true);pan(e.target,false)},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{
  if(!e.cancelable||e.target?.matches?.('input,textarea,select'))return;
  if(e.touches.length>1){e.preventDefault();return}
  if(way===null){const t=e.touches[0],dx=Math.abs(t.clientX-x),dy=Math.abs(t.clientY-y);if(!dx&&!dy)return;way=pan(e.target,dy>=dx)||dy<dx&&pan(e.target,true)&&dx<6}
  if(!way)e.preventDefault();
 },{passive:false});
 // the iPad keyboard pushes the page up and does not always put it back
 document.addEventListener('focusout',()=>setTimeout(()=>{if(!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))window.scrollTo(0,0)},60));
})();
