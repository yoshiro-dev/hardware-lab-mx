(function () {
  const Lab = window.Lab;
  const box = document.getElementById('r-out');
  const histBox = document.getElementById('r-history');
  const names = { es: 'Español de España', la: 'Español Latinoamérica', us: 'Inglés Estados Unidos' };
  let history = Lab.store.get('report-history', []);
  if (!Array.isArray(history)) history = [];

  const section = (title, lines) =>
    Lab.h('article', { class: 'device' }, [
      Lab.h('h3', { text: title }),
      ...lines.map((t) => Lab.h('p', { text: t }))
    ]);

  function renderHistory() {
    if (!histBox) return;
    histBox.textContent = '';
    if (!history.length) {
      histBox.appendChild(Lab.h('p', { text: 'No hay instantáneas guardadas aún. Pulsa "Guardar instantánea" para registrar esta sesión.' }));
      return;
    }
    history.forEach((entry) => {
      histBox.appendChild(Lab.h('article', { class: 'device' }, [
        Lab.h('h3', { text: entry.date }),
        Lab.h('p', { text: `Dispositivo: ${entry.device}` }),
        Lab.h('p', { text: `Teclas probadas: ${entry.tested}/${entry.total} (${entry.layout}, glifos ${entry.glyph}). Mejor escritura: ${entry.bestTyping}.` })
      ]));
    });
  }

  function saveSnapshot() {
    const snap = Lab.snapshot();
    history.unshift({
      date: new Date().toLocaleString('es-MX'),
      device: document.getElementById('device-text').textContent,
      layout: snap.layout,
      glyph: snap.glyph,
      tested: snap.tested,
      total: snap.total,
      bestTyping: Lab.store.get('t-best', 0)
    });
    if (history.length > 20) history.pop();
    Lab.store.set('report-history', history);
    renderHistory();
  }

  function render() {
    const snap = Lab.snapshot();
    const mouse = Lab.mouseSnapshot();
    box.textContent = '';
    box.appendChild(section('Datos generales', [
      `Fecha: ${new Date().toLocaleString('es-MX')}`,
      document.getElementById('device-text').textContent
    ]));
    box.appendChild(section('Probador de teclas', [
      `Distribución: ${snap.layout}. Glifos: ${snap.glyph}.`,
      `Teclas probadas: ${snap.tested} de ${snap.total}.`,
      snap.missing.length ? `Faltan: ${snap.missing.join(', ')}.` : 'No falta ninguna tecla.'
    ]));
    box.appendChild(section('Compatibilidad con español', Object.keys(names).map((mode) => {
      const r = Lab.analyze(mode);
      return `${names[mode]}: ${r.missing.length ? 'falta la tecla ' + r.missing.join(', ') : 'sin teclas faltantes'}; ${r.mismatch.length} glifos distintos.`;
    })));
    box.appendChild(section('Mouse', [
      mouse.missing.length ? `Pendientes: ${mouse.missing.join(', ')}.` : 'Todas las pruebas de mouse hechas.'
    ]));
    box.appendChild(section('Escritura', [`Mejor puntaje: ${Lab.store.get('t-best', 0)}`]));
    renderHistory();
  }

  document.addEventListener('lab:tab', (e) => {
    if (e.detail === 'reporte') render();
  });
  document.getElementById('r-print').addEventListener('click', () => window.print());
  document.getElementById('r-save-snap').addEventListener('click', saveSnapshot);
  document.getElementById('r-clear-hist').addEventListener('click', () => {
    history = [];
    Lab.store.set('report-history', history);
    renderHistory();
  });
  render();
})();
