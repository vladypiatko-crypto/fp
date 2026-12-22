'use strict';
/* QUACK ATTACK! — THE LAST SIGNAL: the cutscenes, staged like a little film.
 * The words are in saga.js (SAGA.cut[id], one line per beat); here is what you see and hear while they are said.
 * A scene is a list of beats made with beat(seconds, draw(cs, t, T, k), enter(cs), options):
 *   t: seconds into the beat, T: the scene's clock, k: 0..1 through the beat; options: { cut: no fade in, hold: keep the last picture's light } */

// ================================================================ actors
const actorSc = () => (W >= 300 ? 3 : 2);
const stageY = () => Math.round(H * (H > W ? 0.7 : 0.765)); // where feet stand
function lowBar() { return H > W ? 74 : 42; } // the black bar with the words in it
// everybody who can be on stage. o: { sc, face: 'left'|'right'|'up'|'down', walk, blink, dead, hop, alpha }
function actor(who, x, y, T, o = {}) {
  const sc = o.sc || actorSc(), f = o.face || 'right', walk = o.walk ? Math.floor(T * 7) % 2 : 0, by = o.walk ? Math.abs(Math.sin(T * 11)) * sc * 0.6 : Math.abs(Math.sin(T * 1.6 + x)) * 0.8, yy = y - by - (o.hop || 0);
  if (!o.noShadow) shadow(x, y, 5 * sc);
  if (who === 'duck' || who === 'duck2') {
    const i = who === 'duck' ? 0 : 1, lo = Save.data.loadout[i] || Save.data.loadout[0], side = f === 'left' ? 1 : f === 'right' ? -1 : 0;
    if (side && !o.dead) scarf(x + side * sc, yy - 7 * sc, T + i, side, 8, i ? '#2f5f9f' : '#b02a20', Math.max(1, sc * 0.6));
    drawDuck(x, yy, { skin: lo.skin, hat: lo.hat, halo: lo.halo, facing: f, frame: walk, blink: o.blink || (T + i) % 3.7 > 3.55, weapon: o.armed ? lo.weapon : null, aim: f === 'left' ? Math.PI : 0, t: T, sc });
  } else if (who === 'daisy') drawDuck(x, yy, { skin: 'daisy', hat: 'bow', facing: f, frame: walk, blink: o.blink || (T + 1.3) % 4.1 > 3.95, t: T, sc });
  else if (who === 'elder') { drawDuck(x, yy, { skin: 'mallard', facing: f, frame: walk, blink: true, t: T, sc }); pline(x + (f === 'left' ? -6 : 6) * sc, yy - 9 * sc, x + (f === 'left' ? -7 : 7) * sc, y, '#6b4a2c', Math.max(1, sc - 1)); }
  else if (who === 'honk' || who === 'pip') { const s = who === 'pip' ? sc * 0.55 : sc; drawSprX(HONK_SPR, x, yy, { sc: s, ay: 1, flip: f === 'left', rot: o.rot || 0, alpha: o.alpha }); }
  else drawSprX(enemySprite(who, walk || (o.dead ? 0 : Math.floor(T * 1.4) % 2), null), x, yy, { sc, ay: 1, flip: f === 'left', rot: o.rot || 0, alpha: o.alpha, sy: o.sy });
}
// the player's duck (and the second one, if two are playing)
function heroesAt(cs, x, y, T, o = {}) { if (cs.np > 1) actor('duck2', x - 13 * actorSc() * (o.face === 'left' ? -1 : 1), y - 4, T, o); actor('duck', x, y, T, o); }
// Daisy's voice: rings of gold and drifting sparks
function goldVoice(x, y, T, k = 1, r = 60) {
  for (let i = 0; i < 4; i++) { const q = mod(T * 0.4 + i / 4, 1); ctx.globalAlpha = (1 - q) * 0.75 * k; pring(x, y, 4 + q * r, '#ffd98a', 1, (4 + q * r) * 0.6); }
  ctx.globalAlpha = 1; glow(x, y, r * 1.1, '#ffc45a', 0.42 * k);
  for (let i = 0; i < 16; i++) { const q = mod(T * 0.3 + hash1(i), 1), a = hash1(i + 9) * TAU; ctx.globalAlpha = (1 - q) * k; ctx.fillStyle = i % 2 ? '#fff3c4' : '#ffd23f'; ctx.fillRect(Math.round(x + Math.cos(a + q * 2) * q * r), Math.round(y + Math.sin(a + q * 2) * q * r * 0.6 - q * 14), 1, 1); } ctx.globalAlpha = 1;
}
function musicBox(x, y, T, open = 1) {
  panel(x - 7, y - 7, 14, 7, '#6b3f24', OUT, '#a0683a', false); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 1, y - 5, 2, 2);
  if (open) { ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 7, y - 11, 14, 3); drawSprX(HONK_SPR, x, y - 7, { sc: 0.5, ay: 1, sx: Math.cos(T * 2) }); glow(x, y - 8, 22, '#ffcf7a', 0.35); }
}
// darkness, with these lights in it: [x, y, radius, colour, strength]
function lit(ambient, lights, vig = 0.5) { lightMap(ambient, lights); vignette(0, 0, W, H, vig); }

