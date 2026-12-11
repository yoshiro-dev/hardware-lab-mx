(function () {
  const Lab = window.Lab;
  const area = document.getElementById('m-area');
  const visual = document.getElementById('m-visual');
  const out = document.getElementById('m-out');
  const list = document.getElementById('m-list');
  const modelSel = document.getElementById('m-model-select');
  const specsBox = document.getElementById('m-specs-box');
  const chatterSel = document.getElementById('m-chatter-ms');
  const doubleStatus = document.getElementById('m-double-status');
  const doubleLog = document.getElementById('m-double-log');

  const items = ['Izquierdo', 'Central', 'Derecho', 'Atrás', 'Adelante', 'Rueda arriba', 'Rueda abajo', 'Doble clic'];
  const buttons = ['Izquierdo', 'Central', 'Derecho', 'Atrás', 'Adelante'];
  const done = new Set();
  const active = new Set();
  let last = { x: 0, y: 0, t: 0 };
  let wheelTimer = null;

  // Detector de doble clic involuntario (rebote de microinterruptor)
  let chatterThreshold = Number(chatterSel ? chatterSel.value : 85) || 85;
  const lastDownTime = {};
  const chatterCounts = {};
  const chatterEvents = [];

  const mouseProfiles = {
    g203: [
      ['Modelo', 'Logitech G203 LIGHTSYNC (USB 2.0 alámbrico)'],
      ['Sensor óptico', '200 – 8,000 DPI ajustables (sin aceleración/filtrado)'],
      ['Tasa de reporte (Polling)', '1000 Hz (1 ms de respuesta USB)'],
      ['Botones y tensión', '6 botones programables con resortes metálicos'],
      ['Peso y dimensiones', '85 g (sin cable) • 116.6 × 62.2 × 38.2 mm • Cable 2.1 m'],
      ['Iluminación', 'RGB LIGHTSYNC de 3 zonas (16.8 millones de colores)']
    ],
    generic: [
      ['Modelo', 'Mouse óptico estándar'],
      ['Botones evaluados', 'Izquierdo, Central, Derecho, Laterales (Atrás/Adelante) y Rueda']
    ]
  };

  function renderSpecs() {
    if (!specsBox) return;
    const key = modelSel ? modelSel.value : 'g203';
    const rows = mouseProfiles[key] || mouseProfiles.g203;
    specsBox.textContent = '';
    rows.forEach(([title, val]) => {
      specsBox.appendChild(
        Lab.h('div', { class: 'spec-pill' }, [
          Lab.h('strong', { text: title }),
          document.createTextNode(val)
        ])
      );
    });
  }

  if (modelSel) {
    modelSel.addEventListener('change', renderSpecs);
  }
  if (chatterSel) {
    chatterSel.addEventListener('change', () => {
      chatterThreshold = Number(chatterSel.value) || 85;
      updateChatterUI();
    });
  }

  function updateChatterUI() {
    if (!doubleStatus) return;
    const entries = Object.entries(chatterCounts);
    if (!entries.length) {
      doubleStatus.className = 'notice';
      doubleStatus.textContent = `Detector de doble clic involuntario activo (umbral < ${chatterThreshold} ms): sin fallos detectados.`;
    } else {
      doubleStatus.className = 'notice danger-note';
      doubleStatus.textContent =
        '¡Posible fallo de doble clic (chatter) detectado! ' +
        entries.map(([btn, info]) => `${btn}: ${info.count} rebote(s), mínimo ${Math.round(info.minMs)} ms`).join(' | ');
    }
    if (doubleLog) {
      doubleLog.textContent = '';
      chatterEvents.forEach((evText) => {
        doubleLog.appendChild(Lab.h('li', { text: evText }));
      });
    }
  }

  if (visual) {
    visual.innerHTML = `
      <svg class="hw-svg" viewBox="0 0 220 270" role="img" aria-label="Logitech G203 interactivo">
        <rect x="48" y="20" width="124" height="230" rx="58" class="hw-part" data-part="Doble clic"></rect>
        <text x="110" y="205" class="hw-label" data-lbl="Doble clic">2x CLIC</text>
        <path d="M 52 78 C 52 38, 78 24, 108 24 L 108 112 L 52 112 Z" class="hw-part" data-part="Izquierdo"></path>
        <text x="80" y="72" class="hw-label" data-lbl="Izquierdo">IZQ</text>
        <path d="M 112 24 C 142 24, 168 38, 168 78 L 168 112 L 112 112 Z" class="hw-part" data-part="Derecho"></path>
        <text x="140" y="72" class="hw-label" data-lbl="Derecho">DER</text>
        <rect x="99" y="34" width="22" height="20" rx="6" class="hw-part" data-part="Rueda arriba"></rect>
        <text x="110" y="44" class="hw-label" data-lbl="Rueda arriba">▲</text>
        <rect x="99" y="57" width="22" height="26" rx="6" class="hw-part" data-part="Central"></rect>
        <text x="110" y="70" class="hw-label" data-lbl="Central">DPI/MID</text>
        <rect x="99" y="86" width="22" height="20" rx="6" class="hw-part" data-part="Rueda abajo"></rect>
        <text x="110" y="96" class="hw-label" data-lbl="Rueda abajo">▼</text>
        <rect x="30" y="116" width="16" height="36" rx="6" class="hw-part" data-part="Adelante"></rect>
        <text x="18" y="134" class="hw-label" data-lbl="Adelante">G5</text>
        <rect x="30" y="158" width="16" height="36" rx="6" class="hw-part" data-part="Atrás"></rect>
        <text x="18" y="176" class="hw-label" data-lbl="Atrás">G4</text>
      </svg>
    `;
  }

  function syncVisual() {
    if (!visual) return;
    visual.querySelectorAll('[data-part]').forEach((el) => {
      const name = el.dataset.part;
      el.classList.toggle('tested', done.has(name));
      el.classList.toggle('pressed', active.has(name));
    });
    visual.querySelectorAll('[data-lbl]').forEach((el) => {
      const name = el.dataset.lbl;
      el.classList.toggle('tested', done.has(name));
      el.classList.toggle('pressed', active.has(name));
    });
  }

  function draw() {
    list.textContent = '';
    items.forEach((name) =>
      list.appendChild(Lab.h('li', { text: `${done.has(name) ? '✓ Probado' : 'Falta'}: ${name}` }))
    );
    syncVisual();
  }

  function mark(name) {
    if (!done.has(name)) {
      done.add(name);
    }
    draw();
  }

  const stop = (e) => e.preventDefault();
  [area, visual].filter(Boolean).forEach((target) => {
    ['contextmenu', 'auxclick', 'mousedown', 'mouseup'].forEach((type) => target.addEventListener(type, stop));

    target.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const btnName = buttons[e.button] || `Botón ${e.button}`;
      const now = performance.now();
      const prev = lastDownTime[btnName];
      if (prev !== undefined) {
        const delta = now - prev;
        if (delta < chatterThreshold) {
          const entry = chatterCounts[btnName] || (chatterCounts[btnName] = { count: 0, minMs: Infinity });
          entry.count++;
          entry.minMs = Math.min(entry.minMs, delta);
          const stamp = new Date().toLocaleTimeString('es-MX');
          chatterEvents.unshift(`[${stamp}] Rebote en ${btnName}: ${Math.round(delta)} ms entre pulsaciones`);
          if (chatterEvents.length > 10) chatterEvents.pop();
          updateChatterUI();
        }
      }
      lastDownTime[btnName] = now;

      if (buttons[e.button]) {
        active.add(btnName);
        mark(btnName);
      }
      const intervalMsg = prev !== undefined ? ` • Intervalo: ${Math.round(now - prev)} ms` : '';
      out.textContent = `Botón ${btnName} (${e.pointerType})${intervalMsg}`;
    });

    target.addEventListener('pointerup', (e) => {
      const btnName = buttons[e.button];
      if (btnName) active.delete(btnName);
      syncVisual();
    });

    target.addEventListener('dblclick', () => {
      active.add('Doble clic');
      mark('Doble clic');
      setTimeout(() => {
        active.delete('Doble clic');
        syncVisual();
      }, 220);
    });

    target.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const dir = e.deltaY < 0 ? 'Rueda arriba' : 'Rueda abajo';
        active.delete('Rueda arriba');
        active.delete('Rueda abajo');
        active.add(dir);
        mark(dir);
        out.textContent = `Rueda: ${e.deltaY < 0 ? 'arriba' : 'abajo'} (${Math.round(e.deltaY)})`;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          active.delete('Rueda arriba');
          active.delete('Rueda abajo');
          syncVisual();
        }, 180);
      },
      { passive: false }
    );
  });

  window.addEventListener('pointerup', () => {
    if (active.size) {
      active.clear();
      syncVisual();
    }
  });

  area.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - last.t > 120) {
      const speed = Math.hypot(e.clientX - last.x, e.clientY - last.y) / ((now - last.t) / 1000);
      out.textContent = `Posición ${Math.round(e.offsetX)}, ${Math.round(e.offsetY)}. Velocidad ${Math.round(speed)} px/s`;
      last = { x: e.clientX, y: e.clientY, t: now };
    }
  });

  document.getElementById('m-reset').addEventListener('click', () => {
    done.clear();
    active.clear();
    Object.keys(lastDownTime).forEach((k) => delete lastDownTime[k]);
    Object.keys(chatterCounts).forEach((k) => delete chatterCounts[k]);
    chatterEvents.length = 0;
    out.textContent = '';
    updateChatterUI();
    draw();
  });

  Lab.mouseSnapshot = () => ({ done: items.filter((n) => done.has(n)), missing: items.filter((n) => !done.has(n)) });
  renderSpecs();
  updateChatterUI();
  draw();
})();
