'use strict';
// Ally Help (2026-12-05, user: "for helping others clear some dungeons you get some points", then photos of the reference:
// a 3-person team, a 3-star Victory with "Obtain ..." and "Items Obtained", thank-you notes carrying 2 badges, a badge shop
// that restocks daily). Screen `allyHelp`. Own names, art and wording.
// - Help Board: `requests` a UTC day from AI friends and guildmates (socialFolk, labelled AI), each against one dungeon
//   guardian of a tier she has unlocked (seeded by day; the board is drawn once a day and kept in `req`).
// - Help: a short auto fight (team of three: the ally, a second AI and her), NO energy, no normal loot. The first
//   `dailyPaid` helps of a UTC day pay; later ones are practice. A win: a helper's share at once (`share(tier)`), intimacy
//   with that ally (`heartsWin`) and a Thank-you Note into Social -> Notes carrying `noteBadges` Help Badges (bag item
//   `helpBadge`). A loss: a small consolation (`consolation(tier)`, `lossBadges` badges at once, `heartsLoss`).
// - Otter’s Shed: wares for Help Badges with DAILY limits (00:00 UTC): featured pet shards, companion materials and
//   Wing Plumes, a Seeker's Compass, an Oak Chest. Also listed in the Maple’s Stall (All Shops).
// Optional save `S.allyhelp {day, req[[folk, dungeon]], done[], total, wins, shop{day, b{ware:n}}}` (`AllyHelp.valid`).
// Rules first (pure), UI below ALLYHELP_UI. All numbers are placeholders.
const AllyHelp = {
  requests: 8,                 // requests on the board a day
  dailyPaid: 5,                // helps a day that pay
  newcomers: 2,                // the last requests of the board: an ally brings a newcomer to an easy guardian (from hero Lv. `newFrom`); they pay on top of `dailyPaid`
  newFrom: 40, newPart: .4, newBadges: 1,   // guardians up to 40% of her level, +1 badge: helping somebody weaker is always worth it
  noteBadges: 2,               // Help Badges in each thank-you note (a won, paid help)
  lossBadges: 1,               // consolation badges for a lost, paid help
  heartsWin: 30, heartsLoss: 10,   // intimacy points (100 = one heart)
  fightMs: [8000, 12000],
  share(tier) { return { gold: 200 + 40 * tier, items: { exp1: 1 } }; },
  consolation(tier) { return { gold: 60 + 10 * tier }; },
  // [ware id, bag item (or 'pet' = shards of the week's featured pet), count, badges, limit a day]
  shop: [
    ['pet', 'pet', 1, 5, 10],
    ['matMount', 'matMount', 1, 2, 6], ['matElf', 'matElf', 1, 2, 6], ['matCloak', 'matCloak', 1, 2, 6], ['matBack', 'matBack', 1, 2, 6],
    ['matFootprint', 'matFootprint', 1, 2, 6], ['matTail', 'matTail', 1, 2, 6], ['wingPlume', 'wingPlume', 1, 2, 6],
    ['titanKey', 'titanKey', 1, 30, 1], ['chest1', 'chest1', 1, 4, 2]
  ],
  // the ally's thank-you note (own wording)
  thanks: ['Thank you, friend! With your help I cleared {d} and came home with great rewards.', 'We did it! {d} is cleared, and I could not have done it without you.',
    'Your arrows turned the fight at {d}. Thank you for coming!', 'Cleared {d} at last! Here is a little something to say thanks.'],
  thanksNew: ['It was my very first {d}. Thank you for not passing by!', 'I was afraid of {d}, and you made it look easy. One day I will help somebody too!'],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; },  // FNV-1a + a final mix (keys that differ only at the end spread over the range)
  frac(str) { return this.hash(str) / 4294967296; },
  folks() { return typeof WonderGear !== 'undefined' ? WonderGear.socialFolk : []; },
  dungeons() { return typeof DUNGEONS !== 'undefined' ? DUNGEONS : []; },
  dungeon(id) { return this.dungeons().find(d => d.id === id) || null; },
  // Guardians an ally may ask about: tiers she has unlocked, at most `lvAbove` levels over hers (a fair fight).
  lvAbove: 12,
  pool(lv, tier) {
    const all = this.dungeons().filter(d => d.tier <= tier && d.recommended <= lv + this.lvAbove);
    const near = all.filter(d => d.recommended >= lv - 60);
    return near.length >= 3 ? near : all.length ? all : this.dungeons().slice(0, 3);
  },
  // The board of the day: [[folk id, dungeon id], ...]; guildmates first, then friends, then other AI adventurers.
  board(s, day, lv, tier) {
    const folks = this.folks(), mates = s.guild?.members || [], friends = s.social?.friends || [];
    const order = [...new Set([...mates, ...friends, ...folks.map(f => f.id)])].filter(id => folks.some(f => f.id === id));
    const pick = order.map(id => [id, this.frac('ahf' + day + id)]).sort((a, b) => (mates.includes(b[0]) - mates.includes(a[0])) || a[1] - b[1]).map(x => x[0]);
    const pool = this.pool(lv, tier), out = [];
    for (let k = 0; k < this.requests; k++) {
      const easy = k >= this.requests - this.newcomers && lv >= this.newFrom ? this.dungeons().filter(d => d.recommended <= lv * this.newPart) : [], from = easy.length ? easy : pool;
      const id = pick[k % pick.length], d = from[Math.floor(this.frac('ahd' + day + '#' + k) * from.length)];
      if (id && d) out.push([id, d.id]);
    }
    return out;
  },
  state(s, now = Date.now(), lv = 1, tier = 1) {
    const today = this.day(now);
    let v = s.allyhelp;
    if (!v || typeof v !== 'object' || Array.isArray(v)) v = { total: 0, wins: 0 };
    if (v.day !== today) { v.day = today; v.done = []; v.req = this.board(s, today, lv, tier); }
    v.done ??= []; v.req ??= []; v.total ??= 0; v.wins ??= 0;
    s.allyhelp = v; return v;
  },
  ctx() { // her level and unlocked tier, read from the game when it is there
    const lv = typeof WonderProgress !== 'undefined' && typeof S !== 'undefined' && S ? WonderProgress.level(S.xp || 0) : 1;
    const tier = typeof WonderGear !== 'undefined' && typeof S !== 'undefined' && S ? WonderGear.unlockedTier(S) : 1;
    return { lv, tier };
  },
  // Win chance from her level against the guardian's recommended level (the number the dungeon lobby shows).
  chance(lv, rec) { return Math.max(.2, Math.min(.95, .72 + (lv - rec) / (rec * .4 + 10))); },
  list(s, now = Date.now(), lv = 1, tier = 1) {
    const v = this.state(s, now, lv, tier), folks = this.folks();
    return v.req.map(([id, did], k) => {
      const f = folks.find(x => x.id === id), d = this.dungeon(did);
      const mate = folks.filter(x => x.id !== id)[Math.floor(this.frac('ahm' + v.day + k) * Math.max(1, folks.length - 1))];
      return { k, id, name: f?.name || id, d, mate: mate?.id, guild: !!s.guild?.members?.includes(id), done: v.done.includes(k), fresh: this.isNew(k, d, lv), chance: d ? this.chance(lv, d.recommended) : .5 };
    }).filter(r => r.d);
  },
  isNew(k, d, lv) { return !!d && k >= this.requests - this.newcomers && lv >= this.newFrom && d.recommended <= lv * this.newPart; },
  // paid helps used today (newcomers are extra)
  used(s, v, lv) { return v.done.filter(k => !this.isNew(k, this.dungeon(v.req[k]?.[1]), lv)).length; },
  paidLeft(s, now = Date.now()) { const c = this.ctx(), v = this.state(s, now, c.lv, c.tier); return Math.max(0, this.dailyPaid - this.used(s, v, c.lv)); },
  newLeft(s, now = Date.now()) { const c = this.ctx(); return this.list(s, now, c.lv, c.tier).filter(r => r.fresh && !r.done).length; },
  // the next request that still pays (newcomers first), -1 = none
  payK(s, now = Date.now()) { const c = this.ctx(), l = this.list(s, now, c.lv, c.tier).filter(r => !r.done), left = this.paidLeft(s, now); return (l.find(r => r.fresh) || (left > 0 ? l[0] : null) || { k: -1 }).k; },
  // One help: settles at once (the UI plays the fight back). rng() < chance = a win.
  help(s, k, now = Date.now(), rng = Math.random, lv = 1, tier = 1) {
    const v = this.state(s, now, lv, tier), r = this.list(s, now, lv, tier).find(x => x.k === k);
    if (!r || r.done) return null;
    const paid = r.fresh || this.used(s, v, lv) < this.dailyPaid, win = rng() < r.chance, W = typeof WonderGear !== 'undefined' ? WonderGear : null;
    v.done.push(k); v.total = Math.min(1e9, v.total + 1); if (win) v.wins = Math.min(1e9, v.wins + 1);
    const out = { k, win, paid, ally: r, gold: 0, items: {}, badges: 0, note: false, hearts: 0 };
    if (!paid) return out;
    if (win) {
      const sh = this.share(r.d.tier); out.gold = sh.gold; out.items = { ...sh.items }; out.badges = this.noteBadges + (r.fresh ? this.newBadges : 0); out.note = true; out.hearts = this.heartsWin;
      s.gold = (s.gold || 0) + sh.gold; if (W) for (const [id, n] of Object.entries(sh.items)) W.bagAdd(s, id, n);
      const said = r.fresh ? this.thanksNew : this.thanks, text = said[Math.floor(this.frac('aht' + v.day + k) * said.length)].replace('{d}', r.d.name);
      if (W) W.mailGift(s, { kind: 'note', title: 'Thank-you Note', from: r.name, text, items: { helpBadge: out.badges } }, now);
    } else {
      const c = this.consolation(r.d.tier); out.gold = c.gold; out.badges = this.lossBadges; out.hearts = this.heartsLoss;
      s.gold = (s.gold || 0) + c.gold; if (W && this.lossBadges) W.bagAdd(s, 'helpBadge', this.lossBadges);
    }
    if (W && out.hearts) W.socialGiftHearts(s, r.id, out.hearts, now);
    return out;
  },
  due(s, now = Date.now()) {
    return this.payK(s, now) >= 0;
  },
  // ---- Otter’s Shed (daily limits) ----
  shopState(s, now = Date.now()) {
    const v = this.state(s, now, ...Object.values(this.ctx()));
    if (!v.shop || typeof v.shop !== 'object' || v.shop.day !== this.day(now)) v.shop = { day: this.day(now), b: {} };
    v.shop.b ??= {}; return v.shop;
  },
  featured(now = Date.now()) { return typeof WonderGear !== 'undefined' && WonderGear.featPet ? WonderGear.featPet(now) : null; },
  wares(s, now = Date.now()) {
    const b = this.shopState(s, now).b;
    return this.shop.map(([id, item, n, price, limit]) => ({ id, item, n, price, limit, left: Math.max(0, limit - (b[id] || 0)), pet: item === 'pet' ? this.featured(now) : null }));
  },
  badges(s) { return typeof WonderGear !== 'undefined' ? WonderGear.bagCount(s, 'helpBadge') : 0; },
  why(s, id, now = Date.now()) {
    const w = this.wares(s, now).find(x => x.id === id);
    if (!w) return 'Not on sale.';
    if (w.item === 'pet' && !w.pet) return 'No featured pet this week.';
    if (w.left < 1) return 'Sold out today: restocks at 00:00 UTC.';
    if (this.badges(s) < w.price) return 'Not enough Help Badges.';
    return '';
  },
  buy(s, id, now = Date.now()) {
    const why = this.why(s, id, now); if (why) return { ok: false, why };
    const w = this.wares(s, now).find(x => x.id === id), W = WonderGear, sh = this.shopState(s, now);
    W.bagTake(s, 'helpBadge', w.price); sh.b[id] = (sh.b[id] || 0) + 1;
    if (w.item === 'pet') W.addPetShards(s, w.pet, w.n); else W.bagAdd(s, w.item, w.n);
    return { ok: true, ware: w };
  },
  shopDue(s, now = Date.now()) { const n = this.badges(s); return this.wares(s, now).some(w => w.left > 0 && n >= w.price && (w.item !== 'pet' || w.pet)); },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.day)) return false;
    const int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max, ids = new Set(this.shop.map(w => w[0])), obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    const max = Math.max(...this.shop.map(w => w[4]));
    return (v.req === undefined || (Array.isArray(v.req) && v.req.length <= this.requests && v.req.every(x => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && x[0].length <= 24 && typeof x[1] === 'string' && x[1].length <= 40)))
      && (v.done === undefined || (Array.isArray(v.done) && new Set(v.done).size === v.done.length && v.done.every(k => Number.isInteger(k) && k >= 0 && k < this.requests)))
      && (v.total === undefined || int(v.total, 1e9)) && (v.wins === undefined || int(v.wins, 1e9))
      && (v.shop === undefined || (obj(v.shop) && /^\d{4}-\d{2}-\d{2}$/.test(v.shop.day) && obj(v.shop.b) && Object.entries(v.shop.b).every(([k, n]) => ids.has(k) && int(n, max))));
  }
};
if (typeof globalThis !== 'undefined') globalThis.AllyHelp = AllyHelp;

