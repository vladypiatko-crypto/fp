'use strict';
/* QUACK ATTACK! — boot + main loop. */

Save.load();
applyEvents(Save.data.events); // the last event state we heard about, and events with dates (works offline too)
{ const ev = new URLSearchParams(location.search).get('event'); if (ev) for (const id of ev.split(',')) EVENT_STATE[id] = true; } // ?event=halloween,christmas for testing
if (Save.data.storyV !== 2) { Save.data.storyV = 2; for (const c of CHAPTERS) Save.data[c.intro + 'Seen'] = false; } // the story was rewritten: show everyone the new chapter openings
SHOP_CFG = cleanShopCfg(Save.data.shopCfg); // what the admin last put in the shop (works offline too)
setLang(Save.data.settings.lang || 'en');
for (const lo of Save.data.loadout) if (!lo.pet) lo.pet = 'none'; // saves from before pets
if (Save.data.settings.vibe === undefined) Save.data.settings.vibe = true; // phone vibration starts switched on
Save.data.name = cleanName(Save.data.name, 'QUACKER');
FX.restore(); // was this phone too slow for all the effects last time?
applyVolume();
onResize.push(() => { for (const s of Scenes.stack) if (s.resize) s.resize(); });
resize();
window.addEventListener('resize', resize);
AppState.onAway.push(() => { const top = Scenes.top(); if (top instanceof GameScene && top.state === 'play') top.pause(); }); // leaving the app pauses the game
window.addEventListener('blur', () => { const top = Scenes.top(); if (top instanceof GameScene && top.state === 'play') top.pause(); });

// with accounts switched on, sign in first (first start: pick a name and username; banned: stop here)
// the opening plays first, while the account signs in behind it (?opening=0 skips it, for tests)
{
  const boot = Cloud.enabled ? new BootScene() : null;
  const next = () => { if (!boot) Scenes.set(new TitleScene(false)); else { boot.hold = false; if (boot.held) boot.route(boot.held); else Scenes.set(boot); } };
  const full = Save.data.opening !== OPENING_VERSION, open = () => Scenes.set(new OpeningScene(next, full));
  if (new URLSearchParams(location.search).get('opening') === '0') next();
  else {
    if (boot) boot.hold = true;
    if (justUpdated()) Scenes.set(new UpdatedScene(full ? open : next)); // straight after an update: its own little cutscene (update.js)
    else { if (GAME_BUILD) Save.data.build = GAME_BUILD; open(); }
  }
}
checkForUpdate(); // is there a newer build? (update.js)

let lastFrame = performance.now();
function frame(now) {
  // screens that refresh 120 times a second and more would do all the work twice: 60 is plenty (battery saver: 30)
  if (now - lastFrame < (Save.data.settings.saver ? 30 : 10)) { requestAnimationFrame(frame); return; }
  const raw = (now - lastFrame) / 1000, dt = clamp(raw, 0, 0.05);
  lastFrame = now;
  try {
    Input.poll();
    Impact.update(dt);
    Trans.update(dt);
    const top = Scenes.top();
    if (Trans.phase === 'out') { Input.ptrEv.length = 0; Input.hit.clear(); }
    if (top) { if (!Save.data.settings.saver && !AppState.away) FX.watch(raw); top.update(dt); }
    showCloudPopups();
    showUpdatePopup();
    showWhatsNew();
    showDailyPopup();
    ctx.imageSmoothingEnabled = false;
    const cur = Scenes.top();
    if (cur) cur.draw();
    Impact.draw();
    Trans.draw();
    drawToast(dt);
  } catch (err) { console.error(err); }
  Input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// hook for automated tests
window.__quack = { Scenes, Save, Input, Net, GameScene, MapScene, LockerScene, ChestScene, TitleScene, CutsceneScene, OnlineScene, RoomScene, TypeBox, editName, setLang, tr, bossName: b => BOSSES[b].name, cosmetics: c => COSMETICS[c], Cloud, AccountScene, BannedScene, GiftScene, AdminScene, AdminUserScene, BootScene, editMessage, trMissing, isBadName, get R() { return R; }, LEVELS, updatePlayer, applyUpgrade, spawnBoss, Impact, rollChoices, eggSpots, fireWeapons, hurtPlayer, impactAt, overCard, UPG: k => UPGRADES.find(u => u.k === k) };
