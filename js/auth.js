(function () {
  const Lab = window.Lab;
  const openBtn = document.getElementById('auth-open-btn');
  const modal = document.getElementById('auth-modal');
  const form = document.getElementById('auth-form');
  const cancelBtn = document.getElementById('auth-cancel-btn');
  const emailInput = document.getElementById('auth-email');
  const statusNote = document.createElement('p');
  statusNote.style.cssText = 'margin:0.5rem 0 0; font-size:0.85rem; color:var(--accent); font-weight:600;';
  statusNote.hidden = true;

  if (form) {
    form.appendChild(statusNote);
  }

  // Asegurar que no quede sesión guardada de versiones anteriores
  try { localStorage.removeItem('lab:demo-user'); } catch (e) {}

  if (openBtn) {
    openBtn.textContent = 'Iniciar sesión';
    openBtn.addEventListener('click', () => {
      if (!modal) return;
      statusNote.hidden = true;
      modal.hidden = false;
      if (emailInput) emailInput.focus();
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      if (modal) modal.hidden = true;
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  }

  // Totalmente NO FUNCIONAL: no inicia sesión ni cambia el estado de usuario
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      statusNote.textContent = 'Inicio de sesión deshabilitado / no funcional en esta versión.';
      statusNote.hidden = false;
    });
  }

  // Modo Developer activable con tecla F9 (o Ctrl + Shift + D)
  let devMode = false;
  const devBanner = document.createElement('div');
  devBanner.id = 'dev-mode-banner';
  devBanner.hidden = true;
  devBanner.style.cssText =
    'position:fixed; bottom:0.75rem; right:0.75rem; z-index:30; padding:0.65rem 0.9rem; ' +
    'background:var(--surface); color:var(--text); border:2px solid var(--accent); ' +
    'border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,0.35); max-width:24rem; font-size:0.85rem;';

  function renderDevBanner() {
    devBanner.textContent = '';
    const title = Lab.h('strong', { text: 'DEV MODE ACTIVO (F9)', style: 'display:block; color:var(--accent); margin-bottom:0.25rem;' });
    const info = Lab.h('div', {
      id: 'dev-live-info',
      text: 'Escuchando teclas... (F9 para salir)',
      style: 'font-family:"Cascadia Mono",Consolas,monospace; margin-bottom:0.4rem;'
    });
    const dumpBtn = Lab.h('button', { type: 'button', class: 'btn', text: 'Ver lab:* en consola', style: 'min-height:1.9rem; padding:0.2rem 0.55rem; font-size:0.78rem;' });
    dumpBtn.addEventListener('click', () => {
      const dump = {};
      Object.keys(localStorage).filter((k) => k.startsWith('lab:')).forEach((k) => {
        dump[k] = localStorage.getItem(k);
      });
      console.log('[Hardware Lab MX Dev Dump]', dump);
      info.textContent = `Volcadas ${Object.keys(dump).length} claves lab:* a consola (F12).`;
    });
    devBanner.append(title, info, dumpBtn);
  }
  renderDevBanner();
  document.body.appendChild(devBanner);

  function toggleDevMode() {
    devMode = !devMode;
    devBanner.hidden = !devMode;
    if (devMode) {
      renderDevBanner();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F9' || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd')) {
      e.preventDefault();
      toggleDevMode();
      return;
    }
    if (devMode) {
      const liveEl = document.getElementById('dev-live-info');
      if (liveEl) {
        liveEl.textContent = `code=${e.code} | key="${e.key}" | which=${e.which} | ctrl=${e.ctrlKey} alt=${e.altKey} shift=${e.shiftKey}`;
      }
    }
  });

  // Visor modal de imágenes ampliadas (usado por Atajos y Fotos Reales)
  const imgModal = document.getElementById('img-modal');
  const imgPic = document.getElementById('img-modal-pic');
  const imgCaption = document.getElementById('img-modal-caption');
  const imgClose = document.getElementById('img-modal-close');

  Lab.openImageModal = function (src, caption) {
    if (!imgModal || !imgPic) return;
    imgPic.src = src;
    if (imgCaption) imgCaption.textContent = caption || '';
    imgModal.hidden = false;
    if (imgClose) imgClose.focus();
  };

  if (imgClose) {
    imgClose.addEventListener('click', () => {
      imgModal.hidden = true;
    });
  }
  if (imgModal) {
    imgModal.addEventListener('click', (e) => {
      if (e.target === imgModal) imgModal.hidden = true;
    });
  }
})();
