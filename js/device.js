(function () {
  const Lab = window.Lab;
  const chip = document.getElementById('device-chip');
  const text = document.getElementById('device-text');
  const authorize = document.getElementById('device-authorize');
  const authorizeAny = document.getElementById('device-authorize-any');
  const linkBox = document.getElementById('device-link');
  const linkSelect = document.getElementById('device-link-select');
  const linkCurrent = document.getElementById('device-link-current');
  const linkNew = document.getElementById('device-link-new');
  const linkSkip = document.getElementById('device-link-skip');

  const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');
  const idKey = (d) => `${hex(d.vendorId)}:${hex(d.productId)}`;
  const likelyKeyboard = (d) =>
    (d.collections || []).some((c) => (c.usagePage === 0x01 && c.usage === 0x06) || c.usagePage === 0x0c || c.usagePage >= 0xff00);

  let wasFound = false;
  let autoKey = null;
  let candidates = new Map();
  const skipped = new Set();

  function setState(state, message, canAuthorize) {
    chip.dataset.state = state;
    text.textContent = message;
    authorize.hidden = !canAuthorize;
    authorizeAny.hidden = !canAuthorize;
  }

  const selected = () => candidates.get(linkSelect.value) || null;

  function describeCandidate() {
    const d = selected();
    if (!d) return;
    const name = d.productName || 'Dispositivo sin nombre';
    setState(
      'unknown',
      `Hardware USB sin perfil: ${name} (${idKey(d)}). Vincúlalo para que se detecte solo la próxima vez.`,
      false
    );
  }

  function updateLinkButtons() {
    const profile = Lab.activeProfile ? Lab.activeProfile() : null;
    const canLink = Boolean(profile) && !(profile.vendorId && profile.productId);
    linkCurrent.hidden = !canLink;
    if (canLink) linkCurrent.textContent = `Vincular a "${profile.name}"`;
    linkNew.textContent = 'Guardar como modelo nuevo';
    linkNew.title = 'Crea un modelo con el formato, la distribución y los extras que tienes activos ahora';
  }

  function hideLink() {
    linkBox.hidden = true;
    candidates = new Map();
  }

  function showLink(devices, preferred) {
    const previous = linkSelect.value;
    candidates = new Map(devices.map((d) => [idKey(d), d]));
    linkSelect.textContent = '';
    devices.forEach((d) => {
      linkSelect.appendChild(Lab.h('option', { value: idKey(d), text: `${d.productName || 'Dispositivo sin nombre'} (${idKey(d)})` }));
    });
    const preferredKey = (preferred || []).map(idKey).find((key) => candidates.has(key));
    linkSelect.value = preferredKey || (candidates.has(previous) ? previous : idKey(devices[0]));
    linkBox.hidden = false;
    updateLinkButtons();
    describeCandidate();
  }

  async function scan(preferred) {
    if (!('hid' in navigator)) {
      hideLink();
      setState('unsupported', 'Este navegador no puede identificar el teclado por USB. El probador de teclas sí funciona.', false);
      return;
    }
    try {
      const unique = new Map();
      (await navigator.hid.getDevices()).forEach((d) => {
        if (!unique.has(idKey(d))) unique.set(idKey(d), d);
      });
      const devices = Array.from(unique.values());
      const hit = devices
        .map((device) => ({ device, match: Lab.findByIds(device.vendorId, device.productId) }))
        .find((item) => item.match);
      if (hit) {
        wasFound = true;
        hideLink();
        setState('found', `Teclado detectado: ${hit.match.name} (${idKey(hit.device)})`, false);
        const key = `${idKey(hit.device)}|${hit.match.kind}|${hit.match.id}`;
        if (autoKey !== key) {
          autoKey = key;
          document.dispatchEvent(new CustomEvent('lab:profile', { detail: hit.match }));
        }
        return;
      }
      autoKey = null;
      const unknown = devices
        .filter((d) => !skipped.has(idKey(d)))
        .sort((a, b) => Number(!likelyKeyboard(a)) - Number(!likelyKeyboard(b)));
      if (unknown.length) {
        showLink(unknown, preferred);
        return;
      }
      hideLink();
      if (wasFound) {
        setState('missing', 'Teclado desconectado. Conéctalo por USB para detectarlo de nuevo.', false);
      } else {
        setState('unknown', 'Teclado sin reconocer. Autorízalo una vez y la próxima vez se detecta solo al abrir la página.', true);
      }
    } catch (e) {
      hideLink();
      setState('unknown', 'No se pudo consultar los dispositivos USB.', true);
    }
  }

  Lab.scanDevices = scan;

  function knownFilters() {
    const filters = Lab.models.all()
      .filter((m) => m.vendorId && m.productId)
      .map((m) => ({ vendorId: m.vendorId, productId: m.productId }));
    (Lab.profiles || []).forEach((p) => {
      if (p.vendorId && p.productId) filters.push({ vendorId: p.vendorId, productId: p.productId });
    });
    return filters;
  }

  function requestWith(button, getFilters) {
    button.addEventListener('click', async (e) => {
      let granted = [];
      try {
        granted = await navigator.hid.requestDevice({ filters: getFilters() });
      } catch (err) {}
      if (e.detail > 0) button.blur();
      scan(granted);
    });
  }

  requestWith(authorize, knownFilters);
  requestWith(authorizeAny, () => []);

  linkSelect.addEventListener('change', describeCandidate);

  linkCurrent.addEventListener('click', () => {
    const device = selected();
    const profile = Lab.activeProfile ? Lab.activeProfile() : null;
    if (!device || !profile) return;
    if (profile.kind === 'model') {
      Lab.models.link(profile.id, device.vendorId, device.productId);
    } else if (Lab.linkEditorProfile && Lab.linkEditorProfile(profile.id, device.vendorId, device.productId)) {
      scan();
    }
  });

  linkNew.addEventListener('click', () => {
    const device = selected();
    if (device) Lab.models.createFrom(device, Lab.currentSetup());
  });

  linkSkip.addEventListener('click', () => {
    const device = selected();
    if (device) skipped.add(idKey(device));
    scan();
  });

  if ('hid' in navigator) {
    navigator.hid.addEventListener('connect', (e) => scan([e.device]));
    navigator.hid.addEventListener('disconnect', () => scan());
  }

  document.addEventListener('lab:models', () => scan());
  document.addEventListener('lab:model', () => {
    if (!linkBox.hidden) updateLinkButtons();
  });

  scan();
})();
