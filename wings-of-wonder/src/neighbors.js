'use strict';
// Neighbors on the home screen (2026-12-24, user: "if other heroes are near, are they seen, and can they see you? ... he won the
// wings: that is not only for himself but to show off, so that somebody sees it too"). Up to four other players who are in the
// same place of the World Map stand on small floating islands BEHIND her hero (drawn by src/live.js), name above the
// head. LIVE players of the game server come first (online.js), the server's AI adventurers (bots.js, always labelled AI) fill
// the free spots, so a full and an empty server look equally alive. A tap opens a small card; new wings / outfits / mounts of
// hers are noticed once. Settings -> Basic "Other players" hides them all. Rules `Neighbors` (pure), UI below NEIGHBORS_UI.
const Neighbors = {
  spots: 4,                 // each on a floating island of the place (2026-12-25, user: "she stands on a pedestal, the others just hang in the clouds")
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
  flowerWhy(s, id, now = Date.now()) { const t = this.flowersToday(s, now); return t.includes(id) ? 'Sent today' : t.length >= this.flowersDay ? 'No candies left today' : ''; },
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
    const L = dyedLook(); return Object.assign(out, { c: 'archer', d: L.dress, h: L.hair, w: s.atelier?.weapon || ((s.reinaFashion?.equipped & 4) ? 12 : 13), g: s.reinaFashion?.wingSkin || fashionWing(null)?.id || '' });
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
    const out = [];
    for (const p of live) if (!this.isBlocked(s, p.id) && out.length < this.spots) { p.sky = this.sky(p.look); out.push(p); }
    let rows = Bots.rows(s, now).filter(x => !x.v.gone && !this.isBlocked(s, x.b.id) && x.b.name.toLowerCase() !== String(s.name || '').trim().toLowerCase()); const P = places.find(x => x.id === place) || places[0];
    const reach = rows.filter(x => x.v.level >= P.lv); if (reach.length >= this.spots) rows = reach;   // nobody stands in a place they cannot enter yet (while enough can)
    const here = rows.filter(x => this.placeOf(s, x.b, x.v.level, now, places) === place), rest = rows.filter(x => !here.includes(x)).sort((a, b) => this.hash(place + a.b.id) - this.hash(place + b.b.id));
    const mk = x => { const look = this.botLook(s, x.b, x.v.level, now); return { id: x.b.id, name: x.b.name, sex: x.b.sex, ai: true, level: x.v.level, power: x.v.power, look, sky: this.sky(look) }; };
    // whoever has wings or a flying mount first (`sky`)
    const pool = [...here, ...rest].map(mk), list = [...pool.filter(p => p.sky), ...pool.filter(p => !p.sky)].slice(0, Math.max(14, this.spots * 3)).sort((a, b) => this.hash(a.id + place) - this.hash(b.id + place)), total = this.spots - out.length;
    const dup = p => out.some(o => o.id === p.id || (o.look.l && o.look.c === p.look.c && o.look.l === p.look.l) || (o.look.d && o.look.d === p.look.d) || (o.look.g && !o.look.m && o.look.g === p.look.g) || (o.look.m && o.look.m === p.look.m));
    for (let i = 0; i < total && list.length; i++) { const part = list.filter((_, j) => j % total === i), from = part.length ? part : list, at = Math.floor(now / this.slotMs + i * .37); for (let j = 0; j < from.length + list.length; j++) { const p = j < from.length ? from[(at + j) % from.length] : list[j - from.length]; if (!dup(p)) { out.push(p); break; } } }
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
  thanks: ['Thank you!', 'How sweet of you!', 'A Star Candy! Thanks!']
};
if (typeof globalThis !== 'undefined') globalThis.Neighbors = Neighbors;

