(function () {
  const Lab = window.Lab;
  const groups = [
    { id: 'teclado', name: 'Teclado', tabs: ['probador', 'pruebas', 'escritura', 'compat', 'editor', 'atajos', 'fotos', 'hid'] },
    { id: 'mouse', name: 'Mouse', tabs: ['mouse'] },
    { id: 'mando', name: 'Mando', tabs: ['mando'] },
    { id: 'audio', name: 'Audio y video', tabs: ['audio'] },
    { id: 'pantalla', name: 'Pantalla', tabs: ['pantalla'] },
    { id: 'usb', name: 'USB', tabs: ['usb'] },
    { id: 'general', name: 'General', tabs: ['acerca', 'compras', 'reporte', 'glosario', 'config', 'alcance'] }
  ];
  const bar = document.getElementById('device-bar');
  const sub = document.getElementById('subtabs');
  const tabs = {};
  document.querySelectorAll('[role="tab"]').forEach((t) => {
    tabs[t.id.slice(4)] = t;
  });
  let group = groups[0];

  function showTab(name, focus) {
    Object.entries(tabs).forEach(([n, t]) => {
      const on = n === name;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById('panel-' + n).hidden = !on;
    });
    if (focus) tabs[name].focus();
    Lab.store.set('nav', { group: group.id, tab: name });
    document.dispatchEvent(new CustomEvent('lab:tab', { detail: name }));
  }

  function showGroup(id, tab) {
    group = groups.find((g) => g.id === id) || groups[0];
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === group.id)));
    Object.entries(tabs).forEach(([n, t]) => {
      t.hidden = !group.tabs.includes(n);
    });
    group.tabs.forEach((n) => sub.appendChild(tabs[n]));
    sub.hidden = group.tabs.length < 2;
    showTab(group.tabs.includes(tab) ? tab : group.tabs[0], false);
  }

  groups.forEach((g) => {
    const button = Lab.h('button', { type: 'button', class: 'btn', 'data-id': g.id, text: g.name });
    button.addEventListener('click', () => showGroup(g.id));
    bar.appendChild(button);
  });

  Object.entries(tabs).forEach(([name, tab]) => {
    tab.addEventListener('click', () => showTab(name, false));
    tab.addEventListener('keydown', (e) => {
      const list = group.tabs;
      const i = list.indexOf(name);
      const targets = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 };
      if (!(e.key in targets)) return;
      e.preventDefault();
      showTab(list[(targets[e.key] + list.length) % list.length], true);
    });
  });

  const nav = Lab.store.get('nav', { group: 'teclado', tab: 'probador' });
  showGroup(nav.group, nav.tab);
})();
