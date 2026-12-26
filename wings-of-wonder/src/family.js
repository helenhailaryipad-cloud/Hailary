// Family play (2026-12-17, user: "many players have children; one round and the child plays the same game too").
// Two things for Bloom Blocks, Petal Swap and Skyward Glide:
// - Kid mode (a toggle in each lobby, kept per device): easier rules, nothing is lost, just for fun (no rewards, no records).
// - Play together: two players on one iPad take turns (names and the family score kept per device, e.g. "Mom 3 : Emilio 2").
// Rules for each game live in its own file (Blocks / Petal / Glide `kid` and `duo` options); this file holds the shared
// settings and the shared pieces of UI (lobby row, names pop-up, the two-player score bar, the result).
// Settings in localStorage `wow-family` {kid{game:bool}, names[2], kids[2], series{"a|b":[w1,w2]}}; never in the save.
const Family = {
  key: 'wow-family',
  games: ['blocks', 'petal', 'glide', 'dash', 'racers'],
  read() { try { const v = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(this.key)) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } },
  write(v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch {} },
  clean(s) { return String(s ?? '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); },
  kid(game) { return !!this.read().kid?.[game]; },
  setKid(game, on) { const v = this.read(); v.kid = { ...(v.kid || {}), [game]: !!on }; this.write(v); },
  names() { const n = Array.isArray(this.read().names) ? this.read().names : []; return [this.clean(n[0]) || 'Player 1', this.clean(n[1]) || 'Player 2']; },
  kids() { const k = this.read().kids; return [!!k?.[0], !!k?.[1]]; },
  setPlayers(names, kids) { const v = this.read(); v.names = names.map(n => this.clean(n)); v.kids = kids.map(Boolean); this.write(v); },
  pair(names) { return names.map(n => this.clean(n).toLowerCase()).join('|'); },
  series(names) { const s = this.read().series?.[this.pair(names)]; return Array.isArray(s) ? [s[0] | 0, s[1] | 0] : [0, 0]; },
  // who: 0 or 1 won the round, -1 a draw (nothing changes). Returns the new score.
  win(names, who) { const v = this.read(), k = this.pair(names), s = this.series(names); if (who === 0 || who === 1) s[who]++; v.series = { ...(v.series || {}), [k]: s }; this.write(v); return s; },
  reset(names) { const v = this.read(); if (v.series) delete v.series[this.pair(names)]; this.write(v); },
  winner(scores, low = false) { return scores[0] === scores[1] ? -1 : (scores[0] > scores[1]) !== low ? 0 : 1; }
};
if (typeof module !== 'undefined') module.exports = { Family };

// FAMILY_UI
let famGame = '', famDuo = null;   // famDuo: {game, names, kids, scores[2]} while a two-player round runs
const FAM_START = { blocks: 'blocksDuo', petal: 'petalDuo', glide: 'glideDuo', dash: 'dashDuo', racers: 'racersDuo' };
const FAM_LOBBY = { blocks: 'showBlocks', petal: 'showPetal', glide: 'showGlide', dash: 'showDash', racers: 'showRacers' };
function famCall(name) { if (typeof window[name] === 'function') window[name](); }
const FAM_KID_TXT = { blocks: 'simple pieces, the board never fills up', petal: 'no move limit, quick hints', glide: 'slower sky, bumps cost no hearts, a one-minute flight', dash: 'slower sky, wide gaps, bumps cost nothing, a one-minute flight' };
// Lobby row: Kid mode switch + Play together.
function familyBar(game) {
  const on = Family.kid(game);
  return `<div class="fam-bar"><button class="fam-kid ${on ? 'on' : ''}" onclick="familyKid('${game}')" aria-pressed="${on}">${denPlain}<i>${wico('bear')}</i><span><b>Kid mode</b><small>${on ? 'On · ' + FAM_KID_TXT[game] : 'Off'}</small></span><em class="fam-sw"></em></button>
    <button class="fam-duo" onclick="familyDuoPop('${game}')">${denPlain}<i>${wico('friends')}</i><span><b>Play together</b><small>Two players, one iPad</small></span></button></div>`;
}
function familyKid(game) { Family.setKid(game, !Family.kid(game)); famCall(FAM_LOBBY[game]); }
function familyEsc(s) { return Family.clean(s); }
function familyDuoPop(game) {
  famGame = game; const n = Family.names(), k = Family.kids(), s = Family.series(n);
  popup(`<div class="fam-pop"><h2>Play together</h2><p class="fam-sub">Take turns on one iPad. ${game === 'racers' ? 'Two cars side by side: each player holds their own Boost button. First home wins!' : (game === 'glide' || game === 'dash') ? 'Each flies once; the longer flight wins.' : game === 'petal' ? `${Petal.duoMoves} swaps each on one board; most points win.` : `${Blocks.duoPieces} pieces each on one board; most points win.`}</p>
    ${[0, 1].map(i => `<label class="fam-row p${i}"><span class="fam-dot">${i + 1}</span><input id="famName${i}" maxlength="14" value="${familyEsc(n[i])}" placeholder="Player ${i + 1}" autocomplete="off">${game === 'glide' || game === 'dash' ? `<button class="fam-tick ${k[i] ? 'on' : ''}" onclick="this.classList.toggle('on');return false" title="Easy flight for a child">${denPlain}${wico('bear')} Kid</button>` : ''}</label>`).join('')}
    ${game !== 'glide' && game !== 'dash' && Family.kid(game) ? '<p class="fam-note">' + wico('bear') + ' Kid mode is on for this game.</p>' : ''}
    <p class="fam-series">Family score <b>${familyEsc(n[0])} ${s[0]} : ${s[1]} ${familyEsc(n[1])}</b>${s[0] + s[1] ? ` <button class="fam-reset" onclick="familyReset()">${denPlain}Reset</button>` : ''}</p>
    <div class="fam-acts"><button class="fam-go" onclick="familyDuoGo()">${denPlain}Start</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'fam-mpop');
}
function familyReadPop() {
  if (typeof Profanity !== 'undefined' && [0, 1].some(i => Profanity.bad($('#famName' + i)?.value))) return toast('This name is not allowed. Choose another one.');
  const names = [0, 1].map(i => Family.clean($('#famName' + i)?.value) || 'Player ' + (i + 1));
  if (names[0].toLowerCase() === names[1].toLowerCase()) names[1] += ' 2';
  const kids = [0, 1].map(i => !!$(`.fam-row.p${i} .fam-tick.on`));
  Family.setPlayers(names, kids); return { names, kids };
}
function familyReset() { const p = familyReadPop(); Family.reset(p.names); familyDuoPop(famGame); }
function familyDuoGo() {
  const p = $('#famName0') ? familyReadPop() : { names: Family.names(), kids: Family.kids() };
  $('#modal')?.open && $('#modal').close();
  famDuo = { game: famGame, names: p.names, kids: p.kids, scores: [0, 0] };
  famCall(FAM_START[famGame]);
}
function famEnsure(game) { if (!famDuo || famDuo.game !== game) famDuo = { game, names: Family.names(), kids: Family.kids(), scores: [0, 0] }; }
// Two pills over the board: names, points, whose turn it is.
function familyScoreBar(turn, scores, extra = '') {
  const d = famDuo; if (!d) return '';
  return `<div class="fam-score">${[0, 1].map(i => `<span class="fam-p p${i} ${turn === i ? 'turn' : ''}"><small>${turn === i ? 'Your turn' : '&nbsp;'}</small><b class="fam-n">${familyEsc(d.names[i])}${d.kids[i] && (d.game === 'glide' || d.game === 'dash') ? ' ' + wico('bear') : ''}</b><b class="fam-v">${fmt(Math.round(scores[i] || 0))}</b></span>`).join('<i class="fam-vs">vs</i>')}${extra}</div>`;
}
// A short banner when the turn passes.
function familyTurnFlash(turn) {
  const d = famDuo; if (!d) return; const el = document.createElement('div'); el.className = 'fam-flash p' + turn; el.textContent = familyEsc(d.names[turn]) + "'s turn";
  ($('#main section') || document.body).appendChild(el); setTimeout(() => el.remove(), 1300);
}
function familyEnd(scores, kicker = '', opt = {}) {
  const d = famDuo; if (!d) return; d.scores = scores;
  const w = Family.winner(scores, opt.low), s = Family.win(d.names, w), lobby = FAM_LOBBY[d.game], show = opt.fmt || (v => fmt(Math.round(v)));
  resultShow({ win: true, title: w < 0 ? "It's a draw!" : familyEsc(d.names[w]) + ' wins!', kicker,
    body: `<div class="fam-end">${[0, 1].map(i => `<span class="p${i} ${w === i ? 'won' : ''}"><b>${familyEsc(d.names[i])}</b><em>${show(scores[i])}</em>${w === i ? '<i>' + wico('crown') + '</i>' : ''}</span>`).join('')}</div>
      <p class="fam-endseries">Family score <b>${familyEsc(d.names[0])} ${s[0]} : ${s[1]} ${familyEsc(d.names[1])}</b></p><p class="wr-line">Just for fun · no rewards</p>`,
    buttons: [['Play again', 'gold', opt.again || `famGame='${d.game}';familyDuoGo()`], ['Lobby', 'violet', `famDuo=null;${lobby}()`]] });
}
// Kid mode result: always a happy end, no rewards.
function familyKidEnd(game, score, kicker, again) {
  resultShow({ win: true, title: 'Well done!', kicker: (kicker ? kicker + ' · ' : '') + 'Kid mode', stars: 3, score: Math.round(score),
    body: '<p class="wr-line">' + wico('bear') + ' Just for fun · no rewards</p>', buttons: [['Play again', 'gold', again], ['Lobby', 'violet', FAM_LOBBY[game] + '()']] });
}
