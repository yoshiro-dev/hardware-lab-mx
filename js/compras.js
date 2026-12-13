(function () {
  const Lab = window.Lab;
  const listEl = document.getElementById('compras-list');
  const totalEl = document.getElementById('compras-total');
  const form = document.getElementById('compras-form');
  const statusEl = document.getElementById('compras-status');

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const say = (msg) => {
    if (statusEl) statusEl.textContent = msg;
  };

  function makeProductSvg(title, subtitle, badge, accent) {
    const safeTitle = String(title || '').replace(/[<>&"']/g, '').slice(0, 26);
    const safeSub = String(subtitle || '').replace(/[<>&"']/g, '').slice(0, 34);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
      <rect width="480" height="270" fill="#181d23"/>
      <rect x="24" y="24" width="432" height="222" rx="14" fill="#232a33" stroke="${accent}" stroke-width="2.5"/>
      <rect x="42" y="42" width="128" height="26" rx="13" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="1.2"/>
      <text x="106" y="59" fill="${accent}" font-family="sans-serif" font-weight="bold" font-size="11" text-anchor="middle">${badge}</text>
      <text x="240" y="132" fill="#f3f5f8" font-family="sans-serif" font-weight="bold" font-size="20" text-anchor="middle">${safeTitle}</text>
      <text x="240" y="164" fill="#a8b0ba" font-family="monospace" font-size="13" text-anchor="middle">${safeSub}</text>
      <text x="240" y="214" fill="#9ca3af" font-family="sans-serif" font-size="11" text-anchor="middle">Clic en "Subir foto" para adjuntar foto real del producto</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function resizeImageFile(file, maxW = 640) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Error leyendo el archivo.'));
      reader.readAsDataURL(file);
    });
  }

  function formatMXN(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return 'Por registrar (MXN)';
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2
    }).format(num) + ' MXN';
  }

  const defaultProducts = [
    {
      id: 'prod-mimikbd-ip75g',
      name: 'Teclado Mecánico MIMIKBD IP75 G (Chip JYK80)',
      category: 'Teclado 75% ANSI • Switches Lineales Naranjas • RGB',
      storePurchased: 'Mercado Libre / AliExpress',
      pricePaidMxn: 0,
      purchaseDate: '',
      image: makeProductSvg('MIMIKBD IP75 G', '75% • 80 Teclas + Perilla • Hot-Swap', 'TECLADO PRINCIPAL', '#f26b1d'),
      links: {
        amazon: 'https://www.amazon.com.mx/s?k=MIMIKBD+IP75+G+teclado+mecanico+75',
        mercadolibre: 'https://listado.mercadolibre.com.mx/mimikbd-ip75-g',
        aliexpress: 'https://es.aliexpress.com/w/wholesale-MIMIKBD-IP75-G-keyboard.html',
        temu: 'https://www.temu.com/mx/search_result.html?search_key=MIMIKBD%20IP75%20G%20teclado%20mecanico'
      },
      notes: 'VID 342D / PID E53C. Keycaps doble impresión EN/ES y firmware fijo en modo Windows.'
    },
    {
      id: 'prod-logitech-g203',
      name: 'Mouse Logitech G203 LIGHTSYNC (Negro/Blanco)',
      category: 'Mouse Gaming USB • Sensor 8,000 DPI • 1000 Hz',
      storePurchased: 'Amazon México',
      pricePaidMxn: 0,
      purchaseDate: '',
      image: makeProductSvg('Logitech G203 LIGHTSYNC', 'Sensor 8,000 DPI • 6 Botones • RGB', 'MOUSE PRINCIPAL', '#38bdf8'),
      links: {
        amazon: 'https://www.amazon.com.mx/s?k=Logitech+G203+LIGHTSYNC',
        mercadolibre: 'https://listado.mercadolibre.com.mx/logitech-g203-lightsync',
        aliexpress: 'https://es.aliexpress.com/w/wholesale-Logitech-G203-LIGHTSYNC.html',
        temu: 'https://www.temu.com/mx/search_result.html?search_key=Logitech%20G203%20Lightsync'
      },
      notes: '6 botones programables, 85 g sin cable, RGB de 3 zonas.'
    },
    {
      id: 'prod-xbox-nano',
      name: 'Control PowerA Nano Enhanced Wired (Xbox / PC)',
      category: 'Mando Compacto USB • Botones Traseros Mapeables',
      storePurchased: 'Amazon México',
      pricePaidMxn: 0,
      purchaseDate: '',
      image: makeProductSvg('Xbox Nano Controller', 'Control Compacto USB para PC / Xbox', 'MANDO / GAMEPAD', '#4cc38a'),
      links: {
        amazon: 'https://www.amazon.com.mx/s?k=PowerA+Nano+Enhanced+Xbox+Controller',
        mercadolibre: 'https://listado.mercadolibre.com.mx/control-xbox-nano-powera',
        aliexpress: 'https://es.aliexpress.com/w/wholesale-PowerA-Nano-Xbox-Controller.html',
        temu: 'https://www.temu.com/mx/search_result.html?search_key=control%20xbox%20compacto%20pc'
      },
      notes: 'Diseño compacto ergonómico con cable USB-C desmontable y doble vibración.'
    },
    {
      id: 'prod-keycaps-kit',
      name: 'Kit Keycaps PBT Español / Extractor y Lubricante',
      category: 'Accesorios Teclado Mecánico • Mantenimiento Hot-Swap',
      storePurchased: 'AliExpress / Temu',
      pricePaidMxn: 0,
      purchaseDate: '',
      image: makeProductSvg('Kit Keycaps y Switches', 'Extractor Keycaps / Switches + Estación', 'ACCESORIOS', '#c084fc'),
      links: {
        amazon: 'https://www.amazon.com.mx/s?k=keycaps+pbt+espa%C3%B1ol+extractor+teclado+mecanico',
        mercadolibre: 'https://listado.mercadolibre.com.mx/keycaps-pbt-espanol-teclado-mecanico',
        aliexpress: 'https://es.aliexpress.com/w/wholesale-spanish-PBT-keycaps-switch-puller.html',
        temu: 'https://www.temu.com/mx/search_result.html?search_key=keycaps%20pbt%20extractor%20teclado%20mecanico'
      },
      notes: 'Repuestos compatibles con vástago tipo Cherry MX (+) del MIMIKBD IP75 G.'
    }
  ];

  let products = Lab.store.get('hardware-purchases-mx', null);
  if (!Array.isArray(products) || !products.length) {
    products = defaultProducts;
    Lab.store.set('hardware-purchases-mx', products);
  }

  function save() {
    Lab.store.set('hardware-purchases-mx', products);
  }

  function updateTotal() {
    if (!totalEl) return;
    const sum = products.reduce((acc, p) => acc + (Number(p.pricePaidMxn) || 0), 0);
    const registered = products.filter((p) => Number(p.pricePaidMxn) > 0).length;
    totalEl.textContent = `Total invertido registrado: ${formatMXN(sum)} (${registered} de ${products.length} productos con precio capturado).`;
  }

  function render() {
    if (!listEl) return;
    listEl.textContent = '';

    products.forEach((prod) => {
      const img = Lab.h('img', {
        src: prod.image,
        alt: `Foto de ${prod.name}`,
        class: 'purchase-photo'
      });
      img.addEventListener('click', () => {
        if (Lab.openImageModal) {
          Lab.openImageModal(prod.image, `${prod.name} — ${formatMXN(prod.pricePaidMxn)}`);
        }
      });

      const photoInput = Lab.h('input', {
        type: 'file',
        accept: 'image/*',
        class: 'sr-only',
        'aria-label': `Subir foto real de ${prod.name}`
      });
      photoInput.addEventListener('change', async (ev) => {
        const file = ev.target.files[0];
        if (!file) return;
        try {
          prod.image = await resizeImageFile(file);
          save();
          render();
          say(`Foto actualizada para "${prod.name}".`);
        } catch (err) {
          say(err.message);
        }
      });

      const storeInput = Lab.h('input', {
        type: 'text',
        value: prod.storePurchased || '',
        placeholder: 'Ej. Amazon MX, Mercado Libre, AliExpress, Temu'
      });
      const priceInput = Lab.h('input', {
        type: 'number',
        step: '0.01',
        min: '0',
        value: prod.pricePaidMxn ? String(prod.pricePaidMxn) : '',
        placeholder: '0.00'
      });
      const dateInput = Lab.h('input', {
        type: 'date',
        value: prod.purchaseDate || ''
      });

      const linkAmazon = Lab.h('input', { type: 'url', value: (prod.links && prod.links.amazon) || '', placeholder: 'https://www.amazon.com.mx/...' });
      const linkMl = Lab.h('input', { type: 'url', value: (prod.links && prod.links.mercadolibre) || '', placeholder: 'https://www.mercadolibre.com.mx/...' });
      const linkAli = Lab.h('input', { type: 'url', value: (prod.links && prod.links.aliexpress) || '', placeholder: 'https://es.aliexpress.com/...' });
      const linkTemu = Lab.h('input', { type: 'url', value: (prod.links && prod.links.temu) || '', placeholder: 'https://www.temu.com/mx/...' });

      const saveBtn = Lab.h('button', { type: 'button', class: 'btn primary', text: 'Guardar datos MXN' });
      saveBtn.addEventListener('click', () => {
        prod.storePurchased = storeInput.value.trim();
        prod.pricePaidMxn = parseFloat(priceInput.value) || 0;
        prod.purchaseDate = dateInput.value;
        prod.links = {
          amazon: linkAmazon.value.trim(),
          mercadolibre: linkMl.value.trim(),
          aliexpress: linkAli.value.trim(),
          temu: linkTemu.value.trim()
        };
        save();
        render();
        say(`Datos actualizados para "${prod.name}" (${formatMXN(prod.pricePaidMxn)}).`);
      });

      const delBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Eliminar' });
      delBtn.addEventListener('click', () => {
        products = products.filter((x) => x.id !== prod.id);
        save();
        render();
        say(`Producto "${prod.name}" eliminado.`);
      });

      const storeBadges = [
        { key: 'amazon', label: 'Amazon MX', cls: 'store-amazon' },
        { key: 'mercadolibre', label: 'Mercado Libre', cls: 'store-ml' },
        { key: 'aliexpress', label: 'AliExpress', cls: 'store-ali' },
        { key: 'temu', label: 'Temu MX', cls: 'store-temu' }
      ].map((st) => {
        const href = (prod.links && prod.links[st.key]) || '#';
        return Lab.h('a', {
          href,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: `store-link ${st.cls}`,
          text: `Ver en ${st.label} ↗`
        });
      });

      const card = Lab.h('article', { class: 'purchase-card' }, [
        Lab.h('div', { class: 'purchase-media' }, [
          img,
          Lab.h('div', { class: 'purchase-media-bar' }, [
            Lab.h('label', { class: 'btn filebtn', style: 'min-height:2rem; padding:0.25rem 0.65rem; font-size:0.82rem;' }, [
              document.createTextNode('Subir foto real'),
              photoInput
            ]),
            Lab.h('span', { class: 'price-badge', text: formatMXN(prod.pricePaidMxn) })
          ])
        ]),
        Lab.h('div', { class: 'purchase-body' }, [
          Lab.h('h3', { text: prod.name }),
          Lab.h('p', { class: 'purchase-cat', text: prod.category }),
          Lab.h('div', { class: 'purchase-meta-pills' }, [
            Lab.h('span', { class: 'meta-pill', text: `Tienda compra: ${prod.storePurchased || 'Sin especificar'}` }),
            Lab.h('span', { class: 'meta-pill', text: `Precio pagado: ${formatMXN(prod.pricePaidMxn)}` }),
            Lab.h('span', { class: 'meta-pill', text: `Fecha: ${prod.purchaseDate || 'Sin fecha'}` })
          ]),
          prod.notes ? Lab.h('p', { style: 'font-size:0.88rem; color:var(--muted); margin:0.4rem 0;', text: prod.notes }) : document.createTextNode(''),
          Lab.h('div', { class: 'store-links-row' }, storeBadges),
          Lab.h('details', { class: 'purchase-edit-box' }, [
            Lab.h('summary', { text: 'Editar precio (MXN), fecha, tienda y enlaces exactos' }),
            Lab.h('div', { class: 'purchase-edit-grid' }, [
              Lab.h('label', {}, [document.createTextNode('Tienda donde se compró'), storeInput]),
              Lab.h('label', {}, [document.createTextNode('Precio pagado (MXN)'), priceInput]),
              Lab.h('label', {}, [document.createTextNode('Fecha de compra'), dateInput]),
              Lab.h('label', {}, [document.createTextNode('Enlace Amazon MX'), linkAmazon]),
              Lab.h('label', {}, [document.createTextNode('Enlace Mercado Libre MX'), linkMl]),
              Lab.h('label', {}, [document.createTextNode('Enlace AliExpress'), linkAli]),
              Lab.h('label', {}, [document.createTextNode('Enlace Temu MX'), linkTemu])
            ]),
            Lab.h('div', { style: 'display:flex; gap:0.5rem; margin-top:0.65rem; flex-wrap:wrap;' }, [saveBtn, delBtn])
          ])
        ])
      ]);

      listEl.appendChild(card);
    });

    updateTotal();
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('comp-name').value.trim();
      const category = document.getElementById('comp-cat').value.trim() || 'Periférico / Accesorio PC';
      const storePurchased = document.getElementById('comp-store').value.trim();
      const pricePaidMxn = parseFloat(document.getElementById('comp-price').value) || 0;
      const purchaseDate = document.getElementById('comp-date').value;
      const q = encodeURIComponent(name);

      const links = {
        amazon: document.getElementById('comp-amazon').value.trim() || `https://www.amazon.com.mx/s?k=${q}`,
        mercadolibre: document.getElementById('comp-ml').value.trim() || `https://listado.mercadolibre.com.mx/${name.toLowerCase().replace(/\s+/g, '-')}`,
        aliexpress: document.getElementById('comp-ali').value.trim() || `https://es.aliexpress.com/w/wholesale-${name.replace(/\s+/g, '-')}.html`,
        temu: document.getElementById('comp-temu').value.trim() || `https://www.temu.com/mx/search_result.html?search_key=${q}`
      };

      let image = makeProductSvg(name, category, 'NUEVO PRODUCTO', '#f26b1d');
      const fileInput = document.getElementById('comp-photo');
      if (fileInput && fileInput.files && fileInput.files[0]) {
        try {
          image = await resizeImageFile(fileInput.files[0]);
        } catch (err) {}
      }

      products.push({
        id: newId(),
        name,
        category,
        storePurchased,
        pricePaidMxn,
        purchaseDate,
        image,
        links,
        notes: ''
      });
      save();
      render();
      form.reset();
      say(`Producto "${name}" agregado al inventario (${formatMXN(pricePaidMxn)}).`);
    });
  }

  const exportBtn = document.getElementById('compras-export');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const data = JSON.stringify({ currency: 'MXN', products }, null, 2);
      const link = Lab.h('a', {
        href: URL.createObjectURL(new Blob([data], { type: 'application/json' })),
        download: 'compras-hardware-mxn.json'
      });
      link.click();
      say('Archivo compras-hardware-mxn.json descargado.');
    });
  }

  const importInput = document.getElementById('compras-import');
  if (importInput) {
    importInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const list = Array.isArray(parsed) ? parsed : parsed.products;
        if (!Array.isArray(list) || !list.length) throw new Error('JSON sin lista válida de productos');
        products = list;
        save();
        render();
        say(`Se importaron ${products.length} productos en MXN desde "${file.name}".`);
      } catch (err) {
        say('Error al importar JSON: ' + err.message);
      }
      e.target.value = '';
    });
  }

  const restoreBtn = document.getElementById('compras-restore');
  if (restoreBtn) {
    restoreBtn.addEventListener('click', () => {
      products = defaultProducts;
      save();
      render();
      say('Catálogo base de compras restaurado.');
    });
  }

  render();
})();
