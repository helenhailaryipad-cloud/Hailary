'use strict';
// Skill page and Combat Skill bar (2026-12-13, user photos of the reference's Skill tab: skill cards with a "Battle" ribbon, a detail panel
// with AOE / Control tags, Cooldown and an Auto tick, and a Combat Skill bar of six slots (four open, two padlocked): "After selecting a
// skill, tap on any dispatched skill to replace it. Skills are released in the order from left to right during AFK"). Own names and art.
// - Six battle skills (`Skills.list`): Celestial Arrow, Leafwind Volley, Starfall Rain (open at once), Skyhawk Dive (Lv. 120), Thornbind
//   Shot (Lv. 300), Comet Lance (R8). Damage = ATK x dmg[0] + ELEM. ATK x dmg[1]; `stun` delays the enemy's next blow (Control).
// - Bar slots (`slots`): three open, the 4th at Lv. 120 (six before: too many discs on the battle field). A newly opened skill goes into the first
//   empty open slot by itself; the player can reorder: tap a skill card (or a bar skill), then a slot (swap).
// - Auto battle (`autoPilot`, dungeon-crawl.js) fires the ready bar skill that stands furthest left, skipping those with Auto unticked.
// Optional save `S.skills {bar:[4 ids or ''] (6 from the first build still read), off:[ids]}` (`Skills.valid`). Placeholders. UI below SKILLS_UI.
const Skills = {
  normal: { id: 'normal', name: 'Normal Attack', tags: ['Single'], text: 'Looses arrows at the foe in range, one after another.' },
  list: [
    { id: 'burst', name: 'Celestial Arrow', cd: 8, dmg: [3.6, 1], tags: ['Single'], text: 'A star-charged arrow that always hits one foe.' },
    { id: 'volley', name: 'Leafwind Volley', cd: 6, dmg: [2.2, .5], tags: ['Single'], text: 'Three arrows in a row at one foe.' },
    { id: 'rain', name: 'Starfall Rain', cd: 14, dmg: [4.4, 1.2], tags: ['AOE'], text: 'Starlight arrows rain down on every foe in range.' },
    { id: 'falcon', name: 'Skyhawk Dive', cd: 12, dmg: [3, .8], stun: 2, lv: 120, tags: ['AOE', 'Control'], text: 'A spirit falcon dives on the foes in range and stuns them.' },
    { id: 'thorn', name: 'Thornbind Shot', cd: 10, dmg: [1.6, .6], stun: 1.5, lv: 300, tags: ['Single', 'Control'], text: 'Vines burst from the arrow and bind one foe.' },
    { id: 'comet', name: 'Comet Lance', cd: 20, dmg: [6, 1.6], rank: 8, tags: ['Single'], text: 'A blazing comet-spear plunges onto one foe.' }
  ],
  // four slots (2026-12-13, user: "why so many skills, six of them fill the whole field"): six skills to choose from, four go into battle
  slots: [{}, {}, {}, { lv: 120 }],
  get(id) { return id === 'normal' ? this.normal : this.list.find(k => k.id === id); },
  lv(s) { try { return WonderProgress.level(s.xp || 0); } catch { return 1; } },
  rank(s) { try { return globalThis.Advance ? Advance.rank(s) : 0; } catch { return 0; } },
  meets(s, x) { return !x || (!x.lv || this.lv(s) >= x.lv) && (!x.rank || this.rank(s) >= x.rank); },
  need(x) { return x?.rank ? 'R' + x.rank : x?.lv ? 'Lv. ' + x.lv : ''; },
  open(s, id) { const k = this.get(id); return !!k && this.meets(s, k); },
  slotOpen(s, i) { return this.meets(s, this.slots[i]); },
  // the bar as it stands: the saved order, minus what is not open, plus every open skill that has no place yet in the first free slot
  bar(s) {
    const saved = Array.isArray(s.skills?.bar) ? s.skills.bar : ['burst', 'volley', 'rain'];
    const out = this.slots.map((_, i) => this.slotOpen(s, i) && this.open(s, saved[i]) ? saved[i] : '');
    for (const k of this.list) if (this.open(s, k.id) && !out.includes(k.id)) { const i = out.findIndex((x, j) => !x && this.slotOpen(s, j)); if (i >= 0) out[i] = k.id; }
    return out;
  },
  place(s, i, id) {
    if (!this.slotOpen(s, i) || id && !this.open(s, id)) return false;
    const b = this.bar(s), from = b.indexOf(id);
    if (from >= 0) b[from] = b[i];
    b[i] = id; (s.skills ??= {}).bar = b; return true;
  },
  auto(s, id) { return !(s.skills?.off || []).includes(id); },
  setAuto(s, id, on) { const o = new Set(s.skills?.off || []); if (on) o.delete(id); else o.add(id); (s.skills ??= {}).off = [...o]; },
  // auto battle: the first ready skill from the left
  next(s, ready) { return this.bar(s).find(id => id && this.auto(s, id) && ready(id)) || null; },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const ids = this.list.map(k => k.id);
    if (v.bar !== undefined && !(Array.isArray(v.bar) && v.bar.length >= 4 && v.bar.length <= 6 && v.bar.every(x => x === '' || ids.includes(x)) && new Set(v.bar.filter(Boolean)).size === v.bar.filter(Boolean).length)) return false;
    return v.off === undefined || Array.isArray(v.off) && v.off.every(x => ids.includes(x));
  }
};
globalThis.Skills = Skills;

