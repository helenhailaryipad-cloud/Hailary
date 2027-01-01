// Windows open at once (2026-12-30, user: "you press and it jumps out right away, without any delay"): the pictures of a room are fetched before she needs them.
// WARM = button of the home screen -> its pictures, biggest first (written by scripts/build-warm.mjs). At rest on home they come one after another, most used rooms first; a finger that goes down on a button fetches that room at once.
const WARM = {
 "*":["ui-wico","ui-icons","kit-bar","kit-frame","ui-close","comp-bag-items"],
 "cityAction('blessings','Blessings')":["blessings-banner","room-hall"],
 "cityAction('cityBag','Bag')":["room-workshop","comp-bag-maw","utility-icons","grace-seal"],
 "cityAction('cityCompanion','Companion')":["compup-skills","room-terrace","familiar-46","mount-icon-silver-tabby"],
 "cityAction('cityForge','Forge')":["room-workshop","hud-reinforce","hud-gems","hud-gear"],
 "cityAction('cityPet','Pet')":["room-petgarden"],
 "cityAction('citySkin','Skin')":["room-terrace","sdragon-mist","aegis-oak","petaura-dew"],
 "cityAction('citySummon','Summon')":["comp-summon-glade","comp-summon-wood-wide","familiar-10","familiar-6"],
 "cityAction('cloudWar','Cloud War')":["guardian-t10","guardian-t9","cloud-war-aurora","comp-cloud-tools"],
 "cityAction('fashion','Fashion')":["fashion-cards","room-dusk","mount-icon-moon-unicorn","fit-icon-hair-12"],
 "cityAction('festTop','Top-up Fest')":["topup-banner","room-hall","utility-icons","stat-icons"],
 "cityAction('huntHall','Gear Hunt')":["hunt-bg","chunt-icon"],
 "cityAction('shop','Shop')":["store-banner","room-terrace"],
 "cityAction('siege','Pet Siege')":["comp-siege-map","parade-plaque"],
 "cityAction('topup','Top-up')":["topup-banner","room-hall","utility-icons","stat-icons"],
 "cityAction('treasure','Treasure Hunt')":["treasure-map","treasure-icons"],
 "cityAction('vow','Two Wings')":["comp-vow-bg","comp-vow-icons","comp-vow-nav","comp-vow-badges"],
 "cityAction('wishwell','Wishwell')":["wishwell-bg","comp-rites-icons","ui-btn-violet","wishwell-coin"],
 "cityDrawerAction(0)":["comp-guild-hall","comp-guild-icons"],
 "cityDrawerAction(1)":["gem-Ra"],
 "cityDrawerAction(10)":["chh-meadow","realm-hub"],
 "cityDrawerAction(2)":["utility-icons","scene-ranking"],
 "cityDrawerAction(3)":["room-petgarden","familiar-16","familiar-14","familiar-22"],
 "cityDrawerAction(4)":["room-hall","moonfall","crystal","mistwood"],
 "cityDrawerAction(6)":["room-petgarden"],
 "cityDrawerAction(7)":["room-terrace","comp-vow-icons","pact-icons","fit-icon-pactmoon"],
 "cityDrawerAction(8)":["battle-castle","explore-marker-9","explore-marker-4","explore-marker-3"],
 "cityDrawerAction(9)":["chh-meadow","arena-bg"],
 "editionsOpen('home')":["room-terrace","comp-elf-edprism","comp-elf-edcrimson","comp-elf-edonyx"],
 "elitePiece='outfit';cityAction('sale','Crown Boutique')":["comp-avatar-frames","comp-chat-bubbles"],
 "event.stopPropagation();socialOpen('Mail')":["room-hall"],
 "firstPackShow()":["utility-icons","comp-summon-icons"],
 "ggFrom='home';gatherOpen()":["gather-ball"],
 "go('cityExplore')":["challenge-arena-blossom","challenge-bg-blossom"],
 "go('cityGameplay')":["compup-gear","room-hall","mount-icon-silver-tabby","gp-tab-arena"],
 "go('cityPet')":["room-petgarden"],
 "go('cityTrail')":["comp-trail-banner","room-hall","comp-trail-coin"],
 "go('dungeons')":["gallop-hub"],
 "go('fishing')":["comp-fish-water","comp-fish-reina","lake-basket","comp-fish-folk-3"],
 "go('games')":["petal-cover","bake-cover"],
 "go('patron')":["patron-banner","room-hall","utility-icons"],
 "go('powerHall')":["room-hall","comp-bag-maw"],
 "go('profile')":["room-terrace","utility-icons","stat-icons"],
 "go('rites')":["comp-rites-bg-star","comp-rites-icons","comp-elf-starcomet","supfx-parts"],
 "go('skyRally')":["rally-terrace","rally-levi","crowd-fighters","arena-fx"],
 "go('topup')":["topup-banner","room-hall"],
 "go('worldMap')":["place-map-wide"],
 "homePetPick='d0';go('cityPet')":["room-petgarden"],
 "if(event.target.closest('.city-dish'))gardenTab='cook';go('garden')":["garden-land","garden-plot","garden-can","garden-shelf"],
 "if(ntToday(event))return;cityBagFilter='Common';go('cityBag')":["guardian-t15","mustdo-bag-1","challenge-training"],
 "mrPetsOpen('','home')":["room-petgarden","familiar-65u","familiar-65","familiar-64"],
 "mustTab='daily';go('mustdo')":["mustdo-rows"],
 "rankRushOpen('rank','home')":["rush-bg"],
 "scheduleOpen('home')":["room-hall"],
 "seasonOpen('home')":["comp-avatar-frames","season-xmas"],
 "unlockPreviewPop()":["chh-meadow","realm-totem"],
 "yardOpen('home')":["yard-land","mz-isle","yard-b-swing","yard-b-tree"]
};
const warmth = { done: new Set(), run: 0, busy: false };
const warmUse = () => { try { return JSON.parse(localStorage.getItem('wow-warm') || '{}'); } catch { return {}; } };
function warmPic(n) { if (warmth.done.has(n)) return Promise.resolve(); warmth.done.add(n); return new Promise(ok => { try { const i = new Image(); i.decoding = 'async'; i.onload = i.onerror = () => ok(); i.src = artPath(n); setTimeout(ok, 6000); } catch { ok(); } }); }
// One picture at a time, only while home stands still and the page is seen; a slow or saving connection is left alone.
async function warmHome() {
  if (warmth.busy || typeof navigator !== 'undefined' && navigator.connection?.saveData) return; warmth.busy = true; const run = ++warmth.run;
  try { const use = warmUse(), keys = ['*', ...Object.keys(WARM).filter(k => k !== '*').sort((a, b) => (use[b] || 0) - (use[a] || 0))];
    for (const deep of [2, 14]) for (const k of keys) for (const n of WARM[k].slice(0, deep)) { if (run !== warmth.run || screen !== 'home' || document.hidden) return; if (warmth.done.has(n)) continue; await warmPic(n); await new Promise(r => setTimeout(r, 40)); }
  } finally { warmth.busy = false; }
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('pointerdown', e => { const b = e.target?.closest?.('.city-hud button[onclick]'), k = b?.getAttribute('onclick'); if (!k || !WARM[k]) return; for (const n of [...WARM[k], ...WARM['*']]) warmPic(n);
    try { const u = warmUse(); u[k] = Math.min(999, (u[k] || 0) + 1); localStorage.setItem('wow-warm', JSON.stringify(u)); } catch { } }, { capture: true, passive: true });
  if (typeof setInterval === 'function' && !(typeof window !== 'undefined' && window.WOW_NO_GATE)) setInterval(() => { if (typeof screen !== 'undefined' && screen === 'home' && !warmth.busy && !document.hidden) warmHome(); }, 4000);
}
