'use strict';
/* QUACK ATTACK! — the main menu and the settings.
 * In the middle: carry on with the story, endless and online. Down the sides, where thumbs are: everything else.
 * The settings page is shared by the title screen and the pause menu. */

// ================================================================ bigger icons for the tiles
Object.assign(MENU_ICON, {
  tLocker: spr(['.mmmmmmmm.', 'mllllkllllm', 'mlmmlklmmlm', 'mllllkllllm', 'mlllykyLllm', 'mllllkllllm', 'mlmmlklmmlm', 'mllllkllllm', 'mmmmmmmmmmm', '.kk.....kk.'].map(r => r.slice(0, 11)), { m: '#6d5a48', l: '#a8845c', L: '#a8845c', k: '#3a2a20', y: '#ffd23f' }),
  tShop: spr(['rrwwrrwwrr', 'rrwwrrwwrr', 'rrwwrrwwrr', '.r.ww.rw..', '.bbbbbbbb.', '.bkkbyyyb.', '.bkkbyyyb.', '.bkkbbbbb.', '.bkkbbbbb.'], { r: '#d8383a', w: '#fff3dc', b: '#a0642d', k: '#4a2a14', y: '#ffe08a' }),
  tQuests: spr(['.wwwwwww..', 'wWwwwwwwW.', 'w.wkkkkw..', '..wwwwww..', '..wkkkkw..', '..wwwwww..', '..wkkkrr..', '.wwwwwrRr.', 'WwwwwwWrr.', '.WWWWWWW..'], { w: '#f4e3bd', W: '#cfae78', k: '#8a6a48', r: '#d8383a', R: '#ff8a7a' }),
  tRush: spr(['..wwwwww..', '.wwwwwwww.', 'wwwwwwwwww', 'wkkwwwwkkw', 'wkrkwwkrkw', 'wwkkwwkkww', '.wwwkkwww.', '..wwwwww..', '..wkwkww..', '..wwwwww..'], { w: '#efe3d0', k: '#2a1220', r: '#ff4a2a' }),
  tPvp: spr(['ss......ss', 'sSs....sSs', '.sSs..sSs.', '..sSssSs..', '...sSSs...', '...sSSs...', 'g.gsSsSg.g', '.gg....gg.', '.bgg..ggb.', 'b..g..g..b'], { s: '#dfe6f2', S: '#9aa6bd', g: '#ffd23f', b: '#8a4a22' }),
  tNews: spr(['wwwwwwwww.', 'wkkkkkkww.', 'wwwwwwwwww', 'wbbbwkkwWw', 'wbbbwwwwWw', 'wbbbwkkwWw', 'wwwwwwwwWw', 'wkkkkkkwWw', 'wwwwwwwwww'], { w: '#f2ead8', k: '#7d7488', b: '#5a86b8', W: '#b8ac98' }),
});

