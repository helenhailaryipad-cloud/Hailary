'use strict';
// Pet Evolution (2026-12-01): every pet (d0-d3 and the 50 familiars) evolves through three stages, Dawnborn ->
// Starlit -> Mythic (own names). A stage needs pet level, stars and rebirths, and takes Spirit Embers (every dungeon
// guardian brings one; the Talent Shop sells a few a week), Mythic Plumes for the two higher stages (rare guardian drop),
// the pet's own shards (familiars only) and gold. Each stage multiplies the pet's ATK (`petAttack` in gear-data.js) and
// its bolts (`petBolt`), draws its bolts bigger in the dungeon halls, and shows an aura in the stage colour behind the pet
// plus a stage badge on its cards. Optional save `S.petEvo {st:{id:stage}, wk, b:{ware:n}}` (`PetEvo.valid`).
// Rules first (pure), UI below PETEVO_UI. All numbers are placeholders.
const PetEvo = {
  max: 3,
  stages: [
    { name: 'Wild', col: '#bfe6ff', atk: 1, bolt: 1, size: 1 },
    { name: 'Dawnborn', col: '#4fdcb0', atk: 1.15, bolt: 1.1, size: 1.2, lv: 20, stars: 2, reb: 0, ember: 10, plume: 0, gold: 20000, shards: 20 },
    { name: 'Starlit', col: '#8a9cff', atk: 1.35, bolt: 1.25, size: 1.4, lv: 40, stars: 4, reb: 1, ember: 25, plume: 2, gold: 60000, shards: 40 },
    { name: 'Mythic', col: '#ffbf3c', atk: 1.6, bolt: 1.45, size: 1.65, lv: 80, stars: 6, reb: 3, ember: 50, plume: 6, gold: 150000, shards: 80 },
  ],
  // Talent Shop wares (paid in talent seals), limits per UTC week (Monday 00:00).
  // Rebirth Stones since 2026-12-26: a casual player's pets stood at their level cap for weeks (one stone in four days, 30 for a pet) while seals piled up.
  wares: [{ id: 'spiritEmber', seals: 150, week: 10 }, { id: 'mythPlume', seals: 900, week: 2 }, { id: 'rebirthStone', seals: 200, week: 7 }, { id: 'petTreat', n: 5, seals: 60, week: 10 }],
  rules() { return globalThis.WonderGear; },
  isPet(id) { return typeof id === 'string' && (/^d[0-3]$/.test(id) || this.rules().familiars.some(p => p.id === id)); },
  isFam(id) { return this.rules().familiars.some(p => p.id === id); },
  stage(s, id) { const n = s?.petEvo?.st?.[id]; return Number.isInteger(n) && n > 0 && n <= this.max ? n : 0; },
  atkMul(s, id) { return this.stages[this.stage(s, id)].atk; },
  boltMul(s, id) { return this.stages[this.stage(s, id)].bolt; },
  size(s, id) { return this.stages[this.stage(s, id)].size; },
  stars(s, id) { return id === 'd1' ? s.emberStars || 0 : s.petStars?.[id] || 0; },
  next(s, id) { const n = this.stage(s, id); return n < this.max ? this.stages[n + 1] : null; },
  // Requirement lines of the next stage: [{label, have, need, ok}].
  reqs(s, id) {
    const st = this.next(s, id), r = this.rules();
    if (!st) return [];
    const list = [{ key: 'lv', label: 'Pet level', have: r.petLevel(s, id), need: st.lv }, { key: 'stars', label: 'Stars', have: this.stars(s, id), need: st.stars }];
    if (st.reb) list.push({ key: 'reb', label: 'Rebirths', have: r.petRebirth(s, id), need: st.reb });
    return list.map(x => ({ ...x, ok: x.have >= x.need }));
  },
  // Cost of the next stage: [{kind:'item'|'shards'|'gold', id, need, have, ok}].
  cost(s, id) {
    const st = this.next(s, id), r = this.rules();
    if (!st) return [];
    const list = [{ kind: 'item', id: 'spiritEmber', need: st.ember, have: r.bagCount(s, 'spiritEmber') }];
    if (st.plume) list.push({ kind: 'item', id: 'mythPlume', need: st.plume, have: r.bagCount(s, 'mythPlume') });
    if (st.shards && this.isFam(id)) list.push({ kind: 'shards', id, need: st.shards, have: r.petStarFund(s, id) });
    list.push({ kind: 'gold', id: 'gold', need: st.gold, have: s.gold || 0 });
    return list.map(x => ({ ...x, ok: x.have >= x.need }));
  },
  // '' when the pet can evolve now, otherwise why not.
  why(s, id) {
    if (!this.isPet(id)) return 'Unknown pet.';
    if (!s.owned?.includes(id)) return 'Collect this pet first.';
    if (!this.next(s, id)) return 'Highest stage reached.';
    const r = this.reqs(s, id).find(x => !x.ok);
    if (r) return r.label + ' ' + r.need + ' needed.';
    const c = this.cost(s, id).find(x => !x.ok);
    if (c) return c.kind === 'gold' ? 'Not enough gold.' : c.kind === 'shards' ? 'Not enough shards of this pet.' : 'Not enough ' + this.rules().bagItemById[c.id].name + 's.';
    return '';
  },
  // Read only: can this pet evolve right now? `due`: can any pet she owns (red dots: Gallery Evolve button, pet cards,
  // the home Power Up menu); `first`: the first such pet in the order of her collection, or ''.
  can(s, id) { return this.isPet(id) && !this.why(s, id); },
  first(s) { return (Array.isArray(s?.owned) ? s.owned : []).find(id => this.can(s, id)) || ''; },
  due(s) { try { return !!this.first(s); } catch { return false; } },
  evolve(s, id) {
    if (this.why(s, id)) return false;
    const r = this.rules();
    for (const c of this.cost(s, id)) {
      if (c.kind === 'item') r.bagTake(s, c.id, c.need);
      else if (c.kind === 'gold') s.gold -= c.need;
      else {
        // own shards first, then spare copies (50 shards each), like a star-up
        let left = r.petShards(s, id) - c.need;
        while (left < 0) { const sp = r.petSpares(s, id) - 1; if (sp) s.petSpares[id] = sp; else delete s.petSpares[id]; left += r.petShardNeed; }
        if (left) (s.petShards ??= {})[id] = left; else if (s.petShards) delete s.petShards[id];
      }
    }
    const v = this.data(s);
    v.st[id] = this.stage(s, id) + 1;
    s.petEvo = v;
    return true;
  },
  data(s) {
    const v = s.petEvo && typeof s.petEvo === 'object' ? s.petEvo : {};
    v.st = v.st && typeof v.st === 'object' ? v.st : {};
    return v;
  },
  week(now = Date.now()) {
    const d = new Date(now), back = (d.getUTCDay() + 6) % 7;
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back)).toISOString().slice(0, 10);
  },
  ware(id) { return this.wares.find(w => w.id === id); },
  left(s, id, now = Date.now()) {
    const w = this.ware(id), v = s.petEvo;
    if (!w) return 0;
    return v?.wk === this.week(now) ? w.week - (v.b?.[id] || 0) : w.week;
  },
  buy(s, id, now = Date.now()) {
    const w = this.ware(id), r = this.rules();
    if (!w || this.left(s, id, now) <= 0) return false;
    const t = r.talentState(s);
    if (t.seals < w.seals) return false;
    t.seals -= w.seals; s.petTalents = t;
    const v = this.data(s), wk = this.week(now);
    if (v.wk !== wk) { v.wk = wk; v.b = {}; }
    v.b = v.b || {};
    v.b[id] = (v.b[id] || 0) + 1;
    s.petEvo = v;
    r.bagAdd(s, id, w.n || 1);
    return true;
  },
  valid(v, s) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (v.st !== undefined && (!v.st || typeof v.st !== 'object' || Array.isArray(v.st) || !Object.entries(v.st).every(([id, n]) => this.isPet(id) && (!s || s.owned?.includes(id)) && Number.isInteger(n) && n >= 0 && n <= this.max))) return false;
    if (v.wk !== undefined && !(typeof v.wk === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.wk))) return false;
    if (v.b !== undefined && (!v.b || typeof v.b !== 'object' || Array.isArray(v.b) || !Object.entries(v.b).every(([id, n]) => this.ware(id) && Number.isInteger(n) && n >= 0 && n <= this.ware(id).week))) return false;
    return true;
  },
};

