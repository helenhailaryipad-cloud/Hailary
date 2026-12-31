'use strict';
// Sewing (2026-12-31). The user always missed it in other games: "to craft clothes herself is super for whoever likes it, not everybody needs it", and: "do not give away too many dresses, or there is
// no sense in fighting for them; they are sold too". So: FEW gowns, each only sewable, no stronger than the gold line. The Weaver's work (yarn, cloth, lace ...) teaches her; at level 2 she draws the first
// pattern herself; every further pattern is put together from 25 pieces, one lies behind the hidden gate of Sky Flight every day; a golden pattern also needs Dawn Thread, which an island of Sky Flight
// holds about every sixth day (one a week is sold for prisms). A gown is made in three steps with her own finger: cut, sew, embroider. Whoever does not sew loses nothing.
// A new gown (about one a month): a row in `gowns`, its dress art for Reina and the five painted classes, `sew-<id>` and `sew-<id>-m` (four stages on the dress form), a line in DYE_TONES.
// Optional save S.sewing {x lessons, p pieces, k [patterns], g {gown: steps done}, t threads, b week of the last bought thread}. Rules first, UI below SEWING_UI. Placeholders.
const Sewing = {
  gowns: [
    { id: 'sewlinen', name: 'Meadow Linen', lv: 2, own: true, steps: [{ cloth: 3 }, { yarn: 2 }, { lace: 2 }], thread: [0, 0, 0], stats: { attack: 30, health: 450, defense: 15 } },
    { id: 'sewdawn', name: 'Dawn Weaver', lv: 5, golden: true, steps: [{ cloth: 8 }, { yarn: 6 }, { lace: 5 }], thread: [0, 3, 2], stats: { attack: 60, health: 900, defense: 30 } }
  ],
  step: ['Cut', 'Sew', 'Embroider'], piecesFor: 25, threadEvery: 6, threadPrice: 115,
  teach: { yarn: 2, cloth: 5, lace: 6, scarf: 6, mittens: 7, blanket: 12 }, top: 10, need: lv => 15 * lv,
  gown(id) { return this.gowns.find(g => g.id === id); },
  state(s) { const v = s.sewing ??= {}; v.x ??= 0; v.p ??= 0; v.k ??= []; v.g ??= {}; v.t ??= 0; return v; },
  look(s) { const v = s.sewing || {}; return { x: v.x || 0, p: v.p || 0, k: v.k || [], g: v.g || {}, t: v.t || 0, b: v.b }; },
  level(s) { let lv = 1, e = this.look(s).x; while (lv < this.top && e >= this.need(lv)) { e -= this.need(lv); lv++; } return { lv, exp: e, need: this.need(lv), max: lv >= this.top }; },
  // the Weaver's finished things teach her (called by Garden.collectShop); the simple pattern comes with its level
  learn(s, outs) { const n = outs.reduce((a, k) => a + (this.teach[k] || 0), 0); if (!n) return; const v = this.state(s); v.x += n; const lv = this.level(s).lv; for (const g of this.gowns) if (g.own && lv >= g.lv && !v.k.includes(g.id)) v.k.push(g.id); },
  // the next pattern the gate's pieces belong to; none left = the gate gives no pieces until a new gown comes
  next(s) { const k = this.look(s).k; return this.gowns.find(g => !g.own && !k.includes(g.id)) || null; },
  piece(s) { const g = this.next(s); if (!g) return null; const v = this.state(s); v.p++; if (v.p < this.piecesFor) return { n: v.p, of: this.piecesFor }; v.p = 0; v.k.push(g.id); return { n: this.piecesFor, of: this.piecesFor, gown: g }; },
  has(s, id) { return this.look(s).k.includes(id); },
  done(s, id) { return this.look(s).g[id] || 0; },
  owns(s, id) { return this.done(s, id) >= 3; },
  week: (now = Date.now()) => Math.floor((now / 864e5 + 3) / 7),
  threadWhy(s, now) { return this.look(s).b === this.week(now) ? 'One more next Monday' : (s.scales || 0) < this.threadPrice ? 'Not enough prisms' : ''; },
  threadBuy(s, now = Date.now()) { if (this.threadWhy(s, now)) return false; const v = this.state(s); s.scales -= this.threadPrice; v.t++; v.b = this.week(now); return true; },
  why(s, id) {
    const g = this.gown(id), n = this.done(s, id), lv = this.level(s).lv; if (!g) return 'Unknown'; if (n >= 3) return 'Finished'; if (!this.has(s, id)) return g.own ? `You draw it at Sewing Lv. ${g.lv}` : `Its pattern is not complete yet`; if (lv < g.lv) return `Needs Sewing Lv. ${g.lv} (you: ${lv})`;
    const miss = Object.entries(g.steps[n]).find(([k, c]) => Garden.have(s, k) < c); if (miss) return 'Not enough ' + Garden.goods[miss[0]].name.toLowerCase(); return this.look(s).t < g.thread[n] ? 'Not enough Dawn Thread' : '';
  },
  // one step is paid when it is finished, so leaving in the middle costs nothing
  make(s, id) { if (this.why(s, id)) return null; const v = this.state(s), g = this.gown(id), n = this.done(s, id); for (const [k, c] of Object.entries(g.steps[n])) Garden.take(s, k, c); v.t -= g.thread[n]; v.g[id] = n + 1; v.x += 4; return { n: n + 1, whole: n === 2 }; },
  due(s) { return !!s.sewing && this.gowns.some(g => !this.why(s, g.id)); },
  bonus(s) { const b = {}; for (const g of this.gowns) if (this.owns(s, g.id)) for (const [k, n] of Object.entries(g.stats)) b[k] = (b[k] || 0) + n; return b; },
  valid(v) { const i = n => Number.isSafeInteger(n) && n >= 0; return v === undefined || !!v && typeof v === 'object' && i(v.x ?? 0) && i(v.p ?? 0) && (v.p ?? 0) < this.piecesFor && i(v.t ?? 0) && (v.b === undefined || i(v.b)) && Array.isArray(v.k ?? []) && (v.k ?? []).every(k => !!this.gown(k)) && !!(v.g ?? {}) && Object.entries(v.g ?? {}).every(([k, n]) => !!this.gown(k) && i(n) && n <= 3); }
};
globalThis.Sewing = Sewing;