// ================================================================================================ NEIGHBORS_UI
const nbShots = new Map();
let nbTimer = null, nbNow = [], nbBusy = false, nbLast = '';
function nbOn() { try { return WowSettings.get().others !== 0; } catch { return true; } }
function nbLive() { return [];   // live players are on the platform now (place.js), AI adventurers in the sky
}
function nbLiveOld() {
  if (typeof Online === 'undefined' || !Online.on) return []; const here = placeNow().id;
  return onlineMates().filter(m => m.online && m.pl === here).map(m => ({ id: m.id, name: m.name, ai: false, level: m.level, power: m.power, look: Neighbors.clean(m.ap) })).filter(m => m.look);
}
// The scene needs the picture of somebody's look: made with the next round, soon.
const nbNeed = new Map(); let nbNeedT = 0;
function nbWant(l) { if (l) nbNeed.set(nbLookKey(l), l); if (nbNeedT || nbBusy) return; nbNeedT = setTimeout(() => { nbNeedT = 0; nbHome(); }, 400); }
function nbLookKey(l) { return [l.c, l.d, l.h, l.w, l.g, l.l, l.m].map(x => x ?? '').join('|'); }
// One small picture per look (at most ~560 px high): the figure, and the wings apart so they can beat. Pictures that were loaded only
// for this are let go again: home must stay light on the iPad.
function nbBox(cv) {
  const k = 6, w = Math.max(1, Math.round(cv.width / k)), h = Math.max(1, Math.round(cv.height / k)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let l = w, t = h, r = -1, b = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 40) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; if (j > b) b = j; }
  if (r < 0) return [0, 0, cv.width, cv.height, .5];
  // where the figure stands: the middle between its outermost feet (an average leans to the side with the bigger paw or the hem)
  let fl = w, fr = -1; for (let j = Math.max(t, b - Math.ceil((b - t) * .07)); j <= b; j++) for (let i = l; i <= r; i++) if (d[(j * w + i) * 4 + 3] > 90) { if (i < fl) fl = i; if (i > fr) fr = i; }
  return [l * k, t * k, (r + 1) * k, (b + 1) * k, fr < 0 ? cv.width / 2 : (fl + fr + 1) / 2 * k];
}
async function nbShot(l) {
  const before = new Set(styleSourceCache.keys()), gallop = l.m && MOVE_STEEDS[l.m], runs = !l.m && l.c === 'archer' && MOVE_LOOKS[l.d + '/' + l.h]; let body, wing = null, grow = 1, rider = null, held = null, fig = null;
  try {
    if (l.m && l.c === 'archer') { body = await composeMountedCanvas(l.d, l.h, l.m); grow = 1.22; if (gallop) { rider = await scRider(l.d, l.h); fig = scFigure(body, 1024, 980, true); } }
    else if (l.m && RIDE_AT.mounts?.[l.m] && RIDE_AT[HERO_ART[l.c].art]?.[l.l]) {
      const art = HERO_ART[l.c].art, A = RIDE_AT.mounts[l.m], B = RIDE_AT[art][l.l]; body = document.createElement('canvas'); body.width = 1024; body.height = 980; grow = 1.22; if (gallop) { rider = document.createElement('canvas'); rider.width = 1024; rider.height = 980; }
      for (const [src, cell] of [['male-mounts-' + A[0], A[1]], [art + '-riders-' + B[0], B[1]]]) { const im = await styleImage(artPath(src)); body.getContext('2d').drawImage(im, 1024 * (cell % 4), 936 * (cell >> 2), 1024, 936, 0, 44, 1024, 936); if (rider && src.includes('riders')) rider.getContext('2d').drawImage(im, 1024 * (cell % 4), 936 * (cell >> 2), 1024, 936, 0, 44, 1024, 936); } if (gallop) fig = scFigure(body, 1024, 980, true);
    } else if (l.c === 'archer') {
      ensureWardrobeCatalog(); const rest = WonderWardrobe.slots.filter(x => x !== 'wingsBack');
      body = await composeWardrobeCanvas(l.d, l.h, l.w, l.g, '.', rest); wing = await composeWardrobeCanvas(l.d, l.h, l.w, l.g, '.', ['wingsBack']);
      if (runs) { const w = body.width, h = body.height, core = await composeWardrobeCanvas(l.d, l.h, l.w, l.g, '.', rest.filter(x => !/^weapon|^cloak|^back|^tail/.test(x))), bow = await composeWardrobeCanvas(l.d, l.h, l.w, l.g, '.', ['weapon']), f = scFigure(core, w, h); held = { src: scShrink(bow, w, h, .5).toDataURL('image/webp', .9), fig: f, w, h, glow: scHex2(bowGlow(bow).glowColor), grip: [((w / 2 - 500) / 2 + 396) / (h / 2) - f[0], ((h / 2 - 800) + 377) / (h / 2) - f[1]].map(v => v / f[2]) }; }
    } else { const im = await styleImage(artPath(HERO_ART[l.c].art + '-look-' + l.l)); body = document.createElement('canvas'); body.width = im.naturalWidth; body.height = im.naturalHeight; body.getContext('2d').drawImage(im, 0, 0); grow = 1.06; }
  } finally { for (const k of [...styleSourceCache.keys()]) if (!before.has(k)) styleSourceCache.delete(k); }
  const b = nbBox(body), w = wing ? nbBox(wing) : b, L = Math.max(0, Math.min(b[0], w[0])), T = Math.max(0, Math.min(b[1], w[1])), R = Math.min(body.width, Math.max(b[2], w[2])), B = Math.min(body.height, Math.max(b[3], w[3])), k = Math.min(1, 500 / (b[3] - b[1]));
  const cut = cv => { const c = document.createElement('canvas'); c.width = Math.round((R - L) * k); c.height = Math.round((B - T) * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, L, T, R - L, B - T, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .9); };
  return { grow, fig, held, rider: rider ? scShrink(rider, 1024, 980, .6).toDataURL('image/webp', .9) : '', body: cut(body), wing: wing ? cut(wing) : '', ar: (R - L) / (B - T), tall: (B - T) / (b[3] - b[1]) * grow, foot: (b[4] - L) / (R - L), top: (b[1] - T) / (B - T), root: wing ? (w[1] + (w[3] - w[1]) * .55 - T) / (B - T) : .4 };
}
// Called by home() after its own fits, again when a picture is ready, on resize and every 20 s while home is open.
async function nbHome() {
  if (typeof sceneOn !== 'function' || !sceneOn() || typeof Bots === 'undefined' || typeof PLACES === 'undefined') return;
  const hud = document.querySelector('#main .city-hud'); if (!hud?.querySelectorAll || !hud.offsetHeight) return;
  if (!nbTimer) nbTimer = setInterval(() => { if (screen === 'home' && !document.hidden) nbHome(); }, 20e3);
  if (!nbOn()) { nbNow = []; return; }
  const crowd = [...nbNeed.values()]; nbNeed.clear(); nbNow = Neighbors.people(S, placeNow().id, PLACES, Date.now(), nbLive()); nbNoticeSoon();
  if (nbBusy) return; nbBusy = true;
  try {
    await new Promise(r => setTimeout(r, nbShots.size ? 60 : 900));
    for (const p of [...crowd.map(look => ({ look })), ...nbNow]) { const k = nbLookKey(p.look); if (nbShots.has(k)) continue; if (screen !== 'home' || document.hidden) break; try { nbShots.set(k, await nbShot(p.look)); while (nbShots.size > 12) nbShots.delete(nbShots.keys().next().value); } catch { } }
  } finally { nbBusy = false; if (nbNeed.size) nbWant(); }
  nbNoticeSoon();
}
// A bubble over a neighbour's head (never blocks a tap).
function nbSay(id, text, ms = 4200) { return sceneSay(id, text, ms); }
function nbLookName(k) { const [t, id] = [k[0], k.slice(2)]; if (t === 'g') return fashionWings.find(w => w.id === id)?.name || 'wings'; if (t === 'm') return mounts.find(m => m.id === id)?.name || 'mount'; if (t === 'd') { const [g, y] = Dyes.split(id); return (fittingDresses.find(d => d[0] === g)?.[1] || 'outfit') + (Dyes.list[y] ? ' in ' + Dyes.list[y].name : ''); } const [c, l] = id.split('-'); return HERO_ART[c]?.looks.find(x => x.id === l)?.name || 'outfit'; }
function nbRare(k) { const id = k.slice(2); return PREMIUM_LOOKS.has(id) || EDITION_LOOKS.has(id) || !!RITE_WINGS[id] || /^l:[a-z]+-sup/.test(k) || ['UR', 'MR', 'SP'].includes(mounts.find(m => m.id === id)?.rarity) || /^drake-/.test(id); }
let nbNoticeT = null;
function nbNoticeSoon() { clearTimeout(nbNoticeT); nbNoticeT = setTimeout(nbNotice, 1600); }
function nbNotice() {
  if (screen !== 'home' || document.hidden || document.querySelector('#modal')?.open || (typeof tutActive === 'function' && tutActive())) return;
  const who = [...sc.flyers].filter(([id, f]) => f.a > .9 && nbNow.some(p => p.id === id)).sort((a, b) => a[1].i - b[1].i).map(([id]) => id); if (!who.length) return;
  const first = !S.nbr?.seen, k = Neighbors.news(S, Neighbors.mine(S)); if (first || k) save(); if (!k) return;
  const rare = nbRare(k), t = k[0] === 'l' ? 'd' : k[0], n = nbLookName(k), seed = Neighbors.hash(k), one = Neighbors.lines[t], big = Neighbors.lines.rare;
  nbSay(who[0], rare ? big[seed % 2].replace('{n}', n) : one[seed % one.length]);
  if (rare && who[1]) setTimeout(() => { if (screen === 'home') nbSay(who[1], big[2 + seed % 2]); }, 4700);
}
// The card of a neighbour: who, level, power, what they wear, and what can be done.
function nbPerson(id) { return nbNow.find(p => p.id === id) || tgPerson(id); }
function nbWears(l) {
  const out = []; if (l.t) out.push(['Limited Edition', l.t]); out.push(['Outfit', l.c === 'archer' ? nbLookName('d:' + l.d) : nbLookName('l:' + l.c + '-' + l.l)]);
  if (l.m) out.push(['Mount', nbLookName('m:' + l.m)]); else if (l.g) out.push(['Wings', /^w\d/.test(l.g) ? fashionWing(l.g).name : nbLookName('g:' + l.g)]); return out;
}
function nbCard(id) {
  const p = nbPerson(id); if (!p) return; const s = nbShots.get(nbLookKey(p.look)), fr = Neighbors.isFriend(S, id), no = Neighbors.flowerWhy(S, id), n = S.nbr?.h?.[id] || 0, cls = Heroes.classes.find?.(c => c.id === p.look.c)?.name || Heroes.classes[p.look.c]?.name || '';
  socialArtVars();
  popup(`<div class="nb-card"><div class="nb-pic">${s ? `${s.wing ? `<img src="${s.wing}" alt="">` : ''}<img src="${s.body}" alt="">` : ''}</div><h2>${esc(p.name)} <small>${p.ai ? 'AI' : p.mine ? 'Your hero' : 'Player'}</small></h2>${p.ai ? '' : `<p class="nb-now">${p.from === 'own' ? 'Nobody plays now · strolls alone' : p.mine ? 'Plays now on your other device' : 'Plays now'}</p>`}<p class="nb-lv">Lv. ${p.level}${cls ? ' · ' + esc(cls) : ''}</p><p class="nb-lv pw">⚔&#xFE0E; ${fmt(p.power)}</p>
   <ul class="nb-wear">${nbWears(p.look).map(([a, b]) => `<li><span>${a}</span><b>${esc(b)}</b></li>`).join('')}</ul>
   <div class="nb-acts">${p.ai ? `<button class="den-gold" ${no ? 'disabled' : ''} onclick="nbFlower('${id}')">${denPlain}${socIcon(0)}<span>${no || 'Give a candy'}${n ? ` · ${n}` : ''}</span></button><button onclick="nbFriend('${id}')">${denPlain}${socIcon(7)}<span>${fr ? 'Friends ✓' : 'Add friend'}</span></button>` : p.from === 'own' ? `<button class="den-gold" onclick="tgPlay(${p.slot})">${denPlain}<span>Play as ${esc(p.name)}</span></button>` : `<div class="nb-words">${Together.words.map((w, i) => `<button onclick="tgSay(${i})">${denPlain}${w}</button>`).join('')}</div>`}${p.mine ? '' : `<button class="nb-block" onclick="nbBlock('${id}')">${denPlain}<span>Block</span></button>`}</div></div>`);
}
function nbFlower(id) { const p = nbPerson(id); if (!p || !Neighbors.flower(S, id)) return; if (typeof trailTick === 'function') trailTick('flower'); save(); $('#modal').close(); nbSay(id, Neighbors.pick(Neighbors.thanks, id + Date.now())); }
function nbFriend(id) { const p = nbPerson(id); if (!p) return; if (Neighbors.isFriend(S, id)) Neighbors.unfriend(S, id); else if (!Neighbors.befriend(S, id, p.name)) { toast('Your friends list is full'); return; } save(); nbCard(id); }
function nbBlock(id) { const p = nbPerson(id); if (!p) return; Neighbors.block(S, p.who || id, p.name); if (p.from) tg.peers.delete(id); save(); $('#modal').close(); toast(p.name + ' is blocked. Undo it in Friends · Blacklist.'); nbHome(); }
// Neighbours she befriended or blocked, as rows of the Friends page (gear-ui.js citySocial).
function nbFriendRows(tab) {
  const list = tab === 'Blacklist' ? S.nbr?.b : tab === 'Friends' ? S.nbr?.f : null; if (!list?.length) return '';
  const rows = Bots.rows(S);
  return list.map(([id, name]) => { const x = rows.find(r => r.b.id === id), black = tab === 'Blacklist', look = x && Neighbors.botLook(S, x.b, x.v.level), face = look ? `<img class="nb-face${look.l ? '' : ' hair'}" src="${artPath(look.l ? HERO_ART[look.c].art + '-face-' + look.l : 'fit-icon-hair-' + look.h)}" alt="">` : portrait('guest'), at = nbNow.some(p => p.id === id) ? 'Near you now' : '';
    return `<div class="soc-card nb-row">${face}<div><b>${esc(name)} <small>${/^bot/.test(id) ? 'AI' : 'Player'}</small>${at && !black ? ` <em>${at}</em>` : ''}</b><span>${x ? 'Lv. ' + x.v.level : ''}${S.nbr.h?.[id] ? ' · candies ' + S.nbr.h[id] : ''}</span></div>${black ? `<button class="den-gold" onclick="nbUnblock('${id}')">${denPlain}Remove</button>` : `<button class="soc-round" aria-label="Give a Star Candy" ${Neighbors.flowerWhy(S, id) ? 'disabled' : ''} onclick="nbRowFlower('${id}')">${denPlain}${socIcon(0)}</button><button class="soc-round soc-more" aria-label="Remove friend" onclick="Neighbors.unfriend(S,'${id}');save();citySocial()">${denPlain}✕</button>`}</div>`; }).join('');
}
function nbRowFlower(id) { if (Neighbors.flower(S, id)) { if (typeof trailTick === 'function') trailTick('flower'); save(); citySocial(); } }
function nbUnblock(id) { Neighbors.block(S, id, '', false); save(); citySocial(); }
