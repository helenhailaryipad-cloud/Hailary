'use strict';
// Closed test server client (2026-12-22). Only active when the page is served by server/server.mjs, which puts
// window.WOW_SERVER {api, build} into index.html. Anywhere else (gh-pages, the chat preview, tests) nothing here runs and the
// game keeps its local saves exactly as before.
// - Loaded before heroes.js / app.js: picks the local cache namespace of the signed-in account (`WOW_NS`, e.g. 'a3:'), so the
//   save keys become 'a3:wow-save-v1' ... The old guest saves on the device are never touched.
// - The PRIMARY save is on the server. Every save() marks the cache dirty and sends it ~0.7 s later (and at once when the page
//   is hidden): {slot, lease, base revision, op id, json}. A retry after a dropped connection repeats the same op (the server
//   answers it once). The hero's lease: opening it on another device stops this window (a card, no more writes).
// - Status pill: shown only while something is not saved yet (Saving…, Offline · not saved yet).
// - Shared world: the server clock (Date.now follows it), the server opening `srv` for every character (same server day and the
//   same 48 bots), the other players' characters in the Hall of Wonders, the Sky Rally health pool summed on the server.
// - The account's test mode (free / paid / extra) is set by the server; test settings on the device (Balance knobs, level tool)
//   do nothing online. Battles, draws and rewards are still decided by the game in the browser (see docs/SERVER.md).
const Online = {
  on: !!globalThis.WOW_SERVER, api: globalThis.WOW_SERVER?.api || '/api', build: globalThis.WOW_SERVER?.build || '',
  sessKey: 'wow-srv-session', sess: null, acct: null, world: null, off: 0, ready: false,
  slot: null, lease: null, rev: 0, dirty: false, seq: 0, pend: null, busy: false, state: 'idle', wait: 0, retryT: 0, flushT: 0,
  players: [], rally: {}
};
if (typeof globalThis !== 'undefined') globalThis.Online = Online;
(function onlineInit() {
  globalThis.WOW_NS = '';
  if (!Online.on) return;
  globalThis.WOW_TEST_PAY = true;   // test purchases: the server's account mode decides (free accounts get none, TestLog.canPay)
  try { Online.sess = JSON.parse(localStorage.getItem(Online.sessKey) || 'null'); } catch { }
  if (!Online.sess?.token || !Online.sess?.acct?.id) Online.sess = null;
  globalThis.WOW_NS = Online.sess ? 'a' + Online.sess.acct.id + ':' : 'anon:';
  try { const q = new URLSearchParams(location.search), inv = q.get('invite'); if (inv) { sessionStorage.setItem('wow-invite', inv); history.replaceState(null, '', location.pathname); } } catch { }
  const realNow = Date.now.bind(Date); Online.realNow = realNow;
  Date.now = () => realNow() + Online.off;   // server time: devices with a wrong clock still agree on days, events and timers
})();

