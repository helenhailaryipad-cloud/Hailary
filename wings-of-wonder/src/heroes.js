'use strict';
// Heroes: title screen, character select and up to three characters (user 2026-11-29, photos of the reference: a title
// with Start, a class list with a big figure, a name with a dice, Start; later a list of up to three characters with
// name and level, the chosen one shown big, "Start game"). Every character is its own full save: the active one lives
// in `wow-save-v1` as before (old saves load unchanged as character 1); the others wait in `wow-save-v1-s<i>`. The
// roster (`wow-roster-v1`) keeps a short summary and a picture of each. In the chat preview each slot also has its own
// database document (`save`, `save-s1`, `save-s2`) and the roster one (`roster`). Rules first, UI below HEROES_UI.
const Heroes = {
  max: 3,
  rosterKey: (globalThis.WOW_NS || '') + 'wow-roster-v1',
  slotKey(i) { return (globalThis.WOW_NS || '') + 'wow-save-v1-s' + i; },
  docName(i) { return i ? 'save-s' + i : 'save'; },
  // Hero classes. Only the Archer (Reina's look and bow fights) is built; more come with their own art.
  classes: [
    { id: 'archer', name: 'Skyarcher', weapon: 'Bow', sex: 'f', icon: '🏹', fig: 'title-archer', text: 'Swift arrows from afar, a winged bow and a loyal pet team.' },
    { id: 'saber', name: 'Stormblade', weapon: 'Greatsword', sex: 'm', icon: '⚔', fig: 'male-look-ranger', face: 'male-face-ranger', text: 'A mighty swordsman: a huge blade, heavy blows up close.' },
    { id: 'caster', name: 'Starweaver', weapon: 'Staff', sex: 'f', icon: '✦', fig: 'mage-look-twilight', face: 'mage-face-twilight', text: 'A sorceress: bolts of starlight from afar, spells that burst on the foe.' },
    { id: 'assassin', name: 'Shadewing', weapon: 'Twin Daggers', sex: 'm', icon: '🗡', fig: 'rogue-look-shade', face: 'rogue-face-shade', text: 'A shadow blade: twin daggers and lightning-fast strikes.' },
    { id: 'paladin', name: 'Sunwarden', weapon: 'Hammer & Shield', sex: 'm', icon: '🛡', fig: 'pal-look-dawn', face: 'pal-face-dawn', text: 'A holy guardian: a great hammer, a sun shield and blows that shake the ground.' },
    { id: 'summoner', name: 'Spiritsong', weapon: 'Spellbook', sex: 'f', icon: '📖', fig: 'summ-look-grove', face: 'summ-face-grove', text: 'A spirit caller: beasts of light leap from her book at the foe.' }
  ],
  menNames: ['Arden', 'Kaelen', 'Thorne', 'Rowan', 'Darian', 'Corwin', 'Galen', 'Lorcan', 'Evander', 'Caspian', 'Aldric', 'Bram'],
  cls(id) { return this.classes.find(c => c.id === id) || this.classes[0]; },
  names: ['Lyra', 'Seraphine', 'Elowen', 'Isolde', 'Mirabel', 'Calla', 'Nimue', 'Sylva', 'Aveline', 'Maelis', 'Juno', 'Niamh', 'Wren', 'Ilsa', 'Aurelia', 'Liora'],
  // Hero names: letters (any case, any alphabet), digits, spaces, dots, commas, hyphens. No $, symbols or rude words.
  cleanName(n) { return Array.from(String(n || '').replace(/[^\p{L}\p{M}\p{N} .,_-]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 14).join('').trim(); },
  rudeName(n) { return typeof Profanity !== 'undefined' && Profanity.bad(n); },
  summary(s) {
    let power = 0; try { power = WonderGear.stats(s).power; } catch { }
    return { name: s.name || 'REINA', cls: s.hero?.cls || 'archer', lv: WonderProgress.level(s.xp || 0), power, updated: s.updated || 0, ...(s.hero?.look ? { look: s.hero.look } : {}) };
  },
  validRoster(r) {
    return !!r && typeof r === 'object' && Number.isInteger(r.active) && r.active >= 0 && r.active < this.max && Array.isArray(r.slots) && r.slots.length === this.max
      && r.slots.every(x => x === null || (x && typeof x.name === 'string' && typeof x.cls === 'string' && Number.isInteger(x.lv)));
  },
  validHero(h) {
    if (h === undefined) return true;
    if (!h || typeof h !== 'object' || !this.classes.some(c => c.id === h.cls)) return false;
    const ids = new Set((HERO_ART[h.cls]?.looks || []).map(l => l.id));
    return (h.look === undefined || ids.has(h.look)) && (h.owned === undefined || (Array.isArray(h.owned) && h.owned.length <= ids.size && h.owned.every(i => ids.has(i))));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Heroes = Heroes;

// HEROES_UI ---------------------------------------------------------------------------------------------------------
let heroPick = null, heroNewClass = 'archer', heroNewName = '', heroDb = null;
function heroRoster() {
  let r = null; try { r = JSON.parse(localStorage.getItem(Heroes.rosterKey) || 'null'); } catch { }
  if (!Heroes.validRoster(r)) r = { active: 0, slots: [Heroes.summary(S), null, null] };
  r.slots[r.active] = { ...(r.slots[r.active] || {}), ...Heroes.summary(S) };
  if (typeof Pact !== 'undefined') Pact.heroN = r.slots.filter(Boolean).length;
  return r;
}
function heroCountSync() { try { const r = JSON.parse(localStorage.getItem(Heroes.rosterKey) || 'null'); if (typeof Pact !== 'undefined') Pact.heroN = Heroes.validRoster(r) ? r.slots.filter(Boolean).length : 1; } catch { } }
heroCountSync();
function heroRosterSave(r) { if (typeof Pact !== 'undefined' && Heroes.validRoster(r)) Pact.heroN = r.slots.filter(Boolean).length; try { localStorage.setItem(Heroes.rosterKey, JSON.stringify(r)); } catch { } if (heroDb) heroDb.db.doc('data/users/' + heroDb.id + '/roster').set({ json: JSON.stringify(r) }).catch(() => { }); }
// A picture of the active character's worn look, kept for the select screen while another character plays.
function heroSnapshot() {
  if (heroSaber()) return '';   // the Saber shows his painted look
  try {
    const img = registeredCombatBitmap(); if (!img || !(img.naturalWidth || img.width)) return '';
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 640 / h), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', .86);
  } catch { return ''; }
}
function heroFace(slot, i, r) { if (Heroes.cls(slot?.cls).face) return artPath(slot?.look && HERO_ART[slot.cls] ? HERO_ART[slot.cls].art + '-face-' + slot.look : Heroes.cls(slot.cls).face); return i === r.active && typeof reinaFaceUrl === 'function' && reinaFaceUrl() ? reinaFaceUrl() : slot?.face || artPath('reina-avatar'); }
function heroFaceShot() { try { return typeof reinaFaceUrl === 'function' ? reinaFaceUrl() || '' : ''; } catch { return ''; } }
// Switch the playing character: park the current one in its slot, bring the other one in.
async function heroSwitch(i) {
  if (typeof bgfSettle === 'function' && S.hb) { bgfSettle(); bgfDone = null; }   // her guardian fight is hers: paid before the other hero comes
  const r = heroRoster(); if (i === r.active || !r.slots[i]) return true;
  save();
  const cur = r.active, json = JSON.stringify(S);
  try { localStorage.setItem(Heroes.slotKey(cur), json); } catch { toast('Device storage is full.'); return false; }
  r.slots[cur] = { ...r.slots[cur], ...Heroes.summary(S), pic: heroSnapshot() || r.slots[cur].pic || '', face: heroFaceShot() || r.slots[cur].face || '' };
  let next = null; try { next = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); } catch { }
  if (typeof Online !== 'undefined' && Online.on && Online.sess) { try { const o = await onlineSwitchTo(i); if (o?.json) next = JSON.parse(o.json); } catch { toast('The server cannot be reached. Try again in a moment.'); return false; } }
  if (heroDb) { try { const snap = await heroDb.db.doc('data/users/' + heroDb.id + '/' + Heroes.docName(i)).get(); if (snap.exists) { const d = JSON.parse(snap.data().json); const dr = repairSave(d); if (dr && (!next || (dr.updated || 0) > (next.updated || 0))) next = dr; } } catch { } }
  next = repairSave(next); if (!next) { toast('That character could not be loaded.'); return false; }
  S = normalizeAdventure(next); r.active = i; r.slots[i] = { ...r.slots[i], ...Heroes.summary(S) };
  if (typeof onlineRules === 'function' && Online.on) onlineRules();
  heroRosterSave(r); heroDbBind(); if (typeof pcSyncEnd === 'function') pcSyncEnd(); save();
  return true;
}
function heroDbBind() { if (!heroDb) return; dbSaveRef = heroDb.db.doc('data/users/' + heroDb.id + '/' + Heroes.docName(heroRoster().active)); dbSaveLast = ''; }
function heroCreate(slot, cls, name, force) {
  const r = heroRoster(); if (r.slots[slot] && !force) return false;
  save();
  try { localStorage.setItem(Heroes.slotKey(r.active), JSON.stringify(S)); } catch { }
  r.slots[r.active] = { ...r.slots[r.active], ...Heroes.summary(S), pic: heroSnapshot() || r.slots[r.active].pic || '', face: heroFaceShot() || r.slots[r.active].face || '' };
  S = retireLeaflightBow(defaults()); S.name = Heroes.cleanName(name) || Heroes.names[0]; S.hero = { cls }; S.updated = Date.now();
  r.active = slot; r.slots[slot] = Heroes.summary(S); heroRosterSave(r); heroDbBind(); save();
  return true;
}
// A name in normal case: the default all-caps REINA reads "Reina" on the start screens.
function heroNice(n) { return n || 'Reina'; }
// Title screen.
function showTitle() {
  // Only the big Start on the title (2026-12-21, user: "one beautiful Start, no hero here; then a loading bar; heroes on the next page").
  if (!termsOk()) { $('#main').innerHTML = `<section class="ht-room login terms"><img class="ht-bg" src="${artPath('title-bg')}" alt=""><img class="ht-logo" src="assets/generated/logo-v2.webp" alt="Wings of Wonder">${termsCard()}</section>`; return; }
  const lg = !accountNow();
  $('#main').innerHTML = `<section class="ht-room${lg ? ' login' : ''}"><img class="ht-bg" src="${artPath('title-bg')}" alt=""><img class="ht-logo" src="assets/generated/logo-v2.webp" alt="Wings of Wonder">
    ${lg ? accountCard() : ''}
    <div class="ht-bottom" id="htGo"><button class="ht-start" onclick="titleStart()">${denPlain}Start</button></div>
    <div class="ht-side"><button onclick="titleNotice()">${denPlain}<img src="${artPath('drawer-notice')}" alt=""><span>Notice</span></button><button onclick="heroPick=null;heroesBack='title';go('heroes')">${denPlain}<img src="${artPath('drawer-heroswap')}" alt=""><span>Heroes</span></button><button onclick="titleRepair()">${denPlain}<img src="${artPath('drawer-repair')}" alt=""><span>Repair</span></button></div>
    ${(() => { const o = titleServerNow(); return `<button class="ht-server" onclick="titleServer()">${denPlain}<i></i>${esc(titleServerName(o.srv))} <em>${titleServerNew(o.srv) ? '(New)' : '(Smooth)'}</em><b>⇆</b></button>`; })()}
    <div class="ht-load" id="htLoad" hidden><div class="ht-bar"><i id="htFill"></i></div><b id="htPct">Loading · 0%</b><small id="htTip"></small></div></section>`;
}
// Rules and privacy at the first start (2026-12-23, user: "at the very start a policy: rules, be polite, protected data; look how it is done").
// Like the big games: one short card before sign-in (four lines + Accept) with links to the three pages; accepted once per device
// (localStorage `wow-terms` = version), a new version asks again. Online accounts send the version they accepted (server keeps it).
// Settings -> Basic -> "Rules & privacy" opens the pages again. Texts are a plain-language draft for the closed test.
const TERMS_VER = 1, TERMS_KEY = 'wow-terms', TERMS_DATE = '23 December 2026';
function termsOk() { if (typeof window !== 'undefined' && window.WOW_NO_GATE) return true; try { return Number(localStorage.getItem(TERMS_KEY)) >= TERMS_VER; } catch { return true; } }
function termsAccept() { try { localStorage.setItem(TERMS_KEY, String(TERMS_VER)); } catch { } showTitle(); }
const TERMS_ROWS = [['drawer-pact', 'Be kind', 'Friendly words only. No insults, bullying or rude words.'], ['drawer-guide', 'Play fair', 'No cheats, bots, or selling and sharing accounts.'],
  ['drawer-notice', 'Stay safe', 'Never share passwords, phone numbers or addresses. Under 13? Play with a parent.'], ['drawer-heroswap', 'Your data', 'We keep your heroes and chat only to run the game. We never sell it.']];
function termsCard() {
  return `<div class="ht-login trm-card"><b class="ht-lt">Welcome, adventurer!</b>
    <div class="trm-rows">${TERMS_ROWS.map(([a, h, t]) => `<div class="trm-row"><img src="${artPath(a)}" alt=""><p><b>${h}</b>${t}</p></div>`).join('')}</div>
    <div class="trm-links"><button onclick="termsPage('rules')">${denPlain}Community rules</button><button onclick="termsPage('terms')">${denPlain}Terms of Use</button><button onclick="termsPage('privacy')">${denPlain}Privacy</button></div>
    <small class="trm-note">By tapping Accept you agree to the Terms of Use and the Privacy Policy.</small>
    <button class="trm-ok" onclick="termsAccept()">${denPlain}Accept</button></div>`;
}
const TERMS_PAGES = {
  rules: ['Community rules', [['Be kind', 'Friendly words only. No insults, bullying, threats or hate.'], ['No rude words', 'The filter stops them. Trying again and again pauses your chat.'],
    ['Stay safe', 'Never share passwords, phone numbers, addresses or photos. The team never asks for your password.'], ['Play fair', 'No cheats, bots, using bugs on purpose, selling or sharing accounts.'],
    ['Reports', 'Tap ⋯ on a message to report it. A person checks every report before any warning.'], ['Warnings', 'Chat closes for 1 day, 3 days, a week, then for good. You can still read it.'],
    ['False reports', 'Reporting someone who did nothing wrong, again and again, breaks the rules too.']]],
  terms: ['Terms of Use', [['The game', 'Wings of Wonder is a free game in a closed test. Things may change or reset while we test.'], ['Your account', 'Keep your password secret. One person per account.'],
    ['Game items', 'Gold, Moon Pearls, prisms and items are game content, not money. They cannot be sold or traded for real money.'], ['Purchases', 'Real payments are not connected in this test.'],
    ['Behaviour', 'Follow the Community rules. Chat can be paused and accounts closed for breaking them.'], ['Age', 'Players under 13 play with a parent\'s permission.'],
    ['Changes', 'When these terms change, the game shows the new version first.']]],
  privacy: ['Privacy Policy', [['What we keep', 'Account name, password (stored scrambled, nobody can read it), your heroes and saves, chat lines, reports and play time.'],
    ['Why', 'To run the game, keep your progress safe, show rankings and keep the chat safe.'], ['What we never do', 'No selling of data, no ad tracking, no contacts, photos or location.'],
    ['As a guest', 'Everything stays in this browser on this device.'], ['Your choice', 'Ask the team to delete your account and data at any time.'],
    ['Children', 'We keep only what the game needs. A parent can ask what is stored.']]]
};
function termsPage(k) { const [t, rows] = TERMS_PAGES[k] || TERMS_PAGES.rules;
  popup(`<h2>${t}</h2><div class="trm-page">${rows.map(([h, x]) => `<p><b>${h}</b>${x}</p>`).join('')}</div><small class="trm-date">Closed test version · ${TERMS_DATE}</small>
    <div class="trm-tabs">${Object.entries(TERMS_PAGES).filter(([q]) => q !== k).map(([q, [n]]) => `<button onclick="termsPage('${q}')">${denPlain}${n}</button>`).join('')}</div>`); }
// Account sign-in at game entry (2026-12-21, user photo of the reference's login: Guest / Apple / Facebook / Account login;
// "accounts are switched when you enter the game"). Without a game server only the guest account works: the heroes stay in this browser.
// Apple, Google and Facebook are shown with "Soon" and start working once the server is connected. Stored per device in localStorage
// `wow-account` {k: 'guest', at}; Settings -> Basic -> Account switches it (the title shows this card again).
const ACCOUNT_KEY = 'wow-account';
const ACCOUNT_SVG = {
  apple: '<svg viewBox="0 0 24 24"><path fill="#1d1d1f" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8s2.2-1.3 3-2.5c1-1.4 1.3-2.7 1.4-2.8-.1 0-2.4-.9-2.4-4.2zM13.9 5c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>',
  google: '<svg viewBox="0 0 24 24"><path fill="#4285f4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9c-.3 1.4-1 2.5-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34a853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8C3.9 20.6 7.7 23 12 23z"/><path fill="#fbbc05" d="M5.8 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V7H2.1C1.4 8.5 1 10.2 1 12s.4 3.5 1.1 5l3.7-2.8z"/><path fill="#ea4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.5 2.1 15 1 12 1 7.7 1 3.9 3.4 2.1 7l3.7 2.8c.9-2.6 3.3-4.4 6.2-4.4z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1877f2"/><path fill="#fff" d="M13.4 21v-6.9h2.3l.4-2.7h-2.7V9.7c0-.8.2-1.3 1.3-1.3h1.4V6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2H8.2v2.7h2.3V21h2.9z"/></svg>'
};
function accountNow() { if (typeof Online !== 'undefined' && Online.on) return Online.sess ? { k: Online.sess.acct.name } : null; if (typeof window !== 'undefined' && window.WOW_NO_GATE) return { k: 'guest' }; try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null'); } catch { return null; } }
function accountCard() {
  if (typeof Online !== 'undefined' && Online.on) return onlineLoginCard();
  const soon = (k, t) => `<button class="ht-acc soon" onclick="accountSoon('${t}')">${denPlain}<i>${ACCOUNT_SVG[k]}</i><span>${t}</span><em>Soon</em></button>`;
  return `<div class="ht-login" id="htLogin"><b class="ht-lt">Sign in</b>
    <button class="ht-acc guest" onclick="accountGuest()">${denPlain}<i><img src="${artPath('drawer-heroswap')}" alt=""></i><span>Play as guest</span></button>
    ${soon('apple', 'Apple')}${soon('google', 'Google')}${soon('facebook', 'Facebook')}
    <small class="ht-lnote" id="htLnote">As a guest your heroes stay on this device.</small></div>`;
}
function accountGuest() { try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ k: 'guest', at: Date.now() })); } catch { } showTitle(); }
function accountSoon(t) { const n = document.getElementById('htLnote'); if (n) { n.textContent = `Sign in with ${t} comes with the game server. Play as guest for now.`; n.classList.add('hot'); } }
function accountSwitch() { if (typeof Online !== 'undefined' && Online.on) { onlineSignOut(); return; } try { localStorage.removeItem(ACCOUNT_KEY); } catch { } try { document.querySelector('#modal')?.close(); } catch { } try { save(); } catch { } go('title'); }
function accountLabel() { if (typeof Online !== 'undefined' && Online.on) return onlineLabel(); const a = accountNow(); return !a ? 'Not signed in' : a.k === 'guest' ? 'Guest (this device)' : a.k; }
// Title side icons like the big games (2026-12-21, user photos of the reference's start: Notice / Switch accounts / Quick Repair at the right,
// the server above Start). Each hero opens its own server (WonderProgress.server), named from its opening time.
function titleServerName(srv) { const t = srv || (S && S.srv) || Date.now(); return 'Sky Isle S-' + (101 + Math.floor(t / 36e5) % 899); }
function titleServerNew(srv) { try { return WonderProgress.server(srv ? { ...S, srv } : S).day < 7; } catch { return true; } }
// Server choice on the title (2026-12-21, user: "the first page: there you choose the server, then the hero"): every hero opened its own server,
// so the list is the servers of the heroes on this device; choosing one makes its hero the one Start opens; "New server" creates a new hero there.
let htSrvPick = null;
function titleServers() { const r = heroRoster(), out = [];
  r.slots.forEach((x, i) => { if (!x) return; let srv = 0; if (i === r.active) srv = S.srv || 0; else { try { srv = (JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null') || {}).srv || 0; } catch { } }
    out.push({ i, x, srv }); }); return out; }
function titleServerNow() { const L = titleServers(), r = heroRoster(), i = htSrvPick ?? r.active; return L.find(o => o.i === i) || L[0] || { i: r.active, srv: S.srv }; }
function titleServer() { const L = titleServers(), cur = titleServerNow(), r = heroRoster(), free = r.slots.some(x => !x);
  popup(`<h2>Choose a server</h2><div class="ht-srvs">${L.map(o => `<button class="ht-srv${o.i === cur.i ? ' on' : ''}" onclick="htSrvPick=${o.i};modal();showTitle()">${denPlain}<i class="${titleServerNew(o.srv) ? 'new' : ''}"></i><span><b>${esc(titleServerName(o.srv))}</b><small>${titleServerNew(o.srv) ? 'New' : 'Smooth'} · ${esc(heroNice(o.x.name))} Lv.${fmt(o.x.lv || 1)}</small></span><img src="${heroFace(o.x, o.i, r)}" alt=""></button>`).join('')}
    ${free ? `<button class="ht-srv add" onclick="modal();heroNewName='';heroNewClass='archer';go('heroNew')">${denPlain}<i class="new"></i><span><b>New server</b><small>Start a new hero on a fresh server</small></span></button>` : ''}</div><p class="ht-srvnote">Server time is UTC. Each server has its own rankings and adventurers.</p>`); }
const TITLE_NEWS = [['Schedule', 'Every event by server time: tap the clock at the top of the home screen.'], ['Starwing Dash', 'Fly between the crystals: Classic, Three hearts, Kid mode and Play together.'],
  ['Limited Editions', 'One of a kind wings, mounts and elves for each server.'], ['Sky Rally', 'A shared server boss three times a day.'], ['Holiday Shop', 'Winter, Lunar New Year, Carnival and Valentine costumes.']];
function titleNotice() { popup(`<h2>Notice</h2><ul class="ht-news">${TITLE_NEWS.map(([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span></li>`).join('')}</ul>`); }
function titleRepair() { popup(`<h2>Quick Repair</h2><p>Reloads the game and fetches every picture again. Your progress is saved first.</p><p><button class="ht-fix" onclick="try{save()}catch{};location.reload()">${denPlain}Repair now</button></p>`); }
// Loading after Start: the pictures the next screens need are fetched and decoded while the bar fills (at least TITLE_LOAD_MIN, at most TITLE_LOAD_MAX).
const TITLE_LOAD_MIN = 1400, TITLE_LOAD_MAX = 7000;
const TITLE_TIPS = ['Tip: the Daily line on the home screen always shows your next step.', 'Tip: the clock at the top opens the Schedule by server time.', 'Tip: pets fight beside you in every dungeon.', 'Tip: Star Rites change every 3.5 days.', 'Tip: Garden crops grow while you are away.'];
function titleStart() {
  const go1 = document.getElementById('htGo'), box = document.getElementById('htLoad'); if (!box || !box.hidden) return;
  if (go1) go1.classList.add('gone'); document.querySelector('.ht-server')?.classList.add('gone'); box.hidden = false;
  const tip = document.getElementById('htTip'); if (tip) tip.textContent = TITLE_TIPS[Math.floor(Date.now() / 6e4) % TITLE_TIPS.length];
  const ids = ['title-select', 'hud-profile', 'ui-pearl', 'ui-prism', 'left-rites', 'left-elite', 'drawer-schedule', 'scene-dungeons', 'cloud-war-citadel', 'gather-icon'];
  const urls = ids.map(id => artPath(id));
  try { const p = typeof placeNow === 'function' ? placeNow() : null; if (p) urls.push(String(p.art).startsWith('assets/') ? p.art : artPath(p.art)); } catch { }
  try { urls.push(reinaWorldLookPath()); } catch { }
  try { WonderGear.petTeam(S).slice(0, 3).filter(Boolean).forEach(id => urls.push(artPath(petArtId(id)))); } catch { }
  const t0 = Date.now(); let done = 0; const total = urls.length;
  const show = () => { const f = Math.min(done / total, (Date.now() - t0) / TITLE_LOAD_MIN), pct = Math.round(Math.min(1, f) * 100), el = document.getElementById('htFill'), tx = document.getElementById('htPct');
    if (el) el.style.width = pct + '%'; if (tx) tx.textContent = 'Loading · ' + pct + '%'; return pct; };
  urls.forEach(u => { if (!u || String(u).startsWith('#')) { done++; return; } const im = new Image(); im.onload = im.onerror = () => { done++; }; im.src = u; });
  const tick = () => { if (screen !== 'title') return; const pct = show(); if ((pct >= 100 || Date.now() - t0 > TITLE_LOAD_MAX) && (typeof Online === 'undefined' || !Online.on || Online.ready || Date.now() - t0 > 15000)) { show(); setTimeout(() => { if (screen === 'title') { heroPick = htSrvPick; heroesBack = 'title'; go(typeof Online !== 'undefined' && Online.fresh ? 'heroNew' : 'heroes'); } }, 250); return; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
// Character select: up to three heroes on the left, the chosen one large, Start game.
function showHeroes() {
  // Three hero places on a soft cloud (2026-12-21, user: "no white frames; where is the third; the name once is enough"): filled places show face, name,
  // class, level and power; empty ones invite to create a hero. The figure stands alone, no second name card.
  const r = heroRoster(); if (heroPick === null || (!r.slots[heroPick] && heroPick !== -1)) heroPick = r.active;
  const list = r.slots.map((x, i) => { if (!x) return `<button class="hs2-slot empty" onclick="heroNewName='';heroNewClass='archer';go('heroNew')">${denPlain}<span class="hs2-face"><i>+</i></span><span class="hs2-t"><b>New hero</b><small>Empty place</small></span></button>`;
    const c = Heroes.classes.find(k => k.id === x.cls) || Heroes.classes[0];
    return `<button class="hs2-slot ${i === heroPick ? 'on' : ''}" onclick="heroPick=${i};showHeroes()">${denPlain}<span class="hs2-face"><img src="${heroFace(x, i, r)}" alt=""></span><span class="hs2-t"><b>${esc(heroNice(x.name))}</b><small>${esc(c.name)} · Lv.${fmt(x.lv || 1)}</small><em>⚔ ${fmt(x.power || 0)}</em></span></button>`; }).join('');
  const x = r.slots[heroPick], cls = Heroes.classes.find(c => c.id === x?.cls) || Heroes.classes[0];
  const fig = cls.id !== 'archer' ? `<img class="hs-fig" src="${artPath(x?.look && HERO_ART[cls.id] ? HERO_ART[cls.id].art + '-look-' + x.look : cls.fig)}" alt="">` : heroPick === r.active ? `<img class="hs-fig live" src="${reinaWorldLookPath()}" alt="">` : x?.pic ? `<img class="hs-fig" src="${x.pic}" alt="">` : `<img class="hs-fig" src="${artPath('title-archer')}" alt="">`;
  $('#main').innerHTML = `<section class="hs-room hsel"><img class="hs-bg" src="${artPath('title-select')}" alt="">
    <div class="hs2-list">${list}</div>
    <div class="hs-stage">${fig}</div>
    <div class="hs-bar"><button class="hs-back" data-back aria-label="Back to the title" onclick="go(heroesBack||'title');heroesBack=''">‹</button><button class="hs-go" onclick="heroStart()">${denPlain}Play</button></div></section>`;
  // The playing hero's face is cut from the worn look once it is ready (the old blond avatar showed until then): swap it in.
  const faceFix = (n) => { if (screen !== 'heroes') return; const f = heroFaceShot(), rr = heroRoster(), im = document.querySelectorAll('.hs2-slot')[rr.active]?.querySelector('img'); if (f && im) im.src = f; else if (n > 0) setTimeout(() => faceFix(n - 1), 300); };
  setTimeout(() => faceFix(12), 100);
  // Keep a picture of the playing hero for when another one is chosen.
  setTimeout(() => { if (screen !== 'heroes') return; const p = heroSnapshot(), f = heroFaceShot(), rr = heroRoster(); if (p || f) { rr.slots[rr.active] = { ...rr.slots[rr.active], pic: p || rr.slots[rr.active].pic || '', face: f || rr.slots[rr.active].face || '' }; heroRosterSave(rr); } }, 1500);
}
async function heroStart() {
  const r = heroRoster();
  if (heroPick !== r.active && !(await heroSwitch(heroPick))) return;
  go('home');
  if (typeof loginPopsStart === 'function') loginPopsStart();
}
// New hero: class column, the class figure, name with a dice, Create.
function showHeroNew() {
  const r = heroRoster(), fresh = typeof Online !== 'undefined' && Online.fresh, slot = fresh ? 0 : r.slots.findIndex(x => !x);
  if (slot < 0) { go('heroes'); return; }
  if (!heroNewName) heroNewName = heroDice(true);
  const cls = Heroes.classes.find(c => c.id === heroNewClass) || Heroes.classes[0];
  $('#main').innerHTML = `<section class="hs-room hn"><img class="hs-bg" src="${artPath('title-select')}" alt="">
    <div class="hn-classes">${Heroes.classes.map(c => `<button class="hn-cls ${c.id === cls.id ? 'on' : ''}" onclick="heroNewClass='${c.id}';heroNewName='';showHeroNew()">${denPlain}<i>${c.icon}</i><small>${c.name}</small></button>`).join('')}</div>
    <div class="hs-stage"><img class="hs-fig" src="${artPath(cls.fig)}" alt=""><div class="hs-info"><b>${cls.name}</b><small>${cls.weapon} · ${esc(cls.text)}</small><small class="hn-stay">The class stays for good.</small></div></div>
    <div class="hn-name"><img class="hn-plate" src="${artPath('hud-nameplate-n')}" alt=""><input id="heroName" maxlength="14" value="${esc(heroNewName)}" oninput="heroNewName=this.value" aria-label="Hero name"><button class="hn-dice" onclick="heroNewName=heroDice();showHeroNew()" aria-label="Random name">${denPlain}🎲</button></div>
    <div class="hs-bar"><button class="hs-back" data-back aria-label="Back to the heroes" onclick="go('heroes')">‹</button><button class="hs-go" onclick="heroCreateGo()">${denPlain}Start</button></div></section>`;
}
function heroDice(first) { const n = Heroes.cls(heroNewClass).sex === 'm' ? Heroes.menNames : Heroes.names, i = first ? (heroRoster().slots.filter(Boolean).length * 5) % n.length : Math.floor(Math.random() * n.length); return n[i]; }
async function heroCreateGo() {
  const raw = $('#heroName')?.value || heroNewName, name = Heroes.cleanName(raw);
  if (!name) return toast('Give your hero a name');
  if (Heroes.rudeName(raw) || Heroes.rudeName(name)) return toast('This name is not allowed. Choose another one.');
  const r = heroRoster(), fresh = typeof Online !== 'undefined' && Online.fresh, slot = fresh ? 0 : r.slots.findIndex(x => !x); if (slot < 0) return;
  const online = typeof Online !== 'undefined' && Online.on && Online.sess;
  if (online && !fresh) { save(); await onlineSettle(); onlineDetach(); }
  if (fresh) { Online.fresh = false; onlineDetach(); }
  if (!heroCreate(slot, heroNewClass, name, fresh)) return;
  if (online) { try { await onlineOpen(slot); } catch { toast('The server cannot be reached: the hero is kept here and saved when the connection is back.'); } }
  heroPick = slot; go('home');
}
// Called by initDbSave once the artifact database is there: bind the active slot's document and recover the roster.
async function heroDbInit(db, id) {
  heroDb = { db, id };
  try {
    let local = null; try { local = JSON.parse(localStorage.getItem(Heroes.rosterKey) || 'null'); } catch { }
    if (!Heroes.validRoster(local)) { const snap = await db.doc('data/users/' + id + '/roster').get(); if (snap.exists) { const r = JSON.parse(snap.data().json); if (Heroes.validRoster(r)) try { localStorage.setItem(Heroes.rosterKey, JSON.stringify(r)); } catch { } } }
    else { const snap = await db.doc('data/users/' + id + '/roster').get(), r = snap.exists ? JSON.parse(snap.data().json) : null; if (Heroes.validRoster(r)) { let n = 0; r.slots.forEach((s, i) => { if (s && !local.slots[i]) { local.slots[i] = s; n++; } }); if (n) localStorage.setItem(Heroes.rosterKey, JSON.stringify(local)); } }   // heroes made on her other device
  } catch { }
  return db.doc('data/users/' + id + '/' + Heroes.docName(heroRoster().active));
}

// The Saber's look (first slice): his painted default look and face stand in wherever the hero is shown standing.
// Painted heroes (Saber, Caster): every outfit is one full painting (outfit + hair + weapon) with its own battle frames and
// riding layer; art names are `<art>-look-<id>`, `<art>-face-<id>`, `<art>-fight-<id>`, `<art>-ride-<id>`.
// heroSaber() keeps its old name but means "a painted hero" (callers use it for "not Reina's layered wardrobe").
// asHero({cls, look}, fn): everything drawn inside fn is drawn as that hero (a rival in the arena), not as hers.
let heroAs = null; function asHero(h, fn) { const was = heroAs; heroAs = h; try { return fn(); } finally { heroAs = was; } }
function heroPainted() { if (heroAs) return HERO_ART[heroAs.cls] || null; return typeof S !== 'undefined' && typeof HERO_ART !== 'undefined' && HERO_ART[S?.hero?.cls] || null; }
function heroSaber() { return !!heroPainted(); }
function heroCaster() { return typeof S !== 'undefined' && S?.hero?.cls === 'caster'; }
function heroArt(kind, id) { const p = heroPainted() || HERO_ART.saber; return p.art + '-' + kind + '-' + (id ?? saberLook().id); }
// Words that depend on the class: the burst skill in halls / Cloud War, and the pronoun of auto battle notes.
function heroWord(key) { const c = S?.hero?.cls; return ({ burst: { saber: 'Blade', caster: 'Starfall', assassin: 'Shadowstrike', summoner: 'Spirit Call', paladin: 'Sunsmite' }, cloud: { saber: 'Sky Cleave', caster: 'Starfall Nova', assassin: 'Phantom Rush', summoner: 'Spirit Stampede', paladin: 'Dawnbreaker' }, own: { saber: 'his own', assassin: 'his own', paladin: 'his own' }, volley: { saber: 'Whirl', caster: 'Frost', assassin: 'Blades', summoner: 'Swarm', paladin: 'Smite' }, rain: { saber: 'Quake', caster: 'Meteor', assassin: 'Shadows', summoner: 'Stampede', paladin: 'Judgement' } })[key]?.[c] ?? ({ burst: 'Arrow', cloud: 'Celestial Arrow', own: 'her own', volley: 'Volley', rain: 'Rain' })[key]; }
// Saber wardrobe (user 2026-11-29: "the same number of outfits for the male hero"): each look is a full painted set
// (outfit + hairstyle + sword), with its own battle frames. The first is his starting look. Placeholder prices.
const SABER_LOOKS = [
  { id: 'ranger', name: 'Teal Wayfarer', rar: 'SR', gold: 0, sword: 'Runeblade' },
  { id: 'knight', name: 'Silver Knight', rar: 'SR', gold: 1200, sword: 'Sapphire Oathblade' },
  { id: 'jade', name: 'Jade Guardian', rar: 'SR', gold: 1200, sword: 'Verdant Greatsword' },
  { id: 'storm', name: 'Storm Lord', rar: 'SSR', gold: 2400, sword: 'Thunderclap' },
  { id: 'frost', name: 'Frost Warden', rar: 'SSR', gold: 2400, sword: 'Glacier Fang' },
  { id: 'ember', name: 'Ember Warlord', rar: 'SSR', gold: 2400, sword: 'Dragonflame' },
  { id: 'autumn', name: 'Harvest Ranger', rar: 'SR', gold: 1200, sword: 'Maplewood Blade' },
  { id: 'dune', name: 'Dune Nomad', rar: 'SR', gold: 1200, sword: 'Sandstorm Edge' },
  { id: 'tide', name: 'Tide Corsair', rar: 'SR', gold: 1200, sword: 'Breaker' },
  { id: 'thorn', name: 'Rosethorn Duelist', rar: 'SR', gold: 1200, sword: 'Briar Fang' },
  { id: 'petal', name: 'Petal Wanderer', rar: 'SR', gold: 1200, sword: 'Blossomfall' },
  { id: 'raven', name: 'Night Raven', rar: 'SSR', gold: 2400, sword: 'Duskwing' },
  { id: 'amethyst', name: 'Amethyst Arcanist', rar: 'SSR', gold: 2400, sword: 'Runeshard' },
  { id: 'star', name: 'Starlit Sentinel', rar: 'SSR', gold: 2400, sword: 'Nightsky' },
  { id: 'sun', name: 'Sunforged Paladin', rar: 'SSR', gold: 2400, sword: 'Dawnbringer' },
  { id: 'dragon', name: 'Dragonscale Champion', rar: 'SSR', gold: 2400, sword: 'Wyrmhorn' }
];
// Caster (user 2026-11-29: "yes, let's do the mage"): an elf sorceress, eight painted looks (outfit + hair + staff), her
// spells fly as orbs in the look's colour (`col`). Sources art-source/fitting-control/mage/, built like the Saber's.
const CASTER_LOOKS = [
  { id: 'twilight', name: 'Twilight Sorceress', rar: 'SR', gold: 0, sword: 'Crescent Staff', col: '#b98cff' },
  { id: 'frost', name: 'Frost Enchantress', rar: 'SR', gold: 1200, sword: 'Snowspire', col: '#8fd8ff' },
  { id: 'bloom', name: 'Bloom Druid', rar: 'SR', gold: 1200, sword: 'Bloomwood', col: '#8fe36a' },
  { id: 'tide', name: 'Tide Priestess', rar: 'SR', gold: 1200, sword: 'Pearlcrest', col: '#5fe3d4' },
  { id: 'ember', name: 'Ember Witch', rar: 'SSR', gold: 2400, sword: 'Cinderclaw', col: '#ff7a3a' },
  { id: 'sun', name: 'Sun Oracle', rar: 'SSR', gold: 2400, sword: 'Dawnstaff', col: '#ffcf4a' },
  { id: 'storm', name: 'Storm Caller', rar: 'SSR', gold: 2400, sword: 'Thunderveil', col: '#8fa8ff' },
  { id: 'cosmos', name: 'Astral Archmage', rar: 'SSR', gold: 2400, sword: 'Orrery', col: '#c78cff' }
];
// Assassin (user 2026-11-29): a lean elf with twin daggers, eight painted looks; fast strikes that throw spinning blades
// in the look's colour (`drawDaggerBolt`). Sources art-source/fitting-control/rogue/.
const ROGUE_LOOKS = [
  { id: 'shade', name: 'Night Shade', rar: 'SR', gold: 0, sword: 'Teal Fangs', col: '#4fe3c8' },
  { id: 'viper', name: 'Venom Viper', rar: 'SR', gold: 1200, sword: 'Serpent Kiss', col: '#8be04f' },
  { id: 'frost', name: 'Frostbite', rar: 'SR', gold: 1200, sword: 'Icicle Pair', col: '#9ad8ff' },
  { id: 'sand', name: 'Dune Stalker', rar: 'SR', gold: 1200, sword: 'Sunscythes', col: '#ffc25a' },
  { id: 'crimson', name: 'Crimson Fang', rar: 'SSR', gold: 2400, sword: 'Bloodember', col: '#ff4a4a' },
  { id: 'storm', name: 'Thunder Step', rar: 'SSR', gold: 2400, sword: 'Stormfangs', col: '#8fb8ff' },
  { id: 'lunar', name: 'Moon Dancer', rar: 'SSR', gold: 2400, sword: 'Crescent Pair', col: '#e8e4ff' },
  { id: 'phantom', name: 'Phantom Veil', rar: 'SSR', gold: 2400, sword: 'Ghostfire', col: '#b36bff' }
];
// Summoner (user 2026-11-29: a fifth class, "Summoner"): an elf girl with a spellbook; every look has its own spirit
// companion, and her blows are glowing spirit beasts that leap from the book (`drawSpiritBolt`). Art prefix `summ`.
const SUMMON_LOOKS = [
  { id: 'grove', name: 'Grove Caller', rar: 'SR', gold: 0, sword: 'Spirit Fox', col: '#7ff0c8' },
  { id: 'owl', name: 'Moonfeather', rar: 'SR', gold: 1200, sword: 'Spirit Owl', col: '#b8c8ff' },
  { id: 'koi', name: 'Tidesong', rar: 'SR', gold: 1200, sword: 'Spirit Koi', col: '#ff9fb8' },
  { id: 'wolf', name: 'Frostfang Caller', rar: 'SR', gold: 1200, sword: 'Spirit Wolf', col: '#9fe0ff' },
  { id: 'phoenix', name: 'Ember Phoenix', rar: 'SSR', gold: 2400, sword: 'Spirit Phoenix', col: '#ff8a3a' },
  { id: 'dragon', name: 'Jade Dragon', rar: 'SSR', gold: 2400, sword: 'Spirit Dragonling', col: '#6ee08a' },
  { id: 'bloom', name: 'Blossom Fawn', rar: 'SSR', gold: 2400, sword: 'Spirit Fawn', col: '#ffb0d8' },
  { id: 'star', name: 'Starlight Cat', rar: 'SSR', gold: 2400, sword: 'Spirit Starcat', col: '#c8a0ff' }
];
// Paladin (user 2026-11-29: a sixth class, a man to balance three women and two men): an elf in heavy plate with a holy
// warhammer and a shield; eight painted looks; his blows send golden shockwaves along the ground (`drawHammerWave`).
const PALADIN_LOOKS = [
  { id: 'dawn', name: 'Dawn Paladin', rar: 'SR', gold: 0, sword: 'Sunhammer', col: '#ffd45a' },
  { id: 'azure', name: 'Azure Vanguard', rar: 'SR', gold: 1200, sword: 'Starmaul', col: '#7fb0ff' },
  { id: 'grove', name: 'Oakheart Warden', rar: 'SR', gold: 1200, sword: 'Rootbreaker', col: '#9fe06a' },
  { id: 'frost', name: 'Frost Bulwark', rar: 'SR', gold: 1200, sword: 'Glacier Maul', col: '#a8e4ff' },
  { id: 'crimson', name: 'Lionheart', rar: 'SSR', gold: 2400, sword: 'Lion Roar', col: '#ff7048' },
  { id: 'obsidian', name: 'Eclipse Knight', rar: 'SSR', gold: 2400, sword: 'Nightfall', col: '#c07bff' },
  { id: 'storm', name: 'Thunder Templar', rar: 'SSR', gold: 2400, sword: 'Skybreaker', col: '#a0c4ff' },
  { id: 'celestial', name: 'Celestial Aegis', rar: 'SSR', gold: 2400, sword: 'Starfall Maul', col: '#ffb8a0' }
];
// Crown Set looks (2026-11-30, user: "draw them their own sets"): one painted look per Crown Set and class (outfit,
// hairstyle and weapon in the set's theme), owned with that set's Outfit, Hair or Weapon piece and never sold for gold.
// The art lives in the chat artifact's asset store (STORE in build-chat-preview.py).
const SUP_SETS = ['ember', 'frost', 'jade', 'star', 'mermaid', 'icequeen', 'love', 'skydragon'];
const SUP_COL = { ember: '#ff8a3a', frost: '#bfe6ff', jade: '#2fc0b0', star: '#a98aff', mermaid: '#3fd0d8', icequeen: '#5a8aff', love: '#ff6a9a', skydragon: '#4f8aff' };
const SUP_NAME = {
  m: { ember: 'Phoenix Emperor', frost: 'Snow King', jade: 'Peacock Jade Lord', star: 'Starlit Galaxy', mermaid: 'Pearl Tide Prince', icequeen: 'Ice King', love: 'Sweetheart Knight', skydragon: 'Celestial Dragon Emperor' },
  f: { ember: 'Phoenix Empress', frost: 'Crystal Snow Queen', jade: 'Peacock Jade', star: 'Starlit Galaxy', mermaid: 'Mermaid Princess', icequeen: 'Ice Queen', love: 'Sweetheart', skydragon: 'Celestial Dragon Empress' } };
const SUP_WORD = { ember: 'Phoenix', frost: 'Snowfrost', jade: 'Jade', star: 'Starlit', mermaid: 'Pearl', icequeen: 'Icecrown', love: 'Heart', skydragon: 'Dragonsky' };
for (const [list, sex, weapon] of [[SABER_LOOKS, 'm', 'Greatsword'], [ROGUE_LOOKS, 'm', 'Daggers'], [PALADIN_LOOKS, 'm', 'Warhammer'], [CASTER_LOOKS, 'f', 'Staff'], [SUMMON_LOOKS, 'f', 'Grimoire']])
  for (const k of SUP_SETS) list.push({ id: 'sup' + k, name: SUP_NAME[sex][k], rar: 'UR', gold: 0, sword: SUP_WORD[k] + ' ' + weapon, col: SUP_COL[k], sup: k });
// Star Pact union outfits (2026-12-15, pact.js): one Lantern Promise and one Moonlit Accord look per class (the class's
// own weapon), owned with the outfit won in a union rite or the Squirrel Hollow, never sold for gold.
const PACT_COL = { pactlantern: '#f2cf73', pactmoon: '#a9c8ff', pactpicnic: '#9fe0b8', pactcomet: '#8fa8ff' };
for (const list of [SABER_LOOKS, ROGUE_LOOKS, PALADIN_LOOKS, CASTER_LOOKS, SUMMON_LOOKS])
  for (const [id, name] of [['pactlantern', 'Lantern Promise'], ['pactmoon', 'Moonlit Accord'], ['pactpicnic', 'Blossom Picnic'], ['pactcomet', 'Twin Comet']]) list.push({ id, name, rar: 'SR', gold: 0, sword: list[0].sword, col: PACT_COL[id], pact: true });
// Holiday Shop costumes (2026-12-16, season.js): every class has the Snowman and the Christmas Tree costume (its own weapon),
// owned when bought in the Holiday Shop for euros, never for gold.
const SEASON_COL = { xmsnow: '#e9f3ff', xmtree: '#5fbf7a', xmpenguin: '#3a4a5a', xmelf: '#3fae5a', xmfairy: '#bfe6ff', xmangel: '#ffe4a0', hdqipao: '#e0402f', hdlion: '#f0a030', hdharlequin: '#8a5ad0', hdvenice: '#3550a0', hdcupid: '#ffb0c8', hdrose: '#e23c5a', jnicelan: '#9fd8f0', jnaurora: '#8a7ae0' };
for (const list of [SABER_LOOKS, ROGUE_LOOKS, PALADIN_LOOKS, CASTER_LOOKS, SUMMON_LOOKS])
  for (const [id, name] of [['xmsnow', 'Snowman Costume'], ['xmtree', 'Christmas Tree Costume'], ['xmpenguin', 'Penguin Costume'], ['xmelf', 'Christmas Elf Costume'], ['xmfairy', 'Snow Fairy Costume'], ['xmangel', 'Christmas Angel Costume'], ['hdqipao', 'Lantern Qipao Costume'], ['hdlion', 'Lion Dance Costume'], ['hdharlequin', 'Harlequin Costume'], ['hdvenice', 'Venetian Masquerade Costume'], ['hdcupid', 'Cupid Costume'], ['hdrose', 'Rose Bouquet Costume'], ['jnicelan', 'Ice Lantern Costume'], ['jnaurora', 'Aurora Skater Costume']]) list.push({ id, name, rar: 'SR', gold: 0, sword: list[0].sword, col: SEASON_COL[id], season: true });
// gowns sewn by hand (2026-12-31, sewing.js): every class has them, never sold
for (const list of [SABER_LOOKS, ROGUE_LOOKS, PALADIN_LOOKS, CASTER_LOOKS, SUMMON_LOOKS])
  for (const [id, name, rar, col] of [['sewlinen', 'Meadow Linen', 'SR', '#7f9c4a'], ['sewdawn', 'Dawn Weaver', 'SSR', '#ffc27a']]) list.push({ id, name, rar, gold: 0, sword: list[0].sword, col, sew: true });
function supLookOwned(l) { const o = S?.supreme?.own || {}; return !!l?.sup && ['outfit', 'hair', 'weapon'].some(p => (o[l.sup + ':' + p] || 0) > 0); }
function heroLooks() { return (heroPainted() || HERO_ART.saber).looks; }
function saberLook() { const L = heroLooks(); return L.find(l => l.id === (heroAs ? heroAs.look : S?.hero?.look)) || L[0]; }
function saberOwns(id) { return id === heroLooks()[0].id || (typeof Sewing !== 'undefined' && Sewing.owns(S, id)) || (typeof Pact !== 'undefined' && Pact.owns(S, id)) || (typeof Season !== 'undefined' && Season.owns(S, id)) || (S.hero?.owned || []).includes(id) || supLookOwned(heroLooks().find(l => l.id === id)); }
let saberPick = null;
let saberTab = 'looks', saberMountPick = null;
function saberFashion() {
  const cur = saberLook(), tabs = `<div class="sw-tabs">${[['looks', 'Outfits'], ['mounts', 'Mounts']].map(([k, n]) => `<button class="${saberTab === k ? 'on' : ''}" onclick="saberTab='${k}';saberFashion()">${denPlain}${n}</button>`).join('')}</div>`;
  let fig, info, cards;
  if (saberTab === 'mounts') {
    const m = mounts.find(x => x.id === saberMountPick) || chosenMount(), owned = ownsMount(m.id), riding = currentMount()?.id === m.id;
    fig = `<img class="sw-fig sw-ride" src="${saberRidePath(m.id)}" alt="">`;
    const act = riding ? `<button class="sw-btn" onclick="saberRide('')">${denPlain}Dismount</button>` : owned ? `<button class="sw-btn" onclick="saberRide('${m.id}')">${denPlain}Ride</button>` : m.season ? `<button class="sw-btn" onclick="seasonOpen('fashion')">${denPlain}✦ Holiday Shop</button>` : m.rite ? `<button class="sw-btn" onclick="go('rites')">${denPlain}✦ ${m.rite} · Star Rites</button>` : `<button class="sw-btn" onclick="saberRide('${m.id}')">${denPlain}${uiIcon('gold')} ${fmt(m.cost)} · Buy</button>`;
    info = `<b>${esc(m.name)}</b><small>${m.season ? 'SR mount · Holiday Shop' : m.rite ? m.rarity + ' mount · ' + m.rite + ' exclusive' : 'Mount · cosmetic'}</small>${act}`;
    cards = mounts.map(x => `<button class="sw-card mount ${x.id === m.id ? 'on' : ''}" onclick="saberMountPick='${x.id}';saberFashion()">${denPlain}<span class="sw-face"><img src="${artPath(x.icon)}" alt=""></span><b>${esc(x.name)}</b>${ownsMount(x.id) ? (currentMount()?.id === x.id ? '<i class="sw-tick">✓</i>' : '') : '<i class="sw-lock">🔒</i>'}</button>`).join('');
  } else {
    const pick = heroLooks().find(l => l.id === saberPick) || cur, owned = saberOwns(pick.id), worn = pick.id === cur.id;
    fig = `<img class="sw-fig" src="${artPath(heroArt('look', pick.id))}" alt="">`;
    const act = worn ? `<button class="sw-btn" disabled>${denPlain}Wearing</button>` : owned ? `<button class="sw-btn" onclick="saberWear('${pick.id}')">${denPlain}Wear</button>` : pick.pact ? `<button class="sw-btn" onclick="pactOpen('pact','fashion')">${denPlain}✦ Friendship</button>` : pick.sew ? `<button class="sw-btn" onclick="saberBuy('${pick.id}')">${denPlain}✦ Sewing</button>` : pick.season ? `<button class="sw-btn" onclick="seasonOpen('fashion')">${denPlain}✦ Holiday Shop</button>` : pick.sup ? `<button class="sw-btn" onclick="go('citySupreme')">${denPlain}✦ Crown Set</button>` : `<button class="sw-btn" onclick="saberBuy('${pick.id}')">${denPlain}${uiIcon('gold')} ${fmt(pick.gold)} · Buy</button>`;
    info = `<b>${esc(pick.name)}</b><small>${pick.sew ? pick.rar + ' · Sewn by hand · ' + esc(pick.sword) : pick.season ? 'SR · Holiday Shop costume · ' + esc(pick.sword) : pick.pact ? 'SR · Friendship outfit · ' + esc(pick.sword) : pick.sup ? 'UR · Crown Set · ' + esc(pick.sword) : pick.rar + ' · Outfit, hairstyle and ' + esc(pick.sword)}</small>${act}`;
    cards = heroLooks().map(l => `<button class="sw-card r-${l.rar.toLowerCase()} ${l.id === pick.id ? 'on' : ''}" onclick="saberPick='${l.id}';saberFashion()">${denPlain}<span class="sw-face"><img src="${artPath(heroArt('face', l.id))}" alt=""></span><b>${esc(l.name)}</b><em>${l.rar}</em>${saberOwns(l.id) ? (l.id === cur.id ? '<i class="sw-tick">✓</i>' : '') : '<i class="sw-lock">🔒</i>'}</button>`).join('');
  }
  const grid = document.querySelector('.sw-grid'), keep = grid && saberTab === grid.dataset?.tab ? grid.scrollTop || 0 : 0;
  $('#main').innerHTML = `<section class="sw-room"><div class="sw-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><span class="sw-title">Fashion</span><span class="sw-gold">${uiIcon('gold')}${fmt(S.gold || 0)}</span></div>
    <div class="sw-stage">${fig}<div class="sw-info">${info}</div></div>${tabs}
    <div class="sw-grid ${saberTab}" data-tab="${saberTab}">${cards}</div></section>`;
  const g2 = document.querySelector('.sw-grid'); if (g2) g2.scrollTop = keep;
}
function saberRide(id) {
  if (!id) { S.mountId = ''; delete S.ridingSilverTabby; save(); saberFashion(); return; }
  const m = mounts.find(x => x.id === id); if (!m) return;
  if (riteMountNote(m)) return;
  if (!ownsMount(id)) { if ((S.gold || 0) < m.cost) return toast('Not enough gold'); S.gold -= m.cost; S.mountsOwned = [...new Set([...(S.mountsOwned || []), id])]; }
  S.mountPick = id; S.mountId = id; delete S.ridingSilverTabby; save(); saberFashion(); toast('Riding ' + m.name);
}
function saberBuy(id) {
  const l = heroLooks().find(x => x.id === id); if (!l || saberOwns(id)) return;
  if (l.sup) { go('citySupreme'); return; }
  if (l.pact) { pactOpen('pact', 'fashion'); return; } if (l.sew) { sewId = l.id; sewingOpen('fashion'); return; }
  if (l.season) { seasonOpen('fashion'); return; }
  if ((S.gold || 0) < l.gold) return toast('Not enough gold');
  S.gold -= l.gold; S.hero.owned = [...new Set([...(S.hero.owned || []), id])]; S.hero.look = id; save(); saberFashion(); toast(l.name + ' is yours!');
}
// Riding (build-male-ride.py): the empty creature + the rider of the worn look, composed once and cached.
function saberRidePath(mount = 'silver-tabby') { return 'wardrobe-placeholder.svg#heroride-' + heroArt('ride') + '~' + mount; }
const saberRideCache = new Map();
function saberRideLoad(img, src) {
  const m = src.match(/#heroride-([a-z]+)-ride-([a-z]+)~([a-z-]+)$/); if (!m) return false;
  // Riders and empty mounts live in atlases of 4 x 2 cells of 1024 x 936 (RIDE_AT, written by build-male-ride.py).
  const mount = RIDE_AT.mounts?.[m[3]], rider = RIDE_AT[m[1]]?.[m[2]];
  if (!mount || !rider) return false;
  if (!saberRideCache.has(src)) saberRideCache.set(src, Promise.all([artPath('male-mounts-' + mount[0]), artPath(m[1] + '-riders-' + rider[0])].map(styleImage)).then(([a, b]) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 936; const x = c.getContext('2d');
    for (const [im, cell] of [[a, mount[1]], [b, rider[1]]]) x.drawImage(im, 1024 * (cell % 4), 936 * (cell >> 2), 1024, 936, 0, 0, 1024, 936);
    return c.toDataURL('image/webp', .92);
  }));
  saberRideCache.get(src).then(url => { if (img.src === src) img.src = url; }).catch(() => { saberRideCache.delete(src); img.alt = 'Could not load the rider'; });
  return true;
}
// His face in a round frame for canvas HUDs (the dungeon halls drew Reina's elf icon for him).
function saberHudFace(c, x, y, size) {
  const im = artBitmap(heroArt('face')); if (!im?.complete || !im.naturalWidth) return false;
  c.save(); c.beginPath(); c.arc(x, y, size / 2, 0, Math.PI * 2); c.closePath(); c.fillStyle = '#f3e6c8'; c.fill(); c.clip();
  c.drawImage(im, x - size / 2, y - size / 2, size, size); c.restore();
  c.save(); c.beginPath(); c.arc(x, y, size / 2, 0, Math.PI * 2); c.lineWidth = 2.5; c.strokeStyle = '#e8c46a'; c.stroke(); c.restore(); return true;
}
function saberWear(id) { if (!saberOwns(id)) return; S.hero.look = id; save(); saberFashion(); toast('Wearing ' + heroLooks().find(x => x.id === id).name); }

// SABER_FIGHT: the Saber in battles (user 2026-11-29: "start one by one": sword fights first). Three painted frames per
// outfit in `male-fight-<dress>` (build-male.py: rows ready / wind-up / slash, 1536 x 1024 each; meta = feet centre x,
// ground y, top y). A hit (the moment `heroShotAt` is set, when the archer would loose an arrow) plays wind-up, then the
// slash with a bright arc; between blows he holds the ready stance while fighting, outside a fight he stands as painted.
// His blows fly as a crescent of sword light instead of an arrow (`drawSwordWave`, used by drawGoldenArrow).
const SABER_FIGHT_AT = {amethyst: [0, 0], autumn: [0, 1], dragon: [1, 0], dune: [1, 1], ember: [2, 0], frost: [2, 1], jade: [3, 0], knight: [3, 1], petal: [4, 0], ranger: [4, 1], raven: [5, 0], star: [5, 1], storm: [6, 0], sun: [6, 1], thorn: [7, 0], tide: [7, 1], supember: [100, 0], supfrost: [100, 1], supicequeen: [101, 0], supjade: [101, 1], suplove: [102, 0], supmermaid: [102, 1], supskydragon: [103, 0], supstar: [103, 1], pactcomet: [200, 0], pactlantern: [200, 1], pactmoon: [201, 0], pactpicnic: [201, 1], xmangel: [300, 0], xmelf: [300, 1], xmfairy: [301, 0], xmpenguin: [301, 1], xmsnow: [302, 0], xmtree: [302, 1], hdcupid: [400, 0], hdharlequin: [400, 1], hdlion: [401, 0], hdqipao: [401, 1], hdrose: [402, 0], hdvenice: [402, 1], jnaurora: [500, 0], jnicelan: [500, 1], sewdawn: [600, 0], sewlinen: [600, 1]};
const SABER_FIGHT = {amethyst: [[602, 1007, 27], [927, 1013, 9], [435, 988, 105]], autumn: [[563, 1013, 13], [843, 1011, 7], [439, 993, 78]], dragon: [[590, 1008, 21], [929, 1009, 8], [558, 978, 93]], dune: [[544, 1012, 8], [880, 1010, 2], [511, 987, 65]], ember: [[600, 1012, 36], [951, 1015, 7], [481, 977, 115]], frost: [[564, 1015, 7], [936, 1014, 7], [470, 1013, 17]], hdcupid: [[518, 1013, 10], [904, 1018, 5], [489, 992, 71]], hdharlequin: [[524, 1013, 2], [892, 1015, 6], [496, 994, 6]], hdlion: [[514, 1009, 8], [859, 1015, 5], [481, 997, 69]], hdqipao: [[520, 1014, 9], [893, 1015, 5], [485, 994, 66]], hdrose: [[523, 1014, 8], [905, 1020, 6], [491, 994, 70]], hdvenice: [[522, 1016, 8], [891, 1018, 6], [490, 993, 67]], jade: [[627, 1014, 16], [861, 1014, 9], [524, 978, 105]], jnaurora: [[514, 1016, 9], [866, 1022, 4], [474, 999, 70]], jnicelan: [[520, 1017, 7], [903, 1017, 4], [489, 992, 68]], knight: [[568, 1013, 12], [935, 1010, 2], [528, 980, 131]], pactcomet: [[523, 1014, 10], [905, 1020, 5], [487, 992, 70]], pactlantern: [[522, 1015, 7], [879, 1016, 6], [488, 991, 67]], pactmoon: [[520, 1014, 8], [891, 1018, 6], [489, 993, 66]], pactpicnic: [[522, 1014, 8], [894, 1018, 6], [488, 992, 71]], petal: [[612, 1014, 11], [950, 1016, 6], [537, 999, 30]], ranger: [[522, 1014, 11], [906, 1018, 6], [488, 991, 72]], raven: [[549, 1016, 7], [792, 1015, 7], [542, 1010, 96]], star: [[600, 1014, 26], [965, 1013, 2], [513, 998, 51]], storm: [[596, 1014, 22], [928, 1018, 4], [547, 1001, 127]], sun: [[609, 1017, 15], [976, 1014, 8], [531, 994, 64]], supember: [[533, 1020, 8], [914, 1014, 6], [439, 993, 74]], supfrost: [[574, 1016, 7], [916, 1014, 6], [506, 986, 92]], supicequeen: [[545, 1007, 20], [843, 1010, 2], [486, 978, 120]], supjade: [[527, 1014, 14], [931, 1012, 8], [496, 997, 162]], suplove: [[559, 1012, 17], [927, 1011, 9], [447, 980, 97]], supmermaid: [[542, 1014, 12], [942, 1013, 7], [527, 986, 92]], supskydragon: [[522, 1015, 10], [905, 1020, 5], [488, 993, 69]], supstar: [[491, 1012, 12], [910, 1018, 5], [494, 976, 77]], thorn: [[556, 1014, 18], [894, 1015, 4], [527, 1007, 13]], tide: [[542, 1007, 26], [869, 1012, 8], [443, 974, 129]], xmangel: [[521, 1014, 9], [906, 1017, 6], [489, 993, 71]], xmelf: [[517, 1016, 8], [886, 1018, 7], [484, 993, 73]], xmfairy: [[522, 1015, 8], [889, 1018, 6], [489, 991, 68]], xmpenguin: [[511, 1013, 9], [888, 1019, 6], [483, 994, 69]], xmsnow: [[520, 1015, 7], [878, 1019, 5], [489, 995, 72]], xmtree: [[522, 1014, 8], [906, 1018, 6], [488, 992, 70]], sewdawn: [[520, 1013, 9], [875, 1019, 6], [490, 993, 66]], sewlinen: [[520, 1015, 6], [898, 1018, 5], [489, 993, 71]]};
const SABER_WIND = .12, SABER_SLASH = .34, SABER_HOLD = 1.6, SABER_BODY = .92, CASTER_WIND = .2, CASTER_CAST = .46;
const CASTER_FIGHT_AT = {bloom: [0, 0], cosmos: [0, 1], ember: [1, 0], frost: [1, 1], storm: [2, 0], sun: [2, 1], tide: [3, 0], twilight: [3, 1], supember: [100, 0], supfrost: [100, 1], supicequeen: [101, 0], supjade: [101, 1], suplove: [102, 0], supmermaid: [102, 1], supskydragon: [103, 0], supstar: [103, 1], pactcomet: [200, 0], pactlantern: [200, 1], pactmoon: [201, 0], pactpicnic: [201, 1], xmangel: [300, 0], xmelf: [300, 1], xmfairy: [301, 0], xmpenguin: [301, 1], xmsnow: [302, 0], xmtree: [302, 1], hdcupid: [400, 0], hdharlequin: [400, 1], hdlion: [401, 0], hdqipao: [401, 1], hdrose: [402, 0], hdvenice: [402, 1], jnaurora: [500, 0], jnicelan: [500, 1], sewdawn: [600, 0], sewlinen: [600, 1]};
const CASTER_FIGHT = {bloom: [[609, 1012, 13], [752, 1018, 8], [544, 1002, 39]], cosmos: [[712, 1017, 7], [739, 1018, 0], [604, 1001, 24]], ember: [[629, 1016, 12], [675, 1017, 0], [538, 1008, 10]], frost: [[608, 1009, 19], [769, 1011, 2], [548, 997, 25]], hdcupid: [[651, 1018, 6], [839, 1014, 3], [522, 1015, 5]], hdharlequin: [[633, 1010, 3], [831, 1013, 9], [520, 1015, 4]], hdlion: [[633, 1015, 7], [831, 1017, 1], [522, 1018, 5]], hdqipao: [[647, 1018, 6], [836, 1018, 0], [522, 1013, 6]], hdrose: [[651, 1018, 8], [839, 1017, 0], [521, 1017, 5]], hdvenice: [[648, 1018, 7], [838, 1015, 6], [524, 1016, 6]], jnaurora: [[629, 1016, 9], [827, 1018, 5], [504, 1015, 5]], jnicelan: [[649, 1017, 9], [838, 1013, 0], [524, 1014, 7]], pactcomet: [[650, 1017, 9], [842, 1016, 4], [525, 1014, 6]], pactlantern: [[649, 1017, 0], [837, 1015, 0], [525, 1014, 7]], pactmoon: [[649, 1014, 8], [841, 1014, 5], [524, 1010, 7]], pactpicnic: [[644, 1015, 9], [840, 1013, 0], [521, 1015, 6]], storm: [[660, 1018, 3], [862, 1013, 0], [559, 1015, 9]], sun: [[626, 1013, 4], [795, 1007, 7], [550, 1010, 3]], supember: [[623, 1018, 1], [713, 1015, 9], [565, 1012, 12]], supfrost: [[616, 1013, 10], [845, 1013, 0], [557, 1001, 22]], supicequeen: [[649, 1012, 2], [797, 1013, 7], [559, 1005, 18]], supjade: [[634, 1015, 17], [790, 1015, 0], [563, 1011, 12]], suplove: [[606, 1019, 11], [787, 1013, 5], [523, 1006, 23]], supmermaid: [[631, 1011, 12], [771, 1013, 0], [546, 1005, 15]], supskydragon: [[651, 1018, 4], [839, 1015, 7], [524, 1014, 6]], supstar: [[641, 1014, 13], [721, 1014, 0], [576, 1003, 30]], tide: [[631, 1008, 18], [764, 1016, 0], [530, 1003, 21]], twilight: [[650, 1017, 9], [839, 1015, 2], [525, 1016, 6]], xmangel: [[650, 1018, 7], [840, 1017, 6], [523, 1016, 4]], xmelf: [[650, 1015, 0], [836, 1012, 0], [525, 1013, 6]], xmfairy: [[649, 1017, 8], [841, 1015, 2], [526, 1014, 6]], xmpenguin: [[641, 1015, 8], [823, 1016, 3], [510, 1014, 6]], xmsnow: [[648, 1019, 9], [829, 1015, 2], [522, 1017, 5]], xmtree: [[648, 1019, 9], [826, 1017, 0], [522, 1017, 6]], sewdawn: [[646, 1022, 8], [839, 1020, 0], [524, 1014, 7]], sewlinen: [[649, 1017, 9], [834, 1018, 5], [524, 1014, 5]]};
const ROGUE_FIGHT_AT = {crimson: [0, 0], frost: [0, 1], lunar: [1, 0], phantom: [1, 1], sand: [2, 0], shade: [2, 1], storm: [3, 0], viper: [3, 1], supember: [100, 0], supfrost: [100, 1], supicequeen: [101, 0], supjade: [101, 1], suplove: [102, 0], supmermaid: [102, 1], supskydragon: [103, 0], supstar: [103, 1], pactcomet: [200, 0], pactlantern: [200, 1], pactmoon: [201, 0], pactpicnic: [201, 1], xmangel: [300, 0], xmelf: [300, 1], xmfairy: [301, 0], xmpenguin: [301, 1], xmsnow: [302, 0], xmtree: [302, 1], hdcupid: [400, 0], hdharlequin: [400, 1], hdlion: [401, 0], hdqipao: [401, 1], hdrose: [402, 0], hdvenice: [402, 1], jnaurora: [500, 0], jnicelan: [500, 1], sewdawn: [600, 0], sewlinen: [600, 1]};
const ROGUE_FIGHT = {crimson: [[725, 1016, 13], [705, 1013, 6], [550, 1016, 10]], frost: [[672, 1010, 9], [673, 1011, 1], [711, 1001, 4]], hdcupid: [[693, 1017, 7], [774, 1015, 4], [541, 1012, 6]], hdharlequin: [[697, 1011, 7], [772, 1014, 4], [550, 1013, 5]], hdlion: [[688, 1019, 8], [771, 1018, 1], [545, 1021, 5]], hdqipao: [[709, 1014, 8], [774, 1015, 5], [546, 1015, 1]], hdrose: [[710, 1015, 8], [774, 1016, 0], [562, 1012, 3]], hdvenice: [[711, 1018, 8], [777, 1016, 4], [564, 1013, 5]], jnaurora: [[705, 1017, 8], [772, 1018, 4], [550, 1017, 3]], jnicelan: [[709, 1015, 8], [774, 1017, 0], [545, 1014, 3]], lunar: [[559, 1021, 5], [805, 1012, 3], [550, 1011, 5]], pactcomet: [[710, 1017, 8], [775, 1016, 2], [565, 1013, 5]], pactlantern: [[710, 1016, 9], [773, 1016, 5], [562, 1013, 4]], pactmoon: [[712, 1015, 8], [775, 1018, 2], [557, 1014, 7]], pactpicnic: [[709, 1015, 8], [776, 1017, 0], [563, 1014, 5]], phantom: [[723, 1012, 9], [693, 1016, 8], [529, 1016, 10]], sand: [[715, 1008, 5], [704, 1011, 4], [734, 1006, 12]], shade: [[709, 1015, 9], [775, 1015, 2], [545, 1011, 2]], storm: [[706, 1012, 9], [802, 1014, 0], [516, 1018, 7]], supember: [[672, 1012, 9], [797, 1002, 10], [712, 1005, 31]], supfrost: [[697, 1005, 11], [806, 1015, 6], [715, 999, 45]], supicequeen: [[709, 1013, 10], [766, 1015, 8], [732, 1005, 23]], supjade: [[657, 1009, 15], [775, 1016, 11], [673, 979, 83]], suplove: [[675, 1016, 12], [794, 1017, 8], [489, 1005, 52]], supmermaid: [[582, 1015, 7], [786, 1014, 0], [703, 1002, 17]], supskydragon: [[710, 1014, 8], [776, 1014, 9], [562, 1013, 6]], supstar: [[668, 1009, 12], [811, 1017, 19], [521, 1010, 16]], viper: [[648, 1016, 6], [709, 1008, 6], [541, 1010, 36]], xmangel: [[712, 1013, 9], [776, 1016, 2], [563, 1013, 6]], xmelf: [[709, 1012, 9], [770, 1017, 5], [560, 1015, 4]], xmfairy: [[712, 1014, 8], [775, 1017, 3], [562, 1013, 5]], xmpenguin: [[705, 1017, 8], [768, 1015, 3], [547, 1016, 2]], xmsnow: [[696, 1019, 4], [774, 1018, 3], [561, 1017, 4]], xmtree: [[713, 1016, 8], [774, 1017, 5], [563, 1013, 2]], sewdawn: [[711, 1016, 8], [775, 1015, 3], [542, 1012, 6]], sewlinen: [[709, 1015, 9], [774, 1017, 0], [547, 1014, 4]]};
const ROGUE_WIND = .08, ROGUE_STRIKE = .28;
const SUMMON_FIGHT_AT = {bloom: [0, 0], dragon: [0, 1], grove: [1, 0], koi: [1, 1], owl: [2, 0], phoenix: [2, 1], star: [3, 0], wolf: [3, 1], supember: [100, 0], supfrost: [100, 1], supicequeen: [101, 0], supjade: [101, 1], suplove: [102, 0], supmermaid: [102, 1], supskydragon: [103, 0], supstar: [103, 1], pactcomet: [200, 0], pactlantern: [200, 1], pactmoon: [201, 0], pactpicnic: [201, 1], xmangel: [300, 0], xmelf: [300, 1], xmfairy: [301, 0], xmpenguin: [301, 1], xmsnow: [302, 0], xmtree: [302, 1], hdcupid: [400, 0], hdharlequin: [400, 1], hdlion: [401, 0], hdqipao: [401, 1], hdrose: [402, 0], hdvenice: [402, 1], jnaurora: [500, 0], jnicelan: [500, 1], sewdawn: [600, 0], sewlinen: [600, 1]};
const SUMMON_FIGHT = {bloom: [[671, 1013, 5], [714, 1021, 4], [591, 1006, 11]], dragon: [[728, 1014, 9], [734, 1020, 1], [470, 1015, 6]], grove: [[671, 1015, 8], [682, 1018, 0], [511, 1012, 15]], hdcupid: [[647, 1015, 4], [683, 1019, 3], [509, 1014, 13]], hdharlequin: [[656, 1011, 7], [683, 1019, 3], [515, 1011, 12]], hdlion: [[650, 1019, 7], [684, 1019, 0], [507, 1017, 12]], hdqipao: [[647, 1015, 8], [683, 1018, 3], [508, 1014, 11]], hdrose: [[639, 1015, 7], [683, 1019, 0], [505, 1015, 11]], hdvenice: [[640, 1011, 8], [683, 1017, 1], [492, 1015, 12]], jnaurora: [[650, 1017, 6], [684, 1019, 2], [491, 1017, 14]], jnicelan: [[648, 1014, 7], [683, 1019, 2], [510, 1015, 13]], koi: [[707, 1009, 7], [737, 1022, 7], [588, 1010, 16]], owl: [[688, 1014, 6], [710, 1022, 3], [542, 1020, 1]], pactcomet: [[671, 1015, 6], [682, 1020, 0], [509, 1013, 9]], pactlantern: [[640, 1015, 7], [682, 1019, 0], [510, 1013, 12]], pactmoon: [[647, 1016, 7], [685, 1020, 2], [506, 1014, 13]], pactpicnic: [[644, 1015, 0], [684, 1022, 2], [500, 1014, 10]], phoenix: [[724, 1012, 11], [696, 1020, 0], [536, 1019, 3]], star: [[692, 1020, 9], [668, 1023, 0], [562, 1014, 7]], supember: [[672, 1016, 6], [646, 1022, 0], [501, 1014, 14]], supfrost: [[745, 1017, 0], [653, 1023, 0], [602, 1008, 24]], supicequeen: [[718, 1017, 8], [741, 1023, 0], [618, 1012, 12]], supjade: [[739, 1011, 8], [720, 1022, 0], [523, 1011, 7]], suplove: [[658, 1018, 5], [742, 1023, 0], [500, 1017, 5]], supmermaid: [[771, 1012, 8], [718, 1023, 0], [511, 1011, 8]], supskydragon: [[669, 1013, 7], [683, 1018, 4], [515, 1013, 9]], supstar: [[709, 1019, 7], [652, 1022, 3], [551, 1009, 12]], wolf: [[664, 1011, 12], [645, 1020, 1], [487, 1012, 1]], xmangel: [[639, 1013, 6], [683, 1019, 0], [509, 1014, 11]], xmelf: [[650, 1014, 7], [682, 1023, 0], [514, 1012, 12]], xmfairy: [[671, 1014, 8], [682, 1022, 0], [509, 1014, 11]], xmpenguin: [[632, 1016, 7], [682, 1019, 0], [483, 1014, 11]], xmsnow: [[644, 1012, 8], [682, 1018, 0], [493, 1018, 9]], xmtree: [[649, 1014, 7], [685, 1019, 2], [505, 1012, 13]], sewdawn: [[671, 1015, 6], [683, 1019, 1], [508, 1013, 12]], sewlinen: [[647, 1016, 7], [682, 1018, 0], [500, 1012, 12]]};
const PALADIN_FIGHT_AT = {azure: [0, 0], celestial: [0, 1], crimson: [1, 0], dawn: [1, 1], frost: [2, 0], grove: [2, 1], obsidian: [3, 0], storm: [3, 1], supember: [100, 0], supfrost: [100, 1], supicequeen: [101, 0], supjade: [101, 1], suplove: [102, 0], supmermaid: [102, 1], supskydragon: [103, 0], supstar: [103, 1], pactcomet: [200, 0], pactlantern: [200, 1], pactmoon: [201, 0], pactpicnic: [201, 1], xmangel: [300, 0], xmelf: [300, 1], xmfairy: [301, 0], xmpenguin: [301, 1], xmsnow: [302, 0], xmtree: [302, 1], hdcupid: [400, 0], hdharlequin: [400, 1], hdlion: [401, 0], hdqipao: [401, 1], hdrose: [402, 0], hdvenice: [402, 1], jnaurora: [500, 0], jnicelan: [500, 1], sewdawn: [600, 0], sewlinen: [600, 1]};
const PALADIN_FIGHT = {azure: [[826, 1011, 11], [870, 1017, 4], [958, 1005, 37]], celestial: [[769, 1017, 1], [930, 1007, 0], [1027, 1021, 4]], crimson: [[793, 1017, 10], [935, 1011, 4], [772, 1008, 13]], dawn: [[758, 1011, 4], [886, 1015, 3], [748, 1017, 17]], frost: [[801, 1016, 3], [889, 1018, 0], [753, 999, 37]], grove: [[840, 1015, 2], [911, 1013, 2], [879, 997, 43]], hdcupid: [[758, 1013, 4], [880, 1016, 2], [774, 1023, 8]], hdharlequin: [[751, 1013, 3], [868, 1015, 3], [763, 1023, 5]], hdlion: [[754, 1017, 1], [857, 1013, 3], [775, 1021, 43]], hdqipao: [[758, 1013, 3], [859, 1017, 2], [771, 1022, 60]], hdrose: [[760, 1014, 4], [878, 1018, 3], [757, 1018, 13]], hdvenice: [[761, 1014, 4], [883, 1017, 3], [746, 1014, 13]], jnaurora: [[766, 1022, 1], [878, 1020, 2], [765, 1023, 57]], jnicelan: [[757, 1015, 3], [877, 1015, 1], [759, 1020, 15]], obsidian: [[806, 1018, 5], [872, 1013, 1], [973, 1009, 15]], pactcomet: [[759, 1014, 3], [882, 1016, 3], [743, 1022, 10]], pactlantern: [[761, 1016, 4], [884, 1017, 2], [741, 1015, 14]], pactmoon: [[759, 1014, 4], [886, 1017, 0], [741, 1015, 15]], pactpicnic: [[756, 1011, 3], [884, 1017, 0], [749, 1013, 59]], storm: [[841, 1017, 9], [895, 1018, 4], [919, 1023, 1]], supember: [[812, 1020, 2], [858, 1013, 8], [834, 1003, 4]], supfrost: [[774, 1011, 4], [887, 1007, 5], [971, 1008, 15]], supicequeen: [[796, 1018, 4], [876, 1011, 2], [943, 1007, 49]], supjade: [[815, 1017, 7], [902, 1015, 0], [917, 1008, 10]], suplove: [[801, 1022, 2], [896, 1016, 5], [955, 1007, 6]], supmermaid: [[790, 1015, 3], [880, 1012, 0], [768, 1002, 10]], supskydragon: [[758, 1012, 8], [886, 1016, 2], [752, 1019, 15]], supstar: [[783, 1019, 0], [887, 1015, 5], [951, 1005, 9]], xmangel: [[757, 1012, 4], [885, 1015, 4], [737, 1016, 16]], xmelf: [[742, 1008, 3], [865, 1015, 2], [743, 1015, 58]], xmfairy: [[758, 1012, 2], [884, 1014, 3], [739, 1017, 7]], xmpenguin: [[748, 1015, 2], [867, 1017, 3], [747, 1014, 60]], xmsnow: [[748, 1016, 3], [868, 1019, 3], [745, 1014, 3]], xmtree: [[759, 1012, 3], [872, 1013, 3], [735, 1018, 51]], sewdawn: [[757, 1012, 3], [882, 1017, 3], [765, 1018, 16]], sewlinen: [[753, 1013, 3], [883, 1018, 3], [762, 1017, 59]]};
const RIDE_AT = {};
RIDE_AT.pal = {"azure": [0, 0], "celestial": [0, 1], "crimson": [0, 2], "dawn": [0, 3], "frost": [0, 4], "grove": [0, 5], "obsidian": [0, 6], "storm": [0, 7], "supember": [100, 0], "supfrost": [100, 1], "supicequeen": [100, 2], "supjade": [100, 3], "suplove": [100, 4], "supmermaid": [100, 5], "supskydragon": [100, 6], "supstar": [100, 7], "pactcomet": [200, 0], "pactlantern": [200, 1], "pactmoon": [200, 2], "pactpicnic": [200, 3], "xmangel": [300, 0], "xmelf": [300, 1], "xmfairy": [300, 2], "xmpenguin": [300, 3], "xmsnow": [300, 4], "xmtree": [300, 5], "hdcupid": [400, 0], "hdharlequin": [400, 1], "hdlion": [400, 2], "hdqipao": [400, 3], "hdrose": [400, 4], "hdvenice": [400, 5], "jnaurora": [500, 0], "jnicelan": [500, 1], "sewdawn": [600, 0], "sewlinen": [600, 1]};
RIDE_AT.summ = {"bloom": [0, 0], "dragon": [0, 1], "grove": [0, 2], "koi": [0, 3], "owl": [0, 4], "phoenix": [0, 5], "star": [0, 6], "wolf": [0, 7], "supember": [100, 0], "supfrost": [100, 1], "supicequeen": [100, 2], "supjade": [100, 3], "suplove": [100, 4], "supmermaid": [100, 5], "supskydragon": [100, 6], "supstar": [100, 7], "pactcomet": [200, 0], "pactlantern": [200, 1], "pactmoon": [200, 2], "pactpicnic": [200, 3], "xmangel": [300, 0], "xmelf": [300, 1], "xmfairy": [300, 2], "xmpenguin": [300, 3], "xmsnow": [300, 4], "xmtree": [300, 5], "hdcupid": [400, 0], "hdharlequin": [400, 1], "hdlion": [400, 2], "hdqipao": [400, 3], "hdrose": [400, 4], "hdvenice": [400, 5], "jnaurora": [500, 0], "jnicelan": [500, 1], "sewdawn": [600, 0], "sewlinen": [600, 1]};
RIDE_AT.rogue = {"crimson": [0, 0], "frost": [0, 1], "lunar": [0, 2], "phantom": [0, 3], "sand": [0, 4], "shade": [0, 5], "storm": [0, 6], "viper": [0, 7], "supember": [100, 0], "supfrost": [100, 1], "supicequeen": [100, 2], "supjade": [100, 3], "suplove": [100, 4], "supmermaid": [100, 5], "supskydragon": [100, 6], "supstar": [100, 7], "pactcomet": [200, 0], "pactlantern": [200, 1], "pactmoon": [200, 2], "pactpicnic": [200, 3], "xmangel": [300, 0], "xmelf": [300, 1], "xmfairy": [300, 2], "xmpenguin": [300, 3], "xmsnow": [300, 4], "xmtree": [300, 5], "hdcupid": [400, 0], "hdharlequin": [400, 1], "hdlion": [400, 2], "hdqipao": [400, 3], "hdrose": [400, 4], "hdvenice": [400, 5], "jnaurora": [500, 0], "jnicelan": [500, 1], "sewdawn": [600, 0], "sewlinen": [600, 1]};
RIDE_AT.mage = {"bloom": [0, 0], "cosmos": [0, 1], "ember": [0, 2], "frost": [0, 3], "storm": [0, 4], "sun": [0, 5], "tide": [0, 6], "twilight": [0, 7], "supember": [100, 0], "supfrost": [100, 1], "supicequeen": [100, 2], "supjade": [100, 3], "suplove": [100, 4], "supmermaid": [100, 5], "supskydragon": [100, 6], "supstar": [100, 7], "pactcomet": [200, 0], "pactlantern": [200, 1], "pactmoon": [200, 2], "pactpicnic": [200, 3], "xmangel": [300, 0], "xmelf": [300, 1], "xmfairy": [300, 2], "xmpenguin": [300, 3], "xmsnow": [300, 4], "xmtree": [300, 5], "hdcupid": [400, 0], "hdharlequin": [400, 1], "hdlion": [400, 2], "hdqipao": [400, 3], "hdrose": [400, 4], "hdvenice": [400, 5], "jnaurora": [500, 0], "jnicelan": [500, 1], "sewdawn": [600, 0], "sewlinen": [600, 1]};
RIDE_AT.mounts = {"amethyst-panther": [0, 0], "azure-drake": [0, 1], "bamboo-panda": [0, 2], "cloud-ram": [0, 3], "ember-fox": [0, 4], "emerald-stag": [0, 5], "frost-wolf": [0, 6], "golden-gryphon": [0, 7], "honey-bear": [1, 0], "lotus-koi": [1, 1], "midnight-steed": [1, 2], "moon-rabbit": [1, 3], "moon-unicorn": [1, 4], "rainbow-phoenix": [1, 5], "rose-pegasus": [1, 6], "silver-tabby": [1, 7], "snow-owl": [2, 0], "star-kirin": [2, 1], "sunfire-lion": [2, 2], "thunder-tiger": [2, 3], "tide-turtle": [2, 4], "hoard-wyrm": [2, 5], "ember-salamander": [2, 6], "moon-swan": [2, 7], "crescent-lynx": [3, 0], "star-whale": [3, 1], "meteor-hound": [3, 2], "petal-qilin": [3, 3], "bloom-capy": [3, 4], "frostbell-reindeer": [3, 5], "frostpaw-bear": [3, 6], "fortune-lion": [3, 7], "rose-fawn": [4, 0], "aurora-owl": [4, 1], "drake-onyx": [4, 2], "drake-crimson": [4, 3], "drake-prism": [4, 4]};
RIDE_AT.male = {"amethyst": [0, 0], "autumn": [0, 1], "dragon": [0, 2], "dune": [0, 3], "ember": [0, 4], "frost": [0, 5], "jade": [0, 6], "knight": [0, 7], "petal": [1, 0], "ranger": [1, 1], "raven": [1, 2], "star": [1, 3], "storm": [1, 4], "sun": [1, 5], "thorn": [1, 6], "tide": [1, 7], "supember": [100, 0], "supfrost": [100, 1], "supicequeen": [100, 2], "supjade": [100, 3], "suplove": [100, 4], "supmermaid": [100, 5], "supskydragon": [100, 6], "supstar": [100, 7], "pactcomet": [200, 0], "pactlantern": [200, 1], "pactmoon": [200, 2], "pactpicnic": [200, 3], "xmangel": [300, 0], "xmelf": [300, 1], "xmfairy": [300, 2], "xmpenguin": [300, 3], "xmsnow": [300, 4], "xmtree": [300, 5], "hdcupid": [400, 0], "hdharlequin": [400, 1], "hdlion": [400, 2], "hdqipao": [400, 3], "hdrose": [400, 4], "hdvenice": [400, 5], "jnaurora": [500, 0], "jnicelan": [500, 1], "sewdawn": [600, 0], "sewlinen": [600, 1]};
const HERO_ART = {
  paladin: { art: 'pal', looks: PALADIN_LOOKS, fight: () => PALADIN_FIGHT, fightAt: () => typeof PALADIN_FIGHT_AT !== 'undefined' ? PALADIN_FIGHT_AT : {}, wind: SABER_WIND, strike: SABER_SLASH, bolt: 'hammer' },
  summoner: { art: 'summ', looks: SUMMON_LOOKS, fight: () => SUMMON_FIGHT, fightAt: () => typeof SUMMON_FIGHT_AT !== 'undefined' ? SUMMON_FIGHT_AT : {}, wind: CASTER_WIND, strike: CASTER_CAST, bolt: 'spirit' },
  assassin: { art: 'rogue', looks: ROGUE_LOOKS, fight: () => ROGUE_FIGHT, fightAt: () => typeof ROGUE_FIGHT_AT !== 'undefined' ? ROGUE_FIGHT_AT : {}, wind: ROGUE_WIND, strike: ROGUE_STRIKE, bolt: 'dagger' },
  saber: { art: 'male', looks: SABER_LOOKS, fight: () => SABER_FIGHT, fightAt: () => typeof SABER_FIGHT_AT !== 'undefined' ? SABER_FIGHT_AT : {}, wind: SABER_WIND, strike: SABER_SLASH, bolt: 'sword' },
  caster: { art: 'mage', looks: CASTER_LOOKS, fight: () => CASTER_FIGHT, fightAt: () => typeof CASTER_FIGHT_AT !== 'undefined' ? CASTER_FIGHT_AT : {}, wind: CASTER_WIND, strike: CASTER_CAST, bolt: 'orb' }
};   // seconds; body height in a stance vs standing
function saberDraw(c, g, x, floor, width, height) {
  const scale = Math.min(width / 450, height / 740), h = 740 * scale;
  const age = (g.clock || 0) - (g.heroShotAt ?? -100), fight = age >= 0 && age < SABER_HOLD;
  const facing = g.crawl?.enemy && g.crawl?.hero ? (g.crawl.enemy.x < g.crawl.hero.x ? -1 : 1) : 1;
  const moving = !!g.crawl?.hero && Math.hypot(g.crawl.hero.tx - g.crawl.hero.x, g.crawl.hero.ty - g.crawl.hero.y) > 2;
  const P = heroPainted() || HERO_ART.saber, look = saberLook().id, at = P.fightAt()[look] || [0, 0], sheet = artBitmap(P.art + '-fights-' + at[0]), FM = P.fight(), WIND = P.wind, STRIKE = P.strike;
  c.save(); c.translate(x, floor);
  if (!fight || !sheet?.complete || !sheet.naturalWidth) {
    const im = artBitmap(heroArt('look'));
    if (im?.complete && im.naturalWidth) {
      const H = h * 1.02, W = H * im.naturalWidth / im.naturalHeight, lift = moving && motionAllowed() ? Math.abs(Math.sin((g.clock || 0) * 9)) * 3 : 0;
      if (moving && g.crawl.hero.tx < g.crawl.hero.x) c.scale(-1, 1);
      softImage(c, im, -W / 2, -H - lift, W, H);
    }
    c.restore(); return true;
  }
  const f = age < WIND ? 1 : age < STRIKE ? 2 : 0, [fx, gy, ty] = FM[look][f], body = FM[look][0][1] - FM[look][0][2];
  const k = h * SABER_BODY / body, lunge = f === 2 ? Math.sin(Math.min(1, (age - WIND) / (STRIKE - WIND)) * Math.PI) * 14 * scale : 0;
  c.scale(facing, 1);
  const sx = sheet.naturalHeight / 3072;   // stored smaller than the 1536 x 1024 rows the meta is measured in; two looks a file
  softImage(c, sheet, 1536 * sx * at[1], 1024 * f * sx, 1536 * sx, 1024 * sx, -fx * k + lunge, -gy * k, 1536 * k, 1024 * k);
  if (f === 2 && g.bare && (P.bolt === 'orb' || P.bolt === 'spirit')) { /* the arena draws its own magic */ } else if (f === 2 && motionAllowed() && (P.bolt === 'orb' || P.bolt === 'spirit')) {   // the cast: a burst of light at the crystal, in the look's colour
    const p = (age - WIND) / (STRIKE - WIND), col = saberLook().col || '#b98cff', orb = P.bolt === 'orb', cx = orb ? (1536 - fx) * k + lunge - h * .05 : h * .42, cy = orb ? -h * .72 : -h * .56, r = h * (.08 + .14 * p);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - p * .8;
    const gl = c.createRadialGradient(cx, cy, 0, cx, cy, r * 2.2); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.25, col); gl.addColorStop(1, col + '00');
    c.fillStyle = gl; c.beginPath(); c.arc(cx, cy, r * 2.2, 0, 7); c.fill();
    c.strokeStyle = col; c.lineWidth = 3 * scale; c.beginPath(); c.arc(cx, cy, r * 1.6, 0, 7); c.stroke(); c.restore();
  } else if (f === 2 && motionAllowed() && P.bolt === 'dagger') {   // twin cuts: two crossing arcs in the look's colour
    const p = (age - WIND) / (STRIKE - WIND), col = saberLook().col || '#4fe3c8', r = h * .34, cx = h * .3, cy = -h * .5;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - p; c.lineCap = 'round';
    for (const s of [1, -1]) for (const [w, cl] of [[14, col + '66'], [6, col], [2.5, '#ffffff']]) { c.strokeStyle = cl; c.lineWidth = w * scale; c.beginPath(); c.arc(cx, cy, r, s * -.9, s * (-.9 + 1.5 * (.4 + p)), s < 0); c.stroke(); }
    c.restore();
  } else if (f === 2 && motionAllowed() && P.bolt === 'hammer') {   // the smash: a golden ring spreading on the ground
    const p = (age - WIND) / (STRIKE - WIND), col = saberLook().col || '#ffd45a', cx = h * .45, rx = h * (.15 + .4 * p);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - p;
    for (const [w, cl] of [[16, col + '66'], [6, col], [2.5, '#ffffff']]) { c.strokeStyle = cl; c.lineWidth = w * scale; c.beginPath(); c.ellipse(cx, -h * .02, rx, rx * .28, 0, 0, 7); c.stroke(); }
    c.restore();
  } else if (f === 2 && motionAllowed()) {   // the slash: a bright arc where the blade passed
    const p = (age - WIND) / (STRIKE - WIND), r = h * .5, cx = 40 * scale, cy = -h * .5;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - p; c.lineCap = 'round';
    for (const [w, col] of [[18, '#7fd4ff66'], [8, '#d6f3ffcc'], [3, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w * scale; c.beginPath(); c.arc(cx, cy, r, -Math.PI * .55, Math.PI * .35 * (.4 + p)); c.stroke(); }
    c.restore();
  }
  c.restore(); return true;
}
// The Caster's spell in flight: a glowing orb in her look's colour with a soft tail (swapped in by drawGoldenArrow).
function drawMagicOrb(c, x, y, width, angle) {
  const r = width * .22, col = saberLook().col || '#b98cff';
  c.save(); c.translate(x, y); c.rotate(angle); c.globalCompositeOperation = 'lighter';
  const tail = c.createLinearGradient(-r * 5, 0, 0, 0); tail.addColorStop(0, col + '00'); tail.addColorStop(1, col + 'aa');
  c.fillStyle = tail; c.beginPath(); c.moveTo(-r * 5, 0); c.quadraticCurveTo(-r * 2, -r * .9, 0, -r * .8); c.lineTo(0, r * .8); c.quadraticCurveTo(-r * 2, r * .9, -r * 5, 0); c.fill();
  const gl = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.8); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.3, col); gl.addColorStop(1, col + '00');
  c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 1.8, 0, 7); c.fill(); c.restore(); return true;
}
// The Paladin's blow in flight: a golden crescent shockwave in the look's colour.
function drawHammerWave(c, x, y, width, angle) {
  const r = width * .4, col = saberLook().col || '#ffd45a';
  c.save(); c.translate(x, y); c.rotate(angle); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const gl = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.3); gl.addColorStop(0, '#fffbe0cc'); gl.addColorStop(.4, col + '88'); gl.addColorStop(1, col + '00');
  c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 1.3, 0, 7); c.fill();
  for (const [w, cl] of [[r * .5, col + '55'], [r * .22, col], [r * .08, '#ffffff']]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.arc(-r * .6, 0, r, -.9, .9); c.stroke(); }
  c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const a = -.8 + i * .53; c.beginPath(); c.arc(-r * .6 + Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15, r * .06, 0, 7); c.fill(); }
  c.restore(); return true;
}
// The Summoner's spirit beast in flight: a glowing head with two ears and a wispy tail in the look's colour.
function drawSpiritBolt(c, x, y, width, angle) {
  const r = width * .2, col = saberLook().col || '#7ff0c8', t = (typeof performance !== 'undefined' ? performance.now() : 0) / 120;
  c.save(); c.translate(x, y); c.rotate(angle); c.globalCompositeOperation = 'lighter';
  const tail = c.createLinearGradient(-r * 5, 0, 0, 0); tail.addColorStop(0, col + '00'); tail.addColorStop(1, col + 'aa');
  c.fillStyle = tail; c.beginPath(); c.moveTo(0, -r * .7);
  c.bezierCurveTo(-r * 2, -r * (1 + .4 * Math.sin(t)), -r * 3.5, r * .6, -r * 5, Math.sin(t * 1.3) * r * .5);
  c.bezierCurveTo(-r * 3.4, r * 1.1, -r * 2, r * .9, 0, r * .7); c.fill();
  const gl = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.7); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.35, col); gl.addColorStop(1, col + '00');
  c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 1.7, 0, 7); c.fill();
  c.fillStyle = '#ffffffdd'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-r * .2, s * r * .45); c.lineTo(-r * .55, s * r * 1.25); c.lineTo(r * .25, s * r * .55); c.fill(); }
  c.restore(); return true;
}
// The Assassin's throw: a spinning blade with a short tail in the look's colour.
function drawDaggerBolt(c, x, y, width, angle) {
  const r = width * .26, col = saberLook().col || '#4fe3c8', spin = (typeof performance !== 'undefined' ? performance.now() : 0) / 60;
  c.save(); c.translate(x, y); c.rotate(angle); c.globalCompositeOperation = 'lighter';
  const tail = c.createLinearGradient(-r * 4, 0, 0, 0); tail.addColorStop(0, col + '00'); tail.addColorStop(1, col + '99');
  c.fillStyle = tail; c.beginPath(); c.moveTo(-r * 4, 0); c.lineTo(0, -r * .35); c.lineTo(0, r * .35); c.fill();
  c.rotate(spin); c.fillStyle = '#ffffff'; c.strokeStyle = col; c.lineWidth = r * .18;
  for (let i = 0; i < 2; i++) { c.rotate(Math.PI); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .5, -r * .35, r * 1.1, 0); c.quadraticCurveTo(r * .5, r * .12, 0, 0); c.fill(); c.stroke(); }
  c.restore(); return true;
}
function drawSwordWave(c, x, y, width, angle) {
  const r = width * .42;
  c.save(); c.translate(x, y); c.rotate(angle); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.4); glow.addColorStop(0, '#bfeaff88'); glow.addColorStop(1, '#4aa8ff00');
  c.fillStyle = glow; c.beginPath(); c.arc(0, 0, r * 1.4, 0, 7); c.fill();
  for (const [w, col] of [[r * .55, '#5ab8ff55'], [r * .26, '#bfe8ffcc'], [r * .1, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(-r * .55, 0, r, -1.05, 1.05); c.stroke(); }
  c.restore(); return true;
}
