'use strict';
/* QUACK ATTACK! — real recorded sounds.
 * soundbank.js (made by scripts/build-sounds.py) holds small MP3s of real recordings: weapons, explosions, animals,
 * places, and an orchestra that plays the songs. It loads after the game has started. Until a recording is ready,
 * or if it can't be played, the sound made in code (engine.js) is heard instead. */
let SOUNDBANK = null;
const Bank = {
  buf: {}, alt: {}, notes: {}, left: null, live: 0,
  // unpacks a few recordings at a time, so the game never stutters
  load() {
    if (this.left || !SOUNDBANK || !AU.ctx) return;
    const first = ['quack', 'click', 'back', 'tick', '~fire'], names = Object.keys(SOUNDBANK), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    this.left = [...first.filter(n => SOUNDBANK[n]), ...names.filter(n => n.includes(':')), ...names.filter(n => !n.includes(':') && !first.includes(n))];
    let dec; try { dec = new OC(1, 1, 32000); } catch (e) { dec = AU.ctx; }
    const next = () => {
      const n = this.left.shift(); if (!n) return;
      const s = atob(SOUNDBANK[n]), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
      delete SOUNDBANK[n];
      const go = () => setTimeout(next, 4);
      try { const p = dec.decodeAudioData(u.buffer, b => { this.add(n, b); go(); }, go); if (p && p.catch) p.catch(() => {}); } catch (e) { go(); }
    };
    next(); next();
  },
  add(n, b) {
    const d = b.getChannelData(0); let i = 0; while (i < 3000 && Math.abs(d[i]) < 0.004) i++; // an MP3 starts with a moment of silence
    const e = { b, off: n[0] === '~' ? 0.05 : Math.max(0, i - 16) / b.sampleRate };
    if (n.includes(':')) { const [k, m] = n.split(':'); (this.notes[k] = this.notes[k] || []).push(Object.assign(e, { m: +m })); return; }
    this.buf[n] = e; const base = n.replace(/\d$/, ''); if (n !== 'laser2') (this.alt[base] = this.alt[base] || []).push(e); else this.alt.laser2 = [e];
  },
  // dur: cut short after that long. env: [seconds to rise, seconds to fall]
  start(e, vol, rate, when, dest, dur, env) {
    const a = AU.ctx; if (AU.muted) return true; if (this.live > 56) return true;
    const t = Math.max(when || 0, a.currentTime), s = a.createBufferSource(), g = a.createGain();
    s.buffer = e.b; s.playbackRate.value = rate; s.connect(g); g.connect(dest || AU.sfxBus);
    const up = env ? env[0] : 0, down = env ? env[1] : 0.05;
    if (up) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + up); } else g.gain.setValueAtTime(vol, t);
    if (dur) { const e0 = t + Math.max(up, dur); g.gain.setValueAtTime(vol, e0); g.gain.setTargetAtTime(0, e0, down / 3); s.start(t, e.off); s.stop(e0 + down * 1.6); } else s.start(t, e.off);
    this.live++; s.onended = () => { this.live--; g.disconnect(); };
    return true;
  },
};
// plays one of the recordings of a sound, a little different every time; false if it isn't there (yet)
function play(n, vol = 0.5, rate = 1, when = 0, dur = 0, dest = null) {
  const l = Bank.alt[n]; if (!l || !AU.ctx) return false;
  return Bank.start(l[Math.floor(Math.random() * l.length)], vol, rate * (0.96 + Math.random() * 0.08), when, dest, dur);
}
// plays a note on an instrument: the nearest recorded note, retuned
function playNote(k, m, when, dur, vol, dest = null, env = [0, 0.15]) {
  const l = Bank.notes[k]; if (!l) return false;
  let e = l[0]; for (const x of l) if (Math.abs(x.m - m) < Math.abs(e.m - m)) e = x;
  return Bank.start(e, vol, e.m ? Math.pow(2, (m - e.m) / 12) : m || 1, when, dest, dur, env);
}
const run = (k, notes, gap, vol, dur = 0.9, at = 0) => { if (!Bank.notes[k]) return false; notes.forEach((n, i) => playNote(k, n, atime(at + i * gap), dur, vol, null, [0, 0.3])); return true; };

