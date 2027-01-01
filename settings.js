'use strict';
// Settings window (2026-12-16, user photos of the reference's Character -> Settings: Basic / Visual quality / Autoplay / Language).
// Only what our 2D browser game has: hero name and Player ID, Switch Heroes, power saving after N minutes without a touch,
// hide the chat strip ("rumors"), picture effects (glow / living animations / battle effects / frame rate) with presets, and
// Autoplay (dungeon auto battle, auto devour). Settings belong to the DEVICE (localStorage `wow-settings`), not to the save.
const WowSettings = {
  key: 'wow-settings',
  defaults: { idle: 10, rumors: 0, herald: 1, others: 1, glow: 1, motion: 1, fx: 1, fps: 60, meter: 0, music: 30, sound: 60 },
  idles: [3, 10, 30, 0], // minutes without a touch before power saving; 0 = never
  presets: [
    ['saving', 'Power Saving', { glow: 0, motion: 0, fx: 0, fps: 30 }],
    ['smooth', 'Smooth', { glow: 0, motion: 1, fx: 1, fps: 60 }],
    ['high', 'High', { glow: 1, motion: 1, fx: 1, fps: 60 }],
  ],
  get() { let v = {}; try { v = JSON.parse(localStorage.getItem(this.key) || '{}') || {}; } catch { v = {}; } return Object.assign({}, this.defaults, v); },
  put(v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch { /* private window */ } },
  set(k, val) { const v = this.get(); v[k] = val; this.put(v); return v; },
  preset(v = this.get()) { const p = this.presets.find(([, , o]) => Object.keys(o).every(k => k === 'fx' ? !v.fx === !o.fx : v[k] === o[k])); return p ? p[0] : 'custom'; },
  // Player ID: 13 digits, fixed for a hero (from the time its server opened, else its name).
  playerId(s) { const src = String(s && (s.srv || s.name) || 'reina'); let h = 2166136261; for (const c of src) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return '3013' + String(h % 1e9).padStart(9, '0'); },
};

// ---- applied to the page ----
let setIdleAt = Date.now(), setIdleOn = false, setStillTimer = 0;
function wowFx() { return WowSettings.get().fx !== 0; } // battle effects: read by motionAllowed() (app.js)
function wowFxK() { return window.WOW_FXK || 1; } // flashes in fights: 1 = bright, .45 = soft (arfPic in arenafight.js)
function wowFps() { return WowSettings.get().fps === 30 ? 30 : 60; }
function wowSetApply() {
  const v = WowSettings.get(), h = typeof document !== 'undefined' && document.documentElement;
  if (!h || !h.classList) return;
  h.classList.toggle('fx-noglow', v.glow === 0); h.classList.toggle('fx-still', v.motion === 0 || setIdleOn); h.classList.toggle('no-rumors', v.rumors === 1);
  window.WOW_FPS = v.fps === 30 ? 30 : 60; window.WOW_FXK = v.fx === 2 ? .45 : 1; window.WOW_METER = v.meter === 1;
  clearInterval(setStillTimer); setStillTimer = 0;
  if (h.classList.contains('fx-still')) { const pause = () => document.querySelectorAll('svg').forEach(s => s.pauseAnimations && s.pauseAnimations()); pause(); setStillTimer = setInterval(pause, 1200); }
  else document.querySelectorAll('svg').forEach(s => s.unpauseAnimations && s.unpauseAnimations());
}
function wowIdleWake() { setIdleAt = Date.now(); if (!setIdleOn) return; setIdleOn = false; document.getElementById('wowIdle')?.remove(); wowSetApply(); }
function wowIdleCheck() {
  const m = WowSettings.get().idle; if (!m || setIdleOn || document.hidden) return;
  if (Date.now() - setIdleAt < m * 60000) return;
  setIdleOn = true; wowSetApply();
  const d = document.createElement('div'); d.id = 'wowIdle'; d.className = 'set-idle';
  d.innerHTML = '<div><b>Power saving</b><span>Tap anywhere to continue</span></div>';
  document.body.appendChild(d);
}
if (typeof document !== 'undefined' && document.addEventListener && typeof setInterval === 'function') {
  ['pointerdown', 'keydown', 'wheel'].forEach(e => document.addEventListener(e, wowIdleWake, true));
  setInterval(wowIdleCheck, 5000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wowSetApply); else wowSetApply();
}

