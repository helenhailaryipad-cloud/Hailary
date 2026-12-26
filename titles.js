// Titles (user photos of the reference's Title screen, opened from the Character page: categories Celebrity / Event /
// Romance / Ranking, an overview "Source of Title" with counts, a big painted title emblem over the hero, CP and stats,
// "Title Anecdote", Activate (Activatable) then Equip (Forever)). Own names and emblems: each title is a painted wordmark
// in the style of the game logo (image model with logo-v2 as the style reference, scripts/art-source/titles/
// mark-<id>.webp -> atlas title-marks by scripts/build-title-art.py; user: "beautiful, in the style of our game, varied,
// for some merit"). Celebrity = No.1 in a daily event, Ranking = No.1 in a weekly / season ranking (granted where those
// rankings pay, titleGrant), Romance = Blossom Vow milestones, Event = achievements from the save (Titles.check). A new
// title arrives "Activatable" with a letter in the Mail; Activate turns its stats on for good; one is worn over Reina.
// Rules are pure (node scripts/test-titles.mjs); the screen is below TITLES_UI. All numbers are placeholders.
const Titles = {
  cats: [['celeb', 'Fame'], ['event', 'Events'], ['romance', 'Friends'], ['rank', 'Ranks']],
  list: [
    { id: 'meadow', cat: 'celeb', name: 'Meadow Champion', look: 'flame', motif: '🌼', how: '1st place in a Burrow Blitz daily ranking', stats: { attack: 300, defense: 100, health: 6000, penetration: 100 } },
    { id: 'sweetheart', cat: 'romance', name: 'Blossom Sweetheart', look: 'rose', motif: '💗', how: '1st place in a Blossom Vow daily ranking', stats: { attack: 300, defense: 100, health: 6000, penetration: 100 } },
    { id: 'lagoon', cat: 'celeb', name: 'Lagoon Star', look: 'tide', motif: '🐚', how: '1st place in a Pet Merge event', stats: { attack: 350, defense: 120, health: 7000, penetration: 120 } },
    { id: 'arcade', cat: 'celeb', name: 'Arcade Legend', look: 'flame', motif: '🎯', how: '1st place in a featured mini game turn', stats: { attack: 350, defense: 120, health: 7000, penetration: 120 } },
    { id: 'siege', cat: 'rank', name: 'Siege Breaker', look: 'gold', motif: '🏰', how: '1st place in a Pet Siege week', stats: { attack: 400, defense: 150, health: 8000, penetration: 150 } },
    { id: 'duel', cat: 'rank', name: 'Star Duel Champion', look: 'star', motif: '⚔️', how: '1st place in a Star Duel season', stats: { attack: 600, defense: 200, health: 12000, penetration: 200 } },
    { id: 'slayer', cat: 'event', name: 'Guardian Slayer', look: 'frost', motif: '🗡️', how: 'Defeat 50 dungeon guardians', stats: { attack: 150, health: 3000 }, check: s => (s.dungeonWins || 0) >= 50 },
    { id: 'harvester', cat: 'event', name: 'Swift Harvester', look: 'leaf', motif: '🍓', how: 'Clear Harvest Pairs in 1:30 or less', stats: { attack: 100, health: 2000, defense: 50 }, check: s => s.pairsBest > 0 && s.pairsBest <= 90 },
    { id: 'virtuoso', cat: 'event', name: 'Crystal Virtuoso', look: 'frost', motif: '💎', how: 'Score 8,000 in Crystal Cascade', stats: { attack: 100, health: 2000, penetration: 50 }, check: s => (s.cascadeBest || 0) >= 8000 },
    { id: 'burrow', cat: 'event', name: 'Burrow Ace', look: 'leaf', motif: '🐹', how: 'Score 700 in Burrow Blitz', stats: { attack: 100, health: 2000, defense: 50 }, check: s => (s.burrow?.all || 0) >= 700 },
    { id: 'orbs', cat: 'event', name: 'Orb Sage', look: 'star', motif: '🔮', how: 'Collect all ten Wish Orbs', stats: { attack: 200, health: 4000, penetration: 100 }, check: s => Object.keys(s.rites?.orbs || {}).length >= 10 },
    { id: 'halo', cat: 'event', name: 'Halo Keeper', look: 'rose', motif: '✨', how: 'Own all four Star Rites auras', stats: { attack: 250, health: 5000, defense: 100 }, check: s => Object.keys(s.rites?.auras || {}).length >= 4 },
    { id: 'sunwing', cat: 'event', name: 'Aurelian Bearer', look: 'gold', motif: '🪽', how: 'Own the Aurelian Sunwings', stats: { attack: 500, health: 10000, penetration: 200 }, check: s => (s.reinaFashion?.wingSkins || []).includes('fashion-wing-32') },
    { id: 'angler', cat: 'event', name: 'Master Angler', look: 'tide', motif: '🎣', how: 'Catch 15 different kinds of fish', stats: { attack: 120, health: 2500, defense: 60 }, check: s => Object.keys(s.fishCards || {}).length >= 15 },
    { id: 'winged', cat: 'event', name: 'Sky Wingmaster', look: 'frost', motif: '🕊️', how: 'Own 15 pairs of wings', stats: { attack: 150, health: 3000, penetration: 60 }, check: s => (s.reinaFashion?.wingSkins || []).length >= 15 },
    { id: 'beast', cat: 'event', name: 'Beast Whisperer', look: 'leaf', motif: '🐾', how: 'Collect 20 pets', stats: { attack: 150, health: 3000, defense: 80 }, check: s => (s.owned || []).filter(id => /^d\d+$/.test(id)).length >= 20 },
    { id: 'faithful', cat: 'event', name: 'Faithful Wayfarer', look: 'star', motif: '🏮', how: 'Sign in on 28 days of one month', stats: { attack: 120, health: 2500, defense: 60 }, check: s => (s.blessings?.n || 0) >= 28 },
    { id: 'patron', cat: 'event', name: 'Golden Patron', look: 'gold', motif: '💰', how: 'Hold 500,000 gold at once', stats: { attack: 120, health: 2500, penetration: 60 }, check: s => (s.gold || 0) >= 500000 },
    { id: 'cloud', cat: 'event', name: 'Storm Conqueror', look: 'frost', motif: '⚡', how: 'Earn 1,200 Carnage Points in one Cloud War day', stats: { attack: 200, health: 4000, penetration: 80 }, check: s => (s.cloud?.carnage || 0) >= 1200 },
    { id: 'bond', cat: 'romance', name: 'Blossom Bond', look: 'rose', motif: '🌸', how: 'Bond with a partner in Blossom Vow', stats: { attack: 299, defense: 120, health: 5200, penetration: 120 }, check: s => !!s.vow?.partner },
    { id: 'eternal', cat: 'romance', name: 'Eternal Vow', look: 'rose', motif: '💍', how: 'Raise the Love Lock to level 5', stats: { attack: 450, defense: 160, health: 8000, penetration: 160 }, check: s => typeof Vow !== 'undefined' && Number.isInteger(s.vow?.lock) && Vow.lockLevel(s.vow.lock).lv >= 5 },
    { id: 'dragonheart', cat: 'event', name: 'Dragonheart', look: 'flame', motif: '🐉', how: 'Defeat 300 dungeon guardians', stats: { attack: 400, health: 8000, defense: 150 }, check: s => (s.dungeonWins || 0) >= 300 },
    { id: 'wildcrown', cat: 'event', name: 'Wildcrown Sovereign', look: 'gold', motif: '🦁', how: 'Activate the Companion Privilege', stats: { attack: 400, defense: 200, health: 8000, penetration: 200 }, check: s => typeof CompUp !== 'undefined' && CompUp.privOn(s) },
    { id: 'curator', cat: 'event', name: 'Album Curator', look: 'star', motif: '📚', how: 'Complete 7 sets of the Wonder Album', stats: { attack: 300, defense: 120, health: 6000, penetration: 120 }, check: s => typeof Album !== 'undefined' && Album.fullCount(s) >= 7 },
    { id: 'collector', cat: 'event', name: 'Grand Collector', look: 'gold', motif: '🏆', how: 'Complete every regular set of the Wonder Album', stats: { attack: 600, defense: 240, health: 12000, penetration: 240 }, check: s => typeof Album !== 'undefined' && Album.fullCount(s) >= Album.regular().length },
    { id: 'pactkindred', cat: 'romance', name: 'Kindred Lanterns', look: 'gold', motif: '🏮', how: 'Become friends (Friendship)', stats: { attack: 200, defense: 80, health: 4000, penetration: 80 }, check: s => !!s.pact?.p },
    { id: 'pactstarbound', cat: 'romance', name: 'Starbound Pair', look: 'star', motif: '🌠', how: 'Be in a Friendship with the Love Lock at level 30', stats: { attack: 350, defense: 130, health: 7000, penetration: 130 }, check: s => !!s.pact?.p && typeof Pact !== 'undefined' && Pact.lockLv(s) >= 30 },
    { id: 'pactaccord', cat: 'romance', name: 'Moonlit Accord', look: 'frost', motif: '🌙', how: 'Perform the Moonlit Grand Rite and reach Love Lock 60', stats: { attack: 500, defense: 180, health: 10000, penetration: 180 }, check: s => !!s.pact?.p && (s.pact.done || []).includes(2) && typeof Pact !== 'undefined' && Pact.lockLv(s) >= 60 },
  ],
  // Painted emblems (atlas title-marks, 4 columns, one cell per title in this order).
  markOrder: ['meadow', 'lagoon', 'arcade', 'siege', 'duel', 'sweetheart', 'bond', 'eternal', 'slayer', 'dragonheart', 'harvester', 'virtuoso', 'burrow', 'orbs', 'halo', 'sunwing', 'angler', 'winged', 'beast', 'faithful', 'patron', 'cloud', 'wildcrown', 'pactkindred', 'pactstarbound', 'pactaccord', 'curator', 'collector'],
  markRows: 7,
  byId(id) { return this.list.find(t => t.id === id); },
  state(s) { return s.titles || (s.titles = { got: {}, on: [], worn: '' }); },
  status(s, id) { const v = s.titles; return !v?.got?.[id] ? 'locked' : v.on.includes(id) ? (v.worn === id ? 'worn' : 'active') : 'ready'; },
  // Grants a title (once). Returns the title when it is new.
  grant(s, id, now = Date.now()) { const t = this.byId(id), v = this.state(s); if (!t || v.got[id]) return null; v.got[id] = now; return t; },
  // Achievement titles whose milestone is met. Returns the newly granted ones.
  check(s, now = Date.now()) { return this.list.filter(t => t.check && !s.titles?.got?.[t.id] && t.check(s)).map(t => this.grant(s, t.id, now)).filter(Boolean); },
  activate(s, id) { const v = this.state(s); if (!v.got[id] || v.on.includes(id)) return false; v.on.push(id); if (!v.worn) v.worn = id; return true; },
  wear(s, id) { const v = this.state(s); if (id && !v.on.includes(id)) return false; v.worn = id || ''; return true; },
  // Stats of every activated title (worn or not), added in WonderGear stats().
  total(s) { return this.bonus(s); },
  // every activated title also adds a small All Stats Bonus (economy pass 2026-12-15: flat title stats were ~0.4% of a day-180 player's power)
  allPct: .3,
  bonus(s) { const b = {}; for (const id of s.titles?.on || []) { const t = this.byId(id); if (!t) continue; for (const [k, n] of Object.entries(t.stats || {})) b[k] = (b[k] || 0) + n; b.finalPercent = Math.round(((b.finalPercent || 0) + this.allPct) * 100) / 100; } return b; },
  cp(t) { const x = t.stats; return Math.round(((x.attack || 0) * 10 + (x.defense || 0) * 8 + (x.health || 0) * .5 + (x.penetration || 0) * 9)*(globalThis.WonderScale?.mul||1)); },
  valid(v) {
    if (v === undefined) return true;
    const ids = this.list.map(t => t.id);
    return !!v && typeof v === 'object' && !!v.got && typeof v.got === 'object' && Object.entries(v.got).every(([k, n]) => ids.includes(k) && Number.isSafeInteger(n) && n >= 0)
      && Array.isArray(v.on) && new Set(v.on).size === v.on.length && v.on.every(id => v.got[id] !== undefined) && typeof v.worn === 'string' && (v.worn === '' || v.on.includes(v.worn));
  }
};
if (typeof module !== 'undefined') module.exports = { Titles };

