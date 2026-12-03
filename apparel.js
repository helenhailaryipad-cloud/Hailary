'use strict';
// Apparel (2026-12-03, user photos of the reference's Fashion page and its Apparel Records): every garment, Fashion Bow
// and hairstyle she owns has its own activation stats (by kind and rarity) and a tier T1-T10. Tier-up = one more copy of
// the item, bought with gold (`cost`: its price x the tier, free items at `freeGold`); each tier adds `tierStep` 50% of the
// T1 stats. Exclusives (PREMIUM_LOOKS) tier up through their Supreme Set piece instead.
// Apparel Records: the stars of ALL fashion (`stars`: items' tiers, own frames / bubbles 1 + tier, Supreme pieces 1 + tier,
// wings 1 + Wing Ascension stars, mounts 1) open record rows in order (row n needs `need(n)` = 1, 2, 4 ... 100 stars);
// the highest activated row gives its stats and the Apparel Bonus % on all item stats (`bonus` in `stats()`).
// The item list comes from app.js (`Apparel.catalog = apparelCatalog`: every item with `own`). Optional save `S.apparel {t:{key:extra}, rec}`
// (`Apparel.valid`). Rules first (pure), the UI is in app.js (Fashion). All numbers are placeholders.
const Apparel = {
  maxTier: 10, tierStep: .5, freeGold: 600, rows: 51,
  base: {
    dress: { attack: 20, health: 400, defense: 20 },
    bow: { attack: 30, health: 200, penetration: 10 },
    hair: { attack: 15, health: 500, defense: 15 },
  },
  rarMul: { sr: 1, ssr: 1.5, ur: 2.5 },
  catalog: null,
  all(s) { const f = this.catalog || (typeof apparelCatalog === 'function' && globalThis.WonderGear?.themeOfDress && typeof fittingDresses !== 'undefined' ? apparelCatalog : null); return f ? f(s) : []; },
  items(s) { return this.all(s).filter(x => x.own); },
  item(s, key) { return this.items(s).find(x => x.key === key) || null; },
  // Catalog entry owned or not (for the Fashion panel's activation stats).
  find(s, key) { return this.all(s).find(x => x.key === key) || null; },
  tier(s, key) { return Math.min(this.maxTier, 1 + (s.apparel?.t?.[key] || 0)); },
  stats(it, tier = 1) {
    const out = {}, m = (this.rarMul[it.rar] || 1) * (1 + this.tierStep * (tier - 1));
    for (const [k, n] of Object.entries(this.base[it.cat] || {})) out[k] = n < 1 ? Math.round(n * m * 100) / 100 : Math.round(n * m);
    return out;
  },
  cost(it, tier) { return Math.max(it.gold || 0, this.freeGold) * tier; },
  why(s, key) {
    const it = this.item(s, key);
    if (!it) return 'Own this item first.';
    const t = this.tier(s, key);
    if (t >= this.maxTier) return 'Max tier reached.';
    if ((s.gold || 0) < this.cost(it, t)) return 'Not enough gold.';
    return '';
  },
  up(s, key) {
    if (this.why(s, key)) return null;
    const it = this.item(s, key), t = this.tier(s, key), cost = this.cost(it, t);
    s.gold -= cost;
    const v = s.apparel = { t: { ...(s.apparel?.t || {}) }, rec: s.apparel?.rec || 0 };
    v.t[key] = (v.t[key] || 0) + 1;
    if (!v.rec) delete v.rec;
    return { key, tier: t + 1, cost };
  },
  // Stars of all fashion, by part.
  stars(s) {
    const g = globalThis.WonderGear, p = { fashion: 0, deco: 0, supreme: 0, wings: 0, mounts: 0 };
    for (const it of this.items(s)) p.fashion += this.tier(s, it.key);
    if (g) {
      for (const kind of ['frame', 'bubble']) for (const f of g.decoKinds[kind].list) if (g.decoCopies(s, kind, f.id)) p.deco += 1 + g.decoTier(s, kind, f.id);
      for (const set of g.supremeSets) for (const pc of g.supremePieceIds) if (g.supremeCopies(s, set.id, pc)) p.supreme += 1 + g.supremePieceStars(s, set.id, pc);
    }
    const wings = [...new Set(s.reinaFashion?.wingSkins || [])];
    p.wings = wings.length + wings.reduce((n, id) => n + (s.wingup?.st?.[id] || 0), 0);
    p.mounts = 1 + [...new Set(s.mountsOwned || [])].length;
    p.total = p.fashion + p.deco + p.supreme + p.wings + p.mounts;
    return p;
  },
  need(n) { return n <= 1 ? 1 : 2 * (n - 1); },
  rowStats(n) { return n > 0 ? { attack: 10 * n, health: 200 * n, penetration: 5 * n, defense: 5 * n } : {}; },
  rowPct(n) { return n > 0 ? Math.round(.5 * n * 10) / 10 : 0; },
  rec(s) { return s.apparel?.rec || 0; },
  canActivate(s, n) { return n === this.rec(s) + 1 && n <= this.rows && this.stars(s).total >= this.need(n); },
  activate(s, n) {
    if (!this.canActivate(s, n)) return false;
    s.apparel = { t: { ...(s.apparel?.t || {}) }, rec: n };
    return true;
  },
  due(s) { return this.canActivate(s, this.rec(s) + 1); },
  // All owned items' stats (with the Apparel Bonus %) + the highest activated record row.
  itemStats(s) {
    const out = {};
    for (const it of this.items(s)) for (const [k, n] of Object.entries(this.stats(it, this.tier(s, it.key)))) out[k] = (out[k] || 0) + n;
    return out;
  },
  bonus(s) {
    const out = {}, rec = this.rec(s), mul = 1 + this.rowPct(rec) / 100;
    for (const [k, n] of Object.entries(this.itemStats(s))) out[k] = Math.round(n * mul * 100) / 100;
    for (const [k, n] of Object.entries(this.rowStats(rec))) out[k] = (out[k] || 0) + n;
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (v.rec !== undefined && !(Number.isInteger(v.rec) && v.rec >= 1 && v.rec <= this.rows)) return false;
    if (v.t === undefined) return true;
    if (!v.t || typeof v.t !== 'object' || Array.isArray(v.t)) return false;
    return Object.entries(v.t).every(([k, n]) => /^(?:d:[a-z0-9-]{1,32}|[hw]:-?\d{1,3})$/.test(k) && Number.isInteger(n) && n >= 1 && n < this.maxTier);
  },
};
