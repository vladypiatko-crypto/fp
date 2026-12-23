'use strict';
/* QUACK ATTACK! — the arsenal (Update 4.2): ten weapons and fourteen cards.
 * Weapons come as a second reward from story levels (ARSENAL); levels beaten before the update pay out right away.
 * Cards: some only turn up early in a run (till), the MASTER cards only late (min). */

const ARSENAL = { 1: 'slingshot', 3: 'baguette', 5: 'peashooter', 7: 'paintgun', 9: 'leafblower', 15: 'crystal', 20: 'stormstaff', 25: 'quake', 30: 'winterorb', 35: 'plasma' };
const extraOf = lv => (lv && !lv.event && ARSENAL[lv.n] ? { cat: 'weapon', id: ARSENAL[lv.n] } : null);
// levels beaten before: hand over their new weapons (the title screen calls this)
function arsenalGifts() {
  let n = 0;
  for (const k in ARSENAL) if (Save.data.story.cleared[k] && Save.unlock('weapon', ARSENAL[k])) n++;
  if (n) showToast(n === 1 ? 'A NEW WEAPON IS IN YOUR LOCKER' : fmt('{0} NEW WEAPONS ARE IN YOUR LOCKER', n));
}

// ================================================================ weapons
Object.assign(GUN_ART, {
  slingshot: spr(['b..b...', 'brrb.g.', '.bb....', '.bb....'], { b: '#8a5a2b', r: '#e8343b', g: '#c3c2d4' }),
  peashooter: spr(['.ggg....', 'gGggggGG', 'gggg..gg', '.kk.....'], { g: '#4caf3a', G: '#a8ea7a', k: '#2f6b1a' }),
  baguette: spr(['.......bB', '....bBbbb', '.bBbbbb..', 'bbbb.....'], { b: '#d9964a', B: '#ffe2a8' }),
  paintgun: spr(['..pp....', '.pPPp...', 'wwwwwwwm', 'mkk.....', '.kk.....'], { p: '#ff6fae', P: '#ffc4de', w: '#fff8e7', m: '#8b8aa0', k: '#3d3a52' }),
  leafblower: spr(['.ooo....', 'ooOooooM', 'oooooooM', '.kk.....'], { o: '#e8782a', O: '#ffc08a', M: '#3d3a52', k: '#3d3a52' }),
  crystal: spr(['....cC..', 'mm.cCWc.', 'mMmmcCc.', 'kk..cc..'], { c: '#b36bff', C: '#dcb8ff', W: '#ffffff', m: '#5a5872', M: '#8b8aa0', k: '#3d3a52' }),
  stormstaff: spr(['......yy.', '.....yYy.', 'bbbbbbyy.', '......y..'], { b: '#5a4a8a', y: '#8fb8ff', Y: '#ffffff' }),
  quake: spr(['.....mMm', '.....mMm', 'bbbbbmMm', '.....mMm', '.....mkm'], { m: '#6a6880', M: '#c3c2d4', b: '#8a5a2b', k: '#3d3a52' }),
  winterorb: spr(['....iii.', 'mm.iIWi.', 'mMmmIIi.', 'kk.iIii.', '....ii..'], { i: '#6fc4ff', I: '#c9ecff', W: '#ffffff', m: '#4a5a8a', M: '#8fa8d8', k: '#2c3658' }),
  plasma: spr(['..mm....', 'mMMMmppP', 'mMpMmpPW', 'mMMMmppP', '.kkm....'], { m: '#3d3a52', M: '#6a6880', p: '#ff4dd8', P: '#ffa8ee', W: '#ffffff', k: '#22283c' }),
});
Object.assign(PROJ_ART, {
  pebble: spr(['.gg', 'gGg', 'gg.'], { g: '#8b8aa0', G: '#ffffff' }), pea: spr(['.g.', 'gGg', '.g.'], { g: '#4caf3a', G: '#d6ffb8' }),
  leafA: spr(['.gg', 'gGg', 'g..'], { g: '#5fbf3a', G: '#c3ff9a' }), leafB: spr(['oo.', 'oOo', '..o'], { o: '#e8782a', O: '#ffd23f' }),
  crystal: spr(['..c..', '.cCc.', 'cCWCc', '.cCc.', '..c..'], { c: '#b36bff', C: '#dcb8ff', W: '#ffffff' }), shard: spr(['c..', 'CWC', '..c'], { c: '#b36bff', C: '#dcb8ff', W: '#ffffff' }),
  iceorb: spr(['.iii.', 'iIWIi', 'iWWIi', 'iIIIi', '.iii.'], { i: '#6fc4ff', I: '#c9ecff', W: '#ffffff' }),
  duckling: spr(['..yy..', '.yykyo', '.yyyy.', 'yyyyy.', '.yyy..'], { y: '#ffd23f', k: '#22182e', o: '#ff8c1a' }), duckling2: spr(['..yy..', '.yykyo', 'yyyyy.', '.yyyy.', '.o.o..'], { y: '#ffd23f', k: '#22182e', o: '#ff8c1a' }),
});
Object.assign(WEAPONS, {
  // early: simple and quick
  slingshot: { cd: 0.5, dmg: 13, n: 1, spread: 0.2, speed: 230, life: 0.8, r: 1, kb: 60, range: 145, col: '#c3c2d4', bounces: 2 },
  peashooter: { cd: 0.34, dmg: 8, n: 2, spread: 0.1, speed: 240, life: 0.65, r: 1, kb: 25, range: 140, col: '#7ee04a' },
  baguette: { cd: 0.55, dmg: 18, n: 1, range: 50, reach: 38, arc: 1.5, kb: 280, col: '#ffd98a', melee: true },
  paintgun: { cd: 0.55, dmg: 14, n: 1, spread: 0.24, speed: 200, life: 0.7, r: 2, kb: 20, range: 135, col: '#ff6fae' },
  leafblower: { cd: 0.09, dmg: 3.4, n: 1, spread: 0.3, speed: 210, life: 0.42, r: 3, kb: 75, range: 88, col: '#7ee04a', jitter: 0.32 },
  // late: they change how you fight
  crystal: { cd: 0.62, dmg: 29, n: 1, spread: 0.2, speed: 220, life: 0.8, r: 2, kb: 50, range: 160, col: '#b36bff', split: 5 },
  stormstaff: { cd: 0.95, dmg: 30, n: 3, range: 170, aoe: 15, kb: 30, col: '#8fb8ff' },
  quake: { cd: 0.95, dmg: 31, n: 1, range: 52, aoe: 46, kb: 260, col: '#ffb060', melee: true },
  winterorb: { cd: 0.95, dmg: 32, n: 1, spread: 0.35, speed: 150, life: 1.1, r: 3, kb: 0, range: 160, aoe: 32, col: '#9fdcff', slow: 2.4 },
  plasma: { cd: 1.6, dmg: 14, n: 1, spread: 0.6, speed: 62, life: 2.6, r: 5, kb: 10, range: 165, col: '#ff4dd8', arc: 56 },
});
Object.assign(SHOT_KIND, { slingshot: 'pebble', peashooter: 'pea', paintgun: 'paint', leafblower: 'leaf', crystal: 'crystal', winterorb: 'iceorb', plasma: 'plasma' });
const PAINTS = ['#ff6fae', '#5ec8ff', '#ffd23f', '#7ee04a', '#b36bff'];
const paintOf = b => PAINTS[Math.abs(Math.round(b.vx + b.vy)) % PAINTS.length]; // every blob keeps its own colour, on every device
// more things a shot kind can do (see SHOT_EXTRA in game.js):
//   bounce: jumps on to the next robot; draw(b): its own look; tick(b, dt): something while it flies; end(b, hitE): how it ends
Object.assign(SHOT_EXTRA, {
  pebble: { art: 'pebble', spin: 1, bounce: true }, pea: { art: 'pea', spin: 0.3 },
  leaf: { pierce: 99, draw: b => drawSprX(Math.round(b.vx) % 2 ? PROJ_ART.leafA : PROJ_ART.leafB, b.x, b.y, { rot: b.rot * 0.6 }) },
  paint: {
    draw(b) { const c = paintOf(b); pcirc(b.x, b.y, 3, OUT); pcirc(b.x, b.y, 2, c); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 1, 1); },
    end(b) { // a puddle of paint robots shouldn't stand in
      const c = PAINTS.indexOf(paintOf(b));
      burst(b.x, b.y, [PAINTS[c], '#ffffff'], 7, 70, 0.3);
      if (R.puddles.length < 40) R.puddles.push({ x: b.x, y: b.y + 2, r: 13, t: 0, dur: 2, tick: 0.1, dmg: b.dmg * 0.22, owner: b.owner, paint: c + 1 });
    },
  },
  crystal: {
    art: 'crystal', spin: 0.5,
    end(b, hitE) { // breaks into shards that look for robots themselves
      burst(b.x, b.y, ['#dcb8ff', '#b36bff', '#ffffff'], 8, 80, 0.3); sfx.pop();
      const n = WEAPONS.crystal.split, a0 = Math.atan2(b.vy, b.vx) + Math.PI / n;
      for (let i = 0; i < n; i++) {
        const a = a0 + i / n * TAU, s = { kind: 'shard', x: b.x, y: b.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 0.75, max: 0.75, dmg: b.dmg * 0.5, pierce: 0, hit: new Set(), owner: b.owner, r: 1, col: '#dcb8ff', kb: 30, rot: 0, tgt: null };
        if (hitE) s.hit.add(hitE.id);
        R.shots.push(s);
      }
    },
  },
  shard: { art: 'shard', home: true, fresh: true, spin: 0.8 },
  iceorb: {
    art: 'iceorb', spin: 0.15, boom: true,
    end(b) {
      const w = WEAPONS.winterorb;
      explode(b.x, b.y, b.aoe, b.dmg, b.owner);
      R.fx.push({ k: 'ring', x: b.x, y: b.y, r: b.aoe + 6, t: 0, dur: 0.4, col: '#9fdcff' }); burst(b.x, b.y, ['#9fdcff', '#ffffff', '#c9ecff'], 16, 110, 0.5);
      forNear(b.x, b.y, b.aoe + 10, e => { if (d2(b.x, b.y, e.x, e.y) < (b.aoe + 4 + e.r) ** 2) e.slowT = Math.max(e.slowT || 0, w.slow * (e.duck ? 0.4 : 1)); });
    },
  },
  plasma: {
    pierce: 999,
    draw(b) {
      const q = Math.sin(b.rot * 0.7) * 1.2, a = ctx.globalAlpha;
      ctx.globalAlpha = a * 0.3; pcirc(b.x, b.y, 10 + q, '#ff4dd8'); ctx.globalAlpha = a;
      pcirc(b.x, b.y, 6 + q * 0.5, '#ff4dd8'); pcirc(b.x, b.y, 4, '#ffa8ee'); pcirc(b.x, b.y, 2, '#ffffff');
      for (let i = 0; i < 3; i++) { const g = b.rot * 0.5 + i / 3 * TAU; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(b.x + Math.cos(g) * 9), Math.round(b.y + Math.sin(g) * 6), 1, 1); }
    },
    tick(b, dt) { // lightning to the closest robots while it drifts by
      b.zt = (b.zt || 0) - dt; if (b.zt > 0) return;
      const hit = new Set(); let e = null;
      while (hit.size < 4 && (e = nearestEnemy(b.x, b.y, WEAPONS.plasma.arc, hit, b.owner))) {
        hit.add(e); hurtEnemy(e, b.dmg, 0, 0, 0, b.owner);
        R.fx.push({ k: 'zap', pts: [[b.x, b.y], [e.x, e.y - 2]], t: 0, dur: 0.12, col: '#ff8ae6' });
      }
      b.zt = hit.size ? 0.24 : 0.08; if (hit.size) sfx.zap();
    },
  },
  duckling: {
    home: true, fresh: true, sp: 125, peck: true,
    draw(b) { const hop = Math.abs(Math.sin(b.rot * 0.7)) * 2; pellipse(b.x, b.y + 3, 3, 1, 'rgba(0,0,0,0.3)'); drawSprX((b.rot * 0.7 | 0) % 2 ? PROJ_ART.duckling2 : PROJ_ART.duckling, b.x, b.y - hop, { flip: b.vx < 0 }); },
  },
});
// weapons that don't fire a shot at all: FIRE_EXTRA[weapon](p, tgt, wd, dmg, n)
Object.assign(FIRE_EXTRA, {
  stormstaff(p, tgt, wd, dmg, n) { // lightning from the sky: the target first, then others in reach
    const near = tgt.spot ? [] : R.enemies.filter(e => e !== tgt && !e.dead && !(e.spawnT > 0) && e.bs !== 'burrow' && d2(e.x, e.y, p.x, p.y) < 170 * 170);
    for (let i = 0; i < n; i++) {
      const o = i ? (near.length ? near.splice(Math.floor(Math.random() * near.length), 1)[0] : tgt.spot ? { x: tgt.x + rand(-30, 30), y: tgt.y + rand(-24, 24) } : null) : tgt;
      if (!o) break;
      const x = o.x, y = o.y;
      R.fx.push({ k: 'zap', pts: [[x + rand(-14, 14), y - 130], [x + rand(-8, 8), y - 80], [x + rand(-6, 6), y - 38], [x, y]], t: 0, dur: 0.2, col: wd.col });
      R.fx.push({ k: 'ring', x, y, r: wd.aoe, t: 0, dur: 0.22, col: wd.col }); burst(x, y, ['#8fb8ff', '#ffffff'], 6, 80, 0.3);
      forNear(x, y, wd.aoe + 10, e => { if (d2(x, y, e.x, e.y) < (wd.aoe + e.r) ** 2) { const a = Math.atan2(e.y - y, e.x - x); hurtEnemy(e, dmg, Math.cos(a), Math.sin(a), wd.kb, p); } });
    }
  },
  quake(p, tgt, wd, dmg, n) { // slam the ground: everything around you flies back
    const r = wd.aoe + (n - 1) * 7;
    R.fx.push({ k: 'ring', x: p.x, y: p.y, r, t: 0, dur: 0.32, col: wd.col }); R.fx.push({ k: 'ring', x: p.x, y: p.y, r: r * 0.6, t: 0, dur: 0.24, col: '#fff8e7' });
    burst(p.x, p.y + 2, ['#c98a4a', '#e0a86a', '#fff8e7'], 16, 120, 0.45); shakeFor(p, 3); p.squash = 0.2;
    forNear(p.x, p.y, r + 10, e => { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < r + e.r) hurtEnemy(e, dmg, (e.x - p.x) / (d || 1), (e.y - p.y) / (d || 1), wd.kb, p); });
  },
});
Object.assign(SHOOT_SFX, { // only until the recordings are ready (real.js)
  slingshot: p => { tone(420 * p, 0.08, 'triangle', 0.08, 180); }, peashooter: p => { tone(620 * p, 0.05, 'square', 0.035, 380); }, baguette: () => { noise(0.12, 0.08, 900); },
  paintgun: p => { tone(300 * p, 0.1, 'sine', 0.1, 120); }, leafblower: () => { noise(0.08, 0.04, 1200, 0, null, 'bandpass'); }, crystal: p => { tone(1320 * p, 0.16, 'triangle', 0.05, 1760); },
  stormstaff: () => { noise(0.35, 0.12, 700); tone(70, 0.4, 'sine', 0.16, 35); }, quake: () => { tone(80, 0.5, 'sine', 0.28, 26); noise(0.3, 0.14, 320); },
  winterorb: p => { tone(880 * p, 0.25, 'sine', 0.05, 440); noise(0.15, 0.04, 5200, 0, null, 'highpass'); }, plasma: p => { tone(140 * p, 0.5, 'sawtooth', 0.05, 420); },
});
COSMETICS.weapon.push(
  { id: 'slingshot', name: 'SLINGSHOT', rarity: 'common', story: 1, desc: 'PEBBLES BOUNCE ON TO TWO MORE ROBOTS' },
  { id: 'baguette', name: 'STALE BAGUETTE', rarity: 'common', story: 3, desc: 'HARD AS STONE. SENDS ROBOTS FLYING' },
  { id: 'peashooter', name: 'PEA SHOOTER', rarity: 'rare', story: 5, desc: 'TWO PEAS AT ONCE, VERY FAST' },
  { id: 'paintgun', name: 'PAINT BLASTER', rarity: 'rare', story: 7, desc: 'LEAVES PUDDLES OF PAINT THAT HURT' },
  { id: 'leafblower', name: 'LEAF BLOWER', rarity: 'rare', story: 9, desc: 'A STORM OF LEAVES PUSHES ROBOTS AWAY' },
  { id: 'crystal', name: 'CRYSTAL CANNON', rarity: 'epic', story: 15, desc: 'CRYSTALS BREAK INTO SHARDS THAT HUNT' },
  { id: 'stormstaff', name: 'STORM STAFF', rarity: 'epic', story: 20, desc: 'CALLS LIGHTNING DOWN ON THREE ROBOTS' },
  { id: 'quake', name: 'QUAKE HAMMER', rarity: 'epic', story: 25, desc: 'SHAKES THE GROUND ALL AROUND YOU' },
  { id: 'winterorb', name: 'WINTER ORB', rarity: 'legendary', story: 30, desc: 'EXPLODES AND FREEZES EVERYTHING NEARBY' },
  { id: 'plasma', name: 'PLASMA SUN', rarity: 'legendary', story: 35, desc: 'A SLOW SUN THAT THROWS LIGHTNING' });
