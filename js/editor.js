(function () {
  const Lab = window.Lab;
  const board = document.getElementById('e-board');
  const startSel = document.getElementById('e-start');
  const nameInput = document.getElementById('e-name');
  const status = document.getElementById('e-status');
  const form = document.getElementById('e-form');
  const fields = ['label', 'sub', 'code', 'x', 'y', 'w', 'h'];
  const inputs = {};
  fields.forEach((f) => (inputs[f] = document.getElementById('e-' + f)));

  let keys = Lab.store.get('editor', []);
  let selected = -1;
  const say = (t) => {
    status.textContent = t;
  };
  const snap = (n) => Math.max(0, Math.round(n * 4) / 4);

  let past = [];
  let future = [];
  let lastSaved = JSON.stringify(keys);

  function save() {
    past.push(lastSaved);
    if (past.length > 100) past.shift();
    future = [];
    lastSaved = JSON.stringify(keys);
    Lab.store.set('editor', keys);
  }

  function travel(from, to, label) {
    if (!from.length) {
      say(`No hay nada que ${label}.`);
      return;
    }
    to.push(lastSaved);
    lastSaved = from.pop();
    keys = JSON.parse(lastSaved);
    selected = -1;
    Lab.store.set('editor', keys);
    render();
    say(label === 'deshacer' ? 'Cambio deshecho.' : 'Cambio rehecho.');
  }

  const undo = () => travel(past, future, 'deshacer');
  const redo = () => travel(future, past, 'rehacer');
  document.getElementById('e-undo').addEventListener('click', undo);
  document.getElementById('e-redo').addEventListener('click', redo);
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('panel-editor').hidden || !(e.ctrlKey || e.metaKey)) return;
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
      e.preventDefault();
      redo();
    }
  });

  function render() {
    board.textContent = '';
    const cols = Math.max(16, ...keys.map((k) => k.x + k.w + 1));
    const rows = Math.max(6, ...keys.map((k) => k.y + k.h + 1));
    board.style.setProperty('--cols', cols);
    board.style.setProperty('--rows', rows);
    keys.forEach((k, i) => {
      const cap = Lab.h('span', { class: 'cap' }, [Lab.h('span', { class: 'main', text: k.label || '?' })]);
      if (k.sub) cap.appendChild(Lab.h('span', { class: 'sub', text: k.sub }));
      const el = Lab.h('div', {
        class: 'key' + (i === selected ? ' sel' : '') + (k.shape ? ' ' + k.shape : ''),
        tabindex: '0',
        role: 'button',
        'aria-label': `Tecla ${k.label || 'sin nombre'}, código ${k.code || 'sin código'}`
      }, [cap]);
      ['x', 'y', 'w', 'h'].forEach((p) => el.style.setProperty('--' + p, k[p]));
      el.addEventListener('focus', () => select(i, false));
      el.addEventListener('keydown', (e) => keyMove(e, i));
      el.addEventListener('pointerdown', (e) => drag(e, i, el));
      board.appendChild(el);
    });
    fillForm();
  }

  function select(i, redraw) {
    selected = i;
    if (redraw) render();
    else fillForm();
  }

  function fillForm() {
    const k = keys[selected];
    form.hidden = !k;
    if (k) {
      fields.forEach((f) => (inputs[f].value = k[f] === undefined ? '' : k[f]));
      document.getElementById('e-shape').value = k.shape || '';
    }
  }

  function keyMove(e, i) {
    const k = keys[i];
    const step = e.shiftKey ? 1 : 0.25;
    const moves = { ArrowLeft: ['x', -step], ArrowRight: ['x', step], ArrowUp: ['y', -step], ArrowDown: ['y', step] };
    if (moves[e.key]) {
      e.preventDefault();
      k[moves[e.key][0]] = snap(k[moves[e.key][0]] + moves[e.key][1]);
    } else if (e.key === 'Delete') {
      e.preventDefault();
      keys.splice(i, 1);
      selected = -1;
      say('Tecla eliminada.');
    } else return;
    save();
    render();
    const el = board.children[Math.min(i, keys.length - 1)];
    if (el) el.focus();
  }

  function drag(e, i, el) {
    select(i, false);
    const k = keys[i];
    const unit = el.offsetWidth / k.w;
    const startX = e.clientX;
    const startY = e.clientY;
    const ox = k.x;
    const oy = k.y;
    el.setPointerCapture(e.pointerId);
    const move = (ev) => {
      k.x = snap(ox + (ev.clientX - startX) / unit);
      k.y = snap(oy + (ev.clientY - startY) / unit);
      el.style.setProperty('--x', k.x);
      el.style.setProperty('--y', k.y);
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      save();
      render();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  }

  form.addEventListener('input', () => {
    const k = keys[selected];
    if (!k) return;
    fields.forEach((f) => {
      const v = inputs[f].value;
      k[f] = ['x', 'y', 'w', 'h'].includes(f) ? Math.max(0.25, snap(parseFloat(v) || 1)) : v;
    });
    const nextShape = document.getElementById('e-shape').value;
    if (nextShape !== k.shape) {
      k.shape = nextShape;
      if (nextShape === 'iso-enter') { k.w = 1.5; k.h = 2; }
      else if (nextShape === 'round') { k.w = 1; k.h = 1; }
      else if (nextShape === 'oled') { k.w = Math.max(k.w, 1); k.h = 1; }
    }
    save();
    const caret = document.activeElement;
    render();
    if (caret && caret.id) document.getElementById(caret.id).focus();
  });

  document.getElementById('e-assign').addEventListener('click', () => {
    say('Presiona la tecla física que quieres asignar.');
    const once = (e) => {
      e.preventDefault();
      document.removeEventListener('keydown', once, true);
      const k = keys[selected];
      k.code = e.code;
      if (!k.label) k.label = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      say(`Código asignado: ${e.code}`);
      save();
      render();
    };
    document.addEventListener('keydown', once, true);
  });

  document.getElementById('e-add').addEventListener('click', () => {
    keys.push({ code: '', label: '', sub: '', x: 0, y: 0, w: 1, h: 1 });
    selected = keys.length - 1;
    save();
    render();
    say('Tecla agregada arriba a la izquierda. Muévela con arrastre o flechas.');
  });

  document.getElementById('e-delete').addEventListener('click', () => {
    if (selected < 0) return;
    keys.splice(selected, 1);
    selected = -1;
    save();
    render();
    say('Tecla eliminada.');
  });

  startSel.addEventListener('change', () => {
    const val = startSel.value;
    if (!val) return;
    const base = Lab.layouts[val] || (Lab.galleryTemplates && Lab.galleryTemplates[val]);
    keys = base ? base.keys.map((k) => ({ code: k.code, label: k.label, sub: k.sub || '', x: k.x, y: k.y, w: k.w, h: k.h, shape: k.shape || '' })) : [];
    if (base) nameInput.value = base.name;
    selected = -1;
    save();
    render();
    say(base ? `Plantilla cargada: ${base.name}.` : 'Lienzo en blanco.');
  });

  document.getElementById('e-export').addEventListener('click', () => {
    const data = JSON.stringify({ name: nameInput.value || 'Mi distribución', keys }, null, 2);
    const link = Lab.h('a', { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: 'distribucion.json' });
    link.click();
    say('Archivo distribucion.json generado.');
  });

  document.getElementById('e-import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const ok = Array.isArray(data.keys) && data.keys.length <= 300 && data.keys.every((k) =>
        ['x', 'y', 'w', 'h'].every((p) => typeof k[p] === 'number' && isFinite(k[p]) && k[p] >= 0 && k[p] < 100));
      if (!ok) throw new Error('el archivo no tiene el formato esperado');
      keys = data.keys.map((k) => ({
        code: String(k.code || '').slice(0, 30), label: String(k.label || '').slice(0, 12),
        sub: String(k.sub || '').slice(0, 12), x: k.x, y: k.y, w: k.w || 1, h: k.h || 1,
        shape: ['iso-enter', 'round', 'oled'].includes(k.shape) ? k.shape : ''
      }));
      nameInput.value = String(data.name || '').slice(0, 40);
      selected = -1;
      save();
      render();
      say('Distribución importada.');
    } catch (err) {
      say('No se pudo importar: ' + err.message);
    }
    e.target.value = '';
  });

  const hexId = (v) => {
    const n = parseInt(String(v).replace(/^0x/i, ''), 16);
    return Number.isFinite(n) && n > 0 && n <= 0xffff ? n : 0;
  };

  function register(data, silent) {
    const copy = data.keys.map((k) => Object.assign({}, k, { undetectable: !k.code }));
    const layout = {
      id: 'custom', name: data.name, keys: copy,
      cols: Math.max(...copy.map((k) => k.x + k.w)), rows: Math.max(...copy.map((k) => k.y + k.h))
    };
    Lab.layouts.custom = layout;
    Lab.layoutList = Lab.layoutList.filter((l) => l.id !== 'custom').concat(layout);
    Lab.profiles = (Lab.profiles || []).filter((p) => p.layout !== 'custom');
    if (data.vendorId && data.productId) {
      Lab.profiles.push({ id: 'custom', name: data.name, vendorId: data.vendorId, productId: data.productId, layout: 'custom' });
    }
    document.dispatchEvent(new CustomEvent('lab:layouts', { detail: { id: 'custom', silent } }));
  }


  const profileSel = document.getElementById('e-profiles');
  const deleteProfileBtn = document.getElementById('e-delete-profile');
  let profilesList = Lab.store.get('custom-profiles', []);
  if (!Array.isArray(profilesList)) profilesList = [];

  function saveProfilesList() {
    Lab.store.set('custom-profiles', profilesList);
    refreshProfileSelect();
  }

  function refreshProfileSelect() {
    if (!profileSel) return;
    const current = profileSel.value;
    profileSel.textContent = '';
    profileSel.appendChild(Lab.h('option', { value: '', text: `-- Perfiles (${profilesList.length}) --` }));
    profilesList.forEach((p, idx) => {
      const label = p.vendorId && p.productId
        ? `${p.name} [${p.vendorId.toString(16).toUpperCase()}:${p.productId.toString(16).toUpperCase()}]`
        : p.name;
      profileSel.appendChild(Lab.h('option', { value: String(idx), text: label }));
    });
    if (current && profilesList[Number(current)]) profileSel.value = current;
  }

  function registerAllProfiles() {
    Lab.profiles = (Lab.profiles || []).filter((p) => !p.fromEditor);
    profilesList.forEach((p, idx) => {
      const layoutId = 'custom-' + idx;
      const copy = p.keys.map((k) => Object.assign({}, k, { undetectable: !k.code }));
      const layout = {
        id: layoutId,
        name: p.name,
        keys: copy,
        cols: Math.max(1, ...copy.map((k) => k.x + k.w)),
        rows: Math.max(1, ...copy.map((k) => k.y + k.h))
      };
      Lab.layouts[layoutId] = layout;
      Lab.layoutList = Lab.layoutList.filter((l) => l.id !== layoutId).concat(layout);
      if (p.vendorId && p.productId) {
        Lab.profiles.push({
          id: layoutId,
          name: p.name,
          vendorId: p.vendorId,
          productId: p.productId,
          layout: layoutId,
          fromEditor: true
        });
      }
    });
    document.dispatchEvent(new CustomEvent('lab:layouts', { detail: { id: profilesList.length ? 'custom-' + (profilesList.length - 1) : 'jyk80', silent: true } }));
  }

  Lab.linkEditorProfile = function (layoutId, vendorId, productId) {
    const idx = Number(String(layoutId).replace('custom-', ''));
    const target = profilesList[idx];
    if (!target) return false;
    target.vendorId = vendorId;
    target.productId = productId;
    saveProfilesList();
    registerAllProfiles();
    return true;
  };

  if (profileSel) {
    profileSel.addEventListener('change', () => {
      const idx = Number(profileSel.value);
      const p = profilesList[idx];
      if (!p) return;
      keys = JSON.parse(JSON.stringify(p.keys));
      nameInput.value = p.name;
      document.getElementById('e-vid').value = p.vendorId ? p.vendorId.toString(16).toUpperCase() : '';
      document.getElementById('e-pid').value = p.productId ? p.productId.toString(16).toUpperCase() : '';
      selected = -1;
      save();
      render();
      say(`Perfil "${p.name}" cargado en el editor.`);
    });
  }

  if (deleteProfileBtn) {
    deleteProfileBtn.addEventListener('click', () => {
      const idx = profileSel ? Number(profileSel.value) : -1;
      if (!profileSel || profileSel.value === '' || !profilesList[idx]) {
        say('Selecciona un perfil guardado para borrar.');
        return;
      }
      const removed = profilesList.splice(idx, 1)[0];
      saveProfilesList();
      registerAllProfiles();
      profileSel.value = '';
      say(`Perfil "${removed.name}" eliminado.`);
    });
  }

  document.getElementById('e-use').addEventListener('click', () => {
    if (!keys.length) {
      say('Agrega al menos una tecla.');
      return;
    }
    const data = {
      name: (nameInput.value || 'Mi distribución').trim(),
      keys: JSON.parse(JSON.stringify(keys)),
      vendorId: hexId(document.getElementById('e-vid').value),
      productId: hexId(document.getElementById('e-pid').value)
    };
    const existingIdx = profilesList.findIndex((p) => p.name.toLowerCase() === data.name.toLowerCase());
    if (existingIdx >= 0) profilesList[existingIdx] = data;
    else profilesList.push(data);
    Lab.store.set('custom', data);
    saveProfilesList();
    register(data, true);
    registerAllProfiles();
    const savedIdx = profilesList.findIndex((p) => p.name.toLowerCase() === data.name.toLowerCase());
    document.dispatchEvent(new CustomEvent('lab:layouts', { detail: { id: 'custom-' + savedIdx, silent: false } }));
    say(`Perfil "${data.name}" guardado y disponible en Probador.`);
  });

  const savedCustom = Lab.store.get('custom', null);
  if (savedCustom && Array.isArray(savedCustom.keys) && savedCustom.keys.length && !profilesList.length) {
    profilesList.push(savedCustom);
    saveProfilesList();
  }
  refreshProfileSelect();
  registerAllProfiles();

  render();
})();
