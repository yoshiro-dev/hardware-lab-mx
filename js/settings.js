(function () {
  const Lab = window.Lab;
  const themeRadios = document.querySelectorAll('input[name="theme"]');
  const langRadios = document.querySelectorAll('input[name="lang"]');
  const statusEl = document.getElementById('config-status');

  const dict = {
    en: {
      title: 'Hardware Lab MX',
      lede: 'Test every key on the MIMIKBD IP75 G, log your shortcuts, and inspect the USB interfaces it exposes.',
      nav: {
        teclado: 'Keyboard',
        mouse: 'Mouse',
        mando: 'Gamepad',
        audio: 'Audio & Video',
        pantalla: 'Display',
        usb: 'USB',
        general: 'General'
      },
      tabs: {
        probador: 'Tester',
        pruebas: 'Advanced Tests',
        escritura: 'Typing',
        compat: 'Spanish Compat',
        editor: 'Editor',
        atajos: 'Shortcuts & Real Keys',
        fotos: 'Real Photos',
        hid: 'HID Explorer',
        mouse: 'Mouse',
        mando: 'Gamepad',
        audio: 'Audio & Video',
        pantalla: 'Display',
        usb: 'USB Devices',
        acerca: 'About & Changelog',
        compras: 'Purchases (MXN)',
        reporte: 'Report',
        glosario: 'Glossary',
        config: 'Settings',
        alcance: 'Scope'
      }
    }
  };

  function applyTheme(theme) {
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  }

  function applyLang(lang) {
    document.documentElement.lang = lang === 'en' ? 'en' : 'es-MX';
    const h1 = document.querySelector('header.top h1');
    const lede = document.querySelector('header.top .lede');
    if (lang === 'en') {
      if (h1) h1.textContent = dict.en.title;
      if (lede) lede.textContent = dict.en.lede;
      document.querySelectorAll('#device-bar button').forEach((btn) => {
        if (!btn.dataset.esText) btn.dataset.esText = btn.textContent;
        if (dict.en.nav[btn.dataset.id]) btn.textContent = dict.en.nav[btn.dataset.id];
      });
      document.querySelectorAll('[role="tab"]').forEach((tab) => {
        const key = tab.id.slice(4);
        if (!tab.dataset.esText) tab.dataset.esText = tab.textContent;
        if (dict.en.tabs[key]) tab.textContent = dict.en.tabs[key];
      });
      if (statusEl) statusEl.textContent = 'Language saved: English (navigation and main labels updated).';
    } else {
      if (h1) h1.textContent = 'Hardware Lab MX';
      if (lede) lede.innerHTML = 'Hardware Lab MX<br>Prueba cada tecla del MIMIKBD IP75 G, anota tus atajos y revisa qué interfaces USB expone.';
      document.querySelectorAll('#device-bar button').forEach((btn) => {
        if (btn.dataset.esText) btn.textContent = btn.dataset.esText;
      });
      document.querySelectorAll('[role="tab"]').forEach((tab) => {
        if (tab.dataset.esText) tab.textContent = tab.dataset.esText;
      });
      if (statusEl) statusEl.textContent = 'Idioma guardado: Español.';
    }
  }

  const savedTheme = Lab.store.get('theme', 'system');
  applyTheme(savedTheme);
  themeRadios.forEach((radio) => {
    radio.checked = radio.value === savedTheme;
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      Lab.store.set('theme', radio.value);
      applyTheme(radio.value);
    });
  });

  const savedLang = Lab.store.get('lang', 'es');
  applyLang(savedLang);
  if (statusEl) statusEl.textContent = '';
  langRadios.forEach((radio) => {
    radio.checked = radio.value === savedLang;
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      Lab.store.set('lang', radio.value);
      applyLang(radio.value);
    });
  });
})();