// SKILLS_UI
let skillPick = 'burst';
function skillArt(id) { return `<img class="sk2-art" src="${artPath('skill-' + id)}" alt="">`; }
function skillPct(n) { return Math.round(n * 100) + '%'; }
function skillBarPage() {
  const b = Skills.bar(S), pick = Skills.get(skillPick) || Skills.list[0], normal = pick.id === 'normal', open = normal || Skills.open(S, pick.id), st = stats();
  const slot = (id, i) => { const ok = Skills.slotOpen(S, i);
    return `<button class="kr-slot${ok ? '' : ' shut'}${id && id === skillPick ? ' on' : ''}" onclick="skillSlot(${i})" aria-label="Place ${i + 1}">${denPlain}<span>${ok ? (id ? skillArt(id) : wico('star')) : wico('lock')}</span><b>${ok ? (id ? Skills.get(id).name : 'Empty') : Skills.need(Skills.slots[i])}</b></button>`; };
  const dmg = pick.dmg ? `<p><small>Damage</small><em>${skillPct(pick.dmg[0])}</em> ATK + <em>${skillPct(pick.dmg[1])}</em> ELEM. ATK = <em>${fmt(Math.round(st.attack * pick.dmg[0] + (st.elementalAttack || 0) * pick.dmg[1]))}</em></p>` : `<p><small>Damage</small>ATK <em>${fmt(st.attack)}</em> · Crit <em>${(+st.crit || 0).toFixed(1)}%</em></p>`;
  return { pic: `<div class="kr-slots">${b.map(slot).join('')}</div>`,
    frame: [gmlTiles([Skills.normal, ...Skills.list].map(k => { const ok = k.id === 'normal' || Skills.open(S, k.id); return [skillArt(k.id), k.name, `skillTap('${k.id}')`, skillPick === k.id, ok ? '' : Skills.need(k)]; })),
      `<div class="kr-info">${skillArt(pick.id)}<div><b>${pick.name} <small>${pick.tags.join(' · ')}</small></b><p>${pick.text}${pick.stun ? ` Stuns for <em>${pick.stun}s</em>.` : ''}</p>${dmg}${pick.cd ? `<p><small>Ready again</small>after ${pick.cd}s</p>` : ''}</div></div>`,
      gmlLine(!open ? `Opens at <b>${Skills.need(pick)}</b>.` : normal ? 'Always with you, needs no place.' : b.includes(pick.id) ? 'In battle. Tap another place to move it.' : 'Tap a place above to take it into battle.'),
      open && !normal ? `<label class="kr-check"><input type="checkbox" ${Skills.auto(S, pick.id) ? 'checked' : ''} onchange="skillAutoSet('${pick.id}',this.checked)"><span>Use it on Auto</span></label>` : ''],
    steps: [[wico('swords'), 'Four go into battle', 'Tap a skill, then a place above.'], [wico('renew'), 'Auto', 'The skills go from left to right.']] };
}
function skillTap(id) { skillPick = id; citySkill(); }
function skillSlot(i) {
  if (!Skills.slotOpen(S, i)) return toast('Opens at ' + Skills.need(Skills.slots[i]));
  const cur = Skills.bar(S)[i];
  if (skillPick && skillPick !== 'normal' && skillPick !== cur && Skills.open(S, skillPick)) { Skills.place(S, i, skillPick); save(); }
  else if (cur) skillPick = cur;
  citySkill();
}
function skillAutoSet(id, on) { Skills.setAuto(S, id, on); save(); }
