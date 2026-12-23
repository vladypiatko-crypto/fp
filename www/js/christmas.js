'use strict';
/* QUACK ATTACK! — the CHRISTMAS event. It runs by itself from December 1 to January 6, and the admin can
 * stop it or start it at any time (admin tab -> EVENTS), live for everyone: snow, a tree and fairy lights on the title's hill, snow falling in every level, robots in santa hats, the
 * SNOWY VILLAGE event level with ROBO SANTA, and the PRESENT CHEST full of LIMITED items. */

// ================================================================ the snowy village
Object.assign(DECO_ART, {
  present: spr(['.ww.', 'rrwr', 'wwww', 'rrwr', 'rrwr'], { r: '#e8343b', w: '#ffffff' }),
  presentB: spr(['.yy.', 'bbyb', 'yyyy', 'bbyb', 'bbyb'], { b: '#2f7fe0', y: '#ffd23f' }),
  presentG: spr(['.rr.', 'ggrg', 'rrrr', 'ggrg', 'ggrg'], { g: '#2f9e44', r: '#e8343b' }),
  candycaneD: spr(['.rw', 'w.r', 'r..', 'w..', 'r..'], { r: '#e8343b', w: '#ffffff' }),
  xmastree: spr(['....y....', '...yyy...', '....g....', '...ggg...', '..gRggg..', '...ggg...', '..gggBg..', '.gYggggg.', '..ggggg..', '.ggRgggYg', 'ggggggggg', '....b....', '....b....'],
    { y: '#ffd23f', g: '#2f7a3a', R: '#e8343b', B: '#5ec8ff', Y: '#fff36b', b: '#5c3416' }),
  snowman: spr(['..kkk..', '.kkkkk.', '..www..', '.wkwkw.', '.wwoww.', '..www..', '.rrrrr.', 'wwwkwww', 'wwwwwww', '.wwkww.', '..www..'],
    { k: '#3d3a52', w: '#ffffff', o: '#ff8c1a', r: '#e8343b' }),
  santaS: spr(['.rw', 'rrr', 'www'], { r: '#e8343b', w: '#ffffff' }),
});
Object.assign(WORLD_THEME, {
  xmas: { ground: ['#eef5ff', '#d4e3f7', '#ffffff'], style: 'snow', edge: 'water', e1: '#5aa8d8', e2: '#9fd3ff', shore: '#bcd7ee', shoreD: '#8fb3d4',
    tint: { m: '#e8343b', M: '#7a1f24', l: '#ffd23f' }, deco: { present: 2, presentB: 2, presentG: 2, candycaneD: 2, snowrock: 3 }, tall: { xmastree: 4, snowman: 2 }, sky: '#1f2a4a' },
});
WORLD_SONG.xmas = 'jingle';

// ================================================================ ROBO SANTA
Object.assign(ENEMY_ART, {
  robosanta: [
    ['..........ww....', '......rrrrww....', '.....rrrrrr.....', '...wwwwwwwwww...', '...mmmmmmmmmm...', '...meemmmmeem...', '...mmmmmmmmmm...', '..wwwwwwwwwwww..',
      '..wwwwkkkkwwww..', '.rrrwwwwwwwwrrr.', 'rrrrrwwwwwwrrrrr', 'kkkkkkkyykkkkkkk', 'rrrrrrrrrrrrrrrr', '..MMM......MMM..', '.MMMM......MMMM.'],
    ['..........ww....', '......rrrrww....', '.....rrrrrr.....', '...wwwwwwwwww...', '...mmmmmmmmmm...', '...mEEmmmmEEm...', '...mmmmmmmmmm...', '..wwwwwwwwwwww..',
      '..wwwwkkkkwwww..', '.rrrwwwwwwwwrrr.', 'rrrrrwwwwwwrrrrr', 'kkkkkkkyykkkkkkk', 'rrrrrrrrrrrrrrrr', '...MMM....MMM...', '..MMMM....MMMM..'],
  ],
});
ENEMY_PAL.robosanta = { w: '#ffffff', r: '#e8343b', m: '#8b8aa0', e: '#ff3b3b', E: '#fff36b', k: '#3d3a52', y: '#ffd23f', M: '#3d3a52' };
PROJ_ART.present = spr(['ryr', 'yyy', 'ryr'], { r: '#e8343b', y: '#ffd23f' });
BOSSES.robosanta = { name: 'ROBO SANTA', hp: 3000, spd: 27, dmg: 24, r: 15, sc: 2, attacks: ['ring', 'summon', 'breath', 'jump', 'spiral'], summon: ['bolt', 'boom', 'drone'],
  col: '#e8343b', bullet: 'present', summonText: 'HO HO HONK!' };

