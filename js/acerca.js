(function () {
  const Lab = window.Lab;
  const outEl = document.getElementById('acerca-out');
  const APP_VERSION = 'v4.8.1';
  const CREATOR = 'yoshiro-dev';

  const changelog = [
    {
      version: 'v4.8.1',
      date: '2026-12-13',
      title: 'Diagrama del mouse más grande y sin textos encimados',
      changes: [
        'Rediseñado el diagrama del mouse: más grande, con la columna de la rueda más ancha y las etiquetas IZQ, MID / DPI y DER separadas para que no se monten.',
        'La zona de Doble clic ahora dice "2x CLIC (doble clic)" para aclarar que es la prueba de dos clics rápidos sobre el dibujo.'
      ]
    },
    {
      version: 'v4.8',
      date: '2026-12-13',
      title: 'Más idiomas de teclado y distribución física JIS',
      changes: [
        'Nuevos idiomas / glifos: Japonés (JIS), Inglés Internacional (EE. UU.), Inglés Reino Unido (británico), Alemán (QWERTZ), Francés (AZERTY), Italiano, Portugués Brasil (ABNT2) y Portugués Portugal.',
        'Nueva distribución física JIS en los 6 formatos base y en los modelos custom: tecla ¥, tecla Ro, Enter en L y teclas 無変換 / 変換 / かな junto a la barra espaciadora.',
        'En modo Estándar, al elegir uno de los idiomas nuevos se cambia solo a su distribución física (ANSI, ISO o JIS); puedes volver a cambiarla a mano.'
      ]
    },
    {
      version: 'v4.7',
      date: '2026-12-13',
      title: 'Extras modulares, modelos custom en la DB y autodetección por VID:PID',
      changes: [
        'Formatos base limpios (100%, 96%, TKL, 75%, 65%, 60%) con extras combinables e independientes: Perilla (Encoder), Pantalla OLED / TFT y Columna Macro. El layout del probador se recompone al activar o apagar cualquier combinación.',
        'La perilla es interactiva (clic o rueda del mouse; también flechas y Enter con el teclado) y la pantalla OLED muestra datos en vivo del probador.',
        'Nuevo apartado de Modelos custom / específicos con DB local en localStorage: nombre, layout base, extras, VID, PID y ficha técnica. MIMIKBD IP75 G (JYK80) viene como perfil destacado; los atajos se guardan por modelo.',
        'Autodetección WebHID al cargar y al conectar un teclado: si el VID:PID está en la DB cambia al modelo y activa sus extras; si no, ofrece vincularlo al perfil actual o guardarlo como modelo nuevo.'
      ]
    },
    {
      version: 'v4.6',
      date: '2026-12-11',
      title: 'Separación de Formato (tamaño), Distribución física (ANSI/ISO) e Idioma',
      changes: [
        'Separados los controles en 3 bloques independientes: Formato/tamaño (75% JYK80, 75% Perilla+OLED, TKL 80%, 100% Completo, 65%, 60%), Distribución física (ANSI / ISO) e Idioma/Glifos.',
        'Nombres completos de idiomas: Impresos (tu teclado), Español Latinoamérica, Español de España e Inglés Estados Unidos.',
        'Autoajuste responsivo de escala del teclado (--u) para que incluso el formato 100% Completo se vea entero en la página sin barra de desplazamiento horizontal.'
      ]
    },
    {
      version: 'v4.5',
      date: '2026-12-11',
      title: 'Todos los formatos de teclado en el selector Distribución',
      changes: [
        'Agregados los formatos 75% JYK80 (IP75 G), TKL 80%, 100% Completo, 60% Compacto, 65% ANSI, 75% Perilla + OLED, ANSI e ISO directamente en el selector de Distribución del probador.',
        'Actualizada la versión a v4.5 en cabecera y pestaña Acerca de y Últimos cambios.'
      ]
    },
    {
      version: 'v4.4',
      date: '2026-12-11',
      title: 'Sincronización de versión en cabecera y subtítulo MIMIKBD IP75 G',
      changes: [
        'Sincronizado el badge de versión (v4.4) junto al título principal Hardware Lab MX en la cabecera.',
        'Conservado el subtítulo original en cabecera y ajustes: "Hardware Lab MX — Prueba cada tecla del MIMIKBD IP75 G, anota tus atajos y revisa qué interfaces USB expone."',
        'Actualizada la ficha de Acerca de y Últimos cambios con la versión activa y autoría del proyecto.'
      ]
    },
    {
      version: 'v4.3',
      date: '2026-12-11',
      title: 'Preparación GitHub y pestaña Acerca de',
      changes: [
        'Agregada la pestaña Acerca de y Últimos cambios con el historial de versiones y autoría del proyecto.',
        'Inclusión de README.md, .gitignore y subir-github.bat para publicación en GitHub y GitHub Pages.'
      ]
    },
    {
      version: 'v4.2',
      date: '2026-12-11',
      title: 'Pestaña de Compras y Precios (MXN)',
      changes: [
        'Nuevo módulo js/compras.js con registro de precio pagado en MXN, fecha, tienda, fotografía y enlaces a Amazon MX, Mercado Libre, AliExpress y Temu.'
      ]
    },
    {
      version: 'v4.1',
      date: '2026-12-11',
      title: 'Corrección de sintaxis en atajos.js',
      changes: [
        'Corregido el error de comilla escapada en js/atajos.js que bloqueaba el botón Importar JSON.'
      ]
    }
  ];

  function render() {
    const badgeEl = document.getElementById('app-version-badge');
    if (badgeEl) badgeEl.textContent = APP_VERSION;

    if (!outEl) return;
    outEl.textContent = '';

    const metaCard = Lab.h('article', { class: 'device' }, [
      Lab.h('h3', { text: `Hardware Lab MX ${APP_VERSION}` }),
      Lab.h('p', { class: 'ids', text: `Creador del proyecto: ${CREATOR} • Versión actual: ${APP_VERSION}` }),
      Lab.h('p', {
        text: 'Prueba cada tecla del MIMIKBD IP75 G, anota tus atajos y revisa qué interfaces USB expone.'
      })
    ]);
    outEl.appendChild(metaCard);

    changelog.forEach((rel) => {
      const ul = Lab.h('ul', { style: 'margin:0.4rem 0 0; padding-left:1.25rem;' },
        rel.changes.map((c) => Lab.h('li', { text: c }))
      );
      outEl.appendChild(
        Lab.h('article', { class: 'device' }, [
          Lab.h('h3', { text: `${rel.version} — ${rel.title}` }),
          Lab.h('p', { class: 'ids', text: `Fecha: ${rel.date}` }),
          ul
        ])
      );
    });
  }

  render();
})();
