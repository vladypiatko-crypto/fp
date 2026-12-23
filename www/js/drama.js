'use strict';
/* QUACK ATTACK! — drama: how a level opens, how a boss arrives and how it dies, the difficulty, and the WHAT'S NEW page.
 * Everything a friend's device needs is derived from what the host already sends (bossIntro, fx), so it looks the same online. */

// ================================================================ difficulty (story)
// hp / dmg: of the robots, rate: how many come, coin: what a run pays
const HARD = [
  { name: 'NORMAL', col: '#4b3a92', mark: '#c98a4a', hp: 1, dmg: 1, rate: 1, coin: 1 },
  { name: 'HARD', col: '#a8501c', mark: '#d5dbe6', hp: 1.5, dmg: 1.35, rate: 1.2, coin: 1.5 },
  { name: 'NIGHTMARE', col: '#8f1a2a', mark: '#ff4a3a', hp: 2.3, dmg: 1.8, rate: 1.4, coin: 2.5 },
];
const cleanHard = h => (Number.isInteger(h) && h >= 0 && h < HARD.length ? h : 0);
const medalOf = n => (Save.data.story.medal && Save.data.story.medal[n]) || (Save.data.story.cleared[n] ? 1 : 0); // 0: not beaten, 1..3: beaten on normal, hard, nightmare
// a story level was won: remember on what, and hand out the nightmare reward
function winMedal(res) {
  const st = Save.data.story, n = R.level.n; if (!st.medal) st.medal = {};
  if (R.hard + 1 > medalOf(n) || !st.medal[n]) st.medal[n] = Math.max(medalOf(n), R.hard + 1);
  const c = HARD[R.hard].coin; if (c > 1) res.bonus = Math.round((res.bonus + res.coins) * c - res.coins);
  if (R.hard === 2 && n === 35 && Save.unlock('skin', 'nightfall')) showToast('NEW SKIN: NIGHTFALL', false);
}

