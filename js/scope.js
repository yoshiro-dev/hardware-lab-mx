(function () {
  const Lab = window.Lab;
  const names = { es: 'Windows en español de España', la: 'Windows en español de Latinoamérica', us: 'Windows en inglés de EE. UU.' };
  const compat = document.getElementById('compat-out');

  Object.keys(names).forEach((mode) => {
    const r = Lab.analyze(mode);
    const list = (items) => Lab.h('ul', {}, items.map((t) => Lab.h('li', { text: t })));
    compat.appendChild(Lab.h('article', { class: 'device' }, [
      Lab.h('h3', { text: names[mode] }),
      Lab.h('p', { class: 'verdict', text: r.missing.length ? `Te falta la tecla física de: ${r.missing.join(', ')}` : 'No falta ninguna tecla física.' }),
      Lab.h('p', { text: r.mismatch.length ? `Glifos de tus keycaps que no coinciden (${r.mismatch.length}):` : 'Los glifos impresos coinciden.' }),
      r.mismatch.length ? list(r.mismatch) : Lab.h('span')
    ]));
  });

  const cards = [
    ['Editor avanzado y galería', 'Perillas redondas, pantallas OLED, Enter ISO, múltiples perfiles guardados y galería de plantillas.'],
    ['Extras modulares y modelos custom', 'Perilla, OLED y columna macro combinables sobre cualquier formato, modelos con VID:PID en la DB local y autodetección por WebHID.'],
    ['Detector Mac / Windows', 'Prueba interactiva para detectar si Win/Alt están intercambiadas (modo Mac) o en mapeo estándar de Windows.'],
    ['Glosario técnico editable', 'Diccionario personalizable con búsqueda instantánea en Google y respaldo JSON.'],
    ['Idioma y tema', 'Soporte para tema claro/oscuro/sistema e intercambio entre Español e Inglés.']
  ];
  const grid = document.getElementById('scope-grid');
  cards.forEach(([title, text]) => {
    grid.appendChild(Lab.h('article', { class: 'device' }, [
      Lab.h('h3', { text: title }),
      Lab.h('p', { class: 'badge', text: 'Disponible' }),
      Lab.h('p', { text })
    ]));
  });

  const modeBtn = document.getElementById('mode-start');
  const modeReset = document.getElementById('mode-reset');
  const modeOut = document.getElementById('mode-out');
  let activeListener = null;

  function clearListener() {
    if (activeListener) {
      document.removeEventListener('keydown', activeListener, true);
      activeListener = null;
    }
  }

  modeBtn.addEventListener('click', () => {
    clearListener();
    modeOut.textContent = 'Paso 1/1: Presiona ahora la tecla física con el logo Win (junto a Ctrl).';
    const once = (e) => {
      e.preventDefault();
      clearListener();
      if (e.code === 'MetaLeft') {
        modeOut.textContent = 'Resultado: reportó MetaLeft. La tecla Win actúa como Windows (no parece estar en modo Mac con intercambio Win/Alt).';
      } else if (e.code === 'AltLeft') {
        modeOut.textContent = 'Resultado: reportó AltLeft al pulsar la keycap de Win. Alt y Win están intercambiadas (comportamiento típico de modo Mac).';
      } else {
        modeOut.textContent = `Resultado ambiguo: reportó ${e.code} (key: ${e.key}). Pulsa "Iniciar prueba Mac / Windows" y presiona la tecla junto a Ctrl.`;
      }
    };
    activeListener = once;
    document.addEventListener('keydown', once, true);
  });

  modeReset.addEventListener('click', () => {
    clearListener();
    modeOut.textContent = 'Prueba reiniciada. Pulsa "Iniciar prueba Mac / Windows" para comprobar el estado actual.';
  });
})();
