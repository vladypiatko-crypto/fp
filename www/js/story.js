'use strict';
/* QUACK ATTACK! — story: the characters, and the dialog box before and after a level. */

// ================================================================ characters
const HONK_SPR = spr([
  '....KK.www..',
  '....wwwwww..',
  '....wwGGwoo.',
  '....wwwwwooo',
  '.....wwww...',
  '......ww....',
  '......ww....',
  '.....wwww...',
  '..cccccccc..',
  '.ccccrcccc..',
  'cccccrccccc.',
  'ccccccccccc.',
  '.cccccccccc.',
  '..cccccccc..',
  '...f....f...',
], { K: '#3d3a52', w: '#f4f4f4', G: '#ffd23f', o: '#ff9f1c', c: '#bfc7d9', r: '#e8343b', f: '#ff9f1c' });
function drawHonk(x, y, flip = false, sc = 1, t = 0) {
  const bob = Math.round(Math.abs(Math.sin(t * 6))) * sc;
  drawSprX(HONK_SPR, x, y - bob, { flip, sc, ay: 1 });
}
function drawDaisy(x, y, o = {}) {
  drawDuck(x, y, Object.assign({ skin: 'daisy', hat: 'bow', facing: 'down', t: 0, sc: 2 }, o));
}
function drawAirship(x, y, t, sc = 1) {
  x = Math.round(x); y = Math.round(y);
  const s = sc;
  // ropes + gondola
  pline(x - 10 * s, y + 8 * s, x - 8 * s, y + 14 * s, OUT); pline(x + 10 * s, y + 8 * s, x + 8 * s, y + 14 * s, OUT);
  panel(x - 13 * s, y + 13 * s, 26 * s, 9 * s, '#3d3a52', OUT, '#5a5872', false);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = (Math.floor(t * 3) + i) % 3 ? '#ffd23f' : '#fff3b0'; ctx.fillRect(x - 9 * s + i * 7 * s, y + 15 * s, 3 * s, 3 * s); }
  // tail fins
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(x - 30 * s, y); ctx.lineTo(x - 42 * s, y - 12 * s); ctx.lineTo(x - 38 * s, y); ctx.lineTo(x - 42 * s, y + 12 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b3f8f'; ctx.beginPath(); ctx.moveTo(x - 30 * s, y); ctx.lineTo(x - 40 * s, y - 10 * s); ctx.lineTo(x - 37 * s, y); ctx.lineTo(x - 40 * s, y + 10 * s); ctx.closePath(); ctx.fill();
  // propeller
  const pa = t * 30;
  pline(x - 44 * s, y - Math.cos(pa) * 7 * s, x - 44 * s, y + Math.cos(pa) * 7 * s, '#d5dbe6', s);
  // balloon
  pellipse(x, y, 35 * s, 14 * s, OUT); pellipse(x, y, 34 * s, 13 * s, '#7b4fd6'); pellipse(x - 4 * s, y - 4 * s, 26 * s, 6 * s, '#9d74f0');
  ctx.fillStyle = '#5b3f8f'; for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 10 * s, y - 12 * s + Math.abs(i) * 2 * s, s, 24 * s - Math.abs(i) * 4 * s);
  // goose emblem
  pcirc(x + 16 * s, y, 7 * s, OUT); pcirc(x + 16 * s, y, 6 * s, '#f4f4f4');
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 15 * s, y - 3 * s, 4 * s, 2 * s);
  ctx.fillStyle = '#ff9f1c'; ctx.fillRect(x + 20 * s, y - 1 * s, 5 * s, 3 * s);
  text('HONK', x - 8 * s, y - 2 * s, '#ffd23f', s, 1, null);
}
// portrait for dialog boxes (later chapters add their own speakers to PORTRAITS and VOICES)
const PORTRAITS = {}, VOICES = { honk: 180, daisy: 900, duck: 600 };
const voiceOf = who => VOICES[who] || 400;
function drawPortrait(who, x, y, t, talking) {
  ctx.fillStyle = '#1c1628'; ctx.fillRect(x, y, 30, 30);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, 28, 28); ctx.clip();
  const bob = talking ? Math.round(Math.abs(Math.sin(t * 14))) : 0;
  if (who === 'honk') drawSprX(HONK_SPR, x + 11, y + 46 - bob, { sc: 3, ay: 1 });
  else if (who === 'daisy') drawDuck(x + 15, y + 40 - bob, { skin: 'daisy', hat: 'bow', facing: 'down', sc: 3, blink: (t * 0.7 % 3) > 2.85, t });
  else if (who === 'duck') { const lo = Save.data.loadout[0]; drawDuck(x + 15, y + 40 - bob, { skin: lo.skin, hat: lo.hat, facing: 'down', sc: 3, blink: (t * 0.7 % 3) > 2.85, t }); }
  else if (PORTRAITS[who]) PORTRAITS[who](x, y, t, bob);
  ctx.restore();
}

