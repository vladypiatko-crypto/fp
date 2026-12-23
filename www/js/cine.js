'use strict';
/* QUACK ATTACK! — light, weather and the big-screen look.
 * Everything here works on the low-res canvas (about 216 pixels tall), so a full-screen light map costs next to nothing:
 *  - layers: withCtx() points every drawing function at an offscreen canvas for a moment
 *  - light: each world has an ambient colour; lamps, shots and explosions are added on top, then multiplied over the picture
 *  - weather: snow, rain, embers, fog... worked out from the clock, so nothing has to be stored or sent online
 *  - scenery for the opening and the cutscenes: dithered skies, ridges, moons, silhouettes, title lettering */

// ================================================================ quality
// 2 = everything, 1 = no glow and half the weather (picked by itself on slow phones), 0 = switched off in the settings
const FX = {
  auto: 2, slow: 0,
  level() { return Save.data && Save.data.settings && Save.data.settings.fx === false ? 0 : this.auto; },
  // called every frame: a few seconds of bad frame rate in a row and the extras go, first half of them, then all.
  // The phone remembers it, so the next start is smooth from the beginning (a new version tries everything again)
  watch(rawDt) {
    if (this.auto < 1 || rawDt > 0.25) return;
    this.slow = rawDt > 1 / 34 ? this.slow + rawDt : Math.max(Math.min(0, this.slow), this.slow - rawDt * 2);
    if (this.slow > 4) { this.auto--; this.slow = -2; Save.data.fxAuto = { v: GAME_VERSION, lv: this.auto }; Save.write(true); }
  },
  restore() { const f = Save.data.fxAuto; if (f && f.v === GAME_VERSION && f.lv >= 0 && f.lv < 2) this.auto = f.lv; },
};

// ================================================================ layers
const layerCache = {};
function layer(name, w = W, h = H) {
  let c = layerCache[name];
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
  if (!c || c.width !== w || c.height !== h) { c = layerCache[name] = mkCanvas(w, h); c.g = c.getContext('2d'); }
  else c.g.clearRect(0, 0, w, h);
  c.g.imageSmoothingEnabled = false;
  return c;
}
function withCtx(g, fn) { const old = ctx; ctx = g; try { fn(); } finally { ctx = old; } }
// draw something as a dark shape with a thin rim of light on one side
// (mix below 1 lets some of the real colours through)
function silhouette(fn, col = '#0b0a14', rim = null, dx = -1, dy = -1, name = 'sil', mix = 1) {
  const a = layer(name); withCtx(a.g, fn);
  if (rim) {
    const b = layer(name + 'rim'); b.g.drawImage(a, 0, 0); b.g.globalCompositeOperation = 'source-in'; b.g.fillStyle = rim; b.g.fillRect(0, 0, W, H); b.g.globalCompositeOperation = 'source-over';
    ctx.drawImage(b, dx, dy);
  }
  a.g.globalCompositeOperation = 'source-atop'; a.g.globalAlpha = mix; a.g.fillStyle = col; a.g.fillRect(0, 0, W, H); a.g.globalCompositeOperation = 'source-over'; a.g.globalAlpha = 1;
  ctx.drawImage(a, 0, 0);
}

