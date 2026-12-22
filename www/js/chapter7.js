'use strict';
/* QUACK ATTACK! — Chapter 7: THE LAST SIGNAL. The road north, the frozen gate, the archive of sleepers, the workshop at
 * the heart of the mountain, and the Keeper itself. The words are in saga.js, the cutscenes in cutscenes.js. */

// ================================================================ worlds
Object.assign(GROUND_STYLES, {
  // trodden snow with drifts, cracks of blue ice and old footprints that all go one way
  waste(g, S, base, dark, light) {
    for (let i = 0; i < 260; i++) { g.fillStyle = Math.random() < 0.55 ? light : dark; g.fillRect(rint(0, S - 1), rint(0, S - 1), Math.random() < 0.25 ? 2 : 1, 1); }
    for (let i = 0; i < 7; i++) { const x = rint(0, S - 20), y = rint(2, S - 4), l = rint(9, 20); g.fillStyle = light; g.fillRect(x, y, l, 1); g.fillStyle = dark; g.fillRect(x + 2, y + 1, l - 2, 1); }
    for (let i = 0; i < 5; i++) { const x = 20 + (i % 2) * 4, y = 8 + i * 18; g.fillStyle = dark; g.fillRect(x, y, 2, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x + 1, y - 2, 1, 1); }
  },
  // sheets of ice with fracture lines and something dark underneath
  ice(g, S, base, dark, light) {
    for (let i = 0; i < 5; i++) { g.fillStyle = dark; g.globalAlpha = 0.5; const x = rint(0, S), y = rint(0, S), r = rint(8, 18); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
    for (let i = 0; i < 6; i++) { let x = rint(0, S), y = rint(0, S); g.fillStyle = light; for (let j = 0; j < 14; j++) { g.fillRect(x, y, 2, 1); x += rint(1, 3) * (i % 2 ? 1 : -1); y += rint(0, 2); } }
    for (let i = 0; i < 70; i++) { g.fillStyle = Math.random() < 0.7 ? light : '#ffffff'; g.fillRect(rint(0, S - 1), rint(0, S - 1), 1, 1); }
  },
  // the floor of the archive: rows of tiles with a line of light between them
  archive(g, S, base, dark, light) {
    for (let y = 0; y < S; y += 24) for (let x = 0; x < S; x += 24) { g.fillStyle = (x + y) % 48 ? dark : base; g.fillRect(x, y, 24, 24); g.fillStyle = light; g.globalAlpha = 0.35; g.fillRect(x, y, 24, 1); g.fillRect(x, y, 1, 24); g.globalAlpha = 1; }
    g.fillStyle = '#8fd8ff'; g.globalAlpha = 0.5; g.fillRect(0, 47, S, 2); g.globalAlpha = 1; for (let i = 0; i < 30; i++) { g.fillStyle = '#cfeaff'; g.globalAlpha = 0.4; g.fillRect(rint(0, S - 1), rint(0, S - 1), 1, 1); } g.globalAlpha = 1;
  },
  // riveted plates over a furnace: light comes up through the gaps
  furnace(g, S, base, dark, light) {
    for (let y = 0; y < S; y += 32) for (let x = 0; x < S; x += 32) { g.fillStyle = dark; g.fillRect(x, y, 32, 2); g.fillRect(x, y, 2, 32); g.fillStyle = light; g.fillRect(x + 2, y + 2, 30, 1); for (const [rx, ry] of [[5, 5], [27, 5], [5, 27], [27, 27]]) { g.fillStyle = light; g.fillRect(x + rx, y + ry, 1, 1); } }
    for (let i = 0; i < 4; i++) { const x = 10 + (i % 2) * 48, y = 14 + Math.floor(i / 2) * 48; for (let j = 0; j < 5; j++) { g.fillStyle = '#ff8a2a'; g.fillRect(x, y + j * 2, 12, 1); } }
    for (let i = 0; i < 60; i++) { g.fillStyle = dark; g.fillRect(rint(0, S - 1), rint(0, S - 1), 1, 1); }
  },
  // the Signal's own chamber: black glass, gold rings
  chamber(g, S, base, dark, light) {
    for (let i = 0; i < 120; i++) { g.fillStyle = Math.random() < 0.5 ? dark : light; g.fillRect(rint(0, S - 1), rint(0, S - 1), 1, 1); }
    g.strokeStyle = '#c8923a'; g.globalAlpha = 0.3; for (const r of [16, 30, 44]) { g.beginPath(); g.arc(S / 2, S / 2, r, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#ffd98a'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillRect(Math.round(S / 2 + Math.cos(a) * 44), Math.round(S / 2 + Math.sin(a) * 44), 2, 2); }
  },
});
const ICE_TINT = { m: '#a9bfe0', M: '#4a5f8c', l: '#e8f3ff' }, GOLD_TINT = { m: '#c9b27a', M: '#5a4a2c', l: '#fff0c4' };
Object.assign(WORLD_THEME, {
  tundra: { ground: ['#b9c8e2', '#9fb1d2', '#d6e2f5'], style: 'waste', edge: 'water', e1: '#1f3a66', e2: '#4a6fa8', shore: '#d6e2f5', shoreD: '#8fa4c8', tint: ICE_TINT, deco: { iceshard: 4, snowrock: 4, frozenbot: 1 }, tall: { deadpine: 4, signpost: 1, frozenbig: 1 }, sky: '#1c3560' },
  icegate: { ground: ['#8fb4d8', '#6f97c0', '#b8d6f0'], style: 'ice', edge: 'void', e1: '#0a1430', e2: '#1c3560', shore: '#cfe6fa', shoreD: '#6f97c0', tint: ICE_TINT, deco: { iceshard: 5, snowrock: 2 }, tall: { icespire: 5, frozenbig: 2 }, sky: '#0a1430' },
  archive: { ground: ['#24304e', '#1b2540', '#33446a'], style: 'archive', edge: 'void', e1: '#070b18', e2: '#24304e', shore: '#5a7aa8', shoreD: '#2a3a5c', tint: ICE_TINT, deco: { cable: 4, iceshard: 1 }, tall: { pod: 6, console: 1 }, sky: '#070b18' },
  heart: { ground: ['#4a3a3c', '#38292c', '#6a5450'], style: 'furnace', edge: 'lava', e1: '#c8421e', e2: '#ffb03a', shore: '#38292c', shoreD: '#22181a', tint: { m: '#c98a5a', M: '#5a3424', l: '#ffd9a8' }, deco: { cog: 3, cable: 3, boltpile: 2 }, tall: { boiler: 4, pillar: 2, crate: 1 }, sky: '#1a0f10' },
  signal: { ground: ['#1a1a2c', '#121222', '#2a2a44'], style: 'chamber', edge: 'void', e1: '#05050c', e2: '#c8923a', shore: '#c8923a', shoreD: '#5a4424', tint: GOLD_TINT, deco: { cable: 3, goldmote: 3 }, tall: { pod: 2, spire: 4 }, sky: '#05050c' },
});
Object.assign(WORLD_SONG, { tundra: 'frost', icegate: 'frost', archive: 'dread', heart: 'march', signal: 'oath' });
Object.assign(WORLD_LIGHT, {
  tundra: { amb: '#67799f', me: '#ffdca8', mk: 0.44, sky: ['blizzard', 'snow'], fog: ['#c8d6f0', 0.16] },
  icegate: { amb: '#536a9c', me: '#ffe0b4', mk: 0.52, sky: ['snow'], fog: ['#8fb8e8', 0.14] },
  archive: { amb: '#465682', me: '#fff0d4', sky: ['motes'], fog: ['#4a6aa8', 0.14] },
  heart: { amb: '#7a504a', me: '#ffd2a0', sky: ['embers', 'sparks', 'ash'] },
  signal: { amb: '#4c4a72', me: '#fff0cc', sky: ['data', 'snow'], fog: ['#7a6a4a', 0.12] },
});
Object.assign(DECO_ART, {
  iceshard: spr(['.i.', 'iIi', 'iii'], { i: '#9fd0f5', I: '#ffffff' }), snowrock: spr(['.ww..', 'wwwww', 'rrrrr'], { w: '#f4f8ff', r: '#6f7f9f' }),
  frozenbot: spr(['..i...', '.iIIi.', 'iIeeIi', 'iIIIIi', '.iiii.'], { i: '#8fc4e8', I: '#c9e6fa', e: '#4a6a90' }),
  frozenbig: spr(['...iiii...', '..iIIIIi..', '.iIeIIeIi.', '.iIIIIIIi.', 'iIIiIIiIIi', 'iIIIIIIIIi', '.iIIIIIIi.', '.iIi..iIi.', 'wwwwwwwwww'], { i: '#7fb4dc', I: '#b8dcf5', e: '#3a5a84', w: '#f4f8ff' }),
  deadpine: spr(['....k....', '....k....', '..k.k....', '...kk.k..', '....kk...', '.kk.k....', '...kkk.k.', '....k.k..', '....kk...', '....k....', '..wwwww..'], { k: '#3a3448', w: '#f4f8ff' }),
  signpost: spr(['bbbbbbb.', 'bBBBBBbb', 'bbbbbbb.', '...b....', '...b....', '..www...'], { b: '#6b4a2c', B: '#a07a4a', w: '#f4f8ff' }),
  icespire: spr(['...i...', '...Ii..', '..iIi..', '..iIIi.', '.iIIIi.', '.iIiIi.', '.iIiIIi', 'iIIiIIi', 'iIIiIIi', 'iiiiiii'], { i: '#7fbcec', I: '#d8f0ff' }),
  pod: spr(['.gggggg.', 'gGGGGGGg', 'gGbbbbGg', 'gGbwkbGg', 'gGbwwoGg', 'gGbwwbGg', 'gGbwwbGg', 'gGbbbbGg', 'gGGGGGGg', 'gyyggyyg', '.gggggg.'], { g: '#3a4a6c', G: '#5a7aa8', b: '#8fd8ff', w: '#f4f1ff', k: '#3a4a6c', o: '#ffb060', y: '#ffd98a' }),
  cable: spr(['kk...kk', '..kkk..'], { k: '#141a2c' }, null), goldmote: spr(['.g.', 'gGg', '.g.'], { g: '#c8923a', G: '#fff3c4' }, null),
  boiler: spr(['..pp..pp..', '.bbbbbbbb.', 'bBBBBBBBBb', 'bBkkkkkkBb', 'bBkoyyokBb', 'bBkyooykBb', 'bBkkkkkkBb', 'bBBBBBBBBb', 'bbbbbbbbbb', '.b......b.'], { p: '#5a4a48', b: '#4a3634', B: '#7a5a50', k: '#1a0f10', o: '#ff8a2a', y: '#ffd98a' }),
  spire: spr(['...g...', '..gGg..', '...g...', '..kkk..', '..kyk..', '.kkkkk.', '.kkykk.', '.kkkkk.', 'kkkykkk', 'kkkkkkk'], { g: '#c8923a', G: '#fff3c4', k: '#2c2c48', y: '#ffd98a' }),
});
Object.assign(DECO_LIGHT, { pod: ['#8fd8ff', 34, 0.55], boiler: ['#ff9a3a', 46, 0.75], spire: ['#ffd98a', 40, 0.6], icespire: ['#9fd8ff', 24, 0.3], goldmote: ['#ffd98a', 16, 0.4] });
Object.assign(LANDMARKS, {
  tundra(x, y) { drawSpr(DECO_ART.deadpine, x - 7, y - 5); drawSpr(DECO_ART.signpost, x + 7, y - 1); },
  icegate(x, y) { drawSpr(DECO_ART.icespire, x - 9, y - 4); drawSpr(DECO_ART.icespire, x + 9, y - 4); ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 11, 13, 15); ctx.fillStyle = '#8fd8ff'; ctx.fillRect(x, y - 9, 1, 13); },
  archive(x, y) { for (let i = -1; i < 2; i++) drawSpr(DECO_ART.pod, x + i * 11, y - 3 + Math.abs(i) * 2); },
  heart(x, y, T) { drawSpr(DECO_ART.boiler, x, y - 3); for (let i = 0; i < 3; i++) pcirc(x - 2 + Math.sin(T * 2 + i) * 2, y - 11 - ((T * 8 + i * 6) % 16), 2, 'rgba(120,100,110,0.6)'); },
  signal(x, y, T) { ctx.fillStyle = 'rgba(255,217,138,0.35)'; ctx.fillRect(x - 3, y - 44, 7, 46); ctx.fillStyle = '#fff3c4'; ctx.fillRect(x, y - 44, 1, 46); drawSpr(DECO_ART.spire, x, y - 2); pring(x, y - 12, 8 + Math.sin(T * 3) * 2, '#ffd98a', 1, 4); },
});

// ================================================================ two new machines
Object.assign(ENEMIES, {
  husk: { name: 'HUSK', hp: 54, spd: 25, dmg: 14, r: 6, xp: 4, ai: 'walk', fx: 'metal', heavy: 0.35 }, // a frozen machine that still walks
  wisp: { name: 'WISP', hp: 24, spd: 42, dmg: 9, r: 5, xp: 3, ai: 'shooter', fx: 'metal', fly: true }, // a lantern, leading you in
});
Object.assign(ENEMY_ART, {
  husk: [['..iIIi..', '.iIkkIi.', '.IkeekI.', '.iIIIIi.', 'mIImmIIm', 'm.IIII.m', '..I..I..', '..M..M..'], ['..iIIi..', '.iIkkIi.', '.IkeekI.', '.iIIIIi.', 'mIImmIIm', '.mIIIIm.', '..I.I...', '..M..MM.']],
  wisp: [['..gg..', '.gyyg.', 'gyYYyg', 'gyYYyg', '.gyyg.', '..gg..', '.g..g.'], ['..gg..', '.gyyg.', 'gyYYyg', 'gyYYyg', '.gyyg.', '..gg..', '..gg..']],
  wolf: [
    ['................a..a..', '...............aWWWa..', 'S.............aWWWeWa.', 'SS...sssssssssWWWWWWWw', '.SSssWWWWWWWWWWWWWWWkk', '..sWWWWWWWWWWWWWWttt..', '..sWWmWWWWmWWWWmWW....', '..WWWWWWWWWWWWWWWW....', '..WWWm.WWmmWWW.mWWW...', '..WW.m....mm....mWW...', '..WW.mm...mm...mm.WW..', '..MM..M....M...M..MM..'],
    ['................a..a..', '...............aWWWa..', '..............aWWWeWa.', '.S...sssssssssWWWWWWWw', 'SSSssWWWWWWWWWWWWWWWkk', '..sWWWWWWWWWWWWWWttt..', '..sWWmWWWWmWWWWmWW....', '..WWWWWWWWWWWWWWWW....', '...WWWmWWmmWWWmWWW....', '....WWm..mm..mWW......', '...WW.m...mm..mWW.....', '..MM...M..M..M..MM....'],
  ],
  gatekeeper: [
    ['......aaaaaa......', '.....aAAAAAAa.....', '.....AkkkkkkA.....', '.....AkekkekA.....', '.....AAkkkkAA.....', '..SSSSAAAAAASSSS..', '.SIIIISAAAASIIIIS.', '.SIiiISAggASIiiIS.', '.SIiiISAggASIiiIS.', '.SIiiISAAAASIiiIS.', '.SIIIISAAAASIIIIS.', '..SIIS.AAAA.SIIS..', '...SS.AA..AA.SS...', '......AA..AA......', '.....MMM..MMM.....'],
    ['......aaaaaa......', '.....aAAAAAAa.....', '.....AkkkkkkA.....', '.....AkekkekA.....', '..SSSSAkkkkASSSS..', '.SIIIISAAAASIIIIS.', '.SIiiISAAAASIiiIS.', '.SIiiISAggASIiiIS.', '.SIiiISAggASIiiIS.', '.SIIIISAAAASIIIIS.', '..SIIS.AAAA.SIIS..', '...SS..AAAA..SS...', '......AA...AA.....', '.....MMM...AA.....', '..........MMM.....'],
  ],
  choir: [ // one robe, seven masks, every one of them singing
    ['.......kkkkkk.......', '......kWWWWWWk......', '.kkkk.kWWWWWWk.kkkk.', 'kWWWWkkWeWWeWkkWWWWk', 'kWeeWkkWeWWeWkkWeeWk', 'kWWWWkkWWWWWWkkWWWWk', 'kWooWkkWWooWWkkWooWk', '.kWWk.kWWooWWk.kWWk.', '..kkcckkWWWWkkcckk..', '.kkccccckkkkccccckk.', 'kWWkcckWWkkWWkcckWWk', 'kewkcckewkkwekcckwek', 'kooWcckookkookccWook', '.kkkcccccccccccckkk.', '...kcccccccccccck...', '..kcccrccccccrccck..', '..kccrccccccccrcck..', '.kccrccckcckcccrcck.', '.kkk.kk.kkkk.kk.kkk.'],
    ['....................', '.......kkkkkk.......', '......kWWWWWWk......', '......kWWWWWWk......', '.kkkk.kWeWWeWk.kkkk.', 'kWWWWkkWeWWeWkkWWWWk', 'kWeeWkkWWWWWWkkWeeWk', 'kWWWWkkWWooWWkkWWWWk', 'kWWWWkkWooooWkkWWWWk', '.kooccckWooWkcccook.', 'kWWkcckWWkkWWkcckWWk', 'kewkcckewkkwekcckwek', 'kWWkcckookkookcckWWk', '.kookcccccccccckook.', '...kcccccccccccck...', '..kccrccccccccrcck..', '..kcccrccccccrccck..', '.kcccrcckcckccrccck.', '.kkk..kkkkkkkk..kkk.'],
  ],
  engine: [
    ['..pp............pp..', '..pP............Pp..', '..pP..bbbbbbbb..Pp..', '..pP.bBBBBBBBBb.Pp..', '..ppbBBeeBBeeBBbpp..', '...bBBBeeBBeeBBBb...', '..bbBBBBBBBBBBBBbb..', '.bBBBkkkkkkkkkkBBBb.', 'bBBBkkfyffyffyfkBBBb', 'bBBkkfyYyfyYyffkkBBb', 'bBBkkfyYYyYYyffkkBBb', 'bBBBkkffyyffyfkkBBBb', '.bBBBkkkkkkkkkkBBBb.', '..bbBBBBBBBBBBBBbb..', '....bbb......bbb....', '...MMMM......MMMM...'],
    ['..pp............pp..', '..pP............Pp..', '..pP..bbbbbbbb..Pp..', '..pP.bBBBBBBBBb.Pp..', '..ppbBBeeBBeeBBbpp..', '...bBBBeeBBeeBBBb...', '..bbBBBBBBBBBBBBbb..', '.bBBBkkkkkkkkkkBBBb.', 'bBBBkkffyffyfffkBBBb', 'bBBkkfyyfyYyfyfkkBBb', 'bBBkkfYYyyYYyYfkkBBb', 'bBBBkkfyYyfyyfkkBBBb', '.bBBBkkkkkkkkkkBBBb.', '..bbBBBBBBBBBBBBbb..', '...bbb........bbb...', '..MMMM........MMMM..'],
  ],
  keeper: [
    ['......g..g..g..g......', '....g............g....', '...g....cccccc....g...', '.......cCCCCCCc.......', '..g...cCkkkkkkCc...g..', '......cCkyyyykCc......', '..g...cCkyYYykCc...g..', '......cCkyyyykCc......', '......cCCkkkkCCc......', '....cccCCCCCCCCccc....', '..ccCCCCIIIIIICCCCcc..', '.cCCCcCIiiiiiiICcCCCc.', '.cCCc.CIiyyyyiIC.cCCc.', 'cCCc..CIiyYYyiIC..cCCc', 'cCCc..CIiyyyyiIC..cCCc', 'cCc...CIiiiiiiIC...cCc', 'wwc...CCIIIIIICC...cww', 'w.w..cCCCCCCCCCCc..w.w', '....cCCCcCCCCcCCCc....', '....cCCc.cCCc.cCCc....', '...cCCc..cCCc..cCCc...', '...ccc...cccc...ccc...'],
    ['.....g..g..g..g.......', '...g............g.....', '..g.....cccccc.....g..', '.......cCCCCCCc.......', '...g..cCkkkkkkCc..g...', '......cCkyyyykCc......', '...g..cCkyYYykCc..g...', '......cCkyyyykCc......', '......cCCkkkkCCc......', '....cccCCCCCCCCccc....', '..ccCCCCIIIIIICCCCcc..', '.cCCCcCIiiiiiiICcCCCc.', 'cCCc..CIiyyyyiIC..cCCc', 'cCCc..CIiyYYyiIC..cCCc', 'cCc...CIiyyyyiIC...cCc', 'wwc...CIiiiiiiIC...cww', 'w.w...CCIIIIIICC...w.w', '.....cCCCCCCCCCCc.....', '....cCCcCCCCCCcCCc....', '....cCc.cCCCCc.cCc....', '....cCc..cCCc..cCc....', '....ccc..cccc..ccc....'],
  ],
});
Object.assign(ENEMY_PAL, {
  husk: { i: '#7fb0dc', I: '#b8d8f2', k: '#22304c', e: '#7ff0ff', m: '#5f82b0', M: '#3a4a6c' }, wisp: { g: '#8a6a34', y: '#ffc85a', Y: '#fff8dc' },
  wolf: { W: '#c9d6ee', s: '#8fa4cc', S: '#6f86b4', a: '#8fa4cc', e: '#ff3b2a', w: '#3d3a52', k: '#22283c', t: '#ffffff', m: '#5a6f9c', M: '#2c3854' },
  gatekeeper: { a: '#d9c07a', A: '#56607e', k: '#10131f', e: '#7ff0ff', S: '#2c3450', I: '#8fc8f0', i: '#dcf2ff', g: '#ffe2a0', M: '#22283c' },
  choir: { k: '#15101f', c: '#3a2c58', W: '#efe8d8', w: '#cfc4b8', e: '#2a1838', o: '#0d0814', r: '#6a4f9c' },
  engine: { p: '#4a3a38', P: '#7a625a', b: '#3a2826', B: '#6f4f46', e: '#ffd98a', k: '#160c0c', f: '#e0541e', y: '#ffb03a', Y: '#fff3c4', M: '#22181a' },
  keeper: { g: '#e0ac4a', c: '#1f2744', C: '#445480', k: '#0c0f1c', y: '#ffcf70', Y: '#fffbe0', I: '#7fb8e4', i: '#cfeaff', w: '#e8dcc0' },
});
ENDLESS_POOL_STEPS.push([230, 'husk', 2], [250, 'wisp', 2]);

// ================================================================ bosses (their attacks LANCE, FISSURE, WALL and CAGE are in game.js, updateBoss)
Object.assign(PROJ_ART, {
  icicle: spr(['.i.', 'iIi', 'iIi', '.i.'], { i: '#8fd0f8', I: '#ffffff' }), rune: spr(['b.b', '.B.', 'b.b'], { b: '#7ff0ff', B: '#ffffff' }), scream: spr(['.r.', 'rRr', '.r.'], { r: '#a07aff', R: '#f4ecff' }),
  coal: spr(['.o.', 'oyo', '.o.'], { o: '#e0541e', y: '#fff0b0' }), star7: spr(['..g..', '.gYg.', 'gYYYg', '.gYg.', '..g..'], { g: '#e0ac4a', Y: '#fffbe0' }), lightbolt: spr(['.y..', 'yYYy', '.y..'], { y: '#ffd23f', Y: '#ffffff' }),
});
Object.assign(BOSSES, {
  wolf: { name: 'FROSTFANG', hp: 4600, spd: 44, dmg: 32, r: 15, sc: 2, attacks: ['charge', 'charge', 'volley', 'fissure', 'summon'], summon: ['husk', 'spiderling', 'spiderling'], col: '#9fd0ff', bullet: 'icicle' },
  gatekeeper: { name: 'THE GATEKEEPER', hp: 5200, spd: 24, dmg: 34, r: 16, sc: 2, attacks: ['wall', 'fissure', 'jump', 'ring', 'summon'], summon: ['husk', 'turret', 'husk'], col: '#7ff0ff', bullet: 'rune', heavy: 0.02 },
  choir: { name: 'THE CHOIR', hp: 5200, spd: 32, dmg: 34, r: 15, sc: 2, attacks: ['spiral', 'cage', 'warp', 'lance', 'summon'], summon: ['wisp', 'wisp', 'drone'], col: '#b89aff', bullet: 'scream' },
  engine: { name: 'THE FIRST ENGINE', hp: 6200, spd: 22, dmg: 36, r: 18, sc: 2, attacks: ['breath', 'missiles', 'fissure', 'summon', 'ring', 'lance'], summon: ['bolt', 'boom', 'tank', 'saw'], col: '#ff8a2a', bullet: 'coal', heavy: 0.02 },
  keeper: { name: 'THE KEEPER', hp: 9500, spd: 28, dmg: 38, r: 20, sc: 2, attacks: ['lance', 'wall', 'spiral', 'cage', 'fissure', 'warp', 'ring', 'summon'], summon: ['husk', 'wisp', 'bolt', 'husk'], col: '#ffd98a', bullet: 'star7', final: true, last: true, heavy: 0.01 },
});
BOSS_ORDER.push('wolf', 'gatekeeper', 'choir', 'engine', 'keeper');
// the older machines have learned a few things too
BOSSES.honk.attacks.push('lance'); BOSSES.ultra.attacks.push('lance'); BOSSES.golem.attacks.push('fissure'); BOSSES.clank.attacks.push('fissure'); BOSSES.rex.attacks.push('fissure'); BOSSES.ticktock.attacks.push('cage');
BOSSES.angler.attacks.push('cage'); BOSSES.kraken.attacks.push('wall'); BOSSES.virus.attacks.push('lance'); BOSSES.mecha.attacks.push('lance', 'cage');

// ================================================================ rewards (story only)
Object.assign(SKIN_PAL, {
  winterborn: { h: '#dfeaff', y: '#dfeaff', d: '#8fa8d8', w: '#ffffff', o: '#5a7ab8', f: '#5a7ab8', K: '#22d0ff', c: '#9fc8ff' },
  keeper: { h: '#2c3658', y: '#2c3658', d: '#1a2240', w: '#8fc4e8', o: '#e0ac4a', f: '#e0ac4a', K: '#ffe9a0', c: '#ffcf70' },
  nightfall: { h: '#14101f', y: '#14101f', d: '#0a0812', w: '#3a1420', o: '#c8321e', f: '#c8321e', K: '#ff3b2a', c: '#5a1420' },
});
Object.assign(SKIN_FX, { keeper: 'glow', nightfall: 'lava' });
Object.assign(HAT_ART, { hood: hat({ rows: ['...ggggg..', '..gGGGGGg.', '.gGGGGGGGg', '.gGG...GGg', '.gG.....Gg'], x: 1, y: 3 }, { g: '#3a4a38', G: '#5a6e50' }) });
HAT_MOTION.hood = { amp: 0.2, sp: 2 }; HAT_SPARK.hood = ['#8fa880', '#c9d8b8'];
HALO_FX.aurora = ({ x, y, sc, t, layer, rx, ry }) => { // a slow ribbon of northern light
  for (let i = 0; i < 22; i++) { const a = t * 0.8 + i / 22 * TAU, front = Math.sin(a) > 0; if ((layer === 'front') !== front) continue; const h = 2 + Math.sin(t * 3 + i * 0.7) * 1.5; ctx.fillStyle = ['#4affc0', '#5ad0ff', '#8f8aff', '#c06bff'][Math.floor(i / 22 * 4 + t) % 4]; ctx.globalAlpha *= 0.75; ctx.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry - h * sc), sc, Math.max(1, Math.round(h * sc))); ctx.globalAlpha /= 0.75; }
};
GUN_ART.lastlight = spr(['...y....', '.gyYyggg', 'ggYYYyyG', '.gyYygg.', 'gg.y....'], { g: '#c8923a', G: '#fff3c4', y: '#ffd23f', Y: '#fffbe0' });
WEAPONS.lastlight = { cd: 0.5, dmg: 21, n: 1, spread: 0.3, speed: 200, life: 1.3, r: 2, kb: 40, range: 170, aoe: 24, col: '#ffd98a' };
SHOT_KIND.lastlight = 'light'; SHOT_EXTRA.light = { art: 'lightbolt', home: true, boom: true, cols: ['#ffd23f', '#fffbe0', '#c8923a'] };
SHOOT_SFX.lastlight = p => { tone(660 * p, 0.25, 'sine', 0.05, 990); tone(990 * p, 0.3, 'triangle', 0.03, 1320, atime(0.04)); };
COSMETICS.hat.push({ id: 'hood', name: 'RANGER HOOD', rarity: 'epic', story: 31 });
COSMETICS.halo.push({ id: 'aurora', name: 'AURORA', rarity: 'legendary', story: 32 });
COSMETICS.skin.push({ id: 'winterborn', name: 'WINTERBORN', rarity: 'legendary', story: 33 }, { id: 'keeper', name: 'THE KEEPER', rarity: 'legendary', story: 35 }, { id: 'nightfall', name: 'NIGHTFALL', rarity: 'legendary', story: 35, nightmare: true });
COSMETICS.weapon.push({ id: 'lastlight', name: 'LAST LIGHT', rarity: 'legendary', story: 34, desc: "A SPARK OF DAISY'S VOICE. IT FINDS ITS OWN WAY" });

