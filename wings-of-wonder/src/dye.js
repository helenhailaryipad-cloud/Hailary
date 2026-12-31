'use strict';
// Dyes (2026-12-26, user, from a game she liked, only the thought: "if you like a dress you can paint it for a day in your own colours; for that you need paint, the
// alchemist makes it from flowers; or a friend gives it and you give food"). Finds of the walk (forage.js) -> jars of dye -> her gowns in new colours.
// - A jar colours a gown for `dayMs`; `lasting` jars of one colour colour it for good. Washing out gives the old colours back. Beauty only, no stats.
// - Works in code on every painting of a gown (standing, riding, shooting, running): the cloth turns, gold thread, skin and silver stay. A dyed gown is the id
//   "<gown>_<dye>" for the compositor (`dyeOn`), the save keeps the plain id. The five painted classes wear their clothes in one picture with the skin: not yet.
// DYE_TONES = [the cloth's hue (-1 = white, grey, black), how light it is] per gown, printed by scripts/dye_tones.py, which has the same rules for test sheets.
// Optional save `S.dyes {f{find}, d{dye}, x, on{gown: [dye, until (0 = for good)]}}`. Rules first, UI below DYE_UI. Placeholders.
const DYE_TONES = {sewdawn:[358,0.78],sewlinen:[-1,0.79],aurora:[198,0.43],autumn:[18,0.45],coral:[8,0.58],dawnpetal:[22,0.44],dragonempress:[228,0.64],emberveil:[12,0.46],frostlace:[288,0.51],frostqueen:[212,0.77],galaxy:[252,0.47],grove:[98,0.3],hdcupid:[358,0.82],hdharlequin:[292,0.4],hdlion:[8,0.64],hdqipao:[358,0.5],hdrose:[352,0.74],hdvenice:[22,0.5],icequeen:[222,0.64],jade:[142,0.31],jnaurora:[358,0.8],jnicelan:[-1,0.81],leaflight:[142,0.3],mermaid:[198,0.73],nightbloom:[22,0.67],pactcomet:[242,0.3],pactlantern:[338,0.69],pactmoon:[222,0.75],pactpicnic:[-1,0.82],peacock:[188,0.36],pearl:[352,0.81],phoenix:[358,0.63],ravenwing:[-1,0.22],rosethorn:[358,0.29],sapphire:[22,0.47],seafoam:[-1,0.76],snowqueen:[218,0.73],stardust:[272,0.31],starlit:[242,0.27],sunflower:[28,0.57],sunweave:[352,0.58],sweetheart:[358,0.72],tharcade:[252,0.25],thbunny:[32,0.88],thcandy:[358,0.84],thcarnival:[2,0.43],thclockwork:[18,0.4],thdragonling:[298,0.71],thfairy:[62,0.68],thfoxwood:[18,0.49],thgem:[288,0.62],thgothic:[352,0.23],thharvest:[36,0.7],thholly:[2,0.45],thhoney:[12,0.21],thhourglass:[22,0.52],thidol:[342,0.78],thinferno:[358,0.64],thkitty:[28,0.86],thknight:[218,0.38],thlantern:[2,0.6],thlibrary:[18,0.35],thlotus:[352,0.86],thmeadow:[-1,0.92],thmelody:[332,0.3],thnorthlight:[198,0.34],thoasis:[36,0.7],thocean:[198,0.63],thowl:[232,0.25],thpapillon:[208,0.81],thpirate:[358,0.31],thpumpkin:[322,0.3],thrainbow:[278,0.78],throse:[358,0.9],throyal:[292,0.26],thsakura:[358,0.89],thseaside:[178,0.62],thsnowfall:[212,0.68],thstarmoon:[282,0.34],thstorm:[-1,0.4],thteaparty:[-1,0.62],thtropic:[2,0.8],tidal:[18,0.67],willow:[288,0.69],xmangel:[-1,0.87],xmelf:[118,0.22],xmfairy:[-1,0.8],xmpenguin:[22,0.62],xmsnow:[2,0.69],xmtree:[82,0.3]};
const Dyes = {
  // c = hue, saturation, how light the cloth becomes on average, dimmed by; css = the jar; recipe from finds; alchemy level
  list: {
    sun: { name: 'Sun Gold', c: [42, .85, .78, 1], css: '#e8b53a', lv: 1, need: { sunpetal: 3 } }, leaf: { name: 'Leaf Green', c: [105, .6, .56, .9], css: '#5d9a45', lv: 1, need: { dewleaf: 3 } },
    sky: { name: 'Sky Blue', c: [200, .65, .66, 1], css: '#4b9fcb', lv: 1, need: { moonbell: 3 } }, rose: { name: 'Rose Pink', c: [342, .62, .66, 1], css: '#cf5f86', lv: 1, need: { redberry: 3 } },
    mint: { name: 'Sea Mint', c: [162, .6, .66, 1], css: '#4fae90', lv: 2, need: { dewleaf: 2, moonbell: 2 } }, sapphire: { name: 'Sapphire', c: [222, .8, .56, .9], css: '#3c5cb4', lv: 2, need: { woodberry: 3, moonbell: 1 } },
    violet: { name: 'Violet', c: [268, .62, .6, .95], css: '#8560c4', lv: 3, need: { woodberry: 2, redberry: 2 } }, coral: { name: 'Coral', c: [12, .75, .66, 1], css: '#dd6f55', lv: 3, need: { emberroot: 2, sunpetal: 1 } },
    copper: { name: 'Copper', c: [22, .75, .5, .86], css: '#a8623a', lv: 4, need: { emberroot: 3, woodberry: 1 } }, plum: { name: 'Plum', c: [310, .6, .55, .94], css: '#a84f9b', lv: 5, need: { lotus: 3, woodberry: 1 } },
    night: { name: 'Midnight', c: [236, .55, .5, .58], css: '#2c3164', lv: 6, need: { woodberry: 4, moonbell: 2 } }, snow: { name: 'Snow White', c: [215, .12, .9, 1], css: '#eef2f8', lv: 7, need: { moonbell: 3, skybloom: 2 } }
  },
  dayMs: 864e5, lasting: 6, keep: 999, xp: 10, need: lv => 30 + 20 * lv, maxLv: 10,
  split(id) { const i = String(id).indexOf('_'); return i < 0 ? [id, ''] : [id.slice(0, i), id.slice(i + 1)]; },
  state(s) { return s.dyes ??= { f: {}, d: {}, x: 0, on: {} }; },
  look(s) { return s.dyes || { f: {}, d: {}, x: 0, on: {} }; },
  level(s) { let lv = 1, x = this.look(s).x; while (lv < this.maxLv && x >= this.need(lv)) { x -= this.need(lv); lv++; } return { lv, x, need: this.need(lv) }; },
  finds(s, id) { return this.look(s).f[id] || 0; }, jars(s, id) { return this.look(s).d[id] || 0; },
  can(s, id) { const y = this.list[id]; return !!y && this.level(s).lv >= y.lv && this.jars(s, id) < this.keep ? Math.min(...Object.entries(y.need).map(([f, n]) => Math.floor(this.finds(s, f) / n))) : 0; },
  make(s, id, n = 1) { n = Math.min(n, this.can(s, id), this.keep - this.jars(s, id)); if (n < 1) return 0; const v = this.state(s); for (const [f, k] of Object.entries(this.list[id].need)) v.f[f] -= k * n; v.d[id] = (v.d[id] || 0) + n; v.x = Math.min(1e6, v.x + this.xp * n); return n; },
  gain(s, id, n = 1) { const v = this.state(s); v.d[id] = Math.min(this.keep, (v.d[id] || 0) + n); },
  worn(s, gown, now = Date.now()) { const o = s.dyes?.on?.[gown]; return o && this.list[o[0]] && (!o[1] || o[1] > now) ? o : null; },
  color(s, gown, id, good, now = Date.now()) {
    const n = good ? this.lasting : 1; if (!this.list[id] || !(gown in DYE_TONES) || this.jars(s, id) < n) return false; const v = this.state(s), o = this.worn(s, gown, now);
    v.d[id] -= n; v.on[gown] = [id, good ? 0 : (o && o[0] === id && o[1] ? o[1] : now) + this.dayMs]; return true;
  },
  wash(s, gown) { if (s.dyes?.on) delete s.dyes.on[gown]; },
  due(s) { return Object.keys(this.list).some(id => this.can(s, id) > 0); },
  valid(v) {
    const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b, obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    return v === undefined || obj(v) && obj(v.f) && Object.entries(v.f).every(([k, n]) => (typeof Forage === 'undefined' || k in Forage.finds) && int(n, 0, 1e6)) && obj(v.d) && Object.entries(v.d).every(([k, n]) => k in this.list && int(n, 0, this.keep)) && int(v.x, 0, 1e6)
      && obj(v.on) && Object.entries(v.on).every(([g, o]) => g in DYE_TONES && Array.isArray(o) && o.length === 2 && o[0] in this.list && int(o[1], 0, 1e15));
  },
  // the colouring itself on RGBA bytes (same rules as scripts/dye_tones.py)
  paint(d, [tone, mv], id) {
    const [th, ts, aim, less] = this.list[id].c, pow = Math.max(.5, Math.min(2.2, Math.log(aim) / Math.log(Math.max(.12, Math.min(.95, mv))))), top = id === 'sun' ? .9 : id === 'leaf' ? .6 : .7, st = (x, a, b) => x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a), hd = (a, b) => Math.abs(((a - b + 540) % 360) - 180), cloth = tone >= 0, gold = cloth && hd(tone, 43) > 22, skin = cloth && hd(tone, 18) > 30, dim = !['sun', 'snow', 'coral'].includes(id);
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, V = Math.max(r, g, b), c = V - Math.min(r, g, b), Sa = V ? c / V : 0; let H = 0, w, nh = th, ns, nv;
      if (c) H = V === r ? 60 * (((g - b) / c + 6) % 6) : V === g ? 60 * ((b - r) / c + 2) : 60 * ((r - g) / c + 4);
      if (cloth) {
        w = (1 - st(hd(H, tone), 55, 90)) * st(Sa, .06, .18); if (gold && Sa > .28) w *= st(hd(H, 43), 13, 24); if (skin) w *= 1 - (1 - st(hd(H, 18), 10, 18)) * st(V, .55, .75) * (1 - st(Sa, .6, .75)); if (w <= 0) continue;
        nh = th + (((H - tone + 540) % 360) - 180) * .3; ns = id === 'snow' ? Sa * .16 : Math.min(top, Sa * .4 + ts * st(Sa, .05, .5) * .55);
      } else { w = (1 - st(Sa, .22, .42)) * st(V, .03, .12); if (w <= 0) continue; ns = ts * (.45 + .5 * (1 - V)); }
      nv = Math.max(V, 1e-4) ** pow * less; if (dim) nv *= 1 - .12 * st(ns, .45, .7) * st(nv, .7, 1);
      nh = ((nh % 360) + 360) % 360 / 60; const k = Math.floor(nh), f = nh - k, p = nv * (1 - ns), q = nv * (1 - ns * f), t = nv * (1 - ns * (1 - f)), [R, G, B] = k === 0 ? [nv, t, p] : k === 1 ? [q, nv, p] : k === 2 ? [p, nv, t] : k === 3 ? [p, q, nv] : k === 4 ? [t, p, nv] : [nv, p, q];
      d[i] += (R * 255 - d[i]) * w; d[i + 1] += (G * 255 - d[i + 1]) * w; d[i + 2] += (B * 255 - d[i + 2]) * w;
    }
  }
};
if (typeof globalThis !== 'undefined') globalThis.Dyes = Dyes;
// The gown as the compositor should draw it for HER now: plain id, or "<gown>_<dye>".
function dyeOn(gown) { const o = typeof S !== 'undefined' && S && Dyes.worn(S, gown); return o ? gown + '_' + o[0] : gown; }
function dyedLook() { const l = registeredLook(); return { ...l, dress: dyeOn(l.dress) }; }
// The asset of a (dyed) gown: dyeArt('fit-shoot-', 'grove_rose', '-hands') = 'dye|grove|rose|fit-shoot-grove-hands'. dyeImage loads either kind.
function dyeArt(pre, dress, post = '') { const [g, y] = Dyes.split(dress); return y ? `dye|${g}|${y}|${pre}${g}${post}` : pre + g + post; }
const dyeCache = new Map();
function dyeImage(id) {
  if (!id.startsWith('dye|') && !seamGown(id)) return styleImage(artPath(id)); if (dyeCache.has(id)) { const p = dyeCache.get(id); dyeCache.delete(id); dyeCache.set(id, p); return p; }
  const [, g, y, art] = id.startsWith('dye|') ? id.split('|') : [0, '', '', id], p = seamImage(art).then(im => y ? dyeCanvas(im, g, y) : im).catch(e => { dyeCache.delete(id); throw e; }); dyeCache.set(id, p); while (dyeCache.size > 8) dyeCache.delete(dyeCache.keys().next().value); return p;
}
// A gown's layer carries scraps of the skin the painter touched beside it (2026-12-31, user: "look closer at the hands and the shoulders"): cut off hard they left pale lines on arms and
// shoulders. Where such a scrap has the colour of the body below it fades out towards its edge; in the narrow slit under the raised arm the thin scraps go altogether.
const seamGown = id => /^fit-(control|shoot)-[a-z0-9]+$/.test(id) && !/-(body|swim)$/.test(id);
const SEAM = { fade: 12, like: 30, y0: 80, y1: 1100, slit: [262, 306, 410, 352] };
function seamImage(art) {
  if (!seamGown(art)) return styleImage(artPath(art)); const shoot = art.startsWith('fit-shoot-');
  return Promise.all([styleImage(artPath(art)), styleImage(artPath(shoot ? 'fit-shoot-body' : 'fit-control-body'))]).then(([im, body]) => {
    const W = im.naturalWidth, H = im.naturalHeight; if (W !== 1000 || H !== 1600 || body.naturalWidth !== 1000) return im;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, c = mk(), x = c.getContext('2d', { willReadFrequently: true }), y = mk().getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0); y.drawImage(body, 0, SEAM.y0); const h = SEAM.y1 - SEAM.y0, D = x.getImageData(0, SEAM.y0, W, h); seamClean(D.data, y.getImageData(0, SEAM.y0, W, h).data, W, h, shoot); x.putImageData(D, 0, SEAM.y0); return c;
  });
}
function seamClean(d, b, W, H, shoot) {
  const F = SEAM.fade, n = new Uint8Array(W * H), at = (x, y) => n[y * W + x];
  // steps to the nearest empty pixel, at most F
  for (let i = 0; i < n.length; i++) n[i] = d[i * 4 + 3] < 30 ? 0 : F;
  for (let y = 1; y < H; y++) for (let i = y * W + 1, e = (y + 1) * W - 1; i < e; i++) if (n[i]) { const m = Math.min(n[i - 1], n[i - W], n[i - W - 1] + .4, n[i - W + 1] + .4) + 1; if (m < n[i]) n[i] = m; }
  for (let y = H - 2; y >= 0; y--) for (let i = (y + 1) * W - 2, e = y * W; i > e; i--) if (n[i]) { const m = Math.min(n[i + 1], n[i + W], n[i + W + 1] + .4, n[i + W - 1] + .4) + 1; if (m < n[i]) n[i] = m; }
  if (shoot) { const [x0, y0, x1, y1] = SEAM.slit, o = SEAM.y0, cut = []; for (let y = y0 - o; y < y1 - o; y++) for (let x = x0; x < x1; x++) { if (!d[(y * W + x) * 4 + 3]) continue; let m = 0; for (let v = -5; v <= 5; v += 1) for (let u = -5; u <= 5; u += 1) m = Math.max(m, at(x + u, y + v)); if (m <= 4) cut.push(y * W + x); } for (const i of cut) d[i * 4 + 3] = 0; }
  for (let i = 0; i < n.length; i++) {
    const k = i * 4, m = n[i]; if (!m || m >= F || b[k + 3] < 240) continue; const r = b[k], g = b[k + 1], l = b[k + 2]; if (r < 150 || r - g < 12 || g - l < 3) continue;
    const w = m <= 3 && d[k] > 190 && d[k] - d[k + 2] > 34 ? 60 : SEAM.like;   // the very rim is paler than the skin
    if (Math.abs(d[k] - r) < w && Math.abs(d[k + 1] - g) < w && Math.abs(d[k + 2] - l) < w) d[k + 3] = d[k + 3] * (m - 1) / (F - 1);
  }
  // where cloth ends on skin (a collar, a strap) its edge was cut hard: one soft step
  const e = []; for (let y = 2; y < H - 2; y++) for (let i = y * W + 2, z = (y + 1) * W - 2; i < z; i++) if (n[i] && n[i] <= 2.5 && b[i * 4 + 3] > 240) { let s = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) s += d[(i + v * W + u) * 4 + 3]; e.push(i, Math.min(d[i * 4 + 3], (s / 25 - 60) * 1.7)); }
  for (let i = 0; i < e.length; i += 2) d[e[i] * 4 + 3] = e[i + 1];
}
function dyeCanvas(im, g, y) { const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height); Dyes.paint(d.data, DYE_TONES[g] || [-1, .6], y); x.putImageData(d, 0, 0); return c; }
// The painted running / flying sheets of a dyed gown, as a picture address for the home scene ('' until it is made).
const dyeSheets = new Map();
function dyeSheet(id, dress) {
  const [g, y] = Dyes.split(dress), k = id + '_' + y; if (!y) return ''; if (dyeSheets.has(k)) return dyeSheets.get(k); dyeSheets.set(k, '');
  const im = new Image(); im.src = artPath(id); im.decode().then(() => new Promise(r => dyeCanvas(im, g, y).toBlob(r, 'image/webp', .92))).then(b => { for (const [q, u] of dyeSheets) if (u && !q.endsWith('_' + y)) { URL.revokeObjectURL(u); dyeSheets.delete(q); } dyeSheets.set(k, URL.createObjectURL(b)); }).catch(() => { }); return '';
}

