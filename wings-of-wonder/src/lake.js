'use strict';
// Moonwater Lake (2026-12-27, worked out with the user step by step): one rule for every fish, a use for every catch, no buying of endless casts.
// - Ten casts a UTC day, up to `most` wait for her (a missed day is not lost). Nobody can buy more, for gold or for money, and nobody competes: no ranking, no prize
//   (user the same day: "10 casts, that is all, no more and no less"; "the heaviest fish is pure chance, today you, tomorrow another"; "prisms are never given for a ranking").
// - Every catch is one of the 100 fish; now and then a second one hangs on the hook too: a guest of this month (MoonwaterFish.guests, five new ones a month).
// - `grow` of a kind = it swims bigger in the aquarium, `gold` = golden. Every catch also lies in the basket: food for the aquarium (`feed` fish = as good as one
//   caught, so a guest caught once can be raised all year) or something for the kitchen, the Order Board and the barn's sale (Garden.goods.fish).
// Optional save `S.lake {d day, b casts, k basket, f{fish: fed}}`.
// Rules first, UI below LAKE_UI. Placeholders.
const Lake = {
  casts: 10, most: 20,
  guestOdds: .2, grow: 5, gold: 10, feed: 10, start: 30, early: Date.UTC(2026, 11, 27),   // January 2027 swims in a few days early: the first guests of all
  anglers: ['Nyra', 'Kael', 'Pip'],   // they fish on the far shore, for company
  F() { return globalThis.MoonwaterFish; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  blank(s, now) { return { d: this.day(now), b: this.casts, k: Math.min(this.start, Object.values(s.fishCards || {}).reduce((a, r) => a + r.count, 0)), f: {} }; },
  // what the state is right now, without writing anything (marks, lists)
  look(s, now = Date.now()) { const v = s.lake || this.blank(s, now), n = this.day(now) - v.d; return n > 0 ? { ...v, d: v.d + n, b: Math.min(this.most, v.b + n * this.casts) } : v; },
  state(s, now = Date.now()) { const v = s.lake ??= this.blank(s, now); if (this.day(now) > v.d) Object.assign(v, this.look(s, now)); return v; },
  left(s, now = Date.now()) { return this.look(s, now).b; },
  // --- guests of the month
  month(now = Date.now()) { return now >= this.early && now < Date.UTC(2027, 0, 1) ? 1 : new Date(now).getUTCMonth() + 1; },
  guests(now = Date.now()) { const m = this.month(now); return this.F().guests.filter(f => f.month === m); },
  until(now = Date.now()) { const d = new Date(now >= this.early && now < Date.UTC(2027, 0, 1) ? Date.UTC(2027, 0, 1) : now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); },
  had(s, m) { return this.F().guests.some(f => f.month === m && s.fishCards?.[f.id]); },
  // --- a cast and a catch
  cast(s, now = Date.now()) { const v = this.state(s, now); if (v.b < 1) return false; v.b--; return true; },
  weight(f, r) { return +(f.min + (f.max - f.min) * r).toFixed(2); },
  catch(s, mul = 1, now = Date.now(), rng = Math.random) {
    const v = this.state(s, now), F = this.F(), sp = F.species, land = f => { const kg = this.weight(f, rng()), before = this.size(s, f.id), old = F.recordCatch(s.fishCards ??= {}, f.id, kg); v.k = Math.min(1e6, v.k + 1); return { id: f.id, kg, count: old.count + 1, best: old.kg, before, size: this.size(s, f.id) }; };
    const out = { fish: land(sp[Math.floor(rng() ** (1.7 / mul) * sp.length)]) }, g = this.guests(now); if (g.length && rng() < this.guestOdds) out.guest = land(g[Math.floor(rng() * g.length)]);
    return out;
  },
  // --- growing: caught + fed, up to golden
  size(s, id) { return Math.min(this.gold, (s.fishCards?.[id]?.count || 0) + (s.lake?.f?.[id] || 0)); },
  // every golden fish makes her a little stronger for good (2026-12-31, user: "the gallery gives nothing but beauty"): ATK and HP Bonus, % a fish
  goldPct: .05,
  goldens(s) { return this.F() ? [...this.F().byId.keys()].filter(id => this.size(s, id) >= this.gold).length : 0; },
  bonus(s) { const n = s?.fishCards ? this.goldens(s) : 0; return n ? { attackPercent: +(n * this.goldPct).toFixed(2), healthPercent: +(n * this.goldPct).toFixed(2) } : {}; },
  stage(s, id) { const n = this.size(s, id); return n >= this.gold ? 2 : n >= this.grow ? 1 : 0; },
  basket(s) { return this.look(s).k; },
  canFeed(s, id) { const n = this.size(s, id); return !!s.fishCards?.[id] && n < this.gold && this.basket(s) >= this.feed; },
  feedFish(s, id, now = Date.now()) { const v = this.state(s, now); if (!this.canFeed(s, id)) return 0; v.k -= this.feed; v.f[id] = (v.f[id] || 0) + 1; return this.size(s, id); },
  // --- what the others on the shore catch today
  shore(d) {
    let n = this.hash('cup' + d); const r = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }, sp = this.F().species;
    return this.anglers.map(name => ({ name, catches: Array.from({ length: this.casts }, (_, i) => { const f = sp[Math.floor(r() ** 1.7 * sp.length)]; return { at: Math.round((7 + (i + r()) * 1.5) * 3600), kg: this.weight(f, r()), species: f.name }; }) }));
  },
  // worms and fish feed of older days are bought back (also the worms and the Cup that existed for an hour on 2026-12-27)
  refund(s) {
    const t = s.fishTackle, v = s.lake; if (t) { s.gold = (s.gold || 0) + (t.worms | 0) * 200 + (t.feed | 0) * 100; delete s.fishTackle; }
    if (v && typeof v === 'object') { s.gold = (s.gold || 0) + (v.wc | 0) * 2000; if (v.p) s.pearls = (s.pearls || 0) + (v.p.pearls | 0); for (const k of ['w', 'wc', 'c', 'p']) delete v[k]; }
  },
  valid(v) {
    if (v === undefined) return true; const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b, F = this.F();
    return !!v && typeof v === 'object' && int(v.d, 0, 1e6) && int(v.b, 0, this.most) && int(v.k, 0, 1e6) && !!v.f && typeof v.f === 'object' && !Array.isArray(v.f) && Object.entries(v.f).every(([id, n]) => F.byId.has(id) && int(n, 1, this.gold));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Lake = Lake;

// LAKE_UI ------------------------------------------------------------------------------------------------------------
// The lake itself is fishing.html (a page of its own inside the game); it reads Lake and calls these.
const LK_MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function LK_MONTHS_OF(m) { return LK_MONTHS[m]; }   // for the lake's own page
function lakeOpen() { go('fishing'); }
// the lake fills the window; what belongs to it stands on the golden bar below (2026-12-31)
function lakePage() {
  $('#main').innerHTML = `<section class="gfl-room lak-room"><iframe title="Moonwater Fishing" src="fishing.html"></iframe><div class="gfl-top"><button data-back aria-label="Back" onclick="go('home')">‹</button></div>
    <div class="gfl-foot"><div class="gfl-low"><span class="kit-tag" id="lakeCasts"></span><span class="kit-tag gfl-g" id="lakeGuests"></span></div><div class="gfl-bar">${plcBtn('lakeAqua()', `<img src="${artPath('hi-fishing')}" alt="">`, 'Aquarium')}${plcBtn('lakeKitchen()', 'pot', 'Kitchen')}${plcBtn('lakeOrders()', 'scroll', 'Orders')}${plcBtn("WonderFishAlbum.open('')", `<img src="${artPath('lake-basket')}" alt="">`, 'Fish')}${plcBtn('lakeRules()', 'book', 'Rules')}</div></div></section>`;
}
function lakeTags(casts, guests, busy) { const a = $('#lakeCasts'), b = $('#lakeGuests'); if (!a?.style) return; const put = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } }; put(a, `<b>Casts ${casts}</b>`); put(b, `<b>${guests}</b>`); b.style.display = guests ? '' : 'none'; const f = document.querySelector?.('.lak-room .gfl-foot'); f?.classList?.toggle('busy', !!busy); }
function lakeAqua(id) { const i = Museum.open(S).findIndex(t => Museum.tankFish(t.id).some(f => f.id === id)); if (i >= 0) mzPage.fish = i; museumOpen('fishing', 'fish'); }   // to the tank where this fish swims
function lakeKitchen() { gardenTab = 'cook'; go('garden'); }
function lakeOrders() { gardenTab = 'orders'; go('garden'); }
function lakeRules() { const g = Lake.guests(); howPop('Moonwater Lake', [[howPic('cover-fishing'), `${Lake.casts} casts a day`, `Skip a day and they wait, up to ${Lake.most}.`], [`<i class="mz-cut" style="${mzFishStyle(g[0]?.id || 'jade-carp')}"></i>`, 'Guests of the month', g.length ? `Five fish that swim here only in ${LK_MONTHS[Lake.month()]}.` : 'New fish visit the lake.'], [`<i class="mz-cut" style="${mzFishStyle('jade-carp', 1)}"></i>`, `${Lake.grow} grow, ${Lake.gold} turn golden`, `Each golden one: ATK and HP +${Lake.goldPct}% for good.`], [howPic('lake-basket'), 'Your basket', 'Feed the aquarium, cook for strength, or sell.']]); }
