'use strict';
// Wing Atelier (2026-12-18, user: "wings sold whole for 13 EUR next to gacha wings at 1,800 pulls (~1,140 EUR) is not comparable;
// sell them like the reference's Fashion: open it for 10.99, then every 10.99 makes it stronger, 60K, 120K, 180K ..."). One showpiece
// wing a UTC week (Monday) from `pool` = the rites' grand wings and Moonwell's MR set wings, never one whose rite runs that week
// (the gacha keeps its own grand prize). A Wing Pack (EUR 10.99 = the wings + 680 prisms) opens them; every further pack adds their
// base stats once more (+100%), up to `max` packs a wing. Star packs for a pool wing she owns (from the Atelier or Star Rites) are
// on sale any week; opening is only in the wing's week. Ultra wings stay Star Rites only. Payment is NOT connected: the price opens
// an info card, ?debug=1 Test purchase `atlPay` (counts for Top-up Fest / SVIP / Grace through cuPaid). Optional save
// `S.watl {t:{wingId: packs}, u:[wings opened here]}`: an opened wing's first pack is its first copy (Star Rites bonus counts it),
// every further pack adds the base again (`extra`). Placeholders.
const Atelier = {
  anchor: Date.UTC(2026, 10, 30),
  pool: ['fashion-wing-30', 'fashion-wing-28', 'fashion-wing-31', 'fashion-wing-33', 'fashion-wing-45', 'fashion-wing-34', 'fashion-wing-35', 'fashion-wing-36', 'fashion-wing-43'],
  eur: 10.99, oldEur: 32.99, prisms: 680, max: 10,
  week(now = Date.now()) { return Math.floor((now - this.anchor) / (7 * 864e5)); },
  weekEnd(now = Date.now()) { return this.anchor + (this.week(now) + 1) * 7 * 864e5; },
  // rites running at any time of the week
  busy(now = Date.now()) {
    const a = this.anchor + this.week(now) * 7 * 864e5, b = a + 7 * 864e5 - 1, out = new Set();
    for (let p = Rites.period(a); p <= Rites.period(b); p++) out.add(Rites.rite(p).id);
    return out;
  },
  featured(now = Date.now()) {
    const busy = this.busy(now), c = this.pool.filter(id => !busy.has(Rites.wingRite(id)?.id));
    return c.length ? c[Math.floor(this.week(now) / 2) % c.length] : this.pool[this.week(now) % this.pool.length];
  },
  next(now = Date.now()) { return this.featured(this.weekEnd(now) + 1); },
  name(id) { return Rites.wingNameOf(id); },
  rar(id) { return Rites.spWings[id] ? 'SP' : 'MR'; },
  base(id) { return Rites.wingStatsOf(id); },
  raw(s) { const v = s.watl || (s.watl = { t: {}, u: [] }); v.t ??= {}; v.u ??= []; return v; },
  packs(s, id) { return s.watl?.t?.[id] || 0; },
  owns(s, id) { return (s.reinaFashion?.wingSkins || []).includes(id); },
  extra(s, id) { const n = this.packs(s, id); return Math.max(0, n - ((s.watl?.u || []).includes(id) ? 1 : 0)); },
  // the wing's multiplier of its base stats: Star Rites copies (first copy 1, a star .3) + every extra pack 1
  mul(s, id) { return (this.owns(s, id) ? Rites.starMul(Rites.wingTier(s, id)) : 0) + this.extra(s, id); },
  why(s, id, now = Date.now()) {
    if (!this.pool.includes(id)) return 'Not sold';
    if (this.packs(s, id) >= this.max) return 'Max';
    if (!this.owns(s, id) && this.featured(now) !== id) return 'Not this week';
    return '';
  },
  grant(s, id, now = Date.now()) {
    if (this.why(s, id, now)) return null; if (!s.rites) Rites.state(s, now); const v = this.raw(s), first = !this.owns(s, id);
    v.t[id] = (v.t[id] || 0) + 1;
    if (first) { v.u.push(id); s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...new Set([...(s.reinaFashion.wingSkins || []), id])]; }
    s.scales = (s.scales || 0) + this.prisms;
    return { id, first, packs: v.t[id], prisms: this.prisms, eur: this.eur };
  },
  // the extra packs are part of the pair's multiplier in Rites.wingList (strongest pair in full, the rest at Rites.collShare)
  bonus(s) { return {}; },
  bonusOld(s) {
    const out = {}; for (const id of Object.keys(s.watl?.t || {})) { const x = this.extra(s, id); if (!x) continue; for (const [k, n] of Object.entries(this.base(id))) out[k] = (out[k] || 0) + n * x; }
    return out;
  },
  valid(v) {
    if (v === undefined) return true; if (!v || typeof v !== 'object' || !v.t || typeof v.t !== 'object' || !Array.isArray(v.u)) return false;
    return Object.entries(v.t).every(([k, n]) => this.pool.includes(k) && Number.isInteger(n) && n >= 1 && n <= this.max) && new Set(v.u).size === v.u.length && v.u.every(k => (v.t[k] || 0) >= 1);
  }
};
globalThis.Atelier = Atelier;

