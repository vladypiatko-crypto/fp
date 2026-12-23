# Builds www/js/soundbank.js: every recording the game plays, trimmed, levelled and packed as small MP3s.
#   python3 scripts/build-sounds.py <folder with the downloaded recordings> <folder of the VSCO 2 CE orchestra>
# What each sound is made from is listed below and in sounds/CREDITS.md (all of it CC0). Needs: numpy, ffmpeg.
import base64, json, os, subprocess, sys, tempfile
import numpy as np
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, ORCH = sys.argv[1], sys.argv[2]
DUMP = sys.argv[3] if len(sys.argv) > 3 else None # also writes the finished sounds as WAV files, to check them
SR = 32000

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
def rms(x, w): # loudest stretch of w seconds
    n = max(1, int(w * SR)); c = np.cumsum(np.concatenate([[0], x * x])); n = min(n, len(x))
    return float(np.sqrt(np.max(c[n:] - c[:-n]) / n))
def highpass(x, f):
    X = np.fft.rfft(x); k = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / np.maximum(k, 1e-3)) ** 8); return np.fft.irfft(X, len(x))
def finish(x, target, w=0.05, peak=0.95):
    g = target / max(1e-9, rms(x, w)); y = x * g
    over = np.abs(y) > 0.8 # round off the few peaks that would clip
    y[over] = np.sign(y[over]) * (0.8 + 0.18 * np.tanh((np.abs(y[over]) - 0.8) / 0.18))
    return y

# ---------------------------------------------------------------- effects: name -> [(file, seconds, start or None)]
P = 'packs/'
BG, WM, C, BF, SF, WS, RPG = P + '25-CC0-bang-sfx/', P + '100-CC0-wood-metal-SFX/', P + '100-CC0-SFX_0/', P + 'sfx_breaking_and_falling/', P + 'sci-fi_sounds/', P + 'water-splash-slime-sfx/', P + 'RPGsounds_Kenney/'
FX = json.load(open(os.path.join(ROOT, 'sounds/effects.json')))
def effect(name, i, spec):
    f, dur = spec['file'], spec['dur']
    x = load(os.path.join(SRC, f)); x = highpass(x, spec.get('low', 45))
    if 'at' in spec: s = int(spec['at'] * SR)
    else:
        a = np.abs(x); s = int(np.argmax(a > 0.05 * a.max())); s = max(0, s - int(0.003 * SR))
    y = x[s:s + int(dur * SR)].copy()
    fi, fo = int(spec.get('in', 0.002) * SR), int(min(spec.get('out', dur * 0.45), dur) * SR)
    y[:fi] *= np.linspace(0, 1, fi); n = min(fo, len(y)); y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return finish(y, 0.25)

# ---------------------------------------------------------------- beds that go round and round
def loop(spec):
    x = highpass(load(os.path.join(SRC, spec['file'])), spec.get('low', 60)); L, F, pad = int(spec['dur'] * SR), int(1.2 * SR), int(0.15 * SR)
    s = int(spec.get('at', 0.5) * SR); y = x[s:s + L + F].copy(); assert len(y) == L + F, spec
    k = np.linspace(0, np.pi / 2, F); y[:F] = y[:F] * np.sin(k) + y[L:] * np.cos(k); y = y[:L] # the end fades into the start
    return finish(np.concatenate([y, y[:pad]]), 0.16, 0.5)

