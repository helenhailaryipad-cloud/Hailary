'use strict';
const BOT_SKILL={nyra:{label:'Expert explorer',skill:.91,power:11600,rate:1.3,merge:1830,clears:49,defenses:21},kael:{label:'Castle champion',skill:.96,power:15300,rate:1.6,merge:1050,clears:62,defenses:44},pip:{label:'Merge specialist',skill:.76,power:4900,rate:.7,merge:3260,clears:15,defenses:8},vesper:{label:'Competitive ranger',skill:.88,power:9700,rate:1.1,merge:2240,clears:41,defenses:19},briar:{label:'Learning the ropes',skill:.32,power:1600,rate:.25,merge:430,clears:3,defenses:1},orin:{label:'Casual stargazer',skill:.48,power:2850,rate:.45,merge:890,clears:9,defenses:4}};
let rankingMode='power',rankingEntries=[],rankingTimer=0;
function portrait(id,cls=''){if(id==='reina'&&typeof heroSaber==='function'&&heroSaber())return `<span role="img" aria-label="${esc(heroNm())} portrait" class="portrait-badge own ${cls}" style="background-image:url('${artPath(heroArt('face'))}')"></span>`;/* Reina's real face in what she wears; the old picture only until it is cut out */const own=id==='reina'&&typeof reinaFaceUrl==='function'?reinaFaceUrl():'';if(own)return `<span role="img" aria-label="${esc(heroNm())} portrait" class="portrait-badge own ${cls}" style="background-image:url('${own}')"></span>`;const index=['reina','nyra','kael','pip','vesper','briar','orin','wren','juno','lumi','thane','guest'].indexOf(id);const n=index<0?11:index;return `<span role="img" aria-label="${id==='reina'?'REINA':ADVENTURERS.find(b=>b.id===id)?.name||'Adventurer'} portrait" class="portrait-badge ${cls}" style="--portrait-x:${n%4};--portrait-y:${Math.floor(n/4)}"></span>`;}
function rankingRows(now=Date.now()){/* the server's 40 AI adventurers (bots.js) */const rows=typeof Bots!=='undefined'?Bots.rows(S,now).map(({b,v})=>({id:b.id,name:b.name,power:v.power,level:v.level,clears:v.clears,defenses:v.defenses,merge:v.merge,ai:true,fig:b.fig,activity:b.label,skill:v.gone?b.label+' · inactive':b.label})):ADVENTURERS.map(b=>{const v=botSnapshot(b,now);return {id:b.id,name:b.name,power:v.power,level:v.level,clears:v.clears,defenses:v.defenses,merge:v.mergeBest,ai:true,activity:v.activity,skill:BOT_SKILL[b.id].label};});if(typeof Online!=='undefined'&&Online.on){for(const m of onlineMates())rows.push({id:m.id,name:m.name,power:m.power,level:m.level,clears:m.clears,defenses:m.defenses,merge:m.merge,online:true,mate:'',activity:(m.mine?'Your other hero':'Player · '+m.account)+(m.online?' · online':'')})}else if(S.test&&typeof tjMates==='function')for(const m of tjMates())rows.push({id:m.id,name:m.name,power:m.power,level:m.level,clears:0,defenses:0,merge:0,online:true,mate:m.face||'',activity:'Your other test hero'});for(const [i,e]of rankingEntries.entries())if(rankingMode==='power'&&!e.isSelf)rows.push({id:'online-'+i,name:e.name,power:e.power,level:e.level,clears:0,defenses:0,merge:0,online:true,activity:'Published hero profile'});rows.push({id:'reina',name:heroNm(),power:stats().power,level:level(),clears:S.dungeonWins||0,defenses:S.defenseWins||0,merge:S.mergeBest||0,self:true,activity:'Your current adventure'});return rows.sort((a,b)=>(b[rankingMode]||0)-(a[rankingMode]||0)||b.power-a.power||a.id.localeCompare(b.id));}
function rankingMarkup(compact=false){const previous=rankingMode;if(compact)rankingMode='power';const unit={power:'power',clears:'bosses',defenses:'wins',merge:'points'}[rankingMode];const html=rankingRows().map((e,i)=>`<div class="ranking-row ${e.self?'ranking-self':''}"><strong class="rank-number">${i<3?uiIcon('laurel','rank-medal')+'<em>'+(i+1)+'</em>':i+1}</strong>${e.fig?`<img class="rk-botface" src="${artPath('arena-face-'+e.fig)}" alt="">`:portrait(e.ai?e.id:e.self?'reina':'guest')}<div><strong>${esc(e.name)} <small class="player-kind">${e.ai?'AI':e.self?'YOU':'PLAYER'}</small></strong><small>Lv.${e.level} · ${e.ai?esc(e.skill):e.self?'Your hero':'Published profile'}</small>${compact?'':`<small class="rank-activity">${esc(e.activity)}</small>`}</div><b>${fmt(e[rankingMode]||0)}<small>${unit}</small></b></div>`).join('');rankingMode=previous;return html;}
function refreshRankings(){if(screen!=='rankings'||!$('.rk-room'))return;const top=$('#rankingList')?.scrollTop||0;rankings(true);const l=$('#rankingList');if(l)l.scrollTop=top}
function setRankingMode(mode){if(!['power','clears','defenses','merge'].includes(mode))return;rankingMode=mode;rankings();}
// Hall of Wonders (user: "too much of the wrong stuff"): one full-screen room, no app header / sub-tabs / prototype
// notes: back, title, four category tabs, a podium for the top three, the rest as a list, her own place pinned.
function rankings(quiet=false){if(!quiet)clearInterval(rankingTimer);const unit={power:'Power',clears:'Bosses',defenses:'Wins',merge:'Points'}[rankingMode],rows=rankingRows(),me=rows.findIndex(e=>e.self);
 const tag=e=>`<small class="rk-tag">${e.ai?'AI':e.self?'YOU':'PLAYER'}</small>`,face=e=>e.mate?`<img class="rk-face rk-botface" src="${e.mate}" alt="">`:e.fig?`<img class="rk-face rk-botface" src="${artPath('arena-face-'+e.fig)}" alt="">`:portrait(e.ai?e.id:e.self?'reina':'guest','rk-face');
 const pod=[1,0,2].map(i=>{const e=rows[i];return e?`<div class="rk-pod p${i+1} ${e.self?'me':''}">${face(e)}<i class="rk-medal">${i+1}</i><b>${esc(e.name)}</b>${tag(e)}<span>${fmt(e[rankingMode]||0)}</span><u></u></div>`:''}).join('');
 const edb=typeof Editions!=='undefined'?Editions.badges(S):{},ed=e=>{const x=edb[e.self?'me':e.id];return x?`<i class="rk-ed t-${x.t}">${x.text}</i>`:''};
 const row=(e,i)=>`<div class="rk-row ${e.self?'me':''}"><em>${i+1}</em>${face(e)}<div><b>${esc(e.name)} ${tag(e)}${ed(e)}</b><small>Lv.${e.level} · ${e.ai?esc(e.skill):e.self?'Your hero':e.mate!==undefined?'Your other test hero':'Published profile'}</small></div><strong>${fmt(e[rankingMode]||0)}</strong></div>`;
 $('#main').innerHTML=`<section class="rk-room" style="--rk-bg:url('${artPath('scene-ranking')}')"><div class="rk-top"><button class="rk-back" data-back onclick="go('home')" aria-label="Back">‹</button><h1>Hall of Wonders</h1></div>
  <div class="rk-tabs">${[['power','Power'],['clears','Dungeons'],['defenses','Castle'],['merge','Merge']].map(([id,label])=>`<button class="${rankingMode===id?'on':''}" onclick="setRankingMode('${id}')">${uiIcon({power:'power',clears:'dungeons',defenses:'castle',merge:'dragon'}[id])}<span>${label}</span></button>`).join('')}</div>
  <div class="rk-podium">${pod}</div>
  <div class="rk-board"><p class="rk-head"><span>Rank</span><span>Adventurer</span><span>${unit}</span></p><div class="rk-list" id="rankingList">${rows.slice(3).map((e,i)=>e.self?'':row(e,i+3)).join('')}</div>${me>=0?`<div class="rk-mine">${row(rows[me],me)}</div>`:''}</div></section>`;
 if(!quiet){rankingTimer=setInterval(refreshRankings,5000);loadRankingPlayers()}}