const onRid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, 20); };
function onDevice() { const u = navigator.userAgent || ''; const k = /iPad|Macintosh.*Mobile|Macintosh.*Safari/.test(u) && navigator.maxTouchPoints > 1 ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'device'; return k + ' · ' + (Intl.DateTimeFormat().resolvedOptions().timeZone || ''); }
async function onReq(path, body, keep) {
  const r = await fetch(Online.api + path, { method: body ? 'POST' : 'GET', cache: 'no-store', keepalive: !!keep, headers: { 'content-type': 'application/json', ...(Online.sess ? { authorization: 'Bearer ' + Online.sess.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch { }
  if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = r.status; e.data = j; throw e; }
  return j;
}
const onMetaKey = () => globalThis.WOW_NS + 'srv-meta';
function onMeta(slot) { try { return (JSON.parse(localStorage.getItem(onMetaKey()) || '{}') || {})[slot] || { rev: 0, dirty: false }; } catch { return { rev: 0, dirty: false }; } }
function onMetaSet(slot, m) { try { const all = JSON.parse(localStorage.getItem(onMetaKey()) || '{}') || {}; all[slot] = m; localStorage.setItem(onMetaKey(), JSON.stringify(all)); } catch { } }

// ------------------------------------------------------------------------------------------------- sign in (title screen)
function onlineSignedIn() { return !!Online.sess; }
function onlineLoginCard() {
  const inv = (() => { try { return sessionStorage.getItem('wow-invite') || ''; } catch { return ''; } })();
  return `<div class="ht-login on-login" id="htLogin"><b class="ht-lt">${inv ? 'Create your account' : 'Sign in'}</b>
    ${inv ? '<small class="ht-lnote">Invite accepted. Choose a name and a password (8+ characters).</small>' : ''}
    <input id="onName" autocomplete="username" maxlength="20" placeholder="Account name" aria-label="Account name">
    <input id="onPass" type="password" autocomplete="${inv ? 'new-password' : 'current-password'}" maxlength="80" placeholder="Password" aria-label="Password">
    <button class="ht-acc on-go" onclick="onlineSign(${inv ? 1 : 0})">${typeof denPlain !== 'undefined' ? denPlain : ''}<span>${inv ? 'Create account' : 'Sign in'}</span></button>
    <small class="ht-lnote" id="htLnote">${inv ? '' : 'Closed test: accounts come by invite only.'}</small></div>`;
}
async function onlineSign(isNew) {
  const name = document.getElementById('onName')?.value.trim(), pass = document.getElementById('onPass')?.value || '', note = document.getElementById('htLnote');
  const say = t => { if (note) { note.textContent = t; note.classList.add('hot'); } };
  if (!name || !pass) return say('Enter the account name and the password.');
  if (isNew && typeof Profanity !== 'undefined' && Profanity.bad(name)) return say('This name is not allowed. Choose another one.');
  say(isNew ? 'Creating…' : 'Signing in…');
  try {
    const invite = isNew ? sessionStorage.getItem('wow-invite') : '';
    const r = await onReq(isNew ? '/redeem' : '/login', { name, pass, invite, device: onDevice(), terms: typeof TERMS_VER !== 'undefined' ? TERMS_VER : 0 });
    try { sessionStorage.removeItem('wow-invite'); } catch { }
    localStorage.setItem(Online.sessKey, JSON.stringify({ token: r.token, acct: r.acct }));
    localStorage.setItem('wow-account', JSON.stringify({ k: r.acct.name, at: Date.now() }));
    location.reload();
  } catch (e) { say(e.code ? e.message : 'The server cannot be reached. Check the connection.'); }
}
async function onlineSignOut() {
  try { await onlineFlush(); } catch { }
  try { await onReq('/logout', {}); } catch { }
  try { localStorage.removeItem(Online.sessKey); localStorage.removeItem('wow-account'); localStorage.removeItem('wow-last-screen'); } catch { }
  location.reload();
}

// ------------------------------------------------------------------------------------------------- boot, open, adopt
async function onlineBoot() {
  if (!Online.on) return; onlinePillMake();
  if (!Online.sess) { Online.ready = true; return; }
  try {
    const st = await onReq('/state');
    Online.acct = st.acct; Online.chat = st.acct?.chat || null; Online.world = st.world; Online.off = Math.abs(st.world.now - Online.realNow()) > 1500 ? st.world.now - Online.realNow() : 0;
    Online.fresh = !(st.chars || []).some(c => c.rev > 0);   // a new account: the first step is creating its hero
    onlineRosterMerge(st.chars);
    await onlineOpen(heroRoster().active);
    Online.ready = true; onlineState('ok');
    onlinePlayers();
    clearInterval(Online.pingT); Online.pingT = setInterval(onlinePing, 20e3);
    clearInterval(Online.plT); Online.plT = setInterval(onlinePlayers, 60e3);
  } catch (e) {
    if (e.code === 401) { try { localStorage.removeItem(Online.sessKey); } catch { } location.reload(); return; }
    onlineState('offline'); clearTimeout(Online.bootT); Online.bootT = setTimeout(onlineBoot, 5000);
  }
}
// The server's characters set the roster's slots (names, levels, power); the save itself comes with onlineOpen.
function onlineRosterMerge(chars) {
  let r; try { r = heroRoster(); } catch { return; }
  for (const c of chars || []) if (c.rev > 0 && c.sum && c.sum.name) r.slots[c.slot] = { ...(r.slots[c.slot] || {}), name: c.sum.name, cls: c.sum.cls || 'archer', lv: c.sum.lv || 1, power: c.sum.power || 0, ...(c.sum.look ? { look: c.sum.look } : {}) };
  heroRosterSave(r);
}
// Take this hero on this device (a new lease) and bring its server save in.
async function onlineOpen(slot) {
  const r = await onReq('/open', { slot, device: onDevice() });
  Online.slot = slot; Online.lease = r.lease; Online.pend = null;
  if (r.srv && Online.world) Online.world.srv = r.srv;
  if (r.mode && Online.acct) Online.acct.mode = r.mode;
  const m = onMeta(slot);
  if (r.json && (r.rev > m.rev || !m.dirty)) onlineAdopt(r.json, r.rev);
  else if (r.json && m.dirty && m.rev !== r.rev) {   // played here offline while another device moved on: the server wins, this copy is kept aside
    try { localStorage.setItem(globalThis.WOW_NS + 'conflict-' + slot + '-' + Date.now(), JSON.stringify(S)); } catch { }
    onlineAdopt(r.json, r.rev); if (typeof toast === 'function') toast('Newer progress from another device was loaded.');
  } else { Online.rev = r.rev; Online.dirty = !Online.fresh; }   // new hero, or changes made here on top of the server's revision
  const before = JSON.stringify([S.srv, S.test]); onlineRules();
  if (!Online.fresh && (Online.dirty || before !== JSON.stringify([S.srv, S.test]))) { Online.dirty = true; Online.seq++; onMetaSet(slot, { rev: Online.rev, dirty: true }); onlineFlushSoon(50); }
}
function onlineAdopt(json, rev) {
  let v = null; try { v = repairSave(JSON.parse(json)); } catch { }
  if (!v) { onlineState('error', 'The server save could not be read'); return; }
  S = normalizeAdventure(v); Online.rev = rev; Online.dirty = false;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { }
  onMetaSet(Online.slot, { rev, dirty: false });
  try { if (typeof screen !== 'undefined' && !game && !['title', 'heroes', 'heroNew'].includes(screen)) render(); } catch { }
}
// Server rules for every character: the shared server opening, the account's test mode (no budget limit for the paid account).
function onlineRules() {
  const srv = Online.world?.srv; if (srv && S.srv !== srv) S.srv = srv;
  const mode = Online.acct?.mode; if (!mode || typeof TestLog === 'undefined') return;
  const want = mode === 'paid' ? 'paid' : 'free';
  if (!S.test || S.test.m !== want) TestLog.set(S, want, want === 'paid' ? 1e6 : 0);
  if (S.test.m === 'paid' && S.test.b < 1e6) S.test.b = 1e6;
}
function onlineSummary() {
  let sum = {}; try { sum = Heroes.summary(S); } catch { }
  let ap; try { ap = Neighbors.mine(S); } catch { }   /* where she is and what she wears: other players see her on their home screen (neighbors.js) */
  return { ...sum, pl: S.place || 'garden', ap, clears: S.dungeonWins || 0, defenses: S.defenseWins || 0, merge: S.mergeBest || 0 };
}

// ------------------------------------------------------------------------------------------------- saving
function onlineSave() {
  if (!Online.on || !Online.sess || Online.state === 'locked' || Online.fresh) return;
  if (Online.ready) onlineRules();
  Online.dirty = true; Online.seq++;
  if (Online.slot != null) onMetaSet(Online.slot, { rev: Online.rev, dirty: true });
  onlineFlushSoon(700);
}
function onlineFlushSoon(ms) { clearTimeout(Online.flushT); Online.flushT = setTimeout(() => onlineFlush(), ms); }
async function onlineFlush(keep) {
  if (!Online.on || Online.busy || Online.state === 'locked') return;
  if (!Online.pend && (!Online.dirty || !Online.lease || Online.slot == null)) return;
  Online.busy = true; const t0 = Date.now(); const slowT = setTimeout(() => { if (Online.busy) onlineState('saving'); }, 1200);
  try {
    if (!Online.pend) { Online.pend = { op: onRid(), json: JSON.stringify(S), base: Online.rev, seq: Online.seq, slot: Online.slot, lease: Online.lease }; }
    const p = Online.pend;
    const r = await onReq('/save', { slot: p.slot, lease: p.lease, base: p.base, op: p.op, json: p.json, sum: onlineSummary(), ver: Online.build }, keep);
    Online.pend = null; if (p.slot === Online.slot) { Online.rev = r.rev; if (Online.seq === p.seq) Online.dirty = false; }
    onMetaSet(p.slot, { rev: r.rev, dirty: Online.dirty }); Online.wait = 0; onlineState('ok');
  } catch (e) {
    if (e.code === 409 && e.data?.why === 'lease') { Online.pend = null; onlineLock(e.data.device); }
    else if (e.code === 409 && e.data?.why === 'stale') { Online.pend = null; onlineState('offline'); try { await onlineOpen(Online.slot); } catch { } }
    else if (e.code === 401) { onlineState('error', 'Signed out. Sign in again.'); }
    else if (e.code === 400 || e.code === 413) { Online.pend = null; onlineState('error', e.message); }
    else { onlineState('offline'); Online.wait = Math.min(30e3, (Online.wait || 1000) * 2); clearTimeout(Online.retryT); Online.retryT = setTimeout(() => onlineFlush(), Online.wait); }
  } finally {
    clearTimeout(slowT); Online.busy = false; void t0;
    if (Online.dirty && Online.state === 'ok') onlineFlushSoon(300);
  }
}
async function onlinePing() {
  if (!Online.lease || Online.state === 'locked' || Online.slot == null) return;
  try {
    const r = await onReq('/ping', { slot: Online.slot, lease: Online.lease, active: document.visibilityState === 'visible' && !document.getElementById('wowIdle') });
    if (r.now) Online.off = Math.abs(r.now - Online.realNow()) > 1500 ? r.now - Online.realNow() : 0;
    if (r.chat) Online.chat = r.chat;
    if (!r.ok) onlineLock(r.device); else if (Online.state === 'offline') { onlineState(Online.dirty ? 'saving' : 'ok'); onlineFlush(); }
  } catch (e) { if (!e.code) onlineState('offline'); }
}
async function onlinePlayers() { if (!Online.sess) return; try { Online.players = (await onReq('/players')).players || []; } catch { } }
// Another device took this hero: stop here (nothing more is sent), say where, offer to take it back.
function onlineLock(device) {
  Online.state = 'locked'; clearTimeout(Online.flushT); clearTimeout(Online.retryT);
  try { if (typeof stopGame === 'function' && game) stopGame(); } catch { }
  let el = document.getElementById('onLock');
  if (!el) { el = document.createElement('div'); el.id = 'onLock'; document.body.appendChild(el); }
  el.innerHTML = `<div class="on-lock"><b>${esc(heroNice ? heroNice(S.name) : S.name)} is playing on another device</b><p>${device ? esc(device) + '. ' : ''}This window stopped so it cannot overwrite newer progress.</p><button onclick="onlineTakeBack()">Play here</button></div>`;
  onlinePill();
}
async function onlineTakeBack() {
  const el = document.getElementById('onLock'); if (el) el.querySelector('p').textContent = 'Taking the hero back…';
  try { Online.state = 'idle'; Online.dirty = false; Online.pend = null; await onlineOpen(Online.slot); el?.remove(); onlineState('ok'); go('home'); }
  catch (e) { Online.state = 'locked'; if (el) el.querySelector('p').textContent = 'The server cannot be reached. Try again in a moment.'; }
}
// Switching heroes (heroSwitch / heroCreate): send the current hero, then open the other one here.
async function onlineSettle() { for (let i = 0; i < 80 && Online.busy; i++) await new Promise(ok => setTimeout(ok, 100)); if (Online.pend || (Online.dirty && Online.lease)) await onlineFlush(); }
// Before the save object is replaced by another hero: stop writing to the old slot until the new one is opened.
function onlineDetach() { if (!Online.on || !Online.sess) return; Online.slot = null; Online.lease = null; Online.dirty = false; Online.pend = null; }
async function onlineSwitchTo(slot) { if (!Online.on || !Online.sess) return null; await onlineSettle(); const r = await onReq('/open', { slot, device: onDevice() }); Online.slot = slot; Online.lease = r.lease; Online.rev = r.rev; Online.pend = null; return r; }

// ------------------------------------------------------------------------------------------------- status pill
function onlinePillMake() { if (document.getElementById('onPill')) return; const p = document.createElement('div'); p.id = 'onPill'; p.setAttribute('role', 'status'); document.body.appendChild(p); onlinePill(); }
function onlineState(st, msg) { Online.state = Online.state === 'locked' && st !== 'ok' ? 'locked' : st; Online.msg = msg || ''; onlinePill(); }
function onlinePill() {
  const p = document.getElementById('onPill'); if (!p) return;
  const s = Online.state, txt = s === 'saving' ? 'Saving…' : s === 'offline' ? 'Offline · progress not saved yet' : s === 'error' ? (Online.msg || 'Not saved') : s === 'locked' ? 'Playing on another device' : '';
  p.textContent = txt; p.className = 'on-pill ' + s + (txt ? ' show' : '');
}
function onlineLabel() { if (!Online.on) return ''; if (!Online.sess) return 'Not signed in'; const s = Online.state; return (Online.sess.acct.name) + ' · ' + (s === 'ok' ? 'saved on the server' : s === 'saving' ? 'saving…' : s === 'offline' ? 'offline, not saved yet' : s === 'locked' ? 'open on another device' : 'connecting…'); }
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') onlineFlush(true); else onlinePing(); });
addEventListener('pagehide', () => onlineFlush(true));
addEventListener('online', () => { onlinePing(); onlineFlush(); });
addEventListener('offline', () => onlineState('offline'));

// ------------------------------------------------------------------------------------------------- shared world bits
// Other players' characters for the Hall of Wonders (summaries only; never another account's save).
function onlineMates() {
  if (Date.now() - (Online.plAt || 0) > 15e3) { Online.plAt = Date.now(); onlinePlayers(); }
  return (Online.players || []).filter(p => !(p.mine && p.slot === Online.slot)).map(p => ({ id: 'p' + p.id, name: p.name, level: p.lv || 1, power: p.power || 0, clears: p.clears || 0, defenses: p.defenses || 0, merge: p.merge || 0, pl: p.pl || 'garden', ap: p.ap, face: '', mine: p.mine, online: p.online, account: p.account }));
}
// Sky Rally: report her running damage on this appearance; keep everyone else's for the pool.
async function onlineRally(a, rec, kill) {
  if (!Online.on || !Online.lease || Online.state === 'locked') return;
  const o = Online.rally[a.id] ??= { h: 0, joined: 0, k: null, at: 0, others: [] };
  if (!kill && Date.now() - o.at < 1800) return; o.at = Date.now();
  try { const r = await onReq('/rally', { app: a.id, slot: Online.slot, lease: Online.lease, name: S.name, h: Math.round(rec?.h || 0), j: rec?.j ? 1 : 0, k: kill ?? rec?.k ?? null });
    Object.assign(o, { h: r.h || 0, joined: r.joined || 0, k: r.k, others: r.others || [] }); } catch { }
}
function onlineRallyOf(id) { return Online.on ? Online.rally[id] || null : null; }
// A chat report goes to the server for the admin (only when signed in to the test server; otherwise it stays on this device).
// A chat block from checked reports (warning 1 = 1 day, 2 = 3 days, 3 = a week, 4 = for good): null, or {lvl, left ms (Infinity)}.
function onlineChatBan() {
  const c = Online.on && Online.chat; if (!c || !c.until) return null;
  if (c.until === -1) return { lvl: c.lvl, left: Infinity };
  const left = c.until - Date.now(); return left > 0 ? { lvl: c.lvl, left } : null;
}
async function onlineReport(who, reason, text) {
  if (!Online.on || !Online.sess) return false;
  try { await onReq('/report', { slot: Online.slot ?? 0, who: String(who).slice(0, 40), reason, text: String(text || '').slice(0, 200), from: S.name }); return true; } catch { return false; }
}
