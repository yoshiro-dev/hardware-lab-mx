(function () {
  const Lab = window.Lab;
  const fallbackIds = { vendorId: 0x342d, productId: 0xe53c, name: 'JYK80' };
  const currentIds = () => {
    const model = Lab.activeModel ? Lab.activeModel() : null;
    return model && model.vendorId && model.productId ? model : fallbackIds;
  };
  const filterLabel = document.getElementById('hid-filter-label');
  function syncFilterLabel() {
    const ids = currentIds();
    if (filterLabel) filterLabel.textContent = `Mostrar solo ${ids.name} (${Lab.models.hex(ids.vendorId)}:${Lab.models.hex(ids.productId)})`;
  }
  document.addEventListener('lab:model', syncFilterLabel);
  document.addEventListener('lab:models', syncFilterLabel);
  syncFilterLabel();

  const connectButton = document.getElementById('hid-connect');
  const knownButton = document.getElementById('hid-known');
  const filterBox = document.getElementById('hid-filter');
  const statusEl = document.getElementById('hid-status');
  const out = document.getElementById('hid-out');
  const listenBtn = document.getElementById('hid-listen');
  const clearLogBtn = document.getElementById('hid-clear-log');
  const liveStatus = document.getElementById('hid-live-status');
  const logBox = document.getElementById('hid-log');

  let activeDevice = null;
  let reportHandler = null;
  let packetCount = 0;

  const pageNames = {
    0x1: 'Escritorio genérico (teclado, mouse)',
    0xc: 'Control de consumidor (multimedia)',
    0xff60: 'Raw HID de QMK/VIA'
  };

  const hex = (n) => '0x' + n.toString(16).toUpperCase().padStart(4, '0');
  const byteHex = (n) => n.toString(16).toUpperCase().padStart(2, '0');

  function pageName(page) {
    if (pageNames[page]) return pageNames[page];
    return page >= 0xff00 ? 'Propietaria del fabricante' : 'Estándar';
  }

  function card(device) {
    const rows = device.collections.map((c) =>
      Lab.h('tr', {}, [
        Lab.h('td', { text: hex(c.usagePage) }),
        Lab.h('td', { text: hex(c.usage) }),
        Lab.h('td', { text: pageName(c.usagePage) })
      ])
    );

    const vendor = device.collections.some((c) => c.usagePage >= 0xff00);
    const verdict = vendor
      ? 'Tiene una colección propietaria. Ahí podrían vivir los comandos de configuración, pero aún no conocemos su protocolo.'
      : 'Solo expone colecciones estándar. Desde el navegador no se ve nada configurable en esta interfaz.';

    return Lab.h('article', { class: 'device' }, [
      Lab.h('h3', { text: device.productName || 'Dispositivo sin nombre' }),
      Lab.h('p', { class: 'ids', text: `VID ${hex(device.vendorId)}, PID ${hex(device.productId)}` }),
      Lab.h('table', { class: 'table' }, [
        Lab.h('caption', { class: 'sr-only', text: `Colecciones de ${device.productName || 'dispositivo'}` }),
        Lab.h('thead', {}, [
          Lab.h('tr', {}, [
            Lab.h('th', { scope: 'col', text: 'usagePage' }),
            Lab.h('th', { scope: 'col', text: 'usage' }),
            Lab.h('th', { scope: 'col', text: 'Tipo' })
          ])
        ]),
        Lab.h('tbody', {}, rows)
      ]),
      Lab.h('p', { class: 'verdict', text: verdict })
    ]);
  }

  function show(devices) {
    out.textContent = '';
    if (!devices.length) {
      statusEl.textContent = 'No hay dispositivos para mostrar. Usa Elegir dispositivos y selecciona el teclado.';
      return;
    }
    statusEl.textContent = `Dispositivos mostrados: ${devices.length}`;
    devices.forEach((device) => out.appendChild(card(device)));
  }

  function fail(message) {
    out.textContent = '';
    statusEl.textContent = message;
  }

  async function stopListening() {
    if (activeDevice && reportHandler) {
      activeDevice.removeEventListener('inputreport', reportHandler);
    }
    if (activeDevice && activeDevice.opened) {
      try {
        await activeDevice.close();
      } catch (e) {}
    }
    activeDevice = null;
    reportHandler = null;
    if (listenBtn) listenBtn.textContent = 'Escuchar reportes del dispositivo';
    if (liveStatus) liveStatus.textContent = `Monitor detenido (${packetCount} paquetes recibidos).`;
  }

  async function toggleListening() {
    if (activeDevice) {
      await stopListening();
      return;
    }
    try {
      const ids = currentIds();
      const filters = filterBox && filterBox.checked ? [{ vendorId: ids.vendorId, productId: ids.productId }] : [];
      const known = await navigator.hid.getDevices();
      const candidate = known.find((d) =>
        !filterBox || !filterBox.checked || (d.vendorId === ids.vendorId && d.productId === ids.productId)
      );
      const target = candidate || (await navigator.hid.requestDevice({ filters }))[0];
      if (!target) {
        if (liveStatus) liveStatus.textContent = 'No se seleccionó ningún dispositivo HID.';
        return;
      }
      if (!target.opened) await target.open();
      activeDevice = target;
      packetCount = 0;
      reportHandler = (ev) => {
        packetCount++;
        const bytes = [];
        for (let i = 0; i < ev.data.byteLength; i++) {
          bytes.push(byteHex(ev.data.getUint8(i)));
        }
        const line = `[#${packetCount}] id=0x${ev.reportId.toString(16).toUpperCase()} (${ev.data.byteLength}B): ${bytes.join(' ')}`;
        if (logBox) {
          logBox.value += (logBox.value ? '\n' : '') + line;
          logBox.scrollTop = logBox.scrollHeight;
        }
        if (liveStatus) liveStatus.textContent = `Escuchando ${target.productName || 'HID'} — paquetes recibidos: ${packetCount}`;
      };
      target.addEventListener('inputreport', reportHandler);
      if (listenBtn) listenBtn.textContent = 'Detener monitor';
      if (liveStatus) liveStatus.textContent = `Escuchando ${target.productName || 'HID'}... presiona teclas o controles.`;
    } catch (e) {
      if (liveStatus) liveStatus.textContent = 'No se pudo abrir el dispositivo HID: ' + e.message;
      await stopListening();
    }
  }

  if (!('hid' in navigator)) {
    connectButton.disabled = true;
    knownButton.disabled = true;
    if (listenBtn) listenBtn.disabled = true;
    fail('Este navegador no incluye WebHID. Abre esta página en Chrome, Edge o Brave.');
    return;
  }

  connectButton.addEventListener('click', async () => {
    const ids = currentIds();
    const filters = filterBox.checked ? [{ vendorId: ids.vendorId, productId: ids.productId }] : [];
    try {
      show(await navigator.hid.requestDevice({ filters }));
      if (Lab.scanDevices) Lab.scanDevices();
    } catch (e) {
      fail(`No se pudo abrir el selector: ${e.message}`);
    }
  });

  knownButton.addEventListener('click', async () => {
    try {
      show(await navigator.hid.getDevices());
    } catch (e) {
      fail(`No se pudo leer la lista: ${e.message}`);
    }
  });

  if (listenBtn) listenBtn.addEventListener('click', toggleListening);
  if (clearLogBtn) {
    clearLogBtn.addEventListener('click', () => {
      if (logBox) logBox.value = '';
      packetCount = 0;
      if (liveStatus && !activeDevice) liveStatus.textContent = 'Monitor limpio.';
    });
  }
})();