// ================================================================ the level card
function drawLevelCard() {
  const c = R.card; if (!c || c.t > 3.6 || R.viewPids.some(i => picking(R.players[i]))) return; // cards to pick come first
  const t = c.t, k = Ease.outCubic(clamp(t / 0.5, 0, 1)) * (1 - Ease.inCubic(clamp((t - 3) / 0.6, 0, 1))), out = clamp((t - 2.7) / 0.5, 0, 1);
  letterbox(k, Math.round(H * 0.13));
  ctx.globalAlpha = 0.35 * k; const g = ctx.createLinearGradient(0, H * 0.24, 0, H * 0.56); g.addColorStop(0, 'rgba(5,4,10,0)'); g.addColorStop(0.5, 'rgba(5,4,10,1)'); g.addColorStop(1, 'rgba(5,4,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.24, W, H * 0.32); ctx.globalAlpha = 1;
  spaced(c.small, W / 2, H * 0.31, clamp((t - 0.3) / 0.6, 0, 1), '#e0a04a', 1, 4, out);
  const w = textW(c.big), sc = clamp(Math.floor((W - 40) / (w + c.big.length * 1.5)), 1, 3); spaced(c.big, W / 2, H * 0.37, clamp((t - 0.5) / 0.8, 0, 1), '#fff6e0', sc, sc * 2, out);
  const l = Math.round(W * 0.2 * Ease.outCubic(clamp((t - 0.7) / 0.8, 0, 1)) * (1 - out)); ctx.fillStyle = '#e0a04a'; ctx.fillRect(Math.round(W / 2 - l), Math.round(H * 0.37 + sc * 5 + 7), l * 2, 1);
  if (c.sub) { ctx.globalAlpha = clamp((t - 1.1) / 0.5, 0, 1) * (1 - out); text(c.sub, W / 2, Math.round(H * 0.37 + sc * 5 + 13), c.subCol || '#c9c2dc', 1, 1); ctx.globalAlpha = 1; }
}
function openLevel() { // called when a run starts, on every device
  const ch = R.level && !R.level.event ? CHAPTERS[chapterOf(R.level.n) - 1] : null, h = HARD[R.hard];
  R.card = R.level
    ? { t: 0, small: R.level.event ? 'EVENT' : ch.title, big: R.level.name, sub: R.hard ? h.name : 'SURVIVE UNTIL THE BOSS ARRIVES', subCol: R.hard ? h.mark : null }
    : { t: 0, small: R.rush ? 'BOSS RUSH' : 'ENDLESS', big: arenaName(R.world), sub: 'SURVIVE' };
  sfx.whoosh(0.8); tone(NOTE(45), 2.5, 'sine', 0.12, 0, 0, AU.hall); tone(NOTE(57), 2.2, 'triangle', 0.05, 0, atime(0.3), AU.hall);
}

// ================================================================ a boss arrives
const CINE_LEN = 2.9, CINE_RUSH = 1.7;
const cineLen = () => (R.rush ? CINE_RUSH : CINE_LEN);
// is the camera on the boss right now? (works on every device: only needs bossIntro and the boss)
const bossCam = () => (R.bossIntro && R.bossIntro.t < cineLen() - 0.45 && R.boss && !R.boss.dead ? R.boss : null);
const inCine = () => !!(R.bossIntro && R.bossIntro.t < cineLen() && R.boss && !R.boss.dead);
// the world holds its breath while it drops out of the sky (offline, or on the host)
function cineTick(dt) {
  const b = R.boss, i = R.bossIntro, before = i.t, q = R.rush ? 0.6 : 1; i.t += dt;
  const fall0 = 0.45 * q, land = 0.75 * q;
  b.spawnT = 0; b.anim += dt * 0.5; b.z = i.t < fall0 ? 220 : i.t < land ? 220 * (1 - Math.pow((i.t - fall0) / (land - fall0), 2)) : 0;
  if (before < fall0 && i.t >= fall0) sfx.whoosh(0.4);
  if (before < land && i.t >= land) { // touchdown
    b.z = 0; sfx.slam(); shakeAt(b.x, b.y, 11); for (const v of R.views) v.shake = Math.max(v.shake, 9);
    R.fx.push({ k: 'ring', x: b.x, y: b.y + 8, r: 80, t: 0, dur: 0.5, col: hexCol(b.d.col) }, { k: 'ring', x: b.x, y: b.y + 8, r: 46, t: -0.08, dur: 0.4, col: '#fff3c4' });
    burst(b.x, b.y + 12, ['#8f8578', '#c9b89a', '#5a5248'], 34, 130, 0.8, 2); debris(b.x, b.y + 8, 8, 110);
    for (const e of R.enemies) if (!e.boss && !e.dead) { const d = Math.sqrt(d2(e.x, e.y, b.x, b.y)) || 1; if (d < 90) { e.kx += (e.x - b.x) / d * 260; e.ky += (e.y - b.y) / d * 260; } }
  }
  if (before < 1.05 * q && i.t >= 1.05 * q) { sfx.roar(b.d.final ? 0.62 : 0.85); for (const v of R.views) v.shake = Math.max(v.shake, 6); R.fx.push({ k: 'ring', x: b.x, y: b.y - 8, r: 130, t: 0, dur: 0.8, col: '#ffffff' }); }
  for (const p of R.players) p.iframes = Math.max(p.iframes, 0.8);
  for (const f of R.fx) f.t += dt; R.fx = R.fx.filter(f => f.t < f.dur);
  R.tickCosmetics(dt); updateParticles(dt); R.updateCameras(dt); R.netPump(dt);
  if (i.t >= cineLen()) b.bt = 0.9;
}
// bars, name and epitaph (over everything)
function drawBossCard() {
  if (!R.bossIntro || !R.boss) return;
  const t = R.bossIntro.t, len = cineLen(); if (t > len) return;
  const q = R.rush ? 0.6 : 1, k = Ease.outCubic(clamp(t / 0.35, 0, 1)) * (1 - Ease.inCubic(clamp((t - len + 0.4) / 0.4, 0, 1))), a = clamp((t - 1.05 * q) / 0.25, 0, 1), out = clamp((t - len + 0.45) / 0.3, 0, 1), d = BOSSES[R.boss.type] || R.boss.d, col = hexCol(d.col);
  letterbox(k, Math.round(H * 0.14));
  if (a <= 0 || out >= 1) return;
  const y = Math.round(H * (H > W ? 0.66 : 0.68)), name = tr(d.name), w = textW(RAW + name), sc = clamp(Math.floor((W - 24) / (w + name.length)), 1, 4), slide = Math.round((1 - Ease.outCubic(a)) * 40);
  ctx.globalAlpha = 0.78 * a * (1 - out); ctx.fillStyle = '#07050d'; ctx.fillRect(0, y - 7, W, sc * 5 + 26); ctx.globalAlpha = a * (1 - out); ctx.fillStyle = col; ctx.fillRect(0, y - 8, Math.round(W * Ease.outCubic(a)), 1); ctx.fillRect(Math.round(W * (1 - Ease.outCubic(a))), y + sc * 5 + 19, W, 1); ctx.globalAlpha = 1;
  const gl = t < 1.05 * q + 0.12; if (gl) fadeTo('#ffffff', 0.35 * (1 - (t - 1.05 * q) / 0.12));
  ctx.globalAlpha = 1 - out; spaced(RAW + name, W / 2 - slide, y, 1, gl ? '#ffffff' : '#fff3dc', sc, sc); if (d.epithet) spaced(d.epithet, W / 2 + slide, y + sc * 5 + 8, clamp((t - 1.3 * q) / 0.4, 0, 1), col, 1, 1); ctx.globalAlpha = 1;
}

// ================================================================ and a boss dies
// light breaks out of the wreck for a second before it goes up (drawn from one fx entry, so friends see it too)
function bossDies(e) {
  R.fx.push({ k: 'bossdie', x: Math.round(e.x), y: Math.round(e.y), r: e.r, type: e.type, flip: e.flip, t: 0, dur: 1.15, col: hexCol(e.d.col) }); sfx.roar(0.5); sfx.charge();
  for (let i = 0; i < 5; i++) R.fx.push({ k: 'boom', x: e.x + rand(-22, 22), y: e.y + rand(-22, 14), r: rand(8, 15), t: -0.1 - i * 0.19, dur: 0.4 });
  R.fx.push({ k: 'boom', x: e.x, y: e.y - 6, r: 46, t: -1.1, dur: 0.6 }, { k: 'ring', x: e.x, y: e.y, r: 150, t: -1.1, dur: 0.7, col: '#fff3c4' });
}
function drawBossDie(f) {
  const k = f.t / f.dur, s = enemySprite(f.type, 0, null), j = 1 + k * 3, x = f.x + rand(-j, j), y = f.y + s.h;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const on = clamp((k - i * 0.075) / 0.2, 0, 1); if (on <= 0) continue; const a = hash1(i + f.x) * TAU + f.t * (i % 2 ? 0.5 : -0.4), w = 0.05 + hash1(i + 4) * 0.07, l = (50 + hash1(i + 8) * 90) * on; ctx.globalAlpha = 0.5 * on; ctx.fillStyle = i % 2 ? '#fff3c4' : f.col; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a - w) * l, f.y + Math.sin(a - w) * l); ctx.lineTo(f.x + Math.cos(a + w) * l, f.y + Math.sin(a + w) * l); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  drawSprX(s, x, y, { sc: 2, ay: 1, flip: f.flip, white: k > 0.75 || (f.t * 16 | 0) % 2 === 0 }); glow(f.x, f.y, 40 + k * 60, '#fff0c0', 0.3 + k * 0.6);
}

