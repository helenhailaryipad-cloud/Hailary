'use strict';
// Moonwater Lake (2026-12-27, worked out with the user step by step): one rule for every fish, a use for every catch, no buying of endless casts.
// - Ten casts a UTC day, up to `most` wait for her (a missed day is not lost). Worms: two bundles of five a day, for gold or prisms, then the button is gone.
// - Every catch is one of the 100 fish; now and then a second one hangs on the hook too: a guest of this month (MoonwaterFish.guests, five new ones a month).
// - `grow` of a kind = it swims bigger in the aquarium, `gold` = golden. Every catch also lies in the basket: food for the aquarium (`feed` fish = as good as one
//   caught, so a guest caught once can be raised all year) or something for the kitchen (Garden.goods.fish).
// - The Fishing Cup: the heaviest fish of the first ten casts of the day against four AI anglers with ten casts each; the prize is paid at the next visit, and
//   whoever fished gets one too.
// Optional save `S.lake {d day, b casts, w bundles bought today, wc worm casts, k basket, f{fish: fed}, c cup of the day {d, n, kg}, p prize {place, kg, pearls, prisms}}`.
// Rules first, UI below LAKE_UI. Placeholders.
const Lake = {
  casts: 10, most: 20, bundle: 5, worms: [{ gold: 10000, prisms: 5 }, { gold: 20000, prisms: 10 }],
  guestOdds: .2, grow: 5, gold: 10, feed: 10, start: 30, early: Date.UTC(2026, 11, 27),   // January 2027 swims in a few days early: the first guests of all
  anglers: ['Nyra', 'Kael', 'Pip', 'Vesper'], first: { pearls: 1500, prisms: 30 }, all: { pearls: 500, prisms: 0 },
  F() { return globalThis.MoonwaterFish; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  blank(s, now) { return { d: this.day(now), b: this.casts, w: 0, wc: 0, k: Math.min(this.start, Object.values(s.fishCards || {}).reduce((a, r) => a + r.count, 0)), f: {} }; },
  // what the state is right now, without writing anything (marks, lists)
  look(s, now = Date.now()) { const v = s.lake || this.blank(s, now), n = this.day(now) - v.d; return n > 0 ? { ...v, d: v.d + n, b: Math.min(this.most, v.b + n * this.casts), w: 0 } : v; },
  state(s, now = Date.now()) { const v = s.lake ??= this.blank(s, now); if (this.day(now) > v.d) Object.assign(v, this.look(s, now)); this.settle(v, now); return v; },
  left(s, now = Date.now()) { const v = this.look(s, now); return v.b + v.wc; },
  // --- worms
  offer(s, now = Date.now()) { return this.worms[this.look(s, now).w] || null; },
  buy(s, cur, now = Date.now()) { const v = this.state(s, now), o = this.worms[v.w], key = cur === 'prisms' ? 'scales' : 'gold'; if (!o || !((s[key] || 0) >= o[cur])) return false; s[key] -= o[cur]; v.w++; v.wc += this.bundle; return true; },
  // --- guests of the month
  month(now = Date.now()) { return now >= this.early && now < Date.UTC(2027, 0, 1) ? 1 : new Date(now).getUTCMonth() + 1; },
  guests(now = Date.now()) { const m = this.month(now); return this.F().guests.filter(f => f.month === m); },
  until(now = Date.now()) { const d = new Date(now >= this.early && now < Date.UTC(2027, 0, 1) ? Date.UTC(2027, 0, 1) : now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); },
  had(s, m) { return this.F().guests.some(f => f.month === m && s.fishCards?.[f.id]); },
  // --- a cast and a catch
  cast(s, now = Date.now()) { const v = this.state(s, now); if (v.b > 0) v.b--; else if (v.wc > 0) v.wc--; else return false; if (v.c?.d !== this.day(now)) v.c = { d: this.day(now), n: 0, kg: 0 }; v.c.n = Math.min(1e6, v.c.n + 1); return true; },
  weight(f, r) { return +(f.min + (f.max - f.min) * r).toFixed(2); },
  catch(s, mul = 1, now = Date.now(), rng = Math.random) {
    const v = this.state(s, now), F = this.F(), sp = F.species, land = f => { const kg = this.weight(f, rng()), before = this.size(s, f.id), old = F.recordCatch(s.fishCards ??= {}, f.id, kg); v.k = Math.min(1e6, v.k + 1); return { id: f.id, kg, count: old.count + 1, best: old.kg, before, size: this.size(s, f.id) }; };
    const out = { fish: land(sp[Math.floor(rng() ** (1.7 / mul) * sp.length)]) }, g = this.guests(now); if (g.length && rng() < this.guestOdds) out.guest = land(g[Math.floor(rng() * g.length)]);
    if (v.c && v.c.d === this.day(now) && v.c.n <= this.casts) v.c.kg = Math.max(v.c.kg, out.fish.kg); return out;
  },
  // --- growing: caught + fed, up to golden
  size(s, id) { return Math.min(this.gold, (s.fishCards?.[id]?.count || 0) + (s.lake?.f?.[id] || 0)); },
  stage(s, id) { const n = this.size(s, id); return n >= this.gold ? 2 : n >= this.grow ? 1 : 0; },
  basket(s) { return this.look(s).k; },
  canFeed(s, id) { const n = this.size(s, id); return !!s.fishCards?.[id] && n < this.gold && this.basket(s) >= this.feed; },
  feedFish(s, id, now = Date.now()) { const v = this.state(s, now); if (!this.canFeed(s, id)) return 0; v.k -= this.feed; v.f[id] = (v.f[id] || 0) + 1; return this.size(s, id); },
  // --- the cup
  rivals(d) {
    let n = this.hash('cup' + d); const r = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }, sp = this.F().species;
    return this.anglers.map(name => ({ name, catches: Array.from({ length: this.casts }, (_, i) => { const f = sp[Math.floor(r() ** 1.7 * sp.length)]; return { at: Math.round((7 + (i + r()) * 1.5) * 3600), kg: this.weight(f, r()), species: f.name }; }) }));
  },
  board(s, now = Date.now()) {
    const d = this.day(now), sec = now / 1000 % 86400, v = this.look(s, now), rows = this.rivals(d).map(x => ({ name: x.name, kg: x.catches.reduce((a, c) => c.at <= sec ? Math.max(a, c.kg) : a, 0) })); rows.push({ name: '', me: 1, kg: v.c?.d === d ? v.c.kg : 0 });
    return rows.sort((a, b) => b.kg - a.kg || (b.me || 0) - (a.me || 0));
  },
  settle(v, now) {
    const c = v.c; if (!c || c.d >= this.day(now)) return; delete v.c; if (!(c.kg > 0)) return;
    const place = 1 + this.rivals(c.d).filter(x => x.catches.some(q => q.kg > c.kg)).length, g = place === 1 ? this.first : this.all, p = v.p; v.p = { place: Math.min(place, p?.place || 9), kg: Math.max(c.kg, p?.kg || 0), pearls: (p?.pearls || 0) + g.pearls, prisms: (p?.prisms || 0) + g.prisms };
  },
  prize(s, now = Date.now()) { const v = s.lake; return !!v && (!!v.p || !!v.c && v.c.d < this.day(now) && v.c.kg > 0); },
  take(s, now = Date.now()) { const v = this.state(s, now), p = v.p; if (!p) return null; delete v.p; s.pearls = (s.pearls || 0) + p.pearls; s.scales = (s.scales || 0) + p.prisms; return p; },
  // the old tackle box (worms and fish feed for a little gold) is bought back
  refund(s) { const t = s.fishTackle; if (!t) return; s.gold = (s.gold || 0) + (t.worms | 0) * 200 + (t.feed | 0) * 100; delete s.fishTackle; },
  valid(v) {
    if (v === undefined) return true; const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b, num = n => Number.isFinite(n) && n >= 0 && n <= 1e6, F = this.F();
    return !!v && typeof v === 'object' && int(v.d, 0, 1e6) && int(v.b, 0, this.most) && int(v.w, 0, this.worms.length) && int(v.wc, 0, 1e6) && int(v.k, 0, 1e6) && !!v.f && typeof v.f === 'object' && !Array.isArray(v.f) && Object.entries(v.f).every(([id, n]) => F.byId.has(id) && int(n, 1, this.gold)) &&
      (v.c === undefined || !!v.c && int(v.c.d, 0, 1e6) && int(v.c.n, 0, 1e6) && num(v.c.kg)) && (v.p === undefined || !!v.p && int(v.p.place, 1, 9) && num(v.p.kg) && int(v.p.pearls, 0, 1e7) && int(v.p.prisms, 0, 1e6));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Lake = Lake;

// LAKE_UI ------------------------------------------------------------------------------------------------------------
// The lake itself is fishing.html (a page of its own inside the game); it reads Lake and calls these.
const LK_MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function LK_MONTHS_OF(m) { return LK_MONTHS[m]; }   // for the lake's own page
function lakeOpen() { go('fishing'); }
function lakeAqua(id) { const i = Museum.open(S).findIndex(t => Museum.tankFish(t.id).some(f => f.id === id)); if (i >= 0) mzPage.fish = i; museumOpen('fishing', 'fish'); }   // to the tank where this fish swims
function lakeKitchen() { gardenTab = 'cook'; go('garden'); }
function lakePrize() {
  if (screen !== 'fishing' || !Lake.prize(S)) return; const p = Lake.take(S); if (!p) return; save(); wallet?.(); const tile = (ic, n, t) => n ? `<span class="bag-gain" style="--rarity:#ffcf5a">${ic}<b>+${fmt(n)}</b><small>${t}</small></span>` : ''; bagArtVars?.();
  resultShow({ win: p.place === 1, title: p.place === 1 ? 'Heaviest fish!' : 'Good fishing!', kicker: 'Fishing Cup', stars: null, body: `<p><img class="lk-cup" src="${artPath('lake-cup')}" alt=""></p><p>${p.place === 1 ? 'First place' : 'Place ' + p.place}: ${p.kg} kg</p><div class="bag-gains">${tile(uiIcon('pearl'), p.pearls, 'Moon Pearls')}${tile(uiIcon('prism'), p.prisms, 'Prisms')}</div>`, buttons: [['Collect', 'gold', '']] });
}
function lakeRules() { const g = Lake.guests(); howPop('Moonwater Lake', [[howPic('cover-fishing'), `${Lake.casts} casts a day`, `Skip a day and they wait, up to ${Lake.most}.`], [`<i class="mz-cut" style="${mzFishStyle(g[0]?.id || 'jade-carp')}"></i>`, 'Guests of the month', g.length ? `Five fish that swim here only in ${LK_MONTHS[Lake.month()]}.` : 'New fish visit the lake.'], [`<i class="mz-cut" style="${mzFishStyle('jade-carp', 1)}"></i>`, `${Lake.grow} grow, ${Lake.gold} turn golden`, 'Look at them in your aquarium.'], [howPic('lake-basket'), 'Your basket', 'Cook your catch or feed the aquarium.']], 'The Cup counts the first ten casts of the day.'); }
