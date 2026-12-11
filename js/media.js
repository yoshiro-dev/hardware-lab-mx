(function () {
  const Lab = window.Lab;
  const out = document.getElementById('a-out');
  const visual = document.getElementById('a-visual');
  const meter = document.getElementById('a-meter');
  const video = document.getElementById('a-video');
  const devices = document.getElementById('a-devices');
  const micSelect = document.getElementById('a-mic-select');
  const camSelect = document.getElementById('a-cam-select');
  let micStream = null;
  let camStream = null;
  let ctx = null;

  const avState = {
    left: { tested: false, active: false },
    right: { tested: false, active: false },
    mic: { tested: false, active: false, level: 0 }
  };

  if (visual) {
    visual.innerHTML = `
      <div id="av-left" class="av-card">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <polygon points="12,24 24,24 38,12 38,52 24,40 12,40" fill="currentColor"></polygon>
          <path d="M44,22 Q52,32 44,42" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"></path>
          <path d="M50,15 Q62,32 50,49" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"></path>
        </svg>
        <strong>Altavoz Izquierdo (L)</strong>
        <span id="av-left-status" class="av-badge">Sin probar</span>
      </div>
      <div id="av-mic" class="av-card">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="24" y="8" width="16" height="30" rx="8" fill="currentColor"></rect>
          <path d="M16,28 A16,16 0 0,0 48,28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"></path>
          <line x1="32" y1="44" x2="32" y2="54" stroke="currentColor" stroke-width="4" stroke-linecap="round"></line>
          <line x1="22" y1="54" x2="42" y2="54" stroke="currentColor" stroke-width="4" stroke-linecap="round"></line>
        </svg>
        <strong>Micrófono</strong>
        <span id="av-mic-status" class="av-badge">En reposo</span>
      </div>
      <div id="av-right" class="av-card">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <polygon points="52,24 40,24 26,12 26,52 40,40 52,40" fill="currentColor"></polygon>
          <path d="M20,22 Q12,32 20,42" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"></path>
          <path d="M14,15 Q2,32 14,49" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"></path>
        </svg>
        <strong>Altavoz Derecho (R)</strong>
        <span id="av-right-status" class="av-badge">Sin probar</span>
      </div>
    `;
  }

  function syncAudioVisual() {
    const leftCard = document.getElementById('av-left');
    const rightCard = document.getElementById('av-right');
    const micCard = document.getElementById('av-mic');
    if (!leftCard || !rightCard || !micCard) return;

    leftCard.classList.toggle('tested', avState.left.tested);
    leftCard.classList.toggle('active', avState.left.active);
    document.getElementById('av-left-status').textContent = avState.left.active
      ? 'Sonando...'
      : avState.left.tested
      ? '\u2713 Probado'
      : 'Sin probar';

    rightCard.classList.toggle('tested', avState.right.tested);
    rightCard.classList.toggle('active', avState.right.active);
    document.getElementById('av-right-status').textContent = avState.right.active
      ? 'Sonando...'
      : avState.right.tested
      ? '\u2713 Probado'
      : 'Sin probar';

    const pct = Math.round(avState.mic.level * 100);
    const talking = avState.mic.active && pct > 8;
    micCard.classList.toggle('tested', avState.mic.tested);
    micCard.classList.toggle('active', talking);
    document.getElementById('av-mic-status').textContent = avState.mic.active
      ? `Nivel: ${pct}%${avState.mic.tested ? ' \u2713' : ''}`
      : avState.mic.tested
      ? '\u2713 Probado'
      : 'En reposo';
  }

  const say = (t) => {
    out.textContent = t;
  };
  const stopStream = (s) => s && s.getTracks().forEach((t) => t.stop());

  async function toggleMic(btn) {
    if (micStream) {
      stopStream(micStream);
      micStream = null;
      avState.mic.active = false;
      avState.mic.level = 0;
      btn.textContent = 'Probar micrófono';
      meter.value = 0;
      syncAudioVisual();
      return;
    }
    try {
      const constraints = micSelect && micSelect.value ? { audio: { deviceId: { exact: micSelect.value } } } : { audio: true };
      micStream = await navigator.mediaDevices.getUserMedia(constraints);
      await list(true);
      ctx = ctx || new AudioContext();
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(micStream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      avState.mic.active = true;
      btn.textContent = 'Detener micrófono';
      say('Habla o aplaude: el indicador y la barra deben reaccionar.');
      (function loop() {
        if (!micStream) return;
        analyser.getByteTimeDomainData(data);
        const lvl = Math.max(...data.map((v) => Math.abs(v - 128))) / 128;
        meter.value = lvl;
        avState.mic.level = lvl;
        if (lvl > 0.08) avState.mic.tested = true;
        syncAudioVisual();
        requestAnimationFrame(loop);
      })();
    } catch (e) {
      say('No se pudo abrir el micrófono: ' + e.message);
    }
  }

  async function toggleCam(btn) {
    if (camStream) {
      stopStream(camStream);
      camStream = null;
      video.srcObject = null;
      btn.textContent = 'Probar cámara';
      return;
    }
    try {
      const constraints = camSelect && camSelect.value ? { video: { deviceId: { exact: camSelect.value } } } : { video: true };
      camStream = await navigator.mediaDevices.getUserMedia(constraints);
      await list(true);
      video.srcObject = camStream;
      const s = camStream.getVideoTracks()[0].getSettings();
      btn.textContent = 'Detener cámara';
      say(`Cámara: ${s.width}x${s.height} a ${Math.round(s.frameRate || 0)} cuadros por segundo.`);
    } catch (e) {
      say('No se pudo abrir la cámara: ' + e.message);
    }
  }

  function tone(pan, label, sideKey) {
    ctx = ctx || new AudioContext();
    const osc = ctx.createOscillator();
    const panner = ctx.createStereoPanner();
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    panner.pan.value = pan;
    osc.frequency.value = 440;
    osc.connect(gain).connect(panner).connect(ctx.destination);
    avState[sideKey].active = true;
    avState[sideKey].tested = true;
    syncAudioVisual();
    osc.onended = () => {
      avState[sideKey].active = false;
      syncAudioVisual();
    };
    osc.start();
    osc.stop(ctx.currentTime + 1);
    say(`Tono en el canal ${label}. Debe sonar solo de ese lado.`);
  }

  async function list(silent) {
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const kinds = { audioinput: 'Entradas de audio', audiooutput: 'Salidas de audio', videoinput: 'Cámaras' };
      const prevMic = micSelect ? micSelect.value : '';
      const prevCam = camSelect ? camSelect.value : '';
      if (micSelect) {
        micSelect.textContent = '';
        micSelect.appendChild(Lab.h('option', { value: '', text: 'Predeterminado del sistema' }));
      }
      if (camSelect) {
        camSelect.textContent = '';
        camSelect.appendChild(Lab.h('option', { value: '', text: 'Predeterminada del sistema' }));
      }
      devices.textContent = '';
      let micIdx = 1;
      let camIdx = 1;
      all.forEach((d) => {
        devices.appendChild(Lab.h('li', { text: `${kinds[d.kind] || d.kind}: ${d.label || 'sin nombre (falta permiso)'}` }));
        if (d.kind === 'audioinput' && micSelect && d.deviceId) {
          micSelect.appendChild(Lab.h('option', { value: d.deviceId, text: d.label || `Micrófono ${micIdx++}` }));
        } else if (d.kind === 'videoinput' && camSelect && d.deviceId) {
          camSelect.appendChild(Lab.h('option', { value: d.deviceId, text: d.label || `Cámara ${camIdx++}` }));
        }
      });
      if (micSelect && prevMic) micSelect.value = prevMic;
      if (camSelect && prevCam) camSelect.value = prevCam;
      if (!silent) say(`Dispositivos actualizados (${all.length} encontrados).`);
    } catch (e) {
      if (!silent) say('No se pudo listar: ' + e.message);
    }
  }

  document.getElementById('a-mic').addEventListener('click', (e) => toggleMic(e.currentTarget));
  document.getElementById('a-cam').addEventListener('click', (e) => toggleCam(e.currentTarget));
  document.getElementById('a-left').addEventListener('click', () => tone(-1, 'izquierdo', 'left'));
  document.getElementById('a-right').addEventListener('click', () => tone(1, 'derecho', 'right'));
  document.getElementById('a-list').addEventListener('click', () => list(false));
  if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
    list(true);
  }
  syncAudioVisual();
})();
