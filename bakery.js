// Cloud Bakery (2026-12-17, user: "Emilio loved making a cake from ingredients: first the flour, then the butter, pour the
// milk, mix, bake it in the oven, it becomes a beautiful cake, then he decorates it and at the very end eats it").
// A children's game in seven steps, nothing to lose, no timer pressure, no rewards: choose a flavour, put six ingredients
// into the bowl (tap or drag), stir with a finger, pour into the tin, bake, decorate with toppings, eat it bite by bite.
// Rules / data in `Bakery`; screen `bakery` below the BAKERY_UI marker. Cakes baked are counted per device (localStorage
// `wow-bakery`). Art: bake-items (ingredients), bake-bowls (bowl stages, raw tins), bake-cakes (cakes, oven, spoon, steam),
// bake-tops (toppings), bake-bg, bake-cover; all 4 x 2 atlases except the two backgrounds (build-kids-art.py).
const Bakery = {
  // the ingredients in order; cell = bake-items atlas cell, c = colour of what pours out
  steps: [
    { id: 'flour', name: 'flour', cell: 0, c: '#fffaf0', how: 'Put in the flour!' },
    { id: 'sugar', name: 'sugar', cell: 1, c: '#ffffff', how: 'Add the sugar!' },
    { id: 'eggs', name: 'eggs', cell: 2, c: '#ffd34a', how: 'Crack the eggs!' },
    { id: 'butter', name: 'butter', cell: 3, c: '#ffe58a', how: 'Add the butter!' },
    { id: 'milk', name: 'milk', cell: 4, c: '#f4f8ff', how: 'Pour the milk!' },
    { id: 'flav', name: 'flavour', cell: -1, c: '', how: '' }   // the flavour's own item
  ],
  flavours: [
    { id: 'straw', name: 'Strawberry', item: 5, bowl: 2, tin: 5, cake: 0, c: '#ff6f8f', how: 'Add the strawberries!' },
    { id: 'choc', name: 'Chocolate', item: 6, bowl: 3, tin: 6, cake: 1, c: '#7a4a2a', how: 'Add the chocolate!' },
    { id: 'blue', name: 'Blueberry', item: 7, bowl: 4, tin: 7, cake: 2, c: '#7a6ad8', how: 'Add the blueberries!' }
  ],
  tops: ['Cream', 'Strawberry', 'Cherry', 'Sprinkles', 'Candle', 'Chocolate', 'Blueberries', 'Star cookie'],
  stirTurns: 4,        // full circles of the finger to mix the batter
  bakeSecs: 5,
  maxTops: 40,
  eatLeft: .06,        // the cake is eaten when less than this share of it is left
  stage: ['flavour', 'add', 'stir', 'pour', 'bake', 'decorate', 'eat'],
  // stirring: angle (radians) the finger went around the bowl centre plus the distance it travelled -> progress 0..1
  stirProgress(angle, dist, r) { return Math.min(1, Math.max(Math.abs(angle) / (2 * Math.PI * this.stirTurns), dist / (r * 2 * Math.PI * this.stirTurns * 1.4))); },
  count() { try { return JSON.parse(localStorage.getItem('wow-bakery') || '{}').cakes | 0; } catch { return 0; } },
  add() { const n = this.count() + 1; try { localStorage.setItem('wow-bakery', JSON.stringify({ cakes: n })); } catch {} return n; }
};
if (typeof module !== 'undefined') module.exports = { Bakery };

