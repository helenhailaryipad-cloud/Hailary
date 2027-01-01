'use strict';
// The Yard (2026-12-26, plan stage 2; the owner chose the evening painting with the pond: "very beautiful, original, more homely"): a small sky island with five
// houses. One is hers, the other four belong to her own other heroes and AI friends (labelled AI; real neighbours once a game server runs).
// - Built together: six things for the yard, one project at a time, from what the Sky Garden makes. The neighbours carry a little every day (at most half),
//   days she stays away count too (up to a week). Nothing spoils, nothing breaks, nothing is lost.
// - Neighbours: each has a small present at the door once a UTC day (and waters one of her beds), two of them ask for a small thing a day. Hearts belong to the
//   HOUSE, so a new neighbour keeps them; the first step is that house's own piece of furniture.
// - Her home: furniture made from goods and gold, moved freely with a finger; with three pieces a neighbour comes to visit every day.
// No power at all: beauty, guests and small gifts. Optional save `S.yard` (see state). Rules first, UI below YARD_UI. Placeholders.
const Yard = {
  houses: [
    { id: 'shell', name: 'Shell House', gift: 'shell', goods: ['milk', 'wool', 'egg'] }, { id: 'lamp', name: 'Lantern House', gift: 'lantern', goods: ['flour', 'bread', 'wheat'] },
    { id: 'pier', name: 'Harbour House', gift: 'boat', goods: ['potato', 'corn', 'carrot'] }, { id: 'moss', name: 'Moss House', gift: 'mushroom', goods: ['berry', 'beet', 'apple'] }],
  builds: [
    { id: 'table', name: 'Picnic table', need: { wheat: 30, carrot: 20, egg: 8 } }, { id: 'arch', name: 'Lantern arch', need: { corn: 20, bread: 10, milk: 8 } },
    { id: 'tree', name: 'Blossom tree', need: { berry: 24, egg: 14, flour: 12 } }, { id: 'swing', name: 'Garden swing', need: { wool: 10, bun: 8, cheese: 5 } },
    { id: 'fountain', name: 'Feather fountain', need: { yarn: 8, butter: 8, cake: 6 } }, { id: 'pavilion', name: 'Music pavilion', need: { pie: 8, scarf: 4, soup: 4 } }],
  buildGift: i => ({ gold: 3000 * (i + 1), items: { ascendShard: 1, ['chest' + (i < 2 ? 1 : i < 4 ? 2 : 3)]: 1 } }),
  // w = width in % of the room (at the middle of the floor), wall = hangs on the wall, rug = lies under everything, out = also fits the pier outside
  furn: {
    armchair: { name: 'Rose armchair', w: 27, gold: 1800, need: { wool: 2 } }, lamp: { name: 'Blossom lamp', w: 17, gold: 1200, need: { corn: 6 } }, rug: { name: 'Lilac rug', w: 46, rug: 1, gold: 1500, need: { wool: 3 } },
    plant: { name: 'Leafy plant', w: 21, out: 1, gold: 600, need: { carrot: 6 } }, shelf: { name: 'Flower shelf', w: 20, wall: 1, gold: 900, need: { beet: 5 } }, garland: { name: 'Lantern garland', w: 25, wall: 1, gold: 800, need: { wheat: 15 } },
    tea: { name: 'Tea table', w: 33, gold: 1500, need: { flour: 5 } }, clock: { name: 'Winged clock', w: 12, wall: 1, gold: 1200, need: { egg: 3 } }, basket: { name: 'Pet basket', w: 22, gold: 1000, need: { wool: 2 } },
    bed: { name: 'Feather bed', w: 38, gold: 3000, need: { wool: 5 } }, books: { name: 'Bookcase', w: 30, gold: 2000, need: { potato: 10 } }, bench: { name: 'Garden bench', w: 27, out: 1, gold: 1500, need: { wheat: 20 } },
    painting: { name: 'Sky painting', w: 21, wall: 1, gold: 2500, need: { berry: 8 } }, wardrobe: { name: 'Feather wardrobe', w: 27, gold: 2500, need: { yarn: 2 } }, bath: { name: 'Bird bath', w: 21, out: 1, gold: 2000, need: { corn: 10 } },
    toys: { name: 'Toy chest', w: 22, gold: 2500, need: { yarn: 1, wool: 2 } }, mirror: { name: 'Dressing table', w: 27, gold: 3500, need: { milk: 6 } }, aquarium: { name: 'Aquarium', w: 27, gold: 5000, need: { cheese: 2 } },
    harp: { name: 'Feather harp', w: 22, gold: 6000, need: { yarn: 4 } },
    shell: { name: 'Pearl shell', w: 22, out: 1, house: 0 }, lantern: { name: 'Amber lantern', w: 20, out: 1, house: 1 }, boat: { name: 'Little sailboat', w: 22, house: 2 }, mushroom: { name: 'Mushroom stool', w: 22, out: 1, house: 3 },
    // souvenirs of the guild journeys (caravan.js)
    triplamp: { name: 'Lighthouse lamp', w: 18, out: 1, trip: 'The Dark Lighthouse' }, tripbell: { name: 'Snow bell', w: 23, out: 1, trip: 'The Lost Snow Bell' }, tripshell: { name: 'Singing shell', w: 26, out: 1, trip: 'The Sleeping Whale' }, tripstar: { name: 'Sleepy star', w: 21, trip: 'The Fallen Star' },
    // gifts of the museum (museum.js) for the number of treasures there
    musglobe: { name: 'Star globe', w: 17, out: 1, mus: 25 }, musship: { name: 'Ship in a bottle', w: 21, mus: 80 }, musscope: { name: 'Brass telescope', w: 20, out: 1, mus: 160 },
    // keepsakes of Two Wings (vow.js): not given any more, only who already has one sees them
    pairpearl: { name: 'Wing Chime', w: 14, wall: 1, pair: 1 }, pairjar: { name: 'Firefly Jar', w: 13, out: 1, pair: 1 }, pairbox: { name: 'Melody Box', w: 19, pair: 1 }
  },
  // The furniture shop (user: "I remember you could add furniture to the house; look into the neighbours' homes, which flowers and beds they buy; draw many pictures, all of it for
  // sale"): six sets of twelve, each for one currency; pieces are `furn` too (id = set + letter a-l, joined below). [name, width, price, 'wall' | 'rug' | 'out' | '']
  sets: {
    sea: { name: 'Seaside', pay: 'gold', list: [['Scallop bed', 40, 9000, ''], ['Driftwood shelf', 27, 5000, ''], ['Coral table', 35, 5500, ''], ['Egg chair', 26, 6000, ''], ['Jellyfish lamp', 18, 4000, ''], ['Wave rug', 46, 3500, 'rug'], ['Pearl chest', 23, 4500, ''], ['Sea grass', 20, 2500, 'out'], ['Pearl dresser', 27, 6500, ''], ['Starfish clock', 15, 3000, 'wall'], ['Porthole view', 17, 3500, 'wall'], ['Shell garland', 25, 2500, 'wall']] },
    wood: { name: 'Forest', pay: 'gold', list: [['Nest bed', 39, 9000, ''], ['Hollow-tree shelf', 29, 5500, ''], ['Stump table', 35, 5000, ''], ['Moss armchair', 28, 5500, ''], ['Acorn lamp', 21, 4000, ''], ['Leaf rug', 46, 3500, 'rug'], ['Firefly jar', 23, 4500, 'out'], ['Tall fern', 23, 2500, 'out'], ['Plant ladder', 26, 5000, ''], ['Owl clock', 16, 3500, 'wall'], ['Berry wreath', 17, 2500, 'wall'], ['Ivy lights', 24, 3000, 'wall']] },
    flora: { name: 'Flowers', pay: 'gold', list: [['Tulips', 18, 1200, 'out'], ['Lavender', 18, 1200, 'out'], ['Orchid', 14, 1800, ''], ['Sunflowers', 18, 1200, 'out'], ['Lemon tree', 19, 2400, 'out'], ['Monstera', 23, 2000, ''], ['Cactus trio', 18, 1500, ''], ['Cherry bonsai', 21, 3000, 'out'], ['Hydrangeas', 19, 1500, 'out'], ['Lilies', 15, 1800, ''], ['Hanging fern', 14, 1500, 'wall'], ['Pansy box', 22, 1800, 'wall']] },
    neo: { name: 'Sky Tech', pay: 'prisms', list: [['Capsule bed', 42, 145, ''], ['Curved sofa', 40, 105, ''], ['Hologram table', 33, 115, ''], ['Cinema wall', 40, 130, ''], ['Winged robot', 24, 125, ''], ['Glass piano', 35, 145, ''], ['Arc lamp', 26, 65, ''], ['Orbit rug', 46, 65, 'rug'], ['Glass garden', 22, 85, 'out'], ['Light clock', 17, 55, 'wall'], ['Glass shelves', 23, 65, 'wall'], ['Drop lamp', 16, 75, 'wall']] },
    tech: { name: 'Sky Kitchen', pay: 'prisms', list: [['Halo stove', 30, 145, ''], ['Golden sink', 33, 105, ''], ['Moon fridge', 27, 130, ''], ['Glass dining set', 40, 125, ''], ['Glass cupboard', 27, 115, ''], ['Cook island', 38, 135, ''], ['Tea machine', 27, 110, ''], ['Ripple rug', 46, 65, 'rug'], ['Spice shelves', 28, 65, 'wall'], ['Pan rail', 30, 75, 'wall'], ['Ring lamp', 26, 65, 'wall'], ['Herb window', 29, 85, 'wall']] },
    cook: { name: 'Kitchen', pay: 'gold', list: [['Cooking stove', 25, 8000, ''], ['Plate dresser', 24, 6000, ''], ['Kitchen sink', 24, 5500, ''], ['Dining table', 33, 6500, ''], ['Jam pantry', 25, 5500, ''], ['Baking table', 34, 5000, ''], ['Ice box', 21, 5500, ''], ['Braided rug', 42, 3500, 'rug'], ['Spice shelf', 21, 3000, 'wall'], ['Copper pans', 21, 3000, 'wall'], ['Kitchen lamp', 12, 3500, 'wall'], ['Herb box', 22, 2500, 'wall']] },
    amber: { name: 'Lantern Evening', pay: 'pearls', list: [['Crane daybed', 37, 4500, ''], ['Crane screen', 32, 4000, ''], ['Tea table', 35, 3500, ''], ['Tea cabinet', 28, 4500, ''], ['Lantern tower', 17, 2500, 'out'], ['Maple rug', 46, 2500, 'rug'], ['Maple tree', 24, 2500, 'out'], ['Koi bowl', 24, 3500, 'out'], ['Tea stove', 19, 3000, ''], ['Mountain scroll', 13, 2000, 'wall'], ['Blossom fan', 16, 2000, 'wall'], ['Wind chime', 10, 1500, 'wall']] },
    star: { name: 'Starry Sky', pay: 'prisms', list: [['Moon bed', 40, 140, ''], ['Cloud sofa', 36, 100, ''], ['Telescope', 23, 90, ''], ['Star books', 21, 50, ''], ['Star lamp', 19, 60, ''], ['Night rug', 46, 60, 'rug'], ['Planet table', 29, 110, ''], ['Evening wardrobe', 27, 100, ''], ['Crystal flower', 20, 70, 'out'], ['Star map', 17, 60, 'wall'], ['Moon mobile', 18, 60, 'wall'], ['Comet lamp', 21, 60, 'wall']] },
    rose: { name: 'Rose Salon', pay: 'prisms', list: [['Rose canopy bed', 39, 140, ''], ['Rose sofa', 36, 100, ''], ['White piano', 34, 150, ''], ['Tea trolley', 26, 80, ''], ['Rose candelabra', 18, 60, ''], ['Garland rug', 46, 60, 'rug'], ['Standing mirror', 20, 80, ''], ['Rose vase', 21, 60, 'out'], ['Porcelain cabinet', 27, 100, ''], ['Butterfly frame', 21, 60, 'wall'], ['Cake shelf', 20, 60, 'wall'], ['Rose garland', 27, 50, 'wall']] },
    // sold only in packs for money (user: "people earn on beauty too, some packs; not as dear as the gacha"): `packs` below. Beauty only, like all furniture.
    swan: { name: 'Swan Palace', pay: 'eur', list: [['Swan bed', 41, 0, ''], ['Swan sofa', 37, 0, ''], ['Swan-wing piano', 38, 0, ''], ['Swan fireplace', 34, 0, ''], ['Moonstone lily', 21, 0, ''], ['Feather wreath rug', 47, 0, 'rug'], ['Swan tea table', 30, 0, ''], ['Winged wardrobe', 28, 0, ''], ['Winged mirror', 24, 0, ''], ['Swan fountain', 30, 0, 'out'], ['Swan chandelier', 30, 0, 'wall'], ['Swan moon window', 24, 0, 'wall']] },
    // the pinatas of the Evening Parade as decorations (user 2026-12-29: "they are beautiful, one can simply hang one on the wall"). `alt` = also for prisms, one prism for so many pearls
    paper: { name: 'Piñatas', pay: 'pearls', alt: 100, list: [['Fish piñata', 8, 2400, 'wall'], ['Moon piñata', 7, 2400, 'wall'], ['Dragon piñata', 8, 2800, 'wall'], ['Owl piñata', 7, 2400, 'wall'], ['Balloon piñata', 6, 2400, 'wall'], ['Yellow Star', 12, 4500, 'wall'], ['Penguin piñata', 7, 2400, 'wall'], ['Santa piñata', 8, 2800, 'wall'], ['Snowman piñata', 7, 2400, 'wall'], ['Gingerbread piñata', 8, 2400, 'wall'], ['Bell piñata', 7, 2400, 'wall'], ['Great Tree', 12, 4500, 'wall']] },
    // holiday furniture (user: "a Christmas tree, lanterns, little hearts"): sold only while its holiday (`hol`, an event of the Holiday Shop calendar) runs, hers for good
    xmas: { name: 'Christmas', pay: 'pearls', hol: 'xmas', list: [['Christmas tree', 34, 4500, ''], ['Sleigh bed', 40, 4500, ''], ['Rocking chair', 28, 3500, ''], ['Cocoa table', 34, 3500, ''], ['Snowman lamp', 24, 2500, 'out'], ['Snowflake rug', 46, 2500, 'rug'], ['Pile of gifts', 32, 3000, ''], ['Gingerbread house', 31, 4000, ''], ['Nutcracker clock', 20, 4000, ''], ['Fir wreath', 17, 2000, 'wall'], ['Stockings', 25, 2000, 'wall'], ['Snowy village', 21, 2000, 'wall']] },
    lunar: { name: 'Lantern Year', pay: 'pearls', hol: 'lunar', list: [['Moon-gate bed', 40, 4500, ''], ['Jade sofa', 38, 4000, ''], ['Kumquat tree', 28, 3500, 'out'], ['Dumpling table', 34, 3500, ''], ['Three lanterns', 19, 2500, 'out'], ['Plum rug', 46, 2500, 'rug'], ['Festive drum', 31, 3500, ''], ['Paper dragon', 36, 4500, ''], ['Red cabinet', 29, 3500, ''], ['Lantern string', 27, 2000, 'wall'], ['Crane fan', 23, 2000, 'wall'], ['Fireworks picture', 18, 2000, 'wall']] },
    heart: { name: 'Sweethearts', pay: 'pearls', hol: 'valentine', list: [['Heart bed', 40, 4500, ''], ['Heart sofa', 37, 4000, ''], ['Peony bouquet', 25, 2500, 'out'], ['Chocolate fountain', 32, 3500, ''], ['Rosy lamp', 15, 2500, ''], ['Heart rug', 44, 2500, 'rug'], ['Winged bear', 29, 4000, ''], ['Gramophone', 24, 3500, ''], ['Letter desk', 32, 3500, ''], ['Heart mirror', 20, 2000, 'wall'], ['Heart garland', 26, 2000, 'wall'], ['Swan picture', 21, 2000, 'wall']] },
    frost: { name: 'New Year', pay: 'pearls', hol: 'xmas', list: [['Stove bed', 42, 4500, ''], ['Troika sofa', 38, 4000, ''], ['Grandfather Frost', 35, 5000, ''], ['Samovar table', 34, 3500, ''], ['Ice crystal lamp', 16, 2500, ''], ['Swan rug', 46, 2500, 'rug'], ['Snow maiden', 21, 4000, ''], ['Blue spruce', 26, 3500, 'out'], ['Nesting dolls', 30, 3000, ''], ['Midnight clock', 19, 2000, 'wall'], ['Felt boots', 26, 2000, 'wall'], ['Frost palace', 21, 2000, 'wall']] },
    ice: { name: 'Ice Lanterns', pay: 'pearls', hol: 'icefest', list: [['Crystal bed', 40, 4500, ''], ['Fur sofa', 37, 4000, ''], ['Glass tree', 27, 3500, 'out'], ['Fondue table', 34, 3500, ''], ['Ice lantern', 16, 2500, 'out'], ['Snow rug', 46, 2500, 'rug'], ['Ice swan', 27, 4000, 'out'], ['Polar cub', 28, 3500, ''], ['Igloo', 36, 4500, ''], ['Ice garland', 26, 2000, 'wall'], ['Ice skates', 18, 2000, 'wall'], ['Northern lights', 21, 2000, 'wall']] },
    mask: { name: 'Carnival', pay: 'pearls', hol: 'carnival', list: [['Mask bed', 40, 4500, ''], ['Gondola sofa', 38, 4000, ''], ['Plume vase', 23, 2500, ''], ['Sweets table', 33, 3500, ''], ['Balloon lamp', 18, 3000, ''], ['Harlequin rug', 46, 2500, 'rug'], ['Little carousel', 28, 5000, ''], ['Mask screen', 33, 3500, ''], ['Carnival cape', 25, 3000, ''], ['Sun mask', 21, 2000, 'wall'], ['Mask garland', 26, 2000, 'wall'], ['Gondola picture', 21, 2000, 'wall']] },
    luck: { name: 'Lucky Clover', pay: 'pearls', hol: 'clover', list: [['Clover bed', 40, 4500, ''], ['Clover sofa', 36, 4000, ''], ['Clover pot', 24, 2500, 'out'], ['Cherry pie table', 34, 3500, ''], ['Rainbow lantern', 20, 3000, 'out'], ['Clover rug', 46, 2500, 'rug'], ['Pot of gold', 30, 4000, ''], ['Clover harp', 22, 4000, ''], ['Hill house', 35, 4500, ''], ['Horseshoe', 18, 2000, 'wall'], ['Pennants', 26, 2000, 'wall'], ['Rainbow picture', 21, 2000, 'wall']] },
    egg: { name: 'Easter', pay: 'pearls', hol: 'easter', list: [['Eggshell bed', 41, 4500, ''], ['Bunny chair', 29, 3500, ''], ['Egg tree', 28, 3500, 'out'], ['Easter table', 33, 3500, ''], ['Snowdrop lamp', 20, 2500, ''], ['Egg rug', 42, 2500, 'rug'], ['Egg basket', 29, 3000, 'out'], ['Bunny family', 33, 4000, ''], ['Hen house', 29, 4000, ''], ['Feather wreath', 19, 2000, 'wall'], ['Egg garland', 26, 2000, 'wall'], ['Bunny meadow', 21, 2000, 'wall']] },
    petal: { name: 'Blossom Spring', pay: 'pearls', hol: 'sakura', list: [['Blossom bed', 40, 4500, ''], ['Petal sofa', 37, 4000, ''], ['Cherry tree', 30, 4000, 'out'], ['Picnic table', 35, 3500, ''], ['Blossom lamp', 22, 2500, ''], ['Petal rug', 44, 2500, 'rug'], ['Garden pond', 33, 5000, 'out'], ['Flower bicycle', 34, 3500, 'out'], ['Swallow cabinet', 30, 3500, ''], ['Nest wreath', 18, 2000, 'wall'], ['Butterfly garland', 26, 2000, 'wall'], ['Blossom isle', 21, 2000, 'wall']] },
    sunny: { name: 'Summer', pay: 'pearls', hol: 'summer', list: [['Beach daybed', 41, 4500, ''], ['Peacock sofa', 36, 4000, ''], ['Palm tree', 26, 3000, 'out'], ['Melon table', 33, 3500, ''], ['Pineapple lamp', 15, 2500, 'out'], ['Orange rug', 45, 2500, 'rug'], ['Flamingo ring', 29, 3000, ''], ['Ice cream cart', 29, 4500, 'out'], ['Sand castle', 30, 3500, ''], ['Surfboard', 26, 2000, 'wall'], ['Flower string', 26, 2000, 'wall'], ['Sunset sea', 21, 2000, 'wall']] },
    maple: { name: 'Harvest', pay: 'pearls', hol: 'harvest', list: [['Harvest bed', 40, 4500, ''], ['Honey sofa', 36, 4000, ''], ['Maple tree', 28, 3500, 'out'], ['Apple pie table', 34, 3500, ''], ['Maple lamp', 17, 2500, ''], ['Maple rug', 46, 2500, 'rug'], ['Wheelbarrow', 34, 3500, 'out'], ['Scarecrow', 24, 3500, 'out'], ['Iron stove', 32, 4500, ''], ['Acorn wreath', 18, 2000, 'wall'], ['Orange garland', 26, 2000, 'wall'], ['Golden forest', 21, 2000, 'wall']] },
    hallow: { name: 'Halloween', pay: 'pearls', hol: 'halloween', list: [['Pumpkin bed', 41, 4500, ''], ['Bat sofa', 37, 4000, ''], ['Owl tree', 28, 3500, 'out'], ['Cauldron table', 33, 3500, ''], ['Ghost lamp', 20, 3000, ''], ['Cobweb rug', 45, 2500, 'rug'], ['Merry pumpkins', 31, 3000, 'out'], ['Potion shelf', 26, 4000, ''], ['Broom stand', 27, 3000, ''], ['Bat garland', 26, 2000, 'wall'], ['Moon clock', 18, 2000, 'wall'], ['Moon castle', 21, 2000, 'wall']] }
  },
  // looks of the room itself: walls, window, floor
  rooms: { home: { name: 'White cottage' }, shell: { name: 'Pearl shell', pay: 'gold', cost: 250000 }, pier: { name: 'Blue harbour', pay: 'gold', cost: 250000 }, moss: { name: 'Mossy roots', pay: 'gold', cost: 250000 }, lamp: { name: 'Lantern wood', pay: 'pearls', cost: 40000 }, star: { name: 'Star dome', pay: 'prisms', cost: 480 }, rose: { name: 'Rose garden', pay: 'prisms', cost: 480 }, neo: { name: 'Sky Loft', pay: 'prisms', cost: 520 }, swan: { name: 'Swan Hall', pay: 'eur' } },
  // Where she can sit, lie or play (user: "sit on the sofa, lie in bed, play the piano"): [pose, x, y of the picture's lower middle in % of the piece, scale]
  seats: { armchair: ['sit', 50, 103], bench: ['sit', 40, 104], mushroom: ['sit', 33, 103, .9], sead: ['sit', 64, 96, .84], woodd: ['sit', 47, 101], starb: ['sit', 50, 106], roseb: ['sit', 48, 106],
    bed: ['lie', 50, 69], seaa: ['lie', 50, 79], wooda: ['lie', 50, 77, .92], ambera: ['lie', 50, 74, .92], stara: ['lie', 62, 78, .82], rosea: ['lie', 50, 73, .86], rosec: ['play', 64, 101], swana: ['lie', 53, 63, .82], swanb: ['sit', 50, 105], swanc: ['play', 74, 100], neoa: ['lie', 50, 78, .82], neob: ['sit', 50, 104], neof: ['play', 61, 101],
    xmasb: ['lie', 50, 74, .86], xmasc: ['sit', 48, 101], lunara: ['lie', 50, 82, .72], lunarb: ['sit', 50, 107], hearta: ['lie', 50, 74, .9], heartb: ['sit', 50, 105],
    frosta: ['lie', 50, 79], frostb: ['sit', 50, 101], icea: ['lie', 50, 74, .88], iceb: ['sit', 50, 105], maska: ['lie', 50, 76, .9], maskb: ['sit', 50, 104], lucka: ['lie', 50, 72, .88], luckb: ['sit', 50, 105], egga: ['lie', 50, 71, .84], eggb: ['sit', 50, 103],
    petala: ['lie', 50, 77, .9], petalb: ['sit', 50, 104], sunnya: ['lie', 50, 80, .76], sunnyb: ['sit', 50, 104], maplea: ['lie', 50, 72, .9], mapleb: ['sit', 47, 104], hallowa: ['lie', 50, 86, .76], hallowb: ['sit', 50, 104] },
  poseW: { sit: 11.6, lie: 28, play: 16.4 },   // width of the picture in the units of furn.w
  // the painted classes have their own pictures (yard-r-<art>-<pose>): width / height of each, so everybody is as tall as Reina
  restAsp: { male: { sit: 0.527, play: 0.827 }, mage: { sit: 0.508, play: 0.693 }, rogue: { sit: 0.406, play: 0.702 }, summ: { sit: 0.483, play: 0.609 }, pal: { sit: 0.47, play: 0.784 } },
  seatW(id, art = '') { const [p, , , k = 1] = this.seats[id], r = p !== 'lie' && this.restAsp[art]; return (r ? r[p] * { sit: 28.4, play: 27 }[p] : this.poseW[p]) / this.furn[id].w * 100 * k; },
  // Prices (user 2026-12-26: "within reach, but one has to put something in; what is cheap is bought at once and forgotten"): the lists above x `priceMul`. One piece = a day or
  // two of putting a fifth of the day's income aside, a set = one to two weeks, everything for gold = about a month (half-day player); a year of holiday sets = a year of pearls.
  priceMul: { gold: 8, pearls: 2, prisms: 1, eur: 1 },
  // the deal of the week (Monday 00:00 UTC): buy the bed, the table is a gift
  deals: [['sea', 'a', 'c'], ['star', 'a', 'g'], ['wood', 'a', 'c'], ['amber', 'a', 'c'], ['rose', 'a', 'd']],
  deal(now = Date.now()) { const [k, a, b] = this.deals[Math.floor((this.day(now) + 3) / 7) % this.deals.length]; return { set: k, buy: k + a, gift: k + b }; },
  dealGift(v, id, now = Date.now()) { const d = this.deal(now); return d.buy === id && (v.own[d.gift] || 0) < this.copies ? d.gift : ''; },
  // three packs of four pieces, each once; with all twelve the Swan Hall is a gift. Real money: payment is NOT connected (test purchases only).
  packs: [{ id: 'sleep', name: 'Swan Bedroom', ids: ['swana', 'swanh', 'swane', 'swanf'], eur: 5.49 }, { id: 'music', name: 'Swan Salon', ids: ['swanb', 'swanc', 'swank', 'swanl'], eur: 5.49 }, { id: 'hearth', name: 'Swan Fireside', ids: ['swand', 'swang', 'swani', 'swanj'], eur: 5.49 }],
  packAll: 12.99, packRoom: 'swan',
  packOf(id) { return this.packs.find(p => p.ids.includes(id)) || null; },
  packOwn(v, id) { return this.packs.find(p => p.id === id).ids.every(x => v.own[x]); },
  packLeft(v) { return this.packs.filter(p => !this.packOwn(v, p.id)); },
  packEur(v, id) { return id === 'all' ? this.packLeft(v).length === this.packs.length ? this.packAll : 0 : this.packs.some(p => p.id === id) && !this.packOwn(v, id) ? this.packs.find(p => p.id === id).eur : 0; },
  packGrant(s, id, now = Date.now()) {
    const v = this.state(s, now), eur = this.packEur(v, id); if (!eur) return null; const ids = id === 'all' ? this.packs.flatMap(p => p.ids) : this.packs.find(p => p.id === id).ids;
    for (const x of ids) v.own[x] = Math.max(1, v.own[x] || 0); let room = ''; if (!this.packLeft(v).length && !this.hasRoom(v, this.packRoom)) { (v.rs ??= []).push(room = this.packRoom); } return { eur, ids, room };
  },
  setOff: .2,   // a whole set (what is missing of it) costs this much less
  purse: { gold: 'gold', pearls: 'pearls', prisms: 'scales' },
  start: { armchair: 1, lamp: 1, rug: 1 }, copies: 3, placeMax: 40, guestAt: 3,
  money(s, pay) { return s[this.purse[pay]] || 0; },
  // holiday sets: the event it belongs to while that runs; when it opens again (always the exact day)
  holiday(k, now = Date.now()) { const h = this.sets[k]?.hol; return h && typeof Season !== 'undefined' && Season.active(now).find(e => e.id === h) || null; },
  onSale(k, now = Date.now()) { return !this.sets[k]?.hol || !!this.holiday(k, now); },
  holDay(k, now = Date.now()) { if (typeof Season === 'undefined') return 0; const e = Season.events.find(x => x.id === this.sets[k].hol), y = new Date(now).getUTCFullYear(), t = Date.UTC(y, e.from[0] - 1, e.from[1]); return t > now ? t : Date.UTC(y + 1, e.from[0] - 1, e.from[1]); },
  shopSets(v, now = Date.now()) { const l = Object.keys(this.sets), on = l.filter(k => this.holiday(k, now)); return [...on, ...l.filter(k => !this.sets[k].hol), ...l.filter(k => this.sets[k].hol && !on.includes(k) && this.setIds(k).some(id => v.own[id]))]; },
  costIn(f, pay) { return pay === 'prisms' && f.alt ? f.alt : f.cost; },
  buyWhy(s, v, id, n = 1, now = Date.now(), pay = '') { const f = this.furn[id]; if (!f?.pay) return 'Not for sale.'; if (f.pay === 'eur') return `Part of the pack “${this.packOf(id).name}”.`; if (!this.onSale(f.set, now)) return `Holiday furniture: for sale again on ${this.dayText(this.holDay(f.set, now))}.`; if ((v.own[id] || 0) + n > this.copies) return `You have ${this.copies} of them.`; const q = pay === 'prisms' && f.alt ? pay : f.pay, gap = this.costIn(f, q) * n - this.money(s, q); return gap > 0 ? `${gap.toLocaleString('en-US')} more ${({ gold: 'gold', pearls: 'Moon Pearls', prisms: 'prisms' })[q]}` : ''; },
  buy(s, id, now = Date.now(), pay = '') { const v = this.state(s, now), f = this.furn[id]; if (this.buyWhy(s, v, id, 1, now, pay)) return false; const q = pay === 'prisms' && f.alt ? pay : f.pay, g = this.dealGift(v, id, now); s[this.purse[q]] -= this.costIn(f, q); v.own[id] = (v.own[id] || 0) + 1; if (g) v.own[g] = (v.own[g] || 0) + 1; return g || true; },
  dayText(t) { return typeof sureDay === 'function' ? sureDay(t) : new Date(t).toISOString().slice(0, 10); },
  setIds(k) { return this.sets[k].list.map((_, i) => k + 'abcdefghijkl'[i]); },
  setMissing(v, k) { return this.setIds(k).filter(id => !v.own[id]); },
  setPrice(v, k, pay = '') { const l = this.setMissing(v, k); return Math.ceil(l.reduce((a, id) => a + this.costIn(this.furn[id], pay), 0) * (l.length > 1 ? 1 - this.setOff : 1)); },
  setBuy(s, k, now = Date.now(), pay = '') { const v = this.state(s, now), l = this.setMissing(v, k), p = this.setPrice(v, k, pay), q = this.purse[pay === 'prisms' && this.sets[k].alt ? pay : this.sets[k].pay]; if (!l.length || this.sets[k].pay === 'eur' || !this.onSale(k, now) || (s[q] || 0) < p) return null; s[q] -= p; for (const id of l) v.own[id] = 1; return l; },
  roomOf(v) { return v.rm && this.rooms[v.rm] ? v.rm : 'home'; },
  hasRoom(v, id) { return id === 'home' || (v.rs || []).includes(id); },
  roomBuy(s, id, now = Date.now()) { const v = this.state(s, now), m = this.rooms[id]; if (!m || m.pay === 'eur' || this.hasRoom(v, id) || this.money(s, m.pay) < m.cost) return false; s[this.purse[m.pay]] -= m.cost; (v.rs ??= []).push(id); v.rm = id; return true; },
  roomSet(s, id, now = Date.now()) { const v = this.state(s, now); if (!this.hasRoom(v, id)) return false; v.rm = id; return true; },
  // How an AI neighbour lives: the furniture of the house's own set in fixed good places, a few pieces from elsewhere, and every week something new bought (`fresh`).
  // [[id, x, y, flip]] like her own room. Seeded by the person and the week, so it stays the same all week.
  homeSet: ['rose', 'amber', 'sea', 'wood'],
  plan: { rose: 'aicbefg', amber: 'adcbefh', sea: 'abcdefg', wood: 'abcdefg' },   // bed, shelf, table, seat, lamp, rug, one more
  lives(who, k, now = Date.now()) {
    const wk = Math.floor(this.day(now) / 7), h = q => this.hash('yl' + who + k + q), set = this.homeSet[k], other = ['wood', 'rose', 'swan', 'star', 'neo', 'amber', 'sea'].filter(x => x !== set), P = i => set + 'abcdefghijkl'[i], F = q => 'flora' + 'abcdefghij'[h(q) % 10], out = [], add = (id, x, y, f = 0) => out.push([id, ...this.at(id, x, y), f]);
    const m = h('m') % 2, B = x => m ? -1400 - x : x, K = x => m ? 3433 - x : x, R = i => set + this.plan[set][i], w = h('w') % 3, c = h('c') % 2;
    // bedroom (B mirrors it), living room, kitchen (K mirrors it)
    add(R(0), B(-880), 620, m); add(R(1), B(-240), 545); add(P(9 + w), B(-575), 340); add('flora' + 'abcdefghij'[h('b') % 10], B(-1230), 690);
    add(R(5), 570, 625); add(R(2), 570, 580); add(R(3), 175, 625); add(R(4), 345, 520); add(P(9 + (w + 1) % 3), 235, 320); add(R(6), B(-420), 790); add(F('p' + wk), 1110, 660);
    add('cooka', K(1358), 540); add('cookc', K(1714), 540); add(c ? 'cookb' : 'cooke', K(2075), 540); add('cookh', K(1540), 800); add('cookd', K(1540), 760); add('cookf', K(2030), 770);
    const fs = Object.keys(this.sets).filter(x => this.holiday(x, now)), fest = fs[(k + wk) % (fs.length || 1)], o = fest || other[(this.hash('yo' + wk) + k) % other.length], list = (fest ? [0, 2, 4, 6, 7, 8, 3] : [6, 7, 8, 3]).filter(i => !(fest && /bed$/i.test(this.sets[o].list[i][0]))).map(i => o + 'abcdefghijkl'[i]), fresh = list[(h('f' + wk) + k) % list.length]; add(fresh, 865, 740); return { list: out, fresh, room: this.houses[k].id };
  },
  praised(v) { return v.cd === v.d; },   // kind words once a day, to the one home she likes best today
  praise(s, k, now = Date.now()) { const v = this.state(s, now); if (this.praised(v)) return false; v.cd = v.d; v.c = k; v.h[k] = Math.min(9999, v.h[k] + 1); return true; },
  hearts: [4, 12, 25, 45], heartGift: [null, { gold: 5000, pearls: 300 }, { items: { chest2: 1, ascendShard: 1 } }, { items: { chest3: 1, ascendShard: 2 } }],
  carry: 4, carryDays: 7,
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  G() { return typeof Garden === 'undefined' ? null : Garden; },
  // r residents, h hearts per house, hg heart gifts opened, b {build: {m mine, n neighbours', at day opened}}, p project, pd last day the neighbours carried,
  // d day of: v visited bits, q asks [[house, good, n, done]], k basket, g guest; own furniture {id: n}, f placed [[id, x, y, flip]] (per mille), o two on the pier
  fresh(now) { return { r: ['', '', '', ''], h: [0, 0, 0, 0], hg: [0, 0, 0, 0], b: {}, p: 'table', pd: this.day(now), d: 0, v: 0, q: [], k: 0, g: 0, own: { ...this.start }, f: [], o: ['', ''] }; },
  // read without writing (marks, home): a copy brought up to `now`
  look(s, now = Date.now()) { const c = { yard: s.yard ? JSON.parse(JSON.stringify(s.yard)) : undefined, garden: s.garden }; return this.state(c, now, null, s); },
  state(s, now = Date.now(), folk = null, src = s) {
    const v = s.yard ??= this.fresh(now), d = this.day(now);
    if (folk) for (let k = 0; k < 4; k++) if (!v.r[k] || !folk.includes(v.r[k])) v.r[k] = folk.find(x => !v.r.includes(x)) || '';
    if (v.o.includes('pairpearl')) v.o = v.o.map(x => x === 'pairpearl' ? '' : x); for (const f of v.f) if (f[0] === 'pairpearl' && f[2] > 450) f[2] = 370;   // it stood on the floor for one evening, it hangs on the wall
    if (d > v.pd) { this.carried(v, Math.min(this.carryDays, d - v.pd) * this.carry); v.pd = d; }
    if (v.d !== d) { v.d = d; v.v = 0; v.k = 0; v.g = 0; v.q = this.asks(src, d); }
    return v;
  },
  build(id) { return this.builds.find(b => b.id === id); },
  part(v, id) { return v.b[id] || { m: {}, n: {}, at: 0 }; },
  sum(v, id, g) { const p = this.part(v, id); return (p.m[g] || 0) + (p.n[g] || 0); },
  miss(v, id, g) { return Math.max(0, this.build(id).need[g] - this.sum(v, id, g)); },
  full(v, id) { return Object.keys(this.build(id).need).every(g => !this.miss(v, id, g)); },
  open(v, id) { return !!this.part(v, id).at; },
  share(v, id) { const n = this.build(id).need, ks = Object.keys(n); return ks.reduce((a, g) => a + Math.min(1, this.sum(v, id, g) / n[g]), 0) / ks.length; },
  done(v) { return this.builds.filter(b => this.open(v, b.id)).length; },
  // the neighbours bring `n` things to the project: always what is furthest behind, never more than half of a kind
  carried(v, n) {
    const id = v.p, b = this.build(id); if (!b || this.open(v, id)) return; const p = v.b[id] ??= { m: {}, n: {}, at: 0 };
    while (n-- > 0) { const g = Object.keys(b.need).filter(k => this.miss(v, id, k) && (p.n[k] || 0) < Math.floor(b.need[k] / 2)).sort((x, y) => this.sum(v, id, x) / b.need[x] - this.sum(v, id, y) / b.need[y])[0]; if (!g) return; p.n[g] = (p.n[g] || 0) + 1; }
  },
  pick(s, id, now = Date.now()) { const v = this.state(s, now); if (!this.build(id) || this.open(v, id)) return false; v.p = id; return true; },
  canBring(s, v, g) { const G = this.G(); return G && s.garden && !this.open(v, v.p) ? Math.min(this.miss(v, v.p, g), s.garden ? this.stock(s, g) : 0) : 0; },
  stock(s, g) { const v = s.garden || {}, G = this.G(); if (g === 'fish' || G?.goods[g]?.herb) return G.have(s, g); return (G?.feeds.some(f => f.id === g) ? v.feed : v.store)?.[g] || 0; },
  bring(s, g, now = Date.now()) {
    const v = this.state(s, now), b = this.build(v.p); if (!b?.need[g]) return 0; const n = this.canBring(s, v, g); if (n < 1) return 0;
    Garden.take(s, g, n); const p = v.b[v.p] ??= { m: {}, n: {}, at: 0 }; p.m[g] = (p.m[g] || 0) + n; return n;
  },
  give(s, g) { s.gold = (s.gold || 0) + (g.gold || 0); s.pearls = (s.pearls || 0) + (g.pearls || 0); s.scales = (s.scales || 0) + (g.prisms || 0); for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n); return g; },
  finish(s, now = Date.now()) {
    const v = this.state(s, now), id = v.p, i = this.builds.findIndex(b => b.id === id); if (i < 0 || this.open(v, id) || !this.full(v, id)) return null;
    v.b[id].at = this.day(now); const next = this.builds.find(b => !this.open(v, b.id)); if (next) v.p = next.id; return { ...this.give(s, this.buildGift(i)), id };
  },
  // the evening basket: once a day, bigger with every finished thing
  basket(v) { const n = this.done(v); return n && !v.k ? { gold: 500 * n, pearls: 40 * n, items: { ...(n >= 3 ? { exp1: 1 } : {}), ...(n >= 6 ? { chest1: 1 } : {}) } } : null; },
  basketTake(s, now = Date.now()) { const v = this.state(s, now), g = this.basket(v); if (!g) return null; v.k = 1; return this.give(s, g); },
  // --- neighbours
  asks(s, d) {
    const G = this.G(); if (!G) return []; let ids = ['wheat', 'carrot']; if (s.garden?.plots) { try { ids = G.known(s).filter(g => G.goods[g].sell <= 200); } catch { } } if (!ids.length) ids = ['wheat'];
    let last = '';
    return (d % 2 ? [0, 3] : [1, 2]).map(k => { const l = ids.length > 1 ? ids.filter(x => x !== last) : ids, g = last = l[this.hash('yq' + d + k) % l.length]; return [k, g, Math.max(1, Math.min(8, Math.round(90 / G.goods[g].sell))), 0]; });
  },
  askOf(v, k) { return v.q.find(q => q[0] === k) || null; },
  askPay(q) { return 300 + 2 * q[2] * (this.G()?.goods[q[1]]?.sell || 0); },
  canAsk(s, v, k) { const q = this.askOf(v, k); return !!q && !q[3] && !!s.garden && this.stock(s, q[1]) >= q[2]; },
  askGive(s, k, now = Date.now()) { const v = this.state(s, now), q = this.askOf(v, k); if (!this.canAsk(s, v, k)) return null; Garden.take(s, q[1], q[2]); q[3] = 1; v.h[k] = Math.min(9999, v.h[k] + 2); return this.give(s, { gold: this.askPay(q) }); },
  present(v, k) { const l = this.houses[k].goods, g = l[this.hash('yp' + v.d + k) % l.length]; return [g, Math.max(1, Math.min(10, Math.round(70 / (this.G()?.goods[g].sell || 10))))]; },
  visited(v, k) { return !!(v.v >> k & 1); },
  visit(s, k, now = Date.now()) {
    const v = this.state(s, now); if (this.visited(v, k) || !this.G()) return null; v.v |= 1 << k; v.h[k] = Math.min(9999, v.h[k] + 1); const [g, n] = this.present(v, k); Garden.put(s, g, n);
    const p = s.garden.plots.find(x => x && !x.w && !Garden.ripe(x, now)); let seed = ''; if (p) { p.at = Math.max(now, p.at - Garden.left(p, now) * Garden.waterCut); p.w = 1; seed = p.seed; } return { g, n, seed };
  },
  heartStep(v, k) { return this.hearts.filter(n => v.h[k] >= n).length; },
  heartReady(v, k) { return v.hg[k] < this.heartStep(v, k); },
  heartTake(s, k, now = Date.now()) { const v = this.state(s, now); if (!this.heartReady(v, k)) return null; const i = v.hg[k]++, g = this.heartGift[i]; if (!g) { const f = this.houses[k].gift; v.own[f] = (v.own[f] || 0) + 1; return { furn: f }; } return this.give(s, g); },
  move(s, k, who, folk, now = Date.now()) { const v = this.state(s, now, folk); if (!folk.includes(who) || v.r[k] === who) return false; const j = v.r.indexOf(who); if (j >= 0) v.r[j] = v.r[k]; v.r[k] = who; return true; },
  // --- her home
  placed(v, id) { return v.f.filter(x => x[0] === id).length + v.o.filter(x => x === id).length; },
  spare(v, id) { return (v.own[id] || 0) - this.placed(v, id); },
  makeWhy(s, v, id) {
    const f = this.furn[id], G = this.G(); if (f?.trip) return `A souvenir of the guild journey “${f.trip}”.`; if (f?.mus) return `A gift of the museum for ${f.mus} treasures.`; if (f?.pair) return 'A keepsake of the first Two Wings.'; if (!f || !f.need) return f ? f.pay ? 'For sale in the shop.' : `A gift of the ${this.houses[f.house].name}: ${this.hearts[0]} hearts.` : 'No such thing.'; if ((v.own[id] || 0) >= this.copies) return `You have ${this.copies} of them.`;
    for (const [g, n] of Object.entries(f.need)) if (this.stock(s, g) < n) return `${G.goods[g].name}: ${this.stock(s, g)} / ${n}`; return s.gold < f.gold ? `Gold: ${f.gold - s.gold} more` : '';
  },
  make(s, id, now = Date.now()) { const v = this.state(s, now), f = this.furn[id]; if (this.makeWhy(s, v, id)) return false; for (const [g, n] of Object.entries(f.need)) Garden.take(s, g, n); s.gold -= f.gold; v.own[id] = (v.own[id] || 0) + 1; return true; },
  zone(id) { const f = this.furn[id], m = f.w * 5; return f.wall ? [-1350 + m, 2350 - m, 250, 450] : [-1350 + m, 2350 - m, 500, 860]; },   // the house: bedroom -1375 ... -25, living room ... 1005, kitchen ... 2375; a piece always stays whole inside
  at(id, x, y) { const z = this.zone(id); return [Math.round(Math.max(z[0], Math.min(z[1], x))), Math.round(Math.max(z[2], Math.min(z[3], y)))]; },
  place(s, id, x, y, now = Date.now()) { const v = this.state(s, now); if (!this.furn[id] || this.spare(v, id) < 1 || v.f.length >= this.placeMax) return false; v.f.push([id, ...this.at(id, x, y), 0]); return true; },
  shift(s, i, x, y, now = Date.now()) { const f = this.state(s, now).f[i]; if (!f) return; [f[1], f[2]] = this.at(f[0], x, y); },
  flip(s, i, now = Date.now()) { const f = this.state(s, now).f[i]; if (f) f[3] = f[3] ? 0 : 1; },
  away(s, i, now = Date.now()) { this.state(s, now).f.splice(i, 1); },
  outside(s, i, id, now = Date.now()) { const v = this.state(s, now); if (id && (!this.furn[id]?.out || this.spare(v, id) < 1)) return false; v.o[i] = id || ''; return true; },
  guest(v) { return v.f.length >= this.guestAt ? this.hash('yg' + v.d) % 4 : -1; },
  guestDue(v) { return this.guest(v) >= 0 && !v.g; },
  greet(s, now = Date.now()) { const v = this.state(s, now); if (!this.guestDue(v)) return null; const k = this.guest(v); v.g = 1; v.h[k] = Math.min(9999, v.h[k] + 1); return { ...this.give(s, { gold: 300 + 100 * Math.min(12, v.f.length) }), k }; },
  // --- what is left to do
  doorDue(s, v, k) { return !this.visited(v, k) || this.canAsk(s, v, k) || this.heartReady(v, k) || this.praiseDue(v, k); },
  praiseDue(v, k) { return !this.praised(v) && k === v.d % 4; },   // any home will do; one of them carries the sign, another one every day
  projectDue(s, v) { return !this.open(v, v.p) && (this.full(v, v.p) || Object.keys(this.build(v.p).need).some(g => this.canBring(s, v, g) > 0)); },
  due(s, now = Date.now()) { const v = this.look(s, now); return [0, 1, 2, 3].some(k => this.doorDue(s, v, k)) || this.projectDue(s, v) || !!this.basket(v) || this.guestDue(v) || !this.praised(v) || (typeof Forage !== 'undefined' && Forage.left(s, now) > 0); },
  valid(v) {
    if (v === undefined) return true; if (v?.pt !== undefined && !(typeof v.pt === 'string' && /^d\d{1,3}$/.test(v.pt))) return false;   // pt = the pet that lives at home (none = her lead pet)
    const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b, obj = o => !!o && typeof o === 'object' && !Array.isArray(o), G = this.G(), good = g => G ? !!G.goods[g] : typeof g === 'string', four = (a, f) => Array.isArray(a) && a.length === 4 && a.every(f);
    const box = (o, need) => obj(o) && Object.entries(o).every(([g, n]) => g in need && int(n, 0, need[g]));
    return obj(v) && four(v.r, x => typeof x === 'string' && /^[a-z0-9]{0,16}$/.test(x)) && four(v.h, n => int(n, 0, 9999)) && four(v.hg, n => int(n, 0, this.hearts.length)) && obj(v.b)
      && Object.entries(v.b).every(([id, p]) => { const b = this.build(id); return !!b && obj(p) && box(p.m, b.need) && box(p.n, b.need) && int(p.at, 0, 1e6); }) && !!this.build(v.p) && int(v.pd, 0, 1e6) && int(v.d, 0, 1e6) && int(v.v, 0, 15) && int(v.k, 0, 1) && int(v.g, 0, 1) && (v.x === undefined || int(v.x, 0, 1e6)) && (v.c === undefined || int(v.c, 0, 3) && int(v.cd, 0, 1e6)) && (v.rs === undefined || Array.isArray(v.rs) && v.rs.length <= 9 && new Set(v.rs).size === v.rs.length && v.rs.every(x => x in this.rooms)) && (v.rm === undefined || this.hasRoom(v, v.rm))
      && Array.isArray(v.q) && v.q.length <= 4 && v.q.every(q => Array.isArray(q) && q.length === 4 && int(q[0], 0, 3) && good(q[1]) && int(q[2], 1, 99) && int(q[3], 0, 1))
      && obj(v.own) && Object.entries(v.own).every(([id, n]) => !!this.furn[id] && int(n, 0, 9)) && Array.isArray(v.f) && v.f.length <= this.placeMax && v.f.every(f => Array.isArray(f) && f.length === 4 && !!this.furn[f[0]] && int(f[1], -1400, 2400) && int(f[2], 0, 1000) && int(f[3], 0, 1))
      && Array.isArray(v.o) && v.o.length === 2 && v.o.every(x => x === '' || x === 'pairpearl' || !!this.furn[x]?.out) && Object.keys(this.furn).every(id => this.spare(v, id) >= 0);
  }
};
for (const [k, x] of Object.entries(Yard.sets)) x.list.forEach(([name, w, cost, t], i) => { Yard.furn[k + 'abcdefghijkl'[i]] = { name, w, cost: cost * Yard.priceMul[x.pay], pay: x.pay, set: k, ...(x.alt ? { alt: Math.round(cost * Yard.priceMul[x.pay] / x.alt) } : {}), ...(t ? { [t]: 1 } : {}) }; });
if (typeof globalThis !== 'undefined') globalThis.Yard = Yard;

