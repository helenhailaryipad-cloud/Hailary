'use strict';
// Loading a gown for the compositor (split off on 2026-12-31 when the dyes left the game; user: "let us rather take them out, so that nobody mixes up what there is and what not": only Reina's gowns
// could be coloured, the other five classes are one painting). A gown always has the colour it was painted in.
const gownCache = new Map();
function gownImage(id) {
  if (!seamGown(id)) return styleImage(artPath(id)); if (gownCache.has(id)) { const p = gownCache.get(id); gownCache.delete(id); gownCache.set(id, p); return p; }
  const p = seamImage(id).catch(e => { gownCache.delete(id); throw e; }); gownCache.set(id, p); while (gownCache.size > 8) gownCache.delete(gownCache.keys().next().value); return p;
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
