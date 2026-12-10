'use strict';
// Guild Warehouse (2026-12-02). Own names and wording. A shared store of spare equipment for her guild: she donates spare
// Purple, Orange and 2-Star Red pieces she does not wear (guild contribution by quality and tier) and withdraws pieces
// for contribution (`withdrawDaily` a UTC day). Her AI guildmates (labelled AI) deposit and take pieces on a schedule
// seeded by the guild id and the UTC day, applied lazily from the clock (`advance`), so the store is never empty. A piece
// keeps its slot, tier, quality, enhancement and gems; a withdrawn piece is made by the same helper as a dungeon drop
// (`WonderGear.addDrop`, new uid). Leaving the guild keeps nothing of it. Rules first (pure), UI below GVAULT_UI.
// All numbers are placeholders.
const GuildVault = {
  ranks: [1, 2, 3],                      // Purple, Orange (2★), 2-Star Red (places on WonderGear.gearRanks)
  give: { 1: 10, 2: 30, 3: 90 },         // contribution for a donated T1 piece, by quality
  tierStep: .25,                         // +25% per tier above T3 (no T1 / T2 gear)
  priceMul: 3,                           // withdraw price = donation reward x 3
  withdrawDaily: 3,
  capBase: 20, capStep: 4,               // capacity = 20 + 4 x guild level (max level 10 -> 60)
  aiIn: [3, 5], aiOut: [1, 2],           // AI deposits / withdrawals a UTC day (range)
  aiRanks: [[1, .6], [2, .32], [3, .08]],// quality of an AI deposit
  seedDays: 4,                           // a new warehouse starts with the AI deposits of the last four days
  catchDays: 7,                          // at most this many days are played back after a long absence
  logMax: 20, gearMax: 80,
  dayMs: 864e5,
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  gear() { return globalThis.WonderGear; },
  folkName(id) { const r = this.gear(), f = r && r.socialById ? r.socialById[id] : null; return f ? f.name : 'A guildmate'; },
  members(s) { return s.guild && Array.isArray(s.guild.members) ? s.guild.members : []; },
  level(s) { const r = this.gear(), g = r.guildState(s); return g ? g.lv : 1; },
  cap(lv) { return this.capBase + this.capStep * Math.max(1, Math.min(10, lv || 1)); },
  capMax() { return this.cap(10); },
  tierOf(tp) { return this.gear().catalog[tp].tier; },
  reward(tp, r) { return Math.round(this.give[r] * (1 + this.tierStep * Math.max(0, this.tierOf(tp) - 3))); },
  price(tp, r) { return this.reward(tp, r) * this.priceMul; },
  // A warehouse record as an equipment entry (for tiles, cards and stats).
  entry(x) { return { uid: 0, template: x.tp, enhance: x.e, stars: this.gear().gearRanks[x.r].stars, gems: x.g, rank: x.r }; },
  fresh(gid, now) { return { gid, items: [], day: this.day(now), took: 0, ai: Math.floor(now / this.dayMs) * this.dayMs - this.seedDays * this.dayMs, log: [] }; },
  // Her warehouse for her current guild (null without a guild). Leaving the guild keeps nothing.
  state(s, now = Date.now()) {
    const gid = s.guild && s.guild.id || '';
    if (!gid) { if (s.gvault) delete s.gvault; return null; }
    let v = s.gvault && typeof s.gvault === 'object' && s.gvault.gid === gid ? s.gvault : null;
    if (!v) v = this.fresh(gid, now);
    s.gvault = v;
    const d = this.day(now); if (v.day !== d) { v.day = d; v.took = 0; }
    this.advance(s, v, now);
    return v;
  },
  // The AI moments of one UTC day (start = 00:00 UTC of that day): fixed by the guild and the day.
  events(s, gid, start) {
    const r = this.rng(this.hash(gid + '|vault|' + this.day(start))), out = [], R = this.gear();
    const nIn = this.aiIn[0] + Math.floor(r() * (this.aiIn[1] - this.aiIn[0] + 1)), nOut = this.aiOut[0] + Math.floor(r() * (this.aiOut[1] - this.aiOut[0] + 1));
    const top = Math.max(1, Math.min(R.maxTier, R.unlockedTier(s)));
    for (let k = 0; k < nIn; k++) {
      const t = start + Math.floor(r() * this.dayMs), who = r(), slot = R.slots[Math.floor(r() * R.slots.length)].id, tier = Math.max(3, top - Math.floor(r() * 2));
      let x = r(), rank = this.aiRanks[0][0]; for (const [q, p] of this.aiRanks) { x -= p; if (x < 0) { rank = q; break; } }
      out.push({ t, k: 'in', who, id: 'a' + this.day(start).replace(/-/g, '') + '-' + k, tp: slot + '-t' + tier, r: rank });
    }
    for (let k = 0; k < nOut; k++) out.push({ t: start + Math.floor(r() * this.dayMs), k: 'out', who: r(), pick: r() });
    return out.sort((a, b) => a.t - b.t);
  },
  note(v, x) { v.log.unshift(x); if (v.log.length > this.logMax) v.log.length = this.logMax; },
  advance(s, v, now) {
    const m = this.members(s);
    v.ai = Math.max(v.ai, now - this.catchDays * this.dayMs);
    if (!m.length || now <= v.ai) { v.ai = Math.max(v.ai, now); return v; }
    const cap = this.cap(this.level(s));
    for (let start = Math.floor(v.ai / this.dayMs) * this.dayMs; start <= now; start += this.dayMs) {
      for (const e of this.events(s, v.gid, start)) {
        if (e.t <= v.ai || e.t > now) continue;
        const who = m[Math.floor(e.who * m.length)];
        if (e.k === 'in') {
          if (v.items.length >= cap || v.items.some(x => x.id === e.id)) continue;
          v.items.push({ id: e.id, tp: e.tp, r: e.r, e: 0, g: 0, by: who, at: e.t });
          this.note(v, { t: e.t, who, k: 'in', tp: e.tp, r: e.r });
        } else {
          const ai = v.items.filter(x => x.by !== 'me');
          if (!ai.length) continue;
          const x = ai[Math.floor(e.pick * ai.length)];
          v.items.splice(v.items.indexOf(x), 1);
          this.note(v, { t: e.t, who, k: 'out', tp: x.tp, r: x.r });
        }
      }
    }
    v.ai = now;
    return v;
  },
  // Her spare pieces that can be donated (not worn, not in her own warehouse, not starter, Purple / Orange / 2-Star Red).
  spares(s) {
    const R = this.gear(), eq = R.state(s);
    return eq.items.filter(e => !e.starter && !e.stored && !R.equipped(eq, e.uid) && this.ranks.includes(R.gearRank(e)));
  },
  whyDonate(s, uid, now = Date.now()) {
    const R = this.gear(), v = this.state(s, now);
    if (!v) return 'Join a guild first.';
    const eq = R.state(s), e = eq.items.find(x => x.uid === uid);
    if (!e) return 'This piece is gone.';
    if (R.equipped(eq, e.uid)) return 'Take the piece off first: worn gear cannot be donated.';
    if (e.starter) return 'Starter gear cannot be donated.';
    if (e.stored) return 'Withdraw it from your own warehouse first.';
    if (!this.ranks.includes(R.gearRank(e))) return 'Only Purple, Orange and 2-Star Red pieces can be donated.';
    if (v.items.length >= this.cap(this.level(s))) return 'The guild warehouse is full.';
    return '';
  },
  donate(s, uid, now = Date.now()) {
    if (this.whyDonate(s, uid, now)) return null;
    const R = this.gear(), v = s.gvault, eq = R.state(s), e = eq.items.find(x => x.uid === uid), r = R.gearRank(e);
    const item = { id: 'u' + uid, tp: e.template, r, e: e.enhance, g: e.gems, by: 'me', at: now }, give = this.reward(e.template, r);
    if (v.items.some(x => x.id === item.id)) item.id += '.' + (now % 1e6);
    eq.items.splice(eq.items.indexOf(e), 1); s.equipment = eq;
    v.items.push(item);
    s.guild.contrib = (s.guild.contrib || 0) + give;
    this.note(v, { t: now, who: 'me', k: 'in', tp: e.template, r });
    return { give, item };
  },
  whyTake(s, id, now = Date.now()) {
    const v = this.state(s, now);
    if (!v) return 'Join a guild first.';
    const x = v.items.find(i => i.id === id);
    if (!x) return 'This piece is gone.';
    if (v.took >= this.withdrawDaily) return 'You have withdrawn ' + this.withdrawDaily + ' pieces today. More after 00:00 UTC.';
    if (this.gear().state(s).items.length >= this.gearMax) return 'Your equipment list is full.';
    if ((s.guild.contrib || 0) < this.price(x.tp, x.r)) return 'Not enough contribution.';
    return '';
  },
  take(s, id, now = Date.now()) {
    if (this.whyTake(s, id, now)) return null;
    const R = this.gear(), v = s.gvault, x = v.items.find(i => i.id === id), price = this.price(x.tp, x.r), t = R.catalog[x.tp];
    const entry = R.addDrop(s, t.tier, t.slot, x.r);
    if (!entry || entry.converted) return null;
    entry.enhance = x.e; entry.gems = x.g;
    v.items.splice(v.items.indexOf(x), 1); v.took++;
    s.guild.contrib -= price;
    this.note(v, { t: now, who: 'me', k: 'out', tp: x.tp, r: x.r });
    return { price, entry };
  },
  left(s, now = Date.now()) { const v = this.state(s, now); return v ? Math.max(0, this.withdrawDaily - v.took) : 0; },
  valid(v) {
    if (v === undefined) return true;
    const R = this.gear(), int = (n, max = 1e15) => Number.isSafeInteger(n) && n >= 0 && n <= max, str = (x, max) => typeof x === 'string' && x.length > 0 && x.length <= max;
    const tp = x => typeof x === 'string' && Object.hasOwn(R.catalog, x), rk = r => this.ranks.includes(r);
    const item = x => !!x && typeof x === 'object' && str(x.id, 24) && tp(x.tp) && rk(x.r) && int(x.e, 20) && int(x.g, 3) && str(x.by, 16) && int(x.at);
    const log = x => !!x && typeof x === 'object' && int(x.t) && str(x.who, 16) && ['in', 'out'].includes(x.k) && tp(x.tp) && rk(x.r);
    return !!v && typeof v === 'object' && !Array.isArray(v) && str(v.gid, 16) && Array.isArray(v.items) && v.items.length <= this.capMax() && v.items.every(item)
      && new Set(v.items.map(x => x.id)).size === v.items.length && typeof v.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.day)
      && int(v.took, this.withdrawDaily) && int(v.ai) && Array.isArray(v.log) && v.log.length <= this.logMax && v.log.every(log);
  },
};

