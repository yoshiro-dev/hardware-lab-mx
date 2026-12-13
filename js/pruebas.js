(function () {
  const Lab = window.Lab;
  const panel = document.getElementById('panel-pruebas');
  const chatterOut = document.getElementById('p-chatter');
  const rollOut = document.getElementById('p-roll');
  const thresholdSel = document.getElementById('p-threshold');
  const logList = document.getElementById('p-log');

  let threshold = Number(Lab.store.get('p-threshold', 50)) || 50;
  if (thresholdSel) {
    thresholdSel.value = String(threshold);
    thresholdSel.addEventListener('change', () => {
      threshold = Number(thresholdSel.value) || 50;
      Lab.store.set('p-threshold', threshold);
    });
  }

  const lastUp = {};
  const chatter = {};
  const recentEvents = [];
  const down = new Set();
  let max = 0;
  let maxKeys = [];

  function draw() {
    const rows = Object.entries(chatter);
    chatterOut.textContent = rows.length
      ? rows.map(([code, c]) => `${code}: ${c.n} doble(s), la más corta a ${Math.round(c.min)} ms`).join(' | ')
      : `Sin dobles pulsaciones detectadas (umbral actual: ${threshold} ms).`;

    if (logList) {
      logList.textContent = '';
      recentEvents.forEach((entry) => {
        logList.appendChild(Lab.h('li', { text: entry }));
      });
    }

    rollOut.textContent = max
      ? `Máximo a la vez: ${max} (${maxKeys.join(', ')}). Ahora: ${down.size}.`
      : 'Mantén varias teclas presionadas a la vez.';
  }

  document.addEventListener('keydown', (e) => {
    if (panel.hidden || !e.code || (e.target.matches && e.target.matches('input, textarea, select'))) return;
    if (document.activeElement === document.body && e.code !== 'Tab') e.preventDefault();
    if (e.repeat) return;
    const gap = e.timeStamp - (lastUp[e.code] === undefined ? -Infinity : lastUp[e.code]);
    if (gap < threshold) {
      const c = chatter[e.code] || (chatter[e.code] = { n: 0, min: Infinity });
      c.n++;
      c.min = Math.min(c.min, gap);
      const stamp = new Date().toLocaleTimeString('es-MX');
      recentEvents.unshift(`[${stamp}] ${e.code} rebotó en ${Math.round(gap)} ms`);
      if (recentEvents.length > 12) recentEvents.pop();
    }
    down.add(e.code);
    if (down.size > max) {
      max = down.size;
      maxKeys = Array.from(down);
    }
    draw();
  });

  document.addEventListener('keyup', (e) => {
    if (panel.hidden) return;
    lastUp[e.code] = e.timeStamp;
    down.delete(e.code);
    draw();
  });

  window.addEventListener('blur', () => down.clear());
  document.getElementById('p-reset').addEventListener('click', () => {
    Object.keys(chatter).forEach((k) => delete chatter[k]);
    recentEvents.length = 0;
    max = 0;
    maxKeys = [];
    down.clear();
    draw();
  });

  const found = document.getElementById('os-layout');
  if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
    navigator.keyboard.getLayoutMap().then((map) => {
      const semi = map.get('Semicolon');
      const back = map.get('Backquote');
      const mode = semi === 'ñ' ? (back === 'º' ? 'es' : back === '|' ? 'la' : '') : semi === ';' ? 'us' : '';
      const names = { es: 'Español de España', la: 'Español Latinoamérica', us: 'Inglés Estados Unidos' };
      found.textContent = mode
        ? `Distribución de Windows detectada: ${names[mode]}. Glifos ajustados.`
        : 'No pude identificar la distribución de Windows con certeza.';
      if (mode) document.dispatchEvent(new CustomEvent('lab:glyph', { detail: mode }));
    }).catch(() => {
      found.textContent = 'Este navegador no permite leer la distribución de Windows.';
    });
  } else {
    found.textContent = 'Este navegador no permite leer la distribución de Windows.';
  }
  draw();
})();
