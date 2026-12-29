/* GPT Image production artwork. Text, state and gameplay remain real UI. */
'use strict';
const ART_ICON_INDEX={hero:0,equipment:1,dungeons:2,castle:3,dragon:4,more:5,gold:6,wishes:7,crystals:8,quests:9,burst:10,heal:11,wind:12,shield:13,party:14,exp:15};
const UTILITY_ICONS={settings:0,ranking:1,power:2,pause:3,play:4,close:5,back:6,check:7,enhance:8,star:9,gem:10,craft:11,upload:12,download:13,gift:14,refresh:15};
const STAT_ICONS={attack:0,health:1,defense:2,accuracy:3,penetration:4,crit:5,speed:6,resistance:7,potion:8,scales:9,chest:10,lock:11,plus:12,pointer:13,laurel:14,walk:15};
const ART_IMAGE_CACHE=new Map();
function equippedRanger(){
 const gear=S.equipment;
 const armor=gear?.items.find(entry=>entry.uid===gear.equipped.armor);
 return ({'armor-t3':'reina-t3','armor-t4':'reina-t3','armor-t5':'reina-t5','armor-t6':'reina-t5','armor-t7':'reina-t5','armor-t8':'reina-t8'})['armor-t'+(armor?WonderGear.artTier(WonderGear.catalog[armor.template].tier):1)] || 'reina';
}
// Our own small painted icons instead of emoji (owner: "every icon is ours"): wico('gift') = <w-i>, one line high, coloured like the paintings; atlas ui-wico (build-wico.py, 5 x 8). Html only, never textContent.
const WICO=['scroll','report','gift','quest','purse','cup','medal','casket','star','crown','calendar','book','time','lock','bear','shield','lantern','bell','cake','flag','swords','renew','sprout','hen','hammer','pot','paw','gown','orb','engine','wheel','rocket','spring','wrench','friends','bowl','jug','cupcake','spoons','horn'];let wicoSet=false;
function wico(id){const n=WICO.indexOf(id);if(n<0)return '';if(!wicoSet&&typeof document!=='undefined'&&document.documentElement?.style?.setProperty){wicoSet=true;document.documentElement.style.setProperty('--wico',`url("${artPath('ui-wico')}")`)}return `<w-i class="w-${id}" style="background-position:${n%5*25}% ${(n/5|0)*100/7}%"></w-i>`}
function artPath(id){const revision=document.querySelector('meta[name="wonder-release"]')?.content||'fitting-v4';if(/^(?:fit-control-|fit-icon-|leaflight-|mount-icon-|comp-)/.test(id))return 'assets/generated/'+id+'.webp?v='+encodeURIComponent(revision);return id==='reina'?'assets/ranger-cartoon.webp':'assets/generated/'+(/^(?:look-(?:stand|ride)-[1-7]|parts-(?:stand|ride))$/.test(id)?'skin2-':'')+id+'.webp'+(/^(?:fashion-wing-\d+|look-ride-[2367]|parts-ride)$/.test(id)?'?v=wardrobe3':'');}
function artImage(id,alt='',cls=''){return `<img class="generated-image ${cls}" src="${artPath(id)}" alt="${alt}" loading="lazy" decoding="async">`;}
function sectionArtwork(id,alt){return `<div class="section-artwork">${artImage(id,alt)}</div>`;}
function uiIcon(name,cls=''){if(name==='back')return `<span class="gpt-icon back-ico ${cls}" aria-hidden="true"></span>`;if(name==='pearl')return `<span class="gpt-icon icon-pearl ${cls}" aria-hidden="true"></span>`;if(name==='energy')return `<span class="gpt-icon icon-energy ${cls}" aria-hidden="true"></span>`;if(name==='prism')return `<span class="gpt-icon icon-prism ${cls}" aria-hidden="true"></span>`;const group=name in UTILITY_ICONS?'utility':name in STAT_ICONS?'stat':'main',n=group==='utility'?UTILITY_ICONS[name]:group==='stat'?STAT_ICONS[name]:ART_ICON_INDEX[name]??5;return `<span class="gpt-icon icon-${group} ${cls}" style="--art-col:${n%4};--art-row:${Math.floor(n/4)}" aria-hidden="true"></span>`;}
function statIcon(key,cls=''){return uiIcon(({accuracy:'accuracy',dodge:'wind',critDamage:'crit',critResistance:'resistance',shieldHealth:'shield',elementalAttack:'burst',elementalDefense:'crystals',armor:'equipment',attackInterval:'speed',healing:'heal',power:'power',attack:'attack',defense:'defense',health:'health',crit:'crit',speed:'speed',penetration:'penetration',damageBonus:'burst',damageReduction:'shield',block:'resistance',expBonus:'exp'})[key]||'exp',cls);}

