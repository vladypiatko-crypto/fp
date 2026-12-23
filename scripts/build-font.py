# Turns the pixel letters in www/js/engine.js (FONT) into a real font for the typing box: www/js/pixelfont.js
# Run after changing a letter: python3 scripts/build-font.py   (needs: node, pip install fonttools)
import base64, io, json, os, subprocess
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = open(os.path.join(ROOT, 'www/js/engine.js'), encoding='utf-8').read()
js = src[src.index('const FONT = {'):src.index('// atlas rows')] + 'process.stdout.write(JSON.stringify(FONT))'
FONT = json.loads(subprocess.run(['node', '-e', js], capture_output=True, check=True, encoding='utf-8').stdout)
PX = 100
def draw(rows):
    pen = TTGlyphPen(None)
    for i, row in enumerate(rows):
        y = (len(rows) - 1 - i) * PX
        x = 0
        while x < len(row): # runs of pixels become one box
            if row[x] == '1':
                a = x
                while x < len(row) and row[x] == '1': x += 1
                for n, p in enumerate([(a * PX, y), (a * PX, y + PX), (x * PX, y + PX), (x * PX, y)]): (pen.moveTo if n == 0 else pen.lineTo)(p)
                pen.closePath()
            else: x += 1
    return pen.glyph()
order, glyphs, adv, cmap = ['.notdef'], {'.notdef': draw(['111', '101', '101', '101', '101', '111'])}, {'.notdef': (4 * PX, 0)}, {}
for ch, rows in FONT.items():
    n = 'u%04X' % ord(ch); order.append(n); glyphs[n] = draw(rows); adv[n] = ((len(rows[0]) + 1) * PX, 0)
    for c in {ch, ch.lower()}:
        if len(c) == 1: cmap[ord(c)] = n
fb = FontBuilder(8 * PX, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({k: (v[0], getattr(glyphs[k], 'xMin', 0) or 0) for k, v in adv.items()})
fb.setupHorizontalHeader(ascent=7 * PX, descent=-PX); fb.setupNameTable({'familyName': 'Quack', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=7 * PX, sTypoDescender=-PX, usWinAscent=7 * PX, usWinDescent=PX); fb.setupPost()
fb.font['head'].created = fb.font['head'].modified = 0; fb.font.recalcTimestamp = False; fb.font.flavor = 'woff'
out = io.BytesIO(); fb.font.save(out)
open(os.path.join(ROOT, 'www/js/pixelfont.js'), 'w').write("'use strict';\n// made by scripts/build-font.py from the letters in engine.js\nconst PIXEL_FONT = 'data:font/woff;base64," + base64.b64encode(out.getvalue()).decode() + "';\n")
print(len(order), 'letters,', len(out.getvalue()), 'bytes')
