// One look for the whole game (2026-12-29, user: "if you choose a beautiful plate with wings, use it everywhere; every page I open is made its own way, that is not good").
// kitPass() runs after every redraw (the #main observer in app.js): it turns the bottom bar of whatever room is open into the golden wing bar of the home dock: a picture, a short word, the open page in light.
// A new room: draw its bar with any class listed in KIT_BARS (or directly with wingBar()), nothing else. The plates themselves are CSS (.kit-plate and the list "Panels of all rooms" at the end of stage.css).
'use strict';
const KIT_BARS = '.cl-bar,.gfl-bar,.satchel-nav,.spirit-nav,.comp-nav,.fg-nav,.mu-nav,.wg-rooms,.mbl-bar,.cat-bar,.ssv-bar,.gl-tabs,.ph-tabs,.tl-pages,.fx-nav,.reina-sheet-nav,.ra-nav,.tp-nav,.bl-nav,.ww-nav,.sg-bar,.vw-nav,.rr-nav,.hh-nav,.pc-nav,.dfl-nav,.pp-bar';
// short word on the bar for a long name; a picture where the old bar had none ('w:' = one of our small painted icons, else a picture of the game)
const KIT_NAME = { 'Guild Beast': 'Beast', 'Guild War': 'War', 'Team Dungeon': 'Team', 'Sky Contest': 'Contest', 'Back Accessory': 'Back', 'Hallowed Weapon': 'Weapon', 'Spirit Dragon': 'Dragon', 'Wonder Bloom': 'Bloom', 'Primal Heart': 'Heart', 'Spirit Lantern': 'Lantern', 'Astral Grimoire': 'Grimoire', 'Zodiac Wheel': 'Zodiac', 'Moonlit Grove': 'Grove', 'Moon Vase': 'Vase', 'Sky Chart': 'Chart', 'Elder Isles': 'Isles', 'Wishing Oak': 'Oak', 'Crown Boutique': 'Boutique', 'Outfit Pack': 'Outfit', 'Weapon Pack': 'Weapon', 'Bubble Pack': 'Bubble', 'Crown Set': 'Set', 'Auto Sweep': 'Sweep', 'Lucky Bags': 'Bags', 'Raccoon’s Nook': 'Nook', 'Top-up Fest': 'Fest', 'Triple Treat': 'Treat', 'Weekly Packs': 'Weekly', 'Stone Pack': 'Stones', 'Star Salon': 'Salon', 'Must-buy': 'Offers', 'Level Gift': 'Levels', 'Daily Sign-in': 'Sign-in', 'Blessing Pass': 'Pass', 'Fox’s Wishes': 'Fox', 'Pearl Pack': 'Pack', Activeness: 'Tasks', 'Rune Hunt': 'Rune', 'Cloud Hunt': 'Cloud', 'Gear Hunt': 'Gear', 'Royal Hunt': 'Royal', 'Gift Pack': 'Packs' };
const KIT_PIC = { Auction: 'w:cup', Warehouse: 'w:casket', Quests: 'w:scroll', Starform: 'forge-frmStar', 'Wonder Bloom': 'forge-vnLight', Starmask: 'forge-mk14', Dreamlight: 'forge-mindChest', Starcrown: 'ascent-crown-', 'Primal Heart': 'ascent-heart-', 'Spirit Lantern': 'ascent-lantern-', 'Astral Grimoire': 'ascent-tome-', 'Zodiac Wheel': 'ascent-zodiac-', Altar: 'w:orb', Essence: 'forge-glEssDew', 'Elder Isles': 'w:flag', 'Wishing Oak': 'w:sprout', Ready: 'w:star', Gear: 'w:swords', Pets: 'w:paw', Looks: 'w:gown', Spirits: 'w:orb', Growth: 'w:sprout', Skill: 'skill-normal', Talents: 'w:star', Wardrobe: 'w:gown', 'Crown Boutique': 'w:casket', 'Crown Set': 'w:crown', 'Outfit Pack': 'w:gown', 'Weapon Pack': 'w:swords', 'Bubble Pack': 'w:scroll', Wings: 'fashion-wing-37', 'Level Gift': 'w:gift', 'Daily Sign-in': 'w:calendar', 'Blessing Pass': 'w:crown', 'Pearl Pack': 'ui-pearl', Activeness: 'w:quest', 'Rune Hunt': 'forge-titanKey', 'Cloud Hunt': 'chunt-icon', 'Gear Hunt': 'forge-huntKey', 'Royal Hunt': 'forge-supremeKey', Friendship: 'w:friends', Together: 'w:quest', Bonus: 'w:gift', Exchange: 'w:renew', Store: 'w:purse', Tasks: 'w:quest', Rewards: 'w:gift', Rankings: 'w:cup', 'Gift Pack': 'w:casket', Gallery: 'w:book', VIP: 'w:medal', 'Must-buy': 'w:casket', 'Star Salon': 'w:purse', 'Top-up Fest': 'w:cake', 'Triple Treat': 'w:gift', 'Weekly Packs': 'w:calendar', 'Stone Pack': 'w:orb', Collection: 'w:book', Rotation: 'w:renew', Character: 'w:shield', Title: 'w:crown', Missed: 'w:time' };
function kitPicture(name) {
  let k = KIT_PIC[name]; if (!k) return /Rank/.test(name) ? wico('cup') : '';
  if (k.startsWith('w:')) return wico(k.slice(2));
  if (k.endsWith('-')) { const id = k.slice(7, -1), c = typeof ASCENT !== 'undefined' && ASCENT.all().find(x => x.id === id); if (!c) return wico('orb'); k += c.basic.id; }
  return `<img src="${artPath(k)}" alt="">`;
}
function kitBar(nav) {
  const buttons = [...nav.querySelectorAll('button')].filter(b => !b.hasAttribute('data-back')), old = nav.classList[0];
  for (const b of buttons) {
    const on = /(^|\s)(on|page)(\s|$)/.test(b.className) || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-current') === 'page', lock = /\blocked\b/.test(b.className), mark = b.querySelector('.mk'), extra = b.querySelector('.rr-tabtag'), chip = b.querySelector('.ul-chip');
    let label = b.querySelector(':scope>span:not(.gpt-icon),:scope>small')?.textContent || [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' '); label = label.replace(/\s+/g, ' ').trim(); if (!label) continue;
    const pic = b.dataset.pic ? wico(b.dataset.pic) : b.dataset.own ? '' : kitPicture(label), kept = pic ? '' : [...b.children].find(e => !e.matches('svg,em,.mk,span:not(.gpt-icon),small,[class$="-dot"],.sk2-lock,.rr-tabtag,.ul-chip,.tp-badge'));
    const box = document.createElement('span'); box.className = 'wb-ic'; if (pic) box.innerHTML = pic; else if (kept) box.append(kept);
    for (const m of box.querySelectorAll('img')) { m.loading = 'eager'; m.decoding = 'sync'; }   // else the picture is missing for a moment after every redraw
    b.className = lock ? 'wb-lock' : ''; b.removeAttribute('style'); b.setAttribute('aria-pressed', on); b.innerHTML = denPlain; b.append(box, KIT_NAME[label] || (/Rank/.test(label) && label !== 'Rankings' ? 'Ranking' : label)); if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', label);
    if (extra) b.append(extra); if (chip) { chip.innerHTML = chip.innerHTML.replace('Lv.', ''); b.append(chip); } if (mark) b.append(mark);
  }
  nav.className = 'wing-bar kit-' + old + (old === 'spirit-nav' ? ' spirit-nav' : '') + (buttons.length > 4 ? ' wb-many' : ''); nav.removeAttribute('style'); nav.insertAdjacentHTML('afterbegin', wingBar());
}
// One frame a page (2026-12-29, user: "one big frame is good, the bar with wings is good; the plain white strips in between are for nothing"): what belongs together moves into ONE golden frame, tabs on top.
// [room, what stands outside (the picture, the bar)] or [room, 0, the parts in their order]
const KIT_ONE = [['.comp-room', '.comp-top,.comp-stage,.cu-eq', '.comp-modes'], ['.wg-room', '.wg-top,.wg-stage', '.wg-tabs'],
  ['.satchel.vault', 0, '.satchel-scroll', '.vault-hint', '.satchel-tabs', '.satchel-tabs~.satchel-scroll', '.satchel-foot'], ['.satchel.maw-room', 0, '.satchel-scroll', '.satchel-foot'], ['.satchel.loom', 0, '.satchel-tabs', '.loom-body'],
  ['.satchel:has(>.satchel-stage)', 0, '.satchel-tabs', '.satchel-scroll', '.satchel-foot'], ['.sch-room', 0, '.sch-tabs', '.sch-body'], ['.lr-room', 0, '.lr-me', '.lr-list'],
  ['.yd-page.dy', 0, '.yd-tabs', '.dy-lv', '.dy-list', '.yd-acts'], ['.ah-room', 0, '.ah-tabs', '.ah-body'], ['.gs-room', 0, '.gs-tabs', '.gs-body'], ['.bl-room', 0, '.bl-sheet', '.bl-total'], 
  ['.sup-room', 0, '.sup-hd', '.sup-stats', '.sup-sets'], 
  ['.fx-room', 0, '.fx-tabs', '.fx-panel', '.fx-grid'], ['.tt2', 0, '.tt2-chips', '.tt2-grid'], ['.gd2-room', 0, '.gd2-body'],
  ['.satchel.ga-room', 0, '.ga-tabs', '.gv-bar', '.ga-list'], ['.satchel.gw', 0, '.gw-side', '.gw-panel'], ['.satchel.gld:not(.ga-room)', 0, '.gld-tabs', '.gi-panel', '.gld-card', '.gld-acdetail'], ['.gq-room', 0, '.gq-nav', '.gq-mine', '.gq-list'],
  ['.den-body:has(>.den-modes)', 0, '.den-modes', '.den-plate', '.den-lineup'], ['.den-body:has(>.den-strip)', 0, '.den-plate', '.den-strip', '.den-filters'], ['.den-body:has(>.den-wares)', 0, '.den-slots', '.den-wares'], ['.den-body:has(>.den-primary)', 0, '.den-grow'], ['.den-body:has(>.den-synth)', 0, '.den-tiers', '.den-plate'], ['.ph-room', 0, '.ph-grid'],
  ['.rr-main', '.rr-stage,.rr-title,.rr-clock,.rr-final', '.rr-first'], ['.rc-room:has(>.rc-panel)', '.rc-top', '.rc-panel'], ['.mbl-room', '.mbl-top,.mbl-stage', '.mbl-panel'], 
  ['.gl-altar', '.gl-top,.gl-lock,.gl-stage', '.gl-bagwrap'], ['.pc-pact', '.pc-top,.pc-stage', '.pc-sel'], ['.mu-room:has(>.mu-swfoot)', 0, '.mu-list', '.mu-swfoot'], ['.mu-room:has(>.mu-bags)', 0, '.mu-wkbar', '.mu-bags'], ['.bw-room', 0, '.bw-spinbar', '.bw-result', '.bw-head', '.bw-list', '.bw-note'], ['.rr-page:not(.rr-main)', '.rr-title', '.rr-sub'], ['.pc-room:has(>.pc-panel)', 0, '.pc-panel'], ['.tw-lobby', '.satchel-top,.tw-stage,.satchel-nav', '.tw-preview']];
