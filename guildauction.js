'use strict';
// Guild Auction (2026-12-02). Own names and wording. When her guild's Guild Beast falls (she claims its reward) and when
// a Guild War week she fought in is settled, the guild's treasury puts a few rare finds up for auction: set stones,
// Awakening Crystals, Ascension Shards, Mythic Plumes, Winged Chests, Pet Eggs ... Each lot runs `life` hours. Bids are
// in prisms (`s.scales`): a start price, every new bid at least `step` higher, and a buy-out price that ends the lot at
// once. Her AI guildmates (labelled AI) bid on a seeded schedule up to their own limit; when one outbids her, her prisms
// come back at once with a letter from the "Guild Auctioneer". A lot she wins goes straight into the bag. Every prism
// paid for a lot is shared among the members who took part (equal split by head count, AI included); she claims her
// dividend once a UTC day. Everything settles lazily from the clock (`advance`). Rules first (pure), UI below
// GAUCTION_UI. All numbers are placeholders.
const GuildAuction = {
  life: 4 * 36e5,                        // how long a lot runs
  step: .1,                              // a new bid is at least 10% above the current one
  buyMul: 3,                             // buy-out = start x 3
  beastLots: 3,                          // lots when the Guild Beast is claimed (once a UTC day)
  warLots: [4, 3, 2, 2],                 // lots when the Guild War week settles, by her guild's final place
  aiBids: [2, 6],                        // AI bid moments per lot (range)
  aiCap: [1.2, 2.6],                     // an AI bidder goes up to start x this (always below the buy-out)
  keepMs: 48 * 36e5,                     // closed lots stay listed this long
  lotMax: 30, keyMax: 8, logMax: 10,
  from: 'Guild Auctioneer',
  // [bag item id, count range, prisms per piece, weight]
  pool: [
    ['setAurora', [3, 6], 12, 5], ['setStar', [1, 2], 45, 3], ['setMoon', [1, 1], 110, 1], ['awakenCore', [3, 6], 10, 5],
    ['ascendShard', [2, 4], 15, 4], ['mythPlume', [1, 2], 40, 3], ['chest3', [1, 1], 60, 3], ['petegg', [1, 1], 50, 3], ['divineSpark', [1, 1], 70, 1]],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  item(id) { return typeof WonderGear !== 'undefined' ? WonderGear.bagItemById[id] : null; },
  nameOf(id) { const i = this.item(id); return i ? i.name : id; },
  folkName(id) { const f = typeof WonderGear !== 'undefined' && WonderGear.socialById ? WonderGear.socialById[id] : null; return f ? f.name : 'A guildmate'; },
  fresh(gid) { return { gid, keys: [], lots: [], pend: 0, claim: '', got: 0, ob: 0, log: [] }; },
  // Her auction for her current guild. A change of guild returns her open bids and drops the old guild's lots.
  state(s, now = Date.now()) {
    let v = s.gauction && typeof s.gauction === 'object' ? s.gauction : null;
    const gid = s.guild && s.guild.id || '';
    if (!v) { if (!gid) return null; v = this.fresh(gid); }
    if (v.gid !== gid) {
      for (const l of v.lots) if (!l.done && l.lead === 'me') s.scales = (s.scales || 0) + l.my;
      v.gid = gid; v.lots = []; v.keys = []; v.ob = 0;
    }
    s.gauction = v;
    this.advance(s, v, now);
    return v;
  },
  next(l) { return l.bid ? Math.max(l.bid + 1, Math.ceil(l.bid * (1 + this.step))) : l.start; },
  // The AI bid moments of a lot: fixed by the guild and the lot id.
  events(v, l) {
    const r = this.rng(this.hash(v.gid + '|' + l.id)), n = this.aiBids[0] + Math.floor(r() * (this.aiBids[1] - this.aiBids[0] + 1)), out = [];
    for (let k = 0; k < n; k++) out.push({ t: l.at + Math.round(this.life * (.04 + r() * .94)), who: r(), cap: Math.min(l.buy - 1, Math.floor(l.start * (this.aiCap[0] + r() * (this.aiCap[1] - this.aiCap[0])))) });
    return out.sort((a, b) => a.t - b.t);
  },
  members(s) { return s.guild && Array.isArray(s.guild.members) ? s.guild.members : []; },
  aiBid(s, v, l, e, now) {
    const m = this.members(s); if (!m.length) return;
    const who = m[Math.floor(e.who * m.length)], price = this.next(l);
    if (l.lead === who || price > e.cap || price >= l.buy) return;
    if (l.lead === 'me') {
      s.scales = (s.scales || 0) + l.my; v.ob++;
      if (typeof WonderGear !== 'undefined' && WonderGear.mailGift) WonderGear.mailGift(s, { title: 'Outbid: ' + this.nameOf(l.item) + ' ×' + l.n, from: this.from,
        text: this.folkName(who) + ' (AI) offered ' + price + ' prisms for ' + this.nameOf(l.item) + ' ×' + l.n + '. Your ' + l.my + ' prisms are back in your purse. The lot is still open until it closes: you may bid again.', items: {} }, now);
      l.my = 0;
    }
    l.bid = price; l.lead = who;
  },
  close(s, v, l) {
    l.done = 1;
    if (!l.lead) return;
    l.win = l.lead; l.paid = l.bid;
    if (l.lead === 'me') { l.my = 0; l.seen = 0; if (typeof WonderGear !== 'undefined') WonderGear.bagAdd(s, l.item, l.n); }
    l.dv = Math.floor(l.paid / l.heads); v.pend += l.dv;
  },
  advance(s, v, now) {
    for (const l of v.lots) {
      if (l.done) continue;
      const ev = this.events(v, l), until = Math.min(now, l.end);
      while (l.e < ev.length && ev[l.e].t <= until) this.aiBid(s, v, l, ev[l.e++], now);
      if (now >= l.end) this.close(s, v, l);
    }
    v.lots = v.lots.filter(l => !l.done || now - l.end < this.keepMs);
    while (v.lots.length > this.lotMax) { const k = v.lots.findIndex(l => l.done); v.lots.splice(k >= 0 ? k : 0, 1); }
    return v;
  },
  // When something changes on its own next (an AI bid or a lot closing): for the screen's refresh.
  nextAt(v) {
    let t = Infinity;
    for (const l of v ? v.lots : []) if (!l.done) { const ev = this.events(v, l); t = Math.min(t, l.e < ev.length ? ev[l.e].t : Infinity, l.end); }
    return t;
  },
  // New lots for the guild (once per key: 'b<day>' for the Guild Beast, 'w<week>' for the Guild War).
  make(s, key, count, now = Date.now()) {
    if (!s.guild) return [];
    const v = this.state(s, now);
    if (v.keys.includes(key)) return [];
    v.keys.push(key); while (v.keys.length > this.keyMax) v.keys.shift();
    const r = this.rng(this.hash(v.gid + '#' + key)), total = this.pool.reduce((n, p) => n + p[3], 0), heads = this.members(s).length + 1, made = [];
    for (let k = 0; k < count; k++) {
      let x = r() * total, p = this.pool[this.pool.length - 1];
      for (const q of this.pool) { x -= q[3]; if (x < 0) { p = q; break; } }
      const n = p[1][0] + Math.floor(r() * (p[1][1] - p[1][0] + 1)), start = Math.max(5, Math.round(p[2] * n));
      const l = { id: key + '-' + k, item: p[0], n, start, buy: start * this.buyMul, at: now, end: now + this.life, heads, src: key[0],
        bid: 0, lead: '', my: 0, e: 0, me: 0, done: 0, win: '', paid: 0, dv: 0, dc: 0, seen: 1 };
      v.lots.push(l); made.push(l);
    }
    this.advance(s, v, now);
    return made;
  },
  fromBeast(s, now = Date.now()) { return this.make(s, 'b' + this.day(now).replace(/-/g, ''), this.beastLots, now); },
  fromWar(s, week, grank, now = Date.now()) { return this.make(s, 'w' + week, this.warLots[Math.max(0, Math.min(this.warLots.length - 1, grank - 1))], now); },
  lot(v, id) { return v ? v.lots.find(l => l.id === id) : null; },
  open(l, now = Date.now()) { return !!l && !l.done && now < l.end; },
  // Why she cannot bid (or '' when she can).
  why(s, id, now = Date.now()) {
    const v = this.state(s, now), l = this.lot(v, id);
    if (!l) return 'This lot is gone.';
    if (!this.open(l, now)) return 'The lot has closed.';
    if (l.lead === 'me') return 'You lead this lot.';
    const p = this.next(l);
    if (p >= l.buy) return 'Only the buy-out is left.';
    if ((s.scales || 0) < p) return 'Not enough prisms.';
    return '';
  },
  bid(s, id, now = Date.now()) {
    if (this.why(s, id, now)) return null;
    const v = s.gauction, l = this.lot(v, id), p = this.next(l);
    s.scales -= p; l.bid = p; l.lead = 'me'; l.my = p; l.me = 1;
    return { price: p, lot: l };
  },
  buyout(s, id, now = Date.now()) {
    const v = this.state(s, now), l = this.lot(v, id);
    if (!this.open(l, now)) return null;
    const back = l.lead === 'me' ? l.my : 0;
    if ((s.scales || 0) + back < l.buy) return null;
    s.scales = s.scales + back - l.buy;
    l.bid = l.buy; l.lead = 'me'; l.my = l.buy; l.me = 1; l.end = now;
    this.close(s, v, l); l.seen = 1;
    return { price: l.buy, lot: l };
  },
  // Her wins that the screen has not shown yet (lots that closed while she was away); marks them seen.
  takeWins(s, now = Date.now()) {
    const v = this.state(s, now); if (!v) return [];
    const out = v.lots.filter(l => l.done && l.win === 'me' && !l.seen); out.forEach(l => { l.seen = 1; });
    return out;
  },
  seenOutbid(s, now = Date.now()) { const v = this.state(s, now); if (v) v.ob = 0; },
  canClaim(v, now = Date.now()) { return !!v && v.pend > 0 && v.claim !== this.day(now); },
  claim(s, now = Date.now()) {
    const v = this.state(s, now); if (!this.canClaim(v, now)) return null;
    const n = v.pend; s.scales = (s.scales || 0) + n; v.got += n; v.pend = 0; v.claim = this.day(now);
    for (const l of v.lots) if (l.dv) l.dc = 1;
    v.log.unshift({ t: now, n }); v.log.length = Math.min(v.log.length, this.logMax);
    return n;
  },
  // Prisms paid today for lots of her guild, and her share of them.
  today(v, now = Date.now()) {
    const d = this.day(now), sold = v ? v.lots.filter(l => l.done && l.paid && this.day(l.end) === d) : [];
    return { sold, paid: sold.reduce((n, l) => n + l.paid, 0), share: sold.reduce((n, l) => n + l.dv, 0) };
  },
  // Red dot on the Auction tab: a dividend to claim, an outbid not looked at, or a win not shown yet.
  due(s, now = Date.now()) {
    if (!s.guild || !s.gauction) return false;
    const v = this.state(s, now);
    return !!v && (this.canClaim(v, now) || v.ob > 0 || v.lots.some(l => l.done && l.win === 'me' && !l.seen));
  },
  valid(v) {
    if (v === undefined) return true;
    const int = (n, max = 1e12) => Number.isSafeInteger(n) && n >= 0 && n <= max, str = (x, max) => typeof x === 'string' && x.length <= max, bit = x => x === 0 || x === 1;
    const date = d => d === '' || typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d), ids = new Set(this.pool.map(p => p[0]));
    const lot = l => !!l && typeof l === 'object' && str(l.id, 24) && l.id.length > 0 && ids.has(l.item) && int(l.n, 99) && l.n > 0 && int(l.start, 1e7) && l.start > 0
      && int(l.buy, 1e8) && l.buy > l.start && int(l.at, 1e15) && int(l.end, 1e15) && l.end >= l.at && int(l.heads, 99) && l.heads > 0 && ['b', 'w'].includes(l.src)
      && int(l.bid) && l.bid <= l.buy && str(l.lead, 16) && int(l.my) && l.my <= l.buy && (l.lead === 'me' || l.my === 0) && int(l.e, 16)
      && [l.me, l.done, l.dc, l.seen].every(bit) && str(l.win, 16) && int(l.paid) && l.paid <= l.buy && int(l.dv) && l.dv <= l.paid && (!l.done || l.my === 0 || l.win === 'me');
    return !!v && typeof v === 'object' && !Array.isArray(v) && str(v.gid, 16) && Array.isArray(v.keys) && v.keys.length <= this.keyMax && v.keys.every(k => str(k, 16) && k.length > 0)
      && Array.isArray(v.lots) && v.lots.length <= this.lotMax && v.lots.every(lot) && new Set(v.lots.map(l => l.id)).size === v.lots.length
      && int(v.pend) && int(v.got) && int(v.ob) && date(v.claim)
      && Array.isArray(v.log) && v.log.length <= this.logMax && v.log.every(x => x && int(x.t, 1e15) && int(x.n));
  },
};