// a square button: a picture with its name underneath. o: { icon | art(x, y), col, on, badge, isNew, glow, sub, def }
function drawTile(ui, id, x, y, w, h, label, o) {
  const f = ui.isFocus(id), dn = ui.isDown(id), p = ui.pulseOf(id); x = Math.round(x); y = Math.round(y) + (dn ? 1 : 0);
  const col = o.col;
  if (o.glow) { const g = 0.5 + 0.5 * Math.sin(o.t * 3); ctx.globalAlpha = 0.25 + g * 0.35; ctx.fillStyle = o.glow; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.globalAlpha = 1; }
  if (!dn) { ctx.fillStyle = 'rgba(8,5,16,0.5)'; ctx.fillRect(x + 1, y + h, w - 2, 2); }
  ctx.fillStyle = f ? C.gold : o.glow || OUT; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = shade(col, f ? 0 : -0.35); ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = shade(col, f ? 0.16 : -0.12); ctx.fillRect(x + 1, y + 1, w - 2, h - 13); // the lighter part behind the picture
  ctx.fillStyle = shade(col, 0.4); ctx.fillRect(x + 2, y + 1, w - 4, 1);
  if (p > 0) { ctx.globalAlpha = p * 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = 1; }
  const iy = y + Math.round((h - 11) / 2) + 1 - (f ? 1 : 0);
  if (o.art) o.art(x + w / 2, iy); else drawSpr(o.icon, x + w / 2, iy);
  text(label, x + w / 2, y + h - 9, o.tcol || C.white, 1, 1, 'shadow', shade(col, -0.7));
  if (o.sub) { const tw = textW(o.sub) + 6; panel(x + w / 2 - tw / 2, y - 5, tw, 9, C.gold, OUT, null, false); text(o.sub, x + w / 2, y - 3, OUT, 1, 1, null); }
  if (o.badge) { pcirc(x + w - 3, y + 2, 5, C.red); text(String(o.badge), x + w - 3, y, C.white, 1, 1, null); }
  if (o.isNew) drawNewTag(x + w - 9, y + 1, o.t);
  ui.add(id, x, y, w, h, o.on, { def: o.def });
}
// a wide button with a picture, a big word and a line of small print
function drawWide(ui, id, x, y, w, h, label, sub, o) {
  drawButton(ui, id, x, y, w, h, '', { on: o.on, col: o.col, def: o.def });
  const dn = ui.isDown(id), f = ui.isFocus(id), yy = Math.round(y) + (dn ? 1 : f ? -1 : 0), sc = o.sc || 1, ih = o.icon ? o.icon.h * (o.isc || 1) : 0, iw = o.icon ? o.icon.w * (o.isc || 1) : 0;
  const lw = textW(label, sc), sw = sub ? textW(sub) : 0, tw = Math.max(lw, sw), left = o.left ? x + 8 : Math.round(x + w / 2 - (tw + iw + (iw ? 6 : 0)) / 2);
  if (o.icon) drawSpr(o.icon, left + iw / 2, yy + (h - 2) / 2, false, false, o.isc || 1);
  const tx = left + iw + (iw ? 6 : 0), th = 5 * sc + (sub ? 8 : 0), ty = yy + Math.round((h - 2 - th) / 2);
  text(label, tx, ty, o.tcol || C.white, sc, 0, 'shadow', shade(o.col, -0.65));
  if (sub) text(sub, tx, ty + 5 * sc + 3, o.scol || shade(o.col, 0.62), 1, 0, 'shadow', shade(o.col, -0.65));
  return ih;
}

// the next story level to play (or null: all of them are done)
function nextLevel() { const n = Math.min(Save.data.story.reached, LEVELS.length); return Save.data.story.cleared[LEVELS.length] ? null : LEVELS[n - 1]; }