// SEWING_UI
let sewId = '', sewFrom = '', sewRun = null;
const SEW_TOOL = [3, 4, 4];
// the line of each step over the dress form, in points of its picture (81 x 192, middle 40.5): [shoulder y, half its width, waist y, half its width, hem y, half its width]
const SEW_SHAPE = { 'linen': [21, 13, 60, 10, 131, 34], 'linen-m': [21, 18, 64, 17, 139, 24], 'dawn': [20, 13, 49, 11, 165, 34], 'dawn-m': [22, 18, 60, 14, 143, 33] };
function sewLine(key, n) {
  const [sy, sw, wy, ww, hy, hw] = SEW_SHAPE[key] || SEW_SHAPE.linen, c = 40.5, m = (sy + wy) / 2, k = (wy + hy) / 2, kw = (ww + hw) / 2 + 1;
  if (n === 0) return `M${c - sw} ${sy} Q${c - sw - 2} ${m} ${c - ww} ${wy} Q${c - kw} ${k} ${c - hw} ${hy - 4} Q${c} ${hy + 6} ${c + hw} ${hy - 4} Q${c + kw} ${k} ${c + ww} ${wy} Q${c + sw + 2} ${m} ${c + sw} ${sy} Q${c} ${sy + 12} ${c - sw} ${sy}`;
  if (n === 1) return `M${c - sw * .55} ${sy + 9} Q${c - sw * .6} ${m} ${c - ww * .55} ${wy} Q${c - kw * .5} ${k} ${c - hw * .5} ${hy - 6} Q${c} ${hy + 1} ${c + hw * .5} ${hy - 6} Q${c + kw * .5} ${k} ${c + ww * .55} ${wy} Q${c + sw * .6} ${m} ${c + sw * .55} ${sy + 9}`;
  const w = hw * .86, s = w * 2 / 7, y = x => hy - 4 + 4 * (1 - ((x - c) / hw) ** 2), row = (up, dir) => Array.from({ length: 7 }, (_, i) => { const a = c - dir * w + dir * s * i, b = a + dir * s; return `Q${(a + b) / 2} ${y((a + b) / 2) - up - 11} ${b} ${y(b) - up}`; }).join(' ');
  return `M${c - w} ${y(c - w)} ${row(0, 1)} L${c + w} ${y(c + w) - 13} ${row(13, -1)}`;
}
function sewingOpen(from) { if (from) sewFrom = from; const L = Sewing.look(S); sewId = sewId || (Sewing.gowns.find(g => L.k.includes(g.id) && !Sewing.owns(S, g.id)) || Sewing.gowns.find(g => !Sewing.owns(S, g.id)) || Sewing.gowns[0]).id; go('sewing'); }
function sewBack() { if (sewRun) { sewRun = null; return showSewing(); } const f = sewFrom; sewFrom = ''; sewId = ''; if (f === 'fashion') return go('fashion'); if (f === 'guide') return typeof guideOpen === 'function' ? guideOpen() : go('home'); gardenTab = 'h-loom'; go('garden'); }
function sewMan() { return typeof heroPainted === 'function' && !!heroPainted() && Heroes.classes.find(c => c.id === S.hero?.cls)?.sex === 'm'; }
const sewKey = g => g.id.slice(3) + (sewMan() ? '-m' : '');
function sewForm(g, n, cls = '') { return `<i class="sew-form ${cls}" style="background-image:url('${artPath('sew-' + sewKey(g))}');background-position:${n / 3 * 100}% 0"></i>`; }
const sewItem = n => gmlCell('sew-items', 4, 2, n);
function sewNeed(g, n) { const have = Sewing.look(S).t, t = g.thread[n]; return `<div class="sew-need">${gdNeed(g.steps[n])}${t ? `<span class="gd-need ${have >= t ? 'ok' : ''}" role="button" tabindex="0" aria-label="Dawn Thread" onclick="sewThread()">${sewItem(2)}${have}/${t}</span>` : ''}</div>`; }
function showSewing() {
  if (!sewId) sewId = Sewing.gowns[0].id; const g = Sewing.gown(sewId), L = Sewing.look(S), lv = Sewing.level(S), n = Sewing.done(S, g.id), has = Sewing.has(S, g.id), why = Sewing.why(S, g.id), whole = n >= 3, next = Sewing.next(S);
  const tiles = Sewing.gowns.map(x => [`<span class="sew-t">${sewForm(x, Sewing.has(S, x.id) ? 3 : 0)}</span>`, x.name, `sewId='${x.id}';showSewing()`, x.id === g.id, Sewing.owns(S, x.id) ? '✓' : Sewing.has(S, x.id) ? '' : wico('lock')]);
  gmLobby({
    id: 'sew', rib: true, title: 'Sewing', bg: 'sew-room', back: 'sewBack()', top: [[wico('sprout'), 'Lv. ' + lv.lv], [sewItem(2), L.t]],
    steps: [[sewItem(0), 'Let the Weaver work', 'Yarn, cloth and lace teach you to sew.'], [sewItem(7), 'Find patterns', `A piece lies behind the hidden gate of Sky Flight every day. ${Sewing.piecesFor} make a pattern.`], [sewItem(5), 'Cut, sew, embroider', 'Lead the tool along the line. The gown is yours for good.']],
    foot: 'Sewn gowns cannot be bought.', pic: `<div class="sew-stand">${sewForm(g, has ? n : 0, has ? '' : 'far')}</div>`,
    frame: [
      gmlTiles(tiles), `<p class="sew-name"><b>${g.name}</b>${Object.entries(g.stats).map(([k, x]) => `<span>${WonderGear.labels?.[k] || k} +${x}</span>`).join('')}</p>`,
      `<ol class="sew-steps">${Sewing.step.map((t, i) => `<li class="${i < n ? 'done' : i === n && has ? 'now' : ''}"><span>${sewItem(3 + i)}</span><b>${i < n ? '✓ ' : ''}${t}</b></li>`).join('')}</ol>`,
      whole ? gmlPlay('Wear it', `sewWear('${g.id}')`) : !has ? (g.own ? `<div class="sew-bar"><i style="width:${Math.min(100, lv.exp / lv.need * 100)}%"></i><b>Sewing ${lv.exp}/${lv.need}</b></div>${gmlLine('Work at the Weaver and you will draw it yourself.')}` : `<div class="sew-bar"><i style="width:${(next?.id === g.id ? L.p : 0) / Sewing.piecesFor * 100}%"></i><b>${sewItem(7)}${next?.id === g.id ? L.p : 0}/${Sewing.piecesFor}</b></div>${gmlLine('One piece a day, behind the hidden gate.')}`)
        : sewNeed(g, n) + (/Sewing Lv/.test(why) ? gmlLine(why) : gmlPlay(Sewing.step[n], why ? `sewMiss('${g.id}')` : `sewStart('${g.id}')`))],
    bar: [[`<img src="${artPath('garden-loom')}" alt="">`, 'Weaver', "sewFrom='';sewId='';gardenTab='h-loom';go('garden')"], [`<img src="${artPath(typeof homeArt === 'function' ? 'hi-flight' : 'garden-icon')}" alt="">`, 'Flight', "typeof skyFlightOpen==='function'&&skyFlightOpen()"], [`<img src="${artPath('hi-fashion')}" alt="">`, 'Wardrobe', "go('fashion')"]]
  });
  if (whole || why) document.querySelector('.gml-sew .gml-play')?.classList?.toggle?.('grey', !whole && !!why);
}
function sewMiss(id) { const g = Sewing.gown(id), n = Sewing.done(S, id), k = Object.entries(g.steps[n]).find(([a, c]) => Garden.have(S, a) < c); if (k) ydSource(k[0], '', k[1]); else sewThread(); }
function sewThread() {
  const t = Sewing.look(S).t, why = Sewing.threadWhy(S); popup(`<div class="gd-pop gfl-pop sew-pop"><h2>Dawn Thread</h2><div class="sew-big">${sewItem(2)}</div><p>You have ${t}. An island of Sky Flight holds one about every ${Sewing.threadEvery} days.</p><button class="gd-big" ${why ? 'disabled' : ''} onclick="sewThreadBuy()">${denPlain}Buy 1 · ${uiIcon('prism')} ${Sewing.threadPrice}</button><p>${why || 'One a week.'}</p></div>`);
}
function sewThreadBuy() { if (!Sewing.threadBuy(S)) return; save(); wallet(); wowSfx?.('prism'); $('#modal').close(); showSewing(); }
function sewWear(id) { if (!Sewing.owns(S, id)) return; if (typeof heroPainted === 'function' && heroPainted()) S.hero.look = id; else S.reinaLayers = { ...registeredLook(), dress: fittedDressId(id) }; if (typeof Dyes !== 'undefined') { /* a dye belongs to its own gown */ } save(); go('home'); }
// --- one step with her own finger: the tool follows a dotted line, what is done shines
function sewStart(id) {
  if (Sewing.why(S, id)) return showSewing(); const g = Sewing.gown(id), n = Sewing.done(S, id);
  $('#main').innerHTML = `<section class="sew-work" style="--ppbg:url('${artPath('sew-room')}')"><button data-back aria-label="Back" onclick="sewBack()">‹</button><h2 class="sew-say">${['Lead the scissors along the line', 'Sew along the line', 'Embroider along the line'][n]}</h2><div class="sew-stage">${sewForm(g, n)}${sewForm(g, n + 1, 'then')}<svg viewBox="0 0 81 192" aria-hidden="true"><path class="d" d="${sewLine(sewKey(g), n)}"/><path class="o" d="${sewLine(sewKey(g), n)}"/></svg><i class="sew-tool">${sewItem(SEW_TOOL[n])}</i></div></section>`;
  const box = document.querySelector('.sew-stage'), path = box.querySelector('.d'), over = box.querySelector('.o'), tool = box.querySelector('.sew-tool'); if (!path?.getTotalLength) return; const len = path.getTotalLength(), N = Math.round(len / 2), P = Array.from({ length: N + 1 }, (_, i) => { const q = path.getPointAtLength(len * i / N); return [q.x, q.y]; });
  over.style.strokeDasharray = `0 ${len}`; const r = sewRun = { id, n, P, len, at: 0, down: false }, show = () => { const [x, y] = P[r.at]; tool.style.left = x / .81 + '%'; tool.style.top = y / 1.92 + '%'; over.style.strokeDasharray = `${len * r.at / N} ${len}`; }; show();
  const lead = e => { if (sewRun !== r || !r.down || r.at >= N) return; const b = box.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 81, y = (e.clientY - b.top) / b.height * 192; let go1 = r.at; for (let i = r.at; i <= Math.min(N, r.at + 7); i++) if (Math.hypot(P[i][0] - x, P[i][1] - y) < 9) go1 = i; if (go1 === r.at) return; if (go1 % 6 < 2) wowSfx?.('tap'); r.at = go1; show(); if (r.at >= N) sewFinish(r); };
  box.addEventListener('pointerdown', e => { r.down = true; try { box.setPointerCapture(e.pointerId); } catch { /* fine */ } lead(e); }); box.addEventListener('pointermove', e => { for (const q of e.getCoalescedEvents?.() || [e]) lead(q); lead(e); }); for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { r.down = false; });
}
function sewFinish(r) {
  const a = Sewing.make(S, r.id); if (!a) { sewRun = null; return showSewing(); } save(); wowSfx?.(a.whole ? 'reward' : 'star'); document.querySelector('.sew-work')?.classList.add('ok');
  setTimeout(() => { if (sewRun !== r) return; sewRun = null; if (screen !== 'sewing') return; showSewing(); if (a.whole) { const g = Sewing.gown(r.id); resultShow({ win: true, title: 'You sewed it!', kicker: g.name, stars: null, body: `<div class="sew-won">${sewForm(g, 3)}</div>`, buttons: [['Wear it', 'gold', `sewWear('${g.id}')`], ['Later', 'violet', '']] }); } }, 1500);
}
