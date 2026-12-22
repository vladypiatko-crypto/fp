'use strict';
/* QUACK ATTACK! — the score of THE LAST SIGNAL.
 * New songs for the opening, the title, the cutscenes and the finale, and darker versions of the older ones.
 * On top of bass and mel (see Music in engine.js) a song can have:
 *   pad: chords, spread evenly over the four bars   arp: plays the chord notes one after another, that many octaves up
 *   drums: 'war' (big slow drums) or 'pulse' (a heartbeat)   hold: how long the lead rings   oct: doubles the lead an octave down */

// major to minor: lower the third, the sixth and the seventh above the key note
function toMinor(name, key) {
  const s = SONGS[name], f = n => { if (!n) return 0; const d = (((n - key) % 12) + 12) % 12; return d === 4 || d === 9 || d === 11 ? n - 1 : n; };
  s.bass = s.bass.map(f); s.mel = s.mel.map(f);
}
[['beach', 0], ['sky', 2], ['candy', 0], ['jungle', 7], ['calm', 5]].forEach(([n, k]) => toMinor(n, k));
Object.assign(SONGS.candy, { bpm: 104, lead: 'triangle', drums: 'pulse', bright: 500 }); // a music box somebody left running
Object.assign(SONGS.beach, { bpm: 118, drums: 'full' });
for (const n of ['boss', 'final']) Object.assign(SONGS[n], { oct: true, padVol: 0.014 });

