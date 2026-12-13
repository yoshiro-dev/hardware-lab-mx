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
    },
    usint: {
      Backquote: ['`', '~'], Digit1: ['1', '!', '¡'], Digit2: ['2', '@', '²'], Digit3: ['3', '#', '³'], Digit4: ['4', '$', '¤'],
      Digit5: ['5', '%', '€'], Digit6: ['6', '^', '¼'], Digit7: ['7', '&', '½'], Digit8: ['8', '*', '¾'], Digit9: ['9', '(', '‘'],
      Digit0: ['0', ')', '’'], Minus: ['-', '_', '¥'], Equal: ['=', '+', '×'], BracketLeft: ['[', '{', '«'], BracketRight: [']', '}', '»'],
      Backslash: ['\\', '|', '¬'], Semicolon: [';', ':', '¶'], Quote: ["'", '"', '´'], Comma: [',', '<', 'ç'], Period: ['.', '>'],
      Slash: ['/', '?', '¿'], KeyQ: ['q', 'Q', 'ä'], KeyW: ['w', 'W', 'å'], KeyE: ['e', 'E', 'é'], KeyR: ['r', 'R', '®'],
      KeyT: ['t', 'T', 'þ'], KeyY: ['y', 'Y', 'ü'], KeyU: ['u', 'U', 'ú'], KeyI: ['i', 'I', 'í'], KeyO: ['o', 'O', 'ó'],
      KeyP: ['p', 'P', 'ö'], KeyA: ['a', 'A', 'á'], KeyS: ['s', 'S', 'ß'], KeyD: ['d', 'D', 'ð'], KeyL: ['l', 'L', 'ø'],
      KeyZ: ['z', 'Z', 'æ'], KeyC: ['c', 'C', '©'], KeyN: ['n', 'N', 'ñ'], KeyM: ['m', 'M', 'µ']
    },
    uk: {
      Backquote: ['`', '¬', '¦'], Digit1: ['1', '!'], Digit2: ['2', '"'], Digit3: ['3', '£'], Digit4: ['4', '$', '€'],
      Digit5: ['5', '%'], Digit6: ['6', '^'], Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'],
      Minus: ['-', '_'], Equal: ['=', '+'], BracketLeft: ['[', '{'], BracketRight: [']', '}'], Semicolon: [';', ':'],
      Quote: ["'", '@'], Backslash: ['#', '~'], IntlBackslash: ['\\', '|'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'],
      KeyE: ['e', 'E', 'é'], KeyU: ['u', 'U', 'ú'], KeyI: ['i', 'I', 'í'], KeyO: ['o', 'O', 'ó'], KeyA: ['a', 'A', 'á']
    },
    ja: {
      Backquote: ['半', '全'], Digit1: ['1', '!'], Digit2: ['2', '"'], Digit3: ['3', '#'], Digit4: ['4', '$'], Digit5: ['5', '%'],
      Digit6: ['6', '&'], Digit7: ['7', "'"], Digit8: ['8', '('], Digit9: ['9', ')'], Digit0: ['0', ''], Minus: ['-', '='],
      Equal: ['^', '~'], IntlYen: ['¥', '|'], BracketLeft: ['@', '`'], BracketRight: ['[', '{'], Semicolon: [';', '+'],
      Quote: [':', '*'], Backslash: [']', '}'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], IntlRo: ['\\', '_']
    },
    de: {
      Backquote: ['^', '°'], Digit1: ['1', '!'], Digit2: ['2', '"', '²'], Digit3: ['3', '§', '³'], Digit4: ['4', '$'],
      Digit5: ['5', '%'], Digit6: ['6', '&'], Digit7: ['7', '/', '{'], Digit8: ['8', '(', '['], Digit9: ['9', ')', ']'],
      Digit0: ['0', '=', '}'], Minus: ['ß', '?', '\\'], Equal: ['´', '`'], KeyQ: ['q', 'Q', '@'], KeyE: ['e', 'E', '€'],
      KeyY: ['z', 'Z'], KeyZ: ['y', 'Y'], KeyM: ['m', 'M', 'µ'], BracketLeft: ['ü', 'Ü'], BracketRight: ['+', '*', '~'],
      Semicolon: ['ö', 'Ö'], Quote: ['ä', 'Ä'], Backslash: ['#', "'"], IntlBackslash: ['<', '>', '|'], Comma: [',', ';'],
      Period: ['.', ':'], Slash: ['-', '_']
    },
    fr: {
      Backquote: ['²', ''], Digit1: ['&', '1'], Digit2: ['é', '2', '~'], Digit3: ['"', '3', '#'], Digit4: ["'", '4', '{'],
      Digit5: ['(', '5', '['], Digit6: ['-', '6', '|'], Digit7: ['è', '7', '`'], Digit8: ['_', '8', '\\'], Digit9: ['ç', '9', '^'],
      Digit0: ['à', '0', '@'], Minus: [')', '°', ']'], Equal: ['=', '+', '}'], KeyA: ['q', 'Q'], KeyQ: ['a', 'A'],
      KeyW: ['z', 'Z'], KeyZ: ['w', 'W'], KeyE: ['e', 'E', '€'], KeyM: [',', '?'], Semicolon: ['m', 'M'],
      BracketLeft: ['^', '¨'], BracketRight: ['$', '£', '¤'], Quote: ['ù', '%'], Backslash: ['*', 'µ'], IntlBackslash: ['<', '>'],
      Comma: [';', '.'], Period: [':', '/'], Slash: ['!', '§']
    },
    it: {
      Backquote: ['\\', '|'], Digit1: ['1', '!'], Digit2: ['2', '"'], Digit3: ['3', '£'], Digit4: ['4', '$', '€'],
      Digit5: ['5', '%'], Digit6: ['6', '&'], Digit7: ['7', '/'], Digit8: ['8', '('], Digit9: ['9', ')'], Digit0: ['0', '='],
      Minus: ["'", '?'], Equal: ['ì', '^'], KeyE: ['e', 'E', '€'], BracketLeft: ['è', 'é', '['], BracketRight: ['+', '*', ']'],
      Semicolon: ['ò', 'ç', '@'], Quote: ['à', '°', '#'], Backslash: ['ù', '§'], IntlBackslash: ['<', '>'],
      Comma: [',', ';'], Period: ['.', ':'], Slash: ['-', '_']
    },
    br: {
      Backquote: ["'", '"'], Digit1: ['1', '!', '¹'], Digit2: ['2', '@', '²'], Digit3: ['3', '#', '³'], Digit4: ['4', '$', '£'],
      Digit5: ['5', '%', '¢'], Digit6: ['6', '¨', '¬'], Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'],
      Minus: ['-', '_'], Equal: ['=', '+', '§'], KeyQ: ['q', 'Q', '/'], KeyW: ['w', 'W', '?'], KeyE: ['e', 'E', '€'],
      BracketLeft: ['´', '`'], BracketRight: ['[', '{', 'ª'], Semicolon: ['ç', 'Ç'], Quote: ['~', '^'], Backslash: [']', '}', 'º'],
      IntlBackslash: ['\\', '|'], Comma: [',', '<'], Period: ['.', '>'], Slash: [';', ':']
    },
    pt: {
      Backquote: ['\\', '|'], Digit1: ['1', '!'], Digit2: ['2', '"', '@'], Digit3: ['3', '#', '£'], Digit4: ['4', '$', '§'],
      Digit5: ['5', '%', '€'], Digit6: ['6', '&'], Digit7: ['7', '/', '{'], Digit8: ['8', '(', '['], Digit9: ['9', ')', ']'],
      Digit0: ['0', '=', '}'], Minus: ["'", '?'], Equal: ['«', '»'], KeyE: ['e', 'E', '€'], BracketLeft: ['+', '*', '¨'],
      BracketRight: ['´', '`'], Semicolon: ['ç', 'Ç'], Quote: ['º', 'ª'], Backslash: ['~', '^'], IntlBackslash: ['<', '>'],
      Comma: [',', ';'], Period: ['.', ':'], Slash: ['-', '_']
    }
  };

  Lab.glyphModes = [
    { id: 'printed', name: 'Impresos (tu teclado)' },
    { id: 'la', name: 'Español Latinoamérica' },
    { id: 'es', name: 'Español de España' },
    { id: 'us', name: 'Inglés Estados Unidos' },
    { id: 'usint', name: 'Inglés Internacional (EE. UU.)', std: 'ansi' },
    { id: 'uk', name: 'Inglés Reino Unido (británico)', std: 'iso' },
    { id: 'ja', name: 'Japonés (JIS)', std: 'jis' },
    { id: 'de', name: 'Alemán (QWERTZ)', std: 'iso' },
    { id: 'fr', name: 'Francés (AZERTY)', std: 'iso' },
    { id: 'it', name: 'Italiano', std: 'iso' },
    { id: 'br', name: 'Portugués Brasil (ABNT2)', std: 'iso' },
    { id: 'pt', name: 'Portugués Portugal', std: 'iso' }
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
