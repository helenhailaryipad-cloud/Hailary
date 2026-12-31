'use strict';
// The guild journey (2026-12-27, stage 3 of docs/PLAN-WORLD.md: "a common way over a map, everybody carries something, rests with stories"). The guild's wagon travels one of
// four roads with six halts each. At every halt something small has happened: a short story, three answers, every answer is right and pays the same; only the end of the story
// differs, and the travel book collects all of them (72). One story a UTC day; the wagon always waits for her, nothing is lost on a missed day. For the pot she may give what
// the camp would like from her Sky Garden (never a must). At the end of a road: a gift and a souvenir for her home. No power.
// Optional save `S.carav {j road | -1, st halt, c answer | -1, d day of the last story, pot, n roads finished, b[24] ends seen (bits), m gifts of the book}`. Placeholders.
const Caravan = {
  roads: [
    { id: 'lantern', name: 'The Dark Lighthouse', line: 'Through the green woods', gift: 'triplamp', at: [[630, 1200], [430, 1022], [645, 840], [372, 662], [645, 498], [312, 318]], way: [
      [[505, 1390], [505, 1290]], [[505, 1250], [385, 1205], [335, 1145], [380, 1080]], [[545, 1045], [635, 990], [650, 935], [612, 885]], [[540, 865], [420, 830], [318, 775], [330, 725], [410, 690]],
      [[490, 665], [585, 640], [612, 600], [570, 555]], [[520, 520], [420, 510], [365, 475], [420, 440], [520, 405], [535, 370], [440, 345]]], halts: [
      ['The windmill', 'The wings will not turn, and tomorrow is market day.', [['Climb up', 'A stork had built her nest in the wheel. You move it to the roof, eggs and all. The wings turn!'], ['Call the wind', 'The ox flaps his little wings as hard as he can. Just enough to start the mill!'], ['Grind by hand', 'It takes all night and many songs. In the morning everybody has flour in their hair.']]],
      ['The broken bridge', 'The middle is gone, and the water is quick and cold.', [['Build it up', 'Everyone gives one board from the wagon. Now the wagon is airier, and the bridge holds.'], ['Look for a ford', 'An otter shows you the shallow place. He wants no thanks, only a bun.'], ['Ask the ox to fly', 'He has never tried it with a wagon. It is more of a hop. But a very proud one.']]],
      ['The whispering trees', 'The old trees whisper, and nobody understands a word.', [['Listen quietly', 'They are only telling each other the weather. It will be sunny.'], ['Tell a joke', 'A minute later the whole wood is shaking with laughter.'], ['Sing to them', 'They hum along, very deep. The birds are amazed.']]],
      ['The frog concert', 'Tonight the frogs sing, but the smallest one has lost her voice.', [['Honey tea', 'One sip, two sips. Then a croak so loud that the moon looks down.'], ['Sing for her', 'You are not a very good frog. The applause is enormous anyway.'], ['Give her a drum', 'An upturned bucket, two twigs. Nobody ever had such rhythm!']]],
      ['The forgotten library', 'Rain is coming, and the old books stand under the open sky.', [['Cover them', 'The wagon’s canvas just reaches. You get wet. The books do not.'], ['Carry them in', 'You find a dry cellar, and in it a cat who has read everything.'], ['Read one aloud', 'The clouds stop to listen. It rains only when the story is over.']]],
      ['The dark lighthouse', 'The great lamp has been dark for a hundred years, and ships wait in the fog.', [['Light it together', 'Everybody holds the match for a moment. Then the light runs far out over the clouds.'], ['Polish the glass', 'A hundred years of dust! Underneath, the lamp was glowing a little all the time.'], ['Who lived here?', 'In a drawer lies a note: “Back soon. Please keep it warm.” You light the lamp and leave a cup of tea.']]]] },
    { id: 'bell', name: 'The Lost Snow Bell', line: 'Up into the mountains', gift: 'tripbell', at: [[720, 1198], [290, 1058], [705, 870], [312, 748], [700, 547], [410, 316]], way: [
      [[505, 1390], [505, 1270], [570, 1232]], [[560, 1232], [430, 1200], [350, 1130], [365, 1085]], [[420, 1040], [560, 1000], [665, 950], [665, 905]], [[600, 868], [440, 822], [370, 780]],
      [[400, 712], [560, 680], [662, 640], [660, 590]], [[560, 545], [430, 512], [395, 470], [480, 435], [620, 402], [642, 362], [540, 325]]], halts: [
      ['The sheepfold', 'It has snowed all night, and one sheep is missing.', [['Follow the tracks', 'She was not lost. She was visiting a hare.'], ['Ring for food', 'Now the neighbours’ sheep come too. Counting takes until noon.'], ['Look on the roof', 'There she stands and enjoys the view. How she got up there, she does not say.']]],
      ['The ice cave', 'Deep in the blue ice something is glowing.', [['Go closer', 'A frozen waterfall, with the sunset still inside.'], ['Call “Hello!”', '“Hello!” says the cave. “Come in, close the door!” Echoes used to be shorter.'], ['Leave a light', 'Now there are two lights. The next travellers will not be afraid.']]],
      ['The hot spring', 'Warm steam, soft snow. A big bear is already sitting in the water.', [['Ask politely', 'The bear moves over. There is room for everyone, even for the ox’s feet.'], ['Bring a towel', 'He wraps it round his head like a king. Then he shares his berries.'], ['Wait your turn', 'The bear waits too. In the end you all jump in together.']]],
      ['The lantern bridge', 'Half of the lanterns have gone out, and it is getting dark.', [['Relight them', 'One by one, hand over hand. From afar it looks like a necklace.'], ['Hold hands', 'Nobody looks down, everybody sings. On the other side nobody wants to let go.'], ['Follow the fireflies', 'Fireflies in the snow! They were only waiting for somebody to ask.']]],
      ['The owl post', 'The owls have letters for the valley, but their wings are cold.', [['Warm the owls', 'Twelve owls under one blanket. It hoots and tickles.'], ['Carry the letters', 'One of them says: “To whoever brings this, thank you.”'], ['Knit small scarves', 'The owls look very smart. Since then the post is on time.']]],
      ['The silent tower', 'Without its bell nobody in the mountains knows when to come home.', [['Search the snow', 'There it lies, right under the tower. It had only fallen asleep. Ding!'], ['Hang up a kettle', 'It sounds a little like soup. Then, far away, the lost bell answers.'], ['Call together', 'Your voices roll over the mountains. And down the slope, ringing, comes the bell.']]]] },
    { id: 'shell', name: 'The Sleeping Whale', line: 'Along the warm coast', gift: 'tripshell', at: [[520, 1192], [405, 972], [570, 784], [420, 627], [582, 466], [605, 298]], way: [
      [[505, 1440], [520, 1330], [505, 1270]], [[430, 1240], [320, 1200], [295, 1130], [345, 1060]], [[520, 1000], [610, 950], [622, 890], [540, 840]], [[440, 800], [340, 760], [330, 700], [400, 660]],
      [[520, 640], [602, 580], [590, 530], [520, 497]], [[480, 480], [350, 440], [315, 395], [400, 355], [510, 335]]], halts: [
      ['The fishing village', 'The nets are full of holes, and the boats go out at sunrise.', [['Mend the nets', 'By midnight you can tie the knot in your sleep. And you do.'], ['Cook for all', 'Full people mend faster. And there was enough soup for seconds.'], ['Ask the spiders', 'The spiders are honoured. The finest nets on the whole coast!']]],
      ['The flower ship', 'An old ship lies on the beach. Something is knocking inside.', [['Knock back', 'Knock, knock, knock. A crab family comes out and invites you in.'], ['Open the hatch', 'A thousand butterflies fly up, and the ship sighs with relief.'], ['Water the flowers', 'The knocking stops. It was a thirsty rose, tapping with its thorn.']]],
      ['The shell market', 'A little seller has sold nothing all day. Her shells are a bit crooked.', [['Buy a crooked one', 'You hold it to your ear. The others murmur. This one tells jokes.'], ['Help her call', '“Crooked shells! No two alike!” In an hour the basket is empty.'], ['Swap for a story', 'She keeps the story, you keep the shell. Both think they got the better deal.']]],
      ['The coral garden', 'A young seahorse has lost its way among the corals.', [['Swim with it', 'Left at the rose coral, right at the blue one. Its mother was just coming round the corner.'], ['Blow bubbles', 'A row of bubbles, like a path of pearls. It follows them all the way home.'], ['Ask the turtle', 'She knows a short cut. It takes three hours. It is lovely.']]],
      ['The tea house', 'The tea house is full, but one old sailor sits all alone.', [['Sit with him', 'He tells of a whale that once sang him home.'], ['Invite him over', 'You push the tables together. Soon nobody remembers who came with whom.'], ['Play him a song', 'He knows the second voice. First the house is quiet, then everybody stamps their feet.']]],
      ['The sleeping whale', 'The rock in the bay breathes. It is a whale, and she has slept for a very long time.', [['Sing softly', 'She opens one eye, big as a wheel, and sings back. The whole coast hums.'], ['Let her sleep', 'You cover her with sea grass. In the morning a great shell lies on the sand: thank you.'], ['Tell her the news', 'It takes a while, she has missed a lot. She laughs, and it rains upwards.']]]] },
    { id: 'star', name: 'The Fallen Star', line: 'Over the golden dunes', gift: 'tripstar', at: [[570, 1108], [375, 927], [640, 735], [310, 647], [615, 443], [340, 263]], way: [
      [[495, 1390], [495, 1240], [505, 1185]], [[440, 1140], [330, 1100], [300, 1050], [350, 985]], [[500, 930], [630, 890], [655, 840], [610, 780]], [[500, 740], [400, 710], [368, 680]],
      [[420, 620], [560, 590], [628, 545], [610, 490]], [[500, 450], [390, 420], [375, 385], [470, 355], [545, 325], [500, 290]]], halts: [
      ['The oasis', 'The pool is small, and a line of thirsty camels is waiting too.', [['Let them go first', 'The last camel stamps its foot. Water springs up, enough for all.'], ['Share the barrel', 'One cup for everybody, camels included. They have very good manners.'], ['Dig deeper', 'Two hours of sand, then cool, clear water. And a very surprised frog.']]],
      ['The stone giant', 'A stone giant sleeps in the sand. One tear runs down his cheek.', [['Wake him gently', 'He wanted to see the sunset again. You all watch it together.'], ['Ask what is wrong', '“Sand in my eye,” says the giant. “For three hundred years.” You have a handkerchief.'], ['Lean on him', 'He is warm from the sun. Nobody has leaned on him for so long. The tear dries.']]],
      ['The kite makers', 'The wind has tangled a hundred kites.', [['Untangle them', 'The last knot is a bird’s nest, so one kite stays. The bird says thank you.'], ['Fly them as one', 'One huge kite of a hundred colours! It pulls the wagon for half a day.'], ['Make a new one', 'It has the face of your ox. He pretends not to notice. He notices.']]],
      ['The crystal canyon', 'The crystals ring as you walk. Someone is playing a wrong note.', [['Find the note', 'A beetle sits on the crystal. He is sorry. He is learning.'], ['Play along', 'With your wrong note beside it, it sounds right.'], ['Walk on tiptoe', 'So quiet that you hear the stars come out, one after another: pling.']]],
      ['The carpet tents', 'The biggest carpet has a hole, exactly where the moon should be.', [['Weave a moon', 'It is a little lopsided. The weavers say: at last one with character.'], ['Make a window', 'Now the real moon shines through, every night, for free.'], ['Put a cushion there', 'The cat takes the place at once. A cat-moon! Nobody may move it.']]],
      ['The fallen star', 'In the crater sleeps a little star. It has fallen out of the sky.', [['Carry it uphill', 'From the highest dune it is only a small jump. It waves all night.'], ['Ask it to stay', '“One summer,” says the star. It sleeps on a cushion and snores in gold.'], ['Throw it back', 'One, two, three! On the third try it sticks. A little crooked, and brighter than before.']]]] }],
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  empty: () => ({ j: -1, st: 0, c: -1, d: 0, pot: 0, n: 0, b: Array(24).fill(0), m: 0 }),
  read(s) { return s.carav || this.empty(); },   // looking never writes
  state(s) { return s.guild ? s.carav ||= this.empty() : this.read(s); },
  road(v) { return this.roads[v.j] || null; },
  halt(v) { return this.road(v)?.halts[v.st] || null; },
  pay: lv => ({ gold: 3000 + 50 * lv, pearls: 60, coins: 20, contrib: 40 }),   // one story
  end: (lv, again) => ({ gold: 10000 + 100 * lv, coins: 150, items: { chest3: 1, ascendShard: again ? 3 : 2 } }),
  miles: [[18, 2], [36, 3], [54, 4], [72, 6]],   // stories in the book: Ascension Shards
  depart(s, j) { const v = this.state(s); if (!s.guild || v.j >= 0 || !this.roads[j]) return false; Object.assign(v, { j, st: 0, c: -1, pot: 0 }); return true; },
  tellable(v, now = Date.now()) { return v.j >= 0 && v.c < 0 && this.day(now) > v.d; },
  answer(s, c, lv = 1, now = Date.now()) {
    const v = this.state(s); if (!s.guild || !this.tellable(v, now) || !(c >= 0 && c < 3)) return null; v.c = c; v.d = this.day(now); const i = v.j * 6 + v.st, fresh = !(v.b[i] & 1 << c); v.b[i] |= 1 << c; return { fresh, ...this.give(s, this.pay(lv)) };
  },
  give(s, g) { s.gold = (s.gold || 0) + (g.gold || 0); s.pearls = (s.pearls || 0) + (g.pearls || 0); s.scales = (s.scales || 0) + (g.prisms || 0); if (s.guild) { s.guild.coins = (s.guild.coins || 0) + (g.coins || 0); s.guild.contrib = (s.guild.contrib || 0) + (g.contrib || 0); } for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n); return g; },
  // on to the next halt; after the sixth: the end of the road
  go(s, lv = 1) {
    const v = this.state(s), R = this.road(v); if (!s.guild || !R || v.c < 0) return null; v.c = -1; v.pot = 0; if (v.st < 5) { v.st++; return { st: v.st }; }
    const has = (s.yard?.own?.[R.gift] || 0) > 0; if (!has) { const y = Yard.state(s); y.own[R.gift] = 1; } v.j = -1; v.st = 0; v.n = Math.min(9999, v.n + 1); return { road: R, furn: has ? '' : R.gift, ...this.give(s, this.end(lv, has)) };
  },
  // the pot over the fire: one thing from the Sky Garden the camp would like at this halt
  wants: [['bread', 2], ['egg', 3], ['carrot', 8], ['milk', 2], ['potato', 6], ['berry', 5], ['butter', 1], ['corn', 6], ['cheese', 1], ['bun', 2]],
  wish(v) { return this.wants[((v.j + 1) * 7 + v.st * 3 + v.n) % this.wants.length]; },
  potGift(v) { const [g, n] = this.wish(v); return { gold: Math.round(Garden.goods[g].sell * n * 2), coins: 15, contrib: 30 }; },
  potWhy(s, v) { const [g, n] = this.wish(v); return v.j < 0 || v.pot ? 'Done' : Garden.have(s, g) >= n ? '' : 'few'; },
  potGive(s) { const v = this.state(s); if (!s.guild || this.potWhy(s, v)) return null; const [g, n] = this.wish(v); Garden.take(s, g, n); v.pot = 1; return this.give(s, this.potGift(v)); },
  seen(v, j = -1) { return v.b.reduce((a, x, i) => a + (j < 0 || Math.floor(i / 6) === j ? (x & 1) + (x >> 1 & 1) + (x >> 2 & 1) : 0), 0); },
  mileReady(v) { return v.m < this.miles.length && this.seen(v) >= this.miles[v.m][0]; },
  mile(s) { const v = this.state(s); if (!this.mileReady(v)) return null; const g = { items: { ascendShard: this.miles[v.m][1] } }; v.m++; return this.give(s, g); },
  due(s, now = Date.now()) { if (!s.guild) return false; const v = this.read(s); return v.j < 0 || v.c >= 0 || this.tellable(v, now) || this.mileReady(v); },
  // what the others would do (their faces beside the answers)
  votes(s, v) { return (s.guild?.members || []).slice(0, 5).map((id, i) => [id, (v.j * 5 + v.st * 7 + v.n * 3 + i * i + i + id.length) % 3]); },
  valid(v) { const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b; return v === undefined || !!v && typeof v === 'object' && int(v.j, -1, 3) && int(v.st, 0, 5) && int(v.c, -1, 2) && int(v.d, 0, 1e6) && int(v.pot, 0, 1) && int(v.n, 0, 9999) && int(v.m, 0, this.miles.length) && Array.isArray(v.b) && v.b.length === 24 && v.b.every(x => int(x, 0, 7)); }
};
if (typeof globalThis !== 'undefined') globalThis.Caravan = Caravan;

