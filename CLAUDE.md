# Hailary

Replies in Russian: Claude writes about himself in masculine forms ("сделал", "обновил артефакт"; user 2026-12-20). Address the user as "ты", never "вы" (user 2026-12-26); she speaks of herself in the feminine.

This repo hosts continued development of **Wings of Wonder** (iPad-portrait fantasy browser RPG, hero REINA).
Read `docs/WINGS-OF-WONDER-HANDOVER.md` before any game work.

- Top priority: the wardrobe/clothing compositor is visually broken. Never claim a visual fix without rendering and looking at real combinations.
- Preserve save compatibility (`wow-save-v1`, version 1), item instance IDs, existing art and project identity.
- `mcp/gpt_image_mcp.py` is an image-generation MCP server (default model gpt-image-2.6-sunburst); the OpenAI key is injected by the session proxy, never committed.

## Reference photos are a rough guide (user, 2026-12-16)
"Don't forget it is approximate: adapt it to our own game, do not copy 100%." Photos of the reference show the idea; take the mechanic,
then make names, numbers, art, layout and details our own and fit them to Wings of Wonder's theme (wings, sky, garden, light).
Improvise more (user, 2026-12-21): "if I do not know, improvise more yourself; not a copy where everything looks like theirs; our own, with our own
deviations". When a reference shows a system, keep the idea but add our own twist (a different shape, a story, a surprise), not the same screen redrawn.

## NO art from other games, ever (user, 2026-12-22, "very important")
"I found EXP Forest: you took a full copy from that game. No copies, everything only our own. We redraw every icon and picture; we take only the idea.
Better no picture at all than one taken from another game: they hold all the rights, it is theirs, it is forbidden." RULE: never put a picture, icon,
logo, UI piece or text taken from another game (screenshots, crops, traces) into the project. Reference photos are for the idea only; every asset is
painted fresh (image model with OUR art as style reference) or left out. Audit (same day): 48 old v301 `hud-*` icons were crops of the reference's
screenshots (blurry discs, cut text such as "Est", "Ride", "Ava", a facebook badge, baked-in red "!"). The 29 still used were replaced by our own
painted icons of the same meaning (drawer-* / left-* / wing-menu-* / gem / citadel art; EXP Forest got a new painting `art-source/ui/expforest.webp`),
the 19 unused were deleted, their build-time AVIF copies too, plus `left-discord` (a brand logo). Our own painted hud files stay: bag, broadcast,
character, companion, forge, isle-skyship, nameplate(-n), pet, profile, skin, wing-chat. The rest of the v301 art (scenes, drawer / left icons,
cloud islands, atlases, wings, bows, familiars ...) is painted art of our own style. Old copies remain only in git history.
Every replacement painted fresh (same day, user: "build all these icons in so they are unique and only ours"): the 28 hud-* that borrowed
other icons of ours are now each its own painting (image model, expforest as style reference; sources `scripts/art-source/ui/hud/<name>.webp`,
`scripts/build-hud-icons.py` trims to 256 px q95): handshake (ally1), quest scroll (bounty), calendar (benefits), flag hill (challenge), chest,
winged guild crest (clan), cloud-castle coin (cloud), bow + sword (combat), hourglass (daily), halo (dream), winged trophy (event), gown (fashion),
star orb (gacha), breastplate (gear), gems, gift, scale target (hunting), winged pass, laurel medal (rank), anvil (reinforce), coin purse (reward),
flaming winged bolt (rush), market stall (shop), castle tower (siege), wishing well (snow), rune egg (summon), crown on cushion (treasure), green
arrow (upgrade); quest = expforest. No icon is a copy of another one now.

## No button shimmer (user, 2026-11-27)
"What is this vibration ... the bottom icons flicker": the running light around every button (`button-edge-light`) and the
sheen across it (`button-face-light`) read as shaking on the iPad. Both keyframes are redefined at the end of `stage.css`
to stay invisible. Do not add looping shimmer, pulsing scale or bobbing to buttons and icons again.
The gold button plate `ui-btn-gold` is lighter and more yellow since 2026-11-27 (user: "I don't like this colour anywhere"):
`build-ui-icons.py` shifts its orange tones (purple gems untouched).

## Calmer buttons (user, 2026-12-07)
"Such bright buttons are everywhere in the game." The painted plates `ui-btn-gold` / `ui-btn-violet` are rebuilt with less saturation
(`build-ui-icons.py`, saturation x.68) and a final CSS block "Calmer buttons everywhere" at the end of `stage.css` takes some saturation
off the CSS gold / violet buttons (`.spirit-gold`, `.wr-btn`, `.trek-btn`, `.vw-*`, `.cas-play`, `.pairs-go`, dock buttons). New buttons:
soft gold / lilac, no neon glow, no saturated orange.

Liked (user, 2026-12-10, photo of the result window's gold `ui-btn-gold` plate): "I like the colour of the buttons". Keep this pale
gold plate as the reference look for main action buttons.
Done the same day ("yes, point 2"): CSS block "One gold for main buttons" at the end of `stage.css` gives every CSS gold action button
(den-gold, wg-gold, spirit-gold, mi-gold, the rooms' -gold classes, v301 primary) the plate's colours (pale yellow face, thin gold rim,
dark brown text); sizes unchanged. Star Rites and the Top-up price pills keep their own calm pills (user asked for those earlier).

## Gacha-only beauty rule (user, 2026-12-06)
"The most beautiful attributes must be obtainable ONLY from the gacha." The showpiece looks (MR / UR companion looks, the
grandest wings, auras, skins) are Star Rites prizes only: never sold for gold, prisms, SVIP or other shops. Gold / shop looks
stay the plainer, plentiful line. Applied: the MR Dreamweave Veil cloak and the MR Sunwatch Halo / Rosethorn Reliquary back
looks left the SVIP packs (6 / 7 / 8 now give Gear Ascension Gems / Spirit Firestones / a Grand Pack Skill Tome) and the SVIP
Shop (ps9-11 removed, old save keys still validate); they are the Celestial Bloom treasure band (`Rites.oddsBy.bloom.treasure`
.3%, `treasureBy.bloom`; pet shards stay Dragon Hoard only). Supreme Sets (Elite Sale) are not changed yet.

Wing Atelier (2026-12-18, user: "wings sold whole for 13 EUR beside gacha wings at 1,800 pulls (~1,140 EUR) is not comparable; sell them like the
reference's Fashion: open for 10.99, every next 10.99 makes it stronger, 60K, 120K, 180K ..."): CHANGES the gacha-only rule for wings. Star Rites grand prize
guarantee 1,800 -> 900 pulls (`Rites.grandAt`, Rite Seals grand 900). `src/wingshop.js` (rules `Atelier`, UI below `WINGSHOP_UI`, CSS "Wing Atelier" `.atl-*`),
screen `wingAtelier`, opener `atelierOpen(from, id)`, entries: Elite Sale bottom bar "Wings", Fashion (a pool wing's Exclusive button / label "Wing Atelier ·
this week" or "Star Rites · Wing Atelier", `premiumNote`). One showpiece wing a UTC week from `pool` (rite grand wings 28 / 30 / 31 / 45, Moonwell MR set wings
33-36 / 43), never one whose rite runs that week (`busy`, `featured`; every pool wing comes round). Wing Pack EUR 10.99 (struck 32.99) = the wings + 680 prisms;
the first opens them, every further pack adds their base stats once more (+100%), up to `max` 10 packs; packs for a pool wing she owns (Atelier or Star Rites)
any week. Star Rites copies and packs add up (`mul` = gacha star mul + extra packs). Ultra wings (Aurelian, Frostfire, Prismheart) stay Star Rites only.
Payment NOT connected (`atlAsk` info card, ?debug=1 `atlPay` via `cuPaid`). Optional save `S.watl {t:{wingId: packs}, u:[opened here]}` (`Atelier.valid`), stats
`Atelier.bonus` in `stats()`. Placeholders.
Top-up showpieces (user 2026-12-06: "so some sets must really attract the buyer to make a top-up"): besides the gacha-only
looks, some sets exist to sell top-ups (the Elite Sale Supreme Sets); they must look desirable enough that a non-gacha player tops up for them.
Supreme Sets stay SOLD (user 2026-12-06, photos of the reference's Elite Sale / Top-up / Daily Pack: "some players never play
the gacha and just top up; the set is the incentive; 680 prisms can be bought three ways, the Elite Sale is the best bonus and
not every day"): an Elite Sale pack is a REAL-MONEY top-up, EUR 10.99 (struck 31.99) = the UR piece + 680 prisms
(`supremeRules.eur/oldEur/prisms`; `supremeBuy` is the grant, no prism price any more). Price buttons open `eliteAsk` (info
card; payment NOT connected); `?debug=1` "Test purchase" = `elitePay` (counts for Top-up Fest, SVIP, Grace via `cuPaid`).
Showpiece pull (2026-12-06, steps 1-3 of 4): home card `homeElite()` (`.city-elite`, top centre: the running set's figure with
wings, "+CP" or "Full set ✓", €10.99 struck €31.99, n/6 and time left; opens Elite Sale; the old "Fashion Sale" promo icon is
gone). Wearing a full 6/6 set (`supWornSet`): a halo / ground ring / rising sparks behind her (`homeSupAura`) and a static rim of
the set colour on the figure (`--sh` on `.city-hero`), and the set's title ribbon (`homeSupTitle`) in the Overlord's Aura slot
(a worn Title wins). Elite Sale band `.el-full`: "Full set n/6 · power -> power + `supremeSetCp(set)`" and what the full set
brings; opens Supreme Set. Step 4a (same day): every Supreme Set's wings carry a signature effect (`supremeSets[].fx`:
ember / snow / feather / star / bubble / crystal / heart; painted particles, image model, `art-source/supfx/` -> atlas
`supfx-parts` 7 x 1 of 256 by `build-supfx-art.py`; `supWingFx(kind, box, n)` in app.js, CSS "Supreme Set wing effects"):
18 particles left and right of the body (never over the face) on the home hero (`heroLiveHtml`, wing box from `bowGlow`),
the Fashion stage (`fxWingApply`) and the Elite Sale Wings Pack. Home card replaced (2026-12-07, user: "colourful like a newspaper"): Elite Sale is a plain promo icon
`left-elite` beside Blossom Vow (painted gown + wings, `art-source/ui/left-elite.webp`, `build-hunt-art.py`; time chip
`eliteLeftLabel()`); `homeElite()` is no longer drawn; promotions run four to a row. One look (user: "more uniform"): Blossom Vow's home icon is
`left-vow` (free object, no round frame; `art-source/ui/left-vow.webp`), both time chips are ivory pills over the picture's top
like Fishing's, captions at the normal size (CSS "Promotions, one look"). Fashion shows "Elite Sale only" / "Star Rites only" instead
of a gold price on locked premium wings. Weekly packs stay weekly (user: never hit their limits).
Step 4b (2026-12-07, user: "everything per plan"): eighth set Celestial Dragon Empress (`supremeSets` id `skydragon`, title
Azure Dragon Sovereign, fx `spark`): gown `dragonempress` (painted on base-v2, mounted and shooting paintings), wings
`fashion-wing-39` (dragon membranes, `build-rites-art.py wings 39`), hair 19, and its OWN bow 64 Azure Dragon Bow
(`art-source/bows/bow-64.webp`, `build-fashion-extras.py bows 64`; `SUPREME_BOWS` in app.js: never sold for gold, "Elite Sale
only", UR card, not in Apparel), frame + bubble (`art-source/{frames,bubbles}/skydragon.webp`, inserted after `love` in both
atlas IDS: 8 sets + 40 themes fill 4 x 12), spark particle (`supfx/spark.png`, atlas 8 x 1, `sfx-spark`), Fashion card / bow
atlases, and a look for every painted class (`SUP_SETS`, `<art>/{looks,fight,ride}/supskydragon*`). Sale rotation is 8 sets now.
Supreme Set room: a long stat list scrolls inside its card (`.sup-stats:not(.piece)` max 23cqh) instead of covering the figure.

## No shadows on button text (user, 2026-12-11, "again: everything crisp, no shadows")
The base rule `body button` (stage.css ~3100) gave EVERY button label `text-shadow: 0 1px 2px #472713` (blurry on light buttons, e.g. Leave
this game? / Keep playing); it is `none` now. New buttons: plain crisp text, no text-shadow, no glow / stroke layers.

## Upgrade Hall (2026-12-11, plan step 3 "menu without clutter")
The home Power Up tool (`tool-upgrade`) opens screen `powerHall` (`src/powerhall.js`, UI below `POWERHALL_UI`, CSS "Upgrade Hall" `.ph-*`):
one light full-screen room with every upgrade system as a card (picture, name, Lv / R where it has one, red dot from the system's own `due`),
tabs Ready (only what can be done now, count) / Gear / Pets / Looks / Spirits (level rooms by unlock level) / Growth (`hallEntries`). Locked
cards get the Level road padlock chip (the card's onclick is the system's own opener). Rooms opened from it come back to it: `hallOn`, `go('home')`
from a room in `HALL_SCREENS` is redirected to `powerHall` (`hallBack`), going anywhere else clears it (`hallLeave` in `openScreen`). The old
Power Up pop-over (`homePowers`) is no longer opened from home (the Claim pop-over stays). Drawer no longer lists Skill, Titans, Advance, Mind
(they are hall cards). New upgrade system: add a row to `hallEntries`. Next plan steps: economy, release.

## Economy pass (2026-12-11, plan step 4)
Simulator: `node scripts/sim-economy.mjs <days> [--half] [--nospend] [--probe]` (fake clock from 2026-12-14; bot in `scripts/sim-bot.js` plays a
full day: all energy on the hardest guardians, EXP Forest, material dungeons, realms, Challenge 3 stages, mini games, daily claims, chests,
and spends on gear / pets / pet gear / Forge / Tier-up / companions / talents / rooms). Prints level, power, wallets, XP by source, resource
flows per source and the biggest bag piles. Found and fixed (placeholders still):
- Guardian rewards were copied from the old painted dungeons (T2 1,050 XP for 3 energy, T19 120 XP). Now by tier and energy:
  `GUARDIAN_PAY` / `guardianPay(tier,key)` in world.js = `bossEnergy(tier)` x (a + b x tier): XP 20 + .5t, gold 60 + 4t, wishes 8 + .3t.
- EXP Forest = `EXP_FOREST_BASE` 300 + `EXP_FOREST_PER_LV` 2 x level (`expBaseXP`, was a flat 450). Challenge idle XP 20 + cleared / 4 an
  hour (was 40 + 4 x cleared, 75% of all XP), stage XP 60 + 2i; stage power need `Challenge.power(i)` = 1500 x `powerGrow` 1.04^i (was 1500 + 35i).
- Guardian bag (`bossBag`): Coin Coffer 5,000 -> one Coin Pouch, Dew of Wisdom 3 -> 1, set stones / awaken / evolution ore / relic dust 2 -> 1,
  treats 3 -> 2; `guardianPearls` 200 -> 100.
Result: full-day bot Lv. 300 on day 8, Lv. 518 on day 30 (~19k XP a day: guardians 38%, Dew 29%, EXP Forest 23%); half-day bot Lv. 190 / 365.
Power ~56k day 10, ~78k day 30. Still open: gold nets ~+70k a day (the bot uses only part of the sinks: Garden, shops, Fashion, wings, relics
not simulated), crystals pile (enhance caps at +20, crafting not simulated), pearls ~6k a day (sinks: rite tickets, Wish Garden, gem shop).
Gacha needs top-ups (user 2026-12-12: "without donating the gacha is impossible"). The sim's free player swapped every voucher, claimed
Wishwell and (with `--packs`) spent all free prisms on the Secret Shop ticket packs: about 270 pulls a rite, past the 240 goal. Cut the
drips that were ours, not the user's: Starlit Vouchers per guardian `Trail.dungeonTickets` 20 -> 5, Wayfarer claims pay rite tickets
5 / 10 / 15 (was 30 / 50 / 80) and no prisms (was 10 / 20 / 40). Now ~150 pulls a rite for a full-day free player, ~110 half-day. Left
as the user set them: boss wheel 3 x 88 prisms, the 50 ... 450 ticket-pack ladder, Wishwell goals, rite returns (they amplify each other).
RULE (user 2026-12-12): "materials are bought with the bought currency: without top-ups you CAN play, but at the slowest pace and
limiting yourself in everything". Free sources stay small; prisms (bought with money) speed everything up. General Store has a third tab
Materials (`Store.mats`: 32 core materials, every day, for prisms, `matMax` 5 each a UTC day, the n-th buy costs base x `matSteps`
1 / 1 / 1.5 / 2 / 3; `matBuy`, save keys `m<i>` in `S.store.b`, kept by a gold Refresh; UI `storeMatTile`, `storeMat`). Placeholders.

Gold (2026-12-12, user: "дальше по экономике, золото"): gold netted +60k a day because every gear piece stopped at +20 and a new
piece started at +0, so nobody switched gear. Now the enhance cap rises with the tier (`enhanceCap` in gear-data.js: T1 +20, +`enhancePerTier`
10 a tier, T31 +320; cost per level unchanged: gold 150 + 100 x level, crystals 2 + level / 4) and enhancement follows the SLOT on equip
(`enhanceSwap` / `enhanceMove` in `perform('equip')` and `autoEquipBest`: the new piece takes the worn level up to its cap, the old piece the
rest). Bag Enhancement Bonus has 40 rows. Sim (full-day bot, 30 days): gold now ends ~130k instead of 1.8M (enhance ~59k a day, Forge 36k),
power 216k (was 180k). Gold is the pace limit now; crystals still pile (~82k on day 30): next.

Materials (2026-12-12, user: "yes, per plan"): `sim-economy.mjs ... --items` prints every material's income / spending / stock a day. The
bot now also crafts gear (2-Star Red and up), devours food, synthesizes and embeds gems, raises relics, pet badges, pet evolution,
companion growth (CompUp levels, tier, charms, gear enhance) and RAIDS material dungeons (it only swept before, so they paid nothing).
Found and cut: the material dungeons paid 2,000-11,000 gold and up to 4 Dew a run (420k gold a day) -> gold 300 / 500 / 800 / 1,200,
Dew only on the two hard floors (`MatDun.loot`); Beastfang treats 8-26 -> 3-12. Guardians: Crystal Bundle out of `bossBag`, treats
2 -> 1, Aurora / Evolution Ore / Badge Ore / Ascension Shard / Spirit Ember now `bossRare` chances (.35 / .5 / .45 / .45 / .4),
table materials scaled by `bossMatMul` (crystals .2, shards .25, gems .5, essence .15), a full gear list turns a drop into 1 crystal
(was 5 + 15 a win), Oak / Moon Chest crystals 10 / 20 -> 3 / 6. Enhance crystals 3 + level / 2 (was 2 + level / 4). Result (30 days,
full-day bot): crystals in 900 a day (was 2,950), 18k left (was 80k); companion materials all spent; gold all spent (relics, Forge,
pet gear, tier-up, enhance); Lv. 602, power ~990k (companion growth). Still piling, no sink at that stage: star shards ~140 a day,
essence ~80 (Dark Gold+ crafting only), old Sky Gems ~70 (sockets + high crafts), pet treats ~65 (pets wait for rebirth stones).
The bot still does not spend Back Accessory essences, Rank Advance sigils, Vigor Tonics, Wish Tickets, Enchant Scrolls. Placeholders.
Bot profiles (2026-12-12, user: "run several bots, watch their development and the gaps"): `sim-economy.mjs <days> --light` (half day, 4 guardians,
1 EXP Forest, no realms, only the Silver tab and 2 Must-Do chests), `--half`, full, `--pay=pay` (w1-w3 every Monday, ~EUR 18 a week) and `--pay=whale`
(w1x4 w2x4 w3x2 w4 w5 p7, ~EUR 210 a week; payers also buy the Store materials and endless 500-ticket packs); `--json` prints rows, power by system
(`simSources`: stats with a system's save field removed) and room levels (`simSys`); the bot now does Aegis breakthroughs. 90 days: light Lv. 723 / 1.5M,
half 854 / 1.8M, full 1017 / 3.2M, pay 1080 / 4.2M (EUR 228), whale 1163 / 6.3M (EUR 2,682). Gaps found: companions hit Lv. 300 by day ~55 in every
profile and are 30-55% of power; Hallowed Bow, Soulforge, Aegis, Spirit Dragon add ~0-1% each; Moon Pearls pile (full 650k, pay 2.5M, whale 18.8M); a light
player gets 3-6 pulls a rite. Not simulated: Rank Advance, Talents, Titans, Mind, Starmask, Cloud War, Arena.
Piles are fine (2026-12-12, sim 30 days: prisms 7.4k, pearls 223k, crystals 17.6k, star shards 4.7k, essence 2.5k, old Sky Gems 2k, pet
treats 1.9k left; user: "let the prisms stay, everything stays and piles up"): no exchange shop, no cuts; leave these sources as they are.

Systems pass (2026-12-13, user: "дальше по экономике"): the bot now spends every sink it skipped (Morphing copies in the seven rooms, Starform /
Bloom crystals, Starmask tiers / levels / cultivation, Rank Advance, Wing Ascension, companion gear Advance / Sublime, Back Accessory tiers) and no
longer levels companions through the dead `improveCompanion` path; `--save` prints the final save, `--rooms=<file>` measures power per 50 levels of
every room / companion and per companion part (`simRoomProbe`). Found: power per 50 levels differed 9x between rooms (Soulforge 3.7k vs Radiance
34k), companions capped at Lv. 300 by day ~50 in every profile and their essence piled, pets ~1% of power. Changed: companion cap 1000 (`lvMax`,
`COMP_LV_MAX`), level cost x2 from Lv. 100, x3 from 200 ... (`CompUp.need`); Soulforge perLv ATK 16 / ARP 8 (was 3 / 1.5), Hallowed Bow ATK 16 /
ARP 7 (was 3 / 1); pets lend `PET_LEND` 4 x their combined ATK to the hero (`stats()`; bolts unchanged). Companion gear was the biggest part of companion power
(17% of a full bot's power, 26% of a light one's): base stats halved (`pieceStats` offense ATK 5 + ELEM 20 a tier x quality, defense HP 100 +
ELEM DEF 20), Perfect lines n = .04 + .06 x tier (was .08 + .12), Sublime ARP / DEF % .6 and ATK / HP % .2 a level (was 1.2 / .4), Starlight Set
DEF Bonus .9 / HP Bonus .68 (was 1.8 / 1.35): now ~9% / 15%. Placeholders.

## Clear what to do: the main rule (user, 2026-12-18)
User about the reference, the one game she stayed with ("other games last 2 weeks, then you throw them away"): "everything is clear, simple,
separated, bright; you come in, do the dailies on auto, close it, come back later. If a game is messy a normal player just closes it. Even a
gacha that gives little is fine when people understand what to do. Progress must be clear: that is the main system." Also: rewards must
really arrive (her characters got no reward there and support did not answer), and after 3-4 months a game gets boring when nothing new comes.
RULE for every change: the player always knows the next step; every screen keeps its elements in fixed places; rewards are paid reliably.

## Visual style rule (user, 2026-11-25)
"Try not to put everything into black frames": no dark boxes, dark bars or dark framed panels around content by
default. Prefer light, airy surfaces (sky-blue / ivory cards, soft gradients), content floating on the art, icons
without dark discs, gold accents. Use a dark panel only where text would otherwise be unreadable, and keep it small.
Prize tiles (`.bag-gain`, everywhere) and the shared result window (`resultShow`, `.wr-card`) are light since
2026-11-27 (user circled a dark reward tile: "no black frames").

## Image quality rule (user, 2026-11-27)
"Everything is squeezed and muddy; add anti-aliasing and higher quality; you have no limits, do not invent them."
Build art at the source's full resolution (or at least 2x its largest on-screen size) with WebP quality 92-95; never
shrink pictures or lower quality to fit the old hosted-bundle budget (that bundle is not where she plays; ignore it).
The only real limits are the chat artifact's (16 MB per file, 511 files): split a pack when it grows. First pass:
Star Rites / Secret Shop art (`build-rites-art.py`: icons 256 px cells, banner 1536 x 1024, backgrounds 1024 x 1536,
auras 1024, voucher 384) and the shared UI plates (`build-ui-icons.py`: gold / violet buttons 720 px, back 384,
ribbon 1024, burst 1024). Secret Shop list and the rites bottom bar are light now; prisms there use `ui-prism`.
Full sweep (2026-12-01, user: "use as much size as needed, do not save on size"): every builder stopped downscaling:
backgrounds / covers 1024 x 1536 or 1536 x 1024 q93, WebP q95 elsewhere, icon atlases 256 px cells (bag, cascade,
cloud tools, contest, guild, pet talents, social, summon, talents), title marks 720 x 432, gear 384, Fashion bow atlas
400 cells, familiars and guardians 1024, fishing anglers 1000 / 600, wings up to 1440 wide, bows up to 1400 high, pet
animation sheets 1280 px cells (`PET_ANIM_*` stay in 640 units). All consumers read atlases proportionally
(background-size %, naturalWidth / cells); canvas sprites cropped by `WonderArtMeta` bounds get the bounds rewritten by
the builder. Chat preview: everything that differs from its snapshot in `scripts/.build-cache/lowres/` goes to the
asset store (see In-chat playable preview); the version keeps the old copy, `wowMetaFit` rescales meta bounds for a
picture that loads at the old width, `wowCssUp` points stage.css rules at the full copies once the store answers.

## Current priority (user, 2026-11-20)
Build the SKELETON of the game first: screens, systems and flows that exist and work. Prices, bonuses and all stat
numbers will be tuned together later, so do not spend time balancing now and do not report balance caveats at length;
pick sensible placeholder numbers, keep them in named constants, and move on.

## Balance targets (user, 2026-11-27, for the later tuning pass)
- A full day in the reference is 6-8 hours of tapping: Cloud War 2-3 h, all dungeons 2-3 h, other activities ~2 h
  (ours is about 2 h, and our dungeon fights are manual; auto-fight was offered).
- Power growth: at ~7 billion power she gains ~50 million a day WITH spending (~0.7% of power a day); without spending
  it is slower. Use this as the target daily growth when numbers are tuned.
- Another player after a month of play has gained only ~100 million power in total (newcomer pace, vs her ~50 million a
  day at 7 billion): growth scales with how far a player already is. It also depends on engagement: she does every
  daily activity, many players close only part of them, so the game must reward full days without punishing partial ones. Her own estimates; nothing about them is shown in game.
- Premium prizes must be worth the money (2026-12-07, user: at ~9,400 power, paying ~30 EUR for Moonwell's grand wings of
  12,560 CP "is no incentive, I would not do it"): when tuning, a showpiece prize must be a big jump against the power of a
  player at that stage. All numbers to be reviewed.

## Layout
- `wings-of-wonder/` — the game (imported from backup v301 with full Git history, commit 1468d48). Run commands from there: `npm ci`, `node scripts/test.mjs`, `node scripts/test-jungle.mjs`, `node scripts/preview.mjs --port 4173`.
- `docs/backup-v301/` — original handover, file inventory, function index, captured test output.
- `docs/wardrobe-review/` — rendered wardrobe contact sheets.

## Wardrobe status (updated 2026-11-18, second pass)
Root cause of the "neck/shoulder/hand/leg sticks out" complaints: garment art was drawn separately from the body and
cut with hand-traced polygons, so sleeves, collars and boots did not sit on Reina's actual wrist, neck and calves.

**Chosen approach: paint the outfit on the fixed base body, then extract it.**
1. Get a full-figure painting of the bald base body (`scripts/art-source/fitting-control/base-v2.png`, 1024x1536)
   wearing the outfit. Emerald Leaves (`a.png`) and Leaflight (`leaflight/master.png`) already were such paintings.
   Northern Wayfarer was repainted with the image model (images edit API, model gpt-image-2.6-sunburst, inputs:
   base-v2.png + the old garment art, 1024x1536, transparent background) and saved as
   `scripts/art-source/fitting-control/painted/emberveil.png`. The model keeps the body almost pixel-identical.
2. `wings-of-wonder/scripts/build-fitting-v2.py` `painted_layer()` takes every pixel that differs from the base body as
   the garment (`fit-control-<id>`), and the body pixels the painting leaves empty as an erase mask
   (`fit-control-<id>-erase`: calf wider than a boot, bare toes). The head is never repainted.
3. `wardrobe-engine.js` cuts the erase mask out of the body only (`bodyErase`); `ensureWardrobeCatalog()` registers
   these dresses through `wardrobePixelDresses` as a single `garmentFront` layer. No hand layer, no neck masks.
Result: body + layer reproduces the painting, so cuff/wrist, collar/neck and boot/leg always agree.
Rejected: polygon masks (v301) and per-pixel masks over separately drawn garment art (hand does not meet the cuff).

Done this way (third pass): ALL 12 dresses. `grove`, `frostlace` (b.png) and `leaflight` were already paintings
of the body; the other nine were repainted with the image model and their sources are in
`scripts/art-source/fitting-control/painted/<id>.png`. Wardrobe card icons (`fit-icon-<id>`) are regenerated from
the new layers. The polygon dress code, neck-opening paths and the pasted hand layer are removed from `app.js`.
Hair 11 comes from the Leaflight painting and is split at the ear: below it the braid is `hairBack` (behind body,
capes, sleeves). Hairs 3, 9, 10 have ear/temple gaps filled. A test build is published from branch `gh-pages`
(contents of `wings-of-wonder/src`) at https://helenhailaryipad-cloud.github.io/Hailary/ - update it after changes.
Sheets: `docs/wardrobe-review/fix1-*.png`, `fix2-three-approaches.png`, `fix3-*.png`.

To add or redo a dress: put a 1024x1536 transparent painting of base-v2.png wearing it in `painted/<id>.png`,
add the id to `PAINTED` in `scripts/build-fitting-v2.py`, run `python3 scripts/build-fitting-v2.py <id>`, then
render and LOOK at hand, neck, feet (`composeWardrobeCanvas` in the preview) before committing.

## Wardrobe at twice the frame (2026-12-01)
User: "use as much size as needed". `build-fitting-v2.py` saves every layer made from a 1024 x 1536 painting at 2x
(`HI` = 2: 1000 x 1600, body `fit-control-body` 1000 x 1500 from base-v2.png, `build_body`, `to_frame(im, s)`); grove /
frostlace (500 x 750 paintings) stay 1x. The compositor draws every layer into the 500 x 800 frame whatever its pixel size,
so no game code changed. Cloaks, back items and tails (`build-companions.py`) are 2x too; companion cards 336 px, mount
cards 400. Hairs 1-10 (old cut-outs of small portraits) were REPAINTED on the bald base by the image model at 1024 x 1536
(reference = the old hair on the body; `fitting-control/hair/hair-1..10.webp`) and go through `build_painted_hair` like
12-21 (`PAINTED_HAIR` 1-10 False = front only; app.js registers every hair but 11 the painted way). For 1-10 everything
the painting changed inside the head is hair (pale blonde over the forehead read as skin and came out in patches). Hand on
the hip: `painted_layer` drops re-shaded skin in the hand box (light streaks on the fingers). `test-wardrobe-render.mjs`
(needs `npm i --no-save @napi-rs/canvas`) skips samples the dress itself covers, checks the face only with hair 11 (painted
hairs bring their painting's face through the soft ellipse, as 12-21 always did) and reads wing renders with their padding.

## Mounted pose and battles (fourth pass, 2026-11-18)
- Riding uses the same idea with its own base: `scripts/art-source/mounted/base.webp` (bald Reina in a bodysuit on the
  Silver Tabby, made from `leaflight/riding.png`), plus one painting per dress (`dress-<id>.webp`) and per hairstyle
  (`hair-<n>.webp`), all 1024x1024. `scripts/build-mounted.py` extracts `fit-control-mount-<id>` and
  `fit-control-mounthair-<n>` (1024x936). The inner face comes from the hair painting through a soft ellipse.
- `composeMountedCanvas(dress,hair)` in `app.js` draws base + dress + hair; `reinaLookPath(true)` returns a
  `#mounted-<dress>-<hair>` key that the image load handler resolves. Any dress/hair can ride now (the old rule that
  only the full Leaflight set could ride is gone). The mounted bow is always the Leafwind bow, whatever weapon is worn.
- Battles: `drawReina` in `arena.js` cropped the 2x portrait as if it were 1x (only the top-left quarter showed); fixed.
  Battles also use the wardrobe portrait on a fresh save now.
- `save()` in `build-fitting-v2.py` blanks colour under transparent pixels (`clean_rgb`), which shrank layers a lot.
  `leaflight-riding` and `skin2-look-*`/`skin2-parts-*` are no longer embedded. Hosted bundle: 32,246,347 bytes
  (about 1.3 MB spare).
- Sheets: `docs/wardrobe-review/fix5-*.png`.

## Shooting pose in battles (2026-11-28)
User (screenshot of the Cloud War fight, bow hanging at her hip): "is that how you hold a bow when you shoot?". Battles now
use a SHOOTING POSE, built like the mounted pose: `art-source/shoot/base.webp` (bald base-v2 body, image-model edit: bow
arm stretched out to the right at shoulder height, the other hand drawn back to her cheek; head, legs unchanged) and one
painting per dress `shoot/dress-<id>.webp` (image model: base pose + the standing dress painting as references, all 69
dresses). `scripts/build-shoot.py [ids]` extracts `fit-shoot-<id>` (garment), `-erase`, `-hands` (both fists, drawn over
hair and bow) at 2x (1000 x 1600) and `fit-shoot-body`, and writes `SHOOT_META` (grip and string-hand points per dress)
into `app.js`. Hair layers are the standing ones. `composeWardrobeCanvas(...,pose='shoot')` swaps body, dress
(`shootRegister`) and bow (`shootBowRegister`: the bow upright in her fist, string toward her; the painted straight
string is cut out using `SHOOT_BOWS` = art aspect, string x, nock ys, measured from every `weapon-style-N`).
`registeredShootBitmap()` caches the look; `drawReina` (arena.js) uses it while she fights (`REINA_AIM_HOLD` 1.4 s
after a shot): the string is drawn back to her hand with a nocked arrow, snaps straight at a release
(`REINA_SNAP`), the next arrow appears after `REINA_RELOAD`. `reinaBowPoint()` = where arrows leave the bow (Cloud War).
Outside fights she stands as painted. Jungle Trek keeps its own three-layer bow. A new dress needs its shooting
painting + a `build-shoot.py <id>` run. Chat preview: dynamically added `<script>` packs did NOT load in the artifact (she
saw the old pose), so each dress is one picture `shoot-<id>.webp` (garment | hands | erase, 3000 x 1600) that
`wowArtLazy` loads like any image and cuts into WOW_PACK data URLs; hud-/left-/hair-style- icons went into `pack-small`
to make room under 511 files. Second look (user: "bows bigger, a weapon should look threatening; Reina and the boss
blend into the background"): `SHOOT_BOW_SCALE` 1.35 (`SHOOT_TOP` / `SHOOT_PAD` room), a charged glow on the arrowhead
while she aims; in the Cloud War fight both figures get a white rim and richer colour and the hall behind them is
softened (blur, less saturation, `.cf2 .cloud-battlefield::before`).

## Second fashion collection (fifth pass, 2026-11-18)
10 dresses, 10 hairstyles, 10 wings, 10 bows, all original designs painted by the image model, in Fashion:
- Dresses `aurora rosethorn seafoam ravenwing sunflower frostqueen autumn starlit coral jade` (1200 gold): painted on
  base-v2.png (text prompt only), sources in `fitting-control/painted/`, same pipeline as the first twelve.
- Hair 12-21 (400 gold): painted on the bald base (`fitting-control/hair/hair-<n>.webp`), extracted by
  `build_painted_hair()`; 12, 13, 19, 20 hang down the back and have a `-back` layer (`wardrobeBackHairs`). Cards:
  `fit-icon-hair-<n>`.
- Wings `fashion-wing-11..20` and bows `weapon-style-14..23`: `scripts/build-fashion-extras.py` (sources in
  `art-source/wings`, `art-source/bows`). Weapon numbers 12 and 13 are reserved (legacy / original bow in the
  compositor), so `styleSets.Weapons.names[11..12]` are null and cannot be bought.
- Every new dress and hairstyle also has mounted art (`art-source/mounted/`). Wing-bonus regex in `gear-data.js`
  accepts wings 1-20. Saves stay version 1 (ids are just new strings/numbers in existing fields).
- `scripts/hosting-art` now has AVIF copies of `familiar-*` and `party-*` (build-time only), which freed about 5 MB:
  hosted bundle 29.6 MB against the 32 MiB limit.
- Wings are drawn about 1.5x larger from the shoulder blades; portraits with wings are wider and taller
  (`wardrobeWingPad`, `wardrobeWingTop`), `.winged-portrait` and `drawReina` compensate.
- Wing root at the shoulder blades (2026-11-25, user: "the wings are on her bottom, they must come from the back"): the
  wing fit box moved up (`fit:[-135,-140,720,600]`, root near y 215-230 of the 500 x 800 body; then user: "not from the neck"); the square starter wings
  w0-w3 have their root low in the picture and get a `rect` from `WING_ROOT` (root y 232, tips inside the padding); the
  Character page's separate wing picture `.reina-sheet-wings` is lifted (`inset:0 9% 40%`).

## Harvest Pairs mini-game (2026-11-18)
Home screen icon "Harvest Pairs" (right side, next to Fishing) or Mini Games -> Harvest Pairs (`src/pairs.js`, screen id `pairs`): tap two identical ingredients that a line with at most
two turns can join; the line is drawn before the pair is collected. Six boards (2x2, 4x3, 4x4, 6x5, 6x6, 6x8 with all eight ingredients), one clock
across all of them, paused during countdowns and while the page is hidden. Reward 300 gold + 30 XP, +200 gold under 1:30
(`Pairs.bonusSeconds`), settled once; best time in optional save field `S.pairsBest` (seconds). Deals are always clearable; a stuck
board reshuffles. Second pass: a lobby (`showPairs`: host, rules, runs, Rankings) opens the board (`openPairsBoard`);
rewards only for 2 completed runs per UTC day (`S.pairsDaily {day, runs}`), further runs are practice; the Sprout mascot
gives a hint for +3 s; taps act on `pointerdown` for every finger (two tiles touched at once pair up) and never wait for animations (input locks only during the gates); the ranking modal lists the six AI adventurers with simulated daily times, labelled AI, plus
the player's best. Original art: lobby background, Sprout mascot, 8 ingredient tiles and a cover (`art-source/pairs/`, built by
`build-fashion-extras.py`). Logic tests: `node scripts/test-pairs.mjs`. Game buttons need very specific selectors:
global `#main button` rules set position, borders and `::before`.

## Crystal Cascade, Pairs effects, Mini Games grid (2026-11-22)
- Leaving a running game (user: "Leave adventure has two buttons, Menu and a close cross, a mess, and does not work"):
  `go()` opens `leaveAsk(id)`, one `popup` card with Keep playing / Leave (`leaveNow` ends the run, then opens the
  screen); the in-game Finish / Retreat window (`requestFinish` in `game-polish.js`) uses the same card. `.leave-modal`
  hides the close cross and the Menu pill.
- Double-tap guard (user: "we double tap and it drops back to the main menu"): the second tap landed on a Back /
  Menu button of the screen that had just opened. `openScreen` (and `openCascade`, `showCascade`, `openPairsBoard`)
  stamp `screenChangedAt`; a capture-phase click listener drops clicks on buttons in the next 450 ms. `touch-action:
  manipulation` on the page stops iPad double-tap zoom.
- Drops to the home screen in the middle of a game (user, twice): no code path navigates on its own; the page
  RELOADS (the chat preview reloads for everyone when a new version is published, and iPad Safari reloads a heavy page
  under memory pressure - the preview carries ~75 MB of packed art). Now `openScreen` remembers the screen
  (`rememberScreen`, localStorage `wow-last-screen`) and start-up reopens it for 30 minutes (`resumeScreen`; running
  games map to their lobby or Mini Games via `RESUME_AS`) with a short "Welcome back" note. Memory use of the preview
  packs is still high; lazy-loading packs would be the next step.
- Crystal Cascade second pass (user: "poor, does not open to the sides, more stylish, first level easier"): full
  screen width (removed from the 55dvh width rule), three columns (Score / Level with progress bar / Rows / Best on the
  left, the well in a gold frame with gem corners, Next and Chests on the right), pause button, turning rune circle and
  checker cells in the well, a landing beam and filled ghost, a red glow when the stack nears the top, drifting motes.
  Level 1 falls slower (1 s a row, `speed`) and deals only the simple shapes (`easyShapes`: beam, square, crown, two
  hooks); the zig-zag steps join from level 2.
- Crystal Cascade third pass (2026-11-24, user: "ugly buttons, the page gets selected when I hold, boring squares, rows
  do not burst"): painted pad buttons and pause / play (atlas `cascade-pad` 4 x 2, position set inline as `--bp` by
  `casBp(n)`), stat plaques with painted icons (`cascade-stats`: star, crown, bars, trophy), new 3D tiles (old ones kept
  as `art-source/cascade/tiles-v1.webp`); a light sweep runs across the stack. A finger held still on the well for
  220 ms makes the piece fall fast (`CASCADE_HOLD_*`), the Fall-faster button repeats as fast; no text selection or
  callout on the screen (`user-select`, `touch-action:none` on well and pad). Bursts: a light beam along each row,
  rising motes, rays for 3+ rows, white flash. Sources `art-source/cascade/{pad,stats,tiles}.webp`.
- Buttons and result windows (2026-11-24, user: "buttons don't work, I can't get back to the lobby, the result pop-up is
  poor"): Back during a run used `confirm()`, which the chat preview's sandbox blocks, so it did nothing. Never use
  `confirm()`/`alert()`; Cascade now has a card over the well (`cascadeMenu('pause'|'leave')`: Resume / Restart / Lobby,
  Keep playing / Leave). Pad buttons carry captions (Left, Turn, Drop, Faster, Right). Shared result window
  `resultShow({title,kicker,stars,score,body,buttons,win})` / `resultClose()` in `app.js` (`.wr-*` in `stage.css`):
  painted ribbon, rotating light burst, stars that pop in, a score that counts up, prize tiles, painted gold / violet
  buttons (title centred on the ribbon band since 2026-12-10: `.wr-ribbon b` margin-top 0, it sat low; they grow with their text since 2026-12-10, `width:auto`, 34 px padding: "Fight again · ⚡3" ran over the plate's ends), confetti on a win (art `ui-result-ribbon`, `ui-btn-gold`, `ui-btn-violet`, `ui-result-burst` from
  `art-source/ui/result-{sheet,burst}.webp`, `build-ui-icons.py`). Used by Crystal Cascade and Crownfall Vale.
- Crystal Cascade fourth pass (2026-11-24, user: "the Drop caption falls off the screen; holding should keep moving;
  buttons load only when I press pause; silly little balls, I want beautiful explosions; more rows, more points"):
  smaller pad keys with captions on one line and room for the iPad's bottom edge; held pad buttons capture the finger
  and repeat after `CASCADE_REPEAT_WAIT` 160 ms every `CASCADE_REPEAT_MS` 50 ms; a finger that drags sideways on the well
  and then rests keeps the piece sliding (`slideOn`); every picture of the screen, pause card and result window is
  preloaded and decoded on the lobby (`CASCADE_ART`, `cascadePreload`). Rows burst with painted effects (`cascade-fx`,
  image model on black, `art-source/cascade/fx.webp`: starburst, crystal blast, light streak, ring; `cascadeBlast`,
  `cascadeDrawFx`, `screen` blending - `lighter` turned four rows into a white blob); the glowing motes are gone.
  `lineScore` is now 100 / 400 / 900 / 1600 x level and the pop-up shows the points.
- Crownfall Vale (2026-11-24): the Upgrade button no longer appears / disappears (it pushed the field); it stays,
  greyed, "Choose your building to upgrade". Battle effects (`valeFx`, `drawValeFx`, render only): a ring when troops
  march out, glow under marching troops, flashes where they hit a building, a light pillar with rays, rings, sparks and
  "Captured!" / "Lost!" when a building changes side, a rising ring and "Tier II!" on upgrade, violet zaps from
  towers. Result window with 1-3 stars by time (`VALE_STARS` 90 / 150 s), crown, rewards, Next level / Replay.
- Harvest Pairs third pass: new clean cover (basket on a soft garden) and lobby background (empty terrace, no painted
  person; the live Reina portrait stands on it); the 3-2-1 dial is a centred CSS dial (`.pairs-dial`); the field has
  soft light, a faint cell lattice and an inner frame instead of flat green.
- Crystal Cascade (`src/cascade.js`, screen id `cascade`, Mini Games card + sub-nav tab): a falling-block puzzle with
  original magic art. Rules in `Cascade` (pure, `node scripts/test-cascade.mjs`): 10 x 20 well, seven four-crystal
  shapes with a seven-bag, kicks, ghost, soft / hard drop, lock delay, 100/300/500/800 x level for 1-4 rows with names
  (Spark!, Twin Burst!, Triple Nova!, Arcane Cascade!), combo, Crystal Clear bonus, a level every ten rows. Chests at
  1,500 / 4,000 / 8,000 points (Oak / Moon / Winged into the bag); gold = score / 10 (cap 800), XP cap 80, two rewarded
  runs a UTC day (optional `S.cascadeDaily {day,runs}`, `S.cascadeBest`). UI under the `CASCADE_UI` marker: canvas well,
  shards / rings / sparks / row flash / shake on bursts, queued pop-ups (`cascadePop`, never two at once), chest
  pop-ups, result pop-up with chests opening one by one and confetti. Touch: tap turns, drag moves, flick down drops;
  pad buttons repeat while held; keyboard arrows / space. Art (image model): `art-source/cascade/{tiles,chests,cover}`
  -> `cascade-tiles`, `cascade-chests`, `cascade-cover` by `scripts/build-cascade-art.py` (also writes AVIF copies).
- Harvest Pairs effects (user: "too primitive"): an energy bolt draws along the joining line with a glowing orb
  (`pairsEnergy`, SVG animateMotion), both tiles flare and burst into a ring and sparks (`pairsBurst`), a cleared basket
  sends a star shower and "Basket cleared!" (`pairsShower`), the finish panel pops in with turning rays and confetti
  (`.pairs-done`, `pairsConfetti`). Tiles are freed at once as before; only the visuals last longer.
- Dragon Merge (user: "the merge flash is poor"): `mergePair` adds a burst (`g.bursts`: white-to-colour flash, two
  shock rings, turning light rays, `drawMergeBurst`), sparks and stars with trails, shards cut from the two old eggs
  (`drawMergeFx`), an elastic pop of the new egg (`b.pop`) with a glow, a bouncing gold "+points" / "CHAIN ×n" label and
  a small shake (`g.shake`). The global Menu pill is hidden on gameShell games (they have "Mini Games"), it covered
  the title.
- Dragon Merge light look (2026-12-02, CSS "Dragon Merge, light look"): sky-blue to ivory page, ivory score plaques and
  control dock, light lilac Help / Pause / Collect / Breeze (gold Drop egg kept); the painted nest and board are unchanged.
- Covers (user: "you drew a character from someone else's game - never draw characters from other games"; covers must
  not be over-processed): Jungle Trek cover = OUR Reina (image-model edit with `art-source/leaflight/master.png` as the
  reference: lavender braid, green-gold dress over green leggings, blue-gold bow), a dragon and barrels; Crystal
  Cascade cover redone cleaner; Fishing card has its own cover with a leaping fish (`cover-fishing`). Sources in
  `art-source/{trek,cascade,fishing}/cover.webp`, built by `build-cascade-art.py`. For any picture with a hero, always
  give the image model Reina's own art as reference and never describe a known character from another game.
  Helper for edits with reference images: `/tmp/claude-0/pairs/edit.py` (session scratch, not in repo).
- Mini Games list is a compact 2-column grid (overrides at the end of `stage.css`); Jungle Trek has a new cover with
  the dragon (`cover-jungle`, source `art-source/trek/cover.webp`). Hosted bundle: AVIF copies of crownfall-vale,
  cloud-war-twin-islands and cloud-war-realms-2 were re-saved at quality 34 (headroom ~180 KB).

## Burrow Blitz daily challenge (2026-11-25)
User sent photos of the reference's whack-a-critter "Max Combo" ("find the good ones fast, never tap the bad ones").
Own name and art. `src/burrow.js` (rules `Burrow`, pure, `node scripts/test-burrow.mjs`; UI below `BURROW_UI`), screen
`burrow`, a tile with a DAILY badge in the Mini Games hub (`MINI_GAMES` row; user did not notice the first version, a
strip under the featured game, so the hub grid is now 4 + 3 centred tiles) and the games sub-nav. Not in the `ARCADE`
rotation: it has its own daily ranking. `burrowStrip()` is unused.
- Run: 60 s, twelve burrows in a zig-zag (`BB_SPOTS`). Friendly: Acorn Vole +2, Berry Hamster +4, Sunbloom Hamster
  time +4 s, Lucky Gemkit +20; frost: Frost Imp, Icicle Bat, Hail Golem, Snow Wisp freeze taps for 3 s and break the
  streak. Streak multiplier x2 from 8 ... x5 from 32 (`mult`); it breaks after 2 s without a friendly tap. Pace rises
  over the run (`pace`). Taps act on pointerdown. 3-2-1 + "Challenge starts!", painted hit sparks (`burrow-fx` = the
  cascade-fx sheet with brightness as alpha: blend modes do not reach through the field's stacking context), floating
  numbers, streak banners, a frost frame while frozen, shared `resultShow` (stars at 400 / 600 / 700).
- Attempts: 1 free a UTC day + 1 extra for 50 prisms (`burrowBuy`); later runs are practice (no reward, no rank).
  Point Rewards by score bracket after every rewarded attempt (gold + bag items); the best rewarded score of the day
  ranks against 40 simulated AI (`field`, they finish through the day) and Ranking Rewards are mailed once when the
  day turns (`Burrow.roll` -> `burrowState()`, "Meadow Warden"). Optional save field `S.burrow {day, runs, extra, best,
  all}` (`Burrow.valid`).
- Lobby: title, critters popping from burrows + the live Reina portrait, Rankings board and short Rules side by side,
  Attempts left (+), Challenge, round Scoring Rules / Ranking Rewards / Point Rewards pop-ups (`.bb-pop`).
- Art (image model): `art-source/burrow/` (eight critters, meadow, burrow, frost frame, cover with Reina from
  `leaflight/master.png`) -> `burrow-critters` (4 x 2, cells 256 x 288, feet on the bottom), `burrow-bg`,
  `burrow-hole`, `burrow-frost`, `burrow-fx`, `burrow-cover` by `scripts/build-burrow-art.py` (+ AVIF). Chat preview
  packs `burrow-*` into pack-minis. Hosted bundle 33,186,666 bytes (about 360 KB spare). All numbers are placeholders.
- Critters rise out of the opening (user: "they pop out of the middle of the pit and climb onto the score"): `.bb-pit`
  is masked to the part above the opening's centre line plus the opening's lower half-ellipse (opening of burrow-hole
  x 14.7-82.5 %, y 13.8-78.5 %, printed by the build), and `burrow-rim` (the front lip without the dark opening) is
  drawn over the critter. The field starts at 31cqh so top-row critters stay clear of the HUD.
- Not done: a Daily Must-Do list like the reference's (Wayfarer Quests has no Burrow task yet).

## Star Talents: Skill / Talents screen (2026-11-25)
User shared an iCloud folder (one PDF, "Huntopia_Full_Talent_Handout", 232 photos of the reference's Talent screen):
"make the same in the Skill tab; universal for all classes". The city drawer's "Skill" item opens screen `citySkill`
(`src/talents.js`: rules `Talents`, pure, `node scripts/test-talents.mjs`; UI below `TALENTS_UI`; loaded by test.mjs).
- Same structure as the reference (transcribed by four subagents, merged spec kept only in session scratch): four
  constellations Offensive (Falcon, 9 talents, 87 points), Defensive (Turtle, 9, 92), Universal (World Tree, 11, 230),
  Mastery (Dragon, 13, 210); max levels, links, prerequisite talents ("Name cur/req") and branch gates ("Offensive /
  Defensive points invested", Universal left side counts Offensive, right side Defensive; Mastery has none) as in the
  reference. Names, effects and art are ours (`Talents.list`: key, branch, name, max, x/y %, links, pre, gate, fx,
  text). Effects are WonderGear stat bonuses (`Talents.bonus` in `stats()`) or battle procs (`Talents.procs`:
  stun / lash / boss / stunned / regen, `heroTalentHit` after Reina's hit in `updateBattle`, `heroTalentTick` in
  `petSupport`; cached on `g.heroProcs`).
- Points: 1 per hero level above `Talents.fromLevel` = 400 (as in the reference, user asked for it). Reset Talent
  returns everything for `resetPrice` 100 prisms. Optional save field `S.heroTalents {key: level}` (`Talents.valid`).
- UI: overview with the four constellation discs (talents learned x/N, points spent, red dot when something can be
  learned), tree view (constellation background, lines lit when both ends are learned, nodes: learned = colour +
  gold ring, learnable = grey + gold halo pulsing, locked = dark), tooltip card (Lv, prerequisite / gate lines green or
  red, Level 1 + Full Level effect at 0, Current + Next Level, Distribute and +5, Max stamp), branch tabs, Skill /
  Talents page tabs. Skill page = Reina's three skills (Leafwind Volley, Celestial Arrow, Windstep) + active procs.
  UI globals are prefixed `star*` (the Pets room already owns talentIcon / talentGo / talentLearn).
- Art (image model): `art-source/talents/{icons1..3,off,def,uni,mas}.webp` -> `talent-icons` (7 x 6, order of
  `Talents.list`), `talent-sky-<branch>` by `scripts/build-talent-art.py`. Chat preview packs `talent-*` (and now
  `pairs-sprout` / `pairs-lobby`) into pack-minis (510 files). Hosted bundle 33,396,048 bytes (~158 KB spare).

## Hall of Wonders clean room (2026-11-25)
User (screenshot of the rankings: "too much of the wrong stuff"): `rankings()` in `arena.js` is one full-screen room
(`.rk-room`, CSS at the end of `stage.css`): no app header / wallet / Menu pill / sub-tabs / bottom nav, no "Share my
hero" button and no prototype notes. Back (home), title, four category tabs (Power, Dungeons, Castle, Merge), a podium
for the top three, the rest as a scrolling list, her own place pinned at the bottom (not repeated in the list). The 5 s
live refresh redraws quietly (`rankings(true)`) and keeps the scroll position. `publishProfile` still exists (Journal).
Light look (2026-12-02, CSS "Hall of Wonders, light look"): ranking painting under a sky-blue to ivory veil, ivory tabs
(gold when chosen), light podium steps, an ivory board with dark rows, her pinned row warm gold.

## Old v301 pages, light look (2026-12-02)
CSS blocks at the end of `stage.css`, scoped by `body[data-screen=...]`; no markup changes.
- More menu (`more`): shared chrome of More / Quests / Journal / Wishes: ivory Menu pill, dark-gold title, light sub-tab
  strip and bottom nav (gold current), ivory buttons (primary gold), the old generic dialogs (also from Dragon Merge and
  the Totem Arena) as ivory cards with light reward chips; More tiles keep their paintings in a light frame.
- Quest Journal (`quests`), Journal (`settings`), Wishes (`wish`): ivory cards with dark text, light progress bars,
  leaderboard / milestone rows light (her row gold, received milestones green), white name field.
- Totem Arena (`isleArena`): ivory rules / status plate, ivory totem labels and health bars, ivory fighter tags (hers gold).

## Light pass, remaining rooms (2026-12-02)
Audit of every `render()` screen at 590 x 690 for dark v301 panels; the rest is now light (CSS only, blocks "<Room>, light
look" at the end of `stage.css`, scoped `body[data-screen=...]`; no markup, rule or save changes). Kept dark on purpose:
Fashion and Star Talents skies, painted art, the Cloud War map, the Crystal Cascade well.
- Global: the toast (`#toast.toast`) is an ivory pill with dark text and a gold rim; the "Menu" pill (`.return-to-menu`) is ivory.
- Home: Daily / Gameplay / Bounty / Hunting, Reinforce, Hall of Wonders card, Quest Board, place and wallet pills, chat strip,
  bottom dock and the More drawer are ivory glass; the Star Rites card has a light ground in the rite's colour.
- Mini games: hub tiles; Castle Defense and Crownfall Vale (page, dock, vitals, cards); Jungle Trek (page, rules card, run
  plates, bonus pills; the Play plate no longer breathes); Harvest Pairs (page, rules card, board bar, light green board);
  Burrow Blitz (Rankings / Rules, tools, run plates); Crystal Cascade (rules card, lilac veil, stat plaques); Lagoon Gala
  resting card. Fishing (`fishing.html`, own styles): tackle cards, cup pill, name tags, % chip, catch window, gold Cast line,
  status as an ivory pill, pale footer veil.
- v301 gear pages (`bag`, `inventory`, `forge`, `warehouse`), Wishwell, Daily Blessings, Pet Siege (map / hall plates, tools),
  Gameplay (Challenge / Team Dungeon / Sky Contest page, banner, bottom bar with wrapping labels).
- Shared `popup()` card is ivory in Wishwell, Pet Siege, Wayfarer Quests and Gear Crafting (selector on `#modal.den-pop`, no JS).
- Totem Arena: bot name tags hang under the bar row (`bottom:-2.8em`): no tag touches a bar, label or another tag in any of
  the 27 totem combinations (590 x 690 and 820 x 1180).
- Not done: the old `cityDaily` shell (no button opens it) stays dark.

## Home icons: "!" only when something is due (2026-11-25)
User: "all icons clean, no exclamation marks; the mark only when there is something to upgrade". The fixed set
`cityNotices` is gone; `cityDue(icon)` in `app.js` decides: Blessings (today's sign-in or a reached milestone), Star
Rites (free pull / open pick), Wishwell (carry-over or a finished task), Guild (not signed in today), Summon (Wish
Tickets or Star Orbs to use), Rewards tool (a quest / forge / bounty claim ready), Upgrade tool (an equipped piece
that can be enhanced with the gold and crystals she has). Icons without a working screen never show it. The two round
tools above the Quest Board and the Elf Broadcast icon had a "!" painted into the art: repainted clean
(`tool-rewards`, `tool-upgrade`, `hud-broadcast`, sources `art-source/ui/tool-*.webp`, `scripts/build-home-tools.py`).
No duplicates (2026-12-07, user circled Guild in both the drawer and the promotions): Master of Gear (= Reinforce), Rush Rank
(= the Ranking Rush card) and DailyGift (= Quest Board) left the promotions, Couple (= Blossom Vow) the drawer. Then (user): Guild
lives in the drawer (first item, with its "!" from `cityDue('clan')`), Fashion (`left-fashion`) took its promo place and left the
drawer; the collapsed promo row shows Top-up and Fashion. Then (user, same day: "Fashion into the inner menu, keep the paid clothes up top"): Fashion is back in the drawer (second, after Guild), the promotions are Pet Siege, Blossom Vow, Elite Sale, Wishwell (drawer order then Fashion first, Guild second: "Fashion is pressed often, Guild never"), and the collapsed promo row shows Top-up and Elite Sale (ivory time pill there too). The Fashion room itself is unchanged. Never give one screen two home entries.
Promotions block (user circled it: "too messy"): `cityGroups[1]` keeps only events with a working screen - Pet Siege,
Blossom Vow, DailyGift, Guild, Fashion Sale, Wishwell, Star Rites. ValuePass, GoldPass, SuperPack, DreamPass, FestEvent,
SpendRank, Chain Buy (nothing behind them) and Rush Rank (repeated the Rank button) are gone; add an icon back only
together with its screen.
Star Rites on the home screen (user: "the gacha must be shown on the main screen"): instead of a small promo icon, a
big card under the promotions on the left (`homeGacha()`, `.city-gacha`): the running rite's wings, its name, time
left, a pulsing border in the rite's colour, a turning light, and a red "Free pull!" badge while today's free pull is
unused. It opens `rites`. Smaller since 2026-11-25 (user: "it must not cover the three pets and her footsteps"): 18% wide,
ends before pet slot 1 (~20%), wings on top, name and "Nh left" under them.

## Home profile plate (2026-11-25)
User circled the old top-left status (round avatar, bar, "2,579 / Lv. 1 · Peace"): "awful, draw it". One painted plate
(image-model edit with `logo-v2.webp` as the style reference: gold filigree, emerald and ruby gems, round portrait ring,
dark-blue enamel nameplate band, level medallion, no text) `art-source/ui/profile-plate.webp` -> `hud-profile` by
`scripts/build-profile-plate.py` (prints hole / band / medallion positions). `.city-status.pf2` in `home()`: portrait in
the ring, name + ⚔ power + XP bar on the band, level in the medallion; Rank moved right, the left event icons 1.7%
lower. Hosted bundle 33,507,356 bytes.
Festive plate (2026-11-27, user: "ours is somehow boring", photo of the reference's flame power banner): new painting
(image-model edit, the v1 plate kept as `profile-plate-v1.webp`): ring with small gold wings, blossoms and gems, a flame
along the top of the blue banner, an XP groove; built at 1024 px q95. Reina's REAL face sits in the ring:
`reinaFaceUrl()` crops the head of the worn look without wings (`registeredCombatBitmap(true)`, alpha scan, cached per
dress/hair; the old `reina-avatar` elf shows only until it is ready). Big gold-gradient power, small name (hidden under
700 px), green XP bar in the groove, level in the medallion, a flickering flame glow `.pf2-flame` and a light sweep
`.pf2-shine`. Positions in CSS "Profile plate, festive look". No name on the plate (user circled the clipped name):
only the centred power and the XP bar. Power digits (2026-12-03, user: "hard to see"): solid light gold with a dark navy outline (text-shadow),
no gradient clip or drop-shadow filter (block "Profile plate power, readable").
The old v301 profile page (`heroProfile`, blue card with party heroes, Fashion / Mount, Attributes; user: "what is
this? my eyes rolled up") is retired: `go('profile')` and a saved `screen==='profile'` open `character` instead; the
plate and the Character page no longer link to it; the city skill "Companion" opens `cityCompanion`.
Character and Attributes light (2026-12-02, visual rule): the Character page (`reinaCharacter`) is a sky-to-ivory room with a
gold ribbon, an ivory stat card and a light bottom bar; its All attributes pop-up (`openHeroStats`, `#modal.bw-pop.hs-pop`)
and the v301 Attributes sheet (`characterSheet`) are ivory with gold tabs (CSS "Character / Attributes, light look").
No duplicate on the Character page (2026-12-10, user: "two identical pieces of information"): "Sparring Point" in the stat grid repeated
Achievements' "Sparring victories"; that cell shows Crit DMG now.

## Home title and name, quieter (2026-12-10)
User: "the name in such a plaque with wings, everyone knows it is Reina; just a pretty plain font; the title a bit smaller, it covers the hero".
`homeNameplate()` no longer draws the winged `hud-nameplate` plaque: `.city-np.np2` is a bare column: the worn title's painted mark (`.np-mark`,
clamp(92px, 17cqw, 150px)) or, without a mark, a small plum caps line (Overlord's Aura / the supreme title), then the name in italic Georgia ivory with a
soft plum shadow. CSS "Title and name, quieter" at the end of `stage.css` (`.city-id` top 20.5%). The section below is outdated.
Then (same day, user photo of the reference's name tag "[Guild][Server]Name"): the name line is a player tag in a plain sans font: `[Guild]` sky
blue (`.np-g`, only in a guild), `[Rn]` coral (`.np-r`, Rank Advance rank > 0), the name pale green with a dark outline; an all-caps name (the
default REINA) is shown as "Reina" there. CSS "Home name like a player tag".
Then three quiet lines like the reference (user: "the title, below it the guild line, then the name; modest, not drawing attention"): title mark
smaller (clamp(74px, 13cqw, 112px)), `[Guild]` on its own line, then `[Rn] Name`, both small (CSS "Title, guild line, name").

## Home nameplate (2026-12-10)
User (title plate over a name pill): "I don't like it, think of something more interesting". `homeNameplate()` (app.js) draws ONE winged
lilac-and-gold plaque `hud-nameplate` (image model, logo-v2 as style reference, `art-source/ui/nameplate.webp`, `build-nameplate.py`) with the
title in small plum caps (worn title's name, else the supreme set title in its colour, else Overlord's Aura) over the hero's name in
gold-white serif. Tap = Titles (or the Supreme Set). Static. Replaces the block below (the painted title marks are no longer drawn on home).
CSS "Home nameplate" at the end of `stage.css`.

## Home title + name as one plate (2026-12-08)
User: "title and name together, no animation". On the home screen the worn title (or the supreme-set ribbon, or the default plate) and the hero's name are ONE
static block `.city-id` above her head (`home()`: title on top, name pill `.city-nm` right under it; the old `<b>` name inside `.city-hero` collided with the title
and vanished behind it). No animation on either. CSS "Title and name as ONE static plate" at the end of `stage.css`.
Pets Badge page: choosing a pet in the strip keeps the rarity filter (`petTab` reset it to All).

## Home Reina alive (2026-11-28)
User: "animate Reina too, she stands like a statue". `heroLiveLayers()` in `app.js` composes the worn look twice at the
same size (every slot but `wingsBack`, and `wingsBack` alone) and `home()` stacks them in `.hero-live` (falls back to the
single `winged-portrait` until ready, then swaps it in place). CSS at the end of `stage.css`: `hero-breathe` (body,
3.6 s, from the feet), `hero-wings` (slow beat about the shoulder blades), `hero-sway` (whole figure +-0.7 deg, 5.4 s);
the riding wings beat too; all off under prefers-reduced-motion. No new art: arms and hair do not move.
Then (user: "add animation to Reina as well"): the Fashion stage figure, the Supreme Set figure and the Character page
figure breathe and sway too (`reina-alive`, individual `scale`/`rotate` properties so existing transforms stay), the
Character page wings beat (`reina-wingbeat`); not in the Hair close-up.

Painted heroes alive (2026-12-01): every class but the archer has one picture; `heroPaintedLive()` puts it in
`.hero-live.painted` (same breathe / sway as Reina) over a halo `.hl-phalo` in the look's colour (`saberLook().col`) with
`bowSparks` around the figure; the Fashion figure `.sw-fig` breathes too (not riding).

## Home pets in front of the hero (2026-12-10)
User: "the character covers the pets" (cloak, tail and bow hid the side pets). Standing, the two side pets stand in front of her
(z-index 3) and further out (left 15.5% / 63%); the front pet z-index 4. CSS "Home pets in front of the hero" at the end of `stage.css`.

## Home background calmer, rider sways (2026-12-07)
User: "change the background a little, the icons and the characters are hard to see" and "the same swaying on the mount". The
home garden painting is drawn in `.city-hud::before` softened (saturate .62, contrast .92, blur 2px) under the old gradients;
the mounted hero and its riding wings sway / bob together (`ride-sway` 5.4 s, both turn about the mount's feet).

## Home left icons in their own column (2026-12-07)
User: "put all the icons on the left, don't stick them onto the character". `.city-left-events` is 26.5% wide with 3 columns
(events: Top-up, Shop, Blessings / Summon, Gear Hunt, Top-up Fest / Treasure Hunt; promotions: Pet Siege, Blossom Vow, Elite
Sale / Wishwell), the Star Rites card (`homeGacha()`) is rendered INSIDE that block as its 4th grid row, so it always sits right
under the icons (folded or not) and above Garden. The hero / mount starts near 30%, nothing overlaps it.
Four to a row (2026-12-16, user circled the Star Rites card under the Garden picture): with eleven event icons the block grew to four
rows and pushed the card onto Garden; events and promotions are 4 columns now (block 31% wide, rows 6.9cqh, captions min(1.85cqw, 13px),
card 46%), CSS "Left column never runs into Garden". Checked 590 x 690 ... 1024 x 1366: the card ends 45-110 px above Garden.

## Home right column, Reinforce gone (2026-12-07)
User: "remove Reinforce and raise the icons higher in a column". The Reinforce card (Forge gear upgrades; still in the Power
Up menu, the Forge dock button) is gone from `home()`; Fishing, Isle Expedition, Cloud War (`.city-extra`) stand in ONE column
at the right under the Ranking Rush card (top 20.2%, rows 5.9cqh), above Daily. The half-hidden v301 "Quest" label on
`.city-jobs::before` is off. Star Rites altar: the hall painting is softened in `.ra-room::before` (blur 2.5px, saturate .6).

## Home pets glow by rarity (2026-12-05)
User: "they should glow so you want to have them". Every pet beside the hero carries `pr-<c|r|e|s|l>` (`HOME_PET_RAR`) and
`homePetGlow()` (app.js): a pulsing halo, a ring on the ground, rising star sparkles (`HOME_PET_SPARKS` 2 ... 8) and a rim on
the figure in the rarity colour (Common silver, Rare blue, Epic violet, Super Rare gold, Legendary orange with a hue drift);
Super Rare / Legendary also get a soft light pillar. Evolved pets keep their stage aura (the rarity halo hides there).
CSS "Home pets glow by rarity" at the end of `stage.css`; off under prefers-reduced-motion.
Softer (2026-12-06, user: "the blue glow is very strange"): no coloured cut-out around the figure (thin white rim + faint
tint), a soft halo behind, a thin light ring on the ground instead of a filled disc (CSS "Home pets glow, softer").

## Home tools Auto battle and Mount (2026-11-28)
User circled the small grey round tools at the bottom right (crossed out Realm, wrote "auto" and "mount"). `.city-skills`
in `home()` is now Auto battle | Pet, Mount | Companion, Travel | Wardrobe: Realm and Combat are gone. Auto battle
(`homeAutoToggle`) switches the dungeon auto-battle setting (localStorage `wow-auto-fight`, the same as the halls' Auto
button); Mount is `toggleMount()`. Both are painted discs (image model with `tool-elf` as the style reference:
`art-source/ui/tool-{auto,mount}.webp` -> `tool-auto`, `tool-mount` by `build-home-tools.py`) with a caption and a green
glow while on (`cityTool` adds `.tool-<icon>.on`, `aria-pressed`).
Realm retired (same day, user circled Travel and its old v301 "Realm" gathering screen: "remove it"): the Travel tool,
the More-menu Realm tile and the nav "Realm" tab are gone; `render()` and `RESUME_AS` send a saved `screen==='world'` home;
the spar back button goes home. The dungeon lobby's Party button opens `partyPick()` (world.js): a light pop-up listing the
AI allies (portrait, role, level, passive) with Invite / In party (`inviteBot`, `activeAlly`). `realm()` still exists.
Her pets in the right column (user: "these must change to our 3 pets automatically"): the old Pet / Companion / Wardrobe
tools (grey ally faces) are gone; `homePetTool(id,slot)` draws the pet of each Primary Pet slot (`petTeam(S)[0..2]`) as a
round disc, a tap opens the Pets room on it (`homePetPick`, read by `openScreen('cityPet')`); an empty slot is a "+".
Grid: Auto | pet 1, Mount | pet 2, gap | pet 3.

## Home Claim / Power Up tools (2026-11-27)
User photos of the reference's two round icons above the quest line ("change these 2 icons like the photo"). The two
round tools above the Quest Board (`cityTool` in `app.js`, art `tool-rewards` / `tool-upgrade`, rebuilt at 384 px q95 by
`build-home-tools.py`) open light pop-over cards `homeMenu(kind,btn)` (`.hm-pop`, closes on a tap outside):
- Claim (`homeClaims()`): only what waits right now (Daily Blessings, Wayfarer Quests, Quest Journal, Challenge, Boss
  Roulette, Wishwell, Star Rites free pull, Mail, Guild sign-in, Titles); each row jumps there. Its "!" = list not empty.
- Power Up (`homePowers()`): Enhance Equipment, Gear Crafting, Star Talents, Pet Feeding, Devour, Guild Academy, Upgrade
  Frame / Bubble, Companions (red dot where something can be done now) and a blue "Guardian Hunt" button (dungeons).

## Boss Roulette (2026-11-26)
User: "prisms also come from the roulette: 88, three times a day, if all fields are open", then five photos of the
reference's boss roulette. The boss wheel is a full-screen light room, screen `bossWheel` (`showBossWheel` in
`adventure-ui.js`; `openBossWheel()` opens it from the Adventure hub and the dungeon lobby's Treasure button, Back
returns there). Rules in `WonderAdventure` (`adventure-data.js`):
- 12 fields (`wheel`): three of 88 prisms, Starlit Vouchers 10/10/15/30, Wish Tickets 2/2/3 (bag), 20 crystals, 700 gold.
  A spin never lands on a field claimed today (`spin`, `wheelToday`), so the whole wheel = 264 prisms a day.
- Spins come from daily boss-kill milestones `WHEEL_STEPS` 1,2,3,4,6,7,9,12,15,20,25,30 (1-9 as on the reference wheel, user photo 2026-12-12; prism fields stay 3 x 88, user agreed) (Obtain per row, `stepClaim`).
  Boss kills today (`bossKills`, `addBossKill`) = dungeon guardians only (`victory`, which no longer gives a spin by
  itself; Cloud War defenders do not count). Bosses, milestones and the wheel reset at 00:00 UTC; earned spins carry over (user 2026-12-14): unspun spins and milestones reached but not obtained become spins for the next day (`wheelToday`, at most 12); milestones not reached are gone. `addBossKill` reads `wheelToday` first so yesterday's count is not lost.
- Optional save fields in `S.adventure`: `wheelDay`, `wheelOpen`, `wheelGot`, `bossDay {day,n}`, `wheelSkip`
  (Skip = no spin animation); `wheelBonus` from one earlier build still validates.
- Room: title, wheel (`wheel-emerald` frame masked round, "Claimed" ribbons, tap a field = item card `bossField`),
  Attempts, gold Spin with a red dot, Skip, "Spin Chances" rows, rules `bossWheelRules`. Prism icon `ui-prism`
  (image model, `art-source/ui/prism.webp`, `scripts/build-prism-icon.py`). Rebuilt 2026-12-06 (user circled the cut top in the Secret Shop): 384 px
  square, the glow fades out inside the square, nothing cut. Hosted bundle 33,503,190 bytes.

## Boss energy (2026-11-26)
User: "300 energy free a day for 15 bosses; to open the whole roulette you must kill 30, so you buy 300 more; sometimes the
Secret Shop has it for 28 prisms at 90% off, otherwise 60 prisms per 10 energy". Dungeon stamina is now energy
(`adventure-data.js`): `staminaLimit` 300 free a UTC day (`dungeonDay.spent` counts it), `ENERGY_BOSS` 20 per guardian
entry (`spendStamina`), bought energy in optional `S.adventure.energyExtra` (kept across days, used after the free part),
`buyEnergy(s,packs)` = `ENERGY_BUY` 10 energy for 60 prisms, `energyLeft`, `energyFree`. Secret Shop "Today's Deal"
(`riteSecret` in rites.js) on some UTC days (`dealOn`, about one day in three): `ENERGY_DEAL` 50 energy for 28 prisms
(struck 300, -90%), once a day (`buyDeal`, optional `S.adventure.energyDeal` = day). UI: `energyChip()` (free/300, +bought,
green +) in the dungeon lobby, Hunting and the Boss Roulette; `energyShop()` light pop-up (+10 / +20 / +100 / +300 and the
deal link); a dungeon Enter without energy opens it. Vigor Tonic gives back 20 energy. Placeholders.
Energy by tier (user photos 2026-11-27): a guardian entry costs `bossEnergy(tier)` (`ENERGY_TIER`: T1-3 3, T4 6, T5 10,
T6 12, T7 16, T8 18, T9+ 20; ⚡ chip on each card); the Try-out guardian is free, once per tier per UTC day
(`tryoutDone`/`tryoutMark`, optional `S.adventure.tryDay {day,t[]}`, "Defeated" stamp). Boss Sweep (`sweepPop`, `sweepGo`
in world.js, light `.sw-pop`): instant win over a guardian beaten before, pays like a won fight, `resultShow`. User
2026-11-27 (photos): WITHOUT the privilege 2 a UTC day (`SWEEP_BASE`), the first for energy only, the second energy +
2,000 Moon Pearls; "+" adds a sweep (up to `SWEEP_EXTRA` 4) on the doubling ladder 4,000, 8,000 ... (`sweepPrice`,
`sweepMore`). Sweep Privilege (`SWEEP_VIP`, permanent, EUR 10.99, payment NOT connected, pop-up `sweepVipPop`; grant via
`sweepVipGrant`): 10 a day for energy + `SWEEP_PRISMS` 10 prisms each, 680 prisms at once (the reference's title and
"5 Global Bosses" are not built). Optional `S.adventure.sweepDay {day,n,x}`, `sweepVip`.

## Challenge chapter map (2026-11-27)
User circled the home "Challenge" icon and sent a photo of the reference's stage map ("redo this section"). Screen
`cityExplore` is now `src/challenge.js` (rules `Challenge`, UI below `CHALLENGE_UI`; the old `cityExplore` in gear-ui.js
is `cityExploreOld`, unused). Stages cleared stay in `S.exploreCleared`; optional `S.challenge {idleAt, pf[], pp[], pass,
obj[], day{d,clears,idles,got[]}, skip}` (`Challenge.valid` in `valid()`). Placeholders throughout.
- Map: a painted 2:3 chapter picture per theme (`Challenge.themes` blossom / frost / amber / moon, one per chapter in
  turn) that scrolls; nine markers ON the painted path (`CH_TRAILS` per theme: flags, a boss card at 5, a crystal gate at
  9, plates "1-3" with ✓ / current gold), the chibi Reina beside the current stage. Light HUD: chapter pill, Benefit
  card (idle gold / XP per hour, rises each chapter), Training Bonus + EXP % left, right column idle chest with its
  timer (up to 24:00:00) + Clear Battle Pass + Assignment + Clearance Objective + Training (red dots from `Challenge.due`),
  bottom gold Explore (green "Easy Clear" at 1.3x power), power line, Power Up, Skip.
- Rules: power need `power(i)` (old formula), stage loot `stageLoot` (boss stage Oak Chest, gate Moon Chest + Wish
  Ticket), idle loot `rate` x hours (cap `idleCapH` 24, `claimIdle`), Training Bonus +2% idle XP per chapter (max 50),
  Battle Pass rows per cleared chapter (free + Pass column for `passPrice` 300 prisms), daily `tasks`, `objectives`.
  Explore runs a short light fight (Reina vs the stage boss, HP bar, numbers) or wins at once with Skip, then
  `resultShow`.
- Art (image model): `art-source/challenge/` -> `challenge-*` by `scripts/build-challenge-art.py` (backgrounds
  1024 x 1536 q92, icons 320-512 px q95). Chat preview packs `challenge-*` into pack-minis.

## Sky Garden (2026-11-27)
User: "let's make a garden", then "do it your way" (no reference photos). `src/garden.js` (rules `Garden`, UI below
`GARDEN_UI`), screen `garden`, home icon `.city-garden` above Challenge (red "!" from `Garden.due`; also in the home
Claim menu). Optional save field `S.garden {open, plots[6]{seed,at,set,w}, exp, harvests, got[], today{d,water,friends[]}}`
(`Garden.valid`). Placeholders throughout.
- Six beds (`beds`), three open; bed 4/5/6 for 2,000 / 5,000 / 10,000 gold (`bedPrice`, `buyBed`, in order).
- Eight seeds for gold (`seeds`: Sunpetal 30 min ... Wishblossom / Goldmelon 8 h) grow on the real clock (`plot.at`);
  stages sprout -> young -> ripe plant picture; harvest (`harvest`) pays gold / XP / crystals / gems / essence / bag
  items (+ a rare item chance) and Garden EXP; Garden level (`level`, 60 x lv) opens seeds (`seedLevel`).
- Watering (`water`): once per planting, 25% of the time left (at least 10 min), 5 a UTC day. Friends' gardens
  (`friendWater`): water up to 5 AI friends a day for 60 gold + Garden EXP. Harvest chests at 5 / 15 / 30 / 60 / 100.
- Farm tab (user: "like the simple pretty garden in two other games: hens 1-6 open first, then cows, sheep"; own art):
  Garden / Farm switch (`gardenTab`); painted farm with three terraces (`garden-farm-bg`), one pen each with a fence.
  Animals are bought strictly in order (`nextAnimal`, `buyAnimal`): 6 hens (500 ... 3,000 gold), then 6 cows, then 6
  sheep; each brings its goods on its own clock (`animals`: egg basket 1 h, milk 3 h, wool 6 h; `collect`, Collect all
  `collectAll`), the ready good floats over the animal.
  Scrolling farm (user: "not all on one page, let it scroll"): the four-terrace picture is a tall map (`.gd-farmmap`,
  2:3 at full width) in a scroll box; pens sit on the painted terraces (`GD_PENS` top/height %), animals larger;
  Collect all floats at the bottom; the scroll position survives redraws.
  Piglets (user: "what about piglets?"): a fourth pen after the sheep, 6 piglets (16,000+ gold), eat corn (fourth
  feed crop, 90 min, Garden Lv. 3), bring a truffle basket every 8 h; the farm picture has four terraces now
  (`farm-bg`, the three-terrace one kept as `farm-bg-v1.webp`). Feed crops grow wheat 1 < carrot 5 < potato 15 < corn 90 min (user 2026-11-27); watering cuts at least 30 s.
  Wheat was planted once with `regrow` (outdated since 2026-12-10: every bed is chosen by hand after a harvest).
  Feed (user: "carrot, potato ... wheat the simplest and fastest, for hens"): feed crops at the top of the seed
  list (`Garden.feeds`; Wheat 5 min, Carrot 20 min, Potato 45 min, 3 portions each into the barn `S.garden.feed`).
  Hens eat wheat, cows carrots, sheep potatoes (`animals[].eat`). After a collect an animal is hungry (`at` 0) until
  fed one portion (`feed`, tap "Feed", or Collect all feeds automatically); a new animal's first meal is free. Barn
  chips over the pens; hungry animals show their food and a Feed / Hungry tag. Save `S.garden.farm [{k,at}]` in buying order (validated), `goods`.
- Workshops and Order Board (user: "like FarmVille, lots to craft so the player stays busy"): tabs Garden / Farm /
  Workshop / Orders. Animal goods (egg, milk, wool, truffle; `animals[].prod`) now also go to the barn `S.garden.store`;
  crops stay in `feed`; `have` / `take` / `put` read both. Five workshops (`shopsList`: Mill, Bakery, Dairy, Weaver,
  Kitchen; Garden Lv. 1-5, 800 ... 12,000 gold, `buyShop`), two recipes each (flour, cornmeal, bread, carrot cake, butter,
  cheese, yarn, scarf, potato pie, truffle soup), a queue of 3 jobs that run one after another (`make`, `collectShop`).
  Order Board (`board`, 6 slots): orders built from what she can make (`known`, `newOrder` deterministic by `oseq`),
  pay gold ~1.6x the goods' worth + Garden EXP, every 5th order 10 prisms; a delivered or swapped slot refills after 2 min
  (`deliver`, `skipOrder`). Barn pop-up sells anything (`goods[].sell`, `sell`). Save adds `store`, `shops{id:{jobs}}`,
  `orders`, `oseq`, `odone` (validated). Art: `garden-work-bg`, buildings and ten product icons, `garden-board`.
- Art (image model): `art-source/garden/` -> `garden-*` by `scripts/build-garden-art.py` (bg 1024 x 1536 q92, the rest
  384-512 px q95). Chat preview packs `garden-*` into pack-minis. Tests in `scripts/test.mjs`.

## Sky Garden, second pass (2026-12-05, built by a helper agent)
User described the garden of a game she liked: buildings open with levels and their recipes rise (wheat, bread, a bun,
then a cake), everything sells, a dog or a cat lives in the garden, a Cooking skill and dishes that give ATK or are sold.
Built on `src/garden.js` (no restart); tabs Garden / Farm / Workshop / Orders / Cooking / Pets. Placeholders throughout.
- Crops: Sugar Beet (Garden Lv. 3), Berry Bush (4), Apple Tree (6), Pumpkin (8); `give.crop` goes into the barn store
  (`Garden.give`), harvest x Twilight Harvest x the pup's perk. Every seed now carries `lv` (`seedLevel` kept).
- Recipe ladder: every recipe has `lv` (Garden level, `recipeWhy`); new recipes are APPENDED so saved job indices stay;
  the Workshop shows them sorted by level, locked ones greyed with "Garden Lv. N" (`gdShopCard`). Mill flour 1, cornmeal 3,
  sugar 3, malt 6; Bakery bread 2, bun 3, carrot cake 4, berry tart 6, cream puffs 8; Dairy butter 3, cheese 4, cream 5,
  berry yogurt 7, ice cream 9; Weaver yarn 4, scarf 5, mittens 6, patchwork blanket 8; Kitchen potato pie 5, berry jam 5,
  truffle soup 6, apple jam 7, pumpkin soup 8. All goods have `sell`; `Garden.known` (Order Board) only asks for open
  recipes and never for dishes. `goods[id].art` = picture id when it is not `garden-<id>`.
- Cooking: shop `cook` (Cookhouse, Garden Lv. 2, 1,500 gold) in `shopsList` with `cook: true`; ten dishes with `clv`
  (Cooking level), `cexp`, `buff {k, fx, h, text}`: Veggie Omelette ATK +5%, Hearty Stew HP +6%, Cheesy Toast DEF +6%,
  Berry Pancakes Crit +3%, Golden Corn Chowder gold +15%, Scholar's Porridge EXP +10%, Pumpkin Roast DMG taken -3%, Apple
  Crumble Crit DMG +15%, Truffle Risotto DMG +4%, Starlight Feast ATK / HP / DEF +4% (3 h); 2 h each otherwise. Collecting
  a dish adds Cooking EXP (`cookLevel`, `cookNeed` 30 x lv, `cookMax` 15); each level past 1 = `cookPerLv` ATK +6, HP +50.
  `eat(s,id,now)` sets `buffs[k] = now + h` (one per kind, eating again refreshes). `Garden.bonus(s,now)` (lasting +
  active buffs) is added in `stats()` (gear-data.js); `goldMul` multiplies positive gold in `gain()` (app.js); the EXP buff
  is `expBonus`, which `gain()` already reads. Cooking tab: level card, Cookhouse card, Pantry (Eat / Sell); the barn
  pop-up has Eat on dishes; active buffs show as chips under the tabs on every garden page (`gdBuffStrip`).
- Garden pets (`petsList`, `adopt`, `setOut`, `perk(s,key)`): Biscuit the Garden Pup (Lv. 2, 3,000 gold, harvests +15%),
  Marmalade the Barn Cat (Lv. 2, 3,000, workshop / Cookhouse jobs 15% faster, `jobMs`), Clover the Meadow Bunny (Lv. 3,
  5,000, watering cuts 40%), Puddle the Duckling (Lv. 3, 40 prisms, +2 waterings, `waterMax`), Bramble the Hedgehog (Lv. 4,
  8,000, farm goods 10% sooner, `farmMs`), Ember the Fox Cub (Lv. 5, 60 prisms, orders +10% gold). Up to `outMax` 3 are out;
  only pets out give their perk. They stand on the garden picture (`GD_PET_SPOTS`, a container query moves the middle
  one on tall screens) and on the farm map with a gentle sway (`gd-petidle`, pictures, not button faces); a tap opens
  `gardenPetCard` (perk, Pet button with a heart, Send out / Let rest). `resultShow` "Dish cooked!" / "Pet adopted!".
- Optional save fields in `S.garden`: `cook {exp}`, `buffs {kind: until}`, `pets []`, `out []` (subset of pets, <= 3),
  validated in `Garden.valid`; old saves load unchanged (`state()` adds the empty fields).
- Art (image model, style reference = existing garden icons): `art-source/garden/{beet,berry,apple,pumpkin}` (plants),
  `i-<crop>`, 13 products, `cookhouse`, `d-<dish>` x10, `pet-<id>` x6 -> `garden-*` by `scripts/build-garden-art.py [names]`
  (icons 384 px, Cookhouse and pets 512, WebP q95). Chat preview: `garden-*` are in `STORE`. Tests: four PASS blocks in
  `scripts/test.mjs`. CSS block "Sky Garden, second pass" at the end of `stage.css`. Home: active dish buffs show as an
  ivory chip beside the Garden icon (`homeDishBuffs()`, dish icon + time left, up to 3, +n); a tap opens the Cooking tab.

## Sky Garden, no confirmation captions (2026-12-10)
User: "Carrot planted: no such captions". Garden actions that worked show no toast (planted, watered, bed / animal / workshop bought, collected,
fed, started, sold, eaten, pet patted / sent out), and no info captions either ("Hen: Egg basket in 59m", "Still working": the timers already
show it, user: "no mess"); only refusals still say why (not enough gold, nothing in the barn).
No confirmation windows either (same day, user: "Collect instead of Lovely, or let it collect by itself"): a ripe bed, a finished dish
and a delivered order are collected on the tap with no `resultShow` (the barn chips / wallet show the gain). Resource Realms' result button
reads Collect.
Growth stages per crop (same day, user: "a carrot is not a flower; wheat does not grow like that"): every seed has its own sprout and
half-grown picture (`garden-sprout-<seed>`, `garden-young-<seed>`, image-model edits of the ripe plant: grass blades for wheat / corn,
feathery tops for carrots ...), `gdStage`; the shared `sprout` / `young` pictures are no longer used.

## Sky Garden, free choice after every harvest (2026-12-10)
User: "beds 1 and 3 only ever plant wheat; it must be planted by choice". Wheat no longer regrows (`regrow` removed): every harvest empties the
bed, a tap opens the seed list, and its top has a gold "Plant <last seed> again" button (`gdLast[bed]`, shown when that seed is open and
affordable). The dig-up code (`Garden.dig`, `gardenDig`) stays but no seed regrows now. Notes above about wheat planted once are outdated.

## Sky Garden, bigger controls (2026-12-10)
User: "the buttons are very small and hard to pick, and how do I feed the animals". The six garden tabs are equal cells (6 columns,
icon `.gd-te` over label `.gd-tl`, 54 px tall); friends' portraits in Friends' gardens are round 54 px (the name column's flex:1
had stretched them), Water buttons 40 px; the Farm has a feeding hint under the barn chips (`.gd-feedhint`) and a bigger
gold "+ price" tag to buy the next animal. CSS block "Sky Garden" at the end of `stage.css`.

## Resource Realms (2026-11-27)
User: "in that game there are very many different dungeons that each give something", then twelve photos of the
reference's boss halls (World Boss, Personal Boss, Eternal Abyss, Starfall Maze, Archaic Wonder, Genesis Ruins, the
in-dungeon boss list with Anger Point). Own names and art: `src/realms.js` (rules `Realms`, UI below `REALMS_UI`), screen
`realms`; opened from Gameplay -> Material (`realmsList()`), the home Power Up menu, the Dungeons sub-tab "Realms" and
the mode strip at the bottom of every boss hall.
- Eight realms (`Realms.list`), each pays ONE resource: Gold Vault, Crystal Mine, Gem Grotto, Essence Spring (+ synthesis
  from 3F: 1 / 2 / 3 at 3F / 6F / 9F), Starfall Ruins, Seal Sanctum, Beast Lair (Pet Egg from the 4th boss), Wish Garden. Ten floors, FOUR bosses a
  floor (`Realms.boss`: pictures and names drawn in turn from the game's 34 boss paintings `Realms.pool`; need = base x
  1.25^(f-1) x (1 + .1 b)); each boss pays its `share` of the floor reward (`part`).
- Proceed Now (`Realms.run`) spends an entry (or `merge` entries for that many times the loot): Reina fights the chosen
  boss, then focused ones (`toggleFocus`, "Focused" tag), then the rest; bosses above her power are skipped; each defeat
  +`rage` 25, at 100 she leaves. A defeated boss respawns after `respawnMs` 10 min (card timer). First defeat of every boss
  x2; all four once -> next floor (`beat` masks, `best`). A run that defeats nobody keeps its entries. Sweep (`sweep`)
  repeats the best cleared floor. 2 free entries a realm a UTC day, up to 3 more for 30 prisms (Notice pop-up).
  The LAST realm of the progression (Wish Garden, `paid: 4000`) has no free entries (user): each entry of the UTC day
  costs Moon Pearls (the middle currency, see Prism Bazaar), doubling 2,000 / 4,000 / 8,000 / 16,000 / 32,000 / 64,000
  (`price`, `freeOf`, `maxBuy` = `paidMax` 6 a day, user).
- Optional save `S.realms {day, used, bought, best, beat{id:{f:mask}}, dead{id:{"f.b":time}}, focus[], log[]}`.
- Hall (`showRealm`, `.rl-v2`, light): ribbon + wallet, boss on the realm picture, name + Recommended Power, left icons
  Boss Stats / Loot Records / Killing Log (AI kills `aiLog` + hers), right Rewards column ("First ×2" / "Per defeat"),
  Focus, floor tabs 1F-10F, four diamond boss cards (Ready / respawn timer / Too strong / Locked, ×2 mark), Adventurers
  here (AI, `crowd`), Entries +, Merge stepper, gold Proceed Now, Sweep, ?, and the mode strip (`rlStrip`: Guardian Hunt
  + eight realms, red tag = what it gives). The run (`realmRunView`): light Boss List with Rage bar, Reina vs boss, HP
  bar, numbers, "Obtain ... ×n" pills, "Rage is full · leaving", then `resultShow`.
- Guardian Hunt: `dungeonLobby()` (world.js) uses the same hall layout (`.rl-dg`, full screen): tiers as tabs, the five
  guardians of a tier as diamond cards, Boss Info / Boss Roulette / Quests / Party / EXP Trial on the left, rewards column,
  energy chip, Proceed Now (`launchBattle`). Rules unchanged.
- Art (image model): `art-source/realms/` -> `realm-<id>` banners 1536 x 1024 and `realm-hub` by
  `scripts/build-realm-art.py`; chat preview packs `realm-*` into pack-realms. Not built: Home Chest (VIP-bound in the
  reference), cross-server tab, shared rewards. Placeholders throughout.
- Entries / Merge row fixed (2026-12-12, user photo: "the buttons slid"): the empty stock svg inside the round + / - buttons pushed the sign
  off centre and the flex gap split "2 /2"; svg hidden, count wrapped in `i.rl-cnt` (an `em` there is hidden by a global rule). CSS at the end of `stage.css`.
- Hunting hall (`cityHunting`: World Boss / Personal Boss / Eternal Abyss / X-server), light look 2026-12-02 (CSS "Hunting hall,
  light look"): hall painting kept, ivory plates and cards on it, white floor tabs / boss cards, light pills and bar; Boss Stats
  opens as a light card (`huntPopLight()` adds `#modal.hunt-pop`, cleared by `modal()`).

## Economy map and first fixes (2026-11-27)
User: "the hardest part is tying all the updates into a system". A read-only audit of every resource (sources, sinks,
gaps) is published as https://claude.ai/artifact/EjJqhiY7XAFDo6CbmJowst (page source in session scratch). Fixed after it:
- Bugs: Wishing Tree pulls no longer give +10 prisms (`roll` in app.js; its 2,000 exchange now reads "prisms"); guild
  red envelopes of kind wishes pay `S.tickets` (was a dead `s.wishes`); Devour texts say "Maw EXP" (it never paid forge
  essence); Wayfarer's last chest is at 5,500 EXP (the most a day can give; was 6,000); the Dust Shop sells only orbs she
  does not own; the Wish Orb "Star Orb" is now "Comet Orb" (id `star` unchanged; the summon currency keeps "Star Orb").
  The test gift is debug-only (`?debug=1`), as before.
- Daily rewarded runs: Castle Defense, Dragon Merge, AI Spar, Crownfall Vale and Jungle Trek pay only `RUN_DAILY` 2 runs a
  UTC day each (`runTake(game)`, `runsLeft`, optional save `S.runs {day, n{}}`, `validRuns`); later runs are practice
  (`PRACTICE_NOTE` in the result). A Crownfall level won for the first time always pays.
- Sinks: every Gear Crafting step also takes enhancement crystals (`gearRanks[].mats.stone` 30 ... 500); a guardian win
  pays `EMBER_TO_STAR` 5 star shards instead of 10 ember shards once the Ember Drake has 6 stars (`victory`); spare
  Spirit Marks trade for Star Orbs in the Mark Shop (`markOrbRate` r 10 / e 4 / s 2, `markToOrb`, `markTrade`).
- Step 4 (sources): Moon Chest gear is Purple, Winged Chest gear Orange (+1 tier), Armourer's Crate Orange (`give.rank`
  read by `useBagItem`); Essence Spring pays synthesis from 3F (1 / 2 / 3 at 3F / 6F / 9F, per boss share).
- Step 5 (shops): each shop has a speciality (`sig`, cheaper, bigger weekly limit, "★" on the card): Contest medals =
  Armourer's Crates + Seal Satchels, Cloud tokens = Moon / Winged Chests; Wayfarer (frames, bubbles, vouchers), Wish
  Market (rite tickets, orbs) and Guild (materials, level-gated) already had their own. Contest and Cloud shops now have
  weekly limits (Monday 00:00 UTC; `wareLeft`, `wareTake`, optional save `S.shopWeek {week, b{"contest|cloud:id":n}}`,
  `validShopWeek`). The Cloud Shop pop-up is a light card now (`bw-pop cl-shop`).
- Still open: festival tokens / Garden EXP / Lagoon points only open thresholds; prices are not compared across shops.
- `scripts/test-trail.mjs` was already failing before these changes (welcome tickets assertion); not investigated.

## Prism Bazaar and Moon Pearls (2026-11-27)
User photos of the reference's top-up store (Top-up, Daily Pack, Double Rebate / MegaPack, Ticket tabs) and its three
currencies (gold, blue diamonds, purple premium); user agreed to a middle currency. `src/topup.js` (rules `Topup`, UI
below `TOPUP_UI`), screen `topup`, opened by the home "Top-up" promo icon.
- Moon Pearls (`S.pearls`, optional, validated in `valid()`; header wallet chip `#pearls`, icon `ui-pearl`): the middle
  currency like the reference's blue diamonds. Sources: gift with every prism pack (x`pearlsPerPrism` 100), Wayfarer task
  claims (Silver 300 / Gold 500 / Diamond 800, `Trail.tiers[].give.pearls`), every dungeon guardian (`guardianPearls`
  100 since 2026-12-11, `endBattle`), weekly packs and caches. Sinks: the last realm's entries (Wish Garden), rite tickets
  (`pearlSwap`, `pearlTicket` 100 pearls a ticket, Tickets tab).
- Real money buys PRISMS only; packs carry tickets only as a bonus. Payment is NOT connected: every price opens an info
  card (`topupAsk`); `Topup.grant(s,id)` pays a pack for the day it is. Tabs: Prisms (7 packs 60 ... 6,480 for
  EUR 1.09 ... 104.99 + pearl gift, first buy of each x2), Weekly Packs (`weekly`: 5 packs with value, struck price and
  weekly limits 4/4/2/1/1, Monday 00:00 UTC), Triple Treat (`caches`: Bubble / Frame / Mount Cache with a random chat
  bubble, avatar frame or a mount she lacks, "Rebate 1000%", once a week each; all three = Grand Rebate items;
  "all three" bundle `cacheAll`), Tickets (pearls -> rite tickets, link to the Secret Shop ticket packs).
- Bazaar Coupons (a prepaid real-money balance like the reference's Universal Ticket tab) were built and REMOVED the same
  day (user: "I don't think we need these; why would we?"): they only serve the store's payment fees. `S.coupons` and
  `S.topup.spent` still validate for saves from that build. The pearls -> rite tickets swap sits at the bottom of the
  Prisms tab; the store has three tabs.
- Stone Pack (2026-12-11, user photo of the reference's "Dark Gold Stone · Great Value 1000% · Get All Rewards for 7 Days · Recover Now
  EUR 3.19" with Last Period / 2 Periods Ago cards): Prism Bazaar tab "Stone Pack" (five tabs now): this week and the two before it
  (`Topup.stonePack.back` 2), each once, EUR 3.19 = 7 Synthesis Stones + Sky Gem 25, Forge Essence 25, Crystals 250, Awakening Crystal 7,
  Aurora Set Stone 7 at once (`stoneWeeks`, `stoneGrant`). Payment NOT connected (`stonePackAsk` info card; `?debug=1` Test purchase =
  `stonePackPay`, via `cuPaid`). Optional `S.spack` [weeks bought] (`Topup.stoneValid`). Placeholders.
- Optional save `S.topup {week, bought{id:n}, first[], rebate}` (`Topup.valid`).
- Top-up Fest (user photos of the reference's FestEvent Top-up, 2026-11-27: "reward those who pay, not only with extras"): first
  tab of the store and its own home promo `festTop`. Single Top-up (one purchase of at least EUR 1.09 / 5.49 / 10.99, 3 times each),
  Multi-Day (festival total 20.99 ... 255.99) and Daily Top-up (today's total 1.09 ... 345.99, 00:00 UTC) rows of pearls,
  set stones, awakening crystals and chests (`Topup.festSingle/festMulti/festDaily`, `festRecord` from `grant`, `festClaim`,
  `festDue` = the promo's red dot). Festival `festDays` 6 UTC days. Optional `S.fest {p,sn,sg,m,mg,d,dc,dg}` (cents,
  `festValid`). Payment is NOT connected, so progress stays at EUR 0. Second part (user photos the same day): sub-tabs MegaPack
  (any top-up: exclusive avatar frame + materials, `megaClaim`), Fortune (days with >= EUR 1.09, 1-5 days, `fortuneClaim`),
  Double Fortune (two tracks EUR 6.59 / 15.99, a reward per day 1-6 + an end row, `doubleClaim`), Top-up Meow (festival total
  steps `meowSteps` give paws; a paw draws a random share of a 9,683-prism pool, the 17th draw empties it, `pawDraw`), Lucky
  Kitten (single top-up >= EUR 10.99 gives a paw, 3,888 pool, 9 draws), Lucky Roulette (a single top-up of a tier gives a
  spin, `wheelSpin`: tier prisms x 1.1-2.1, odds `wheelOdds`; Lucky Star news = AI lines + her spins). Extra optional
  fields in `S.fest` (`festFill`, validated). Rebate prisms are a bonus on real-money prism packs (allowed by the rule). A Patron (VIP) level system was offered, not built.
- Lottery cats, second look (2026-12-06, user photos of the reference's Top-up Meow / Fortune Cat / Lucky Roulette / Lucky Star):
  painted original cats (image model: lilac prism cat for Top-up Meow, ginger kitten for Lucky Kitten; `art-source/topup/cat-*.webp`
  -> `topup-cat-meow/kitten` 1024 by `build-topup-art.py`) with a speech bubble, the pool counter, "N draws left" + Obtain Chances
  (`festChances(kind)`: every step with progress, Top up / Paw earned), gold Draw. Lucky Kitten now pays one paw per STEP of a single
  top-up (`kittenSteps` 1.09 ... 345.99, best single top-up in optional `S.fest.ks` cents; was: every top-up >= 10.99). Roulette rows
  carry prism piles, Skip (localStorage `wow-fest-skip`) skips the spin; Lucky Star has Server-wide News / My News tabs (`festNews(tab)`).
- Lucky Roulette odds by tier (2026-12-06, user: "the best is EUR 10.99 for 680 prisms, it gives double; all the others less"):
  `wheelTiers[].best` (EUR 10.99) uses `wheelOddsBest` (1.8 / 1.9 / 2 / 2.1 = 10 / 15 / 70 / 5 %), every other tier `wheelOdds`
  (1.1 / 1.3 / 1.5 / 1.7 = 20 / 60 / 14 / 6 %); bonus rounded up; EUR 1.09 tier 1 spin. Gold "Up to 2.1x · best rebate!" tag,
  rules pop-up `festWheelRules`, AI Lucky Star lines follow the same odds.
- Weekly packs stay weekly (user 2026-12-06: "the only thing that matters there is that EUR 1 and 5 give double prisms"):
  w1 / w2 `prisms` 60 / 300 with `double` = 120 / 600 (they were 120 / 600 doubled again = 240 / 1,200 by mistake); the card
  shows a "Prisms ×2!" tag and "60 -> 120" (`.tp-dbl`).
- Weekly Packs tab is a staircase (user: "лесенкой"): all five packs side by side, bottoms on one line, each a step
  taller (`.tp-wk1..5` min-height in cqh) with a growing prism pile (`topup-pile-2..6`); price buttons are light gold
  pills, not the painted plate (user: "rusty").
- Art (image model): `art-source/topup/` (pearl, seven prism piles, three caches, banner with an original arctic-fox
  shopkeeper girl) -> `ui-pearl`, `topup-pile-1..7`, `topup-cache-*`, `topup-banner` by `scripts/build-topup-art.py`;
  the chat preview packs `topup-*` into pack-realms. All numbers are placeholders.

Dragon Merge has TEN eggs (2026-12-12, user: "8 eggs is too easy for Emilio, he finishes in about 7 minutes; harder, or levels up to 9-10"):
Starfire egg (8) and Rainbow crystal (9) sit between Dragon heart and the hatching Celestial dragon, which is egg 10 and the finale
(`EGGS` in app.js, radii 20 ... 106 so all ten fit; merge / finale read `EGGS.length`). Each tier needs twice the merges, so a full run
is about four times longer. Art: image model (old sheet as style reference, `art-source/merge/eggs-new.png`), atlas `merge-eggs` 4 x 3 of
512 by `scripts/build-merge-eggs.py` (old sheet kept as `art-source/merge/eggs-v1.webp`); the egg journey row has ten columns.

Dragon Merge run length (2026-12-12, user: "half an hour is too long for him, 10-13 minutes is enough"): ten eggs stay, but the dropped eggs rise with the best egg made (`MERGE_DROP_STEPS`, `mergeDropTier(g)`, `g.top` set in `mergePair`): Dewdrop..Moon egg at first, Sky pearl..Blossom from the Aurora egg (5), Moon..Blossom from the Dragon heart (6). Estimated ~95 drops = ~12 min (8 eggs was ~55 drops = 7 min).

Dragon Merge Drop egg (2026-12-12, user photo): the painted `ui-btn-gold` plate stretched over the wide button showed a cut gold sweep; it is
the CSS pale gold pill of the main buttons now (CSS "Dragon Merge Drop egg" at the end of `stage.css`).

Dragon Merge ending (2026-12-08, user: "why is the 8th egg not shown, two level-7 eggs merged and that's it"): merging two level-7 eggs used to call
`endMerge(true)` at once. Now `mergePair` sets `g.finale` (2.6 s): the Celestial Dragon egg stays on the board with a burst and "CELESTIAL DRAGON BORN!", drops are blocked
(`g.cooldown`), the overflow loss is off, and `updateMerge` ends the run as a win when the clock reaches `g.finale`.
Result (same day, user: "show the reward at the end, not just a reset"): `endMerge` opens the shared `resultShow` (stars 3 for the win / 2 at 1,500 points / 1 at 500, counting points, Gold / Wishes / XP tiles, gear reward, Play again / Mini Games) instead of the old plain pop-up.

## Mini Games hub (2026-11-23)
User: "all games in one place, names on the main field, not hunted through sub-tabs". The bottom-nav tab is called
Mini Games; `games()` in `app.js` draws `.mg-hub`: one tile per game from `MINI_GAMES` (cover, name, line, best
result; a tap opens the game), 4 columns (3 on tall screens), no sub-tab strip on that screen (hidden in CSS). The old
portal layout is kept as `gamesOld()` (unused). A new game only needs a row in `MINI_GAMES`.
The hub is full screen (user: "why so many sub-menus"): no app header, bottom nav or Menu pill; its round `data-back`
button (`.mg-back`) goes to the home screen (CSS `body[data-screen=games]` at the end of `stage.css`). The hub is a narrow
centred column (at most 560 px): a wide event banner for the first `MINI_GAMES` row (Lagoon Gala: three party pets,
time left, Play; `.mg-event`), an "All games" divider, then the other six games in a 3 x 2 grid (user: "arrange them
more interestingly"). Short windows use flatter covers so everything fits 590 x 690.
Home screen (user circled the separate game icons: "put all mini games into one Mini Games icon"): Fishing, Harvest
Pairs and Lagoon Gala icons are gone from `.city-extra`; one larger `.city-minigames` icon (painted tent,
`art-source/ui/minigames.webp` -> `comp-minigames-icon` by `build-ui-icons.py`) opens the hub. Isle Expedition and
Cloud War stay (not mini games). Fishing came back as its own icon (user: "it is daily, by time"); the four icons
sit in one row (`.city-extra` 4 columns, 34% wide).
Mini Games moved to the bottom-left corner beside the chat strip (2026-11-28, user; `.city-minigames.corner`, outside
`.city-extra`, which has three icons again), and the Challenge icon (`.city-reward`) is bigger. Then (user circled the three: "about the same size and
visibility"): Garden, Challenge and Mini Games are one even column of equal boxes (15% x 9.6%, same picture height and
caption style; rule block "one even column" at the end of `stage.css`).

## Fishing cleanup and anglers (2026-11-23)
User circled the app's sub-tab strip and bottom nav on the fishing screen ("clutter, keep only the fishing; not just a
rod - show Reina and the other bots"). The fishing screen is full screen now (CSS hides the app header / nav / footer;
the page's own "Mini Games" button goes back). In `fishing.html`: Reina sits on a pier at the left (`comp-fish-reina`,
image-model edit of `leaflight/master.png`) and her line runs from the painted rod tip to the float (`drawLine`, tips in
`ROD`); three AI anglers (`comp-fish-folk-1..3`, the first three Daily Cup `anglers`, name tags "AI") fish on the far
shore, and when one of their scheduled cup catches comes due a small pop shows the fish and weight (`folkCatches`).
Each angler is cut from the sheet as the region joined to its own figure (`grow()`; plain thirds carried slivers of the
neighbour, user circled them) and has a thin line from its rod tip to its float. On tall portrait screens Reina is
capped at 50vw so her rod does not cross the anglers.
Art via `parent.artPath` (packed art in the chat preview). Sources `art-source/fishing/{reina,folk}.png`, built by
`scripts/build-fishing-anglers.py` (prints rod tips). Narrow windows get a compact header and a taller lagoon.
Painted lake (user: "draw the water more beautifully"): `.lake` under the lagoon and the controls shows
`comp-fish-water` (image model, `art-source/fishing/water.png`, same build script), faded into the shore, with drifting
sun glints and rings spreading from the float; the old dark gradients were removed. Then calmed (user: "not motley,
not messy"): glints off, one soft ring, the picture desaturated, slightly blurred and under a teal veil.
Tackle shop (user: "don't show the pendulum until fishing starts; show buying worms and feed here, like the game
photos" - those photos are not in this session's history): the dial is hidden while `data-phase=idle`; instead
`#tackle` offers Bait Worms (200 gold, +1 cast after the 10 free ones; a cast past the limit takes a worm) and Fish
Feed (300 gold for 3 portions; a cast with feed picks species with exponent 1 instead of 1.7 and heavier weights).
Optional save field `S.fishTackle {worms, feed}` (validated in `valid()`); the iframe reaches the live save through
`fishSave()` in `app.js` (`S` is a `let`, not a window property). Icons `comp-fish-tackle` from
`art-source/fishing/tackle.png` (`build-fishing-anglers.py`). The "‹ Mini Games" pill is now the painted round back
icon (`ui-back`, user crossed the pill out). Smoother pendulum: `response` 6, `tapDistance` .045, a held arrow eases in
(`holdVel`), calmer drift and green band (a simple bot still lands every fish). No jerks on cast / Cast again: the
tackle shop and the dial share one footer grid cell and cross-fade, `.controls` has a fixed height (footer never moves),
arrows fade in, and `castFlight()` flies the float from the rod tip to the water on an arc with a splash ring.
Fishing is its own content (user): the round back button goes to the home screen (it was hidden for a
moment, the user asked for it back), the lift of the arrows applies only while reeling (the Cast button used to jump up during the
wait), the catch % chip fades in, and Fishing is no longer in the Mini
Games hub or the games sub-tabs (its own home icon stays). While reeling the arrows are lifted beside the dial's horns (`placeArrows`: a transform only, footer unchanged).

Fishing at set hours (2026-12-04, user: "fishing 1 or 2 times a day, by time, not always"): open twice a UTC day for an
hour, `FISH_TIMES` [[12,13],[22,23]] in app.js (`fishWindow`, `fishTimes`; the evening hour = Moonlit Fishing, rarer fish).
fishing.html reads them from the parent (fallback copy): outside a window a light "The lake is resting" card with both
hours in local time and a countdown, Cast disabled (greyed), tackle shop still open; a pill under the title says open /
closed and the time. AI Daily Cup catches fall inside the windows (`cupAt`). Home Fishing icon badge "Open · 40m" /
"in 6h 50m" (`fishBadge`, refreshed every 30 s). The 10 free casts a day are unchanged. Placeholders.

Fish Journal entry back (2026-12-16, user: "where is the gallery where we collect all the fish?"): its only door was the old bottom bar's
Cards tab, removed on 2026-12-04 with the whole v301 bar. Now the home drawer has "Cards" (opens the Wonder Album since the same day; painted card album `drawer-cards`, image model,
`art-source/cards/icon.png`, `build-guide-art.py cards`) and the lake's "Fish cards" button (was "Fish basket" with a pop-up pointing at the
missing tab) opens it (`WonderFishAlbum.open('')`); back from the book returns to the lake when opened there (`cardsBack`, `returnToMenu`).
User wants this grown into a card album (collectible cards from several places, small stats each).

## Wonder Album (2026-12-16)
User photo of the reference's card record (a book of card sets on side tabs, nine cards a set, levels, Ascend with a copy or universal
cards, set activation, Resonance; "like football stickers or Hot Wheels: each card drops somewhere and gives a few stats"). Own names,
numbers, layout. `src/album.js` (rules `Album`, UI below `ALBUM_UI`, CSS "Wonder Album" `.al-*`), screen `album`; the drawer "Cards" opens it
(red "!" = `Album.due`: a spare copy can ascend; the drawer now shows `cityDue(icon)` for every item).
- Five sets of nine (`Album.sets`), card art = existing paintings: Guardian Legends (the nine named bosses, ATK + ARP) and Elder Guardians
  (guardian-t7..t15, HP + DEF) drop from guardian wins and Boss Sweeps (`drop(s,'guardian',id)`, 20%: that guardian's card, else a random
  one); Titans of the Wild / Elder Titans (titan paintings) from Tomb Searching chests (Mossy Wing / Front Court vs Grand Hall and up, 25%,
  `Titans.open`); Garden Friends (farm animals + garden pets) from Sky Garden harvests (8%, `Garden.harvest`). Tab "Moonwater Fish" opens
  the Fish Journal (back returns to the album, `cardsBack`).
- First copy = Lv. 1; Ascend = one more copy, or `wildCost` 5 + lv/2 Wonder Cards (universal, counter `S.album.w`: guardians 1.5%, Daily
  Must-Do 300 chest 2); max Lv. 30. Rows rare / epic / legendary (purple / orange / red frames, stats x1 / 1.5 / 2.2). Set tier = lowest
  card level / 3 (T1-T10): ATK% / HP Bonus +.3 a tier. Resonance: every 20 card levels in the album = All Stats +.05%. Study = rules.
- Guardian victory window shows the card tile ("New!" / "+1"). Optional save `S.album {l, c, w, n}` (`Album.valid`). Placeholders.
- Eight more sets the same night (user: "many different tabs, they drop and people collect them; you can draw them"), thirteen in all;
  seven PAINTED by the image model as one 3 x 3 sheet each (every cell its own coloured background; `art-source/album/<set>.png` ->
  `album-<set>-<0..8>` by `scripts/build-album-art.py`; cards with `full` fill the frame): Celestial Maidens (Star Rites pulls 3%), Dragon
  Era (Resource Realms / gear hall runs 10%), Sky Phantoms (Cloud War carnage, Cloud Hunt 10%), Festival Spirits (featured mini game, Pet
  Siege, Twin Mirage 20%), Guild Chronicle (guild sign-in / Beast / War, Ally Help 20%), Adventurers' Hall (Sky Arena, Sky Contest 15%),
  Ancient Relics (Gear Hunt draws, Material Dungeons 6%); Pet Gallery uses pet paintings (Pet Summon draws 5%). They roll from `trailTick`
  keys (`Album.tick`, set field `tick`). Set tabs scroll. Chat preview: `album-*` in STORE.
- Second look (same night, user photos + video of the reference's book: several pages per tab, grey uncollected cards with "Obtain",
  an egg -> hatchling -> dragon line, fish as cards): side tabs are `Album.tabs` (Guardians, Ancient Titans, Celestial Maidens, Festival,
  Adventurers, Guild Chronicle, Dragon Era, Sky Phantoms, Ancient Relics, Garden Friends, Pet Gallery, Moonwater Fish); a tab with two
  sets shows page chips under the cards (`albumPage`). Not collected = greyscale + "Obtain: <set hint>". New painted set Dragon Nursery
  (`dn`: sun / tide / star families, rows = egg, hatchling, grown dragon; EXP Forest runs and Resource Realms 10%), page 1 of Dragon Era.
  Ascend costs rise: `copyCost` 1 copy a level to Lv. 9, 2 to Lv. 19, 3 after; Wonder Cards `copyCost` x (4 + lv/2). Moonwater Fish tab =
  the Fish Journal as card pages (nine a page, pager, count caught, stat per catch, "Fish card" opens the journal, "Go fishing").
- Third look (2026-12-17, user: "a carrot grown in a minute should not just drop a card; plant 10, then a card"; colours by strength;
  photos of the reference's Universal Gallery Card and its SVIP 9 Exclusive pack with a pink card + 50 universal cards for 1888 / 19420):
  cards come for DEEDS: every `every` counted deeds of a set (set field `what`: 30 pulls, 20 summons, 8 harvests, 5 tomb chests ...) give
  the set's lowest-level card (`bump`, `lowest`, counters `S.album.k`); a guardian card = 3 wins over THAT guardian, then a copy every 5
  (`firstWins`); random luck stays as a small bonus (`odds` x `bonusMul` .3). A bar under the cards says "Next card: 12/20 pet summons ->
  Bloomwing" (`albumNextLine`). Colours: rows Blue / Purple / Red (`rarMul` 1 / 1.68 / 3.36), Pink x5 for the new painted set Starlit Muses
  (`pk`, tab "Starlit Muses", also DEF +0.2% each): bag items `museCard0..8` (use = activate / +1 copy) in the SVIP 7-15 Exclusive Benefits
  packs (one each) with `wonderCard` x50. Wonder Card is now a bag item (`forge-wonderCard`, image model, `build-album-art.py wondercard`;
  old counter `S.album.w` still counts). Fixed: an Ascend by Wonder Cards read only the old counter.
  Each muse has its own stats like the reference's SVIP 9-14 cards (Demon Girl DEF / HP, Dragonmaid ATK / ARP, Green Elf, Mermaid, Medusa
  DMG Bonus): card entries carry [art, name, stats, percent line] (`statsOf`, `pctOf`), defence and offence in turn, rising with the SVIP
  level (Rose Harpist HP Bonus .1 ... Dream Weaver DMG Bonus .5, Celestial Empress All Stats .5); packs give 50 / 60 / 80 Wonder Cards
  (SVIP 7-9 / 10-12 / 13-15); the bag card lists the activation stats.

- Collector (2026-12-17, user: "лишним не будет"): a full set (all nine cards owned) gives a one-time Set Reward claimed by hand (gold
  "🎁 Set reward" in the set head, or the Collector list: 10 Wonder Cards + 3,000 Moon Pearls + 20 prisms + Moon Chest; pink set 50 Wonder
  Cards + 100 prisms + Winged Chest; `setGift`, `claimSet`, `S.album.g`) and ATK / HP Bonus +`setPct` .5% for good. Bottom button "Collector"
  (`albumCollector`): milestones over full REGULAR sets (`miles` 3 / 7 / 14, Wonder Cards + prisms + Winged Chests, `claimMile`, `S.album.m`);
  7 = title Album Curator, every set = title Grand Collector + All Stats +`grandPct` 2% for good (titles check `Album.fullCount`; painted marks
  `mark-curator` / `mark-collector`, title-marks atlas 4 x 7 now full). Spare copies (past what a card needs for Lv. 30, `needTo`, `spare`) trade for
  Wonder Cards `spareWild` 3 each (pink 10): "n spare → +w" in the card panel, "Exchange all" in Collector (`trade`, `tradeAll`). Red dots follow.
  Placeholders.

Fish Journal light (2026-12-02): the tabs, page buttons and Back to cards inside `fish-journal.html` (its own styles; stage.css
does not reach the iframe) are light gold, the book frame gold, the card picture's backdrop pale sky.

Open all day for now (2026-12-10, user: "Emilio wants to play fishing, make it available, for now without the time limit"): `FISH_ALWAYS`
= true in app.js makes `fishWindow` always open (badge "Open", lake pill "Lake open"); Fishing on the Level road is Lv. 1 (was 8).
Set `FISH_ALWAYS` false (and lv 8) to bring the two daily hours back.

## Pet Siege event (2026-11-23)
User sent twelve photos of the reference's pet siege (no text). Home promo "Pet Siege" opens screen `siege`
(`src/siege.js`: rules `Siege`, pure, `node scripts/test-siege.mjs`; UI below `SIEGE_UI`; loaded by `scripts/test.mjs`).
- Moonwing (Reina's faction, ally) vs Sunmane (enemy) for 7 UTC days from `Siege.anchor`. Map (`comp-siege-map`): five
  cities (`Siege.cities`, positions are % of the picture, placed with `50% + (y-50)*1.5cqw` because the map is
  width-fitted) with HP segments for their five defenders. City hall (`comp-siege-hall`, height-fitted, pedestals
  `Siege.spots`): castellan + four guards, AI adventurers; each has a deterministic lineup of five familiars and a CP
  scaled from Reina's top-five pet ATK at event start (`v.base`, `Siege.defender`).
- Defensive lineup pop-up -> Offense Formation (`siegeForm`: up to five owned pets, Quick deploy; a pet may attack once
  per UTC day, `v.used`) -> automatic battle (`siegeGo`, DMG Stats, countdown, Skip) -> result (`siegeResult`).
  Points = % of HP taken + 10 for breaking (`Siege.attack`); defender HP stays down for the week.
- Bottom bar: Rules, Report (last 20 attacks), Reward Preview (rank rewards paid by `siegeState()` when a new week
  starts), Siege Quest (three daily quests), Point Rewards (50 ... 800), Rankings (40 simulated AI). Faction points =
  hers + simulated ally AI (`Siege.allyAi`). Optional save field `S.siege` (`Siege.valid` from `valid()`).
- Art (image model): `art-source/siege/{map,hall}.webp` by `scripts/build-siege-art.py`. Placeholders throughout.
- Reward tabs (2026-11-24, four more photos of the reference's Reward Preview): four factions take part
  (`Siege.factions`: Moonwing hers, Sunmane the enemy, Tidefin and Stormhorn simulated; `factionPoints`, `factionRank`).
  Reward Preview (`siegePreview(tab,fac)`) has Individual Points (one page per final place of her faction, "Now" on
  the current one; counts scaled by `factionMul`, `scaled`), Faction Ranking (`factionRewards`, paid to every Moonwing
  member at the end on top of the personal reward) and Daily Reward (`daily.win` / `daily.lose`: each UTC day her faction's
  battle against Sunmane is won if the simulated ally share plus her points that day reach the enemy's, `dayScore`,
  `dayWin`; `Siege.roll` returns `daily` once when the day turns and `siegeState()` pays it). Personal tiers are
  1 / 2-3 / 4-10 / 11-999. No new save fields.

## Blossom Vow event (2026-11-24)
User sent photos of the reference's couple event (all tabs; "make it look close to the photos"). Own names and art.
Home promo "Blossom Vow" (`cityGroups[1]`, icon `comp-vow-icon` with the event's time left, `vowLeftLabel`) opens
screen `vow` (`src/vow.js`: rules `Vow`, pure, `node scripts/test-vow.mjs`; UI below `VOW_UI`; loaded by
`scripts/test.mjs`). Full screen, the blossom-tree / red-carpet / rose-arch backdrop on every tab, big glossy title,
ribbon, countdown pill, "My Point" chip, wallet (gold, prisms, heart crystals), bottom nav with five painted icons and
the round back button. Tab in `vowTab`; the room's class is `vw-tab-<tab>` (do not reuse `vw-venue` etc. for it).
- Rules: event = 2 UTC days from `Vow.anchor` (`eventDays`, user 2026-11-25: "Blossom Vow only 2 days"; repeats). She bonds with ONE AI friend or guild member per event
  (`Vow.bond`; Searching Partner pop-up `vowFindPop`: Friends / Nearby / Guild / Cross-Server, the AI accepts after a
  moment, `vowInvite` -> `vowAccept`). Gifts (`Vow.gifts`): Red Rose 120, Blossom Ring 520, Heart Rosebox 1314
  intimacy, Love Lock EXP 29 / 99 / 199. `Vow.send` (Send Oath pop-up `vowSendPop`: three cards, 20-char message,
  recipient select, count; item card `vowItem`): intimacy goes into `S.social` hearts (`WonderGear.socialGiftHearts`),
  Love Lock EXP into a lasting level (`lockLevel`, stats `lockStats` per level through `Vow.bonus` in `stats()`).
  Bond Points (team score `Vow.score`) only from gifts inside the team and only when mutual: x2 of hers + the AI
  partner's return gifts (deterministic: the first send of a day is always answered, later ones by `replyOdds`).
  Gifts to other friends give no points. Points, Oath Goal and purchase limits reset at 00:00 UTC; the day's ranking
  closes at 21:00 UTC (`closeHour`; the score freezes, `frozen`) and pays ONCE (`Vow.roll` returns `due`, `paid`):
  `vowState()` mails the bag-item part ("Blossom Herald", `WonderGear.mailGift`) and puts roses / rings / boxes /
  heart crystals straight into `S.vow`. Board (`Vow.board`): 20 couple slots, 1-3 need 10,000, 4-20 need 1,314,
  20 simulated AI couples "Name ♥ Name" (AI), her couple "Reina ♥ <partner>"; "Reach 520 pts" pays participation.
  A No.1 finish gives +15% XP the next UTC day (`Vow.buffOn`, added in `gain()`). +3 free roses a day.
- Tabs: Blossom Vow (main: Reina on the carpet, ranking list with winged badges 1-3, Ranking Reward gift, Searching
  Partner / Send Oath, sub-tabs Partner Bond `vowBond`, Bond Transfer (coming soon), Bond Gift shop `vowShop` (roses
  for gold, rings / boxes for prisms or heart crystals), Bond Reward = `vowRewards`); Oath Goal (520 / 1314 / 5200 /
  13140, Claim / Claimed / "Missed target" stamp after 21:00); Oath Ceremony (shrine, four prism packs with daily limits
  and "N% off!" badges, `Vow.packs`, `vowBuy`); Oath Test (parchment, drop preview; dungeon guardian wins drop a rose
  and sometimes a ring / box, up to 10 a day: `vowDrop()` from `endBattle` in `world.js`); Oath Witness (couple
  picture, four cards, Enter the Venue: `vowVenueView` / `vowVenueStart`, 25 s of falling bouquets, a tap catches one
  for a rose or heart crystals, 12 prizes a day, 24 during the 21:10-21:30 ceremony window). Rules pop-up `vowRules`
  (five lines). "Oath sent" moment: `vowBurst` (heart, petals, numbers, the partner's return gift). Sending also counts
  the daily "flower" quest (`trailTick('flower')`).
- Optional save field `S.vow {period, day, partner, bond, pts, back, sends, frozen?, gifts{rose,ring,box}, crystal,
  lock, goal[], buys{}, drops, venue, paid, last{day,rank,score}, buff, log[]}` (`Vow.valid` from `valid()`).
  Nothing is sold for real money (prisms, gold and heart crystals only).
- Art (image model): `art-source/vow/{bg,icons,badges,nav,shrine,couple}.webp` -> `comp-vow-bg`, `comp-vow-icons`
  (4 x 2: rose, ring, box, lock, crystal, point token, badge, bouquet = `Vow.icons`), `comp-vow-icon`,
  `comp-vow-badges`, `comp-vow-nav` (3 x 2), `comp-vow-shrine`, `comp-vow-couple` (Reina from `leaflight/master.png`
  as reference + an original young man) by `scripts/build-vow-art.py` (+ AVIF copies). Atlases are CSS variables set
  on the page root by `vowArtVars()` so pop-ups can use them. Hosted bundle 32,868,350 bytes (~686 KB spare).
- Polish (user: "nav labels cut off; unclear the ranking scrolls; too many button styles; Reina blends in"): the
  ranking is a framed board `.vw-board` (header "Today's couples · Swipe to see all N", visible scroll bar, a fade and a
  bouncing ▾ until the end, `vowListScroll`; her couple pinned in `.vw-mine`); one button family (gold painted plates
  for actions incl. pack prices, violet painted plates for the sub-tabs, gold-rimmed round discs for ? and Back); nav
  labels wrap to two lines; Reina has a soft light behind her, a white rim and a deeper shadow.
- Pop-ups, second look (user: "the partner must be the opposite sex; make the pop-ups stylish and professional"):
  `socialFolk` entries carry `sex` ('f' / 'm'); only men (`VOW_PARTNER_SEX`, `vowMen`) appear in Searching Partner
  (Friends = male friends, Guild = male members, Nearby = every other male AI, Cross-Server empty) and as Send Oath
  recipients; `vowInvite` refuses others. Both windows are `.vp` cards (CSS "Blossom Vow pop-ups, second look"): ribbon
  head with petals, Reina ♥ partner portraits, cards with a portrait in a gold ring, intimacy hearts and a tagline
  (`VOW_TAGS`), segmented tabs, painted gift cards with a tick, a lined note field, a stepper and a gold Send button that
  names the points it earns.
- Sub-tabs as pop-ups (user: "some say coming soon, some change the page; make them consistent"): Partner Bond
  (`vowBondPop`: pair, intimacy hearts, Love Lock bar, stats, Send the Oath), Bond Transfer (`vowTransferPop`,
  `Vow.transfer`: once per event week, 30 heart crystals or 120 prisms, `transferCost`; today's points stay, the new
  bond starts at 0; optional `S.vow.moved`), Bond Gift (`vowShopPop`, `vowBuyPop`) and Bond Reward (`vowRewards`), all
  `.vp` cards (`vpHead`, `vpPair`). The old full-page Bond and Shop views are gone (`vowGo('bond'|'shop')` opens the pop-up).
- Softer (2026-11-30, user: "too red"): a light, less saturated veil over the art (`.vw-room::before`, backdrop
  saturate .55), the Oath Witness photo less saturated, and a light blossom-glass bottom bar with plum labels (CSS "Blossom Vow, softer" at the end of `stage.css`).
- Not done: a real parade with other couples, blessings / wishes in the venue, the reference's outfit
  and weapon-skin rank prizes (rewards are gifts, crystals and bag items), Nearby / Cross-Server players (nobody there).
  All numbers are placeholders.

## Mini game rotation (2026-11-23)
User: "all these mini games except fishing take turns, each runs 2-3 days, then another; rankings go by them".
`ARCADE` in `app.js` (next to `MINI_GAMES`): one featured game every `ARCADE.days` (3) UTC days from `Party.anchor`, in
the order `ARCADE.order` = Lagoon Gala, Jungle Trek, Crystal Cascade, Harvest Pairs, Dragon Merge, Castle Defense
(Crownfall Vale is a campaign, not in the rotation). Castle Defense ranks by TIME (user: "reach a set number of points
in less time"): each defeated enemy gives 10 x its wave points (boss 200, `defensePoints`), the clock (build time
between waves included) stops at `DEFENSE_TARGET` 1,000 (`defenseTarget`, optional `S.defenseBest` seconds); Score and
Time are in the vitals bar. The hub's banner shows the featured game (time left, best, rank,
Play, Ranking pop-up `arcadeRanks`) and "Up next". Runs of the featured game count (`arcadeScore`, called where each
game saves its best); optional save field `S.arcade {slot, game, best, at}` (`ARCADE.valid`). When the turn ends
`arcadeState()` pays rank rewards (`ARCADE.ranks`) into the bag; AI field per game in `ARCADE.field` (`scale`; Pairs and
Castle Defense are times, lower is better). Lagoon Gala is open only on its own turn (`arcadeOpen`, `partyClosed()` says when it returns);
its own event is now 3 days (`Party.eventDays`), so its ranking, Tide Treasures and rank rewards follow the turn.
Own names (user: "we need our own names"): Heavenly Gifts -> Tide Treasures, Advanced benefits -> Pearl Pass,
Heavenly gifts -> Coral Crown.

## Star Rites gacha (2026-11-23)
User: "can we make a gacha?" then shared her ChatGPT chat about the reference's gachas (read through chatgpt.com, now
allowed in the environment) and said "our own names, great prizes". `src/rites.js` (rules `Rites`, pure,
`node scripts/test-rites.mjs`; UI below `RITES_UI`; loaded by `scripts/test.mjs`), screen id `rites`; the home promo
that said "GodGacha" (a reference name) is now "Star Rites".
- Four rites take turns, 3.5 days each from `Rites.anchor` (`eventDays` 3.5: four rites in two weeks, user): Moonwell Rite (Moon Sigil), Dragon Hoard (Ember Scale),
  Starfall Vault (Star Key), Celestial Bloom (Bloom Charm). Own ticket each, tickets never expire (`S.rites.t`).
- 50 tickets a pull, 500 for ten (same odds), one free pull a UTC day. Odds (`Rites.odds`): exclusive wings 0.3%,
  aura 1.2%, Wish Orb 7%, rare bag item 25%, common the rest. Luck: an orb or better within 15 pulls. The rite's wings
  are certain by pull 300 of the event (`grandAt`).
- Tickets of the NEXT rite for pulls are Wishwell goals (see Wishwell), not paid by the rite; Dragon Hoard returns its own tickets at 120/250; Starfall Vault gives a free choice (wings,
  aura copy or orb, `Rites.choose`) at 360/720/800; Celestial Bloom's Petal Path pays prisms at 50/100/200.
- Prizes: exclusive wings `fashion-wing-28..31` (Moonwell Seraph, Dragonfire Crest, Starfall Comet, Celestial Bloom;
  in `PREMIUM_LOOKS`, never sold for gold, `RITE_WINGS` names the rite in the note); four auras (`comp-rites-aura-<id>`,
  copies raise the tier to T5, all owned auras give stats, the worn one glows under her feet on the home screen,
  `img.rite-aura`); ten Wish Orbs (collection, set bonuses at 4 / 7 / 10). Stats through `Rites.bonus` in `stats()`.
  Repeats become stardust (Dust Shop: tickets or an orb of choice). Rite Shop: nine 500-ticket packs per rite for
  50, 100 ... 450 prisms (once each, like the reference's Secret Shop) and a 1:1 prism exchange.
- NO GUARANTEE (2026-11-25, user: "it is not a guaranteed win: I made 450 pulls in the reference and got one aura and
  small stuff"): the pull-300 wings guarantee (`grandAt`) is gone, full luck only turns a small prize into a Wish Orb
  (never an aura), Starfall Vault choices and the Legendary tier no longer offer wings. Odds now ultra 0.005%, wings
  0.05%, aura 0.3%, orb 5%, rare 25% (`Rites.odds`, shown with `Rites.pct`); a 4,000-player sim of 450 pulls: about one
  aura each, wings for ~21%, ultra for ~2.5%. The altar line reads "Grand prize chance" instead of a progress %.
  `ev.grand` stays in saves (validated) but is no longer used. Old notes below about the 300-pull guarantee are outdated.
  Then (user: "look, the wings are 'guaranteed' at 1,800 pulls, in another gacha, same principle"): `grandAt` = 1,800 -
  the rite's wings are certain at pull 1,800 of the event; the altar shows "Grand prize progress: N% (pulls/1,800)"
  (`grandProgress`, like the reference's 14.73%) and Rewards lists the 1,800 row. Aura and ultra stay unguaranteed.
  No ticket return in Moonwell Rite (user: "today's gacha does not even return tickets"): only Dragon Hoard keeps
  `extra: 'returns'`.
- MONETIZATION RULE (user): gacha tickets are never sold for real money directly. Tickets are bought only with prisms
  (the player's choice); real-money packs (later) sell prisms, with tickets and items only as a bonus inside them. Welcome gift 1,000 tickets of the running rite.
- Altar screen (2026-11-25, user photos of the reference's gacha "Priceless Treasures"): `showRites()` is now a full
  altar: timer, wallet, title + Record (`riteRecord`, last `logMax` 50 prizes in `S.rites.log`), the three prizes on
  show (aura, wings, orbs) in glowing bubbles, "Grand prize progress" % (`grandProgress`), three reward tiers
  (`Rites.tiers`: Legendary every 500 pulls, Rare 240, Ordinary 60; each item has a per-event limit shown left/limit;
  a ring around the tier chest fills toward the next selection; `tierOpen`, `tierLeft`, `tierTake`, pop-up `riteTier`),
  Luck bar, Pull x1 (or Free Pull) / Pull x10 priced "tickets or prisms", "Use prisms when tickets run short"
  (`S.rites.auto`: missing tickets bought 1:1 in `Rites.pull`), bottom tabs Altar / Shop / Collection / Rewards /
  Rotation. Result window "Congratulations" with each prize's prism value (`Rites.values`, `value`) and a "This pull's
  value" star, Confirm / Try Again. CSS under "Star Rites altar" (`.ra-*`). Tests in `test-wishwell.mjs`.
- Ultra prize (2026-11-25, user: "golden wings on the main screen, something that will hardly ever drop but everyone
  wants"): Aurelian Sunwings = `fashion-wing-32` (`Rites.ultra`, image-model edit with wing-31 as the layout reference,
  `art-source/wings/wing-32.webp`, built by `build-rites-art.py`; AVIF of wings 28-32 at quality 40). 0.05% on every
  pull of every rite (`odds.ultra`, carved before the other bands, no extra random call), no pity, never sold, never in
  a selection, in `PREMIUM_LOOKS`; repeat = 1,000 stardust; owning it adds `ultra.stats` through `Rites.bonus`. It is
  the centre bubble of the altar (rite wings left, aura right) and the art of the home card (`homeGacha`, "ULTRA PRIZE
  0.05%"). Tapping a bubble opens a prize card (`riteInfo(kind)`: big art with rays, CP from `riteCP`, type, Activated
  CP, Activation Stats, Owned), like the reference's item preview. Hosted bundle 33,500,833 bytes (~54 KB spare).
- Secret Shop (2026-11-25, user photos + "this is where tickets are bought for 50-100-...-500 prisms per 50 pulls, and
  prisms for euros with tickets and a few shards of some pet that changes"): a page of the rites room (`riteView`
  'shop', `riteSecret()`, nav `riteNav` Altar / Secret Shop / Collection / Rewards / Rotation; the wallet "+" opens it):
  banner `comp-secret-shop` (original raccoon merchant, `art-source/rites/secret-shop.webp`), Prism Packs
  (`Rites.cashPacks`: EUR 0.99 ... 49.99 = prisms + bonus rite tickets + copies of the rite's featured Super Rare pet
  `featuredPet(period)`, once per rite, `ev.cash`; `cashGrant` / `givePet` hold the grant, the first copy unlocks the
  pet, the rest are spare copies). Real payment is NOT connected: the price opens an info card (`riteCash`). Ticket
  Packs: ten x 500 tickets for 50 ... 500 prisms (`Rites.packs`), once each per rite, Sold out stamps. The old pop-up
  (exchange, vouchers, stardust) is `riteMore()`. Hosted bundle 33,537,051 bytes (~17 KB spare: compress old art first).
- Win feed (2026-11-25, user: "the feed of other people's wins is very important"): `Rites.feed(s,now,n)` = a
  deterministic stream of AI adventurers' wins from the clock (`feedAt(slot)`, one slot per `feedSlot` 15 s, a win in
  70% of slots: orb / aura / wings / ultra by `feedOdds`, about 9 ultra and 340 wings a day; names `feedNames` with a
  server tag and the AI label) merged with her own orb / aura / wings / ultra prizes from `S.rites.log` ("You").
  UI (`riteFeedStrip`): a strip in the altar's top bar between the timer and the wallet (no extra row: the altar is
  full at 590 x 690) and over the home scene above Reina (`.rf-home`); one shared 3 s timer (`riteFeedTick`) slides the
  newest win in; wings / ultra make the strip gold with a light sweep. Since 2026-11-25 (user: "the record only inside the
  gacha, not on the main field") the home strip is gone; the altar's Record button and the strip open one Record pop-up
  (`riteRecord(tab)`) with Server Record (the feed, last 30) / Personal Record (her log) tabs. No save fields.
- Optional save field `S.rites {t, auras, aura, orbs, dust, ev{period,pulls,luck,got,picks,grand,packs,free}}` + optional `auto`, `log`, `ev.sel`, `ev.taken`
  (`Rites.valid` from `valid()`). Art (image model): `art-source/rites/` + `art-source/wings/wing-28..31.webp`, built by
  `scripts/build-rites-art.py` (wings, auras, hall backgrounds `comp-rites-bg-<id>`, icon atlas `comp-rites-icons`:
  tickets, orbs, luck chest, stardust). Hosted bundle 33.03 MB (about 0.5 MB spare). All numbers are placeholders.

- Each rite its own focus (2026-12-05, user: "one gacha for upgrades, another for stones; do not give much, you really buy it
  all like in a shop"): `Rites.focus` names it; the Rare tier (15%, was 25%; Dragon Hoard too) = shared `Rites.rare` (Moon
  Chest, Wish Ticket) + `Rites.rareBy[rite]` (`rareOf`), the Common tier = `Rites.common` + `commonBy[rite]` (`commonOf`):
  Moonwell = Gear upgrades (Ascension Shard, Evolution Ore, Enchant Scroll, Divine Spark, Awakening Crystal; common Aurora
  stone); Dragon Hoard = Pets (Pet Treat, Rebirth Stone, Spirit Ember, Mythic Plume, Pet Egg; common Badge Ore); Starfall
  Vault = Stones (Rose Shard Bundle, Sealed Rune Casket = red Titan stones only here, Star / Moon set stones, Jewel Box; common
  Seeker's Compass); Celestial Bloom = Companions & wings (mount / elf / cloak materials, Wing Plume, Starlight Quill, Relic
  Chest; common Relic Dust, footprint material). Shown in Rates and Rotation. Values in `Rites.values`. A rite costs about
  4,000+ prisms to reach 240 pulls (nine ticket packs + the 500-prism repeats) on top of ~5,500 free tickets.
- Repeat wings (2026-12-04, user: "wings dropped 2-3 times for both heroes, that gives almost nothing"): besides the
  stardust, a repeat of owned rite wings raises THAT wing in Wing Ascension (`Rites.dup`, `dupWing`): +10 levels free and
  10 Starlight Quills (golden ultra wings +15 and 22); levels past Lv. 50 become 6 Wing Plumes each; the card says
  "Repeat: wing Lv.N (+10) · +10 Quills".
- Repeats worth as much as the first copy (2026-12-04, user: "a new item gives 30 million CP, a repeat only 1,500 ATK"):
  like the Supreme Sets, every copy of a Star Rites prize is a TIER that adds its full stats again: rite wings (new
  `wingStats`, they gave nothing before Wing Ascension) up to `wingTiers` 10, golden wings `ultraTiers` 5, auras T5
  (step 1, was .5), orbs `orbTiers` 5 (copies were already counted in `S.rites.orbs`, so old repeats count at once).
  Wing copies in optional `S.rites.wc {wingId: n}` (validated); `wingTier`, `orbTier`, `wingCopy`. Stardust only past the
  top tier. Tiers are shown as stars ("2★"). The prize card (`riteInfo(kind, riteId)`, also from each wing in the Collection)
  reads like the reference's Morphing card (user photos 2026-12-04 of "2-star Blazing Feathers": activation +97 M CP, a
  star needs 2 copies and adds only +20%): "N-star <name>", a star row, CP now, stats now with "▲ next star".
- Weak repeats (2026-12-13, user photo of the reference's 2-star MR look: 288 pulls gave one copy, the next star needs 2 copies and adds
  only ~20-25%: "even with two of them the upgrade is almost nothing"): REPLACES "Repeats worth as much as the first copy" below. Copy counts
  stay in the save (`wc` / `sk` / `auras` / `orbs`); `Rites.starsFrom(copies, max)` turns them into stars: star n (n >= 2) needs
  `copyNeed` [1, 2, 2, 3, 3, 4, 4, 5, 5] more copies (top: wings 10★ = 30 copies, auras / orbs / golden wings 5★ = 9), and every star
  past the first adds `dupStep` 20% of the first copy's stats (`starMul`). Stardust only past the top star (`copiesFor(max)`). Cards show
  "next star: copies n/m"; the result card "n/m to next ★". Wing Ascension levels / quills per repeat wing unchanged.
- Rite Seals (2026-12-13, user: "a rite costs me 15-30 EUR; at least a feather on every pull, not just trash"): every pull pays
  `sealPerPull` 1 seal (optional `S.rites.ps`, kept between rites); the altar's Luck row has a "✦ Seals n" pill (red dot `riteSealDue`)
  opening `riteSeals()`: a copy of any prize of the RUNNING rite (`Rites.sealShop` / `sealBuy`): grand prize 1,800 (= the guarantee),
  aura / skins / set wings 300, orbs 60; the golden ultra never; prizes at their top star are greyed. Result window "Bought with Rite Seals".
- No new prize per cycle (2026-12-12, user: "not always new prizes, or gacha players get far ahead; duplicates give little power, that is the brake"): rites keep their prizes; duplicates stay duplicates.
- NO "new first" (2026-12-04): built and reverted the same day. User: "that is exactly how it should be: if we hand out
  everything new, people stop playing the gacha". Each rite's wings / aura come only from that rite; repeats stay repeats.
- Dragon Hoard has NO wings (2026-12-04, user photos of the reference's dragon gacha: "wings do not drop in this gacha"):
  its grand prize is a Legendary PET, Hoardflame Dragon (`d54`, new `familiarGroups` row 'Legendary', never summoned;
  art `familiar-54` + `pet-anim-familiar-54`, image model), `Rites.grandOf` / `grandOwned`; no ultra wings there
  (`oddsBy.ember`, `oddsOf`), a Dragon Pearl band (.4%). Altar bubbles: Dragon Pearl | pet ("Pull ×1,800 gets it!") | aura.
  A repeat pet = 50 of its shards. Every Dragon Hoard pull +`scalesPerPull` 10 Dragon Scales (`S.rites.sc`, kept);
  Accumulative Rewards `extras.dragon` (tickets back at 120 ... 1,800, a pearl at 300). Two more tabs while it runs:
  Dragon Scale Exchange (`scaleShop`, limits per rite in optional `ev.sx`, `riteScaleShop`) and Dragon Resonance
  (`riteResonance`: light `resNeed` 7 Dragon Pearls = bag item `dragonPearl` on the stone dragon, `resLight`, choose a
  blessing `resTargets` (`resPick`, `S.rites.dt`), `resonate`; lit pearls `S.rites.dl` kept). Owners of the old Dragon Hoard
  wings `fashion-wing-29` keep them and their tiers (`legacyWings`). Art `scripts/build-dragon-art.py` -> `forge-dragonPearl`,
  `rite-dragon-scale`, `rite-dragon-resonance` (sockets `RES_SOCKETS`; chat preview: asset store). The other three rites keep wings.
- Every rite its own skins (2026-12-04, user: "each gacha differs by loot; the way to get tickets is about the same"):
  `Rites.skinsBy[rite]` (`skinsOf`, `allSkins`, `skinRite`, `skinsName`; `hoardSkins` = the ember list): Moonwell = elves
  Lunamoth Sprite, Moonbun Dreamer, Moonwell Wisp + mounts Moonwell Swan (UR), Crescent Lynx (SSR); Starfall = Cometail Sprite,
  Vaultkey Scholar, Nova Pixie + Starfall Skywhale (UR), Meteor Hound (SSR); Bloom = Sakura Sprite, Lotus Dreamer, Honeybloom
  Pixie + Petal Qilin (UR), Blossom Capybara (SSR). Band `odds.skin` .6% (Dragon Hoard .8%), same rules as Hoard Skins (tiers,
  stats, stardust). The altar's right bubble is the rite's skins for every rite; its pop-up also shows the rite's aura.
  Ticket sources stay the same for all rites. Art `art-source/rites/skins/elf-<id>.webp` (build-hoard-art.py), mounts as for
  the Hoard ones (`build-mounted.py mounts <ids>`, `build-male-ride.py <ids>`: atlas `male-mounts-3`); chat preview: STORE.
- Ticket packs (2026-12-04, user photos of the reference's Secret Shop: "the more pulls the dearer; after 450 always 500"):
  `Rites.packs` = nine 500-ticket packs for 50 ... 450 prisms (once each per rite), then an open row 500 tickets for `packMore`
  500 prisms without limit (`buyPack(s, packs.length)`, count in optional `ev.more`); ticket packs are listed before the prism
  packs. Old saves with the former once-only 500 pack (index 9) stay valid (`packsOld`).
- Hoard Skins (2026-12-04, user photos of the reference's dragon gacha prizes, UR elf skins and mount skins: "all prizes are
  so-so"): Dragon Hoard alone rolls band `skin` (.8%, `oddsBy.ember.skin`, other rites 0) = one of `Rites.hoardSkins` by
  weight: elves Emberwhelp Sprite, Goldhoard Pixie, Jadepearl Sprite, Starwhelp Dreamer (UR, `comp-elf-hoard<key>`), mounts
  Goldhoard Wyrm (UR) and Cinder Salamander (SSR) (`fit-control-ride-<id>`, `mount-icon-<id>`, painted-hero empty mounts at the
  end of `male-mounts-2`). First copy puts `elf:<id>` in `S.companionSkins` / the id in `S.mountsOwned`; every copy is a tier
  up to `skinTiers` 5 adding `skinStats` again (`bonus`), past it stardust (`skinDust`); copies in optional `S.rites.sk`.
  Never sold for gold (`cost: Infinity`, `rite`; `riteMountNote`, companion room "Star Rites"). Altar: right bubble "Hoard
  Skins" (`riteSkins` pop-up, `riteInfo('skin', id)`). Art (image model) `art-source/rites/hoard/`, `mounted/ride-*`,
  `icons/mount-*`, `male/ride/empty-*`; `scripts/build-hoard-art.py`, `build-mounted.py mounts <ids>`, `build-male-ride.py <ids>`.
- Dragon Hoard grand prize is an ELF (2026-12-06, user photo of the reference's DracGacha: "DracGacha is for elf as a main
  prize"): MR elf Goldcrest Drakelet (`rite.elf` 'hoarddrake', `Rites.grandSkins`, not in the skin band; `skinStats['elf-mr']`
  = 1.5x a UR elf a star, `skinDust.mr`), certain at pull 1,800 (`grandOf` / `grandOwned` = "elf:hoarddrake" in
  `S.companionSkins`), the centre altar bubble ("ELF · GRAND PRIZE", `riteInfo('grand')`), feeds, Collection, and a new Dragon
  Resonance blessing (`resTargets` kind 'grand', appended). The Hoardflame Dragon pet stays in the game: Dragon Scale Exchange
  and its Resonance blessing (`dragonPet`, `ritePetArt`); owners keep it. Art `art-source/rites/hoard/elf-drake.webp` ->
  `comp-elf-hoarddrake` (`build-hoard-art.py hoarddrake`). Notes below about the pet as grand prize are outdated.
- Moonwell Rite = the WINGS rite (2026-12-06, user photo of the reference's MagicRite: a row of MR / UR wings, "in magic rite players
  win the wings mostly"): four UR wings of its own `Rites.wingsBy.moon` = `fashion-wing-33..36` Crimson Masquerade, Nightbloom
  Nocturne, Lunar Lace, Starveil Illusion (image model, wing-28 as layout reference, `art-source/wings/wing-33..36.webp`,
  `build-rites-art.py wings 33 34 35 36`), band `oddsBy.moon.wingset` 1.5% (skins .3%), `wingSetStats` (60% of the grand wings),
  stars / repeats like every rite wing (`riteWingIds`, `wingStatsOf`, `wingRite`; `S.rites.wc` validates them). Focus "Wings & gear
  upgrades" (Wing Plume, Starlight Quill added to `rareBy.moon`). Altar left bubble "Moonwell Wings · 4 UR WINGS" -> `riteWingSet()`
  (the four, the grand Seraph, the aura); card `riteInfo('wing', id)`; Rates row, Collection row "Rite wings", result "UR WINGS!",
  AI feeds mostly show its wings. In `PREMIUM_LOOKS` / `RITE_WINGS` (Fashion "Star Rites only"); chat preview: asset store.
- Dragon Hoard closer to the reference's dragon gacha (2026-12-06, 16 user photos): its Accumulative Rewards are claimed BY HAND
  (rite flag `claim`; `settle` skips them, `Rites.claimable`, `claimStep(s, at|null)`): altar row "Accumulative Rewards n/next"
  (`riteAccRow`, red dot), pop-up `riteAcc` (Claim / Claimed rows, Claim all; `riteSteps` opens it for this rite), `riteClaim` ->
  `resultShow`; unclaimed rows are lost when the rite ends. Rare pool also has companion gear stones (`rareN`: Gear Ascension Gem
  ×10, Spirit Firestone ×2; focus "Pets & companion gear"). Result window: "Perfect reward" (gold glow on good cards, `riteGood`)
  or "All rewards", Pull ×n instead of Try Again, a small x1 pull closes itself after `RITE_AUTO_CLOSE` 8 s (a tap keeps it).
- Accumulative Rewards rows and Dragon Resonance, second look (2026-12-06, 3 more photos): rows read "Accumulated n/goal" (green
  reached, red not), grey Claim until reached, green Claimed stamp. Resonance shows the WHOLE statue picture (1024 x 1536, painted
  platform at the bottom): pearls light one by one along `RES_PATH` (left wing top, left wing low, chest, head, right wing top / low,
  belly), gold lines join lit pearls (`.dr-lines` svg), the stone turns gold around each (`.dr-gold`, mix-blend color), the next
  socket has a gold ring and a red "!" with a pearl in the bag and lights on a tap; the Resonance Target tile sits on the platform
  (`RES_PLATE`); panel below = Resonance Rewards (the chosen blessing), pearls lit, one gold button (Light / Dragon Resonance).
- Dragon Hoard prize table (2026-12-06, user: "those photos were examples of everything that drops, good and bad; do all"):
  band `treasure` 1.2% (`oddsBy.ember`, `treasureBy.ember`): Hoard Coffer (Chest, a 3-Star Red piece, `give.rank` 4), Sun Set
  Stone, Shade Soul / Violet Sparrow Feather (bag items `give.hoard`: used = `Rites.hoardUse`, lasting ATK +120 Acc +0.6% /
  HP +1,200 Dodge +0.4% each, up to `hoardMax` 20, optional `S.rites.hs {soul, feather}`, in `Rites.bonus`; gain kind 'hoard').
  Rare pool adds Armourer's Crate, Jewel Box and pet shards (kind 'shards': `shardsN` 2 of an Epic / Super Rare familiar, picked
  with the same random number, `shardPets`). Icons `forge-hoardCoffer/shadeSoul/sparrowFeather` (image model, build-forge-art.py).
- Own rewards per rite as in the reference (2026-12-05, user: "all is in the ChatGPT chat: some return, some not";
  `docs/reference-gachas.md`): Moonwell `extra: 'returns'` = its own tickets back at 80 / 160 / 250 / 385 / 585 pulls
  (800 ... 4,000; the earlier "no return in Moonwell" is withdrawn); Dragon Hoard keeps its returns + Dragon Pearl at 300;
  Starfall Vault no returns (choices 360 / 720 / 800); Celestial Bloom `extra: 'jackpot'` (was the Petal Path): Total Draw
  prisms at 1 / 20 / 35 / 50 pulls and Jackpot Levels 2-7 at 10 / 26 / 70 / 136 / 241 / 409 pulls (tickets back at Lv. 2, 3, 5,
  prisms at 4, 50 free pulls at Lv. 6 and 7 banked in optional `ev.fp`, used before tickets in `pull`); every level above 1
  multiplies all bands but rare by 1 + `jackStep` .06 (`jackLevel`). Altar row `riteJackRow` (CSS "Celestial Bloom Jackpot
  Level row"). Prize types per rite: see "Each rite its own focus".
- One wings prize on the altar (2026-12-05, user crossed out both wings: "unclear what it is, not two kinds of wings"): bubbles are
  aura (left, tag AURA) | the rite's own wings (centre `.mid.grand`, "<name> Wings", tag WINGS · GRAND PRIZE) | skins (tag "N ELF &
  MOUNT SKINS"); the golden ultra wings left the altar (still on the home card, in Rates, Collection). Dragon Hoard unchanged.
- No discouraging numbers on the altar (2026-12-05, user crossed out "ULTRA · 0.005%" and "Grand prize progress 0.06%": "that
  scares players off"): the progress line `.ra-prog` is gone from the altar and the ultra tag / home card say just "ULTRA PRIZE";
  odds stay in Rates, the 1,800 row in Rewards (`grandProgress` kept, unused on the altar).
- Prize bubbles, showcase look (2026-12-05, user: "make them expressive so you want them"): jewel disc per prize (`--od/--om/--og`),
  white + gold double rim, static ray burst, coloured glow, art outlined in white, ivory name plates (CSS "Star Rites prize bubbles").
- Faction Record (2026-12-05, user photo of the reference's History: "who won what in the faction; each faction has its own
  results"): the Record pop-up has Faction Record (default) / Server Record / Personal Record. Faction Record = chips for the
  four Cloud War factions (hers marked Yours, `cloudMine`), lines "<Name S-n AI> obtained <prize> ×n in <rite>" of the RUNNING
  rite only, small prizes included: `Rites.factionFeed(s, f, mine, now)` / `factionAt` (seeded per faction and
  `factionSlot` 20 s, `factionOdds`, members from servers f*10+1 ... f*10+10); her own log of this rite joins her faction.
- Rarity and stats at once (2026-12-05, user photos of the reference altar: "bright enough, and the stats show right away"):
  every altar bubble carries a rarity badge (`.ra-rar`: wings / skins UR, aura MR) and its CP chip (`.ra-cp`); the prize card
  (`riteInfo`) has the badge on the art, an "Activated CP" bar and the Activation Stats in green in two columns first, the notes
  after; no odds on the card or the skins list (odds only in Rates). Short altar (room < 760 px tall): each tier is one row
  (name | prizes | chest with the pulls left `.ra-left`) so the bubbles are bigger (CSS "Short altar").
- Clean bubbles, one wings bubble (2026-12-07, user circled all three: "a mess; an animated glow or cleaner pictures; not two
  pairs of wings, put the aura"): Moonwell's left bubble is its aura again; its four MR wings open from the grand bubble (kind
  `wingsplus` -> `riteWingSet()`, tag "GRAND PRIZE · +4 MR WINGS"). Every bubble: pale disc with one gold rim, the prize whole
  inside (84%), no ray burst / corner sparkle / white outline, and a soft halo of the prize colour behind that brightens and
  fades (`ra-halo` 3.8 s, opacity only, out of step; off under reduced motion). CSS "Star Rites prize bubbles, clean and glowing".
- Vivid discs (2026-12-07, user: "still not it; desirable and bright, now almost see-through"): the halo `::before` sat inside
  the disc's stacking context and painted OVER its background (washed-out discs); it is masked to a ring outside the disc now.
  Discs are deep jewel gradients again (grand indigo with a gold halo `--hg`, aura magenta, skins teal), art saturate 1.45,
  contrast 1.15, thin white edge. Still no rays. CSS "Star Rites prizes vivid".
- Grand wings as advertising (2026-12-07, user: "the gacha wings are fiery and bright; nobody reaches them in 1,800 pulls
  anyway, but they are the advert, and you paint the most ordinary ones"): Moonwell Seraph (28), Starfall (30) and Celestial
  Bloom (31) wings repainted by the image model in the same layout as blazing fire-and-light feathers (violet moonfire, cyan
  comet fire, pink phoenix-blossom fire) with sparks, jewels and chains; old paintings kept as `wing-<n>-v1.webp`, faint
  alpha haze (< 20) cleared, built by `build-rites-art.py wings 28 30 31`. New showpiece wings must look like this, never pastel.
  Animated (same day, "animate them too"): on the altar the grand wings beat slowly (`ra-flap` 2.8 s) with their particles
  (`supWingFx` inside the grand bubble); worn on the hero they get the same particles as Supreme wings (`RITE_WING_FX`:
  28 spark, 30 star, 31 ember, read by `supWingFxKind`).
- Bottom bar, no overlap (2026-12-10, user circled Back over Altar; Dragon Hoard has seven tabs): Back is a normal flex item at the
  left, the tabs share the rest (flex 1, max 120 px). CSS "Star Rites bottom bar, no overlap".
- Calm buttons (2026-12-06, user screenshot of the Secret Shop prices: "I don't like this font, the colour is very bright"): no
  painted shiny plates in Star Rites: prices, Pull ×1 / ×10, Pull again and Confirm are soft light-gold / lilac pills with Arial
  800 and brown / plum text (CSS "Star Rites buttons, calm look"); Exchange prices calmer; icons in "Rewards reached" small.
  Then (user: "something in between"): richer gold / deeper lilac gradients with a soft top highlight and a thin rim (block "In between").
- Title readable (2026-12-05, user: "hard to see"): solid gold with a dark plum outline, no gradient clip / filter (CSS
  "Star Rites title, readable").
- Light look (2026-12-02, CSS "Star Rites, light look"): hall painting, prize bubbles and painted pull buttons kept; the tier
  rows, Luck row, lower area and bottom nav are ivory / lilac; every page and pop-up (Collection, Rewards, Rotation, Record,
  tier pick, `riteInfo`, the Congratulations result) is a light card. The Secret Shop was already light.

## Titles (2026-11-25)
User photo of the reference's Title screen (Celebrity Titles, title plate over the hero, CP and stats underlined,
"Title Anecdote: 1st Place in ...", Activate / Activatable, opened from Mail). Own names; plates drawn in CSS (no new
pictures). `src/titles.js` (rules `Titles`, pure, `node scripts/test-titles.mjs`; UI below `TITLES_UI`), screen
`titles` (drawer item Titles, the worn plate on the home screen, "Open Titles" in a title letter).
- Celebrity titles for a No.1 finish, granted where each ranking pays (`titleGrant`): Burrow Blitz day (`meadow`),
  Blossom Vow day (`sweetheart`), Lagoon Gala (`lagoon`), featured mini game turn in `arcadeState` (`arcade`), Pet Siege
  week (`siege`), Star Duel season (`duel`, after `duelSettle` in gear-ui). Achievement titles from the save
  (`Titles.check` via `titlesCheck()` on home / Titles): 50 guardians, Pairs <= 1:30, Cascade 8,000, Burrow 700, ten
  orbs, four auras, Aurelian Sunwings.
- A new title arrives "Activatable" with a letter from "Hall of Wonders"; Activate turns its stats on for good (all
  activated titles count, `Titles.bonus` in `stats()`); one activated title can be worn: its plate (`titleHome`,
  `.city-title`) replaces the "Overlord's Aura" plate over Reina. Optional save field `S.titles {got{id:time}, on[], worn}`
  (`Titles.valid`). Room `.tt-room`: category list left (Celebrity / Achievement), plate, Reina, CP, stats, Title Story,
  Activate / Wear / Take off. Hosted bundle: comp-avatar-frames AVIF re-saved at q34 (-59 KB) -> 33,486,994 bytes.
- Painted EMBLEMS (user: "titles must be beautiful, in the style of our game", then photos of the reference's Title
  screen opened from the Character page): every title is a painted wordmark (image-model edit with `logo-v2.webp` as
  the style reference, glossy gold lettering + themed decoration; all 22 spelled correctly) in
  `art-source/titles/mark-<id>.webp` -> atlas `title-marks` 4 x 6 of 360 x 216 (`Titles.markOrder`, `markRows`) by
  `scripts/build-title-art.py`; `titlePlate()` draws `.tt-mark`. The plate + CSS lettering pass was rejected ("not like
  this") and removed. Categories like the reference: Celebrity (No.1 daily: Burrow, Lagoon Gala, featured game),
  Event (achievements), Romance (Blossom Vow No.1, Blossom Bond = has a partner, Eternal Vow = Love Lock 5), Ranking
  (Pet Siege, Star Duel). With nothing chosen the room shows the overview: total CP / stats of activated titles and
  "Source of Title" got/total per category. Activate (Activatable) -> Equip (Forever) / Unequip. The Character page has
  a Title button (red dot when one is activatable, `titleDue`; `openTitles(from)` returns there). Hosted bundle:
  comp-rites-icons, talent-icons, comp-avatar-frames, cloud-war-twin-islands AVIF at q28 -> 33,489,680 bytes.
- Light look (2026-12-02, visual rule): sky-to-ivory room without the night sky, ivory category column and panel, gold
  category pills, light title rows; titles not obtained are not dimmed (CSS "Titles, light look").

## Wishwell: Star Rites carry-over (2026-11-25)
User sent photos of the reference's "Adventure Goals" behind its Snowland home icon ("tickets for the next gacha for
pulls in today's"). Own name, art and wording. The home promo `snow` is now "Wishwell" (screen `wishwell`,
`src/wishwell.js`: rules `Wishwell`, pure, `node scripts/test-wishwell.mjs`; UI below `WISHWELL_UI`; loaded by test.mjs).
- Goals (user photo of the reference's Adventure Goals: "they are not returns, they are tickets for the next gacha"):
  `Wishwell.goals` 15 / 30 / 60 / 135 / 240 pulls in the running rite = 400 / 740 / 1,240 / 1,240 / 1,240 tickets of the NEXT rite
  (4,860; 3,620 up to 135 as in her ChatGPT notes, 240 added by the user), four tiles per row like the reference, claimed by hand (Claim per row, or tap the
  well's bubble / Claim all, `claimGoal`, `claimAll`). Goals reached but unclaimed when the rite ends wait in the well
  during the next rite (`leftover`, paid in its tickets). No percentage carry-over any more (`carryRate` is gone).
  Star Rites no longer pays these automatically (`Rites.steps` is empty; the 240 + orb row is gone); its Rewards pop-up
  shows only the rite's own extras (Dragon Hoard returns, Starfall choices, Petal Path) and the 1,800 wings, with a
  Wishwell button. Optional save fields `S.wishwell.g` / `pg` {p, got[]} (`claimed` from older saves still validates).
- Wish Coins: one per pull (counted from `Rites` pull totals, `seen`), plus five daily Tasks (free pull, pull 1 / 10 /
  30 / 60 times today); Wish Market (`wares`: next / current rite tickets, bag items, a Wish Orb; limits reset with each
  rite, `bp`). Optional save field `S.wishwell {day, dayPulls, done[], coins, seen{period,pulls}, claimed, bp, buys}`
  (`Wishwell.valid`).
- Art (image model): `art-source/wishwell/{bg,coin}.webp` (glade, wishing well with a bubble, original arctic-fox
  courier mascot) -> `wishwell-bg`, `wishwell-coin` by `scripts/build-wishwell-art.py`; chat preview packs `wishwell-*`.
  Hosted bundle 33,466,934 bytes (~87 KB spare). All numbers are placeholders.

## Daily Blessings: sign-in calendar (2026-11-25)
User photos of the reference's Daily Check-in behind its "benefits" home icon. The icon is now "Blessings" (screen
`blessings`, `src/checkin.js`: rules `Blessings`, pure, `node scripts/test-checkin.mjs`; UI below `CHECKIN_UI`).
- Monthly calendar (user: "it is a calendar for the month"): one UTC calendar month, 28-31 cells (`Blessings.days`
  has 31, `length(cycle)`), month name shown; one claim per UTC day (a missed day does not
  lose anything, the calendar moves on one per sign-in); milestone chests at 2 / 7 / 14 / 21 / 28 sign-ins.
- Blessing Pass (300 prisms, never real money; the reference's SVIP x2 marks): doubles the days marked "Pass ×2" for
  the cycle, marked days already claimed are paid once more at purchase. Optional save field `S.blessings {cycle, n,
  last, got[], pass}` (`Blessings.valid`). The reference's SVIP Pack tab is not built (no VIP system).
- Art: `art-source/blessings/banner.webp` (cliff garden, blank signboard with the title over it, original baby-owl
  mascot) -> `blessings-banner` by `scripts/build-blessings-art.py`; chat preview packs `blessings-*`.

## Wayfarer Quests: daily tasks (2026-11-23)
User: "the core is grind + gacha: every day a set amount of everything, a small CP rise, and a bit of excitement",
then three photos of the reference's Adventure Quest (task list paying adventure EXP and a few gacha tickets, chest
track, Silver / Gold / Diamond tabs) and its World Boss roulette ("a few tickets for dungeons and for daily quests").
`src/trail.js` (rules `Trail`, pure, `node scripts/test-trail.mjs`; UI below `TRAIL_UI`), screen `cityTrail`, opened by
the home "Daily" button (the old `cityDaily` shell is unused).
- Twelve daily tasks (`Trail.quests`: guardians, EXP Forest, featured mini game, fishing casts, Cloud War carnage,
  guild sign-in and boss, flowers, Sky Contest fights, Pet Siege, pet summons, Star Rites pulls), reset 00:00 UTC,
  counted by `trailTick(key,n)` hooks where the thing happens (world.js, exp-dungeon.js, gear-data.js, gear-ui.js,
  siege.js, rites.js, fishing.html via `parent.trailTick`, `arcadeScore`). Go buttons open the right screen.
- Second pass (user sent 16 photos of all three tabs): Silver / Gold / Diamond are NOT paywalls. They are the same task
  kinds (`Trail.kinds`, now 16: + boss wheel spins, chat message, Spend gold, Spend prisms) with rising goals per tab
  (`Trail.goals.s/g/d`, 0 = not in that tab) and bigger rewards (`Trail.tiers`); one counter per task, a claim per tab.
  Spend goals are counted by `trailSpend()` (called from `save()`, compares balances). The reference's "Top-up EUR"
  goals are left out (no real money). Wayfarer EXP fills a DAILY chest track (`Trail.track`, 300 ... 6,000; reset
  00:00 UTC with the tasks). The old monthly pass is gone; `pass` / `season` in old saves still validate.
- Wayfarer Shop (user photo of the reference's Adventure Shop): every claim pays Wayfarer Coins (`give.coins` 20 / 30 / 40,
  kept across days in `S.trail.coins`); bottom switch Quests / Wayfarer Shop (`trailPage`). Six wares from `Trail.wares`
  (theme avatar frames and chat bubbles by rarity, bag items, Starlit Vouchers), one at -30%, sold-out stamp, auto refresh
  when all are sold, manual refresh 100 coins, Obtain pop-up. A frame / bubble ware adds a copy (first activates and
  wears it, repeats raise its tier; `Trail.grant` through the exported `supremeState` / `supremePack`). Optional
  `S.trail.shop` (validated). Coin icon `comp-trail-coin` (image model). The reference's face accessories ("Glasses (F)")
  are a slot we do not have; its Pet Pass tab is not built.
- Gacha tickets drip in: the quests above pay tickets of the running rite; +20 Starlit Vouchers per dungeon guardian
  (`Trail.dungeonTickets`) and two slots of the existing boss wheel (`WonderAdventure.wheel`, a free spin per guardian
  win) pay 30 / 60 vouchers.
- Starlit Vouchers (user photo of the reference's "General Lottery Ticket": universal tokens swapped for draw tickets
  at a fixed rate): `S.rites.v`, +20 per dungeon guardian and two boss-wheel slots (30 / 60); swapped 1:1 for tickets of
  the running rite (`Rites.redeem`, Rite Shop "Swap all", the item card `riteVoucher()` from the wallet chip), so she
  can save them for the rite she wants. Icon `comp-rites-voucher` (image model, `art-source/rites/voucher.png`).
- Polished look (2026-11-28, user with a reference photo: "ours is small, red and motley; the original is polished"): CSS block
  "Wayfarer Quests, polished look" at the end of `stage.css`: light meadow page (no dark green), honey row ribbons on
  ivory cards, every reward tile ivory with a gold rim (EXP lilac), icons 78% of a 64 px tile, chest track on a light
  strip without frames, a green tick on taken chests, light bottom bars and wallet chips, nothing pulses.
- Bounty (2026-11-28, user: "Bounty gives rewards for the quests done during the day"): the home Bounty button opens Wayfarer
  Quests too (`go('cityTrail')`); the old placeholder `cityBounty()` (dead Adventure Quest mock-up) is unreachable, a saved
  `cityBounty` screen opens `cityTrail` (`render`, `RESUME_AS`). Daily opens the same room; what Daily should be is open.
- Bottom bars readable (2026-12-11, user: "hard to see, lift them a little"): Silver / Gold / Diamond and Quests / Wayfarer Shop are plain
  Arial 800 15 px dark brown on ivory pills (chosen = gold, Diamond = sky blue), no text shadow, and the bars sit ~30 px above the bottom
  edge (CSS "Wayfarer Quests bottom bars, readable and raised").
- Optional save field `S.trail {day, c, got{s,g,d}, season, exp, ms, pass}` (`Trail.valid`). Banner art
  `comp-trail-banner` (image model, `art-source/trail/banner.png`, built in `build-rites-art.py`).

## Lagoon Gala event mini-game (2026-11-23; renamed from "Splash Party" so the name is clearly our own)
User sent eleven photos of the reference's "Pet Party" event ("add this one too"). Original name and art, same
mechanics. Mini Games card + sub-nav tab, screen id `party`, `src/party.js` (rules `Party`, pure, `node
scripts/test-party.mjs`; UI below the `PARTY_UI` marker; also loaded by `scripts/test.mjs`).
- Board 4 x 4: a swipe (pointer on `#ppBoard`, or arrow keys) slides every pet. Two equal pets merge into the next of
  eleven tiers (our familiars `Party.tiers`, d47 ... d43) for 10 x tier points. A new tier 1 pet (10% tier 2) comes
  after each move.
- Stamina: 1 per move, 200 max (user asked for 200 instead of 100), +1 every 5 min, full at 00:00 UTC; Stamina Potion +5.
- Items with per-round limits (`roundLimit`): Party Fireworks (clears the lowest tier), Party Cake (tier 1 -> 2),
  Magic Wand (tap a pet: +1 tier), Stamina Potion.
- Deadlock overlay when nothing can move; New round keeps the score as a result.
- Event = 7 UTC days from `Party.anchor` (`period`). Best round score ranks against 40 simulated AI (`field`, labelled
  AI; ties go to the earlier).
- Total points open Tide Treasures (`track`, columns Basic free / Pearl Pass 680 / Coral Crown 1280 prisms).
- Heavenly Gifts second pass (six photos of the reference's offers, then five of the whole track): 21 rows up to 72,000
  points (Basic one material, Advanced the same doubled, Heavenly two special items; green progress line, big ticks); lobby buttons
  Advanced benefits / Heavenly gifts (`.pp-passes`) open an offer window (`partyUnlock`: Value, all rewards, rewards of
  the rows already open, prisms returned at once `Party.refund`, price button `partyUnlockBuy`; `Party.colGifts`).
- Gift Packs for prisms with event limits (real money is not built).
- Tier achievements once per event, and a Gallery of merges.
- Personal rewards by final rank (`ranks`) are paid into the bag by `partyState()` when a new week starts (`Party.roll`
  returns `due`); event items reset then.
- Optional save field `S.party` (validated by `Party.valid` from `valid()` in `app.js`).
- Art (image model): `art-source/party/{bg,items}.webp` -> `comp-party-bg`, `comp-party-items` by
  `scripts/build-party-art.py`. The board view is a flex column sized in cqh (`.pp-room` is a size container) so it
  fits 590 x 690 and iPad portrait; pop-up rows need the `#modal .pp-*` colour overrides.
- All numbers are placeholders.

## Jungle Trek second pass (2026-11-18)
The user sent photos of a reference runner-shooter (no text); Jungle Trek was restyled toward it with original art:
painted clearing background (`trek-bg`), barrel sprite (`trek-barrel`), power-up orbs (`trek-pickup-1..3`), violet-gold
teardrop shots, burst on hit, flame lanes, larger hero. The hero is the live wardrobe portrait
(`registeredCombatBitmap()`), so the worn dress, hair, bow and wings show; a back-view runner is NOT done (it would need
a back drawing for each of the 22 dresses). HUD: live ranking against six simulated AI rivals and gap to leader
(`Trek.rivals`, `Trek.standing`), boost icons with seconds, thumb stick under the finger. Third pass, after studying the photos again:
five lanes (`Trek.lanes`) with a row every 2.2 s and random gaps, arrows aimed at the nearest barrel (`Trek.aim`,
bolts carry `vx`), and Boom barrels: every other danger lane belongs to a marked barrel that warns for 1.6 s and then
charges down its lane; breaking it first cancels the charge ("Defused"). Floating notes (`g.texts`) for pickups.
Fourth pass (2026-11-19, user feedback): barrels spawn farther and smaller (`Trek.far`
= -0.13, new projection in `drawJungle`); bonuses are collected anywhere on her figure (z 0.64-1.02, |dx| < 0.52);
storm barrels (`type:'elec'`) chain lightning to three neighbours and through other storm barrels; bomb barrels
(`type:'bomb'`) blast neighbours; the charging barrel is now labelled Rush. Bonuses every 4th kill in `dropOrder`:
multi (arrows up to 4, permanent), power (+2 damage, up to 3, changes arrow colour), rocket (10 s of homing rockets with
a blast), wings (rapid fire), shield, heart. A boss (3000 HP, `boss:true`, emberpeak art, HP bar) arrives at 66 s; beating
it gives +1000 and ends the run (`g.endAt`). Barrel HP grows every row. Rival finals are 2500-5000. Gold/XP caps, 90 s
and 3 hearts are unchanged. Balance is tuned by bot simulation only, not by hand play. `drawJungle` uses a flatter projection than before (render only). Sources in
`art-source/trek/`, built by `build-fashion-extras.py`.
Fifth pass (2026-11-19, user feedback): a run is 63 s (`Trek.length`; rows stop at `lastRow` 43, dragon at `bossAt` 46 with
`bossHp` 3600; rival finals 2400-4600). Three more bonuses: `laser` (sun beam, 6 s, burns her column), `chain` (9 s,
lightning to the aimed barrel plus two neighbours), `frost` (8 s, barrels at 45% speed, arrows +3); orbs
`trek-pickup-7..9` from `art-source/trek/orbs2.webp`. Picture: `trekSharp()` renders the 480x800 space at device
resolution (up to 2.5x) and `trekMip()` keeps halved copies of sprites, so nothing is pixelated; Reina bobs, leans
into turns (`g.lean`), pets trail (`g.pets`), and her own wings beat (`registeredCombatBitmap(true)` is the portrait
without wings, the wing art is drawn apart). The pasted wings of the Wings bonus and the hurt blink are gone. The
shield is a honeycomb dome with a light sweep; fire is drawn as painted flame tongues (`tongue`), and the dragon
turns toward the lane and breathes it from its jaws (`h.breath`). The newest finger steers (no stuck pointer).
Hit feedback (sixth pass): `Trek.pop` rings where arrows, rockets, beam and lightning land (`g.pops`), struck barrels
and the dragon jolt (`f.flash`), kills float `+50`; a hit on Reina shakes the view (`g.shake`), flashes a ring
(`g.hitFlash`), floats `−1 ♥`, pulses the hearts and vibrates where supported; a blocked hit says `Blocked!`.
Seventh pass (2026-11-19, user: "too easy; stronger sub-bosses; bosses should explode beautifully; chests at the end;
animate her shot with the image model"):
- Sub-bosses (`Trek.subs`): Thornback (guardian-t15, 1100 HP, at 13 s) lines up with Reina, warns and rushes down her
  lane, then walks back in until beaten; Stormwing (guardian-t19, 2000 HP, at 29 s) strafes and strikes three
  neighbouring lanes at once. Each gives +300 score, a bonus and a chest. The dragon has 4500 HP and is enraged below
  half (breathes sooner, second lane alight). Warnings are shorter (hazards start at age .35-.7 of the 1.6 s),
  barrels speed up over the run, a barrel hits within .36 of its lane (no safe spot between lanes).
- Finale: beating the dragon stops the clock (`g.finale`, `finaleLength` 3.8 s): it shakes with small blasts and rays
  (`g.booms`), bursts (white flash `g.whiteout`, two ground rings, burning pieces `g.debris`), three chests fly out and
  open (`g.chests`, `Trek.chest`), the remaining barrels pop, then the run ends. `Trek.effects` holds everything that
  only fades or flies. If time runs out first the result says THE DRAGON ESCAPED.
- Rewards: `g.loot {gold,wishes,chests}`: 120 gold per sub-boss chest, 150 per dragon chest (three) plus 20 wishes,
  on top of barrel gold (cap 800) and XP (cap 80). HUD shows gold so far; the end panel (`.trek-result`) shows five
  chests (open = earned), prize tiles and the breakdown. Chest art `trek-chest`, `trek-chest-open`.
- Shot animation: `registeredCombatLayers()` (`app.js`) renders the worn look as three canvases through the new engine
  option `only` (figure without bow, bow alone, fingers over the grip). In a run the bow is raised, turns about her
  hand and kicks with every volley (`g.kick`), a four-frame painted flash (`trek-shot`, image model) plays at the bow
  and the arrows leave from the bow. Her ARMS do not move: a drawn pose (pulling the string) would need a repaint of
  every dress and hairstyle per frame; offered to the user as a separate job.
- Bots with human-like reaction delays (`/tmp` sim, not in repo): slow 42% win, medium 72%, perfect 80%.
- Found and fixed: `art-meta.js` still held the 240 px bounds of the old tier guardians, so canvas battles drew only
  the top-left corner of the sharp 600 px art (tier dungeon bosses). `build-fashion-extras.py` now rewrites the bounds.
Eighth pass (2026-11-24, user: "shorter rules, better buttons, a beautiful interface; the left buttons do nothing; the
font is primitive; too many shields; the win cuts off into a pop-up"): the lobby is a rules card (`trekLobby()`: the
`cover-jungle` picture, one line, four icon tips, lives / seconds / best, reward icons, a painted gold Play button
`.trek-btn`); the HUD is hidden behind it. Pause is a round disc with an svg (`TREK_PAUSE` / `TREK_PLAY`) and opens a
card with Continue / Leave run (`leaveNow`, no extra question). The left icons were status indicators that looked like
buttons: now pills `TREK_BUFFS` (icon, name, value, a draining bar for timed bonuses, slide-in when gained), never
tappable, hidden during the ending. Floating words are drawn by `trekWord()` in WonderDisplay with a dark outline,
coloured glow and a pop-in; `Trek.say(g,text,x,z,tone)` tones `TREK_TONES` (bonus, bad, block, good, score, gold, big =
announcements on a ribbon at a fixed height). Bonuses: `dropOrder` has 14 slots with ONE shield; a full-health heart
becomes frost; a shield never drops while one is up or twice in a row (`g.lastDrop`, `dropSpare`). Ending: rewards are
paid at once, then the field plays on: a "Victory!" banner (`trekBanner`, rays) comes up as the dragon bursts, the
chests land and open, then `Trek.outro()` (picture only: leftover barrels pop, an escaping dragon flies off) runs for
`TREK_OUTRO` 1.7 s (win) / 2.3 s ("Time's up!" / "Out of hearts"), then the shared `resultShow` window (stars = dragon 3
or sub-bosses beaten, counting points, five chests, prize tiles incl. seals and Moon Chest, Play again / Mini Games).
The old `#trekPanel.trek-result` panel is gone. CSS under "Jungle Trek polish" at the end of `stage.css`.
Mini Games (`games()` in `app.js`): covers are preloaded 0.9 s after start (`preloadGameCovers`) and never lazy
(`eagerArt`); best score/time sit under each title in `.booth-title span` with an explicit colour. The user saw the
old best-score text as black on the iPad; that could not be reproduced in Chromium.

## Dungeon lobby (2026-11-19)
`dungeonLobby()` in `world.js` was rebuilt after a reference screenshot: one guardian on stage with its name and
recommended level (green when met), a left column (Boss info, Treasure, Quests, Party, EXP trial, with badges), a
Rewards column (gold, gear, materials, XP, first-clear bonus), a scrollable strip of all tier tabs, the five guardians
of the chosen tier as cards (Open / Cleared xN / Locked), then Enter with stamina. State: `lobbyDungeon`, `lobbyTier`;
`lobbyPick`, `lobbyTierPick`, `dungeonRules`. All tiers can be browsed (before, only the current tier plus two were
shown); entry rules are unchanged (`launchBattle` checks level and stamina). Use `div`, not `header/nav/footer`, inside
`#main`, and note `decorateArt()` prepends icons to icon-less buttons after every click.

Guardians in level order (2026-12-12, user: "dungeons must go in order"): `DUNGEONS` is sorted by tier, then recommended level, after it is built
(world.js); T1 read Lv. 1, 3, 5, 45, 30 (Pearlfin Empress keeps its old Lv. 45).

EXP dungeon lobby light (2026-12-02, CSS "EXP dungeon lobby, light look"): ivory entries / XP card with the gold Enter button
beside the numbers (portrait), light ally cards (portrait left, gold when invited). Boss Info in the dungeon lobby opens as
the Hunting hall's light card (`inspectBoss(...);huntPopLight()`).

## Dungeon auto battle (2026-11-28)
User: "make an auto-bot, but the fights must not be very short". An Auto toggle in the dungeon halls (`#skillAuto` in the
crawl actions, remembered in localStorage `wow-auto-fight`; `autoFightToggle`, `autoPilot` in `dungeon-crawl.js`, run each
frame from `updateBattle`): Reina walks to the guardian, shoots, Windsteps away from power strikes (or steps out of the
danger ring), heals below `AUTO_HEAL_AT` 45%, fires Celestial Arrow when ready, walks through the door to the next hall.
A tap on the floor takes control for `AUTO_HOLD` 2.5 s. In auto mode a hall lasts at least `AUTO_HALL_MIN` 20 s (boss hall
`AUTO_BOSS_MIN` 20 s; user: "20 seconds a fight in the dungeon"): `autoFloor` keeps the guardian's health above the share the clock allows ("Guarded"), so a whole
dungeon takes ~70 s with the walking even for a strong Reina (her own estimate: all dungeons 2-3 h a day). Manual fights are unchanged.
Nothing extra on auto (2026-12-10, user crossed out "Dodged!" and the Arrow button): while Auto is on, `autoButton` puts `.is-auto` on
`.crawl-actions` and the cue line and the Dodge / Arrow buttons are hidden; switching Auto off shows them again. Victory button reads "Fight again ⚡3".
Round battle buttons (2026-12-11, user circled Dodge / Arrow / Auto and crossed out "Tap the enemy to attack"): in dungeon halls the three
are equal round discs in one row (icon inside, name under it; Auto shows the `tool-auto` painting, green when on), the cooldown is a gold ring
(`--ready` conic) with the seconds on a dark veil; the cue line `#crawlCue` is never shown; a ready crawl skill has no "Ready" text (world.js).
CSS "Dungeon battle buttons: three equal round discs" at the end of `stage.css`.
No Heal button in dungeons (same day, user: "do not shift the screen and add heal, not needed at all"): the Healing Bloom button appeared in
the dock when her health dropped and pushed the layout; dungeons no longer render it (`startBattle`, world.js). Auto still heals by itself.
Archer skill wheel (same day, user: "the archer's 3-4 main skills, drawn so they take turns ... make them as I drew, in a semicircle"):
four skills on a quarter arc around Auto in the hall's bottom-left corner: Windstep (Dodge), Celestial Arrow, Leafwind Volley (three arrows
one after another, `volleyCD` 6 s) and Starfall Rain (starlight arrows fall on the foe, `rainCD` 14 s); `SKILL_CD` / `SKILL_DMG`,
`skillVolleyRain` in world.js, painted discs `skill-volley` / `skill-rain` (image model, ui-icons burst as style reference,
`art-source/skills/`, `scripts/build-skill-icons.py`; chat preview: STORE). Auto uses the attack skills in turn (the ready one used
longest ago first, `autoPilot`) and the wheel now stays visible on Auto; a skill just used flashes gold once (`.fired`, `g.skillAt`).
Painted classes name them via `heroWord('volley' / 'rain')`. CSS "Skill wheel in a quarter circle around Auto". Placeholders.
No red gear from dungeons (same day, user: "dungeons need not give red gear, she crafts it"): guardians and the gear halls Solo Sanctum /
Moonless Deep no longer roll 2-Star Red (`bossDropTable` Orange .105; realms `ranks`); red gear comes from Gear Crafting.
Battle screen cleaned up and one back button (same day, user: "Help, Resume, Finish, the names and health at the bottom: not needed;
back is the blue icon top left; skill circles the size of their icons; bright flashes; back buttons big enough and ALL buttons about one
size, a standard for the game"; Emilio could not find how to leave the mini games):
- `gameShell` puts the back icon FIRST in the title row (`.dungeon-back[data-back]`, top left; it goes to Guardian Hunt / Mini Games / home,
  a running game asks Keep playing / Leave). In dungeon halls the whole dock under the canvas is hidden (vitals, Help, Pause, Finish; HP is
  on the canvas cards). In every game screen the Help button and the `#gameHelp` "How to play" card are hidden; Crownfall Vale has no Finish
  (back leaves); Dragon Merge keeps Finish = Collect.
- Skill wheel discs are exactly 60 px (the painted icons themselves, no ivory disc; Auto glows green when on), `--d` 60px, arc radius 2.15d
  (2026-12-11, user: "a bit closer, not half the screen"; was 2.45d); Dodge / Arrow / Volley sit above the next disc so labels show.
- `drawSkillFlash` (dungeon-crawl.js): a coloured glow over the hall, a ring and light rays at the enemy for `SKILL_FLASH_S` .45 s when a
  skill fires (`SKILL_FLASH_COL`; Dodge glows at Reina).
- EVERY `[data-back]` button in the game is the same 60 px round `ui-back` icon wherever it sits (bars, corners), and the old "Menu" pill
  (`.return-to-menu`) is that icon too (CSS "One back button everywhere"). New screens: use `data-back`, do not size it yourself.
- Always top left (2026-12-11, user: "yes, and one size"): rooms whose back sat in the bottom bar (Bag, Craft, Pets, Companion, Forge, Skin,
  Gameplay, Guild, Summon, Supreme, Chat, Star Rites, Vow, Siege, Wishwell, Cloud War, Heroes ... 27 screens) pin it fixed at 10,10; the corner's
  titles / help buttons moved right or down (CSS "Back always top left"). The Forge's Set / Awaken pages (forge.js `.fg-top`) got their title moved too (2026-12-16, user circled it; 75 screens swept for text under the back icon at 820 x 1180, none left). Gameplay's bar lost its backdrop blur (it trapped the fixed button).
Rules as small pop-ups (same day, user: "you write 3 energy per entry but not how much energy there is; rules on every tab: small
pop-ups, not full screen"): `rulesPop(html)` (app.js) = `popup` + light `bw-pop sk-pop`; used by the dungeon "?" (`dungeonRules`, rewritten
short), the in-game Help (`showGameHelp`, dungeon text now names Arrow / Volley / Rain / Dodge / Auto), `miniGameRules` and Guardian drops
(`dungeonLoot`); Boss Info is a small card too (`huntPopLight` adds `den-pop`). Guardian Hunt's line under the cards reads "Energy N / 300 ·
Entry: N energy · Cleared today" (was "3 energy per entry ... Free energy at 00:00 UTC").
Starter wings while riding sit at her shoulder blades (same day, user: "the wings fell again on the home screen"): `RIDE_WING_FIT.starter`
top -.2658 (was -.1658).
Reina stays below the HUD cards (same day, user: "do not lift her high behind the stats, half of her is cut off"): the crawl floor's top
for her is `HERO_TOP` 282 (was 235) in `moveRanger`, the dodge step and the idle drift (dungeon-crawl.js).
Auto heals are silent (same day, user: "she heals on auto, no need to show it"): with `g.auto` the Healing Bloom swirl, its "+N",
the mount heal "+N" and the Last Stand text are not drawn (the health bar still rises).

Full-screen fight (2026-12-11, user photo of the reference's fight, "Бой"): dungeon halls fill the screen under the title row.
The canvas is 720 wide and as tall as its box (`canvas.dataset.fit='crawl'`, gameLoop's fitCanvas sets `dataset.h`); `crawlView()`
gives {LH, OY}: the tall painting `battle-hall-tall` (image model, `art-source/dungeon/hall-tall.webp`, `build-dungeon-art.py`; chat
preview: STORE) covers it and the 720 x 520 fight floor is drawn at OY (`CRAWL_FLOOR` .5); taps map back (`bindCrawlInput`), the
victory is drawn translated. HUD cards at the top (hall card always has the enemy's HP bar; the bar over normal foes is gone). Hit
numbers big and chunky (`crawlNumber`, `CRAWL_NUM`: plain / Crit gold with "Crit" / skills gold / pets + Elf lilac / ultimate), one per
hit in a zig-zag over the enemy (`battleDamage(amount, burst, kind)`); no "Guarded" text in halls. Pet's Ultimate: every
`PET_ULT_EVERY` 12 s (first after 5 s) the lead pet deals `PET_ULT_MUL` 4 x its bolt and a light ribbon with the pet and the skill's
name sweeps in (`drawPetUlt`, name by the pet's colour `petUltName`: Emberstorm, Sunburst Roar, Verdant Tempest, Tidal Crash, Starfall
Surge, Rosefire Rush, Moonlit Howl). Boss List card bottom right (`crawlList`: the three halls, Defeated / Fighting / Hall n, energy
chip in Guardian Hunt). CSS "Full-screen dungeon fight". Placeholders.
Pet's Ultimate banner high (same day, user circled it half hidden under the skill wheel and the Boss List): `drawPetUlt` draws it just
under the HUD cards (cy = max(`PET_ULT_Y` 180, OY + 55)), centred, smaller pet (140); it no longer lands in the bottom corners.
Info under the fight (same day, user: "besides the fight we have no chat and no information"): a light bar along the hall's bottom
(`#crawlInfo`, `crawlInfo(g)` every `CRAWL_INFO_MS` 2.5 s): the day's task pill (Daily Must-Do row Guardian Hunt / EXP Forest n/times,
Activity n/300) and the latest two Globe chat lines with the social count; a tap opens the chat sheet over the hall (light, the fight
goes on). The skill wheel and the Boss List stand on the bar (`--ci`). CSS "Info under the fight".
Victory and defeat (2026-11-28, user: "how the boss ends: it just broke off; rewards should fly out or pop up; check
carefully"): a won dungeon no longer cuts to the lobby with a toast. `endBattle` keeps `g.prize` (gold, XP, pearls,
seals, vouchers, chest, boss loot, Vow drop), sets `g.victoryAt`, and `drawCrawlVictory` (dungeon-crawl.js) plays in the
hall: the guardian shakes, flashes and swells out, rays and a ring, a chest, coins and one glowing orb per equipment
piece (quality colour) fly out on arcs and land, the chest opens, "Victory!" rises. After `DUNGEON_WIN_SHOW` 2.6 s
`dungeonVictory` opens the shared `resultShow`: stars by health left, every prize as a tile (`.dg-wrprizes`, rows of
six, the body scrolls), the equipment pieces, rare drops, first clear, Boss Roulette link; buttons Next guardian (the next
dungeon her level allows), Fight again · ⚡cost (not for the Try-out), Guardian Hunt. A lost dungeon shows the same window
("Defeat", hall count, partial rewards, Try again / Power Up / Guardian Hunt) instead of the old dark modal. Prize-tile
numbers in every result window are dark green now (they were white on the light card).

Figures stand out in the halls (2026-11-28, user: "Reina and the bosses blend into the background in dungeons"):
`drawCrawl` lays a light veil over the painting with darker edges, a soft light pool under Reina (blue) and the guardian
(gold, red for the boss) (`crawlSpot`), and a white rim (`shadowBlur` `CRAWL_RIM`) on both. No canvas `filter` (Safari).

## Skill page and Combat Skill bar (2026-12-13)
User photos of the reference's Skill tab (skill cards with a "Battle" ribbon, detail panel with AOE / Control tags, Cooldown, Auto tick,
"Combat Skill" bar of six slots, two padlocked; skills go left to right in AFK). `src/skills.js` (rules `Skills`, UI below `SKILLS_UI`,
CSS "Skill page and Combat Skill bar" `.sk2-*`) replaces the old list on Star Talents' Skill tab (`skillBarPage`). Six battle skills:
Celestial Arrow, Leafwind Volley, Starfall Rain (open), Skyhawk Dive (Lv. 120, AOE + Control: stun 2 s), Thornbind Shot (Lv. 300, Control
1.5 s), Comet Lance (R8); FOUR slots (user: "why six skills, they fill the whole field"): 3 open + Lv. 120 (old 6-slot saves still
validate, extra slots dropped); with five discs the wheel uses `--rk` 3.2, `--d` 50px; a newly opened skill fills the first empty slot by itself; tap a card,
then a slot (swap). The dungeon skill wheel (world.js `crawlSkillButtons`, arc radius `--rk` grows with the count) shows Dodge + the bar in
order; Auto (`autoPilot`) fires the ready bar skill furthest left and skips skills with Auto unticked (`Skills.next`). Cooldowns / damage
from `Skills.list` (`SKILL_CD`, `SKILL_DMG`, `skillVolleyRain`). Painted discs `skill-normal/burst/falcon/thorn/comet` (image model, volley
as style reference, `art-source/skills/`, `build-skill-icons.py`). Optional save `S.skills {bar[6], off[]}` (`Skills.valid`). Placeholders.
Then (user: "move Auto to the right and put a bigger main one in the centre"): the arc's corner holds a big Attack button (`#skillMain`,
painted `skill-normal`, 1.6 x a disc; `battleSkill('main')` walks to the foe and fires the first ready bar skill); Auto sits on the right edge
just above the Boss List (`#skillAuto` bottom 172 px, 150 px on short screens); the section spans the field with pointer-events only on buttons;
arc `--rk` 2.7 (four discs) / 3.2 (five). CSS "Big Attack button in the corner".
Then (user circled Auto beside the door button: "too close; move Auto down by the chat, make the chat narrower"): the chat / info bar ends
`--d` + 30 px before the right edge and Auto sits in that corner at the chat's height; the Boss List rises 8 px. CSS "Auto beside the chat".
Skills keep "being pressed" (same day, user asked; an exception to the no-pulsing rule, only for the dungeon skill wheel): the picture of every
skill disc and the big Attack button sinks in and springs back once every 2.4 s, staggered .4 s around the arc (`skill-press`); Auto stays still.
CSS "Skill buttons keep being pressed".
Only while Auto is on (same day, user: "the buttons press themselves even when not on auto"): the rule is scoped to `.crawl-actions.is-auto`.
HP bars back (same day, user: "there is no HP bar here"): world.js had a second `crawlBar()` (the skill list) that replaced
Foe card at the right edge (same day, user circled the centred hall card): the dungeon HUD's foe card mirrors hers: 222 px at the top right,
the foe's face in a round frame (`crawlFoeFace`: its own sprite clipped, red rim for a boss), name, HP bar (orange, boss red), "HP n / max".
No hall name or "n / 3" (user: "unclear what this is"; the Boss List card shows the halls).
dungeon-crawl.js's `crawlBar(c,...)` painter, so both HUD cards lost their bars; the skill list is `crawlSkillBar()` now. Never reuse a global name.
Smaller wheel (same day, user: "buttons smaller, the half circle smaller"): discs 50 px (44 with five), arc radius 2.45 / 3.15 discs
(`crawlSkillArc`; was 60 / 50 px at 2.7 / 3.2), labels 12 px; the big Attack button shrinks with them. CSS "Smaller skill wheel".
Standing bow held right (same day, user circled the bow in a hall: "she holds the bow wrong"): the standing look's bow is no longer mirrored
(string toward her) and lies in a new engine slot `weaponBack` (after `garmentBack`, behind the body; `WARDROBE_BOW_SLOT`, `WARDROBE_BOW_TURN` -.08):
her fist sits on the grip, the string hides behind her. Home draws the bow layer (`hl-bow`, glow, sweep) before `hl-body`; Jungle Trek's bow
layer includes `weaponBack`. The shooting pose is unchanged.
Attack and facing (same day, user: "the bow string must always face her; the Attack button does not work at all"): Attack fires the first
ready bar skill, else an arrow at once (`MAIN_SHOT_GAP` .35 s, world.js) with a gold ring (`.skill-main.fired::after`); in a crawl fight
`drawReina` always faces the foe (between shots the pose stayed unflipped, arrows left through her back), and `dungeonBowAim` starts
arrows at the drawn grip (`reinaBowPoint`, mirrored).

## Sharp guardian art (2026-11-19)
The 25 tier guardians (`guardian-t7..t31`) were 240 px sprites stretched on the lobby stage. They were repainted at
1024 px by the image model from the old sprites (same designs), sources in `art-source/guardians/`, built to 600 px by
`build-fashion-extras.py`. The nine named bosses (mistwood ... sunspire) were already 700 px. Hosted bundle headroom
is about 1.86 MB after this.

## Twenty extra mounts (2026-11-19)
`mounts` in `app.js` has the free Silver Tabby plus 20 mounts (1500 gold each): moon-unicorn, emerald-stag, ember-fox,
azure-drake, golden-gryphon, frost-wolf, rose-pegasus, star-kirin, amethyst-panther, sunfire-lion, cloud-ram,
tide-turtle, thunder-tiger, snow-owl, rainbow-phoenix, midnight-steed, honey-bear, lotus-koi, moon-rabbit, bamboo-panda.
- Art: each is the mounted base with ONLY the cat replaced (image model edit of `art-source/mounted/base.webp`), saved as
  `art-source/mounted/ride-<id>.webp`. `build-mounted.py mounts` copies the rider pixels from the base (the rider mask is
  what stays the same across all 20 paintings), writes `fit-control-ride-<id>` (832x760) and a head card
  `mount-icon-<id>`. All 22 dresses and 21 hairstyles therefore fit every mount with no extra art.
- Dress/hair layers were painted on the tabby and carried re-drawn grey fur; `off_the_cat()` now strips neutral-grey
  pixels over the cat's fur and keeps only what hangs together with the rider. Check new dresses on a dark mount.
- Cloud War ride smaller (2026-11-28, `.cf2 .cloud-path img` 34%). Home rider back to full size (2026-12-03, user: "she got
  smaller, it must not be"): `.city-hero.riding` uses the standing hero's box (head where it is standing, feet on the same line,
  wings scaled with it); while riding the side pets step outward and in front (`:has(.city-hero.riding) .city-pet-0/1`).
  Riding wings from her back (2026-12-05, user: "the wings flew off a little"): `.city-wings.riding:not(.starter)` left 20.7%,
  top 26.5% (2026-12-07, user: "the wings fell down"; 13.2% / 30% sat left of and below her back) puts the root on her shoulder blades; then 24.3% (2026-12-09, user drew them higher again); then left 10.6% (2026-12-10, user: "from Reina's shoulder blades, not the horse": the pair was centred over the horse's neck, now on her back); starter wings w0-w3 (`.starter`, root low in the art) stay.
- Riding wings fixed to her back on every screen (2026-12-10, user: "the wings keep falling"): the % positions only matched one screen shape
  (the rider picture is letterboxed differently per shape). `rideWingsFit()` (app.js, after `home()` renders, on image load and resize) places
  `.city-wings.riding` from the rider picture's drawn box (`RIDE_WING_FIT` [centre x, top, height] in picture units, measured at 820 x 1180)
  and sets the sway origin to the hero's feet point. The CSS left / top values of the riding wings are now only a first frame.
- Riding wings higher (2026-12-11, user: "the wings always sit low on the mount"): their root sat at her waist; `RIDE_WING_FIT` top -.3114
  (wings, was -.1964) / -.3658 (starter, was -.2658) puts it on her shoulder blades (checked on unicorn and dragon, 820 x 1180 and 590 x 690).
  Then (user: "now they sit on the left shoulder"): wings centre x .4687 (was .4287), the pair is centred behind her torso.
  Then (user: "no, the other way, to the left as we look"): wings x .3887, starter x .4726: the pair sits behind her back (viewer's left).
- Riding hair not cut (2026-12-10, user: "the hair is a little cut off"): the mounted frame (rows 44..980 of the 1024 paintings)
  cut tall hair flat. Hair layers `fit-control-mounthair-<n>` are now 1024 x 980 (rows 0..980, `save(..., top=0)` in
  build-mounted.py) and `composeMountedCanvas` draws a 1024 x 980 picture (`MOUNT_TOP` 44, `MOUNT_H` 980; base / dress at y 44;
  an old 936-row hair layer is drawn at y 44). Home box grows upward (CSS "Riding picture is 1024 x 980": top 29.4%, height
  35.6%), so mount and rider keep size and feet line; other mount pictures (Fashion, Companion) are ~4% smaller in tall boxes.
- UI: Fashion has a fifth tab, Mounts (`mountFittingRoom`, `rideFashionMount`). Optional save fields `S.mountsOwned`
  (ids) and `S.mountPick` (last chosen); `chosenMount()` is what the Ride button mounts. Mounted keys are
  `#mounted-<dress>-<hair>~<mount>` (no suffix for the tabby). Mounts are cosmetic: no stats.
- 62 more build-time AVIF copies in `scripts/hosting-art` keep the hosted bundle under the limit (about 1.8 MB spare).

## Companion room and appearances (2026-11-19)
Home -> Companion (`cityCompanion()` in `gear-ui.js`) was rebuilt (`.comp-room`; the old layout was broken). Six slot
tabs: Elf, Mount, Cloak, Back Accessory, Footprint, Tail (new slot `tail` in `companionTypes`). Each tab shows a large
preview, a scrollable strip of appearance cards, stats with Looks / Upgrade / Tier-up modes.
- Catalog in `gear-data.js`: `companionSkins` = 21 elves (Dreamveil + 20), 20 cloaks, 10 back accessories, 10 footsteps,
  10 tails. First of each slot is free; others cost gold once (`companionSkinPrice`), owned list in optional save field
  `S.companionSkins` ("slot:id"), worn one in `S.companions[slot].skin`. Validation rejects unowned or unknown skins.
  Appearances never change stats. The Mount tab lists the same 21 mounts as Fashion.
- Art: `scripts/build-companions.py` from `art-source/companions/`. Cloaks, back items and tails are paintings of the
  bald base body; the layer is what lies OUTSIDE her silhouette (`comp-<kind>-<id>`), drawn behind the body through new
  engine slots `cloakBack, backItem, tailBack` (after `wingsBack`), so they work under every dress. Portrait keys carry
  `!cloak.back.tail` (`wardrobeExtrasTag()`), so they show on the home screen and in battles, not when riding.
- Fairy (`comp-elf-<id>`) and footsteps (`comp-step-<id>`) are overlays on the home screen (`cityCompanionEffects`).
  Fairy small (2026-12-06, user: "small and not on the horse's face"): `.fx-elf` 8% wide by her left shoulder (standing and
  riding, CSS "Fairy small"); never over the mount's head or the bow.
- Cards: cloaks, back items and mounts use separate paintings of the WHOLE item (`art-source/icons/`, built by
  `build-companions.py`; the build takes about 10 minutes); never crop a card picture. On the home screen the mounted
  hero is deliberately smaller (`.city-hero.riding`), and footsteps trail to the left behind her feet.
  Footsteps (five rounds of user feedback; the last was a sketch drawn on a screenshot, follow it): `stepTrack(id,cls)`
  in `gear-ui.js` lays six single marks (`comp-step-<id>-mark`, cut from the trail picture by
  `scripts/build-step-marks.py`): the largest between her feet, one small between her legs, the rest beside her left
  leg and on back-left into the distance, smaller as they go; all drawn behind the figure. `.room-steps` in the room,
  `.home-steps` on the home screen (markup order: footsteps, pets, hero, fairy); positions are in "stances" (see the
  comment in `stage.css`). The diagonal trail picture `comp-step-<id>` is only for the cards. Rejected by the user:
  across her legs, to the side at foot level, in front of her, one diagonal strip, and a track hidden behind the legs.
  Nothing is worn on a fresh save (`equipped:false`). Tapping a card she owns (the first of each slot is free)
  wears it at once (`pickCompanion`); unowned cards only preview until Buy & use. Screen id is `cityCompanion`.
- Chat preview packs all `comp-*` art into `pack-comp.js` (file limit). Hosted bundle headroom after this: see build.
- Light look (2026-12-02, CSS "Companion room, light look"): sky-to-ivory room, gold title ribbon, white cards (gold when
  chosen), ivory stats card, gold action button, light mode pills and bottom bar; painted art unchanged.

## Companion growth (2026-12-05)
User photos of the reference's Elf room (Upgrade with essence bar and three symbols with usage limits, Tier-up, Morphing
SR / SSR / UR with stars, Equip with six pieces). `src/compup.js` (rules `CompUp`, UI below `COMPUP_UI`, CSS "Companion
growth"); `cityCompanion()` (gear-ui.js) has modes Upgrade / Tier-up / Morphing / Equip for all six slots (Looks is now inside
Morphing). Level / tier stay in `S.companions[key]`, caps raised to `COMP_LV_MAX` 300 / `COMP_TIER_MAX` 15. Placeholders.
- Upgrade: the slot essence (matElf ...) = 10 Blessing Points, a level needs `need(lv)` = 10 x (1 + lv/10); below Lv. 10 gold
  (100 x level) when no essence. Charms (bag items, `charms`): Stardust ATK +5 / Mistveil HP +50 (limit 2 a level), Sunblessed
  ATK +20, HP +200, slot stats +1% (limit 2 a tier); light item card `cuCharmCard` (Use 1 / 10 / all).
- Tier-up: Spirit Tierstone (`compStone`) = 20 points, tier t needs 40t and Lv. 20t; each tier +2% slot stats.
- Slot stats %: tier + Sunblessed + Morphing, multiplies the slot's growth and charm stats (`CompUp.slot`).
- Morphing: gold / free looks are SR (< 1,000 gold) or SSR (mounts); stars 1-10, Ascend = gold (price x 2 x star); each star
  ATK / HP / DEF and slot % again. Star Rites looks (UR) show their Rites tiers. Rarity tabs, star counts on the cards.
- Equip: six pieces a slot (`CompUp.pieces`, atlas `compup-gear` 6 x 6 by `scripts/build-compup-art.py`), Purple / Orange /
  Red, tier = her gear tier, enhance with Spirit Dust (`compDust`, bag item) up to 20 / 40 / 80, Red = Perfect Stat and the
  Starlight Set (2 / 4 / 6 Red: slot gear +8 / 16 / 30%). Smelt (spares no better than the worn piece), Fast Equip,
  Synthesize (3 -> next quality). Item card `cuPiece`. Gear bag 120 (full = smelted).
- Sources: companion Material Dungeons pay both charms 1-4 each, a Tierstone 30-80%, a Sunblessed Charm 3-12% and one gear
  piece a run (`CompUp.dungeonPay` from `MatDun.pay`; shown in the hall and the result); General Store sells some.
- Gear window (2026-12-06, user photos of the reference's "Elf Gear"): Advance / Sublime / Enhance buttons under the Equip
  figure open `cuGearPop(tab,u)` (light popup `#modal.cu-gpop`: the six worn pieces in a ring around the chosen one, tabs at
  the bottom, red dots `cuOpDue`). Advance (Red only, up to her gear tier `unlockedTier`): T -> T+1 for T+1 Gear Ascension Gems
  (`compGearStone`), enhancement / sublime kept, gems spent stored in `p.a`. Sublime (Red only, 0-5, `subMax`): s+1 Spirit
  Firestones (`compFire`), each +10% piece stats and ARP % 1.2 / ATK % .4 (offense) or DEF % 1.2 / HP % .4 (`subOff`/`subDef`).
  Enhance = Spirit Dust, Auto. Smelt returns gems (2 + spent) and firestones. Gems / firestones from the companion dungeons
  (`dungeonPay` gem / fire odds). Piece fields `a`, `s` optional (validated).
- Offers and Dismantle (2026-12-06, user photos of the reference's Companion Privileges / Spinel Pack): "Offers" disc in the Equip
  ops row opens `cuOffers(tab)` (light `#modal.cu-opop`, tabs Companion Privilege / Gear Packs, banners `compup-priv`,
  `compup-packs` by `build-compup-art.py`). Privilege (`CompUp.priv`, EUR 3.19, permanent): companion Material Dungeon gear
  is Orange or better (`dropGear`), and a daily claim for 7 days in a row from the purchase day (`privGrant`, `privClaim`,
  `privWhy`; optional `S.compup.pv` day, `pc[]`). Gear Packs (`CompUp.packs`, lifetime 1 each, -50%): Red gear packs for
  88 / 188 prisms (Red pieces of the open companion at her tier, `buyPack`), Gem packs for EUR 3.19 / 6.59 (`packGrant`);
  optional `S.compup.sp`. Real-money payment NOT connected (toast; `?debug=1` grants + `cuPaid` for fest / SVIP / Grace).
  Privilege 3 (2026-12-06, user photo of the reference's privilege title): title `wildcrown` Wildcrown Sovereign (Event, ATK +400,
  DEF +200, HP +8,000, ARP +200; `check` = `CompUp.privOn`, granted at once by `cuPrivPay`), painted mark `mark-wildcrown.webp`
  (atlas cell 23); the offer shows it (`.cu-otitlerow`, tap opens Titles, Back returns to `titleFrom`).
  Dismantle (`cuDisPop`): Red bag pieces, everything spent comes back (same return as smelt).
- Elf skills like the reference (2026-12-07, 5 user photos of the Elf Upgrade page and the Bash tooltip): the Elf's five skills do not level
  (`CompUp.skillAtBy.elf` [1, 21, 41, 61, 91], `fixed(key)`, `skillLv(lv, i, key)` = 0 / 1, text in `skillText`): Sparkstrike (ACTIVE, open at
  once: every `sparkPace` 1 s the Elf hits one enemy for `sparkShare` 100% of its own ATK, `sparkAtk`; fired in `petSupport`, dungeon-crawl.js,
  as a cyan bolt), Lifebloom Blessing HP +125, Comet Might ATK +8, Stormspirit ATK Bonus +10%, Emberbody HP Bonus +10% (flat = reference / 40).
  Mount / Cloak / Back / Footprint / Tail keep the old levelling skills. Icons: elf row cells 2-4 of `compup-skills` come from
  `art-source/compup/skills-elf-new.png` (image model, cut as circles in `build-compup-art.py`). The Cloud War fight draws its bolts (see Cloud War fight).
- Mount skills like the reference (2026-12-07, 5 user photos): fixed passives at Mount Lv. 1 / 21 / 41 / 61 / 91 (`skillAtBy.mount`): Hearthmane (every
  `mountEvery` 10 s in a crawl fight the hero heals `mountHealShare` 5% of max HP), Verdant Stride (every 10 s + Mount level x `mountRegenPerLv` 2 HP;
  both in one tick, `CompUp.mountHeal`, run by `petSupport`), Starwatch (HP Bonus +4%), Beastblood Aegis (DMG Reduction +4%, `CU_LABEL`), Valiant
  Thorns (under `thornsBelow` 20% HP a blow returns `thornsShare` 25% to the enemy, in `enemyStrike`, world.js). Icons: mount row of
  `compup-skills` from `art-source/compup/skills-mount-new.png` (build-compup-art.py). The Cloud War fight draws the heals (see Cloud War fight). Cloak and Footprint too (same day, 16 photos): fixed
  passives. Cloak at Lv. 50 / 91 / 191 / 291 / 391: Tidewoven Might ATK +12, Cloudsong Veil HP +1,250, Mistveil Ward ELEM. DEF Bonus +1.5%, Starwhirl
  ELEM. ATK Bonus +2.5% (`elementalDefensePercent` / `elementalAttackPercent`), Riptide Cloak (a blow has `tideChance` 10% to be cut by `tideCut`
  50% for 3 s, cooldown 60 s, in `enemyStrike`). Footprint at Lv. 1 / 91 / 191 / 291 / 391: Ember Pawprint ELEM. ATK +5, Warding Pawprint ELEM. DEF +5,
  Fury Trail (an attack has `furyChance` 10% of +10 Crit Rate for 5 s, cooldown 60 s, in `updateBattle`), then our own Trailwind Vigor HP +2% and
  Comet Stride ATK +2% (the photos showed only three). Icons from `skills-cloak-new.png` / `skills-foot-new.png`. Back Accessory (2026-12-07, 12 photos): four
  tier passives per LOOK (`CompUp.backTierSk(skin)`, `back.tierAt` [20, 30, 40, 50], looks' own tier T0-200): T20 Lifespring HP + DEF, T30 Wildblade
  ATK + ARP (flat 175 / 4 and 9 / 4 x `tierMul` SR 1 / SSR 1.25 / MR 3.4), T40 / T50 percents by kind (SR Breaker's Edge ARP Bonus 5 /
  Ironclad DEF Bonus 6; SSR Starforged Vigor HP Bonus 2.5 / Dawnlit Fury ATK Bonus 3; MR 5 / 6), all owned looks count (`backTierSkFx` in
  `backStats`). A row of four discs on the Tier-up page (`cuBackTierCard`, locked = grey with "T40"), icons = atlas row 3 cells 0-3
  (`art-source/compup/skills-back-new.png`). The Special Skills (Tomes) stay.
  Tail (2026-12-07, user: "there is no tail in the reference, so ours, by analogy with the others"): fixed passives like Footprint, at Tail
  Lv. 1 / 91 / 191 / 291 / 391 (`skillAtBy.tail`): Swish Dodge +30, Ember Tip ATK Bonus +2%, Fluff Guard HP Bonus +2%, Tail Whip (when a
  blow lands: `whipChance` 12% to stagger the enemy `whipStun` 1.5 s, cooldown `whipCd` 30 s, in `enemyStrike`, world.js), Crown Tail ATK +2% /
  DEF +2%. No slot uses the levelling skill model any more (`skillAt` stays for `back`'s unused rows).
- Upgrade page (2026-12-06, user photo of the reference's Upgrade page): five skills per companion (`CompUp.skills[key]`,
  atlas `compup-skills` 5 x 6 by `build-compup-art.py`) open at companion Lv. 5 / 20 / 60 / 120 / 200 (`skillAt`) and rise one
  level every `skillStep` 20 levels up to 10 (`skillLv`, `skillFx`: percent stats, dodge, accuracy; added to the slot, counted
  for every companion like its growth); row left of the charms, card `cuSkillCard`. Hide checkbox (not mount, `cuHide` ->
  `companions[key].hidden`: looks only). "Privilege Bonus 7%" ribbon (`cuPrivRibbon`): the Companion Privilege adds `privPct`
  7% to every companion's slot % ; Go Now opens the offer. Percent stats show as "x%" (`cuRows`).
- Mount page (2026-12-06, 14 user photos of the reference's Mount Upgrade / Tier-up / Mount Preview): the Mount has its own
  three feeds instead of the charms (`CompUp.charmsBy.mount`, `charmsOf(key)`; same slots in `ch[key]`): Windbell Fruit HP +60,
  Duskglow Fruit DEF +3 (2 a level), Drakeblood Fruit HP +240 DEF +12 Mount Stats +1% (2 a tier); bag items `fruitWind/fruitDusk/
  fruitDrake` (icons `forge-<id>`, image model); the Mount Material Dungeon pays them (`dungeonPay` uses `charmsOf`). Tier forms
  (`CompUp.forms.mount`, one form EVERY tier since three more photos: T1 Silver Tabby, Moon Rabbit, Honey Bear, Bamboo Panda,
  Frost Wolf, Emerald Stag, Cloud Ram, Amethyst Panther, Sunfire Lion, Thunder Tiger, Azure Drake, Golden Gryphon, Starlight Kirin,
  Midnight Steed, T15 Rainbow Phoenix; strip frames purple T1-5 / orange T6-10 / red T11-15 `formRar`; the Tier-up stage and the
  Preview show the creature alone from the empty-saddle atlas `male-mounts-N` via `cuMountArt`): a tier reached
  owns that mount for free (`formOwned` read by `ownsMount`). Tier-up page: the stage shows the form (title "T5 Emerald Stag",
  ‹ › `cuFormGo`, locked forms dimmed "opens at T6"), Preview (`cuFormPreview`: light pop-up, big picture, Stat Bonus, form strip
  with T chips) and Transform (`cuTransform` = ride it, `S.mountPick`). CSS "Mount tier forms". Placeholders.
- Morphing stats like the reference (2026-12-06, user: "the main thing is the stats", 7 photos of the Morphing tabs SSR / UR / MR /
  SP): per star, at 1/40 of the reference: gold SSR looks ATK +30, HP +300, ARP +15, DEF +15, slot Stats +5% (`CompUp.rars`, ARP
  added to `morphStats` / `slot`; SR half); Star Rites UR skins 24x that + ATK% / HP% +3 a star (`Rites.skinStats` elf-ur / mount-ur
  720 / 7,200 / 360 / 360 / 3 / 3, rite mount-ssr 60 / 600 / 30 / 30 / DEF% 1.5) and 10 stars (`Rites.skinTiers` 10, was 5).
  The reference's MR (one luxury throne) and SP (two divine beasts) tabs are NOT built (they would need new mounts with riding art).
- Companion gear stats like the reference (2026-12-06, 8 photos of the Mount Equip item cards, T23 Red +77): per tier x quality,
  offense ATK 10 + ELEM. ATK 40, defense HP 100 + ELEM. DEF 40 (was Accuracy / Dodge; reference ATK 24,000 / ELEM 96,000 at 1/40);
  enhance only +0.1% a level (`enhStep` .001; reference +77 = +4%); two Perfect lines n = .08 + .12 x tier and 2n (offense ATK% +
  DEF Bonus, defense HP Bonus + ARP Bonus; T23 2.84 / 5.68 as in the photos); Starlight Set `setTiers` [2] ELEM. ATK 46, DEF Bonus
  1.8%, gear +17%; [4] ELEM. DEF 68, HP Bonus 1.35%, gear +25.5% (`setGive` added in `slot`, shown "(n/4)"); mount pieces renamed
  Rein / Stirrup. The reference's two extra "+" slots and Companion Gear Assist are not built.
- Synthesize window (2026-12-06, 3 photos of the reference's companion gear Synthesize): `cuSynthPop(k)` light pop-up `.cu-sypop`:
  companion list left ("Mount Gear" opens "Red T1 / Orange T1" entries with red dots), result tile in a ring with its base stats and
  Perfect, "At least 3 pieces" / "100% success", six places (3 open, 3 locked), Add (fills 3), Synthesize, the six slots below with
  how many input pieces each has; tap a slot = the piece to craft. Rule `CompUp.synthMake(s,k,t,q,slot,uids)`: three pieces of one
  companion, tier and quality, ANY slots -> one of the next quality in the chosen slot (`synthInputs`, `synthOptions`; old `synth`
  kept). Defense pieces HP 200 per tier x quality (reference Orange T1 HP 20,000 vs ATK 1,000); Orange has one Perfect line (2n).
- Elf tier forms (2026-12-06, 9 photos of the reference's Elf Tier-up / Elf Preview, T1 Meose ... T8 Black Flame Demon): the tier
  forms work for the Elf too (`CompUp.forms.elf`: 15 gold elves dreamveil, bluebell, firefly, leafling, acorn, bubble, mushroom,
  candy, snowdrop, sunny, moonmoth, spark, crystal, starwisp, prism); UI generalised (`cuFormView(key,tier)`, `cuFormInfo`,
  `cuFormGo(key,d)`, `cuFormPreview(key,i)`, `cuTransform(key,id)`: an elf form reached is added to `S.companionSkins` and worn;
  `cuForm` is per key). Every tier above T1 also gives flat `CompUp.tierGive` ATK 7 / HP 140 / ARP 3 / DEF 3 (reference 70 / 1,400
  / 30 / 30), before the slot %; the Preview shows the next tier's gain.
- Gear window rules (2026-12-06, 9 photos of the reference's Mount Gear Advance / Sublime / Enhance): the enhance level belongs to
  the SLOT: `CompUp.equip` gives the new piece the worn piece's level and the old piece the new one's (no loss, no copy; clamped to
  the quality cap); the "?" texts state the reference's rules; Sublime's row reads "<Companion> Gear +n%". Not built: a different
  Sublime item per slot, Bash Rate, the extra Phantom Sourcestone from T30.
- Cloak page (2026-12-06, 8 user photos of the reference's Cloak Upgrade / Morphing): own three feeds `charmsBy.cloak` = Rimefrost
  Mantlet ELEM. ATK +3, Tidewhisper Mantlet ELEM. DEF +3 (2 a level), Seer's Mantlet ELEM. ATK / DEF +6 + Cloak Stats +2% (2 a
  tier) (bag items `capeRime/capeTide/capeSeer`, icons `forge-<id>`, Cloak Material Dungeon pays them); growth per point ATK 3, HP
  120, ELEM. ATK / DEF 3 (reference 119 / 4,752 / 124 / 124 a level); Morphing `rarsBy.cloak` (`rarsOf`, `morphStats(rar,stars,key)`)
  SR ATK 18, HP 183, ELEM. ATK / DEF 9, +5% a star (Pink Phantom kind), SSR ATK 62, HP 250, ELEM. ATK 25, ELEM. DEF 12, +10%
  (Cyberwatch kind); six grand cloaks are SSR for 1,800 gold (`companionSkinSSR`).
  UR / MR cloaks (3 more photos, "Coronation Ceremony" UR ATK +4,800 HP +48K ELEM +2,400 +10% a star; MR "Dreams Come True"
  ATK +3,600 HP +36K ELEM +1,800 +15%, a Cloak Skin item): one UR cloak per rite in `Rites.skinsBy` (kind 'cloak', w 1: Moonhalo
  Vestment, Starfall Regalia, Bloomcrown Mantle, Hoardflame Mantle; `skinStats['cloak-ur']` 120 / 1,200 / 60 / 60, `skinPct` 10%
  a tier via `CompUp.ritePct`; a win puts "cloak:<id>" in `S.companionSkins`). MR Dreamweave Veil (`mr: true`, `rarsBy.cloak.MR`
  90 / 900 / 45 / 45 / 15%): bag item `cloakDream` activates then stars it (`CompUp.useSkinItem`, `cuSkinItem`); SVIP 6 pack +1,
  SVIP Shop `ps9` 1,288 prisms (1 a week, SVIP 6). Art: paintings `companions/cloak-<id>.webp` + `icons/cloak-<id>.webp` (image
  model) -> `comp-cloak-<id>`, `comp-icon-cloak-<id>` (`behind_layer` for just those ids); `forge-cloakDream`. Morphing tabs SR / SSR / UR / MR.
- Footprint page (2026-12-06, 12 user photos of the reference's Footprint Upgrade / Morphing; "these traces usually drop in the
  gacha Priceless Treasures"): own three feeds `charmsBy.footprint` = Tidefang Clawmark ELEM. ATK +3, Dunefang Clawmark ELEM. DEF
  +3 (2 a level), Sunfang Clawmark ELEM. ATK / DEF +6 + Footprint Stats +2% (2 a tier) (bag items `clawTide/clawDune/clawSun`,
  icons `forge-<id>`, the Starstep dungeon pays them). Morphing `rarsBy.footprint` (no ATK, like the reference's Frost Trace): SR
  HP 100, ARP 5, Accuracy / Dodge .05 a star; SSR (Snowflake Steps, Spark Steps, Moon Glow for 1,800 gold) twice that;
  `morphStats` takes `acc` / `dod`. Seven UR trails, Star Rites only (`skinsBy` kind 'footprint': Starfall Cometfall / Stormstride,
  Moonwell Lullaby / Aurora, Bloom Verdant Whirl / Papillon, Dragon Hoard Cinderplume; `skinStats['footprint-ur']` HP 4,800, ARP
  240, Accuracy .6, Dodge .4, ATK% / HP Bonus 3 a star): skin band AND the altar's Rare selection row (`tiers.rare` item ['foot']
  = the rite's trail with the fewest copies, limit 2 an event). Art (image model) `art-source/steps-ur/<id>.webp` ->
  `comp-step-<id>` (whole trail, cards) + `-mark` (lower-left mark, faded edges, home track) by `scripts/build-step-ur.py`.
  The room's footprint stage hangs the track on the figure (`.cu-stepfig`), so it stays at her feet. Fixed: item cards'
  "Companion" button always opened the Elf (`companionKeyNext`).
- Back Accessory page (2026-12-06, 8 user photos of the reference's Back Accessory: own tier per look, Basic / Fine / Advanced
  essences, Exquisite / Ancestral tabs, MR Pharaoh's Afterglow, a Special Skill per look): modes Tier-up / Morphing / Equip
  (`companionModes`). Every owned back look has its OWN tier T0-200 (`CompUp.back`, `backUp`: essences `matBack` 20 /
  `backEssFine` 100 / `backEssAdv` 300 points, Basic spent first, overflow stays on the bar; need {SR 9, SSR 15, MR 38} x (t+1);
  per tier `per` SR ATK .28 HP 5.5 ARP / DEF .1 ... MR 2.9 / 58 / 1.2) and a Special Skill (`back.skills` x `skillMul` SR 1 /
  SSR 2 / MR 6; replaced, see Special Skills below); all owned looks count (`backStats` in `slot`). Morphing `rarsBy.back` SR ATK 8 HP 150 ARP / DEF 3, SSR 20 / 400 / 8, MR 212 / 4,250 / 88 a star (no %).
  Tabs `cuBackGroup` Exquisite (SR / SSR) / Ancestral (MR) (`cuBackStrip`). Four SSR looks for 1,800 gold (`companionSkinSSR.back`).
  MR Sunwatch Halo (`backSunwatch`, SVIP 7 pack + SVIP Shop ps10) and Rosethorn Reliquary (`backRose`, SVIP 8 + ps11), copy items
  through `useSkinItem`. Dungeon pays Fine essence + an Advanced chance. Optional `S.compup.bt {id:tier}`, `bp {id:points}`.
- Back Accessory Special Skills (2026-12-06, 10 user photos of the reference's Special Skill window; "red and orange skill books
  drop in the gacha, Events = gacha"): SR / SSR looks have two skills, MR three (`CompUp.backSkills`): main skill
  (`back.sk` verdant / stone / keen / lucky in turn, MR sunforged; flat stats x `skillMul` SR 1 / SSR 1.5, Lv. 0-20, cost
  `backSkillCost` 1 + floor(lv/2) Pack Skill Tomes = 4 / 5 / 6 at Lv. 6 / 8 / 10 as in the photos) and bonus skills (Rampart Ward
  DEF Bonus +1%, Plate Breaker ARP Bonus +1%, Phoenix Pulse HP Bonus +.5%, MR Blazing Edge DMG Bonus +.5% a level, Lv. 0-10,
  1 + floor(lv/3) Grand Pack Skill Tomes). Levels in optional `S.compup.bk {lookId:[lv,lv,lv]}` (validated), only owned looks
  can raise. Window `cuBackSkills(id,i)` (`.cu-bspop`): every look with its skill discs (atlas `compup-bskills` 9 x 1 from
  `art-source/compup/bskills.webp`, build-compup-art.py), owned first by tier, chosen skill below (now -> next, tome tile =
  `cuBsTome` card with "Star Rites", Upgrade `cuBsUp`); red dot `backSkillDue` on the stage button. Tomes `backTome` /
  `backTomePlus` (icons `forge-<id>`, image model) only from Star Rites Celestial Bloom (`Rites.commonBy.bloom` orange,
  `rareBy.bloom` both). Fixed: bag rarity codes of the new back / cloak items were 'e' / 'l' (only b p o r exist).
- Bonus through `CompUp.bonus` in `stats()` (everything but the plain growth, which `bonuses()` already gives). Optional save
  `S.compup {x, tp, ch, st, eq, bag, uid}` (`CompUp.valid`). Icons (image model) `forge-compStone/charmDust/charmMist/charmSun/
  compDust`; chat preview: `compup-*`, `forge-comp*`, `forge-charm*` in `STORE`. Not built: Advance /
  Sublime, Gear Assist, extra gear slots, Transform by tier.
- No ×10 on the Upgrade page (2026-12-12, user: "we do not need such ×10"): only the gold Upgrade button (`cuUpgradeBody`).
- Quick feed "+" (2026-12-12, user photo of the fruit card's Use 1 / 10 / all: "just a + that uses them at once, in the rush speed matters"):
  every feed tile (companion charms / fruits `.cu-charm`, the rooms' feed tiles `.wg-fe` in Wings ... Wonder Bloom) carries a green "+" (`quickPlus`,
  `quickFeed` in app.js, map `QUICK_FEED`): a tap uses as many as the limit allows with no window and floats "×n"; grey when the bag has none;
  nothing usable = the old card opens. Tiles slightly bigger (CSS "Quick feed").
- Gear bag explained (2026-12-12, user circled the blank area of the Equip page: "what is this empty place"): the companion gear bag has a
  header "<Companion> gear bag n/120"; empty, it shows the slot's gear picture, "No spare <Companion> gear yet", where pieces drop and a gold
  "Go to <dungeon>" (`cuBagEmpty`, `skinDunGo`); empty cells of a partly filled bag are dashed ivory (they were invisible). CSS "Companion gear bag".

## Pets tab (2026-11-19)
Home -> Pet (`cityPet()` in `gear-ui.js`, screen id `cityPet`) was rebuilt after four reference photos (root
`.spirit-room.den`, classes `den-*` in `stage.css`). It always showed flat vector animals (`dragonSVG`) for d0-d3 although
painted art existed; now every pet uses its painting (`petPicture`: `d0..d3.webp`, `familiar-<n>.webp`), and the titles
of d0-d3 say what the paintings show (Grove Dragonling, Ember Drake, Moon Dragon, Star Dragon; names unchanged).
- Formation: team power, Recommended Lineup, a stage with the chosen pet in front and the other two deployed pets
  behind, two skill rows whose tags are REAL numbers (team ATK, badge, kind, stars), level bar, four stats with the
  gain of the next upgrade, one cost line and golden button for the mode chosen in the sub-tabs Pet Feeding / Pet Stars
  / Pet Badge (`petMode`; `petFeed`, `starPet`, `forgePetBadge`), then the three deployed cards with Replace.
- Gallery: rarity badge, name, big art, Summon and Badge side buttons, star row, six-node star track (+30 ATK each),
  shard line with Star-up (or Unlock for gold), strip of all 54 pets. Assist: 3 primary + 12 assist cards. Badge: forge.
- Cards (`petCard`): rarity ribbon and colours (`petRarity`: c r e s l), painting, stars, name, level; the picker modal
  uses them too (`.den-picker`). Text buttons carry an empty svg (`denPlain`) so `decorateArt()` adds no stock icon.
- Second pass (eight more reference photos), with RULE changes in `gear-data.js`:
  - Spare copies: a summon that lands on an owned familiar adds one (`S.petSpares {id:n}`, optional, validated; it
    still gives +100 gold). Synthesize room (`petPage==='Synthesize'`, opened from Gallery): six spare copies of one
    rarity make a random pet of the next (`synthChain`: Common->Rare->Epic->Super Rare, `synthNeed` 6,
    `synthesizePet`); a pet she has already becomes a spare copy. Add fills the six places, Batch repeats while copies
    last, the result opens a Congratulations modal (`synthShow`). Only familiars have copies; d0-d3 do not.
  - Assist has four pages of twelve slots (`assistPages` = hero level 1, 50, 150, 300; `assistSlots`), so up to 48
    assisting pets add their ATK to Reina. This raises late-game attack; the user asked for the reference layout.
  - Gallery: red stars with the next star shown, Pet ATK and star bonus now -> next, Synthesize side button.
- Not done: pet gear/talent/skins/evolution of the reference (we have none); familiar paintings are 512 px and
  slightly soft on the big stage at 2x.
- Pets fight beside Reina (user: "these pets are also fighting in dungeons and always with Reina"): in every crawl
  hall (dungeons and EXP dungeon) the three Primary Pets trail behind her (`crawlPets`, `movePets`, `PET_SPOTS` in
  `dungeon-crawl.js`) and, once the enemy is engaged, each sends a bolt every 2.4 s for 35% of its own ATK
  (`petSupport`, called from `updateBattle` in `world.js`; `PET_HIT`, `PET_PACE`). This is extra damage on top of the
  ATK the pets already lend Reina. Jungle Trek shows her first two deployed pets instead of fixed d0/d1 (`trekCrew`).
  `petArtId(id)` maps a pet id to its art id. Spars and Castle Defense do not show pets.

- Pets in the tab (user: "launch pets in the tab"): Wonders -> Pets (`collection()` with `filter==='dragon'`, also the
  Pets section tab) now opens the Pets room instead of the old flat-animal gallery; `petBack`/`petLeave()` make its
  back arrow return to Wonders (Wings), or to the city when opened from there. Pet Summon moved into the room
  (`petPage==='Summon'`, from Gallery; `summonPets` shows painted `petCard` results). `dragonSVG` returns the painting
  for d0-d3 everywhere; the flat drawing remains only for Emberheart's evolution preview (explicit `stars`).
  `showPetGallery` is no longer reachable from the UI.

- Sharp, visible pets (user sent a screenshot of a grey silhouette: "where are they, draw them clearly"): pets not
  collected yet are shown in FULL COLOUR with a padlock chip on the card and a "Not collected yet" ribbon on the stage
  (never grey them out again). The 50 familiars were repainted at 1024 px by the image model from the old 512 px
  paintings (same designs, crisper outlines, no haze); sources in `art-source/familiars/`, built to 720 px by
  `scripts/build-familiars.py` (takes about 5 minutes; run it in the background). Cache tag `?v=sharp3` in
  `gear-data.js` (the chat builder patches that exact string). Hosted bundle headroom about 1.13 MB.

- Animated pets (2026-11-28, user: "animate the three pets beside her"): every pet (d0-d3, familiars 4-53) has two
  image-model frames (idle breath, attack with a burst of magic; `art-source/pet-anim/<id>-<f>.webp`, WebP q95). 
  `scripts/build-pet-anim.py` aligns them on the ground line with the SAME square as the game picture (familiars: the
  bbox square of build-familiars.py) into `pet-anim-<id>` (3 cells of 640, the picture square at 74..566 of a cell, 15%
  pad for lunges). `drawPetAnim` (dungeon-crawl.js) is used by the crawl halls and the Cloud War fight (breath every
  0.65 s, attack frame while it fires, `PET_ANIM_*`); the home pets are `petAnimSvg` (an SVG whose picture steps
  through the cells with SMIL, an attack pose every ~6 s, the three out of step). Chat preview: `party-*`, `cloud-sky-*`
  and the small Cloud War place icons went into `pack-small` to make room for the 54 sheets under 511 files (the map
  draws them through `artPath` now).
- Smooth pets (2026-12-06, user: "the pets jerk somehow, make the animation smoother"): the two idle cells are different
  poses, so swapping them every 0.65 s read as a twitch. Now idle = cell 0 breathing from the feet (`PET_BREATH_S` 2.6 s, scale
  y +2.2% / x -0.8%, eased), the attack cell FADES in and out over it: canvas `drawPetAnim(...,atk 0..1)` with `petKickShape(f)`
  (fade in .18, hold, fade out .32; smooth lunge sin), strikes last `PET_KICK` .5 s (crawl) / .5 s (Cloud War); home
  `petAnimSvg` = animateTransform breathing + an opacity-faded attack layer every `PET_HOME_CYCLE` 8.4 s (spline-eased SMIL).
- One pose at a time (2026-12-07, user circled the pets: two figures at once during an attack): the attack cell faded in OVER
  the idle painting, so both showed. Home SVG: idle and attack layers swap with complementary opacity in `PET_SWAP_S` .06 s
  (attack 0.80-0.92 of the 8.4 s cycle); canvas `drawPetAnim`: alphas complementary and only between a = .35 and .65,
  `petKickShape` fades .12 each way. Checked frame by frame (140 ms) on the home screen.
- ONE picture, no frame swaps (2026-12-07, user: "smooth animation, not switching between the two"): the attack cell is no
  longer shown anywhere. Home `petAnimSvg`: cell 0 breathes, sways about the feet (`PET_SWAY_S` 5.2 s, `PET_SWAY_DEG` 1.6) and
  every `PET_HOME_CYCLE` 8.4 s does a spline-eased pounce (crouch, hop `PET_HOP`, stretch, squash on landing). Fights
  `drawPetAnim`: the same picture with sway, and a strike = squash / stretch (`PET_STRIKE_X/Y`) + a soft light rim
  (`PET_STRIKE_GLOW`); the caller's lunge / hop is unchanged. Do not bring the two-pose swap back.
- Pets apart in fights (2026-12-07, user: "everything per plan"; they stood in a clump and hid each other): crawl halls
  `PET_SPOTS` [-74,-22] [-160,0] [-100,66], `petSpot(h,i)` keeps the spacing as a group (slides in y inside `PET_FLOOR`
  232-378, narrows in x near the left wall `PET_LEFT`); Cloud War fight `CLOUD_PET_SPOTS` (gear-ui.js) right-front,
  left, back (the back one drawn behind Reina), bolts start from those spots.
- Pet Gear and Pet Talent (user sent 15 reference photos, no text; original names, icons and numbers, similar
  mechanics). Formation sub-tabs are now Pet Feeding / Pet Gear / Pet Talent (`petModes`; Star-up stays in Gallery,
  the badge forge in the Badge tab). Both systems belong to the Primary Pet SLOT (0-2), stay when the pet is replaced,
  and count only while a pet stands in the slot. Rules in `gear-data.js`, optional save fields, validated:
  - Gear (`S.petGear` = 3 x 8 levels, 0-100): eight pieces (`petGearPieces`), ten levels per tier (T1-T10), gold per
    level and shards for the first level of a new tier (`petGearCost`); Horn/Fang/Claw/Orb add pet ATK (+4), Collar/
    Plate Reina HP (+30), Brace/Ring Reina DEF (+6); set bonus = lowest tier x 4% bolt damage (`petGearBonus`). UI:
    `petMode==='Gear'`, tiles left and right of the pet, Upgrade and x10 (`petGearUp`). No bag, synthesis or reset.
  - Talents (`S.petTalents` = {seals, books, slots:[{open, cells[15], locks, target}]}; starts at 300 seals): sixteen
    talents (`petTalents`, eight attack that shape that pet's bolts, eight guard that strengthen Reina), fifteen cells a
    slot (six open, more for seals). Learn (60 seals, +50% per lock) inscribes a random missing talent into an empty
    cell or over a random unlocked one; Prophecy (one book) shows the result first (Keep / Let go, `talentPending`);
    Learn Target makes one talent four times likelier; Supreme talent Dragon's Roar awakes at twelve talents (every
    fifth bolt x3). Talent Shop (`petPage==='TalentShop'`): Prophecy Book 50, any talent scroll 400 (needs an empty
    cell), Fragment exchange (spare copies or 1,000 gold -> seals). Seals also come from dungeon guardians (+30) and
    Jungle Trek chests (+10 each). Pages: `petPage==='Talent'` (`talentGo(slot)`), back arrow to Formation.
  - Fights: `petBolt(s,slot,id,ctx,rng)` and `petBoltPace` replace the fixed 35% / 2.4 s in `petSupport`;
    `talentGuard` runs Mending Breath and Last Stand. Stat talents and gear HP/DEF are added in `stats()`.
  - Icons: three atlases `comp-pet-talents` (4x4, order of `petTalents`), `comp-pet-gear` (4x2), `comp-pet-misc`
    (seal, book, supreme, scroll) from `art-source/pets/`, built by `scripts/build-pet-talents.py`; shown through CSS
    variables set once by `petArtVars()` (`denIcon`). Buttons that hold only an `<i>` icon need `denPlain`.
  - Balance is NOT play-tested; hosted bundle headroom about 0.77 MB.

- Three pets beside Reina (user: "3 pets are always on screen next to the hero, but first they must be placed in the
  chosen window"): the home screen shows exactly the pets of the three Primary Pet slots (`home()` in `app.js`,
  `.city-pet-<slot>`: slot 1 left, slot 2 right, slot 3 in front on the stone circle); an empty slot shows nothing, no
  stand-in pet any more. Jungle Trek runs with all three (`trekCrew`, `g.pets[3]`); dungeons already did.
  Second request: larger and closer to her (pets 21-22% wide, about a third of her height, touching her sides).

- Pop-ups, not full-screen dialogs (user, with a screenshot of the talent guide filling the screen): every dialog of
  the Pets room opens through `popup(html)` (`app.js`), which is `modal()` plus the class `den-pop` on `#modal`: a card
  at most 430 px wide and 74% of the height, centred, small text, scrolls inside, no "Menu" button under it.
  `modal()` removes the class again. Use `popup` for new information and choice windows; buttons in them need
  `denPlain` too. The user plays in the chat's side pane (about 590 x 690 px), so check pop-ups at that size.

- Item cards (user sent five photos of shop tooltips; "names can be different"): tapping a ware in the Talent Shop
  opens `talentWare(id)`, a small card (red head with icon, name, type, "For: Slot N"; "Item Description"; reason when
  it cannot be bought; Buy with the price). Buying happens only from that card (`talentBuy`). Wares that cannot be
  bought are dimmed (`.den-off`) but still open their card. Reuse the `.den-item` card for other shops.

- Full talent shelf (eight more shop photos: about twenty talent books, some named "Top ..."): `petTalents` now has
  24 talents, twelve attack and twelve guard. New: Venom Fang, Tidal Flux, Loyal Heart (Crit +2%), Swift Bond
  (Speed +4), Calm Mind (Crit RES +3%), and three `top` talents (Apex Fury, Apex Star, Apex Aegis) that never come
  from Learn or Learn Target, only from a 1,000-seal scroll (`talentTopScroll`, `talentPrice(id)`); Top wares have a
  gold card and a star chip. Icons: `art-source/pets/extra.webp`, atlas `comp-pet-talents` is now 4 x 6.
  Notes in the Pets room are a small pill at the top (`body[data-screen=cityPet] .toast`), not a big banner.

- Counter talents (the reference has "Counter" and "Counter shake"; user: add them if worth it): 26 talents now.
  Riposte (guard): when a hit lands on Reina the pet strikes back at once for 60% of a bolt, once every 3 s
  (`petCounter(g)` in `dungeon-crawl.js`, called at the end of `enemyStrike` in `world.js`; `riposteShare`,
  `riposteEvery`). Aftershock (attack): a hit on Reina charges the pet (`p.charged`), its next bolt deals double.
  Icons in `art-source/pets/counter.webp` (atlas row 7).

- Third talent shelf (user sent fifteen photos of the reference's common skills, "add them"): 39 talents now. Thirteen
  new, original names: Fierce Spirit (+7%), True Aim (+10% vs bosses), Keen Eye (7% crit x1.5), Stunning Bash (15%
  stun: enemy's next attack 1 s later, `g.enemyCD`), Ambush (+7%), Toxic Blade (10% poison, 1% max HP a second for
  5 s, `g.poison` in `petSupport`), Wavering Tide (90-120%), Duelist's Art (+4% Reina damage in Star Duel per pet,
  `duelBoost`), Oak Heart (HP +3%), Steadfast (10% to shrug off a power strike, once per 15 s, `petShrug`), Bulwark
  (-8% power-strike damage, `petBulwark`), Unshaken (Crit RES +2.5%), Thorn Echo (20% to strike back for 10% ATK, in
  `petCounter`). Odds and numbers in `talentOdds`, `talentNums`. Icons: `art-source/pets/shelf3.webp` (4x4 sheet, 13
  used), atlas `comp-pet-talents` is 4 x 10. `build-hosting-avif.py` now uses quality 40 (bundle headroom ~62 KB).
- Talent colours (user: "red are strong, the other colour weak"): badge colour now shows STRENGTH, not kind. All
  common talents are green enamel, the Top talents red: `build-pet-talents.py` recolours each tile's enamel by hue
  (`enamel()`, tiers read from `petTalents` in `gear-data.js`). The kind is a corner chip like the reference
  (`talentIcon` adds `.tal-atk` orange sword / `.tal-def` green shield, CSS at the end of `stage.css`).
- Strip keeps its place (2026-12-08, user: scrolling right and picking another pet always jumped back to the first one): `cityPet()` remembers the `.den-strip` scrollLeft and puts it back after redrawing the same page.
- Light look (2026-12-02, visual rule): every page, sub-mode, the bottom bar and the room's pop-ups are light (sky-blue to
  ivory, gold ribbon, ivory panels / chips, dark text); CSS only, block "Pets room, light look" at the end of `stage.css`
  (scoped `body[data-screen=cityPet]`); pet cards, odds tiles and evolution auras keep their colours.

## Back buttons (2026-11-20)
User circled a tiny "‹" in a corner: "check all back buttons everywhere, draw them clearer, not so small, with a special
icon in the style of our game". One painted icon, `ui-back.webp` (gold-rimmed blue disc, ivory arrow; image model;
`art-source/ui/back.webp`, `scripts/build-ui-icons.py`), is now the only Back sign:
- Corner back buttons carry the attribute `data-back` (their "‹" text stays for screen readers but is invisible): all
  city rooms (`.spirit-nav`, `.comp-back`), Harvest Pairs, Jungle Trek. CSS at the end of `stage.css` draws the icon,
  at least 52 px, without frames. A new room's back button only needs `data-back`.
- `uiIcon('back')` returns the same icon (`.back-ico`), so text buttons "Back", "Back to ...", "Return to ..." and
  "Hero" get it too (`actionArtName`).
- The global "Menu" pill (`.return-to-menu`) shows the icon plus the word, sits top-left, and is hidden on screens
  that have their own `data-back` button (`body:has(...)`), where it used to cover the title.
Checked on 36 screens at 590 x 690. Never use a bare "‹" or "←" for going back again.

## Bag, Warehouse, Devour (2026-11-20)
Light since 2026-12-02 (visual rule): Bag, Gear Crafting (+ Tier-up), Warehouse, Devour and their bottom bar use the CSS
block "Satchel rooms, light look" at the end of `stage.css` (scoped by `body[data-screen=...]`; other rooms reuse
`.satchel` and stay as they were): sky-blue to ivory room, ivory / gold cards and pills, tiles white fading into `--rarity`.
Gear Crafting fits 590 x 690 without scrolling (CSS "Gear Crafting fit": smaller orbit / tiles, the work column spreads on tall
screens); the bottom-bar back button of the four rooms grows with the bar (52 px minimum, ~77 px on the iPad).
User sent 12 reference photos ("the bag and its contents"). Home -> Bag (`cityBag()` in `gear-ui.js`) kept its layout and
got contents; the bottom bar (`satchelNav(here)`) now leads to four real screens: Bag, Gear Crafting (`cityCraft`,
unchanged), Warehouse (`cityVault`), Devour (`cityDevour`). Rules in `gear-data.js`, all numbers are placeholders.
- Smaller tiles (2026-12-10, user: "the icons are very big"): Bag, Warehouse and Devour grids are 8 a row (`BAG_COLS`, `bagPad` pads to
  it; CSS "Bag tiles smaller"), was 6.
  Wings and pet beside Gem / Star / Enhance are full tiles like the gear rails (`.bag-slottile`, lilac / pale green; user photo of the reference Bag).
- Items: `bagItems` (16 stackable things: two XP items, two coin items, Oak / Moon / Winged Chest, Armourer's Crate,
  Vigor Tonic, Wish Ticket, Pet Egg, Seal Satchel, four material bundles). Optional save field `S.bag {id:n}`; a save
  without it holds `bagStarter`. `useBagItem(s,id,count,rng)` returns `{ok,used,gains}`; chests have a fixed part
  (`give`) and one random surprise (`pick`). Sources so far: every dungeon win gives an Oak Chest (Moon Chest on a
  first clear), beating the Jungle Trek dragon gives a Moon Chest.
- Tabs (`bagTabs`, four as in the reference): Common = items + spare equipment (worn pieces are only on the rails),
  Materials = equipment materials, talent seals, prophecy books, Pet = Pet Egg, Seal Satchel, spare pet copies with
  n/6, Ember shards, ALL. The Warehouse has Common / Materials / ALL. Do NOT add equipment tabs to the bag: the user
  rejected that reading (see Gear Crafting below). Tapping a
  tile opens the item card (`bagOpen(key)`, the `.den-item` pop-up) with Use / Use N; the result is a "You received"
  pop-up (`bagUse`, `bagGain`). Tile keys: `i:<item>`, `m:<material>`, `g:<uid>`, `p:<pet>`, `t:seals|books|ember`.
  Capacity (`bagUsed` / `bagCapacity` 150) is only shown, nothing is refused yet.
- Warehouse: stored things on top, the bag below (Common / Materials / ALL). First tap chooses (name + Deposit /
  Withdraw button), second tap on the same tile moves it (`vaultTap(side,key)`, `vaultShift`). Equipment uses the old
  `stored` flag; stacks and materials move whole into optional `S.vault {"i:<id>"|"m:<id>": n}` (`vaultMove`); stored
  materials do not count for costs. The old Gear -> Warehouse page (`gearWorkspace`) still exists.
- Devour: the Glimmer Maw eats spare equipment (`devourable`, `devourGear`): essence by tier, grade, stars, enhance
  (`devourWorth`), levels by `devourNeed`, each level +6 ATK, +60 HP, +5 DEF (`devourStep`, added in `stats()`);
  optional `S.devour` (total essence). Stars and gems on eaten pieces come back as shards and gems.
- Art: `art-source/bag/items.webp` (4 x 4 sheet in the order of `bagItems`) and `maw.webp`, built by
  `scripts/build-bag-icons.py` into `comp-bag-items` and `comp-bag-maw`. Tiles need `denPlain` (stock icons).
- Quality ladder and Gear Crafting (user 2026-11-21, ten photos of the reference: "they are gathered not from 1
  star but from 2 stars, and those are orange; a red 2-star is crafted from orange ones; they drop in the dungeon
  together with purple and blue ones, which can then be devoured"). Rules in `gear-data.js`:
  - `gearRanks`: Blue (0★), Purple (1★), Orange (2★), 2-Star Red, 3-Star Red, 4-Star Dark Gold, 5-Star Pink, 5-Star
    Relic, Rainbow, Divine Rainbow. A piece keeps its place in the optional field `rank` (validated against `stars`);
    pieces from before the ladder are read from their stars (`gearRank`, `legacyRanks`) and keep the same stat bonus
    (`bonus`, used in `detail()`). Tile frame and plate colour = quality (`--rarity`, class `q-<id>`), not tier.
  - Loot per guardian (user photo of one reference boss's haul, 2026-11-27): `bossDropCount` 6 pieces, plus `bossBag` on every
    win (Crystal Bundle, 3 Dew of Wisdom, Coin Coffer); Pet Egg stays a 5% rare drop. The red oval in her photo is a
    reference SET STONE ("material for forging T5 2-star Orange or above <name> Set; 2+ pieces give set bonuses; the set can be
    dismantled or moved to new gear without losing the stone"): a set system is NOT built yet.
  - Guardian gear odds (user 2026-11-27): each piece each rolls `bossDropTable`: Purple 80%, 1-Star
    Orange 9.5%, Orange 9.5%, 2-Star Red 1% (`bossDropRank`); Blue only on the Try-out guardian = first of each tier
    (`bossTryout`, encounter slot 0, "Try-out" tag in the lobby; `bossTryoutTable` Purple 70%, Blue 10%); never 3-Star Red. The notes below about fixed
    Orange / Purple / Blue drops and a separate 2-Star Red roll are outdated.
  - Guardians drop three pieces of one tier (`bossDropRanks` = Orange, Purple, Blue; `bossLoot` returns `entries`).
    Rare drops on top (user: "dungeons sometimes also give 2-star red, and promise all sorts of things but never
    give them"): `bossRare` = a 2-Star Red piece 3% (user 2026-11-27: "very rarely; 3-Star Red never from dungeons, only crafting"), Jewel Box 10%, Pet Egg 5%, Winged Chest 2%, each rolled on its
    own; `bossLoot` returns `rare`. The lobby's Rewards column has "Rare drops" (`dungeonLoot()`: every drop with its
    REAL chance; never list a reward that cannot drop), and the victory window names what dropped.
  - `craftGear(save,slot,tier,rank,uids,rng)`: `need` spare pieces of the quality below, same tier and family
    (`gearGroups` = Equipment / Necklace & Amulet / Rings, any slot inside the family; `craftInputs`), plus `mats`
    for Dark Gold and finer (existing materials: essence, gems, synthesis stones). It makes a NEW piece of the chosen
    slot that keeps the highest enhancement and gems of the inputs. 2-Star Red depends on the tier (user photos 2026-11-27):
    T1-4 three Orange pieces = 100%, T5-12 four, T13-20 five, T21+ six (user guessed six) places (`craftWide`), always at least three pieces,
    chance = pieces / places; six places are drawn, the unused ones locked (`places`, `.loom-lock`); 3-Star Red needs exactly three 2-Star Red pieces of the same tier (`craftChance`); a failed try loses them. The old "add a star to this piece" action is gone
    (`perform(...,'star')` refuses; the item dialog and the old Forge page point to Gear Crafting).
  - Screen `cityCraft`: quality list with tiers on the left, result tile, success rate / "At least N pieces",
    material tiles, input places (tap + to pick, tap a piece to remove), Batch (2-Star Red only) / Add / Synthesize,
    then one tile per slot of the family with the number of usable pieces; family tabs at the bottom; `?` = ladder.
  - 1-Star Orange (user 2026-11-27, photo of the reference's Devour Gear window): `gearRanks[10]` `orange1` (appended so
    saved rank numbers stay; `order` 1.5, `food`), drops from guardians, never a crafting input, Maw food (`gearFood`, `gearOrder`). Devour Gear pop-up `devourPop(tier)`
    (`.dv-pop`): tier select, every spare piece, food ticked at first, Devour EXP, Start to Devour (`devourGo`).
  - Devour: the quick button picks only Blue and Purple; Relic and finer cannot be devoured (`gearNoDevour`);
    Auto devour (optional `S.autoDevour`) feeds Blue and Purple drops to the Maw as they drop.
  - Like the reference page (2026-12-10, user photo): red "!" on a quality (any family) / tier (chosen family) when the spares for a 100%
    craft are there (`craftDot`, `craftDotAny`), a red "−" on every piece put in (tap removes it). Then (same day, user crossed out the item
    name and the text under the places: "a lot of text nobody needs, accent on the craft"): no title (name only in the tile's label / the
    preview card), no paragraph; a big result in the rune circle, "At least N pieces" / "Success rate: N%", bigger places (CSS "the craft first").
    Then (user: "the lower part sits too low, too little info at the top"): under the circle the piece's name, quality, Gear Power and its base stats as chips (`.loom-info`); the craft block follows right under it (no space-between), slot tiles at the bottom; circle smaller (CSS "Gear Crafting, info on top").
  - T1 / T2 stay (2026-12-10: removed for an hour as in the reference, then user: "we can keep T1 for the difference; T1-T4 need 3 Orange,
    then as listed"): recipes T1-T4 three Orange, T5-T12 four, T13-T20 five, T21+ six. Blue and Purple are never crafting inputs (Devour
    only). Saves of the chat preview from that hour keep their T1 / T2 pieces as T3.
    Bosses keep the 50-level bands (user photo of the reference's T3 World Boss: Try-out + 1F-4F at Lv. 100 / 110 / 120 / 130):
    `bossLevel(t)` = (t-1) x 50, `bossTier(save)` in gear-data.js; Guardian Hunt guardians of a tier stand at +0 / 0 / 10 / 20 / 30,
    gear halls' four bosses at +0 / 10 / 20 / 30 (`gearStep`).
  - Crafting starts at T3 (2026-12-10, user photo of the reference's 2-Star Red list ending at T3: "2-Star Red is crafted from T3"): `craftTierMin` 3 in
    gear-data.js, `craftRecipe` returns null below it (default tier = 3), the tier list shows T3 ... `maxTier`. T1 / T2 gear still drops; it
    can only be devoured or tiered up. Notes below about T1 / T2 recipes are outdated.
  - Lowest tier per quality (same day, user photos of the reference's lists): Dark Gold T6, 5-Star Pink T11, 5-Star Relic T7, Rainbow T13 (`craftTierBy`,
    `craftTierFrom(rank)`, else `craftTierMin` 3); Divine Rainbow T13 (user confirmed). The list and `craftRecipe` follow it.
    A route whose input quality starts later is hidden at lower tiers (`craftRoutesOf(rank, tier)`, routes keep their index `i`): Relic
    T7-T10 = Red 3-Star | Dark Gold gear | Tier-up, no Pink Gear (reference photo).
  - Star column fits the tile (same day, user: "the bottom star is cut off everywhere": five stars ran past the tile in Gear Crafting,
    the craft card and Tier-up): `starPips(n)` (gear-ui.js) = `small.pips` box 80% of the tile high holding an SVG of n star paths in a
    five-star viewBox (a container-query version still overflowed on the iPad).
  - Material cards small (same day, user: "info about crystals and materials should be small pop-ups, ours fill the screen"): `materialInfo(id)`
    opens the bag's small light card (`bagCard`) with an Acquisition row of Go buttons (`MAT_GET`), not the old full-screen modal.
    Real sources (same day, user: "where do I get them"): crystals = guardian win 12 + Crystal Bundle, Crystal Mine, Challenge, mini games;
    star shards = guardian / Castle Defense win 3, Starfall Ruins, Devour; gems = guardian win 1, Gem Grotto, Devour; essence = guardian
    win 2, Essence Spring; synthesis stones = Forge keeper (Quest Journal, 2 a day), Essence Spring from 3F, and "Buy 1 · 1,000 gold" on
    the card (`matBuySyn`, `buyStone`); and every 15th dungeon guardian beaten (`bossSynEvery` 15 on `S.dungeonWins` in `bossLoot`, also
    sweeps; user: "1 purple rhombus for 15 bosses"; tile in the victory window, n/15 row in Guardian drops). Buttons open those places (realms via `rlPick(id);go('realms')`); `bagNotes` say the same.
  - Any tier at any time (2026-12-10, user photos of the reference's list T3 ... T19 Gear: "very important to craft any T at any moment"):
    under the chosen quality the list shows EVERY tier T1 ... `maxTier` whatever her level (user: "why are they not in the list"), highest first; the column
    scrolls and keeps its place (`craftAsideTop`), the chosen tier is scrolled into view.
  - 3-Star Red grows like 2-Star Red (user: "3 only on T1-T4"; her photos of 2026-11-21 show T18 "At least 5 pieces"): `flex`, need =
    `craftWide` (T1-T4 3, T5-T12 4, T13-T20 5, T21+ 6), but no lower minimum: all places must be filled (100%). Six places, the rest locked.
    Checked against the same photos: Dark Gold 2, 5-Star Pink 1, 5-Star Relic 3, Rainbow 1, Divine Rainbow 1 already match.
    Six places on every quality (2026-12-10, photos of the reference's T18 Dark Gold / T19 Pink): the places a recipe does not use are
    shown locked (`craftRecipe` places default 6), so Dark Gold reads 2 open + 4 locked, Pink 1 + 5.
  - Input routes (2026-12-10, photos of the reference's T16 5-Star Relic / T18 Dark Gold / T19 Pink): tabs under the places
    (`craftRoutes`, `craftRoutesOf`, `craftRecipe(rank,tier,route)`, UI `craftRoute`, `.loom-routes`). Dark Gold: Red 3-Star x2 | Tier-up;
    Pink: Dark Gold x1 | Tier-up; Relic: Red 3-Star x3 | Dark Gold x1 | Pink x1 | Tier-up. Tier-up = one piece of the SAME quality and slot
    from a lower tier (worn too, "Equipped" mark; `craftCores`, `craftCorePick`) + the route's pieces of the target tier + fewer
    materials; the piece keeps its uid and climbs to the tier, always 100%. Rainbow: one route, 1 x 5-Star Relic (photo T19). Divine
    Rainbow (photos T19): 5-Star Relic x1 (dearer materials, first tab) | Rainbow x1.
    Not built: the reference's two special materials scaled by tier, the optional top "+" in its Dark Gold route.
    The light button under a reference tier list is the NEXT quality, not the chosen one (Dark Gold stays two 3-Star Red; a change to three
    was reverted the same day, user: "no").
  - Item card of the result (user photos 2026-11-27): tapping a slot tile (or the piece in the orbit) selects it and
    opens `craftPreview(slot)`, a light card (`#modal.gc-pop`, head in the quality colour): Gear Power, Gear Level,
    Base Stats (base + quality bonus), Perfect Stat, three empty gem sockets, the power of the input quality, footer
    "Reina · N Tier <slot>". The reference's male/female classes and "Unusable" weapons do not apply (one hero).
  - Not done from the photos: Tier-up and alternative input tabs (Red 3-Star / Dark Gold gear / Pink Gear), locked
    extra places, the Devour pop-up with a tier filter and the Maw's Upgrade button, Male Gear.
- Equipment art is ONE design per slot in eight tier colourways (user 2026-11-21, with photos of the reference where
  T4, T7, T16 sets share their shapes: "make all sets alike, differing a little and by colour"). All ten slots were
  repainted by the image model, one 4 x 2 sheet per slot (`art-source/gear/<slot>.webp`: ivory-green, silver-emerald,
  silver-indigo, pearl-violet, gold-white, bronze-crimson, midnight-silver, crimson-rose gold), built by
  `scripts/build-gear-sets.py` (about 3 minutes, run in the background) into `gear-<slot>-t1..8.webp` + AVIF copies.
  The head slot is a winged helmet now (it showed tiaras that read as rings; slot name Helmet, items "<tier> Helm",
  slot id still `crown`). Do not give tiers different themes again. The eight themed helmets the user liked "for
  fashion" are kept in `art-source/fashion/helms.webp` (not in the game yet). Gear art cache tag is `?v=4` (the chat
  builder patches that exact string).
- Not done from the reference: bottom-row extra slots, the star bands of Gear Crafting (ours is 1-5 Star Gear),
  capacity limits, Convert in bulk. Hosted bundle headroom is about 0.14 MB after the Summon room: add AVIF
  copies of older art (or lower their quality) before adding more pictures.

## Bag Sort opens chests (2026-11-28)
User (screenshot, Sort circled): "when you press Sort, every chest that can be opened should open". The Bag's Sort button is
`bagSortOpen()` (gear-ui.js): it uses up every item of `BAG_OPEN_KINDS` (Chest, Treasure, Bundle) and `BAG_OPEN_IDS`
(Seal Satchel), repeating while a chest drops another, shows ONE "Opened N chests" pop-up with the gains merged (opened
containers left out), then sorts by rarity. Pet Eggs, XP items, tonics, tickets and set / awaken materials are kept.
The Warehouse's Sort does the same since 2026-12-10 (`bagSortOpen(cityVault)`).

## Forge: Set and Awaken (2026-11-27)
User photos of the reference's Forge (Set tab Aurora / Star / Moon / Sun, Awaken tab; also Gear Evolution, Enchant, Deify
NOT built yet). `src/forge.js` (rules `Forge`, UI below `FORGE_UI`), shown inside the old `cityForge` room when
`smithPage` is Set, or Awaken with mode Awaken (other pages still the old placeholder). Open with `forgeGo(page,mode)`
(`go()` resets the Forge to its first page). Both belong to the equipment SLOT, so new gear keeps them. Optional save
`S.forge {set:{slot:0-4}, aw:{slot:0-20}}` (`Forge.valid`), stats through `Forge.bonus` in `stats()`. Placeholders.
- Sets chain Aurora (T5) -> Star (T8) -> Moon (T13) -> Sun (T17); a slot counts only while its piece is Orange (2★) or
  finer and of that tier (`fits`); bonuses at 2 / 4 / 6 pieces (`setBonus` x `scale`). Stones are bag items
  (`setAurora` ... `setSun`, `mat:true`, never "used"; the item card's button opens the Forge).
- Awaken: `awakenCore` crystals, cost 3 + 2 x level, cap tier + 2 (max 20), ATK / ARP or HP / DEF by slot and tier.
- Sources: every guardian 2 Aurora stones + 2 crystals (`bossBag`); Star 25%, Moon 6%, Sun 2% rare rolls.
- Art (image model): `art-source/forge/*.webp` -> `forge-<id>` 384 px q95 by `scripts/build-forge-art.py`; `bagIcon`
  uses them for items with `art:true`. Chat preview packs `forge-*` into pack-realms. Home Power Up: Set Forge, Awaken.

Gear Evolution, Enchant, Deify (2026-12-01, the other three Awaken-tab pages; slot systems like Set / Awaken, optional
`S.forge.ev {slot:0-10}`, `en {slot:[[stat,value,grade,locked]x3]}`, `de {slot:0-5}`, validated in `Forge.valid`):
Evolution I-X for Evolution Ore + gold, cap ceil(tier / 2), +`evoShare` 6% of the worn piece's base stats per stage;
Enchant = three lines drawn from the slot's pool (`enchantPools` offense / defense, grades Common / Rare / Epic / Legend,
value by the tier worn), reroll for Enchant Scrolls (+1 per locked line, `lock`); Deify 1-5 for Divine Sparks
(`deifyCost` 1/2/3/5/8), stage n needs Evolution 2n and Awakening 4n, +1.5% ATK or HP and +0.5% DMG Bonus / Reduction
per stage. Views `forgeEvoView`, `forgeEnchantView`, `forgeDeifyView` (CSS "Forge: Gear Evolution, Enchant, Deify").
Light look (2026-12-02, CSS "Forge room, light look" at the end of `stage.css`): the v301 pages Forge / Gem / Exalt (`.smith-room`)
match the light Set / Awaken pages: sky-blue room, pale-blue rune circle, tier-tinted tiles, white slot cards, light tabs and bar.
Bag items `evoOre`, `enchantScroll`, `divineSpark` (icons `forge-<id>`, image model); every guardian 2 ore (`bossBag`),
scroll 30%, spark 3% (`bossRare`). Fixed: `Forge.bonus` returned nothing for a save without `S.equipment` (starter set).

## VIP and SVIP (2026-11-27)
User: "the game treats free and paying players the same; reward those who invest", then 13 photos of the reference's VIP
room. `src/patron.js` (rules `Patron`, UI below `PATRON_UI`), screen `patron`: opened only by the SVIP emblem (the separate "VIP"
promo icon was removed as a duplicate, user 2026-11-27; red dot `Patron.due` on the emblem) in the old Rank spot right of the power plate (`patronHome`, user circled the spot; number hidden with "Hide SVIP badge"; Rankings stay in the city drawer and the More menu). Optional `S.patron {xp, vip[],
packs[], day, hide, shop{week,b}}` (`Patron.valid`). Placeholders.
- VIP 1-10 is FREE: rises with Challenge stages cleared (`vipSteps`, 144 = max, "Go challenge"); each level is a title
  with lasting stats (`vipTitles`, `vipStats` through `Patron.bonus` in stats()) and a one-time gift (`vipClaim`).
- SVIP 1-10 for paying players: EUR 1 = 100 points (`addEur` from `Topup.grant`; payment NOT connected), `svipSteps`.
  Privileges `perks` (value per level, `perk(s,key)`), all WIRED: exp (gain()), devour (devourGear), checkin (Blessings
  claim multiplier), chests (Oak Chests per guardian win / sweep), energy (boss energy cap, `energyCap`), realmFree /
  realmBuy (`Realms.freeOf/maxBuy(id,s)`), sweep (`sweepLimit`). Per level an "Exclusive Benefits" pack for prisms at a
  deep discount, once (`buyPack`); Daily Pack (`dailyClaim`); SVIP Shop with weekly limits (`shopBuy`); Must-buy tab
  links the existing privileges (Sweep Privilege, Blessing Pass, Clear Battle Pass, Top-up Fest).
- Labels (user: "unclear which SVIP is where"): a strip of levels 1-10 over the card (`ptStrip`: the viewed level
  highlighted, her level with a crown, done ones ticked), a level pill "SVIP n · your level" over the tier name, and a
  NEW tag on perks that rise at that level. Her photos covered SVIP 1-6; levels 7-10 are our own extrapolation.
- Crafting stones a day (2026-12-10, user photo of the reference's SVIP Shop: "one a day at a discount, the next costs more"): top of
  the SVIP Shop, `Patron.mats` Synthesis Stone ×1 (base 180), Sky Gem ×5 (200), Forge Essence ×10 (200), Enhancement Crystal ×100 (150);
  the n-th buy of a UTC day costs base × `matSteps` .3 / .6 / 1 / 1 / 1 (-70%, -40%, full), `matMax` 5 a day, SVIP 1. Optional
  `S.patron.md {day, b{}}`. Material cards list "SVIP Shop" under Acquisition. Placeholders.
- Art (image model): `art-source/patron/{banner,badge}.webp` (original star priestess, purple-gold diamond crest) ->
  `patron-banner`, `patron-badge` by `scripts/build-patron-art.py`; chat preview packs `patron-*` into pack-realms.

## Pet shards (2026-11-28)
User: "shards, 50 of them = a pet, come from Pet Summon". A summon draw (Basic, Advanced, the Pets room's Pet Summon) no
longer gives a whole pet or a spare copy + gold: it gives shards of ONE pet (`summonShardN` Common 25, Rare 20, Epic 15,
Super Rare 10; the Advanced Super Rare guarantee and Festival pet milestones give a whole `petShardNeed` 50).
`addPetShards`: 50 shards of a pet she lacks unlock it (rest stays); shards of an owned familiar pay its stars
(`petStarShards` 20 / 40 / ... / 120, `starFamiliar`; a spare copy counts as 50 shards, `petStarFund`). d0-d3 keep the
general shards. Optional save `S.petShards {id:n}` (validated). UI: result cards "+N shards" / "New!", Gallery shard bar
(`.den-shardbar`), bag Pet tab tiles `q:<id>` with n/goal. Mark Shop, Pet Eggs, Synthesize still give whole pets / spare
copies. Pet upgrade plan offered to the user (food items for levels, badge ore, rebirth, one Upgrade screen): not built.

Pet upgrades (2026-12-01, the plan offered earlier): feeding a level takes Pet Treats (`petFeedCost`: level x 100 gold +
ceil(level / 4) treats) as well as gold; at the level cap the Feed button turns into Rebirth (`rebirthPet`, `petRebirthCost`:
2 x (n+1) Rebirth Stones + 5,000 x (n+1) gold): +`petRebirthStep` 20 to the cap and +`petRebirthAtk` 10% pet ATK per rebirth,
up to `petRebirthMax` 5 (cap 120); `resultShow` "Reborn!". Badges are forged with Badge Ore (`badgeCost` 2 + rank) instead
of equipment shards. Optional `S.petRebirth {id:n}` (validated with `petCapOf`). Bag items `petTreat`, `badgeOre`,
`rebirthStone` (`pet:true`, the item card opens the Pets room; icons `forge-<id>`, image model); every guardian 3 treats +
1 ore (`bossBag`), stone 6% (`bossRare`); a new bag starts with 20 treats and 6 ore.

Pet order (same day, user: "locked pets should go in order, not mixed"): `petOrder(list)` in gear-ui.js sorts the Gallery /
Badge strips and the slot picker: owned first (deployed, then rarest), then locked Common -> Legendary, most shards first.

## Summon room (2026-11-21)
User sent nine reference photos (no text): a Summon icon on the home screen, Basic Summon, Advanced Summon, a shop
for summon by-products, and an event that pays advanced tickets for basic summons. Home -> Summon now opens
`citySummon` (`gear-ui.js`, root `.satchel.well`, page in `summonPage`: Basic / Advanced / Shop / Gala); the old
Wishing Tree is still under Wonders -> Wishes. Rules in `gear-data.js` (placeholders), optional save field
`S.summon {adv, pityE, pityS, orbs, marks{r,e,s}, shop{week,bought}, gala{season,day,basic,claimed,tokens,got}}`,
read through `summonState(s,now)` which applies the resets.
- Basic (`summonWells.basic`): a Wish Ticket from the bag or 50 wishes; Common 45 / Rare 35 / Epic 16 / Super Rare 4.
  Advanced: a Star Orb or 30 prisms (`S.scales`); Rare 50 / Epic 38 / Super Rare 12, an Epic or finer every 10 draws
  and a Super Rare every 40 (`summonPity`); ten advanced draws raise the Summon Level (1-20, `summonLevel`).
  `summonDraw(s,kind,count,rng,now)`; a repeat pet is a spare copy + 100 gold. The Pets room's own Summon page
  (`summonPets`) uses the same rule. `summonShow` is the result window (cards turn up one by one unless Skip is on).
- Spirit Marks: every Rare / Epic / Super Rare pet from either well leaves one mark of its rarity (Rare, Epic, Royal
  Mark). Mark Shop (`markOffer`, `buyMarkPet`): any pet of those rarities for 20 marks, three of each a week (restock
  Monday 00:00 UTC), Rare from Summon Lv. 1, Epic from 5, Super Rare from 10. Filters All / Super Rare / Epic / Rare.
- Summon Festival: eight quests for Basic summons made today (10 ... 80) pay Star Orbs and tokens (`galaQuests`,
  `galaClaim`; reset 00:00 UTC); tokens open five milestones (`galaMilestones`: Pet Egg, Seal Satchels, an Epic pet,
  Winged Chest, a Super Rare pet; `galaReward`). The Festival season is the UTC calendar month (`galaEnds`).
- Art (image model): `art-source/summon/{oracle,glade,stall,icons}.webp`, built by `scripts/build-summon-art.py` into
  `comp-summon-*` (+ AVIF copies). Pets on the pages are the game's own paintings. Icons: `sumIcon(n)` (Star Orb,
  three marks, token, level card).
- Fixed on the way: `.satchel-top span` also styled the icon inside each wallet chip, so the wallet icons of the Bag,
  Warehouse, Devour and Gear Crafting were dark blobs (`.satchel-top>span` now).
- Featured Summon (2026-12-02): fourth nav tab "Featured" (`summonPage==='Featured'`, `featPage`, light card, CSS "Featured
  Summon" at the end of `stage.css`). One Super Rare familiar a UTC week (Monday 00:00 from `featRules.anchor` 2026-11-30)
  in the order of `featPool` (`featPet(now,ahead)`, `featEnds`). Draws = well `summonWells.featured` (Star Orb or 30
  prisms, Rare 50 / Epic 38 / Super Rare 12; no Advanced pity or Summon Level, marks yes); `featRules.share` 50% of its Super
  Rare results are the featured pet (`feat:true`, gold card in `summonShow`). Every draw +1 spark point; at `spark` 80 she
  takes a whole `petShardNeed` of the featured pet's shards once a week (`featDue`, `featClaim`; red dot on the tab and the
  home Summon icon). Optional `S.summon.feat {week, pts, took}` (reset by `summonState`, validated in `validSummon`).
  Page: painting, rarity, shards, "Featured until Monday 00:00 UTC" + live countdown (`featTick`), odds, spark bar + Claim,
  Draw ×1 / ×10, Skip, "Next week" card. No new art. Placeholders.
- Light look (2026-12-02, CSS "Summon room, light look" at the end of `stage.css`): gold title ribbon, ivory wallet chips and Summon Level card, light Advanced / Basic switch tiles, light Mark Shop room and cards (rarity-tinted), honey Festival ribbons on ivory rows, light pop-ups; the result window `summonShow` (`.sum-result`, also the Pets room's Pet Summon) is a light card. Pet cards keep their rarity colours.
- Not done from the photos: element badges on pets, "need N more stars" conditions.

## Sky Contest: Totem War (2026-11-21)
User sent the reference's battlefield rules, then nine photos (Gameplay hub, Peak Contest list, Elements lobby with
Reward Preview / Ranking Rewards / Contest Shop / rules) and said "go" to: own entry, auto-fight with totem orders,
3-minute fights, two rewarded fights a day. Gameplay's fifth tab is now "Sky Contest" (`contestList()`: Star Duel,
Totem War, Storm Brawl, Shadow Hunt; only Totem War is open). Screen `cityContest` (`gear-ui.js`, `contestPage`:
War = lobby, Fight, Shop). Rules in `gear-data.js` (placeholders, `warRules`), optional save field
`S.contest {medals, day, runs, best, wins}`.
- Fight (`warNew`, `warStep` every 0.5 s, `warTally`): three factions (`warFactions` Ember / Tide / Gale) of five;
  Reina leads the chosen one (power x1.25), the rest are AI. Every 30 s a fighter's points = kills x10 + assists x5 +
  totem hits x2, times (1 + 0.2 x totems the faction holds). A totem (600 HP) falls to the faction that damaged it
  most; holders slowly mend their own. Defeated fighters return home after 6 s. Tap a totem to send Reina there
  (`warOrder`/`warSend`), Auto lets her choose, x2 speeds the clock. `warTick` drives the screen; `warPaint` only moves
  what `cityContest()` drew (fighters are `.tw-f`, Reina `.tw-me`; never use the class `hero`, a global rule makes it
  485 px tall; fighters have `pointer-events:none` so taps reach the totems).
- Rewards: quests at 60 / 150 / 300 points pay medals and an item into the bag at once (`warQuestsDue`); the final
  ranking of all 15 pays medals and items (`warRanks`, `warSettle`); only the first two fights of a UTC day pay
  (`warStart`), later ones are practice. Contest Shop (`contestShop`, `buyContest`): bag items for contest medals.
- Art (image model): `art-source/contest/{key,field,sheet}.webp` -> `comp-war-key`, `comp-war-field` (the three
  daises are at `warTotems`), `comp-war-icons` (totems, medal, emblems, crown) by `scripts/build-contest-art.py`.
- Fixed on the way: the Gameplay banner was a `<header>` (hidden/out of flow inside `#main`), so every Gameplay page
  was squeezed into its top 18%; it is a `div` now. `scripts/build-hosting-avif.py` added AVIF copies of five big
  atlases (headroom about 0.42 MB after this pass).
- Fight page without text lines (2026-12-10, user crossed them out): "This round: kills · assists ...", the fight log line and
  "Tap a totem to send Reina there" are gone; points, the quest bar, Auto / ×2 / Skip stay.
- Not done: betting, the contest privilege, timed opening hours (Star Duel, Storm Brawl, Shadow Hunt are built).

## Sky Contest: Storm Brawl and Shadow Hunt (2026-12-01)
The two "Coming later" modes of Gameplay -> Sky Contest are open (`contestModes` flags 'Brawl' / 'Hunt', pages of the
`cityContest` screen: `Brawl`, `BrawlFight`, `Hunt`, `HuntFight`). `src/brawl.js` (rules `Brawl`, `Hunt`, UI below
`BRAWL_UI`; in the chat build's `bundle-systems.js`). Both pay contest medals (`addMedals`, the Contest Shop currency) and
bag items. Light screens and light pop-ups (`skPop` = popup + `bw-pop sk-pop`; `modal()` now also clears `bw-pop`).
- Storm Brawl: twelve fighters, the hero + 11 AI (arena-fig pictures, labelled AI), everyone for themselves, no respawn.
  A storm ring closes at 30 / 60 / 90 / 120 s (`ring`, outside = -7% health a second), a Storm Shard every 15 s (+35%
  damage 12 s), a defeat heals 25%. Tap a rival to focus, Auto, x2. Ends when one stands, the clock runs out or she
  falls (others placed by health). Points = 30 a defeat + place points; rank rewards `ranks` for the first `daily` 2
  fights a UTC day (`start`), then practice. `heroPow` 1.15 vs AI .75-1.3: bot sims win ~12%, top 3 ~40%, ~80 s a fight.
  The painted floor is an ellipse (`SB_FLOOR`, build prints nothing: centre 50.3 / 44.1 %, half-axes 43 x 31 %).
  Optional save `S.brawl {day, runs, best, top, wins, kills}` (`Brawl.valid`).
- Shadow Hunt: a shadow boss a UTC week (Monday; `Hunt.bosses` Gloomfang Chimera t27, Duskclaw Scorpion t22, Nightspire
  Dragon t31, Twilight Gryphon t26 in turn), 3 hunts a UTC day + 2 for 30 prisms. A hunt = 60 hits in 30 s (played back,
  Skip), damage carries through levels (hp = week base power x 30 x 1.45^(lv-1)); every fallen level pays a Shadow
  Cache at once (`cache`). Damage Rewards at 30 / 100 / 250 / 500 / 900 x base (`miles`, `claim`); weekly ranking vs 40
  AI hunters (`ai`, `board`), settled when the week turns (`roll`: medals at once, items by mail from "Hunt Master").
  Optional save `S.hunt {week, base, dmg, lv, hp, day, used, bought, ms[], best, log[]}` (`Hunt.valid`).
- Art (image model): `art-source/brawl/{arena,lair}.webp` -> `brawl-arena` (1024), `hunt-lair` (1024 x 1536) by
  `scripts/build-brawl-art.py`. Placeholders throughout.

## Sky Contest: Star Duel (2026-11-22)
User sent ten photos of the reference's Peak Duel ("held every two weeks") and chose a schedule by DAYS. Sky Contest ->
Star Duel is open (`contestModes` flag 'Duel'); it lives in the `cityContest` screen as `contestPage==='Duel'`
(`duelRoom()`, tabs `duelTab` Qualification / Group / Peak / Ultimate). Rules in `gear-data.js` (`duelRules`,
placeholders), optional save field `S.duel` (`validDuel`), read through `duelState(s,now)`.
- Season: 14 UTC days from `duelRules.anchor` (2026-11-21), `duelSeason(now)`. Days 1-3 Qualification: 15 auto-fights
  (`duelQualFight`, `duelSim`) against the simulated AI field (`duelField`: 1200 AI adventurers with final points and
  power relative to Reina, `duelAi`); points = win base + foe strength + HP left, 5 for a loss; HP does not recover
  within a day; a participation reward per fight (`duelPart`). Rank among the field (`duelQualRank`); top 160 promote.
- Day 4 Group stage (`duelGroup`, `duelGroupFight`): ten players near her rank, round robin (circle method), 3 points
  a win, AI-vs-AI results by power, unplayed rounds are losses, top two go on.
- Day 5 Peak Game (`duelPeak`, `duelPeakFight`): 32 players, five knock-out rounds, round k is decided by hour
  4(k+1) UTC (or when she fights it); HP carries between rounds (`php`). Bets (`duelBet`: 1000 gold on a player of
  an AI match, pays x2.5) and a champion guess (`duelGuess`, 5000 gold).
- Inspire (`duelInspire`, `duelAuto`): up to 5 x 6% DMG reduction for 50 prisms each, for the season; auto-maximize.
- Results: `duelPlace`; `duelSettle` (on opening the room) pays bets and the guess and, after the Peak day, mails the
  ranking reward (`duelRanks`) from "Arena Herald". Ultimate Showdown is only a placeholder page.
- Peak Game board (user sent five more photos): the 32 are four groups of eight (bracket slots 8g..8g+7); rounds 1-3
  are played inside a group, drawn as round faces with connecting lines around a VS emblem (`duelBoard`, Group 1-4
  tabs `duelPeakGroup`, the group winner gets a crown), a live countdown to the next decision (`duelCountdown`,
  `duelTick`). Ultimate Showdown = rounds 4-5 (semi-finals of the four group winners, then the final): two finalist
  figures (silhouettes until known, Reina's portrait if she is there), Bet under each, a blue-red VS band, Champ
  Betting (`duelChampPop`; the champion guess is open until the semi-finals are decided). Record pop-up lists her
  fights. AI players have lettered faces (no portraits).
- Pop-ups: Match Description (three tabs, schedule + intro), Inspiration, Qualification Rankings, Ranking Rewards,
  player pick (bet / guess), the fight window (`duelShow`). No new art: background `comp-war-field`, icons `warIcon`.

- Light look (2026-12-02, CSS "Sky Contest, light look"): Totem War lobby (ivory Reward Preview card and faction pills, the
  chosen one tinted), Fight page (ivory score bar and panel), Contest Shop and the Star Duel room (ivory panel, light tabs,
  dark bracket names on a white glow) plus their pop-ups are light; painted art kept. Storm Brawl / Shadow Hunt untouched.

## Fashion room redesign (2026-11-22)
User: "I don't like how the Fashion page looks" (after the reference photo of its Fashion room). `fashionShowcase()` in
`app.js` returns a new layout when `screen==='fashion'` (`.fx-room`, CSS at the end of `stage.css`; the Skin room's
Appearance mode keeps the old layout): full-height starry blue room without the global header / nav, top bar (Back,
"Fashion" ribbon, gold and prisms), Reina large on the stage with CP and two round buttons (Leaflight Set, Elite Sale),
a panel with stats and ▲ / ▼ change plus the chosen item (tile, name, bonus / price, Equip / Buy / Exclusive), five
tabs with icons (Garment, Hairstyle, Fashion Bow, Wings, Mounts), a 4-column grid of rarity cards (`fashionCardMeta`
reads id from the card's onclick: UR exclusives red, SSR orange, SR purple; padlock when not owned, green tick when
worn) and a bottom bar Fashion / Supreme Set / Elite Sale. Second pass (three more photos): tabs in the reference's order and scrollable:
Garment, Fashion Bow, Avatar, Bubble, Hairstyle, Wings, Mounts. Avatar and Bubble (`decoRoom`, `decoPick`) list the
Supreme Set frames / bubbles as UR cards with tiers; the panel shows the piece's stats now and ▲ next, Activate /
Tier-up (`supremeGet`, only while its set is on sale) and Equip / Unequip (`supremeWear`). Apparel Records pop-up
(`apparelRecords`) counts owned looks per category. Lighter sky-blue palette like the reference.
Painted avatar frames (user: "beautiful avatars"; chose frames): one per Supreme Set (image model, transparent ring;
`art-source/frames/<set id>.webp` -> atlas `comp-avatar-frames` 4 x 2 by `scripts/build-avatar-frames.py`, AVIF copy).
`frameArt(setId,face,cls)` in `gear-ui.js` draws Reina's avatar inside the painted ring; used by `supPieceArt` (sale,
set room, Avatar tab, item card) and, for the worn frame, on the home avatar (`.pf-city`) and `#profileReadout`. Own avatar frames (user sent two photos of the reference's Avatar tab, "examples"): sixteen themed frames painted by
the image model (`avatarFrames` in `gear-data.js`: MR Star-Moon; UR Inferno Charm, Arcade, Fairy Garden; SSR Lantern
Festival, Seaside, Idol Stage, Ocean Wave, Hourglass; SR Rose Balloon, Dragonling Gift, Pumpkin Night, Harvest, Pirate
Cove, Clockwork, Winter Holly). Optional `S.supreme.frames {id: copies}`; `S.supreme.frame` may be a set id or one of
these. First copy activates the stats for good, every further copy is a tier up to T20 (each tier adds the base stats
once more, `frameStats`, added through `supremeBonus`); SR cost gold, the rest prisms (`frameBuy`). Avatar tab =
`frameRoom()` (MR, UR incl. the seven set frames, SSR, SR; class `r-mr`). Atlas `comp-avatar-frames` is now 4 x 6
(sets first, then `avatarFrames`, `FRAME_ROWS`); sources in `art-source/frames/` (haze cleaned). Hosted headroom ~80 KB.
Painted chat bubbles (user photo of the reference's Bubble tab): `chatBubbles` = the same sixteen themes (ids, names,
rarities, prices as the frames; stats HP / DEF / ARP), optional `S.supreme.bubbles`, worn `S.supreme.bubble` (set id or
own id). Shared rules: `decoKinds`, `decoCopies`, `decoTier`, `decoStats`, `decoBuy` (frame* are wrappers). One room
`decoRoom(cat)` serves Avatar and Bubble. The seven set bubbles are painted too (no more CSS bubbles): `bubbleArt(id,
text)` / `bubbleAt(id)` in `gear-ui.js`, atlas `comp-chat-bubbles` 4 x 6 of 256 x 160 (sets, then `chatBubbles`) by
`scripts/build-chat-bubbles.py` from `art-source/bubbles/` (centres flattened where the model left haze). A worn
bubble stretches its tile behind her chat lines (`.pb-line`). Global `.fashion-card span` rules need the `#stage .pb`
override. AVIF copies of reina-walk, reina-shoot, fit-control-mount-base, portraits, stat-icons re-saved at quality 32
(looked identical): hosted headroom ~410 KB.
Fashion themes (user photos of the reference's Adventure Shop: "they come in pairs, with a gown and a weapon in the
same theme"): each of the sixteen own frames is a THEME = frame + bubble + gown + bow. Gowns are dress ids 'th'+id
(`throse` ... `thstarmoon`), painted on base-v2.png like the other gowns (`painted/th<id>.png`, `PAINTED` in
`build-fitting-v2.py`) with mounted versions (`mounted/dress-th<id>.webp`, `DRESSES` in `build-mounted.py`); names in
`THEME_GOWNS`, gold by rarity `THEME_GOLD` (the dress price is now `outfitCatalog[id].gold`, not a fixed 1200). Bows are
weapon styles 24-39 (`themeBows`, sources `art-source/bows/bow-24..39.webp`, `bowGrip` entries, the weapon register
loop runs to 39). `themeOfDress`, `themeOfBow`; cards take the theme's rarity. `themeChips(th)` (`.fx-theme`, right
column of the stage) lists the four pieces with ticks and jumps to them (`themeJump`) from the Avatar, Bubble, Garment
and Fashion Bow tabs. Not done: the reference's event exchange shop (Adventure Shop with tokens).
Themes are the WEAK, plentiful line (user: "these are not Supreme Sets; they are weak, but there must be many so there is
a choice"): 40 themes, only SR / SSR (`themeRarStats`, `themeRarPrice`: all for gold; frame ATK 100/140 against the
Supreme frame's 300; bubbles `bubbleStatsBy`). The 24 added in the third pass: melody northlight royal knight storm gem
gothic lotus (SSR), sakura meadow candy teaparty bunny carnival library snowfall oasis tropic papillon kitty foxwood owl
honey rainbow (SR); bows 40-63. Frame and bubble atlases are 4 x 12 (`FRAME_ROWS` 12); the build scripts' `IDS` must
follow sets + `avatarFrames` order (a test checks it). Bubbles from the image model often have see-through centres:
their panels are refilled with a per-theme colour (session helper, the sources in `art-source/bubbles/` are already
fixed). Hosted bundle 31.9 MB (about 1.7 MB spare). Chat preview packs hair layers too (`pack-hairs.js`).
All bundled AVIF copies over 40 KB were re-encoded at quality 32 where that saved 15%+ (193 files, -5.6 MB raw; spot
checks looked identical): hosted bundle 28.1 MB. Chat preview packs `fit-control-*-erase` (`pack-erase.js`) and
trek pickups / pairs tiles (`pack-minis.js`) to stay under 511 files.
Big figure (2026-11-24, user photo of the reference next to ours, figure circled): the card grid row is 21%, the
stage slides under the top bar (`margin-top:-6cqw`), the figure fills it down to the CP plate (feet on the plate; an
old `height:100%` rule had pushed the feet under the panel), round side buttons without boxes, no name over a figure
(the panel names the item; Avatar / Bubble keep it). Rules at the end of `stage.css`.
Second look (same day: "starrier background, the figure is lost among the buttons, cards need not show the whole
outfit, the CP must not be so black on her legs"): night-sky gradient with many stars and a twinkle layer, smaller side
buttons in the bottom corners, CP as glowing text on a faint shadow. Garment cards are close shots of Reina (hair 11)
wearing the dress, head to thighs, from ONE atlas `fashion-cards` (10 x 7 of 200 px, order `FX_CARD_IDS` in `app.js`,
`fxDressArt`, CSS var `--fx-cards`); made by `node scripts/render-fashion-cards.mjs` (needs the preview running; PNGs are
not committed) + `python3 scripts/build-fashion-cards.py`. A new dress needs its id appended to `FX_CARD_IDS` and a
rebuild, otherwise its card falls back to the fit-icon. The chat preview packs the atlas into `pack-icons.js` (the
preview is at the 511-file limit). Hosted bundle 33,520,105 bytes: about 34 KB spare, compress older art first.
Hairstyle tab (user photo of the reference): the stage shows a close bust, head to waist, about 2x
(`.fx-room[data-category=Hair]`: scale from the top, mask fades the body out under a see-through stat panel).
Shoes (user: "why are they barefoot"): 26 theme gowns had been painted with bare feet. Their paintings got shoes
matching the gown (image-model edit of `painted/th<id>.png`, only the rows below y 1250 taken over, so the gown is
unchanged), and 15 mounted paintings where the foot shows in the stirrup (`mounted/dress-th<id>.webp`, merged through a
local difference mask). Rebuilt with `build-fitting-v2.py` / `build-mounted.py`; their AVIF copies re-saved at quality
32 (the builders write 72-80). When painting new gowns, ask for shoes in the prompt.
Bow cards (user circled blurry Original / Frostglass cards and empty Aurora Arc ... cards on the iPad): the two old
bows only had 21 x 128 icons, and on the iPad many separate bow pictures did not show in time. All 63 bow cards now come
from ONE atlas `fashion-bows` (bow laid diagonally, 10 x 7 of 200 px, order `FX_BOW_IDS`, `fxBowArt`, CSS var
`--fx-bows`), built by `scripts/build-fashion-bows.py`; Original bow (= the Leaflight bow, also Azure Laurel) and
Frostglass got clean item paintings (`art-source/fashion-cards/bow-{original,frost}.webp`, image-model edits of the bow
cut from a render). A new bow needs its number in `FX_BOW_IDS` and a rebuild.
Plain Leaflight bow hidden (2026-11-25, user crossed it out: "remove it, it is not like the others"): the Bow tab
no longer lists weapon 0 (Original bow) or its copy 11 (Azure Laurel); `styleFittingRoom` opens on Frostglass when she
still wears it. The bow itself still works (default look, mounted bow).
Retired for good (2026-11-27, user: "this bow is with her again, remove it"): `retireLeaflightBow(s)` (in
`normalizeAdventure` and on the default save) moves anyone wearing weapon 0 / 11 to the Frostglass bow (legacy, bit 4,
owned for free); the Leaflight Set button keeps Frostglass. The mounted pose still shows the Leafwind bow.
Bigger bow everywhere (2026-11-28, user: "I said the bow is very small, make it bigger everywhere"): every bow in her hand
is drawn `WARDROBE_BOW_SCALE` 1.85x its old fit, nearly upright (`WARDROBE_BOW_TURN` .08), almost her height like the
reference photos (standing look: home, Fashion, Character, battles, Jungle Trek); a portrait with a bow is padded
`WARDROBE_BOW_PAD` 100 on each side so the string is not cut (consumers read the padding from the canvas size; Jungle
Trek's bow / fingers layers now do too). `SHOOT_BOW_SCALE` is 1.9 in the shooting pose (`SHOOT_TOP` 130, `SHOOT_PAD` 120). The mounted bow is painted in the art.
Glowing bow (same day, user: "and animated, glowing all over"): `bowGlow(canvas)` takes the bow's own colour (hue of its
saturated pixels, `hsl(h,100%,58%)`) and makes a blurred halo picture of it. Home: `heroLiveLayers` renders the bow
(+ fingers) as its own layer: `.hl-glow` halo pulses (`bow-glow`), `.hl-sweep` runs a band of light along the bow
(masked to the bow's shape). Battles: `registeredShootBitmap` keeps `glow` and `drawReina` pulses it behind the figure.
iPad Safari ignores the canvas `filter` (user: "I don't see the bow glow"): the halo hid as an exact copy under the bow.
`bowGlow` now blurs by scaling down and back up (no `ctx.filter`); never rely on `ctx.filter` for something that must show.
Soft halo (2026-11-28, user screenshot: "a slightly strange glow" - the scaled-up tiny copy showed as a solid blocky slab over her arm):
`bowGlow` blurs the bow's alpha in JS (1/6 size, three box-blur passes, tight r 2 + wide r 6, `BOW_GLOW_MAX` .8) and
`.hl-glow` sits BEHIND the body; sparks are small twinkles (`BOW_SPARKS` 9).
Iridescent shimmer (2026-11-28, user: "some animated shimmer"): `.hl-sweep` (masked to the bow) carries a slow pink / cyan /
gold colour drift (`bow-iris-flow` 6 s) and two slanted bands with a white core and pink / cyan fringes (`bow-iris` 2.6 s).
Wings too (same day, user: "the wings the same running shimmer with a glow"): `heroLiveLayers` runs `bowGlow` on the wings layer
(`entry.wingGlow`, `--wing-glow`); `.hl-wglow` halo behind the wings, `.hl-wsweep` (masked to the wings) with a colour drift
and two bands running across (`wing-iris`); all beat with the wings (`hero-wings`). Home screen only.
Fashion too (user: "wings with the shimmer in Fashion too"): `fxWingApply(img)` (app.js, after `heroLiveLayers`) runs on every load of
a `.fx-stage .fashion-model>img` whose look key has wings (`#registered-...~wings`): it composes the wings and the rest apart,
keeps the wing pixels the body does not cover (`destination-out`) as the mask, and adds `.fxw-glow` behind and `.fxw-sweep`
over the picture (same box, `reina-alive` breathing). Not in the Hair close-up; the Garment tab shows no wings.
Sparks (user: "more animation, better visually"): `bowSparks(bowBox)` on the home screen (14 sparks of the bow's colour rise
from along the bow, CSS `bow-spark`), `REINA_SPARKS` in battles (drawn in `drawReina` from `shoot.box` / `shoot.color`);
Cloud War arrows leave a glowing trail of the bow's colour (longer for Celestial Arrow).
Found on the way: `wardrobe-engine.js` built the outside of an `exclude` mask as the 500 x 800 frame only, so everything
in the padding (a big bow in the shooting pose) was clipped; `full` now reaches far past the frame.
Cloud War fight: her arrows leave from the bow (`drawGoldenArrow` from x 196, y 236), not from her right hand.
Tabs like notebook index tabs (user): all seven in one fixed row (grid, no scrolling), short labels (Garment, Bow,
Avatar, Bubble, Hair, Wings, Mounts), the chosen tab taller, in the colour of the card sheet and joined to it; the
others lower and darker.
Skin room (`citySkin`) fixed 2026-12-02 (CSS "Skin room, light fix"): light sky-to-ivory room, stats in two columns,
all seven tabs in one row (no scrolling). Its v301 dead parts are gone: the decorative ring strip, the Transform pill (same as
Morphing) and the disabled Upgrade with an empty bar; the right card now says where the stats grow and its Go opens that
system (`grow` in `skinPages`: Fashion Wings / Bow, Forge Awaken / Set, Pets, Pet Evolution, Star Rites). Morphing stays a
preview (wings too), Appearance opens the real Fashion room on Wings / Bow (`fashionOpen(cat)`: `go('fashion')` resets the
tab to Garment, which also broke the Power Up "Upgrade Frame / Bubble" rows; they use it now).
Spirit Gear overview (2026-12-12, user circled the seven bottom tabs: "each icon, unclear what it means"): `citySkin()` is rebuilt as `.sk2-room`
("Spirit Gear"): tabs = each room's own current picture + its real name (Wings, Soulforge, Hallowed Bow, Pet Aura, Radiance, Aegis, Spirit
Dragon; `SKIN_ROOMS`), red dot = the room's `due`, padlock when not open on the Level road; the card says what it is, what it raises, its level,
the stats it gives now (`R.bonus`), where materials drop, and a gold "Open <room>" button. The fake Morphing variants, Hide and Appearance are gone.
CSS "Skin room, clear tabs" at the end of `stage.css`. Notes above about the old Skin pages are outdated.
Then (same day, user: "each of them is upgraded with materials, I sent you everything in photos"): the dock's Skin button opens the upgrade
room itself (`go('citySkin')` -> `skinOpen()`: the last room used `skinLast`, else the first open one), and every room's bottom switch
(`sfSwitch` -> `skinTabs(here)`) is the row of seven picture tabs (CSS "Spirit gear rooms"). The overview `citySkin()` is no longer reached from the dock.
Daily dungeon line in every one of the seven rooms (same day, user photos of the reference's Auto Sweep: "materials come every day from the dungeons,
swept; the amount depends on the sweep level"): above the picture tabs `skinDunBar(here)` (gear-ui.js, `SKIN_DUN` room -> MatDun id) shows the room's
Material Dungeon at its best 3-star difficulty, attempts today and "+N a sweep" (material x2, rises with the difficulty), and Sweep ×n (`skinDunSweep`:
every attempt left, then "Raid Completed") / Challenge (`skinDunGo` opens that dungeon in Gameplay -> Material) / + Attempts (`matBuyPop`) / 🔒 Lv. N.
CSS "Daily dungeon line in the upgrade rooms" (`.sd2-*`, one line under 760 px tall).
Auto Sweep list like the reference (same day): rows not swept yet name the highest difficulty open ("Mount Dungeon (Hell)"); order after the
Rush dungeon = Mount, Wings, Elf, Aegis, Cloak, Soulforge, Radiance, Aura, Dragon, Hallowed, then the rest (`ORD` in `mustSweep`).

## Apparel tiers and Apparel Records (2026-12-03)
User photos of the reference's Fashion page (item stats with ▲ next tier, Tier-up) and its Apparel Records (rows T1-T51
"Total stars of fashion reached", Activate). `src/apparel.js` (rules `Apparel`; catalog from app.js `apparelCatalog(s)`:
every garment, Fashion Bow and hairstyle with `own`; exclusives (PREMIUM_LOOKS) are left out, they tier up as Supreme
pieces). Each owned item has activation stats by kind x rarity (`base`, `rarMul` SR 1 / SSR 1.5 / UR 2.5; flat only, no %)
and a tier T1-T10; Tier-up = one more copy for gold (`cost` = item gold, at least 600, x tier), each tier +50% of T1.
Fashion panel (Garment / Bow / Hair tabs) shows the item's stats with ▲ and a light "Tier-up · N gold" button; cards show Tn.
Stars (`stars`) = item tiers + own frames / bubbles (1 + tier) + Supreme pieces (1 + tier) + wings (1 + Wing Ascension stars)
+ mounts. Records: row n needs 1, 2, 4 ... 100 stars (`need`), activated in order; the highest one gives ATK 10n, HP 200n,
ARP 5n, DEF 5n and Apparel Bonus +0.5n % on all item stats (`bonus` in `stats()`). Light pop-up `apparelRecords()` (list
scrolls to the next row, collection counts below), red dot on the round button (`Apparel.due`). Optional save
`S.apparel {t:{"d:id"|"h:n"|"w:n": extra tiers}, rec}` (`Apparel.valid`). Placeholders.
The bag's "You received" / "Opened N chests" and the Supreme pack result are light cards (`bw-pop bag-recv`).

## Fashion Elite Sale and Supreme Sets (2026-11-22)
User sent twelve photos (Fashion Elite Sale with Outfit / Weapon / Chat Bubble packs, item cards with Activation
Stats and a 5-piece set bonus, Fashion -> Supreme Set). Rules in `gear-data.js` (`supreme*`, placeholders), optional save
field `S.supreme {own{"set:piece":copies}, bubble, frame, sale{period,bought}}`.
- Four sets (`supremeSets`: Ember Charm, Frost Crown, Jade Phoenix, Starlit Night), each = an existing dress, hairstyle
  and bow plus a chat bubble and an avatar frame drawn in CSS (no new pictures). Owning a piece activates its stats
  for good (`supremeStats`, `supremeBonus` in `stats()`); five pieces add `setBonus`; every spare copy is a set star
  (max 10, +5% each, `supremeStars`).
- Elite Sale (screen `eliteSale`, `eliteStore()` rewritten): one set every four UTC days (`supremeSale`), tabs Outfit
  Pack (outfit + hair accessory), Weapon Pack, Chat Bubble Pack (bubble + avatar frame). A pack = the piece + 680 gold
  for 300 prisms (real money is never used; struck "original" 900), limit 3 or 5 per sale (`supremeBuy`). The first
  copy also unlocks the dress / hair / bow in the wardrobe. Tapping a piece opens the item card (`supremeInfo`).
- Supreme Set (screen `citySupreme`, from Fashion's "Supreme Set" button and the sale): five piece tiles around the
  figure, stars, title ribbon, CP, stat table, Wear set (`supremeWearSet`: dress, hair, bow, bubble, frame that she
  owns), Full Set Preview and Activate Stat pop-ups, set strip. The worn bubble frames her chat lines; the worn frame
  rings the avatar in `#profileReadout`.
- Third pass (the photos again): the sale stands in a clean lilac palace hall with a round dais (`elite-hall`,
  source `art-source/fashion/elite-hall.webp`), sunburst limit badge, a green "Activated" corner ribbon on owned
  piece tiles (`.sup-act`), the Hair Accessory card shows a head close-up (`.sup-head`), the Weapon card the bow, and
  the weapon tab shows a big bow over the dais.
- Premium pass (user: "they are sold for real money, buy as many as you like, make them really beautiful so you
  want to buy them, add matching wings"): no purchase limit (the `limit` fields are gone; validation still accepts old
  `sale.bought`). Each set has its own exclusive gown and matching wings painted for it (image model; gowns are edits
  of `base-v2.png`, mounted versions edits of `mounted/base.webp`, so they work in the wardrobe, battles and riding):
  ember = Phoenix Empress (`phoenix`, `fashion-wing-21`), frost = Crystal Snow Queen (`snowqueen`, 22), jade = Peacock
  Jade (`peacock`, 23), star = Starlit Galaxy (`galaxy`, 24). Added on request: mermaid = Mermaid Princess (`mermaid`, 25), icequeen =
  Ice Queen (`icequeen`, 26, deep sapphire, unlike the pale Snow Queen), love = Sweetheart (`sweetheart`, 27). Seven
  sets rotate in the sale (one every four days). A sixth piece, Wings (Weapon tab), so a full set is 6/6.
  Exclusives are never sold for gold (`PREMIUM_LOOKS`, `premiumLocked`, `premiumNote` in `app.js`). Real-money payment
  is NOT built: packs still cost prisms (a payment provider and store accounts would be needed). Gold-jewel styling of
  tiles, cards, ribbon and set room; unowned sets show in full colour. Hosted bundle: AVIF copies of several large maps
  and sprites (cloud-war-*, companion-poses, reina-silver-tabby, equipment-atlas, dragon/enemy-motion) were re-saved
  smaller to make room (headroom ~560 KB).
- Piece stars (user photos of the reference's Supreme Set: every repeated purchase raises that piece's stats): the
  first copy activates a piece, each further copy is a TIER of that piece (`supremePieceStars`, T1..T5; user photo:
  4 purchases = T3 = 4 x the base stats, so `starStep` is 1: each tier adds the full stats once more; tiles show Tn,
  the button says Tier-up); the 10-star row of the set is all its spares together. Paid stats were raised to strong
  flat values plus a percentage per piece (`supremeStats`), set bonus ATK +200, ATK +8%, HP +8% (placeholders).
  Set room: tap a piece to select it (`supremeSel`, `supTap`): title "<set> (<piece>)" with its 5 stars, the piece
  large in the centre, a panel with stats now and ▲ after the next star, the copies owned and Activate / Star-up
  (`supremeGet` buys one more copy when the set is on sale), Details opens the item card. Tap again for the set view.
- Elite Sale shows only what a pack sells (2026-11-28, user: "hair: only the head; wings: only the wings"): Hair
  Accessory Pack = a round head-and-shoulders close-up (`.el-head`), Wings Pack = the wings picture alone (`.el-wings`);
  the Weapon Pack bow is smaller and the power line sits above it.
- Title and power under the figure (2026-11-28, user circled the ribbon over the dress and the power over the ribbon;
  reference photo: small red title badge under the feet, power on its own line): `.sup-center` is a flex column
  (figure, `.sup-ribbon` badge with a ✦, `.sup-cp` gold line), nothing overlaps; CSS at the end of `stage.css`.
- Light look (2026-12-02, visual rule): Supreme Set room light (set-tinted sky / lilac to ivory, ivory stat card and set
  cards, light bottom bar; locked piece tiles no longer darkened; compact chosen-piece panel); its pop-ups open through
  `supPop()` (popup + `bw-pop sup-pop`). Elite Sale: light clock pill, light lilac pack cards and bottom bar; the Weapon
  Pack bow had fallen under the bottom bar (grid row took the picture's 1400 px) and shows again. CSS "... light look".
- Not done: male sets (Apparel Records and fashion Tier-up: see Apparel; the Relic tab is now the Relics room, see Relics).

## Cloud War second pass (2026-11-21)
User sent two photos of the reference's cloud war (territory map with owners and "Boss: N", round timer, Killing
Points 390/1200, Cloud Shop / Faction Battle Status / Point Rewards / Rankings / Description; the territory hall
with a boss list). Our Cloud War (`cityCloudWar`, `cloudCount` 4, Reina = Galewing `cloudMine`) already had the map,
territory windows with ten defenders and the fight; defenders never came back and the "chests" were only counted.
- Rounds: one UTC hour (`cloudRules.roundMs`). `cloudRoundCheck()` (on opening the map, a territory, and every second
  of the patrol timer) starts a new round: `S.cloudWarHits` and the bots' `S.cloudPatrol` are cleared, so all
  defenders return, and territories taken in the old round are kept in `S.cloud.held` (`cloudNewRound`). `cloudOwner`
  = this round's taker (80 points) or the held owner.
- Carnage Points (2026-11-26, user: "at the reset there are 1200 and they are spent as bosses fall"): a DAILY BUDGET.
  The map shows what is left (`cloudCarnageLeft()` = 1200 - `S.cloud.carnage`, which still stores the amount spent);
  a defeated defender spends Guard 30 / Elite 60 / Boss 90 (`cloudCarnageCost`, user; territory points stay
  10 / 20 / 30 in `cloudEnemyScore`) through `cloudGain` and gives as many Cloud Tokens; its drops
  roll only while points were left (`loot=gain?cloudLootRoll(role):{}`); Point Rewards milestones count points spent;
  Carnage Flask (user): 10 prisms for +50 points, 80 a week (Monday 00:00 UTC, `cloudWeek`), `cloudFlask`; bought
  points wait in `S.cloud.extra` (spent after the free daily 1200, kept across days) and the weekly count in
  `S.cloud.fw {week,n}` (both optional, validated). A row in the Cloud Shop and a gold "+" on the Carnage pill open
  `cloudFlaskShow` (Buy 1 / Buy 10). a Golden Boss also gives a Moon Chest, an Elite an Oak Chest (`cloudLoot`), straight into the
  bag. Optional save field `S.cloud {round, held, day, carnage, claimed, tokens}` (`validCloud`).
- Map: round clock and Level at the top, every territory says owner and "Boss: N" (`cloudAlive`), Carnage bar, tool
  bar Cloud Shop / Faction Status / Point Rewards (red dot when claimable) / Rankings (AI rivals, simulated) / Guide;
  all windows are pop-ups (`cloudShopShow`, `cloudStatusShow`, `cloudPointsShow`, `cloudRankShow`). Icons reuse
  existing `hud-*` art (no new pictures).
- Roads (user explained the photo: "one of four factions; when the 6 cities are opened with at least 80 points each
  the lines join; a dashed line marks cities that could be opened but belong to other factions, so they are left
  alone"): in `cloudFourBoard` a road inside a sector is lit (gold for Galewing, faction colour for the others) only
  when both of its cities are open for that sector's faction; roads into another sector are dashed. Reina opens only
  Galewing's six cities (`cloudOpen`, counter "Galewing cities open n/6"); other factions' cities open as look-only
  windows (`.cloud-foreign`), `cloudStrike` refuses them. The Guide text says the same.
- The fight (user photo "this is how the fight goes": auto-fight in the city hall with a boss list beside it): under
  the canvas `cloudHall(index,current)` shows Carnage Points, the city's territory points and Occupied / Not occupied,
  the Holy Land owner, and two tabs: Boss List (all ten defenders by name, `cloudBossName`; Refreshed / return clock /
  Fighting; which faction beat it) and DMG Rankings (defenders beaten by Reina and her faction's AI squad). Tap a row
  to fight that defender (`cloudHallPick`). "Auto next" (`cloudAutoNext`, on by default) moves to the next standing
  defender after a victory (`cloudNextTarget`) instead of returning to the map. Rows need full overrides of the global
  `#main button` rules (see the end of `stage.css`).
- Pathfinding: the player chooses whom to go to (user: "after choosing the boss on the left she rides to him on her
  mount; I choose myself where to go"). A tap on a Boss List row (`cloudHallPick`) stops the current fight
  (`canvas.dataset.stop`, the frame loop and the victory timer check it) and runs `cloudRide(index,slot)`; Auto next
  uses the same ride.
- Pathfinding (user photo of the hero driving between bosses): with Auto next, 2.4 s after a victory the canvas is
  cleared and Reina rides across on her chosen mount (`reinaLookPath(true)`, `.cloud-path`, `cloudRideMs` 1.9 s) under
  "Pathfinding to <next defender>", then the next fight starts.
- City window (user: "I tap the icon and choose the boss on the mini-map", photo of the Palace City window):
  `cloudPortalPreview` for the four-faction map shows Ownership, the mini-map of ten defenders (HP bar under each,
  defeated ones grey with the return clock), Current points of the factions (80 open the city), Killing Rewards of
  the chosen defender (territory and Carnage points, its chest) and Go. Tapping a defender only chooses it
  (`cloudChoose`, state `cloudPick`; the first standing one is chosen by default); Go starts the fight (`cloudGo`).
  Other factions' cities show the same with Go disabled. Mini-map width is tuned so Go fits at 590 x 690.
- Ownership reward (user: "when a city is taken, the reward shows as a small chest above the city"): every city held
  by Galewing (`cloudOwner(i)===cloudMine`) pays once a round (`cloudOwnReward` by rank: Holy City Moon Chest + Wish
  Ticket, Fortress Oak Chest + Star Shard Pouch, Island Oak Chest; `cloudOwnTake`, `S.cloud.got` cleared by
  `cloudNewRound`). Until taken, a SMALL (20 px, user: "it is small and shows the city is taken") bobbing chest (cut from `comp-bag-items` with the SVG clip `#cloudChestClip`)
  floats above the city on the map; tapping it (`cloudOwnClaim`) or the city window's "Ownership Reward" button pays
  into the bag. Nested `<svg viewBox>` did not clip there, use the clip path.
  Second look (2026-11-25, user photos: big glowing chests beside each held city, "Congratulations on Obtaining"): the
  chest is the Winged Chest cell at 46 units to the right of the city, with a pulsing gold glow (`#cloudChestGlow`) and
  two sparkles; a tap pays into the bag and opens the shared `resultShow` window (Congratulations!, prize tiles in a
  grid, Confirm). `cloudOwnReward` has more tiles now (Capital 6 kinds, Fortress 5, Island 4; placeholders).
  Map bottom (user crossed out the dark Carnage bar and the boxed tool bar): the map runs to the bottom; Carnage Points
  is a small pill floating on it and the tools are small icons with outlined labels on a soft gradient, right of the
  back button (CSS "Cloud War bottom, third look" at the end of stage.css).
  Tool icons are light painted emblems (user: "small, not black, not distracting"): atlas `comp-cloud-tools` (shop,
  faction, points, rank, guide; `art-source/cloud/tool-*.webp`, `scripts/build-cloud-tools.py`), `cloudToolIcon(n)`.
  City window bigger (user: "on ours you see nothing; where and which boss to hit"): card up to 640 px, the city map
  up to 60dvh (51dvh on short screens), portraits 14% / boss 19% with coloured role tags (Guard blue, Elite violet,
  Boss red), HP bars, a bouncing ▼ over the chosen one; `pads` spaced so portraits never overlap.
  Then simpler (user photo of the reference's mini-map: "drawn simply, nothing outlined in black, all icons the same
  size"): every defender 12.5% (boss too), light disc with a thin coloured ring (blue / violet / gold), small tags, thin
  HP bar, red clock text without a box, no frame on the map picture; the card is light sky-blue.
  Simple city maps (user: "worse"; chose a simple map, then "use the sample as a guide, not a copy"): the three city
  interiors are new flat pastel schematics (image-model edit with her photo of the reference's mini-map as the STYLE
  reference only; sources `art-source/cloud/interior-{island,fortress,capital}.webp` -> `cloud-interior-*` 720 px +
  AVIF q34, much smaller than before). The ten defenders stand on the ten plazas: per-rank `pads` in
  `cloudPortalPreview`.
  Big map labels (user: "the map is beautiful but laid out badly: small, lots of captions"): each place shows only its
  name on a gold ribbon (`#cloudRibbon`, larger text) and a small "Boss: N" pill above it; the faction text, the owner
  and the "under attack" line are gone from the map (owner is in the city window). Then smaller (user: "the flags are huge,
  the chests gigantic"): ribbon text 9.5 / 7.8, Boss pill 7, ownership chest 24 units beside the city's top right.
  Where Reina goes (user: "unclear where Reina goes; highlight the chosen boss"): in the city window the chosen defender
  is larger (16%), with a pulsing gold ring, a gold "Target" tag and Reina's face on it, the others dimmed; on the big
  map a bouncing Reina face marker sits over the city of the running fight (`cloudBattle.index`, `.cloud-reina-mark`).
  Possible drops (user: "the city window shows the POSSIBLE rewards, they are not guaranteed"): `cloudLoot[role]` is a
  list of [bag item, count, chance] rolled one by one when the defender falls (`cloudLootRoll`); the city window lists
  them as "Possible rewards" tiles with the chance on each (`cloudLootView`); the prisms / gems tokens are gone there.
  Identical tiles (user: "the same, not motley"): 58 px cream squares with one gold rim, icon only, chance in the corner,
  no names; one short line "Territory N · Carnage N · Possible rewards:". The map fits so Go stays on screen (52dvh /
  49dvh); the foreign-city note is dark text on cream; a disabled Go is a light muted plate.
  No title bar (user crossed out the dark "Cloud War" header: "we know where we are"): the map fills the screen; the
  round clock is a small pill at the top; the fight pill sits under it. "Level N" (only Reina's level) was removed (user).
  Pills are light cream glass with navy text (user: "again a black frame").
  Fog of war (user photo: cities under clouds; "hide other factions' cities and those that cannot be opened yet, unveil
  them with some magic when the city is won"): `cloudVeiled(i)` = another faction's city, or one of hers not reachable
  yet (`cloudReachable`: her entry island, or joined by a local road `cloudLocalRoads` to a city she holds); veiled
  cities are drawn under soft blue-grey drifting cloud puffs (fill #e4ecf7, opacity .72, user: "less white"; `#cloudVeilBlur`), and `cloudGo` refuses them. A city her faction
  has just won bursts out once on the next map render (`cloudSeenOpen` set, `.cloud-reveal`: gold ring, puffs flying
  apart, sparkles).
- Timed background fights (2026-11-24, user: "each fight about a minute, auto, you can see Reina fighting, and I can
  leave to the menus instead of only watching"): a fight lasts `CLOUD_FIGHT` seconds (Guard 45, Elite 60, Boss 75; less
  for a hurt defender) on a wall clock (`cloudBattle {index,slot,role,hp0,start,dur}`); `cloudFightTick` (1 s interval,
  any screen) settles it (`cloudFightSettle`: hits, Carnage, loot) and, with Auto next, starts the next one after the
  loot (`CLOUD_LOOT_MS`) and the ride (`cloudRideMs`). `cloudBattleView` only draws: Reina's volleys, her three pets'
  bolts, the defender's orbs, damage numbers, HP and time left; Celestial Arrow takes 4 s off (8 s cooldown). Buttons:
  Leave · keeps fighting (back to the city, fight goes on), Stop (`cloudFightStop(true)` keeps the damage done). On other
  screens a pill (`#cloudPill`, `cloudPill`) shows the fight; tapping it returns to the view. Not saved across a reload.
- Fight view, second look (2026-11-26, user: "the fight is very small again and everything in black frames"): the
  `.cloud-encounter.cf2` screen is full width, the arena art under a light ivory veil; top row = round back button
  (`data-back data-exit`, leaves, the fight goes on), title, clock pill; the canvas spans the width (drawn at 2x:
  1280 x 840 with `setTransform(2,...)`), HP pill and status float on the picture; painted gold Celestial Arrow, a light
  Auto next toggle with a tick, violet Stop; the hall is an ivory card (chips Carnage / Territory / Holy Land, segmented
  tabs, light rows) that fills the rest and scrolls. The Menu pill is hidden. CSS "Cloud War fight, second look".
- Animated defenders (2026-11-28, user: "the enemies are static; animate them with the image model"): the eight
  defender paintings (tier guardians t7, t8, t9, t10, t12, t13, t14, t16) each got three image-model frames (idle
  breath, wind-up with magic gathering, attack lunge; `art-source/cloud/foes/t<n>-<f>.webp`), built by
  `scripts/build-cloud-foes.py` into `cloud-foe-t<n>` (4 cells of 640, aligned on the ground line; writes
  `CLOUD_FOE_META`). `drawCloudFoe` plays them in the fight: breathing 0 <-> 1 (`CLOUD_FOE_IDLE`, short cross-fade),
  wind-up before each orb (`CLOUD_FOE_WIND`), lunge as it throws (`CLOUD_FOE_LUNGE`), recoil + squash when hit; the old
  static sprite until the sheet is loaded. Reina's release flashes at the bow (`REINA_FLASH`). Her pets are not
  animated (54 of them).
  Ground shadows fade with their figure (`cloudArenaFloor(ctx,heroA,foeA)`: no shadow under a defeated boss), and while she
  rides to the next defender the standing Reina, her pets and her shadow are hidden (user: "why two Reinas").
- Companion skills in the Cloud War fight (2026-12-07): the fight is a TIMED SHOW (result = clock, her power does not change it, Reina's HP
  line is cosmetic), so the companion skills are DRAWN, not scored (`cmp` / `cx` in `cloudBattleView`): Elf Sparkstrike cyan bolt + number
  every `sparkPace` s, Mount heal "+N" every `mountEvery` s, Cloak Riptide ("RIPTIDE", the next orbs show half), Footprint Fury Trail
  ("FURY", arrows show x1.5), Tail Whip (the defender's next orb is `whipStun` s late). Chances are lowered for the show (x.4 / x.5).
  Thorns need a real HP loss and are not shown. Making power matter in Cloud War would be a balance job of its own.
- No Auto next (2026-11-28, user: "no auto hop from boss to boss, I choose myself"): `cloudAutoNext` is false and its toggle
  is gone; after a win (loot shown) the fight returns to the city window, where she picks the next defender.
- Not done: Cloud Hunt, buying extra Carnage, Bizarre Lands, other players' damage shares on the boss bar.
- Wars of 2 / 3 / 4 factions (2026-12-11, user: "Cloud War still needs two maps, for 2 factions and for 3"): the war size changes every UTC
  Monday in turn 3 -> 2 -> 4 (`cloudMapCount`, anchor week of 2026-12-14 = 3; the week of 2026-12-07 stays 4). All three use the same live
  board (`cloudFourBoard`, class `map-4`, `data-n`): 6 cities a faction (`cloudSectorNames`), `cloudLayouts[2]` Galewing below / Embercrest
  above (point mirror), `[3]` Galewing below, Embercrest / Moonveil in the upper corners (`cloudSector3` turned by 120 degrees, squeezed
  .8 x 1.12); cross roads `cloudCross` (2: capitals + both fort pairs, 3: capitals + one fort pair, never crossing), ships `cloudShips`,
  skies `cloudMapArt` (2 `cloud-war-dawn` rose-gold dawn with a rainbow, 3 `cloud-war-aurora` lilac aurora; image model with the heavens
  sky as style reference, `art-source/cloud/map-*.webp`, `scripts/build-cloud-maps.py`; chat preview: STORE). Only the active factions
  have bots, ships, status rows (`cloudActive`). Cloud Hunt beasts move to the freest sky points of the smaller boards (`cloudHuntSpot`).
  A new war (other week or size) clears held cities, ownership chests, hits and bot patrols (`cloudMapCheck`, optional `S.cloud.mp` = week
  x 10 + size; a save without `mp` keeps its cities for its first war). The small map opens scrolled to her quarter (bottom centre). Guide =
  one light card for the running war (`cloudBrief`, "next week: N factions"); the old five-tab brief and `cloudLinkedMap` are unused.
  Journal test panel: "Cloud War map" 2 / 3 / 4 factions / By week (`testCloudMap`, localStorage `wow-cloud-map`, only with the level tool).

## Guild Quests (2026-12-01, built by a helper agent)
Guild -> bottom bar "Quests" (red dot `GuildQuests.due`) opens screen `guildQuests` (`src/guildquests.js`: rules
`GuildQuests`, UI below `GQUESTS_UI`, CSS "Guild Quests" at the end of `stage.css`; in the chat build's bundle-events.js).
Only while she is in a guild; otherwise a light "Join a guild first" card. Placeholders throughout.
- Daily quests (reset 00:00 UTC, `quests`): sign-in, donate x2, Guild Beast x3 (read from `guildState`), guardians x3,
  Sky Contest x2, Carnage 300, pet summons x5, Star Rites pulls x10 (through `trailTick` -> `GuildQuests.tick`, counted
  only in a guild). Each is claimed by hand (`claim`): contribution, guild coins, guild fund, sometimes a bag item.
- Guild Activity: her points + AI guildmates' points (`aiToday`, seeded by guild / member / day) fill four chests at
  25 / 50 / 70 / 85 x heads (`boxes`); she needs `selfMin` 20 points herself (`boxClaim`).
- Guild Commission (`commissions`, one a UTC week from Monday 2026-11-30: Guardian Purge / Cloud Sweep / Starlit Offering /
  Spirit Muster): goal = `per` x heads; AI shares `aiWeekly`; `roll` settles when the week turns: the highest stage
  (40 / 70 / 100%) pays coins + fund at once (if still in that guild) and items by mail ("Guild Steward").
- Optional save `S.gquest {day, c{}, got[], box[], week, wc, gid, gm}` (`GuildQuests.valid`).
- Art: `art-source/guildquests/board.webp` -> `gquest-board` 1536 x 1024 by `scripts/build-guildquests-art.py`.

## Guild War (2026-12-01, built by a helper agent)
User: "войны гильдий". Guild room -> bottom bar "Guild War" (`guildPage==='War'` in screen `cityGuild`; `guildNav()` in
gear-ui.js draws the bar incl. the Quests entry, `cityGuild()` hands the page to `guildWarRoom()`). `src/guildwar.js` (rules
`GuildWar`, UI below `GUILDWAR_UI`; in the chat build's `bundle-events.js`). Placeholders throughout.
- A war = one UTC week (Monday 00:00, `anchor` 2026-11-30): her guild (side 0) and three AI guilds from `guildRanking`
  (`fresh`, `foes`, powers `pw`). Nine strongholds (`forts`, `GW_SPOTS`): four Home Gates (never lost, +1/h), Cloudcrown
  Bastion, Hazelmoor Keep, Amberwatch Hold, Dewmere Fort (+2/h, 3 defenders), Skyheart Citadel (+4/h, 5 defenders); roads
  `links` (3 x 3 grid). Unclaimed ones are held by Sky Wardens.
- AI: every hour each contested stronghold is attacked with `aiOdds` 5% by a side holding a neighbour (seeded by week +
  hour, `step`, `advance` on every read); her AI guildmates are side 0. Hourly score = points held (`score`); `news`.
- She attacks a stronghold joined by a road to one her guild holds (`reachable`): automatic fight vs its next defender
  (`defender`, arena-fig AI, `fight`, Skip, `resultShow`); all defenders down = hers (`attack`); defenders regroup at 00:00
  UTC (`fell`). 5 attacks a UTC day + 2 for 20 prisms (`buy`). Merit and guild coins / contribution per win and capture.
- Holding Reward once a UTC day (`claimHold`). When the week turns `roll` plays the old week out and, if her merit > 0,
  pays the guild rank (`guildRanks`) and her merit rank vs 30 AI (`meritRanks`) by mail from "War Herald" (`settle`).
  Changing guild mid-week starts a fresh war state (old merit dropped).
- Optional save `S.gwar {week, gid, foes[3], pw[4], base, own[9], fell[9], fday, hour, score[4], merit, day, used, bought,
  claim, wins, caps, log[], news[]}` (`GuildWar.valid`).
- Art: `art-source/guildwar/{map,keep}.webp` -> `gwar-map` (1024 x 1536), `gwar-keep` by `scripts/build-guildwar-art.py`.
- Chat preview: `brawl-`, `hunt-`, `gquest-`, `gwar-`, `mustdo-bag-` (and since 2026-12-03 `garden-`, `challenge-`, freeing ~10 MB) live in the asset store (`STORE`), not in the version Relic art too (2026-12-02): the version is at 267.9 of 268.4 MB, so NEW art goes to `STORE` (upload the files in
  `assets-todo.json`, record them in `<scratchpad>/chat-assets.json`, rebuild).
- Daily lists: Wayfarer task `guildwar` (Gold 1, Diamond 2), Must-Do row Guild War (3 attacks = 20 activity), Guild Quest
  "Attack in the Guild War" (2). Red dot on the Guild War tab = `GuildWar.due` (attacks left or Holding Reward unclaimed);
  Sky Contest cards get a red dot from `contestDue(open)` (`Brawl.due`, `Hunt.due` incl. a damage reward ready, Totem War runs).

## Guild Auction (2026-12-02, built by a helper agent)
Guild room -> bottom bar "Auction" (`guildPage==='Auction'`, `cityGuild()` hands the page to `guildAuctionRoom()`; red dot
`GuildAuction.due`: dividend to claim, an outbid not looked at, a win not shown). `src/guildauction.js` (rules `GuildAuction`,
UI below `GAUCTION_UI`, CSS "Guild Auction" at the end of `stage.css`, `.ga-*`; in the chat build's bundle with guildwar.js).
- Lots (seeded by guild + key, `make`): `fromBeast` from `guildBossClaim` (3 lots, once a UTC day, key `b<day>`), `fromWar` from
  `GuildWar.settle` when she fought that week (4 / 3 / 2 / 2 lots by guild place, key `w<week>`). Items from `pool` (set stones,
  Awakening Crystals, Ascension Shards, Mythic Plume, Winged Chest, Pet Egg, Divine Spark), start = prisms per piece x count,
  buy-out x3 (`buyMul`), each bid +10% (`step`), a lot runs `life` 4 h. Prisms are `S.scales`.
- AI guildmates (labelled AI) bid at seeded moments (`events`) up to their own cap (below the buy-out). Outbid = her prisms back
  at once + a letter from "Guild Auctioneer" (`mailGift`). Highest bid at the close wins; her lots go straight into the bag
  (`resultShow` "Lot won!" when she next opens the room, `takeWins`). Everything settles lazily (`advance` in `state`).
- Dividends: every closed sale pays floor(price / heads) to her (heads = guild members + her, at lot creation) into `pend`;
  claimed once a UTC day (`claim`). Changing guild returns open bids and drops the old lots.
- Optional save `S.gauction {gid, keys[], lots[{id,item,n,start,buy,at,end,heads,src,bid,lead,my,e,me,done,win,paid,dv,dc,seen}],
  pend, claim, got, ob, log[]}` (`GuildAuction.valid`). Tabs Guild Auction / My Bids / Dividends, "?" rules. Placeholders.

## Guild Warehouse (2026-12-02, built by a helper agent)
Guild room -> bottom bar "Warehouse" (`guildPage==='Warehouse'`, `cityGuild()` hands the page to `guildVaultRoom()`; the bar has
eight entries now, narrower buttons and smaller labels, CSS "Guild Warehouse" at the end of `stage.css`). `src/guildvault.js`
(rules `GuildVault`, UI below `GVAULT_UI`, `.gv-*` on top of the Guild Auction look; in the chat build's bundle after
guildauction.js). A shared store of spare equipment. Placeholders throughout.
- Donate (`donate`, `whyDonate`, `spares`): spare Purple / Orange (2★) / 2-Star Red pieces she does not wear (not starter, not in
  her own warehouse); the piece leaves `S.equipment` with its enhancement and gems and pays contribution `give` 10 / 30 / 90 x
  (1 + .25 per tier above T1) (`reward`). Capacity `cap` = 20 + 4 x guild level.
- Withdraw (`take`, `whyTake`): `price` = 3 x the donation value in contribution, `withdrawDaily` 3 a UTC day, refused when her
  equipment list is full (80); made by `WonderGear.addDrop(s,tier,slot,rank)` (new uid), enhancement / gems copied; `resultShow`.
- AI guildmates (labelled AI) deposit 3-5 and take 1-2 pieces a UTC day at moments seeded by guild id + day (`events`, played back
  lazily by `advance` with the cursor `ai`, at most 7 days back); a new warehouse starts with the last 4 days. AI pieces are of
  her unlocked tier or one below (Purple 60 / Orange 32 / 2-Star Red 8%); AI take only AI pieces. Log: last 20 (`log`).
- Leaving keeps nothing (`guildLeave` deletes `S.gvault`; another guild id starts a fresh one).
- Optional save `S.gvault {gid, items[{id,tp,r,e,g,by,at}], day, took, ai, log[{t,who,k,tp,r}]}` (`GuildVault.valid`).
- Page: tabs Warehouse / Donate / Log, slot family filter (All + `gearGroups`), tiles = `equipmentCell` with a contribution chip,
  light item card (`gvCard`: quality, tier, slot, Gear Power, stats, price / reward, Withdraw / Donate), rules "?". No new art.

## Social room: chat, friends, mail (2026-11-21)
User: "let's launch the chat", with photos of the reference's chat strip, Friends (Giftable / Receivable, hearts,
Management / Send Flowers / Apply / Add / Gift All, Recent Contacts / Friends / Blacklist), Mail and Thank-you Note.
There are no other players: every person is an AI adventurer and is labelled "AI" everywhere.
- Home: the old dead strip (`.city-chat`, "Globe Welcome to Sky Garden") is now `homeChat()`: the latest two World
  lines; tapping it opens the chat, its bubble opens Friends / Mail / Notes with a red count of unclaimed letters and
  friend requests. The Journal moved to More only.
- Screen `citySocial` (`gear-ui.js`, `socialPage` Chat / Friends / Mail / Notes, bottom bar). Rules in `gear-data.js`,
  optional save field `S.social` (`validSocial`), read through `socialState(s,now)` (daily reset of flowers).
  - Chat: channels World / Guild / Cross-server / Private (`chatChannels`). AI lines arrive every 25 s, picked from the
    clock (`chatFeed`, same after a reload); her own lines are kept (last 30) and an AI answers each (`chatSay`; `<>`
    stripped, 80 chars). Private: pick a friend; recent partners go to Recent Contacts. The page refreshes every 8 s
    unless she is typing (`socialTimer`, stopped on leaving).
  - Friends: ten AI adventurers (`socialFolk`, portraits via `portrait()`), start with four friends and two requests.
    Flowers: ten sent and ten received a UTC day (`sendFlower`, `giftAll`: +10 intimacy each, received ones +20
    gold); hearts = intimacy / 100, up to five, half hearts shown. Apply (accept/decline), Add, Blacklist (via ⋯).
  - Mail and Thank-you Note: a welcome letter, a Daily Courier letter every UTC day and one or two thank-you notes
    from friends (`socialTick`), each with bag items; Claim (checked or all), Delete (only claimed), 30 letters max.
    Claim puts the items straight into the bag with a short toast, no "Items Obtained" window (user: no confirming).
    Own wording everywhere (user: "similar, never the reference's words verbatim"): letters from "Sky Garden Post",
    "Dear Reina,", Morning Parcel; older saved letters (Kiki / System / ...) show "Sky Garden Post" (`mailFrom`). Buttons never select their label on a long press (`#stage button`).
- Art (image model): `art-source/social/banner.webp` + one painting per icon `icon-0..8.webp` (user: "polish them,
  nothing cut off"; the old grid sheet `icons.webp` carried slivers of neighbours) -> `comp-social-banner`,
  `comp-social-icons` (4 x 3: flowers, heart, empty heart, letter, open letter, note, chat bubble, gift, friends ledger
  for Management) by `scripts/build-social-art.py`; every tile keeps an 18 px clear gutter so small icons (hearts) never
  show a neighbour on the iPad. The Friends action bar shows them in gold-rimmed discs.
- Chat sheet (second pass, four photos of the reference's chat): tapping the home strip slides a sheet up over the
  home screen (`chatSheetOpen`, `.chat-sheet.over`, ⌄ closes; the room's Chat page shows the same sheet `.in-room`).
  Channels in a column on the left: System (read-only; `socialNote(s,text)` adds her events: dungeon victories,
  Super Rare summons, crafts, Cloud War ownership rewards; optional `S.social.sys`, last 20), Squad (Team line plus
  one card per squad member = her first three friends, `squadOf`; a card opens a talk `p:<id>`), Globe, X-server (AI
  with `[S-nn]` server tags and faction tags, a riddle every ten minutes with AI answers and an end line, "Block all
  messages in cross-server channel" = optional `S.social.xblock`), Guild (AI loot rolls "rolled N" / "rolled highest
  this round! Bonus: T3·Boots (Orange)" and guild lines), Faction (Cloud War talk). Below the channels: Coordinate
  (posts where she is), Shortcut (quick phrases), Bag. Input "Press the avatar or input @ to notify…"; tapping an
  avatar inserts @Name; ☺ opens twelve emoji. Old saved channel names World / Cross-server read as Globe / X-server
  (`chatOld`). No jerking (user: "the chat window must not twitch"): the 8 s timer only swaps the messages when they
  changed (`chatFeedOnly`) and keeps the reading position unless she is at the bottom; the slide-up animation plays
  only when the sheet opens (`.opening`); `chatRefresh` (full redraw) is only for her own actions.
- Live AI replies (user 2026-11-22: "bots should answer the real person with a real model, low daily limits, do not
  spend all the money"): the OpenAI key cannot be used (the proxy injects it only in the dev container, and a key in a
  browser game would leak). Instead the in-chat preview artifact declares the `sample` capability (publish with
  `capabilities: {sample: {}}`): when she sends a line (`chatSend`, `chatQuick`), `chatAsk` asks Claude (`modelTier`
  quick, `cache:false`, prompt with the AI's name, the channel, the last four lines, "at most 25 words, same language")
  and `chatLiveSet` replaces the stock reply; "typing…" while waiting. At most `socialRules.liveDaily` (30) a UTC day,
  counted in optional `S.social.live {day,n}`; AI lines may be up to 160 chars (`liveMax`) and carry `live:true`.
  It spends the viewer's own Claude usage (consent dialog on the first call); background AI chatter and every
  failure keep the free stock lines; a refusal turns it off for the page load (`chatAiOff`). On gh-pages and in tests
  `window.claude` is absent, so nothing changes there.
- Mail Delete readable (2026-12-10, user: "bad font or shadows"): `.soc-del` = plain lilac pill, dark plum Arial 800, no shadow
  (CSS "Mail Delete readable" at the end of `stage.css`).
- Not done: a real guild, voice messages, the reference's Management page, sending mail to friends.

- Light look (2026-12-02, CSS "Social room, light look"): Chat page and the chat sheet over home are ivory with a pale-blue
  channel column (chosen channel gold), light message bubbles (painted `.pb` frames kept), light Friends / Mail / Notes rows,
  ivory action discs, light bottom bar; the room's pop-ups (and Shortcut from home, `:has(.soc-list)`) are light cards.

## Guild (2026-11-21)
User: "now let's make the guild" (no photos). Home -> Guild (the left promo icon, formerly ClanClash, and the drawer's
Guild) opens `cityGuild` (`gear-ui.js`, `guildPage` Hall / Members / Boss / Shop / Blessings). Rules in `gear-data.js`
(placeholders, `guildRules`), optional save field `S.guild` (`validGuild`), read through `guildState(s,now)` (daily
counters reset 00:00 UTC, shop limits on Monday). Every member besides Reina is an AI adventurer, labelled AI.
- No guild: join one of three AI guilds (`guildList`, `guildJoin`, she is Member) or Found a Guild for 2000 gold with
  a name and one of four crests (`guildCreate`; she is Leader, her first three friends join). Leave any time.
- Hall: crest, name, level bar (`guildLevel`, 1000 x level EXP per level, max 10), Daily Check-in, Donate Gold (3 a
  day), Donate Prisms (1 a day) -> guild EXP, contribution, guild coins; Guild Boss shortcut.
- Members: her and the AI members with role, level, online status and contribution today.
- Boss: one a day, HP 60000 x guild level; AI members' damage grows through the day (`guildAiDamage`); she has three
  attacks (`guildHit`, damage from her power); when the total reaches the HP the reward is claimable once: 100 guild
  coins and a chest by her rank (`guildBossRank`, `guildBossClaim`). Boss art reuses `guardian-t21`.
- Shop: bag items for guild coins, weekly limits, some need a guild level (`guildShop`, `guildBuy`).
- Blessings: contribution raises ATK / HP / DEF levels for Reina (cap = 2 x guild level; `guildSkillUp`,
  `guildBonus`, added in `stats()`).
- System chat notes on joining / founding. Art (image model): `art-source/guild/{hall,icons}.webp` ->
  `comp-guild-hall`, `comp-guild-icons` by `scripts/build-guild-art.py`; crests are the one crest icon hue-rotated.
- Second pass (user sent five photos of the reference's guild; Warehouse, Hire and Guild Auction are extras, skipped):
  bottom bar Info / Academy / Guild Beast / Shop (`guildPage`), the Info page has sub-tabs Info / Member / Ranking /
  Red Envelope (`guildTab`). The Hall and Blessings pages are gone.
  - Level and fund: the guild has a stored `lv` and `fund` (sign-in, donations and Surprise Bags feed the fund);
    Guild Level ↑ (`guildUpPop`, `guildUpgrade`) spends `guildUpFund(lv)`, leader or elder only; in an AI guild the
    AI leader upgrades as soon as the fund allows (`guildGain`). Member cap `guildCap(lv)`. Guild Power = her power +
    simulated AI powers (`guildFolkPower`); Ranking against AI guilds (`guildRanking`, `guildRivals`).
  - Info: name banner over the hall art, leader with crown, Guild Announcement and Speaker line (editable by leader /
    elder, `guildNote`, `guildSpeaker`), four cards (fund, members, power, upgrade funds), donations, and a Sign-in
    button with two chests opened by the day's sign-in activity (her + AI members, `guildActivity`, `guildBoxClaim`).
  - Red Envelope: AI members send Surprise Bags daily (five shares, one kept for her: gold or wishes), Check Others'
    Luck, records, Send Surprise Bag for prisms (`guildEnvelopes`, `guildEnvClaim`, `guildEnvSend`). The envelope is
    drawn in CSS (`.gld-env`).
  - Academy: twelve stats (`guildAcademy`: ATK, HP, ARP, DEF, Dodge, Accuracy, ATK%, HP Bonus, DMG Bonus, DEF Bonus,
    ELEM. ATK, ELEM. DEF) for contribution, cap `guildAcademyCap(lv)` (`guildLearn`, `guildBonus` in `stats()`).
  - Guild Beast: tier = Reina's tier (`guildBeastTier`), Divine Beast Drop row, her own guild must book it first
    (Reservation, `guildReserve`, from the fund; AI guilds are always booked), three challenges a day, the claim adds
    a piece of the beast's tier by damage rank (2-Star Red / Orange / Purple, `guildBossRank`) plus chests and coins;
    Reward Preview and rules pop-ups.
  - Save: optional `lv, fund, note, speaker, academy, box, reserved, envGot, envSent`; first-pass saves (`exp`,
    `skills`) still load: `guildState()` derives the level from `exp` and turns the old ATK/HP/DEF blessings into
    Academy levels. No new pictures (headroom).
- Hosted bundle headroom is only about 0.1 MB now: compress older art before adding pictures.
- Guild Beast hero EXP (2026-12-12, user): the daily claim (`guildClaimBoss`, once a UTC day) also pays hero EXP `guildRules.bossXp` 300 +
  `bossXpPerLv` 3 x level (Lv. 300: 1,200, about the pool's evening). Placeholders.
- Guild Beast on a platform (2026-12-12, user: "it stands as if in the air"): a pale gold-rimmed marble disc under the beast
  (`.gld-boss-art::before/::after`, CSS "Guild Beast stands on a platform" at the end of `stage.css`).
- Not done: guild wars, guild quests, applications from other players, roles management, Hire.
- Academy at most 30 levels (2026-12-18, user: the reference's 100+ Academy levels are too many, "20, 25, 30"): 3 levels a guild level
  (`academyPerLevel` 3), steps x5/3 (ATK 100, HP 1,000, ARP 30, DEF 75, Dodge / Accuracy .33, ATK% / HP / DEF Bonus 1.25, DMG Bonus .75, ELEM 50),
  cost 100 x (level + 1) contribution. Saves without `S.guild.av` (old 50-level scale) convert once: level -> ceil(level x 3/5), so no power is lost.
  Not built (user agreed): guild merge, a Guild Beast at a fixed hour.
- Guild Master away (2026-12-18, user: in the reference a leader who stays away 3 days becomes a Member; the guild is "nobody's" and
  whoever joins can become Guild Master after a while, so guilds never vanish): `guildVisit` (home and the Guild room, day in `S.guild.seen`)
  demotes her from Leader after `awayDays` 3 UTC days away and leaves the seat free (`vac` = since when); Moonbloom's AI leader is away
  (`guildList` `away: 4`), so joining it gives a free seat. `claimMs` 1 h after the seat became free the Info page's line "The Guild Master has
  been away ... Take the lead in mm:ss" turns into "Become Guild Master" (`guildClaimLead`). The join list marks such a guild.
- Disband (same day, user: in the reference a guild can never be deleted, she lost hers to another player and could not remove it; guilds
  that live forever keep levelling and get fought over): a guild she founded is hers to disband at any time ("Disband guild" at the bottom of
  Info, card "Disband <name>?" with Keep it / Disband: everything goes, she can found a new one). The 3-days-away demotion is for AI guilds she
  leads only (`g.id !== 'own'`); her own guild never passes to anyone. Leaving an AI guild she leads hands the seat to its AI elder.
- Light look (2026-12-02): Info / Member / Ranking / Red Envelope, Academy, Beast, Shop and the join screen keep the hall
  picture with ivory cards and dark text (CSS "Guild rooms, light look" at the end of `stage.css`); guild pop-ups open
  through `gldPop()` (popup + `bw-pop sk-pop gld-pop`); the ready sign-in chest no longer bobs.

## Castle Defense restyle (2026-11-24)
User: "made by ChatGPT, very primitive; animate the characters, preload everything, beautiful explosions and hits, the
suns should fly out, nicer texts". Rules, scores (`defensePoints`, `DEFENSE_TARGET`), rewards and save fields unchanged.
- Art (image model, sources `scripts/art-source/defense/`, built by `scripts/build-defense-art.py` into
  `src/assets/generated/td-*.webp` + AVIF in `scripts/hosting-art/`): `td-reina` (edit of `leaflight/master.png`),
  `td-nyra`, `td-kael` = 4 x 2 sheets (row 0 idle loop, row 1 shot / cast; cells 240 x 280, feet at 100,274; the
  build aligns every frame on its feet and drops specks from neighbouring cells), `td-foes` (4 x 3 walk cycles facing
  left), `td-boss` (4 walk frames of emberpeak), `td-fx` (4 x 2 on black, drawn with 'screen': starburst, fire blast,
  ice shatter, ring, sparkles, death poof, ice bolt, sun comet), `td-sun` (pickup). Layout constants `TD_ART`, `TD_FX`
  in `minigame-engine.js` must match the build script. The Archer is always the painted Leaflight Reina (not the worn
  wardrobe look).
- Code (all Castle Defense code in `minigame-engine.js` above `MERGE_STEP`): `defensePreload` (decodes every picture
  when the game opens, and 1.5 s after the Mini Games covers), `drawDefender` (idle 5 fps + breathing, shot frames
  timed by `TD_SHOT`, release at the projectile's windup, charge glow, pop when built / upgraded), `drawFoe` (walk
  cycle, knock-back `e.kb`, white hit flash and squash via cached silhouettes `tdSilhouette`, frost tint when slowed),
  `defenseHit` / `defenseDeath` (painted bursts `tdFx`, shards and sparks `tdBurst`, swelling white corpse `g.dead`,
  shake), `tdText` / `drawDefenseTexts` (outlined gradient numbers that pop, rise and fade: damage, +points, +energy
  with a sun, -crystal), `drawDefenseBanner` (WAVE N / WAVE CLEARED ribbon), `drawIncoming` (red edge, moving chevrons).
  Suns: the sky sun (`g.sun`, same random calls as before) plus suns that pop out of fallen foes (`g.drops`,
  `TD_DROP_SUN` 30%, every boss drops 3; `TD_DROP_VALUE` 15) bounce and bob; tapping one bursts into sparkles and it
  flies to the energy counter (`g.sunFly`). Visual randomness uses `tdRand()`, never `Math.random()` (keeps the
  balance test's sequence).
- UI: controls painted by `updateDefenseControls` (`game-polish.js`): vitals plaques, defender cards with the unit's
  own idle frame (`defensePick`, CSS var `--td-art`), violet Upgrade and gold Wave buttons side by side; CSS under
  "CASTLE DEFENSE UI" at the end of `stage.css`. The end window is `resultShow` (`defenseResult`, stars by
  `DEFENSE_STARS` 150 s). Hosted bundle after this: 32,554,965 bytes.

## Castle Defense, loop format (2026-12-09)
User sent a phone video (no text, 480 x 360) of the reference's "CastleDef" and said "redo ours": three-lane Plants-vs-Zombies play is GONE. Notes about
lanes, platforms, building / upgrading towers and sun pickups in "Castle Defense restyle" are outdated; the painted foes / heroes / effects (td-*), the
result window, score / time ranking (`DEFENSE_TARGET`, `defenseTarget`), `runTake('defense')` and `S.defenseBest` stay.
- Field: painted board `td-loop-bg` (image model, `art-source/defense/loop-bg.webp`, 1536 x 1024, drawn at 0,56,720,464 under the canvas top bar):
  portal top left, sand road down the left side, along the bottom, up the right side to the crystal gate top right (`TD_LOOP`, `tdPath(p)`).
  Foes walk it (`e.p` px along the road, flip on the bottom leg, `defenseFoeHp(w)` (38+20w) x 1.12^w, `defenseFoeCount`, boss x6 hp on every 5th wave),
  20 waves (`TD_WAVES`), a leak costs 1 crystal (boss 3). Reina's heroes stand on a 3 x 3 field in the middle (`TD_GRID`) and shoot the foe furthest
  along the road inside their radius (`TOWERS[].range`).
- Hero cards: `g.picks` (2 at the start, +1 per cleared wave, +2 on boss waves, max 4) open a draft of two cards (`defenseDraft`); tap a card, Confirm
  (`defenseConfirm`, `defenseAddHero`); Refresh costs `defenseRefreshCost` energy (15, 30, 45 ...). Kills give energy (12 +20% per Treasure Hunter) and XP.
  THREE equal heroes (type + star) merge into one star higher (`defenseMerge`, `TD_STAR` damage x1 / 3 / 9 / 27, star pips under the figure); a full grid
  merges or refuses ("No room"). Heroes are still `g.towers` ({type, level = stars, cell, x, y}).
- Skills: every run level (`defenseXpNeed`, `defenseGainXp`) pauses the game (time too) and offers three of `TD_PERKS` (Keen Edge, Quick Draw, Eagle Eye,
  Deadly Strike, Far Sight, Deep Frost, Wildfire, Giant Slayer, Treasure Hunter, Quick Learner, Crystal Ward); `defensePickPerk`; stacks per skill (max).
  The row "Current skills obtained" shows icons with counts (tap = name and effect). Crit base 5% x1.5.
- UI under the canvas (`updateDefenseControls`, game-polish.js; `paintOnce` repaints only when its own string changed: `paintGameHTML` compared with the
  browser-rewritten innerHTML and ate taps): vitals, level bar, skill row, panel (cards / skill choice / waiting line, min height so the field does not jump),
  one action row (Refresh | Confirm | Start wave). CSS "Castle Defense, loop format" at the end of `stage.css`; at 590 x 690 the canvas is 50dvh wide.
- Balance bot in `scripts/test.mjs` (8 seeds: at least one win, none worse than wave 10, not all wins): about 40% of naive bots win. Rewards: win 1,500 gold /
  400 wishes / 160 XP, loss 45 / 12 / 6 per cleared wave. Placeholders. Not done: more hero types (only Archer, Frost Mage, Sun Knight), hero pets as units.
- Second pass (2026-12-09, seven better photos of the reference: pets as units on a 3 x 5 field with "Lv.n" under each, skill choice as wide cards over the
  field "Select a stat to activate (Purple > Blue > Common)" with Refresh and Confirm Selection, x2 speed button beside the level bar): eight hero types
  `TOWERS` (Archer, Frost Mage, Sun Knight on the td-* atlases; Cinderpip d5, Frostglass d15, Stormimp d17, Quartz Hydra d25, Starborn d43 = the game's own pets
  drawn with `drawPetAnim`, `pet` / `pic` fields; `shot` 0 arrow / 1 ice / 2 fire picks the projectile), `TD_GRID` 15 cells (`TD_UNIT_H` 66), merge 3 -> 1 of
  any type, "Lv.n" label instead of star pips. Skills carry a rarity (`TD_PERKS[].rar` c / b / p, weights 6 / 3 / 1, listed purple first): tap a card
  (`g.perkSel`), Refresh `defensePerkRefreshCost` 20, 40 ... energy, Confirm; the overlay `#tdOverlay` is inside `.canvas-wrap` (gameShell `arenaActions`), the
  buttons are in the dock's action row. x2 = `g.speed` multiplies dt (ranking time is simulation time, so speed does not change results). Foe hp growth now 1.12^w
  (more heroes). Not done from the photos: skills that belong to one pet type ("Smilodon Crit DMG +10%"), the top-left Highest / Current points plate, stars
  top right.
- Chat preview: `td-loop-bg` is in `STORE` (asset store).

- Shooting look (2026-12-09, user: "the reference's shooting animation is beautiful"): `drawDefenseShots` draws a glowing trail (7 soft light dots in the shot's colour, `TD_SHOT_RGB`) with twinkling stars, crits are purple orbs (`TD_CRIT_RGB`); a launch flash at the muzzle, a glow burst + ring (crit: star) on impact (`glow` particle kind in `drawDefenseFx`); damage numbers bigger (`TD_TEXT`). Render only, no balance change.

## Castle Defense, shaped heroes (2026-12-09, second video)
User: "do you interpret? one defender takes 3 vertical cells, another 2 horizontal" + a sharp video (IMG_1887) of the reference. Seen there and built:
the field starts 3 x 3 (grows by cell cards, see below); every hero covers its own shape `TOWERS[].shape` [w, h] (Grumbeard 2 across, Boomdig 3 tall, Zapquill / Thumpwick 2 tall,
Squallop / Jingle 1), shown as small yellow squares in the card's corner like the reference. Hand of `TD_HAND` 3 cards (`g.hand` [{type, level}],
level 2 cards from wave 4) + a Save slot (`g.save`, "not kept after the defense"); tap a card, then a cell (`defensePlace`: the shape is shifted so it
covers the tapped cell, `tdAnchor`); press and drag a hero to move it (`defenseMoveHero`, green / red preview); a card or hero dropped on an equal hero
(kind + level) = one level higher (1-5). Refresh = new hand for `TD_REFRESH` 15 coins ("coins/15" over the blue button), start coins 15; a cleared wave
refills the hand for free. Waves start ONLY with Activate (no auto start). Field: darker tiles `TD_TILE` 70, pitch 74, centre y 476; a soft plate in
the hero's colour shows each shape, "Lv.n" at its bottom right. Notes above about drafts of two cards, picks, `TD_GRID` and auto waves are outdated.
Not seen / not built: the reference's zoom of the field after Activate. Balance bot uses `defenseAutoPlace`.

Cell cards (same day, user: "free cells also come for gold and I place them where I need"; "we can make our own rules, e.g. a
slightly bigger field"): the field is a fixed `TD_ROWS` 8 x `TD_COLS` 5 grid (pitch 70, tile 66; the reference is 5 x 7), drawn as faint
dashed cells; a 3 x 3 block is open at the start (`TD_START_R` 3, `TD_START_C` 1, `g.open`, `tdOpenStart`, `tdOpen`). Heroes stand only on
open cells (`tdFits`). The hand can also deal CELL CARDS (`TD_PLOT_CHANCE` 30%, only shapes that still fit somewhere, `tdPlotAny`): `TD_PLOTS`
1 cell, 2 in a row, 2 in a column, four L-shapes of 3; price `tdPlotPrice` = base 20 / 36 / 50 coins x `TD_PLOT_GROW` 1.2 per open cell past
nine (coins pile up late). Tap the card (shape and price on it), the closed places it can cover light gold, tap one next to the field
(`tdPlotFits`: inside the grid, all closed, one cell touching an open cell; `defensePlace` returns 'plot' / 'coins'). The row growth after
waves 5 / 10 (`tdRegrid`) is gone. Foe health now x1.19 a wave (more heroes fit): the balance bot (buys cells while 20 coins stay) wins 5 of 8.
Drag with a finger (same day, user: "better when defenders can be dragged with a finger"): a hand card (hero or cell card) is pressed and dragged
onto the field (`tdHandDrag` in app.js, document pointer listeners; a `.td-ghost` copy follows the finger, `g.cardDrag {i, cell}`, the field shows
green / red where it would land, `tdDragCard`); letting go over a cell = `defensePlace`, over Save = into Save. Tap card, then tap cell still works;
heroes on the field were already draggable.

## Castle Defense lobby (2026-12-09)
User sent 13 photos of the reference's CastleDef start (Ranking Rewards, Single Match Point Rewards, "Gifts from Sky" pass with Base / Advanced EUR 1.09 / Premium EUR 5.49, Gallery of pets Lv.1-4, bottom bar Rewards / Rankings / Gift Pack / Gallery, attempts at 12:00 / 18:00). `src/defenselobby.js` (rules `DefLobby`, UI below `DEFLOBBY_UI`, CSS "Castle Defense lobby" `.dfl-*`; registered in index.html, test.mjs and the chat build's first bundle list). `go('defense')` opens screen `defenseLobby` (`go` maps it); Start = `openScreen('defense')` which still starts the run directly (tests and "Play again" use that); the result window's second button is Lobby.
- Week = UTC Monday (`anchor` 2026-11-30). `endDefense` records the run's points (`DefLobby.record`): best single run (Single Run Rewards, six tiers 1,000 ... 40,000, claimed by hand) and TOTAL points (the pass track, six rows 3,000 ... 60,000: Base free, Advanced and Premium locked until bought). Passes are real money, payment NOT connected: the price opens an info card (`dflBuyAsk`), `?debug=1` has `dflBuy` (also `cuPaid`); a purchase returns 60 / 300 prisms at once. Materials only, no showpiece looks (gacha-only rule).
- Ranking Rewards tab shows the real `ARCADE.ranks` brackets; Rankings opens `arcadeRanks()` when Castle Defense is the featured game, else a note with when it returns. Gallery lists the eight heroes at Lv.1-4 (damage x1 / 3 / 9 / 27). Not built: the reference's 12:00 / 18:00 attempt recovery (ours stays 2 rewarded runs per UTC day), a points-based ranking (ours is time to 1,000 points).
- Optional save `S.deflobby {week, best, total, pts[], base[], adv[], prem[], hasAdv, hasPrem}` (`DefLobby.valid`; resets with the week). Art: the existing `cover-castle-v2`. All numbers are placeholders.

Second photo set (2026-12-09, 8 photos: rules popup, My Point / My Rank, Premium badge, "Remaining chances 1/2 +", attempt-card Item Use, recover 12:00 / 18:00, Gift Pack = Event Packs I-VI): the lobby is reworked. Rewarded runs = chances (`S.deflobby.c`, max `maxChances` 2, +1 at 00:00 refill / 12:00 / 18:00 local via `DefLobby.tick`, `g` last tick; tickets may exceed the max); a Grove Ticket (bag `tdTicket`) adds a chance (`dflTicketPop`, `useTickets`); `DefLobby.take` replaces `runTake('defense')`. The pass "Grove Gifts" is behind the Premium badge (`dflPassPage`). Gift Pack = Event Packs I-VI (`DefLobby.packs`, real money, payment NOT connected: `dflPackAsk`; `?debug=1` `dflPackBuy`) with Grove Tickets + hero cards: Recruit Card (extra pick), Reshuffle Card (free Refresh), Insight Card (free skill refresh), Rally Card (+4 crystals) (`tdRecruit / tdReshuffle / tdInsight / tdRally`, icons `forge-td*` from `art-source/forge/`, `build-forge-art.py`). In a run the "Cards" button beside x2 (`#tdXp`, `defenseCards()`, `defenseCardUse`) uses them. Rules popup `dflRules`. Chat preview: `forge-td*` go to the asset STORE.

## Castle Defense, second roster (2026-12-09)
User: "no Reina, no mages / archers / frost, no game pets; simple heroes that differ at a glance by colour and job, levels 1-5;
funny-grim zombies; the background calm, not bright; for adults, not toddlers". Rejected on the way: cartoon bees / frogs ("for
2-3-year-olds"), animals in armour, the cute set ("primitive"); kept: the first detailed set (`generated-images/td-v4-levels.png`).
Notes above about Archer / Frost Mage / Sun Knight, pets as units, three-merge and Lv.1-4 are outdated.
- Heroes (`TOWERS` in app.js, art `TD_HEROES` order): Grumbeard red dwarf cannon (heavy single hits, `shot:'ball'`), Squallop blue
  octopus water jet (slows, `soak`), Jingle gold goblin coin sack (no shot: coins every 4.5 s while a wave runs, `act:'coin'`),
  Boomdig orange mole mortar (area blast, `shell`), Zapquill cyan hedgehog lightning (jumps `chain` + level - 1, `g.zaps`), Thumpwick
  pink pig drum (no shot: the eight cells around attack faster, `act:'drum'`, `tdDrumBuff`). TWO equal heroes merge one level higher
  (`TD_MERGE` 2), levels 1-5 (`TD_STAR` 1 / 2.3 / 5 / 11 / 24, drawn `TD_HERO_H`). Heroes turn toward their target (`t.face`).
- Zombies (`TD_FOES`, picked by wave `tdFoeType`): Sludge Slug, Conehound (fast), Pumpkin Snail (tough), Rotwing (flies), Barrel Belly
  (very tough); Rust Warden boss every 5th wave. "Energy" is shown as coins (vitals Gate / Coins, coin floats `drawCoin`).
- New perks Forked Bolt, Fat Purse, Loud Drums; renamed Deep Soak, Bigger Blasts, Gate Ward. Light top bar on the canvas.
- Art (image model, sources `scripts/art-source/defense/v2/`): per hero and level a 3 x 2 attack loop, per zombie a 3 x 2 walk loop
  and a death sequence, the board `board.webp` (a soft WINTER field: the user rejected olive "swampy, boring" and spring green), the winter cover `cover.webp` (Mini Games tile and lobby, replaces cover-castle-v2
  with Reina). `scripts/build-defense-v2.py [names]` cuts the grey (flood fill, unmixed edge, ground shadow as see-through black,
  enclosed grey pockets), splits bits by cell, aligns loop frames, writes `td2-<sheet>.webp` and `TD2_META` (cell w/h, foot x/y,
  figure height) into minigame-engine.js; `td2Cell` draws a frame (reads the atlas proportionally). Attack frames `TD_ANIM` .11 s
  (frame 2 releases), death frames `TD_DIE` .1 s. Chat preview: `td2-*` in `STORE`. Balance bot: about 2-3 of 8 naive bots win.
- Cell cards are FREE (2026-12-10, user crossed out the "20" on a cell card: "no special payment for empty cells, they are
  already bought"): the card was paid by Refresh, so placing it costs nothing (`tdPlotPrice` / `TD_PLOT_GROW` are gone, the card
  No cell cards in the first two waves (2026-12-10, user): `tdCardRoll` deals them only once `g.wave` >= `TD_PLOT_FROM` - 1
  (hands for wave 3 on), then at random: `TD_PLOT_CHANCE` .12 and at most one cell card in the hand + Save (user, same day: "by wave 5
  the whole field is almost open"; it was .3).
  Green zone under the picture (2026-12-10, user): while dragging, the drop cell is taken under the dragged card's / figure's centre
  (not the finger, the picture floats above it) and the shape is centred there (`tdCellFor`; a hero under the point still wins for merge / swap).
  Skill choice visible (2026-12-10, user: "the skill is not chosen"): the chosen card's gold ring was overridden, so a tap showed nothing;
  now gold border, warm card and a green tick (`.td-tick`), the rarity stripe ends behind the icon, a second tap on the chosen card confirms.
  No captions (2026-12-10, user crossed out "Refresh successfully!", then "remove the captions"): Castle Defense shows no toasts
  (refresh, hero info, no room, full hand, Place a hero first ...); only a tap on a skill icon still names that skill.
  shows only its shape); foe health growth raised to x1.21 a wave to keep the balance bot between 1 and 7 wins of 8.
- Take back and swap (2026-12-10, user: "defenders can be taken back and swapped for the better ones that drop"): a hero dragged
  off the field onto the hand strip goes back to the hand (or Save when the hand is full; `defenseTakeBack`); the strip lights
  (`.td-hand.takeback`) and a card picture follows the finger off the canvas. A hand card dropped on a DIFFERENT hero swaps
  them (`defensePlace` returns 'swap', the new hero anchored with the old one skipped, the old hero back in the card's slot);
  an equal hero still merges.
  With a card chosen, a press on a hero where that card cannot go drops the choice and drags the hero (a chosen cell card
  had blocked every hero change).
- Action row, one look (2026-12-09, user circled Refresh / Activate / hint: "the buttons differ, not crisp"): two equal pills in a
  two-column grid (CSS "Castle Defense action row, one look"), system font, no text shadow / stroke; Refresh lilac with its coin price
  inside (`.td-cost`, red when short), Activate / Confirm soft gold, disabled plain grey; the "0/15" label and the idle hint line are gone;
  Cards / x1 labels crisp too.
- Boomdig on a lookout tower (2026-12-09, user: "if the mole takes 3 vertical cells, make him long"): all five mole sheets repainted as a
  mole with his mortar on top of a tall tower (Lv.1 log tower with a rope ladder, 2 iron-banded timber, 3 stone base, 4 stone watchtower with a
  banner, 5 white marble and gold); `TD_FIT` (minigame-engine.js) lets a hero fill its box up to that height / width (mole 3.05, others 1.45),
  `TD_MUZZLE[3]` is the mortar on top.
- Zombies face the heroes (2026-12-09, user): `e.flip = seg !== 2`, so they look right on the left road and the bottom road, left on the
  right road (the walk art faces left). build-defense-v2.py `POCKET` {mole: 60} also cuts the small grey gaps between ladder rungs.
- Portrait screen like the reference video (2026-12-09, user: "I sent you a video of how the game is built"): the canvas is 600 x 900
  (`TDW` / `TDH`; `canvas.dataset.w/h` tell `gameLoop` the logical size, other games keep 720 x 520) and fills the screen above a
  fixed dock; the board `board.webp` is a PORTRAIT winter field 1024 x 1536 (portal top left, gatehouse top right, road down the left,
  along the bottom, up the right: `TD_LOOP` [[63,150],[63,844],[536,844],[536,140]], `TD_CRYSTAL` [536,122]); 3 x 5 rounded square
  tiles `TD_TILE` 104 at x 300 +- 120, tile centres y 250 + 118 r (`TD_GRID` .cy; hero anchor .y 14 lower). Figures bigger
  (`TD_HERO_H` 76-94, zombies 56-84, boss 130), foe speed 52 + 1.75 x wave, ranges 345-415. HUD drawn on the canvas
  (`drawDefenseTop`): Highest / Current points plate left (highest = `S.deflobby.best`), "Wave n/20" ribbon + line under it, gate
  gems (one per 2 health) + coins right. Waves start by themselves (`g.nextAt`: `TD_FIRST_WAIT` 4 s after the first hero,
  `TD_WAVE_WAIT` 8 s after a clear; the button says "Start now · Wave n in Ns"). No title, vitals row, Help / Pause / Finish; a round
  back button (`.td-back`, `requestFinish`) beside the actions. Dock: level bar + Cards + x2, ONE slot of fixed height that shows the
  hero cards while a pick is open, otherwise "Current skills obtained", then Refresh / Confirm / Start. CSS "Castle Defense, portrait
  like the reference" at the end of `stage.css`.

## Full-width screens (2026-11-24)
User: "some sections are narrow (Fashion Elite Sale), Blossom Vow opens to the full width and looks much better; make ALL
sections open to the full width, professionally". RULE: every screen fills the window; never cap `#stage` at 55-72dvh
again. One rule under "Full-width screens" at the end of `stage.css` sets `#stage{width:min(100%,86dvh)}` for home,
character, fashion, isleArena and all city rooms (Bag, Craft, Vault, Devour, Pet, Companion, Skin, Forge, Daily,
Gameplay, Explore, Cloud War, Elite Sale, Bounty, Hunting, Summon, Contest, Social, Guild, Supreme): full width at
590 x 690 and iPad portrait, a centred column on a landscape desktop. Only the Mini Games hub (`.mg-hub`) stays a narrow
column on purpose. A new screen must not add its own width cap.
- The rooms size things in `cqw`, so a wider room grew everything and ran out of height. Fix pattern: cap by height,
  `min(Xcqw, Ycqh)` (in rooms that are size containers, `.spirit-room` / `.satchel`, cqh is the room; elsewhere the
  viewport). Fashion uses `min(Xcqw, 0.58·X cqh)` = exactly the old size, and its card grid gets more columns instead.
- Found on the way: in-room `<nav>` / `<header>` elements pick up the global app-nav / app-header rules (absolute,
  76-94 px): `.spirit-nav` is pinned back into its grid row and the Skin room's `<header>` back into the grid (that was
  the "broken Skin room"). Use `div` for new bars, or reset them like that block does.
- Elite Sale and Supreme Set buttons are the painted plates (`ui-btn-gold` for the price and the current tab,
  `ui-btn-violet` for the other tabs). Sheets: `fw-sheet-590-*.png`, `fw-sheet-1024-*.png` (session scratch).

## Old bottom bar removed (2026-12-04)
User circled the v301 bar (Hero / Gear / Dungeons / Mini Games / Wonders / Cards / More + section tabs Menu / Rankings /
Quests / Journal) on the Quest Journal: "probably unnecessary". `nav()` leaves `#nav` empty (`NAV_OFF`; Fashion keeps its
own tabs); `#nav:empty` is hidden and `--menu-nav` drops to 8 px so the old pages run to the bottom. The Menu pill and each
room's Back lead on. The reference game's four gachas (from her ChatGPT chat): `docs/reference-gachas.md`.

## No stuck hover on the iPad (2026-12-10)
User circled a tapped Material row that stuck out ("не ровно"): the global `button:hover` lift (translateY -3px, scale 1.025)
and the plain brightness hovers stayed on after a tap on touch screens. They now apply only under `@media (hover:hover) and
(pointer:fine)`. Gameplay bottom bar labels stay on one line (`2.15cqw`, nowrap).

## Layout fixes (2026-12-02)
App header wallet: four light pills in one row (the v301 grid had three columns, so pearls wrapped and the chips were cut
off at the top). Forge slot rail names on one line (the "+0" fell out of the card). Wishes Trade / Choose reward buttons at
the wish buttons' size. Totem Arena: compact rules card, larger field, fighters 22%, tags under their feet. Supreme Full
Set Preview tiles 76 px with filling pictures. `actionArtName` no longer gives "returned" the Back icon.

## QA sweep (2026-12-03, helper agent)
Fresh and rich save, every `render()` screen and its buttons / pop-ups (Playwright, 590 x 690, home / patron at 820 x 1180),
a dungeon on auto to the result window, every mini game poked. No page errors anywhere. Fixed:
- SAVES WERE LOST ON EVERY RELOAD: `valid()` (run at the top of app.js) read `ARCADE` / `RUN_GAMES` / `RUN_DAILY`, consts declared
  later (temporal dead zone), threw, and start-up fell back to a fresh save (only the chat preview's db copy hid it). Now
  hoisted functions `arcadeGames`, `arcadeValid`, `runGames`, `runDailyMax`. Never call a later `const` from `valid()`.
- Mail: `socialNote` / `mailGift` stamp `S.social.day`, which `socialTick` read as "courier came today", so a System note or
  event letter first on a UTC day swallowed the Morning Parcel and notes (and the welcome letter). Optional `S.social.post` =
  courier day (validated); older saves: today's Morning Parcel in the box counts.
- `test-trail.mjs` welcome-tickets assertion was stale-clock: `Trail.pay` used `Date.now()` for the rite; it takes `now` now.
- Gear / forge / warehouse tier chips were dark text on their dark chip (light-look span rule; `:not(.equipment-cell *)`).
- SVIP / VIP level strip numbers white on ivory (`color:inherit`); home "Fashion Sale" caption hid its second line under the
  Star Rites card (one line, smaller). Drawer "Couple" opened nothing (now Blossom Vow); old Forge page piece tiles did
  nothing (open Tier-up); EXP dungeon third ally silently refused (toast).
Leftovers fixed (helper agent, same day; CSS blocks at the end of `stage.css`):
- Home: the "Discord" promo (brand name, no screen) is gone; drawer stubs Advance / Otherworld / Fane / Diviniform / Element /
  BonusCard are hidden (commented list above `cityDrawerItems`; drawer is two rows now). Add them back with their screen.
- Dungeon halls / spars (screen `dungeon`): light page, chips, cue, dock, HP tracks (CSS "Dungeon hall, light look"); the canvas
  HUD band is two ivory cards (`drawCrawlHud`, `crawlCard`, `crawlBar` in dungeon-crawl.js); spar texts dark, warning / hint
  as ivory pills. Shared canvas bits light: pause veil (`gameLoop`), `canvasPill` (ivory, `ink` = text colour).
- Dragon Merge: the painted nest's dark teal well is recoloured to pale jade once per picture at run time (`mergeBoardBitmap`,
  `MERGE_BOARD_TINT` / `_MIX`; frame, flowers, gems keep their colours; falls back to the painting); end veil light.
- Social tick boxes (`.soc-check`, also Star Duel auto): ivory with a CSS gold tick (CSS "Tick boxes, light look").
- Blessings: every calendar cell opens `blessDay(i)` (light card: reward, Claimed / Tomorrow / Upcoming, Pass note); today
  still claims.
- Tall screens (`max-aspect-ratio:4/5`): Vale map under the level bar, bigger dock with the rules card open; VIP card grows
  with cqh text / tiles (CSS "Tall screens, Crownfall Vale and VIP"). 590 x 690 unchanged. The SVIP Shop page stays a grid.
- Cloud Shop: wares she cannot afford are disabled with "Need N more" / "Sold out" and a line where tokens come from; Carnage
  Flask card is light (`cf-pop`), Buy disabled with the reason and where prisms come from (no toasts).
Left: `test-3d.mjs` needs a rebuilt `dist/`.

## In-chat playable preview (user requirement)
The user wants to play the game inside the chat, and wants SHORT replies in Russian, no fluff.
- Artifact: https://claude.ai/artifact/L9owNJPMaZjAsTmU3tDGs6 (private). After game changes, rebuild and republish:
  `python3 wings-of-wonder/scripts/build-chat-preview.py <scratchpad>/chat`, then Artifact publish of
  `<scratchpad>/chat/wings-of-wonder.html` with `url` set to that link, `root` = `<scratchpad>/chat/files`, and only the
  CHANGED files in `files` (unchanged ones are kept). A first full upload needs two publishes (files-1.json, files-2.json).
- Durable save copy (user lost a Lagoon Gala round: the viewer's browser storage came back empty): the artifact declares
  `capabilities: {sample:{}, db:{}, user:{}}`; `initDbSave()` / `dbSaveWrite()` in `app.js` keep the save as a JSON
  string in the private doc `data/users/<id>/save` (2.5 s debounce after `save()`); on load the newer of local and
  stored (`updated`) wins. ALWAYS republish with those capabilities (omitting `capabilities` carries them forward).
- Limits that shaped it: 511 files per artifact, no .glb, no external iframes. The builder drops unused art and packs
  gear/familiar/guardian/fish/wardrobe-card/bow icons into `pack-*.js` data URIs. The builder only sees files tracked by
  git (commit new art first) and writes `files-delta.json` (what to send, `null` = remove) against
  `<scratchpad>/chat-published.json`; copy `files-now.json` over that file after each publish.
- Test purchases (2026-12-18, user: "I want to play our game myself for a month and try what we made before real money"): the chat preview
  sets `window.WOW_TEST_PAY` (build-chat-preview.py); `wowTestPay()` (app.js) = that or `?debug=1`, read by every real-money offer (Elite Sale,
  Wing Atelier, starter packs, Mythic Pets, Holiday Shop, Sky Pass, Castle Defense passes / packs, Companion Privilege / packs, Stone Pack, Grace
  test top-ups) and now also Prism Bazaar packs (`topupTestPay`), the weekly bulk (`loginBulkPay`), Secret Shop prism packs (`riteCashPay`) and the
  Sweep Privilege. A test purchase pays like a real top-up (Top-up Fest, SVIP, Grace). `popInk` rewrites the "not connected" notes in pop-ups to
  "Test mode: purchases are free, nothing is charged." gh-pages has no test purchases. Real payment needs a server that verifies purchases first.
- Cache-busting (2026-12-10: the iPad kept an old bundle after publishes): the page loads every script / stylesheet as
  `<name>?v=<md5 prefix>` (build-chat-preview.py), so changed files are always fetched fresh.
- File limit: the builder serves forge, patron, challenge, garden, realms, materials, ladder and topup as ONE file
  `bundle-systems.js` (`BUNDLE`, same order as index.html; all strict mode). A new system script next to them can join it.

Still to do:
- Mounted hair: small redraw specks can remain along the jaw at high zoom (hairs 2, 10); hair 8 has a dark spot in
  the left tail that is in the painting itself.
- User has not yet approved the nine repainted designs (details differ slightly from the old art).
- Other screens not inspected yet: profile, bag/character sheets, rankings, Jungle Trek sprite, wings tab.
- Hosted bundle is 33,499,960 bytes against a limit of about 33,554,432 (54 KB spare). `fit-control-hand`,
  `fit-mask-*` and `leaflight-master` are no longer embedded.
- Hairs 1, 2, 4-8 still use the fixed front/back rectangle; hair portraits are low-res (154x196).
- Fresh save shows short auburn hair (hair 1), not silver hair as the handover describes.
- Release (2026-12-12, plan step 5): the site https://helenhailaryipad-cloud.github.io/Hailary/ serves branch `gh-pages` = the tracked contents of
  `wings-of-wonder/src` (`git archive HEAD:wings-of-wonder/src` into a gh-pages worktree, keep `.nojekyll`, commit "Update test build", push;
  check `gh api repos/helenhailaryipad-cloud/Hailary/commits/<sha>/check-runs` for build / deploy success). `dist/` is not used.

## Material Dungeons (2026-11-28)
User photos of the reference's Gameplay -> Material (one dungeon per upgrade system, Hard / Elite / Nightmare / Hell, three
stars, Dungeon Raid, Double Sweep, Auto Sweep, 2 attempts a day + extra). `src/materials.js` (rules `MatDun`, UI below
`MATDUN_UI`), shown in `cityGameplay` when `playSection===0` (`matDunRoom`, `.md-*` CSS at the end of `stage.css`; the
strip's "Realms" (`matPick='realms'`) shows the old realms list). Six dungeons, one per companion slot: Mount, Elf, Cloak,
Satchel (back), Starstep (footprint), Plume (tail); the reference's Wings / Soulforge / Radiance / Aura / Shield / Dragon
dungeons are NOT built (no matching upgrade systems). Each pays its material (bag items `matMount matElf matCloak matBack
matFootprint matTail`, art `forge-<id>` from `art-source/forge/`, `build-forge-art.py`) + gold + Dew of Wisdom.
- Opens by hero level (`open`, Mount Hard Lv. 20 ... Plume Hell Lv. 130); stars from power / `need` (`starAt` 1 / 1.25 /
  1.6); a lost raid keeps the attempt; at 3 stars a raid is a 2x sweep; Double Sweep 3x for 500 Moon Pearls; Auto Sweep
  uses every attempt left on the best 3-star difficulty. 2 free a UTC day + 3 extra for 30 prisms. Optional save
  `S.matdun {day, used{}, bought{}, stars{id:[4]}}` (`MatDun.valid`). Daily quest hook `trailTick('matdun')`.
- Companion upgrades (`improveCompanion`) now also take the slot's material: `companionMatCost` = none below companion
  Lv. 10, then floor(level / 10) per level, tier-up 10 x tier. The Companion room shows have/need and "Get more".

Ten dungeons and "Raid Completed" (2026-12-05, user photos of the reference's Auto Sweep: ten dungeons, attempts "4/2" after
buying, Raid Completed with three stars, Items Obtained strip, EXP gained, Raid Cost, Confirm): three more dungeons for systems
that lacked one: Beastfang Den (Pet Treats + Spirit Ember chance, Lv. 55 ...), Relic Vault (Relic Dust + Relic Chest chance,
Lv. 60 ...), Soulforge Hall (Evolution Ore + Enchant Scroll chance, Lv. 65 ...); `mats` per difficulty (`MatDun.lootOf`), `art`
banner, `btn` result link. Attempts read left / free ("3/2" after a purchase). `matSweepShow(all, cost)`: "Raid Completed",
3 stars, rising "Obtain ..." lines, items in one scrolling strip, Dew of Wisdom gained, raid cost, Confirm. Not built: Super
Dungeon / Super Chance tickets (bought with real money in the reference).

## Sky Arena (2026-11-28)
User: "Gameplay is where upgrade materials are given; the arena is here too", then five photos of the reference's Arena.
Gameplay -> Arena (`playSection===3`) is `ladderRoom()` (`src/ladder.js`: rules `Ladder`, UI below `LADDER_UI`; CSS
"Sky Arena, second look" at the end of `stage.css`). Own names, art and wording; placeholders.
- Points ranking (crowns): 2,000 simulated AI (`ai(base,i)`, `aiPts(i)` 8,800 ... 800, labelled AI, powers fixed to her
  power when she first enters = `base`); she starts at `startPts` 1,000, her place = `rankOf(pts)`. Three rivals stand on
  the painted arena (two above, one below; distinct pictures), tap one, then Challenge: power + a seeded roll (`chance`);
  a win adds 5-40 points (more against a stronger rival, `gain`), a loss takes 4-20. Honor 60 / 20 a fight.
- Challenges: up to `max` 5 stored, one back every 2 h ("Challenge restores in", `restoreIn`), 5 more a day for 20 prisms.
- Ranking Reward settled every day at 22:00 UTC (`settleHour`, `period`, paid in `roll` once she has fought: `daily`
  brackets of Honor + Moon Pearls as in the photo, letter from "Arena Herald").
- Competition Ranking pop-up: medals 1-3, faces (the fighter pictures), level, points, likes (one per player, 10 a day,
  100 gold each, `like`), her row pinned at the bottom. Challenge Record, Rules.
- Honor Shop page (`ladderPage='shop'`, owl merchant banner): companion materials, Seal Satchel, Awakening Crystal,
  Winged Chest, Pet Egg, 5,000 Moon Pearls; daily limits, restock 00:00 UTC (`shop`).
- Optional save `S.arena {pts, honor, att, at, bought, bday, seed, base, period, in, shop{day,b}, liked{day,ids}, log[]}`
  (`Ladder.valid`); saves from the first build (rank / coins) still load and move to 1,000 points (`state`).
- Art (image model): `art-source/arena/{bg,shop,fig-1..8}.webp` -> `arena-bg`, `arena-shop`, `arena-fig-<n>` (eight
  original fighters, odd = men, even = women, names match) by `scripts/build-arena-art.py`; chat preview packs `arena-*`
  into pack-realms.

Second pass (2026-12-10, user sent the reference's Arena photos again: "next we make the arena"): rivals wear the painted heroes'
own looks (`Ladder.figPool()`: arena-fig 1-8 + every non-Supreme look of the five painted classes, men's / women's names by the look),
the three rivals never share a picture or a first name (name pools 32 each); a lost fight keeps her points (reference rule; `gain`
0); extra attempts a UTC day 3, SVIP 8: 4, SVIP 10: 5 (`buyBase`, `buyMaxOf`), bought in a "Number of purchases" pop-up like the
reference (stepper, SVIP now -> next, Upgrade SVIP / Buy Now, `ladderBuyPop`).
Fight and result (same day, photo of the reference's result, user: "the fight plays when the players are far apart; when close or a
repeat there is no fight"): first built as `showFightGap` (one side 1.4x stronger, no repeat), then (same day: "if you challenge
someone you need a battle") EVERY challenge plays the battle (`showFight` true; Skip jumps to the result). Result window: Success / Your points stay the same, a light VS card (her face, points ▲ gain; the
rival's points ▼ 1.5x the gain, shown only), EXP (`xpWin` 5% / `xpLoss` 1.5% of her level's need, paid by `gain`) and Honor tiles,
"Auto exit in 5s" (`LADDER_EXIT`) and Exit.
Battle, second look (same day, user: "Reina is squashed and it is too fast, something more interesting"): `ladderBattle` (~11 s, Skip):
both fighters the same height on glowing platforms (`translate` centring, no squashing), HUD cards at the top (name, health, power),
"FIGHT!" banner, 11-13 alternating turns (`LADDER_TURN` 640 ms): a lunge, a glowing shot (her gold streak / the rival's violet orb,
Web Animations), an impact burst, a white flinch and a damage number; every 4th attack of a side is its skill (`ladderSkillName`: name
banner, three shots, white flash, CRIT number); the loser falls grey (K.O.), the winner glows, then the result. CSS "Sky Arena battle".
Gameplay bottom bar: each tab has its own painted icon (`gp-tab-<material|challenge|team|arena|contest>`, image model, tool-auto as
style reference, `build-gameplay-tabs.py`); they all showed the same stock scroll before.

## Daily Must-Do and Auto Sweep (2026-11-28)
User pointed at the home "Daily" button and sent photos of the reference's Daily (Daily Must-Do list, Auto Sweep page)
and the Material dungeons' "Number of purchases" window. Home Daily now opens screen `mustdo` (`src/mustdo.js`: rules
`MustDo`, UI below `MUSTDO_UI`, CSS "Daily Must-Do" at the end of `stage.css`; Bounty still opens Wayfarer Quests).
- Activity cards (`MustDo.rows` + one per material dungeon, locked ones show their level): picture, tag, Times x/y,
  Activity x/y (share of the row's points), Go / Completed. Counts come from the systems (EXP Forest `WonderProgress.daily`,
  Resource Realms `used`, Challenge `day.clears`, `MatDun` used) or from `trailTick` (which now also calls `MustDo.tick`).
  Activeness chests at 60 / 120 / 180 / 240 / 300 (`track`), claimed by hand, reset 00:00 UTC; red dot on the home Daily
  button (`MustDo.due`). Optional save `S.mustdo {day, c{}, got[]}` (`MustDo.valid`).
- Auto Sweep tab (`mustSweep`): each material dungeon at its best 3-star difficulty (`MatDun.best`), attempts +, drops,
  "Sweep not available" / "Unlocks at Lv. N" / "Ready ×n"; Auto-purchase (buys the day's extra attempts for prisms) and
  Double Raid (×3 for 500 Moon Pearls while they last), cost shown (`MatDun.plan`, `autoSweep(s,lv,now,{buy,double})`,
  options in optional `S.matdun.opt`). The Material room's Auto Sweep button opens this tab.
- Number of purchases (`matBuyPop`): stepper, "Can buy b/max a day" for her SVIP and the next SVIP level that allows more,
  Upgrade SVIP / Buy Now. Extra attempts a day = 1 + SVIP perk `matBuy` (SVIP 5-9 +1, SVIP 10 +2; `MatDun.maxBuy`).
- Not built from the photos: the Super Dungeon / Super Chance tickets (Retrieve = Missed, Weekly Lucky Bags and Time
  Limited are built, below).
- Auto Sweep, second look (2026-12-06, two more photos: "here too, every day"): each row shows EVERY drop of its best 3-star
  difficulty (`MatDun.drops(id, diff)`: essence, the slot's feeds / emblems / elixirs, Tierstone / gem / firestone chances, SSR
  copies, Dew; chances as "%", tap = item card, strip scrolls). Today's Ranking Rush dungeon is first with a "Rush today" tag.
  Super Dungeon Ticket (bag item `superTicket`, image model `forge-superTicket`): banner count + Use = one free ×`superMul` 2
  sweep of every dungeon at its best 3-star difficulty, attempts stay (`MatDun.superPlan`, `superUse`); one a day from the
  300 Activeness chest (the reference sells them). Super Chance tickets not built.
- Banner `art-source/mustdo/banner.webp` (image model, Reina from `leaflight/master.png`) -> `mustdo-banner` by
  `scripts/build-mustdo-art.py`; chat preview packs `mustdo-*` into pack-realms.

Missed Rewards and Weekly Lucky Bags (2026-12-01, helper agent): the room has four tabs (Daily, Auto Sweep, Missed, Lucky
Bags; red dots). Missed (the reference's Retrieve): when the UTC day turns `MustDo.state` -> `roll` records what each open row
lacked (`miss` [{d, m{id: times missed}, r[]}], the last `keepDays` 3 days; days not played count as fully missed). Rows other
systems count (EXP Forest, Realms, Challenge, material dungeons) are read for the old day without resetting them
(`rawCount`), else from what the room last saw (`seen`). A row is retrieved once for all its days (`retrieve`): gold =
`retrieveRate` 60% of the rewards, prisms = 100%; cost `goldPerAct` 120 gold / `prismPerAct` .5 prisms per Activity point of
the missed share; Retrieve all (`retrieveAll`) all or nothing. Rewards per full day: `gives` (placeholders), material
dungeons from `MatDun.loot(0)`. Lucky Bags: the week's Activeness (finished days in `wk.pts` + today, Monday 00:00 UTC) opens
six bags (`bags` 150 ... 1,800): gold + one prize seeded by week and bag (`bagRoll`, `bagOpen`), `resultShow`; a closed bag
shows its odds. `MustDo.due` also lights for a ready bag. Optional `S.mustdo.miss`, `wk {w, pts, got[]}`, `seen` (validated).
Art (image model, transparent): `art-source/mustdo/bag-1..4.webp` -> `mustdo-bag-1..4` by `build-mustdo-art.py`.

Time Limited (2026-12-02, helper agent): fifth tab of the room (`mustTab==='timed'`, `mustTimed`; nav `.mu-nav5`, icon over
label). `MustDo.timed`: six daily UTC windows (whole hours, none crosses 00:00): Guild Beast Rally 12-14 (`guildhit` x2:
`guildHit` damage), Twilight Harvest 18-19 (`harvest` x1.25: gold / XP / materials / feed in `Garden.harvest`), Sky Duel Hour
19-20 (`honor` x1.5 on Sky Arena wins, `Ladder.fight`), Golden Hour 20-21 (`gold` x1.5: guardian wins in `endBattle`, Boss
Sweep `sweepGo`, `Realms.run` / `sweep` via `Realms.goldMul`), Cloud Surge 21-22 (`tokens` x1.5 in `cloudGain`; Carnage
points unchanged), Moonlit Fishing 22-23 (`fish` 1.36: fishing.html `moonMul()` draws species with 1.7 / mul). All six are
real bonuses through `MustDo.timedMul(kind, now)` (1 outside), none reminder-only. Doing a window's `keys` while it is live
joins it (`MustDo.tick` -> `timedJoin` for EVERY trailTick key; new keys `realm` from the realm UI, `harvest` from
`gardenTap`); `timedTrack` 1 / 2 / 3 / 4 joined pays chests by hand (`timedClaim`). Cards: picture, UTC range + the
viewer's local range, bonus, status pill (Live now · hh:mm:ss left / Starts in / Ended today / Joined ✓), Go; live first. A 1 s
timer (`mustTimedTick`) patches only the pills (`data-tl`), redraws (scroll kept) when a window changes state, stops off
the tab. Red dot on the tab and in `MustDo.due` (`timedDue`: a live window not joined, or a track step ready). Optional
`S.mustdo.tl {day, joined[], got[]}` (own UTC day; validated). The Cloud War test's T0 is 21:10 UTC, so its token checks
read `timedMul`. Placeholders.

## Cloud War roads into other factions (2026-11-28)
User drew paths on the map ("for every faction, paths can be opened like this": Wispwake / Kitewatch -> Emberfen, Larkspire
-> Lunavale -> Duskhaven, Galehold -> Duskhaven). Roads are data now (`cloudRoads()`: the eight local roads of each sector +
`cloudAcross` between clockwise neighbours, `cloudSectorRing` NW, NE, SE, SW). `cloudCanOpen(f,i)`: a faction can open its
own entry island and any city joined by a road to one it holds, in ANY sector; `cloudReachable` / `cloudVeiled` use it for
Galewing, so foreign cities next to hers are unveiled and can be fought (`cloudGo`, `cloudStrike`). Roads: lit when one
faction holds both ends (gold for hers, faction colour for others), a bright gold dashed road where she can push now, plain
dashed otherwise. AI factions: once they hold their own six, their patrol (`cloudBotTarget`) pushes along roads too, but
never into a city Galewing holds; the attacking faction is kept in optional `S.cloudPatrol.by{index:f}` so its points count
(`cloudFactionScores`). Counter shows "+N taken" for foreign cities she holds; Guide text updated.

## Title, hero select, up to three heroes (2026-11-29)
User photos of the reference's start: title with Start, class picker (Saber / Caster / Assassin / Archer) with a big figure,
a name with a dice, then a list of up to three characters (face, name, level), the chosen one big, "Start game".
`src/heroes.js` (rules `Heroes`, UI below `HEROES_UI`; loaded before app.js; CSS "Title, hero select and new hero").
- Start-up opens screen `title` (unless the page reloaded within 30 min: `resumeScreen` wins) -> `heroes` -> `heroNew`.
  The home drawer (four-squares button) has "Heroes" (the hero's face, 2026-12-03, user could not find the way); its back
  button returns home (`heroesBack`), from the title it returns to the title.
  Removed from the drawer (2026-12-16, user: "why is Heroes in the general menu?"): heroes are switched from Character -> Settings ->
  Basic -> Switch Heroes, whose back returns to the Character page (`heroesBack='character'`). The More menu is not reachable from home.
  More menu has a "Heroes" tile.
- Every hero is its own FULL save: the active one stays in `wow-save-v1` (old saves = hero 1, unchanged), the others are
  parked in `wow-save-v1-s<i>`; roster `wow-roster-v1 {active, slots[3]{name, cls, lv, power, updated, pic, face}}`
  (`heroRoster`, `heroSwitch`, `heroCreate`; `pic` / `face` = snapshots of the worn look for the list). Chat preview:
  each slot has its own db document (`save`, `save-s1`, `save-s2`, `Heroes.docName`) plus `roster`; `initDbSave` binds
  the active one through `heroDbInit`. Optional save field `S.hero {cls}` (`Heroes.validHero`); `S.name` is the hero's name.
- Own class names (2026-11-29, user: "name them our own way"; the reference used Saber / Caster / Assassin / Archer):
  Skyarcher (archer), Stormblade (saber), Starweaver (caster), Shadewing (assassin), Sunwarden (paladin), Spiritsong
  (summoner) (2026-11-30, second set: sky / star / wing theme, user: "as you like"). Captions never over a hero
  (user): New hero has the six classes in one row on top, hero select puts the figure right of the slot list (tall screens:
  slots in a row on top); CSS "Captions never over the hero" at the end of `stage.css`.
- Every class everywhere (2026-11-30): `reinaLookPath(false)` with no other arguments, `portrait('reina')` and the
  Jungle Trek runner use the painted look / face of a painted hero; texts say `S.name` (Totem Arena, Totem War, Realms
  log, Top-up news, craft card). Fishing pier: `comp-fish-<art>` per painted class (image model, reina.png pose +
  the class look, `art-source/fishing/heroes/`, `build-fishing-anglers.py`; same rod tip). Jungle Trek cover: `gameArt(id)` in app.js
  returns `cover-jungle-<art>` (image model, `art-source/trek/covers/`, `build-cascade-art.py`). Still Reina only: Supreme Set figures,
  Blossom Vow only in the main carpet art. Blossom Vow partner = the other sex (`vowPartnerSex`, `vowMate`: AI women
  Nyra / Briar / Wren / Juno / Lumi for a male class), and Oath Witness shows `vow-couple-<art>` (image model: the hero
  with an original partner, `art-source/vow/couples/`, `build-vow-art.py`; chat preview packs them in pack-minis).
  Room (2026-11-30): the chat build skips art no screen reaches (`UNUSED_MORE` in build-chat-preview.py: Cloud War
  maps other than the four-faction one, reina-3d-intro / -world); with the Trek covers: 506 files, about 266 MB. Only `name` changed; the ids in saves stay. The notes below still use the old names.
- Supreme Sets for the painted classes (2026-11-30, user: "draw them their own sets"): every class has seven more looks
  `sup<set>` (ember frost jade star mermaid icequeen love; `SUP_SETS`, names `SUP_NAME` m / f, weapons `SUP_WORD`) appended
  to its looks list, UR, never sold for gold; owned while the save has that set's Outfit, Hair or Weapon piece
  (`supLookOwned`, `saberOwns`); Fashion shows them with a "Supreme Set" button. Elite Sale / Supreme Set screens show the
  class's set look instead of Reina (`supPainted`, `supLookPath`, `supHeadPath` (the look's face, `.pface`), `supWeaponPath`,
  `supSetName` in gear-ui.js); Wear set puts the look on (`S.hero.look`). Art (image model, 35 looks from each class's free
  look + 3 fight frames + a rider each): `art-source/fitting-control/<art>/{looks,fight,ride}/sup<set>.*`; build-male.py keeps
  them at FULL size and pairs their fight sheets from file number 100 (`<art>-fights-100..103`), build-male-ride.py puts
  their riders in `<art>-riders-100`. Session runners `/tmp/claude-0/sup/{looks,frames}.py`.
- Chat asset store (2026-11-30): the artifact declares `assets` too (`{sample, db, user, assets}`); its store holds 1 GiB /
  5,000 files outside the version's 256 MiB. build-chat-preview.py `STORE` = the Supreme look / face / fight-100+ /
  rider-100+ files: they are NOT copied into the version; `pack-store.js` maps their paths to `/_blob/<id>` urls from
  `<scratchpad>/chat-assets.json` ({path: {sha, url}}). New or changed files are listed in `chat/assets-todo.json`: upload
  them (Artifact publish, `url`, `asset: true`, `file_paths` up to 25), record path -> sha256 + url, rebuild, publish.
  More old art can move there to free version room (widen `STORE`).
  Full-size painted heroes (2026-11-30, user rule "do not shrink"): build-male.py now writes every look and fight sheet at
  FULL size (fight pairs 3072 x 3072). The chat build sends those (`UPGRADE`) to the store and keeps 0.75 copies in the
  version (from the untracked `scripts/.build-cache/lowres/`, else resized); pack-store.js swaps WOW_PACK to the store
  urls only after a probe image from the store has loaded (`WOW_STORE_OK`), so a broken store falls back to the copies.
- No welcome toasts (2026-12-10, user): entering the game, creating a hero and resuming after a reload show no "Welcome ..." note.
  Also none on moving to a World Map place or joining a guild (2026-12-12, user crossed out "Welcome to Sky Garden!"; `placeGo`, `guildJoinPick`).
- Classes (`Heroes.classes`): Archer (Reina's look, bow fights) and Saber (user 2026-11-29: "the more muscular the more
  interesting", "a sword for the muscular one"): male hero, default name Arden (`menNames`; the dice picks men's names).
- Saber, first slice: base body = the middle candidate "2+" (user: "the middle one is fine"; `art-source/fitting-control/male/base.webp`; all
  candidates in `male/candidates/`), one outfit `dress-ranger`, hair `hair-1`, greatsword `sword-1`, all painted on that
  base by the image model; `scripts/build-male.py` splits them into layers (`male-body`, `male-dress-<id>` + `-erase`,
  `male-hair-<n>`, `male-sword-<n>`) for his future wardrobe, and builds the shown look `male-look-ranger` from
  `male/look-ranger.webp` (an image-model edit of the composed look so his right fist really grips the sword) and the
  face `male-face`. `heroSaber()` makes `reinaWorldLookPath` / `reinaFaceUrl` return them and turns off `heroLiveLayers`
  (home, character, select screens). NOT built yet: his wardrobe in Fashion, mounted pose, more outfits / hairs /
  swords. Chat preview packs `male-*` into its own pack-male.js.
- Saber fights (2026-11-29, user: "start one by one"): three image-model frames of the dressed look facing right
  (`male/fight/ranger-{ready,windup,slash}.webp`) -> sheet `male-fight-ranger` (rows of 1536 x 1024) by build-male.py,
  which prints the feet anchors (`SABER_FIGHT` in heroes.js). `drawReina` hands over to `saberDraw` for the Saber
  (dungeons, EXP dungeon, Cloud War fight, spars): each blow (`heroShotAt`) plays wind-up (`SABER_WIND`) then the slash
  with a light arc (`SABER_SLASH`), the ready stance between blows (`SABER_HOLD`), the painted standing look outside a
  fight; facing from the crawl's enemy. His blows fly as a crescent of sword light (`drawSwordWave`, swapped in by
  `drawGoldenArrow`); `reinaBowPoint` returns the blade point. Labels: the battle HUD uses `S.name`, the burst skill is
  "Blade" (crawl) / "Sky Cleave" (Cloud War), the auto-battle note says "his own".
- Art: `art-source/start/{title,select}.webp` (image model, Reina from `leaflight/master.png`) -> `title-bg`, `title-select`;
  `title-archer` = the Leaflight painting trimmed, by `scripts/build-start-art.py`; chat preview packs `title-*` (minis).
- Saber wardrobe (2026-11-29, user: "the same number of outfits for the male hero", "one at a time"): `SABER_LOOKS` in
  heroes.js = six full looks (outfit + hairstyle + sword painted together): Teal Wayfarer (free), Silver Knight, Jade
  Guardian (1,200 gold), Storm Lord, Frost Warden, Ember Warlord (2,400). Sources `male/looks/<id>.webp` and battle frames
  `male/fight/<id>-{ready,windup,slash}.webp` -> `male-look-<id>`, `male-face-<id>`, `male-fight-<id>`; build-male.py
  writes every look's anchors into `SABER_FIGHT`. `saberLook()` drives the world look, the face, `saberDraw` and the
  hero list (roster slot `look`). Fashion opens `saberFashion()` for him (light room, big figure, Buy / Wear, six cards).
  Optional `S.hero.look`, `S.hero.owned[]` (validated). Second batch (same day, "go on"): ten more looks = 16 (autumn, dune,
  tide, thorn, petal SR 1,200; raven, amethyst, star, sun, dragon SSR 2,400), painted by editing the composed sword look
  (session helpers `/tmp/claude-0/male/runw2.py` looks, `runwf2.py` fight frames + riding); the Fashion grid is 4 columns
  and scrolls. Dungeon HUD shows his face (`saberHudFace`), not Reina's elf icon.
- Saber riding (2026-11-29): every mount without art per mount x look. `male/ride/empty-<mount>.webp` = each mount painting
  with the rider erased (image model; empty saddle), `male/ride/<look>.webp` = the Saber in that look riding the EMPTY
  Silver Tabby. `scripts/build-male-ride.py` writes `male-mount-<mount>` (empty creature) and `male-ride-<look>` (pixels that
  differ from the empty tabby, by colour or by alpha over empty background; the tabby's head box is excluded because the
  model redraws it). `mountedLookPath` returns `#saberride-<look>~<mount>` for him; `saberRideLoad` (called from the
  app.js image load handler) draws mount + rider. Fashion has Outfits / Mounts tabs for him (`saberTab`, `saberRide`).
  If a new riding painting leaks fur or saddle, repaint it (pick the try whose cat differs least from the empty tabby).
  Chat preview packs `male-mount-` / `male-ride-` into pack-maleride.js, `male-fight-[a-k]*` / the rest into pack-malefight1 / 2
  (16 MB a file). The preview is at 510 of 511 files: more male looks fit into these packs, not new files.
- Caster (2026-11-29, user: "yes, the mage"): an original elf sorceress (not Reina), eight painted looks `CASTER_LOOKS`
  (Twilight Sorceress free; Frost Enchantress, Bloom Druid, Tide Priestess 1,200; Ember Witch, Sun Oracle, Storm Caller,
  Astral Archmage 2,400; each has a staff name and a spell colour `col`). Sources `art-source/fitting-control/mage/{looks,
  fight,ride}` (looks = edits of the base sorceress keeping face and pose; fight frames ready / windup / cast; riders on the
  empty tabby). Built with `build-male.py --hero mage` (writes `CASTER_FIGHT`; faces from a fixed box because the staff
  rises above her head) and `build-male-ride.py --hero mage` (riders `mage-ride-<look>`, the empty mounts are shared).
  The code is shared with the Saber: `HERO_ART` {art prefix, looks, fight meta, wind / strike times, bolt}, `heroPainted()`,
  `heroArt(kind,id)`, `heroLooks()`; `heroSaber()` now means "any painted hero". Her blows are spell orbs in the look's
  colour (`drawMagicOrb`) with a burst at the crystal; labels via `heroWord` (Starfall / Starfall Nova / her own). Riding
  key `#heroride-<art>-ride-<look>~<mount>`. Chat preview: mage fights in pack-magefight, riders in pack-maleride, looks and
  faces in pack-hairs; the preview is now at 511 of 511 files: merge packs before adding any new file.
- Assassin (2026-11-29, user: "Assassin"; a male class to balance two female and one male class): a lean elf with
  twin daggers, eight painted looks `ROGUE_LOOKS` (Night Shade free; Venom Viper, Frostbite, Dune Stalker 1,200; Crimson
  Fang, Thunder Step, Moon Dancer, Phantom Veil 2,400; each with a colour `col`). Art prefix `rogue`, sources
  `art-source/fitting-control/rogue/{looks,fight,ride}` (fight frames ready / windup / strike), built with
  `build-male.py --hero rogue` (writes `ROGUE_FIGHT`) and `build-male-ride.py --hero rogue`. Fast strikes (`ROGUE_WIND`,
  `ROGUE_STRIKE`) with two crossing arcs, throws spinning blades (`drawDaggerBolt`); labels Shadowstrike / Phantom Rush.
  Chat preview: gear, bows and erase layers now share pack-gear (frees two files); rogue fights in pack-roguefight,
  riders in pack-maleride, looks and faces in pack-hairs (510 of 511 files). The class picker's diamonds are smaller
  so four fit above the class card. Bigger blades (user: "the knives are very small"): all 40 Assassin pictures were
  edited to forearm-length curved blades; the riding head box now cuts only where the cat is, so a long blade over the sky stays.
- Summoner (2026-11-29, user: "one more class, the skills are the same for all anyway"; chose Summoner): an elf girl with a
  spellbook, eight painted looks `SUMMON_LOOKS` (Grove Caller free; Moonfeather, Tidesong, Frostfang Caller 1,200; Ember
  Phoenix, Jade Dragon, Blossom Fawn, Starlight Cat 2,400), each with its own spirit companion and colour. Art prefix `summ`,
  sources `art-source/fitting-control/summ/{looks,fight,ride}` (ready / windup / cast), `build-male.py --hero summ`
  (`SUMMON_FIGHT`, fixed `FACE_BOX`) and `build-male-ride.py --hero summ`. Blows are spirit beasts (`drawSpiritBolt`, bolt
  'spirit'); labels Spirit Call / Spirit Stampede. Chat preview: summ fights in pack-summfight, riders in pack-maleride,
  looks / faces in pack-hairs (511 of 511 files). To make room, every painted-hero LOOK (`<art>-look-<id>`) is now stored at
  0.75 too (build-male.py). The class picker's diamonds are smaller again so five fit. The chat build also skips the
  unused male layers (male-body / dress / hair / sword, UNUSED): 267,860,022 of 268,435,456 bytes, 511 of 511 files.
  NO ROOM LEFT: before any new art, shrink or drop old art (e.g. fight sheets to 0.66, or pack them as images).
- Paladin (2026-11-29, user: "yes, do the paladin"; sixth class, a man so three and three): an elf in heavy plate with a
  holy warhammer and a shield, eight painted looks `PALADIN_LOOKS` (Dawn Paladin free; Azure Vanguard, Oakheart Warden,
  Frost Bulwark 1,200; Lionheart, Eclipse Knight, Thunder Templar, Celestial Aegis 2,400). Art prefix `pal`, sources
  `art-source/fitting-control/pal/` (fight ready / windup / smash), `build-male.py --hero pal`, `build-male-ride.py --hero pal`.
  Golden ground rings on the smash, shockwave blows (`drawHammerWave`, bolt 'hammer'); labels Sunsmite / Dawnbreaker.
  The class picker shows the six diamonds in two columns.
- Repack for room (same day; user: "do not shrink anything"): fight sheets are no longer base64 packs but real files,
  TWO looks per file (`<art>-fights-<n>`, 2304 x 2304; `<CONST>_AT` = look -> [file, column], written by build-male.py;
  `saberDraw` reads the column). Riders and empty mounts are atlases of 4 x 2 cells of 1024 x 936 (`<art>-riders-<n>`,
  `male-mounts-<n>`; `RIDE_AT.<art>` / `RIDE_AT.mounts` = id -> [file, cell], keys quoted; per-item pictures live in the
  untracked build cache `scripts/.build-cache/ride/`, which build-male-ride.py reuses). The chat build serves the scripts
  as four bundles (`BUNDLES`, each led by a non-strict script) + fish-catalog.js + effects.js. Result: 509 of 511 files,
  265,311,341 of 268,435,456 bytes (about 3 MB spare), biggest pack 14.9 MB. Nothing was shrunk further; the 0.75 size
  of painted-hero looks / fight sheets from earlier stays (restoring 1.0 would need ~45 MB more than the artifact allows).
- Artifact TOTAL size limit (2026-11-29): one version may hold at most 256 MiB (268,435,456 bytes; publish fails with
  "manifest total size exceeds"). After the Assassin the preview was 270.6 MB, so every painted-hero fight sheet is stored
  at 0.75 (1152 x 2304; `build-male.py`, meta still in 1536 x 1024 units, `saberDraw` scales by the sheet width): now
  256.8 MB. Check the builder's total before each publish; the next big art needs room (shrink or drop old unused art).
- Fixed on the way: `MatDun.stars` reset the day when read (it called `state` without `now`), so a raid on a past
  date lost its attempts; stars are now read without a day reset.

## Gear Tier-up (2026-12-01, built by a helper agent)
Gear Crafting has a "Tier-up" button at the top of its quality list (`tierUpTab`; `cityCraft` hands over to `tierUpView` while
`tierUpShown()`, only on the visit it was opened in, via `tierUpAt` = `screenChangedAt`). An Orange (2★) or finer piece (not
1-Star Orange) moves to the next tier IN PLACE: same uid, slot, quality, enhancement, gems, stars; the new tier must be open for
her level (`unlockedTier`). Cost for a T<n> piece: n Ascension Shards + 25n enhancement crystals + 1,500n gold (`tierUpRules`);
always succeeds. Rules in gear-data.js next to `craftGear`: `tierUpCost`, `tierUpList`, `tierUpWhy`, `tierUpGear`. UI in
`src/tierup.js` (below `TIERUP_UI`; CSS "Gear Tier-up", `.tu-*`): strip of her pieces (worn first), light card now -> next,
Gear Power, changed stats, cost tiles (red when short), reason when blocked, gold Tier-up, then `resultShow` "Tier Up!". Bag
item `ascendShard` (Ascension Shard, icon `forge-ascendShard`; its bag card opens Tier-up via `tierUpGo()`): 1 per guardian
(`bossBag`) + 25% (`bossRare`), Contest Shop 45 medals (5 a week), Honor Shop 1,200 honor (3 a day). No new save fields.
No Tier-up tab in Gear Crafting (2026-12-10, user crossed out the button and its empty page: "not needed at all"); Tier-up opens only from item cards (`tierUpGo`).
The old v301 "Craft next tier" (equipment dialog) and "Raise tier" (old `forge` page) are gone (2026-12-02, user): both show a
Tier-up card that opens `tierUpGo(uid)`; `perform(...,'craft')` refuses. `gear-data.js` defines `bagTake`
twice (the second, returning nothing, wins). Placeholders.

## Wing Ascension (2026-12-02, built by a helper agent)
Owned fashion wings (`fashion-wing-N` in `S.reinaFashion.wingSkins` / `wingSkin`) level up 0-50 and light stars 0-5. `src/wingup.js`
(rules `WingUp`, UI below `WINGUP_UI`, CSS "Wing Ascension" at the end of `stage.css`; in the chat build's bundle-events.js).
- Level lv -> lv+1: 2 + floor(lv / 5) Wing Plumes + 1,000 + 500 x lv gold (`lvCost`); star n needs Lv. 10 / 20 / 30 / 40 / 50
  (`starLv`) and 3 / 6 / 10 / 15 / 22 Starlight Quills + 20k ... 160k gold (`starCost`). A level adds ATK 10 / HP 120 x rarity
  (`rarMul` SR 1, SSR 1.5 = wings 11-20, UR 2.2 = wings 21+ exclusives / gacha); each star +12% of that wing's stats (`starPct`).
  ALL owned wings count, worn or not (`WingUp.bonus` in `stats()`). Optional save `S.wingup {lv:{id:n}, st:{id:n}}`
  (`WingUp.valid(v,s)`: owned ids, ranges, a star needs its level).
- UI: Fashion -> Wings, an owned wing's panel has a light "Ascend · Lv.N ★M" button (`wingUpButton`, red dot `WingUp.can`;
  `fashionShowcase` takes `alt2`) opening the light pop-up `wingUpPop(id)` (stats now -> next, Level up / ×10, Star-up, total of
  all wings, Get Wing Plumes). `wingUpOpen(id)` (Power Up row "Wing Ascension" with `WingUp.due`, bag item cards "Ascend").
- Bag items `wingPlume` (Wing Plume), `wingQuill` (Starlight Quill), flag `wing:true`, icons `forge-<id>` (image model).
- Seventh Material Dungeon Skyplume Spire (`MatDun.list` id `wing`, `short` Skyplume, opens Lv. 50 / 75 / 105 / 140): Wing Plumes +
  a Starlight Quill chance per run x multiplier (`extra` [item, odds per difficulty] 20 / 30 / 45 / 60%, `MatDun.rng`); Must-Do
  card and Auto Sweep row come from the list. `build-forge-art.py [ids]` rebuilds only the given icons. Placeholders.

## Wings room (2026-12-06)
User photos of the reference's Wings page (Upgrade: one wings level with Wings Essence, three feathers with usage limits,
five skills, Privilege Bonus 7%; Morphing UR / MR with Ascend by copies) and: "these wings are given in dungeons". Own names,
art and numbers (~1/40 like the companions). `src/wingroom.js` (rules `WingRoom`, UI below `WINGROOM_UI`, CSS "Wings room"
`.wg-*`), screen `wingRoom`; opened from the home Power Up row "Wings" (red dot `WingRoom.due`), the Skin room's Wings page,
Fashion -> Wings ("Wings room" button beside Ascend) and the item cards (`wroom` flag). Wing Ascension (wingup.js) stays.
- Upgrade: ONE level 0-1000 for all wings; Wing Plume = the essence (+10 Blessing Points, `need(lv)` 40 + 2 lv); a level adds
  HP 75, DEF 2, Dodge / Crit RES .01%. Feathers (bag items, lasting, limit by level): Skyhawk HP +60 (4 a level), Lilac Finch
  Dodge +.03% (4 a level), Sunphoenix HP +120 Dodge +.06% Wings Stats +.2% (1 a level). Skills Gale Ward / Featherblade /
  Phoenix Rise / Sky Guardian / Astral Vortex open at Lv. 10 / 50 / 150 / 300 / 600, +1 level every 50 (max 10). The
  Companion Privilege adds 7% Wings Stats.
- Morphing UR = dungeon wings Duskmoth (`fashion-wing-37`) and Polar Plume (`fashion-wing-38`) (image model, wing-28 as layout
  reference); copies `wsDuskmoth` / `wsPolar` drop from guardians (`bossRare` 1.2% / .6%) and Skyplume Spire
  (`WingRoom.spire` via `MatDun.pay`, which also pays the feathers); the first copy activates (wings join Fashion), Ascend =
  `ascNeed` 1,1,2,2,3,4,6,8,12,18 copies a star, each star ATK / ARP / DEF / HP Bonus again. Transform = wear. MR tab = the
  Star Rites wings (look only). Fashion labels them "Dungeons only".
- Optional save `S.wingroom {lv, pts, f{feather: used}, ms{wingId: stars}}` (`WingRoom.valid(v,s)`).
- MR tab = the Star Rites wings (2026-12-06, user photos of the reference's Morphing MR: "and these are in the gacha"):
  every rite grand wing, Moonwell's four set wings (now MR, each its own line like the reference's Time Traveler: ATK / ARP /
  DEF / HP Bonus / Crit RES, `Rites.wingsBy.moon[].stats`, `wingStatsOf`), owned old Dragon Hoard wings and the golden ultra
  (SP); `wgMRList` / `wgMR`: "N-star <name>", stars of `Rites.wingTiers` / `ultraTiers`, stats now ▲ next copy, Star Rites
  button, Transform when owned. Stars come only from copies won in the rite.
- Art: `art-source/wingroom/{feathers,skills}.webp`, `art-source/wings/wing-37|38.webp` -> `forge-feather*`, `forge-ws*`,
  `wingroom-skills` (5 x 1 of 256), `fashion-wing-37|38` by `scripts/build-wingroom-art.py`; chat preview: asset store.

## Soulforge room (2026-12-06)
User photos of the reference's Soulforge page (a floating relic: Upgrade with Soulforge Essence, three Lost Souls, five skills;
Morphing SSR / UR / MR, "10-star Pandora's Key" HP 24,000 at 1 star +4,800 a star): "exactly like the wings". `src/soulforge.js`
(rules `SoulRoom`, UI below `SOULFORGE_UI`, reuses the Wings room look `.wg-*` + CSS "Soulforge room"), screen `soulRoom`; opened
from the home Power Up row "Soulforge", the Skin room's Soulforge page, bag item cards (`sroom`) and a Wings | Soulforge switch at
the bottom of both rooms (`sfSwitch`). Own names, art and numbers. Placeholders.
- Upgrade: one level 0-1000, Soulforge Essence (`sfEssence`) +10 points, `need(lv)` 40 + 2 lv; a level ATK 3, ARP 1.5, Accuracy /
  Dodge .01%. Souls: Valiant Knight (ATK +3, 4 a level), Shade Stalker (Accuracy +.03%, 4 a level), Sacred Blade (ATK +6, Acc +.06%,
  Soulforge Stats +.2%, 1 a level). Skills Piercing Soul / Shadow Edge / Frostshot / Soul Vortex / Inferno Brand at Lv. 10 / 50 /
  150 / 300 / 600 (+1 every 50). Companion Privilege +7%.
- Morphing (reference rule): the first copy gives the full stats, every further star +20% of them (`starStep`); `ascNeed` SSR 1,1,2,2,
  3,4,6,8,10,10, UR / MR 1,1,1,2,2,2,3,3,4,4. Dawnwing Arrow = free basic look; SSR Duskwing Key, Verdant Psalm (copies `sfKey`,
  `sfTome`: guardians 1.2% / .6%, Soulforge Hall); UR / MR: Star Rites only (see below).
  Transform = the relic shown (`S.sforge.look`); it is shown only in the room so far.
- Gacha relics, second look (2026-12-06, user photos of the reference's UR Dragon Blade's Sword and MR Demonic Ritual, "these are in
  the gacha"): 3 UR (Moonlit Scepter, Phoenix Lantern, Dragonfang Twinblade: HP / ARP / DEF / ATK Bonus, Dragon Blade = HP 1,200,
  ARP / DEF 20, ATK 2.5%) and 6 MR (Starlit Rune Wheel, Mistveil Harp, Magma Talon, Valkyrie Helm, Celestial Scales, Celestial
  Orrery: HP / ARP / DEF / DMG Bonus, Rune Wheel = HP 2,400, ARP / DEF 40, DMG 2.25%). MR stars as the reference: HP +20%, ARP / DEF
  +27.5%, DMG Bonus +13.3% of the activation (`stepBy`). Roman numerals run across the tabs (SSR I-II, UR III-V, MR VI-XI). Star
  Rites band `relic` (`relicBy` [item, weight], UR x3 weight of MR; Moonwell .4% UR + Valkyrie Helm, Starfall .5% UR + Orrery /
  Rune Wheel / Scales, Dragon Hoard .1% Magma Talon, Celestial Bloom .1% Mistveil Harp; Rates row "Soulforge"); not in treasureBy.
- MR ladder by number (2026-12-06, user photos of the reference's MR IX Holy Vessel / XI Overall Balance / XII Styx Scythe): MR
  stats rise with their numeral (VI Rune Wheel HP 2,400 ... XII 5,400) and higher ones add lines: Harp HP Bonus, Talon / Helm /
  Orrery ATK Bonus, Scales Element DEF Bonus, XII Gloomreaper Scythe (`sfScythe`, Moonwell Rite, value 5,000) ARP Bonus + Element
  ATK Bonus. New stat keys `elementalAttackPercent` / `elementalDefensePercent` multiply ELEM. ATK / DEF in `stats()`. Every MR
  line +13.3% a star (`stepBy.MR`). The reference's "R16 Activatable" rank gate is not built.
- Soulforge Hall (Material dungeon `soul`) now pays Soulforge Essence (was Evolution Ore) + souls + SSR copies (`dungeonPay`).
- Optional save `S.sforge {lv, pts, f{}, ms{}, look}` (`SoulRoom.valid`).
- Art (image model): `art-source/soulforge/{dawn,key,tome,scepter,lantern,orrery,items,skills}.webp` -> `soulforge-<id>` (full size,
  q95), `soulforge-skills` (5 x 1 of 256; the discs nearly touch, `discs()` cuts circles), `forge-sf*` / `forge-soul*` by
  `scripts/build-soulforge-art.py`; chat preview: `STORE`.

## Hallowed Bow room (2026-12-06)
User photos of the reference's Holy Weapon page (no text; Lv.197 bow, Holy Weapon Essence, Mithril / Holy Spirit / Phantom Crystal
Emblems, five skills, Morphing SSR Exorcism / Miracle, UR Lava Crystal). `src/holyweapon.js` (rules `HolyRoom`, UI below
`HOLYWEAPON_UI`, generated from the Soulforge room: same `.wg-*` / `.sf-*` look, prefix `hw`), screen `holyRoom`; Power Up row
"Hallowed Bow", bag cards (`hroom`), the room switch (`sfSwitch` is now Wings | Soulforge | Hallowed Bow; `roomFromOf` hands the
way back between the three rooms). Own names, art and numbers; the reference's Crit / RSL ratings are our Crit Rate / Crit RES %.
- Upgrade: one level 0-1000, Hallowed Essence (`hwEssence`) +10 points, `need(lv)` 40 + 2 lv; a level ATK 3, ARP 1, Accuracy / Crit
  Rate .01%. Emblems Silverleaf (Crit +.02%, 2 a level), Seraph (Crit / Crit RES +.04%, Hallowed Stats +.2%, 1 a level), Moonveil
  (Crit RES +.02%, 2 a level). Skills Hunter's Volley / Thornbind / Moonfrost Arrow / Seraph's Rain / Judgement Star at Lv. 10 / 50 /
  150 / 290 / 500. Companion Privilege +7%.
- Morphing (reference rule): every star adds the flat stats once more (`starStep` 1), DMG Bonus +20% (SSR) / +15% (UR) of the first
  star (`stepBy`); UR second star needs 2 copies. SSR Verdant Absolution, Frostlily Grace (guardians 1.2% / .6%, Hallowed Grove);
  UR Magmaspire (DMG Bonus, Moonwell), Voidchain (ATK Bonus 3.33%, strongest, Starfall Vault), Cinderbark (ATK Bonus 1.33%,
  Dragon Hoard; user photos of the reference's Eternal / Destruction, 2026-12-06) in the Star Rites `relic` band (Rates row
  "Soulforge & Bows"). Grovewarden Bow = free basic look.
- Eleventh Material Dungeon Hallowed Grove (`holy`, Lv. 70 / 95 / 125 / 160): essence + emblems + Seraph chance + SSR copies.
- Optional save `S.holyw {lv, pts, f{}, ms{}, look}` (`HolyRoom.valid`). New stat label `crit` in the room (`WG_STAT`, `wgPct`).
- Art (image model): `art-source/holyweapon/` -> `holyweapon-<id>`, `holyweapon-skills`, `forge-hw*` by
  `scripts/build-holyweapon-art.py`; chat preview: `STORE`. Not built: the reference's Pet Aura / Radiance tabs, Hide.

## Aegis room (2026-12-06)
User photos of the reference's Shield page (no text: "T91 1-star Antique Shield", Shield HP bar, Yang / Taiji / Yin Holy Elixirs
with limits 1,600, a step ATK 107 / HP 4,350 / ARP 97 / DEF 97 / Shield HP 350, Shield Essence +10, progress 700/920, Skill button,
"Ranking Rush" badge). `src/aegis.js` (rules `AegisRoom`, UI below `AEGIS_UI`, built from the Hallowed Bow room, prefix `ag`), screen
`aegisRoom`; Power Up row "Aegis", bag cards (`aroom`), the Skin room's Shield page (Go = Aegis room), room switch (`sfSwitch` now
Wings | Soulforge | Hallowed Bow | Aegis). Shield HP is the real dungeon barrier. Own names, art and numbers (flat ~1/40).
- Upgrade: steps 0-1000, ten steps a tier ("T13 4-star"), Aegis Essence +10 points, `need(lv)` 101 + 9 x tier (T91: 920 as in the
  photo); a step ATK 2.7, HP 110, ARP 2.4, DEF 2.4, Shield HP 9. Elixirs (18 x tier each): Sunward Shield HP +50, Moonward DEF +1.2,
  Twilight both + Shield HP Bonus .1% (`shieldPct`, only on the room's Shield HP). Five skills (Skill button, `agSkills`) at T2 / T6 /
  T16 / T30 / T51. Companion Privilege +7%. Shield HP bar = her total `stats().shieldHealth`.
- Ranking Rush: Aegis Essence used in the UTC week (Monday) vs 20 seeded AI keepers (`rushField`, they grow through the week); badge
  "Current Ranking N · No.N-1: use X more", card `agRush` (list, rewards); `roll` mails the place once when the week turns
  ("Aegis Warden", No.1 / 2-3 / 4-10 / 11-21: Twilight Elixirs + essence), run by `aegisRushState()` on entering the room.
- Morphing (no reference photos yet, placeholder looks): SSR Glacier Ward, Rosethorn Bulwark (guardians, Aegis Bastion), UR Sunlion
  Aegis (Starfall Vault), Abyssal Carapace (Celestial Bloom) in the Star Rites `relic` band; flat stats again each star, DMG Reduction
  +20% / +15%. Hornwood Aegis = free basic look.
- Twelfth Material Dungeon Aegis Bastion (`aegis`, Lv. 75 / 100 / 130 / 165): essence + Sunward / Moonward + Twilight chance + SSR copies.
- Optional save `S.aegis {lv, pts, f{}, ms{}, look, rk{w,n}, rw}` (`AegisRoom.valid`).
- Second look (2026-12-06, 11 user photos of the reference's Shield Morphing and Shield Skills; "I don't know where shields drop,
  but they take part in the daily rush"): Morphing tabs SSR / UR / MR; every star adds ALL stats once more (10-star Lionheart =
  10 x), up to 20 stars (11-20 drawn as moons ☾). Stats per look (reference / 40): ATK, HP, ARP, DEF, Shield HP + HP Conversion
  `shieldConv` (that % of her HP joins Shield HP) + Shield HP Bonus `shieldHealthPercent` (multiplies all Shield HP), both in
  `stats()` (gear-data.js). UR Sunlion (Lionheart kind) / Abyssal Carapace (Ghost) / Wildhorn Totem (Tribe, new); MR Arcforged
  Bastion (Blackwall), Seraphwing Aegis, Dragonflame Rampart (new, Star Rites only: Starfall / Moonwell / Dragon Hoard). Ranking
  Rush is DAILY (`rd {d,n}`, `rdp`; old `rk` / `rw` still validate): No.1 also gets one copy of the day's UR shield (`rushUR` in
  turn). Skill button = Shield Skills pop-up (`agSkills`): 12 skills Basic 2 / Intermediate 3 / Advanced 5 / Supreme 2, Lv. 0-10,
  1 + floor(lv/3) Barrier Tomes of the rank (`agTome1..4`; Starfall Vault / Celestial Bloom, Rush gives Basic), optional
  `S.aegis.bk`. Art (image model) `art-source/aegis/{wildhorn,arcforge,seraph,dragon,bskills1,bskills2,tomes}.webp` -> `aegis-*`,
  `aegis-bskills` (12 x 1 of 256), `forge-ag*`. The five tier skills keep their row in Upgrade.
- Art (image model): `art-source/aegis/` -> `aegis-<id>`, `aegis-skills`, `forge-ag*` by `scripts/build-aegis-art.py`; chat preview:
  `STORE`. Not built: the reference's "Ranking Prompt Only" tick, timed Shield HP restoration.
- Third look (2026-12-07, 13 photos of upgrading T91 9-star -> T95 2-star, "see how much power one level gives and how much
  material"): stars 1-10 inside a tier (T91 9-star = level 909), `need(lv)` = 19 + lv (928 / 939 / 960 like the photos, ~93
  essences a level there; old saves keep points under the old cost `needOld` and spend them in `state`); a level ATK 2.7, HP 110,
  ARP / DEF 2.45, Shield HP 8.75. Breakthrough after the 10-star of every 4th tier (`gate`, "Go to Breakthrough", window
  `agBreakPop`): tier / 4 Barrier Breakthrough Stones (`agBreak`, T92: 23; Aegis Bastion chance, Ranking Rush), each HP 120, DEF /
  ELEM. DEF 1.5, Shield HP 140; optional `S.aegis.bt`, old saves count gates already passed (`breaks`). After a level or a
  breakthrough the stage floats the stats gained and "+N" power (`agGain`). Aegis Bastion essence 20 / 35 / 55 / 80 a run,
  Rush essence 600 ... 100 (mail items may now hold up to 9,999).

- Fourth look (2026-12-07, 8 photos T95 8-star -> T98 1-star): a level gives `perLv` + `perLvStep` x level (`lvSum`; ATK .42 +
  .0025 L, HP 18.65 + .1 L, ARP / DEF .17 + .0025 L, Shield HP 8.75 flat = reference / 40; the sums hit its Lv.948 totals ATK
  60,904, HP 2.50M, ARP 51,429, Shield HP 331,800). The "▲" row at the gate leaves the breakthrough out (`agNextLv`). After a
  level a "POWER <total>" banner shows under the "+N" (`.ag-power`). The stone tile in the Breakthrough window opens a card with
  an amount stepper (shortage first) and a Moon Pearl price `breakPearls` 3,000 each (reference 24 = 72,000 blue), `buyBreak`,
  `agStoneCard`, Back returns to the window.

## Spirit Dragon room (2026-12-07)
User sent 15 photos of the reference's Spectral Dragon page: "the last dragon can be obtained in the gacha". `src/dragon.js`
(rules `DragonRoom`, UI below `DRAGON_UI`, built from the Hallowed Bow room, prefix `sd`, CSS "Spirit Dragon room" `.sd-*`; `.dr-`
belongs to Dragon Resonance). Screen `dragonRoom`; Power Up row "Spirit Dragon", bag cards (`droom`), room switch (`sfSwitch` now
Wings | Soulforge | Hallowed Bow | Aegis | Dragon). Own names, art and numbers. Placeholders.
- Upgrade: steps 0-1000, ten steps a tier ("T3 4-star", `tier` / `star`); Dragon Ascension Stone (`sdStone`) +300 Blessing Points,
  `need(lv)` 900 + 100 x tier; a step ATK 5, HP 100, ARP 2, DEF 2, ELEM. DEF 1. Crystals Virid (ARP +3) / Tidal (DEF +3), 20 a tier
  each; Lotus (ARP / DEF +6, Dragon Bonus +2%), 1 per five tiers. Dragon Bonus % (`pct`) = 0.5 a tier above T1 + Lotus + 10 per UR
  star + Companion Privilege 7; it multiplies the level and crystal stats. Skills: Dragonscale Ward (passive DMG Reduction, from T1
  4-star) and four more at T6 / T16 / T31 / T51. Hide is not built (the dragon shows only in the room).
- Morphing UR Amethyst Blaze (ATK / HP / ARP / DEF, Dragon Bonus +10% a star) and Dawnlight (ATK / HP / ELEM. ATK / ELEM. DEF,
  +10%): Dragon's Lair and guardians (`bossRare` .4% each). SP Jadecrown (ATK 2,400, HP 24,000, ARP / DEF 1,200, ATK / HP Bonus
  7.5%): Dragon Hoard's Dragon Scale Exchange, 30,000 scales, limit 1 a rite (`Rites.scaleShop`, appended; shown beside the pet).
  SP Nightfire (ATK / HP / ELEM / DMG Bonus / ATK Bonus): Star Rites Dragon Hoard `relic` band (`relicBy.ember`, band .15%). Every
  star adds the flat stats once more; SP percents +15% of the first star. The "Get it" link opens the exchange / the rite.
- 13th Material Dungeon Dragon's Lair (`dragon`, Lv. 80 / 105 / 135 / 170): stones + Virid / Tidal + Lotus chance + UR copies.
- `wgCP` counts flat ELEM. ATK / DEF (x3). Optional save `S.sdragon {lv, pts, f{}, ms{}, look}` (`DragonRoom.valid`).
- Art (image model): `art-source/dragon/` -> `sdragon-<id>`, `sdragon-skills`, `forge-sd*` by `scripts/build-sdragon-art.py`
  (`build-dragon-art.py` is the Dragon Hoard pearl / scale art); chat preview: `STORE`.

## Pet Aura room (2026-12-07)
User sent 12 photos of the reference's Pet Aura page (no text). `src/petaura.js` (rules `AuraRoom`, UI below `PETAURA_UI`, made from
the Spirit Dragon room, prefix `pa`, CSS "Pet Aura room" `.pa-*`), screen `auraRoom`; Power Up row "Pet Aura", bag cards (`aura`),
room switch (Wings | Soulforge | Hallowed Bow | Aegis | Pet Aura | Dragon). Own names, art and numbers (flat ~1/40). Placeholders.
- Upgrade: one level 0-1000, Aura Essence +10 points, `need(lv)` 19 + lv (1,004 at Lv.985 like the photo); a level ATK 6, HP 60,
  Accuracy / Crit Rate .01%. Ring Spirits: Ocean ARP +3 / Meteor DEF +3 (10 a level, max 9,999), Holy ARP / DEF +6 + Aura Bonus +2%
  (1 per ten levels, max 2,499). Aura Bonus % (Holy + SSR stars + Privilege 7) multiplies level and spirit stats. Five fiery skills
  at Lv. 10 / 50 / 150 / 300 / 500.
- Morphing: every star adds the whole activation again (photo: 6-star = 6 x). SSR Starglint / Rosebloom Ring (ATK 30, HP 300, ELEM
  ATK / DEF 15, Aura Bonus +5% a star; 3-star needs 2, 6-star 4): Aura Sanctum + guardians .6%. Six UR sigils, all alike (4 more photos:
  Future Overview / Neon Starry Night / Ring of Sol: ATK 480, HP 4,800, ELEM 240, ATK% / HP Bonus +3% a star; activate 1 copy,
  2nd star 1, 3rd star 2; user: "UR auras are usually in the gacha"): Star Rites `relic` band in every rite (odds raised a little). Dewglow Circle is the free basic aura.
- The shown aura lies under each of the three home pets (`petAuraHome()` in `home()`, slow 60 s turn), only once the room was
  opened; Hide (`S.paura.hide`) removes it. The stage shows the lead pet standing in the circle.
- 14th Material Dungeon Aura Sanctum (`aura`, Lv. 58 / 82 / 112 / 148): essence + Ocean / Meteor + Holy chance + SSR copies.
- Optional save `S.paura {lv, pts, f{}, ms{}, look, hide}` (`AuraRoom.valid`). Not built: "Ranking Prompt Only", the "Basic
  attributes grant 4000 Power" line of the Holy spirit.
- Art (image model): `art-source/petaura/` -> `petaura-<id>`, `petaura-skills`, `forge-pa*` by `scripts/build-petaura-art.py`;
  chat preview: `STORE`.

## Radiance room (2026-12-07)
User sent 9 photos of the reference's Radiance page (no text). `src/radiance.js` (rules `RadRoom`, UI below `RADIANCE_UI`, made from
the Pet Aura room, prefix `rx`, CSS "Radiance room" `.rx-*`), screen `radRoom`; Power Up row "Radiance", bag cards (`rad`), the Skin
room's Radiance page (Go = the room), room switch (Wings | Soulforge | Hallowed Bow | Aegis | Pet Aura | Radiance | Dragon). Own names,
art and numbers (flat ~1/40). Placeholders.
- Upgrade: one level 0-1000, Luminous Essence +10 points, `need(lv)` 19 + lv (1,088 at Lv.1069 like the photo); a level HP 140, DEF 3,
  Dodge / Crit RES .01% (reference RSL = Crit RES). Inscriptions: Fallen Star HP +60 / Waken Star DEF +3 (10 a level, max 9,999), Holy
  Star HP +120 DEF +6 + Radiance Bonus +2% (1 per ten levels, max 2,499). Radiance Bonus % (Holy + SSR stars + Privilege 7) multiplies
  level and inscription stats. Five skills at Lv. 10 / 50 / 150 / 300 / 500.
- Morphing: every star adds the whole activation again, EVERY star needs 1 copy (photo: 6-star Azure Radiance 0/1, Radiance Bonus 30%).
  SSR Lotus Heart / Azure Whirl (ATK 30, HP 300, ARP / DEF 15, Radiance Bonus +5% a star): Radiant Spire + guardians .6%. UR / MR
  (5 more photos: 11-star Flashing Star Brilliance with moons, Overlord's aura, MR Dragon Fate Brilliance, every star 0/1 copy): up to
  20 stars (11-20 drawn as moons), 1 copy a star for every rarity. UR Aurora Crown / Eclipse Corona ATK 120, HP 1,200, ARP / DEF 60,
  Sunforge Star / Moonveil Rune half that, all Radiance Bonus +10% a star; MR Seraph Halo ATK 1,200, HP 12,000, ARP / DEF 600, ATK% /
  HP Bonus +4.5% a star (the reference's gear-set line not built). UR / MR: Star Rites `relic` band only. Dawnhalo = the free basic.
- The shown radiance lies under the hero's feet on the home screen (`radianceHome()` in `home()`, not while riding, static), only once
  the room was opened; Hide (`S.radiance.hide`) removes it. The room's stage shows the hero standing on the disc.
- 15th Material Dungeon Radiant Spire (`rad`, Lv. 62 / 88 / 118 / 152): essence + Fallen / Waken + Holy chance + SSR copies.
- Optional save `S.radiance {lv, pts, f{}, ms{}, look, hide}` (`RadRoom.valid`). Not built: "Ranking Prompt Only", the Holy
  inscription's "Basic attributes grant 4000 Power".
- Art (image model): `art-source/radiance/` -> `radiance-<id>`, `radiance-skills`, `forge-rx*` by `scripts/build-radiance-art.py`;
  chat preview: `STORE`.

## Starform room (2026-12-08)
User sent 6 photos of the reference's "Diviniform" page (no text): the hero as a glowing blue constellation silhouette, power plate,
Current Level 170 with a Blessing bar 2032/5694, ATK / ELEM. ATK / HP / ELEM. DEF with the gain of the next level, three potions
(+100 / +600 / +3000 Blessing Points) with Improve / Auto Enhance, three crystals with a usage limit that rises with the level
("Reach 192 increases the limit"; HP +2400; the red one HP +4800, ELEM. DEF +240, Total Stats +2%), five skills (one open at 170),
bottom tabs Diviniform / Parasite / Divine Mask / Mind. Own name "Starform", names, art and numbers (flat ~1/4, an early system).
`src/starform.js` (rules `StarForm`, UI below `STARFORM_UI`, CSS "Starform room" `.fm-*` on the Radiance room's `wg-* / sf-*` look),
screen `starRoom`, Level road Lv. 150 (`Unlocks.list` id `starform`), Power Up row "Starform", bag item cards. Placeholders.
- ONE level 0-1000, `need(lv)` 24 + 33.4 lv (5,702 at Lv.170). Draughts (`frmDawn` 100 / `frmMoon` 600 / `frmStar` 3,000 points, `drink`)
  fill the bar; Improve = smallest draughts first until the level rises, Auto Enhance = all (`improve(s, all)`).
- Crystals `frmVein` Greenvein Shard (HP +600), `frmEmber` Emberglow Crystal (ELEM. DEF +30), `frmSun` Sunheart Crystal (HP +1,200,
  ELEM. DEF +60, Starform Bonus +2%): usage limit `cap(f, lv)` = k x (floor(lv / 24) + 1), k 25 / 25 / 12.5 (200 / 200 / 100 at Lv.170,
  next limit at Lv.192 like the photo). Starform Bonus % (Sunheart + Companion Privilege 7) multiplies level and crystal stats.
- Five FIXED passives (no levels, 2026-12-08 photos of the skill tooltips) open at Lv. 99 / 199 / 299 / 399 / 499: Starlit Mantle HP +12,500, Moonstream
  ELEM. DEF +750, Comet Veil base HP +1%, Lotus Bloom ELEM. DEF Bonus +0.4%, Crown of Dawn ATK Bonus +0.8% and ELEM. ATK Bonus +0.3% (reference flat / 4,
  percents kept). Tooltip: Passive, description, "Starform Lv.N to activate". The third crystal is Emberglow (ELEM. DEF +30, reference Royal Crystal +120).
- Material Dungeon Genesis Spire (`MatDun.list` id `starform`, Lv. 150 / 200 / 250 / 300): Dawn Draught + Moon Draught, crystals, Starfall chance.
- The stage shows the worn look (`reinaWorldLookPath()`) as a blue hologram by a CSS filter chain on the img (`.fm-hero`) on the night sky `starform-bg`.
- Optional save `S.starform {lv, pts, f{crystal: used}}` (`StarForm.valid`). Stats through `StarForm.bonus` in `stats()`.
- Art (image model, transparent): `art-source/starform/{items,skills,bg}.png` -> `forge-frm*` (bag icons), `starform-skills` (5 x 1 of 256),
  `starform-bg` (1024 x 1536 q93) by `scripts/build-starform-art.py`; chat preview: `starform-*` in `STORE`.
- Not built: the reference's Parasite and Divine Mask tabs (no photos yet), "Basic stats provide 4000 Power".

## Wonder Bloom room (2026-12-08; code id `lumenvine`)
User did not want the reference's "Parasite" tab, then (user: "nothing parasite-like, it must fit the Wings of Wonder style") the first vine / thorn look was
dropped: our system in the Lv. 800 + R14 slot is a MAGICAL FLOWER OF LIGHT beside the hero like a fairy pet. No vines, thorns or dark colours: petals, light,
fireflies, bright sky meadow. Mechanics unchanged from the first build. `src/lumenvine.js` (rules `Lumenvine`, UI below `LUMENVINE_UI`, CSS "Lumenvine room"
`.vn-*` on the Starform room's `wg-* / sf-* / fm-*` look; a small `forge-vnLight` bloom floats beside her, `.vn-fl`, static), screen `vineRoom`, `vineRoomOpen(from)`,
Power Up row "Wonder Bloom", bag item cards (`vin` flag), bottom bar Starform | Wonder Bloom | Starmask | Mind. Identifiers (`Lumenvine`, `lvine`, `vn*` ids, MatDun id
`lumenvine`) stay for save / code stability; only display names changed. Placeholders.
- ONE level 0-1000, `need(lv)` 30 + 36 lv, stage names (`stages`: Seedling / Sprout / Budding Bloom / Full Bloom / Everbloom at 0 / 100 / 250 / 500 / 800) in a chip. Nectars
  `vnDew` / `vnBloom` / `vnSun` = 100 / 600 / 3,000 Growth Points; a level ATK 5, ARP 2, DEF 2, HP 120. Blossoms (limit rises every 24 levels):
  Dawn Bud ARP +25 (`vnThorn`), Rose Bloom DEF +25 HP +400, Light Blossom ATK +60 Accuracy +.1% Bloom Bonus +2% (+ Companion Privilege 7%).
- Five FIXED passives at Lv. 120 / 240 / 360 / 480 / 600: Petal Whirl DEF, Dawn Bud ARP, Grove of Light HP Bonus, Blossom Dance ATK / ARP Bonus, Crown of Wonder DMG / HP Bonus.
- Material Dungeon Blossom Grove (`MatDun.list` id `lumenvine`, Lv. 800 / 850 / 900 / 950). Level road entry `lumenvine` "Wonder Bloom".
- Optional save `S.lvine {lv, pts, f{blossom: used}}` (`Lumenvine.valid`), stats through `Lumenvine.bonus` in `stats()`.
- Art (image model): `art-source/lumenvine/{items,skills,bg,bud}.png` -> `forge-vn*` (bag icons; `bud.png` = the Dawn Bud icon), `lumenvine-skills` (5 x 1 of 256),
  `lumenvine-bg` (1024 x 1536 q93, bright sky meadow with floating islands and giant lilies) by `scripts/build-lumenvine-art.py`; chat preview: `lumenvine-*` in `STORE`.

## Starmask room (2026-12-08)
User sent 9 photos of the reference's "Divine Mask" page (no text): a floating mask on the night sky ("T0 Cultivator Mask"), power plate, Basic
attributes / Cultivation Attributes / Cultivation round buttons, four grade tabs Heroic / Immort / Epoch / Supreme with four masks each (purple, orange,
red, pink), Lv.70 423/2442 bar, four stats with the gain of the next level, a Soul Stone tile (82) + Enhance; the side tabs switch to Tier-up, which shows
the ACTIVATION stats (Cultivator HP +42000 DEF +900 ELEM. ATK / DEF +1500; Wisdom ATK +2310 ARP +990 ELEM +1650; T2 = 3 x) and the mask item n/need (0/1 at
T0, 0/3 at T2). `src/starmask.js` (rules `Starmask`, UI below `STARMASK_UI`, CSS "Starmask room" `.sm-*` on the Starform room's look), screen `starmask`,
Level road Lv. 250 (`Unlocks.list` id `starmask`), Power Up row "Starmask", bag item cards, bottom bar Starform | Starmask | Mind. Own names, art and
numbers (flat ~1/4: an early system). Placeholders. The Cultivation page is built (below); its reward list was photographed first (Cultivation Attribute Bonus window: Lv30 / Lv60 / Lv100 Darkness-or-Light Spirituality rows: Basic DEF / ARP +32%, DEF / ARP Bonus +3.5%, Dodge / Accuracy +1.8%, RES / Crit +1.6%; Divinity Attributes: Dark God / Chaos / Order / Holy Divine Basic Attr +30.4%, HP Bonus / ATK% +3.5%).
- 16 masks `Starmask.all` (ids `mk<grade><1-4>`): grades Valiant / Sage / Eon / Sovereign (stat x 1 / 1.6 / 2.5 / 4: Immortal x1.6 is from the second photo set, Conquest HP +67,200 DEF +1,440 ELEM +2,400, Royal ATK +3,696 ARP +1,584, Thunder HP +80,640, Dominance ATK +4,368; Epoch x2.56 = 1.6 squared from the third photo set: Ancient Dragon HP +107,520 DEF +2,304 ELEM +3,850, Beast King ATK +5,913 ARP +2,534, Saint HP +129,024, Demon Slayer ATK +6,988, need at Lv.0 4,772; Supreme x4.096 = 1.6 cubed, fourth photo set: Stellaris HP +172,032 DEF +3,686 ELEM 6,150, Eternal ATK +9,461 ARP +4,054 ELEM 6,400, Genesis HP +206,438 ELEM 6,650, Deity ATK +11,182 ARP +4,791 ELEM 6,900: Supreme ELEM. rises +250 a mask, not x step, so `grades[3].elem`; need at Lv.0 Eternal 4,187 / Deity 4,737 = base 3,912 + 275 a mask, `istep` .0703) of four fox-spirit masks each; the four
  masks of a grade stand at x1 / 1.1 / 1.2 / 1.3 like the photos; masks 1 and 3 give HP / DEF / ELEM. ATK / ELEM. DEF, masks 2 and 4 ATK / ARP / ELEM. ATK / ELEM. DEF.
- A mask item activates a mask (T0, Lv.1); each further copy is a tier (T -> T+1 needs T + 1 copies, `tierMax` 10) and adds the activation stats once more.
  Level stats = act x (0.0049 for any level >= 1 + 0.00495 L + 0.0000507 L^2) (refit on the Heroic Strength Mask photos: Lv.99 ATK 2,702 +41, Lv.103 ATK 2,868 +43; cap now 200 + 50 T because Lv.103 is on a T0 mask; bar need has a +4.7% step at Lv.100) (fits the photos' Lv.60 / 70 / 92 / 99 totals and gains; the 0.0048 is the first level's double step: Heroic cultivation Lv.0 +27, Lv.2 41 then +14), cap 100 + 50 T. A mask starts at Lv.0 (a mask not activated yet shows the Lv.0 page with the mask item 0/1 and Activate, as in the photos). Soul stones
  (`mkStone1..4`, one kind a grade, 100 / 400 / 1,600 / 6,400 points each; Immortal 400 from the photos: 15 stones took the bar from 1,439 to 3,124 over a 4,315 level) fill the level bar, `need(m, L)` = (base + a L + b L^2) x (1 + .0866 per mask), curves refit on Heroic Lv.99 / 103 and Immortal Lv.95 / 96 photos (Heroic 1,750 + 10.5 L, Immortal 2,955 at Lv.0 -> 3,211 / 3,467 / 3,722, Epoch 4,772 like the photos). Enhance = stones until the level rises, Use all = everything.
- Sources: Material Dungeon Masquerade Hall (`MatDun.list` id `starmask`, Lv. 250 / 300 / 350 / 400): Valiant stones are its `mat`, `Starmask.hall` adds the higher grades'
  stones and mask copies per difficulty (`dungeonPay`). FIXED the same day: Genesis Spire (Starform) never paid its extra draughts / crystals because `MatDun.pay` / `drops`
  did not call `StarForm.dungeonPay` / `hall` (now wired for both rooms; `drops` skips zero rows).
- Optional save `S.starmask {m:{maskId:{t,l,p}}}` (`Starmask.valid`). Stats through `Starmask.bonus` in `stats()`.
- Art (image model, transparent, 2 x 2 sheets): `art-source/starmask/{g1..g4,stones}.png` -> `starmask-g1..4` (4 x 1 cells of 768, `smkImg`), `forge-mk<g><i>` (mask item icons)
  and `forge-mkStone1..4` by `scripts/build-starmask-art.py`; chat preview: STORE. The high grades (wings) are shown scaled 1.6x (`.sm-big.w`).

Cultivation (2026-12-08, 6 + 4 more photos (Supreme, then Heroic), Divine Mask -> Cultivation): `smkPage==='cult'` inside the Starmask screen (`showCult`,
round buttons "Cultivation Attributes" / "Cultivation" on the main stage; grade pills on the page; CSS "Starmask Cultivation page"). EACH GRADE has its own
cultivation level 0-100 (`S.starmask.cg {1..4: {l, s[0|1|2], pv}}`; the first build's single `c` still reads as Sovereign and migrates), its stats = the level
stats of that grade's 4th mask (`cultStats(l, g)`; photos: Heroic Lv0->1 +27 / 11 / 19 / 19, Supreme +111 / 47 / 69 / 69), cost `cultNeed` = 5 / 4 / 3 / 2 +
floor(Lv/20) Testaments of the grade (`mkTest1..3`, `mkTest` = Sovereign; Heroic 14/5 and Supreme 2/2 in the photos). Three slots open at Lv. 30 / 60 / 100, each
randomly Dark or Light when it opens (`cult.slotsBy`): Heroic (photos, flat /4) slot 1 Dark HP + ELEM. DEF / Light ATK + ELEM. ATK, slot 2 Basic HP / Basic ATK
+7%, slot 3 Dodge / Accuracy +3%; Supreme (photos) slot 1 Basic DEF / Basic ARP +32%, slot 2 DEF / ARP Bonus +3.5%, slot 3 Dodge +1.8% + Crit RES +1.6% / Accuracy
+1.8% + Crit Rate +1.6%; Sage and Eon are our own steps between them. Basic X % scales that stat of all masks. With all three open the Divinity wakes by the
number of Dark slots (3 Dark God, 2 Chaos: HP Bonus; 1 Order, 0 Holy: ATK Bonus; our own mapping) and every mask stat gets Divine Basic Attr % (8 / 14 / 22 /
30.4, Supreme from the photo). Reversion (`flipRoll`): a Duality Crystal (`mkFlip`) rolls a preview for the open slots, Keep new / Keep current. Items drop in the
Masquerade Hall (`hall.mkTest1..3` counts, `mkTest` / `mkFlip` chances on the hard floors). Art (image model) `art-source/starmask/cult-{bg,items}.png` ->
`starmask-cult-bg`, atlas `starmask-cult` (4 x 1: Divinity stone, Dark, Light, lock), `forge-mkTest` / `mkFlip`; `mkTest1..3` are the Sovereign scroll hue-shifted
(`build-starmask-art.py`); chat preview: STORE.
Supreme grade numbers from the fourth photo set: see above (Supreme ELEM. +250 a mask, need base 3,912 + 275 a mask).

## Ranking Rush (2026-12-06)
User photos of the reference's daily upgrade rush ("a 7-day calendar; every day players compete in an upgrade; materials are
given and sold here"). `src/rankrush.js` (rules `RankRush`, UI below `RANKRUSH_UI`, CSS "Ranking Rush" `.rr-*`), screen
`rankRush`. Own names and wording; placeholders.
- One theme per UTC weekday from Monday `anchor` 2026-11-30 (`themes`): Cloak, Soulforge, Wings, Summon, Hallowed Bow, Mount,
  Shield (Sunday). The day's material spent counts (`bagTake` -> `RankRush.spend`; Summon counts summons via `trailTick`);
  the Aegis room's own rush now reads this (`agRushBadge`, Aegis Essence on Shield day).
- 20 seeded AI (`aiTotal`, `field`, grow through the day). Brackets `tiers` No.1 / 2-3 / 4-10 / 11-20, each needs a minimum
  used (`min`); the first bracket whose place AND minimum she meets pays (`bracket`, `reward`: the theme's showpiece
  (UR shield etc.) + materials), mailed from "Rush Herald" when the day turns (`settle`, `last`).
- Pages: Ranking (stage, View Ranking podium + list, Ranking Strategy, Weekly Calendar of 7 days from today), Diamond Pack
  (5 packs of the day's material at -60 ... -90% for Moon Pearls, limit 2 + SVIP/2 each a day, `packMax`), Activeness (daily
  tasks paying the day's material, `tasks`; the top-up task reads Top-up Fest cents, payment not connected).
- Home: the card takes the Hall of Wonders spot top right (`rankRushHome()`: theme art, "<Theme> No.1", leader, countdown;
  Rankings stay in the drawer / More); left promo "Rush Rank". Optional save `S.rrush {d, n, tk, got, pk, last, paid}`
  (`RankRush.valid`). Art `rush-bg` (image model) via `build-aegis-art.py`; chat preview: STORE. Not built: Spinel Pack
  (real money), the reference's Radiance / Aura days (replaced by our rooms).
- Room hint (2026-12-06, photo of the reference's Shield room: "the hint is here at the top"): `rrHint(themeId, from)`
  (rankrush.js) at the TOP RIGHT of the room whose material counts (Aegis, Wings, Soulforge, Hallowed Bow stages, Companion
  Cloak / Mount): "Current Ranking: N · No.N-1 · Use X more <material>"; other days a small "<Theme>: <day>" note. A "Ranking
  Rush" ribbon sits on that room's tab (`rrTabTag`: room switch, companion slot nav). The old `agRushBadge` is gone.
- Last-minute pushes (2026-12-12, user: "more interesting to the very last second"): every day `snipeN` 2 AI keep a reserve (`snipeRes`
  15-35% of their total) and look at the board at three seeded moments in the last `snipeMin` 15 minutes (`snipers`, `snipeAt`); at a moment,
  if she is ahead of them by less than the reserve, they spend just enough to pass her (+2%, `push`). What each moment saw is kept in optional
  `S.rrush.sn` ("j.m": her total then, `watch`), so she can pass them again before 00:00 UTC; settlement uses `finals`. The page shows "Final
  minutes: rivals may push until 00:00 UTC!", the ranking marks "⚡ last push", and a toast names a rival who just passed her.

## Hunt Hall: Gear Hunt and Supreme Hunt (2026-12-06)
User photos of the reference's Ranking Rush key packs (Treasure Hunt Key Selectable Pack, "the number of key chests differs for
first and later places") and its Gear Hunt / Supreme Treasure Hunt. `src/hunthall.js` (rules `HuntHall`, UI below
`HUNTHALL_UI`, CSS "Hunt Hall" `.hh-*`), screen `huntHall`, home promo "Gear Hunt" (`left-hunt`, red "!" = keys or packs).
- Ranking Rush pays `keyPacks` 25 / 15 / 10 / 5 Hunt Key Selectable Packs by bracket (`RankRush.reward`). Bag item `keyPack`
  (flag `keypick`; `pick` is the chests' surprise field): the card has "Treasure Keys ×n" / "Supreme Keys ×n" (`openPack`).
- Two pools (`pools`): Gear Hunt (Treasure Key `huntKey`): grand 4-Star Dark Gold weapon .4%, orbs = 3-Star Red rings /
  necklace / amulet 6%; Supreme Hunt (Supreme Key `supremeKey`): grand 5-Star Pink weapon .3%, orbs = 4-Star Dark Gold helm /
  armour / bracers / boots 5%; the rest gear materials (`common`). Equipment of her open tier via `addDrop`. Draw ×1 / ×10 /
  ×50 = 1 / 10 / 45 keys or 20 / 200 / 900 prisms (keys first). +10 Luck a draw; past `luckMax` 360 the draw is the grand
  piece and Luck resets. Every draw +1 Hunt Mark: shop with weekly limits (keys, shards, scrolls, sparks, Winged Chest).
  History (equipment only), Rules, Skip.
- Rainbow made reachable (2026-12-11, user: "we can make them accessible, no need to repeat their experience"): the grand piece follows her open
  tier (`HuntHall.grandOf`, pool `grands`): from T13 Gear Hunt's grand weapon is a 5-Star Relic and Supreme Hunt's a Rainbow one (Divine
  Rainbow = 1 Rainbow + materials in Gear Crafting); the pill reads "Grand prize · <quality>", Rainbow glows in rainbow colours. Bottom tabs Rune Hunt (Titans tomb), Cloud Hunt (Cloud War), Gear, Supreme.
- Optional save `S.hunt2 {luck, n, marks, log[], shop{week,b}, skip}` (`HuntHall.valid`; `S.hunt` is Shadow Hunt).
- Art (image model): `art-source/hunt/{bg,left-hunt}.webp` -> `hunt-bg` (STORE), `left-hunt` by `build-hunt-art.py`; keys and
  pack `forge-huntKey/supremeKey/keyPack` (build-forge-art.py). Not built: the Treasure Hunt Privilege (real money).

## Cloud Hunt (2026-12-01, built by a helper agent)
Cloud War four-faction map: roaming sky beasts. `src/cloudhunt.js` (rules `CloudHunt`, UI below `CLOUDHUNT_UI`, CSS "Cloud
Hunt" at the end of `stage.css`, prefix `.ch2-`; in the chat build's bundle-events.js).
- Spawns: `perHour` 4 beasts a UTC hour, one every `stagger` 15 min, each for `life` 45 min, on fixed open-sky `spots` (% of
  the 600 x 800 board). Everything comes from the beast id = hour x 10 + k (`beast`, seeded): picture (`foes` = the eight
  animated cloud-foe sheets), level 1-5 (`lvOdds`), golden 10% (`goldChance`, +1 level), spot, and whether an AI hunter
  (`aiTake` 30%, `hunters`, labelled AI) takes it and when (`takenAt`).
- Map: `cloudHuntLayer()` in `cloudFourBoard` draws the open beasts (bobbing, glow; golden = gold glow + sparkles, "Lv.N · Xm"
  pill); tap = light card `cloudHuntCard(id)` (Lv, recommended power, possible drops, Hunt). Tool bar "Cloud Hunt"
  (`cloudHuntTool`) opens `cloudHuntShow()` (stamina, beasts with status, Hunt Log `cloudHuntLog`, Rules).
- Hunt Stamina: `daily` 5 a UTC day + `buyMax` 2 for `buyPrice` 20 prisms. Recommended power = `needMul` x her power when the
  UTC week opened (`roll`, golden x1.2); a beast above her power cannot be hunted. A hunt (`hunt`) pays `tokens[lv]` Cloud Tokens
  (golden x3) and items from `loot` / `goldLoot`, once per beast; `trailTick('cloudhunt')` (Wayfarer Gold 2 / Diamond 4,
  Must-Do row Cloud Hunt 3). Fight `chuntFightView` (drawReina + drawCloudFoe, 7.5-13.5 s, Skip), then `resultShow`.
- Optional save `S.chunt {day, used, bought, week, base, got[], wins, golden, log[]}` (`CloudHunt.valid`).
- Art: `art-source/cloudhunt/{icon,stamina}.webp` -> `chunt-icon`, `chunt-stamina` by `scripts/build-cloudhunt-art.py`.
- Live sky (2026-12-02): `cloudHuntWatch()` (started by `cityCloudWar` beside `startCloudPatrol`) runs `cloudHuntLive()` every
  `CHUNT_LIVE_MS` 10 s while screen `cloudWar` with the four-faction map is open (stops itself on leaving, skips hidden
  pages). It patches ONLY the `.ch2-layer` group (always drawn, even empty; beasts `g[data-ch2=id]` from `chuntBeastSvg`):
  "Lv.N · Xm" pills count down, flown / AI-taken beasts fade out (`.ch2-out`, no taps), new ones fade in (`.ch2-in`); the
  tool's count; an open Cloud Hunt list (`chuntRows`, scroll kept); an open beast card (`data-ch2-card`, `chuntCardLive`:
  "flown away" / "taken", reason line, Hunt disabled, picture dimmed). The board is never redrawn by it (the bot patrol
  still redraws the board when AI factions move). `CloudHunt.hunt` refuses gone / taken / hunted beasts anyway.
  Placeholders throughout.

## Pet Evolution (2026-12-01, built by a helper agent)
Every pet (d0-d3 and the familiars) evolves three times: Dawnborn -> Starlit -> Mythic. `src/petevo.js` (rules `PetEvo`, UI
below `PETEVO_UI`, CSS "Pet Evolution" at the end of `stage.css`, `.pe-*`), opened by the Gallery side button "Evolve"
(`petPage==='Evolve'`, Back returns to Gallery; Gallery side buttons now sit in two columns).
- A stage (`PetEvo.stages`) needs pet level 20 / 40 / 80, stars 2 / 4 / 6 (d1 = Ember stars), rebirths 0 / 1 / 3; costs Spirit
  Embers 10 / 25 / 50, Mythic Plumes 0 / 2 / 6, gold 20k / 60k / 150k, and for familiars 20 / 40 / 80 own shards (spare copies
  count 50). Effects: pet ATK x1.15 / 1.35 / 1.6 (`atkMul` in `petAttack`), bolts x1.1 / 1.25 / 1.45 (`boltMul` in `petBolt`),
  bolts drawn bigger in the halls (`petShots.sz`).
- Visuals, CSS only: `petEvoAura(id)` (halo, turning rays, rising sparkles in the stage colour) behind every big pet picture of
  the Pets room; `petEvoBadge` = roman-numeral disc on pet cards. Home (2026-12-02): the three pets beside the hero get a
  lighter aura (`petEvoAura(id,'pe-home')`: halo + a few sparkles, no rays, behind the pet) and a still rim of the stage colour
  on the figure (`.city-pet.pe-lit.pe-l<n>`; do NOT put `pe-s<n>` on the pet div, the Pets-room `.pe-s2::after` ring rule
  would hit it); their discs in the right column get a still ring (`.home-pet.pe-ring`, no animation on buttons). Dungeon halls
  and the Cloud War fight: `drawPetEvoGlow` (dungeon-crawl.js) draws a soft radial glow and a thin ground ring in the stage
  colour behind an evolved pet (plain gradients, no ctx.filter); Jungle Trek pets too (`jungle.js`, same function).
- Bag items `spiritEmber` (1 per guardian, `bossBag`) and `mythPlume` (4%, `bossRare`); icons `forge-<id>` (image model).
  Talent Shop sells them for seals: 150 (10 a UTC week) / 900 (2 a week) (`PetEvo.wares`, `buy`, `left`).
- Optional save `S.petEvo {st:{id:1-3}, wk, b{ware:n}}` (`PetEvo.valid(v,s)`; only owned pets). Placeholders.
- Red dots (2026-12-02): `PetEvo.can(s,id)` / `first(s)` / `due(s)` (read only: an owned pet meets every requirement and cost
  now). Dots (`.pe-dot`) on the Gallery side button Evolve (it opens on the focused pet if it can evolve, else on `first`) and
  on the pet's card in the Gallery / Evolve strips; home Power Up row "Pet Evolution" with the dot (`petOpen('Evolve',...)`).
  `petOpen(page,id)` (gear-ui.js) opens the Pets room on a page: `openScreen('cityPet')` reads `petPageNext` (setting
  `petPage` before `go('cityPet')` was reset to Formation; the bag item cards' Pets button uses `petOpen` now).

## Relics (2026-12-02, built by a helper agent)
The reference's Relic tab: twelve original magic artefacts with lasting stats. `src/relics.js` (rules `Relics`, UI below
`RELICS_UI`, CSS "Relics" at the end of `stage.css`, prefix `.rc-`; in the chat build's bundle-events.js), screen `relics`.
- `Relics.list`: SR Tidecaller Conch, Starwoven Compass, Lantern of Lost Wishes, Dewdrop Chalice; SSR Moonlit Hourglass,
  Frostglass Mirror, Stormcaller Horn, Whispering Starbook; UR Ember Crown Shard, Verdant Seed of Ages, Phoenix Dawn Feather,
  Sunscale Aegis; two stats each (at ★0). Unlock = Relic Dust 30 / 60 / 120 by rarity (`rar[].unlock`); star 0 -> 5 takes
  dust `starDust` x rarity `mul` + gold `starGold` x `mul`; each star +`starPct` 25% of the relic's stats (`stats(id,star)`).
  Collection bonuses at 4 / 8 / 12 owned (`sets`: Seeker, Curator, Keeper of Wonders). All owned relics count
  (`Relics.bonus` in `stats()`). Optional save `S.relics {own:{id:star}}` (`Relics.valid` from `valid()`).
- Bag items `relicDust` (`mat`, `relic`) and `relicChest` (Chest, `give` 15 dust + `relic:true`: `Relics.chestRoll` in
  `useBagItem`, `chestCopy` 20% a random copy by `chestOdds`; a copy unlocks or lights a star free, at ★5 it is `copyDust`
  20 dust; gain kind 'relic' in `bagGain`, kept apart in bag Sort). Sources: every guardian 2 dust (`bossBag`), chest 3%
  (`bossRare`), Shadow Hunt caches 2 + lv/5 (`Hunt.cache`), Honor Shop 800 honor (5 a day), Contest Shop 30 medals (10 a week).
- Ways in: Fashion bottom bar "Relics" (red dot), home Power Up row "Relics" (`Relics.due`), the two bag item cards
  (`relicsOpen(from)`, Back returns there via `relicFrom`). Room: top bar (data-back, n/12, dust, gold), chosen relic panel
  (art, rarity, stars, stats now -> next, cost tiles, Unlock / Star-up, reason), 12 cards (locked in full colour with a
  padlock chip, red dot when something can be done), collection rows, total; `resultShow` "Relic Unlocked!" / "Star Lit!".
- Art (image model): `art-source/relics/<id>.webp` + `relicDust`, `relicChest` -> `relic-<id>` 512 px and `forge-relicDust`,
  `forge-relicChest` 384 px q95 by `scripts/build-relic-art.py`; the chat preview packs `relic-*` into pack-small. Placeholders.

## General Store (2026-12-02, built by a helper agent)
The home promo "Shop" (`cityGroups[0]`) opens screen `shop` (`src/store.js`: rules `Store`, UI below `STORE_UI`, CSS "General
Store" at the end of `stage.css`, prefix `.gs-` (`.sh-` belongs to Shadow Hunt); in the chat build's bundle-events.js after
relics.js). Full-screen light room: Back home, title, gold / prisms, banner `store-banner` (image model: original red panda
shopkeeper Maple at a sky-market stall, `art-source/store/banner.webp`, `scripts/build-store-art.py`, 1536 x 1024 q93; chat
preview: asset store `STORE`), tabs Market / All Shops. Placeholders throughout.
- Market: six gold wares (`pool`) + two prism wares (`prismPool`) of existing bag items, seeded by UTC day + refresh count
  (`wares`, same all day), daily limit per ware, one gold ware "Today's discount" -50% (`off`); item card `storeWare` (`.den-item`
  + `bw-pop gs-pop`), Buy there (`Store.buy`, toast). Free gift once a UTC day (`gifts` in turn, `claimGift`, `resultShow`);
  red "!" on the home icon via `cityDue('shop')` = `Store.due`. Refresh redraws all eight and clears the limits: 200, 400, 800 ...
  gold, `refreshMax` 5 a day. Optional save `S.store {day, b{g0-5|p0-1: n}, refresh, gift}` (`Store.valid`).
- All Shops: eleven cards (`storeShops()`: Contest, Honor, Guild, Wayfarer, Mark, Dust, Cloud, Talent, SVIP, Secret, Prism Bazaar)
  with the currency balance and a red dot when something can be bought; `storeOpen(id)` opens the real shop. Back returns to the
  Store: `storeRet` = the screen it opened, a capture-phase click on `[data-back]` there goes to `shop` (once);
  `openScreen` calls `storeLeave(id)`, so leaving another way forgets it. Pop-up shops (Cloud Shop) open over the Store and
  redraw it on close; Dust Shop opens the Star Rites altar with its Rite Shop pop-up.

## Treasure Hunt (2026-12-02, built by a helper agent)
The home promo `treasure` (was "TresHunt" with nothing behind it) is "Treasure Hunt", screen `treasure` (`src/treasure.js`: rules
`Treasure`, UI below `TREASURE_UI`, CSS "Treasure Hunt" at the end of `stage.css`, `.th-*`; in the chat build's bundle-events.js
after relics.js). A board-game event on the painted Sunstone Isle. Placeholders throughout.
- Board `Treasure.board`: 30 tiles, 0 = Harbor (start). Gold (600 + 60 per lap), Explorer Satchel (a weighted bag item, `items`),
  Prism Vein 5, Pearl Shell 300 Moon Pearls, Compass Shrine +1 die, Dig Site, Squall, Wandering Merchant; landing on the Harbor
  exactly pays 1,500 gold. Passing tile 0 = a lap (`lapAt` for ties).
- Roll (`roll`): free dice first (`freeDaily` 3 a UTC day), then stored ones (`dice`, kept across events). Squall: 50% back 3
  tiles (never across the Harbor), else `calm` = the next roll is lost. Dig Site: `dig {seed, picks}` blocks rolling until three of
  nine mounds are dug (`digGrid(seed)`: the Grand Chest in a grid with `grandOdds` 40%, others from `digPool`; each pick pays at
  once, `dig`). Merchant: `shop {seed, bought}` = three of `shopPool` (`offers`), each once, gone at the next roll (`shopBuy`).
- Dice also from: Wayfarer Quests claims (`Trail.claim` -> `Treasure.earn(s,'quest')`, `questMax` 3 a day), Daily Must-Do chests
  120 / 300 (`MustDo.claim` -> `earn(s,'must',now,k)`, `mustDice`; the claim result carries `dice`), `buy` 20 prisms each
  (`buyMax` 10 a day).
- Lap rewards at 1 / 3 / 5 / 10 / 20 laps (`laps`, `claimLap`). Event = 7 UTC days from `anchor` 2026-11-30 (`period`);
  `advance` starts a fresh board when it turns and parks the old ranking in `v.due` (laps vs 40 simulated AI explorers, `field`,
  `rankOf`, `ranks` No.1 / 2-3 / 4-10 / 11-20 / 21-41); `treasureState()` mails it once from "Harbor Master" (`takeDue`).
- Home "!" (`cityDue('treasure')` = `Treasure.due`: a free die unused, a lap reward ready, or a dig waiting).
- Optional save `S.treasure {period, pos, laps, lapAt, rolls, got[], calm, dig, shop, grands, dice, fday, fused, qday, qn, bday,
  bn, seq, due?}` (`Treasure.valid`).
- Room: the island fills the screen (cover), `thLayout()` places the 30 tiles and the sandy dashed trail at equal spacing along a
  rounded loop measured in the board's pixels (any window shape, relaid on resize; `--ts` tile size); the token is the hero's face
  (`reinaFaceUrl()`, `reina-avatar` until ready) in a gold ring that hops tile by tile; ivory centre card with a CSS Compass Die
  (short spin), lap, tile, rank, last result; floating "+600 gold" notes. Light top strip (back, title, time left, prisms, pearls)
  and bottom bar (dice + buy, gold Roll / Dig!, Laps, Ranking, ?). Pop-ups are light cards `thPop` (`#modal.bw-pop.th-mpop`):
  tile info, Dig Site 3 x 3, merchant, dice, Lap Rewards, Explorers' Ranking (AI labelled), Rules; `resultShow` for a lap with a
  reward ready, the dig (Grand Chest!) and lap claims.
- Art (image model): `art-source/treasure/map.webp` (island, no trail painted) and `icon-*.webp` -> `treasure-map` 1024 x 1536 q93
  and atlas `treasure-icons` 4 x 3 of 256 px (`TH_ICONS` order; CSS var `--th-icons` set by `thIcon`) by
  `scripts/build-treasure-art.py`; chat preview: `treasure-*` in `STORE`. Tests: `node scripts/test-treasure.mjs` + a test.mjs PASS.

## Skip for long waits (2026-12-08)
User (Treasure Hunt): "making every move yourself you get tired of waiting: add a Skip icon, and the same wherever an action takes long, but not in dungeons".
Treasure Hunt: a Skip toggle in the bottom bar (`thSkip`, localStorage `wow-th-skip`; `thWait` returns at once, no dice spin, the token goes straight to the
last tile; tapping it mid-walk finishes the walk). Totem War: `warSkip()` plays the fight's remaining steps at once and shows the result (button beside x2).
Star Duel fight window: Skip (`window.duelSkipNow`). Already had Skip: Summon, Star Rites results, Boss Roulette, Lucky Roulette, Resource Realms runs, Pet Siege,
Challenge, Storm Brawl, Shadow Hunt, Guild War, Ally Help, Cloud Hunt, Titans Tomb. Dungeons stay unskippable. Cloud War fights get NO Skip (user 2026-12-08: "I said no skip in Cloud War"; Skip only where it works like the gacha / summon results).

## Ancient Titans (2026-12-02, built by a helper agent)
The drawer item "OldGods" (no screen before) is "Titans": screen `titans` (`src/titans.js`: rules `Titans`, UI below `TITANS_UI`,
CSS "Ancient Titans" at the end of `stage.css`, prefix `.ti-`; in the chat build's bundle after relics.js). User sent ~70 photos of
the reference's "OldGods". Own names, art and wording; placeholders throughout.
- 25 titans (`list`: Mossback ... Aurelion; from No. 13 "Elder Titans", gold cards), each with its own 5 x 8 stone tablet (`masks`
  full / c1 / c4 / cols, `tints`), a carving made from its painting and an awakening mix `need` [[quality, at least n]] (higher
  qualities count). Rune stones = kind (8 stats: Blade ATK, Heart HP, Claw ARP, Aegis DEF, Eye Hit, Wing Dodge, Storm / Leaf Elem
  ATK / DEF) + quality (12: White .. Pink, Moonlit I-III, Sunlit I-III) + tier T1-T3 + level + shape. Each kind has ONE 8-cell
  form (`forms`, two growth orders); better qualities trim it (`sizes`: Orange 7, Red 6, Pink 5 ... Sunlit III 1-2), so a better
  stone takes less room. `scripts/test-titans.mjs` proves every mix fits its tablet.
- Shrine: tap a bag stone, Rotate, tap a cell (refuses overlap / blocked / outside); tap a placed stone = item card (Base Stats,
  Perfect Stat lines from Orange, shape on a 5 x 5 grid). Summon (mix met + a free slot) saves the layout; Restore (summoned only,
  Notice with "No more tips during this login") puts that layout back; Quick Unequip on a summoned titan asks, then cancels it.
  A summoned titan keeps its slot while stones move but assists only while the mix is met. Slots: 1 free, 2 = hero Lv. 60 + 3
  Titan Summon Cards, 3 = Lv. 150 + 6 (`slotLv`, `slotCards`, bag item `titanCard`, Forgotten Realm drop 20% / 8%).
- Summoned titans give base stats (ATK +10% a titan, HP 30x) + their stones, x (1 + Titan's Chorus % of all summoned + Perfect
  Stat "all titans" %), plus two own passives each (`Titans.bonus` in `stats()`).
- Enhancement (reference curves): EXP `needExp` (Lv10 932, Lv35 ~2490), stat curve `curve` shared by kinds, x quality `mul`;
  level cap T1 20 / T2 30 / T3 60 (`lvCap`), Tier-up (Titan Dust) keeps the level. Enhance = to the next level, Quick Enhance
  = as far as Rune Essence goes; "Enhanced" banner + "Power +N" flash. Rune Essence (`S.titans.ch`) IS the Enhancement EXP.
- Smelt pop-up (bag stones only): filter pill "<Quality> or below" / Clear selection, Automatic Smelt (up to Orange, `au`: new
  stones of that quality turn into essence as they drop), 5-column grid with ticks, "Smelt to get <owned> + N"; value
  `smeltExp` White 50 ... Red 1000 x tier + all EXP spent. A full bag (240) smelts new stones too.
- Synthesize: quality list with T1-T3, rune circle, 10 places (the needed ones open), Add / Synthesize at 100%: Blue..Pink from 3
  of the quality below (any kinds, same tier; Pink + 50 Rose Shards), Moonlit / Sunlit steps from 2 + 50 shards; input EXP back.
- Tomb Searching (second look 2026-12-02, reference photos; user: "never clear what it is for, I just press skip"): a sunken
  jungle temple on water (`titan-tomb2`, 1024 x 1536, shown cropped to `TZ_SHOW` .853), entry plate + five chambers
  (`Titans.chambers` with % positions and walkway points `way`): Mossy Wing / Front Court / Grand Hall / Gilded Vault / Sun Altar,
  1 / 1 / 2 / 2 / 3 stones up to White / Blue / Purple / Orange / Red, Exploration EXP 10 / 20 / 40 / 100 / 200, Titan Dust.
  ONE chamber is lit (`tc.a`); each chest = a free opening (`freeDaily` 2 a UTC day) or a Seeker's Compass (bag `titanKey`, id
  kept, "Tomb Searching Item"); after a chest the light moves on / back / stays (`tombMove`). While Mossy Wing or Front Court is
  lit, Exploring lights the Grand Hall (`jump`): an Ember Torch (bag `titanTorch`) first, else `jumpPrice` 20 prisms. The hero's
  face walks the gold path to the chamber (`route`, `tzWalk`). Exploration Level (`tombLv`, 100 x n EXP, max 10) caps the best
  quality (`tombCap`: Purple, Orange from Lv. 3, Red from Lv. 5) and gates awakening (`awakenLv`: titans 1-3 Lv. 1 ... 25 Lv. 9,
  in `summonWhy`). Simple use: Skip and "Auto to Grand Hall" are ticked by default (remembered in `tc.skip` / `tc.auto`); the big
  gold "Open all (N)" (`openAll`) spends every free opening and compass at once and shows ONE merged `resultShow`; one hint line,
  rules behind "?". Pop-ups: Chest Preview (Grand Hall / Vault / Altar, 4 x 2), chamber card, level list, item cards.
  Compasses: 5 + 1 torch on a fresh titans save, guardians 5% (`bossRare`), Forgotten Realm 50% / 25%, Dust Shop 300 dust (2 a
  day); torches: Forgotten Realm 20% / 10%, Dust Shop 120 (1 a day). The old six-room / torch-per-search model is gone (`tb.used`
  now counts free openings).
- Forgotten Realm (reference "LostRealm"): `.rl-v2` hall, 3 Fallen Titans + 3 Rune Wraiths (own paintings since 2026-12-03, see Forgotten Realm, second look), open
  Tue / Thu / Sat 20:45-21:25 UTC, 2 entries a window, pays stones, essence, Rose Shards, cards; damage ranking vs 24 AI
  (`rankList`: AI scaled by her power when she first entered the window, `fr.pw`). Also in every hall's mode strip (`rlStrip`,
  tag "Titan Runes").
- Realm rank rewards (2026-12-02): when a window she dealt damage in has closed, `Titans.realm` settles it once
  (`realmSettle`): bracket `realmRanks` No.1 / 2-3 / 4-10 / 11-25 = 1 Pink / 2 Red / 2 Orange / 2 Purple stones + 600 / 400 /
  250 / 120 Titan Dust (straight into the shrine) + Seeker's Compasses 3 / 2 / 1 / 1, Ember Torches 2 / 1 / 1 / 0, a Titan
  Summon Card for No.1 (by mail from the "Realm Warden", `titansRealmState()` from `home()` and `showTitans`, `realmTake`).
  Last result `frl {w,rank,dmg,q,n,dust}` (no second payout for a window <= `frl.w`), letter part `frd` until mailed. Hall: a
  tappable line "Last window: place N · ..." opens the Ranking Rewards pop-up (`tiRankRewards`, brackets as tiles).
- Compasses / torches in shops: General Store `pool` Seeker's Compass (1 a day, 2,800 gold), Sky Arena Honor Shop Seeker's
  Compass 1,500 (2 a day) and Ember Torch 900 (2 a day). Daily Must-Do row "Tomb Searching" (2 chests = 10 activity, key `tomb`:
  `tiTick(n,'tomb')` on every chest opening; the realm still ticks `titans`; Missed gives 600 gold + 1 compass).
- Stone tiles: the "T1" chip is dark text on an ivory pill rimmed in the quality colour (white on White / Orange was unreadable).
- Guardians: Seeker's Compass 5%, Sealed Rune Casket 4% (`bossRare`; casket = one Purple / Orange / Red stone, gain kind 'titan').
  Ways in: drawer "Titans", Power Up row "Ancient Titans" (`Titans.due`), bag item cards. Red dots: summon ready, slot
  unlockable, chests to open (free or compasses), realm entries.
- Optional save `S.titans {n, p[{i,k,q,t,l,x,s}], g{tid:[[id,x,y,r]]}, on[], lay{}, sl, au, ch, dust, rs, tx, tb, fr, tc{a,h,n,j,skip,auto}, frl, frd}`
  (`Titans.valid`: shapes belong to their kind, placements inside the mask without overlap, levels within the tier cap).
- Art (image model): `art-source/titans/` -> `titan-<id>` 1024 x 1536, `titan-carve-<id>`, atlases `titan-pieces` (8 x 12, gem
  hue per quality), `titan-passives`, `titan-tools`, `titan-items`, `titan-tomb` (Forgotten Realm), `titan-tomb2`,
  `forge-titanKey` (compass) / `Torch` / `Seal` / `Card` by
  `scripts/build-titans-art.py`; chat preview: `titan-*`, `forge-titan*` in `STORE`.
- Synthesize second look (2026-12-03, reference photos): red dots on qualities / tiers that can be made now
  (`Titans.synthCount`), each kind tile shows how many times it can be made, tapping a kind or the circle opens the result
  card `tiSynCard(k)` (Lv.1 base stats, Perfect Stat, the forms it can come out with, `Titans.synthForms`); places as a
  material row of four (Rose Shards tile + locked) over a stone row of six (`TI_SYN_STONES`).
  Moonlit / Sunlit recipe (2026-12-03, photos of the reference's 1-, 2-, 3-Moon and 1-Sun synthesis): ONE stone of the
  quality below of ANY kind (`synth(q).core`; "Select stone" pop-up `tiCorePick` / `tiCore`, else the lowest level,
  `synthCore`) + 2 Red stones of any kind on every Moonlit and Sunlit step (`synthRed`; 1-Sun Add and the 2-Sun page confirm it) + 50 Rose Shards; the result's kind is chosen apart,
  so every kind shows the same number: the filler stones (e.g. Red T1) in the bag (user: "11 is how many Red I have"); the fillers
  are taken automatically, any kind: Synthesize fills empty places itself (Add only shows them). An empty filler "+" opens Select stone
  (`tiFillPick`, 2026-12-04 photo: the reference lists the Red stones there); the core is required (user: "2 Red and one previous"). Perfect Stat from Moonlit I on reads the reference's steps (`pfSteps`: all-ATK / HP
  .83 ... 1.15, all-ARP / DEF 1.66 ... 2.3, second line .94 ... 1.30, third .47 ... .65; all six seen except 2-Sun / 3-Sun
  all-ARP). Forms stay 4-5 cells at Moonlit (the reference's two visible rows hide a third).
- Rose Shards only from the gacha (2026-12-03, user photo of the reference's Sourcestone, Acquisition: Events; "only in the
  gacha"): bag item `rosePouch` Rose Shard Bundle (Chest, `give.rose` 20 -> `S.titans.rs`, gain kind 'rose', icon
  `forge-rosePouch` = cell 2 of titan-items) is a Star Rites rare prize of Starfall Vault only (`Rites.rareBy`). The Dust Shop ware `shard` is `off`
  (id kept for saves), the Forgotten Realm pays none.
- Not built: Sunlit II / III titans' own art (they exist as qualities), the reference's
  "Divine Realm" event shop.

## Forgotten Realm, second look (2026-12-03, built by a helper agent)
User photos of the reference's "LostRealm" boss hall. Own names, art and wording; light `.rl-v2` hall (CSS "Forgotten Realm,
second look" at the end of `stage.css`, classes `.lr-*`). Supersedes the window-wide ranking of "Realm rank rewards" above.
- Six NEW bosses (ids kept): Fallen Titans Starlancer (f1, celestial knight on a star stag), Cinderwing (f2, magma dragon),
  Haloward (f3, winged marble sentinel); Rune Wraiths Emberhowl (w1, three-headed ash hound), Geodehorn (w2, crystal-backed
  behemoth), Mossfist (w3, moss brute with an amber fist). Image model, `art-source/titans/realm/boss-<id>.webp` ->
  `titan-boss-<id>` 1024 q95 + round card `titan-bosshead-<id>` 256 (`HEADS` boxes) by `build-titans-art.py bosses`.
- Lives (`realmLives(start,bid)`, seeded per window + boss): first rise 0-`realmRise` 4 min after 20:45, a life lasts
  `realmLife` 9-16 min (HP falls linearly), returns `realmRespawn` 20 min after it falls; a life still up at 21:25 ends there
  (`fled`: no final blow). `realmBoss(bid,now)` = closed / alive {life, hp} / dead {back, pre = not risen yet}. Challenge only a
  living boss, only in a guild (`realmGuild` = `S.guild.id`; `realmLeft` is 0 without one), 2 energy a window as before.
- Her damage is stored per life (`fr.hits [[bid, life, dmg, power then]]`). When a life she hit has ended, `realmSettle` (run by
  `realm()`) ranks her vs that life's AI field (`lifeList`, 18-30 AI seeded, scaled by her power then, ~20% "your guild"),
  pays `realmRanks` No.1 / 2-3 / 4-5 / 6-19 / 20-999 x `realmTiers` (Wraith: quality -1, dust / compasses x.5, no card) once
  (`fr.paid`), stones + dust into the shrine, one letter per life in `frm` (mailed by `titansRealmState`, title names the boss).
  Lucky Prize: one of the top 5 drawn with weights 5/4/3/2/1 (`luckyDraw`); hers = Sealed Rune Casket + 2 torches + 300 dust.
  Final blow (Fallen only, not fled): a hunter drawn by damage share (`finalBlow`); her or an AI of her guild = Realm Chest
  (`realmChest` in the letter). Wraiths carry a Peace chip (tooltip: everyone who hit it shares its drop).
- Retrieve Chest: no damage in the last closed window (`realmPrev`) -> once, until the next opens, the No.20-999 Wraith reward
  for `realmRetrieve` 50 prisms (`retrieve`, marker `rtv`). Hunters entered = seeded 40-75 rising through the window (+ her).
- Hall: head card (face, Lv, name, tier tag, HP bar, Recommended Power), left Retrieve Chest / Ranking Rewards (Fallen / Wraith
  tabs + Lucky Prize + final blow line) / DMG Leaderboard (chosen boss's current life, AI labelled, her row pinned) / Boss Stats
  / Loot Records, right Rewards column (scrolls), six cards ("Alive · 63%", "Returns in 12:04", "Rises in", "Not risen"), schedule,
  Hunters entered, Energy x/2 or "Join a guild to enter" + Guild button, gold Challenge, "?" (seven own rule lines). A 1 s timer
  patches HP / clocks and redraws only when a boss changes state (not while a pop-up is open).
- Save (optional, `Titans.valid`): `fr.hits`, `fr.paid`, `frm[]` (<= 12), `rtv`, `frl.b/k`; `frl` / `frd` rank up to 999. Old
  saves load: a window with damage but no `hits` settles once as before (letter in `frd`), an old `frd` is mailed first.
- Tests: `node scripts/test-titans.mjs` (lives, once per life, lucky weights, retrieve once, old saves; not in test.mjs's run),
  test.mjs Titans block (guild needed, per-life ranking, the pop-ups). The Store test's real-clock `cityDue('shop')` check now
  only runs on its own date (it failed on any other day). Placeholders throughout.
- Not built: PvP outside Peace (no players), damage reset on leaving the scene, a Lv. gate, other hunters' guilds by name.

## Starlight Grace (2026-12-02, built by a helper agent)
User photos of the reference's "thank you for every top-up" constellation. Own name, art and wording: `src/grace.js` (rules
`Grace`, UI below `GRACE_UI`, CSS "Starlight Grace" at the end of `stage.css`, prefix `.gr-`; in the chat build's bundle after
titans.js), screen `grace`. Placeholders throughout.
- Seven emblems around a winged star guardian: Faith (HP 4000(n+1), Base HP n+7 %), Valor (ATK 200(n+1), Base ATK n+7 %),
  Insight (HP, Base ATK), Patience (ATK, Base HP), Resolve (DEF 200(n+1), Base DEF 2(n+7) %), Kindness (ARP, Base ARP
  2(n+7) %), centre Radiance (DMG Bonus .3n+1.2, HP Bonus .5n+1.5, Crit DMG n+9 %). Level 0 = not active; a level costs one
  sigil of the emblem's OWN kind (`up`); outer max 20, Radiance 10, Radiance L needs every outer at 2L-1 (`coreGate`).
  "Base X %" = attackPercent / healthPercent / defensePercent and the new `penetrationPercent` (stats() multiplies ARP now).
  All levels count through `Grace.bonus` in `stats()`.
- Sigils ONLY from real-money purchases: `Topup.grant` (`out.grace`), `Rites.cashGrant` (`grace`), `sweepVipGrant`; by price
  (`pay`): < EUR 5 one random outer, < 20 two, < 50 three + 25% a Radiance, 50+ four + one Radiance (`thank`, `promise`).
  Payment is NOT connected, so sigils stay 0; `?debug=1` adds a "Test top-up" button (`graceDebugTopup(eur)`) and the
  "Thank You!" result (`graceThankShow`). Price cards (Prism Bazaar, Secret Shop) name the thank-you gift.
- Ways in: Bag tile `graceTile()` (gold star-seal on red, beside the wings) opens the light tooltip `graceTip()` (emblems with
  their stats, Enhance); home Power Up row "Starlight Grace"; Prism Bazaar Prisms-tab line "Every top-up brings Grace Sigils".
  Red dot = `Grace.due` (a sigil in hand can raise an emblem). `graceOpen(from,k)`, Back returns to bag / topup / home.
- Room: the night-sky glade (constellation guardian, Reina by a campfire with her pets) with the seven emblems on ivory name
  pills; the chosen one has a still glow ring (nothing pulses); light panel below: stats now -> next, sigil have / 1, Enhance /
  Activate, reason in red; `resultShow` "Emblem Awakened!" / "Grace Rises!".
- Optional save `S.grace {lv:{a..g:n}, it:{a..g:n}}` (`Grace.valid`, Radiance gate re-checked).
- Art (image model): `art-source/grace/{bg,emblems,sigils,seal}.webp` -> `grace-bg` 1024 x 1536 q93, atlases `grace-emblems`
  (4 x 2 of 320), `grace-sigils` (4 x 2 of 256, order of `Grace.list`), `grace-seal` 384 by `scripts/build-grace-art.py`;
  chat preview: `grace-*` in `STORE`. Tests: `node scripts/test-grace.mjs` + a test.mjs PASS.

## Guild Gathering (2026-12-05, built by a helper agent)
User: "an event like a pool or a ball: the guild comes and just sits there, EXP is credited, by time". `src/gathering.js`
(rules `Gathering`, UI below `GATHERING_UI`, prefix `gg` / `.gg-*`: `ga` belongs to the Guild Auction), screen `gathering`,
CSS "Guild Gathering" at the end of `stage.css`. Placeholders throughout.
- Starlight Ball / Moonpool Springs take turns by UTC day (`venues`, same rules), open `window` 20:00-20:30 UTC; closed = a light
  card with both times in local time and a countdown; no guild = "Join a guild first".
- While the screen is open in the window: every `tick` 10 s `xpPerTick(lv)` (1 + lv/100) hero EXP x (1 + `perMate` 2% per guildmate
  present), paid through `gain()`; `sit` never adds more seconds than the window has run (a long absence pays nothing extra), day cap
  = the window. The UI adds only seconds it watched (1 s interval, at most 3 s a step, skips a hidden page, stops off the screen).
  When the window closes on the screen: `resultShow` "See you tomorrow!".
- AI guildmates (guild members, labelled AI) arrive / leave at moments seeded by guild + member + day (`mates`, `skipOdds` 20% miss the
  day), stand on the floor (dance sway) or sit in the water (`.gg-water` band; name tags above every figure: `.gg-fig` has no stacking layer, depth = `--z` on `.gg-body`); one arena-fig figure per member of each sex
  (`ggFig`). Chat strip: a seeded line every 35 s from someone present (`chat`, no repeats) + her cheers and greetings.
- Toast / Splash once every `cheerEvery` 60 s = `cheerTicks` 3 ticks of EXP + emote. `attendSecs` 300 s = `trailTick('gather')` once.
- `xpBonusNow()` (app.js) = every EXP % in force (stats, Vow No.1, SVIP, timed windows); `gain()` and the EXP dungeon preview use it
  (2026-12-10: the preview ignored the 20:00-20:30 UTC +10%, so test.mjs failed inside that half hour).
- Ways in: Guild Info banner `gatherBanner()` (with the Ally Help button, `.gi-extra`), home Guild "!" (`cityDue('clan')` also when
  `Gathering.due`), Must-Do Time Limited window `gather` (kind `xp` x1.1: `gain()` adds `MustDo.timedMul('xp')`), Wayfarer Gold
  task `gather` 1. Optional save `S.gather {day, secs, xp, cheers, last}` (`Gathering.valid`).
- Art (image model): `art-source/gathering/{ball,pool}.webp` -> `gather-ball`, `gather-pool` 1024 x 1536 q93 (+ AVIF) by
  `scripts/build-gathering-art.py`; chat preview: `STORE`.

## Gathering for everyone (2026-12-12)
User: "the pool, once a day, sit there and get EXP and small rewards". Guild Gathering is open to every hero now (no guild needed, not on the
Level road): without a guild the AI guests are the social folk (`Gathering.guests`, `crowd(s)`: guild members or guests; labels "Guests").
Home right column has a fourth icon (`gatherHomeIcon()`, after Cloud War; caption Moonpool / Ball, a cyan glow while 20:00-20:30 UTC is live,
"!" = `Gathering.due`; art `gather-icon`, image model, `art-source/gathering/icon.webp`, `build-gathering-art.py`); the column's rows are
6.3cqh and Daily / Gameplay / Bounty / Hunting start at 48.5% (user: "a little lower"); the round tools (Auto / Mount / pets) at 72.3%. After `attendSecs` 5 minutes a Gathering Chest (`chest(lv)`: 800 + 5 x level gold,
100 Moon Pearls, 2 Dew of Wisdom, a Coin Pouch) is opened by hand once a day (`#ggChest` in the room, also on the closed card that day;
`claimChest`, optional `S.gather.chest` 0/1). Back goes home unless it was opened from the Guild banner. Placeholders.
Swimsuits at Moonpool Springs (same day, user: "why are they dressed in the pool"): the AI guests are the eight Sky Arena fighters repainted
in swim shorts / one-piece swimsuits (`gather-swim-fig-<n>`), a painted class its own swimsuit painting (`gather-swim-<male|mage|rogue|summ|pal>`),
Reina her worn hair + the wardrobe layer `swim` (`fit-control-swim`, painted on base-v2: `fitting-control/painted/swim.png`, PAINTED in
build-fitting-v2.py; registered apart from `fittingDresses`, so never sold; `fittedDressId('swim')`), no bow / wings / extras (`ggHeroPic(ven)`).
Image-model edits; `build-gathering-art.py`. The Starlight Ball keeps the normal looks. Repainted the same day (user: "draw beautiful ones"): women an ornate one-piece with gold / silver filigree, gems or pearls, a sheer chiffon sarong and anklets; men embroidered swim shorts, an open silk beach shirt and a pendant (colours of each character's outfit).

## Ally Help (2026-12-05, built by a helper agent)
User: "points for helping others clear dungeons", then reference photos (team of three, 3-star Victory with "Obtain ..." and Items
Obtained, thank-you notes with 2 badges, a badge shop restocking daily). `src/allyhelp.js` (rules `AllyHelp`, UI below
`ALLYHELP_UI`, `.ah-*`, CSS "Ally Help"), screen `allyHelp`. Placeholders throughout.
- Help Board: `requests` 8 a UTC day from AI friends / guildmates (guildmates first), each vs a guardian of a tier she has unlocked
  (`pool`, at most `lvAbove` 12 levels over hers; seeded by day, kept in `req`). Help = short auto fight (team: her, the ally, a
  second AI; `fightMs` 8-12 s, Skip), no energy, no normal loot; win chance from her level vs Recommended (`chance`).
- First `dailyPaid` 5 helps a UTC day pay, later = practice. Win: `share(tier)` gold + Dew of Wisdom at once, intimacy `heartsWin`
  30, a Thank-you Note from the ally (Social -> Notes, `mailGift`) carrying `noteBadges` 2 Help Badges (bag item `helpBadge`, icon
  `forge-helpBadge`; its card says where to spend them). Loss: `consolation(tier)` gold + `lossBadges` 1 badge, intimacy 10.
  Result = `resultShow` Victory / Defeat (3 stars, "Obtain ..." lines, Items Obtained, "Auto exit in 8 s", Read the note).
- Helper's Exchange (tab of the room; General Store All Shops card `helper`, now twelve cards): restocks daily 00:00 UTC (`shop`,
  [ware, item, n, badges, limit a day]): featured pet shard (`featPet`) 5 / 10, six companion materials + Wing Plume 2 / 6 each,
  Seeker's Compass 30 / 1, Oak Chest 4 / 2. Banner `help-shop` (original otter quartermaster).
- Ways in: dungeon lobby left column "Ally Help", Guild Info button, Must-Do row "Help allies" (3 = 15 activity), Wayfarer task
  `allyhelp` (Silver 1, Gold 2), the badge's bag card (Exchange). Red dots `AllyHelp.due` / `shopDue`.
- Optional save `S.allyhelp {day, req[[folk, dungeon]], done[], total, wins, shop{day, b{ware:n}}}` (`AllyHelp.valid`).
- Art (image model): `art-source/allyhelp/{point,shop}.webp` -> `forge-helpBadge` 384 q95, `help-shop` 1536 x 1024 q93 by
  `build-gathering-art.py`; chat preview: `STORE`. Tests: two PASS blocks in `scripts/test.mjs`.

## Bag gear bonuses (2026-12-07)
User photos of the reference's Bag buttons Gem / Star / Enhance and their windows (Total Gem Bonus, Gear Star Bonus,
Enhancement Bonus). The Bag's three buttons (`cityBag`) now open `gearBonusPop(kind)` (gear-ui.js, light `#modal.bw-pop.gb-pop`,
CSS "Bag gear bonuses"): ten rows over the SUM of the worn pieces (gems 0-3 a piece = 30, quality stars 0-5 = 50, enhance 0-20 =
200; `gearBonusKinds` step 3 / 5 / 20), reached rows green, the active row framed, the next one "N more", Improve = the old
piece picker (`cityBagPick`). The highest row reached gives its stats (`gearBonusRowStats` = `per` x row: Gem ATK 25 HP 500 ARP /
DEF 10, Star ATK 40 HP 800 ELEM ATK / DEF 15, Enhance ATK 30 HP 600 ARP / DEF 12), added in `stats()` via `gearBonus(save)`.
Each button shows its "Lv. n" chip. No save fields. Placeholders.

## Gems and sigils (2026-12-07)
User photos of the reference's Spinel / Diamond Shop gem cards (Lv.1 / Lv.4 Ruby ATK + ARP, Sapphire HP + DEF, two engravings
Hit / Crit / Elem ATK and Dodge / RSL / Elem DEF; "3 of one level craft the next"). Kinds in gear-data.js `gemKinds`: Ruby
(bow, necklace, amulet, both rings), Sapphire (helmet, necklace, armor, legguards, boots, bracers), Emberwyrm Sigil (offense
pieces), Galeray Sigil (defense pieces, not the necklace); levels 1-8 (`gemRules`), flat stats x 1.875 a level (Lv.4 Ruby = ATK
191 like the photo), percent stats x level (`gemStats`). Bag items `gem<R|S|W|G><lv>` (generated, `mat`, `gem`, `lv`; icon
`gemIcon` with a Lv chip). Every piece: 4 gem sockets + 2 sigil sockets, optional `sk` [6 codes like 'R3' or ''] on the gear
entry (validated by `gemFits`), stats in `detail()` (gem section); the legacy `gems` count stays. `src/gems.js` (rules `Gems`,
UI below `GEMS_UI`, CSS "Gems and sigils"): the Forge Gem page (`smithPages.Gem` Embed / Synthesize / Gem Shop, `gemsView`):
six sockets around the piece (round gems, diamond sigils, red dot = a better gem in the bag), socket pop-up (fitting gems best
first, Remove), Quick Embed / Embed all gear; Synthesize 3 -> 1 per level for gold (`synthGold`), Synthesize all; Gem Shop: Lv.1
for Moon Pearls (daily 10 / 5), Lv.4 for 368 prisms (weekly 10, SVIP 4). Optional `S.gems {day, d{}, week, w{}}`. Sources: Jewel
Box picks a Lv.1, guardians drop Lv.1 (`bossRare` R / S 8%, sigils 4%). Bag Gem bonus counts socket levels (step 20, 12 rows);
its Improve and the gem item cards open the Gem page (`gemsOpen`). Art (image model) `art-source/gems/sheet.webp` ->
`gem-<K><a|b>` (a = rough Lv.1-3, b = cut Lv.4+) by `scripts/build-gem-art.py`. Placeholders.

## Mind (2026-12-07)
User photos of the reference's Mind (opens after hero Lv. 900; "every 50 levels they add a new characteristic"). `src/mind.js`
(rules `Mind`, UI below `MIND_UI`, CSS "Mind" `.mi-*`), screen `mind`; home drawer "Mind" (the old Diviniform stub), Power Up
row "Mind", bag item cards. Own names, art and numbers (flat ~1/40, percents as in the reference cards). Placeholders.
- Opens at hero Lv. `openLv` 900 (before that the room is a preview, actions disabled, `bonus` empty); mind tier = T1 at
  Lv. 900 +1 every `tierStep` 50 levels (T13 at 1500, `heroTier`). Nine slots on the goddess (`MIND_SPOTS` on the painted
  halos of `mind-bg`): Omen Eye, Seer's Orb, Lotus of Thought, Dream Quill, Moon Mirror, Fate Glass (Dawnmind set, 2/4/6:
  ARP Bonus .41 / ATK Bonus .24 / ARP Bonus .57) and Starsight Orb, Memory Key, Thread of Fate (Reverie set, 2/3: HP Bonus .3
  / DMG Bonus .4); every quality's set counts pieces of that quality or finer and they add up (x quality mul).
- Pieces {s, q, t}: qualities Orange 2★ / 2-Star Red / 3-Star Red / 4-Star Pink (mul 1 / 1.6 / 2.4 / 3.6, enhance cap 40-100);
  base ATK 54 + Accuracy .8%, HP 1,080 + Dodge .8%, ARP 54 + Acc, DEF 54 + Dodge by slot kind (+25% a tier); Perfect Stat
  ATK Bonus .18 + ARP Bonus .36 or HP Bonus .18 + DEF Bonus .36 (+10% a tier). Enhance (Mind Essence, +2% base a level) and
  Tempering (Soulfire Stones, 0-10, +5% base and perfect) belong to the SLOT. Advance = worn piece T+1 up to the mind tier
  (Mind Prisms + gold). Synthesize 3 bag pieces of one quality and tier (any slots) -> 1 of the next quality in the chosen
  slot, 100%. Quick Equip, Smelt (pieces no better than the worn one -> essence), bag 60 (full = smelted).
- Sources: Mind Reliquary (`mindChest`, one Orange piece of her mind tier, 12% a 2-Star Red): guardians 2% (`bossRare`) and the
  room's Moon Pearl market (Acquisition: reliquary 3,000 x2, essence 50 for 600 x5, Soulfire 900 x3, Prism 1,200 x2 a UTC day).
- Optional save `S.mind {bag[], eq[9], en[9], tp[9], uid, day, b{}}` (`Mind.valid`). Art (image model)
  `art-source/mind/{bg,pieces,items}.webp` -> `mind-bg`, atlas `mind-pieces` 3 x 3 of 320, `forge-mind*` by
  `scripts/build-mind-art.py`; chat preview: STORE. Not built: the reference's other new-at-50-levels systems.

## Rank Advance (2026-12-07)
Home bar REMOVED 2026-12-08 (user circled "Hero reaches Lv. 150 ... R1 · Phase 1/3": "not needed here"): `advanceHome()` still exists but `home()` no longer draws it; the room opens from the drawer and Power Up only.
User photos of the reference's class advancement (R15 / R16: three phases, conditions, ten marks, Trial boss, title + outfit
rewards, "Next turn" drop bonuses, Stats pop-up, home bar "Advance to R16"). `src/advance.js` (rules `Advance`, UI below
`ADVANCE_UI`, CSS "Rank Advance" `.av-*`), screen `advance`; drawer "Advance", Power Up row "Rank Advance", the Ascent Sigil's bag card. Own names,
art and numbers. Placeholders.
- 20 ranks, hero level `levels` 20 ... 850 (R16), 900 (R17) ... 1300 (R20). Phase 1: four rows activated by hand once reached
  (Level, lead Primary Pet level 5r, a guardian of tier floor(level / 50) beaten (`S.adventure.clears`), power `cpNeed`);
  Phase 2: ten marks (`markCost`: Ascent Sigils `advSigil` + gold; Quick Activate); Phase 3: Trial (`trial`: win when power >=
  `bossCp`, else best % kept). Rank up = rewards (`reward`: Winged Chests, sigils, Ascension Shards) + the rank title.
- Stats (`bonus` in `stats()`): r rank units + marks (`markShare`) + the HIGHEST rank's title (4r units; lower titles do not
  add). "Next rank" column: each rank +5% guardian drop chance of set stones / Duskmoth + Polar Plume copies / Duskwing Key +
  Verdant Psalm (`drops`, `dropMul` in `bossLoot`). Sigils: guardians 35% (`bossRare`).
- Optional save `S.advance {r, c, m, best}` (`Advance.valid`). Art (image model): `art-source/advance/{bg,sigil,title-r1..20}`
  -> `advance-bg`, `advance-titles` (4 x 5 of 720 x 432 painted rank wordmarks), `forge-advSigil` by
  `scripts/build-advance-art.py`; chat preview: STORE.
- Second look (same day, 5 more photos: "Class Advanced" moment, the hero then wears the SR outfit, Boss row "Defeat T18 World
  Boss (0/170)", "+ DEF 2771" floating on Activate): a rank-up plays `advSplash` (full-screen light moment: "Rank Advanced"
  banner, painted rank title, the hero in the new outfit, two fire sweeps, "Tap anywhere to continue (5)" auto-closes) and
  then the result window. Rank outfit (`outfitOf`, `giveOutfit`): Reina gets a theme gown of `gowns` (owned AND worn), a
  painted class the first of its looks it lacks (worn); shown as an SR tile in the rewards box. Boss row counts guardian wins
  of tier >= floor(level / 50) (sum of `S.adventure.clears`, need `bossCount` 2 + r). Each activated Phase 1 row adds
  `rowShare` .1 x r units (shown rising as "+ ATK n" lines, `advFloat`).
- Third look (same day, photos of an account at Lv. 122: R1 needs Lv. 150, "Defeat T3 World Boss 12/14", the stage shows the
  TARGET rank's title and the hero in its reward outfit, "Next turn" also has Pet "can reach Lv. 60 via breakthrough" and Skill
  "dealing 35% more damage"): 28 ranks, `levels` = 150 + 50 x (r - 1) (R16 900, R28 1500); `bossCount` 14 + 10.4 x (r - 1)
  (170 at R16); the stage shows the target rank (title, "R<n>", hero previewed in the rank outfit, `advPreview`); two more
  column lines: Pet = every pet's level cap +`petCapStep` 2 a rank (`Advance.petCap` in `petCapOf`), Skill = burst skill damage
  +`skillStep` 5% a rank (`skillMul` in `battleSkill`). Titles R21-R28 painted too (atlas 4 x 7).
- Fourth look (same day, an account at Lv. 643 stuck at R6 = Lv. 400: the last "Next turn" line is rank-specific, R6 "unlock
  talent system"; home bar "Repel Rat Archer (46/100) · Phase 1/3"): `Advance.unlocks` {6: Star Talents, 16: Mind} replace the
  Skill line for that rank and are REAL gates: `Talents.rankOpen` (points only from R6) and `Mind.rankOpen` (R16 as well as
  Lv. 900); saves that already learned a talent / wear a mind piece keep them. The home bar shows the current task (first open
  Phase 1 row with have/need, the marks, or the Trial) and "R<n> · Phase p/3".

## Level road (2026-12-07, plan step 2)
User: "do it as you see fit, per the plan". Systems open one after another by hero level and rank. `src/unlocks.js` (rules
`Unlocks`, UI below `UNLOCKS_UI`, CSS "Level road" `.ul-*`), loaded after advance.js. Table `Unlocks.list` {id, name, lv, rank?,
screens[], key(s), text}: Fishing 8, Sky Garden 10, Guild 100 (user 2026-12-08; cityGuild / guildQuests / gathering), Companions 15, Sky Contest 25,
Resource Realms 30, Gear Hunt 30, Cloud War 35, Ranking Rush 40, Relics 45, Ancient Titans 800 (user 2026-12-08; was 50 / 200), Wings room 50, Pet Aura 58,
Radiance 62, Soulforge 65, Hallowed Bow 70, Aegis 75, Spirit Dragon 80 (= their material dungeons), Star Talents R6, Mind R16 +
Lv. 900. Placeholders. Dungeons, shops, events and everything else stay open.
- `go(id)` on a locked screen opens the lock card `unlockCard` ("Opens at Lv. N" / "Opens at R6 (Lv. 400)", what it is, Advance /
  Level road); `resumeScreen` never reopens a locked one. `unlockChips()` (after every render and in the Power Up / Claim
  pop-over) puts a padlock chip "🔒Lv.N" on every button whose onclick leads there (go / cityAction / openScreen with the screen
  id, the openers in `UNLOCK_CALLS`, drawer buttons by `data-go`) and drops their "!" / red dot.
- Home announces one newly opened system at a time: "New system!" with Open / Later (`unlockNews`, `Unlocks.fresh`).
- Its Open / Later and the lock card buttons (`.ul-btn`) are plain dark Arial 800 15 px, no text shadow or glow layer (2026-12-11, user: "hard to see, no shadow").
- Level road pop-up `unlockRoad()` (from the lock card and the Advance room's round "Road" button over Stats).
- Grandfathering: the first time a save is read (`Unlocks.st`, at load, start of `render()` and `home()`), what it already used
  (each entry's `key`: s.garden, s.guild, s.compup, s.realms, s.titans, s.wingroom, ...) goes into `old` and stays open; reached
  ones are marked seen. Screens create some keys just by being visited, so the snapshot must come first. Optional save
  `S.unl {old[], seen[]}` (`Unlocks.valid`). Tests set `window.WOW_NO_GATE` (the Level road block turns it off).
- One system every 100 levels (same day, user agreed; "first levels fast, then slower, that is progression"): early ones stay
  dense (Fishing 8 ... Relics 45), then Wings room 100, Guild 100, Pet Aura 300 (Ancient Titans moved to 800), Star Talents R6 (400), Soulforge 500,
  Radiance 600, Hallowed Bow 700, Aegis 800, Mind R16 (900), Spirit Dragon 1000, then the Ascent rooms 1100-1500 (see Ascent rooms). Their
  Material Dungeons open with them (`MatDun.list` open = [L, L+50, L+100, L+150]); Titan summon slots 2 / 3 at Lv. 700 / 800 (user 2026-12-08: after the Titans room opens at Lv. 650 + R11).

Reference Function Preview (2026-12-08, 8 user photos: "many systems, roughly opened at these levels"; ranks match our `levels` = 150 + 50 (r-1), R14 = Lv. 800):
Ancient Titans = its OldGods Lv. 650 + R11 (was 800), Starform and Starmask = its Diviniform / Divine Mask Lv. 800 + R14 (were 150 / 250; their Material
Dungeons open 800 / 850 / 900 / 950), Elemental Shoals hall Lv. 625 (its Element; was 400). Mind Lv. 900 + R16 and Star Talents Lv. 400 + R6 already matched.
Not mapped (no counterpart or kept): Pet Gear / Pet Badge / Reinforce / Ritual / Exalt Gear, Destiny Chess, Exocore, Fane, Soulbound, Exosoul, Equipment Deify,
Crystech, Parasite, Law, Divine Spirit, HolyPlate, Tarot Spread, Ancient Will, Hidden Weapon, Artifact Codex, Magicarpet, Magic Relic.

## Level curve (2026-12-07)
`progression-data.js`: level L -> L+1 costs `need(L)` = 40 + 1.681 L + 0.006926 L² XP (curve 3; user: "at first there was a level push
to about 300, even a competition who gets there first"): totals Lv.100 ~14.6k, Lv.300 ~149k, Lv.900 ~2.4M, Lv.1500 ~9.7M, about 1 day /
10 days / 5 months / 1.8 years at ~15k XP a day (XP rewards unchanged). API: `level(xp)`, `xpAt(L)`, `need(L)`, `into(xp)` {cur, need}.
Older saves keep their level and progress inside it: `WonderProgress.migrate(s)` in `normalizeAdventure`, from the flat 150 a level (no
`xpc`) or the first curve (`xpc` 2, 60 + 5L + 0.002L²); marker `S.xpc = 3` (optional, validated). Tests set levels with
`WonderProgress.xpAt(L)`. Placeholders.

## Shown EXP scale (2026-12-07)
User photos of the reference's EXP bar (Lv. 883 = 242.7Q a level, Lv. 902 = 355.3Q): "by the bar; each level needs more". DISPLAY
only: the save keeps curve-3 units (`S.xp`, pace unchanged). `progression-data.js`: `bigNeed(L)` = 1070 x e^(.866 (L-1)^.537)
(Lv. 1 1.07K, 100 29.18M, 300 114.8B, 883 242.6Q, 902 354.9Q, 1000 2.39Qi), `showXp(n, L)` = n x bigNeed(L) / need(L),
`fmtBig` (K / M / B / T / Q / Qi / Sx), `bar(xp)` {cur, need, pct, text}. `xpFmt(n)` (app.js) at her current level is used by the
Character bar, the home plate, every XP reward tile (bag gains, result windows, dungeons, EXP dungeon, Challenge, Garden,
Gathering, Crownfall, Jungle Trek) and the Journal.

## Ascent rooms (2026-12-07)
User: "let's invent our own, you know the principle, they are all about the same" (systems for Lv. 1100-1500). `src/ascent.js`
(`AscentBase` prototype + `ASCENT` table, UI below `ASCENT_UI`, reuses the Soulforge room look `.wg-* .sf-*` + `as-room`): five rooms
built like Radiance, one per 100 levels on the Level road: Starcrown 1100 (`S.scrown`, ATK / Crit / Accuracy, Crownspire Vault),
Primal Heart 1200 (`S.pheart`, ELEM ATK / DEF / HP, Primal Rift), Spirit Lantern 1300 (`S.slantern`, HP / DEF / Dodge / Crit RES,
Lanternlight Marsh), Astral Grimoire 1400 (`S.grimoire`, ATK / ARP / Crit DMG, Astral Library), Zodiac Wheel 1500 (`S.zodiac`, all
four, Starwheel Observatory). Screens `<key>Room`, openers `<key>RoomOpen(tab, from)`; switch between the five at the bottom.
- One level 0-1000 (essence `<p>Essence` +10 points, `need` 19 + lv), three feeds (plain 10 a level up to 9,999, rare 1 per ten
  levels, +2% room bonus each), five skills at Lv. 10 / 50 / 150 / 300 / 500 (+1 every 50). Morphing: basic look free, SSR x2
  (room dungeon + guardians), UR x2 and MR x1 in the Star Rites `relic` band (`ASCENT.rites`); every star = the activation again,
  1 copy a star, 20 stars (11-20 moons). SSR / UR +5 / +10% room bonus a star, MR ATK / HP Bonus +4.5%.
- Bag items are injected by ascent.js (prefixes cr / ph / ln / gm / zd), Material Dungeons `asc-<key>` (open at the room's level),
  `ASCENT.bonus` in `stats()`, `ASCENT.valid` in `valid()`, Power Up rows, bag cards (`i.asc`). Optional saves
  `{lv, pts, f{}, ms{}, look}`.
- Art (image model): `art-source/ascent/<room>-<look|items|skills>.webp` -> `ascent-<room>-<look>`, `ascent-<room>-skills`, `forge-*`
  by `scripts/build-ascent-art.py`; chat preview: STORE. Placeholders.

## Level test tool (2026-12-07)
Journal (`settings`) has a "Set hero level" panel (`levelToolOn()`, `testSetLevel(n)` in app.js: `S.xp = WonderProgress.xpAt(n)`, 1-1500,
quick buttons Lv. 300 / 900 / 1100 / 1500) to test the rooms behind the Level road. On with `?debug=1`, and in the chat preview (its page
sets `window.WOW_LEVEL_TOOL`, injected by `build-chat-preview.py`; the other `?debug=1` test buttons stay off there).

## Skyward Sprint: race to Lv. 300 (2026-12-07)
`src/levelrace.js` (rules `LevelRace`, UI below `LEVELRACE_UI`, CSS "Skyward Sprint" `.lr-*`), screen `levelRace`, home promo "Sky Sprint"
(`left-race`, in `cityGroups[0]`, drawn only while the race runs or a reward waits; "!" = `LevelRace.due`). A save first seen below
Lv. 300 races `days` 14 UTC days from that day (new heroes in a free slot do); a save already at 300 never races (`done`). Milestones
Lv. 30 / 60 / 100 / 150 / 200 / 250 / 300 (`miles`) claimed by hand. 40 simulated racers (`field`, labelled AI, seeded by the start day,
fast at first like the curve); ranking: finishers at 300 by time, then level, then when it was reached (`better`, `board`). When it ends
`ranks` pay once: prisms at once, items by mail ("Race Marshal", `levelRaceState`). Optional save `S.lrace {start, top, at, fin, got[],
paid, done, due?}` (`LevelRace.valid`). Art (image model) `art-source/race/{bg,left-race}.webp` -> `race-bg`, `left-race` by
`scripts/build-race-art.py`; chat preview: `race-bg` in STORE. Placeholders.

## Gear halls (2026-12-07)
User photos of the reference's six boss halls (World Boss = class gear, Personal Boss = high drop rate, Eternal Abyss = necklace &
amulet, Starfall Maze = set stones, Archaic Wonder = ritual gear, Genesis Ruins = diviniform) and: "then one gear dungeon, then another
and another, now six". Guardian Hunt is the first; five more are Resource Realms entries with `gear: true` (`realms.js`), shown first in
the boss-hall strip (`rlStrip`: Guardian Hunt, the halls by level, the resource realms, Forgotten Realm; a hall not reached yet is a muted
card "🔒Lv.N"). Solo Sanctum Lv. 50 (personal: one boss a run, no respawn timers, its whole reward every run, better quality odds),
Moonless Deep Lv. 100 (Necklaces / Amulets), Starwoven Labyrinth Lv. 200 (set stones of the tier: Aurora < T8, Star < T13, Moon < T17,
Sun), Runebound Vault Lv. 300 (Sealed Rune Caskets), Dawnmind Ruins Lv. 900 (Mind Reliquaries); `Realms.hallOpen`, `halls()`. Their
floors are gear tiers T1-T31 (`gearTiers`): a tier opens at its level (no floor order), four bosses at Lv. tier start + 0 / 10 / 25 / 35
(`gearLv`, `ready`: level decides, not power), names with the hall's `prefix`; first defeat x2 (`beat` per tier kept); gear pieces of
the tier through `WonderGear.addDrop` (`gearRoll`: hall `slots`, `ranks` odds; reward key `gear` = pieces). Entries a day `free` 5 / 3 /
5 / 5 / 6. Second wave (same day, seven more photos: pet gear, totem gear, dragon soul gear, element gear, avatar gear,
parasite material and the three-times-a-week Lost Realm = our Forgotten Realm): six more halls paying OUR systems' materials (`each`
boss): Spirit Pet Haven Lv. 150 (Pet Treats, Badge Ore, star shards), Wildtotem Ruins Lv. 250 (Spirit Dust, Gear Ascension Gems),
Elemental Shoals Lv. 400 (Emberwyrm / Galeray sigils, level by tier), Mirage Gallery Lv. 500 (Relic Dust), Wildheart Isle Lv. 600
(Spirit Embers), Wyrmsoul Ruins Lv. 1000 (Dragon Ascension Stones, Virid / Ocean crystals). Eleven gear halls; the Forgotten Realm card
stands among them at the Titans' level (locked "🔒Lv.200" before). Level road / "New system!" entries `hall-*` (`act` opens the hall). Home "Hunting" now opens Guardian Hunt (the v301
`cityHunting` mock-up is unused). Art (image model) `art-source/realms/{solo,deep,maze,rune,dawn}.webp` -> `realm-<id>` by
`build-realm-art.py`; chat preview: STORE. Placeholders.

Guardian Hunt card in the strip (2026-12-11, user: "why is this window blue?"): it shows the dungeon gate painting `scene-dungeons` like the
other halls (was a blue fill with a pasted boss).

## Synthesize hub (2026-12-08)
User: "Synthesize and Gear Crafting are the same; keep crafting, synthesis is something else." The drawer item "Synthesize" no longer opens
`cityCraft` (Gear Crafting stays in the Bag bar only): it opens `citySynth` (`gear-ui.js`, light room `.sy-*`): four cards, each opening that
system's own synthesis page: Gems (`forgeGo('Gem','Synthesize')`), Pet copies (`petOpen('Synthesize')`), Companion gear (`cuSynthPop`),
Titan runes (`titanOpen('synth')`); red dot on pets / companions when a synthesis is possible. No save fields.

## World Map (2026-12-08)
User photos of the reference's World Map ("it changes nothing, it is just where you stand: to be away from other players, or if the colour of the
place is too bright"). The place pill at the top right of home (`.city-place`, now a button) opens screen `worldMap` (`showWorldMap` in gear-ui.js,
light room, painted island `place-map` with five pins; the hero's face marks the current one). `PLACES`: Sky Garden Lv. 1 (the old garden), Whisperwood
Grove Lv. 15, Amberwatch Fortress Lv. 40, Lantern Bay Lv. 125, Pharos Spire Lv. 250 (hero level; `WOW_NO_GATE` opens all). Tap a pin -> a
light "Notice" card "Go to <place>?" (`placeTap`, `placeGo`), Confirm saves optional `S.place` (id string, validated in `valid()`) and the home
background becomes that painting through the CSS variable `--home-bg` on `.city-hud` (`placeBgStyle`; the soft veil from "Calmer home background"
stays). Home circle (2026-12-12, user circled the hero's feet in Whisperwood Grove: "as if in the air", then "make it part of the background like Sky Garden"): Grove, Fortress and Bay got a flat round stone circle with a gold inlay painted into their pictures (image-model edits, old ones kept as `place-<id>-v1.png`; Spire already had one); the raised `home-dais` picture is no longer drawn. Purely cosmetic. Art (image model, edits of `sunny-garden.webp`): `art-source/places/place-*.png` -> `place-<id>.webp` (1024 x 1536 q93) and
`place-map.webp` (navy cut to alpha) by `scripts/build-places-art.py`; chat preview: `place-*` in `STORE`. Not done: the Elf Broadcast icon was removed
from home the same day (user: "can be removed").

## Achievements (2026-12-10)
User photos of the reference's Achievements tab (Character page: Phase Goal 12/40 with a chest of three prizes, rows "Defeat X ×N
(have/N)" with one small reward and Go, tabs Achievement Points / Growth / Companion / Gear; "tiny rewards to collect over and over, only
a small bonus"). `src/achieve.js` (rules `Achieve`, UI below `ACHIEVE_UI`, CSS "Achievements on the Character page" `.ach-*`), drawn in
`reinaCharacter(true)` (the old four-line records are the fallback); the hero figure and power hide on that tab. 30 achievements in stages:
Activity = lifetime trailTick counts (`Achieve.tick` from `trailTick`: guardians, EXP Forest, realms, material dungeons, arena, contest,
carnage, cloud hunt, summons, pulls, roulette, fishing, harvests, mini game, ally help, guild beast; goals base x `steps` 1 ... 2000, 15
stages), Growth / Companion / Gear read from the save (level, power, rank, titles, garden harvests, pets, deployed pet levels, companion
levels, wings, mounts, worn gear enhance / gem levels / tier, Awaken). Each stage pays 100 Moon Pearls (Growth 10-20 prisms); each claim
= 1 point, every `phaseNeed` 20 points the Phase Goal pays 1,000 pearls + 50 prisms + a Winged Chest. Ready rows first, red dots on
tabs and the Achievements tab. Optional save `S.ach {c, st, pts, ph, seed}` (`Achieve.valid`). Placeholders.
Removed from the UI the same day (user: "Achievements duplicates the Character page, the rewards are insignificant, not needed; put Title
there instead"): the Character page's bottom bar is Character | Title (the Title button left the right column); Title opens the Titles
room, which then shows the same bottom bar (`.tt-cnav`, only when `titleFrom==='character'`). `achieve.js` still counts (harmless) but
nothing draws `achPanel()`. Titles: no "activated / equipped" toasts.
Home title = the painted mark (same day, user: "I chose Swift Harvester but home shows another title; use the beautiful one, smaller"): a
worn title with a painted mark (`Titles.markOrder`) is drawn small above the nameplate (`.np-mark`, 56% of the plate width) and the plate
shows only the name (`.city-np.has-mark`); no worn title = plate text as before. CSS "Worn title on home".

## Premium prizes scale with the player (2026-12-13, economy)
User target "a showpiece must be a big jump against the power of a player at that stage": sim saves of a full free bot (day 7 / 30 / 90) showed an
Elite Sale piece at 1.2-2.5% / 0.4-1.2% / 0.1-0.7% of power, the rite grand wings 6 / 2.3 / 0.95%. Changed (placeholders):
- New stat `finalPercent` "All Stats Bonus": multiplies ATK, DEF and HP after every other bonus (`stats()`, gear-data.js; labels in `labels`,
  `percentKeys`, `RITE_STAT`, `CU_LABEL`, `WG_STAT`). Elite Sale pieces +4 each (`supremeRules.showPct`, not raised by piece tiers), full set +10
  (`setBonus`); Star Rites rite grand wings 18, golden ultra 28, MR grand elf 18, auras / UR skins / Moonwell set wings / UR cloaks / UR trails 5,
  rite SSR mount 2 (repeats still add `dupStep` 20% a star).
- Power formula: DMG Bonus / DMG Reduction count as % of attack / defence+health power (was a flat 20 / 25 a point, so MR relics read weaker than UR).
- `stats(save, extra)` takes extra stats; prize cards (`riteCP`) show the REAL power gain for this hero (`riteCPFixed` outside the game).
Result (piece / full set / grand wings / ultra, % of power, day 7 / 30 / 90): 5-6 / 51 / 22 / 45, 3-4 / 35 / 15 / 28, 2.2-2.9 / 24 / 10.5 / 18.
Probe: `node scripts/sim-economy.mjs --premium=<file with the SAVE line of --save>` (`simPremium` in sim-bot.js; `--stats`, `--pct`, `--wdiff`).
Soulforge relics (UR / MR) are still ~1% (left as they are).

## Level curve 4: slower after Lv. 300 (2026-12-13, economy)
Sim: the full-day bot earned ~25k XP a day at Lv. 300 and ~50k at Lv. 1000 (EXP Forest 300 + 2L, guardians by tier, ~70 Dew of Wisdom a day
from material dungeons), so curve 3 gave Lv. 900 on day 69 and Lv. 1180 on day 120 (the curve's own note aimed at ~5 months / 1.8 years).
`progression-data.js` curve 4: up to Lv. 300 unchanged (the early push, Skyward Sprint), above it `need(L)` x (1 + `LATE_K` 2 x (L - 300) / 600)
(Lv. 900 x3, Lv. 1500 x5; xpCap ~35.7M). Saves keep level and progress (`migrate` reads `xpc` 3 through `need3`; new saves `xpc` 4). Rewards
unchanged. Sim now: full bot Lv. 307 / 536 / 777 / 923 / 982 on day 7 / 30 / 90 / 150 / 180 (Lv. 900 ~day 140); half-day bot Lv. 457 / 690 / 762
on day 30 / 90 / 120. The shown EXP scale (`bigNeed`) is unchanged. Placeholders.

## Start of the game like the reference (2026-12-13)
User photos of a new reference account (Lv. 122, 241k power: home menu, one dungeon "T3 World Boss, Energy 75/75, 3 a boss", Limited
Value Pack, MegaPack, Benefit Gift: Level Gift / Daily Check-in / SVIP Pack, Top-up Accumulation, Advanced Summon). Built:
- Free boss energy by tier: `energyBase(s)` = `ENERGY_ROUNDS` 25 x `bossEnergy(bossTier)`, at most 300 (T1-3 75, T4 150, T5 250, T6+ 300),
  SVIP % on top (`energyCap`). Sim (full bot): Lv. 265 day 7, 332 day 10, 527 day 30 (was 307 / 356 / 536).
- First Top-up (`Topup.first`, EUR 1.09, once ever, payment NOT connected: `firstAsk`, `?debug=1` `firstPay`): Super Rare pet Obsidian Flare
  (d41) + 200 shards (stars 1-4), a 5-Star Pink weapon of her open tier, 120 prisms, 10,000 Moon Pearls, 5 Star Orbs, a Vigor Tonic.
  Home promo "First Top-up" (the pet picture, `cityIcon` 'first') until bought; card `firstPackShow` (CSS "First Top-up offer").
  Optional `S.first` = 1.
- Daily Blessings tab "Level Gift" (first tab): rows Lv. 10 ... 500 (`Blessings.levelGifts`), Claim once a row (`levelGiftClaim`,
  `blessLevel`), red dot on the tab and the home Blessings icon (`levelGiftDue`). Optional `S.lvgift` [levels] (validated in `valid()`).
- Already built before: Daily Check-in (Blessings), SVIP Pack (Patron), Top-up Accumulation (Top-up Fest daily rows), MegaPack (Fest).
  Not built: the reference's Star Diamond Gift codes, Summon guarantees UR / MR. Placeholders.
Three starter packs (same day, user: "three stages EUR 1.09, 5.49, 10.99 to give a new player a start; they keep popping up, sometimes
with a timer like only 30 min"): `Topup.starters` bought in order, each once (`S.first` = stages bought 0-3, validated): 1) EUR 1.09 as above;
2) EUR 5.49: 300 Obsidian Flare shards (stars 5-6), Pink armour + helm, 600 prisms, 30k pearls, 10 orbs, 10 Ascension Shards, Winged Chest;
3) EUR 10.99: Super Rare pet Starborn (d43) whole + 300 shards, Pink bracers / boots / leggings, 1,200 prisms, 50k pearls, 20 orbs, 4 Rebirth
Stones, 6 Star Set Stones. Card `firstPackShow` shows the current stage, three stage chips and "Offer ends in mm:ss" (`firstLeft`: a 30-min
window `FIRST_WIN_MIN` that restarts `FIRST_REST_H` 2 h after it ran out; price never changes); `firstAuto` pops it up on home at most every
`FIRST_POP_MIN` 20 min (localStorage `wow-first-pop` / `wow-first-win`; not with `WOW_NO_GATE`). Home icon caption "Starter Pack" after stage 1.
Pet, mount, elf (same day, user: "1 + 5 + 11 = 17 EUR is like a fee to try the game, then many quit; the most primitive: a pet first, then a
mount, then the elf; without them the first levels are hard"): stage 1 stays the PET pack; stage 2 is the MOUNT pack (Golden Gryphon owned and
chosen to ride, `mountsOwned` / `mountPick`, + 200 Steed Charms, Windbell / Duskglow Fruit 20, Drakeblood 4, 4 Tierstones, Pink armour + helm,
600 prisms, 30k pearls, 10 orbs); stage 3 the ELF pack (Lotus Fairy owned and worn, `companionSkins` "elf:lotus", + 200 Fairy Dew, Stardust /
Mistveil Charms 20, Sunblessed 4, 4 Tierstones, Pink bracers / boots / leggings, 1,200 prisms, 50k pearls, 20 orbs). Gold-line looks only.
Home icon / card titles: First Top-up, Mount Pack, Elf Pack. Notes above about pet shards in stage 2 and Starborn in stage 3 are outdated.

## Economy: bot fixes, Titans x4, minor gacha prizes smaller (2026-12-13)
Sim bot (`scripts/sim-bot.js`): pays Rank Advance marks BEFORE every other gold sink (it spent gold elsewhere and stuck at R10 on Lv. 772, so
Titans, R11, never opened), claims mail every day (Daily Courier, event letters; the box sat full at 30), plays Ancient Titans (`simTitans`:
tomb chests, Forgotten Realm on its evenings, fills the next titan's tablet by backtracking, summons, enhances / tiers placed stones, keeps
40 free stones and smelts the rest) and joins a guild. Probes: `--premium=<save> --parts` (power lost without orbs / auras / skins / rite
wings / all rites / titans), `--premium=<save> --eval=<file>` (any snippet against a save).
Found: Titans kept their Lv. 50 numbers after moving to Lv. 650 + R11 (~2% of power); stone base stats ATK / HP / ARP / DEF / ELEM x4
(`Titans.kinds[].base`, Eye / Wing unchanged) and `baseAtk` 20 -> 80. The 5% All Stats Bonus on MINOR Star Rites prizes (auras, UR elf /
mount / cloak / trail skins, Moonwell set wings; SSR mount 2 -> 1) is 2 now: a free full-day bot piled them up to 66% of power by day 180
and its growth sped up (1.1% a day on day 90, 1.56% on day 180). Grand wings 18 / ultra 28 / MR elf 18 unchanged.
Result (full free bot): day 90 Lv. 767 / 5.7M, day 180 Lv. 964 / 18.6M (was 34.6M), Star Rites 43% of power (was 66%), growth 1.43% a day
on days 80-130, 0.96% on days 170-180. Day 90 profiles: light 2.2M, full 4.8-5.7M, pay (~EUR 230) 9.8M, whale (~EUR 2,700) 17.1M.
Placeholders.

## Economy: weak systems and Soulforge relics (2026-12-13)
User: "подтяни слабые системы и реликвии Soulforge". Measured with the sim (`--eval` probe: % of power per day of farming a room's
material): Radiance .048, Pet Aura .022, Wings .017, Soulforge .008, Hallowed Bow .007. Changed (placeholders):
- Soulforge and Hallowed Bow: `need(lv)` 19 + lv like Radiance / Pet Aura (was 40 + 2 lv), a level ATK 32 / ARP 16 and ATK 32 / ARP 14
  (was 16 / 8 and 16 / 7), Soulforge Hall and Hallowed Grove pay 3 / 5 / 8 / 12 essences (was 2 / 3 / 5 / 8). Now ~.045 / .036.
- Rank Advance: every rank also ATK% / HP Bonus / DEF Bonus +`rankPct` 1 (R13: 8.7% of power, was 3.9%).
- Devour: every Maw level also ATK% / HP / DEF Bonus +`devourPct` .05 (Lv. 200 = +10%; the Maw shows a "Stats Bonus" line).
- Soulforge UR relics All Stats Bonus 2, MR 3 / 3 / 3.5 / 3.5 / 4 / 4.5 / 5 by numeral (+20% a star): one copy is now ~1.9% / ~2.9% of a
  day-90 player's power (was .4 / .65%).
180-day full free bot: Soulforge 10% of power (was 2.6), Hallowed Bow 3.6 (2.0; opens Lv. 700), Rank Advance 7.1 (2.4), Devour 1.8 (.2),
Titans 3.9. Spirit Dragon (Lv. 1000) is not reached in 180 days; per material it is already like Radiance. Star Rites still varies a lot
between runs (43-55% of a free player's power: ~3,300 pulls in 180 days bring ~14 aura copies, ~25 skins, sometimes a grand wing).

## Star Rites: free pulls win little (2026-12-13)
User: "a free player can make a few dozen pulls a rite (prisms from the Boss Roulette, the first ticket packs 50 / 100 / 150); those pulls
win nothing much, a few returns for the next rite". Showpiece bands cut to about a quarter (`Rites.odds` / `oddsBy`): skins .6 -> .15%
(Moonwell .1, Dragon Hoard .2), Moonwell set wings 1.5 -> .3%, Soulforge relics .55 / .65 / .25 / .2 -> .15 / .2 / .1 / .08%, Dragon Hoard
treasure 1.2 -> .5%, Bloom treasure .3 -> .15%; aura .3%, orbs 5%, grand wings, ultra, Dragon Pearl unchanged. The freed share goes to the
common band. 450 pulls now bring about one aura and one or two other showpieces (was ~13). Rite Seals still buy copies.
Boss Roulette (kill milestones): Guardian Hunt hall (home "Hunting"), left column "Boss Roulette"; also the Daily Must-Do row and the Claim pop-over.
Grand prize by luck almost never (same day, user: "free players must not get wings; the wings come at pull 1,800, that is a lot of
prisms"): the random grand band (`wings`: rite grand wings / Dragon Hoard's MR elf) .05 -> .01% in every rite; the pull-1,800 guarantee is
the way to them. A free full-day bot (~3,300 pulls in 180 days) now draws ~.3 grand prizes instead of ~1.7.

## Beginner tips (2026-12-14)
User: "yes, the first hints". `src/tutorial.js` (rules `Tutorial`, UI below `TUTORIAL_UI`, CSS "Beginner tips" `#tutLayer`): Pip, a lantern sprite
(`comp-elf-firefly`), walks a NEW hero through six steps: Hunting -> Proceed Now on the free Try-out -> Auto -> victory -> back home; tap the pet -> Feed;
Upgrade Hall (Got it); Star Rites card -> Free Pull; Daily (Got it); then "Ready to fly!" `resultShow` with Pip's starter gift (2,000 gold, 100 prisms,
2 Oak Chests, 10 Pet Treats). A layer on `document.body` (never inside #stage: some rooms transform it) that never blocks taps: a gold ring around the
button, a hand pointing from the side for buttons near an edge (else from above / below), a bubble (top or bottom, away from the button) with "Got it" /
"Skip tips". Each step names a selector + text per screen (`at`); on another screen it points at the round back button. Hidden while a pop-up is open,
on title / hero select, and under `WOW_NO_GATE`. While it runs, the First Top-up pop-up and "New system!" do not show (`tutActive`). Who gets it: a
save seen for the first time at Lv. <= 3 with no guardian win (`state`); older saves get `{d:1}`. Home drawer "Tips" (Pip's picture) replays them
(`tutRestart`). Optional save `S.tut {s, b{w, pl}}` or `{d:1}` (`Tutorial.valid`). Test: test.mjs "Beginner tips". The Cloud War roads test pins
`cloudCount` 4 (from 2026-12-14 the war size changes every Monday and the test failed on 3-faction weeks).

## Guide handbook (2026-12-14)
User: "like a guide". Home drawer "Guide" (painted open guidebook `drawer-guide`, image model, `art-source/guide/icon.png`, `scripts/build-guide-art.py`)
opens screen `guide` (`src/guide.js`: data `Guide.sections`, UI below `GUIDE_UI`, CSS "Guide handbook" `.gd2-*`; `.gd-` belongs to the Garden).
Seven tabs Battle / Gear / Pets / Companions / Star Rites / Daily / Guild, each a header line and cards (picture, name, 2-3 lines, Go = the
system's own opener string `go`). A card with `u` (a Level road id) that is not open yet keeps its colour with a "🔒 Lv.N" chip and a grey Locked
button; "Level road" opens `unlockRoad()`. Back in a room opened from the Guide returns to it once (`guideRet`, `guideMark`, capture click on
`[data-back]`; `guideLeave` from `openScreen`). No save fields. A new system: add a card to its section. Test: test.mjs "Guide".

## Material page: first clearance free (2026-12-14)
User photos of the reference's Material page ("The first stage clearance does not cost attempts"). `MatDun.raid`: the first win on a
difficulty (no stars yet) spends no attempt and works even with 0 attempts left; the button's caption reads "First clear: free". The Auto
Sweep caption is dark blue (it was white on the light page). Our page already had the rest of the reference layout. Not changed: unlock
levels (reference Shield 420, Dragon 390, Cloak 410; ours Aegis 800, Spirit Dragon 1000, Cloak 30 by the Level road).

## Material dungeon tabs like the reference (2026-12-14)
User circled the reference's dungeon strip (photos): our strip is one light band of equal cells (four in view) with thin dividers, the
chosen cell blue, a red "!" badge where attempts are left, locked dungeons dimmed with "🔒Lv.N". Order = the reference's ten first
(`MAT_TAB_ORDER`: Mount, Wings, Soulforge, Elf, Hallowed Bow, Radiance, Pet Aura, Aegis, Dragon, Cloak), then our own, then Realms;
names `MAT_TAB_NAME`; the chosen tab is scrolled into view (`matStrip` in materials.js, also used by the Realms list in gear-ui.js).
CSS "Material dungeon tabs like the reference's strip".

## Material dungeon purchases by SVIP (2026-12-14)
User: "2 attempts guaranteed; +1 for SVIP 4-6, +2 for SVIP 7-9, +3 for SVIP 10-12". Every material dungeon: 2 free attempts a UTC day;
bought attempts (30 prisms each) only from SVIP 4: `MatDun.buyBase` 0, SVIP perk `matBuy` [0,0,0,0,1,1,1,2,2,2,3] (patron.js). Below SVIP 4
the page reads "Buy from SVIP 4". Our SVIP stops at 10 (= the reference's 10-12 step). Earlier notes ("1 + SVIP perk", "SVIP 5-9 +1") are outdated.

## SVIP 1-15 (2026-12-14)
User: "we could invent VIP 15" (the reference has SVIP 20; free VIP stays 1-10 by Challenge). `Patron.svipSteps` has 15 thresholds (outdated amounts, see below), names Aurora Sovereign (11-13) / Celestial Sovereign (14-15), every `perks`
array 16 values (EXP up to +80%, chests 8, energy +25%, sweeps +5; matBuy 10-12 +3, 13 +4, 14 +5, 15 +6, `MatDun.buyMax` 6), five more Exclusive
packs, daily pack adds a Moon stone from 12 and a Sun stone at 15, SVIP Shop wares ps12-ps14 (need 11 / 13 / 15). The level strip has 15 buttons
in two rows of eight (`ptStrip(..., count)`, CSS "SVIP 1-15"). Code that loops SVIP levels reads `svipSteps.length`. Placeholders.
Thresholds like the reference (same day, user photo of SVIP 9 at 92,055 / 181,760 points): SVIP 9 = 908.20 EUR, SVIP 10 = 1,817.60 EUR, then every level
twice the one before (11 3,635 ... 15 58,163 EUR); 1-8 = 1.09 / 10.99 / 25 / 50 / 100 / 200 / 350 / 600 EUR. EXP Bonus SVIP 9 +55% and Devour +45% as in
the photo (curves reshaped), SVIP 9 pack 1,888 prisms (struck 19,420), later packs shifted up. Points cap 1e8. Free Revival is NOT wanted (user: "hardly anyone uses it").
Not built from the photo: Starfall Maze / Personal Boss / EXP Forest purchase perks.
Own SVIP numbers (same day, user: "the reference hides every level above the next; with 1,817 at SVIP 10 the top could be 10-20 thousand; maybe not 100
points a euro but our own, 135 or 150; think it over yourself"): `perEur` 150, thresholds REPLACE the ones above: SVIP 1-15 = 1.07 / 10.67 / 25 / 50 / 100 /
200 / 350 / 600 / 1,000 / 1,800 / 3,000 / 5,000 / 8,000 / 12,000 / 20,000 EUR (160 ... 3,000,000 points). Every level's card shows "Needs N SVIP points ·
N to go" (`.pt-need`), so the whole ladder is visible.

## EXP Forest purchases (2026-12-14)
User photo of the reference's Team Dungeon -> EXP Forest "Number of purchases" (SVIP 9 0/3 a day -> SVIP 12 4). Our Starlight Sanctuary keeps 2 free
entries a UTC day; bought entries come on top for that day only (unused ones burn at 00:00 UTC): SVIP perk `expBuy` [0,0,0,0,1,1,2,2,3,3,3,3,4,4,4,5] (reference SVIP pages
photographed 2026-11-27: SVIP 4 / 5 +1, SVIP 6 +2, SVIP 9 +3, SVIP 12 +4; user: from SVIP 8 three; SVIP 1-3 none), `EXP_BUY_PRICE` 40 prisms each. `WonderProgress.entries(s)` {free, bought, left}; `S.expDungeon.bought` optional (validated, <= 10);
`consume` allows 2 + bought. UI (exp-dungeon.js): a round "+" beside "n / 2 entries left today" and, with none left, "Buy an entry" open `expBuyPop()`
(same window as the Material dungeons: Spend N prisms, SVIP now -> next, stepper, Upgrade SVIP / Buy Now; `expBuyRule`, `expBuy`). Placeholders.
Not built: the reference's EXP Forest Ticket and "Merge chance".

## Solo Sanctum entries by SVIP (2026-12-14)
The reference's "Personal Boss Times" (SVIP pages photographed 2026-11-27; user: SVIP 6 +1, 7-13 +2, 14 to the top +3) = our Solo Sanctum
(personal gear hall). SVIP perk `soloPlus` [0,0,0,0,1,1,1,2,2,2,2,2,2,2,3,3] adds free entries a UTC day to it (`Realms.freeOf`: a `personal`
realm reads `soloPlus`, the others `realmFree`). SVIP 4-5 +1 from the same photos. Starfall Maze attempts (also on those pages) not built.
Checked in our economy (same day, user: "adapt to our conditions, decide yourself"): sim 90 days, payers buy every EXP Forest entry their SVIP
allows (`sim-bot.js`; `--noexpbuy` to compare). Payer (~EUR 230, SVIP 6, 2 buys): Lv. 825 -> 855, power about the same (8.0M / 7.3M, noise).
Whale (~EUR 2,700, SVIP 10, 3 buys): Lv. 876 -> 967, power 9.2M -> 16.9M (later Level road rooms open sooner); without the buys the whale was
barely ahead of the EUR 230 payer (9.2M vs 8.0M). Kept as it is: the ladder makes big spending count without touching small payers.

## Server level (2026-12-14)
User: in the reference she was one of the top players and even with x2 / x3 EXP boosts she earned very little, while the players behind
her earned much more and caught up: the server has a level cap that moves with its age. `WonderProgress.server(s, now)` in
progression-data.js: every save is its own server, `S.srv` = when it opened (optional ms, `validSrv`); a save seen for the first time is
placed so the server stands at its own level (old saves feel nothing at first; a new hero opens a new server; the Journal level tool
re-anchors it). Server level by days open `SRV_PACE` (Lv. 100 day 1, 285 day 7, 550 day 30, 820 day 90, 1010 day 180, 1500 day 730).
Her level is read as "server days": more than `SRV_GRACE` 1 day ahead = EXP x (1 - .1 per further day), at least x.2; more than 1 day
behind = EXP x (1 + .05 per further day), at most x3. `award` applies it to every EXP gain (on top of all EXP bonuses); the EXP Forest
preview too. HIDDEN everywhere (user 2026-12-14: in the reference nothing explains it, "otherwise the top players stop buying EXP
potions"): the Character page chip of the first build was removed; never show the server level or the rate. Sim, level day 90 / 180: light 731 / 972, half 770 / 996, full 798 / 1012, pay 826 / 1017, whale
833 / 1019 (before, day 90: half 690, full 767-777, pay 855, whale 967); power still follows spending (day 180: light 9.8M, full 31M,
whale 39M). Placeholders.

## EXP Potions (2026-12-14)
User photo of the reference's Spinel Shop (2x EXP Potion 288, 3x EXP Potion 888, unlimited, an hour each; "they cost money"). Bag items
`expPot2` / `expPot3` (kind Potion, icons `forge-expPot2/3`, image model, `art-source/forge/`): using one adds an hour; `S.xpPot {a: ms of x3,
b: ms of x2, at}` (optional, `validPot`), x3 runs first and the x2 clock waits (`WonderProgress.potState / potMul / potUse`, at most 200 hours
stored). `award` multiplies every EXP gain by it, then the server level still applies (the reference's cap is NOT explained anywhere in the
game, user: "otherwise nobody buys the potions"). Bag Use = a toast, no window. Home: chip "3x 1h00" at the bottom of the profile plate
(`xpPotHome`, CSS "EXP Potion timer"). Sold in the General Store, Materials tab, "EXP Potions · no limit" (`Store.potions` 288 / 888 prisms,
`potBuy`, `storePot`). Also: 2x in the Treasure Hunt satchel (weight 2), 3x in the Top-up Fest daily rows from EUR 10.99 (2 from EUR 104.99).
Placeholders.
1.5x EXP Potion (same day, user: "there is also 1.5"): `expPot15` (icon `forge-expPot15`), 3,000 Moon Pearls in the same store row (`Store.potions`
third field 'pearls'), runs after x3 and x2 (`xpPot.c`).
Potions only in the EXP Forest (same day, user photos of the reference's 1.5x / 2x potion cards: "EXP Potions are effective only in the EXP
Forest; potions of different multipliers keep only the last-used one, the same multiplier stacks the duration"): REPLACES the queue above.
`S.xpPot {m, ms, at}` (old {a,b,c} reads as its strongest running potion); `potMul` multiplies only the EXP Forest reward (`endExpDungeon`, the
lobby preview), `award` no longer reads it; another strength replaces the running potion. The EXP Forest lobby shows "2x EXP Forest · 2h 00m".
Final (same day, user: "keep 1.5, 2 and 3, all for prisms; the timer on the main screen where it is seen, not an icon on an icon"): 1.5x
88 / 2x 288 / 3x 888 prisms (`Store.potions`; the pearl price is gone). Home timer is a free-standing pill at the top centre under the
SVIP emblem (`xpPotHome`, `.city-xppot`: tiny pill, 20 px potion, "2x" and a live h:mm:ss clock ticking every second, tap = EXP Forest; user: "small-small, it covered the coins");
the chip on the profile plate is gone.
Docked (same day, user: "not floating in the air, stick it somewhere"): the tiny timer pill sits in the place pill's row ("Sky Garden"), just
left of it (`xpPotDock` measures the place pill after render, fonts and resize); not at the top centre any more.
Moved again (same day, user: "why stick one on another; the bottom right has room"): the timer is in the bottom-right corner, right of the
chat strip (`.city-xppot` right 1.2%, bottom 6.5%); `xpPotDock` is gone.

## Home wallet: our own currencies (2026-12-14)
User: "why crystals? Crystals are my other game; we have our own currency, free and paid". The home wallet showed wishes and prisms with the
reference-style crystal pictures `hud-gems` / `hud-prisms`. Now: Moon Pearls (free, quests; `ui-pearl`, blue pill `.cw-free`) and Prisms (paid,
`ui-prism`, pink pill `button.cw-paid` with a gold "+" that opens the Prism Bazaar). The place ("Sky Garden") is a green map tag with the
`place-map` icon in its OLD spot under the wallet (user: "it is the mini-map: where Reina is now"; a move left of the wallet was undone). CSS "Home wallet = our own currencies".

## Our prism everywhere (2026-12-14)
User: "put our prism instead of the crystals everywhere". Every place that showed prisms with the old crystal cell of `ui-icons`
(`uiIcon('crystals')`: room wallets, prices, rewards, Star Rites, Secret Shop, Store, Summon, Vow `hud-prisms`, the app header wallet,
the Prism Bazaar tab) now uses `uiIcon('prism')` = the same `gpt-icon` box with the painted `ui-prism` picture (CSS "Our prism everywhere"),
so each room's icon sizing still applies. `uiIcon('crystals')` stays only for real crystal materials (Challenge essence / crystals, Realms
synthesis stone, `statIcon`). New prism prices / wallets: use `uiIcon('prism')` (or `prismIcon()` for an `<img>`).

## Chat preview loads pictures lazily (2026-12-14)
User: "the iPad reloads; make the pictures load when you enter". The chat preview used to start by loading ~105 MB of pack-*.js
(data URIs of gear, familiars, guardians, hairs, icons, wings, Star Rites, hud / left / forge icons ...), all held in memory at once.
`build-chat-preview.py` now sends every PACKS family (except fish: the asset store refuses AVIF, so pack-fish.js stays, 2.7 MB) to
the artifact's asset store, one file each; `pack-store.js` maps each path to its `/_blob/` url, so a picture is fetched only when a
screen shows it. Version: 498 files, 156 MB (was 511, 258 MB); local test with a fake `/_blob/` server: JS heap ~31 MB after home.
New art in those families: the build lists it in assets-todo.json (upload with asset: true, record in chat-assets.json; the upload
results are also in the session transcript), as for STORE.

## Wishes retired, Moon Pearls instead (2026-12-14)
User: "remove wishes, move everything to Moon Pearls". The third currency Wishes (`S.tickets`, pink orb) is gone from the UI: three currencies
are left (gold, Moon Pearls free, prisms paid). Every wishes reward now pays Moon Pearls at 5 wishes = 1 pearl (`gain(g,t,x)` adds `t` to
`S.pearls`; reward numbers divided by 5: dungeon guardians `GUARDIAN_PAY.wishes` [1.6, .06] (added to the victory window's pearl tile), spar 6,
Castle Defense 80, Dragon Merge up to 60 + 20, Crownfall 17, Jungle Trek dragon 4 a chest, guild red envelopes kind 'pearls'). Basic Summon
costs a Wish Ticket or 10 Moon Pearls (`summonWells.basic.unit` 10, `summonPay` -> {pearls}); the Wish Ticket used from the bag gives 10 pearls;
Wish Garden (pearl-entry realm) pays Wish Tickets. Saved wishes become pearls once on load (`wishesToPearls`, `WISH_PEARL` 5, in
`normalizeAdventure`); `tickets` stays in saves at 0. The old Wishing Tree screen (`wish`, `roll`) is unreachable (More tile, sub-tab and
"Make a wish" removed; a saved `wish` screen opens home). Icon `uiIcon('pearl')`. Placeholders.

## Economy: pets and the pearl summon (2026-12-14)
After Wishes became Moon Pearls, Basic Summon at 10 pearls allowed ~900 draws a day (pearls ~9k a day): `summonWells.basic.unit` 200
(Wish Ticket = one draw = 200 pearls when used). The sim bot never summoned, starred or deployed pets (so pets looked like ~1% of
power): it now hatches eggs, Basic-summons (Wish Tickets, then pearls: light 5 / half 10 / full 20 a day, payers 80, whale 400),
uses Star Orbs, stars every pet, deploys the strongest in the team + assist slots, and drinks Vigor Tonics (~8 a day from many small
sources) on more guardians. Free players then maxed pet stars by day 90 (avg 5.3 / 6), so stars cost `petStarShards` 50 / 100 / 150 /
200 / 250 / 300 (was 20 ... 120), each star +`PET_STAR_PCT` 10% pet ATK, pets lend `PET_LEND` 3 (was 4); the first starter pack gives
500 shards (stars 1-4). Sim day 90: light Lv. 732 / 4.1M, full 820 / 8.4M, pay (EUR 228) 838 / 15.9M, whale (EUR 2,682) 840 / 22.9M;
pets 26-35% of power (more for payers), companions 22-34, gear 28-34. Pearls still pile (full ~600k on day 90). Placeholders.

## Economy: Vigor Tonics (2026-12-14)
User: "дальше по экономике, тоники". Tonics (+20 boss energy back, at most what was spent today) came ~8 a day, almost all from the Oak
Chest's random pick (a third of Oak Chests, one per guardian win): about +50% guardians a day for a player who drinks them. The Oak Chest
pick is now Gold or an XP item only (`chest1.pick` ['exp1','gold1']). Tonics stay a small top-up from the deliberate sources: Daily
Blessings rows, General Store (1,200 gold, 2 a day; weekly free gift), Star Rites Ordinary tier, SVIP Shop ps8, Treasure Hunt satchel,
the Lv. 20 Level Gift and the first starter pack (about one a day for a full-day player). Sim 30 days (full bot): stam income 8.1 -> ~0 a
day for the bot, Lv. 535 / 2.3M (was 556 / 2.5M with tonics). Placeholders.

## Economy: growth after day 90 (2026-12-14)
Sim 180 days (level d90 / d180, power d90 / d180, growth % a day on days 90-120 / 150-180): light 733 / 972, 4.1M / 12.2M, 1.44 / 1.08; full
798 / 1012, 7.5M / 25.2M, 1.68 / 1.16; pay (EUR 457) 826 / 1017, 11.5M / 35.1M, 1.47 / 1.15; whale (EUR 5,363) 833 / 1019, 14.6M / 55.2M,
1.94 / 1.38. Late growth is ~1.1-1.4% a day and falling (target 0.7% is for a 7-billion player); it comes from level-gated rooms opening
(Starmask Lv. 800, Ascent rooms from Lv. 1100 still ahead). The paid lead shrinks with time (pay / full 1.5x on day 90, 1.4x on day 180;
whale 1.9x / 2.2x) because the server level evens out levels. General Store Materials now also sell Starmask stones (mkStone1 / 2), Starform
draughts (frmDawn / Moon) and Bloom nectars (vnDew / vnBloom), appended to `Store.mats`; the sim's payers buy the list from the end (late
items first). Effect on power is small (+0-12%). Not changed: room numbers. Placeholders.
Correction (2026-12-15): the shrinking paid lead was a sim error: the bot never spent Moon Pearls (whale 23.6M, payer 2.4M, full 0.9M unspent
on day 180). The bot now swaps pearls above a 50k reserve for rite tickets (`SIM_PEARL_KEEP`, `--noswap` to compare; Prism Bazaar swap, 100
pearls a ticket, unlimited). Day 90 / 180 power: full 8.0M / 26.0M, pay 18.4M / 55.9M (2.3x / 2.15x full), whale 21.3M / 79.9M (2.7x / 3.1x);
Star Rites = 29% of a full free player's power, 57% of the payer's, 61% of the whale's; full free ~65-90 pulls a rite. Growth on days 150-180:
full 1.2%, pay 1.1%, whale 1.5% a day. No game numbers changed.

## Economy: systems the bot skipped, Mind x3 (2026-12-15)
The sim bot now also activates titles, claims free VIP, signs / donates in the guild and learns the Academy, raises Starlight Grace with
sigils (payers) and plays Mind (reliquaries, pearl market, Quick Equip, smelt, Advance, Tempering, Enhance). 180 days, % of power on day 180:
Starlight Grace 15% of a EUR 457 payer (real-money sigils; left as it is), guild Academy 1%, titles ~0, free VIP ~0, Mind 1.1% about 40 days
after it opens (Lv. 900 + R16). Mind raised: flat base x4 (ATK / ARP / DEF 216, HP 4,320), Perfect lines and set bonuses x3 (ATK% .54,
ARP / DEF Bonus 1.08, sets 1.23 / .72 / 1.71 and .9 / 1.2): the same day-180 save reads 3.4% (about Spirit Dragon's share after its first
days). Placeholders.
Guild Academy and titles a little stronger (same day, user: "давай чуть усилим"): Academy cost 100 -> 40 x (level + 1) contribution, steps x1.5
(ATK 60, HP 600, ARP 18, DEF 45, ATK% / HP / DEF Bonus .75, DMG Bonus .45, ELEM 30; Dodge / Accuracy unchanged); every activated title adds
All Stats Bonus +`Titles.allPct` .3% (row "All Stats" in the Titles room). Day-180 save: guild ~3% of power (was 1.3), titles 1.7% (was 0.4).

## Economy: PvP and faction modes in the sim, Starmask halved, Cloud Shop (2026-12-15)
User: "просмотреть пункт 2" (systems the bot did not play). The sim bot now plays Sky Arena (all attempts, weakest rival, Honor Shop), Cloud War
(1,200 Carnage on defenders with their drops, Point Rewards, ownership chests of six held cities a few rounds a day, Cloud Shop), Sky Contest
(Totem War x2, Storm Brawl x2, Shadow Hunt + damage rewards, Contest Shop), Cloud Hunt and the Guild Beast (+ Guild Shop). Their share of power
is small (light bot +6% on day 180, mostly Arena Moon Pearls -> rite tickets). Found and changed:
- Starmask gave 18-19% of power 90 days after it opened (twice the other rooms): every mask stat x `Starmask.statMul` .5 (activation, levels,
  cultivation; test.mjs checks the photo numbers with statMul 1). Same day-180 save: 10.5%.
- Cloud Tokens piled (100k unspent after 180 days): Cloud Shop has six more weekly wares (Ascension Shard 300 x5, Awakening Crystal 250 x5,
  Evolution Ore 150 x10, Enchant Scroll 120 x10, Relic Dust 60 x20, Seeker's Compass 400 x3); a 60-day run now ends with ~350 tokens.
- Sky Arena: the AI field's power was fixed to her power at first entry, so a growing player was No.1 within weeks for good. Now the field's
  base never drops below `Ladder.fieldShare` .6 of `typicalAt(server day)` (power of a full-day free player by server day, table `typical`
  from the sim, +0.8% a day after day 180). Day 90: light bot No.633, full No.387, payer (~EUR 230) No.96; No.1 needs ~4x the typical power.
  A weekly season reset (half the points) was tried and dropped: everyone stuck near No.1160 whatever their power. Rules pop-up says the field grows.
- Star Talents ~13% of power at Lv. 1000 (left as it is). Placeholders.

## Wardrobe check (2026-12-15, user: "пункт 3")
Rendered 36 random combinations (dress, hair, bow, wings, cloak / back / tail) standing, 12 riding (random mounts) and 12 in the shooting pose, with
close-ups of hands, neck and feet: nothing sticks out, the fists hold the bows, wings start at the shoulder blades, no gaps at collars or boots.
Sheets `docs/wardrobe-review/check7-*.jpg`. Nothing changed.

## iPad check (2026-12-15, user: "проверку превью на iPad")
Every screen (90) opened on a day-90 sim save at 820 x 1180 and 590 x 690 (Playwright crawler in session scratch `/tmp/claude-0/ipad/`), every
visible button tapped, the suspicious ones tapped again by touch with a cover check. No page errors, no broken pictures, no horizontal overflow, no
covered buttons. Fixed:
- SAVES WERE THROWN AWAY: `validShopWeek` allowed only lowercase ware ids, so buying Ascension Shard / Relic Dust in the Contest or Cloud Shop
  (`contest:ascendShard`) made the whole save invalid on the next load (fresh hero). The id pattern takes capitals now, and `repairSave(v)`
  (app.js) keeps every field that passes and drops only the failing ones (start-up, the db copy, hero switch, Import save; the original is kept
  under `wow-save-v1-broken`). Import save accepts files up to 400 KB (was 30 KB; a late save is ~46 KB).
- Spirit Dragon, Pet Aura, Radiance, Starform, Wonder Bloom, Starmask and the five Ascent rooms showed the old app header (logo, wallet) over their
  own top bar: CSS "Full-screen upgrade rooms" (Ascent screens are crownRoom / heartRoom / lanternRoom / tomeRoom / zodiacRoom).
- Starcrown and Zodiac Wheel skill icons were one big disc + a tiny strip (the discs touch in the source): `build-ascent-art.py` cuts a row of five
  equal discs when the column split finds fewer.
- A tap on a material tile with 0 in the bag did nothing: `bagOpen` shows the item card (what it is, where it comes from).
- Character page showed flat stats with decimals (ARP 65013.49): flat stats are rounded (`heroStatValue`).
- Gear item dialog: a tap on the card threw when `#gearSections` was missing (guarded).
- Treasure Hunt: the see-through top / bottom bars caught taps meant for the board tiles under them (`pointer-events` only on their children), and
  the "?" ran off the right edge at 820 px: it sits in the top bar now, the bottom tools are narrower on tall screens.

## Twin Mirage (2026-12-15, user photos of the reference's Gameplay -> Team Dungeon -> Synchronized Illusion)
`src/mirage.js` (rules `Mirage`, UI below `MIRAGE_UI`, CSS "Twin Mirage" `.tm-*`, `.td2-*`), screen `mirage`. Gameplay -> Team Dungeon is now two
cards (`teamDungeonList`): EXP Forest and Twin Mirage. A small daily team dungeon for two: the hero and an AI partner
(`Mirage.mates`: ANY social folk, the Blossom Vow partner first; user 2026-12-15: two girlfriends or two friends may team up as well, it is a
partnership, not a wedding; My Team pop-up picks one, `S.mirage.mate`). Team Challenge: "enter when
both agree" card (partner accepts by himself), a ~10 s auto fight against a mirage boss (guardian art, Lv. hero + 3, no Skip), then the pick of a
Heart / Flower / Ring (9 s, then random): the same pick as the partner ("Hearts in Tune") doubles the rewards. Chance the partner picks
the same = 34% + 6% a heart of intimacy (+10% for the Blossom Vow partner), at most 80%, seeded by day + run (`Mirage.run`). Rewards a run: 5 Mirage
Shards (bag item `mirShard`), 8 Heart Crystals and 5 Red Roses (into the Blossom Vow pouch), intimacy +20 (+20 more in tune). 1 free run a UTC day,
then one extra entry from EACH side (user): hers for 20 prisms (`buy`), the partner's (`mateBuy`) a gift once they share 3 hearts, else 40 prisms; 3 at most. Heart Sync tab: one level 0-300 for Mirage Shards (10 + level each), a level ATK 30, HP 600, DEF 15, ATK / HP
Bonus +0.04% (`Mirage.bonus` in `stats()`). Level road Lv. 200 (`mirage`), Daily Must-Do row (1 run = 10 activity), Guide card (Daily). Optional save
`S.mirage {day, used, bought, pb, mate, lv, runs, tune}` (`Mirage.valid`; `read()` never creates it). Art (image model) `art-source/mirage/{bg,shard}.png`
-> `mirage-bg`, `forge-mirShard` by `scripts/build-mirage-art.py`. Placeholders.

## Star Pact (2026-12-15, user photos of the reference's couple system: "not a wedding; any two, two girlfriends or two friends; matching outfits, not lavish white dresses; it gives little power, one more daily item")
`src/pact.js` (rules `Pact`, UI below `PACT_UI`, CSS "Star Pact" `.pc-*`), screen `pact`, home drawer "Star Pact" (`drawer-pact`), Level road Lv. 200, Guide card (Daily).
Partner: any AI adventurer with 3+ hearts, or one of her OWN other heroes (roster slot `hero<i>`, she plays for two; each hero's pact lives in its own save).
Three rites like the reference's three ceremonies, each once per pact (the first forms the pact): Lantern Rite 99,999 Moon Pearls, Starlight Rite 999 prisms,
Moonlit Grand Rite 1,314 prisms; they pay an SR union outfit (Lantern Promise `pactlantern` / Moonlit Accord `pactmoon`; a second copy = tier, up to 5,
+50% of the first copy's stats each), Love Lock EXP (300 / 999 / 1,314), Union Coins and gifts; the two paid rites play a lantern ceremony moment.
Union Bonus = the reference's Marriage Bonus: Love Lock (Blossom Vow, `Vow.lockMax` now 100) in ten stages of 10 levels; a finished stage adds ATK / HP / ARP / DEF
Bonus .05 ... .14%, only while the pact holds. Union chest every 3 days, anniversary gift every 30 days, Union Store (coins, weekly limits: roses, rings, boxes, crystals,
Mirage Shards, outfit copies). Twin Mirage pays 5 Union Coins a run in a pact (10 with the pact partner, who also comes first in its team list).
Ending a pact keeps outfits, titles and coins. Three Romance titles with painted marks (`pactkindred`, `pactstarbound`, `pactaccord`; title-marks atlas 4 x 7).
Outfits: Reina's are wardrobe dresses (painted on base-v2, mounted and shooting paintings; `PACT_LOOKS` in app.js: never sold for gold, "Star Pact outfit" note,
SR cards, not in Apparel); every painted class has both as looks (`pact: true` in its LOOKS list, fight sheets `<art>-fights-200`, riders `<art>-riders-200`).
Art: image model; `scripts/build-pact-art.py` (pact-bg, pact-icons 3 x 1: coin, chest, gift; drawer-pact). Optional save `S.pact {p, at, done[], chest, coin,
own{}, wk, b{}, ann, n, fest}` (`Pact.valid`). Blossom Vow's own partner is still the other sex (not changed). Placeholders.
Lantern Festival (same day, user photo of the reference's "Hold a Wedding Ceremony in Imperial City": fireworks, flower rain, red envelopes raise a heat gauge, prizes at
520 / 1314 / 3344, Reserve Now / Maybe Later): after the first rite (or from the Pact page's Festival button) an optional 60 s celebration once per pact (`Pact.fest`):
six AI guests add 18 Joy a second, her Fireworks (20,000 gold) / Petal Rain (20 prisms) / Lantern Envelope (60 prisms) add 120 / 260 / 520 (5 / 5 / 3 times); goals pay
roses, rings, boxes, crystals, Union Coins (`festAct`, `festEnd`, `S.pact.fest` = the Joy reached; ending the pact clears it).
Renamed "Friendship" in the game (same day, user: "not wedding; union or friendship, friendship is good"; code ids `Pact`, `pact`, `S.pact` stay): ribbon, buttons
("Become friends", "End the friendship"), Friendship Bonus / Store / Coins / chest. Four friendship stages (`Pact.fstages`, user: "stage 1, 2, 3, 4, an outfit each"):
New Friends (the friendship), Good Friends (Love Lock 20 + 7 days), Close Friends (45 + 21 days, outfit Blossom Picnic `pactpicnic`), Best Friends (75 + 45 days, outfit
Twin Comet `pactcomet`), claimed by hand in the Bonus tab (`stageClaim`, `S.pact.sg`); the Together bonus (user: "in other games two partners together are 5-10%
stronger") = All Stats +1 / 2 / 3 / 5% (`finalPercent`) of the stage reached, while the friendship holds. Four outfits now, every class has all four (fights / riders 200+).
Friendship Pups in the Sky Garden (user: "with a union you could keep one or two dogs in the garden"): Lumi (harvests +5%) and Comet (orders +5%), `Garden.petsList`
`pupl` / `pupc` with `pact: true`: free to adopt only in a friendship, always out, not counted in `outMax` (`Garden.outCount`), perks and pictures only while it holds.
Drawer, Level road, Guide card, titles' "how", class Fashion button and the outfit notes say "Friendship" too (2026-12-15, user); only code ids keep "pact".
iPad check (2026-12-15, 820 x 1180 and 1024 x 1366): `modal()` now clears ALL classes of `#modal` (`className=''`); the "New system!" card's
`ul-mpop` (380 px) and ~40 other room classes leaked into later pop-ups. CSS "Friendship on the iPad": the top bar keeps "?" on screen (ribbon
`flex:none`, wallet pills shrink), readable festival timer and outfit-card stat labels, bigger partner list (54 px faces, 18 / 14 px text), the
partner figure no larger than the hero on the main page, the festival and the rite ceremony (grid rows 100%).
Friendship ceremony (2026-12-15, user: "the ceremony is a union in friendship, especially the paid one"): the overlay reads "Friendship Lantern"
(free rite) / "Friendship Ceremony" (Starlight) / "Grand Friendship Ceremony" (Moonlit, more lanterns, fireworks, petals, 6.5 s) with the rite
name under it, a glowing friendship star between the two and a pledge card "<her> ✦ <partner>" + the rite's `pledge` (`Pact.rites[].pledge`);
the result reads "Friends forever!" after a paid rite; kickers use ✦ instead of ♥. CSS "Friendship ceremony".
Fireworks visible (2026-12-15, user picked "make the grand ceremony's fireworks brighter"): `pcFireworks(n, start)` (pact.js) = a rising light
streak, then a burst of two rings of saturated sparks (box-shadows in vmin, colours `PC_FW_COL`) with a white ring and a flash, CSS drop-shadow glow;
9 + 5 bursts one after another, all in the sky above the heads (top 14-23%). CSS "Friendship fireworks"; the old `.pc-cfw` dots are hidden.
Hero Family (2026-12-18, user: "you play for two, even three: the system must reward it, not a 7-day cooldown"; chose both offers): a friendship with
one of her OWN heroes pays Friendship Coins of the rites, the friendship chest, the anniversary gift, stage coins, Lantern Festival gifts and Twin Mirage
coins x`Pact.heroMul` 2 (`Pact.mul`), and gives All Stats +`familyPct` 1% per hero on the roster (2-3, `Pact.family` / `familyStats` in `Pact.bonus`;
`Pact.heroN` is set by heroes.js `heroRoster` / `heroCountSync` / `heroRosterSave`, never read from the roster inside `stats()`). Partner line "Your hero ·
Hero Family +N%", a Hero Family card at the top of the Bonus tab (`pcFamilyCard`, explains the offer with an AI friend), rules paragraph. No cooldown after
ending a friendship (a new one can start at once).
Friendship Exchange (2026-12-17, user: "one does not need it, the other does; I play two heroes and one keeps giving to the other so it grows faster"):
tab "Exchange" in the Friendship room (`pcExchangeView`, CSS "Friendship Exchange" `.pc-ex*`). With one of her own heroes as the partner she sends
parcels of bag materials (`Pact.send`, `exDaily` 5 a UTC day, any amount of one item each, a stepper pop-up); they wait in the shared roster post
`wow-roster-v1.post {slot: [{id, n, from, at}]}` (`postAdd`, `exPostMax` 60) and that hero collects them in the same tab (`postTake`, "Parcels for you",
red dot on the tab). Paid showpieces never travel (`exBlock`: Muse cards, EXP potions, Dreamland Stone, MR cloak / back items, Super Ticket, key packs).
Items leave the bag directly (no Ranking Rush count). With an AI friend: `exTrades` 3 daily swaps seeded by day + partner (`offers`: give n of what the
friend needs, get n of another material, n 5-20, `trade` once each). Optional `S.pact.ex {d, n, t[]}` (validated). Other real players: none (all AI).
Placeholders.
Male classes on the iPad (2026-12-15, user: "check Friendship for the male classes"): the whole flow (partner, three rites and ceremonies,
festival, stages, store, outfit card, garden pups, titles, home in the outfits, riding, ending) run as Saber (with an AI man), Assassin (with an
AI woman) and Paladin (with her own Reina) at 820 x 1180 / 1024 x 1366: no errors, nothing off screen or covered. Fixed: for a painted class
every outfit tile showed the same face (`<art>-face-<id>` crops only the head); tiles now show the look itself head to knees (`img.pc-look`).

## Economy: one year (2026-12-15, sim 365 days)
Level / power on day 365: light 1206 / 52M, full 1224 / 115M, pay (~EUR 930) 1226 / 202M, whale (~EUR 10,900) 1226 / 314M; growth ~0.7% a
day on days 240-270, ~0.48% on days 335-365 in every profile. Found and changed (placeholders):
- The sim bot never fed the Ascent rooms or lit their looks (`simTry('ascent')` now does both).
- Aegis maxed at Lv. 1000 by day ~270 (~6.5 levels a day, other rooms ~1.2) and was 21% of power: Aegis Bastion pays 8 / 14 / 22 / 32
  essences a run (was 20 / 35 / 55 / 80). Now ~10%.
- Late rooms had Radiance-scale numbers although they open when the hero is many times stronger: Spirit Dragon flat stats x3 (level,
  crystals, UR looks; SP looks unchanged), Ascent rooms flat stats x`ASCENT.mul` crown 4 / heart 5 / lantern 6 / tome 7 / zodiac 8 (level,
  feeds, looks; percent lines unchanged). Day 365 (full bot): Spirit Dragon 5.6% of power (was 1.7), Ascent 9.4% (was 0.3).
- Still open: a free full-day player keeps ~115k prisms unspent after a year (Boss Roulette 264 a day; the bot buys no ticket packs),
  Radiant Spire / Aegis SSR copies pile past 20 stars.

## Spare look copies dismantle (2026-12-15, economy)
One-year sim: SSR / UR copies of the room looks (Wings, Soulforge, Hallowed Bow, Aegis, Spirit Dragon, Pet Aura, Radiance, Ascent rooms)
piled up past the top star (200-300 each). `Spares` (end of `src/ascent.js`, rules only): a copy beyond what the look still needs for its
last star is spare; the bag item card shows "Dismantle ×n · +N <essence>" (`bagSpareBtn`, `bagSpareGo` in gear-ui.js), paying the room's
essence at `Spares.pts` SSR 200 / UR 600 / MR 1500 Blessing Points a copy (whole essences by the room's `essPts`; Dragon stones are 300).
The sim bot dismantles spares daily. 365-day full bot: no copy piles left, room essence spent, power 130M (was 115M, Star Rites varies).
No save fields. Placeholders.
Free prisms (same day): the ~115k unspent prisms of a free full-day bot after a year are the bot's habit (it buys no ticket packs). With
`--packs` (prisms on the Secret Shop ticket packs) the same bot ends the year with ~150 prisms, ~180 pulls a rite (was ~75) and 178M power
(was 130M). No game change: a real player spends them.

## Power scale (2026-12-16, plan steps 1-3)
User (photo of the reference home: 9,914,713,546 power at Lv. 919, SVIP9): "the game is built on power growing every day; if it does not
grow by the evening, it is boring" (yesterday she gained ~200M at ~10B). RULE: power must visibly grow every day, and every opponent
follows one scale, so a player can neither fail to hurt a boss nor kill it in one blow.
- `WonderScale` (progression-data.js): table `T` of what a full-day free player has at each hero level (sim 2026-12-16: ATK, HP, DEF,
  ELEM DEF, raw power), `at(L, key)`, `power(L)`, `foe(L, f, secs)` = opponent HP / attack / power at strength f (1 = an on-curve hero;
  hp = `dps` 10 x ATK x secs x f, a normal blow `blow` 10% of her HP after DEF, `special` cancels her ELEM DEF on power strikes).
- Shown power = stat formula x `WonderScale.mul` 40 (`stats().power`, gear / room / title / titan / companion / rite CP functions):
  ~27M a week, ~100M a month, ~390M on day 90 for a full-day player (the reference's order). Stats themselves are unchanged.
- Dungeon guardians (`battleEnemy`): `WonderScale.foe(recommended level, DUNGEON_FOE_F[slot] .55 / .8 / 1 / 1.15 / 1.3, DUNGEON_SECS 8 / 10 / 16)`,
  blows x `DUNGEON_BLOW` .75 / 1 / 1.3; EXP Forest f .8 at her level; spars f .9. Measured in game time (headless pages run the clock at
  half speed): on-curve hero vs f 1 ~39 s, 70% HP left; vs f 1.3 ~56 s, 44% left; a light player (~.66 of the curve) wins f .55 / .8 / 1
  with 86 / 71 / 41% left. Was: guardians 600-5,000 HP against an ATK of hundreds of thousands (one blow).
- Stuns no longer stack into a stun-lock: `stunFoe(g, secs)` (world.js) with `STUN_IMMUNE` 4 s after each stun (pets' Stunning Bash,
  Star Talents, skills, Tail Whip); before, guardians struck 4-5 times a fight.
- Power needs = share of `WonderScale.power(level)`: Resource Realms / gear halls `needF` .75 (boss level), Material Dungeons `needF` .75
  (difficulty's open level), Challenge stage i `.8 x power(10 + 3.5 i)`, Rank Advance `cpF` .6 (Trial x1.15), Sky Arena typical power =
  power(server level), AI guildmates .5-1.3x power(her level), Guild Beast HP (10 + 2 x guild level) x max(curve, her power), old AI
  adventurers x40. Achievement power goals 200K ... 10B. 10+ digit power on the home plate gets a smaller font (`pf2-long`).
- Next (step 4): steeper growth after the first month (target ~3B free / ~10B SVIP9 at Lv. 900), and growth every day.
- Cloud War fight length by power (2026-12-16, user: in the reference a hero below ~150-300M power takes minutes per defender, above that
  everyone takes about the same time, so a 10B player cannot take every boss): `cloudFightSecs(role)` (gear-ui.js) = CLOUD_FIGHT x
  (even / her power), x1 ... x`CLOUD_SLOW_MAX` 4, even = `CLOUD_EVEN` Guard .06 / Elite .08 / Boss .1 of `WonderScale.power(server level)`.
- Daily growth rule refined (user): it is for ENGAGED players (all quests, dungeons, dailies, spending) - their power must be visibly
  higher by the evening; a player who does a couple of quests may grow slowly. Power is built from MANY small stat gains (+400, +800,
  +1,200 ...); no single copy or pair of wings makes a hero strong on its own.

## Power growth (2026-12-16, plan step 4)
User agreed (targets: engaged player ~2-3% more power a day, many small gains, payers 2-3x). Level gains GROW with the level, like the
reference's Aegis: `WonderScale.grow(n)` = n + G n(n+1)/2, G .015 (`lvAdd` for flat keys only; percents stay linear). Used by every room's
level stats (Wings, Soulforge, Hallowed Bow, Spirit Dragon, Pet Aura, Radiance, Starform, Wonder Bloom, Ascent; Aegis keeps its own step),
companion growth points (`bonuses()`, `CompUp.slot/bonus`), pet ATK per level (`petAttack`) and gear enhancement (`detail`). Gear base past T8
x`gearTierGrow` 1.15 a tier (was +.4: T19 16.8, T31 89). Feed limits x3: Skyhawk Feather / Valiant Knight Soul 12 a level, Ocean / Meteor /
Fallen / Waken 30 a level, Virid / Tidal 60 a tier, companion level feeds 6 a level. Sim, full free / light (shown power): day 30 132M / 62M,
day 90 0.7B / 0.28B, day 180 2.3B / 0.95B, day 365 9.0B / 4.4B; whale (~EUR 4,100) day 120 3.2B; growth > 1% a day to ~day 240 (was ~0.5% at
the year's end). `WonderScale.T` rebuilt from that full run. Hero damage grows faster than her ATK (pets, elf, companions), so foe HP uses
`dpsAt(L)` (measured: x10 ATK to Lv. 567, x22 at 827, x44 at 1018, x140 at 1223): on-curve hero ~30-35 s at f 1; a light player (0.6 of the
curve) ~2 min. Placeholders.
Weaker heroes fight shorter (2026-12-16, user: "2 min is too long"): guardian / EXP Forest / spar health x (her power / curve power at the
foe's level)^`FOE_WEAK_EXP` 2.5, at least `FOE_WEAK_MIN` .2 (`foeWeakMul`, world.js; stronger heroes unchanged). Then (user: "a minute at most"):
a light day-90 player (0.6 of the curve) 31 / 45 / 52 / 52 / 57 s for f .55 / .8 / 1 / 1.15 / 1.3 (was ~2 min at f 1); on-curve ~30 s, f 1.3 too.

## Settings window (2026-12-16)
User photos of the reference's Character page Settings (tabs Basic / Visual quality / Autoplay / Switch Language). The Character page's Settings button
opens `settingsOpen(tab)` (`src/settings.js`, rules `WowSettings`, light pop-up `#modal.set-pop`, CSS "Settings window" at the end of `stage.css`).
- Basic: face, hero name, Player ID (`WowSettings.playerId`, stable hash of `S.srv`/name, copy button), Switch Heroes, Save & Journal (the old
  `settings` page), Power saving after 3 / 10 / 30 min / never (overlay `#wowIdle` "Tap anywhere to continue", animations stop), Hide chat strip.
- Visual quality: presets Power Saving / Smooth / High (Custom shows when changed by hand), fight frame rate 30 / 60 (`window.WOW_FPS`, `gameLoop`),
  Glow and sparkles (`html.fx-noglow`), Living animations (`html.fx-still`, also pauses SVG SMIL), Battle effects (`wowFx()` in `motionAllowed()`).
- Autoplay: auto battle in dungeons (localStorage `wow-auto-fight`), auto devour (`S.autoDevour`).
- Stored per device in localStorage `wow-settings` (not in the save). Not built: language switching.
- Sound (same day, "дальше по порядку"): `src/audio.js` (`WowAudio`), all synthesized with Web Audio, no files. Effects tap / open / hit /
  crit / zap (pets, elf) / hurt / coin / reward / pull / levelup / win / lose (`WowAudio.kit`, per-sound gaps `gap`), hooked by WRAPPING
  existing globals once all scripts loaded (`wowAudioHook`: resultShow, battleDamage, enemyStrike, bagGain, summonShow, ritePull, popup,
  gain = coin / level up; a capture click on any button = tap). Music: calm loop Am - F - C - G (pad + plucked pentatonic notes through an
  echo, `musicTick` schedules ahead). Starts on the first touch (iPad rule); suspended while the page is hidden or power saving is on.
  Basic tab "Sound": Music 40 / Sound effects 70 by default (sliders, `setVol`). Placeholders.
- Music by place (same day, user: "in the reference fishing starts another tune, dungeons have battle music, it keeps changing"): five
  themes in `WowAudio.themes` (calm: home and rooms; battle: dungeon halls, Cloud War, Sky Contest, Totem Arena, Pet Siege, Resource
  Realms, Hunting, Titans; nature: Fishing, Garden, Gathering, Treasure Hunt, World Map, Challenge; play: mini games; magic: Star Rites,
  Summon, Wishwell, shops, Top-up, Elite Sale, Supreme Set, SVIP, Fashion, Friendship, Blossom Vow, Titles, Grace), chosen from
  `body[data-screen]` every 200 ms (`place`, `themeFor`); a change cross-fades (each theme run has its own gain, `startTheme`, `fadeOut`).
  Battle = 150 bpm D minor with kick / snare / hats and a pulsing bass; nature = slow flute with vibrato and bells; play = bouncy plucks;
  magic = chord arpeggios. Loudness evened out by offline renders (rms .033-.049). A new screen: add its id to `place`.
- Less wearing (same day, user: "I never play with sound, but if background music stays it may get annoying; think what is best"): calm,
  nature and magic themes play about 2.5 min (`playS` 150) then rest 1.5 min in silence (`restS` 90, `restful`) and come back; battle and
  play run straight (fights and games are short). Hit / pet sounds quieter and spaced out (gaps hit 110, crit 150, zap 220 ms). Defaults
  Music 30 / Sound effects 60 (players who never use sound set both sliders to 0). No animal voices (mounts, pets): not planned.

## Visitor profile (2026-12-16, economy check)
User: a reference account she only visits (a few minutes now and then, a couple of dungeons, 3 pulls, EUR 1) has 11.6M power at Lv. 730;
"power = grind, direct dependence". `sim-economy.mjs <days> --visit` (`simVisit` in sim-bot.js): every other day 2 guardians, 1 EXP Forest
run, 2 material dungeons, mail, wheel, free pull + up to 3 pulls, chests; buys nothing. Day 30 / 90 / 180: Lv. 202 / 454 / 623, power 5.7M /
20.5M / 41.9M, against light (half-day) 62M / 263M / 741M (18x on day 180). Same order as her visitor account; nothing changed.

## Star Rites: something new (2026-12-16)
User: "a month of duplicates and nothing new, I pay and I am disappointed; people tire and quit (a sword that never dropped in another
game); keep the interest, alternate, balance by the wallet; around 150 pulls a new copy, after 300 something rarer". Sim (120 days) showed
rites with NOTHING new: free full-day 71%, payer 46%, whale 40% (one aura per rite = every later aura is a duplicate). `Rites` (rites.js):
- `preferNew` .7: a skin / Moonwell set wings / relic band picks one she lacks (`lacking`, `owns`; relics won are counted in optional
  `S.rites.rel {id:n}`); the band odds are unchanged.
- Pull `newAt` 150 of a rite: a relic / set wings she lacks (else a skin / aura) if nothing new came before (`ev.nw` counts new prizes);
  `newAtFav` 60 instead when the previous rite had `favMin` 100+ pulls and nothing new (optional `S.rites.fav` = the favoured period).
  Pull `rareAt` 300: a rite skin or aura she lacks (else a copy of the skin with the fewest copies). `novelty`, results carry `gift`.
- Repeats a little stronger: `dupStep` .3 (was .2). Grand prize at 1,800 and the ultra unchanged.
UI: result cards "NEW" tag + gold rim, "New-prize gift" / "Rare gift"; Rewards list rows 150 (60) and 300; Rates text. Sim after: rites with
nothing new free 51%, payer 3%, whale 3%; power +30-40% in every profile (gap whale / full 3.2x, payer / full 2.1x, as before). Placeholders.
`sim-economy.mjs` prints NOVELTY (pulls, showpieces, new ones per rite); `--dup=` / `--need=` probe repeat strength.

## Boss Roulette: prisms for SVIP (2026-12-16)
User photo of a free VIP5 reference account's World Boss wheel (15 kills, every field open but the three 88s; rows "SVIP4 20 kills, SVIP5
25, SVIP6 30 · Increase SVIP"): "a free player almost never gets the 88s; to open the whole wheel you must pay". `adventure-data.js`:
`WHEEL_SVIP` steps 20 / 25 / 30 need SVIP 4 / 5 / 6 (`stepNeed`, `stepOpen`; `stepClaim` refuses, blocked steps do not carry over), and
`spin` lands on a prism field only when every other field is open. UI rows carry an SVIP tag and an "Increase SVIP" button (opens SVIP);
rules text says so. Sim (120 days, full free bot): prisms ~12.8k left instead of ~36.6k (the wheel paid it ~264 a day).

## Mythic top-up pets (2026-12-16)
User photos of the reference's two pets sold for euros (three packs each; 5-star Adult form, 6-star Ultimate form; active skill with two
tags PVP + AOE / Boss DMG, 500% to 3 targets, shield / 3 s bind, x1.5 to bosses; "Total Attributes of Wind Pets" 1.5 ... 10% by star level;
pair aura "any two of these pets: all pets' damage +10%"; "players from other servers buy them to the max at once"). Own names and art:
`src/mrpets.js` (rules `MrPets`, UI below `MRPETS_UI`, CSS "Mythic top-up pets" `.mr-*`), screen `mrPets`, home promo "Mythic Pets"
(`cityIcon` 'mrpet', after First Top-up), Pets Gallery button "Packs" / "View packs" (`petUnlock` opens it; Legendary is no longer
unlockable for gold either: Star Rites only).
- Pets: `familiarGroups` row 'Mythic' (group 6): d64 Lunaveil Oracle (Adult "Moonveil Fox", skill Moonfall Rite: shield 50% max HP for
  10 s, x1.5 vs bosses) and d65 Twin Nightshade (Adult "Twin Shadekits", skill Twinfang Eclipse: 3 s bind via `stunFoe`; its bolts +65%
  while the Oracle's shield is up). Never summoned, no shard stars (`starFamiliar` refuses Mythic).
- Packs in order (`packs`, `grant`, `why`): EUR 10.99 = 5-star + 680 prisms, 21.99 = 6-star Ultimate + 1,360, 32.99 = Awakening 12 + 2,040
  (struck prices x3). Payment NOT connected: `mrAsk` info card; `?debug=1` Test purchase `mrPay` (`cuPaid`).
- Effects: skill every `cd` 20 s (first after 6) instead of the normal Pet's Ultimate for that pet (dungeon-crawl.js `petSupport`, banner),
  skill % 350 / 450 / 500 (`skillPct`); every pet's ATK and bolts +3 / 5 / 5.5 ... 10 % (`allPct`, `atkMul` in `petAttack`); both in the
  team (lead or Primary slots) all bolts +`pair` 10% (`boltMul` in `petBolt`). Pictures by form (`art`, `petPicture`, `petArtId`).
- Art (image model, ref = familiar-54 style): `art-source/mrpets/<oracle|nightshade>-<adult|ultimate>.webp` -> `familiar-64[u]`,
  `familiar-65[u]`, `pet-anim-familiar-64[u]` / `65[u]` by `scripts/build-mrpets-art.py`. Optional save `S.mrpet {b:{id:[n]}, aw:{id:n}}`
  (`MrPets.valid`). Placeholders. Not built: awakening past 12 (later packs), PvP effects.

Mythic pets, limited offer (2026-12-16, same day, user: "opening the 5-star pet was 31.99, 50 shards for the 6th star 20.99, 25 shards
10.99; limited, on sale for about a month then gone; let limited packs pop up again after a while"): REPLACES the three-pack ladder above.
`MrPets.packs`: open the pet at 5-star EUR 31.99 (once ever), 50 Mythic Shards EUR 20.99 and 25 Shards EUR 10.99 (once per sale window
each, the pet must be open). A window is open `winDays` 3 days every `winEvery` 14 days from `anchor` 2026-12-15 (`win`); outside it the
packs read "Sold out" and the home promo is hidden. Shards (`S.mrpet.sh`, `w {id:{k,n}}`) raise 6-star (`starShards` 50) and Awakening
1-10 (`awShards` 25 each, `up`, room button Star-up / Awaken); one shard a day from the Daily Must-Do 300 chest (`mustDrip`). Skill 350 /
450 / 500 % (6-star + Awakening 5); all pets +3 / 5 / +0.5 per Awakening level (10 at Awakening 10).
Star Rites, no promises on screen (same day, user: "the gacha is not about promises; the only promise is pull 1,800"): the Rewards list
rows 150 / 300, the Rates sentence and the result-card gift labels are gone; the safety stays hidden: pull 150 (60 after an empty rite)
still brings a prize she lacks if nothing new came, pull 300 brings a rite skin or aura she lacks in `rareShare` .5 of the rites (seeded
by the period, `feedRand(period, 77)`), and `preferNew` applies only when her last showpiece was a duplicate (optional `S.rites.ln` 0 / 1),
so new prizes and repeats take turns.

## Holiday Shop (2026-12-16)
User: "seasonal things you simply buy for money: Christmas Tree and Snowman costumes, Halloween, Easter, carnival, summer swimsuits; guaranteed, weak
stats, packs changing every week; a holiday calendar". `src/season.js` (rules `Season`, UI below `SEASON_UI`, CSS "Holiday Shop" `.ss-*`), screen `season`,
home promo "Holiday Shop" (`cityIcon` 'season', art `left-<event>`, shown only while a holiday with items runs; "!" = `Season.due`). Calendar `Season.events`
(UTC month / day, a window may cross the new year): Christmas & New Year Dec 15 - Jan 7, Lunar New Year Feb 1-15, Carnival Feb 1-20, Valentine Feb 7-16,
St. Patrick Mar 12-19, Easter Mar 20 - Apr 5, Spring Apr 6-30, Summer Jun-Aug, Autumn Sep 1 - Oct 14, Halloween Oct 15 - Nov 2, Black Friday Nov 24-30;
only Christmas has items so far. Each item is bought ONCE for euros (payment NOT connected: info card `ssAsk`; `?debug=1` Test purchase `ssPay`, via `cuPaid`),
kept for good, small lasting stats (`itemStats`: costume ATK 40 HP 600 DEF 20, mount ATK 50 HP 800, wings ATK 60 HP 500 DEF 20); a "pack of the week" bundles two
items 25% cheaper and changes every Monday-aligned week of the holiday (`weekly`). Christmas "Winter Wonder Fair": Snowman Costume `xmsnow` 9.99, Christmas Tree
Costume `xmtree` 9.99, Frostbell Reindeer mount 14.99, Snowflake Wings `fashion-wing-40` 12.99. Optional save `S.season {own[], b[pack keys]}` (`Season.valid`).
- Looks: Reina's costumes are wardrobe dresses (painted on base-v2, mounted, shooting; `SEASON_LOOKS` in app.js: never for gold, `premiumNote` opens the shop,
  SR cards, not in Apparel, Fashion cards in `FX_CARD_IDS`, which now also has the four Friendship outfits); every painted class has both costumes as looks
  (`season: true` in its LOOKS list, fight sheets `<art>-fights-300`, riders `<art>-riders-300`). Reindeer: `mounts` entry with `season`, cost Infinity
  (`riteMountNote` opens the shop; companion room SR, Morphing for 600-gold steps), empty mount in `male-mounts-*`. Snowflake Wings are SR (`WingUp.rarity`).
- Art (image model): `art-source/fitting-control/**/xm*`, `mounted/ride-frostbell-reindeer.webp`, `wings/wing-40.webp`, `season/xmas-{banner,icon}.webp`
  -> `season-xmas`, `left-xmas` by `scripts/build-season-art.py`. Next holidays: Lunar New Year, Carnival, Valentine (January). Not built: a holiday frame /
  bubble (the atlases are full). Placeholders.

## Hallowed Weapons in Star Rites (2026-12-16)
User: "the gacha gives almost no weapons (wings, footprints, aura, mount); players go to dungeons for weapons; a staff, a bow or a sword
should drop in the gacha too; the Holy Weapon has ATK". The Hallowed Bow room is now the **Hallowed Weapon** (code ids `HolyRoom`, `holyw`,
`hw*` stay): the weapon takes the hero's class form (`HolyRoom.kinds`: archer Bow, saber Greatsword, caster Staff, assassin Daggers, paladin
Warhammer, summoner Grimoire; `lookName(id)` = `base` + word, `hwArt(id)` = `holyweapon-<look>[-<class art>]`, bag icons follow the class).
Star Rites: weapons left the relic band and have their OWN band `weapon` .2% in every rite (`Rites.weaponBy`, `weaponPick`, `weaponIds`,
`isRelicItem` for the novelty / `v.rel` counts): Moonwell Magmaspire, Starfall Voidchain, Dragon Hoard Cinderbark, Celestial Bloom the new UR
Petalstorm (ATK 22, ARP 22, Crit .5, DMG Bonus 1), each with weight 3, and the new MR Aurelian Dawn (ATK 40, ARP 40, Crit 1, ATK% 4, All Stats
Bonus 3; +13.3% / +20% of the percents a star; `ascNeed.MR`) weight 1 in every rite. Morphing tabs SSR / UR / MR; Rates row "Hallowed Weapons";
Collection row "Hallowed Weapons" (opens the room's Morphing). Art (image model, the bow paintings as theme reference):
`art-source/holyweapon/<look>-<male|mage|rogue|summ|pal>.webp`, `bloom.webp`, `dawn.webp` by `build-holyweapon-art.py` (+ `build-forge-art.py
hwBloom hwDawn`). Placeholders.
More looks (same day, user photos of the reference's Holy Weapon Morphing: SSR Exorcism / Miracle (11-star, moons, "?/11"), UR Lava Crystal /
Destruction / Eternal; "they are skins, we can add different ones too"): SSR Tidecall, Sunpetal (guardians `bossRare` .6% each, Hallowed Grove),
a second UR per rite (Moonwell Starlace, Starfall Cometshard, Dragon Hoard Wyrmfang, Celestial Bloom Prismheart; weight 3 like the first, MR 1),
20 stars (`starMax`, 11-20 drawn as moons; `ascNeed` 11-20 SSR 11 ... 15, UR 6 ... 9, MR 5 ... 8). 16 looks x 6 class forms.
More Christmas looks (2026-12-16, user: "a penguin, an elf, a fairy, an angel as a seasonal pack, a mount and frozen wings"): Penguin `xmpenguin`,
Christmas Elf `xmelf`, Snow Fairy `xmfairy`, Christmas Angel `xmangel` (EUR 9.99 each; male versions keep the chest covered), Angel Feather Wings
`fashion-wing-41` (12.99, SR), Frostpaw Polar Bear mount `frostpaw-bear` (14.99). Weekly packs now five (snowman + snowflake wings, angel + angel
wings, penguin + bear, tree + reindeer, elf + fairy). Same pipeline as the first two costumes (painted / mounted / shoot paintings for Reina, looks,
fight frames, riders for every class; empty bear in `male/ride/`, card `icons/mount-frostpaw-bear.webp`). Ice queen not added (Supreme Ice Queen /
Crystal Snow Queen exist); summer mermaid / sea star later.
Braid gap fixed (2026-12-16, user circled a loose braid tuft in the shooting pose): hair 11's back braid had gaps where the hand on the hip covered
it in the Leaflight painting; the shooting pose lifts that arm. `braid_fill()` in build-fitting-v2.py replaces the braid below y 330 (x < 430) of the
1000 x 1600 layer with the image model's continuous repaint `art-source/leaflight/braid-fill.webp`. Every dress, standing and shooting.
Dreamland Stone (2026-12-16, user photos of the reference's Daily Top-up rows and Rainbow / God-Rainbow recipes: "given with top-ups, one at a time,
from EUR 50"): bag item `dreamStone` (icon `forge-dreamStone`, image model, `art-source/forge/dreamStone.webp`). Gear Crafting's Rainbow and Divine
Rainbow recipes take it from the bag (`craftItems`, `dreamRule`: Rainbow round(5 x 1.64^(tier-13)) = T13 5, T18 59; Divine Rainbow from 5-Star Relic
x2.6 = T15 35, from Rainbow x1); shown as a tile beside the materials. Sources: one with every Top-up Fest Daily Top-up row from EUR 54.99
(`festDaily` i > 5), guardians .3% (`bossRare`). The reference's second material (pink gem 60/145) is our existing materials. Placeholders.
Summer Holiday Shop ideas (user 2026-12-16, for June-August): mermaid, sea star, a fish, a beach holidaymaker with a swim ring and a swim cap.
Stars 11-20 on looks are drawn as moons (reference); user wants our own themed symbol instead (options offered: little wings, feathers, blossoms, prisms).

## Cloud War modes (2026-12-16)
User photos of the reference's Cloud War mode page (five wars, each opening on a server day, with a brief, a reward criterion and a one-time
reward). `CLOUD_MODES` in gear-ui.js: Three Skies War (3 factions, server day 2), Twin Skies War (2, day 10), Four Winds War (4, day 14),
Twin Sanctums (4 + 2 sanctums, day 50), Four Sanctums (4 + 4 sanctums, day 90). The war of the UTC week is drawn in turn from the modes the
save's server has opened (`cloudModesOpen` by `WonderProgress.server(S).day`, `cloudModeNow`; before only 3 / 2 / 4 by week). `S.cloud.mp` =
week x 10 + mode code (3, 2, 4, 5, 6). Sanctums: territories 24-27 (`cloudRules.territories` 28), rank 'Sanctum', not drawn on the board; a
faction may take one once it holds its own Holy City (`cloudCanOpen`), 80 points as usual, ownership reward `cloudOwnReward.Sanctum` (the
richest). Map: floating buttons top left (`cloudModesFloat`): War Modes (codex) and, in a sanctum war, Sanctums (list pop-up `cloudSanctumsShow`,
Go = the city window). Codex screen `cloudModes` (`src/cloudmodes.js`, CSS "Cloud War modes"): the mode's painting, title, About / Opens (server
day, Running this week / Open / Opens in N days) / Reward (defeat 5 / 5 / 10 / 10 / 15 defenders while that war runs, `S.cloud.mk {code:n}`),
one-time Claim 300 Cloud Tokens + Moon Chest + 2 Awakening Crystals + Star Set Stone (`S.cloud.mc`), five emblem chips. `cloudState` keeps mk /
mc. Journal test panel: Twin / Four Sanctums. Art (image model) `art-source/cloudmodes/` -> `cwm-e-<mode>`, `cwm-bg-twin|quad`, `cwm-sanctum` by
`scripts/build-cloudmodes-art.py`; chat preview: STORE. Not built: the reference's Barbarian Invasion and Voidrift icons. Placeholders.
Our own version (same day, user: "not one to one; based on their results, our own way"): opening days 1 / 7 / 14 / 30 / 60; each war its
own goal (`CLOUD_GOALS`: open 3 of your cities / defeat 10 defenders / take a city of another faction / take a sanctum / hold two sanctums at
once; best progress in `S.cloud.mk`, kills only for the Twin Skies War); prize = a lasting Sky Laurel (`CLOUD_LAURELS`, stats for good through
`cloudLaurelBonus` in `stats()`; all five add All Stats +1%) + 300 Cloud Tokens + a Moon Chest; sanctum blessing: +10% Cloud Tokens from defeats
per sanctum her faction holds (`cloudSanctMul` in `cloudGain`). The codex shows the goal, the laurel, laurels won n/5 and next Monday's war.
Our own star symbols (2026-12-16, user: "three of our own instead of stars, moons and suns"): a feather grows into wings, wings into a
crown. Look star rows (`pipRow(lit, len)` in app.js, `wg-stars` in Wings room, Soulforge, Hallowed Weapon, Aegis, Spirit Dragon, Pet Aura,
Radiance, Ascent rooms) show 1-10 as golden feathers, 11-20 as golden wings, 21-30 as golden crowns (`pipKind`, `pipImg`, card badges `pipBadge`:
"4" + wing = 14 stars); unlit ones grey. Art (image model, one style, prism gem each) `art-source/ui/pip-{feather,wing,crown}.webp` ->
`ui-pip-<kind>` by `scripts/build-wingpip.py`. Gear quality stars, pet stars and other ★ stay. No look goes past 20 stars yet (crowns wait for
21-30). Do not draw moons or suns for this. Liked (user 2026-12-16: "golden, beautiful, not the stars every game repeats; more original"): keep these three.

## Three easy mini games (2026-12-17)
User: "games for all ages to just tap and collect for 10-15 minutes; Emilio does not know what else to play", chose "block puzzle, three in a
row and a flight on wings". Three new Mini Games tiles (`MINI_GAMES`, captions "Easy · ..."), not in the `ARCADE` rotation; full-screen light
rooms (CSS "Three easy mini games" at the end of `stage.css`; prefixes `.bk-` / `.ps-` (`.pt-` belongs to SVIP) / `.gl-`). Placeholders.
- Bloom Blocks (`src/blocks.js`, rules `Blocks`, UI below `BLOCKS_UI`, screen `blocks`): 9 x 9 board, three pieces dragged from the tray (a
  ghost floats above the finger, cells light green / red); a full row, column or 3 x 3 square bursts (20 n + 10 n(n-1), streak x1.5 ... x4);
  no timer, the run ends when nothing fits and is kept in the save (`S.blocks {best, runs, run}`), Continue in the lobby. Rewarded runs
  `runTake('blocks')` 2 a UTC day: gold / XP by score, Oak Chest at 2,500, Moon Chest at 6,000.
- Petal Swap (`src/petal.js`, rules `Petal`, UI below `PETAL_UI`, screen `petal`): match-3 on 8 x 8 flowers with a map of endless levels
  (`Petal.level(n)`: 1-3 flower goals, ~20-30 moves); 4 in a line = Line Blossom (row / column), L or T = Seed Bomb (3 x 3), 5 = Rainbow Bloom
  (all of one kind; two specials swapped combine); board reshuffles when no move; hint glow after 6 s. Stars by moves left (3+ / 6+), leftover
  moves = bonus points. First clear pays gold + XP (chest every 5th / 10th level), every new star 20 Moon Pearls. `S.petal {lv, st{n:stars}}`.
  Canvas board (`ptFrame`), swipe or tap-tap.
- Skyward Glide (`src/glide.js`, rules `Glide`, UI below `GLIDE_UI`, screen `glide`): one-touch flight, each tap a wing beat; crystal spires
  below and storm clouds above with a gap, drifting thunderclouds, stars / golden rings for points, feather = one-hit shield, heart back; 3
  hearts, the sky speeds up. The hero is her wardrobe portrait without wings + her Fashion wings beating (painted classes: their look). Field
  height 900, width follows the screen (`g.w`). Rewarded runs `runTake('glide')`: gold / XP by score, chests at 1,500 / 4,000. `S.glide {best, runs}`.
- Art (image model): `art-source/{blocks,petal,glide}/` -> `blocks-tiles`, `petal-tiles`, `glide-sprites` (4 x 2 of 256), backgrounds, covers by
  `scripts/build-minis-art.py`; chat preview: STORE. Tests: one PASS in test.mjs (rules, bots, saves, wiring).

## Family play: Kid mode and Play together (2026-12-17)
User: "many players have children; one round and the child plays the same game too". `src/family.js` (settings `Family`, UI below `FAMILY_UI`,
CSS "Family play" `.fam-*`) adds a row to the lobbies of Bloom Blocks, Petal Swap and Skyward Glide: a Kid mode switch (per game) and Play
together. Both are just for fun: no rewards, no records, no rewarded runs used; settings, names and the family score live per device in
localStorage `wow-family` {kid{game}, names[2], kids[2], series{"a|b":[w1,w2]}} (never in the save).
- Kid mode: Blocks deals only simple pieces (`kidOk`: up to 3 cells, the 2 x 2 square, the straight 4; bigger in the tray) and a board with no room
  is wiped clean ("Fresh garden!", the run never ends); Petal plays the map level with no move limit (never lost, hint after 2.5 s, the map does not
  move); Glide flies a slower sky (`kidSpeed0` 170 ... 270) with wider gaps (+90), a bump costs no heart ("Oops!") and the flight lands after `kidSecs`
  60 s. Result `familyKidEnd`: "Well done!", three stars.
- Play together (two players on one iPad, names typed in a pop-up, `familyDuoPop`): Blocks = one board, `duoPieces` 12 pieces each in turn, points
  (and the streak) of a piece go to whoever placed it (`g.duo`); Petal = a free board without goals, `duoMoves` 8 swaps each in turn, each swap's
  points with its chains go to its player (`Petal.credit`); Glide = each flies once ("Pass the iPad to ..."), a 🧸 Kid tick per player gives that turn
  the kid rules. Two-player score pills (`familyScoreBar`), a "<name>'s turn" banner, result `familyEnd`: winner with a crown, the family score of the pair
  ("Mama 3 : Emilio 2", draws change nothing, Reset in the pop-up). The Lobby kid switch also applies to two-player Blocks / Petal. Placeholders.

## Cloud Bakery and Rainbow Racers: children's games (2026-12-17)
User: "Emilio loved baking a strawberry cake from ingredients: flour, butter, pour the milk, mix, bake it in the oven, decorate it, then eat it"
and "for the boys a toy car track: he picks a little car and drives; Emilio and Eric love the tracks". Our own games (no characters, names or
looks of the user's examples), two Mini Games tiles "Kids · ...", nothing to lose, no rewards, counts per device in localStorage.
- Cloud Bakery (`src/bakery.js`, `Bakery`, UI below `BAKERY_UI`, screen `bakery`, CSS `.bkr-*`): pick Strawberry / Chocolate / Blueberry, then flour,
  sugar, eggs, butter, milk and the flavour go into the bowl one by one (tap the glowing one or drag it; it pours in), stir with the finger
  (`stirProgress`: `stirTurns` 4 circles or the same finger distance), tap the bowl to pour into the tin, tap the tin into the oven (`bakeSecs` 5,
  ring), decorate with eight toppings (tap a topping, tap the cake; Undo, up to 40), then eat it on a canvas bite by bite until `eatLeft` 6% is
  left; the result shows a photo of the decorated cake. Cakes baked `wow-bakery`.
- Rainbow Racers (`src/racers.js`, `Racers`, UI below `RACERS_UI`, screen `racers`, CSS `.rc-*`): eight toy cars, three tracks (Cloud Loop, Rainbow
  Run, Dragon Drop) built from parts (flat, slope, hill, loop, jump with an air parabola, boost pads) into a point path; the car moves along it:
  hold GO (or anywhere) to speed up (`gas`, `vMax` 860), gravity on slopes, boosts to 1,250, loops keep at least `loopMin`; about 10-17 s a race,
  stars along the way, best times `wow-racers` (also the chosen car / track). Play together: both choose a car, split screen, each holds their own
  GO (multi-touch); first home wins (`familyEnd` with `low`), a car left behind drives itself home 8 s after the winner.
- No bobbing on buttons: the next ingredient is marked by a still glow. Art (image model): `art-source/kids/` -> bake-items / bake-bowls / bake-cakes /
  bake-tops / race-cars atlases, bake-bg, bake-cover, race-cover by `scripts/build-kids-art.py`; the race sky is glide-bg. Chat preview: STORE.

## Friendship Warehouse (2026-12-17)
User photos of the reference's Couple Warehouse (Romance Warehouse: a shared grid, Quick Withdraw, Store Items with General Items / Mount Gear
tabs, tap an item, then Store). The Friendship room's Exchange tab starts with the Friendship Warehouse (`pcWhView`, rules `Pact.wh*` in pact.js,
CSS "Friendship Warehouse" `.pc-wh*`): a store shared by the pair, `whMax` 50 slots (one an item kind, one a companion gear piece), no daily
limit, both sides put in and take out. Tabs General Items / Companion Gear; tap a stored item = Withdraw with an amount stepper; Quick Withdraw
takes everything that fits; Store Items = a pop-up of the bag (materials, paid showpieces never, `exBlock`) and the spare companion gear bag
(worn gear stays; a piece keeps tier, quality, enhancement, advance, sublime and gets a new uid when taken). Last three moves are listed.
With one of her own heroes the warehouse lives in the roster (`r.wh["a-b"]`, both heroes of the pair see it; it replaces sending parcels, old
parcels still show and collect); with an AI friend it is in the save (`S.pact.wh`, validated by `whClean`) and the friend leaves `whGift` 2 small
gifts of materials there once a UTC day (`whAi`). Daily AI swaps stay below it.
Like the user's photos of moving two SSR mount shards (tap in Store items, Store, the whole stack moves): the amount starts at the whole stack,
look copies (SSR / UR / MR in the item's kind) carry a badge and a rarity frame and come first in Store items (`pcWhItem`).
What travels (user: "mostly materials: mount upgrades, everything of the Rush; then rare gacha items; sometimes wings, auras 50 / 50,
sometimes cards; there was no mark at all, the item just was not in the window"): ours is the same idea with a clear rule. Materials, gacha
items that are bag items (relics, weapons, look copies, tomes), spare companion gear and unused Wonder Album card copies (third tab Cards,
`whStoreCard` / `whTakeCard`, `w.cd`; the receiver gets the card or more copies) go in; paid showpieces (`exBlock`, also the pink Muse cards) are
BOUND: shown greyed with a 🔒 in Store items, a tap says why (`pcWhBound`), never hidden. A saved `wh` without `cd` still validates.
Star Rites copies (same day, user: "I played Ragnar who helped Reina, pulled 300 times on him too and he passed auras over; it was worth it
while it was a real aura, not a dud copy; when the gacha stopped giving anything interesting I stopped"): fourth tab Star Rites. SPARE copies
(the first stays active with its owner) of rite auras (`S.rites.auras`), UR skins (`sk`, not the grand MR elf) and Moonwell's set wings (`wc`)
go in as "aura:<id>" / "skin:<id>" / "wing:<id>" (`w.rt`, `whStoreRt`); the receiver gets them like won copies through `Rites.give` (wings:
ownership or a copy, without the Wing Ascension extras the win already paid). Giving copies lowers the giver's stars. Grand prizes (1,800 wings,
the MR elf) and the golden ultra wings stay bound (`whRtOk`). Not built: the reference's "Select Opposite-sex" (no sexed gear).

## Sky Pass (2026-12-17)
User photos of the reference's Gold Pass (Copper / Gold tracks on ten levels, Gold Token EXP from a long task list, Extra grand prize chest
EUR 10.99 that pays twice with the Gold pass, Jackpot Preview with SR looks). Own version: `src/skypass.js` (rules `SkyPass`, UI below
`SKYPASS_UI`, CSS "Sky Pass" `.skp-*`), screen `skyPass`, home promo "Sky Pass" (`cityGroups[0]`, chest art with the season's time left, "!" =
`SkyPass.due`). A season = one UTC week (Monday). Sky Feathers (150 a level, 10 levels) come from Pass Tasks: six daily tasks (login,
guardians, EXP Forest, Material Dungeons, Boss Roulette, fishing; reset 00:00 UTC) and season tasks (guardians 10 / 20 / 40, realms, Gear Hunt,
tomb chests, Star Rites pulls, Carnage, Sky Contest / Arena, Guild Beast, Twin Mirage, Cloud Hunt, spend 288 / 588 / 1,288 prisms, top up EUR
1.09 / 5.49 / 10.99), counted by hooking `Trail.tick` (every trailTick key and prisms spent) and `Topup.festRecord` (top-ups). Tracks: Breeze
Pass (free, one reward a level) and Gold Feather Pass (EUR 5.49, two a level, retroactive). Each season has an SR Fashion theme in turn (the
plain gold line): its frame (Lv. 4) and bubble (Lv. 7) on the free track, its bow and gown on the gold track (a painted class gets frame /
bubble copies; an owned gown / bow = 3,000 Moon Pearls). Skyhoard Chest (EUR 10.99, opens at Lv. 10, 680 prisms + 10k pearls + materials;
with the Gold pass bought before or after it pays twice). Payment NOT connected (info cards; `?debug=1` test purchases via `cuPaid`).
Tied to Star Rites (same day, user: "the pass belongs to the gacha: rewards are tickets for the NEXT gacha, the chest 680 crystals + 1,000
tickets; not on every gacha, about once in two"): a season = one rite and runs only on odd rite periods (`SkyPass.open`; closed = a light card
"returns with <rite> in ..." and no home icon), 120 feathers a level, levels pay tickets of the next rite (`tix`, free 450 / gold 1,300 a season),
Skyhoard Chest = 680 prisms + 1,000 next-rite tickets + materials. `w` in the save is the rite period. Notes above about a weekly season are outdated.
Optional save `S.spass {w, xp, c{}, got[], dd, dc{}, dg[], fr[], gr[], gp, ch}` (`SkyPass.valid`). Art (image model)
`art-source/skypass/{token,chest}.webp` -> `skypass-token`, `skypass-chest` by `scripts/build-skypass-art.py`. Placeholders.
Fixed on the way: Crystal Bundle, Jewel Box and Essence Vial had no icon anywhere (their index fell outside the 4 x 4 `comp-bag-items` atlas);
they have painted icons now (`forge-stonebag/gembox/essence`, `art:true`).

## Frostfire Paragon (2026-12-17)
User: on the oldest servers of the reference someone owned wings that turn from white ice to fire as the hero turns ("the coolest
wings, everyone chased them"); chose "ice and fire flow into each other". A second Star Rites ultra prize: `Rites.ultraFrost`
(fashion-wing-42 ice + fashion-wing-42-fire, the same silhouette: image model, the fire one an edit of the ice one, both cropped with ONE
box by `build-rites-art.py wings 42` from `art-source/wings/wing-42{,-fire}.webp`), Celestial Bloom's ultra (`ultraBy`, `ultraOf(rite)`;
Moonwell / Starfall keep the golden Aurelian Sunwings, Dragon Hoard none), same band odds, stars and repeats as the golden ones
(`ultras()`, `isUltra`, `ultraById`; stats a little higher), never sold (`PREMIUM_LOOKS`, `RITE_WINGS`). The fire painting fades in and out
over the ice one every 10 s (`@keyframes ff-flow`, CSS "Frostfire wings"): home hero (`entry.wingsFire`, `.hl-wings.ff-fire`), riding
(`.city-wings .ff-fire`), Fashion stage (`.fxw-fire` = visible part of the fire wings; stage selectors use `>img:not(.fxw-fire)` so its own
load does not redraw the stage), prize card / home Star Rites card (`riteUltraArt`). Battles and cards show the ice form. `wingFire(id)`.

## Try wings on at home (2026-12-17)
User: "I want to see them, put them on the main menu as a trial". Star Rites wing prize cards (`riteInfo` ultra / grand wings / Moonwell set
wings) have a "Try on at home" button (`wingTryOn(id)`, app.js): the home hero wears those wings (`wingTry`, read by `fashionWing()` only while
`screen==='home'`) with a pill "Trying on · <name> · Take off" (`wingTryPill`, `wingTryOff`); leaving home ends it (`openScreen`). Nothing is
owned or saved; painted classes get a toast. The Collection has a row "Ultra prizes" (Aurelian Sunwings, Frostfire Paragon) opening their cards.
Lit box behind wide wings fixed (2026-12-17, user circled a straight edge beside Frostfire Paragon's left wing in Fashion): the wing glow
(`bowGlow`) was cut by the picture's edge when the wings nearly reach it; the halo now fades out `BOW_GLOW_EDGE` 12 small px before the edge
and faint alpha haze below `BOW_GLOW_HAZE` 48 does not glow. Home, Fashion, riding all checked. It hit EVERY wing 11-42: their
right wing (viewer's left) sits 10 px from the composed canvas edge (`wdist` check: L10 R111 of 1560); w0-w3 and 1-10 sit far from it. All 32 checked in Fashion after the fix.
Wings lower (2026-12-17, user: "too high on the neck, they belong under the shoulder blades"): fashion wings 4-42 sit `WING_DROP` 40 lower
in the 500 x 800 frame (`fit:[-135,-100,720,600]` in `composeWardrobeCanvas`); starter wings w0-w3 (`WING_ROOT` rect) and riding wings
(`RIDE_WING_FIT`) unchanged. Checked wings 5, 14, 31, 42 on home and in the composed look.
Mythic Pets scroll (2026-12-17, user: "the descriptions do not scroll, I cannot read them"): the room was taller than the screen but `#main`
had overflow hidden. CSS "Mythic Pets scroll" at the end of `stage.css`: `#main` fills the stage and scrolls (`overflow-y:auto`), the room
`flex:none` (it was squeezed to the screen height). Swept 52 full-screen rooms at 590 x 690 for content cut off without a scroll: none left.

## Bow held in front (2026-12-17)
User (Fashion, Glacier Recurve): "the hand is in front, the bow behind: wrong". The standing bow is in the front slot `weapon` again; its string
(band from `SHOOT_BOWS`, `wardrobeStringBand`) is cut out and drawn in `weaponBack`, behind the body. The engine has snapshot layers
(`snapshot:true`, wardrobe-engine.js): her figure without weapon, wings or cloak is drawn back over the bow through a mask: her fist (body alpha
grown 2.5 px inside `wardrobeGripPath`) and her head / neck (`wardrobeHeadPath`), so the fist wraps the grip and no limb crosses her face.
Home (`heroLiveLayers`: `hl-str` string, body, bow, `hl-front` fist + head) and Jungle Trek layers follow. Checked all bows 1-64, six gowns,
wings, home and Fashion at 820 x 1180. The shooting pose and riding are unchanged.
Then (same day, two user photos of the reference's hero: "that is how she holds the bow"): the arm hangs down and the bow lies LOW and DIAGONAL
across the front of her hips. `WARDROBE_BOW_TURN` -1.15 (the long limb crosses her body up-left, the short one sticks out down-right past her side),
the string in front with the bow (`WARDROBE_BOW_STRBACK` 0, the head snapshot off: `WARDROBE_BOW_HEAD` 0), `WARDROBE_BOW_PAD` 160 so the tip is not
cut (the figure keeps its size on home, Fashion, Character). Jungle Trek turns its bow layer back upright (+(-.08 - TURN)) before raising it.
All 62 bows checked (`grid` sheet), home, Fashion, Character, Jungle Trek.

## Weapons while riding (2026-12-17)
User: "check how they hold their weapons while riding". All riders of the five painted classes (looks, Supreme, Friendship, Holiday) and Reina's
mounted pose checked on gryphon, steed, unicorn, polar bear and dragon: every weapon is held upright in the fist, nothing to change. Found instead:
three Assassin riders (supmermaid, supfrost, supstar) carried the Silver Tabby's redrawn chest fur, front legs, breast strap and an ear onto
every other mount; `build-male-ride.py` drops the changed pixels right of x 575 below y 400 and in the head box for those three (mermaid also
right of x 505 below y 650) and `rogue-riders-100` is rebuilt.

## Frostfire wings, second look (2026-12-17)
User video of the reference's ice / fire wings (no words; they flare from white ice through rose-red to fire as the hero turns, embers and
frost around, the floor glow changes). Frostfire Paragon now: the fire layer comes in hot (hue toward rose, brighter) and settles (`ff-flow`
with filters), the ice layer under it warms to rose (`ff-icetint`, home and riding; in Fashion the ice is part of the figure), both wing layers
narrow a little at each change like a turn (`ff-turn`, `scale`), the wing halo shifts from frost to flame (`ff-glowhue`), snow drifts in the ice
phase and embers in the fire phase (`ffFx(box, floor)`: `supWingFx('snow')` in `.ff-ice`, `supWingFx('ember')` in `.ff-hot`; home and Fashion),
and on home a floor glow under her feet turns from cyan to orange (`.ff-floor`). One 10 s cycle; CSS "Frostfire wings, second look". 3D turning
of the hero is not possible with our painted figures.

## Wing shapes, second look (2026-12-17)
User: "Frostfire Paragon, Angel Feather, Snowflake, Polar Plume, Lunar Lace are all the same shape, square; try more interesting shapes".
All five were one broad feather fan. Repainted by the image model with their own silhouettes (old paintings kept as `wing-<n>-v1.webp`):
Lunar Lace (35) = two crescent moons with lace curtains and pearl strings; Polar Plume (38) = long slim swallow / tern wings with forked tips
and trailing ice streamers (also the bag icon `forge-wsPolar`); Snowflake Wings (40) = a half snowflake of faceted ice-crystal blades with
holly; Angel Feather Wings (41) = tall arches whose primaries sweep down, a heart outline, gold bells and a red ribbon; Frostfire Paragon (42)
= six seraph wings in three tiers, ice + a fire edit of the same silhouette (`wing-42-fire`). Built by `build-rites-art.py wings 35 38 40 41 42`.
Checked on home standing and riding. New wings: give each its own silhouette, not another fan.

## Eclipse Covenant wings (2026-12-17)
User photo of the reference's MR "Supernatural Wings" (one purple demon wing, one white-gold angel wing). Our own asymmetric take:
Eclipse Covenant `fashion-wing-43` (image model, `art-source/wings/wing-43.webp`, `build-rites-art.py wings 43`): a night wing of midnight
moon-dragon membrane with constellations and crescent hooks, a day wing of white feathers with sun-gold filigree, an eclipse jewel at the
root. Fifth Moonwell Rite MR set wing (`Rites.wingsBy.moon`, strongest of the five: ATK 1350, ARP / DEF 450, Crit RES 1, HP Bonus 1.5,
All Stats 2), never sold (`PREMIUM_LOOKS`, `RITE_WINGS`), in the wings name list and the wing shield bonus regex. Placeholders.

## Wing shapes, third look (2026-12-17)
User photos of the reference's MR wings (mechanical arms with energy blades, separate flame petals, a halo ring, tall fairy wings, a dragon
wing with rune rings): "not a square; special shapes, one part bigger, another smaller". The remaining square fans were repainted with
their own silhouettes, colours and themes kept (old paintings `wing-<n>-v1.webp`, or `-v2` where a v1 existed): Phoenix Empress 21 =
separate flame plumes + tail streamers; Peacock Jade 23 = a peacock train behind small jade wings; Ice Queen 26 = floating sapphire ice
blades from a silver frame; Sweetheart 27 = heart-shaped upper wings, small heart lower wings, ribbons; Moonwell Seraph 28 = a crescent
halo ring + two tiers of violet moonfire wings; Starfall Comet 30 = five comets a side; Celestial Bloom 31 = giant fire-edged petals from a
lotus; Aurelian Sunwings 32 = tall rising gold wings over a sun disc; Crimson Masquerade 33 = crimson swallowtails with gold baroque frames;
Starveil Illusion 36 = tall sheer fairy wings with silk veils. Built by `build-rites-art.py wings <n>`. Already their own shapes and kept:
22, 24, 25 (butterfly), 29, 34, 39 (membrane), 37. The painted classes' Supreme looks keep the wings painted into their art.

## Particles for every wing and footprint, Polar Plume, rainbow ultra (2026-12-17)
User: "some UR wings float hearts / feathers, others not; do the footprints have any?; Polar Plume is plain; make rainbow wings for the gacha".
- Every fashion wing sheds particles now (`WING_FX` in app.js by theme, read by `supWingFxKind`; Supreme sets keep their set fx, rite wings
  `RITE_WING_FX`): count by rarity `wingFxN` (1-10: 8, 11-20: 12, 21+: 18). Home hero and Fashion stage.
- Footprints shed particles of their theme over the marks (`STEP_FX`, `stepFx` in gear-ui.js, added by `stepTrack`; CSS "Footprint
  particles"). Footprints are not drawn in dungeon halls (only home and the Companion room).
- Polar Plume 38 repainted bigger: two layers of thick snow-owl feathers, icicles, frosted ribbon streamers (old `wing-38-v2.webp`).
- Third Star Rites ultra: Prismheart Aurora `fashion-wing-44` (glass rainbow feathers in layers, `Rites.ultraPrism`, Starfall Vault's ultra;
  `ultraBy.star`), the golden Aurelian Sunwings stay Moonwell's. Its colours flow round the rainbow (`wingRainbow`, CSS "Rainbow wings"
  `rb-flow`: home `.hero-live.rb`, riding `.city-wings.riding.rb`, Fashion `.fxw-rb` = the visible wings over the figure). Never sold.
Liked (user 2026-12-17, photo of Dragon Empress 39 in Fashion): the rising golden sparks (`spark` particles, `sfx-spark`) - "I like this
effect of floating lights". Keep them; use them for showpiece wings.

## Hair cut at the top (2026-12-17)
User: "many hairs are cut at the top". The paintings of hairs 1-10 (`fitting-control/hair/hair-<n>.webp`) run off the canvas top, so
buns, pigtails and crowns ended in a flat line. The image model continued each above the canvas (painting moved down 160 px, mask over
the empty top); `hair-<n>-top.webp` = 82 rows above the canvas + 14 joining rows. `build_painted_hair` lays that strip into the frame's top
80 rows (the room above the body, `BODY_Y`), the last 8 rows fading. Hair cards `fit-icon-hair-<n>` are cropped from the frame top now
(y 2 instead of 44), so tall hair is not cut on the card either. Hairs 3, 11-21 were not cut.

## Set hairs (2026-12-17)
User: "mermaid hair, Christmas-tree hair: hair that matches the dress, like a set". Five new hairstyles 22-26 (`styleSets.Hair.names`):
Mermaid Tresses (long aqua-to-violet waves, pearls, shell, starfish; back layer, `wardrobeBackHairs`), Evergreen Crown (green braided
tree-shaped updo, tinsel, baubles, gold star), Snowflake Sylph (silver-white, icy tips, snowflake pins, frost tiara), Angel Curls (golden
ringlets, pearl band, feather clips), Holly Pigtails (red braided pigtails, green ribbons, bells, holly). Image model on base-v2 /
mounted base (`fitting-control/hair/hair-22..26.webp`, `mounted/hair-22..26.webp`), `build-fitting-v2.py 22 23 24 25 26` (PAINTED_HAIR,
cards range 1-26), `build-mounted.py 22 ... 26` (HAIRS 1-26, 24 grey, 25 warm). They come ONLY with their outfit (`SET_HAIRS` in app.js,
read by `styleOwned`): 22 = the Mermaid Princess Supreme Set's Hair Accessory (the set's `hair` is 22 now; old owners of the piece have
it at once), 23 / 24 / 25 / 26 = the Holiday Shop Christmas Tree / Snow Fairy / Angel / Elf costumes (`Season.items[].hair`, card says
"+ matching hair"). Never for gold: Fashion shows "With the <outfit>". Rarity UR (mermaid) / SR (costumes).

## Dragon Merge: eggs touch, glow, hologram nest (2026-12-17)
User: "the eggs feel square, there is a space between them when they fall; not glowing enough; the background is a pale flat colour,
make it cellular, like a hologram". Physics was already circles (sum of radii); the gap was the drawing: `generatedEgg` fitted each
512 atlas cell (padding, haze, sparkles) into 2r, so the shell was only ~80% of the circle. Now `MERGE_EGG_BODY` (generated-art.js)
holds each egg's shell centre and equal-area diameter (alpha > 128, 2048-wide atlas units) and the shell is drawn `MERGE_EGG_FIT` 1.05
x 2r around the physics centre: eggs meet where their circles meet. Glow: an egg-shaped breathing shadow glow in the egg colour
(phase per egg), a soft halo behind each egg (`drawEggGlow`, 'lighter') and a star glint travelling over each egg now and then
(`drawEggShine`); off with Settings -> Glow and sparkles (`mergeGlowOn`). Nest: the painted board's teal well is cut out
(`mergeBoardBitmap`, `MERGE_BOARD_MIX` 1) and `drawMergeHolo` draws under it a deep teal-violet hologram: cached hex-cell lattice
(`MERGE_HOLO_HEX` 22), a colour wave sweeping across the cells, `MERGE_HOLO_LIT` 14 cells lighting up and fading, a scan band and fine
scanlines. Frame, flowers and gems of the painting unchanged.
Nest walls follow the frame (same day, user: "the walls are a square, the picture is wider; match the sides and bottom to the frame"):
the old box was x 102-618, floor 487. Now `NEST_L` 30 / `NEST_R` 690 (inner edges of the painted pillars) and a bowl floor `NEST_FLOOR`
(polyline along the nest's feathers and the bottom ornament, centre y 486, rising to 345 at the walls), circle-vs-segment collisions in
`constrainEgg`; drops between `NEST_DROP_L` 48 / `NEST_DROP_R` 672 (`nestDropX`), landing preview `nestFloorY`. Measured from the cut-out
well on the 720 x 520 canvas. The nest holds ~17% more eggs, so runs get a little longer.

## Kids games fixes (2026-12-17)
User: "the track grows while I drive and I drive on nothing; a ramp should send me higher, turning with physics; result windows have
too much text and it overlaps (racing, eggs, cooking); when eating don't eat the plate; drag and drop the berries; the first cooking
stage is boring and pale".
- Rainbow Racers: the draw range assumed point index = x / step (slopes, hills, loops have more points), so the track ahead was not drawn;
  now `rcView` takes every point whose x is in view. Jumps are real flight (`Racers.launch`, `c.fly`, `Racers.pos`): launch speed
  `jumpMin` 820 ... `jumpMax` 1000 along the ramp's last angle, ramps `rampMul` 1.35 taller, gravity `gAir` 820 (never so strong it falls
  short of the gap, never so weak it flies over the next loop), a back flip (two on long flights, "Flip!" / "Double flip!"), lands on the
  first ground after the gap; stars flown over count. Flights reach ~230-370 px above the ramp.
- Result windows: `resultFitTitle` shrinks a title to `RESULT_BAND` .6 of the ribbon (every result window); shorter texts: racing
  (track name, time + stars, no record line), Dragon Merge ("Dragon hatched!" / "Nice try!", "Best egg: ...", no best line), Cloud
  Bakery ("Yummy!", "Cake no. n", the cake photo only).
- Cloud Bakery eating: `bkrSplitPlate` moves the cake stand to a plate canvas under the cake (shared layout `BKR_CAKE` bottom arc,
  `BKR_PLATE` top surface filled in); bites only remove the cake and toppings. Decorating: drag a topping from the palette onto the cake
  (`bkrTopDown`, ghost floats above the finger); a tap still picks it. First stage: numbered colourful ingredient cards (tint of the
  ingredient, green tick when used, the next one gold and lifted), a "n / 6" counter, a warm light pool and twinkles around the bowl,
  and every ingredient lands with a splash (`bkrSplash`: the bowl gulps, a ring, coloured blobs and stars burst, a word "Splash!" /
  "Great!" ...). CSS "Cloud Bakery, second look".

## Dragon Hoard SP wings (2026-12-17)
User photos of the reference's new dragon gacha (SP "GleamEdge Wings", golden blade wings, "Draw ×1800 Get!"; ATK 24K, HP 240K, ARP / DEF 12K,
DEF Bonus 10%). Our own: Hoardblade Seraph `fashion-wing-45` (image model: sprays of curved golden dragon-claw blades with amber ember gems and
an amber dragon-eye jewel; `art-source/wings/wing-45.webp`, `build-rites-art.py wings 45`) is Dragon Hoard's grand prize now (`wings`,
`wingName`, `sp: true` on the rite; certain at pull 1,800, grand band, Rite Seals 1,800). Stats `Rites.spWings` (ATK 1650, HP 16500, ARP / DEF
550, DEF Bonus 10, All Stats 18; read by `wingStatsOf`), rarity `grandRar(rite)` SP (pink-violet badge, CSS "SP grand wings"). `grandOf` /
`grandOwned` / `riteGrandArt` / collection check `wings` first. The MR elf Goldcrest Drakelet moved into the Hoard Skins (`skinsBy.ember`, first,
w 1, keeps `grand` so it stays bound in the Friendship Warehouse) and is still the Resonance 'grand' blessing; the altar's right bubble shows it
(MR). Home Star Rites card shows the SP wings while Dragon Hoard runs. Never sold (`PREMIUM_LOOKS`, `RITE_WINGS`), golden sparks (`RITE_WING_FX`).
Repainted fuller the same day (user: "a bit bigger, they are bony"): amber stained-glass membrane between the blades, rows of golden
scale-feathers, a second inner layer of blades; first painting kept as `wing-45-v1.webp`.
Then lighter (user: "too massive, heavy; not one layer, different streaks / swirls"): blades of v1 with thin golden filigree tendrils
and translucent amber light wisps between them in separate layers with see-through gaps; the full painting kept as `wing-45-v2.webp`.
Showpiece wings: airy layers and swirls, never one solid slab.

## Welcome windows on entering the game (2026-12-18)
User photos of the reference's login ("after choosing the hero and entering, these three windows always pop up": offline Training EXP,
MegaPack rebate caches, Daily Pack). Ours (topup.js `loginPopsStart`, called by `heroStart` after hero select): up to three light cards one
after another on home, each closed with the cross (`loginNext` waits for the dialog's close): Idle Training = the Challenge idle loot gathered
while away (from `LOGIN_IDLE_MIN` 10 min; time, EXP, gold / crystal drops, Claim takes it at once), Triple Treat (the three rebate caches of the
week, hidden when all bought), Weekly Packs (the five packs with a bulk price for what is left, `loginBulkAsk`; hidden when sold out). A reload
that resumes a screen shows nothing; tutorial and `WOW_NO_GATE` pages skip them; the starter pack popup waits its 20 minutes. CSS "Welcome
windows" `.lp-*`. Payment still not connected (price buttons open the usual info cards).

## Showpiece wings flap (2026-12-18)
User: "these last four colourful wings: not only shimmer, they should be animated". Frostfire Paragon 42, Eclipse Covenant 43, Prismheart
Aurora 44, Hoardblade Seraph 45 really flap (`WING_FLAP` in app.js = each root's height in the wing art; `wingFlap`, `wingFlapOrigin`,
`flapHalves`): the wing picture is shown twice, cut at the root into a left and a right half (`.wf-l` / `.wf-r`, clip-path), and each half
swings about the root (`wf-l` / `wf-r` 3.4 s: a slow raise, a fast downstroke that narrows the wing). Home standing (`entry.flap`, `.wf-set` /
`.wf-fit` with the wing canvas' own aspect so % = picture %), riding (the base img hidden `data-wfhide`, halves over it), Fashion stage
(`fxWingApply`: the stage picture `.fxw-hidden`, `.fxw-flap` = body without wings over the swinging halves with glow / sweep inside). Colour
flows (rainbow, frostfire) keep running inside the halves; the old whole-picture beat is off there. CSS "Showpiece wings flap". New showpiece
wings: add the id and its root height to `WING_FLAP`.

Like in the wind (same day, user: "still very static, only the shimmer; like in the wind"): each half is a chain of three pieces (root,
1/3 out, 2/3 out; `flapHalves` writes `--x1` / `--x2`): joints `.wf-j1` / `.wf-j2` nested inside the half bend after the flap with a phase delay
(`wf-bl/br` 3.4 s, `wf-tl/tr` 1.7 s), so a wave runs from the shoulder to the tips; only the leaf layers `.wf-cut` (`.wf-c0/c1/c2`) are clipped
(a clipped parent would cut its children), each repeats the wing content, 1.5% overlap hides the joints. Flap a little wider (12 / -10 deg).

## Ending a friendship (2026-12-18)
User photo of the reference's Terminate Romance rules (8 lines, broken-heart card, "Number of times terminated"): "a small addition to the rules of
making a friendship and parting". Ours (pact.js): End the friendship opens a light card (`pcEndAsk`: both faces on a dashed line with a cracked
golden friendship star, "<her> and <friend>", "Friendships ended: N" = optional `S.pact.e`, Keep it / End the friendship / "?" = `pcEndRules`, the
eight lines of `Pact.endRules`). Ending (`pcEnd`, `Pact.end`): no friendship on both sides; kept: outfits, titles, Friendship Coins, Love Lock
levels; stopped: Friendship / Together bonus, chest and anniversary gift (unclaimed lost), an unused Lantern Festival, daily swaps, Twin Mirage
coins, Friendship Pups rest. Friendship Warehouse contents come back to HER (`Pact.whReturn`): bag items by mail from "Friendship Warehouse"
(`mailKinds` 6 kinds a letter, up to 9,999 each), cards / Star Rites copies / companion gear straight in (gear past a full bag smelted to Spirit
Dust); with no items one "Friendship ended" letter. With one of her own heroes the roster warehouse is cleared and `roster.pend[slot]` marks the
other hero: when that hero is loaded (`heroSwitch`) or opens Friendship, `pcSyncEnd` ends its friendship too and mails it "<name> ended the friendship".
Sky Pass tasks like the reference's full list (2026-12-18, user photos of all Golden Pass Tasks): season tasks added for gear halls
(`gearhall` any run 3; Solo Sanctum entries 2; Moonless Deep / Spirit Pet Haven bosses 3; Starwoven Labyrinth bosses 1 / 2 / 4: `rlHallTick` in
realms.js ticks `hall_<id>` with the bosses defeated), Cloud War defenders 10 / 20 (`cloudkill`, ticked per defender in gear-ui.js), EXP Forest 2,
tomb chests 1, Guild War 2, Star Duel 2 (`duel`, every duel fight), a Gathering 1, fishing 1. 40 season tasks now. Placeholders.

## Elder Glyphs (2026-12-18)
User photos of the reference's "Ancient Will" (altar with four token slots and a centre skill, "Equip 4 pieces of 4-Star Purple tokens",
Skill use 0/2 + Skill Expansion, Smelt / Advance / Enhance, Will Essence per kind, Faith Temple with Spirit / Perfect / Supreme Orb and a prize
list, "Fallen God Wars" zone of the weekday, Sunday Chaos Zone drops all). Our own version: `src/glyphs.js` (rules `Glyphs`, UI below `GLYPHS_UI`,
CSS "Elder Glyphs" `.gl-*`), screen `glyphs`, Level road Lv. 950 (`glyphs`), Upgrade Hall card, Guide card (Gear), bag cards (`glyph` flag).
- Ten kinds: Primordial dew frost bloom storm ember gale (Elder Isles + Wishing Oak), Demigod moon star sky (Oak only), Supreme Dawnwyrm (Prism Orb
  only). A piece {k, s slot Crown / Ring / Codex / Talisman, q Blue / Purple / Orange / Red, st 1-5★, t tier = 1 + (Lv - 950) / 50}; base ATK 6,000
  ARP 2,500 or HP 60,000 DEF 2,500 x quality / stars / tier / grade / slot enhance (Glyph Dust; Skyshard `glShard` = 100 dust).
- Four of one kind on the altar light that kind's skill, Lv. = weakest piece's rank - 8 (Purple 4★ Lv. 1 ... Red 5★ Lv. 12), learned for good (`sk`);
  2 in use (`use`), 3 once three skills reach Lv. 6. Skills are lasting stats (Dew HP Bonus .3 a level ... Dawnwyrm All Stats .15).
- Advance: two more pieces of the same quality / stars / tier -> +1★ (after 5★ the next quality). Smelt -> dust. Will Essence per kind 0-10 (n+1
  essences `glEss<Kind>`): flat + percent stats, +5% to that kind's pieces a level.
- Elder Isles: Mon dew, Tue frost, Wed bloom, Thu storm, Fri ember, Sat gale, Sun Prism Rift (all Primordial); 2 runs a UTC day, 3 pieces + Skyshards +
  15% essence; needs 60% of the curve power of its tier. Wishing Oak: Dew Orb 50,000 gold, Sun Orb 2,000 Moon Pearls, Prism Orb 60 prisms (x10),
  prize lists in `Glyphs.orbs` (Demigod .02 / .1 / .5%, Dawnwyrm .05% Prism only).
- Optional save `S.glyph {bag[], eq[4], en[4], uid, dust, sk{}, use[], es{}, isl{d,n}, cl}` (`Glyphs.valid`), stats via `Glyphs.bonus` in `stats()`.
- Art (image model): `art-source/glyphs/{emblems,slots,items,altar,oak,isles}.webp` -> `glyph-*`, `forge-glShard`, `forge-glEss<Kind>` by
  `scripts/build-glyphs-art.py`; chat preview: STORE. Placeholders throughout.
Will Essence like the reference (2026-12-18, 15 more photos of its Will Essence pages: every essence its own five lines, "0/1 Activate", "<Kind> Token Basic
attribute Bonus", three Supreme kinds): each kind has its own Lv. 1 lines `Glyphs.kinds[].ess` (e.g. Dew HP 110,000 / DEF 2,500 / ELEM DEF 2,000 / HP Bonus 1.5% /
DEF Bonus 3%; Halo ATK 13,000 / Dodge / Crit Rate 3.5% / Crit RES 3.5% / ELEM ATK 4,500; rating stats of the photos / 2000 = our %), flat lines x level, percent
lines +`essPctGrow` 15% of Lv. 1 a level (`essFx`; `essStats` is gone). Supreme has three kinds now: Dawnwyrm (HP type), Wisp (lantern spirit: HP, Crit DMG,
Element DEF, skill Lantern Vigil Crit DMG) and Halo (radiant star: ATK, Crit, Crit RES, skill Halo Ascendant Crit); Prism Orb's top prize is any of the three
(`supreme()`), a new Prism Orb row Supreme Essence .3% (`sess`). Essence tab has grade tabs over the kinds. Emblems atlas is 4 x 4 (new cells 12 / 13 from
`art-source/glyphs/emblems2.webp`, image model), essence icons `forge-glEssWisp/Halo`. Placeholders.
Faith Temple details (2026-12-18, 9 more photos: Spirit Orb "consume gold continuously, if gold is insufficient continue until exhausted", Temp. Warehouse with
Organize / Withdraw, Fallen God Wars Tier Preview by level, Token Upgrade "Orange tokens are upgradable"): Wishing Oak glyphs (and glyphs that find the bag full)
go to the Oak Basket `S.glyph.tw` (`twMax` 200, then smelted; `add(s, p, basket)`): button on the Oak stage, pop-up `glBasketPop` (Organize `twSort`, Smelt Blue &
Purple `twSmelt`, Withdraw `twTake` as far as the bag holds; red dot in `due`). The Dew Orb's ×10 keeps going while the gold lasts (`draw` trims n). Tier-up:
Orange / Red glyphs climb one tier up to the glyph tier for `tuDust` 400 x tier (x2 Red) Glyph Dust (`tuCost`, `tuWhy`, `tierUp`, card button). Elder Isles quality
odds rise with the tier (`isleOddsAt`: T1 55 / 35 / 9 / 1 %, each tier Blue -4, Orange +3, Red +1) and a Tier Preview pop-up (`glTierPop`) lists T1-T12 with hero
level, recommended power and odds. Placeholders.
Economy check (2026-12-18): the sim now loads glyphs.js and the bot plays Elder Glyphs (both isle runs, the Dew Orb with gold above 3M, payers 10 Prism
Orb draws, Advance, the strongest four of one kind or Quick Equip, skills in use, Tier-up, essences, smelt, enhance; source `glyphs` in `--json`). Full
free bot, 70 days after the system opens (Lv. ~1065, T3): glyphs were 18% of power (pieces 13%, Will Essence 6%, skills .3%), a whale 15%. Every glyph and
essence stat x `Glyphs.statMul` .5 (photo numbers in the data unchanged): now ~10% (pieces 7, essence 3.3), like Starmask after its cut. Placeholders.
Calm flap (same day, user: "I don't like how the last ones are animated"): the three-joint wave bent the painting (feathers looked broken) and the
big glow made a blurry cloud. Now each half moves whole: slow even opening / closing about the shoulder (`wf-cl` / `wf-cr` 4.2 s: turn 5 deg +
narrow to .9), joints off, wing halo opacity .4 (CSS "Showpiece wings, calm flap" at the end of `stage.css`). The joint markup stays unused.

## Kids games and wings, fixes (2026-12-18)
User: "Seraph wings look cut; blend the cuts, no sharp lines"; Dragon Merge "background too strong, highlighted cells distract, glow around
the eggs too strong, eggs pale"; Racers "call it Boost with fire behind, acceleration not instant, the car starts with its rear wheels in the
air, the three tracks are the same, the Garage has no upgrades, paints from a plain one"; Bakery "the bright background merges with my buttons".
- Flapping wings (42-45): each half is one clipped layer again and a STILL copy of the wings lies on top around the root, faded by a mask
  (±9-20% of the width), so the cut line never shows (`flapHalves`, CSS "Showpiece wings without cut lines"); home glow .25.
- Dragon Merge: hologram far quieter (`MERGE_HOLO_LIT` 0 = no lit cells, lattice / wave / scan faint, darker muted ground); no halo pass,
  a small egg glow; eggs more vivid in pixels (`mergeEggBitmap`, `MERGE_EGG_VIVID` saturation 1.45, contrast 1.12; no ctx.filter).
- Rainbow Racers: GO is "Boost"; it is a throttle that opens over ~0.7 s (`thUp`, gas 760), boost pads push for .55 s (`push`, `pushT`)
  instead of setting the speed; a flame from the exhaust grows with the throttle, blue and bigger on a pad (`rcFlame`). Cars start at
  `Racers.start` 120 px, on the track. Every race builds a NEW track from a random seed (`Racers.gen(style, seed)`, `rand`): three styles
  with their own part weights, sizes and colours (Cloud Loop orange / easy, Rainbow Run striped body + pink sky / medium, Dragon Drop red-gold,
  big drops into big jumps, double loops / big jumps), at least a jump every third and a loop every half; par = a plain held run +8%
  (`Racers.par`). Garage (`rcGarage`): per car four upgrades 0-5 (Turbo Engine top speed +6%, Sticky Wheels acceleration +12%, Rocket Boost
  +6%, Super Springs jumps +6%; 20 / 40 / 70 / 110 / 160 stars) and eight paints (Classic free, Sky Blue / Mint 30, Sunny / Candy Pink 40,
  Grape 50, Gold 100, Rainbow 150; recoloured in pixels, `rcPaintCanvas`). Every star collected in a race goes to the bank
  (localStorage `wow-racers` {bank, gar{car:{engine,wheels,boost,spring,paint,own[]}}}); best times per track are gone (tracks differ).
- Cloud Bakery: while baking the kitchen is blurred (5 px), less saturated and under a light veil; used ingredient cards and the step row
  are solid (CSS "Cloud Bakery, calm kitchen"). The lobby keeps the sharp painting.

## Spoon, no text selection, Petal Swap second look (2026-12-18)
User: "the spoon has a little stripe on the left; after I put it down I cannot grab it again"; "it is not a website: holding a button must
never select text"; Petal Swap "weak design: 1, 2, 3, where do I go; the top text is weak; nothing is clear how to play, too many flowers in
level 1; better pop effects; more polish".
- Cloud Bakery spoon: the stray red sliver beside the spoon painting is cut in the atlas (`solo()` keeps the biggest piece, only cell 6 of
  bake-cakes, `build-kids-art.py`). The spoon lies with its scoop in the batter and the handle up-right, can be grabbed again any time (pointer
  events on, a press anywhere on the stage stirs; on the spoon the grip keeps its offset), the scoop stays inside the bowl, stirring back and
  forth counts too (|angle|), a little swirl of batter follows it.
- No text selection anywhere: CSS at the end of `stage.css` (`user-select` / callout off for everything but input / textarea /
  contenteditable, no image dragging) and `selectstart` / `contextmenu` blocked outside typing fields (end of `app.js`).
- Petal Swap: boards grow with the level (`Petal.level(n).N`: Lv 1-2 6 x 6, Lv 3-5 7 x 7, then 8 x 8; kinds 3 / 4 / 4 / 4 / 5 ...; Lv 1 = one goal
  of 10 flowers in 15 moves); every rule reads `g.N` (`adj(a, b, N)`). A random-move player clears Lv 1-8 ~90-100%. A helping hand slides the
  hinted flower onto its neighbour after 1.3 s on Lv 1-3 (2.5 s kid mode, 6 s later), the two cells glow; a tip per level (`PT_TIPS`).
  Map: ivory ribbon title, a winding garden path (SVG, the cleared part pink), medallion levels (pink with stars when cleared, big gold
  with a "Play ▶" flag and its goal flower for the next, pale with a padlock later, a gift every 5th). Board: Level / round Moves / Score
  chips, a "Collect" card with progress bars. Effects: the matched flower swells and fades, petals fly and fall, "+points" floats,
  flowers squash when they land, specials glow, "Line Blossom!" / "Seed Bomb!" / "Rainbow Bloom!" when made, the board shakes on blasts.

## Starfall Comet higher (2026-12-18)
User (Fashion photo): "these wings sit very low, a little higher". Wing 30's root is painted at the very bottom of its picture (centre alpha from
66% down), so it hung below the shoulder blades. `WING_LIFT` (app.js) lifts a wing's fit box by frame px: `fashion-wing-30` 45. Riding wings
(`RIDE_WING_FIT`) unchanged. New wings with a low root: add them to `WING_LIFT`.

## Every pair of wings flaps (2026-12-18)
User: "this animation came out well, give every pair of wings the same; even the simplest wings swaying like this look beautiful". `WING_FLAP`
(app.js) now holds a root height for every wing: fashion wings 1-41 measured on their paintings (middle of the alpha in the centre column - .04,
calibrated on 42-45) and the starter wings w0-w3 (from `WING_ROOT`). Home standing / riding and the Fashion stage use the calm flap for all of
them. The light sweep inside the flapping halves is softer (`.wf-sweep` opacity .45, bands in screen mode) so dark wings (14) never flash white.
Economy of wings (which looks move to shards / paid / gacha) is open: proposed to the user, not built.

## One Start, small New hero chip (2026-12-18)
User: "why press Start, then Start game again? nobody does that"; "the New hero slots are big, as if you must have three". The title's Start now
enters the game at once with the hero last played (`heroStart` with the active slot); a small chip above it (face, name, "Lv.N · Change hero ›",
`.ht-hero`) opens hero select. Hero select shows only the heroes she has as cards, plus ONE small dashed chip "+ New hero n/3" under them
(`.hs-add`); its button reads Play. CSS "One Start" at the end of `stage.css`. Notes above about the title -> heroes -> Start game flow are outdated.

## One pop-up look (2026-12-18)
User: "very many windows open in odd, wrong styles, as if each window is another game; consistency is the key". Cause: the base `dialog` was the old
brown v301 card (`body dialog` in stage.css), and only rooms that added `bw-pop` got the light card, so pop-ups were brown, ivory or blue-headed.
Now `modal()` gives EVERY dialog the class `bw-pop` (light ivory card, gold rim, one title style, CSS "One pop-up look") and `popup()` adds the
compact size `den-pop`. `popInk()` (app.js, run after each dialog opens) turns light text left from the brown dialogs into dark ink when it sits on a
light surface, and dark brown tiles / buttons into ivory ones with a gold rim (pictures and coloured bands are left alone). Item card heads are an
ivory band tinted by rarity, Settings tabs ivory, the Star Rites prize card light with a lilac sky behind the art. New pop-ups: use `popup()`, add
content styles only, never another card colour.
- Idle Training window redrawn (topup.js `loginShow('idle')`, CSS "Idle Training, game style" `.li-*`): narrow card, gold ribbon, hourglass with time
  away and a fill bar to the 24 h cap, lilac EXP card, drop tiles, pale gold Claim.
- Ranking Rush home card: the theme name wraps onto two short lines ("Hallowed / No.1"), smaller text, never wider than the card.
- Dragon Merge: the game title reads Dragon Merge (it said "A Little Wonder"); sideways (landscape) the dock stacks its buttons one per row with
  labels on one line, eggs 5 x 2 (CSS "Dragon Merge sideways").

## Rainbow Racers, longer races (2026-12-18)
User: "the race lasts 10-15 seconds; make it 1-2 minutes and much more interesting". Tracks are 46k / 46k / 52k px long (Cloud Loop ~60-70 s, Rainbow
Run ~70-85 s, Dragon Drop ~90-100 s), a jump at least every `jumpEvery` 2200 px and a loop every `loopEvery` 3600 px. Each style has three zones
(`zones`, `tint`): two checkpoint arches (`trk.cps`, green-white, "Checkpoint!" + a zone banner) split the track, the sky tint changes zone by
zone. Solo races have three rival cars (`Racers.rivals` Zoomy / Sparky / Puffin, `rivalTick`: hold Boost, a small rubber band toward the player,
a Turbo every 20-32 s; drawn at .82 size with their names); the place pill shows 1st-4th (`Racers.place`). Turbo: every star fills the meter,
`turboStars` 20 make it full, the round Turbo button (left) then pushes for `turboT` 2.6 s (`turboGo`). Progress bar under the top pills: rivals'
dots, the player's big dot, checkpoint ticks, flag. Result: place, time, stars (3 = 1st, 2 = 2nd, 1 = else, `placeStars`); a place bonus to the
garage bank 15 / 8 / 4 stars. Sim: a plain held Boost finishes 2nd-3rd, using Turbo wins. Garage prices x6 (upgrades 120-960, paints 180-900) since a
race now brings ~150-250 stars. Star checks use a binary search (`Racers.near`). Play together has no rivals (two players, split screen).

## Bloom Blocks, second look (2026-12-18)
User (screenshot of a dragged piece stuck over the lobby): "a complete mess, we don't understand how to play, nothing works; fully polished, make no
mistake". Rules unchanged except: the pale white-wing tile is no longer dealt (`dealTiles` 7; old runs keep it), stars at 400 / 1,500 / 4,000 and chests
at 1,500 / 4,000 points (a full bot game is ~1,200), new pure helpers `Blocks.preview` (lines a drop would burst), `tapSpot` (tap placement),
`hint`. UI below `BLOCKS_UI` rewritten (classes `.bz-*`, CSS "Bloom Blocks, second look"):
- Lobby: a three-step How to play with tile pictures (Drag a piece / Fill a line / It blooms!), stats, family bar, Play / Continue.
- Game: score in the middle (counts up), Best chip, a Streak chip, "?" rules card; a framed 9 x 9 board; a message line; three big tray slots with
  one shared cell size. Dragging: the piece floats above the finger at board size and SNAPS onto the cells where it fits (what you see is where it
  lands), lines that would burst glow gold, a drop that does not fit flies back with a message. A short tap selects a piece, a tap on the board places
  it around the tapped cell. Pieces with no room turn grey ("No room"). New pieces slide in. Game over greys the board, "No more room!", then the result.
- First game: an animated hand drags a piece onto a fitting spot until she does it (`blkHand`), then a line explains bursting (`S.blocks.tut` 1 / 2);
  after 10 s idle the best move glows (`blkIdleArm`).
- Robustness (the stuck piece): one drag at a time, pointer capture + window listeners filtered by the finger and removed on every exit (`d.off`),
  `blkClean()` on leaving (also from `openScreen`, page hide, resize mid-drag, a drag whose slot vanished). The reward is paid the moment the run ends
  (`blkSettle`, run marked `paid` until the result is shown), so leaving or starting a new game at once never loses it; a finished run found later
  is settled on the next lobby / new game. Checked with a touch bot (whole games of ~100 moves, no failed drop, no ghost left), two fingers, leave
  mid-drag, page hide mid-drag, re-entering during the tutorial, game over then New game at once (paid, no result over the new game).

## Cloud Bakery, third look (2026-12-18)
User: "a lot of buttons not working (chocolate on the blueberry cake), the candle is not centred, the chocolate cake has bits of blueberry,
smaller bites, the star flash is poor; polish every step". `build-kids-art.py grouped()` (scipy) cuts bake-items / bake-tops by shape: the
biggest pieces in reading order, small bits joined to the nearest one, each picture centred (no stray neighbour bits). The UI after `BAKERY_UI`
is rewritten (`.ck-*`, CSS "Cloud Bakery, second look" + "bigger scenes"): a step track, a speech bubble, numbered ingredient cards (tap or
drag; a tap during a pour is queued, `bkr.queue`, so quick taps never get lost), per-ingredient pour effects (flour dust, sugar twinkles, egg
crack, butter, milk stream, flavour pieces), stir with the finger (a spoon and a swirl follow, 3 turns), pour into the tin (stream, the tin
fills), bake (the tin flies into the oven, Ding), decorate (tap a topping then the cake, or drag it; every topping works on every cake),
eat (bite radius `biteR` .075 of the cake, only the cake is bitten, words every third bite never on top of each other), and an in-room
finish card (rays, three popping stars, the cake photo, Bake another / Mini Games). All effects live in `#ckFx` inside the room.

## Next task line (2026-12-18)
First step of the rule above. The home Quest Board pill is the next-task line (`src/nexttask.js`: rules `NextTask`, UI below `NEXTTASK_UI`,
`homeNextTask()` in `home()`, CSS "Next task line" `.nt-*`): picture, "Defeat guardians", sub line, n/of, Go. `NextTask.pick`: an Activity
chest ready first, then the first unfinished Daily Must-Do row in the day's order (`order`: Guardian Hunt, EXP Forest, Material Dungeons,
Challenge, Realms, Roulette, Arena, Cloud War, ...; rows whose level or screen is locked are skipped, `usable`), then a reward waiting
(`homeClaims`), then an upgrade that can be done now (Upgrade Hall `hallEntries` due), else "All done for today!". A tap opens that place.

## Home icons, one style (2026-12-18)
User: "the same sizes and font for every caption and icon, in our airy Wings style, crisper, more polished, one style". CSS block "Home icons,
one style" at the end of `stage.css` (variables on `.city-hud`: `--hcap` caption size clamp(10px, 1.65cqw, 15px) (9px min under 700 px wide),
`--hglyph` event / promo / right-column picture, `--hfeat` Garden / Challenge / Mini Games one size up): every home icon caption is ONE line,
Arial 800, white with a crisp 1px plum outline (no blur); every "!" is the same 16 px round red dot on the picture's top-right corner (Holiday /
Sky Pass notices moved inside the picture); every time chip (Vow, Elite Sale, Sky Pass, Fishing Open) is the same ivory pill on the picture's
top. Short home captions `HOME_SHORT` / `homeCap` in app.js (Holiday, Fest, Treasure, Vow, Expedition, Mythic, Sprint; First Top-up reads
Starter; full names stay in aria-label). Place tag sits under the wallet (`calc(3% + 37px)`), the Rush card under it, the right column and
Daily ... follow (on screens under 820 px tall the Rush card drops its picture). Fixed: the Star Rites home card's ultra art (`.ff-pair`) took
the caption band's style and showed an empty ivory box. Checked 590 x 690, 820 x 1180, 1024 x 1366, 1180 x 820 (no caption touches another).
Star Rites as an icon (same day, user: "define the gacha like all the other icons; the square card is limp and not noticeable"): `homeGacha()`
returns a normal home icon `.city-icon.city-rites` (painted altar `left-rites`, image model with left-elite as style reference,
`art-source/ui/left-rites.webp`, `build-hunt-art.py`; caption "Star Rites", the red "!" dot for a free pull, no time pill) in the left column's
4th row under the promotions (shown folded too). The old `.city-gacha` card is no longer drawn; the tutorial points at `.city-rites`. A time
pill next to a "!" dot shifts left so the dot never covers it.
Left column as one grid (same day, user photo of the reference home: icons three a row, the gacha one of them): `.city-left-events` is ONE
grid of three columns; expanded, the events and promotions flow through it (`display:contents`), Star Rites first among the promotions
(`homeGacha()` inside `.city-promos`, and in the folded row after Top-up / Elite Sale), the fold arrow is the last cell (`order:1`). It ends
above the left pet at 590 x 690 ... 1180 x 820.
Home icons, second look (same day, user: "no plates hung on the icons; the time small and pale green under the name like the reference;
smaller icons that never overlap; even rows, no lonely icon below; never onto the pets or the heroes"): the time of Vow / Elite Sale / Sky Pass
(`small.city-time`) and Fishing's Open / "in ..." sit UNDER the caption as small pale-green text with a thin dark-green outline (no pill); icons
are smaller (`--hglyph` min(5.9cqw, 4.3cqh)); the left block is a centred flex grid, `--cols` from `homeCols(n)`: full rows when the count allows
(3 or 4 columns), at most 5 rows on a tall stage (height / width >= 1.3), 4 rows otherwise (590 x 690, landscape), so it ends above the pets; a
short last row is centred; every cell has room for the caption and one time line; the fold arrow is a small line below. Recomputed on resize.
Cloud War `CLOUD_SLOW_MAX` stays 4 (set to 2 and reverted the same day, user: "a weak hero on an OLD server must stay slow, or everyone makes alts that get in the way of the main heroes; a new server starts everyone weak and grows linearly"; every new hero opens its own server here, so a fresh hero fights at the normal pace).

## Elder Isles like Fallen God Wars (2026-12-18)
User photos of the reference's Fallen God Wars (lands by weekday, 4-wave fight with "Remaining time", "Obtain ..." lines, Victory with Exit /
Once more (2), Tier Preview with Willpower 0 / 900 / 1800, Sweep Campaign, Ancient Will "Willpower: 100 / 600"). Elder Glyphs (`glyphs.js`):
- Willpower `Glyphs.will(s)` = every worn glyph `willStar` 100 x stars x `willQ` [1, 1.5, 2, 3] by quality (shown on the altar top and the isles).
  Isle tier T opens with its hero level (as before) AND `willStep` 900 x (T - 1) willpower (`willNeed`, `isleTop`, `isleTierWhy`); the player
  picks the tier with chips T1 ... (optional save `S.glyph.it`, `isleSetTier`, `isleT`); pieces come at the chosen tier.
- Challenge = a 4-wave fight drawn over the isle map (`glIsleFight`, ~17 s, `GL_WAVE_MS` 4.2 s a wave: hero vs guardian paintings, the isle's
  own guardian as wave 4, foe HP bar, damage numbers, a "Remaining time" clock from 05:00, "Obtain <item> ×n" lines as waves fall; no Skip).
  Rewards are paid before it is drawn. Sweep (instant) once the tier was cleared. Result "Victory!" / "Swept!" with Exit and "Once more (n)"
  while chances are left. Tier Preview lists Willpower per tier. Isle pins read "Open on Mon" ... Placeholders.

## Zephyr Choir (2026-12-18)
Owner: "new daily systems of our own: open a room, farm its dungeon a few times a day, raise it, a little stronger every day". Our own
design: five wind spirits sing on a cloud stage at dawn. `src/zephyr.js` (rules `Zephyr`, UI below `ZEPHYR_UI`, CSS "Zephyr Choir" `.zc-*`
at the end of `stage.css`), screen `zephyrRoom`, opener `zephyrOpen(from)`, Level road Lv. 450 (`Unlocks.list` id `zephyr`), Upgrade Hall
card (Spirits tab, "Harmony N"), Power Up row, Guide card (Companions section), bag item cards (flag `zph`). Placeholders throughout.
- Spirits (`Zephyr.spirits`): Lyra the Breeze Sylph (ATK), Aurel the Gale Falcon (ARP), Nimbo the Cloud Calf (HP), Pearl the Dew Moth (DEF),
  Solvi the Aurora Fox (ATK + HP). Each levels 0-200 with Breeze Essence (`zphEssence`, `need(lv)` = 3 + floor(lv / `needStep` 7)); flat
  stats `per` x `WonderScale.grow(lv)`. Breakthroughs at Lv. 50 / 100 / 150 need 1 / 2 / 3 Gale Crystals (`zphCrystal`, `gates`, `gateCost`).
- Harmony = the lowest spirit level; every `tierStep` 10 = a tier, `harmonyPer` ATK / HP / DEF Bonus +.3% a tier for the hero. The room
  shows the ring in the middle of the arc, "Harmony N · Next tier at M: raise <weakest>", the weakest spirit with a still mint glow + tag.
- Songs: three per spirit at its Lv. 20 / 60 / 120 (`songAt`), lasting stats (flat, then a rating %, then a bonus %).
- Feed = one level (or the breakthrough in front of it, `step`); gold "Level up all evenly" (`even`) raises the lowest spirit that can rise
  while the bag lasts.
- Gale Ridge (`MatDun.list` id `zephyr`, opens Lv. 450 / 500 / 550 / 600, mats 6 / 10 / 16 / 24): zephyr.js wraps `MatDun.pay` / `drops` (no
  edits in materials.js): Gale Crystal chance `hall` 15 / 20 / 28 / 36 % a run; Saturday and Sunday UTC a storm doubles the essence
  (`storm`, `stormIn`, `stormMul`), the room says "Storm weekend · Gale Ridge pays double" or "Next storm in Nd". The room's bottom line is
  the shared daily dungeon bar (`SKIN_DUN.zephyr`, `skinDunBar`), its "Gale Ridge" button opens the Material page (`skinDunGo`).
- Optional save `S.zephyr {lv[5], b[5]}` (`Zephyr.valid`: lv <= the cap of its breakthroughs, a breakthrough needs its gate level).
  Stats via `Zephyr.bonus` in `stats()`.
- Sim (full free bot, the bot runs `Zephyr.even` daily, source `zephyr` in `--json`): harmony ~75 and ~4.9% of power 40 days after Lv. 450
  (day 55), harmony ~110 and ~5.8% at day 75.
- Art (image model, the elf paintings as style reference): `scripts/art-source/zephyr/{bg,sylph,falcon,whale,moth,fox,songs,ridge,essence,
  crystal}.png` -> `zephyr-bg` (1024 x 1536), `zephyr-<spirit>` (full size, the faint haze around a figure cleared), `zephyr-songs` (5 x 1 of
  256), `zephyr-ridge` (1536 x 1024), `forge-zphEssence|zphCrystal` by `scripts/build-zephyr-art.py`; chat preview: `zephyr-*` in `STORE`,
  zephyr.js in bundle-events after starform.js.
## Starlit Loom (2026-12-18)
Owner: "our own daily systems in the Wings style" (open a room, farm its dungeon, a little stronger every day). `src/loom.js` (rules `Loom`, UI below
`STARLIT_LOOM_UI`, CSS "Starlit Loom" at the end of `stage.css`, prefix `.sl-`: `.loom-` belongs to Gear Crafting), screen `loomRoom`, opener `loomOpen(from)`,
Level road Lv. 750 (`Unlocks.list` id `loom`), Upgrade Hall card (Spirits, "n / 8 lines"), Power Up row, Guide card (Companions), bag card of the spool.
- A celestial loom with a 3 x 3 tapestry. Threads of light: five colours (Dawn gold ATK, Sky DEF, Rose HP, Leaf ARP, Moon ELEM ATK / DEF) x five grades
  (Spun I-V, flat stats x `gradeMul` 1 / 2.2 / 4.5 / 9 / 18). Tap a thread, then a cell (a set cell swaps); tap a placed thread to take it off; a second
  tap on a bag thread opens its card (stats, Spin, Recolour).
- A full row, column or diagonal of ONE colour lights the line (gold stroke, still glow): the colour's percent `line` x `lineMul` of the weakest grade.
  All nine set = Woven (All Stats +.15% x lineMul), nine of one colour = Radiant Tapestry (+.5% more, all eight lines). Patterns list groups lit lines by
  colour; one hint line names the next step (`Loom.hint`).
- Spin: 3 of one colour and grade -> 1 of the next (Spin / Spin all). Stardust Spools (bag item `slSpool`) recolour a thread (1 / 2 / 4 / 8 / 16 by grade).
  Spool bag `cap` 80; a thread arriving at a full bag becomes Spools. Auto weave (`autoLayout`: row / column / radiant / X templates + single-cell
  changes, scored against her typical stats at her level).
- Material Dungeon Weaver's Spire (`MatDun` id `loom`, Lv. 750 / 800 / 850 / 900, 2 free runs, Auto Sweep / Must-Do rows): Spools (`mat`) and 3-5 threads a
  run (`Loom.dun` odds by difficulty, x sweep multiplier) straight into the spool bag. Results / drop lists show them through display-only bag entries
  `slT<colour><grade>` / `slThread` (`virt`, `img` = the thread picture; never in `s.bag`). New MatDun field `show(diff)` adds a tile to the dungeon's reward row.
- Power (sim, full free bot, 40 days after Lv. 750, day 110): 4.7% of power (rose Radiant at grade IV); Radiant V of any colour ~6-9%. Sim bot plays it
  (gathers one colour by recolouring, Spin all, Auto weave; `SIM_SRC.loom`).
- Optional save `S.loom {b: {"g1": n}, c: [9 keys or '']}` (`Loom.valid`). Art (image model): `art-source/loom/` -> `sl-bg`, `sl-loom` (cells measured by the
  builder: `LOOM_CELLS`), `sl-th-<c><g>` (320 px), `sl-spire`, `forge-slSpool` by `scripts/build-loom-art.py`; chat preview: `sl-*` in STORE. Placeholders.
## Moonbloom Terrace (2026-12-18)
Our own daily system (not the Sky Garden): `src/moonbloom.js` (rules `Moonbloom`, UI below `MOONBLOOM_UI`, CSS "Moonbloom Terrace" `.mbl-*` at the
end of `stage.css`; `.mb-` belongs to the purchase pop-ups), screen `moonRoom`, opener `moonbloomOpen(from, tab)`, Level road Lv. 550 (`moonbloom`),
Upgrade Hall card (Spirits), Power Up row, home Claim row "Moonbloom ripe", Guide card (Companions), bag cards (`moonb` flag). Placeholders throughout.
- A moonlit crystal terrace with six beds (`MB_BEDS` = their centres on the painting): 3 open, 4 / 5 / 6 at hero Lv. 600 / 650 / 700 (`BED_LV`).
  Star Seeds (bag items `mbSilver` / `mbAzure` / `mbGolden` / `mbPrism`) grow on the real clock 2 / 6 / 12 / 24 h in three stages (sprout, bud, ripe
  flower with a soft glow); the flower kind is chosen at planting (colour by the seed's `odds`, then a kind), so a bud shows its colour. Moon Dew
  (`mbDew`) takes `DEW_CUT` 30% of the time left (at least 10 min). Plant all (short seeds first) / Harvest all; one hint line says what to do.
- Twelve flowers in four colours (silver HP / DEF, azure DEF, gold ATK / ARP, rose mixed): the first bloom puts a kind in the Moon Vase with flat stats
  (`flowers[].give`); stars 1-10 need `STAR_NEED` 1,2,2,3,3,4,4,5,6,7 more blooms (38 a kind, 456 for the whole vase; a deviation from "every bloom a
  star", so the vase lasts ~3 months); every star adds the stats again. All three kinds of a colour = a set % (HP / DEF / ATK / ARP Bonus, +`SET_STEP` 0.1% per star
  of its lowest kind); all twelve = All Stats +1% and the "Moon Vase Keeper" ribbon. Twin blooms (`twin` .1 / .25 / .6 by seed). No bad luck: a
  kind at 10 stars is never picked (or harvested) while another is not; with all at 10 a bloom becomes 3 Moon Dew.
- Moonlit Grove (`MatDun.list` id `moonbloom`, Lv. 550 / 600 / 650 / 700): Silver seeds (`mats` 1 a run, x2 swept), Moon Dew, Azure / Golden chances, Prism only on
  the hard floors (`Moonbloom.hall`); the list entry carries `pay` / `hall` functions read by two generic lines in `MatDun.pay` / `drops`. Prism seeds
  are also a Celestial Bloom rare prize (pushed into `Rites.rareBy.bloom` by moonbloom.js, value 400).
- Optional save `S.moonbloom {b:[{s,f,at,d}|null x6], v:{flowerId: blooms}, n}` (`Moonbloom.valid`). The sim bot visits 5 / 3 / 2 times a day.
  Sim (full free bot, Lv. 550 on day ~28): 40 days later (day 68, Lv. ~750) 161 blooms, Moonbloom = 4.9% of power; day 120 almost full (5.4%).
- Art (image model): `scripts/art-source/moonbloom/` (bg, grove, flowers-<colour>, sprouts, buds, items) -> `moonbloom-bg`, `moonbloom-grove`, atlases
  `moonbloom-flowers` (4 x 3 of 512, order of `Moonbloom.flowers`) and `moonbloom-stages` (4 x 2 of 384), `forge-mb*` by `scripts/build-moonbloom-art.py`;
  chat preview: `moonbloom-*` in STORE.

## Dragon Merge background still (2026-12-18)
User: "the background must not glow, shimmer or have a band running left to right and top to bottom; it must not draw the eye at all".
`drawMergeHolo` draws only the dark teal-violet glass and a faint hex lattice (lines .06, dots .07), with no wave, twinkling cells, scan
band or scanlines; the drifting gold motes (`drawBattleAtmosphere`) are no longer drawn in Dragon Merge. Eggs keep their own glow.
Then a sky (same day, user: "a sky, not honeycombs; dark, closer to the game"): the nest background is a still dark dusk sky painting
`merge-sky` (image model, `art-source/merge/sky.png`, `scripts/build-merge-sky.py`), drawn to cover the canvas height; no lattice any more.

## Celestial Atlas (2026-12-18)
Our own daily system (not the Zodiac Wheel, not the Starform hologram): a painted night-sky dome over a little garden observatory.
`src/atlas.js` (rules `Atlas`, UI below `ATLAS_UI`, CSS "Celestial Atlas" `.cat-*` at the end of `stage.css`), screen `atlasRoom`, opener
`atlasOpen(from, c)`, Level road Lv. 650 (`atlas`), Upgrade Hall card (Spirits, "n stars"), Power Up row, home Claim row "Comet star (free)",
Guide card (Companions), bag cards (`catl` flag). Placeholders throughout.
- Six constellations of our own open at Lv. 650 / 700 / 750 / 800 / 850 / 900 (`Atlas.cons`): Dawn Swan (ATK), Sky Lantern (HP), Winged Hart
  (ARP), Moon Lily (DEF + ELEM DEF), Sky Harp (ELEM ATK + ATK), Star Fox (ATK + HP); 8-9 stars each (`stars` [x, y % of the figure square, big],
  `links`). Star 0 is free and needs no line; every other star can be lit only when a line joins it to a lit star (`reach`), so the player picks
  the route. Price `DUST_BASE` 20 + `DUST_STEP` 9 x stars lit in the whole atlas, in Starglow Dust (`caDust`). A lit star gives its constellation's
  flat `per` (bright stars x2).
- All stars lit = the spirit wakes: the painted figure fades in over the lines (ghost at .16 before) and its `spirit` percent counts; all six =
  All Stats +1.5% and the "Keeper of the Atlas" ribbon. An awake constellation rises in Brightness 1-10 (Brightness n needs n Starglass Lenses
  `caLens`): star stats x (1 + .15 x `WonderScale.grow(b)`), spirit x (1 + .08 b).
- Comet star: every UTC day one unlit star that can be lit (next to a lit one, open constellation, seeded by the day) is free (`cm` [day, c, i];
  a day without a candidate looks again once a first star is lit). Drawn with a small static comet and a "Free" tag.
- Starwatch Observatory (`MatDun.list` id `atlas`, Lv. 650 / 700 / 750 / 800, dust 6 / 10 / 16 / 24, lens 12 / 16 / 22 / 30% a run; `pay` / `hall` /
  `show` hooks of the list entry). Sim bot: comet, first stars, bright stars first, then Brightness.
- Optional save `S.atlas {l:[6 bitmasks], b:[6], cm:[day, c, i]}` (`Atlas.valid`: lit stars must hang together from star 0, brightness only on an
  awake constellation). Stats via `Atlas.bonus` in `stats()`.
- Sim (full free bot, Lv. 650 on day ~46): day 86 (Lv. ~815) Swan / Lantern / Hart awake, Brightness 2-4, Lily partly: 5.3-6.1% of power.
- Art (image model): `scripts/art-source/atlas/{bg,observatory,fig-<swan|lantern|hart|lily|harp|fox>,icon-dust,icon-lens}.png` -> `atlas-bg`
  (1024 x 1536), `atlas-observatory` (1536 x 1024), `atlas-<id>` (1024 square, never cropped: star positions are % of it), `forge-caDust|caLens` by
  `scripts/build-atlas-art.py`; chat preview: `atlas-*`, `forge-caDust|caLens` in STORE, atlas.js after moonbloom.js in the bundle.
## Rainbow Bridge (2026-12-18)
Our own daily system: seven crystal arches climb from Reina's flower island to a far sky castle. `src/rainbow.js` (rules `Rainbow`, UI below
`RAINBOW_UI`, CSS "Rainbow Bridge" `.rbw-*` at the end of `stage.css`; `.rb` belongs to the rainbow wings), screen `bridgeRoom`, opener
`rainbowOpen(from)`, Level road Lv. 850 (`rainbow`), Upgrade Hall card (Spirits, "n / 7 arches"), Power Up row, Guide card (Companions), bag cards
(`rbw` flag). Placeholders throughout.
- Arches light IN ORDER (Ruby ATK, Amber ATK + HP + Crit, Sunlit HP, Verdant DEF, Skyglass ARP, Twilight ELEM ATK, Amethyst ELEM DEF) by a one-time
  Light Trial: power >= `trialF` .7 x `WonderScale.power(trialLv)` (Lv. 850 / 875 / ... / 1000); the arch lights with a beam of its colour, then
  `resultShow` "Arch lit!". A lit arch levels 0-100 with Rainbow Shards (`rbwShard`, `need(lv)` 6 + floor(lv / 5)); flat stats `per` x
  `WonderScale.grow`, Amber also Crit .012% a level; every `glowStep` 20 levels a percent glow step (ATK / HP / DEF / ARP Bonus .5, Crit DMG 1.5,
  ELEM ATK / DEF Bonus .8). Lv. 50 is a breakthrough: `gateCost` 2 Prism Dew (`rbwDew`). Feed / Feed max.
- Bloom: each UTC weekday one arch blooms (Monday Ruby ... Sunday Amethyst, `bloomOf`): feeding it costs half; stats do not change by day (`bloomMul` 1; the first build had x1.5, removed: power must never dip at midnight).
  The room says today's and tomorrow's. Power swings a little with the day's arch.
- Rainbow Walker: all seven arches Lv. 50 = All Stats +1%, all at Lv. 100 = +1.5% more (`walker`).
- Prism Falls (`MatDun.list` id `rainbow`, Lv. 850 / 900 / 950 / 1000, mats 8 / 12 / 18 / 26, `pay` / `hall` hooks): shards + Prism Dew chance
  7 / 10 / 14 / 18 % per roll. The room's bottom line is the shared daily dungeon bar (`SKIN_DUN.rainbow`).
- Room: the 2:3 painting fitted to the stage height (blurred copy at the sides), arches laid between the points of `RBW_PATH` (each arch picture
  stretched to the distance and turned to the angle, `rbwArchGeo`), lit = coloured, unlit = pale, the hero's face (`reinaFaceUrl`) on the end of the
  last lit arch; side cards (CP + "Blooms today" left, "n/7 arches lit" + next arch power bar right; a stage narrower than 5:4 shows a bloom pill
  instead); hint line at the stage bottom (`Rainbow.hint`: trial ready, bloom arch, breakthrough, lowest arch, dew, shards); seven emblem tiles;
  the chosen arch's panel; the Rainbow Walker line.
- Optional save `S.rainbow {o, lv[7], b[7]}` (`Rainbow.valid`: unlit arches 0, Lv <= 50 before the breakthrough). Stats via `Rainbow.bonus` in `stats()`.
- Sim (full free bot opens it on day ~99; bot: every trial, shards to the bloom arch first, then evenly): 40 days later (day 139) all seven lit at
  Lv. ~42, 4.2% of power; whole bridge at Lv. 100 by day ~185 (9.7% with the Walker).
- Art (image model): `scripts/art-source/rainbow/{bg,arch,emblems,items,falls}.png` -> `rbw-bg` (1024 x 1536), `rbw-arch-<colour>` (one pearl arch
  tinted seven ways) + `rbw-arch-pale`, `rbw-emblems` (7 x 1 of 256), `rbw-falls` (1536 x 1024), `forge-rbwShard|rbwDew` by
  `scripts/build-rainbow-art.py`; chat preview: `rbw-*` in STORE, rainbow.js after moonbloom.js in the bundle.
Unlit arches drawn as readable pale crystal (thin blue-grey outline and shadow; they vanished in the clouds), the next arch with a gold rim.

## Skyship Voyage (2026-12-18)
Our own daily system (not Isle Expedition): `src/skyship.js` (rules `Skyship`, UI below `SKYSHIP_UI`, CSS "Skyship Voyage" `.ssv-*` at the end of
`stage.css`), screen `shipRoom`, opener `skyshipOpen(from, tab)`, Level road Lv. 350 (`skyship`), Upgrade Hall card (Spirits, "Rank N"), Power Up row,
home Claim row "Skyship crew back", Guide card (Companions), bag cards (`sship` flag). Placeholders throughout.
- Reina's cloud ship at a sky harbour, five parts (Sails ATK, Hull HP, Figurehead ARP, Lantern DEF, Compass ATK + HP), each Lv. 0-200 with Sky
  Timber (`svTimber`, `need(lv)` = 5 + floor(lv / 6)); flat stats `per` x `WonderScale.grow(lv)`. Breakthroughs at Lv. 50 / 100 / 150 need 3 / 6 / 9
  Cloud Silk (`svSilk`, `gates`, `gateCost`). "Level up all evenly" (`even`) raises the lowest part while the bag lasts.
- Ship rank = lowest part level / 25 (0-8): ATK / HP / DEF Bonus +.4% a rank (`rankPer`), voyage loot +5% a rank (`RANK_LOOT`), farther islands.
- Voyages: 2 berths (3rd at hero Lv. 450, `BERTH_LV`); a crew sails to one of twelve islands (`islands`: region, rank, 2 / 4 / 8 h, fixed `give`
  + chance `odds`) on the real clock, one crew an island; a returned crew is collected with one tap (Collect / Collect all, rewards fly up from the
  berth, no window unless an island was charted). Compass Shards (`svShard`, from Lanternfly Reef, Coral Arch, Aurora Glacier, Comet Harbor,
  Dawncrown Isle) are a Tailwind: up to an hour off a voyage each (`wind`).
- Sky Chart tab: the first return from an island charts it for good (flat stat `chart`, bitmask `S.skyship.c`); all four of a region give a bonus
  (Breezeway Isles HP Bonus 1.5, Sunset Shoals ATK Bonus 1.5, Starlit Reach All Stats 1). Islands open by ship rank 0,0,0,0, 1,1,2,2, 3,4,5,6.
  One hint line says the next step (collect / sail to the next island to chart / raise the weakest part / next return).
- Cloudreach Shipyard (`MatDun.list` id `skyship`, Lv. 350 / 400 / 450 / 500, mats 4 / 6 / 9 / 12): Sky Timber + Cloud Silk chance 6 / 10 / 14 / 18 %
  (`hall`, `pay` / `hall` / `show` hooks of the list entry).
- Optional save `S.skyship {lv[5], b[5], v[3] {i, at, d}|null, c, n}` (`Skyship.valid`: gates, one crew an island, chart bits). Stats via `Skyship.bonus`
  in `stats()`. Sim (full free bot, 4 harbour visits a day, Lv. 350 on day 7): 40 days later (day 47) parts Lv. 75 (rank 3), 8 islands charted,
  Skyship = 5.5% of power.
- Art (image model): `scripts/art-source/skyship/` (bg, ship, chart, harbor, isles1-3, parts, items) -> `skyship-bg`, `skyship-chart` (1024 x 1536),
  `skyship-harbor` (1536 x 1024), `skyship-ship` (transparent, full size), atlases `skyship-isles` (4 x 3 of 384, order of `Skyship.islands`) and
  `skyship-parts` (5 x 1 of 256), `forge-svTimber|svSilk|svShard` by `scripts/build-skyship-art.py`; chat preview: `skyship-*` in STORE.
## Skyling Rush (2026-12-18)
Owner: the "crowd runner" from the ads (people run forward, a finger opens the way, traps, neutral people join, x3 / -10 gates, a castle at the end,
upgrades after a loss, costumes). Our own mini game: `src/swarm.js` (rules `Swarm`, pure; UI below `SWARM_UI`; CSS "Skyling Rush" `.sw2-` at the end of
`stage.css`), screen `swarm`, Mini Games tile "Crowd run", rewarded runs `runTake('swarm')` 2 a UTC day (`runGames`). Placeholders throughout.
- Skylings (small round winged sky sprites, our design) run up a floating causeway on their own; drag anywhere steers (relative drag, keys too). A level comes
  from its number (`Swarm.level(n)`, seeded): ~58 s + 2 s a level (max 120), beats of gate pairs (blue + / ×2 / ×3, red − / ÷2; moving gates from Lv. 6),
  lost skyling groups (join on contact), coins, barrel rows with HP, gloomling crowds (clash one for one, Attack makes each of ours worth more), hazards
  (spinning beam / hammer, spike plates on a timer with a glint, sliding saw, swinging axe from Lv. 4, rolling logs from Lv. 5, narrow bridges from Lv. 3,
  crumbling tiles from Lv. 4: one cracked tile a row, it shakes, then falls; skylings step off shaking tiles), two checkpoints (refill the shield).
  The front shoots light bolts at barrels, logs and gloomlings in range. Castle defenders = the level's `ideal` crowd (best gates, rough losses, no upgrades)
  x `castleK` .35 + .032 a level (max 1.5, at most 80% of `countMax` 999). Capture: stars by the margin, bonus staircase ×1.2 ... ×5 (members left / step).
- Crowd: at most `bodyMax` 120 bodies are simulated and drawn; above that each body stands for count / bodies members, so losses stay true (`hurt`);
  bodies refill at the front when nothing dangerous is near. Formation = spring to the centre + no overlap (typed-array bucket grid), lag on turns.
- Upgrades (coins, cost base x 1.38^lv, max 20): Starting crowd 10 + 2 a level, Shield (absorbs 2 a level, hazard deaths only), Attack, Shot power, Shot range,
  Fire rate, Coin bonus. Nine costumes (Classic free, Flower Crown, Little Knight, Star Wizard, Sky Pirate, Bunny Hood, Frost Sprite, Golden, Merry Scarf):
  a hat from `swarm-hats` + a recolour of the blue body (`swTint`), composed once per size into cached canvases (`swFrames`).
- Coins every run (win: (8 + 2n + left / 10) x bonus; loss: pickups + the way it came); rewarded runs also pay gold / XP / Moon Pearls (paid the moment the run
  ends, then the castle march, fireworks, staircase, `resultShow`). Loss result: Upgrades (opens the lobby's Upgrades tab) / Try again. Back = pause card.
- Optional save `S.swarm {lv, coins, up{}, own[], wear, runs, tut}` (`Swarm.valid`). `Swarm.bot` / `Swarm.play` (pilot, tests): clears 1-5 with no upgrades;
  level 30 needs them (test.mjs). Sim of a pilot who buys the cheapest upgrade after each run: Lv. 30 in ~31 runs (the pilot plays better than a person).
- Art (image model): `art-source/swarm/` -> `swarm-run` (4 x 2 of 320: run from behind, front idle / cheer), `swarm-foes` (gloomling march, lost skylings),
  `swarm-hazards`, `swarm-hats`, `swarm-icons` (upgrades + coin), `swarm-castle` / `-won`, `swarm-path` (causeway strip, mirrored copies), `swarm-sky`,
  `swarm-cover` by `scripts/build-swarm-art.py`; chat preview: `swarm-*` in STORE, swarm.js in bundle-events after racers.js.
First event of a level at y 900 (was 520: the first gates stood right at the start line).

## New systems, rough edges (2026-12-18)
Rainbow Bridge arches are half turned, half sheared (`rbwArchGeo`: `rotate(a/2) skewY(a/2)`, width = length x cos(a/2)), so they climb as bridges with pillars only
a little tilted (fully turned they read as a zig-zag staircase). Skyship: the Hull tile stands on the dock under the ship (`.ssv-part.hull`, ship at 45%).
Skyling Rush: the top hint fades out while a short item (gate, barrel, gloomlings) passes under it (`swHintCovers`; tiles and bridges keep it); a fallen
cracked tile shows the same moving sky as the sides (`skyPaint`) with a dashed broken rim. Celestial Atlas at 590 px checked: the box already fills the stage.


## Readiness pass for a fresh start (2026-12-19)
User wants to leave the reference and play her own game from a new hero for a month (test purchases on). Checked with Playwright at 820 x 1180:
a new hero runs the whole beginner tips to "Ready to fly!"; all 51 home buttons open their screen, a lock card or a pop-over; every Level road
system opens exactly at its level (Lv. 10 ... 800, no mismatch, no errors); saves survive reloads and a late save loads valid; every real-money
offer's grant gives what it shows (prism packs, weekly, caches, three starter packs, Stone Pack, Secret Shop packs, Sweep Privilege, Wing
Atelier, Mythic Pets in a window, Holiday Shop, Sky Pass, Companion Privilege / packs, Castle Defense passes / packs, Elite Sale pieces). Fixed:
- A brand-new hero saw the Triple Treat welcome window instead of Pip: `tutActive` now runs `Tutorial.state` first.
- Pip says the name in normal case ("Reina", not "REINA"); in the Upgrade Hall the bubble sits in the middle (`.tut-bub.mid`), off the cards;
  while she watches the first fight it sits under the HUD cards (`.tut-bub.watch`), clear of the skill wheel and the chat.
- Upgrade Hall showed Ancient Titans as ready and Elder Glyphs as open at Lv. 2: `UNLOCK_CALLS` has titans `titansOpenTomb` / `titanOpen`,
  glyphs `glyphsOpen`. The dock's Skin button carries the Wings room padlock (`wings` screens include `citySkin`).
- Gear item card: light ivory head tinted by the quality (was the dark v301 head), flat stats rounded, percents as "+n%".
- Star Rites "Rewards reached": "1 pull" (was "1 pulls").

## Beginner tips polished, mini game prize pets (2026-12-19)
User: "don't highlight windows so plainly; the reference's windows stand out beautifully" and "mini games either give nothing or should be a
competition: a few days one game, then another, like the gachas; first place gives shards of some pet".
- Beginner tips (CSS "Beginner tips, polished look"): a soft spotlight (one 200vmax shadow around the ring, `#tutLayer.spot`, taps still pass) dims
  everything but the target; thin gold ring with a calm border glow; the pointer is a painted white glove `tut-hand` (image model,
  `art-source/tutorial/hand.png`, `scripts/build-tut-art.py`; it points up-left, turned per side with `rotate` / `scale`); Pip's card is a dialogue
  panel (big Pip over the corner, gold name tab, double gold rim, 17 px text, Got it pill, Skip tips as a quiet link).
- Mini game rotation: Bloom Blocks and Skyward Glide joined `arcadeGames()` (eight games, 3 days each; kid-mode runs never count; a record of
  another game left in the same slot is dropped). Every turn has a prize pet (`ARCADE.pet(slot)`: a Super Rare from `featPool`, offset from the
  Featured Summon): shards by place `ARCADE.petShards` #1 50 (a whole pet), top 3 30, top 10 20, top 30 10, everyone who played 5, paid with the
  gold / chests in `arcadeState` and for Lagoon Gala in `partyState`. Shown on the hub banner and at the top of the ranking (`mgPrize`); "How to
  play" starts with what the games give (two rewarded runs a day, the event ranking and its pet, kids games just for fun). Placeholders.
- Gear Crafting result card (`craftPreview`, CSS "Gear Crafting result card, bolder"; user photo of the reference's T19 card): the name alone
  (no "T15 ·" or tier number), a rich head in the quality colour with white text, Gear Power, a gold Gear Level, the quality on a pill, larger rows.

## Pop-ups narrow, numbers beside their names (2026-12-19)
User: "make pop-ups vertical, not stretched: ATK far left and its number far right, you hunt for it; ATK and its value together, every button in
view". CSS "Pop-ups narrow and vertical" at the end of `stage.css`: every `bw-pop` dialog that is not already a compact `den-pop` is at most 500 px
wide (Cloud War city map, companion gear Synthesize, Settings and the welcome windows keep their width); hero All attributes, the gear item dialog
(`.gear-stat-line`), Apparel Records' collection and the rooms' `ul.wg-stats` put the value right after a fixed-width name. A crawl of ~40 pop-ups
on 26 screens found no other stretched rows (the rest are 430 px `den-pop`). New pop-ups: `popup()`, rows as name + value side by side, never
`justify-content:space-between` across the card.
Reference note (user): there only the one who ends a marriage waits 8 days before a new one; the other may remarry at once. Ours has no wait.

## Test journal for the closed 30-day test (2026-12-19)
Owner's plan (a task text from her other chat): one hero grows free, another pays from a limited test budget; record every day power growth,
resources, spending, battles, ranking places; compare the free and the paid hero at day 7, 14 and 30. Bots stay AI (user: "good that it is bots,
real players would smear the numbers; I want to feel the balance myself: does it bring joy, is it easy, no stumbling, does the gacha bring
something new"). `src/testlog.js` (rules `TestLog`, UI below `TESTLOG_UI`, CSS "Test journal" `.tj-*`), screen `testJournal`, opened from Character ->
Settings -> Basic "Test journal" (`testJournalOpen(from)`).
- Test mark `S.test {m: 'free'|'paid', b: EUR budget, at: start}` (pop-up `tjModePop`: Free hero, or Paid with €20 / 50 / 100 / 200 / 500): `wowTestPay()`
  returns false for a free hero and for a paid hero whose budget is used up (`TestLog.canPay`); `levelToolOn()` is off for every marked hero.
- Daily log `S.tlog {d, p0, l, a, k, r[], p[]}`: every `save()` adds balance changes of gold / Moon Pearls / prisms to earned / spent (`onSave`),
  `trailTick` counts activities (`tick`, keys `TestLog.keys`), every real-money grant is a purchase (`Patron.addEur` -> `buy`, label = the open
  pop-up's title); the first save of a new UTC day closes the old day into a row {d, lv, pw, p0, a, k, c cents, rt [rite, pulls, new prizes], ar Arena
  place} (`close`, at most 200 rows, 400 purchases). Validated (`TestLog.valid`).
- Screen: hero card (mark, test day n of 30, budget bar), Today (level, power, gain today, in / out, activities), Heroes side by side (every hero on the
  device: power now and at day 7 / 14 / 30, level, spent, pulls / new prizes), Day by day table (days 7 / 14 / 30 highlighted), Star Rites per rite
  (pulls, new prizes, red "nothing new" from 100 pulls), Purchases. Next: real bots in the rankings, then PvP by stats, an admin panel (later).
Server population (same day, point 3 of the test plan): `src/bots.js` (`Bots`): every hero's server (seeded by `S.srv`) has 40 AI adventurers with
profiles from the economy sim (`profiles`: Visitor x.35 power / x.7 level, Casual .55 / .92, Half-day .8 / .96, Every day 1 / 1, Spender 1.9 / 1.02,
Big spender 2.8 / 1.03; per bot ±15% power, ±10% pace, about a third join on server days 1-10). Power = `WonderScale.power` of the bot's level,
level = server level curve x profile, both rising through the day and never falling; guardians / castle wins / merge best from the profile. They
replace the six old v301 adventurers in the Hall of Wonders (`rankingRows`; faces = arena fighters `arena-fig-<n>`, line = profile name). Bots never
write into the save (a save without `srv` is read through a copy). The test journal shows her Hall place today and per day (`hw` in the rows).
A full-day free hero stands around No.3-10; the Spenders / Big spenders lead.
Test heroes are independent players (same day, user: "no union, no transfers, no gifts, no help, no joint levelling; each earns its own rewards"):
a marked hero (`S.test`) cannot pick its own heroes as a Friendship partner (`pcHeroes` empty), and Hero Family coins x2 / All Stats bonus do not
apply to it (`Pact.mul`, `Pact.family`). AI friends stay allowed (they are part of the server).
One shared test server (same day, user asked which is better; I advised one): the first time a hero is marked (`tjSet`) it takes the `srv` of a
hero marked before (`tjJoin`), so both heroes share the server day and the same 40 bots; the Hall of Wonders lists her other marked heroes on the
same server as players (`tjMates`, "Your other test hero"), the journal's Hall place counts them (`TestLog.hall`). Still no transfers between them.
It also tests what made her leave a Huntopia server: can the paid hero with its budget reach No.1 against the Big spender bots without losing the wish to play.
Bots like a real new server (same day, user: in the reference big spenders rush to No.1 when a server opens, some drop the game after 1, 2 or 5
weeks, weak players drift away; servers later merge): Spender / Big spender bots start x(1 + `rush` .8 / 1.5) and the lead fades over the first
weeks (e^(-days/20)); half of the Big spenders stop after 7-35 days, 30% of Spenders after 14-40, a quarter of Visitors / Casuals after 3-20 (`quit`:
their power stays, Hall line "· inactive"). Power uses the unrounded level so it never dips (test steps every 6 h over 200 days). Picture: top bot x7 a
full-day free player on day 1, x4.6 on day 30, x3.6 on day 60; a full-day free hero stays around No.8-10.

## Cloud War fights in a hall (2026-12-19)
User: "add fights to Cloud War like in the dungeons: she goes in and hits the boss automatically, comes out, taps the next one; more
visual than marks that shrink; five per faction, the same everywhere, only the golden boss, the purple and the blue ones differ".
`src/cloudfight.js` (UI only): Go in a city window (`cloudGo` -> `cloudStrike` -> `cloudCrawl(index, slot)`) opens the dungeon crawl
engine (`startBattle('cloud', index, run)`, one hall: `game.stage` 2, `game.cloudRun {index, slot, role, frac, secs}`): the sky-citadel
hall `cloud-hall-tall` (a blue-grey veil instead of the light one, no door), Reina walks to the defender, skills, Auto, pets. The fight
still lasts `cloudFightSecs(role)`: `autoFloor` -> `cloudFloor` keeps the defender's health on the fight clock (manual too), so a strong
hero never wins in one blow and a weak one fights longer; blows x min(1, 15 / secs). Defenders `WonderScale.foe(server level, CLOUD_DEF_F
Guard .8 / Elite 1 / Boss 1.2, secs)`. Five painted defenders (image model, guard1 as style reference; `art-source/cloud/defenders/`,
`scripts/build-cloud-defenders.py` -> `cloud-def-<id>`, `cloud-hall-tall`; chat preview: STORE): blue guards Cloudguard Sentinel /
Galehound, purple elites Duskwing Lancer / Amethyst Colossus, gold boss Sunwing Warlord (`CLOUD_DEF`, `cloudDefId(slot)` in turn by role,
`cloudDefName` with II / III; `cloudBossName` = it); city window portraits use them. The Boss List card lists the city's ten defenders
(`cloudCrawlList`, tap a standing one = fight it). Win (`endCloudCrawl`): hits, Carnage, loot, mode goal, trailTick as before, the crawl
victory burst, then `resultShow` (Territory, Carnage, loot tiles; "Next · <defender>" / City). Retreat keeps the damage (Try again /
City). The back button (`cloudCrawlLeave`) hands the fight to the old background clock (`cloudCrawlHand` -> `cloudBattle`); the pill's
tap comes back into the hall with the health and time left. The old canvas view `cloudBattleView` is no longer opened.

## Button sweep and global name clashes (2026-12-19)
User: "look through every button, find the gaps". A Playwright sweep opened ~100 screens on a rich save and tapped every button
(scratch `/tmp/claude-0/fam/sweep.js`). Found and fixed:
- GLOBAL NAME CLASHES between classic scripts (the later file silently wins): `glDraw` (Skyward Glide's canvas draw vs Elder Glyphs'
  orb draw: Fly! crashed) -> glyphs' is `glyphOrbDraw`; `huntSkip` / `huntBuy` / `huntRules` (Shadow Hunt in brawl.js vs Gear Hunt in
  hunthall.js: Shadow Hunt's Skip, Buy and rules ran Gear Hunt's) -> hunthall's are `hhSkip` / `hhBuy` / `hhRules`; `roomFromOf`
  (aegis.js had a narrower copy over holyweapon.js's) -> one definition in holyweapon.js. Before adding a global function, grep that
  the name is free (top-level `function x(` in any src file listed in index.html).
- Top-up Fest: the sub-tab strip (horizontal scroller in the grid) collapsed to 0 px after a tab change (`.tp-body` grid-auto-rows
  max-content). Star Rites: the title h1 covered the Record button (pointer-events none).

## Cloud War windows and daily reward limits (2026-12-19)
User: "tie Cloud War to the clock 3-4 times a day (after the reset at night, earliest morning, by day, evening), nobody has to do all;
limits like world bosses elsewhere: hit as often as you like, rewards only from a few, e.g. 5 golden bosses a day; strong players who
come by the clock and take every golden boss leave the rest only trash; every boss a separate fight in any order, no Next".
- Windows `cloudWindows` [[0,90],[5,90],[11,90],[19,90]] (UTC start hour, minutes; gear-data.js `cloudWin(now)` {open, start, end, last,
  next}). A round = one window (`cloudRound` = the last window start): defenders return and ownership chests pay once a window (was every
  hour). Closed: the map heading says "Closed · opens at HH:MM (in ...)", the city window's Go reads "Opens at HH:MM", `cloudGo` /
  `cloudCrawl` refuse new fights (a background fight already running can be resumed), AI patrols wait. `cloudClock` = time to the next
  window (defenders return then). Tests set `WOW_CLOUD_OPEN` (always open).
- Daily reward limit per kind `cloudRewardCap` {Boss 5, Elite 8, Guard 12} (optional `S.cloud.rk` per UTC day, validated); `cloudKill(s,
  role, cost)` is the one place a defeat is paid (hall fights and background fights): past the limit the defeat still gives territory
  points, but no Carnage, tokens or drops. City window "Rewards today n/5 golden bosses" (red at the limit), result note, Guide card.
  Carnage (1,200 a day) stays.
- Every defender is its own fight: the result has only City (no Next), the hall's defender list is information only.
- Proposed, not built (user: "we'll see later"): no capturing other factions' cities; a city opens only after the previous one; cities
  shared out per player of a faction.

## Landscape edges (2026-12-19)
User photo of the iPad held sideways: "rough cut edges around the game, the right buttons right at the edge, little stripes under the
bottom buttons". CSS "Landscape edges" (`@media (min-aspect-ratio:9/10)`, end of `stage.css`): the garden behind the game is blurred and
pale (`body::before`), the stage has a soft light halo outside and a 22 px light feather inside its sides (`#stage::after`, no taps);
Daily ... and the Auto / pet tools keep a 2.2-2.6% margin on the right; the home screen is `--hlift` (16 px or the safe area) shorter at
the bottom with its background drawn on below, so the dock captions are never cut (the stripes were the tops of cut captions). Right
column fit (`homeRightFit` in app.js, after every home render and on resize): Fishing ... start under the Ranking Rush card and Daily ...
under the last icon (the Gathering "Ball" icon hid under Daily); if that runs into the tools the Rush card drops its picture (`rush-slim`),
then the right icons lose the time line and tighten (`rx-tight`). Portrait unchanged.
Second look (same day, user: "now the edges are lit and the whole game looks darker"): the first version's light halo and inner feather
are gone; the garden behind is blurred, a little dimmer and less colourful (`body::after`, z-index 0: `body::before` was hidden under
`.world-atmosphere`), and the game casts a soft dark shadow, so the game is the brightest thing.

## Home hero livelier and crisper (2026-12-19)
User: "add animation to the character on the home screen, any of them; brighter, sharper". Deeper `hero-breathe`, wider `hero-wings`, a
slow float in `hero-sway`, stronger `ride-sway`, a soft light pool at her feet (`.city-hero::after`, `hero-pool`), and the figure gets
brightness 1.05 / saturate 1.14 / contrast 1.07 with a thin white rim (not when a Supreme aura already rims her). CSS "Home hero, livelier".

## Rainbow Racers start lights, back lane, buttons (2026-12-19)
User: "the racers all overlap; parallax: the others further back, colours faded; 3, 2, 1, GO like traffic lights; Boost orange; the fire
comes from nothing; Turbo looks like Boost and should not be blue". `RC_COUNT` 3 s countdown (`rcLights`: three red lamps one a second, then
green GO!; nobody moves before, holding Boost only revs `c.rev`); the zone banner shows after the lights. Rivals drive on a fainter back copy
of the track scaled `RC_BACK` .78 about the player's car and lifted `RC_BACK_UP` 120 (slower scroll = parallax), drawn at .72 alpha, names
staggered. Every car has a chrome exhaust pipe at `RC_PIPE[n]` (rocket car: its nozzle) and the flame (with a hot glow) leaves its tip; boost
pads / Turbo burn pink. Buttons: Boost = orange pedal with a flame icon and "hold"; Turbo = crimson rocket disc with a gold ring filling with
stars (`--p`, "⭐ n/20", "Tap!"); the hint sits at the bottom centre.

## Petal Swap third look, Pet Merge, Skyling Rush polish (2026-12-19, helper agents)
- Petal Swap (CSS "Petal Swap, third look"): one rounded font, brown / gold / green ink (no purple), painted glove hint after 5 s idle
  (1.6 s on Lv 1-3) sliding the hinted flower; springy swaps, swell + rings + petals, board bounce, squash on landing (time-based); the map is
  laid out in pixels from the screen width (no overlaps, nothing cut), cream sandstone road turning gold where cleared.
- Lagoon Gala is shown as "Pet Merge" (ids `party` unchanged; Tide Treasures -> Point Rewards, Pearl Pass / Coral Crown -> Plus / Premium
  Pass): lobby "How to play" (Swipe -> Two alike merge -> Bigger pet) + big Play; glove finger swipes a merging direction for new players
  (`PARTY_HINT_*`, localStorage `wow-party-moves`); closed card says when it opens and what to play now; no ellipsis anywhere; light chips.
- Skyling Rush (CSS "Skyling Rush, polish"): path / sky made seamless (`seamless()` in build-swarm-art.py) instead of mirrored copies (the
  flipped cobblestones looked upside down); shooting range 420 + 24/lv, volleys 3 + crowd/20 bolts spread over targets (`Swarm.aimAll`), bolt
  speed 720; muzzle flashes, streaks, impact rays, damage numbers, barrel debris, coins flying to the counter, gloomling puffs, gate flashes,
  shake; skylings sized .88-1.12 each, bob / squash / hop / cheer / wobble, shadows and dust; the axe swings from a beam.

## PvP by stats (2026-12-19)
User: "PvP by stats, a very important moment". `src/pvp.js` (rules `Pvp`, loaded right after progression-data.js; in the chat build's bundle-core):
a duel is played blow by blow from both fighters' real stats: ATK against DEF (mitigation def / (def + .5 ATK), Armor Piercing cuts DEF up to 75%),
3 x (Element ATK - .5 Element DEF), DMG Bonus against DMG Reduction, Crit Rate against Crit RES (x Crit DMG), Accuracy against Dodge (miss), Block
(half damage), Shield HP added to health, Speed (who acts first and more often), every 4th blow a skill x2.2, ±30% spread a blow and a ±30% "form"
of each side per fight. Health is scaled per level (`poolMul`) so even fighters trade about `hits` 4.5 blows each (~9 blows a fight) at any level.
AI adventurers: `Pvp.ai(power, seed)` = the server curve's stats at the level of that power (WonderScale), shaped by a build (Striker crit DMG,
Guardian HP / DEF / Block, Piercer ARP / Accuracy, Swift Speed / Dodge, Balanced) and scaled back to exactly the shown power (`scaleTo`, the stats()
power formula; a power below what the percent stats are worth shrinks everything evenly). Equal power ~55-70% for a well-built hero, 1.15x ~30%,
1.3x ~10%, 1.6x 0%. `Pvp.report` (normal blow each, armour cut, crits, misses, blocks, speed) and `Pvp.tip` (which stat, for 6% of her power, raises
her chance most, with where it is raised).
- Sky Arena (`Ladder.fight`): her fighter = `WonderGear.stats(S)` (scaled when a caller passes another power, as the tests and the sim bot do), the
  rival's = `Pvp.ai(foe.power, foe.i x 131 + 7)`; rival tags show the build and "win n%" (`Ladder.odds`, cached), the room has a Compare button
  (`ladderCompare`: her stats beside the rival's, ▲▼, win chance, best upgrade); new rivals preselect the best chance (`ladderPick` -1). The battle
  animates the real blows (miss / crit / block numbers, health bars from the fight); the result has a Battle report (`ladderReport`) and an Upgrade
  button (Upgrade Hall), auto exit 12 s (stops on a tap).
- Star Duel: `duelFight` (gear-data.js) replaces `duelSim` for her fights (Inspiration = DMG Reduction, Duelist's Art = ATK; the rival's build from
  its name); the fight window shows MISS / CRIT, the rival's picture (an arena fighter) and the Battle report (`duelReport`). AI-vs-AI results stay
  by power. Not yet by stats: Storm Brawl, Guild War, Pet Siege, Totem War. Placeholders.
- More modes by stats (same day, "да, давай"): Storm Brawl (`Brawl.fresh(rng, me)`: every fighter a stat fighter, AI .65-1.13 of her power,
  health (hp + shield) x `Pvp.poolMul`, a stat blow (`Brawl.blowOf` = `Pvp.hit`, skill every 4th, storm shard x1.35, form ±30%) every `gap` 6.5 s
  x even speed (100 + .55 L) / own Speed; ~65 s a fight, a strong hero wins ~20-30%), Totem War (`warNew(faction, rng, me)`, AI .64-.92 of her
  power, blow every `warGap` 3.4 s; totems are still struck with the plain `atk`) and Guild War (`GuildWar.fight(power, foe, rng, me, name)` =
  `Pvp.sim` vs `Pvp.ai(defender power)`, ev health on a 1000 scale). Blow numbers (MISS / CRIT / ⛨) over the fighters, and a Battle report in
  every result (shared `pvpReport(me, them, st, name, build, cls)` in pvp.js; Brawl / Totem War: against who defeated her, else the top rival).
  The sim bot passes her stat fighter too. Pet Siege stays pets vs pets (it already counts each pet's ATK; hero stats do not belong there).

## Pet stats (2026-12-19)
User: "pet characteristics". `src/petstats.js` (rules `PetStats`, loaded before siege.js; in the chat build's bundle-events): every pet has a role
(`roleOf`: d0 Guardian, d1 Striker, d2 Mystic, d3 Swift, familiars by number, all four roles among them) and a stat sheet (`of(s, id)` / `build(id, atk,
{stars, evo, badge, level})`): ATK = `petAttack`, HP 2.4 x ATK x role, DEF .45 x ATK x role, Crit / Crit DMG / Crit RES / Accuracy / Dodge / Block / DMG
Bonus / Speed from role + rarity + stars + evolution + badge (+3% HP / DEF a badge rank). Striker crits, Guardian thick and draws `taunt` 55% of enemy blows,
Swift fast and dodgy, Mystic element power and accuracy. `fight(A, B, seed, hp)` = five against five on speed clocks with `Pvp.hit` (skill every 4th
blow), targets the weakest enemy unless a Guardian draws the blow; `report` (3 lines + a tip).
Pet Siege is played by it (`Siege.attack`: her team vs `Siege.foeTeam` = the defender's five pets with ATK cp x `foeAtk` .8 / 5, `PetStats.ai`; defender
pets start at its health left; damage % = share of their pool, a win breaks it; shares by damage dealt; old ATK-sum formula only without pvp.js, as in
test-siege.mjs). Formation: role tags on pets, "Expected: ~n% damage / break the arena" (`Siege.expect`, 12 seeded fights) and a Pet stats pop-up
(`siegeStatsPop`); the battle replays every real blow (lunge, MISS / CRIT / ⛨ numbers, health bars, KO greys out, DMG Stats); the result card is light
with a Battle report. Pets room Gallery shows role, HP, DEF, Crit, Speed (`petStatsLine`). Even teams ~94% break, 1.4x ~44% damage, 2.2x ~11%. Placeholders.
In dungeons too (same day, user: "pets are not only for PvP"): crawl halls (and the Cloud War hall, same engine) read each Primary Pet's sheet
(`crawlPets` keeps `st`): Speed shortens the time between bolts (`PetStats.dun` pace, at most x`paceMax` 1.35), bolts crit by Crit Rate / Crit DMG
and gain element power (`bolt`, up to +`elemMax` 50%), and each Guardian in the team has `guardOdds` 20% (max `guardMax` 45%) to take half of a
blow meant for the hero (`petGuard` in dungeon-crawl.js, called from `enemyStrike`; "GUARD" text when not on Auto). Average bolt x1.1 (Guardian)
... x1.45 (Mystic). Placeholders.
Pets in action (same day, user: "let them shoot, jump, explode"): `petFire` (dungeon-crawl.js) starts every pet shot (bolts, Riposte, Pet's
Ultimate, Mythic skills) with a flash at the mouth; each role moves and shoots its own way: Striker leaps and throws a comet with a trail,
Swift dashes forward with two afterimages and fires a streak, Mystic floats on a turning rune circle and casts an orb with orbiting sparks,
Guardian hops and stomps (a ring on the floor) and lobs a heavy orb high (`PET_ARC`, `petShotPos`, `drawPetShot`, motion in `drawCrawlPet`).
Where it lands (spread over the enemy) a coloured explosion: ring, sparks, crit / ultimate rays (`petFxAdd` / `drawPetFx`, at most
`PET_FX_MAX` 48). Drawn without 'lighter' (the bright hall floor turned it white). Off when motion is off. Render only.

## Celestial Essence and the wing collection (2026-12-20)
User's test plan (task text from her other chat: "embed the proposed mechanics into Star Rites; compare 10 / 25 / 100% of the stats of
the unequipped collection; check the Crit RES cap; simulate EUR 0 / 30 / 200 / 300 / 400 a month at 1 ... 36 months"). In `Rites` (rites.js):
- A repeat of owned Star Rites wings (Moonwell MR set wings, rite grand / SP wings, the three ultras) gives Celestial Essence (`v.ce`;
  `essRate` set 10 / grand 25 / ultra 50 = one copy of that kind) instead of a copy of itself; essence buys copies of ANY owned Star Rites
  wings (`essBuy`, a copy costs the target's rate; `essToStar`). Rite Seals and the Friendship Warehouse still give a copy (`r.copy`).
  Wing Ascension extras of a repeat (levels, quills) unchanged.
- The strongest pair counts in full, every other pair at `collShare` .25 (`wingList` sorts by finalPercent-weighted score x multiplier,
  `mainWing`); Wing Atelier extra packs are part of a pair's multiplier (`Atelier.bonus` returns {}; old code `bonusOld`). Not "the worn
  pair": painted classes cannot wear fashion wings, and fashion stays free.
- Celestial Gift: days played (`v.ad {d, n, u}`, counted in `state` on each new UTC day); every `catchDays` 180 she picks one Star Rites
  wing pair she lacks (`giftPool`: rite grand + set wings, never ultras or the legacy Dragonfire Crest; `gift`).
- UI: altar Luck row "✧ Essence n" (red dot `riteEssDue`: a gift to pick, or essence for the next star of the main pair) opens `riteEssence()`
  (gift picker, owned pairs strongest first with stars, copy bar, +1 copy / next star); result cards "+25 essence"; prize cards explain it
  (`riteWingRule`). CSS "Celestial Essence" `.ce-*`.
- Balance knobs on a test device: Test journal "Balance knobs" (collShare 10 / 25 / 50 / 100%, gift every 180 / 90 / 30 / 7 days),
  localStorage `wow-tune`, applied by `Rites.tune` at load; saves keep copies, so a knob never loses progress.
- Crit RES: `stats()` already caps it at 30 (and Crit Rate at 75); a Lv. 882 sim hero sits at 30 without wings, so wing Crit RES cannot
  break PvP (crit chance never falls below 45% against a capped attacker).
- Simulation `node scripts/sim-rites-wings.mjs [runs]` (real odds, 3.5-day rites, Rite Seals, pull-900 guarantee, packs; free 520 pulls a
  month, EUR 30 710, 200 1080, 300 1210, 400 1330). Star Rites wings, All Stats %, 12 / 36 months: today's rule (all count) free +70 / +135,
  EUR 400 +125 / +210; collShare .25: free +41 / +71, EUR 400 +64 / +106; .1: +31 / +58 vs +52 / +81. Wing Atelier not in it. Placeholders.
- Next (user's other chat): a real server with saved progress is the separate first-priority task.

## CP audit (2026-12-20, report only, nothing changed)
Task from the user's other chat: does power (CP) match real combat value? `scripts/audit-cp.js` (run through `sim-economy.mjs --premium=<save> --eval=`):
two copies of a Lv. 882 save, one system upgraded at a time, 2000 PvP fights each (both sides, real `Pvp.sim`), a PvE model from world.js
formulas, stat probes, CP gaps 0 / 5 / 10 / 15 / 30% built by three real routes, Pet Siege with `PetStats.fight`. Found: percent stats are
fixed small weights in CP (crit 10, speed 1, block 15, crit DMG 8 per point, x40) so at high level they are ~0.03% of CP while they decide
fights: Speed +30 = CP +0% but 62% wins / +26% damage; gear +20 enhance on every piece = CP +0.56% but 70% wins / +33% PvE damage (enhance
raises Speed by `grow`, 662 -> 817); Crit DMG +20 and Block +5 = CP 0, 52%. Element ATK undervalued (~8x per CP point vs ATK), ATK a little
overvalued vs HP (equal CP: defence route beats offence 52.5%). PvE ignores Armor Pierce above 350 (`min(.35, pen/1000)`), Block, Element
ATK outside skills, Accuracy above enemy dodge; pets' own bolts are ~0.02% of dungeon damage (they matter through `PET_LEND`, 14% of ATK).
A pet star: CP +0.03-0.2%, no visible PvP effect; in Pet Siege +1 star ~ +4% team ATK (cannot beat a 10% lead). CP gaps: +5% wins 57-59%,
+10% 63-67%, +15% 69-75%, +30% 82-92%; form luck +-30% is not the main cause (+-8% gives +10% -> 69%). Talent / companion / skill-bar /
Mythic pet procs work only in dungeons, not in PvP. Recommended (awaiting the user): CP from the combat formulas (offence x survival vs a
reference foe of the level, caps applied), speed growth softened, one damage formula for PvE and PvP, room cards from a stats diff.

## Power from the combat formulas (2026-12-20, CP audit points 1-3, user: "Да, давай попробуем")
- Power (`stats().power`, `Pvp.power`) = `WonderScale.cp(f)` (progression-data.js): CP_C 27 x sqrt(damage a second x effective health)^CP_G .79,
  both against a fixed reference foe (its DEF .25 of her ATK, its blow .1 of her HP, accuracy 100, dodge 10, Crit RES 20, crit 30 x1.5, ELEM ATK 5%
  of its blow, ELEM DEF 3% of her ATK, pierce 20%). Every stat counts the way the fights count it: ATK against DEF, Armor Piercing, ELEM ATK
  against ELEM DEF, Crit Rate / DMG, Speed, Accuracy (useless past 110), Dodge, Block, Shield, DMG Bonus / Reduction; caps apply. Linear in the
  flat stats (`cpScale` gives the factor for a target power: `Pvp.scaleTo`); `Pvp.tip` measures each stat's worth with it (Speed, ELEM ATK added).
  No level in the reference, so power never dips on a level-up. CP_C / CP_G fitted so the level curve keeps its order of numbers (a little above).
- Speed from enhancement is linear now: `detail()` grows only FLAT enhance keys with `WonderScale.grow` (boots Speed 3 a level, Accuracy,
  Crit DMG, Crit RES, Dodge, Crit as well). A Lv. 882 hero: Speed 662 -> 457.
- One blow formula: dungeon / Cloud War / spar foes have DEF / ELEM DEF (`WonderScale.armour(L)` .25 / .03 of the curve ATK, in `foe()`); her
  normal hits and skills are cut by them after her Armor Piercing (`heroMitK`, `heroElem` in world.js; `battleDamage` no longer adds the old
  pierce bonus); PvP DMG Bonus / Reduction multiply as in the dungeons (`Pvp.hit`). Foe health x `WonderScale.hpK(L)` (table HPK) keeps fight
  lengths where they were (lower blows and Speed). `WonderScale.T` rebuilt from a 365-day full sim with the new rules (sim rows now carry `f` =
  the fighter and `ench` = worn enhance); `Pvp.ai` percent stats follow it (Speed 100 + .5L + 1.2 past Lv. 900, Crit DMG faster past 900).
- Audit after (`scripts/audit-cp.js`, Lv. 882 save): gear +20 enhance CP +6.7% (was +0.56%) for 65% wins; Speed +30 CP +2.5% (was 0); CP +5% / 10% /
  15% / 30% win 60 / 69-70 / 77-81 / 90-97% whatever the route; equal CP by different routes 49-50%. Placeholders. Room cards (wgCP etc.) still use
  their own additive weights (next: a stats diff).

## Sky Rally: shared server boss (2026-12-20)
Owner: "a shared server PvE boss three times a day so players of every faction cooperate; one main reward a day; Help Points for the other two".
`src/skyrally.js` (rules `SkyRally`, UI below `SKYRALLY_UI`, CSS "Sky Rally" `.ry-*`), screen `skyRally`, home event icon "Sky Rally" (`left-rally`, time line
"Live" / next local time, "!" = `SkyRally.due`), Level road Lv. 30 (`rally`), Daily Must-Do row (1 = 10 activity, `trailTick('rally')` on a win), Guide card (Battle).
- Aurora Leviathan (image model, `art-source/rally/{boss,icon}.png` -> `rally-boss`, `left-rally` by `scripts/build-rally-art.py`; chat preview: STORE).
- Server time = UTC, appearances 07:30 / 14:00 / 17:30 (`times`; between the Cloud War windows 00/05/11/19 and before the 20:00 Gathering): `rallyS` 5 min
  gathering, then up to `fightS` 20 min before it flies away. Health is fixed at the RISE: one on-curve hero-second (`unit` = WonderScale dpsAt x ATK x hpK at the
  server level) x `T1` 120 x (fighters gathered)^`nExp` .85; fighters who come later never raise it, so each helper makes the fight shorter.
- Fought with the crawl engine, kind `wboss` (world.js / dungeon-crawl.js / adventure-ui.js / gameShell hooks, `rallyTick` before each battle step): shared pool
  (`g.enemy.hp` = hp0 - bots' damage - hers), no PvP, the boss strikes back at `bossAtk` .45 of a f-1 foe, its attention shared out (guards x2.5, `rallyTarget`
  in a wrapper of `enemyStrike`), AI menders heal her, her Rally Cry (allies +20% for 8 s, 20 s cd) and Mend (Healing Bloom: 25% + allies +10% for 6 s) add real damage
  to the pool; Auto uses them. A fall: back in the fight free after `respawnS` 8 s, contribution kept (`rallyEnd` revives instead of ending). Back = leave, the
  contribution stays; re-entry while it is up.
- Contribution points: active fighting 0.5 a second (only while she is hitting) + damage / unit + healing (25% heal = 5 + 2) + blows taken (/maxhp x 10) + support
  damage / unit; `need` 60 (about 1-2 minutes for any active hero). Success = the boss fell (with anyone) and she had 60. First success of the UTC day: main reward
  (`main`: 40,000 gold, 2,000 Moon Pearls, 2 Ascension Shards, 2 Awakening Crystals, 10 Relic Dust, Moon Chest; never scaled by fighters, last blow or place).
  Later successes: Help Points `helpPts` 10-15, at most 30 a day, balance up to 300. Settled once, lazily (`settle`; a boss that falls after she left still pays).
- Rally Exchange (Help Points, weekly limits, Monday): Wing Plume x5 20, Pet Treat x10 15, Spirit Dust x20 20, Ascension Shard 30, Awakening Crystal x2 30, Relic Dust x10 25,
  Moon Pearls 1,500 25, Fox Forest avatar frame 60, Fox Forest chat bubble 60 (~210 points a week at most, ~510 to buy everything: an extra, not a duty).
- LOCAL SIMULATION (no shared server state exists): the other fighters are the server's bots (bots.js), each appearance seeded by server + appearance id
  (`roster`: attend odds by profile, arrival in the gathering (45%; they stay 5-12 min after the rise) or up to 10 min later (stay 1.5-6 min), role striker / guard / mender, damage
  = unit x .5 x (power / curve power)^1.27 (a real hero deals about half a unit),
  falls and returns, menders save falls); `sim` = their cumulative damage second by second; the fight is the same whenever it is looked at. `deadAt` finds when
  it fell (bots alone before her first entry, then with her total from her last leave). Test journal knob "Sky Rally: AI fighters who come" All / 0 / 1 / 2 / 5
  (`wow-tune.rally`, `SkyRally.cap`) for solo / small-group tests. Optional save `S.rally {mday, pts, hd, h{appId: rec}, wk, tot}` (`SkyRally.valid`).
- For a real shared fight a game server must own: the appearance clock, the boss pool and its rise health (fighters gathered), the fighter list with live positions,
  contributions per player (damage, heal, guard, support) reported by clients and checked, one main-reward claim per account a day, Help Point balances and the
  Exchange limits; clients would stream their damage every second and get the pool and fighter list back (WebSocket). Placeholders.
- Checked in the browser (820 x 1180): solo (0 bots: fall at hp 0, back after 8 s, contribution kept), group (8 bots, won together, contribution 153/60
  with support, main reward), repeat the same day (+13 Help Points, no second reward; Exchange shows the frame / bubble art); bots alone finish an
  appearance in 1.5-7 min (sometimes not without her), 5-13 of 40 come, 0-7 gather; rules tests in test.mjs (late joiner never raises health, flew away, daily reset, Exchange).

## Room power by the combat formulas; talents and companions in PvP (2026-12-20)
User: "first and second point" (after the CP audit: room cards still used additive weights; talents / companion skills worked only in dungeons).
- `wgCP(o)` (wingroom.js) = her power minus her power with those stats taken away (`WonderGear.stats(S, negated)`), cached per power: every room
  card, Mind / Elder Glyphs / titles / Rank Advance / companion gear / gear item cards (`gearCP(detail)` in gear-ui.js, tierup) show what the plate
  really gains (Lv. 882 save: Wings room 61.1M, was shown 10.3M). The old weights stay as `wgCPFixed` (outside the game) and in the rules'
  own `power()` functions, which still sort / auto-equip pieces.
- PvP (`Pvp.sim`): a fighter may carry `pr` (`Pvp.from(st, name, save)` -> `procsOf(save)`): Star Talents stun / lash / stunned / regen, Elf
  Sparkstrike (share of the hero's normal blow every PvP second), Mount heal every 10 s, Valiant Thorns, Riptide Cloak, Fury Trail, Tail Whip, with
  the dungeon cooldowns on a PvP clock (`secPer` 1.6: a blow ~1.6 s, a duel ~15 s; stun immunity 4 s). AI adventurers get the same by their level
  (`aiProcs`: talents from Lv. 400 to a full tree at ~880, companions by level). Sky Arena, Star Duel and Guild War use it (Storm Brawl / Totem War
  keep plain blows). Sky Arena shows the effects over the fighters (`.ar-proc`, `pvpProcWord`), Star Duel in its blow line; the Battle report has a
  "Talents & companions" line. Lv. 882 save vs equal AI: 47% (a hero missing Riptide / Tail Whip loses a little to AI who have them).
  Power (CP) still does not count procs.

## Holiday Shop for January-February (2026-12-20)
User: "point 2" (the Christmas shop ends on 7 Jan, then nothing). Three holidays with items, all overlapping in February, so the shop has a tab per
running holiday (`Season.open(now)`, `Season.tab`, `current` = chosen tab or the first, `eventOf(id)`: an item of any running holiday can be bought):
- Lantern Year Festival (Lunar New Year, 22 Jan - 15 Feb): Lantern Qipao Costume `hdqipao`, Lion Dance Costume `hdlion`, mount Fortune Lion `fortune-lion`.
- Masquerade Carnival (1-20 Feb): Harlequin Costume `hdharlequin`, Venetian Masquerade Costume `hdvenice`, Carnival Plume Wings `fashion-wing-46` (SR,
  separate standing plumes, `WING_FLAP` .54, `WING_FX` star).
- Sweetheart Days (Valentine, 7-16 Feb): Cupid Costume `hdcupid`, Rose Bouquet Costume `hdrose`, mount Rosepetal Fawn `rose-fawn`.
Costumes EUR 9.99, mounts 14.99, wings 12.99, packs of the week per holiday (payment NOT connected; test purchases as before). Same pipeline as the
Christmas costumes: Reina = painted on base-v2 (`painted/hd*.png`, PAINTED in build-fitting-v2.py), mounted (`mounted/dress-hd*`, build-mounted.py
DRESSES) and shooting (`shoot/dress-hd*`, build-shoot.py); every painted class has all six (`heroes.js` season looks, fight sheets `<art>-fights-400+`,
riders `<art>-riders-400+`: build-male.py / build-male-ride.py group `hd` from 400). Mounts: `mounted/ride-<id>`, empty `male/ride/empty-<id>`, card
`icons/mount-<id>`. Banners / home icons `season/<id>-banner|icon` (build-season-art.py). Fashion cards: FX_CARD_IDS + render-fashion-cards.
Art: image model through `<scratchpad>/gen.py` + `hjobs.py` (job lists by stage: looks, poses, mounts, empty, extras; edits of the class's free look,
its fight frames and its rider; session scratch, not in the repo). Nothing between 8 and 21 January. Placeholders.

## Starwing Dash (2026-12-20)
User: "like Flappy Bird with our character flying on wings; not pipes but magical crystal rocks; wide gaps first so it is easy for kids, then
faster and faster as you pass; stars between the crystals to collect; a parallax background in several layers with out-of-focus trees or rocks
passing in front (pseudo 2.5D); endless until you lose; the character animated; pop, pop, pop when you collect a star and when you crash".
`src/dash.js` (rules `Dash`, pure; UI below `DASH_UI`; CSS "Starwing Dash" `.wd-*`), screen `dash`, Mini Games tile "Easy · endless flight",
rewarded runs `runTake('dash')` 2 a UTC day (`runGames`), not in the ARCADE rotation. Skyward Glide (3 hearts, shields) stays as it is.
- One tap = one wing beat (gravity 1650, beat -545). Crystal pillars rise from the meadow and hang from floating islands; every pillar passed:
  speed +5 (215 -> 520 px/s), gap -4 (345 -> 205), spacing -7 (580 -> 360), the next opening may move further (220 -> 340). A crystal (by the
  painted outline: `DASH_META` = 40 slices of each pillar's opaque width, written by the builder) or the meadow ends the flight. Gold stars
  on a curve between pillars (+1), a prism star in every 7th gap (+5); "Faster!" every 10 pillars. Points = pillars x 10 + stars x 5.
  A naive test pilot passes ~28-45 pillars.
- Picture: sky, far mountains (soft), hills, pillars, meadow, the hero, then blurred foreground objects (blossom tree, boulder, ferns, vines;
  half see-through while over the hero), each layer slower the farther it is; drifting light motes at two depths. The hero is the worn look
  without wings + her Fashion wings, each half swinging about the root (`WING_FLAP`) with a fast downstroke on a tap, squash, tilt by speed,
  sparkle trail. Pops: star = swell and fade + ring + flash + star burst + "+1" with a springy scale + HUD bounce; prism = rainbow burst "+5";
  crash = white flash, two shock rings, feathers / shards / stars burst, "POP!", shake, the hero swells and vanishes; result window after 1.3 s.
  Sounds `flap`, `pass`, `star`, `prism`, `pop` in audio.js.
- Optional save `S.dash {best, runs, bg, bs}` (`Dash.valid`). Art (image model) `scripts/art-source/dash/` -> `dash-sky`, `dash-far/-mid/-near`
  (seamless sideways by image quilting), `dash-front` (pre-blurred 2 x 2), `dash-items`, `dash-up|down-<amethyst|aqua|rose>`, `dash-cover` by
  `scripts/build-dash-art.py`; chat preview: `dash-*` in STORE, dash.js in bundle-events after glide.js. Placeholders.

## Small fixes after Starwing Dash (2026-12-20)
- Talents / companion skills in Storm Brawl and Totem War: `Pvp.meleeHit(f, o, t, gap, r, skill, boost)` (pvp.js) = one stat blow with the same
  procs as `Pvp.sim` on the mode's real clock (one even blow = `secPer` PvP seconds; per-fighter `ps` state): Sparkstrike, heals, Fury, Riptide,
  Thornlash, stun (delays the foe's next blow), Tail Whip, Thorns. `Brawl.blowOf` and `warStep` use it; the hero's fighter now gets her save
  (`Pvp.from(stats(), S.name, S)`); blow pops show the effect word. Storm Brawl test: a 1.15x hero places 5.4 with procs vs 6.6 without.
- Power counts them: `cpProc(f.pr)` (progression-data.js) multiplies damage a second / effective health in `cpParts`; `stats()` passes
  `statProcs(save, attack)`. Lv. 882 save: +16% power. `WonderScale.power(L)` x `procMul(L)` (aiProcs of that level), so needs and bots keep pace.
- Holiday Shop between New Year and Lunar New Year: Ice Lantern Festival (`icefest`, 8-21 Jan): Ice Lantern Costume `jnicelan`, Aurora Skater
  Costume `jnaurora` (EUR 9.99), Aurora Snow Owl mount `aurora-owl` (14.99), Ice Lantern Wings `fashion-wing-47` (12.99, SR, branching ice with
  hanging lanterns, `WING_FLAP` .57, `WING_FX` snow), two weekly packs. Same pipeline as the Jan-Feb costumes; the `jn` group pairs from 500
  (`<art>-fights-500`, `<art>-riders-500`). Carnival Plume Wings 46 are SR in `WingUp.rarity` too (were read as UR). Placeholders.

## Polish pass (2026-12-20)
User: "polish many small details". Swept every screen and ~200 pop-ups at 820 x 1180 and 1180 x 820 (text clipped, NaN / stray decimals,
pop-ups off screen, page errors) and looked at them. Fixed:
- Dungeon / Cloud War hit numbers no longer pile up: at most `DMG_LIVE` 4 on screen (the oldest fades at once), each in its own row of a stack
  over the enemy (`DMG_ROW` 50 px, left / right in turn, rise only 16 px, pop 1.2; world.js `battleDamage`, dungeon-crawl.js `crawlNumber`). Damage taken
  / heals show with thousands separators.
- Every pop-up closes with its cross only: the extra round "back to menu" icon under `modal()` cards is hidden (CSS "Every pop-up closes with its
  cross"); the gear item card got its cross back (it had only that icon).
- Landscape: the fixed top-left back icon follows the game's left edge (`--stl` set by `stageLeftVar` in app.js on resize / screen change).
- Ranking Rush hint in the rooms is two compact lines ("Ranking Rush · now No.N", "Use N more <material> for No.M") and the side buttons start
  under it (it covered Aegis' Shown / Transform disc on Shield day).
- Material dungeon "Number of purchases" below SVIP 4 says when extra attempts open instead of "Spend 0 prisms to buy 0"; the stepper stops at
  what can be bought.
- Texts: hero name instead of "REINA" in the EXP Forest, battle log and HUD (`heroNm()`: an all-caps name reads "Reina"); Cloud War lock card /
  Guide no longer say "every hour"; Character page "RSL" (a reference word) is "Crit RES", percents show 313% / 17.5% / 1.55%; guild power in B / T
  (was 9249.5M); home time lines all "1h 58m" / "3d 1h" (Vow and Elite Sale had "1 h 58 m"); Bag capacity over the limit turns red with "full,
  Devour spares".
- Chat feed never repeats a line or a speaker in the next slots (`pick` in `chatFeed`; the same tip came twice in a row).
- Skyward Sprint: a hero already past Lv. 300 when the race began (`done`) can no longer claim its milestones (they showed Claim).
- The beginner-tips sprite is Flick now (an AI adventurer in the chat is also called Pip).
- Elder Glyphs: the Willpower pill sits under the Smelt / Quick Equip / Skills row (it covered them); Forge slot rail drops "Ascendant N" from names
  (and "Spirit Ring" reads "Ring");
  Titans strip names a little smaller so they fit.

## Limited Editions (2026-12-20)
User: "like Ferrari: a limited run, not stronger than the rest, the point is that nobody else has it; sold, priced for whales (not 13 EUR),
different prices; players must SEE it". `src/editions.js` (rules `Editions`, UI below `EDITIONS_UI`, CSS "Limited Editions" `.ed-*`), screen
`editions`, opener `editionsOpen(from)`, home left icon "Limited" (`cityIcon` 'edition': the Prismatic dragon, "n of 10 left"; "!" until the page is
seen, `S.ed.seen`).
- ONE copy per server (same day, user: "few people on a server, 2-3 copies and everyone has one; different wallets: 99, 599, 999, whales pay
any price"): REPLACES the runs 1 / 10 / 100 below. The three colours are three different one-of-a-kind looks: Onyx 99.99 (wings, mount, elf),
  Crimson Regalia 599.99 (elf 299.99), Prismatic 999.99 (elf 599.99). Bots take each on a seeded schedule (`tiers[].odds`, `spread`, `who`:
  Prismatic a big spender in days 3-10, Crimson 85% in days 4-18, Onyx 75% in days 5-25); home icon "n/9 available" (`Editions.free`), cards
  say "Owned by X" / "Still available". Store price caps per purchase are to be checked when payment is connected.
- A monthly collection (`collections`, 30 days `days` from `from` or the server's opening if later): first = Sovereign Drake Collection (from
  2026-12-20): Sovereign Drake Wings (`fashion-wing-48/49/50`), Sovereign Drake mount (`drake-onyx/crimson/prism`), Drakeling Herald elf
  (`edonyx/edcrimson/edprism`). Each item in three runs per server (`tiers`): Prismatic 1 of 1 (pearl-platinum, rainbow light), Crimson Regalia 10
  (red and gold, embers), Onyx 100 (black and gold). Prices: wings / mount 299.99 / 99.99 / 39.99 EUR, elf 149.99 / 59.99 / 24.99 (`eur`).
- Same stats for every copy of an item whatever the run (`stats`: wings ATK 60 HP 500 DEF 20, mount ATK 50 HP 800, elf ATK 40 HP 600; `bonus` in
  `stats()`): prestige, not power.
- No real players yet: the server's bots and other adventurers buy on a schedule seeded by server + item + run (`plan`): the 1 of 1 goes to a big
  spender bot in days 2-6, Crimson 7-9 of 10 and Onyx 55-80 of 100 over the month (early copies faster). Her purchase takes the next free number
  (`grant`: `S.ed.o["drake.<item>.<run>"] = [at, no]`), bots after her shift; a sold-out run never returns; when the collection ends it is "Retired".
- Seen by others: number tag under her name on home (`editionTag()`: "1 of 1" / "No. 2 / 10", rarest copy), the Registry in each item's pop-up
  (who owns which number, AI marked), Globe chat announces every Crimson / Prismatic copy ("X unveiled ... No. 3 / 10!", `Editions.news` through
  `chatFeed`; home chat strip and dungeon info bar print sys lines without a speaker), Hall of Wonders rows carry the owner's best number
  (`Editions.badges`, `.rk-ed`).
- Sold in SHARDS (same day, user: "999 in one payment may not go through; sell it in shards, 129.99 each"): REPLACES the prices above.
  One shard = `shardEur` 129.99 EUR; wings / mount need 10 / 6 / 1 shards (Prismatic / Crimson / Onyx), the elf 5 / 3 / 1 (`items[].shards`).
  The first shard RESERVES the look for her until the collection ends (`S.ed.p["drake.<item>.<colour>"] = [firstAt, shards]`); the last
  makes it hers (`S.ed.o`). Bots reserve a few days before they own (`plan` `res`: Prismatic 2-5 days, Crimson 1-3, Onyx at once): card /
  pop-up "Reserved by X (AI)"; a look she reserved first is never taken by a bot (`botRes`). Shards of a look not completed by the end become
  prisms (`settle`, `shardPrisms` 8,000 each, on the Limited page and home). Bazaar Coupons (a prepaid balance, built for the 999 price the
  same day) were reverted: shards make them unnecessary; their art stays in `art-source/topup/coupons/`.
- The "Limited" icon also shows when the left column is folded (`short` in home(); user could not find it).
- Never sold for gold: wings in `EDITION_LOOKS` (premiumNote opens the shop), mounts / elves `ed:true` (mount note, companion room button "Limited
  Editions"). Wings are for the archer's wardrobe (painted classes keep their painted wings; the card says so); mount and elf work for every class.
- Payment NOT connected: test purchases (`wowTestPay`) via `edPay`, counted by `cuPaid`. "Wear it" in the result puts the look on.
- Art (image model): `art-source/editions/{elf-<run>,banner}.webp`, `wings/wing-48..50`, `mounted/ride-drake-<run>`, `fitting-control/male/ride/
  empty-drake-<run>`, `icons/mount-drake-<run>` -> `comp-elf-ed<run>`, `mount-icon-drake-<run>`, `edition-banner` (`build-editions-art.py`),
  `fashion-wing-48..50` (`build-rites-art.py wings 48 49 50`, `WING_FLAP` .5 / .48 / .51), riding (`build-mounted.py mounts drake-*`,
  `build-male-ride.py`: `male-mounts-4`). Chat preview: all in STORE. Next collections: add a row to `collections` with its art. Placeholders.

## Skyward Glide merged into Starwing Dash (2026-12-20)
User: "Skyward Glide and Starwing Dash came out as the same game with the same icon; make them one, easier or harder as a setting".
Mini Games has one flying game, Starwing Dash. Its lobby has two modes (`WD_MODES`, kept in localStorage `wow-dash-mode`): Classic (one bump
ends the flight) and Three hearts (`Dash.hearts` 3: a bump costs a heart, `hurtSecs` 1.4 s safe and blinking, bounced up; HUD hearts
`wdHearts`), plus the family row: Kid mode (`Dash.create(seed,'kid')`: slower `kidSpeed0` 170 ... 300, gaps +`kidGap` 90, bumps cost nothing
"Oops!", lands after `kidSecs` 60, `familyKidEnd`) and Play together (each flies once, `dashDuo`, family score). `Dash.bump` decides. The
mini-game rotation (`arcadeGames`) and the games sub-tab run Starwing Dash instead of Skyward Glide (`ARCADE.field.dash` [300, 1500] points;
saved arcade slots of 'glide' still validate). Skyward Glide's code stays (an old saved `glide` screen opens `dash`); its tile is gone.

## Home tools apart from the pet discs (2026-12-21)
User: "the icons run onto the pet". The bottom-right Auto / Mount discs touched the three pet discs beside them; `.city-skills` is 17% wide with a
14% column gap (CSS "Home tools: Auto / Mount apart from the pet discs" at the end of `stage.css`), checked at 590 x 690, 820 x 1180, 1180 x 820.

## Home left icons: three columns, brighter (2026-12-21)
User: "the icons are pale and small; three columns going down instead of four, four run onto the wings". `homeCols(n)`: on a tall stage
(height / width >= 1.3) the left block uses 3 columns whenever that is at most 6 rows (short stages keep 3-4 columns, 4 rows). With 3 columns
the pictures are bigger (`--hglyph` min(6.6cqw, 4.7cqh)) and a short last row starts at the left, clear of the left pet. Every left and right
column picture is brighter (saturate 1.3, contrast 1.1, brightness 1.05, a thin shadow). CSS "Home left icons: three columns" at the end of
`stage.css`. Checked 820 x 1180, 1024 x 1366, 590 x 690.

## Schedule (2026-12-21)
User: "write the whole timetable by server time: when the Ball is, Cloud War, Fishing, the Guild Boss; Garden always; gachas change every 3-4 days".
`src/schedule.js` (rules `Schedule`, UI below `SCHEDULE_UI`, CSS "Schedule" `.sch-*`), screen `schedule`, opener `scheduleOpen(from)`; home drawer
"Schedule" (painted winged pocket clock `drawer-schedule`, image model, `art-source/schedule/icon.png`, `build-guide-art.py schedule`) and a small server
clock pill at the top centre of home (`scheduleHome()`, `.city-clock`, ticks every 15 s). Read-only: every time comes from the system that owns it.
- Today: the UTC day in order with server time, the viewer's local time, status (Live · left / in ... / Done today), Go (or the Level-road lock):
  daily reset 00:00, Cloud War windows (`WonderGear.cloudWindows`), Sky Rally (`SkyRally.times`, 5 + 20 min), the evening Gathering (`Gathering`, tonight's
  venue), the Must-Do bonus hours (`MustDo.timed`), Forgotten Realm on Tue / Thu / Sat, Blossom Vow close + ceremony, Sky Arena rewards 22:00, Fishing
  hours when `FISH_ALWAYS` is off. "Any time": Garden, Guild Beast, Guardian Hunt, Material Dungeons, EXP Forest, Fishing, Mini Games.
- This week: seven days from today: Ranking Rush theme, evening venue, Forgotten Realm, Elder Isle, Rainbow Bridge bloom, Gale Ridge storm.
- Rotations: Star Rites (now, ends, next three), mini game event, Cloud War mode (this / next week), Elite Sale set, Featured Summon pet, Shadow Hunt boss, Sky Pass.
Mini game event every 2 days now (user: "every day something else, or every 2 days"): `ARCADE.days` 2 and Pet Merge's `Party.eventDays` 2 (were 3).
Mini games open all the time for now (same day, user: "Emilio loves to play them any time; later, for all servers, by time"): `MINI_ALWAYS` true
(app.js) opens Pet Merge outside its turn too (the others were always open); the event game (ranking, prize pet) still changes every 2 days and the
Schedule says so. For real servers set `MINI_ALWAYS` false (Pet Merge only on its turn; time-limit the others then).
Left icons fit by measuring (same day, user still saw four columns on her screen): `homeLeftFit()` (app.js, after every home render and on resize)
tries three columns with big pictures, then normal (`lf-s1`), then small (`lf-s2`) ones, and keeps the first that stays clear of the pets and Garden;
only if none fits does it use the old 3-4 column rule. Classes `cols3` / `lf-s1` / `lf-s2` (never plain `s2`: a global `.s2` rule sets left:15%).
Three columns at 590 x 690, 768 x 950, 820 x 900 / 1000 / 1180, 1024 x 1366 and 1180 x 820.

## Title screen, second look (2026-12-21)
User: "Start sits on the dragonling, the name in a white frame is not pretty; the first impression decides whether people stay". The hero line and Start
moved to the lower right over the clouds (`.ht-bottom` right 2%, bottom 3.5%) on a soft light mist (radial gradient, no box), so Reina and her green
dragonling are free; the name is plain Georgia text by a gold-ringed face ("Reina", never all caps), Start is a clean pale-gold pill (the painted plate
and a global 1px gold `outline` drew faint rectangles). CSS "Title screen, second look" at the end of `stage.css`.
Third look (same day, user: "Reina's name sits in something white; study how the famous games lay out their entry; keep Start"): like the big games
(logo, the art, one main button, small corner icons) the mist is gone and the hero switch is a corner icon at the top right (`.ht-corner`: face in a gold
ring, name and level as crisp captions like the home icons); Start stays as and where it was.
Fourth look (same day, user: "Start was beautiful, keep it; I like the white cloud; raise it, maybe under the tree"): the painted gold Start plate is back
(its faint rectangle came from a global button `box-shadow`, now none), on a soft white cloud (`.ht-bottom::before`, radial, blurred), lifted to 58% into
the valley under the great tree, right of Reina's bow and her dragonling (left 64%). The corner icon reads "Lv.N · Heroes".
Hero select, same polish (same day, user screenshot): names in normal case (`heroNice` in heroes.js: all-caps REINA reads "Reina"), the name card under
the figure is plain text on the same soft white cloud (no white box), no faint rectangles around Play or the hero cards (CSS "Hero select, same polish").
Fifth look (same day, user: "the hero twice is duplication: the title has only the beautiful Start, central under the tree where the road leads; then a
loading bar; heroes on the next page, three places on a cloud, the name once"): the title has only the painted Start (left 55%, top 43.5%, on its white
cloud at the foot of the great tree); a tap fades it and a loading bar fills on the same cloud (`titleStart`: preloads the next screens' pictures,
at least `TITLE_LOAD_MIN` 1.4 s, at most `TITLE_LOAD_MAX` 7 s, a tip line `TITLE_TIPS`), then hero select opens (Back returns to the title).
Hero select (`showHeroes`, classes `.hs2-*`): all three places on a soft white cloud top left: a filled one = face in a ring (gold glow when chosen),
name, class · level, power; an empty one = dashed ring "+" "New hero · Empty place" (opens New hero). No name card under the figure, no "1/3" chip.
Notes above that Start goes straight into the game with the hero last played are outdated.
Then (same day, user drew it on a photo): Start a little higher-right, in the open valley under the tree right of centre (left 67%, top 46%; the
loading bar follows).
Sixth look (same day, user: "the main title of the game, not Reina's: you may play anyone; Start bright and crisp, no cloud; the logo bright"): a new
title painting without Reina (image-model edit of the old one, kept as `art-source/start/title-v1.webp`; the green dragonling stays on the cliff;
`build-start-art.py`), no cloud under Start or the loading bar, Start and the logo a little brighter by filter; Start centred under the tree (left 52%, top 47%).
Side icons and server line (same day, user photos of the reference's start: Notice / Switch accounts / Quick Repair at the right, the server above
Start): three painted icons at the top right (image model, drawer-guide as style reference, `build-guide-art.py notice|heroswap|repair` ->
`drawer-notice/heroswap/repair`): Notice (`titleNotice`, `TITLE_NEWS`: what's new), Heroes (hero select), Repair (`titleRepair`: save, reload);
a server pill over Start (`titleServerName`: "Sky Isle S-<n>" from the save's opening time, "(New)" for 7 days, tap = `titleServer` card).
Server choice and glow (same day, user: "the first page: you choose the server, then the hero; Start brighter with a yellow glow; the loading bar not
at the heroine's head"): the server pill (with ⇆) opens "Choose a server" (`titleServer`): the servers of the heroes on this device (every hero opened its
own; `titleServers` reads each parked save's `srv`), name, New / Smooth, hero and level; choosing one (`htSrvPick`) makes its hero the one Start opens;
"New server" creates a new hero. Start has a static yellow glow (drop-shadows, no animation). The loading bar sits at the bottom of the screen (bottom 5%).
Never name a global `titleSel` (titles.js owns it).
New hero, same polish (same day, user circled the white name box): the name field is a warm ivory pill with a thin gold rim on a soft cloud, a small
"NAME" label, the name in Georgia, a round gold dice; the class line smaller (CSS "New hero, same polish").
Game-style name plate (same day, user: "again a white sausage; polish in the style of the game"): the New hero name sits on the painted winged
lilac-and-gold `hud-nameplate` (an `<img>` under the input, logo family), the dice a gold coin beside it. Hero select: the figure bigger (scale 1.12)
and standing on the stone circle (stage left 14%, bottom 12.5%).
Then (user drew an oval on a photo): the hero stands in the middle of the open glade, taller (stage left 20%, top 4%, scale 1.2; on stages wider than
5:6 scale 1.05 so the wings are not cut).
Seventh look (same day, user: "Reina was beautiful, she is the main heroine, bring her back; Start under the tree was good; the dragonling alone looks
lonely; we do not copy the reference"): the painting with Reina and her dragonling again (`art-source/start/title.webp` = title-v1; the version without
Reina kept as `title-noreina.webp`); Start bright and glowing, no cloud, in the valley under the tree (left 67%, top 46%) with the server line over it;
the loading bar takes Start's place (clear of Reina's head). Side icons stay.
Back to how she liked it (same day, user: "too bright, make it as it was, under the tree it was beautiful"): the painted Start without brightness filter
or glow, on its soft white cloud, the logo without the extra filter (CSS "Title back to how the user liked it"). Account login (guest / Apple / Google /
Facebook, user photo of the reference) needs the game server; not built yet.
Then (user photo of the one she wants): the side icons and the server line are hidden too; only the logo, Reina, her dragonling and Start.
Then (user): Start, the loading bar and the server line a little lower, off the tree (top 52%; the server line shows again, side icons stay hidden);
hero select: Reina standing on the stone circle at normal size (scale 1, stage top 16%, bottom 23%); the New hero name plate is a neutral copy
`hud-nameplate-n` (lilac band and pink blossoms turned to warm parchment / cream, so it suits men too), no "Name" label.

## Account sign-in at game entry (2026-12-21)
User photo of the reference's login (Guest / Apple / Facebook / Account login): "accounts are switched when you enter the game". Before the title's
Start, a light card "Sign in" in Start's place (`accountCard()` in heroes.js, CSS "Account sign-in at game entry" `.ht-login`): Play as guest (works,
stored per device in localStorage `wow-account` {k:'guest', at}; heroes stay in this browser), Apple / Google / Facebook with a "Soon" tag (a tap
says it comes with the game server). Settings -> Basic shows the Account and "Switch account" (`accountSwitch`: forgets it, opens the title).
Tests skip it (`WOW_NO_GATE`). Real sign-in needs the game server (account storage, cross-device heroes).
Castle Defense level tags (2026-12-21, user circled two "Lv." tags on the seam between heroes: whose are they?): `drawLevelPips` draws each tag
at the bottom-right corner of the hero's own plate as JUST a digit in one plain colour (white, thin dark outline, Arial 900 26px; user: "one colour, not different ones"), no pill,
no "Lv" (user: "no frames, they hide the heroes; only a bright digit"); hand cards / dragged card the same (`.td-lv`, CSS "Castle Defense levels: just a bright digit").
New hero name field (2026-12-21, user circled a pale pill inside the name plate on the iPad): Safari drew its native text field there; the input is
`appearance:none` with no background, border, radius, shadow or min-height (CSS "New hero name: no native text-field box").
New hero name centred on the plate's band (2026-12-21, user: "not in the centre inside the wings"): the input covers exactly the band measured on
`hud-nameplate-n` (x 145-870, y 136-218 of 1024 x 333: left 14.2%, right 15%, top 40.8%, height 24.6%), text centred (CSS "New hero name centred").
Castle Defense heroes inside their plates (2026-12-21, user screenshot: Lv. 5 hedgehog / pig covered two neighbours, "the pictures are too big"):
`tdHeroH` also caps a hero by width: drawn width (height x `TD_WR` per type, measured on the widest frames of its art) at most `TD_SPILL` 1.75 x
its plate's width. Lv. 5 Zapquill / Thumpwick ~40% smaller, the rest unchanged.
Castle Defense coin wallet (2026-12-21, user: "Refresh says 15, where is my purse?"): the coins of the run stand at the start of the dock's first
row (`.td-wallet`, red when Refresh cannot be paid), the Refresh price and the wallet use one CSS coin (`.td-coin`, like the canvas `drawCoin`),
and the field's top-right card shows the coins bigger (coin r 9, Arial 17px).
Castle Defense coins cut (2026-12-21, user: "139 coins after the first wave, too much"): a kill pays `TD_KILL_COINS` 2 (was 12), a cleared wave
`tdWaveCoins(w)` 10 + wave (was 55; the banner shows the number), Jingle 3 coins a strike x level (was 7). After wave 1 ~40 coins = two Refreshes.
Balance bot still in its window. Placeholders.
Coins only for a cleared wave (same day, user: "money is given for passing the level, not for the killed enemies; the coin hero gives +4, +8, +16,
+24 by level, a bit more is fine, but not 139 at once"; the reference photos of 2026-12-09 are not in this session): REPLACES the cut above. Zombies pay
nothing; a cleared wave pays `tdWaveCoins(w)` 12 + wave (Treasure Hunter +20% each) plus every Jingle goblin by level `TD_JINGLE` 6 / 12 / 20 / 30 / 45
(Fat Purse +25% each), shown "+n" over each goblin; Jingle earns nothing during a wave. Start 15 coins, Refresh 15: after wave 1 ~34 coins with one
Jingle. Rules card says so. Placeholders.
Castle Defense a little harder (2026-12-21, user: "they kill too fast, raise the difficulty a little"): zombie health `defenseFoeHp(w)` =
(46 + 22w) x 1.21^w (was 38 + 20w), about +20% on every wave. Test bots (16 seeds) reach wave 14-19, 1 of 16 wins (was 17-19, 2 of 16). Placeholders.
Castle Defense modes (2026-12-21, user: "two or three levels, easier for children; the ranked one a little harder"): the lobby has a switch Kids / Normal /
Ranked over Start (`TD_MODES` in minigame-engine.js, `tdMode()`, localStorage `wow-def-mode`, `dflMode`, `game.mode`). Kids: zombie health x.5, speed x.85,
a leak costs no gate ("Oops!"), no chance used, no rewards / records ("Well done!", "Kids mode · just for fun"). Normal: as before, daily rewards, pass points,
but no ranking time. Ranked: health x1.12, speed x1.04, rewards + the only mode for `arcadeScore` / `S.defenseBest`. Test bots: Kids 16 of 16 win, Normal
wave 14-19 (1 of 16 wins), Ranked wave 16-19. Placeholders.
Castle Defense ranks by the time to clear all 20 waves (2026-12-21, user: "the ranking is by time: all 20 waves; the faster you clear Castle Defense, the
higher the place"): REPLACES the "1,000 points, fastest time" rule (`DEFENSE_TARGET`, `defenseTarget`, `targetAt` are gone). Only a Ranked run that clears all
`TD_WAVES` counts; its clock (waits between waves included, pauses not) is the result (`defenseClearRecord`, optional `S.defenseClear`; the old `S.defenseBest`
of 1,000-point times is no longer read; an arcade best under 300 s is dropped). Stars: won under `DEFENSE_STARS` 780 / 960 s = 3 / 2, won = 1. AI field
`ARCADE.field.defense` [1080, 660] s. Waves made passable: zombie health x`TD_HP_MUL` .75; Ranked x1.04 (speed x1). Naive test bots (16 seeds): Normal 12 of 16
clear all waves (~13-15 min sim time), Ranked 8 of 16, Kids all. test.mjs balance window: at least 4 of 8 wins, worst run wave 14+. Placeholders.
Dragon Merge big eggs smaller (2026-12-21, user: "Emilio and I only reach the 9th egg: two 9s never find room, the 7th / 8th are too big"): `EGGS` radii
20 / 25 / 31 / 37 / 43 / 49 / 55 / 61 / 68 / 76 (were ... 46 / 55 / 65 / 77 / 90 / 106); two Rainbow crystals, a Starfire, a Dragon heart and an Aurora egg
lie side by side in the nest. Placeholders.

## Home hides locked systems, Function Preview (2026-12-21)
User: "in the reference an icon of a system that opens at Lv. 40 is simply not visible until then; upcoming ones are in a preview on the right
under the Rush card". `homeHideLocked()` (unlocks.js, called in `home()` before the fits) removes every home / drawer / dock button that leads to a
locked Level-road system (same matcher as the padlock chips, `unlockOfBtn`); the left grid's columns are recounted. `unlockPreview()` draws a card
"Coming next" (picture, name, Lv.) under the Ranking Rush card or in its place (`.city-preview`, placed by `homeRightFit`); a tap opens the Level road.
Padlock chips stay everywhere else (Upgrade Hall, Gameplay, Guide). Isle Expedition is on the Level road now at Lv. 22 (`isle`). Not with `WOW_NO_GATE`.
Home events and shops by level too (same day, user: "do not scare a new player with every system; it is more interesting to open something
new"): `Unlocks.list` entries with `late` (home icons, also lock cards / padlocks elsewhere): Holiday Shop Lv. 10, Summon / Wishwell 12, Elite Sale /
Mythic Pets 15, Top-up Fest / Limited Editions 20, Pet Siege 28, Blossom Vow 32, Treasure Hunt 35. Open from Lv. 1: Top-up, Starter, Shop, Blessings,
Star Rites, Sprint. Older saves: once (`S.unl.v` 1, validated) every `late` system the save already used stays open and those already reached are
marked seen (no flood of "New system!"). A new hero sees six left icons at Lv. 2.

## Coming Next quests (2026-12-21)
User photos of the reference's Function Preview (a list of upcoming systems, each "(0/3)" with "Unlock after reaching Lv.X and Rn"; tapping one
shows three tasks with rewards). The home "Coming next" card opens `unlockPreviewPop()` (unlocks.js, CSS "Coming Next pop-up" `.fp-*`): open systems
with a step left first (red dot when a step can be claimed), then the next six locked ones ("Opens at Lv. N"). Every Level-road system has three
steps (`Unlocks.steps`): Unlock (it opens), Open (she visited one of its screens: `Unlocks.visit` from `openScreen`; gear halls: an entry used),
and a first step: a run in its own Material Dungeon (`Unlocks.dun` map, any star), a hall boss beaten, or using it (its `key`). Rewards by the
level it opens at (`pay`: gold 2000 + 60L / Moon Pearls 300 + 6L / prisms 20 + L/20), claimed by hand (`fpClaim`); Go jumps there. The card
shows the first system with a step to claim ("n/3 done", "!"). Optional `S.unl.fp {id: bits}`, `vis []`; marker `v` 2: older saves start with
every system they already reach fully claimed. Placeholders.
Sky Path (same day, user: "our own way, not their list; improvise"): the pop-up is no longer a list with (n/3) rows. It is a vertical sky path
(`unlockPreviewPop`, CSS "Sky Path" `.sp-*`): every system a floating island (cloud, grass, earth under its picture) zig-zagging up a dashed trail;
open islands low and bright with three lanterns (its three steps: grey = to do, glowing = gift ready, pale gold = taken) and a red dot when a gift is
ready, the hero's face on the lowest island ("You are here"); the next two locked ones show picture + level; farther ones are clouds with a "?" and a
riddle line (`SP_TEASE`, picked by id) until they are 10 levels away. A tap on an open island opens its card: one-line story (first sentence of its
text) and the three lantern rows with gift, Claim / Go. The home card reads "Sky Path". Rules (`Unlocks.steps`, `pay`, `claim`) unchanged.

## Herald: event reminder banner (2026-12-21)
User: "each event pops up on the main window for 5-10 seconds to remind that it is there / the next one comes; or a red dot?" (chose the banner).
End of `src/schedule.js` (`heraldTick` every 10 s, `heraldDue`, CSS "Herald" `#stage>.herald`): on the HOME screen a slim light banner slides in under
the power plate (picture, name, "Starts in 4m · ..." or "Live now · ...", Go) 5 minutes before a timed event (`HERALD_SOON`) and when it starts (up to
`HERALD_LATE` 10 min in), once per window and phase, and leaves by itself after `HERALD_SHOW` 6.5 s; it never blocks taps, waits while a pop-up / the
beginner tips / another screen is open, shows events one at a time. Events from `Schedule.today` (`HERALD_IDS`: Cloud War windows, Sky Rally, the evening
Gathering, Forgotten Realm, Oath ceremony, Fishing hours) plus a new Star Rite (first 6 h of a period). Locked systems never herald. Seen keys per device
(localStorage `wow-herald`), Settings -> Basic "Event reminders" (`WowSettings` `herald`). Red dots stay as they are.

## Rule lists left-aligned (2026-12-21)
User circled ragged gaps in the Castle Defense rules: the lines of a numbered list were centred. Every `ol` and class-less `ul` in a pop-up
reads from the left with the numbers in one gold column (CSS "Rule lists in pop-ups read from the left" at the end of `stage.css`).

## Rules text: 2-3 short lines, with pictures (2026-12-21)
User about the nine-point Castle Defense rules: "nobody will ever read this much text; 2-3 sentences, what the difference is, what the point is;
check how text is written". RULE: a rules / how-to pop-up is a few picture steps with a bold 2-3 word head and one short line each (Castle Defense:
Stop the zombies / Merge heroes / Win coins + mode chips + one foot line, `dflRules`, CSS `.dfr-*`). Long numbered lists are out. Lobby line
"Chances today: n/2", no repeat line under Start, title smaller so the "?" does not cover it.
All rules pop-ups converted the same day (user: "go through all rules and shorten them"): shared helper `howPop(title, steps, foot, modes)` /
`howPic(id)` in app.js (CSS "Short picture rules" `.hw-*`): every "?" / how-to window (~50: mini games, events, contests, guild, Star Rites, Titans,
rooms, Album study, Ranking Rush strategy, Cloud War brief, Star Duel tabs) is 3-4 picture steps, a bold 2-4 word head and one line each, optional
chips, one foot line. Titans Smelt rules are a pop-up with "Back to Smelt". New rules windows: use howPop, never paragraphs.

## First hour of a new hero (2026-12-21)
Walked a brand-new hero (guest, title, hero select, the beginner tips, EXP Forest, guardians, levels 2-60) at 820 x 1180. Fixed:
- A new save starts with Reina's lavender braid (hair 11, `defaults()` atelier), like the title painting (was short auburn hair 1).
- The first guardian of a new hero (tips running, no win yet) is short: health x`FIRST_FIGHT_HP` .35, auto hall `AUTO_FIRST_MIN` 7 s (~22 s; was ~1.5 min).
- After the Try-out the next-task line sent a Lv. 2 hero to Guardian Hunt with nothing to fight: `NextTask.guardianReady` skips the row until a
  guardian can be entered (Lv. 2 now goes to the EXP Forest, which lifts her to ~Lv. 9). T1 guardians at Lv. 1 / 3 / 5 / 12 / 25 (`T1_LV`, was ... 30 / 45).
- The starter pack pops up by itself only from Lv. `FIRST_POP_LV` 10 (it opened right after the tips). Shops and paid offers (Holiday Shop, Elite Sale,
  Mythic Pets, Top-up Fest, Limited Editions: `Unlocks.quiet`) appear without a "New system!" card.
- No "Overlord's Aura" over a hero without a title; all-caps REINA shows as "Reina" everywhere (`heroNm()` instead of `S.name` in ~50 texts).
- The EXP dungeon is called EXP Forest everywhere (it was Starlight Sanctuary on its own screens); one-line note there; "Thank you, Flick!"; a 404 at load.
Same day, round two (user: "I cleared Ranked, but how fast?"; "Reina stands on the edge of the pedestal"):
- Castle Defense Ranked: the top-left plate shows the running clock and the best clear instead of points; a Ranked win shows "Clear time" big
  (`.td-clear`, never `.wr-score`: resultShow counts that up as a number) with "new best" and the ranking place when Castle Defense is the event game.
  The gear chips of the defense result are light.
- Hero select: the hero stands in the middle of the stone circle (`.hs-stage` 8% / 10% / 8% / 29.5%); the playing hero's face is swapped in once it
  is cut from the worn look (the blond avatar showed until then).
- Guardians never drop rare items of a system the hero has not opened (`rareGate` in gear-data.js; the Guardian drops list hides them too).
Round three (same day, "continue polishing"): swept 26 screens of a Lv. 18 hero at 820 x 1180 and 590 x 690 (no NaN / undefined / REINA, no errors).
Schedule "Any time" cards: name and line beside the picture (the name was white, the line fell under the picture word by word); the Mini Games line
is short. Guide: every card is one short line, section lines too (rule "2-3 short lines").
Round four (same day): the Forge's first page was a dead v301 mock-up (Enhance / Upgrade / Identify / Advance only changed a label, the button never worked).
It is now Enhance (`forgeEnhanceView` in forge.js, CSS "Forge Enhance page"): the worn piece of the chosen slot, +lv / cap bar, crystal and gold cost,
stats now -> next, Enhance (`fgEnhance`) and "Enhance all" (`fgEnhAll`: raises the lowest worn piece first while gold and crystals last); at the cap a
Tier-up button (`tierUpGo`). The dead Exalt page is gone from the Forge bar; "Enhance Equipment" (Power Up, Upgrade Hall) opens it. Forge pages on tall
screens: bigger piece, the slot rail sits right above the tabs. Wishwell goal rows show one ticket tile "×400 <ticket> for <next rite>" (were four
identical "100" tiles), tabs centred. Guide: Battle / Guardian Hunt / Cloud War use painted art (skill-normal, guardian-t9, cloud-def-boss), the last
long card texts cut to one line. Bag item descriptions (~190) cut to two short sentences: what it does · where it comes from.
Rows keep picture, text and button together (same day, user: "windows close to each other: not the picture on the left and the entry / description far right";
"all rules very short and clear"): list rows are at most ~600 px wide and centred (Guide cards and head, Schedule rows, Wishwell goal rows, Wayfarer
rows; CSS "Rows keep picture, text and button together"), so on a wide iPad the button sits right after the text. New list rows: cap them the same way.
Wishwell goal rows: ticket, name and Go / Claim stand side by side in the middle of the row (user circled the gap; CSS "Wishwell goal row").
Narrower pop-ups (2026-12-22, user: "pop-ups narrower, things together, no huge gaps between the text on the left and what is on the right"): compact
cards (`popup()`, `den-pop`) are at most 370 px wide (were 430), every other dialog 420 px (was 500); the wide ones keep theirs (Cloud War city map,
companion gear Synthesize, Settings, welcome windows). CSS "Narrower pop-ups" at the end of `stage.css`. 235 pop-ups re-opened: nothing sticks out.
Pet Siege ranking list without its dark frame. Guide cards 470 px (user circled the gap between text and Go again): Go sits right after the text.
Guide as one narrow column (same day, user: "no spaces; you find it at once"): back, title, Level road (right beside the title), the seven tabs and the
cards all sit in one 520 px column in the middle (CSS "Guide as one narrow column").
Bigger, simpler text (2026-12-22, user photo of the reference's Home Chest: "bigger font; simplicity, visibility; everything clear, the same, consistent;
not a newspaper"): Guide cards name 19 px / line 16 px / Go 18 px, pictures 74 px, Guide column 600 px with 12.5 px tab labels; Schedule names 18 / lines 14.
Every pop-up gets one minimum size (`popFont` in app.js, run by `popInk`): text below `POP_MIN` 14 px is raised to it, bold names / titles to
`POP_MIN_B` 16, small / i to 13; counters inside item tiles (an ancestor with a picture under 96 px wide) keep their size. Compact pop-ups 400 px wide.
235 pop-ups re-opened: nothing sticks out. Wishwell goal rows: 17 px names, 14 px lines.
Screens too (same day, user: "tiny font, you need a magnifier; fewer words, bigger letters, like children's games; not everyone has a big iPad"):
`screenFont()` (app.js, run by the #main MutationObserver with quickPlus) raises text in every room below `SCR_MIN` 14 px to it, bold to `SCR_MIN_B` 15,
small / i to `SCR_MIN_S` 12; counters in item tiles keep their size; home, title, hero select and dungeon halls (`SCR_SKIP`) are left alone; each element
is looked at once (`scrSeen`). 77 screens checked at 820 x 1180: nothing new is cut or off screen. RULE for new text: few words, at least 14 px.
Hero select: Reina stands a little right on the circle (`.hs-stage` left 21%, right -5%), the three hero places no longer cover her wing.
Pet Merge board light and crisp (same day, user screenshot): timer and stamina are ivory pills, the hint is an ivory pill with dark text, Gallery /
New round / Rules are light gold discs with crisp captions, the tier number on a pet is a small ivory badge (no blurry dark text shadows anywhere).
Guide, second layout (same day, user drew the section tabs down the left side): the seven section tabs stand in a column left of the cards (icon 48 px,
14 px label), the repeated section header card is gone; top bar, tabs and cards form one 640 px block in the middle (`.gd2-body`, CSS "Guide, second layout").
Pet Merge pet sets (same day, user: "new pictures with no colours that clash; draw all three and we choose", then "in the style of OUR game, not a
children's colouring book"): three sets of eleven pets painted like our familiars (glossy, gold filigree, gems; image model with familiar-5 / familiar-54
as style reference, one picture a pet), every tier one colour that never repeats (blue, green, red, orange, yellow, purple, pink, brown, night, white,
gold with rainbow wings): Beasts (Bluebird ... Sky Gryphon), Dragons (Dew Drake ... Starlight Dragon), Spirits (Sky Wisp ... Rainbow Phoenix). Sources
`scripts/art-source/party/<set>/<1..11>.webp` -> `party-<set>-<n>` (512 px) by `scripts/build-party-pets.py`. `PARTY_SETS` / `partySet()` / `partyArt(t)` in
party.js; names replace `Party.tiers[i][1]` (ids stay for saves and the ranking); chosen in the lobby's How to play card ("Your pets", `partySetPick`,
localStorage `wow-pm-set`, default Beasts). Tile backgrounds are soft tints of each tier's colour (CSS "Pet Merge pet sets"). The user picks the final set.
Repainted the same day (user: "draw them so they differ from each other"): every pet has its own silhouette and pose, and the sets differ in kind:
Beasts = furry / feathered animals without wings (except the gryphon), Dragons = scaly dragons of different types (shell serpent, leaf lizard, egg
hatchling, salamander, sun ball, moon serpent, wyvern, moss turtle, night wyvern, frost dragon, celestial), Spirits = glowing translucent spirits
(cloud wisp, leaf sprite, flame, moth, star, moon jelly, petal fawn, rune owl, comet whale, snow qilin, phoenix).
Five sets, every player picks (same day, user: "some like animals, some dinosaurs, some sea creatures; launch them all, let each choose"): added
Dinos (hatchling, stegosaurus, triceratops, ankylosaurus, parasaurolophus, pterodactyl, dome head, brachiosaurus, star-sail spinosaurus, frost
raptor, Rainbow Rex) and Sea (puffer, turtle, crab, clownfish, seahorse, octopus, dolphin, otter, star manta, narwhal, Rainbow Whale), same pipeline;
lobby chips show each set's tier-11 pet in one row with "Your pets".
Neighbour colours contrast (same day, user: "3 and 4, 6 and 7 look alike"): tier order is 1 blue, 2 green, 3 red, 4 yellow, 5 pink, 6 orange,
7 purple, 8 brown, 9 night, 10 white, 11 gold (sources renamed; CSS "Pet Merge colours, more contrast between neighbours").
Pet Merge levels (2026-12-22, user: "yes, the difficulty levels"): chips Kids / Normal / Hard in the lobby's How to play card (`partyMode`, localStorage
`wow-pm-mode`, `partyModeRow`; rules pop-up lists them). Kids = a 3 x 3 board (`Party.modes.kid`, `kidSwipe`): no stamina, goal the 5th pet ("Well done!",
`partyKidWin`, then Keep playing), never lost (a stuck board clears its smallest pets, "Fresh garden!"), no rewards; its round lives per device
(`wow-pm-kid`). Normal = the event round as before. Hard = its own round `S.party.hr` (optional, validated; `hardRound`, `swipe(..., hard)`): 300 moves,
points x2 (count for the best score and Point Rewards), +2,000 for making the 9th pet (goal pill), "Out of moves" result (`partyHardEnd`); stamina and
items as in Normal. Sim: a careful bot makes the 9th pet in ~55% of Hard rounds, random swipes never. Short screens get a compact card. Placeholders.
Pet Merge tile shows its pets (2026-12-22, user: "in Mini Games Pet Merge is a picture of some beach; I keep looking for it and cannot find it"): the
grid tile draws a little 2 x 2 board of the chosen pet set over the faded beach (two tier-1 pets with a "+", tier 2 and 3 below; `pmCover()` in app.js,
CSS "Pet Merge tile shows its pets"); caption "Merge the pets".
Pet Merge lobby never covers Play (2026-12-22, user photo on a 4:5 iPad window: How to play sat over Continue): `pmgFit()` (party.js, after the lobby
draws and on resize) measures the card; if it reaches the button it turns `tight` (second lines hidden, pet sets as pictures in one row, Play a size
smaller), then scales from its top if still needed (min .55). Step 2's line reads "Same pets join".
Pet Merge pets brighter (2026-12-22, user photo of the board: "a bit pale, a little brighter and crisper"): pet pictures get saturate 1.3 / contrast 1.12 /
brightness 1.04 with a thin light rim (board, lobby steps, set chips, the hub tile), tile colours one step deeper in the same order (CSS "Pet Merge pets brighter").
Pet Merge big board and rich colours (2026-12-22, user: "few colours: blue, yellow, green, mostly red; more contrast" and "the field is tiny, on a phone
I cannot hit it; why the score and all this at the top and bottom; make a big field"): the board screen is one slim top strip (back, small chips Score / Best /
⚡ stamina, Hard: Score / Moves / Goal / ⚡, Kids: Moves / Goal, three small round tools New round / Gallery / Rules; under 560 px the chips drop to a second line),
the board fills the rest (`.pmb-mid`, a size container: width min(99cqw, 99cqh)), the items one small row under it; the hint line shows only for the wand,
"Fresh garden" or the new-player glove. Tiles are saturated colours of their own (blue, green, red, yellow, pink, orange, purple, brown, navy, silver, gold)
with a light halo behind the pet. CSS "Pet Merge big board" / "Pet Merge tiles in rich, clearly different colours".
Pet Merge calm board, tiles as buttons (2026-12-22, user photo of the reference's board: "the background is too bright, you cannot concentrate; the buttons
blend into each other, a button must be a button"): while playing the beach is blurred, faded and under a blue veil (`.pp-play.pmb::before/::after`), the board
is a calm sea-blue well with dark sunk cells, every pet tile a raised button (white inner rim, a ring and a bottom lip in its own darker colour, pressed on tap),
items as raised gold buttons. CSS "Pet Merge: calm background, tiles as real buttons".
Liked (user 2026-12-22, after the calm board): "much better, higher quality, bigger screen". Keep this Pet Merge board look (big board, calm blurred background, raised button tiles).
Pet Merge tiles softer (2026-12-22, user: "too orange, too bright, luminous colours, the eyes tire"): the same eleven colours in calmer, deeper tones (no
neon), a fainter halo behind the pet, pet pictures saturate 1.1 (CSS "Pet Merge tiles, softer for the eyes"). New tiles / boards: muted jewel tones, never neon.
Pet Merge tiles quiet (same day, user again: "the screen is good, the colours too bright and loud, the eyes tire"): dusty low-saturation tile tones in the
same order, no halo, pet pictures without a saturation boost, a softer blue board (CSS "Pet Merge tiles, quiet"). Calm colours over loud ones in game boards.
Pet Merge items clear of the bottom (same day, user screenshot on the iPad: the item counters were cut by the chat pane bottom strip): room padding-bottom max(34px, safe area + 22px).
Mini games, calm colours (2026-12-22, user: "calm colours in the other mini games"): CSS "Mini games, calm colours": while playing, Petal Swap and
Bloom Blocks show their painting blurred, faded and under a soft veil (`::before` / `::after` behind an `isolation:isolate` room), Petal's board, Bloom
tiles, Starwing Dash / Rainbow Racers / Skyling Rush / Crystal Cascade canvases saturate .8, Burrow Blitz's meadow saturate .62, Racers' Boost a muted
copper and Turbo a dusty rose; Dragon Merge eggs `MERGE_EGG_VIVID` [1.12, 1.04] (was 1.45 / 1.12). Lobbies keep their sharp paintings.
Calm but clear (same day, user: "calm, but contrasty and visible; very high quality, sharp, games are for children too"): boards / sprites saturate .9
with contrast 1.05-1.06 (CSS "Calm but clear"), Pet Merge pets contrast 1.06; Petal Swap, Starwing Dash, Rainbow Racers and Crystal Cascade canvases
draw with `imageSmoothingQuality = 'high'` (crisper downscaled sprites). All game canvases already render at the device pixel ratio (checked at 2x).
Big boards in Petal Swap and Bloom Blocks (2026-12-22, user: "a big field in Petal Swap and Bloom Blocks"): the board takes min(98cqw, room height minus the
top strip / goals / tray) instead of a fixed 64cqh / 58cqh, thinner frame, Bloom's tray min(18cqh, 200px) (CSS "Big boards in Petal Swap and Bloom Blocks").
820 x 1180: Petal 804 px (was 755), Bloom 795 (684); 693 x 871: 609 / 546 (557 / 505); phones were already full width (+15-19 px).
Big fields in the other mini games (same day, user: "a big field in the other mini games"):
- Crystal Cascade: Score / Level / Rows / Best are small chips in the top strip instead of the title, the left column is gone (`cas-big`, cascade.js);
  the well is 260 x 520 on a phone (was 180 x 360) and 460 x 920 on the iPad (400 x 800). In landscape it fits now (it ran under the pad before).
- Castle Defense: the title row with a second back button had come back ("Back always top left" re-showed `.topline`); hidden again, so the field is
  371 px wide on a phone (331) and 639 on the iPad (599).
- Harvest Pairs: slim banner (11% of the height), screen up to 74svh wide, the first small boards get big tiles (cell up to 100cqw / 4.2). Fixed: the
  3-2-1 dial stayed over the tiles after the start (`.pairs-panel.pairs-gate{display:flex}` beat `[hidden]`).
- Already full screen: Starwing Dash, Rainbow Racers, Skyling Rush, Burrow Blitz, Jungle Trek. Dragon Merge and Crownfall Vale are landscape boards that
  already take the full width.

## Closed test server (2026-12-22)
User: a real closed server for long testing with 2-3 independent accounts on different devices (task text from her other chat:
invite-only login, server-side saves, one active session per character, idempotent retries, backups, shared world, 48 bots,
shared boss pool, free / paid / extra accounts, test journal on the server, no transfers between her heroes, no balance changes;
"never present a local simulation as finished multiplayer"). Guide in Russian: `wings-of-wonder/docs/SERVER.md`.
- `server/server.mjs`: Node 22, no npm packages (node:http + node:sqlite). Serves `src/` (index.html gets `window.WOW_SERVER`) and the API:
  invites (admin makes one-use links), accounts (scrypt passwords, bearer sessions, many at once), characters (3 slots, primary save in
  `chars.json`, revision + one-time op id + lease: another device opening the hero stops the old window, a retried op is answered once,
  a write on an old revision is refused 'stale'), last 30 revisions (`hist`, admin rollback = new revision), suspicious jumps flagged,
  active time from pings, `/api/players` (summaries for the Hall of Wonders), `/api/rally` (Sky Rally pool: each fighter's running damage,
  only raised; reply = others' damage, gathered count, first kill second). Backups VACUUM INTO `data/backups` every 6 h / at start / before
  a migration (last 40); `server/restore.mjs` (integrity check, keeps the old file aside). Admin page `/admin` (ADMIN_KEY env, never in code).
  Deploy: `render.yaml` (repo root, Render Blueprint, 1 GB disk) or `server/Dockerfile`. Not hosted yet: waits for the user's approval of a paid host.
- `src/online.js` (loaded before heroes.js / app.js; does nothing without WOW_SERVER): account namespace for the local cache (`WOW_NS` prefixes
  KEY, roster and slot keys; guest saves untouched), sign-in / invite card on the title (`onlineLoginCard`), boot (`onlineBoot`: state, roster
  merge, open the active slot, adopt the newer copy), `onlineSave` from `save()` (0.7 s debounce, keepalive flush on hide, retry with the same op),
  lock card on lease loss ("Play here"), status pill only while unsaved, Date.now follows the server clock, `onlineRules` (shared `srv`, account
  mode -> S.test: paid = test purchases with no budget limit, free / extra = none; transfers off since S.test), `onlineMates` in rankings,
  `onlineRally` + `SkyRally.oth(a)` in hp0 / left / deadAt / rallyTick. A new account (no server characters, `Online.fresh`) goes straight to
  hero creation (slot 0). Bots: 48 online (`Bots.shares48`, 8 more names). Balance knobs, level tool and the journal's mode picker are off online.
- Tests: `node scripts/test-server.mjs` (16 API checks, throwaway DB). Browser checks were done by hand with Playwright (scratch).
- Honest limit: battles, gacha, rewards and purchases are still decided in the browser; the server orders, guards and keeps them.

## Polish pass: bigger text, phone layouts (2026-12-23)
User: "look through every page, no bugs, bigger font, readable text; very important". Swept all ~114 screens at 820 x 1180 and 390 x 844
(errors, NaN / REINA, clipped text, small fonts, overlapping buttons) and ~410 pop-ups at 820 x 1180, and looked at every screenshot.
- Text size: `screenFont` / `popFont` (app.js) minimums depend on the stage width (`scrMins`): stage >= 640 px (iPad, computer) 16 / bold 17 /
  small 14 px, pop-ups 16 / 17; narrower (phone) 14 / 15 / 12, pop-ups 15 / 16. Raised sizes are set with `!important` (inline sizes lost to the
  stylesheet's `!important` rules, so many labels stayed 12 px). `scrFit` then steps any raised or nowrap label that no longer fits its box back
  down just enough (raised: never below its own size; nowrap: at most to 72%, min 10 px), two passes. Home captions `--hcap` clamp(11px, 1.85cqw, 16px).
- Names: every list / card shows the hero as `heroNm()` / `heroNice()` ("Reina", never "REINA"): Hall of Wonders, Journal, Test journal, rankings
  of Pet Merge, Ranking Rush, Aegis, Treasure Hunt, Realms log, Vow, Arena, Titans, Settings. Ranking Rush toast "Ranking Rush ended · no prize this time".
- Fixed: Totem War / Sky Contest pages drew an empty ivory bar (a bottom bar holding only the pinned back button draws nothing now); Celestial
  Atlas tab labels cut; Starform / Wonder Bloom / Starmask power pale gold on ivory (dark ink now); one toast look (16 px, one or two lines);
  Upgrade Hall cards bigger and Mini Games hub 720 px wide on the iPad; companion charm counters short ("1.7K/1.7K").
- Phone (<= 560 px): companion stats above the upgrade block; Wonder Album cards show only the name; upgrade-room stats and upgrade block share
  the width (the upgrade column ran off the panel); Guide tab column 72 px so card text has room; Gameplay / room bottom-bar labels wrap; Cloud War
  tools share the bottom line; Warehouse no longer wider than the screen; Bag-bar room titles hidden (the bar names the room); titles of Elder
  Glyphs, Relics, Guild Quests, Harvest Pairs, gear halls moved clear of the back button; home server clock hidden under 500 px; Zephyr storm note,
  Treasure Hunt tools, Wing Atelier price stay on screen.

## Hero names as the player types them (2026-12-23)
User: "if someone likes capitals, flourishes, even digits, dots: let them". `heroNm()` / `heroNice()` show `S.name` exactly as typed (REINA stays
REINA; the 2026-12-23 polish pass had turned all-caps into "Reina"). Then (same day, user: "no rude words, no $ and such; dots, commas,
capitals, small letters are fine"): `Heroes.cleanName` keeps only letters (any alphabet, any case), digits, spaces, `. , - _`, 14 characters;
`Heroes.rudeName` refuses rude words (Russian / English roots `rudeRu` / `rudeEn`, latin lookalikes and digits read both ways, separators ignored;
short roots `rudeStart` only at a word start so names like Chui / Shuyler pass) with "This name is not allowed". New hero and the Journal's rename use both. Account login names on the server stay letters / digits.

## Rude-word filter (2026-12-23)
User: "rude words, especially Russian mat, with symbols and signs: never allow them". `src/profanity.js` (`Profanity.bad(text)`, loaded before
online.js; also read by the game server for account names) checks our own root lists (studied against the public LDNOOBW ru / en lists, not copied):
`ru` anywhere, `ruStart` at a word start, `ruWord` whole word; `en` / `enStart` / `enWord` the same for English, slurs and translit mat
(pizda, blyad, nahuy); `tlRoots` for transliterated latin (only roots that never hide in English words). Before matching: NFKC, lower case, accents
and invisible characters removed (й -> и, ё -> е), "3,14" / π -> пи, words split on separators, runs of 1-2 letter pieces joined (х у й, f.u.c.k),
latin / greek / digit lookalikes read as cyrillic (xyй, nu3da, $uka) and cyrillic / leet as latin (sh1t), transliteration, stretched letters folded,
`* % # ?` = hidden letters (х*й, f**k: first and last letters real, at least half real). Guards against ordinary words: "еб" roots right after a
consonant (колебаться, хлебать, Тебальдо), "бля" after a consonant or е (употреблять, ослаблять), "ху" after "ра" (страхуемся), хую only at a word
start (тихую, плохую), no joining of whole sentences (Mini Games, Arena Herald). Used by: new hero and the Journal's rename (raw and cleaned), chat,
guild name / announcement / speaker, Blossom Vow notes, family player names, new accounts (client and `/api/redeem`). Refusal: "This name is not
allowed" / "Rude words are not allowed". New free-text inputs: check them with `Profanity.bad`. Tests: test.mjs block + test-server.mjs (17).

## Chat manners (2026-12-23)
User: "the chat especially must be checked; people split words with spaces; rules up front; a way to block". As big online games do:
- Chat rules (`chatRulesShow` in gear-ui.js, `howPop`): shown the first time the chat opens (waits for other pop-ups), "I agree" stores optional
  `S.social.rules`; a "Rules" tool in the chat's side column opens them again. Four steps: be kind, no rude words, no contacts / links, hide or block.
- A rude line is refused and counted (`WonderGear.chatStrike`): 3 within 10 min pause her chat for 10 min x 2^level (20, 40 ... at most 24 h);
  the level drops by one every 3 days without a pause (`chatMuteRules`, optional `S.social.mute {s, u, l, d}`). The input then reads "Chat paused · N
  min left" and is disabled.
- Phone numbers (7+ digits), e-mails, web / messenger links and messenger names are refused (`Profanity.contact`, no strike): children's safety.
- The filter also joins two neighbouring pieces when one is short (пиз да, е бать, bit ch) for the longer roots.
- Every other player's line has a "⋯": Hide this message (optional `S.social.hide` keys "from:t") or Block player (the Friends blacklist, whose lines
  never show). Live AI replies that trip the filter keep the stock line. Real reports need the game server's chat (not built: chat is AI only now).
Report and stars (same day, user: "Report, and then the player is blocked; also block without a report; Russian players swear every word: filter it
or put stars"): the "⋯" card is Report / Block player / Hide this message. Report asks why (`CHAT_REASONS`: rude words, insults or bullying, spam,
scam or asks for contacts, something else), blocks the player at once (Friends blacklist), hides the line and, when signed in to the test server,
sends it there (`onlineReport` -> `POST /api/report`, table `reports` = schema migration 2, at most 30 a day per account; the admin page lists them with
a "Checked" button, `/api/admin/report-done`). Offline the toast says reports reach the team on the online server. Other players' lines show rude
words as ★★★ (`Profanity.mask`: single words, short-piece pairs, runs of split letters); her own rude lines are still refused and counted.
Chat warnings from reports (same day, user: "first warning a day, second 3 days, third a week, then blocked for good; he sees the chat but cannot
write, not in private either"): a report the admin confirms gives the reported player's ACCOUNT the next step: 1 day, 3 days, 1 week, then closed
for good (`CHAT_BAN_DAYS`, `chatWarn` in server.mjs; schema migration 3 = `accounts.chat_lvl`, `chat_until`, -1 = for good). Admin page: "Warn (next
step)" on a report whose hero belongs to a real account (`acctOfHero` by hero name; AI adventurers cannot be warned), and per account Warn / Lift
(ends the current block, level kept) / Forgive (level 0). The block reaches the game in `/api/state` and every ping (`Online.chat`, `onlineChatBan`):
the chat input, Shortcut and Coordinate are closed ("Chat closed · 3 days left"), a card shows once per new step with the ladder (`chatBanShow`).
Rules card foot names the ladder. The short automatic pause for her own filtered rude lines (10 min, longer each time) stays apart from it.
Only works on the online server (offline nobody can report her).
Fair review of reports (same day, user: "players may gang up and report someone who did nothing; check whether he really swore or bullied, or was
just put on an outcasts list"): nothing is automatic, a person decides. Server: one report per reporter and player a day counts (`dup`); every report
gets the filter's own look at the line (`rude`, `contact`); migration 4 adds `reports.verdict` (warned / dismissed / checked). Admin page per report:
the line, "rude words found" / "no rude words in this line", how many different players reported that hero this week (a clean line with several
reports is marked "maybe a pile-on"), the reporter's record (reports, how many had no violation; "often reports without reason" from 3 and half),
buttons Warn (next step) / No violation / Checked, and a guide line. The line is what the reporter's game sent: once the shared chat runs on the
server, its own copy of the line must be shown instead (a changed client could send a false line). Rules page: false reports break the rules too.
Rules and privacy at the first start (same day, user: "at the very beginning a policy: rules, protected data, be polite; look how it is done"):
before sign-in the title shows one light card "Welcome, adventurer!" (Be kind, Play fair, Stay safe, Your data), links Community rules / Terms of Use /
Privacy (`termsPage`, short headed lines, our own plain-language draft for the closed test), "By tapping Accept you agree ...", Accept (`termsCard`,
`termsAccept` in heroes.js; localStorage `wow-terms` = `TERMS_VER` 1, a higher version asks again). Online accounts must send the accepted version to
create an account (`/api/redeem` refuses without it; `accounts.terms`, `terms_at`, shown on the admin page; login raises it). Settings -> Basic ->
"Rules & privacy". Before a public release a lawyer must check the Terms and Privacy texts (store rules, GDPR, children's data).
Automatic moderation by rules (2026-12-23, user: "who checks the reports? do it as you advise": free rules now, an AI moderator later, it is paid
and needs her approval): `autoReview(who)` in server.mjs after every new report. The next chat step comes by itself only when at least `AUTO_NEED` 3
INDEPENDENT players report the same hero within a day: different accounts, and reporters whose heroes share a guild (`guildsOf`: the saves' guild
id + name) count as one group; only reporters with a clean record count (`fairReporter`: not 3+ dismissed reports that are half or more); reason
"something else" never counts (`AUTO_REASONS` rude / harass / spam / scam); at most one automatic step a day and none while a block runs. Those
reports get verdict 'auto' ("auto warning" on the admin page); the admin's Undo (`/api/admin/auto-undo`) lowers the step, ends the block and marks
them dismissed (they count against their reporters). Everything else waits for the admin. Friends between real players do not exist yet (friend
lists are AI); add them to the grouping when they do. Chat rules foot names it. Only works on the online server. Tests: test-server.mjs (27 checks).

## App icon (2026-12-23)
User: "we need an icon for the game, very important how it looks on iOS". Four candidates (image model, OUR Reina / title dragonling / logo as references; 1024 x 1024,
opaque, no text, no rounded corners: iOS cuts them itself) in `scripts/art-source/appicon/`: 1 Reina + dragonling with wings (recommended), 2 Reina close, 3 dragonling,
4 winged emerald emblem. Modest collar on purpose (children play). CHOSEN the same day: 1 (user: "the first is best, though I like them all, the 4th is beautiful too").
`scripts/build-app-icon.py` -> `src/assets/icon/app-{512,192,180,32}.png`; `src/index.html` links the favicon, `apple-touch-icon` and `manifest.webmanifest` (standalone: opens
full screen from the Home Screen). The App Store file is the 1024 px source `appicon/1-friends.png` itself. The chat preview leaves these files out (the artifact has its own icon).
iOS keeps a Home Screen app's storage apart from Safari's: a guest hero made in Safari is not there; accounts on the game server will solve it. The emblem (4) is free for later use.
Emblem icons (same day, user: "try an icon made from the emblem, our Wings of Wonder emblem is very beautiful"): four more candidates painted from `logo-v2`: `5-logo-w-dusk` (the logo's
golden W with wings, star and emerald on a dusk sky, recommended), `6-logo-w-emerald` (the same on emerald green), `7-logo-full` (all three words), `8-emblem-dawn` (no letters). CHOSEN and
in the game: 7, the full logo (user: "I like number 3 where Wings of Wonder is written: if you play a male hero, why would the icon be Reina and the dragon? It is clear at once").
`build-app-icon.py` builds from it; the browser tab (32 px) shows the golden W (5), Android's round mask gets the logo smaller on a wider painted sky (`7-logo-round` -> `app-mask-512`).
Final (user: "keep those beautiful clouds at the bottom, only the emblem itself a little lower"): `app-store-1024.png` = the round version's sky with its golden
sunset clouds whole, the logo a little below the middle (image model). It is also the App Store file. Icon links carry `?v=N`: raise N when the icon changes. Icon 1 is no longer used.
Size in between (same day, user: "number 2 is amazing, but the letters between 1 and 2; the sky is amazing, I love it"): `scripts/compose-app-icon.py [width .90] [centre y .515]` puts the logo of
`7-logo-clouds.png` on the clean sky `appicon/sky.png` and writes `app-store-1024.png`; then run `build-app-icon.py`. Liked: this sunset-cloud sky; reuse it for start / store pictures.
APPROVED (user 2026-12-23: "number 2 now is perfect"): this icon is final, do not change it without her asking.

## Loading screen (2026-12-23)
User: "make a loading screen with this sky" (the app icon's sunset sky). `#boot` in `src/index.html`: the FIRST thing in the body with its own small inline style, before
`stage.css` (2.6 MB, now linked in the body right after it) and all scripts, so the sky shows at once instead of an empty page. Sky `boot-sky` (portrait) / `boot-sky-wide`
(landscape) = the icon's sky continued by the image model, `boot-emblem` = the icon's emblem without its sky (`art-source/start/boot-*.png`, `scripts/build-boot-art.py`), a thin
pale-gold bar and "Loading"; nothing pulses. It fades into the first screen when that is drawn and its pictures are in: at least 1.6 s on the title, no minimum when a reload
resumes a room, at most 7 s after the game is up, 45 s in all. Not under `WOW_NO_GATE`. The title screen itself is unchanged.

## Neighbors on the home screen (2026-12-24)
User: "if other heroes are near, are they seen, and can they see you? ... he won the wings: that is not only for himself but to show off, so that somebody sees it"; chose
"with bots for now". `src/neighbors.js` (rules `Neighbors`, UI below `NEIGHBORS_UI`, CSS "Neighbors on the home screen" `.nb-*`; called by `home()` as `nbHome()` after its fits).
- Up to four people (`people`) of the same World Map place, ALL in the sky (user, same day: "all the other players or bots should fly in the sky somewhere"): slow loops of their own
  (`LiveFig.fly`), smaller than her, name + "AI" above; whoever has neither wings nor a flying mount sits on a little cloud. LIVE players first (`nbLive` from `onlineMates`), AI
  adventurers fill up; one changes about every 9 min (`slotMs`). A phone shows three.
- Looks (`botLook`, new every week): all six classes, ordinary looks for casual bots, showpieces for spenders, holiday costumes while a holiday runs, the Limited Edition wings / mount an AI owns.
  `nbShot` composes a small picture (figure and wings apart), keeps ten, lets the big source pictures go again (iPad memory).
- Tap = small card (level, power, what they wear, Give a flower 1 a day per person / 5 a day, Add friend, Block); friends and blocked ones are rows in Friends / Blacklist (`nbFriendRows`). Live players
  have only Block: friendship and flowers between real players need server work first.
- Her new wings / outfit / mount are noticed ONCE by a neighbour in a small bubble; showpieces by two, with the name ("Wow, the Aurelian Sunwings!"). Never while a pop-up or the tips are open.
- Settings -> Basic "Other players" hides them. Optional save `S.nbr {f, b, fl, h, seen}` (`Neighbors.valid`). The online summary sends her place and look (`pl`, `ap`; the server's `cleanLook` keeps short
  plain ids only, `Neighbors.clean` checks them against the game's lists). Placeholders.

## The home scene: run, fly, zoom (2026-12-24)
User, step by step: she wants to lead the hero about on home; hops and mirrored cards were "like a children's pop-up book"; one bending picture was "cut out of wood or cardboard";
then "it feels like low FPS with a huge delay", "I don't like how wobbly the legs are, they're squeezed, hers and the cat's", "add zoom with two fingers", "make Reina smaller, you
cannot see the others", "all the others should fly in the sky".
- MEASURED cause of the lag: any style write on home (above all a CSS variable on `.city-hud`) made the browser recalculate the whole 2.6 MB stylesheet, 40-90 ms a picture. RULE: per
  frame nothing on home may touch the DOM (no style, class or variable writes, no endless CSS animations).
- `src/live.js` draws the whole place on ONE WebGL canvas under the icons (`sc`, `scDraw`): painting, other players, shadows, aura / radiance / footsteps, pets, hero, wings (one mesh turned
  about the root), particles, names, joystick. `home()` skips the old DOM hero / pets when `sceneOn()`; without WebGL the old still pictures remain. Textures: `scTex(id)`, `scMade(key)`;
  look layers `scBuild` (rebuilt when `scLookKey` changes). 30 pictures a second at rest, 60 on the way; other screens for 40 s = textures dropped; context loss = home drawn again.
- `src/stroll.js`: one finger = tap / joystick / tap on her = soar / tap on a player = card; two fingers = zoom 1-2.6x (`strollCam`, kept in localStorage `wow-zoom`), a round button brings the
  whole picture back; mouse wheel on a computer. She reaches full speed in ~0.2 s (`Stroll.step` 11).
- Sizes: hero 20% of the screen height (`strollMeasure` B), was 30%.
- PAINTED MOVEMENT, never bent legs (RULE): looks with sheets run (16 frames) and fly (16 frames), mounts with sheets gallop (16 frames) with ANY rider in the saddle
  (`MOVE_LOOKS`, `MOVE_META`, `MOVE_STEEDS`). Sources `art-source/move/<look>-{run,run-mid,fly}.png`, `<mount>-{run,run-mid}.png` (image model, 2880 x 1920, 4 x 2 frames on flat light grey, facing
  right; run-mid = the frames halfway between, painted from the run sheet), `python3 scripts/build-move.py grove | tabby` (needs opencv-python-headless); the rider alone
  `fit-control-mount-rider` by `scripts/build-rider.py`. Done: the starting look `grove` + hair 11, Silver Tabby. Other looks glide standing; other mounts rock. More looks = three
  paid pictures each: ask the user first. Chat preview: `move-*` in STORE.

## Players together on the platform; lag, bow (2026-12-24)
User: "the bow disappears when she flies; everything lags and the whole interface jumps left and right; there must be players too, 3-5, each moving their own hero, not crossing;
if I make two characters, one paid, one free, how can one see the other?"
- Lag / jumps: `effects.js` wrote `--parallax-x/-y` on the root at EVERY finger move on every screen (removed; never write root variables on pointer events). The scene canvas now lies BEHIND
  `.city-hud` (sibling in `#main`), which is one still compositing layer: over a moving canvas iPad Safari gives every icon its own layer. A lost WebGL context rebuilds only the canvas, not the
  page; a changing window size is taken over once it rests (260 ms). The scene lowers its own resolution when pictures stay slower than 25 ms (`sc.qMax`). Settings -> Visual quality "Show picture
  rate" draws "fps · x resolution · size changes / lost contexts" at the bottom of home: ask her for this line when it lags (a real iPad cannot be tested here).
- Bow in the front hand while running / flying (`scHeld`, hand points per frame = 7th entry of `MOVE_META[look].run|fly`, measured on the frames).
- `src/place.js` (`Together`, UI below `TOGETHER_UI`): live players stand, run and fly ON the platform (`scPerson` in live.js), AI adventurers stay in the sky (fewer when people are here). Each device sends its place
  as shares of its own area, cleaned on arrival; two ways: the chat preview's live `room` capability (everybody with the page open) or the game server `POST /api/place` (memory only). Two on one
  spot: the later one steps to a free place (`aside`), everybody a little smaller when it fills up (`crowd`). At most 6 live people. Tap = card with six ready phrases (`words`, no free text) and Block.
- Her OTHER heroes of this account that nobody plays stroll there by themselves (gold name; card "Play as ..."); a hero open on another device is led from that device. One device leads one hero at
  a time. A roster made on another device fills empty places here (`heroDbInit`). Nothing of this is saved.
- ALWAYS republish the chat preview with capabilities sample, db, user, assets, room.

## Speed pass over every screen; EXP Forest lobby; back buttons (2026-12-24)
User: "continue, everything polished". Measured all 114 screens at rest and the fights (software drawing here; a real iPad cannot be tested):
- 35 endless animations of the old world background (sun rays, fog, 18 motes, 14 sparkles; `effects.js`) ran on EVERY screen, hidden behind the rooms: gone, only the still
  garden picture is left. The invisible button light (`button-edge-light` / `button-face-light`) is `paused` (it ticked on every button, 56 in Gear Crafting).
- `paintGameHTML` compares with what it wrote (`__wonderPaint`), never with `innerHTML` (screenFont changes that, so HUDs were rebuilt every frame). Battle HUD writes only
  changes (`hudOff`, `hudCls`, `hudAttr`, `hudText` in world.js). RULE: nothing in a frame loop may write an unchanged class, attribute or text.
- Canvas shadows: RULE: never `shadowBlur` in a frame loop. `softImage` / `softRim` (a picture's light painted once, small) and `bakeDraw` (any drawing with shadows kept as a
  picture) in generated-art.js. Same scene drawn here: dungeon 288 -> 14 ms, Cloud War hall 316 -> 14, Dragon Merge 51 -> 15.
- `gameQStep` (app.js): a fight slower than 24 ms a picture draws a step coarser; if that does not help it goes back and stays.
- Cloud War map: nothing moves by itself any more (no SVG `repeatCount="indefinite"`): one drifting puff made the whole blurred board repaint every frame.
- Damage numbers: with no free row the most faded number gives up its row (numbers lay on each other); Dragon Merge captions stay inside the picture.
EXP Forest lobby rebuilt (`expLobby`, CSS "EXP Forest lobby" `.xf-*`): painting, "+N EXP" of this run, three party places with the multiplier, six ally cards, one Enter button.
Mini Games hub: with 14 games the centred column pushed its title and BACK button above the screen; it starts at the top now, five tiles a row (three on a phone).
Back icon pinned top left in seven more rooms; Advance shows Stats again (Road covered it); the Ranking Rush hint no longer covers Shown / Transform; feed counters are readable.

## Old pages rebuilt, second polish round (2026-12-24)
Quest Journal (`questBoard`, `questClaimAll`) and Journal (`settings`): one narrow light list `.qj-*` / `.jr-*` without the app header; claimable quests first, "Claim all";
the Guild bounty pays every finished round at once; the Journal lost its second Hall list and the long cloud text (test tools stay). `faceWhenReady(sel, screen)` (app.js) swaps
the avatar for the worn look's face once it is cut. EXP Forest ends in the shared `resultShow` (EXP, level bar, Once more). Guardian Hunt: readable name pill, reward numbers
on their own pills, side icon names on pills. Challenge: tool names on light pills, the map covers a tall phone (`--mw`). Wonder Album: the source of a card on a light pill
(no "Obtain:"). Wayfarer Quests fills the screen. Companion "+" sits in the upper corner of the feeds.

## Forge, Titles, Totem Arena rebuilt (2026-12-24)
User: "Forge, Title and Totem Arena".
- Forge (`fgFrame(page, mode, body, orbit, rail, act)`, CSS "Forge, second layout" `.fg2`): the ten worn pieces stand in two columns left and right (no
  side-scrolling strip), the chosen piece with its costs and button between them, one stats card below that lists only what the next step changes.
  Costs are `fgCost` (picture + have / need under it, 155K). Tile captions are one or two words; the full reason stands under the button. Wallet
  shows pearls too. Short / narrow stages hide slot names and the note line.
- Titles (`showTitles`, `.tt2`): one gallery: figure + chosen title + its stats and button on top, chips All / Fame / Events / Friends / Ranks with
  counts, every title as its painted mark in a grid (ready first, then worn / active, then the rest in full colour with how to earn it). Back is top left.
- Totem Arena (`renderIsleArena`, `isleResult`, `.ia2`): the field fills the screen, a light under each totem in its owner's colour, score chips with
  three dots per guild and the clock on top, three picture steps in the lobby, `resultShow` at the end. It pays now: `runTake('isle')` 2 battles a UTC day
  (`islePay` win 600 gold / 40 XP / 60 pearls, loss 200 / 15 / 20; placeholders); it gave nothing before.

## Pop-ups on the phone, second pass (2026-12-24)
User: "всплывающие окна на телефоне". All ~300 pop-ups opened at 390 x 844 and looked at (then the shared ones at 820 x 1180); CSS block "Pop-ups on a phone,
second pass" at the end of `stage.css`.
- Cause of the huge texts: an old `dialog p{font-size:24px}`; paragraphs in dialogs are 17 px (phone 16) now, every dialog uses Arial. New pop-ups need no own paragraph size.
- `popClear` (app.js, from `popInk`): the first lines of a card get room on the right where they would run under the cross; h2 has 34 px on both sides when centred.
- Classed lists (`ol` of rankings, records, rewards) use the whole width; no black focus frame around scrolled lists (inputs: gold).
- Were cut off and fit now: Settings (also on the iPad), Clear Battle Pass (Free / Pass under the chapter), Cloud Shop (3 a row), Devour Gear (whole tiles), Convert (pictures were
  12 px), partner list of Friendship, companion Synthesize and Offers, acquisition buttons of a material (wrap), Star Rites rates / record / collection, gear bonus rows, pet picker.
- One look: blue heads (Shield Skills, Ranking Rush, Notice, Burrow Blitz), the red Elite Sale band, the magenta Blossom Vow head, the navy Pet Merge passes and the brown "Undone" buttons
  ("Not yet" now) are light. Guardian info is always the light card (`inspectBoss` calls `huntPopLight`).
- Missing pictures fixed: "New system!" cards of Isle Expedition, Sky Rally, Twin Mirage, Elder Glyphs, Relics, Titans, Hallowed Weapon, Aegis (`unlockArt`), Wish Ticket in the Boss Roulette
  card. Raid results show every item in a grid; the flying "Obtain" lines stay above the card.
- Same day, iPad (portrait and landscape) pass: counts on small item pictures are one ivory chip in every pop-up (13 px, never two lines; `popFont` leaves corner counts alone), few prize tiles stand in
  the middle, Hero attributes always one column (the second was cut off in landscape), Cloud War Point Rewards rows read goal | chest | progress, the Dew of Wisdom icon fills its tile (`build-bag-icons.py`).

## Home captions on the phone, pop-ups on a lying iPad (2026-12-24)
User: "windows lying down and the captions on the phone". On a phone the home captions were 6-9 px, the wallet and "Gameplay" ran off the edge.
- CSS "Home on a phone" at the end of `stage.css` (`max-width:560px`): dock over the whole bottom line (`--dkh`), chat above it (`--cth`), Garden / Challenge / Mini Games above the dock, next task beside them,
  every caption at least 11 px (`--hcap`; time lines 10), left icons three columns over 47% of the width, Daily ... as picture over caption, bigger power plate, wallet inside the screen. Short phones
  (`max-height:720 / 655px`) get lower rows so "Ball" never hides under Daily. The home drawer is full width there.
- Every size: the drawer button is captioned "More", the drawer's "!" sits on its icon, the Ranking Rush card's text is 11-15 px, "8/9 left" for Limited.
- The rest of the pop-ups at 1180 x 820 (192 windows, all screens now looked at): Weekly Calendar in one row a day, short Pet Merge achievements ("Make Ruby Fox · 0/1"), wide Start in Play together, shorter Rite
  rotation, Killing Log, World Map line, Dust Shop head, race reward tiles.

## Rooms on a phone (2026-12-25)
User: "next, the screens on the phone". All 114 screens looked at 390 x 844 (and probed at 360 x 740); CSS "Rooms on a phone" near the end of `stage.css` (`max-width:560px`).
- Wallets: on a stage up to 560 px `phoneWallets` (app.js, run by `screenFont`) writes 9M / 900K in the top bars; ribbons, chips and "?" share one line inside the screen.
- `scrEven` (every size): the labels of one bar share one size (Daily was 15 px beside Lucky Bags at 11). `SCR_OWN` = labels whose own CSS size is meant; add a selector there before sizing a label in CSS, else `screenFont`
  overrides it with an inline `!important`.
- Guild bar two rows of four; Titans side tools, Treasure Hunt bar, Skyward Sprint rewards, Skyship berths, Star Rites bubbles, Cloud War / Pet Siege heads, Album head and card names, boss names, prism packs, Schedule rows rebuilt.
- Gear tiles (every size): the black chips are ivory; on a phone a tile shows only its tier and enhancement. The bag bar says "Crafting". Schedule lines are a few words each.
- Relics: the name lay on its stars on every device (`.rc-name` clashed with Rainbow Racers' name tag). CSS class names are global too: grep before reusing a short prefix.

## Other players stand on floating islands (2026-12-25)
User: "on the home screen Reina stands on a pedestal and all the others just appear in the clouds; put them on the platform or make pedestals, think of something better". Every AI neighbour now stands
on a small floating island of the place (`place-isles`, 3 x 2 cells of 500 x 364, the rosette at 50% / 43.4%; image model with our five places as reference, `art-source/places/isles.png`,
`scripts/build-isles.py`; `SC_ISLE` in live.js: garden two versions, grove, fortress, bay, spire). `LiveFig.isles`: iPad two near islands at the sides (her wings and name stay free) and two far ones, phone a
zig-zag of three. Whoever has wings or a flying mount takes off in turn, one at a time, flies one slow round and lands (`LiveFig.round`, 9 of every 17 s); the others breathe and stand. The little clouds are gone.
Live players and her own other heroes stay on the big platform. Her name sits closer to her head.
Dock and tools (same day, user photo from the iPad at Lv. 14: captions fell below the bottom bar, buttons packed to the left, the pet discs lay on each other; Chromium did not show the fallen captions): the home
dock is a flex row, its open buttons (5-7) share the whole width, picture and caption are absolutely placed inside each button (never rely on how a browser centres a `<button>`'s content: Safari differs);
Auto / Mount and the three pet discs have rows of their own with a 6 px gap. CSS "Bottom dock, fixed places" at the end of `stage.css`.
Nobody leaves the island (same day, user: "some stand in the centre of the islands, others at the side: one sees at once that it is a bug"): the rounds over the islands (`LiveFig.round`) are gone; everyone
stands exactly on the rosette, only the wings beat. Foot line = the middle between the outermost feet (`nbBox`), all looks and mounts checked. Do not bring back figures hovering beside their island.
More players than islands (same day, user asked): `Together.seat` (place.js): beside her on the platform 3 others (phone 2; her own heroes first, then whoever came first, nobody loses a place), the next
ones each on an island (4, phone 3; live names light blue, AI white), AI adventurers only on islands left over. Beyond that the islands change people every 40 s and a pill "+n more here" opens the list of
everyone in the place (`tgCrowd`, tap = card). Up to 40 players per place (`Together.max`, server `/api/place` slice 40). Dock captions share one line (`--dcap`).
Look at a locked place (same day, user at Lv. 14: "I cannot see all the maps, only Lv. 1 and Lv. 15"): on the World Map a locked place opens a card with its picture and "Look around": home shows it as a visit
(`placePeek`, `placeLook`, `placeBack` in gear-ui.js; never saved; a line with Map / Back stands in the place of the next task) until Back or until she leaves home. Moving in still needs the level.

## Fights and mini games on a phone (2026-12-25)
User: "go on: the fights and the mini games on the phone". Every fight and mini game was played and looked at 390 x 844 and 375 x 640 (scenarios: a script that starts each one), then 820 x 1180 and 1180 x 820.
CSS "Fights and mini games on a phone" near the end of `stage.css`; `(max-height:740px)` = a phone with its browser bars open.
- Canvas games know their CSS width: `canvas.dataset.cw` (gameLoop's fitCanvas). Dungeon / Cloud War HUD cards are drawn `crawlHudK()` times bigger on a narrow screen, health short (14.4M); Castle Defense has a small set of top plates
  (`drawDefenseTopSmall`). RULE: text drawn on a canvas must be sized from `cw`, never only from the logical 720 units.
- Dragon Merge and Crownfall Vale stand on their end on an upright phone, everything ~40% bigger: `NEST` = `NEST_TALL` (520 x 684, same room for eggs, the painted frame with longer pillars: `drawMergeBoardTall`) or
  `NEST_WIDE`, picked in `startMerge` (`nestPick`); Vale 520 x 720 (`VALE_UP`, `valeTurn`: your side below, ruby above, `g.W / g.H`). iPad and landscape keep 720 x 520.
- Rainbow Racers shows a shorter, bigger piece of track upright; Bloom Blocks tray pieces are sized by the biggest of the three; Skyling Rush steps, Bakery step track, Pairs lobby, Guild War map (one screen wide), Pet Siege pedestals rebuilt.
- Every size: Twin Mirage / Ally Help fights put the foe back and high, the team in front (nobody covers anybody); Pet Siege, Cascade pause card, Storm Brawl / Shadow Hunt wallets are light; Pet Siege roster tiles are whole; Jungle Trek's
  Rank / Gap / Gold are dark on their ivory plate; skill names on the hall wheel are light with a dark edge; back icons of halls and Dragon Merge sit in the corner.
- Tall field on an upright iPad too (same day, user: "yes, the tall field on the iPad as well"): `fieldUpright(ratio)` (minigame-engine.js) decides for Dragon Merge and Crownfall Vale: every upright phone, and a wider screen where the tall
  field is drawn at least as big as the wide one (`FIELD_ROOM` 220 px for title and buttons). The `.nest-up` / `.vale-up` CSS is no longer inside the phone media query; from 561 px a flat dock (Dragon Merge: next egg + journey in one line, four
  buttons in the next). Eggs ~15%, buildings ~20% bigger at 820 x 1180. Landscape and nearly square windows keep the wide field.

## Sky Rally fight looked at; halls on a lying iPad (2026-12-25)
User: "check the Sky Rally boss fight". Played with a shifted clock (`Date` replaced before the page loads) at 390 x 844, 375 x 640, 844 x 390, 820 x 1180, 1180 x 820: gathering, fight, fall, return, win, Exchange.
- Every hall (dungeons, Cloud War, Sky Rally) on a wide window shows MORE of the hall, not a bigger piece: at least `CRAWL_MIN_H` 760 logical units high, `crawlView()` gives `LW` (logical width, 720 upright) and `OX` (where the
  720-wide floor starts). Draw backgrounds over `LW`, figures inside the floor translate. The skill layer spans the hall: on a lying iPad Auto lay under the chat bar and could not be tapped. A lying phone: no chat bar, small wheel.
- Hit flashes are spread over the foe's body, at most four, weaker (they added up to a white disc). STUNNED / THORNLASH stand under the foe, not behind the numbers.
- Sky Rally: the panel's buttons are never rebuilt (`put` writes only changed pieces; a rebuilt button lost her tap), "Flies away in", ✓ once the 60 points are there. A fallen hero is pale with "Back in N s" and the fight goes on
  around her. Allies send small lights (menders to the hero), names sized by `crawlHudK()`. Result = short figures. Reward tiles three a row (iPad six). The home hint toast disappears when leaving home.

## Dragon Merge to the very end; fights with other players on a phone (2026-12-25)
User: "I had two 9s, but it threw me out or they do not join by themselves; everything must work to the end, with the win". Found: Collect ended the run at once without asking (also during the ending), a page reload lost the nest, twins
looked touching while a small gap was left, "nest full" gave 2 seconds, and the result's second button opened the Castle Defense lobby.
- Twins join as soon as they LOOK touching (`MERGE_EGG_FIT` x the radii); nest full = red line + 3 s (`MERGE_FULL_S`). Finale 4.2 s (`MERGE_FINALE_S`, `stepMergeFinale`, `drawMergeFinale`): the other eggs burst one after another, the dragon
  egg floats to the middle and grows, "Celestial Dragon!", then the result; nothing can end it as a loss any more (`endMerge`: a finale is always a win).
- The nest is kept: optional save `S.mergeRun` (`mergeKeep` every 6 s at most, on hiding the page and on leaving; `mergeRunOk`); coming back asks Continue / New game. Collect asks first (`mergeCollectAsk`).
- Measured with a careless bot (about half or more of the drops at random): upright nest 37 of 37 wins, lying nest 20 of 34: UPRIGHT IS EASIER (twins roll together, big eggs are not stuck at opposite ends). User asked whether to even it out: open.
- Sky Arena battle has its own arena painting (the room showed through), VS leaves when the first blow falls, softer white flash, rivals' power short on a phone. Storm Brawl / Totem War use the whole height (the empty bottom bar row is gone),
  bigger fighters on a phone; results list the top three and her row. Guild War numbers stay on the screen. Every room title without its own style is the gold ribbon now (was a blue block).

## Two 9s always meet, long runs are kept, shops looked at (2026-12-25)
User: both nests stay as they are (Emilio tries both), but "it must reach the 10th, it must not fall out at the 9th".
- Two 9s that lie apart for `MERGE_CALL_S` 1.6 s rise on a thread of light, glide through the others and join (`mergeCall`, `drawMergeCall`); the nest cannot fill up meanwhile. Before: a lying nest lost 4 of 16 bot runs with two 9s inside; now 43 of 43
  runs in both nests reach the dragon.
- A reload never loses a long run: Castle Defense is kept after every cleared wave (`S.defRun`, `defenseKeep`, `defRunOk`; lobby "Continue · Wave N" / "New run"; hidden in the middle of a wave = that wave again, the clock runs on), Crystal Cascade
  (`S.casRun`, `cascadeKeep2`, `casRunOk`; Continue / New game). Short games (1-2 min) are not kept.
- CSS class prefixes clashed again: Holiday Shop's `.ss-*` painted the Secret Shop's banner white (the raccoon was gone since 2026-12-16) and the terms card's `.tm-*` sat on Twin Mirage's. They are `.hol-*` and `.trm-*` now.
  `python3 scripts/css-clash.py` lists class names used by several files and styled in far apart places: run it after adding a new prefix.
- Every shop was opened and bought from on a phone; fixed wallets, badges and counts that lay on names.

## Where to get it: every grey upgrade button leads on (2026-12-25)
The upgrade rooms were swept with a rich and an empty save (every kind of button tapped). A missing material used to leave a grey button and a
long sentence. Now `whyGet(why, id, cls)` (gear-ui.js) writes the short reason ("No Wing Plumes.") with a gold "Get more" that opens the item card,
and EVERY item card lists "Where to get it" (`itemSources(id)`, `getRow(id)`): up to four places read from their own drop / shop lists (Material
Dungeons, gear halls, `WonderGear.bossItemIds()`, General Store, Star Rites, the shops; doors without a list in `ITEM_FROM`), a tap goes there, a
place not open yet shows its level. Pets: the button itself becomes Get treats / ore / stones / shards. Forge cost tiles open their card. RULE:
a new upgrade room uses `whyGet` and never a sentence like "X (Gameplay, Material) gives it".
Also: Harvest Pairs ends in the shared `resultShow`; Jungle Trek's prizes wrap on a phone; Contest / Mark / SVIP / Wish Market / Friendship stores
bought from and cleaned (discount tags, picture sizes, light tiles); Tier-up shows the real power gain; Pets Gallery no longer says the star
bonus twice.

## Guild, events, and the lying iPad (2026-12-25)
Every guild page, event and upgrade room was opened with a script that taps every kind of button (session scratch `sw.js`), a second one that finds texts cut by their own
box (`clip.js`, 163 screens) and looked at on a phone, an upright and a lying iPad. Fixed: Guild Quests' "Attack in the Guild War" Go led nowhere (`GQ_GO.guildwar`); AI rival
guilds stood at 0.3M power beside 9B (now on `WonderScale`, so the Guild War has real opponents); Guild Shop / Academy say what is missing (Academy: Donate). Ranking Rush hint
is two short lines; Star Rites tiers read "500 more pulls: pick a prize".
A LYING iPad (`min-aspect-ratio:11/9`, `max-height:950px`, `min-width:900px`; CSS "A lying iPad, wide rooms"): the upgrade rooms (`.wg-room`), companions, Pets (Formation,
Gallery, Badge, Evolve), Wonder Album and Upgrade Hall use a stage up to 146dvh wide with the figure on the left and the panel on the right. Before, the pet had vanished from
Formation and the elf / relics were a few pixels high. RULE: look at a new room at 1180 x 760 too; a new upgrade room built as `.wg-room` gets the layout for free.

## Timed events, and a new hero followed to Lv. 30 (2026-12-25)
Everything that opens by the clock was entered with a shifted clock (scratch `flow.js`: steps + `__at(iso)`): Cloud War, Gathering, Forgotten Realm, Oath ceremony + parade, Star Duel
from qualification to the season's end. The guild and ~65 event pages were also swept with an empty wallet. A new hero then followed the home next-task line by itself (scratch `walk.js`).
- `:not(.bw-pop)` rules had been dead since every dialog got `bw-pop` (2026-12-18): Star Duel, Totem War and record lists were grey and unreadable. They are `.bw-pop` now. Never write `:not(.bw-pop)`.
- Cloud War and Sky Rally fights always start on Auto (without it she stood there and was beaten); switching Auto off there does not change the dungeon setting.
- Guardian Hunt never opens on a Try-out already beaten today and moves on when a harder guardian has opened (`lobbyFresh`).
- THE GEAR GAP: "Equip best" lived only on the unreachable v301 page, so a new hero wore starting gear with 80 better pieces in the bag. The Bag has "Equip best n" on the figure (`gearBetter`, cached),
  a red dot on the dock, and the next-task line leads there first (`gearStep` in nexttask.js): put on better gear, feed spare gear (bag nearly full), enhance (lowest piece under .6 x level and ten
  steps affordable), then the day's tasks. Two taps took a Lv. 20 hero from 602K to 948K power.
- Leaving the Sky Arena in the middle of a battle left Challenge dead until a reload (`ladderBusy`); `ladderRoom` clears it. Every other timed scene was left half-way too (scratch `leave.js`): fine.
- THE LINE THAT VANISHED: `NextTask.usable` only understood `go(..)`; after the easy tasks it chose "Search the Titan tomb" (Lv. 650), and `homeHideLocked` then removed the whole next-task line, every day, for
  every hero below 650. It now asks `unlockOfCall` (unlocks.js) about any opener, home never hides `.nt-line`, and test.mjs walks the day at ten levels.
- Daily Must-Do: a chest that is ready says "Open"; rows of locked systems stand last. No pack offers before Lv. 10. Toasts on home stand high, not over the next-task line.

## New hero from Lv. 30 to Lv. 100 (2026-12-25)
Same walker (`walk2.js`: waits for scenes, moves the clock to the next day when nothing is left). Found and fixed:
- Dead ends of the next-task line: Twin Mirage (Lv. 200) was offered every day (`mirageOpen` was unknown to `UNLOCK_CALLS`), and "Raid Resource Realms" always landed in Gold Vault whose free entries were
  spent. RULE: a new opener function of a Level-road screen goes into `UNLOCK_CALLS` (test.mjs scans the sources and fails otherwise). `realmsToday()` picks a realm with free entries; the "entries are used"
  card offers one too.
- The Upgrade Hall never showed Pet Feeding, Pet Gear, Companions, Gems, Gear Crafting, Evolution, Deify, Tier-up and the Academy as ready (their `due` was `() => false`), so a Lv. 100 hero still had a Lv. 1 pet.
  All have a real check now. The next-task line also says "Feed your pet" (lead pet under .2 x level) and "N upgrades are ready" (4 or more, at most every 20 minutes). Fast Feed raises up to ten levels a tap.
- Ranking Rush opens at Lv. 40, but its themes on four days need Lv. 100-800 rooms: until such a room opens, that day is an Elf / Pet Feeding / Footprint / Satchel race (`early`, `instead`; the day keeps its theme in
  `S.rrush.th`). `RankRush.theme(now, s)`; Schedule and calendar show the same.
- The next-task line only names what can be done NOW (`NextTask.doable`: attempts left, a stage within her power, an open war, free realm entries); its looks at other systems work on copies of the save.
  Gear halls: "Not yet" offers the highest lower tier that is ready.
- Must-Do, Timed, Missed and Wayfarer lists: rows of locked systems last and without a red dot (`MustDo.shut`); better gear is suggested only from +2% power.

## Marks: whatever can be taken or upgraded is marked (2026-12-25)
User: "the game runs on auto, nobody remembers what was received and which materials are there; if something can be upgraded or taken, always mark it; the mark can be
our own, more interesting". `src/marks.js` (`Marks`, UI below `MARKS_UI`, CSS "Marks" at the end of `stage.css`).
ONE sign for everything (user, same day: "one sign of attention: came in, nothing marked, fine; marked = something can be done, even with two materials"; no exclamation mark, that is the
reference's): a still winged ruby from our logo with a white sparkle (`--mk`, inline SVG). All old dots of the rooms (`.wg-dot`, `.cu-dot`, `.city-notice` ...) are drawn as it. A white feather on
a red disc was tried: small it reads as "no entry". `mk-get` / `mk-up` only say the kind in the code.
- Exact, no thresholds: better gear by any amount, one spare piece to devour, one essence. `Marks.itemUp(id)` asks the item's system (`byFlag`, counts) with and without the item, so a material is marked only when IT helps now.
- `marksPass` runs after every redraw (the #main observer, `popInk` for pop-ups) and reads each button's onclick: `Marks.rules` [kind, what the onclick contains, due()] marks the whole way: dock -> tab -> tile;
  `actUp` / `actGet` = the action buttons themselves (rooms disable them when nothing can be done, so an enabled one is ready). New system: add a rule; a new always-enabled action button must NOT go into `actUp`, give it a rule.
- Rules look at a COPY of the save (`look()`): state() functions fill in fields, and that must not happen by looking. On home the answers are kept until `save()` or 30 s. Never pulses. Locked systems are not marked.
- Must-Do's Go buttons and chests not reached yet carry no mark. Drawer: Synthesize and Titles had the marks of Summon and Treasure Hunt.
- Checked by pressing every marked button until the mark was gone (Lv. 104 and Lv. 882 saves).
Same day: the four right home icons stand two by two when a lying iPad has no room (`rx-two`; Moonpool lay under Daily).

## How many now, and Save for Rush (2026-12-25)
User photo of the reference's Elf page (a number with an arrow on every charm, a tick "Ranking Prompt Only"). Our way: the green "+" of a feed tile shows how many can be used right now ("+5",
`quickLeft` / `quickPlus` in app.js: the smaller of bag and limit). Under a room's level essence that has a Ranking Rush day (`RankRush.daysTo`) stands a switch "Save for Rush · Thu"
(`rushKeepRow` in rankrush.js): while on, the attention marks for that essence stay quiet until its day (`rushHave(s, id)` = 0 while held; used by the rooms' `due`, CompUp and Marks); nothing is
locked, the button still works. On the day itself a line says "Rush day: use it!". Off by default. Optional save `S.rkeep {itemId: 1}` (`RankRush.keepValid`). The Ranking Rush hint no longer covers
the companion's name.

## One sign = look here, green number = how many upgrades (2026-12-25)
User (about her photo): "a message, something to take, attention: all one sign; the upgrade itself is green with how many you have; but do not copy". So: the winged ruby stands for everything that calls,
messages included (`.soc-dot` numbers in chat / friends / mail are the sign now), and the LAST button of the way shows a green pill instead (`.gn`, `markGreen` in marks.js): "+3" = the materials are enough for
three upgrades, a bare "+" = something can go in but not a whole level yet, or no count exists. The number comes from `Marks.count(onclick)`: `Marks.steps[fn]` = [level now, one step] played on a throwaway
copy (max 99), so it is what pressing really gives (checked button by button). "Equip best" and the Upgrade Hall's Ready count are green too. A new upgrade button: add it to `actUp` and `steps`.

## Attempts of the day are marked (2026-12-25)
User photo of the reference's Gameplay page (every tab with attempts left carries the sign). `Marks.today(k)` (material / challenge / team / arena / contest / hunt / realms / cloud / arcade) = something that still pays
today; marked: home Gameplay, Hunting, Cloud War (window open and a rewarded defender left), Isle Expedition, Mini Games (the event game's two runs), every Gameplay tab, each Material dungeon, each hall card.
No "!" is drawn anywhere any more (Material strip, Dragon Resonance, the hunt hall's red number badges are the sign too). Gameplay -> Challenge held one lone Mini Games button: it has two cards now, Chapter map and
Mini Games (`challengeCards`). Gameplay pages were wider than a phone (cut at the right).

## Outside and inside agree (2026-12-25)
User photo of the reference's More drawer full of marks. Every home icon, dock button and drawer item was opened by a script and compared: a mark outside means a marked thing inside, and the other way round
(scratch `inout.js`). Added: drawer Gallery (stars, evolution), Assist (an empty place), Synthesize (gems, pet copies, companion gear, runes), empty garden beds, Blossom Vow without a partner, Summon / Star Rites /
Treasure Hunt / Gear Hunt / Isle / Boss Roulette buttons themselves. Holiday Shop and Limited no longer call: an advert is not something to do. A plain "Go" button never carries the sign. All the small red dots
under other names (`.ch-tool em`, `.ww-nav em`, `.vw-nav em`, `.bw-spin.due` ...) are the same sign (last block of "Marks" in stage.css). A new dot: use `<i class="mk">`, never a class of its own.

## One plain sign: a small red dot (2026-12-25)
User: the winged ruby was too complex and too big, it covered the icons ("like cockroaches all over the field"); ten simple signs were shown as pictures; a red line under the names was refused ("underlining is a health bar"),
chosen was number 5, dots, ONE colour for everything. RULE: a new sign or look for the whole game is shown as a picture first and goes in only after her choice.
Red dot = something is still to be done here: look at, take, upgrade, a message, attempts of the day left. It stays until ALL of it is done (1 of 4 runs used = still there), then it is gone, on the thing, its tab and the home icon.
`.mk` (13 px, 11 on a phone; stage.css "Marks"), placed by `markSpot` / `markPlace` (marks.js): upper right corner of the button's picture, else the button's corner, never on its words. The rooms' old dots stay in the markup (`MARK_OLD`)
and are never drawn. Green is only the gain of a stat: no green pills or pluses; a feed tile shows how many she has (tap the number = use all). Notes above about the ruby and the green numbers are outdated.
The last button carries it too (same day, user: "wherever something is to be done, taken, changed, upgraded or synthesized, even a little; nothing to do = clean"): the way was marked but often broke off at the end. Now
Proceed Now, Dungeon Raid, Enter (EXP Forest, Totem War, Brawl), Hunt, Challenge (Arena), Match, Help, Team Challenge, Holding / Level gifts, guild sign-in, its chests, Red Envelope, Guild Beast strikes, strongholds she can attack, Gift All,
Cloud Hunt and the Sweep line of the upgrade rooms (room tabs, Skin dock and Upgrade Hall follow: `Marks.sweep`) have it. Home Guild = `Marks.guild()` (everything inside), chat bubble = flowers too, profile plate = Character.
Check: a script presses every UNMARKED button on a throwaway save; a gain of power, wallet or bag without a cost = a missing dot. Things that cost prisms or pearls are never marked.

## The mark is a small flame with a white heart (2026-12-26)
The red dots looked like "a child's rash" to the user. Shown as pictures and refused: "!" (white rim, gold rim, no rim), a plus, white wings on a red disc (reads as the letter V), a big flame
(covers the icons). Chosen: a SMALL red flame with a white heart, no rim, "from afar like a dot with something inside; never bulky", everywhere the dots were (the rules of marks.js are unchanged; notes above that say "dot" mean it).
18 px, 14 on a phone (`.mk` in stage.css, `MARK_D`), sitting outside the picture's upper right corner. Picture `art-source/ui/mark-flame.png`, written into stage.css as `--mk` by `scripts/build-mark.py`.
`markSpot` measures the words of a button: the mark never covers a letter. Never make it bigger, never let it move or glow.

## Marks completed, real fight lengths, small leftovers (2026-12-26)
User: "for now I like it; check everywhere and put it wherever attention is needed; I will see while playing whether it is handy". Every pop-up and ~160 screens were pressed by a script (`pop.js`: opens each window,
presses every unmarked button, a gain without a cost = a missing flame). Added: friends' gardens (home Garden -> tab -> Friends' gardens -> Water), Realms Sweep, the best gem in a socket's window, Star Rites pulls whose tickets are already in
hand (`Marks.tickets`). Fixed: in sideways-scrolling strips the flames of hidden tabs piled up at the screen's edge (`markPlace` clamps only a button that is itself on the stage).
Real Auto fights measured without help (`updateBattle` driven on a virtual clock, heroes of the sim bot and of the next-task walker, Lv. 25-882): strong heroes ~67 s a dungeon (20 s a hall, as she wanted), but a casual Lv. 104 hero needed
3 minutes and 86 s in the last hall, and a casual Lv. 58 hero lost two of three EXP Forest runs. Now a guardian tires (`foeTire`, world.js): after `FOE_TIRE_AT` 25 s in a hall it takes +10% more damage every second (its blows stay the same,
so a hero too weak to survive still loses): every hall stays under a minute; EXP Forest foes stand at `EXP_FOE_F` .5 of her level (was .8): never lost in the test. Placeholders.
Leftovers: Star Rites tags on one line, Limited Editions text under its picture on a phone, pack counts as 128K, Learn / Prophecy apart, "Stars 0/6".

## Challenge, Sky Arena and Guild War measured (2026-12-26)
The sim bots (light, half, full) played the three modes day by day for 90-150 days, and the real saves were looked at. A casual player got stuck in two of them:
- Sky Arena: points never fall, so after about a month all three rivals were too strong and she lost every fight for good (light bot 3% wins, later 0). Now one of the three can always be beaten (`Ladder.easyRival`): when none is
  at most `easyAt` .85 of her power, the third one is looked for further down (`easyPow` .8; a hero below even the weakest place meets that rival at .8 of her power). Few points for it (1 at least, was 5). The choice is kept in optional
  `S.arena.ez`. `Ladder.best` picks first the highest rival with a 60% chance. The weakest 300 places hardly play (`tail`, `tailLow`). Light bot after: 91-98% wins, place about the same.
- Challenge: after two weeks the next stage is out of reach most days, so "clear 3 stages" (Assignment, Daily Must-Do) could not be finished. While the next stage is too strong the button reads "Replay 28-7": the last stage again, counted
  for the day, up to `replayMax` 3 clears a day, 20% of its gold. `Challenge.ready` drives the flame, the next-task line and `chExplore()`.
- Guild War: fine (85-100% wins, never stuck). No flame, no next task when her guild holds every stronghold (`GuildWar.targets`). Noted, not changed: with five attacks a day she is nearly always No.1 in the merit ranking.
Also: in a Challenge fight the boss stands back and high (on a phone the hero covered it); arena tags on one line on a phone. Placeholders.

## Resource Realms, Pet Siege and Sky Contest measured (2026-12-26)
Bots of four kinds (a visitor every other day, light, half, full) played the three modes for 100 days; Star Duel seasons were also played by five saved heroes. Totem War (place 5 of 15 on average) and Storm Brawl (5-6 of 12)
are fine, the gear halls always have a boss she can beat. Changed:
- Star Duel was a dead end: health was carried from match to match and one defeat ended the day, so about 5 of the 15 matches were ever fought and NOBODY ever reached the group stage. Now every qualification match starts at full
  health, the field scores lower and stands closer to her (`duelRules.pts*`, `pow*`), and in the Peak Game `peakRest` 60% of the lost health comes back between rounds. Measured: 75-97% of the seasons reach the group, 0-33% the Peak Game
  (45-83% with all five Inspirations), champion now and then only with Inspirations.
- Resource Realms: a new hero was sent to and saw flames on realms whose first boss was far too strong. `Realms.can` (cleared floor or a boss within her power) drives flames, `realmsToday` and the next-task line; opening a realm shows the
  last cleared floor while the next one is too strong.
- Pet Siege had no flame at all: home icon -> ONE city -> ONE defender (the weakest standing) while a daily quest is open (`Marks.siege`). Map tags stand over the city names, health in the hall is readable.
User's decision the same day ("add floors and make the Pet Siege rivals stronger"): the resource realms have THIRTY floors (ten were done in 6-19 days): 11-30 climb `lateStep` 45 hero levels each (`Realms.floorLv`, last ones Lv. 1000-1140) and pay half a step
more each (`rlPay`, floor 30 = about twice floor 10); a daily player stands on floor ~17 after two weeks, ~24 after two months. `Realms.fresh` = a boss of that floor she has not beaten yet and can beat: only then the next floor is offered, else the best one.
Pet Siege: AI scores up to 2,680 (`aiTop`, `aiExp`), the other factions 3,000-5,800 (`facLow`, `facTop`): two attacks a day end around place 10, every pet every day around 1-4. Defenders themselves are unchanged. Placeholders.

## Refusals say why and until when; Equipment and Give everything in the Friendship Warehouse (2026-12-26)
User about the reference ("The X-server marriage warehouse has not been opened yet. Please stay tuned"): "what does stay tuned mean, how many days, hours? It misleads the player." RULE: every refusal names the reason and, if waiting helps,
the exact day or time left; never "stay tuned", "not available yet", "coming soon". And: "not piece by piece where there are 300 of them, all at once".
- Friendship Warehouse tab Equipment (`w.eq`, `Pact.whStoreEq / whTakeEq`, spare pieces only, enhancement and gems stay, `WonderGear.pieceOk` checks them). Full warehouse / full bags name their limit and what to do.
- Give everything (`Pact.giftPack / giftTake`, UI `pcGive*`, Friendship -> Exchange): one parcel to another of her OWN heroes, no friendship and no waiting: every bag and Warehouse stack, forge materials, spare equipment, companion gear, card
  copies, spare Star Rites copies, optionally the worn gear. Stays: gold, pearls, prisms, pets, outfits, levels, bound items. It waits in the roster (`r.gift[slot]`) until collected; until then "Take it back". What does not fit stays in the
  parcel. The parcel is written and read back BEFORE the giver's save changes. The receiver needs Friendship open (Lv. 200).
- Test heroes (`S.test`) stay apart for `Pact.testDays` 30 days from the mark, then the exchange opens by itself (`testShut`, on the test server never); the partner list and Exchange say so with the date (`pcShutLine`), before the hero was
  just missing from the list. A warehouse her other hero cannot open yet says so (`pcWhOtherLine`). Before real players: decide whether moving everything between own heroes needs a limit.

## Pets and companions measured (2026-12-26)
Bots of four kinds, 85 days. Companions level up every day for everybody who plays (a rare visitor on every visit). Found and fixed:
- Full bags swallowed better gear unseen: the companion gear bag (120) is full after a week for a player who never smelts, and from then on every drop was smelted; equipment (80) turned drops into one crystal. Now the weakest spare goes instead
  (`CompUp.addPiece`: a spare no better than the worn piece and without enhancement; `makeRoom` in gear-data.js: the weakest food piece goes to the Maw). A drop weaker than everything there still becomes dust / a crystal.
- Pets of a casual player stood at their level cap for weeks (one Rebirth Stone in about four days, 30 for a pet), a visitor's pets had no treats, while talent seals piled up in every profile. The Talent Shop (`PetEvo.wares`) sells Rebirth
  Stones (200 seals, 7 a week) and Pet Treats x5 (60 seals, 10 a week), "Buy n" takes all at once; item cards name the Talent Shop. Days without growth of the three lead pets: casual 15 -> 1, visitor grows on every visit; pet Lv. on day 85: casual
  56 -> 80, visitor 15 -> 31. The free Back Accessory look reaches its last tier around day 55; the reason line then says to raise another look.
The sim bot now smelts companion spares, raises Back Accessory tiers and buys in the Talent Shop. Placeholders.

## No subscriptions (user, 2026-12-26)
"I never take auto-renewals or paid subscriptions in games: either a one-time purchase or nothing; though some people like them." Every paid offer in the game is a one-time purchase; never add auto-renewing ones without her asking.

## What a player earned stays worth something (user, 2026-12-26)
About moving things from a hero she stops playing: "you invest the dailies, the sweeps, that is money too; it is all your own work. He decided to leave and give everything: is that bad? Instead of just quitting and forgetting it. It is somebody's work."
So: Give everything between own heroes stays free and without waiting. For real players later: a leaving player may give things away; protect against abuse with clear limits shown BEFORE the tap (for example a new shared warehouse opens after some days), never with
a silent block or a surprise cooldown. Not built, decide together with her when the server opens to people.

## Before a step that cannot be undone the game says what comes next (2026-12-26)
User after two weeks lost to an unwritten marriage cooldown of the reference: "they did not write one word before it; you get it as a surprise". RULE: every step that ends, burns or fixes something says BEFORE the tap what is lost (with the power it costs), what stays and
whether there is any waiting. Use `sureAsk(title, [['lose' | 'keep' | 'know', text]], yes, fn, {no, back})` (app.js, CSS `.sure-*`); `powerWithout({part})` = the power gone without a part of the save. Cheap everyday taps get no question.
- Asked now: leave / disband a guild, end a friendship (the price stands on the card, not behind "?"), Blossom Vow partner, test mark (30 days without exchange; was a surprise), another EXP potion strength while one runs, eating a dish that still works, crafting under
  100%, smelting a Red or enhanced companion piece, glyphs up to Orange, rerolling Epic / Legend enchant lines, forgetting a pet talent, New game / New run over a kept one.
- Said in place: Star Rites pull count starts at 0 again in every rite (Rewards, rules, prize card); Sky Pass and Grove Gifts end date; Blessing Pass "works until ..., you can still get n of m days"; Limited Editions shards become prisms; pet talents with full cells; "The class stays for good".

## Together, not against (2026-12-26): direction of the game, stage 1
User: long-term players are not kept by competition, rankings, CP and gacha alone; keep the concept, the automation, the clear interface and the 2D art, add more social and creative content, step by step. Plan in
Russian: `wings-of-wonder/docs/PLAN-WORLD.md` (stage 2 = a yard of five houses, 3 = the guild as a place, 4 = professions / creatures / museum, 5 = the live server; pictures and paid hosting only after her yes).
RULES for everything new: more people never lower anybody's reward (a joint fight gets easier, never poorer); alone she can reach everything that matters for growth, together it is quicker; helping somebody weaker pays the stronger one; a missed
day takes nothing away; a result every day without luck; costs and consequences before the tap. Rewards by place only for things that are a contest by nature.
Built (placeholders):
- Cloud War: a defender others have beaten this window can still be joined once (`cloudEcho`, `cloudNextPick`; "Join" on the city map, `CLOUD_ECHO` half its health, own full reward inside the daily limits, no territory points; `S.cloud.ec`).
  `cloudDefeat` is the one place a won fight is written down and paid. Carnage Rankings are gone: tool "Together" (`cloudRankShow`, `cloudTeam`): the faction fills one goal a day, the same gifts for everybody with 150 Carnage (`S.cloud.tg`).
- Guild Beast: one reward for everyone who struck (the former No.1 prize). Guild War: merit goals (`meritGoals`) instead of places. Forgotten Realm: `realmPrize` (one challenge at least the No.4-5 prize, both on one life No.2-3).
- Ally Help: the last two requests bring a newcomer (easy guardian, from Lv. 40), paid on top of the five, +1 badge (`isNew`, `payK`).
Still by place (contests): Sky Arena, Star Duel, Ranking Rush, Blossom Vow, Pet Siege, mini game event.

## Doing things together (2026-12-26): the simple and medium half of her list
User's list in four difficulty groups ("start with Clouds, guilds, unions, the pool; no global rebuild without agreement"); what exists / is missing per item: `wings-of-wonder/docs/PLAN-WORLD.md`. No new pictures were needed. Placeholders.
- Sky Quiz (`src/quiz.js`, `Quiz`, screen `quiz`, CSS `.qz-*`): five questions a UTC day, no clock, a wrong answer shows the right one and costs nothing; the bank (120+) is walked in shuffled passes, so nothing repeats before all were asked.
  New questions: append to `Quiz.bank` ([question, right, wrong, wrong], short, true, child-friendly; a changed length only reshuffles). Gifts for lifetime right answers (`miles`). Tile in Mini Games, Guide, Schedule. `S.quiz`.
- Gathering: one shared gauge "Together" (`Gathering.warm`, `warmth`, per head: stay, cheers, right answers, AI guests included): three steps raise everybody's EXP 10 / 20 / 30% and open three gifts (`gift`, also after closing). A quiz question
  every 2 minutes (`quizAt`, `quizAnswer`). The question block is repainted only when it changes (`ggPaintMid`), else taps are lost. `S.gather.q / qa / wg`.
- Friendship: tab Together (`Pact.duo*`): three tasks a day, what both do counts (AI friend up to half; her own other hero really has to play, read from the parked save), each can be done alone. "Side by side" (`Pact.side`, `sideMul` in world.js):
  gold and EXP +5 / 8 / 11 / 15% in guardian dungeons and the EXP Forest by friendship stage. `S.pact.du`.
- Guild (`src/guildlife.js`, `GuildLife`, `.glf-*`): Guild Feast (three dishes a day from the Sky Garden + AI dishes; 3 / 6 / 9 dishes = Beast damage +10 / 20 / 30% for the whole guild; everybody may eat once a day), Guild Deeds (six shared
  counters, four steps each, goals per head, every step pays guild coins + fund + a chest). `S.gfeast`, `S.gdeeds`. Buttons on Guild Info (`glfButtons`).
- Guild Beast rises again: Calm, Fierce, Ancient (`guildBeastLevels`, share of the first health the whole guild must have dealt); every level reached pays everyone who struck (`g.bst` = extra levels paid today).
- Hunter's Pick (`HunterPick`): every 20 guardians (sweeps too) she chooses one rare thing; never expires. `S.hpick`.
Not built yet from the list: professions beside the cook.

## Mentor and pupil, swapping fish, holiday fairs (2026-12-26)
The last three medium items of the user's list. No new pictures. Placeholders.
- `src/mentor.js` (`Mentor`, CSS `.mtr-*`): third tab of Ally Help (`allyTab='mentor'`, "My mentor" below hero Lv. 100, "My pupil" from 100). Once a UTC day the partner wants to do one thing (`asks`, counted by trailTick; only things that can
  still be done at any hour, so no quiz), then she picks the lesson Courage / Kindness / Wisdom and is paid. A pupil (eight AI newcomers, arena-fig faces, three to choose from a week) graduates after 12 lessons as Ranger / Healer / Scholar by the
  lessons given; the last six graduates send a parcel every Monday (up to four weeks wait). Leaving a pupil asks first (`sureAsk`). `S.mentor`.
- Swapping fish was built here and REMOVED on 2026-12-27 (user: "100 fish are not that many, they collect them quickly; swapping fish is not needed at all"): it only ended the collection sooner. `S.fswap` is dropped on load.
- `src/holiday.js` (`Holiday`, `.fair-*`): every holiday of the Holiday Shop calendar has a fair: the season screen has two tabs, The fair | Shop. The holiday picture stands at dusk; three tasks a day (seven per holiday, own names) give a light each,
  she picks a colour and taps the place, all three = a friend hangs one too; the picture grows bright. Presents at 3 / 7 / 12 / 18 / 24 lights (frame and bubble of the holiday's SR / SSR theme, items, prisms). Lights wait; after the holiday reached presents are
  given by themselves (`fairRoll`) and the picture goes into the festival album. Holidays without shop items have a fair too (place paintings). A new holiday: `Season.events` + `Holiday.kinds` (theme, shape, colours, seven task names). `S.hol`.

## The Yard: five houses around a pond (2026-12-26)
Stage 2 of the plan. The user chose painting 3 of four ("the pond in the middle, very beautiful, original, more homely"; the big tree "not quite the style of our game"). `src/yard.js` (`Yard`, UI below `YARD_UI`,
CSS `.yd-*`), screen `yard`, drawer "The Yard", Level road Lv. 20, Guide, Schedule. NO power at all. Placeholders.
- Her house is the white one; the other four belong to her own other heroes first, then friends and other AI adventurers (`ydFolk`; "Invite someone else" / swap houses). Hearts belong to the HOUSE. Once a day a present at every door
  (garden goods, and one of her growing beds is watered), two different houses a day ask for a small thing; heart steps 4 / 12 / 25 / 45, the first is that house's own piece of furniture.
- Six things are built together, one project at a time, from Sky Garden goods: the neighbours carry 4 a day (up to a week at once, at most half of each kind); the painting shows the project growing from the ground. Evening basket once a
  day, bigger with every finished thing.
- My home: 23 pieces of furniture (made from goods + gold, up to 3 of each), dragged with a finger (`ydUnder` = the piece really under the finger, not an empty corner of a taller one); three placed = a neighbour visits daily. Two places on the pier.
- Art (image model, five pictures): `art-source/yard/` -> `yard-bg`, `yard-room`, `yard-b-*`, `yard-f-*`, `drawer-yard` by `scripts/build-yard-art.py`; chat preview: STORE. Unused candidates yard-v1 / v2 / v4 stay in the sources.
- The neighbours LIVE there (same day, user: "will they just stand? or go into the house and disappear there?"): they stroll, stand a while, walk to their door, are gone, come out again (`ydLife`, one CSS move per step of a way, nothing per
  frame; `ydWay` goes round the pond); whoever has asked for something stays outside. They glide with a small step, no walk sheets yet (paid pictures: ask first). A tap on a person or a house opens the door card.

## The Walk and dyes (2026-12-26)
User, from a game she liked (only the thought): walk about and gather, limited like mana; an alchemist makes paint from it, a gown is painted for a day; friends swap paint for food; more fashion than power. No new pictures.
- `src/forage.js` (`Forage`, screen `walk`, `.wk-*`): the five World Map places as clearings of seven finds; basket 20 finds a UTC day, up to 40 wait; a neighbour comes along (+1 find per finished clearing). `src/dye.js` (`Dyes`, screen `dyes`,
  `.dy-*`): 12 colours by Alchemy level, 1 jar = a day, 6 jars of one colour = for good, washing out is free. Lantern House: a jar for garden food once a day (`Yard.swap`). Buttons under the Yard; "Dye" on every owned gown in Fashion.
- A dyed gown is the id "<gown>_<dye>" for the compositor only (`dyeOn`, `dyedLook()`); the save keeps the plain id in `reinaLayers` and the colour in `S.dyes.on`. RULE: pictures of HER use `dyedLook()`, rules and comparisons `registeredLook()`.
  `Dyes.paint` colours pixels (~0.1 s a picture): the cloth turns, gold, skin, silver stay. A new gown needs its line in `DYE_TONES` (`scripts/dye_tones.py`; test.mjs fails without). Works standing, running sheet, riding, shooting, and for others who see her.
- The five painted classes cannot be dyed yet: skin and clothes are one picture (masks needed). Saves `S.walk`, `S.dyes`. Placeholders.

## Furniture shop, rooms, the neighbours at home (2026-12-26)
User: "in other games one adds furniture to the house; looking into the neighbours' homes is interesting too: how they live, which flowers, beds and tables they buy. Draw many pictures, all of it for sale."
- `Yard.sets` (yard.js): six sets of twelve pieces, each for ONE currency: Seaside, Forest, Flowers gold; Lantern Evening Moon Pearls; Starry Sky, Rose Salon prisms. Ids = set + letter a-l, they are ordinary `Yard.furn` entries (drag, turn, pier).
  A whole set (what is missing of it) costs 20% less; three copies at most. `Yard.rooms`: seven looks of the room (walls, window, floor), bought once, changed freely; optional save `rs`, `rm`. NO power at all.
- Doors to the shop: My home -> Shop, a neighbour's home, General Store -> All Shops. "Make" keeps the 23 pieces made from garden goods.
- A neighbour's door card -> Come in: `Yard.lives(who, house, now)` furnishes an AI home (set and plan by house, flowers and one NEW piece every week, the same all week); a tap on any piece opens its buy card. Her own other hero's home is that
  hero's real room from the parked save. Kind words once a day to the one home she likes best (+1 heart; the flame sits on one house, another every day).
- Art (image model, 12 pictures): `art-source/yard/{room-*,set-*}.png` -> `yard-room-<id>`, `yard-f-<set><a-l>` by `build-yard-art.py [sheets]` (the model's white haze is cut per sheet: `clean`). A new set: one 4 x 3 sheet + a row in `sets`. Placeholders.

## She sits, sleeps and plays the piano at home (2026-12-26)
User: "sit on the sofa, lie in bed, play the piano" (three paid pictures, agreed). At home a tap on a seat, a bed or the piano: she walks there and takes the place (`ydSeatGo`, `ydRest` = the placed piece itself, never saved); a tap on the floor,
"Get up" or leaving = she stands. Her picture stands INSIDE the piece (`ydRestArt`), so it moves, turns and grows with it. A drag needs 7 px, below that it is a tap.
- `Yard.seats` {piece: [pose sit | lie | play, x, y of her lower middle in % of the piece, scale]}: a new sofa / bed = one row. While she rests the guest steps aside (`ydFree`, `ydAside`).
- The piano plays our own small waltz (`YD_TUNE`, `WowAudio.piano`, volume of the sound effects; the music waits).
- Art: `art-source/yard/rest-{sit,lie,play}.png` -> `yard-r-*` (`build-yard-art.py rest`): Reina in a green home dress, whatever she wears outside. The five painted classes have their own (`rest-<art>.png`, one sheet of three poses each, home clothes in their colours; `yard-r-<art>-<pose>`, `Yard.restAsp`).
- `build-yard-art.py`: `nook` = pieces whose white haze between leaves and wickerwork is cut out too (Seaside partly, Forest all).
- A pet lives there too (same day, user: "yes, the pet at home"; no new pictures): tab Pet = which of her pets (optional `S.yard.pt`, else her lead pet). It strolls, plays at the Toy chest, naps in the Pet basket (`ydNest`; the front rim of the basket is
  drawn once more over it, `.yd-rim`), sits down beside her when she rests; a tap = hop and heart; a tap on the basket sends it to nap or calls it out. No power, no duty, nothing to miss. The guest keeps clear of both (`ydClear`).

## Pictures are part of the work (user, 2026-12-26)
"You need not write 'through your OpenAI account' every time. Pictures are needed, how else; if we make a game they are part of the process, not only adding systems." So: paint what a feature needs without asking and without mentioning
the cost each time (this replaces the older "paid pictures: ask first" notes). Still: no waste (one sheet for many things, no needless variants), and a new sign or look for the WHOLE game is shown to her as a picture first. Paid hosting and services still need her yes.

## Holiday furniture, and the guest goes home (2026-12-26)
- Three holiday sets of twelve for Moon Pearls (`Yard.sets` with `hol` = an event of `Season.events`): Christmas (`xmas`), Lantern Year (`lunar`), Sweethearts (`heart`, valentine). For sale only while that holiday runs (`Yard.onSale`), first in the shop then
  (`shopSets`); afterwards only what she owns stays (hers for good) and the refusal names the exact day it returns. AI neighbours show holiday pieces in that time. Entry also on the Holiday Fair (`ssFurniture`). The next holidays: one 4 x 3 sheet + one row each.
- Sheets are painted at 2880 x 1920 now (pieces ~600 px, no haze); the first eight sheets were repainted at that size the same day (`furn1-hd`, `furn2-hd`, `set-<id>-hd`; same shapes, so the numbers of `Yard.seats` and the basket rim still fit; `soft` .12 calms their colours). The `nook` haze cut is no longer needed.
- The guest at home (user: "why is Pip always there when Reina is at home alone?"): one neighbour a day comes in at the door, is greeted (`ydGreet`), gives the present and leaves (`ydGuestLeave`); not greeted within 80 s = goes, and looks in again next time.
- Fixed: `unlockOfCall(on)` without its second argument threw, so the General Store's All Shops tab was broken for one day; it works the locked list out by itself now.
- Every holiday has its set now (same day, user: "then for all holidays: Halloween, Easter, New Year with Grandfather Frost"): New Year `frost` (runs with Christmas), `ice` icefest, `mask` carnival, `luck` clover, `egg` easter, `petal` sakura, `sunny` summer, `maple` harvest, `hallow` halloween.
- "Where do I get these materials?" (user): every material on a furniture card and on the yard's project can be tapped: `ydSource(g)` lists its sources from the garden's own data (`ydWhence`: bed, farm, workshop, a neighbour's door) with Go. The words shown: Make, never "craft".
- Material cards open from the garden's recipes and orders too (`gdNeed` chips): "You have 9, enough for this (3)" or "You have 0, you need 2", then the sources; Go is only an offer (user: "not necessarily at once; maybe they have it in the bag").

## The best quality at once (user, 2026-12-26)
"Do everything in good quality at once, high resolution, so that all is crisp and bright. It must not be redone. Make everything beautiful at once." RULE: every new picture is painted at the biggest size straight away (sheets and scenes 2880 x 1920 or 1920 x 2880,
quality high, transparent background without haze), built without shrinking below twice its size on screen, and looked at in the game before release. Never ship a small first version with "sharper later". Crisp and bright, but not neon (see the calm colours).

## The true height of the window, our own small icons, one bottom bar (2026-12-26)
User photos from her iPad (13 inch, 2752 x 2064, page about 1376 x 946 lying): bottom captions cut in Pet Siege; Pet Merge's pieces slid to the right, the "?" was gone, captions lay on the edge.
- Cause, all screens: inside the Claude app the page is ~21 px shorter than `100dvh` says and `<body>` clips. `#stage` follows `<body>` now (height 100%). RULE: never `height:100dvh` for a room; test with `<style>html{height:calc(100% - 21px)}</style>` at 1376 x 946 and 1032 x 1290.
- `wico('gift')` (generated-art.js, list `WICO`, atlas `ui-wico`, 5 x 8, from two sheets by `scripts/build-wico.py`) = forty painted icons of our own instead of emoji (scroll, report, gift, quest, purse, cup, medal, casket, star, crown, calendar, book, time, lock, bear, shield, lantern, bell,
  cake, flag). Html only, never through textContent. RULE: no new emoji as icons in the game; use `wico` or paint one.
- `.ico-bar` = one bottom bar of picture buttons (equal cells, one-line caption on an ivory pill). Pet Merge's lobby (`.pl3`) is one column of rows, nothing is placed by hand.
- Same day, second round (user: "red dots are still there ... all icons lined up"): every bottom bar measured by a script and put on one line (Cloud War = `.ico-bar`, its map now ends above the bar; Blossom Vow, Guild, Sky Garden, Daily, Fashion). Second sheet of icons: swords, renew,
  sprout, hen, hammer, pot, paw, gown, orb, engine, wheel, rocket, spring, wrench, friends, bowl, jug, cupcake, spoons, horn. No red round thing is drawn anywhere but the flame: counts are small ivory numbers. Captions of bars are ONE word where possible.

## The home dock is our own (2026-12-26)
User: "the order of the icons at the very bottom is the same as in the other game; it should not be". `homeDock()` (app.js): two open golden wings (`dock-tip`, `dock-band`) and in the middle a ring (`dock-ring`) with the hero's real face, caption "Hero" (opens Character).
Left wing Pet, Companion, Skin; right wing Bag, Fashion, Forge; one line, height `--wdh`. Art `art-source/ui/dock-wing.png`, `scripts/build-dock.py`; CSS block "The home dock". Pet Siege's bar has its own order too: Quests, Points, Rewards, Ranking, Report, Rules.
More stands in the right column under Fishing; its menu opens beside it (`drawerPlace`, four a row, a tap anywhere else closes it); the right column stays when the left icons are folded.
RULE: never keep the reference's order or grouping of buttons either; first comes what the player does, last the rules.

## Home on the main screen, games to the right, her size in the sky (2026-12-26)
User: "'The Yard' does not sound good, perhaps Home; bring it out to the main menu, next to the farm; Expedition can go; the games to the right side" and "when Reina flies up to the islands she is three times bigger than the player who stands there".
- The Yard is shown as "Home" everywhere (code ids `yard`, `Yard`, `yd` stay; her own house inside = "My house"). Bottom left column of home: Garden, Home, Challenge. Garden and Home lead to each other (`.gd-tohome`, the Garden button at Home).
- Right column: Fishing, More, Games, Cloud War. Moonpool stands with the events on the left. Expedition is in More (two rewarded battles EVERY day), Fashion left More for the dock (no duplicates); More has three full rows of four.
- `Stroll.sizeAt(y, g)`: in the sky a figure grows smaller with the height, beside an island it is as big as whoever stands there (numbers follow `LiveFig.isles`: change both together). Live players the same.

## The guild castle (2026-12-26)
User chose painting 2 of three ("the beautiful castle, but the colour is pale: brighter, richer, closer to our game"); her son Eric likes the golden gates and the wall, "the whole guild is protected". Stage 3 of the plan: the guild is a place now.
- `src/guildyard.js` (`GuildYard`, UI below `GUILDYARD_UI`, functions `gyp*`, CSS `.gyp`, on top of the Yard's `.yd-page`): `guildPage==='Castle'` is the guild's first page. Every page is a house in the courtyard (Hall, Feast, Store, Beast, Academy, Shop,
  the gate = War, Fireside); Back of every guild page leads to the castle, the castle's Back home. By day `gyard-day`, from 19:00 to 7:00 of the player's own clock `gyard-eve` (the same layout, so all points fit both).
- The members live there (the Yard's walkers `ydW`, keys `gm0` ..., ways `GYP_NODE` / `GYP_WAY`): stroll, go into Store / Stable / Tower, gather at the fire in the evening; a name shows only when somebody speaks or is tapped. She walks where the ground is tapped.
- Six things are built together, one after another (bell, archery range, winged lion, balloon, carousel, skyship; ~3 months in all). Her deeds of the day load the cart by themselves (`deeds`, 20 a day, up to 60 wait), one tap brings it, every AI member
  carries 12 a day. A finished one waits for "Unveil!"; gifts for it, a daily castle gift that grows, one tale by the fire a day (`tales`, 14, short and kind). No power; a missed day costs nothing. Optional save `S.gyard`; an AI guild starts with its bell.
- Art: `art-source/guildyard/` by `scripts/build-guildyard-art.py`; chat preview: STORE. Liked colours of hers: saturated and bright like `v2-day` / `v2-sunset`, never pale or milky (outdated, see Calm version). Placeholders.
- Calm version (same day, user about the first one: "why such eyesore colours; normal colours, not pale so that nothing is seen; here one cannot even see where the main hero is"): repainted (`calm-day`, `calm-eve`, `calm-builds`) in the
  colours of the Home painting she likes: warm cream stone, gentle green, slate blue, muted gold, a third of the flowers, quiet lawn and plaza. This replaces "Liked colours: saturated and bright like v2-day" above. RULE for every scene
  people walk in: its colours follow `yard-bg`, the ground is a quiet even area lighter than the figures, and the hero is found at once: biggest figure, still golden ring of light, name (`.gyp-me`), always in front; others step
  aside (`gypAside`), nobody's words cover her (`gypHides`), smaller towards the back (`gypSize`). Check: squint at the screenshot; if she is not the first thing seen, it is not finished.

## One style for the whole game (2026-12-26)
User: "everything in one style, all pictures, rooms, attributes: not the same, but one style; not one cartoonish, another too colourful, one with neon colours, another too pale. The colour range is very important. The pond between the houses
is painted very beautifully, so that is for the whole game." THE SAMPLE IS `yard-bg`: fine painterly storybook rendering, late-afternoon light, cream stone, honey wood, moss green, slate blue, lilac-white clouds, wisteria lilac, muted gold.
- ~150 backgrounds, halls, banners and mini game covers were repainted from the old picture (layout) + `yard-bg` (style): sources `scripts/art-source/onestyle/<name>.webp`, built by `scripts/build-onestyle.py [names]` over the old names in the same shape
  (long side 2160; `even` brings the saturation into one band, `fresh` keeps lawns green, not olive). Run it AFTER an older builder that writes the same name, or that builder brings the old picture back.
- Five shared rooms for every screen that was an empty pale gradient: `room-terrace` (a figure or relic stands there), `room-workshop` (bag, forge, crafting), `room-petgarden` (pets), `room-hall` (lists, shops, books), `room-dusk` (Fashion, Skill, Talents); CSS
  variables `--rm-*` (`roomArtVars`, app.js). A new screen takes one of them, never a flat blue gradient.
- CSS "One style" at the end of `stage.css`: room names = one cream-gold ribbon, titles on a painting = one cream Georgia lettering with a plum edge, words that would lie on a painting stand on a small ivory plate, navy became dusk violet. Add new titles
  / loose words to those lists.
- RULE for every new picture: give the image model `yard-bg` as the style reference (second image) and name the palette; compare it beside `yard-bg` before release. Kept as they were: title painting, app icon, start sky, `td2-board`, Dragon Merge sky.
- The artifact's asset store is full (1 GB). When pictures are replaced: update the artifact with the new ones first, then delete the replaced assets (never one that `pack-store.js` still names), then upload the rest.

## The middle of the home dock is Upgrade (2026-12-26)
User photo of home with her face circled twice (plate top left and the dock's ring; both opened Character): one face only, in the plate top left. The ring holds our winged emerald (`dock-heart`, image model, `art-source/ui/dock-heart.png`,
`build-dock.py`) and opens the Upgrade Hall ("Upgrade"); its small green tool above the next task line is gone (no duplicates), Claim stands alone in the middle there. Notes above that call the middle "Hero" are outdated.
User the same day: "no such duplicates". RULE: before a new button goes on home, check that no other visible one opens the same thing. Gone too: the next-task line "N upgrades are ready" (Upgrade carries the flame), Schedule in More (the clock opens it;
on a phone, where there is no clock, it stays in More). Still two doors on purpose: the wallet's "+" and Top-up.

## Titles are only activated, nothing hangs over her (2026-12-26)
User: "very beautiful, like a fairy tale, but they take the whole centre and distract from all characters, even from Reina; made small they are lost, one cannot read them. Let her simply activate a title, but not add it over her name: name and guild
is enough". So: Activate = the stats for good, no Wear / Take off any more; the paintings live big in the Titles room. Over her on home stand only guild, name and a Limited Edition number (`scHeroName`); the Supreme Set's title is not drawn there either.
`S.titles.worn` still validates in old saves and is not read. Everything above about a worn title, title marks on home or the nameplate is outdated. RULE: do not put anything new over her head.
No AI neighbour with her own name stands on the islands (user photo: her hero Wren beside "Wren AI").

## Read first, think, then do (user, 2026-12-26)
"First read what I write, then do; otherwise you do it and redo it a million times. Think first, then do." RULE: before changing how something looks, look at it on the real screen and ask whether it is needed there at all (removing is often the answer,
not making it smaller); decide on ONE solution, then release once. When the wish is open ("think how"), describe the idea in two sentences first instead of releasing a guess.

## Economy with the peaceful half of the game (2026-12-26)
User: "how do we calculate everything we added last: gardens, houses, exchange; let's do the economy". The bot never played any of it. `scripts/sim-life.js` (loaded by sim-economy.mjs, runs after `simDaily`) now does: Sky
Garden, Home (gifts, project, furniture), quiz, Gathering, Ally Help + badge shop, mentor, guild feast / deeds / castle, holiday fairs. Flags `--nolife` (without it), `--spin=<min>` (turns the Order Board that long a day),
`--alts=<n>` (n more heroes of hers, half a day each, who hand every material over). A new peaceful system: add it there.
- Measured, 90 days: these things are 11-13% of the gold of an active player (17% of a light one), ~4% of the Moon Pearls, ~10% of the free prisms; power on day 90 +14% (full) / +28% (half) / +48% (light), levels +4 ... +24: whoever
  plays quietly falls behind less. One run differs from another by about 15% (gacha luck).
- What things cost in days of income (light / half / full: gold 186k / 337k / 411k, pearls 2.9k / 11.7k / 14k, prisms 34 / 115 / 131 a day): a holiday set (~30k pearls) 10 / 2.6 / 2 days, a prism set (~780) 23 / 7 / 6, all three gold sets
  half a day. All 24 animals and workshops 342k gold. RULE for a new price: count it in days of income of these three players; a holiday thing must be within reach of the light one before the holiday ends.
- Another own hero who gives everything away adds about a quarter of power, a second one hardly more: no limit needed for own heroes.
- Fixed: prisms of the Order Board had no daily end (turn it over, deliver, again): `orderPrisms` 2 a UTC day (`today.p`). Orders pay by hero level (`orderPay`, `orderGrow` 100): 3-6% of the day's gold instead of nothing.
  Friend swaps and the friend's daily gifts went piece for piece although an Ascension Shard is worth twenty Pet Treats: they go by worth now (`Pact.exCost`, from the General Store's Materials prices; offers {n, m}).

## Furniture: within reach, but one has to put something in (2026-12-26)
User: "what is cheap everybody buys at once and loses interest; prices one can reach for; for nothing it has no meaning. One can earn on beauty too, some packs, not as dear as the gacha. When buying a bed, the table is a gift (I am joking)."
- `Yard.priceMul`: gold x8, pearls x2 on the lists (rooms 250,000 gold / 40,000 pearls / 480 prisms). Measured with a fifth of the income put aside (`--beauty=.2`): about two pieces a day, 14 after a week, everything for gold after about a month
  (28 / 35 days, the light player longer); a year of holiday sets = a year of saved pearls. It costs 10-18% of power, her choice. Starter pieces made from garden goods stay cheap.
- Her joke is real: the deal of the week (`Yard.deals`, Monday): buy the bed, that set's table is a gift.
- Swan Palace (`sets.swan`, `pay: 'eur'`): only in three packs of four pieces, EUR 5.49 each, all three 12.99, each once; with all twelve the Swan Hall (a room) is a gift. Beauty only. Payment NOT connected (`ydPackAsk`; test purchase `ydPackPay` -> `cuPaid`).
  Neighbours own a piece of it now and then, so it is seen. RULE: furniture never gives power; something for money always has its own look, never a dearer copy of what gold buys. A new pack set: one 4 x 3 sheet + room, a row in `sets`, `packs`.

## Earned money must stay worth something (user, 2026-12-26)
About The Sims: on disc everything could be bought with the money of the game ("then it all depends on you"); online there were two currencies, one nobody needed ("you had millions of it"), and houses, beds and all real things only for euros; she did
not like that format any more. RULE: most furniture is always for gold, pearls or prisms that can be earned (now 18 of 19 sets), money sets are the exception with their own look; every new set for money comes together with a new one for earned
currency; if gold or pearls ever pile up unused, give them something worth buying.

## The bag is never limited (user, 2026-12-26)
Photos from Tree of Savior as an example only: packs jumping out at login ("buy this, buy this"), red dots everywhere ("ours came out better anyway"), a to-do list top left, holiday content (good), the storage only in the town ("one has to run there every
time; ours is handier"). "Place in the bag need not be limited, there is no point in it." RULE: no capacity is shown, and nobody should ever meet one. Items and materials have no limit at all; for single pieces only a technical ceiling remains, to keep the save
small (cloud copy 250 KB): equipment 600 (`WonderGear.gearMax`, was 80, and stored pieces counted too, so the Warehouse gave no room), companion gear 400, rune stones 500, glyphs 300, mind pieces 300, loom threads 500, Friendship Warehouse 200 places.
Past it the weakest food piece still feeds the Maw / is smelted, as before. Long bags are drawn in parts (`moreTiles(cells, key)`, gear-ui.js, 96 at a time while scrolling): use it for every grid of single pieces. The next-task line "Feed your spare gear"
comes at 40 spare pieces because it makes her stronger, not because of room. Offers at login stay at ONE a day at most (`loginOffer`).

## Ask before changing a look (user, 2026-12-26)
She asked for the home screen "a little calmer, the icons blend in"; the backgrounds were repainted as empty misty sky and round dusk discs put under the icons, and released at once. "I do not like it at all. Empty, ugly. There was a beautiful background and you
spoiled it. All players as if in fog. First consult me, then do." RULE: a visible change of a main screen is shown to her as a picture first and goes in only after her choice; "calmer" means a LITTLE less contrast, never another painting; what she calls beautiful stays.
- Undone the same day: the five home paintings, discs. Players on the islands appear at once, solid (they faded in and were caught half transparent). Kept: the round font `WonderRound` (Nunito 800, OFL) with a soft shadow, one-word captions (Rally, Pass, Siege, Elite),
  dock captions apart, fewer flames on home (while Upgrade carries one, Pet, Companion, Skin, Fashion, Forge, the pet discs and the portrait stay quiet; the Bag calls only for chests to open).
- "Why must they be round? I like square ones. Why do the same as they do? Make it original, beautiful, clean and clear": icons brighter, on SQUARE tiles of our own, never the reference's round discs.
- PARKED (user, same evening): fourteen square looks were shown as pictures (`docs/home-icons/`), none taken: "not it, we have to think; leave this topic for now". What she said on the way: cards with the name inside "look like nothing"; pearl squares melt into the
  background; light ground makes any icon unreadable; five tile colours are unclear and motley; lilac square and cream petal "more or less, but something is off"; dark translucent squares, bigger: also no. The game keeps its old icons without tiles. Do not bring it up or
  change it without her.

## The masters of the guild castle (2026-12-26)
From a town the user liked (only the thought: the smith and the alchemist stand at their work and one walks up to them). Shown as a picture first; "why not, they are good, especially the one with the buns". `GYP_MASTER` in guildyard.js: Smith (Enhance, Gems, Make gear),
Dyer (Make dye, Dye gown, Pick plants), Cook (Cook, Guild Feast, Garden). A tap: she walks there (nodes SM, DY, L), a greeting of two or three words, the buttons open UNDER the master so nobody is covered. They only open rooms that exist anyway; Back leads to
the castle once (`gypRet`). No new system, no save fields, no flames on them. Never `eval` a string in game code (the artifact forbids it): functions in the table. Art: `art-source/guildyard/master-*.png` -> `gyard-m-*` (`build-guildyard-art.py`). A new master:
one picture, one row, a place on the grass and a way to it in `GYP_NODE` / `GYP_WAY`.

## The guild journey (2026-12-27)
Stage 3 of the plan. `src/caravan.js` (`Caravan`, UI below `CARAVAN_UI`, functions `cvn*`, CSS `.cvn-*`), `guildPage==='Journey'`, tag "Journey" at the pier of the guild castle, Guide card. The guild's wagon travels one of four roads (woods and a dark
lighthouse, snow mountains, warm coast, golden dunes), she chooses which; six halts each, one short story a UTC day with three answers. EVERY answer is right and pays the same, only the ending differs; the Travel book collects all 72 (gifts at 18 / 36 / 54 / 72). The
wagon waits for her, a missed day costs nothing; "For the pot" (something from her Sky Garden) is optional. End of a road: gift + a souvenir for her home (`Yard.furn` with `trip`: lighthouse lamp, snow bell, singing shell, sleepy star). No power. `S.carav`.
- The map is one long painting that scrolls (`.cvn-view`, `cvnLook`); points of a road (`at` halts, `way` legs) are those of the painting at 1024 x 1536. A new road: one 1920 x 2880 painting in the `yard-bg` style with six clearings, a row in `Caravan.roads`, a souvenir.
- Stories: two lines at most, kind and a little funny, no reading walls (the test checks the lengths). Art `art-source/caravan/`, `scripts/build-caravan-art.py`; chat preview: STORE.
- The home icons stay parked (she, 2026-12-27: many variants at once "melt into one mush; it has to be: once, and I like it"). Show ONE or two looks at a time, never a sheet of fourteen.

## The museum at Home, the list of today (2026-12-27)
She said yes to both. `src/museum.js` (`Museum`, UI below `MUSEUM_UI`, functions and CSS `mz*` / `.mz-`), screen `museum`, a house on its own floating island over the yard ("Museum"), Guide card.
- Nothing is given away: whatever she has caught, won or lit stands there too, by itself. Entrance hall with three arches: Aquarium (her fish SWIM in five tanks, bigger fish swim bigger; crabs, stars, shells lie on the ground), Gallery (one wall
  of nine frames per album set; a curtain says where a missing card comes from), Treasury (twelve niches for the relics). New pieces carry "New" until she has seen them (`sn`, bit masks). One treasure of her choice stands on the pedestal of the
  entrance hall. A visitor of the day strolls about and talks (AI, only words). Gifts for 10 / 25 / 50 ... treasures, three of them furniture (`Yard.furn` with `mus`). No power, no daily duty, one flame only when a gift waits. `S.museum`.
- The fish were cut out of the Moonwater paintings once (BiRefNet; `art-source/museum/fish/<id>.webp`), five atlases `mz-fish-<tank>`; `scripts/build-museum-art.py [rooms|things|fish]` writes `MZ_FISH`. A new fish: its cut-out, the row in the catalog
  (append only), run it with `fish`. `looks-left.txt` = fish painted looking to the left.
- Halls: people stand low (y 1225+) so that nobody covers the exhibits; the paintings have the wall object from 13 to 60 percent of the height.
- Next-task line: a tap on it opens the short list "Today" (`NextTask.today`, `ntToday`, `.nt-day`): the next step and up to three more, the Activity bar on top (tap = Daily). A tap on "Go" goes straight there as before. It never opens by itself.
- Album cards: the sheets' rows are not exact thirds, so 45 cards showed a stripe of the neighbour or a cut head; `build-album-art.py` finds the real seams now.

## Moonwater Lake: one rule for every fish (2026-12-27)
Worked out with the user over many messages ("300 fish, and then what?"; "2 fish at once, one ordinary, one of the month"). `src/lake.js` (`Lake`, UI below `LAKE_UI`, functions `lake*`), save `S.lake`; the page is still `fishing.html`, which keeps
no rules of its own any more.
- Ten casts a UTC day, up to 20 wait. NOBODY CAN BUY MORE, not for gold and not for money ("10 casts, that is all, no more and no less; stop after one or do all ten"). Worms (two bundles a day) existed for an hour on 2026-12-27 and were taken out:
  "the purchase is simply gone" had meant no purchase at all.
- NO RANKING HERE ("the heaviest fish is pure chance, today you, tomorrow another: it is like a gacha"): the Fishing Cup is gone too. RULE: no ranking for something decided by luck.
- RULE (user): prisms are never given for a ranking; in the reference they come only from the boss roulette or for money. Our game still gives a few in other places (tasks, garden orders, museum, quiz ...): asked her on 2026-12-27 what to do with them.
- Every cast lands one of the hundred; one in five brings a second fish too, a GUEST OF THE MONTH (`MoonwaterFish.guests`, the list `visit` in fish-catalog.js with its month). FIVE OF A KIND = it swims bigger, TEN = golden, the same for all.
  Every catch also lies in the basket (`k`): 10 fish feed any fish of hers by one (so a guest caught once can be raised all year), or they go into the kitchen (`Garden.goods.fish`).
  Neighbours ask for fish on the Order Board, and the barn sells it.
- Counted with ten casts every day (6 fish a day cooked, the rest fed): kinds found after a week 47, two weeks 70, a month 91, two months 99, three months all; golden: the first after two weeks, 5 after a month, 35 after three, 92 after six, all
  hundred after about seven. A fish counts for the aquarium AND lies in the basket; used only once, the kitchen would stand empty for the first month, the dates stay the same.
- Kitchen: eight new dishes, five of fish, Herb Salad and Lotus Tea from what the Walk brings home (`herb` goods, kept with the dyes), Winter Herring that opens for good with the first January guest (`month`). NO MEAT, ever: the animals of the
  farm are fed by children and live; a burger is a fish burger.
- Aquarium: tanks of guests by season (`months` in `Museum.tanks`, now Winter Guests), they do not count for the hundred. Golden fish = second atlas `mz-fish-<tank>-g`, made by `build-museum-art.py fish`.
- NEW GUESTS BEFORE EVERY MONTH BEGINS: five paintings 1920 x 1536 into `art-source/museum/winter/` style folders, cut out with BiRefNet into `museum/fish/<id>.webp`, the card as `assets/moonwater/<id>.avif` (1320 x 1056), a row in `visit`, a tank painting
  per season, a dish of the month. January 2027 swims in from 27 December. February is still to be painted. Promised for the second year: the old guests return and one or two new ones come with them.
- Agreed, not built: a separate tank for rare fish from SVIP packs (prisms, beauty only, never part of the hundred; whoever has none does not see the tank).

## The game is the grind first (user, 2026-12-27)
Asked whether free prisms should stay only in the roulette: "hard to say; the test with the free hero will show how much he needs them and where he uses them. If enough of them are given, most see no sense in buying. People play first of all for the grind, not for
fashion or for collecting fish, clothes and things in houses; do not go away from that. The stronger you are, the higher you stand, that is why they put money in. Players who just sit there for free and enjoy the calm game should be very few." RULE: power, dungeons,
upgrades and the race for the first place are the core; every new system serves them first. Peaceful places (Home, museum, lake, furniture, walk) stay small extras: no more of them on our own idea, and they give no prisms beyond what is there now.
- Test journal card "Prisms" (`S.tlog.ps` {screen: [earned, spent]}, `TestLog.prism / prisms`, since the hero was marked): Free / Bought / Spent / Left, came from, went into.

## Prisms are never free (user, 2026-12-27)
"In the roulette the 88s came only with SVIP 4, 5, 6. Whoever plays entirely for free has neither SVIP nor prisms: it is the currency paid in euros. If they are given out he just piles them up, and those who like to pay lose the wish. The gacha is played by those
who pay; the free one plays it a few pulls, on the universal tickets from the dungeons; that is his choice, he may do a couple of dungeons a day and that is all." RULE: prisms come only from euros (packs, passes, shards), from things bought with prisms, and from the
Boss Roulette with SVIP: one 88 field each at SVIP 4 / 5 / 6 (`spinPool`; before, spins carried over a day let a free hero into them). Every other reward pays gold, Moon Pearls or materials that make the hero stronger. test.mjs walks all free reward tables
("Free prisms in ..."): a new free reward goes into that list.
- Gone from: Must-Do chests, timed track, lucky bags, Wayfarer track, Blessings and Level Gifts, Challenge, Skyward Sprint, Treasure Hunt (Crystal Vein), Sky Path, starter gift, Order Board (a Crystal Bundle now), Home hearts and buildings, castle, journey, mentor, museum,
  quiz, fairs, album, Castle Defense points, Celestial Bloom's Total Draw (its own tickets). Instead mostly Ascension Shards, ores, crystals. The Guild Auction shares its sales in Moon Pearls (`pearlsPer` 50 a prism). What she already has stays.
- Measured (sim, 30 days, free): before ~170 prisms a day for a full day (about EUR 80 a month) and ~3,000 once in the first weeks; now 0. Power on day 30 the same within the noise (light 88M, half 187M, full 241M).

## Free gacha = a few pulls (user, 2026-12-27)
"A clear split: a free currency and a paid one, given the more the higher the SVIP. Whoever pours in money at once uses prisms, fine; whoever does not plays under limits: a lot can be done, but not everything, otherwise there is no sense in paying." Free hero's tickets: Starlit Vouchers
from guardians (5 each) and the roulette, one free pull a day, pearls swapped in the Prism Bazaar. Wayfarer Quests (tasks, track, shop) pay no tickets any more (ores, crystals, shards); Wishwell goals start at 60 pulls (60 / 100 / 135 / 240 = 1,200 / 1,180 / 1,240 / 1,240,
the same 4,860 in all). Measured, free, pulls a rite: light 5, half 14, full day 22 (was 10 / 54 / 73). Do not add free tickets elsewhere.

## Sharing items: only between two heroes who both pay, SVIP 5 (user, 2026-12-27)
OPEN QUESTION (user, same day): "leave it as it is, we shall think about it and decide under which conditions and from which SVIP"; she works the rule out (also what may be passed: rather upgrade materials, clothes and wings are personal). DO NOT TOUCH it and do not bring it up before she comes back with it.
(Taken out for an hour on the same day by a misunderstanding: "neither give nor receive" had meant a hero who does not pay.) "Whoever makes a second hero makes him to hand things over, and he is usually free; free ones take time and bring nothing, so he has to cost something too." RULE: warehouse,
parcels and Give everything work only when BOTH heroes have SVIP `Pact.giveSvip` 5 (EUR 100 each); below it the tab Exchange is simply not there (`pcExOpen`, `pcShare`; what still waits can always be collected). Swaps with an AI friend stay (equal worth). No buying as a gift. NOT ADVERTISED:
no locks, no notices, no SVIP button, no perk line; only one small line among others in the Friendship rules ("Sharing items: both heroes from SVIP 5."). Never write "giving opens at ...".
- Why 5 (sim, 60 days, a half-day hero who spends EUR 18 a week, 5 runs each): a second hero who hands over about 40% of a day's materials changes nothing measurable; one who plays the same and hands over EVERYTHING gives +26% power on day 30, +13% on day 45, about +10-15% on day 60.
  Doubling the money (+EUR 88 by day 30, +158 by day 60) gives +25% / +37%. So the extreme second hero saves about EUR 80 in the first month, about EUR 50-60 after two: SVIP 4 (EUR 50) would not cover it, SVIP 5 does. This replaces "gives about a quarter of power" and "opens at SVIP 4" above.
- Open for the live server: the Guild Warehouse and the Guild Auction are doors for the same thing once guilds have real members (now all AI).

## One close cross, top right, everywhere (user, 2026-12-27)
Chosen after two rounds of pictures on real screens (B, then bigger: "when it is bigger one sees at once where to press"). Replaces every note above about the round blue arrow top left. `ui-close.webp` (dusk violet shield, two crossed
golden wings, a thin ivory edge; cell 3 of `art-source/ui/close-sheet.png`, `scripts/build-close.py`) is the picture of every `[data-back]` button, of `.return-to-menu`, of every pop-up's cross and of fishing.html's exit. It still goes ONE step back.
- CSS "One close button everywhere" (end of `stage.css`): fixed top right of the stage (`--str` = its right edge, `stageLeftVar`), size `--xh` / `--xw` 78 x 70 (phone 56 x 50), in pop-ups `--xp` 56 (48). A new room: any button with `data-back`; its top bar goes into the
  list of bars that keep `padding-right:var(--xr)` free; nothing is placed by hand. If the next row reaches the right edge, the bar gets `min-height:calc(var(--xh) + 10px)`.
- Rooms no longer slide in (only fade): a moving room carries its fixed cross along. Castle Defense draws its small top plates left of the cross on a phone (`drawDefenseTopSmall`).

## Free gacha = 8-10 pulls a rite (user, 2026-12-27)
"The yellow tickets with the star: perhaps 200-400 for all these days, divide by 50: 8-10 free pulls, they give nothing at all. What opens at a number of pulls pays for the NEXT gacha, at best under 5,000 tickets. Then one saves up or buys: 200, 300 pulls." Done: Moon Pearls into rite tickets only from SVIP 4 (`Topup.swapSvip`,
`canSwap`); Celestial Bloom's early Jackpot returns moved later (10 / 26 pulls pay 100 / 150 tickets, 50 / 70 pay 350 / 800; the sum by pull 70 is the same). Measured, free, 30 days (without the first rite with its 1,000 welcome tickets): full day 5-11, in Bloom 15-17; half 4-7, light 2-5. This replaces 5 / 14 / 22 above.
- What a second hero is good for (her experience): not the stones but playing for two: in Cloud War one takes the golden defender and the other the violet, two places in the Rush, both gather for the love event. Her two heroes can share a Cloud War only on the live server (each hero has its own server now): build it there.

## Summon, tidied (user, 2026-12-27)
Photo of Basic Summon: "some kind of pile-up came out here, it has to be put right". The room (`citySummon`, CSS "Summon, tidied"): ONE name on the ribbon (the big second title is gone, it also covered the oracle's face), one bottom bar with the four pages Basic | Advanced | Featured |
Festival (the two big Advanced / Basic tiles are gone), three pets side by side on the golden circle instead of a heap of six, prizes in one row above the level card, one short line of text per page, Skip in the middle. Notes above about the switch tiles are outdated. RULE for every
room: a name stands once, pages are chosen in one place, nothing lies on anything else.

## The line under the fight (user, 2026-12-27)
She circled the chat strip: over the whole width of a lying iPad for two short lines. From 760 px on it is one small card in the middle (task of the day + two chat lines), the skill wheel and the Boss List stand on the hall's lower edge beside it (CSS "Fight, the line under
it"; none in Sky Rally, the allies stand there); no count of letters in a fight. Fixed on the way: a sliver of another picture beside the hall guards (the strike frame reached past its cell; `scripts/build-enemy-motion.py` gives wider cells), hit numbers cut by the upper edge or hidden behind the foe's card
(`top` in `battleDamage`), the foe's round picture shows its FACE (`FOE_FACE` for painted foes; it showed feet), the hall starts below the cross.
The chat looks the same everywhere (user, same evening: "the chat in the dungeons became some kind of a smear, it must not change like that"): in a fight it is the very strip of the home screen (`homeChat`: lilac "Globe", round font, blue bubble, 488 px on an iPad), the day's
task a small pill over it ("Guardian Hunt 0/15"). RULE: a thing that appears on several screens keeps one look and one size.

## Mail and thanks (user, 2026-12-27)
She circled "Select All" far left and "Delete / Claim" far right: one row of 560 px, Delete at the left end, Select All in the middle, Claim at the right end (her order), the letter and the rows in one 560 px column of the same place (CSS "Mail and notes"). The room's bar shows whole captions on every screen (they were cut on her lying iPad), "Thank-you Note" is "Thanks",
"Claimed ✓" stands beside the gift, not over it. All ~240 screens were measured for captions cut at the bottom: none left. RULE: what is used together stands together.

## Challenge is fought; the winged Summon console (user, 2026-12-27: "yes, the battle without Skip, and Summon with the wings")
- Challenge: `src/stagefight.js` (functions `stg*`), dungeon engine kind 'stage' on the chapter's own clearing (`challenge-arena-<theme>`; ring at 44% of the height, `stgScene` keeps it under the fighters in every window). A guard (2.4-3.2 s), then the stage's boss
  comes in from the right (6.8-9.5 s; the short times when her power is 1.3 x the need, and for replays), always Auto, no doors, no boss list, no chat. NO SKIP in Challenge, ever. She cannot lose (power was checked before); foes' health is made from her own damage,
  so the numbers are hers. Paid the moment the boss falls (`chPay`), shown over the map (`chShow`); the cross in the middle leaves without clearing. The pet's Ultimate ribbon stands on the empty floor below the fighters. A new chapter theme: one 1920 x 2880 painting in
  the layout of `art-source/challenge/arena-blossom.webp`, a row in `STG_LOOK`.
- Summon: `sumConsole(kind)` (gear-ui.js, CSS `.scn-*`): one painted console with two faces, the words stand on them: wood and ivy = Basic, gold wings and violet enamel = Advanced and Featured; `-wide` for the iPad, `-narrow` (taller, bigger faces) for a phone
  (`art-source/summon/console-{wide,narrow}.webp`, `build-summon-art.py`). Basic shows simple pets (d6 middle, d10, d5), Advanced the rarest (d43 middle, d42, d40), free in a golden light, no discs. The Summon Level is ten star gems + "Super Rare in N"; the Epic count is
  behind "?". No blue pills anywhere in the Summon room. Notes above about `.well-draw`, `.well-level` and the drafts are outdated.
- Advanced Summon pets (IN THE GAME, 2026-12-27, chosen from pictures on the whole screen): each of the three sits on a golden winged pedestal with a diffused white lamp BEHIND it and the white outline of the home icons ("as if a lamp stood behind them; more interesting,
  they do not just hang"). `.wst-*` in stage.css, all measures in cqi of the pedestal; `comp-summon-pedestal`, `comp-summon-pet43` (familiar 43 without its painted star, only here) by `build-summon-art.py`. Her condition: the gold must not shine onto the Summon Level card (it is
  opaque, lies above, and no golden light goes below the pedestals).
- Home icons (IN THE GAME, 2026-12-27; ends the parked topic): she wanted something between a wide and a narrow white glow ("not too blurred, not too thin; without squares, every element is seen") and chose the middle one from a picture: a white light along the outline
  (2 / 6 / 12 px) + a faint round light behind (150%), on the left and right columns (`.city-left-events`, `.city-extra`), still; CSS "Home icons in a soft white light" at the end of `stage.css`. No tiles, no discs.
- Marks measure the DRAWN picture, not its box (`markSpot`, object-fit contain): in Safari an `img` with `width:100%` inside a shrink-to-fit button is as wide as the whole row, Chromium does not show it (user photo: the Claim chest's flame stood
  far to the right). RULE: a picture button gets its own size (`aspect-ratio` + height), never its size from the picture inside.

## Guardian Hunt is one hall (user, 2026-12-27)
"These dungeons are the base of the game ... three halls, scroll, button, again: 30 bosses a day take over an hour; one hall is enough." A guardian for energy starts straight at its boss (`startBattle` kind 'dungeon': `stage` 2, no doors, no padlock, the
card lists only the boss). Measured on Auto: 66 -> 21 s a fight; 15 guardians with their windows ~19 -> ~7 min, 30 ~37 -> ~14. Same prize, same energy, same number a day, same difficulty (win rates of strong and weak heroes unchanged). A lost fight
pays by the share of health fought down. The first fight of a new hero ~15 s (`AUTO_FIRST_MIN` 14, `FIRST_FIGHT_HP` .7). The EXP Forest (twice a day) keeps its three halls. Notes above about three halls in Guardian Hunt are outdated.
- Open (told her): the Secret Shop deal is only 50 energy for 28 prisms about every third day; 300 energy at the usual price cost 1,800 prisms while the last three wheel fields (20 / 25 / 30 kills, SVIP 4 / 5 / 6) give back 264.

## A guardian drops the gear of its own tier (2026-12-27)
User: "sometimes one has to choose which level of boss to beat: at Lv. 850 that is T18, but I needed T15 to collect the gear, so I went and beat T15 bosses." REFUSED: background runs / one boss after another; every guardian is chosen by hand.
Found: every guardian rolled its gear by the HERO's level (T18-T19 even from a T15 boss), so choosing was pointless. Now `bossGearTier(id)` = the guardian's tier, all six pieces, whatever her level (labels, Drops window, Boss Info say the same). Measured, 25 days:
power the same. The lobby stays on a lower tier she picked by hand, also after a level-up (`lobbyFresh`). Notes above about "T2-T19" loot bands are outdated.

## The guardian fight goes on while she is busy elsewhere (2026-12-28)
User: "no queue, the choice of every boss must stay; the game must not become all Skip. But while he fights the boss, those 20 seconds, you look into your bag and upgrade something; then you go out and choose another boss." `src/bgfight.js` (`BgFight`,
functions `bgf*`): the hall's top line has two doors, Bag and Upgrade, and the cross; all three leave the fight running (no "Leave this game?"). Leaving plays the rest at once on the real rules and keeps only the outline `S.hb` {id, start, end, won, health}; it is paid
through `endBattle` when its time has come (also after a reload). One fight at a time (`launchBattle` says how long the running one still takes). A small tag on the lower edge of the cross (on home under the clock) shows boss + seconds, then "Victory" = tap for the loot
window; in the Guardian Hunt lobby the window opens by itself. A tap while it runs = back into the hall. Not in the beginner tips. EXP Forest, Cloud War, Sky Rally and spars are unchanged.
- That tag is the ONLY free place in every room; a bigger card there covered gear slots and upgrade tiles.
- Wanted next (not built, the design goes to her first): a harder dungeon for later systems with the three halls, not for energy: Rage 0-100, chests to collect by hand (1, 2, 3), out after the last one.

## The Secret Shop drops in after a beaten guardian (2026-12-28)
User: "300 energy a day are free; more only from the Secret Shop: it pops up at random after any of the bosses you killed, one has to catch it, once a day, no more; bottles of energy that pile up; 40 prisms is fine, still cheaper than one for 60." So: `ENERGY_DEAL` =
15 Vigor Tonics (300 energy) for 35 prisms (user: never the numbers of other games, any own ones); `dealRoll` (when the result window of a guardian opens, sweeps and lost fights too), at most once a UTC day, open 5 minutes (she refused an hour: "it drops and you react like lightning; that ties people to the dungeons"). From 65% of the free energy on 12% a fight, FOR SURE with the last free fight (user 2026-12-28: "mostly towards the end of the 15, never at the first; once it did not come and I was left without the roulette") (`S.adventure.deal`), only for a hero who has the prisms, never in the beginner tips. Window `energyMerchant`; while it is
open also a row in Boss Energy and in the Secret Shop. A Vigor Tonic now gives +20 energy at any time (above the free energy it is kept), "Drink 1 / 5" in the Boss Energy window. The old "deal on some days" is gone. The tonic's picture is a pouch, not a bottle: repainting it was stopped by the user, ask first.
- Same message: part of the dungeons should run by themselves, others (2-4 entries a day, more with SVIP) must involve the player.

## Chest halls: dungeons she walks through herself (2026-12-28)
User: "not every dungeon by one pattern, or it gets boring. Some run by themselves (30 bosses for energy, short, look into the bag meanwhile); others involve you: she beats the boss, runs and takes a chest, in the second hall two, in the third three; Rage to 100, then ten seconds
and everybody is thrown out. Only 3-4 of them a day, more with SVIP." `src/chesthall.js` (`ChestHall`, functions `chh*`, engine kind 'chest'): a gear hall of realms.js with `rooms: true, mul` is played like this instead of the automatic run. First one: Elemental Shoals (Lv. 625),
3 entries (was 5), a run worth 5/3 of before, no Sweep, no Merge, no resting bosses. Auto fights, but it never collects and never walks to the gate. The entry is used when the first boss falls; chests are paid the moment they open. A chest not opened in time (or left behind) is GONE (user, same day: "your chest is only the one you managed to open"); rules, leave card and result say so.
Measured (Lv. 882): fights 8 / 10 / 15 s, about a minute a run. Backdrop = the realm's own painting (its ring under the fighters, mirrored in hall 2, a light tint per hall); gate `chh-gate` (`build-chest-art.py`, inside the version: `INSIDE`).
- If she likes it: Dawnmind Ruins (900) and Wyrmsoul Ruins (1000) the same way. Second kind, not built: ONE hall, the same boss comes back after about a minute until Rage is full, chests by hand.

## Energy: the Sundrop (2026-12-28)
User chose number 2 of three painted emblems ("more interesting, more our style"): a golden drop of sunlight with wings. It is THE sign of boss energy everywhere: `uiIcon('energy')` (CSS `.icon-energy`, picture `forge-stam`, source
`art-source/forge/stam.webp`; inside the version, `INSIDE`): energy chip, lobby line, cost on the guardian cards, Boss Energy, Boss Sweep, "Fight again" / "Try again", rules. The bag item (id `stam`) is called Sundrop now, never Vigor Tonic (older notes above still use
that name); buttons say "Use", not "Drink". Never the EXP star or the lightning sign for energy. The Forgotten Realm's own two tries a window are "Entries", not energy. RULE (user): prices and numbers are never those of another game, take our own.

## No leftovers (user, 2026-12-28)
About the reference: "they changed things but never removed them from the conditions, that is why there are so many bugs; the coloured stones simply vanished from the dungeons." RULE: whoever changes a reward or price also changes every text, list and price that
mentions it, or the test "no leftovers" fails. Found and fixed in ours: ten Ascent looks promised "and guardians" (never dropped there), Spirit Ember / Relic Dust / Pet Treat and the five gear materials named old numbers, Skyplume Spire and Satchel paid Starlight
Quills / Grand Pack Essence without listing them. Texts name the PLACE, no counts. DECIDED (user, same day): the energy tonic stays on sale in the General Store (gold) and the SVIP Shop (prisms) too: "different prices, different sources, that is good". Prices unchanged; no text may say "only from the Secret Shop".

## Material dungeons are fought; the page in our style (2026-12-28)
User: "I try to go through it and it just sweeps, and that is all; where are the materials?" There had never been a fight, power alone decided. Now `matFight` runs the Challenge clearing (stagefight.js, a run with `md`): two guards, then a boss of its own for every dungeon
and difficulty, ~22 s, always Auto, no Skip. The attempt is used and everything is paid when the boss falls; leaving before costs nothing. Stars still come from her power (1 / 1.25 / 1.6 x the need); Sweep ×2 (free) and Sweep ×3 (500 Moon Pearls) open with three stars; Fight stays
beside them and pays the same as Sweep ×2. Words "Dungeon Raid", "Double Sweep", "Double Raid" are gone everywhere. `matDiff = -1` = the page chooses (`MatDun.pickDiff`: the hardest difficulty that still brings stars, else the best to sweep); it always opened on Hard before.
- Page (shown to her as a picture first, "yes"): garden painting on top instead of the blue band, ivory plates, dark counts, "You have N" + Upgrade <system> under the rewards, pale buttons and "New attempts in 21h 20m" when none are left. CSS "Material dungeons" at the end of `stage.css`.

## The four heights of the material dungeons (2026-12-28)
User: "20, 40, 60, 80 was copied; widen the range, up to 300, and put something of our own in", then "yes, all three". Hard / Elite / Nightmare / Hell were the reference's names too: they are gone.
- Meadow -> Clouds -> Storm -> Starlight (`MatDun.diffs`), each height its own place to fight (`MAT_PLACE` in stagefight.js, art `art-source/matdun/`, `build-matdun-art.py`; the small views on the cards are data URIs in stage.css). Levels: the eight early dungeons 18 ... 300 (Mount 18 / 75 / 155 / 260),
  later ones L, +40, +95, +160 (own uneven steps). A height she has won stays open whatever her level (`unlocked(..., s)`). Because the upper heights come later, the lower ones pay more (`loot`, `CompUp.dungeon`): measured over 30 days, half and full players as before, a light one 8-17% behind in the first week.
- The gift: after a FIGHT, never after a sweep, once a day in every dungeon, one of three small things of her choice (`gifts`, `giftTake`; optional `S.matdun.gd`, `gw`). In the result window, or later behind "Your gift" on the page; it waits as long as she likes. No prisms.
- No free place in the version any more: 510 of 511 files. A new picture file needs another one merged or removed first.

## Our own numbers and names (2026-12-28)
User: "we move away from Huntopia and all other games: everything becomes our own"; "fit all numbers to ours, not copying from other games". RULE: a new level, price, limit or name never comes from a photo or from another game's table.
Everything above that names the old numbers or names below is outdated. Code ids and save keys stay (`soulRoom`, `radRoom`, `mustdo`, `rrush`, `supreme` ...), only the shown words changed.
- Names: Soulforge = Starforge, Radiance = Sunring, Pet Aura = Pawlight, Mind = Dreamlight (Dream Reliquary, dream pieces), Supreme Set = Crown Set, Elite Sale = Crown Boutique, Ranking Rush = Sky Cup, Daily Must-Do = Day Plan, Morphing = Looks, Blessing Points =
  Glow Points, Perfect Stat = Star Line, Apparel Records = Wardrobe Book, MegaPack = Grand Bundle, Top-up Meow = Prism Cat, Lucky Roulette = Lucky Wheel, Double Fortune = Twin Luck, Diamond Pack = Pearl Pack, Supreme Hunt / Key = Royal, Sublime = Kindle.
- Ladder: `Unlocks.list` at uneven levels, 28 ranks (`Advance.levels` 90 ... 1485; Talents R7, Titans R12, Starform R14, Starmask R15, Wonder Bloom R16, Dreamlight R17), a gear tier every 48 levels (`levelsPerTier`), guardians +0 / 0 / 12 / 24 / 36, a dungeon opens with its
  room. What was open under the old ladder stays open (`Unlocks.before`, `unl.v` 3). Crafting pieces 3 / 4 / 5 / 6 up to T5 / T11 / T18 / T19+, lowest tiers Dark Gold 5, Relic 8, Pink 10, Rainbow 14, Divine 15; sets T4 / 7 / 12 / 16.
- Energy: 24 a guardian from T9, 360 free (still 15 guardians), Sundrop +24; an older save's extra energy is converted once (`eu`). Roulette: three fields of 90, steps 1 2 3 5 7 9 10 12 14 18 23 28 (the last three SVIP 4 / 5 / 6).
- Gacha: Wishwell 65 / 110 / 160 / 235 pulls (4,800 tickets), own returns, choices 340 / 690 / 830, Jackpot steps, ticket packs 45 ... 480 prisms; claims of a running rite are carried over (`wasAt`, `was`). 50 tickets a pull and the euro prices stay (euro prices: together with real payment).
- Cloud War: 96 points open a city (`cloudRules.openAt`), 1,320 Carnage a day. Star Talents: own highest levels, prerequisites and shape; points above a new highest level go into the next talents by themselves (`Talents.settle`). Rooms: skills open at 8 / 45 / 135 / 265-275 / 460 (560).
- Measured (sim, 30 days): light / half / full as before within the noise. A quick way to see every failing check in one run: a copy of test.mjs whose `vm.runInContext` and `assert` only log.

## Treasure Gallop, the second dungeon she plays herself (2026-12-28)
User: "so that they are not the same: there it was Rage. Here you simply collect chests, small and big, first blue, then golden or another colour, against the clock: the more you collected the better. No super rewards. And at the end a boss." `src/gallop.js`
(`Gallop`, UI below `GALLOP_UI`, functions `tgl*`, CSS `.tgl-*`), screen `gallop`, Level road Lv. 24, two rides a day (+ SVIP perk `realmFree`). Doors: the hall strip beside Guardian Hunt, Gameplay -> Challenge, Day Plan, Guide, Schedule.
- She rides HER OWN mount over a meadow and goes where the finger is (`tick`, pure rules; canvas only draws, the meadow is a CSS background): one minute, blue chests (crystals), golden (gold), violet (star shards).
  A chest opens only while she stands beside it (`opening`: blue 4-5 s, golden 8-10, violet 6-7; user: "22 chests are too many"), so a ride is about 8 chests and each is rich (`loot`): small = its colour, big
  winged = 2.5 times that and an item. ALL rewards are in the chests, paid when they open; what came out rises over them, the top bar counts it (no points any more).
- Everything on ONE meadow (user, same day: "the change of the picture is very abrupt; first you are drawn into it, then she is torn out ... let him come onto this very field out of an arch, she beats him and the chest stands in his place"): the time is up,
  warm light fills the stone arch of the painting, the boss walks out of it (`meet`, `fight` in the rules, drawn on the same canvas; no stage engine any more), she shoots by herself and may ride round him, his throw falls where she stood (shadow on
  the grass), she is never beaten, ~8 s. He gives nothing himself: he turns into light and ONE LAST BIG CHEST stands exactly there, opened the same way. Boss and last chest wait if she leaves or the page reloads (`S.gallop.boss`, `last`; `tglRide('boss' | 'chest')`).
  RULE: inside one adventure the scene does not change; whoever comes next walks into the same picture.
- APPROVED (user, same day: "leave it like this"): 8-10 s beside a golden chest is not boring; what she likes most is that chests fade away after a while, so one looks for them, remembers which has been there longest and hurries to it. Do not change times or lifetimes without her.
- The opening moment, chosen by the user after two rounds of pictures: a VIOLET ring lies on the grass around the chest, starts in front of us and fills, a small GOLDEN star runs ahead of it (it was lost on the yellow-green grass: white rim, breathing white light, two beams, sparks falling behind; on the far side it hops over the lid, so it is never hidden). The chest itself is what one looks at: it trembles, grows,
  light comes out from under the lid, nothing covers it. RULE: the sign of a progress never takes the eye away from the thing itself; no medallions over things ("very massive, heavy").
- Every mount works: a painted gallop where there is one (Silver Tabby), else the still picture rocks. Painted classes ride too.
- Pictures `chh-meadow`, `chh-chests` (three colours, small / big, closed / open, and below them the gate of the chest halls: one file, because the version may hold 511 files and now does), `scripts/build-chest-art.py`.
- FOUND: the boss of nearly every material dungeon was INVISIBLE since the fights came (trial guardians borrow a picture: use `art`, never the id: `stgFoeArt`). test.mjs now checks that every stage boss has its picture file.

## Fights on the whole screen, chat of normal size, Auto that can be switched off (2026-12-28)
User (four photos from her iPad): "the chat is toooooo big", "no such white strips at the top, and the icons better on the right", "the Auto button does not work, it is always on auto". Every hall (dungeons, EXP Forest, Challenge, material dungeons, chest halls, Cloud War, Sky Rally):
- No title, no cream frame: the hall reaches every edge. The foe's card stands left of the cross; on a phone both cards stand under it (`crawlSafe` in dungeon-crawl.js: reserved room in logical units). Bag and Upgrade hang one under the other below the foe's card (`--hb`), on a phone beside the cross.
- Auto off = she WAITS for the player: before, only the skills stopped and her arrows flew on. One tap on Attack (or on the foe) = the first ready skill or one arrow, a held Attack keeps shooting (`g.shoot`, `g.holdShot`). The round picture is grey and reads "Auto off". Never chosen yet = on for whoever has beaten a guardian.
- The chat's sizes were shares of the screen's width (letters of 40 px on a lying iPad): fixed sizes now, a card of at most 540 x 430 where the strip is. RULE: never size text in cqw without an upper limit; look at every room on a lying iPad.

## The chat is ONE window, the dock stands in the fight, no fake bosses (2026-12-28)
User: "the chat must always be the same window everywhere, from the main menu to every dungeon; people are used to writing in one place with the same buttons; not half the screen, a third"; "why not add the whole lower row while the boss is being beaten, she could change her clothes meanwhile"; "in Challenge her health must go down too, not by half, but so that one sees she can be hurt, at her own level: no fake bosses".
- Chat: `chatSheet()` has one form, 540 x 336 (94% of a phone), at the middle of the lower edge, on home, in every fight and in the Friends room (its Chat button slides the same window up; the full-page chat is gone). RULE: never a second size or place for it.
- `fightDock()` (bgfight.js) = the home dock in Guardian Hunt and Cloud War (the two fights that go on without her): Pet, Companion, Skin, Upgrade, Bag, Fashion, Forge; `go()` hands the fight over, the tag at the cross brings her back. It replaced the two icons Bag / Upgrade (no duplicates).
- `STRIKE_LEAST` (world.js): a blow that lands costs at least a share of her health whatever shield and defence she has (stage and chest halls 7.5 / 13%, war 6 / 11, guardians of her level 5 / 9, weaker ones by the 4th power of level / level), never below `STRIKE_KEEP` 40%, so it decides no fight.
  Measured at Lv. 720 and 882: Challenge 2-4% -> 19-24% lost, material dungeons 1-6 -> 21-34, chest halls 4 -> 15, own guardians ~45 as before, wins unchanged. Treasure Gallop's boss takes ~15% a hit too (a bar over her head).

## The hall of six arches: Solo Sanctum (2026-12-28)
User (photo of Solo Sanctum circled): "I went in, she killed something fast and that was it; Rage 30 and out, not right. Think of closed windows, five or six arches, the bosses jump out of them, not that huge; you choose which one, beat him, 23 Rage, run to the next; no time limit, until she has used her 100".
The old run there was a picture of a fight (1.7 s, nobody struck). `src/arches.js` (`Arches` = `Gallop` with its own numbers, functions `arc*`, CSS `.arc-*`), a gear hall with `arches: true` in realms.js; so far only Solo Sanctum.
- Six gates (the gates of the chest halls) around a quiet marble floor (`chh-arches`, `build-chest-art.py`, inside the version; `cover-castle-v2` left it for that). Every gate shows its Rage (18 ... 33, shuffled every run). A tap: she rides there on her mount, the boss jumps out,
  ~6 s, she loses health (kept for the whole run, never beaten), throws can be avoided. No clock.
- Every boss pays the same quarter of what one run paid before (`total`, `part`; first time twice, Merge as before), so small Rage first = five bosses, big first = four: a little choice of her own. Entry used with the first beaten boss; everything is paid at once. ~35 s a run.
- The gates stand all along the edges, against the flower walls (she drew it on a screenshot, same day): the middle of the floor stays free for the fight; the boss jumps out towards the middle (`spots`, `place`).
- SECOND LOOK, replaces the points above about choosing (user, same day: "not little coffins ... all turned to the middle, they must look at her and jump out at her"; "they jump out by themselves, in any order, she need not choose"; "no Rage written; doors of
  different colours, that shining space; one comes out, the door closes"; the two at the back closer together, "more like a half circle"): six ROUND portals in a half circle, each a slowly turning galaxy of its own colour. About a second after the last boss the next door
  (random) sends its boss at her (`next`, `land`); the boss chosen in the lobby is the first; wooden leaves close behind him. Five bosses always fill the 100 (`rages` 18-22 mixed), each pays a quarter of the old run = what a clever player got before. She only rides (finger) out of his shadow.
  The Rage bar stays on top. Pictures: `arc-side-*` (strongly turned), `arc-mid-*` (half turned), `arc-galaxy`; `build-arches-art.py` writes floor + gates into ONE file and `ARC_ART`. A second look (two golden wings meeting as an arch) was painted and not taken.
- Choosing a hall (user, same day: "first one chooses Guardian Hunt, Treasure Gallop or Solo Sanctum, then T2, T3; it must not throw me straight into it"): Treasure Gallop has the lobby of all halls now (`showGallop`, `.tgl-hall`: strip at the bottom, Proceed Now). RULE: a tap in the
  strip only shows that hall; nothing starts before Proceed Now. A new hall uses the same lobby.
- If she likes it: the other halls that still use the picture of a fight (`realmRunView`: Moonless Deep, Spirit Pet Haven, Starwoven, Wildtotem, Runebound, Mirage, Wildheart, Dawnmind, Wyrmsoul and the resource realms), each with its own floor and foes.
- The level of a locked hall stands on its red line in the strip, it no longer covers the name.

## Blossom Vow slid aside on the iPad (2026-12-28)
User photo: after "Invitation sent to Kael" the list, both gold buttons, the cross, "?" and the gift stood 118 px too far right (exactly half the message's width). Not reproducible in Chromium or WebKitGTK; the likely cause is the toast, centred by `translateX(-50%)`: when it goes, iPad Safari keeps the
layers above it moved. Toast, Herald and the online pill are centred by margins now, the two endless bobbing animations of that room are gone. RULE: a message over a room is never centred with a percentage transform.
- `portrait('reina')` shows her real face in what she wears (`reinaFaceUrl`, class `own`) everywhere; the old blonde elf only until it is cut out.
- Send the Oath: names inside their frames, no line through the note, the message stands under the countdown instead of on the title.

## Guardian Hunt lobby, tidied (2026-12-28)
User photo without words (Lv. 54, lying iPad): the sixth round button was cut, the flame lay on the Roulette's picture, names ended in "...", a green pill with a big lock lay over "Necklace Amulet". Fixed (CSS "Guardian Hunt, a tidy lobby"); the lobby never opens on a Try-out
already beaten today (`lobbyBest`): it lands on the hardest guardian she can fight now.

## Two Wings instead of Blossom Vow (2026-12-28)
User: the couple event becomes ours, once a week; the gifts are found in dungeons, "make sure there are enough of them"; she confirmed the trio Star Candy, Moon Tea, Festival Basket: "collect them in dungeons and give them to other players". Everything above about
Blossom Vow, roses, rings, boxes, oaths, the couple, partners of the other sex, the parade and two-day periods is outdated; code ids stay (`Vow`, `S.vow`, `src/vow.js`, gifts `rose` / `ring` / `box` / `crystal` / `lock`).
- Every Saturday (UTC), plus 28 and 29 Dec 2026 to try it out (`Vow.weekday`, `Vow.extra`). Any friend may be the pair, man or woman: friendship, never a wedding. On the other days the room shows the last ranking and says when it opens; found treats are kept.
- The first 20 FOUGHT dungeon wins of the day bring a treat: Star Candy every win, Moon Tea every 4th, Festival Basket at 10 and 20 (`dropEvery`, `vowDrop`, `vowWin`): Guardian Hunt, material dungeons, EXP Forest, chest and arch halls, Treasure Gallop. Sweeps bring none.
- Goals of the Day give only things that are used up. They gave furniture for one evening (Wing Chime, Firefly Jar, Melody Box); user: "every week three presents for the home just like that": RULE: nothing lasting comes as a sure weekly gift. Who already has one keeps it; where the three go now is her decision. The Aether Globe (Love Lock before) keeps its level and stats. No showpiece, no power prize for the ranking.
- Pictures are our own (the ChatGPT sheets she sent were only the idea): `art-source/vow/{bg,signs,treats,keepsakes}.webp`, `scripts/build-vow-art.py`. A new room whose bottom bar draws icons as CSS backgrounds: add its class to the list in `markSpot`, else the flame stands in the button's corner.
- Same day, user: "Aurora Crystal is like our currency, we cannot use it in other events": RULE: nothing in an event looks or is called like a currency (pearl, crystal, prism, gem). The Aurora Crystals are gone from the whole game (old ones became Moon Tea and Star Candy); the event, Friendship and
  Twin Mirage pay only the three treats; changing the pair costs one Moon Tea or 120 prisms. The Sky Pearl became the Wing Chime (hangs on the wall; id `pairpearl` stays). "Instead of roses, boxes of sweets and flowers we give Star Candy, Moon Tea, Festival Basket": the daily flowers for friends and
  neighbors are Star Candy too (code ids `flower` stay; ten free ones a day, apart from the pouch of Two Wings).

## The Evening Parade (2026-12-28)
User about the reference: after the ranking closes the best three pairs invite everybody, one sends wishes and gets small free materials; "ours need not be the same". Of the ideas shown to her she chose: "I like that lanterns fall
from the ship and you catch them", then "yes, build it, I will try to catch them". `src/parade.js` (`Parade` = how lanterns move, pure; functions `prd*`, CSS `.prd-*`), last tab of Two Wings (the paper birds are gone).
- Clock and contents in vow.js: `parade` 22:00-23:00 UTC on the day of the event (`paradeOn`, `paradeLeft`, `paradeNext`); on the try-out days (`Vow.extra`) open all day. 48 lanterns a day hold something (`paradeCap`, count = `S.vow.venue`),
  at most 6 of them the better thing of a golden one (`vg`): treats, ores, dust; shards, Wonder Cards, scrolls. After 48 they fall just for fun. About three minutes of catching. No prisms, no furniture, no currency-looking things.
- The three best pairs stand on the ship in the matching friendship outfits (hers too if she is among them); the ship is painted once with them (`prdShip`) and only that picture moves. Guests on the terrace are the server's AI adventurers, labelled AI,
  until the live server. A wish (three ready ones or own words, filtered) every 30 s shakes five lanterns down for everybody; guests wish too.
- Art `art-source/parade/` -> `parade-wide / -tall / -ship / -lanterns` (`scripts/build-parade-art.py`); chat preview: STORE.
- Proposed, not decided: Two Wings that the friend fills with feathers; what each treat gives at once to both; server against server; prizes of places 1-3 (EXP for the whole server next day, a champion's outfit for one week). Do not build before she says so.

## Festival Pier: the best pairs stand on the ship for a week (2026-12-28)
User about the parade ship: "this picture can stand like a trophy, first, second, third place, in pairs, for a week, like one of the places in the game ... whoever likes that wants to be up there again next week". A first version made it a background of the HOME
screen (World Map place): "why on the main screen? It has to be a platform of its own, without the icons". RULE: nothing of an event goes onto the home screen. Now a screen of its own, `pier` (`showPier`, end of parade.js): the very scene of the parade (`prdScene(quiet)`), nothing
falls, the ship with the three best pairs of the last closed ranking until the next one closes (`pierDay`, `pierNext`, `pierPairs`), she and the guests on the terrace, Congratulate / Best pairs / Two Wings. Doors: a pin with the little ship on the World Map, Two Wings -> Parade ->
"The winners on the ship". Her own pair from optional `S.vow.sh` {d, p, s} (kept by `settle` for places 1-3).
- DECIDED for the Saturday evening: NO table, NO birthday dinner; everything happens under the ship. Planned, not built: invitation letter in the name of the first pair, presents that fly up on small balloons, quiz (20 questions of 10 s; a pair: both right 2, one right 1, none 0, nothing
  is ever taken away; speed only decides a tie; the friend's answer shows after the time), a big surprise star everybody hits together, then the lanterns.
- The clothes of places 1 / 2 / 3 (chosen by the user from a picture; "no wings there, else it is too much of everything; just as you painted them at first"): gold feathers and sun / silver and sapphire / wine-rose with a feather train. On the ship (parade and pier) the three pairs wear them
  WITHOUT wings and weapons; nobody can buy them. A painted class = `<art>-look-win<1-3>` (`art-source/win/`, `build-win-art.py`; not in the looks lists, so never in Fashion), Reina = wardrobe dress `win1..3` with her own hair (`painted/win<n>.png`, `build-fitting-v2.py`). Only the
  standing picture exists: no riding, shooting or fight pictures, and the user wants no more: they are clothes for the ship only.
- How the pairs are named on the ship (she crossed out the ivory name plates, then also the medals: "I don't like these frames; ugly on this disgusting white ground; put it on the pedestal"): the numerals 1 / 2 / 3 are golden sculptures PAINTED into both ships, the names are carved into the marble of the pedestal
  (`PRD_SHIP.name`, not on a phone). RULE: captions inside a scene belong to the scene (carved, sculpted, painted); no plates, pills or frames on a white ground over a painting.
- Two ships (user: "lying everything fits, upright it is cut off a lot"): `PRD_SHIP` long (lying) and short (`parade-shiptall`, upright and phone), each with its own spots; the ship is ALWAYS seen whole, also while it sails.
- Decided by the user: 1 gold, 2 sapphire, 3 a quiet wine-rose with a TRAIN OF FEATHERS (`win*-3`). On the way refused: rose / amethyst / turquoise in other cuts ("they suit clothes that are sold": keep for a shop, `generated-images/wings-third.png`), the sapphire outfit merely recoloured ("you did not draw in the style, you only
  changed the colour"). RULE: "in the style of X" = the same family with its OWN cut, never a recolour; a lower place never outshines a higher one. These clothes are only for the ship ("title clothes"): never draw them for riding, fights or walking about. The copper-green third row was
  put away as the Thanksgiving costume (`art-source/thanksgiving/`). CONFIRMED (she circled all six copper-green figures and wrote "Thanksgiving"): the whole third row, all six classes, becomes the Thanksgiving costume; `Season.events` has no Thanksgiving yet (autumn ends 14 Oct, Halloween 2 Nov, Black Friday from 24 Nov): add one in November. She also wants the look of the friendship outfits Lantern Promise (ivory, lilac, gold) and Blossom Picnic (green, pink) for EASTER costumes.
- Wanted by her: every event must also sell something, cheaper and dearer, for prisms and for euros, also for those who always want the first place. Offer proposed (treat packs EUR 4.49 / 17.99 / 64.99, the last without a limit), not decided: her yes first.

## The Festival Quiz (2026-12-28)
Shown as a picture first ("yes, I like it, but the names a little bigger"). `src/festquiz.js` (`FestQuiz` rules, pure; functions `fq*`, CSS `.fq-*`), part of the Evening Parade on the same terrace: at 22:10 server time (on the try-out days every ten minutes)
lanterns pause, the ship rises and a silk banner hangs from it, she and her friend stand in front, three wooden boards are the answers. 20 questions x 10 s + 3 s with the right answer; both right 2, one right 1, nobody 0, nothing is ever taken away;
time only breaks a tie; the last tap counts; her friend's answer is seen after the time. The clock decides everything (`at`), so all see the same question. Four questions show a picture of ours (mounts, sea animals), the rest come from `Quiz.bank`.
- Ten answers or more = presents (ores, treats), the best three pairs more, once a day, by mail if she left (`fqLate`). No prisms, no furniture. Nobody chosen = the guest beside her plays with her. Other pairs are simulated, labelled AI. Save `S.vow.fq`, `fd`.
- The white plates are gone from the whole festival (parade, pier, phone too): words are cream Georgia letters with a plum edge on the sky; only buttons keep a ground. Names over people 18 px (phone 15), carved names bigger; no AI pair carries her own name (`Vow.other`).
- Still planned for the evening, not built: invitation letter, presents on balloons, the big surprise star.
- The home icon of Two Wings reads "Two Wings" (2026-12-29, it was shortened to "Wings" and the user could not find the event). RULE: a home icon is shortened only when the short word still is the name she knows; in chat use the word that stands on the screen.
- Festival Quiz after her first try (2026-12-29: "I do not even manage to read them, let alone answer and think"; "one cannot see whether the chosen answer is lit"): 20 s a question + 5 s with the right answer (~8 minutes; try-out days every 15 minutes), bigger letters. The chosen
  board shines gold, grows a little and says "Your answer", the other two go dark. RULE: a choice must be seen at a glance: the chosen thing gets brighter AND the others step back.
- ONE quiz a day (2026-12-29, user: "every 15 minutes, how many is that, sit and answer all day long?", "I do not see that there is a quiz"): Saturday 22:10; on a try-out day she begins it herself once (`FestQuiz.begin`, `S.vow.fs`, `own`). The Parade page is the ship picture with the
  winners (tap = Festival Pier, `prdPort`) and two doors: Catch lanterns | Festival Quiz. Buttons of the festival are PAINTED SIGNS (`.fst-b` winged, `.plum`; `.fst-s` slim; art `signs.webp`), words are letters. RULE (said for the third time): no pale pills, no white plates over a painting;
  a new button in a painted scene is a painted thing of that scene.
- Picture questions of the Festival Quiz ask "What is this?" (a crab does not swim); the picture stands inside the silk beside the words, never over the flowers (`.fq-t.pic`).
- One evening, one door (2026-12-29, user: "the quiz is a part of the parade, the lanterns too, all together"): the Parade page has ONE sign "To the parade", no small print ("who cares how many lamps; what you caught is yours"); on a try-out day the quiz starts by itself a minute after
  she has come. RULE: words and pictures stand in the true middle of their painted board (measure the plank in the picture, not the whole sign: banner 42-88%, answer boards 42-88%, signs 38-84% of the height).

## The evening of Two Wings: 25 minutes, and the pinatas (2026-12-29)
User: "an hour is too long, nobody only catches lanterns"; "those paper things that people beat on a holiday, the biggest at the end; with one's own weapon; they can follow the holidays: a tree and a penguin for New Year, a bunny, dragons for the Lunar New Year, a bat for Halloween, ice
cream in summer". Server time, all before Cloud War (19:00): ranking closes 18:00 and the first pair writes a letter to everybody (`vowInvitation`, 5 Pet Treats); 18:15 the ship comes flying in, the pairs greet; 18:18 lanterns; 18:22 Festival Quiz; 18:31 pinatas; 18:40 over. Older times above are outdated.
- `src/pinata.js` (`Pinata` rules, pure; functions `pn*`, CSS `.pn-box`): five small ones and a big one hang from the ship one after another. A tap (or a resting finger) = a blow with the own weapon's light; every blow counts the same for everybody; the guests strike too and are through
  alone in ~4.5 minutes. When one bursts, everybody who struck it twice gets a present (used-up things, once a day). No numbers, no health bar: its inner light grows. Save `S.vow.pn`, `ps`.
- Ten seasons (`Pinata.seasons`, 4-7 Saturdays each, 52 in all; user: "every month and a half, so that they do not become boring"): Christmas and New Year 1 Dec, Lunar New Year 8 Jan (dragons), Carnival 8 Feb (= the painted `party` set), Easter 8 Mar (the bunny is painted already:
  `art-source/pinata/bunny-for-easter.webp`), garden 19 Apr, summer sea 1 Jun, ice cream and sweets 16 Jul, harvest 1 Sep, Halloween 8 Oct (bat, friendly zombie), autumn lights 3 Nov. NOT PAINTED YET = the party set hangs there; paint each one before its first day (next: `lunar`, before 8 Jan
  2027): a 3 x 2 sheet of small ones + the big one in the style of `art-source/pinata/`, `scripts/build-pinata-art.py` (SETS, HOME), rows in `sets`, `big`. Santa hangs every Saturday of the winter, right before the tree (`star`).
- The same toys as decorations for her home: `Yard.sets.paper` "Piñatas", twelve pieces for the wall, Moon Pearls. New seasons may add their own.
- Treats for money too (user: "for prisms AND for euros, both; somebody has no time, or always wants the first place"): Gift Balloon has two signs, For prisms (as before) | For euros (`Vow.euros`: 4.49 / 9.49 / 16.99 / 48.99, treats only, no limit; test purchase, payment not connected).
- Idea of hers for next year, not built, she was half joking: from the beginning of November one big Christmas tree for the whole server; everybody finds a toy during that time and hangs it on it, so it fills up until New Year. Bring it up in October 2027 (it could grow out of the
  holiday fair, `holiday.js`). The five fish of the month are an open question too.
- Piñatas after her first look (2026-12-29: "when it is beaten there must be animation, numbers, sparkling, or it is a bit boring"): every blow of hers = a star of light, a flash, paper strips, a swing and HER own count of blows as a golden number, every tenth a word (Bam! Pow!). A toy hangs there WHOLE and tears
  open at a quarter, half and three quarters (`pnSkin`; sweets show and fall). A new season therefore needs FOUR paintings: `<set>.webp`, `<set>-torn.webp` (an edit of the same sheet, everything exactly in place), `<set>-big.webp`, `<set>-broken.webp`. The big one of `party` is a plain YELLOW FIVE-POINTED star
  (hers: "ordinary, traditional; it goes with the carnival"), the bunny waits for Easter, Santa is the ROUND one without legs (her sketch with boots was only meant roughly: "I like your round one better"). At home they are small (6-8% of the room, the big two 12%) and cost 4,800 / 5,600 / 9,000 pearls ("2,400 is almost nothing, make them dearer").
- The piñatas for the home are sold for Moon Pearls OR prisms (user 2026-12-29: "one can add prisms too"; not for euros): `Yard.sets.paper.alt` 100 = one prism for so many pearls (48 / 56 / 90, the set 541); `Yard.buy / buyWhy / setPrice / setBuy(..., pay)`.
- She allows deleting old, repainted pictures nobody needs (never clothes or icons that may be wanted again). In the artifact's asset store everything not named in the current `pack-store.js` is such an old version.

## Faces in the fight, the strip under every room (2026-12-29)
Two photos of hers from Challenge without words. The foe's round picture showed the Honeythorn King's legs: `FOE_FACE` (dungeon-crawl.js) now has the face of every guardian (a new boss picture needs its row: middle x, y and width in shares). The hero's card shows her real face (`reinaHudFace`), not the old elf.
The strip at the bottom: on her iPad `<body>` ends 10-20 px above the page's end (home indicator), so a sharp piece of the garden stood under every room and under result windows. The page itself is the soft garden now (`--soft-garden`, a tiny blurred picture instead of a filter); `.wr-end` and dialog veils reach 40 px lower. Controls still end with `<body>`, above the indicator.

## Challenge goes on by itself (2026-12-29)
User: "Explore starts it, then she goes on to the next stage by herself, no window and no Explore again; the more stages the better, until the bosses are stronger than she is; up to that point one should always stand on the last rung she can reach." `stgStart(..., chain)` in stagefight.js: 1.9 s after a boss has fallen the next stage begins in the same hall
(`stgMore`), the number of the stage and what the last one brought stand as letters at the top (`.stg-cap`). It stops when the next stage needs more power than she has (she never plays a fight she must lose), when the three replays of the day are done, or with the cross; then ONE window: "N stages cleared!", 1-6 → 2-8, the sum, "Stage 2-9 needs power ..., you have ...", Upgrade | Map.

## The chat is wider (2026-12-29)
She outlined on two photos how wide the chat should be: window 732 px (was 540; same place, height and form everywhere), the line in a fight 688 px (was 488; narrower only where there is no room). While the window is open the line under it is hidden (its text shone through). Older numbers above (540, 488) are outdated.

## Glass Friends (2026-12-29)
User sent an advert of a colour sorting game: "Emilio would like such a mini game too ... put it into the mini games, but with our own ideas". Only the thought of pouring colours is taken. `src/glassfriends.js` (`GlassFriends` rules, pure; UI below `GLASS_UI`,
functions `gfr*`, CSS `.gfr-*`), screen `glass`, Mini Games tile. A glass baby animal with wings sleeps on a pedestal; a vase that holds ONE colour flies over, pours itself into the animal and comes back EMPTY; full to the brim it wakes, hops and flies away. 24 friends
(one a level, page "Friends"), then they come to visit again. No clock, nothing can be lost: step back without end, hint (glove), one more vase a level. Levels are the same for everybody (`deal(n)`, always solvable, `solve`); the level being played is kept (`S.glass.run`).
Two rewarded levels a day (`runTake('glass')`), a chest every 5th level.
- Everything is painted on one canvas; it stands still (no frames) when nothing moves. Glass = light and shade cut out of a painting on flat grey (`scripts/build-glass-art.py`, sources `art-source/pour/`), so any colour shines through; a tilted vase keeps its surface level (`gfrLevels`, `gfrTilt`).
  A new friend: glass on #808080 + the same alive, six to a sheet, a name in `friends`, the numbers the builder prints into `GFR_META`.
- FLOWERS INSTEAD OF VASES (same day, user: "perhaps no bottles at all? It looks quite the same as the others"; chosen from three pictures: flowers, wings of feathers, fireflies): glass flowers with nectar grow in hanging window boxes; a flower bends on
  its stem and pours into its neighbour (`gfrPourAt`, `gfrStem`: the stem follows the cup, also into the other row); a flower of one colour is emptied by a hummingbird that carries one big drop to the friend (`gfrFeedDraw`, `GFR_FEED`, `gfrBird`, four wing beats).
  Three kinds (tulip, bellflower, poppy), the slim tulip where there are many. Rules, levels and save are unchanged, the code still says "vase". Art `flowers / garden / bird / cover.webp` -> `glass-flowers`, `glass-box`, `glass-leaves`, `glass-bird`. Notes above about flying vases are outdated.
- FIREFLIES take turns with the flowers (same day, user: "fireflies are good too, we can use that idea, one can also change; the dolphin, the koala and the other animals are drawn very beautifully"): `level(n).fly` = every other three levels (4-6, 10-12 ...).
  Golden lanterns on a beam, four round fireflies of nine colours in each; they fly over in an arc (`gfrFlyOver`), four of one colour fly into the friend and turn into light (`gfrFlyHome`, times `GFR_FLY`). Same rules, levels and save. Art `flies-1/2.webp` (resting / flying),
  `lanterns.webp` -> `glass-flies`, `glass-lanterns`, `glass-shelf` (beam). A third look (golden wings of feathers) was painted as a picture and not chosen.
- Touch and light (same day, user: "sometimes I press and it is chosen, sometimes not; when chosen it must light up, always"): the picture's time can lie before the tap, so the light of a chosen one was never drawn and the next tap let it go; now a choice always
  redraws (`selAt`). The NEAREST flower takes a tap (`gfrAt`), an accidental second tap within 300 ms does not let go, no tap waits: rules move at once, only the picture of a move with busy flowers follows (`gfr.wait`, `gfrStart`). Chosen = white and golden outline
  (`gfrRimMake`, `gfrRim`), light behind, a little bigger. Step back / new flower work at any moment (`gfrSettle`). RULE for every canvas game: after a tap compare times with `performance.now()`, never let the first picture decide that nothing moves.
- WINGS are the third look, and from level 19 on it gets harder (same day, user: "one can add the wings too, original"; "I would like to give him something more difficult"). `L.kind` 0 flowers, 1 fireflies, 2 feathers in golden wing frames (`GlassFriends.looks`, then every three levels in turn; levels 7-9
  and 19-21 are wings). The four feathers of a frame are grey pictures dyed at run time (`gfr.dye`, atlas `glass-wings`: 3 kinds x frame + four feathers; `build-glass-art.py wings`), they fly over one by one. Harder: `mist` = lower colours are grey with "?" and show when they come to the top, seen stays seen
  (`g.h`, `look`), `tight` = a single empty one; from about level 32 both. All levels stay solvable, nothing can be lost. A kept run that no longer fits its level is left out, never the levels done. The art flag is per visit now (`gfrArtOk = false` in showGlass): a layout before the pictures of the next look broke the flowers.

## Dragon Merge, twelve steps (2026-12-29)
User: "Emilio gets to the 10th without trouble; he would like something harder. Perhaps 11, 12: on the 10th he is born, on the 11th he grows"; pictures shown first, "yes, let us try". REPLACES the notes above that say ten eggs, egg 10 = the finale, and the open question about an 11th egg.
- SECOND LOOK, same day (user: "10, 11, 12 look the same; the point of this game is that every one has its own contrast: violet, red, orange, many-coloured; else you get mixed up"): RULE: no two steps share a colour. 10 = Midnight egg
  (almost black, silver), 11 = Golden egg (cracked), 12 = the dragon hatches: finale and the ONLY win (`MERGE_BORN` 11, counted from 0). She liked two dragons, so they take turns (`mergeDragonPick`, localStorage `wow-merge-dragon`): the
  emerald one and the white-gold serpent (atlas cell 13, `b.v`). A ruby dragon was refused ("red blurs on violet"). Reaching 10 / 11 / 12 adds 500 / 750 / 1,000 gold (`mergeReward`, `MERGE_RICH` 9), also when the nest then overflows ("So close!").
- Drops `MERGE_DROP_STEPS` 3-4 from the Rainbow crystal, 4-5 with the Midnight egg, 4-6 with the Golden one; two 9s, two Midnight and two Golden eggs that lie apart find each other (`mergeCall`, `MERGE_TWIN`), a third one lies down again.
- SIZES START ANEW AT STEP 10 (same day, her idea, remembered from a game: "always smaller and they become dots, on a phone tiny; the main thing is that they are beautiful and every level is a wow"): 1-9 grow 22 ... 75, the Midnight egg packs itself together to 38 (`MERGE_SHRINK_S`), Golden egg 54,
  dragon 78. So the nest is free again just when it was full, and more steps could follow without smaller eggs. Careless bot (half of the drops at random): lying 5 of 7 runs won, upright 5 of 5. All small (20 ... 76) had been too easy (18 of 18).
- Atlas 4 x 4: `build-merge-eggs.py` (`eggs-89`, `eggs-1011`, `dragon-emerald`, `dragons.webp`) prints `MERGE_EGG_BODY` (13 rows); the step row has twelve places (sideways 2 x 6). Kept nests validate up to kind 11.
- FOURTEEN STEPS (same day, user: "of course, let us add them; perhaps it stays unfinished, but it is interesting when there is still somewhere to go"; REPLACES "twelve", the two dragons in turn, `mergeDragonPick`, cell 13 as a second look): 12 = Emerald Dragon
  hatches: from here on the run is a WIN (`MERGE_BORN`), big words "You won! Can you go higher?" and the game goes on; 13 = Blossom Dragon (raspberry and snow white, flying), 14 = the white-gold Celestial Dragon, the finale. Radii from step 10: 38, 52, 74, 97, 112. Each dragon pays more
  (+1,000 / 1,500 / 2,500 gold). Careless bot: lying it reaches 12 in 15 of 18 runs, 14 in 5; upright 14 always, ~250 drops. Refused by me: a blue storm dragon (sat like the emerald one).
- Noted, not changed: the AI scores of the event ranking and the Hall (1,500-6,000) are from the time of eight eggs; whoever reaches step 10 has 40,000 and more.

## Skyling Rush: six worlds (2026-12-29)
Her son's favourite game ("of all games he picks this one; second the dragon eggs, third the cars"). Five worlds shown as pictures on the real screen, "of course, the more worlds the better". `Swarm.worlds` (swarm.js): Flower Road (the old one), Sweet Land, Warm Sea,
Lantern Forest, Snowy Peaks, Dragon Mountain; a new one every `worldEvery` 3 levels, then round again. Lobby tab "Worlds": Journey (by level) or any world already open (`swChoice`, localStorage `wow-sw-world`; level numbers go on). `Swarm.level(n, w)`.
- Every world has one surprise of its own (`own`, every other hazard): `jelly` throws all over a gap (beside it one falls), `wave` washes in from a side + `crab`, `fork` (a tree: coins on one way, spring mushroom + friends on the other; the way once chosen stays), `ice` (the crowd slides) with snowballs,
  `vent` (three fires one after another). `b.air` = flying, nothing can hurt them. A simple pilot clears levels 1-20 in every world.
- Art (image model, 1920 x 2880 and 1536): `art-source/swarm/worlds/` -> `scripts/build-swarm-worlds.py [paths|skies|castles|props|cards]` (after build-swarm-art.py: the garden road is repainted too, twice as sharp). `endless()` finds the overlap where a road repeats best. Widths of the roads `SW_PATH`,
  wood of bridges `SW_WOOD`. A new world: road, sky, castle, castle won, a row in `worlds`, both tables, W in the builder.

## Cloud War can be won by a weak hero too (2026-12-29)
User photo without words: Lv. 68, "Retreat", a blue guard with 12.4M health, one blow took 18,716 of her 18,208. Defenders stood at the SERVER's level, so a hero behind it had no chance at all (leaving the hall won the same fight by the background clock).
Now a defender meets her at the level of her own power (`WonderScale.levelFor(power, server level)`, never above the server) and tires along its fight clock (`foeTire`); `cloudFightSecs` still makes her need up to four times as long (guard 3 min, golden boss 5). Measured: Lv. 35 / 68 / 150
in starting gear on a 60-day server win every fight (lowest health 40%), strong heroes exactly as before. The Sky Rally boss strikes her at that level too. RULE: a foe that belongs to the server takes the hero's own strength for its blows; slower is fine, hopeless is not.

## Halls: nothing lies on anything, no sharp strip below (2026-12-29)
Two photos without words (Treasure Gallop, Guardian Hunt, upright iPad). The page is ~20 px longer than `<body>` there and the old sharp garden (`.world-depth`) showed as a strip: it is `--soft-garden` everywhere now, and under the halls (`.rl-v2`, upright) the page goes on in
their last colour. Hall strip: tag top left, name, count bottom right; a locked hall has its level under the name. `SCR_ANY` = elements whose own CSS size holds on every device. The Forgotten Realm card showed Lv. 200; it takes the level of its rank now.

## Treasure Gallop's entrance like Guardian Hunt (2026-12-29)
User: "a picture like that one for the dungeon with the chests too: which rewards; it stands by levels as well, and a boss comes at the end". `showGallop`: a painting of its own (`gallop-hub`, `art-source/realms/gallop-hub.webp`, chat preview: STORE; also the card in the strip), the boss who
comes in the NEXT ride with T and name, the rewards of his chest at the right, tiers T1-T31, three chest cards with what small and big ones hold (`tglLoot` = all of it), Mount at the left. The tier decides which boss comes (`tglFoeId(next, tier)`) and how much the chests hold (`tglLv`: her own tier = her level,
so nothing changed there; a lower one = the last level of that tier); the ride keeps it in optional `S.gallop.tr`. Higher tiers can be looked at. RULE: every hall has this entrance: boss, level, rewards, tiers, one button.

## Pet Siege arena, Secret Shop, the strip under every room (2026-12-29)
Two photos with circles, no words. Pet Siege: the white plates on the pedestals are gone (health = a small gold-rimmed bar on the pedestal, name = painted letters under it, only the castellan has a title), the arena painting is square now (1920 x 1920, `onestyle/comp-siege-hall.webp`), so no sand-coloured strips
at the sides; flames of `.ico-bar` buttons sit on the picture (`markSpot` measures `w-i` too). Secret Shop: "Exchange, vouchers and stardust" was squashed (a flex child without `flex:none`: Safari shrinks it), rows are one 560 px column, counts are ivory chips.
The strip below `<body>` on her iPad (~20 px): `footTone()` (marks.js) puts `#pageFoot` there in the colour the room ends with; a room that ends with a painting may say its own (`--foot-tone`). RULE: children of a scrolling flex column get `flex:none`.
- Same day, user: "these white plates: you have painted signs already, use what we have instead of inventing new ones each time, else it becomes a jumble; write the names lower, not on the pedestals; the buttons below are hard to see, some glow or a softer ground". Names of the arena and of the castles on
  the map stand on the slim wooden sign of the parade (`--fplq`, set by `vowArtVars()`), under the pedestals; the ground under the siege's bottom bar is soft and pale, its pictures have the white light of the home icons. RULE: a caption on a painting = `--fplq` (slim) or `--fsign` (winged); no new kind of plate.

## Bag pictures read by name; Cloud War's Modes in the bar (2026-12-29)
Two photos. The atlas `comp-bag-items` was read by an item's place in `bagItems`; since the EXP potions joined that list (2026-12-14) Wish Ticket, Pet Egg, Seal Satchel and Star Shard Pouch showed other pictures everywhere. `BAG_CELLS` (gear-ui.js) names the sixteen cells; test.mjs fails when an item has no picture of its own.
War Modes and Sanctums floated over the names of the cities: they stand in the map's bottom bar ("Modes", "Sanctums"). Cloud Shop: two short lines, wares in full colour, the price red when tokens are missing, "n left". RULE: nothing floats over a map that can be moved.

## Cloud Shop = a picture and its price; War Modes in few words (2026-12-29)
User: "there is only a picture and what it costs, and above all how much you have; nobody needs the text; if you cannot buy, it simply says not enough; we write for grown-ups". `cloudShopShow` (CSS `.cls-*`): her tokens big on top, tiles with picture + price (green / red), nothing else;
a tap = the ware's small card (`cloudWare`: name, one line, Buy), its cross goes back to the shop; Carnage Flask the same. No greyed-out wares, no "need N more". RULE for shops: balance big, picture, price; the refusal is one short message. The other shops still have their names and limits: ask her before changing them all.
War Modes: name, "3 factions · This week", goal, gifts, five signs with the number of factions. Messages (`toast`) go INTO an open pop-up (`toastHome`): before they stood blurred behind it, everywhere.

## Day Plan: one family of pictures in the rows (2026-12-29)
Three photos with the left column circled, no words: boar, lion, tent, hourglass were cut off, some pictures lay on white, others showed an empty place. Now Daily, Missed and Timed take them from one painted atlas `mustdo-rows` (`MU_CELLS`, `muPic` in mustdo.js; `art-source/mustdo/rows-a|b|c.png`,
`scripts/build-mustdo-rows.py`): one whole thing per picture, same light, same size, inset with a thin gold rim; a material dungeon shows its material on the pedestal. RULE for every list with pictures: one family, the whole thing in the frame, never `object-fit:cover` over a figure, never an empty place.
A new row in `MustDo.rows` / `timed`: paint one more cell (free cells: none, add a row to the atlas). The colour tags (Gear, Honor ...) are gone, numbers of missed gifts stand under the picture in dark ink, windows already over are solid instead of see-through.

## The call: a timed event has started (2026-12-29)
User: "nobody ever looks at the daily; a big window with Enter must come out through everything I am doing, stay about 10 seconds, not interrupt; if I come 15 minutes later it is still on, so it must call me; what is on now must stand on the main screen". REPLACES the slim Herald banner. End of `src/schedule.js`
(functions `call*`, CSS `.evc` = the card, `.city-now` / `.evn` = home): when Cloud War, Sky Rally, the evening Gathering, Guild Beast Rally, the Parade, the Festival Quiz, Moonlit Fishing or the Forgotten Realm starts, a big card comes over any screen, fights too, with Enter and a bar that runs out in 10 s. Coming into the game (or
back after 3 minutes) = called once more to everything that is on and not visited yet; whoever has been there is not called again. Not during the beginner tips, not in games held by a finger (`CALL_WAIT`, afterwards), never for what is locked or already done (`callDone`). On home the running events (up to three) stand in the sky in golden light with
the time left; AI adventurers then keep to the near islands (`callNow`). A new timed event: `CALL_ART` + its row in `Schedule.today`. RULE: nobody makes himself a timetable; the game says what can be done now.
Treasure Gallop's entrance is exactly like every hall (same day): four boss cards (she picks who comes, `tglPick`, `S.gallop.bs`), rewards at the right, everything else behind "?"; no chest cards, no mount, no rider in the picture.

## Home down to the glass (2026-12-29)
Photo of the lying iPad without words: the painting of home broke off in a hard line ~40 px above the glass and the game's side shadow ended in a step. The scene canvas is `position:fixed` and goes on below the page (`sc.E`, live.js; where the painting is too short
its last strip is mirrored), all geometry still uses the hud's height. The side shadow is part of `body::after`'s picture (`--stl`, `--str`), not a `box-shadow` of `#stage`. The Parade / Quiz have their own icon, the ship (`parade-shiptall`), so Two Wings does not stand on home twice.

## Running events stand in the right column (2026-12-29)
User: "where did the other bots go? there were 4 platforms ... the event has to be added on the right where Games is, and not stressed so much". REPLACES the big golden icons in the sky (`callHome`, `.evn`, `callNow`): all four islands are always taken; what is on now is an ordinary
icon after Cloud War with the time left in green (`callSide`, schedule.js; `.evr`, `data-evt`). Cloud War and Fishing only get the time; Rally and Moonpool / Ball leave the left side while they stand on the right (`ev-rally`, `ev-gather`). RULE: never take a place away from the players on the islands for something else; no golden glow on home.
The call's card is narrow and in the middle (same day, she drew its size on a photo): then "still too much empty space": 244 x ~145 px for one event, no "Now on!", picture + name + time side by side, Enter below; several events = small rows (CSS `.evc`).

## No white plates in the Pets room, the golden wing bar (2026-12-29)
She crossed out the pale bottom strip of Gallery, then: "these white platforms in the gallery again, get rid of them too". REPLACES the rule of 2026-12-26 "words that would lie on a painting stand on a small ivory plate" for good. All eight pages of Pets: words are letters on the painting (ivory with a plum
edge, like the captions of home), side buttons are free painted `wico` pictures, empty places are glass with a gold rim, unchosen tabs dusk violet, chosen ones gold; on a lying iPad a soft evening haze without any edge stands behind the words. No second doors (Badge beside the pet, the Deploy / Aura strip are gone).
Bottom bar = `wingBar()` + class `wing-bar` (gear-ui.js, CSS "The golden wing bar"): the wings of the home dock, buttons side by side in the middle, the open page bigger and in light; pictures `<span class="wb-ic">` + `wico` (with `denPlain`). Other rooms with the pale strip (Bag, Forge, Gameplay, Companion ...) take the same bar next.

The halls' line of entries reads the same everywhere: "Entries: 2/2" without the rhombus, 18 px, with air above and below (2026-12-29, she circled it in Treasure Gallop).

Wing bar, second look (same day, she: "reads badly, words hard to see; a plain white field inside, not so much moulding, and bigger"): `dock-tip-plain` / `dock-band-plain` (`build-dock.py`): the gold outline of the wings with an even ivory field, no feathers; 92 px high (phone 72), words 20 px dark brown (phone 15). The home dock still has feathers: asked her.

## The kit of plates (2026-12-29)
She about the stats hanging free on the painting: "not take the ground away, but give them a beautiful one, not white rectangles or ovals; our game is beautiful. Do not draw many different ones: draw a few, use the same everywhere, only fitted in size." REPLACES "words are letters on the painting" above (only captions of free pictures stay letters).
TWO plates for the whole game (`scripts/build-kit.py`, `--kit-frame`, `--kit-bar` set by `roomArtVars`, CSS "The two plates of the game"): `.kit-plate` = golden frame with winged corners and an ivory field, nine-slice, for everything that is read (dark brown text, no shadow); `.kit-tag` = the slim wing bar for one name or number (`--ph` height).
RULE: no other panel is drawn or styled; a room gets these two. What belongs together (name, stats, cost, button) stands in ONE plate. Pets are done (`.den-plate`); the other rooms follow.
Wing bar and home dock (also in fights): plain field, higher plate (112 px, phone 84; home `--wdh` 10.4cqh), pictures keep their size; picture, flame and word stand inside the rim with air. Pale pictures on an ivory plate are lost: Pet, Companion, Skin repainted in deep colours (`art-source/ui/dock-*.png`). RULE: a picture for a plate has strong colours and a dark outline.

## Wayfarer Quests and all halls on the two plates (2026-12-29)
Two photos of hers without words (Wayfarer Quests, Guardian Hunt), done like Pets. Every hall (`.rl-v2`: Guardian Hunt, gear halls, resource realms, Treasure Gallop, Solo Sanctum, Forgotten Realm): boss name and level on the slim wing bar, balances on small ones, Rewards and
everything to choose in golden frames, captions of the free pictures at the left are letters, no pale blue below (the hall's own painting goes on). The Rewards column scrolls inside its frame. Wayfarer Quests: one frame (chests and tasks) and ONE wing bar Silver | Gold | Diamond | Shop
instead of two rows of buttons; the Titans' three pages have the wing bar too (Shrine | Tomb | Realm). Side buttons are one word (Boss, Loot, Log, Prizes, Damage, Chest). CSS "Halls on the two plates", "Wayfarer Quests on one plate" (end of `stage.css`).
Bounty (Wayfarer Quests) was wider than the other rooms on a lying iPad (user: "squashed out to the sides; a shop needs no such width"): stage `min(100%,86dvh)` like Hunting, its frame at most 680 px, the shop's frame only as high as its goods. Gear Hunt and Limited Editions had the same fault and got the same width.
RULE: a new screen gets this stage width (measure `#stage` at 1376 x 946: 814 px); only maps, Pets, Companion, the upgrade rooms, Upgrade Hall and the album are wider.

## The islands of Whisperwood Grove in clear light (2026-12-29)
User (four islands circled): "well painted, but they melt into the background, it is motley; make them a little brighter". The grove's island is its own painting now (`art-source/places/isle-grove.png`, 2880 x 2160: the same island, cream stone, fresh moss) with a soft light around it (`grove()` in `build-isles.py`).
The background was not touched. RULE: what people stand on is lighter than the scene behind it.
Amberwatch Fortress the same day (user: "yes, in colours in which they are seen; it is very important that a player is seen on the main screen"): white marble, fresh grass, crimson and golden leaves, slate rocks (`isle-fortress.png`, `bright()` in build-isles.py). Behind everybody who stands on an island there is a faint white light (`scFlyers`, .3), in all five places.

## One look for every room: kit.js and the list (2026-12-29)
User: "the game must be in one style: if you choose a beautiful plate with wings, use it everywhere; every page I open is made its own way, that is not good. And simple: nobody reads, he only presses Upgrade; the more one SEES what to do, the better." REPLACES asking her room by room.
- `src/kit.js` `kitPass()` (after every redraw): the bottom bar of whatever room is open becomes the golden wing bar (picture, one short word, open page in light). A new room only draws a bar with a class of `KIT_BARS`; short names `KIT_NAME`, pictures `KIT_PIC`. No other bar look.
- CSS "One look for every room" (end of `stage.css`): `FR` = what a room is read and pressed on: golden frame; `CD` = rows and small cards: ivory, thin gold rim; `TB` = tabs: ivory, open one gold; `WL` = balances on small wings; `AL` = second buttons ivory with a gold rim. No blue, white or lilac grounds between the rooms any more
  (Fashion's violet panels too). A new room adds its class to these lists and styles no ground itself.
- Less to read: explanatory lines gone in Gameplay's head and the Forge; in the upgrade rooms the frame is only as big as its contents, with bigger numbers and a big Upgrade button. Forge's stats stand under the buttons on a lying iPad.
- Not done yet: pop-ups (they share one card already), Star Talents, Star Rites tiers, Crown Boutique cards, Titan Shrine / Tomb.

## One frame a page (2026-12-29)
Photo of the Bag with the cream strip around Convert / Devour / Sort crossed out: "one big frame with the contents is good; below it a beautiful frame; the plain one in between, white from left to right, is for nothing". Now every room has ONE golden frame (tabs, contents, buttons) and under it the golden
wing bar, nothing in between. `KIT_ONE` + `kitFrame()` in kit.js move the parts of a room into `div.kit-one`; CSS block "ONE FRAME A PAGE" (end of `stage.css`): tabs are words (the open one gold), rows are parted by a thin gold line, no element inside has a ground of its own, names stand on the slim wings.
- On a lying iPad the figure stands on the left, the frame on the right (upgrade rooms, companions, Crown Set). Starform, Starmask and Wonder Bloom: their painting is the whole room (`--fmbg`), not a picture beside the frame.
- A new room: one row in `KIT_ONE` with its parts; never a second panel, strip or toolbar. Still in the old look: Star Talents, Titan Tomb, the other pages of Star Rites and Two Wings, pop-ups.
- Second round the same day: Fashion, Titles, Forge (all pages; its worn pieces stand free left and right, warm light instead of the blue disc), Star Rites altar, Crown Boutique, Titan Shrine, Guide, all guild pages. Forge and Boutique are put together by their own lines in `kitPass()`. The user's crossed-out photos
  were MY check pictures of the version before (she sees them in the app): look at what the current version shows before answering such a photo.

## One format for every page (2026-12-30)
User: "every page is made differently: one long, one short, tall, square, round; I do not even know how to begin to play. In the other game any page you open is the same. All icons must be the same: the squares with weapons, clothes and so on, not bigger, smaller, rounder. The plates with wings we use everywhere, in the middle, not somewhere to the left or right."
RULE, two formats and no third: A = a picture in the middle, under it ONE golden frame that is always `--fh` high and starts at the same line, then the wing bar; B = a list: the frame from the title to the bar. The same column width everywhere, also on a lying iPad (the side-by-side layouts of
2026-12-25 / 29 are switched off: their media query is `min-width:99999px`). No bar = the frame goes on to the bottom.
- THE SQUARE: everything that can be tapped as a thing (gear, items, gowns, pets, looks, wares, relics) is the same tile `--t`: eight in a row, five on a phone, ivory with a thin rim, no name inside; its name stands in the frame when it is chosen, a price stands under it. Worn gear = two columns of three on each side
  of the hero (Bag, Forge, Pet Gear). A new grid uses `repeat(8,minmax(0,1fr))` and `--t`, never its own size.
- CSS block "ONE FORMAT" (end of `stage.css`), sizes `--sw` / `--sh` of the stage are set by `stageLeftVar` (app.js); `KIT_ONE` puts a room's parts into the frame ([room, what stays outside, first part] or [room, 0, parts]). The files that made these blocks were scratch files: edit the blocks at the end of `stage.css` directly.
- Not in the format yet: Star Talents (sky), Titan Tomb, Holiday Fair, gacha scenes (Star Rites, Summon, Gear Hunt keep their scene), Treasure Hunt, mini games, fights, pop-ups.

## The cross really goes one step back; no button twice on a page (2026-12-30)
Photo of the Bag with a line Bag -> Devour -> cross: the cross of Devour, Crafting, Warehouse (and of many rooms) threw her out to the main screen. `trail` in app.js (`trailStep` in `openScreen`, `trailBack` in `go('home')`) remembers the way here: a cross that would go
home goes to the screen she came from; pages of one bottom bar (`TRAIL_BARS`) are one step. A new bar whose pages are screens of their own: add a row. A button inside a page never repeats one of the page's bar (gone: Devour in the Bag, Crown Boutique in Fashion, Starwatch in the Atlas).
The cross could not be tapped at all on Character, Two Wings and Wishwell (their head line lay over it): a wing bar that carries the cross lies above everything (`:has(>[data-back])`, z-index 30). In Friends the chat stands on the bar, no longer over it.
After every layout change check with `document.elementFromPoint` that the cross and all bar buttons are on top.

## Skyling Rush: coins, cracking floor, one good and one bad gate, always a boss (2026-12-30)
Her son's favourite game; asked in English: "slightly better coins, more of them, I should be collecting coins, not just running"; "cracking floors more impressive and scary"; "one good and one really bad choice, not +21 or +19"; "always a boss at the end: enough people = he dies, else we run again. Ensure that it's possible".
- Gates: exactly one good and one clearly bad side (bad = a third to 60% of the crowd, or ÷2 / ÷3). The good side brings the crowd back to an even line towards `goal`, so no ×3 at the very end makes the boss a giant.
- Coins: `Swarm.level` fills every free stretch of road with a trail (wave, bow, zigzag, slant), a feast = a diamond around a ruby coin (worth 5); 200-450 coins a level (upgrade prices grow 1.44 a level instead of 1.38). `swCoin`: four painted steps of a turning coin (`swarm-coins`), the same coin stands in the wallet.
- Cracking floor `swCrumble`: painted cracks grow from afar, the slabs (cut from the world's OWN road picture) shake over a dark chasm (`swarm-abyss`, glowing eyes), then drop turning into the depth; neighbouring holes are one chasm. Skylings paddle in the air for .16 s and flow to the open side, so a big crowd loses little.
- Boss (`worlds[].boss`: Thornking, Candy Baron, Tide Tyrant, Lantern Ogre, Frost Yeti, Ember Dragon; `swarm-boss-<world>` = stands / swings / beaten): jumps down before the gate of the castle, the skylings leap at him one for one, health bar in numbers; lost = "26 more skylings needed!". His health `bossK` x ideal is always
  below what a good run brings. Measured with a pilot who errs at every fifth gate: 40 levels in ~53 runs. After any change of rules play a career like that (one hard wall at a level = something is unfair there).
- Words over the picture are cream letters with a plum edge (`swBanner`), no plate. Art `art-source/swarm/boss/`, `scripts/build-swarm-boss.py` (after the other two builders).
- Home backgrounds: she asked for paler ones ("like a background, not the main thing; less saturation, not lighter, that is limp"): three variants shown as pictures for all five places, waiting for her choice (`<scratch>/bgv`: 1 = saturation .5; 2 = .33 and contrast .74; 3 = .5 and slightly out of focus). Nothing changed in the game.

## Home paintings in the user's own soft colours (2026-12-30)
My three paler variants were refused ("the blue sky becomes grey, like a thunderstorm; the last one is out of focus, a hedgehog in the fog"). She edited Sky Garden herself in Photos: "not such a glaring, oversaturated contrast; I tried to KEEP the colours but make them softer".
Measured from her picture and given to all five places by `scripts/build-home-soft.py` (dark parts lighter, colour x .8, fine detail a little softer; the paintings as painted stay in `art-source/places/clear/`; run it last). The scene draws them as they are now:
live.js no longer takes colour away or lays a dark haze over them (that had made home grey). Captions of the home icons got a firmer plum edge. RULE: softer = lift the shadows and keep the hues; never grey, never blurred. If she likes it on home, the other pages may follow: ask first.

## Home places as watercolours (2026-12-30)
Her soft colours alone still read as motley (every leaf and pebble was drawn). She wished for "a slight haze, something like watercolour" and chose it from three pictures ("the most ideal"). REPLACES the soft versions above: all five places are repainted as quiet watercolours, everything at the
same place (`art-source/places/aqua/`, `scripts/build-home-aqua.py`, which replaced build-home-soft.py; the finely drawn paintings stay in `clear/`). Captions of the home icons: see the next section.
RULE for a new home place: the same watercolour look (simplified leaves and grass, no fine lines, clear sky, not grey, not blurred). Heroes, islands and icons stay finely painted: that is what brings them forward. Other rooms keep their paintings until she asks.

## Violet and gold (2026-12-30)
User: "the game leans towards violet tones; gold and violet go together ... but too much violet may not work either." Approved from pictures: words under the pictures of home and of the dock (home and fights) are deep violet `#3d1f6e` in a soft white light, no edge
(white got lost on the watercolours), times dark green `#17602f`; the power plate and the level medallion are iridescent violet enamel (`profile-plate.webp`, the blue painting = `profile-plate-blue.webp`, `build-profile-plate.py`, 1500 px). A book font for captions was refused.
RULE, where it stops: words on ivory plates (Daily, Gameplay, chat, next task, frames of the rooms) stay dark brown; violet is for words under free pictures, enamel and jewels, never whole panels.
DECIDED (user, 2026-12-30, after seeing them in the game): "we leave the watercolour everywhere" = all five home places keep it. Other rooms were not part of that question: a picture first. The bar under the power is EXP (green, she asked whether it was health).

## The finely drawn paintings are back; a calm ground only in the five home places (2026-12-30)
I had read "replace all that have a high contrast" as EVERY background and repainted ~165 in one go. User: "it feels as if the whole game was redone in some incomprehensible colours ... like washing clothes with bleach ... we are talking about where there are a million icons and one cannot choose any for the motley."
All undone, Summon too, words over the paintings as before (cream with a plum edge). Watercolour with violet words stays ONLY in the five places one jumps to on the World Map (home): "that one we replaced is good; the other locations the same way".
- RULE, the difference she makes: a WORKING ground lies under many icons one has to find and press (home): calm, so icons and captions stand out. A PICTURE is looked at (shops, mini games with two buttons, the three pets of Summon, Two Wings, a hero on a stage, lobbies whose menus stand on ivory plates): rich, never bleached, never touched.
- RULE: "it is ONE game, a person opens and closes every window a million times a day": never one page pale, the next colourful. No page changes its painting on my own idea; one page she names, shown as a picture first. Do not propose more pages (Treasure Hunt and Challenge were offered: answer was to leave the rest alone).
- The 167 unused watercolours lie in `scripts/art-source/aqua/parked/` and are not built (`build-aqua.py` reads only `aqua/*.webp`, now none).
- Kept from those days: `footTone()` in marks.js reads the colour a painting ends with from the picture itself; `--soft-garden` beside the game is the deep blurred garden again on every page, only beside home the watercolour one (`build-softgarden.py`; two rules in stage.css); the wing bar without a seam; Star Rites says "480 more pulls" and stays inside its frame; Secret Shop, Honor Shop and Day Plan in the one format (picture down to the
  frame; a scrolling frame has `border-width:12px`, never the `border` shorthand: it resets border-image).

## The lobby of a mini game in the one format; a loud ground softened by half (2026-12-30)
User (photo of Pet Merge): "these plates I do not like ... where are the beautiful ones with wings? Two styles here, or more: round buttons, square ones, then a round one again and beautiful wings"; Swipe / Bigger pet were far too big.
- `.gml-*` (end of `stage.css`; Pet Merge is the pattern, `showParty`) = the lobby of any mini game: painting with three figures standing on its ground, balances on small wings, ONE golden frame (`--fh`): three small picture steps, choices as squares, words as tabs, ONE painted main button (`ui-btn-gold`), then the golden wing bar with Rules as its last page.
  No pill, no box in a box, no round "?". Every rule there is `!important` with three ids, because the old lobby rules are. The other lobbies (Bloom Blocks, Petal Swap, Starwing Dash, Racers, Bakery, Skyling Rush, Cascade, Pairs, Burrow, Trek, Castle Defense) still have their own plates: next, if she likes Pet Merge.
- Basic Summon's ground: "too much, but not white, pale ... it is a game, it has to be merry; about by half, a little lighter": `build-calm-ground.py` (shadows lifted, hue kept; loud original `art-source/summon/glade-loud.webp`, strength 1.4). This is the way for a loud picture she names, never a watercolour.

## Every mini game lobby in the one format (2026-12-30)
User about Pet Merge's new lobby: "of course, everything must be in one style, everything visible and beautiful". All lobbies are drawn by ONE function, `gmLobby({id, title, cover, bg, top, pic, steps, foot, frame, bar, ranked})` in kit.js
(parts `gmlSteps / gmlTabs / gmlTiles / gmlPlay / gmlSide / gmlLine / gmlBest / gmlCell`, CSS `.gml-*` at the end of `stage.css`): the game's own cover painting on top with the name, ONE golden frame (three picture steps, choices as words or squares, one painted main
button, one line of results), the golden wing bar (Duo = play together, Ranking, Rules). Done: Bloom Blocks, Petal Swap (its level map is the picture), Starwing Dash, Rainbow Racers + Garage, Cloud Bakery, Skyling Rush (Run / Upgrades / Costumes), Crystal Cascade,
Harvest Pairs, Burrow Blitz, Jungle Trek (a page of its own now, `trekEnter()` starts the run), Castle Defense + Grove Gifts, Sky Quiz. Glass Friends opens straight into the game and has no lobby.
- Kid mode is a word beside the other modes (Kids | Normal, `gmlKids`), no switch. Rules = the same steps with one line each (`gmlRules`). A flame on a bar button: `data-mk`.
- RULE: a new mini game calls `gmLobby`; it never draws a card, pill or round button of its own. Look at it at 1376 x 946, 1032 x 1290 and 390 x 844.

## Star Talents, Titans, Holiday Fair, Treasure Hunt, Gear Hunt in the one format (2026-12-30)
User: "yes, of course" (same style as the mini game lobbies). `gmLobby` (kit.js) draws ROOMS too: `rib` = the name on the gold ribbon, `barHtml` = a bar of its own, `wide` = a picture behind the top part. What stands in them is `.kr-*` (last block of `stage.css`), never with a ground of its own.
- Talents: no overview and no dark card any more: ONE constellation a page (its painting, repainted wide: `onestyle/talent-sky-*`, `build-onestyle.py`), its talents on it, in the frame the four names, the chosen talent (now / next) and Learn, +5 levels, Reset. `starInfo`, `starTabs`; one talent is always chosen.
- Skill: the four places of the battle stand big on top, the skills as squares in the frame. Tap a skill, then a place.
- Titans: Shrine, Tomb, Synthesize. The tomb's map is as wide as the room, slides under the finger and follows her walk (`tzLook`); Summon / Dismiss is the painted button in the frame (grey = a tap says why). Synthesize: qualities, kinds, T1-T3 and only the places that are needed.
- Holiday Fair: the fair's picture on top (`.kr-wide`; lights keep their place in % of the whole picture), bar The fair | Shop | For home | Calendar | Album | Rules; shop = squares with a price, a tap says what it is and gives. Treasure Hunt: Roll stands in the frame in the middle, everything else on the bar. Gear Hunt: prizes on the scene, one price a button (key if she has one, else prisms).

## One width for every frame: 78% (2026-12-30)
Photo of Upgrades with both sides cut off, then: "the wings below are light and beautiful, and above them lies such a huge brick; narrower, all the same width, not one wide, one narrow, one like a pillar; and with ten icons no window from floor to ceiling". A frame of 59% was too narrow.
- `--fw` = 78% of the stage, in the middle, on EVERY page (last block of `stage.css`, "ONE WIDTH FOR EVERY FRAME"); the wings of the bar are 150 px wider and stand out on both sides. A phone keeps the whole width. A new frame joins that list and never gets a width of its own.
- Squares keep their size (`--t`), six in a row instead of eight (Upgrades five, with names). REPLACES "eight in a row" above.
- A list is as high as what is in it: at least `--fh`, at most the room, always standing on the bar; the painting shows above it. RULE: never a frame from wall to wall or from floor to ceiling for a few things.
- New in a frame: Lucky Bags, Pearl Pack, Friendship (Together, Bonus, Store), Boss Roulette (wheel above, chances in the frame). Pages without a frame yet (Mythic Pets, Limited Editions, Featured, Sky Garden lists, Wing Atelier, EXP Forest) stand in the same column.
- Check: a script that opens ~200 pages and prints the left and right edge of every frame in % (must be 11-89).

## The cross covers nothing; Crown Set says what it gives (2026-12-30)
Photo of Crown Set without words: the cross lay on the bow's tile, the frame was half empty and said 0, 0, 0. Side tiles and gear columns beside a figure (`--ts`, last block of `stage.css`) begin below the cross and end above the frame (Crown Set, Bag, Titans; Devour's head fits too).
CROWN SET, final look (user the same evening: "it takes far too much room to show stats, that window has to be tiny and narrower; what we show, the gown, the wings and all the rest, is very small: it has to be big, beautiful, bright"): the scene takes two thirds of the page, the set's figure
is twice as big, the six pieces are large golden tiles (`--tb`), the frame only 68% wide and as high as three short lines: name and stars between two buttons, stats three in a row (what she has + in green what is missing), all eight sets as small squares. No ribbon "Activated", a green tick; faces in avatar frames are her own.
EVERY PAGE THAT SELLS A LOOK is one shape now: `shopShow(o)` in kit.js, CSS `.shw-*` (user, same evening: "what we sell has to be sellable, desired, beautiful ... whoever wants the wings must really SEE them, a big picture, not 3 centimetres; we do not sell the price, we sell the thing; the price small;
the stats may stand in a low window that scrolls"): ONE thing at a time as big as the scene, below it a low window with the name, a SMALL price button, two lines of stats that scroll, small squares for the other things. Used by Crown Boutique (six pieces, `elitePiece`), Wing Atelier, Limited Editions (nine
looks, `edSel`), Mythic Pets (four forms), the Holiday Shop (`ssSel`, `ssBig`: costume on the hero, mount without a rider) and in the same look Featured Summon (`.ft2-*`). A new thing for sale: call `shopShow`, never a grid of small cards with prices. No big page titles, no struck prices, no labels over the thing. Its hall had been a flat violet in the
chat preview: pictures that `stage.css` names itself never loaded when they live in the asset store; `build-chat-preview.py` points those rules at the store now and prints "MISSING IN CSS" if one is lost.
- RULE for every page that SHOWS something: the thing is big, the numbers are small, the frame 68-72% wide and never higher than its contents (REPLACES "every frame 47.5% high, 78% wide" for these pages). Done: all `.wg-room` upgrade rooms (not the Starform family), companions (all tabs; in Equip the six
  pieces stand round the figure, the bag is the window), Fashion (seven cards in a row, two rows), Character. Power stands under the thing, explaining lines are gone. The phone keeps its own layout. Last block of `stage.css`. Lists, Bag, Forge, Titans keep the 78% frame.
- RULE: a page never shows only zeros for something she does not own: it shows what it would give. Check after layout changes: nothing lies under the cross (compare its box with every button and picture of ~200 pages, `cenx.js` of that session).
- From now on `stage.css` is edited directly; the generator scripts of the "one width" block are not run again.
- A new title sends its letter and lights the flame, no message on the screen any more (she crossed out "New title: Golden Patron" lying over the picture). In Crown Set a chosen chat bubble or avatar frame stands in the middle and fills the scene (she circled the empty floor below them).
- Hair is always seen WHOLE (user, same evening: "not a piece of an ear or a cut head; and no empty space, everything in the middle"): `hairShotPath(dress, hair)` / `hairLookPath(look)` (app.js) cut a big picture by the hair's own bounds, from its top to its last curl, fading below; used in Crown Boutique, Crown Set, its
  item card and Fashion -> Hair. No round frames, no zoomed faces. Hair cards `fit-icon-hair-<n>` show the whole hairstyle too: `render-hair-icons.mjs` + `build-hair-icons.py`. Hairs 1, 2, 4, 5, 7, 8, 9 had a seam across the crown: `build-hair-tops.py` (sources `hair-<n>-fix.webp`) repairs them, run it AFTER `build-fitting-v2.py`.
  On selling pages name, stats and small squares stand in the middle; on a phone Crown Set has its six pieces in one row under the figure.
- Messages (`toast`): nothing appears by itself any more (titles, rewards by mail, ended rankings: the letter, a System line and the flame tell it; she crossed such a message out twice). A message is only the answer to a tap and stands high under the balances (84 px), never on the bar or the frame.
- Crown Boutique's hall is paler (user, 2026-12-30: "the violet ground is a bit too much, gown and weapon are hard to see, a little paler, not so bright"): `build-calm-ground.py scripts/art-source/fashion/elite-hall-loud.webp elite-hall 2 .65`. RULE: behind a thing for sale the ground is always paler than the thing; looks come in every colour, so no strong colour there.
- Long hair (12, 13, 19, 20, 22) is a whole mane behind her now (user circled the gap between arm and waist: no hair in it): `mane-<n>.webp` = the hair alone, painted complete at its place, becomes the back layer; `scripts/build-hair-manes.py` (after `build-fitting-v2.py` and `build-hair-tops.py`) also cleans the heads of 13, 15, 19, 25 (specks, skin in the parting) and the strip of
  bald head above 13, 18, 23, 24, and gives way to the raised arm of the shooting pose. A new long hairstyle needs its `mane` picture too (edit of its painting: "remove the woman, keep only the complete hair at the same place").
- THE CHAT, new shape (user, 2026-12-30: "it is all not as it should be; one must see who writes what; taller and not so wide"; REPLACES the 540 / 732 px wide windows): golden frame 520 px wide, up to 660 px high (phone 96% x 70%), the same on home, in fights and in Friends. Channels are words on top (Globe, Guild, Squad, Faction, X-server, System), face + name, the text in its own bubble,
  her lines blue on the right; below Phrases | Here I am | Rules. Guild lines are talk, a won dice roll only every sixth. The room behind the blue bubble has three pages: Chat | Friends | Mail (no picture banner, no "Management", no tick boxes). Letters and thank-you notes are ONE list, a tapped one opens in place; Claim all, Delete read. `socialOpen('Notes')` = Mail. CSS `.cht-*`, `.so2-*` (last block of `stage.css`).
- The game window never moves by itself (user photo, 2026-12-30: everything slid down, white strip on top, dock gone): end of `app.js`: a drag that starts where nothing scrolls is stopped, `scrollIntoView` and `focus` move only lists inside the game (the browser's own ones also moved the page around it: Schedule did), after the keyboard closes the page goes back to its place.
- Home icons left and right are as big as the free place allows (user, 2026-12-30: "the icons on the left are tiny", 34 -> 50 px on her lying iPad): `homeLeftFit` works the size out (`--hglyph` inline, class `lf-big`, rows only as high as picture + caption + time), `homeRightFit` gives the right column the same size where it fits. Never set these sizes by hand in CSS.
- Lavender Braid (hair 11, Reina's own): the whole painting `leaflight/braid-fill.webp` is the layer now; the old cut-out had holes between the golden leaves and a step in the braid.
- Fights in the halls (user photo from her lying iPad, 2026-12-30): nothing covers the two fighters. The pet's Ultimate ribbon lies on the empty floor below them (phone: between the cards and their heads) and fades out at both ends; only the newest hit light is drawn (several added up to a white ball that swallowed the foe); the pets' shadows follow their leaps; the chat strip stands above the wings of the dock; the Guardian Hunt pill is gone from Cloud War; the city's list shows whole names.
- The chat strip (`.chat-strip`, `chatStripLines()`) is ONE thing on home and in every fight: our golden frame, two lines "Name: text", the blue bubble at the right, no lilac "Globe" labels (user: "one cannot tell what frame it is in, as always"). It always stands clear of the dock and of the next-task line.
- Pets -> Assist (user photo, 2026-12-30: the chooser offered two pets that were both already in use and only answered "Choose another pet"): `pickList(slot)` (gear-ui.js) offers only who can really come: free pets, for the team of three also a pet from Assist, on a taken place a swap; nobody left = one line and the button "New pet". The team stands big on the scene, a tap
  on it changes that pet. RULE: a chooser never shows something that answers with a refusal. A running Cloud War fight is the same small tag at the cross as a guardian fight (`#cloudPill.bgf-pill`), never a pill over a room's head. No arrow or symbol characters that iPads draw as blue emoji (◀ ▶ ⬆): `<i class="tri">` or `wico`.
- The team of three fills itself (`petFill()` on home and in Pets, 2026-12-30, user with two pets: "I cannot place the second"; it stood in Assist): while she has pets no place beside the hero is empty, the strongest free pet steps in, else one from Assist. "Take out" exists only for Assist places.
- Hit numbers never cover the foe's face (user photos of the Sunwing Warlord, 2026-12-30): a foe that looks at us (`FOE_FACE` x > .42, every Cloud War defender) gets them left and right of the head (`DMG_SIDE`), the stack moves with the foe. On a lying iPad the pets stand farther left, clear of her wings (`petSpot`).
- Health runs evenly in every hall (2026-12-30, user: "at the start nothing is taken from the boss, hers goes at once, orange, as if she were being killed"): a foe's health is what SHE brings in its time (`heroPace`, `foePace` in world.js; Cloud War: exactly the fight clock; guardians: as long as before), so it falls in a straight line from the first arrow. Where the win is hers
  (Cloud War, Challenge, material / chest dungeons, EXP Forest, guardians up to her own level) `heroKeep` never lets her stand worse than the foe: green all the way, 56% at the end; only guardians above her level can beat her. Both bars glide (`barEase`). Measured with weak and strong heroes; the notes above that speak of FOE_TIRE leaps in Cloud War are outdated.
- The round face shows the whole head, top of the hair too (`reinaFaceUrl`). The painted classes' face files are still cut close at the top (rebuild with bigger boxes in build-male.py when they are touched).
- Shooting pose: her raised forearm and its sleeve lie over the hair (`SHOOT_ARM` in `shootRegister`; hair had shone through the wrist). Home, right side: ONE column at the edge (user drew it, 2026-12-30), also with running events (`rx-one`: smaller pictures, the cards above one line shorter); two by two only on a phone or a very low window.
- Hands, sleeves, hair, bowstring (2026-12-30, user: "look closer ... at the places where the hands are, and at the bottom; one sees how the hand holds the bow; the string is not drawn"): RULE: look at the composed figure at FULL size (hands, wrists, shoulders, hair ends), not at small sheets. What was wrong and how it is now:
  the head rule of `painted_layer` had cut every long sleeve of the shooting pose off in a straight line (`free` = `ARM` in build-shoot.py, all 88 gowns rebuilt); both fists of that pose are the body and the gown themselves drawn once more over hair and bow (`SHOOT_ARM`, `SHOOT_FIST`), no separate `-hands` layer any more, so no seam at the wrist;
  standing, her WHOLE arm with its sleeve lies over the bow and the bow passes behind it, in front of her waist (`wardrobeArmPath`; only a cut-out fist had been stuck on); long hair hangs behind the shoulders, scraps of outline on them are gone, outlines come straight from the paintings (`tidy`, `rim` in build-hair-manes.py); curls on the shoulder stay above the raised arm (`shootHair`);
  the string is drawn back again within .15 s after a shot, has a dark edge and runs behind her head, never over her face; bows 1-10 (267 px, blurry) were repainted at 1400 px in the same shapes, nocks and grips measured anew (`SHOOT_BOWS` fifth number = how close to the nock the painted string is cut).
- Curls and neck (2026-12-30, user circled the empty slit under the raised arm and torn bits at the neck): in the shooting pose the curls on that side hang BEHIND her (`shootHair`: the same layer once more in `hairBack`, 7 px lower), so they show again under the forearm; below the jaw a hair layer holds only hair, whole curls taken from the painting (`scripts/build-hair-necks.py`, run LAST: build-fitting-v2 -> build-hair-tops -> build-hair-manes -> build-hair-necks, each from fresh layers, then the hair cards). A new hairstyle goes through all four.
- Bowstring (2026-12-30): `SHOOT_BOWS` fifth / sixth number = how far from the nocks the string is TIED (its beads). Only the string between them is cut out; before, a strip was cut out of the wood of fifty bows. A new bow: measure them on its art (where wood or beads stand on the string's line).
- Home on a phone (2026-12-30, user circled Fishing / Games / Moonpool in the middle and drew them down the edge): the right icons stand in ONE column there too (`rx-one` down to 29 px), Reina and her pet stand between the left icons and that column (`strollMeasure`: left up to half the width), so nothing lies on her wings or the pet. Only very low phones keep two by two.
- Emerald Leaves (her first gown) and Amethyst Lace were the last two at half size, blurred, the gold rim of the collar cut off (user circled the collar, 2026-12-30): repainted at 1024 x 1536 like all others (`painted/grove.png`, `frostlace.png`, `build_painted`; `free` = where a collar stands as high as the chin). Her own braid has a back layer `fit-control-hair-11-back` that runs on behind ear and neck (`build-hair-necks.py 11`); a slit of the background had shown there.
- DRAFT, waiting for her yes (2026-12-30): she put our home beside the reference: "we must be better, not worse ... all icons of one size, none higher or lower, the caption right on the icon, crisp on any ground". Painted: 36 simple icons of our own (one big object, dark aubergine outline; `art-source/home-icons/{a,b,c}.webp`), shown to her on the real screen: even rows, white caption with a dark edge on the lower rim, time below. RULE for any small icon: ONE big simple object with a dark outline; never a whole creature or scene shrunk to 45 px (that was the noise).
- Windows open at once (2026-12-30, user: "you simply press and any window jumps out right away, without any delay"): `src/warm.js` fetches the pictures of the rooms behind the home buttons one after another while home rests (most used first; a finger that goes down on a button fetches that room at once). Its list `WARM` is written by `scripts/build-warm.mjs` (preview running): run it when a
  room gets another background or a new button comes onto home. Mini game pictures load only when Mini Games is opened. The double-tap guard only ignores a second tap on the SAME place; quick taps on other buttons count. Home pictures give way at once while pressed.
- THE SQUARE is enamel (2026-12-31, user about the reference's Bag: "every icon is so clear, square by square, handy for the finger, nothing superfluous, none of these white plates of ours; our style is different, but ONE style that repeats on all icons and buttons"): filled with the colour of its quality, thin gold rim, white count / tier with a dark edge, golden stars
  (`starPips`), green +n; the same in Bag, Warehouse, Devour, Crafting and the Forge (`.equipment-cell`, `.satchel-stack.bag-tile`, `.loom-face`, `.fg-tile`, `.fg-big`, `.fg-stone`; last block of `stage.css`). RULE: a new tile for a thing takes `--rarity` / `--q` and these classes, never a cream ground with a coloured line. Reina a third bigger in the Bag, the thing being made is big in Crafting,
  quality buttons in their colour, no pills around words. Not yet enamel: reward tiles (`.bag-gain`), shops, companion gear, gems.
- AVATARS (2026-12-31, user: "half of the head cut off, one only a face ... cut all of them again from the start"): RULE: a round face always shows the WHOLE head with hair, ears and headwear, air above it, the face in the middle. `scripts/build-avatars.py` (run after build-male.py): class faces 320 px from the look paintings; AI friends `portraits.webp` = 4 x 3 newly painted
  (`art-source/avatars/`; Wren, Juno, Lumi, Thane have a face of their own now), fighters `arena-face-1..8` (never the whole figure in a round frame). One ring for all (`ONE AVATAR` in stage.css), no ring baked into a picture.
- DRAFT, waiting for her yes (2026-12-31, user about a pop-up of the reference: "not wide, all compact, one sees at once that it is a pop-up; closed with the cross"): ONE pop-up for the whole game: 400 px wide (Settings too), a violet enamel head with a thin gold rim, the name in the middle, the cross in its right corner, always there while the text scrolls; below no boxes in boxes, rows parted by a thin
  gold line, all buttons gold (blue ones gone), the thing as an enamel square. `docs/drafts/popup-look.*` (`popHead` moves the title of any dialog into the head). Known: the round face in Settings stays empty. Choosing one's own avatar (own face, pets, beaten bosses; frames on a second tab) was only offered; she said "ours are different", so it is not agreed.
- ONE HALL FOR EVERY DUNGEON, IN THE GAME (2026-12-30, user: "all dungeons are made by one principle: a boss, on the right what we get, each for the upgrade of some system, then the levels little by little, and each may be entered 2, 3, 4, 8 times or for energy"). Guardian Hunt, gear halls, resource realms, Treasure Gallop, Forgotten Realm: the same frame, boss, prizes (enamel squares),
  side icons, boss cards, one line, one button at the same place on every device (`--u` = ten pixels on her split screen; CSS "ONE HALL" at the end of `stage.css`). `bossCard(o)`, `bossFace(art)` (needs a row in `FOE_FACE`), `hallFor(id)` in kit.js; `HALL_FOR` names the system a hall feeds and opens it ("For: Relics"). Only the boss, the prize, the system and the entries differ.
  Card = face, short name (two words, the whole name stands above), ONE number: green = can be fought, pale = later, a clock = it rests. A new hall: a row in `HALL_FOR` and these three functions, no layout of its own. "Adventurers here" is gone; the days of the Forgotten Realm stand where the levels stand elsewhere.- ONE PAGE FOR EVERY SHOP, IN THE GAME (2026-12-30, user: "all shops are of one plan, only the currency differs; ours have their own look, but by this principle"). Screen `shop`, rows `SHOPS` in store.js (17 shops + doors to Furniture and Prism Bazaar): the seller's painting with the name and when new stock comes, only the currency of that shop in the wallet, wares four a row (phone three) as enamel
  squares with name, "Left n" and a gold price button (red = not enough, grey = opens later / sold out), the golden wing bar goes from shop to shop (closed systems are not on it). A tap = one small card for every shop (`shopAsk`: Buy, and "×n" = as many as she can take). `storeOpen(id, back)` opens any of them; the old shop pages inside Contest, Guild, Summon, Pets, Arena, Star Rites, Wishwell,
  Friendship, Ally Help, SVIP, Wayfarer and the Cloud War / Rally pop-ups are gone, their buttons lead here and the cross leads back. A NEW SHOP = one row in `SHOPS` + a seller in `art-source/shops/<id>.webp` (2880 x 1920, seller big on the right, lower 40% quiet; `scripts/build-shops-art.py`), never a page of its own. Looks for sale keep `shopShow`. Notes above that describe single shop pages are outdated.
  Sellers: red panda (Store), raccoon (Secret), priestess (SVIP), owl (Honor), badger (Contest), crane captain (Cloud), stag (Guild), hare (Wayfarer), otter (Helper), turtle (Rally), moth grandmother (Marks), dragonling (Talent), arctic fox (Wishes), hedgehog (Dust), two squirrels (Friendship).
- Looks for sale, small finish (2026-12-30, three photos of the reference's sale page without words: "each of them is an example" of one plan for all shops): the scene stays as it is (one thing, big). In the low window `shopShow({pack: [[picture, n], ...]})` shows WHAT IS IN THE PACK as two enamel squares (the thing + the prisms), no sentence "as a gift"; the other
  things below are enamel squares too, the chosen one in a golden light; exactly two whole lines of stats (the second had been cut), long names wrap instead of running under the price. Crown Boutique and Wing Atelier have packs.
- STATS OF A LOOK FOR SALE ONLY ON A TAP (user, 2026-12-30: "every garment is seen; the stats come out only when you press the thing itself"; REPLACES every note above about stats standing in the low window of `shopShow`): the window holds the pack, the name, the price and the other things, nothing else, so the thing is even bigger. A tap on the big thing, on a square of the pack or on the chosen
  square opens one small card (`shwInfo`, kit.js): name, power, stats one under the other, what is in the pack, the price. The same on Crown Boutique, Wing Atelier, Limited Editions, Mythic Pets and the Holiday Shop.
- That card shows the thing ON HER (2026-12-30, her photo of the reference's item card: a big picture on top, below it name, stats and the set 2/5): `shopOnHer(kind, id)` (kit.js) puts just this one thing on what she wears now (hair on her head in her own gown, wings on her back, the bow in her hand, she rides the mount; a gown without the bow, it would hide it), standing in the same hall; painted
  classes and pets show the thing itself. Stats two in a row, then the set "Starlit Galaxy 0/6" with its bonus, then the price. `shopShow({on, set: [name, n, total, bonus]})`.
- The WEAPON's card shows the weapon alone, big, glowing in the set's colour (her photo "Ignition Roar: Bow", 2026-12-31): in her hand it was small and hidden by the gown. Every card carries the thing's own name: "Starlit Galaxy: Bow".
- LOOKS FOR SALE, FINAL SHAPE (user, 2026-12-31: "perhaps it was not bad that the stats are seen at once, without pop-ups ... but first of all one must see what is sold: beautiful, bright, clear. Look at the ground there: unremarkable, not bright, so that one sees what you sell"): the two small lines of stats stand in the low window AGAIN, and a tap on the thing still opens its card.
  The ground of every page that sells a look (Boutique, Crown Set, Wing Atelier, Limited, Mythic Pets, Holiday Shop) and of the card is ONE quiet lilac hall, tone on tone, no flowers, no windows with a view (`elite-hall`, painted for this: `art-source/fashion/elite-hall-quiet.webp`, `scripts/build-shop-hall.py`). RULE: the thing carries the colour, the ground none. This is only for selling pages: other rooms
  keep their rich paintings. Crown Set's tiles are enamel too; the bar has the same order everywhere (Wardrobe, Set, Boutique, Wings).
- TWO WINGS IN THE ONE FORMAT (2026-12-31, six photos of the reference's couple event without words; all its pages are one plan): `vowChrome(title, pic, frame)` (vow.js) draws every tab with `gmLobby`: the painting with the name and the clock, ONE golden frame, the golden wing bar (Pair, Goals, Balloon, Treats, Parade, Rules). Pair = she and her friend stand side by side as FIGURES
  (`vowMateArt`), the four small pages are free pictures left and right (Globe, Change, Shop, Rewards), in the frame the ranking and two painted buttons. Goals and Balloon = rows `vowRow(head, squares, button)`. Treats are enamel squares everywhere (`vwTile` = `.twg-t`, colour of the quality). Pop-ups of the event (`.vp`) are ivory with thin gold lines, no lilac boxes. Parchment, purple bands and pills are
  gone. `popInk` leaves the white numbers on enamel squares alone (they turned dark in every pop-up). CSS "TWO WINGS IN THE ONE FORMAT".
- SUMMON, finish (2026-12-31, two photos of the reference's Advanced / Basic Summon; the scenes and consoles stay as she chose them): no white plate on the scene any more (Mark Shop = free picture with a caption, Skip = a tick with letters, chances = "Rules" on the bar), short names (Basic, Advanced, Featured, Festival), the Festival in the one format (`gmLobby`, rewards as enamel squares on top of the rows), the
  drawn pets on enamel squares in the colour of their quality (`SUM_HUE`, `.sum-card.sq`). Own prices: a draw 32 prisms (was 30, the reference's number), Breeze Pack of Two Wings 55 (was 60).
  The result window (same day, her photo of the reference's): five squares a row, no names (a tap says name and quality), below them OK and the same draw once more with what she has / what it takes (`summonAgain`; also Featured and the Pets room). RULE: a result of something that is repeated offers "once more" in the same window.
- BASIC = GOODS, ADVANCED = PETS (2026-12-31, user: "Advanced is pet summon; Basic is more like just some materials, nothing special, many of them, but little bit"): `summonWells.basic.goods` 60% little things for pets (treats, badge ore, coins, embers, seals, rebirth stones), 40% shards of mostly simple pets; Advanced and Featured only pets. One line under the name says it (`.sum-what`), Rules = squares with their chance (`summonOdds`).
  Drawing pets lives in one place: the Pets room's own Summon page is gone, its doors open the Summon room (`petDraw`). Measured (sim, 14 days, 6 runs each): power of light / half / full free players the same within the noise. `.kit-own` = text whose size `popFont` leaves alone.
- CLOUD WAR, map and city window (2026-12-31, two photos of the reference's without words; our fight already looks like that): the city window (`cloudPortalPreview`, CSS `.cwy-*`) shows ten big FACES on a calmed map (ring blue / violet / gold = guard / elite / boss, only the health under them), then the chosen one, what he may drop as enamel squares with the chance, Go. Explaining lines are gone; one red line only when a city cannot be entered yet.
  `foeFace(art, cls)` (kit.js) = a foe's face in a round window of any size, use it wherever a foe is small (also the list in the fight). The map has the golden wing bar (`.cl-bar` in `KIT_BARS`, `data-pic` = one of our small icons), Carnage and cities on slim wings, the sky painting goes on mirrored below the board.
- MENU IN A FIGHT (2026-12-31, user: "while the boss is being beaten you forget about him and do your upgrades; all buttons are available then, you tap whatever is marked"): in the two fights that go on without her (Guardian Hunt, Cloud War) one button "Menu" under her card opens every door of the home screen in the golden frame (`fightMenu`, `fgmToggle` in bgfight.js, CSS `.fgm-*`; built from the same lists as home, locked ones left out).
  The flames burn there and on the dock too (`marksPass`, looked at every 4 s in a hall). A tap hands the fight over, the cross leads home, the tag at the cross back to the boss. A new home icon in `cityGroups` / `cityDrawerItems` appears there by itself. The pet's Ultimate ribbon stands above the heads in Cloud War on a narrow stage (the list covered it).
- BOSS ROULETTE in the one format (2026-12-31, her photo of the reference's; the emerald wheel stays): the prizes on the wheel are enamel squares with the count in the corner (`BW_HUE`), a taken one is grey with a green tick; below the frame with Spin, the rows "n bosses (7/n)" with gold Take, "Take all" for every spin at once (`bossStepAll`), and the golden bar Hunt | Wheel | Energy | Rules. No pills, no "?" disc, no blue button.
- THE LOOT LIES IN THE HALL (2026-12-31, two photos of the reference's: glowing globes on the floor, a beam over rare ones, the hero gathers them; ours are LILIES OF LIGHT, `loot-lily`, `art-source/loot/lily.png`, `build-loot-art.py`). `lootDrops(g)` (dungeon-crawl.js) lists the real prizes of Guardian Hunt, Cloud War and the material dungeons; each falls out of the boss as a lily tinted in the colour of its quality with its picture inside, she runs across and gathers them,
  "+ name" above the fighters; a beam only over really rare things. `LOOT_SHOW` 4.7 s, a tap goes straight to the result window (`winWait`). Picture only, everything is paid before. Challenge between two stages keeps its short pause.
  RESULT WINDOW: every prize (`.wr-prize`, `.bag-gain` in `#resultCard`) is an enamel square, count in the corner, no names (a tap says the name), found gear stands in the same grid, two buttons side by side.
  NO WINDOW AFTER THE GATHERING, SHE STAYS IN THE HALL (2026-12-31, user: "she runs, gathers these little balls, and that is all; then she is ready to go to the next boss"; then a photo of the reference's war hall with the list of bosses): she gathers, walks back to her place, and the card at the right becomes the choice of the next boss
  (`hallWait` / `hallFree(g)`, `g.free`, rows `hallRow`): Guardian Hunt = the five guardians of that tier with their cost, Cloud War = the city's defenders (always in the same order, the golden boss first, names in the colour of their kind; a beaten one stays in its place and shows when it returns and which faction beat it, user: "one sees that the golden boss is already defeated"; points of the city on top; only the clocks are rewritten, never the rows). A tap on a row starts that fight in the same hall; nothing starts by itself. A tap on the hall opens the list at once; the cross leads to the guardians / the city.
  A material dungeon goes back to its page (the gift of the day waits there behind "Your gift"). `lootSeen(g)` decides; what is no thing (gold and EXP, Territory, Carnage, a daily limit reached, Two Wings treats) comes as a line among the others (`lootNotes`). The window stays only for what she did not see: a fight finished in the background, a lost fight, living animations switched off,
  the sum at the end of Challenge, sweeps. Notes above that call the city's list in the fight "information only" are outdated.
- FACTION EMBLEMS (2026-12-31, her photo of the reference's city window: the beaten golden boss stays in full colour with the emblem of who beat it and a red clock): `facEm(i)` (gear-ui.js; `cloud-em-0..3`, `art-source/cloud/emblems.png`, `build-cloud-emblems.py`): Galewing wings and wind, Embercrest phoenix, Moonveil moon and star, Thornhart stag. They stand beside a beaten defender in the city window
  (`cloudBeater(index, slot)`), in "Held by", at the points, in the war hall's list and on the map beside every city somebody holds. A beaten defender is never grey in the city window; its clock runs. Any new place that names a faction uses `facEm`, no coloured dots.
- CLOUD WAR MAP (2026-12-31, her photo of the reference's big map; ours was close already): the emblem of a held city carries the faction's name in its own dark colour (`CLOUD_INK`), her real face in a golden pin stands like a GPS pin over the city where she is (`cloudAt`, optional `S.cloud.at`: the city she went to last, before that the island where her ship lands; kept over a reload, the map opens with it in view), "Allies fight here" stands under the city her faction is attacking now, the name of the war and the time left stand on the slim wings (readable over any castle).
- Skin seams of the gowns (2026-12-31, an old photo of hers with the slit under the raised arm and the neck circled): every gown layer carries scraps of repainted skin; cut off hard they left pale lines on arms and shoulders. `seamImage` / `seamClean` (dye.js, called by `dyeImage` for `fit-control-<gown>` and `fit-shoot-<gown>`) fade such scraps out when the gown is loaded, thin ones in the slit go
  altogether; no picture had to be built anew. Full curls (4, 8, 14, 25) fill that slit (`SHOOT_FILL`). Loose specks far below the chin leave the hair layers at the end of `build-hair-necks.py`.
- Cheeks, ears and locks (2026-12-31, her circles at ear, cheek and fist on seven looks): `scripts/build-hair-cheeks.py`, run LAST after `build-hair-necks.py`: the lock beside the cheek comes whole from the painting (22, 19), clean outer edges (13), the tip and earring (10), the whole head in one piece (18, 23, 26). `HAIR_COVER` (app.js) cuts away the body's own ear where a hairstyle was painted with the ear
  lower (2, 13 showed two tips); any item may carry `bodyCoverage` now. While shooting a lock passes behind the fist, never beside it. Check new hairstyles at 4.5x around the face, standing and shooting, with a bare-necked gown (mermaid) and a high collar (grove).
- Collars (same day, her circles at the green collar, an old photo again): cloth that ends on skin gets one soft step in `seamClean`, so a collar or strap has no teeth. The lock of hair 13 stands alone, without the thin lines of the neck beside it.
- Home icons close together and in proportion (2026-12-31, user: "move all icons closer to each other; on the phone they are as big as on the iPad, they should follow the size of the screen"): `homeLeftFit` gives the picture (about 6.4% of the stage, phone 8.7%), the caption (`--hcap`, goes with the picture) and the width of a column (just its longest caption);
  the pictures of a row stand level, the time hangs below. Never fixed sizes per device in CSS.
- REFUSED for good (user, same day): the simple home icons with a dark outline (the DRAFT of 2026-12-30 above): "beautiful perhaps, but not for our game, cartoon anime; our style is difficult, with every curl and every crystal". The game keeps its own finely painted icons; RULE: an icon is painted like the gowns and wings (gold filigree, gems, no dark outline), never simplified.
- DRAFT, waiting for her yes (2026-12-31, she sent three sheets as the wish: gold filigree, crystals, violet, one clear object each): 42 icons of our own in that manner, `scripts/art-source/home-icons/gold-{a,b,c,d}.webp` (order of the names: `hgcut` list below), shown to her on the real home screen (iPad and phone). Every icon one object with its OWN leading colour, thin warm
  golden contour. a: topup starter mythic holiday / limited shop blessings summon / hunt fest treasure sprint; b: rally rites siege wings / boutique wishwell ball pool / pass fishing games war; c: more garden home challenge / daily gameplay bounty hunting / claim auto mount parade; d: pet companion skin / bag fashion forge. After her yes: build them over the old files, every place that shows the same thing too.
- ONE POP-UP FOR THE WHOLE GAME, IN THE GAME (2026-12-31, the user chose the draft: "yes, such a window I like better"): `popHead`, `popRows`, `popWatch` at the end of kit.js, CSS "ONE POP-UP FOR THE WHOLE GAME" (tail of `stage.css`). 400 px wide, violet enamel head with the name in the middle and the winged cross in its corner (stays while scrolling), ivory below, rows parted by a thin gold line,
  gold buttons, of a row of tabs only the open one is gold, no blue or lilac grounds. Every `modal()` / `popup()` gets it BY ITSELF: a room writes only its contents; the first h2 / h3 (or the bold name) becomes the head, small print inside the title stands below it. A new pop-up needs no head, cross, card or row style of its own. Wider only: the Cloud War city (520), companion Synthesize (620).
  A pulled Star Rites prize is an enamel square, five a row. The result window (`resultShow`, golden ribbon) and the event card keep their own look.
- DRAFT, waiting for her yes (2026-12-31, replaces the draft "42 icons" above, whose files are gone): she sent a sheet of her own with OUR names on it: every home icon stands on a small parchment ribbon that carries its name in violet book letters. 42 icons + the empty ribbon painted anew in that manner: `scripts/art-source/home-icons/ribbon-{a,b,c,d}.webp`, `ribbon.webp`; CSS, cutting order and the mock beside them
  (`draft-*.txt`; font Alegreya ExtraBold, OFL, inline). Ribbons of the left block have one width; Daily ... keep their plates, the dock its wings. After her yes: into the game, everywhere the same thing is shown, `homeLeftFit` gives a column its widest name + 11 px.
- HOME ICONS ON RIBBONS, IN THE GAME (2026-12-31, "try to put them in and I will look"; ends the draft above): `hi-<name>.webp` (66 pictures: doors, dock, Auto / Mount / Claim, the More menu `hi-m-*`, one picture for every holiday `hi-day-<event>`), `scripts/build-home-icons.py`, map `HOME_ART` / `homeArt(id)` in app.js (home, More, dock, the fight's Menu, running events). Names on the
  ribbon in Alegreya ExtraBold; the picture stands ABOVE the ribbon, it never sinks into it (she: "lift the animal, it fell onto the plate"). A new door = one more cell in a sheet of the same manner + a row in `HOME_ART`.
- TEN HOME PLACES (2026-12-31, user: "one can add more levels and more such home pages, at 300, at 500, about ten different ones"): `PLACES` = Sky Garden 1, Whisperwood Grove 12, Amberwatch Fortress 36, Snowpine Vale 75, Lantern Bay 115, Golden Oasis 170, Pharos Spire 235, Crystal Hollow 320, Dragon Roost 430, Starfall Terrace 560.
  Each = a watercolour home painting (`art-source/places/aqua/place-<id>.webp`, `build-home-aqua.py`) with the flat stone circle at 68% of its height, islands for the other players (`place-isles2`, cells 500 x 420, `build-isles.py`, `SC_ISLE` numbers from 6 on), plants for the Walk (`Forage.grows`). The World Map is a new painting with ten landmarks (`place-map10.webp`),
  names on the home ribbons under them, a lock with the level behind the name of a closed one; no text below. Levels only ever go down for a place somebody may have. A new place needs all four.
- OUR OWN NAMES FOR SUMMON AND ALL SHOPS (2026-12-31, user: "do not copy names: Advanced, Basic; the shops can be called something else, one need not say shop at all"): Meadow Call (was Basic), Starlight Call (Advanced), Guest Call / "Guest of the Week" (Featured), Pet Festival; code ids stay (`summonPage`, `summonWells`). A shop is called after who sells there: Maple’s Stall (General Store),
  Raccoon’s Nook (Secret Shop), Star Salon (SVIP Shop), Owl’s Perch (Honor), Badger’s Armory (Contest), Crane’s Deck (Cloud), Stag’s Cellar (Guild), Hare’s Cart (Wayfarer), Otter’s Shed (Helper's Exchange), Turtle’s Den (Rally), Moth’s Attic (Mark), Scroll Nest (Talent), Fox’s Wishes (Wish Market), Stardust Jar (Dust), Squirrel Hollow (Friendship), Stone Trader (Titan dust), Hunter’s Table
  (Hunt Marks); the home door is "Market". Notes above use the old names. In code these names are written with ’ (never ', it would end a string). RULE: a new shop or room gets a name of its own, never "... Shop", "Basic / Advanced".
- HOME'S BALANCES ON THE WINGS (2026-12-31, user circled the pale pills, beside a photo of Day Plan's wings): gold, Moon Pearls and prisms stand on the slim golden wings on home like in every room (`.city-wallet`, `homeNum`: whole up to 99,999, then 123K; `homeWalletFit` makes them a little smaller before they reach the clock). The place's name stands on a parchment ribbon like on
  the World Map, the clock has no plate (violet digits in white light). On a phone the SVIP emblem stands below the balances. Day Plan: activity on the wing plate instead of the blue diamond, chests free on the painting with cream numbers, explaining lines gone.
- WHITE RIBBONS, CLEAN COLOURS (2026-12-31, chosen by the user after pictures; REPLACES the watercolour home places and the parchment ribbons with book letters): names of the home doors, of the place and on the World Map stand on WHITE ribbons with a golden rim, dark violet letters `#33125f` in the round font (`WonderRound`; the book font is gone:
  "better in another font, the one we used then"). Refused on the way: violet ribbons, a violet glow behind the icons, a merely more saturated watercolour ("why is it all orange, like a faded luminescent orange eclipse"). The ten home places are clean and full now, neither bleached nor loud (`scripts/build-home-places.py`, sources day/ > clear/ > aqua/; run it last, then
  `build-softgarden.py`); Amberwatch Fortress was repainted in clear daylight (`art-source/places/day/`), blue sky, white stone, green trees; orange tones are calmed everywhere. RULE (user): warm golden icons on an orange ground melt into it: a ground under icons is never orange; sky, stone, grass or snow colours instead. The five notes above about watercolours for home are outdated.
- HOME, HALF WAY (2026-12-31, the user: the watercolour was too pale and swallowed the icons, the full paintings too loud and motley: "mix them"; REPLACES the grounds of the note above): the ten places are the watercolours of `art-source/places/aqua/` with real depth, `scripts/build-home-places.py` (big shapes deeper and clear, small detail soft, light in the middle, sides a little
  deeper); Amberwatch Fortress is a new daylight watercolour with soft morning light (the way to paint a new place: broad washes, quiet ground, sky deepening upwards, a gentle glow on the distance). White ribbons stay (violet ones are too dark). The lower right corner is ONE column at the very edge: Games, Auto, Mount; the three pet discs are gone (Pet stands in the dock).
  On a phone she stands low (`strollMeasure`), the sky above is for the other players' islands. `homeRightFit` moves Daily ... up when the corner column needs the room.
- SHOPS, second look (2026-12-31, the user drew the frame on the Raccoon's page): the golden frame of every shop is 70% wide (as wide as the pictures of the bar), begins a little lower so the seller is seen, and stands right ON the bar, no empty strip in between (phone: full width). Furniture is a shop page like all others now: Beaver’s Lodge (`ydShopView`, `.shp` markup, seller `shop-lodge`,
  sets as a row of small enamel squares, Rooms last, Gift / Whole set as buttons); `shopBar(now)` in store.js draws the bar for both. Honor has a painted coin (`forge-honor`, `.ar-coin`), never a letter sign in a circle.
- PRISM BAZAAR stands inside its frame (2026-12-31, her photo with the cut tops and prices circled): the five steps of the weekly staircase are shares of the frame's height (74 ... 100%), three tiles a row, "New stock in" stands in the empty corner beside them; no tag over "Value", no rebate star, no payment sentence on the page. A frame that scrolls has `border-width:12px`, else its contents lie on the golden rim. Rules in the generated tail of `stage.css`.
- SHOPS, third look (2026-12-31, from the user's words after two drafts; REPLACES the 70% frame standing on the bar): five wares a row close together (phone four), the price button only as wide as its number, a low frame in the middle (`--u`*47) as high as its wares, with a GAP to the golden bar; the shop bar is higher (`--bh`) so that no icon touches its rim. RULE for every page: nothing ever lies on a golden rim (frame or bar), and a frame never sits on the bar like a brick: a gap stays between them. Packs with several things in them are ROWS from cheap to dear, no words: enamel squares joined by a small "+", the price at the end (`w.parts` in store.js, `.shp-pk`); Raccoon's Nook "Packs" shows tickets, pet copies, prisms (contents unchanged).
- HOME ON A PHONE (2026-12-31, her line around the left icons on a screenshot): icons left, players right, nothing overlaps. The three islands hang in the free lane between the left block and the right column (`LiveFig.isles` narrow case; `Stroll.sizeAt` has the same heights and sizes), the left columns are a little closer, Games / Auto / Mount keep a gap to Hunting and to the chat, Pet and Forge stand inside the dock's rim.
- HOME'S LEFT SIDE, two groups (2026-12-31, user: "what is sold stands at the very top; what does not happen every day need not stand there all the time; nothing may lie on the heroes"): `HOME_SALE` (Top-up, Starter, Holiday, Limited, Market, Boutique, Mythic, Pass, Fest), a little air, then `HOME_PLAY`, right under the power plate. `homeRests(icon)`: Two Wings only on its day and the day before, Rally and Ball / Moonpool from an hour before (while running they stand on the right), Pet Siege until everything of the day is done there; at all other times they stand at the end of More. A new home icon goes into one of the two lists, a rare event also into `homeRests`. On a phone always three columns: `homeLeftFit` makes them smaller until nothing touches her wings, the pet or Garden, never a fourth column. Garden, Home, Challenge, Games, Auto, Mount have the same white light behind them as the other icons.
- HOME, BOTH SIDES IN LINES (2026-12-31, the user chose picture 1 of three: "everything stands in one line, nothing climbs over anything"; then: "on the left stretch them downwards, they crush the players; not all of them have to be seen"). RIGHT: one column of ribbon icons from the place's name to Mount (`homeRightFit`): Sky Cup, Sky Path, Daily, Gameplay, Bounty, Hunting, Cloud War, Fishing, running events, More, Games, Auto, Mount, all one size, evenly spread. The cream cards (`.city-rush`, `.city-preview`, `.city-jobs`) are gone: no cards on home. LEFT: TWO columns on every device from the power plate down to Garden, Home, Challenge (these three as big as the rest); `homeLeftFit` takes the biggest size that fits and spreads the rows. A phone too low for all: `HOME_LOW` (Wishwell, Summon, Gear Hunt ...) and on the right Sky Path, Sky Cup wait at the end of More (`homeSpare`), never a third column. The players' islands and she stand in the free middle; mounted on a phone she is a fifth smaller; a low phone has two islands. Opening More no longer folds the left side. The icons are deeper in colour (`deep` in build-home-icons.py) and six are repainted (`bright.webp`: gown, fox, amulet, castle, horse, two wings). Notes above about three columns, cards or `rx-*` classes on home are outdated.
- HOME: WHAT IS SOLD IS SEEN, THE DAY STANDS IN DAILY (2026-12-31, the user: "Top-up and the gacha on full view, Summon, Holiday, Boutique, Market: whatever one may want to buy right before the eyes; Siege, Hunt, what we do daily can be put into Daily ... do not stretch them ... why is Auto on the main screen?"; REPLACES the note above about spread lines). Left: first row bigger `HOME_BIG` (Top-up, Star Rites), then `HOME_SALE`, two columns, close together. Right: Daily, Hunting, Gameplay, Cloud War, running events | Sky Cup, Fishing, Games | Mount, More. Bottom left: To do, Garden, Home, Challenge. Everything of the day (`HOME_DAY`: Blessings, Treasure, Gear Hunt, Wishwell, Siege, Sprint, Rally, Ball, Bounty, Two Wings off its day) stands as icons on top of the Day Plan (`homeDoors`, `.mu-doors`); home keeps them hidden in `#city-day` so that Daily carries their flame. One function `homeLeftFit` sizes both sides. Gone from home: Auto (it is only the switch of the dungeon bot, the halls have their own), the plate "Feed your pet", the Claim chest, the fold arrow. To do (her photos of a game she plays, the thought only: the list hangs on the picture at the left and folds away with one tap): all of today in short lines with a green second line on the painting itself, about three seen, the finger scrolls the rest, above the To do icon or beside it, no window, no plate (`ntList`, `ntRows`: next step, a gift, a task); a tap on a line leads there, a tap on the icon folds it (localStorage `wow-todo`). Sky Path is a door in Day Plan. RULE: a new daily or event system gets a door in `HOME_DAY`, never a new icon on home; only something that sells may stand on the left.
- She stands lower (`strollMeasure`, the painting is 12% nearer: `Stroll.near`), the islands hang higher and clear of big wings. LANDING: led into the sky she never stays there: `Stroll.perch` / `strollLand` take her like a magnet to the nearest island (or the ground), she stands beside the player there, who steps aside (`p.on`, `sc.isles`), until she is led away.
- DRAFT, waiting for her yes (2026-12-31, three photos of a game she plays, the thought only: everything of the day on ONE map of places, each with its tries left and what it gives): Day Plan's first page as our own painted map, full screen, two columns of places with the white ribbons, count and enamel squares under them, the day's chests on top (`scripts/art-source/daymap/map.webp`, mock beside it). Not in the game.
- FIVE ISLANDS (2026-12-31, the user: "let us take the fifth platform, only so that Reina is not covered"): on a wide screen five players hang in an arc, the fifth in the middle of the sky above her (`LiveFig.isles`, `Together.islands`, `Neighbors.spots`; `Stroll.sizeAt` goes with them); a phone keeps three. Not more than five: the sky would be a crowd.
- PARKED (the user thought it through the same day: "you eat or you do not eat, you pass the dungeon anyway", a lamp is easier to buy than to collect twenty things for it; the only sense would be tools for gathering, or making something to sell): no professions, no recipe book, no potions, no new food, no furniture parts. Do not bring it up without her. What was thought of (her photos of the crafting of a game she plays, the thought only: three crafts, one chooses ONE and raises it; recipes open by level, every recipe has stars of its own): one page for everything she makes herself, `gmLobby` in the workshop, bar Cook | Dyer | Maker | Gather | Rules (dishes, dyes, own furniture; recipes and prices as now). Everybody may do all three, one is "My craft" and becomes a master there; the more often a thing is made, the more stars it has and the better it is; one special recipe at the end. No potions, no tools. Mock: `scripts/art-source/recipe-book/`. Not in the game.
- SKY FLIGHT, IN THE GAME (2026-12-31; she: "one runs over the map and gathers", then to the picture "of course, let us try"; no dyes, no professions): `src/skyflight.js` (`SkyFlight` rules, pure; UI below `SKYFLIGHT_UI`, functions `skf*`, CSS `.skf-*` before the generated tail of `stage.css`), screen `skyflight`, Level road Lv. 17, door "Flight" on top of Day Plan, To do line, Guide, Schedule. One canvas, the whole window: she leads Reina with the finger on the wings she wears; let go at an island (or tap it) = she lands and picks the two things there by herself (the violet ring of Treasure Gallop). Eleven islands and one gate hidden behind clouds, a new sky every UTC day, the same for everybody; soft stars show the next island. No clock, nothing can be lost, whatever is left waits until the day ends. It gives what makes the hero stronger (crystals, ores, plumes once the Wings room is open, shards, gold, pearls, treats; Ascension Shard and Moon Chest at the gate; a Pet Egg in the nest every third day), never prisms. About two or three minutes. `S.skyfl` {d, p[12], n}. A look with painted flight sheets (`MOVE_LOOKS`) flies with them, every other look leans forward with beating wings. Art `scripts/art-source/skyflight/`, `scripts/build-skyflight-art.py`; chat preview: STORE.
- NO HAIR DYE (the user, 2026-12-31): there are enough hairstyles in different colours to change between; the painted classes are one picture anyway.
- THE GARDEN IS ONE PLACE, IN THE GAME (2026-12-31; twelve photos of a farm she plays, the thought only; she: "do as you like ... on one field it also came out beautifully"; REPLACES every note above about garden tabs, pens on terraces, workshop cards): `src/farmland.js` (view only, functions / CSS `gfl*` / `.gfl-*`, before the generated tail of `stage.css`; rules stay in garden.js) draws one floating island `garden-land` (1440 x 960 points: `GFL_BED`, `GFL_HOUSE`, `GFL_HERD`, `GFL_PET`): beds, four herds, six houses, pond, pets, Order Board, Reina who strolls to where the grass is tapped. Whole on a lying iPad, slides under the finger on others. ONE sign over a place says what to do: goods (tap = taken), what the animals want to eat (red = none in the store), the time left, "z z z" = the house has nothing to do. A tap on a house opens its dresser `garden-shelf` (upper shelf what she has: tap = sell / eat, lower shelf what is being made, recipes as squares). Golden bar Collect | Store | Orders | Pets | Friends | Home | Rules. `gardenTab = 'cook' | 'orders' | 'pets' | 'h-<house>'` before `go('garden')` opens that at once. A new house, herd or pet needs a place in these tables (test.mjs).
- GOLDEN FISH GIVE STRENGTH (same day; she: "we put the fish into the gallery, what does it give besides beauty?"): `Lake.bonus`: every golden fish ATK and HP +0.05% for good (all hundred = 5%), said in the aquarium, on the fish card, in the lake's rules. Fish dishes already give two hours of strength, fish can be sold and ordered.
- SEWING: YES, NEXT (2026-12-31; she always missed it in other games: "to craft clothes herself is super for whoever likes it; not everybody needs it"; asked for my advice, I said yes, small): after 1) the island (done) comes 2) beehives (honey), tomatoes, juices, 3) sewing: sheep's wool -> yarn (exists) -> cloth at the weaver -> gowns from PATTERNS found in Sky Flight; every sewn piece raises the sewing level, some levels give a pattern; a golden pattern needs one rare thing of our own (hers: a white cocoon, rarely found, also sold or a gift for a top-up). Sewn gowns can only be sewn and give no more power than the gold line; whoever does not sew loses nothing. No separate professions.
- GARDEN ON SMALL SCREENS, BELLWING, THE BOW IN THE AIR (2026-12-31; the user: "one field is good on the iPad, on a phone it may be better page by page ... the upper plate hangs over it, put it down ... she flies among the islands, perhaps push a boss in there? I am laughing, but what do you say? ... she has no bow while flying, it has to be with her always"). Upright screens show the island in pages the finger snaps to (`gflPages`, `GFL_PAGE`: animals, beds, houses; an upright iPad two), three pictures above the bar lead there and carry the flame when something is ready; lying it stays one field. Level, watering can and gold stand beside / above the golden bar, only the cross is on top; the same in Sky Flight (`.skf-n` at the lower left). RULE: balances on a scene stand below, never over the picture.
  Bellwing, a marble lion with a cloud mane, guards the hidden gate of Sky Flight once a day (`SkyFlight.guard / wake / fight`, `S.skyfl.b`; about ten seconds): she shoots by herself in the air (shooting pose, painted classes their fight pictures), may fly out of his violet circle, is never beaten; then the gate's chest is free. He gives nothing himself, no prisms. Whoever flies off finds him waiting. Art `art-source/skyflight/guard.webp` -> `skf-guard` (six pictures, hung on the jewel of his breast: `SKF_GEM`). The worn bow is always in her front hand on the painted flight.
  SEWING (agreed, next): do NOT hand out many gowns ("if you give all the dresses away there is no sense in fighting for them; they are sold too"): a handful of patterns in all, about one a month, sewn gowns only sewable and no stronger than the gold line.
- BEES, TOMATOES, JUICES (2026-12-31; "yes, go on"): three hives behind the beds (`Garden.hives`, `honey`, `S.garden.hives` = times when full, `GFL_HIVE`): no food needed, full every 2h 50m, TWO jars while a flower (`Garden.flowers`) stands in any bed. Seventh house = the Juice Stand on the pier (`juice`), tomato as a crop, gingerbread and honey cake at the bakery, three dishes (Tomato Soup, Honey Fish, Garden Pizza). A new good must be worth more than what goes into it (test.mjs). Art `art-source/garden/bees-{a,b,c}.webp`.
- SEWING, IN THE GAME (2026-12-31): `src/sewing.js` (`Sewing`, functions `sew*`, screen `sewing`, CSS "SEWING" in stage.css, source `sew.css` of that session), opened from the Weaver's dresser, Fashion (a gown not sewn yet), Guide. The Weaver's work teaches (yarn, cloth, lace ...); level 2 = she draws the first pattern herself; every further pattern = 25 pieces, one a day behind the hidden gate of Sky Flight; a golden pattern also needs Dawn Thread (an island holds one every sixth day; one a week for 115 prisms).
  Three steps with her own finger along a line: cut, sew, embroider; paid when a step is finished. FEW gowns, never sold, no stronger than the gold line: now Meadow Linen (simple) and Dawn Weaver (golden). NEXT GOWN before the first patterns can be complete (25 days after 31 Dec 2026: about 25 January), then about one a month: a row in `Sewing.gowns`, the usual gown art for Reina
  (painted, mounted, shoot) and the five classes (look, three fight frames, rider: group `sew`, number 600, `build-male.py --hero X --only sew`, `build-male-ride.py --hero X --only sew` leave everything else untouched), four stages on the dress form `art-source/sewing/<gown>.webp`, `<gown>-m.webp` (`build-sewing-art.py`), `SEW_SHAPE`, `DYE_TONES`.
  RULE for gown art: no lace or gauze in the colour of the skin on arms or legs; the layer holds only what differs from the body, such sleeves fall apart into dots. Opaque cloth or clearly lighter lace.
- The asset store of the chat preview is full: big new files travel in the version (`INSIDE`), small old ones moved to the store for them (511 files at most in the version, but 256 MB). Old asset versions are only deleted when the same bytes are in git history (`git log --raw` + sha256).
- GARDEN AFTER HER PHOTO (2026-12-31, a new gardener at Lv. 1, no words): houses further than one garden level away are just their empty stone circle with the level (hives and the Juice Stand do not show at all), the next ones are clearer. Balances: 24 px of air inside the wings. A painting may go on below the page by itself: `--foot-tone:picture` on the element that carries it (footTone, marks.js).
- REINA STANDS IN THE GARDEN (2026-12-31, user: "I do not like how she moves ... not walking, she floats like a statue; and she is so huge; let her stand on her pier, one simply taps and does the upgrades oneself"; REPLACES "she strolls to where the grass is tapped"): small (134 of 1440 points), at `GFL_ME` on the pier, never moves, a tap on the grass does nothing. RULE: a figure without painted steps is never moved over a place; it stands.
- THE GOLDEN PLATES LOAD FIRST (2026-12-31, her photo of the Mill: a bare white rectangle under the dresser): `kit-frame` had not arrived yet; `roomArtVars` fetches both plates at the very first screen, `kit-frame` stands in the warm list, and the dresser's window has a thin golden rim of its own below the frame. RULE: a picture that every room needs is fetched at the start, never when the first room opens.
- THE BIG GARDEN (2026-12-31, user: "clocks that run down by the second; how many I make; make the space bigger, one simply moves it with the finger, not three pages; every animal its own pen, more than six beds, the houses further apart; she may sit and do something"; REPLACES pages, the pier figure and one field on the iPad): `garden-land` is 2400 x 1600 points (`GFL_*` in farmland.js), 4320 x 2880 px, painted whole and once more in four quarters (`build-garden-land.py`; the way to get a scene bigger than the image model paints). It slides both ways on every device (`gflScale`), the view is `position:fixed` and goes on below the page (no `#pageFoot` in the garden). Four pens, TWELVE beds (`bedLv`), Reina or the class she plays sits at the pond with her rod (`comp-fish-<art>`).
  Clocks: `gflClock` (1:49:58) + a golden line (`gflTime(at, now, span)`); a span that does not run is said in words (`gflShort`). A place on a house's shelf holds a batch (`Garden.batch` 5, job.n): minus / number / plus, what goes in and "have n", what comes out, "Make 4". Seeds show how many they give.
- HOME AND THE WALK AS LANDS (2026-12-31, two photos without words: a narrow painting between blurred sides, cream pills, boxes in a box; both now have the frame of the big garden; REPLACES the panel below the yard and everything about people strolling there): `yard-land` = the painting she likes in the middle, lawn, wisteria, cherry grove and clouds around it (`build-land.py garden | yard`, sources `art-source/yard/land*`), `showYard` in yard.js (`YL_*`, `ylAt`, `YD_HOUSE` = name, tap box, neighbour, door). Bubbles over a door: the present (one tap = taken) and what is asked for; names on the white ribbons (`.yl-rb`); Build is a pop-up; golden bar Build | Walk | Dyes | Garden | Basket | Rules. The Walk fills the window with the place's own painting, a tap picks at once.
  NOBODY FLOATS, anywhere: `ydSend` fades a figure out and in again at its new place (only the guild's wagon rolls); no strolling any more in the yard, at home, in the museum, in the guild castle. No flames on things of a map (`.yl-map button`), their bubbles are the sign.
  The guild castle still stands as a narrow painting on a lying iPad: the same treatment is next.