// ==== GAUCTION_UI =======================================================================================================
// Shown inside the Guild room as guildPage 'Auction' (screen cityGuild). Tabs in gaTab: lots | mine | div.
let gaTab = 'lots', gaTimer = 0, gaNext = Infinity;
const gaN = n => (typeof fmt === 'function' ? fmt(n) : String(n));
const gaPrism = () => `<img class="ga-prism" src="${artPath('ui-prism')}" alt="prisms">`;
function gaStop() { if (gaTimer) { clearInterval(gaTimer); gaTimer = 0; } }
function gaPop(html) { popup(`<div class="gw-pc ga-pc">${html}</div>`); $('#modal').classList.add('bw-pop', 'sk-pop'); }
function gaLeft(t) { const s = Math.max(0, Math.floor(t / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? h + 'h ' + String(m).padStart(2, '0') + 'm' : m + 'm ' + String(x).padStart(2, '0') + 's'; }
function gaWho(id) { return id === 'me' ? `<b class="ga-you">${esc(S.name)}</b>` : id ? `${esc(GuildAuction.folkName(id))} <small class="gw-ai">AI</small>` : '<i class="ga-none">No bids yet</i>'; }
const gaSrc = l => l.src === 'w' ? 'Guild War' : 'Guild Beast';
function gaTile(l) { const i = GuildAuction.item(l.item); return `<span class="ga-tile" style="--rarity:${bagHue(i.rarity)}">${bagIcon(l.item)}<b>×${l.n}</b></span>`; }
function gaGo(tab) { gaTab = tab; guildAuctionRoom(); }
function gaCard(l, now) {
  const G = GuildAuction, open = G.open(l, now), nx = G.next(l), mine = l.lead === 'me', only = nx >= l.buy;
  let state;
  if (open) state = `<span class="ga-time" data-ga-end="${l.end}">${gaLeft(l.end - now)}</span>`;
  else state = `<span class="ga-stamp ${l.win === 'me' ? 'won' : l.win ? 'sold' : ''}">${l.win === 'me' ? 'Won' : l.win ? 'Sold' : 'Unsold'}</span>`;
  const btns = open ? `<div class="ga-btns"><button class="ga-bid" ${mine || only ? 'disabled' : ''} onclick="gaBidAsk('${l.id}')">${denPlain}${mine ? 'You lead' : only ? 'Buy-out only' : 'Bid · ' + gaN(nx)}</button>
    <button class="ga-buy" onclick="gaBuyAsk('${l.id}')">${denPlain}Buy-out · ${gaN(l.buy)}</button></div>` : '';
  return `<div class="ga-lot ${mine ? 'lead' : ''} ${open ? '' : 'shut'}">${gaTile(l)}<div class="ga-info"><b class="ga-name">${esc(G.nameOf(l.item))}</b>
   <small class="ga-src">${gaSrc(l)}</small><span class="ga-price">${l.bid ? (open ? 'Current bid' : 'Final price') : 'Starting bid'} ${gaPrism()}<b>${gaN(l.bid || l.start)}</b></span>
   <span class="ga-lead">${open || l.win ? (open ? 'Leader: ' : 'Winner: ') + gaWho(l.lead) : 'Nobody bid'}</span></div><div class="ga-side">${state}${btns}</div></div>`;
}
function guildAuctionRoom() {
  guildArtVars(); bagArtVars();
  gaStop();
  if (!S.guild) { guildPage = 'Info'; return cityGuild(); }
  const G = GuildAuction, now = Date.now(), v = G.state(S, now) || G.fresh(S.guild.id), wins = G.takeWins(S, now);
  if (!['lots', 'mine', 'div'].includes(gaTab)) gaTab = 'lots';
  if (gaTab === 'mine') G.seenOutbid(S, now);
  if (S.gauction) save();
  const sc = document.querySelector('.ga-list'), keep = sc ? sc.scrollTop : 0;
  const dot = on => on ? '<i class="ga-dot"></i>' : '';
  const tabs = `<div class="ga-tabs">${[['lots', 'Guild Auction', 0], ['mine', 'My Bids', v.ob > 0], ['div', 'Dividends', G.canClaim(v, now)]].map(([k, n, d]) => `<button ${k === gaTab ? 'aria-current="page"' : ''} onclick="gaGo('${k}')">${denPlain}${n}${dot(d)}</button>`).join('')}</div>`;
  let body;
  if (gaTab === 'lots') {
    const list = v.lots.filter(l => G.open(l, now)).sort((a, b) => a.end - b.end), shut = v.lots.filter(l => !G.open(l, now)).sort((a, b) => b.end - a.end).slice(0, 6);
    body = list.length ? list.map(l => gaCard(l, now)).join('') : `<div class="ga-empty">${bagIcon('chest3')}<h3>No lots right now</h3><p>The guild treasury puts finds up for auction when your guild defeats the Guild Beast (claim its reward) and when a Guild War week you fought in ends.</p></div>`;
    if (shut.length) body += `<h3 class="ga-sub">Recently closed</h3>${shut.map(l => gaCard(l, now)).join('')}`;
  } else if (gaTab === 'mine') {
    const mine = v.lots.filter(l => l.me).sort((a, b) => (G.open(b, now) - G.open(a, now)) || b.end - a.end);
    body = mine.length ? mine.map(l => {
      const open = G.open(l, now), st = open ? (l.lead === 'me' ? ['lead', 'Leading'] : ['out', 'Outbid']) : l.win === 'me' ? ['won', 'Won'] : ['lost', 'Lost'];
      return `<div class="ga-lot ga-my ${st[0]}">${gaTile(l)}<div class="ga-info"><b class="ga-name">${esc(G.nameOf(l.item))}</b><small class="ga-src">${gaSrc(l)}${open ? ` · <span data-ga-end="${l.end}">${gaLeft(l.end - now)}</span> left` : ''}</small>
       <span class="ga-price">${open ? 'Current bid' : 'Final price'} ${gaPrism()}<b>${gaN(l.bid)}</b></span><span class="ga-lead">${open ? 'Leader: ' : 'Winner: '}${gaWho(l.lead || l.win)}</span></div>
       <div class="ga-side"><span class="ga-stamp ${st[0]}">${st[1]}</span>${open && l.lead !== 'me' ? `<div class="ga-btns"><button class="ga-bid" ${G.why(S, l.id, now) ? 'disabled' : ''} onclick="gaBidAsk('${l.id}')">${denPlain}Bid again · ${gaN(G.next(l))}</button></div>` : ''}</div></div>`;
    }).join('') : `<div class="ga-empty">${bagIcon('petegg')}<h3>No bids yet</h3><p>Lots you bid on show here: leading, outbid, won or lost. When someone outbids you, your prisms come back at once.</p></div>`;
  } else {
    const t = G.today(v, now), can = G.canClaim(v, now), claimed = v.claim === G.day(now);
    body = `<div class="ga-div"><div class="ga-divtop">${gaPrism()}<span><small>Dividend waiting</small><b>${gaN(v.pend)}</b></span>
      <button class="ga-claim" ${can ? '' : 'disabled'} onclick="gaClaim()">${denPlain}${can ? 'Claim' : claimed ? 'Claimed today' : 'Nothing yet'}</button></div>
      <p>Every prism paid for a lot is shared equally among the guild members who took part (you and your AI guildmates). You claim your share once a UTC day.</p>
      <div class="ga-stats"><span><small>Sold today</small><b>${t.sold.length}</b></span><span><small>Paid today</small><b>${gaPrism()}${gaN(t.paid)}</b></span><span><small>Your share today</small><b>${gaPrism()}${gaN(t.share)}</b></span><span><small>Claimed in all</small><b>${gaPrism()}${gaN(v.got)}</b></span></div></div>
     <h3 class="ga-sub">Sold lots</h3>${v.lots.filter(l => l.done && l.paid).sort((a, b) => b.end - a.end).map(l => `<div class="ga-row">${gaTile(l)}<span><b>${esc(G.nameOf(l.item))}</b><small>${gaWho(l.win)} · ${gaPrism()}${gaN(l.paid)} ÷ ${l.heads} members</small></span><em class="${l.dc ? 'done' : ''}">+${gaN(l.dv)}${l.dc ? ' ✓' : ''}</em></div>`).join('') || '<p class="ga-note">Nothing sold in the last two days.</p>'}
     ${v.log.length ? `<h3 class="ga-sub">Claimed</h3>${v.log.map(x => `<div class="ga-row ga-log"><span><b>${new Date(x.t).toISOString().slice(0, 10)}</b></span><em>+${gaN(x.n)}</em></div>`).join('')}` : ''}`;
  }
  $('#main').innerHTML = `<section class="satchel gld ga-room">
  <div class="satchel-top"><strong>Guild Auction</strong>${sumChip(gaPrism(), S.scales, 'Prisms')}<button class="ga-q" aria-label="Rules" onclick="gaRules()">${denPlain}?</button></div>
  ${tabs}<div class="ga-list">${body}</div>${guildNav()}</section>`;
  const list = document.querySelector('.ga-list'); if (list && keep) list.scrollTop = keep;
  gaNext = G.nextAt(v);
  gaTimer = setInterval(gaTick, 1000);
  if (wins.length) gaWinShow(wins);
}
function gaTick() {
  if (typeof screen === 'undefined' || screen !== 'cityGuild' || guildPage !== 'Auction') { gaStop(); return; }
  if (document.hidden) return;
  const now = Date.now();
  if (now >= gaNext && !$('#modal').open && !document.querySelector('#resultCard')) { guildAuctionRoom(); return; }
  for (const el of document.querySelectorAll('[data-ga-end]')) el.textContent = gaLeft(+el.dataset.gaEnd - now);
}
function gaWinShow(list) {
  const G = GuildAuction;
  resultShow({ title: 'Lot won!', kicker: list.length > 1 ? list.length + ' lots of the Guild Auction are yours' : esc(G.nameOf(list[0].item)) + ' is yours',
    stars: 3, score: list.reduce((n, l) => n + l.paid, 0), label: 'Prisms paid', win: true,
    body: `<div class="bag-gains">${typeof warPrizes === 'function' ? warPrizes(Object.fromEntries(list.map(l => [l.item, l.n]))) : ''}</div><p class="gw-note">In your bag now. The prisms you paid are shared among the guild as dividends.</p>`,
    buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function gaBidAsk(id) {
  const G = GuildAuction, v = G.state(S), l = G.lot(v, id), why = G.why(S, id);
  if (!l) { toast('This lot is gone.'); return; }
  const p = G.next(l);
  gaPop(`<div class="ga-phead">${gaTile(l)}<div><h2>${esc(G.nameOf(l.item))} ×${l.n}</h2><p>${gaSrc(l)} · closes in ${gaLeft(l.end - Date.now())}</p></div></div>
   <div class="ga-plines"><span>${l.bid ? 'Current bid' : 'Starting bid'}<b>${gaPrism()}${gaN(l.bid || l.start)}</b></span><span>Leader<b>${gaWho(l.lead)}</b></span><span>Your bid<b class="ga-mybid">${gaPrism()}${gaN(p)}</b></span><span>Your prisms<b>${gaPrism()}${gaN(S.scales)}</b></span></div>
   <p class="sh-note">If someone bids higher, your ${gaN(p)} prisms come back at once and a letter tells you.</p>
   ${why ? `<p class="ga-why">${why}</p>` : ''}<div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="gaBid('${id}')">${denPlain}Bid · ${gaN(p)} prisms</button></div>`);
}
function gaBid(id) {
  const r = GuildAuction.bid(S, id);
  if (!r) { toast(GuildAuction.why(S, id) || 'Bid not placed.'); return; }
  save(); $('#modal').close(); guildAuctionRoom(); toast('You lead: ' + GuildAuction.nameOf(r.lot.item));
}
function gaBuyAsk(id) {
  const G = GuildAuction, v = G.state(S), l = G.lot(v, id);
  if (!G.open(l)) { toast('The lot has closed.'); return; }
  const back = l.lead === 'me' ? l.my : 0, ok = S.scales + back >= l.buy;
  gaPop(`<div class="ga-phead">${gaTile(l)}<div><h2>${esc(G.nameOf(l.item))} ×${l.n}</h2><p>${gaSrc(l)} · buy-out ends the lot at once</p></div></div>
   <div class="ga-plines"><span>Buy-out price<b class="ga-mybid">${gaPrism()}${gaN(l.buy)}</b></span>${back ? `<span>Your bid comes back<b>${gaPrism()}${gaN(back)}</b></span>` : ''}<span>Your prisms<b>${gaPrism()}${gaN(S.scales)}</b></span></div>
   ${ok ? '' : '<p class="ga-why">Not enough prisms.</p>'}<div class="den-actions"><button class="den-gold" ${ok ? '' : 'disabled'} onclick="gaBuy('${id}')">${denPlain}Buy-out · ${gaN(l.buy)} prisms</button></div>`);
}
function gaBuy(id) {
  const r = GuildAuction.buyout(S, id);
  if (!r) { toast('Not enough prisms, or the lot has closed.'); return; }
  save(); $('#modal').close(); guildAuctionRoom(); gaWinShow([r.lot]);
}
function gaClaim() {
  const n = GuildAuction.claim(S);
  if (!n) { toast('Your dividend is claimed once a UTC day.'); return; }
  save(); guildAuctionRoom();
  resultShow({ title: 'Dividend', kicker: 'Your share of the Guild Auction', stars: 0, score: n, label: 'Prisms', win: true,
    body: `<p class="gw-note">${gaN(n)} prisms are in your purse. The next dividend can be claimed after 00:00 UTC.</p>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function gaRules() {
  const G = GuildAuction;
  gaPop(`<h2>Guild Auction</h2><p>1. When your guild defeats the Guild Beast (claim its reward) the treasury puts ${G.beastLots} rare finds up for auction; when a Guild War week you fought in ends, ${G.warLots[G.warLots.length - 1]}-${G.warLots[0]} more (more for a better place).</p>
  <p>2. Each lot runs ${G.life / 36e5} hours. Bid in prisms: every bid is at least ${Math.round(G.step * 100)}% above the last one. The buy-out price (${G.buyMul}× the start) ends the lot at once.</p>
  <p>3. Your AI guildmates bid too. If one outbids you, your prisms come back at once and the Guild Auctioneer sends you a letter.</p>
  <p>4. When a lot closes, the highest bidder gets it; your lots go straight into the bag.</p>
  <p>5. Every prism paid is shared equally among the members who took part. Claim your dividend once a UTC day.</p>`);
}
