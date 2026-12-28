'use strict';
// ---- Cloud War modes codex and sanctums (2026-12-16) ----------------------------------------------------------------
// The idea comes from the reference's Cloud War mode page (several wars that open as the server ages), made our own: own
// opening days (server day 1 / 7 / 14 / 30 / 60), one goal per war that fits it, and a lasting Sky Laurel as the prize
// (stats for good; all five add All Stats +1%). Sanctums bless the faction that holds them: +10% Cloud Tokens each.
// Modes are in gear-ui.js (CLOUD_MODES, cloudModeNow). Optional save: S.cloud.mk {code: best progress in that war (the
// Twin Skies War counts defenders)}, S.cloud.mc [codes claimed]. Placeholders.
const CLOUD_MODE_GIFT={tokens:300,items:{chest2:1}};
const sanctHeld=()=>Array.from({length:cloudSanct},(_,k)=>24+k).filter(i=>cloudOwner(i)===cloudMine).length;
const CLOUD_GOALS={
 3:{text:'Open 3 of your faction\'s cities',need:3,now:()=>cloudOpen(cloudMine)},
 2:{text:'Defeat 10 defenders',need:10,kills:true},
 4:{text:'Take a city of another faction',need:1,now:()=>Math.max(0,cloudHeld(cloudMine)-cloudOpen(cloudMine))},
 5:{text:'Take a sanctum',need:1,now:sanctHeld},
 6:{text:'Hold two sanctums at once',need:2,now:sanctHeld}
};
const CLOUD_LAURELS={
 3:{name:'Laurel of Three Skies',stats:{attack:150,health:3000}},
 2:{name:'Laurel of the Dawn',stats:{defense:80,health:3000}},
 4:{name:'Laurel of Four Winds',stats:{attack:200,penetration:100}},
 5:{name:'Twin Halo Laurel',stats:{attack:300,health:6000}},
 6:{name:'Crown Laurel of Sanctums',stats:{attack:400,health:8000,defense:200}}
};
const CLOUD_LAUREL_ALL={finalPercent:1};
function cloudLaurelBonus(s){
 const got=s?.cloud?.mc||[],b={};for(const c of got)for(const [k,n] of Object.entries(CLOUD_LAURELS[c]?.stats||{}))b[k]=(b[k]||0)+n;
 if(got.length>=CLOUD_MODES.length)for(const [k,n] of Object.entries(CLOUD_LAUREL_ALL))b[k]=(b[k]||0)+n;
 return b;
}
// Sanctum blessing: +10% Cloud Tokens from defeats for every sanctum her faction holds (only in a sanctum war).
function cloudSanctMul(){try{return cloudSanct?1+.1*sanctHeld():1}catch{return 1}}
let cloudModeView=null;
// Best progress of the running war's goal (kills are counted, the others read from the map).
function cloudModeTrack(){
 const v=S.cloud;if(!v)return;const m=cloudModeNow(),g=CLOUD_GOALS[m.code];if(!g||g.kills)return;
 let n=0;try{n=g.now()}catch{}if(n>(v.mk?.[m.code]||0)){v.mk={...(v.mk||{}),[m.code]:Math.min(1e9,n)}}
}
function cloudModeKill(){
 const v=S.cloud;if(!v)return;const m=cloudModeNow(),g=CLOUD_GOALS[m.code];
 if(g?.kills){v.mk=v.mk||{};v.mk[m.code]=Math.min(1e9,(v.mk[m.code]||0)+1)}else cloudModeTrack();
}
const cloudModeDone=m=>(S.cloud?.mc||[]).includes(m.code);
const cloudModeHave=m=>S.cloud?.mk?.[m.code]||0;
const cloudModeReady=m=>!cloudModeDone(m)&&cloudModeHave(m)>=CLOUD_GOALS[m.code].need;
function cloudModesDue(){return CLOUD_MODES.some(cloudModeReady)}
const laurelLine=c=>Object.entries(CLOUD_LAURELS[c].stats).map(([k,n])=>(WonderGear.labels[k]||k)+' +'+fmt(n)).join(' · ');
function cloudModeClaim(code){
 const m=cloudModeBy(code);if(!cloudModeReady(m))return;
 const v=WonderGear.cloudState(S);v.tokens=(v.tokens||0)+CLOUD_MODE_GIFT.tokens;v.mc=[...(v.mc||[]),m.code];S.cloud=v;
 for(const [id,n] of Object.entries(CLOUD_MODE_GIFT.items))WonderGear.bagAdd(S,id,n);
 save();showCloudModes();const all=v.mc.length>=CLOUD_MODES.length;
 resultShow({title:'Sky Laurel won!',kicker:m.name,win:true,body:'<p class="wr-note"><b>'+CLOUD_LAURELS[m.code].name+'</b>: '+laurelLine(m.code)+' for good.'+(all?' All five laurels: All Stats +1%!':'')+'</p><div class="bag-gains">'+cmGiftTiles()+'</div>',buttons:[['Confirm','gold','']]});
}
function cmGiftTiles(){
 return '<span class="bag-gain" style="--rarity:#8fb8ff">'+artImage('hud-cloud','Cloud Tokens')+'<b>×'+CLOUD_MODE_GIFT.tokens+'</b><small>Cloud Tokens</small></span>'+cloudItems(CLOUD_MODE_GIFT.items);
}
function cloudModesOpenScreen(code){cloudModeView=code??cloudModeNow().code;go('cloudModes')}
// Floating buttons on the map, top left (the reference's map has its mode emblem there): the mode codex, and in a
// sanctum war the sanctums.
function cloudModesFloat(){
 const m=cloudModeNow();cloudModeTrack();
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
   +'<button class="den-gold" onclick="$(\'#modal\').close();cloudTerritory('+i+')" '+(open||o===cloudMine?'':'disabled')+'>'+denPlain+(open||o===cloudMine?'Go':wico('lock'))+'</button></div>'}).join('');
 popup('<h2>Sanctums</h2><p class="cwm-note">'+(holy?'Your Holy City is held: the sanctums are open to '+cloudFactions[cloudMine][0]+'.':'Hold your Holy City ('+cloudSectorNames[cloudMine][0]+') to open the sanctums.')+' '+WonderGear.cloudRules.openAt+' points take a sanctum; it pays the richest ownership reward every round, and each sanctum '+cloudFactions[cloudMine][0]+' holds blesses its defeats with +10% Cloud Tokens'+(sanctHeld()?' (now <b>+'+sanctHeld()*10+'%</b>)':'')+'.</p>'+rows);
 $('#modal').classList.add('bw-pop','cwm-pop');
}
function showCloudModes(){
 const now=cloudModeNow(),day=Math.floor(cloudServerDay()),m=cloudModeBy(cloudModeView??now.code),open=day>=m.day||m===CLOUD_MODES[0];
 cloudModeTrack();const g=CLOUD_GOALS[m.code],have=cloudModeHave(m),done=cloudModeDone(m),ready=cloudModeReady(m),got=(S.cloud?.mc||[]).length;
 const next=(()=>{const o=cloudModesOpen();return o[(o.indexOf(now)+1)%o.length]})();
 const chips=CLOUD_MODES.map((x,i)=>{const op=day>=x.day||i===0;return '<button class="cwm-chip'+(op?' op':'')+'" aria-pressed="'+(x===m)+'" onclick="cloudModeView='+x.code+';showCloudModes()">'+denPlain+'<img src="'+artPath('cwm-e-'+x.id)+'" alt="">'+(cloudModeReady(x)?'<i class="cloud-dot"></i>':'')+'<span>'+x.name+'</span></button>'}).join('');
 const state=x=>x===now?'<em class="cwm-live">Running this week</em>':(day>=x.day||x===CLOUD_MODES[0])?'<em class="cwm-open">Open · takes its turn on a Monday</em>':'<em class="cwm-lock">Opens in '+Math.ceil(x.day-cloudServerDay())+' days</em>';
 $('#main').innerHTML='<section class="cwm-room" style="--cwm-bg:url(\''+artPath(m.art)+'\')"><div class="cwm-top"><button data-back aria-label="Back to Cloud War" onclick="go(\'cloudWar\')">‹</button><b class="cwm-tag">Cloud War</b></div>'
  +'<h1 class="cwm-title">'+m.name+'</h1>'
  +'<div class="cwm-card"><p><b>About:</b> '+m.brief+'</p><p><b>Opens:</b> server day '+m.day+' · your server: day '+day+' '+state(m)+'</p>'
  +'<p><b>Goal:</b> '+g.text+' while this war runs <span class="'+(have>=g.need?'ok':'')+'">('+Math.min(have,g.need)+'/'+g.need+')</span></p>'
  +'<p><b>Prize:</b> '+CLOUD_LAURELS[m.code].name+' · '+laurelLine(m.code)+' for good</p>'
  +'<div class="bag-gains cwm-gifts">'+cmGiftTiles()+'</div>'
  +'<p class="cwm-small">Laurels won: '+got+'/'+CLOUD_MODES.length+' · all five add All Stats +1% · next Monday: '+next.name+'</p>'
  +'<button class="den-gold cwm-claim" onclick="cloudModeClaim('+m.code+')" '+(ready?'':'disabled')+'>'+denPlain+(done?'Claimed':ready?'Claim':open?'Not reached':'Locked')+'</button></div>'
  +'<div class="cwm-chips">'+chips+'</div></section>';
}