function kitFrame(room, out, first, parts) {
  if (room.querySelector(':scope>.kit-one')) return; const kids = [...room.children];
  const list = out ? [...kids.filter(e => e.matches(first)), ...kids.filter(e => !e.matches(first + ',' + out + ',.wing-bar,[data-back],' + KIT_BARS))] : parts.map(q => kids.find(e => e.matches(q)) || room.querySelector(q)).filter(Boolean);
  if (list.length < 1) return; const at = kids.filter(e => list.includes(e))[0], keep = [];
  for (const e of list) for (const s of [e, ...e.querySelectorAll('*')]) if (s.scrollTop || s.scrollLeft) keep.push([s, s.scrollTop, s.scrollLeft]);   // moving an element puts its scroll back to 0
  const box = document.createElement('div'); box.className = 'kit-one'; const bar = out && kids.find(e => e.matches('.wing-bar,' + KIT_BARS)); if (out) room.insertBefore(box, bar || null); else room.insertBefore(box, at); box.append(...list); for (const [s, y, x] of keep) { s.scrollTop = y; s.scrollLeft = x; }
}
function kitPass() {
  document.querySelectorAll('#main :is(' + KIT_BARS + ')').forEach(n => { if (!n.classList.contains('wing-bar') && n.querySelectorAll('button:not([data-back])').length > 1) try { kitBar(n); } catch (e) { console.warn('kit', e); } });
  for (const [q, out, first, ...more] of KIT_ONE) { const r = document.querySelector('#main ' + q); if (r) { try { kitFrame(r, out, first, [first, ...more]); } catch (e) { console.warn('kit', e); } } }
  const fg = document.querySelector('#main .fg2'); if (fg && !fg.querySelector(':scope>.kit-one')) {   // Forge: the worn pieces and the chosen one stand free, everything that is pressed or read is in the frame
    const box = document.createElement('div'), mid = fg.querySelector('.fg-mid'), body = fg.querySelector('.fg-body'), modes = fg.querySelector('.fg-modes'); box.className = 'kit-one'; if (modes && !modes.matches('.one')) box.append(modes);
    if (mid) { const work = document.createElement('div'), l = document.createElement('div'); work.className = 'fg-work'; l.className = 'fg-l'; l.append(...[...mid.children].slice(1)); work.append(l); if (body) work.append(body); box.append(work); } else if (body) box.append(body);
    fg.querySelector('.wing-bar').before(box);
  }
  const rails = document.querySelectorAll('#main .satchel-stage>.satchel-rail'); if (rails.length === 2) for (const [i, q] of [[0, '.bst-w'], [1, '.bst-p']]) { const b = document.querySelector('#main .satchel-actions>' + q); if (b) rails[i].append(b); }
  const best = document.querySelector('#main .satchel-model>.bag-best'), foot = document.querySelector('#main .satchel-foot'); if (best && foot) foot.prepend(best);
  const sky = document.querySelector('#main .fm-room>.fm-stage'), pic = sky && sky.style.backgroundImage; if (pic) { sky.parentNode.style.setProperty('--fmbg', pic); sky.parentNode.classList.add('has-sky'); }
  document.querySelectorAll('#main :is(.wg-priv,.cu-privbon)').forEach(b => { if (/^\s*Privilege/.test(b.textContent)) b.hidden = true; });
  document.querySelectorAll('#main .cu-why').forEach(e => { if (/^Each /.test(e.textContent.trim())) e.hidden = true; });
}
// The lobby of every mini game (2026-12-30, user: "everything in one style"): one painting with the name on it, ONE golden frame, the golden wing bar. Styles .gml-* at the end of stage.css; Pet Merge (party.js) has the same parts by hand.
// Rooms use it too (Star Talents, Skill, Tomb, Synthesize, Holiday Fair, Gear Hunt): rib = the name on the gold ribbon instead of the big letters, barHtml = a bar of its own, wide = a picture that lies behind the top part.
// o = { id, title, cover (painting on top, 3:2), bg (what goes on below it), top: [[icon, text]], pic (figures instead of a cover), steps: [[picture, two or three words, one line for Rules]], foot, frame: [html], bar: [[wico, word, onclick, mark, open]], ranked }
let gmlHow = null;
function gmLobby(o) {
  gmlHow = { t: o.title, s: (o.steps || []).map(([p, h, l]) => [`<span class="gml-pict" style="${o.css || ''}">${p}</span>`, h, l]), f: o.foot || '' };
  const bar = [...(o.bar || [])]; if (o.ranked) bar.push(['cup', 'Ranking', `gmlRanking('${o.ranked}')`]); if (o.steps && !o.noRules) bar.push(['scroll', 'Rules', 'gmlRules()']);
  $('#main').innerHTML = `<section class="gml gml-${o.id}${/gml-side/.test(o.id) ? '' : ' gml-ly'}${o.top ? '' : ' no-top'}${o.rib ? ' has-rib' : ''}" style="--ppbg:url('${artPath(o.bg)}');${o.css || ''}">
   ${o.cover ? `<div class="gml-cov" style="background-image:url('${artPath(o.cover)}')"></div>` : ''}${o.wide || ''}<div class="gml-top">${o.rib ? `<div class="gml-rib">${o.title}</div>` : ''}<button data-back aria-label="Back" onclick="${o.back || "go('games')"}">‹</button>${(o.top || []).map(([i, t, f]) => `<span class="gml-w"${f ? ` role="button" onclick="${f}"` : ''}>${i}<b>${t}</b></span>`).join('')}</div>
   <div class="gml-pic">${o.rib ? '' : `<h1 class="gml-title">${o.title}</h1>`}${o.pic || ''}</div>
   <div class="gml-f">${(o.frame || []).filter(Boolean).join('')}</div>
   ${o.barHtml || ''}${bar.length && !o.barHtml ? `<div class="pp-bar ico-bar">${bar.map(([i, t, f, dot, on]) => `<button class="${on ? 'on' : ''}"${dot ? ' data-mk="1"' : ''} onclick="${f}">${denPlain}<i>${i.startsWith('<') ? i : wico(i)}</i><small>${t}</small></button>`).join('')}</div>` : ''}</section>`;
}
function gmlSteps(list) { return `<ol class="gml-steps n${list.length}">${list.map(([p, t]) => `<li><span>${p}</span><b>${t}</b></li>`).join('')}</ol>`; }
function gmlTabs(list) { return `<div class="gml-tabs">${list.map(([t, f, on]) => `<button class="${on ? 'on' : ''}" onclick="${f}" aria-pressed="${!!on}">${denPlain}${t}</button>`).join('')}</div>`; }
function gmlTiles(list) { return `<div class="gml-tiles">${list.map(([p, name, f, on, lock]) => `<button class="${on ? 'on' : ''}${lock ? ' shut' : ''}" onclick="${f}" aria-label="${name}">${denPlain}${p}${lock ? `<em>${lock}</em>` : ''}</button>`).join('')}</div>`; }
function gmlPlay(text, f, left = '', right = '') { return `<div class="gml-go">${left || '<i></i>'}<button class="gml-play" onclick="${f}">${denPlain}<b>${text}</b></button>${right || '<i></i>'}</div>`; }
function gmlSide(p, text, f, on) { return `<button class="gml-2 ${on ? 'on' : ''}" onclick="${f}">${denPlain}${p}<span>${text}</span></button>`; }
function gmlLine(t) { return `<p class="gml-line">${t}</p>`; }
function gmlBest(rows) { return `<p class="gml-best">${rows.map(([a, b]) => `${a} <b>${b}</b>`).join(' · ')}</p>`; }
// the enamel square of the whole game: picture, number, colour of the quality; f = what a tap does
function kitSq(ico, n, hue, name, f) { return `<button class="twg-t kit-sq" style="--rarity:${hue || '#b784ff'}" aria-label="${esc(name || '')}" ${f ? `onclick="${f}"` : 'tabindex="-1"'}>${denPlain}${ico}${n > 1 ? `<b${n > 999 ? ' class="w4"' : ''}>${n > 9999 ? Math.round(n / 1000) + 'K' : fmt(n)}</b>` : ''}</button>`; }
function kitItem(id, n) { const i = WonderGear.bagItemById[id]; return kitSq(bagIcon(id), n, bagHue(i?.rarity || 'b'), i?.name || id, `bagOpen('i:${id}')`); }
function kitItems(it) { return Object.entries(it || {}).map(([id, n]) => kitItem(id, n)).join(''); }
// the line of progress every page uses: picture, words, bar, number
function kitLine(ico, text, n, of, more = '') { return `<div class="skp-lv">${ico}<b>${text}</b><span><i style="width:${Math.min(100, of ? n / of * 100 : 100)}%"></i></span><em>${of ? fmt(Math.min(n, of)) + '/' + fmt(of) : 'Full'}</em>${more}</div>`; }
// a tall painting (2:3) as a map behind the frame: things stand on it in %, the finger slides it, `see` = the height (share) that is looked at first
function kitMap(art, inner, see) { return `<div class="kmap${see === undefined ? ' still' : ''}" ${see === undefined ? '' : `data-see="${see}"`}><div><img src="${artPath(art)}" alt="">${inner}</div>${see === undefined ? '' : `<i style="background-image:url('${artPath(art)}')"></i>`}</div>`; }
function kitMapLook(keep) { const m = document.querySelector('#main .kmap[data-see]'), f = document.querySelector('#main .gml-f'); if (!m?.clientHeight || !m.firstElementChild) return; const h = m.firstElementChild.clientHeight, side = m.clientWidth < m.parentNode.clientWidth * .7, free = side ? m.clientHeight : f.getBoundingClientRect().top - m.getBoundingClientRect().top; m.scrollTop = keep ?? Math.max(0, m.dataset.see * h - free * .55); }
// ONE PAGE FOR THE SKY ROOMS (2027-01-01: Starlight Grace, Skyship, Rainbow Bridge, Atlas, Loom, Zephyr Choir): the painting whole, the things
// stand on it, below ONE low frame: what is raised (now > next), what it gives, one button. After a press the gain rises over the painting.
let kitUps = [];
function kitUp(act, view) {
  const p = stats().power, r = act(); if (!r || r.n === 0 && !r.br) return 0;
  save(); const up = Math.round(stats().power - p); kitUps = up > 0 ? ['Power +' + fgShort(up)] : []; if (typeof WowAudio !== 'undefined') WowAudio.sfx('prism'); view(); return r;
}
function kitRise() { const h = kitUps.map((t, i) => `<b class="spr-up" style="--d:${i * .35}s">${t}</b>`).join(''); kitUps = []; return h; }
function kitNum(k, n) { return WonderGear.percentKeys.has(k) || /Percent$/.test(k) ? (Math.round(n * 100) / 100) + '%' : fmt(Math.round(n || 0)); }
function kitFx(o) { return Object.entries(o).map(([k, n]) => (WonderGear.labels[k] || k) + ' +' + kitNum(k, n)).join(', '); }
function kitStats(now, next) { return `<div class="svp-r">${next ? fgRows(now, next) : Object.entries(now).map(([k, n]) => `<p><span>${WonderGear.labels[k] || k}</span><b>${kitNum(k, n)}</b></p>`).join('')}</div>`; }
function kitOff(why) { return `toast('${esc(why).replace(/'/g, '’')}')`; }
// the row with the button: what it costs (a tap says where it comes from) | the button | one small picture; too little = the button itself leads on
function kitPay(id, need, text, act, side = '', why = '') {
  const have = WonderGear.bagCount(S, id), low = have < need;
  return `<div class="gml-go frg-go">${need ? `<span class="frg-c" role="button" onclick="bagOpen('i:${id}')">${fgCost(bagIcon(id), have, need)}</span>` : '<i></i>'}<button class="gml-play${why && !low ? ' off' : ''}" ${low || why ? '' : 'data-mk="1"'} onclick="${low ? `bagOpen('i:${id}')` : why ? kitOff(why) : act}">${denPlain}<b>${low ? 'Get more' : text}</b></button>${side || '<i></i>'}</div>`;
}
function kitDun(id, word) { const d = typeof MatDun !== 'undefined' && MatDun.get(id); return [d ? bagIcon(d.mat) : 'flag', word, `skinDunGo('${id}')`, d && level() >= d.open[0] && MatDun.left(S, id) > 0]; }
function kitHead(what, a, b) { return `<h2 class="skp-nm">${what}${a === undefined ? '' : ` <span>${a}</span>`}${b === undefined ? '' : ` <i class="tri"></i> <span class="up">${b}</span>`}</h2>`; }
function kitThing(pic, name, sub, x, y, act, o = {}) { return `<button class="spr-n ${o.cls || ''}${o.on ? ' on' : ''}${o.dim ? ' dim' : ''}" style="left:${x}%;top:${y}%" ${o.mk ? 'data-mk="1"' : ''} onclick="${act}" aria-label="${name}">${denPlain}${pic}<b>${name}</b>${sub ? `<small ${o.sub || ''}>${sub}</small>` : ''}</button>`; }
function kitRoom(o) {
  const keep = document.querySelector(`#main .spr-${o.id} .kmap`)?.scrollTop;
  gmLobby({ id: `spr twg gml-side spr-${o.id} ${o.cls || ''}`, title: o.title, rib: 1, bg: o.bg, back: o.back, wide: o.wide, top: (o.mats || []).map(id => [bagIcon(id), fgBank(WonderGear.bagCount(S, id)), `bagOpen('i:${id}')`]),
    pic: `<div class="spr-s">${o.pic || ''}${kitRise()}</div>`, frame: o.frame.filter(Boolean), bar: o.bar, steps: o.steps, foot: o.foot });
  if (o.wide) kitMapLook(o.look ? undefined : keep);
}
// end of the sky rooms
// ONE PAGE FOR THE SPIRIT ROOMS (2027-01-02, her photo of the Wings page: two halves, grey discs, the name over the wings): Wings, Starforge, Hallowed Weapon, Aegis, Pawlight, Sunring, Spirit Dragon and the five Ascent rooms
// are one page with the look of the Forge: the thing big in the middle of a quiet room, five skills at the left, the three feeds, the dungeon and the Sky Cup at the right, one low frame: Upgrade | Looks, now and the gain, one button.
// o = { id, title, R (rules), tab, sel, show, tv, sv (names of the page's function and variables), back, f {up, asc, wear, card, feed, skill}, art(id), icon(i), name(id), stat(k), val(k, n), lvl(lv), dun, cup, mid(id), looks (rows added by hand), get(m), wear(id), worn, hide [on, call], more, gate, bar }
const grmFn = (R, ...names) => names.find(n => typeof R[n] === 'function' || Array.isArray(R[n]));
function grmOf(o) {
  const R = o.R, call = (...n) => { const k = grmFn(R, ...n); return (...a) => R[k](...a); };
  return { stat: k => WG_STAT[k] || k, val: wgVal, name: id => R.lookName(id), lvl: lv => 'Lv.' + lv, at: lv => lv, mid: id => `<img class="grm-big" src="${o.art(id)}"${o.solid ? ` style="background-image:url('${o.art(id)}')"` : ''} alt="">`, feeds: R[grmFn(R, 'feathers', 'souls', 'feeds')], feed: call('feather', 'soul', 'feed'), why: call('featherWhy', 'soulWhy', 'feedWhy'), left: call('featherLeft', 'soulLeft', 'feedLeft'), use: call('useFeather', 'useSoul', 'useFeed'),
    cap: (f, lv) => f.cap ? f.cap(lv) : R.cap(f, lv), need: (id, st) => R.need2 ? R.need2(id, st) : R.ascNeed[st] || 0, stats: (id, st) => (R.lookStats || R.morphStats).call(R, id, st), worn: R.look ? R.look(S) : '', owns: id => id === R.basic?.id || R.stars(S, id) > 0, ...o };
}
// every look of the room as one row: a look that is won elsewhere (Star Rites wings) comes ready made in o.looks
function grmLooks(o) { return [...(o.R.looks || o.R.morph).map(m => ({ id: m.id, rar: m.rar || 'UR', name: m.name, st: o.R.stars(S, m.id), max: o.R.starMax, m, mk: WonderGear.lookCan(o.R, S, m) })), ...(o.looks || [])]; }
const GRM_RAR = { SR: '#5a9bf0', SSR: '#a45cf0', UR: '#f0a23e', MR: '#ef5a86', SP: '#3fb7a8' };
const grmNum = (o, k, n) => { const t = o.val(k, n); return /%$/.test(t) || Math.abs(n) < 1e6 ? t : fgShort(Math.round(n)); };
// name | now | what the next step adds
function grmRows(o, now, next, gain) {
  const keys = Object.keys({ ...now, ...next }), rows = keys.map(k => { const a = now?.[k] || 0, b = next?.[k] || 0, up = next && b - a > .004; return [k, a, up ? b - a : 0]; }), some = rows.some(r => r[2]), seen = rows.filter(r => !some || r[2] && !/^0%?$/.test(grmNum(o, r[0], r[2])));
  return `<div class="grm-st${seen.length > 6 ? ' many' : ''}">${seen.map(([k, a, g]) => `<p><span>${/Pct$/.test(k) ? 'Bonus' : o.stat(k)}</span><b>${now ? grmNum(o, k, a) : ''}</b><b class="up">${g ? '+' + grmNum(o, k, g) : ''}</b></p>`).join('')}${gain > 0 ? `<p class="grm-pw"><span>Power</span><b></b><b class="up">+${fgShort(gain)}</b></p>` : ''}</div>`;
}
// what one change would do to her power: played on a copy of the save
const grmPower = change => { try { const t = JSON.parse(JSON.stringify(S)); change(t); return Math.round(WonderGear.stats(t).power - WonderGear.stats(S).power); } catch (e) { return 0; } };
const grmBtn = (text, act, mk, off) => `<button class="gml-play${off ? ' off' : ''}" ${mk ? 'data-mk="1"' : ''} onclick="${act}">${denPlain}<b>${text}</b></button>`;
const grmGo = (cost, btn, side) => `<div class="gml-go frg-go">${cost || '<i></i>'}${btn}${side || '<i></i>'}</div>`;
const grmCost = (id, have, need) => `<span class="frg-c" role="button" onclick="bagOpen('i:${id}')">${fgCost(bagIcon(id), have, need)}</span>`;
// a skill works by itself: a tiny ball without words, grey until it is open (user, 2027-01-02: "nobody looks at which one is active"); a tap says what it is
const grmBall = (pic, open, act, name) => `<button class="grm-ball${open ? '' : ' shut'}" aria-label="${esc(name)}" onclick="${act}">${denPlain}${pic}</button>`;
const grmBalls = list => list.length ? `<div class="grm-balls">${list.join('')}</div>` : '';
const grmPts = (x, need, more = '') => `<div class="grm-pt"><span><i style="width:${Math.min(100, x / need * 100)}%"></i><em>${fmt(x)} / ${fmt(need)}</em></span>${more}</div>`;
const grmTile = (pic, em, act, name, o2 = {}) => `<button class="twg-t frg-t ${o2.cls || ''}" style="--rarity:${o2.hue || '#8d7bd0'}" aria-label="${esc(name)}"${o2.mk ? ' data-mk="1"' : ''} onclick="${act}">${denPlain}${pic}${o2.n ? `<b>${o2.n}</b>` : ''}${em ? `<em class="${o2.em || ''}">${em}</em>` : ''}</button>`;
// the room's own dungeon (a tap sweeps it, else opens it) and its day in the Sky Cup
function grmDun(dun) {
  const d = dun && typeof MatDun !== 'undefined' && MatDun.get(dun); if (!d) return [];
  const shut = level() < d.open[0], n = Math.max(0, MatDun.left(S, d.id)), best = MatDun.best(S, d.id, level()), foe = typeof matRun === 'function' ? stgFoeArt(matRun(d.id, Math.max(0, best)).md.boss) : '';
  return [grmTile(foe ? foeFace(foe, 'grm-foe') : wico('swords'), shut ? wico('lock') + d.open[0] : n + '/' + MatDun.free, !shut && best >= 0 && n ? `grmSweep('${d.id}')` : `skinDunGo('${d.id}')`, d.name, { mk: !shut && n > 0, hue: '#b06a52', cls: 'grm-d' + (shut ? ' shut' : '') })];
}
const grmCupOn = () => typeof RankRush !== 'undefined' && (typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE || Unlocks.open(S, 'rush'));
function grmCup(ess) {
  const d = grmCupOn() ? RankRush.daysTo(S, ess) : -1; if (d < 0) return [];
  return [grmTile(wico('cup'), d ? RR_DAYS[(RankRush.day() + d) % 7] : 'Today', `rankRushOpen('rank','${typeof screen !== 'undefined' ? screen : 'home'}')`, 'Sky Cup', { hue: '#d9a441', em: d ? '' : 'ok' })];
}
// "Keep for Wed": the flames for this essence wait for its day in the Sky Cup
function grmKeep(ess) {
  const d = grmCupOn() ? RankRush.daysTo(S, ess) : -1, held = !!S.rkeep?.[ess];
  return d > 0 ? `<button class="rk-keep${held ? ' on' : ''}" aria-pressed="${held}" onclick="rushKeepSet('${ess}',${!held})">${denPlain}<i></i><span>Keep for ${RR_DAYS[(RankRush.day() + d) % 7]}</span></button>` : '';
}
function grmShow(o) {
  const R = o.R, lv = R.level(S), list = grmLooks(o), up = o.tab !== 'morph', keep = document.querySelector('#main .grm-ls')?.scrollLeft || 0;
  let x = list.find(l => l.id === o.sel); if (!up && !x) { x = list.find(l => l.mk) || list.find(l => l.id === o.worn) || list.find(l => l.st) || list[0]; o.pick(x.id); }
  const shown = up ? o.on || o.worn : x.id;
  const rail = [], balls = R.skills.map((k, i) => grmBall(o.icon(i), R.skillLv(lv, k), `${o.f.skill}(${i})`, k.name));
  for (const f of o.feeds) { const n = R.have(S, f.id), why = o.why(S, f.id); rail.push(grmTile(bagIcon(f.id), n ? fgShort(n) : '0', why ? `${o.f.card}('${f.id}')` : `${o.f.feed}('${f.id}',${Math.min(n, o.left(S, f.id))})`, f.name, { mk: !why, hue: bagHue(WonderGear.bagItemById[f.id].rarity), cls: n ? '' : 'none' })); }
  rail.push(...grmDun(o.dun), ...(o.cup ? grmCup(R.ess) : []));
  const tabs = gmlTabs([['Upgrade', `${o.tv}='up';${o.show}()`, up], ['Looks', `${o.tv}='morph';${o.show}()`, !up]]);
  fgRoom({ id: 'grm grm-' + o.id, title: o.title, bg: 'room-forge', back: o.back, rail, left: o.feeds.length, mid: `<div class="grm-m${up ? ' up' : ''}">${o.mid(shown)}</div>${up ? grmBalls(balls) : ''}`, frame: [list.some(l => l.mk) && up ? tabs.replace(`aria-pressed="false"`, 'aria-pressed="false" data-mk="1"') : tabs, ...(up ? grmUpgrade(o, lv) : grmLook(o, x, list))], bar: o.bar });
  const ls = document.querySelector('#main .grm-ls'), on = ls?.querySelector?.('.on'); if (ls) { ls.scrollLeft = keep; if (on && (on.offsetLeft < ls.scrollLeft || on.offsetLeft + on.offsetWidth > ls.scrollLeft + ls.clientWidth)) ls.scrollLeft = on.offsetLeft - ls.clientWidth / 2; }
}
function grmUpgrade(o, lv) {
  const R = o.R, max = lv >= R.maxLv, now = R.growth(S, lv), pts = R.data(S).pts || 0, need = R.need(lv), have = R.have(S, R.ess), held = !!S.rkeep?.[R.ess];
  if (max) return [`<h2 class="frg-h">${o.title} <b>${o.lvl(lv)}</b></h2>`, grmRows(o, now), '<p class="frg-why"><span>The highest level there is.</span></p>'];
  if (o.gate) return o.gate(lv);
  const n = Math.ceil((need - pts) / R.essPts), keep = grmKeep(R.ess);
  return [`<h2 class="frg-h">${fgStep(o.title, o.lvl(lv), o.lvl(lv + 1))}</h2>`, grmRows(o, now, o.next ? o.next(lv) : R.growth(S, lv + 1)),
    grmPts(pts, need, keep),
    grmGo(grmCost(R.ess, have, n), have ? grmBtn('Upgrade', o.f.up + '()', !held) : grmBtn('Get more', `bagOpen('i:${R.ess}')`), o.more)];
}
function grmLook(o, x, list) {
  const owns = x.own ?? o.owns(x.id), worn = o.worn === x.id, strip = `<div class="frg-bag grm-ls">${list.map(l => `<button class="twg-t frg-t ${l === x ? 'on' : ''}${l.st ? '' : ' none'}" style="--rarity:${GRM_RAR[l.rar] || '#a45cf0'}" aria-label="${esc(l.name)}" aria-pressed="${l === x}"${l.mk ? ' data-mk="1"' : ''} onclick="${o.sv}='${l.id}';${o.show}()">${denPlain}<img src="${o.art(l.id)}" alt="">${l.st ? `<em>${pipBadge(l.st)}</em>` : ''}${o.worn === l.id ? '<i class="grm-on"></i>' : ''}</button>`).join('')}</div>`;
  const side = !owns ? '' : !worn ? `<button class="gml-2" onclick="${o.f.wear}('${x.id}')">${denPlain}<span>Use</span></button>` : o.hide ? `<button class="gml-2" onclick="${o.hide[1]}">${denPlain}<span>${o.hide[0] ? 'Show' : 'Hide'}</span></button>` : '<span class="grm-w">In use</span>';
  const head = `<h2 class="frg-h"><i class="grm-r" style="--rarity:${GRM_RAR[x.rar] || '#a45cf0'}">${x.rar}</i>${x.st ? fgStep(esc(x.name), pipBadge(x.st), x.st < x.max ? pipBadge(x.st + 1) : '') : esc(x.name)}</h2>`;
  if (x.rite) return [strip, head, grmRows(o, x.st ? x.now : null, x.next, x.next ? Math.round(wgCP(x.next) - (x.st && x.now ? wgCP(x.now) : 0)) : 0), grmGo('', grmBtn('Star Rites', x.rite), side)];
  const m = x.m, st = x.st, max = st >= x.max, rows = grmRows(o, st ? o.stats(x.id, st) : null, max ? null : o.stats(x.id, st + 1), max ? 0 : grmPower(t => { const v = o.R.state(t); v.ms = { ...(v.ms || {}), [x.id]: st + 1 }; }));
  if (max) return [strip, head, rows, grmGo('', '<i></i>', side)];
  const need = o.need(x.id, st), have = o.R.have(S, m.item), sh = WonderGear.bagItemById[m.item + 'Sh'], part = have < need && sh, id = part ? sh.id : m.item, a = part ? WonderGear.bagCount(S, sh.id) : have, b = part ? sh.parts * (need - have) : need, get = o.get?.(m);
  return [strip, head, rows, grmGo(grmCost(id, a, b), x.mk ? grmBtn(st ? 'Light up' : 'Activate', `${o.f.asc}('${x.id}')`, 1) : get ? grmBtn(get[0], get[1]) : grmBtn('Get more', `bagOpen('i:${id}')`), side)];
}
function grmUp(o) { fgDo(() => o.R.upgrade(S) > 0, () => grmAgain(o), null, 'star'); }
function grmAsc(o, id) {
  const R = o.R, m = (R.looks || R.morph).find(x => x.id === id); if (!m || !WonderGear.lookCan(R, S, m)) return toast(R.ascWhy(S, id));
  let n = o.need(id, R.stars(S, id)) - R.have(S, m.item); while (n-- > 0 && WonderGear.shardTake(S, m.item)); fgDo(() => R.ascend(S, id), () => grmAgain(o), null, 'star');
}
function grmWear(o, id) { if (!o.R.wear(S, id)) return toast('Not yours yet'); save(); grmAgain(o); }
function grmFeed(o, id, n) { if (o.why(S, id)) return toast(o.why(S, id)); fgDo(() => o.use(S, id, n) > 0, () => { const m = document.querySelector('#modal'); if (m?.open) m.close(); grmAgain(o); }, null, 'star'); }
function grmAgain(o) { globalThis[o.show]?.(); }
// what a feed gives, how many are in use, where it comes from
function grmCard(o, id) {
  const f = o.feed(id), it = WonderGear.bagItemById[id], have = o.R.have(S, id), why = o.why(S, id), n = Math.min(have, o.left(S, id)), lv = o.R.level(S);
  popup(`<h2>${esc(f.name)}</h2><div class="grm-pop"><span class="twg-t" style="--rarity:${bagHue(it.rarity)}">${bagIcon(id)}<b>${fgShort(have)}</b></span><div>${Object.entries(f.give).map(([k, x]) => `<p><span>${o.stat(k)}</span><b>+${o.val(k, x)}</b></p>`).join('')}${f.pct ? `<p><span>${esc(o.title)}</span><b>+${f.pct}%</b></p>` : ''}<p><span>In use</span><b>${fmt(o.R.used(S, id))}/${fmt(o.cap(f, lv))}</b></p></div></div>${why ? '' : `<div class="den-actions"><button class="den-gold" onclick="${o.f.feed}('${id}',${n})">${denPlain}Use ${fmt(n)}</button></div>`}${have && why ? `<p>${esc(why)}</p>` : ''}${getRow(id)}`);
}
function grmSkill(o, i) {
  const R = o.R, k = R.skills[i], n = R.skillLv(R.level(S), k), fx = m => Object.entries(k.fx).map(([key, x]) => `<p><span>${o.stat(key)}</span><b>+${o.val(key, x * m)}</b></p>`).join(''), at = n ? n < R.skillMax ? k.at + n * R.skillStep : 0 : k.at;
  popup(`<h2>${esc(k.name)}</h2><div class="grm-pop"><span class="twg-t" style="--rarity:#6f7fd8">${o.icon(i)}</span><div>${fx(Math.max(1, n))}</div></div><p>${at ? `${n ? 'Grows' : 'Opens'} at ${o.title} <b>${o.lvl(at)}</b>` : 'The highest level.'}</p>`);
}
function grmSweep(id) { const d = MatDun.get(id), lv = level(), best = MatDun.best(S, id, lv), all = []; while (best >= 0 && MatDun.left(S, id) > 0) { const r = MatDun.raid(S, id, best, 0, lv); if (!r) break; all.push({ id, ...r }); if (typeof trailTick === 'function') trailTick('matdun'); } if (!all.length) return skinDunGo(id); save(); render(); matSweepShow(all, {}); }
// the bar of the seven rooms: only the open ones; a room appears on the day it opens (user, 2027-01-02: "do not scare a new player with such numbers; switch it on when she reaches it")
const GRM_ORDER = ['wings', 'soul', 'aura', 'holy', 'radiance', 'aegis', 'dragon'];   // in the order in which they open
function skinBar(here) {
  skinLast = here; const ok = q => typeof Unlocks === 'undefined' || Unlocks.open(S, q.unl);
  return GRM_ORDER.map(k => SKIN_ROOMS.find(q => q.k === k)).filter(q => ok(q) || q.k === here).map(q => { const open = ok(q), on = q.k === here; return `<button class="${on ? 'on' : ''}${open ? '' : ' locked'}"${!on && open && skinTry(() => q.R().due(S), false) ? ' data-mk="1"' : ''} data-own="1" onclick="${on ? '' : q.open.replace(",'home'", '')}">${denPlain}<img src="${artPath(skinTry(q.art, 'hud-skin'))}" alt=""><span>${q.name}</span></button>`; }).join('');
}
// end of the spirit rooms
function gmlLeft(id) { return `${typeof runsLeft === 'function' ? runsLeft(id) : 2}/${typeof RUN_DAILY === 'number' ? RUN_DAILY : 2}`; }
// one cell of an atlas as a picture of the step size
function gmlCell(id, c, r, n, cls = '') { return `<i class="gm-s ${cls}" style="background-image:url('${artPath(id)}');background-size:${c * 100}% ${r * 100}%;background-position:${c > 1 ? (n % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(n / c) / (r - 1) * 100 : 0}%"></i>`; }
function gmlImg(id) { return `<img src="${artPath(id)}" alt="">`; }
const GML_HAND = () => gmlImg('tut-hand');
function gmlRules() { if (gmlHow) howPop(gmlHow.t, gmlHow.s, gmlHow.f); }
// Kids | Normal: the kid switch of family.js as two words
function gmlKids(game, more = []) { const kid = Family.kid(game); return gmlTabs([['Kids', `gmlKid('${game}',1)`, kid], ...(more.length ? more.map(([t, f, on]) => [t, `gmlKid('${game}',0,1);${f}`, !kid && on]) : [['Normal', `gmlKid('${game}',0)`, !kid]])]); }
function gmlKid(game, on, quiet) { if (Family.kid(game) !== !!on) Family.setKid(game, !!on); if (!quiet) famCall(FAM_LOBBY[game]); }
// The ranking of the event game; another game says when its turn comes.
function gmlRanking(game) {
  if (ARCADE.game(ARCADE.slot()) === game) return arcadeRanks();
  const now = MINI_GAMES.find(r => r[0] === ARCADE.game(ARCADE.slot())), row = MINI_GAMES.find(r => r[0] === game);
  popup(`<h2>Ranking</h2><p>${row[2]} has its turn in <b>${partyClock(ARCADE.nextStart(game) - Date.now()).replace(/ \d+m( \d+s)?$/, '').replace(/ \d+s$/, '')}</b>.</p><p>The event game now is ${now[2]}.</p>`);
}
// EVERY PAGE THAT SELLS A LOOK (2026-12-30, user: "whoever wants beautiful wings must really SEE the beautiful wings ... we do not sell the price, we sell the thing"): ONE thing at a time, as big as the scene; below it a low window with
// the name, a small price button, the stats (they scroll) and small squares for the other things. Styles .shw-* at the end of stage.css.
// o = { title, back, chips: [[icon, text, onclick]], time, bg, pic (html), kind, cp, rar, name, sub, buy: [text, onclick, off], more: [[text, onclick, off]], stats: [[label, value, gain]], text (html lines, scroll with the stats), thumbs: [[html, onclick, on, got, label]], bar }
let shwNow = null;   // what stands on the scene now: a tap on it opens its card
function shopShow(o) {
  const pack = o.pack || [[(o.thumbs || []).find(x => x[2])?.[0] || o.pic, 1]]; shwNow = { ...o, pack };
  const keep = document.querySelector('#main .shw-thumbs')?.scrollLeft || 0, btn = ([t, f, off], c = '') => `<button class="shw-b ${c}" ${off ? 'disabled' : ''} onclick="${f}">${denPlain}${t}</button>`;
  $('#main').innerHTML = `<section class="shw ${o.cls || ''}" style="--shwbg:url('${artPath(o.bg || 'elite-hall')}')">
   <div class="shw-top"><strong>${o.title}</strong>${(o.chips || []).map(([i, t, f]) => `<span class="gml-w"${f ? ` role="button" onclick="${f}"` : ''}>${i}<b>${t}</b></span>`).join('')}<button data-back aria-label="Back" onclick="${o.back}">‹</button></div>
   <div class="shw-scene">${o.time ? `<p class="shw-time">${o.time}</p>` : ''}<div class="shw-big k-${o.kind || 'item'}" role="button" aria-label="What it gives" onclick="shwInfo()">${o.pic}</div>${o.cp ? `<b class="shw-cp">⚔ +${fmt(Math.round(o.cp))}</b>` : ''}</div>
   <div class="kit-one"><div class="shw-hd"><h1>${o.rar ? `<i>${o.rar}</i> ` : ''}${o.name}${o.sub ? `<small>${o.sub}</small>` : ''}</h1>${o.pack ? `<span class="shw-pack">${pack.map(([h, n]) => `<button onclick="shwInfo()" aria-label="What it gives">${denPlain}${h}${n > 1 ? `<b>${fmt(n)}</b>` : ''}</button>`).join('')}</span>` : ''}${o.more?.length ? `<span class="shw-more">${o.more.map(x => btn(x)).join('')}</span>` : ''}${o.buy ? btn(o.buy, 'go') : ''}</div>
    ${o.stats?.length || o.text ? `<div class="shw-stats" onclick="shwInfo()">${(o.stats || []).map(([a, b, g]) => `<div><span>${a}</span><b>${b}</b>${g ? `<em>▲ ${g}</em>` : ''}</div>`).join('')}${o.text || ''}</div>` : ''}
    ${o.tabs || ''}${o.thumbs && o.thumbs.length > 1 ? `<div class="shw-thumbs">${o.thumbs.map(([h, f, on, got, l]) => `<button class="${on ? 'on' : ''}${got ? ' got' : ''}" onclick="${on ? 'shwInfo()' : f}" aria-label="${l || ''}" aria-pressed="${!!on}">${denPlain}${h}</button>`).join('')}</div>` : ''}</div>
   ${o.bar || ''}</section>`;
  if (!o.bg || o.bg === 'elite-hall') shwLight(document.querySelector('#main .shw'), '.shw-big img');
  shwTiles('#main .shw-thumbs img,#main .shw-pack img');
  const t = document.querySelector('#main .shw-thumbs'), on = t?.querySelector?.('.on'); if (t) { t.scrollLeft = keep; if (on && (on.offsetLeft - t.offsetLeft < t.scrollLeft || on.offsetLeft - t.offsetLeft + on.offsetWidth > t.scrollLeft + t.clientWidth)) t.scrollLeft = on.offsetLeft - t.offsetLeft - t.clientWidth / 2; }
}
function shopPct(k) { return WonderGear.percentKeys.has(k) || /Percent$/.test(k) || /^(accuracy|dodge|critResistance|critRate)$/.test(k); }
function shwInfo() {
  const o = shwNow; if (!o) return; const [t, f, off] = o.buy || [];
  const pic = o.on && !(typeof heroPainted === 'function' && heroPainted()) ? `<img src="${o.on}" alt="">` : o.pic;
  popup(`<div class="den-item shp-card shw-card"><div class="shw-on k-${o.kind || 'item'}" style="--shwbg:url('${artPath(o.bg || 'elite-hall')}')${o.glow ? ';--glow:' + o.glow : ''}">${pic}</div><div class="den-item-head bag-head" style="--rarity:${o.hue || '#f0a040'}"><i class="shp-t">${o.pack[0][0]}</i><div><b>${o.full || o.name}</b><small>${o.rar || ''}${o.cp ? ` · ⚔ +${fmt(Math.round(o.cp))}` : ''}</small>${o.sub ? `<small>${o.sub}</small>` : ''}</div></div>
    ${o.stats?.length ? `<dl>${o.stats.map(([a, b, g]) => `<dt>${a}</dt><dd>${b}${g ? `<em>▲ ${g}</em>` : ''}</dd>`).join('')}</dl>` : ''}${o.text || ''}${o.info || ''}${o.set ? `<p class="shw-set"><b>${o.set[0]} ${o.set[1]}/${o.set[2]}</b> All ${o.set[2]}: ${o.set[3]}</p>` : ''}
    ${t ? `<div class="den-actions"><button class="den-gold" ${off ? 'disabled' : ''} onclick="${f}">${denPlain}${t}</button></div>` : ''}</div>`);
  if (!o.bg || o.bg === 'elite-hall') shwLight(document.querySelector('#modal .shw-on'), 'img');
}
// What is sold must be SEEN (user, 2027-01-01: pale wings "melt into the ground as if there was nothing"): a pale or lilac thing stands in front of the evening hall, everything else in front of the light one.
const shwSeen = new Map(), SHW_HALL = [213, 183, 207], SHW_TILE = [238, 176, 104]; let shwEve = false;   // the colour of the light hall behind the thing, of a small orange square
function shwNear(im, [R, G, B]) {
  const k = R + (im.currentSrc || im.src); if (shwSeen.has(k)) return shwSeen.get(k); let pale = false;
  try {
    const n = 56, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n; g.drawImage(im, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data; let all = 0, near = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 110) { all++; if (Math.hypot(d[i] - R, d[i + 1] - G, d[i + 2] - B) < 85) near++; }
    pale = all > 20 && near / all > .58;
  } catch { return false; }
  if (shwSeen.size > 200) shwSeen.clear(); shwSeen.set(k, pale); return pale;
}
function shwLight(room, q) {
  const im = room?.querySelector?.(q); if (!im?.addEventListener || !room.style?.setProperty) return;
  if (!im.src && !im.currentSrc) return;
  const put = eve => { if (!room.closest?.('#modal')) shwEve = eve; room.classList.toggle('eve', eve); room.style.setProperty('--shwbg', `url('${artPath(eve ? 'elite-hall-eve' : 'elite-hall')}')`); if (typeof footSoon === 'function') footSoon(); }, look = () => put(shwNear(im, SHW_HALL));
  im.addEventListener('load', look); if (im.complete && im.naturalWidth) look(); else if (!room.closest?.('#modal')) put(shwEve);   // until it is there the page keeps the ground it had
}
// golden things on the small orange squares: the square turns violet
function shwTiles(q) { document.querySelectorAll?.(q)?.forEach?.(im => { const look = () => { if (shwNear(im, SHW_TILE)) im.closest('button').style.setProperty('--rarity', '#7d5bd8'); }; im.addEventListener?.('load', look); if (im.complete && im.naturalWidth) look(); }); }
// How the thing looks on HER, in what she wears now (user's photo of the reference's item card, 2026-12-30): [kind, id] -> the picture.
function shopOnHer(kind, id) {
  const bow = S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13), wing = fashionWing()?.id || '';
  return kind === 'hair' ? hairShotPath(registeredLook().dress, id) : kind === 'mount' ? mountedLookPath(id) : registeredLookPath(kind === 'dress' ? id : undefined, undefined, kind === 'weapon' ? id : kind === 'dress' ? 0 : bow, kind === 'wings' ? id : kind === 'weapon' ? '' : wing);
}
function shopStats(st, mul = 1, gain = 0) { const L = WonderGear.labels || {}, f = (k, n) => shopPct(k) ? +n.toFixed(2) + '%' : fmt(Math.round(n)); return Object.entries(st || {}).map(([k, n]) => [k === 'penetration' ? 'ARP' : k === 'finalPercent' ? 'All Stats' : esc(L[k] || k), '+' + f(k, n * mul), gain ? f(k, n * gain) : '']); }
function shopWings(id, fx) { return `<img src="${artPath(id)}" alt="">${typeof supWingFx === 'function' ? supWingFx(fx || (typeof supWingFxKind === 'function' && supWingFxKind(id)) || 'spark', [.04, .1, .92, .8], 18) : ''}`; }
// ONE HALL FOR EVERY DUNGEON (2026-12-30, thirteen photos of hers and "every dungeon is made by one principle: a boss, what we get on the right, each for the upgrade of one system, then levels, and so many entries a day"):
// Guardian Hunt, gear halls, resource realms, Treasure Gallop and the Forgotten Realm share the frame, the boss cards and the line. Only the boss, the prize, the system and the entries differ. Styles at the end of stage.css ("ONE HALL").
// [system, what opens it]: the word in the line under the boss cards.
const HALL_FOR = {
  guardian: ['Gear', "go('cityBag')"], gallop: ['Gear', "forgeGo('Forge','Enhance')"], solo: ['Gear', "go('cityBag')"], deep: ['Jewellery', "go('cityBag')"], maze: ['Gear Sets', "forgeGo('Set','Aurora Set')"],
  pet: ['Pets', "petMode='Feeding';go('cityPet')"], totem: ['Companions', "go('cityCompanion')"], rune: ['Titans', "titanOpen('shrine')"], realm: ['Titans', "titanOpen('shrine')"], mirage: ['Relics', "relicsOpen('realms')"],
  isle: ['Pet Evolution', "petOpen('Evolve',PetEvo.first(S))"], element: ['Gems', 'gemsOpen()'], dawn: ['Dreamlight', "mindOpen('realms')"], wyrm: ['Spirit Dragon', "dragonRoomOpen('up','realms')"],
  gold: ['Everything', "go('powerHall')"], crystal: ['Enhance', "forgeGo('Forge','Enhance')"], gem: ['Crafting', "go('cityCraft')"], essence: ['Crafting', "go('cityCraft')"], shard: ['Pet Gear', "petMode='Gear';go('cityPet')"],
  seal: ['Pet Talents', "petMode='Talent';go('cityPet')"], beast: ['New Pets', "go('citySummon')"], wish: ['New Pets', "go('citySummon')"]
};
function hallFor(id) { const h = HALL_FOR[id]; return h ? `<button class="rl-for" onclick="${h[1]}">${denPlain}<i class="w">For:</i> <b>${h[0]}</b></button>` : ''; }
// a boss's face in its round frame: FOE_FACE says where it is in the painting (middle x, y, width in shares)
function bossFace(art) { const f = (typeof FOE_FACE !== 'undefined' && FOE_FACE[art]) || [.5, .25, .4]; return `<span class="rl-dia"><img src="${artPath(art)}" alt="" style="--iw:${(100 / (f[2] * 1.15)).toFixed(1)}%;--fx:${-f[0] * 100}%;--fy:${-f[1] * 100}%"></span>`; }
// just the face of a foe in a round window of any size (its class gives size and ring)
function foeFace(art, cls = '') { const f = (typeof FOE_FACE !== 'undefined' && FOE_FACE[art]) || [.5, .25, .4]; return `<span class="foe-face ${cls}"><img src="${artPath(art)}" alt="" style="--iw:${(100 / (f[2] * 1.2)).toFixed(1)}%;--fx:${-f[0] * 100}%;--fy:${-f[1] * 100}%"></span>`; }
// on a card the name without the hall's word in front ("Moonlit Mossback Tusk" = "Mossback Tusk"); the whole name stands under the painting
function bossShort(n) { const w = n.replace(/ the .*$/i, '').replace(/^The /, '').split(' '); return w.slice(-2).join('<br>'); }
// o = { art, face (html instead of art), name, on, off (cannot be fought yet), dead, tag (corner), st [class, html], act, dis }
function bossNames(ns) { const s = ns.map(bossShort); return ns.map((n, i) => { const w = n.replace(/ the .*$/i, '').replace(/^The /, '').split(' '); return s.indexOf(s[i]) === s.lastIndexOf(s[i]) || w.length < 3 ? s[i] : w[0] + '<br>' + w[w.length - 1]; }); }// two of a kind in one row: "Twilight Matriarch" beside "Snowbell Matriarch"
function bossCard(o) { return `<button class="rl-bc ${o.on ? 'on' : ''} ${o.off ? 'lock' : ''} ${o.dead ? 'dead' : ''}" ${o.dis ? 'disabled' : ''} aria-label="${o.name}" onclick="${o.act}">${denPlain}${o.tag || ''}${o.face || bossFace(o.art)}<b>${o.short || bossShort(o.name)}</b><small class="${o.st[0]}" ${o.st[2] || ''}>${o.st[1]}</small></button>`; }
// ONE POP-UP FOR THE WHOLE GAME (2026-12-31, chosen by the user from a picture): narrow, a violet enamel head with the name in the middle and the cross in its corner, below it no boxes in
// boxes: rows are parted by a thin gold line, buttons are gold. Every dialog gets it by itself (observer below); a room writes only its contents, the first h2 / h3 / head name becomes the title.
function popHead(m){const B=m?.querySelector?.('#modalBody');if(!B||!B.firstElementChild||B.querySelector(':scope>.pop-head'))return;
 const has=x=>x.textContent.trim(),t=[...B.querySelectorAll('.den-item-head b,.set-head b,.vp-head b,h2,h3')].find(x=>/[a-zа-я]{2}/i.test(has(x)))||[...B.querySelectorAll('h2,h3')].find(x=>has(x))||[...B.querySelectorAll('header b,header strong,[class*=head] b,[class*=head] strong,b,strong,h4')].find(x=>/[a-zа-я]{2}/i.test(has(x))&&has(x).length<60&&!x.closest('button')),h=document.createElement('div');h.className='pop-head kit-own';
 h.innerHTML='<b></b><button type="button" class="pop-x" aria-label="Close"></button>';const name=h.firstChild;if(t){/* small print inside the title goes below it */const sm=[...t.children].filter(x=>/^(SMALL|EM|SPAN|P)$/.test(x.tagName)&&has(x)),own=[...t.childNodes].filter(x=>!sm.includes(x)).map(x=>x.textContent).join('').trim();if(own&&sm.length&&/[a-z]/i.test(own)){name.textContent=own.replace(/\s+/g,' ').replace(/[\s·:-]+$/,'');const q=document.createElement('p');q.className='pop-sub';q.append(...sm);t.after(q)}else name.textContent=t.textContent.trim().replace(/\s+/g,' ')}
 h.lastChild.addEventListener('click',()=>m.querySelector(':scope>.dialog-dismiss')?.click());
 if(t){let e=t.closest('.set-head')||t;while(e.parentElement&&e.parentElement!==B&&!e.parentElement.querySelector('img,svg:not(.den-x),canvas,input,button')&&e.parentElement.textContent.trim()===e.textContent.trim())e=e.parentElement;e.classList.add('pop-gone')}
 const ih=B.querySelector('.den-item-head'),pic=ih?.firstElementChild;if(pic&&!pic.classList.contains('pop-gone')&&!pic.querySelector?.('.pop-gone')){const p=document.createElement('span');p.className='pop-tile';pic.before(p);p.append(pic)}
 B.prepend(h);let f=22;while(f>15&&name.scrollWidth>name.clientWidth+1&&name.clientWidth)name.style.setProperty('font-size',--f+'px','important');if(name.scrollWidth>name.clientWidth+1)name.classList.add('two')}
