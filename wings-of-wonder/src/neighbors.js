'use strict';
// Neighbors on the home screen (2026-12-24, user: "if other heroes are near, are they seen, and can they see you? ... he won the
// wings: that is not only for himself but to show off, so that somebody sees it too"). Up to four other players who are in the
// same place of the World Map stand, ride or hover BEHIND her hero: smaller, a little paler, swaying gently, name above the
// head. LIVE players of the game server come first (online.js), the server's AI adventurers (bots.js, always labelled AI) fill
// the free spots, so a full and an empty server look equally alive. A tap opens a small card; new wings / outfits / mounts of
// hers are noticed once. Settings -> Basic "Other players" hides them all. Rules `Neighbors` (pure), UI below NEIGHBORS_UI.
const Neighbors = {
  spots: 4,                 // two on the ground, two in the sky
  slotMs: 9 * 60e3,         // how long one person stays in a spot (the four change at different moments)
  stayMs: 2 * 3600e3,       // how long an AI adventurer stays in a place
  flowersDay: 5, friendsMax: 20, blockMax: 60, seenMax: 400,
  placeWeight: { garden: 5, grove: 2, fortress: 2, bay: 2, spire: 2 },
  flying: ['azure-drake', 'golden-gryphon', 'rose-pegasus', 'snow-owl', 'rainbow-phoenix', 'aurora-owl', 'drake-onyx', 'drake-crimson', 'drake-prism', 'moon-swan', 'hoard-wyrm'],
  steeds: ['silver-tabby', 'moon-unicorn', 'emerald-stag', 'ember-fox', 'azure-drake', 'golden-gryphon', 'frost-wolf', 'rose-pegasus', 'star-kirin', 'amethyst-panther', 'sunfire-lion', 'cloud-ram', 'snow-owl', 'rainbow-phoenix', 'midnight-steed'],
  classes: { f: [['archer', .62], ['caster', .81], ['summoner', 1]], m: [['saber', .34], ['assassin', .67], ['paladin', 1]] },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; },
  frac(str) { return this.hash(str) / 4294967296; },
  pick(list, str) { return list[this.hash(str) % list.length]; },
  day(now) { return new Date(now).toISOString().slice(0, 10); },
  // --- the save: S.nbr {f:[[id,name]], b:[[id,name]], fl:{d,ids}, h:{id:flowers}, seen:[looks she has shown]}
  raw(s) { return s.nbr ??= {}; },
  isFriend(s, id) { return !!s?.nbr?.f?.some(x => x[0] === id); },
  isBlocked(s, id) { return !!s?.nbr?.b?.some(x => x[0] === id); },
  befriend(s, id, name) { const v = this.raw(s); if (this.isFriend(s, id) || this.isBlocked(s, id) || (v.f || []).length >= this.friendsMax) return false; (v.f ??= []).push([id, String(name).slice(0, 24)]); return true; },
  unfriend(s, id) { const v = this.raw(s); v.f = (v.f || []).filter(x => x[0] !== id); },
  block(s, id, name, on = true) { const v = this.raw(s); v.b = (v.b || []).filter(x => x[0] !== id); if (on) { this.unfriend(s, id); v.b.push([id, String(name).slice(0, 24)]); v.b = v.b.slice(-this.blockMax); } },
  flowersToday(s, now = Date.now()) { const f = s?.nbr?.fl; return f && f.d === this.day(now) ? f.ids : []; },
  flowerWhy(s, id, now = Date.now()) { const t = this.flowersToday(s, now); return t.includes(id) ? 'Sent today' : t.length >= this.flowersDay ? 'No flowers left today' : ''; },
  flower(s, id, now = Date.now()) { if (this.flowerWhy(s, id, now)) return false; const v = this.raw(s), t = this.flowersToday(s, now); v.fl = { d: this.day(now), ids: [...t, id] }; (v.h ??= {})[id] = Math.min(9999, (v.h[id] || 0) + 1); return true; },
  valid(v) {
    if (v === undefined) return true; if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const id = x => typeof x === 'string' && /^[a-z0-9:]{1,24}$/.test(x), pairs = (a, max) => a === undefined || Array.isArray(a) && a.length <= max && a.every(x => Array.isArray(x) && x.length === 2 && id(x[0]) && typeof x[1] === 'string' && x[1].length <= 24);
    return pairs(v.f, this.friendsMax) && pairs(v.b, this.blockMax)
      && (v.fl === undefined || !!v.fl && /^\d{4}-\d{2}-\d{2}$/.test(v.fl.d) && Array.isArray(v.fl.ids) && v.fl.ids.length <= this.flowersDay && v.fl.ids.every(id))
      && (v.h === undefined || !!v.h && typeof v.h === 'object' && Object.entries(v.h).every(([k, n]) => id(k) && Number.isInteger(n) && n >= 0 && n <= 9999))
      && (v.seen === undefined || Array.isArray(v.seen) && v.seen.length <= this.seenMax && v.seen.every(x => typeof x === 'string' && x.length <= 40));
  },
  // --- looks. A look = {c class, d dress, h hair, w bow, g wings, m mount} for the archer, {c, l look, m mount} for a painted class.
  edition(s, id, now) {   // the Limited Edition an AI adventurer owns (the rarest one she can show)
    if (typeof Editions === 'undefined') return null; let best = null;
    try { for (const c of Editions.collections) { if (now < Editions.start(s, c)) continue; for (const it of c.items) for (const T of Editions.tiers) for (const o of Editions.owners(s, c, it.id, T.id, now)) if (o.bot === id && it.kind !== 'elf' && !best) best = { kind: it.kind, look: it.looks[T.id], text: T.run === 1 ? '1 of 1' : 'No. ' + o.no + ' / ' + T.run }; } } catch { }
    return best;
  },
  botLook(s, b, level, now = Date.now()) {
    const wk = Math.floor(now / 6048e5), k = b.id + '/' + Bots.seedOf(s), rich = { whale: .9, pay: .6, full: .22, half: .1, light: .05, visit: 0 }[b.prof] || 0, r = (n, w = 0) => this.frac(k + n + (w ? wk : ''));
    const q = r('cls'), cls = this.classes[b.sex].find(x => q < x[1])[0], ed = this.edition(s, b.id, now);
    let fest = []; try { fest = Season.open(now).flatMap(e => e.items); } catch { }
    const out = { c: cls }, ride = level >= 20 && r('ride', 1) < .3; if (ride) out.m = this.pick(this.steeds, k + 'st' + wk);
    if (cls === 'archer') {
      const prem = typeof PREMIUM_LOOKS !== 'undefined' ? PREMIUM_LOOKS : new Set(), all = typeof fittingDresses !== 'undefined' ? fittingDresses.map(x => x[0]) : ['grove'];
      const skip = id => (typeof SEASON_LOOKS !== 'undefined' && SEASON_LOOKS.has(id)) || (typeof PACT_LOOKS !== 'undefined' && PACT_LOOKS.has(id));
      const party = fest.filter(id => all.includes(id)), fancy = all.filter(id => prem.has(id)), plain = all.filter(id => !prem.has(id) && !skip(id));
      out.d = party.length && r('fest', 1) < .18 ? this.pick(party, k + 'pd') : fancy.length && r('fd', 1) < rich ? this.pick(fancy, k + 'f' + wk) : this.pick(plain, k + 'd' + wk);
      out.h = 1 + this.hash(k + 'hair') % 21; out.w = 14 + this.hash(k + 'bow' + wk) % 50;
      const wr = r('wg', 1), show = ['28', '30', '31', '33', '34', '35', '36', '43', '21', '22', '23', '24', '25', '26', '27'], ultra = ['32', '42', '44'];
      out.g = 'fashion-wing-' + (b.prof === 'whale' && wr < .35 ? this.pick(ultra, k + 'u') : wr < rich ? this.pick(show, k + 's' + wk) : 1 + this.hash(k + 'w' + wk) % 20);
      if (ed?.kind === 'wings') { out.g = ed.look; delete out.m; out.t = ed.text; }
    } else {
      const looks = typeof HERO_ART !== 'undefined' && HERO_ART[cls] ? HERO_ART[cls].looks : [{ id: 'x' }], sup = looks.filter(l => l.sup), plain = looks.filter(l => !l.sup && !l.pact && !l.season), party = looks.filter(l => l.season && fest.includes(l.id));
      out.l = (party.length && r('fest', 1) < .18 ? this.pick(party, k + 'pd') : sup.length && r('fd', 1) < rich ? this.pick(sup, k + 'f' + wk) : this.pick(plain, k + 'd' + wk)).id;
    }
    if (ed?.kind === 'mount') { out.m = ed.look; out.t = ed.text; }
    return out;
  },
  // What others see of HER (sent with the online summary) and what she wears for `news`.
  mine(s = S) {
    const out = {}; const m = typeof currentMount === 'function' ? currentMount()?.id : ''; if (m) out.m = m;
    if (typeof heroPainted === 'function' && heroPainted()) { out.c = s.hero?.cls || 'saber'; out.l = saberLook().id; return out; }
    const L = registeredLook(); return Object.assign(out, { c: 'archer', d: L.dress, h: L.hair, w: s.atelier?.weapon || ((s.reinaFashion?.equipped & 4) ? 12 : 13), g: s.reinaFashion?.wingSkin || fashionWing(null)?.id || '' });
  },
  // A look that came over the network: only known ids, else null.
  clean(a) {
    if (!a || typeof a !== 'object') return null; const has = m => mounts.some(x => x.id === m), out = { c: String(a.c || '') };
    if (a.m && has(a.m)) out.m = a.m;
    if (out.c === 'archer') { out.d = fittedDressId(String(a.d || '')); out.h = fittedHairId(+a.h); out.w = Number.isInteger(+a.w) && +a.w > 0 && +a.w < 65 ? +a.w : 13; out.g = /^(w[0-3]|fashion-wing-\d{1,2})$/.test(a.g || '') ? a.g : 'w0'; return out; }
    const H = HERO_ART[out.c]; if (!H) return null; out.l = (H.looks.find(l => l.id === a.l) || H.looks[0]).id; return out;
  },
  sky(l) { return l.m ? this.flying.includes(l.m) : l.c === 'archer' ? /^fashion-wing-/.test(l.g) : /^sup/.test(l.l || ''); },
  // --- who is here: up to `spots` people of this place now: [{id, name, ai, level, power, look, sky}]
  placeOf(s, b, level, now, places) {
    const open = places.filter(p => level >= p.lv); if (!open.length) return '';
    const sum = open.reduce((n, p) => n + (this.placeWeight[p.id] || 1), 0); let x = this.frac(b.id + '@' + Bots.seedOf(s) + '/' + Math.floor((now + this.hash(b.id) % this.stayMs) / this.stayMs)) * sum;
    for (const p of open) { x -= this.placeWeight[p.id] || 1; if (x < 0) return p.id; } return open[0].id;
  },
  people(s, place, places, now = Date.now(), live = []) {
    const out = [], need = { sky: 2, ground: 2 }, take = p => { const k = p.sky && need.sky ? 'sky' : !p.sky && need.ground ? 'ground' : ''; if (!k) return false; need[k]--; out.push(p); return true; };
    for (const p of live) if (!this.isBlocked(s, p.id) && out.length < this.spots) { p.sky = this.sky(p.look); if (!take(p)) { p.sky = !p.sky && this.sky(p.look); need[p.sky ? 'sky' : 'ground']--; out.push(p); } }
    let rows = Bots.rows(s, now).filter(x => !x.v.gone && !this.isBlocked(s, x.b.id)); const P = places.find(x => x.id === place) || places[0];
    const reach = rows.filter(x => x.v.level >= P.lv); if (reach.length >= this.spots) rows = reach;   // nobody stands in a place they cannot enter yet (while enough can)
    const here = rows.filter(x => this.placeOf(s, x.b, x.v.level, now, places) === place), rest = rows.filter(x => !here.includes(x)).sort((a, b) => this.hash(place + a.b.id) - this.hash(place + b.b.id));
    const mk = x => { const look = this.botLook(s, x.b, x.v.level, now); return { id: x.b.id, name: x.b.name, sex: x.b.sex, ai: true, level: x.v.level, power: x.v.power, look, sky: this.sky(look) }; };
    const pool = here.map(mk); for (const kind of ['sky', 'ground']) { const n = () => pool.filter(p => (p.sky ? 'sky' : 'ground') === kind).length; for (const x of rest) { if (n() >= 4) break; if (pool.some(p => p.id === x.b.id)) continue; const p = mk(x); if ((p.sky ? 'sky' : 'ground') === kind) pool.push(p); } }
    const dup = p => out.some(o => o.id === p.id || (o.look.l && o.look.c === p.look.c && o.look.l === p.look.l) || (o.look.d && o.look.d === p.look.d) || (o.look.g && !o.look.m && o.look.g === p.look.g));
    for (const kind of ['sky', 'ground']) {
      const list = pool.filter(p => (p.sky ? 'sky' : 'ground') === kind).sort((a, b) => this.hash(a.id + place) - this.hash(b.id + place)), total = need[kind];
      for (let i = 0; i < total && list.length; i++) { const part = list.filter((_, j) => j % total === i), from = part.length ? part : list, at = Math.floor(now / this.slotMs + i * .5 + (kind === 'sky' ? .25 : 0)); for (let j = 0; j < from.length + list.length; j++) { const p = j < from.length ? from[(at + j) % from.length] : list[j - from.length]; if (!dup(p)) { take(p); break; } } }
    }
    return out;
  },
  // --- her new things: which worn piece was never shown before (marks them shown). First look ever = all known, no fuss.
  wornKeys(l) { return [l.g && 'g:' + l.g, l.l && 'l:' + l.c + '-' + l.l, l.d && 'd:' + l.d, l.m && 'm:' + l.m].filter(Boolean); },
  news(s, look) {
    const v = this.raw(s), keys = this.wornKeys(look); if (!v.seen) { v.seen = keys; return null; }
    const fresh = keys.filter(k => !v.seen.includes(k)); if (!fresh.length) return null; v.seen = [...v.seen, ...fresh].slice(-this.seenMax); return fresh[0];
  },
  lines: {
    rare: ['Wow, the {n}!', 'Look at that {n}!', 'I have never seen those before!', 'I want one like that!'],
    g: ['What lovely wings!', 'New wings! They suit you!', 'Those wings look great!'],
    d: ['What a beautiful outfit!', 'New outfit? So pretty!', 'That suits you!'],
    m: ['What a mount!', 'Oh, who is this? So cute!', 'Can I ride too?']
  },
  thanks: ['Thank you! ✿', 'How sweet of you!', 'A flower! Thanks!']
};
if (typeof globalThis !== 'undefined') globalThis.Neighbors = Neighbors;

