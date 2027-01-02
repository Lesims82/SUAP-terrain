window.SUAP = window.SUAP || {};

(function () {
  const TOOLS = [
    { id: 'normes', label: 'Normes Âge' },
    { id: 'cpr', label: 'Métronome RCP' },
    { id: 'glasgow', label: 'EVDA / Glasgow' },
    { id: 'o2', label: 'Autonomie O₂' },
    { id: 'accouchement', label: 'Accouchement' },
    { id: 'wallace', label: 'Wallace (Brûlure)' },
  ];

  const CPR_STORAGE_KEY = 'suap_terrain_cpr_v1';

  function loadCprSaved() {
    try {
      const raw = localStorage.getItem(CPR_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  const savedCpr = loadCprSaved();
  // Appli fermée ou rechargée pendant une RCP : le chrono a continué à tourner
  const cprInterrupted = !!(savedCpr && savedCpr.cprRunning && Number(savedCpr.cprStartTime));
  const savedElapsed = cprInterrupted
    ? Math.max(0, Math.floor((Date.now() - Number(savedCpr.cprStartTime)) / 1000))
    : (savedCpr && Number(savedCpr.cprElapsedSec)) || 0;

  const state = {
    activeTool: 'normes',
    // CPR state
    cprRunning: false,
    cprBpm: (savedCpr && Number(savedCpr.cprBpm)) || 110,
    cprMode: (savedCpr && savedCpr.cprMode) || '30:2',
    cprVentPause: !(savedCpr && savedCpr.cprVentPause === false),
    cprSound: true,
    cprInterrupted,
    cprStartTime: cprInterrupted ? Number(savedCpr.cprStartTime) : null,
    cprElapsedSec: savedElapsed,
    cprBeatCount: 0,
    cprShocks: (savedCpr && Number(savedCpr.cprShocks)) || 0,
    cprEvents: (savedCpr && Array.isArray(savedCpr.cprEvents) ? savedCpr.cprEvents : []),
    cprLastRelayMark: Math.floor(savedElapsed / 120),
    cprBeatTimer: null,
    cprClockTimer: null,
    audioCtx: null,
    wakeLock: null,
    // Glasgow & EVDA
    evda: 'E',
    gcsY: 4,
    gcsV: 5,
    gcsM: 6,
    // O2
    o2Volume: 5,
    o2Pressure: 150,
    o2Flow: 15,
    // Wallace
    wallaceChild: false,
    wallaceSelected: {},
    wallaceExtraPalms: 0,
  };

  function saveCprState() {
    try {
      localStorage.setItem(
        CPR_STORAGE_KEY,
        JSON.stringify({
          cprBpm: state.cprBpm,
          cprMode: state.cprMode,
          cprVentPause: state.cprVentPause,
          cprRunning: state.cprRunning,
          cprStartTime: state.cprStartTime,
          cprElapsedSec: state.cprElapsedSec,
          cprShocks: state.cprShocks,
          cprEvents: state.cprEvents,
        })
      );
    } catch (_) {}
  }

  async function acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && !state.wakeLock) {
        state.wakeLock = await navigator.wakeLock.request('screen');
        state.wakeLock.addEventListener('release', () => {
          state.wakeLock = null;
        });
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    try {
      if (state.wakeLock) {
        state.wakeLock.release();
        state.wakeLock = null;
      }
    } catch (_) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.cprRunning) {
      acquireWakeLock();
    }
  });

  function nowTimeStr() {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  // Volume presque au maximum, son aigu et riche : c'est ce que les petits
  // haut-parleurs de téléphone rendent le plus fort.
  const BEEP_LEVEL = 0.95;
  const BEEP_BEAT = [2000, 80];
  const BEEP_END_CYCLE = [2800, 160];
  const BEEP_RELAY = [3200, 600];

  function playBeep([freq, durationMs]) {
    if (!state.cprSound) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!state.audioCtx) state.audioCtx = new AudioContextClass();
      // iPhone : sans ce réglage, le bouton silencieux coupe aussi le métronome
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      if (state.audioCtx.state !== 'running') state.audioCtx.resume().catch(() => {});
      const start = state.audioCtx.currentTime;
      const end = start + durationMs / 1000;
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(BEEP_LEVEL, start + 0.003);
      gain.gain.setValueAtTime(BEEP_LEVEL, end - 0.015);
      gain.gain.linearRampToValueAtTime(0, end);
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start(start);
      osc.stop(end);
    } catch (_) {
      // AudioContext blocked or unsupported
    }
  }

  function ventilationLabel() {
    return state.cprMode === '3:1' ? '1 INSUFFLATION' : '2 INSUFFLATIONS';
  }

  function stopCprTimers() {
    if (state.cprBeatTimer) {
      clearTimeout(state.cprBeatTimer);
      state.cprBeatTimer = null;
    }
    if (state.cprClockTimer) {
      clearInterval(state.cprClockTimer);
      state.cprClockTimer = null;
    }
  }

  // Temps laissé aux insufflations, du dernier appui au suivant. Le référentiel donne
  // environ 1 seconde par insufflation (p. 144, 145 et 147) ; le temps de relâchement
  // entre deux insufflations est un choix de l'appli.
  const VENTILATION_MS = { '30:2': 4000, '15:2': 4000, '3:1': 1500 };

  function startCpr(container) {
    stopCprTimers();
    state.cprRunning = true;
    acquireWakeLock();
    if (!state.cprStartTime && state.cprElapsedSec === 0) {
      state.cprStartTime = Date.now();
      state.cprEvents.unshift(`${nowTimeStr()} — Début RCP (${state.cprMode})`);
      saveCprState();
    } else {
      if (!state.cprInterrupted) state.cprStartTime = Date.now() - state.cprElapsedSec * 1000;
      else state.cprElapsedSec = Math.floor((Date.now() - state.cprStartTime) / 1000);
    }
    state.cprInterrupted = false;
    // Relais déjà passés : ne pas les annoncer une deuxième fois
    state.cprLastRelayMark = Math.floor(state.cprElapsedSec / 120);
    saveCprState();

    const cycleMax = state.cprMode === '30:2' ? 30 : state.cprMode === '15:2' ? 15 : 3;
    const intervalMs = Math.round(60000 / state.cprBpm);

    let nextBeatAt = performance.now();

    const tickBeat = () => {
      state.cprBeatCount = (state.cprBeatCount % cycleMax) + 1;
      const isEndCycle = state.cprBeatCount === cycleMax;
      playBeep(isEndCycle ? BEEP_END_CYCLE : BEEP_BEAT);
      if (navigator.vibrate) {
        try {
          navigator.vibrate(isEndCycle ? 60 : 20);
        } catch (_) {}
      }
      const orb = document.getElementById('cpr-orb');
      const countEl = document.getElementById('cpr-beat-num');
      if (orb && countEl) {
        countEl.textContent = `${state.cprBeatCount} / ${cycleMax}`;
        orb.classList.add('beat');
        setTimeout(() => orb.classList.remove('beat'), 110);
      }

      const ventilate = isEndCycle && state.cprVentPause;
      const ventEl = document.getElementById('cpr-vent');
      if (ventEl) ventEl.textContent = ventilate ? ventilationLabel() : '';
      if (orb) orb.classList.toggle('ventilate', ventilate);

      // Prochain battement calé sur l'heure prévue : la cadence ne dérive pas
      const now = performance.now();
      nextBeatAt += ventilate ? VENTILATION_MS[state.cprMode] : intervalMs;
      if (nextBeatAt < now) nextBeatAt = now + intervalMs;
      state.cprBeatTimer = setTimeout(tickBeat, nextBeatAt - now);
    };

    tickBeat();

    state.cprClockTimer = setInterval(() => {
      const nextSec = Math.floor((Date.now() - state.cprStartTime) / 1000);
      if (nextSec === state.cprElapsedSec) return;
      state.cprElapsedSec = nextSec;
      const elapsedEl = document.getElementById('cpr-elapsed');
      const relayEl = document.getElementById('cpr-relay');
      const rem = 120 - (state.cprElapsedSec % 120);
      if (elapsedEl) elapsedEl.textContent = formatMMSS(state.cprElapsedSec);
      if (relayEl) {
        relayEl.textContent = formatMMSS(rem === 120 && state.cprElapsedSec > 0 ? 0 : rem);
      }
      const relayMark = Math.floor(state.cprElapsedSec / 120);
      if (relayMark > state.cprLastRelayMark) {
        state.cprLastRelayMark = relayMark;
        playBeep(BEEP_RELAY);
        if (navigator.vibrate) {
          try {
            navigator.vibrate([120, 80, 120]);
          } catch (_) {}
        }
        window.SUAP.App.showToast(`⏱️ ${relayMark * 2} MIN — Analyse DAE / Relais masseur !`);
      }
      if (state.cprElapsedSec % 5 === 0) saveCprState();
    }, 250);

    render(container);
  }

  function pauseCpr(container) {
    state.cprRunning = false;
    stopCprTimers();
    releaseWakeLock();
    saveCprState();
    render(container);
  }

  function askResetCpr(container) {
    const used = state.cprElapsedSec > 0 || state.cprEvents.length > 0;
    if (used && !confirm('Effacer le chrono, les chocs et le journal de cette RCP ?')) return;
    resetCpr();
    render(container);
  }

  function resetCpr() {
    state.cprRunning = false;
    stopCprTimers();
    releaseWakeLock();
    state.cprStartTime = null;
    state.cprElapsedSec = 0;
    state.cprBeatCount = 0;
    state.cprShocks = 0;
    state.cprEvents = [];
    state.cprInterrupted = false;
    state.cprLastRelayMark = 0;
    saveCprState();
  }

  function hasVictimData() {
    return (
      state.cprElapsedSec > 0 ||
      state.cprEvents.length > 0 ||
      state.evda !== 'E' ||
      state.gcsY + state.gcsV + state.gcsM !== 15 ||
      state.wallaceExtraPalms > 0 ||
      Object.values(state.wallaceSelected).some(Boolean)
    );
  }

  function resetVictim() {
    resetCpr();
    Object.assign(state, { evda: 'E', gcsY: 4, gcsV: 5, gcsM: 6, wallaceChild: false, wallaceSelected: {}, wallaceExtraPalms: 0 });
  }

  function setActiveTool(toolId) {
    if (TOOLS.some((t) => t.id === toolId)) {
      state.activeTool = toolId;
    }
  }

  function render(container) {
    container.innerHTML = `
      <div class="chips-row" role="group" aria-label="Outils terrain">
        ${TOOLS.map(
          (t) => `
          <button class="chip ${state.activeTool === t.id ? 'active' : ''}" data-tool-tab="${t.id}">
            ${t.label}
          </button>
        `
        ).join('')}
      </div>
      <div id="tool-body"></div>
    `;

    container.querySelectorAll('[data-tool-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTool = btn.getAttribute('data-tool-tab');
        render(container);
      });
    });

    const body = container.querySelector('#tool-body');
    if (state.activeTool === 'cpr') renderCpr(body, container);
    else if (state.activeTool === 'glasgow') renderGlasgow(body, container);
    else if (state.activeTool === 'o2') renderO2(body, container);
    else if (state.activeTool === 'accouchement') renderAccouchement(body);
    else if (state.activeTool === 'wallace') renderWallace(body, container);
    else if (state.activeTool === 'normes') renderNormes(body);
  }

  // -------------------------------------------------------------------------
  // 1. MÉTRONOME & CHRONO RCP (LOGI/05)
  // -------------------------------------------------------------------------
  function renderCpr(body, rootContainer) {
    const cycleMax = state.cprMode === '30:2' ? 30 : state.cprMode === '15:2' ? 15 : 3;
    const rem = 120 - (state.cprElapsedSec % 120);

    body.innerHTML = `
      <div class="card" style="display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="protocol-code">FICHE 05 · 07-2026</span>
            <h2 class="protocol-title" style="margin-top:4px;">Métronome & Chrono RCP</h2>
          </div>
          <button id="cpr-sound-btn" class="icon-btn">
            ${state.cprSound ? '🔊 Son ON' : '🔇 Son OFF'}
          </button>
        </div>

        <div class="metrics-grid">
          <div class="metric-box danger">
            <div class="metric-label">Chrono total</div>
            <div class="metric-value" id="cpr-elapsed" style="font-size:1.25rem; font-family:monospace;">${formatMMSS(state.cprElapsedSec)}</div>
          </div>
          <div class="metric-box warning">
            <div class="metric-label">Relais / DAE (2 min)</div>
            <div class="metric-value" id="cpr-relay" style="font-size:1.25rem; font-family:monospace;">${formatMMSS(state.cprElapsedSec === 0 ? 120 : rem)}</div>
          </div>
          <div class="metric-box info">
            <div class="metric-label">Chocs DAE</div>
            <div class="metric-value" style="font-size:1.25rem; font-family:monospace;">${state.cprShocks}</div>
          </div>
          <div class="metric-box">
            <div class="metric-label">Cadence</div>
            <div class="metric-value" style="font-size:1.25rem; font-family:monospace;">${state.cprBpm} /min</div>
          </div>
        </div>

        <div style="text-align:center; padding:6px 0;">
          <div id="cpr-orb" class="cpr-orb">
            <span style="font-size:0.72rem; font-weight:800; text-transform:uppercase;">${state.cprMode}</span>
            <span id="cpr-beat-num" style="font-size:1.35rem; font-weight:900; font-family:monospace;">${state.cprBeatCount} / ${cycleMax}</span>
          </div>
          <div id="cpr-vent" class="cpr-vent" aria-live="polite"></div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          ${
            state.cprRunning
              ? `<button id="cpr-pause-btn" class="btn btn-secondary">⏸ Pause</button>`
              : `<button id="cpr-start-btn" class="btn btn-primary">▶ ${state.cprElapsedSec > 0 ? 'Reprendre' : 'Démarrer'} RCP</button>`
          }
          <button id="cpr-reset-btn" class="btn btn-secondary">↺ Réinitialiser</button>
        </div>
        ${state.cprInterrupted ? '<p class="alert-box alert-warning" style="margin:0;">Appli fermée pendant la RCP : le chrono a continué. Appuie sur « Reprendre ».</p>' : ''}

        <div class="field-grid">
          <div class="field">
            <label for="cpr-mode-select">Protocole (Fiche 05)</label>
            <select id="cpr-mode-select" class="select">
              <option value="30:2" ${state.cprMode === '30:2' ? 'selected' : ''}>Adulte — 30 : 2 (2 mains)</option>
              <option value="15:2" ${state.cprMode === '15:2' ? 'selected' : ''}>Enfant / Nourrisson — 15 : 2</option>
              <option value="3:1" ${state.cprMode === '3:1' ? 'selected' : ''}>Nouveau-né naissance — 3 : 1</option>
            </select>
          </div>
          <div class="field">
            <label for="cpr-bpm-select">Fréquence (100–120/min · nouveau-né 120)</label>
            <select id="cpr-bpm-select" class="select">
              <option value="100" ${state.cprBpm === 100 ? 'selected' : ''}>100 /min</option>
              <option value="110" ${state.cprBpm === 110 ? 'selected' : ''}>110 /min</option>
              <option value="120" ${state.cprBpm === 120 ? 'selected' : ''}>120 /min</option>
            </select>
          </div>
          <div class="field full">
            <label for="cpr-vent-select">Insufflations</label>
            <select id="cpr-vent-select" class="select">
              <option value="pause" ${state.cprVentPause ? 'selected' : ''}>Pause pour insuffler</option>
              <option value="continu" ${state.cprVentPause ? '' : 'selected'}>Compressions en continu</option>
            </select>
            <p style="margin:4px 0 0; font-size:0.78rem; color:var(--text-muted);">${state.cprVentPause ? `Pause de ${String(VENTILATION_MS[state.cprMode] / 1000).replace('.', ',')} s : réglage de l’appli. Le référentiel donne environ 1 s par insufflation, sans durée de pause.` : 'Le son ne s’arrête pas entre les cycles.'}</p>
          </div>
        </div>

        <div>
          <div class="section-label"><span>Horodatage rapide pour le SMUR</span></div>
          <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">
            <button class="btn btn-primary" data-cpr-ev="shock">⚡ +1 Choc DAE</button>
            <button class="btn btn-blue" data-cpr-ev="relais">🔄 Relais masseur</button>
            <button class="btn btn-secondary" data-cpr-ev="naloxone">💊 Naloxone nasale</button>
            <button class="btn btn-green" data-cpr-ev="rosc">❤️ Signes récupération</button>
          </div>
        </div>

        ${
          state.cprEvents.length
            ? `<div class="transmission-box">${state.cprEvents.join('\n')}</div>`
            : `<p style="margin:0; font-size:0.8rem; color:var(--text-muted);">Les événements horodatés (début RCP, chocs DAE, relais, Naloxone) s'affichent ici pour la transmission SMUR.</p>`
        }
      </div>
    `;

    const startBtn = body.querySelector('#cpr-start-btn');
    if (startBtn) startBtn.addEventListener('click', () => startCpr(rootContainer));
    const pauseBtn = body.querySelector('#cpr-pause-btn');
    if (pauseBtn) pauseBtn.addEventListener('click', () => pauseCpr(rootContainer));
    body.querySelector('#cpr-reset-btn').addEventListener('click', () => askResetCpr(rootContainer));

    body.querySelector('#cpr-sound-btn').addEventListener('click', () => {
      state.cprSound = !state.cprSound;
      playBeep(BEEP_END_CYCLE); // réactiver le son le fait entendre : pratique pour régler le volume
      render(rootContainer);
    });

    body.querySelector('#cpr-vent-select').addEventListener('change', (e) => {
      state.cprVentPause = e.target.value === 'pause';
      saveCprState();
      if (state.cprRunning) startCpr(rootContainer);
      else render(rootContainer);
    });

    body.querySelector('#cpr-mode-select').addEventListener('change', (e) => {
      state.cprMode = e.target.value;
      if (state.cprMode === '3:1') state.cprBpm = 120; // p. 284
      state.cprBeatCount = 0;
      if (state.cprRunning) startCpr(rootContainer);
      else render(rootContainer);
    });

    body.querySelector('#cpr-bpm-select').addEventListener('change', (e) => {
      state.cprBpm = Number(e.target.value);
      if (state.cprRunning) startCpr(rootContainer);
      else render(rootContainer);
    });

    body.querySelectorAll('[data-cpr-ev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-cpr-ev');
        const t = nowTimeStr();
        if (type === 'shock') {
          state.cprShocks += 1;
          state.cprEvents.unshift(`${t} — ⚡ Choc DAE n°${state.cprShocks} délivré`);
        } else if (type === 'relais') {
          state.cprEvents.unshift(`${t} — 🔄 Relais masseur effectué`);
        } else if (type === 'naloxone') {
          state.cprEvents.unshift(`${t} — 💊 Administration Naloxone nasale (renouvelable après 2 à 3 min)`);
        } else if (type === 'rosc') {
          state.cprEvents.unshift(`${t} — ❤️ Signes de récupération (garder strictement allongée, surveillance continue)`);
          saveCprState();
          pauseCpr(rootContainer);
          return;
        }
        saveCprState();
        render(rootContainer);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 2. EVDA & GLASGOW (LOGI/07)
  // -------------------------------------------------------------------------
  function renderGlasgow(body, rootContainer) {
    const total = state.gcsY + state.gcsV + state.gcsM;
    const tone = total > 12 ? 'success' : total === 3 ? 'danger' : 'warning';
    const verdict =
      total === 15
        ? 'Parfaitement consciente (15)'
        : total > 12
        ? 'Résultat normal selon le référentiel (supérieur à 12)'
        : total === 3
        ? 'Coma aréactif (3)'
        : 'Résultat anormal (12 ou moins) : fonction neurologique altérée, avis médical';

    // Tableau 7, p. 97
    const eyes = [
      { v: 4, t: 'Spontanée' },
      { v: 3, t: 'À la demande' },
      { v: 2, t: 'À la douleur' },
      { v: 1, t: 'Aucune' },
    ];
    const verbal = [
      { v: 5, t: 'Normale' },
      { v: 4, t: 'Confuse' },
      { v: 3, t: 'Paroles inappropriées' },
      { v: 2, t: 'Sons incompréhensibles' },
      { v: 1, t: 'Aucune' },
    ];
    const motor = [
      { v: 6, t: 'Normale' },
      { v: 5, t: 'Localise la douleur' },
      { v: 4, t: 'Retrait à la douleur' },
      { v: 3, t: 'Flexion anormale des membres' },
      { v: 2, t: 'Extension anormale (extension, enroulement des membres)' },
      { v: 1, t: 'Aucune' },
    ];

    const evdaItems = [
      { id: 'E', title: 'E — Éveillé', desc: 'Ouvre les yeux, répond et bouge spontanément' },
      { id: 'V', title: 'V — Voix', desc: 'Ouvre les yeux, parle ou exécute un ordre simple seulement quand on le lui demande' },
      { id: 'D', title: 'D — Douleur', desc: 'Réagit seulement à une pression sur la base d’un ongle (aucune autre stimulation)' },
      { id: 'A', title: 'A — Aréactif', desc: 'Inerte : aucune réaction à la voix ni à la douleur' },
    ];

    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="card">
          <div class="section-label"><span>Score rapide EVDA (Fiche 07)</span></div>
          <div class="quick-grid">
            ${evdaItems
              .map(
                (item) => `
              <button class="quick-btn ${state.evda === item.id ? (item.id === 'A' || item.id === 'D' ? 'critique' : 'procedure') : ''}" data-evda="${item.id}">
                <span class="quick-title">${item.title}</span>
                <span style="font-size:0.72rem; color:var(--text-muted);">${item.desc}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <h2 class="protocol-title">Score de Glasgow (GCS)</h2>
          </div>

          <div class="score-banner ${tone}">
            <div>
              <div style="font-size:0.74rem; font-weight:800; text-transform:uppercase; color:var(--text-muted);">
                Y${state.gcsY} · V${state.gcsV} · M${state.gcsM}
              </div>
              <div style="font-size:0.88rem; font-weight:700; margin-top:3px;">${verdict}</div>
            </div>
            <div class="score-big">${total}/15</div>
          </div>

          <div>
            <div class="section-label"><span>Ouverture des Yeux (Y)</span><span>${state.gcsY}/4</span></div>
            <div class="option-grid">
              ${eyes
                .map(
                  (o) => `
                <button class="option-btn ${state.gcsY === o.v ? 'selected' : ''}" data-gcs-y="${o.v}">
                  <span>${o.t}</span><strong>${o.v}</strong>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div>
            <div class="section-label"><span>Réponse Verbale (V)</span><span>${state.gcsV}/5</span></div>
            <div class="option-grid">
              ${verbal
                .map(
                  (o) => `
                <button class="option-btn ${state.gcsV === o.v ? 'selected' : ''}" data-gcs-v="${o.v}">
                  <span>${o.t}</span><strong>${o.v}</strong>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div>
            <div class="section-label"><span>Réponse Motrice (M)</span><span>${state.gcsM}/6</span></div>
            <div class="option-grid">
              ${motor
                .map(
                  (o) => `
                <button class="option-btn ${state.gcsM === o.v ? 'selected' : ''}" data-gcs-m="${o.v}">
                  <span>${o.t}</span><strong>${o.v}</strong>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-evda]').forEach((b) =>
      b.addEventListener('click', () => {
        state.evda = b.getAttribute('data-evda');
        render(rootContainer);
      })
    );
    body.querySelectorAll('[data-gcs-y]').forEach((b) =>
      b.addEventListener('click', () => {
        state.gcsY = Number(b.getAttribute('data-gcs-y'));
        render(rootContainer);
      })
    );
    body.querySelectorAll('[data-gcs-v]').forEach((b) =>
      b.addEventListener('click', () => {
        state.gcsV = Number(b.getAttribute('data-gcs-v'));
        render(rootContainer);
      })
    );
    body.querySelectorAll('[data-gcs-m]').forEach((b) =>
      b.addEventListener('click', () => {
        state.gcsM = Number(b.getAttribute('data-gcs-m'));
        render(rootContainer);
      })
    );
  }

  // -------------------------------------------------------------------------
  // 3. AUTONOMIE O₂ & ÉCHELLE DGSCGC 2026 (LOGI/07)
  // -------------------------------------------------------------------------
  function renderO2(body, rootContainer) {
    // p. 111 : quantité (L) = pression (bar) × volume (L) ; durée = quantité / débit
    const o2Calc = () => {
      const liters = state.o2Pressure * state.o2Volume;
      const mins = state.o2Flow > 0 ? Math.floor(liters / state.o2Flow) : 0;
      const h = Math.floor(mins / 60);
      return {
        duration: h > 0 ? `${h}h ${String(mins % 60).padStart(2, '0')} min` : `${mins} min`,
        sub: `${liters} L = ${state.o2Pressure} bar × ${state.o2Volume} L, à ${state.o2Flow} L/min`,
      };
    };
    const o2 = o2Calc();

    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="card" style="display:flex; flex-direction:column; gap:12px;">
          <h2 class="protocol-title">Calculateur d’Autonomie Bouteille O₂</h2>

          <div class="score-banner">
            <div>
              <div style="font-size:0.74rem; font-weight:800; text-transform:uppercase; color:var(--text-muted);">
                Autonomie jusqu’à bouteille vide
              </div>
              <div id="o2-sub" style="font-size:0.84rem; color:var(--text-muted); margin-top:2px;">
                ${o2.sub}
              </div>
            </div>
            <div id="o2-duration" class="score-big">${o2.duration}</div>
          </div>
          <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">Aucune réserve n’est déduite : prévois de changer la bouteille avant.</p>

          <div class="field-grid">
            <div class="field full">
              <label>Volume bouteille</label>
              <select id="o2-vol" class="select">
                ${window.SUAP.CONSTANTES.oxygenBottles
                  .map(
                    (b) =>
                      `<option value="${b.volumeLiters}" ${state.o2Volume === b.volumeLiters ? 'selected' : ''}>${b.label}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="field">
              <label>Pression manomètre (bar)</label>
              <input id="o2-press" class="input" type="number" min="0" max="300" step="10" value="${state.o2Pressure}" />
            </div>
            <div class="field">
              <label>Débit administré (L/min)</label>
              <input id="o2-flow" class="input" type="number" min="1" max="15" step="1" value="${state.o2Flow}" />
            </div>
          </div>

          <div class="chips-row">
            ${[2, 6, 9, 12, 15]
              .map(
                (f) =>
                  `<button class="chip ${state.o2Flow === f ? 'active' : ''}" data-o2-preset="${f}">${f} L/min</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:10px;">
          <div class="section-label"><span>Débits par dispositif (PSE 2026, p. 115)</span></div>
          ${window.SUAP.CONSTANTES.oxygenScale
            .map(
              (s) => `
            <div class="subcard tone-${s.color === 'red' ? 'danger' : s.color === 'amber' ? 'warning' : 'info'}">
              <div class="subcard-head">
                <h4 class="subcard-title">${s.device}</h4>
                <span class="badge badge-pse2">${s.range}</span>
              </div>
              <p style="margin:0; font-size:0.82rem;">${s.note}</p>
            </div>
          `
            )
            .join('')}
          <p style="margin:0; font-size:0.82rem;"><strong>Objectifs :</strong> SpO₂ 94 à 98 % (adulte, enfant, nourrisson) · 89 à 94 % chez l’insuffisant respiratoire chronique.</p>
        </div>
      </div>
    `;

    function updateO2Result() {
      const r = o2Calc();
      body.querySelector('#o2-sub').textContent = r.sub;
      body.querySelector('#o2-duration').textContent = r.duration;
      body.querySelectorAll('[data-o2-preset]').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.getAttribute('data-o2-preset')) === state.o2Flow);
      });
    }

    body.querySelector('#o2-vol').addEventListener('change', (e) => {
      state.o2Volume = Number(e.target.value);
      updateO2Result();
    });
    body.querySelector('#o2-press').addEventListener('input', (e) => {
      state.o2Pressure = Math.max(0, Number(e.target.value) || 0);
      updateO2Result();
    });
    body.querySelector('#o2-flow').addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (val > 0) {
        state.o2Flow = Math.min(30, val);
        updateO2Result();
      }
    });
    body.querySelectorAll('[data-o2-preset]').forEach((b) =>
      b.addEventListener('click', () => {
        state.o2Flow = Number(b.getAttribute('data-o2-preset'));
        render(rootContainer);
      })
    );
  }

  // -------------------------------------------------------------------------
  // 4. ACCOUCHEMENT : ÉLÉMENTS À TRANSMETTRE (LOGI/13, p. 280-281)
  // -------------------------------------------------------------------------
  function renderAccouchement(body) {
    const items = [
      'Date et lieu prévus pour l’accouchement',
      'Contractions : début, durée, intervalle',
      'Perte des eaux : heure, liquide transparent, trouble ou sanglant',
      'Perte de sang',
      'La mère sent le bébé bouger',
      'Grossesse suivie ou non',
      'Problèmes : malformation, diabète, hypertension, œdèmes',
      'Grossesse simple ou multiple',
      'Accouchement prévu : voie basse ou césarienne ; présentation tête, siège ou épaule',
      'Accouchements déjà réalisés et leur déroulement',
    ];
    body.innerHTML = `
      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <h2 class="protocol-title">Accouchement inopiné</h2>
        <div class="alert-box alert-danger">
          <h4>Accouchement imminent si</h4>
          <p style="margin:0;"><strong>Envie irrépressible de pousser</strong> après la rupture de la poche des eaux, ou <strong>tête visible à la vulve</strong>.</p>
        </div>
        <p style="margin:0; font-size:0.86rem;">Installer sur le côté, de préférence gauche. Jamais sur le dos.</p>
        <div class="section-label"><span>À recueillir, puis demander un avis médical</span></div>
        ${items
          .map(
            (t) => `
          <label class="option-btn" style="justify-content:flex-start; gap:10px; cursor:pointer;">
            <input type="checkbox" style="width:20px; height:20px; flex:none;" />
            <span>${t}</span>
          </label>`
          )
          .join('')}
        <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">Référentiel PSE juillet 2026, p. 280-281. Il ne contient pas de score de Malinas.</p>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // 5. RÈGLE DE WALLACE — BRÛLURES (LOGI/10)
  // -------------------------------------------------------------------------
  // Enfant et nourrisson : pas de zones, le référentiel ne donne que la paume = 1 % (p. 202)
  // et le seuil de refroidissement de 10 % (p. 203).
  function renderWallace(body, rootContainer) {
    const child = state.wallaceChild;
    const limit = child ? 10 : 20;
    const zones = [
      { id: 'tete', label: 'Tête & Cou', pct: 9 },
      { id: 'tronc-ant', label: 'Tronc Antérieur', pct: 18 },
      { id: 'tronc-post', label: 'Tronc Postérieur', pct: 18 },
      { id: 'bras-d', label: 'Membre Sup. Droit', pct: 9 },
      { id: 'bras-g', label: 'Membre Sup. Gauche', pct: 9 },
      { id: 'jambe-d', label: 'Membre Inf. Droit', pct: 18 },
      { id: 'jambe-g', label: 'Membre Inf. Gauche', pct: 18 },
      { id: 'perinee', label: 'Organes génitaux / Périnée', pct: 1 },
    ];

    const zonesSum = child ? 0 : zones.reduce((acc, z) => acc + (state.wallaceSelected[z.id] ? z.pct : 0), 0);
    const total = Math.min(100, zonesSum + state.wallaceExtraPalms);
    const tone = total >= limit ? 'danger' : 'success';
    const verdict =
      total >= limit
        ? `${limit} % ou plus : surface trop étendue pour refroidir`
        : `Moins de ${limit} % : surface compatible avec le refroidissement`;

    const palmCounter = `
        <div class="subcard">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <div style="font-weight:800; font-size:0.86rem;">${child ? 'Paume + doigts de l’enfant = 1 %' : 'Petites surfaces (paume + doigts de la victime = 1 %)'}</div>
              <div style="font-size:0.76rem; color:var(--text-muted);">${child ? 'Sa main à lui, pas la tienne. Compte combien de fois elle couvre la brûlure.' : 'À ajouter aux zones'}</div>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button id="palm-minus" class="icon-btn" aria-label="Retirer une paume">−</button>
              <strong style="min-width:34px; text-align:center;">${child ? '' : '+'}${state.wallaceExtraPalms}%</strong>
              <button id="palm-plus" class="icon-btn" aria-label="Ajouter une paume">+</button>
            </div>
          </div>
        </div>`;

    body.innerHTML = `
      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <h2 class="protocol-title">${child ? 'Surface brûlée : enfant' : 'Règle de Wallace : adulte'}</h2>
          <button id="wallace-reset" class="icon-btn">↺ Zéro</button>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;" role="group" aria-label="Âge de la victime">
          <button class="option-btn ${child ? '' : 'selected'}" data-wallace-child="0" aria-pressed="${!child}" style="justify-content:center;">Adulte</button>
          <button class="option-btn ${child ? 'selected' : ''}" data-wallace-child="1" aria-pressed="${child}" style="justify-content:center;">Enfant / Nourrisson</button>
        </div>

        <div class="score-banner ${tone}">
          <div style="font-size:0.84rem; font-weight:700;">${verdict}</div>
          <div class="score-big">${total}%</div>
        </div>
        ${child ? palmCounter : ''}
        <p style="margin:0; font-size:0.8rem;">Brûlure thermique : refroidir seulement si, en plus, victime consciente, pas de détresse circulatoire et brûlure de moins de 30 minutes.${child ? ' Chez le jeune enfant, surveiller tout signe de refroidissement excessif du corps.' : ''}</p>
        <p style="margin:0; font-size:0.8rem;"><strong>Grave quelle que soit la surface :</strong> cloques plus grandes que la moitié de la paume, aspect blanchâtre ou noirâtre, circulaire, visage, cou, mains, articulations, orifices naturels, ${child ? 'rougeur étendue, ' : ''}origine chimique, électrique ou radiologique.</p>

        ${child ? '' : `<div class="wallace-grid">
          ${zones
            .map(
              (z) => `
            <button class="wallace-btn ${state.wallaceSelected[z.id] ? 'selected' : ''}" data-wallace="${z.id}">
              <span>${z.label}</span>
              <span class="badge ${state.wallaceSelected[z.id] ? 'badge-danger' : 'badge-pse2'}">${z.pct}%</span>
            </button>
          `
            )
            .join('')}
        </div>`}

        ${child ? '' : palmCounter}
        <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">${child ? 'Référentiel PSE juillet 2026, p. 201 à 203. Pas de zones ici : il n’en donne pas pour l’enfant, et celles de l’adulte sont faussées à cet âge.' : 'Le référentiel PSE 2026 cite la règle de Wallace pour l’adulte (p. 202) sans donner les pourcentages par zone : ceux affichés ici viennent de la règle de Wallace usuelle.'}</p>
      </div>
    `;

    body.querySelectorAll('[data-wallace-child]').forEach((b) =>
      b.addEventListener('click', () => {
        state.wallaceChild = b.getAttribute('data-wallace-child') === '1';
        state.wallaceSelected = {};
        render(rootContainer);
      })
    );
    body.querySelectorAll('[data-wallace]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-wallace');
        state.wallaceSelected[id] = !state.wallaceSelected[id];
        render(rootContainer);
      })
    );
    body.querySelector('#palm-plus').addEventListener('click', () => {
      state.wallaceExtraPalms = Math.min(100, state.wallaceExtraPalms + 1);
      render(rootContainer);
    });
    body.querySelector('#palm-minus').addEventListener('click', () => {
      state.wallaceExtraPalms = Math.max(0, state.wallaceExtraPalms - 1);
      render(rootContainer);
    });
    body.querySelector('#wallace-reset').addEventListener('click', () => {
      state.wallaceSelected = {};
      state.wallaceExtraPalms = 0;
      render(rootContainer);
    });
  }

  // -------------------------------------------------------------------------
  // 6. NORMES CONSTANTES PAR ÂGE
  // -------------------------------------------------------------------------
  function renderNormes(body) {
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>Constantes & Paramètres RCP par âge</span></div>
        <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">
          Référentiel PSE juillet 2026, p. 83, 88, 91, 136, 139, 142, 166, 169 et 284. Il ne donne ni seuil d’alerte par âge ni chiffre de pression artérielle chez l’enfant.
        </p>
        ${window.SUAP.CONSTANTES.ageNorms
          .map(
            (n) => `
          <div class="card" style="display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div>
                <h3 class="protocol-title" style="font-size:1rem;">${n.label}</h3>
                <span style="font-size:0.78rem; color:var(--text-muted);">Compressions : ${n.cprDepth}</span>
              </div>
              <span class="badge badge-danger">${n.cprRatio}</span>
            </div>
            <div class="metrics-grid">
              <div class="metric-box">
                <div class="metric-label">FR normale</div>
                <div class="metric-value">${n.frNormal}</div>
                <div style="font-size:0.7rem; color:var(--amber);">${n.frAlert}</div>
              </div>
              <div class="metric-box">
                <div class="metric-label">FC normale</div>
                <div class="metric-value">${n.fcNormal}</div>
                <div style="font-size:0.7rem; color:var(--red);">${n.fcAlert}</div>
              </div>
              <div class="metric-box">
                <div class="metric-label">Pression Artérielle</div>
                <div class="metric-value">${n.pasNormal}</div>
                <div style="font-size:0.7rem; color:var(--red);">${n.pasAlert}</div>
              </div>
              <div class="metric-box info">
                <div class="metric-label">Insufflations seules</div>
                <div class="metric-value">${n.ventilationSeule}</div>
                <div style="font-size:0.7rem; color:var(--text-muted);">ACR : ${n.o2Acr}</div>
              </div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  window.SUAP.OutilsModule = {
    render,
    setActiveTool,
    hasVictimData,
    resetVictim,
  };
})();
