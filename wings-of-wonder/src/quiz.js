'use strict';
// Sky Quiz (2026-12-26, user: "extend the quizzes and renew them regularly"). There was only a chat riddle that AI adventurers answered.
// - Daily quiz: `daily` questions a UTC day, any time, no clock; a wrong answer shows the right one and costs nothing. Everybody who finishes gets the
//   finish gift, every right answer a little more. The day's set walks through the whole bank in a shuffled order, so nothing repeats until all were asked.
// - Lifetime right answers open gifts (`miles`).
// - Evening questions for the Gathering (`evening`): their own shuffled order (gathering.js asks them, everybody there answers).
// Optional save `S.quiz {d, n, r, t, g[], a[]}` (`Quiz.valid`). Rules first, UI below QUIZ_UI. New questions: append to `bank`. Placeholders.
const Quiz = {
  daily: 5, right: { gold: 500, pearls: 20 }, finish: { pearls: 60, items: { exp1: 2 } },
  miles: [[25, 1], [75, 2], [150, 2], [300, 3], [500, 4], [800, 5], [1200, 8]],   // right answers -> Ascension Shards
  // [question, right, wrong, wrong]
  bank: [
    ['Which bird can fly backwards?', 'Hummingbird', 'Eagle', 'Swan'], ['What do bees make?', 'Honey', 'Milk', 'Silk'], ['How many legs does a spider have?', '8', '6', '10'],
    ['Which animal carries its house on its back?', 'Snail', 'Hedgehog', 'Frog'], ['What is a baby swan called?', 'Cygnet', 'Kitten', 'Cub'], ['Which sea animal has eight arms?', 'Octopus', 'Dolphin', 'Seahorse'],
    ['What do pandas love to eat?', 'Bamboo', 'Fish', 'Honey'], ['Which bird is a symbol of wisdom?', 'Owl', 'Parrot', 'Goose'], ['What is the largest animal on Earth?', 'Blue whale', 'Elephant', 'Giraffe'],
    ['Which animal is known for changing its colour?', 'Chameleon', 'Rabbit', 'Horse'], ['How do bats find their way in the dark?', 'By sound', 'By smell', 'By lamps'], ['What is a group of wolves called?', 'A pack', 'A school', 'A swarm'],
    ['Which bird cannot fly but swims very well?', 'Penguin', 'Sparrow', 'Crow'], ['What does a caterpillar become?', 'A butterfly', 'A bee', 'A spider'], ['Which animal sleeps hanging upside down?', 'Bat', 'Fox', 'Deer'],
    ['What is a baby fox called?', 'Kit', 'Calf', 'Foal'], ['Which animal has black and white stripes?', 'Zebra', 'Lion', 'Camel'], ['Where do penguins live in the wild?', 'In the south', 'At the North Pole', 'In the desert'],
    ['Which animal is the tallest?', 'Giraffe', 'Elephant', 'Bear'], ['What do squirrels store for winter?', 'Nuts', 'Stones', 'Shells'], ['Which fish father carries the eggs?', 'Seahorse', 'Salmon', 'Shark'],
    ['How many wings does a butterfly have?', '4', '2', '6'], ['What is a baby horse called?', 'Foal', 'Puppy', 'Chick'], ['Which bird lays its eggs in other nests?', 'Cuckoo', 'Stork', 'Duck'],
    ['What are feathers for besides flying?', 'Keeping warm', 'Eating', 'Hearing'], ['Which insect glows at night?', 'Firefly', 'Ant', 'Beetle'], ['What does an owl hunt at?', 'Night', 'Noon', 'Breakfast'],
    ['Which planet has bright rings?', 'Saturn', 'Mars', 'Venus'], ['Which planet is closest to the Sun?', 'Mercury', 'Earth', 'Neptune'], ['What makes the Moon shine?', 'Sunlight', 'Its own fire', 'Lightning'],
    ['How many colours do we usually name in a rainbow?', '7', '5', '12'], ['What is the nearest star to Earth?', 'The Sun', 'The North Star', 'Sirius'], ['Which planet is called the Red Planet?', 'Mars', 'Jupiter', 'Uranus'],
    ['What is a group of stars with a name called?', 'Constellation', 'Orchestra', 'Island'], ['What falls from clouds when it is very cold?', 'Snow', 'Sand', 'Leaves'], ['Which is the largest planet of our solar system?', 'Jupiter', 'Earth', 'Mars'],
    ['How long does the Earth take to go around the Sun?', 'A year', 'A day', 'A week'], ['What do we hear after lightning?', 'Thunder', 'Music', 'Rain'], ['When is the Moon a full circle?', 'At full moon', 'At new moon', 'Never'],
    ['What are clouds made of?', 'Tiny water drops', 'Cotton', 'Smoke'], ['Which season comes after winter?', 'Spring', 'Autumn', 'Summer'], ['How many planets go around our Sun?', '8', '6', '12'],
    ['What is the coloured light in the northern sky called?', 'Aurora', 'Rainbow', 'Sunset'], ['What tail does a comet have?', 'Gas and dust', 'Feathers', 'Water'], ['What do we call frozen rain drops in summer?', 'Hail', 'Fog', 'Dew'],
    ['Which side does the Sun rise on?', 'East', 'West', 'North'], ['How many seconds are in a minute?', '60', '100', '30'], ['How many days are in a leap year?', '366', '365', '360'],
    ['What do plants need to make their food?', 'Light', 'Salt', 'Music'], ['Which part of a tree is under the ground?', 'Roots', 'Leaves', 'Bark'], ['Which flower turns towards the Sun?', 'Sunflower', 'Rose', 'Tulip'],
    ['Which tree keeps its needles in winter?', 'Pine', 'Birch', 'Maple'], ['What grows from an acorn?', 'An oak', 'An apple tree', 'A pine'], ['Where do water lilies grow?', 'In ponds', 'In deserts', 'On snow'],
    ['Which vegetable makes you cry when you cut it?', 'Onion', 'Carrot', 'Pumpkin'], ['What colour is an unripe tomato?', 'Green', 'Blue', 'Purple'], ['Which fruit has its seeds on the outside?', 'Strawberry', 'Apple', 'Cherry'],
    ['What is bread made from?', 'Flour', 'Sand', 'Rice paper'], ['What is butter made from?', 'Cream', 'Honey', 'Corn'], ['What makes dough rise?', 'Yeast', 'Sugar', 'Salt'],
    ['What do we get when we dry grapes?', 'Raisins', 'Plums', 'Nuts'], ['What is chocolate made from?', 'Cocoa beans', 'Coffee beans', 'Chestnuts'], ['Which nut grows on a palm?', 'Coconut', 'Walnut', 'Hazelnut'],
    ['Which vegetable is carved for lanterns in autumn?', 'Pumpkin', 'Cucumber', 'Pea'], ['What do cows give us?', 'Milk', 'Wool', 'Eggs'], ['Which animal gives us wool?', 'Sheep', 'Hen', 'Pig'],
    ['What is cheese made from?', 'Milk', 'Flour', 'Apples'], ['What colour do you get from blue and yellow?', 'Green', 'Red', 'Purple'], ['What colour do you get from red and white?', 'Pink', 'Brown', 'Black'],
    ['What colour do you get from red and blue?', 'Purple', 'Green', 'Orange'], ['How many strings does a violin have?', '4', '6', '12'], ['Which instrument has black and white keys?', 'Piano', 'Flute', 'Drum'],
    ['How many sides does a triangle have?', '3', '4', '5'], ['How many sides does a hexagon have?', '6', '8', '5'], ['What is half of 100?', '50', '25', '20'],
    ['What is 7 times 8?', '56', '54', '64'], ['What is 12 times 12?', '144', '124', '122'], ['Which number is a dozen?', '12', '10', '20'],
    ['Which is heavier: a kilo of feathers or a kilo of stones?', 'The same', 'Feathers', 'Stones'], ['What is the hardest natural gem?', 'Diamond', 'Pearl', 'Amber'], ['What colour is an emerald?', 'Green', 'Red', 'Blue'],
    ['What colour is a ruby?', 'Red', 'Green', 'White'], ['Where does a pearl grow?', 'In an oyster', 'In a tree', 'In a cave'], ['What was amber long ago?', 'Tree resin', 'Honey', 'Ice'],
    ['Which metal is liquid at room temperature?', 'Mercury', 'Gold', 'Iron'], ['What does a compass needle point to?', 'North', 'The Sun', 'Home'], ['What do we call a map of the stars and countries in one book?', 'Atlas', 'Album', 'Diary'],
    ['Which is the largest ocean?', 'Pacific', 'Atlantic', 'Arctic'], ['Which is the longest wall in the world?', 'The Great Wall of China', 'The Wall of Rome', 'The Snow Wall'], ['Which country has the shape of a boot?', 'Italy', 'Egypt', 'Japan'],
    ['What do we call the two icy ends of the Earth?', 'Poles', 'Coasts', 'Deltas'], ['What is a mountain that throws out fire called?', 'Volcano', 'Glacier', 'Canyon'], ['What is land with water all around it?', 'Island', 'Valley', 'Bay'],
    ['Which continent has kangaroos?', 'Australia', 'Africa', 'Europe'], ['Which desert is the largest hot one?', 'Sahara', 'Gobi', 'Namib'], ['What is a place in a desert with water called?', 'Oasis', 'Harbour', 'Meadow'],
    ['What do you call a house for bees?', 'Hive', 'Nest', 'Den'], ['What did Cinderella lose at the ball?', 'A slipper', 'A ring', 'A hat'], ['What did the ugly duckling become?', 'A swan', 'A goose', 'A hen'],
    ['Which mythical bird rises from its ashes?', 'Phoenix', 'Raven', 'Peacock'], ['Which mythical horse has one horn?', 'Unicorn', 'Pegasus', 'Centaur'], ['Which mythical horse has wings?', 'Pegasus', 'Unicorn', 'Zebra'],
    ['What is a gryphon?', 'Half eagle, half lion', 'Half fish, half cat', 'Half wolf, half owl'], ['Who lives in the sea with a fish tail in fairy tales?', 'A mermaid', 'A dwarf', 'A giant'], ['How many wishes does a fairy-tale lamp usually grant?', '3', '1', '10'],
    ['What do dragons guard in old tales?', 'Treasure', 'Bread', 'Letters'], ['What does Reina shoot with?', 'A bow', 'A slingshot', 'A cannon'], ['Which faction does your hero fight for in Cloud War?', 'Galewing', 'Embercrest', 'Moonveil'],
    ['What do hens in the Sky Garden eat?', 'Wheat', 'Carrots', 'Potatoes'], ['What do cows in the Sky Garden eat?', 'Carrots', 'Wheat', 'Corn'], ['What do two equal eggs do in Dragon Merge?', 'Join into a bigger one', 'Swap places', 'Fly away'],
    ['What do sheep in the Sky Garden give?', 'Wool', 'Milk', 'Truffles'], ['Which stones grow into gear in Gear Crafting?', 'None: gear is made from gear', 'River stones', 'Moon rocks'], ['What must you never share in chat?', 'Your phone number', 'A joke', 'Your favourite pet'],
    ['What do we say when a friend helps us?', 'Thank you', 'Good night', 'Nothing'], ['How many hours are in a day?', '24', '12', '48'], ['Which month has the fewest days?', 'February', 'June', 'December'],
    ['What is the first letter of the English alphabet?', 'A', 'E', 'B'], ['Which sense do we use our ears for?', 'Hearing', 'Taste', 'Smell'], ['What do we use to see tiny things?', 'A microscope', 'A telescope', 'A mirror'],
    ['What do we use to see far stars?', 'A telescope', 'A microscope', 'An umbrella'], ['What shape is a wheel?', 'A circle', 'A square', 'A star'], ['Which bird brings letters in old stories?', 'A pigeon', 'An ostrich', 'A penguin']
  ],
  dayNo(now = Date.now()) { return Math.floor(now / 864e5); },
  rng(seed) { let x = (seed * 2654435761 + 1013904223) >>> 0; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; },
  shuffle(list, seed) { const r = this.rng(seed), a = list.slice(); r(); r(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  // the k-th question of an endless stream: one shuffled pass through the whole bank after another
  pick(k, salt) {
    const n = this.bank.length, pass = Math.floor(k / n), id = this.shuffle([...Array(n).keys()], pass * 97 + salt)[k % n], b = this.bank[id], opts = this.shuffle([1, 2, 3], k * 31 + salt + 7);
    return { id, q: b[0], a: opts.map(i => b[i]), right: opts.indexOf(1) };
  },
  ask(i, now = Date.now()) { return this.pick(this.dayNo(now) * this.daily + i, 11); },
  evening(k, now = Date.now()) { return this.pick(this.dayNo(now) * 15 + k, 5003); },
  state(s, now = Date.now()) {
    const d = this.dayNo(now); let v = s.quiz; if (!v || typeof v !== 'object' || Array.isArray(v)) v = { d, n: 0, r: 0, t: 0, g: [], a: [] };
    if (v.d !== d) { v.d = d; v.n = 0; v.r = 0; v.a = []; } v.g ??= []; v.a ??= []; v.t ??= 0; s.quiz = v; return v;
  },
  left(s, now = Date.now()) { const v = s.quiz; return v && v.d === this.dayNo(now) ? this.daily - v.n : this.daily; },
  // one answer: {right, correct (index), give, done}
  answer(s, choice, now = Date.now()) {
    const v = this.state(s, now); if (v.n >= this.daily) return null;
    const q = this.ask(v.n, now), ok = choice === q.right, give = { gold: 0, pearls: 0, items: {} };
    v.a.push(ok ? 1 : 0); v.n++; if (ok) { v.r++; v.t = Math.min(1e6, v.t + 1); give.gold += this.right.gold; give.pearls += this.right.pearls; }
    const done = v.n >= this.daily; if (done) { give.pearls += this.finish.pearls; Object.assign(give.items, this.finish.items); }
    this.pay(s, give); return { ok, right: q.right, give, done };
  },
  pay(s, g) { s.gold = (s.gold || 0) + (g.gold || 0); s.pearls = (s.pearls || 0) + (g.pearls || 0); for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n); },
  know(s, now = Date.now()) { const v = this.state(s, now); v.t = Math.min(1e6, v.t + 1); },   // an evening answer counts for the gifts too
  mileDue(s) { const v = s.quiz; return !!v && this.miles.some(([at], i) => v.t >= at && !(v.g || []).includes(i)); },
  claimMile(s, i) { const v = this.state(s), m = this.miles[i]; if (!m || v.t < m[0] || v.g.includes(i)) return 0; v.g.push(i); globalThis.WonderGear?.bagAdd?.(s, 'ascendShard', m[1]); return m[1]; },
  due(s, now = Date.now()) { return this.left(s, now) > 0 || this.mileDue(s); },
  valid(v) {
    if (v === undefined) return true; const int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
    return !!v && typeof v === 'object' && !Array.isArray(v) && int(v.d, 1e6) && int(v.n, this.daily) && int(v.r, v.n) && int(v.t, 1e6)
      && Array.isArray(v.g) && new Set(v.g).size === v.g.length && v.g.every(i => int(i, this.miles.length - 1)) && Array.isArray(v.a) && v.a.length === v.n && v.a.every(x => x === 0 || x === 1);
  }
};
if (typeof globalThis !== 'undefined') globalThis.Quiz = Quiz;

// QUIZ_UI ----------------------------------------------------------------------------------------------------------
// Our owl from the Daily Blessings holds the board: the question stands on the wood, three big answers under it.
let qzShown = null, qzFrom = 'home';   // {q, choice, res} while an answered question is on the board
function quizOpen(from = 'home') { qzFrom = from; qzShown = null; go('quiz'); }
function showQuiz() {
  const now = Date.now(), v = Quiz.state(S, now), done = !qzShown && v.n >= Quiz.daily, q = qzShown ? qzShown.q : done ? null : Quiz.ask(v.n, now), no = qzShown ? v.n : v.n + 1;
  const dots = Array.from({ length: Quiz.daily }, (_, i) => `<i class="${v.a[i] === 1 ? 'ok' : v.a[i] === 0 ? 'no' : i === v.n ? 'on' : ''}">${v.a[i] === 1 ? '✓' : v.a[i] === 0 ? '·' : i + 1}</i>`).join('');
  const board = q ? `<b>${esc(q.q)}</b>` : `<b>${v.r} of ${Quiz.daily} right</b><span>New questions in ${ggClock((Quiz.dayNo(now) + 1) * 864e5 - now).replace(/:\d\d$/, '')} h</span>`;
  const answers = q ? `<div class="qz-ans">${q.a.map((t, i) => { const r = qzShown?.res, cls = !r ? '' : i === r.right ? 'right' : i === qzShown.choice ? 'wrong' : 'dim'; return `<button class="${cls}" ${r ? 'disabled' : ''} onclick="quizPick(${i})">${denPlain}${esc(t)}</button>`; }).join('')}</div>` : '';
  const foot = qzShown ? `<p class="qz-say ${qzShown.res.ok ? 'ok' : ''}">${qzShown.res.ok ? `Right! +${fmt(Quiz.right.gold)} gold · +${Quiz.right.pearls} Moon Pearls` : `Now you know: ${esc(q.a[qzShown.res.right])}`}</p><button class="qz-gold" onclick="quizNext()">${denPlain}${qzShown.res.done ? 'Finish' : 'Next question'}</button>`
    : done ? `<button class="qz-gold" onclick="gatherOpen()">${denPlain}Evening quiz · ${ggLocal(Gathering.next(now).start)}</button>` : '';
  const at = Quiz.miles.findIndex(([n], i) => !v.g.includes(i)), m = Quiz.miles[at];
  const mile = m ? `<div class="qz-mile"><span>Right answers <b>${fmt(v.t)} / ${fmt(m[0])}</b></span><i><u style="width:${Math.min(100, v.t / m[0] * 100)}%"></u></i>${v.t >= m[0] ? `<button class="qz-gold" onclick="quizMileClaim(${at})">${denPlain}Take ${bagIcon('ascendShard')} ${m[1]}</button>` : `<em>${bagIcon('ascendShard')} ${m[1]}</em>`}</div>` : '';
  $('#main').innerHTML = `<section class="qz-room"><div class="qz-top"><button data-back aria-label="Back" onclick="go(qzFrom==='games'?'games':qzFrom)">‹</button><h2>Sky Quiz</h2><div class="qz-dots">${dots}</div></div>
    <div class="qz-pic" style="background-image:url('${artPath('blessings-banner')}')"><div class="qz-board">${board}</div></div>${answers}<div class="qz-foot">${foot}</div>${mile}</section>`;
}
function quizPick(i) {
  if (qzShown) return; const q = Quiz.ask(Quiz.state(S).n), res = Quiz.answer(S, i); if (!res) return;
  if (res.ok && typeof trailTick === 'function') trailTick('quiz'); qzShown = { q, choice: i, res }; save(); showQuiz();
}
function quizNext() {
  const d = qzShown?.res.done; qzShown = null; showQuiz(); if (!d) return; const v = Quiz.state(S); bagArtVars?.();
  resultShow({ win: true, title: v.r === Quiz.daily ? 'All right!' : 'Well done!', kicker: 'Sky Quiz', stars: v.r >= Quiz.daily ? 3 : v.r >= 3 ? 2 : 1, body: `<div class="bag-gains">${mustGains({ gold: v.r * Quiz.right.gold, pearls: v.r * Quiz.right.pearls + Quiz.finish.pearls, items: Quiz.finish.items })}</div>`, buttons: [['Collect', 'gold', '']] });
}
function quizMileClaim(i) { const n = Quiz.claimMile(S, i); if (!n) return; save(); showQuiz(); toast('Ascension Shard ×' + n); }
