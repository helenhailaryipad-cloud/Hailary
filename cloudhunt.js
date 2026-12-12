'use strict';
// Cloud Hunt (2026-12-01): roaming sky beasts on the Cloud War four-faction map. Our own design.
// - Every UTC hour `perHour` beasts appear, one every `stagger` minutes, each for `life` minutes, on fixed open-sky
//   spots of the map. Everything about a beast (picture, level, golden or not, spot, which AI hunter takes it and when)
//   comes from its id = hour x 10 + k, so every viewer and every reload sees the same sky.
// - She taps a beast: a light card (level, recommended power, possible drops with chances, Hunt). A hunt spends one Hunt
//   Stamina (`daily` a UTC day + `buyMax` bought for prisms), is a short automatic fight, pays Cloud Tokens (the Cloud
//   Shop currency) and bag items rolled from the beast's table once per beast. Golden beasts (rare) pay more and a
//   better chest. Beasts above her power cannot be hunted ("Too strong").
// - AI hunters (labelled AI) take some beasts first; the Hunt Log lists their takes and her hunts.
// Rules first (pure), UI below CLOUDHUNT_UI. All numbers are placeholders.
const CloudHunt = {
  hourMs: 36e5, perHour: 4, stagger: 15 * 6e4, life: 45 * 6e4,
  // Open sky on the four-faction map (x / y in % of the 600 x 800 board), away from cities and their ribbons.
  spots: [[50, 54], [30, 8], [73, 67], [25, 65], [37, 22], [68, 88], [88, 38]],
  // Animated defender sheets (cloud-foe-t<n>) with their guardian painting for cards and the map.
  foes: [7, 8, 9, 10, 12, 13, 14, 16],
  names: { 7: 'Jade Antlerwolf', 8: 'Sapphire Bastion', 9: 'Ruby Gryphon', 10: 'Gilded Serpent', 12: 'Coral Hydra', 13: 'Glacier Mammoth', 14: 'Ember Mantis', 16: 'Moonveil Fox' },
  lvOdds: [30, 28, 22, 12, 8], goldChance: .1, aiTake: .3,
  daily: 5, buyMax: 2, buyPrice: 20,
  anchor: Date.UTC(2026, 10, 30),                  // a Monday: the recommended power is fixed for a UTC week
  needMul: [.5, .75, 1, 1.3, 1.7], goldNeed: 1.2,  // x her power when the week opened
  tokens: [30, 40, 55, 70, 90], goldTokens: 3,
  loot: [['chest1', 1, .45], ['stonebag', 1, .3], ['exp1', 1, .35], ['shardbag', 1, .15], ['wish', 1, .06]],
  goldLoot: [['chest2', 1, 1], ['chest3', 1, .25], ['gembox', 1, .4], ['wish', 2, .5]],
  lvLoot: .08,                                     // +8% chance a level above 1 (normal beasts)
  fightBase: 6, fightLv: 1.5, fightGold: 3,        // seconds of the automatic fight
  logMax: 20, keepHours: 3,
  hunters: ['Aeris', 'Bramble', 'Calder', 'Dove', 'Ember', 'Fable', 'Garnet', 'Hollis', 'Iris', 'Jasper', 'Kit', 'Linden', 'Marlow', 'Nell', 'Oakley', 'Pippa'],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  hour(now = Date.now()) { return Math.floor(now / this.hourMs); },
  week(now = Date.now()) { return Math.floor((now - this.anchor) / (7 * 864e5)); },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  // One beast from its id (hour x 10 + k).
  beast(id) {
    const h = Math.floor(id / 10), k = id % 10;
    if (!Number.isSafeInteger(id) || id < 0 || k >= this.perHour) return null;
    const r = this.rng(h * 7919 + k * 104729 + 13), art = this.foes[Math.floor(r() * this.foes.length)];
    let roll = r() * this.lvOdds.reduce((a, b) => a + b, 0), lv = 1;
    for (const w of this.lvOdds) { if (roll < w) break; roll -= w; lv++; }
    lv = Math.min(lv, this.lvOdds.length);
    const golden = r() < this.goldChance; if (golden) lv = Math.min(this.lvOdds.length, lv + 1);
    const at = h * this.hourMs + k * this.stagger, ends = at + this.life;
    const taken = r() < this.aiTake, when = r(), who = this.hunters[Math.floor(r() * this.hunters.length)];
    return { id, h, k, art, lv, golden, at, ends, name: (golden ? 'Golden ' : '') + this.names[art], spot: this.spots[(h * this.perHour + k) % this.spots.length],
      takenAt: taken ? Math.round(at + (.15 + .7 * when) * this.life) : null, by: taken ? who : null };
  },
  // Beasts in the sky at `now` (before AI takes and her own hunts).
  sky(now = Date.now()) {
    const h = this.hour(now), out = [];
    for (const hh of [h - 1, h]) for (let k = 0; k < this.perHour; k++) { const b = this.beast(hh * 10 + k); if (b && b.at <= now && now < b.ends) out.push(b); }
    return out;
  },
  blank(now) { return { day: this.day(now), used: 0, bought: 0, week: this.week(now), base: 0, got: [], wins: 0, golden: 0, log: [] }; },
  state(s, now = Date.now()) {
    const v = s.chunt && typeof s.chunt === 'object' ? s.chunt : this.blank(now);
    if (v.day !== this.day(now)) { v.day = this.day(now); v.used = 0; v.bought = 0; }
    const h = this.hour(now); v.got = v.got.filter(id => Math.floor(id / 10) >= h - this.keepHours);
    return v;
  },
  // Opens the week: the recommended power of every beast is a share of her power when the week opened.
  roll(s, power, now = Date.now()) {
    const v = this.state(s, now), w = this.week(now);
    if (v.week !== w || !v.base) { v.week = w; v.base = Math.max(100, Math.round(power || 0)); }
    s.chunt = v; return v;
  },
  valid(v) {
    const int = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e15;
    return v === undefined || !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.day)
      && Number.isSafeInteger(v.week) && [v.base, v.wins, v.golden].every(int)
      && Number.isInteger(v.used) && v.used >= 0 && v.used <= this.daily + this.buyMax && Number.isInteger(v.bought) && v.bought >= 0 && v.bought <= this.buyMax
      && Array.isArray(v.got) && v.got.length <= 200 && v.got.every(int) && new Set(v.got).size === v.got.length
      && Array.isArray(v.log) && v.log.length <= this.logMax && v.log.every(x => x && typeof x === 'object' && int(x.t) && int(x.id) && Number.isInteger(x.lv) && x.lv >= 1 && x.lv <= 5 && (x.g === 0 || x.g === 1) && int(x.tok));
  },
  left(v) { return this.daily + v.bought - v.used; },
  buy(s, now = Date.now()) {
    const v = this.state(s, now); if (v.bought >= this.buyMax || (s.scales || 0) < this.buyPrice) return false;
    s.scales -= this.buyPrice; v.bought++; s.chunt = v; return true;
  },
  need(b, base) { return Math.round(base * this.needMul[b.lv - 1] * (b.golden ? this.goldNeed : 1)); },
  // 'open' | 'taken' (an AI hunter got it first) | 'hunted' (hers) | 'gone' (flew away / not in the sky)
  status(s, b, now = Date.now()) {
    if (!b || now < b.at || now >= b.ends) return 'gone';
    if ((s.chunt?.got || []).includes(b.id)) return 'hunted';
    if (b.takenAt !== null && b.takenAt <= now) return 'taken';
    return 'open';
  },
  onMap(s, now = Date.now()) { return this.sky(now).filter(b => this.status(s, b, now) === 'open'); },
  table(b) { return b.golden ? this.goldLoot : this.loot.map(([id, n, p]) => [id, n, Math.min(1, p * (1 + this.lvLoot * (b.lv - 1)))]); },
  prize(b) { return this.tokens[b.lv - 1] * (b.golden ? this.goldTokens : 1); },
  fightSec(b) { return this.fightBase + this.fightLv * b.lv + (b.golden ? this.fightGold : 0); },
  stars(power, need) { return power >= need * 1.5 ? 3 : power >= need * 1.15 ? 2 : 1; },
  // One hunt: checks, spends a stamina, pays tokens and the rolled drops once for this beast.
  hunt(s, id, power, now = Date.now(), rng = Math.random) {
    const b = this.beast(id), st = this.status(s, b, now);
    if (st === 'gone') return { ok: false, why: 'This beast has flown away.' };
    if (st === 'hunted') return { ok: false, why: 'You already hunted this beast.' };
    if (st === 'taken') return { ok: false, why: b.by + ' (AI) got it first.' };
    const v = this.roll(s, power, now);
    if (this.left(v) < 1) return { ok: false, why: 'No Hunt Stamina left today.' };
    const need = this.need(b, v.base);
    if (power < need) return { ok: false, why: 'Too strong: recommended power ' + need + '.' };
    v.used++; v.got.push(b.id); v.wins++; if (b.golden) v.golden++;
    const tokens = this.prize(b), items = {};
    for (const [item, n, p] of this.table(b)) if (rng() < p) items[item] = (items[item] || 0) + n;
    const c = WonderGear.cloudState(s, now); c.tokens += tokens; s.cloud = c;
    for (const [item, n] of Object.entries(items)) WonderGear.bagAdd(s, item, n);
    v.log.unshift({ t: now, id: b.id, lv: b.lv, g: b.golden ? 1 : 0, tok: tokens }); v.log.length = Math.min(v.log.length, this.logMax);
    s.chunt = v;
    return { ok: true, b, need, stars: this.stars(power, need), tokens, items, sec: this.fightSec(b) };
  },
  // The log: AI takes of the last `keepHours` hours that already happened, and her own hunts, newest first.
  log(s, now = Date.now()) {
    const h = this.hour(now), out = [];
    for (let hh = h - this.keepHours + 1; hh <= h; hh++) for (let k = 0; k < this.perHour; k++) {
      const b = this.beast(hh * 10 + k); if (b && b.takenAt !== null && b.takenAt <= now && b.takenAt < b.ends && !(s.chunt?.got || []).includes(b.id)) out.push({ t: b.takenAt, b, ai: true, who: b.by });
    }
    for (const x of s.chunt?.log || []) { const b = this.beast(x.id); if (b) out.push({ t: x.t, b, me: true, tok: x.tok }); }
    return out.sort((a, c) => c.t - a.t).slice(0, 30);
  },
};