// ==== GVAULT_UI =========================================================================================================
// Shown inside the Guild room as guildPage 'Warehouse' (screen cityGuild). Tabs in gvTab: store | give | log; the slot
// family filter in gvFam ('' = all, else a WonderGear.gearGroups name).
let gvTab = 'store', gvFam = '';
const gvN = n => (typeof fmt === 'function' ? fmt(n) : String(n));
const gvContrib = () => gldIcon(1);
function gvPop(html) { popup(`<div class="gw-pc ga-pc gv-pc">${html}</div>`); $('#modal').classList.add('bw-pop', 'sk-pop'); }
function gvGo(tab) { gvTab = tab; guildVaultRoom(); }
function gvFamPick(f) { gvFam = f; guildVaultRoom(); }
function gvWho(id) { return id === 'me' ? `<b class="ga-you">${esc(S.name)}</b>` : `${esc(GuildVault.folkName(id))} <small class="gw-ai">AI</small>`; }
function gvAgo(t) { const m = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return m < 1 ? 'just now' : m < 60 ? m + 'm ago' : m < 1440 ? Math.floor(m / 60) + 'h ago' : Math.floor(m / 1440) + 'd ago'; }
function gvQ(r) { const q = WonderGear.gearRanks[r]; return `<b class="gv-q" style="--rarity:${q.color}">${q.name}</b>`; }
function gvCell(entry, click, chip) { return `<div class="gv-cell">${equipmentCell(entry, { act: click })}<small>${chip}</small></div>`; }
function guildVaultRoom() {
  guildArtVars(); bagArtVars();
  if (typeof gaStop === 'function') gaStop();
  if (!S.guild) { guildPage = 'Info'; return cityGuild(); }
  const G = GuildVault, R = WonderGear, now = Date.now(), v = G.state(S, now), cap = G.cap(G.level(S));
  save();
  if (!['store', 'give', 'log'].includes(gvTab)) gvTab = 'store';
  const sc = document.querySelector('.gv-list'), keep = sc ? sc.scrollTop : 0;
  const tabs = `<div class="ga-tabs">${[['store', 'Warehouse'], ['give', 'Donate'], ['log', 'Log']].map(([k, n]) => `<button ${k === gvTab ? 'aria-current="page"' : ''} onclick="gvGo('${k}')">${denPlain}${n}</button>`).join('')}</div>`;
  const fam = R.gearGroups.includes(gvFam) ? gvFam : '', inFam = tp => !fam || R.gearGroup(tp) === fam;
  const filter = `<div class="gv-fams">${[['', 'All'], ...R.gearGroups.map(g => [g, g])].map(([k, n]) => `<button ${k === fam ? 'aria-pressed="true"' : ''} onclick="gvFamPick('${k}')">${denPlain}${n}</button>`).join('')}</div>`;
  let bar, body;
  if (gvTab === 'store') {
    const list = v.items.filter(x => inFam(x.tp)).sort((a, b) => b.r - a.r || G.tierOf(b.tp) - G.tierOf(a.tp) || b.at - a.at);
    bar = filter + `<p class="gv-line">Withdrawals today <b>${G.left(S, now)}/${G.withdrawDaily}</b> · pieces <b>${v.items.length}/${cap}</b></p>`;
    body = list.length ? `<div class="gv-grid">${list.map(x => gvCell(G.entry(x), `gvOpen('${x.id}')`, gvContrib() + gvN(G.price(x.tp, x.r)))).join('')}</div>`
      : `<div class="ga-empty">${bagIcon('gearbox')}<h3>Nothing here</h3><p>${fam ? 'No ' + esc(fam) + ' pieces in the warehouse right now.' : 'Your guildmates leave spare gear here through the day. Donate your own spare pieces for contribution.'}</p></div>`;
  } else if (gvTab === 'give') {
    const list = G.spares(S).filter(e => inFam(e.template)).sort((a, b) => R.gearOrder(R.gearRank(b)) - R.gearOrder(R.gearRank(a)) || R.catalog[b.template].tier - R.catalog[a.template].tier || a.uid - b.uid);
    bar = filter + `<p class="gv-line">Spare Purple, Orange and 2-Star Red pieces you do not wear · warehouse <b>${v.items.length}/${cap}</b></p>`;
    body = list.length ? `<div class="gv-grid">${list.map(e => gvCell(e, `gvGive(${e.uid})`, gvContrib() + '+' + gvN(G.reward(e.template, R.gearRank(e))))).join('')}</div>`
      : `<div class="ga-empty">${bagIcon('gearbox')}<h3>No spare pieces</h3><p>Purple, Orange and 2-Star Red pieces you do not wear can be donated. Guardians in the dungeons drop them.</p></div>`;
  } else {
    bar = `<p class="gv-line">The last ${G.logMax} deposits and withdrawals of the guild</p>`;
    body = v.log.length ? v.log.map(x => { const t = R.catalog[x.tp]; return `<div class="ga-row gv-logrow"><span class="gv-mini" style="--rarity:${R.gearRanks[x.r].color}">${gearArt(t)}</span><span><b>${gvWho(x.who)} ${x.k === 'in' ? 'deposited' : 'withdrew'}</b><small>T${t.tier} ${esc(t.name)} · ${R.gearRanks[x.r].name}</small></span><em class="${x.k === 'in' ? '' : 'done'}">${gvAgo(x.t)}</em></div>`; }).join('')
      : '<p class="ga-note">Nothing yet.</p>';
  }
  $('#main').innerHTML = `<section class="satchel gld ga-room gv-room">
  <div class="satchel-top"><strong>Guild Warehouse</strong>${sumChip(gvContrib(), S.guild.contrib || 0, 'Contribution')}<button class="ga-q" aria-label="Rules" onclick="gvRules()">${denPlain}?</button></div>
  ${tabs}<div class="gv-bar">${bar}</div><div class="ga-list gv-list">${body}</div>${guildNav()}</section>`;
  const list = document.querySelector('.gv-list'); if (list && keep) list.scrollTop = keep;
}
function gvCard(entry, head, lines, why, btn) {
  const R = WonderGear, t = R.catalog[entry.template], d = R.detail(entry);
  gvPop(`<div class="ga-phead gv-phead"><span class="gv-big">${equipmentCell(entry, { act: 'void 0' })}</span><div><h2>${esc(t.name)}</h2><p>${gvQ(R.gearRank(entry))} · Tier ${t.tier} · ${R.slots.find(s => s.id === t.slot).name}</p></div></div>
   ${head}<div class="gv-stats"><span class="gv-power">Gear Power <b>${gvN(d.power)}</b></span>${statLines(d.total)}</div>
   <div class="ga-plines">${lines}</div>${why ? `<p class="ga-why">${why}</p>` : ''}<div class="den-actions">${btn}</div>`);
}
function gvOpen(id) {
  const G = GuildVault, v = G.state(S), x = v && v.items.find(i => i.id === id);
  if (!x) { toast('This piece is gone.'); guildVaultRoom(); return; }
  const p = G.price(x.tp, x.r), why = G.whyTake(S, id);
  gvCard(G.entry(x), `<p class="sh-note">Deposited by ${gvWho(x.by)} · ${gvAgo(x.at)}${x.e ? ' · enhanced +' + x.e : ''}</p>`,
    `<span>Withdraw price<b class="ga-mybid">${gvContrib()}${gvN(p)}</b></span><span>Your contribution<b>${gvContrib()}${gvN(S.guild.contrib || 0)}</b></span><span>Withdrawals today<b>${G.left(S)}/${G.withdrawDaily}</b></span>`,
    why, `<button class="den-gold" ${why ? 'disabled' : ''} onclick="gvTake('${id}')">${denPlain}Withdraw · ${gvN(p)}</button>`);
}
function gvTake(id) {
  const r = GuildVault.take(S, id);
  if (!r) { toast(GuildVault.whyTake(S, id) || 'Not withdrawn.'); return; }
  save(); $('#modal').close(); guildVaultRoom();
  const t = WonderGear.catalog[r.entry.template];
  resultShow({ title: 'Withdrawn!', kicker: 'T' + t.tier + ' ' + esc(t.name) + ' is yours', stars: null, score: r.price, label: 'Contribution spent', win: true,
    body: `<div class="gv-won">${equipmentCell(r.entry, { act: 'void 0' })}<p class="gw-note">${gvQ(WonderGear.gearRank(r.entry))} · now in your equipment. Withdrawals left today: ${GuildVault.left(S)}.</p></div>`,
    buttons: [['Confirm', 'gold', '']] });
}
function gvGive(uid) {
  const G = GuildVault, R = WonderGear, e = R.state(S).items.find(x => x.uid === uid);
  if (!e) { toast('This piece is gone.'); guildVaultRoom(); return; }
  const why = G.whyDonate(S, uid), give = G.reward(e.template, R.gearRank(e));
  gvCard(e, `<p class="sh-note">The piece leaves your equipment and goes to the guild warehouse${e.enhance || e.gems ? ', with its enhancement and gems' : ''}.</p>`,
    `<span>You receive<b class="ga-mybid">${gvContrib()}+${gvN(give)}</b></span><span>Your contribution<b>${gvContrib()}${gvN(S.guild.contrib || 0)}</b></span>`,
    why, `<button class="den-gold" ${why ? 'disabled' : ''} onclick="gvDonate(${uid})">${denPlain}Donate · +${gvN(give)}</button>`);
}
function gvDonate(uid) {
  const r = GuildVault.donate(S, uid);
  if (!r) { toast(GuildVault.whyDonate(S, uid) || 'Not donated.'); return; }
  save(); $('#modal').close(); guildVaultRoom(); toast('Donated · +' + gvN(r.give) + ' contribution');
}
function gvRules() {
  const G = GuildVault, R = WonderGear;
  gvPop(`<h2>Guild Warehouse</h2><p>1. Donate spare ${G.ranks.map(r => R.gearRanks[r].name).join(', ')} pieces you do not wear. Each gives guild contribution by quality and tier (T1: ${G.ranks.map(r => G.give[r]).join(' / ')}, +${Math.round(G.tierStep * 100)}% a tier).</p>
  <p>2. Withdraw any piece for ${G.priceMul}× its donation value in contribution, up to ${G.withdrawDaily} a UTC day. It keeps its quality, tier, enhancement and gems.</p>
  <p>3. Your AI guildmates deposit and take pieces through the day.</p>
  <p>4. The warehouse holds ${G.capBase} + ${G.capStep} × guild level pieces. When you leave the guild, nothing of it goes with you.</p>`);
}
