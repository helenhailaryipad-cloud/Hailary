'use strict';
// The home scene (2026-12-24, third look; user: "it feels like low FPS, a huge delay; the legs are wobbly and squeezed, hers and the cat's; let me zoom with two
// fingers; make Reina smaller so the others are seen"; since 2026-12-25 the others stand on floating islands). Everything that lives behind the icons (the painting, the other players, the
// pets, the hero, her wings, names, joystick) is ONE WebGL canvas under the icons: a movement writes nothing into the page. (Before, every step made the browser
// recalculate the styles of the whole home screen, ~40-90 ms a picture.) src/stroll.js owns where she is and the camera; this file draws.
// Standing she is the living figure (breath, head, hair, cloth; legs are NEVER bent or shortened). Moving, looks with painted sheets run and fly (MOVE_*, build-move.py).
// Without WebGL home() draws the old still pictures.
const LiveFig = {
  nx: 32, ny: 44,
  fresh: () => ({ t: 0, hair: 0, hairV: 0, yaw: 0, yawV: 0, flap: 0 }),
  // One spring step: x is pulled to `to` (k = stiffness, c = damping); a soft one overshoots a little and settles.
  spring(o, x, to, k, c, dt) { const v = x + 'V'; o[v] += ((to - o[x]) * k - o[v] * c) * dt; o[x] += o[v] * dt; },
  // m: vx = speed in shares of full speed, up 0..1 = in the air
  step(s, m, dt) {
    for (let left = Math.min(dt, .1); left > 1e-5; left -= 1 / 90) { const h = Math.min(left, 1 / 90); s.t += h; this.spring(s, 'hair', -m.vx, 24, 4.6, h); this.spring(s, 'yaw', m.vx, 60, 12, h); s.flap += h * (1.5 + 6.5 * m.up); }
    return s;
  },
  // Where the floating islands of the other players hang: [x, y of the feet, size]. A wide sky = an arc of five: two near ones at the sides, two far ones, one in the middle above her (her wings and
  // name stay free below it); a narrow one = a zig-zag of up to three. g = {left, right, y0, B}.
  isles(n, g) {
    const w = g.right - g.left, at = (u, k, s) => [g.left + w * u, g.y0 - g.B * k, s]; if (w > g.B * 1.7) return [at(.15, 1.66, .56), at(.85, 1.72, .56), at(.25, 2.5, .45), at(.75, 2.56, .45), at(.5, 2.2, .49)].slice(0, n);
    const K = Math.min(1, (g.y0 - 100 - g.B * .45) / g.B / 3.1);   // a low phone: closer together under the balances, or only two of them
    return K < .8 ? [at(.70, Math.min(2.5, 3.1 * K), .43), at(.30, 1.8, .43)].slice(0, n) : [at(.30, 2.48 * K, .43), at(.70, 1.87 * K, .43), at(.70, 3.1 * K, .42)].slice(0, n);
  },
};
if (typeof globalThis !== 'undefined') globalThis.LiveFig = LiveFig;

// 16 painted frames of running and of flying per look, of galloping per mount (scripts/build-move.py writes these tables).
const MOVE_META = {"grove":{"run":[530,689,364,683,[0,1,4,3,2,2,-13,-12,-4,-4,2,2,2,2,-14,-14],89,[[425,255],[421,244],[404,214],[409,213],[404,256],[405,241],[430,160],[437,177],[430,177],[433,193],[400,248],[399,254],[408,207],[411,213],[428,166],[435,175]]],"fly":[542,642,380,129,[0,-7,-14,-23,-31,-43,-54,-55,-55,-52,-49,-44,-39,-35,-31,-16],129,[[489,219],[489,203],[489,189],[490,174],[486,162],[488,149],[487,138],[494,139],[494,143],[488,151],[485,158],[484,166],[483,175],[485,181],[488,186],[487,203]]]}};
const MOVE_STEEDS = {"silver-tabby":{"run":[610,422,308,416,0.44,[440,560],[[3.0,224.7],[2.6,226.1],[2.8,218.4],[2.2,220.4],[1.5,209.2],[1.9,210.0],[2.8,203.8],[1.6,203.0],[-1.2,200.0],[-2.5,198.9],[-2.2,169.1],[-0.6,168.2],[1.9,189.4],[2.7,191.2],[3.1,208.9],[3.7,209.3]]]}};
const MOVE_LOOKS = { 'grove/11': 'grove' };