Object.assign(PVP_TUNE, { slingshot: 0.9, paintgun: 0.75, crystal: 0.7, stormstaff: 0.8, quake: 1.1, winterorb: 0.8, plasma: 0.3, leafblower: 0.8 });

// ================================================================ cards
Object.assign(ICON, {
  duckling: PROJ_ART.duckling, comet: spr(['....o', '..oy.', '.yYy.', 'oyyo.', '.o...'], { o: '#ff8c1a', y: '#ffd23f', Y: '#ffffff' }), eggmine: spr(['..r..', '.www.', 'wwWww', 'wwwww', '.www.'], { w: '#fff3dc', W: '#ffffff', r: '#ff3b3b' }),
  headstart: spr(['g....', 'ggg..', 'ggggg', 'ggg..', 'g....'], { g: '#51cf66' }), thorns: spr(['w.w.w', '.www.', 'wwKww', '.www.', 'w.w.w'], { w: '#c3c2d4', K: '#e8343b' }), picnic: spr(['.bbb.', 'b...b', 'rwrwr', 'wrwrw', 'rwrwr'], { b: '#8a5a2b', r: '#e8343b', w: '#fff8e7' }),
  spirit: spr(['..r..', '.rr..', '.rory', 'royor', '.ryr.'], { r: '#e8343b', o: '#ff8c1a', y: '#ffd23f' }), coldtips: spr(['..c..', 'c.C.c', '.CWC.', 'c.C.c', '..c..'], { c: '#7ecbff', C: '#c9ecff', W: '#ffffff' }),
  finisher: spr(['.www.', 'wkwkw', 'wwwww', '.www.', '.w.w.'], { w: '#fff8e7', k: '#e8343b' }), titan: spr(['r...r', '.rRr.', 'rRWRr', '.rRr.', 'r...r'], { r: '#e8343b', R: '#ff8080', W: '#ffffff' }),
  chain: spr(['o.y.o', '.yYy.', 'yYWYy', '.yYy.', 'o.y.o'], { o: '#ff8c1a', y: '#ffd23f', Y: '#fff3b0', W: '#ffffff' }), doubletap: spr(['yy.yy', 'yy.yy', 'oo.oo', 'oo.oo', 'oo.oo'], { y: '#ffd23f', o: '#b07a30' }),
  master: spr(['y.y.y', 'yyyyy', 'yYyYy', 'yyyyy', 'ooooo'], { y: '#ffd23f', Y: '#ffffff', o: '#c8782a' }), limit: spr(['..p..', '.ppp.', 'ppPpp', '..p..', '..p..'], { p: '#c06bff', P: '#ffffff' }),
});
UPGRADES.push(
  // three new power-ups
  { k: 'duckling', name: 'DUCKLING SQUAD', max: 5, d: l => (l ? 'MORE DUCKLINGS, HARDER PECKS' : 'DUCKLINGS RUN OUT AND PECK ROBOTS') },
  { k: 'comet', name: 'FALLING STARS', max: 5, d: l => (l ? 'MORE STARS, BIGGER BOOMS' : 'STARS FALL ON ROBOTS NEAR YOU') },
  { k: 'eggmine', name: 'EGG MINES', max: 5, d: l => (l ? 'MORE MINES, BIGGER BOOMS' : 'LEAVES EXPLODING EGGS BEHIND YOU') },
  // early in a run
  { k: 'headstart', name: 'EARLY BIRD', max: 1, till: 4, d: () => '+60% XP UNTIL LEVEL 12' },
  { k: 'thorns', name: 'PRICKLY FEATHERS', max: 3, d: () => 'WHEN YOU ARE HIT, ROBOTS NEARBY ARE HURT' },
  { k: 'picnic', name: 'PICNIC BASKET', max: 3, d: () => 'ROBOTS DROP HEARTS MORE OFTEN' },
  { k: 'spirit', name: 'FIGHTING SPIRIT', max: 3, d: () => '+20% DAMAGE BELOW HALF HP' },
  { k: 'coldtips', name: 'COLD TIPS', max: 3, min: 5, d: () => 'EVERY HIT HAS A 7% CHANCE TO FREEZE' },
  // MASTER cards: late in a run
  { k: 'finisher', name: 'FINISHER', max: 3, min: 9, d: l => fmt('ROBOTS BELOW {0}% HP FALL APART', 8 * (l + 1)) },
  { k: 'titan', name: 'BOSS HUNTER', max: 3, min: 9, d: () => '+20% DAMAGE TO BOSSES AND ELITES' },
  { k: 'chain', name: 'CHAIN REACTION', max: 3, min: 11, d: () => 'BROKEN ROBOTS SOMETIMES EXPLODE' },
  { k: 'doubletap', name: 'DOUBLE TAP', max: 3, min: 11, d: () => '+12% CHANCE TO FIRE TWICE' },
  { k: 'master', name: 'MASTERWORK', max: 1, min: 12, need: p => lvl(p, 'power') >= 3, d: () => 'YOUR MAIN WEAPON HITS 50% HARDER' },
  { k: 'limit', name: 'LIMIT BREAK', max: 99, min: 16, d: () => '+8% TO ALL DAMAGE. NO LIMIT' });