// ================================================================ dialog box (typewriter)
class Dialog {
  constructor(lines, done) { this.lines = lines; this.i = 0; this.chars = 0; this.done = done; this.t = 0; this.blipN = 0; }
  get line() { return this.lines[this.i]; }
  update(dt, acts) {
    this.t += dt;
    this.T = (this.T || 0) + dt;
    if (!this.line) return;
    const msg = tr(this.line[1]), full = msg.length; // typed out in the chosen language
    const prev = Math.floor(this.chars);
    this.chars = Math.min(full, this.chars + dt * 40);
    if (Math.floor(this.chars) > prev && msg[prev] !== ' ' && this.blipN++ % 2 === 0) {
      const who = this.line[0];
      tone(voiceOf(who) * rand(0.94, 1.06), 0.045, 'triangle', who === 'narr' ? 0.02 : 0.045, voiceOf(who) * 0.85);
    }
    const tap = (acts && (acts.ok || acts.back)) || Input.ptrEv.some(e => e.type === 'down') || Input.dash(0, 1) || Input.pads.some(p => p.e.a);
    if (acts && acts.start) { this.finish(); return; }
    if (tap && this.t > 0.15) { if (this.chars < full) this.chars = full; else this.next(); }
  }
  next() { this.i++; this.chars = 0; this.t = 0; if (this.i >= this.lines.length) this.finish(); }
  finish() { if (this.finished) return; this.finished = true; this.done && this.done(); }
  draw() {
    if (!this.line) return;
    const who = this.line[0], msg = tr(this.line[1]), sp = SPEAKERS[who] || SPEAKERS.narr, hasP = who !== 'narr', K = Ease.outCubic(Math.min(1, (this.T || 0) / 0.5));
    // the world goes quiet behind the words
    ctx.globalAlpha = 0.45 * K; ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; letterbox(K, Math.round(H * 0.07));
    const bw = Math.min(W - 12, 330), bh = 44, bx = Math.floor((W - bw) / 2), yy = H - bh - 8 + Math.round((1 - K) * 24);
    ctx.globalAlpha = K * 0.94; ctx.fillStyle = '#0b0912'; ctx.fillRect(bx, yy, bw, bh); ctx.globalAlpha = K; ctx.fillStyle = '#2a2338'; ctx.fillRect(bx, yy + bh - 1, bw, 1);
    ctx.fillStyle = hasP ? sp.col : '#5a5072'; ctx.fillRect(bx, yy, Math.round(bw * Math.min(1, this.t / 0.35)), 1);
    if (hasP) drawPortrait(who, bx + 7, yy + 7, this.t, this.chars < msg.length);
    const tx = bx + (hasP ? 46 : 12), tw = bw - (hasP ? 56 : 24);
    if (sp.name) { const nm = tr(sp.name), nw = [...nm].reduce((q, ch) => q + textW(RAW + ch) + 2, -2); spaced(RAW + nm, tx + nw / 2, yy + 6, 1, sp.col, 1, 2); }
    const shown = msg.slice(0, Math.floor(this.chars)), lines = wrapText(RAW + shown, tw).slice(0, 4), top = sp.name ? 15 : 9;
    lines.forEach((ln, i) => text(ln, tx, yy + top + i * 8, hasP ? '#fff6e6' : '#c9c2dc', 1, 0));
    if (this.chars >= msg.length) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 5); text('>', bx + bw - 9, yy + bh - 10, sp.col || C.gold, 1, 0); }
    ctx.globalAlpha = 1;
  }
}

// ================================================================ cutscene backgrounds
function drawSky(top, bottom, t, sun = true) {
  const n = 6;
  for (let i = 0; i < n; i++) { ctx.fillStyle = mixCol(top, bottom, i / (n - 1)); ctx.fillRect(0, Math.floor(i * H * 0.6 / n), W, Math.ceil(H * 0.6 / n) + 1); }
  if (sun) { pcirc(W * 0.8, H * 0.16, 12, '#fff3b0'); pcirc(W * 0.8, H * 0.16, 9, '#ffd23f'); }
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 97 + t * (4 + i)) % (W + 80)) - 40, cy = H * (0.08 + i * 0.07);
    pellipse(cx, cy, 16, 5, '#ffffff'); pellipse(cx + 9, cy - 3, 9, 5, '#ffffff'); pellipse(cx - 8, cy - 1, 8, 4, '#f2f6ff');
  }
}
function mixCol(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp(pa >> 16, pb >> 16, k)), g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, k)), bl = Math.round(lerp(pa & 255, pb & 255, k));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}
let pondPat = null;
function heroes(np) { return Save.data.loadout.slice(0, Math.max(1, np)); }

// ================================================================ cutscenes
// the scenes are in cutscenes.js, their words in saga.js; ENDING_PAY is the one-time coin reward for a chapter's ending
const CUTSCENES = {}, ENDING_PAY = { ending: 500, ending2: 1000 };
function drawTowerFar(x, y) {
  ctx.fillStyle = '#5b3f8f'; ctx.fillRect(x - 6, y - 50, 12, 50); ctx.fillRect(x - 9, y - 56, 18, 8);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 2, y - 44, 3, 3); ctx.fillRect(x - 2, y - 30, 3, 3);
  pline(x, y - 56, x, y - 66, '#3d3a52'); ctx.fillStyle = '#e8343b'; ctx.fillRect(x + 1, y - 66, 6, 4);
}

// big text that can scale smoothly (rendered once, drawn scaled)
const zoomCache = new Map();
function drawZoomText(str, x, y, sc, col, rot = 0) {
  const key = LANG + str + col;
  let c = zoomCache.get(key);
  if (!c) { c = textCanvas(str, col, 1, true); zoomCache.set(key, c); }
  const w = c.width * sc, h = c.height * sc;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot);
  ctx.drawImage(c, Math.round(-w / 2), Math.round(-h / 2), Math.round(w), Math.round(h));
  ctx.restore();
}
