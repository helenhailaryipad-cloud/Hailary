'use strict';
// Limited Editions (2026-12-20, user: "like Ferrari: a limited run of 10; not stronger, the same as the others, the point is that nobody
// else has it; players must SEE it; sold for money, priced for whales, different prices but not cheap"). A monthly collection of
// numbered looks in three print runs per server: Prismatic 1 of 1, Crimson Regalia 10, Onyx 100. Every copy carries its number
// ("No. 4 / 10"), the Registry shows who owns which number, the home name tag shows hers, the Globe chat announces every Crimson /
// Prismatic copy. A sold-out run never comes back; when the collection ends, what is left is retired.
// Stats are the same for every copy of an item, whatever its run (small, like a Holiday Shop item): prestige, not power.
// There are no other real players yet: the server's AI adventurers (bots.js) and other adventurers buy copies on a schedule seeded by
// the server, so the counter "7 / 10 sold" moves through the month and the 1 of 1 goes to a big spender a few days in.
const Editions = {
  days: 30,
  collections: [
    { id: 'drake', name: 'Sovereign Drake Collection', from: Date.UTC(2026, 11, 20), hue: '#c79a2e',
      items: [
        { id: 'wings', kind: 'wings', name: 'Sovereign Drake Wings', looks: { prism: 'fashion-wing-50', crimson: 'fashion-wing-49', onyx: 'fashion-wing-48' }, eur: { prism: 299.99, crimson: 99.99, onyx: 39.99 } },
        { id: 'mount', kind: 'mount', name: 'Sovereign Drake', looks: { prism: 'drake-prism', crimson: 'drake-crimson', onyx: 'drake-onyx' }, eur: { prism: 299.99, crimson: 99.99, onyx: 39.99 } },
        { id: 'elf', kind: 'elf', name: 'Drakeling Herald', looks: { prism: 'edprism', crimson: 'edcrimson', onyx: 'edonyx' }, eur: { prism: 149.99, crimson: 59.99, onyx: 24.99 } }
      ] }
  ],
  tiers: [
    { id: 'prism', name: 'Prismatic', run: 1, label: 'One of a kind', bots: [1, 1], spread: [2, 6], pow: 1 },
    { id: 'crimson', name: 'Crimson Regalia', run: 10, label: 'Legendary edition', bots: [7, 9], spread: [0, 30], pow: 1.8 },
    { id: 'onyx', name: 'Onyx', run: 100, label: "Collector's edition", bots: [55, 80], spread: [0, 30], pow: 1.4 }
  ],
  // the same for every copy of an item, whatever its run
  stats: { wings: { attack: 60, health: 500, defense: 20 }, mount: { attack: 50, health: 800 }, elf: { attack: 40, health: 600 } },
  epithets: ['Dawnfeather', 'Starwind', 'Moonglade', 'Skyhollow', 'Brightvale', 'Emberlight', 'Frostmere', 'Silverleaf', 'Goldcrest', 'Nightbloom', 'Sunreach', 'Mistwood', 'Cloudspire', 'Rosethorn', 'Stormwing', 'Pearlwater'],
  col(id) { return this.collections.find(c => c.id === id); },
  tier(id) { return this.tiers.find(t => t.id === id); },
  item(c, id) { return c.items.find(x => x.id === id); },
  key(c, it, t) { return c.id + '.' + it + '.' + t; },
  // the collection on sale now (or null) and its window on this server
  start(s, c) { return Math.max(c.from, s?.srv || 0); },
  ends(s, c) { return this.start(s, c) + this.days * 864e5; },
  current(now = Date.now()) { return this.collections.find(c => now >= c.from) || null; },
  open(s, c, now = Date.now()) { return now >= this.start(s, c) && now < this.ends(s, c); },
  hash(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
  rnd(seed) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; },
  // Who else buys (seeded per server, collection, item and run): [{at, name, bot}] sorted by time, over the whole window.
  plan(s, c, it, t) {
    const T = this.tier(t), seed = this.hash((s?.srv || 1) + ':' + this.key(c, it, t)), cache = this._plan || (this._plan = {});
    const ck = seed + ':' + this.start(s, c); if (cache[ck]) return cache[ck];
    const r = this.rnd(seed), n = T.bots[0] + Math.floor(r() * (T.bots[1] - T.bots[0] + 1)), st = this.start(s, c), out = [];
    let bots = []; try { bots = Bots.list(s); } catch { }
    const rich = bots.filter(b => b.prof === 'whale'), pay = bots.filter(b => b.prof === 'pay'), rest = bots.filter(b => b.prof !== 'whale' && b.prof !== 'pay');
    const order = t === 'prism' ? rich : t === 'crimson' ? [...rich, ...pay, ...rest.filter(b => b.prof === 'full')] : [...rich, ...pay, ...rest];
    for (let k = 0; k < n; k++) {
      const d = t === 'prism' ? T.spread[0] + r() * (T.spread[1] - T.spread[0]) : T.spread[1] * Math.pow((k + .3 + r() * .6) / n, T.pow);
      let name, bot = null; const b = order[k];
      if (b && (t !== 'onyx' || k < order.length)) { name = b.name; bot = b.id; } else { const all = [...(Bots.women || []), ...(Bots.men || [])]; name = (all[Math.floor(r() * all.length)] || 'Adventurer') + ' ' + this.epithets[Math.floor(r() * this.epithets.length)]; }
      out.push({ at: st + Math.round(d * 864e5), name, bot });
    }
    out.sort((a, b) => a.at - b.at); cache[ck] = out; return out;
  },
  nice(n) { n = n || 'Reina'; return /^[A-Z]{2,}$/.test(n) ? n[0] + n.slice(1).toLowerCase() : n; },
  raw(s) { const v = s.ed || (s.ed = { o: {} }); v.o ??= {}; return v; },
  mine(s, c, it, t) { return s?.ed?.o?.[this.key(c, it, t)] || null; },   // [boughtAt, number]
  // The registry of a run at a moment: [{no, name, at, bot, me}] (numbers in order of purchase, never more than the run).
  owners(s, c, it, t, now = Date.now()) {
    const T = this.tier(t), me = this.mine(s, c, it, t), end = this.ends(s, c), list = [];
    for (const p of this.plan(s, c, it, t)) { if (p.at > now || p.at >= end) break; list.push({ ...p }); }
    if (me) { const i = Math.max(0, Math.min(list.length, me[1] - 1)); list.splice(i, 0, { at: me[0], name: this.nice(s.name), me: true }); }
    return list.slice(0, T.run).map((x, i) => ({ ...x, no: i + 1 }));
  },
  sold(s, c, it, t, now = Date.now()) { return this.owners(s, c, it, t, now).length; },
  left(s, c, it, t, now = Date.now()) { return this.tier(t).run - this.sold(s, c, it, t, now); },
  why(s, c, it, t, now = Date.now()) {
    if (!c || !this.item(c, it) || !this.tier(t)) return 'Unknown';
    if (this.mine(s, c, it, t)) return 'Yours';
    if (now < this.start(s, c)) return 'Not on sale yet';
    if (now >= this.ends(s, c)) return 'Retired';
    if (this.left(s, c, it, t, now) <= 0) return 'Sold out';
    return '';
  },
  price(c, it, t) { return this.item(c, it)?.eur?.[t] || 0; },
  look(c, it, t) { return this.item(c, it)?.looks?.[t] || ''; },
  // the purchase itself (payment checked by the caller): her number is the next free one
  grant(s, ci, it, t, now = Date.now()) {
    const c = this.col(ci); if (this.why(s, c, it, t, now)) return null;
    const no = this.sold(s, c, it, t, now) + 1, v = this.raw(s); v.o[this.key(c, it, t)] = [now, no];
    this.give(s, this.item(c, it).kind, this.look(c, it, t));
    return { no, run: this.tier(t).run, eur: this.price(c, it, t), name: this.item(c, it).name, tier: this.tier(t).name };
  },
  give(s, kind, look) {
    if (kind === 'mount') s.mountsOwned = [...new Set([...(s.mountsOwned || []), look])];
    if (kind === 'wings') { s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...new Set([...(s.reinaFashion.wingSkins || []), look])]; }
    if (kind === 'elf') s.companionSkins = [...new Set([...(s.companionSkins || []), 'elf:' + look])];
  },
  // every copy she owns: [{c, it, t, no, run, look, kind}] rarest first
  owned(s) {
    const out = [];
    for (const [k, v] of Object.entries(s?.ed?.o || {})) { const [ci, it, t] = k.split('.'), c = this.col(ci), I = c && this.item(c, it), T = this.tier(t); if (I && T) out.push({ c, it: I, t: T, no: v[1], run: T.run, look: I.looks[t], kind: I.kind }); }
    return out.sort((a, b) => a.run - b.run || a.no - b.no);
  },
  // which edition (if any) a look id is, for the home tag and cards
  ofLook(look) { for (const c of this.collections) for (const it of c.items) for (const [t, l] of Object.entries(it.looks)) if (l === look) return { c, it, t: this.tier(t) }; return null; },
  bonus(s) { const out = {}; for (const x of this.owned(s)) for (const [k, n] of Object.entries(this.stats[x.kind] || {})) out[k] = (out[k] || 0) + n; return out; },
  // Globe chat: every Crimson / Prismatic copy announced when it is bought (bots and hers)
  news(s, now = Date.now(), since = 0) {
    const out = [];
    for (const c of this.collections) { if (now < this.start(s, c)) continue; for (const it of c.items) for (const t of ['prism', 'crimson']) for (const o of this.owners(s, c, it.id, t, now)) if (o.at >= since) out.push({ t: o.at, text: `${o.me ? this.nice(s.name) : o.name} unveiled ${it.name} · ${this.tier(t).name} No. ${o.no} / ${this.tier(t).run}!` }); }
    return out.sort((a, b) => a.t - b.t);
  },
  // the rarest numbered copy of each owner now (bot id or 'me') for the Hall of Wonders: {id: 'No. 2 / 10'}
  badges(s, now = Date.now()) {
    const best = {};
    for (const c of this.collections) { if (now < this.start(s, c)) continue; for (const it of c.items) for (const T of this.tiers) for (const o of this.owners(s, c, it.id, T.id, now)) { const id = o.me ? 'me' : o.bot; if (!id) continue; if (!best[id] || best[id].run > T.run) best[id] = { run: T.run, t: T.id, text: T.run === 1 ? '1 of 1' : 'No. ' + o.no + ' / ' + T.run }; } }
    return best;
  },
  due(s, now = Date.now()) { const c = this.current(now); return !!c && this.open(s, c, now) && !s?.ed?.seen; },
  valid(v) {
    if (v === undefined) return true; if (!v || typeof v !== 'object' || !v.o || typeof v.o !== 'object') return false;
    const ks = Object.keys(v.o); if (ks.length > 300) return false;
    if (v.seen !== undefined && v.seen !== 1) return false;
    return ks.every(k => { const [ci, it, t] = k.split('.'), c = this.col(ci), T = this.tier(t), x = v.o[k]; return c && this.item(c, it) && T && Array.isArray(x) && x.length === 2 && Number.isFinite(x[0]) && Number.isInteger(x[1]) && x[1] >= 1 && x[1] <= T.run; });
  }
};
globalThis.Editions = Editions;

