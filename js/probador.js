(function () {
  const Lab = window.Lab;
  const panel = document.getElementById('panel-probador');
  const kb = document.getElementById('kbd');
  const modeBox = document.getElementById('mode-options');
  const standardPanel = document.getElementById('standard-panel');
  const modelPanel = document.getElementById('model-panel');
  const formatBox = document.getElementById('format-options');
  const extrasBox = document.getElementById('extras-options');
  const standardBox = document.getElementById('standard-options');
  const modelSelect = document.getElementById('model-select');
  const modelSummary = document.getElementById('model-summary');
  const modelNewBtn = document.getElementById('model-new');
  const modelEditBtn = document.getElementById('model-edit');
  const modelDeleteBtn = document.getElementById('model-delete');
  const specsBox = document.getElementById('model-specs');
  const specsTitle = document.getElementById('model-specs-summary');
  const specsGrid = document.getElementById('model-specs-grid');
  const noteEl = document.getElementById('model-note');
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

  const modes = [
    { id: 'standard', name: 'Estándar' },
    { id: 'model', name: 'Modelo específico / Custom' }
  ];
  const isEditorId = (id) => typeof id === 'string' && id.startsWith('editor:');
  const normExtras = (value) => ({ knob: Boolean(value && value.knob), oled: Boolean(value && value.oled), macro: Boolean(value && value.macro) });

  let mode;
  let formFactorId;
  let physicalStd;
  let extras;
  let modelId;
  let layoutId = '';
  let lastCode = '';
  let knobDown = false;
  let oled = null;
  let emittedModelId;
  const knob = { angle: 0, volume: 50, muted: false, used: false };

  function loadState() {
    const legacy = Lab.store.get('formFactorId', null);
    mode = Lab.store.get('mode', null);
    const savedStd = Lab.store.get('physicalStd', 'ansi');
    physicalStd = savedStd === 'iso' || savedStd === 'jis' ? savedStd : 'ansi';
    extras = normExtras(Lab.store.get('extras', null));
    modelId = Lab.store.get('modelId', 'jyk80');
    formFactorId = legacy;
    if (mode === null) {
      if (legacy === '75-oled') {
        mode = 'standard';
        formFactorId = '75';
        extras = { knob: true, oled: true, macro: false };
      } else if (legacy && legacy !== '75-jyk80') {
        mode = 'standard';
      } else {
        mode = 'model';
      }
    }
    if (!Lab.formFactors.some((ff) => ff.id === formFactorId)) formFactorId = '75';
    if (!isEditorId(modelId) && !Lab.models.get(modelId)) modelId = 'jyk80';
  }

  function persist() {
    Lab.store.set('mode', mode);
    Lab.store.set('formFactorId', formFactorId);
    Lab.store.set('physicalStd', physicalStd);
    Lab.store.set('extras', extras);
    Lab.store.set('modelId', modelId);
  }

  const activeModelRecord = () => (mode === 'model' && !isEditorId(modelId) ? Lab.models.get(modelId) : null);

  function resolveLayoutId() {
    if (mode === 'model') {
      if (isEditorId(modelId)) {
        const id = modelId.slice(7);
        if (Lab.layouts[id]) return id;
      } else {
        const model = Lab.models.get(modelId);
        if (model) return Lab.models.layoutIdFor(model, physicalStd);
      }
    }
    return Lab.composeStandard(formFactorId, physicalStd, extras);
  }

  const isVisible = () => !panel.hidden;
  const isCapturing = () => testing || document.activeElement === document.body || document.activeElement === null;

  function releaseFocusAfterMouse(e) {
    if (e.detail > 0 && document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }

  function fitBoardToViewport() {
    const frame = kb ? kb.closest('.kb-frame') : null;
    const scrollBox = kb ? kb.closest('.kb-scroll') : null;
    const layout = Lab.layouts[layoutId];
    if (!frame || !scrollBox || !layout) return;
    const availW = scrollBox.clientWidth || panel.clientWidth || (window.innerWidth - 48);
    if (availW <= 0) return;
    const innerAvail = Math.max(240, availW - 34);
    const idealUnit = innerAvail / layout.cols;
    const unit = Math.min(58, Math.max(18, idealUnit));
    frame.style.setProperty('--u', unit.toFixed(2) + 'px');
  }

  const modeInputs = [];
  const formatInputs = [];
  const extraInputs = [];
  const standardInputs = [];

  function labelled(input, text) {
    return Lab.h('label', {}, [input, document.createTextNode(' ' + text)]);
  }

  function buildSelectors() {
    modes.forEach((m) => {
      const input = Lab.h('input', { type: 'radio', name: 'layoutMode', value: m.id });
      input.addEventListener('change', () => {
        if (!input.checked) return;
        mode = m.id;
        if (mode === 'model' && !isEditorId(modelId) && !Lab.models.get(modelId)) modelId = 'jyk80';
        persist();
        applyState();
      });
      input.addEventListener('click', releaseFocusAfterMouse);
      modeInputs.push({ id: m.id, input });
      modeBox.appendChild(labelled(input, m.name));
    });

    Lab.formFactors.forEach((ff) => {
      const input = Lab.h('input', { type: 'radio', name: 'formFactor', value: ff.id });
      input.addEventListener('change', () => {
        if (!input.checked) return;
        formFactorId = ff.id;
        persist();
        applyState();
      });
      input.addEventListener('click', releaseFocusAfterMouse);
      formatInputs.push({ id: ff.id, input });
      formatBox.appendChild(labelled(input, ff.name));
    });

    Lab.extraDefs.forEach((def) => {
      const input = Lab.h('input', { type: 'checkbox', name: 'extra', value: def.id });
      input.addEventListener('change', () => {
        extras[def.id] = input.checked;
        persist();
        applyState();
      });
      input.addEventListener('click', releaseFocusAfterMouse);
      extraInputs.push({ id: def.id, input });
      extrasBox.appendChild(labelled(input, def.name));
    });

    (Lab.physicalStandards || []).forEach((st) => {
      const input = Lab.h('input', { type: 'radio', name: 'physicalStd', value: st.id });
      input.addEventListener('change', () => {
        if (!input.checked) return;
        physicalStd = st.id;
        persist();
        applyState();
      });
      input.addEventListener('click', releaseFocusAfterMouse);
      standardInputs.push({ id: st.id, input });
      standardBox.appendChild(labelled(input, st.name));
    });
  }

  function buildModelSelect() {
    modelSelect.textContent = '';
    const models = Lab.models.all();
    const featured = models.filter((m) => m.builtin);
    const saved = models.filter((m) => !m.builtin);
    const addGroup = (label, items) => {
      if (!items.length) return;
      const group = Lab.h('optgroup', { label });
      items.forEach((m) => group.appendChild(Lab.h('option', { value: m.id, text: m.name })));
      modelSelect.appendChild(group);
    };
    addGroup('Perfil destacado', featured);
    addGroup('Modelos guardados', saved);
    const editors = (Lab.layoutList || []).filter((l) => l.id.startsWith('custom-'));
    if (editors.length) {
      const group = Lab.h('optgroup', { label: 'Distribuciones del Editor' });
      editors.forEach((l) => group.appendChild(Lab.h('option', { value: 'editor:' + l.id, text: l.name })));
      modelSelect.appendChild(group);
    }
    modelSelect.value = modelId;
  }

  function syncSelectors() {
    const editor = mode === 'model' && isEditorId(modelId);
    const model = activeModelRecord();
    modeInputs.forEach(({ id, input }) => {
      input.checked = id === mode;
    });
    standardPanel.hidden = mode !== 'standard';
    modelPanel.hidden = mode !== 'model';
    formatInputs.forEach(({ id, input }) => {
      input.checked = id === formFactorId;
    });
    extraInputs.forEach(({ id, input }) => {
      input.checked = Boolean(extras[id]);
    });
    standardInputs.forEach(({ id, input }) => {
      input.checked = id === physicalStd;
      input.disabled = editor;
    });
    if (modelSelect.value !== modelId) modelSelect.value = modelId;
    modelEditBtn.disabled = !model;
    modelDeleteBtn.disabled = !model || Boolean(model.builtin);
    modelDeleteBtn.title = model && model.builtin ? 'El perfil destacado no se puede eliminar' : '';
    if (model) modelSummary.textContent = Lab.models.describe(model);
    else if (editor && Lab.layouts[modelId.slice(7)]) modelSummary.textContent = 'Distribución creada en el Editor. Se administra desde la pestaña Editor.';
    else modelSummary.textContent = '';
  }

  function renderSpecs() {
    const model = activeModelRecord();
    specsBox.hidden = !model;
    noteEl.hidden = true;
    noteEl.textContent = '';
    if (!model) return;
    specsTitle.textContent = `Ficha técnica de ${model.name}`;
    const ff = Lab.formFactors.find((item) => item.id === model.base);
    const extrasText = Lab.extraDefs.filter((def) => model.extras[def.id]).map((def) => def.name).join(', ') || 'Ninguno';
    const ids = model.vendorId && model.productId
      ? `VID ${Lab.models.hex(model.vendorId)} / PID ${Lab.models.hex(model.productId)}`
      : 'Sin VID:PID vinculado';
    const specs = model.specs.length
      ? model.specs
      : [
          { label: 'Layout base', value: `${ff ? ff.name : model.base} ${model.std.toUpperCase()}` },
          { label: 'Extras activos', value: extrasText },
          { label: 'Identificador USB', value: ids }
        ];
    specsGrid.textContent = '';
    specs.forEach((spec) => {
      specsGrid.appendChild(Lab.h('div', { class: 'spec-pill' }, [Lab.h('strong', { text: spec.label }), document.createTextNode(spec.value)]));
    });
    if (model.note) {
      noteEl.textContent = model.note;
      noteEl.hidden = false;
    }
  }

  function emitModel() {
    const model = activeModelRecord();
    const key = model ? model.id : null;
    if (key === emittedModelId) return;
    emittedModelId = key;
    if (model) Lab.store.set('lastModelId', model.id);
    document.dispatchEvent(new CustomEvent('lab:model', { detail: model }));
  }

  function applyState() {
    setLayout(resolveLayoutId(), true);
    syncSelectors();
    renderSpecs();
    emitModel();
  }

  function selectModel(id) {
    if (isEditorId(id)) {
      if (!Lab.layouts[id.slice(7)]) return;
    } else {
      const model = Lab.models.get(id);
      if (!model) return;
      physicalStd = model.std;
    }
    mode = 'model';
    modelId = id;
    persist();
    buildModelSelect();
    applyState();
  }

  function renderGlyphs() {
    glyphBox.textContent = '';
    Lab.glyphModes.forEach((m) => {
      const input = Lab.h('input', { type: 'radio', name: 'glyph', value: m.id });
      input.checked = m.id === glyph;
      input.addEventListener('change', () => {
        glyph = m.id;
        Lab.store.set('glyph', glyph);
        if (m.std && mode === 'standard' && physicalStd !== m.std) {
          physicalStd = m.std;
          persist();
          applyState();
        } else {
          renderKeys();
        }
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

  const isKnobKey = (key) => key.extra === 'knob' || key.shape === 'round' || Boolean(key.round);
  const isOledKey = (key) => key.extra === 'oled' || key.shape === 'oled';

  function oledCap() {
    const bar = Lab.h('i');
    const parts = {
      title: Lab.h('span', { class: 'oled-line oled-title' }),
      code: Lab.h('span', { class: 'oled-line' }),
      count: Lab.h('span', { class: 'oled-line oled-opt' }),
      bar: Lab.h('span', { class: 'oled-bar oled-opt' }, [bar]),
      status: Lab.h('span', { class: 'oled-line oled-opt' }),
      fill: bar
    };
    oled = parts;
    return Lab.h('span', { class: 'cap' }, [Lab.h('span', { class: 'oled-lines' }, [parts.title, parts.code, parts.count, parts.bar, parts.status])]);
  }

  function updateOled(done, total) {
    if (!oled) return;
    const layout = Lab.layouts[layoutId];
    oled.title.textContent = layout.name.split(' + ')[0];
    oled.code.textContent = `KEY ${lastCode || '--'}`;
    oled.count.textContent = `OK ${done}/${total}`;
    oled.fill.style.width = total ? ((done / total) * 100).toFixed(1) + '%' : '0%';
    const hasKnob = layout.keys.some(isKnobKey);
    oled.status.textContent = hasKnob
      ? `NK ${pressed.size}  VOL ${knob.muted ? 'MUTE' : knob.volume + '%'}`
      : `NK ${pressed.size}`;
  }

  function knobElements() {
    return kb.querySelectorAll('.key.knob');
  }

  function turnKnob(dir) {
    knob.angle = (knob.angle + dir * 15) % 360;
    knob.volume = Math.min(100, Math.max(0, knob.volume + dir * 2));
    knob.muted = false;
    knob.used = true;
    last.textContent = `Perilla: giro a la ${dir > 0 ? 'derecha' : 'izquierda'} (volumen simulado ${knob.volume}%).`;
    knobElements().forEach((el) => el.style.setProperty('--angle', knob.angle + 'deg'));
    refresh();
  }

  function pressKnob() {
    knob.muted = !knob.muted;
    knob.used = true;
    knobDown = true;
    last.textContent = `Perilla: clic (${knob.muted ? 'silenciado' : 'sonido activo'}).`;
    refresh();
    setTimeout(() => {
      knobDown = false;
      refresh();
    }, 160);
  }

  function wireKnob(el) {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Perilla simulada. Gira con la rueda del mouse o las flechas; presiona con clic o Enter.');
    el.title = 'Rueda del mouse: girar. Clic: presionar.';
    el.style.setProperty('--angle', knob.angle + 'deg');
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      turnKnob(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });
    el.addEventListener('click', (e) => {
      releaseFocusAfterMouse(e);
      pressKnob();
    });
    el.addEventListener('keydown', (e) => {
      const turns = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
      if (e.key in turns) {
        e.preventDefault();
        e.stopPropagation();
        turnKnob(turns[e.key]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        pressKnob();
      }
    });
  }

  function renderKeys() {
    const layout = Lab.layouts[layoutId];
    kb.textContent = '';
    oled = null;
    kb.style.setProperty('--cols', layout.cols);
    kb.style.setProperty('--rows', layout.rows);
    layout.keys.forEach((key) => {
      const classes = new Set(['key']);
      if (key.undetectable) classes.add('undetectable');
      if (key.round) classes.add('round');
      if (key.shape) classes.add(key.shape);
      if (key.extra === 'macro') classes.add('macro');
      const knobKey = isKnobKey(key);
      const oledKey = isOledKey(key);
      if (knobKey) {
        classes.add('round');
        classes.add('knob');
      }
      let cap;
      if (oledKey) {
        cap = oledCap();
      } else {
        const g = Lab.legendFor(glyph, key);
        cap = Lab.h('span', { class: 'cap' }, [Lab.h('span', { class: 'main', text: g.label })]);
        if (g.sub) cap.appendChild(Lab.h('span', { class: 'sub', text: g.sub }));
      }
      const el = Lab.h('div', { class: Array.from(classes).join(' '), 'data-code': key.code }, [cap]);
      el.style.setProperty('--x', key.x);
      el.style.setProperty('--y', key.y);
      el.style.setProperty('--w', key.w);
      el.style.setProperty('--h', key.h);
      if (oledKey) {
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', 'Pantalla OLED simulada con datos en vivo del probador');
      }
      if (knobKey) wireKnob(el);
      kb.appendChild(el);
    });
    fitBoardToViewport();
    refresh();
  }

  function setLayout(id, persistId) {
    if (!Lab.layouts[id]) return;
    layoutId = id;
    if (persistId) Lab.store.set('layoutId', id);
    renderKeys();
  }

  function refresh() {
    kb.querySelectorAll('.key').forEach((el) => {
      const isKnob = el.classList.contains('knob');
      el.classList.toggle('tested', tested.has(el.dataset.code) || (isKnob && knob.used));
      el.classList.toggle('pressed', pressed.has(el.dataset.code) || (isKnob && knobDown));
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
    updateOled(keys.length - missing.length, keys.length);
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
    lastCode = e.code;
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

  window.addEventListener('resize', fitBoardToViewport);
  document.addEventListener('lab:tab', (e) => {
    if (e.detail === 'probador') requestAnimationFrame(fitBoardToViewport);
  });

  document.addEventListener('focusin', updateStatus);
  document.addEventListener('focusout', () => setTimeout(updateStatus, 0));
  document.addEventListener('click', () => setTimeout(updateStatus, 0));

  resetButton.addEventListener('click', (e) => {
    tested.clear();
    pressed.clear();
    lastCode = '';
    knob.angle = 0;
    knob.volume = 50;
    knob.muted = false;
    knob.used = false;
    knobElements().forEach((el) => el.style.setProperty('--angle', '0deg'));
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
    const detail = e.detail || {};
    buildModelSelect();
    if (!detail.silent && typeof detail.id === 'string' && detail.id.startsWith('custom-') && Lab.layouts[detail.id]) {
      selectModel('editor:' + detail.id);
      return;
    }
    applyState();
  });

  document.addEventListener('lab:models', (e) => {
    const detail = e.detail || {};
    if (detail.removed && modelId === detail.id) modelId = 'jyk80';
    if (detail.select && detail.id) {
      const model = Lab.models.get(detail.id);
      if (model) {
        mode = 'model';
        modelId = model.id;
        physicalStd = model.std;
      }
    }
    persist();
    buildModelSelect();
    applyState();
  });

  document.addEventListener('lab:profile', (e) => {
    const detail = e.detail;
    if (!detail) return;
    if (detail.kind === 'model' && Lab.models.get(detail.id)) selectModel(detail.id);
    else if (detail.kind === 'editor' && Lab.layouts[detail.id]) selectModel('editor:' + detail.id);
  });

  modelSelect.addEventListener('change', () => selectModel(modelSelect.value));
  modelNewBtn.addEventListener('click', () => Lab.modelForm.open(null, Lab.currentSetup()));
  modelEditBtn.addEventListener('click', () => {
    const model = activeModelRecord();
    if (model) Lab.modelForm.open(model);
  });
  modelDeleteBtn.addEventListener('click', () => {
    const model = activeModelRecord();
    if (!model || model.builtin) return;
    if (Lab.models.remove(model.id)) Lab.modelForm.say(`Modelo "${model.name}" eliminado.`);
  });

  Lab.activeModel = activeModelRecord;

  Lab.activeProfile = () => {
    if (mode !== 'model') return null;
    if (isEditorId(modelId)) {
      const id = modelId.slice(7);
      const layout = Lab.layouts[id];
      const profile = (Lab.profiles || []).find((p) => p.layout === id);
      return layout
        ? { kind: 'editor', id, name: layout.name, vendorId: profile ? profile.vendorId : 0, productId: profile ? profile.productId : 0 }
        : null;
    }
    const model = activeModelRecord();
    return model ? { kind: 'model', id: model.id, name: model.name, vendorId: model.vendorId, productId: model.productId } : null;
  };

  Lab.currentSetup = () => {
    const model = activeModelRecord();
    if (model) return { base: model.base, std: physicalStd, extras: Object.assign({}, model.extras) };
    return { base: formFactorId, std: physicalStd, extras: Object.assign({}, extras) };
  };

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

  loadState();
  persist();
  buildSelectors();
  buildModelSelect();
  renderGlyphs();
  applyState();
  updateStatus();
})();
