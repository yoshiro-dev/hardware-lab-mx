(function () {
  const Lab = window.Lab;
  const k = (code, label, w = 1, extra) => Object.assign({ code, label, w }, extra);
  const kk = (code, label, sub, w = 1, extra) => Object.assign({ code, label, sub, w }, extra);
  const gap = (w) => ({ gap: w });
  const plain = (text) => text.split('').map((c) => k('Key' + c, c));
  const fkeys = (from, to) =>
    Array.from({ length: to - from + 1 }, (_, i) => k('F' + (from + i), 'F' + (from + i)));
  const knob = () => k('AudioVolumeMute', 'Perilla', 1, { undetectable: true, round: true });

  function build(id, name, rows) {
    const keys = [];
    let cols = 0;
    rows.forEach((row, y) => {
      let x = 0;
      row.forEach((item) => {
        if (item.gap) {
          x += item.gap;
          return;
        }
        keys.push(Object.assign({}, item, { x, y, h: item.h || 1 }));
        x += item.w;
      });
      cols = Math.max(cols, x);
    });
    return { id, name, keys, cols, rows: rows.length };
  }

  const digits = '1234567890'.split('').map((c) => k('Digit' + c, c));
  const usTop = [k('Escape', 'Esc'), ...fkeys(1, 12), k('PrintScreen', 'PrtSc'), k('Delete', 'Del'), knob()];
  const usNumbers = [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Backspace', 2), k('Home', 'Home')];
  const usUpper = [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']')];
  const usHome = [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'")];
  const usLower = [...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/')];
  const usBottom = [
    k('ControlLeft', 'Ctrl', 1.25),
    k('MetaLeft', 'Win', 1.25),
    k('AltLeft', 'Alt', 1.25),
    k('Space', 'Space', 6.25),
    k('AltRight', 'AltGr'),
    k('Fn', 'Fn', 1, { undetectable: true }),
    k('ControlRight', 'Ctrl'),
    k('ArrowLeft', '\u2190'),
    k('ArrowDown', '\u2193'),
    k('ArrowRight', '\u2192')
  ];

  const ansi = build('ansi', 'ANSI', [
    usTop,
    usNumbers,
    [...usUpper, k('Backslash', '\\', 1.5), k('PageUp', 'PgUp')],
    [...usHome, k('Enter', 'Enter', 2.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 2.25), ...usLower, k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    usBottom
  ]);

  const iso = build('iso', 'ISO', [
    usTop,
    usNumbers,
    [...usUpper, k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), k('PageUp', 'PgUp')],
    [...usHome, k('Backslash', '#'), gap(1.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...usLower, k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    usBottom
  ]);

  const jyk80 = build('jyk80', 'JYK80 (IP75 G)', [
    [
      k('Escape', 'Esc'), gap(0.25),
      ...fkeys(1, 4), gap(0.25),
      ...fkeys(5, 8), gap(0.25),
      ...fkeys(9, 12), gap(0.25),
      k('Delete', 'Del'),
      knob()
    ],
    [
      kk('Backquote', '` ~', 'º ª'),
      kk('Digit1', '1 !', '|'),
      kk('Digit2', '2 @', '"'),
      kk('Digit3', '3 #', '\u00b7'),
      kk('Digit4', '4 $', '~'),
      k('Digit5', '5 %'),
      kk('Digit6', '6 ^', '& \u00ac'),
      kk('Digit7', '7 &', '/'),
      kk('Digit8', '8 *', '('),
      kk('Digit9', '9 (', ')'),
      kk('Digit0', '0 )', '='),
      kk('Minus', '- _', "' ?"),
      kk('Equal', '= +', '\u00a1 \u00bf'),
      k('Backspace', '\u2190 Back', 2),
      k('Home', 'Home')
    ],
    [
      k('Tab', 'Tab', 1.5),
      ...plain('QW'),
      kk('KeyE', 'E', '\u20ac'),
      ...plain('RTYUIOP'),
      kk('BracketLeft', '[ {', '^ `'),
      kk('BracketRight', '] }', '+ *'),
      kk('Backslash', '\\ |', '\u00c7 }', 1.5),
      k('PageUp', 'PgUp')
    ],
    [
      k('CapsLock', 'CapsLock', 1.75),
      ...plain('ASDFGHJKL'),
      kk('Semicolon', '; :', '\u00d1'),
      kk('Quote', "' \"", '\u00a8 {'),
      k('Enter', 'Enter \u2190', 2.25),
      k('PageDown', 'PgDn')
    ],
    [
      k('ShiftLeft', '\u21e7 Shift', 2.25),
      ...plain('ZXCVBNM'),
      kk('Comma', ', <', ';'),
      kk('Period', '. >', ':'),
      kk('Slash', '/ ?', '- _'),
      k('ShiftRight', '\u21e7 Shift', 1.75),
      k('ArrowUp', '\u2191')
    ],
    [
      k('ControlLeft', 'Ctrl', 1.25),
      k('MetaLeft', 'Win', 1.25),
      k('AltLeft', 'Alt', 1.25),
      k('Space', 'Space', 6.25),
      k('AltRight', 'Alt', 1.25),
      k('Fn', 'Fn', 1.25, { undetectable: true }),
      gap(0.5),
      k('ArrowLeft', '\u2190'),
      k('ArrowDown', '\u2193'),
      k('ArrowRight', '\u2192')
    ]
  ]);


  const gal60 = build('gal-60', 'Galería: 60% Compacto', [
    [k('Escape', 'Esc'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2)],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5)],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25)],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75)],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ControlRight', 'Ctrl', 1.25), k('Delete', 'Del', 1.25)]
  ]);

  const gal65 = build('gal-65', 'Galería: 65% ANSI', [
    [k('Escape', 'Esc'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Home', 'Home')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), k('PageUp', 'PgUp')],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1), k('Fn', 'Fn', 1, { undetectable: true }), k('ControlRight', 'Ctrl', 1), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  const gal75Oled = build('gal-75-oled', 'Galería: 75% Perilla + OLED', [
    [k('Escape', 'Esc'), gap(0.25), ...fkeys(1, 4), gap(0.25), ...fkeys(5, 8), gap(0.25), ...fkeys(9, 12), gap(0.25), k('AudioVolumeMute', 'Perilla', 1, { undetectable: true, shape: 'round' })],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Delete', 'Del')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), k('Home', 'OLED', 1, { undetectable: true, shape: 'oled' })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25), k('PageUp', 'PgUp')],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('PageDown', 'PgDn')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1), k('Fn', 'Fn', 1, { undetectable: true }), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  const galTkl = build('gal-tkl', 'Galería: TKL 80%', [
    [k('Escape', 'Esc'), gap(1), ...fkeys(1, 4), gap(0.5), ...fkeys(5, 8), gap(0.5), ...fkeys(9, 12), gap(0.25), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), gap(0.25), k('Insert', 'Ins'), k('Home', 'Home'), k('PageUp', 'PgUp')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), gap(0.25), k('Delete', 'Del'), k('End', 'End'), k('PageDown', 'PgDn')],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25)],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75), gap(1.25), k('ArrowUp', '\u2191')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ContextMenu', 'Menu', 1.25), k('ControlRight', 'Ctrl', 1.25), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  Lab.galleryTemplates = {
    'gal-60': gal60,
    'gal-65': gal65,
    'gal-75-oled': gal75Oled,
    'gal-tkl': galTkl
  };

  Lab.layoutList = [ansi, iso, jyk80];
  Lab.layouts = {};
  Lab.layoutList.forEach((layout) => {
    Lab.layouts[layout.id] = layout;
  });

  Lab.detectable = function (id) {
    const seen = new Set();
    return Lab.layouts[id].keys.filter((key) => {
      if (key.undetectable || seen.has(key.code)) return false;
      seen.add(key.code);
      return true;
    });
  };
})();