// ================================================================ light
const lightCache = new Map();
function lightSprite(col) {
  let c = lightCache.get(col);
  if (!c) {
    c = mkCanvas(64, 64); const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    const n = parseInt(col.slice(1), 16), rgb = `${n >> 16},${(n >> 8) & 255},${n & 255}`;
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.25, `rgba(${rgb},0.62)`); gr.addColorStop(0.55, `rgba(${rgb},0.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    lightCache.set(col, c);
  }
  return c;
}
const hexCol = c => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#fff1d0');
// a soft glow added onto the picture
function glow(x, y, r, col, a = 0.5) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lightSprite(hexCol(col)), x - r, y - r, r * 2, r * 2); ctx.restore();
}
// darkens the whole screen to `ambient`, except where lights = [[x, y, radius, colour, strength]] shine
function lightMap(ambient, lights) {
  const L = layer('light'), g = L.g;
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = ambient; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
  for (const [x, y, r, col, a] of lights) { g.globalAlpha = clamp(a === undefined ? 1 : a, 0, 1); g.drawImage(lightSprite(col), x - r, y - r, r * 2, r * 2); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(L, 0, 0); ctx.restore();
}
let vigC = null;
function vignette(x, y, w, h, a = 0.5) {
  if (!vigC) {
    vigC = mkCanvas(128, 96); const g = vigC.getContext('2d'), gr = g.createRadialGradient(64, 48, 30, 64, 48, 84);
    gr.addColorStop(0, 'rgba(5,3,12,0)'); gr.addColorStop(0.6, 'rgba(5,3,12,0.35)'); gr.addColorStop(1, 'rgba(5,3,12,1)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 96);
  }
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(vigC, x, y, w, h); ctx.restore();
}

// ================================================================ weather
const hash1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const mod = (a, n) => ((a % n) + n) % n;
// n: how many on a 460x216 screen, vx/vy: speed, sway, size, len: streak, cols, par: how much it moves with the camera, a: opacity, lit: glows
const WEATHER = {
  snow: { n: 70, vx: -8, vy: 22, sway: 7, size: 1, cols: ['#ffffff', '#dfe9ff', '#bcd0f0'], par: 0.8, a: 0.85 },
  blizzard: { n: 130, vx: -150, vy: 46, sway: 5, size: 1, len: 3, cols: ['#ffffff', '#dfe9ff'], par: 0.9, a: 0.6 },
  rain: { n: 95, vx: -45, vy: 330, sway: 0, size: 1, len: 7, cols: ['#9fb6d8', '#7f97bd'], par: 0.9, a: 0.42 },
  embers: { n: 34, vx: 12, vy: -26, sway: 9, size: 1, cols: ['#ff8c1a', '#ffd23f', '#ff5a2a'], par: 0.8, a: 0.95, lit: '#ff7a1a' },
  ash: { n: 46, vx: -10, vy: 14, sway: 8, size: 1, cols: ['#8f8a94', '#6d6872', '#b6b0ba'], par: 0.8, a: 0.6 },
  sand: { n: 80, vx: -170, vy: 8, sway: 6, size: 1, len: 5, cols: ['#f0d49a', '#d9b574'], par: 0.9, a: 0.35 },
  motes: { n: 30, vx: 4, vy: -5, sway: 10, size: 1, cols: ['#fff3b0', '#ffe07a'], par: 0.9, a: 0.55 },
  fireflies: { n: 18, vx: 3, vy: -2, sway: 16, size: 1, cols: ['#d8ff7a', '#fff36b'], par: 1, a: 0.95, lit: '#b8f04a', blink: true },
  spores: { n: 40, vx: 6, vy: -9, sway: 12, size: 1, cols: ['#d9a6ff', '#7dfff5', '#ffb3f0'], par: 0.9, a: 0.8, lit: '#a86bff' },
  leaves: { n: 14, vx: -30, vy: 20, sway: 14, size: 2, cols: ['#8a5a2a', '#6b7a2f', '#a8432f'], par: 0.9, a: 0.8 },
  bubbles: { n: 24, vx: 0, vy: -24, sway: 8, size: 2, cols: ['#bfeaff', '#8fd3ff'], par: 0.9, a: 0.45 },
  bits: { n: 44, vx: 0, vy: 70, sway: 0, size: 1, len: 4, cols: ['#51cf66', '#2f9e44', '#b6ffc6'], par: 0.6, a: 0.55 },
  stars: { n: 40, vx: -3, vy: 1, sway: 0, size: 1, cols: ['#ffffff', '#c9d6ff'], par: 0.2, a: 0.5, blink: true },
  sparks: { n: 16, vx: 30, vy: 60, sway: 4, size: 1, cols: ['#ffd23f', '#fff3b0'], par: 0.9, a: 0.9, lit: '#ffb03a', blink: true },
  confetti: { n: 22, vx: -6, vy: 18, sway: 14, size: 2, cols: ['#a83a3a', '#8a7a3a', '#3a5a8a'], par: 0.9, a: 0.55 },
  data: { n: 26, vx: 0, vy: -36, sway: 0, size: 1, len: 5, cols: ['#ffd98a', '#fff3d0'], par: 0.8, a: 0.55, lit: '#ffcf6b' },
};
const FLAKE = []; // each flake's own three random numbers
function weather(kind, x0, y0, w, h, T, camX = 0, camY = 0, amount = 1) {
  const k = WEATHER[kind]; if (!k) return;
  const q = FX.level(), n = Math.round(k.n * amount * (w * h) / (460 * 216) * (q < 2 ? 0.5 : 1)), mw = w + 30, mh = h + 30, a0 = ctx.globalAlpha;
  while (FLAKE.length < n) { const i = FLAKE.length; FLAKE.push([hash1(i + 1), hash1(i + 57.3), hash1(i + 131.9)]); }
  for (let i = 0; i < n; i++) {
    const [a, b, c] = FLAKE[i], sp = 0.6 + c * 0.8;
    const x = x0 - 15 + mod(a * mw + k.vx * sp * T + (k.sway ? Math.sin(T * (0.6 + b) + a * 40) * k.sway : 0) - camX * k.par, mw);
    const y = y0 - 15 + mod(b * mh + k.vy * sp * T - camY * k.par, mh);
    let al = k.a * (0.5 + c * 0.5);
    if (k.blink) al *= 0.35 + 0.65 * Math.abs(Math.sin(T * (1 + c * 2) + a * 30));
    ctx.globalAlpha = a0 * al; ctx.fillStyle = k.cols[i % k.cols.length];
    const px = Math.round(x), py = Math.round(y);
    if (k.len) { // a streak along the way it moves
      const l = k.len * (0.7 + c * 0.6), m = Math.hypot(k.vx, k.vy) || 1, ux = k.vx / m, uy = k.vy / m, steps = Math.max(2, Math.round(l / 2));
      for (let j = 0; j < steps; j++) ctx.fillRect(Math.round(x - ux * j * 2), Math.round(y - uy * j * 2), Math.abs(ux) > 0.7 ? 2 : 1, Math.abs(uy) > 0.7 ? 2 : 1);
    } else ctx.fillRect(px, py, c > 0.75 ? k.size + 1 : k.size, c > 0.75 ? k.size + 1 : k.size);
    if (k.lit && q > 1) { ctx.globalAlpha = a0; glow(px, py, 5 + c * 4, k.lit, al * 0.3); }
  }
  ctx.globalAlpha = a0;
}
// drifting fog: one soft tile scrolled twice at different speeds
let fogC = null;
function fog(x0, y0, w, h, T, col = '#aab4d8', a = 0.2, camX = 0, camY = 0) {
  if (!fogC) fogC = {};
  if (!fogC[col]) {
    const c = mkCanvas(256, 128), g = c.getContext('2d'), sp = lightSprite(col); g.imageSmoothingEnabled = true;
    for (let i = 0; i < 26; i++) {
      const x = hash1(i) * 256, y = hash1(i + 40) * 128, rx = 30 + hash1(i + 80) * 50, ry = rx * 0.4; g.globalAlpha = 0.25 + hash1(i + 9) * 0.3;
      for (const ox of [-256, 0, 256]) for (const oy of [-128, 0, 128]) g.drawImage(sp, x + ox - rx, y + oy - ry, rx * 2, ry * 2);
    }
    fogC[col] = c;
  }
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  for (const [sp, par, k] of [[7, 0.7, 1], [-4, 0.45, 0.7]]) {
    ctx.globalAlpha = a * k; const ox = mod(T * sp - camX * par, 256), oy = mod(-camY * par, 128);
    for (let x = x0 + ox - 256; x < x0 + w; x += 256) for (let y = y0 + oy - 128; y < y0 + h; y += 128) ctx.drawImage(fogC[col], Math.round(x), Math.round(y));
  }
  ctx.restore();
}
// a bank of fog lying over the ground, thinning out towards the top
function fogBank(y0, h, T, col, a) {
  const L = layer('fog', W, h); withCtx(L.g, () => fog(0, 0, W, h, T, col, a));
  const gr = L.g.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  L.g.globalCompositeOperation = 'destination-in'; L.g.fillStyle = gr; L.g.fillRect(0, 0, W, h); L.g.globalCompositeOperation = 'source-over';
  ctx.drawImage(L, 0, Math.round(y0));
}
// lightning on a schedule every device agrees on; returns how bright the sky is right now
function lightning(T, gap = 9) {
  const k = Math.floor(T / gap), d = T - k * gap - 1 - hash1(k + 3) * (gap - 3);
  if (d < 0 || d > 0.55) return 0;
  if (d < 0.06 && every('thunder', 3)) thunder(0.35 + hash1(k) * 0.5);
  return d < 0.07 ? 1 : d < 0.13 ? 0.15 : d < 0.2 ? 0.8 : Math.max(0, 0.6 - (d - 0.2) * 1.8);
}

// ================================================================ how each world is lit
// amb: colour the picture is multiplied by where no light falls (darker = moodier), me: the ducks' own light, sky: weather, fog, storm
const WORLD_LIGHT = {
  pond: { amb: '#7d7192', me: '#ffd9a4', mk: 0.62, sky: ['embers', 'ash'], fog: ['#8a6a7a', 0.1] },
  woods: { amb: '#5f7088', me: '#ffe9b8', sky: ['fireflies', 'leaves'], fog: ['#7f9a9a', 0.17] },
  peaks: { amb: '#7486b4', me: '#ffdca8', mk: 0.42, sky: ['blizzard', 'snow'], fog: ['#dfe9ff', 0.12] },
  factory: { amb: '#7a5a58', me: '#ffd0a0', sky: ['embers', 'ash'] },
  tower: { amb: '#64588e', me: '#ffe0c0', sky: ['rain'], storm: 8 },
  beach: { amb: '#66748f', me: '#ffe0b4', mk: 0.5, sky: ['rain'], fog: ['#93a6c0', 0.14], storm: 11 },
  swamp: { amb: '#5d6f66', me: '#e6ffc0', sky: ['fireflies'], fog: ['#86a884', 0.24] },
  clouds: { amb: '#767bb0', me: '#ffe4c0', mk: 0.42, sky: ['rain'], fog: ['#c3c8ee', 0.22], storm: 6 },
  moon: { amb: '#62678e', me: '#ffecd0', mk: 0.6, sky: ['stars', 'ash'] },
  ship: { amb: '#5d6f90', me: '#ffe4c8', sky: ['sparks'], alarm: true },
  volcano: { amb: '#84524a', me: '#ffcf9a', sky: ['embers', 'ash'], fog: ['#7a3a2a', 0.12] },
  desert: { amb: '#a07f6c', me: '#ffdfb0', mk: 0.45, sky: ['sand'] },
  candy: { amb: '#7c5c84', me: '#ffd8dc', mk: 0.5, sky: ['ash'], fog: ['#c47aa0', 0.12] },
  crystal: { amb: '#4c5c8c', me: '#cfe6ff', sky: ['motes'] },
  castle: { amb: '#5d5674', me: '#ffd9a0', sky: ['ash', 'embers'] },
  jungle: { amb: '#5d7a66', me: '#fff0b8', sky: ['rain', 'leaves'], fog: ['#7fa08a', 0.12] },
  pirate: { amb: '#5b6c96', me: '#ffe2b0', sky: ['motes'], fog: ['#8fa6cc', 0.24] },
  knight: { amb: '#7d6a7c', me: '#ffd9a0', sky: ['embers', 'ash'], fog: ['#7a5a5a', 0.1] },
  west: { amb: '#a4705c', me: '#ffdca4', mk: 0.5, sky: ['sand'] },
  neon: { amb: '#535a8c', me: '#e0e8ff', sky: ['rain'], fog: ['#7a5ac0', 0.1] },
  reef: { amb: '#6a90ac', me: '#e8fff4', sky: ['bubbles', 'motes'] },
  wreck: { amb: '#4c6a86', me: '#e0f4ff', sky: ['bubbles'], fog: ['#4a7a9a', 0.14] },
  kelp: { amb: '#4d7a72', me: '#e4ffd8', sky: ['bubbles', 'motes'] },
  abyss: { amb: '#3a4a78', me: '#d8ecff', sky: ['bubbles', 'motes'], reach: 1.15 },
  atlantis: { amb: '#5a7ea6', me: '#fff0c8', sky: ['bubbles', 'motes'] },
  junkyard: { amb: '#85757a', me: '#ffe2b8', sky: ['ash', 'sparks'], fog: ['#7a6a5a', 0.12] },
  circus: { amb: '#6b4c68', me: '#fff0c8', sky: ['confetti'] },
  shroom: { amb: '#574a7c', me: '#f0dcff', sky: ['spores'], fog: ['#7a5ab0', 0.16] },
  cyber: { amb: '#5a8070', me: '#d8ffe4', sky: ['bits'] },
  fortress: { amb: '#6d5358', me: '#ffd8b0', sky: ['embers', 'ash'], alarm: true },
};
const lightOf = w => WORLD_LIGHT[w] || { amb: '#a8a0b4', me: '#fff1d0', sky: [] };
// scenery that shines: [colour, radius, strength]
const DECO_LIGHT = {
  torch: ['#ff9a3a', 46, 0.75], glowmush: ['#7dfff5', 38, 0.6], bigmush: ['#a86bff', 34, 0.45], server: ['#51cf66', 26, 0.45], console: ['#5ec8ff', 30, 0.5], vat: ['#7ee04a', 34, 0.5],
  dome: ['#8fd8ff', 30, 0.4], antenna: ['#ff6b6b', 22, 0.4], tent: ['#ffd98a', 40, 0.45], swampmush: ['#7dfff5', 26, 0.4],
};
let decoLit = null;
function litDecor() { // which decoration sprite is a lamp (filled in once every chapter has added its art)
  if (!decoLit) { decoLit = new Map(); for (const k in DECO_LIGHT) if (DECO_ART[k]) decoLit.set(DECO_ART[k], DECO_LIGHT[k]); }
  return decoLit;
}
const fxLight = f => (f.k === 'boom' ? ['#ffb45a', f.r * 3.4, 1 - f.t / f.dur] : f.k === 'muzzle' ? ['#fff0c0', 34, 0.7] : f.k === 'ring' ? [hexCol(f.col), f.r * 1.6, 0.6 * (1 - f.t / f.dur)]
  : f.k === 'sunbeam' ? ['#fff3b0', 70, 1 - f.t / f.dur] : f.k === 'slash' ? [hexCol(f.col), 48, 0.6] : null);

// the light pass of a game view, called with the world already drawn (ctx is moved to world coordinates)
function lightWorld(v, cx, cy) {
  const q = FX.level(); if (!q) return;
  // the light map is half size: light is soft anyway, and it's a quarter of the pixels
  const L = lightOf(R.world), T = R.t, w = v.w, h = v.h, g0 = layer('world', Math.ceil(w / 2), Math.ceil(h / 2)), g = g0.g;
  const calm = R.level && R.level.event ? 0.55 : R.pvp ? 0.35 : q < 2 ? 0.28 : 0.15; // holiday levels stay bright and friendly, duels stay readable
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = mixCol(L.amb, '#ffffff', calm); g.fillRect(0, 0, w, h);
  const fl = L.storm ? lightning(T, L.storm) : 0;
  if (fl > 0) { g.globalAlpha = fl * 0.7; g.fillStyle = '#dfe6ff'; g.fillRect(0, 0, w, h); }
  if (L.alarm) { g.globalAlpha = 0.1 + 0.1 * Math.sin(T * 2.6); g.fillStyle = '#ff2a2a'; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
  const put = (x, y, r, col, a) => { x -= cx; y -= cy; if (x < -r || y < -r || x > w + r || y > h + r || a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(lightSprite(col), (x - r) / 2, (y - r) / 2, r, r); };
  const reach = L.reach || 1, breathe = 1 + Math.sin(T * 5) * 0.015;
  for (const p of R.players) if (!p.gone) put(p.x, p.y - 6, (p.down ? 60 : 128) * reach * breathe, L.me, p.down ? 0.4 : L.mk || 0.78);
  const lit = litDecor();
  for (const d of R.tall) { const l = lit.get(d.s); if (l) put(d.x, d.y - 4, l[1] * (1 + Math.sin(T * 9 + d.x) * 0.05), l[0], l[2]); }
  let n = 0;
  if (q > 1) for (const e of R.enemies) if (!e.dead && !e.duck && !e.boss && e.spawnT <= 0 && n++ < 140) put(e.x, e.y - 1, 19, '#c98f96', 0.42); // a faint light on every robot, so none hides in the dark
  for (const e of R.enemies) if (!e.dead && !e.duck && (e.boss || e.elite)) put(e.x, e.y, e.boss ? 92 : 44, e.boss ? hexCol(e.d.col) : '#ffd23f', e.boss ? 0.55 : 0.5);
  n = 0;
  for (const b of R.shots) { if (n++ > 90) break; put(b.x, b.y, b.kind === 'flame' || b.kind === 'vortex' ? 34 : 22, hexCol(b.col), 0.5); }
  n = 0;
  for (const b of R.eshots) { if (b.wait > 0) continue; if (n++ > 120) break; put(b.x, b.y, 17, '#ff7a5a', 0.55); }
  for (const f of R.fx) { if (f.t < 0) continue; const l = fxLight(f); if (l) put(f.x, f.y, l[1], l[0], l[2]); else if (f.k === 'lance') { const n0 = f.t < f.hit ? 0.25 : 0.9; for (let i = 0; i < 6; i++) put(lerp(f.x, f.x1, i / 6), lerp(f.y, f.y1, i / 6), 46, f.col, n0); } else if (f.k === 'beam') { put(f.x0, f.y0, 50, hexCol(f.col), 0.6); put((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, 60, hexCol(f.col), 0.6); put(f.x1, f.y1, 50, hexCol(f.col), 0.6); } else if (f.k === 'zap') for (const pt of f.pts) put(pt[0], pt[1], 40, '#bfe8ff', 0.6); }
  for (const m of R.marks) if (m.t > 0 && !m.friendly) put(m.x, m.y, m.r * 1.7, '#ff5a3a', 0.5 * m.t / m.dur);
  for (const p0 of R.puddles) put(p0.x, p0.y, p0.r * 1.6, p0.lava ? '#ff7a2a' : '#7fc4ff', 0.35);
  for (const k of R.items) put(k.x, k.y, 26, '#ffe6a0', 0.6);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(g0, cx, cy, g0.width * 2, g0.height * 2); ctx.restore();
  if (q > 1) { // and a little bloom on whatever burns
    n = 0;
    for (const b of R.shots) { if (n++ > 60) break; glow(b.x, b.y, b.kind === 'flame' ? 12 : 8, b.col, 0.3); }
    n = 0;
    for (const b of R.eshots) { if (b.wait > 0) continue; if (n++ > 90) break; glow(b.x, b.y, 7, '#ff5a4a', 0.32); }
    for (const f of R.fx) { if (f.t < 0) continue; const l = fxLight(f); if (l) glow(f.x, f.y, l[1] * 0.6, l[0], l[2] * 0.42); }
    if (R.boss && !R.boss.dead) glow(R.boss.x, R.boss.y - 4, 40, hexCol(R.boss.d.col), 0.16 + 0.05 * Math.sin(T * 4));
  }
}
// weather and the darkened edges, over the world but under the HUD (screen coordinates)
function weatherWorld(v) {
  const q = FX.level(); if (!q) return;
  const L = lightOf(R.world), T = R.t, holiday = R.level && R.level.event;
  if (L.fog && !holiday) fog(v.x, v.y, v.w, v.h, T, L.fog[0], L.fog[1] * (R.pvp ? 0.6 : 1), v.camX, v.camY);
  if (!holiday) for (const k of L.sky) weather(k, v.x, v.y, v.w, v.h, T, v.camX, v.camY, R.pvp ? 0.5 : 1);
  vignette(v.x, v.y, v.w, v.h, holiday ? 0.25 : 0.55);
}

// ================================================================ scenery for the opening and the cutscenes
// a sky painted in a few colours, blended with an ordered dither like old console games
const skyCache = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function ditherSky(cols, h = H, y0 = 0) {
  h = Math.max(4, Math.round(h));
  const key = cols.join() + h; let c = skyCache.get(key);
  if (!c) {
    if (skyCache.size > 40) skyCache.clear();
    c = mkCanvas(16, h); const g = c.getContext('2d'), steps = (cols.length - 1) * 4, pal = [];
    for (let i = 0; i <= steps; i++) { const k = i / 4, a = Math.min(cols.length - 2, Math.floor(k)); pal.push(mixCol(cols[a], cols[a + 1], k - a)); }
    for (let y = 0; y < h; y++) for (let x = 0; x < 16; x++) {
      const f = y / (h - 1) * steps, i = Math.floor(f), up = (f - i) * 16 > BAYER[(y % 4) * 4 + (x % 4)] + 0.5;
      g.fillStyle = pal[Math.min(steps, i + (up ? 1 : 0))]; g.fillRect(x, y, 1, 1);
    }
    skyCache.set(key, c);
  }
  for (let x = 0; x < W; x += 16) ctx.drawImage(c, x, y0);
}
function starfield(T, n = 60, h = H * 0.7, a = 1, drift = 0) {
  for (let i = 0; i < n; i++) {
    const x = mod(hash1(i) * W + T * drift * (0.3 + hash1(i + 5)), W), y = hash1(i + 91) * h, tw = 0.45 + 0.55 * Math.abs(Math.sin(T * (0.5 + hash1(i + 7) * 1.4) + i));
    ctx.globalAlpha = a * tw * (1 - y / h * 0.6); ctx.fillStyle = i % 7 ? '#dfe6ff' : '#ffe9c0'; ctx.fillRect(Math.round(x), Math.round(y), i % 11 ? 1 : 2, 1);
  }
  ctx.globalAlpha = 1;
}
function moon(x, y, r, col = '#f2ecd8', shadeCol = '#cfc8c0', halo = 0.35) {
  if (halo) glow(x, y, r * 4, col, halo);
  pcirc(x, y, r, col);
  for (const [dx, dy, k] of [[-0.35, -0.2, 0.24], [0.3, 0.28, 0.3], [0.15, -0.45, 0.14], [-0.2, 0.45, 0.16]]) pcirc(x + dx * r, y + dy * r, r * k, shadeCol);
}
// rolling hills or jagged mountains, w: how wide the shapes are, off: scroll
function ridge(y, amp, seed, col, off = 0, w = 60, jag = 0.35, bottom = H) {
  ctx.fillStyle = col;
  for (let x = 0; x < W; x += 2) {
    const u = (x + off) / w + seed * 13.7;
    const i = Math.floor(u), f = u - i, tri = lerp(hash1(i + seed * 91), hash1(i + 1 + seed * 91), f), sm = Math.sin(u * 1.7 + seed) * 0.5 + 0.5, fine = hash1(Math.floor(x + off) + seed) * jag * 0.12;
    const hy = Math.round(y - amp * (tri * jag + sm * (1 - jag) + fine));
    if (hy < bottom) ctx.fillRect(x, hy, 2, bottom - hy);
  }
}
function pines(y, seed, col, off = 0, gap = 13, size = 1) {
  ctx.fillStyle = col;
  const n = Math.ceil(W / gap) + 3, i0 = Math.floor(off / gap);
  for (let k = -1; k < n; k++) {
    const i = i0 + k, r = hash1(i + seed * 37), x = Math.round(i * gap - off + r * gap * 0.7), h = Math.round((14 + r * 16) * size), by = Math.round(y + hash1(i + seed) * 3);
    for (let r0 = 0; r0 < h; r0 += 2) { const w = Math.max(1, Math.round((r0 % 8 + r0 * 0.55) * 0.55 * size)); ctx.fillRect(x - w, by - h + r0, w * 2 + 1, 2); }
    ctx.fillRect(x, by - 2, 1, 5);
  }
}
// a fire: licking tongues, a glow and smoke
function flames(x, y, w, h, T, a = 1) {
  const n = Math.max(3, Math.round(w / 3));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n * 2 - 1, fh = h * (1 - u * u * 0.8) * (0.55 + 0.45 * Math.abs(Math.sin(T * (7 + hash1(i) * 5) + i * 1.7)));
    const px = Math.round(x + u * w / 2);
    ctx.globalAlpha = a; ctx.fillStyle = '#c8321e'; ctx.fillRect(px - 1, Math.round(y - fh), 4, Math.round(fh)); ctx.fillStyle = '#ff8c1a'; ctx.fillRect(px, Math.round(y - fh * 0.72), 3, Math.round(fh * 0.72)); ctx.fillStyle = '#ffe07a'; ctx.fillRect(px, Math.round(y - fh * 0.36), 2, Math.round(fh * 0.36));
  }
  ctx.globalAlpha = 1; glow(x, y - h * 0.4, w * 1.6 + h, '#ff7a1a', 0.42 * a * (0.9 + 0.1 * Math.sin(T * 13)));
}
function smoke(x, y, T, col = '#2a2430', n = 7, rise = 60, wind = 14) {
  for (let i = 0; i < n; i++) { const k = mod(T * 0.13 + i / n, 1); ctx.globalAlpha = 0.5 * (1 - k); pcirc(x + Math.sin(T + i * 2) * 3 + k * wind, y - k * rise, 3 + k * 9, col); }
  ctx.globalAlpha = 1;
}
// a scarf streaming in the wind, tied at x, y
function scarf(x, y, T, dir = -1, len = 9, col = '#c8321e', sc = 1) {
  const hi = shade(col, 0.2);
  for (let i = 0; i < len; i++) {
    const k = i / len, sx = x + dir * i * 2 * sc, sy = y + Math.sin(T * 7 - i * 0.7) * k * 4 * sc + k * k * 3 * sc, th = Math.max(1, Math.round((2.4 - k * 1.2) * sc));
    ctx.fillStyle = i % 3 ? col : hi; ctx.fillRect(Math.round(sx), Math.round(sy), Math.ceil(2 * sc), th);
  }
}
// glowing eyes in the dark, blinking awake one after another
function eyes(x, y, col = '#ff3b3b', gap = 4, k = 1, sc = 1) {
  if (k <= 0) return;
  const h = Math.max(1, Math.round(2 * sc * k));
  ctx.fillStyle = col; ctx.fillRect(Math.round(x - gap / 2 - sc), Math.round(y - h / 2), 2 * sc, h); ctx.fillRect(Math.round(x + gap / 2 - sc), Math.round(y - h / 2), 2 * sc, h);
  glow(x, y, 7 * sc + gap, col, 0.42 * k);
}

// ================================================================ lettering
// spaced-out capitals that fade in letter by letter: k 0..1 in, out 0..1 away. Returns the width.
function spaced(str, x, y, k, col = C.white, sc = 1, gap = 3, out = 0) {
  const s = tr(str), chars = [...s]; let w = -gap;
  for (const ch of chars) w += textW(RAW + ch, sc) + gap;
  let px = x - w / 2; const a0 = ctx.globalAlpha;
  chars.forEach((ch, i) => {
    const a = clamp(k * (1 + chars.length * 0.06) - i * 0.06, 0, 1) * (1 - out);
    if (a > 0 && ch !== ' ') { ctx.globalAlpha = a0 * a; text(RAW + ch, Math.round(px), Math.round(y + (1 - a) * 2 * (1 - out)), col, sc, 0, 'shadow'); }
    px += textW(RAW + ch, sc) + gap;
  });
  ctx.globalAlpha = a0;
  return w;
}
// lines of narration in the middle of the screen, wrapped, fading in and out over `dur`
function narration(str, y, t, dur, col = '#e9e4f2', sc = 1) {
  const a = clamp(t / 0.6, 0, 1) * clamp((dur - t) / 0.5, 0, 1); if (a <= 0) return;
  const lines = wrapText(str, Math.min(W - 40, 330), sc), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a;
  lines.forEach((l, i) => text(l, W / 2, y + (i - (lines.length - 1) / 2) * 9 * sc, col, sc, 1, 'outline', '#05040a'));
  ctx.globalAlpha = a0;
}
function letterbox(k, h = Math.round(H * 0.11)) { if (k <= 0) return; const b = Math.round(h * k); ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
function fadeTo(col, a) { if (a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }

// ================================================================ ground: big soft patches of light and dark over the tiles
let blotTile = null;
function blotches() {
  if (blotTile) return blotTile;
  const S = 480, c = mkCanvas(S, S), g = c.getContext('2d'); g.imageSmoothingEnabled = true; // 480: five ground tiles wide
  for (let i = 0; i < 46; i++) {
    const x = hash1(i + 3) * S, y = hash1(i + 200) * S, r = 34 + hash1(i + 77) * 80, dark = i % 3 !== 0;
    g.globalAlpha = dark ? 0.16 + hash1(i) * 0.14 : 0.1;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (x + ox > -r && x + ox < S + r && y + oy > -r && y + oy < S + r) g.drawImage(lightSprite(dark ? '#0d0818' : '#fff3dc'), x + ox - r, y + oy - r * 0.7, r * 2, r * 1.4);
  }
  return (blotTile = c);
}
// the ground of a world with its patches already in it, as one pattern
function groundPattern(world) {
  const t = groundTile(world); if (!FX.level()) return ctx.createPattern(t, 'repeat');
  const S = 480, c = mkCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, S, S); g.drawImage(blotches(), 0, 0);
  return ctx.createPattern(c, 'repeat');
}

// ================================================================ explosions: a hot core that breaks into fireballs and rolls away as smoke
function drawBoom(f, k) {
  const r = f.r, seed = Math.floor(f.x * 7 + f.y * 13);
  if (k < 0.16) { pcirc(f.x, f.y, r * (0.5 + k * 3), '#fff8e7'); return; }
  const n = 7 + Math.floor(r / 6);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const h = hash1(seed + i), a = i / n * TAU + h * 2, d = r * (0.25 + 0.6 * Ease.outCubic(k)) * (0.45 + h * 0.6), rr = r * 0.42 * (1 - Math.pow(k, 2.2)) * (0.6 + hash1(seed + i * 3) * 0.6);
    if (rr < 0.7) continue;
    const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d * 0.85 - k * 9;
    if (pass === 0) pcirc(x, y, rr + 1, k < 0.55 ? '#8a1f1a' : '#2a2030');
    else { pcirc(x, y, rr, k < 0.32 ? '#ffd23f' : k < 0.55 ? '#ff8c1a' : k < 0.75 ? '#c8421e' : '#4a3a48'); if (k < 0.5) pcirc(x - rr * 0.2, y - rr * 0.25, rr * 0.5, k < 0.3 ? '#fff8e7' : '#ffd23f'); }
  }
  pring(f.x, f.y, r * (0.6 + k * 0.9), k < 0.5 ? '#ffe9b0' : '#a8563a', 1);
}

// ================================================================ the new boss attacks
// the ground splits: glowing cracks that widen until they blow
function drawQuake(m, k) {
  const seed = Math.floor(m.x * 3 + m.y * 7);
  pellipse(m.x, m.y, m.r * (0.5 + k * 0.5), m.r * 0.6 * (0.5 + k * 0.5), 'rgba(20,8,14,0.45)');
  for (let i = 0; i < 5; i++) { const a = hash1(seed + i) * TAU, l = m.r * k * (0.6 + hash1(seed + i * 7) * 0.5), mx = m.x + Math.cos(a) * l * 0.5 + (hash1(seed + i * 3) - 0.5) * 5, my = m.y + Math.sin(a) * l * 0.3; pline(m.x, m.y, mx, my, k > 0.7 ? '#fff0b0' : '#ff8c1a', k > 0.6 ? 2 : 1); pline(mx, my, m.x + Math.cos(a) * l, m.y + Math.sin(a) * l * 0.6, k > 0.8 ? '#ffd23f' : '#e0541e'); }
  pring(m.x, m.y, m.r, (m.t * 12 | 0) % 2 ? '#ff5a3a' : '#ffb03a', 1, m.r * 0.6);
}
// a lance of light: a thin line that warns, then the beam
function drawLance(f) {
  const hit = f.hit || 0.8;
  if (f.t < hit) { const k = f.t / hit, a = Math.atan2(f.y1 - f.y, f.x1 - f.x), nx = -Math.sin(a), ny = Math.cos(a), w = 9 * (1 - k * 0.7); ctx.globalAlpha = 0.35 + 0.4 * ((f.t * 14 | 0) % 2); for (const s of [-1, 1]) pline(f.x + nx * w * s, f.y + ny * w * s, f.x1 + nx * w * s, f.y1 + ny * w * s, f.col); ctx.globalAlpha = 1; pline(f.x, f.y, f.x1, f.y1, '#ff5a4a'); return; }
  const k = clamp((f.t - hit) / (f.dur - hit), 0, 1), w = Math.max(1, Math.round(13 * (1 - k * k)));
  ctx.save(); ctx.lineCap = 'round'; for (const [ww, col, al] of [[w + 8, f.col, 0.3], [w, f.col, 0.9], [Math.max(1, w * 0.45), '#ffffff', 1]]) { ctx.globalAlpha = al * (1 - k * 0.6); ctx.strokeStyle = col; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x1, f.y1); ctx.stroke(); } ctx.restore();
}
