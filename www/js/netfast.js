'use strict';
/* QUACK ATTACK! — the fast lane for online play.
 * The normal connection delivers everything, in order: one lost packet holds up all that follow, and the game stands
 * still and then jumps. So snapshots and inputs travel on a second channel where a lost one is simply skipped (the
 * next is already on its way), and everything that must not get lost (a dash, a picked card, sounds) is repeated.
 * A friend's screen plays the host's world a moment behind (just long enough to even out this connection), always
 * at the same speed, no matter how unevenly the snapshots arrive. */

const FAST_ID = 77, FAST_MAX = 48 * 1024; // bytes waiting to go out before a slow friend skips a snapshot
const NetFast = {
  zipOk: typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined' && typeof Response !== 'undefined',
  async pipe(data, stream) {
    const w = stream.writable.getWriter();
    w.write(data).catch(() => {}); w.close().catch(() => {});
    return new Response(stream.readable).arrayBuffer();
  },
  zip(str) { return this.pipe(new TextEncoder().encode(str), new CompressionStream('deflate')); },
  async unzip(buf) { return new TextDecoder().decode(await this.pipe(new Uint8Array(buf), new DecompressionStream('deflate'))); },
  // both devices open the same channel number, so there is nothing to negotiate
  open(conn, onMsg, max) {
    const pc = conn.peerConnection;
    if (!pc) return null;
    try {
      const dc = pc.createDataChannel('fast', { negotiated: true, id: FAST_ID, ordered: false, maxRetransmits: 0 });
      dc.binaryType = 'arraybuffer';
      dc.onmessage = async ev => {
        try {
          const d = ev.data;
          if ((d.length || d.byteLength || 0) > max) return;
          const m = JSON.parse(typeof d === 'string' ? d : await NetFast.unzip(d));
          if (m && typeof m === 'object') onMsg(m);
        } catch (e) { /* a broken message: skip it */ }
      };
      return dc;
    } catch (e) { return null; } // then everything goes over the normal connection
  },
  ready: dc => !!dc && dc.readyState === 'open',
  push(dc, data) { if (dc.bufferedAmount < FAST_MAX) try { dc.send(data); } catch (e) { /* closing */ } },
};
Object.assign(Net, {
  // host: the newest state of the world to every friend
  async sendSnap(snap) {
    const r = Hub.room; if (!r || r.state !== 'game') return;
    const quick = [], slow = [];
    for (const m of r.members) if (m.conn) (NetFast.ready(m.conn.fast) ? quick : slow).push(m);
    if (slow.length) {
      const out = { t: 'relayed', from: r.hostId, msg: snap }, str = JSON.stringify(out);
      for (const m of slow) { const dc = m.conn.dataChannel; if (!dc || dc.bufferedAmount < 2 * FAST_MAX) Hub.to(m, out, str); }
    }
    if (!quick.length) return;
    const str = JSON.stringify(snap);
    let small = null;
    if (NetFast.zipOk && quick.some(m => m.zip)) try { small = await NetFast.zip(str); } catch (e) { small = null; }
    for (const m of quick) if (NetFast.ready(m.conn.fast)) NetFast.push(m.conn.fast, small && m.zip ? small : str);
  },
  // friend: what we're doing, to the host
  sendIn(m) {
    if (this.conn && NetFast.ready(this.conn.fast)) NetFast.push(this.conn.fast, JSON.stringify(m)); else this.relay('host', m);
  },
});

