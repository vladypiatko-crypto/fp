'use strict';
/* QUACK ATTACK! — updates. When the game starts it asks GitHub which build is the newest (the CI publishes every
 * build as a release, see .github/workflows/build-apps.yml). If this copy is older, an UPDATE screen comes up,
 * and there is no way past it: you update, or you stop playing.
 *   UPDATE  Android: downloads the new APK inside the game and opens the installer (UpdaterPlugin.java),
 *           which installs it over this version and then offers to open it. PC: downloads the new exe, closes the game,
 *           puts it in the old one's place and starts it (main.js). Browser: opens the download page.
 *   QUIT    leaves the game (in a browser tab that's impossible, so there is no such button).
 * A run is never cut off: the screen waits for the next menu or the results. Without internet you can still play.
 * After an update the first start plays a short cutscene (UpdatedScene): the lamps of the pond come back on.
 * Tests: ?update=4.1 pretends update 4.1 is out, ?updated=1 pretends this is the first start after an update. */

const UPDATE_REPO = 'vladypiatko-crypto/fp';
const Update = { latest: 0, name: '', apk: null, exe: null, page: 'https://github.com/' + UPDATE_REPO + '/releases/latest', checkedAt: 0 };
const NATIVE_ANDROID = !!(window.Capacitor && window.Capacitor.nativePromise);
const DESKTOP = !!window.quackDesktop; // the Windows app (preload.js)
const updater = (method, opts = {}) => window.Capacitor.nativePromise('QuackUpdater', method, opts);

// the newest build's number and name: first the little file every build publishes (build-apps.yml) - quick, and there's no
// limit on how often it can be asked; if that doesn't answer, GitHub's release list (60 questions an hour per address)
async function newestBuild() {
  try {
    const r = await withTimeout(fetch('https://raw.githubusercontent.com/' + UPDATE_REPO + '/update-info/latest.json?t=' + Date.now(), { cache: 'no-store' }), 6000);
    if (r.ok) { const j = await r.json(), n = parseInt(j.build, 10); if (n > 0) return { n, name: verName(j.version) }; }
  } catch (e) { /* try the other way */ }
  const r = await withTimeout(fetch('https://api.github.com/repos/' + UPDATE_REPO + '/releases/latest', { cache: 'no-store' }), 8000);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  return { n: parseInt(String(j.tag_name || '').replace('build-', ''), 10) || 0, name: verName((/Update ([\d.]+)/.exec(j.name) || [])[1]) };
}
const verName = v => (/^\d+(\.\d+)*$/.test(v || '') ? String(v).slice(0, 12) : ''); // '4.0', or nothing if it isn't one
// what's out: a new update, or small fixes for the one you have (same name)
const outNow = () => (!Update.name ? 'A NEW UPDATE IS OUT!' : Update.name === GAME_VERSION ? fmt('NEW FIXES FOR UPDATE {0} ARE OUT!', Update.name) : null);
// 'newer' | 'newest' | 'failed' (offline...) | 'local' (a copy without a build number)
async function checkForUpdate() {
  const q = new URLSearchParams(location.search);
  if (q.get('update')) { Update.latest = 99999; Update.name = verName(q.get('update')); return 'newer'; } // tests: ?update=4.1 pretends that 4.1 is out
  if (!GAME_BUILD) return 'local'; // a local copy, not a published build
  Update.checkedAt = Date.now();
  let n, name;
  try { ({ n, name } = await newestBuild()); } catch (e) { return 'failed'; }
  Update.newest = n;
  if (!(n > GAME_BUILD)) return 'newest';
  const dl = 'https://github.com/' + UPDATE_REPO + '/releases/download/build-' + n + '/';
  Update.apk = dl + 'QuackAttack-Android.apk'; Update.exe = dl + 'QuackAttack-Windows.exe';
  Update.page = 'https://github.com/' + UPDATE_REPO + '/releases/tag/build-' + n;
  Update.latest = n; Update.name = name;
  return 'newer';
}
// Settings -> CHECK FOR UPDATES: check right now and say what happened
function checkNow(done) {
  checkForUpdate().then(r => done(r === 'newer' ? outNow() || fmt('UPDATE {0} IS OUT!', Update.name) : r === 'newest' ? fmt('YOU HAVE THE NEWEST UPDATE ({0})', GAME_VERSION)
    : r === 'local' ? 'THIS COPY HAS NO UPDATE NUMBER' : "COULDN'T CHECK - NO INTERNET?"));
}
// phones keep the game running in the background, so it's rarely really "started": check again whenever you come
// back to it (unless we just did), and every 2 minutes while it's open
AppState.onBack.push(() => { if (Date.now() - Update.checkedAt > 20000) checkForUpdate(); });
setInterval(() => { if (!AppState.away) checkForUpdate(); }, 2 * 60 * 1000);
// pops up on the next menu or over the results (never in the middle of a run or a cutscene), and keeps coming back
function showUpdatePopup() {
  if (!Update.latest || Trans.busy()) return;
  const top = Scenes.top();
  if (!top || top instanceof BootScene || top instanceof OpeningScene || top instanceof UpdatedScene || top instanceof CutsceneScene || top instanceof UpdateScene) return;
  if (top instanceof GameScene && (top.online || top.state !== 'results' || (top.updWait = (top.updWait || 0) + 1) < 150)) return; // see your results first
  Scenes.push(new UpdateScene());
}
const CAN_QUIT = NATIVE_ANDROID || navigator.userAgent.includes('Electron');
// Puddle Pond at night, `lamps` of its five lamps burning, and your duck on the shore at x (0..1)
function drawUpdatePond(T, lamps, x, walk) {
  const s = setPond('night', T, { lamps, huts: lamps, drift: 0 });
  drawDuck(W * x, s.gy + 2 - (walk ? Math.abs(Math.sin(T * 11)) * 2 : 0), { skin: Save.data.loadout[0].skin, hat: Save.data.loadout[0].hat, halo: Save.data.loadout[0].halo, facing: 'right', t: T, frame: walk ? Math.floor(T * 7) % 2 : 0, sc: actorSc() });
  lit(s.amb, [...s.L, [W * x, s.gy - 12, 44, '#ffe2b0', 0.55]]); weather('snow', 0, 0, W, H, T, 0, 0, 0.5);
}