const MASTER_CARDS = new Set(UPGRADES.filter(u => u.min >= 9).map(u => u.k));
CARD_STYLE.master = ['#ff9d3b', 'MASTER'];
SIDE_WEAPONS.push('duckling', 'comet', 'eggmine');
Object.assign(OVERCHARGE, { duckling: ['MIGHTY FLOCK', 'TWICE THE DUCKLINGS, FASTER THAN EVER'], comet: ['METEOR SHOWER', 'THE SKY IS FALLING'], eggmine: ['MINEFIELD', 'MINES EVERYWHERE, HUGE BOOMS'] });
// can this card turn up now? how far a run is counts by level or by cards taken (boss rush hands out cards, not levels)
const cardsTaken = p => { let n = 1; for (const k in p.up) n += p.up[k]; return n; };
const cardOpen = (p, u) => { const g = Math.max(p.level, cardsTaken(p)); return g >= (u.min || 0) && g <= (u.till || 1e9) && (!u.need || u.need(p)); };
const cardWeight = (p, u) => (u.k === 'limit' ? 0.7 : u.till ? 2 : MASTER_CARDS.has(u.k) ? 1.5 : SIDE_WEAPONS.includes(u.k) && lvl(p, u.k) ? 1.8 : 1); // power-ups you own come back more often, so they can get maxed
// damage cards (every hit on a robot goes through here)
function cardDamage(e, dmg, p) {
  if (lvl(p, 'spirit') && p.hp < p.maxHp * 0.5) dmg *= 1 + 0.2 * lvl(p, 'spirit');
  if (lvl(p, 'titan') && (e.boss || e.elite)) dmg *= 1 + 0.2 * lvl(p, 'titan');
  return dmg * (1 + 0.08 * lvl(p, 'limit'));
}
function cardHit(e, p) { // after the damage: freeze, or fall apart
  if (lvl(p, 'coldtips') && Math.random() < 0.07 * lvl(p, 'coldtips')) e.slowT = Math.max(e.slowT || 0, 1.2);
  if (lvl(p, 'finisher') && !e.boss && e.hp > 0 && e.hp < e.maxHp * 0.08 * lvl(p, 'finisher')) { e.hp = 0; burst(e.x, e.y, ['#e8343b', '#fff8e7'], 4, 60, 0.25); }
}
function cardKill(e, p) {
  if (lvl(p, 'picnic') && Math.random() < 0.008 * lvl(p, 'picnic')) R.items.push({ k: 'heart', x: e.x, y: e.y, t: 0 });
  const c = lvl(p, 'chain');
  if (c && !R.chaining && Math.random() < 0.12 * c) { R.chaining = true; explode(e.x, e.y, 18 + 3 * c, (10 + 8 * c) * tScale(), p, false); R.chaining = false; } // (these booms don't start new ones)
}
function cardOuch(p) {
  const l = lvl(p, 'thorns'); if (!l) return;
  R.fx.push({ k: 'ring', x: p.x, y: p.y - 4, r: 34, t: 0, dur: 0.25, col: '#c3c2d4' });
  forNear(p.x, p.y, 40, e => { if (d2(p.x, p.y, e.x, e.y) < (34 + e.r) ** 2) { const a = Math.atan2(e.y - p.y, e.x - p.x); hurtEnemy(e, 18 * l * tScale(), Math.cos(a), Math.sin(a), 180, p); } });
}
function firePowers(p, dt) {
  const ready = (k, cd) => { p.tm[k] = (p.tm[k] === undefined ? 0.6 : p.tm[k]) - dt; if (p.tm[k] > 0) return false; p.tm[k] = cd; return true; };
  const du = lvl(p, 'duckling');
  if (du && ready('duckling', 3.4 - 0.25 * du)) {
    if (!nearestEnemy(p.x, p.y, 170)) p.tm.duckling = 0.3;
    else {
      const ov = !!p.over.duckling, n = (1 + Math.ceil(du / 2)) * (ov ? 2 : 1);
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU);
        R.shots.push({ kind: 'duckling', x: p.x + Math.cos(a) * 6, y: p.y + Math.sin(a) * 4, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, life: 3, max: 3, dmg: (8 + 4 * du) * tScale() * (ov ? 1.4 : 1), pierce: 3 + du, hit: new Set(), owner: p, r: 3, col: '#ffd23f', kb: 70, rot: rand(0, 9), tgt: null });
      }
      sfx.quack(1.7);
    }
  }
  const co = lvl(p, 'comet');
  if (co && ready('comet', 2.9 - 0.25 * co)) {
    const near = R.enemies.filter(e => !e.dead && !(e.spawnT > 0) && e.bs !== 'burrow' && d2(e.x, e.y, p.x, p.y) < 150 * 150), ov = !!p.over.comet;
    if (!near.length) p.tm.comet = 0.3;
    else for (let i = 0; i < (1 + Math.floor(co / 2)) * (ov ? 3 : 1); i++) {
      const t = pick(near), x = t.x + rand(-8, 8), y = t.y + rand(-6, 6), dur = 0.6 + i * 0.09, r = 17 + 2 * co;
      R.bombs.push({ x0: x + 50, y0: y - 150, x1: x, y1: y, t: 0, dur, r, dmg: (16 + 9 * co) * tScale() * (ov ? 1.2 : 1), owner: p, meteor: true });
      R.marks.push({ x, y, r, t: 0, dur, dmg: 0, friendly: true });
    }
  }
  const em = lvl(p, 'eggmine');
  if (em && ready('eggmine', (2 - 0.2 * em) * (p.over.eggmine ? 0.45 : 1))) {
    if (R.shots.filter(b => b.kind === 'mine' && b.owner === p).length < 16) R.shots.push({ kind: 'mine', x: p.x - (p.mvx || 0) * 8, y: p.y + 2 - (p.mvy || 0) * 8, vx: 0, vy: 0, life: 7, max: 7, dmg: (12 + 11 * em) * tScale(), pierce: 0, hit: new Set(), owner: p, r: 4, col: '#fff3dc', kb: 0, aoe: (20 + 2 * em) * (p.over.eggmine ? 1.5 : 1), rot: 0 });
  }
}

