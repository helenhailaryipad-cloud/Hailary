// Readiness checks of the closed test server (server/server.mjs), API level, on a throwaway database:
// node scripts/test-server.mjs
// three accounts at once · invites one use · isolation · one lease per hero (device switch) · idempotent retries · stale writes ·
// restart keeps everything · backup + restore into a separate database · Sky Rally shared pool · journal + admin key.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'wow-srv-')), PORT = 18000 + Math.floor(Math.random() * 1000), ADMIN = 'test-admin-key-' + Math.random();
const base = `http://127.0.0.1:${PORT}`;
let proc = null, pass = 0;
const ok = (name) => { pass++; console.log('PASS', name); };
async function start() {
  proc = spawn(process.execPath, ['--no-warnings', path.join(ROOT, 'server/server.mjs'), '--port', String(PORT), '--data', DATA], { env: { ...process.env, ADMIN_KEY: ADMIN }, stdio: ['ignore', 'pipe', 'pipe'] });
  proc.stderr.on('data', d => process.stderr.write(d));
  for (let i = 0; i < 50; i++) { try { const r = await fetch(base + '/api/world'); if (r.ok) return; } catch { } await new Promise(r => setTimeout(r, 100)); }
  throw new Error('server did not start');
}
async function stop() { if (!proc) return; const p = proc; proc = null; p.kill('SIGTERM'); await new Promise(r => p.on('exit', r)); }
async function call(p, body, tok, extra = {}) {
  const r = await fetch(base + '/api' + p, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}), ...extra }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); return { code: r.status, ...j };
}
const admin = (p, body) => call('/admin/' + p, body, null, { 'x-admin-key': ADMIN });
const saveOf = (name, gold, extra = {}) => JSON.stringify({ version: 1, name, gold, xp: 10, scales: 0, pearls: 0, ...extra });
const op = () => 'op' + Math.random().toString(36).slice(2, 14);