TitleScene.prototype.drawMenu = function (top) {
  const T = this.T, ui = this.modal ? new UI() : this.ui, go = f => () => Trans.go(f), tall = W < 300;
  const slide = i => Ease.outCubic(clamp((this.t - 1.25 - i * 0.06) / 0.35, 0, 1));
  // ---- the middle
  const TW = 50, TH = 32, cw = Math.min(196, W - (tall ? 20 : 2 * (TW + 12))), cx = Math.floor(W / 2 - cw / 2), np = Save.data.np === 2 ? 2 : 1;
  const lv = nextLevel(), fresh = Save.data.story.reached <= 1 && !Save.data.introSeen, h1 = 32, h2 = 24, npw = 34;
  let y = top;
  const drop = (y0, i) => y0 + Math.round((1 - slide(i)) * 40), k0 = slide(0);
  if (k0 > 0) {
    ctx.globalAlpha = k0;
    const sub = lv ? (fresh ? 'STORY MODE' : fmt('LEVEL {0}: {1}', lv.n, lv.name)) : 'THE STORY IS TOLD. PLAY IT AGAIN?', w1 = cw - npw - 4;
    const fits = textW(sub) <= w1 - 30 ? sub : lv ? fmt('LEVEL {0}', lv.n) : 'STORY MODE';
    drawWide(ui, 'story', cx, drop(y, 0), w1, h1, lv ? (fresh ? 'START' : 'CONTINUE') : 'STORY', fits, { icon: ICON.play, isc: 2, sc: 2, col: '#a8431c', scol: '#ffd9a8', def: true, left: true, on: () => this.start(np, 'story') });
    // how much of the story is done: a thin line along the bottom of the button
    const done = Object.keys(Save.data.story.cleared).length / LEVELS.length, by = drop(y, 0) + h1 - 6;
    ctx.fillStyle = 'rgba(20,8,8,0.55)'; ctx.fillRect(cx + 5, by, w1 - 10, 2); ctx.fillStyle = C.gold; ctx.fillRect(cx + 5, by, Math.round((w1 - 10) * Math.min(1, done)), 2);
    // one duck or two: remembered, so nobody has to answer it every time
    const nx = cx + cw - npw, ny = drop(y, 0), nid = 'np';
    drawButton(ui, nid, nx, ny, npw, h1, '', { col: np === 2 ? '#2f5f9f' : '#4a3a6a', on: () => { Save.data.np = np === 2 ? 1 : 2; Save.write(); sfx.quack(np === 2 ? 1 : 1.15); } });
    for (let d = 0; d < np; d++) { const lo = Save.data.loadout[d]; drawDuck(nx + npw / 2 + (np === 2 ? (d ? 7 : -7) : 0), ny + 20 + (ui.isDown(nid) ? 1 : 0), { skin: lo.skin, hat: lo.hat, facing: 'down', t: T, frame: 0, blink: T % 3.1 > 2.95 }); }
    text(np === 2 ? '2 DUCKS' : '1 DUCK', nx + npw / 2, ny + h1 - 10, C.white, 1, 1);
    ctx.globalAlpha = 1;
  }
  y += h1 + 5;
  const hw = Math.floor((cw - 5) / 2), best = Save.data.best['e' + np], k1 = slide(1), k2 = slide(2);
  if (k1 > 0) { ctx.globalAlpha = k1; drawWide(ui, 'endless', cx, drop(y, 1), hw, h2, 'ENDLESS', best ? fmt('BEST {0}', fmtTime(best)) : 'HOW LONG CAN YOU LAST?', { icon: textW('HOW LONG CAN YOU LAST?') + 24 < hw || best ? MENU_ICON.endless : null, col: '#1f5c7a', on: () => this.openModal('endless') }); ctx.globalAlpha = 1; }
  if (k2 > 0) {
    const x = cx + hw + 5, yy = drop(y, 2);
    if (!ONLINE_READY) drawWipButton(ui, 'online', x, yy, hw, h2, 'ONLINE', T, () => this.openModal('online'));
    else if (this.news && this.news.t < 1.1) { this.onlineXY = [x + hw / 2, yy + h2 / 2]; this.drawUnveil(x, yy, hw, h2, 'ONLINE'); }
    else { ctx.globalAlpha = k2; drawWide(ui, 'online', x, yy, hw, h2, 'ONLINE', 'WITH FRIENDS', { icon: MENU_ICON.online, col: '#1f6b3a', on: go(() => Scenes.set(new OnlineScene())) }); ctx.globalAlpha = 1; }
  }
  y += h2 + 6;
  // ---- the sides
  const evLv = runningEvents().filter(id => EVENTS[id].level), ev1 = evLv.length === 1 ? EVENTS[evLv[0]] : null, left1 = evLv.length === 1 ? eventDaysLeft(evLv[0]) : 0;
  const evTile = evLv.length ? ['event', ev1 ? ev1.short || ev1.name : 'EVENTS', { col: ev1 ? ev1.btn : '#6b2a6b', glow: ev1 ? ev1.col : '#c06bff', sub: left1 ? fmt('{0} DAYS', left1) : null, isNew: !left1,
    art: (x, yy) => { const s = ev1 && ev1.icon ? ev1.icon : EVENTS[evLv[Math.floor(T) % evLv.length]].icon || EVENTS[evLv[0]].hat; drawSprX(s, x, yy + 10, { ay: 1, sc: s.h > 9 ? 1 : 2 }); }, on: () => this.openModal(ev1 ? 'event:' + evLv[0] : 'events') }]
    : ['news', 'NEWS', { col: '#33476b', icon: MENU_ICON.tNews, on: () => Scenes.push(new WhatsNewScene()) }];
  const sideL = [['locker', 'LOCKER', { col: '#6b3f1c', icon: MENU_ICON.tLocker, isNew: Save.anyNew(), on: go(() => Scenes.push(new LockerScene({}))) }],
    ['shop', 'SHOP', { col: '#7a5516', icon: MENU_ICON.tShop, on: go(() => Scenes.push(new ShopScene())) }],
    ['quests', 'QUESTS', { col: '#43307a', icon: MENU_ICON.tQuests, badge: claimable(), on: go(() => Scenes.push(new QuestScene())) }]];
  const sideR = [evTile, ['rush', 'BOSS RUSH', { col: '#7a1f24', icon: MENU_ICON.tRush, on: () => this.openModal('rush') }],
    ['pvp', 'PVP', { col: '#7a1f55', icon: MENU_ICON.tPvp, on: go(() => Scenes.push(new PvpScene())) }]];
  const tile = ([id, label, o], x, yy, i, from) => {
    const k = slide(i); if (k <= 0) return;
    drawTile(ui, id, x + Math.round((1 - k) * from), yy, TW, TH, label, Object.assign({ t: T }, o));
  };
  if (tall) { // upright phones: two rows under the middle
    const g = 6, x0 = Math.floor(W / 2 - (TW * 3 + g * 2) / 2); y += 4;
    sideL.forEach((t, i) => tile(t, x0 + i * (TW + g), y, 3 + i, -W)); sideR.forEach((t, i) => tile(t, x0 + i * (TW + g), y + TH + 9, 6 + i, W));
  } else {
    const g = 8, y0 = Math.max(26, Math.round((H - 24 - (TH * 3 + g * 2)) / 2) + 2), m = Math.max(5, Math.min(16, Math.floor((W - cw) / 2 - TW) - 8));
    sideL.forEach((t, i) => tile(t, m, y0 + i * (TH + g), 3 + i, -80)); sideR.forEach((t, i) => tile(t, W - m - TW, y0 + i * (TH + g), 3 + i, 80));
  }
  // ---- the corners
  drawWallet(4, 4, T);
  iconButton(ui, 'snd', W - 17, 4, drawSoundIcon, toggleSound);
  if (fsSupported()) iconButton(ui, 'fs', W - 33, 4, drawFsIcon, toggleFullscreen);
  iconButton(ui, 'set', W - (fsSupported() ? 49 : 33), 4, drawGearIcon, () => this.openModal('settings'));
  let by = H - 17;
  if (Cloud.isAdmin()) { drawButton(ui, 'admin', 4, by, 44, 14, 'ADMIN', { on: go(() => Scenes.push(new AdminScene())), col: '#7a2a5c' }); by -= 13; }
  if (GAME_BUILD) text(fmt('UPDATE {0}', GAME_VERSION), W - 4, H - 9, C.gray, 1, 2, null); // which version this is
  // bonus events running right now (double coins, chest sale...): little banners in the corner
  runningEvents().filter(id => EVENTS[id].kind === 'bonus').forEach((id, i) => {
    const ev = EVENTS[id], tw = textW(ev.name) + 8, yy = by + 2 - i * 12, col = ev.rainbow ? rarityCol('admin', T) : ev.col;
    panel(4, yy, tw, 10, col, OUT, null, false); text(ev.name, 4 + tw / 2, yy + 2, OUT, 1, 1, null);
  });
};