// BAKERY_UI
let bkr = null;   // {stage, f, added, stir, ang, dist, tops:[{k,x,y,s,r}], top, photo}
function bkrA(sheet, n, cls = '', st = '') { return `<i class="bkr-a ${cls}" style="--a:url('${artPath(sheet)}');--x:${n % 4};--y:${n >> 2};${st}"></i>`; }
function showBakery() {
  bkr = { stage: 'flavour', f: 0, added: 0, stir: 0, ang: 0, dist: 0, tops: [], top: 0 };
  const n = Bakery.count();
  $('#main').innerHTML = `<section class="bkr-room bkr-lobby" style="--bkr-bg:url('${artPath('bake-bg')}')">
    <button class="bkr-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <div class="bkr-card"><img class="bkr-cover" src="${artPath('bake-cover')}" alt=""><h1>Cloud Bakery</h1>
      <p>Mix, bake, decorate and eat your own cake!</p>
      <p class="bkr-pick">Which cake shall we bake?</p>
      <div class="bkr-flavs">${Bakery.flavours.map((f, i) => `<button class="bkr-flav f${i}" onclick="bakeryStart(${i})">${denPlain}${bkrA('bake-cakes', f.cake)}<b>${f.name}</b></button>`).join('')}</div>
      ${n ? `<p class="bkr-count">🎂 Cakes baked: <b>${n}</b></p>` : ''}</div>
  </section>`;
}
function bakeryStart(f) {
  bkr = { stage: 'add', f, added: 0, stir: 0, ang: 0, dist: 0, tops: [], top: 0 }; screenChangedAt = Date.now();
  bkrDraw();
}
function bkrStep(i) { const s = Bakery.steps[i], f = Bakery.flavours[bkr.f]; return s.id === 'flav' ? { ...s, name: f.name.toLowerCase(), cell: f.item, c: f.c, how: f.how } : s; }
function bkrTitle() {
  const st = bkr.stage, f = Bakery.flavours[bkr.f];
  return st === 'add' ? bkrStep(bkr.added).how : st === 'stir' ? 'Stir it round and round!' : st === 'pour' ? 'Pour the batter into the tin!' : st === 'bake' ? (bkr.baking ? 'Baking…' : 'Put the cake in the oven!')
    : st === 'decorate' ? 'Decorate your ' + f.name.toLowerCase() + ' cake!' : 'Yum! Tap to eat it!';
}
function bkrDraw() {
  const st = bkr.stage, f = Bakery.flavours[bkr.f], k = Bakery.stage.indexOf(st);
  const dots = ['🍓', '🥛', '🥄', '🍰', '🔥', '🍒', '😋'].map((e, i) => `<i class="${i < k ? 'done' : i === k ? 'cur' : ''}">${e}</i>`).join('');
  let body = '';
  if (st === 'add' || st === 'stir' || st === 'pour') {
    const shelf = st === 'add' ? `<div class="bkr-shelf">${Bakery.steps.map((_, i) => { const s = bkrStep(i); return `<button class="bkr-ing ${i < bkr.added ? 'used' : i === bkr.added ? 'next' : ''}" data-i="${i}" style="--ic:${s.c}" ${i === bkr.added ? 'onpointerdown="bkrIngDown(event)"' : 'disabled'}>${denPlain}<em class="bkr-n">${i < bkr.added ? '✓' : i + 1}</em>${bkrA('bake-items', s.cell)}<small>${s.name}</small></button>`; }).join('')}</div>` : '';
    const mix = st === 'add' ? bkr.added / 6 : 1, bat = st === 'add' ? 0 : st === 'stir' ? bkr.stir : 1;
    body = `${shelf}${st === 'add' ? `<div class="bkr-count"><b>${bkr.added}</b> / 6</div>` : ''}<div class="bkr-bowlwrap ${st}" id="bkrBowl" ${st === 'pour' ? 'onclick="bkrPour()"' : ''}>
        ${bkrA('bake-bowls', 0, 'bowl')}${bkrA('bake-bowls', 1, 'bowl mix', `opacity:${mix * (1 - bat)}`)}${bkrA('bake-bowls', f.bowl, 'bowl bat', `opacity:${bat}`)}
        ${st === 'stir' ? `${bkrA('bake-cakes', 6, 'spoon', `left:${bkr.sx ?? 56}%;top:${bkr.sy ?? 52}%`)}<svg class="bkr-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="p" cx="50" cy="50" r="46" style="stroke-dasharray:${289 * bkr.stir} 289"/></svg>` : ''}
        ${st === 'pour' ? '<b class="bkr-tap">👆 Tap</b>' : ''}<i class="bkr-pool"></i>${st !== 'pour' ? Array.from({ length: 9 }, (_, j) => `<i class="bkr-twk" style="--tx:${(j * 37) % 100}%;--ty:${(j * 53) % 80}%;--td:${(j * .41) % 2.6}s"></i>`).join('') : ''}</div>
      ${st === 'pour' ? `<div class="bkr-tinwrap" id="bkrTin">${bkrA('bake-bowls', f.tin, 'tin', 'opacity:.3;filter:grayscale(1)')}</div>` : ''}`;
  } else if (st === 'bake') {
    body = `<div class="bkr-ovenwrap ${bkr.baking ? 'hot' : ''}">${bkrA('bake-cakes', 4, 'oven')}${bkrA('bake-cakes', 5, 'oven glow')}
        ${bkr.baking ? `<svg class="bkr-ring big" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="p" id="bkrBakeRing" cx="50" cy="50" r="46" style="stroke-dasharray:0 289"/></svg>` : ''}</div>
      ${bkr.baking ? '' : `<button class="bkr-tinbtn" onclick="bkrBake()">${denPlain}${bkrA('bake-bowls', f.tin, 'tin')}<b class="bkr-tap">👆 Tap</b></button>`}`;
  } else if (st === 'decorate') {
    body = `<div class="bkr-cakewrap" id="bkrCake" onpointerdown="bkrPlace(event)">${bkrA('bake-cakes', f.cake, 'cake')}<div class="bkr-tops" id="bkrTops">${bkr.tops.map(bkrTopHtml).join('')}</div></div>
      <div class="bkr-palette">${Bakery.tops.map((t, i) => `<button class="bkr-tp ${i === bkr.top ? 'on' : ''}" onpointerdown="bkrTopDown(event,${i})" aria-label="${t}">${denPlain}${bkrA('bake-tops', i)}</button>`).join('')}</div>
      <div class="bkr-acts"><button class="bkr-lilac" onclick="bkrUndo()" ${bkr.tops.length ? '' : 'disabled'}>${denPlain}↩ Undo</button><button class="bkr-gold" onclick="bkrEat()" ${bkr.tops.length ? '' : 'disabled'}>${denPlain}Ready! 😋</button></div>`;
  } else if (st === 'eat') {
    body = `<div class="bkr-eatwrap"><canvas id="bkrPlate"></canvas><canvas id="bkrEat"></canvas><div class="bkr-fx" id="bkrFx"></div></div>`;
  }
  $('#main').innerHTML = `<section class="bkr-room bkr-play s-${st}" style="--bkr-bg:url('${artPath('bake-bg')}')">
    <div class="bkr-top"><button class="bkr-back" data-back onclick="bkrQuit()" aria-label="Back">‹</button><div class="bkr-dots">${dots}</div></div>
    <h2 class="bkr-say" id="bkrSay">${bkrTitle()}</h2>
    <div class="bkr-stage" id="bkrStage" ${st === 'stir' ? 'onpointerdown="bkrStirDown(event)"' : ''}>${body}</div>
  </section>`;
  if (st === 'eat') bkrEatInit();
}
function bkrQuit() {
  if (bkr && bkr.stage !== 'flavour' && bkr.stage !== 'done') { popup(`<div class="ps-pop"><h2>Leave the kitchen?</h2><p class="ps-pnote">This cake stays unbaked.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close()">${denPlain}Keep baking</button><button class="ps-gold" onclick="$('#modal').close();go('bakery')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'ps-mpop'); return; }
  go('bakery');
}
// --- adding ingredients: tap the glowing one, or drag it onto the bowl ---
function bkrIngDown(e) {
  if (bkr.busy) return; e.preventDefault();
  const src = e.currentTarget, r = src.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
  const ghost = src.querySelector('.bkr-a').cloneNode(true); ghost.className = 'bkr-a bkr-ghost'; ghost.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.width}px`;
  document.body.appendChild(ghost); src.classList.add('lift'); let moved = false;
  const move = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (Math.hypot(dx, dy) > 8) moved = true; ghost.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`; };
  const up = ev => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
    const b = $('#bkrBowl')?.getBoundingClientRect(), over = b && ev.clientX > b.left - 40 && ev.clientX < b.right + 40 && ev.clientY > b.top - 80 && ev.clientY < b.bottom;
    if (!moved || over) bkrPourIn(ghost); else { ghost.style.transition = 'transform .25s'; ghost.style.transform = ''; setTimeout(() => { ghost.remove(); src.classList.remove('lift'); }, 260); } };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
}
// a splash when an ingredient lands: the bowl gulps, coloured blobs and stars burst out, a ring, a happy word
function bkrSplash(s) {
  const bowl = $('#bkrBowl'); if (!bowl) return; bowl.classList.remove('gulp'); void bowl.offsetWidth; bowl.classList.add('gulp');
  const r = bowl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .36, col = s.c, n = 22;
  const ring = document.createElement('i'); ring.className = 'bkr-ringfx'; ring.style.cssText = `left:${cx}px;top:${cy}px;--c:${col}`; document.body.appendChild(ring); setTimeout(() => ring.remove(), 800);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, d = 70 + Math.random() * 130, e = document.createElement('i');
    e.className = 'bkr-burst' + (i % 3 === 0 ? ' star' : ''); e.style.cssText = `left:${cx}px;top:${cy}px;--c:${i % 4 === 0 ? '#ffe27a' : col};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--dl:${Math.random() * .08}s;--sz:${8 + Math.random() * 14}px`;
    document.body.appendChild(e); setTimeout(() => e.remove(), 1100); }
  const w = document.createElement('b'); w.className = 'bkr-pop'; w.textContent = ['Splash!', 'Great!', 'Yummy!', 'Super!', 'Wow!', 'Perfect!'][bkr.added % 6]; w.style.cssText = `left:${cx}px;top:${r.top + r.height * .1}px;--c:${col}`; document.body.appendChild(w); setTimeout(() => w.remove(), 1100);
}
function bkrPourIn(ghost) {
  bkr.busy = true; const s = bkrStep(bkr.added), b = $('#bkrBowl').getBoundingClientRect(), g = ghost.getBoundingClientRect();
  const tx = b.left + b.width * .62 - g.width / 2 - parseFloat(ghost.style.left), ty = b.top - g.height * .55 - parseFloat(ghost.style.top);
  ghost.style.transition = 'transform .45s cubic-bezier(.3,.7,.4,1)'; ghost.style.transform = `translate(${tx}px,${ty}px) rotate(-55deg) scale(1.15)`;
  if (typeof wowSfx === 'function') wowSfx('pour');
  setTimeout(() => {   // the ingredient pours: little drops / flakes fall into the bowl
    for (let i = 0; i < (s.id === 'eggs' ? 3 : 16); i++) { const d = document.createElement('i'); d.className = 'bkr-drop ' + s.id;
      d.style.cssText = `left:${b.left + b.width * (.38 + Math.random() * .22)}px;top:${b.top - g.height * .15}px;--c:${s.c};--fy:${b.height * .42}px;--dl:${i * (s.id === 'eggs' ? .2 : .035)}s`; document.body.appendChild(d); setTimeout(() => d.remove(), 1400); }
  }, 420);
  setTimeout(() => bkrSplash(s), 820);
  setTimeout(() => { ghost.remove(); bkr.added++; bkr.busy = false;
    if (bkr.added >= 6) { bkr.stage = 'stir'; if (typeof wowSfx === 'function') wowSfx('reward'); }
    bkrDraw(); }, 1250);
}
// --- stirring: drag the finger round inside the bowl (taps also stir a little) ---
// The spoon (2026-12-18, user: "after I put the spoon down I cannot grab it again"): its scoop sits in the batter and its handle
// points up-right out of the bowl. A press anywhere on the stage stirs: on the spoon it keeps the grip (no jump), elsewhere the
// scoop comes to the finger. The scoop stays inside the bowl; the stir angle is measured from the scoop.
function bkrStirDown(e) {
  if (bkr.stage !== 'stir') return; e.preventDefault(); const el = $('#bkrBowl'); if (!el) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .45, R = r.width * .42, lim = r.width * .3;
  const spoon = el.querySelector('.spoon'), sp = () => ({ x: r.left + r.width * (bkr.sx ?? 56) / 100, y: r.top + r.height * (bkr.sy ?? 52) / 100 });
  const s0 = sp(), onSpoon = e.target.closest?.('.spoon'), ox = onSpoon ? s0.x - e.clientX : 0, oy = onSpoon ? s0.y - e.clientY : 0;
  let last = Math.atan2(s0.y - cy, s0.x - cx), lx = s0.x, ly = s0.y, trail = 0;
  spoon?.classList.add('held');
  const move = ev => { let x = ev.clientX + ox, y = ev.clientY + oy; const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d > lim) { x = cx + dx * lim / d; y = cy + dy * lim / d; }
    const a = Math.atan2(y - cy, x - cx); let da = a - last; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; last = a;
    const step = Math.hypot(x - lx, y - ly); if (Math.hypot(x - cx, y - cy) > R * .12) bkr.ang += Math.abs(da);   // any direction counts, back and forth too bkr.dist += step; lx = x; ly = y;
    bkr.sx = (x - r.left) / r.width * 100; bkr.sy = (y - r.top) / r.height * 100;
    if (spoon) { spoon.style.left = bkr.sx + '%'; spoon.style.top = bkr.sy + '%'; spoon.style.rotate = `${Math.sin(a) * 14}deg`; }
    if ((trail += step) > r.width * .12) { trail = 0; bkrSwirl(el, x - r.left, y - r.top); }
    bkrStirSet(Bakery.stirProgress(bkr.ang, bkr.dist, R)); };
  const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); spoon?.classList.remove('held');
    bkr.dist += R * .9; bkrStirSet(Bakery.stirProgress(bkr.ang, bkr.dist, R)); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); move(e);
}
// a little swirl of batter where the scoop goes
function bkrSwirl(el, x, y) { const f = Bakery.flavours[bkr.f], i = document.createElement('i'); i.className = 'bkr-swirl'; i.style.cssText = `left:${x}px;top:${y}px;--c:${f.c || '#f4c6d6'}`; el.appendChild(i); setTimeout(() => i.remove(), 700); }
function bkrStirSet(p) {
  if (bkr.stage !== 'stir') return; bkr.stir = p; const el = $('#bkrBowl'); if (!el) return;
  el.querySelector('.mix').style.opacity = 1 - p; el.querySelector('.bat').style.opacity = p; el.querySelector('.bkr-ring .p').style.strokeDasharray = `${289 * p} 289`;
  if (Math.random() < .25 && typeof wowSfx === 'function') wowSfx('tap');
  if (p >= 1) { bkr.stage = 'pour'; if (typeof wowSfx === 'function') wowSfx('reward'); setTimeout(bkrDraw, 350); }
}
function bkrPour() {
  if (bkr.busy) return; bkr.busy = true; const bowl = $('#bkrBowl'), tin = $('#bkrTin .tin'), f = Bakery.flavours[bkr.f];
  bowl.classList.add('tilt'); if (typeof wowSfx === 'function') wowSfx('pour');
  setTimeout(() => {   // the batter runs from the bowl's lip into the tin
    const b = bowl.getBoundingClientRect(), t = $('#bkrTin').getBoundingClientRect(), x0 = b.right - b.width * .12, y0 = b.top + b.height * .45;
    for (let i = 0; i < 26; i++) { const d = document.createElement('i'); d.className = 'bkr-drop flav'; d.style.cssText = `left:${Math.min(x0, t.left + t.width * .3) + t.width * .4 * Math.random()}px;top:${y0}px;--c:${f.c};--fy:${t.top + t.height * .45 - y0}px;--dl:${i * .03}s`; document.body.appendChild(d); setTimeout(() => d.remove(), 1500); }
    tin.style.transition = 'opacity .9s .3s, filter .9s .3s'; tin.style.opacity = 1; tin.style.filter = 'none'; }, 600);
  setTimeout(() => { bkr.busy = false; bkr.stage = 'bake'; bkrDraw(); }, 1900);
}
function bkrBake() {
  if (bkr.baking) return; bkr.baking = true; bkrDraw(); if (typeof wowSfx === 'function') wowSfx('open');
  const t0 = performance.now(), ms = Bakery.bakeSecs * 1000;
  const tick = now => { const ring = $('#bkrBakeRing'); if (!ring || !bkr || bkr.stage !== 'bake') return; const k = Math.min(1, (now - t0) / ms); ring.style.strokeDasharray = `${289 * k} 289`;
    if (k < 1) { requestAnimationFrame(tick); return; }
    if (typeof wowSfx === 'function') wowSfx('coin'); $('#bkrSay').textContent = 'Ding! It\'s ready!';
    const puff = document.createElement('div'); puff.innerHTML = bkrA('bake-cakes', 7, 'bkr-steam'); $('.bkr-ovenwrap')?.appendChild(puff.firstChild);
    setTimeout(() => { bkr.baking = false; bkr.stage = 'decorate'; bkrDraw(); bkrSparkle($('#bkrCake')); if (typeof wowSfx === 'function') wowSfx('win'); }, 1100); };
  requestAnimationFrame(tick);
}
// --- decorating: choose a topping, tap the cake to put it there ---
function bkrTopHtml(t) { return bkrA('bake-tops', t.k, 'bkr-put', `left:${t.x * 100}%;top:${t.y * 100}%;--s:${t.s};--r:${t.r}deg`); }
function bkrPick(i) { bkr.top = i; document.querySelectorAll('.bkr-tp').forEach((b, j) => b.classList.toggle('on', j === i)); if (typeof wowSfx === 'function') wowSfx('tap'); }
// drag a topping from the palette and drop it on the cake (2026-12-17, user: "let me drag and drop the berries, not only tap")
function bkrTopDown(e, i) {
  e.preventDefault(); bkrPick(i); const src = e.currentTarget, r = src.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
  const ghost = src.querySelector('.bkr-a').cloneNode(true); ghost.className = 'bkr-a bkr-ghost'; ghost.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.width}px`;
  let moved = false;
  const move = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) > 8) { moved = true; document.body.appendChild(ghost); }
    if (moved) ghost.style.transform = `translate(${dx}px,${dy - r.width * .6}px) scale(1.35)`; };
  const up = ev => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); ghost.remove();
    if (moved && ev.type === 'pointerup') bkrPlace({ clientX: ev.clientX, clientY: ev.clientY - r.width * .6 }); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
}
function bkrPlace(e) {
  if (bkr.tops.length >= Bakery.maxTops) return; const r = $('#bkrCake').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (x < .08 || x > .92 || y < .1 || y > .86) return;
  const t = { k: bkr.top, x, y, s: +(0.9 + Math.random() * .25).toFixed(2), r: bkr.top === 4 ? 0 : Math.round((Math.random() - .5) * 40) };
  bkr.tops.push(t); const box = $('#bkrTops'); box.insertAdjacentHTML('beforeend', bkrTopHtml(t)); box.lastElementChild.classList.add('new');
  if (typeof wowSfx === 'function') wowSfx('open');
  if (bkr.tops.length === 1) document.querySelectorAll('.bkr-acts button').forEach(b => b.disabled = false);
}
function bkrUndo() { bkr.tops.pop(); $('#bkrTops').lastElementChild?.remove(); if (!bkr.tops.length) document.querySelectorAll('.bkr-acts button').forEach(b => b.disabled = true); }
function bkrSparkle(el) {
  if (!el) return; for (let i = 0; i < 14; i++) { const s = document.createElement('i'); s.className = 'bkr-spark'; s.style.cssText = `left:${10 + Math.random() * 80}%;top:${10 + Math.random() * 70}%;--dl:${Math.random() * .5}s`; el.appendChild(s); setTimeout(() => s.remove(), 1600); }
}
// --- eating: the decorated cake is drawn on a canvas; every tap bites a piece out of it ---
function bkrEat() { bkr.stage = 'eat'; bkrDraw(); }
function bkrImg(id) { const i = artBitmap(id); return i?.complete && i.naturalWidth ? i : null; }
function bkrCell(c, img, n, x, y, w, h) { const cw = img.naturalWidth / 4, ch = img.naturalHeight / 2; c.drawImage(img, (n % 4) * cw, (n >> 2) * ch, cw, ch, x, y, w, h); }
function bkrEatInit() {
  const cv = $('#bkrEat'), f = Bakery.flavours[bkr.f], cakes = bkrImg('bake-cakes'), tops = bkrImg('bake-tops');
  if (!cakes || !tops) { setTimeout(() => bkr?.stage === 'eat' && bkrEatInit(), 200); return; }
  const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(box.width * dpr); cv.width = W; cv.height = W;
  const c = cv.getContext('2d'); bkrCell(c, cakes, f.cake, 0, 0, W, W);
  // split the painting: the cake stand goes to the plate canvas under it (never eaten), the cake stays here (2026-12-17, user: "you shouldn't eat the plate")
  const plate = $('#bkrPlate'); if (plate) { plate.width = W; plate.height = W; bkrSplitPlate(c, plate.getContext('2d'), W); }
  for (const t of bkr.tops) { const s = W * .16 * t.s; c.save(); c.translate(t.x * W, t.y * W); c.rotate(t.r * Math.PI / 180); bkrCell(c, tops, t.k, -s / 2, -s / 2, s, s); c.restore(); }
  try { bkr.photo = cv.toDataURL('image/webp', .85); } catch { bkr.photo = ''; }
  bkr.full = bkrLeft(c, W); bkr.bites = 0;
  cv.addEventListener('pointerdown', bkrBite);
}
// The three cake paintings share one layout (bake-cakes cells 0-2): a cylinder whose bottom is an ellipse arc standing on a white
// cake stand. Cake = inside the arc |x - cx| <= a, y <= y0 + e * sqrt(1 - u^2) (cell units); everything else (stand, plate rim,
// pedestal) goes to the plate canvas under it and is never eaten. The plate canvas also gets the stand's top surface (ellipse) filled
// in, so a bite near the bottom shows the plate, not a hole.
const BKR_CAKE = { cx: .501, a: .29, y0: .582, e: .055 }, BKR_PLATE = { cx: .501, cy: .588, rx: .318, ry: .094, col: '#f4ece8' };
function bkrSplitPlate(c, pc, W) {
  const im = c.getImageData(0, 0, W, W), d = im.data, pl = new ImageData(W, W), q = pl.data, K = BKR_CAKE;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (!d[i + 3]) continue;
    const u = (x / W - K.cx) / K.a, cake = Math.abs(u) <= 1 && y / W <= K.y0 + K.e * Math.sqrt(1 - u * u) + .003;
    if (cake) continue; q[i] = d[i]; q[i + 1] = d[i + 1]; q[i + 2] = d[i + 2]; q[i + 3] = d[i + 3]; d[i + 3] = 0; }
  c.putImageData(im, 0, 0);
  const P = BKR_PLATE; pc.fillStyle = P.col; pc.beginPath(); pc.ellipse(P.cx * W, P.cy * W, P.rx * W, P.ry * W, 0, 0, 7); pc.fill();
  const k = document.createElement('canvas'); k.width = W; k.height = W; k.getContext('2d').putImageData(pl, 0, 0); pc.drawImage(k, 0, 0);
}
function bkrLeft(c, W) { const d = c.getImageData(0, 0, W, W).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 40) n++; return n; }
function bkrBite(e) {
  const cv = $('#bkrEat'); if (!cv || bkr.stage !== 'eat') return; e.preventDefault();
  const r = cv.getBoundingClientRect(), W = cv.width, x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * W, R = W * .13, c = cv.getContext('2d');
  c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + bkr.bites; c.beginPath(); c.arc(x + Math.cos(a) * R, y + Math.sin(a) * R, R * .32, 0, 7); c.fill(); }
  c.restore(); bkr.bites++;
  if (typeof wowSfx === 'function') wowSfx('hit');
  const fx = $('#bkrFx'), col = Bakery.flavours[bkr.f].c;
  for (let i = 0; i < 9; i++) { const d = document.createElement('i'); d.className = 'bkr-crumb'; d.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--c:${i % 3 ? col : '#fff4d8'};--dx:${(Math.random() - .5) * 140}px;--dy:${40 + Math.random() * 110}px`; fx.appendChild(d); setTimeout(() => d.remove(), 900); }
  const w = document.createElement('b'); w.className = 'bkr-yum'; w.textContent = ['Yum!', 'Mmm!', 'Nom nom!', 'Tasty!', 'Delicious!'][bkr.bites % 5]; w.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top - 30}px`; fx.appendChild(w); setTimeout(() => w.remove(), 900);
  if (bkrLeft(c, W) < bkr.full * Bakery.eatLeft || bkr.bites > 60) { bkr.stage = 'done'; c.clearRect(0, 0, W, W); setTimeout(bkrDone, 500); }
}
function bkrDone() {
  const n = Bakery.add(), f = Bakery.flavours[bkr.f];
  resultShow({ win: true, title: 'Yummy!', kicker: `Cake no. ${n}`, stars: 3,
    body: `${bkr.photo ? `<img class="bkr-photo" src="${bkr.photo}" alt="Your cake">` : ''}`,
    buttons: [['Bake another', 'gold', "go('bakery')"], ['Mini Games', 'violet', "go('games')"]] });
}
