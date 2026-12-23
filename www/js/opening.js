'use strict';
/* QUACK ATTACK! — the opening: about half a minute, drawn live, cut to the music, ending in the title's logo slam.
 * It plays once when a player first starts this version; after that a start only shows the short sting.
 * SETTINGS > WATCH THE INTRO plays it again. A tap skips it. */

const OPENING_VERSION = 1;
const barH = () => Math.max(19, Math.round(H * 0.085)); // the black bars; the narration sits in the lower one
// the hero of every shot is the player's own duck
function heroDuck(x, y, sc, o = {}) { const lo = Save.data.loadout[0]; drawDuck(x, y, Object.assign({ skin: lo.skin, hat: lo.hat, weapon: lo.weapon, facing: 'right', aim: 0, t: 0, sc }, o)); }
// a wall of wood and stone with a gate; light: how much of the warmth inside leaks out
function drawGate(x, y, h, light = 1, open = 0) {
  const w = Math.round(h * 1.5), l = Math.round(x - w / 2), top = Math.round(y - h);
  const wl = l - Math.round(h * 0.5); // the wall runs off to the right; on the left it ends in a broken tower
  ctx.fillStyle = '#0c0d18'; ctx.fillRect(wl, top + Math.round(h * 0.28), W * 2, H);
  for (let i = 0; i < 70; i++) ctx.fillRect(wl + i * 7, top + Math.round(h * 0.2), 4, 6); // battlements
  ctx.fillRect(l, top, w, H); ctx.fillRect(l - 4, top - 5, 14, H); ctx.fillRect(l + w - 10, top - 5, 14, H);
  const dw = Math.round(w * 0.44), dh = Math.round(h * 0.72), dl = Math.round(x - dw / 2), dt = Math.round(y - dh);
  if (open > 0) { ctx.fillStyle = '#ffcf7a'; ctx.fillRect(dl, dt, dw, dh); }
  ctx.fillStyle = '#17131d'; const half = Math.round(dw / 2 * (1 - open)); ctx.fillRect(dl, dt, half, dh); ctx.fillRect(dl + dw - half, dt, half, dh);
  if (light > 0) { ctx.globalAlpha = light; ctx.fillStyle = '#ffb65a'; if (open <= 0) ctx.fillRect(Math.round(x), dt + 2, 1, dh - 2); ctx.fillRect(dl, dt - 1, dw, 1); for (const k of [0.16, 0.84]) ctx.fillRect(Math.round(l + w * k) - 1, top + Math.round(h * 0.3), 3, 4); ctx.globalAlpha = 1; glow(x, y - dh * 0.5, h * 0.9, '#ff9a3a', 0.28 * light); }
}
// a column of little figures trudging through the snow
function trudge(n, x, y, T, gap = 19, sc = 1, col = '#0b0d18') {
  silhouette(() => { for (let i = 0; i < n; i++) drawSprX(HONK_SPR, x - i * gap, y + Math.sin(i * 1.7) * 2 - Math.abs(Math.sin(T * 3.2 + i * 1.3)) * 1.5 * sc, { sc, ay: 1, rot: 0.08 + Math.sin(T * 3.2 + i) * 0.03 }); }, col, null, 0, 0, 'trudge');
}
// ranks of machines against the sky
function ranks(y, T, n, sc, kinds, speed, col, rim, seed = 0) {
  silhouette(() => {
    const gap = 17 * sc;
    for (let i = 0; i < n; i++) {
      const k = kinds[(i + seed) % kinds.length], x = mod(i * gap - T * speed, n * gap) - gap, step = Math.abs(Math.sin(T * 6 + i * 0.9));
      drawSprX(enemySprite(k, Math.floor(T * 6 + i) % 2, null), x, y - step * 1.5 * sc + hash1(i + seed) * 3, { sc, ay: 1, flip: true });
    }
  }, col, rim, 1, -1, 'ranks' + seed);
  for (let i = 0; i < n; i++) { const gap = 17 * sc, x = mod(i * gap - T * speed, n * gap) - gap; ctx.fillStyle = '#ff4a3a'; ctx.fillRect(Math.round(x - 2 * sc), Math.round(y - 5 * sc), sc, sc); ctx.fillRect(Math.round(x + 1 * sc), Math.round(y - 5 * sc), sc, sc); }
}
function searchlight(x, y, a, len, w, col = '#ffe9b0', al = 0.13) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); ctx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); ctx.closePath(); ctx.fill(); ctx.restore();
}