// ================================================================ levels 31-35
LEVELS.push(
  { n: 31, name: 'THE BROKEN ROAD', world: 'tundra', time: 150, diff: 8.2, boss: 'wolf', reward: 'hood', rewardCat: 'hat', pool: { husk: 5, bolt: 6, spiderling: 4, saw: 2, wisp: 1 } },
  { n: 32, name: 'THE FROZEN GATE', world: 'icegate', time: 150, diff: 8.4, boss: 'gatekeeper', reward: 'aurora', rewardCat: 'halo', pool: { husk: 6, turret: 2, bolt: 5, tank: 2, wisp: 2 } },
  { n: 33, name: 'THE ARCHIVE', world: 'archive', time: 155, diff: 8.6, boss: 'choir', reward: 'winterborn', rewardCat: 'skin', pool: { wisp: 6, drone: 3, bolt: 5, spiderling: 4, husk: 2 } },
  { n: 34, name: 'THE HEART OF WINTER', world: 'heart', time: 160, diff: 8.8, boss: 'engine', reward: 'lastlight', pool: { bolt: 6, boom: 4, tank: 3, saw: 4, husk: 3, turret: 1 } },
  { n: 35, name: 'THE LAST SIGNAL', world: 'signal', time: 165, diff: 9.2, boss: 'keeper', reward: 'keeper', rewardCat: 'skin', pool: { husk: 5, wisp: 5, bolt: 5, tank: 2, saw: 3, drone: 2 } },
);
CHAPTERS.push({ n: 7, from: 31, to: 35, title: '', sea: 'icegate', isle: ['#6f97c0', '#cfe6fa'], intro: 'intro7', ending: 'ending7' });
ENDING_PAY.ending7 = 6000;

