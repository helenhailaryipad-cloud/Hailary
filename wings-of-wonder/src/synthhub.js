'use strict';
// Synthesize (2027-01-01, user's photos of the reference's Synthesize: eighteen lists, tiers, locked places; she: "too many tabs"). Our way: ONE page that already knows what can be joined now. What is ready stands
// first, then what lacks only a piece or two; a tap shows it big, one button makes it, "Make all" makes everything that needs no choice (gems, companion gear no better than the worn one).
// Shards of looks (`Shards`) become the look itself: it is activated or gets its star in the same tap.
// Pet copies and titan runes need a choice, so their button opens their own page. Equipment is made in Gear Crafting (Bag bar).
const SynthHub = {
  comp(s) {   // spare companion gear in threes: only pieces no better than the worn one, the new one goes to the weakest place
    if (typeof CompUp === 'undefined') return [];
    return CompUp.synthOptions(s).map(o => { const w = CompUp.worn(s, o.k), ids = CompUp.synthInputs(s, o.k, o.t, o.q).filter(p => w[p.i] && CompUp.score(p) <= CompUp.score(w[p.i])).map(p => p.u), sc = i => w[i] ? CompUp.score(w[i]) : -1;
      return { ...o, n: ids.length, ids, slot: [0, 1, 2, 3, 4, 5].sort((a, b) => sc(a) - sc(b))[0] }; }).filter(o => o.n);
  },
  // {id, have, need, gold, make() or go, ...} ready ones first, then the nearest
  list(s) {
    const r = WonderGear, out = [], N = r.gemRules.synth;
    for (const g of r.gemKinds) for (let lv = 1; lv < r.gemRules.maxLv; lv++) { const have = r.bagCount(s, 'gem' + g.k + lv); if (have) out.push({ id: 'g' + g.k + lv, t: 'gem', k: g.k, lv, have, need: N, gold: Gems.synthCost(lv), ok: !Gems.synthWhy(s, g.k, lv) }); }
    for (const o of SynthHub.comp(s)) out.push({ id: ['c', o.k, o.t, o.q].join('-'), k: o.k, q: o.q, tier: o.t, slot: o.slot, ids: o.ids, t: 'comp', have: o.n, need: CompUp.synthNeed, ok: o.n >= CompUp.synthNeed });
    for (const [to, from] of Object.entries(r.synthChain)) { const have = r.familiars.filter(p => p.rarity === from).reduce((n, p) => n + r.petSpares(s, p.id), 0); if (have) out.push({ id: 'p' + to, t: 'pet', to, from, have, need: r.synthNeed, ok: have >= r.synthNeed }); }
    if (s.titans && typeof Titans !== 'undefined') for (let q = 1; q < 12; q++) for (const t of [1, 2, 3]) { const n = Titans.synthCount(s, q, t); if (n > 0) out.push({ id: 'r' + q + '-' + t, t: 'rune', q, tier: t, have: n * Titans.synth(q).n, need: Titans.synth(q).n, ok: true }); }
    if (typeof Mind !== 'undefined' && Mind.open(s)) for (const g of Mind.groups(s)) out.push({ id: 'm' + g.q + '-' + g.t, t: 'mind', g, q: g.q, tier: g.t, have: g.n, need: Mind.synthNeed, ok: Mind.joinable(s, g) });
    for (const x of r.bagItems) if (x.shard) { const have = r.bagCount(s, x.id); if (have) out.push({ id: 'l' + x.shard, t: 'look', item: x.shard, have, need: x.parts, ok: have >= x.parts }); }
    const rank = e => (e.ok ? 2 : 0) + Math.min(1, e.have / e.need) - (e.t === 'pet' || e.t === 'rune' ? .5 : 0); return out.sort((a, b) => rank(b) - rank(a));
  },
  one(s, e) { if (!e.ok) return false; if (e.t === 'gem') return Gems.synth(s, e.k, e.lv, 1) > 0; if (e.t === 'comp') return !!CompUp.synthMake(s, e.k, e.tier, e.q, e.slot, e.ids.slice(0, CompUp.synthNeed)); if (e.t === 'mind') return !!Mind.join(s, e.g); if (e.t === 'look') return !!Shards.make(s, e.item); return false; },
  all(s) {
    let n = 0; for (let k = 0; k < 400; k++) { const e = SynthHub.list(s).find(x => x.ok && SynthHub.free(x)); if (!e || !SynthHub.one(s, e)) break; n++; }
    return n;
  },
  free(e) { return e.t === 'gem' || e.t === 'comp' || e.t === 'mind' || e.t === 'look'; },   // needs no choice: "Make all" does it
  due(s) { return SynthHub.list(s).some(e => e.ok); }
};
// Shards of looks: make the copies and put them where they belong at once (activates the look or lights its next star); what is left over stays in the bag
const Shards = {
  make(s, copy, n = 1) {
    let k = 0; while (k < n && WonderGear.shardTake(s, copy)) k++; if (!k) return null;
    const f = Spares.find(copy), st = f ? f.r.stars(s, f.m.id) : 0; if (f) while (!f.r.ascWhy(s, f.m.id) && f.r.ascend(s, f.m.id));
    return { n: k, was: st, st: f ? f.r.stars(s, f.m.id) : 0 };
  }
};
// SYNTHHUB_UI
// The row under a look in every upgrade room: the copy (or how many of its shards she has) and the button; enough shards = the button makes the copy and uses it in the same tap
function lookUp(m, st, have, need, why, fn) {
  const sh = WonderGear.bagItemById[m.item + 'Sh'], short = need && have < need, part = short && sh, ready = WonderGear.shardReady(S, m.item), can = !why || part && have + ready >= need, n = part ? WonderGear.bagCount(S, sh.id) : have, of = part ? sh.parts * (need - have) : need;
  return `<div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${part ? sh.id : m.item}')">${denPlain}${bagIcon(part ? sh.id : m.item)}<b class="${n < of ? 'low' : ''}">${fmt(n)}/${of || '—'}</b></button><button class="wg-gold" ${can ? '' : 'disabled'} onclick="${part && can ? `lookParts('${m.item}',${need - have});` : ''}${fn}('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>`;
}
function lookParts(copy, n) { while (n-- > 0 && WonderGear.shardTake(S, copy)); }
function lookWhy(why, item) {
  const sh = WonderGear.bagItemById[item + 'Sh'], m = Spares.find(item); if (!sh || !m || !/^Need/.test(why)) return whyGet(why, item);
  const st = m.r.stars(S, m.m.id), left = (Spares.needAt(m.r, m.m, st) - m.r.have(S, item)) * sh.parts - WonderGear.bagCount(S, sh.id); return left > 0 ? whyGet('Need ' + left + ' shard' + (left > 1 ? 's' : '') + '.', sh.id) : '<p class="wg-why ok">All shards are there.</p>';
}
let syId = '', syMade = null;
const SY_PET = { Common: '#8fa3b5', Rare: '#4f86f5', Epic: '#a45cf0', 'Super Rare': '#f0a23e' };
const syPets = e => WonderGear.familiars.filter(p => p.rarity === e.from).flatMap(p => Array(WonderGear.petSpares(S, p.id)).fill(p.id));   // the spare copies themselves, one by one
// the i-th thing that goes in, and what comes out: [picture, colour, name]
function syIn(e, i) {
  if (e.t === 'gem') return [gemIcon(e.k + e.lv), GEM_HUE[e.k]];
  if (e.t === 'pet') return [`<img src="${petPicture(WonderGear.familiars.find(p => p.id === syPets(e)[i]) || WonderGear.familiars.find(p => p.rarity === e.from))}" alt="">`, SY_PET[e.from]];
  if (e.t === 'look') return [bagIcon(e.item + 'Sh'), bagHue(WonderGear.bagItemById[e.item].rarity)];
  if (e.t === 'rune') { const q = Titans.synth(e.q).from; return [tiIco(i % 8, q), Titans.quals[q].col]; }
  if (e.t === 'mind') return [mindIcon({ s: S.mind.bag.find(x => x.u === e.g.us[i])?.s ?? i }), Mind.quals[e.q].col];
  const p = CompUp.state(S).bag.find(x => x.u === e.ids[i]); return [cuGearArt(e.k, p ? p.i : i), CompUp.quals[e.q].col];
}
function syOut(e) {
  if (e.t === 'gem') return [gemIcon(e.k + (e.lv + 1)), GEM_HUE[e.k], WonderGear.gemKind(e.k).name];
  if (e.t === 'pet') return [bagIcon('petegg'), SY_PET[e.to], e.to + ' pet'];
  if (e.t === 'look') { const x = WonderGear.bagItemById[e.item]; return [bagIcon(e.item), bagHue(x.rarity), x.name]; }
  if (e.t === 'mind') return [mindIcon({ s: e.g.slot }), Mind.quals[e.q + 1].col, Mind.slots[e.g.slot].name];
  return e.t === 'rune' ? [tiIco(0, e.q), Titans.quals[e.q].col, Titans.quals[e.q].name + ' Rune'] : [cuGearArt(e.k, e.slot), CompUp.quals[e.q + 1].col, CompUp.quals[e.q + 1].name + ' ' + CompUp.pieces[e.k][e.slot]];
}
const syWord = e => e.t === 'look' ? 'Shards' : e.t === 'gem' ? 'Lv.' + e.lv : e.t === 'pet' ? e.from : e.t === 'rune' ? Titans.quals[Titans.synth(e.q).from].name : e.t === 'mind' ? Mind.quals[e.q].name : CompUp.quals[e.q].name;
function citySynth() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const found = SynthHub.list(S).slice(0, 12), L = found.length ? found : [{ id: 'gR1', t: 'gem', k: 'R', lv: 1, have: 0, need: 3 }], done = syMade, e = done || L.find(x => x.id === syId) || L[0]; if (!done) syId = e.id; syMade = null;   // what was just made stays big for this drawing
  const auto = x => x.ok && SynthHub.free(x), all = L.some(auto), choose = e.t === 'pet' || e.t === 'rune', tag = x => x.tier ? `<b class="t">T${x.tier}</b>` : '';
  const sq = ([art, col], cls = '', extra = '') => `<span class="twg-t ${cls}" style="--rarity:${col}">${art}${extra}</span>`, tiles = L.map(x => { const o = syOut(x);
    return `<span class="gm-w"><button class="twg-t ${x === e ? 'on' : ''}${x.ok ? '' : ' not'}" style="--rarity:${o[1]}" aria-label="${o[2]}"${x.ok ? ' data-mk="1"' : ''} onclick="syId='${x.id}';citySynth()">${denPlain}${o[0]}${tag(x)}</button><em class="${x.ok ? 'ok' : ''}">${x.ok ? '×' + Math.floor(x.have / x.need) : x.have + '/' + x.need}</em></span>`; }).join('');
  const bar = [['Ready', '', 'hi-m-synth', 1], ['Gems', "forgeGo('Gem','Synthesize')", 'gem-Rb'], ['Pets', "petOpen('Synthesize')", 'hi-pet'], ['Companion', "companionKeyNext='mount';go('cityCompanion');setTimeout(()=>{try{cuSynthPop('mount')}catch(e){}},80)", 'hi-companion'], ...(S.titans ? [['Runes', "titanOpen('synth','home')", 'titan-carve-' + Titans.list[0].id]] : [])];
  const o = syOut(e), n = Math.min(3, e.need), one = [choose ? 'Choose' : 'Make one', !choose ? 'syMake()' : e.t === 'pet' ? `synthTier='${e.to}';petOpen('Synthesize')` : `tiSq=${e.q};tiSt=${e.tier};titanOpen('synth','home')`];
  const second = ([t, f], off) => `<button class="gml-2" ${off ? 'disabled' : ''} onclick="${f}">${denPlain}<span>${t}</span></button>`, short = e.need - e.have;
  fgRoom({ id: 'syn2', title: 'Synthesize', bg: 'room-forge', mid: `<div class="gm-syn"><div>${Array.from({ length: n }, (_, k) => sq(syIn(e, k), e.have >= (k + 1) * e.need / n ? '' : 'miss')).join('')}</div><i class="tri"></i>${sq(o, 'frg-big', e.tier ? `<b>T${e.tier}</b>` : '')}</div>`,
    frame: [`<h2 class="frg-h">${e.need} × <b>${syWord(e)}</b> <i class="tri"></i> ${e.t === 'gem' ? `<b class="up">Lv.${e.lv + 1}</b>` : ''} ${o[2]}</h2>`, found.length ? `<div class="frg-bag sy-l">${tiles}</div>` : '',
      found.length ? `<div class="gml-go frg-go"><span class="frg-c"></span>${all ? fgPlay('Make all', 'syAll()') : fgPlay(...one, !e.ok)}<span class="frg-r">${all ? second(one, !e.ok) : ''}</span></div>` : '',
      `<p class="frg-why"><span>${!found.length ? 'Spare gems, pet copies, companion gear and shards of looks come here by themselves.' : e.ok || e.made ? '' : short > 0 ? short + ' more needed' : 'Not enough gold'}</span></p>`],
    bar: bar.map(([t, f, p, on]) => `<button class="${on ? 'on' : ''}" onclick="${f}">${denPlain}${artImage(p, '')}<span>${t}</span></button>`).join('') });
}
function syMake() { const e = SynthHub.list(S).find(x => x.id === syId); if (!e) return; const f = e.t === 'look' && Spares.find(e.item), st = () => f ? f.r.stars(S, f.m.id) : 0, a = st(); fgDo(() => SynthHub.one(S, e), () => { if (fgFx && f) fgFx[1] = [!a && st() ? 'Yours!' : st() > a ? '+1 star' : '+1 copy']; if (!SynthHub.list(S).some(x => x.id === e.id && x.ok)) syMade = { ...e, have: f || e.t !== 'gem' ? 0 : e.have % e.need, ok: false, made: 1 }; citySynth(); }, () => ({}), 'star'); }
function syAll() { fgDo(() => { const n = SynthHub.all(S); syN = n; return n > 0; }, () => { if (fgFx) fgFx[1] = ['×' + syN]; citySynth(); }, () => ({}), 'star'); }
let syN = 0;
