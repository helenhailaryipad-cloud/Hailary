// Pet Merge (shown name since 2026-12-19, owner: "call things by their names"; was Lagoon Gala / Splash Party; code ids `party`; user photos of the reference's "Pet Party" event): an event mini-game on a 4 x 4 board. Swipe up,
// down, left or right: all pets slide, two identical pets that meet merge into the next of eleven tiers (our own
// familiar paintings) and give synthesis points. Each move costs 1 stamina (recovers over time, back to full at 00:00
// UTC, Stamina Potions add more). Party Fireworks, Party Cake and the Magic Wand help; each item has a limit per
// round. A full board with no moves is a deadlock: use an item or start a new round (that finalizes the score). The
// event lasts a week: the best round score ranks Reina against AI adventurers, the total points of all rounds open the
// Point Rewards track (Free, Plus Pass and Premium Pass unlocked for prisms; was Tide Treasures), tiers reached pay achievements, and the
// final rank pays personal rewards when the event ends. Event items are cleared when it ends. All numbers are
// placeholders. Rules first (pure, tested by scripts/test-party.mjs), the screen below the PARTY_UI marker.
const Party = {
  size: 4, maxTier: 11,
  // Tier ladder: our familiars, small and cute first (ids are WonderGear pet ids, art familiar-<n>).
  tiers: [['d47', 'Bubblewing'], ['d4', 'Leafcurl'], ['d5', 'Cinderpip'], ['d6', 'Shellkin'], ['d8', 'Plumwing'], ['d11', 'Sandfrill'],
    ['d15', 'Frostglass'], ['d22', 'Venomfrill'], ['d27', 'Bloomwing'], ['d36', 'Pearl Seraph'], ['d43', 'Starborn']],
  points(tier) { return 10 * tier; },           // making a tier-n pet: +10 x n (tier 2 = +20, as in the reference's gallery)
  eventDays: 2, anchor: Date.UTC(2026, 10, 23),
  staminaMax: 200, regenMs: 5 * 60e3, potionStamina: 5,
  itemIds: ['fire', 'cake', 'wand', 'potion'],
  items: { fire: { name: 'Party Fireworks', text: 'Clears every pet of the lowest tier on the board.' },
    cake: { name: 'Party Cake', text: 'Turns every tier 1 pet on the board into tier 2.' },
    wand: { name: 'Magic Wand', text: 'Tap a pet: it rises one tier.' },
    potion: { name: 'Stamina Potion', text: '+5 stamina.' } },
  roundLimit: { fire: 3, cake: 3, wand: 3, potion: 10 },
  starter: { fire: 1, cake: 1, wand: 1, potion: 5 },
  // Tide Treasures (user photos of the whole reference track): 21 rows from 1 to 72,000 total points. Each row: Basic =
  // one material (x6, or x3 for rarer ones), Advanced = the same material doubled, Heavenly = two special items x1.
  track: [[1, 'exp1', 6, 'chest1', 'potion'], [2000, 'stonebag', 6, 'shardbag', 'gembox'], [4000, 'sealbag', 6, 'chest2', 'essence'],
    [6000, 'gold1', 6, 'gembox', 'sealbag'], [8000, 'exp2', 6, 'wish', 'chest2'], [10000, 'shardbag', 6, 'fire', 'cake'],
    [12000, 'potion', 3, 'potion', 'wand'], [14000, 'stonebag', 6, 'gembox', 'essence'], [16000, 'essence', 3, 'petegg', 'chest2'],
    [18000, 'gold2', 3, 'wish', 'sealbag'], [22000, 'fire', 1, 'fire', 'potion'], [26000, 'sealbag', 6, 'chest3', 'shardbag'],
    [30000, 'exp2', 6, 'gembox', 'wish'], [34000, 'shardbag', 6, 'chest3', 'essence'], [38000, 'stonebag', 6, 'petegg', 'gembox'],
    [42000, 'gold2', 6, 'wish', 'chest3'], [46000, 'exp2', 6, 'petegg', 'sealbag'], [52000, 'gembox', 3, 'chest3', 'wish'],
    [58000, 'essence', 3, 'petegg', 'gembox'], [64000, 'sealbag', 3, 'petegg', 'chest3'], [72000, 'cake', 1, 'petegg', 'potion']]
    .map(([at, m, n, h1, h2]) => ({ at, b: { [m]: n }, a: { [m]: n * 2 }, h: h1 === h2 ? { [h1]: 2 } : { [h1]: h1 === 'potion' ? 5 : 1, [h2]: h2 === 'potion' ? 5 : 1 } })),
  unlock: { a: 680, h: 1280 }, refund: { a: 60, h: 300 }, value: { a: 7000, h: 29000 },   // prisms (real money is not built)
  packs: [
    { id: 'p1', name: 'Event Pack I', price: 30, limit: 1, give: { potion: 20, gold: 2000 } },
    { id: 'p2', name: 'Event Pack II', price: 120, limit: 2, give: { potion: 20, fire: 1, gold: 5000 } },
    { id: 'p3', name: 'Event Pack III', price: 400, limit: 3, give: { potion: 30, fire: 2, cake: 2, gold: 12000 } },
    { id: 'p4', name: 'Event Pack IV', price: 600, limit: 3, give: { potion: 40, fire: 3, cake: 4, wand: 2, gold: 20000 } }],
  // Personal rewards by final rank, each with a minimum best score.
  ranks: [{ from: 1, to: 1, min: 8000, give: { petegg: 2, chest3: 2, wish: 3 } }, { from: 2, to: 3, min: 5000, give: { petegg: 1, chest3: 1, wish: 2 } },
    { from: 4, to: 5, min: 3000, give: { chest2: 2, wish: 1 } }, { from: 6, to: 10, min: 1000, give: { chest2: 1, chest1: 2 } }],
  // Achievements: a tier reached in a single round, once per event.
  achieve: { 2: { exp1: 3 }, 3: { gold1: 3 }, 4: { stonebag: 2 }, 5: { shardbag: 1 }, 6: { chest1: 2 }, 7: { chest2: 1 }, 8: { wish: 2 }, 9: { gembox: 1 }, 10: { petegg: 1 }, 11: { chest3: 2, wand: 1 } },
  aiNames: ['Lyra', 'Bram', 'Kael', 'Nyra', 'Orin', 'Pip', 'Sela', 'Thorne', 'Wren', 'Ysolde', 'Corwin', 'Fenna', 'Galen', 'Ilsa', 'Juno', 'Lorcan', 'Mira', 'Niamh',
    'Oska', 'Perrin', 'Quill', 'Rhea', 'Soren', 'Tamsin', 'Ulla', 'Vale', 'Wilder', 'Xan', 'Yara', 'Zephyr', 'Aster', 'Briar', 'Cael', 'Dara', 'Elio', 'Faye', 'Gwyn', 'Hale', 'Isra', 'Jory'],

  // ---- event clock ----
  period(now = Date.now()) { return Math.floor((now - this.anchor) / (this.eventDays * 864e5)); },
  ends(period) { return this.anchor + (period + 1) * this.eventDays * 864e5; },
  day(t) { return Math.floor(t / 864e5); },

  // ---- board ----
  // Three levels (owner 2026-12-22): Kids = a 3 x 3 board, no stamina, goal the 5th pet, never lost (a stuck board
  // clears its smallest pets), no rewards; Normal = the event round as before; Hard = its own round (S.party.hr) with
  // `moves` moves, points x`mul` (they count for the best score and Point Rewards), +`bonus` for making the `goal` pet.
  modes: { kid: { size: 3, goal: 5 }, normal: {}, hard: { moves: 300, mul: 2, goal: 9, bonus: 2000 } },
  empty(n = this.size) { return Array(n * n).fill(0); },
  dim(board) { return Math.round(Math.sqrt(board.length)); },
  lines(dir, n = this.size) {
    const out = [];
    for (let a = 0; a < n; a++) {
      const line = [];
      for (let b = 0; b < n; b++) {
        if (dir === 'left') line.push(a * n + b); else if (dir === 'right') line.push(a * n + (n - 1 - b));
        else if (dir === 'up') line.push(b * n + a); else line.push((n - 1 - b) * n + a);
      }
      out.push(line);
    }
    return out;
  },
  // Slide toward dir; returns the new board, whether anything moved, merges [{at, tier}] and points.
  slide(board, dir) {
    const next = board.slice(), merges = []; let moved = false, points = 0;
    for (const line of this.lines(dir, this.dim(board))) {
      const vals = line.map(i => board[i]).filter(Boolean), res = [];
      for (let k = 0; k < vals.length; k++) {
        if (k + 1 < vals.length && vals[k] === vals[k + 1] && vals[k] < this.maxTier) {
          const t = vals[k] + 1; res.push(t); merges.push({ at: line[res.length - 1], tier: t }); points += this.points(t); k++;
        } else res.push(vals[k]);
      }
      line.forEach((i, k) => { const v = res[k] || 0; if (next[i] !== v) moved = true; next[i] = v; });
    }
    return { board: next, moved, merges, points };
  },
  canMove(board) { return ['left', 'right', 'up', 'down'].some(d => this.slide(board, d).moved); },
  spawn(board, rng = Math.random) {
    const free = board.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!free.length) return -1;
    const at = free[Math.floor(rng() * free.length)]; board[at] = rng() < .1 ? 2 : 1; return at;
  },
  newRound(rng = Math.random, mode = 'normal') {
    const m = this.modes[mode] || {}, board = this.empty(m.size || this.size); this.spawn(board, rng); this.spawn(board, rng);
    const r = { board, score: 0, top: Math.max(...board), used: {}, over: false };
    if (mode === 'hard') { r.left = m.moves; r.goal = 0; } if (mode === 'kid') { r.won = false; r.moves = 0; }
    return r;
  },
  // Kids round: free moves, never lost. Returns {ok, merges, points, spawned, won (goal just made), fresh (board cleared)}.
  kidSwipe(r, dir, rng = Math.random) {
    const s = this.slide(r.board, dir); if (!s.moved) return { ok: false, err: 'still' };
    r.board = s.board; r.score += s.points; r.moves++;
    for (const m of s.merges) r.top = Math.max(r.top, m.tier);
    const won = !r.won && r.top >= this.modes.kid.goal; if (won) r.won = true;
    const spawned = this.spawn(r.board, rng); let fresh = false;
    if (!this.canMove(r.board)) { const low = Math.min(...r.board.filter(Boolean)); r.board = r.board.map(t => t === low ? 0 : t); fresh = true; }
    return { ok: true, merges: s.merges, points: s.points, spawned, won, fresh };
  },

  // ---- save state (S.party, optional) ----
  fresh(now = Date.now(), rng = Math.random) {
    return { period: this.period(now), stamina: this.staminaMax, stamAt: now, best: 0, bestAt: 0, total: 0, reach: 0, items: { ...this.starter },
      round: this.newRound(rng), track: { b: [], a: [], h: [] }, unlock: { a: false, h: false }, packs: {}, ach: [] };
  },
  // Bring a saved state up to now: a new event week starts fresh (event items cleared) and reports the final result
  // of the old one (`due`, paid by the screen); stamina recovers and refills at 00:00 UTC.
  roll(saved, now = Date.now(), rng = Math.random) {
    let v = saved ? JSON.parse(JSON.stringify(saved)) : null, due = null;
    const cur = this.period(now);
    if (v && v.period !== cur) {
      if (v.best > 0) { const rank = this.rankOf(v.best, v.bestAt, v.period, this.ends(v.period)), tier = this.rankTier(rank, v.best); due = { period: v.period, rank, best: v.best, give: tier ? tier.give : null }; }
      const stam = v.stamina; v = this.fresh(now, rng); v.stamina = Math.max(stam, 0);
    }
    if (!v) v = this.fresh(now, rng);
    if (this.day(now) !== this.day(v.stamAt) && v.stamina < this.staminaMax) { v.stamina = this.staminaMax; v.stamAt = now; }
    if (v.stamina < this.staminaMax) { const k = Math.floor((now - v.stamAt) / this.regenMs); if (k > 0) { v.stamina = Math.min(this.staminaMax, v.stamina + k); v.stamAt += k * this.regenMs; } }
    else v.stamAt = now;
    return { v, due };
  },
  nextStamina(v, now = Date.now()) { return v.stamina >= this.staminaMax ? 0 : Math.max(0, v.stamAt + this.regenMs - now); },
  // One swipe. Returns {ok, err, merges, points, spawned, over}.
  swipe(v, dir, now = Date.now(), rng = Math.random, hard = false) {
    const r = hard ? this.hardRound(v, rng) : v.round; if (r.over) return { ok: false, err: hard && r.left <= 0 ? 'moves' : 'deadlock' };
    if (v.stamina < 1) return { ok: false, err: 'stamina' };
    const s = this.slide(r.board, dir); if (!s.moved) return { ok: false, err: 'still' };
    if (v.stamina >= this.staminaMax) v.stamAt = now;
    const H = this.modes.hard; let pts = hard ? s.points * H.mul : s.points, goal = false;
    v.stamina--; r.board = s.board;
    for (const m of s.merges) r.top = Math.max(r.top, m.tier);
    if (hard) { r.left--; if (!r.goal && r.top >= H.goal) { r.goal = 1; pts += H.bonus; goal = true; } }
    r.score += pts; v.total += pts;
    v.reach = Math.max(v.reach, r.top);
    if (r.score > v.best) { v.best = r.score; v.bestAt = now; }
    const spawned = this.spawn(r.board, rng); r.over = !this.canMove(r.board) || (hard && r.left <= 0);
    return { ok: true, merges: s.merges, points: pts, spawned, over: r.over, goal };
  },
  hardRound(v, rng = Math.random) { if (!v.hr) v.hr = this.newRound(rng, 'hard'); return v.hr; },
  useItem(v, id, arg, hard = false) {
    const r = hard ? this.hardRound(v) : v.round, lim = this.roundLimit[id];
    if (!this.itemIds.includes(id) || (v.items[id] || 0) < 1) return { ok: false, err: 'none' };
    if ((r.used[id] || 0) >= lim) return { ok: false, err: 'limit' };
    if (id === 'potion') v.stamina += this.potionStamina;
    else if (id === 'fire') { const low = Math.min(...r.board.filter(Boolean)); if (!Number.isFinite(low)) return { ok: false, err: 'empty' }; r.board = r.board.map(t => t === low ? 0 : t); }
    else if (id === 'cake') { if (!r.board.includes(1)) return { ok: false, err: 'nothing' }; r.board = r.board.map(t => t === 1 ? 2 : t); r.top = Math.max(r.top, 2); }
    else if (id === 'wand') { const t = r.board[arg]; if (!Number.isInteger(arg) || !t || t >= this.maxTier) return { ok: false, err: 'pick' }; r.board[arg] = t + 1; r.top = Math.max(r.top, t + 1); }
    v.items[id]--; r.used[id] = (r.used[id] || 0) + 1; v.reach = Math.max(v.reach, r.top);
    if (id !== 'potion') r.over = !this.canMove(r.board) || (hard && r.left <= 0);
    return { ok: true };
  },
  restart(v, rng = Math.random, hard = false) { if (hard) v.hr = this.newRound(rng, 'hard'); else v.round = this.newRound(rng); },
  // ---- rewards ----
  trackOpen(v, row) { return v.total >= this.track[row].at; },
  trackClaim(v, col, row) {
    if (!this.track[row] || !['b', 'a', 'h'].includes(col) || v.track[col].includes(row) || !this.trackOpen(v, row) || (col !== 'b' && !v.unlock[col])) return null;
    v.track[col].push(row); return this.track[row][col];
  },
  unlockCol(v, s, col) { const p = this.unlock[col]; if (!p || v.unlock[col] || (s.scales || 0) < p) return false; s.scales -= p - (this.refund[col] || 0); v.unlock[col] = true; return true; },
  // Everything a column holds, and what it holds in the rows already open (the offer window shows both).
  colGifts(v, col, openOnly) { const out = {}; this.track.forEach((row, i) => { if (openOnly && !this.trackOpen(v, i)) return; for (const [k, n] of Object.entries(row[col])) out[k] = (out[k] || 0) + n; }); return out; },
  buyPack(v, s, id) { const p = this.packs.find(x => x.id === id); if (!p || (v.packs[id] || 0) >= p.limit || (s.scales || 0) < p.price) return null; s.scales -= p.price; v.packs[id] = (v.packs[id] || 0) + 1; return p.give; },
  achClaim(v, tier) { if (!this.achieve[tier] || v.ach.includes(tier) || v.reach < tier) return null; v.ach.push(tier); return this.achieve[tier]; },
  // Split a reward into event items (into S.party.items), gold and bag items.
  split(give) { const ev = {}, bag = {}; let gold = 0; for (const [k, n] of Object.entries(give || {})) { if (this.itemIds.includes(k)) ev[k] = n; else if (k === 'gold') gold += n; else bag[k] = n; } return { ev, bag, gold }; },
  // ---- AI field (simulated, labelled AI) ----
  mix(a, b) { let h = (a * 2654435761 + b * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; },
  field(period, now = Date.now()) {
    const start = this.ends(period) - this.eventDays * 864e5, f = Math.min(1, Math.max(0, (now - start) / (this.eventDays * 864e5 * .75)));
    return this.aiNames.map((name, i) => { const fin = Math.round(400 + Math.pow(this.mix(period + 99, i), 2.2) * 9600); return { name, ai: true, score: Math.round(fin * Math.pow(f, .7) / 10) * 10, at: start + i * 6e5 }; })
      .filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.at - b.at);
  },
  // Rank by best round score; ties go to whoever got there first.
  rankOf(best, bestAt, period, now = Date.now()) { if (!best) return 0; return 1 + this.field(period, now).filter(x => x.score > best || (x.score === best && x.at <= bestAt)).length; },
  rankTier(rank, best) { return this.ranks.find(t => rank >= t.from && rank <= t.to && best >= t.min) || null; },
  valid(v) {
    const int = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max, obj = o => !!o && typeof o === 'object' && !Array.isArray(o), r = v && v.round, h = v && v.hr;
    const hardOk = h === undefined || (obj(h) && Array.isArray(h.board) && h.board.length === this.size * this.size && h.board.every(t => int(t, this.maxTier)) && int(h.score) && int(h.top, this.maxTier)
      && typeof h.over === 'boolean' && int(h.left, this.modes.hard.moves) && (h.goal === 0 || h.goal === 1) && obj(h.used) && Object.entries(h.used).every(([k, n]) => this.itemIds.includes(k) && int(n, 1e3)));
    return obj(v) && Number.isInteger(v.period) && int(v.stamina, 1e5) && Number.isFinite(v.stamAt) && int(v.best) && Number.isFinite(v.bestAt) && int(v.total, 1e10) && int(v.reach, this.maxTier)
      && obj(v.items) && Object.entries(v.items).every(([k, n]) => this.itemIds.includes(k) && int(n, 1e5))
      && obj(r) && Array.isArray(r.board) && r.board.length === this.size * this.size && r.board.every(t => int(t, this.maxTier)) && int(r.score) && int(r.top, this.maxTier) && typeof r.over === 'boolean'
      && obj(r.used) && Object.entries(r.used).every(([k, n]) => this.itemIds.includes(k) && int(n, 1e3))
      && obj(v.track) && ['b', 'a', 'h'].every(c => Array.isArray(v.track[c]) && v.track[c].every(i => int(i, this.track.length - 1)) && new Set(v.track[c]).size === v.track[c].length)
      && obj(v.unlock) && typeof v.unlock.a === 'boolean' && typeof v.unlock.h === 'boolean'
      && obj(v.packs) && Object.entries(v.packs).every(([k, n]) => this.packs.some(p => p.id === k) && int(n, 99))
      && Array.isArray(v.ach) && v.ach.every(t => Object.hasOwn(this.achieve, t)) && new Set(v.ach).size === v.ach.length && hardOk;
  }
};