// ================================================================ what's new
const NEWS_VERSION = 4;
class WhatsNewScene {
  constructor() { this.T = 0; this.ui = new UI(); this.page = 0; }
  update(dt) {
    this.T += dt; const acts = Input.menu();
    if (acts.back) { this.close(); return; }
    this.ui.update(dt, this.T > 0.4 ? acts : null);
  }
  close() { Save.data.whatsNew = NEWS_VERSION; Save.write(); sfx.uiBack(); Scenes.pop(); }
  draw() {
    const under = Scenes.stack[Scenes.stack.length - 2]; if (under) under.draw();
    this.ui.begin(); fadeTo('#05040a', 0.8 * clamp(this.T / 0.3, 0, 1));
    const k = Ease.outCubic(clamp(this.T / 0.5, 0, 1)), pw = Math.min(W - 14, 330), rows = NEWS_ROWS, rh = H > W ? 24 : 18, ph = 52 + rows.length * rh, px0 = Math.floor(W / 2 - pw / 2), py = Math.floor(H / 2 - ph / 2 + (1 - k) * 24);
    panel(px0, py, pw, ph, '#120e1c', '#c8923a', '#2a2140');
    spaced('FULL ARSENAL', W / 2, py + 8, clamp((this.T - 0.2) / 0.6, 0, 1), '#ffd98a', pw > 260 ? 2 : 1, 3); text(fmt('UPDATE {0} IS HERE', GAME_VERSION), W / 2, py + 22, '#a89fc0', 1, 1);
    rows.forEach(([icon, title, sub], i) => {
      const a = clamp((this.T - 0.4 - i * 0.12) / 0.3, 0, 1), y = py + 33 + i * rh; if (a <= 0) return; ctx.globalAlpha = a;
      icon(px0 + 17, y + 6, this.T); text(title, px0 + 32, y, '#fff3dc', 1, 0); wrapText(sub, pw - 40).slice(0, 2).forEach((l, j) => text(l, px0 + 32, y + 8 + j * 7, '#8f88a6', 1, 0, null)); ctx.globalAlpha = 1;
    });
    drawButton(this.ui, 'go', Math.floor(W / 2 - 86), py + ph - 18, 82, 14, "LET'S GO", { def: true, col: '#8a4a1c', on: () => this.close() });
    drawButton(this.ui, 'watch', Math.floor(W / 2 + 4), py + ph - 18, 82, 14, 'WATCH THE INTRO', { on: () => { this.close(); watchIntro(); } });
  }
}
function watchIntro() { Trans.go(() => Scenes.set(new OpeningScene(() => Scenes.set(new TitleScene(false))))); }
const NEWS_ROWS = [
  [(x, y) => drawSprX(GUN_ART.plasma, x, y, { ax: 0.5, sx: 2, sy: 2 }), '10 NEW WEAPONS', 'STORY LEVELS GIVE A WEAPON ON TOP. ALREADY BEATEN? IT IS IN YOUR LOCKER'],
  [(x, y) => { for (const [i, c] of ['#5ec8ff', '#ff6fae', '#ff9d3b'].entries()) { ctx.fillStyle = OUT; ctx.fillRect(x - 9 + i * 5, y - 6 + (i === 1 ? -1 : 0), 8, 12); ctx.fillStyle = c; ctx.fillRect(x - 8 + i * 5, y - 5 + (i === 1 ? -1 : 0), 6, 10); } }, '14 NEW CARDS', 'SOME ONLY COME EARLY, AND MASTER CARDS ONLY LATE IN A RUN'],
  [(x, y) => drawSprX(PROJ_ART.duckling, x, y, { sx: 2, sy: 2 }), 'DUCKLINGS, STARS AND MINES', 'THREE NEW POWER-UPS, EACH WITH AN OVERCHARGE'],
  [(x, y) => { for (let i = 0; i < 3; i++) { ctx.fillStyle = '#51cf66'; ctx.fillRect(x - 7 + i * 5, y + 3 - i * 4, 4, 4 + i * 4); } }, 'ONLINE WITHOUT THE LAG', 'EVERYTHING MOVES SMOOTHLY, AND SIGNAL BARS SHOW YOUR CONNECTION'],
  [(x, y, T) => { for (let i = 2; i >= 0; i--) { ctx.globalAlpha = [1, 0.5, 0.25][i]; drawSprX(PROJ_ART.duckling, x + 4 - i * 5, y, { sx: 1.6, sy: 1.6 }); } ctx.globalAlpha = 1; }, 'DASHING WORKS ONLINE', 'YOUR DASH IS NEVER PULLED BACK ANY MORE'],
];
function showWhatsNew() { // once, on the title screen, for players who have been here before
  const top = Scenes.top();
  if (top instanceof TitleScene && !Trans.busy() && top.t > 1.5 && Math.floor(top.t) !== top.giftT) { top.giftT = Math.floor(top.t); arsenalGifts(); } // new weapons for levels beaten before
  if (Trans.busy() || !(top instanceof TitleScene) || top.modal || top.t < 2.6 || Save.data.whatsNew === NEWS_VERSION) return;
  if (!Save.data.introSeen && Save.data.story.reached <= 1) { Save.data.whatsNew = NEWS_VERSION; return; }
  Scenes.push(new WhatsNewScene());
}
addPhrases([
  ['FULL ARSENAL', 'VOLLES ARSENAL', 'ПОЛНЫЙ АРСЕНАЛ'], ['10 NEW WEAPONS', '10 NEUE WAFFEN', '10 НОВЫХ ОРУЖИЙ'], ['STORY LEVELS GIVE A WEAPON ON TOP. ALREADY BEATEN? IT IS IN YOUR LOCKER', 'STORY-LEVEL GEBEN EXTRA-WAFFEN. SCHON GESCHAFFT? SIE LIEGT IM SPIND', 'УРОВНИ ДАЮТ ЕЩЁ И ОРУЖИЕ. УЖЕ ПРОЙДЕНЫ? ОНО В ШКАФЧИКЕ'],
  ['14 NEW CARDS', '14 NEUE KARTEN', '14 НОВЫХ КАРТ'], ['SOME ONLY COME EARLY, AND MASTER CARDS ONLY LATE IN A RUN', 'MANCHE KOMMEN NUR FRÜH, MEISTERKARTEN NUR SPÄT IN EINER RUNDE', 'ОДНИ ТОЛЬКО В НАЧАЛЕ, А КАРТЫ МАСТЕРА ТОЛЬКО В КОНЦЕ'],
  ['DUCKLINGS, STARS AND MINES', 'KÜKEN, STERNE UND MINEN', 'УТЯТА, ЗВЁЗДЫ И МИНЫ'], ['THREE NEW POWER-UPS, EACH WITH AN OVERCHARGE', 'DREI NEUE POWER-UPS, JEDES MIT ÜBERLADUNG', 'ТРИ НОВЫХ УСИЛЕНИЯ, У КАЖДОГО ЕСТЬ ПЕРЕГРУЗКА'],
  ['ONLINE WITHOUT THE LAG', 'ONLINE OHNE RUCKELN', 'ОНЛАЙН БЕЗ ЛАГОВ'], ['EVERYTHING MOVES SMOOTHLY, AND SIGNAL BARS SHOW YOUR CONNECTION', 'ALLES LÄUFT FLÜSSIG, UND BALKEN ZEIGEN DEINE VERBINDUNG', 'ВСЁ ДВИЖЕТСЯ ПЛАВНО, А ПОЛОСКИ ПОКАЗЫВАЮТ СВЯЗЬ'],
  ['DASHING WORKS ONLINE', 'SPRINTEN KLAPPT ONLINE', 'РЫВОК РАБОТАЕТ ОНЛАЙН'], ['YOUR DASH IS NEVER PULLED BACK ANY MORE', 'DEIN SPRINT WIRD NIE MEHR ZURÜCKGEZOGEN', 'РЫВОК БОЛЬШЕ НЕ ОТБРАСЫВАЕТ НАЗАД'],
  ['NORMAL', 'NORMAL', 'НОРМА'], ['HARD', 'SCHWER', 'СЛОЖНО'], ['NIGHTMARE', 'ALBTRAUM', 'КОШМАР'], ['NEW SKIN: NIGHTFALL', 'NEUER SKIN: NACHTFALL', 'НОВЫЙ СКИН: СУМРАК'], ['FINISH THE STORY ON NIGHTMARE TO GET IT', 'BEENDE DIE GESCHICHTE AUF ALBTRAUM', 'ПРОЙДИ ИСТОРИЮ НА КОШМАРЕ'],
  ['EVENT', 'EVENT', 'ИВЕНТ'], ['SURVIVE', 'ÜBERLEBE', 'ВЫЖИВИ'], ['UPDATE {0} IS HERE', 'UPDATE {0} IST DA', 'ОБНОВЛЕНИЕ {0} УЖЕ ЗДЕСЬ'], ["LET'S GO", "LOS GEHT'S", 'ВПЕРЁД'], ['WATCH THE INTRO', 'INTRO ANSEHEN', 'СМОТРЕТЬ ИНТРО'],
  ['SILENT NIGHT', 'STILLE NACHT', 'ТИХАЯ НОЧЬ'], ['CHRISTMAS AT THE POND', 'WEIHNACHTEN AM TEICH', 'РОЖДЕСТВО НА ПРУДУ'], ['THE CHRISTMAS LEVEL, CHEST AND PRESENTS ARE BACK, UNTIL JANUARY 6', 'WEIHNACHTSLEVEL, TRUHE UND GESCHENKE SIND ZURÜCK, BIS 6. JANUAR', 'УРОВЕНЬ, СУНДУК И ПОДАРКИ СНОВА ЗДЕСЬ, ДО 6 ЯНВАРЯ'],
  ['REAL SOUNDS', 'ECHTE TÖNE', 'НАСТОЯЩИЕ ЗВУКИ'], ['REAL RECORDINGS, AN ORCHESTRA, AND EVERY WORLD CAN BE HEARD', 'ECHTE AUFNAHMEN, EIN ORCHESTER, UND JEDE WELT IST ZU HÖREN', 'НАСТОЯЩИЕ ЗАПИСИ, ОРКЕСТР, И КАЖДЫЙ МИР ЗВУЧИТ'],
  ['A NEW MAIN MENU', 'EIN NEUES HAUPTMENÜ', 'НОВОЕ ГЛАВНОЕ МЕНЮ'], ['BIGGER BUTTONS, AND ONE TAP TAKES YOU BACK INTO THE STORY', 'GRÖSSERE KNÖPFE, UND EIN TIPP BRINGT DICH ZURÜCK IN DIE GESCHICHTE', 'КНОПКИ БОЛЬШЕ, И ОДНО КАСАНИЕ ВЕРНЁТ ТЕБЯ В ИСТОРИЮ'],
  ['SMOOTHER ON PHONES', 'FLÜSSIGER AUF HANDYS', 'ПЛАВНЕЕ НА ТЕЛЕФОНАХ'], ['LESS WORK FOR YOUR PHONE, AND A BATTERY SAVER IN THE SETTINGS', 'WENIGER ARBEIT FÜR DEIN HANDY, UND AKKU SPAREN IN DEN EINSTELLUNGEN', 'МЕНЬШЕ НАГРУЗКИ, А В НАСТРОЙКАХ ЕСТЬ ЭКОНОМИЯ БАТАРЕИ'],
  ['EASIER TO READ', 'BESSER ZU LESEN', 'ЛЕГЧЕ ЧИТАТЬ'], ["CLEARER LETTERS, AND YOU TYPE WITH YOUR PHONE'S OWN KEYBOARD", 'KLARERE BUCHSTABEN, UND DU TIPPST MIT DER TASTATUR DEINES HANDYS', 'ЧЁТКИЕ БУКВЫ, А ПЕЧАТАЕШЬ НА КЛАВИАТУРЕ ТЕЛЕФОНА'],
  ['HARDENED', 'ABGEHÄRTET', 'ЗАКАЛЁННЫЙ'], ['BEAT 10 LEVELS ON HARD OR NIGHTMARE', 'SCHAFFE 10 LEVEL AUF SCHWER ODER ALBTRAUM', 'ПРОЙДИ 10 УРОВНЕЙ НА СЛОЖНО ИЛИ КОШМАРЕ'], ['NO DAWN', 'KEIN MORGEN', 'БЕЗ РАССВЕТА'], ['BEAT 10 LEVELS ON NIGHTMARE', 'SCHAFFE 10 LEVEL AUF ALBTRAUM', 'ПРОЙДИ 10 УРОВНЕЙ НА КОШМАРЕ'],
  ['> INTRO', '> INTRO', '> ИНТРО'], ['> ENDING', '> ENDE', '> ФИНАЛ'],
  ['VISUAL EFFECTS', 'GRAFIKEFFEKTE', 'ГРАФИКА'], ['{0} IS GONE', '{0} IST GEFALLEN', '{0}: КОНЕЦ'],
]);