// ---------------------------------------------------------------------------------------------------- PETEVO_UI
// Shown inside the Pets room (`cityPet` in gear-ui.js): petPage 'Evolve' (Gallery side button), aura behind every
// big pet picture (`petEvoAura`), stage badge on pet cards (`petEvoBadge`), Talent Shop wares (`petEvoWares`).
const PE_ROMAN = ['', 'I', 'II', 'III'];
function petEvoAura(id, extra = '', n = PetEvo.stage(S, id)) {
  if (!n) return '';
  const st = PetEvo.stages[n];
  return '<span class="pe-aura pe-s' + n + (extra ? ' ' + extra : '') + '" style="--pe:' + st.col + '" aria-hidden="true"><b></b>' + '<i></i>'.repeat(4 + n * 2) + '</span>';
}
function petEvoBadge(id) {
  const n = PetEvo.stage(S, id);
  return n ? '<i class="pe-badge" style="--pe:' + PetEvo.stages[n].col + '" title="' + PetEvo.stages[n].name + '">' + PE_ROMAN[n] + '</i>' : '';
}
function petEvoTile(c) {
  const name = c.kind === 'gold' ? 'Gold' : c.kind === 'shards' ? 'Shards' : WonderGear.bagItemById[c.id].name;
  const icon = c.kind === 'gold' ? uiIcon('gold') : c.kind === 'shards' ? '<img class="bag-ico" src="' + petPicture(item(c.id)) + '" alt="">' : bagIcon(c.id);
  const short = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 10000 ? Math.round(n / 1000) + 'k' : fmt(n);
  return '<span class="pe-tile' + (c.ok ? '' : ' low') + '" title="' + name + '">' + icon + '<small><b>' + short(c.have) + '</b>/' + short(c.need) + '</small></span>';
}
function petEvoView(p, strip) {
  const id = p.id, n = PetEvo.stage(S, id), st = PetEvo.stages[n], nx = PetEvo.next(S, id), owned = S.owned.includes(id);
  const [tag, key] = petRarity[p.rarity] || [p.rarity, 'r'], why = PetEvo.why(S, id);
  const atk = WonderGear.petAttack(S, id), nextAtk = nx ? Math.round(atk / st.atk * nx.atk) : atk;
  const track = '<div class="pe-track">' + PetEvo.stages.map((x, i) => '<span class="' + (i <= n ? 'on' : '') + (i === n + 1 ? ' nx' : '') + '" style="--pe:' + x.col + '"><i>' + (i ? PE_ROMAN[i] : '·') + '</i><small>' + x.name + '</small></span>').join('') + '</div>';
  const pct = x => Math.round((x - 1) * 100);
  const reqs = nx ? PetEvo.reqs(S, id).map(r => '<li class="' + (r.ok ? 'ok' : 'no') + '"><i>' + (r.ok ? '✓' : '✕') + '</i>' + r.label + ' <b>' + r.have + '</b> / ' + r.need + '</li>').join('') : '<li class="ok"><i>✓</i>Highest stage reached</li>';
  const stats = '<li>ATK <b>' + fmt(atk) + '</b>' + (nx ? ' → <b class="up">' + fmt(nextAtk) + '</b>' : '') + '</li><li>ATK bonus <b>+' + pct(st.atk) + '%</b>' + (nx ? ' → <b class="up">+' + pct(nx.atk) + '%</b>' : '') + '</li><li>Bolt power <b>+' + pct(st.bolt) + '%</b>' + (nx ? ' → <b class="up">+' + pct(nx.bolt) + '%</b>' : '') + '</li>';
  const next = nx ? '<div class="pe-next" style="--pe:' + nx.col + '">' + petEvoAura(id, 'pe-mini', n + 1) + '<img src="' + petPicture(p) + '" alt=""><small>Next · ' + nx.name + '</small></div>' : '';
  const head = '<div class="den-head"><em class="den-rarity den-' + key + '">' + tag + '</em><div><h2>' + esc(p.name) + '</h2><small>' + (owned ? st.name + (nx ? ' ▸ ' + nx.name : ' · fully evolved') : 'Not collected yet') + '</small></div><button class="pe-help" aria-label="How evolution works" onclick="petEvoHelp()">' + denPlain + '?</button></div>';
  return '<div class="den-stage den-solo pe-stage"><span class="den-glow"></span>' + petEvoAura(id) + '<img class="den-main" src="' + petPicture(p) + '" alt="' + esc(p.name) + '" draggable="false">' + next + '</div><div class="kit-plate den-plate">' + head + track
    + '<section class="pe-card"><ul class="pe-req">' + reqs + '</ul><ul class="pe-stats">' + stats + '</ul></section>'
    + (nx ? '<div class="pe-buy"><div class="pe-tiles">' + PetEvo.cost(S, id).map(petEvoTile).join('') + '</div><button class="pe-shop" onclick="petEvoShop()">' + denPlain + 'Shop</button></div>'
      + '<div class="pe-go">' + (why && owned ? '<small>' + why + '</small>' : '') + '<button class="den-gold" onclick="petEvoGo()" ' + (why ? 'disabled' : '') + '>' + denPlain + 'Evolve</button></div>' : '') + '</div>'
    + strip;
}
function petEvoGo() {
  const id = petFocus, p = item(id);
  if (!PetEvo.evolve(S, id)) { toast(PetEvo.why(S, id) || 'Cannot evolve now.'); return; }
  save(); cityPet();
  const n = PetEvo.stage(S, id), st = PetEvo.stages[n];
  if (typeof WonderGear.socialNote === 'function') WonderGear.socialNote(S, p.name + ' evolved to ' + st.name + '.');
  resultShow({ title: 'Evolved!', kicker: esc(p.name) + ' · ' + st.name, win: true, stars: n,
    body: '<div class="pe-won" style="--pe:' + st.col + '">' + petEvoAura(id) + '<img src="' + petPicture(p) + '" alt=""></div><p class="pr-note">ATK <b>+' + Math.round((st.atk - 1) * 100) + '%</b> · bolts <b>+' + Math.round((st.bolt - 1) * 100) + '%</b> · ATK now <b>' + fmt(WonderGear.petAttack(S, id)) + '</b></p>',
    buttons: [['Confirm', 'gold', '']] });
}
function petEvoHelp() {
  howPop('Pet Evolution', PetEvo.stages.slice(1).map((x, i) => [`<img class="hw-img" style="max-height:60px;filter:drop-shadow(0 0 5px ${x.col}) drop-shadow(0 0 ${6 + i * 5}px ${x.col})" src="${artPath('d1')}" alt="">`,
    PE_ROMAN[i + 1] + ' · ' + x.name + ' · Lv. ' + x.lv, '★' + x.stars + (x.reb ? ', rebirth ' + x.reb : '') + ' · ATK +' + Math.round((x.atk - 1) * 100) + '%, bolts +' + Math.round((x.bolt - 1) * 100) + '%']),
    'Spirit Embers and Mythic Plumes: guardians and the Talent Shop.');
}
function petEvoWares() {
  const st = WonderGear.talentState(S);
  return PetEvo.wares.map(w => { const it = WonderGear.bagItemById[w.id], left = PetEvo.left(S, w.id);
    return '<button class="den-ware pe-ware' + (left <= 0 || st.seals < w.seals ? ' den-off' : '') + '" onclick="petEvoWare(\'' + w.id + '\')">' + denPlain + '<b>' + it.name + (w.n ? ' ×' + w.n : '') + '</b><span class="den-wareart">' + bagIcon(w.id) + '</span><small>' + left + '/' + w.week + ' this week</small><em>' + denIcon('misc', 0, 4, 1) + fmt(w.seals) + '</em></button>'; }).join('');
}
function petEvoWare(id) {
  const w = PetEvo.ware(id), it = WonderGear.bagItemById[id], st = WonderGear.talentState(S), left = PetEvo.left(S, id);
  const max = Math.min(left, Math.floor(st.seals / w.seals));
  const why = left <= 0 ? 'Sold out this week (restock Monday 00:00 UTC).' : st.seals < w.seals ? 'Not enough talent seals.' : '';
  popup('<div class="den-item"><div class="den-item-head">' + bagIcon(id) + '<div><b>' + it.name + (w.n ? ' ×' + w.n : '') + '</b><small>Type: <u>' + it.kind + '</u></small><small>You have: ' + WonderGear.bagCount(S, id) + ' · left this week: ' + left + '/' + w.week + '</small></div></div>'
    + '<h3>◆ Item Description</h3><p>' + it.text + '</p>' + (why ? '<p class="den-why">' + why + '</p>' : '')
    + '<div class="den-actions"><button class="den-gold" onclick="petEvoBuy(\'' + id + '\')" ' + (why ? 'disabled' : '') + '>' + denPlain + 'Buy · ' + denIcon('misc', 0, 4, 1) + fmt(w.seals) + '</button>' + (max > 1 ? '<button class="den-gold" onclick="petEvoBuyAll(\'' + id + '\')">' + denPlain + 'Buy ' + max + ' · ' + denIcon('misc', 0, 4, 1) + fmt(w.seals * max) + '</button>' : '') + '</div></div>');
}
// everything the seals and the week still allow, in one tap
function petEvoBuyAll(id) { let n = 0; while (PetEvo.buy(S, id)) n++; if (!n) return; save(); $('#modal')?.close?.(); cityPet(); toast('+' + fmt(n * (PetEvo.ware(id).n || 1)) + ' ' + WonderGear.bagItemById[id].name); }
function petEvoShop() {
  const st = WonderGear.talentState(S);
  popup('<div class="pe-pop"><h2>Pet materials</h2><p class="pe-seals">' + denIcon('misc', 0, 4, 1) + '<b>' + fmt(st.seals) + '</b> talent seals</p><div class="pe-rows">'
    + PetEvo.wares.map(w => { const it = WonderGear.bagItemById[w.id], left = PetEvo.left(S, w.id), off = left <= 0 || st.seals < w.seals;
      return '<div class="pe-wrow">' + bagIcon(w.id) + '<span><b>' + it.name + (w.n ? ' ×' + w.n : '') + '</b><small>You have ' + WonderGear.bagCount(S, w.id) + ' · ' + left + '/' + w.week + ' left this week</small></span><button class="den-gold" ' + (off ? 'disabled' : '') + ' onclick="petEvoBuy(\'' + w.id + '\',true)">' + denPlain + denIcon('misc', 0, 4, 1) + fmt(w.seals) + '</button></div>'; }).join('')
    + '</div><p class="pe-small">Restock every Monday 00:00 UTC. Talent seals come from guardians, Seal Satchels and the Fragment exchange.</p></div>');
  $('#modal').classList.add('bw-pop', 'sk-pop');
}
function petEvoBuy(id, shop) {
  if (!PetEvo.buy(S, id)) { toast(PetEvo.left(S, id) <= 0 ? 'Sold out this week.' : 'Not enough talent seals.'); return; }
  save(); cityPet(); toast('+' + (PetEvo.ware(id).n || 1) + ' ' + WonderGear.bagItemById[id].name);
  if (shop) petEvoShop(); else petEvoWare(id);
}