// ================================================================ settings: used by the title and by the pause menu
// - and + with ten little bars in between
function volumeRow(ui, id, x, y, w, h, label, val, set, def) {
  panel(x, y, w, h, C.uiD, OUT, null, false);
  drawButton(ui, id + '-', x, y, 18, h, '-', { on: () => set(Math.max(0, val - 1)), silent: true, def });
  drawButton(ui, id + '+', x + w - 18, y, 18, h, '+', { on: () => set(Math.min(10, val + 1)), silent: true });
  const lw = textW(label), bx = x + 22 + lw + 5, bw = Math.floor((x + w - 22 - bx) / 10);
  text(label, x + 22, y + Math.floor((h - 5) / 2), val ? C.white : C.gray, 1, 0);
  if (bw >= 2) for (let i = 0; i < 10; i++) { const hh = 2 + Math.round(i * (h - 7) / 10); ctx.fillStyle = i < val ? (i > 7 ? '#ff8c1a' : C.gold) : '#3a2f55'; ctx.fillRect(bx + i * bw, y + h - 4 - hh, bw - 1, hh); }
}
// host: { modalUI, modalT, close(), title? } (title screen: also name, intro and updates)
function drawSettings(host, ui, t, close, full) {
  const st = Save.data.settings, two = W >= 300, k = Ease.outBack(Math.min(1, t / 0.3));
  ctx.fillStyle = 'rgba(12,8,22,0.8)'; ctx.fillRect(0, 0, W, H);
  const tog = (key, label, hint) => ({ id: 'set_' + key, label: () => fmt('{0}: {1}', label, st[key] !== false && st[key] !== undefined || (key === 'fx' && st.fx !== false) ? 'ON' : 'OFF'), off: key === 'fx' ? st.fx === false : !st[key],
    on: () => { st[key] = key === 'fx' ? st.fx === false : !st[key]; if (key === 'fx' && st.fx) { FX.auto = 2; FX.slow = 0; delete Save.data.fxAuto; } Save.write(); if (key === 'vibe' && st.vibe && navigator.vibrate) navigator.vibrate(40); } });
  const rows = [{ vol: 'musicVol', label: 'MUSIC' }, { vol: 'sfxVol', label: 'SOUNDS' }, tog('shake', 'SCREEN SHAKE'), tog('flash', 'IMPACT FLASH'), tog('vibe', 'VIBRATION'), tog('fx', 'VISUAL EFFECTS'), tog('saver', 'BATTERY SAVER')];
  rows.push({ id: 'set_lang', label: () => fmt('{0}: {1}  >', 'LANGUAGE', keep(langName())), on: () => { const i = LANGS.findIndex(l => l[0] === LANG), next = LANGS[(i + 1) % LANGS.length][0]; st.lang = next; Save.write(); setLang(next); } });
  if (fsSupported()) rows.push({ id: 'set_fs', label: () => (document.fullscreenElement ? 'EXIT FULLSCREEN' : 'FULLSCREEN'), on: toggleFullscreen });
  if (full) {
    rows.push({ id: 'set_name', label: () => fmt('{0}: {1}  >', 'NAME', keep(Save.data.name)), on: editName });
    rows.push({ id: 'set_intro', label: () => 'WATCH THE INTRO', col: '#5c3416', on: () => { close(); watchIntro(); } });
    rows.push({ id: 'set_upd', label: () => (host.updNote === '...' ? 'CHECKING...' : 'CHECK FOR UPDATES'), col: '#1f5c3a', on: () => { if (host.updNote === '...') return; host.updNote = '...'; checkNow(msg => { host.updNote = msg; host.updT = 4; }); } });
  }
  const n = two ? Math.ceil(rows.length / 2) : rows.length, rowH = Math.min(21, Math.floor((H - 58) / n)), pw = Math.min(W - 12, two ? 340 : 204), ph = 46 + rowH * n, px = Math.floor(W / 2 - pw / 2), py = Math.floor(H / 2 - ph / 2 + (1 - k) * 30);
  panel(px, py, pw, ph, C.uiD, OUT, C.uiL);
  text('SETTINGS', W / 2, py + 7, C.gold, 2, 1, 'outline');
  ui.begin();
  const cw = two ? Math.floor((pw - 26) / 2) : pw - 20;
  rows.forEach((r, i) => {
    const x = px + 10 + (two ? Math.floor(i / n) * (cw + 6) : 0), y = py + 23 + (i % n) * rowH, h = rowH - 4;
    if (r.vol) volumeRow(ui, r.vol, x, y, cw, h, r.label, volOf(r.vol), v => { st[r.vol] = v; applyVolume(); Save.write(); if (r.vol === 'sfxVol') sfx.quack(1); else sfx.uiMove(); }, i === 0);
    else drawButton(ui, r.id, x, y, cw, h, r.label(), { on: r.on, col: r.col || (r.off ? '#2a2535' : C.ui), tcol: r.off ? C.gray : C.white });
  });
  if (host.updNote && host.updNote !== '...' && (host.updT -= 1 / 60) > 0) text(host.updNote, W / 2, py + ph + 4, C.gold, 1, 1, 'outline');
  drawButton(ui, 'set_back', Math.floor(W / 2 - 35), py + ph - 21, 70, 15, 'BACK', { on: close });
}