Object.assign(SONGS, {
  // title: a slow theme for a long night
  saga: {
    bpm: 80, lead: 'triangle', drums: 'pulse', hold: 6, padVol: 0.017, bright: 820,
    bass: [45, 0, 0, 0, 45, 0, 0, 0, 41, 0, 0, 0, 41, 0, 0, 0, 36, 0, 0, 0, 36, 0, 0, 0, 40, 0, 0, 0, 40, 0, 44, 0],
    mel: [76, 0, 0, 0, 0, 0, 72, 0, 71, 0, 0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 0, 0, 69, 0, 65, 0, 0, 0, 0, 0, 0, 0,
      67, 0, 0, 0, 72, 0, 0, 0, 76, 0, 0, 0, 74, 0, 72, 0, 71, 0, 0, 0, 0, 0, 0, 0, 68, 0, 0, 0, 64, 0, 0, 0],
    pad: [[57, 64, 69, 72], [53, 60, 65, 69], [48, 55, 64, 67], [52, 59, 64, 68]],
  },
  // something is out there
  dread: {
    bpm: 66, lead: 'triangle', drums: 'pulse', hold: 7, padVol: 0.02, bright: 420,
    bass: [33, 0, 0, 0, 0, 0, 0, 0, 33, 0, 0, 0, 0, 0, 0, 0, 32, 0, 0, 0, 0, 0, 0, 0, 31, 0, 0, 0, 32, 0, 0, 0],
    mel: [0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 68, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    pad: [[45, 52, 58], [45, 52, 57], [44, 51, 56], [43, 50, 56]],
  },
  // for what was lost
  elegy: {
    bpm: 62, lead: 'triangle', drums: null, hold: 7, padVol: 0.018, bright: 760,
    bass: [38, 0, 0, 0, 45, 0, 0, 0, 34, 0, 0, 0, 41, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0],
    mel: [74, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 74, 0, 0, 0, 70, 0, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 70, 0, 0, 0,
      69, 0, 0, 0, 72, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0],
    pad: [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]],
  },
  // the iron flock marches (120 bpm: half a second a beat, the opening cuts to it)
  march: {
    bpm: 120, lead: 'sawtooth', drums: 'war', oct: true, hold: 2, padVol: 0.02, bright: 1000,
    bass: [38, 0, 38, 38, 38, 0, 38, 0, 34, 0, 34, 34, 34, 0, 34, 0, 36, 0, 36, 36, 36, 0, 36, 0, 33, 0, 33, 33, 37, 0, 33, 0],
    mel: [74, 0, 0, 0, 74, 0, 77, 0, 81, 0, 0, 0, 79, 0, 77, 0, 77, 0, 0, 0, 74, 0, 70, 0, 74, 0, 0, 0, 0, 0, 0, 0,
      72, 0, 0, 0, 72, 0, 76, 0, 79, 0, 0, 0, 77, 0, 76, 0, 73, 0, 0, 0, 76, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0],
    pad: [[50, 57, 62, 65], [46, 53, 58, 65], [48, 55, 60, 64], [45, 52, 57, 61]],
  },
  // chapter 7: a promise, kept
  oath: {
    bpm: 132, lead: 'square', drums: 'full', oct: true, padVol: 0.02, bright: 1100, arp: 1,
    bass: [45, 0, 45, 45, 0, 45, 52, 0, 41, 0, 41, 41, 0, 41, 48, 0, 36, 0, 36, 36, 0, 36, 43, 0, 43, 0, 43, 43, 0, 43, 47, 0],
    mel: [76, 0, 0, 0, 0, 0, 74, 0, 72, 0, 0, 74, 0, 0, 76, 0, 77, 0, 0, 0, 76, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0,
      67, 0, 0, 0, 72, 0, 0, 0, 76, 0, 0, 77, 0, 0, 79, 0, 79, 0, 0, 0, 78, 0, 74, 0, 71, 0, 0, 0, 0, 0, 0, 0],
    pad: [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]],
  },
  // wind over ice
  frost: {
    bpm: 104, lead: 'triangle', drums: 'war', hold: 4, padVol: 0.022, bright: 900, arp: 1,
    bass: [40, 0, 0, 40, 0, 0, 40, 0, 36, 0, 0, 36, 0, 0, 36, 0, 38, 0, 0, 38, 0, 0, 38, 0, 35, 0, 0, 35, 0, 0, 39, 0],
    mel: [83, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 78, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0,
      74, 0, 0, 0, 0, 0, 0, 0, 78, 0, 0, 0, 81, 0, 0, 0, 79, 0, 0, 0, 78, 0, 0, 0, 75, 0, 0, 0, 0, 0, 0, 0],
    pad: [[52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66], [47, 54, 59, 63]],
  },
  // the Keeper
  keeper: {
    bpm: 160, lead: 'sawtooth', drums: 'full', oct: true, padVol: 0.026, bright: 1300,
    bass: [38, 38, 38, 50, 38, 38, 49, 50, 39, 39, 39, 51, 39, 39, 50, 51, 34, 34, 34, 46, 34, 34, 45, 46, 33, 33, 33, 45, 37, 37, 44, 45],
    mel: [86, 0, 0, 85, 0, 0, 82, 0, 81, 0, 0, 0, 77, 0, 74, 0, 75, 0, 0, 79, 0, 0, 82, 0, 87, 0, 0, 0, 86, 0, 82, 0,
      82, 0, 0, 81, 0, 0, 77, 0, 74, 0, 0, 0, 70, 0, 74, 0, 73, 0, 0, 76, 0, 0, 79, 0, 82, 0, 81, 0, 79, 0, 76, 0],
    pad: [[50, 57, 62, 65], [51, 58, 63, 67], [46, 53, 58, 62], [45, 52, 57, 61]],
  },
  // the ice breaks up
  dawn: {
    bpm: 74, lead: 'triangle', drums: null, hold: 7, padVol: 0.02, bright: 1200, arp: 1,
    bass: [41, 0, 0, 0, 48, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0, 45, 0, 0, 0, 40, 0, 0, 0],
    mel: [72, 0, 0, 0, 77, 0, 0, 0, 81, 0, 0, 0, 79, 0, 77, 0, 79, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0,
      74, 0, 0, 0, 79, 0, 0, 0, 83, 0, 0, 0, 81, 0, 79, 0, 81, 0, 0, 0, 0, 0, 76, 0, 72, 0, 0, 0, 0, 0, 0, 0],
    pad: [[53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67], [57, 60, 64, 69]],
  },
});
