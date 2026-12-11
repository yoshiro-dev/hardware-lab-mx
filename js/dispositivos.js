(function () {
  const Lab = window.Lab;
  const out = document.getElementById('d-out');
  const status = document.getElementById('d-status');
  const hid = 'hid' in navigator ? navigator.hid : null;
  const usb = 'usb' in navigator ? navigator.usb : null;

  const vendors = {
    0x046d: 'Logitech', 0x0bda: 'Realtek', 0x04b8: 'Epson', 0x05e3: 'Genesys Logic (hubs)',
    0x0781: 'SanDisk', 0x0d8c: 'C-Media', 0x2109: 'VIA Labs (hubs)', 0x342d: 'Fabricante del JYK80'
  };
  const classes = {
    0x01: 'Audio', 0x02: 'Comunicaciones', 0x03: 'HID (teclado, mouse, mando)', 0x07: 'Impresora',
    0x08: 'Almacenamiento', 0x09: 'Hub USB', 0x0e: 'Video', 0xe0: 'Inalámbrico (Bluetooth)', 0xff: 'Propietaria'
  };
  const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');

  function card(source, d, extra) {
    const vendor = vendors[d.vendorId] ? ` (${vendors[d.vendorId]})` : '';
    return Lab.h('article', { class: 'device' }, [
      Lab.h('h3', { text: d.productName || 'Dispositivo sin nombre' }),
      Lab.h('p', { class: 'ids', text: `VID ${hex(d.vendorId)}, PID ${hex(d.productId)}${vendor}` }),
      Lab.h('p', { text: `Visto por ${source}. ${extra}` })
    ]);
  }

  function usbClasses(d) {
    const found = new Set();
    (d.configurations || []).forEach((c) =>
      c.interfaces.forEach((i) => i.alternates.forEach((a) => found.add(classes[a.interfaceClass] || `Clase ${a.interfaceClass}`)))
    );
    return found.size ? `Funciones: ${Array.from(found).join(', ')}.` : 'Sin información de funciones.';
  }

  async function refresh() {
    out.textContent = '';
    let count = 0;
    try {
      if (hid) {
        (await hid.getDevices()).forEach((d) => {
          count++;
          out.appendChild(card('WebHID', d, `Interfaces HID: ${d.collections.length}.`));
        });
      }
      if (usb) {
        (await usb.getDevices()).forEach((d) => {
          count++;
          out.appendChild(card('WebUSB', d, usbClasses(d)));
        });
      }
    } catch (e) {
      status.textContent = 'No se pudo leer la lista: ' + e.message;
      return;
    }
    status.textContent = hid || usb
      ? `Dispositivos autorizados: ${count}. Solo aparecen los que apruebas uno por uno.`
      : 'Este navegador no incluye WebHID ni WebUSB. Usa Chrome, Edge o Brave.';
  }

  function authorize(api) {
    return async () => {
      try {
        await api.requestDevice({ filters: [] });
      } catch (e) {}
      refresh();
    };
  }

  const hidBtn = document.getElementById('d-hid');
  const usbBtn = document.getElementById('d-usb');
  hidBtn.disabled = !hid;
  usbBtn.disabled = !usb;
  if (hid) hidBtn.addEventListener('click', authorize(hid));
  if (usb) usbBtn.addEventListener('click', authorize(usb));
  document.getElementById('d-refresh').addEventListener('click', refresh);
  [hid, usb].forEach((api) => {
    if (!api) return;
    api.addEventListener('connect', refresh);
    api.addEventListener('disconnect', refresh);
  });
  refresh();
})();