async function loadRankingPlayers(){try{const r=await fetch('/api/leaderboard');if(r.ok){const body=await r.json();rankingEntries=body.entries||[];if(screen==='rankings')refreshRankings();}}catch{} }
const ART_FX={arrow:0,impact:1,heal:2,wind:3,fire:4,claw:5,victory:6,wheel:7};
function drawRasterFX(c,name,x,y,width,height=width,angle=0){const im=artBitmap('combat-fx');if(!im?.complete||!im.naturalWidth)return false;const n=ART_FX[name]??0,w=im.naturalWidth/4,h=im.naturalHeight/2;c.save();c.translate(x,y);c.rotate(angle);softImage(c,im,(n%4)*w,Math.floor(n/4)*h,w,h,-width/2,-height/2,width,height);c.restore();return true;}
function reinaFrame(g){const h=g.crawl?.hero,moving=!!h&&Math.hypot(h.tx-h.x,h.ty-h.y)>2,age=(g.clock||0)-(g.heroShotAt??-100);const shooting=!(h?.dodgeUntil>g.clock)&&age>=0&&age<.6,walking=moving&&!shooting;return {moving:walking,shooting,id:walking?'reina-walk':'reina-shoot',frame:walking?Math.floor((g.clock||0)*9)%6:Math.min(5,Math.floor(Math.max(0,age)/.1))};}
function reinaSpriteBox(rect,width,height,referenceHeight=rect[3]){const scale=Math.min(height,width*1.6)/referenceHeight;return {w:rect[2]*scale,h:rect[3]*scale};}
// Pixels above the crown in each shooting frame belong to the raised bow.
const reinaBowOverhead=[32,32,30,33,32,0];
function dungeonReinaBox(pose,rect,width,height){
 const overhead=pose.id==='reina-shoot'?reinaBowOverhead[pose.frame]:0;
 // Match the standing figure's existing crown-to-sole height, anchored at the feet.
 return reinaSpriteBox(rect,width,height*339/371,rect[3]-overhead);
}
// Grip and shaft centerline measured on the release frame of the shooting atlas.
const bowPivot=.60, bowSlope=.12;
function dungeonBowAim(g){
 const hero=g.crawl.hero,enemy=g.crawl.enemy,costume=equippedRanger();
 const rect=globalThis.WonderArtMeta['reina-shoot'].frames[3];
 let box=dungeonReinaBox({id:'reina-shoot',frame:3},rect,135,180);
 const bounds=globalThis.WonderArtMeta[costume]?.bounds;
 if(costume!=='reina'&&bounds){
  const scale=Math.min(135/bounds[2],180/bounds[3]);
  box={w:bounds[2]*scale,h:bounds[3]*scale};
 }
 const facing=enemy.x>=hero.x?1:-1;
 // Arrows leave from the grip of the pose actually drawn (drawReina at hero.x, hero.y+5, 135 x 180), mirrored toward the foe.
 if(typeof reinaBowPoint==='function'){const [px,py]=reinaBowPoint(hero.x,hero.y+5,135,180);return {x:hero.x+facing*(px-hero.x),y:py,facing}}
 return {x:hero.x+facing*.34*box.w,y:hero.y+5-.728*box.h+(.84-bowPivot)*box.w*bowSlope,facing};
}
// Compose at atlas resolution so the combat shadow follows a single silhouette.
const aimedRangerFrames=new WeakMap();
function drawAimedRanger(c,image,rect,w,h){
 let frame=aimedRangerFrames.get(image);
 if(!frame||frame.rect!==rect){
  const [sx,sy,sw,sh]=rect;
  const canvas=document.createElement('canvas');
  canvas.width=sw;canvas.height=sh;
  const paint=canvas.getContext('2d');
  const bowBottom=Math.round(sh*.56),waist=Math.round(sh*.67);
  paint.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
  const pivot=Math.round(sw*bowPivot);
  paint.clearRect(pivot,0,sw-pivot,waist);
  for(let x=pivot;x<sw;x++){
   const drop=(x-pivot)*bowSlope;
   const joint=Math.round(bowBottom+drop);
   paint.drawImage(image,sx+x,sy,1,bowBottom,x,drop,1,joint-drop);
   paint.drawImage(image,sx+x,sy+bowBottom,1,waist-bowBottom,x,joint,1,waist-joint);
  }
  frame={rect,canvas};aimedRangerFrames.set(image,frame);
 }
 c.drawImage(frame.canvas,-w/2,-h,w,h);
}
// Shooting pose in fights: seconds it stays after a shot, the string's snap after a release, until the next arrow is nocked.
const REINA_AIM_HOLD=1.4,REINA_SNAP=.07,REINA_RELOAD=.17,REINA_FLASH=.16,REINA_SPARKS=10;
// Where her arrows leave the bow for a figure drawn by drawReina(c,g,x,floor,width,height): the grip of the shooting pose.
function reinaBowPoint(x,floor,width,height){if(typeof heroSaber==='function'&&heroSaber()){const k=Math.min(width/450,height/740);return [x+150*k,floor-420*k]}const k=Math.min(width/450,height/740),geo=typeof registeredShootBitmap==='function'?registeredShootBitmap()?.geom:null,[fx,fy]=geo?[geo.gx+12,geo.gy]:[420,330];return [x-250*k+fx*k,floor-740*k-40*k+fy*k]}
function drawReina(c,g,x,floor,width,height){if(typeof heroSaber==='function'&&heroSaber())return saberDraw(c,g,x,floor,width,height);const pose=reinaFrame(g),costume=equippedRanger(),aim=pose.shooting&&g.crawl?.enemy&&motionAllowed()?dungeonBowAim(g):null;
 const bare=g.freeHands&&typeof registeredBareBitmap==='function'?registeredBareBitmap():null;/* gathering the prizes: no bow in her hand */
 const registered=bare||(typeof registeredCombatBitmap==='function'?registeredCombatBitmap():null);
 if(registered){
  // One complete silhouette: do not warp or cut its head/arm to animate a shot.
  const scale=Math.min(width/450,height/740),w=500*scale,h=740*scale;
  const lift=motionAllowed()&&pose.moving?Math.abs(Math.sin(g.clock*9))*3:0;
  c.save();c.translate(x,floor-lift);
  // She always faces the foe while a fight is on (user: "the bow's string must always face her"): between shots the shooting pose
  // used to stay unflipped, so with the foe on her left the arrows flew out of her back. Walking to the door she faces the way she goes.
  {const ag=(g.clock||0)-(g.heroShotAt??-100),ce=g.crawl;let f=1;if(ce?.enemy&&!ce.exitReady&&(aim||ag>=0&&ag<REINA_AIM_HOLD||ce.engaged||!pose.moving))f=ce.enemy.x<ce.hero.x?-1:1;else if(ce&&pose.moving&&ce.hero.tx<ce.hero.x)f=-1;if(f<0)c.scale(-1,1)}
  // The portrait is rendered at 2x: take the whole 500 x 740 figure area, not its top-left quarter.
  // Portraits with wings carry extra room at the sides and top (rendered at 2x): map the
  // 500 x 740 figure area onto the sprite box and let the wings extend beyond it.
  const iw=(registered.naturalWidth||registered.width||1000)/2,ih=(registered.naturalHeight||registered.height||1600)/2;
  const side=(iw-500)/2,top=ih-800,u=w/500,v=h/740;
  // In a fight she takes the shooting pose (registeredShootBitmap: bow arm toward the foe, the other hand at her
  // cheek): the string is drawn back to that hand with an arrow on it; at each release the string snaps straight and
  // the arrow is gone for a moment. Outside a fight she stands as painted, the bow lowered.
  const age=(g.clock||0)-(g.heroShotAt??-100),fight=!bare&&age>=0&&age<REINA_AIM_HOLD,shoot=fight&&typeof registeredShootBitmap==='function'?registeredShootBitmap():null;
  // In a living fight (g.live) her wings are a picture of their own that beats, with their sparks, and her aura lies under her feet.
  const parts=g.live?heroFightParts(bare?'bare':shoot?'shoot':''):null,now=g.clock||0;if(g.live)drawHeroAura(c,now,w*.62,g.rival);
  if(shoot){const im=parts?.body||shoot.image,sw=im.width/2,sh=im.height/2,sside=(sw-500)/2,stop=sh-800,ox=-w/2,oy=-h-40*v,P=([fx,fy])=>[ox+fx*u,oy+fy*v];
   if(shoot.glow){c.save();c.shadowBlur=0;c.globalAlpha=.6+.4*Math.sin((g.clock||0)*2.6);c.drawImage(shoot.glow,ox-sside*u,oy-stop*v,sw*u,sh*v);c.restore()}   // the bow glows, pulsing
   if(shoot.glow&&shoot.box){const [bx,by,bw,bh]=shoot.box,X=ox-sside*u,Y=oy-stop*v,W=sw*u,H=sh*v,T=g.clock||0;   // sparks rising off the bow
    c.save();c.shadowBlur=0;c.globalCompositeOperation='lighter';for(let i=0;i<REINA_SPARKS;i++){const life=1.6+(i%4)*.3,p=((T+i*.37)/life)%1,fx=bx+bw*(.15+.7*((i*.37)%1)),fy=by+bh*((i*.618)%1),x=X+fx*W+p*6,y=Y+fy*H-p*34,r=(i%3?1.6:2.6)*(1-p*.5);
     const gr=c.createRadialGradient(x,y,0,x,y,r*3);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,shoot.color||'#bfe8ff');gr.addColorStop(1,'#0000');c.globalAlpha=Math.sin(Math.PI*p);c.fillStyle=gr;c.beginPath();c.arc(x,y,r*3,0,7);c.fill()}c.restore()}
   if(parts)drawFightWings(c,parts,now,ox-sside*u,oy-stop*v,sw*u,sh*v);
   softImage(c,im,ox-sside*u,oy-stop*v,sw*u,sh*v);if(parts)drawWingSparks(c,parts.fx,parts.n,now,ox-sside*u,oy-stop*v,sw*u,sh*v,parts.box,w*.085);c.shadowBlur=0;
   const geo=shoot.geom,[t0,t1]=geo.tips.map(P),hand=P(geo.hand),grip=P([geo.gx,geo.gy]),snap=age<REINA_SNAP,shake=snap?Math.sin(age*120)*(1-age/REINA_SNAP)*3*u:0;
   const mid=[(t0[0]+t1[0])/2+shake,(t0[1]+t1[1])/2],pull=snap?0:Math.min(1,(age-REINA_SNAP)/.08),nock=[mid[0]+(hand[0]-mid[0])*pull,mid[1]+(hand[1]-mid[1])*pull];// drawn again at once (2026-12-30, user: "the string is not drawn"): straight only for the blink of the release
   // The release: a flash at the bow and a short light burst along the line of flight.
   if(age<REINA_FLASH){const k=age/REINA_FLASH,fl=c.createRadialGradient(grip[0]+8*u,grip[1],0,grip[0]+8*u,grip[1],34*u*(.6+k));fl.addColorStop(0,'#ffffff');fl.addColorStop(.3,'#fff3b0cc');fl.addColorStop(1,'#ffd36a00');
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-k;c.fillStyle=fl;c.beginPath();c.arc(grip[0]+8*u,grip[1],40*u,0,7);c.fill();c.restore()}
   c.save();c.lineCap=c.lineJoin='round';for(const [col,lw] of [['#4a3420b0',3.6],['#fffaf0',1.9]]){c.strokeStyle=col;c.lineWidth=Math.max(1,lw*u);c.save();c.beginPath();c.rect(-900,-1200,1800,2400);const hd=P([241,104]);c.ellipse(hd[0],hd[1],50*u,60*v,0,0,Math.PI*2);c.clip('evenodd');/* behind her head: nothing runs over her face */c.beginPath();c.moveTo(...t0);c.lineTo(...nock);c.stroke();c.restore();c.beginPath();c.moveTo(...nock);c.lineTo(...t1);c.stroke()}
   if(age>REINA_RELOAD){const dx=grip[0]-hand[0],dy=grip[1]-hand[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,tip=[hand[0]+ux*(len+30*u),hand[1]+uy*(len+30*u)];
    c.strokeStyle='#c9a25a';c.lineWidth=Math.max(1.2,2.2*u);c.beginPath();c.moveTo(hand[0]-ux*6*u,hand[1]-uy*6*u);c.lineTo(...tip);c.stroke();
    c.fillStyle='#e9f6ff';c.beginPath();c.moveTo(tip[0]+ux*11*u,tip[1]+uy*11*u);c.lineTo(tip[0]-uy*4*u,tip[1]+ux*4*u);c.lineTo(tip[0]+uy*4*u,tip[1]-ux*4*u);c.closePath();c.fill();
    // A charged arrow: light gathers at the head while she aims, so the bow reads as a weapon.
    const charge=Math.min(1,(age-REINA_RELOAD)/.3),gl=c.createRadialGradient(tip[0],tip[1],0,tip[0],tip[1],22*u*(.6+charge*.6));gl.addColorStop(0,'#ffffffee');gl.addColorStop(.35,'#8fe3ffaa');gl.addColorStop(1,'#4aa8ff00');
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.55+charge*.45;c.fillStyle=gl;c.beginPath();c.arc(tip[0],tip[1],24*u,0,7);c.fill();
    c.strokeStyle='#bfefff';c.lineWidth=Math.max(1,1.2*u);c.globalAlpha=.35*charge;c.beginPath();c.moveTo(...hand);c.lineTo(...tip);c.stroke();c.restore();
    c.fillStyle='#7fd3a8';for(const k of [-1,1]){c.beginPath();c.moveTo(hand[0]+ux*2*u,hand[1]+uy*2*u);c.lineTo(hand[0]+ux*14*u-uy*k*5*u,hand[1]+uy*14*u+ux*k*5*u);c.lineTo(hand[0]+ux*18*u,hand[1]+uy*18*u);c.closePath();c.fill()}}
   c.restore();c.restore();return true}
  if(parts){const im=parts.body,pw=im.width/2,ph=im.height/2,X=-w/2-(pw-500)/2*u,Y=-h-(ph-800+40)*v;drawFightWings(c,parts,now,X,Y,pw*u,ph*v);softImage(c,im,X,Y,pw*u,ph*v);drawWingSparks(c,parts.fx,parts.n,now,X,Y,pw*u,ph*v,parts.box,w*.085)}
  else softImage(c,registered,-w/2-side*u,-h-(top+40)*v,iw*u,ih*v);c.restore();return true;
 }
 if(costume!=='reina'){
  const lift=motionAllowed()&&pose.moving?Math.abs(Math.sin(g.clock*9))*3:0;
  c.save();c.translate(x,floor-lift);
  // She always faces the foe while a fight is on (user: "the bow's string must always face her"): between shots the shooting pose
  // used to stay unflipped, so with the foe on her left the arrows flew out of her back. Walking to the door she faces the way she goes.
  {const ag=(g.clock||0)-(g.heroShotAt??-100),ce=g.crawl;let f=1;if(ce?.enemy&&!ce.exitReady&&(aim||ag>=0&&ag<REINA_AIM_HOLD||ce.engaged||!pose.moving))f=ce.enemy.x<ce.hero.x?-1:1;else if(ce&&pose.moving&&ce.hero.tx<ce.hero.x)f=-1;if(f<0)c.scale(-1,1)}
  if(!aim&&motionAllowed()&&pose.shooting)c.rotate(Math.sin(pose.frame*Math.PI/5)*-.035);
  const image=artBitmap(costume),bounds=globalThis.WonderArtMeta[costume]?.bounds;
  if(aim&&bounds&&image?.complete&&image.naturalWidth){const scale=Math.min(width/bounds[2],height/bounds[3]);drawAimedRanger(c,image,bounds,bounds[2]*scale,bounds[3]*scale);c.restore();return true;}
  const drawn=drawArtSprite(c,costume,0,0,width,height);c.restore();if(drawn)return true;
 }
 if(!motionAllowed()||(!pose.moving&&!pose.shooting)){if(!g.spriteIdle&&!g.crawl)return drawArtSprite(c,'reina',x,floor,width,height);pose.id='reina-shoot';pose.frame=0;}if(g.crawl&&!pose.moving&&motionAllowed())pose.frame=3;const im=artBitmap(pose.id),m=globalThis.WonderArtMeta?.[pose.id],rect=m?.frames?.[pose.frame];if(!im?.complete||!im.naturalWidth||!rect)return drawArtSprite(c,'reina',x,floor,width,height);const box=g.crawl?dungeonReinaBox(pose,rect,width,height):reinaSpriteBox(rect,width,height,m.maxFrameHeight);c.save();c.translate(x,floor);if(aim)c.scale(aim.facing,1);else if(pose.moving&&g.crawl.hero.tx<x)c.scale(-1,1);if(aim)drawAimedRanger(c,im,rect,box.w,box.h);else softImage(c,im,...rect,-box.w/2,-box.h,box.w,box.h);c.restore();return true;}
