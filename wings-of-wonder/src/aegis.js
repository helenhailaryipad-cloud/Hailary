'use strict';
// Aegis room (2026-12-06, user photos of the reference's Shield page, no text: "T91 1-star Antique Shield", Shield HP bar, three
// elixirs Yang (Shield HP +2,000) / Taiji (Shield HP +2,000, DEF +48, Shield HP +2%) / Yin (DEF +48) with limits 1,600 at T91,
// a step ATK 107 / HP 4,350 / ARP 97 / DEF 97 / Shield HP 350, Shield Essence +10 Blessing Points, progress 700/920, a Skill
// button and a "Ranking Rush" badge "Current Ranking 10 · No.2: use 392 more Shield Essence"). Built from the Hallowed Bow room,
// own names, art and numbers (flat ~1/40). Shield HP is the real dungeon barrier (gear-ui stat help).
// - Upgrade: steps 0-1000; ten steps = one tier, a step lights a star ("T12 4-star"). Aegis Essence +10 points, `need(lv)` 101 +
//   9 x tier (T91: 920 like the photo). Elixirs Sunward (Shield HP), Moonward (DEF), Twilight (both + Shield HP Bonus .1%), each up
//   to 18 x tier. Five skills (Skill button) at T2 / T6 / T16 / T30 / T51. Companion Privilege +7%.
// - Ranking Rush: Aegis Essence used in the UTC week (Monday) against 20 AI aegis keepers (seeded, they grow through the week);
//   the badge names her place and how much more passes the next one; the place is mailed once when the week turns (`roll`).
// - Morphing: SSR Glacier Ward, Rosethorn Bulwark (guardians, Aegis Bastion); UR Sunlion Aegis, Abyssal Carapace (Star Rites
//   band `relic`); first copy = full stats, every star the flat stats again, DMG Reduction +20% / +15%. Hornwood Aegis is free.
// Optional save `S.aegis {lv, pts, f{elixir: used}, ms{look: stars}, look, rk{w, n}, rw}` (`AegisRoom.valid`). UI below AEGIS_UI.
// All numbers are placeholders.
const AegisRoom = {
  maxLv: 1000, ess: 'agEssence', essPts: 10,
  tier(lv) { return Math.floor(lv / 10) + 1; },
  star(lv) { return lv % 10; },
  need(lv) { return 101 + 9 * this.tier(lv); },
  perLv: { attack: 2.7, health: 110, penetration: 2.4, defense: 2.4, shieldHealth: 9 },
  souls: [
    { id: 'agSun', name: 'Sunward Elixir', give: { shieldHealth: 50 }, cap: lv => 18 * (Math.floor(lv / 10) + 1) },
    { id: 'agDual', name: 'Twilight Elixir', give: { shieldHealth: 50, defense: 1.2 }, shieldPct: .1, cap: lv => 18 * (Math.floor(lv / 10) + 1) },
    { id: 'agMoon', name: 'Moonward Elixir', give: { defense: 1.2 }, cap: lv => 18 * (Math.floor(lv / 10) + 1) }],
  skills: [
    { id: 'dome', name: 'Azure Dome', at: 10, fx: { shieldHealth: 200 }, text: 'A dome of light rises the moment a fight begins.' },
    { id: 'mirror', name: 'Mirror Ward', at: 50, fx: { damageReduction: .3 }, text: 'The shield turns part of every blow aside.' },
    { id: 'mend', name: 'Verdant Mending', at: 150, fx: { healthPercent: .5 }, text: 'Green light seeps from the shield and closes wounds.' },
    { id: 'thorns', name: 'Thorned Bulwark', at: 290, fx: { defensePercent: .8 }, text: 'Spikes of silver answer every strike.' },
    { id: 'citadel', name: 'Radiant Citadel', at: 500, fx: { health: 1500, defense: 30 }, text: 'A wall of light stands between her and the foe.' }],
  skillStep: 50, skillMax: 10, privPct: 7,
  basic: { id: 'oak', name: 'Hornwood Aegis' },
  looks: [
    { id: 'glacier', name: 'Glacier Ward', item: 'agGlacier', rar: 'SSR', stats: { health: 600, defense: 15, shieldHealth: 60, damageReduction: .5 } },
    { id: 'rose', name: 'Rosethorn Bulwark', item: 'agRose', rar: 'SSR', stats: { health: 700, defense: 12, shieldHealth: 50, damageReduction: .6 } },
    { id: 'sunlion', name: 'Sunlion Aegis', item: 'agSunlion', rar: 'UR', stats: { health: 1000, defense: 25, shieldHealth: 100, damageReduction: 1 } },
    { id: 'abyss', name: 'Abyssal Carapace', item: 'agAbyss', rar: 'UR', stats: { health: 1200, defense: 20, shieldHealth: 120, damageReduction: .9 } }],
  starMax: 10, starStep: 1,
  stepBy: { SSR: { damageReduction: .2 }, UR: { damageReduction: .15 } },
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { SSR: [1, 1, 2, 2, 3, 4, 6, 8, 10, 10], UR: [1, 2, 2, 2, 3, 3, 4, 4, 5, 5] },
  from: { SSR: 'dungeon guardians and Aegis Bastion (Gameplay, Material)', UR: 'Star Rites (Starfall Vault, Celestial Bloom)' },
  hall: { agSun: [2, 3, 4, 6], agMoon: [2, 3, 4, 6], agGlacier: [[.06, .09, .13, .18]], agRose: [[.03, .05, .08, .12]] },
  // Ranking Rush
  week0: Date.UTC(2026, 10, 30), weekMs: 7 * 864e5, rushAi: 20,
  rushNames: ['Brannoc', 'Ysolde', 'Tamsin', 'Halvard', 'Corisande', 'Edric', 'Mireille', 'Oswin', 'Lysander', 'Fenna', 'Gideon', 'Rowena', 'Thibault', 'Elowen', 'Caspian', 'Isolde', 'Aldric', 'Seraphine', 'Bastian', 'Linnea'],
  rushPay: [[1, { agDual: 20, agEssence: 200 }], [3, { agDual: 10, agEssence: 120 }], [10, { agDual: 5, agEssence: 60 }], [21, { agEssence: 30 }]],
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.aegis; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.aegis ??= {}; const v = s.aegis; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  stars(s, id) { return this.data(s).ms?.[id] || 0; },
  look(s) { const l = this.data(s).look; return l && this.stars(s, l) ? l : this.basic.id; },
  lookName(id) { return id === this.basic.id ? this.basic.name : (this.getLook(id) || {}).name || this.basic.name; },
  skillLv(lv, k) { return lv < k.at ? 0 : Math.min(this.skillMax, 1 + Math.floor((lv - k.at) / this.skillStep)); },
  soul(id) { return this.souls.find(f => f.id === id); },
  getLook(id) { return this.looks.find(m => m.id === id || m.item === id); },
  need2(id, st) { const m = this.getLook(id); return st < this.starMax ? this.ascNeed[m.rar][st] : 0; },
  privOn(s) { return typeof CompUp !== 'undefined' && CompUp.privOn(s); },
  pct(s) { return this.privOn(s) ? this.privPct : 0; },
  shieldPct(s) { const h = this.souls.find(f => f.shieldPct); return Math.round(this.used(s, h.id) * h.shieldPct * 100) / 100; },
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    add(this.perLv, lv); for (const f of this.souls) add(f.give, this.used(s, f.id));
    const m = 1 + this.pct(s) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * (k === 'shieldHealth' ? 1 + this.shieldPct(s) / 100 : 1) * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); for (const [key, x] of Object.entries(k.fx)) if (n) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  // star 1 = the full stats, every further star +20% of them
  lookStats(id, st) { const m = this.getLook(id), out = {}; for (const [k, n] of Object.entries(m.stats)) out[k] = st ? Math.round(n * (1 + this.step(id, k) * (st - 1)) * 100) / 100 : 0; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.aegis) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Aegis Essence. Aegis Bastion (Gameplay, Material) gives it.'; return ''; },
  upgrade(s) {
    if (this.upgradeWhy(s)) return 0;
    const v = this.state(s), lv0 = v.lv; let spent = 0;
    while (v.lv === lv0 && v.lv < this.maxLv && this.have(s, this.ess) > 0) {
      this.take(s, this.ess, 1); spent++; v.pts += this.essPts; this.rushAdd(s, 1);
      while (v.lv < this.maxLv && v.pts >= this.need(v.lv)) { v.pts -= this.need(v.lv); v.lv++; }
    }
    if (v.lv >= this.maxLv) v.pts = 0;
    return spent;
  },
  soulLeft(s, id) { const f = this.soul(id); return f ? Math.max(0, f.cap(this.level(s)) - this.used(s, id)) : 0; },
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown elixir.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Aegis tier for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown shield.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies' : ' copy') + ': ' + this.from[m.rar] + '.'; return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getLook(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, this.need2(m.id, st)); v.ms[m.id] = st + 1; if (!st && !v.look) v.look = m.id;
    return true;
  },
  wear(s, id) { if (id !== this.basic.id && !this.stars(s, id)) return false; this.state(s).look = id; return true; },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && this.have(s, this.ess) > 0) return true;
    if (this.souls.some(f => !this.soulWhy(s, f.id))) return true;
    return this.looks.some(m => !this.ascWhy(s, m.id));
  },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!int(v.lv) || v.lv > this.maxLv || !int(v.pts) || (v.lv < this.maxLv ? v.pts >= this.need(v.lv) : v.pts !== 0)) return false;
    if (!v.f || typeof v.f !== 'object' || !Object.entries(v.f).every(([k, n]) => this.soul(k) && int(n) && n <= this.soul(k).cap(v.lv))) return false;
    if (!v.ms || typeof v.ms !== 'object' || !Object.entries(v.ms).every(([k, n]) => this.looks.some(m => m.id === k) && int(n) && n >= 1 && n <= this.starMax)) return false;
    if (v.look !== undefined && !(v.look === this.basic.id || v.ms[v.look])) return false;
    if (v.rk !== undefined && (!v.rk || typeof v.rk !== 'object' || !int(v.rk.w) || !int(v.rk.n))) return false;
    if (v.rw !== undefined && !int(v.rw)) return false;
    return true;
  },
  // ---- Ranking Rush (Aegis Essence used this UTC week)
  week(now) { return Math.max(0, Math.floor((now - this.week0) / this.weekMs)); },
  rushOf(s, now = Date.now()) { const r = this.data(s).rk; return r && r.w === this.week(now) ? r.n : 0; },
  rushAdd(s, n, now = Date.now()) { const v = this.state(s), w = this.week(now); this.roll(s, now); if (!v.rk || v.rk.w !== w) v.rk = { w, n: 0 }; v.rk.n += n; },
  // AI keepers: each has a seeded weekly total and reaches it over the week (a little faster early on)
  aiTotal(w, i) { let x = (w * 977 + i * 131 + 7) % 2147483647; for (let k = 0; k < 3; k++) x = (x * 48271) % 2147483647; return Math.round(60 + (x / 2147483647) ** 1.6 * 2400); },
  rushField(now = Date.now()) {
    const w = this.week(now), f = Math.min(1, Math.max(0, (now - this.week0 - w * this.weekMs) / this.weekMs));
    return this.rushNames.slice(0, this.rushAi).map((name, i) => ({ name, n: Math.round(this.aiTotal(w, i) * Math.sqrt(f)) })).sort((a, b) => b.n - a.n);
  },
  rushRank(s, now = Date.now()) {
    const n = this.rushOf(s, now), f = this.rushField(now), above = f.filter(x => x.n >= n && (n === 0 || x.n > n));
    const rank = above.length + 1, next = rank > 1 ? above[above.length - 1] : null;
    return { rank, n, more: next ? next.n - n + 1 : 0, field: f };
  },
  rushReward(rank) { const r = this.rushPay.find(([top]) => rank <= top); return r ? r[1] : null; },
  // when the week turns: mail the old week's place once (only if she used essence)
  roll(s, now = Date.now()) {
    const v = this.data(s), r = v.rk; if (!r || r.w >= this.week(now) || (v.rw !== undefined && v.rw >= r.w)) return null;
    const end = this.week0 + (r.w + 1) * this.weekMs - 1, f = this.rushNames.map((_, i) => this.aiTotal(r.w, i)).filter(n => n >= r.n);
    const rank = r.n ? f.length + 1 : 0; this.state(s).rw = r.w;
    const items = rank ? this.rushReward(rank) : null;
    if (items && globalThis.WonderGear?.mailGift) globalThis.WonderGear.mailGift(s, { title: 'Ranking Rush: No.' + rank, from: 'Aegis Warden', text: 'The week\'s Ranking Rush is over: you used ' + r.n + ' Aegis Essence and finished No.' + rank + ' among the aegis keepers.', items });
    return { rank, n: r.n, items, end };
  },
};
if (typeof module !== 'undefined') module.exports = AegisRoom;

