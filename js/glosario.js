(function () {
  const Lab = window.Lab;
  const listEl = document.getElementById('glos-list');
  const emptyEl = document.getElementById('glos-empty');
  const searchInput = document.getElementById('glos-search');
  const form = document.getElementById('glos-form');
  const termInput = document.getElementById('glos-term');
  const defInput = document.getElementById('glos-def');
  const statusEl = document.getElementById('glos-status');

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const say = (msg) => {
    if (statusEl) statusEl.textContent = msg;
  };

  const baseTerms = [
    {
      term: 'Firmware',
      def: 'Programa interno grabado en el microcontrolador del teclado (como el chip JYK80) que interpreta la matriz de teclas, controla el RGB y resuelve combinaciones con Fn antes de enviar datos por USB.'
    },
    {
      term: 'VID / PID',
      def: 'Vendor ID y Product ID: identificadores hexadecimales USB que identifican al fabricante y modelo del dispositivo (en el MIMIKBD IP75 G son VID 342D y PID E53C).'
    },
    {
      term: 'WebHID',
      def: 'API del navegador que permite inspeccionar y comunicarse con dispositivos de interfaz humana (HID) autorizados por el usuario, mostrando colecciones usagePage y reportes en vivo.'
    },
    {
      term: 'Chatter (doble pulsación)',
      def: 'Fallo mecánico o eléctrico de un switch desgastado o sucio que envía dos o más pulsaciones en pocos milisegundos tras presionarlo una sola vez.'
    },
    {
      term: 'N-Key Rollover (NKRO)',
      def: 'Capacidad del teclado para registrar correctamente múltiples teclas presionadas al mismo tiempo sin bloqueos ni teclas fantasma (ghosting).'
    },
    {
      term: 'Polling Rate (Frecuencia de sondeo)',
      def: 'Cantidad de veces por segundo (en Hz, por ejemplo 1000 Hz = cada 1 ms) que el teclado reporta su estado al puerto USB del PC.'
    },
    {
      term: 'Keycap (Capuchón)',
      def: 'Pieza plástica removible que cubre cada switch y muestra los caracteres impresos. En el IP75 G tienen doble impresión (inglés arriba y español abajo).'
    },
    {
      term: 'ANSI vs. ISO',
      def: 'Estándares físicos de distribución de teclas: ANSI usa Enter horizontal y Shift izquierdo largo; ISO usa Enter vertical en forma de L y una tecla extra junto a Z.'
    },
    {
      term: 'Win Lock (Fn + Win)',
      def: 'Bloqueo por firmware de la tecla Windows para evitar salidas accidentales al escritorio durante juegos; en el IP75 G se indica mediante su LED verde.'
    },
    {
      term: 'Encoder / Perilla rotativa',
      def: 'Control giratorio y pulsable que envía señales multimedia (subir/bajar volumen y silenciar) directamente desde el firmware del teclado.'
    },
    {
      term: 'Pantalla OLED',
      def: 'Mini pantalla integrada en algunos teclados custom o 75% que muestra estado de batería, modo de conexión, capa activa o animaciones.'
    }
  ];

  let terms = Lab.store.get('glossary-terms', null);
  if (!Array.isArray(terms) || !terms.length) {
    terms = baseTerms.map((t) => Object.assign({ id: newId() }, t));
    Lab.store.set('glossary-terms', terms);
  }

  function save() {
    Lab.store.set('glossary-terms', terms);
  }

  function openGoogleSearch(queryText) {
    const clean = (queryText || '').trim();
    if (!clean) {
      say('Escribe un término en el filtro para buscarlo en Google.');
      return;
    }
    const url = 'https://www.google.com/search?q=' + encodeURIComponent(clean + ' teclado mecanico');
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function render() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const filtered = q
      ? terms.filter((t) => t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q))
      : terms;

    listEl.textContent = '';
    filtered.forEach((item) => {
      const titleEl = Lab.h('h3', { text: item.term });
      const defEl = Lab.h('p', { text: item.def });

      const googleBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Buscar en Google' });
      googleBtn.addEventListener('click', () => openGoogleSearch(item.term));

      const editBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Editar' });
      editBtn.addEventListener('click', () => {
        if (editBtn.dataset.editing === '1') return;
        editBtn.dataset.editing = '1';

        const tIn = Lab.h('input', { type: 'text', value: item.term, 'aria-label': 'Editar término' });
        tIn.style.width = '100%';
        tIn.style.marginBottom = '0.5rem';

        const dIn = Lab.h('textarea', { rows: '3', class: 'typed', 'aria-label': 'Editar definición' });
        dIn.value = item.def;

        const saveBtn = Lab.h('button', { type: 'button', class: 'btn primary', text: 'Guardar' });
        const cancelBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Cancelar' });

        saveBtn.addEventListener('click', () => {
          const nt = tIn.value.trim();
          const nd = dIn.value.trim();
          if (nt && nd) {
            item.term = nt;
            item.def = nd;
            save();
            say(`Término "${nt}" actualizado.`);
          }
          render();
        });
        cancelBtn.addEventListener('click', () => render());

        card.textContent = '';
        card.appendChild(tIn);
        card.appendChild(dIn);
        card.appendChild(Lab.h('div', { style: 'display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.5rem;' }, [saveBtn, cancelBtn]));
        tIn.focus();
      });

      const delBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Eliminar' });
      delBtn.addEventListener('click', () => {
        terms = terms.filter((other) => other.id !== item.id);
        save();
        render();
        say(`Término "${item.term}" eliminado.`);
      });

      const actions = Lab.h('div', { style: 'display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.75rem;' }, [
        googleBtn,
        editBtn,
        delBtn
      ]);

      const card = Lab.h('article', { class: 'device' }, [titleEl, defEl, actions]);
      listEl.appendChild(card);
    });

    emptyEl.hidden = filtered.length > 0;
  }

  if (searchInput) {
    searchInput.addEventListener('input', render);
  }

  const googleFilterBtn = document.getElementById('glos-google-query');
  if (googleFilterBtn) {
    googleFilterBtn.addEventListener('click', () => {
      openGoogleSearch(searchInput ? searchInput.value : '');
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const term = termInput.value.trim();
    const def = defInput.value.trim();
    if (!term || !def) return;
    terms.unshift({ id: newId(), term, def });
    save();
    render();
    form.reset();
    say(`Término "${term}" agregado al glosario.`);
    termInput.focus();
  });

  document.getElementById('glos-export').addEventListener('click', () => {
    const data = JSON.stringify({ glossary: terms }, null, 2);
    const link = Lab.h('a', {
      href: URL.createObjectURL(new Blob([data], { type: 'application/json' })),
      download: 'glosario-teclado.json'
    });
    link.click();
    say('Archivo glosario-teclado.json exportado.');
  });

  document.getElementById('glos-import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : parsed.glossary;
      if (!Array.isArray(list) || !list.length) throw new Error('formato no válido');
      terms = list
        .filter((x) => x && typeof x.term === 'string' && typeof x.def === 'string')
        .map((x) => ({
          id: x.id || newId(),
          term: x.term.trim().slice(0, 80),
          def: x.def.trim().slice(0, 600)
        }));
      save();
      render();
      say(`Se importaron ${terms.length} términos.`);
    } catch (err) {
      say('No se pudo importar el glosario: ' + err.message);
    }
    e.target.value = '';
  });

  document.getElementById('glos-restore').addEventListener('click', () => {
    terms = baseTerms.map((t) => Object.assign({ id: newId() }, t));
    save();
    render();
    say('Glosario técnico base restaurado.');
  });

  render();
})();
