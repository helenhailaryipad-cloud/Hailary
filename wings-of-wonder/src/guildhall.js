// The guild's own pages (2027-01-01) in the one format: the hall (Info | Members | Guilds | Gifts), the Academy and the fight against the Guild Beast. Rules: WonderGear.guild* (gear-data.js).
// The guild castle (guildyard.js) is the way to every house, so a page here only carries its own tabs; the cross leads back to the castle.
// GUILDHALL_UI
const ghRoles = g => { const vac = WonderGear.guildClaimIn(S) !== null; return [{ id: 'me', role: g.role }, ...g.members.map((id, i) => ({ id, role: g.role === 0 || vac && g.id === 'own' ? (i === 0 ? 1 : 2) : i === 0 ? 0 : i === 1 ? 1 : 2 }))]; };
const ghName = id => id === 'me' ? esc(heroNm()) : folk(id).name + ' <small>AI</small>';
const ghFace = id => id === 'me' ? `<img class="ghl-me" src="${(typeof reinaFaceUrl === 'function' && reinaFaceUrl()) || artPath('reina-avatar')}" alt="">` : folkFace(id);
const ghPouch = open => `<i class="ghl-bag${open ? ' open' : ''}" style="background-image:url('${artPath('gwar-pouch')}')"></i>`;
const ghCoin = { gold: () => uiIcon('gold'), pearls: () => uiIcon('pearl'), wishes: () => uiIcon('pearl'), prisms: () => uiIcon('prism') };
// golden bar of Auction and Warehouse: their own tabs
function guildNav(tabs = []) { return `<div class="satchel-nav gld-nav"><button data-back aria-label="Back to the castle" onclick="guildGo('Castle')">‹</button>${tabs.map(([pic, name, js, on, dot]) => `<button ${on ? 'aria-current="page"' : ''} data-pic="${pic}"${dot ? ' data-mk="1"' : ''} onclick="${js}">${denPlain}<span>${name}</span></button>`).join('')}</div>`; }
function ghPage(g, tab, frame, pic) {
  const t = [['Info', 'flag', 'Hall'], ['Member', 'friends', 'Members'], ['Ranking', 'cup', 'Guilds'], ['Envelope', ghPouch(), 'Gifts']];
  gmLobby({ id: `ghl gml-side ghl-${tab.toLowerCase()}`, title: esc(g.name), rib: 1, bg: 'comp-guild-hall', back: "guildGo('Castle')", top: [[gldIcon(5), gldPower(g.coins)], [gldIcon(1), gldPower(g.contrib)]], pic, frame,
    bar: t.map(([k, i, n]) => [i, n, `guildGo('Info','${k}')`, false, k === tab]),
    steps: [[wico('flag'), 'Come in once a day', 'Signing in fills the guild fund.'], [uiIcon('gold'), 'Give a little', 'It pays you contribution for the Academy.'], [ghPouch(1), 'Gifts', 'Everybody gets a share, one is yours.']], foot: 'All of it starts anew at 00:00 UTC.' });
}
const ghFolk = ids => `<div class="ghl-sc">${ids.map(id => `<img src="${id === 'me' ? pcHeroFig() : ydFig(id)}" alt="" class="${id === 'me' ? 'me' : ''}">`).join('')}</div>`;
function guildHall(g) {
  const r = WonderGear, R = r.guildRules, M = g.members, line = [M[1], M[0], 'me', M[2], M[3]].filter(Boolean);
  if (guildTab === 'Member') {
    const own = g.id === 'own' && g.role === 0;
    return ghPage(g, 'Member', [`<h2 class="frg-h">Members <b>${M.length + 1}/${r.guildCap(g.lv)}</b></h2><div class="ghl-l">${ghRoles(g).map(m => `<div class="${m.id === 'me' ? 'me' : ''}">${ghFace(m.id)}<span>${ghName(m.id)}<small>${m.role === 2 ? 'Lv. ' + (m.id === 'me' ? level() : folkLevel(m.id)) : r.guildRoles[m.role]}</small></span><em>${gldPower(m.id === 'me' ? stats().power : r.guildFolkPower(m.id, g.lv))}</em></div>`).join('')}</div>`,
      `<button class="ghl-out" onclick="guildLeaveAsk()">${denPlain}${own ? 'Disband the guild' : 'Leave the guild'}</button>`], '');
  }
  if (guildTab === 'Ranking') return ghPage(g, 'Ranking', [`<h2 class="frg-h">Strongest guilds</h2><div class="ghl-l rank">${r.guildRanking(S).map(x => `<div class="${x.mine ? 'me' : ''}"><i>${x.rank}</i>${gldCrest(x.crest)}<span>${esc(x.name)}${x.mine ? '' : ' <small>AI</small>'}<small>Lv. ${x.lv}</small></span><u>${wico('friends')} ${x.members}</u><em>${gldPower(x.power)}</em></div>`).join('')}</div>`], '');
  if (guildTab === 'Envelope') {
    const list = r.guildEnvelopes(S), more = g.envSent < R.envSendMax;
    return ghPage(g, 'Envelope', [`<h2 class="frg-h">Gifts for everybody</h2>`, list.length ? `<div class="ghl-p">${list.map(e => { const got = e.takers.find(t => t.id === 'me'), from = e.from === 'me' ? 'me' : e.from; return `<button class="${e.claimed ? 'open' : ''}" onclick="guildEnvOpen('${e.id}')" aria-label="Gift of ${from === 'me' ? esc(heroNm()) : folk(from).name}">${denPlain}${ghPouch(e.claimed)}<i class="ghl-f">${ghFace(from)}</i><small>${e.own ? 'Yours' : got ? ghCoin[e.kind]() + got.amount : folk(from).name}</small></button>`; }).join('')}</div>` : '<p class="gml-line">Nobody has sent one yet today.</p>',
      `<div class="gml-go"><i></i>${fgPlay('Send a gift', 'guildEnvSendAsk()', !more)}<i></i></div>`], ghFolk(line.slice(0, 5)));
  }
  const act = r.guildActivity(S), max = g.lv >= R.maxLevel, up = max ? 0 : r.guildUpFund(g.lv), can = !max && g.role <= 1, full = g.fund >= up, vac = r.guildClaimIn(S);
  const give = (kind, icon, cost, used, times, ok) => `<button class="ghl-g" ${used < times ? '' : 'disabled'} onclick="guildGive('${kind}')" aria-label="Give ${fmt(cost)} ${kind === 'gold' ? 'gold' : 'prisms'}">${denPlain}<i class="twg-t" style="--rarity:${kind === 'gold' ? '#e0a53c' : '#c77fe0'}">${icon}<b>${cost >= 1e4 ? gldPower(cost) : fmt(cost)}</b></i><small>${used < times ? `Give ${times - used}/${times}` : '✓'}</small></button>`;
  const box = (b, i) => `<button class="ghl-g${b.claimed ? ' got' : b.ready ? '' : ' wait'}" onclick="guildBoxNow(${i})" aria-label="Chest at ${b.at}">${denPlain}<i class="twg-t" style="--rarity:${i ? '#b57be0' : '#5f9fe0'}">${bagIcon(i ? 'chest2' : 'chest1')}</i><small>${b.claimed ? '✓' : Math.min(act.points, b.at) + '/' + b.at}</small></button>`;
  ghPage(g, 'Info', [
    `<h2 class="frg-h">${max ? 'Guild <b>Lv.' + g.lv + '</b>' : fgStep('Guild', 'Lv.' + g.lv, 'Lv.' + (g.lv + 1))}</h2>`,
    max ? '' : `<div class="ghl-bar"><span><i style="width:${Math.min(100, g.fund / up * 100).toFixed(1)}%"></i><em>${gldPower(g.fund)} / ${gldPower(up)}</em></span>${can && full ? `<button class="gml-2" onclick="guildUpPop()">${denPlain}<span>Raise</span></button>` : ''}</div>`,
    `<div class="gml-go ghl-go"><span>${give('gold', uiIcon('gold'), R.goldDonate, g.gold, R.goldTimes)}${give('gems', uiIcon('prism'), R.gemDonate, g.gems, R.gemTimes)}</span>${vac === 0 ? fgPlay('Lead the guild', 'guildClaimNow()') : fgPlay(g.signed ? 'Signed ✓' : 'Sign in', 'guildSignNow()', g.signed)}<span>${act.boxes.map(box).join('')}</span></div>`,
    vac ? `<p class="gml-line">The Guild Master left. You can lead in <b data-gvac="${Date.now() + vac}">${gldClock(vac)}</b></p>` : `<p class="gml-line ghl-note">“${esc(g.note)}”${g.role <= 1 ? `<button onclick="guildEditPop('note')" aria-label="Change the words">${denPlain}${wico('report')}</button>` : ''}</p>`], ghFolk(line));
}
// ---- Academy: twelve stats, one button ----
function guildAcademy(g) {
  const r = WonderGear, cap = r.guildAcademyCap(g.lv), a = r.guildAcademy.find(x => x.key === guildPick) || r.guildAcademy[0], lv = g.academy[a.key] || 0, cost = r.guildAcademyCost(lv), top = lv >= cap, low = !top && g.contrib < cost;
  fgRoom({ id: 'gac', title: 'Academy', bg: 'room-hall', back: "guildGo('Castle')", mid: `<span class="twg-t frg-big" style="--rarity:#7f9fe6">${statIcon(a.key, 'gld-stat')}</span>`, bar: '',
    frame: [`<h2 class="frg-h">${fgStep(a.name, 'Lv.' + lv, top ? '' : 'Lv.' + (lv + 1))}</h2>`, `<div class="frg-st">${fgRows({ [a.key]: lv * a.step }, { [a.key]: (lv + (top ? 0 : 1)) * a.step })}</div>`,
      `<div class="ghl-a">${r.guildAcademy.map(x => { const n = g.academy[x.key] || 0, ok = n < cap && g.contrib >= r.guildAcademyCost(n); return `<button class="${x.key === a.key ? 'on' : ''}" onclick="guildPick='${x.key}';cityGuild()" aria-label="${x.name}"${ok ? ' data-mk="1"' : ''}>${denPlain}<i class="twg-t" style="--rarity:#7f9fe6">${statIcon(x.key, 'gld-stat')}<b>${n}</b></i></button>`; }).join('')}</div>`,
      top ? `<p class="gml-line">Highest for guild Lv. ${g.lv}</p>` : `<div class="gml-go frg-go"><span class="frg-c">${fgCost(gldIcon(1), g.contrib, cost)}</span>${low ? fgPlay('Get more', "guildGo('Info','Info')") : fgPlay('Learn', 'guildLearnNow()')}<span class="frg-r"></span></div>`] });
}
// ---- The Guild Beast: the page is the place of the fight, and every challenge IS a fight ----
let gbPlay = null, gbTimer = 0;
const gbTeam = b => b.board.filter(m => m.id !== 'me').slice(0, 2).map(m => ({ name: folk(m.id).name, male: folk(m.id).sex !== 'f' }));
const gbCards = (b, left) => ({ me: arfCard('Guild Beast', `${left} of ${WonderGear.guildRules.bossHits} challenges left`), foe: arfCard(b.all ? 'All three beaten!' : `${b.name} · T${b.tier}`, b.reserved ? b.all ? 'It sleeps until 00:00 UTC' : `${gldPower(b.barLeft)} / ${gldPower(b.barHp)}` : 'Not called yet') });
function gbScene(b, lobby) { const W = $('#main')?.clientWidth || 900, H = $('#main')?.clientHeight || 900, slim = W < 561, tall = W < H; crwHunt({ bg: 'realm-totem', ring: .75, calm: lobby, big: tall ? 1.5 : 1.75, team: gbTeam(b), foe: { art: guildBossArt, gold: 1 }, ...(lobby ? { y: slim ? H < 740 ? .36 : .5 : tall ? .58 : .57 } : {}) }); crwBar(1, b.all ? 0 : b.barLeft / b.barHp * 100); }
function guildBeastPage(g) {
  const r = WonderGear, R = r.guildRules, b = r.guildBoss(S), left = R.bossHits - b.hits, q = r.gearRanks[r.guildBossRank[0].rank], book = !b.reserved; gbStop(); bagArtVars();
  const play = b.pays ? ['Take', 'guildClaimBoss()'] : book ? ['Call it', 'guildReserveNow()', !(g.role === 0 && g.fund >= R.reserveFund)] : ['Strike', 'guildStrike()', b.all || left < 1];
  const line = b.pays ? 'Beaten together! Your gifts are ready' : book ? `Your guild calls it for <b>${fmt(R.reserveFund)}</b> fund` : b.all ? 'Everything is done for today' : left < 1 ? `The guild fights on · <b>${b.level}/3</b> beaten` : `<b>${b.level}/3</b> beaten · strike once and the gifts are yours`;
  lbyPage({ cls: 'lby-ally lby-gb', bg: 'realm-totem', bare: true, name: '', back: "guildGo('Castle')", ...gbCards(b, left),
    row: [[`<span class="ghl-gear" style="--rarity:${q.color}">${gearArt({ slot: 'bow', tier: b.tier })}</span>`, 'T' + b.tier, 'guildBeastPreview()'], ...Object.entries(r.guildBossRank[0].items).map(([id, n]) => [bagIcon(id), '×' + n, 'guildBeastPreview()']), [gldIcon(5), '×' + R.bossCoins, 'guildBeastPreview()']],
    line, play, pics: [[`<img src="${artPath('garden-d-feast')}" alt="">`, 'Feast +' + Math.round((GuildLife.mul(S) - 1) * 100) + '%', 'guildFeastPop()', GuildLife.feastDue(S)], ['cup', 'Damage', 'guildBeastBoard()'], ['scroll', 'Rules', 'guildBeastRules()']] });
  gbScene(b, true);
}
function guildBeastBoard() { const b = WonderGear.guildBoss(S); popup(`<h2>Damage today</h2><div class="lby-list ghl-dm">${b.board.map((m, i) => `<div class="${m.id === 'me' ? 'me' : ''}"><b>${i + 1}</b>${ghFace(m.id)}<span>${ghName(m.id)}</span><em>${gldPower(m.dmg)}</em></div>`).join('')}</div><p>Everybody who struck gets the same gifts.</p>`); }
function gbStop() { if (gbTimer) { clearInterval(gbTimer); gbTimer = 0; } }
function guildStrike() {
  const r = WonderGear, was = r.guildBoss(S), dmg = r.guildHit(S); if (dmg === null) { toast(r.guildState(S)?.reserved ? 'No challenges left today.' : 'The beast is not called yet.'); return; }
  save(); const b = r.guildBoss(S), a = was.barLeft / was.barHp * 100, fell = b.level > was.level, z = fell ? 0 : b.barLeft / b.barHp * 100, n = 11, ev = []; let sum = 0;
  const w = Array.from({ length: n }, (_, i) => i % 4 === 3 ? 0 : i % 4 === 0 ? 1.6 : .7 + Math.random() * .5), all = w.reduce((x, y) => x + y, 0);
  w.forEach((x, i) => { sum += x; ev.push(x ? { by: i % 4 === 0 ? 0 : i % 4, dmg: Math.round(dmg * x / all), crit: i === 8, skill: i === 4 || i === n - 1, hp: a + (z - a) * sum / all } : { by: 'foe', on: (i >> 2) % 3, dmg: Math.round(stats().health * .11) }); });
  const c = gbCards(was, r.guildRules.bossHits - b.hits); gbPlay = { dmg, ev, fell, i: 0, at: Date.now(), lv: was.name, end: false }; if (screen !== 'cityGuild') return;
  $('#main').innerHTML = crwPage({ bg: 'realm-totem', me: c.me, foe: c.foe, back: 'gbEnd()' }); gbScene(was); gbStop(); gbTimer = setInterval(gbTick, 60);
}
function gbTick() {
  const p = gbPlay; if (!p || p.end || screen !== 'cityGuild' || guildPage !== 'Beast') { gbStop(); return; } if (typeof crwNow !== 'undefined' && crwNow && !crwNow.ready) { p.at = Date.now(); return; }
  while (p.i < p.ev.length && Date.now() - p.at > 400 + p.i * 560) { const e = p.ev[p.i++]; crwHit(e); if (e.hp !== undefined) setTimeout(() => crwBar(1, e.hp), 260); if (p.i === p.ev.length && p.fell) setTimeout(crwFall, 420); }
  if (p.i >= p.ev.length && Date.now() - p.at > 1000 + p.i * 560) { p.end = true; gbStop(); const el = document.querySelector('.crw .ar-banner'); if (el) { el.textContent = p.fell ? p.lv + ' Beast beaten!' : '−' + gldPower(p.dmg); el.className = 'ar-banner me on'; } gbTimer = setTimeout(gbEnd, 1700); }
}
function gbEnd() { gbStop(); clearTimeout(gbTimer); gbTimer = 0; gbPlay = null; if (screen === 'cityGuild') cityGuild(); }
// ---- without a guild ----
function guildJoinPage() {
  const r = WonderGear; gmLobby({ id: 'ghl gml-side ghl-join', title: 'Guild', rib: 1, bg: 'comp-guild-hall', back: "go('home')", top: [[uiIcon('gold'), gldPower(S.gold)]], pic: '', noRules: 1,
    frame: [`<h2 class="frg-h">Join a guild</h2><div class="ghl-l">${r.guildList.map(t => { const lv = r.guildLevel(t.exp).lv; return `<div>${gldCrest(t.crest)}<span>${t.name} <small>AI</small><small>Lv. ${lv}${t.away ? ' · no leader' : ''}</small></span><u>${wico('friends')} ${t.members.length + 1}/${r.guildCap(lv)}</u><button class="gml-2" onclick="guildJoinPick('${t.id}')">${denPlain}<span>Join</span></button></div>`; }).join('')}</div>`,
      `<div class="gml-go"><i></i>${fgPlay('Found one', 'guildFound()')}<i></i></div>`] });
}
