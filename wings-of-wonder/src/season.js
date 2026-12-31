'use strict';
// Holiday Shop (2026-12-16, user: "things you simply buy and wear, not a gacha; seasonal: Christmas, Halloween, Easter, carnival,
// summer swimsuits; changing every week; guaranteed, weak stats, like fashion"). A calendar of holidays (`events`, UTC month/day,
// the window may cross the new year); during a holiday its items are sold for euros (payment NOT connected: info card, ?debug=1
// Test purchase `ssPay`), each once; the "pack of the week" bundles two of them cheaper and changes every UTC Monday of the
// holiday. Bought items are kept for good and give small lasting stats (`itemStats` by kind). Next year the holiday returns.
// Optional save `S.season {own:[ids], b:[pack keys]}`. Placeholders throughout.
const Season = {
  events: [
    { id: 'xmas', name: 'Winter Wonder Fair', sub: 'Christmas & New Year', from: [12, 15], to: [1, 7], hue: '#d64545', hue2: '#2f8a57',
      items: ['xmsnow', 'xmtree', 'xmpenguin', 'xmelf', 'xmfairy', 'xmangel', 'frostbell-reindeer', 'frostpaw-bear', 'fashion-wing-40', 'fashion-wing-41'],
      weekly: [['xmsnow', 'fashion-wing-40'], ['xmangel', 'fashion-wing-41'], ['xmpenguin', 'frostpaw-bear'], ['xmtree', 'frostbell-reindeer'], ['xmelf', 'xmfairy']] },
    // Between New Year and Lunar New Year (2026-12-20, user: "no empty shop from 8 to 21 January").
    { id: 'icefest', name: 'Ice Lantern Festival', sub: 'Winter festival', from: [1, 8], to: [1, 21], hue: '#3a9fd0', hue2: '#9b7be0',
      items: ['jnicelan', 'jnaurora', 'aurora-owl', 'fashion-wing-47'], weekly: [['jnicelan', 'fashion-wing-47'], ['jnaurora', 'aurora-owl']] },
    // Jan-Feb holidays overlap (2026-12-20): the shop shows a tab per running holiday (`tab`).
    { id: 'lunar', name: 'Lantern Year Festival', sub: 'Lunar New Year', from: [1, 22], to: [2, 15], hue: '#d23a2c', hue2: '#d9a521',
      items: ['hdqipao', 'hdlion', 'fortune-lion'], weekly: [['hdqipao', 'fortune-lion'], ['hdlion', 'fortune-lion'], ['hdqipao', 'hdlion']] },
    { id: 'carnival', name: 'Masquerade Carnival', sub: 'Carnival', from: [2, 1], to: [2, 20], hue: '#6a3fb5', hue2: '#1fa39a',
      items: ['hdharlequin', 'hdvenice', 'fashion-wing-46'], weekly: [['hdvenice', 'fashion-wing-46'], ['hdharlequin', 'fashion-wing-46'], ['hdharlequin', 'hdvenice']] },
    { id: 'valentine', name: 'Sweetheart Days', sub: "Valentine's Day", from: [2, 7], to: [2, 16], hue: '#e0477a', hue2: '#f29bb5',
      items: ['hdcupid', 'hdrose', 'rose-fawn'], weekly: [['hdcupid', 'rose-fawn'], ['hdrose', 'rose-fawn']] },
    { id: 'clover', name: 'Clover Week', sub: "St. Patrick's Day", from: [3, 12], to: [3, 19], items: [] },
    { id: 'easter', name: 'Egg Hunt Fair', sub: 'Easter', from: [3, 20], to: [4, 5], items: [] },
    { id: 'sakura', name: 'Blossom Season', sub: 'Spring', from: [4, 6], to: [4, 30], items: [] },
    { id: 'summer', name: 'Sunny Shores', sub: 'Summer', from: [6, 1], to: [8, 31], items: [] },
    { id: 'harvest', name: 'Harvest Moon Market', sub: 'Autumn', from: [9, 1], to: [10, 14], items: [] },
    { id: 'halloween', name: 'Spooky Night Bazaar', sub: 'Halloween', from: [10, 15], to: [11, 2], items: [] },
    { id: 'friday', name: 'Starfall Sale', sub: 'Black Friday', from: [11, 24], to: [11, 30], items: [] }
  ],
  items: {
    xmsnow: { kind: 'dress', name: 'Snowman Costume', eur: 9.99, art: 'fit-icon-xmsnow' },
    xmtree: { kind: 'dress', hair: 23, name: 'Christmas Tree Costume', eur: 9.99, art: 'fit-icon-xmtree' },
    xmpenguin: { kind: 'dress', name: 'Penguin Costume', eur: 9.99, art: 'fit-icon-xmpenguin' },
    xmelf: { kind: 'dress', hair: 26, name: 'Christmas Elf Costume', eur: 9.99, art: 'fit-icon-xmelf' },
    xmfairy: { kind: 'dress', hair: 24, name: 'Snow Fairy Costume', eur: 9.99, art: 'fit-icon-xmfairy' },
    xmangel: { kind: 'dress', hair: 25, name: 'Christmas Angel Costume', eur: 9.99, art: 'fit-icon-xmangel' },
    'frostpaw-bear': { kind: 'mount', name: 'Frostpaw Polar Bear', eur: 14.99, art: 'mount-icon-frostpaw-bear' },
    'fashion-wing-41': { kind: 'wings', name: 'Angel Feather Wings', eur: 12.99, art: 'fashion-wing-41' },
    'frostbell-reindeer': { kind: 'mount', name: 'Frostbell Reindeer', eur: 14.99, art: 'mount-icon-frostbell-reindeer' },
    'fashion-wing-40': { kind: 'wings', name: 'Snowflake Wings', eur: 12.99, art: 'fashion-wing-40' },
    jnicelan: { kind: 'dress', name: 'Ice Lantern Costume', eur: 9.99, art: 'fit-icon-jnicelan' },
    jnaurora: { kind: 'dress', name: 'Aurora Skater Costume', eur: 9.99, art: 'fit-icon-jnaurora' },
    'aurora-owl': { kind: 'mount', name: 'Aurora Snow Owl', eur: 14.99, art: 'mount-icon-aurora-owl' },
    'fashion-wing-47': { kind: 'wings', name: 'Ice Lantern Wings', eur: 12.99, art: 'fashion-wing-47' },
    hdqipao: { kind: 'dress', name: 'Lantern Qipao Costume', eur: 9.99, art: 'fit-icon-hdqipao' },
    hdlion: { kind: 'dress', name: 'Lion Dance Costume', eur: 9.99, art: 'fit-icon-hdlion' },
    'fortune-lion': { kind: 'mount', name: 'Fortune Lion', eur: 14.99, art: 'mount-icon-fortune-lion' },
    hdharlequin: { kind: 'dress', name: 'Harlequin Costume', eur: 9.99, art: 'fit-icon-hdharlequin' },
    hdvenice: { kind: 'dress', name: 'Venetian Masquerade Costume', eur: 9.99, art: 'fit-icon-hdvenice' },
    'fashion-wing-46': { kind: 'wings', name: 'Carnival Plume Wings', eur: 12.99, art: 'fashion-wing-46' },
    hdcupid: { kind: 'dress', name: 'Cupid Costume', eur: 9.99, art: 'fit-icon-hdcupid' },
    hdrose: { kind: 'dress', name: 'Rose Bouquet Costume', eur: 9.99, art: 'fit-icon-hdrose' },
    'rose-fawn': { kind: 'mount', name: 'Rosepetal Fawn', eur: 14.99, art: 'mount-icon-rose-fawn' }
  },
  packOff: .25,   // the pack of the week costs this much less than its two items
  itemStats: { dress: { attack: 40, health: 600, defense: 20 }, mount: { attack: 50, health: 800 }, wings: { attack: 60, health: 500, defense: 20 } },
  md(now) { const d = new Date(now); return [d.getUTCMonth() + 1, d.getUTCDate()]; },
  inWin(e, now) { const [m, d] = this.md(now), v = m * 100 + d, a = e.from[0] * 100 + e.from[1], b = e.to[0] * 100 + e.to[1]; return a <= b ? v >= a && v <= b : v >= a || v <= b; },
  active(now = Date.now()) { return this.events.filter(e => this.inWin(e, now)); },
  tab: '',   // the holiday tab chosen in the shop when several run at once
  open(now = Date.now()) { return this.active(now).filter(e => e.items.length); },
  current(now = Date.now()) { const o = this.open(now); return o.find(e => e.id === this.tab) || o[0] || null; },
  eventOf(id, now = Date.now()) { return this.open(now).find(e => e.items.includes(id)) || null; },
  // the window's first day (UTC midnight) and its end
  start(e, now = Date.now()) { const y = new Date(now).getUTCFullYear(), [m] = this.md(now), sy = e.from[0] > e.to[0] && m <= e.to[0] ? y - 1 : y; return Date.UTC(sy, e.from[0] - 1, e.from[1]); },
  ends(e, now = Date.now()) { const s = new Date(this.start(e, now)), ey = e.from[0] > e.to[0] ? s.getUTCFullYear() + 1 : s.getUTCFullYear(); return Date.UTC(ey, e.to[0] - 1, e.to[1] + 1); },
  week(e, now = Date.now()) { return Math.max(0, Math.floor((now - this.start(e, now)) / (7 * 864e5))); },
  weekly(e, now = Date.now()) { if (!e?.weekly?.length) return null; const w = this.week(e, now), ids = e.weekly[w % e.weekly.length], full = ids.reduce((a, id) => a + this.items[id].eur, 0); return { key: e.id + ':' + new Date(this.start(e, now)).getUTCFullYear() + ':' + w, ids, full, eur: Math.floor(full * (1 - this.packOff)) + .99 }; },
  weekEnds(e, now = Date.now()) { return Math.min(this.ends(e, now), this.start(e, now) + (this.week(e, now) + 1) * 7 * 864e5); },
  raw(s) { const v = s.season || (s.season = { own: [], b: [] }); v.own ??= []; v.b ??= []; return v; },
  owns(s, id) { return (s.season?.own || []).includes(id); },
  // what she buys: one item (id) or the pack of the week ('pack')
  why(s, what, now = Date.now()) {
    const e = this.current(now); if (!e) return 'The shop is closed';
    if (what === 'pack') { const p = this.weekly(e, now); if (!p) return 'No pack this week'; if ((s.season?.b || []).includes(p.key)) return 'Bought'; if (p.ids.every(id => this.owns(s, id))) return 'Owned'; return ''; }
    if (!this.eventOf(what, now)) return 'Not on sale now'; return this.owns(s, what) ? 'Owned' : '';
  },
  price(s, what, now = Date.now()) { const e = this.current(now); return what === 'pack' ? this.weekly(e, now)?.eur : this.items[what]?.eur; },
  give(s, id) {
    const it = this.items[id], v = this.raw(s); if (!it || v.own.includes(id)) return false; v.own.push(id);
    if (it.kind === 'mount') s.mountsOwned = [...new Set([...(s.mountsOwned || []), id])];
    if (it.kind === 'wings') { s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...new Set([...(s.reinaFashion.wingSkins || []), id])]; }
    return true;
  },
  grant(s, what, now = Date.now()) {
    if (this.why(s, what, now)) return null; const e = this.current(now), eur = this.price(s, what, now);
    if (what === 'pack') { const p = this.weekly(e, now); this.raw(s).b.push(p.key); p.ids.forEach(id => this.give(s, id)); return { eur, ids: p.ids }; }
    this.give(s, what); return { eur, ids: [what] };
  },
  bonus(s) { const out = {}; for (const id of s.season?.own || []) { const it = this.items[id]; if (!it) continue; for (const [k, n] of Object.entries(this.itemStats[it.kind] || {})) out[k] = (out[k] || 0) + n; } return out; },
  due(s, now = Date.now()) { return this.open(now).some(e => e.items.some(id => !this.owns(s, id))); },
  valid(v) {
    if (v === undefined) return true; if (!v || typeof v !== 'object' || !Array.isArray(v.own) || !Array.isArray(v.b)) return false;
    return v.own.length <= 400 && new Set(v.own).size === v.own.length && v.own.every(id => !!this.items[id]) && v.b.length <= 400 && v.b.every(k => typeof k === 'string' && /^[a-z]+:\d{4}:\d{1,2}$/.test(k));
  }
};
globalThis.Season = Season;