addPhrases([
  ['CONTINUE', 'WEITER', 'ПРОДОЛЖИТЬ'], ['START', 'START', 'НАЧАТЬ'], ['LEVEL {0}: {1}', 'LEVEL {0}: {1}', 'УРОВЕНЬ {0}: {1}'], ['LEVEL {0}', 'LEVEL {0}', 'УРОВЕНЬ {0}'],
  ['THE STORY IS TOLD. PLAY IT AGAIN?', 'ALLES GESCHAFFT. NOCHMAL?', 'ВСЁ ПРОЙДЕНО. ЕЩЁ РАЗ?'], ['HOW LONG CAN YOU LAST?', 'WIE LANGE HÄLTST DU?', 'СКОЛЬКО ПРОДЕРЖИШЬСЯ?'], ['BEST {0}', 'REKORD {0}', 'РЕКОРД {0}'],
  ['WITH FRIENDS', 'MIT FREUNDEN', 'С ДРУЗЬЯМИ'], ['NEWS', 'NEUES', 'НОВОСТИ'], ['{0} DAYS', '{0} TAGE', '{0} ДН.'], ['RUNNING: {0} DAYS LEFT', 'LÄUFT: NOCH {0} TAGE', 'ИДЁТ: ЕЩЁ {0} ДН.'],
  ['SOUNDS', 'TÖNE', 'ЗВУКИ'], ['BATTERY SAVER', 'AKKU SPAREN', 'ЭКОНОМИЯ БАТАРЕИ'], ['RESTART', 'NEU STARTEN', 'ЗАНОВО'], ['NEXT LEVEL', 'NÄCHSTES LEVEL', 'ДАЛЕЕ'],
]);
