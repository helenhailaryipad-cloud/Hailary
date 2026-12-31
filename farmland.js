'use strict';
// The Sky Garden as ONE place (2026-12-31, from the user's photos of a farm she plays; "on one field it also came out beautifully"): beds, animals, the six houses, pond, pets and the
// Order Board stand on one floating island. What is ready hangs over its place and is taken with one tap. A tap on a house opens its dresser: what she has of its goods on the upper shelf,
// what is being made on the lower one, the recipes as squares below. Rules, prices and saves are those of garden.js (Garden); this file only draws. CSS `.gfl-*` (stage.css, before the generated tail).
// Places are points of the painting `garden-land` at 2400 x 1600: [x, y of the feet, width]. The land is bigger than the screen on every device and slides under the finger in both
// directions like the Cloud War map (user 2026-12-31: "make the space bigger, stretch it; not three pages, all in one, one simply moves it with the finger").
const GFL_W = 2400, GFL_H = 1600;
const GFL_BED = [0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => [1004 + c * 186, 432 + r * 182]));
const GFL_HOUSE = { mill: [1741, 446], bakery: [2070, 446], dairy: [1749, 739], loom: [2086, 739], kitchen: [1749, 1006], cook: [2091, 1006], juice: [1880, 1335] };
const GFL_ME = [318, 1098, 230];   // she sits at the pond with her rod and goes nowhere (a figure without painted steps is never moved over a place)
const GFL_HIVE = [[1004, 250], [1190, 244], [1376, 250]];
const GFL_HERD = { hen: [238, 380, 84, 78], sheep: [612, 384, 84, 92], cow: [218, 706, 86, 102], pig: [614, 706, 88, 88] };   // the first of six (two rows of three): x, y, step, width
const gflBeast = (k, i) => { const [x, y, st] = GFL_HERD[k]; return [x + i % 3 * st + (i > 2 ? 8 : 0), y + (i > 2 ? 82 : 0)]; };
const GFL_PET = { dog: [1090, 1262, 108], cat: [1240, 1300, 90], bunny: [990, 1210, 80], duck: [740, 1122, 70], hedgehog: [1500, 1300, 76], fox: [1370, 1240, 94], pupl: [1160, 1340, 80], pupc: [1010, 1330, 84] };
// px of one point: near enough that a bed is easy to hit, and never less than the screen
const gflScale = (W, H) => Math.max(W <= 560 || H <= 500 ? .6 : W < 800 ? .7 : .84, W / GFL_W, H / GFL_H);
let gflShop = '', gflRec = {}, gflN = {}, gflX = null, gflSize = '', gflUpQ = [];
const gflFisher = () => artPath('comp-fish-' + (typeof heroPainted === 'function' && heroPainted()?.art || 'reina'));
const gflPic = id => gdArt(id === 'cook' ? 'cookhouse' : id), gflAt = (x, y, w) => `left:${(x / 24).toFixed(2)}%;top:${(y / 16).toFixed(2)}%;width:${(w / 24).toFixed(2)}%;z-index:${Math.round(y)}`;
const gflShort = ms => { const m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); return ms < 6e4 ? Math.ceil(ms / 1e3) + 's' : h ? h + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : m + 'm'; };
// a clock runs down by the second; `span` = the whole time, for the golden line under it
const gflClock = ms => { const s = Math.max(0, Math.ceil(ms / 1e3)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const gflDone = (at, now, span) => Math.max(0, Math.min(100, 100 - (at - now) / span * 100)).toFixed(1);
const gflTime = (at, now, span = 0) => `<b class="gfl-t"><span data-gfl="${at}" data-span="${span}">${gflClock(at - now)}</span>${span ? `<i class="gfl-ln" style="--p:${gflDone(at, now, span)}%"></i>` : ''}</b>`, gflBub = (src, n = '', cls = '') => `<i class="gfl-bub ${cls}"><img src="${src}" alt="">${n ? `<em>${n}</em>` : ''}</i>`;
// what flies up over a place after a tap: [x, y, picture, words]
function gflUp(x, y, src, n) { gflUpQ.push([x, y, src, n]); }
function gflBed(i, v, now) {
  if (i > v.open + 2) return '';   // only the next three to buy are seen
  const [x, y] = GFL_BED[i], p = v.plots[i], soil = `<img src="${gdArt('plot')}" alt="">`, st = gflAt(x, y, 156);
  if (i >= v.open) return `<button class="gfl-o gfl-off" style="${st}" onclick="gardenBuyBed(${i})" aria-label="New bed">${denPlain}${soil}<b class="gfl-t">${i > v.open ? wico('lock') : Garden.level(S).lv < Garden.bedLv[i] ? `${wico('lock')}Lv. ${Garden.bedLv[i]}` : `${uiIcon('gold')}${fmt(Garden.bedPrice[i])}`}</b></button>`;
  if (!p) return `<button class="gfl-o" style="${st}" onclick="gflPlant(${i})" aria-label="Plant">${denPlain}${soil}<b class="gfl-plus">+</b></button>`;
  const ripe = Garden.ripe(p, now); return `<button class="gfl-o" style="${st}" onclick="gflReap(${i})" aria-label="${Garden.seed(p.seed).name}">${denPlain}${soil}<img class="gfl-crop ${ripe ? 'ripe' : ''} ${p.seed}" src="${gdStage(p, now)}" alt="">${ripe ? '<i class="gfl-s a"></i><i class="gfl-s b"></i><i class="gfl-s c"></i>' : gflTime(p.at, now, Garden.seed(p.seed).min * 6e4)}</button>`;
}
// one sign over every herd: its goods (how many), else what it wants to eat, else the time of the next one
function gflHerds(v, now) {
  const next = Garden.nextAnimal(S); return Garden.animals.map((a, ai) => {
    const [x, y, step, w] = GFL_HERD[a.k], put = i => gflAt(...gflBeast(a.k, i), w), base = ai * Garden.perKind, have = v.farm.slice(base, base + Garden.perKind), name = a.k === 'sheep' ? 'Sheep' : a.name + 's';
    let o = have.map((f, i) => `<button class="gfl-o" style="${put(i)}" onclick="gflHerd(${ai})" aria-label="${name}">${denPlain}<img src="${gdArt(a.k)}" alt=""></button>`).join('');
    if (next && next.k === a.k) { const i = have.length; o += `<button class="gfl-o gfl-new" style="${put(i)}" onclick="gardenBuyAnimal()" aria-label="Buy ${a.name}">${denPlain}<img src="${gdArt(a.k)}" alt=""><b class="gfl-t">${uiIcon('gold')}${next.cost >= 1e4 ? Math.round(next.cost / 1e3) + 'K' : fmt(next.cost)}</b></button>`; }
    if (!have.length) return o; const ok = have.filter(f => !Garden.hungry(f) && now >= f.at).length, hun = have.filter(f => Garden.hungry(f)).length, feed = v.feed[a.eat] || 0, soon = Math.min(...have.filter(f => !Garden.hungry(f)).map(f => f.at)), mx = x + step, top = y - w - 14;
    const s = ok ? gflBub(gdGood(a.prod), ok) : hun ? gflBub(gdArt('i-' + a.eat), hun, feed ? 'eat' : 'eat no') : gflTime(soon, now, Garden.farmMs(S, a));
    return o + `<button class="gfl-sign" style="left:${(mx / 24).toFixed(2)}%;top:${(top / 16).toFixed(2)}%;z-index:${Math.round(y) + 30}" onclick="gflHerd(${ai})" aria-label="${name}">${denPlain}${s}</button>`;
  }).join('');
}
const gflJobSpan = (w, j) => Garden.jobMs(S, w.recipes[j.r]) * (j.n || 1);
function gflHouses(v, now, L) {
  return Garden.shopsList.map(w => {
    const [x, y] = GFL_HOUSE[w.id], q = v.shops[w.id], st = gflAt(x, y, w.id === 'juice' ? 178 : 208);
    if (!q && w.lv > L + 1) return w.id === 'juice' ? '' : `<button class="gfl-o gfl-house gfl-far" style="${st}" onclick="gflBuild('${w.id}')" aria-label="${w.name}">${denPlain}<b class="gfl-t off">${wico('lock')}Lv. ${w.lv}</b></button>`;   // what is still far away is only its empty stone circle
    if (!q) return `<button class="gfl-o gfl-off gfl-house" style="${st}" onclick="gflBuild('${w.id}')" aria-label="${w.name}">${denPlain}<img src="${gflPic(w.id)}" alt=""><b class="gfl-t off">${L < w.lv ? `${wico('lock')}Lv. ${w.lv}` : `${uiIcon('gold')}${fmt(w.price)}`}</b></button>`;
    const ok = q.jobs.filter(j => now >= j.at), s = ok.length ? gflBub(gdGood(w.recipes[ok[0].r].out), ok.reduce((a, j) => a + (j.n || 1), 0), 'big') : q.jobs.length ? `<span class="gfl-mk">${gflBub(gdGood(w.recipes[q.jobs[0].r].out), q.jobs[0].n || 1, 'wk')}${gflTime(q.jobs[0].at, now, gflJobSpan(w, q.jobs[0]))}</span>` : '<b class="gfl-zz">z z z</b>';
    return `<button class="gfl-o gfl-house" style="${st}" onclick="gflHouse('${w.id}')" aria-label="${w.name}">${denPlain}<img src="${gflPic(w.id)}" alt="">${s}</button>`;
  }).join('');
}
// the hives stand behind the beds: a full one offers its honey (two jars while a flower stands in a bed), the next one to buy is a pale picture with its price
function gflHives(v, now, L) {
  const two = Garden.blooming(S); return GFL_HIVE.map(([x, y], i) => { const at = v.hives[i], st = gflAt(x, y, 86), pic = `<img src="${gdArt('hive')}" alt="">`;
    if (at == null) { const h = Garden.hives[i]; return i > v.hives.length || h.lv > L + 1 ? '' : `<button class="gfl-o gfl-off gfl-hive" style="${st}" onclick="gflHiveCard()" aria-label="New hive">${denPlain}${pic}<b class="gfl-t">${L < h.lv ? `${wico('lock')}Lv. ${h.lv}` : `${uiIcon('gold')}${fmt(h.price)}`}</b></button>`; }
    return `<button class="gfl-o gfl-hive" style="${st}" onclick="gflHive()" aria-label="Beehive">${denPlain}${pic}<i class="gfl-bee"><img src="${gdArt('bee')}" alt=""></i>${two ? `<i class="gfl-bee b"><img src="${gdArt('bee')}" alt=""></i>` : ''}${now >= at ? gflBub(gdGood('honey'), two ? 2 : '') : gflTime(at, now, Garden.hiveMin * 6e4)}</button>`; }).join('');
}
function gflHoney() { const n = Garden.honey(S); if (n) gflUp(1268, 130, gdGood('honey'), '+' + n); return n; }
function gflHive() { if (!gflHoney()) return gflHiveCard(); save(); wowSfx?.('star'); showGarden(); }
function gflHiveCard() {
  const v = Garden.state(S), n = v.hives.length, h = Garden.hives[n], L = Garden.level(S).lv, two = Garden.blooming(S);
  popup(`<div class="gd-pop gfl-pop"><h2>Beehives</h2><img class="gfl-big" src="${gdArt('hive')}" alt=""><p>A hive is full every ${gflShort(Garden.hiveMin * 6e4)}. Bees need no food.</p><div class="gfl-row">${Garden.flowers.map(f => `<span class="gfl-q"><img src="${gdArt(f)}" alt=""></span>`).join('')}</div><p>${two ? '<b>A flower grows in your bed: two jars from every hive.</b>' : 'Plant one of these flowers and every hive gives two jars.'}</p>${h ? L < h.lv ? `<p>The ${n ? 'next' : 'first'} hive opens at Garden Lv. ${h.lv} (you: ${L}).</p>` : `<button class="gd-big" ${S.gold < h.price ? 'disabled' : ''} onclick="gflHiveBuy()">${denPlain}${n ? 'One more hive' : 'Put up a hive'} · ${uiIcon('gold')} ${fmt(h.price)}</button>` : ''}</div>`);
}
function gflHiveBuy() { if (!Garden.buyHive(S)) return; $('#modal').close(); save(); wallet(); wowSfx?.('coin'); showGarden(); }
function gflPets(v) { const pa = Garden.pactOn(S); return v.out.filter(id => pa || !Garden.pet(id)?.pact).map(id => `<button class="gfl-o" style="${gflAt(...GFL_PET[id])}" onclick="gardenPetCard('${id}')" aria-label="${Garden.pet(id).name}">${denPlain}<img src="${gdArt('pet-' + id)}" alt=""></button>`).join(''); }
function gflBoard(now) {
  const b = Garden.board(S, now), ok = b.filter(o => Garden.canDeliver(S, o, now)).length, ids = [...new Set(b.filter(o => now >= o.at).flatMap(o => Object.keys(o.need)))].slice(0, 3);
  return `<button class="gfl-board" onclick="gflOrders()" aria-label="Orders">${denPlain}${ids.map(k => `<i><img src="${gdGood(k)}" alt=""></i>`).join('')}${ok ? '<em class="mk"></em>' : ''}</button>`;
}
function showGarden() {
  clearInterval(gardenTimer); const v = Garden.state(S), now = Date.now(), L = Garden.level(S), view = document.querySelector('.gfl-view'); if (view) gflX = [view.scrollLeft, view.scrollTop];
  const want = gardenTab; gardenTab = 'beds'; if (want === 'cook') gflShop = v.shops.cook ? 'cook' : ''; else if (want.startsWith('h-')) gflShop = v.shops[want.slice(2)] ? want.slice(2) : '';
  if (gflShop && !v.shops[gflShop]) gflShop = '';
  const m = $('#main'), W = m.clientWidth || 1376, H = m.clientHeight || 925; const u = gflScale(W, H), mw = Math.round(u * GFL_W), mh = Math.round(u * GFL_H); gflSize = W + 'x' + H;
  const ci = Garden.chests.findIndex((c, i) => !v.got.includes(i)), chest = Garden.chests[ci], buffs = Garden.activeBuffs(S, now), dewy = Garden.waterMax(S) - v.today.water, home = typeof yardOpen === 'function' && (typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE || Unlocks.open(S, Unlocks.list.find(u => u.id === 'yard')));
  m.innerHTML = `<section class="gfl-room" style="--u:${u.toFixed(4)}px;--land:url('${gdArt('land')}');--shelf:url('${gdArt('shelf')}');--gflbtn:url('${artPath('ui-btn-gold')}')">
   <div class="gfl-view" style="height:${H + 44}px"><div class="gfl-map" style="width:${mw}px;height:${mh}px">${GFL_BED.map((_, i) => gflBed(i, v, now)).join('')}${gflHives(v, now, L.lv)}${gflHerds(v, now)}${gflHouses(v, now, L.lv)}${gflPets(v)}${gflBoard(now)}
    ${chest ? `<button class="gfl-o gfl-chest" style="${gflAt(1600, 1250, 66)}" onclick="gardenChest(${ci})" aria-label="Harvest chest">${denPlain}${bagIcon(chest.id)}<b class="gfl-t">${Math.min(v.harvests, chest.at)}/${chest.at}</b></button>` : ''}
    <div class="gfl-me" style="${gflAt(...GFL_ME)}"><img src="${gflFisher()}" alt=""><i></i></div></div></div>
   <div class="gfl-top"><button data-back aria-label="Back" onclick="gflBack()">‹</button></div>
   ${buffs.length ? `<div class="gfl-buffs">${buffs.map(x => `<button onclick="gardenBuffInfo('${x.dish.out}')" aria-label="${Garden.goods[x.dish.out].name}">${denPlain}<img src="${gdGood(x.dish.out)}" alt=""><b class="gfl-t" data-gfl="${x.until}">${gflClock(x.left)}</b></button>`).join('')}</div>` : ''}
   ${gflShop ? gflDresser(gflShop, v, now) : `<div class="gfl-foot"><div class="gfl-low"><span class="kit-tag">${wico('sprout')}Lv. ${L.lv}<i class="gfl-xp" style="--p:${Math.round(L.exp / L.need * 100)}%"></i></span><span class="kit-tag gfl-w"><img src="${gdArt('can')}" alt="">${Math.max(0, dewy)}</span><span class="kit-tag gfl-g">${uiIcon('gold')}${typeof homeNum === 'function' ? homeNum(S.gold) : fmt(S.gold)}</span></div><div class="gfl-bar"><button onclick="gflAll()">${denPlain}<img src="${gdArt('egg')}" alt=""><span>Collect</span></button><button onclick="gardenBarn()" data-pic="casket">${denPlain}<span>Store</span></button><button onclick="gflOrders()" data-pic="scroll">${denPlain}<span>Orders</span></button><button onclick="gflPetList()" data-pic="paw">${denPlain}<span>Pets</span></button><button onclick="gardenFriends()" data-pic="friends">${denPlain}<span>Friends</span></button>${home && (m.clientWidth || 999) > 560 ? `<button onclick="yardOpen('garden')">${denPlain}<img src="${artPath('drawer-yard')}" alt=""><span>Home</span></button>` : ''}<button onclick="gardenRules()" data-pic="book">${denPlain}<span>Rules</span></button></div></div>`}
  </section>`;
  bagArtVars(); const q = document.querySelector('.gfl-view'); if (q) { if (!gflX) gflX = [(W < 800 ? 1190 : 1300) * u - W / 2, Math.max(0, 640 * u - H * .46)]; q.scrollLeft = gflX[0]; q.scrollTop = gflX[1]; }
  const map = document.querySelector('.gfl-map'); for (const [x, y, src, n] of gflUpQ.splice(0)) if (map?.style) { const e = document.createElement('div'); e.className = 'gfl-up'; if (!e.style) continue; e.style.cssText = `left:${x / 24}%;top:${y / 16}%`; e.innerHTML = `<img src="${src}" alt=""><b>${n}</b>`; map.append(e); setTimeout(() => e.remove(), 1300); }
  gardenTimer = setInterval(gflTick, 1000);
  if (want === 'orders') gflOrders(); else if (want === 'hive') gflHiveCard(); else if (want === 'pets') gflPetList();
}
function gflTick() {
  if (screen !== 'garden' || !document.querySelector('.gfl-room')) { clearInterval(gardenTimer); return; }
  const t = Date.now(), m = $('#main'); let redo = m.clientWidth + 'x' + m.clientHeight !== gflSize; if (redo) gflX = null;
  document.querySelectorAll('[data-gfl]').forEach(e => { const ms = +e.dataset.gfl - t; if (ms <= 0) redo = true; else { const s = gflClock(ms); if (e.textContent !== s) e.textContent = s; if (+e.dataset.span) e.nextElementSibling?.style.setProperty('--p', gflDone(+e.dataset.gfl, t, +e.dataset.span) + '%'); } });
  if (redo) { const o = document.querySelector('#modal[open] .gfl-orders'); showGarden(); if (o) gflOrders(); }
}
function gflBack() { if (gflShop) { gflShop = ''; showGarden(); } else { gflX = null; go('home'); } }
function gflPlant(i) { gardenSeeds(i); }
// what a bed can grow: a square with the plant (in the corner who eats it), its time and price
function gardenSeeds(bed) {
  const L = Garden.level(S).lv, sd = gdLast[bed] && Garden.seed(gdLast[bed]), again = sd && Garden.unlocked(S, Garden.seeds.indexOf(sd)) && S.gold >= sd.price;
  popup(`<div class="gd-pop gfl-pop"><h2>Choose a seed</h2>${again ? `<button class="gd-big" onclick="gardenPlant(${bed},'${sd.id}')">${denPlain}${sd.name} again · ${uiIcon('gold')}${fmt(sd.price)}</button>` : ''}<div class="gfl-seeds">${Garden.seeds.map((x, i) => { const ok = Garden.unlocked(S, i), cash = S.gold >= x.price, feed = Object.keys(x.give.feed || {})[0], eat = feed && Garden.feeds.find(f => f.id === feed).eats, g = x.give;
    return `<div><button class="gfl-q ${!ok ? 'lk' : cash ? 'ok' : 'no'}" ${ok && cash ? `onclick="gardenPlant(${bed},'${x.id}')"` : 'disabled'} aria-label="${x.name}">${denPlain}<img src="${gdArt(x.id)}" alt="">${eat ? `<img class="eat" src="${gdArt(eat)}" alt="">` : ''}${ok ? Object.values(g.feed || g.crop || {})[0] ? `<b>${Object.values(g.feed || g.crop)[0]}</b>` : '' : `<b>Lv. ${Garden.seedLv(i)}</b>`}</button><b>${x.name}</b><span>${gflShort(x.min * 6e4)}</span><span>${uiIcon('gold')}${fmt(x.price)}</span></div>`; }).join('')}</div></div>`);
}
// --- taking things
function gflReapOne(i) {
  const r = Garden.harvest(S, i); if (!r) return false; gdLast[i] = r.seed.id; if (typeof trailTick === 'function') trailTick('harvest'); const [x, y] = GFL_BED[i], n = Object.values(r.feed || r.crop || {})[0];
  gflUp(x, y - 90, gdArt(r.seed.id), n ? '+' + n : r.gold ? '+' + fmt(r.gold) : '+' + (r.stone || r.gem || r.essence || 1)); return true;
}
function gflReap(i) { const v = Garden.state(S); if (!Garden.ripe(v.plots[i])) return gardenTap(i); if (gflReapOne(i)) { save(); wallet(); wowSfx?.('star'); showGarden(); } }
function gflHerdOne(ai) {
  const v = Garden.state(S), a = Garden.animals[ai], base = ai * Garden.perKind, now = Date.now(), [x, y, step] = GFL_HERD[a.k]; let got = 0, fed = 0;
  for (let i = base; i < Math.min(v.farm.length, base + Garden.perKind); i++) { const f = v.farm[i]; if (!Garden.hungry(f) && now >= f.at && Garden.collect(S, i)) got++; if (Garden.hungry(v.farm[i]) && Garden.feed(S, i)) fed++; }
  if (got) gflUp(x + step, y - 90, gdGood(a.prod), '+' + got); else if (fed) gflUp(x + step, y - 90, gdArt('i-' + a.eat), '−' + fed); return got + fed;
}
function gflHerd(ai) {
  const a = Garden.animals[ai], v = Garden.state(S); if (gflHerdOne(ai)) { save(); wallet(); wowSfx?.('star'); showGarden(); return; }
  if (v.farm.slice(ai * Garden.perKind, (ai + 1) * Garden.perKind).some(f => Garden.hungry(f))) ydSource(a.eat, '', 1);
}
function gflTakeHouse(id) { const w = Garden.shop(id), out = Garden.collectShop(S, id), [x, y] = GFL_HOUSE[id]; if (out.length) gflUp(x, y - 130, gdGood(out[0]?.out || out[0]?.id || out[0]), '+' + out.length); return out.length; }
function gflHouse(id) { const q = Garden.state(S).shops[id]; if (!q) return gflBuild(id); if (q.jobs.some(j => Date.now() >= j.at)) { gflTakeHouse(id); save(); wowSfx?.('star'); if (Garden.state(S).shops[id].jobs.length) return showGarden(); } gflShop = id; showGarden(); }
function gflAll() {
  const v = Garden.state(S), now = Date.now(); let n = gflHoney(); v.plots.forEach((p, i) => { if (Garden.ripe(p, now) && gflReapOne(i)) n++; }); Garden.animals.forEach((a, i) => { n += gflHerdOne(i); }); for (const id of Object.keys(v.shops)) n += gflTakeHouse(id);
  if (!n) return toast('Nothing is ready yet'); save(); wallet(); wowSfx?.('prism'); showGarden();
}
function gflBuild(id) {
  const w = Garden.shop(id), L = Garden.level(S).lv; popup(`<div class="gd-pop gfl-pop"><h2>${w.name}</h2><img class="gfl-big" src="${gflPic(id)}" alt=""><div class="gfl-row">${w.recipes.slice(0, 5).map(r => `<span class="gfl-q"><img src="${gdGood(r.out)}" alt=""></span>`).join('')}</div>${L < w.lv ? `<p>Opens at Garden Lv. ${w.lv} (you: ${L}).</p>` : `<button class="gd-big" ${S.gold < w.price ? 'disabled' : ''} onclick="$('#modal').close();gardenShopBuy('${id}')">${denPlain}Build · ${uiIcon('gold')} ${fmt(w.price)}</button>`}</div>`);
}
// --- the dresser of a house
function gflDresser(id, v, now) {
  const w = Garden.shop(id), q = v.shops[id], order = w.recipes.map((rc, r) => ({ rc, r, why: Garden.recipeWhy(S, w, rc) })).sort((a, b) => (a.rc.clv || a.rc.lv || 0) - (b.rc.clv || b.rc.lv || 0) || a.r - b.r), can = o => !o.why && Object.entries(o.rc.need).every(([k, n]) => Garden.have(S, k) >= n);
  if (gflRec[id] == null) gflRec[id] = (order.find(can) || order[0]).r; const o = order.find(x => x.r === gflRec[id]), rc = o.rc, full = q.jobs.length >= Garden.queue, most = o.why ? 0 : Garden.makeMax(S, rc), n = Math.max(1, Math.min(most || 1, gflN[id] || 1)), c = w.cook && Garden.cookLevel(S);
  const mine = order.filter(x => Garden.have(S, x.rc.out) > 0).slice(0, 5), pad = (a, n) => a.concat(Array(Math.max(0, n - a.length)).fill('<span class="e"></span>')).join('');
  return `<div class="gfl-dim" onclick="gflBack()"></div><div class="gfl-dr"><div class="gfl-shelf"><h3>${w.name}${c ? ` · Lv. ${c.lv}` : ''}</h3><div class="gfl-line up">${pad(mine.map(x => `<button onclick="gflGood('${x.rc.out}')" aria-label="${Garden.goods[x.rc.out].name}">${denPlain}<img src="${gdGood(x.rc.out)}" alt=""><b>${Garden.have(S, x.rc.out)}</b></button>`), 5)}</div>
    <div class="gfl-line lo">${pad(q.jobs.map(j => { const g = w.recipes[j.r].out; return now >= j.at ? `<button onclick="gflTakeHouse('${id}');save();showGarden()" aria-label="Take">${denPlain}<img src="${gdGood(g)}" alt=""><b>+${j.n || 1}</b></button>` : `<span class="w"><img src="${gdGood(g)}" alt="">${j.n > 1 ? `<em>${j.n}</em>` : ''}${gflTime(j.at, now, gflJobSpan(w, j))}</span>`; }), Garden.queue)}</div></div>
   <div class="gfl-rec kit-plate"><div class="gfl-tl">${order.map(x => `<button class="gfl-q ${x.r === o.r ? 'on' : ''} ${x.why ? 'lk' : can(x) ? 'ok' : ''}" onclick="gflRec['${id}']=${x.r};gflKeep()" aria-label="${Garden.goods[x.rc.out].name}">${denPlain}<img src="${gdGood(x.rc.out)}" alt="">${x.why ? `<b>${/(\d+)$/.test(x.why) ? 'Lv. ' + x.why.match(/(\d+)$/)[1] : wico('lock')}</b>` : ''}</button>`).join('')}</div>
    <div class="gfl-nm"><b>${Garden.goods[rc.out].name}</b>${rc.buff ? `<small>${rc.buff.text}, ${rc.buff.h} h</small>` : ''}</div>
    <div class="gfl-in"><div class="gfl-calc">${Object.entries(rc.need).map(([k, c]) => { const h = Garden.have(S, k); return `<span class="${h >= c * n ? '' : 'no'}" role="button" tabindex="0" aria-label="${Garden.goods[k].name}" onclick="ydSource('${k}','',${c * n})"><img src="${gdGood(k)}" alt=""><b>${c * n}</b><small>have ${fmt(h)}</small></span>`; }).join('')}<i class="tri"></i><span class="out"><img src="${gdGood(rc.out)}" alt=""><b>${n}</b><small>${gflShort(Garden.jobMs(S, rc) * n)}</small></span></div>
     <div class="gfl-do"><button class="gfl-pm" ${n > 1 ? '' : 'disabled'} onclick="gflMany('${id}',${n - 1})" aria-label="Fewer">${denPlain}−</button><b>${n}</b><button class="gfl-pm" ${n < most ? '' : 'disabled'} onclick="gflMany('${id}',${n + 1})" aria-label="More">${denPlain}+</button><button class="gfl-go" ${o.why || full || !can(o) ? 'disabled' : ''} onclick="gflMake('${id}',${o.r},${n})">${denPlain}${w.cook ? 'Cook' : 'Make'} ${n}</button></div></div>${o.why ? `<p class="gfl-why">${o.why}</p>` : full ? '<p class="gfl-why">The shelf is full</p>' : ''}${id === 'loom' ? `<button class="gfl-sew" onclick="sewingOpen('garden')">${denPlain}${gmlCell('sew-items', 4, 2, 5)}<b>Sew a gown</b></button>` : ''}</div></div>`;
}
function gflKeep() { const t = document.querySelector('.gfl-tl')?.scrollTop || 0; showGarden(); const e = document.querySelector('.gfl-tl'); if (e) e.scrollTop = t; }
function gflMany(id, n) { gflN[id] = n; gflKeep(); }
function gflMake(id, r, n = 1) { if (Garden.make(S, id, r, Date.now(), n)) { save(); wowSfx?.('tap'); gflKeep(); } }
// --- pop-ups: one good, the store, the orders, the pets
function gflGood(id) {
  const n = Garden.have(S, id), g = Garden.goods[id], d = Garden.dish(id); if (!n) return gardenBarn();
  popup(`<div class="gd-pop gfl-pop"><h2>${g.name}</h2><img class="gfl-big" src="${gdGood(id)}" alt=""><p>You have ${fmt(n)}.${d ? ` Eat one: <b>${d.buff.text}</b> for ${d.buff.h} h.` : ''}</p><div class="gfl-row">${d ? `<button class="gd-big" onclick="gardenEat('${id}')">${denPlain}Eat</button>` : ''}<button class="gd-big" onclick="gflSell('${id}',1)">${denPlain}Sell 1 · ${uiIcon('gold')}${fmt(g.sell)}</button>${n > 1 ? `<button class="gd-big" onclick="gflSell('${id}',${n})">${denPlain}Sell all · ${uiIcon('gold')}${fmt(g.sell * n)}</button>` : ''}</div></div>`);
}
function gflSell(id, n) { if (!Garden.sell(S, id, n)) return; save(); wallet(); wowSfx?.('coin'); const shop = gflShop; showGarden(); if (Garden.have(S, id)) gflGood(id); else if (shop) $('#modal').close(); else gardenBarn(); }
function gardenBarn() {
  const ids = Object.keys(Garden.goods).filter(k => !Garden.goods[k].herb && Garden.have(S, k) > 0);
  popup(`<div class="gd-pop gfl-pop"><h2>Store</h2>${ids.length ? `<div class="gfl-tiles">${ids.map(k => `<button class="gfl-q ok" onclick="gflGood('${k}')" aria-label="${Garden.goods[k].name}">${denPlain}<img src="${gdGood(k)}" alt=""><b>${fmt(Garden.have(S, k))}</b></button>`).join('')}</div><p>Tap a thing to sell it. A dish can be eaten.</p>` : '<p>Nothing here yet. Harvest a bed or collect eggs.</p>'}</div>`);
}
function gflOrders() {
  const now = Date.now(), left = Garden.bundleLeft(S), b = Garden.board(S, now);
  popup(`<div class="gd-pop gfl-pop gfl-orders"><h2>Orders</h2>${b.map((o, i) => { if (now < o.at) return `<div class="gfl-or wait"><span>A new order in ${gflTime(o.at, now)}</span></div>`; const p = Garden.orderPay(S, o), ok = Garden.canDeliver(S, o, now);
    return `<div class="gfl-or"><div class="gfl-on">${Object.entries(o.need).map(([k, n]) => { const h = Garden.have(S, k); return `<span class="gfl-q ${h >= n ? 'ok' : 'no'}" role="button" onclick="ydSource('${k}','',${n})"><img src="${gdGood(k)}" alt=""><b>${Math.min(h, 999)}/${n}</b></span>`; }).join('')}</div><div class="gfl-op"><span>${uiIcon('gold')}${fmt(p.gold)}</span>${p.bundle ? `<span>${bagIcon('stonebag')}${p.bundle}</span>` : ''}</div><button class="gd-big" ${ok ? '' : 'disabled'} onclick="gflDeliver(${i})">${denPlain}Deliver</button><button class="gfl-swap" onclick="gflSkip(${i})" aria-label="Another order">${denPlain}${wico('renew')}</button></div>`; }).join('')}<p>${left ? `${left} more today bring crystals too.` : 'Crystals come again tomorrow.'}</p></div>`);
}
function gflDeliver(i) { if (!Garden.deliver(S, i)) return; save(); wallet(); wowSfx?.('coin'); showGarden(); gflOrders(); }
function gflSkip(i) { if (Garden.skipOrder(S, i)) { save(); showGarden(); gflOrders(); } }
function gflPetList() {
  const v = Garden.state(S), L = Garden.level(S).lv; popup(`<div class="gd-pop gfl-pop"><h2>Garden pets</h2><p>${Garden.outCount(v)} of ${Garden.outMax} are outside. Only those help.</p>${Garden.petsList.map(p => { const own = v.pets.includes(p.id), out = v.out.includes(p.id), why = Garden.adoptWhy(S, p.id);
    return `<div class="gfl-or gfl-pt"><img src="${gdArt('pet-' + p.id)}" alt="" onclick="gardenPetCard('${p.id}')"><span><b>${p.name}</b><small>${p.text}</small></span>${own ? `<button class="gd-big" ${!out && !p.pact && Garden.outCount(v) >= Garden.outMax ? 'disabled' : ''} onclick="gflPetOut('${p.id}',${!out})">${denPlain}${out ? 'Rest' : 'Outside'}</button>` : p.pact && !Garden.pactOn(S) ? `<button class="gd-big" onclick="pactOpen('pact','garden')">${denPlain}Friendship</button>` : `<button class="gd-big" ${why ? 'disabled' : ''} onclick="gardenAdopt('${p.id}')">${denPlain}${L < p.lv ? 'Lv. ' + p.lv : p.pact ? 'Free' : p.gold ? uiIcon('gold') + fmt(p.gold) : uiIcon('prism') + p.prisms}</button>`}</div>`; }).join('')}</div>`);
}
function gflPetOut(id, out) { if (Garden.setOut(S, id, out)) { save(); showGarden(); gflPetList(); } }
