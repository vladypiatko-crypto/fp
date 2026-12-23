'use strict';
/* QUACK ATTACK! — typing. Names, codes, searches and messages are typed with the phone's (or the PC's) own keyboard:
 * a real text field in big pixel letters (pixelfont.js), pinned to the top of the screen so the keyboard never covers it.
 * TypeBox.open({
 *   title, hint, value, max,       what it's for, what to type, what's in it, how long it can be
 *   chars, space                   the characters allowed, and whether spaces are
 *   ok                             the word on the button
 *   rand()                         gives another value: adds a RANDOM button
 *   done(value)                    gets the text; whatever it returns is shown as a mistake and the box stays open
 * }) */
const TypeBox = {
  on: false, el: null, o: null,
  build() {
    const css = document.createElement('style');
    css.textContent = `
@font-face { font-family: Quack; src: url(${PIXEL_FONT}) format('woff'); }
#typebox { position: fixed; left: 0; right: 0; top: 0; bottom: 0; display: none; background: rgba(12,8,22,.9); font-family: Quack, system-ui, sans-serif; letter-spacing: 0; -webkit-font-smoothing: none; touch-action: manipulation; }
#typebox .box { box-sizing: border-box; width: min(640px, calc(100% - 24px)); margin: 0 auto; padding: max(8px, env(safe-area-inset-top)) 0 0; }
#typebox .top { display: flex; justify-content: space-between; gap: 12px; color: #ffd23f; font-size: 24px; line-height: 28px; }
#typebox .count { color: #cfcbe2; }
#typebox .row { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0; }
#typebox input { flex: 1 1 200px; min-width: 0; box-sizing: border-box; height: 50px; padding: 0 14px; border: 3px solid #ffd23f; border-radius: 0; outline: none; background: #fff8e7; color: #1b1325; font: 32px Quack, system-ui, sans-serif; text-transform: uppercase; user-select: text; -webkit-user-select: text; }
#typebox input.code { text-align: center; letter-spacing: 16px; }
#typebox input.bad { border-color: #ff4d6d; }
#typebox input::placeholder { color: #8d86a0; font-size: 16px; letter-spacing: 0; }
#typebox button { height: 50px; min-width: 50px; padding: 0 16px; border: 3px solid #1b1325; border-radius: 0; background: #4a3a78; color: #fff8e7; font: 24px Quack, system-ui, sans-serif; }
#typebox button.ok { background: #2f9e44; }
#typebox button:active { filter: brightness(1.25); }
#typebox .note { min-height: 28px; color: #cfcbe2; font-size: 24px; line-height: 28px; }
#typebox .note.bad { color: #ff8fa3; }`;
    document.head.appendChild(css);
    const mk = (tag, cls, up) => { const e = document.createElement(tag); if (cls) e.className = cls; if (up) up.appendChild(e); return e; };
    const el = this.el = mk('div'); el.id = 'typebox';
    const box = mk('div', 'box', el), top = mk('div', 'top', box); this.title = mk('div', '', top); this.count = mk('div', 'count', top);
    const row = mk('div', 'row', box), inp = this.inp = mk('input', '', row);
    this.bRand = mk('button', '', row); this.bOk = mk('button', 'ok', row); this.bNo = mk('button', '', row); this.bNo.textContent = 'X'; this.note = mk('div', 'note', box);
    for (const [k, v] of Object.entries({ type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false', enterkeyhint: 'done' })) inp.setAttribute(k, v);
    // nothing typed or tapped in here reaches the game
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'contextmenu']) el.addEventListener(t, e => e.stopPropagation());
    el.addEventListener('mousedown', e => { if (e.target !== inp) e.preventDefault(); }); // a tap beside the field doesn't close the keyboard
    inp.addEventListener('keydown', e => {
      if (e.isComposing && e.key !== 'Enter') return;
      if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); this.submit(); } else if (e.key === 'Escape') { e.preventDefault(); this.cancel(); }
    });
    inp.addEventListener('input', () => this.typed());
    const tap = f => () => { if (performance.now() - this.t0 > 350) f(); }; // the tap that opened the box doesn't press its buttons
    this.bOk.addEventListener('click', tap(() => this.submit())); this.bNo.addEventListener('click', tap(() => this.cancel()));
    this.bRand.addEventListener('click', tap(() => { inp.value = this.o.rand(this.value()); this.typed(); inp.focus(); sfx.uiMove(); }));
    document.body.appendChild(el);
  },
  open(o) {
    if (!this.el) this.build();
    this.o = Object.assign({ value: '', max: 12, chars: NAME_CHARS, space: false, ok: 'OK' }, o); this.on = true; this.t0 = performance.now();
    Input.held.clear();
    const { inp } = this, plain = s => tr(s).replace(CTRL_ALL, '');
    this.title.textContent = plain(this.o.title); inp.placeholder = this.o.hint ? plain(this.o.hint) : ''; inp.value = this.o.value; inp.maxLength = this.o.max; inp.className = this.o.code ? 'code' : '';
    this.bOk.textContent = plain(this.o.ok); this.bRand.textContent = plain('RANDOM'); this.bRand.style.display = this.o.rand ? '' : 'none';
    this.el.style.display = 'block'; this.typed(); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
  },
  // capitals, one space at a time, umlauts written out
  value() { return this.inp.value.toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß|ẞ/g, 'SS').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim(); },
  wrong(v) { return [...v].find(c => !(this.o.chars.includes(c) || (c === ' ' && this.o.space))); },
  say(msg) { this.note.textContent = msg ? tr(msg).replace(CTRL_ALL, '') : ''; this.note.className = 'note' + (msg ? ' bad' : ''); this.inp.classList.toggle('bad', !!msg); },
  typed() {
    const v = this.value(), w = this.wrong(v);
    this.count.textContent = v.length + ' / ' + this.o.max;
    this.say(w ? (w === ' ' ? 'NO SPACES HERE' : fmt("YOU CAN'T USE {0} HERE", keep(w))) : '');
  },
  submit() {
    const v = this.value(), w = this.wrong(v); if (w) { this.typed(); sfx.uiBack(); return; }
    const err = v.length > this.o.max ? 'TOO LONG' : this.o.done(v);
    if (typeof err === 'string') { this.say(err); sfx.uiBack(); this.inp.focus(); return; }
    this.close();
  },
  cancel() { sfx.uiBack(); this.close(); },
  close() { this.on = false; this.inp.blur(); this.el.style.display = 'none'; Input.held.clear(); Input.hit.clear(); setTimeout(resize, 60); setTimeout(resize, 450); },
};