// ================================================================ faces for the dialog box
PORTRAITS.keeper = PORTRAITS.unknown = (x, y, t) => { ctx.fillStyle = '#0c0f1c'; ctx.fillRect(x + 1, y + 1, 28, 28); drawSprX(enemySprite('keeper', 0, null), x + 15, y + 46, { sc: 2, ay: 1 }); glow(x + 15, y + 13, 20, '#ffd98a', 0.5 + 0.15 * Math.sin(t * 2)); };
PORTRAITS.elder = (x, y, t, bob) => drawDuck(x + 15, y + 40 - bob, { skin: 'mallard', facing: 'down', sc: 3, blink: true, t });
addPhrases([
  ['HUSK', 'HÜLLE', 'ОСТОВ'], ['WISP', 'IRRLICHT', 'ОГОНЁК'], ['RANGER HOOD', 'WALDLÄUFERKAPUZE', 'КАПЮШОН СЛЕДОПЫТА'], ['AURORA', 'POLARLICHT', 'СИЯНИЕ'], ['WINTERBORN', 'WINTERGEBOREN', 'ЗИМОРОЖДЁННЫЙ'], ['NIGHTFALL', 'NACHTFALL', 'СУМРАК'],
  ['LAST LIGHT', 'LETZTES LICHT', 'ПОСЛЕДНИЙ СВЕТ'], ["A SPARK OF DAISY'S VOICE. IT FINDS ITS OWN WAY", 'EIN FUNKE VON DAISYS STIMME. ER FINDET SEINEN WEG', 'ИСКРА ГОЛОСА ДЕЙЗИ. ОНА САМА НАХОДИТ ПУТЬ'],
]);
