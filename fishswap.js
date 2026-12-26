'use strict';
// Swapping fish (2026-12-26, user: "fishing with friends and swapping the catch"). Three AI friends a UTC day each want one fish she has at least twice and
// give another one for it (first of all species she has never caught). One for one: the number of catches, and with it the stats, stays as it was; her last
// fish of a kind can never be given away. The offers are written down at the first look of the day, so they do not change while she fishes.
// Optional save `S.fswap {d, o[[folk, want, give, done]], n}`. Rules first, UI below FISHSWAP_UI. Placeholders.
const FishSwap = {
  offers: 3, hearts: 10,
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  F() { return globalThis.MoonwaterFish; },
  count(s, id) { return s.fishCards?.[id]?.count || 0; },
  spare(s) { return Object.keys(s.fishCards || {}).filter(id => this.count(s, id) > 1).sort(); },
  folks(s, d) { const all = globalThis.WonderGear?.socialFolk || [], f = s.social?.friends || [], b = s.social?.blocked || []; return all.filter(x => !b.includes(x.id)).map(x => [x.id, (f.includes(x.id) ? 0 : 1) + this.hash('fw' + d + x.id) / 4294967296 * .9]).sort((a, z) => a[1] - z[1]).map(x => x[0]); },
  make(s, d) {
    const sp = this.spare(s), who = this.folks(s, d), all = this.F().species.map(x => x.id), out = [], used = new Set();
    for (let k = 0; k < Math.min(this.offers, who.length); k++) {
      const wants = sp.filter(id => !used.has(id)); if (!wants.length) break; const want = wants[this.hash('fs' + d + who[k]) % wants.length]; used.add(want);
      const fresh = all.filter(id => !this.count(s, id) && !used.has(id)), pool = fresh.length ? fresh : all.filter(id => !used.has(id)).sort((a, b) => this.count(s, a) - this.count(s, b)).slice(0, 12); if (!pool.length) break;
      const give = pool[this.hash('fg' + d + who[k]) % pool.length]; used.add(give); out.push([who[k], want, give, 0]);
    }
    return out;
  },
  // today's offers; written into the save as soon as there is something to swap
  today(s, now = Date.now(), write = false) { const d = this.day(now), v = s.fswap; if (v && v.d === d && v.o.length) return v.o; const o = this.make(s, d); if (write && o.length) s.fswap = { d, o, n: v?.n || 0 }; return o; },
  can(s, x) { return !!x && !x[3] && this.count(s, x[1]) > 1; },
  swap(s, k, now = Date.now()) {
    const x = this.today(s, now, true)[k]; if (!this.can(s, x)) return null; const [who, want, give] = x, f = this.F().byId.get(give); s.fishCards[want].count--;
    const isNew = !this.count(s, give); this.F().recordCatch(s.fishCards, give, Math.max(f.min, +(f.min + (f.max - f.min) * .3).toFixed(2))); x[3] = 1; s.fswap.n = Math.min(1e6, (s.fswap.n || 0) + 1);
    globalThis.WonderGear?.socialGiftHearts?.(s, who, this.hearts, now); return { who, want, give, isNew };
  },
  due(s, now = Date.now()) { return this.today(s, now).some(x => this.can(s, x)); },
  valid(v) {
    if (v === undefined) return true; const F = this.F(), ok = id => typeof id === 'string' && id.length <= 60 && (!F || F.byId.has(id));
    return !!v && typeof v === 'object' && Number.isSafeInteger(v.d) && v.d >= 0 && Number.isSafeInteger(v.n) && v.n >= 0 && v.n <= 1e6 && Array.isArray(v.o) && v.o.length <= this.offers && v.o.every(x => Array.isArray(x) && x.length === 4 && typeof x[0] === 'string' && x[0].length <= 24 && ok(x[1]) && ok(x[2]) && (x[3] === 0 || x[3] === 1));
  }
};
if (typeof globalThis !== 'undefined') globalThis.FishSwap = FishSwap;

// FISHSWAP_UI ------------------------------------------------------------------------------------------------------
function fishSwapPop() {
  const W = FishSwap, F = MoonwaterFish, had = S.fswap?.d === W.day() && S.fswap.o.length, o = W.today(S, Date.now(), true); if (!had && o.length) save();
  const fish = (id, note, cls = '') => { const f = F.byId.get(id); return `<span class="fsw-fish ${cls}"><img src="${F.artUrl(f)}" alt=""><b>${esc(f.name)}</b><small>${note}</small></span>`; };
  popup(`<div class="fsw-pop"><h2>Swap fish</h2><p>Friends swap one for one. Your last fish of a kind always stays yours.</p>
    ${o.length ? o.map((x, k) => { const n = W.count(S, x[1]), m = W.count(S, x[2]); return `<div class="fsw-row ${x[3] ? 'done' : ''}"><div class="fsw-who">${folkFace(x[0])}<b>${esc(folk(x[0]).name)} <small>AI</small></b></div><div class="fsw-pair">${fish(x[1], x[3] ? 'given' : 'you have ' + n)}<i>→</i>${fish(x[2], x[3] ? 'yours now' : m ? 'you have ' + m : 'New!', !m && !x[3] ? 'new' : '')}</div>
      ${x[3] ? '<u>Swapped ✓</u>' : `<button class="den-gold" ${W.can(S, x) ? '' : 'disabled'} onclick="fishSwapGo(${k})">${denPlain}Swap</button>`}</div>`; }).join('') + `<p class="fsw-foot">New friends come at 00:00 UTC, in ${sureTime((W.day() + 1) * 864e5 - Date.now())}.</p>`
    : `<p class="fsw-foot">Nothing to swap yet. Catch any fish twice and friends will ask for the second one.</p>${screen === 'fishing' ? '' : `<div class="den-actions"><button class="den-gold" onclick="$('#modal').close();go('fishing')">${denPlain}Go fishing</button></div>`}`}</div>`);
}
function fishSwapGo(k) {
  const r = FishSwap.swap(S, k); if (!r) return; save(); if (screen === 'album') showAlbum(); fishSwapPop();
  toast(MoonwaterFish.byId.get(r.give).name + (r.isNew ? ' · a new card!' : ' ×' + FishSwap.count(S, r.give)));
}