// ==== CLOUDHUNT_UI ======================================================================================================
let chuntPlay = null, chuntGen = 0;
const chuntFmt = n => (typeof fmt === 'function' ? fmt(n) : String(n));
const chuntMin = ms => { const m = Math.max(0, Math.ceil(ms / 6e4)); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; };
function chuntState() { return CloudHunt.roll(S, stats().power); }
function chuntPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'ch2-pop'); }
function chuntIcon(cls = '') { return `<img class="ch2-ico ${cls}" src="${artPath('chunt-icon')}" alt="" draggable="false">`; }
function chuntStaminaIcon() { return `<img class="ch2-sta" src="${artPath('chunt-stamina')}" alt="" draggable="false">`; }
// Tool bar entry of the Cloud War map (cityCloudWar).
function cloudHuntTool() {
  const n = CloudHunt.onMap(S).length;
  return `<button class="cloud-tool ch2-tool" onclick="cloudHuntShow()">${denPlain}${chuntIcon('cloud-ti')}Cloud Hunt${n ? `<i class="ch2-count">${n}</i>` : ''}</button>`;
}
// Beasts drawn on the four-faction board (cloudFourBoard, viewBox 600 x 800). The layer is always there (even with no
// beast) so `cloudHuntLive` can patch it in place.
function cloudHuntLayer(now = Date.now()) {
  const list = CloudHunt.onMap(S, now);
  return `<g class="ch2-layer"><defs><radialGradient id="ch2Glow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#cfe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fd0ff" stop-opacity="0"/></radialGradient><radialGradient id="ch2GoldGlow"><stop offset="0" stop-color="#fff6c0" stop-opacity="1"/><stop offset=".5" stop-color="#ffcf4a" stop-opacity=".65"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient></defs>${list.map(b => chuntBeastSvg(b, now)).join('')}</g>`;
}
const chuntPill = (b, now) => `Lv.${b.lv} · ${chuntMin(b.ends - now)}`;
function chuntBeastSvg(b, now) {
  const sp = typeof cloudHuntSpot === 'function' ? cloudHuntSpot(b.spot) : b.spot, x = sp[0] * 6, y = sp[1] * 8, s = b.golden ? 54 : 46, d = (1.8 + b.k * .3).toFixed(1);
  return `<g class="ch2-beast${b.golden ? ' gold' : ''}" data-ch2="${b.id}" transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${b.name}, level ${b.lv}, sky beast" onclick="event.stopPropagation();cloudHuntCard(${b.id})" style="cursor:pointer">
<rect x="-34" y="${-s - 6}" width="68" height="${s + 26}" fill="transparent"/><ellipse cx="0" cy="${-s * .45}" rx="${s * .72}" ry="${s * .62}" fill="url(#${b.golden ? 'ch2GoldGlow' : 'ch2Glow'})"><animate attributeName="opacity" values=".75;1;.75" dur="${d}s" repeatCount="indefinite"/></ellipse>
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="${d}s" repeatCount="indefinite"/><image href="${artPath('guardian-t' + b.art)}" x="${-s / 2}" y="${-s}" width="${s}" height="${s}"/>${b.golden ? '<path d="M-20 -46l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#fff8c0"><animate attributeName="opacity" values="0;1;0" dur="1.3s" repeatCount="indefinite"/></path><path d="M21 -30l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#fff"><animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/></path>' : ''}</g>
<rect x="-25" y="2" width="50" height="12" rx="6" fill="${b.golden ? '#fff3c4' : '#f4f9ff'}" stroke="${b.golden ? '#d79a1e' : '#8fb3dc'}" stroke-width="1.2"/><text y="11" font-size="7.6" font-weight="800" fill="${b.golden ? '#8a5a08' : '#2c4a72'}" data-ch2-left>${chuntPill(b, now)}</text></g>`;
}
// Live sky (2026-12-02): while the four-faction map is open, a light timer patches only the beast layer, the tool's count
// and an open Cloud Hunt pop-up: pills count down, beasts that flew away or an AI hunter took fade out, new ones fade in.
// The board itself is never redrawn here (no flicker; scroll and the fog reveal stay as they are).
const CHUNT_LIVE_MS = 10000;
let chuntTimer = 0;
function cloudHuntWatch() {
  clearInterval(chuntTimer);
  chuntTimer = setInterval(() => {
    if (screen !== 'cloudWar') { clearInterval(chuntTimer); chuntTimer = 0; return; }
    if (!document.hidden) cloudHuntLive();
  }, CHUNT_LIVE_MS);
}
function cloudHuntLive(now = Date.now()) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const layer = document.querySelector('.cloud-four-board .ch2-layer');
  if (layer && typeof layer.querySelectorAll === 'function') {
    const list = CloudHunt.onMap(S, now), ids = new Set(list.map(b => String(b.id)));
    layer.querySelectorAll('.ch2-beast[data-ch2]').forEach(el => {
      if (ids.has(el.getAttribute('data-ch2')) || el.classList.contains('ch2-out')) return;
      el.classList.add('ch2-out'); el.removeAttribute('onclick'); el.removeAttribute('role'); el.removeAttribute('tabindex'); setTimeout(() => el.remove(), 700);
    });
    for (const b of list) {
      const el = layer.querySelector(`.ch2-beast[data-ch2="${b.id}"]:not(.ch2-out)`);
      if (el) { const t = el.querySelector('[data-ch2-left]'), txt = chuntPill(b, now); if (t && t.textContent !== txt) t.textContent = txt; continue; }
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); tmp.innerHTML = chuntBeastSvg(b, now);
      const g = tmp.firstElementChild; if (!g) continue; g.classList.add('ch2-in'); layer.appendChild(g);
    }
  }
  const tool = document.querySelector('.ch2-tool');
  if (tool && typeof tool.querySelector === 'function') { const n = CloudHunt.onMap(S, now).length, c = tool.querySelector('.ch2-count'); if ((c ? c.textContent : '') !== (n ? String(n) : '')) tool.outerHTML = cloudHuntTool(); }
  const modal = document.querySelector('#modal');
  if (!modal || !modal.open || typeof modal.querySelector !== 'function') return;
  const list = modal.querySelector('.ch2-list');
  if (list) { const html = chuntRows(now), top = list.scrollTop; if (list.dataset.sig !== html) { list.innerHTML = html; list.dataset.sig = html; list.scrollTop = top; } }
  const card = modal.querySelector('[data-ch2-card]');
  if (card) chuntCardLive(card, now);
}
function chuntDrops(b) {
  bagArtVars();
  return CloudHunt.table(b).map(([id, n, p]) => `<span class="bag-gain loot-maybe" style="--rarity:${bagHue(WonderGear.bagItemById[id].rarity)}" title="${WonderGear.bagItemById[id].name}">${bagIcon(id)}<b>${p >= 1 ? '×' + n : Math.round(p * 100) + '%'}</b></span>`).join('');
}
function chuntStamina(v) { return `<span class="ch2-stamina">${chuntStaminaIcon()}Hunt Stamina <b>${CloudHunt.left(v)} / ${CloudHunt.daily + v.bought}</b><button class="ch2-plus" aria-label="Buy Hunt Stamina" onclick="cloudHuntBuyAsk()">${denPlain}+</button></span>`; }
// Overview: stamina, the beasts in the sky now, Hunt Log and rules.
function chuntRows(now = Date.now()) {
  const v = chuntState(), power = stats().power;
  return CloudHunt.sky(now).map(b => {
    const st = CloudHunt.status(S, b, now), need = CloudHunt.need(b, v.base);
    const tag = st === 'hunted' ? '<em class="done">Hunted</em>' : st === 'taken' ? `<em class="off">${esc(b.by)} <small>AI</small> got it</em>` : power < need ? '<em class="off">Too strong</em>' : `<em class="go">Hunt ›</em>`;
    return `<button class="ch2-row${b.golden ? ' gold' : ''}${st === 'open' ? '' : ' shut'}" onclick="cloudHuntCard(${b.id})">${denPlain}<img src="${artPath('guardian-t' + b.art)}" alt=""><span><b>${esc(b.name)}</b><small>Lv. ${b.lv} · power ${chuntFmt(need)} · ${st === 'open' ? 'leaves in ' + chuntMin(b.ends - now) : st === 'hunted' ? 'yours' : 'gone'}</small></span>${tag}</button>`;
  }).join('') || '<p class="ch2-empty">The sky is quiet. New beasts come every 15 minutes.</p>';
}
// Overview: stamina, the beasts in the sky now, Hunt Log and rules.
function cloudHuntShow() {
  const v = chuntState(), rows = chuntRows();
  chuntPop(`<div class="ch2-head">${chuntIcon()}<div><h2>Cloud Hunt</h2><p>Sky beasts roam between the cities. Tap one on the map or below.</p></div></div>
  ${chuntStamina(v)}<div class="ch2-list">${rows}</div>
  <div class="den-actions ch2-acts"><button class="ch2-soft" onclick="cloudHuntLog()">${denPlain}Hunt Log</button><button class="ch2-soft" onclick="cloudHuntRules()">${denPlain}Rules</button></div>`);
  const list = typeof document !== 'undefined' && typeof document.querySelector === 'function' && document.querySelector('#modal .ch2-list');
  if (list && list.dataset) list.dataset.sig = rows;
}
// What the beast card says about a beast at `now` (also refreshes an open card).
function chuntCardInfo(b, now = Date.now()) {
  const v = chuntState(), st = CloudHunt.status(S, b, now), need = CloudHunt.need(b, v.base), power = stats().power;
  const ok = st === 'open' && power >= need && CloudHunt.left(v) > 0;
  const why = st === 'gone' ? 'This beast has flown away.' : st === 'hunted' ? 'You hunted this beast.' : st === 'taken' ? esc(b.by) + ' <small>AI</small> got it first.' : power < need ? 'Too strong for you now.' : CloudHunt.left(v) < 1 ? 'No Hunt Stamina left today.' : '';
  const left = st === 'open' ? 'leaves in <b>' + chuntMin(b.ends - now) + '</b>' : st === 'gone' ? '<b>flown away</b>' : st === 'taken' ? '<b>taken</b>' : '<b>hunted</b>';
  return { v, st, need, power, ok, why, left };
}
function chuntCardLive(card, now) {
  const b = CloudHunt.beast(Number(card.getAttribute('data-ch2-card'))); if (!b) return;
  const c = chuntCardInfo(b, now), sub = card.querySelector('[data-ch2-sub]'), why = card.querySelector('.ch2-why'), btn = card.querySelector('[data-ch2-hunt]');
  const subHtml = `Lv. ${b.lv} sky beast · ${c.left}`;
  if (sub && sub.innerHTML !== subHtml) sub.innerHTML = subHtml;
  if (why) { if (why.innerHTML !== c.why) why.innerHTML = c.why; why.hidden = !c.why; }
  if (btn) btn.disabled = !c.ok;
  card.classList.toggle('ch2-gone', c.st !== 'open');
}
function cloudHuntCard(id) {
  const now = Date.now(), b = CloudHunt.beast(id);
  if (!b || CloudHunt.status(S, b, now) === 'gone') { toast('This beast has flown away.'); cloudHuntLive(now); return; }
  const c = chuntCardInfo(b, now), { v, need, power, ok, why } = c;
  chuntPop(`<div class="ch2-card${b.golden ? ' gold' : ''}" data-ch2-card="${b.id}"><div class="ch2-stage"><img src="${artPath('guardian-t' + b.art)}" alt="${esc(b.name)}" draggable="false">${b.golden ? '<i class="ch2-rare">Golden beast</i>' : ''}</div>
  <h2>${esc(b.name)}</h2><p class="ch2-sub" data-ch2-sub>Lv. ${b.lv} sky beast · ${c.left}</p>
  <p class="ch2-pow">Recommended power <b class="${power >= need ? 'ok' : 'low'}">${chuntFmt(need)}</b> · yours ${chuntFmt(power)}</p>
  <h3>Possible rewards</h3><div class="bag-gains ch2-drops"><span class="bag-gain" style="--rarity:#9fd3ff">${cloudTokenIcon()}<b>×${CloudHunt.prize(b)}</b></span>${chuntDrops(b)}</div>
  ${chuntStamina(v)}<p class="ch2-why"${why ? '' : ' hidden'}>${why}</p>
  <div class="den-actions"><button class="ch2-soft" onclick="cloudHuntShow()">${denPlain}All beasts</button><button class="den-gold" data-ch2-hunt onclick="cloudHuntGo(${b.id})" ${ok ? '' : 'disabled'}>${denPlain}Hunt · 1 stamina</button></div></div>`);
}
function cloudHuntBuyAsk() {
  const v = chuntState();
  if (v.bought >= CloudHunt.buyMax) { toast('No more Hunt Stamina to buy today.'); return; }
  chuntPop(`<div class="ch2-head">${chuntStaminaIcon()}<div><h2>Hunt Stamina</h2><p>+1 hunt for <b>${CloudHunt.buyPrice}</b> prisms (${v.bought} / ${CloudHunt.buyMax} bought today).</p></div></div><div class="den-actions"><button class="ch2-soft" onclick="cloudHuntShow()">${denPlain}Back</button><button class="den-gold" onclick="cloudHuntBuy()">${denPlain}Buy · ${CloudHunt.buyPrice} prisms</button></div>`);
}
function cloudHuntBuy() { if (!CloudHunt.buy(S)) { toast('Not enough prisms.'); return; } save(); toast('+1 Hunt Stamina'); cloudHuntShow(); }
function cloudHuntRules() {
  const c = CloudHunt;
  chuntPop(`<div class="ch2-head">${chuntIcon()}<div><h2>Cloud Hunt</h2></div></div><p>1. Every hour ${c.perHour} sky beasts appear over the map, one every ${c.stagger / 6e4} minutes, and stay ${c.life / 6e4} minutes.</p>
  <p>2. A hunt is a short automatic fight and spends 1 Hunt Stamina: ${c.daily} a UTC day, up to ${c.buyMax} more for ${c.buyPrice} prisms each.</p>
  <p>3. Every beast pays Cloud Tokens and its drops once. A golden beast is rare and pays ×${c.goldTokens} tokens and a better chest.</p>
  <p>4. Recommended power is set for the week; a beast above your power cannot be hunted yet.</p>
  <p>5. AI hunters roam too: sometimes one gets a beast first. The Hunt Log shows who took what.</p>`);
}
function cloudHuntLog() {
  const list = CloudHunt.log(S), t = x => new Date(x).toISOString().slice(11, 16);
  chuntPop(`<div class="ch2-head">${chuntIcon()}<div><h2>Hunt Log</h2><p>The last ${CloudHunt.keepHours} hours (UTC)</p></div></div><div class="ch2-log">${list.length ? list.map(x => `<div class="${x.me ? 'me' : ''}${x.b.golden ? ' gold' : ''}"><b>${t(x.t)}</b><img src="${artPath('guardian-t' + x.b.art)}" alt=""><span>${x.me ? esc(S.name) : esc(x.who) + ' <small>AI</small>'} hunted <i>${esc(x.b.name)}</i> Lv. ${x.b.lv}</span>${x.me ? `<em>+${x.tok}</em>` : ''}</div>`).join('') : '<p class="ch2-empty">No hunts yet.</p>'}</div>
  <div class="den-actions"><button class="ch2-soft" onclick="cloudHuntShow()">${denPlain}Back</button></div>`);
}
function cloudHuntGo(id) {
  const r = CloudHunt.hunt(S, id, stats().power);
  if (!r.ok) { toast(r.why); cloudHuntLive(); cloudHuntCard(id); return; }
  if (typeof trailTick === 'function') trailTick('cloudhunt');
  save();
  if ($('#modal').open) $('#modal').close();
  chuntPlay = { r, at: Date.now(), done: false };
  chuntFightView();
}
// The fight: Reina (or the painted hero) and the animated beast on a Cloud War arena picture, played back for `sec`.
function chuntFightView() {
  const p = chuntPlay; if (!p) return;
  const b = p.r.b, gen = ++chuntGen, body = $('#main');
  body.innerHTML = `<section class="ch2-fight${b.golden ? ' gold' : ''}"><div class="ch2-top"><button data-back aria-label="Back to the map" onclick="cloudHuntSkip(true)">‹</button><h2>${esc(b.name)} <small>Lv. ${b.lv}</small></h2><span class="ch2-clock">⏱ <b data-ch2-clock></b></span></div>
  <div class="ch2-field" style="background-image:url('${artPath('cloud-arena-' + (b.id % 10))}')"><canvas width="1280" height="840" aria-label="${esc(S.name)} hunting ${esc(b.name)}"></canvas>
   <label class="ch2-hp"><i>${b.golden ? 'Golden beast' : 'Sky beast'}</i><progress max="1000" value="1000"></progress><b data-ch2-hp>100%</b></label></div>
  <div class="ch2-bottom"><span>Auto-hunting · <b>${esc(S.name)}</b></span><button class="ch2-skip" onclick="cloudHuntSkip()">${denPlain}Skip ››</button></div>
  <div class="ch2-info"><h3>Hunting for</h3><div class="bag-gains ch2-drops"><span class="bag-gain" style="--rarity:#9fd3ff">${cloudTokenIcon()}<b>×${p.r.tokens}</b></span>${chuntDrops(b)}</div><p>Drops are rolled once for this beast. Hunt Stamina left today: <b>${CloudHunt.left(S.chunt)}</b></p></div></section>`;
  if (typeof body.querySelector !== 'function') return;
  const canvas = body.querySelector('canvas'), ctx = canvas.getContext && canvas.getContext('2d'), bar = body.querySelector('progress'), num = body.querySelector('[data-ch2-hp]'), clock = body.querySelector('[data-ch2-clock]');
  if (!ctx) return;
  const sec = p.r.sec, actor = { clock: 0, heroShotAt: -1, spriteIdle: true }, g = { hitFX: [] }, shots = [], nums = [];
  let t = 0, last = performance.now(), nextShot = .3, nextOrb = 2, orb = null, hurt = -9;
  const frame = now => {
    if (gen !== chuntGen || !canvas.isConnected || !chuntPlay) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now; t += dt; actor.clock = t; if (typeof tickImpacts === 'function') tickImpacts(g, dt);
    const k = Math.min(1, t / sec), hp = 1 - k, dead = k >= 1;
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 640, 420);
    if (typeof cloudArenaFloor === 'function') cloudArenaFloor(ctx, 1, dead ? Math.max(0, 1 - (t - sec) / .6) : 1);
    if (!dead && t >= nextShot) { shots.push(t); actor.heroShotAt = t; nextShot = t + .6; }
    if (!dead && t >= nextOrb) { orb = t; nextOrb = t + 3; }
    ctx.save(); ctx.shadowColor = '#ffffffe6'; ctx.shadowBlur = 9; if (typeof drawReina === 'function') drawReina(ctx, actor, 140, 368, 155, 220); ctx.restore();
    const bow = typeof reinaBowPoint === 'function' ? reinaBowPoint(140, 368, 155, 220) : [200, 236];
    const foeA = dead ? Math.max(0, 1 - (t - sec) / .6) : 1;
    if (foeA > 0) { ctx.save(); ctx.globalAlpha = foeA; ctx.shadowColor = b.golden ? '#ffd361' : '#ffffffe6'; ctx.shadowBlur = b.golden ? 18 : 10; if (t - hurt < .12) ctx.filter = 'brightness(1.8)'; if (typeof drawCloudFoe === 'function') drawCloudFoe(ctx, b.art, 486, 369, 200, 245, t, nextOrb, orb, hurt); ctx.restore(); }
    for (let i = shots.length - 1; i >= 0; i--) {
      const q = (t - shots[i]) / .3;
      if (q >= 1) { shots.splice(i, 1); hurt = t; nums.push({ at: t, n: Math.round(800 + Math.random() * 600) * b.lv, x: 470 + Math.random() * 40, y: 200 }); if (typeof addImpact === 'function') addImpact(g, 480, 232, b.golden ? '#ffe27a' : '#fff0c0'); }
      else if (typeof drawGoldenArrow === 'function') drawGoldenArrow(ctx, bow[0] + (470 - bow[0]) * q, bow[1] + (236 - bow[1]) * q, 54, .02);
    }
    if (orb !== null) { const q = (t - orb) / .8; if (q >= 1) { orb = null; if (typeof addImpact === 'function') addImpact(g, 150, 240, '#d08aff'); } else { const x = 458 - 314 * q, y = 226 + 28 * q - 26 * Math.sin(Math.PI * q); ctx.save(); ctx.fillStyle = '#ffdbff'; ctx.shadowColor = '#b65fff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, 8, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); } }
    if (typeof paintImpacts === 'function') paintImpacts(ctx, g);
    for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i], a = (t - n.at) / .9; if (a >= 1) { nums.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - a; ctx.font = '900 20px Georgia'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#3a1a00'; ctx.fillStyle = b.golden ? '#ffe27a' : '#fff4d0'; ctx.strokeText(chuntFmt(n.n), n.x, n.y - 40 * a); ctx.fillText(chuntFmt(n.n), n.x, n.y - 40 * a); ctx.restore(); }
    bar.value = Math.round(hp * 1000); num.textContent = Math.ceil(hp * 100) + '%'; clock.textContent = Math.max(0, Math.ceil(sec - t)) + ' s';
    if (t >= sec + .8) { cloudHuntFinish(); return; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function cloudHuntSkip(leave) { if (!chuntPlay) { if (leave) cloudHuntBack(); return; } chuntGen++; if (leave) { chuntPlay = null; cloudHuntBack(); return; } cloudHuntFinish(); }
function cloudHuntBack() { chuntPlay = null; chuntGen++; if (typeof resultClose === 'function') resultClose(); if (screen === 'cloudWar') cityCloudWar(); else go('cloudWar'); }
function cloudHuntFinish() {
  const p = chuntPlay; if (!p || p.done) return; p.done = true; chuntGen++;
  const r = p.r, b = r.b, v = chuntState();
  bagArtVars();
  const tiles = `<span class="bag-gain" style="--rarity:#9fd3ff">${cloudTokenIcon()}<b>×${r.tokens}</b><small>Cloud Tokens</small></span>` + (typeof cloudItems === 'function' ? cloudItems(r.items) : '');
  resultShow({ title: b.golden ? 'Golden beast hunted!' : 'Beast hunted!', kicker: esc(b.name) + ' · Lv. ' + b.lv, stars: r.stars, score: r.tokens, label: 'Cloud Tokens', win: true,
    body: `<div class="bag-gains">${tiles}</div><p class="wr-note">Hunt Stamina left today: ${CloudHunt.left(v)} / ${CloudHunt.daily + v.bought}</p>`,
    buttons: [['Back to the map', 'gold', 'cloudHuntBack()'], ['Hunt Log', 'violet', 'cloudHuntBack();cloudHuntLog()']] });
}
