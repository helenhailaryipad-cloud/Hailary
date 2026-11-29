'use strict';
// Heroes: title screen, character select and up to three characters (user 2026-11-29, photos of the reference: a title
// with Start, a class list with a big figure, a name with a dice, Start; later a list of up to three characters with
// name and level, the chosen one shown big, "Start game"). Every character is its own full save: the active one lives
// in `wow-save-v1` as before (old saves load unchanged as character 1); the others wait in `wow-save-v1-s<i>`. The
// roster (`wow-roster-v1`) keeps a short summary and a picture of each. In the chat preview each slot also has its own
// database document (`save`, `save-s1`, `save-s2`) and the roster one (`roster`). Rules first, UI below HEROES_UI.
const Heroes = {
  max: 3,
  rosterKey: 'wow-roster-v1',
  slotKey(i) { return 'wow-save-v1-s' + i; },
  docName(i) { return i ? 'save-s' + i : 'save'; },
  // Hero classes. Only the Archer (Reina's look and bow fights) is built; more come with their own art.
  classes: [
    { id: 'archer', name: 'Archer', weapon: 'Bow', sex: 'f', icon: '🏹', fig: 'title-archer', text: 'Swift arrows from afar, a winged bow and a loyal pet team.' },
    { id: 'saber', name: 'Saber', weapon: 'Greatsword', sex: 'm', icon: '⚔', fig: 'male-look-ranger', face: 'male-face', text: 'A mighty swordsman: a huge blade, heavy blows up close.' }
  ],
  menNames: ['Arden', 'Kaelen', 'Thorne', 'Rowan', 'Darian', 'Corwin', 'Galen', 'Lorcan', 'Evander', 'Caspian', 'Aldric', 'Bram'],
  cls(id) { return this.classes.find(c => c.id === id) || this.classes[0]; },
  names: ['Lyra', 'Seraphine', 'Elowen', 'Isolde', 'Mirabel', 'Calla', 'Nimue', 'Sylva', 'Aveline', 'Maelis', 'Juno', 'Niamh', 'Wren', 'Ilsa', 'Aurelia', 'Liora'],
  cleanName(n) { return String(n || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 14); },
  summary(s) {
    let power = 0; try { power = WonderGear.stats(s).power; } catch { }
    return { name: s.name || 'REINA', cls: s.hero?.cls || 'archer', lv: WonderProgress.level(s.xp || 0), power, updated: s.updated || 0 };
  },
  validRoster(r) {
    return !!r && typeof r === 'object' && Number.isInteger(r.active) && r.active >= 0 && r.active < this.max && Array.isArray(r.slots) && r.slots.length === this.max
      && r.slots.every(x => x === null || (x && typeof x.name === 'string' && typeof x.cls === 'string' && Number.isInteger(x.lv)));
  },
  validHero(h) { return h === undefined || (!!h && typeof h === 'object' && this.classes.some(c => c.id === h.cls)); }
};
if (typeof globalThis !== 'undefined') globalThis.Heroes = Heroes;

