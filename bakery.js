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
  stirTurns: 3,        // full circles of the finger to mix the batter (3 since 2026-12-18)
  bakeSecs: 5,
  maxTops: 40,
  biteR: .075,         // bite radius as a share of the cake picture (was .13; user 2026-12-18: "make the bite smaller")
  eatLeft: .06,        // the cake is eaten when less than this share of it is left
  stage: ['flavour', 'add', 'stir', 'pour', 'bake', 'decorate', 'eat'],
  // stirring: angle (radians) the finger went around the bowl centre plus the distance it travelled -> progress 0..1
  stirProgress(angle, dist, r) { return Math.min(1, Math.max(Math.abs(angle) / (2 * Math.PI * this.stirTurns), dist / (r * 2 * Math.PI * this.stirTurns * 1.4))); },
  count() { try { return JSON.parse(localStorage.getItem('wow-bakery') || '{}').cakes | 0; } catch { return 0; } },
  add() { const n = this.count() + 1; try { localStorage.setItem('wow-bakery', JSON.stringify({ cakes: n })); } catch {} return n; }
};
if (typeof module !== 'undefined') module.exports = { Bakery };


// BAKERY_UI
// Second look (2026-12-18, user: "polish every step much more; buttons not working (chocolate on the blueberry cake); better motion and
// animations; smaller bites; the star flash is poor; the candle is not centred; the chocolate shows bits of blueberry"). The topping and
// ingredient atlases are now cut by shape (build-kids-art.py grouped()), so every picture is whole and centred. Every step is a staged
// scene with its own motion; all effects live in a layer inside the room (never on document.body), so nothing can stay over another screen.
let bkr = null;
const CK_STEPS = [['Flavour', 'cake'], ['Mix', 'bowl'], ['Stir', 'pot'], ['Pour', 'jug'], ['Bake', 'lantern'], ['Decorate', 'cupcake'], ['Eat', 'spoons']];
const CK_BOWL = { cx: .5, cy: .457, rx: .305, ry: .17 };      // batter ellipse in a bake-bowls cell (measured)
const CK_CAKE = { x0: .22, x1: .78, y0: .13, y1: .62 };       // where toppings may go on a cake cell
const CK_OVEN = { x0: .285, x1: .72, y0: .42, y1: .76 };      // the oven window in its cell
const CK_TOPS = [{ n: 'Cream', s: 1 }, { n: 'Strawberry', s: 1 }, { n: 'Cherry', s: 1 }, { n: 'Sprinkles', s: 1.05 }, { n: 'Candle', s: 1.1 }, { n: 'Chocolate', s: .95 }, { n: 'Blueberries', s: .95 }, { n: 'Star cookie', s: 1 }];
const CK_PIECE = { straw: 1, choc: 5, blue: 6 };               // topping cell used as falling pieces of the flavour
function ckA(sheet, n, cls = '', st = '') { return `<i class="ck-a ${cls}" style="--a:url('${artPath(sheet)}');--x:${n % 4};--y:${n >> 2};${st}"></i>`; }
function ckWait(ms) { return new Promise(r => setTimeout(r, ms)); }
function ckAlive(stage, b = bkr) { return bkr === b && b && b.stage === stage && screen === 'bakery' && !!$('#ckRoom'); }
function ckSfx(n) { if (typeof wowSfx === 'function') wowSfx(n); }
// room-relative geometry (all effects are positioned in the room's own layer)
function ckRoomRect() { return $('#ckRoom').getBoundingClientRect(); }
function ckRel(r) { const R = ckRoomRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; }
function ckFxEl(cls, x, y, st = '', html = '', ms = 1400) { const L = $('#ckFx'); if (!L) return null; const e = document.createElement('i'); e.className = cls; e.style.cssText = `left:${x}px;top:${y}px;${st}`; if (html) e.innerHTML = html; L.appendChild(e); if (ms) setTimeout(() => e.remove(), ms); return e; }
function ckBurst(x, y, col, n = 18, spread = 1) {
  ckFxEl('ck-ring', x, y, `--c:${col}`, '', 900);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.8 * spread, d = (60 + Math.random() * 120) * spread;
    ckFxEl(i % 3 ? 'ck-p' : 'ck-star', x, y, `--c:${i % 4 === 0 ? '#ffe27a' : col};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--dl:${Math.random() * .08}s;--sz:${8 + Math.random() * 12}px`, '', 1200); }
}
function ckWord(x, y, text, col = '#e0407a', big = false) { ckFxEl('ck-word' + (big ? ' big' : ''), x, y, `--c:${col}`, text, 1300); }
function ckStars(el, n = 14) { if (!el) return; const r = ckRel(el.getBoundingClientRect()); for (let i = 0; i < n; i++) ckFxEl('ck-twinkle', r.x + r.w * (.1 + Math.random() * .8), r.y + r.h * (.05 + Math.random() * .7), `--dl:${Math.random() * .7}s;--sz:${14 + Math.random() * 18}px`, '', 2000); }
function ckSay(text) { const el = $('#ckSay'); if (!el) return; el.innerHTML = `<span>${text}</span>`; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
// ---- lobby ----
function showBakery() {
  bkr = null; const n = Bakery.count();
  $('#main').innerHTML = `<section class="ck-room ck-lobby" id="ckRoom" style="--ck-bg:url('${artPath('bake-bg')}')">
    <button class="ck-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <div class="ck-lcard"><img class="ck-cover" src="${artPath('bake-cover')}" alt=""><h1>Cloud Bakery</h1>
      <p>Mix, bake, decorate and eat your own cake!</p>
      <div class="ck-lsteps">${CK_STEPS.slice(1).map(([t, e]) => `<span><i>${wico(e)}</i>${t}</span>`).join('<b>›</b>')}</div>
      <p class="ck-pick">Which cake shall we bake?</p>
      <div class="ck-flavs">${Bakery.flavours.map((f, i) => `<button class="ck-flav f${i}" onclick="bakeryStart(${i})">${denPlain}${ckA('bake-cakes', f.cake)}<b>${f.name}</b></button>`).join('')}</div>
      ${n ? `<p class="ck-cnt">${wico('cake')} Cakes baked: <b>${n}</b></p>` : ''}</div>
    <div class="ck-fx" id="ckFx"></div>
  </section>`;
}
function bakeryStart(f) { bkr = { stage: 'add', f, added: 0, stir: 0, ang: 0, dist: 0, tops: [], top: 0, busy: false }; screenChangedAt = Date.now(); ckSfx('tap'); ckDraw(); }
function ckStep(i) { const s = Bakery.steps[i], f = Bakery.flavours[bkr.f]; return s.id === 'flav' ? { ...s, name: f.name.toLowerCase(), cell: f.item, c: f.c, how: f.how } : s; }
function ckTitle() {
  const st = bkr.stage, f = Bakery.flavours[bkr.f];
  return st === 'add' ? ckStep(bkr.added).how : st === 'stir' ? 'Stir it round and round!' : st === 'pour' ? 'Pour the batter into the tin!' : st === 'bake' ? (bkr.baking ? 'Baking… smells yummy!' : 'Put the tin in the oven!')
    : st === 'decorate' ? `Decorate your ${f.name.toLowerCase()} cake!` : 'Time to eat! Tap to take a bite!';
}
function ckDraw() {
  const st = bkr.stage, f = Bakery.flavours[bkr.f], k = Bakery.stage.indexOf(st);
  const track = CK_STEPS.map(([t, e], i) => `<span class="${i < k ? 'done' : i === k ? 'cur' : ''}"><i>${i < k ? '✓' : wico(e)}</i><small>${t}</small></span>`).join('');
  let stage = '', dock = '';
  if (st === 'add') {
    stage = `<div class="ck-bowl add" id="ckBowl" onclick="ckBowlTap()"><i class="ck-spot"></i><i class="ck-shadow"></i>${ckA('bake-bowls', 0, 'ly')}${ckA('bake-bowls', 1, 'ly mix', `opacity:${Math.min(1, bkr.added / 5)}`)}${bkr.added >= 6 ? '' : ''}<b class="ck-badge" id="ckCnt">${bkr.added} / 6</b></div>`;
    dock = `<div class="ck-shelf">${Bakery.steps.map((_, i) => { const s = ckStep(i); return `<button class="ck-ing ${i < bkr.added ? 'used' : i === bkr.added ? 'next' : 'wait'}" data-i="${i}" style="--ic:${s.c || '#fff'}" onpointerdown="ckIngDown(event,${i})">${denPlain}<em>${i < bkr.added ? '✓' : i + 1}</em>${ckA('bake-items', s.cell)}<small>${s.name}</small></button>`; }).join('')}</div>`;
  } else if (st === 'stir') {
    stage = `<div class="ck-bowl stir" id="ckBowl" onpointerdown="ckStirDown(event)"><i class="ck-spot"></i><i class="ck-shadow"></i>${ckA('bake-bowls', 0, 'ly')}${ckA('bake-bowls', 1, 'ly mix', `opacity:${1 - bkr.stir}`)}${ckA('bake-bowls', f.bowl, 'ly bat', `opacity:${bkr.stir}`)}
      <i class="ck-swirl" style="--c:${f.c};--rot:0deg;opacity:${.25 + .5 * bkr.stir}"></i><i class="ck-guide ${bkr.stir > .12 ? 'off' : ''}"></i>${ckA('bake-cakes', 6, 'ck-spoon', `left:${bkr.sx ?? 62}%;top:${bkr.sy ?? 44}%`)}</div>`;
    dock = `<div class="ck-bar"><i class="ck-barf" id="ckBar" style="width:${bkr.stir * 100}%"></i><b>${wico('bowl')} Stir <span id="ckPct">${Math.round(bkr.stir * 100)}%</span></b><em>${wico('star')}</em></div><p class="ck-hint">Move your finger round inside the bowl</p>`;
  } else if (st === 'pour') {
    stage = `<div class="ck-pour"><div class="ck-bowl pour" id="ckBowl" onclick="ckPour()"><i class="ck-shadow"></i>${ckA('bake-bowls', f.bowl, 'ly')}</div>
      <div class="ck-tin" id="ckTin" onclick="ckPour()"><i class="ck-shadow"></i>${ckA('bake-bowls', f.tin, 'ly empty')}${ckA('bake-bowls', f.tin, 'ly fill')}</div></div>`;
    dock = `<button class="ck-gold" onclick="ckPour()">${denPlain}${wico('jug')} Pour!</button>`;
  } else if (st === 'bake') {
    stage = `<div class="ck-oven ${bkr.baking ? 'hot' : ''}" id="ckOven"><i class="ck-shadow"></i>${ckA('bake-cakes', 4, 'ly')}${ckA('bake-cakes', 5, 'ly glow')}<i class="ck-heat"><b></b><b></b><b></b></i></div>`;
    dock = bkr.baking ? `<div class="ck-bar bake"><i class="ck-barf" id="ckBar" style="width:0%"></i><b>${wico('lantern')} Baking…</b><em>${wico('bell')}</em></div>` : `<button class="ck-tinbtn" id="ckTinBtn" onclick="ckBake()">${denPlain}${ckA('bake-bowls', f.tin)}<b>👆 Tap to bake</b></button>`;
  } else if (st === 'decorate') {
    stage = `<div class="ck-cake" id="ckCake" onpointerdown="ckCakeDown(event)"><i class="ck-spot"></i>${ckA('bake-cakes', f.cake, 'ly')}<div class="ck-tops" id="ckTops">${bkr.tops.map(ckTopHtml).join('')}</div></div>`;
    dock = `<div class="ck-pal">${CK_TOPS.map((t, i) => `<button class="ck-tp ${i === bkr.top ? 'on' : ''}" onpointerdown="ckTopDown(event,${i})" aria-label="${t.n}">${denPlain}${ckA('bake-tops', i)}<small>${t.n}</small></button>`).join('')}</div>
      <div class="ck-acts"><button class="ck-lilac" id="ckUndo" onclick="ckUndo()" ${bkr.tops.length ? '' : 'disabled'}>${denPlain}↩ Undo</button><button class="ck-lilac" id="ckClear" onclick="ckClear()" ${bkr.tops.length ? '' : 'disabled'}>${denPlain}✕ Clear</button><button class="ck-gold" id="ckReady" onclick="ckEat()" ${bkr.tops.length ? '' : 'disabled'}>${denPlain}Ready! ${wico('spoons')}</button></div>`;
  } else if (st === 'eat') {
    stage = `<div class="ck-eat" id="ckEatBox"><canvas id="ckPlate"></canvas><canvas id="ckEat"></canvas></div>`;
    dock = `<div class="ck-bar tummy"><i class="ck-barf" id="ckBar" style="width:0%"></i><b>${wico('spoons')} Tummy <span id="ckPct">0%</span></b><em>${wico('cake')}</em></div>`;
  }
  $('#main').innerHTML = `<section class="ck-room ck-play s-${st}" id="ckRoom" style="--ck-bg:url('${artPath('bake-bg')}')">
    <div class="ck-top"><button class="ck-back" data-back onclick="ckQuit()" aria-label="Back">‹</button><div class="ck-track">${track}</div></div>
    <h2 class="ck-say pop" id="ckSay"><span>${ckTitle()}</span></h2>
    <div class="ck-stage enter" id="ckStage">${stage}</div>
    <div class="ck-dock enter">${dock}</div>
    <div class="ck-fx" id="ckFx"></div>
  </section>`;
  if (st === 'add') ckHandArm(); if (st === 'eat') ckEatInit();
}
function ckQuit() {
  if (bkr && bkr.stage !== 'done') { popup(`<div class="ps-pop"><h2>Leave the kitchen?</h2><p class="ps-pnote">This cake stays unbaked.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close()">${denPlain}Keep baking</button><button class="ps-gold" onclick="$('#modal').close();bkr=null;go('bakery')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('ps-mpop'); return; }
  bkr = null; go('bakery');
}
// ---- 1. ingredients: tap the glowing card, tap the bowl, or drag the card onto the bowl ----
let ckHandT = 0;
function ckHandArm() { clearTimeout(ckHandT); ckHandT = setTimeout(ckHand, 3200); }
function ckHand() {
  if (!ckAlive('add') || bkr.busy) return; const card = $(`.ck-ing[data-i="${bkr.added}"]`), bowl = $('#ckBowl'); if (!card || !bowl) return;
  const a = ckRel(card.getBoundingClientRect()), b = ckRel(bowl.getBoundingClientRect()), h = ckFxEl('ck-hand', a.x + a.w * .55, a.y + a.h * .5, '', '👆', 0);
  const an = h.animate([{ transform: 'translate(0,0) scale(1)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(0,0) scale(.85)', offset: .3 }, { transform: `translate(${b.x + b.w * .5 - a.x - a.w * .55}px,${b.y + b.h * .42 - a.y - a.h * .5}px) scale(.85)`, opacity: 1, offset: .85 }, { transform: `translate(${b.x + b.w * .5 - a.x - a.w * .55}px,${b.y + b.h * .42 - a.y - a.h * .5}px) scale(1)`, opacity: 0 }], { duration: 1800, easing: 'ease-in-out' });
  an.onfinish = () => { h.remove(); ckHandArm(); };
}
function ckHandStop() { clearTimeout(ckHandT); document.querySelectorAll('.ck-hand').forEach(e => e.remove()); }
function ckBowlTap() { if (bkr?.stage === 'add' && !bkr.busy) { const card = $(`.ck-ing[data-i="${bkr.added}"]`); if (card) ckPourIn(card, null); } }
function ckIngDown(e, i) {
  if (!bkr || bkr.stage !== 'add') return; e.preventDefault(); ckHandStop();
  const card = e.currentTarget;
  if (bkr.busy) { if (i > bkr.added) { (bkr.queue ||= new Set()).add(i); card.classList.remove('nudge'); void card.offsetWidth; card.classList.add('press'); } return; }   // a quick tap during the pour is remembered
  if (i !== bkr.added) { card.classList.remove('nudge'); void card.offsetWidth; card.classList.add('nudge'); ckSay(i < bkr.added ? 'That one is in already!' : `First the ${ckStep(bkr.added).name}!`); setTimeout(() => ckAlive('add') && ckSay(ckTitle()), 1500); return; }
  const r = ckRel(card.getBoundingClientRect()), x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let ghost = null, moved = false;
  try { card.setPointerCapture(id); } catch (err) {}
  const off = () => { window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); };
  const mv = ev => { if (ev.pointerId !== id || !ckAlive('add')) return; const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!moved && Math.hypot(dx, dy) > 10) { moved = true; ghost = ckFxEl('ck-ghost', r.x, r.y, `width:${r.w}px;height:${r.w}px`, ckA('bake-items', ckStep(i).cell), 0); card.classList.add('lift'); }
    if (ghost) ghost.style.transform = `translate(${dx}px,${dy - 20}px) scale(1.15) rotate(${Math.max(-20, Math.min(20, dx / 12))}deg)`;
    const b = $('#ckBowl')?.getBoundingClientRect(); $('#ckBowl')?.classList.toggle('hover', !!(b && ev.clientX > b.left && ev.clientX < b.right && ev.clientY > b.top - 60 && ev.clientY < b.bottom)); };
  const up = ev => { if (ev.pointerId !== id) return; off(); if (!ckAlive('add')) { ghost?.remove(); return; }
    const bw = $('#ckBowl'), b = bw.getBoundingClientRect(), over = ev.clientX > b.left - 30 && ev.clientX < b.right + 30 && ev.clientY > b.top - 80 && ev.clientY < b.bottom; bw.classList.remove('hover');
    if (ev.type === 'pointerup' && (!moved || over)) ckPourIn(card, ghost);
    else if (ghost) { ghost.animate([{ transform: ghost.style.transform }, { transform: 'translate(0,0) scale(1)' }], { duration: 260, easing: 'ease-out' }).onfinish = () => { ghost.remove(); card.classList.remove('lift'); }; } };
  window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
}
async function ckPourIn(card, ghost) {
  const b0 = bkr; b0.busy = true; ckHandStop(); const s = ckStep(b0.added), bowl = $('#ckBowl'), br = ckRel(bowl.getBoundingClientRect());
  const mx = br.x + br.w * CK_BOWL.cx, my = br.y + br.h * CK_BOWL.cy, cr = ckRel(card.getBoundingClientRect()), sz = Math.min(cr.w, br.w * .42);
  card.classList.add('lift');
  if (!ghost) ghost = ckFxEl('ck-ghost', cr.x, cr.y, `width:${cr.w}px;height:${cr.w}px`, ckA('bake-items', s.cell), 0);
  const g = ghost.getBoundingClientRect(), gr = ckRel(g), tx = mx + br.w * .16 - gr.x - gr.w / 2, ty = br.y - gr.h * .35 - gr.y, tilt = s.id === 'butter' || s.id === 'eggs' ? -25 : -62;
  ghost.style.transform = ''; ghost.animate([{ transform: `translate(0,0)` }, { transform: `translate(${tx * .5}px,${ty - 60}px) rotate(${tilt / 3}deg) scale(1.1)`, offset: .55 }, { transform: `translate(${tx}px,${ty}px) rotate(${tilt}deg) scale(${sz / gr.w})` }], { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
  ckSfx('pour'); await ckWait(520); if (bkr !== b0 || !$('#ckFx')) { ghost.remove(); return; }
  const sx = gr.x + tx + gr.w * .2, sy = gr.y + ty + gr.h * .55;   // the spout / opening of the tilted item
  await ckPourFx(s, sx, sy, mx, my, br); if (bkr !== b0 || !$('#ckFx')) { ghost.remove(); return; }
  ghost.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${tx + 60}px,${ty - 50}px) rotate(10deg) scale(.6)` }], { duration: 350, fill: 'forwards' }).onfinish = () => ghost.remove();
  bowl.classList.remove('gulp'); void bowl.offsetWidth; bowl.classList.add('gulp'); ckBurst(mx, my - br.h * .05, s.c, 16, .8); ckWord(mx, br.y - 10, ['Splash!', 'Great!', 'Yummy!', 'Super!', 'Wow!', 'Perfect!'][b0.added % 6], s.id === 'flav' ? s.c : '#e0407a');
  b0.added++; const mix = bowl.querySelector('.mix'); if (mix) mix.style.opacity = Math.min(1, b0.added / 5);
  const cnt = $('#ckCnt'); if (cnt) { cnt.textContent = `${b0.added} / 6`; cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump'); }
  card.classList.remove('lift', 'next'); card.classList.add('used'); card.querySelector('em').textContent = '✓';
  const nx = $(`.ck-ing[data-i="${b0.added}"]`); if (nx) { nx.classList.remove('wait'); nx.classList.add('next'); }
  await ckWait(450); if (bkr !== b0) return; b0.busy = false;
  if (b0.added >= 6) { ckSay('All in! Now let\'s stir!'); ckSfx('reward'); await ckWait(900); if (bkr === b0) { b0.stage = 'stir'; ckDraw(); } }
  else if (b0.queue?.has(b0.added)) { b0.queue.delete(b0.added); const c2 = $(`.ck-ing[data-i="${b0.added}"]`); if (c2) { c2.classList.remove('press'); ckPourIn(c2, null); } }
  else { b0.queue?.clear(); ckSay(ckTitle()); ckHandArm(); }
}
// how each ingredient goes in
async function ckPourFx(s, sx, sy, mx, my, br) {
  const fall = (cls, x, y, n, st, dur = 1000, gap = 30) => { for (let i = 0; i < n; i++) ckFxEl(cls, x + (Math.random() - .5) * 18, y, `--c:${s.c};--tx:${mx - x + (Math.random() - .5) * br.w * .3}px;--ty:${my - y + (Math.random() - .3) * br.h * .08}px;--dl:${i * gap / 1000}s;${st || ''}`, '', dur + i * gap); };
  if (s.id === 'flour') { fall('ck-dust', sx, sy, 34, '--sz:9px', 900, 14); await ckWait(520); for (let i = 0; i < 6; i++) ckFxEl('ck-puff', mx + (Math.random() - .5) * br.w * .4, my - br.h * .06, `--dl:${i * .05}s;--sz:${br.w * (.16 + Math.random() * .12)}px`, '', 1400); }
  else if (s.id === 'sugar') { fall('ck-dust sugar', sx, sy, 30, '--sz:7px', 900, 14); for (let i = 0; i < 8; i++) ckFxEl('ck-twinkle', mx + (Math.random() - .5) * br.w * .5, my - br.h * (.05 + Math.random() * .2), `--dl:${.3 + i * .06}s;--sz:16px`, '', 1600); await ckWait(560); }
  else if (s.id === 'eggs') { for (let i = 0; i < 2; i++) { ckFxEl('ck-egg', sx + i * 26, sy, `--tx:${mx - sx - 20 + i * 40}px;--ty:${my - sy}px;--dl:${i * .22}s`, '<b></b>', 1400); } await ckWait(420); ckFxEl('ck-crack', mx - 20, my - 6, '', '', 700); await ckWait(220); ckFxEl('ck-crack', mx + 20, my - 6, '', '', 700); await ckWait(260); }
  else if (s.id === 'butter') { ckFxEl('ck-butter', sx, sy, `--tx:${mx - sx}px;--ty:${my - sy}px;width:${br.w * .2}px;height:${br.w * .2}px`, ckA('bake-items', 3), 1300); await ckWait(620); }
  else if (s.id === 'milk') { const dx = mx - sx, dy = my - sy, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 180 / Math.PI - 90;
    ckFxEl('ck-stream', sx, sy, `--c:${s.c};height:${L}px;transform:rotate(${a}deg)`, '', 1100); for (let i = 0; i < 3; i++) setTimeout(() => $('#ckFx') && ckFxEl('ck-ripple', mx, my, `--c:#ffffff`, '', 900), 300 + i * 220); await ckWait(900); }
  else { const pc = CK_PIECE[Bakery.flavours[bkr.f].id]; for (let i = 0; i < 9; i++) ckFxEl('ck-piece', sx + (Math.random() - .5) * 30, sy, `--tx:${mx - sx + (Math.random() - .5) * br.w * .34}px;--ty:${my - sy + (Math.random() - .3) * br.h * .06}px;--dl:${i * .06}s;--rt:${(Math.random() - .5) * 720}deg;width:${br.w * .11}px;height:${br.w * .11}px`, ckA('bake-tops', pc), 1500); await ckWait(820); }
}
// ---- 2. stir: drag the finger round inside the bowl; the batter swirls after the spoon ----
function ckStirDown(e) {
  if (!bkr || bkr.stage !== 'stir' || bkr.busy) return; e.preventDefault(); const el = $('#ckBowl'); if (!el) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width * CK_BOWL.cx, cy = r.top + r.height * CK_BOWL.cy, rx = r.width * CK_BOWL.rx * .92, ry = r.height * CK_BOWL.ry * .92, id = e.pointerId;
  const spoon = el.querySelector('.ck-spoon'), sw = el.querySelector('.ck-swirl'); spoon?.classList.add('held'); el.querySelector('.ck-guide')?.classList.add('off');
  let last = null, lx = null, ly = null, trail = 0, rot = bkr.rot || 0;
  const mv = ev => { if (ev.pointerId !== id || !ckAlive('stir')) return;
    let x = ev.clientX, y = ev.clientY; const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.hypot(nx, ny); if (d > 1) { x = cx + nx / d * rx; y = cy + ny / d * ry; }
    const a = Math.atan2((y - cy) / ry, (x - cx) / rx); if (last !== null) { let da = a - last; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; if (Math.hypot((x - cx) / rx, (y - cy) / ry) > .2) { bkr.ang += Math.abs(da); rot += da * 57.3; } bkr.dist += Math.hypot(x - lx, y - ly); trail += Math.hypot(x - lx, y - ly); }
    last = a; lx = x; ly = y; bkr.rot = rot;
    bkr.sx = (x - r.left) / r.width * 100; bkr.sy = (y - r.top) / r.height * 100;
    if (spoon) { spoon.style.left = bkr.sx + '%'; spoon.style.top = bkr.sy + '%'; spoon.style.setProperty('--tw', `${Math.sin(a) * 12}deg`); }
    if (sw) sw.style.setProperty('--rot', rot + 'deg');
    if (trail > r.width * .1) { trail = 0; const R = ckRel(r); ckFxEl('ck-blob', x - r.left + R.x, y - r.top + R.y, `--c:${Bakery.flavours[bkr.f].c}`, '', 700); }
    ckStirSet(Bakery.stirProgress(bkr.ang, bkr.dist, Math.max(rx, ry))); };
  const up = ev => { if (ev.pointerId !== id) return; window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); spoon?.classList.remove('held');
    if (ckAlive('stir')) { bkr.dist += rx * .6; ckStirSet(Bakery.stirProgress(bkr.ang, bkr.dist, Math.max(rx, ry))); } };
  window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); mv(e);
}
function ckStirSet(p) {
  if (!ckAlive('stir')) return; const old = bkr.stir; bkr.stir = p; const el = $('#ckBowl');
  el.querySelector('.mix').style.opacity = 1 - p; el.querySelector('.bat').style.opacity = p; const sw = el.querySelector('.ck-swirl'); if (sw) sw.style.opacity = .25 + .5 * p;
  $('#ckBar').style.width = p * 100 + '%'; $('#ckPct').textContent = Math.round(p * 100) + '%';
  if (Math.floor(old * 4) < Math.floor(p * 4) && p < 1) { ckSfx('tap'); const R = ckRel($('#ckBar').getBoundingClientRect()); ckFxEl('ck-twinkle', R.x + R.w * p, R.y + R.h / 2, '--sz:22px', '', 1200); }
  if (p >= 1 && !bkr.busy) { bkr.busy = true; ckSfx('reward'); const r = ckRel(el.getBoundingClientRect()); ckBurst(r.x + r.w / 2, r.y + r.h * .4, Bakery.flavours[bkr.f].c, 22); ckWord(r.x + r.w / 2, r.y + r.h * .3, 'Smooth!', '#e0407a', true); ckSay('Perfectly smooth!');
    const b0 = bkr; setTimeout(() => { if (bkr === b0 && b0.stage === 'stir') { b0.busy = false; b0.stage = 'pour'; ckDraw(); } }, 1200); }
}
// ---- 3. pour: the bowl tips over the tin, a stream of batter fills it from the bottom ----
async function ckPour() {
  if (!bkr || bkr.stage !== 'pour' || bkr.busy) return; const b0 = bkr; b0.busy = true;
  const bowl = $('#ckBowl'), tin = $('#ckTin'), f = Bakery.flavours[b0.f], bR = ckRel(bowl.getBoundingClientRect()), tR = ckRel(tin.getBoundingClientRect());
  const lipX = bR.x + bR.w * .84, lipY = bR.y + bR.h * .34, tx = tR.x + tR.w * .5, ty = tR.y + tR.h * .42;
  const mvx = tx - bR.w * .3 - lipX, mvy = tR.y - bR.h * .25 - lipY;
  bowl.animate([{ transform: 'none' }, { transform: `translate(${mvx}px,${mvy}px) rotate(38deg)` }], { duration: 700, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
  ckSfx('pour'); ckSay('Glug, glug, glug…'); document.querySelector('.s-pour .ck-gold')?.setAttribute('disabled', '');
  await ckWait(650); if (bkr !== b0 || !$('#ckFx')) return;
  const nlx = lipX + mvx + bR.w * .02, nly = lipY + mvy + bR.h * .3, L = Math.hypot(tx - nlx, ty - nly), a = Math.atan2(ty - nly, tx - nlx) * 180 / Math.PI - 90;
  ckFxEl('ck-stream batter', nlx, nly, `--c:${f.c};height:${L}px;transform:rotate(${a}deg)`, '', 1700);
  const fill = tin.querySelector('.fill'); fill.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
  for (let i = 0; i < 4; i++) setTimeout(() => $('#ckFx') && ckFxEl('ck-ripple', tx, ty, `--c:${f.c}`, '', 900), 250 + i * 300);
  await ckWait(1550); if (bkr !== b0 || !$('#ckFx')) return;
  bowl.animate([{ transform: `translate(${mvx}px,${mvy}px) rotate(38deg)`, opacity: 1 }, { transform: `translate(${mvx - 120}px,${mvy - 140}px) rotate(10deg) scale(.6)`, opacity: 0 }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
  tin.classList.add('gulp'); ckBurst(tx, ty, f.c, 14, .7); ckWord(tx, tR.y - 10, 'Full!', '#e0407a'); ckSfx('reward');
  await ckWait(900); if (bkr === b0) { b0.busy = false; b0.stage = 'bake'; ckDraw(); }
}
// ---- 4. bake: the tin slides into the oven, a timer bar, Ding!, the cake comes out ----
async function ckBake() {
  if (!bkr || bkr.stage !== 'bake' || bkr.baking) return; const b0 = bkr, f = Bakery.flavours[b0.f];
  const btn = $('#ckTinBtn'), oven = $('#ckOven'), tR = ckRel(btn.querySelector('.ck-a').getBoundingClientRect()), oR = ckRel(oven.getBoundingClientRect());
  const wx = oR.x + oR.w * (CK_OVEN.x0 + CK_OVEN.x1) / 2, wy = oR.y + oR.h * (CK_OVEN.y0 + CK_OVEN.y1) / 2, k = oR.w * (CK_OVEN.x1 - CK_OVEN.x0) * .7 / tR.w;
  const fly = ckFxEl('ck-ghost', tR.x, tR.y, `width:${tR.w}px;height:${tR.h}px`, ckA('bake-bowls', f.tin), 0); btn.style.visibility = 'hidden'; ckSfx('open');
  fly.animate([{ transform: 'none' }, { transform: `translate(${wx - tR.x - tR.w / 2}px,${wy - tR.y - tR.h / 2 - 60}px) scale(${k * 1.15})`, offset: .6 }, { transform: `translate(${wx - tR.x - tR.w / 2}px,${wy - tR.y - tR.h / 2}px) scale(${k})`, opacity: .0 }], { duration: 750, easing: 'ease-in-out', fill: 'forwards' });
  await ckWait(760); fly.remove(); if (bkr !== b0 || b0.stage !== 'bake') return;
  b0.baking = true; ckDraw(); const t0 = performance.now(), ms = Bakery.bakeSecs * 1000;
  await new Promise(res => { const tick = now => { if (bkr !== b0 || b0.stage !== 'bake' || !$('#ckBar')) return res(); const q = Math.min(1, (now - t0) / ms); $('#ckBar').style.width = q * 100 + '%'; if (q < 1) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
  if (bkr !== b0 || b0.stage !== 'bake' || !$('#ckOven')) return;
  ckSfx('coin'); ckSay('Ding! It\'s ready!'); const ov = $('#ckOven'); ov.classList.add('ding'); const R = ckRel(ov.getBoundingClientRect());
  ckWord(R.x + R.w * .5, R.y + R.h * .05, wico('bell') + ' Ding!', '#e09a10', true); ckFxEl('ck-steam', R.x + R.w * .25, R.y - R.h * .12, `width:${R.w * .5}px;height:${R.w * .5}px`, ckA('bake-cakes', 7), 1600);
  await ckWait(900); if (bkr !== b0) return;
  // the cake floats out of the oven window to the middle
  const cake = ckFxEl('ck-ghost', R.x + R.w * .3, R.y + R.h * .45, `width:${R.w * .4}px;height:${R.w * .4}px`, ckA('bake-cakes', f.cake), 0);
  cake.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'translateY(-30px) scale(1.25)', opacity: 1, offset: .7 }, { transform: 'translateY(-20px) scale(1.15)', opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
  ckSfx('win'); ckStars(cake, 10); await ckWait(900); cake.remove(); if (bkr === b0) { b0.baking = false; b0.stage = 'decorate'; ckDraw(); ckStars($('#ckCake'), 14); }
}
// ---- 5. decorate: choose a topping, tap the cake (or drag the topping onto it) ----
function ckTopHtml(t) { const T = CK_TOPS[t.k]; return `<i class="ck-put k${t.k}" style="left:${t.x * 100}%;top:${t.y * 100}%;--s:${(t.s * T.s).toFixed(2)};--r:${t.r}deg;z-index:${Math.round(t.y * 100)}">${ckA('bake-tops', t.k)}${t.k === 4 ? '<b class="ck-flame"></b>' : ''}</i>`; }
function ckPick(i) { bkr.top = i; document.querySelectorAll('.ck-tp').forEach((b, j) => b.classList.toggle('on', j === i)); ckSfx('tap'); }
function ckTopDown(e, i) {
  if (!bkr || bkr.stage !== 'decorate') return; e.preventDefault(); ckPick(i);
  const src = e.currentTarget, r = ckRel(src.getBoundingClientRect()), x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let ghost = null;
  try { src.setPointerCapture(id); } catch (err) {}
  const off = () => { window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); };
  const mv = ev => { if (ev.pointerId !== id || !ckAlive('decorate')) return; const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!ghost && Math.hypot(dx, dy) > 10) ghost = ckFxEl('ck-ghost', r.x, r.y, `width:${r.w}px;height:${r.w}px`, ckA('bake-tops', i), 0);
    if (ghost) ghost.style.transform = `translate(${dx}px,${dy - r.w * .7}px) scale(1.3)`; };
  const up = ev => { if (ev.pointerId !== id) return; off(); const had = !!ghost; ghost?.remove(); if (!ckAlive('decorate')) return;
    if (had && ev.type === 'pointerup') ckPlace(ev.clientX, ev.clientY - r.w * .7, true);
    else if (!had && ev.type === 'pointerup') ckSay(`Now tap the cake to add the ${CK_TOPS[i].n.toLowerCase()}!`); };
  window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
}
function ckCakeDown(e) { if (!bkr || bkr.stage !== 'decorate') return; e.preventDefault(); ckPlace(e.clientX, e.clientY, false); }
function ckPlace(cx, cy, dragged) {
  const cake = $('#ckCake'); if (!cake) return; if (bkr.tops.length >= Bakery.maxTops) { ckSay('Wow, so many! Your cake is full.'); return; }
  const r = cake.getBoundingClientRect(), x = (cx - r.left) / r.width, y = (cy - r.top) / r.height, C = CK_CAKE;
  if (x < C.x0 - .06 || x > C.x1 + .06 || y < C.y0 - .08 || y > C.y1 + .08) { if (!dragged) { const R = ckRel(r); ckFxEl('ck-miss', cx - ckRoomRect().left, cy - ckRoomRect().top, '', '', 600); } ckSay('Put it on the cake!'); return; }
  const t = { k: bkr.top, x: +Math.min(C.x1, Math.max(C.x0, x)).toFixed(3), y: +Math.min(C.y1, Math.max(C.y0, y)).toFixed(3), s: +(.92 + Math.random() * .2).toFixed(2), r: bkr.top === 4 ? 0 : Math.round((Math.random() - .5) * 36) };
  bkr.tops.push(t); const box = $('#ckTops'); box.insertAdjacentHTML('beforeend', ckTopHtml(t)); box.lastElementChild.classList.add('new');
  const R = ckRel(r); ckBurst(R.x + t.x * R.w, R.y + t.y * R.h, ['#fff4d8', '#ff6f8f', '#ff3a4a', '#ffd24a', '#ffb3c8', '#8a4a2a', '#5a5ad8', '#ffd27a'][t.k], 7, .45); ckSfx('open');
  ['ckUndo', 'ckClear', 'ckReady'].forEach(id => { const b = $('#' + id); if (b) b.disabled = false; });
  if (bkr.tops.length === 1) ckSay('Lovely! Add more, then tap Ready!');
}
function ckUndo() { if (!bkr?.tops.length) return; bkr.tops.pop(); const el = $('#ckTops')?.lastElementChild; if (el) { el.classList.add('gone'); setTimeout(() => el.remove(), 220); } if (!bkr.tops.length) ['ckUndo', 'ckClear', 'ckReady'].forEach(id => { const b = $('#' + id); if (b) b.disabled = true; }); }
function ckClear() { if (!bkr?.tops.length) return; bkr.tops = []; document.querySelectorAll('#ckTops .ck-put').forEach((el, i) => { el.style.animationDelay = i * .02 + 's'; el.classList.add('gone'); setTimeout(() => el.remove(), 260 + i * 20); }); ['ckUndo', 'ckClear', 'ckReady'].forEach(id => { const b = $('#' + id); if (b) b.disabled = true; }); }
// ---- 6. eat: the decorated cake on a canvas; every tap takes a small bite ----
function ckEat() { if (!bkr?.tops.length) return; bkr.stage = 'eat'; ckSfx('reward'); ckDraw(); }
function ckImg(id) { const i = artBitmap(id); return i?.complete && i.naturalWidth ? i : null; }
function ckCell(c, img, n, x, y, w, h) { const cw = img.naturalWidth / 4, ch = img.naturalHeight / 2; c.drawImage(img, (n % 4) * cw, (n >> 2) * ch, cw, ch, x, y, w, h); }
function ckEatInit() {
  const cv = $('#ckEat'), f = Bakery.flavours[bkr.f], cakes = ckImg('bake-cakes'), tops = ckImg('bake-tops');
  if (!cakes || !tops) { setTimeout(() => ckAlive('eat') && ckEatInit(), 200); return; }
  const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(box.width * dpr); cv.width = W; cv.height = W;
  const c = cv.getContext('2d'); ckCell(c, cakes, f.cake, 0, 0, W, W);
  const plate = $('#ckPlate'); if (plate) { plate.width = W; plate.height = W; bkrSplitPlate(c, plate.getContext('2d'), W); }
  for (const t of bkr.tops.slice().sort((a, b) => a.y - b.y)) { const s = W * .16 * t.s * CK_TOPS[t.k].s; c.save(); c.translate(t.x * W, t.y * W); c.rotate(t.r * Math.PI / 180); ckCell(c, tops, t.k, -s / 2, -s / 2, s, s); c.restore(); }
  try { bkr.photo = cv.toDataURL('image/webp', .85); } catch { bkr.photo = ''; }
  bkr.full = bkrLeft(c, W); bkr.bites = 0;
  cv.addEventListener('pointerdown', ckBite);
}
// The three cake paintings share one layout (bake-cakes cells 0-2): a cylinder whose bottom is an ellipse arc standing on a white
// cake stand. Cake = inside the arc; everything else (stand, plate rim, pedestal) goes to the plate canvas under it and is never eaten.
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
function ckBite(e) {
  const cv = $('#ckEat'); if (!cv || !ckAlive('eat')) return; e.preventDefault();
  const r = cv.getBoundingClientRect(), W = cv.width, x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * W, R = W * Bakery.biteR, c = cv.getContext('2d');
  // only a tap on the cake itself bites
  const px = c.getImageData(Math.max(0, Math.min(W - 1, Math.round(x))), Math.max(0, Math.min(W - 1, Math.round(y))), 1, 1).data; let hit = px[3] > 20;
  if (!hit) { const d = c.getImageData(Math.max(0, Math.round(x - R)), Math.max(0, Math.round(y - R)), Math.round(R * 2), Math.round(R * 2)).data; for (let i = 3; i < d.length; i += 40) if (d[i] > 40) { hit = true; break; } }
  if (!hit) return;
  c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + bkr.bites * .7; c.beginPath(); c.arc(x + Math.cos(a) * R * .95, y + Math.sin(a) * R * .95, R * .28, 0, 7); c.fill(); }
  c.restore(); bkr.bites++;
  ckSfx('hit'); const box = $('#ckEatBox'); box.classList.remove('chomp'); void box.offsetWidth; box.classList.add('chomp');
  const R0 = ckRel(r), fx = R0.x + (e.clientX - r.left), fy = R0.y + (e.clientY - r.top), col = Bakery.flavours[bkr.f].c;
  for (let i = 0; i < 8; i++) ckFxEl('ck-crumb', fx, fy, `--c:${i % 3 ? col : '#fff4d8'};--dx:${(Math.random() - .5) * 120}px;--dy:${30 + Math.random() * 90}px;--sz:${5 + Math.random() * 7}px`, '', 900);
  if (bkr.bites % 3 === 1) { document.querySelectorAll('#ckFx .ck-word').forEach(w => w.remove()); ckWord(fx, fy - 30, ['Yum!', 'Mmm!', 'Nom nom!', 'Tasty!', 'Delicious!', 'So good!'][((bkr.bites / 3) | 0) % 6], '#e0407a'); }
  const left = bkrLeft(c, W), eaten = Math.min(1, (1 - left / bkr.full) / (1 - Bakery.eatLeft));
  const bar = $('#ckBar'); if (bar) { bar.style.width = eaten * 100 + '%'; $('#ckPct').textContent = Math.round(eaten * 100) + '%'; }
  if (left < bkr.full * Bakery.eatLeft || bkr.bites > 140) { bkr.stage = 'done'; c.clearRect(0, 0, W, W); setTimeout(ckFinish, 450); }
}
// ---- the end: a celebration card in the room (stars pop one by one with a soft glow, the cake photo) ----
function ckFinish() {
  if (!bkr || screen !== 'bakery' || !$('#ckRoom')) return; const n = Bakery.add(), room = $('#ckRoom'); document.querySelectorAll('#ckFx .ck-word').forEach(w => w.remove());
  ckSfx('win'); const plate = $('#ckEatBox'); if (plate) ckStars(plate, 12);
  const card = document.createElement('div'); card.className = 'ck-end';
  card.innerHTML = `<div class="ck-endin"><i class="ck-rays"></i><h2>Yummy!</h2><p class="ck-endk">Cake no. ${n} · all eaten up!</p>
    <div class="ck-estars">${[0, 1, 2].map(i => `<span style="--d:${.35 + i * .28}s"><i class="ck-st"></i></span>`).join('')}</div>
    ${bkr.photo ? `<div class="ck-photo"><img src="${bkr.photo}" alt="Your cake"></div>` : ''}
    <div class="ck-eacts"><button class="ck-gold" onclick="bkr=null;go('bakery')">${denPlain}${wico('cake')} Bake another</button><button class="ck-lilac" onclick="bkr=null;go('games')">${denPlain}Mini Games</button></div></div>`;
  room.appendChild(card);
  [0, 1, 2].forEach(i => setTimeout(() => { if (!card.isConnected) return; ckSfx('coin'); const s = card.querySelectorAll('.ck-estars span')[i]; if (!s) return; const R = ckRel(s.getBoundingClientRect()); for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2; ckFxEl('ck-p', R.x + R.w / 2, R.y + R.h / 2, `--c:${j % 2 ? '#ffd24a' : '#fff4b0'};--dx:${Math.cos(a) * 60}px;--dy:${Math.sin(a) * 60}px;--sz:8px;--dl:0s`, '', 900); } }, 450 + i * 280));
}