function drawMotionSprite(c,id,row,x,floor,width,height,clock=0,cols=4,rows=3){const im=artBitmap(id);if(!im?.complete||!im.naturalWidth)return false;const frame=motionAllowed()?Math.floor(clock*7)%cols:0,sw=im.naturalWidth/cols,sh=im.naturalHeight/rows,scale=Math.min(width/sw,height/sh),w=sw*scale,h=sh*scale;softImage(c,im,frame*sw,row*sh,sw,sh,x-w/2,floor-h,w,h);return true;}
function drawGoldenArrow(c,x,y,width,angle){if(typeof heroSaber==='function'&&heroSaber()){const b=heroPainted().bolt;return b==='orb'?drawMagicOrb(c,x,y,width*1.25,angle):b==='dagger'?drawDaggerBolt(c,x,y,width*1.25,angle):b==='spirit'?drawSpiritBolt(c,x,y,width*1.25,angle):b==='hammer'?drawHammerWave(c,x,y,width*1.25,angle):drawSwordWave(c,x,y,width*1.25,angle)}
 // Reina's arrow is the painted winged one (2027-01-01), gold, larger for a skill.
 if(artBitmap('arena-fx')?.naturalWidth)return boltPic(c,2,x,y,width*1.3,angle,'#ffc84a');
 c.save();
 c.translate(x,y);
 c.rotate(angle);
 c.scale(width/70,width/70);
 c.globalCompositeOperation='lighter';
 bakeDraw(c,'gold-arrow',-62,-16,104,32,c=>{
 c.globalCompositeOperation='lighter';
 c.shadowColor='#ffc746';
 c.shadowBlur=6;
 const trail=c.createLinearGradient(-54,0,-16,0);
 trail.addColorStop(0,'rgba(255,192,44,0)');
 trail.addColorStop(1,'rgba(255,208,83,.9)');
 c.fillStyle=trail;
 c.fillRect(-54,-1,38,2);
 c.strokeStyle='#ffe17a';
 c.lineWidth=2.4;
 c.beginPath();c.moveTo(-24,0);c.lineTo(22,0);c.stroke();
 c.fillStyle='#fff0a8';
 c.beginPath();c.moveTo(32,0);c.lineTo(17,-5);c.lineTo(20,0);c.lineTo(17,5);c.closePath();c.fill();
 c.fillStyle='#ffcb53';
 for(const side of [-1,1]){
  c.beginPath();c.moveTo(-14,0);c.lineTo(-22,side*5);c.lineTo(-29,side*5);c.lineTo(-24,0);c.closePath();c.fill();
 }});
 c.restore();
 return true;
}
function drawManaFireball(c,x,y,width,height,clock,angle) {
  const image=artBitmap('fire-mana-motion');
  if(!image?.complete || !image.naturalWidth) return false;
  const moving=motionAllowed();
  const frame=moving ? Math.floor(clock*12)%4 : 0;
  const cell=image.naturalWidth/2;
  const size=Math.min(width*1.15,height*2);
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.shadowColor='#ff813f';
  c.shadowBlur=7;
  softImage(c,image,(frame%2)*cell,Math.floor(frame/2)*cell,cell,cell,-size*.79,-size*.52,size,size);
  if(moving) {
    c.shadowBlur=0;
    for(let i=0;i<6;i++) {
      const phase=(clock*1.8+i/6)%1;
      const drift=Math.sin(i*2.4+phase*4)*phase*size*.13;
      c.fillStyle=i%2 ? '#d2aaff' : '#ffcd71';
      c.beginPath();
      c.arc(-size*(.25+phase*.7),drift,Math.max(.3,1.9*(1-phase)),0,Math.PI*2);
      c.fill();
    }
  }
  c.restore();
  return true;
}
function drawSpell(c,name,x,y,w,h,clock,angle=0){if(name==='arrow')return drawGoldenArrow(c,x,y,w,angle);if(name==='fire'&&drawManaFireball(c,x,y,w,h,clock,angle))return true;const row={arrow:0,fire:1,heal:2,wind:3}[name],im=artBitmap('spell-motion');if(row===undefined||!im?.complete||!im.naturalWidth)return drawRasterFX(c,name,x,y,w,h,angle);const sw=im.naturalWidth/4,sh=im.naturalHeight/4,frame=motionAllowed()?Math.floor(clock*12)%4:0;c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='lighter';c.shadowBlur=24;c.shadowColor=row===0?'#ffe18b':row===1?'#ff9854':row===2?'#9dffc3':'#b2f4ff';const glow=c.createRadialGradient(0,0,0,0,0,Math.max(w,h)*.6);glow.addColorStop(0,c.shadowColor+'66');glow.addColorStop(1,c.shadowColor+'00');c.fillStyle=glow;c.fillRect(-w*.7,-h*.7,w*1.4,h*1.4);c.drawImage(im,frame*sw,row*sh,sw,sh,-w/2,-h/2,w,h);c.restore();return true;}
function softLight(c,x,y,r,color,alpha=1){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
 const gradient=c.createRadialGradient(x,y,0,x,y,r);
 for(const [stop,opacity] of [[0,.9],[.16,.62],[.42,.22],[.72,.055],[1,0]])
  gradient.addColorStop(stop,'rgba('+color+','+opacity+')');
 c.fillStyle=gradient;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore();
}
function drawBattleAtmosphere(c,g){
 if(!motionAllowed())return;
 for(let i=0;i<7;i++){
  const x=(i*103+g.clock*(3+i%3))%720,y=100+((i*71-g.clock*4)%340+340)%340;
  softLight(c,x,y,3+i%4,'255,217,137',.19+.09*Math.sin(g.clock+i));
 }
}