// PARTY_UI
let partyView = 'lobby', partyTimer = 0, partyFx = null, partyWandArmed = false, partyTouch = null;
// Pet sets (2026-12-22, owner: "new pictures, no colours that clash; several variants, we choose"): every set has eleven
// pets of our own in eleven colours that never repeat (blue, green, red, orange, yellow, purple, pink, brown, night,
// white, gold), painted by the image model (build-party-pets.py). The player picks the set in the lobby; the ids in
// Party.tiers stay (saves, ranking), only the pictures and names change. Kept per device (localStorage wow-pm-set).
const PARTY_SETS = {
  beasts: { name: 'Beasts', pets: ['Bluebird', 'Clover Bunny', 'Ruby Fox', 'Sunny Duck', 'Rosy Piglet', 'Tiger Cub', 'Lilac Kitty', 'Honey Bear', 'Night Panther', 'Snow Unicorn', 'Sky Gryphon'] },
  dragons: { name: 'Dragons', pets: ['Shell Drake', 'Leaf Lizard', 'Egg Drake', 'Sun Drake', 'Blossom Wyvern', 'Flame Salamander', 'Moon Serpent', 'Moss Turtle', 'Night Wyvern', 'Frost Dragon', 'Celestial Dragon'] },
  spirits: { name: 'Spirits', pets: ['Cloud Wisp', 'Leaf Sprite', 'Flame Spirit', 'Star Spirit', 'Petal Fawn', 'Autumn Moth', 'Moon Jelly', 'Rune Owl', 'Comet Whale', 'Snow Qilin', 'Rainbow Phoenix'] },
  dinos: { name: 'Dinos', pets: ['Tiny Hatchling', 'Leafy Stego', 'Ruby Trike', 'Sunny Crest', 'Dome Head', 'Club Tail', 'Lilac Ptero', 'Long Neck', 'Star Sail', 'Frost Raptor', 'Rainbow Rex'] },
  sea: { name: 'Sea', pets: ['Puffer', 'Sea Turtle', 'Red Crab', 'Seahorse', 'Pink Dolphin', 'Clownfish', 'Octopus', 'Sea Otter', 'Star Manta', 'Narwhal', 'Rainbow Whale'] },
};
function partySet() { let k = ''; try { k = localStorage.getItem('wow-pm-set') || ''; } catch {} return PARTY_SETS[k] ? k : 'beasts'; }
function partyApplySet() { const pets = PARTY_SETS[partySet()].pets; Party.tiers.forEach((t, i) => { t[1] = pets[i]; }); }
function partySetPick(k) { try { localStorage.setItem('wow-pm-set', k); } catch {} partyApplySet(); partyView === 'board' ? partyPlay() : showParty(); }
function partySetRow() {
  const cur = partySet();
  return `<div class="pmg-sets"><small>Your pets</small>${Object.entries(PARTY_SETS).map(([k, s]) => `<button class="${k === cur ? 'on' : ''}" onclick="partySetPick('${k}')">${denPlain}<img src="${artPath('party-' + k + '-11')}" alt=""><b>${s.name}</b></button>`).join('')}</div>`;
}
function partyArt(t) { return artPath('party-' + partySet() + '-' + t); }
// Levels: Kids / Normal / Hard (rules in Party.modes). The choice is per device (localStorage wow-pm-mode); the Kids
// round lives on this device only (wow-pm-kid), the Hard round in S.party.hr, the Normal round in S.party.round.
const PARTY_MODES = { kid: 'Kids', normal: 'Normal', hard: 'Hard' };
let partyKidR = null;
function partyMode() { let k = ''; try { k = localStorage.getItem('wow-pm-mode') || ''; } catch {} return PARTY_MODES[k] ? k : 'normal'; }
function partyModePick(k) { try { localStorage.setItem('wow-pm-mode', k); } catch {} partyHintOff(); partyView === 'board' ? partyPlay() : showParty(); }
function partyKidLoad() {
  if (partyKidR) return partyKidR;
  try { const r = JSON.parse(localStorage.getItem('wow-pm-kid') || 'null'); if (r && Array.isArray(r.board) && r.board.length === 9 && r.board.every(t => Number.isInteger(t) && t >= 0 && t <= Party.maxTier)) partyKidR = r; } catch {}
  return partyKidR || (partyKidR = Party.newRound(Math.random, 'kid'));
}
function partyKidSave() { try { localStorage.setItem('wow-pm-kid', JSON.stringify(partyKidR)); } catch {} }
function partyCur(m = partyMode()) { return m === 'kid' ? partyKidLoad() : m === 'hard' ? Party.hardRound(S.party) : S.party.round; }
function partyModeLine(m) {
  const H = Party.modes.hard, pet = t => Party.tiers[t - 1][1];
  return m === 'kid' ? `3×3 board · make a ${pet(Party.modes.kid.goal)} · no stamina, never lost`
    : m === 'hard' ? `${H.moves} moves · points ×${H.mul} · make a ${pet(H.goal)} for +${fmt(H.bonus)}` : 'Play as long as you can · your best round ranks you';
}
function partyModeRow() {
  const m = partyMode();
  return `<div class="pmg-modes"><div class="dfl-modes">${Object.keys(PARTY_MODES).map(k => `<button class="${m === k ? 'on' : ''}" onclick="partyModePick('${k}')">${denPlain}<b>${PARTY_MODES[k]}</b></button>`).join('')}</div><small class="pmg-modeline">${partyModeLine(m)}</small></div>`;
}
partyApplySet();
function partyIconPos(id) { const n = Party.itemIds.indexOf(id); return (n % 2) * 100 + '% ' + Math.floor(n / 2) * 100 + '%'; }
function partyIcon(id, n) { return `<i class="pp-ico" style="background-image:url('${artPath('comp-party-items')}');background-position:${partyIconPos(id)}"></i>${n !== undefined ? `<b>${fmt(n)}</b>` : ''}`; }
function partyGiftTile(id, n) {
  if (Party.itemIds.includes(id)) return `<span class="pp-gift">${partyIcon(id, n)}</span>`;
  if (id === 'gold') return `<span class="pp-gift gold">${uiIcon('gold')}<b>${fmt(n)}</b></span>`;
  const it = WonderGear.bagItemById[id];
  return `<span class="pp-gift" title="${it ? it.name : id}">${typeof bagIcon === 'function' ? bagIcon(id) : ''}<b>${fmt(n)}</b><small>${it ? it.name : id}</small></span>`;
}
function partyGifts(give) { if (typeof bagArtVars === 'function') bagArtVars(); return Object.entries(give || {}).map(([k, n]) => partyGiftTile(k, n)).join(''); }
// State with the clock applied; pays the final result of a finished event week once.
function partyState() {
  const old = S.party?.period, { v, due } = Party.roll(S.party, Date.now());
  if (due && due.give) { partyPay(due.give, v); if (typeof ARCADE !== 'undefined' && Number.isFinite(old)) { const pet = ARCADE.pet(old), n = ARCADE.shardsFor(due.rank); WonderGear.addPetShards(S, pet, n); } if (WonderGear.socialNote) WonderGear.socialNote(S, `Pet Merge event ended: rank ${due.rank}, rewards sent to the bag.`); toast('Pet Merge rewards: rank ' + due.rank); if (due.rank === 1 && typeof titleGrant === 'function') titleGrant('lagoon'); }
  S.party = v; return v;
}
function partyPay(give, v = S.party) {
  const { ev, bag, gold } = Party.split(give);
  for (const [k, n] of Object.entries(ev)) v.items[k] = (v.items[k] || 0) + n;
  for (const [k, n] of Object.entries(bag)) WonderGear.bagAdd(S, k, n);
  if (gold) S.gold += gold;
}
function partyClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return (d ? d + 'd ' : '') + h + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s % 60).padStart(2, '0') + 's'; }
function partyStop() { clearInterval(partyTimer); partyTimer = 0; }
function partyTick() {
  if (screen !== 'party') return partyStop();
  const v = S.party; if (!v) return;
  const t = document.querySelector('.pp-time'); if (t) t.textContent = partyClock(Party.ends(v.period) - Date.now());
  const st = document.querySelector('.pp-stam small'); if (st) { const n = Party.nextStamina(v); st.textContent = n ? '+1 in ' + Math.ceil(n / 60000) + 'm' : 'Full'; }
}
// After a page reload (the chat preview reloads when a new version is published) go straight back to the board if it
// was open, so a running round never looks lost.
let partyFirstShow = true;
function partyMark(view) { try { localStorage.setItem('wow-party-view', view); } catch {} }
function showParty() {
  if (typeof arcadeOpen === 'function' && !arcadeOpen('party')) return partyClosed();
  if (partyFirstShow) { partyFirstShow = false; let was = ''; try { was = localStorage.getItem('wow-party-view') || ''; } catch {}
    if (was === 'board') { partyState(); save(); return partyPlay(); } }
  partyMark('lobby');
  partyView = 'lobby'; partyWandArmed = false; const v = partyState(); save();
  const rank = Party.rankOf(v.best, v.bestAt, v.period), claim = partyClaimable(v);
  $('#main').innerHTML = `<section class="pp-room" style="--ppbg:url('${artPath('comp-party-bg')}')">
   <div class="pp-top"><button data-back aria-label="Back" onclick="go('games')">‹</button><span class="pp-time">${partyClock(Party.ends(v.period) - Date.now())}</span><span class="pp-wallet">${uiIcon('prism')}<b>${fmt(S.scales || 0)}</b></span></div>
   <h1 class="pp-title">Pet Merge</h1>
   <div class="pp-score"><span>My Point: <b>${fmt(v.best)}</b></span><span>My Rank: <b>${rank || 'None'}</b></span></div>
   <button class="pp-side pp-help" onclick="partyRules()">${denPlain}?</button>
   <button class="pp-side pp-gifts" onclick="partyTrack()">${denPlain}<i>🎁</i><small>Point Rewards</small>${claim.track ? '<em></em>' : ''}</button>
   <div class="pp-passes"><button class="a ${v.unlock.a ? 'on' : ''}" onclick="partyUnlock('a')">${denPlain}<img src="${partyArt(10)}" alt=""><span>Plus<br>Pass</span>${v.unlock.a ? '<b>✓</b>' : ''}</button><button class="h ${v.unlock.h ? 'on' : ''}" onclick="partyUnlock('h')">${denPlain}<img src="${partyArt(11)}" alt=""><span>Premium<br>Pass</span>${v.unlock.h ? '<b>✓</b>' : ''}</button></div>
   ${partyHow()}
   <button class="pp-start pmg-play" onclick="partyPlay()">${denPlain}<i>▶</i>${(r => r.score || r.board.filter(Boolean).length > 2)(partyCur()) ? 'Continue' : 'Play'}</button>
   <div class="pp-bar"><button onclick="partyRewardsPop()">${denPlain}<i>🏅</i><small>Rewards</small></button><button onclick="partyRankPop()">${denPlain}<i>🏆</i><small>Rank</small></button>
    <button onclick="partyPacksPop()">${denPlain}<i>💎</i><small>Gift Pack</small></button><button onclick="partyAchPop()">${denPlain}<i>⭐</i><small>Achievements</small>${claim.ach ? '<em></em>' : ''}</button></div>
  </section>`;
  partyStop(); partyTimer = setInterval(partyTick, 1000); partyTick(); pmgFit();
}
// The How to play card must never cover Play (owner photo on a 4:5 iPad window): measured after drawing, the card is
// scaled down from its top until it ends PMG_GAP px above the button.
const PMG_GAP = 10;
function pmgFit() {
  const c = document.querySelector('.pp-room .pmg-how'), b = document.querySelector('.pp-room .pmg-play'); if (!c || !b) return;
  c.style.transform = ''; c.classList.remove('tight'); b.classList.remove('tight');
  const over = () => c.getBoundingClientRect().bottom > b.getBoundingClientRect().top - PMG_GAP;
  if (over()) { c.classList.add('tight'); b.classList.add('tight'); }
  const r = c.getBoundingClientRect(), room = b.getBoundingClientRect().top - PMG_GAP - r.top;
  if (r.height > room && room > 40) c.style.transform = `translateX(-50%) scale(${Math.max(.55, room / r.height).toFixed(3)})`;
}
if (typeof addEventListener === 'function') addEventListener('resize', () => { if (partyView === 'lobby') pmgFit(); });
function partyClaimable(v) { return { track: Party.track.some((row, i) => Party.trackOpen(v, i) && (!v.track.b.includes(i) || (v.unlock.a && !v.track.a.includes(i)) || (v.unlock.h && !v.track.h.includes(i)))), ach: Object.keys(Party.achieve).some(t => v.reach >= +t && !v.ach.includes(+t)) }; }
// Between its turns in the mini game rotation (ARCADE in app.js) Pet Merge is closed: when it opens again (time left and
// the local day / hour) and what to play now instead.
function partyClosed() {
  partyView = 'lobby'; const back = ARCADE.nextStart('party'), now = MINI_GAMES.find(r => r[0] === ARCADE.game(ARCADE.slot()));
  let when = ''; try { when = new Date(back).toLocaleString(undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' }); } catch {}
  $('#main').innerHTML = `<section class="pp-room pp-closed" style="--ppbg:url('${artPath('comp-party-bg')}')"><div class="pp-top"><button data-back aria-label="Back" onclick="go('games')">‹</button></div>
   <div class="pp-closed-card pmg-closed"><h1 class="pp-title">Pet Merge</h1><p class="pmg-cl-why">Closed now: it is a ${ARCADE.days}-day event and the mini games take turns.</p>
   <p class="pmg-cl-when">Opens again in <b>${partyClock(back - Date.now()).replace(/ \d+s$/, '')}</b>${when ? `<small>${esc(when)}</small>` : ''}</p>
   <p class="pmg-cl-now">Play now instead: <b>${now[2]}</b></p><button class="primary" onclick="go('${now[0]}')">${denPlain}▶ Play ${now[2]}</button></div></section>`;
}
// How to play on the lobby: three steps with the real pets (swipe, two alike merge, a bigger pet and points).
function partyHow() {
  const p = t => `<img src="${partyArt(t)}" alt="${Party.tiers[t - 1][1]}">`;
  return `<div class="pmg-how"><b class="pmg-how-h">How to play</b><ol>
   <li><span class="pmg-pic pmg-s1">${p(1)}<i class="pmg-arrow">➜</i><img class="pmg-glove" src="${artPath('tut-hand')}" alt=""></span><b>Swipe</b><small>All pets slide</small></li>
   <li><span class="pmg-pic pmg-s2">${p(1)}<i class="pmg-plus">+</i>${p(1)}</span><b>Two alike merge</b><small>Same pets join</small></li>
   <li><span class="pmg-pic pmg-s3">${p(2)}<i class="pmg-pts">+${Party.points(2)}</i></span><b>Bigger pet</b><small>More points</small></li></ol>${partySetRow()}${partyModeRow()}</div>`;
}
// Finger hint on the board (owner: "show the player with a little finger what to press"): a new player (fewer than
// PARTY_HINT_NEW moves on this device) sees a glove swipe across the board in a direction that merges two pets, with
// one short line; it stops on the first touch and comes back after PARTY_HINT_IDLE ms without a move (until
// PARTY_HINT_UNTIL moves). Moves are counted per device (localStorage wow-party-moves).
const PARTY_HINT_NEW = 3, PARTY_HINT_IDLE = 8000, PARTY_HINT_UNTIL = 60;
let partyHintT = 0;
function partyMoves() { try { return +localStorage.getItem('wow-party-moves') || 0; } catch { return PARTY_HINT_UNTIL; } }
function partyMoveCount() { try { localStorage.setItem('wow-party-moves', String(partyMoves() + 1)); } catch {} }
// The swipe to show: the first direction that merges a pair, else the first that moves anything.
function partyHintDir(board) {
  let any = null;
  for (const d of ['left', 'right', 'up', 'down']) {
    const s = Party.slide(board, d); if (!s.moved) continue; if (s.merges.length) return { d, m: s.merges[0], at: s.merges[0].at };
    // no pair yet: point at a pet that really slides (an empty cell in front of it)
    if (!any) for (const line of Party.lines(d, Party.dim(board))) { const k = line.findIndex((i, n) => n > 0 && board[i] && line.slice(0, n).some(j => !board[j])); if (k > 0) { any = { d, m: null, at: line[k] }; break; } }
  }
  return any;
}
function partyHintOff() { clearTimeout(partyHintT); if (typeof document === 'undefined' || !document.querySelectorAll) return; document.querySelectorAll('.pmg-finger,.pmg-trail').forEach(e => e.remove()); document.querySelectorAll('.pmg-pair').forEach(e => e.classList.remove('pmg-pair')); const h = document.querySelector('#ppHint'); if (h) h.classList.remove('pmg-on'); }
function partyHintArm(wait) {
  partyHintOff(); const v = S.party; if (!v || partyCur().over || partyWandArmed) return;
  const n = partyMoves(); if (n >= PARTY_HINT_UNTIL) return;
  partyHintT = setTimeout(partyHintShow, wait ?? (n < PARTY_HINT_NEW ? 700 : PARTY_HINT_IDLE));
}
function partyHintShow() {
  if (screen !== 'party' || partyView !== 'board') return;
  if (document.querySelector('#modal[open]')) return partyHintArm(3000);
  const b = document.querySelector?.('#ppBoard'), v = S.party, R = partyCur(); if (!b || !b.insertAdjacentHTML || !v || R.over || partyWandArmed || (!v.stamina && partyMode() !== 'kid')) return;
  const h = partyHintDir(R.board); if (!h) return;
  const N = Party.dim(R.board), c = k => (k + .5) / N * 100, at = h.at, row = Math.floor(at / N), col = at % N;
  const horiz = h.d === 'left' || h.d === 'right', a = 84, z = 16;
  const [x0, y0, x1, y1] = horiz ? (h.d === 'left' ? [a, c(row), z, c(row)] : [z, c(row), a, c(row)]) : (h.d === 'up' ? [c(col), a, c(col), z] : [c(col), z, c(col), a]);
  if (h.m) Party.lines(h.d, N).find(l => l.includes(h.m.at)).filter(i => R.board[i] === h.m.tier - 1).forEach(i => b.children[i]?.querySelector('.pp-tile')?.classList.add('pmg-pair'));
  const pos = `--x0:${x0}%;--y0:${y0}%;--x1:${x1}%;--y1:${y1}%`;
  b.insertAdjacentHTML('beforeend', `<i class="pmg-trail ${horiz ? 'h' : 'v'}" style="${pos}"></i><img class="pmg-finger" style="${pos}" src="${artPath('tut-hand')}" alt="">`);
  const t = document.querySelector('#ppHint'); if (t) { t.textContent = 'Swipe to slide all pets — two alike merge!'; t.classList.add('pmg-on'); }
}
function partyPlay() { if (typeof arcadeOpen === 'function' && !arcadeOpen('party')) return partyClosed(); screenChangedAt = Date.now(); partyView = 'board'; partyMark('board'); partyBoard(); }
function partyBoard(fx = null) {
  const v = S.party, md = partyMode(), r = partyCur(md), merged = new Set((fx?.merges || []).map(m => m.at)), kid = md === 'kid', hard = md === 'hard';
  if (kid) partyWandArmed = false;
  const cells = r.board.map((t, i) => `<div class="pp-cell">${t ? `<button class="pp-tile t${t} ${merged.has(i) ? 'pop' : ''} ${fx?.spawned === i ? 'new' : ''} ${partyWandArmed ? 'pick' : ''}" onclick="partyTileTap(${i})" aria-label="${Party.tiers[t - 1][1]}">${denPlain}<img src="${partyArt(t)}" alt=""><b>${t}</b></button>` : ''}</div>`).join('');
  const items = Party.itemIds.map(id => `<button class="pp-item ${partyWandArmed && id === 'wand' ? 'armed' : ''}" onclick="partyItem('${id}')" aria-label="${Party.items[id].name}">${denPlain}${partyIcon(id, v.items[id] || 0)}<small>${r.used[id] || 0}/${Party.roundLimit[id]}</small></button>`).join('');
  const H = Party.modes.hard, goalT = kid ? Party.modes.kid.goal : H.goal, goalDone = kid ? r.won : r.goal;
  const goalPill = `<span class="pmg-goal ${goalDone ? 'done' : ''}">Goal<b><img src="${partyArt(goalT)}" alt="">${goalDone ? '✓' : ''}</b></span>`;
  const hud = kid ? `<span>Moves<b>${fmt(r.moves || 0)}</b></span><span class="pmg-tophud">Top pet<b class="pmg-top">${r.top ? Party.tiers[r.top - 1][1] : '—'}</b></span>${goalPill}`
    : hard ? `<span>Score<b>${fmt(r.score)}</b></span><span class="pmg-left ${r.left <= 20 ? 'low' : ''}">Moves left<b>${r.left}</b></span>${goalPill}<span class="pmg-stam ${v.stamina ? '' : 'pp-zero'}">Stamina<b>${v.stamina}<small>/${Party.staminaMax}</small></b></span>`
    : `<span>Score<b>${fmt(r.score)}</b></span><span>Best<b>${fmt(v.best)}</b></span><span class="pmg-tophud">Top pet<b class="pmg-top">${r.top ? Party.tiers[r.top - 1][1] : '—'}</b></span><span class="pmg-stam ${v.stamina ? '' : 'pp-zero'}">Stamina<b>${v.stamina}<small>/${Party.staminaMax}</small></b></span>`;
  const dead = !r.over ? '' : hard && r.left <= 0 ? `<div class="pp-dead"><h2>Out of moves</h2><p>Score ${fmt(r.score)} is kept as a result.</p><button onclick="partyRestart()">${denPlain}New round</button></div>`
    : `<div class="pp-dead"><h2>Deadlock!</h2><p>No moves left. Use an item or start a new round (your score ${fmt(r.score)} is kept as a result).</p><button onclick="partyRestart()">${denPlain}New round</button></div>`;
  $('#main').innerHTML = `<section class="pp-room pp-play" style="--ppbg:url('${artPath('comp-party-bg')}')">
   <div class="pp-top"><button data-back aria-label="Back" onclick="showParty()">‹</button><span class="pp-time">${partyClock(Party.ends(v.period) - Date.now())}</span>${kid ? `<span class="pp-wallet pmg-modetag">🧸 Kids</span>` : `<span class="pp-wallet">${hard ? '<i class="pmg-hardtag">Hard</i>' : ''}${partyIcon('potion')}<b>${v.stamina}</b></span>`}</div>
   <div class="pp-hud ${kid ? 'pmg-hud3' : ''}">${hud}</div>
   <div class="pp-board ${kid ? 'pmg-b3' : ''}" id="ppBoard" style="--pn:${Party.dim(r.board)}">${cells}${dead}</div>
   ${fx?.points ? `<div class="pp-float">+${fx.points}</div>` : ''}
   <p class="pp-hint" id="ppHint">${partyWandArmed ? 'Tap a pet to raise it one tier.' : fx?.fresh ? 'Fresh garden! The smallest pets made room.' : 'Swipe: all pets slide. Two alike merge into a bigger pet.'}</p>
   ${kid ? '' : `<div class="pp-items">${items}</div>`}
   <div class="pp-bar pp-gamebar"><button onclick="partyGallery()">${denPlain}<i>📖</i><small>Gallery</small></button><button onclick="partyAskRestart()">${denPlain}<i>↻</i><small>New round</small></button><button onclick="partyRules()">${denPlain}<i>?</i><small>Rules</small></button></div>
  </section>`;
  const b = $('#ppBoard'); if (b) { b.addEventListener('pointerdown', partyDown); b.addEventListener('pointerup', partyUp); b.addEventListener('pointercancel', () => partyTouch = null); }
  partyStop(); partyTimer = setInterval(partyTick, 1000); partyHintArm();
}
function partyDown(e) { partyTouch = { x: e.clientX, y: e.clientY }; partyHintOff(); }
function partyUp(e) {
  if (!partyTouch) return; const dx = e.clientX - partyTouch.x, dy = e.clientY - partyTouch.y; partyTouch = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return partyHintArm();
  partyMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
}
function partyMove(dir) {
  if (screen !== 'party' || partyView !== 'board') return;
  const v = S.party, md = partyMode();
  if (md === 'kid') {
    const r = partyKidLoad(), res = Party.kidSwipe(r, dir); if (!res.ok) return partyHintArm();
    partyMoveCount(); partyKidSave(); partyBoard(res);
    if (res.won) setTimeout(partyKidWin, 700);
    return;
  }
  const hard = md === 'hard', res = Party.swipe(v, dir, Date.now(), Math.random, hard);
  if (!res.ok) { if (res.err === 'stamina') partyNoStamina(); else partyHintArm(); return; }
  partyMoveCount(); save(); partyBoard(res);
  const r = partyCur(md), top = res.merges.reduce((m, x) => Math.max(m, x.tier), 0);
  if (res.goal) toast('Goal! ' + Party.tiers[Party.modes.hard.goal - 1][1] + ' · +' + fmt(Party.modes.hard.bonus));
  else if (top >= 6 && top === r.top && res.merges.some(m => m.tier === top)) toast(Party.tiers[top - 1][1] + ' joined the party!');
  if (hard && r.over && r.left <= 0) setTimeout(partyHardEnd, 800);
}
// Out of stamina: say so plainly and offer the potion (if the round limit allows) or the wait.
// Kids made the goal pet: a happy end, then the board stays to keep playing.
function partyKidWin() {
  if (screen !== 'party') return; const t = Party.modes.kid.goal;
  resultShow({ win: true, title: 'Well done!', kicker: '🧸 Kids · you made a ' + Party.tiers[t - 1][1], stars: 3,
    body: `<p class="wr-line"><img class="pmg-winpet" src="${partyArt(t)}" alt=""></p><p class="wr-line">Just for fun · no rewards</p>`,
    buttons: [['Keep playing', 'gold', 'partyBoard()'], ['New round', 'violet', 'partyRestart()']] });
}
// Hard round out of moves: the result (it already counts for the best score and Point Rewards).
function partyHardEnd() {
  if (screen !== 'party') return; const r = S.party.hr, v = S.party; if (!r) return;
  resultShow({ win: !!r.goal, title: r.goal ? 'Goal reached!' : 'Out of moves', kicker: 'Hard · ' + (r.top ? 'top pet ' + Party.tiers[r.top - 1][1] : ''), stars: r.goal ? (r.score >= v.best ? 3 : 2) : 1,
    score: r.score, body: `<p class="wr-line">Best round ${fmt(v.best)}</p>`, buttons: [['New round', 'gold', 'partyRestart()'], ['Lobby', 'violet', 'showParty()']] });
}
function partyNoStamina() {
  const v = S.party, have = v.items.potion || 0, used = partyCur().used.potion || 0, lim = Party.roundLimit.potion, next = Party.nextStamina(v);
  const can = have > 0 && used < lim, midnight = Math.ceil((Math.floor(Date.now() / 864e5) + 1) * 864e5 - Date.now());
  popup(`<h2>Out of stamina</h2><p class="pp-p">Every move costs 1 stamina. You have 0.</p><ul class="pp-rules"><li>+1 stamina in ${Math.max(1, Math.ceil(next / 60000))} min (one every 5 minutes)</li><li>Full ${Party.staminaMax} at 00:00 UTC, in ${partyClock(midnight)}</li><li>Stamina Potion: +${Party.potionStamina} (you have ${have}, used ${used}/${lim} this round)</li></ul>
   <div class="pp-row">${can ? `<button class="primary" onclick="document.querySelector('#modal').close();partyItem('potion')">${denPlain}Drink a potion (+${Party.potionStamina})</button>` : ''}<button onclick="document.querySelector('#modal').close()">${denPlain}Wait</button></div>${have ? '' : '<p class="pp-p">More potions: Point Rewards and Gift Packs.</p>'}`);
}
function partyKey(e) { if (screen === 'party' && partyView === 'board' && !document.querySelector('#modal[open]')) { const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; if (d) { e.preventDefault(); partyMove(d); } } }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('keydown', partyKey);
function partyItem(id) {
  const v = S.party;
  if (id === 'wand') { if ((v.items.wand || 0) < 1) return toast('No Magic Wand'); partyWandArmed = !partyWandArmed; return partyBoard(); }
  const res = Party.useItem(v, id, undefined, partyMode() === 'hard');
  if (!res.ok) return toast({ none: 'None left: Point Rewards and Gift Packs give more', limit: 'Limit for this round reached', empty: 'The board is empty', nothing: 'No tier 1 pets on the board' }[res.err] || 'Cannot use now');
  save(); partyBoard(); toast(Party.items[id].name + ' used');
}
function partyTileTap(i) {
  if (!partyWandArmed) return;
  const res = Party.useItem(S.party, 'wand', i, partyMode() === 'hard'); partyWandArmed = false;
  if (!res.ok) { partyBoard(); return toast(res.err === 'limit' ? 'Limit for this round reached' : 'This pet cannot rise'); }
  save(); partyBoard({ merges: [{ at: i, tier: partyCur().board[i] }] });
}
function partyAskRestart() { if (partyMode() === 'kid') return partyRestart(); popup(`<h2>New round?</h2><p class="pp-p">Your score of this round (${fmt(partyCur().score)}) stays as a result. Points and item uses start again; stamina is kept.</p><div class="pp-row"><button class="primary" onclick="partyRestart()">${denPlain}New round</button><button onclick="document.querySelector('#modal').close()">${denPlain}Keep playing</button></div>`); }
function partyRestart() {
  document.querySelector('#modal')?.close?.(); const md = partyMode();
  if (md === 'kid') { partyKidR = Party.newRound(Math.random, 'kid'); partyKidSave(); } else { Party.restart(S.party, Math.random, md === 'hard'); save(); }
  partyBoard();
}
function partyRules() {
  const at = (id, c, r, n, w = 60, h = 60) => `<span style="display:block;width:${w}px;height:${h}px;background:url('${artPath(id)}') ${c > 1 ? (n % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(n / c) / (r - 1) * 100 : 0}% / ${c * 100}% ${r * 100}% no-repeat"></span>`;
  const pet = (t, w = 44) => `<img class="hw-img" style="max-width:${w}px" src="${partyArt(t)}" alt="">`;
  howPop('How to play', [
    [pet(1) + '<i>➜</i>', 'Swipe', 'All pets slide. A move costs 1 stamina.'],
    [pet(1, 24) + '<i>+</i>' + pet(1, 24) + '<i>=</i>' + pet(2, 32), 'Two alike merge', 'A bigger pet and more points.'],
    [at('comp-party-items', 2, 2, 0) , 'Stuck?', 'Use an item or start a new round.']],
    `Your best round ranks you · stamina +1 every ${Party.regenMs / 60e3} min.`,
    Object.keys(PARTY_MODES).map(k => [PARTY_MODES[k], partyModeLine(k)]));
}
function partyTrack() {
  const v = S.party, col = (row, c, i) => { const got = v.track[c].includes(i), open = Party.trackOpen(v, i), locked = c !== 'b' && !v.unlock[c];
    return `<button class="pp-cellg ${c} ${got ? 'got' : ''} ${open && !got && !locked ? 'ready' : ''}" onclick="partyTrackTap('${c}',${i})">${denPlain}${partyGifts(row[c])}${locked ? '<i class="pp-lock">🔒</i>' : got ? '<i class="pp-tick">✓</i>' : ''}</button>`; };
  popup(`<div class="pp-track"><h2>Point Rewards</h2><div class="pp-thead"><span>Basic</span><button onclick="partyUnlock('a')" ${v.unlock.a ? 'disabled' : ''}>${denPlain}Plus Pass ${v.unlock.a ? '✓' : '🔒 ' + Party.unlock.a}</button><button onclick="partyUnlock('h')" ${v.unlock.h ? 'disabled' : ''}>${denPlain}Premium Pass ${v.unlock.h ? '✓' : '🔒 ' + Party.unlock.h}</button></div>
   <div class="pp-tlist">${Party.track.map((row, i) => `<div class="pp-trow ${Party.trackOpen(v, i) ? 'open' : ''} ${Party.track[i + 1] && Party.trackOpen(v, i + 1) ? 'next' : ''}">${col(row, 'b', i)}<span class="pp-at ${Party.trackOpen(v, i) ? 'on' : ''}"><i>${fmt(row.at)}</i></span>${col(row, 'a', i)}${col(row, 'h', i)}</div>`).join('')}</div>
   <p class="pp-total">Total points earned: <b>${fmt(v.total)}</b> · unlocks cost prisms</p></div>`);
}
function partyTrackTap(c, i) {
  const v = S.party; if (c !== 'b' && !v.unlock[c]) return partyUnlock(c);
  const give = Party.trackClaim(v, c, i); if (!give) return toast(Party.trackOpen(v, i) ? 'Already claimed' : 'Reach ' + fmt(Party.track[i].at) + ' total points');
  partyPay(give); save(); partyTrack(); toast('Gift claimed');
}
// The offer window of a locked column (reference: big art, Value, "All available rewards after purchase", "Current
// level rewards after purchase", "Returned immediately after purchase", price button). Our price is in prisms.
function partyUnlock(c) {
  const v = S.party; if (v.unlock[c]) return partyTrack();
  const name = c === 'a' ? 'Plus Pass' : 'Premium Pass', open = Party.colGifts(v, c, true);
  popup(`<div class="pp-offer ${c}" style="--ppbg:url('${artPath('comp-party-bg')}')"><img class="pp-offer-pet" src="${partyArt(c === 'a' ? 10 : 11)}" alt="">
   <span class="pp-value">Value ${uiIcon('prism')} ${fmt(Party.value[c])}</span><h2>${name}</h2>
   <div class="pp-offer-box"><small>All available rewards after purchase</small><div class="pp-gl pp-scroll">${partyGifts(Party.colGifts(v, c, false))}</div>
    <small>Current level rewards after purchase</small><div class="pp-gl pp-scroll">${Object.keys(open).length ? partyGifts(open) : '<p class="pp-p">Reach 1 point first</p>'}</div></div>
   <p class="pp-refund">Returned immediately after purchase ${uiIcon('prism')} <b>${Party.refund[c]}</b></p>
   <button class="primary pp-buy" onclick="partyUnlockBuy('${c}')">${denPlain}${uiIcon('prism')} ${fmt(Party.unlock[c])}</button></div>`);
}
function partyUnlockBuy(c) {
  const v = S.party; if (!Party.unlockCol(v, S, c)) return toast('Not enough prisms (' + Party.unlock[c] + ')');
  save(); wallet(); partyTrack(); toast((c === 'a' ? 'Plus Pass' : 'Premium Pass') + ' unlocked');
}
function partyPacksPop() {
  const v = S.party;
  popup(`<h2>Gift Pack</h2><div class="pp-packs">${Party.packs.map(p => { const n = v.packs[p.id] || 0; return `<div class="pp-pack"><div><b>${p.name}</b><small>Event purchase limit: ${n}/${p.limit}</small></div><div class="pp-gl">${partyGifts(p.give)}</div><button class="primary" ${n >= p.limit ? 'disabled' : ''} onclick="partyBuyPack('${p.id}')">${denPlain}${n >= p.limit ? 'Sold out' : uiIcon('prism') + ' ' + p.price}</button></div>`; }).join('')}</div><p class="pp-p">Packs cost prisms (real-money payment is not built).</p>`);
}
function partyBuyPack(id) { const give = Party.buyPack(S.party, S, id); if (!give) return toast('Not enough prisms or sold out'); partyPay(give); save(); wallet(); partyPacksPop(); toast('Pack bought'); }
function partyRankPop() {
  const v = S.party, list = Party.field(v.period).map(x => ({ ...x, me: false }));
  if (v.best) list.push({ name: S.name || 'Reina', score: v.best, at: v.bestAt, me: true });
  list.sort((a, b) => b.score - a.score || a.at - b.at);
  const row = (x, i) => `<div class="pp-rk ${x.me ? 'me' : ''}"><b>${i + 1}</b><span>${x.me ? (S.name || 'Reina') : x.name + ' <small>AI</small>'}</span><em>${fmt(x.score)}</em></div>`;
  const pod = [1, 0, 2].map(i => list[i] ? `<div class="pp-pod p${i + 1}"><i>${i + 1}</i><b>${list[i].me ? (S.name || 'Reina') : list[i].name}</b><small>${list[i].me ? '' : 'AI · '}${fmt(list[i].score)}</small></div>` : `<div class="pp-pod p${i + 1}"><i>${i + 1}</i><b>Vacant</b></div>`).join('');
  const myRank = Party.rankOf(v.best, v.bestAt, v.period);
  popup(`<h2>Rankings</h2><div class="pp-podium">${pod}</div><div class="pp-rlist">${list.slice(3, 30).map((x, i) => row(x, i + 3)).join('') || '<p class="pp-p">No one on the leaderboard yet</p>'}</div>
   <div class="pp-mine"><b>${myRank || 'None'}</b><span>${S.name || 'Reina'}</span><em>Point: ${fmt(v.best)}</em></div>`);
}
function partyRewardsPop() {
  const v = S.party, rank = Party.rankOf(v.best, v.bestAt, v.period);
  popup(`<h2>Personal rewards</h2><div class="pp-packs">${Party.ranks.map(t => `<div class="pp-pack"><div><b>No.${t.from}${t.to > t.from ? '~' + t.to : ''}</b><small>Best score at least ${fmt(t.min)}</small></div><div class="pp-gl">${partyGifts(t.give)}</div></div>`).join('')}</div>
   <p class="pp-total">My Rank: <b>${rank || 'None'}</b> · My Point: <b>${fmt(v.best)}</b></p><p class="pp-p">Sent to the bag automatically when the event ends (in ${partyClock(Party.ends(v.period) - Date.now())}).</p>`);
}
let partyAchTab = 'ach';
function partyAchPop(tab = partyAchTab) {
  partyAchTab = tab; const v = S.party;
  const ach = Object.entries(Party.achieve).map(([t, give]) => { t = +t; const done = v.reach >= t, got = v.ach.includes(t);
    return `<div class="pp-ach"><span class="pp-achpet"><img src="${partyArt(t)}" alt=""><b>${t}</b></span><div><small>${Party.tiers[t - 1][1]} made once in a single round (${done ? 1 : 0}/1)</small><div class="pp-gl">${partyGifts(give)}</div></div>
     <button class="${got ? 'got' : done ? 'ready' : 'undone'}" ${got || !done ? 'disabled' : ''} onclick="partyAchClaim(${t})">${denPlain}${got ? 'Claimed' : done ? 'Claim' : 'Undone'}</button></div>`; }).join('');
  const gal = Party.tiers.slice(0, -1).map((x, i) => `<div class="pp-gal"><span class="pp-achpet"><img src="${partyArt(i + 1)}" alt=""><b>${i + 1}</b></span><i>+</i><span class="pp-achpet"><img src="${partyArt(i + 1)}" alt=""><b>${i + 1}</b></span><i>➜</i><span class="pp-achpet"><img src="${partyArt(i + 2)}" alt=""><b>${i + 2}</b></span><em>Point +${Party.points(i + 2)}<small>${Party.tiers[i + 1][1]}</small></em></div>`).join('');
  popup(`<h2>${tab === 'ach' ? 'Achievements' : 'Gallery'}</h2><div class="pp-achlist">${tab === 'ach' ? ach : gal}</div>
   <div class="pp-tabs"><button aria-pressed="${tab === 'ach'}" onclick="partyAchPop('ach')">${denPlain}Achievements</button><button aria-pressed="${tab === 'gal'}" onclick="partyAchPop('gal')">${denPlain}Gallery</button></div>`);
}
function partyGallery() { partyAchPop('gal'); }
function partyAchClaim(t) { const give = Party.achClaim(S.party, t); if (!give) return; partyPay(give); save(); partyAchPop('ach'); toast('Achievement reward claimed'); }