// ---- SETTINGS_UI: the window ----
let setTab = 'basic';
function settingsOpen(tab) { if (tab) setTab = tab; setDraw(); }
function setSw(on, click, label) { return `<button class="set-sw${on ? ' on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${label}" onclick="${click}"><i></i></button>`; }
function setRow(label, ctl, note) { return `<div class="set-row"><span>${label}${note ? `<small>${note}</small>` : ''}</span>${ctl}</div>`; }
function setPut(k, val) { WowSettings.set(k, val); wowSetApply(); setDraw(); }
function setPreset(id) { const p = WowSettings.presets.find(x => x[0] === id); if (!p) return; const v = Object.assign(WowSettings.get(), p[2]); WowSettings.put(v); wowSetApply(); setDraw(); }
function setCopyId() { const id = WowSettings.playerId(S); try { navigator.clipboard?.writeText(id); } catch { /* no clipboard */ } const b = document.querySelector('.set-copy'); if (b) { b.textContent = '✓'; setTimeout(() => { if (b.isConnected) b.textContent = '⧉'; }, 1200); } }
function setAuto() { const on = !(typeof autoFightOn === 'function' && autoFightOn()); try { localStorage.setItem('wow-auto-fight', on ? '1' : '0'); } catch { /* */ } setDraw(); }
function setVol(k, v) { WowSettings.set(k, Math.max(0, Math.min(100, Math.round(+v) || 0))); if (typeof WowAudio !== 'undefined') { WowAudio.unlock(); WowAudio.apply(); } const o = document.querySelector('.set-vol-' + k + ' output'); if (o) o.textContent = Math.round(+v) || 0; }
function setVolRow(k, label, note) { const v = WowSettings.get()[k]; return `<div class="set-row set-vol set-vol-${k}"><span>${label}<small>${note}</small></span><label><input type="range" min="0" max="100" step="5" value="${v}" aria-label="${label}" oninput="setVol('${k}',this.value)"${k === 'sound' ? ` onchange="wowSfx('reward')"` : ''}><output>${v}</output></label></div>`; }
function setDevour() { if (S.autoDevour) delete S.autoDevour; else S.autoDevour = true; save(); setDraw(); }
function setBody() {
  const v = WowSettings.get();
  if (setTab === 'visual') {
    const cur = WowSettings.preset(v);
    return `<h4 class="set-h">Image quality</h4><div class="set-chips">${WowSettings.presets.map(([id, name]) => `<button aria-pressed="${cur === id}" onclick="setPreset('${id}')">${name}</button>`).join('')}</div>
    <h4 class="set-h">Frame rate in fights</h4><div class="set-chips">${[30, 60].map(n => `<button aria-pressed="${v.fps === n}" onclick="setPut('fps',${n})">${n}</button>`).join('')}</div>
    <h4 class="set-h">Flashes in fights</h4><div class="set-chips">${[[1, 'Bright'], [2, 'Soft'], [0, 'Off']].map(([k, n]) => `<button aria-pressed="${v.fx === k}" onclick="setPut('fx',${k})">${n}</button>`).join('')}</div>
    <h4 class="set-h">Effects</h4>
    ${setRow('Glow and sparkles', setSw(v.glow !== 0, `setPut('glow',${v.glow === 0 ? 1 : 0})`, 'Glow and sparkles'), 'Bow and wing shimmer, pet glow, sparks')}
    ${setRow('Living animations', setSw(v.motion !== 0, `setPut('motion',${v.motion === 0 ? 1 : 0})`, 'Living animations'), 'Breathing, swaying, flapping wings, pets moving')}
    ${setRow('Show picture rate', setSw(v.meter === 1, `setPut('meter',${v.meter === 1 ? 0 : 1})`, 'Show picture rate'), 'Pictures a second at the bottom of the home screen')}`;
  }
  if (setTab === 'auto') {
    const auto = typeof autoFightOn === 'function' && autoFightOn();
    return `<h4 class="set-h">Battle</h4>${setRow('Auto battle in dungeons', setSw(auto, 'setAuto()', 'Auto battle'), 'The hero fights, dodges and uses skills by herself')}
    <h4 class="set-h">Auto devour</h4>${setRow('Feed weak gear to the Maw', setSw(!!S.autoDevour, 'setDevour()', 'Auto devour'), 'Blue, Purple and 1-Star Orange drops go straight to the Glimmer Maw')}`;
  }
  const face = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : '', pid = WowSettings.playerId(S);
  return `<div class="set-id"><span class="set-face">${face ? `<img src="${face}" alt="">` : ''}</span><div class="set-card">
    <div><small>Hero name</small><b>${esc(heroNm())}</b></div><div><small>Player ID</small><b>${pid}</b><button class="set-copy" aria-label="Copy Player ID" onclick="setCopyId()">⧉</button></div>
    <div><small>Account</small><b>${esc(typeof accountLabel==='function'?accountLabel():'Guest')}</b></div>
    <div class="set-btns"><button class="set-gold" onclick="accountSwitch()">Switch account</button><button class="set-gold" onclick="document.querySelector('#modal').close();heroesBack='character';go('heroes')">Switch Heroes</button><button class="set-gold" onclick="document.querySelector('#modal').close();go('settings')">Save &amp; Journal</button><button class="set-gold" onclick="testJournalOpen('character')">Test journal</button><button class="set-gold" onclick="termsPage('rules')">Rules &amp; privacy</button></div></div></div>
    <h4 class="set-h">Sound</h4>${setVolRow('music', 'Music', 'A calm tune in the background')}${setVolRow('sound', 'Sound effects', 'Taps, hits, rewards, victories')}
    <h4 class="set-h">Power saving</h4><p class="set-note">Dims the screen when nobody touches it.</p>
    <div class="set-chips">${WowSettings.idles.map(m => `<button aria-pressed="${v.idle === m}" onclick="setPut('idle',${m})">${m ? 'After ' + m + 'm' : 'Never'}</button>`).join('')}</div>
    <h4 class="set-h">Game settings</h4>${setRow('Hide chat strip', setSw(v.rumors === 1, `setPut('rumors',${v.rumors === 1 ? 0 : 1})`, 'Hide chat strip'), 'The chat lines on the home screen and under fights')}${typeof Patron !== 'undefined' && Patron.level(S) ? setRow('SVIP number', setSw(!S.patron?.hide, `Patron.raw(S).hide=${!S.patron?.hide};save();settingsOpen('basic')`, 'SVIP number'), 'Beside your power, on the home screen') : ''}${setRow('Other players', setSw(v.others !== 0, `setPut('others',${v.others !== 0 ? 0 : 1})`, 'Other players'), 'People who are in the same place as you, on the home screen')}${setRow('Event reminders', setSw(v.herald !== 0, `setPut('herald',${v.herald !== 0 ? 0 : 1})`, 'Event reminders'), 'A big card when a timed event starts, whatever you are doing')}`;
}
function setDraw() {
  const tabs = [['basic', 'Basic'], ['visual', 'Visual quality'], ['auto', 'Autoplay']];
  const html = `<div class="set-win"><div class="set-head"><b>Settings</b></div><div class="set-tabs">${tabs.map(([id, n]) => `<button aria-pressed="${setTab === id}" onclick="settingsOpen('${id}')">${n}</button>`).join('')}</div><div class="set-body">${setBody()}</div></div>`;
  const m = document.querySelector('#modal');
  if (m && m.open && m.classList.contains('set-pop')) { const b = document.querySelector('#modalBody'); const y = b.querySelector('.set-body')?.scrollTop || 0; b.innerHTML = html; const nb = b.querySelector('.set-body'); if (nb) nb.scrollTop = y; return; }
  popup(html); document.querySelector('#modal').classList.add('bw-pop', 'set-pop');
}