class UpdateScene {
  constructor() { this.t = 0; this.ui = new UI(); this.st = 'ask'; this.p = 0; this.show = 0; this.pollT = 0; Music.play('elegy'); sfx.bell(57); }
  update(dt) {
    this.t += dt; const was = Math.floor(this.show / 20);
    this.show = Math.min(this.p, this.show + dt * 60); // the lamps catch up with the download
    if (Math.floor(this.show / 20) > was) sfx.bell([69, 72, 76, 79, 84][was] || 84);
    if (this.st === 'down' && NATIVE_ANDROID && (this.pollT -= dt) <= 0) { // how far the download is
      this.pollT = 0.25;
      updater('progress').then(r => { if (r && r.p >= 0) this.p = r.p; }).catch(() => {});
    }
    this.ui.update(dt, this.t > 0.5 ? Input.menu() : null); // the back button does nothing: update or quit
  }
  go() {
    if (DESKTOP && Update.exe) { // Windows: the app downloads the new exe, swaps it in and restarts into it
      this.st = 'down'; this.p = 0;
      window.quackDesktop.onProgress(p => { this.p = p; });
      window.quackDesktop.update(Update.exe).then(r => { this.st = r === 'restarting' ? 'restart' : 'ask'; this.p = 100; sfx.pickup(); }).catch(() => { this.st = 'fail'; sfx.uiBack(); });
      return;
    }
    if (!NATIVE_ANDROID || !Update.apk) { window.open(Update.page, '_blank'); return; }
    this.st = 'down'; this.p = 0;
    updater('update', { url: Update.apk }).then(() => { this.st = 'install'; this.p = 100; sfx.pickup(); }).catch(() => { this.st = 'fail'; sfx.uiBack(); });
  }
  close() {
    if (NATIVE_ANDROID) updater('quit').catch(() => {});
    else window.close();
  }
  draw() {
    const T = this.t, k = clamp(T / 0.6, 0, 1), port = H > W;
    drawUpdatePond(T + 9, this.show / 20, lerp(0.14, 0.8, this.show / 100), this.st === 'down' && this.show < 99); letterbox(1, port ? 74 : 40);
    ctx.globalAlpha = 0.5; const g = ctx.createLinearGradient(0, 0, 0, H * 0.55); g.addColorStop(0, '#05040a'); g.addColorStop(1, 'rgba(5,4,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.55); ctx.globalAlpha = 1;
    const y = port ? Math.round(H * 0.24) : 50;
    spaced('UPDATE REQUIRED', W / 2, y, k, '#ffd98a', port ? 1 : 2, 3); ctx.fillStyle = '#e0a04a'; const l = Math.round(W * 0.2 * Ease.outCubic(k)); ctx.fillRect(Math.round(W / 2 - l), y + (port ? 9 : 14), l * 2, 1);
    wrapText('YOU HAVE TO UPDATE TO KEEP PLAYING', W - 24).forEach((s, i) => text(s, W / 2, y + (port ? 15 : 20) + i * 8, '#fff6e6', 1, 1));
    wrapText(outNow() || fmt('UPDATE {0} IS OUT! YOU HAVE UPDATE {1}', Update.name, GAME_VERSION), W - 24).forEach((s, i) => text(s, W / 2, y + (port ? 33 : 30) + i * 8, '#a89fc0', 1, 1));
    const ui = this.ui; ui.begin();
    const by = H - (port ? 34 : 21), bw = Math.min(110, Math.floor((W - 30) / 2)), x2 = Math.floor(W / 2), ty = H - (port ? 58 : 34);
    const two = (id, label) => { drawButton(ui, id, CAN_QUIT ? x2 - bw - 4 : x2 - Math.floor(bw / 2), by, bw, 16, label, { col: '#8a4a1c', def: true, on: () => this.go() }); if (CAN_QUIT) drawButton(ui, 'close', x2 + 4, by, bw, 16, 'QUIT', { col: '#2a2140', on: () => this.close() }); };
    if (this.st === 'ask' || this.st === 'fail') { if (this.st === 'fail') text('DOWNLOAD FAILED - CHECK YOUR INTERNET', x2, ty, C.red, 1, 1); two('upd', this.st === 'fail' ? 'TRY AGAIN' : 'UPDATE NOW'); }
    else if (this.st === 'down') {
      text(fmt('DOWNLOADING... {0}%', this.p), x2, ty, '#fff6e6', 1, 1);
      const bww = Math.min(W - 32, 260); ctx.fillStyle = '#1c1628'; ctx.fillRect(x2 - bww / 2, by + 4, bww, 4); ctx.fillStyle = '#ffb84a'; ctx.fillRect(x2 - bww / 2, by + 4, Math.round(bww * this.show / 100), 4); glow(x2 - bww / 2 + bww * this.show / 100, by + 6, 14, '#ffb84a', 0.7);
    } else if (this.st === 'restart') text('RESTARTING WITH THE NEW VERSION...', x2, by, C.gold, 1, 1);
    else { text('TAP INSTALL, THEN OPEN', x2, ty, C.gold, 1, 1); two('again', 'INSTALL AGAIN'); } // the installer is open
    fadeTo('#04040a', 1 - k);
  }
}

// ================================================================ the first start after an update: the lamps come back on
const justUpdated = () => { // did this device play an older build before?
  if (new URLSearchParams(location.search).get('updated')) return true; // tests: ?updated=1
  const d = Save.data; if (!GAME_BUILD || d.build === GAME_BUILD) return false;
  return d.build ? d.build < GAME_BUILD : !!d.account || d.story.reached > 1; // builds before 40 didn't write their number down
};
class UpdatedScene {
  constructor(done) { this.done = done; this.t = -0.4; this.T = 0; this.shake = 0; this.n = 0; audioInit(); Save.data.build = GAME_BUILD; Save.write(true); }
  update(dt) {
    this.T += dt; const was = this.t; this.t += dt; this.shake = Math.max(0, this.shake - dt * 14);
    const acts = Input.menu(), tap = acts.ok || acts.back || acts.start || Input.ptrEv.some(e => e.type === 'down') || Input.pads.some(p => p.e.a);
    for (let i = 0; i < 5; i++) { const at = 0.7 + i * 0.5; if (was < at && this.t >= at) sfx.bell([69, 72, 76, 79, 84][i]); }
    if (was < 3.5 && this.t >= 3.5) { sfx.slam(); sfx.title(); this.shake = 7; }
    if ((tap && this.t > 0.5) || this.t > 7.4) { if (!this.over) { this.over = true; this.done(); } }
  }
  draw() {
    const t = Math.max(0, this.t), out = clamp((t - 6.7) / 0.6, 0, 1), a = clamp((t - 3.5) / 0.3, 0, 1), port = H > W; ctx.save();
    if (this.shake && Save.data.settings.shake) ctx.translate(Math.round(rand(-this.shake, this.shake)), Math.round(rand(-this.shake, this.shake) * 0.6));
    drawUpdatePond(this.T + 9, clamp((t - 0.6) / 0.5, 0, 5), lerp(0.1, 0.5, Ease.inOutSine(clamp(t / 3.3, 0, 1))), t < 3.3); ctx.restore(); letterbox(1, port ? 74 : 30);
    if (a > 0) {
      const y = Math.round(H * (port ? 0.26 : 0.24)), big = fmt('UPDATE {0}', GAME_VERSION), sc = Math.max(2, Math.min(4, Math.floor(W / 80)));
      ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#05040a'; ctx.fillRect(0, y - 14, W, sc * 5 + 36); ctx.globalAlpha = 1;
      spaced('WELCOME BACK', W / 2, y - 7, clamp((t - 3.6) / 0.6, 0, 1), '#e0a04a', 1, 4); spaced(big, W / 2, y + 5, 1, '#fff6e0', sc, sc); spaced('THE LAMPS ARE LIT AGAIN', W / 2, y + sc * 5 + 11, clamp((t - 4.3) / 0.8, 0, 1), '#c9c2dc', 1, 2);
      fadeTo('#ffffff', 0.7 * (1 - clamp((t - 3.5) / 0.35, 0, 1)));
    }
    fadeTo('#04040a', Math.max(1 - clamp((this.t + 0.4) / 0.8, 0, 1), out));
  }
}

addPhrases([
  ['UPDATE REQUIRED', 'UPDATE NÖTIG', 'НУЖНО ОБНОВЛЕНИЕ'], ['YOU HAVE TO UPDATE TO KEEP PLAYING', 'DU MUSST AKTUALISIEREN, UM WEITERZUSPIELEN', 'ОБНОВИ ИГРУ, ЧТОБЫ ИГРАТЬ ДАЛЬШЕ'], ['QUIT', 'BEENDEN', 'ВЫЙТИ'],
  ['WELCOME BACK', 'WILLKOMMEN ZURÜCK', 'С ВОЗВРАЩЕНИЕМ'], ['THE LAMPS ARE LIT AGAIN', 'DIE LAMPEN BRENNEN WIEDER', 'ФОНАРИ СНОВА ГОРЯТ'],
  ['UPDATE {0} IS OUT! YOU HAVE UPDATE {1}', 'UPDATE {0} IST DA! DU HAST UPDATE {1}', 'ВЫШЛО ОБНОВЛЕНИЕ {0}! У ТЕБЯ {1}'],
  ['UPDATE NOW', 'JETZT UPDATEN', 'ОБНОВИТЬ'], ['CLOSE', 'SCHLIESSEN', 'ЗАКРЫТЬ'],
  ['DOWNLOAD FAILED - CHECK YOUR INTERNET', 'DOWNLOAD FEHLGESCHLAGEN - PRÜFE DEIN INTERNET', 'ОШИБКА ЗАГРУЗКИ - ПРОВЕРЬ ИНТЕРНЕТ'], ['TRY AGAIN', 'NOCHMAL', 'ЕЩЁ РАЗ'],
  ['DOWNLOADING... {0}%', 'LÄDT HERUNTER... {0}%', 'ЗАГРУЗКА... {0}%'], ['TAP INSTALL, THEN OPEN', 'TIPPE AUF INSTALLIEREN, DANN ÖFFNEN', 'НАЖМИ УСТАНОВИТЬ, ПОТОМ ОТКРЫТЬ'],
  ['INSTALL AGAIN', 'NOCHMAL INSTALLIEREN', 'УСТАНОВИТЬ СНОВА'], ['CHECK FOR UPDATES', 'NACH UPDATES SUCHEN', 'ПРОВЕРИТЬ ОБНОВЛЕНИЯ'], ['CHECKING...', 'PRÜFE...', 'ПРОВЕРЯЮ...'],
  ['A NEW UPDATE IS OUT!', 'EIN NEUES UPDATE IST DA!', 'ВЫШЛО НОВОЕ ОБНОВЛЕНИЕ!'], ['NEW FIXES FOR UPDATE {0} ARE OUT!', 'NEUE VERBESSERUNGEN FÜR UPDATE {0} SIND DA!', 'ВЫШЛИ ИСПРАВЛЕНИЯ ДЛЯ ОБНОВЛЕНИЯ {0}!'],
  ['UPDATE {0} IS OUT!', 'UPDATE {0} IST DA!', 'ВЫШЛО ОБНОВЛЕНИЕ {0}!'], ['YOU HAVE THE NEWEST UPDATE ({0})', 'DU HAST DAS NEUESTE UPDATE ({0})', 'У ТЕБЯ САМОЕ НОВОЕ ОБНОВЛЕНИЕ ({0})'],
  ['THIS COPY HAS NO UPDATE NUMBER', 'DIESE KOPIE HAT KEINE UPDATE-NUMMER', 'У ЭТОЙ КОПИИ НЕТ НОМЕРА ОБНОВЛЕНИЯ'], ["COULDN'T CHECK - NO INTERNET?", 'PRÜFEN FEHLGESCHLAGEN - KEIN INTERNET?', 'НЕ УДАЛОСЬ ПРОВЕРИТЬ - НЕТ ИНТЕРНЕТА?'], ['RESTARTING WITH THE NEW VERSION...', 'STARTE MIT DER NEUEN VERSION NEU...', 'ПЕРЕЗАПУСК С НОВОЙ ВЕРСИЕЙ...'],
]);