// SEASON_UI ---------------------------------------------------------------------------------------------------------
let ssFrom = 'home', ssSel = '';
function ssDebug() { try { return typeof wowTestPay === 'function' && wowTestPay(); } catch { return false; } }
function seasonOpen(from) { ssFrom = from || (typeof screen !== 'undefined' && screen !== 'season' ? screen : ssFrom); go('season'); }
function ssBack() { go(ssFrom && ssFrom !== 'season' ? ssFrom : 'home'); }
function ssEur(n) { return '€' + n.toFixed(2); }
function ssLeft(t) { const ms = Math.max(0, t - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? d + 'd ' + h + 'h' : h + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm'; }
function ssSrc(id) { const it = Season.items[id]; return it.kind === 'dress' ? (typeof heroPainted === 'function' && heroPainted() ? artPath(heroArt('look', id)) : artPath('fit-icon-' + id)) : artPath(it.art); }
// The picture inside an .hol-art box: Reina's dress card from the Fashion card atlas (fxDressArt), else the class look / item.
function ssPic(id) { const it = Season.items[id]; return it.kind === 'dress' && !(typeof heroPainted === 'function' && heroPainted()) && typeof fxDressArt === 'function' ? fxDressArt(`previewRegisteredDress('${id}')`, ssSrc(id)) : `<img src="${ssSrc(id)}" alt="">`; }
// The thing itself, as big as it was painted: the costume on the hero, the mount without a rider, the wings.
function ssBig(id) { const it = Season.items[id], p = typeof heroPainted === 'function' && heroPainted(); return it.kind === 'dress' ? `<img src="${p ? artPath(heroArt('look', id)) : registeredLookPath(id, it.hair || registeredLook().hair, 0, '', '')}" alt="">` : it.kind === 'mount' && typeof cuMountArt === 'function' ? cuMountArt(id) : it.kind === 'wings' ? shopWings(it.art) : `<img src="${ssSrc(id)}" alt="">`; }
function ssKind(k) { return { dress: 'Costume', mount: 'Mount', wings: 'Wings' }[k] || k; }
function ssStats(k) { return Object.entries(Season.itemStats[k] || {}).map(([s, n]) => (WonderGear.labels?.[s] || s) + ' +' + fmt(n)).join(' · '); }
function showSeason() {
  const S2 = Season, now = Date.now(), H = typeof Holiday === 'undefined' ? null : Holiday, fairs = H ? H.running(now) : [], all = S2.active(now).filter(x => x.items.length || fairs.includes(x.id));
  if (H) fairRoll();
  const e = all.find(x => x.id === S2.tab) || all[0]; if (e) S2.tab = e.id;
  const bar = e => [['lantern', 'The fair', "fairView='fair';showSeason()", H && e && H.due?.(S), e && fairView === 'fair'], ['casket', 'Shop', "fairView='shop';showSeason()", 0, e && fairView !== 'fair'], ...(ssFurniture(e) ? [['bear', 'For home', `ssFurnGo('${ssFurniture(e)}')`]] : []), ['calendar', 'Calendar', 'ssCalendar()'], ...(H ? [['book', 'Album', 'fairAlbum()']] : [])];
  const how = { steps: [[wico('quest'), 'Three tasks a day', 'Every task gives a light. All three: a friend brings one too.'], [wico('lantern'), 'Light it up', 'Pick a colour, then tap the picture.'], [wico('gift'), 'Presents', 'They open as the lights grow. Nothing is lost when the fair ends.']], foot: e ? `Until ${sureDay(S2.ends(e, now) - 1)}. Shop items are yours for good.` : '' };
  if (!e) {
    const day = x => { const t = S2.start(x, now); return t > now ? t : Date.UTC(new Date(now).getUTCFullYear() + 1, x.from[0] - 1, x.from[1]); }, nx = S2.events.filter(x => x.items.length || H?.kinds[x.id]).sort((a, b) => day(a) - day(b))[0];
    gmLobby({ id: 'fair', title: 'Holiday Fair', rib: 1, back: 'ssBack()', bg: 'room-terrace', cover: 'room-terrace', ...how, frame: [gmlLine('The next fair:'), `<h2 class="kr-h">${esc(nx.name)}</h2>`, gmlLine(`It opens on <b>${sureDay(day(nx))}</b>.`)], bar: [['calendar', 'Calendar', 'ssCalendar()'], ['book', 'Album', 'fairAlbum()']] }); return;
  }
  const fair = fairs.includes(e.id) && (fairView === 'fair' || !e.items.length), pack = S2.weekly(e, now), pw = S2.why(S, 'pack', now);
  const tabs = all.length > 1 ? gmlTabs(all.map(x => [esc(x.sub), `Season.tab='${x.id}';showSeason()`, x.id === e.id])) : '';
  const tile = id => { const it = S2.items[id], w = S2.why(S, id, now); return `<button class="${w === 'Owned' ? 'got' : ''}" onclick="ssAsk('${id}')" aria-label="${esc(it.name)}">${denPlain}<span class="hol-art k-${it.kind}">${ssPic(id)}</span><b>${w === 'Owned' ? '✓' : ssEur(it.eur)}</b></button>`; };
  const lights = fairs.includes(e.id) ? H.peek(S, e.id) : null;
  let items = bar(e); if (!fairs.includes(e.id)) items = items.filter(x => x[1] !== 'The fair'); if (!e.items.length) items = items.filter(x => x[1] !== 'Shop');
  items.forEach(x => { if (x[1] === 'The fair') x[4] = fair; if (x[1] === 'Shop') x[4] = !fair; });
  if (!fair) {   // the shop: one costume, mount or pair of wings at a time, as big as the scene
    const id = ssSel === 'pack' && pack ? 'pack' : e.items.includes(ssSel) ? ssSel : e.items[0], ids = id === 'pack' ? pack.ids : [id], one = S2.items[ids[0]], w = S2.why(S, id, now);
    return shopShow({ on: id === 'pack' ? '' : shopOnHer(one.kind, one.kind === 'wings' ? one.art : id), cls: 'shw-season', title: esc(e.name), back: 'ssBack()', kind: id === 'pack' ? 'pair' : one.kind, chips: [[wico('time'), ssLeft(S2.ends(e, now))]], time: id === 'pack' ? `Pack of the week · ${ssLeft(S2.weekEnds(e, now))} left` : '',
      pic: id === 'pack' ? ids.map(ssBig).join('') : ssBig(id), rar: 'SR', name: ids.map(x => esc(S2.items[x].name)).join(' + '), sub: id === 'pack' ? '25% off together' : ssKind(one.kind) + (one.hair && !(typeof heroPainted === 'function' && heroPainted()) ? ' + matching hair' : ''),
      buy: [w ? w + (w === 'Owned' ? ' ✓' : '') : ssEur(S2.price(S, id)), `ssAsk('${id}')`, !!w], stats: shopStats(ids.reduce((a, x) => { for (const [k, n] of Object.entries(S2.itemStats[S2.items[x].kind] || {})) a[k] = (a[k] || 0) + n; return a; }, {})),
      thumbs: [...e.items.map(x => [`<span class="hol-art k-${S2.items[x].kind}">${ssPic(x)}</span>`, `ssSel='${x}';showSeason()`, x === id, S2.why(S, x, now) === 'Owned', esc(S2.items[x].name)]), ...(pack ? [[wico('gift'), "ssSel='pack';showSeason()", id === 'pack', pw === 'Owned', 'Pack of the week']] : [])],
      bar: `<div class="pp-bar ico-bar">${items.map(([i, t, f, dot, on]) => `<button class="${on ? 'on' : ''}"${dot ? ' data-mk="1"' : ''} onclick="${f}">${denPlain}<i>${wico(i)}</i><small>${t}</small></button>`).join('')}</div>` });
  }
  gmLobby({ id: 'fair', title: esc(e.name), rib: 1, back: 'ssBack()', bg: 'room-terrace', ...how, top: [[wico('time'), ssLeft(S2.ends(e, now))]],
    wide: `<div class="kr-wide">${lights ? fairPic(e.id, fair ? lights.l : [...Array(99)].map(() => [-50, -50, 0]), fair && lights.w > 0) : `<div class="fair-pic"><img src="${artPath('season-' + e.id)}" alt=""></div>`}</div>`,
    frame: fair ? [tabs, ...fairFrame(e.id)] : [tabs, pack ? `<div class="kr-pack"><div>${pack.ids.map(id => `<span class="hol-art k-${S2.items[id].kind}">${ssPic(id)}</span>`).join('<i>+</i>')}</div><p><b>Pack of the week</b><small>${ssLeft(S2.weekEnds(e, now))} left</small></p><button class="gml-2" ${pw ? 'disabled' : ''} onclick="ssAsk('pack')">${denPlain}${pw ? pw + ' ✓' : `<s>${ssEur(pack.full)}</s> ${ssEur(pack.eur)}`}</button></div>` : '', `<div class="kr-shop">${e.items.map(tile).join('')}</div>`],
    bar: items });
}
// the holiday's furniture for her home in the Yard (Yard.sets with `hol`)
function ssFurniture(e) {
  if (!e || typeof Yard === 'undefined' || typeof unlockOfCall === 'function' && unlockOfCall("yardOpen('shop')")) return '';
  return Object.keys(Yard.sets).find(x => Yard.sets[x].hol === e.id) || '';
}
function ssFurnGo(k) { yardOpen('season'); if (screen === 'yard') ydShop(k); }
function ssCalendar() { const mn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], d = ([m, x]) => x + ' ' + mn[m - 1]; popup(`<div class="kr-cal"><h2>Holiday calendar</h2><ul>${Season.events.map(x => `<li class="${Season.inWin(x, Date.now()) ? 'on' : ''}"><b>${esc(x.sub)}</b><span>${d(x.from)} – ${d(x.to)}</span><em>${x.items.length ? esc(x.name) : 'coming'}</em></li>`).join('')}</ul></div>`); }
function ssAsk(what) {
  const S2 = Season, e = S2.current(); if (!e) return; const eur = S2.price(S, what), ids = what === 'pack' ? S2.weekly(e).ids : [what], why = S2.why(S, what, Date.now()), one = S2.items[ids[0]];
  popup(`<div class="hol-ask"><h2>${what === 'pack' ? 'Pack of the week' : esc(one.name)}</h2><div class="hol-prow">${ids.map(id => `<span class="hol-art k-${S2.items[id].kind}">${ssPic(id)}</span>`).join('')}</div>${what === 'pack' ? `<p>${ids.map(id => esc(S2.items[id].name)).join(' + ')}</p>` : `<p>${ssKind(one.kind)}${one.hair && !(typeof heroPainted === 'function' && heroPainted()) ? ' + matching hair' : ''}<br>${ssStats(one.kind)}</p>`}${why ? `<p class="hol-price"><b>${why}${why === 'Owned' ? ' ✓' : ''}</b></p>` : `<p class="hol-price"><b>${ssEur(eur)}</b></p><p class="hol-off">Payment is not connected yet.</p>${ssDebug() ? `<button class="hol-buy" onclick="ssPay('${what}')">${denPlain}Test purchase</button>` : ''}`}</div>`);
  $('#modal').classList.add('bw-pop', 'hol-pop');
}
function ssPay(what) {
  const r = Season.grant(S, what); if (!r) return; if (typeof cuPaid === 'function') cuPaid(r.eur);
  save(); document.querySelector('#modal')?.close?.(); showSeason();
  if (typeof resultShow === 'function') resultShow({ title: 'Yours!', kicker: Season.current()?.name || 'Holiday Shop', win: true, body: `<div class="hol-prow">${r.ids.map(id => `<span class="hol-art k-${Season.items[id].kind}">${ssPic(id)}</span>`).join('')}</div><p>${r.ids.map(id => esc(Season.items[id].name)).join(' + ')} · wear it in Fashion.</p>`, buttons: [['Fashion', 'violet', "resultClose();go('fashion')"], ['Confirm', 'gold', 'resultClose()']] });
}