// ================================================================================================ NEIGHBORS_UI
const nbShots = new Map(), nbSeen = new Set();
let nbTimer = null, nbNow = [], nbBusy = false, nbLast = '';
function nbOn() { try { return WowSettings.get().others !== 0; } catch { return true; } }
function nbLive() {
  if (typeof Online === 'undefined' || !Online.on) return []; const here = placeNow().id;
  return onlineMates().filter(m => m.online && m.pl === here).map(m => ({ id: m.id, name: m.name, ai: false, level: m.level, power: m.power, look: Neighbors.clean(m.ap) })).filter(m => m.look);
}
function nbLookKey(l) { return [l.c, l.d, l.h, l.w, l.g, l.l, l.m].map(x => x ?? '').join('|'); }
// One small picture per look (at most ~560 px high): the figure, and the wings apart so they can beat. Pictures that were loaded only
// for this are let go again: home must stay light on the iPad.
function nbBox(cv) {
  const k = 6, w = Math.max(1, Math.round(cv.width / k)), h = Math.max(1, Math.round(cv.height / k)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let l = w, t = h, r = -1, b = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 40) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; if (j > b) b = j; }
  if (r < 0) return [0, 0, cv.width, cv.height, .5];
  let sx = 0, n = 0; for (let j = Math.max(t, b - Math.ceil((b - t) * .06)); j <= b; j++) for (let i = l; i <= r; i++) if (d[(j * w + i) * 4 + 3] > 40) { sx += i; n++; }
  return [l * k, t * k, (r + 1) * k, (b + 1) * k, n ? sx / n * k : cv.width / 2];
}
async function nbShot(l) {
  const before = new Set(styleSourceCache.keys()); let body, wing = null, grow = 1;
  try {
    if (l.m && l.c === 'archer') { body = await composeMountedCanvas(l.d, l.h, l.m); grow = 1.22; }
    else if (l.m && RIDE_AT.mounts?.[l.m] && RIDE_AT[HERO_ART[l.c].art]?.[l.l]) {
      const art = HERO_ART[l.c].art, A = RIDE_AT.mounts[l.m], B = RIDE_AT[art][l.l]; body = document.createElement('canvas'); body.width = 1024; body.height = 936; grow = 1.22;
      for (const [src, cell] of [['male-mounts-' + A[0], A[1]], [art + '-riders-' + B[0], B[1]]]) { const im = await styleImage(artPath(src)); body.getContext('2d').drawImage(im, 1024 * (cell % 4), 936 * (cell >> 2), 1024, 936, 0, 0, 1024, 936); }
    } else if (l.c === 'archer') {
      ensureWardrobeCatalog(); const rest = WonderWardrobe.slots.filter(x => x !== 'wingsBack');
      body = await composeWardrobeCanvas(l.d, l.h, l.w, l.g, '.', rest); wing = await composeWardrobeCanvas(l.d, l.h, l.w, l.g, '.', ['wingsBack']);
    } else { const im = await styleImage(artPath(HERO_ART[l.c].art + '-look-' + l.l)); body = document.createElement('canvas'); body.width = im.naturalWidth; body.height = im.naturalHeight; body.getContext('2d').drawImage(im, 0, 0); grow = 1.06; }
  } finally { for (const k of [...styleSourceCache.keys()]) if (!before.has(k)) styleSourceCache.delete(k); }
  const b = nbBox(body), w = wing ? nbBox(wing) : b, L = Math.max(0, Math.min(b[0], w[0])), T = Math.max(0, Math.min(b[1], w[1])), R = Math.min(body.width, Math.max(b[2], w[2])), B = Math.min(body.height, Math.max(b[3], w[3])), k = Math.min(1, 500 / (b[3] - b[1]));
  const cut = cv => { const c = document.createElement('canvas'); c.width = Math.round((R - L) * k); c.height = Math.round((B - T) * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, L, T, R - L, B - T, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .9); };
  return { body: cut(body), wing: wing ? cut(wing) : '', ar: (R - L) / (B - T), tall: (B - T) / (b[3] - b[1]) * grow, foot: (b[4] - L) / (R - L), top: (b[1] - T) / (B - T), root: wing ? (w[1] + (w[3] - w[1]) * .55 - T) / (B - T) : .4 };
}
// Free places around her, measured from what is really on the screen: never on an icon, a caption, a button or her name; only a
// little behind her figure. Ground: far on the meadow, sized by the perspective of her own feet. Sky: small and high.
function nbPlace(hud, people) {
  const H = hud.getBoundingClientRect(), hero = hud.querySelector('.city-hero'); if (!hero || !H.width) return [];
  const rel = r => [r.left - H.left, r.top - H.top, r.right - H.left, r.bottom - H.top], ui = [];
  for (const e of hud.querySelectorAll('button,.city-wallet,.city-caption,.city-time,.fish-open,.city-id>*,.city-rush,.city-preview,.city-chat,.city-xppot,.city-dock,.city-quick,.city-dish,.wing-try')) { if (e.closest('.city-nb')) continue; const r = e.getBoundingClientRect(); if (r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden') { const q = rel(r); ui.push(e.closest('.city-id') ? [q[0] - 18, q[1] - 10, q[2] + 18, q[3] + 6] : q); } }
  const h = rel(hero.getBoundingClientRect()), hw = h[2] - h[0], hh = h[3] - h[1], ride = hero.classList.contains('riding'), body = hh * .92, feet = h[3] - hh * .02, eye = feet - body * .55;
  const part = (a, b, c, d) => [h[0] + hw * a, h[1] + hh * b, h[0] + hw * c, h[1] + hh * d];
  const mine = ride ? [part(.1, .05, .92, 1), part(.12, -.3, .72, .2)] : [part(.2, -.13, .78, .24), part(.28, .02, .64, 1), part(.55, .38, .94, .78)];
  const pets = [...hud.querySelectorAll('.city-pet')].map(e => rel(e.getBoundingClientRect())), done = [], area = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const lab = Math.max(11, Math.min(15, H.width * .018)) * 1.35;
  const small = H.width < 500, got = { sky: 0, ground: 0 };   // a phone shows one in the sky and one on the ground
  return people.map(p => {
    const kind = p.sky ? 'sky' : 'ground'; if (small && got[kind]) return null;
    const s = p.shot, rows = p.sky ? [.8, .7, .6].map(z => ({ z, ys: null })) : [.14, .2, .26, .32].map(d => ({ d })); let best = null;
    const test = (L, T, w, ht, score) => {
      const fig = [L + w * .1, T + ht * .03, L + w * .9, T + ht], cx = L + w * s.foot, name = Math.max(30, p.name.length * lab * .44 + (p.ai ? lab : 0)), tag = [cx - name / 2, T + ht * Math.min(s.top, .2) - lab, cx + name / 2, T + ht * Math.min(s.top, .2)];
      if (Math.min(fig[0], tag[0]) < 3 || Math.max(fig[2], tag[2]) > H.width - 3) return; for (const u of ui) if (area(fig, u) > 0 || area(tag, u) > 0) return;
      const size = (fig[2] - fig[0]) * (fig[3] - fig[1]), over = mine.reduce((n, m) => Math.max(n, area(fig, m) / size), 0), tagOver = mine.reduce((n, m) => Math.max(n, area(tag, m)), 0), pet = pets.reduce((n, m) => n + area(fig, m) / size, 0);
      if (over > (p.sky ? .1 : .3) || tagOver > 0 || pet > .4) return; for (const d of done) if (area(fig, d.fig) / size > .12 || area(tag, d.tag) > 0 || area(tag, d.fig) > 0 || area(fig, d.tag) > 0) return;
      const near = done.reduce((n, d) => Math.min(n, Math.hypot(d.cx - cx, d.fig[3] - fig[3]) / H.width), .6);
      score += -over * 1.6 - pet * .7 + near * .8; if (!best || score > best.score) best = { score, L, T, w, h: ht, fig, tag, cx };
    };
    for (const row of rows) {
      if (p.sky) { const bh = body * .42 * row.z, ht = bh * s.tall, w = ht * s.ar; for (let T = Math.max(20, h[1] - hh * .55); T + ht < feet - body * .42; T += H.height * .02) for (let L = 0; L + w < H.width; L += H.width * .025) test(L, T, w, ht, row.z * .9 - Math.abs(T + ht / 2 - (h[1] + hh * .1)) / H.height); }
      else { const y = feet - body * row.d, bh = body * (y - eye) / (feet - eye), ht = bh * s.tall, w = ht * s.ar; for (let L = 0; L + w < H.width; L += H.width * .015) test(L, y - ht, w, ht, bh / body); }
    }
    if (best) { done.push(best); got[kind]++; } return best;
  });
}
function nbFigure(p, spot, fresh) {
  const s = p.shot, st = `left:${spot.L.toFixed(1)}px;top:${spot.T.toFixed(1)}px;width:${spot.w.toFixed(1)}px;height:${spot.h.toFixed(1)}px;--fx:${(s.foot * 100).toFixed(1)}%;--wy:${(s.root * 100).toFixed(1)}%;--nt:${(Math.min(s.top, .2) * 100).toFixed(1)}%;--dl:-${(Neighbors.hash(p.id) % 50) / 10}s`;
  return `<button class="nb-one ${p.sky ? 'sky' : 'ground'}${fresh ? ' in' : ''}" data-nb="${p.id}" style="${st}" onclick="nbCard('${p.id}')" aria-label="${esc(p.name)}, ${p.ai ? 'AI adventurer' : 'player'}, level ${p.level}"><span class="nb-fig">${p.sky ? '<i class="nb-cloud"></i>' : ''}${s.wing ? `<img class="nb-wing" src="${s.wing}" alt="" draggable="false">` : ''}<img class="nb-body" src="${s.body}" alt="" draggable="false"></span><span class="nb-name">${esc(p.name)}${p.ai ? '<i>AI</i>' : ''}</span></button>`;
}
function nbDraw() {
  if (screen !== 'home') return; const hud = document.querySelector('#main .city-hud'); if (!hud?.querySelectorAll || !hud.offsetHeight) return;
  let box = hud.querySelector('.city-nb'); if (!box) { box = document.createElement('div'); box.className = 'city-nb'; hud.insertBefore(box, hud.firstChild); }
  const ready = nbNow.map(p => ({ ...p, shot: nbShots.get(nbLookKey(p.look)) })).filter(p => p.shot).sort((a, b) => a.sky - b.sky), hero = hud.querySelector('.city-hero'), keep = [hero, ...hud.querySelectorAll('.city-pet,.city-id')].filter(Boolean).map(e => [e, e.style.translate, e.style.scale, e.style.rotate]); for (const [e] of keep) e.style.translate = e.style.scale = e.style.rotate = 'none'; const spots = nbPlace(hud, ready); for (const [e, t, s, r] of keep) { e.style.translate = t; e.style.scale = s; e.style.rotate = r; } const html = ready.map((p, i) => spots[i] ? nbFigure(p, spots[i], !nbSeen.has(p.id)) : '').join('');
  if (box.dataset.k !== html.replace(/ in"/g, '"')) { box.innerHTML = html; box.dataset.k = html.replace(/ in"/g, '"'); }
  nbSeen.clear(); ready.forEach((p, i) => { if (spots[i]) nbSeen.add(p.id); });
}
// Called by home() after its own fits, again when a picture is ready, on resize and every 20 s while home is open.
async function nbHome() {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof Bots === 'undefined' || typeof PLACES === 'undefined') return;
  const hud = document.querySelector('#main .city-hud'); if (!hud?.querySelectorAll || !hud.offsetHeight) return;
  if (!nbTimer) nbTimer = setInterval(() => { if (screen === 'home' && !document.hidden) nbHome(); }, 20e3);
  if (!nbOn()) { nbNow = []; hud.querySelector('.city-nb')?.remove(); return; }
  nbNow = Neighbors.people(S, placeNow().id, PLACES, Date.now(), nbLive()); nbDraw(); nbNoticeSoon();
  if (nbBusy) return; nbBusy = true;
  try {
    await new Promise(r => setTimeout(r, nbShots.size ? 60 : 900));
    for (const p of [...nbNow]) { const k = nbLookKey(p.look); if (nbShots.has(k)) continue; if (screen !== 'home' || document.hidden) break; try { nbShots.set(k, await nbShot(p.look)); while (nbShots.size > 10) nbShots.delete(nbShots.keys().next().value); } catch { } nbDraw(); }
  } finally { nbBusy = false; }
  nbNoticeSoon();
}
// A bubble over a neighbour's head (never blocks a tap).
function nbSay(id, text, ms = 4200) {
  const el = document.querySelector(`.city-nb [data-nb="${id}"]`), hud = el?.closest('.city-hud'); if (!el) return false; hud.querySelectorAll('.nb-say').forEach(e => e.remove());
  const b = document.createElement('div'), H = hud.getBoundingClientRect(), r = el.querySelector('.nb-name').getBoundingClientRect(); b.className = 'nb-say'; b.textContent = text; hud.appendChild(b);
  const w = b.offsetWidth, L = Math.max(6, Math.min(H.width - w - 6, r.left - H.left + r.width / 2 - w / 2)); b.style.left = L + 'px'; b.style.top = Math.max(4, r.top - H.top - b.offsetHeight - 7) + 'px'; b.style.setProperty('--tip', (r.left - H.left + r.width / 2 - L) + 'px');
  el.classList.add('hop'); setTimeout(() => { b.classList.add('out'); el.classList.remove('hop'); setTimeout(() => b.remove(), 400); }, ms); return true;
}
function nbLookName(k) { const [t, id] = [k[0], k.slice(2)]; if (t === 'g') return fashionWings.find(w => w.id === id)?.name || 'wings'; if (t === 'm') return mounts.find(m => m.id === id)?.name || 'mount'; if (t === 'd') return fittingDresses.find(d => d[0] === id)?.[1] || 'outfit'; const [c, l] = id.split('-'); return HERO_ART[c]?.looks.find(x => x.id === l)?.name || 'outfit'; }
function nbRare(k) { const id = k.slice(2); return PREMIUM_LOOKS.has(id) || EDITION_LOOKS.has(id) || !!RITE_WINGS[id] || /^l:[a-z]+-sup/.test(k) || ['UR', 'MR', 'SP'].includes(mounts.find(m => m.id === id)?.rarity) || /^drake-/.test(id); }
let nbNoticeT = null;
function nbNoticeSoon() { clearTimeout(nbNoticeT); nbNoticeT = setTimeout(nbNotice, 1600); }
function nbNotice() {
  if (screen !== 'home' || document.hidden || document.querySelector('#modal')?.open || (typeof tutActive === 'function' && tutActive())) return;
  const who = [...document.querySelectorAll('.city-nb .nb-one')].map(e => e.dataset.nb); if (!who.length) return;
  const first = !S.nbr?.seen, k = Neighbors.news(S, Neighbors.mine(S)); if (first || k) save(); if (!k) return;
  const rare = nbRare(k), t = k[0] === 'l' ? 'd' : k[0], n = nbLookName(k), seed = Neighbors.hash(k), one = Neighbors.lines[t], big = Neighbors.lines.rare;
  nbSay(who[0], rare ? big[seed % 2].replace('{n}', n) : one[seed % one.length]);
  if (rare && who[1]) setTimeout(() => { if (screen === 'home') nbSay(who[1], big[2 + seed % 2]); }, 4700);
}
// The card of a neighbour: who, level, power, what they wear, and what can be done.
function nbPerson(id) { return nbNow.find(p => p.id === id) || null; }
function nbWears(l) {
  const out = []; if (l.t) out.push(['Limited Edition', l.t]); out.push(['Outfit', l.c === 'archer' ? nbLookName('d:' + l.d) : nbLookName('l:' + l.c + '-' + l.l)]);
  if (l.m) out.push(['Mount', nbLookName('m:' + l.m)]); else if (l.g) out.push(['Wings', /^w\d/.test(l.g) ? fashionWing(l.g).name : nbLookName('g:' + l.g)]); return out;
}
function nbCard(id) {
  const p = nbPerson(id); if (!p) return; const s = nbShots.get(nbLookKey(p.look)), fr = Neighbors.isFriend(S, id), no = Neighbors.flowerWhy(S, id), n = S.nbr?.h?.[id] || 0, cls = Heroes.classes.find?.(c => c.id === p.look.c)?.name || Heroes.classes[p.look.c]?.name || '';
  socialArtVars();
  popup(`<div class="nb-card"><div class="nb-pic">${s ? `${s.wing ? `<img src="${s.wing}" alt="">` : ''}<img src="${s.body}" alt="">` : ''}</div><h2>${esc(p.name)} <small>${p.ai ? 'AI' : 'Player'}</small></h2><p class="nb-lv">Lv. ${p.level}${cls ? ' · ' + esc(cls) : ''}</p><p class="nb-lv pw">⚔&#xFE0E; ${fmt(p.power)}</p>
   <ul class="nb-wear">${nbWears(p.look).map(([a, b]) => `<li><span>${a}</span><b>${esc(b)}</b></li>`).join('')}</ul>
   <div class="nb-acts">${p.ai ? `<button class="den-gold" ${no ? 'disabled' : ''} onclick="nbFlower('${id}')">${denPlain}${socIcon(0)}<span>${no || 'Give a flower'}${n ? ` · ${n}` : ''}</span></button><button onclick="nbFriend('${id}')">${denPlain}${socIcon(7)}<span>${fr ? 'Friends ✓' : 'Add friend'}</span></button>` : ''}<button class="nb-block" onclick="nbBlock('${id}')">${denPlain}<span>Block</span></button></div></div>`);
}
function nbFlower(id) { const p = nbPerson(id); if (!p || !Neighbors.flower(S, id)) return; if (typeof trailTick === 'function') trailTick('flower'); save(); $('#modal').close(); nbSay(id, Neighbors.pick(Neighbors.thanks, id + Date.now())); }
function nbFriend(id) { const p = nbPerson(id); if (!p) return; if (Neighbors.isFriend(S, id)) Neighbors.unfriend(S, id); else if (!Neighbors.befriend(S, id, p.name)) { toast('Your friends list is full'); return; } save(); nbCard(id); }
function nbBlock(id) { const p = nbPerson(id); if (!p) return; Neighbors.block(S, id, p.name); save(); $('#modal').close(); toast(p.name + ' is blocked. Undo it in Friends · Blacklist.'); nbHome(); }
// Neighbours she befriended or blocked, as rows of the Friends page (gear-ui.js citySocial).
function nbFriendRows(tab) {
  const list = tab === 'Blacklist' ? S.nbr?.b : tab === 'Friends' ? S.nbr?.f : null; if (!list?.length) return '';
  const rows = Bots.rows(S);
  return list.map(([id, name]) => { const x = rows.find(r => r.b.id === id), black = tab === 'Blacklist', look = x && Neighbors.botLook(S, x.b, x.v.level), face = look ? `<img class="nb-face${look.l ? '' : ' hair'}" src="${artPath(look.l ? HERO_ART[look.c].art + '-face-' + look.l : 'fit-icon-hair-' + look.h)}" alt="">` : portrait('guest'), at = nbNow.some(p => p.id === id) ? 'Near you now' : '';
    return `<div class="soc-card nb-row">${face}<div><b>${esc(name)} <small>${/^bot/.test(id) ? 'AI' : 'Player'}</small>${at && !black ? ` <em>${at}</em>` : ''}</b><span>${x ? 'Lv. ' + x.v.level : ''}${S.nbr.h?.[id] ? ' · flowers ' + S.nbr.h[id] : ''}</span></div>${black ? `<button class="den-gold" onclick="nbUnblock('${id}')">${denPlain}Remove</button>` : `<button class="soc-round" aria-label="Give a flower" ${Neighbors.flowerWhy(S, id) ? 'disabled' : ''} onclick="nbRowFlower('${id}')">${denPlain}${socIcon(0)}</button><button class="soc-round soc-more" aria-label="Remove friend" onclick="Neighbors.unfriend(S,'${id}');save();citySocial()">${denPlain}✕</button>`}</div>`; }).join('');
}
function nbRowFlower(id) { if (Neighbors.flower(S, id)) { if (typeof trailTick === 'function') trailTick('flower'); save(); citySocial(); } }
function nbUnblock(id) { Neighbors.block(S, id, '', false); save(); citySocial(); }
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') { let t = null; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (screen === 'home') nbDraw(); }, 200); }); }
