'use strict';
/* QUACK ATTACK! — online play, phone to phone.
 * There is no game server. The free PeerJS service only introduces the devices to each other (the host
 * registers its 4-letter lobby code there), then they talk directly over WebRTC.
 * The host's device runs the lobby (Hub below) and the real simulation. Everyone else sends their inputs
 * to the host and draws the host's snapshots ~12 times a second. The host's own duck is the first player;
 * friends join as P2..P4 and each gets their own screen. */

// false: the title screen's ONLINE button shows an "under construction" sign instead
const ONLINE_READY = true;
const PEER_PREFIX = 'quackattack-v2-'; // lobby code ABCD is the PeerJS id quackattack-v2-ABCD
const MAX_PLAYERS = 4;
const KEEPALIVE = 2, NET_TIMEOUT = 12; // seconds: ping interval, and silence before a device counts as gone

const NAMES = ['QUACKER', 'PUDDLE', 'WADDLE', 'FEATHER', 'MALLARD', 'SPLASH', 'NUGGET', 'BISCUIT', 'WIGGLE', 'SNORKEL'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NET_TYPES = [...Object.keys(ENEMIES), ...Object.keys(BOSSES)];
const NET_STATES = ['walk', 'wind', 'charge', 'summon', 'ring', 'volley', 'missiles', 'jumpUp', 'jumpAir', 'move', 'dash', 'spiral', 'burrow', 'breath', 'warp', ''];
const NET_FACE = ['down', 'left', 'right', 'up'];
const SNACK = { k: 'snack', name: 'BREAD SNACK', max: 99, d: () => 'HEAL 40 HP' };
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const stIdx = s => { const i = NET_STATES.indexOf(s || ''); return i < 0 ? NET_STATES.length - 1 : i; };
const findUpgrade = k => (k === 'snack' ? SNACK : k.startsWith('over:') ? overCard(k.slice(5)) : UPGRADES.find(u => u.k === k));
const bossDef = name => Object.assign({ xp: 0, fx: BOSSES[name].fx || 'metal', heavy: 0.05 }, BOSSES[name]);
const worldFromSeed = seed => Object.keys(WORLD_THEME)[seed % Object.keys(WORLD_THEME).length];
const makeCode = () => { let c = ''; for (let i = 0; i < 4; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]; return c; };
const nowS = () => performance.now() / 1000;
const SNAP_HZ = 20; // host snapshots per second
const NEAR = 300; // only things this close to a duck are sent (nobody can see further)
const DROP_KINDS = ['xp', 'coin'];
const ri = v => Math.round(v);

// ?peer=host:port points at your own PeerJS server (used for testing); otherwise the free public one
function peerOptions() {
  const o = { debug: 0 };
  const q = new URLSearchParams(location.search).get('peer');
  if (q) { const [host, port] = q.split(':'); Object.assign(o, { host, port: Number(port) || 9000, path: '/', secure: false }); }
  return o;
}
const PEER_ERRORS = {
  'browser-incompatible': "THIS DEVICE CAN'T PLAY ONLINE", 'network': 'NO INTERNET CONNECTION?', 'server-error': "CAN'T REACH THE MATCHMAKER",
  'socket-error': "CAN'T REACH THE MATCHMAKER", 'socket-closed': 'LOST THE MATCHMAKER', 'webrtc': "COULDN'T CONNECT TO YOUR FRIEND",
};
function peerErrorText(e) { return PEER_ERRORS[e && e.type] || "COULDN'T CONNECT"; }

// ================================================================ the lobby, run by the host's device
// (what a server would normally do: members, ready flags, mode, start, and passing game messages along)
const cleanUser = u => String(u || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
const myUsername = () => (Save.data.account && Save.data.account.username) || '';
function cleanLoadout(lo) {
  const out = {};
  for (const k of ['skin', 'hat', 'halo', 'trail', 'weapon', 'pet']) out[k] = String((lo && lo[k]) || 'none').replace(/[^a-z_]/g, '').slice(0, 24);
  return out;
}
const Hub = {
  room: null, nextId: 2,
  open(code, name, lo) {
    const host = { id: 'p1', conn: null, name: cleanName(name), user: cleanUser(myUsername()), lo: cleanLoadout(lo), tr: cleanTrain(Save.data.train), bo: armedBoosters(), ready: false };
    this.room = { code, name: host.name, state: 'lobby', mode: 'endless', level: 1, arena: 'pond', goal: 10, hostId: host.id, members: [host] };
    this.nextId = 2;
    this.to(host, { t: 'hello', id: host.id });
    this.to(host, { t: 'joined', code });
    this.sync();
  },
  shut() { this.room = null; },
  view() {
    const r = this.room;
    return { code: r.code, name: r.name, state: r.state, mode: r.mode, level: r.level, arena: r.arena, goal: r.goal, hard: r.hard || 0,
      members: r.members.map(m => ({ id: m.id, name: m.name, user: m.user, lo: m.lo, ready: m.ready, host: m.id === r.hostId })) };
  },
  // send to one member: the host's own messages are delivered locally, friends get them over their connection
  to(mem, m, str) {
    if (!mem.conn) { Promise.resolve().then(() => Net.onMsg(m)); return; }
    if (mem.conn.open) try { mem.conn.send(str || JSON.stringify(m)); } catch (e) { /* closing */ }
  },
  all(m) { const str = JSON.stringify(m); for (const mem of this.room.members) this.to(mem, m, str); },
  sync() { if (this.room) this.all({ t: 'room', room: this.view() }); },
  // a friend's device connected: it becomes a member once it says who it is
  accept(conn) {
    let mem = null;
    conn.last = nowS();
    conn.fast = NetFast.open(conn, m => { // inputs come on the fast lane (netfast.js)
      conn.last = nowS();
      if (mem && this.room && this.room.state === 'game' && m.t === 'in') Net.onMsg({ t: 'relayed', from: mem.id, msg: m });
    }, 2048);
    conn.on('data', raw => {
      conn.last = nowS();
      if (typeof raw !== 'string' || raw.length > 4096) return;
      let m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (!m || typeof m !== 'object' || !this.room) return;
      if (mem) { this.handle(mem, m); return; }
      if (m.t !== 'join') return;
      const r = this.room, fail = msg => { try { conn.send(JSON.stringify({ t: 'error', msg })); } catch (e) { /* gone */ } setTimeout(() => conn.close(), 500); };
      if (r.state !== 'lobby') { fail('THAT GAME HAS ALREADY STARTED'); return; }
      if (r.members.length >= MAX_PLAYERS) { fail('THAT LOBBY IS FULL'); return; }
      if (m.v !== GAME_BUILD) { fail(m.v > GAME_BUILD ? 'THE HOST NEEDS TO UPDATE THE GAME' : 'UPDATE THE GAME TO JOIN THIS LOBBY'); return; } // different builds don't understand each other
      mem = { id: 'p' + (this.nextId++), conn, name: cleanName(m.name), user: cleanUser(m.user), lo: cleanLoadout(m.lo), tr: cleanTrain(m.tr), bo: cleanBoost(m.bo), zip: !!m.zip, ready: false };
      r.members.push(mem);
      this.to(mem, { t: 'hello', id: mem.id });
      this.to(mem, { t: 'joined', code: r.code });
      this.sync();
    });
    const gone = () => { if (mem) { const m = mem; mem = null; this.leave(m); } };
    conn.on('close', gone);
    conn.on('error', gone);
    conn.gone = gone;
  },
  leave(mem) {
    const r = this.room;
    if (!r) return;
    const idx = r.members.indexOf(mem);
    if (idx < 0) return;
    r.members.splice(idx, 1);
    if (mem.conn) setTimeout(() => mem.conn.close(), 300);
    if (mem.id === r.hostId) { this.all({ t: 'closed', reason: 'HOST LEFT' }); this.room = null; return; }
    this.all({ t: 'left', id: mem.id });
    this.sync();
  },
  handle(mem, m) {
    const r = this.room;
    if (!r) return;
    const isHost = mem.id === r.hostId;
    switch (m.t) {
      case 'set': // host changes the mode / level
        if (!isHost || r.state !== 'lobby') break;
        if (m.mode === 'endless' || m.mode === 'story' || m.mode === 'pvp') r.mode = m.mode;
        if (Number.isInteger(m.level) && m.level >= 1 && m.level <= LEVELS.length) r.level = m.level;
        if (PVP_ARENAS.includes(m.arena)) r.arena = m.arena; // PvP: where, and how many KOs win
        if (PVP_GOALS.includes(m.goal)) r.goal = m.goal;
        if (m.hard !== undefined) r.hard = cleanHard(m.hard);
        this.sync(); break;
      case 'ready':
        if (r.state !== 'lobby') break;
        mem.ready = !!m.ready; this.sync(); break;
      case 'start': {
        if (!isHost || r.state !== 'lobby') break;
        r.state = 'game';
        const seed = Math.floor(Math.random() * 2147483647) + 1;
        if (r.mode === 'pvp' && r.members.length < 2) { this.to(mem, { t: 'error', msg: 'PVP NEEDS AT LEAST 2 DUCKS' }); r.state = 'lobby'; break; }
        this.all({ t: 'start', mode: r.mode, level: r.level, arena: r.arena, goal: r.goal, hard: r.hard || 0, seed, members: r.members.map(x => ({ id: x.id, name: x.name, lo: x.lo, tr: x.tr, bo: x.bo })) });
        this.sync(); break;
      }
      case 'back': // host takes everyone back to the lobby after a game
        if (!isHost || r.state !== 'game') break;
        r.state = 'lobby';
        for (const x of r.members) x.ready = false;
        this.all({ t: 'lobby' }); this.sync(); break;
      case 'relay': { // game traffic: snapshots from the host to everyone, inputs from a friend to the host
        if (r.state !== 'game') break;
        const out = { t: 'relayed', from: mem.id, msg: m.msg };
        if (m.to === 'all' && isHost) {
          const str = JSON.stringify(out);
          for (const x of r.members) {
            if (x === mem) continue;
            // a friend on a slow connection skips a snapshot rather than falling further and further behind
            const dc = x.conn && x.conn.dataChannel;
            if (m.msg && m.msg.t === 'snap' && dc && dc.bufferedAmount > 96 * 1024) continue;
            this.to(x, out, str);
          }
        } else if (m.to === 'host' && !isHost) this.to(r.members[0], out);
        break;
      }
      case 'leave': this.leave(mem); break;
    }
  },
  // drop friends whose device went quiet (app closed, phone locked, lost signal)
  tick() {
    if (!this.room) return;
    for (const mem of this.room.members.slice()) {
      if (!mem.conn) continue;
      try { mem.conn.send('{"t":"ka"}'); } catch (e) { /* closing */ }
      if (nowS() - mem.conn.last > NET_TIMEOUT && mem.conn.gone) mem.conn.gone();
    }
  },
};

// ================================================================ connection
Object.assign(Net, {
  peer: null, conn: null, last: 0, kaTimer: null, gen: 0, // gen changes on every close(), so a cancelled connect can't finish later
  newPeer(id) {
    return new Promise((res, rej) => {
      if (typeof Peer === 'undefined' || typeof RTCPeerConnection === 'undefined') { rej(new Error("THIS DEVICE CAN'T PLAY ONLINE")); return; }
      let peer;
      try { peer = id ? new Peer(id, peerOptions()) : new Peer(peerOptions()); } catch (e) { rej(new Error("COULDN'T START ONLINE")); return; }
      const t = setTimeout(() => { peer.destroy(); rej(new Error("CAN'T REACH THE MATCHMAKER")); }, 12000);
      peer.on('open', () => { clearTimeout(t); res(peer); });
      peer.on('error', e => { clearTimeout(t); peer.destroy(); rej(e); });
    });
  },
  // host a lobby: claim a free 4-letter code, then wait for friends
  async host(name, lo) {
    this.close();
    const gen = this.gen;
    let peer = null, code = '';
    for (let tries = 0; tries < 6 && !peer; tries++) {
      code = makeCode();
      try { peer = await this.newPeer(PEER_PREFIX + code); } catch (e) {
        if (gen !== this.gen) throw new Error('');
        if (e.type === 'unavailable-id') continue; // somebody has that code: pick another
        throw e instanceof Error && !e.type ? e : new Error(peerErrorText(e));
      }
    }
    if (gen !== this.gen) { if (peer) peer.destroy(); throw new Error(''); }
    if (!peer) throw new Error("COULDN'T MAKE A LOBBY CODE");
    this.peer = peer; this.open = true; this.isHub = true;
    peer.off('error');
    peer.on('error', e => { if (e.type !== 'peer-unavailable') console.warn('peer', e.type); });
    peer.on('connection', conn => { conn.on('open', () => Hub.accept(conn)); });
    peer.on('disconnected', () => { if (this.peer === peer && !peer.destroyed) setTimeout(() => { if (this.peer === peer && !peer.destroyed) peer.reconnect(); }, 1500); });
    Hub.open(code, name, lo);
    this.startKeepalive();
  },
  // join a friend's lobby by its code
  async join(code, name, lo) {
    this.close();
    const gen = this.gen;
    let peer;
    try { peer = await this.newPeer(null); } catch (e) { throw gen !== this.gen ? new Error('') : e instanceof Error && !e.type ? e : new Error(peerErrorText(e)); }
    if (gen !== this.gen) { peer.destroy(); throw new Error(''); }
    this.peer = peer;
    await new Promise((res, rej) => {
      const conn = peer.connect(PEER_PREFIX + code, { serialization: 'raw', reliable: true });
      const t = setTimeout(() => rej(new Error("COULDN'T CONNECT - TRY AGAIN")), 20000);
      peer.off('error');
      peer.on('error', e => { clearTimeout(t); rej(new Error(e.type === 'peer-unavailable' ? fmt('NO LOBBY WITH CODE {0}', keep(code)) : peerErrorText(e))); });
      conn.on('open', () => {
        clearTimeout(t);
        if (gen !== this.gen) { rej(new Error('')); return; }
        this.conn = conn; this.open = true; this.last = nowS();
        conn.fast = NetFast.open(conn, m => { if (this.conn !== conn) return; this.last = nowS(); if (m.t === 'snap') this.onMsg({ t: 'relayed', msg: m }); }, 256 * 1024);
        conn.on('data', raw => {
          this.last = nowS();
          if (typeof raw !== 'string') return;
          let m; try { m = JSON.parse(raw); } catch (e) { return; }
          if (m && m.t !== 'ka') this.onMsg(m);
        });
        conn.on('close', () => { if (this.conn === conn) this.lost('LOST THE HOST'); });
        conn.send(JSON.stringify({ t: 'join', v: GAME_BUILD, name, lo, user: myUsername(), tr: Save.data.train, bo: armedBoosters(), zip: NetFast.zipOk }));
        res();
      });
      conn.on('error', () => { clearTimeout(t); rej(new Error("COULDN'T CONNECT TO YOUR FRIEND")); });
    }).catch(e => { if (gen === this.gen) this.close(); throw e; });
    // nobody needs the matchmaker any more once we're connected
    try { peer.disconnect(); } catch (e) { /* fine */ }
    this.startKeepalive();
  },
  startKeepalive() {
    clearInterval(this.kaTimer);
    this.kaTimer = setInterval(() => {
      if (this.isHub) { Hub.tick(); return; }
      if (!this.conn) return;
      try { this.conn.send('{"t":"ka"}'); } catch (e) { /* closing */ }
      if (nowS() - this.last > NET_TIMEOUT) this.lost('LOST THE HOST');
    }, KEEPALIVE * 1000);
  },
  lost(reason) { if (!this.open) return; this.close(); this.onMsg({ t: 'closed', reason }); },
  send(m) {
    if (this.isHub) { if (Hub.room) Hub.handle(Hub.room.members[0], m); return; }
    if (this.conn && this.conn.open) try { this.conn.send(JSON.stringify(m)); } catch (e) { /* closing */ }
  },
  relay(to, msg) { this.send({ t: 'relay', to, msg }); },
  close() {
    const peer = this.peer;
    clearInterval(this.kaTimer); this.kaTimer = null; this.gen++;
    this.peer = null; this.conn = null; this.open = false; this.isHub = false; this.room = null; this.role = null;
    Hub.shut();
    // a moment's grace so the last messages ("host left") still get out
    if (peer) setTimeout(() => { try { peer.destroy(); } catch (e) { /* already gone */ } }, 400);
  },
  onMsg(m) {
    if (m.t === 'hello') { this.myId = m.id; return; }
    if (m.t === 'closed') this.close(); // the host ended it: don't also report the connection dropping
    if (m.t === 'room') this.room = m.room;
    if (m.t === 'start') { startOnlineGame(m); return; } // whatever screen we're on, a started game wins
    const top = Scenes.top();
    if (top && top.onNet) top.onNet(m);
  },
});

// the host is always the first member; everyone's pid is their position in the list
function startOnlineGame(m) {
  const members = m.members;
  const pid = members.findIndex(x => x.id === Net.myId);
  if (pid < 0) return;
  Net.role = pid === 0 ? 'host' : 'client';
  Net.idToPid = {}; members.forEach((x, i) => { Net.idToPid[x.id] = i; });
  Net.inputs = [{}, {}, {}, {}]; Net.evt = []; Net.evOld = []; Net.seq = 0; Net.sfxSent = {}; Net.sndT = 0;
  const level = m.mode === 'story' ? LEVELS[m.level - 1] : null;
  const world = level ? level.world : m.mode === 'pvp' && PVP_ARENAS.includes(m.arena) ? m.arena : worldFromSeed(m.seed);
  const net = { role: Net.role, pid, members: members.map(x => ({ id: x.id, name: x.name, lo: x.lo, tr: x.tr, bo: x.bo })), seed: m.seed };
  Trans.go(() => Scenes.set(new GameScene({ mode: m.mode, level, np: members.length, world, net, goal: PVP_GOALS.includes(m.goal) ? m.goal : PVP_GOAL, hard: m.hard })), true);
}

// ================================================================ UI helpers
function drawChecker(alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#1f1830'; ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? 0 : 12; x < W; x += 24) { ctx.fillStyle = '#251d3a'; ctx.fillRect(x, y, 12, 12); }
  ctx.globalAlpha = 1;
}

// ================================================================ online menu: host a lobby or join one with a code
class OnlineScene {
  constructor(note = '') {
    this.T = 0; this.ui = new UI(); this.note = note; this.busy = ''; this.code = '';
    Music.play('calm');
  }
  onNet(m) {
    if (m.t === 'joined') { this.busy = ''; Trans.go(() => Scenes.set(new RoomScene()), true); return true; }
    if (m.t === 'error') { this.busy = ''; this.note = m.msg; Net.close(); sfx.uiBack(); return true; }
    if (m.t === 'closed') { this.busy = ''; this.note = m.reason; return true; }
    return false;
  }
  leave() { Net.close(); Trans.go(() => Scenes.set(new TitleScene(true))); }
  cancel() { Net.close(); this.busy = ''; sfx.uiBack(); }
  hostGame() {
    if (this.busy) return;
    this.busy = 'MAKING A LOBBY'; this.note = '';
    Net.host(Save.data.name, Save.data.loadout[0]).catch(e => { if (!e.message) return; this.busy = ''; this.note = e.message; sfx.uiBack(); }); // no message: cancelled
  }
  askCode() {
    if (this.busy) return;
    this.note = '';
    TypeBox.open({ title: 'ASK THEM FOR THEIR 4 LETTER CODE', value: this.code, max: 4, chars: CODE_CHARS, code: true, ok: 'JOIN',
      done: v => { if (v.length < 4) return 'TYPE ALL 4 CODE LETTERS'; this.code = v; this.submitCode(); } });
  }
  submitCode() {
    if (this.busy) return;
    const code = this.code;
    this.busy = fmt('LOOKING FOR LOBBY {0}', keep(code)); this.note = '';
    Net.join(code, Save.data.name, Save.data.loadout[0]).catch(e => { if (!e.message) return; this.busy = ''; this.note = e.message; sfx.uiBack(); }); // no message: cancelled
  }
  update(dt) {
    this.T += dt;
    const acts = Input.menu();
    if (this.busy) { if (acts.back) this.cancel(); else this.ui.update(dt, acts); return; }
    if (acts.back) { sfx.uiBack(); this.leave(); return; }
    this.ui.update(dt, acts);
  }
  draw() {
    drawChecker();
    this.ui.begin();
    this.drawMenu();
    if (this.busy) {
      ctx.fillStyle = 'rgba(15,10,26,0.75)'; ctx.fillRect(0, 0, W, H);
      const dots = '.'.repeat(1 + Math.floor(this.T * 3) % 3);
      text(RAW + tr(this.busy) + dots, W / 2, H / 2 - 4, C.white, 1, 1, 'outline');
      for (let i = 0; i < 3; i++) drawDuck(W / 2 - 16 + i * 16, H / 2 + 26 - Math.abs(Math.sin(this.T * 6 + i)) * 4, { skin: Save.data.loadout[0].skin, facing: 'down', t: this.T, frame: Math.floor(this.T * 8 + i) % 2 });
      this.ui.begin(); // only the cancel button while we wait
      drawButton(this.ui, 'cancelwait', Math.floor(W / 2 - 30), H - 24, 60, 14, 'CANCEL', { on: () => this.cancel(), def: true, icon: ICON.back });
    }
  }
  drawMenu() {
    text('ONLINE', W / 2, 6, C.gold, 2, 1, 'outline');
    text('PLAY TOGETHER, EACH ON YOUR OWN PHONE OR PC', W / 2, 22, C.white, 1, 1);
    const nameW = Math.min(W - 20, 170);
    drawButton(this.ui, 'name', Math.floor(W / 2 - nameW / 2), 34, nameW, 14, fmt('YOUR NAME: {0}  >', keep(Save.data.name)), { on: editName });
    // the two big choices
    const bw = Math.min(150, Math.floor((W - 30) / 2)), bh = Math.min(64, H - 120), by = 56;
    const x0 = Math.floor(W / 2 - bw - 5), x1 = Math.floor(W / 2 + 5);
    [['host', 'HOST A GAME', 'GET A CODE FOR YOUR FRIENDS', () => this.hostGame()],
      ['join', 'JOIN A FRIEND', 'TYPE THEIR 4 LETTER CODE', () => this.askCode()]].forEach(([id, label, sub, on], i) => {
      const x = i ? x1 : x0, f = this.ui.isFocus(id), dn = this.ui.isDown(id), lift = dn ? 1 : f ? -1 : 0;
      panel(x, by + lift, bw, bh, f ? C.uiSel : i ? C.ui : '#3d2f63', f ? C.gold : OUT, C.uiL, !dn);
      for (let d = 0; d < (i ? 2 : 1); d++) {
        const lo = Save.data.loadout[d];
        drawDuck(x + bw / 2 + (i ? (d ? 10 : -10) : 0), by + lift + bh - 26 - (f ? Math.abs(Math.sin(this.T * 7 + d)) * 2 : 0), { skin: i && d ? 'snowy' : lo.skin, hat: i && d ? 'bandana_b' : lo.hat, facing: i ? (d ? 'left' : 'right') : 'down', t: this.T, sc: 1.5 });
      }
      text(label, x + bw / 2, by + lift + bh - 20, C.white, 1, 1);
      text(sub, x + bw / 2, by + lift + bh - 11, C.gray, 1, 1, null);
      this.ui.add(id, x, by, bw, bh, on, { def: i === 0 });
    });
    text('NO SERVER NEEDED - DEVICES CONNECT DIRECTLY OVER THE INTERNET', W / 2, by + bh + 8, C.gray, 1, 1, null);
    drawButton(this.ui, 'back', 4, H - 17, 40, 13, 'BACK', { on: () => this.leave(), icon: ICON.back });
    if (this.note) text(this.note, W / 2, H - 30, C.red, 1, 1, 'outline');
  }
}

// ================================================================ lobby room: who's in, mode, ready, start
class RoomScene {
  constructor() { this.T = 0; this.ui = new UI(); this.note = ''; Music.play('calm'); }
  onNet(m) {
    if (m.t === 'start') { startOnlineGame(m); return true; }
    if (m.t === 'closed') { Trans.go(() => Scenes.set(new OnlineScene(m.reason)), true); return true; }
    if (m.t === 'error') { this.note = m.msg; return true; }
    if (m.t === 'lobby' || m.t === 'room') return true;
    return false;
  }
  leave() { Net.send({ t: 'leave' }); Net.close(); Trans.go(() => Scenes.set(new OnlineScene())); }
  update(dt) {
    this.T += dt;
    const acts = Input.menu();
    if (acts.back) { sfx.uiBack(); this.leave(); return; }
    this.ui.update(dt, acts);
  }
  draw() {
    drawChecker();
    this.ui.begin();
    const room = Net.room;
    if (!room) { text('CONNECTING TO THE LOBBY...', W / 2, H / 2, C.white, 1, 1); return; }
    const me = room.members.find(m => m.id === Net.myId), isHost = !!(me && me.host);
    text(fmt('LOBBY {0}', keep(room.code)), W / 2, 6, C.gold, 2, 1, 'outline');
    text(isHost ? fmt('TELL YOUR FRIENDS TO JOIN WITH CODE {0}', keep(room.code)) : fmt("IN {0}'S LOBBY", keep(room.name)), W / 2, 22, isHost ? C.white : C.gray, 1, 1);
    const top = 32, rowH = 30;
    for (let i = 0; i < 4; i++) {
      const mem = room.members[i], y = top + i * rowH;
      panel(8, y, W - 16, rowH - 4, mem ? C.ui : '#221a33', OUT, mem ? C.uiL : null, false);
      if (mem) {
        drawDuck(24, y + rowH - 8, { skin: mem.lo.skin, hat: mem.lo.hat, halo: mem.lo.halo, facing: 'right', t: this.T, sc: 1.6, blink: this.T % 3.2 > 3.05 });
        text(keep(mem.name), 42, y + 5, PCOL[i], 1, 0);
        if (mem.user) text(keep('(' + mem.user + ')'), 42 + textW(keep(mem.name)) + 6, y + 14, C.grayD, 1, 0, null);
        if (mem.id === Net.myId) text('YOU', 42 + textW(keep(mem.name)) + 6, y + 5, C.gray, 1, 0);
        if (mem.host) { panel(W - 46, y + 4, 34, 11, C.pink, OUT, null, false); text('HOST', W - 29, y + 7, OUT, 1, 1, null); }
        else text(mem.ready ? 'READY!' : 'NOT READY', W - 14, y + 5, mem.ready ? C.green : C.gray, 1, 2);
      } else text('OPEN SLOT', 42, y + 8, C.grayD, 1, 0);
    }
    const label = roomModeLabel(room), my = top + 4 * rowH + 2;
    const mcol = room.mode === 'pvp' ? '#8a1f5c' : room.mode === 'endless' ? '#1f5c7a' : '#4b3a92', micon = room.mode === 'pvp' ? PVP_CROWN : room.mode === 'endless' ? MENU_ICON.endless : ICON.play;
    if (isHost) drawButton(this.ui, 'mode', 8, my, W - 16, 15, fmt('MODE: {0}   CHANGE >', label), { col: mcol, icon: micon, on: () => Trans.go(() => Scenes.push(new ModePickScene(room))) });
    else { panel(8, my, W - 16, 15, mcol, OUT, null, false); text(fmt('MODE: {0}', label), W / 2, my + 4, C.white, 1, 1, null); }
    text(isHost ? 'START WHEN EVERYONE IS HERE. ALL DEVICES NEED TO STAY OPEN.' : 'WAITING FOR THE HOST TO START...', W / 2, my + 22, C.gray, 1, 1);
    const by = H - 17;
    if (isHost) drawButton(this.ui, 'start', Math.floor(W / 2 - 84), by, 90, 14, 'START', { on: () => Net.send({ t: 'start' }), def: true, col: '#3d2f63' });
    else drawButton(this.ui, 'ready', Math.floor(W / 2 - 84), by, 90, 14, me && me.ready ? 'NOT READY' : 'READY!', { on: () => Net.send({ t: 'ready', ready: !(me && me.ready) }), col: me && me.ready ? '#2a2535' : '#3d2f63', def: true });
    drawButton(this.ui, 'leave', Math.floor(W / 2 + 10), by, 74, 14, 'LEAVE', { on: () => this.leave(), icon: ICON.back });
    if (this.note) text(this.note, W / 2, H - 26, C.red, 1, 1, 'outline');
  }
}

// ================================================================ the game, online (host simulates, clients render)
GameScene.prototype.onNet = function (m) {
  if (m.t === 'relayed') {
    if (this.role === 'client' && m.msg.t === 'snap') this.queueSnap(m.msg);
    else if (this.role === 'host' && m.msg.t === 'in') this.applyClientInput(m.from, m.msg);
    return true;
  }
  if (m.t === 'left') { if (this.role === 'host') this.dropPlayer(m.id); return true; }
  if (m.t === 'closed') { this.leaveOnline(m.reason || 'CONNECTION LOST'); return true; }
  if (m.t === 'lobby') { this.toLobby(); return true; }
  if (m.t === 'room') return true;
  return false;
};
GameScene.prototype.toLobby = function () { Net.role = null; Trans.go(() => Scenes.set(new RoomScene()), true); };
GameScene.prototype.leaveOnline = function (reason) { this.bankCoins(); Net.close(); Trans.go(() => Scenes.set(new OnlineScene(reason)), true); };
GameScene.prototype.quitOnline = function () { this.bankCoins(); Net.send({ t: 'leave' }); Net.close(); Trans.go(() => Scenes.set(new OnlineScene('LEFT THE GAME'))); };
GameScene.prototype.onlineResultButtons = function () {
  if (this.role === 'host') return [['lobby', 'BACK TO LOBBY', () => Net.send({ t: 'back' })]];
  return [['leave', 'LEAVE', () => this.quitOnline()]];
};
GameScene.prototype.dashFor = function (pid) { if (this.role === 'client') this.wantDash = true; else this.players[pid].dashReq = true; };
GameScene.prototype.dropPlayer = function (id) {
  const p = this.players[Net.idToPid[id]];
  if (!p || p.gone) return;
  p.gone = true; p.down = true; p.reviveT = 0; p.choice = null; p.pending = 0;
  if (this.state === 'paused' && this.pausedBy === Net.idToPid[id]) this.resume(); // they paused, then left: carry on
  banner(fmt('{0} LEFT THE GAME', keep(p.name)), C.gray, 2.2);
  burst(p.x, p.y, ['#fff8e7', '#8b8aa0'], 14, 60, 0.6);
};
GameScene.prototype.netPump = function (dt) {
  if (this.role !== 'host') return;
  this.sndT -= dt;
  if (this.sndT > 0) return;
  this.sndT = 1 / SNAP_HZ;
  Net.sendSnap(this.buildSnapshot());
};
// what the host tells everyone: positions, stats and the few visuals that can't be rebuilt locally
const trimZeros = a => { let n = a.length; while (n > 7 && !a[n - 1]) n--; a.length = n; return a; };
GameScene.prototype.buildSnapshot = function () {
  const q = ++Net.seq, now = performance.now();
  // sounds and shakes: each batch goes out three times, in case a snapshot gets lost
  Net.evOld = Net.evOld.filter(b => b[0] > q - 3); if (Net.evt.length) Net.evOld.push([q, Net.evt.splice(0, Net.evt.length)]); Net.sfxSent = {};
  const ps = this.players.filter(p => !p.gone), near = (x, y) => ps.some(p => Math.abs(p.x - x) < NEAR && Math.abs(p.y - y) < NEAR);
  return {
    t: 'snap', q, h: r1(now), g: this.net.seed, ak: Net.inputs.map(i => (i.c ? r1(i.c + now - i.at) : 0)), T: r2(this.t), c: this.coins, st: this.state, n: r2(this.stateT), pb: this.pausedBy,
    // players: [x, y, face, aim, hp, maxHp, bits, dashT, dashCd, reviveT, level, xp, xpNext, kills, pending, upgrades, choiceKeys, hurtFlash, squash, speed, over]
    p: this.players.map(p => [r1(p.x), r1(p.y), NET_FACE.indexOf(p.facing), r2(p.aim), Math.ceil(p.hp), p.maxHp,
      (p.down ? 1 : 0) | (p.gone ? 2 : 0) | (p.moving ? 4 : 0) | (p.iframes > 0 ? 8 : 0) | (lvl(p, 'shield') && p.shieldT <= 0 ? 16 : 0) | (p.slowT > 0 ? 32 : 0),
      r2(p.dashT), r2(p.dashCd), r2(p.reviveT), p.level, Math.floor(p.xp), p.xpNext, p.kills, p.pending, p.up,
      (p.choice || []).map(c => c.k), r2(p.hurtFlash), r2(p.squash), r2(p.spd), Object.keys(p.over), p.deaths || 0, p.tp || 0, r1(p.kbx || 0), r1(p.kby || 0)]),
    // enemies: [id, type, x, y, hp, maxHp, bits, z, state, flash, fuse, rot]
    // (trailing zeros are left off: most robots end after bits)
    e: this.enemies.filter(e => !e.dead && !e.duck && (e.boss || near(e.x, e.y))).map(e => trimZeros([e.id, NET_TYPES.indexOf(e.type), ri(e.x), ri(e.y), Math.ceil(e.hp), Math.ceil(e.maxHp),
      (e.flip ? 1 : 0) | (e.boss ? 2 : 0) | (e.spawnT > 0 ? 4 : 0) | (e.fuse >= 0 ? 8 : 0) | (e.phase >= 2 ? 16 : 0) | (e.slowT > 0 ? 32 : 0) | (e.elite ? 64 : 0),
      ri(e.z || 0), (stIdx(e.bs || e.st) + 1) % NET_STATES.length, r2(e.flash || 0), r2(Math.max(0, e.fuse)), r1(e.rot || 0)])),
    // shots: [kind, x, y, vx, vy, life, max, r, col (plain bullets only), ownerPid, weapon, (boomerangs: rot, ang, back, sp)]
    s: this.shots.filter(b => near(b.x, b.y)).map(b => {
      const a = [b.kind, ri(b.x), ri(b.y), ri(b.vx), ri(b.vy), r2(b.life), b.max, b.r, b.kind === 'bullet' ? b.col : 0, b.owner.id, b.owner.weapon];
      if (b.kind === 'rang') a.push(r1(b.rot), r2(b.ang || 0), b.back ? 1 : 0, ri(b.sp || 0));
      return a;
    }),
    es: this.eshots.filter(b => near(b.x, b.y)).map(b => [ri(b.x), ri(b.y), ri(b.vx), ri(b.vy), r2(b.life), r2(b.wait || 0), b.sk || 'seed', b.r || 2, r2(this.t - (b.born === undefined ? b.born = this.t : b.born))]),
    // drops: [kind, x, y, z, value]
    dr: this.drops.filter(g => near(g.x, g.y)).map(g => [DROP_KINDS.indexOf(g.k), ri(g.x), ri(g.y), ri(g.z || 0), g.v]),
    it: this.items.map(k => [k.k, ri(k.x), ri(k.y), r1(k.t)]),
    bm: this.bombs.map(b => [ri(b.x0), ri(b.y0), ri(b.x1), ri(b.y1), r2(b.t), b.dur, b.r, b.egg ? 1 : b.meteor ? 2 : 0]),
    mk: this.marks.filter(m => !m.done).map(m => [ri(m.x), ri(m.y), m.r, r2(m.t), m.dur, m.friendly ? 1 : m.quake ? 2 : 0]),
    pd: this.puddles.map(q => [ri(q.x), ri(q.y), ri(q.r), r2(q.t), q.dur, q.lava ? 1 : q.paint ? 1 + q.paint : 0]),
    fx: this.fx.filter(f => f.x === undefined || near(f.x, f.y)).map(f => {
      const o = {}; for (const k in f) { const v = f[k]; o[k] = typeof v === 'number' ? r1(v) : k === 'pts' ? v.map(q => [ri(q[0]), ri(q[1])]) : v; }
      return o;
    }),
    // floating texts, each sent once (friends float them up themselves): [x, y, str, col, life, max, sc, vy]
    tx: this.texts.filter(t => !t.sent && (t.sent = true) && near(t.x, t.y)).map(t => [ri(t.x), ri(t.y), t.str, t.col, r2(t.life), t.max, t.sc, ri(t.vy), t.not === undefined ? -1 : t.not]),
    ban: this.banners.map(b => ({ str: b.str, col: b.col, t: r2(b.t), dur: b.dur, sub: b.sub })),
    bi: this.bossIntro ? { t: r2(this.bossIntro.t), name: this.bossIntro.name } : null,
    res: this.results,
    ev: Net.evOld,
  };
};
GameScene.prototype.applySnapshot = function (s, lag) { // lag: seconds since this moment on the host's clock (see netfast.js)
  this.t = s.T; this.stateT = s.n; this.coins = s.c || 0;
  const entering = s.st === 'results' && this.state !== 'results';
  // a pause asked for on this device holds for a moment, until the host has heard about it
  const want = s.st === 'results' || s.st === 'dying' || s.st === 'clear' || s.st === 'paused' ? s.st : 'play';
  if (!(this.pauseAskT > nowSec() && (want === 'play' || want === 'paused'))) {
    if (want === 'paused' && this.state !== 'paused') { this.sticks = [null, null, null, null]; Music.paused = true; }
    if (want !== 'paused' && this.state === 'paused') Music.paused = false;
    this.state = want;
  }
  this.pausedBy = s.pb;
  if (entering) this.results = s.res; // (once: from here on it's ours)
  if (entering) this.resultsReached(s.res);
  // players
  s.p.forEach((a, i) => {
    const p = this.players[i]; if (!p) return;
    const bits = a[6];
    p.down = !!(bits & 1); p.gone = !!(bits & 2); if (i !== this.localPid) p.moving = !!(bits & 4); p.iframes = bits & 8 ? 0.3 : 0; p.shieldT = bits & 16 ? 0 : 1;
    p.over = {}; for (const k of a[20] || []) p.over[k] = true;
    p.hp = a[4]; p.maxHp = a[5]; p.reviveT = a[9];
    if (i !== this.localPid) { p.dashT = a[7]; p.dashCd = a[8]; } // our own dash runs on this device
    p.deaths = a[21] || 0;
    p.level = a[10]; p.xp = a[11]; p.xpNext = a[12]; p.kills = a[13]; p.pending = a[14]; p.up = a[15];
    p.aim = a[3]; p.spd = a[19]; p.slowT = bits & 32 ? 0.2 : 0;
    if (i !== this.localPid || !p.moving) p.facing = NET_FACE[a[2]] || p.facing; // walking: we know best where we look
    p.hurtFlash = a[17]; p.squash = a[18];
    let sig = a[16].join();
    if (p.askSig) { // we already picked: the host just hasn't heard yet
      if (sig === p.askSig && nowSec() - p.askT < 1.5) { p.pending = Math.max(0, p.pending - 1); a[16] = []; sig = p.choiceSig; }
      else { p.askSig = null; p.choiceSig = ''; }
    }
    if (sig !== p.choiceSig) {
      if (p.choice && !a[16].length) p.picked = { choice: p.choice, sel: p.sel, t: 0 }; // the host took our pick: play the pick animation
      p.choiceSig = sig; p.choice = a[16].length ? a[16].map(findUpgrade) : null; p.choiceT = 0; p.sel = 1; p.cardSnd = 0;
    }
    if (i === this.localPid) {
      // our own duck moves on this device (the host follows us); only when we're down does the host's spot count
      const tp = a[22] || 0, far = d2(a[0], a[1], p.x, p.y) > 260 * 260;
      p.farN = far ? (p.farN || 0) + 1 : 0;
      if (p.down || p.gone || tp !== (p.tp || 0) || p.farN > SNAP_HZ) { p.x = a[0]; p.y = a[1]; p.dashT = 0; p.farN = 0; } // the host put us somewhere (a respawn)
      else if (p.kbx !== undefined) { p.x = clampPX(p.x + a[23] - p.kbx); p.y = clampPY(p.y + a[24] - p.kby); } // PvP: hits push us
      p.tp = tp; p.kbx = a[23] || 0; p.kby = a[24] || 0;
      this.myOff = [p.x - a[0], p.y - a[1]]; // the host sees us a little behind: our own shots get moved up to us
    } else netSpot(p, a[0], a[1]);
  });
  // enemies: keep the same objects (so they glide between snapshots)
  const prev = this.clientEnemies, next = new Map(), list = [];
  for (const a of s.e) {
    const id = a[0];
    let e = prev.get(id);
    if (!e) {
      const name = NET_TYPES[a[1]], d = ENEMIES[name] || bossDef(name);
      e = { id, type: name, d, boss: !!(a[6] & 2), elite: !!(a[6] & 64), x: a[2], y: a[3], r: a[6] & 64 ? Math.round(d.r * 1.4) : d.r, anim: rand(0, 10), kx: 0, ky: 0, eggCd: 0, dead: false, flash: 0 };
    }
    netSpot(e, a[2], a[3]);
    e.hp = a[4]; e.maxHp = a[5]; e.flip = !!(a[6] & 1); e.spawnT = a[6] & 4 ? 0.3 : 0;
    e.fuse = a[10] > 0 ? a[10] : -1; e.phase = a[6] & 16 ? 2 : 1; e.slowT = a[6] & 32 ? 1 : 0;
    e.z = a[7] || 0; e.bs = e.st = NET_STATES[((a[8] || 0) + NET_STATES.length - 1) % NET_STATES.length] || ''; e.flash = Math.max(e.flash, a[9] || 0); e.rot = a[11] || 0;
    next.set(id, e); list.push(e);
  }
  // enemies that disappeared were destroyed: give them a little death burst
  for (const [id, e] of prev) if (!next.has(id) && inAnyView(e.x, e.y, 20)) burst(e.x, e.y, e.d.fx === 'goo' ? ['#7ee04a', '#c3ff9a'] : ['#ffd23f', '#fff8e7', '#3d3a52'], 6, 60, 0.35);
  this.clientEnemies = next; this.enemies = list;
  this.boss = list.find(e => e.boss) || null;
  this.shots = s.s.map(a => ({ kind: a[0], x: a[1], y: a[2], vx: a[3], vy: a[4], life: a[5], max: a[6], r: a[7], col: a[8] || '#fff8e7', owner: { id: a[9], weapon: a[10] }, rot: a[11] || 0, ang: a[12] || 0, back: !!a[13], sp: a[14] || 0 }));
  const off = this.myOff;
  for (const b of this.shots) {
    b.x += b.vx * lag; b.y += b.vy * lag; b.life -= lag; b.cx = b.cy = 0;
    const left = 1 - (b.max - b.life) / 0.25; // our own shots leave from where we stand, then join their real path
    if (off && left > 0 && b.owner.id === this.localPid) { b.x += off[0] * left; b.y += off[1] * left; b.cx = -off[0] / 0.25; b.cy = -off[1] / 0.25; }
  }
  const lead = netLead(this.netT);
  this.eshots = s.es.map(a => { const go = a[5] > 0 ? 0 : lag + lead * Math.min(1, (a[8] || 0) / 0.35); return { x: a[0] + a[2] * go, y: a[1] + a[3] * go, vx: a[2], vy: a[3], life: a[4] - go, wait: a[5], s: PROJ_ART[a[6]] || PROJ_ART.seed, sk: a[6], r: a[7] }; });
  this.drops = s.dr.map(a => ({ k: DROP_KINDS[a[0]] || 'xp', x: a[1], y: a[2], z: a[3], v: a[4], bob: this.t + (a[1] * 7 + a[2] * 3) % 10, tgt: null }));
  this.items = s.it.map(a => ({ k: a[0], x: a[1], y: a[2], t: a[3] }));
  this.bombs = s.bm.map(a => ({ x0: a[0], y0: a[1], x1: a[2], y1: a[3], t: a[4], dur: a[5], r: a[6], egg: a[7] === 1, meteor: a[7] === 2 }));
  this.marks = s.mk.map(a => ({ x: a[0], y: a[1], r: a[2], t: a[3], dur: a[4], friendly: a[5] === 1, quake: a[5] === 2 }));
  this.puddles = (s.pd || []).map(a => ({ x: a[0], y: a[1], r: a[2], t: a[3], dur: a[4], lava: a[5] === 1, paint: a[5] > 1 ? a[5] - 1 : 0 }));
  this.fx = s.fx;
  for (const a of s.tx) if (a[8] !== this.localPid) this.texts.push({ x: a[0], y: a[1], str: a[2], col: a[3], life: a[4], max: a[5], sc: a[6], vy: a[7] });
  if (this.texts.length > 90) this.texts.splice(0, this.texts.length - 90);
  this.banners = s.ban;
  this.bossIntro = s.bi ? { t: s.bi.t, name: s.bi.name } : null;
  // one-off things the host did: sounds, impact frames, screen shake
  for (const [q, evs] of s.ev) if (q > this.netT.evq) { this.netT.evq = q; if (lag < 0.6) for (const ev of evs) { // (not after the game was in the background)
    if (ev[0] === 'sfx') { const f = sfx[ev[1]]; if (f) f(...ev.slice(2)); }
    else if (ev[0] === 'sfxn') { if (ev[1] !== this.localPid) sfx[ev[2]](...ev.slice(3)); } // a sound that friend already made themselves
    else if (ev[0] === 'imp') Impact.trigger(ev[1]);
    else if (ev[0] === 'shk' || ev[0] === 'shkp') { // only shake for things near us
      const me = this.players[this.localPid];
      if (ev[0] === 'shkp' ? ev[2] === this.localPid : !me || ev[2] === undefined || d2(me.x, me.y, ev[2], ev[3]) < 170 * 170) for (const v of this.views) v.shake = Math.max(v.shake, ev[1]);
    }
  } }
};
GameScene.prototype.resultsReached = function (res) {
  if (!res) return;
  res.reward = res.extra = null; // that was the host's: ours are worked out here
  if (res.won && this.mode === 'story' && this.level && (this.level.event || this.level.n <= Save.data.story.reached)) { // a level we could play ourselves counts for us too
    const rw = rewardOf(this.level), xw = extraOf(this.level), st = Save.data.story;
    if (!this.level.event) { st.cleared[this.level.n] = true; st.reached = Math.max(st.reached, this.level.n + 1); }
    if (Save.unlock(rw.cat, rw.id)) res.reward = rw;
    if (xw && Save.unlock(xw.cat, xw.id)) res.extra = xw;
    if (!this.level.event) { const b = res.bonus; winMedal(res); res.bonus = b; } // (the host already counted the difficulty's extra coins)
    Save.write();
  }
  res.perk = payRun(res, true); // our own shop bonus, on our own device
  if (this.mode === 'endless') { const k = 'e' + this.np; if (res.t > (Save.data.best[k] || 0)) Save.data.best[k] = res.t; Save.write(); }
  if (res.won) { sfx.win(); Music.play('dawn'); } else { sfx.over(); Music.play('elegy'); }
};
// host: apply what a friend asked for
GameScene.prototype.applyClientInput = function (from, msg) {
  const pid = Net.idToPid[from];
  if (pid === undefined || pid === 0) return;
  const r = Net.inputs[pid];
  if (msg.q) { if (msg.q <= (r.q || 0)) return; r.q = msg.q; } // an older one that took a detour
  r.mx = clamp(Number(msg.mx) || 0, -1, 1); r.my = clamp(Number(msg.my) || 0, -1, 1);
  if (Number.isFinite(msg.x) && Number.isFinite(msg.y)) { r.x = clamp(msg.x, 8, WORLD_SIZE - 8); r.y = clamp(msg.y, 10, WORLD_SIZE - 6); r.tp = msg.tp || 0; }
  if (Number.isFinite(msg.c)) { r.c = msg.c; r.at = performance.now(); }
  if (msg.dn > (r.dn || 0)) { r.dn = msg.dn; r.dash = [clamp(Number(msg.dx) || 0, -1, 1), clamp(Number(msg.dy) || 0, -1, 1)]; } // they dashed: every message says how many times so far
  if (Number.isFinite(msg.aim)) r.aim = msg.aim; // PvP: where they aim, and whether they shoot
  r.fire = !!msg.fire; r.dist = clamp(Number(msg.dist) || 0, 0, 400);
  if (msg.pause && this.state === 'play') this.pause(pid);
  if (msg.resume && this.state === 'paused') this.resume();
  const p = this.players[pid];
  if (!p || p.gone) return;
  if (Number.isInteger(msg.sel) && !r.ok) p.sel = clamp(msg.sel, 0, 2);
  if (msg.pn > (r.pn || 0)) { // they picked a card (which one, out of which three)
    r.pn = msg.pn;
    if (p.choice && p.choice.map(c => c.k).join() === msg.ps) { p.sel = clamp(msg.pi | 0, 0, 2); r.ok = true; }
  }
};
GameScene.prototype.localMove = function () {
  const mv = Input.move(0, this.pvp ? 2 : 1); // PvP: the arrow keys aim, so only WASD walks
  const s = this.sticks[this.localPid];
  if (s) { const dx = s.x - s.bx, dy = s.y - s.by, dl = Math.hypot(dx, dy); if (dl > 2) { const m = Math.min(1, dl / STICK_R); mv.x += dx / dl * m; mv.y += dy / dl * m; } }
  const l = Math.hypot(mv.x, mv.y);
  if (l > 1) { mv.x /= l; mv.y /= l; }
  return mv;
};
// friend's device: show our own screen, send our inputs to the host, keep everything moving in between snapshots
GameScene.prototype.clientUpdate = function (dt) {
  const acts = Input.menu();
  this.stepSnaps();
  if (this.state === 'results') { this.updateResults(dt, acts); this.clientTick(dt); return; }
  if (this.state === 'paused') { this.updatePause(dt, acts); this.updateCameras(dt); return; }
  if (acts.start) { this.pause(); return; }
  this.handlePointers();
  this.ui.update(dt, null);
  this.clientTick(dt);
  const mv = this.localMove();
  const me = this.players[this.localPid];
  // a dash from the keyboard, a pad or the touch button (handlePointers sets wantDash)
  const dashHit = Input.dash(0, 1) || this.wantDash; this.wantDash = false;
  if (me) me.dashCd = Math.max(0, (me.dashCd || 0) - dt);
  if (me && !me.down && this.state === 'play' && !picking(me) && !inCine()) {
    // our duck moves right here on our screen (dashes too), the host just follows
    me.dashBuf = dashHit ? DASH_BUF : Math.max(0, (me.dashBuf || 0) - dt);
    if (me.dashBuf > 0 && me.dashCd <= 0) {
      me.dashBuf = 0;
      let dx = mv.x, dy = mv.y, l = Math.hypot(dx, dy);
      if (l < 0.1) { dx = me.facing === 'left' ? -1 : me.facing === 'right' ? 1 : 0; dy = me.facing === 'up' ? -1 : me.facing === 'down' ? 1 : 0; l = 1; }
      const sp = pSpeed(me) * 3.6;
      this.dashN = (this.dashN || 0) + 1; this.dashDir = [r2(dx / l), r2(dy / l)]; this.inAcc = 1; // tell the host at once
      sfx.quack(1.15); floatText(me.x + rand(-4, 4), me.y - 18, 'QUACK!', PCOL[me.id], 0.5);
      me.dvx = dx / l * sp; me.dvy = dy / l * sp; me.dashT = 0.18; me.dashCd = pDashCd(me);
      burst(me.x, me.y, ['#e9f5db', '#c9e4a6'], 6, 40, 0.35);
    }
    let vx, vy;
    if (me.dashT > 0) { me.dashT -= dt; vx = me.dvx; vy = me.dvy; me.ghosts.push({ x: me.x, y: me.y, t: 0.18, facing: me.facing }); }
    else { const sp = pSpeed(me) * (me.slowT > 0 ? 0.55 : 1); vx = mv.x * sp; vy = mv.y * sp; }
    me.x = clampPX(me.x + vx * dt); me.y = clampPY(me.y + vy * dt);
    me.moving = Math.hypot(mv.x, mv.y) > 0.1; me.mvx = mv.x; me.mvy = mv.y;
    if (me.moving) {
      me.moved = true;
      const ax = Math.abs(mv.x), ay = Math.abs(mv.y);
      if (!this.pvp && (ax > ay * 1.15 || ay > ax * 1.15)) { const nf = ax > ay ? (mv.x < 0 ? 'left' : 'right') : mv.y < 0 ? 'up' : 'down'; if (nf !== me.facing) { me.facing = nf; me.turnT = 0.14; } }
    }
  } else if (me) { me.dashT = me.dashBuf = 0; me.moving = false; }
  if (me && me.pending > 0 && me.choice) { // level-up cards: move the highlight here, the host applies the pick
    const menu = Input.menuFor(0, 1);
    if (menu.left) { me.sel = (me.sel + 2) % 3; sfx.uiMove(); }
    if (menu.right) { me.sel = (me.sel + 1) % 3; sfx.uiMove(); }
    if (menu.ok && me.choiceT > CARD_READY) this.pickOnline(me, me.sel);
  }
  let aim = null; // PvP: aim here, the host shoots for us
  if (this.pvp && me) { aim = me.down || this.state !== 'play' ? { ang: null, fire: false, dist: 0 } : localAim(me, mv, true); if (aim.ang !== null) me.aim = aim.ang; me.firing = aim.fire; }
  this.inAcc += dt;
  if (this.inAcc >= 1 / 30) {
    this.inAcc = 0;
    const m = { t: 'in', q: this.inQ = (this.inQ || 0) + 1, c: r1(performance.now()), mx: r2(mv.x), my: r2(mv.y), sel: me ? me.sel : 1 };
    if (me && this.netT && this.netT.cur) { m.x = r1(me.x); m.y = r1(me.y); m.tp = me.tp || 0; }
    if (this.dashN) { m.dn = this.dashN; m.dx = this.dashDir[0]; m.dy = this.dashDir[1]; }
    if (this.pickN) { m.pn = this.pickN; m.ps = this.pickSig; m.pi = this.pickI; }
    if (aim) { m.aim = r2(me.aim); m.fire = aim.fire ? 1 : 0; m.dist = ri(aim.dist); }
    Net.sendIn(m);
  }
};
// the cosmetic side of the simulation, so the friend's screen looks alive between snapshots
GameScene.prototype.clientTick = function (dt) {
  this.t += dt; this.hintT += dt;
  if (this.bossIntro) this.bossIntro.t += dt;
  if (inCine() && this.boss) this.boss.spawnT = 0;
  this.tickCosmetics(dt);
  for (const p of this.players) {
    p.hurtFlash = Math.max(0, p.hurtFlash - dt); p.squash = Math.max(0, p.squash - dt); p.turnT = Math.max(0, p.turnT - dt);
    if (p.choice) p.choiceT += dt;
    if (p.id !== this.localPid) {
      if (p.dashT > 0) { p.dashT -= dt; p.ghosts.push({ x: p.x, y: p.y, t: 0.18, facing: p.facing }); } // a friend's dash: leave afterimages
    }
    if (p.mvx === undefined) { p.mvx = 0; p.mvy = 0; }
    p.eggAng += dt * eggSpeed(p);
    tickPicked(p, dt); dustFor(p, dt); heartbeatFor(p, dt);
    updateTrail(p, dt);
  }
  for (const e of this.enemies) {
    e.anim += dt; e.flash = Math.max(0, e.flash - dt);
  }
  for (const b of this.shots) {
    if (b.kind === 'flame') { const k = Math.pow(0.08, dt); b.vx *= k; b.vy *= k; b.r = 2 + (1 - b.life / b.max) * 4; }
    else if (b.kind === 'rocket') rocketSmoke(b);
    else if (b.kind === 'vortex') { const k = Math.pow(0.35, dt); b.vx *= k; b.vy *= k; }
    b.x += (b.vx + (b.cx || 0)) * dt; b.y += (b.vy + (b.cy || 0)) * dt; b.life -= dt; b.rot += dt * 18;
    if (b.cx !== undefined && b.max - b.life > 0.25) b.cx = b.cy = 0;
  }
  this.shots = this.shots.filter(b => b.life > 0);
  for (const b of this.eshots) { if (b.wait > 0) b.wait -= dt; else { b.x += b.vx * dt; b.y += b.vy * dt; } b.life -= dt; }
  this.eshots = this.eshots.filter(b => b.life > 0);
  for (const g of this.drops) g.bob += dt;
  for (const k of this.items) k.t += dt;
  for (const b of this.bombs) b.t += dt;
  for (const m of this.marks) m.t += dt;
  for (const q of this.puddles) q.t += dt;
  for (const f of this.fx) f.t += dt;
  this.fx = this.fx.filter(f => f.t < f.dur);
  for (const t of this.texts) { t.y += t.vy * dt; t.vy *= 0.94; t.life -= dt; }
  this.texts = this.texts.filter(t => t.life > 0);
  for (const b of this.banners) b.t += dt;
  this.banners = this.banners.filter(b => b.t < b.dur);
  updateParticles(dt);
  this.updateCameras(dt);
};

// ================================================================ boot: the online menu is one of the title buttons (see scenes.js)