// ================================================================ a friend's screen: the host's snapshots on an even timeline
const snapTable = s => s.map || (s.map = new Map(s.e.map(a => [a[0], a])));
GameScene.prototype.queueSnap = function (s) {
  if (s.g !== this.net.seed) return; // left over from the last game
  const N = this.netT || (this.netT = { raw: [], q: [], cur: null, clock: null, at: 0, base: 0, want: 90, delay: 90, last: 0, evq: 0, ping: 0 });
  if (s.q <= N.last || N.q.some(x => x.q === s.q)) return;
  const now = performance.now();
  // the quickest message of the last few seconds is our best guess at the host's clock; the rest shows how uneven it is
  N.raw.push(now - s.h); if (N.raw.length > 80) N.raw.shift();
  const st = N.raw.slice().sort((a, b) => a - b);
  N.base = st[0];
  N.want = clamp(1000 / SNAP_HZ + st[Math.floor((st.length - 1) * 0.92)] - st[0] + 6, 60, 260);
  const ak = s.ak && s.ak[this.localPid];
  if (ak) { const ms = clamp(now - ak, 0, 2000); N.ping = N.ping ? N.ping * 0.85 + ms * 0.15 : ms; }
  let i = N.q.length; while (i > 0 && N.q[i - 1].q > s.q) i--;
  N.q.splice(i, 0, s);
  if (N.q.length > 60) N.q.shift();
};
// every frame: move our clock on, take over the snapshots it has passed, and place everybody in between
GameScene.prototype.stepSnaps = function () {
  const N = this.netT; if (!N) return;
  const now = performance.now(), ms = Math.min(500, now - (N.at || now)); N.at = now;
  N.delay += (N.want - N.delay) * Math.min(1, ms / 1000 * (N.want > N.delay ? 3 : 0.4));
  const aim = now - N.base - N.delay;
  if (N.clock === null || Math.abs(aim - N.clock) > 350) N.clock = aim;
  else N.clock += ms + clamp(aim - N.clock - ms, -ms * 0.12, ms * 0.12); // catch up or wait so gently that nobody sees it
  while (N.q.length && (!N.cur || N.q[0].h <= N.clock)) {
    const s = N.q.shift();
    N.cur = s; N.last = s.q;
    this.applySnapshot(s, Math.max(0, N.clock - s.h) / 1000);
  }
  if (!N.cur) return;
  const cur = N.cur, nx = N.q[0], span = nx ? Math.max(1, nx.h - cur.h) : 1;
  const k = nx ? clamp((N.clock - cur.h) / span, 0, 1) : 0, late = nx ? 0 : clamp(N.clock - cur.h, 0, 120) / 1000, fade = Math.exp(-ms / 90);
  const place = (o, b, ix) => {
    let x, y;
    if (b && Math.abs(b[ix] - o.hx) < 130 && Math.abs(b[ix + 1] - o.hy) < 130) {
      x = o.hx + (b[ix] - o.hx) * k; y = o.hy + (b[ix + 1] - o.hy) * k;
      o.nvx = (b[ix] - o.hx) / span * 1000; o.nvy = (b[ix + 1] - o.hy) / span * 1000;
    } else { x = o.hx + (o.nvx || 0) * late; y = o.hy + (o.nvy || 0) * late; } // nothing newer yet: keep going for a moment
    if (o.fix) { // after a gap: slide over to the right spot instead of jumping
      o.fix = false; const dx = o.x - x, dy = o.y - y, d = Math.abs(dx) + Math.abs(dy);
      if (d > 4 && d < 60) { o.ox = dx; o.oy = dy; }
    }
    if (o.ox || o.oy) { o.ox *= fade; o.oy *= fade; if (Math.abs(o.ox) + Math.abs(o.oy) < 0.3) o.ox = o.oy = 0; x += o.ox; y += o.oy; }
    o.x = x; o.y = y;
  };
  for (const e of this.enemies) place(e, nx && snapTable(nx).get(e.id), 2);
  for (const p of this.players) if (p.id !== this.localPid && p.hx !== undefined) place(p, nx && nx.p[p.id], 0);
};
// a new spot from the host for a robot or a friend's duck
function netSpot(o, x, y) { if (o.hx === undefined) { o.x = x; o.y = y; } else o.fix = true; o.hx = x; o.hy = y; }
// how far ahead robots' bullets are shown: where they'll be when our next step reaches the host (so what you dodge is dodged)
const netLead = N => clamp((N.delay + N.ping) / 1000, 0, 0.22);

// our pick shows right away; the host hears about it with the next messages (repeated, so it can't get lost)
GameScene.prototype.pickOnline = function (p, i) {
  if (!p.choice) return;
  p.sel = i; this.pickN = (this.pickN || 0) + 1; this.pickSig = p.choiceSig; this.pickI = i;
  p.askSig = p.choiceSig; p.askT = nowSec();
  p.picked = { choice: p.choice, sel: i, t: 0 }; p.choice = null; p.pending = Math.max(0, p.pending - 1);
  sfx.pickup(); this.inAcc = 1;
};
// signal bars: how long a message takes to the host and back
function drawPing(x, y) {
  const N = R.netT; if (!N || !N.ping) return;
  const ms = Math.round(N.ping), n = ms < 90 ? 3 : ms < 200 ? 2 : 1, col = [0, '#ff4d6d', '#ffd23f', '#51cf66'][n];
  for (let i = 0; i < 3; i++) { ctx.fillStyle = OUT; ctx.fillRect(x + i * 3 - 1, y + 3 - i * 2, 4, 4 + i * 2); }
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i < n ? col : '#4a4460'; ctx.fillRect(x + i * 3, y + 4 - i * 2, 2, 2 + i * 2); }
  text(fmt('{0} MS', ms), x + 12, y, col, 1, 0);
}