// YARD_UI -----------------------------------------------------------------------------------------------------------
// Places on the painting `yard-land`, in the units of the old one (its 1024 x 1536 stand in the middle, x may be below 0 or above 1024): a house = [name x, y, tap box x, y, w, h, where the neighbour stands x, y, over its door x, y]
const YD_HOUSE = [[302, 548, 12, 219, 288, 314, 302, 548, 200, 352], [322, 912, -90, 533, 432, 381, 322, 912, 190, 640], [744, 571, 732, 224, 322, 317, 744, 572, 852, 352], [722, 904, 740, 541, 323, 331, 722, 905, 852, 655]];
const YD_BUILD = { fountain: [512, 672, 138], table: [420, 862, 146], tree: [640, 852, 180], swing: [-150, 540, 170], pavilion: [1390, 730, 260], arch: [512, 990, 285] };
const YL_ISLE = [1046, -8, 236];   // the museum on its own floating island in the night sky: x, y, width
const YD_PIER = [[398, 1140], [626, 1140]];
// The one frame of every place (2026-12-31, user: "Home is smaller than the plate below it, the Garden three times bigger; bring it to one standard"): my house, the neighbours' homes, the museum and
// the guild castle fill the window like the garden and slide under the finger. The painting is PLC_W x PLC_H points; everything on it keeps its old 1024 x 1536 points, which begin at PLC_X (#ydMap).
const PLC_W = 2304, PLC_H = 1536, PLC_X = 640, plcPos = {};
const plcScale = (W, H, least, small = .56, wide = PLC_W) => Math.max(W <= 560 || H <= 500 ? small : least, W / wide, (H + 44) / PLC_H);
// the house with its three rooms is wider (2027-01-01): 3840 x 1536 points, the middle 2304 are the old ones
const YD_WIDE = 3840, YD_WIDEX = 1408;
function plcRoom({ key, art, cls = '', map, bar, low = '', back, least = .5, small = .56, see = [512, 1100], tap = '', over = '', wide = PLC_W }) {
  const m = $('#main'), W = document.body?.clientWidth || 1376, H = m.clientHeight || 925, u = plcScale(W, H, least, small, wide), X = (wide - 1024) / 2, old = document.querySelector?.('.plc-view'); if (old?.dataset?.k) plcPos[old.dataset.k] = [old.scrollLeft, old.scrollTop, W];
  m.innerHTML = `<section class="gfl-room plc-room yd-page ${wide > PLC_W ? 'w3 ' : ''}${cls}" style="--u:${u.toFixed(4)}px;--land:url('${art}')"><div class="gfl-view plc-view" data-k="${key}" style="height:${H + 44}px"><div class="plc-map" style="width:${Math.round(u * wide)}px;height:${Math.round(u * PLC_H)}px"><div class="yd-map" id="ydMap" onclick="${tap}">${map}</div></div></div>
    <div class="gfl-top"><button data-back aria-label="Back" onclick="${back}">‹</button></div><div class="gfl-foot">${low}<div class="gfl-bar">${bar}</div></div>${over}</section>`;
  const q = document.querySelector?.('.plc-view'), p = plcPos[key]; if (q?.style) { q.scrollLeft = p?.[2] === W ? p[0] : (see[0] + X) * u - W / 2; q.scrollTop = p?.[2] === W ? p[1] : see[1] * u - H * .74; }
}
const plcBtn = (on, pic, name, cls = '') => `<button ${cls ? `class="${cls}" ` : ''}onclick="${on}" ${pic[0] === '<' ? 'data-own="1"' : `data-pic="${pic}"`}>${denPlain}${pic[0] === '<' ? pic : ''}<span>${name}</span></button>`;
const plcSign = (x, y, name, act, cls = 'go') => `<button class="yl-rb ${cls}" style="${ydPct(x, y)};z-index:1900" onclick="event.stopPropagation();${act}">${denPlain}<b>${name}</b></button>`;
let ydIn = false, ydSel = -1, ydFrom = 'home', ydDrag = null;
// Everybody who walks: one step of a path = one CSS move, nothing per frame. Keys: me, in (she inside), n0-n3 the neighbours, g the guest, wk / wc on the walk (forage.js).
const ydW = {};
function ydWalker(key, x, y) { return ydW[key] ||= { x, y, to: null, t0: 0, ms: 1, path: [], left: 0, in: 0, next: Date.now() + 2500 + Math.random() * 6000 }; }
function ydNow(w) { if (!w.to) return [w.x, w.y]; const k = Math.min(1, (Date.now() - w.t0) / w.ms); return [w.x + (w.to[0] - w.x) * k, w.y + (w.to[1] - w.y) * k]; }
function ydSend(key, path, done) {
  const w = ydW[key]; if (!w) return; [w.x, w.y] = ydNow(w); clearTimeout(w.tm); w.to = null; w.done = done; if (key === 'cvw') { w.path = path.slice(); return ydLeg(key); }
  // a figure without painted steps never floats over a place (user, 2026-12-31: "not walking, she floats like a statue"): it fades out here and stands there; only the wagon rolls
  const p = path.at(-1); w.path = []; if (!p) { w.done = null; done?.(); return; } const el = document.querySelector?.(`[data-w="${key}"]`); if (el?.style) { el.style.transition = 'opacity .2s'; el.style.opacity = 0; }
  if (Math.abs(p[0] - w.x) > 4) w.left = p[0] < w.x ? 1 : 0; w.tm = setTimeout(() => { [w.x, w.y] = p; ydMoveEl(key); const e = document.querySelector?.(`[data-w="${key}"]`); if (e?.style) e.style.opacity = ''; const f = w.done; w.done = null; f?.(); }, 220);
}
function ydLeg(key) {
  const w = ydW[key], p = w.path.shift(); if (!p) { w.to = null; ydMoveEl(key); const f = w.done; w.done = null; f?.(); return; }
  w.to = p; w.t0 = Date.now(); w.ms = Math.max(120, Math.hypot(p[0] - w.x, (p[1] - w.y) * 1.2) * (w.pace || 3.2)); if (Math.abs(p[0] - w.x) > 4) w.left = p[0] < w.x ? 1 : 0; ydMoveEl(key); w.tm = setTimeout(() => { [w.x, w.y] = p; w.to = null; ydLeg(key); }, w.ms);
}
function ydMoveEl(key) { const w = ydW[key], el = document.querySelector?.(`[data-w="${key}"]`); if (!w || !el) return; const [x, y] = w.to || [w.x, w.y], ms = w.to ? Math.max(0, w.t0 + w.ms - Date.now()) : 0; el.style.transition = `left ${ms}ms linear,top ${ms}ms linear,opacity .5s`; el.style.left = x / 10.24 + '%'; el.style.top = y / 15.36 + '%'; el.style.zIndex = ydZ(y); el.classList.toggle('go', !!w.to); el.classList.toggle('left', !!w.left); el.classList.toggle('gone', !!w.in); }
function ydZ(y) { return Math.round((ydIn || ydView) && screen === 'yard' ? y / 1.536 : y / 4); }
function ydResume() { const l = Object.keys(ydW).filter(k => ydW[k].to); if (l.length) requestAnimationFrame(() => requestAnimationFrame(() => l.forEach(k => ydW[k].to && ydMoveEl(k)))); }
function ydWalkFig(key, src, cls = '', extra = '') { const w = ydW[key], [x, y] = ydNow(w); return `<div class="yd-fig ${cls}${w.left ? ' left' : ''}${w.in ? ' gone' : ''}" data-w="${key}"${/^n\d/.test(key) ? ` onclick="ydHouse(${key[1]})"` : ''} style="${ydPct(x, y)};z-index:${ydZ(y)}"><img src="${src}" alt="" draggable="false">${extra}</div>`; }
// Inside a home the pet goes to its basket, its toys or to her now and then; the neighbours in the yard stand by their doors (2026-12-31: nobody floats).
let ydLifeT = 0;
function ydLifeStart() { if (!ydLifeT) ydLifeT = setInterval(ydLife, 1000); }
function ydLife() {
  if (screen !== 'yard') { clearInterval(ydLifeT); ydLifeT = 0; return; } if (document.hidden || typeof motionAllowed === 'function' && !motionAllowed()) return; const now = Date.now(), v = S.yard, R = (a, b) => a + Math.random() * (b - a);
  if (ydView === 'shop') return; if (ydIn && !ydView) { ydPetLife(now, R); if (ydGuestOn && now > ydGuestOn) ydGuestLeave(); } 
}
function yardOpen(from) { ydFrom = from || 'home'; ydIn = false; ydView = ''; go('yard'); }
function ydFolk() { const own = typeof pcHeroes === 'function' ? pcHeroes().map(h => h.id) : [], fr = WonderGear.socialState(S).friends || [], all = WonderGear.socialFolk.map(f => f.id); return [...new Set([...own, ...fr, ...all])]; }
function ydWho(id) { return typeof pcMate === 'function' ? pcMate(id) : null; }
function ydName(id) { const m = ydWho(id); return m ? esc(pcName(m)) : 'Neighbour'; }
function ydTag(id) { return /^hero/.test(id) ? 'yours' : 'AI'; }
// her friends as the painted adventurers that look like their portraits
const YD_LOOKS = { nyra: 4, kael: 5, pip: 3, vesper: 7, briar: 2, orin: 1, wren: 6, juno: 8, lumi: 4, thane: 5 };
function ydFig(id) { return /^hero/.test(id) ? pcFig(ydWho(id)) : artPath('arena-fig-' + (YD_LOOKS[id] || 3)); }
function ydPct(x, y) { return `left:${(x / 10.24).toFixed(2)}%;top:${(y / 15.36).toFixed(2)}%`; }
function ydState() { const had = JSON.stringify(S.yard || 0), v = Yard.state(S, Date.now(), ydFolk()); if (had !== JSON.stringify(v)) save(); return v; }
// The yard as ONE wide land that slides under the finger (2026-12-31, like the big garden; before it was a narrow painting between blurred sides). `yard-land` = the painting she likes in the middle,
// new lawn, trees and clouds around it: YL_W x YL_H points, the old 1024 x 1536 painting begins at YL_X, YL_Y. Signs and bar are those of the garden (`.gfl-*`), names stand on the white ribbons of home.
const YL_W = 2542.4, YL_H = 1553.7, YL_X = 759.2, YL_Y = 26.5;
const ylAt = (x, y, w = 0, z = 0) => `left:${((x + YL_X) / YL_W * 100).toFixed(2)}%;top:${((y + YL_Y) / YL_H * 100).toFixed(2)}%;${w ? `width:${(w / YL_W * 100).toFixed(2)}%;` : ''}z-index:${z || Math.round(y)}`;
const ylBox = (x, y, w, h) => `left:${((x + YL_X) / YL_W * 100).toFixed(2)}%;top:${((y + YL_Y) / YL_H * 100).toFixed(2)}%;width:${(w / YL_W * 100).toFixed(2)}%;height:${(h / YL_H * 100).toFixed(2)}%`;
const ylScale = (W, H) => Math.max(W <= 560 || H <= 500 ? .6 : W < 800 ? .74 : .86, W / YL_W, H / YL_H);
let ylX = null, ylUpQ = [], ylT = 0;
function ylUp(x, y, src, n) { ylUpQ.push([x, y, src, n]); }
function ylFly(map, at) { for (const [x, y, src, n] of ylUpQ.splice(0)) if (map?.style) { const e = document.createElement('div'); if (!e.style) continue; e.className = 'gfl-up'; e.style.cssText = at(x, y); e.innerHTML = `<img src="${src}" alt=""><b>${n}</b>`; map.append(e); setTimeout(() => e.remove(), 1300); } }
const ylSign = (x, y, pic, n, act, name, cls = '') => `<button class="gfl-sign" style="${ylAt(x, y, 0, 2000)}" onclick="event.stopPropagation();${act}" aria-label="${name}">${denPlain}<i class="gfl-bub ${cls}">${pic}${n ? `<em>${n}</em>` : ''}</i></button>`;
function showYard() {
  const v = ydState(); if (ydView === 'shop') return ydShopView(v); if (ydView) { ydLifeStart(); return ydVisitView(v, +ydView[1]); } if (ydIn) { ydLifeStart(); return ydHomeView(v); }
  const D = Yard.done(v), all = D === Yard.builds.length, b = Yard.build(v.p), full = !all && Yard.full(v, v.p), bk = Yard.basket(v), m = $('#main'), W = document.body.clientWidth || 1376, H = m.clientHeight || 925, u = ylScale(W, H), view = document.querySelector('.yl-view'); if (view) ylX = [view.scrollLeft, view.scrollTop];
  const pic = id => `<img src="${artPath('yard-b-' + id)}" alt="">`, k = all ? 100 : Math.round(Yard.share(v, b.id) * 100);
  const built = Yard.builds.filter(x => Yard.open(v, x.id)).map(x => { const [px, py, w] = YD_BUILD[x.id]; return `<button class="gfl-o" style="${ylAt(px, py, w, x.id === 'arch' ? 1048 : 0)}" onclick="ydPick('${x.id}')" aria-label="${x.name}">${denPlain}${pic(x.id)}</button>`; }).join('');
  const site = all ? '' : (([px, py, w]) => `<button class="gfl-o yl-site" style="${ylAt(px, py, w)}" onclick="ylBuild()" aria-label="${b.name}">${denPlain}<img class="gh" src="${artPath('yard-b-' + b.id)}" alt=""><img class="up" style="clip-path:inset(${100 - k}% 0 0 0)" src="${artPath('yard-b-' + b.id)}" alt=""><b class="gfl-t"><span>${full ? 'Open it!' : k + '%'}</span><i class="gfl-ln" style="--p:${k}%"></i></b></button>`)(YD_BUILD[b.id]);
  const pier = YD_PIER.map(([x, y], i) => v.o[i] ? `<span class="gfl-o" style="${ylAt(x, y, Yard.furn[v.o[i]].w * 5.12)}"><img src="${artPath('yard-f-' + v.o[i])}" alt=""></span>` : '').join('');
  const doors = YD_HOUSE.map((h, i) => { const q = Yard.askOf(v, i), id = v.r[i], ask = q && !q[3], gift = !Yard.visited(v, i), [g, n] = Yard.present(v, i), sx = h[8], sy = h[9];
    return `<button class="yl-tap" style="${ylBox(h[2], h[3], h[4], h[5])}" onclick="ydDoor(${i})" aria-label="${Yard.houses[i].name}">${denPlain}</button>${id ? `<button class="gfl-o yl-who" style="${ylAt(h[6], h[7], 86)}" onclick="ydDoor(${i})" aria-label="${ydName(id)}">${denPlain}<img src="${ydFig(id)}" alt=""></button>` : ''}
    <button class="yl-rb" style="${ylAt(h[0], h[1], 0, 1900)}" onclick="ydDoor(${i})">${denPlain}<b>${ydName(id)} <small>${ydTag(id)}</small></b></button>${gift ? ylSign(sx - (ask ? 34 : 0), sy, `<img src="${gdGood(g)}" alt="">`, n, `ylTake(${i})`, 'A little present') : ''}${ask ? ylSign(sx + (gift ? 34 : 0), sy, `<img src="${gdGood(q[1])}" alt="">`, q[2], `ydDoor(${i})`, `${ydName(id)} asks`, Yard.canAsk(S, v, i) ? 'eat' : 'eat no') : ''}`; }).join('');
  const isle = typeof Museum === 'undefined' ? '' : `<button class="yl-tap yl-isle" style="${ylBox(YL_ISLE[0], YL_ISLE[1], YL_ISLE[2], YL_ISLE[2] * 1.18)}" onclick="museumOpen('yard')" aria-label="Museum">${denPlain}<img src="${artPath('mz-isle')}" alt="" draggable="false"></button><button class="yl-rb go" style="${ylAt(YL_ISLE[0] + YL_ISLE[2] / 2, YL_ISLE[1] + YL_ISLE[2] * .8, 0, 1900)}" onclick="museumOpen('yard')">${denPlain}<b>Museum</b></button>`;
  m.innerHTML = `<section class="gfl-room yl-room" style="--u:${u.toFixed(4)}px;--land:url('${artPath('yard-land')}')"><div class="gfl-view yl-view" style="height:${H + 44}px"><div class="gfl-map yl-map" style="width:${Math.round(u * YL_W)}px;height:${Math.round(u * YL_H)}px">${isle}${built}${site}${pier}${doors}
    <button class="yl-tap" style="${ylBox(338, 92, 348, 353)}" onclick="ydEnter()" aria-label="My house">${denPlain}</button><button class="yl-rb go" style="${ylAt(512, 474, 0, 1900)}" onclick="ydEnter()">${denPlain}<b>My house</b></button><span class="gfl-o yl-me" style="${ylAt(512, 1006, 118, 1100)}"><img src="${typeof pcHeroFig === 'function' ? pcHeroFig() : ''}" alt=""></span></div></div>
   <div class="gfl-top"><button data-back aria-label="Back" onclick="ylX=null;go(ydFrom==='yard'?'home':ydFrom)">‹</button></div>
   <div class="gfl-foot"><div class="gfl-low"></div><div class="gfl-bar"><button onclick="ylBuild()">${denPlain}<img src="${artPath('yard-b-' + (all ? 'pavilion' : b.id))}" alt=""><span>Build</span></button><button onclick="walkOpen()">${denPlain}<img src="${artPath('garden-sunpetal')}" alt=""><span>Walk</span></button><button onclick="ylBasket()">${denPlain}<img src="${artPath('yard-f-basket')}" alt=""><span>Basket</span></button><button onclick="ydRules()" data-pic="book">${denPlain}<span>Rules</span></button></div></div></section>`;
  const q = document.querySelector('.yl-view'); if (q) { if (!ylX) ylX = [(512 + YL_X) * u - W / 2, Math.max(0, Math.min((YL_Y + 1060) * u - H * .8, u * YL_H - H))]; q.scrollLeft = ylX[0]; q.scrollTop = ylX[1]; } ylFly(document.querySelector('.yl-map'), (x, y) => ylAt(x, y, 0, 2500));
}
function ylTake(k) { const [g] = Yard.present(ydState(), k), r = Yard.visit(S, k); if (!r) return; if (typeof trailTick === 'function') trailTick('yard'); const h = YD_HOUSE[k]; ylUp(h[8], h[9] - 40, gdGood(g), '+' + r.n); save(); wowSfx?.('star'); showYard(); }
function ylBasket() { if (Yard.basket(ydState())) return ydBasket(); const D = Yard.done(ydState()); popup(`<div class="gd-pop gfl-pop"><h2>Evening basket</h2><img class="gfl-big" src="${artPath('yard-f-basket')}" alt=""><p>${D ? `Taken today. The next one comes in ${sureTime((Yard.day() + 1) * 864e5 - Date.now())}.` : 'It comes every day once the first thing is built.'}</p></div>`); }
// what is being built: what goes in, how much is there, and the six things
function ylBuild() {
  const v = ydState(), all = Yard.done(v) === Yard.builds.length, b = Yard.build(v.p), full = !all && Yard.full(v, v.p), k = all ? 100 : Math.round(Yard.share(v, b.id) * 100);
  popup(`<div class="gd-pop gfl-pop yl-pop"><h2>${all ? 'Everything is built' : b.name}</h2><div class="yl-big"><img class="gh" src="${artPath('yard-b-' + (all ? 'pavilion' : b.id))}" alt=""><img style="clip-path:inset(${100 - k}% 0 0 0)" src="${artPath('yard-b-' + (all ? 'pavilion' : b.id))}" alt=""></div>${all ? '<p>Built together by five houses.</p>' : full ? `<button class="gd-big" onclick="$('#modal').close();ydFinish()">${denPlain}Open it!</button>`
    : `${Object.entries(b.need).map(([g, n]) => { const can = Yard.canBring(S, v, g), miss = Yard.miss(v, b.id, g); return `<div class="gfl-or"><span class="gfl-q ${miss ? 'no' : 'ok'}" role="button" onclick="ydSource('${g}','',${miss || n})"><img src="${gdGood(g)}" alt=""></span><span class="yl-n"><b>${Yard.sum(v, b.id, g)} / ${n}</b><small>${miss ? `you have ${fmt(Yard.stock(S, g))}` : 'all here'}</small></span>${miss ? can ? `<button class="gd-big" onclick="ylBring('${g}')">${denPlain}Bring ${can}</button>` : `<button class="gd-big" onclick="ydSource('${g}','',${miss})">${denPlain}Where?</button>` : ''}</div>`; }).join('')}<p>Neighbours bring ${Yard.carry} things a day.</p>`}
    <div class="gfl-tiles">${Yard.builds.map(x => `<button class="gfl-q ${Yard.open(v, x.id) ? 'ok' : x.id === v.p ? 'on' : 'lk'}" aria-label="${x.name}" onclick="ylPick('${x.id}')">${denPlain}<img src="${artPath('yard-b-' + x.id)}" alt=""></button>`).join('')}</div></div>`);
}
function ylBring(g) { ydBring(g); ylBuild(); }
function ylPick(id) { const v = ydState(); if (Yard.open(v, id)) return ydPick(id); ydPick(id); ylBuild(); }
// where a material comes from (user: "where do I get these materials?"): every material on a card can be tapped
function ydWhence(g) {
  const G = Garden, v = G.state(S), lv = G.level(S).lv, out = [], name = G.goods[g].name, dur = m => m < 60 ? m + ' min' : +(m / 60).toFixed(1) + ' h', pl = a => a.k === 'sheep' ? 'sheep' : a.name.toLowerCase() + 's';
  const seed = G.seeds.find(x => x.give.feed?.[g] || x.give.crop?.[g]); if (seed) out.push(['beds', gdArt(seed.id), 'Plant it in a garden bed', `${seed.give.feed?.[g] || seed.give.crop[g]} from one bed, ready in ${dur(seed.min)}.` + (lv < seed.lv ? ` From Garden Lv. ${seed.lv} (you: ${lv}).` : ''), lv >= seed.lv]);
  const i = G.animals.findIndex(a => a.prod === g), a = G.animals[i]; if (a) { const mine = v.farm.filter(f => f.k === a.k).length, gap = i * G.perKind - v.farm.length, before = G.animals.slice(0, i).map(pl).join(' and ');
    out.push(['farm', gdArt(a.k), `Your ${pl(a)} give it`, mine ? `One every ${dur(a.min)} from each. You have ${mine}.` : gap > 0 ? `They come after the ${before}: ${gap} more to buy first.` : 'Buy the first one on the farm.', !!mine]); }
  if (g === 'honey') out.push(['hive', gdArt('hive'), 'Your bees make it', v.hives.length ? `A hive is full every ${dur(G.hiveMin)}. With a flower in a bed it gives two jars.` : `Put up a hive behind the beds, from Garden Lv. ${G.hives[0].lv} (you: ${lv}).`, !!v.hives.length]);
  for (const sh of G.shopsList) { const r = sh.recipes.find(x => x.out === g); if (r) out.push(['h-' + sh.id, gflPic(sh.id), `The ${sh.name} makes it`, `From ${Object.entries(r.need).map(([x, n]) => n + ' ' + G.goods[x].name.toLowerCase()).join(', ')}, in ${dur(r.min)}.` + (lv < (r.lv || 1) ? ` From Garden Lv. ${r.lv} (you: ${lv}).` : ''), !!v.shops[sh.id] && lv >= (r.lv || 1)]); }
  if (g === 'fish') out.push(['lake', artPath('cover-fishing'), 'From Moonwater Lake', `Every catch lies in your basket too. ${Lake.left(S)} casts left today.`, true]);
  if (G.goods[g].herb) out.push(['walk', artPath('yard-f-basket'), 'Pick it on the Walk', `It grows in ${Forage.where(g).map(p => PLACES.find(x => x.id === p)?.name || p).join(', ')}.`, true]);
  const k = typeof unlockOfCall === 'function' && unlockOfCall("yardOpen('garden')") ? -1 : Yard.houses.findIndex(h => h.goods.includes(g)); if (k >= 0) out.push(['', ydFig(ydState().r[k]), `${ydName(ydState().r[k])} at the ${Yard.houses[k].name}`, `Sometimes gives ${name.toLowerCase()} at the door, once a day.`, true]);
  return out;
}
function ydSource(g, back = '', n = back ? Yard.furn[back].need[g] : 0) {   // Go is only an offer: she may have it already, or stay here
  const have = Yard.stock(S, g);
  popup(`<div class="yd-pop yd-src"><img class="big" src="${gdGood(g)}" alt=""><h2>${Garden.goods[g].name}</h2><p class="${n && have >= n ? 'ok' : ''}">${n ? have >= n ? `You have ${fmt(have)}, enough for this (${n}).` : `You have ${fmt(have)}, you need ${n}.` : `You have ${fmt(have)}.`}</p><p>Where it comes from:</p>${ydWhence(g).map(([tab, pic, t, x, ok]) => `<div class="yd-srow"><img src="${pic}" alt=""><span><b>${t}</b><small>${x}</small></span>${tab ? `<button onclick="$('#modal').close();ydGarden('${tab}')">${denPlain}Go</button>` : ''}</div>`).join('')}${back ? `<button class="yd-link" onclick="ydMakeCard('${back}')">${denPlain}Back to ${Yard.furn[back].name}</button>` : ''}</div>`);
}
function ydGarden(tab = 'beds') { if (tab === 'lake') return lakeOpen(); if (tab === 'walk') return walkOpen(); gardenTab = tab; go('garden'); }
function ydRules() {
  howPop('Home', [[howPic('yard-b-table'), 'Build together', 'Bring goods from your Sky Garden. Neighbours help every day.'], [howPic('yard-f-shell'), 'Knock on the doors', 'A small present a day. Hearts bring gifts.'],
    [howPic('yard-f-armchair'), 'Make your home', 'Make or buy furniture and move it with a finger.'], [howPic('yard-f-stara'), 'Look into their homes', 'Tap anything you like there to have it too.'], [howPic('yard-f-basket'), 'Evening basket', 'Once a day, bigger with every thing you built.']], 'Nothing breaks or spoils while you are away.');
}
function ydBring(g) { const n = Yard.bring(S, g); if (!n) return; if (typeof trailTick === 'function') trailTick('yard'); save(); showYard(); }
function ydPick(id) { const v = ydState(); if (Yard.open(v, id)) { const p = v.b[id], b = Yard.build(id); return popup(`<div class="yd-pop"><img class="big" src="${artPath('yard-b-' + id)}" alt=""><h2>${b.name}</h2><p>Built together. Finished on ${new Date(p.at * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.</p></div>`); } if (Yard.pick(S, id)) { save(); showYard(); } }
function ydFinish() { const g = Yard.finish(S); if (!g) return; save(); showYard(); bagArtVars(); resultShow({ win: true, title: 'Built together!', kicker: Yard.build(g.id).name, stars: null, body: `<div class="yd-pop"><img class="big" src="${artPath('yard-b-' + g.id)}" alt=""></div><div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
function ydBasket() { const g = Yard.basketTake(S); if (!g) return; save(); showYard(); bagArtVars(); resultShow({ win: true, title: 'Evening basket', kicker: 'Home', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
// --- a neighbour's door
const YD_HELLO = ['Come in, the kettle is on!', 'What a lovely evening!', 'I kept something for you.', 'Your home looks better every day.', 'So good to have you next door!'];
function ydHouse(k) { event?.stopPropagation?.(); ydDoor(k); }
function ydDoor(k) {
  event?.stopPropagation?.(); const v = ydState(), H = Yard.houses[k], id = v.r[k], q = Yard.askOf(v, k), [g, n] = Yard.present(v, k), st = Yard.heartStep(v, k), to = Yard.hearts[Math.min(st, 3)], ready = Yard.heartReady(v, k), nx = v.hg[k], gift = nx >= 4 ? '' : nx ? Object.entries(Yard.heartGift[nx]).map(([a, x]) => a === 'items' ? Object.entries(x).map(([k, c]) => WonderGear.bagItemById[k].name + (c > 1 ? ' ×' + c : '')).join(' + ') : fmt(x) + ' ' + ({ gold: 'gold', pearls: 'Moon Pearls', prisms: 'prisms' })[a]).join(' + ') : Yard.furn[H.gift].name;
  popup(`<div class="yd-pop"><div class="yd-who"><img src="${ydFig(id)}" alt=""><div><h2>${ydName(id)} <small>${/^hero/.test(id) ? 'Your hero' : 'AI'}</small></h2><p>${H.name}</p><p class="yd-say">“${YD_HELLO[Yard.hash(v.d + H.id) % YD_HELLO.length]}”</p></div></div>
    <div class="yd-line"><img src="${gdGood(g)}" alt=""><span><b>A little present</b><small>${Garden.goods[g].name} ×${n}</small></span>${Yard.visited(v, k) ? '<u>Taken today</u>' : `<button class="den-gold" onclick="ydVisit(${k})">${denPlain}Take</button>`}</div>
    ${q ? `<div class="yd-line"><img src="${gdGood(q[1])}" alt=""><span><b>${q[3] ? 'Thank you!' : 'Could you spare this?'}</b><small>${Garden.goods[q[1]].name} ${q[3] ? '×' + q[2] : Yard.stock(S, q[1]) + ' / ' + q[2]} · ${fmt(Yard.askPay(q))} gold</small></span>${q[3] ? '<u>Given</u>' : `<button class="den-gold" ${Yard.canAsk(S, v, k) ? '' : 'disabled'} onclick="ydGive(${k})">${denPlain}Give</button>`}</div>` : ''}
    <div class="yd-line"><img src="${nx ? artPath('yard-f-basket') : artPath('yard-f-' + H.gift)}" alt=""><span><b>♥ ${v.h[k]}${nx < 4 ? ' / ' + (ready ? Yard.hearts[nx] : to) : ''}</b><small>${gift || 'Best neighbours!'}</small></span>${ready ? `<button class="den-gold" onclick="ydHeart(${k})">${denPlain}Open</button>` : ''}</div>
    <div class="den-actions"><button class="den-gold" onclick="ydVisitHome(${k})">${denPlain}Come in</button></div>
    <button class="yd-link" onclick="ydInvite(${k})">${denPlain}Invite someone else</button></div>`);
}
function ydVisit(k) { const r = Yard.visit(S, k); if (!r) return; if (typeof trailTick === 'function') trailTick('yard'); save(); showYard(); ydDoor(k); toast(`+${r.n} ${Garden.goods[r.g].name}` + (r.seed ? ` · and your ${Garden.seed(r.seed)?.name || 'bed'} is watered` : '')); }
function ydGive(k) { const g = Yard.askGive(S, k); if (!g) return; save(); showYard(); ydDoor(k); toast(`+${fmt(g.gold)} gold · ♥ +2`); }
function ydHeart(k) { const g = Yard.heartTake(S, k); if (!g) return; save(); $('#modal').close(); showYard(); bagArtVars(); resultShow({ win: true, title: 'Good neighbours!', kicker: Yard.houses[k].name, stars: null, body: g.furn ? `<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + g.furn)}" alt=""><p>${Yard.furn[g.furn].name}, for your home or the pier.</p></div>` : `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
function ydInvite(k) { const v = ydState(); popup(`<div class="yd-pop"><h2>${Yard.houses[k].name}</h2><p>Who shall live here? The hearts stay with the house.</p><div class="yd-folk">${ydFolk().map(id => { const j = v.r.indexOf(id); return `<button class="${j === k ? 'on' : ''}" ${j === k ? 'disabled' : ''} onclick="ydMove(${k},'${id}')">${denPlain}${pcFace(ydWho(id))}<b>${ydName(id)}</b><small>${j === k ? 'lives here' : j >= 0 ? 'swap houses' : ydTag(id)}</small></button>`; }).join('')}</div></div>`); }
function ydMove(k, id) { if (!Yard.move(S, k, id, ydFolk())) return; save(); showYard(); ydDoor(k); }
function ydSpot(e) { const r = $('#ydMap').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 1536]; }
function ydWalk() { if (ydIn && !ydView) { ydSel = -1; if (ydRest) ydGetUp(); ydMark(); } }   // a tap on the floor only lets go: she gets up, nothing is chosen any more
// --- inside
function ydEnter() { ydGuestOn = 0; ydGuestGone = false; ydGuestBye = false; ydGetUp(); ydPetOut(); ydIn = true; ydView = ''; ydSel = -1; showYard(); }
function ydLeave() { ydGuestOn = 0; ydGetUp(); ydPetOut(); ydIn = false; showYard(); }
function ydSize(f, y) { return Yard.furn[f].wall ? Yard.furn[f].w : Yard.furn[f].w * (.74 + .5 * (y - 500) / 360); }
function ydItem(f, i) { const F = Yard.furn[f[0]]; return `<div class="yd-f ${F.wall ? 'wall' : ''} ${i === ydSel ? 'on' : ''}" data-i="${i}" style="left:${f[1] / 10}%;top:${f[2] / 10}%;width:${ydSize(f[0], f[2]).toFixed(2)}%;z-index:${F.wall ? 1 : F.rug ? 2 : f[2]}" onpointerdown="ydGrab(event,${i})" onclick="event.stopPropagation()"><img ${f[3] ? 'class="fl"' : ''} src="${artPath('yard-f-' + f[0])}" alt="${F.name}" draggable="false">${f === ydRest ? ydRestArt(f) : ''}${f === ydNest ? ydNestArt(f) : ''}</div>`; }
// --- sitting, lying, playing: a tap on a sofa, a bed or the piano; she walks there and takes the place. The picture lives inside the piece, so it moves, turns and grows with it.
// Reina: yard-r-<pose>, her green home dress; the painted classes: yard-r-<art>-<pose>, each in clothes of its own.
let ydRest = null, ydTuneT = 0, ydTuneN = 0;
function ydRestHero() { return typeof heroPainted === 'function' && heroPainted()?.art || ''; }
function ydCanRest(id) { const a = ydRestHero(); return !!Yard.seats[id] && (!a || !!Yard.restAsp[a]); }
function ydRestArt(f) {
  const [p, x, y] = Yard.seats[f[0]], fl = f[3], X = fl ? 100 - x : x, h = ydRestHero(), w = Yard.seatW(f[0], h);
  return `<img class="yd-rest ${p}${fl ? ' fl' : ''}" style="left:${X}%;bottom:${100 - y}%;width:${w.toFixed(1)}%" src="${artPath('yard-r-' + (h ? h + '-' : '') + p)}" alt="" draggable="false">${p === 'sit' ? '' : `<span class="yd-air ${p}" style="left:${p === 'lie' ? X + (fl ? 1 : -1) * w * .3 : X}%;bottom:${100 - y + (p === 'lie' ? 24 : 72)}%" aria-hidden="true">${p === 'lie' ? '<i>z</i><i>z</i><i>Z</i>' : '<i>♪</i><i>♫</i><i>♪</i>'}</span>`}`;
}
function ydFront(f) { return [Math.round(Math.max(-1280, Math.min(2300, f[1] * 1.024))), Math.round(Math.max(790, Math.min(1310, f[2] * 1.536 + 26)))]; }
function ydSeatGo(f) {
  if (!f || !ydCanRest(f[0]) || f === ydRest) return; ydGetUp();
  ydSend('in', [ydFront(f)], () => { if (screen !== 'yard' || !ydIn || ydView || !S.yard?.f.includes(f)) return; ydRest = f; ydW.in.in = 1; ydMoveEl('in'); document.querySelector(`#ydMap .yd-f[data-i="${S.yard.f.indexOf(f)}"]`)?.insertAdjacentHTML('beforeend', ydRestArt(f)); ydMark(); ydTune(); ydAside(); if (ydW.p && !ydNest) ydW.p.next = Date.now() + 1500; });
}
// --- one of her pets lives here: it strolls, plays at the toy chest, naps in the Pet basket, sits down beside her when she rests; a stroke = a hop and a heart. Beauty only.
let ydNest = null, ydPetNo = 0;   // the basket it lies in (the placed piece itself, never saved)
function ydPets() { return petOrder(ITEMS.filter(p => p.type === 'dragon' && S.owned.includes(p.id))); }
function ydPetId(v) { const l = S.owned.filter(id => item(id)?.type === 'dragon'); return l.includes(v.pt) ? v.pt : l.includes(S.dragon) ? S.dragon : l[0] || ''; }
function ydPetPic() { const p = item(ydPetId(S.yard)); return p ? petPicture(p) : ''; }
// in the basket: the pet, then the front of the basket once more over it
function ydNestArt(f) { const c = f[3] ? ' fl' : ''; return `<img class="yd-nest${c}" style="left:${f[3] ? 55 : 45}%" src="${ydPetPic()}" alt="" draggable="false"><img class="yd-rim${c}" src="${artPath('yard-f-basket')}" alt="" draggable="false">`; }
function ydPetOut() { const f = ydNest, w = ydW.p; ydNest = null; if (!w) return; if (f) { [w.x, w.y] = ydPetBeside(f); w.next = Date.now() + 5e3; } if (w.in) { w.in = 0; ydMoveEl('p'); } document.querySelectorAll?.('#ydMap .yd-nest,#ydMap .yd-rim').forEach(x => x.remove()); }
function ydPetGo(f, stay = 26e3) {   // to its basket and in
  const w = ydW.p; if (!w || !f || f === ydNest) return; ydPetOut();
  ydSend('p', [ydFront(f)], () => { if (screen !== 'yard' || !ydIn || ydView || !S.yard?.f.includes(f)) return; ydNest = f; w.in = 1; ydMoveEl('p'); w.next = Date.now() + stay; document.querySelector?.(`#ydMap .yd-f[data-i="${S.yard.f.indexOf(f)}"]`)?.insertAdjacentHTML('beforeend', ydNestArt(f)); });
}
function ydPetBeside(f) { const [x, y] = ydFront(f), a = x < 512 ? 190 : -190; return [Math.max(-1280, Math.min(2300, x + a)), Math.min(1300, y + 24)]; }
function ydPetLife(now, R) {
  const w = ydW.p, v = S.yard; if (!w || !document.querySelector?.('[data-w="p"]') || w.to || now < w.next) return;
  if (ydNest) return ydPetOut();
  if (ydRest) { const to = ydPetBeside(ydRest); if (Math.hypot(to[0] - w.x, to[1] - w.y) > 60) return ydSend('p', [to], () => { w.left = to[0] > ydFront(ydRest || v.f[0] || ['', 500, 700])[0] ? 1 : 0; ydMoveEl('p'); w.next = Date.now() + 15e3; }); w.next = now + 15e3; return; }
  const k = Math.random(), nest = v.f.find(f => f[0] === 'basket'), toys = v.f.find(f => f[0] === 'toys'); if (nest && k < .34) return ydPetGo(nest);
  if (toys && k < .6) return ydSend('p', [[Math.max(-1280, Math.min(2300, ydFront(toys)[0] + (toys[1] < 500 ? 130 : -130))), ydFront(toys)[1]]], () => { ydPetHop(4); w.next = Date.now() + R(9e3, 14e3); });
  ydPetHop(2); w.next = now + R(9e3, 18e3);
}
function ydPetHop(n) { const el = document.querySelector?.('[data-w="p"]>img'); if (!el || typeof motionAllowed === 'function' && !motionAllowed()) return; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = `yd-hop .46s ease-in-out ${n}`; setTimeout(() => { el.style.animation = ''; }, 460 * n + 60); }
function ydPetTap(e) {
  e?.stopPropagation?.(); const w = ydW.p; if (!w) return; if (!w.to) w.next = Date.now() + 6e3; ydPetHop(2); if (typeof WowAudio !== 'undefined') WowAudio.sfx('star');
  const el = document.querySelector('[data-w="p"]'); el?.insertAdjacentHTML?.('beforeend', `<i class="yd-love" style="left:${38 + ydPetNo++ % 3 * 14}%">♥</i>`); setTimeout(() => el?.querySelector?.('.yd-love')?.remove(), 1500);
}
function ydPetPick(id) { if (!S.owned.includes(id)) return; ydState().pt = id; ydPetOut(); save(); showYard(); ydPetTap(); }
// nobody stands in front of her while she rests: the guest steps to the free side
function ydFree(x) { const c = ydRest ? ydRest[1] * 1.024 : 0; return !ydRest || Math.abs(x - c) > 260 ? x : c < 512 ? Math.round(700 + (x % 9) * 14) : Math.round(210 + (x % 9) * 14); }
// a free place for the guest: beside her and the pet, not on top of them
function ydClear(R) { const at = k => { const w = ydW[k]; return !w || w.in ? -999 : (w.path.at(-1) || w.to || [w.x])[0]; }, me = at('in'), pet = at('p'); let x = 500; for (let i = 0; i < 14; i++) { x = ydFree(Math.round(R(190, 830))); if (Math.abs(x - me) > 210 && Math.abs(x - pet) > 150) break; } return x; }
function ydAside() { const g = ydW.g; if (!g || ydGuestBye || !document.querySelector?.('[data-w="g"]')) return; const to = g.path.at(-1) || g.to || [g.x, g.y], x = ydFree(to[0]); if (x !== to[0]) ydSend('g', [[x, 1100]], () => { g.next = Date.now() + 12e3; }); }
function ydGetUp() {
  const f = ydRest, w = ydW.in; ydRest = null; ydTuneStop(); if (!w) return; if (f) [w.x, w.y] = ydFront(f); if (w.in) { w.in = 0; ydMoveEl('in'); } document.querySelectorAll?.('#ydMap .yd-rest,#ydMap .yd-air').forEach(x => x.remove());
}
// her piano piece (our own little waltz): eight bars of six eighths, the left hand breaks the chord; plays with the sound effects' volume, the music waits meanwhile
const YD_TUNE = { left: [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59], [48, 55, 64], [40, 47, 55], [41, 48, 57], [43, 50, 59]], right: [76, 0, 0, 79, 0, 76, 72, 0, 0, 76, 0, 74, 69, 0, 0, 72, 0, 77, 74, 0, 0, 0, 67, 71, 76, 0, 0, 79, 0, 81, 79, 0, 0, 76, 0, 74, 77, 0, 76, 74, 0, 72, 74, 0, 0, 72, 0, 0] };
function ydTune() {
  if (!ydRest || Yard.seats[ydRest[0]]?.[0] !== 'play' || ydTuneT) return; ydTuneN = 0;
  ydTuneT = setInterval(() => {
    if (screen !== 'yard' || !ydIn || ydView || !ydRest) return ydTuneStop(); const n = ydTuneN++ % 48, l = YD_TUNE.left[Math.floor(n / 6)], k = n % 6; if (typeof WowAudio === 'undefined') return;
    if (YD_TUNE.right[n]) WowAudio.piano(YD_TUNE.right[n], .13); if (k === 0) WowAudio.piano(l[0], .1); else if (k === 2 || k === 5) WowAudio.piano(l[1], .055); else if (k === 3) WowAudio.piano(l[2], .055);
  }, 290);
}
function ydTuneStop() { if (!ydTuneT) return; clearInterval(ydTuneT); ydTuneT = 0; if (typeof WowAudio !== 'undefined') WowAudio.apply(); }
function ydHomeView(v) {
  if (ydNest && !v.f.includes(ydNest)) ydPetOut(); ydWalker('p', 770, 1150);
  if (ydRest && (!v.f.includes(ydRest) || !ydCanRest(ydRest[0]))) ydGetUp();
  ydWalker('in', 610, 1120); ydWalker('g', 380, 1100); for (const [w, x, y] of [[ydW.in, 610, 1120], [ydW.g, 380, 1100]]) if (w.y > 1310 || w.path.at(-1)?.[1] > 1310) { clearTimeout(w.tm); Object.assign(w, { x, y, to: null, path: [] }); }   // back from a visit, where the floor is longer
  if (Yard.guestDue(v) && !ydGuestOn && !ydGuestGone) ydGuestCome();
  const g = ydGuestOn ? Yard.guest(v) : -1;
  plcRoom({ key: 'my', art: ydRoomArt(Yard.roomOf(v)), cls: 'in', wide: YD_WIDE, back: 'ydLeave()', tap: 'ydWalk(event)', see: [512, 1130], low: '<div class="plc-tools" id="ydTools"></div>',
    map: `${v.f.map(ydItem).join('')}${g >= 0 ? `<button class="yd-guest${Yard.guestDue(v) ? '' : ' met'}" data-w="g" style="${ydPct(...ydNow(ydW.g))};z-index:${ydZ(ydNow(ydW.g)[1])}" onclick="event.stopPropagation();ydGreet()">${denPlain}<i class="hit"></i><img src="${ydFig(v.r[g])}" alt=""><span class="yl-rb"><b>${ydName(v.r[g])} <small>${ydTag(v.r[g])}</small></b></span></button>` : ''}
      ${ydPetId(v) ? ydWalkFig('p', ydPetPic(), 'pet', '<b class="hit" onclick="ydPetTap(event)"></b>') : ''}${ydWalkFig('in', pcHeroFig(), 'me')}`,
    bar: plcBtn("ydList('place')", `<img src="${artPath('yard-f-armchair')}" alt="">`, 'Place') + plcBtn("ydList('make')", 'hammer', 'Make') + plcBtn("ydList('pet')", 'paw', 'Pet') + plcBtn("ydList('pier')", `<img src="${artPath('yard-f-bench')}" alt="">`, 'Pier') + plcBtn('ydShop()', 'purse', 'Shop') + plcBtn('ydRules()', 'book', 'Rules') });
  ydMark(); ydResume(); ydTune();
}
// what she has, can make, whose pet lives here, what stands on the pier: one small window each, enamel squares
function ydList(tab) {
  const v = ydState(), sp = Object.keys(Yard.furn).filter(id => Yard.spare(v, id) > 0), ids = Object.keys(Yard.furn).filter(id => !Yard.furn[id].set && (!Yard.furn[id].pair || v.own[id]));
  const q = (id, act, n, cls = 'ok', src = artPath('yard-f-' + id), name = Yard.furn[id]?.name) => `<button class="gfl-q ${cls}" aria-label="${esc(name)}" onclick="${act}">${denPlain}<img src="${src}" alt="">${n ? `<b>${n}</b>` : ''}</button>`, put = id => `$('#modal').close();ydPut('${id}')`;
  const body = tab === 'make' ? `<div class="gfl-tiles">${ids.map(id => q(id, `ydMakeCard('${id}')`, v.own[id] || '', v.own[id] ? 'ok' : 'un')).join('')}</div><p>Tap one to see what it needs.</p>`
    : tab === 'pet' ? ydPets().length ? `<div class="gfl-tiles">${ydPets().map(p => q('', `ydPetPick('${p.id}');$('#modal').close()`, '', p.id === ydPetId(v) ? 'ok on' : 'un', petPicture(p), p.name)).join('')}</div><p>${v.f.some(x => x[0] === 'basket') ? 'Tap the basket at home: your pet goes to nap.' : v.own.basket ? 'Place the Pet basket, your pet will nap there.' : 'Make a Pet basket, your pet will nap there.'}</p>` : '<p>Your first pet will live here.</p>'
    : tab === 'pier' ? [0, 1].map(i => `<h3>${i ? 'Right side' : 'Left side'}</h3>${v.o[i] ? `<div class="gfl-or">${q(v.o[i], `ydOut(${i},'')`)}<span class="yl-n"><b>${Yard.furn[v.o[i]].name}</b></span><button class="gd-big" onclick="ydOut(${i},'')">${denPlain}Take in</button></div>` : sp.some(id => Yard.furn[id].out) ? `<div class="gfl-tiles">${sp.filter(id => Yard.furn[id].out).map(id => q(id, `ydOut(${i},'${id}')`, Yard.spare(v, id))).join('')}</div>` : '<p>A plant, a bench or a bird bath fits here.</p>'}`).join('')
    : sp.length ? `<div class="gfl-tiles">${sp.map(id => q(id, put(id), Yard.spare(v, id))).join('')}</div><p>Tap one, then move it with your finger.</p>` : `<p>Everything is in its place.</p><button class="gd-big" onclick="$('#modal').close();ydShop()">${denPlain}To the shop</button>`;
  popup(`<div class="gd-pop gfl-pop yl-pop"><h2>${{ place: 'Your furniture', make: 'Make it yourself', pet: 'Who lives here?', pier: 'On the pier' }[tab]}</h2>${body}</div>`);
}
// the chosen piece: what can be done with it stands right above the bar
function ydMark() {
  if (!ydIn) return; const f = S.yard.f[ydSel], t = $('#ydTools'); document.querySelectorAll?.('#ydMap .yd-f').forEach(x => x.classList.toggle('on', +x.dataset.i === ydSel)); if (!t) return; const b = (act, n) => `<button class="kit-tag" onclick="${act}">${denPlain}<b>${n}</b></button>`;
  t.innerHTML = f ? `${ydCanRest(f[0]) ? f === ydRest ? b('ydGetUp();ydMark()', 'Get up') : b('ydSeatGo(S.yard.f[ydSel])', { sit: 'Sit down', lie: 'Lie down', play: 'Play' }[Yard.seats[f[0]][0]]) : ''}${b('ydFlip()', 'Turn')}${b('ydAway()', 'Put away')}` : '';
}
function ydPut(id) {   // where she is looking now
  const w = Yard.furn[id].wall, q = document.querySelector?.('.plc-view[data-k=my]'), u = q?.clientWidth ? q.firstElementChild.offsetWidth / YD_WIDE : 0, mid = u ? ((q.scrollLeft + q.clientWidth / 2) / u - YD_WIDEX) / 1.024 : 500;
  if (!Yard.place(S, id, mid + (Math.random() - .5) * (w ? 60 : 300) - (w && Math.abs(mid - 500) < 120 ? 225 : 0), w ? id.startsWith('paper') ? 410 : 370 : 600 + Math.random() * 200)) return toast(`Room for ${Yard.placeMax} things. Put one away first.`); ydSel = S.yard.f.length - 1; save(); showYard();
}
function ydFlip() { Yard.flip(S, ydSel); save(); showYard(); }
function ydAway() { Yard.away(S, ydSel); ydSel = -1; save(); showYard(); }
function ydOut(i, id) { if (Yard.outside(S, i, id)) { save(); showYard(); ydList('pier'); } }
// the piece really under the finger: a tall lamp's empty corner must not take the tap meant for the chair behind it
function ydUnder(e, i) { return ydUnderEl(e, null, i); }
function ydUnderEl(e, all, i = -1) {
  try {
    const c = ydUnder.c ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), x = c.getContext('2d', { willReadFrequently: true });
    for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
      const im = el.classList?.contains('yd-f') && el.querySelector('img'); if (!im) continue; const r = im.getBoundingClientRect(); let u = (e.clientX - r.left) / r.width; const v = (e.clientY - r.top) / r.height; if (im.classList.contains('fl')) u = 1 - u;
      x.clearRect(0, 0, 1, 1); x.drawImage(im, -u * im.naturalWidth, -v * im.naturalHeight); if (x.getImageData(0, 0, 1, 1).data[3] > 30) return all ? all.indexOf(el) : +el.dataset.i;
    }
  } catch { } return i;
}
function ydGrab(e, i) {
  e.preventDefault(); e.stopPropagation(); if (ydDrag) return; i = ydUnder(e, i); const el = $(`#ydMap .yd-f[data-i="${i}"]`), f = S.yard.f[i], [x, y] = ydSpot(e), d = ydDrag = { id: e.pointerId, dx: f[1] - x / 1.024, dy: f[2] - y / 1.536, x0: e.clientX, y0: e.clientY, moved: false }; ydSel = i; ydMark();
  const mv = q => { if (q.pointerId !== d.id) return; if (!d.moved && Math.hypot(q.clientX - d.x0, q.clientY - d.y0) < 7) return; const V = document.querySelector('.plc-view'); if (V) { const e = 46; V.scrollLeft += q.clientX < e ? -16 : q.clientX > innerWidth - e ? 16 : 0; } const [a, b] = ydSpot(q); d.moved = true; Yard.shift(S, i, a / 1.024 + d.dx, b / 1.536 + d.dy); el.style.left = f[1] / 10 + '%'; el.style.top = f[2] / 10 + '%'; el.style.width = ydSize(f[0], f[2]) + '%'; if (!Yard.furn[f[0]].wall && !Yard.furn[f[0]].rug) el.style.zIndex = f[2]; };
  const up = q => { if (q.pointerId !== d.id) return; ydDrag = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (d.moved) save(); else if (q.type === 'pointerup') f[0] === 'basket' ? f === ydNest ? (ydPetOut(), ydPetTap()) : ydPetGo(f) : ydSeatGo(f); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function ydMakeCard(id) {
  if (Yard.furn[id].pay) return ydBuyCard(id); const v = ydState(), F = Yard.furn[id], why = Yard.makeWhy(S, v, id);
  popup(`<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + id)}" alt=""><h2>${F.name}</h2>${F.house !== undefined || F.trip || F.mus || F.pair ? `<p>${why}</p>` : `<div class="yd-cost">${Object.entries(F.need).map(([g, n]) => `<button class="yd-mat${Yard.stock(S, g) >= n ? '' : ' no'}" onclick="ydSource('${g}','${id}')" aria-label="Where to get ${Garden.goods[g].name}">${denPlain}<img src="${gdGood(g)}" alt=""><b>${Yard.stock(S, g)}/${n}</b><small>${Garden.goods[g].name}</small></button>`).join('')}<span class="${S.gold >= F.gold ? '' : 'no'}">${uiIcon('gold')}<b>${fmt(F.gold)}</b><small>Gold</small></span></div>
    <div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="ydMake('${id}')">${denPlain}Make</button></div>${why ? `<p class="yd-why">${why}</p>${Object.keys(F.need).some(g => Yard.stock(S, g) < F.need[g]) ? '<p>Tap a material to see where it comes from.</p>' : ''}` : ''}`}</div>`);
}
function ydMake(id) { if (!Yard.make(S, id)) return; $('#modal').close(); ydPut(id); }
// The guest (user: "why is Pip always there when Reina is at home alone?"): one neighbour a day comes in at the door, is greeted, gives the present and goes home; not greeted = goes after
// a while and looks in again the next time. After that the home is hers.
let ydGuestOn = 0, ydGuestGone = false, ydGuestBye = false; const YD_ROOMDOOR = [925, 800];
function ydGuestCome() { ydGuestOn = Date.now() + 80e3; ydGuestBye = false; ydWalker('g', ...YD_ROOMDOOR); const w = ydW.g; clearTimeout(w.tm); Object.assign(w, { x: YD_ROOMDOOR[0], y: YD_ROOMDOOR[1], to: null, path: [], in: 0, left: 1 }); setTimeout(() => { if (ydGuestOn && !ydGuestBye && screen === 'yard' && ydIn && !ydView) ydSend('g', [[ydClear((a, b) => a + Math.random() * (b - a)), 1100]], () => { w.next = Date.now() + 9e3; }); }, 700); }
function ydGuestLeave() {
  if (!ydGuestOn || ydGuestBye) return; const w = ydW.g, off = () => { ydGuestOn = 0; ydGuestGone = true; ydGuestBye = false; document.querySelector?.('.yd-guest')?.remove?.(); };
  if (screen !== 'yard' || !ydIn || ydView || typeof motionAllowed === 'function' && !motionAllowed()) return off(); ydGuestBye = true; ydSend('g', [YD_ROOMDOOR.slice()], () => { w.in = 1; ydMoveEl('g'); setTimeout(off, 500); });
}
function ydGreet() { const g = Yard.greet(S); if (!g) return; save(); document.querySelector?.('.yd-guest')?.classList?.add('met'); if (typeof marksPass === 'function') marksPass(); toast(`“What a cosy home! See you tomorrow!” +${fmt(g.gold)} gold · ♥ +1`); setTimeout(ydGuestLeave, 2600); }

// --- the furniture shop, and a look into the neighbours' homes
let ydView = '', ydSet = '', ydShopFrom = '';
function ydRoomArt(id) { return artPath(id === 'home' ? 'yard-room' : 'yard-room-' + id); }
function ydCoin(pay) { return pay === 'prisms' ? uiIcon('prism') : pay === 'pearls' ? uiIcon('pearl') : uiIcon('gold'); }
function ydPrice(pay, n) { return `<span class="yd-price">${ydCoin(pay)}${fmt(n)}</span>`; }
function ydShop(set) { ydShopFrom = ydView; ydView = 'shop'; ydSet = set || ydSet || Yard.shopSets(S.yard || ydState())[0]; showYard(); }
function ydShopBack() { ydView = ydShopFrom; ydShopFrom = ''; if (!ydView) ydIn = true; showYard(); }
// The same page as every shop (2026-12-31, user sent the old Furniture page beside Maple's and the Raccoon's): seller, golden frame, enamel squares, the bar from shop to shop.
const YD_HUE = { gold: '#ffcf7d', pearls: '#8fbcff', prisms: '#cf9dff', eur: '#ff9ad5' };
function ydShopView(v) {
  const keep = document.querySelector('.shp-g')?.scrollTop || 0, tabs = document.querySelector('.shp-sets')?.scrollLeft || 0, bx = document.querySelector('.shp-bar>div')?.scrollLeft || 0, rooms = ydSet === 'rooms', X = Yard.sets[ydSet], eur = X?.pay === 'eur', miss = rooms ? [] : Yard.setMissing(v, ydSet), sale = rooms || Yard.onSale(ydSet), hol = !rooms && Yard.holiday(ydSet);
  const cell = (hue, pic, name, sub, price, fn, cls = '') => `<button class="shp-c ${cls}" style="--rarity:${hue}" aria-label="${name}" onclick="${fn}">${denPlain}<i class="shp-t">${pic}</i><strong>${name}</strong><small>${sub}</small><u>${price}</u></button>`, coin = (pay, n) => `${ydCoin(pay)}${fmt(n)}`, img = src => `<img src="${src}" alt="">`;
  const cells = rooms ? Object.entries(Yard.rooms).map(([id, m]) => { const own = Yard.hasRoom(v, id), on = Yard.roomOf(v) === id; return cell(YD_HUE[m.pay] || '#ffcf7d', `<img class="shp-room" src="${ydRoomArt(id)}" alt="">${on ? '<s></s>' : ''}`, m.name, '', on ? 'In use' : own ? 'Use' : m.pay === 'eur' ? 'Swan set' : coin(m.pay, m.cost), `ydRoomTap('${id}')`); })
    : eur ? Yard.packs.map(p => { const own = Yard.packOwn(v, p.id); return cell(YD_HUE.eur, `<span class="shp-four">${p.ids.map(id => img(artPath('yard-f-' + id))).join('')}</span>${own ? '<s></s>' : ''}`, p.name, '4 pieces', own ? 'Yours' : ydEur(p.eur), own ? `ydPackPiece('${p.ids[0]}')` : `ydPackAsk('${p.id}')`, own ? 'lock' : ''); })
    : Yard.setIds(ydSet).map(id => { const F = Yard.furn[id], n = v.own[id] || 0, low = Yard.money(S, F.pay) < F.cost && !(F.alt && Yard.money(S, 'prisms') >= F.alt); return cell(YD_HUE[F.pay], img(artPath('yard-f-' + id)) + (n > 1 ? `<b>${n}</b>` : '') + (n ? '<s></s>' : ''), F.name, F.alt ? `or ${coin('prisms', F.alt)}` : '', coin(F.pay, F.cost), `ydBuyCard('${id}')`, low ? 'poor' : ''); });
  const d = Yard.deal(), gift = Yard.dealGift(v, d.buy), left = Yard.packLeft(v).length;
  const line = rooms ? '<b>Rooms</b><small>New walls and floor</small>' : `<b>${X.name}</b><small>${eur ? (Yard.hasRoom(v, 'swan') ? 'The Swan Hall is yours' : 'All three: the Swan Hall is a gift') : `${12 - miss.length}/12${sale ? '' : ` · back on ${sureDay(Yard.holDay(ydSet))}`}`}</small>`;
  const act = rooms ? '' : eur ? (left === Yard.packs.length ? `<button class="shp-do" onclick="ydPackAsk('all')">${denPlain}<span class="w">All three</span> ${ydEur(Yard.packAll)}</button>` : '') : sale && miss.length > 1 ? `<button class="shp-do" onclick="ydSetBuy()">${denPlain}<span class="w">Whole set</span> −${Yard.setOff * 100}%</button>` : '';
  $('#main').innerHTML = `<section class="shp shp-yd" style="--shpbg:url('${artPath('shop-lodge')}');--shprm:url('${artPath('room-terrace')}')"><div class="shp-sc"></div>
    <div class="shp-w">${['gold', 'pearls', 'prisms'].map(p => `<span class="gml-w">${ydCoin(p)}<b>${STORE_SHORT(Yard.money(S, p))}</b></span>`).join('')}</div><button data-back aria-label="Back" onclick="ydShopBack()">‹</button>
    <h1>Beaver’s Lodge</h1><p class="shp-time">${hol && sale ? `${X.name} until <b>${sureDay(Season.ends(hol) - 1)}</b>` : `New gift in <b>${ydGiftClock()}</b>`}</p>
    <div class="shp-f kit-plate"><div class="shp-sets">${[...new Set([...Yard.shopSets(v), ...(rooms ? [] : [ydSet]), 'rooms'])].map(k => `<button class="${k === ydSet ? 'on' : ''}" aria-pressed="${k === ydSet}" aria-label="${k === 'rooms' ? 'Rooms' : Yard.sets[k].name}" style="--rarity:${k === 'rooms' ? '#9fd6a0' : YD_HUE[Yard.sets[k].pay]}" onclick="ydSet='${k}';showYard()">${denPlain}${img(k === 'rooms' ? ydRoomArt('rose') : artPath('yard-f-' + k + 'a'))}</button>`).join('')}</div>
    <div class="shp-row"><div class="shp-nm">${line}</div><i></i>${gift && !eur ? `<button class="shp-do shp-gift" aria-label="Buy the bed, the table is a gift" onclick="ydSet='${d.set}';showYard();ydBuyCard('${d.buy}')">${denPlain}${wico('gift')} Gift</button>` : ''}${act}</div>
    <div class="shp-g">${cells.join('')}</div></div>
    ${shopBar('furniture')}</section>`;
  const g = document.querySelector('.shp-g'), s = document.querySelector('.shp-sets'), on = s?.querySelector?.('.on'); if (g && ydShopLast === ydSet) g.scrollTop = keep; shopBarLook(bx);
  if (s && on) { s.scrollLeft = tabs; if (on.offsetLeft < tabs || on.offsetLeft + on.offsetWidth > tabs + s.clientWidth) s.scrollLeft = on.offsetLeft - s.clientWidth / 2 + on.offsetWidth / 2; } ydShopLast = ydSet;
}
function ydGiftClock(now = Date.now()) { const h = Math.ceil(((7 * (Math.floor((Yard.day(now) + 3) / 7) + 1) - 3) * 864e5 - now) / 36e5); return h > 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h`; }
let ydShopLast = '';
function ydBuyCard(id) {
  if (Yard.furn[id].pay === 'eur') return ydPackPiece(id); const gift = Yard.dealGift(ydState(), id);
  const v = ydState(), F = Yard.furn[id], why = Yard.buyWhy(S, v, id), n = v.own[id] || 0, why2 = F.alt ? Yard.buyWhy(S, v, id, 1, Date.now(), 'prisms') : '';
  popup(`<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + id)}" alt=""><h2>${F.name}</h2><p>${Yard.sets[F.set].name}${F.wall ? ' · for the wall' : F.rug ? ' · for the floor' : F.out ? ' · for home or the pier' : ''}${n ? ` · you have ${n}` : ''}</p>${ydCanRest(id) ? `<p>${{ sit: 'You can sit here.', lie: 'You can sleep here.', play: 'You can play it.' }[Yard.seats[id][0]]}</p>` : ''}
    ${gift ? `<p class="yd-gift"><img src="${artPath('yard-f-' + gift)}" alt=""><span>This week the <b>${Yard.furn[gift].name}</b> is a gift with it.</span></p>` : ''}<div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="ydBuy('${id}')">${denPlain}<span>Buy</span> ${ydPrice(F.pay, F.cost)}</button>${F.alt ? `<button class="den-gold" ${why2 ? 'disabled' : ''} onclick="ydBuy('${id}','prisms')">${denPlain}<span>Buy</span> ${ydPrice('prisms', F.alt)}</button>` : ''}</div>${why && (!F.alt || why2) ? `<p class="yd-why">${why}${F.alt && why2 !== why ? ' or ' + why2 : ''}</p>${(F.pay === 'prisms' || F.alt) && n < Yard.copies ? `<button class="yd-link" onclick="$('#modal').close();go('topup')">${denPlain}Get prisms</button>` : ''}` : ''}${Yard.spare(v, id) > 0 ? `<button class="yd-link" onclick="ydPlaceNow('${id}')">${denPlain}Place it at home</button>` : ''}</div>`);
}
function ydBuy(id, pay = '') { const g = Yard.buy(S, id, Date.now(), pay); if (!g) return; save(); showYard(); ydBuyCard(id); toast(Yard.furn[id].name + (g === true ? ' is yours!' : ' and ' + Yard.furn[g].name + ' are yours!')); }
function ydPlaceNow(id) { $('#modal').close(); ydView = ''; ydShopFrom = ''; ydIn = true; ydPut(id); }
function ydSetBuy() {
  const v = ydState(), X = Yard.sets[ydSet], l = Yard.setMissing(v, ydSet), ways = [X.pay, ...(X.alt ? ['prisms'] : [])], gap = ways.map(p => Yard.setPrice(v, ydSet, p) - Yard.money(S, p)), full = l.reduce((a, id) => a + Yard.costIn(Yard.furn[id], ''), 0);
  popup(`<div class="yd-pop"><h2>${X.name}</h2><p>${l.length} pieces at once, ${Yard.setOff * 100}% less.</p><div class="yd-mini">${l.map(id => `<img src="${artPath('yard-f-' + id)}" alt="${Yard.furn[id].name}">`).join('')}</div><p><s>${fmt(full)}</s></p><div class="den-actions">${ways.map((p, i) => `<button class="den-gold" ${gap[i] > 0 ? 'disabled' : ''} onclick="ydSetGo('${i ? p : ''}')">${denPlain}<span>Buy</span> ${ydPrice(p, Yard.setPrice(v, ydSet, p))}</button>`).join('')}</div>${gap.every(x => x > 0) ? `<p class="yd-why">${ways.map((p, i) => `${fmt(gap[i])} more ${({ gold: 'gold', pearls: 'Moon Pearls', prisms: 'prisms' })[p]}`).join(' or ')}</p>` : ''}</div>`);
}
function ydSetGo(pay = '') { const l = Yard.setBuy(S, ydSet, Date.now(), pay); if (!l) return; save(); $('#modal').close(); showYard(); resultShow({ win: true, title: 'New furniture!', kicker: Yard.sets[ydSet].name, stars: null, body: `<div class="yd-pop"><div class="yd-mini">${l.map(id => `<img src="${artPath('yard-f-' + id)}" alt="">`).join('')}</div></div>`, buttons: [['Lovely', 'gold', '']] }); }
function ydRoomTap(id) {
  const v = ydState(), m = Yard.rooms[id]; if (Yard.hasRoom(v, id)) { if (Yard.roomSet(S, id)) { save(); showYard(); toast(m.name + ': your home looks like this now.'); } return; }
  if (m.pay === 'eur') { ydSet = 'swan'; return showYard(); } const gap = m.cost - Yard.money(S, m.pay); popup(`<div class="yd-pop"><img class="room" src="${ydRoomArt(id)}" alt=""><h2>${m.name}</h2><p>New walls, window and floor. Your furniture stays where it is.</p><div class="den-actions"><button class="den-gold" ${gap > 0 ? 'disabled' : ''} onclick="ydRoomBuy('${id}')">${denPlain}<span>Buy</span> ${ydPrice(m.pay, m.cost)}</button></div>${gap > 0 ? `<p class="yd-why">${fmt(gap)} more ${({ gold: 'gold', pearls: 'Moon Pearls', prisms: 'prisms' })[m.pay]}</p>` : ''}</div>`);
}
// the deal of the week and the packs for money
const ydEur = n => '€' + n.toFixed(2);
function ydPackPiece(id) {
  const v = ydState(), F = Yard.furn[id], p = Yard.packOf(id), own = v.own[id];
  popup(`<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + id)}" alt=""><h2>${F.name}</h2><p>${p.name}${F.wall ? ' · for the wall' : F.rug ? ' · for the floor' : F.out ? ' · for home or the pier' : ''}</p>${ydCanRest(id) ? `<p>${{ sit: 'You can sit here.', lie: 'You can sleep here.', play: 'You can play it.' }[Yard.seats[id][0]]}</p>` : ''}
    <div class="den-actions">${own ? Yard.spare(v, id) > 0 ? `<button class="den-gold" onclick="ydPlaceNow('${id}')">${denPlain}Place it at home</button>` : '' : `<button class="den-gold" onclick="ydPackAsk('${p.id}')">${denPlain}<span>See the pack</span></button>`}</div></div>`);
}
function ydPackAsk(id) {
  const v = ydState(), eur = Yard.packEur(v, id); if (!eur) return; const all = id === 'all', ids = all ? Yard.packs.flatMap(p => p.ids) : Yard.packs.find(p => p.id === id).ids, room = all || Yard.packLeft(v).length === 1;
  popup(`<div class="yd-pop"><h2>${all ? 'Swan Palace' : Yard.packs.find(p => p.id === id).name}</h2><div class="yd-mini">${ids.map(x => `<img src="${artPath('yard-f-' + x)}" alt="${Yard.furn[x].name}">`).join('')}</div>${room ? `<p class="yd-gift"><img src="${ydRoomArt('swan')}" alt=""><span>The <b>Swan Hall</b> is a gift with it.</span></p>` : ''}<p>Yours for good, bought once. Beauty only, no power.</p>
    <p class="yd-eur">${all ? `<s>${ydEur(Yard.packs.reduce((a, p) => a + p.eur, 0))}</s> ` : ''}<b>${ydEur(eur)}</b></p><p class="yd-why">Payment is not connected yet.</p>${wowTestPay() ? `<div class="den-actions"><button class="den-gold" onclick="ydPackPay('${id}')">${denPlain}Test purchase</button></div>` : ''}</div>`);
}
function ydPackPay(id) {
  if (!wowTestPay()) return; const r = Yard.packGrant(S, id); if (!r) return; if (typeof cuPaid === 'function') cuPaid(r.eur); save(); $('#modal').close(); showYard();
  resultShow({ win: true, title: 'New furniture!', kicker: 'Swan Palace', stars: null, body: `<div class="yd-pop"><div class="yd-mini">${r.ids.map(x => `<img src="${artPath('yard-f-' + x)}" alt="">`).join('')}</div>${r.room ? `<p class="yd-gift"><img src="${ydRoomArt('swan')}" alt=""><span>And the <b>Swan Hall</b>: choose it in Rooms.</span></p>` : ''}</div>`, buttons: [['My house', 'violet', "resultClose();ydView='';ydShopFrom='';ydIn=true;showYard()"], ['Lovely', 'gold', '']] });
}
function ydRoomBuy(id) { if (!Yard.roomBuy(S, id)) return; save(); $('#modal').close(); showYard(); toast(Yard.rooms[id].name + ' is yours!'); }
// How somebody lives: her own other hero's real rooms (the parked save), an AI neighbour's by Yard.lives.
function ydLives(v, k) {
  const who = v.r[k]; if (!/^hero/.test(who)) return Yard.lives(who, k); let y = null; try { y = JSON.parse(localStorage.getItem(Heroes.slotKey(+who.slice(4))) || 'null')?.yard; } catch { } return y && Yard.valid(y) ? { list: y.f, room: Yard.roomOf(y), real: 1 } : { list: [], room: 'home', real: 1 };
}
function ydVisitHome(k) { ydGuestOn = 0; if (ydW.g) ydW.g.in = 0; ydGetUp(); ydPetOut(); $('#modal').close?.(); ydView = 'v' + k; if (ydW.in) { clearTimeout(ydW.in.tm); Object.assign(ydW.in, { x: 620, y: 1300, to: null, path: [] }); } if (ydW.g) { clearTimeout(ydW.g.tm); Object.assign(ydW.g, { x: 330, y: 1290, to: null, path: [], next: Date.now() + 5e3 }); } showYard(); }
function ydVisitBack() { ydView = ''; showYard(); }
const YD_NEW = ['Look, this is new!', 'I bought it this week.', 'Do you like my new one?'];
function ydVisitView(v, k) {
  ydWalker('in', 620, 1300); ydWalker('g', 330, 1290); const who = v.r[k], L = ydLives(v, k), done = Yard.praised(v), F = L.fresh && Yard.furn[L.fresh], [gx, gy] = [ydW.g.x, ydW.g.y];
  plcRoom({ key: 'v' + k, art: ydRoomArt(L.room), cls: 'in', wide: YD_WIDE, back: 'ydVisitBack()', tap: 'ydWalk(event)', see: [512, 1130],
    map: `${L.list.map(f => { const X = Yard.furn[f[0]]; return `<button class="yd-f see ${X.wall ? 'wall' : ''}" style="left:${f[1] / 10}%;top:${f[2] / 10}%;width:${ydSize(f[0], f[2]).toFixed(2)}%;z-index:${X.wall ? 1 : X.rug ? 2 : f[2]}" aria-label="${X.name}" onclick="event.stopPropagation();ydLike(event,'${f[0]}')">${denPlain}<img ${f[3] ? 'class="fl"' : ''} src="${artPath('yard-f-' + f[0])}" alt="" draggable="false">${f[0] === L.fresh ? '<em class="plc-w">New!</em>' : ''}</button>`; }).join('')}
      ${ydWalkFig('g', ydFig(who), 'host', `<span class="yl-rb"><b>${ydName(who)} <small>${ydTag(who)}</small></b></span><span class="plc-say">${F ? YD_NEW[Yard.hash(who + v.d) % 3] : L.list.length ? 'Welcome home!' : 'Still empty here.'}</span>`)}${ydWalkFig('in', pcHeroFig(), 'me')}`,
    bar: plcBtn(`ydPraise(${k})`, 'star', done ? v.c === k ? 'Said today' : 'Tomorrow' : 'Praise', done ? 'off' : '') + (F ? plcBtn(`ydMakeCard('${L.fresh}')`, `<img src="${artPath('yard-f-' + L.fresh)}" alt="">`, 'New') : '') + plcBtn(`ydShop('${L.fresh ? Yard.furn[L.fresh].set : 'sea'}')`, 'purse', 'Shop') });
  ydResume();
}
function ydLike(e, id) { const all = [...document.querySelectorAll('#ydMap .yd-f')], el = all[ydUnderEl(e, all)]; if (el) id = el.getAttribute('onclick').match(/'(\w+)'\)$/)[1]; ydMakeCard(id); }
function ydPraise(k) { if (!Yard.praise(S, k)) return toast(`You said it to ${ydName(S.yard.r[S.yard.c])} today. Again after 00:00 server time.`); save(); showYard(); toast(`${ydName(S.yard.r[k])} smiles. ♥ +1`); }