# ---------------------------------------------------------------- instruments: note -> file, how long it rings
V = 'Strings/Violin Section/'
INST = {
    'violin': dict(dir=V + 'susVib/VlnEns_susVib_%s_v2.wav', dur=2.2, notes={'G2': 55, 'D3': 62, 'A3': 69, 'E4': 76, 'B4': 83}, out=0.5),
    'spic': dict(dir=V + 'Spic/VlnEns_Spic_%s_v2_rr1.wav', dur=0.6, notes={'B2': 59, 'F#3': 66, 'C4': 72, 'G4': 79, 'D5': 86}, out=0.35),
    'pad': dict(dir='Strings/Viola Section/susvib/ViolaEns_susvib_%s_v1_1.wav', dur=5.2, notes={'D2': 50, 'G2': 55, 'D3': 62, 'A3': 69}, out=1.2),
    'cello': dict(dir='Strings/Cello Section/susvib/susvib_%s_v3_1.wav', dur=2.4, notes={'C1': 36, 'G1': 43, 'D2': 50, 'A2': 57}, out=0.7),
    'cspic': dict(dir='Strings/Cello Section/spic/spic_%s_v2_RR1.wav', dur=0.6, notes={'C1': 36, 'G1': 43, 'D2': 50, 'A2': 57}, out=0.35),
    'flute': dict(dir='Woodwinds/Flute/susvib/LDFlute_susvib_%s_v1_1.wav', dur=2.2, notes={'E3': 64, 'C4': 72, 'A4': 81, 'E5': 88}, out=0.6),
    'harp': dict(dir='Strings/Harp/KSHarp_%s_mf.wav', dur=1.7, notes={'E3': 52, 'B3': 59, 'F4': 65, 'C5': 72, 'G5': 79, 'D6': 86}, out=1.0),
    'horn': dict(dir='Brass/F Horn/sus/MOHorn_sus_%s_1.wav', dur=2.0, notes={'D2_v4': 50, 'A2_v3': 57, 'C3_v4': 60, 'D4_v1': 74}, out=0.6),
    'piano': dict(dir='Keys/Upright Nr1/UR1_%s_mf_RR1.wav', dur=1.9, notes={'G3': 55, 'G4': 67, 'C5': 72, 'G5': 79}, out=1.1),
    'glock': dict(dir='Percussion/Glock/glock_medium_%s.wav', dur=1.1, notes={'C5': 84, 'G5': 91, 'C6': 96}, out=0.9),
    'bell': dict(dir='Percussion/TB_hit_%s_v4_rr1.wav', dur=3.6, notes={'C5': 72}, out=2.6),
    'timp': dict(dir='Percussion/Timpani/Timpani%s_Hit_v3_rr1_Sum.wav', dur=1.5, notes={'3': 0}, out=1.1),
    'bdrum': dict(dir='Percussion/BDrumNewhit_v%s_rr1_Sum.wav', dur=1.3, notes={'6': 0}, out=1.0),
    'snare': dict(dir='Percussion/Snare2-HitSN_v3_rr1_%s.wav', dur=0.3, notes={'Sum': 0}, out=0.2),
    'taps': dict(dir='Percussion/Snare2-taps_v2_rr1_%s.wav', dur=0.14, notes={'Sum': 0}, out=0.1),
    'sleigh': dict(dir='Percussion/Sleighbells_Hit_v1_rr1_%s.wav', dur=0.5, notes={'Mid': 0}, out=0.35),
}
def note(name, spec, key):
    x = highpass(load(os.path.join(ORCH, spec['dir'] % key)), 28); a = np.abs(x); held = name in ('violin', 'pad', 'cello', 'flute', 'horn')
    s = int(np.argmax(a > (0.12 if held else 0.04) * a.max())); s = max(0, s - int(0.002 * SR)); y = x[s:s + int(spec['dur'] * SR)].copy()
    n = int(spec['out'] * SR); y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; y[:64] *= np.linspace(0, 1, 64)
    return finish(y, 0.2, 0.4 if held else 0.05)

jobs = [(f'{n}{i or ""}', effect, (n, i, s), 48 if s['dur'] < 1.5 else 40) for n, l in FX['effects'].items() for i, s in enumerate(l)]
jobs += [('~' + n, loop, (s,), 40) for n, s in FX['loops'].items()]
jobs += [(f'{n}:{m}', note, (n, s, k), 40) for n, s in INST.items() for k, m in s['notes'].items()]
def run(j):
    name, fn, args, kb = j; y = fn(*args)
    pcm = np.clip(y, -1, 1).astype(np.float32).tobytes()
    if DUMP: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(DUMP, name.replace(':', '_').replace('~', 'loop_') + '.wav')], input=pcm, check=True)
    with tempfile.NamedTemporaryFile(suffix='.mp3') as t:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-map_metadata', '-1', '-id3v2_version', '0', t.name], input=pcm, check=True)
        b = open(t.name, 'rb').read()
    return name, len(y) / SR, b
with ThreadPoolExecutor(4) as ex: out = list(ex.map(run, jobs))
with open(os.path.join(ROOT, 'www/js/soundbank.js'), 'w') as f:
    f.write("'use strict';\n// Real recordings, all CC0 (see sounds/CREDITS.md). Made by scripts/build-sounds.py, do not edit.\nSOUNDBANK = {\n")
    for n, d, b in out: f.write(f"  '{n}': '{base64.b64encode(b).decode()}',\n")
    f.write('};\n')
print(len(out), 'sounds,', round(sum(o[1] for o in out)), 's,', sum(len(o[2]) for o in out) // 1024, 'KB')
