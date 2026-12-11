(function () {
  const Lab = window.Lab;
  const panel = document.getElementById('panel-mando');
  const visual = document.getElementById('g-visual');
  const info = document.getElementById('g-info');
  const btnList = document.getElementById('g-buttons');
  const axesBox = document.getElementById('g-axes');
  const rumble = document.getElementById('g-rumble');
  const tested = new Set();
  let built = 0;
  let running = false;

  if (visual) {
    visual.innerHTML = `
      <svg class="hw-svg" style="max-width: 28rem;" viewBox="0 0 380 230" role="img" aria-label="Control de videojuegos interactivo">
        <!-- Gatillos LT / RT -->
        <rect x="65" y="8" width="44" height="18" rx="6" class="hw-part" data-btn="6"></rect>
        <text x="87" y="17" class="hw-label">LT</text>
        <rect x="271" y="8" width="44" height="18" rx="6" class="hw-part" data-btn="7"></rect>
        <text x="293" y="17" class="hw-label">RT</text>
        <!-- Bumpers LB / RB -->
        <rect x="55" y="30" width="64" height="18" rx="7" class="hw-part" data-btn="4"></rect>
        <text x="87" y="39" class="hw-label">LB</text>
        <rect x="261" y="30" width="64" height="18" rx="7" class="hw-part" data-btn="5"></rect>
        <text x="293" y="39" class="hw-label">RB</text>

        <!-- Carcasa del mando -->
        <path d="M 62 52 L 318 52 C 344 52, 362 96, 356 164 C 352 198, 326 212, 306 196 L 268 156 L 112 156 L 74 196 C 54 212, 28 198, 24 164 C 18 96, 36 52, 62 52 Z" class="hw-part"></path>

        <!-- Botones centrales Back(8), Guide(16), Start(9) -->
        <rect x="144" y="84" width="22" height="12" rx="5" class="hw-part" data-btn="8"></rect>
        <text x="155" y="75" class="hw-label">BACK</text>
        <circle cx="190" cy="88" r="11" class="hw-part" data-btn="16"></circle>
        <text x="190" y="88" class="hw-label">G</text>
        <rect x="214" y="84" width="22" height="12" rx="5" class="hw-part" data-btn="9"></rect>
        <text x="225" y="75" class="hw-label">START</text>

        <!-- D-Pad: 12=Up, 13=Down, 14=Left, 15=Right -->
        <rect x="82" y="72" width="20" height="20" rx="4" class="hw-part" data-btn="12"></rect>
        <text x="92" y="82" class="hw-label">↑</text>
        <rect x="82" y="112" width="20" height="20" rx="4" class="hw-part" data-btn="13"></rect>
        <text x="92" y="122" class="hw-label">↓</text>
        <rect x="62" y="92" width="20" height="20" rx="4" class="hw-part" data-btn="14"></rect>
        <text x="72" y="102" class="hw-label">←</text>
        <rect x="102" y="92" width="20" height="20" rx="4" class="hw-part" data-btn="15"></rect>
        <text x="112" y="102" class="hw-label">→</text>

        <!-- Botones frontales: 0=A, 1=B, 2=X, 3=Y -->
        <circle cx="293" cy="122" r="12" class="hw-part" data-btn="0"></circle>
        <text x="293" y="122" class="hw-label">A</text>
        <circle cx="317" cy="100" r="12" class="hw-part" data-btn="1"></circle>
        <text x="317" y="100" class="hw-label">B</text>
        <circle cx="269" cy="100" r="12" class="hw-part" data-btn="2"></circle>
        <text x="269" y="100" class="hw-label">X</text>
        <circle cx="293" cy="78" r="12" class="hw-part" data-btn="3"></circle>
        <text x="293" y="78" class="hw-label">Y</text>

        <!-- Stick Izquierdo (L3 = btn 10, ejes 0 y 1) -->
        <circle cx="144" cy="134" r="22" class="hw-part"></circle>
        <circle id="g-stick-l" cx="144" cy="134" r="13" class="hw-part" data-btn="10"></circle>
        <text id="g-stick-l-txt" x="144" y="134" class="hw-label">LS</text>

        <!-- Stick Derecho (R3 = btn 11, ejes 2 y 3) -->
        <circle cx="236" cy="134" r="22" class="hw-part"></circle>
        <circle id="g-stick-r" cx="236" cy="134" r="13" class="hw-part" data-btn="11"></circle>
        <text id="g-stick-r-txt" x="236" y="134" class="hw-label">RS</text>
      </svg>
    `;
  }

  const current = () => Array.from(navigator.getGamepads ? navigator.getGamepads() : []).find(Boolean);

  function updateVisual(pad) {
    if (!visual) return;
    visual.querySelectorAll('[data-btn]').forEach((el) => {
      const idx = Number(el.dataset.btn);
      const isPressed = Boolean(pad && pad.buttons[idx] && pad.buttons[idx].pressed);
      el.classList.toggle('pressed', isPressed);
      el.classList.toggle('tested', tested.has(idx));
    });

    const lx = pad && pad.axes[0] !== undefined ? pad.axes[0] * 9 : 0;
    const ly = pad && pad.axes[1] !== undefined ? pad.axes[1] * 9 : 0;
    const rx = pad && pad.axes[2] !== undefined ? pad.axes[2] * 9 : 0;
    const ry = pad && pad.axes[3] !== undefined ? pad.axes[3] * 9 : 0;

    const sl = document.getElementById('g-stick-l');
    const slt = document.getElementById('g-stick-l-txt');
    const sr = document.getElementById('g-stick-r');
    const srt = document.getElementById('g-stick-r-txt');
    if (sl && slt) {
      sl.setAttribute('cx', (144 + lx).toFixed(1));
      sl.setAttribute('cy', (134 + ly).toFixed(1));
      slt.setAttribute('x', (144 + lx).toFixed(1));
      slt.setAttribute('y', (134 + ly).toFixed(1));
    }
    if (sr && srt) {
      sr.setAttribute('cx', (236 + rx).toFixed(1));
      sr.setAttribute('cy', (134 + ry).toFixed(1));
      srt.setAttribute('x', (236 + rx).toFixed(1));
      srt.setAttribute('y', (134 + ry).toFixed(1));
    }
  }

  function build(pad) {
    btnList.textContent = '';
    axesBox.textContent = '';
    pad.buttons.forEach((_, i) => btnList.appendChild(Lab.h('li', { id: 'gb' + i })));
    pad.axes.forEach((_, i) => {
      axesBox.appendChild(Lab.h('label', { for: 'ga' + i, text: `Eje ${i}` }));
      axesBox.appendChild(Lab.h('progress', { id: 'ga' + i, max: '2', value: '1' }));
    });
    built = pad.buttons.length + pad.axes.length;
  }

  function tick() {
    running = false;
    if (panel.hidden) return;
    const pad = current();
    if (!pad) {
      info.textContent = 'No hay mando. Conéctalo y presiona cualquier botón para que el navegador lo vea.';
      updateVisual(null);
    } else {
      info.textContent = `Mando: ${pad.id}`;
      if (built !== pad.buttons.length + pad.axes.length) build(pad);
      pad.buttons.forEach((b, i) => {
        if (b.pressed) tested.add(i);
        document.getElementById('gb' + i).textContent =
          `Botón ${i}: ${b.pressed ? 'presionado' : 'suelto'}${tested.has(i) ? ' \u2713' : ''}`;
      });
      pad.axes.forEach((v, i) => {
        document.getElementById('ga' + i).value = v + 1;
      });
      updateVisual(pad);
    }
    running = true;
    requestAnimationFrame(tick);
  }

  function start() {
    if (!running) tick();
  }

  document.addEventListener('lab:tab', (e) => {
    if (e.detail === 'mando') setTimeout(start, 0);
  });
  window.addEventListener('gamepadconnected', start);
  rumble.addEventListener('click', () => {
    const pad = current();
    const motor = pad && pad.vibrationActuator;
    info.textContent = motor
      ? `Mando: ${pad.id}. Vibrando.`
      : 'Este mando o navegador no permite vibración.';
    if (motor) motor.playEffect('dual-rumble', { duration: 500, strongMagnitude: 1, weakMagnitude: 1 });
  });
  document.getElementById('g-reset').addEventListener('click', () => {
    tested.clear();
    updateVisual(current());
  });
})();
