(function () {
  const Lab = window.Lab;
  const KEY = 'models';
  const form = document.getElementById('model-form');
  const title = document.getElementById('model-form-title');
  const status = document.getElementById('model-status');
  const f = {};
  ['name', 'base', 'std', 'knob', 'oled', 'macro', 'vid', 'pid', 'specs'].forEach((id) => {
    f[id] = document.getElementById('m-' + id);
  });

  const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');
  const parseId = (value) => {
    const text = String(value || '').trim().replace(/^0x/i, '');
    if (!/^[0-9a-f]{1,4}$/i.test(text)) return 0;
    const n = parseInt(text, 16);
    return n > 0 ? n : 0;
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const normExtras = (extras) => ({ knob: Boolean(extras && extras.knob), oled: Boolean(extras && extras.oled), macro: Boolean(extras && extras.macro) });
  const normStd = (std) => (std === 'iso' || std === 'jis' ? std : 'ansi');
  const standardName = (std) => normStd(std).toUpperCase();

  const jyk80 = {
    id: 'jyk80',
    name: 'MIMIKBD IP75 G (JYK80)',
    builtin: true,
    base: '75',
    std: 'ansi',
    layouts: { ansi: 'jyk80', iso: 'jyk80-iso' },
    extras: { knob: true, oled: false, macro: false },
    vendorId: 0x342d,
    productId: 0xe53c,
    shortcutsKey: 'shortcuts',
    note: 'El perfil JYK80 copia tu teclado: forma ANSI con keycaps de doble impresión (inglés arriba, español abajo).',
    specs: [
      { label: 'Formato y teclas', value: '75% compacto ANSI (80 teclas + perilla rotativa multifunción)' },
      { label: 'Switches', value: 'Mecánicos lineales naranjas (Orange Linear Switches)' },
      { label: 'Zócalo y montaje', value: 'Hot-swappable (intercambiables en caliente) y estructura Gasket Mount (serie 75% MIMIKBD)' },
      { label: 'Keycaps', value: 'PBT / ABS de doble impresión (inglés arriba, subleyendas español abajo)' },
      { label: 'Anti-Ghosting', value: 'Full N-Key Rollover (NKRO) en todas las teclas' },
      { label: 'Controlador USB', value: 'Chip JYK80 — VID 342D / PID E53C (Cableado USB, firmware fijo en modo Windows)' }
    ]
  };

  function sanitize(raw) {
    if (!raw || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
    const base = Lab.formFactors.some((ff) => ff.id === raw.base) ? raw.base : '75';
    const model = {
      id: raw.id,
      name: raw.name.slice(0, 60),
      base,
      std: normStd(raw.std),
      extras: normExtras(raw.extras),
      vendorId: Number.isInteger(raw.vendorId) && raw.vendorId > 0 && raw.vendorId <= 0xffff ? raw.vendorId : 0,
      productId: Number.isInteger(raw.productId) && raw.productId > 0 && raw.productId <= 0xffff ? raw.productId : 0,
      shortcutsKey: typeof raw.shortcutsKey === 'string' && raw.shortcutsKey ? raw.shortcutsKey : 'shortcuts:' + raw.id,
      specs: Array.isArray(raw.specs)
        ? raw.specs
            .filter((s) => s && typeof s.label === 'string' && typeof s.value === 'string')
            .map((s) => ({ label: s.label.slice(0, 40), value: s.value.slice(0, 200) }))
        : []
    };
    if (raw.builtin) model.builtin = true;
    if (raw.layouts && typeof raw.layouts === 'object') model.layouts = { ansi: raw.layouts.ansi, iso: raw.layouts.iso };
    if (typeof raw.note === 'string' && raw.note) model.note = raw.note.slice(0, 300);
    return model;
  }

  let list = Lab.store.get(KEY, []);
  if (!Array.isArray(list)) list = [];
  list = list.map(sanitize).filter(Boolean);
  if (!list.some((m) => m.id === jyk80.id)) list.unshift(clone(jyk80));
  Lab.store.set(KEY, list);

  const persist = () => Lab.store.set(KEY, list);
  const notify = (detail) => document.dispatchEvent(new CustomEvent('lab:models', { detail: detail || {} }));

  function slug(name) {
    const base = String(name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'modelo';
    let id = base;
    let n = 2;
    while (list.some((m) => m.id === id)) id = `${base}-${n++}`;
    return id;
  }

  const api = {
    all: () => list.map(clone),
    get: (id) => {
      const found = list.find((m) => m.id === id);
      return found ? clone(found) : null;
    },
    save(model, options) {
      const clean = sanitize(model);
      if (!clean) return null;
      const idx = list.findIndex((m) => m.id === clean.id);
      if (idx >= 0) list[idx] = clean;
      else list.push(clean);
      persist();
      notify({ id: clean.id, select: Boolean(options && options.select) });
      return clone(clean);
    },
    remove(id) {
      const target = list.find((m) => m.id === id);
      if (!target || target.builtin) return false;
      list = list.filter((m) => m.id !== id);
      persist();
      notify({ id, removed: true });
      return true;
    },
    link(id, vendorId, productId) {
      const target = list.find((m) => m.id === id);
      if (!target) return null;
      target.vendorId = vendorId;
      target.productId = productId;
      persist();
      notify({ id });
      return clone(target);
    },
    createFrom(device, setup) {
      const name = (device.productName || '').trim() || `Teclado ${hex(device.vendorId)}:${hex(device.productId)}`;
      let finalName = name.slice(0, 60);
      let n = 2;
      while (list.some((m) => m.name.toLowerCase() === finalName.toLowerCase())) finalName = `${name.slice(0, 54)} (${n++})`;
      const id = slug(finalName);
      return api.save({
        id,
        name: finalName,
        base: setup.base,
        std: setup.std,
        extras: setup.extras,
        vendorId: device.vendorId,
        productId: device.productId,
        shortcutsKey: 'shortcuts:' + id,
        specs: []
      }, { select: true });
    },
    findByIds(vendorId, productId) {
      return list.find((m) => m.vendorId === vendorId && m.productId === productId) || null;
    },
    layoutIdFor(model, std) {
      const standard = normStd(std);
      const own = model.layouts && model.layouts[standard];
      const ff = Lab.formFactors.find((item) => item.id === model.base) || Lab.formFactors[0];
      const baseId = own && Lab.layouts[own] ? own : ff[standard];
      return Lab.compose(baseId, model.extras, `${model.name} • ${standardName(standard)}`);
    },
    describe(model) {
      const extras = Lab.extraDefs.filter((e) => model.extras[e.id]).map((e) => e.short);
      const ff = Lab.formFactors.find((item) => item.id === model.base);
      const ids = model.vendorId && model.productId ? `VID:PID ${hex(model.vendorId)}:${hex(model.productId)}` : 'Sin VID:PID vinculado';
      return `Layout ${ff ? ff.name : model.base} ${standardName(model.std)} • Extras: ${extras.length ? extras.join(', ') : 'ninguno'} • ${ids}`;
    },
    hex,
    parseId
  };
  Lab.models = api;

  Lab.findByIds = function (vendorId, productId) {
    const model = api.findByIds(vendorId, productId);
    if (model) return { kind: 'model', id: model.id, name: model.name, vendorId, productId };
    const profile = (Lab.profiles || []).find((p) => p.vendorId === vendorId && p.productId === productId);
    if (profile) return { kind: 'editor', id: profile.layout, name: profile.name, vendorId, productId };
    return null;
  };

  let editingId = null;
  const say = (text) => {
    status.textContent = text;
  };

  f.base.textContent = '';
  Lab.formFactors.forEach((ff) => f.base.appendChild(Lab.h('option', { value: ff.id, text: ff.name })));

  function fill(model, prefill) {
    const source = model || prefill || {};
    f.name.value = model ? model.name : '';
    f.base.value = Lab.formFactors.some((ff) => ff.id === source.base) ? source.base : '75';
    f.std.value = normStd(source.std);
    const extras = normExtras(source.extras);
    f.knob.checked = extras.knob;
    f.oled.checked = extras.oled;
    f.macro.checked = extras.macro;
    f.vid.value = model && model.vendorId ? hex(model.vendorId) : '';
    f.pid.value = model && model.productId ? hex(model.productId) : '';
    f.specs.value = model && model.specs ? model.specs.map((s) => `${s.label}: ${s.value}`).join('\n') : '';
  }

  function open(model, prefill) {
    editingId = model ? model.id : null;
    title.textContent = model ? `Editar modelo: ${model.name}` : 'Nuevo modelo custom';
    fill(model, prefill);
    status.textContent = '';
    form.hidden = false;
    f.name.focus();
  }

  function close() {
    form.hidden = true;
    editingId = null;
    const select = document.getElementById('model-select');
    if (select) select.focus();
  }

  function parseSpecs(text) {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const cut = line.indexOf(':');
        return cut > 0
          ? { label: line.slice(0, cut).trim(), value: line.slice(cut + 1).trim() }
          : { label: 'Dato', value: line };
      })
      .filter((s) => s.value);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = f.name.value.trim();
    if (!name) {
      say('Escribe un nombre para el modelo.');
      f.name.focus();
      return;
    }
    if (list.some((m) => m.id !== editingId && m.name.toLowerCase() === name.toLowerCase())) {
      say('Ya existe un modelo con ese nombre.');
      f.name.focus();
      return;
    }
    const vendorId = parseId(f.vid.value);
    const productId = parseId(f.pid.value);
    const hasVid = f.vid.value.trim() !== '';
    const hasPid = f.pid.value.trim() !== '';
    if (hasVid !== hasPid) {
      say('Captura VID y PID juntos, o deja ambos vacíos.');
      (hasVid ? f.pid : f.vid).focus();
      return;
    }
    if (hasVid && (!vendorId || !productId)) {
      say('VID y PID deben ser hexadecimales de 1 a 4 dígitos (ejemplo: 342D y E53C).');
      (vendorId ? f.pid : f.vid).focus();
      return;
    }
    const clash = hasVid ? list.find((m) => m.id !== editingId && m.vendorId === vendorId && m.productId === productId) : null;
    if (clash) {
      say(`Ese VID:PID ya está vinculado a "${clash.name}".`);
      f.vid.focus();
      return;
    }
    const previous = editingId ? list.find((m) => m.id === editingId) : null;
    const id = previous ? previous.id : slug(name);
    const model = Object.assign({}, previous ? clone(previous) : { shortcutsKey: 'shortcuts:' + id }, {
      id,
      name,
      base: f.base.value,
      std: f.std.value,
      extras: { knob: f.knob.checked, oled: f.oled.checked, macro: f.macro.checked },
      vendorId,
      productId,
      specs: parseSpecs(f.specs.value)
    });
    const saved = api.save(model, { select: true });
    if (!saved) {
      say('No se pudo guardar el modelo.');
      return;
    }
    form.hidden = true;
    editingId = null;
    say(`Modelo "${saved.name}" guardado${saved.vendorId ? ' y vinculado a ' + hex(saved.vendorId) + ':' + hex(saved.productId) : ''}.`);
    const select = document.getElementById('model-select');
    if (select) select.focus();
  });

  document.getElementById('m-cancel').addEventListener('click', () => {
    say('Edición cancelada.');
    close();
  });

  form.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      say('Edición cancelada.');
      close();
    }
  });

  Lab.modelForm = { open, close, say };
})();
