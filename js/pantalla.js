(function () {
  const overlay = document.getElementById('s-overlay');
  const hint = document.getElementById('s-hint');
  const hz = document.getElementById('s-hz');
  const sVisual = document.getElementById('s-visual');
  const colors = [
    ['Negro', '#000000', '#ffffff'], ['Blanco', '#ffffff', '#000000'], ['Rojo', '#ff0000', '#000000'],
    ['Verde', '#00ff00', '#000000'], ['Azul', '#0000ff', '#ffffff'], ['Gris', '#808080', '#000000']
  ];
  let index = 0;
  let open = false;

  function show() {
    const [name, bg, fg] = colors[index];
    overlay.style.background = bg;
    hint.style.color = fg;
    hint.textContent = `${name} (${index + 1} de ${colors.length}). Clic o espacio: siguiente. Flecha izquierda: anterior. Esc: salir.`;
    if (sVisual) {
      sVisual.style.background = bg;
      sVisual.style.color = fg;
      sVisual.textContent = `${name.toUpperCase()} \u2713`;
    }
  }

  async function begin() {
    index = 0;
    open = true;
    overlay.hidden = false;
    show();
    overlay.focus();
    try {
      await overlay.requestFullscreen();
    } catch (e) {}
  }

  function end() {
    if (!open) return;
    open = false;
    overlay.hidden = true;
    if (document.fullscreenElement) document.exitFullscreen();
  }

  function step(delta) {
    index = (index + delta + colors.length) % colors.length;
    show();
  }

  document.getElementById('s-start').addEventListener('click', begin);
  overlay.addEventListener('click', () => step(1));
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') end();
    else if (e.key === ' ' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') step(-1);
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) end();
  });

  document.getElementById('s-measure').addEventListener('click', () => {
    hz.textContent = 'Midiendo...';
    let frames = 0;
    const t0 = performance.now();
    (function loop(now) {
      frames++;
      if (now - t0 < 1000) requestAnimationFrame(loop);
      else {
        const rate = Math.round((frames * 1000) / (now - t0));
        hz.textContent = `Tasa de refresco aproximada: ${rate} Hz`;
        if (sVisual) sVisual.textContent = `${rate} Hz \u2713`;
      }
    })(t0);
  });
})();