// CARAVAN_UI -------------------------------------------------------------------------------------------------------
// guildPage 'Journey' (screen cityGuild). Points are those of the painting (1024 x 1536); wagon and people walk with the Yard's walkers (ydW, ydSend).
let cvnMove = false, cvnT = 0;
function cvnOn() { return screen === 'cityGuild' && guildPage === 'Journey' && !!S.guild; }
function cvnFolk() { return (S.guild?.members || []).slice(0, 2); }
// who stands where at a halt: the wagon on the side of the road, the fire in the middle, she in front
function cvnCamp(v) { const [x, y] = Caravan.road(v).at[v.st], d = x > 512 ? -1 : 1, k = cvnK(y); return { wagon: [x + d * 158 * k, y - 12 * k], fire: [x - d * 34 * k, y + 2 * k], me: [x + d * 34 * k, y + 48 * k], folk: [[x - d * 112 * k, y + 22 * k], [x - d * 44 * k, y - 42 * k]] }; }
function cvnK(y) { return .72 + .28 * Math.min(1, y / 1200); }   // smaller towards the far end of the road
function cvnPut(key, x, y) { ydWalker(key, x, y); const w = ydW[key]; clearTimeout(w.tm); Object.assign(w, { x, y, to: null, path: [], done: null }); return w; }
function cvnClock() { const m = Math.ceil((864e5 - Date.now() % 864e5) / 6e4); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; }
function cvnChip(ic, n) { return `<span class="cvn-chip">${ic}+${fmt(n)}</span>`; }
function cvnPay(g) { return `<div class="cvn-pay">${g.gold ? cvnChip(uiIcon('gold'), g.gold) : ''}${g.pearls ? cvnChip(uiIcon('pearl'), g.pearls) : ''}${g.prisms ? cvnChip(uiIcon('prism'), g.prisms) : ''}${g.coins ? cvnChip(gldIcon(5), g.coins) : ''}</div>`; }
const cvnBar = v => plcBtn('cvnBook()', 'book', 'Book') + (v.j >= 0 && !v.pot && !cvnMove ? plcBtn(Caravan.potWhy(S, v) ? 'cvnWant()' : 'cvnPot()', `<img src="${gdGood(Caravan.wish(v)[0])}" alt="">`, 'The pot') : '') + plcBtn('cvnRules()', 'scroll', 'Rules');
function showCaravan() {
  const C = Caravan, v = C.read(S); guildArtVars(); if (v.j < 0 && !cvnMove) return cvnChoose(v); const R = C.road(v), p = cvnCamp(v), k = cvnK(R.at[v.st][1]);
  if (!cvnMove) { cvnPut('cvw', ...p.wagon); cvnPut('cvm', ...p.me); ydW.cvw.left = R.at[v.st][0] > 512 ? 1 : 0;   // the ox looks along the road, not into the camp
    ydW.cvm.left = R.at[v.st][0] > 512 ? 1 : 0; cvnFolk().forEach((_, i) => { cvnPut('cvf' + i, ...p.folk[i]).left = p.folk[i][0] > p.fire[0] ? 1 : 0; }); }
  const people = cvnFolk().map((id, i) => ydWalkFig('cvf' + i, ydFig(id), 'cvn-f')).join('');
  const flags = R.at.map(([x, y], i) => i === v.st ? '' : `<i class="cvn-flag${i < v.st ? ' ok' : ''}" style="${ydPct(x, y)}">${i < v.st ? '✓' : i + 1}</i>`).join('');
  plcRoom({ key: 'cv', art: artPath('cvn-' + R.id), cls: 'cvn', back: "guildGo('Castle')", least: .86, small: .78, see: R.at[v.st], [cvnUp(R.at[v.st][1]) ? 'over' : 'low']: `<div class="kit-plate cvn-p${cvnUp(R.at[v.st][1]) ? ' up' : ''}" id="cvnPanel">${cvnPanel(v)}</div>`, bar: cvnBar(v),
    map: `${flags}<div class="yd-b cvn-fire${cvnMove ? ' off' : ''}" style="${ydPct(...p.fire)};width:${8.6 * k}%;z-index:${ydZ(p.fire[1])}"><img src="${artPath('cvn-fire')}" alt=""></div>${people}${ydWalkFig('cvw', artPath('cvn-wagon'), 'cvn-w')}${ydWalkFig('cvm', pcHeroFig(), 'me cvn-me')}` });
  document.querySelector?.('.cvn .yd-map')?.style?.setProperty('--ck', k.toFixed(3));
  cvnLook(R.at[v.st], !cvnMove); ydResume(); if (!cvnT) cvnT = setInterval(() => { if (!cvnOn()) { clearInterval(cvnT); cvnT = 0; return; } const el = document.querySelector?.('#cvnClock'); if (el) { if (Caravan.tellable(Caravan.read(S))) showCaravan(); else el.textContent = cvnClock(); } }, 5000);
}
const cvnUp = y => y > 700;   // near the start of the road the story stands above the camp, later below it: never on it
function cvnLook([x, y], now) { const q = document.querySelector?.('.plc-view'), m = q?.firstElementChild; if (!q?.scrollTo || !m) return; const u = m.offsetHeight / PLC_H, low = (document.querySelector('.cvn .gfl-foot')?.offsetHeight || 260); const lie = q.clientHeight < 560;   // a lying phone: the story stands at the left, the road beside it
  q.scrollTo({ left: (x + PLC_X) * u - q.clientWidth * (lie ? .74 : .5), top: lie ? y * u - q.clientHeight * .55 : y * u - (cvnUp(y) ? q.clientHeight - 290 : (q.clientHeight - low) * .56), behavior: now ? 'instant' : 'smooth' }); }
