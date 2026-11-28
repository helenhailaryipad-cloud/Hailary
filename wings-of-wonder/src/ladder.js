'use strict';
// Sky Arena (user 2026-11-28: "Gameplay is the section where upgrade materials are given; the arena is here too").
// A ranking ladder in Gameplay -> Arena: 2,000 simulated AI adventurers (labelled AI), Reina challenges one of three
// rivals above her, a won fight takes the rival's place, every fight pays Arena Coins, the rank she holds when the UTC
// day turns pays a daily reward, the Arena Shop sells companion materials and items for coins (weekly limits).
// The field is fixed to her power when she first enters (`base`), like the Pet Siege defenders. Rules first, UI below
// LADDER_UI. All numbers are placeholders.
const Ladder = {
  size: 2000,
  free: 5, buyMax: 5, buyPrice: 20,            // challenges a UTC day, extra a day, prisms each
  coinsWin: 30, coinsLoss: 10,
  names: ['Lyra', 'Kaelen', 'Mirabel', 'Thorne', 'Seraphine', 'Orrin', 'Elowen', 'Bram', 'Isolde', 'Fennick', 'Rowan',
    'Calla', 'Darian', 'Nimue', 'Perrin', 'Sylva', 'Tobiah', 'Wren', 'Aldric', 'Junie', 'Corwin', 'Maelis', 'Hollis',
    'Aveline', 'Galen', 'Ilsa', 'Juno', 'Lorcan', 'Niamh', 'Sela'],
  titles: ['Swift', 'Brave', 'Silver', 'Starlit', 'Gale', 'Ember', 'Frost', 'Moon', 'Sun', 'Thorn', 'Storm', 'Dawn'],
  // Daily reward by the rank held when the UTC day turns: [last rank of the bracket, prisms, coins, bag items].
  daily: [[1, 200, 500, { chest3: 1 }], [3, 150, 400, { chest3: 1 }], [10, 100, 300, { chest2: 2 }], [50, 60, 200, { chest2: 1 }],
    [200, 40, 150, { chest1: 2 }], [1000, 20, 100, { chest1: 1 }], [2000, 10, 50, {}]],
  // Arena Shop: [bag item, coins, a week].
  shop: [['matMount', 40, 10], ['matElf', 40, 10], ['matCloak', 40, 10], ['matBack', 40, 10], ['matFootprint', 40, 10],
    ['matTail', 40, 10], ['awakenCore', 100, 5], ['shardbag', 80, 5], ['wish', 120, 5], ['gembox', 150, 3], ['chest2', 200, 3], ['petegg', 400, 1]],
  logMax: 20,
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  week(now = Date.now()) { const d = new Date(now); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  // The AI at a rank (rank 1 is the strongest).
  ai(base, rank) {
    const r = this.rng(rank * 7919 + 17), n = this.names[Math.floor(r() * this.names.length)], t = this.titles[Math.floor(r() * this.titles.length)];
    const k = (this.size - rank) / (this.size - 1), power = Math.round(base * (.5 + 3.5 * k ** 3) * (.97 + r() * .06));
    return { rank, name: t + ' ' + n, power, level: Math.max(1, Math.round(10 + 140 * k ** 2 + r() * 6)), face: Math.floor(r() * 7) + 1, server: 1 + Math.floor(r() * 40), ai: true };
  },
  // State with the day's reset; `due` = the daily reward of a finished day (paid once by `roll`).
  state(s, now = Date.now()) {
    const v = s.arena && typeof s.arena === 'object' ? s.arena : {};
    v.rank ??= this.size + 1; v.best ??= v.rank; v.coins ??= 0; v.used ??= 0; v.bought ??= 0; v.seed ??= 0; v.log ??= [];
    v.shop ??= { week: this.week(now), b: {} };
    if (v.shop.week !== this.week(now)) v.shop = { week: this.week(now), b: {} };
    s.arena = v; return v;
  },
  roll(s, power, now = Date.now()) {
    const v = this.state(s, now), today = this.day(now); let due = null;
    if (!v.base) v.base = Math.max(1000, Math.round(power || 1000));
    if (v.day !== today) {
      if (v.day && v.rank <= this.size) { const b = this.bracket(v.rank); due = { day: v.day, rank: v.rank, prisms: b[1], coins: b[2], items: b[3] }; s.scales = (s.scales || 0) + b[1]; v.coins += b[2]; }
      v.day = today; v.used = 0; v.bought = 0;
    }
    return { v, due };
  },
  bracket(rank) { return this.daily.find(b => rank <= b[0]) || this.daily[this.daily.length - 1]; },
  left(s, now) { const v = this.state(s, now); return this.free + v.bought - v.used; },
  // Three rivals above her: near, middle, far; Refresh draws another three.
  rivals(s, now) {
    const v = this.state(s, now), me = v.rank;
    if (me <= 1) return [2, 3, 4].map(r => this.ai(v.base, r));
    const gap = Math.max(1, Math.ceil(me * .03)), r = this.rng(v.seed * 31 + me), out = [];
    for (const k of [1, 3, 6]) {
      let rank = Math.max(1, me - Math.max(1, Math.round(gap * k * (.6 + r() * .8))));
      while (out.includes(rank) && rank > 1) rank--;
      if (!out.includes(rank) && rank < me) out.push(rank);
    }
    return out.sort((a, b) => b - a).map(x => this.ai(v.base, x));
  },
  refresh(s, now) { this.state(s, now).seed++; },
  chance(power, foe) { return Math.max(.05, Math.min(.97, .5 + (power / foe - 1) * 1.5)); },
  // A challenge: decided by power with a seeded roll; a win against a higher rank takes that rank.
  fight(s, rank, power, now = Date.now()) {
    const v = this.state(s, now);
    if (this.left(s, now) < 1 || !this.rivals(s, now).some(f => f.rank === rank)) return null;
    const foe = this.ai(v.base, rank), roll = this.rng(v.seed * 977 + v.used * 131 + rank + v.log.length * 7)();
    const win = roll < this.chance(power, foe.power), from = v.rank;
    v.used++;
    let climb = 0;
    if (win && rank < v.rank) { v.rank = rank; if (rank < v.best) { climb = Math.min(500, Math.ceil((Math.min(v.best, this.size + 1) - rank) / 4)); v.best = rank; s.scales = (s.scales || 0) + climb; } }
    const coins = win ? this.coinsWin : this.coinsLoss; v.coins += coins;
    if (win) v.seed++;
    v.log.unshift({ t: now, foe: foe.name, rank, win, from, to: v.rank }); v.log.length = Math.min(v.log.length, this.logMax);
    return { win, foe, from, to: v.rank, coins, climb };
  },
  buy(s, now) { const v = this.state(s, now); if (v.bought >= this.buyMax || (s.scales || 0) < this.buyPrice) return false; s.scales -= this.buyPrice; v.bought++; return true; },
  shopLeft(s, id, now) { const w = this.shop.find(x => x[0] === id); return w ? w[2] - (this.state(s, now).shop.b[id] || 0) : 0; },
  shopBuy(s, id, now) {
    const w = this.shop.find(x => x[0] === id), v = this.state(s, now);
    if (!w || this.shopLeft(s, id, now) < 1 || v.coins < w[1]) return false;
    v.coins -= w[1]; v.shop.b[id] = (v.shop.b[id] || 0) + 1; WonderGear.bagAdd(s, id, 1); return true;
  },
  // The ranking around the top and her own place.
  top(s, n = 50) { const v = this.state(s); const rows = []; for (let r = 1; rows.length < n && r <= this.size; r++) rows.push(r === v.rank ? { rank: r, me: true } : this.ai(v.base || 1000, r)); return rows; },
  due(s, now) { return this.left(s, now) > 0; },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
    if (!int(v.rank, 1, this.size + 1) || !int(v.best, 1, this.size + 1) || v.best > v.rank) return false;
    if (!int(v.coins, 0, 1e9) || !int(v.used, 0, 99) || !int(v.bought, 0, this.buyMax) || !int(v.seed, 0, 1e9)) return false;
    if (v.base !== undefined && !int(v.base, 1, 1e12)) return false;
    if (v.day !== undefined && typeof v.day !== 'string') return false;
    if (!Array.isArray(v.log) || v.log.length > this.logMax) return false;
    const ids = new Set(this.shop.map(x => x[0]));
    return !!v.shop && typeof v.shop.week === 'string' && v.shop.b && typeof v.shop.b === 'object' && Object.entries(v.shop.b).every(([k, n]) => ids.has(k) && int(n, 0, 99));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Ladder = Ladder;

// LADDER_UI ---------------------------------------------------------------------------------------------------------
let ladderBusy = false;
function ladderState() {
  const { v, due } = Ladder.roll(S, stats().power);
  if (due) {
    const label = 'No.' + due.rank;
    if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Sky Arena: ' + label, from: 'Arena Herald', text: 'Your place in the Sky Arena when ' + due.day + ' ended: ' + label + '. ' + fmt(due.prisms) + ' prisms and ' + fmt(due.coins) + ' Arena Coins went straight to your wallet.', items: { ...due.items } });
    save();
  }
  return v;
}
function ladderFace(f, cls = '') { return `<span class="ar-face ${cls}">${portrait(['nyra', 'kael', 'pip', 'vesper', 'briar', 'orin', 'guest'][f.face - 1] || 'guest')}</span>`; }
function ladderCoin() { return '<i class="ar-coin" aria-hidden="true">✦</i>'; }
function ladderRoom(tabs) {
  const v = ladderState(), power = stats().power, left = Ladder.left(S), me = v.rank <= Ladder.size ? 'No.' + fmt(v.rank) : 'Unranked';
  const cards = Ladder.rivals(S).map(f => {
    const c = Ladder.chance(power, f.power), tone = c >= .7 ? 'easy' : c >= .4 ? 'even' : 'hard';
    return `<div class="ar-rival ${tone}">${ladderFace(f)}<div class="ar-who"><b>${esc(f.name)} <em>AI</em></b><small>No.${fmt(f.rank)} · Lv. ${f.level} · S${f.server}</small><span>⚔ ${fmt(f.power)}</span></div>
      <div class="ar-go"><small>${{ easy: 'Likely win', even: 'Even fight', hard: 'Tough' }[tone]}</small><button class="ar-btn" ${left < 1 || ladderBusy ? 'disabled' : ''} onclick="ladderGo(${f.rank})">${denPlain}Challenge</button></div></div>`;
  }).join('');
  return `<div class="ar-room">
    <div class="ar-head"><img src="${artPath('arena-bg')}" alt="">
      <div class="ar-me"><img class="ar-reina" src="${reinaWorldLookPath()}" alt="Reina"><div><small>Sky Arena</small><b>${me}</b><span>Best ${v.best <= Ladder.size ? 'No.' + fmt(v.best) : '—'} · ⚔ ${fmt(power)}</span></div></div>
      <div class="ar-wallet">${ladderCoin()}<b>${fmt(v.coins)}</b><small>Arena Coins</small></div></div>
    <div class="ar-bar"><span>Challenges <b class="${left > 0 ? '' : 'no'}">${Math.max(0, left)}/${Ladder.free + v.bought}</b></span><button class="ar-plus" onclick="ladderBuyPop()">${denPlain}+</button>
      <button class="ar-small" onclick="ladderRefresh()">${denPlain}⟳ Refresh</button></div>
    <div class="ar-list">${cards || '<p class="ar-none">You hold No.1. Defend it every day!</p>'}</div>
    <div class="ar-tools">${[['Rankings', 'ladderRanks()', '🏆'], ['Daily Reward', 'ladderRewards()', '🎁'], ['Arena Shop', 'ladderShop()', '🛒'], ['Record', 'ladderRecord()', '📜'], ['Rules', 'ladderRules()', '?']].map(([n, f, i]) => `<button onclick="${f}">${denPlain}<i>${i}</i><small>${n}</small></button>`).join('')}</div>
    ${tabs}</div>`;
}
// The duel: both fighters, health bars that drain with hits for about three seconds, then the result window.
function ladderGo(rank) {
  if (ladderBusy) return;
  if (Ladder.left(S) < 1) return ladderBuyPop();
  const power = stats().power, res = Ladder.fight(S, rank, power); if (!res) return;
  if (typeof trailTick === 'function') trailTick('arena');
  save(); ladderBusy = true;
  const room = $('.ar-room'); if (!room) { ladderBusy = false; return ladderResult(res); }
  const ov = document.createElement('div'); ov.className = 'ar-duel';
  ov.innerHTML = `<div class="ar-side me"><img src="${reinaWorldLookPath()}" alt=""><b>Reina</b><i><em></em></i><small>⚔ ${fmt(power)}</small></div><div class="ar-vs">VS</div>
    <div class="ar-side foe">${ladderFace(res.foe, 'big')}<b>${esc(res.foe.name)} <em>AI</em></b><i><em></em></i><small>⚔ ${fmt(res.foe.power)}</small></div>
    <button class="ar-skip" onclick="ladderSkip()">${denPlain}Skip</button>`;
  room.appendChild(ov);
  const bars = ov.querySelectorAll('.ar-side i em'), sides = ov.querySelectorAll('.ar-side'), r = Ladder.rng(res.foe.rank + res.from);
  let hp = [100, 100], step = 0;
  const end = res.win ? [Math.round(15 + r() * 55), 0] : [0, Math.round(15 + r() * 55)];
  const tick = () => {
    if (!ov.isConnected) return;
    step++; const side = step % 2, k = Math.min(1, step / 10);
    hp = [100 - (100 - end[0]) * k, 100 - (100 - end[1]) * k];
    bars[0].style.width = Math.max(0, hp[0]) + '%'; bars[1].style.width = Math.max(0, hp[1]) + '%';
    const hit = sides[side ? 1 : 0]; hit.classList.remove('hit'); void hit.offsetWidth; hit.classList.add('hit');
    const n = document.createElement('span'); n.className = 'ar-num'; n.textContent = '-' + fmt(Math.round((side ? res.foe.power : power) * (.08 + r() * .06))); hit.appendChild(n); setTimeout(() => n.remove(), 900);
    if (step < 11) ladderTimer = setTimeout(tick, 280); else ladderTimer = setTimeout(() => ladderFinish(res), 650);
  };
  ladderPending = res; ladderTimer = setTimeout(tick, 450);
}
let ladderTimer = 0, ladderPending = null;
function ladderSkip() { clearTimeout(ladderTimer); if (ladderPending) ladderFinish(ladderPending); }
function ladderFinish(res) { clearTimeout(ladderTimer); ladderPending = null; ladderBusy = false; $('.ar-duel')?.remove(); if (screen !== 'cityGameplay') return; cityGameplay(); ladderResult(res); }
function ladderResult(res) {
  const up = res.to < res.from;
  resultShow({ win: res.win, title: res.win ? 'Victory!' : 'Defeat', kicker: 'Sky Arena · ' + res.foe.name + ' (AI)', stars: null,
    body: `<p class="ar-moved">${up ? `No.${res.from > Ladder.size ? '—' : fmt(res.from)} → <b>No.${fmt(res.to)}</b>` : res.win ? 'Your rank holds' : 'Your rank stays No.' + (res.to > Ladder.size ? '—' : fmt(res.to))}</p>
      <div class="bag-gains"><span class="bag-gain" style="--rarity:#58b7ff">${ladderCoin()}<b>+${res.coins}</b><small>Arena Coins</small></span>${res.climb ? `<span class="bag-gain" style="--rarity:#a35ee8">${uiIcon('crystals')}<b>+${res.climb}</b><small>New best: prisms</small></span>` : ''}</div>`,
    buttons: [['Arena', 'gold', 'resultClose();cityGameplay()']] });
}
function ladderRefresh() { Ladder.refresh(S); save(); cityGameplay(); }
function ladderBuyPop() {
  const v = Ladder.state(S);
  popup(`<div class="ar-pop"><h2>Extra challenges</h2><p>${Math.max(0, Ladder.left(S))} left today. Buy up to ${Ladder.buyMax} more a day (${v.bought}/${Ladder.buyMax} bought).</p>
    <div class="den-actions"><button class="den-gold" ${v.bought >= Ladder.buyMax || (S.scales || 0) < Ladder.buyPrice ? 'disabled' : ''} onclick="ladderBuy()">${denPlain}+1 · ${Ladder.buyPrice} prisms</button></div></div>`);
}
function ladderBuy() { if (!Ladder.buy(S)) return toast('Not enough prisms or no extra challenges left today'); save(); $('#modal').close(); cityGameplay(); }
function ladderRanks() {
  const v = Ladder.state(S), rows = Ladder.top(S, 50).map(f => f.me ? `<li class="me"><b>${f.rank}</b><span>Reina</span><small>⚔ ${fmt(stats().power)}</small></li>` : `<li><b>${f.rank}</b><span>${esc(f.name)} <em>AI</em></span><small>⚔ ${fmt(f.power)}</small></li>`).join('');
  popup(`<div class="ar-pop"><h2>Sky Arena Rankings</h2><ol class="ar-ranks">${rows}</ol><p class="ar-mine">Your place: <b>${v.rank <= Ladder.size ? 'No.' + fmt(v.rank) : 'Unranked'}</b> · Best ${v.best <= Ladder.size ? 'No.' + fmt(v.best) : '—'}</p></div>`);
}
function ladderRewards() {
  const v = Ladder.state(S); let prev = 0;
  const rows = Ladder.daily.map(b => { const lo = prev + 1; prev = b[0]; const on = v.rank >= lo && v.rank <= b[0];
    return `<li class="${on ? 'on' : ''}"><b>${lo === b[0] ? 'No.' + lo : 'No.' + fmt(lo) + '-' + fmt(b[0])}</b><span>${uiIcon('crystals')}${b[1]}</span><span>${ladderCoin()}${b[2]}</span>${Object.entries(b[3]).map(([id, n]) => `<span>${bagIcon(id)}${n}</span>`).join('')}${on ? '<em>Now</em>' : ''}</li>`; }).join('');
  popup(`<div class="ar-pop"><h2>Daily Reward</h2><p>Paid for the rank you hold when the day turns (00:00 UTC). Prisms and coins go to the wallet, items by mail.</p><ul class="ar-rew">${rows}</ul></div>`);
}
function ladderShop() {
  const v = Ladder.state(S), items = Ladder.shop.map(([id, price]) => { const left = Ladder.shopLeft(S, id), it = WonderGear.bagItemById[id];
    return `<button class="ar-ware ${left < 1 || v.coins < price ? 'off' : ''}" onclick="ladderBuyWare('${id}')">${denPlain}${bagIcon(id)}<small>${esc(it.name)}</small><b>${ladderCoin()}${price}</b><em>${left}/${Ladder.shop.find(x => x[0] === id)[2]}</em></button>`; }).join('');
  popup(`<div class="ar-pop"><h2>Arena Shop</h2><p>${ladderCoin()}<b>${fmt(v.coins)}</b> Arena Coins · limits renew on Monday 00:00 UTC</p><div class="ar-shop">${items}</div></div>`);
}
function ladderBuyWare(id) {
  if (!Ladder.shopBuy(S, id)) return toast(Ladder.shopLeft(S, id) < 1 ? 'Sold out this week' : 'Not enough Arena Coins');
  save(); toast('+1 ' + WonderGear.bagItemById[id].name); ladderShop(); if (screen === 'cityGameplay') cityGameplay();
}
function ladderRecord() {
  const v = Ladder.state(S), rows = v.log.map(l => `<li class="${l.win ? 'w' : 'l'}"><b>${l.win ? 'Won' : 'Lost'}</b><span>vs ${esc(l.foe)} (AI, No.${fmt(l.rank)})</span><small>${l.to < l.from ? 'No.' + (l.from > Ladder.size ? '—' : fmt(l.from)) + ' → No.' + fmt(l.to) : 'Rank kept'}</small></li>`).join('');
  popup(`<div class="ar-pop"><h2>Record</h2>${rows ? `<ul class="ar-log">${rows}</ul>` : '<p>No fights yet.</p>'}</div>`);
}
function ladderRules() {
  popup(`<div class="ar-pop"><h2>Sky Arena</h2><ul class="ar-rules"><li>Challenge one of three rivals above you. Power decides, with a little luck.</li><li>Win and you take the rival's place; lose and nothing changes.</li>
    <li>${Ladder.free} challenges a day (reset 00:00 UTC), up to ${Ladder.buyMax} more for ${Ladder.buyPrice} prisms each.</li><li>Every fight pays Arena Coins (${Ladder.coinsWin} for a win, ${Ladder.coinsLoss} for a loss); a new best rank pays prisms.</li>
    <li>The rank you hold when the day turns pays the Daily Reward. Spend coins in the Arena Shop.</li><li>Everyone else in the arena is an AI adventurer.</li></ul></div>`);
}
