'use strict';
// Beginner tips (2026-12-14, user: "yes, the first hints"). Flick (was Pip until 2026-12-20: an AI adventurer has that name), a little lantern sprite (art comp-elf-firefly), walks a new hero through
// the first minutes: first guardian, the pet, the Upgrade Hall, the free Star Rites pull, the Daily tasks, then a starter gift.
// The layer never blocks taps: a glowing ring and a hand point at the button, a bubble says what to do, "Skip tips" ends it.
// Optional save S.tut {s: step, b: baseline numbers of the step} or {d: 1} when finished / skipped. Placeholders.
const Tutorial = {
  guide: 'comp-elf-firefly', name: 'Flick',
  gift: { gold: 2000, prisms: 100, bag: [['chest1', 2], ['petTreat', 10]] },
  // Each step: screens -> [selector to point at, text]; done(s, b) ends it; ok = the bubble has a "Got it" button that ends it.
  steps: [
    { id: 'hunt', done: (s, b) => (s.dungeonWins || 0) > b.w, at: {
      home: ['.city-jobs button[onclick*="dungeons"]', 'Hello, {name}! I am Flick. Guardians threaten the sky isles. Tap Hunting to face your first one.'],
      dungeons: ['.rl-go', 'The Try-out guardian is free once a day. Tap Proceed Now.'],
      dungeon: ['#skillAuto:not(.on):not([aria-pressed="true"])', 'Tap Auto: you fight by yourself and use your skills in turn.', 'Watch the fight! Beat the guardian and walk through the golden door.'] } },
    { id: 'back', done: (s, b, scr) => scr === 'home', at: {
      dungeon: ['#resultCard .wr-buttons button:last-child', 'Victory! Gold, gear and a chest went into your bag. Tap Guardian Hunt.'],
      dungeons: ['[data-back]', 'Now back home: tap the round back button.'] } },
    { id: 'pet', done: (s, b) => Tutorial.petLv(s) > b.pl, at: {
      home: ['.city-skills .home-pet:not(.empty)', 'This little dragon fights at your side. Tap it.'],
      cityPet: ['button[onclick^="petFeed"]', 'Pet Treats make your pet stronger. Tap Fast Feed.'] } },
    { id: 'hall', ok: 'powerHall', done: () => false, at: {
      cityPet: ['[data-back]', 'Well fed! Back home now.'],
      home: ['.city-quick .city-tool:last-child', 'Every way to grow stronger is in the Upgrade Hall. Tap Upgrade.'],
      powerHall: ['.ph-tabs button', 'Cards with a red dot can be done right now. Come here whenever you have new materials.', null, 'mid'] } },
    { id: 'rites', done: (s) => typeof Rites !== 'undefined' && !Rites.freeReady(s), at: {
      powerHall: ['[data-back]', 'Back home: the stars are waiting.'],
      home: ['.city-rites', 'The Star Rites give one free pull every day. Tap Star Rites.'],
      rites: ['.ra-pull.one', 'Tap Free Pull and see what the stars bring.'] } },
    { id: 'daily', ok: 'mustdo', done: () => false, at: {
      rites: ['[data-back]', 'Lovely! Back home now.'],
      home: ['.city-jobs button[onclick*="mustdo"]', 'Last one: tap Daily.'],
      mustdo: ['.mu-track, .mu-chests', 'Daily tasks give Activity, and Activity opens these chests. Do them every day and you grow fast!'] } }
  ],
  petLv(s) { const id = (WonderGear.petTeam(s) || [])[0] || s.dragon; return WonderGear.petLevel(s, id) || 0; },
  base(s) { return { w: s.dungeonWins || 0, pl: this.petLv(s) }; },
  // A save seen for the first time: a brand-new hero gets the tips, anyone further along does not.
  state(s, lv) { if (!s.tut) s.tut = lv <= 3 && !(s.dungeonWins > 0) ? { s: 0, b: this.base(s) } : { d: 1 }; return s.tut; },
  on(s) { return !!s.tut && !s.tut.d; },
  next(s) { const t = s.tut; if (!t || t.d) return; t.s++; t.b = this.base(s); if (t.s >= this.steps.length) { delete t.b; t.s = this.steps.length; } },
  finish(s) { const g = this.gift; s.gold += g.gold; s.scales += g.prisms; for (const [id, n] of g.bag) WonderGear.bagAdd(s, id, n); s.tut = { d: 1 }; },
  skip(s) { s.tut = { d: 1 }; },
  restart(s) { s.tut = { s: 0, b: this.base(s) }; },
  valid(v) { return v === undefined || !!v && typeof v === 'object' && !Array.isArray(v) && (v.d === 1 && Object.keys(v).length === 1 || v.d === undefined && Number.isInteger(v.s) && v.s >= 0 && v.s <= this.steps.length && (v.b === undefined || !!v.b && Number.isInteger(v.b.w) && v.b.w >= 0 && Number.isInteger(v.b.pl) && v.b.pl >= 0)); }
};

