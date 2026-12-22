// Restore a backup:  node --no-warnings server/restore.mjs <backup.db> <target.db> [--force]
// 1. checks the backup (PRAGMA integrity_check, the tables are there, counts accounts / characters);
// 2. if the target exists: refuses without --force; with --force it first copies the target to <target>.before-restore-<time>;
// 3. copies the backup over the target. Stop the server first when the target is the live database.
// Try it on a separate test file first:  node server/restore.mjs data/backups/<file>.db /tmp/restore-test.db
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const [src, dst] = process.argv.slice(2).filter(a => !a.startsWith('--')), force = process.argv.includes('--force');
if (!src || !dst) { console.error('usage: restore.mjs <backup.db> <target.db> [--force]'); process.exit(2); }
const b = new DatabaseSync(src, { readOnly: true });
const ok = b.prepare('PRAGMA integrity_check').get();
if (Object.values(ok)[0] !== 'ok') { console.error('Backup is damaged:', ok); process.exit(1); }
const n = t => b.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n;
const info = { accounts: n('accounts'), characters: n('chars'), schema: b.prepare("SELECT v FROM meta WHERE k='schema'").get()?.v };
b.close();
if (fs.existsSync(dst)) {
  if (!force) { console.error('Target exists. Add --force (it is copied aside first).'); process.exit(1); }
  const aside = dst + '.before-restore-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(dst, aside); console.log('Old database kept as', aside);
  for (const x of ['-wal', '-shm']) try { fs.unlinkSync(dst + x); } catch { }
}
fs.copyFileSync(src, dst);
console.log('Restored', src, '->', dst, JSON.stringify(info));