function cvnPanel(v) {
  const C = Caravan, H = C.halt(v), R = C.road(v); if (cvnMove) return `<div class="cvn-t"><b>On the way</b><p>The wheels creak, somebody sings.</p></div>`;
  if (v.c >= 0) { const last = v.st === 5; return `<div class="cvn-t"><b>${H[2][v.c][0]}</b><p>${H[2][v.c][1]}</p></div><div class="yd-acts one"><button class="den-gold" onclick="cvnGo()">${denPlain}${last ? 'Finish the journey' : 'Travel on'}</button></div>`; }
  if (C.tellable(v)) { const vote = C.votes(S, v); return `<div class="cvn-t"><small>${R.name} · halt ${v.st + 1} of 6</small><b>${H[0]}</b><p>${H[1]}</p></div><div class="cvn-ans">${H[2].map((a, c) => `<button onclick="cvnAnswer(${c})">${denPlain}<span>${a[0]}</span><i>${vote.filter(x => x[1] === c).slice(0, 3).map(x => folkFace(x[0])).join('')}</i></button>`).join('')}</div>`; }
  return `<div class="cvn-t"><small>${R.name} · halt ${v.st + 1} of 6</small><b>${H[0]}</b><p>The camp is resting. The story comes in <b id="cvnClock">${cvnClock()}</b>.</p></div>`;
}
function cvnChoose(v) {
  $('#main').innerHTML = `<section class="gfl-room cvn-c" style="--rm:url('${artPath('room-terrace')}')"><div class="gfl-top"><button data-back aria-label="Back to the castle" onclick="guildGo('Castle')">‹</button></div><h1>Where shall we go?</h1><div class="cvn-roads">${Caravan.roads.map((R, j) => `<button class="cvn-road" onclick="cvnDepart(${j})" aria-label="${R.name}">${denPlain}<i style="background-image:url('${artPath('cvn-' + R.id)}')"></i><img src="${artPath('yard-f-' + R.gift)}" alt=""><b>${R.name}</b></button>`).join('')}</div><div class="gfl-foot"><div class="gfl-bar">${cvnBar(v)}</div></div></section>`;
}
function cvnDepart(j) {   // the painting first, then the wagon
  if (cvnMove) return; const go = () => { clearTimeout(t); if (!cvnMove) cvnLeave(j); }, t = setTimeout(go, 2500); if (typeof Image === 'undefined' || !Image.prototype?.decode) return go(); const im = new Image(); im.src = artPath('cvn-' + Caravan.roads[j].id); im.decode().then(go, go);
}
function cvnLeave(j) { if (!cvnOn() || !Caravan.depart(S, j)) return; save(); const R = Caravan.roads[j], s = R.way[0][0]; cvnPut('cvw', s[0], s[1]); cvnPut('cvm', s[0], s[1]).in = 1; cvnRide([...R.way[0].slice(1)]); }
// everybody climbs in, the wagon rolls along the road, everybody climbs out
function cvnRide(way) {
  const v = Caravan.read(S), p = cvnCamp(v); cvnMove = true; ydW.cvw.pace = 7; for (const k of ['cvm', 'cvf0', 'cvf1']) { ydWalker(k, 0, 0); ydW[k].in = 1; } showCaravan(); cvnFolk().forEach((_, i) => ydMoveEl('cvf' + i)); ydMoveEl('cvm');
  cvnLook([ydW.cvw.x, ydW.cvw.y], true); setTimeout(() => cvnLook(Caravan.road(v).at[v.st]), 500);
  ydSend('cvw', [...way, p.wagon], () => { cvnMove = false; for (const k of ['cvm', 'cvf0', 'cvf1']) ydW[k].in = 0; if (cvnOn()) showCaravan(); });
}
function cvnAnswer(c) {
  const r = Caravan.answer(S, c, level()); if (!r) return; if (typeof trailTick === 'function') trailTick('journey'); save(); showCaravan();
  document.querySelector?.('.cvn-p .cvn-t')?.insertAdjacentHTML?.('beforeend', cvnPay(r) + (r.fresh ? '<em>New in the travel book</em>' : ''));
}
function cvnGo() {
  const v = Caravan.read(S), r = (ydState(), Caravan.go(S, level())); if (!r) return; save(); if (r.st) return cvnRide(Caravan.road(v).way[r.st]);
  WonderGear.socialNote(S, 'Your guild finished a journey: ' + r.road.name + '!'); showCaravan(); bagArtVars?.();
  resultShow({ win: true, title: 'Home again!', kicker: r.road.name, stars: null, body: `${r.furn ? `<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + r.furn)}" alt=""><p>A souvenir for your home: <b>${Yard.furn[r.furn].name}</b></p></div>` : ''}<div class="bag-gains">${gypGains(r)}</div>`, buttons: [['Collect', 'gold', '']] });
}
function cvnPot() { const r = Caravan.potGive(S); if (!r) return; save(); showCaravan(); toast(`Delicious! +${fmt(r.gold)} gold, +${r.coins} guild coins`); }
function cvnWant() { const [g, n] = Caravan.wish(Caravan.read(S)); ydSource(g, '', n); }
function cvnMile() { const r = Caravan.mile(S); if (!r) return; save(); cvnBook(); toast('Ascension Shard ×' + r.items.ascendShard); }
function cvnBook(j = -1) {
  const C = Caravan, v = C.read(S), R = C.roads[j], n = C.seen(v), m = C.miles[v.m];
  if (R) return popup(`<div class="yd-pop cvn-book"><h2>${R.name}</h2>${R.halts.map((h, i) => { const b = v.b[j * 6 + i]; return `<div class="cvn-h"><b>${b ? h[0] : 'Halt ' + (i + 1)}</b>${h[2].map((a, c) => b & 1 << c ? `<p><b>${a[0]}.</b> ${a[1]}</p>` : '').join('')}${b === 7 ? '' : `<small>${3 - (b & 1) - (b >> 1 & 1) - (b >> 2 & 1)} more to find</small>`}</div>`; }).join('')}<div class="den-actions"><button class="den-violet" onclick="cvnBook()">${denPlain}All roads</button></div></div>`);
  popup(`<div class="yd-pop cvn-book"><h2>Travel book</h2><p>Every halt has three endings.</p><div class="cvn-list">${C.roads.map((r, i) => `<button onclick="cvnBook(${i})">${denPlain}<i style="background-image:url('${artPath('cvn-' + r.id)}')"></i><b>${r.name}</b><small>${C.seen(v, i)} / 18</small></button>`).join('')}</div>${m ? `<div class="cvn-mile"><span class="gyp-bar"><i style="width:${Math.min(100, n / m[0] * 100)}%"></i><em>${n} / ${m[0]}</em></span><button class="den-gold" ${C.mileReady(v) ? '' : 'disabled'} onclick="cvnMile()">${denPlain}${bagIcon('ascendShard')} ${m[1]}</button></div>` : '<p>You know every story!</p>'}</div>`);
}
function cvnRules() { const p = id => `<img class="hw-img" src="${artPath(id)}" alt="">`; howPop('The journey', [[p('cvn-wagon'), 'One halt a day', 'A new story at 00:00 UTC. The wagon always waits for you.'], [p('cvn-fire'), 'Every answer is right', 'Same gifts for all three, only the ending differs.'], [p('yard-f-tripbell'), 'A souvenir at the end', 'It is for your home.']], 'Miss a day? Nothing is lost.'); }
