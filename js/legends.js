(function () {
  const Lab = window.Lab;
  const sets = {
    es: {
      Backquote: ['º', 'ª', '\\'], Digit1: ['1', '!', '|'], Digit2: ['2', '"', '@'], Digit3: ['3', '·', '#'],
      Digit4: ['4', '$', '~'], Digit5: ['5', '%', '€'], Digit6: ['6', '&', '¬'], Digit7: ['7', '/'],
      Digit8: ['8', '('], Digit9: ['9', ')'], Digit0: ['0', '='], Minus: ["'", '?'], Equal: ['¡', '¿'],
      BracketLeft: ['`', '^', '['], BracketRight: ['+', '*', ']'], Semicolon: ['ñ', 'Ñ'],
      Quote: ['´', '¨', '{'], Backslash: ['ç', 'Ç', '}'], IntlBackslash: ['<', '>'],
      Comma: [',', ';'], Period: ['.', ':'], Slash: ['-', '_']
    },
    la: {
      Backquote: ['|', '°', '¬'], Digit1: ['1', '!'], Digit2: ['2', '"'], Digit3: ['3', '#'], Digit4: ['4', '$'],
      Digit5: ['5', '%'], Digit6: ['6', '&'], Digit7: ['7', '/'], Digit8: ['8', '('], Digit9: ['9', ')'],
      Digit0: ['0', '='], Minus: ["'", '?', '\\'], Equal: ['¿', '¡'], KeyQ: ['q', 'Q', '@'],
      BracketLeft: ['´', '¨'], BracketRight: ['+', '*', '~'], Semicolon: ['ñ', 'Ñ'],
      Quote: ['[', '{', '^'], Backslash: [']', '}', '`'], IntlBackslash: ['<', '>'],
      Comma: [',', ';'], Period: ['.', ':'], Slash: ['-', '_']
    },
    us: {
      Backquote: ['`', '~'], Digit1: ['1', '!'], Digit2: ['2', '@'], Digit3: ['3', '#'], Digit4: ['4', '$'],
      Digit5: ['5', '%'], Digit6: ['6', '^'], Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('],
      Digit0: ['0', ')'], Minus: ['-', '_'], Equal: ['=', '+'], BracketLeft: ['[', '{'], BracketRight: [']', '}'],
      Backslash: ['\\', '|'], Semicolon: [';', ':'], Quote: ["'", '"'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?']
    }
  };

  Lab.glyphModes = [
    { id: 'printed', name: 'Impresos (tu teclado)' },
    { id: 'es', name: 'España' },
    { id: 'la', name: 'Latinoamérica' },
    { id: 'us', name: 'EE. UU.' }
  ];

  Lab.legendFor = function (mode, key) {
    const entry = sets[mode] && sets[mode][key.code];
    if (!entry) return { label: key.label, sub: key.sub };
    const letter = /^[a-z]$/i.test(entry[0]);
    return { label: letter ? entry[1] : `${entry[0]} ${entry[1]}`, sub: entry[2] };
  };

  Lab.analyze = function (mode) {
    const board = Lab.layouts.jyk80.keys;
    const byCode = {};
    board.forEach((key) => (byCode[key.code] = key));
    const missing = [];
    const mismatch = [];
    Object.entries(sets[mode]).forEach(([code, chars]) => {
      const key = byCode[code];
      if (!key) {
        missing.push(chars.join(' '));
        return;
      }
      const printed = `${key.label}${key.sub || ''}`.toLowerCase();
      const absent = chars.filter((c) => !printed.includes(c.toLowerCase()));
      if (absent.length) mismatch.push(`${key.label}: no imprime ${absent.join(' ')}`);
    });
    return { missing, mismatch };
  };
})();