// ================================================================ sets
// Puddle Pond through the years
const POND = {
  dusk: { sky: ['#1a1c3e', '#4a3560', '#a8586a', '#f0a070'], far: '#3a3056', near: '#2a2644', wat: ['#3a3a66', '#c8707a'], land: '#2f3c34', tuft: '#4a5f46', amb: '#7c7090', moon: 0.24 },
  night: { sky: ['#04060f', '#0c1430', '#1c2a54', '#34467a'], far: '#16203f', near: '#101831', wat: ['#101c3c', '#4a62a0'], land: '#18242a', tuft: '#2c3f3c', amb: '#5a6490', stars: 1, moon: 0.2 },
  burn: { sky: ['#14060e', '#40101a', '#94301c', '#ee8430'], far: '#3a1218', near: '#240b12', wat: ['#3a141c', '#e8702a'], land: '#22151a', tuft: '#3a2420', amb: '#8a5a54' },
  dawn: { sky: ['#3a4a7a', '#8a7a9c', '#e8a88a', '#ffe0ae'], far: '#6a6488', near: '#47486a', wat: ['#6a7aa0', '#ffd0a4'], land: '#44583f', tuft: '#6f8a5a', amb: '#c0aca8' },
  dry: { sky: ['#5a5f78', '#948a90', '#c8b49c', '#e4d2ac'], far: '#7a7278', near: '#5c5358', wat: ['#6b5642', '#8a7052'], land: '#6a5a44', tuft: '#8a7650', amb: '#b8aa9c' },
  spring: { sky: ['#5a9ad8', '#9ccaf0', '#d8eef4', '#fff4d4'], far: '#7aa0b4', near: '#4f8a68', wat: ['#4a8ec8', '#e0f4ff'], land: '#58a04a', tuft: '#8fd06a', amb: '#f0e8dc' },
  winter: { sky: ['#0a1024', '#1f2c50', '#51658e', '#93a6c6'], far: '#3a4a70', near: '#26345a', wat: ['#8fa4c8', '#dbe6fa'], land: '#a8b8d4', tuft: '#7f90b0', amb: '#7c88b0', moon: 0.2 },
};
const lampX = i => W * [0.08, 0.3, 0.52, 0.74, 0.93][i];
function hut(x, y, lit0, col = '#1c1a2c', roof = '#2a2238') {
  ctx.fillStyle = col; ctx.fillRect(Math.round(x - 11), Math.round(y - 12), 22, 13); ctx.fillStyle = roof; for (let i = 0; i < 9; i++) ctx.fillRect(Math.round(x - 14 + i * 1.6), Math.round(y - 12 - i), Math.round(28 - i * 3.2), 1);
  if (lit0) { ctx.fillStyle = '#ffcf7a'; ctx.fillRect(Math.round(x - 6), Math.round(y - 8), 4, 4); ctx.fillRect(Math.round(x + 3), Math.round(y - 8), 4, 4); glow(x, y - 6, 16, '#ffb050', 0.4); }
}
// o: { lamps: how many are lit (0..5), water: 0..1, fire, gate, huts: lit windows, drift }
function setPond(mood, T, o = {}) {
  const m = POND[mood], gy = stageY(), hz = Math.round(H * 0.56), off = (o.drift || 0) * 30, lamps = o.lamps === undefined ? 0 : o.lamps, water = o.water === undefined ? 1 : o.water;
  ditherSky(m.sky, hz + 4);
  if (m.stars) starfield(T, 70, H * 0.45, 0.8);
  if (m.moon) moon(W * 0.78 - off, H * m.moon, Math.round(Math.min(W, H) * 0.07));
  ridge(hz, H * 0.2, 41, m.far, off * 0.4, 96, 0.6); ridge(hz + 2, H * 0.08, 42, m.near, off * 0.8, 60, 0.35);
  pines(hz + 3, 43, m.near, off, 21, 0.7);
  if (o.gate) drawGate(W * 0.5, hz + 4, H * 0.24, 0.6, 0);
  [0.16, 0.36, 0.63, 0.88].forEach((x, i) => hut(W * x - off, hz + 5 + (i % 2) * 2, (o.huts === undefined ? 4 : o.huts) > i, shade(m.near, -0.25), shade(m.near, -0.45)));
  // the water, mirroring the sky; as it falls the mud shows
  const wy = hz + 6, wh = gy - 10 - wy;
  ctx.fillStyle = mood === 'dry' || water < 1 ? '#5a4836' : m.wat[0]; ctx.fillRect(0, wy, W, wh + 12);
  if (water < 1) for (let i = 0; i < 40; i++) { ctx.fillStyle = '#46382a'; const x = hash1(i) * W, y = wy + hash1(i + 5) * wh; ctx.fillRect(Math.round(x), Math.round(y), 5 + hash1(i + 9) * 9, 1); if (i % 2) ctx.fillRect(Math.round(x), Math.round(y), 1, 3); }
  if (water > 0) {
    const cx = W * 0.5, rx = W * 0.75 * water, ry = wh * 0.55 * Math.max(0.15, water);
    if (water < 1) pellipse(cx, wy + wh * 0.55, rx, ry, m.wat[0] === '#6b5642' ? '#4a6a8a' : m.wat[0]);
    ctx.fillStyle = m.wat[1];
    for (let i = 0; i < 46 * water; i++) { const x = mod(hash1(i) * W * 1.2 + Math.sin(T * 0.7 + i) * 6 - off, W), y = wy + 2 + hash1(i + 21) * (wh - 2), l = 3 + hash1(i + 3) * 14; if (Math.abs(x - cx) > rx || Math.abs(y - wy - wh * 0.55) > ry * 1.1) continue; ctx.globalAlpha = (0.14 + 0.3 * Math.abs(Math.sin(T * 1.3 + i))) * (1 - Math.abs(y - wy) / wh * 0.4); ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), 1); } ctx.globalAlpha = 1;
  }
  if (o.fire) for (const [x, w0] of [[0.16, 22], [0.4, 16], [0.63, 26], [0.88, 18]]) { smoke(W * x - off, hz - 6, T + x * 7, '#1a1016', 6, 74, -18); flames(W * x - off, hz + 6, w0, 20 + w0 * 0.5, T + x * 5); }
  // the near shore
  ctx.fillStyle = m.land; for (let x = 0; x < W; x += 2) { const hy = gy - 8 + Math.sin(x * 0.017 + 2 + off * 0.02) * 3 + Math.sin(x * 0.07) * 1.2; ctx.fillRect(x, Math.round(hy), 2, H); }
  for (let i = 0; i < 60; i++) { const x = mod(hash1(i + 70) * W - off * 1.4, W), y = gy - 4 + hash1(i + 90) * (H - gy); pline(x, y, x + Math.sin(T * 1.6 + i) * 1.5, y - 3 - hash1(i) * 3, m.tuft); }
  // lamp posts along the shore
  const L = [];
  for (let i = 0; i < 5; i++) {
    const x = Math.round(lampX(i) - off), y = gy - 7, on = clamp(lamps - i, 0, 1), h = Math.round(16 + Math.min(W, H) * 0.07);
    ctx.fillStyle = '#141020'; ctx.fillRect(x, y - h, 2, h); ctx.fillRect(x - 2, y - h - 1, 6, 1); ctx.fillStyle = on > 0 ? '#ffe9a8' : '#2c2838'; ctx.fillRect(x - 1, y - h - 6, 4, 5); ctx.fillStyle = '#141020'; ctx.fillRect(x - 2, y - h - 7, 6, 1);
    if (on > 0) { glow(x + 1, y - h - 4, 26, '#ffc45a', 0.5 * on); L.push([x, y - h, 74, '#ffcf80', 0.75 * on], [x, y + 6, 40, '#ffb860', 0.4 * on]); }
  }
  if (o.fire) L.push([W * 0.3, hz, W * 0.35, '#ff8a3a', 0.7 + Math.sin(T * 9) * 0.05], [W * 0.75, hz, W * 0.35, '#ff7a2a', 0.7 + Math.sin(T * 7) * 0.05]);
  L.push([W * 0.5, 0, W * 0.9, '#ffffff', 0.7]); // the sky lights itself
  return { gy, hz, amb: m.amb, L };
}
// the north: ice, wind, and the pillar of the Signal
function aurora(T, a = 1, cols = ['#4affc0', '#5a9aff', '#c06bff']) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 3; b++) for (let x = 0; x < W; x += 3) { const y = H * (0.12 + b * 0.07) + Math.sin(x * 0.02 + T * 0.4 + b * 2) * 9 + Math.sin(x * 0.047 - T * 0.3) * 5, h = 18 + 14 * Math.sin(x * 0.03 + T * 0.6 + b); ctx.globalAlpha = a * (0.05 + 0.05 * Math.sin(x * 0.05 + T + b)); ctx.fillStyle = cols[b]; ctx.fillRect(x, Math.round(y), 3, Math.round(h)); ctx.globalAlpha *= 0.6; ctx.fillRect(x, Math.round(y - 8), 3, Math.round(h + 16)); }
  ctx.restore();
}
function setNorth(T, o = {}) {
  const gy = stageY(), hz = Math.round(H * 0.6), px = W * (o.px || 0.5);
  ditherSky(['#03050e', '#0a1430', '#1c3560', '#4a6a96'], hz + 6); starfield(T, 80, H * 0.45, 0.8); aurora(T, o.aurora === undefined ? 1 : o.aurora);
  ridge(hz, H * 0.3, 51, '#1a2c52', 0, 80, 0.85); // the mountain it lives in
  if (o.signal !== 0) { const s = o.signal || 1, w = 5 + Math.sin(T * 3) * 1.5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [k, a] of [[4, 0.08], [2, 0.16], [1, 0.5]]) { ctx.globalAlpha = a * s; ctx.fillStyle = '#ffe2a0'; ctx.fillRect(Math.round(px - w * k / 2), 0, Math.round(w * k), hz - 8); } ctx.restore(); glow(px, hz - 14, 60, '#ffd98a', 0.45 * s); }
  ridge(hz + 5, H * 0.09, 52, '#24386a', T * (o.pan || 0), 70, 0.5);
  ctx.fillStyle = '#7d92bc'; for (let x = 0; x < W; x += 2) { const hy = hz + 6 + Math.sin(x * 0.02) * 2; ctx.fillRect(x, Math.round(hy), 2, H); }
  ctx.fillStyle = '#a9bbdc'; for (let x = 0; x < W; x += 2) { const hy = gy - 9 + Math.sin(x * 0.014 + 1) * 4; ctx.fillRect(x, Math.round(hy), 2, H); }
  for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#8398c2' : '#c3d2ec'; ctx.fillRect(Math.round(hash1(i) * W), Math.round(hz + 10 + hash1(i + 4) * (H - hz)), Math.round(4 + hash1(i + 8) * 16), 1); }
  return { gy, hz, amb: '#6c7cac', L: [[W * 0.5, 0, W * 0.8, '#ffffff', 0.6], [px, hz, W * 0.3, '#ffd9a0', 0.5 * (o.signal === undefined ? 1 : o.signal)]] };
}
// a hall of iron: Honk's tower, Clank's castle, the Keeper's mountain
function setHall(T, o = {}) {
  const gy = stageY(), c = o.cols || ['#0d0b18', '#17142a', '#221d3a'], fl = Math.round(gy - 22);
  ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
  if (o.sky) { ditherSky(o.sky, fl); if (o.stars) starfield(T, 40, fl * 0.7, 0.7); }
  for (let i = 0; i < 7; i++) { const x = Math.round(W * (i / 6)), w = Math.round(W * 0.05); ctx.fillStyle = c[1]; ctx.fillRect(x - w, 0, w * 2, fl); ctx.fillStyle = c[2]; ctx.fillRect(x - w, 0, 2, fl); ctx.fillStyle = c[0]; ctx.fillRect(x + w - 3, 0, 3, fl); }
  for (let i = 0; i < 3; i++) { // slow gears
    const x = W * (0.2 + i * 0.32), y = H * (0.2 + (i % 2) * 0.16), r = 17 + i * 5, a0 = T * (i % 2 ? -0.25 : 0.2) * (o.dead ? 0 : 1);
    pcirc(x, y, r, c[2]); pcirc(x, y, r * 0.55, c[1]); for (let j = 0; j < 9; j++) { const a = a0 + j / 9 * TAU; ctx.fillStyle = c[2]; ctx.fillRect(Math.round(x + Math.cos(a) * r - 2), Math.round(y + Math.sin(a) * r - 2), 5, 5); }
  }
  ctx.fillStyle = c[1]; ctx.fillRect(0, fl, W, H); ctx.fillStyle = c[2]; ctx.fillRect(0, fl, W, 1);
  for (let i = -8; i < 9; i++) pline(W / 2 + i * 22, fl + 1, W / 2 + i * 52, H, c[0]); for (let i = 1; i < 5; i++) { ctx.fillStyle = c[0]; ctx.fillRect(0, Math.round(fl + i * i * 4), W, 1); }
  return { gy, hz: fl, amb: o.amb || '#4c4a70', L: [] };
}
// deep water; city: how much of the drowned city's light is on
function setDeep(T, o = {}) {
  const gy = stageY(); ditherSky(o.sky || ['#0e3a5c', '#0a2444', '#061430', '#030818'], H);
  for (let i = 0; i < 4; i++) searchlight(W * (0.15 + i * 0.25) + Math.sin(T * 0.3 + i) * 10, -10, 1.75 + i * 0.05, H * 0.9, 0.06, '#8fd8ff', 0.08 * (o.rays === undefined ? 1 : o.rays));
  if (o.city) for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) {
    const h = H * (0.2 + hash1(i + r * 20) * 0.32) * (r ? 0.8 : 1), w = W / 10, x = i * w - (r ? w * 0.4 : 0), y = gy - 8 - (r ? 0 : 10);
    ctx.fillStyle = r ? '#0a1c34' : '#0f2846'; ctx.fillRect(Math.round(x), Math.round(y - h), Math.ceil(w * 0.86), Math.round(h + 20)); ctx.fillRect(Math.round(x + w * 0.3), Math.round(y - h - 7), 5, 8);
    for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 13); b++) { const n = i * 31 + a * 7 + b * 3 + r * 99, on = hash1(n) < o.city; if (!on) continue; const wx = Math.round(x + 5 + a * (w * 0.27)), wy = Math.round(y - h + 7 + b * 13); ctx.fillStyle = '#ffd98a'; ctx.fillRect(wx, wy, 6, 7); ctx.fillStyle = '#1a2438'; if (hash1(n + 5) < 0.8) { ctx.fillRect(wx + 2, wy + 3, 3, 4); ctx.fillRect(wx + 2, wy + 2, 2, 1); } if (r) glow(wx + 3, wy + 3, 9, '#ffc45a', 0.16); } // somebody stands at every window
  }
  ctx.fillStyle = '#081a30'; for (let x = 0; x < W; x += 2) ctx.fillRect(x, Math.round(gy - 6 + Math.sin(x * 0.03) * 3), 2, H);
  weather('bubbles', 0, 0, W, H, T); weather('motes', 0, 0, W, H, T, 0, 0, 0.6);
  return { gy, hz: gy - 20, amb: o.amb || '#5a7aa8', L: [[W * 0.5, 0, W * 0.6, '#bfe8ff', 0.4]] };
}
// the graveyard of machines
function setGraves(T, o = {}) {
  const gy = stageY(), hz = Math.round(H * 0.58); ditherSky(['#07070f', '#1a1626', '#3c2c38', '#7a5548'], hz + 5); starfield(T, 40, H * 0.4, 0.5); moon(W * 0.2, H * 0.22, Math.round(Math.min(W, H) * 0.06), '#e0cdb8', '#b8a090', 0.3);
  ridge(hz + 2, H * 0.12, 61, '#241c28', 0, 50, 0.9);
  ctx.fillStyle = '#2f2630'; ctx.fillRect(0, hz + 2, W, H);
  silhouette(() => { for (let i = 0; i < 16; i++) { const x = hash1(i + 3) * W, y = hz + 4 + hash1(i + 30) * 18; drawSprX(enemySprite(['bolt', 'tank', 'saw', 'boom', 'turret'][i % 5], 0, null), x, y, { sc: 1 + (i % 3) * 0.5, ay: 1, rot: (hash1(i + 60) - 0.5) * 2.4 }); } for (let i = 0; i < 8; i++) drawSprX(DECO_ART.scrap, hash1(i + 80) * W, hz + 8 + hash1(i + 90) * 16, { sc: 2, ay: 1 }); }, '#171219', '#6a4a44', -1, -1, 'graves');
  ctx.fillStyle = '#3a2f38'; for (let x = 0; x < W; x += 2) ctx.fillRect(x, Math.round(gy - 7 + Math.sin(x * 0.02) * 3), 2, H);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 2 ? '#574a54' : '#2a222a'; ctx.fillRect(Math.round(hash1(i + 11) * W), Math.round(gy + hash1(i + 12) * (H - gy)), 2 + (i % 3), 1); }
  return { gy, hz, amb: o.amb || '#7a6a80', L: [[W * 0.2, 0, W * 0.6, '#ffe0c8', 0.35]] };
}
// the winter outside the gate
function setOutside(T, o = {}) {
  const gy = stageY(); ditherSky(['#04060f', '#0b1430', '#223764', '#5a70a0'], H * 0.8); starfield(T, 30, H * 0.4, 0.5);
  ridge(H * 0.62, H * 0.2, 3, '#1a2849', 0, 90, 0.7); pines(H * 0.66, 4, '#101a34', 0, 15, 0.8);
  drawGate(W * 0.72, gy - 6, Math.min(H * 0.46, W * 0.44), o.light === undefined ? 1 : o.light, o.open || 0);
  ctx.fillStyle = '#93a7cc'; for (let x = 0; x < W; x += 2) ctx.fillRect(x, Math.round(gy - 7 + Math.sin(x * 0.02 + 1) * 3), 2, H); ctx.fillStyle = '#b8c8e6'; for (let x = 0; x < W; x += 2) ctx.fillRect(x, Math.round(gy + 8 + Math.sin(x * 0.025) * 3), 2, H);
  return { gy, hz: gy - 10, amb: '#66749c', L: [[W * 0.72, gy - 20, W * 0.22, '#ffb060', 0.8 * (o.light === undefined ? 1 : o.light)], [W * 0.2, 0, W * 0.6, '#dfe8ff', 0.3]] };
}

// ================================================================ chapter cards
const beat = (dur, draw, enter, o) => Object.assign({ dur, draw, enter }, o);
function bigTitle(str, y, k, col) { const w1 = textW(str), sc = Math.max(1, Math.min(4, Math.floor((W - 30) / (w1 + str.length * 1.5)))); spaced(str, W / 2, y, k, col, sc, sc * 2); return sc; }
function openCard(n) {
  return beat(3.6, (cs, t, T) => {
    const c = CHAPTERS[n - 1]; fadeTo('#05040a', 1); fogBank(H * 0.3, H * 0.7, T, '#6a5a9a', 0.16 * clamp(t, 0, 1)); weather('embers', 0, 0, W, H, T, 0, 0, 0.8);
    spaced(tr('CHAPTER') === 'CHAPTER' ? 'CHAPTER ' + c.word : RAW + tr('CHAPTER') + ' ' + tr(c.word), W / 2, H * 0.36, clamp(t / 0.8, 0, 1), '#c8923a', 1, 5);
    const sc = bigTitle(c.name, H * 0.45, clamp((t - 0.5) / 0.9, 0, 1), '#fff3dc'), l = Math.round(W * 0.24 * Ease.outCubic(clamp((t - 0.7) / 1, 0, 1))); ctx.fillStyle = '#c8923a'; ctx.fillRect(Math.round(W / 2 - l), Math.round(H * 0.45 + sc * 5 + 9), l * 2, 1);
    fadeTo('#05040a', clamp((t - 3.1) / 0.5, 0, 1));
  }, cs => { Music.play(null); sfx.slam(); sfx.bell(57); cs.shake = 3; }, { card: true });
}
function endCard(n) {
  return beat(4.4, (cs, t, T) => {
    const c = CHAPTERS[n - 1]; fadeTo('#05040a', 1); fogBank(H * 0.3, H * 0.7, T, '#6a5a9a', 0.16); weather('snow', 0, 0, W, H, T, 0, 0, 0.7);
    spaced(tr('CHAPTER') === 'CHAPTER' ? 'CHAPTER ' + c.word : RAW + tr('CHAPTER') + ' ' + tr(c.word), W / 2, H * 0.3, clamp(t / 0.8, 0, 1), '#c8923a', 1, 5);
    bigTitle('COMPLETE', H * 0.38, clamp((t - 0.4) / 0.8, 0, 1), '#fff3dc');
    if (t > 1.3 && cs.paid) { const s = '+' + cs.paid, w = textW(s); coinIcon(Math.floor(W / 2 - w / 2 - 6), Math.floor(H * 0.55), T); text(s, W / 2 + 5, H * 0.55 + 1, C.gold, 1, 1); }
    const nx = CHAPTERS[n]; if (nx && t > 1.8) { ctx.globalAlpha = clamp((t - 1.8) / 0.6, 0, 1); text(nx.title, W / 2, H * 0.66, '#8f88a6', 1, 1); ctx.globalAlpha = 1; }
  }, cs => { sfx.bell(69); sfx.bell(76); if (cs.paid) sfx.coin(); }, { card: true });
}