// EDITIONS_UI --------------------------------------------------------------------------------------------------------
let edFrom = 'home';
function editionsOpen(from) { edFrom = from || (typeof screen !== 'undefined' && screen !== 'editions' ? screen : edFrom); go('editions'); }
function edBack() { go(edFrom && edFrom !== 'editions' ? edFrom : 'home'); }
function edEur(n) { return '€' + n.toFixed(2); }
function edLeft(t) { const ms = Math.max(0, t - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? d + 'd ' + h + 'h' : h + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm'; }
function edPic(c, it, t) {
  const I = Editions.item(c, it), look = I.looks[t];
  const src = I.kind === 'wings' ? artPath(look) : I.kind === 'mount' ? artPath('mount-icon-' + look) : artPath('comp-elf-' + look);
  return `<img class="ed-pic k-${I.kind}" src="${src}" alt="">`;
}
function edNo(no, run) { return run === 1 ? 'No. 1 / 1' : 'No. ' + String(no).padStart(String(run).length, '0') + ' / ' + run; }
function edPainted() { return typeof heroPainted === 'function' && heroPainted(); }
function showEditions() {
  if (S.ed?.seen !== 1) { Editions.raw(S).seen = 1; save(); }
  const now = Date.now(), c = Editions.current(now);
  if (!c) { $('#main').innerHTML = `<section class="ed-room"><div class="ed-top"><button data-back onclick="edBack()" aria-label="Back">‹</button><h2>Limited Editions</h2></div><p class="ed-closed">The first numbered collection is coming soon.</p></section>`; return; }
  const open = Editions.open(S, c, now), st = Editions.start(S, c), en = Editions.ends(S, c);
  const card = (it, T) => {
    const w = Editions.why(S, c, it.id, T.id, now), mine = Editions.mine(S, c, it.id, T.id), sold = Editions.sold(S, c, it.id, T.id, now);
    const btn = mine ? `<b class="ed-yours">Yours · ${edNo(mine[1], T.run)}</b>` : w ? `<b class="ed-gone">${w}</b>` : `<b class="ed-price">${edEur(it.eur[T.id])}</b>`;
    return `<button class="ed-card t-${T.id}${mine ? ' mine' : ''}${w && !mine ? ' off' : ''}" onclick="edInfo('${c.id}','${it.id}','${T.id}')">${denPlain}
      <span class="ed-frame">${edPic(c, it.id, T.id)}${T.run === 1 ? '<i class="ed-one">1 of 1</i>' : ''}</span>
      <strong>${esc(T.name)}</strong><small>${esc(T.label)}</small>
      <span class="ed-bar"><i style="width:${Math.round(sold / T.run * 100)}%"></i></span><em>${T.run === 1 ? (sold ? 'Owned' : 'Still free') : sold + ' / ' + T.run + ' sold'}</em>${btn}</button>`;
  };
  const rows = c.items.map(it => `<div class="ed-item"><h3>${esc(it.name)} <small>${{ wings: 'Wings', mount: 'Mount', elf: 'Elf' }[it.kind]}${it.kind === 'wings' && edPainted() ? ' · worn by the Skyarcher' : ''}</small></h3><div class="ed-tiers">${Editions.tiers.map(T => card(it, T)).join('')}</div></div>`).join('');
  const mine = Editions.owned(S);
  $('#main').innerHTML = `<section class="ed-room" style="--edh:${c.hue}">
    <div class="ed-top"><button data-back onclick="edBack()" aria-label="Back">‹</button><h2>Limited Editions</h2><button class="ed-q" onclick="edRules()">${denPlain}?</button></div>
    <div class="ed-banner"><img src="${artPath('edition-banner')}" alt=""><div><b>${esc(c.name)}</b><span>${open ? 'On sale · ends in ' + edLeft(en) : now < st ? 'Opens in ' + edLeft(st) : 'Retired · never sold again'}</span><small>Numbered on this server. A sold-out run never returns.</small></div></div>
    ${mine.length ? `<div class="ed-mine">${mine.map(x => `<span class="ed-chip t-${x.t.id}">${esc(x.it.name)} · ${esc(x.t.name)} <b>${edNo(x.no, x.run)}</b></span>`).join('')}</div>` : ''}
    ${rows}
    <p class="ed-note">Every copy of an item has the same stats; only the colour, the light and the number differ. The number is engraved for good and shows under your name.</p>
  </section>`;
}
function edInfo(ci, it, t) {
  const c = Editions.col(ci), I = Editions.item(c, it), T = Editions.tier(t), now = Date.now(), w = Editions.why(S, c, it, t, now), mine = Editions.mine(S, c, it, t);
  const own = Editions.owners(S, c, it, t, now), next = own.length + 1;
  const stats = Object.entries(Editions.stats[I.kind]).map(([k, n]) => `${WonderGear.labels?.[k] || k} +${fmt(n)}`).join(' · ');
  const reg = own.length ? own.slice(0, 30).map(o => `<li class="${o.me ? 'me' : ''}"><b>${edNo(o.no, T.run)}</b><span>${esc(o.name)}${o.me ? '' : ' <small>AI</small>'}</span><i>${new Date(o.at).toISOString().slice(5, 10).replace('-', '.')}</i></li>`).join('') + (own.length > 30 ? `<li class="more">… and ${own.length - 30} more</li>` : '') : '<li class="more">No owner yet: the first number is free.</li>';
  const paint = it === 'wings' && edPainted() ? '<p class="ed-warn">Wings are worn in the Skyarcher\'s wardrobe; your class keeps its own painted wings.</p>' : '';
  const act = mine ? `<p class="ed-own">Yours · <b>${edNo(mine[1], T.run)}</b></p>` : w ? `<p class="ed-own off">${w}</p>`
    : (typeof wowTestPay === 'function' && wowTestPay()) ? `<button class="den-gold ed-buy" onclick="edPay('${ci}','${it}','${t}')">${denPlain}Test purchase · ${edEur(I.eur[t])}</button><small class="ed-next">Your number would be ${edNo(next, T.run)}</small>`
    : `<button class="den-gold ed-buy" disabled>${denPlain}${edEur(I.eur[t])}</button><small class="ed-next">Payment is not connected yet. Next number: ${edNo(next, T.run)}</small>`;
  popup(`<div class="ed-pop t-${t}"><h2>${esc(I.name)}</h2><p class="ed-sub">${esc(T.name)} · ${esc(T.label)}${T.run > 1 ? ' · ' + T.run + ' copies on this server' : ''}</p>
    <div class="ed-big">${edPic(c, it, t)}</div><p class="ed-stats">${stats}</p>${paint}${act}
    <h3>Registry <small>${own.length} / ${T.run}</small></h3><ul class="ed-reg">${reg}</ul></div>`);
  $('#modal').classList.add('ed-mpop');
}
function edPay(ci, it, t) {
  if (!(typeof wowTestPay === 'function' && wowTestPay())) return;
  const r = Editions.grant(S, ci, it, t); if (!r) return;
  if (typeof cuPaid === 'function') cuPaid(r.eur);
  save(); document.querySelector('#modal')?.close?.(); showEditions();
  const c = Editions.col(ci);
  resultShow({ title: 'Engraved!', kicker: r.tier + ' · ' + edNo(r.no, r.run), stars: 3, win: true,
    body: `<div class="ed-won t-${t}">${edPic(c, it, t)}<b>${edNo(r.no, r.run)}</b></div><p>${esc(r.name)} · ${esc(r.tier)} is yours for good. Your number shows under your name.</p>`,
    buttons: [['Wear it', 'gold', `edWear('${ci}','${it}','${t}')`], ['Close', 'violet', '']] });
}
function edWear(ci, it, t) {
  const c = Editions.col(ci), I = Editions.item(c, it), look = I.looks[t];
  try {
    if (I.kind === 'mount') { S.mountPick = look; save(); if (typeof toggleMount === 'function' && !S.riding) toggleMount(); go('home'); return; }
    if (I.kind === 'wings') { if (!edPainted()) { S.reinaFashion.wingSkin = look; save(); } go('home'); return; }
    if (I.kind === 'elf') { S.companions ??= {}; S.companions.elf ??= {}; S.companions.elf.skin = look; S.companions.elf.equipped = true; save(); go('home'); }
  } catch { go('home'); }
}
function edRules() {
  popup(`<div class="ed-pop"><h2>Limited Editions</h2><ul class="ed-rules">
    <li>Every month a new collection of numbered looks. Each look comes in three runs on this server: Prismatic 1 of 1, Crimson Regalia 10 copies, Onyx 100 copies.</li>
    <li>Your copy gets the next free number for good. Lower numbers are bought earlier.</li>
    <li>A sold-out run never comes back. When the collection ends, what is left is retired.</li>
    <li>Every copy of an item has the same stats. The colour, the light and the number are what make it yours.</li>
    <li>The Registry shows who owns which number. New Crimson and Prismatic owners are announced in the Globe chat.</li></ul></div>`);
}
// the home name tag: her rarest numbered copy
function editionTag() {
  if (typeof Editions === 'undefined' || !S) return ''; const x = Editions.owned(S)[0]; if (!x) return '';
  return `<button class="ed-tag t-${x.t.id}" onclick="editionsOpen('home')" aria-label="Limited Edition">${denPlain}${x.run === 1 ? '1 of 1' : 'No. ' + x.no + ' / ' + x.run}</button>`;
}
