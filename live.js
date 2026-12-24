'use strict';
// Living figure on the home screen (2026-12-24, user about the first stroll: "like some children's pop-up book"): the hero is still the same painting (any outfit,
// class or mount), but it is drawn by the graphics chip on a soft net that bends every frame, so nothing moves as one stiff piece of card: she breathes,
// shifts her weight, tilts her head, turns her body with depth (the middle of the figure moves more than its edges), her braid, cloak and skirt lag
// behind and swing out, in flight her legs trail and draw up, a mount's legs run and its back waves. No mirroring, no hopping.
// Rules (springs, the shader's inputs) in LiveFig; the canvas lies exactly where the pictures were; without WebGL the pictures simply stay.
const LiveFig = {
  pad: [.3, .14, .3, .16],                 // room around the picture for what swings out (left, top, right, bottom; shares of the box)
  nx: 40, ny: 56,                          // the net
  fresh: () => ({ t: 0, leg: 0, legV: 0, hair: 0, hairV: 0, yaw: 0, yawV: 0, lift: 0, liftV: 0, air: 0, run: 0, flap: 0, turn: 0 }),
  // One spring step: x is pulled to `to` (k = stiffness, c = damping); a soft one overshoots a little and settles.
  spring(o, x, to, k, c, dt) { const v = x + 'V'; o[v] += ((to - o[x]) * k - o[v] * c) * dt; o[x] += o[v] * dt; },
  // s = state, m = what she does now: vx, vy in shares of full speed, air 0..1 (how high off the ground), go 0..1 (under way), ride, dir (which way a mount faces)
  step(s, m, dt) {
    for (let left = Math.min(dt, .1); left > 1e-5; left -= 1 / 90) {
      const h = Math.min(left, 1 / 90); s.t += h;
      this.spring(s, 'leg', -m.vx, 46, 8, h); this.spring(s, 'hair', -m.vx, 24, 4.6, h); this.spring(s, 'yaw', m.vx, 60, 12, h); this.spring(s, 'lift', -m.vy, 30, 6, h);
      s.air += (m.air - s.air) * (1 - Math.exp(-h * 6)); s.run += h * (2.2 + 7.6 * m.go) * (m.ride ? 1 : 0); s.flap += h * (1.5 + 5.4 * Math.max(m.go, m.air * .75));
    }
    return s;
  },
  // Wings: how far each half is turned and narrowed (deg, scale). Idle: a slow opening; under way deep strokes; the far wing looks narrower in a turn.
  wing(s) { const d = Math.max(s.air, 0), b = .5 - .5 * Math.cos(s.flap), down = Math.pow(b, 1 + d * .5), a = 5 + 13 * d, n = .1 + .16 * d, y = Math.max(-1, Math.min(1, s.yaw)); return { l: [a * down - 4 * d, (1 - n * down) * (1 - .2 * y)], r: [-(a * down - 4 * d), (1 - n * down) * (1 + .2 * y)] }; }
};
if (typeof globalThis !== 'undefined') globalThis.LiveFig = LiveFig;