// DYE_UI ------------------------------------------------------------------------------------------------------------
let dyFrom = 'yard', dyTab = 'make', dyGown = '', dyPick = 'rose';
// a jar of dye, drawn here: glass, the colour, a cork and a gold ring
function dyeJar(id, cls = '') { const c = Dyes.list[id].css; return `<svg class="dye-jar ${cls}" viewBox="0 0 64 72" role="img" aria-label="${Dyes.list[id].name}"><path d="M22 18h20v7c10 5 15 12 15 22 0 13-9 21-25 21S7 60 7 47c0-10 5-17 15-22z" fill="#f6fbff" stroke="#9fb3c8" stroke-width="2.5"/><path d="M11 45c6-4 12 3 21 0s14-4 21 0c1 13-7 19.500-21 19.500S10 58 11 45z" fill="${c}"/><path d="M11 45c6-4 12 3 21 0s14-4 21 0c-6 5-13 1-21 4s-15 1-21-4z" fill="#fff" opacity=".35"/><path d="M17 34c-4 4-5 8-5 12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="20" y="14" width="24" height="7" rx="3.500" fill="#e6bd5f" stroke="#a97a24" stroke-width="1.500"/><path d="M24 4h16l-1.500 11h-13z" fill="#b98a5a" stroke="#84592f" stroke-width="1.500"/></svg>`; }
function dyesOpen(from, tab) { dyFrom = from || (screen === 'dyes' ? dyFrom : screen); if (tab) dyTab = tab; go('dyes'); }
function dyGowns() { const l = fittingDresses.filter(([id]) => id in DYE_TONES && ownsRegisteredDress(id)), now = registeredLook().dress; return l.sort((a, b) => (b[0] === now) - (a[0] === now)); }
function dyLeft(o) { return o[1] ? sureTime(o[1] - Date.now()) + ' left' : 'for good'; }
function showDyes() {
  const painted = typeof heroPainted === 'function' && heroPainted(), lv = Dyes.level(S), ids = Object.keys(Dyes.list), top = `<div class="dy-top"><button class="yd-back" data-back aria-label="Back" onclick="go(dyFrom==='dyes'?'yard':dyFrom)">‹</button><div class="yd-rib">Dyes</div><button class="yd-q" aria-label="Rules" onclick="dyRules()">${denPlain}?</button></div>
    <div class="yd-tabs"><button class="${dyTab === 'make' ? 'on' : ''}" onclick="dyTab='make';showDyes()">${denPlain}Make dyes</button><button class="${dyTab === 'wear' ? 'on' : ''}" onclick="dyTab='wear';showDyes()">${denPlain}Colour a gown</button></div>`;
  const keep = document.querySelector('.dy-gowns')?.scrollLeft || 0;
  if (dyTab === 'make') {
    $('#main').innerHTML = `<section class="yd-page dy">${top}<div class="dy-lv"><b>Alchemy Lv. ${lv.lv}</b><i><u style="width:${lv.lv >= Dyes.maxLv ? 100 : lv.x / lv.need * 100}%"></u></i><small>${lv.lv >= Dyes.maxLv ? 'max' : lv.x + ' / ' + lv.need}</small></div>
      <div class="dy-list">${ids.map(id => { const y = Dyes.list[id], open = lv.lv >= y.lv, n = Dyes.can(S, id); return `<div class="dy-card ${open ? '' : 'shut'}">${dyeJar(id)}<div><b>${y.name}</b><small>You have ${Dyes.jars(S, id)}</small><span class="dy-need">${Object.entries(y.need).map(([f, k]) => `<em class="${Dyes.finds(S, f) >= k ? 'ok' : ''}">${wkArt(f)}${Dyes.finds(S, f)}/${k}</em>`).join('')}</span></div>${open ? `<button class="den-gold" ${n ? '' : 'disabled'} onclick="dyMake('${id}')">${denPlain}Make${n > 1 ? ' ×' + n : ''}</button>` : `<u>Alchemy Lv. ${y.lv}</u>`}</div>`; }).join('')}</div>
      <div class="yd-acts"><button onclick="walkOpen()">${denPlain}<img src="${artPath('yard-f-basket')}" alt="">Go for a walk</button></div></section>`; return;
  }
  if (painted) { $('#main').innerHTML = `<section class="yd-page dy">${top}<div class="dy-none">${dyeJar('violet')}<p><b>Dyes are for a Skyarcher's gowns.</b></p><p>As a ${Heroes.cls(S.hero.cls).name} your clothes and face are one painting, so the face would change colour too.</p></div></section>`; return; }
  const gowns = dyGowns(); if (!gowns.some(g => g[0] === dyGown)) dyGown = gowns[0]?.[0] || 'grove'; const o = Dyes.worn(S, dyGown), n = Dyes.jars(S, dyPick), wearing = registeredLook().dress === dyGown, L = registeredLook(), w = S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13);
  $('#main').innerHTML = `<section class="yd-page dy">${top}<div class="dy-stage"><figure><img src="${registeredLookPath(dyeOn(dyGown), L.hair, 0, '', '')}" alt=""><figcaption>${o ? Dyes.list[o[0]].name + ' · ' + dyLeft(o) : 'Now'}</figcaption></figure><figure class="new"><img src="${registeredLookPath(dyGown + '_' + dyPick, L.hair, 0, '', '')}" alt=""><figcaption>${Dyes.list[dyPick].name}</figcaption></figure></div>
    <div class="dy-jars">${ids.map(id => `<button class="${id === dyPick ? 'on' : ''} ${Dyes.jars(S, id) ? '' : 'no'}" aria-label="${Dyes.list[id].name}" onclick="dyPick='${id}';showDyes()">${denPlain}${dyeJar(id)}<b>${Dyes.jars(S, id)}</b></button>`).join('')}</div>
    <div class="dy-gowns">${gowns.map(([id, name]) => `<button class="${id === dyGown ? 'on' : ''}" onclick="dyGown='${id}';showDyes()">${denPlain}${fxDressArt(`previewRegisteredDress('${id}')`, artPath('fit-icon-' + id))}<small>${name}</small>${Dyes.worn(S, id) ? `<i style="background:${Dyes.list[Dyes.worn(S, id)[0]].css}"></i>` : ''}</button>`).join('')}</div>
    <div class="yd-acts dy-acts"><button class="den-gold" ${n >= 1 ? '' : 'disabled'} onclick="dyColor(0)">${denPlain}<span>One day<small>1 jar</small></span></button><button class="den-gold" ${n >= Dyes.lasting ? '' : 'disabled'} onclick="dyColor(1)">${denPlain}<span>For good<small>${n} / ${Dyes.lasting} jars</small></span></button>${o ? `<button onclick="dyWash()">${denPlain}<span>Wash out<small>free</small></span></button>` : ''}${wearing ? '' : `<button onclick="dyWear()">${denPlain}<span>Wear<small>this gown</small></span></button>`}</div></section>`;
  const g = document.querySelector('.dy-gowns'); if (g) g.scrollLeft = keep;
}
function dyRules() { howPop('Dyes', [[howPic('garden-sunpetal'), 'Gather', 'Plants grow on the Walk, every place has others.'], [dyeJar('sapphire'), 'Make', 'Every jar teaches you. New colours open with Alchemy.'], [dyeJar('rose'), 'Colour', `1 jar for a day, ${Dyes.lasting} jars of one colour for good.`]], 'The Lantern House at Home swaps a jar for food every day.'); }
function dyMake(id) { const n = Dyes.make(S, id, 99); if (!n) return; if (typeof trailTick === 'function') trailTick('dye', n); save(); showDyes(); toast(`+${n} ${Dyes.list[id].name}`); }
function dyColor(good) {
  const o = Dyes.worn(S, dyGown), run = () => { if (!Dyes.color(S, dyGown, dyPick, good)) return; save(); showDyes(); toast(good ? 'Coloured for good.' : 'Coloured for a day.'); };
  if (o && !o[1] && !(good && o[0] === dyPick)) return sureAsk('Colour over it?', [['lose', `${Dyes.list[o[0]].name}, which was for good (${Dyes.lasting} jars)`], ['know', good ? 'The new colour is for good.' : 'The new colour lasts one day, then the gown has its first colours again.'], ['keep', 'The gown itself']], 'Colour', run);
  if (o && !o[1]) return toast('It already has this colour for good.'); run();
}
function dyWash() { const o = Dyes.worn(S, dyGown), run = () => { Dyes.wash(S, dyGown); save(); showDyes(); }; if (o && !o[1]) return sureAsk('Wash it out?', [['lose', `${Dyes.list[o[0]].name} for good (${Dyes.lasting} jars)`], ['keep', 'The gown in its first colours']], 'Wash out', run); run(); }
function dyWear() { const old = [screen, fashionCategory]; try { screen = 'fashion'; fashionCategory = 'Dresses'; const L = registeredLook(); wearRegisteredLook(dyGown, L.hair); } finally { [screen, fashionCategory] = old; } showDyes(); }
