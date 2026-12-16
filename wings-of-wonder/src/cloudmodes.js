'use strict';
// ---- Cloud War modes codex and sanctums (2026-12-16) ----------------------------------------------------------------
// User photos of the reference's Cloud War mode page: five wars open on server days 2 / 10 / 14 / 50 / 90, each with a
// short brief and a one-time reward for defeating defenders while that war runs. Modes are in gear-ui.js (CLOUD_MODES,
// cloudModeNow); here the codex screen `cloudModes`, the floating map buttons, the sanctum list and the kill counter.
// Optional save: S.cloud.mk {code: defenders defeated in that mode}, S.cloud.mc [codes claimed]. Placeholders.
const CLOUD_MODE_GIFT={tokens:300,items:{chest2:1,awakenCore:2,setStar:1}};
let cloudModeView=null;
function cloudModeKill(){
 const v=S.cloud;if(!v)return;const c=String(cloudModeNow().code);
 v.mk=v.mk||{};v.mk[c]=Math.min(1e9,(v.mk[c]||0)+1);
}
const cloudModeDone=m=>(S.cloud?.mc||[]).includes(m.code);
const cloudModeHave=m=>S.cloud?.mk?.[m.code]||0;
const cloudModeReady=m=>!cloudModeDone(m)&&cloudModeHave(m)>=m.need;
function cloudModesDue(){return CLOUD_MODES.some(cloudModeReady)}
function cloudModeClaim(code){
 const m=cloudModeBy(code);if(!cloudModeReady(m))return;
 const v=WonderGear.cloudState(S);v.tokens=(v.tokens||0)+CLOUD_MODE_GIFT.tokens;v.mc=[...(v.mc||[]),m.code];S.cloud=v;
 for(const [id,n] of Object.entries(CLOUD_MODE_GIFT.items))WonderGear.bagAdd(S,id,n);
 save();showCloudModes();
 resultShow({title:'Rewards claimed',kicker:m.name,win:true,body:'<div class="bag-gains">'+cmGiftTiles()+'</div>',buttons:[['Confirm','gold','']]});
}
function cmGiftTiles(){
 return '<span class="bag-gain" style="--rarity:#8fb8ff">'+artImage('hud-cloud','Cloud Tokens')+'<b>×'+CLOUD_MODE_GIFT.tokens+'</b><small>Cloud Tokens</small></span>'+cloudItems(CLOUD_MODE_GIFT.items);
}
function cloudModesOpenScreen(code){cloudModeView=code??cloudModeNow().code;go('cloudModes')}
// Floating buttons on the map, top left (the reference's map has its mode emblem there): the mode codex, and in a
// sanctum war the sanctums.
function cloudModesFloat(){
 const m=cloudModeNow();
 return '<div class="cwm-float"><button class="cwm-fbtn" onclick="cloudModesOpenScreen()" aria-label="War modes">'+denPlain+'<img src="'+artPath('cwm-e-'+m.id)+'" alt=""><span>War Modes</span>'+(cloudModesDue()?'<i class="cloud-dot"></i>':'')+'</button>'
  +(m.s?'<button class="cwm-fbtn" onclick="cloudSanctumsShow()" aria-label="Sanctums">'+denPlain+'<img src="'+artPath('cwm-sanctum')+'" alt=""><span>Sanctums</span>'+(cloudSanctDue()?'<i class="cloud-dot"></i>':'')+'</button>':'')+'</div>';
}
const cloudSanctIdx=()=>Array.from({length:cloudSanct},(_,k)=>24+k);
function cloudSanctDue(){return cloudSanctIdx().some(i=>cloudChestReady(i))}
function cloudSanctumsShow(){
 const holy=cloudOwner(cloudMine*6)===cloudMine;
 const rows=cloudSanctIdx().map(i=>{const p=cloudTerritories()[i],o=cloudOwner(i),open=!cloudVeiled(i);
  return '<div class="cwm-srow"><img src="'+artPath('cwm-sanctum')+'" alt=""><div><b>'+p.name+'</b><small>Owner: <em style="color:'+(o>=0?cloudFactions[o][3]:'#7a6a4a')+'">'+(o>=0?cloudFactions[o][0]:'None')+'</em> · Boss: '+cloudAlive(i)+'</small></div>'
   +(cloudChestReady(i)?'<button class="den-gold" onclick="cloudOwnClaim('+i+')">'+denPlain+'Reward</button>':'')
   +'<button class="den-gold" onclick="$(\'#modal\').close();cloudTerritory('+i+')" '+(open||o===cloudMine?'':'disabled')+'>'+denPlain+(open||o===cloudMine?'Go':'🔒')+'</button></div>'}).join('');
 popup('<h2>Sanctums</h2><p class="cwm-note">'+(holy?'Your Holy City is held: the sanctums are open to '+cloudFactions[cloudMine][0]+'.':'Hold your Holy City ('+cloudSectorNames[cloudMine][0]+') to open the sanctums.')+' 80 points take a sanctum; it pays the richest ownership reward every round.</p>'+rows);
 $('#modal').classList.add('bw-pop','cwm-pop');
}
function showCloudModes(){
 const now=cloudModeNow(),day=Math.floor(cloudServerDay()),m=cloudModeBy(cloudModeView??now.code),open=day>=m.day||m===CLOUD_MODES[0];
 const have=cloudModeHave(m),done=cloudModeDone(m),ready=cloudModeReady(m);
 const chips=CLOUD_MODES.map((x,i)=>{const op=day>=x.day||i===0;return '<button class="cwm-chip'+(op?' op':'')+'" aria-pressed="'+(x===m)+'" onclick="cloudModeView='+x.code+';showCloudModes()">'+denPlain+'<img src="'+artPath('cwm-e-'+x.id)+'" alt="">'+(cloudModeReady(x)?'<i class="cloud-dot"></i>':'')+'<span>'+x.name+'</span></button>'}).join('');
 const state=x=>x===now?'<em class="cwm-live">Running this week</em>':(day>=x.day||x===CLOUD_MODES[0])?'<em class="cwm-open">Open · takes its turn on a Monday</em>':'<em class="cwm-lock">Opens in '+Math.ceil(x.day-cloudServerDay())+' days</em>';
 $('#main').innerHTML='<section class="cwm-room" style="--cwm-bg:url(\''+artPath(m.art)+'\')"><div class="cwm-top"><button data-back aria-label="Back to Cloud War" onclick="go(\'cloudWar\')">‹</button><b class="cwm-tag">Cloud War</b></div>'
  +'<h1 class="cwm-title">'+m.name+'</h1>'
  +'<div class="cwm-card"><p><b>About:</b> '+m.brief+'</p><p><b>Opens:</b> server day '+m.day+' · your server: day '+day+' '+state(m)+'</p>'
  +'<p><b>Reward:</b> defeat '+m.need+' defenders while this war runs <span class="'+(have>=m.need?'ok':'')+'">('+Math.min(have,m.need)+'/'+m.need+')</span></p>'
  +'<div class="bag-gains cwm-gifts">'+cmGiftTiles()+'</div>'
  +'<button class="den-gold cwm-claim" onclick="cloudModeClaim('+m.code+')" '+(ready?'':'disabled')+'>'+denPlain+(done?'Claimed':ready?'Claim':open?'Not reached':'Locked')+'</button></div>'
  +'<div class="cwm-chips">'+chips+'</div></section>';
}