// ALLYHELP_UI ------------------------------------------------------------------------------------------------------
// One style with the other pages before a fight (2027-01-01, lbyPage of crowdfight.js): the page IS the place of that fight. She, the ally who asks and a third one
// (a newcomer where one is brought) stand before the guardian; below them the faces of everybody who asks today, one line, one button. Help starts the fight right there.
let allyTab = 'board', allyFrom = '', allyPlay = null, allyTimer = 0, allySel = -1;
function allyHelpOpen(tab, from) { if (tab === 'shop') return storeOpen('helper'); allyTab = tab || 'board'; allySel = -1; if (from !== undefined) allyFrom = from; else if (screen !== 'allyHelp') allyFrom = ['dungeons', 'shop', 'mustdo', 'cityGuild', 'citySocial', 'cityBag'].includes(screen) ? screen : 'home'; if (screen === 'allyHelp') showAllyHelp(); else go('allyHelp'); }
function allyBack() { allyStop(); allyPlay = null; if (allyTab === 'mentor' && allyIn) { allyIn = false; allyGo('board'); return; } allyIn = false; const f = allyFrom || 'home'; allyFrom = ''; allySel = -1; if (f === 'cityGuild') guildGo('Info'); else go(f); }
let allyIn = false;   // the mentor's garden was opened from the board: the cross leads back there
function allyGo(tab) { allyIn = tab === 'mentor'; allyTab = tab; showAllyHelp(); }
function allyStop() { if (allyTimer) { clearInterval(allyTimer); allyTimer = 0; } }
function allyBadgeIcon(cls = '') { return `<img class="ah-badge ${cls}" src="${artPath('forge-helpBadge')}" alt="Help Badges">`; }
// The Help Badge card (tapping a badge in a thank-you note or anywhere else).
function allyBadgeCard() {
  const i = WonderGear.bagItemById.helpBadge; popup(`<div class="den-item"><div class="den-item-head bag-head" style="--rarity:${bagHue(i.rarity)}">${bagIcon('helpBadge')}<div><b>${i.name}</b><small>Type: <u>${i.kind}</u></small><small>You have: ${fmt(AllyHelp.badges(S))}</small></div></div>
    <p>${i.text}</p><div class="den-actions"><button class="den-gold" onclick="$('#modal').close();allyHelpOpen('shop')">${denPlain}Otter’s Shed</button></div></div>`);
}
function allyRules() {
  const A = AllyHelp;
  howPop('Ally Help', [
    [howPic('guardian-t9'), 'Allies ask', `${A.requests} requests a day. No energy needed.`],
    [howPic('forge-helpBadge'), 'Win badges', `First ${A.dailyPaid} a day: gold + ${A.noteBadges} badges.`],
    [howPic('arena-face-3'), 'Newcomers', `Easy fights on top: ${A.noteBadges + A.newBadges} badges each.`],
    [howPic('help-shop', 'cover'), 'Spend them', "Otter’s Shed restocks every day."]],
    'Helping also raises intimacy with that ally.');
}
// where the guardian of a tier is fought: [painting, height of its ring]
function allyPlace(tier) { const bg = ['realm-rune', 'realm-dawn', 'realm-wyrm', 'realm-rune'][tier % 4]; return [bg, bg === 'realm-dawn' ? .64 : .7]; }
// the two beside her; a newcomer is one of the eight of mentor.js, as a whole figure
function allyTeam(r) {
  const mate = id => ({ name: folk(id)?.name || '', male: folk(id)?.sex !== 'f' }); if (!r.fresh) return [mate(r.id), mate(r.mate)];
  const p = Mentor.pupils[AllyHelp.hash('ahn' + r.id + r.k) % Mentor.pupils.length]; return [mate(r.id), { name: p[1], ...mtrFig(p[2]) }];
}
function allyScene(r, lobby) {
  const [bg, ring] = allyPlace(r.d.tier), W = $('#main')?.clientWidth || 900, H = $('#main')?.clientHeight || 900, slim = W < 561, tall = W < H;
  crwHunt({ bg, ring, fresh: r.fresh, at: tall ? [[.37, .06], [.23, -.16], [.09, .06]] : [[.36, .05], [.24, -.13], [.11, .07]], beastAt: [tall ? .75 : .71, .02], big: tall ? 1.4 : 1.65, plain: 1, calm: lobby, ...(lobby ? { y: slim ? H < 740 ? .35 : .5 : tall ? .58 : .56, k: slim ? .98 : .9 } : {}), team: allyTeam(r), foe: { art: r.d.art || r.d.id } });
}
function allyPick(k) { allySel = k; showAllyHelp(); }
function showAllyHelp() {
  bagArtVars?.();
  if (allyPlay && !allyPlay.done) { allyFightView(); return; }
  allyStop(); if (allyTab === 'mentor') return showMentor();
  const A = AllyHelp, c = A.ctx(), list = A.list(S, Date.now(), c.lv, c.tier).sort((a, b) => (b.fresh - a.fresh) || a.k - b.k), left = A.paidLeft(S), pay = A.payK(S), badges = A.badges(S);
  let r = list.find(x => x.k === allySel && !x.done) || list.find(x => x.k === pay) || list.find(x => !x.done); const all = !r; r ??= list[0]; if (!r) return allyBack(); allySel = r.k;
  const paid = r.fresh || left > 0, pct = Math.round(r.chance * 100);
  lbyPage({ cls: 'lby-ally', bg: allyPlace(r.d.tier)[0], name: '', bare: true, back: 'allyBack()',
    me: arfCard('Ally Help', `${left ? left + ' of ' + A.dailyPaid + ' rewards left today' : 'Today’s rewards are used'}`), foe: arfCard((window.innerWidth || 900) < 561 && typeof bossShort === 'function' ? bossShort(r.d.boss).replace('<br>', ' ') : esc(r.d.boss), `T${r.d.tier} · Lv. ${r.d.recommended}`),
    row: list.map(x => [folkFace(x.id), esc(x.name), x.done ? '' : `allyPick(${x.k})`, !all && x.k === r.k, false, x.done]),
    line: all ? 'You helped everybody! New requests at <b>00:00 UTC</b>' : `${r.fresh ? `<b>${esc(r.name)}</b> brings a newcomer` : `<b>${esc(r.name)}</b> asks for help`} · win <b>${pct}%</b>${paid ? ` · +${A.noteBadges + (r.fresh ? A.newBadges : 0)} ${allyBadgeIcon()}` : ' · practice'}`,
    play: ['Help', `allyHelpGo(${r.k})`, all],
    pics: [['book', mtrTabName(), "allyGo('mentor')", Mentor.due(S, level())], [allyBadgeIcon(), 'Shed · ' + fmt(badges), "allyHelpOpen('shop',allyFrom)", A.shopDue(S)], ['scroll', 'Rules', 'allyRules()']] });
  allyScene(r, true);
}
// ---- the help fight: settled at once, played back ----
const AH_BEAT = 430;
function allyHelpGo(k) {
  const c = AllyHelp.ctx(), out = AllyHelp.help(S, k, Date.now(), Math.random, c.lv, c.tier); if (!out) return;
  if (typeof trailTick === 'function') trailTick('allyhelp');
  save();
  const ms = AllyHelp.fightMs[0] + Math.random() * (AllyHelp.fightMs[1] - AllyHelp.fightMs[0]), beats = Math.floor(ms / AH_BEAT), power = stats().power;
  const ev = []; let foe = 100, team = 100;
  for (let i = 0; i < beats; i++) {
    const last = i === beats - 1, mine = i % 3 !== 2;
    if (mine) { const hit = out.win ? 100 / (beats * .67) * (.7 + Math.random() * .6) : 100 / (beats * .67) * (.35 + Math.random() * .35); foe = last && out.win ? 0 : Math.max(out.win ? 3 : 25, foe - hit); ev.push({ me: true, who: ['me', out.ally.id, out.ally.mate][i % 3 === 0 ? 0 : 1 + (i % 2)], foe, dmg: Math.round(power * (.3 + Math.random() * .6)), crit: Math.random() < .15 }); }
    else { const hit = out.win ? 6 + Math.random() * 6 : 14 + Math.random() * 10; team = last && !out.win ? 0 : Math.max(out.win ? 20 : 4, team - hit); ev.push({ me: false, team, dmg: Math.round(power * (.2 + Math.random() * .3)) }); }
  }
  if (out.win) ev.push({ me: true, who: 'me', foe: 0, dmg: Math.round(power * .9), crit: true }); else ev.push({ me: false, team: 0, dmg: Math.round(power * .5) });
  allyPlay = { out, ev, shown: 0, at: Date.now(), foe: 100, team: 100, done: false };
  if (screen !== 'allyHelp') go('allyHelp'); else allyFightView();
}
function allyFightView() {
  const p = allyPlay, r = p.out.ally;
  p.ids = ['me', r.id, r.mate]; $('#main').innerHTML = crwPage({ bg: allyPlace(r.d.tier)[0], me: arfCard('Helping ' + esc(r.name), p.out.paid ? 'Rewarded help' : 'Practice'), foe: arfCard(esc(r.d.boss), `T${r.d.tier} · Lv. ${r.d.recommended}`), skip: 'allySkip()', back: 'allySkip()' });
  allyScene(r);
  allyPaint(); allyStop(); allyTimer = setInterval(allyTick, 60);
}
function allyPaint() {
  const p = allyPlay; if (!p) return;
  crwBar(0, p.team); crwBar(1, p.foe);
}
function allyTick() {
  const p = allyPlay;
  if (!p || p.done || screen !== 'allyHelp') { allyStop(); return; }
  if (typeof crwNow !== 'undefined' && crwNow && !crwNow.ready) { p.at = Date.now(); return; }
  const due = Math.floor((Date.now() - p.at) / AH_BEAT);
  while (p.shown < Math.min(due, p.ev.length)) {
    const e = p.ev[p.shown++]; if (e.me) p.foe = e.foe; else p.team = e.team;
    if (e.me) crwHit({ by: Math.max(0, p.ids?.indexOf(e.who) ?? 0), dmg: e.dmg, crit: e.crit, skill: p.shown % 7 === 0 }); else crwHit({ by: 'foe', on: p.shown % 3, dmg: e.dmg, cost: p.out.win ? .08 : .16 });
    if (p.shown === p.ev.length) setTimeout(() => p.out.win ? crwFall() : crwLose(), 380);
  }
  allyPaint();
  if (p.shown >= p.ev.length) { allyStop(); setTimeout(allyFinish, 1500); }
}
function allySkip() { const p = allyPlay; if (!p || p.done) { allyPlay = null; showAllyHelp(); return; } allyStop(); p.shown = p.ev.length; allyFinish(); }
function allyFinish() {
  const p = allyPlay; if (!p || p.done) return; p.done = true; allyPlay = null; allySel = -1;
  const o = p.out, r = o.ally; showAllyHelp(); const more = AllyHelp.payK(S) >= 0, name = esc(r.name);
  const tiles = [o.gold ? bagGain({ kind: 'gold', n: o.gold }) : '', ...Object.entries(o.items).map(([id, n]) => bagGain({ kind: 'item', id, n })), o.badges ? bagGain({ kind: 'item', id: 'helpBadge', n: o.badges }) : ''].join('');
  resultShow({ win: o.win, title: o.win ? 'Victory!' : 'Defeat', kicker: (o.win ? 'You helped ' : 'You stood by ') + name, stars: o.win ? 3 : 0,
    body: o.paid ? `<div class="bag-gains">${tiles}</div><p class="ah-wr">${o.note ? `The badges lie in ${name}’s thank-you note` : name + ' thanks you for coming'} · intimacy +${o.hearts}</p>` : `<p class="ah-wr">Practice: today’s ${AllyHelp.dailyPaid} rewards are used. ${name} thanks you all the same!</p>`,
    buttons: [...(o.note ? [['Open note', 'violet', "socialOpen('Notes')"]] : []), [more ? 'Next request' : 'OK', 'gold', '']] });
}
// the guild Info page button
function allyHelpButton() { return `<button class="ah-gbtn" onclick="allyHelpOpen('board','cityGuild')">${denPlain}${allyBadgeIcon()}<b>Ally Help</b><small>${AllyHelp.paidLeft(S)}/${AllyHelp.dailyPaid} today${AllyHelp.newLeft(S) ? ' · ' + AllyHelp.newLeft(S) + ' newcomers' : ''}</small>${AllyHelp.due(S) || Mentor.due(S, level()) ? '<i class="gld-dot"></i>' : ''}</button>`; }
