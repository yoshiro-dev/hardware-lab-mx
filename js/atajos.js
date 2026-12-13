(function () {
  const Lab = window.Lab;
  const table = document.getElementById('shortcut-table');
  const body = document.getElementById('shortcut-rows');
  const empty = document.getElementById('shortcut-empty');
  const form = document.getElementById('shortcut-form');
  const comboInput = document.getElementById('shortcut-combo');
  const actionInput = document.getElementById('shortcut-action');
  const photoInput = document.getElementById('shortcut-photo');
  const statusEl = document.getElementById('shortcut-status');

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const say = (msg) => {
    if (statusEl) statusEl.textContent = msg;
  };

  function makePlaceholderKeyPhoto(comboText) {
    const safe = String(comboText || 'KEY').replace(/[<>&"']/g, '').slice(0, 18);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="130" viewBox="0 0 220 130">
      <rect width="220" height="130" rx="12" fill="#1e242b"/>
      <rect x="26" y="20" width="168" height="86" rx="14" fill="#2e3640" stroke="#f26b1d" stroke-width="3"/>
      <text x="110" y="58" fill="#f3f5f8" font-family="monospace" font-weight="bold" font-size="15" text-anchor="middle">${safe}</text>
      <text x="110" y="84" fill="#a8b0ba" font-family="sans-serif" font-size="11" text-anchor="middle">Subir foto real</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function resizeImageFile(file, maxW = 480) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Error leyendo el archivo.'));
      reader.readAsDataURL(file);
    });
  }

  const seed = [
    { combo: 'Fn + F1', action: 'Abre Este equipo en el Explorador de archivos de Windows.', confirmed: true },
    { combo: 'Fn + F2', action: 'Abre la búsqueda de Windows 11 en la vista de búsquedas recientes.', confirmed: true },
    { combo: 'Fn + F3', action: 'Abre la Calculadora.', confirmed: true },
    { combo: 'Fn + F4', action: 'Abre VLC (según la configuración de aplicaciones predeterminadas del PC).', confirmed: true },
    { combo: 'Fn + F5', action: 'Reproduce la canción/pista anterior.', confirmed: true },
    { combo: 'Fn + F6', action: 'Reproduce la canción/pista siguiente.', confirmed: true },
    { combo: 'Fn + F7', action: 'Reproducir / pausar.', confirmed: true },
    { combo: 'Fn + F8', action: 'Detener la reproducción.', confirmed: true },
    { combo: 'Fn + F9', action: 'Silenciar el sonido.', confirmed: true },
    { combo: 'Fn + F10', action: 'Disminuir el volumen.', confirmed: true },
    { combo: 'Fn + F11', action: 'Aumentar el volumen.', confirmed: true },
    { combo: 'Fn + F12', action: 'Activa o desactiva (bloquea/desbloquea) el teclado a nivel de firmware. Repetir para desbloquear.', confirmed: true },
    { combo: 'Fn + Esc (mantener 3 s)', action: 'Restablecimiento de fábrica: devuelve el teclado y el efecto de iluminación a su estado original.', confirmed: true },
    { combo: 'Fn + Espacio', action: 'Enciende o apaga por completo la iluminación RGB.', confirmed: true },
    { combo: 'Fn + Alt', action: 'Alterna entre iluminación RGB multicolor y luz blanca fija en todas las teclas.', confirmed: true },
    { combo: 'Fn + Del', action: 'Abre la herramienta de recorte/captura de pantalla de Windows (equivalente a Win + Shift + S).', confirmed: true },
    { combo: 'Fn + Win', action: 'Bloquea o desbloquea la tecla Windows (Win Lock, ideal para modo juego); el LED verde encendido indica que está bloqueada.', confirmed: true },
    { combo: 'CapsLock', action: 'Activa o desactiva las mayúsculas; la tecla se ilumina con LED verde cuando están activadas.', confirmed: true },
    { combo: "Fn + '", action: 'Cambia entre los modos/efectos de iluminación RGB.', confirmed: true },
    { combo: 'Fn + ←', action: 'Disminuye la velocidad de la animación/efecto RGB.', confirmed: true },
    { combo: 'Fn + →', action: 'Aumenta la velocidad de la animación/efecto RGB.', confirmed: true },
    { combo: 'Fn + ↑', action: 'Aumenta el brillo de la iluminación RGB.', confirmed: true },
    { combo: 'Fn + ↓', action: 'Disminuye el brillo de la iluminación RGB.', confirmed: true },
    { combo: 'Perilla: girar a la derecha', action: 'Aumenta el volumen.', confirmed: true },
    { combo: 'Perilla: girar a la izquierda', action: 'Disminuye el volumen.', confirmed: true },
    { combo: 'Perilla: presionar', action: 'Silencia / activa el sonido.', confirmed: true },
    { combo: 'Fn + A / Fn + W', action: 'Sin efecto en esta unidad: comprobado que el firmware viene fijo en modo Windows y no cambia a macOS ni intercambia Win/Alt.', confirmed: true },
    { combo: 'Fn + Home / PgUp / PgDn', action: 'Sin función secundaria asignada en el firmware (solo Fn + Del realiza captura de pantalla).', confirmed: true }
  ];

  const SEED_VERSION = 'v4.0';
  const nameEl = document.getElementById('shortcut-model-name');
  let items = [];
  let model = null;

  const targetModel = () =>
    (Lab.activeModel && Lab.activeModel()) ||
    Lab.models.get(Lab.store.get('lastModelId', 'jyk80')) ||
    Lab.models.get('jyk80');

  function loadItems() {
    model = targetModel();
    const key = model.shortcutsKey;
    let list = Lab.store.get(key, null);
    if (key !== 'shortcuts') {
      items = Array.isArray(list) ? list : [];
    } else {
      const seededVersion = Lab.store.get('shortcuts-seed-version', null);
      if (!Array.isArray(list)) {
        list = seed.map((entry) => Object.assign({ id: newId(), image: '' }, entry));
        Lab.store.set(key, list);
        Lab.store.set('shortcuts-seed-version', SEED_VERSION);
      } else if (seededVersion !== SEED_VERSION) {
        seed.forEach((entry) => {
          if (!list.some((item) => item.combo === entry.combo)) {
            list.push(Object.assign({ id: newId(), image: '' }, entry));
          }
        });
        Lab.store.set(key, list);
        Lab.store.set('shortcuts-seed-version', SEED_VERSION);
      }
      items = list;
    }
    if (nameEl) nameEl.textContent = model.name;
  }

  function save() {
    Lab.store.set(model.shortcutsKey, items);
  }

  function reload() {
    loadItems();
    render();
  }

  document.addEventListener('lab:model', reload);
  document.addEventListener('lab:models', reload);
  loadItems();

  function render() {
    body.textContent = '';
    items.forEach((item) => {
      const check = Lab.h('input', { type: 'checkbox', 'aria-label': `Confirmado: ${item.combo}` });
      check.checked = item.confirmed;
      check.addEventListener('change', () => {
        item.confirmed = check.checked;
        save();
      });

      const imgSrc = item.image || makePlaceholderKeyPhoto(item.combo);
      const thumb = Lab.h('img', {
        src: imgSrc,
        alt: `Foto real de ${item.combo}`,
        class: 'key-thumb'
      });
      thumb.addEventListener('click', () => {
        if (Lab.openImageModal) {
          Lab.openImageModal(imgSrc, `${item.combo} — ${item.action}`);
        }
      });

      const uploadInput = Lab.h('input', {
        type: 'file',
        accept: 'image/*',
        class: 'sr-only',
        'aria-label': `Subir foto real para ${item.combo}`
      });
      uploadInput.addEventListener('change', async (ev) => {
        const file = ev.target.files[0];
        if (!file) return;
        try {
          item.image = await resizeImageFile(file);
          save();
          render();
          say(`Foto real actualizada para "${item.combo}".`);
        } catch (err) {
          say(err.message);
        }
      });

      const uploadLabel = Lab.h('label', { class: 'btn filebtn', style: 'min-height:1.9rem; padding:0.2rem 0.55rem; font-size:0.8rem;' }, [
        document.createTextNode(item.image ? 'Cambiar foto' : 'Subir foto'),
        uploadInput
      ]);

      const photoCell = Lab.h('td', {}, [
        Lab.h('div', { class: 'key-thumb-wrap' }, [thumb, uploadLabel])
      ]);

      const actionCell = Lab.h('td', { text: item.action });
      const editBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Editar', 'aria-label': `Editar ${item.combo}` });
      editBtn.addEventListener('click', () => {
        if (editBtn.dataset.editing === '1') return;
        editBtn.dataset.editing = '1';
        actionCell.textContent = '';
        const input = Lab.h('input', { type: 'text', value: item.action, 'aria-label': `Descripción para ${item.combo}` });
        input.style.width = '100%';
        const saveEdit = () => {
          const val = input.value.trim();
          if (val) {
            item.action = val;
            save();
            say(`Atajo "${item.combo}" actualizado.`);
          }
          render();
        };
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            saveEdit();
          } else if (ev.key === 'Escape') {
            render();
          }
        });
        input.addEventListener('blur', saveEdit);
        actionCell.appendChild(input);
        input.focus();
        input.select();
      });

      const remove = Lab.h('button', { type: 'button', class: 'btn', text: 'Eliminar', 'aria-label': `Eliminar ${item.combo}` });
      remove.addEventListener('click', () => {
        items = items.filter((other) => other.id !== item.id);
        save();
        render();
        say(`Atajo "${item.combo}" eliminado.`);
        comboInput.focus();
      });

      const actionsWrap = Lab.h('div', { style: 'display:flex; gap:0.4rem; flex-wrap:wrap;' }, [editBtn, remove]);

      body.appendChild(
        Lab.h('tr', {}, [
          Lab.h('td', {}, [check]),
          Lab.h('td', {}, [Lab.h('code', { text: item.combo })]),
          photoCell,
          actionCell,
          Lab.h('td', {}, [actionsWrap])
        ])
      );
    });
    table.hidden = items.length === 0;
    empty.hidden = items.length > 0;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const combo = comboInput.value.trim();
    const action = actionInput.value.trim();
    if (!combo || !action) return;
    let imgData = '';
    if (photoInput && photoInput.files && photoInput.files[0]) {
      try {
        imgData = await resizeImageFile(photoInput.files[0]);
      } catch (err) {}
    }
    items.push({ id: newId(), combo, action, confirmed: false, image: imgData });
    save();
    render();
    form.reset();
    say(`Atajo "${combo}" agregado.`);
    comboInput.focus();
  });

  document.getElementById('shortcut-export').addEventListener('click', () => {
    const data = JSON.stringify({ device: model.name, shortcuts: items }, null, 2);
    const link = Lab.h('a', {
      href: URL.createObjectURL(new Blob([data], { type: 'application/json' })),
      download: model.builtin ? 'atajos-ip75g.json' : `atajos-${model.id}.json`
    });
    link.click();
    say(`Archivo ${model.builtin ? 'atajos-ip75g' : 'atajos-' + model.id}.json descargado.`);
  });

  document.getElementById('shortcut-import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : (parsed.shortcuts || parsed.items);
      if (!Array.isArray(list) || !list.length) throw new Error('el archivo no contiene una lista válida de atajos');
      const cleaned = list
        .filter((x) => x && typeof x.combo === 'string' && typeof x.action === 'string')
        .map((x) => ({
          id: x.id || newId(),
          combo: x.combo.trim().slice(0, 60),
          action: x.action.trim().slice(0, 300),
          confirmed: Boolean(x.confirmed),
          image: typeof x.image === 'string' ? x.image : ''
        }));
      if (!cleaned.length) throw new Error('ningún elemento tiene "combo" y "action" válidos');
      items = cleaned;
      save();
      render();
      say(`Listo: se importaron ${items.length} atajos desde "${file.name}".`);
    } catch (err) {
      say('No se pudo importar: ' + err.message);
    }
    e.target.value = '';
  });

  document.getElementById('shortcut-restore').addEventListener('click', () => {
    if (model.shortcutsKey !== 'shortcuts') {
      items = [];
      save();
      render();
      say(`Lista de "${model.name}" vaciada.`);
      return;
    }
    items = seed.map((entry) => Object.assign({ id: newId(), image: '' }, entry));
    save();
    Lab.store.set('shortcuts-seed-version', SEED_VERSION);
    render();
    say('Lista base del MIMIKBD IP75 G restaurada.');
  });

  render();
})();