const SAY = []; // what the narrator says during this frame
// shots: [start, end, draw(t, T, k)]  (t: seconds into the shot, k: 0..1 through it)
const OPENING_BOSSES = [['crab', '#a8322a'], ['yeti', '#5a86b8'], ['honk', '#7a4fc0'], ['clank', '#a8842a'], ['dragon', '#b8502a'], ['kraken', '#2a7a9a'], ['virus', '#2f8a4a'], ['mecha', '#8a8fa8']];
const OPENING_SHOTS = [
  // black, wind, snow, a single feather
  [0, 5, (t, T, k) => {
    fadeTo('#04040a', 1);
    glow(W / 2, H * 1.05, W * 0.5, '#33508a', 0.28 * k);
    weather('snow', 0, 0, W, H, T, 0, 0, 0.8);
    const fx = W * (0.62 - k * 0.2) + Math.sin(t * 1.6) * 16, fy = -10 + k * H * 0.95;
    drawSprX(PROJ_ART.feather, fx, fy, { rot: Math.sin(t * 1.6) * 0.9, sc: 2 }); glow(fx, fy, 16, '#ffe2a0', 0.3);
    spaced('DONNI PRESENTS', W / 2, H * 0.46, clamp((t - 0.9) / 1.2, 0, 1), '#e9e4f2', 1, 4, clamp((t - 3.6) / 0.8, 0, 1));
  }],
  // the long winter: a closed gate, and those who came too late
  [5, 10.6, (t, T, k) => {
    ditherSky(['#04060f', '#0b1430', '#223764', '#6f86b4'], H * 0.78);
    starfield(T, 50, H * 0.4, 0.7);
    moon(W * 0.24 - k * 8, H * 0.24, Math.round(Math.min(H, W) * 0.075), '#e8ecf8', '#c3cbe0', 0.4);
    ridge(H * 0.66, H * 0.26, 3, '#1c2b50', k * 10, 90, 0.7); ridge(H * 0.72, H * 0.14, 8, '#14203e', k * 22, 60, 0.4);
    pines(H * 0.76, 4, '#0e1730', k * 40, 15, 0.8);
    drawGate(W * 0.86 - k * 10, H * 0.81, Math.min(H * 0.36, W * 0.36), 0.85 + Math.sin(T * 5) * 0.1);
    ridge(H * 0.84, H * 0.05, 5, '#c9d6ee', k * 50, 120, 0.1); ridge(H * 0.9, H * 0.05, 6, '#93a7cc', k * 70, 90, 0.1);
    trudge(8, W * (0.44 + k * 0.14), H * 0.865, T, 19, 1, '#0a1022');
    fogBank(H * 0.45, H * 0.55, T * 3, '#b8c8e8', 0.32);
    weather('blizzard', 0, 0, W, H, T, 0, 0, 1.6);
    SAY.push(['THERE WAS A WINTER NOBODY TALKS ABOUT.', H - barH() / 2 - 3, t - 0.5, 4.6]);
  }],
  // a workshop, a hammer, and the first pair of eyes
  [10.6, 15.6, (t, T, k) => {
    fadeTo('#0a0608', 1);
    const fy = H * 0.8, beat = mod(t, 0.9), strike = beat < 0.08 && t < 3;
    ctx.fillStyle = '#150d10'; ctx.fillRect(0, 0, W, fy); ctx.fillStyle = '#0d0709'; ctx.fillRect(0, fy, W, H);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#0d0709'; ctx.fillRect(Math.round(W * (0.05 + i * 0.19)), 0, 5, fy); }
    for (let i = 0; i < 9; i++) { const x = W * (0.06 + i * 0.11), l = 12 + hash1(i) * 26; ctx.fillStyle = '#0d0709'; ctx.fillRect(x, 0, 1, l); ctx.fillRect(x - 3, l, 7, 3 + hash1(i + 3) * 6); } // chains and tools
    glow(W * 0.12, fy - 8, H * 0.7, '#ff7a1a', 0.55 + Math.sin(T * 9) * 0.05); flames(W * 0.12, fy, 34, 30, T);
    silhouette(() => {
      drawSprX(HONK_SPR, W * 0.38, fy - (strike ? 0 : 2), { sc: 4, ay: 1 });
      ctx.save(); ctx.translate(W * 0.38 + 14, fy - 32); ctx.rotate(t < 3 ? (strike ? 0.9 : -0.9 + Ease.inCubic(clamp(beat / 0.9, 0, 1)) * 1.6) : 0.5); ctx.fillStyle = '#000'; ctx.fillRect(0, -2, 24, 3); ctx.fillRect(20, -7, 9, 12); ctx.restore();
      ctx.fillRect(W * 0.52, fy - 14, W * 0.2, 14); ctx.fillRect(W * 0.5, fy - 18, W * 0.24, 5);
      drawSprX(enemySprite('bolt', 0, null), W * 0.62, fy - 17, { sc: 4, ay: 1 });
    }, '#070406', '#c8641e', -1, -1);
    if (strike) glow(W * 0.55, fy - 30, 60, '#ffe0a0', 0.8);
    if (t < 3) for (let i = 0; i < 12; i++) { const a = hash1(i + Math.floor(t / 0.9) * 13) * Math.PI, q = beat * (1.4 + hash1(i) * 1.5); if (q < 1.1) { ctx.fillStyle = q < 0.5 ? '#ffe9a0' : '#ff8c1a'; ctx.fillRect(Math.round(W * 0.55 - Math.cos(a) * q * 60), Math.round(fy - 30 - Math.sin(a) * q * 40 + q * q * 50), 1, 1); } }
    const e = clamp((t - 3.4) / 0.25, 0, 1) * (t > 3.7 && t < 3.8 ? 0.2 : 1);
    eyes(W * 0.62, fy - 32, '#ff3b2a', 13, e, 2);
    if (e > 0) glow(W * 0.62, fy - 30, 90 * e, '#ff3b2a', 0.2 * e);
    weather('embers', 0, 0, W, H, T, 0, 0, 0.7);
    SAY.push(['SOMETHING WAS BUILT TO SURVIVE IT.', H - barH() / 2 - 3, t - 0.4, 4.4]);
  }],
  // the dark looks back
  [15.6, 19.5, (t, T) => {
    fadeTo('#030207', 1);
    glow(W / 2, H * 1.1, W * 0.7, '#4a0f14', 0.35 * clamp(t / 3.6, 0, 1));
    const n = Math.floor(Math.pow(clamp(t / 3.5, 0, 1), 3) * 150) + (t > 0.35 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const d = i === 0 ? 0.62 : hash1(i + 4), x = i === 0 ? W / 2 : hash1(i + 60) * W, y = H * (0.36 + d * d * 0.56), born = 3.5 * Math.cbrt(i / 150);
      const k = clamp((t - Math.max(0.35, born)) / 0.12, 0, 1), sc = i === 0 ? 2 : d > 0.75 ? 2 : 1;
      if (sc > 1 || i < 40) eyes(x, y, '#ff3b2a', 2 + d * 5, k, sc); else { ctx.fillStyle = '#e0301f'; ctx.fillRect(Math.round(x - 2), Math.round(y), 1, 1); ctx.fillRect(Math.round(x + 1), Math.round(y), 1, 1); }
    }
    SAY.push(['IT NEVER STOPPED LISTENING.', H - barH() / 2 - 3, t - 0.3, 3.4]);
  }],
  // the pond burns
  [19.5, 23.5, (t, T, k) => {
    ditherSky(['#12060f', '#3a0f1a', '#8a2a1a', '#e87a2a'], H * 0.74);
    const boom = [0.5, 1.5, 2.5, 3.25].reduce((a, b) => Math.max(a, t > b ? 1 - (t - b) / 0.45 : 0), 0);
    if (boom > 0) fadeTo('#ffcf8a', boom * 0.22);
    ridge(H * 0.6, H * 0.2, 11, '#3a1218', k * 14, 80, 0.6);
    searchlight(W * 0.7 - k * 60, H * 0.2, 1.9 + Math.sin(T * 1.3) * 0.5, H, 0.1); searchlight(W * 0.7 - k * 60, H * 0.2, 1.2 + Math.sin(T * 0.9 + 2) * 0.5, H, 0.09);
    silhouette(() => drawAirship(W * 0.7 - k * 60, H * 0.16, T, 1), '#170810', '#ff9a4a', 0, 1, 'ship');
    ranks(H * 0.62, T, Math.ceil(W / 17) + 3, 1, ['bolt', 'saw', 'bolt', 'boom'], 20, '#1a0a12', '#ff9a4a', 1);
    ridge(H * 0.66, H * 0.03, 12, '#1a0a12', k * 30, 90, 0.2);
    for (const [fx, fw] of [[0.14, 26], [0.4, 18], [0.66, 30], [0.93, 22]]) { smoke(W * fx, H * 0.7, T, '#1c1018', 6, 80, -20); flames(W * fx, H * 0.75, fw, 24 + fw * 0.4, T + fx * 9); }
    pines(H * 0.8, 9, '#12070c', k * 60, 26, 1);
    ranks(H * 0.93, T, Math.ceil(W / 34) + 3, 2, ['bolt', 'tank', 'bolt', 'turret'], 46, '#0a0408', '#ff7a2a', 2);
    ctx.fillStyle = '#0a0408'; ctx.fillRect(0, H * 0.93, W, H);
    for (let i = 0; i < 6; i++) { const bx = W * 0.95 - mod(t * 70 + i * 31, W * 1.2), by = H * (0.3 + hash1(i) * 0.12) - t * 6; pline(bx - 4, by - Math.sin(T * 14 + i) * 3, bx, by, '#0a0408'); pline(bx, by, bx + 4, by - Math.sin(T * 14 + i) * 3, '#0a0408'); } // birds leaving
    weather('embers', 0, 0, W, H, T, 0, 0, 2.4); weather('ash', 0, 0, W, H, T, 0, 0, 1);
    SAY.push(['NOW IT HAS FOUND US.', H - barH() / 2 - 3, t - 0.2, 3.6, '#ffe9d0']);
  }],
  // faces of the war, one every beat
  [23.5, 27.5, t => {
    const i = Math.min(7, Math.floor(t / 0.5)), q = t - i * 0.5, [id, col] = OPENING_BOSSES[i], left = i % 2 === 0;
    const s = enemySprite(id, Math.floor(q * 6) % 2, null), sc = Math.max(3, Math.floor(Math.min(H * 0.62 / s.h, W * 0.62 / s.w))), x = W * (left ? 0.4 : 0.6) + (left ? 1 : -1) * Ease.outCubic(q / 0.5) * 12, y = H * (H > W ? 0.66 : 0.84);
    if (q < 0.05) { fadeTo('#ffffff', 1); drawSprX(s, x, y, { sc, ay: 1, sil: true, flip: !left }); return; }
    ditherSky([shade(col, -0.88), shade(col, -0.6), shade(col, -0.15)], H);
    ctx.fillStyle = shade(col, -0.75); // slashes behind
    for (let j = 0; j < 14; j++) { const yy = hash1(j + i * 20) * H, l = 30 + hash1(j + 9) * 130, xx = mod(hash1(j + 50) * W + (left ? 1 : -1) * q * 900, W + 200) - 100; ctx.fillRect(Math.round(xx), Math.round(yy), Math.round(l), 1 + (j % 3)); }
    glow(x, y - s.h * sc * 0.5, s.h * sc * 0.95, col, 0.5);
    drawSprX(s, x + 4, y + 3, { sc, ay: 1, sil: true, flip: !left, alpha: 0.6 });
    drawSprX(s, x, y, { sc, ay: 1, flip: !left, white: q < 0.09 });
    ctx.fillStyle = 'rgba(5,3,10,0.75)'; ctx.fillRect(0, Math.round(y), W, 13);
    spaced(BOSSES[id].name, H > W ? W / 2 : W * (left ? 0.62 : 0.38), y + 4, clamp(q / 0.16, 0, 1), '#fff8e7', 1, 2);
  }],
  // one duck
  [27.5, 33, (t, T, k) => {
    ditherSky(['#05060f', '#101a3a', '#2c3f70', '#8a7f9c'], H * 0.86);
    starfield(T, 70, H * 0.5, 0.8);
    const gone = clamp((t - 4.75) / 0.4, 0, 1), mx = W * 0.5, mr = Math.round(Math.min(H * 0.25, W * 0.36) + k * 6);
    moon(mx, H * 0.79 - mr * 1.1, mr, '#f4ead0', '#dccfae', 0.5);
    ridge(H * 0.78, H * 0.12, 21, '#141c38', k * 8, 100, 0.6);
    ctx.fillStyle = '#080a14'; for (let x = 0; x < W; x += 2) { const u = (x - W / 2) / (W * 0.34), hy = H * 0.82 + u * u * 16; ctx.fillRect(x, Math.round(hy), 2, H); } // the hill
    for (let i = 0; i < 26; i++) { const x = W * (0.2 + hash1(i) * 0.6), u = (x - W / 2) / (W * 0.34), b = Math.sin(T * 3 + i) * 2 - 2; pline(x, H * 0.82 + u * u * 16, x + b, H * 0.82 + u * u * 16 - 4 - hash1(i + 3) * 4, '#080a14'); }
    const sc = Math.max(3, Math.round(Math.min(H, W) / 48)), hx = mx + gone * gone * W * 0.9, hy = H * 0.825, draw = clamp((t - 3.2) / 0.3, 0, 1);
    if (gone < 1) {
      for (let g = 3; g > 0 && gone > 0; g--) { ctx.globalAlpha = 0.2; const gx = hx - g * 26 * gone; silhouette(() => heroDuck(gx, hy, sc, { t: T }), '#5ec8ff', null, 0, 0, 'ghost'); ctx.globalAlpha = 1; }
      silhouette(() => heroDuck(hx, hy, sc, { t: 0, weapon: draw > 0 ? Save.data.loadout[0].weapon : null, aim: 0 }), '#080a16', '#ffe2a8', -1, -1, 'hero', 0.66);
      scarf(hx - 2 * sc, hy - 7 * sc, T, -1, 12, '#b02a20', Math.max(1, Math.round(sc * 0.6)));
      if (draw > 0) { const a = 1 - clamp((t - 3.25) / 0.6, 0, 1); glow(hx + 9 * sc, hy - 5 * sc, 14 + a * 30, '#fff0c0', 0.3 + a * 0.5); }
      if (t > 4.1) { ctx.fillStyle = '#ffe28a'; ctx.fillRect(Math.round(hx + 3 * sc), Math.round(hy - 10 * sc), sc, 1); glow(hx + 3.5 * sc, hy - 10 * sc, 10, '#ffd23f', 0.6); }
    }
    weather('snow', 0, 0, W, H, T * 1.6, 0, 0, 1);
    fogBank(H * 0.55, H * 0.45, T * 2, '#8fa0d0', 0.24);
    SAY.push(['WE DO NOT RUN.', H - barH() / 2 - 3, t - 1.1, 2.9, '#fff3d6']);
    fadeTo('#ffffff', clamp((t - 5.05) / 0.45, 0, 1));
  }],
];
const OPENING_END = 33;
// sounds and music, by the clock
const wind = (d, v = 0.05) => { if (REAL.wind && REAL.wind(d, v)) return; noise(d, v, 420, 0, null, 'bandpass'); noise(d * 0.8, v * 0.5, 900, atime(d * 0.2), null, 'bandpass'); };
const OPENING_CUES = [
  [0.05, () => { Music.play(null); AU.noise && wind(4, 0.09); }], [0.9, () => sfx.bell(69)], [1.9, () => sfx.bell(76)], [3.4, () => wind(4, 0.08)],
  [5, () => { Music.play('dread'); wind(5, 0.12); }], [8, () => wind(4, 0.1)],
  ...[0, 1, 2, 3].map(i => [10.6 + i * 0.9, () => { tone(620, 0.5, 'triangle', 0.09, 560); tone(1710, 0.25, 'sine', 0.05); noise(0.05, 0.12, 6000); }]),
  [14, () => { sfx.charge(); tone(55, 1.6, 'sawtooth', 0.05, 110); }], [14.05, () => sfx.slam()],
  [15.95, () => sfx.heart()], [16.9, () => sfx.heart()], [17.7, () => sfx.heart()], [18.3, () => sfx.heart()], [18.7, () => sfx.charge()], [18.9, () => sfx.heart()],
  [19.42, () => Music.play('march')], [19.5, () => sfx.slam()], [20, () => sfx.bigBoom()], [21, () => sfx.boom()], [22, () => sfx.bigBoom()], [22.75, () => sfx.boom()],
  ...OPENING_BOSSES.map((b, i) => [23.5 + i * 0.5, () => { sfx.slam(); if (i % 2 === 0) sfx.roar(0.8 + i * 0.07); }]),
  [27.5, () => { Music.play(null); wind(5, 0.11); }], [28.2, () => sfx.heart()], [29.4, () => sfx.heart()], [30.4, () => sfx.heart()],
  [30.7, () => { noise(0.04, 0.12, 5200); tone(900, 0.06, 'square', 0.05, 400); tone(300, 0.08, 'square', 0.05, 160, atime(0.09)); }], [31.6, () => { sfx.heart(); sfx.quack(0.8); }],
  [32.2, () => { sfx.whoosh(0.7); sfx.charge(); }],
];
class OpeningScene {
  // full: the whole thing; otherwise just the short sting
  constructor(done, full = true) { this.done = done; this.full = full; this.t = full ? 0 : -0.3; this.T = 0; this.cue = 0; this.gate = full; this.shake = 0; this.wake = 0; }
  finish() { if (this.over) return; this.over = true; Save.data.opening = OPENING_VERSION; Save.write(true); this.done(); }
  update(dt) {
    this.T += dt; this.shake = Math.max(0, this.shake - dt * 14);
    const acts = Input.menu(), tap = acts.ok || acts.back || acts.start || Input.ptrEv.some(e => e.type === 'down') || Input.pads.some(p => p.e.a);
    if (this.gate) { // browsers only allow sound after a tap; the apps can start straight away
      this.wake += dt; audioInit();
      if (tap || (AU.ctx && AU.ctx.state === 'running') || this.wake > 6) { this.gate = false; this.T = 0; }
      return;
    }
    const before = this.t; this.t += dt;
    if (!this.full) { if (before < 0 && this.t >= 0) { sfx.bell(69); wind(3, 0.07); } if (tap || this.t > 3) this.finish(); return; }
    while (this.cue < OPENING_CUES.length && OPENING_CUES[this.cue][0] <= this.t) { OPENING_CUES[this.cue][1](); this.cue++; }
    for (const s of [14.05, 19.5, 20, 22, 32.5, ...OPENING_BOSSES.map((b, i) => 23.5 + i * 0.5)]) if (before < s && this.t >= s) this.shake = 5;
    if ((tap && this.t > 0.4) || this.t >= OPENING_END) { Music.play(null); this.finish(); }
  }
  draw() {
    fadeTo('#04040a', 1);
    if (this.gate) { if (this.wake > 0.5) spaced('TAP TO BEGIN', W / 2, H * 0.48, clamp((this.wake - 0.5) / 1, 0, 1) * (0.6 + 0.4 * Math.sin(this.T * 3)), '#c9c2dc', 1, 4); return; }
    ctx.save();
    if (this.shake && Save.data.settings.shake) ctx.translate(Math.round(rand(-this.shake, this.shake)), Math.round(rand(-this.shake, this.shake) * 0.6));
    if (!this.full) {
      weather('snow', 0, 0, W, H, this.T, 0, 0, 0.7); glow(W / 2, H * 1.05, W * 0.45, '#33508a', 0.25);
      spaced('DONNI PRESENTS', W / 2, H * 0.46, clamp((this.t - 0.1) / 0.9, 0, 1), '#e9e4f2', 1, 4, clamp((this.t - 2.2) / 0.6, 0, 1));
    } else {
      const i = Math.max(0, OPENING_SHOTS.findIndex(s => this.t < s[1])), s = OPENING_SHOTS[i], t = this.t - s[0], d = s[1] - s[0];
      SAY.length = 0; s[2](t, this.T, t / d);
      ctx.globalAlpha = 1;
      // soft cuts, except into and between the boss flashes
      if (i < 4 || i === 6) fadeTo('#04040a', 1 - clamp(t / 0.5, 0, 1));
      if (i < 3) fadeTo('#04040a', clamp((t - d + 0.45) / 0.45, 0, 1));
      vignette(0, 0, W, H, 0.6);
    }
    ctx.restore();
    if (this.full) { letterbox(1, barH()); for (const n of SAY) narration(...n); }
    if (this.full) {
      if (this.t > 1.5 && this.t < 6) { ctx.globalAlpha = clamp((this.t - 1.5) / 0.5, 0, 1) * clamp(6 - this.t, 0, 1) * 0.6; text('TAP TO SKIP', W - 6, 6, '#8b8aa0', 1, 2, null); ctx.globalAlpha = 1; }
    }
  }
}