// ================================================================ the scenes
const px = f => W * f;
CUTSCENES.intro = [
  beat(3.4, (cs, t, T, k) => { const s = setPond('dusk', T, { lamps: 0, drift: k * 0.5 }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('daisy', px(0.56), s.gy + 3, T, { face: 'left' }); lit(s.amb, s.L); }, () => Music.play('elegy')),
  beat(4, (cs, t, T) => { const s = setPond('dusk', T, { lamps: t * 1.5, drift: 0.5 }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('daisy', px(0.56), s.gy + 3, T, { face: 'down' }); lit(s.amb, [...s.L, [px(0.56), s.gy - 12, 90, '#ffd080', 0.7]]); goldVoice(px(0.56), s.gy - 16, T, 1, 74); },
    cs => { [69, 72, 76, 74, 72, 69].forEach((n, i) => tone(NOTE(n), 0.9, 'sine', 0.07, 0, atime(0.1 + i * 0.55), AU.hall)); }, { cut: true }),
  beat(3, (cs, t, T) => { const s = setPond('dusk', T, { lamps: 5, drift: 0.5 }), h = Math.sin(T * 18) * clamp(t - 0.8, 0, 1); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('daisy', px(0.56), s.gy + 3, T, { face: 'up' }); lit(s.amb, s.L); ctx.globalAlpha = 0.35 * Math.abs(h); fadeTo('#5a9aff', 0.05 + 0.05 * Math.abs(h)); ctx.globalAlpha = 1; },
    () => { tone(55, 3, 'sine', 0.12, 50); tone(82.4, 3, 'sine', 0.05, 79); Music.play('dread'); }, { cut: true }),
  beat(3.4, (cs, t, T, k) => { const s = setPond('night', T, { lamps: 5 - Math.floor(t * 1.4), drift: 0.5 }); const ax = lerp(W + 90, px(0.72), Ease.outCubic(k)); silhouette(() => drawAirship(ax, H * 0.2, T, 2), '#070812', '#8a9ad0', 0, -1, 'ship'); eyes(ax + 30, H * 0.2, '#ffcf7a', 6, 1, 1); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('daisy', px(0.56), s.gy + 3, T, { face: 'right' }); lit(s.amb, s.L); }, cs => { sfx.roar(0.6); wind(3, 0.1); }),
  beat(3.6, (cs, t, T) => { const s = setPond('night', T, { lamps: 0, drift: 0.5 }), ax = px(0.6), dy = lerp(H * 0.3, s.gy - 2, Ease.outCubic(clamp(t / 1.4, 0, 1))); searchlight(ax, H * 0.2, Math.PI / 2, H, 0.2, '#ffe9b0', 0.3); silhouette(() => drawAirship(ax, H * 0.17, T, 2), '#070812', '#8a9ad0', 0, -1, 'ship'); pline(ax + 26, H * 0.26, ax + 26, dy - 40, '#141020'); actor('honk', ax + 26, dy, T, { face: 'left' }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit('#4c5684', [[ax, s.gy - 10, 110, '#fff0c8', 0.95], [ax, H * 0.3, 80, '#fff0c8', 0.4]]); }, () => sfx.slam()),
  beat(3.2, (cs, t, T, k) => { const s = setPond('night', T, { lamps: 0, drift: 0.5 }), ax = px(0.6) + k * k * W * 0.3, up = Ease.inCubic(clamp(t / 2.4, 0, 1)); searchlight(ax, H * 0.17, Math.PI / 2, H, 0.17, '#ffe9b0', 0.3); silhouette(() => drawAirship(ax, H * 0.17 - k * 8, T, 2), '#070812', '#8a9ad0', 0, -1, 'ship'); actor('daisy', lerp(px(0.52), ax, up), lerp(s.gy, H * 0.36, up), T, { face: 'left', noShadow: true }); heroesAt(cs, px(0.22) + Math.min(1, t) * W * 0.12, s.gy, T, { face: 'right', walk: t < 1 }); lit('#4c5684', [[ax, s.gy - 10, 100, '#fff0c8', 0.8], [ax, H * 0.36, 90, '#fff0c8', 0.8]]); }, cs => { sfx.quack(1.3); cs.shake = 2; sfx.whoosh(1); }, { cut: true }),
  beat(3.6, (cs, t, T) => { const s = setPond('burn', T, { fire: true, huts: 0, drift: 0.5 }); ranks(s.hz + 7, T, Math.ceil(W / 17) + 3, 1, ['bolt', 'saw', 'bolt', 'boom'], 16, '#12060c', '#ff9a4a', 5); heroesAt(cs, px(0.24), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.24), s.gy - 10, 60, '#ffb070', 0.5]]); weather('embers', 0, 0, W, H, T, 0, 0, 2); }, cs => { Music.play('march'); sfx.bigBoom(); cs.shake = 5; }),
  beat(2.8, (cs, t, T) => { ditherSky(['#14060e', '#40101a', '#94301c', '#ffa040'], H); glow(W / 2, H * 0.7, W * 0.5, '#ff8a2a', 0.5); smoke(px(0.2), H * 0.8, T, '#1a1016', 8, 120, 20); smoke(px(0.85), H * 0.8, T + 3, '#1a1016', 8, 120, -20); ctx.fillStyle = '#0c0508'; ctx.fillRect(0, stageY() + 2, W, H); const sc = actorSc() + 2; silhouette(() => { for (let i = 0; i < cs.np; i++) { const lo = Save.data.loadout[i]; drawDuck(W / 2 - i * 15 * sc, stageY() + 4, { skin: lo.skin, hat: lo.hat, weapon: lo.weapon, facing: 'right', aim: -0.12, t: T, sc }); } }, '#12070b', '#ffcf8a', -1, -1, 'hero', 0.7); scarf(W / 2 - 2 * sc, stageY() - 7 * sc, T, -1, 13, '#c8321e', sc * 0.6); weather('embers', 0, 0, W, H, T, 0, 0, 2.6); vignette(0, 0, W, H, 0.6); }, cs => { sfx.slam(); cs.shake = 4; }, { cut: true }),
  openCard(1),
];
CUTSCENES.ending = [
  beat(3.4, (cs, t, T) => { const s = setHall(T, { sky: ['#2a2f58', '#6a5a80', '#e09a7a'], dead: true, amb: '#6c6484' }); actor('honk', -99, -99, T); drawSprX(enemySprite('honk', 0, null), px(0.66), s.gy + 8, { sc: actorSc() + 2, ay: 1, rot: 0.22 }); smoke(px(0.62), s.gy - 40, T, '#2a2430', 7, 60, 12); flames(px(0.76), s.gy + 4, 14, 16, T); heroesAt(cs, px(0.24), s.gy, T, { face: 'right' }); weather('snow', 0, 0, W, H, T, 0, 0, 0.7); lit(s.amb, [[px(0.5), 0, W * 0.6, '#ffd0b0', 0.6], [px(0.76), s.gy, 80, '#ff9a4a', 0.7]]); }, cs => { Music.play('elegy'); sfx.bigBoom(); cs.shake = 6; }),
  beat(4.4, (cs, t, T) => { const s = setHall(T, { sky: ['#2a2f58', '#6a5a80', '#e09a7a'], dead: true }); actor('honk', px(0.6), s.gy, T, { face: 'left' }); musicBox(px(0.5), s.gy + 2, T, 0); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); weather('snow', 0, 0, W, H, T, 0, 0, 0.7); lit('#5c5678', [[px(0.58), s.gy - 14, 90, '#ffd9b0', 0.8], [px(0.5), 0, W * 0.5, '#ffd0b0', 0.4]]); }),
  beat(3, (cs, t, T) => { const s = setHall(T, { sky: ['#2a2f58', '#6a5a80', '#e09a7a'], dead: true }); actor('honk', px(0.62), s.gy, T, { face: 'right' }); musicBox(px(0.5), s.gy + 2, T, 0); actor('daisy', px(0.36), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.2), s.gy, T, { face: 'right' }); weather('snow', 0, 0, W, H, T, 0, 0, 0.7); lit('#5c5678', [[px(0.4), s.gy - 14, 90, '#ffd9b0', 0.8], [px(0.5), 0, W * 0.5, '#ffd0b0', 0.4]]); }, null, { cut: true }),
  beat(4.6, (cs, t, T) => { fadeTo('#0a0812', 1); const y = H * 0.52; ctx.fillStyle = '#17131f'; ctx.fillRect(0, y + 2, W, H); smoke(px(0.75), y + 6, T, '#2a2434', 8, 80, -26); ctx.save(); ctx.translate(W / 2, y); ctx.scale(2, 2); ctx.translate(-W / 2, -y); musicBox(W / 2, y + 2, T, 1); ctx.restore(); weather('snow', 0, 0, W, H, T, 0, 0, 0.5); lit('#5a5470', [[W / 2, y - 10, 110, '#ffcf8a', 0.95]], 0.7); }, () => { [81, 79, 76, 72, 74, 76, 72].forEach((n, i) => tone(NOTE(n), 1.1, 'sine', 0.06, 0, atime(0.3 + i * 0.5), AU.hall)); }),
  beat(4, (cs, t, T, k) => { const s = setPond('dawn', T, { lamps: 5, huts: 2, drift: k * 0.6 }); actor('daisy', px(0.6) + k * 20, s.gy, T, { face: 'right', walk: true }); heroesAt(cs, px(0.42) + k * 20, s.gy + 2, T, { face: 'right', walk: true }); lit(s.amb, s.L, 0.35); }),
  beat(4.6, (cs, t, T) => { const s = setNorth(T, { signal: clamp((t - 2) / 1.6, 0, 1) }); fogBank(H * 0.4, H * 0.6, T, '#9fb4e0', 0.3); weather('blizzard', 0, 0, W, H, T); lit(s.amb, s.L, 0.6); eyes(px(0.5), s.hz - 26, '#ffd98a', 9, clamp((t - 2.6) / 0.4, 0, 1), 2); }, () => { Music.play('dread'); wind(4, 0.12); setTimeout(() => sfx.heart(), 2600); }),
  endCard(1),
];
CUTSCENES.intro2 = [
  beat(3.6, (cs, t, T, k) => { const s = setPond('night', T, { lamps: 5, drift: 0.3 }); silhouette(() => drawMothership(px(0.5), lerp(-50, H * 0.22, Ease.outCubic(k)), T, H > W ? 1 : 1.7), '#080a16', '#8fb8ff', 0, 1, 'ship'); heroesAt(cs, px(0.26), s.gy, T, { face: 'up' }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'up' }); lit(s.amb, s.L); }, cs => { Music.play('dread'); sfx.roar(0.5); cs.shake = 2; }),
  beat(3.4, (cs, t, T) => { const s = setPond('night', T, { lamps: 5, drift: 0.3 }); searchlight(px(0.5), H * 0.24, Math.PI / 2, H, 0.16, '#a0d8ff', 0.35); silhouette(() => drawMothership(px(0.5), H * 0.22, T, H > W ? 1 : 1.7), '#080a16', '#8fb8ff', 0, 1, 'ship'); heroesAt(cs, px(0.26), s.gy, T, { face: 'right' }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'up' }); lit('#4c5684', [...s.L, [px(0.5), s.gy - 10, 90, '#cfe8ff', 0.95]]); }, () => sfx.slam(), { cut: true }),
  beat(3.6, (cs, t, T, k) => { const s = setPond('night', T, { lamps: 5, drift: 0.3 }), y0 = s.gy - 16, y1 = H * 0.24; searchlight(px(0.5), H * 0.24, Math.PI / 2, H, 0.16, '#ffe2a0', 0.35); silhouette(() => drawMothership(px(0.5), H * 0.22, T, H > W ? 1 : 1.7), '#080a16', '#ffcf7a', 0, 1, 'ship'); heroesAt(cs, px(0.26) + Math.min(1, t) * 20, s.gy, T, { face: 'right', walk: t < 1 }); actor('daisy', px(0.5), s.gy + 3 - k * 5, T, { face: 'down', blink: true }); lit('#4c5684', [...s.L, [px(0.5), s.gy - 10, 90, '#ffe2a0', 0.95]]); for (let i = 0; i < 40; i++) { const q = mod(T * 0.7 + hash1(i), 1); ctx.fillStyle = i % 2 ? '#fff3c4' : '#ffd23f'; ctx.fillRect(Math.round(px(0.5) + Math.sin(q * 9 + i) * 12 * (1 - q)), Math.round(lerp(y0, y1, q)), 2, 2); } goldVoice(px(0.5), y0, T, 1 - k * 0.8, 50); }, cs => { cs.shake = 3; sfx.charge(); [76, 74, 72, 71, 69, 65, 64].forEach((n, i) => tone(NOTE(n), 0.8, 'sine', 0.07, NOTE(n) * 0.94, atime(i * 0.4), AU.hall)); }, { cut: true }),
  beat(3.6, (cs, t, T) => { const s = setPond('night', T, { lamps: 5, drift: 0.3 }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'down', blink: t < 1.2 }); heroesAt(cs, px(0.34), s.gy, T, { face: 'right' }); lit(s.amb, s.L); }, () => { Music.play(null); wind(4, 0.06); }),
  beat(4.4, (cs, t, T) => { const left = 5 - Math.floor(t / 0.75), s = setPond('night', T, { lamps: Math.max(0, left), huts: Math.max(0, left - 1), drift: 0.3 }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'right', blink: true }); heroesAt(cs, px(0.34), s.gy, T, { face: 'right' }); lit(left > 0 ? s.amb : '#3a4268', s.L); if (cs.lampN !== left && left >= 0) { cs.lampN = left; if (left < 5) { sfx.heart(); tone(900, 0.2, 'sine', 0.05, 200); } } }, cs => { cs.lampN = 5; }, { cut: true }),
  beat(3.4, (cs, t, T) => { const s = setPond('night', T, { lamps: 0, huts: 0, drift: 0.3 }); actor('daisy', px(0.56), s.gy + 3, T, { face: 'left' }); heroesAt(cs, px(0.4), s.gy, T, { face: 'right' }); lit('#46507c', [[px(0.48), s.gy - 14, 80, '#dfe8ff', 0.7]]); }, () => Music.play('elegy')),
  openCard(2),
];
CUTSCENES.ending2 = [
  beat(3.8, (cs, t, T, k) => { ditherSky(['#0a0816', '#2a1a34', '#7a3a3a', '#e88a4a'], H * 0.66); starfield(T, 40, H * 0.4, 0.6); const y = lerp(H * 0.18, H * 0.6, Ease.inCubic(k)); silhouette(() => drawMothership(lerp(px(0.8), px(0.5), k), y, T, H > W ? 1 : 1.6), '#120a12', '#ff9a4a', -1, 1, 'ship'); smoke(lerp(px(0.8), px(0.5), k) + 20, y - 8, T * 2, '#2a1a20', 9, 70, 40); flames(lerp(px(0.8), px(0.5), k), y, 40, 22, T); ctx.fillStyle = '#1a1428'; ctx.fillRect(0, H * 0.66, W, H); for (let i = 0; i < 50; i++) { ctx.fillStyle = i % 3 ? '#e87a3a' : '#5a3a4a'; ctx.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(T * 2 + i)); ctx.fillRect(Math.round(px(0.5) + (hash1(i) - 0.5) * W * 0.8), Math.round(H * 0.67 + hash1(i + 9) * H * 0.3), 4 + (i % 9), 1); } ctx.globalAlpha = 1; vignette(0, 0, W, H, 0.5); }, cs => { Music.play('elegy'); sfx.bigBoom(); cs.shake = 5; }),
  beat(3.8, (cs, t, T) => { const s = setPond('night', T, { lamps: 0, huts: 0 }); actor('honk', px(0.62), s.gy, T, { face: 'left' }); musicBox(px(0.53), s.gy + 3, T, 1); heroesAt(cs, px(0.26), s.gy, T, { face: 'right' }); lit('#46507c', [[px(0.58), s.gy - 12, 84, '#ffcf8a', 0.85]]); }),
  beat(4.4, (cs, t, T) => { fadeTo('#070509', 1); const y = H * 0.66; ctx.fillStyle = '#120c12'; ctx.fillRect(0, y, W, H); const dying = 1 - clamp((t - 1.6) / 2, 0, 1); flames(px(0.36), y, 16 * dying + 2, 18 * dying + 2, T, 0.3 + dying * 0.7); silhouette(() => { actor('honk', px(0.52), y, 0, { noShadow: true, rot: 0.06 }); actor('pip', px(0.44), y, 0, { noShadow: true }); actor('bolt', px(0.27), y, 0, { noShadow: true }); }, '#050306', '#ff9a4a', -1, -1, 'mem'); eyes(px(0.27), y - 5 * actorSc(), '#ffcf7a', 5, 1, 1); weather('snow', 0, 0, W, H, T, 0, 0, 0.8); lit('#3a3040', [[px(0.36), y - 10, 40 + 110 * dying, '#ffa050', 0.4 + 0.6 * dying]], 0.7); }, () => { Music.play(null); wind(5, 0.09); [81, 79, 76, 72].forEach((n, i) => tone(NOTE(n), 1.3, 'sine', 0.05, 0, atime(0.4 + i * 0.7), AU.hall)); }),
  beat(4, (cs, t, T) => { const s = setPond('night', T, { lamps: clamp(t - 1, 0, 3) * 1.6, huts: 1 }); actor('honk', px(0.62), s.gy, T, { face: 'left' }); actor('daisy', px(0.48), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.24), s.gy, T, { face: 'right' }); lit('#46507c', [...s.L, [px(0.48), s.gy - 14, 96, '#ffd890', 0.9]]); goldVoice(px(0.48), s.gy - 18, T, clamp(t, 0, 1), 60); }, () => { Music.play('elegy'); sfx.revive(); }),
  beat(4, (cs, t, T) => { const s = setPond('night', T, { lamps: 5, huts: 1 }); actor('honk', px(0.62), s.gy, T, { face: 'right' }); actor('daisy', px(0.46), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.24), s.gy, T, { face: 'right' }); lit(s.amb, s.L); }, null, { cut: true }),
  beat(4, (cs, t, T) => { const s = setNorth(T, { signal: 0.5 + 0.5 * Math.sin(T * 2) }); weather('blizzard', 0, 0, W, H, T); lit(s.amb, s.L, 0.6); eyes(px(0.5), s.hz - 26, '#ffd98a', 9, 1, 2); }, () => { Music.play('dread'); wind(4, 0.12); }),
  endCard(2),
];
CUTSCENES.intro3 = [
  beat(4.6, (cs, t, T) => { const s = setPond('dawn', T, { lamps: 0, huts: 4 }); panel(px(0.6) - 16, s.gy - 22, 32, 22, '#6a5a58', OUT, '#8a7a74', false); ctx.fillStyle = '#1a1014'; ctx.fillRect(Math.round(px(0.6)) - 8, s.gy - 14, 16, 14); flames(px(0.6), s.gy, 10, 9, T); smoke(px(0.6) + 8, s.gy - 22, T, '#b8a8a4', 6, 50, 14); actor('honk', px(0.48), s.gy, T, { face: 'right' }); for (let i = 0; i < 3; i++) drawSpr(ART.bread, px(0.7) + i * 9, s.gy - 2); silhouette(() => { actor('duck', px(0.12) - t * 3, s.gy - 6, T, { face: 'left', walk: true, noShadow: true }); actor('daisy', px(0.9), s.gy - 6, T, { face: 'right', noShadow: true }); }, '#4a4660', null, 0, 0, 'passers', 0.6); lit(s.amb, [...s.L, [px(0.6), s.gy, 60, '#ffb060', 0.6]], 0.35); }, () => Music.play('elegy')),
  beat(4, (cs, t, T, k) => { const s = setPond('dusk', T, { lamps: 5, drift: 0.2 }); ranks(s.hz + 6, T * 0.4, Math.ceil(W / 17) + 3, 1, ['bolt', 'tank', 'saw', 'boom', 'turret'], 14, '#151022', '#ff9a6a', 6); actor('honk', px(0.5), s.gy, T, { face: 'up' }); lit(s.amb, s.L); }, cs => { Music.play('dread'); sfx.clank(); setTimeout(() => sfx.clank(), 700); setTimeout(() => sfx.clank(), 1400); cs.shake = 2; }),
  beat(3.4, (cs, t, T) => { const s = setPond('dusk', T, { lamps: 5, drift: 0.2 }), x = lerp(W + 40, px(0.74), Ease.outCubic(clamp(t / 1.6, 0, 1))); actor('clank', x, s.gy + 6, T, { face: 'left', sc: actorSc() + 1, walk: t < 1.6 }); actor('honk', px(0.46), s.gy, T, { face: 'right' }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [x, s.gy - 20, 80, '#ffcf80', 0.5]]); }, cs => { sfx.roar(0.8); cs.shake = 4; }, { cut: true }),
  beat(4.4, (cs, t, T) => { ditherSky(['#1a1c3e', '#4a3560', '#a8586a'], H); ctx.fillStyle = '#1a1626'; ctx.fillRect(0, H * 0.86, W, H); const sc = Math.round(Math.min(W / 50, H / 26)); drawSprX(enemySprite('clank', 0, null), W / 2, H * 0.98, { sc, ay: 1 }); lit('#6a5a78', [[W / 2, H * 0.4, W * 0.35, '#ffd9a0', 0.8]], 0.7); eyes(W / 2 - sc * 0.6, H * 0.98 - sc * 13, '#ff4a3a', sc * 6, 0.8 + 0.2 * Math.sin(T * 4), Math.max(1, Math.round(sc / 3))); }, () => sfx.slam()),
  beat(3, (cs, t, T) => { const s = setPond('dusk', T, { lamps: 5, drift: 0.2 }); actor('clank', px(0.74), s.gy + 6, T, { face: 'left', sc: actorSc() + 1 }); actor('honk', px(0.5) + Math.min(1, t) * 14, s.gy, T, { face: 'right', walk: t < 1 }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit(s.amb, s.L); }),
  beat(3.4, (cs, t, T, k) => { const s = setPond('dusk', T, { lamps: 5 - t, fire: t > 1.4, drift: 0.2 }), out = Ease.inCubic(k) * W * 0.4; actor('clank', px(0.74) + out, s.gy + 6, T, { face: 'right', sc: actorSc() + 1, walk: true }); actor('honk', px(0.62) + out, s.gy - 14, T, { face: 'left', noShadow: true, rot: 0.3 }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit(s.amb, s.L); }, cs => { Music.play('march'); sfx.slam(); cs.shake = 4; }, { cut: true }),
  beat(4, (cs, t, T) => { const s = setPond('burn', T, { fire: true, huts: 0, drift: 0.2 }); actor('daisy', px(0.54), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.34), s.gy, T, { face: 'right', armed: true }); lit(s.amb, [...s.L, [px(0.44), s.gy - 14, 80, '#ffb070', 0.6]]); weather('embers', 0, 0, W, H, T, 0, 0, 1.6); }),
  openCard(3),
];
const kneelers = (s, T, n = 14) => { for (let i = 0; i < n; i++) drawSprX(enemySprite(['bolt', 'tank', 'saw', 'boom'][i % 4], 0, null), W * (0.04 + i / n), s.gy - 16 + hash1(i) * 7, { sc: 1.5, ay: 1, sy: 0.85, flip: i > n / 2 }); };
const CASTLE = { cols: ['#120e1c', '#211a30', '#312744'], amb: '#524a6a' };
CUTSCENES.ending3 = [
  beat(3.6, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, CASTLE)); kneelers(s, T); drawSprX(enemySprite('clank', 0, null), px(0.6), s.gy + 8, { sc: actorSc() + 1, ay: 1, rot: 0.2, sy: 0.9 }); smoke(px(0.6), s.gy - 40, T, '#2a2430', 6, 50, 10); heroesAt(cs, px(0.26), s.gy, T, { face: 'right' }); lit(s.amb, [[px(0.56), s.gy - 16, 120, '#ffc890', 0.8]]); }, cs => { Music.play('elegy'); sfx.bigBoom(); cs.shake = 5; }),
  beat(4, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, CASTLE)); kneelers(s, T); drawSprX(enemySprite('clank', 0, null), px(0.6), s.gy + 8, { sc: actorSc() + 1, ay: 1, rot: 0.2, sy: 0.9 }); actor('honk', px(0.46), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.2), s.gy, T, { face: 'right' }); const fl = Math.sin(T * 9) > -0.4 ? 1 : 0.2; lit('#443c5c', [[px(0.58), s.gy - 16, 90, '#ffc890', 0.7 * fl]]); }, null, { cut: true }),
  beat(4.6, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, CASTLE)); kneelers(s, T); drawSprX(enemySprite('clank', 0, null), px(0.6), s.gy + 8, { sc: actorSc() + 1, ay: 1, rot: 0.2, sy: 0.9 }); actor('honk', px(0.48), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.2), s.gy, T, { face: 'right' }); lit(s.amb, [[px(0.54), s.gy - 16, 110, '#ffd9a8', 0.85]]); }, null, { cut: true }),
  beat(3.8, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, CASTLE)); kneelers(s, T, 10); actor('honk', px(0.5), s.gy + 2, T, { face: 'down' }); for (let i = 0; i < 6; i++) { const a = clamp(t - i * 0.25, 0, 1); drawSprX(enemySprite('bolt', Math.floor(T * 5 + i) % 2, null), px(0.5) + (i % 2 ? 1 : -1) * lerp(W * 0.4, 18 + i * 9, Ease.outCubic(a)), s.gy + 4 + (i % 3) * 3, { sc: 2, ay: 1, flip: i % 2 === 1 }); } heroesAt(cs, px(0.14), s.gy, T, { face: 'right' }); lit(s.amb, [[px(0.5), s.gy - 16, 120, '#ffe2b8', 0.95]]); }),
  beat(4.6, (cs, t, T, k) => { const s = setPond('spring', T, { lamps: 5, drift: k * 0.5 }), by = s.gy - 26; ctx.fillStyle = '#7a6a5a'; ctx.fillRect(px(0.3), by, W * 0.42, 5); for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(px(0.32) + i * W * 0.075), by + 4, 4, 14); ctx.fillStyle = '#9a8a74'; ctx.fillRect(px(0.3), by - 1, W * 0.42, 2); for (let i = 0; i < 7; i++) { const x = mod(i * 61 + t * 14, W * 1.1) - 10; drawSprX(enemySprite('bolt', Math.floor(T * 7 + i) % 2, null), x, s.gy + 3 + (i % 3) * 4, { sc: 2, ay: 1 }); ctx.fillStyle = '#8f8578'; ctx.fillRect(Math.round(x - 5), s.gy - 21 + (i % 3) * 4, 10, 6); } actor('honk', px(0.82), s.gy, T, { face: 'left' }); lit(s.amb, s.L, 0.25); }, () => Music.play('dawn')),
  beat(4.6, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, CASTLE)); drawSprX(enemySprite('clank', 0, null), px(0.58), s.gy + 8, { sc: actorSc() + 1, ay: 1, rot: 0.2, sy: 0.9 }); actor('honk', px(0.44), s.gy + 2, T, { face: 'right' }); const a = 1 - clamp((t - 3) / 1, 0, 1); lit('#322c48', [[px(0.58), s.gy - 24, 70, '#8fd8ff', 0.8 * a]], 0.7); eyes(px(0.58) + 6, s.gy - 13 * (actorSc() + 1), '#8fd8ff', 7, a, 1); }, () => { Music.play('dread'); }),
  endCard(3),
];
CUTSCENES.intro4 = [
  beat(4, (cs, t, T) => { const s = setHall(T, { cols: ['#120c0c', '#241a18', '#362822'], amb: '#6a5652' }); const cx = px(0.66), cy = s.gy - 34; for (let r = 0; r < 3; r++) pring(cx, cy, 14 + r * 9, r % 2 ? '#c8923a' : '#7a5a34', 2, (14 + r * 9) * Math.abs(Math.cos(T * (0.6 + r * 0.3)))); pcirc(cx, cy, 6, '#bfe8ff'); ctx.fillStyle = '#4a3a30'; ctx.fillRect(cx - 16, s.gy - 6, 32, 8); actor('honk', px(0.46), s.gy, T, { face: 'right' }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit(s.amb, [[cx, cy, 110, '#bfe8ff', 0.8], [px(0.1), s.gy, 70, '#ffa050', 0.6]]); glow(cx, cy, 40, '#8fd8ff', 0.4 + 0.1 * Math.sin(T * 5)); }, () => Music.play('dread')),
  beat(3.8, (cs, t, T) => { const s = setHall(T, { cols: ['#120c0c', '#241a18', '#362822'] }); const cx = px(0.66), cy = s.gy - 34, sp = 1 + t * 2; for (let r = 0; r < 3; r++) pring(cx, cy, 14 + r * 9, r % 2 ? '#ffd98a' : '#c8923a', 2, (14 + r * 9) * Math.abs(Math.cos(T * sp * (0.6 + r * 0.3)))); pcirc(cx, cy, 6 + t * 2, '#dff4ff'); ctx.fillStyle = '#4a3a30'; ctx.fillRect(cx - 16, s.gy - 6, 32, 8); actor('honk', px(0.46), s.gy, T, { face: 'right' }); actor('daisy', px(0.32), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.16), s.gy, T, { face: 'right' }); lit('#5a4a48', [[cx, cy, 110 + t * 20, '#cfeeff', 0.9]]); glow(cx, cy, 40 + t * 14, '#8fd8ff', 0.5); }, () => sfx.charge(), { cut: true }),
  beat(3, (cs, t, T) => { fadeTo('#04060c', 1); const r = Math.min(W, H) * 0.32, cx = W / 2, cy = H * 0.42; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pline(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, '#8fd8ff', 2); } pring(cx, cy, r * 1.05, '#5a9ac0', 2); const a1 = -Math.PI / 2 + Math.floor(t * 4) * 0.2; pline(cx, cy, cx + Math.cos(a1) * r * 0.8, cy + Math.sin(a1) * r * 0.8, '#e0f4ff', 2); pline(cx, cy, cx + Math.cos(a1 / 6) * r * 0.5, cy + Math.sin(a1 / 6) * r * 0.5, '#e0f4ff', 3); drawSprX(enemySprite('ticktock', Math.floor(T * 2) % 2, null), cx, cy + r * 0.6, { sc: actorSc() + 1, ay: 1, sil: true, alpha: clamp(t, 0, 1) }); glow(cx, cy, r * 1.6, '#5ab0e0', 0.4); vignette(0, 0, W, H, 0.6); if (Math.floor(t * 2) !== cs.tick) { cs.tick = Math.floor(t * 2); tone(1400, 0.05, 'square', 0.05, 900); tone(90, 0.3, 'sine', 0.2, 50); } }, cs => { cs.tick = -1; sfx.slam(); cs.shake = 5; }, { cut: true }),
  beat(4, (cs, t, T) => { const s = setHall(T, { cols: ['#0a0e16', '#141c2c', '#1e2a40'], amb: '#4a5a7c' }); actor('ticktock', px(0.68), s.gy + 4, T, { face: 'left', sc: actorSc() + 1 }); actor('honk', px(0.42), s.gy, T, { face: 'right' }); actor('daisy', px(0.3), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.16), s.gy, T, { face: 'right' }); lit(s.amb, [[px(0.68), s.gy - 30, 120, '#9fdcff', 0.9]]); }),
  beat(3.4, (cs, t, T, k) => { const s = setPond('dusk', T, { lamps: 5 }); lit(s.amb, s.L); const n = 9; for (let i = 0; i < n; i++) { const y = i * H / n, off = (i % 2 ? 1 : -1) * k * k * W * 0.7; ctx.drawImage(cvs, 0, Math.round(y), W, Math.ceil(H / n), Math.round(off), Math.round(y), W, Math.ceil(H / n)); ctx.fillStyle = '#05060c'; if (off > 0) ctx.fillRect(0, Math.round(y), Math.round(off), Math.ceil(H / n)); else ctx.fillRect(Math.round(W + off), Math.round(y), Math.ceil(-off) + 1, Math.ceil(H / n)); } heroesAt(cs, px(0.5), stageY() - k * 30, T, { face: 'down', noShadow: true }); glow(px(0.5), H * 0.5, W * 0.5 * k, '#8fd8ff', 0.5); fadeTo('#ffffff', clamp((k - 0.8) / 0.2, 0, 1)); }, cs => { sfx.slam(); sfx.warp(); sfx.whoosh(2); cs.shake = 6; }, { cut: true }),
  openCard(4),
];
CUTSCENES.ending4 = [
  beat(3.6, (cs, t, T) => { const s = setHall(T, { cols: ['#0a0e16', '#141c2c', '#1e2a40'], dead: true }); drawSprX(enemySprite('ticktock', 0, null), px(0.62), s.gy + 4, { sc: actorSc() + 1, ay: 1, rot: 0.14 }); heroesAt(cs, px(0.28), s.gy, T, { face: 'right' }); lit('#46587c', [[px(0.62), s.gy - 30, 100, '#9fdcff', 0.9]]); fadeTo('#ffffff', clamp((t - 2.6) / 1, 0, 1)); }, cs => { Music.play(null); sfx.slam(); cs.shake = 4; }),
  beat(4.2, (cs, t, T, k) => { const s = setOutside(T); trudge(9, px(0.2 + k * 0.14), s.gy + 6, T, 19, 1, '#0a1022'); lit(s.amb, s.L, 0.6); fogBank(H * 0.45, H * 0.55, T * 2, '#b8c8e8', 0.3); weather('blizzard', 0, 0, W, H, T, 0, 0, 1.6); fadeTo('#ffffff', 1 - clamp(t / 0.8, 0, 1)); }, () => { Music.play('elegy'); wind(5, 0.13); }, { cut: true }),
  beat(4, (cs, t, T) => { const s = setHall(T, { cols: ['#1a100c', '#2c1c14', '#402a1c'], dead: true, amb: '#6a5040' }); for (let i = 0; i < 4; i++) { panel(px(0.72) + i * 16, s.gy - 12, 14, 12, '#6a4a2c', OUT, '#8a6438', false); } actor('elder', px(0.5), s.gy, T, { face: 'left' }); silhouette(() => { for (let i = 0; i < 5; i++) drawDuck(px(0.08) + i * 26, s.gy + 2, { skin: 'classic', facing: 'right', sc: actorSc() - 1, blink: true }); }, '#2a1a14', '#ffb060', 1, -1, 'crowd', 0.8); lit(s.amb, [[px(0.86), s.gy - 10, 110, '#ffa050', 0.9], [px(0.5), s.gy - 20, 80, '#ffcf90', 0.7]]); flames(px(0.92), s.gy, 14, 16, T); }, null, { cut: false }),
  beat(4.2, (cs, t, T) => { const s = setOutside(T); actor('honk', px(0.57), s.gy, T, { face: 'right', hop: Math.abs(Math.sin(t * 5)) * 3 }); actor('pip', px(0.5), s.gy + 1, T, { face: 'right' }); trudge(6, px(0.36), s.gy + 4, T * 0.2, 19, 1, '#0a1022'); lit(s.amb, [...s.L, [px(0.54), s.gy - 10, 70, '#dfe8ff', 0.6]], 0.6); weather('blizzard', 0, 0, W, H, T, 0, 0, 1.6); }, cs => { [0, 0.5, 1].forEach(d => { tone(110, 0.14, 'triangle', 0.22, 60, atime(d + 0.2)); noise(0.06, 0.12, 700, atime(d + 0.2)); }); wind(4, 0.12); }, { cut: true }),
  beat(4.4, (cs, t, T) => { const s = setOutside(T, { light: 1 - clamp((t - 0.8) / 1.6, 0, 1) }); actor('honk', px(0.55), s.gy, T, { face: 'right', rot: 0 }); actor('pip', px(0.5), s.gy + 1, T, { face: 'right', noShadow: true }); lit(shade(s.amb, -0.25), s.L, 0.7); weather('blizzard', 0, 0, W, H, T, 0, 0, 2.2); }, () => { Music.play(null); wind(5, 0.14); sfx.heart(); }, { cut: true }),
  beat(3.8, (cs, t, T) => { const s = setPond('night', T, { lamps: 3, gate: true, huts: 2 }); actor('daisy', px(0.52), s.gy + 3, T, { face: 'up' }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('honk', px(0.74), s.gy, T, { face: 'left' }); lit(s.amb, s.L); }, () => Music.play('elegy')),
  beat(4.4, (cs, t, T) => { const s = setPond('night', T, { lamps: 3, gate: true, huts: 2 }); actor('daisy', px(0.6), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('honk', px(0.74), s.gy, T, { face: 'left' }); lit(s.amb, [...s.L, [px(0.68), s.gy - 16, 80, '#ffd9a8', 0.6]]); }, null, { cut: true }),
  beat(5, (cs, t, T) => { const s = setPond('night', T, { lamps: 5, huts: 4 }); ctx.save(); ctx.translate(px(0.5), s.gy); for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-0.7 + i * 0.35); ctx.fillStyle = '#4a3020'; ctx.fillRect(-3, -26, 6, 28); ctx.restore(); } ctx.restore(); actor('honk', px(0.68), s.gy + 2, T, { face: 'left' }); actor('daisy', px(0.6), s.gy + 5, T, { face: 'left' }); heroesAt(cs, px(0.36), s.gy + 3, T, { face: 'right' }); silhouette(() => { for (let i = 0; i < 7; i++) drawDuck(i < 4 ? px(0.06) + i * 24 : px(0.8) + (i - 4) * 26, s.gy - 2, { skin: 'classic', facing: i < 4 ? 'right' : 'left', sc: 2 }); }, '#1a1420', '#ffb060', 0, -1, 'crowd', 0.75); lit('#4a4e74', [...s.L, [px(0.5), s.gy - 14, 150, '#ffb060', 1]]); flames(px(0.5), s.gy + 2, 26, 34, T); weather('embers', 0, 0, W, H, T, 0, 0, 1); }, () => Music.play('dawn')),
  endCard(4),
];
CUTSCENES.intro5 = [
  beat(3.8, (cs, t, T, k) => { const s = setPond('spring', T, { lamps: 0, water: 1 - k * 0.35 }); actor('daisy', px(0.54), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.34), s.gy, T, { face: 'right' }); lit(s.amb, s.L, 0.3); }, () => Music.play('elegy')),
  beat(4, (cs, t, T, k) => { const s = setPond('dry', T, { lamps: 0, water: 0.6 - k * 0.45, huts: 2 }); ctx.fillStyle = '#4a3626'; ctx.save(); ctx.translate(px(0.7), s.gy - 16); ctx.rotate(0.3); ctx.fillRect(-20, -4, 40, 7); ctx.fillRect(-2, -26, 2, 24); ctx.restore(); lit(s.amb, s.L, 0.4); weather('sand', 0, 0, W, H, T, 0, 0, 0.6); }, () => wind(4, 0.08), { cut: true }),
  beat(3.6, (cs, t, T) => { const s = setPond('dry', T, { lamps: 0, water: 0.15, huts: 2 }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'down' }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('honk', px(0.72), s.gy, T, { face: 'left' }); if (t > 1.4) cs.shake = Math.max(cs.shake, 1.2); lit(s.amb, s.L, 0.4); }, () => { Music.play('dread'); setTimeout(() => sfx.roar(0.45), 1400); }),
  beat(4.2, (cs, t, T) => { const s = setPond('dry', T, { lamps: 0, water: 0.15, huts: 2 }); actor('daisy', px(0.5), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); actor('honk', px(0.68), s.gy, T, { face: 'left' }); lit(s.amb, s.L, 0.4); }, null, { cut: true }),
  beat(3, (cs, t, T) => { const s = setDeep(T, { sky: ['#8ab0c0', '#2f6a8a', '#0e3456', '#061a34'], rays: 2 }); for (let i = 0; i < cs.np; i++) actor(i ? 'duck2' : 'duck', px(0.45) - i * 34, lerp(-10, H * 0.5, Ease.outCubic(clamp(t / 2, 0, 1))), T, { face: 'down', noShadow: true }); lit('#8ab0cc', s.L, 0.5); }, () => { noise(0.9, 0.2, 700); tone(200, 0.6, 'sine', 0.12, 60); }),
  beat(4, (cs, t, T, k) => { setDeep(T, { sky: ['#0a2038', '#06122a', '#030a1a', '#01030a'], rays: 1 - k }); const y = lerp(H * 0.2, H * 0.62, k); for (let i = 0; i < 6; i++) { ctx.strokeStyle = '#000'; const bx = px(0.08 + i * 0.17); for (let j = 0; j < 26; j++) { const q = j / 26, x = bx + Math.sin(T * 0.8 + q * 5 + i) * 16 * q, yy = H - q * H * (0.34 + hash1(i) * 0.3); pcirc(x, yy, 7 * (1 - q) + 1, '#071020'); } } heroesAt(cs, px(0.5), y, T, { face: 'down', noShadow: true, sc: 2 }); lit('#26365c', [[px(0.5), y - 8, 60, '#dff0ff', 1]], 0.8); eyes(px(0.5), H * 0.86, '#ff7ad0', 60, clamp((t - 2) / 0.5, 0, 1), 3); }, () => { Music.play('deep'); sfx.roar(0.4); }),
  openCard(5),
];
CUTSCENES.ending5 = [
  beat(3.6, (cs, t, T, k) => { const s = setDeep(T, { city: 0.5 }); drawSprX(enemySprite('kraken', 0, null), px(0.64), s.gy - 6 + k * 30, { sc: actorSc() + 2, ay: 1, sy: 1 - k * 0.3, alpha: 1 - k * 0.6 }); heroesAt(cs, px(0.26), s.gy, T, { face: 'right' }); lit(s.amb, s.L); for (let i = 0; i < 30; i++) { ctx.fillStyle = '#bfe8ff'; ctx.globalAlpha = 0.5; ctx.fillRect(Math.round(mod(hash1(i) * W + t * 400, W)), Math.round(hash1(i + 9) * H), 16, 1); } ctx.globalAlpha = 1; }, cs => { Music.play('dread'); sfx.bigBoom(); noise(2.5, 0.2, 500); cs.shake = 6; }),
  beat(4.4, (cs, t, T) => { const s = setDeep(T, { city: 0.9, amb: '#4a6a98' }); actor('daisy', px(0.5), s.gy, T, { face: 'up' }); heroesAt(cs, px(0.3), s.gy, T, { face: 'up' }); lit(s.amb, [...s.L, [px(0.5), H * 0.4, W * 0.5, '#ffd9a0', 0.45]]); }, () => Music.play('elegy')),
  beat(4.4, (cs, t, T) => { const s = setDeep(T, { city: 1, amb: '#40608c' }); actor('daisy', px(0.5), s.gy, T, { face: 'down' }); heroesAt(cs, px(0.3), s.gy, T, { face: 'right' }); const p = 0.5 + 0.5 * Math.sin(T * 3); lit(s.amb, [...s.L, [px(0.5), H * 0.4, W * 0.6, '#ffe2a8', 0.4 + 0.4 * p]]); }, () => { Music.play('dread'); [57, 64, 60].forEach((n, i) => tone(NOTE(n), 3, 'sine', 0.08, 0, atime(i * 0.2), AU.hall)); }, { cut: true }),
  beat(3.2, (cs, t, T) => { const s = setHall(T, { cols: ['#120c0c', '#241a18', '#362822'] }); panel(px(0.62) - 14, s.gy - 26, 28, 18, '#3a3440', OUT, '#5a5464', false); ctx.fillStyle = Math.floor(T * 6) % 2 ? '#51cf66' : '#2f9e44'; ctx.fillRect(px(0.62) - 9, s.gy - 21, 18, 2); ctx.fillStyle = '#4a3a30'; ctx.fillRect(px(0.62) - 20, s.gy - 8, 40, 10); actor('honk', px(0.48), s.gy, T, { face: 'right' }); lit('#54464a', [[px(0.62), s.gy - 18, 80, '#9fffb0', 0.6], [px(0.12), s.gy, 80, '#ffa050', 0.6]]); }, () => { noise(0.5, 0.05, 4000, 0, null, 'highpass'); }),
  beat(4.6, (cs, t, T, k) => { fadeTo('#070509', 1); const y = H * 0.66; ctx.fillStyle = '#120c12'; ctx.fillRect(0, y, W, H); const n = Math.floor(k * 14); silhouette(() => { actor('pip', px(0.44), y, 0, { noShadow: true }); drawSprX(enemySprite('bolt', 0, null), px(0.56), y, { sc: actorSc(), ay: 1 }); for (let i = 0; i < n; i++) { const a = i / 14 * Math.PI * 1.1 - 0.2; pline(px(0.56), y - 10, px(0.56) + Math.cos(a) * 60, y - 10 - Math.sin(a) * 60, '#000', 2); drawSprX(DECO_ART.scrap, px(0.56) + Math.cos(a) * 60, y - 10 - Math.sin(a) * 60, { sc: 2 }); } }, '#050306', '#ffb060', -1, -1, 'mem'); eyes(px(0.56), y - 5 * actorSc(), '#ffd98a', 5, 1, 1); weather('snow', 0, 0, W, H, T, 0, 0, 1); lit('#3a3040', [[px(0.5), y - 14, 90 + k * 60, '#ffc070', 0.8]], 0.7); }, () => { Music.play('elegy'); [81, 79, 76, 72, 74, 76, 72].forEach((n, i) => tone(NOTE(n), 1.2, 'sine', 0.05, 0, atime(0.3 + i * 0.5), AU.hall)); }),
  beat(4, (cs, t, T, k) => { const s = setPond('night', T, { lamps: 5, water: 0.4 + k * 0.6, huts: 4 }); actor('honk', px(0.7), s.gy, T, { face: 'up' }); actor('daisy', px(0.52), s.gy + 3, T, { face: 'up' }); heroesAt(cs, px(0.34), s.gy, T, { face: 'up' }); lit(s.amb, s.L); }),
  endCard(5),
];
CUTSCENES.intro6 = [
  beat(4, (cs, t, T, k) => { fadeTo('#05040a', 1); const n = 6, i0 = Math.floor(t / 0.65); for (let i = 0; i < n; i++) { const w = W / 3, h = H * 0.36, x = (i % 3) * w, y = H * 0.06 + Math.floor(i / 3) * (h + 6), on = i <= i0; ctx.fillStyle = '#0a1410'; ctx.fillRect(Math.round(x + 4), Math.round(y), Math.round(w - 8), Math.round(h)); if (!on) continue; const b = OPENING_BOSSES[(i * 3 + 1) % 8]; drawSprX(enemySprite(b[0], Math.floor(T * 3) % 2, null), x + w * 0.68, y + h - 5, { sc: 2, ay: 1, flip: true }); drawDuck(x + w * 0.3, y + h - 5, { skin: Save.data.loadout[0].skin, hat: Save.data.loadout[0].hat, weapon: Save.data.loadout[0].weapon, facing: 'right', aim: 0, t: T, sc: 2 }); ctx.globalAlpha = 0.25; ctx.fillStyle = '#51ffa0'; for (let q = 0; q < h; q += 3) ctx.fillRect(Math.round(x + 4), Math.round(y + q), Math.round(w - 8), 1); ctx.globalAlpha = 0.18; ctx.fillRect(Math.round(x + 4), Math.round(y), Math.round(w - 8), Math.round(h)); ctx.globalAlpha = 1; } vignette(0, 0, W, H, 0.6); }, () => { Music.play('dread'); }),
  beat(4, (cs, t, T, k) => { const s = setGraves(T); for (let i = 0; i < 26; i++) { const q = Ease.inOutSine(clamp(k * 1.5 - hash1(i) * 0.5, 0, 1)), a = hash1(i + 5) * TAU; drawSprX(i % 3 ? DECO_ART.scrap : enemySprite('bolt', 0, null), lerp(px(0.5) + Math.cos(a) * W * 0.5, px(0.5) + (hash1(i + 7) - 0.5) * 24, q), lerp(s.gy, s.gy - hash1(i + 8) * 46, q), { sc: 1, rot: T * 3 + i }); } lit(s.amb, [...s.L, [px(0.5), s.gy - 24, 40 + k * 70, '#ff8a4a', 0.9 * k]]); glow(px(0.5), s.gy - 24, 60 * k, '#ff6a2a', 0.5 * k); eyes(px(0.5), s.gy - 38, '#ff4a2a', 10, clamp((k - 0.8) / 0.1, 0, 1), 2); if (Math.random() < 0.05) sfx.clank(); }, cs => { sfx.charge(); cs.shake = 3; }),
  beat(4.2, (cs, t, T) => { const s = setGraves(T); actor('mecha', px(0.6), s.gy + 3, T, { face: 'left', sc: actorSc() + 1 }); heroesAt(cs, px(0.28), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.6), s.gy - 20, 80, '#ffb080', 0.6]]); weather('ash', 0, 0, W, H, T); }, cs => { sfx.slam(); cs.shake = 4; }, { cut: true }),
  beat(3.8, (cs, t, T) => { const l = W / 2; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, l, H); ctx.clip(); ditherSky(['#3a1a14', '#a8542a', '#ffc070'], H); const sc = Math.round(Math.min(W / 46, H / 24)); drawDuck(l, H * 0.95, { skin: Save.data.loadout[0].skin, hat: Save.data.loadout[0].hat, facing: 'down', t: T, sc }); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(l, 0, l, H); ctx.clip(); ditherSky(['#0a0e18', '#24344c', '#6a86a8'], H); drawDuck(l, H * 0.95, { skin: 'mechaduck', hat: Save.data.loadout[0].hat, facing: 'down', t: T, sc }); ctx.restore(); ctx.fillStyle = '#05040a'; ctx.fillRect(l - 1, 0, 2, H); vignette(0, 0, W, H, 0.6); }, () => sfx.bell(50)),
  beat(3.8, (cs, t, T) => { const s = setGraves(T); actor('daisy', px(0.5), s.gy + 3, T, { face: 'left' }); heroesAt(cs, px(0.34), s.gy, T, { face: 'right' }); actor('honk', px(0.68), s.gy, T, { face: 'left' }); lit(s.amb, [...s.L, [px(0.48), s.gy - 14, 90, '#ffd9b0', 0.6]]); }, () => Music.play('elegy')),
  beat(3.2, (cs, t, T) => { const s = setGraves(T); heroesAt(cs, px(0.5), s.gy, T, { face: 'right', armed: true, sc: actorSc() + 1 }); lit(s.amb, [...s.L, [px(0.5), s.gy - 20, 100, '#ffd0a0', 0.8]]); }, () => Music.play('march'), { cut: true }),
  openCard(6),
];
CUTSCENES.ending6 = [
  beat(3.8, (cs, t, T) => { const s = setGraves(T); drawSprX(enemySprite('mecha', 0, null), px(0.58), s.gy - 7, { sc: actorSc() + 1, ay: 0.6, rot: 1.35 }); heroesAt(cs, px(0.36), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.5), s.gy - 10, 90, '#ffd9b8', 0.7]]); weather('snow', 0, 0, W, H, T); }, () => { Music.play('elegy'); }),
  beat(3.8, (cs, t, T) => { const s = setGraves(T); drawSprX(enemySprite('mecha', 0, null), px(0.58), s.gy - 7, { sc: actorSc() + 1, ay: 0.6, rot: 1.35 }); heroesAt(cs, px(0.36), s.gy, T, { face: 'right', armed: true }); lit('#5c4e64', [[px(0.54), s.gy - 10, 80, '#ff9a80', 0.6 + 0.2 * Math.sin(T * 6)]]); weather('snow', 0, 0, W, H, T); }, () => sfx.heart(), { cut: true }),
  beat(4, (cs, t, T) => { const s = setGraves(T), up = Ease.inOutSine(clamp((t - 1.4) / 1.6, 0, 1)); drawSprX(enemySprite('mecha', 0, null), px(0.56), lerp(s.gy - 7, s.gy + 3, up), { sc: actorSc() + 1, ay: lerp(0.6, 1, up), rot: 1.35 * (1 - up), flip: up > 0.6 }); heroesAt(cs, px(0.4), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.48), s.gy - 14, 100, '#ffe2c0', 0.85]]); weather('snow', 0, 0, W, H, T); }, null, { cut: true }),
  beat(3.6, (cs, t, T) => { const s = setGraves(T); actor('mecha', px(0.58), s.gy + 3, T, { face: 'left', sc: actorSc() + 1 }); heroesAt(cs, px(0.38), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.54), s.gy - 20, 90, '#cfe0ff', 0.7]]); weather('snow', 0, 0, W, H, T); }, null, { cut: true }),
  beat(4.2, (cs, t, T, k) => { const s = setPond('winter', T, { lamps: 5, huts: 4 }); actor('daisy', px(0.6), s.gy + 3, T, { face: 'left' }); actor('mecha', px(0.4) + Math.min(1, t / 2) * 16, s.gy + 3, T, { face: 'right', walk: t < 2 }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); actor('honk', px(0.78), s.gy, T, { face: 'left' }); lit(s.amb, [...s.L, [px(0.56), s.gy - 14, 110, '#ffd09a', 0.8]]); weather('snow', 0, 0, W, H, T); }, () => Music.play('dawn')),
  beat(4.4, (cs, t, T) => { const s = setNorth(T, { px: 0.7 }); silhouette(() => { let x = px(0.16); for (const w of ['honk', 'mecha', 'daisy', 'duck']) { actor(w, x, s.gy, T, { face: 'right', noShadow: true }); x += 15 * actorSc(); } }, '#0c1226', '#ffe2a8', 1, -1, 'party', 0.7); lit(s.amb, s.L, 0.5); weather('snow', 0, 0, W, H, T); }, () => { Music.play('dread'); wind(4, 0.1); }),
  endCard(6),
];
CUTSCENES.intro7 = [
  beat(4, (cs, t, T) => { const s = setNorth(T, { signal: 0.4 + clamp(t / 3, 0, 1) }); lit(s.amb, s.L, 0.5); weather('blizzard', 0, 0, W, H, T); for (let i = 0; i < 3; i++) { const q = mod(t * 0.5 + i / 3, 1); ctx.globalAlpha = (1 - q) * 0.6; pring(px(0.5), s.hz - 16, q * W * 0.6, '#ffe2a0', 1, q * W * 0.25); } ctx.globalAlpha = 1; }, cs => { Music.play('dread'); sfx.slam(); cs.shake = 3; [45, 52, 57].forEach(n => tone(NOTE(n), 4, 'sine', 0.09, 0, 0, AU.hall)); }),
  beat(4, (cs, t, T) => { const s = setPond('dusk', T, { lamps: 5, drift: 0.3 }), on = t > 1.2; for (let i = 0; i < 7; i++) { const x = px(0.1 + i * 0.13); drawSprX(enemySprite('bolt', on ? 0 : Math.floor(T * 5 + i) % 2, null), x, s.gy + (i % 3) * 5, { sc: 2, ay: 1, flip: on ? false : i % 2 === 0 }); } lit(on ? '#6a5a70' : s.amb, on ? [...s.L, [px(0.5), 0, W * 0.7, '#ffe2a0', 0.5]] : s.L); if (on) for (let i = 0; i < 7; i++) eyes(px(0.1 + i * 0.13), s.gy + (i % 3) * 5 - 10, '#ffd98a', 6, 1, 1); }, () => { setTimeout(() => { sfx.slam(); }, 1200); }),
  beat(4.6, (cs, t, T, k) => { const s = setNorth(T, { px: 0.82, signal: 1.2 }); trudge(Math.ceil(W / 22) + 3, W * 0.96 + k * 30, s.gy - 6, T, 20, 1, '#0c1530'); silhouette(() => { for (let i = 0; i < 12; i++) drawDuck(W * 0.92 + k * 40 - i * 38, s.gy + 12, { skin: 'classic', facing: 'right', frame: Math.floor(T * 4 + i) % 2, blink: true, sc: 2 }); }, '#0a1024', '#ffe2a8', 1, -1, 'walkers', 0.86); lit(s.amb, s.L, 0.5); fogBank(H * 0.5, H * 0.5, T * 2, '#b8c8e8', 0.25); weather('blizzard', 0, 0, W, H, T); }, () => { Music.play('elegy'); wind(5, 0.11); }),
  beat(3.6, (cs, t, T) => { const s = setNorth(T, { px: 0.82 }); actor('daisy', px(0.46), s.gy, T, { face: 'right' }); heroesAt(cs, px(0.28), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.4), s.gy - 14, 80, '#dfe8ff', 0.6]], 0.5); weather('snow', 0, 0, W, H, T); }, null, { cut: true }),
  beat(4.6, (cs, t, T) => { const s = setNorth(T, { px: 0.82 }); actor('honk', px(0.56), s.gy, T, { face: 'left' }); actor('daisy', px(0.4), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.56), s.gy - 14, 80, '#ffe0b8', 0.7]], 0.5); weather('snow', 0, 0, W, H, T); }, null, { cut: true }),
  beat(3.6, (cs, t, T) => { const s = setNorth(T, { px: 0.82 }); actor('mecha', px(0.7), s.gy + 3, T, { face: 'right' }); actor('honk', px(0.54), s.gy, T, { face: 'right' }); actor('daisy', px(0.4), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); lit(s.amb, [...s.L, [px(0.7), s.gy - 16, 70, '#cfe0ff', 0.7]], 0.5); weather('snow', 0, 0, W, H, T); }, () => sfx.clank(), { cut: true }),
  beat(4, (cs, t, T, k) => { const s = setNorth(T, { px: 0.5, signal: 1.3 }); silhouette(() => { const g = 17 * actorSc(), who = cs.np > 1 ? ['honk', 'duck2', 'duck', 'daisy', 'mecha'] : ['honk', 'duck', 'daisy', 'mecha']; who.forEach((w, i) => actor(w, W / 2 + (i - (who.length - 1) / 2) * g, s.gy + 2, T, { face: w === 'honk' || w === 'mecha' ? 'right' : 'up', noShadow: true, sc: actorSc() + 1 })); }, '#090e20', '#ffe9b8', 0, -1, 'party', 0.8); lit(s.amb, s.L, 0.4); weather('snow', 0, 0, W, H, T); glow(W / 2, s.hz - 10, W * 0.4, '#ffd98a', 0.25); }, () => Music.play('oath')),
  openCard(7),
];
const COREHALL = { cols: ['#0a0c18', '#141a30', '#202a4a'], amb: '#46527c' };
function drawKeeperKneel(T, a = 1, y = 0) { const s = Math.max(3, Math.round(Math.min(W / 66, H / 36))), x = W * 0.67, gy = stageY() + 8 + y; drawSprX(enemySprite('keeper', 0, null), x, gy, { sc: s, ay: 1, sy: 0.92, alpha: a }); glow(x, gy - 14.3 * s, 11 * s, '#ffc45a', 0.42 * a); glow(x, gy - 8 * s, 10 * s, '#ffc45a', 0.25 * a); return [x, gy - 14 * s, s]; }
CUTSCENES.ending7 = [
  beat(4, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, COREHALL)), [x, y] = drawKeeperKneel(T); heroesAt(cs, px(0.22), s.gy, T, { face: 'right' }); actor('daisy', px(0.34), s.gy + 3, T, { face: 'right' }); lit(s.amb, [[x, y, 150, '#ffe2a8', 0.75 + 0.15 * Math.sin(T * 5)]]); weather('snow', 0, 0, W, H, T, 0, 0, 0.6); }, cs => { Music.play(null); sfx.slam(); sfx.bigBoom(); cs.shake = 7; }),
  beat(5, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, COREHALL)), [x, y] = drawKeeperKneel(T); actor('honk', px(0.42), s.gy + 2, T, { face: 'right' }); heroesAt(cs, px(0.18), s.gy, T, { face: 'right' }); lit(s.amb, [[x, y, 110 + 20 * Math.sin(T * 2), '#ffe2a8', 0.7]]); weather('snow', 0, 0, W, H, T, 0, 0, 0.6); }, () => { Music.play('elegy'); [45, 52].forEach(n => tone(NOTE(n), 4, 'sine', 0.08, 0, 0, AU.hall)); }, { cut: true }),
  beat(5.4, (cs, t, T) => { const s = setHall(T, Object.assign({ dead: true }, COREHALL)), [x, y] = drawKeeperKneel(T); actor('honk', px(0.5), s.gy + 2, T, { face: 'right' }); lit(s.amb, [[x, y, 120, '#ffe2a8', 0.75], [px(0.5), s.gy - 16, 90, '#ffe2c0', 0.8]]); weather('snow', 0, 0, W, H, T, 0, 0, 0.6); }, null, { cut: true }),
  beat(6.4, (cs, t, T, k) => { const s = setHall(T, Object.assign({ dead: true }, COREHALL)), f = 1 - clamp((t - 3.2) / 2.6, 0, 1), [x, y] = drawKeeperKneel(T, 0.25 + 0.75 * f); actor('honk', px(0.5), s.gy + 2, T, { face: 'right', blink: true }); actor('daisy', px(0.36), s.gy + 3, T, { face: 'right' }); musicBox(px(0.43), s.gy + 6, T, 1); lit(s.amb, [[x, y, 130 * f + 20, '#ffe2a8', 0.8 * f], [px(0.36), s.gy - 16, 130, '#ffd080', 0.9]]); goldVoice(px(0.36), s.gy - 18, T, 1, 110); }, () => { Music.play(null); [81, 79, 76, 72, 74, 76, 72, 69, 72, 76, 74, 71, 69].forEach((n, i) => { tone(NOTE(n), 1.4, 'sine', 0.09, 0, atime(0.2 + i * 0.44), AU.hall); tone(NOTE(n - 12), 1.4, 'triangle', 0.04, 0, atime(0.2 + i * 0.44), AU.hall); }); }, { cut: true }),
  beat(3.4, (cs, t, T) => { cs.shake = Math.max(cs.shake, 2.5); const s = setHall(T, Object.assign({ dead: true }, COREHALL)); for (let i = 0; i < 12; i++) { const q = mod(t * (0.7 + hash1(i) * 0.6) + hash1(i + 3), 1); drawSprX(DECO_ART.scrap, hash1(i + 9) * W, q * q * H, { sc: 2 + (i % 2), rot: q * 4 }); } actor('daisy', px(0.3) - t * 12, s.gy + 3, T, { face: 'left', walk: true }); heroesAt(cs, px(0.18) - t * 12, s.gy, T, { face: 'left', walk: true }); actor('honk', px(0.56), s.gy + 2, T, { face: 'left' }); lit(s.amb, [[px(0.05), H * 0.4, W * 0.4, '#ffd9a0', 0.8], [px(0.56), s.gy - 14, 70, '#ffe2c0', 0.6]]); }, () => { Music.play('march'); sfx.bigBoom(); }),
  beat(6, (cs, t, T) => { cs.shake = Math.max(cs.shake, 1.2); const s = stageY(); fadeTo('#0a0c18', 1); const w = Math.min(W * 0.46, 170), dl = W / 2 - w / 2; ditherSky(['#e8a88a', '#ffd9a0', '#fff4d8'], H); ctx.fillStyle = '#0a0c18'; ctx.fillRect(0, 0, dl, H); ctx.fillRect(dl + w, 0, W, H); ctx.fillRect(0, 0, W, H * 0.1); ctx.fillStyle = '#080a14'; ctx.fillRect(0, s + 3, W, H); ctx.save(); ctx.beginPath(); ctx.rect(dl, 0, w, H); ctx.clip();
    silhouette(() => { for (let i = 0; i < 8; i++) { const x = dl + w - mod(t * 17 + i * 37, w * 1.6); drawDuck(x, s + 2 - Math.abs(Math.sin(T * 9 + i * 2)) * 2, { skin: 'classic', facing: 'left', frame: Math.floor(T * 7 + i) % 2, sc: 2 }); } }, '#5a4438', null, 0, 0, 'birds');
    silhouette(() => actor('honk', W / 2 + w * 0.29, s + 4, T, { face: 'left', noShadow: true, sc: actorSc() + 1 }), '#120f1c', null, 0, 0, 'door', 0.86); ctx.restore();
    ctx.fillStyle = '#05060d'; ctx.beginPath(); ctx.moveTo(dl + w + 1, H * 0.1); ctx.lineTo(dl + w - 5, H * 0.1); ctx.lineTo(dl + w - 9 - Math.sin(T * 7), s + 4); ctx.lineTo(dl + w + 1, s + 4); ctx.fill(); glow(W / 2, H * 0.5, w * 1.2, '#ffe2b0', 0.45); weather('snow', 0, 0, W, H, T, 0, 0, 0.6); vignette(0, 0, W, H, 0.5); }, () => Music.play('elegy')),
  beat(6, (cs, t, T, k) => { const s = setPond('dawn', T, { lamps: 0, huts: 0, drift: 0 }); ridge(s.hz + 3, H * 0.42, 51, '#7a86aa', 0, 80, 0.85); const fall = clamp((t - 3.4) / 1.4, 0, 1); if (t > 3.4) smoke(px(0.5), s.hz - 4, T * 2, '#d8d4e0', 12, 70, 30); ctx.fillStyle = '#c8d2e8'; for (let x = 0; x < W; x += 2) ctx.fillRect(x, Math.round(s.gy - 8 + Math.sin(x * 0.017) * 3), 2, H); silhouette(() => { for (let i = 0; i < Math.ceil(W / 20) + 4; i++) { const x = W * 1.05 - mod(i * 20 + t * 16, W * 1.2); if (i % 4 === 0) drawSprX(HONK_SPR, x, s.gy + (i % 3) * 5, { sc: 1.4, ay: 1, flip: true }); else drawDuck(x, s.gy + (i % 3) * 5, { skin: 'classic', facing: 'left', frame: Math.floor(T * 6 + i) % 2, sc: 2 }); } }, '#3a3a5a', '#fff0d0', 1, -1, 'out', 0.72); lit(s.amb, s.L, 0.3); if (t > 3.4 && !cs.fell) { cs.fell = true; sfx.bigBoom(); cs.shake = 6; } fadeTo('#ffffff', fall); }, cs => { cs.fell = false; Music.play('dawn'); }),
  beat(6, (cs, t, T, k) => { const s = setPond('spring', T, { lamps: 0, huts: 0, drift: k }); for (let i = 0; i < 22; i++) { const x = mod(hash1(i + 200) * W - k * 40, W), y = s.gy + 4 + hash1(i + 210) * 20; drawSpr([DECO_ART.flowerP, DECO_ART.flowerW, DECO_ART.flowerB][i % 3], x, y); } for (let i = 0; i < 4; i++) { const x = px(0.12 + i * 0.13); drawSprX(enemySprite('bolt', Math.floor(T * 4 + i) % 2, null), x, s.gy + 6 + (i % 2) * 5, { sc: 2, ay: 1 }); } actor('mecha', px(0.72), s.gy + 3, T, { face: 'left' }); for (let i = 0; i < 3; i++) drawDuck(px(0.6) + i * 9, s.gy + 6 - Math.abs(Math.sin(T * 5 + i)) * 2, { skin: 'classic', facing: 'right', sc: 1, t: T }); heroesAt(cs, px(0.4), s.gy, T, { face: 'right' }); lit(s.amb, s.L, 0.2); fadeTo('#ffffff', 1 - clamp(t / 1.2, 0, 1)); }, null, { cut: true }),
  beat(5, (cs, t, T) => { const s = setPond('dusk', T, { lamps: 5, huts: 4, drift: 1 }); panel(px(0.62) - 7, s.gy - 10, 14, 12, '#7a7684', OUT, '#a09cac', false); musicBox(px(0.62), s.gy - 9, T, 1); actor('daisy', px(0.48), s.gy + 3, T, { face: 'right' }); heroesAt(cs, px(0.32), s.gy, T, { face: 'right' }); actor('mecha', px(0.8), s.gy + 3, T, { face: 'left' }); lit(s.amb, [...s.L, [px(0.58), s.gy - 10, 80, '#ffd9a0', 0.6]], 0.45); }, () => Music.play('elegy')),
  beat(5.6, (cs, t, T) => { fadeTo('#08070e', 1); const y = H * 0.56; ctx.fillStyle = '#15121e'; ctx.fillRect(0, y, W, H); const on = t > 3.4, fl = on ? 1 : Math.random() < 0.3 ? 0.5 : 0.2; panel(W / 2 - 26, y - 32, 52, 32, '#3a3440', OUT, '#5a5464', false); ctx.fillStyle = '#1a2a20'; ctx.fillRect(W / 2 - 18, y - 26, 36, 12); ctx.fillStyle = '#51ff8a'; for (let x = 0; x < 34; x++) { const a = on ? Math.sin(x * 0.9 + T * 20) * 5 * Math.max(0, 1 - Math.abs(t - 3.9) * 1.2) : (Math.random() - 0.5) * 2; ctx.fillRect(Math.round(W / 2 - 17 + x), Math.round(y - 20 + a), 1, 1); } pline(W / 2 + 18, y - 32, W / 2 + 30, y - 56, '#5a5464'); pcirc(W / 2 - 12, y - 7, 2, '#8a8494'); pcirc(W / 2 - 2, y - 7, 2, '#8a8494'); lit('#4a4660', [[W / 2, y - 18, 80 + fl * 40, on ? '#a0ffc0' : '#8fd8b0', 0.5 + fl * 0.4]], 0.7); if (on && !cs.honked) { cs.honked = true; honkVoice(300, 0.5, 0.07); } }, cs => { cs.honked = false; Music.play(null); for (let i = 0; i < 6; i++) noise(0.6, 0.035, 3000, atime(i * 0.55), null, 'highpass'); }),
  beat(16, (cs, t, T) => {
    fadeTo('#05040a', 1); starfield(T, 80, H, 0.6); fogBank(H * 0.4, H * 0.6, T, '#6a5a9a', 0.14); weather('snow', 0, 0, W, H, T, 0, 0, 0.6);
    const st = Save.data.stats || {}, lines = [['QUACK ATTACK!', '#ffd23f', 2], ['THE LAST SIGNAL', '#f0e6d0', 1], null, ['A GAME BY DONNI', '#e9e4f2', 1], null, ['FOR EVERYONE WHO WAS EVER LEFT OUTSIDE.', '#c9c2dc', 1], null, ['{hero}', '#ffd23f', 1], [fmt('ROBOTS SCRAPPED: {0}', st.kills || 0), '#8f88a6', 1], [fmt('BOSSES BEATEN: {0}', st.bosses || 0), '#8f88a6', 1], null, ['THANK YOU FOR PLAYING.', '#fff3dc', 1]];
    let y = H * 0.9 - t * 13 + 20; if (t > 14) y = H * 0.9 - 14 * 13 + 20;
    for (const l of lines) { if (!l) { y += 12; continue; } if (y > -20 && y < H + 10) { ctx.globalAlpha = clamp((H * 0.95 - y) / 30, 0, 1) * clamp((y - 8) / 24, 0, 1); text(l[0] === '{hero}' ? keep(Save.data.name || 'QUACKER') : l[0], W / 2, y, l[1], l[2], 1); ctx.globalAlpha = 1; } y += 11 * l[2]; }
    if (cs.paid && t > 12) { const s = '+' + cs.paid; coinIcon(Math.floor(W / 2 - textW(s) / 2 - 6), H - 20, T); text(s, W / 2 + 5, H - 19, C.gold, 1, 1); }
  }, () => Music.play('dawn'), { card: true }),
];