function allyArt(id,cls=''){const names={nyra:'Nyra Moonveil',kael:'Kael Emberstride',pip:'Pip Copperwing',vesper:'Vesper Ash',briar:'Briar Foxglove',orin:'Orin Starforge'};return artImage(id,names[id]||'AI adventurer',cls);}
function artBitmap(id){if(typeof Image==='undefined')return null;if(!ART_IMAGE_CACHE.has(id)){const image=new Image();image.onload=()=>{if(typeof game!=='undefined'&&game&&document.querySelector('#game')){if(game.kind==='battle')drawBattle();else if(game.kind==='defense')drawDefense();else if(game.kind==='merge')drawMerge();}};image.src=artPath(id);ART_IMAGE_CACHE.set(id,image);}return ART_IMAGE_CACHE.get(id);}
function drawArtSprite(c,id,x,floor,width,height){const image=artBitmap(id);if(!image?.complete||!image.naturalWidth)return false;const rect=globalThis.WonderArtMeta?.[id]?.bounds||[0,0,image.naturalWidth,image.naturalHeight],scale=Math.min(width/rect[2],height/rect[3]),w=rect[2]*scale,h=rect[3]*scale;softImage(c,image,...rect,x-w/2,floor-h,w,h);return true;}
function drawArtScene(c,id,w=720,h=520,alpha=1){const image=artBitmap(id);if(!image?.complete||!image.naturalWidth)return false;c.save();c.globalAlpha=alpha;const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight),sw=w/scale,sh=h/scale;c.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,0,0,w,h);c.restore();return true;}
function drawAtlasIcon(c,name,x,y,size){const group=name in UTILITY_ICONS?'utility-icons':name in STAT_ICONS?'stat-icons':'ui-icons',n=group==='utility-icons'?UTILITY_ICONS[name]:group==='stat-icons'?STAT_ICONS[name]:ART_ICON_INDEX[name]??5,image=artBitmap(group);if(!image?.complete||!image.naturalWidth)return false;const w=image.naturalWidth/4,h=image.naturalHeight/4;c.drawImage(image,(n%4)*w,Math.floor(n/4)*h,w,h,x-size/2,y-size/2,size,size);return true;}

// Light without blurring on every frame (2026-12-24, user: "it lags"): a canvas shadow is blurred again at every draw, and iPad Safari pays
// for each one (a fight had ~55 a frame). softRim paints the blurred light of a picture ONCE, small, and lays that under it; softImage =
// c.drawImage for a figure whose caller has set shadowColor / shadowBlur. bakeDraw keeps any drawing with shadows as a picture.
const SOFT_RIMS=typeof WeakMap!=='undefined'?new WeakMap():null,BAKED=new Map();
const canvasScale=c=>{const m=c.getTransform?.();return m?Math.hypot(m.a,m.b)||1:1};
function softRim(c,im,sx,sy,sw,sh,dx,dy,dw,dh,color,blur,alpha=1){
 if(!SOFT_RIMS||typeof document==='undefined'||!(dw>0)||!(dh>0))return;const s=Math.max(.2,Math.round(canvasScale(c)*5)/5),q=Math.min(s,s*4/blur),W=Math.round(dw*q),H=Math.round(dh*q);if(W<2||H<2)return;
 let map=SOFT_RIMS.get(im);if(!map)SOFT_RIMS.set(im,map=new Map());const key=[sx|0,sy|0,sw|0,W,H,color,blur].join();let r=map.get(key);
 if(!r){if(map.size>40)map.clear();const b=blur*q/s,pad=Math.ceil(b*1.6)+2,cv=document.createElement('canvas');cv.width=W+pad*2;cv.height=H+pad*2;const x=cv.getContext('2d');if(!x?.drawImage)return;
  x.shadowColor=color;x.shadowBlur=b;x.drawImage(im,sx,sy,sw,sh,pad,pad,W,H);x.shadowColor='transparent';x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,cv.width,cv.height);r={cv,pad:pad/W};map.set(key,r)}
 const px=r.pad*dw,py=r.pad*W/H*dh;c.save();c.shadowColor='transparent';c.globalAlpha*=alpha;c.drawImage(r.cv,dx-px,dy-py,dw+px*2,dh+py*2);c.restore()}
function softImage(c,im,...a){
 if(!(c.shadowBlur>0)||a.length!==8&&a.length!==4){c.drawImage(im,...a);return}
 const b=a.length===8?a:[0,0,im.naturalWidth||im.width,im.naturalHeight||im.height,...a];softRim(c,im,...b,c.shadowColor,c.shadowBlur);c.save();c.shadowColor='transparent';c.drawImage(im,...a);c.restore()}
function bakeDraw(c,key,x,y,w,h,paint){
 const s=Math.min(4,Math.ceil(canvasScale(c)*4)/4),k=key+'@'+s;let cv=BAKED.get(k);
 if(!cv){if(typeof document==='undefined'||!c.getTransform){paint(c);return}if(BAKED.size>60)BAKED.clear();cv=document.createElement('canvas');cv.width=Math.ceil(w*s);cv.height=Math.ceil(h*s);const p=cv.getContext('2d');p.scale(s,s);p.translate(-x,-y);paint(p);BAKED.set(k,cv)}
 c.drawImage(cv,x,y,w,h)}