const popRgb=c=>{const m=String(c).match(/rgba?\(([^)]*)\)/);if(!m)return null;const v=m[1].split(/[\s,/]+/).map(Number);return{r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1,l:(v[0]*.3+v[1]*.59+v[2]*.11)/255}};
function popGround(e){const s=getComputedStyle(e);if(/url\(/.test(s.backgroundImage))return{url:1};const g=s.backgroundImage!=='none'?popRgb(s.backgroundImage):null,c=popRgb(s.backgroundColor);const k=g&&g.a>.2?g:c&&c.a>.2?c:null;return{k,line:parseFloat(s.borderTopWidth)>0&&s.borderTopStyle!=='none',shade:s.boxShadow!=='none'}}
const popBare=e=>{for(const k of ['background','border','box-shadow'])e.style.removeProperty(k)};
function popRows(m){const B=m?.querySelector?.('#modalBody');if(!B||!m.open)return;const W=B.clientWidth-36;if(W<150)return;
 const has=e=>e.textContent.trim(),on=e=>e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-selected')==='true'||e.hasAttribute('aria-current')||/(^|\s)(on|me|mine|now|sel|cur|active|chosen|is-on)(\s|$)/.test(e.className),pic=e=>e.querySelector('img,canvas,i[style],[role=img],svg:not(.den-x)'),face=e=>[...e.querySelectorAll('img,canvas,i,[role=img]')].some(x=>x.offsetWidth>=28);
 for(const p of B.querySelectorAll('*')){if(p.closest('.pop-head')||p.children.length<2||p.tagName==='svg')continue;
  const rows=[...p.children].filter(e=>{if(!e.offsetHeight||/^(IMG|CANVAS|INPUT|TEXTAREA|SELECT|svg)$/.test(e.tagName))return false;const wide=e.offsetWidth>=W*.62&&e.offsetHeight>=34;/* or a small cell of a table of numbers */const cell=!wide&&e.offsetWidth>=W*.36&&e.offsetHeight<56&&e.tagName!=='BUTTON'&&!pic(e);if(!wide&&!cell)return false;if(e.tagName==='BUTTON'){if(!face(e)||!has(e))return false;return true}if(e.classList.contains('pop-row'))return true;const g=popGround(e);return !g.url&&(g.line||g.k||g.shade)&&(!g.k||g.k.l>.72)});
  if(rows.length>1)for(const e of rows){popBare(e);e.classList.remove('pop-btn','pop-card');e.classList.add('pop-row');e.classList.toggle('pop-on',on(e))}}
 for(const e of B.querySelectorAll('div,section,article,ul,ol,p,dl,aside,header')){if(e.closest('.pop-head')||e.classList.contains('pop-row')||e.classList.contains('pop-flat')||e.offsetWidth<W*.85||e.offsetHeight<30)continue;const g=popGround(e);if(!g.url&&(g.line||g.k)&&(!g.k||g.k.l>.78)){popBare(e);e.classList.add('pop-flat')}}
 // what is still pale blue or lilac (chips, bars) becomes cream
 for(const e of B.querySelectorAll('span,div,em,i,small,b,select,a,p,strong,h4,ul,li,dl,dt,dd')){if(e.closest('.pop-head,.pop-tile')||pic(e)&&e.offsetWidth<W*.5&&e.offsetHeight>44||!e.offsetWidth)continue;const g=popGround(e);if(!g.url&&g.k&&g.k.a>.25&&g.k.l>.82&&g.k.b>g.k.r+3&&g.k.r<251)e.classList.add('pop-cream')}
 for(const b of B.querySelectorAll('button')){if(b.classList.contains('pop-x')||b.classList.contains('pop-row')||b.classList.contains('pop-btn')||b.classList.contains('pop-card')||b.offsetWidth<44)continue;const g=popGround(b),two=face(b);if(g.url||!g.k||g.k.l<.5)continue;
  if(two){if(g.k.l>.7){popBare(b);b.classList.add('pop-card')}b.classList.toggle('pop-on',on(b));continue}
  if(g.k.b<g.k.r-6&&!(g.k.r-g.k.b>50&&g.k.l>.55&&b.getAttribute('aria-pressed')!=='true'))continue;popBare(b);b.classList.add('pop-btn')}
 // of a row of tabs only the open one is gold
 for(const b of B.querySelectorAll('.pop-btn')){const t=[...b.parentElement.children].filter(x=>x.tagName==='BUTTON');b.classList.toggle('pop-off',t.length>1&&!on(b)&&t.some(on))}}
let popObs=null;function popWatch(){if(popObs||typeof MutationObserver==='undefined')return;const m=document.querySelector?.('#modal'),B=m?.querySelector?.('#modalBody');if(!B)return;let t=0;
 popObs=new MutationObserver(()=>{popHead(m);if(!t&&m.open)t=requestAnimationFrame(()=>{t=0;popRows(m)})});popObs.observe(B,{childList:true,subtree:true})}
if(typeof document!=='undefined'&&document.querySelector)popWatch();
