(function () {
  const Lab = window.Lab;
  const galleryEl = document.getElementById('photo-gallery');
  const form = document.getElementById('photo-form');
  const titleInput = document.getElementById('photo-title');
  const noteInput = document.getElementById('photo-note');
  const fileInput = document.getElementById('photo-file');
  const statusEl = document.getElementById('photo-status');

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const say = (msg) => {
    if (statusEl) statusEl.textContent = msg;
  };

  function makeSampleCardSvg(title, subtitle, accent) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320" viewBox="0 0 520 320">
      <rect width="520" height="320" fill="#181d23"/>
      <rect x="34" y="34" width="452" height="252" rx="16" fill="#252c35" stroke="${accent}" stroke-width="3"/>
      <text x="260" y="135" fill="#f3f5f8" font-family="sans-serif" font-weight="bold" font-size="22" text-anchor="middle">${title}</text>
      <text x="260" y="170" fill="#a8b0ba" font-family="monospace" font-size="14" text-anchor="middle">${subtitle}</text>
      <text x="260" y="218" fill="${accent}" font-family="sans-serif" font-size="13" text-anchor="middle">Sube tu fotografía real arriba para reemplazar o ampliar</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const defaultPhotos = [
    {
      id: 'sample-1',
      title: 'MIMIKBD IP75 G — Vista superior 75%',
      note: 'Distribución ANSI de 80 teclas con keycaps de doble impresión (inglés arriba, español abajo) y perilla superior derecha.',
      src: makeSampleCardSvg('MIMIKBD IP75 G (75% ANSI)', '80 Teclas + Perilla Rotativa + RGB', '#f26b1d'),
      isSample: true
    },
    {
      id: 'sample-2',
      title: 'Switches Mecánicos Lineales Naranjas',
      note: 'Interruptores lineales naranjas intercambiables en caliente (Hot-Swappable) con montaje Gasket.',
      src: makeSampleCardSvg('Orange Linear Switches', 'Hot-Swappable + Gasket Mount', '#4cc38a'),
      isSample: true
    },
    {
      id: 'sample-3',
      title: 'Indicadores LED: Win Lock y CapsLock',
      note: 'LED verde activo al bloquear Windows (Fn + Win) y LED verde en tecla CapsLock al activar mayúsculas.',
      src: makeSampleCardSvg('LEDs de Estado (Fn + Win / Caps)', 'Indicador Verde por Firmware JYK80', '#38bdf8'),
      isSample: true
    }
  ];

  let photos = Lab.store.get('real-photos', null);
  if (!Array.isArray(photos) || !photos.length) {
    photos = defaultPhotos;
    Lab.store.set('real-photos', photos);
  }

  function resizeImage(file, maxW = 900) {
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
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('No se pudo procesar la foto.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.readAsDataURL(file);
    });
  }

  function render() {
    if (!galleryEl) return;
    galleryEl.textContent = '';
    photos.forEach((item) => {
      const img = Lab.h('img', { src: item.src, alt: item.title, style: 'cursor:zoom-in;' });
      img.addEventListener('click', () => {
        if (Lab.openImageModal) {
          Lab.openImageModal(item.src, `${item.title}${item.note ? ' — ' + item.note : ''}`);
        }
      });

      const delBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Eliminar foto' });
      delBtn.addEventListener('click', () => {
        photos = photos.filter((p) => p.id !== item.id);
        Lab.store.set('real-photos', photos);
        render();
        say(`Foto "${item.title}" eliminada.`);
      });

      const body = Lab.h('div', { class: 'photo-body' }, [
        Lab.h('h3', { text: item.title }),
        Lab.h('p', { text: item.note || 'Fotografía real del teclado.', style: 'margin:0; font-size:0.9rem; color:var(--muted);' }),
        Lab.h('div', { style: 'margin-top:0.4rem;' }, [delBtn])
      ]);

      galleryEl.appendChild(Lab.h('article', { class: 'photo-card' }, [img, body]));
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      const note = noteInput.value.trim();
      const file = fileInput.files && fileInput.files[0];
      if (!title || !file) return;
      try {
        const src = await resizeImage(file);
        photos.unshift({ id: newId(), title, note, src, isSample: false });
        Lab.store.set('real-photos', photos);
        render();
        form.reset();
        say(`Foto "${title}" agregada a la galería real.`);
      } catch (err) {
        say(err.message);
      }
    });
  }

  render();
})();