// ================================================================================================ SCENE_UI
const SC_VS = `
attribute vec2 p; uniform vec4 img, uvr, m, n; uniform vec3 A, B, cam, pr; uniform vec2 res; uniform float kind; varying vec2 uv, sp;
vec2 bend(vec2 q, float soft){  // q.x from the axis, q.y 0 = head .. 1 = feet, in body heights. The legs (below .6) keep their shape: only a breath above them.
  float t=m.x, up=1.-smoothstep(.40,.62,q.y); vec2 o=vec2(0.); float br=sin(t*1.75);
  o.x+=q.x*exp(-pow((q.y-.27)/.10,2.))*.03*br; o.y-=.005*(.5+.5*br)*up; o.x+=.0055*sin(t*.85)*up*(1.-q.y);
  float hw=(1.-smoothstep(.135,.215,q.y))*(1.-smoothstep(.13,.3,abs(q.x))), ha=.026*sin(t*.62)+.011*sin(t*1.37)+m.z*.06; vec2 hr=q-vec2(0.,.185); o+=hw*vec2(-hr.y*ha,hr.x*ha);
  float rr=clamp(q.x/.17,-1.,1.); o.x+=m.z*sqrt(1.-rr*rr)*.022*up;
  float side=smoothstep(.09,.24,abs(q.x))*smoothstep(.02,.3,q.y)*(1.-smoothstep(.60,.80,q.y)), hem=smoothstep(.44,.56,q.y)*(1.-smoothstep(.56,.68,q.y))*.35, w=max(soft*smoothstep(.10,.62,q.y), max(side*.3,hem)*m.w);
  float wave=sin(t*2.1-q.y*7.5+q.x*5.)+.5*sin(t*3.4-q.y*12.+1.); o.x+=w*.0085*wave+m.y*w*(.05+.05*soft)*(.4+q.y); o.y+=w*.004*sin(t*2.6+q.x*14.)-w*soft*abs(m.y)*.03; return o;
}
vec2 ridden(vec2 q){            // a standing mount: it breathes, turns its head, the tail sways; its legs stand still
  float t=m.x, back=1.-smoothstep(.55,.78,q.y); vec2 o=vec2(0.); float br=sin(t*1.6); o.y-=.005*(.5+.5*br)*back;
  float head=smoothstep(.14,.36,q.x)*back; o.y+=head*.007*sin(t*1.1); o.x+=head*.005*sin(t*.8);
  float tail=smoothstep(.22,.46,-q.x)*back; o.x+=tail*.018*sin(t*1.4-q.y*5.); o.y+=tail*.012*sin(t*1.1+q.x*6.); return o;
}
vec2 wing(vec2 q){              // both wings in one picture: every part turns about the root, more toward the tips, so there is no cut
  vec2 r=q-pr.xy; float s=r.x<0.?-1.:1., d=abs(r.x), k=smoothstep(0.,.20,d), a=s*(n.x*k+n.y*smoothstep(.15,.8,d)); r.x*=mix(1.,s<0.?n.z:n.w,k); float c=cos(a), e=sin(a); return pr.xy+vec2(r.x*c-r.y*e,r.x*e+r.y*c);
}
void main(){
  vec2 q=img.xy+p*img.zw; if(kind>.5&&kind<1.5) q+=bend(q,pr.x); else if(kind>1.5&&kind<2.5) q+=bend(pr.xy,0.); else if(kind>2.5&&kind<3.5) q+=ridden(q); else if(kind>3.5&&kind<4.5) q=wing(q);
  vec2 w=vec2(dot(A.xy,q)+A.z,dot(B.xy,q)+B.z), s=w*cam.x+cam.yz; uv=uvr.xy+p*uvr.zw; sp=p; gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0.,1.);
}`;
const SC_FS = `precision highp float; varying vec2 uv, sp; uniform sampler2D tx; uniform vec4 grade; uniform vec4 tint; uniform vec4 fx; uniform vec3 sweep;
void main(){                    // grade: saturation, contrast, brightness, hue; tint: rgb + alpha; fx: blur (mip), additive, flat colour, veil
  vec4 c=texture2D(tx,uv,fx.x); if(c.a<.004) discard; vec3 g=c.rgb/c.a;
  if(grade.w!=0.){ float a=grade.w, cs=cos(a), sn=sin(a); vec3 k=vec3(.57735); g=g*cs+cross(k,g)*sn+k*dot(k,g)*(1.-cs); }
  g=mix(vec3(dot(g,vec3(.299,.587,.114))),g,grade.x); g=((g-.5)*grade.y+.5)*grade.z;
  if(sweep.x>0.){ float d=fract(sp.x*.8+sp.y*.55-sweep.y)-.5; g+=sweep.x*(vec3(1.)*exp(-d*d*900.)+vec3(1.,.6,.9)*.5*exp(-(d+.05)*(d+.05)*700.)+vec3(.6,.95,1.)*.5*exp(-(d-.05)*(d-.05)*700.)); }
  if(fx.w>0.) g=mix(g,vec3(.106,.18,.353),.36*(1.-smoothstep(0.,.42,sp.y))*fx.w);
  g=mix(clamp(g,0.,1.),vec3(1.),fx.z)*tint.rgb; float a=c.a*tint.a; gl_FragColor=vec4(g*a,a*(1.-fx.y));
}`;
const sc = { gl: null, cv: null, L: null, bad: false, tex: new Map(), W: 0, H: 0, q: 1, raf: 0, last: 0, E: 0, I: 0, ms: 17, slow: 0, qMax: 2, lost: 0, sizes: 0, sizeAt: 0, t: 0, fig: null, want: '', s: LiveFig.fresh(), r: 0, kind: 'run', f: 0, hold: 0, flap: 0, puffs: [], flyers: new Map(), say: null, hits: [], elfs: null, drew: 0 };
const SC_ID = [1, 0, 0, 0, 1, 0];                                                     // 2 x 3 matrices as [a, b, x, c, d, y]
const scMul = (P, Q) => [P[0] * Q[0] + P[1] * Q[3], P[0] * Q[1] + P[1] * Q[4], P[0] * Q[2] + P[1] * Q[5] + P[2], P[3] * Q[0] + P[4] * Q[3], P[3] * Q[1] + P[4] * Q[4], P[3] * Q[2] + P[4] * Q[5] + P[5]];
const scAt = (x, y, sx = 1, sy = sx, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn); return [c * sx, -s * sy, x, s * sx, c * sy, y]; };
function sceneOn() { return !sc.bad && typeof document !== 'undefined' && typeof document.createElement === 'function' && typeof requestAnimationFrame === 'function' && scInit(); }
function scInit() {
  if (sc.gl) return true; if (sc.bad) return false; try {
    const cv = document.createElement('canvas'), gl = cv.getContext?.('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) { sc.bad = true; return false; } cv.className = 'sc-cv'; cv.setAttribute('aria-hidden', 'true');
    const sh = (k, src) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, SC_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, SC_FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link'); gl.useProgram(pr);
    const grid = (X, Y) => { const v = [], ix = []; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) v.push(i / X, j / Y); for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i, b = a + X + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
      const o = gl.createVertexArray(); gl.bindVertexArray(o); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return [o, ix.length]; };
    const L = {}; for (const u of ['img', 'uvr', 'm', 'n', 'A', 'B', 'cam', 'pr', 'res', 'kind', 'grade', 'tint', 'fx', 'sweep']) L[u] = gl.getUniformLocation(pr, u); L.quad = grid(1, 1); L.mesh = grid(LiveFig.nx, LiveFig.ny);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(.81, .88, .92, 1);
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); sc.lost++; cv.remove(); sc.gl = sc.cv = sc.fig = null; sc.want = ''; sc.tex.clear(); if (typeof screen !== 'undefined' && screen === 'home') setTimeout(() => { const hud = strollHud(); if (!hud) return; if (sceneOn()) sceneHome(hud); else home(); }, 300); });
    Object.assign(sc, { gl, cv, L }); return true;
  } catch (e) { console.warn('Home scene off:', e.message); sc.bad = true; return false; }
}
// ---- textures. scTex('id') = a picture of the game by its id (null until it is there); scMade(key, w, h, draw) = one we draw ourselves (names, clouds, light).
function scUp(src, w, h, mip = true) { const gl = sc.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return { t, w, h, used: sc.t }; }
function scTex(id, src = '', mip = true) {
  const key = src ? 'src:' + id : id, e = sc.tex.get(key); if (e) { e.used = sc.t; return e.t ? e : null; } const slot = { t: null, used: sc.t }; sc.tex.set(key, slot); const im = new Image(), gl = sc.gl; im.decoding = 'async'; im.src = src || artPath(id);
  (im.decode ? im.decode() : new Promise((a, b) => { im.onload = a; im.onerror = b; })).then(() => { if (sc.gl !== gl || sc.tex.get(key) !== slot) return; Object.assign(slot, scUp(im, im.naturalWidth, im.naturalHeight, mip)); }).catch(() => { }); return null;
}
function scMade(key, w, h, draw) { let e = sc.tex.get(key); if (!e) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); e = scUp(c, w, h); sc.tex.set(key, e); } e.used = sc.t; return e; }
function scSweepTex(all) { const gl = sc.gl; for (const [k, e] of sc.tex) if (e.t && (all || sc.t - e.used > 25)) { gl.deleteTexture(e.t); sc.tex.delete(k); } }
const scDot = () => scMade('_dot', 128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#ffffff8c'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const scRing = () => scMade('_ring', 256, 256, (x) => { x.strokeStyle = '#ffffffd0'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); });
// ---- one picture. M = matrix; o: uv, a (alpha), g (saturation, contrast, brightness, hue), c (colour), blur, add, flat, veil, kind + pr + n (bending), sweep
function scPic(T, M, x, y, w, h, o = {}) {
  if (!T) return; const gl = sc.gl, L = sc.L; gl.uniform4f(L.img, x, y, w, h); gl.uniform4f(L.uvr, ...(o.uv || [0, 0, 1, 1])); gl.uniform3f(L.A, M[0], M[1], M[2]); gl.uniform3f(L.B, M[3], M[4], M[5]); gl.uniform1f(L.kind, o.kind || 0); if (o.pr) gl.uniform3f(L.pr, ...o.pr); if (o.n) gl.uniform4f(L.n, ...o.n);
  gl.uniform4f(L.grade, ...(o.g || [1, 1, 1, 0])); const c = o.c || [1, 1, 1]; gl.uniform4f(L.tint, c[0], c[1], c[2], o.a ?? 1); gl.uniform4f(L.fx, o.blur ?? -.5, o.add || 0, o.flat || 0, o.veil || 0); gl.uniform3f(L.sweep, ...(o.sweep || [0, 0, 0]));
  gl.bindTexture(gl.TEXTURE_2D, T.t); const [v, n] = o.kind ? L.mesh : L.quad; gl.bindVertexArray(v); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
}
const scHex = h => { const n = parseInt(String(h).replace('#', '').slice(0, 6).padEnd(6, 'f'), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const scGlow = (x, y, w, h, col, a, add = 1) => scPic(scDot(), SC_ID, x - w / 2, y - h / 2, w, h, { c: col, a, add, flat: 1 });
// ---- her look as layers in one frame (the wardrobe's own compositor), prepared once per look and shrunk to what the screen can show
function scFigure(im, w, h, ride) {
  const n = 200, k = n / h, W = Math.max(1, Math.round(w * k)), c = document.createElement('canvas'); c.width = W; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, n); const d = x.getImageData(0, 0, W, n).data, op = (i, j) => d[(j * W + i) * 4 + 3] > 90;
  const l = Math.floor(W * (ride ? .1 : .4)), r = Math.ceil(W * (ride ? .9 : .6)); let top = 0, bot = n - 1; const row = j => { for (let i = l; i < r; i++) if (op(i, j)) return true; return false; };
  while (top < n - 1 && !row(top)) top++; while (bot > top && !row(bot)) bot--; let sx = 0, m = 0; for (let j = top; j < top + (bot - top) * (ride ? 1 : .16); j++) for (let i = Math.floor(W * (ride ? 0 : .3)); i < W * (ride ? 1 : .7); i++) if (op(i, j)) { sx += i; m++; }
  return [(m ? sx / m : W / 2) / n, top / n, Math.max(.2, (bot - top) / n)];
}
function scShrink(im, w, h, k) { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return c; }
function scLookKey() { const mt = currentMount(); if (typeof heroPainted === 'function' && heroPainted()) return 'p:' + reinaWorldLookPath() + '|' + (mt?.id || ''); const L = dyedLook(); return ['w', L.dress, L.hair, mt ? '' : S.atelier?.weapon, S.reinaFashion?.equipped, fashionWing()?.id, wardrobeExtrasTag(), mt?.id || ''].join('/'); }
// The rider alone (dress + hair on the saddle, no mount), for mounts that have a painted gallop.
async function scRider(dress, hair) { const [base, cloth, locks] = await Promise.all(['fit-control-mount-rider', dyeArt('fit-control-mount-', dress), 'fit-control-mounthair-' + hair].map(id => dyeImage(id))), c = document.createElement('canvas'); c.width = 1024; c.height = 980; const x = c.getContext('2d'), tall = locks.naturalHeight * 1024 / locks.naturalWidth > 950, hy = tall ? 0 : 44, hh = tall ? 980 : 936, part = (y0, y1) => { x.save(); x.beginPath(); x.rect(0, y0, 1024, y1 - y0); x.clip(); x.drawImage(locks, 0, hy, 1024, hh); x.restore(); }, behind = hair === 11 || wardrobeBackHairs.has(hair); x.drawImage(base, 0, 44, 1024, 936); if (behind) part(182, 980); x.drawImage(cloth, 0, 44, 1024, 936); if (behind) part(0, 184); else x.drawImage(locks, 0, hy, 1024, hh); return c; }
async function scBuild() {
  const mt = currentMount(), painted = typeof heroPainted === 'function' && heroPainted(), K = .60, up = (im, w, h, k = K) => { const c = scShrink(im, w, h, k); return scUp(c, c.width, c.height); };
  if (mt) {
    let still, rider = []; const has = MOVE_STEEDS[mt.id];
    if (painted) { const A = RIDE_AT.mounts?.[mt.id], R = RIDE_AT[HERO_ART[S.hero.cls].art]?.[saberLook().id]; if (!A || !R) return null; still = document.createElement('canvas'); still.width = 1024; still.height = 980; const x = still.getContext('2d'); const cell = async ([n], c, id) => { const im = await styleImage(artPath(id)); return [im, 1024 * (c % 4), 936 * (c >> 2)]; };
      const a = await cell(A, A[1], 'male-mounts-' + A[0]), b = await cell(R, R[1], HERO_ART[S.hero.cls].art + '-riders-' + R[0]); for (const [im, u, v] of [a, b]) x.drawImage(im, u, v, 1024, 936, 0, 44, 1024, 936); if (has) { const c = document.createElement('canvas'); c.width = 1024; c.height = 980; c.getContext('2d').drawImage(b[0], b[1], b[2], 1024, 936, 0, 44, 1024, 936); rider = [c]; } }
    else { const L = dyedLook(); still = await composeMountedCanvas(L.dress, L.hair, mt.id); if (has) rider = [await scRider(L.dress, L.hair)]; }
    const f = scFigure(still, 1024, 980, true); return { ride: mt.id, wid: painted ? '' : fashionWing()?.id, w: 1024, h: 980, fig: f, body: up(still, 1024, 980, .8), rider: rider[0] ? up(rider[0], 1024, 980, .8) : null };
  }
  if (painted) { const im = await styleImage(reinaWorldLookPath()), w = im.naturalWidth, h = im.naturalHeight; return { painted: true, w, h, fig: scFigure(im, w, h), body: up(im, w, h, Math.min(1, 960 / h)), col: scHex(saberLook()?.col || '#ffd36a') }; }
  const { dress, hair } = dyedLook(), weapon = S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13), wid = fashionWing()?.id || '', tag = wardrobeExtrasTag(), fire = wingFire(wid);
  const soft = ['cloakBack', 'backItem', 'tailBack', 'hairBack', 'garmentBack'], top = ['gripFingers', 'hairFront', 'accessoriesFront'], core = WonderWardrobe.slots.filter(s => !['wingsBack', 'weaponBack', 'weapon', ...soft, ...top].includes(s)), C = (only, w = wid) => composeWardrobeCanvas(dress, hair, weapon, w, tag, only);
  const a = await C(soft), b = await C(core), c = await C(top), bow = await C(['weapon']), str = await C(['weaponBack']), wg = wid ? await C(['wingsBack']) : null, wf = fire ? await C(['wingsBack'], fire) : null, w = b.width, h = b.height, fig = scFigure(b, w, h), one = bowGlow(bow), arc = document.createElement('canvas'); arc.width = w; arc.height = h; for (const c2 of [str, bow]) arc.getContext('2d').drawImage(c2, 0, 0);
  const wb = wg ? nbBox(wg) : null; return { w, h, fig, wid, soft: up(a, w, h), body: up(b, w, h), top: up(c, w, h), bow: up(arc, w, h), glow: scHex2(one.glowColor), wing: wg ? up(wg, w, h) : null, fire: wf ? up(wf, w, h) : null, fx: supWingFxKind(wid), fxn: Math.min(14, wingFxN(wid)), rb: !!wingRainbow(wid),
    grip: [((w / 2 - 500) / 2 + 396) / (h / 2) - fig[0], ((h / 2 - 800) + 377) / (h / 2) - fig[1]].map(v => v / fig[2]), root: wb ? [((wb[0] + wb[2]) / 2 / h - fig[0]) / fig[2], ((wb[1] + (wb[3] - wb[1]) * (wingFlap(wid) || .58)) / h - fig[1]) / fig[2]] : null };
}
function scHex2(col) { const m = /hsl\((\d+)/.exec(col || ''); if (!m) return scHex(col || '#ffd36a'); const h = m[1] / 60, x = 1 - Math.abs(h % 2 - 1), v = [[1, x, 0], [x, 1, 0], [0, 1, x], [0, x, 1], [x, 0, 1], [1, 0, x]][Math.floor(h) % 6]; return v.map(a => .15 + a * .85); }
function scFigDrop(f) { if (f && sc.gl) for (const k of ['soft', 'body', 'top', 'bow', 'wing', 'fire', 'rider']) if (f[k]) sc.gl.deleteTexture(f[k].t); }
function scLook() { const key = scLookKey(); if (key === sc.want) return; sc.want = key; const gl = sc.gl; scBuild().then(f => { if (sc.want !== key || sc.gl !== gl) { if (sc.gl === gl) scFigDrop(f); return; } if (!f) { sc.want = ''; return; } f.key = key; scFigDrop(sc.fig); sc.fig = f; }).catch(e => { console.warn('Home scene look:', e.message); }); }
// ---- drawing
const SC_HERO = [1.12, 1.06, 1.05, 0];
function scWingsBack(f, M, wid, hue, a) {   // standing: the composed wings, bent as one picture; idle slow, in the air deep strokes
  const s = sc.s, up = strollP.air, b = .5 - .5 * Math.cos(s.flap), amp = -(.05 + .20 * up) * b + .05 * up, nar = 1 - (.07 + .12 * up) * b, y = Math.max(-1, Math.min(1, s.yaw)) * .14, box = [-f.fig[0] / f.fig[2], -f.fig[1] / f.fig[2], f.w / f.h / f.fig[2], 1 / f.fig[2]], o = { kind: 4, pr: [f.root[0], f.root[1], 0], n: [amp, amp * .7, nar * (1 - y), nar * (1 + y)] }, sweep = [.35, sc.t * .16, 0];
  scPic(f.wing, M, ...box, { ...o, blur: 3.6, add: 1, a: .30 * a, g: [1.3, 1, 1.1, hue] }); const cy = f.fire ? .5 - .5 * Math.cos(sc.t * .628) : 0, hot = f.fire ? Math.max(0, Math.min(1, (cy - .3) / .4)) : 0; scPic(f.wing, M, ...box, { ...o, g: [1.12, 1.06, 1.05, hue], sweep, a: a * (hot > .98 ? 0 : 1) }); if (hot > 0) scPic(f.fire, M, ...box, { ...o, g: SC_HERO, sweep, a: a * hot });
}
function scParts(kind, n, cx, cy, w, h, seed = 0) {   // the wings' own particles: they rise (embers, stars) or sink (snow, feathers) round the wings
  const k = SUPFX_KINDS.indexOf(kind), T = k >= 0 && scTex('supfx-parts'); if (!T) return; const N = SUPFX_KINDS.length, sink = /snow|feather|crystal/.test(kind);
  for (let i = 0; i < n; i++) { const u = (i * .618034 + .07) % 1, d = 3 + i % 5 * .6, p = (sc.t / d + i * .37 + seed) % 1, side = i % 2, x = cx + (side ? .12 + u * .42 : -.54 + u * .42) * w + Math.sin(sc.t * 1.3 + i) * w * .015, y = cy + ((i * .381966 + .13) % 1 - .5) * h + (sink ? p - .5 : .5 - p) * h * .5, z = w * (.045 + (i * 7 % 5) * .008), a = Math.sin(p * Math.PI); scPic(T, scAt(x, y, 1, 1, i + (sink ? sc.t * .6 : 0)), -z / 2, -z / 2, z, z, { uv: [k / N, 0, 1 / N, 1], a: a * .9 }); }
}
function scHeroStand(f, x, y, H, lean, a) {
  const s = sc.s, M = scMul(scAt(x, y - H * .45, 1, 1, lean), [H, 0, 0, 0, H, -H * .55]), box = [-f.fig[0] / f.fig[2], -f.fig[1] / f.fig[2], f.w / f.h / f.fig[2], 1 / f.fig[2]], hue = f.rb ? sc.t * .7 % 6.283 : 0, m = sc.gl;
  m.uniform4f(sc.L.m, s.t, s.hair, s.yaw, f.painted ? .8 : .5); if (f.painted) { scGlow(x, y - H * .55, H * 1.1, H * 1.25, f.col, .22 * a); scPic(f.body, M, ...box, { kind: 1, pr: [0, 0, 0], g: SC_HERO, a }); scSparks(x, y, H, f.col, a); return; }
  if (f.wing) { scWingsBack(f, M, f.wid, hue, a); if (f.fx && a > .9) scParts(f.fx, f.fxn, x, y - H * .78, H * 1.25, H * .95); }
  scPic(f.soft, M, ...box, { kind: 1, pr: [1, 0, 0], g: SC_HERO, a }); scPic(f.body, M, ...box, { kind: 1, pr: [0, 0, 0], g: SC_HERO, a }); const hang = { kind: 2, pr: [f.grip[0], f.grip[1], 0] }, pulse = .30 + .12 * Math.sin(sc.t * 2.6);
  scPic(f.bow, M, ...box, { ...hang, blur: 3.4, add: 1, flat: 1, c: f.glow, a: pulse * a }); scPic(f.bow, M, ...box, { ...hang, g: SC_HERO, a, sweep: [.5, sc.t * .28, 0] }); scPic(f.top, M, ...box, { kind: 1, pr: [0, 0, 0], g: SC_HERO, a }); if (a > .9) scSparks(x + H * .1, y, H, f.glow, a);
}
function scSparks(x, y, H, col, a) { for (let i = 0; i < 7; i++) { const p = (sc.t / (2.2 + i % 4 * .35) + i * .43) % 1, u = (i * .618) % 1 - .5, z = H * (.018 + (i % 3 ? 0 : .012)), r = Math.sin(p * Math.PI) * a; scGlow(x + u * H * .6, y - H * (.35 + .25 * ((i * .37) % 1)) - p * H * .22, z * 2, z * 2, col.map(v => .4 + v * .6), r); } }
function scHalfWing(T, root, s, turn, sx, a, hue, wid) { const w = T.w / 2, ry = (wingFlap(wid) || .58) * T.h; scPic(T, scMul(root, scAt(0, 0, s * sx, s, turn)), -w, -ry, w, T.h, { uv: [0, 0, .5, 1], g: [1.12, 1.06, 1.05, hue], a }); }
function scHeld(G, hand, H, b, turn, a) {   // the bow she wears, upright in her front hand: b = {bow, fig, grip, w, h, glow}
  if (!b?.bow) return; const M = scMul(G, scMul(scAt(hand[0], hand[1], 1, 1, turn), [H, 0, -b.grip[0] * H, 0, H, -b.grip[1] * H])), box = [-b.fig[0] / b.fig[2], -b.fig[1] / b.fig[2], b.w / b.h / b.fig[2], 1 / b.fig[2]]; if (b.glow) scPic(b.bow, M, ...box, { blur: 3.4, add: 1, flat: 1, c: b.glow, a: .3 * a }); scPic(b.bow, M, ...box, { g: SC_HERO, a });
}
function scHeroMove(look, e, x, y, H, dir, a, wid = fashionWing()?.id, b = sc.fig) {
  const kind = e.kind;   // painted run / flight, facing the way she goes, the wings she wears at her back
  const [cw, ch, fx, base, dys, fy, hands] = MOVE_META[look][kind], T = b === sc.fig ? mvTex(look, kind) : scTex('move-' + look + '-' + kind, '', false), k = H / 690, i = Math.floor(e.f) % 16, run = kind === 'run', ox = -(fx - (run ? 118 : 170)) * k, oy = run ? -base * k : -(fy + 520) * k, dy = dys[i] * k, M = scAt(x, y, dir, 1), W = wid && scTex(wid), hue = wingRainbow(wid) ? sc.t * .7 % 6.283 : 0, G = scMul(M, [1, 0, 0, 0, 1, 0]);
  if (W) { const s = H * .98 / Math.max(W.w, W.h * 1.2), bt = Math.sin(e.flap), R = [ox + (fx - (run ? 92 : 104)) * k, oy + (fy + (run ? 132 : 128)) * k + dy], at = (dx, d) => scMul(G, scAt(R[0] + dx, R[1] + d)); scHalfWing(W, at(H * .035, -H * .012), s, (run ? .34 : .50) + bt * (run ? .09 : .34), run ? .66 : .74, a, hue, wid); scHalfWing(W, at(0, 0), s, (run ? .04 : .16) + bt * (run ? .12 : .42), run ? .84 : .92 - .1 * bt, a, hue, wid); if (wingFire(wid)) { const F = scTex(wingFire(wid)), cy = Math.max(0, Math.min(1, (.2 - .5 * Math.cos(sc.t * .628)) / .4)); if (F && cy > 0) { scHalfWing(F, at(0, 0), s, (run ? .04 : .16) + bt * (run ? .12 : .42), run ? .84 : .92 - .1 * bt, a * cy, 0, wid); } } }
  if (hands) scHeld(G, [ox + (hands[i][0] + (run ? 0 : 8)) * k, oy + hands[i][1] * k], H, b, run ? 1.42 : 1.0, a);
  scPic(T, G, ox, oy, cw * k, ch * k, { uv: [i % 4 / 4, (i >> 2) / 4, 1 / 4, 1 / 4], g: SC_HERO, a, blur: 0 });
}
function scRideWings(M, a, up, wid) { const W = wid && scTex(wid); if (!W) return; const F = RIDE_WING_FIT[/^w[0-3]$/.test(wid) ? 'starter' : 'wing'], h = F[2] * 980, w = h * W.w / W.h, x = F[0] * 1024 - w / 2, y = F[1] * 980, ry = y + (wingFlap(wid) || .58) * h, b = .5 - .5 * Math.cos(sc.s.flap), amp = -(.05 + .18 * up) * b + .04 * up, nar = 1 - (.07 + .10 * up) * b, H = h;
  scPic(W, scMul(M, [H, 0, 0, 0, H, 0]), x / H, y / H, w / H, h / H, { kind: 4, pr: [(x + w / 2) / H, ry / H, 0], n: [amp, amp * .7, nar, nar], g: [1.12, 1.06, 1.05, wingRainbow(wid) ? sc.t * .7 % 6.283 : 0], a, sweep: [.3, sc.t * .16, 0] }); const F2 = wingFire(wid) && scTex(wingFire(wid)), cy = Math.max(0, Math.min(1, (.2 - .5 * Math.cos(sc.t * .628)) / .4)); if (F2 && cy > 0) scPic(F2, scMul(M, [H, 0, 0, 0, H, 0]), x / H, y / H, w / H, h / H, { kind: 4, pr: [(x + w / 2) / H, ry / H, 0], n: [amp, amp * .7, nar, nar], g: SC_HERO, a: a * cy }); }
function scMount(f, x, y, H, dir, go, up, e = sc) {   // H = height of the standing picture's figure (rider + mount). The gallop is drawn so that the rider keeps her size.
  const K = H / (f.fig[2] * 980), P = scMul(scAt(x, y, dir, 1), [K, 0, -f.fig[0] * 980 * K, 0, K, -(f.fig[1] + f.fig[2]) * 980 * K]), st = MOVE_STEEDS[f.ride]?.run, T = st && scTex('move-' + f.ride + '-run', '', false), v = e.r, wid = f.wid;
  if (T && f.rider && v > .5) { const [cw, ch, sx, base, scl, seat, fr] = st, k = K / scl, i = Math.floor(e.f) % 16, j = (i + 1) % 16, q = e.f % 1, tl = fr[i][0] * (1 - q) + fr[j][0] * q, sy = fr[i][1], at = -(sx - (f.fig[0] * 980 - seat[0]) * -scl) * k, G = scMul(scAt(x, y, dir, 1), [k, 0, at, 0, k, -base * k]), an = tl * Math.PI / 180, R = scMul(G, scMul(scAt(sx, sy, scl, scl, an), [1, 0, -seat[0], 0, 1, -(seat[1] - 0)]));
    scRideWings(R, 1, .55, wid); scPic(T, G, 0, 0, cw, ch, { uv: [i % 4 / 4, (i >> 2) / 4, 1 / 4, 1 / 4], g: SC_HERO, blur: 0 }); scPic(f.rider, R, 0, 0, 1024, 980, { g: SC_HERO }); return; }
  const rock = go * Math.sin(sc.t * 9) * .035, Q = scMul(P, scMul(scAt(f.fig[0] * 980, 700, 1, 1, rock), [1, 0, -f.fig[0] * 980, 0, 1, -700 - go * Math.abs(Math.sin(sc.t * 9)) * 26])); scRideWings(Q, 1, up, wid);
  sc.gl.uniform4f(sc.L.m, sc.s.t, 0, 0, 0); const h = f.fig[2] * 980; scPic(f.body, scMul(Q, [h, 0, f.fig[0] * 980, 0, h, f.fig[1] * 980]), -f.fig[0] * 980 / h, -f.fig[1] * 980 / h, 1024 / h, 980 / h, { kind: 3, g: SC_HERO });
}
const SC_RAR = { c: '#dfe6f0', r: '#7fb6ff', e: '#c79bff', s: '#ffd76a', l: '#ffab5e' };
function scPet(p, a, B) {   // a = {x, y, dir, go}: breathing and swaying about its feet, gliding when it follows her
  const art = petArtId(p.id), T = scTex('pet-anim-' + art) || (!PET_ANIM_IDS.has(art) && scTex(p.pic, p.pic)), z = B * (p.big || .44) * Stroll.scaleAt(a.y, strollGeo.H), t = sc.t + p.slot * 1.9, fl = a.go * z * (.12 + .04 * Math.sin(t * 6)), x = strollGeo.x0 + a.x, y = strollGeo.y0 + a.y, col = scHex(p.col); if (!T) return;
  scShade(x, y, z * .62, .5 - a.go * .15); scGlow(x, y - z * .42, z * 1.25, z * 1.2, col, .16 + .05 * Math.sin(t * 1.7)); if (p.aura) { const A = scTex(p.aura, p.aura), w = z * 1.2; if (A) scPic(A, scMul(scAt(x, y - z * .02, 1, .34), scAt(0, 0, 1, 1, sc.t * .1)), -w / 2, -w / 2, w, w, { a: .9 }); }
  const anim = PET_ANIM_IDS.has(art), C = PET_ANIM_CELL, k = z / PET_ANIM_SQ, br = Math.sin(t / PET_BREATH_S * 6.283), M = scMul(scAt(x, y - fl, a.dir * (1 - PET_BREATH_X * br), 1 + PET_BREATH_Y * br, 0), scAt(0, 0, 1, 1, Math.sin(t / PET_SWAY_S * 6.283) * PET_SWAY_DEG * Math.PI / 180 + a.go * .10));
  if (anim) scPic(T, M, -C / 2 * k, -(PET_ANIM_PAD + PET_ANIM_SQ) * k, C * k, C * k, { uv: [0, 0, 1 / 3, 1], g: [1.08, 1.05, 1.03, 0] }); else scPic(T, M, -z / 2, -z, z, z * T.h / T.w, { g: [1.08, 1.05, 1.03, 0] });
  for (let i = 0; i < p.sp; i++) { const q = (t / 2.6 + i * .37) % 1; scGlow(x + ((i * .618) % 1 - .5) * z, y - z * (.1 + q * .9), z * .05, z * .05, col.map(v => .5 + v / 2), Math.sin(q * Math.PI)); }
}
function scShade(x, y, w, a) { scPic(scDot(), SC_ID, x - w / 2, y - w * .13, w, w * .25, { c: [.10, .14, .22], flat: 1, a: a * .85 }); }
// names: small canvases, drawn once per text
function scLabel(key, lines) {   // lines: [{t, c (fill), o (outline), f (px), b (bold), i}] or {mark}
  return scMade('txt:' + key, 640, 40 + lines.reduce((n, l) => n + l.f * 1.25, 0) | 0, (x, w) => { x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; let y = 14; for (const l of lines) { y += l.f; x.font = `800 ${l.f}px -apple-system,'Segoe UI',Arial,sans-serif`; if (l.pill) { const q = x.measureText(l.t).width + 44; x.fillStyle = l.pill; x.strokeStyle = '#e2c987'; x.lineWidth = 3; x.beginPath(); x.roundRect(w / 2 - q / 2, y - l.f - 6, q, l.f + 22, 20); x.fill(); x.stroke(); } if (l.o) { x.strokeStyle = l.o; x.lineWidth = l.f * .17; x.strokeText(l.t, w / 2, y); } x.fillStyle = l.c; x.fillText(l.t, w / 2, y); y += l.f * .25; } });
}
function scText(T, x, y, px, a = 1) { const z = strollCam.z, k = px / 40 / Math.pow(z, .55); scPic(T, SC_ID, x - T.w * k / 2, y - T.h * k, T.w * k, T.h * k, { a }); return [x - T.w * k * .3, y - T.h * k, x + T.w * k * .3, y]; }
// Over her: the guild, her name, a Limited Edition number. No title (user 2026-12-26: titles are only activated, they stay in the Titles room and do not hang over her).
function scHeroName(x, y, px) {
  const rk = typeof Advance !== 'undefined' ? Advance.rank(S) : 0, g = S.guild?.name, ed = typeof Editions !== 'undefined' ? Editions.owned(S)[0] : null, lines = [];
  if (g) lines.push({ t: `[${g}]`, c: '#a9dcff', o: '#23405f', f: 32 }); lines.push({ t: (rk > 0 ? `[R${rk}] ` : '') + heroNm(), c: '#c9f5a8', o: '#274a22', f: 40 }); if (ed) lines.push({ t: ed.run === 1 ? '1 of 1' : `No. ${ed.no} / ${ed.run}`, c: '#7a4a12', f: 26, pill: '#fff3cf' });
  scText(scLabel(lines.map(l => l.t).join('|'), lines), x, y, px);
}
// the other players: each stands on a floating island of this place (2026-12-25, user: "she stands on a pedestal and all the others just hang in the clouds")
const SC_ISLE = { garden: [0, 5], grove: [1], fortress: [2], bay: [3], spire: [4], snow: [6, 11], oasis: [7], crystal: [8], roost: [9], star: [10] };   // cells of place-isles (3 x 2, build-isles.py): the rosette at 50% / 43.4%; from 6 on the taller cells of place-isles2
function scFlyers() {
  const g = strollGeo, B = g.Bi || g.B0 || g.B, small = tgSmall(g), live = (tg.isles || []).length, slots = Together.islands[small ? 0 : 1] /* a phone with events in the right column has room for two */, list = [...(tg.isles || []), ...(typeof nbNow !== 'undefined' ? nbNow : [])].slice(0, slots), cells = SC_ISLE[placeNow().id] || [0], tall = cells[0] > 5, T = scTex(tall ? 'place-isles2' : 'place-isles'), seen = new Set(), draw = [];
  LiveFig.isles(list.length, { left: g.left, right: g.right, y0: g.y0, B }).forEach(([x, y, size], i) => { const p = list[i], k = nbLookKey(p.look), shot = nbShots.get(k); seen.add(p.id); if (!shot) nbWant(p.look); if (!shot || !T) return; const seed = Neighbors.frac('fly' + p.id), f = sc.flyers.get(p.id) || { a: 0, flap: seed * 20 }; f.a = 1; f.i = i; sc.flyers.set(p.id, f); draw.push({ p, i, shot, k, x, y: y + Math.sin(sc.t * .7 + seed * 9) * B * .012, h: B * size * (p.look.m ? .9 : 1), f, seed }); });
  for (const id of sc.flyers.keys()) if (!seen.has(id)) sc.flyers.delete(id);
  sc.isles = draw.map(({ p, x, y, h }) => ({ id: p.id, x, y, h: h / (p.look.m ? .9 : 1), ride: !!p.look.m }));
  for (const { p, i, shot, k, x, y, h: H, f, seed } of draw.sort((a, b) => a.y - b.y)) {
    const body = scTex(k + '#b', shot.body), wing = shot.wing ? scTex(k + '#w', shot.wing) : null; if (!body || shot.wing && !wing) { f.a = 0; continue; }
    const ride = !!p.look.m, iw = H * (ride ? 1.70 : 1.46), ih = iw * (tall ? .84 : .728), cell = cells[i % cells.length] % 6, flip = cells.length < 2 && i % 2 ? -1 : 1; scPic(T, scAt(x, y, flip, 1), -iw / 2, -ih * (tall ? .5095 : .434), iw, ih, { uv: [cell % 3 / 3, (cell / 3 | 0) / 2, 1 / 3, 1 / 2], g: [.92, .98, 1.03, 0], a: f.a });
    // everyone stands right on the rosette, never beside it (user: "some stand in the centre, others at the side: one sees at once that it is a bug"): the wings beat, nobody leaves the island
    scShade(x, y + H * .02, H * (ride ? .95 : .46), .75 * f.a); scGlow(x, y - H * .48, H * 1.25, H * 1.35, [1, .98, .92], .3); f.flap += sc.dt * 1.6; const dir = ride && i % 2 ? -1 : 1, py = y + H * (ride ? .06 : .03), h = H * shot.tall, w = h * shot.ar, foot = 1 - Math.min(shot.top, .5), bh = h * foot, M = scAt(x, py, dir, 1, 0), gr = [.98, 1, 1.05, 0], x0 = -w * shot.foot;
    { const on = strollP.on?.id === p.id && !strollP.target ? -strollP.on.side * H * (ride ? .34 : .25) : 0; f.sx = (f.sx || 0) + (on - (f.sx || 0)) * (1 - Math.exp(-sc.dt * 5)); M[2] += f.sx; }
    if (wing) { const b = .5 - .5 * Math.cos(f.flap), amp = -.10 * b; scPic(wing, scMul(M, [h, 0, 0, 0, h, 0]), x0 / h, -1, w / h, 1, { kind: 4, pr: [0, shot.root - 1, 0], n: [amp, amp * .6, 1 - .12 * b, 1 - .12 * b], g: gr, a: f.a }); }
    sc.gl.uniform4f(sc.L.m, sc.t + seed * 40, 0, 0, .6); scPic(body, scMul(M, [bh, 0, 0, 0, bh, -bh]), x0 / bh, -shot.top / foot, w / bh, h / bh, { kind: ride ? 3 : 1, pr: [0, 0, 0], g: gr, a: f.a });
    const fs = small ? 11 : 14, top = py - h * (1 - Math.min(shot.top, .2)) - 3, live = !p.ai; scText(scLabel('nb' + p.id + p.name, [{ t: p.name + (p.ai ? '  AI' : ''), c: p.from === 'own' ? '#ffe9a8' : live ? '#a9e8ff' : '#f4f8ff', o: p.from === 'own' ? '#5a3f12' : live ? '#17405c' : '#2b3a55', f: 38 }]), x, top, fs, f.a);
    sc.hits.push({ box: [x + f.sx - w * .3, py - h, x + f.sx + w * .3, py + 3], act: () => nbCard(p.id) }); if (live) { if (p.say && sc.t < p.sayTo) scSayAt(p.say, x, top - fs * 1.7, fs); } else if (sc.say?.id === p.id) { if (sc.t > sc.say.until) sc.say = null; else scText(scLabel('say' + sc.say.text, [{ t: sc.say.text, c: '#4a3420', f: 34, pill: '#fffdf4' }]), Math.max(g.left, Math.min(g.right, x)), top < g.H * .19 ? py + fs * 2.6 : top - fs * 1.7, fs * 1.1); }
  }
  if (tg.more) { const x = g.left + (g.right - g.left) * (small ? .74 : .5), y = g.y0 - B * (small ? 1.42 : 1.62), t = '+' + tg.more + ' more here', r = scText(scLabel('more' + t, [{ t, c: '#4a3420', f: 34, pill: '#fffdf4' }]), x, y, small ? 13 : 16); sc.hits.push({ box: [x - 62, y - 34, x + 62, y + 10], act: tgCrowd }); }
}
// Another player (or another hero of hers) on the platform: runs, flies and gallops like she does; looks without sheets glide.
function scPerson(e, B) {
  const g = strollGeo, k = nbLookKey(e.look), shot = nbShots.get(k); if (!shot) { nbWant(e.look); return; } const body = scTex(k + '#b', shot.body), wing = shot.wing ? scTex(k + '#w', shot.wing) : null, rider = shot.rider ? scTex(k + '#r', shot.rider) : null, bow = shot.held ? scTex(k + '#h', shot.held.src) : null, ride = e.look.m || ''; if (!body) return; e.a = Math.min(1, e.a + sc.dt * 2);
  const mv = !ride && e.look.c === 'archer' ? MOVE_LOOKS[e.look.d + '/' + e.look.h] : '', ok = ride ? rider && MOVE_STEEDS[ride] : mv && scTex('move-' + mv + '-run', '', false) && scTex('move-' + mv + '-fly', '', false); if (e.jump >= 0) { e.jump += sc.dt / 1.1; if (e.jump >= 1) e.jump = -1; }
  const high = e.y < g.floor - B * .06; scAnim(e, e.v || 0, !!ok, e.from === 'own' ? e.target : 0, ride, high, e.jump >= 0, sc.dt); const aloft = high || e.jump >= 0 || !ok && !ride && e.v > .15; e.air += ((aloft ? 1 : 0) - e.air) * (1 - Math.exp(-sc.dt * 5));
  const gy = Stroll.ground(e.y, g), H = B * Stroll.sizeAt(e.y, { ...g, B }), x = g.x0 + e.x, jump = e.jump >= 0 ? Math.sin(e.jump * Math.PI) ** 1.4 * B * (ride ? .25 : .55) : 0, up = (ok ? 0 : B * .07 * e.air) + jump, y = g.y0 + e.y - up, far = Math.min(1, (g.y0 + gy - y) / B / 1.1); scShade(x, g.y0 + gy, H * (ride ? 1.15 : .5) * (1 - far * .35), (.8 - far * .4) * e.a);
  if (ride) { const still = { ride, rider, wid: e.look.c === 'archer' ? e.look.g : '', fig: shot.fig, body: { t: body.t, w: body.w, h: body.h } }; if (ok && e.r > .5) scMount(still, x, y, H * 1.2, e.dir, 1, e.air, e); else { const h = H * 1.2 * shot.tall / shot.grow, w = h * shot.ar; scPic(body, scAt(x, y, e.dir, 1, Math.min(1, e.v || 0) * Math.sin(sc.t * 9) * .035), -w * shot.foot, -h, w, h, { g: SC_HERO, a: e.a }); } }
  else { if (e.r < 1) { const h = H * shot.tall / shot.grow, w = h * shot.ar, M = scAt(x, y, 1, 1, ok ? 0 : Math.max(-1, Math.min(1, e.vx / g.sp)) * .2), a = e.a * Math.min(1, 2.2 - e.r * 2.2), b = .5 - .5 * Math.cos(sc.t * (1.6 + 5 * e.air)), amp = -(.06 + .2 * e.air) * b; if (wing) scPic(wing, scMul(M, [h, 0, 0, 0, h, 0]), -w * shot.foot / h, -1, w / h, 1, { kind: 4, pr: [0, shot.root - 1, 0], n: [amp, amp * .6, 1 - .1 * b, 1 - .1 * b], g: SC_HERO, a }); scPic(body, M, -w * shot.foot, -h, w, h, { g: SC_HERO, a }); } if (e.r > 0 && ok) scHeroMove(mv, e, x, y, H, e.dir, e.a * Math.min(1, e.r * 2.2), e.look.g, bow && { ...shot.held, bow }); }
  const px = g.W < 500 ? 12 : 15, top = y - H * (ride ? 1.40 : Math.min(1.2, shot.tall / shot.grow * (1 - Math.min(shot.top, .2))) + .04), own = e.from === 'own', r = scText(scLabel('tg' + e.id + e.name + own, [{ t: e.name, c: own ? '#ffe9a8' : '#a9e8ff', o: own ? '#5a3f12' : '#17405c', f: 40 }]), x, top, px, e.a); sc.hits.push({ box: [x - H * .3, y - H * 1.05, x + H * .3, y], act: () => nbCard(e.id) }); if (e.say && sc.t < e.sayTo) scSayAt(e.say, x, r[1] - 4, px);
}
function scSayAt(text, x, y, px) { const g = strollGeo; scText(scLabel('say' + text, [{ t: text, c: '#4a3420', f: 34, pill: '#fffdf4' }]), Math.max(g.left, Math.min(g.right, x)), y, px * 1.1); }
function scPets() { if (sc.pets && sc.drew % 40) return sc.pets; const key = JSON.stringify([WonderGear.petTeam(S).slice(0, 3), S.petEvo?.st, S.paura?.look, S.paura?.hide]); if (sc.petsKey === key) return sc.pets; sc.petsKey = key; return sc.pets = WonderGear.petTeam(S).slice(0, 3).map((id, slot) => { if (!id) return null; const it = item(id), rk = HOME_PET_RAR[it.rarity] || 'r', evo = typeof PetEvo !== 'undefined' ? PetEvo.stage(S, id) : 0, au = typeof AuraRoom !== 'undefined' && S.paura && !AuraRoom.data(S).hide ? paArt(AuraRoom.look(S)) : ''; return { id, slot, pic: it.portrait || artPath(id), col: evo ? PetEvo.stages[evo].col : SC_RAR[rk], sp: HOME_PET_SPARKS[rk] || 3, aura: au }; }).filter(Boolean); }
function scDraw(dt) {
  const gl = sc.gl, g = strollGeo, p = strollP, cam = strollCam, q = sc.q, f = sc.fig, B = g.B; sc.hits = []; gl.viewport(0, 0, sc.cv.width, sc.cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(sc.L.res, g.W, g.H + sc.E); gl.uniform3f(sc.L.cam, cam.z, g.W / 2 - cam.x * cam.z, g.H / 2 - cam.y * cam.z);
  const pl = placeNow(), bg = pl.id === 'garden' ? scTex('_garden', 'assets/sunny-garden.webp') : scTex(pl.art); if (bg) { sc.bg = bg; } const b = bg || (sc.bg?.t && [...sc.tex.values()].includes(sc.bg) ? sc.bg : null); if (b) { const k0 = Math.max(g.W / b.w, g.H / b.h) * 1.01, k = k0 * Stroll.near, w = b.w * k, h = b.h * k, bt = (g.H - b.h * k0) / 2 * Stroll.near; scPic(b, SC_ID, (g.W - w) / 2, bt, w, h, { blur: -.5 }); const low = g.H + sc.E - bt - h; if (low > 0) scPic(b, SC_ID, (g.W - w) / 2, bt + h - .5, w, low + 1, { uv: [0, 1, 1, -(low + 1) / h], blur: -.5 }); }   // where it is too short its last strip is mirrored
  scFlyers(); if (!f) return; const moving = Math.max(p.go, p.air), k = Stroll.sizeAt(p.y, g), H = B * k, x = g.x0 + p.x, gy = g.y0 + (p.on && !p.target ? p.y : Stroll.ground(p.y, g)), high = gy - (g.y0 + p.y), up = p.up * k, y = g.y0 + p.y - up;
  // under her feet: shadow, light, the aura and the radiance she wears, footsteps while she stands
  const ride = !!f.ride, far = Math.min(1, (high + up) / B / 1.1), aloftK = Stroll.clamp(1 - high / B, 0, 1); const pf = () => { sc.puffs = sc.puffs.filter(e => sc.t - e.t < .5); for (const e of sc.puffs) { const v = (sc.t - e.t) / .5, z = e.z * (.5 + v); scPic(scDot(), SC_ID, e.x - z / 2, e.y - z * .3 - v * 5, z, z * .5, { c: [1, .97, .9], flat: 1, a: .7 * (1 - v) }); } }; pf(); scShade(x, gy, H * (ride ? 1.15 : .5) * (1 - far * .35), (.8 - far * .4) * aloftK); if (!ride) scGlow(x, gy, H * .7, H * .16, [1, .95, .72], .35 * (1 - moving));
  if (!ride && !moving) { const st = WonderGear.companionState(S, 'footprint'), T = st.equipped && !st.hidden && scTex('comp-step-' + WonderGear.companionSkin(S, 'footprint').id + '-mark'); if (T) for (const [a, c, z] of [[.17, -.01, .16], [-.02, -.07, .13], [-.03, -.13, .10], [-.10, -.13, .09], [-.16, -.16, .07], [.20, -.10, .085]]) scPic(T, SC_ID, x + (a - z / 2 - .02) * H, gy + (c - z * .3) * H + H * .04, z * H, z * H * T.h / T.w, { a: .92 }); }
  if (!ride && S.radiance && typeof RadRoom !== 'undefined' && !RadRoom.data(S).hide) { const u = rxArt(RadRoom.look(S)), T = scTex(u, u), w = H * 1.05; if (T) scPic(T, scMul(scAt(x, gy, 1, .34), scAt(0, 0, 1, 1, sc.t * .06)), -w / 2, -w / 2, w, w, { a: .92 }); } if (!ride && S.rites?.aura) { const T = scTex('comp-rites-aura-' + S.rites.aura), w = H * 1.0; if (T) scPic(T, SC_ID, x - w / 2, gy - w * T.h / T.w + H * .04, w, w * T.h / T.w, { add: 1, a: .75 + .15 * Math.sin(sc.t * 2) }); }
  const set = !ride && typeof supWornSet === 'function' ? supWornSet() : null; if (set) { const col = scHex(set.hue); scGlow(x, y - H * .5, H * 1.3, H * 1.5, col, .34); scSparks(x, y, H * 1.1, col, 1); }
  const hero = () => {
    const look = mvLook(), run = sc.r; if (ride) { scMount(f, x, y, H * 1.2, p.face, p.go, p.air); return; } const lean = (look ? .12 : 1) * p.lean;
    if (run < 1) scHeroStand(f, x, y, H, lean, Math.min(1, 2.2 - run * 2.2)); if (run > 0 && look) scHeroMove(look, sc, x, y, H, p.dir, Math.min(1, run * 2.2));
  };
  const all = scPets().map(e => ({ y: (p.pets[e.slot] || {}).y ?? 0, d: () => p.pets[e.slot] && scPet(e, p.pets[e.slot], B) })); all.push({ y: Stroll.ground(p.y, g) - (high > B * .1 || p.on ? -99 : 0), d: hero, on: 1 }); for (const e of tgList()) if (e.x !== undefined) all.push({ y: Stroll.ground(e.y, g) - (e.y < g.floor - B * .1 ? 99 : 0), d: () => scPerson(e, B) }); all.sort((a, b) => a.y - b.y).forEach(e => e.d());
  const es = WonderGear.companionState(S, 'elf'); if (es.equipped && !es.hidden) { const u = companionIcon('elf', WonderGear.companionSkin(S, 'elf').id), T = scTex(u, u), z = H * .27; if (T) scPic(T, scAt(p.ex + g.x0 - H * (ride ? .52 : .40), p.ey + g.y0 - up - H * (ride ? 1.12 : .78) + Math.sin(sc.t * 2.2) * H * .02, 1, 1, Math.sin(sc.t * 1.1) * .06), -z / 2, -z / 2, z, z * T.h / T.w); }
  { const wn = fashionWing()?.id; if (wn && !f.painted) { scTex(wn); if (wingFire(wn)) scTex(wingFire(wn)); } }
  scHeroName(x, y - H * (ride ? 1.40 : 1.26) - (p.on ? (g.W < 500 ? 13 : 12) : 0), g.W < 500 ? 13 : 16);
  if (tg.sayText && sc.t < tg.sayTo) scSayAt(tg.sayText, x, y - H * (ride ? 1.62 : 1.5), g.W < 500 ? 13 : 16);
  if (p.mark && sc.t - p.mark[2] < .7) { const v = (sc.t - p.mark[2]) / .7, z = B * (.12 + .3 * v); scPic(scRing(), SC_ID, p.mark[0] - z / 2, p.mark[1] - z * .18, z, z * .36, { a: 1 - v, c: [1, .95, .75] }); }
  if (window.WOW_METER) { if (!(sc.drew % 30)) sc.meter = `${Math.round(1000 / sc.ms)} fps · x${sc.q.toFixed(1)} · ${sc.sizes}/${sc.lost}`; if (sc.meter) { gl.uniform3f(sc.L.cam, 1, 0, 0); const z = cam.z; strollCam.z = 1; scText(scLabel('m' + sc.meter, [{ t: sc.meter, c: '#fff', o: '#1b2e4a', f: 34 }]), g.W / 2, g.H * .985, 15); strollCam.z = z; } }
  const j = strollPress?.on && strollPress; if (j) { gl.uniform3f(sc.L.cam, 1, 0, 0); scPic(scDot(), SC_ID, j.x - 62, j.y - 62, 124, 124, { a: .34, flat: 1 }); scPic(scRing(), SC_ID, j.x - 52, j.y - 52, 104, 104, { a: .9 }); scPic(scDot(), SC_ID, j.x + j.dx - 34, j.y + j.dy - 34, 68, 68, { c: [1, .95, .78], a: 1 }); scPic(scDot(), SC_ID, j.x + j.dx - 26, j.y + j.dy - 26, 52, 52, { c: [1, .97, .86], a: 1 }); }
}
// The sheets of the look she wears now, or '' (a painted class, another dress).
function mvLook() { if (sc.fig?.ride || typeof registeredLook !== 'function' || (typeof heroPainted === 'function' && heroPainted())) return ''; const L = registeredLook(), k = MOVE_LOOKS[L.dress + '/' + L.hair]; if (!k || !MOVE_META[k]) return ''; const a = mvTex(k, 'run'), b = mvTex(k, 'fly'); return a && b ? k : ''; }
// A sheet of hers in the colour of her dye (dye.js), null until it is ready.
function mvTex(k, kind) { const id = 'move-' + k + '-' + kind, dress = dyedLook().dress; if (!Dyes.split(dress)[1]) return scTex(id, '', false); const u = dyeSheet(id, dress); return u ? scTex(id + '_' + dress, u, false) : null; }
// Frames of one person: e.r 0 = stands, 1 = the painted movement; e.f = frame 0..16; v = speed in shares of full speed.
function scAnim(e, v, can, led, ride, high, jump, dt) {
  v = Math.min(1.15, v); e.hold = v > .12 ? .3 : led ? Math.max(0, e.hold - dt) : 0; const want = can && (jump && !ride || e.hold > 0) ? 1 : 0; e.r = Math.max(0, Math.min(1, e.r + Math.max(-dt * 13, Math.min(dt * 13, want - e.r))));
  if (want && !ride) e.kind = high || jump ? 'fly' : 'run'; e.f = (e.f + dt * (ride ? 12 + 12 * v : e.kind === 'run' ? 12 + 12 * v : 13)) % 16; e.flap += dt * (e.kind === 'fly' ? 9 + 4 * v : 5);
}
function scStep(dt) {
  const p = strollP, g = strollGeo, ride = sc.fig?.ride, can = ride ? !!(MOVE_STEEDS[ride] && sc.fig.rider) : !!mvLook(), was = sc.f; scAnim(sc, Math.hypot(p.vx, p.vy) / g.sp, can, p.stick || p.target, ride, p.y < g.floor - g.B * .06 && !(p.on && !p.target), p.jump >= 0, dt);
  if (sc.r > .6 && p.y >= g.floor - 1 && [1, 9].some(n => was < n && sc.f >= n)) sc.puffs.push({ x: g.x0 + p.x - p.dir * g.B * .12, y: g.y0 + p.y, z: g.B * .16, t: sc.t }); LiveFig.step(sc.s, { vx: Math.max(-1.2, Math.min(1.2, p.vx / g.sp)), up: Math.max(p.air, .8 * p.go) }, dt);
}
function scTick(now) {
  sc.raf = 0; const hud = strollHud(); if (!hud || !sc.gl || sc.cv.nextSibling !== hud || document.hidden) return; sc.raf = requestAnimationFrame(scTick); const ms = now - sc.last, busy = strollBusy() || tgList().some(e => e.v > .02 || e.r > 0 || e.jump >= 0); if (ms < (busy ? (window.WOW_FPS === 30 ? 30 : 12) : 30)) return; if (document.getElementById('wowIdle')) return;
  const dt = Math.min(.05, Math.max(.001, ms / 1000)); sc.last = now; sc.dt = dt; if (busy) { sc.ms += (Math.min(ms, 120) - sc.ms) * .05; sc.slow = sc.ms > 25 && window.WOW_FPS !== 30 ? sc.slow + 1 : 0; if (sc.slow > 45 && sc.q > 1) { sc.slow = 0; sc.ms = 17; sc.qMax = Math.max(1, sc.q * .78); sc.W = 0; } } if (!strollStill() && motionAllowed()) sc.t += dt; if (!scSize(hud)) return; scLook(); strollStep(dt); tgStep(dt); scStep(dt); scDraw(dt); if (!busy) scFoot(now); sc.drew++; if (sc.drew % 600 === 0) scSweepTex();
}
// The painting goes on below the page of icons (sc.E): on her iPad the page ends ~20 px above the glass, and there the picture broke off in a hard line.
function scSize(hud) { const W = hud.clientWidth, H = hud.clientHeight; if (!W || !H) return false; if (sc.W && (Math.abs(sc.W - W) > 0 || Math.abs(sc.H - H) > 0) && strollGeo) { if (!sc.sizeAt) sc.sizeAt = performance.now(); if (performance.now() - sc.sizeAt < 260 || strollTouch.size) return true; }   // the window is still changing its size: wait until it rests
  sc.sizeAt = 0; if (sc.W !== W || sc.H !== H || sc.I !== innerWidth || !strollGeo) { sc.sizes++; const q = Math.min(2, sc.qMax, window.devicePixelRatio || 1); sc.W = W; sc.H = H; sc.I = innerWidth; sc.q = q; const R = hud.getBoundingClientRect(), T = H + (sc.E = Math.max(0, Math.ceil(document.body.getBoundingClientRect().bottom - R.bottom)) + 44); Object.assign(sc.cv.style, { left: R.left + 'px', top: R.top + 'px', width: W + 'px', height: T + 'px' }); sc.cv.width = Math.round(W * q); sc.cv.height = Math.round(T * q); strollGeo = strollMeasure(hud); } return true; }
// The last strip of the scene once more in #pageFoot (marks.js), under the canvas: her iPad cuts the canvas off where the page ends. Copied only when the scene rests, right after a picture was drawn.
function scFoot(now) { const f = document.getElementById?.('pageFoot'); if (!f || !sc.E || now - (sc.footAt || 0) < 1500) return; const key = [sc.W, sc.H, sc.q, sc.bg?.w, placeNow().id, Math.round(strollCam.x), Math.round(strollCam.y), strollCam.z.toFixed(2)].join(); if (sc.foot === key) return; sc.foot = key; sc.footAt = now;
  let c = f.querySelector('canvas'); if (!c) { c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0'; f.append(c); } const h = Math.round(sc.E * sc.q); c.width = sc.cv.width; c.height = h; c.style.width = sc.W + 'px'; c.style.height = sc.E + 'px'; c.getContext('2d')?.drawImage(sc.cv, 0, sc.cv.height - h, sc.cv.width, h, 0, 0, sc.cv.width, h); }
// home() has just drawn the page: the canvas goes in as its first child at once, so nothing flickers.
function sceneHome(hud) { if (!hud?.insertBefore || !sceneOn()) return; // The canvas lies BEHIND the page of icons, and that page is one still layer: over a moving canvas the iPad gave every icon a layer of its own and worked out its filter again for each picture.
  if (sc.cv.nextSibling !== hud) hud.parentNode.insertBefore(sc.cv, hud); hud.classList.add('sc'); strollGeo = null; sc.t0 ??= Date.now() / 1000 % 1e5; if (!sc.raf) { sc.last = performance.now() - 30; scTick(performance.now()); } }
function sceneSay(id, text, ms) { if (!sc.flyers.has(id)) return false; sc.say = { id, text, until: sc.t + ms / 1000 }; return true; }
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') { document.addEventListener?.('visibilitychange', () => { if (!document.hidden && screen === 'home' && sc.cv?.isConnected && !sc.raf) { sc.last = performance.now(); sc.raf = requestAnimationFrame(scTick); } }); let off = 0; if (typeof setInterval === 'function') setInterval(() => { if (screen === 'home' || !sc.gl) { off = 0; return; } if (++off === 8) { scSweepTex(true); sc.bg = null; } }, 5000); }