// Dragon Merge eggs: each egg's shell (alpha > 128) in the 2048 x 2048 atlas (cell 13 = the second dragon): centre x, centre y, equal-area diameter.
// The physics circle is r, so the shell is drawn MERGE_EGG_FIT x 2r wide: eggs touch where their circles touch (no gap).
const MERGE_EGG_BODY=[[276,254,387],[770,259,401],[1275,257,406],[1787,262,403],[267,773,416],[771,774,410],[1270,763,425],[1792,777,448],[257,1289,464],[767,1283,468],[1280,1314,403],[1791,1289,474],[253,1790,489],[768,1802,476]],MERGE_EGG_FIT=1.05;
// Eggs more vivid (2026-12-18, user: "the eggs are pale; less glow, more vibrant"): the atlas is boosted once in pixels (saturation, contrast),
// no canvas filter (iPad Safari ignores it). MERGE_EGG_VIVID = [saturation, contrast].
const MERGE_EGG_VIVID=[1.12,1.04];let mergeEggCache=null;
function mergeEggBitmap(img){if(mergeEggCache?.src===img.src)return mergeEggCache.cv;let cv=img;try{const w=img.naturalWidth,h=img.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,w,h),p=d.data,[sa,co]=MERGE_EGG_VIVID,cl=v=>v<0?0:v>255?255:v;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2],l=.299*r+.587*g+.114*b;for(let j=0;j<3;j++){const v=l+(p[i+j]-l)*sa;p[i+j]=cl((v-128)*co+128)}}x.putImageData(d,0,0);cv=k}catch(e){cv=img}mergeEggCache={src:img.src,cv};return cv}
function generatedEgg(c,x,y,r,k,glow){const raw=artBitmap('merge-eggs');if(!raw?.complete||!raw.naturalWidth)return false;const image=mergeEggBitmap(raw),u=raw.naturalWidth/2048,cell=512*u,[bx,by,bd]=MERGE_EGG_BODY[k]||[(k%4+.5)*512,(Math.floor(k/4)+.5)*512,400],s=r*2*MERGE_EGG_FIT/(bd*u),sx=(k%4)*cell,sy=Math.floor(k/4)*cell;
c.save();
c.globalCompositeOperation='source-over';
if(glow){c.shadowColor=glow[0];c.shadowBlur=Math.max(2,Math.round(glow[1]/3)*3)}else c.shadowBlur=0;
softImage(c,image,sx,sy,cell,cell,x-(bx*u-sx)*s,y-(by*u-sy)*s,cell*s,cell*s);
c.restore();return true;}
function actionArtName(text){const t=text.toLowerCase();for(const [pattern,name]of [[/rank|hall of wonder/,'ranking'],[/setting/,'settings'],[/resume|start|next hall/,'play'],[/pause/,'pause'],[/finish|close|leave/,'close'],[/back|return(?!ed)|hero$/,'back'],[/enhance|upgrade/,'enhance'],[/star/,'star'],[/gem/,'gem'],[/craft/,'craft'],[/import|restore/,'download'],[/export|sync|save/,'upload'],[/gift|chest/,'gift'],[/sort|refresh/,'refresh'],[/approach/,'walk'],[/celestial|burst|arrow/,'burst'],[/healing|heal|bloom/,'heal'],[/windstep|breeze|dodge/,'wind'],[/castle|tower|wave|defen/,'castle'],[/merge|egg|dragon/,'dragon'],[/dungeon|boss|adventure|spar/,'dungeons'],[/wish|summon/,'wishes'],[/enhance|crystal|material/,'crystals'],[/equip|craft|salvage|armor/,'equipment'],[/exp|level|star|sanctuary/,'exp'],[/party|ally|invite|realm/,'party'],[/quest|journal|save|sync|restore|export|import/,'quests'],[/gold|claim|gift|bounty/,'gold']])if(pattern.test(t))return name;return 'more';}
function decorateArt(){if(typeof document==='undefined')return;for(const root of [document.querySelector('#main'),document.querySelector('#modalBody')])for(const cell of root?.querySelectorAll?.('.reward,.portal-rewards>span,.milestone>span:last-child,.quest-progress>strong')||[]){if(cell.querySelector('.gpt-icon,.equipment-art,img'))continue;cell.insertAdjacentHTML('afterbegin',uiIcon(actionArtName(cell.textContent),'inline-art'));}for(const root of [document.querySelector('#main'),document.querySelector('#modalBody')])for(const button of root?.querySelectorAll?.('button')||[]){if(button.querySelector('img,svg,.gpt-icon,.equipment-art')||button.matches('.equipment-cell,.sheet-menu button,#gearSectionButton'))continue;const label=button.textContent.trim();if(label.length<2)continue;button.insertAdjacentHTML('afterbegin',uiIcon(actionArtName(label),'action-art-icon'));}}
if(typeof document!=='undefined')document.addEventListener('click',()=>requestAnimationFrame(decorateArt));