// ================================================================ the title screen: a campfire on a hill, and what's coming over the horizon
// a logo word in worn metal: cols = top light, middle, bottom
function logoWord(word, s, cols) {
  const small = textCanvas(word, '#ffffff', 1, false), w = small.width * s, h = small.height * s;
  const mk = (src, dx, dy) => { const c = mkCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, dx, dy, w, h); return c; };
  const fill = (c, style) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = style; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; return c; };
  const face = mk(small, 0, 0), g0 = face.getContext('2d'), gr = g0.createLinearGradient(0, s * 2, 0, s * 7);
  gr.addColorStop(0, cols[0]); gr.addColorStop(0.45, cols[1]); gr.addColorStop(0.52, shade(cols[1], -0.22)); gr.addColorStop(1, cols[2]); fill(face, gr);
  g0.globalCompositeOperation = 'source-atop'; // scratches and dents
  for (let i = 0; i < w / 5; i++) { g0.globalAlpha = 0.16 + hash1(i) * 0.2; g0.fillStyle = i % 3 ? '#3a1408' : '#fff3dc'; g0.fillRect(Math.round(hash1(i + 9) * w), Math.round(hash1(i + 33) * h), 1 + Math.round(hash1(i + 5) * s), 1); }
  g0.globalAlpha = 1; g0.globalCompositeOperation = 'source-over';
  // bevel: the face minus itself moved a pixel leaves just the lit (or shaded) edge
  const b = Math.max(1, Math.round(s / 4)), edge = (dx, dy, col, a) => { const c = fill(mk(small, 0, 0), col), g = c.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.drawImage(small, dx, dy, w, h); g0.globalAlpha = a; g0.drawImage(c, 0, 0); g0.globalAlpha = 1; };
  edge(b, b, '#fff8e0', 0.75); edge(-b, -b, '#2a0c08', 0.55);
  const out = mkCanvas(w, h), g = out.getContext('2d'); g.imageSmoothingEnabled = false;
  const dark = fill(mk(small, 0, 0), '#0a0610'), t = Math.max(2, Math.round(s * 0.6));
  for (let y = -t; y <= t + s; y++) for (let x = -t; x <= t; x += t) g.drawImage(dark, x, y);
  g.drawImage(face, 0, 0);
  return { img: out, white: fill(mk(small, 0, 0), '#ffffff') };
}
const campfire = () => ({ x: Math.round(W * 0.5), y: Math.round(H * 0.9) });
// The night moves slowly, so it's painted onto a layer 12 times a second (half as often on slow phones) and stamped in between.
// extra: something to paint into it as well (the snow at Christmas)
let nightT = -9, nightC = null;
function titleNight(T, extra) {
  const gap = FX.level() > 1 ? 1 / 12 : 1 / 6;
  if (!nightC || nightC.width !== W || nightC.height !== H || Math.abs(T - nightT) >= gap || T < 0.1) { nightC = layer('night'); nightT = T; withCtx(nightC.g, () => { drawTitleNight(T); if (extra) extra(T); }); }
  ctx.drawImage(nightC, 0, 0);
}
function drawTitleNight(T) {
  ditherSky(['#05060f', '#0e1430', '#2a2350', '#6a3350', '#d8643a'], H * 0.72);
  starfield(T, 80, H * 0.45, 0.9, 0.6);
  moon(W * 0.86, H * 0.2, Math.round(Math.min(H, W) * 0.07), '#f0e6d4', '#cfc2b4', 0.35);
  // far off, something the size of a mountain is walking. It never gets here. It never stops.
  ridge(H * 0.66, H * 0.16, 31, '#3a2048', T * 0.4, 110, 0.75);
  const cx = W * 0.2 + Math.sin(T * 0.05) * W * 0.04, step = Math.abs(Math.sin(T * 0.7)), csc = Math.max(3, Math.round(Math.min(H, W) / 54));
  drawSprX(enemySprite('honk', Math.floor(T * 0.45) % 2, null), cx, H * 0.7 - step * 2, { sc: csc, ay: 1, sil: true, alpha: 0.75 });
  const ex = cx + csc * 1.5, ey = H * 0.7 - step * 2 - csc * 13.5; eyes(ex, ey, '#ff4a2a', csc * 3, 0.7 + 0.3 * Math.sin(T * 1.3), 1);
  searchlight(ex, ey, 0.5 + Math.sin(T * 0.3) * 0.35, W * 0.7, 0.05, '#ff7a4a', 0.12);
  for (const [k, h] of [[0.38, 60], [0.58, 46], [0.74, 70]]) smoke(W * k, H * 0.66, T * 0.6 + k * 9, '#1c1226', 7, h, 22);
  glow(W * 0.5, H * 0.72, W * 0.5, '#ff5a1a', 0.2 + 0.03 * Math.sin(T * 1.7));
  ridge(H * 0.72, H * 0.1, 17, '#24163a', T * 1.2, 70, 0.5);
  for (let i = 0; i < 9; i++) { const x = mod(hash1(i + 2) * W - T * 1.2, W); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 6 + i * 2); ctx.fillStyle = i % 2 ? '#ffb03a' : '#ff6a2a'; ctx.fillRect(Math.round(x), Math.round(H * (0.68 + hash1(i) * 0.03)), 1, 1); } ctx.globalAlpha = 1; // fires in the valley
  pines(H * 0.76, 7, '#150e24', T * 2, 19, 0.9);
  fogBank(H * 0.55, H * 0.25, T, '#8a5a8a', 0.22);
  // the hill
  ctx.fillStyle = '#1d2a2a'; for (let x = 0; x < W; x += 2) { const hy = H * 0.755 + Math.sin(x * 0.021 + 1) * 3 + Math.sin(x * 0.06) * 1.2; ctx.fillRect(x, Math.round(hy), 2, H); }
  for (let i = 0; i < 70; i++) { const x = hash1(i) * W, y = H * (0.775 + hash1(i + 40) * 0.22), b = Math.sin(T * 2 + i) * 1.5; pline(x, y, x + b, y - 3 - hash1(i + 9) * 4, i % 3 ? '#33483a' : '#4a6148'); }
  // the campfire
  const f = campfire();
  ctx.fillStyle = '#3a2418'; ctx.fillRect(f.x - 9, f.y - 1, 18, 3); ctx.fillRect(f.x - 6, f.y - 3, 13, 2); for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#5a5464' : '#46404f'; ctx.fillRect(f.x - 12 + i * 4, f.y + 2, 3, 2); }
}
// night over the hill, except round the fire
let nightL = null, nightLT = -9;
function lightTitleNight(T, snow = 0.35) {
  const f = campfire(), fl = 1 + Math.sin(T * 11) * 0.03 + Math.sin(T * 7.3) * 0.03;
  if (!nightL || nightL.width !== Math.ceil(W / 2) || nightL.height !== Math.ceil(H / 2) || Math.abs(T - nightLT) >= 1 / 15) { nightL = nightLight(f, fl); nightLT = T; } // the glow flickers 15 times a second
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(nightL, 0, 0, nightL.width * 2, nightL.height * 2); ctx.restore();
  flames(f.x, f.y, 14, 17 * fl, T);
  weather('embers', 0, 0, W, H, T, 0, 0, 1); weather('snow', 0, 0, W, H, T * 0.7, 0, 0, snow);
  vignette(0, 0, W, H, 0.5);
}
function nightLight(f, fl) { // half size, like the light in the levels
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2), L = layer('titleL', w, h), g = L.g;
  const gr = g.createLinearGradient(0, h * 0.66, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#6a6a8c'); gr.addColorStop(1, '#4a4a70');
  g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
  const r = Math.min(W * 0.42, 190) * fl / 2; g.globalAlpha = 0.95; g.drawImage(lightSprite('#ffb060'), f.x / 2 - r, f.y / 2 - r * 0.55, r * 2, r * 1.1); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  return L;
}
