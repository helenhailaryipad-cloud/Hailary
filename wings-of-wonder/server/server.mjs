// Wings of Wonder closed test server (2026-12-22).
// One Node process, no npm packages: node:http + node:sqlite (Node 22.13+). It serves the game files from ../src and the API:
// - closed accounts: an admin makes one-time invite links; each invite creates one account with a password the player chooses.
//   Several accounts can be signed in at once on different devices; signing into one never signs out another.
// - characters: up to 3 per account. The PRIMARY save is the row in this database (`chars.json`); the browser keeps only a cache.
//   Every save carries the revision it was based on (`base`), a one-time operation id (`op`) and the character's lease:
//   * one active session per character: opening a character on a device takes a new lease; the old device's next save or ping
//     is refused ('lease') and its window stops sending;
//   * a retried request with the same `op` returns the first answer (no double write);
//   * a write based on an old revision is refused ('stale').
// - shared world: one server opening time (`srv`: the same server day and the same bots for everyone), server clock, the
//   list of characters for rankings, the Sky Rally boss pool (players' damage summed per appearance).
// - test journal: the per-day rows each save carries (S.tlog) + active time counted from pings, read by the admin page.
// - backups: VACUUM INTO data/backups every 6 h (and before a schema migration), the last 40 kept; restore with restore.mjs.
// WHAT IT DOES NOT DO (honest): battles, gacha draws, rewards and purchases are still decided by the game code in the browser;
// the server stores and orders the results, refuses old / foreign / duplicate writes and flags suspicious jumps for the admin.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : process.env[k.toUpperCase()] ?? d; };
const PORT = Number(arg('port', 8080));
const DATA = path.resolve(arg('data', path.join(HERE, 'data')));
const SRC = path.resolve(arg('src', path.join(HERE, '..', 'src')));
// the game's own rude-word filter (src/profanity.js), also for account names
const PROF = (() => { try { const box = {}; vm.runInNewContext(fs.readFileSync(path.join(SRC, 'profanity.js'), 'utf8'), box); return box.Profanity || null; } catch { return null; } })();
const ADMIN_KEY = process.env.ADMIN_KEY || '';            // set on the host, never in the code
const ORIGINS = (process.env.ALLOW_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const BACKUP_EVERY = Number(process.env.BACKUP_HOURS || 6) * 36e5, BACKUP_KEEP = Number(process.env.BACKUP_KEEP || 40);
const LIMITS = { body: 900_000, save: 600_000, chars: 3, hist: 30, nameMin: 3, nameMax: 20, passMin: 8 };
const BOTS = 48;
fs.mkdirSync(path.join(DATA, 'backups'), { recursive: true });
const DB_FILE = path.join(DATA, 'wow.db');

// ---------------------------------------------------------------------------------------------------------------- database
const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
db.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)');
const metaGet = k => db.prepare('SELECT v FROM meta WHERE k=?').get(k)?.v;
const metaSet = (k, v) => db.prepare('INSERT INTO meta (k,v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k, String(v));
// Schema migrations: append only, never edit an old one. A backup is taken before migrating a database that holds data.
const MIGRATIONS = [
  `CREATE TABLE accounts (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, pass TEXT NOT NULL, mode TEXT NOT NULL, created INTEGER NOT NULL, note TEXT DEFAULT '');
   CREATE TABLE invites (code TEXT PRIMARY KEY, mode TEXT NOT NULL, created INTEGER NOT NULL, used_by INTEGER, used_at INTEGER, note TEXT DEFAULT '');
   CREATE TABLE sessions (tok TEXT PRIMARY KEY, acct INTEGER NOT NULL REFERENCES accounts(id), created INTEGER NOT NULL, seen INTEGER NOT NULL, device TEXT DEFAULT '');
   CREATE TABLE chars (acct INTEGER NOT NULL REFERENCES accounts(id), slot INTEGER NOT NULL, rev INTEGER NOT NULL DEFAULT 0, json TEXT, lease TEXT, lease_at INTEGER, device TEXT DEFAULT '', updated INTEGER, summary TEXT DEFAULT '{}', ver TEXT DEFAULT '', PRIMARY KEY (acct, slot));
   CREATE TABLE ops (acct INTEGER NOT NULL, slot INTEGER NOT NULL, op TEXT NOT NULL, rev INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (acct, slot, op));
   CREATE TABLE hist (acct INTEGER NOT NULL, slot INTEGER NOT NULL, rev INTEGER NOT NULL, json TEXT NOT NULL, at INTEGER NOT NULL, ver TEXT DEFAULT '', PRIMARY KEY (acct, slot, rev));
   CREATE TABLE flags (id INTEGER PRIMARY KEY, acct INTEGER, slot INTEGER, at INTEGER NOT NULL, text TEXT NOT NULL);
   CREATE TABLE active (acct INTEGER NOT NULL, slot INTEGER NOT NULL, day INTEGER NOT NULL, ms INTEGER NOT NULL DEFAULT 0, last INTEGER, PRIMARY KEY (acct, slot, day));
   CREATE TABLE rally (app INTEGER NOT NULL, acct INTEGER NOT NULL, slot INTEGER NOT NULL, name TEXT, h REAL NOT NULL DEFAULT 0, j INTEGER NOT NULL DEFAULT 0, k INTEGER, at INTEGER NOT NULL, PRIMARY KEY (app, acct, slot));
   CREATE TABLE notes (id INTEGER PRIMARY KEY, at INTEGER NOT NULL, ver TEXT, text TEXT NOT NULL);`,
  // 2: player reports from the chat (who, why, the line); the admin page lists them
  `CREATE TABLE reports (id INTEGER PRIMARY KEY, at INTEGER NOT NULL, acct INTEGER, slot INTEGER, reporter TEXT, who TEXT NOT NULL, reason TEXT NOT NULL, text TEXT DEFAULT '', done INTEGER NOT NULL DEFAULT 0);`,
  // 3: chat warnings from checked reports: level 1 = 1 day, 2 = 3 days, 3 = a week, 4 = closed for good (chat_until -1)
  `ALTER TABLE accounts ADD COLUMN chat_lvl INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE accounts ADD COLUMN chat_until INTEGER NOT NULL DEFAULT 0;`,
  // 4: the rules version each account accepted; a fair look at every report (did the line really break a rule, the admin's verdict)
  `ALTER TABLE accounts ADD COLUMN terms INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE accounts ADD COLUMN terms_at INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE reports ADD COLUMN rude INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE reports ADD COLUMN contact INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE reports ADD COLUMN verdict TEXT NOT NULL DEFAULT '';`
];
function migrate() {
  const have = Number(metaGet('schema') || 0);
  if (have >= MIGRATIONS.length) return;
  const hasData = have > 0;
  if (hasData) backup('pre-migrate-' + have + '-to-' + MIGRATIONS.length);
  for (let i = have; i < MIGRATIONS.length; i++) {
    db.exec('BEGIN');
    try { db.exec(MIGRATIONS[i]); metaSet('schema', i + 1); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
}
// Backups: a consistent copy of the whole database (VACUUM INTO works while the server runs).
function backup(tag = 'auto') {
  const file = path.join(DATA, 'backups', 'wow-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + tag.replace(/[^a-z0-9-]/gi, '') + '.db');
  db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  metaSet('backup_at', Date.now());
  const all = fs.readdirSync(path.join(DATA, 'backups')).filter(f => f.endsWith('.db')).sort();
  for (const f of all.slice(0, Math.max(0, all.length - BACKUP_KEEP))) try { fs.unlinkSync(path.join(DATA, 'backups', f)); } catch { }
  return path.basename(file);
}
migrate();
if (!metaGet('srv')) metaSet('srv', Date.now());   // the shared server opens when the database is made
if (!metaGet('backup_at') || Date.now() - Number(metaGet('backup_at')) > BACKUP_EVERY) { try { backup('start'); } catch (e) { console.error('backup failed', e.message); } }
setInterval(() => { try { backup('auto'); } catch (e) { console.error('backup failed', e.message); } }, Math.min(BACKUP_EVERY, 2 ** 31 - 1)).unref();

// ---------------------------------------------------------------------------------------------------------------- helpers
const now = () => Date.now();
const day = (t = now()) => Math.floor(t / 864e5);
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const rid = (n = 24) => crypto.randomBytes(n).toString('base64url');
function hashPass(p, salt = rid(16)) { return salt + ':' + crypto.scryptSync(p, salt, 32).toString('hex'); }
function checkPass(p, stored) { const [salt, h] = String(stored).split(':'); const a = Buffer.from(crypto.scryptSync(p, salt, 32).toString('hex')), b = Buffer.from(h || ''); return a.length === b.length && crypto.timingSafeEqual(a, b); }
const MODES = ['free', 'paid', 'extra'];
// Chat warnings (checked reports): the player still reads the chat but cannot write anywhere (Globe, guild, private) until it ends.
const CHAT_BAN_DAYS = [1, 3, 7], CHAT_BAN_MAX = CHAT_BAN_DAYS.length + 1;
function chatBan(acct) {
  const a = db.prepare('SELECT chat_lvl, chat_until FROM accounts WHERE id=?').get(acct); if (!a) return { lvl: 0, until: 0 };
  return { lvl: a.chat_lvl, until: a.chat_until === -1 || a.chat_until > now() ? a.chat_until : 0 };
}
function chatWarn(acct) {
  const a = db.prepare('SELECT chat_lvl FROM accounts WHERE id=?').get(acct); if (!a) fail(404, 'No such account');
  const lvl = Math.min(CHAT_BAN_MAX, a.chat_lvl + 1), until = lvl > CHAT_BAN_DAYS.length ? -1 : now() + CHAT_BAN_DAYS[lvl - 1] * 864e5;
  db.prepare('UPDATE accounts SET chat_lvl=?, chat_until=? WHERE id=?').run(lvl, until, acct);
  return { lvl, until };
}
// the account behind a reported hero name (null for an AI adventurer)
function acctOfHero(name) {
  for (const r of db.prepare('SELECT acct, summary FROM chars WHERE rev>0').all()) if (summaryOf(r).name === name) return r.acct;
  return null;
}
// Automatic chat warning (free rules, no AI): a player is warned only when at least AUTO_NEED independent players report the same hero
// within a day. Independent = different accounts AND not in the same guild (reporters whose heroes share a guild count as one, so a guild
// cannot pile on someone); only reporters with a clean record count (not 'often reports without reason'); reason 'other' never counts.
// At most one automatic step a day per player and none while a block is running. Everything else waits for the admin.
const AUTO_NEED = 3, AUTO_REASONS = ['rude', 'harass', 'spam', 'scam'];
function guildsOf(acct) {
  const out = new Set();
  for (const r of db.prepare('SELECT json FROM chars WHERE acct=? AND rev>0').all(acct)) {
    try { const g = JSON.parse(r.json || '{}').guild; if (g && (g.id || g.name)) out.add(String(g.id || '') + '|' + String(g.name || '').toLowerCase()); } catch { }
  }
  return out;
}
function fairReporter(acct) { const r = db.prepare("SELECT COUNT(*) n, SUM(verdict='dismissed') d FROM reports WHERE acct=?").get(acct); const d = r.d || 0; return !(d >= 3 && d * 2 >= r.n); }
function autoReview(who) {
  const target = acctOfHero(who); if (!target) return null;
  const ban = chatBan(target); if (ban.until) return null;
  const since = now() - 864e5;
  if (db.prepare("SELECT 1 FROM reports WHERE who=? AND verdict='auto' AND at>?").get(who, since)) return null;
  const rows = db.prepare('SELECT id, acct, reason FROM reports WHERE who=? AND at>? AND done=0').all(who, since)
    .filter(r => r.acct && r.acct !== target && AUTO_REASONS.includes(r.reason) && fairReporter(r.acct));
  // group reporters: one group per account, merged when their heroes share a guild
  const groups = [];
  for (const acct of [...new Set(rows.map(r => r.acct))]) {
    const gs = guildsOf(acct), hit = groups.find(g => [...gs].some(x => g.guilds.has(x)));
    if (hit) { hit.accts.add(acct); gs.forEach(x => hit.guilds.add(x)); } else groups.push({ accts: new Set([acct]), guilds: gs });
  }
  if (groups.length < AUTO_NEED) return null;
  const w = chatWarn(target);
  const ids = rows.map(r => r.id); db.prepare(`UPDATE reports SET done=1, verdict='auto' WHERE id IN (${ids.map(() => '?').join(',')})`).run(...ids);
  return w;
}
const tx = fn => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { try { db.exec('ROLLBACK'); } catch { } throw e; } };
class Http extends Error { constructor(code, msg, extra) { super(msg); this.code = code; this.extra = extra; } }
const fail = (code, msg, extra) => { throw new Http(code, msg, extra); };
const BUILD = (() => { try { return sha(fs.readFileSync(path.join(SRC, 'app.js'))).slice(0, 10); } catch { return 'dev'; } })();

function auth(req) {
  const h = req.headers.authorization || ''; const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!tok) fail(401, 'Not signed in');
  const s = db.prepare('SELECT s.acct, a.name, a.mode FROM sessions s JOIN accounts a ON a.id=s.acct WHERE s.tok=?').get(sha(tok));
  if (!s) fail(401, 'Session ended');
  db.prepare('UPDATE sessions SET seen=? WHERE tok=? AND seen<?').run(now(), sha(tok), now() - 20e3);
  return { id: s.acct, name: s.name, mode: s.mode };
}
function adminOk(req) { if (!ADMIN_KEY) fail(403, 'Admin key is not set on the server'); const k = req.headers['x-admin-key'] || ''; const a = Buffer.from(sha(String(k))), b = Buffer.from(sha(ADMIN_KEY)); if (!crypto.timingSafeEqual(a, b)) fail(403, 'Wrong admin key'); }
const slotOf = v => { const n = Number(v); if (!Number.isInteger(n) || n < 0 || n >= LIMITS.chars) fail(400, 'Bad slot'); return n; };
const charRow = (acct, slot) => db.prepare('SELECT * FROM chars WHERE acct=? AND slot=?').get(acct, slot);
const summaryOf = r => { try { return JSON.parse(r.summary || '{}'); } catch { return {}; } };
function leaseOk(acct, slot, lease) { const r = charRow(acct, slot); if (!r || !lease || r.lease !== lease) fail(409, 'This hero is open on another device', { why: 'lease', device: r?.device || '' }); return r; }
// The look other players see on their home screen: short plain ids only (the game checks them against its own lists).
function cleanLook(a) {
  if (!a || typeof a !== 'object') return null; const out = {};
  for (const k of ['c', 'd', 'h', 'w', 'g', 'l', 'm']) if (a[k] !== undefined && /^[a-z0-9_-]{1,24}$/.test(String(a[k]))) out[k] = typeof a[k] === 'number' ? a[k] : String(a[k]);
  return out.c ? out : null;
}
const PLACE = new Map();
function cleanPlace(s) {
  if (!s || typeof s !== 'object' || s.v !== 1 || !/^[a-z]{1,12}$/.test(s.pl || '')) return null; const n = (x, a, b) => Number.isFinite(+x) ? Math.max(a, Math.min(b, +x)) : a > 0 ? a : 0, ap = cleanLook(s.ap); if (!ap) return null;
  return { v: 1, h: n(s.h, 0, 8) | 0, n: String(s.n || '').slice(0, 24), l: Math.round(n(s.l, 1, 2000)), pw: Math.round(n(s.pw, 0, 1e16)), pl: s.pl, ap, d: s.d < 0 ? -1 : 1, j: n(s.j, 0, 1e6) | 0, s: Number.isInteger(s.s) ? Math.max(-1, Math.min(20, s.s)) : -1, t: n(s.t, 0, 1e15), u: n(s.u, -1, 1), w: n(s.w, -1, 1) };
}
function cleanSummary(s) {
  s = s && typeof s === 'object' ? s : {};
  const num = (x, max) => Number.isFinite(+x) ? Math.max(0, Math.min(max, Math.round(+x))) : 0;
  return { name: String(s.name || '').slice(0, 24), cls: String(s.cls || 'archer').slice(0, 12), lv: num(s.lv, 2000), power: num(s.power, 1e16), look: s.look ? String(s.look).slice(0, 24) : undefined, clears: num(s.clears, 1e9), defenses: num(s.defenses, 1e9), merge: num(s.merge, 1e9),
    ...(/^[a-z]{1,12}$/.test(s.pl || '') ? { pl: s.pl } : {}), ...(cleanLook(s.ap) ? { ap: cleanLook(s.ap) } : {}) };
}
// A save is a JSON object of the game's save format. Checked here: shape, size, version. Suspicious jumps are only flagged.
function checkSave(json, prev) {
  if (typeof json !== 'string' || json.length > LIMITS.save) fail(413, 'Save too large');
  let s; try { s = JSON.parse(json); } catch { fail(400, 'Save is not JSON'); }
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.version !== 1 || typeof s.name !== 'string') fail(400, 'Not a Wings of Wonder save');
  const flags = [];
  if (prev) { let p = null; try { p = JSON.parse(prev); } catch { }
    if (p) for (const [k, lim, name] of [['scales', 20000, 'prisms'], ['gold', 5e8, 'gold'], ['pearls', 2e7, 'Moon Pearls']]) { const d = (s[k] || 0) - (p[k] || 0); if (d > lim) flags.push(`+${d} ${name} in one save`); }
    if (p && (s.xp || 0) < (p.xp || 0) - 1) flags.push('EXP went down');
  }
  return { s, flags };
}

// ---------------------------------------------------------------------------------------------------------------- API
const routes = {
  // the shared world: server clock, server opening, bots, build
  'GET /api/world': () => ({ now: now(), srv: Number(metaGet('srv')), bots: BOTS, build: BUILD }),
  'POST /api/redeem': (req, b) => {
    const code = String(b.invite || '').trim(), name = String(b.name || '').trim(), pass = String(b.pass || '');
    if (!/^[\p{L}\p{N} _-]+$/u.test(name) || name.length < LIMITS.nameMin || name.length > LIMITS.nameMax) fail(400, `Name: ${LIMITS.nameMin}-${LIMITS.nameMax} letters or digits`);
    if (PROF && PROF.bad(name)) fail(400, 'This name is not allowed');
    if (pass.length < LIMITS.passMin) fail(400, `Password: at least ${LIMITS.passMin} characters`);
    if (!(Number(b.terms) >= 1)) fail(400, 'Accept the Community rules, Terms of Use and Privacy Policy first');
    return tx(() => {
      const inv = db.prepare('SELECT * FROM invites WHERE code=?').get(sha(code));
      if (!inv || inv.used_by) fail(403, 'This invite is not valid or was already used');
      if (db.prepare('SELECT 1 FROM accounts WHERE name=?').get(name)) fail(409, 'This name is taken');
      const id = Number(db.prepare('INSERT INTO accounts (name, pass, mode, created, note) VALUES (?,?,?,?,?)').run(name, hashPass(pass), inv.mode, now(), inv.note || '').lastInsertRowid);
      db.prepare('UPDATE invites SET used_by=?, used_at=? WHERE code=?').run(id, now(), sha(code));
      db.prepare('UPDATE accounts SET terms=?, terms_at=? WHERE id=?').run(Math.min(99, Number(b.terms) || 0), now(), id);
      const tok = rid(); db.prepare('INSERT INTO sessions (tok, acct, created, seen, device) VALUES (?,?,?,?,?)').run(sha(tok), id, now(), now(), String(b.device || '').slice(0, 60));
      return { token: tok, acct: { id, name, mode: inv.mode } };
    });
  },
  'POST /api/login': (req, b) => {
    const a = db.prepare('SELECT * FROM accounts WHERE name=?').get(String(b.name || '').trim());
    if (!a || !checkPass(String(b.pass || ''), a.pass)) fail(403, 'Wrong name or password');
    if (Number(b.terms) > (a.terms || 0)) db.prepare('UPDATE accounts SET terms=?, terms_at=? WHERE id=?').run(Math.min(99, Number(b.terms)), now(), a.id);
    const tok = rid(); db.prepare('INSERT INTO sessions (tok, acct, created, seen, device) VALUES (?,?,?,?,?)').run(sha(tok), a.id, now(), now(), String(b.device || '').slice(0, 60));
    return { token: tok, acct: { id: a.id, name: a.name, mode: a.mode } };
  },
  'POST /api/logout': req => { const tok = (req.headers.authorization || '').slice(7); db.prepare('DELETE FROM sessions WHERE tok=?').run(sha(tok)); return { ok: true }; },
  // account + its characters (summaries only)
  'GET /api/state': req => {
    const a = auth(req);
    const chars = db.prepare('SELECT slot, rev, updated, summary, device, lease_at FROM chars WHERE acct=? ORDER BY slot').all(a.id).map(r => ({ slot: r.slot, rev: r.rev, updated: r.updated, sum: summaryOf(r) }));
    return { acct: { ...a, chat: chatBan(a.id) }, chars, world: routes['GET /api/world']() };
  },
  // open a character on this device: a new lease (the previous device stops), and its save
  'POST /api/open': (req, b) => {
    const a = auth(req), slot = slotOf(b.slot), lease = rid(12), device = String(b.device || '').slice(0, 60);
    return tx(() => {
      let r = charRow(a.id, slot);
      if (!r) db.prepare('INSERT INTO chars (acct, slot, rev, json, lease, lease_at, device, updated) VALUES (?,?,0,NULL,?,?,?,?)').run(a.id, slot, lease, now(), device, now());
      else db.prepare('UPDATE chars SET lease=?, lease_at=?, device=? WHERE acct=? AND slot=?').run(lease, now(), device, a.id, slot);
      r = charRow(a.id, slot);
      return { lease, rev: r.rev, json: r.json, mode: a.mode, srv: Number(metaGet('srv')), now: now() };
    });
  },
  // write a save. Idempotent by `op`; refused when another device holds the hero or when based on an old revision.
  'POST /api/save': (req, b) => {
    const a = auth(req), slot = slotOf(b.slot), op = String(b.op || '');
    if (!/^[A-Za-z0-9_-]{8,40}$/.test(op)) fail(400, 'Bad operation id');
    return tx(() => {
      const done = db.prepare('SELECT rev FROM ops WHERE acct=? AND slot=? AND op=?').get(a.id, slot, op);
      if (done) return { rev: done.rev, repeat: true };
      const r = leaseOk(a.id, slot, b.lease);
      if (Number(b.base) !== r.rev) fail(409, 'A newer save is on the server', { why: 'stale', rev: r.rev });
      const { s, flags } = checkSave(b.json, r.json);
      const rev = r.rev + 1, t = now(), sum = cleanSummary(b.sum), ver = String(b.ver || '').slice(0, 20);
      db.prepare('UPDATE chars SET rev=?, json=?, updated=?, summary=?, ver=? WHERE acct=? AND slot=?').run(rev, b.json, t, JSON.stringify(sum), ver, a.id, slot);
      db.prepare('INSERT INTO ops (acct, slot, op, rev, at) VALUES (?,?,?,?,?)').run(a.id, slot, op, rev, t);
      db.prepare('INSERT INTO hist (acct, slot, rev, json, at, ver) VALUES (?,?,?,?,?,?)').run(a.id, slot, rev, b.json, t, ver);
      db.prepare('DELETE FROM hist WHERE acct=? AND slot=? AND rev<=?').run(a.id, slot, rev - LIMITS.hist);
      db.prepare('DELETE FROM ops WHERE at<?').run(t - 3 * 864e5);
      for (const f of flags) db.prepare('INSERT INTO flags (acct, slot, at, text) VALUES (?,?,?,?)').run(a.id, slot, t, f);
      void s; return { rev };
    });
  },
  // still holding the hero? Counts active time (a ping every ~20 s while the page is visible).
  'POST /api/ping': (req, b) => {
    const a = auth(req), slot = slotOf(b.slot); const r = charRow(a.id, slot);
    if (!r || r.lease !== b.lease) return { ok: false, why: 'lease', device: r?.device || '', now: now() };
    if (b.active) {
      const d = day(), t = now(), row = db.prepare('SELECT * FROM active WHERE acct=? AND slot=? AND day=?').get(a.id, slot, d);
      const add = row?.last && t - row.last < 90e3 ? t - row.last : 0;
      if (row) db.prepare('UPDATE active SET ms=ms+?, last=? WHERE acct=? AND slot=? AND day=?').run(add, t, a.id, slot, d);
      else db.prepare('INSERT INTO active (acct, slot, day, ms, last) VALUES (?,?,?,0,?)').run(a.id, slot, d, t);
    }
    return { ok: true, now: now(), chat: chatBan(a.id) };
  },
  // every character on the server (all accounts), for the rankings: summaries only, never saves
  'GET /api/players': req => {
    const a = auth(req), t = now();
    return { players: db.prepare('SELECT c.acct, c.slot, c.summary, c.updated, c.lease_at, a.name AS account, (SELECT MAX(last) FROM active x WHERE x.acct=c.acct AND x.slot=c.slot) AS last FROM chars c JOIN accounts a ON a.id=c.acct WHERE c.rev>0').all()
      .map(r => ({ id: r.acct + ':' + r.slot, mine: r.acct === a.id, slot: r.slot, account: r.account, online: !!r.last && t - r.last < 90e3, updated: r.updated, ...summaryOf(r) })) };
  },
  // The home platform: where each hero is right now (kept in memory only, gone after 9 s of silence). The answer = everybody else there.
  'POST /api/place': (req, b) => {
    const a = auth(req), slot = slotOf(b.slot), t = now(); leaseOk(a.id, slot, b.lease); const st = cleanPlace(b.st), id = a.id + ':' + slot;
    if (st) { st.n = String(summaryOf(charRow(a.id, slot)).name || 'Traveller').slice(0, 24); PLACE.set(id, { at: t, acct: a.id, st }); } for (const [k, v] of PLACE) if (t - v.at > 9000) PLACE.delete(k);
    return { others: st ? [...PLACE].filter(([k, v]) => k !== id && v.st.pl === st.pl).slice(0, 40).map(([k, v]) => ({ id: k, mine: v.acct === a.id, st: v.st })) : [] };
  },
  // Sky Rally: one health pool per appearance. Each fighter reports its own running damage total (only ever raised); the reply
  // is everyone else's damage and how many gathered, so every device takes the same amount off the same boss.
  'POST /api/rally': (req, b) => {
    const a = auth(req), slot = slotOf(b.slot), app = Number(b.app);
    if (!Number.isInteger(app) || app < 0) fail(400, 'Bad appearance');
    leaseOk(a.id, slot, b.lease);
    const name = String(b.name || '').slice(0, 24), h = Math.max(0, Number(b.h) || 0), j = b.j ? 1 : 0, k = Number.isInteger(b.k) && b.k >= 0 ? b.k : null;
    tx(() => {
      const r = db.prepare('SELECT * FROM rally WHERE app=? AND acct=? AND slot=?').get(app, a.id, slot);
      if (!r) db.prepare('INSERT INTO rally (app, acct, slot, name, h, j, k, at) VALUES (?,?,?,?,?,?,?,?)').run(app, a.id, slot, name, h, j, k, now());
      else db.prepare('UPDATE rally SET name=?, h=MAX(h,?), j=MAX(j,?), k=CASE WHEN k IS NULL THEN ? WHEN ? IS NULL THEN k ELSE MIN(k,?) END, at=? WHERE app=? AND acct=? AND slot=?').run(name, h, j, k, k, k, now(), app, a.id, slot);
      db.prepare('DELETE FROM rally WHERE at<?').run(now() - 3 * 864e5);
    });
    const all = db.prepare('SELECT acct, slot, name, h, j, k, at FROM rally WHERE app=?').all(app), others = all.filter(r => !(r.acct === a.id && r.slot === slot));
    const ks = all.map(r => r.k).filter(x => x != null);
    return { others: others.map(r => ({ name: r.name, h: r.h, j: r.j, live: now() - r.at < 15e3 })), h: others.reduce((n, r) => n + r.h, 0), joined: others.filter(r => r.j).length, k: ks.length ? Math.min(...ks) : null };
  },
  // A report from the chat: kept for the admin (at most 30 a day per account); the client blocks the player at once.
  'POST /api/report': (req, b) => {
    const a = auth(req), slot = slotOf(b.slot), reasons = ['rude', 'harass', 'spam', 'scam', 'other'];
    const reason = reasons.includes(b.reason) ? b.reason : 'other', who = String(b.who || '').slice(0, 40), text = String(b.text || '').slice(0, 200);
    if (!who) fail(400, 'Who is reported?');
    if (db.prepare('SELECT COUNT(*) n FROM reports WHERE acct=? AND at>?').get(a.id, now() - 864e5).n >= 30) fail(429, 'Too many reports today');
    // one report per reporter and player a day: a pile of reports from one account counts once
    if (db.prepare('SELECT 1 FROM reports WHERE acct=? AND who=? AND at>?').get(a.id, who, now() - 864e5)) return { ok: true, dup: true };
    // the filter's own look at the line: did it really carry rude words or contacts (shown to the admin beside the report)
    const rude = PROF && PROF.bad(text) ? 1 : 0, contact = PROF && PROF.contact(text) ? 1 : 0;
    db.prepare('INSERT INTO reports (at, acct, slot, reporter, who, reason, text, rude, contact) VALUES (?,?,?,?,?,?,?,?,?)').run(now(), a.id, slot, String(b.from || a.name).slice(0, 40), who, reason, text, rude, contact);
    const auto = autoReview(who);
    return { ok: true, ...(auto ? { auto: true } : {}) };
  },
  // ---------------------------------------------------------------------------------------------------------- admin (test management, separate from game accounts)
  'GET /api/admin/overview': req => {
    adminOk(req);
    const accts = db.prepare('SELECT id, name, mode, created, note, chat_lvl, chat_until, terms, terms_at FROM accounts ORDER BY id').all();
    const invites = db.prepare('SELECT mode, created, used_by, used_at, note FROM invites ORDER BY created DESC LIMIT 30').all();
    const chars = db.prepare('SELECT acct, slot, rev, updated, summary, device, ver FROM chars ORDER BY acct, slot').all().map(r => ({ ...r, summary: summaryOf(r) }));
    const flags = db.prepare('SELECT * FROM flags ORDER BY id DESC LIMIT 50').all();
    const backups = fs.readdirSync(path.join(DATA, 'backups')).filter(f => f.endsWith('.db')).sort().reverse().map(f => ({ f, size: fs.statSync(path.join(DATA, 'backups', f)).size }));
    const notes = db.prepare('SELECT * FROM notes ORDER BY id DESC LIMIT 50').all();
    const weekAgo = now() - 7 * 864e5;
    const reports = db.prepare('SELECT r.*, a.name AS account FROM reports r LEFT JOIN accounts a ON a.id=r.acct ORDER BY r.done, r.id DESC LIMIT 100').all().map(r => ({ ...r, target: acctOfHero(r.who),
      // how many different accounts reported this player this week (many at once with a clean line = maybe a pile-on)
      by: db.prepare('SELECT COUNT(DISTINCT acct) n FROM reports WHERE who=? AND at>?').get(r.who, weekAgo).n,
      // the reporter's record: all their reports and how many the admin found had no violation
      rep: db.prepare("SELECT COUNT(*) n, SUM(verdict='dismissed') d FROM reports WHERE acct=?").get(r.acct) }));
    return { now: now(), srv: Number(metaGet('srv')), build: BUILD, schema: Number(metaGet('schema')), accts, invites, chars, flags, backups, notes, reports };
  },
  'POST /api/admin/invite': (req, b) => {
    adminOk(req); const mode = MODES.includes(b.mode) ? b.mode : 'free', code = rid(9);
    db.prepare('INSERT INTO invites (code, mode, created, note) VALUES (?,?,?,?)').run(sha(code), mode, now(), String(b.note || '').slice(0, 60));
    return { invite: code, mode };
  },
  'POST /api/admin/mode': (req, b) => { adminOk(req); if (!MODES.includes(b.mode)) fail(400, 'Bad mode'); db.prepare('UPDATE accounts SET mode=? WHERE id=?').run(b.mode, Number(b.acct)); return { ok: true }; },
  'POST /api/admin/password': (req, b) => { adminOk(req); const p = String(b.pass || ''); if (p.length < LIMITS.passMin) fail(400, 'Password too short'); db.prepare('UPDATE accounts SET pass=? WHERE id=?').run(hashPass(p), Number(b.acct)); db.prepare('DELETE FROM sessions WHERE acct=?').run(Number(b.acct)); return { ok: true }; },
  'POST /api/admin/backup': req => { adminOk(req); return { file: backup('manual') }; },
  'POST /api/admin/report-done': (req, b) => { adminOk(req); db.prepare('UPDATE reports SET done=1, verdict=? WHERE id=?').run(b.verdict === 'dismissed' ? 'dismissed' : 'checked', Number(b.id) || 0); return { ok: true }; },
  // next chat warning for a reported player (by report or by account); marks the report checked
  'POST /api/admin/chat-warn': (req, b) => {
    adminOk(req); let acct = Number(b.acct) || 0;
    if (b.report) { const r = db.prepare('SELECT * FROM reports WHERE id=?').get(Number(b.report)); if (!r) fail(404, 'No such report'); acct = acctOfHero(r.who); if (!acct) fail(404, 'No player account has that hero (an AI adventurer)'); db.prepare("UPDATE reports SET done=1, verdict='warned' WHERE id=?").run(r.id); }
    return chatWarn(acct);
  },
  // undo an automatic warning the admin finds wrong: the step goes back, the block ends, those reports count against their reporters
  'POST /api/admin/auto-undo': (req, b) => {
    adminOk(req); const r = db.prepare('SELECT * FROM reports WHERE id=?').get(Number(b.report)); if (!r || r.verdict !== 'auto') fail(404, 'No automatic warning there');
    const acct = acctOfHero(r.who);
    if (acct) db.prepare('UPDATE accounts SET chat_lvl=MAX(0, chat_lvl-1), chat_until=0 WHERE id=?').run(acct);
    db.prepare("UPDATE reports SET verdict='dismissed' WHERE who=? AND verdict='auto' AND at>? AND at<?").run(r.who, r.at - 864e5, r.at + 864e5);
    return { ok: true };
  },
  // end the current chat block early (level kept), or forgive (level back to 0)
  'POST /api/admin/chat-lift': (req, b) => { adminOk(req); db.prepare(b.forgive ? 'UPDATE accounts SET chat_lvl=0, chat_until=0 WHERE id=?' : 'UPDATE accounts SET chat_until=0 WHERE id=?').run(Number(b.acct)); return { ok: true }; },
  'POST /api/admin/note': (req, b) => { adminOk(req); db.prepare('INSERT INTO notes (at, ver, text) VALUES (?,?,?)').run(now(), BUILD, String(b.text || '').slice(0, 500)); return { ok: true }; },
  // test journal: per character the day rows its save carries + active minutes the server counted
  'GET /api/admin/journal': req => {
    adminOk(req);
    return { chars: db.prepare('SELECT c.acct, c.slot, c.json, c.summary, a.name AS account, a.mode FROM chars c JOIN accounts a ON a.id=c.acct WHERE c.rev>0 ORDER BY c.acct, c.slot').all().map(r => {
      let s = {}; try { s = JSON.parse(r.json); } catch { }
      const t = s.tlog || {}, act = db.prepare('SELECT day, ms FROM active WHERE acct=? AND slot=? ORDER BY day').all(r.acct, r.slot);
      return { acct: r.acct, slot: r.slot, account: r.account, mode: r.mode, sum: summaryOf(r), test: s.test || null, rows: (t.r || []).map(x => ({ d: x.d, lv: x.lv, pw: x.pw, p0: x.p0, c: x.c, rt: x.rt, hw: x.hw, ar: x.ar, k: x.k })), today: { d: t.d, k: t.k, a: t.a }, buys: (t.p || []).slice(-100), active: act };
    }) };
  },
  'GET /api/admin/history': (req, b, q) => { adminOk(req); return { revs: db.prepare('SELECT rev, at, ver, length(json) AS size FROM hist WHERE acct=? AND slot=? ORDER BY rev DESC').all(Number(q.get('acct')), Number(q.get('slot'))) }; },
  // roll a character back to an earlier revision (written as a NEW revision, so nothing is lost; the playing device must reopen)
  'POST /api/admin/rollback': (req, b) => {
    adminOk(req); const acct = Number(b.acct), slot = slotOf(b.slot), rev = Number(b.rev);
    return tx(() => { const h = db.prepare('SELECT json FROM hist WHERE acct=? AND slot=? AND rev=?').get(acct, slot, rev); if (!h) fail(404, 'No such revision'); const r = charRow(acct, slot); const nr = r.rev + 1;
      db.prepare('UPDATE chars SET rev=?, json=?, updated=?, lease=NULL WHERE acct=? AND slot=?').run(nr, h.json, now(), acct, slot);
      db.prepare('INSERT INTO hist (acct, slot, rev, json, at, ver) VALUES (?,?,?,?,?,?)').run(acct, slot, nr, h.json, now(), 'rollback-' + rev); return { rev: nr }; });
  }
};

// ---------------------------------------------------------------------------------------------------------------- HTTP
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary', '.txt': 'text/plain; charset=utf-8' };
function cors(req, res) { const o = req.headers.origin; if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type, x-admin-key'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); } }
function send(res, code, obj) { const body = JSON.stringify(obj); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body); }
function readBody(req) { return new Promise((ok, no) => { let n = 0; const parts = []; req.on('data', c => { n += c.length; if (n > LIMITS.body) { no(new Http(413, 'Request too large')); req.destroy(); } else parts.push(c); }); req.on('end', () => { try { ok(parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {}); } catch { no(new Http(400, 'Bad JSON')); } }); req.on('error', no); }); }
const INDEX_TAG = `<script>window.WOW_SERVER={api:'/api',build:'${BUILD}'}</script>`;
function serveFile(req, res, u) {
  let p = decodeURIComponent(u.pathname);
  if (p === '/admin' || p === '/admin/') { const f = path.join(HERE, 'admin.html'); res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-store' }); return fs.createReadStream(f).pipe(res); }
  if (p === '/' || p === '') p = '/index.html';
  const f = path.normalize(path.join(SRC, p));
  if (!f.startsWith(SRC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    const ext = path.extname(f).toLowerCase();
    if (p === '/index.html') { const html = fs.readFileSync(f, 'utf8').replace('<script', INDEX_TAG + '<script'); res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' }); return res.end(html); }
    const code = ['.js', '.css', '.html'].includes(ext) ? 'no-cache' : 'public, max-age=86400';
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': code });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(f).pipe(res);
  });
}
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://local');
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (!u.pathname.startsWith('/api/')) { if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); } return serveFile(req, res, u); }
  const fn = routes[req.method + ' ' + u.pathname];
  if (!fn) return send(res, 404, { error: 'No such API' });
  try { const body = req.method === 'POST' ? await readBody(req) : {}; send(res, 200, await fn(req, body, u.searchParams)); }
  catch (e) { if (e instanceof Http) send(res, e.code, { error: e.message, ...(e.extra || {}) }); else { console.error(e); send(res, 500, { error: 'Server error' }); } }
});
server.listen(PORT, () => console.log(`Wings of Wonder server on :${PORT} · data ${DATA} · build ${BUILD}${ADMIN_KEY ? '' : ' · ADMIN_KEY not set (admin page off)'}`));
const stop = () => { server.close(); try { db.close(); } catch { } process.exit(0); };
process.on('SIGTERM', stop); process.on('SIGINT', stop);