// ================================================================ playing a scene
class CutsceneScene {
  constructor(id, done, np = 1) {
    this.id = id; this.done = done; this.np = np; this.beat = 0; this.t = 0; this.T = 0; this.chars = 0; this.shake = 0; this.ui = new UI();
    this.beats = CUTSCENES[id]; this.lines = SAGA.cut[id] || [];
    // every chapter's ending pays out once
    const pay = ENDING_PAY[id];
    if (pay && !Save.data[id + 'Seen']) { Save.data[id + 'Seen'] = true; Save.addCoins(pay); this.paid = pay; }
    if (this.beats[0].enter) this.beats[0].enter(this);
  }
  get line() { return this.lines[this.beat] || null; }
  get msg() { return this.line ? tr(this.line[1]) : ''; }
  update(dt) {
    this.t += dt; this.T += dt; this.shake = Math.max(0, this.shake - dt * 9);
    const b = this.beats[this.beat], msg = this.msg, prev = Math.floor(this.chars);
    if (this.t > 0.35) this.chars = Math.min(msg.length, this.chars + dt * 38);
    if (Math.floor(this.chars) > prev && msg[prev] !== ' ' && prev % 2 === 0) tone(voiceOf(this.line[0]), 0.035, 'triangle', 0.035);
    const acts = Input.menu();
    this.ui.update(dt, null);
    if (acts.start || acts.back) { this.finish(); return; }
    const tap = acts.ok || Input.ptrEv.some(e => e.type === 'down' && !this.ui.hitTest(e.x, e.y)) || Input.pads.some(p => p.e.a);
    if (tap && this.t > 0.25) { if (this.chars < msg.length) this.chars = msg.length; else this.next(); }
    else if (this.t > Math.max(b.dur, 0.35 + msg.length / 38 + 1.9)) this.next(); // time to read it
  }
  next() {
    if (this.beat + 1 >= this.beats.length) { this.finish(); return; }
    this.beat++; this.t = 0; this.chars = 0;
    const b = this.beats[this.beat]; if (b.enter) b.enter(this);
  }
  finish() { if (this.finished) return; this.finished = true; Trans.go(() => this.done()); }
  draw() {
    const b = this.beats[this.beat], bh = b.card ? 0 : lowBar(), top = b.card ? 0 : Math.round(H * 0.06);
    ctx.save();
    if (this.shake && Save.data.settings.shake) ctx.translate(Math.round(rand(-this.shake, this.shake)), Math.round(rand(-this.shake, this.shake) * 0.6));
    b.draw(this, this.t, this.T + 20, clamp(this.t / b.dur, 0, 1));
    ctx.globalAlpha = 1; ctx.restore();
    if (!b.cut) fadeTo('#05040a', 1 - clamp(this.t / 0.45, 0, 1));
    ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, top); ctx.fillRect(0, H - bh, W, bh);
    if (this.line) this.drawLine(H - bh);
    this.ui.begin();
    if (this.T > 1) { ctx.globalAlpha = 0.75; drawButton(this.ui, 'skip', W - 44, Math.max(3, top - 8), 40, 12, 'SKIP >', { on: () => this.finish(), col: '#17131f' }); ctx.globalAlpha = 1; }
  }
  // the words, centred in the lower bar, typed out letter by letter without the lines jumping
  drawLine(y) {
    const [who] = this.line, sp = SPEAKERS[who] || SPEAKERS.narr, n = Math.floor(this.chars), narr = who === 'narr', lines = wrapText(RAW + this.msg, Math.min(W - 26, 380)).map(l => l.slice(1));
    const h = lines.length * 9, y0 = Math.round(y + (lowBar() - h - (narr ? 0 : 10)) / 2) + (narr ? 1 : 0); let left = n, yy = y0;
    if (!narr) { spaced(sp.name, W / 2, yy, 1, sp.col, 1, 3); yy += 10; }
    for (const l of lines) { const x = Math.round(W / 2 - textW(RAW + l) / 2); if (left > 0) text(RAW + l.slice(0, left), x, yy, narr ? '#d8d0e4' : '#fff8ec', 1, 0); left -= l.length + 1; yy += 9; }
    if (n >= this.msg.length && (this.T * 2 | 0) % 2) text('>', W - 10, H - 10, '#6a6480', 1, 0, null);
  }
}
addPhrases([
  ['CHAPTER', 'KAPITEL', 'ГЛАВА'], ['A GAME BY DONNI', 'EIN SPIEL VON DONNI', 'ИГРА DONNI'], ['FOR EVERYONE WHO WAS EVER LEFT OUTSIDE.', 'FÜR ALLE, DIE JEMALS DRAUSSEN BLEIBEN MUSSTEN.', 'ДЛЯ ВСЕХ, КОГО КОГДА-ТО НЕ ПУСТИЛИ.'], ['THANK YOU FOR PLAYING.', 'DANKE FÜRS SPIELEN.', 'СПАСИБО ЗА ИГРУ.'],
  ['ROBOTS SCRAPPED: {0}', 'ROBOTER VERSCHROTTET: {0}', 'РОБОТОВ РАЗОБРАНО: {0}'], ['BOSSES BEATEN: {0}', 'BOSSE BESIEGT: {0}', 'БОССОВ ПОБЕЖДЕНО: {0}'],
]);