// ================================================================ effects
// weapon: recording, volume, pitch, how long (0: all of it)
const REAL_SHOT = {
  shotgun: ['shotgun', 0.36, 1], laser: ['laser', 0.2, 1.1], bubble: ['bubble', 0.36, 1], rang: ['swish', 0.2, 0.9], minigun: ['minigun', 0.2, 1.1, 0.07], corn: ['pistol', 0.3, 0.8], frost: ['ice', 0.16, 1.35, 0.14],
  rocket: ['rocket', 0.34, 1], tesla: ['zap', 0.26, 1, 0.16], flame: ['flame', 0.16, 1, 0.22], eggnade: ['cannon', 0.3, 1.15, 0.25], sawblade: ['saw', 0.18, 1], sniper: ['sniper', 0.45, 0.95], vortex: ['warp', 0.34, 0.5], mine: ['latch', 0.3, 0.8],
  shuriken: ['swish', 0.22, 1.5], bees: ['bees', 0.3, 1], harpoon: ['throw', 0.3, 0.75], meteor: ['rocket', 0.26, 0.7], scythe: ['swish', 0.32, 0.7], candycorn: ['bubble', 0.26, 1.7], sword: ['sword', 0.28, 1.05], prism: ['laser2', 0.18, 1.5], banhammer: ['slam', 0.5, 1.1, 0.7],
  goldgun: ['coin', 0.2, 1.2, 0.12], scrapgun: ['pistol', 0.32, 0.7], lastlight: ['laser2', 0.24, 0.8], candycane: ['swish', 0.24, 1.2], snowball: ['step', 0.3, 1.3], carrot: ['throw', 0.24, 1.3], cupidbow: ['throw', 0.26, 1.1], watergun: ['splash', 0.14, 1.5, 0.12], firecracker: ['firework', 0.2, 1.4, 0.4], goldpot: ['coin', 0.24, 1],
  slingshot: ['throw', 0.24, 1.5], peashooter: ['bubble', 0.2, 1.9], baguette: ['swish', 0.3, 0.85], paintgun: ['squish', 0.3, 1.1], leafblower: ['flame', 0.13, 1.5, 0.2], crystal: ['ice', 0.2, 1.1, 0.3], stormstaff: ['lance', 0.26, 1.2, 0.6], quake: ['slam', 0.36, 1.25, 0.6], winterorb: ['ice', 0.24, 0.75, 0.4], plasma: ['warp', 0.26, 0.8],
};
Object.assign(REAL, {
  shoot(kind, p, pid) {
    const s = REAL_SHOT[kind] || ['pistol', 0.2, 1.35, 0.1]; if (!Bank.alt[s[0]]) return false;
    if (s[3] && !every('rs' + pid, kind === 'flame' || kind === 'watergun' || kind === 'leafblower' ? 0.09 : 0.06)) return true;
    return play(s[0], s[1] * 0.52, s[2] * p, 0, s[3] || 0);
  },
  thunder: vol => play('thunder', Math.min(0.9, vol * 1.1), 1),
  hit: () => !every('rhit', 0.04) || play('hit', 0.06, 1.2),
  clank: () => !every('rclank', 0.05) || play('clank', 0.13),
  squish: () => !every('rsq', 0.05) || play('squish', 0.18),
  gem: n => !Bank.notes.glock ? false : !every('rgem', 0.035) || playNote('glock', 84 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, Math.floor(n / 2))], 0, 0.1, 0.12, null, [0, 0.2]),
  coin: () => !every('rcoin', 0.05) || play('coin', 0.18, 1.1),
  level: () => run('harp', [72, 76, 79, 84, 88], 0.06, 0.2) && run('glock', [96], 0, 0.1, 0.8, 0.3),
  hurt: () => play('hurt', 0.3),
  boom: () => { if (!every('rboom', 0.06)) return true; play('crash', 0.13, 1.1); return play('boom', 0.42); },
  bigBoom: () => play('bigboom', 0.85),
  quack: (p = 1) => play('quack', 0.28, 0.35 + p * 0.65),
  honk: (p = 1) => play('honk', 0.32, 0.35 + p * 0.65),
  zap: () => play('zap', 0.17),
  pop: () => play('bubble', 0.2),
  pickup: () => run('harp', [76, 83], 0.07, 0.22, 0.5),
  warn: () => { if (!Bank.notes.horn || !Bank.notes.timp) return false; for (let i = 0; i < 3; i++) { playNote('horn', 50, atime(i * 0.42), 0.26, 0.3); playNote('timp', 1, atime(i * 0.42), 0.6, 0.28); } return true; },
  warp: () => !every('rwarp', 0.1) || play('warp', 0.1),
  revive: () => run('harp', [67, 72, 76, 79, 84], 0.07, 0.24),
  uiMove: () => play('tick', 0.07, 1.1),
  uiOk: () => play('click', 0.13),
  uiBack: () => play('back', 0.11, 0.9),
  over: () => run('cello', [55, 51, 48, 43], 0.42, 0.27, 0.5) && run('piano', [67, 63, 60, 55], 0.42, 0.2, 0.8),
  win: () => { if (!Bank.notes.horn || !Bank.notes.glock) return false; [[0, 60], [0.16, 60], [0.32, 60], [0.48, 67], [0.8, 64], [0.96, 72]].forEach(([t, n], i) => { playNote('horn', n, atime(t), i > 4 ? 1.3 : 0.18, 0.26); playNote('violin', n + 12, atime(t), i > 4 ? 1.3 : 0.18, 0.13, null, [0.02, 0.3]); }); playNote('timp', 1, atime(0.96), 0, 0.32); return run('glock', [84, 88, 91, 96], 0.07, 0.09, 0.9, 0.96); },
  chestShake: n => play('rattle', 0.2, 0.95 + n * 0.04),
  chestOpen: rar => { if (!Bank.notes.harp) return false; const l = [72, 76, 79, 84, 88, 91, 96].slice(0, { common: 2, rare: 3, epic: 4, legendary: 6, admin: 7 }[rar] || 2); if (l.length > 3) playNote('timp', 1, atime(0.18), 0, 0.28); run('glock', l, 0.08, 0.1, 1, 0.2); run('harp', l, 0.08, 0.24, 1, 0.2); return play('chest', 0.32, 1.1, 0, 0.5); },
  title: () => play('slam', 0.9),
  roar: (p = 1) => { play('metalroar', 0.3, 0.45 + p * 0.4); return play('roar', 0.6, 0.35 + p * 0.55); },
  slam: () => play('slam', 0.85),
  whoosh: (d = 0.5) => play('whoosh', 0.17, clamp(0.9 / Math.max(0.3, d), 0.6, 1.5)),
  heart: () => play('heart', 0.6),
  bell: (n = 74) => playNote('bell', n, 0, 0, 0.3),
  lance: () => play('lance', 0.42),
  charge: () => play('charge', 0.16),
  bossIntro: () => { playNote('timp', 0.9, 0, 0, 0.45); return play('hornblast', 0.42); },
  // wind that rises and falls (the opening)
  wind: (d, v) => { const e = Bank.buf['~wind']; return e ? Bank.start(e, v * 5, 0.9 + Math.random() * 0.2, 0, null, Math.min(d * 0.6, 6), [Math.min(d * 0.4, 1.5), d * 0.5]) : false; },
});