// TITLES_UI
let titleSel = '', titleCat = '', titleFrom = 'home';
// Grants a title, mails the letter and shows a note. Safe to call from any ranking pay-out.
function titleLetter(t) { if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Title earned: ' + t.name, from: 'Hall of Wonders', text: t.how + '. Open your Titles to activate "' + t.name + '" and gain its stats for good.', items: {} }); }
function titleGrant(id) {
  if (typeof S === 'undefined') return null;
  const t = Titles.grant(S, id); if (!t) return null;
  titleLetter(t); if (WonderGear.socialNote) WonderGear.socialNote(S, 'New title: ' + t.name + '!');
  if (typeof toast === 'function') setTimeout(() => toast('New title: ' + t.name + ' · activate it in Titles'), 600);
  return t;
}
function titlesCheck() { if (typeof S === 'undefined') return; const got = Titles.check(S); for (const t of got) { titleLetter(t); if (typeof toast === 'function') setTimeout(() => toast('New title: ' + t.name), 600); } if (got.length) save(); }
// The painted emblem of a title (falls back to lettering when it has no picture).
function titlePlate(t, cls = '') {
  const n = Titles.markOrder.indexOf(t.id);
  if (n < 0) return `<span class="tt-plate tt-${t.look} ${cls}"><b data-t="${esc(t.name)}">${esc(t.name)}</b></span>`;
  return `<span class="tt-mark ${cls}" role="img" aria-label="${esc(t.name)}" style="--mx:${(n % 4) / 3 * 100}%;--my:${Math.floor(n / 4) / (Titles.markRows - 1) * 100}%;--marks:url('${artPath('title-marks')}')"></span>`;
}
function titleStatRows(stats, all = false) {
  const names = { attack: ['ATK', 'attack'], health: ['HP', 'health'], defense: ['DEF', 'defense'], penetration: ['ARP', 'accuracy'] };
  const pct = all ? stats.finalPercent || 0 : Titles.allPct;
  return Object.keys(names).filter(k => all || k in stats).map(k => `<li><span>${uiIcon(names[k][1], 'tt-ico')}${names[k][0]}</span><b>${fmt(stats[k] || 0)}</b></li>`).join('')
    + (pct ? `<li><span>${uiIcon('attack', 'tt-ico')}All Stats</span><b>+${pct}%</b></li>` : '');
}
function openTitles(from = 'home') { titleFrom = from; titleSel = ''; titleCat = ''; go('titles'); }
function titleGo(id) { titleSel = id; showTitles(); }
function titleCatGo(c) { titleCat = c; showTitles(); const g = document.querySelector('.tt2-grid'); if (g) g.scrollTop = 0; }
function titleDue() { return typeof S !== 'undefined' && Titles.list.some(t => Titles.status(S, t.id) === 'ready'); }
// One gallery (2026-12-24): the hero with the chosen title above, every title as its painted mark below; category chips count what she
// has. Titles to activate come first, then owned, then the rest in full colour with how to earn them.
function showTitles() {
  titlesCheck();
  const v = Titles.state(S), pick = Titles.byId(titleSel) || Titles.byId(v.worn), keep = document.querySelector('.tt2-grid')?.scrollTop || 0;
  const st = t => Titles.status(S, t.id), order = { ready: 0, worn: 1, active: 2, locked: 3 };
  const list = Titles.list.filter(t => !titleCat || t.cat === titleCat).map((t, i) => [t, i]).sort((a, b) => order[st(a[0])] - order[st(b[0])] || a[1] - b[1]).map(x => x[0]);
  const chip = (c, label, all) => `<button class="${titleCat === c ? 'on' : ''}" onclick="titleCatGo('${c}')">${denPlain}<b>${label}</b><small>${all.filter(t => v.got[t.id] !== undefined).length}/${all.length}</small>${all.some(t => st(t) === 'ready') ? '<em></em>' : ''}</button>`;
  const chips = chip('', 'All', Titles.list) + Titles.cats.map(([c, label]) => chip(c, label, Titles.list.filter(t => t.cat === c))).join('');
  const tag = { ready: '<i class="new">Activate!</i>', worn: '<i class="worn">Worn</i>', active: '<i class="ok">✓</i>', locked: '' };
  const cards = list.map(t => `<button class="tt2-card s-${st(t)} ${pick && t.id === pick.id ? 'on' : ''}" onclick="titleGo('${t.id}')" aria-label="${esc(t.name)}">${denPlain}${titlePlate(t)}<b>${esc(t.name)}</b>${tag[st(t)]}</button>`).join('');
  const s = pick ? st(pick) : '', tot = Titles.total(S);
  const act = !pick ? '' : s === 'locked' ? `<p class="tt2-how">${esc(pick.how)}</p>` : s === 'ready' ? `<button class="tt-btn" onclick="titleActivate('${pick.id}')">${denPlain}Activate</button>`
    : s === 'active' ? `<button class="tt-btn" onclick="titleWear('${pick.id}')">${denPlain}Wear</button>` : `<button class="tt-btn alt" onclick="titleWear('')">${denPlain}Take off</button>`;
  const info = pick ? `<h2>${esc(pick.name)}</h2><p class="tt-cp">⚔ ${s === 'locked' || s === 'ready' ? '+' : ''}${fmt(wgCP(pick.stats))}</p><ul class="tt-stats">${titleStatRows(pick.stats)}</ul>${act}`
    : `<h2>All your titles</h2><p class="tt-cp">⚔ ${fmt(wgCP(tot))}</p><ul class="tt-stats">${titleStatRows(tot, true)}</ul><p class="tt2-how">Tap a title below.</p>`;
  $('#main').innerHTML = `<section class="tt-room tt2">
   <div class="tt-head"><button class="tt-back" data-back onclick="go('${!titleFrom || titleFrom === 'character' ? 'home' : titleFrom}')" aria-label="Back">‹</button><h1>Titles</h1><span class="tt-count">${v.on.length}/${Titles.list.length} active</span></div>
   <div class="tt2-stage"><div class="tt2-fig">${pick ? titlePlate(pick, 'big') : ''}<img src="${reinaWorldLookPath()}" alt=""></div><div class="tt2-info">${info}<p class="tt2-tot">All active titles together <b>⚔ ${fmt(wgCP(tot))}</b></p></div></div>
   <div class="tt2-chips">${chips}</div><div class="tt2-grid">${cards}</div>${titleFrom === 'character' ? `<div class="reina-sheet-nav tt-cnav"><button aria-pressed="false" onclick="go('character')">${uiIcon('hero')}Character</button><button aria-pressed="true">${uiIcon('laurel')}Title</button></div>` : ''}</section>`;
  const g = document.querySelector('.tt2-grid'); if (g && keep) g.scrollTop = keep;
}
function titleActivate(id) { if (!Titles.activate(S, id)) return; if (typeof titleShown === 'string' && S.titles.worn === id) titleShown = id; save(); showTitles(); }
function titleWear(id) { if (!Titles.wear(S, id)) return; if (typeof titleShown === 'string') titleShown = id || ''; save(); showTitles(); }
// The worn title over Reina on the home screen (replaces the aura plate); tapping it opens the Titles.
function titleHome() { const t = Titles.byId(S.titles?.worn); return t ? `<button class="city-title" onclick="openTitles('home')" aria-label="Title: ${esc(t.name)}">${denPlain}${titlePlate(t)}</button>` : ''; }
