'use strict';
// Server population (2026-12-19, plan for the owner's closed 30-day test: "bots must grow by themselves, with different activity,
// virtual top-up budgets and strategies, take part in rankings; test heroes must not take first places automatically"). Every
// hero's server (WonderProgress.server: opens when the hero is first seen) gets its own 40 AI adventurers, seeded by the
// server's start (`S.srv`). Each has a profile from the economy sim (`profiles`: visitor, light, half-day, full-day, payer,
// whale; power x .35 ... 2.8 of a full-day free player, level x .7 ... 1.03), a day it joins the server, its own pace and a
// daily wobble; power and level grow through the day from WonderScale (the full-day player's power by level) and the server
// level curve. They stand in the Hall of Wonders (power, dungeons, castle, merge) and the test journal records her place.
const Bots = {
  size: 40,
  // [id, name, share of the 40, power mul, level mul, guardians a day, castle wins a day, merge best]
  profiles: [
    ['visit', 'Visitor', 6, .35, .7, 3, .1, 900],
    ['light', 'Casual', 10, .55, .92, 8, .3, 1500],
    ['half', 'Half-day', 9, .8, .96, 14, .5, 2100],
    ['full', 'Every day', 8, 1, 1, 22, .8, 2800],
    ['pay', 'Spender', 5, 1.9, 1.02, 26, 1, 3200],
    ['whale', 'Big spender', 2, 2.8, 1.03, 30, 1.2, 3600]
  ],
  women: ['Lyra', 'Seraphine', 'Elowen', 'Isolde', 'Mirabel', 'Calla', 'Nimue', 'Sylva', 'Aveline', 'Maelis', 'Juno', 'Niamh', 'Wren', 'Ilsa', 'Aurelia', 'Liora', 'Talia', 'Ondine', 'Briony', 'Celeste'],
  men: ['Arden', 'Kaelen', 'Thorne', 'Rowan', 'Darian', 'Corwin', 'Galen', 'Lorcan', 'Evander', 'Caspian', 'Aldric', 'Bram', 'Orrin', 'Fenwick', 'Tobin', 'Silas', 'Jaro', 'Emrys', 'Hale', 'Quill'],
  rnd(seed) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; },
  // On the closed test server (online.js) the population is 48: the same profiles, shares scaled (`shares48`), 8 more names.
  shares48: { visit: 7, light: 12, half: 11, full: 10, pay: 6, whale: 2 },
  moreNames: [['Maren', 'f'], ['Odessa', 'f'], ['Fia', 'f'], ['Rosalind', 'f'], ['Ivo', 'm'], ['Lucan', 'm'], ['Perrin', 'm'], ['Theo', 'm']],
  big() { return !!globalThis.WOW_SERVER; },
  seedOf(s) { return Math.floor((s?.srv || 1) / 1000) % 2147483647; },
  // The 40 of this hero's server (cached per seed).
  list(s) {
    const seed = this.seedOf(s) + (this.big() ? 1e9 : 0); if (this._seed === seed && this._list) return this._list;
    const big = this.big(), r = this.rnd(seed * 7 + 3), names = [...this.women.map(n => [n, 'f']), ...this.men.map(n => [n, 'm']), ...(big ? this.moreNames : [])];
    for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    const kinds = []; for (const p of this.profiles) for (let i = 0; i < (big ? this.shares48[p[0]] : p[2]); i++) kinds.push(p);
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    const list = kinds.map((p, i) => {
      const [name, sex] = names[i], late = r() < .3 ? Math.floor(r() * 10) + 1 : 0, q = r();
      // Some leave (user 2026-12-19, the reference's new servers: big spenders rush to No.1, some drop the game after 1, 2 or 5 weeks;
      // weak players drift away): days played before the bot stops (its power then stays where it was).
      const quit = p[0] === 'whale' ? (q < .5 ? 7 + Math.floor(r() * 29) : 0) : p[0] === 'pay' ? (q < .3 ? 14 + Math.floor(r() * 27) : 0) : (p[0] === 'visit' || p[0] === 'light') ? (q < .25 ? 3 + Math.floor(r() * 18) : 0) : 0;
      return { id: 'bot' + i, name, sex, fig: (sex === 'm' ? 1 : 2) + 2 * Math.floor(r() * 4), prof: p[0], label: p[1], pm: p[3] * (.85 + r() * .3), lm: p[4], gd: p[5] * (.8 + r() * .4), cw: p[6], mb: Math.round(p[7] * (.8 + r() * .4)), join: late, quit, rush: p[0] === 'whale' ? 1.5 : p[0] === 'pay' ? .8 : 0, pace: .9 + r() * .2, ph: r() * 6.28 };
    });
    this._seed = seed; this._list = list; return list;
  },
  // A bot now: days on the server, level, power (rises through the day, never falls).
  at(b, s, now = Date.now()) {
    let d = 0; try { d = WonderProgress.server(s?.srv ? s : { ...s }, now).day; } catch { } /* never writes into the save */
    let played = Math.max(0, d - b.join) * b.pace; const gone = b.quit > 0 && played > b.quit; if (gone) played = b.quit;
    if (d < b.join) return { on: false, level: 1, power: 0, clears: 0, defenses: 0, merge: 0, played: 0 };
    const lv = Math.max(1, Math.min(1500, Math.round(WonderProgress.srvLevelAt(played) * b.lm)));
    // Spenders rush at the start: x(1 + rush) on day 0, the lead fades over the first weeks (never fast enough to lower power).
    let pw = 0; try { pw = WonderScale.power(Math.max(1, Math.min(1500, WonderProgress.srvLevelAt(played) * b.lm))) * b.pm * (1 + b.rush * Math.exp(-played / 20)); } catch { }
    return { on: true, level: lv, power: Math.round(pw), clears: Math.floor(played * b.gd), defenses: Math.floor(played * b.cw), merge: Math.round(b.mb * Math.min(1, .35 + played / 20)), played, gone };
  },
  rows(s, now = Date.now()) { return this.list(s).map(b => ({ b, v: this.at(b, s, now) })).filter(x => x.v.on); },
  // Her place among the bots by power (1 = first).
  rank(s, power, now = Date.now()) { return 1 + this.rows(s, now).filter(x => x.v.power > power).length; }
};
if (typeof globalThis !== 'undefined') globalThis.Bots = Bots;