// ================================================================ the orchestra
// who plays the tune: 'spic' (short violins), 'violin', 'flute', 'glock', 'piano'
const LEAD_OF = { square: 'spic', sawtooth: 'violin', triangle: 'flute' };
Object.assign(SONGS.candy, { inst: 'glock' }); // the music box
if (SONGS.jingle) Object.assign(SONGS.jingle, { inst: 'glock', bells: true });
const ORCH = ['violin', 'spic', 'pad', 'cello', 'cspic', 'flute', 'harp', 'horn', 'timp', 'bdrum', 'snare', 'taps', 'sleigh', 'glock', 'piano'];
REAL.music = (song, s, t, sd, len) => {
  if (!Bank.full) { if (!ORCH.every(k => Bank.notes[k]) || !Bank.left || Bank.left.some(n => n.includes(':'))) return false; Bank.full = true; }
  if (!AU.orch || AU.orch.context !== AU.ctx) { AU.orch = AU.ctx.createGain(); AU.orch.gain.value = 0.66; AU.orch.connect(AU.musicBus); }
  const bus = AU.orch, half = len >> 1, gap = (l, i, n, most) => { let g = 1; while (g < most && !l[(i + g) % n]) g++; return g; };
  const b = s % 2 === 0 ? song.bass[s >> 1] : 0;
  if (b) { const g = gap(song.bass, s >> 1, half, 8); if (g > 2) playNote('cello', b, t, sd * 2 * g * 0.9, 0.3, bus, [0.05, 0.35]); else playNote('cspic', b, t, sd * 2, 0.36, bus); }
  const l = song.mel[s];
  if (l) {
    const g = gap(song.mel, s, len, 16), want = Math.max(song.hold || 0, 3.4), d = sd * Math.min(g, want); let k = song.inst || LEAD_OF[song.lead];
    if (k === 'spic' && g > 3) k = 'violin';
    if (k === 'glock') { playNote('glock', l < 80 ? l + 12 : l, t, 0.7, 0.16, bus, [0, 0.3]); playNote('harp', l, t, 0.8, 0.3, bus, [0, 0.3]); }
    else if (k === 'spic') { playNote('spic', l, t, 0.5, 0.26, bus); playNote('harp', l, t, 0.4, 0.14, bus); }
    else playNote(k, l, t, d, k === 'flute' ? 0.26 : 0.2, bus, [0.03, 0.22]);
    if (song.oct || k === 'violin') playNote('horn', l - 12, t, d, song.oct ? 0.24 : 0.12, bus, [0.02, 0.2]);
  }
  const ch = Music.chord(song, s, len), pl = len / (song.pad ? song.pad.length : 4), soft = clamp((song.padVol || 0.011) / 0.02, 0.5, 1.2);
  if (ch) for (const n of ch) playNote('pad', n, t, Math.min(4, sd * pl), 0.13 * soft, bus, [Math.min(0.45, sd * pl * 0.3), 0.9]);
  if (song.arp && s % 2 === 0) { const c = song.pad[Math.floor(s / pl)]; playNote('harp', c[(s >> 1) % c.length] + 12 * song.arp, t, 0.7, 0.17, bus, [0, 0.4]); }
  const d = song.drums;
  if (d === 'war') {
    if (s % 16 === 0) { playNote('bdrum', 1, t, 0, 0.55, bus); playNote('timp', 1, t, 0, 0.4, bus); }
    if (s % 16 === 6 || s % 32 === 28) playNote('timp', 1, t, 0, 0.3, bus);
    if (s % 16 === 8) { playNote('timp', 1.18, t, 0, 0.36, bus); playNote('snare', 1, t, 0, 0.18, bus); }
    if (s % 4 === 2) playNote('taps', 1, t, 0, 0.09, bus);
  } else if (d === 'pulse') { if (s % 16 === 0) playNote('timp', 0.8, t, 0, 0.34, bus); if (s % 16 === 3) playNote('timp', 0.8, t, 0, 0.2, bus); }
  else if (d) {
    if (s % 8 === 0) playNote('bdrum', 1.15, t, 0, d === 'full' ? 0.42 : 0.28, bus);
    if (d === 'full' && s % 8 === 4) playNote('snare', 1, t, 0, 0.17, bus);
    if (s % 2 === 1) playNote('taps', 1.1, t, 0, d === 'full' ? 0.09 : 0.05, bus);
  }
  if (song.bells && s % 4 === 0) playNote('sleigh', 1, t, 0, s % 8 ? 0.12 : 0.2, bus);
  return true;
};

