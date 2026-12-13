(function () {
  const Lab = window.Lab;
  const k = (code, label, w = 1, extra) => Object.assign({ code, label, w }, extra);
  const kk = (code, label, sub, w = 1, extra) => Object.assign({ code, label, sub, w }, extra);
  const gap = (w) => ({ gap: w });
  const plain = (text) => text.split('').map((c) => k('Key' + c, c));
  const fkeys = (from, to) =>
    Array.from({ length: to - from + 1 }, (_, i) => k('F' + (from + i), 'F' + (from + i)));
  const knob = () => k('AudioVolumeMute', 'Perilla', 1, { undetectable: true, round: true, extra: 'knob' });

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

  // --- 75% JYK80 (MIMIKBD IP75 G) ---
  const jyk80 = build('jyk80', '75% JYK80 (IP75 G) • ANSI', [
    [
      k('Escape', 'Esc'), gap(0.25),
      ...fkeys(1, 4), gap(0.25),
      ...fkeys(5, 8), gap(0.25),
      ...fkeys(9, 12), gap(0.25),
      k('Delete', 'Del'),
      knob()
    ],
    [
      kk('Backquote', '` ~', '\u00ba \u00aa'),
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

  const jyk80Iso = build('jyk80-iso', '75% JYK80 (IP75 G) • ISO', [
    [
      k('Escape', 'Esc'), gap(0.25),
      ...fkeys(1, 4), gap(0.25),
      ...fkeys(5, 8), gap(0.25),
      ...fkeys(9, 12), gap(0.25),
      k('Delete', 'Del'),
      knob()
    ],
    [
      kk('Backquote', '` ~', '\u00ba \u00aa'),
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
      k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }),
      k('PageUp', 'PgUp')
    ],
    [
      k('CapsLock', 'CapsLock', 1.75),
      ...plain('ASDFGHJKL'),
      kk('Semicolon', '; :', '\u00d1'),
      kk('Quote', "' \"", '\u00a8 {'),
      kk('Backslash', '\\ |', '\u00c7 }'),
      gap(1.25),
      k('PageDown', 'PgDn')
    ],
    [
      k('ShiftLeft', '\u21e7 Shift', 1.25),
      k('IntlBackslash', '< >'),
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

  // --- 75% Perilla + OLED (ANSI / ISO) ---
  const gal75OledAnsi = build('gal-75-oled', '75% Perilla + OLED • ANSI', [
    [k('Escape', 'Esc'), gap(0.25), ...fkeys(1, 4), gap(0.25), ...fkeys(5, 8), gap(0.25), ...fkeys(9, 12), gap(0.25), k('AudioVolumeMute', 'Perilla', 1, { undetectable: true, shape: 'round' })],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Delete', 'Del')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), k('Home', 'OLED', 1, { undetectable: true, shape: 'oled' })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25), k('PageUp', 'PgUp')],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('PageDown', 'PgDn')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1), k('Fn', 'Fn', 1, { undetectable: true }), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  const gal75OledIso = build('gal-75-oled-iso', '75% Perilla + OLED • ISO', [
    [k('Escape', 'Esc'), gap(0.25), ...fkeys(1, 4), gap(0.25), ...fkeys(5, 8), gap(0.25), ...fkeys(9, 12), gap(0.25), k('AudioVolumeMute', 'Perilla', 1, { undetectable: true, shape: 'round' })],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Delete', 'Del')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), k('Home', 'OLED', 1, { undetectable: true, shape: 'oled' })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Backslash', '#'), gap(1.25), k('PageUp', 'PgUp')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('PageDown', 'PgDn')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1), k('Fn', 'Fn', 1, { undetectable: true }), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  // --- 60% Compacto (ANSI / ISO) ---
  const gal60Ansi = build('gal-60', '60% Compacto • ANSI', [
    [k('Escape', 'Esc'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2)],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5)],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25)],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75)],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ControlRight', 'Ctrl', 1.25), k('Delete', 'Del', 1.25)]
  ]);

  const gal60Iso = build('gal-60-iso', '60% Compacto • ISO', [
    [k('Escape', 'Esc'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2)],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Backslash', '#')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75)],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ControlRight', 'Ctrl', 1.25), k('Delete', 'Del', 1.25)]
  ]);

  // --- 65% Compacto con flechas (ANSI / ISO) ---
  const gal65Ansi = build('gal-65', '65% • ANSI', [
    [k('Escape', 'Esc'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Home', 'Home')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), k('PageUp', 'PgUp')],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1), k('Fn', 'Fn', 1, { undetectable: true }), k('ControlRight', 'Ctrl', 1), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  const gal65Iso = build('gal-65-iso', '65% • ISO', [
    [k('Escape', 'Esc'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Home', 'Home')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), k('PageUp', 'PgUp')],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Backslash', '#'), gap(1.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1), k('Fn', 'Fn', 1, { undetectable: true }), k('ControlRight', 'Ctrl', 1), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  // --- TKL 80% (ANSI / ISO) ---
  const galTklAnsi = build('gal-tkl', 'TKL 80% • ANSI', [
    [k('Escape', 'Esc'), gap(1), ...fkeys(1, 4), gap(0.5), ...fkeys(5, 8), gap(0.5), ...fkeys(9, 12), gap(0.25), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), gap(0.25), k('Insert', 'Ins'), k('Home', 'Home'), k('PageUp', 'PgUp')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), gap(0.25), k('Delete', 'Del'), k('End', 'End'), k('PageDown', 'PgDn')],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25)],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75), gap(1.25), k('ArrowUp', '\u2191')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ContextMenu', 'Menu', 1.25), k('ControlRight', 'Ctrl', 1.25), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  const galTklIso = build('gal-tkl-iso', 'TKL 80% • ISO', [
    [k('Escape', 'Esc'), gap(1), ...fkeys(1, 4), gap(0.5), ...fkeys(5, 8), gap(0.5), ...fkeys(9, 12), gap(0.25), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), gap(0.25), k('Insert', 'Ins'), k('Home', 'Home'), k('PageUp', 'PgUp')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), gap(0.25), k('Delete', 'Del'), k('End', 'End'), k('PageDown', 'PgDn')],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Backslash', '#')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75), gap(1.25), k('ArrowUp', '\u2191')],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ContextMenu', 'Menu', 1.25), k('ControlRight', 'Ctrl', 1.25), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192')]
  ]);

  // --- 100% Completo Full-Size (ANSI / ISO) ---
  const full100Ansi = build('full-100', '100% Completo • ANSI', [
    [k('Escape', 'Esc'), gap(1), ...fkeys(1, 4), gap(0.5), ...fkeys(5, 8), gap(0.5), ...fkeys(9, 12), gap(0.25), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), gap(0.25), k('Insert', 'Ins'), k('Home', 'Home'), k('PageUp', 'PgUp'), gap(0.25), k('NumLock', 'Num'), k('NumpadDivide', '/'), k('NumpadMultiply', '*'), k('NumpadSubtract', '-')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), gap(0.25), k('Delete', 'Del'), k('End', 'End'), k('PageDown', 'PgDn'), gap(0.25), k('Numpad7', '7'), k('Numpad8', '8'), k('Numpad9', '9'), k('NumpadAdd', '+', 1, { h: 2 })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25), gap(3.5), k('Numpad4', '4'), k('Numpad5', '5'), k('Numpad6', '6')],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75), gap(1.25), k('ArrowUp', '\u2191'), gap(1.25), k('Numpad1', '1'), k('Numpad2', '2'), k('Numpad3', '3'), k('NumpadEnter', 'Ent', 1, { h: 2 })],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ContextMenu', 'Menu', 1.25), k('ControlRight', 'Ctrl', 1.25), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192'), gap(0.25), k('Numpad0', '0', 2), k('NumpadDecimal', '.')]
  ]);

  const full100Iso = build('full-100-iso', '100% Completo • ISO', [
    [k('Escape', 'Esc'), gap(1), ...fkeys(1, 4), gap(0.5), ...fkeys(5, 8), gap(0.5), ...fkeys(9, 12), gap(0.25), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), gap(0.25), k('Insert', 'Ins'), k('Home', 'Home'), k('PageUp', 'PgUp'), gap(0.25), k('NumLock', 'Num'), k('NumpadDivide', '/'), k('NumpadMultiply', '*'), k('NumpadSubtract', '-')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), gap(0.25), k('Delete', 'Del'), k('End', 'End'), k('PageDown', 'PgDn'), gap(0.25), k('Numpad7', '7'), k('Numpad8', '8'), k('Numpad9', '9'), k('NumpadAdd', '+', 1, { h: 2 })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Backslash', '#'), gap(3.5), k('Numpad4', '4'), k('Numpad5', '5'), k('Numpad6', '6')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 2.75), gap(1.25), k('ArrowUp', '\u2191'), gap(1.25), k('Numpad1', '1'), k('Numpad2', '2'), k('Numpad3', '3'), k('NumpadEnter', 'Ent', 1, { h: 2 })],
    [k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25), k('Space', 'Space', 6.25), k('AltRight', 'Alt', 1.25), k('Fn', 'Fn', 1.25, { undetectable: true }), k('ContextMenu', 'Menu', 1.25), k('ControlRight', 'Ctrl', 1.25), gap(0.25), k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192'), gap(0.25), k('Numpad0', '0', 2), k('NumpadDecimal', '.')]
  ]);

  const ansi = build('ansi', '75% Estándar • ANSI', [
    usTop,
    usNumbers,
    [...usUpper, k('Backslash', '\\', 1.5), k('PageUp', 'PgUp')],
    [...usHome, k('Enter', 'Enter', 2.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 2.25), ...usLower, k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    usBottom
  ]);

  const iso = build('iso', '75% Estándar • ISO', [
    usTop,
    usNumbers,
    [...usUpper, k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), k('PageUp', 'PgUp')],
    [...usHome, k('Backslash', '#'), gap(1.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...usLower, k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    usBottom
  ]);

  const usTopBase = [k('Escape', 'Esc'), ...fkeys(1, 12), k('PrintScreen', 'PrtSc'), k('Delete', 'Del')];

  const std75Ansi = build('gal-75', '75% • ANSI', [
    usTopBase,
    usNumbers,
    [...usUpper, k('Backslash', '\\', 1.5), k('PageUp', 'PgUp')],
    [...usHome, k('Enter', 'Enter', 2.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 2.25), ...usLower, k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    usBottom
  ]);

  const std75Iso = build('gal-75-iso', '75% • ISO', [
    usTopBase,
    usNumbers,
    [...usUpper, k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), k('PageUp', 'PgUp')],
    [...usHome, k('Backslash', '#'), gap(1.25), k('PageDown', 'PgDn')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...usLower, k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('End', 'End')],
    usBottom
  ]);

  const bottom96 = [
    k('ControlLeft', 'Ctrl', 1.25), k('MetaLeft', 'Win', 1.25), k('AltLeft', 'Alt', 1.25),
    k('Space', 'Space', 6.25), k('AltRight', 'Alt'), k('Fn', 'Fn', 1, { undetectable: true }), k('ControlRight', 'Ctrl'),
    k('ArrowLeft', '\u2190'), k('ArrowDown', '\u2193'), k('ArrowRight', '\u2192'),
    k('Numpad0', '0', 2), k('NumpadDecimal', '.')
  ];

  const gal96Ansi = build('gal-96', '96% • ANSI', [
    [k('Escape', 'Esc'), ...fkeys(1, 12), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Delete', 'Del'), k('NumLock', 'Num'), k('NumpadDivide', '/'), k('NumpadMultiply', '*'), k('NumpadSubtract', '-')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Backslash', '\\', 1.5), k('Home', 'Home'), k('Numpad7', '7'), k('Numpad8', '8'), k('Numpad9', '9'), k('NumpadAdd', '+', 1, { h: 2 })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Enter', 'Enter', 2.25), k('PageUp', 'PgUp'), k('Numpad4', '4'), k('Numpad5', '5'), k('Numpad6', '6')],
    [k('ShiftLeft', 'Shift', 2.25), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('PageDown', 'PgDn'), k('Numpad1', '1'), k('Numpad2', '2'), k('Numpad3', '3'), k('NumpadEnter', 'Ent', 1, { h: 2 })],
    bottom96
  ]);

  const gal96Iso = build('gal-96-iso', '96% • ISO', [
    [k('Escape', 'Esc'), ...fkeys(1, 12), k('PrintScreen', 'PrtSc'), k('ScrollLock', 'ScrLk'), k('Pause', 'Pause')],
    [k('Backquote', '`'), ...digits, k('Minus', '-'), k('Equal', '='), k('Backspace', 'Back', 2), k('Delete', 'Del'), k('NumLock', 'Num'), k('NumpadDivide', '/'), k('NumpadMultiply', '*'), k('NumpadSubtract', '-')],
    [k('Tab', 'Tab', 1.5), ...plain('QWERTYUIOP'), k('BracketLeft', '['), k('BracketRight', ']'), k('Enter', 'Enter', 1.5, { h: 2, shape: 'iso-enter' }), k('Home', 'Home'), k('Numpad7', '7'), k('Numpad8', '8'), k('Numpad9', '9'), k('NumpadAdd', '+', 1, { h: 2 })],
    [k('CapsLock', 'Caps', 1.75), ...plain('ASDFGHJKL'), k('Semicolon', ';'), k('Quote', "'"), k('Backslash', '#'), gap(1.25), k('PageUp', 'PgUp'), k('Numpad4', '4'), k('Numpad5', '5'), k('Numpad6', '6')],
    [k('ShiftLeft', 'Shift', 1.25), k('IntlBackslash', '<>'), ...plain('ZXCVBNM'), k('Comma', ','), k('Period', '.'), k('Slash', '/'), k('ShiftRight', 'Shift', 1.75), k('ArrowUp', '\u2191'), k('PageDown', 'PgDn'), k('Numpad1', '1'), k('Numpad2', '2'), k('Numpad3', '3'), k('NumpadEnter', 'Ent', 1, { h: 2 })],
    bottom96
  ]);

  function toJis(iso, id) {
    const keys = [];
    iso.keys.forEach((key) => {
      const copy = Object.assign({}, key);
      if (key.code === 'IntlBackslash') return;
      if (key.code === 'Backspace' && key.w === 2) {
        keys.push({ code: 'IntlYen', label: '\u00a5', w: 1, h: 1, x: key.x, y: key.y });
        copy.x = key.x + 1;
        copy.w = 1;
      } else if (key.code === 'ShiftLeft') {
        copy.w = key.w + 1;
      } else if (key.code === 'ShiftRight') {
        keys.push({ code: 'IntlRo', label: '\\ _', w: 1, h: 1, x: key.x, y: key.y });
        copy.x = key.x + 1;
        copy.w = Math.max(0.75, key.w - 1);
      } else if (key.code === 'Space' && key.w === 6.25) {
        keys.push({ code: 'NonConvert', label: '\u7121\u5909\u63db', w: 1, h: 1, x: key.x, y: key.y });
        copy.x = key.x + 1;
        copy.w = 3.25;
        keys.push({ code: 'Convert', label: '\u5909\u63db', w: 1, h: 1, x: key.x + 4.25, y: key.y });
        keys.push({ code: 'KanaMode', label: '\u304b\u306a', w: 1, h: 1, x: key.x + 5.25, y: key.y });
      }
      keys.push(copy);
    });
    return {
      id,
      name: iso.name.replace('ISO', 'JIS'),
      keys,
      cols: keys.reduce((max, key) => Math.max(max, key.x + key.w), 0),
      rows: keys.reduce((max, key) => Math.max(max, key.y + key.h), 0)
    };
  }

  const jisLayouts = {
    '100': toJis(full100Iso, 'full-100-jis'),
    '96': toJis(gal96Iso, 'gal-96-jis'),
    tkl: toJis(galTklIso, 'gal-tkl-jis'),
    '75': toJis(std75Iso, 'gal-75-jis'),
    '65': toJis(gal65Iso, 'gal-65-jis'),
    '60': toJis(gal60Iso, 'gal-60-jis')
  };

  Lab.formFactors = [
    { id: '100', name: '100%', ansi: 'full-100', iso: 'full-100-iso', jis: jisLayouts['100'].id },
    { id: '96', name: '96%', ansi: 'gal-96', iso: 'gal-96-iso', jis: jisLayouts['96'].id },
    { id: 'tkl', name: 'TKL', ansi: 'gal-tkl', iso: 'gal-tkl-iso', jis: jisLayouts['tkl'].id },
    { id: '75', name: '75%', ansi: 'gal-75', iso: 'gal-75-iso', jis: jisLayouts['75'].id },
    { id: '65', name: '65%', ansi: 'gal-65', iso: 'gal-65-iso', jis: jisLayouts['65'].id },
    { id: '60', name: '60%', ansi: 'gal-60', iso: 'gal-60-iso', jis: jisLayouts['60'].id }
  ];

  Lab.physicalStandards = [
    { id: 'ansi', name: 'ANSI (Enter horizontal)' },
    { id: 'iso', name: 'ISO (Enter en L + <>)' },
    { id: 'jis', name: 'JIS (japonés: ¥, Ro y teclas de conversión)' }
  ];

  Lab.galleryTemplates = {
    'gal-60': gal60Ansi,
    'gal-65': gal65Ansi,
    'gal-75-oled': gal75OledAnsi,
    'gal-96': gal96Ansi,
    'gal-tkl': galTklAnsi,
    'full-100': full100Ansi
  };

  Lab.layoutList = [
    jyk80, jyk80Iso,
    gal75OledAnsi, gal75OledIso,
    galTklAnsi, galTklIso,
    full100Ansi, full100Iso,
    gal65Ansi, gal65Iso,
    gal60Ansi, gal60Iso,
    gal96Ansi, gal96Iso,
    std75Ansi, std75Iso,
    ...Object.values(jisLayouts),
    ansi, iso
  ];

  Lab.layouts = {};
  Lab.layoutList.forEach((layout) => {
    Lab.layouts[layout.id] = layout;
  });

  Lab.extraDefs = [
    { id: 'knob', name: 'Perilla (Encoder)', short: 'Perilla' },
    { id: 'oled', name: 'Pantalla OLED / TFT', short: 'OLED' },
    { id: 'macro', name: 'Columna Macro', short: 'Macro' }
  ];

  const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  Lab.compose = function (baseId, extras, name) {
    const base = Lab.layouts[baseId];
    if (!base) return baseId;
    const active = Lab.extraDefs.map((e) => e.id).filter((id) => extras && extras[id]);
    const tagged = base.keys.some((key) => key.extra);
    if (!active.length && !tagged && !name) return baseId;
    const id = ['cmp', baseId, active.join('+') || '-', name || ''].join('|');
    if (Lab.layouts[id]) return id;

    const keys = base.keys.filter((key) => !key.extra).map((key) => Object.assign({}, key));
    const hasFnRow = keys.some((key) => key.y === 0 && key.code === 'F1');
    let cols = keys.reduce((max, key) => Math.max(max, key.x + key.w), 0);
    let rows = keys.reduce((max, key) => Math.max(max, key.y + key.h), 0);
    const shift = (dx, dy) => keys.forEach((key) => {
      key.x += dx;
      key.y += dy;
    });

    if (active.includes('macro')) {
      shift(1.25, 0);
      cols += 1.25;
      const first = hasFnRow ? 1 : 0;
      for (let i = 0; i < 5; i++) {
        keys.push({ code: 'F' + (13 + i), label: 'M' + (i + 1), w: 1, h: 1, x: 0, y: first + i, undetectable: true, extra: 'macro' });
      }
    }

    const knobKey = (x, y) => ({ code: 'AudioVolumeMute', label: 'Perilla', w: 1, h: 1, x, y, undetectable: true, round: true, shape: 'round', extra: 'knob' });

    if (active.includes('oled')) {
      shift(0, 1.75);
      rows += 1.75;
      const oledX = Math.max(0, cols - 3);
      keys.push({ code: 'Oled', label: 'OLED', w: 3, h: 1.5, x: oledX, y: 0, undetectable: true, shape: 'oled', extra: 'oled' });
      if (active.includes('knob')) keys.push(knobKey(Math.max(0, oledX - 1.25), 0.25));
    } else if (active.includes('knob')) {
      const slot = { x: cols - 1, y: 0, w: 1, h: 1 };
      if (keys.some((key) => overlaps(key, slot))) {
        cols += 1.25;
        slot.x = cols - 1;
      }
      keys.push(knobKey(slot.x, 0));
    }

    const labels = active.map((e) => Lab.extraDefs.find((def) => def.id === e).short);
    Lab.layouts[id] = {
      id,
      name: name || [base.name].concat(labels).join(' + '),
      keys,
      cols: keys.reduce((max, key) => Math.max(max, key.x + key.w), 0),
      rows: keys.reduce((max, key) => Math.max(max, key.y + key.h), 0)
    };
    return id;
  };

  Lab.composeStandard = function (formFactorId, std, extras) {
    const ff = Lab.formFactors.find((f) => f.id === formFactorId) || Lab.formFactors[0];
    const standard = std === 'iso' || std === 'jis' ? std : 'ansi';
    const labels = Lab.extraDefs.filter((e) => extras && extras[e.id]).map((e) => e.short);
    const name = [`${ff.name} • ${standard.toUpperCase()}`].concat(labels).join(' + ');
    return Lab.compose(ff[standard], extras, name);
  };

  Lab.detectable = function (id) {
    const seen = new Set();
    return Lab.layouts[id].keys.filter((key) => {
      if (key.undetectable || seen.has(key.code)) return false;
      seen.add(key.code);
      return true;
    });
  };
})();