// HEROES_UI ---------------------------------------------------------------------------------------------------------
let heroPick = null, heroNewClass = 'archer', heroNewName = '', heroDb = null;
function heroRoster() {
  let r = null; try { r = JSON.parse(localStorage.getItem(Heroes.rosterKey) || 'null'); } catch { }
  if (!Heroes.validRoster(r)) r = { active: 0, slots: [Heroes.summary(S), null, null] };
  r.slots[r.active] = { ...(r.slots[r.active] || {}), ...Heroes.summary(S) };
  return r;
}
function heroRosterSave(r) { try { localStorage.setItem(Heroes.rosterKey, JSON.stringify(r)); } catch { } if (heroDb) heroDb.db.doc('data/users/' + heroDb.id + '/roster').set({ json: JSON.stringify(r) }).catch(() => { }); }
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
function heroFace(slot, i, r) { if (Heroes.cls(slot?.cls).face) return artPath(Heroes.cls(slot.cls).face); return i === r.active && typeof reinaFaceUrl === 'function' && reinaFaceUrl() ? reinaFaceUrl() : slot?.face || artPath('reina-avatar'); }
function heroFaceShot() { try { return typeof reinaFaceUrl === 'function' ? reinaFaceUrl() || '' : ''; } catch { return ''; } }
// Switch the playing character: park the current one in its slot, bring the other one in.
async function heroSwitch(i) {
  const r = heroRoster(); if (i === r.active || !r.slots[i]) return true;
  save();
  const cur = r.active, json = JSON.stringify(S);
  try { localStorage.setItem(Heroes.slotKey(cur), json); } catch { toast('Device storage is full.'); return false; }
  r.slots[cur] = { ...r.slots[cur], ...Heroes.summary(S), pic: heroSnapshot() || r.slots[cur].pic || '', face: heroFaceShot() || r.slots[cur].face || '' };
  let next = null; try { next = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); } catch { }
  if (heroDb) { try { const snap = await heroDb.db.doc('data/users/' + heroDb.id + '/' + Heroes.docName(i)).get(); if (snap.exists) { const d = JSON.parse(snap.data().json); if (valid(d) && (!next || (d.updated || 0) > (next.updated || 0))) next = d; } } catch { } }
  if (!next || !valid(next)) { toast('That character could not be loaded.'); return false; }
  S = normalizeAdventure(next); r.active = i; r.slots[i] = { ...r.slots[i], ...Heroes.summary(S) };
  heroRosterSave(r); heroDbBind(); save();
  return true;
}
function heroDbBind() { if (!heroDb) return; dbSaveRef = heroDb.db.doc('data/users/' + heroDb.id + '/' + Heroes.docName(heroRoster().active)); dbSaveLast = ''; }
function heroCreate(slot, cls, name) {
  const r = heroRoster(); if (r.slots[slot]) return false;
  save();
  try { localStorage.setItem(Heroes.slotKey(r.active), JSON.stringify(S)); } catch { }
  r.slots[r.active] = { ...r.slots[r.active], ...Heroes.summary(S), pic: heroSnapshot() || r.slots[r.active].pic || '', face: heroFaceShot() || r.slots[r.active].face || '' };
  S = retireLeaflightBow(defaults()); S.name = Heroes.cleanName(name) || Heroes.names[0]; S.hero = { cls }; S.updated = Date.now();
  r.active = slot; r.slots[slot] = Heroes.summary(S); heroRosterSave(r); heroDbBind(); save();
  return true;
}
// Title screen.
function showTitle() {
  $('#main').innerHTML = `<section class="ht-room"><img class="ht-bg" src="${artPath('title-bg')}" alt=""><img class="ht-logo" src="assets/generated/logo-v2.webp" alt="Wings of Wonder">
    <div class="ht-bottom"><span class="ht-server">◆ Sky Garden · ${esc(heroRoster().slots.filter(Boolean).length)} hero${heroRoster().slots.filter(Boolean).length === 1 ? '' : 'es'}</span>
    <button class="ht-start" onclick="heroPick=null;go('heroes')">${denPlain}Start</button></div></section>`;
}
// Character select: up to three heroes on the left, the chosen one large, Start game.
function showHeroes() {
  const r = heroRoster(); if (heroPick === null || (!r.slots[heroPick] && heroPick !== -1)) heroPick = r.active;
  const list = r.slots.map((x, i) => x ? `<button class="hs-slot ${i === heroPick ? 'on' : ''}" onclick="heroPick=${i};showHeroes()">${denPlain}<img src="${heroFace(x, i, r)}" alt=""><span><b>${esc(x.name)}</b><small>Lv.${fmt(x.lv)}</small></span></button>`
    : `<button class="hs-slot add" onclick="heroNewName='';heroNewClass='archer';go('heroNew')">${denPlain}<i>+</i><span><b>New hero</b><small>Slot ${i + 1}</small></span></button>`).join('');
  const x = r.slots[heroPick], cls = Heroes.classes.find(c => c.id === x?.cls) || Heroes.classes[0];
  const fig = cls.id !== 'archer' ? `<img class="hs-fig" src="${artPath(cls.fig)}" alt="">` : heroPick === r.active ? `<img class="hs-fig live" src="${reinaWorldLookPath()}" alt="">` : x?.pic ? `<img class="hs-fig" src="${x.pic}" alt="">` : `<img class="hs-fig" src="${artPath('title-archer')}" alt="">`;
  $('#main').innerHTML = `<section class="hs-room"><img class="hs-bg" src="${artPath('title-select')}" alt="">
    <div class="hs-list">${list}</div>
    <div class="hs-stage">${fig}<div class="hs-info"><b>${esc(x?.name || '')}</b><small>${cls.name} · Lv.${fmt(x?.lv || 1)} · ⚔ ${fmt(x?.power || 0)}</small></div></div>
    <div class="hs-bar"><button class="hs-back" data-back aria-label="Back to the title" onclick="go('title')">‹</button><button class="hs-go" onclick="heroStart()">${denPlain}Start game</button></div></section>`;
  // Keep a picture of the playing hero for when another one is chosen.
  setTimeout(() => { if (screen !== 'heroes') return; const p = heroSnapshot(), f = heroFaceShot(), rr = heroRoster(); if (p || f) { rr.slots[rr.active] = { ...rr.slots[rr.active], pic: p || rr.slots[rr.active].pic || '', face: f || rr.slots[rr.active].face || '' }; heroRosterSave(rr); } }, 1500);
}
async function heroStart() {
  const r = heroRoster();
  if (heroPick !== r.active && !(await heroSwitch(heroPick))) return;
  go('home'); if (heroPick !== null) toast('Welcome, ' + S.name + '!');
}
// New hero: class column, the class figure, name with a dice, Create.
function showHeroNew() {
  const r = heroRoster(), slot = r.slots.findIndex(x => !x);
  if (slot < 0) { go('heroes'); return; }
  if (!heroNewName) heroNewName = heroDice(true);
  const cls = Heroes.classes.find(c => c.id === heroNewClass) || Heroes.classes[0];
  $('#main').innerHTML = `<section class="hs-room hn"><img class="hs-bg" src="${artPath('title-select')}" alt="">
    <div class="hn-classes">${Heroes.classes.map(c => `<button class="hn-cls ${c.id === cls.id ? 'on' : ''}" onclick="heroNewClass='${c.id}';heroNewName='';showHeroNew()">${denPlain}<i>${c.icon}</i><small>${c.name}</small></button>`).join('')}</div>
    <div class="hs-stage"><img class="hs-fig" src="${artPath(cls.fig)}" alt=""><div class="hs-info"><b>${cls.name}</b><small>${cls.weapon} · ${esc(cls.text)}</small></div></div>
    <div class="hn-name"><input id="heroName" maxlength="14" value="${esc(heroNewName)}" oninput="heroNewName=this.value" aria-label="Hero name"><button class="hn-dice" onclick="heroNewName=heroDice();showHeroNew()" aria-label="Random name">${denPlain}🎲</button></div>
    <div class="hs-bar"><button class="hs-back" data-back aria-label="Back to the heroes" onclick="go('heroes')">‹</button><button class="hs-go" onclick="heroCreateGo()">${denPlain}Start</button></div></section>`;
}
function heroDice(first) { const n = Heroes.cls(heroNewClass).sex === 'm' ? Heroes.menNames : Heroes.names, i = first ? (heroRoster().slots.filter(Boolean).length * 5) % n.length : Math.floor(Math.random() * n.length); return n[i]; }
function heroCreateGo() {
  const name = Heroes.cleanName($('#heroName')?.value || heroNewName);
  if (!name) return toast('Give your hero a name');
  const r = heroRoster(), slot = r.slots.findIndex(x => !x); if (slot < 0) return;
  if (!heroCreate(slot, heroNewClass, name)) return;
  heroPick = slot; go('home'); toast('Welcome, ' + S.name + '! A new adventure begins.');
}
// Called by initDbSave once the artifact database is there: bind the active slot's document and recover the roster.
async function heroDbInit(db, id) {
  heroDb = { db, id };
  try {
    let local = null; try { local = JSON.parse(localStorage.getItem(Heroes.rosterKey) || 'null'); } catch { }
    if (!Heroes.validRoster(local)) { const snap = await db.doc('data/users/' + id + '/roster').get(); if (snap.exists) { const r = JSON.parse(snap.data().json); if (Heroes.validRoster(r)) try { localStorage.setItem(Heroes.rosterKey, JSON.stringify(r)); } catch { } } }
  } catch { }
  return db.doc('data/users/' + id + '/' + Heroes.docName(heroRoster().active));
}

// The Saber's look (first slice): his painted default look and face stand in wherever the hero is shown standing.
function heroSaber() { return typeof S !== 'undefined' && S?.hero?.cls === 'saber'; }