const XMAS_LEVEL = { n: 'X', name: 'SNOWY VILLAGE', world: 'xmas', time: 120, diff: 5, boss: 'robosanta', reward: 'elfhat', rewardCat: 'hat', event: 'christmas',
  pool: { bolt: 8, goo: 3, boom: 3, drone: 3, tank: 1 },
  intro: [['daisy', 'THE VILLAGE LIT ITS WINDOWS TONIGHT, FOR THE FIRST TIME SINCE THE FACTORY CLOSED.'], ['honk', 'THEN SOMEONE ELSE SAW THEM TOO. I BUILT HIM TO CARRY GIFTS. HE ONLY REMEMBERS HOW TO TAKE.'],
    ['duck', 'NOT TONIGHT. KEEP THE LIGHTS ON, DAISY.']],
  outro: [['daisy', 'LISTEN. NO ENGINES. ONLY THE SNOW.'], ['honk', 'THERE IS A GIFT IN HIS SACK WITH MY NAME ON IT. I NEVER GAVE HIM THAT ORDER.'], ['duck', 'MERRY CHRISTMAS, HONK. COME INSIDE, IT IS WARM.']] };

// ================================================================ LIMITED items (Christmas only)
Object.assign(SKIN_PAL, {
  gingerbread: { h: '#c07a3a', y: '#c07a3a', d: '#8a5228', w: '#ffffff', o: '#e8343b', f: '#8a5228', K: '#3d1f00', c: '#ff6fae' },
  elf: { h: '#51cf66', y: '#2f9e44', d: '#1f6b2f', w: '#e8343b', o: '#ff9f1c', f: '#e8343b', K: OUT, c: '#ffb3a7' },
});
Object.assign(HAT_ART, {
  xmastree: hat({ rows: ['....yy....', '....gg....', '...gggg...', '..ggrggg..', '..gggggy..', '.gggggggg.', '.ggyggggr.'], x: 1, y: 1 }, { g: '#2f7a3a', y: '#ffd23f', r: '#e8343b' }),
  elfhat: hat({ rows: ['........y.', '.......gg.', '......ggg.', '....gggg..', '..ggggggg.', 'rrrrrrrrrr'], x: 1, y: 1 }, { g: '#2f9e44', y: '#ffd23f', r: '#e8343b' }),
});
Object.assign(HAT_MOTION, { xmastree: { amp: 0.3, sp: 2 }, elfhat: { amp: 0.8, sp: 3 } });
Object.assign(HAT_SPARK, { xmastree: ['#ffd23f', '#e8343b', '#5ec8ff'], elfhat: ['#ffd23f'] });
HALO_FX.snowflakes = ({ x, y, sc, t, layer, rx, ry }) => { // five snowflakes slowly turning round
  for (let i = 0; i < 5; i++) {
    const a = t * 0.9 + i * TAU / 5, front = Math.sin(a) > 0;
    if ((layer === 'front') !== front) continue;
    const px = Math.round(x + Math.cos(a) * rx), py = Math.round(y + Math.sin(a) * ry);
    ctx.fillStyle = i % 2 ? '#ffffff' : '#bde6ff';
    ctx.fillRect(px - sc, py, sc * 3, sc); ctx.fillRect(px, py - sc, sc, sc * 3);
    if ((Math.floor(t * 4) + i) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, sc, sc); }
  }
};
TRAIL_FX.tinsel = (T, x, y) => T.push({ x: x + rand(-3, 3), y: y - rand(1, 7), vx: rand(-4, 4), vy: rand(-8, -2), life: 0.7, max: 0.7, col: pick(['#e8343b', '#ffd23f', '#51cf66', '#ffffff']), tw: true });
TRAIL_ICON.tinsel = (x, y, t) => { for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#e8343b', '#ffd23f', '#51cf66'][(i + Math.floor(t * 6)) % 3]; ctx.fillRect(Math.round(x - 7 + i * 3), Math.round(y - 2 + Math.sin(i + t * 4) * 2), 2, 2); } };
Object.assign(GUN_ART, {
  candycane: spr(['.......rw.', '......w..r', 'rwrwrwrwr.', '..........'], { r: '#e8343b', w: '#ffffff' }),
  snowball: spr(['..ww....', 'bbbbbbbw', 'bbk.....', 'kk......'], { w: '#ffffff', b: '#5aa8d8', k: '#3d5a8a' }),
});
PROJ_ART.snowball = spr(['.ww.', 'wWww', 'wwww', '.ww.'], { w: '#ffffff', W: '#dfe6fa' });
// a sweet slash, and snowballs that slow robots down
WEAPONS.candycane = { cd: 0.5, dmg: 26, n: 1, range: 50, reach: 36, arc: 2.2, kb: 160, col: '#ff3b5c', melee: true };
WEAPONS.snowball = { cd: 0.34, dmg: 12, n: 1, spread: 0.14, speed: 200, life: 0.8, r: 3, kb: 50, range: 150, col: '#ffffff' };
SHOT_KIND.snowball = 'snowball';
SHOT_EXTRA.snowball = { art: 'snowball', spin: 0.3, slow: 1.1 };
SHOOT_SFX.candycane = p => { noise(0.12, 0.05, 3500, 0, null, 'highpass'); tone(1200 * p, 0.08, 'triangle', 0.03, 1600); };
SHOOT_SFX.snowball = p => { noise(0.08, 0.05, 900); tone(240 * p, 0.06, 'sine', 0.04, 160); };
const XM = { rarity: 'limited', event: 'christmas' };
COSMETICS.skin.push(Object.assign({ id: 'gingerbread', name: 'GINGERBREAD' }, XM), Object.assign({ id: 'elf', name: 'ELF' }, XM));
COSMETICS.hat.push(Object.assign({ id: 'elfhat', name: 'ELF HAT', eventReward: true }, XM), Object.assign({ id: 'xmastree', name: 'TREE HAT' }, XM));
COSMETICS.halo.push(Object.assign({ id: 'snowflakes', name: 'SNOWFLAKES' }, XM));
COSMETICS.trail.push(Object.assign({ id: 'tinsel', name: 'TINSEL' }, XM));
COSMETICS.weapon.push(Object.assign({ id: 'candycane', name: 'CANDY CANE', desc: 'A BIG STRIPY SWING' }, XM), Object.assign({ id: 'snowball', name: 'SNOWBALL BLASTER', desc: 'SNOWBALLS SLOW ROBOTS DOWN' }, XM));

// the PRESENT CHEST: only while the event runs, only LIMITED items
CHESTS.present = { name: 'PRESENT CHEST', price: 200, odds: { limited: 100 }, event: 'christmas' };
ART.chest.present = {
  lid: spr(['.....yy..yy.....', '......yyyy......', 'rrrrrrryyrrrrrrr', 'RRRRRRRyyRRRRRRR'], { y: '#ffd23f', r: '#ff5c63', R: '#e8343b' }),
  base: spr(['rrrrrrryyrrrrrrr', 'rrrrrrryyrrrrrrr', 'yyyyyyyyyyyyyyyy', 'rrrrrrryyrrrrrrr', 'rrrrrrryyrrrrrrr', 'RRRRRRRyyRRRRRRR'], { y: '#ffd23f', r: '#e8343b', R: '#a8242b' }),
};

// ================================================================ jingle music
// "Silent Night" (Franz Xaver Gruber, 1818): 12 bars of 6/8, for the title screen
SONGS.silent = {
  bpm: 66, lead: 'triangle', drums: null, hold: 5, padVol: 0.016, bright: 700, arp: 1, steps: 144,
  bass: [46, 0, 0, 46, 0, 0, 46, 0, 0, 46, 0, 0, 41, 0, 0, 41, 0, 0, 46, 0, 0, 46, 0, 0, 39, 0, 0, 39, 0, 0, 46, 0, 0, 46, 0, 0, 39, 0, 0, 39, 0, 0, 46, 0, 0, 46, 0, 0, 41, 0, 0, 41, 0, 0, 46, 0, 0, 46, 0, 0, 46, 0, 0, 41, 0, 0, 46, 0, 0, 46, 0, 0],
  mel: [77, 0, 0, 79, 77, 0, 74, 0, 0, 0, 0, 0, 77, 0, 0, 79, 77, 0, 74, 0, 0, 0, 0, 0, 84, 0, 0, 0, 84, 0, 81, 0, 0, 0, 0, 0, 82, 0, 0, 0, 82, 0, 77, 0, 0, 0, 0, 0, 79, 0, 0, 0, 79, 0, 82, 0, 0, 81, 79, 0, 77, 0, 0, 79, 77, 0, 74, 0, 0, 0, 0, 0, 79, 0, 0, 0, 79, 0, 82, 0, 0, 81, 79, 0, 77, 0, 0, 79, 77, 0, 74, 0, 0, 0, 0, 0, 84, 0, 0, 0, 84, 0, 87, 0, 0, 84, 81, 0, 82, 0, 0, 0, 0, 0, 86, 0, 0, 0, 0, 0, 82, 0, 0, 77, 74, 0, 77, 0, 0, 75, 72, 0, 70, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  pad: [[58, 62, 65, 70], [58, 62, 65, 70], [58, 62, 65, 70], [58, 62, 65, 70], [57, 60, 63, 65], [57, 60, 63, 65], [58, 62, 65, 70], [58, 62, 65, 70], [58, 63, 67, 70], [58, 63, 67, 70], [58, 62, 65, 70], [58, 62, 65, 70], [58, 63, 67, 70], [58, 63, 67, 70], [58, 62, 65, 70], [58, 62, 65, 70], [57, 60, 63, 65], [57, 60, 63, 65], [58, 62, 65, 70], [58, 62, 65, 70], [58, 62, 65, 70], [57, 60, 63, 65], [58, 62, 65, 70], [58, 62, 65, 70]],
};
SONGS.jingle = {
  bpm: 150, lead: 'square', drums: 'light',
  bass: [48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 48, 0, 55, 0, 43, 0, 50, 0, 43, 0, 47, 0],
  mel: [76, 0, 76, 0, 76, 0, 0, 0, 76, 0, 76, 0, 76, 0, 0, 0, 76, 0, 79, 0, 72, 0, 0, 74, 76, 0, 0, 0, 0, 0, 0, 0,
    77, 0, 77, 0, 77, 0, 0, 77, 77, 0, 76, 0, 76, 0, 76, 76, 76, 0, 74, 0, 74, 0, 76, 0, 74, 0, 0, 0, 79, 0, 0, 0],
};

// ================================================================ snowy looks
// snowflakes drifting down over an area of the screen
function drawSnow(x0, y0, w, h, T, n = 40) {
  for (let i = 0; i < n; i++) {
    const sp = 10 + (i * 7) % 14, x = x0 + ((i * 97) % w + Math.sin(T * 0.8 + i) * 6 + w) % w, y = y0 + ((i * 53) % h + T * sp) % h;
    ctx.fillStyle = i % 3 ? '#ffffff' : '#dfe6fa'; ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
  }
}
// the title screen at Christmas: the same night, the same hill and the same fire, but it has snowed, and somebody put up a tree.
// Out there the big machine still walks. Tonight nobody looks.
const FAIRY = ['#ff5a4a', '#ffd23f', '#5fe07a', '#6ab8ff'];
const xmasSpots = () => { const f = campfire(), d = Math.min(W * 0.2, 96); return { tree: [f.x + d, H * 0.9], man: [f.x - d * 1.15, H * 0.885] }; };
const hillY = x => H * 0.755 + Math.sin(x * 0.021 + 1) * 3 + Math.sin(x * 0.06) * 1.2; // the top of the hill (drawTitleNight)
const XMAS_NIGHT = {
  // into the slow layer: snow lying on the hill
  paint() {
    for (let x = 0; x < W; x += 2) {
      const y = Math.round(hillY(x)), d = 2 + Math.round(hash1(x * 0.5) * 2 + Math.sin(x * 0.09) * 1.5 + 1.5);
      ctx.fillStyle = '#dfe9fb'; ctx.fillRect(x, y - 1, 2, d); ctx.fillStyle = '#a9bbdc'; ctx.fillRect(x, y - 1 + d, 2, 2);
    }
    for (let i = 0; i < 26; i++) { const x = hash1(i + 300) * W, y = H * (0.8 + hash1(i + 340) * 0.19), w = 9 + hash1(i + 7) * 26; pellipse(x, y, w, 2 + w * 0.06, '#8fa3c8'); pellipse(x - 1, y - 1, w * 0.9, 1 + w * 0.05, '#dfe9fb'); }
  },
  // behind the ducks: the tree, its presents and a snowman, in the firelight
  behind() {
    const { tree: [tx, ty], man: [mx, my] } = xmasSpots();
    shadow(tx, ty - 1, 17); drawSprX(DECO_ART.xmastree, tx, ty, { sc: 3, ay: 1 });
    ctx.fillStyle = '#eef4ff'; for (const [x, y, w] of [[-3, -33, 6], [-6, -21, 7], [2, -14, 7], [-11, -10, 7]]) ctx.fillRect(Math.round(tx + x), Math.round(ty + y), w, 1); // snow on the branches
    for (const [s, x, y] of [['present', -19, 1], ['presentB', 18, 2], ['presentG', -10, 4]]) drawSprX(DECO_ART[s], tx + x, ty + y, { sc: 2, ay: 1 });
    shadow(mx, my, 9); drawSprX(DECO_ART.snowman, mx, my, { sc: 2, ay: 1 });
  },
  // after the dark: everything that shines by itself
  lights(T) {
    const { tree: [tx, ty] } = xmasSpots(), q = FX.level() > 1;
    // a string of lights over the hill, from post to post
    const posts = [W * 0.04, W * 0.28, W * 0.72, W * 0.96], top = x => hillY(x) - 24;
    ctx.fillStyle = '#120c14'; for (const x of posts) ctx.fillRect(Math.round(x), Math.round(top(x)), 2, 27);
    let n = 0;
    for (let k = 0; k < posts.length - 1; k++) {
      const a = posts[k], b = posts[k + 1], ya = top(a), yb = top(b), num = Math.round((b - a) / 11), sag = (b - a) * 0.09;
      for (let i = 1; i < num; i++, n++) {
        const u = i / num, x = Math.round(lerp(a, b, u)), y = Math.round(lerp(ya, yb, u) + Math.sin(u * Math.PI) * sag + Math.sin(T * 0.9 + u * 4) * 0.7), on = (Math.floor(T * 1.4) + n) % 4 !== 0, col = FAIRY[n % 4];
        ctx.fillStyle = '#120c14'; ctx.fillRect(x - 5, y - 1, 11, 1);
        ctx.fillStyle = on ? col : shade(col, -0.6); ctx.fillRect(x, y, 2, 2);
        if (on && q) glow(x + 1, y + 1, 8, col, 0.42);
      }
    }
    // the tree: a star and little lamps going on and off
    glow(tx, ty - 36, 13 + Math.sin(T * 2.2) * 2, '#ffe28a', 0.75); ctx.fillStyle = '#fff6cf'; ctx.fillRect(Math.round(tx) - 1, Math.round(ty) - 38, 3, 5); ctx.fillRect(Math.round(tx) - 2, Math.round(ty) - 37, 5, 2);
    [[-4, -27], [4, -22], [-7, -16], [1, -17], [8, -11], [-3, -9], [-11, -7], [5, -6], [12, -7]].forEach(([x, y], i) => { if ((Math.floor(T * 2) + i * 3) % 5 < 2) return; const col = FAIRY[i % 4]; ctx.fillStyle = col; ctx.fillRect(Math.round(tx + x), Math.round(ty + y), 2, 2); if (q) glow(tx + x + 1, ty + y + 1, 7, col, 0.5); });
  },
};
// levels at Christmas: gentle snowfall
function drawXmasView(v, T) {
  ctx.save(); ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
  drawSnow(v.x, v.y, v.w, v.h, T, 30);
  ctx.restore();
}

EVENTS.christmas = { name: 'CHRISTMAS', col: '#e8343b', kind: 'holiday', level: XMAS_LEVEL, song: 'jingle', titleSong: 'silent', night: XMAS_NIGHT, dates: { from: [12, 1], to: [1, 6] }, view: drawXmasView, hat: DECO_ART.santaS,
  icon: DECO_ART.xmastree, chest: 'present', boss: 'ROBO SANTA', bg: '#3b1418', btn: '#7a1f24', tcol: '#ffffff' };

// ================================================================ translations
addPhrases([
  ['CHRISTMAS', 'WEIHNACHTEN', 'РОЖДЕСТВО'], ['SNOWY VILLAGE', 'SCHNEEDORF', 'СНЕЖНАЯ ДЕРЕВНЯ'], ['ROBO SANTA', 'ROBO-WEIHNACHTSMANN', 'РОБО-САНТА'], ['HO HO HONK!', 'HO HO HONK!', 'ХО-ХО-ГА!'],
  ['PRESENT CHEST', 'GESCHENKTRUHE', 'СУНДУК-ПОДАРОК'], ['GINGERBREAD', 'LEBKUCHEN', 'ПРЯНИК'], ['ELF', 'ELF', 'ЭЛЬФ'], ['ELF HAT', 'ELFENMÜTZE', 'ШАПКА ЭЛЬФА'], ['TREE HAT', 'BAUM-HUT', 'ШАПКА-ЁЛКА'],
  ['SNOWFLAKES', 'SCHNEEFLOCKEN', 'СНЕЖИНКИ'], ['TINSEL', 'LAMETTA', 'МИШУРА'], ['CANDY CANE', 'ZUCKERSTANGE', 'ЛЕДЕНЦОВАЯ ТРОСТЬ'], ['A BIG STRIPY SWING', 'EIN GROSSER GESTREIFTER SCHLAG', 'БОЛЬШОЙ ПОЛОСАТЫЙ УДАР'],
  ['SNOWBALL BLASTER', 'SCHNEEBALL-BLASTER', 'СНЕЖКОМЁТ'], ['SNOWBALLS SLOW ROBOTS DOWN', 'SCHNEEBÄLLE BREMSEN ROBOTER', 'СНЕЖКИ ЗАМЕДЛЯЮТ РОБОТОВ'],
  ['THE VILLAGE LIT ITS WINDOWS TONIGHT, FOR THE FIRST TIME SINCE THE FACTORY CLOSED.', 'DAS DORF HAT HEUTE NACHT LICHT GEMACHT, ZUM ERSTEN MAL, SEIT DIE FABRIK STILLSTEHT.', 'СЕГОДНЯ В ДЕРЕВНЕ ЗАЖГЛИ ОКНА. ВПЕРВЫЕ С ТЕХ ПОР, КАК ВСТАЛА ФАБРИКА.'],
  ['THEN SOMEONE ELSE SAW THEM TOO. I BUILT HIM TO CARRY GIFTS. HE ONLY REMEMBERS HOW TO TAKE.', 'DANN HAT ES NOCH JEMAND GESEHEN. ICH BAUTE IHN, UM GESCHENKE ZU BRINGEN. ER WEISS NUR NOCH, WIE MAN NIMMT.', 'НО ИХ УВИДЕЛ КОЕ-КТО ЕЩЁ. Я СОЗДАЛ ЕГО НОСИТЬ ПОДАРКИ. ОН ПОМНИТ ТОЛЬКО, КАК ОТНИМАТЬ.'],
  ['NOT TONIGHT. KEEP THE LIGHTS ON, DAISY.', 'NICHT HEUTE NACHT. LASS DAS LICHT AN, DAISY.', 'НЕ СЕГОДНЯ. НЕ ГАСИ СВЕТ, ДЕЙЗИ.'],
  ['LISTEN. NO ENGINES. ONLY THE SNOW.', 'HÖR MAL. KEINE MOTOREN. NUR DER SCHNEE.', 'СЛЫШИШЬ? НИ ОДНОГО МОТОРА. ТОЛЬКО СНЕГ.'],
  ['THERE IS A GIFT IN HIS SACK WITH MY NAME ON IT. I NEVER GAVE HIM THAT ORDER.', 'IN SEINEM SACK LIEGT EIN GESCHENK MIT MEINEM NAMEN. DAS HABE ICH IHM NIE BEFOHLEN.', 'В ЕГО МЕШКЕ ПОДАРОК С МОИМ ИМЕНЕМ. Я ЕМУ ТАКОГО НЕ ПРИКАЗЫВАЛ.'],
  ['MERRY CHRISTMAS, HONK. COME INSIDE, IT IS WARM.', 'FROHE WEIHNACHTEN, HONK. KOMM REIN, HIER IST ES WARM.', 'С РОЖДЕСТВОМ, ХОНК. ЗАХОДИ, ЗДЕСЬ ТЕПЛО.'],
]);
