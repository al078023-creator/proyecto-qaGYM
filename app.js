(() => {
  'use strict';

  // ============================================================================
  // CONFIGURACIÓN RÁPIDA:
  // Reemplaza '52TU_NUMERO' con tu número real de WhatsApp (ej. '5215512345678')
  // Recuerda también actualizar el action de Formspree en index.html.
  // ============================================================================
  const WHATSAPP_NUMBER = '529811168272';

  const NO_PHRASES = [
    '¿Segura?',
    'Hoy toca pierna',
    'No hay excusas',
    'Error 404: Falta de motivación no encontrada',
    'Light weight baby!',
    '¿Y las ganancias qué?',
    'El pre-entreno ya pegó ⚡',
    '¡Ni lo intentes!',
    'Cero excusas, puro PR'
  ];

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Elementos del DOM
  const soundToggle = document.getElementById('sound-toggle');
  const barbellBtn = document.getElementById('barbell-btn');
  const repCounter = document.getElementById('rep-counter');
  const barbellHint = document.getElementById('barbell-hint');
  const prToast = document.getElementById('pr-toast');
  const easterEggLayer = document.getElementById('easter-egg-layer');

  const inviteScreen = document.getElementById('invite-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const victoryHeading = document.getElementById('victory-heading');
  const yesBtn = document.getElementById('btn-yes');
  const noBtn = document.getElementById('btn-no');
  const noSlot = document.getElementById('no-slot');
  const dodgeStatus = document.getElementById('dodge-status');

  const confettiCanvas = document.getElementById('confetti-canvas');
  const gymForm = document.getElementById('gym-form');
  const horarioSelect = document.getElementById('horario-select');
  const submitBtn = document.getElementById('submit-btn');
  const whatsappBtn = document.getElementById('whatsapp-btn');
  const formStatus = document.getElementById('form-status');

  // Estado
  let soundEnabled = true;
  let audioCtx = null;
  let reps = 0;
  let prUnlocked = false;
  let dodgeCount = 0;
  let lastPhraseIndex = -1;

  // ============================================================================
  // 1. SINTETIZADOR 8-BIT (WEB AUDIO API)
  // ============================================================================
  function getAudioContext() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type = 'square', delay = 0, volume = 0.06) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  const sfx = {
    rep() {
      playTone(330, 0.06, 'square', 0, 0.05);
      playTone(494, 0.08, 'square', 0.05, 0.05);
    },
    unlock() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.12, 'square', i * 0.075, 0.06));
    },
    dodge() {
      playTone(260, 0.05, 'triangle', 0, 0.07);
      playTone(170, 0.09, 'triangle', 0.04, 0.06);
    },
    victory() {
      const fanfare = [
        [523.25, 0.1, 0],
        [659.25, 0.1, 0.1],
        [783.99, 0.1, 0.2],
        [1046.5, 0.22, 0.3],
        [783.99, 0.1, 0.52],
        [1046.5, 0.32, 0.62]
      ];
      fanfare.forEach(([f, d, t]) => playTone(f, d, 'square', t, 0.06));
    }
  };

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundToggle.textContent = soundEnabled ? 'SFX: ON' : 'SFX: OFF';
    if (soundEnabled) {
      playTone(587.33, 0.07, 'square', 0, 0.05);
    }
  });

  // ============================================================================
  // 2. EASTER EGG DE LA BARRA OLÍMPICA (5 CLICS)
  // ============================================================================
  function createPixelHeartBalloon(originRect, index) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const wrapper = document.createElement('div');
    wrapper.className = 'pixel-heart-balloon';

    const spread = (index - 5.5) * 26 + (Math.random() * 24 - 12);
    const startX = originRect.left + originRect.width / 2 + spread - 22;
    const startY = originRect.top + originRect.height / 2 - 20;

    wrapper.style.left = `${Math.max(8, Math.min(window.innerWidth - 52, startX))}px`;
    wrapper.style.top = `${Math.max(8, startY)}px`;
    wrapper.style.setProperty('--float-dur', `${(2.8 + Math.random() * 1.4).toFixed(2)}s`);
    wrapper.style.setProperty('--sway-a', `${Math.round(Math.random() * 26 - 13)}px`);
    wrapper.style.setProperty('--sway-b', `${Math.round(Math.random() * 34 - 17)}px`);
    wrapper.style.setProperty('--sway-c', `${Math.round(Math.random() * 24 - 12)}px`);

    const isGold = index % 3 === 0;
    const mainColor = isGold ? '#ffd700' : '#ff2a6d';
    const shadeColor = isGold ? '#b8860b' : '#a80e42';
    const letterColor = isGold ? '#0f0e17' : '#ffffff';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 20');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('width', '44');
    svg.setAttribute('height', '54');

    const pixels = [
      // Forma de corazón/globo pixel art (16x13)
      [2, 1, 4, 1, mainColor], [10, 1, 4, 1, mainColor],
      [1, 2, 6, 1, mainColor], [9, 2, 6, 1, mainColor],
      [1, 3, 14, 4, mainColor],
      [2, 7, 12, 2, mainColor],
      [3, 9, 10, 1, mainColor],
      [5, 10, 6, 1, mainColor],
      [7, 11, 2, 1, mainColor],
      // Brillo y sombra pixelada
      [2, 2, 2, 1, '#ffffff'],
      [2, 3, 1, 1, '#ffffff'],
      [13, 4, 1, 3, shadeColor],
      [11, 7, 2, 2, shadeColor],
      // Letra 'H' centrada
      [5, 4, 1, 5, letterColor],
      [10, 4, 1, 5, letterColor],
      [6, 6, 4, 1, letterColor],
      // Hilo de globo
      [7, 12, 2, 1, '#edf2f4'],
      [8, 13, 1, 2, '#8d99ae'],
      [7, 15, 1, 2, '#8d99ae'],
      [8, 17, 1, 2, '#8d99ae']
    ];

    pixels.forEach(([x, y, w, h, fill]) => {
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', String(w));
      rect.setAttribute('height', String(h));
      rect.setAttribute('fill', fill);
      svg.appendChild(rect);
    });

    wrapper.appendChild(svg);
    easterEggLayer.appendChild(wrapper);

    window.setTimeout(() => {
      wrapper.remove();
    }, 4500);
  }

  function triggerEasterEgg() {
    prUnlocked = true;
    barbellBtn.classList.add('is-unlocked');
    prToast.hidden = false;
    barbellHint.textContent = '¡Nuevo récord personal desbloqueado! 🏆';
    sfx.unlock();

    const originRect = barbellBtn.getBoundingClientRect();
    const totalBalloons = 12;
    for (let i = 0; i < totalBalloons; i++) {
      window.setTimeout(() => {
        createPixelHeartBalloon(originRect, i);
      }, i * 70);
    }
  }

  barbellBtn.addEventListener('click', () => {
    reps += 1;

    // Reinicia la animación de levantamiento/vibración
    barbellBtn.classList.remove('is-lifting');
    void barbellBtn.offsetWidth;
    barbellBtn.classList.add('is-lifting');

    if (reps < 5) {
      repCounter.textContent = `REPS: ${reps}/5`;
      sfx.rep();
    } else if (reps === 5) {
      repCounter.textContent = 'REPS: 5/5 ★ PR!';
      triggerEasterEgg();
    } else {
      repCounter.textContent = `REPS: ${reps} ★ PR!`;
      if (reps % 5 === 0) {
        triggerEasterEgg();
      } else {
        sfx.rep();
      }
    }
  });

  // ============================================================================
  // 3. BOTÓN 'NO' ESCURRIDIZO + CRECIMIENTO DEL BOTÓN 'SÍ'
  // ============================================================================
  function getViewportMetrics() {
    if (window.visualViewport) {
      return {
        width: window.visualViewport.width,
        height: window.visualViewport.height,
        offsetLeft: window.visualViewport.offsetLeft,
        offsetTop: window.visualViewport.offsetTop
      };
    }
    return {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
      offsetLeft: 0,
      offsetTop: 0
    };
  }

  function pickNextPhrase() {
    let idx = Math.floor(Math.random() * NO_PHRASES.length);
    if (NO_PHRASES.length > 1 && idx === lastPhraseIndex) {
      idx = (idx + 1) % NO_PHRASES.length;
    }
    lastPhraseIndex = idx;
    return NO_PHRASES[idx];
  }

  function rectsOverlap(a, b, padding = 14) {
    return !(
      a.right + padding < b.left ||
      a.left - padding > b.right ||
      a.bottom + padding < b.top ||
      a.top - padding > b.bottom
    );
  }

  function placeNoButtonSafely(pointerX = null, pointerY = null) {
    const vp = getViewportMetrics();
    const margin = 14;
    const rect = noBtn.getBoundingClientRect();

    const minX = vp.offsetLeft + margin;
    const maxX = Math.max(minX, vp.offsetLeft + vp.width - rect.width - margin);
    const minY = vp.offsetTop + margin;
    const maxY = Math.max(minY, vp.offsetTop + vp.height - rect.height - margin);

    const yesRect = yesBtn.getBoundingClientRect();
    let bestX = minX;
    let bestY = minY;
    let bestScore = -Infinity;

    for (let attempt = 0; attempt < 24; attempt++) {
      const candidateX = minX + Math.random() * (maxX - minX);
      const candidateY = minY + Math.random() * (maxY - minY);
      const candidateRect = {
        left: candidateX,
        top: candidateY,
        right: candidateX + rect.width,
        bottom: candidateY + rect.height
      };

      const overlapsYes = rectsOverlap(candidateRect, yesRect, 18);
      let pointerDist = 999;
      if (pointerX !== null && pointerY !== null) {
        const cx = candidateX + rect.width / 2;
        const cy = candidateY + rect.height / 2;
        pointerDist = Math.hypot(cx - pointerX, cy - pointerY);
      }

      const score = (overlapsYes ? -1000 : 0) + Math.min(pointerDist, 300);
      if (score > bestScore) {
        bestScore = score;
        bestX = candidateX;
        bestY = candidateY;
      }
      if (!overlapsYes && pointerDist > 140) {
        break;
      }
    }

    noBtn.style.left = `${Math.round(bestX)}px`;
    noBtn.style.top = `${Math.round(bestY)}px`;
  }

  function growYesButton() {
    const vp = getViewportMetrics();
    const baseWidth = Math.max(yesBtn.offsetWidth, 160);
    const maxAllowedScale = Math.max(1.2, Math.min(1.9, (vp.width - 36) / baseWidth));
    const targetScale = Math.min(1 + dodgeCount * 0.14, maxAllowedScale);
    yesBtn.style.setProperty('--yes-scale', targetScale.toFixed(2));
  }

  function dodgeNoButton(event) {
    dodgeCount += 1;
    sfx.dodge();

    if (noBtn.parentElement !== document.body) {
      document.body.appendChild(noBtn);
      noSlot.hidden = true;
    }

    noBtn.classList.add('is-escaping');
    const nextText = pickNextPhrase();
    noBtn.textContent = nextText;
    dodgeStatus.textContent = `Intento #${dodgeCount}: "${nextText}"`;

    // Primero crece SÍ, luego medimos y colocamos NO evitando superponerlo
    growYesButton();

    const pointerX = event && typeof event.clientX === 'number' ? event.clientX : null;
    const pointerY = event && typeof event.clientY === 'number' ? event.clientY : null;
    placeNoButtonSafely(pointerX, pointerY);
  }

  // Mouse / Pen en PC: escapa en hover
  noBtn.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      dodgeNoButton(event);
    }
  });

  // Táctil en móvil/tablet: escapa al primer toque antes de disparar click
  noBtn.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') {
      event.preventDefault();
      dodgeNoButton(event);
    }
  });

  // Respaldo (ej. teclado o clic rápido)
  noBtn.addEventListener('click', (event) => {
    event.preventDefault();
    dodgeNoButton(event);
  });

  // Reacomoda el botón NO si el usuario cambia tamaño o rota el celular
  function clampNoButtonOnResize() {
    if (!noBtn.classList.contains('is-escaping') || noBtn.hidden) return;
    const vp = getViewportMetrics();
    const margin = 12;
    const rect = noBtn.getBoundingClientRect();
    const maxX = Math.max(vp.offsetLeft + margin, vp.offsetLeft + vp.width - rect.width - margin);
    const maxY = Math.max(vp.offsetTop + margin, vp.offsetTop + vp.height - rect.height - margin);
    const clampedX = Math.min(Math.max(vp.offsetLeft + margin, rect.left), maxX);
    const clampedY = Math.min(Math.max(vp.offsetTop + margin, rect.top), maxY);
    noBtn.style.left = `${Math.round(clampedX)}px`;
    noBtn.style.top = `${Math.round(clampedY)}px`;
    growYesButton();
  }

  window.addEventListener('resize', clampNoButtonOnResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', clampNoButtonOnResize);
  }

  // ============================================================================
  // 4. LLUVIA DE CONFETI PIXELADO EN PANTALLA DE VICTORIA
  // ============================================================================
  function launchPixelConfetti() {
    if (reducedMotionQuery.matches) return;

    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      confettiCanvas.width = Math.floor(width * dpr);
      confettiCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const palette = ['#ffd700', '#ff2a6d', '#05d97e', '#00f0ff', '#ffffff'];
    const particles = Array.from({ length: 110 }, () => ({
      x: Math.random() * width,
      y: -20 - Math.random() * height * 0.7,
      size: [6, 8, 10][Math.floor(Math.random() * 3)],
      vy: 1.8 + Math.random() * 2.8,
      vx: Math.random() * 1.6 - 0.8,
      color: palette[Math.floor(Math.random() * palette.length)],
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.05 + Math.random() * 0.06
    }));

    const startTime = performance.now();
    const durationMs = 6500;

    function frame(now) {
      const elapsed = now - startTime;
      const fadeAlpha = elapsed > durationMs - 1400
        ? Math.max(0, (durationMs - elapsed) / 1400)
        : 1;

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = fadeAlpha;

      particles.forEach((p) => {
        p.y += p.vy;
        p.wobblePhase += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobblePhase) * 0.9;

        if (p.y > height + 16 && elapsed < durationMs - 1600) {
          p.y = -16;
          p.x = Math.random() * width;
        }

        // Coordenadas redondeadas para look pixel-art nítido
        const px = Math.round(p.x / 2) * 2;
        const py = Math.round(p.y / 2) * 2;
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      });

      if (elapsed < durationMs) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        window.removeEventListener('resize', resizeCanvas);
      }
    }

    requestAnimationFrame(frame);
  }

  // ============================================================================
  // 5. TRANSICIÓN A PANTALLA DE VICTORIA + FORMSPREE + WHATSAPP
  // ============================================================================
  yesBtn.addEventListener('click', () => {
    inviteScreen.hidden = true;
    noBtn.hidden = true;
    victoryScreen.hidden = false;
    sfx.victory();
    launchPixelConfetti();
    updateWhatsAppLink();
    victoryHeading.focus();
  });

  function getSelectedMuscle() {
    const checked = gymForm.querySelector('input[name="musculo"]:checked');
    return checked ? checked.value : 'Pierna';
  }

  function updateWhatsAppLink() {
    const musculo = getSelectedMuscle();
    const horario = horarioSelect.value;
    const message = `¡Acepto la misión! Vamos al gym. Entrenamos: ${musculo} (${horario})`;
    whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  gymForm.addEventListener('change', updateWhatsAppLink);

  gymForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    formStatus.className = 'form-status';

    const actionUrl = gymForm.getAttribute('action') || '';
    if (actionUrl.includes('TU_ID_AQUI')) {
      formStatus.classList.add('is-warning');
      formStatus.textContent =
        '⚠️ Falta configurar tu ID real de Formspree en index.html (o usa el botón de WhatsApp abajo).';
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '⏳ ENVIANDO...';
    formStatus.textContent = '';

    try {
      const response = await fetch(actionUrl, {
        method: 'POST',
        body: new FormData(gymForm),
        headers: {
          Accept: 'application/json'
        }
      });

      if (response.ok) {
        sfx.unlock();
        formStatus.textContent =
          '✅ ¡Misión confirmada! Notificación enviada. ¡Prepara tu outfit de gym, Hannia! 💪';
      } else {
        formStatus.classList.add('is-error');
        formStatus.textContent =
          '❌ Formspree devolvió un error. Puedes avisar directo por WhatsApp.';
      }
    } catch {
      formStatus.classList.add('is-error');
      formStatus.textContent =
        '❌ Sin conexión para enviar el formulario. Usa el botón de WhatsApp.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  // Inicializa el enlace de WhatsApp desde el arranque
  updateWhatsAppLink();
})();
