'use strict';
// Upgrade all (2027-01-01, user: "so many tabs that upgrade something, a little here, a little there; I only knew that a mark means tap and improve"): one button in the Upgrade Hall raises everything the
// materials are enough for, lowest first, and one window says what rose. It never touches what asks for a choice or is rare: enchant lines, Tier-up, rebirths, talents, looks' copies, glyphs, runes, threads.
// It keeps a quarter of her gold, and the essences she keeps for the Sky Cup (RankRush.held).
const UpAll = {
  keepGold: .25,
  // [name of the hall card, unit, step(s) -> how many]; `act` of the card decides whether the system is open
  list: [
    ['Gear Crafting', 'better pieces', () => { const n = gearBetter(); if (n) autoEquipBest(); return n; }, "go('cityBag')"],
    ['Devour', 'pieces eaten', () => { const ids = devourFood(); if (ids.length) WonderGear.devourGear(S, ids); return ids.length; }],
    ['Gems', 'gems set', () => { let n = Gems.quickAll(S); for (const g of WonderGear.gemKinds) Gems.synthAll(S, g.k); return n + Gems.quickAll(S); }],
    ['Set Forge', 'pieces forged', () => UpAll.slots(x => { const i = Forge.level(S, x); return i < Forge.sets.length && Forge.forge(S, x, i); })],
    ['Awaken', 'steps', () => UpAll.low(WonderGear.slots.map(x => x.id), x => Forge.awakened(S, x), x => Forge.awaken(S, x))],
    ['Pet Feeding', 'levels', () => UpAll.held('petTreat') ? 0 : UpAll.low(WonderGear.petTeam(S).slice(0, 3).filter(Boolean), id => WonderGear.petLevel(S, id), id => WonderGear.trainPet(S, id)?.ok)],
    ['Pet Gear', 'levels', () => { const a = []; for (let k = 0; k < 3; k++) if (WonderGear.petTeam(S)[k]) for (let p = 0; p < 8; p++) a.push([k, p]); return UpAll.low(a, ([k, p]) => WonderGear.petGearLevels(S, k)[p], ([k, p]) => WonderGear.upgradePetGear(S, k, p)?.ok); }],
    ['Companions', 'levels', () => UpAll.comp()],
    ...[['Wings', () => WingRoom], ['Pawlight', () => AuraRoom], ['Starforge', () => SoulRoom], ['Sunring', () => RadRoom], ['Hallowed Weapon', () => HolyRoom], ['Aegis', () => AegisRoom], ['Spirit Dragon', () => DragonRoom]].map(([n, r]) => [n, 'levels', () => UpAll.room(r())]),
    ['Zephyr Choir', 'levels', () => UpAll.gain(() => UpAll.sum(S.zephyr?.lv), () => Zephyr.even(S))], ['Skyship Voyage', 'levels', () => UpAll.gain(() => UpAll.sum(S.skyship?.lv), () => Skyship.even(S))],
    ['Starform', 'levels', () => UpAll.gain(() => S.starform?.lv || 0, () => { StarForm.improve(S, true); for (const f of StarForm.crystals || []) StarForm.useCrystal(S, f.id, 9999); })],
    ['Wonder Bloom', 'levels', () => UpAll.gain(() => S.lvine?.lv || 0, () => { Lumenvine.improve(S, true); for (const f of Lumenvine.crystals || []) Lumenvine.useCrystal(S, f.id, 9999); })],
    ['Rainbow Bridge', 'levels', () => S.rainbow ? UpAll.low(Array.from({ length: Rainbow.lit(S) }, (_, i) => i), i => Rainbow.level(S, i), i => !Rainbow.stepWhy(S, i, Date.now()) && Rainbow.step(S, i, Date.now())) : 0],
    ['Dreamlight', 'steps', () => Mind.all(S)],
    ['Relics', 'stars', () => UpAll.slots(r => Relics.can(S, r) && Relics.act(S, r), Relics.list.map(r => r.id))],
    ['Starlight Grace', 'levels', () => UpAll.again(() => { const f = Grace.first(S); return f && Grace.up(S, f); })],
    ['Guild Academy', 'levels', () => S.guild ? UpAll.low(WonderGear.guildAcademy.map(a => a.key), k => WonderGear.guildState(S).academy?.[k] || 0, k => WonderGear.guildLearn(S, k)) : 0],
    ['Enhance Equipment', 'levels', () => fgEnhMany()]
  ],
  held(id) { return typeof RankRush !== 'undefined' && RankRush.held(S, id); },
  again(f, max = 400) { let n = 0; while (n < max && f()) n++; return n; },
  sum(a) { return (a || []).reduce((n, v) => n + v, 0); },
  slots(f, ids = WonderGear.slots.map(x => x.id)) { let n = 0; for (const x of ids) n += UpAll.again(() => f(x), 12); return n; },
  // raise the lowest one that can rise, again and again
  low(ids, lv, up, max = 1500) { let n = 0, L = ids.slice(); while (L.length && n < max) { L.sort((a, b) => lv(a) - lv(b)); if (up(L[0])) n++; else L.shift(); } return n; },
  gain(lv, f) { const a = lv(); f(); return lv() - a; },
  room(R) {
    if (UpAll.held(R.ess)) return 0; const a = R.level(S);
    const use = R.useFeather || R.useSoul || R.useFeed; if (use) for (const f of R.feeds || R.feathers || R.souls || []) use.call(R, S, f.id, 9999);
    UpAll.again(() => R.gate && R.breakthrough && R.gate(S) ? R.breakthrough(S) : !R.upgradeWhy(S) && R.upgrade(S)); return R.level(S) - a;
  },
  comp() {
    let n = 0;
    for (const key of CompUp.keys) {
      if (!UpAll.held(WonderGear.companionMat[key])) {
        if (key !== 'back') n += UpAll.gain(() => S.companions?.[key]?.level || 0, () => CompUp.upgrade(S, key, 999));
        else { const l = CompUp.ownedSkins(S, 'back'); n += UpAll.low(l, x => CompUp.backTier(S, x.id), x => CompUp.backUp(S, x)); }
      }
      if (key !== 'back') n += UpAll.again(() => CompUp.tierUp(S, key), 20);
      for (let i = 0; i < 3; i++) CompUp.useCharm(S, key, i, 999);
      CompUp.fastEquip(S, key);
      if (typeof SynthHub !== 'undefined' && UpAll.again(() => { const e = SynthHub.comp(S).find(o => o.k === key && o.n >= CompUp.synthNeed); return e && SynthHub.one(S, { ...e, t: 'comp', tier: e.t, ok: true }); }, 99)) CompUp.fastEquip(S, key);
      n += UpAll.low(CompUp.worn(S, key).filter(Boolean), p => p.e, p => CompUp.enhance(S, p.u, 1));
    }
    return n;
  },
  // what can be raised right now without a choice (the hall cards this button covers)
  ready() { const names = new Set(UpAll.list.map(x => x[0])); return hallEntries().filter(e => e.due && names.has(e.name) && !hallLocked(e)).length + (gearBetter() ? 1 : 0); },
  run() {
    const cards = hallEntries(), pw = () => WonderGear.stats(S).power, out = [], start = pw(); let last = start; const put = Math.floor((S.gold || 0) * UpAll.keepGold); S.gold -= put;
    for (const x of UpAll.list) {
      const e = cards.find(c => c.name === x[0]); if (!e || hallLocked(e) && x[0] !== 'Gear Crafting') continue;
      let n = 0; try { n = x[2]() || 0; } catch (err) { UpAll.err = x[0] + ': ' + err.message; } const p = pw();
      if (n > 0 || p > last) out.push({ name: x[0] === 'Gear Crafting' ? 'Gear' : x[0].replace(' Equipment', ''), pic: e.pic, n, unit: x[1], gain: Math.max(0, p - last) }); last = p;
    }
    S.gold += put; return { out, gain: Math.max(0, last - start), power: last };
  }
};
// UPALL_UI
function upAllGo() {
  const r = UpAll.run(); if (!r.out.length) return toast('Nothing to raise right now.'); save(); if (screen === 'powerHall') showPowerHall(); if (typeof WowAudio !== 'undefined') WowAudio.sfx('forge');
  const row = x => `<p class="upa-r"><img src="${artPath(x.pic)}" alt=""><b>${x.name}</b><span>${x.n ? `+${fmt(x.n)} ${x.unit}` : ''}</span><em>${x.gain ? '+' + bagNum(Math.round(x.gain)) : ''}</em></p>`;
  resultShow({ title: 'Upgraded!', win: true, score: Math.round(r.gain), label: 'Power', body: `<div class="upa">${r.out.sort((a, b) => b.gain - a.gain).map(row).join('')}</div>`, buttons: [['OK', 'gold', '']] });
}