addPhrases([
  ['A NEW WEAPON IS IN YOUR LOCKER', 'EINE NEUE WAFFE LIEGT IN DEINEM SPIND', 'НОВОЕ ОРУЖИЕ В ТВОЁМ ШКАФЧИКЕ'], ['{0} NEW WEAPONS ARE IN YOUR LOCKER', '{0} NEUE WAFFEN LIEGEN IN DEINEM SPIND', 'НОВОЕ ОРУЖИЕ В ШКАФЧИКЕ: {0}'], ['MASTER', 'MEISTER', 'МАСТЕР'],
  ['SLINGSHOT', 'STEINSCHLEUDER', 'РОГАТКА'], ['PEBBLES BOUNCE ON TO TWO MORE ROBOTS', 'KIESEL SPRINGEN ZU ZWEI WEITEREN ROBOTERN', 'КАМЕШКИ СКАЧУТ ЕЩЁ НА ДВУХ РОБОТОВ'],
  ['STALE BAGUETTE', 'HARTES BAGUETTE', 'ЧЁРСТВЫЙ БАГЕТ'], ['HARD AS STONE. SENDS ROBOTS FLYING', 'HART WIE STEIN. ROBOTER FLIEGEN WEG', 'ТВЁРДЫЙ КАК КАМЕНЬ. РОБОТЫ УЛЕТАЮТ'],
  ['PEA SHOOTER', 'ERBSENPISTOLE', 'ГОРОХОСТРЕЛ'], ['TWO PEAS AT ONCE, VERY FAST', 'ZWEI ERBSEN AUF EINMAL, SEHR SCHNELL', 'ДВЕ ГОРОШИНЫ СРАЗУ, ОЧЕНЬ БЫСТРО'],
  ['PAINT BLASTER', 'FARBKANONE', 'КРАСКОМЁТ'], ['LEAVES PUDDLES OF PAINT THAT HURT', 'HINTERLÄSST FARBPFÜTZEN, DIE WEHTUN', 'ОСТАВЛЯЕТ ЕДКИЕ ЛУЖИ КРАСКИ'],
  ['LEAF BLOWER', 'LAUBBLÄSER', 'ЛИСТОДУВ'], ['A STORM OF LEAVES PUSHES ROBOTS AWAY', 'EIN BLÄTTERSTURM DRÜCKT ROBOTER WEG', 'ВИХРЬ ЛИСТЬЕВ СДУВАЕТ РОБОТОВ'],
  ['CRYSTAL CANNON', 'KRISTALLKANONE', 'КРИСТАЛЬНАЯ ПУШКА'], ['CRYSTALS BREAK INTO SHARDS THAT HUNT', 'KRISTALLE ZERBRECHEN IN JAGENDE SPLITTER', 'КРИСТАЛЛЫ БЬЮТСЯ НА ОСКОЛКИ-ОХОТНИКИ'],
  ['STORM STAFF', 'STURMSTAB', 'ПОСОХ БУРИ'], ['CALLS LIGHTNING DOWN ON THREE ROBOTS', 'RUFT BLITZE AUF DREI ROBOTER HERAB', 'БЬЁТ МОЛНИЯМИ ПО ТРЁМ РОБОТАМ'],
  ['QUAKE HAMMER', 'BEBENHAMMER', 'МОЛОТ ЗЕМЛЕТРЯСЕНИЙ'], ['SHAKES THE GROUND ALL AROUND YOU', 'LÄSST DEN BODEN UM DICH BEBEN', 'СОТРЯСАЕТ ЗЕМЛЮ ВОКРУГ ТЕБЯ'],
  ['WINTER ORB', 'WINTERKUGEL', 'ЗИМНЯЯ СФЕРА'], ['EXPLODES AND FREEZES EVERYTHING NEARBY', 'EXPLODIERT UND FRIERT ALLES IN DER NÄHE EIN', 'ВЗРЫВАЕТСЯ И ЗАМОРАЖИВАЕТ ВСЁ РЯДОМ'],
  ['PLASMA SUN', 'PLASMASONNE', 'ПЛАЗМЕННОЕ СОЛНЦЕ'], ['A SLOW SUN THAT THROWS LIGHTNING', 'EINE LANGSAME SONNE, DIE BLITZE WIRFT', 'МЕДЛЕННОЕ СОЛНЦЕ, ЧТО МЕЧЕТ МОЛНИИ'],
  ['DUCKLING SQUAD', 'KÜKENTRUPP', 'ОТРЯД УТЯТ'], ['DUCKLINGS RUN OUT AND PECK ROBOTS', 'KÜKEN LAUFEN LOS UND PICKEN ROBOTER', 'УТЯТА БЕГУТ И КЛЮЮТ РОБОТОВ'], ['MORE DUCKLINGS, HARDER PECKS', 'MEHR KÜKEN, STÄRKERE PICKER', 'БОЛЬШЕ УТЯТ, СИЛЬНЕЕ УКУСЫ'],
  ['FALLING STARS', 'STERNSCHNUPPEN', 'ПАДАЮЩИЕ ЗВЁЗДЫ'], ['STARS FALL ON ROBOTS NEAR YOU', 'STERNE FALLEN AUF ROBOTER IN DER NÄHE', 'ЗВЁЗДЫ ПАДАЮТ НА РОБОТОВ РЯДОМ'], ['MORE STARS, BIGGER BOOMS', 'MEHR STERNE, GRÖSSERE EXPLOSIONEN', 'БОЛЬШЕ ЗВЁЗД, СИЛЬНЕЕ ВЗРЫВЫ'],
  ['EGG MINES', 'EIERMINEN', 'ЯИЧНЫЕ МИНЫ'], ['LEAVES EXPLODING EGGS BEHIND YOU', 'LEGT EXPLODIERENDE EIER HINTER DICH', 'ОСТАВЛЯЕТ ВЗРЫВНЫЕ ЯЙЦА ПОЗАДИ'], ['MORE MINES, BIGGER BOOMS', 'MEHR MINEN, GRÖSSERE EXPLOSIONEN', 'БОЛЬШЕ МИН, СИЛЬНЕЕ ВЗРЫВЫ'],
  ['EARLY BIRD', 'FRÜHER VOGEL', 'РАННЯЯ ПТАШКА'], ['+60% XP UNTIL LEVEL 12', '+60% XP BIS LEVEL 12', '+60% ОПЫТА ДО 12 УРОВНЯ'], ['PRICKLY FEATHERS', 'STACHELFEDERN', 'КОЛЮЧИЕ ПЕРЬЯ'], ['WHEN YOU ARE HIT, ROBOTS NEARBY ARE HURT', 'WIRST DU GETROFFEN, TUT ES ROBOTERN IN DER NÄHE WEH', 'КОГДА БЬЮТ ТЕБЯ, РОБОТАМ РЯДОМ ТОЖЕ БОЛЬНО'],
  ['PICNIC BASKET', 'PICKNICKKORB', 'КОРЗИНКА ДЛЯ ПИКНИКА'], ['ROBOTS DROP HEARTS MORE OFTEN', 'ROBOTER LASSEN ÖFTER HERZEN FALLEN', 'ИЗ РОБОТОВ ЧАЩЕ ПАДАЮТ СЕРДЦА'], ['FIGHTING SPIRIT', 'KAMPFGEIST', 'БОЕВОЙ ДУХ'], ['+20% DAMAGE BELOW HALF HP', '+20% SCHADEN UNTER HALBER HP', '+20% УРОНА, КОГДА HP МЕНЬШЕ ПОЛОВИНЫ'],
  ['COLD TIPS', 'KALTE SPITZEN', 'ЛЕДЯНЫЕ НАКОНЕЧНИКИ'], ['EVERY HIT HAS A 7% CHANCE TO FREEZE', 'JEDER TREFFER FRIERT MIT 7% CHANCE EIN', 'КАЖДЫЙ УДАР ЗАМОРОЗИТ С ШАНСОМ 7%'], ['FINISHER', 'VOLLSTRECKER', 'ДОБИВАНИЕ'], ['ROBOTS BELOW {0}% HP FALL APART', 'ROBOTER UNTER {0}% HP ZERFALLEN', 'РОБОТЫ НИЖЕ {0}% HP РАЗВАЛИВАЮТСЯ'],
  ['BOSS HUNTER', 'BOSSJÄGER', 'ОХОТНИК НА БОССОВ'], ['+20% DAMAGE TO BOSSES AND ELITES', '+20% SCHADEN GEGEN BOSSE UND ELITEN', '+20% УРОНА БОССАМ И ЭЛИТЕ'], ['CHAIN REACTION', 'KETTENREAKTION', 'ЦЕПНАЯ РЕАКЦИЯ'], ['BROKEN ROBOTS SOMETIMES EXPLODE', 'KAPUTTE ROBOTER EXPLODIEREN MANCHMAL', 'СЛОМАННЫЕ РОБОТЫ ИНОГДА ВЗРЫВАЮТСЯ'],
  ['DOUBLE TAP', 'DOPPELSCHUSS', 'ДВОЙНОЙ ВЫСТРЕЛ'], ['+12% CHANCE TO FIRE TWICE', '+12% CHANCE, ZWEIMAL ZU SCHIESSEN', '+12% ШАНС ВЫСТРЕЛИТЬ ДВАЖДЫ'], ['MASTERWORK', 'MEISTERWERK', 'ШЕДЕВР'], ['YOUR MAIN WEAPON HITS 50% HARDER', 'DEINE HAUPTWAFFE TRIFFT 50% HÄRTER', 'ГЛАВНОЕ ОРУЖИЕ БЬЁТ НА 50% СИЛЬНЕЕ'],
  ['LIMIT BREAK', 'GRENZENLOS', 'БЕЗ ПРЕДЕЛА'], ['+8% TO ALL DAMAGE. NO LIMIT', '+8% AUF ALLEN SCHADEN. OHNE GRENZE', '+8% КО ВСЕМУ УРОНУ. БЕЗ ГРАНИЦ'],
  ['MIGHTY FLOCK', 'MÄCHTIGE SCHAR', 'МОГУЧАЯ СТАЯ'], ['TWICE THE DUCKLINGS, FASTER THAN EVER', 'DOPPELT SO VIELE KÜKEN, SCHNELLER ALS JE', 'ВДВОЕ БОЛЬШЕ УТЯТ, БЫСТРЕЕ НЕКУДА'], ['METEOR SHOWER', 'METEORSCHAUER', 'МЕТЕОРНЫЙ ДОЖДЬ'], ['THE SKY IS FALLING', 'DER HIMMEL FÄLLT', 'НЕБО ПАДАЕТ'], ['MINEFIELD', 'MINENFELD', 'МИННОЕ ПОЛЕ'], ['MINES EVERYWHERE, HUGE BOOMS', 'ÜBERALL MINEN, RIESIGE EXPLOSIONEN', 'МИНЫ ПОВСЮДУ, ОГРОМНЫЕ ВЗРЫВЫ'],
  ['{0} MS', '{0} MS', '{0} МС'],
]);