// ================================================================ places: a quiet recording of where you are, going round and round
const PLACE = { beach: 'sea', pirate: 'sea', reef: 'under', wreck: 'under', kelp: 'under', abyss: 'under', atlantis: 'under', crystal: 'cave', archive: 'cave', swamp: 'night', woods: 'night', knight: 'fire', pond: 'fire', haunted: 'night', shroom: 'cave',
  jungle: 'jungle', volcano: 'lava', heart: 'lava', factory: 'machine', ship: 'machine', fortress: 'machine', cyber: 'machine', neon: 'city', west: 'wind', desert: 'wind', castle: 'fire', junkyard: 'wind', signal: 'wind', xmas: 'wind' };
const BED_VOL = { fire: 0.3, wind: 0.2, rain: 0.26, sea: 0.26, cave: 0.4, under: 0.34, lava: 0.22, jungle: 0.24, machine: 0.12, night: 0.3, city: 0.22 };
let bedOn = null, bedT = 0;
function bedWanted() {
  const s = Scenes.cur; if (s instanceof TitleScene) return 'fire';
  if (!(s instanceof GameScene) || !R) return null;
  const sky = R.level && R.level.event ? [] : lightOf(R.world).sky || [];
  return sky.includes('blizzard') || sky.includes('snow') ? 'wind' : PLACE[R.world] || (sky.includes('rain') ? 'rain' : null);
}
REAL.bed = () => {
  Bank.load(); const t = AU.ctx.currentTime; if (t < bedT) return; bedT = t + 0.4;
  const want = AU.muted ? null : bedWanted(); if ((bedOn && bedOn.n) === want) return;
  const e = want && Bank.buf['~' + want];
  if (bedOn) { const o = bedOn; o.g.gain.setTargetAtTime(0, t, 0.4); o.s.stop(t + 2.5); o.s.onended = () => o.g.disconnect(); bedOn = null; }
  if (!e) return;
  const s = AU.ctx.createBufferSource(), g = AU.ctx.createGain(); s.buffer = e.b; s.loop = true; s.loopStart = 0.06; s.loopEnd = 0.06 + BED_LEN[want];
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(BED_VOL[want], t + 2); s.connect(g); g.connect(AU.sfxBus); s.start(t, 0.06); bedOn = { n: want, s, g };
};
const BED_LEN = { fire: 8, wind: 9, rain: 7, sea: 9, cave: 9, under: 8, lava: 5.8, jungle: 9, machine: 6, night: 9, city: 9 }; // seconds, as in sounds/effects.json
