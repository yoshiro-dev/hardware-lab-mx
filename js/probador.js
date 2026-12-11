(function () {
  const Lab = window.Lab;
  const panel = document.getElementById('panel-probador');
  const kb = document.getElementById('kbd');
  const options = document.getElementById('layout-options');
  const captureStatus = document.getElementById('capture-status');
  const progress = document.getElementById('progress');
  const last = document.getElementById('last');
  const missingList = document.getElementById('missing');
  const missingSummary = document.getElementById('missing-summary');
  const resetButton = document.getElementById('reset');

  const glyphBox = document.getElementById('glyph-options');
  const typed = document.getElementById('typed');
  const testBtn = document.getElementById('testmode');
  let glyph = Lab.store.get('glyph', 'printed');
  let testing = false;
  const tested = new Set();
  const pressed = new Set();
  const idleText = 'Todavía no has presionado ninguna tecla.';

  let layoutId = Lab.store.get('layoutId', 'jyk80');
  if (!Lab.layouts[layoutId]) layoutId = 'jyk80';

  const isVisible = () => !panel.hidden;
  const isCapturing = () => testing || document.activeElement === document.body || document.activeElement === null;

  function releaseFocusAfterMouse(e) {
    if (e.detail > 0 && document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }

  function renderOptions() {
    options.textContent = '';
    Lab.layoutList.forEach((layout) => {
      const input = Lab.h('input', { type: 'radio', name: 'layout', value: layout.id });
      input.checked = layout.id === layoutId;
      input.addEventListener('change', () => {
        if (input.checked) setLayout(layout.id, true);
      });
      input.addEventListener('click', releaseFocusAfterMouse);
      options.appendChild(Lab.h('label', {}, [input, document.createTextNode(' ' + layout.name)]));
    });
  }

  function renderGlyphs() {
    glyphBox.textContent = '';
    Lab.glyphModes.forEach((m) => {
      const input = Lab.h('input', { type: 'radio', name: 'glyph', value: m.id });
      input.checked = m.id === glyph;
      input.addEventListener('change', () => {
        glyph = m.id;
        Lab.store.set('glyph', glyph);
        renderKeys();
      });
      input.addEventListener('click', releaseFocusAfterMouse);
      glyphBox.appendChild(Lab.h('label', {}, [input, document.createTextNode(' ' + m.name)]));
    });
  }

  function typeChar(e) {
    const altGr = e.ctrlKey && e.altKey;
    if (e.key === 'Enter') typed.value += '\n';
    else if (e.key === 'Backspace') typed.value = typed.value.slice(0, -1);
    else if (e.key === 'Dead') typed.value += '\u25cc';
    else if (e.key.length === 1 && (altGr || !(e.ctrlKey || e.metaKey))) typed.value += e.key;
    typed.scrollTop = typed.scrollHeight;
  }

  async function setTest(on) {
    testing = on;
    testBtn.setAttribute('aria-pressed', String(on));
    testBtn.textContent = on ? 'Salir del modo test' : 'Activar modo test';
    try {
      if (on) {
        await document.documentElement.requestFullscreen();
        if (navigator.keyboard && navigator.keyboard.lock) await navigator.keyboard.lock();
      } else {
        if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock();
        if (document.fullscreenElement) await document.exitFullscreen();
      }
    } catch (err) {}
    updateStatus();
  }

  testBtn.addEventListener('click', (e) => {
    releaseFocusAfterMouse(e);
    setTest(!testing);
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && testing) setTest(false);
  });
  document.getElementById('typed-clear').addEventListener('click', () => {
    typed.value = '';
  });

  function renderKeys() {
    const layout = Lab.layouts[layoutId];
    kb.textContent = '';
    kb.style.setProperty('--cols', layout.cols);
    kb.style.setProperty('--rows', layout.rows);
    layout.keys.forEach((key) => {
      const classes = ['key'];
      if (key.undetectable) classes.push('undetectable');
      if (key.round) classes.push('round');
      if (key.shape) classes.push(key.shape);
      const g = Lab.legendFor(glyph, key);
      const cap = Lab.h('span', { class: 'cap' }, [Lab.h('span', { class: 'main', text: g.label })]);
      if (g.sub) cap.appendChild(Lab.h('span', { class: 'sub', text: g.sub }));
      const el = Lab.h('div', { class: classes.join(' '), 'data-code': key.code }, [cap]);
      el.style.setProperty('--x', key.x);
      el.style.setProperty('--y', key.y);
      el.style.setProperty('--w', key.w);
      el.style.setProperty('--h', key.h);
      kb.appendChild(el);
    });
    refresh();
  }

  function setLayout(id, persist) {
    if (!Lab.layouts[id]) return;
    layoutId = id;
    if (persist) Lab.store.set('layoutId', id);
    options.querySelectorAll('input').forEach((input) => {
      input.checked = input.value === id;
    });
    renderKeys();
  }

  function refresh() {
    kb.querySelectorAll('.key').forEach((el) => {
      el.classList.toggle('tested', tested.has(el.dataset.code));
      el.classList.toggle('pressed', pressed.has(el.dataset.code));
    });
    const keys = Lab.detectable(layoutId);
    const missing = keys.filter((key) => !tested.has(key.code));
    progress.textContent = `Teclas probadas: ${keys.length - missing.length} de ${keys.length}`;
    missingSummary.textContent = missing.length ? `Teclas que faltan (${missing.length})` : 'No falta ninguna tecla';
    missingList.textContent = '';
    missing.forEach((key) => {
      const text = key.sub ? `${key.label} / ${key.sub} (${key.code})` : `${key.label} (${key.code})`;
      missingList.appendChild(Lab.h('li', { text }));
    });
  }

  function updateStatus() {
    if (!isVisible()) return;
    captureStatus.textContent = testing
      ? 'Modo test activo: el teclado queda bloqueado para esta página. Mantén Esc 2 segundos o usa el botón para salir.'
      : isCapturing()
      ? 'Capturando teclas en toda la página: presiona cualquiera. Tab te lleva a los controles.'
      : 'Captura en pausa mientras usas un control. Haz clic en un espacio vacío para reanudar.';
  }

  document.addEventListener('keydown', (e) => {
    if (!isVisible() || !e.code) return;
    if (e.target.matches && e.target.matches('input[type="text"], textarea, select')) return;
    if (isCapturing() && e.code !== 'Tab') e.preventDefault();
    pressed.add(e.code);
    tested.add(e.code);
    typeChar(e);
    const known = Lab.layouts[layoutId].keys.some((key) => key.code === e.code);
    const name = e.key === ' ' ? 'Espacio' : e.key;
    last.textContent = `Última tecla: ${e.code} (key: ${name})${known ? '' : ', no aparece en esta distribución'}`;
    refresh();
  });

  document.addEventListener('keyup', (e) => {
    if (!pressed.delete(e.code)) return;
    refresh();
  });

  window.addEventListener('blur', () => {
    pressed.clear();
    refresh();
  });

  document.addEventListener('focusin', updateStatus);
  document.addEventListener('focusout', () => setTimeout(updateStatus, 0));
  document.addEventListener('click', () => setTimeout(updateStatus, 0));

  resetButton.addEventListener('click', (e) => {
    tested.clear();
    pressed.clear();
    last.textContent = idleText;
    refresh();
    releaseFocusAfterMouse(e);
    updateStatus();
  });

  document.addEventListener('lab:glyph', (e) => {
    glyph = e.detail;
    Lab.store.set('glyph', glyph);
    renderGlyphs();
    renderKeys();
  });

  document.addEventListener('lab:layouts', (e) => {
    renderOptions();
    if (!e.detail.silent) setLayout(e.detail.id, true);
  });

  document.addEventListener('lab:profile', (e) => {
    if (e.detail && Lab.layouts[e.detail.layout]) setLayout(e.detail.layout, false);
  });

  Lab.snapshot = () => {
    const keys = Lab.detectable(layoutId);
    return {
      layout: Lab.layouts[layoutId].name,
      glyph: Lab.glyphModes.find((m) => m.id === glyph).name,
      total: keys.length,
      tested: keys.filter((k) => tested.has(k.code)).length,
      missing: keys.filter((k) => !tested.has(k.code)).map((k) => k.label)
    };
  };

  renderOptions();
  renderGlyphs();
  renderKeys();
  updateStatus();
})();