// WINGSHOP_UI -------------------------------------------------------------------------------------------------------
let atlFrom = 'home', atlSel = '';
function atlDebug() { try { return typeof wowTestPay === 'function' && wowTestPay(); } catch { return false; } }
function atelierOpen(from, id) { atlFrom = from || (typeof screen !== 'undefined' && screen !== 'wingAtelier' ? screen : atlFrom); atlSel = id || ''; go('wingAtelier'); }
function atlBack() { go(atlFrom && atlFrom !== 'wingAtelier' ? atlFrom : 'home'); }
function atlEur(n) { return '€' + n.toFixed(2); }
function atlLeft(t) { const ms = Math.max(0, t - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? d + 'd ' + h + 'h' : h + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm'; }
function atlStatLines(st, mul, next) {
  const L = WonderGear.labels || {}, pc = k => /Percent$/.test(k) || /^(accuracy|dodge|critResistance|critRate)$/.test(k), f = (k, n) => pc(k) ? (+n.toFixed(2)) + '%' : fmt(Math.round(n));
  return Object.entries(st).map(([k, n]) => `<li><span>${esc(L[k] || k)}</span><b>${f(k, n * mul)}</b>${next ? `<em>▲ ${f(k, n * (mul + 1))}</em>` : ''}</li>`).join('');
}
function showAtelier() {
  const A = Atelier, now = Date.now(), feat = A.featured(now), id = atlSel && A.pool.includes(atlSel) ? atlSel : feat, base = A.base(id);
  const mul = A.mul(S, id), packs = A.packs(S, id), w = A.why(S, id, now), own = A.owns(S, id), cp = riteCP(base);
  const fx = typeof supWingFx === 'function' ? supWingFx(supWingFxKind(id) || 'spark', [.04, .1, .92, .8], 18) : '';
  const mine = A.pool.filter(x => A.owns(S, x));
  const nx = A.next(now);
  $('#main').innerHTML = `<section class="atl-room">
   <div class="atl-top"><button class="atl-back" data-back onclick="atlBack()" aria-label="Back">‹</button><h2>Wing Atelier</h2><span class="atl-wal">${uiIcon('prism')}<b>${fmt(S.scales || 0)}</b></span></div>
   <p class="atl-time">${id === feat ? `This week's wings · new wings in <b>${atlLeft(A.weekEnd(now))}</b>` : `Your wings · this week's: <button onclick="atlSel='';showAtelier()">${esc(A.name(feat))}</button>`}</p>
   <div class="atl-stage"><i class="atl-rar r-${A.rar(id).toLowerCase()}">${A.rar(id)}</i><div class="atl-wing"><img src="${artPath(id)}" alt="${esc(A.name(id))}">${fx}</div>
    <div class="atl-name"><b>${esc(A.name(id))} Wings</b><small>Also a Star Rites prize · ${esc(Rites.wingRite(id)?.name || '')}</small></div></div>
   <div class="atl-tier">${pipRow(Math.min(10, packs), A.max)}<span>${own ? `Power ×${(+mul.toFixed(1))}` : 'Not opened yet'} · packs ${packs}/${A.max}</span></div>
   <div class="atl-card"><h3>${own ? 'Stats now' : 'Stats when opened'} ${own && w !== 'Max' ? '<small>▲ after the next pack</small>' : ''}</h3><ul class="atl-stats">${atlStatLines(base, own ? mul : 1, own && w !== 'Max')}</ul><p class="atl-cp">⚔ +${fmt(Math.round(cp * (own ? mul : 1)))}${own && w !== 'Max' ? ` <i>→</i> <b>+${fmt(Math.round(cp * (mul + 1)))}</b>` : ''}</p></div>
   <div class="atl-pack"><div class="atl-items"><span class="atl-it"><img src="${artPath(id)}" alt=""><em>${own ? '+1 tier' : 'Wings'}</em></span><span class="atl-it">${uiIcon('prism')}<em>${A.prisms}</em></span></div>
    <div class="atl-buy"><s>${atlEur(A.oldEur)}</s><button ${w ? 'disabled' : ''} onclick="atlAsk('${id}')">${denPlain}${w === 'Max' ? 'Max ✓' : w || atlEur(A.eur)}</button></div>
    <p>${own ? 'Every pack adds these wings\' base stats once more.' : 'Opens the wings for good. Every next pack adds their base stats once more, up to ' + A.max + ' packs.'}</p></div>
   ${mine.length ? `<h3 class="atl-h">Your showpiece wings <small>more packs any week</small></h3><div class="atl-mine">${mine.map(x => `<button class="${x === id ? 'on' : ''}" onclick="atlSel='${x}';showAtelier()">${denPlain}<img src="${artPath(x)}" alt=""><small>${esc(A.name(x))}</small><em>${A.packs(S, x)}/${A.max}</em></button>`).join('')}</div>` : ''}
   <p class="atl-next">Next week: <b>${esc(A.name(nx))} Wings</b></p>
   <p class="atl-note">The grand wings of the rite that is running and the ultra wings are Star Rites only. Copies from Star Rites and packs from here add up.</p>
  </section>`;
}
function atlAsk(id) {
  const A = Atelier, own = A.owns(S, id);
  popup(`<div class="tp-pop atl-ask"><h2>Wing Pack · ${esc(A.name(id))}</h2><div class="bag-gains"><span class="bag-gain" style="--rarity:#ffcf5a"><img src="${artPath(id)}" alt=""><b>${own ? '+1' : '×1'}</b><small>${esc(A.name(id))} Wings (${A.rar(id)})</small></span><span class="bag-gain" style="--rarity:#c9a2ff">${uiIcon('prism')}<b>+${A.prisms}</b><small>Prisms</small></span></div>
   <p>${own ? 'Adds the wings\' base stats once more.' : 'Opens the wings for good; every next pack makes them stronger.'} The same ${A.prisms} prisms as a plain ${atlEur(A.eur)} top-up, with the wings as the bonus.</p>
   ${typeof Grace !== 'undefined' ? `<p class="tp-grace-line"><img src="${artPath('grace-seal')}" alt="">Thank-you gift: ${esc(Grace.promise(A.eur))} for Starlight Grace</p>` : ''}
   <p class="tp-small">Price ${atlEur(A.eur)} (was ${atlEur(A.oldEur)}). Counts for the Top-up Fest and SVIP. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>
   ${typeof couponLine === 'function' ? couponLine(A.eur, `atlPay('${id}')`) : ''}${atlDebug() ? `<button class="tp-buy" onclick="atlPay('${id}')">${denPlain}Test purchase</button>` : ''}</div>`);
}
function atlPay(id) {
  const r = Atelier.grant(S, id); if (!r) return; if (typeof cuPaid === 'function') cuPaid(r.eur);
  save(); document.querySelector('#modal')?.close?.(); if (typeof wallet === 'function') wallet(); showAtelier();
  if (typeof resultShow === 'function') resultShow({ title: r.first ? 'Wings opened!' : 'Stronger wings!', kicker: 'Wing Atelier', win: true, body: `<div class="atl-res"><img src="${artPath(id)}" alt=""></div><p>${esc(Atelier.name(id))} Wings · packs ${r.packs}/${Atelier.max} · +${r.prisms} prisms</p>`, buttons: [['Fashion', 'violet', "resultClose();fashionOpen('Wings')"], ['Confirm', 'gold', 'resultClose()']] });
}
