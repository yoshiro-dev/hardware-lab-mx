(function () {
  const Lab = window.Lab;
  const chip = document.getElementById('device-chip');
  const text = document.getElementById('device-text');
  const authorize = document.getElementById('device-authorize');

  Lab.profiles = (Lab.profiles || []).concat([
    { id: 'jyk80', name: 'JYK80 (MIMIKBD IP75 G)', vendorId: 0x342d, productId: 0xe53c, layout: 'jyk80' }
  ]);

  let wasFound = false;

  const findProfile = (device) =>
    Lab.profiles.find((p) => p.vendorId === device.vendorId && p.productId === device.productId);

  function setState(state, message, canAuthorize) {
    chip.dataset.state = state;
    text.textContent = message;
    authorize.hidden = !canAuthorize;
  }

  async function scan() {
    if (!('hid' in navigator)) {
      setState('unsupported', 'Este navegador no puede identificar el teclado por USB. El probador de teclas sí funciona.', false);
      return;
    }
    try {
      const devices = await navigator.hid.getDevices();
      const profile = devices.map(findProfile).find(Boolean);
      if (profile) {
        wasFound = true;
        setState('found', `Teclado detectado: ${profile.name}`, false);
        document.dispatchEvent(new CustomEvent('lab:profile', { detail: profile }));
      } else if (wasFound) {
        setState('missing', 'Teclado desconectado. Conéctalo por USB para detectarlo de nuevo.', false);
      } else {
        setState('unknown', 'Teclado sin reconocer. Autorízalo una vez y la próxima vez se detecta solo al abrir la página.', true);
      }
    } catch (e) {
      setState('unknown', 'No se pudo consultar los dispositivos USB.', true);
    }
  }

  Lab.scanDevices = scan;

  authorize.addEventListener('click', async (e) => {
    try {
      await navigator.hid.requestDevice({
        filters: Lab.profiles.map((p) => ({ vendorId: p.vendorId, productId: p.productId }))
      });
    } catch (err) {}
    if (e.detail > 0) authorize.blur();
    scan();
  });

  if ('hid' in navigator) {
    navigator.hid.addEventListener('connect', scan);
    navigator.hid.addEventListener('disconnect', scan);
  }

  scan();
})();
