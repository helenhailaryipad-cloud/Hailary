// Tier-up (rules: tierUpCost / tierUpWhy / tierUpGear in gear-data.js). Since 2027-01-01 it is a page of the Forge like all the others (Forge | Tier-up): the piece as it is, beside it the piece one tier higher.
// An Orange (2 stars) or finer piece climbs in place: quality, enhancement, gems and stars stay.
// TIERUP_UI ---------------------------------------------------------------------------------------------------------
let tierUpUid = null;   // a piece that is not worn, when it was opened from its item card
function tierUpGo(uid) {
  const r = WonderGear, eq = r.state(S), worn = Object.keys(eq.equipped).find(k => eq.equipped[k] === uid); forgeGo('Forge');
  tierUpUid = uid != null && !worn ? uid : null; fgSlot = worn || (uid == null && r.slots.find(x => !tierUpShut(x.id))?.id) || fgSlot; smithTab('Forge', 'Tier-up'); tierUpUid = null;
}
const tierUpShut = slot => { const p = fgEnhPiece(slot); return p ? WonderGear.tierUpWhy(S, p.uid) : 'Wear a piece in this slot'; };
const tierUpPiece = () => WonderGear.state(S).items.find(x => x.uid === tierUpHeld) || fgEnhPiece(fgSlot);
let tierUpHeld = null;
function forgeTierView(keep) {
  if (!keep) tierUpHeld = tierUpUid;
  const r = WonderGear, e = tierUpPiece(), t = e ? r.catalog[e.template] : null, up = e && t.tier < r.maxTier ? { ...e, template: t.slot + '-t' + (t.tier + 1) } : null, raw = e ? r.tierUpWhy(S, e.uid) : 'Wear a piece in this slot', c = e ? r.tierUpCost(e) : null, m = r.state(S).materials || {};
  const why = /Orange/.test(raw) ? 'Only Orange gear with 2 stars and finer' : raw.replace(/\.$/, ''), now = e ? r.detail(e).total : {}, next = up ? r.detail(up).total : now, base = up ? r.detail(up).base : {};
  const keys = Object.keys(next).filter(k => (next[k] || 0) - (now[k] || 0) > .05).sort((a, b) => (b in base) - (a in base)).slice(0, 4), pick = o => Object.fromEntries(keys.map(k => [k, o[k] || 0]));
  const rail = r.slots.map(x => { const p = fgEnhPiece(x.id), q = p ? r.catalog[p.template].tier : 0; return fgTile(S, x.id, p ? ['T' + q, tierUpShut(x.id) ? '' : 'ok'] : ['Empty', 'bad'], `fgSlot='${x.id}';forgeTierView()`, tierUpHeld != null); });
  const miss = /Ascension/.test(raw) ? 'ascendShard' : /crystals/.test(raw) ? 'stone' : /gold/.test(raw) ? 'gold' : '', b = { btn: fgPlay('Tier-up', 'fgTierUp()', !!raw), why: !raw ? '' : miss ? whyGet(why, miss, 'frg-why') : `<p class="frg-why"><span>${why}</span></p>` };
  fgFrame('Forge', 'Tier-up', { mid: up ? `<div class="frg-pair">${fgBig(e, t)}<i class="tri"></i>${fgBig(up, r.catalog[up.template])}</div>` : fgBig(e, t), head: fgStep(fgName(t), t ? 'T' + t.tier : '', up ? 'T' + (t.tier + 1) : ''), stats: up ? fgRows(pick(now), pick(next)) : '',
    costs: c ? fgStone('ascendShard', r.bagCount(S, 'ascendShard'), c.ascendShard) + fgCost(equipmentIcon(r.materialDefs.find(x => x.id === 'stone').icon), m.stone || 0, c.stone) : '', more: c ? fgCost(uiIcon('gold'), S.gold || 0, c.gold) : '', ...b }, rail);
}
function fgTierUp() {
  const e = tierUpPiece(); if (!e) return; let res = null, read = () => WonderGear.detail(tierUpPiece()).total;
  fgDo(() => { res = WonderGear.tierUpGear(S, e.uid); if (res.ok) WonderGear.socialNote(S, 'Raised ' + WonderGear.catalog[e.template].name + ' to T' + res.to + '.'); return res.ok; }, () => forgeTierView(1), read);
}