// your own name (friends see it online)
function editName() {
  TypeBox.open({ title: 'YOUR NAME', hint: 'SHOWN TO OTHER PLAYERS ONLINE', value: Save.data.name || '', max: NAME_MAX, space: true, ok: 'SAVE',
    rand: old => { const pool = NAMES.filter(n => n !== old); return pool[Math.floor(Math.random() * pool.length)]; },
    done: n => { const err = nameError(n); if (err) return err; Save.data.name = n; Save.write(); sfx.pickup(); } });
}
const nameError = n => (n.length < 2 ? 'NAME IS TOO SHORT' : isBadName(n) ? "THAT NAME ISN'T ALLOWED" : '');

// a box that shows what was typed; tapping it opens the TypeBox
function drawField(ui, id, x, y, w, value, hint, on, opts = {}) {
  const f = ui.isFocus(id), h = opts.h || 18;
  panel(x, y, w, h, f ? C.uiSel : C.ui, opts.error ? C.red : f ? C.gold : C.uiL, null, false);
  const sc = value && textW(keep(value), 2) < w - 10 && h >= 18 ? 2 : 1;
  text(value ? keep(value) : hint, x + w / 2, y + Math.round((h - 5 * sc) / 2), value ? C.white : C.gray, sc, 1, null);
  ui.add(id, x, y, w, h, on, { def: opts.def });
}
addPhrases([
  ['NO SPACES HERE', 'HIER OHNE LEERZEICHEN', 'ЗДЕСЬ БЕЗ ПРОБЕЛОВ'], ["YOU CAN'T USE {0} HERE", '{0} GEHT HIER NICHT', 'СИМВОЛ {0} НЕЛЬЗЯ'], ['TOO LONG', 'ZU LANG', 'СЛИШКОМ ДЛИННО'],
  ['TAP TO TYPE', 'ZUM SCHREIBEN TIPPEN', 'НАЖМИ, ЧТОБЫ ВВЕСТИ'],
]);
