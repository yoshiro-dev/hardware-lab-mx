(function () {
  const Lab = window.Lab;
  const texts = [
    'El pingüino abrió la ventana y miró cómo la niebla cubría el pequeño pueblo de la montaña.',
    '¿Quién dejó el café sobre el escritorio? Mañana tendremos que revisar todos los números otra vez.',
    'La señora compró cinco kilos de maíz, dos cajas de jabón y una lámpara azul para su cocina.',
    'Después de la lluvia, el aire olía a tierra mojada y los niños salieron a jugar con sus botas.'
  ];
  const target = document.getElementById('t-target');
  const input = document.getElementById('t-input');
  const result = document.getElementById('t-result');
  const best = document.getElementById('t-best');
  let index = Lab.store.get('t-index', 0) % texts.length;
  let start = 0;
  let done = false;

  function load() {
    start = 0;
    done = false;
    input.value = '';
    input.disabled = false;
    target.textContent = '';
    texts[index].split('').forEach((c) => target.appendChild(Lab.h('span', { text: c })));
    result.textContent = 'Empieza a escribir: el cronómetro arranca con tu primera tecla.';
    paint();
    best.textContent = `Mejor puntaje: ${Lab.store.get('t-best', 0)}`;
  }

  function paint() {
    const goal = texts[index];
    const typed = input.value;
    Array.from(target.children).forEach((span, i) => {
      span.className = i >= typed.length ? (i === typed.length ? 'cur' : '') : typed[i] === goal[i] ? 'ok' : 'bad';
    });
  }

  function stats() {
    const goal = texts[index];
    const typed = input.value;
    const minutes = Math.max((Date.now() - start) / 60000, 1 / 60);
    let right = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === goal[i]) right++;
    const accuracy = typed.length ? (right / typed.length) * 100 : 100;
    const wpm = right / 5 / minutes;
    return { wpm, accuracy, score: Math.round(wpm * (accuracy / 100)), seconds: (Date.now() - start) / 1000 };
  }

  input.addEventListener('input', () => {
    if (done) return;
    if (!start) start = Date.now();
    paint();
    const s = stats();
    result.textContent = `Tiempo ${s.seconds.toFixed(1)} s, ${Math.round(s.wpm)} palabras/min, precisión ${Math.round(s.accuracy)} %.`;
    if (input.value.length >= texts[index].length) {
      done = true;
      input.disabled = true;
      const record = Math.max(s.score, Lab.store.get('t-best', 0));
      Lab.store.set('t-best', record);
      best.textContent = `Mejor puntaje: ${record}`;
      result.textContent = `Terminaste: ${s.seconds.toFixed(1)} s, ${Math.round(s.wpm)} palabras/min, precisión ${Math.round(s.accuracy)} %. Puntaje: ${s.score}.`;
    }
  });

  document.getElementById('t-next').addEventListener('click', () => {
    index = (index + 1) % texts.length;
    Lab.store.set('t-index', index);
    load();
    input.focus();
  });
  document.getElementById('t-reset').addEventListener('click', () => {
    load();
    input.focus();
  });

  load();
})();