try {
  await start();
  // invites -> three accounts (free, paid, extra)
  const inv = {}; for (const m of ['free', 'paid', 'extra']) inv[m] = (await admin('invite', { mode: m })).invite;
  assert.equal((await call('/admin/overview', null, null, { 'x-admin-key': 'wrong' })).code, 403); ok('admin needs the admin key');
  assert.equal((await call('/redeem', { invite: inv.free, name: 'Pizda', pass: 'password-1', terms: 1 })).code, 400); ok('a rude account name is refused (the invite stays unused)');
  assert.equal((await call('/redeem', { invite: inv.free, name: 'Helen Free', pass: 'password-1' })).code, 400); ok('an account needs the rules accepted first');
  const A = await call('/redeem', { invite: inv.free, name: 'Helen Free', pass: 'password-1', terms: 1 });
  const B = await call('/redeem', { invite: inv.paid, name: 'Helen Paid', pass: 'password-2', terms: 1 });
  const C = await call('/redeem', { invite: inv.extra, name: 'Third', pass: 'password-3', terms: 1 });
  assert.ok(A.token && B.token && C.token); assert.equal(B.acct.mode, 'paid');
  assert.equal((await call('/redeem', { invite: inv.free, name: 'Again', pass: 'password-9', terms: 1 })).code, 403); ok('three accounts by invite; an invite works once');
  assert.equal((await call('/login', { name: 'Helen Free', pass: 'nope-nope' })).code, 403);
  const A2 = await call('/login', { name: 'helen free', pass: 'password-1', device: 'phone' }); assert.ok(A2.token);
  assert.equal((await call('/state', null, A.token)).code, 200); assert.equal((await call('/state', null, A2.token)).code, 200); ok('one account signed in on two devices at once (no sign-out)');

  // device 1 opens hero 0 of A, saves
  const d1 = await call('/open', { slot: 0, device: 'iPad' }, A.token); assert.equal(d1.rev, 0); assert.equal(d1.json, null);
  let s1 = await call('/save', { slot: 0, lease: d1.lease, base: 0, op: 'first-op-0001', json: saveOf('Reina', 100), sum: { name: 'Reina', lv: 3, power: 1000 } }, A.token); assert.equal(s1.rev, 1);
  const again = await call('/save', { slot: 0, lease: d1.lease, base: 0, op: 'first-op-0001', json: saveOf('Reina', 100) }, A.token); assert.equal(again.rev, 1); assert.equal(again.repeat, true);
  ok('a retried save (same op) is answered once, no second write');
  assert.equal((await call('/save', { slot: 0, lease: d1.lease, base: 0, op: op(), json: saveOf('Reina', 999) }, A.token)).why, 'stale'); ok('a save based on an old revision is refused');
  // device 2 (phone, other session of the same account) takes the hero: device 1 stops
  const d2 = await call('/open', { slot: 0, device: 'phone' }, A2.token); assert.equal(d2.rev, 1); assert.equal(JSON.parse(d2.json).gold, 100);
  const late = await call('/save', { slot: 0, lease: d1.lease, base: 1, op: op(), json: saveOf('Reina', 5) }, A.token); assert.equal(late.code, 409); assert.equal(late.why, 'lease');
  assert.equal((await call('/ping', { slot: 0, lease: d1.lease }, A.token)).ok, false);
  s1 = await call('/save', { slot: 0, lease: d2.lease, base: 1, op: op(), json: saveOf('Reina', 250), sum: { name: 'Reina', lv: 5, power: 2000 } }, A2.token); assert.equal(s1.rev, 2);
  ok('switching device: the old window cannot overwrite newer progress');
  // isolation: B cannot write or read A's hero (slots are per account)
  const bo = await call('/open', { slot: 0 }, B.token); assert.equal(bo.json, null);
  await call('/save', { slot: 0, lease: bo.lease, base: 0, op: op(), json: saveOf('Paid hero', 7), sum: { name: 'Paid hero', lv: 1, power: 10, pl: 'grove', ap: { c: 'archer', d: 'jade', h: 5, g: 'fashion-wing-32', x: '<b>' } } }, B.token);
  const again2 = await call('/open', { slot: 0 }, A2.token); assert.equal(JSON.parse(again2.json).gold, 250);
  assert.equal((await call('/state', null, 'forged-token')).code, 401);
  ok('one account cannot reach another account\'s save');
  // players list = summaries only
  const pl = await call('/players', null, C.token); assert.ok(pl.players.length >= 2 && pl.players.every(p => p.json === undefined && p.name)); { const h = pl.players.find(p => p.name === 'Paid hero'); assert.equal(h.pl, 'grove'); assert.deepEqual(h.ap, { c: 'archer', d: 'jade', h: 5, g: 'fashion-wing-32' }); ok('home neighbours: place and look travel in the summary, unknown fields dropped'); } ok('rankings list: every character, summaries only');
  // bad saves
  assert.equal((await call('/save', { slot: 0, lease: again2.lease, base: 2, op: op(), json: '{"version":2}' }, A2.token)).code, 400);
  assert.equal((await call('/save', { slot: 0, lease: again2.lease, base: 2, op: op(), json: saveOf('X', 1, { pad: 'x'.repeat(700000) }) }, A2.token)).code, 413); ok('broken or oversized saves are refused');
  // suspicious jump flagged (not refused)
  const fl = await call('/save', { slot: 0, lease: again2.lease, base: 2, op: op(), json: saveOf('Reina', 250, { scales: 50000 }) }, A2.token); assert.equal(fl.rev, 3);
  assert.ok((await admin('overview')).flags.some(f => /prisms/.test(f.text))); ok('a suspicious jump is flagged for the admin');

  // Sky Rally pool: two players' damage adds up; the first kill second wins
  const ao = again2, cb = await call('/open', { slot: 0 }, C.token);
  await call('/rally', { app: 900, slot: 0, lease: ao.lease, name: 'Reina', h: 1000, j: 1 }, A2.token);
  { const st = (u, pl = 'garden') => ({ v: 1, h: 0, n: 'fake name', l: 3, pw: 5, pl, ap: { c: 'archer', d: 'jade', h: 5, x: '<b>' }, d: -1, j: 2, s: 1, t: 9, u, w: 0, evil: 1 });
    let r = await call('/place', { slot: 0, lease: ao.lease, st: st(.5) }, A2.token); assert.deepEqual(r.others, []); r = await call('/place', { slot: 0, lease: cb.lease, st: st(9) }, C.token);
    assert.equal(r.others.length, 1); const o = r.others[0]; assert.equal(o.st.u, .5); assert.equal(o.mine, false); assert.equal(o.st.evil, undefined); assert.equal(o.st.ap.x, undefined); assert.notEqual(o.st.n, 'fake name');
    r = await call('/place', { slot: 0, lease: ao.lease, st: st(0) }, A2.token); assert.equal(r.others[0].st.u, 1); r = await call('/place', { slot: 0, lease: cb.lease, st: st(0, 'grove') }, C.token); assert.deepEqual(r.others, []);
    assert.equal((await call('/place', { slot: 0, lease: 'nope', st: st(0) }, C.token)).code, 409); ok('home platform: two players see where the other one is, only in the same place, values cleaned'); }
  let rr = await call('/rally', { app: 900, slot: 0, lease: cb.lease, name: 'Third', h: 400, j: 1 }, C.token);
  assert.equal(rr.h, 1000); assert.equal(rr.joined, 1);
  rr = await call('/rally', { app: 900, slot: 0, lease: ao.lease, name: 'Reina', h: 300, j: 1 }, A2.token); assert.equal(rr.h, 400);
  rr = await call('/rally', { app: 900, slot: 0, lease: cb.lease, name: 'Third', h: 400, j: 1 }, C.token); assert.equal(rr.h, 1000, 'damage totals only rise');
  await call('/rally', { app: 900, slot: 0, lease: cb.lease, h: 2000, k: 95 }, C.token); rr = await call('/rally', { app: 900, slot: 0, lease: ao.lease, h: 1500, k: 120 }, A2.token); assert.equal(rr.k, 95);
  ok('Sky Rally: one health pool, each player\'s damage counted once, one kill time');

  // journal + active time
  await call('/save', { slot: 0, lease: cb.lease, base: 0, op: op(), json: saveOf('Third', 9), sum: { name: 'Third', lv: 1, power: 5 } }, C.token);
  await call('/ping', { slot: 0, lease: ao.lease, active: true }, A2.token); await call('/ping', { slot: 0, lease: ao.lease, active: true }, A2.token);
  const jr = await admin('journal'); assert.ok(jr.chars.length >= 3 && jr.chars[0].active.length); ok('journal: characters with day rows and active time');

  // restart: everything is still there
  await stop(); await start();
  const after = await call('/open', { slot: 0 }, A2.token); assert.equal(after.rev, 3); assert.equal(JSON.parse(after.json).gold, 250);
  assert.equal((await call('/state', null, B.token)).code, 200); ok('server restart keeps saves and sign-ins');

  // backup and restore into a separate test database
  const bk = (await admin('backup', {})).file; const bfile = path.join(DATA, 'backups', bk); assert.ok(fs.existsSync(bfile));
  const target = path.join(DATA, 'restore-test.db');
  const out = await new Promise((res, rej) => { const p = spawn(process.execPath, ['--no-warnings', path.join(ROOT, 'server/restore.mjs'), bfile, target], { stdio: ['ignore', 'pipe', 'pipe'] }); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('exit', c => c ? rej(new Error(o)) : res(o)); });
  const t = new DatabaseSync(target, { readOnly: true }); const n = t.prepare('SELECT COUNT(*) n FROM accounts').get().n, row = t.prepare('SELECT rev, json FROM chars WHERE acct=? AND slot=0').get(A.acct.id); t.close();
  assert.equal(n, 3); assert.equal(row.rev, 3); assert.equal(JSON.parse(row.json).gold, 250); assert.match(out, /Restored/);
  ok('backup restored into a separate database: accounts and saves intact');
  // rollback writes a NEW revision and drops the lease
  const rb = await admin('rollback', { acct: A.acct.id, slot: 0, rev: 2 }); assert.equal(rb.rev, 4);
  assert.equal((await call('/ping', { slot: 0, lease: after.lease }, A2.token)).ok, false);
  const ro = await call('/open', { slot: 0 }, A2.token); assert.equal(JSON.parse(ro.json).gold, 250); assert.equal(ro.rev, 4); ok('admin rollback = a new revision; the playing device must reopen');
  // chat reports reach the admin; the admin marks them checked
  assert.equal((await call('/report', { slot: 0, who: 'Kael', reason: 'rude', text: 'bad line' })).code, 401);
  assert.equal((await call('/report', { slot: 0, who: 'Kael', reason: 'rude', text: 'bad line', from: 'Reina' }, A2.token)).ok, true);
  const ov = await admin('overview'); assert.equal(ov.reports.length, 1); assert.equal(ov.reports[0].who, 'Kael'); assert.equal(ov.reports[0].reason, 'rude');
  await admin('report-done', { id: ov.reports[0].id }); assert.equal((await admin('overview')).reports[0].done, 1); ok('a chat report reaches the admin page and can be marked checked');
  // chat warnings: a report on a real player's hero -> 1 day, 3 days, a week, then for good; an AI adventurer cannot be warned
  assert.equal((await call('/report', { slot: 0, who: 'Paid hero', reason: 'harass', text: 'x' }, A2.token)).ok, true);
  const rep = (await admin('overview')).reports.find(r => r.who === 'Paid hero'); assert.ok(rep.target);
  assert.equal((await admin('chat-warn', { report: (await admin('overview')).reports.find(r => r.who === 'Kael').id })).code, 404);
  const w1 = await admin('chat-warn', { report: rep.id }); assert.equal(w1.lvl, 1); assert.ok(Math.abs(w1.until - Date.now() - 864e5) < 6e4);
  let bs = await call('/state', null, B.token); assert.equal(bs.acct.chat.lvl, 1); assert.ok(bs.acct.chat.until > Date.now());
  assert.ok(Math.abs((await admin('chat-warn', { acct: rep.target })).until - Date.now() - 3 * 864e5) < 6e4);
  assert.ok(Math.abs((await admin('chat-warn', { acct: rep.target })).until - Date.now() - 7 * 864e5) < 6e4);
  assert.equal((await admin('chat-warn', { acct: rep.target })).until, -1); assert.equal((await admin('chat-warn', { acct: rep.target })).lvl, 4);
  assert.equal((await call('/state', null, B.token)).acct.chat.until, -1);
  await admin('chat-lift', { acct: rep.target }); bs = await call('/state', null, B.token); assert.equal(bs.acct.chat.until, 0); assert.equal(bs.acct.chat.lvl, 4);
  await admin('chat-lift', { acct: rep.target, forgive: true }); assert.equal((await call('/state', null, B.token)).acct.chat.lvl, 0);
  ok('chat warnings: 1 day, 3 days, a week, then for good; AI cannot be warned; lift and forgive');
  // fair review: a second report from the same reporter the same day counts once; the filter marks clean and rude lines; No violation counts against the reporter
  assert.equal((await call('/report', { slot: 0, who: 'Paid hero', reason: 'rude', text: 'hello there' }, A2.token)).dup, true);
  assert.equal((await call('/report', { slot: 0, who: 'Third', reason: 'rude', text: 'ты сука' }, A2.token)).ok, true);
  assert.equal((await call('/report', { slot: 0, who: 'Third', reason: 'rude', text: 'have a nice day' }, B.token)).ok, true);
  let o4 = await admin('overview'); const tr = o4.reports.filter(r => r.who === 'Third'), rd = tr.find(r => r.rude), cl = tr.find(r => !r.rude);
  assert.ok(rd && cl); assert.equal(rd.by, 2); assert.equal((o4.accts.find(a => a.name === 'Helen Free') || {}).terms, 1);
  await admin('report-done', { id: cl.id, verdict: 'dismissed' }); o4 = await admin('overview');
  const cl2 = o4.reports.find(r => r.id === cl.id); assert.equal(cl2.verdict, 'dismissed'); assert.equal(cl2.rep.d, 1);
  ok('fair review: one report per reporter a day, rude / clean lines marked, No violation counts against the reporter, rules version kept');
  // automatic warning (free rules): 3 independent players a day -> next step by itself; one guild counts once; unfair reporters and 'other' do not count
  const mk = async (name, hero, guild) => {
    const code = (await admin('invite', { mode: 'extra' })).invite, acc = await call('/redeem', { invite: code, name, pass: 'password-x1', terms: 1 });
    const o = await call('/open', { slot: 0, device: 'pc' }, acc.token);
    await call('/save', { slot: 0, lease: o.lease, base: 0, op: op(), json: saveOf(hero, 1, guild ? { guild: { id: guild, name: guild } } : {}), sum: { name: hero, lv: 2, power: 10 } }, acc.token);
    return acc;
  };
  const T = await mk('Target acc', 'Mirabel'), R1 = await mk('Rep one', 'Ash', 'dawn'), R2 = await mk('Rep two', 'Birch', 'dawn'), R3 = await mk('Rep three', 'Cedar'), R4 = await mk('Rep four', 'Dune'), R5 = await mk('Rep five', 'Elm');
  const rpt = (acc, reason = 'harass', who = 'Mirabel') => call('/report', { slot: 0, who, reason, text: 'you are useless, leave' }, acc.token);
  assert.equal((await rpt(R1)).auto, undefined); assert.equal((await rpt(R2)).auto, undefined); assert.equal((await rpt(R3)).auto, undefined);
  assert.equal((await call('/state', null, T.token)).acct.chat.lvl, 0); ok('two reporters of one guild + one other = 2 groups: no automatic warning');
  assert.equal((await rpt(R5, 'other')).auto, undefined); ok("a report for 'something else' never counts toward an automatic warning");
  // an unfair reporter (3 of 3 reports found without reason) does not count
  const U = await mk('Rep unfair', 'Fern');
  for (const w of ['Ash', 'Birch', 'Cedar']) { await rpt(U, 'rude', w); const id = (await admin('overview')).reports.find(r => r.who === w && r.account === 'Rep unfair').id; await admin('report-done', { id, verdict: 'dismissed' }); }
  assert.equal((await rpt(U)).auto, undefined); ok('a reporter who often reports without reason does not count');
  const a4 = await rpt(R4); assert.equal(a4.auto, true);
  let ts = await call('/state', null, T.token); assert.equal(ts.acct.chat.lvl, 1); assert.ok(ts.acct.chat.until > Date.now());
  let ovA = await admin('overview'); assert.ok(ovA.reports.filter(r => r.who === 'Mirabel' && r.verdict === 'auto').length >= 3);
  ok('3 independent players in a day: the next chat step comes by itself (1 day)');
  const R6 = await mk('Rep six', 'Gale'); assert.equal((await rpt(R6)).auto, undefined); assert.equal((await call('/state', null, T.token)).acct.chat.lvl, 1);
  ok('no second automatic step while the block runs (one a day)');
  await admin('auto-undo', { report: ovA.reports.find(r => r.verdict === 'auto').id });
  ts = await call('/state', null, T.token); assert.equal(ts.acct.chat.lvl, 0); assert.equal(ts.acct.chat.until, 0);
  assert.ok((await admin('overview')).reports.filter(r => r.who === 'Mirabel' && r.verdict === 'dismissed').length >= 3); ok('admin Undo: the step goes back, the reports count against their reporters');
  // game files are served with the server tag
  const html = await (await fetch(base + '/')).text(); assert.match(html, /window\.WOW_SERVER=/); assert.match(html, /online\.js/);
  assert.equal((await fetch(base + '/../server/data/wow.db')).status !== 200, true); ok('game page carries the server tag; nothing outside src is served');
  console.log(`\n${pass} checks passed`);
} finally { await stop(); fs.rmSync(DATA, { recursive: true, force: true }); }