// ================================================================================================ LIVE_UI
const LFG_VS = `
attribute vec2 p;               // 0..1 over the picture
uniform vec4 img;               // picture in canvas px: x, y, w, h
uniform vec2 cv;                // canvas px
uniform vec3 fig;               // figure in the picture: axis x, top y, height (all as shares of the picture's height)
uniform vec4 m;                 // time, legs lag, hair lag, turn
uniform vec4 n;                 // air, lift, run phase, going
uniform vec3 kind;              // soft layer 1 / main 0, ride 1, amount of cloth wind
uniform vec2 rigid;             // >=0: the layer hangs on this point (a bow in her hand), as x, v of the figure
varying vec2 uv;
vec2 bend(vec2 q, float soft){  // q.x from the axis, q.y 0 = head .. 1 = feet, in body heights
  float t=m.x, air=n.x; vec2 o=vec2(0.);
  float br=sin(t*1.75); o.x+=q.x*exp(-pow((q.y-.27)/.10,2.))*.035*br; o.y-=.0055*(.5+.5*br)*(1.-smoothstep(.25,.9,q.y));
  float free=mix(1.-smoothstep(.62,.98,q.y),1.,air);                       // on the ground the feet stay where they are
  float mid=sin(3.14159*clamp(q.y,0.,1.)); o.x+=.0085*sin(t*.85)*mid*(1.-air*.5)+.006*sin(t*.85+1.4)*(1.-smoothstep(0.,.4,q.y));
  // head: a small tilt of its own about the neck, into the turn
  float hw=(1.-smoothstep(.135,.215,q.y))*(1.-smoothstep(.13,.3,abs(q.x))); float ha=.028*sin(t*.62)+.012*sin(t*1.37)+m.w*.07; vec2 hr=q-vec2(0.,.185); o+=hw*vec2(-hr.y*ha,hr.x*ha);
  // depth: a turn moves the middle of the figure more than its edges and narrows it a little
  float rr=clamp(q.x/.17,-1.,1.), dep=sqrt(1.-rr*rr); o.x+=m.w*dep*.034*(1.-.45*smoothstep(.5,1.,q.y)); o.x-=q.x*abs(m.w)*.07;
  // legs in the air: trail behind, draw up, one more than the other
  float l=clamp((q.y-.47)/.53,0.,1.), ll=l*l*(3.-2.*l); o.x+=m.y*(.16*ll+.09*l)*air-air*ll*q.x*.5; o.y-=air*(.045*ll+n.y*.05*ll);
  float side=smoothstep(-.035,.035,q.x); float kn=air*(.050+.026*sin(t*2.3)); o.y-=kn*ll*side; o.x+=air*.018*sin(t*2.3+.6)*ll*(side*2.-1.);
  // cloth and hair: a breeze that runs down them, and the lag of every start and stop
  float out_=smoothstep(.06,.24,abs(q.x))*smoothstep(.02,.3,q.y), hem=smoothstep(.44,.60,q.y)*(1.-smoothstep(.60,.74,q.y));
  float w=max(soft*smoothstep(.10,.62,q.y), kind.z*max(out_*.35,hem*.55))*free;
  float wave=sin(t*2.1-q.y*7.5+q.x*5.)+.5*sin(t*3.4-q.y*12.+1.); o.x+=w*(.0085+.008*air)*wave; o.y+=w*.004*sin(t*2.6+q.x*14.);
  o.x+=(m.z-m.y*.5*air)*w*(.05+.05*soft)*(.4+q.y); o.y-=w*soft*(n.y*.05+abs(m.z)*.03);
  return o;
}
vec2 ridden(vec2 q){            // a mount with its rider: legs run one after another, the back waves, the rider follows a moment later
  float t=m.x, go=n.w, ph=n.z; vec2 o=vec2(0.); float idle=1.-go;
  float leg=smoothstep(.70,1.,q.y), back=1.-smoothstep(.62,.9,q.y);
  float a=ph+(q.x>0.?0.:2.6)+q.x*2.2; float step=smoothstep(-.02,.02,q.x-.19)+smoothstep(-.02,.02,-q.x-.24); a+=step*.9;
  o.x+=go*leg*leg*.105*sin(a); o.y-=go*leg*(.012+.060*max(0.,cos(a)));
  o.y+=go*.022*sin(ph+q.x*3.2)*(1.-.4*leg); o.x+=go*.010*sin(ph+1.2)*back;
  float rid=(1.-smoothstep(.30,.62,q.y))*(1.-smoothstep(.10,.34,abs(q.x))); o.y+=go*rid*.012*sin(ph-1.1); o.x+=rid*(-m.w*.0+m.y*.02+.004*sin(t*.9));
  float head=smoothstep(.12,.36,q.x)*(1.-smoothstep(.5,.8,q.y)); o.y+=head*(.009*sin(t*1.3)*idle+.018*go*sin(ph+.9)); o.x+=head*.006*sin(t*.8);
  float tail=smoothstep(.20,.46,-q.x)*(1.-smoothstep(.45,.8,q.y)); o.x+=tail*(.020*sin(t*1.5-q.y*5.)+.02*go*sin(ph*.5-q.y*5.)); o.y+=tail*.014*sin(t*1.2+q.x*6.);
  float br=sin(t*1.6); o.y-=.006*(.5+.5*br)*back; o.x+=q.x*.008*br*back*(1.-go);
  return o;
}
void main(){
  vec2 q=vec2(p.x*img.z/img.w-fig.x,p.y-fig.y)/fig.z; vec2 o=kind.y>.5?ridden(q):bend(rigid.y>=0.?rigid:q,kind.x);
  vec2 c=img.xy+vec2(p.x*img.z,p.y*img.w)+o*fig.z*img.w; uv=p; gl_Position=vec4(c.x/cv.x*2.-1.,1.-c.y/cv.y*2.,0.,1.);
}`;
const LFG_FS = `precision mediump float; varying vec2 uv; uniform sampler2D tx;
void main(){ vec4 c=texture2D(tx,uv,-.6); if(c.a<.004) discard; gl_FragColor=c; }`;
let lfgGl = null, lfgCv = null, lfgLoc = null, lfgBad = false, lfgSet = null, lfgWant = '', lfgS = LiveFig.fresh(), lfgRaf = 0, lfgLast = 0, lfgBox = null;
function lfgInit() {
  if (lfgGl || lfgBad) return !!lfgGl; try {
    const cv = document.createElement('canvas'); cv.className = 'lfg-cv'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!gl) { lfgBad = true; return false; }
    const sh = (k, src) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, LFG_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, LFG_FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link'); gl.useProgram(pr);
    const X = LiveFig.nx, Y = LiveFig.ny, v = [], ix = []; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) v.push(i / X, j / Y); for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i, b = a + X + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    lfgLoc = {}; for (const u of ['img', 'cv', 'fig', 'm', 'n', 'kind', 'rigid', 'tx']) lfgLoc[u] = gl.getUniformLocation(pr, u); lfgLoc.n_ = ix.length;
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); lfgDrop(); lfgGl = null; lfgCv = null; });
    lfgGl = gl; lfgCv = cv; return true;
  } catch (e) { console.warn('Living figure off:', e.message); lfgBad = true; return false; }
}
// Back to the plain pictures (another look is being prepared, no WebGL, animations off).
function lfgDrop() { if (lfgSet && lfgGl) for (const l of lfgSet.layers) lfgGl.deleteTexture(l.tex); lfgSet = null; lfgWant = ''; lfgCv?.remove(); document.querySelectorAll?.('.city-hero.lfg,.city-wings.lfg').forEach(e => { e.classList.remove('lfg'); }); }
function lfgTex(src) { const gl = lfgGl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
// Where the figure is in its picture: the body's axis (the head's middle), the top of the head and the feet; read from the opaque pixels of the middle columns.
function lfgFigure(im, w, h, ride) {
  const n = 200, k = n / h, W = Math.max(1, Math.round(w * k)), c = document.createElement('canvas'); c.width = W; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, n); const d = x.getImageData(0, 0, W, n).data, op = (i, j) => d[(j * W + i) * 4 + 3] > 90;
  const l = Math.floor(W * (ride ? .1 : .4)), r = Math.ceil(W * (ride ? .9 : .6)); let top = 0, bot = n - 1; const row = j => { for (let i = l; i < r; i++) if (op(i, j)) return true; return false; };
  while (top < n - 1 && !row(top)) top++; while (bot > top && !row(bot)) bot--; let sx = 0, m = 0; for (let j = top; j < top + (bot - top) * (ride ? 1 : .16); j++) for (let i = Math.floor(W * (ride ? 0 : .3)); i < W * (ride ? 1 : .7); i++) if (op(i, j)) { sx += i; m++; }
  return [(m ? sx / m : W / 2) / n, top / n, Math.max(.2, (bot - top) / n)];
}
// The worn look as layers. Reina's hair, braid, cloak and tail behind her are a layer of their own, so they swing deeper than she does.
async function lfgLayers(hero) {
  if (hero.classList.contains('riding')) { const im = hero.querySelector(':scope>img:not(.rite-aura)'); if (!im?.complete || !im.naturalWidth || !/^(data|blob):/.test(im.src)) return null; const w = im.naturalWidth, h = im.naturalHeight; return { w, h, ride: true, fig: lfgFigure(im, w, h, true), layers: [{ im, kind: 0 }] }; }
  const e = typeof heroLiveLayers === 'function' ? heroLiveLayers() : null;
  if (e) {
    const { dress, hair } = registeredLook(), weapon = S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13), wings = fashionWing()?.id || '', tag = wardrobeExtrasTag();
    const soft = ['cloakBack', 'backItem', 'tailBack', 'hairBack', 'garmentBack'], top = ['gripFingers', 'hairFront', 'accessoriesFront'], core = WonderWardrobe.slots.filter(s => !['wingsBack', 'weaponBack', 'weapon', ...soft, ...top].includes(s));
    const [a, b, c, bw, st] = await Promise.all([soft, core, top, ['weapon'], ['weaponBack']].map(o => composeWardrobeCanvas(dress, hair, weapon, wings, tag, o)));
    const fig = lfgFigure(b, b.width, b.height), grip = lfgGrip(b.width / 2 - 500, b.height / 2 - 800, b.height / 2, fig);
    return { w: b.width, h: b.height, fig, grip, layers: [{ im: a, kind: 1 }, { im: st, kind: 0, rigid: grip }, { im: b, kind: 0 }, { im: bw, kind: 0, rigid: grip }, { im: c, kind: 0 }] };
  }
  const im = hero.querySelector('.hero-live.painted .hl-body'); if (!im?.complete || !im.naturalWidth || /svg/.test(im.src)) return null;
  return { w: im.naturalWidth, h: im.naturalHeight, fig: lfgFigure(im, im.naturalWidth, im.naturalHeight), layers: [{ im, kind: 0 }] };
}
// Her fist on the bow (frame 500 x 800) as a point of the figure: the bow hangs on it and never bends.
function lfgGrip(px, py, H, fig) { const g = [396, 377]; return [((px / 2 + g[0]) / H - fig[0]) / fig[2], ((py + g[1]) / H - fig[1]) / fig[2]]; }
function lfgOn() { return typeof document !== 'undefined' && motionAllowed() && !(typeof strollStill === 'function' && strollStill()); }
function lfgKey(hero) { if (hero.classList.contains('riding')) return 'r:' + (hero.querySelector(':scope>img:not(.rite-aura)')?.src.length || 0) + reinaLookPath(true); const e = typeof heroLiveLayers === 'function' ? heroLiveLayers() : null; const L = e ? registeredLook() : null; return e ? 'w:' + [L.dress, L.hair, S.atelier?.weapon, S.reinaFashion?.equipped, fashionWing()?.id, wardrobeExtrasTag()].join('/') : 'p:' + (hero.querySelector('.hl-body')?.src || ''); }
// Put the canvas where the pictures are (home() draws the page anew each time; the canvas itself is kept).
function lfgAttach(hud) {
  const hero = hud.querySelector('.city-hero'); if (!hero || !lfgOn()) { if (lfgSet) lfgDrop(); return false; } if (!lfgInit()) return false;
  const key = lfgKey(hero); if (key !== lfgWant) { if (lfgSet) lfgDrop(); lfgWant = key; const mine = key; lfgLayers(hero).then(L => { if (!L) { if (lfgWant === mine) lfgWant = ''; return; } if (lfgWant !== mine || !lfgGl) return; for (const l of L.layers) { l.tex = lfgTex(l.im); l.im = null; } lfgSet = L; }).catch(e => { console.warn('Living figure:', e.message); }); }
  if (!lfgSet) return false; const live = lfgSet.ride ? null : hero.querySelector('.hero-live'); if (!lfgSet.ride && !live) return false;
  const host = live || hero; if (lfgCv.parentElement !== host) { if (live) { const b = live.querySelector('.hl-body'); live.insertBefore(lfgCv, b); } else hero.appendChild(lfgCv); lfgBox = null; }
  if (!hero.classList.contains('lfg')) { hero.classList.add('lfg'); hud.querySelector('.city-wings.riding')?.classList.add('lfg'); }
  if (!lfgBox) { const w = host.clientWidth || host.offsetWidth, h = host.clientHeight || host.offsetHeight, [a, b, c, d] = LiveFig.pad, q = Math.min(2, window.devicePixelRatio || 1) * (live ? 1.125 : 1); if (!w || !h) return false; lfgBox = { w, h, q, x: a * w, y: b * h }; const W = w * (1 + a + c), H = h * (1 + b + d); lfgCv.width = Math.round(W * q); lfgCv.height = Math.round(H * q); Object.assign(lfgCv.style, { left: -a * w + 'px', top: -b * h + 'px', width: W + 'px', height: H + 'px' }); }
  return true;
}
function lfgDraw(m) {
  const gl = lfgGl, L = lfgSet, B = lfgBox, u = lfgLoc, s = lfgS; if (!gl || !L || !B) return; const k = Math.min(B.w / L.w, B.h / L.h), iw = L.w * k, ih = L.h * k;
  gl.viewport(0, 0, lfgCv.width, lfgCv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.img, (B.x + (B.w - iw) / 2) * B.q, (B.y + B.h - ih) * B.q, iw * B.q, ih * B.q); gl.uniform2f(u.cv, lfgCv.width, lfgCv.height); gl.uniform3f(u.fig, ...L.fig);
  gl.uniform4f(u.m, s.t, s.leg, s.hair, s.yaw); gl.uniform4f(u.n, s.air, s.lift, s.run, m.go);
  for (const l of L.layers) { gl.uniform3f(u.kind, l.kind, L.ride ? 1 : 0, L.grip ? .6 : .8); gl.uniform2f(u.rigid, ...(l.rigid || [0, -1])); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.drawElements(gl.TRIANGLES, u.n_, gl.UNSIGNED_SHORT, 0); }
}
// ---- Painted movement (2026-12-24, user: "as if she were cut out of wood or cardboard ... more animation"): looks that have their own animation sheets really
// RUN on the ground (16 painted frames) and FLY in the sky (16 frames), with the wings she wears beating at her back; standing still she is the living figure above.
// Sheets: scripts/build-move.py; a look = dress + hair (MOVE_LOOKS). Looks without sheets fly with the bending figure alone.
const MOVE_META = {"grove":{"run":[530,689,364,683,[0,1,4,3,2,2,-13,-12,-4,-4,2,2,2,2,-14,-14],89],"fly":[542,642,380,129,[0,-7,-14,-23,-31,-43,-54,-55,-55,-52,-49,-44,-39,-35,-31,-16],129]}};
const MOVE_LOOKS = { 'grove/11': 'grove' };
let mvCv = null, mvS = { r: 0, k: 'run', f: 0, flap: 0, hold: 0 };
const mvPics = new Map();
function mvPic(id) { if (!mvPics.has(id)) { const im = new Image(); mvPics.set(id, im); im.src = artPath(id); } const im = mvPics.get(id); return im.complete && im.naturalWidth ? im : null; }
// The sheets of the look she wears now, or '' (a mount, a painted class, another dress).
function mvLook() { if (typeof registeredLook !== 'function' || (typeof heroSaber === 'function' && heroSaber()) || currentMount()) return ''; const L = registeredLook(), k = MOVE_LOOKS[L.dress + '/' + L.hair]; return k && MOVE_META[k] ? k : ''; }
function mvReady() { const k = mvLook(); return k && mvPic('move-' + k + '-run') && mvPic('move-' + k + '-fly') ? k : ''; }
function mvDraw(hud, dt) {
  const hero = hud.querySelector('.city-hero'), look = mvReady(), p = strollP, g = strollGeo, live = hero?.querySelector('.hero-live'); if (!live || !g) return;
  const sky = p.y < g.floor - g.body * .04 || p.jump >= 0, sp = Stroll.speed * g.W, v = Math.min(1.1, Math.hypot(p.vx, p.vy) / sp), led = p.stick || p.target; mvS.hold = v > .14 ? .32 : led ? Math.max(0, mvS.hold - dt) : 0; const want = look && (p.jump >= 0 || mvS.hold > 0) ? 1 : 0;   // a turn on the spot does not stop her run
  mvS.r += Stroll.clamp(want - mvS.r, -dt * 13, dt * 13); if (!look || mvS.r <= 0) { mvS.r = 0; if (mvCv?.isConnected) { mvCv.style.opacity = '0'; live.style.opacity = ''; } return; }
  if (want) mvS.k = sky ? 'fly' : 'run'; const kind = mvS.k, [cw, ch, fx, base, dys, fy] = MOVE_META[look][kind], im = mvPic('move-' + look + '-' + kind), size = (lfgSet?.fig ? lfgSet.fig[2] : .78) * hero.offsetHeight * 1.125, k = size / 690, q = Math.min(2, window.devicePixelRatio || 1);
  if (!mvCv) { mvCv = document.createElement('canvas'); mvCv.className = 'mv-cv'; mvCv.setAttribute('aria-hidden', 'true'); } if (mvCv.parentElement !== hero) hero.appendChild(mvCv);
  const W = Math.round(size * 2.1), H = Math.round(size * 1.75), cx = W / 2, gy = H * .9; if (mvCv.width !== Math.round(W * q) || mvCv.height !== Math.round(H * q)) { mvCv.width = Math.round(W * q); mvCv.height = Math.round(H * q); Object.assign(mvCv.style, { width: W + 'px', height: H + 'px', left: hero.offsetWidth / 2 - cx + 'px', top: hero.offsetHeight * .985 - gy + 'px' }); }
  const was = mvS.f; mvS.f = (mvS.f + dt * (kind === 'run' ? 11 + 11 * v : 13)) % 16; const i = Math.floor(mvS.f); mvS.flap += dt * (kind === 'fly' ? 9 + 4 * v : 5);
  if (kind === 'run' && mvS.r > .6 && [1, 9].some(n => was < n && mvS.f >= n)) mvPuff(hud, g.cx + p.x - p.dir * size * .1, g.feet + p.y, size);
  const c = mvCv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; c.translate(cx, gy); c.scale(p.dir < 0 ? -1 : 1, 1);
  // the figure: her body's middle over the middle, feet on the ground (run) or the body a little above it (fly)
  const ox = -(fx - (kind === 'run' ? 118 : 170)) * k, oy = kind === 'run' ? -base * k : -(fy + 520) * k, dy = dys[i] * k, wid = fashionWing()?.id, wi = wid && mvPic(wid);
  if (wi) { const root = [ox + (fx - (kind === 'run' ? 92 : 104)) * k, oy + (fy + (kind === 'run' ? 132 : 128)) * k + dy], s = size * .98 / Math.max(wi.naturalWidth, wi.naturalHeight * 1.2), b = Math.sin(mvS.flap), fly = kind === 'fly', hw = wi.naturalWidth / 2, ry = (wingFlap(wid) || .58) * wi.naturalHeight;
    const wing = (turn, sx, x, y) => { c.save(); c.translate(root[0] + x, root[1] + y); c.rotate(turn); c.scale(s * sx, s); c.drawImage(wi, 0, 0, hw + 2, wi.naturalHeight, -hw, -ry, hw + 2, wi.naturalHeight); c.restore(); };
    wing((fly ? .50 : .34) + b * (fly ? .34 : .09), fly ? .74 : .66, size * .035, -size * .012); wing((fly ? .16 : .04) + b * (fly ? .42 : .12), fly ? .92 - .1 * b : .84, 0, 0); }
  c.drawImage(im, cw * (i % 4), ch * (i >> 2), cw, ch, ox, oy, cw * k, ch * k);
  mvCv.style.opacity = String(Math.min(1, mvS.r * 2.2)); live.style.opacity = String(Math.min(1, 2.2 - mvS.r * 2.2));
}
function mvPuff(hud, x, y, size) { if (hud.querySelectorAll('.mv-puff').length > 5) return; const e = document.createElement('i'); e.className = 'mv-puff'; const w = size * .13; Object.assign(e.style, { left: x - w / 2 + 'px', top: y - w * .34 + 'px', width: w + 'px', height: w * .42 + 'px' }); hud.appendChild(e); setTimeout(() => e.remove(), 520); }
function lfgTick(now) {
  lfgRaf = 0; const hud = typeof strollHud === 'function' ? strollHud() : null; if (!hud || document.hidden) return; lfgRaf = requestAnimationFrame(lfgTick); if (document.getElementById('wowIdle')) return;
  const p = strollP, g = strollGeo, busy = p.go > .01 || p.air > .01 || !!strollRaf, dt = (now - lfgLast) / 1000; if (dt < (busy && window.WOW_FPS !== 30 ? .012 : .030)) return; lfgLast = now;
  if (!lfgAttach(hud)) { if (lfgOn()) mvDraw(hud, Math.min(dt, .06)); return; } const sp = Stroll.speed * (g?.W || 800), c = v => Math.max(-1.2, Math.min(1.2, v)), m = { vx: c(p.vx / sp), vy: c(p.vy / sp), air: Math.min(1, p.air), go: p.go, ride: !!lfgSet.ride };
  LiveFig.step(lfgS, m, dt); mvDraw(hud, Math.min(dt, .06)); if (mvS.r < 1) lfgDraw(m); const w = LiveFig.wing(lfgS), hero = lfgSet.ride ? hud.querySelector('.city-wings.riding') : hud.querySelector('.city-hero'); if (hero) { const st = hero.style; st.setProperty('--wl', w.l[0].toFixed(2) + 'deg'); st.setProperty('--wls', w.l[1].toFixed(3)); st.setProperty('--wr', w.r[0].toFixed(2) + 'deg'); st.setProperty('--wrs', w.r[1].toFixed(3)); }
}
function lfgStart() { lfgBox = null; if (typeof requestAnimationFrame !== 'function' || typeof document.createElement !== 'function') return; if (!lfgRaf) { lfgLast = 0; lfgRaf = requestAnimationFrame(lfgTick); } }
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') { window.addEventListener('resize', () => { lfgBox = null; }); document.addEventListener?.('visibilitychange', () => { if (!document.hidden && screen === 'home') lfgStart(); }); }