// TUTORIAL_UI
let tutTimer = 0, tutKey = '';
const TUT_OFF_SCREENS = new Set(['title', 'heroes', 'heroNew']);
function tutVisible(el) { if (!el?.getBoundingClientRect) return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return false; const st = getComputedStyle(el); return st.visibility !== 'hidden' && st.display !== 'none' && +st.opacity > .05; }
function tutFind(sel) { for (const one of sel.split(/,\s*/)) for (const el of document.querySelectorAll(one)) if (tutVisible(el)) return el; return null; }
function tutLayer() {
  let l = document.getElementById('tutLayer'); if (l) return l;
  l = document.createElement('div'); l.id = 'tutLayer'; l.setAttribute('aria-live', 'polite');
  l.innerHTML = `<i class="tut-ring"></i><img class="tut-hand" src="${artPath('tut-hand')}" alt=""><div class="tut-bub"><img src="${artPath(Tutorial.guide)}" alt=""><div><b>${Tutorial.name}</b><p></p><span class="tut-btns"><button class="tut-ok" onclick="tutOk()">Got it</button><button class="tut-skip" onclick="tutSkip()">Skip tips</button></span></div></div>`;
  document.body.appendChild(l); return l;
}
function tutHide() { const l = document.getElementById('tutLayer'); if (l) l.hidden = true; }
function tutTick() {
  if (typeof S === 'undefined' || window.WOW_NO_GATE || TUT_OFF_SCREENS.has(screen)) return tutHide();
  Tutorial.state(S, level());
  if (!Tutorial.on(S)) { tutHide(); return; }
  const t = S.tut, step = Tutorial.steps[t.s];
  if (!step) { tutHide(); tutEnd(); return; }
  if (!t.b) t.b = Tutorial.base(S);
  if (step.done(S, t.b, screen)) { Tutorial.next(S); save(); return tutTick(); }
  // Pop-ups that are not part of the step cover the screen: wait.
  if (document.querySelector('#modal[open]') || (document.getElementById('resultCard') && !(step.id === 'back' && screen === 'dungeon'))) return tutHide();
  const at = step.at[screen] || (screen !== 'home' ? ['[data-back]', 'Tap the round back button to go home.'] : null);
  const l = tutLayer(); if (!at) { l.hidden = true; return; }
  const target = tutFind(at[0]), text = (!target && at[2] ? at[2] : at[1]).replace('{name}', /^[A-Z]+$/.test(S.name || '') ? S.name[0] + S.name.slice(1).toLowerCase() : S.name), ok = step.ok === screen;
  l.hidden = false; l.classList.toggle('has-ok', ok); l.classList.toggle('spot', !!target);
  const key = t.s + '|' + screen + '|' + text; if (key !== tutKey) { tutKey = key; l.querySelector('.tut-bub p').textContent = text; l.classList.remove('tut-in'); void l.offsetWidth; l.classList.add('tut-in'); }
  const ring = l.querySelector('.tut-ring'), hand = l.querySelector('.tut-hand'), bub = l.querySelector('.tut-bub');
  if (target) {
    const r = target.getBoundingClientRect(), pad = 6;
    Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' }); ring.hidden = false;
    const below = r.top < innerHeight * .55, cx = r.left + r.width / 2, cy = r.top + r.height / 2, W = innerWidth; hand.hidden = false;
    // Point from the side for buttons near an edge (the hand must not sit on the neighbouring button), else from above / below.
    const side = cx > W * .62 && r.left > 56 ? 'r' : cx < W * .38 && r.right < W - 56 ? 'l' : below ? 'b' : 't';
    hand.dataset.side = side; const H = 31; // half of the painted glove's box; its fingertip sits near the box corner it points to
    Object.assign(hand.style, side === 'r' ? { left: r.left - 40 - H + 'px', top: cy - H + 'px' } : side === 'l' ? { left: r.right + 40 - H + 'px', top: cy - H + 'px' } : { left: cx - H + 'px', top: (side === 'b' ? r.bottom + 40 : r.top - 40) - H + 'px' });
    bub.classList.toggle('low', below && at[3] !== 'mid'); bub.classList.toggle('high', !below && at[3] !== 'mid'); bub.classList.toggle('mid', at[3] === 'mid'); bub.classList.remove('watch');
  } else { ring.hidden = hand.hidden = true; const w = typeof screen !== 'undefined' && screen === 'dungeon'; bub.classList.remove('high', 'mid'); bub.classList.toggle('watch', w); bub.classList.toggle('low', !w); }
}
function tutOk() { if (!Tutorial.on(S)) return; Tutorial.next(S); save(); tutKey = ''; tutTick(); }
function tutSkip() { Tutorial.skip(S); save(); tutHide(); }
function tutEnd() {
  if (S.tut?.d) return; Tutorial.finish(S); save();
  const g = Tutorial.gift;
  resultShow({ title: 'Ready to fly!', kicker: 'Flick\'s starter gift', stars: 3, win: true, body: `<p class="tut-end">You know the way now. Grow stronger every day, and the sky isles are yours!</p><div class="wr-prizes tut-prizes">${[tutPrize('gold', g.gold), tutPrize('prisms', g.prisms), ...g.bag.map(([id, n]) => tutPrize(id, n))].join('')}</div>`, buttons: [['Thank you, Flick!', 'gold', '']] });
}
function tutPrize(id, n) { try { if (id === 'gold') return `<span class="wr-prize">${uiIcon('gold')}<b>${fmt(n)}</b><small>Gold</small></span>`; if (id === 'prisms') return `<span class="wr-prize">${artImage('ui-prism', 'Prisms')}<b>${fmt(n)}</b><small>Prisms</small></span>`; const it = WonderGear.bagItems.find(i => i.id === id); return `<span class="wr-prize">${bagIcon(id)}<b>×${n}</b><small>${esc(it?.name || id)}</small></span>`; } catch { return ''; } }
function tutRestart() { Tutorial.restart(S); save(); tutKey = ''; go('home'); }
function tutActive() { try { if (typeof S === 'undefined' || window.WOW_NO_GATE) return false; Tutorial.state(S, level()); return Tutorial.on(S); } catch { return false; } }
if (typeof document !== 'undefined' && typeof document.getElementById === 'function' && typeof setInterval === 'function') { tutTimer = setInterval(() => { try { tutTick(); } catch (e) { } }, 350); }