// ---------------------------------------------------------------------------------------------------- AEGIS_UI
// Screen `aegisRoom`: the rooms' look (wg-* / sf-*), title "T12 4-star <shield>" / "N-star <shield>", the shield big, Ranking Rush
// badge, Skill button, Transform, Privilege Bonus; Upgrade (Shield HP bar, elixirs, stats ▲, progress bar, essence); Morphing (SSR /
// UR). Joined to Wings / Soulforge / Hallowed Bow by `sfSwitch`.
let agTab = 'up', agRar = 'SSR', agSel = '', agFrom = 'home';
function aegisRoomOpen(tab, from) { if (tab) agTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'aegisRoom') agFrom = roomFromOf(here) || from || here || 'home'; go('aegisRoom'); }
function aegisBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay'].includes(agFrom) ? agFrom : 'home'); }
function agArt(id) { return artPath('aegis-' + id); }
function agTS(lv) { return 'T' + AegisRoom.tier(lv) + ' ' + AegisRoom.star(lv) + '-star'; }
function agSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('aegis-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function showAegisRoom() {
  aegisRushState();
  const lv = AegisRoom.level(S), v = AegisRoom.data(S), all = wgCP(AegisRoom.bonus(S));
  if (agTab === 'morph' && !AegisRoom.looks.some(m => m.id === agSel && m.rar === agRar)) { const l = AegisRoom.looks.filter(m => m.rar === agRar); agSel = (l.find(m => AegisRoom.stars(S, m.id)) || l[0]).id; }
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="aegisBack()" aria-label="Back">‹</button><b class="wg-ribbon">Aegis</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('crystals')}${fmt(S.scales || 0)}</span></div>`;
  const m = agTab === 'morph' ? AegisRoom.getLook(agSel) : null, st = m ? AegisRoom.stars(S, m.id) : 0, shown = m ? m.id : AegisRoom.look(S);
  const title = m ? `${st ? st + '-star ' : ''}${m.name}` : `${agTS(lv)} ${AegisRoom.lookName(shown)}`;
  const lit = m ? st : AegisRoom.star(lv), starRow = `<div class="wg-stars">${Array.from({ length: 10 }, (_, i) => `<i class="${i < lit ? 'on' : ''}">★</i>`).join('')}</div>`;
  const worn = AegisRoom.look(S) === shown, owns = shown === AegisRoom.basic.id || AegisRoom.stars(S, shown);
  const stage = `<div class="wg-stage sf-stage"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(m ? wgCP(AegisRoom.lookStats(m.id, Math.max(1, st))) : all)}</b><img class="wg-art sf-art" src="${agArt(shown)}" alt="">${agRushBadge()}
    <div class="wg-side"><button class="ag-skill" onclick="agSkills()">${denPlain}${agSkillIcon(0)}<span>Skill</span></button>${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="agWear('${shown}')">${denPlain}<span>${worn ? 'Shown' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${AegisRoom.privOn(S) ? 'on' : ''}" onclick="${AegisRoom.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${AegisRoom.privPct}%</b><em>${AegisRoom.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = agTab === 'morph' ? agMorphPanel() : agUpPanel(lv, v);
  $('#main').innerHTML = `<section class="wg-room sf-room ag-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${agTab === 'up' ? 'on' : ''}" onclick="agTab='up';showAegisRoom()">${denPlain}Upgrade${AegisRoom.level(S) < AegisRoom.maxLv && AegisRoom.have(S, AegisRoom.ess) || AegisRoom.souls.some(f => !AegisRoom.soulWhy(S, f.id)) ? '<i class="wg-dot"></i>' : ''}</button><button class="${agTab === 'morph' ? 'on' : ''}" onclick="agTab='morph';showAegisRoom()">${denPlain}Morphing${AegisRoom.looks.some(x => !AegisRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button></div>${sfSwitch('aegis')}</section>`;
}
function agUpPanel(lv, v) {
  const now = AegisRoom.growth(S, lv), next = lv < AegisRoom.maxLv ? AegisRoom.growth(S, lv + 1) : null, need = AegisRoom.need(lv), pts = v.pts || 0;
  const skills = AegisRoom.skills.map((k, i) => { const n = AegisRoom.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="agSkill(${i})" aria-label="${k.name}">${denPlain}${agSkillIcon(i)}<small>Lv.${n || k.at}</small></button>`; }).join('');
  const souls = AegisRoom.souls.map(f => { const due = !AegisRoom.soulWhy(S, f.id); return `<button class="wg-fe" onclick="agSoul('${f.id}')">${denPlain}${bagIcon(f.id)}<small>Lv:${fmt(AegisRoom.used(S, f.id))}</small>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(AegisRoom.perLv).map(k => `<li><span>${WG_STAT[k] || k}</span><b>${wgVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${wgVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const why = AegisRoom.upgradeWhy(S), ess = AegisRoom.have(S, AegisRoom.ess);
  const sh = Math.round(stats().shieldHealth || 0);
  return `<div class="wg-panel"><div class="wg-row1"><div class="ag-bar"><i class="wg-bar"><s style="width:100%"></s><b>${fmt(sh)} / ${fmt(sh)}</b></i><p>Shield HP: a barrier at the start of every dungeon fight, taken before her HP${AegisRoom.shieldPct(S) ? ' · Twilight Elixirs +' + AegisRoom.shieldPct(S) + '%' : ''}.</p></div><div class="wg-feathers">${souls}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}</ul>
    <div class="wg-lv"><p><b>${agTS(lv)}</b><span>${lv >= AegisRoom.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= AegisRoom.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${AegisRoom.ess}')">${denPlain}${bagIcon(AegisRoom.ess)}<b>${fmt(ess)}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="agUpgrade()">${denPlain}Upgrade</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Each Aegis Essence: +${AegisRoom.essPts} Blessing Points</p>`}</div></div></div>`;
}
function agMorphPanel() {
  const tabs = `<div class="wg-rar">${['SSR', 'UR'].map(r => `<button class="${agRar === r ? 'on' : ''}" onclick="agRar='${r}';agSel='';showAegisRoom()">${denPlain}${r}${AegisRoom.looks.some(x => x.rar === r && !AegisRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  const m = AegisRoom.getLook(agSel), st = AegisRoom.stars(S, m.id), have = AegisRoom.have(S, m.item), need = AegisRoom.need2(m.id, st);
  const now = AegisRoom.lookStats(m.id, Math.max(1, st)), up = st && st < AegisRoom.starMax;
  const list = AegisRoom.looks.filter(x => x.rar === agRar);
  const cards = list.map(x => { const i = AegisRoom.looks.indexOf(x); const s2 = AegisRoom.stars(S, x.id); return `<button class="wg-card sf-card r-${x.rar.toLowerCase()} ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="agSel='${x.id}';showAegisRoom()">${denPlain}<i class="wg-rr">${x.rar}</i>${AegisRoom.look(S) === x.id ? '<i class="wg-used">shown</i>' : ''}<img src="${agArt(x.id)}" alt=""><b>${x.name}</b><small>${s2 ? s2 + '★' : x.rar === 'SSR' ? 'Dungeon drop' : 'Star Rites'}</small>${!AegisRoom.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(m.stats).map(k => `<li><span>${WG_STAT[k] || k}</span><b>${st ? wgVal(k, now[k]) : '+' + wgVal(k, now[k])}</b>${up ? `<em>▲ ${wgVal(k, m.stats[k] * AegisRoom.step(m.id, k))}</em>` : ''}</li>`).join('');
  const why = AegisRoom.ascWhy(S, m.id);
  return `<div class="wg-panel">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + AegisRoom.starMax + ' ★' : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="agAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     <p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Each star adds more of its stats' : 'Activates it for good: its full stats')}</p></div></div></div>`;
}
function agUpgrade() { const lv0 = AegisRoom.level(S), n = AegisRoom.upgrade(S); if (!n) return toast(AegisRoom.upgradeWhy(S) || 'Nothing to do'); save(); showAegisRoom(); toast(AegisRoom.level(S) > lv0 ? agTS(AegisRoom.level(S)) + '!' : '+' + n * AegisRoom.essPts + ' Blessing Points'); }
function agAscend(id) {
  const st0 = AegisRoom.stars(S, id); if (!AegisRoom.ascend(S, id)) return toast(AegisRoom.ascWhy(S, id));
  save(); showAegisRoom(); const m = AegisRoom.getLook(id);
  resultShow({ title: st0 ? 'Star Lit!' : 'Shield Activated!', kicker: m.name, stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${agArt(id)}" alt=""><p>${st0 + 1} / ${AegisRoom.starMax} ★ · ⚔ ${fmt(wgCP(AegisRoom.lookStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function agWear(id) { if (!AegisRoom.wear(S, id)) return toast('Not activated yet'); save(); showAegisRoom(); toast(AegisRoom.lookName(id) + ' shown'); }
function agSoul(id) {
  const f = AegisRoom.soul(id), it = WonderGear.bagItemById[id], have = AegisRoom.have(S, id), left = AegisRoom.soulLeft(S, id), why = AegisRoom.soulWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${WG_STAT[k] || k} +${wgVal(k, n)}`).join(', ') + (f.pct ? `, Shield HP Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(AegisRoom.used(S, id))}/${fmt(f.cap(AegisRoom.level(S)))}</small></div></div>
   <p>Each one, for good: <b>${gv}</b>. The higher the Aegis tier, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Aegis Bastion (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="agFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="agFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function agFeed(id, n) { const k = AegisRoom.useSoul(S, id, n); if (!k) return toast(AegisRoom.soulWhy(S, id)); save(); $('#modal').close(); showAegisRoom(); toast('Used ' + k + ' × ' + AegisRoom.soul(id).name); }
function agSkill(i) {
  const k = AegisRoom.skills[i], lv = AegisRoom.level(S), n = AegisRoom.skillLv(lv, k), fx = (m) => Object.entries(k.fx).map(([key, x]) => `${WG_STAT[key] || key} +${wgVal(key, x * m)}`).join(', ');
  const nextAt = n ? (n < AegisRoom.skillMax ? k.at + n * AegisRoom.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${agSkillIcon(i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + AegisRoom.skillMax : 'Opens at ' + agTS(k.at)}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at ${agTS(nextAt)}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}
function roomFromOf(here) { return here === 'wingRoom' ? wingFrom : here === 'soulRoom' ? sfFrom : here === 'aegisRoom' ? agFrom : ''; }
// Skill button: the five skills in one card
function agSkills() {
  const lv = AegisRoom.level(S);
  const rows = AegisRoom.skills.map((k, i) => { const n = AegisRoom.skillLv(lv, k); return `<button class="ag-skrow ${n ? '' : 'off'}" onclick="agSkill(${i})">${denPlain}${agSkillIcon(i)}<span><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + AegisRoom.skillMax : 'Opens at ' + agTS(k.at)}</small></span></button>`; }).join('');
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${agSkillIcon(0)}<div><b>Aegis Skills</b><small>They open and rise with the Aegis tier</small></div></div><div class="ag-sklist">${rows}</div></div>`);
  $('#modal').classList.add('bw-pop');
}
// Ranking Rush badge and card
function agRushBadge() {
  const r = AegisRoom.rushRank(S);
  return `<button class="ag-rush" onclick="agRush()">${denPlain}<small>Ranking Rush</small><b>${r.n ? 'Current Ranking: ' + r.rank : 'Not ranked yet'}</b><em>${r.rank > 1 ? 'No.' + (r.rank - 1) + ': use ' + fmt(r.more) + ' more Aegis Essence' : r.n ? 'You lead this week!' : 'Use Aegis Essence to join'}</em></button>`;
}
function agRush() {
  const r = AegisRoom.rushRank(S), me = { name: S.name || 'You', n: r.n, me: true };
  const list = [...r.field.map(x => ({ ...x }))]; list.splice(r.rank - 1, 0, me);
  const rows = list.slice(0, 21).map((x, i) => `<li class="${x.me ? 'me' : ''}"><i>${i + 1}</i><span>${x.name}${x.me ? '' : ' <small>AI</small>'}</span><b>${fmt(x.n)}</b></li>`).join('');
  const pay = AegisRoom.rushPay.map(([top, it], k) => { const from = k ? AegisRoom.rushPay[k - 1][0] + 1 : 1; return `<p class="wg-small">No.${from}${top > from ? '-' + top : ''}: ${Object.entries(it).map(([id, n]) => WonderGear.bagItemById[id].name + ' ×' + n).join(', ')}</p>`; }).join('');
  const left = AegisRoom.week0 + (AegisRoom.week(Date.now()) + 1) * AegisRoom.weekMs - Date.now();
  popup(`<div class="wg-pop"><div class="wg-ph r-r">${bagIcon(AegisRoom.ess)}<div><b>Ranking Rush</b><small>Aegis Essence used this week · ends in ${Math.floor(left / 864e5)}d ${Math.floor(left % 864e5 / 36e5)}h</small></div></div>
   <ol class="ag-rlist">${rows}</ol><p><b>Weekly rewards (by mail)</b></p>${pay}</div>`);
  $('#modal').classList.add('bw-pop');
}
function aegisRushState() { if (typeof AegisRoom === 'undefined' || !S) return; const r = AegisRoom.roll(S); if (r && r.items) { save(); toast('Ranking Rush: No.' + r.rank + ' · rewards in the mail'); } }
