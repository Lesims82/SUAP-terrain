window.SUAP = window.SUAP || {};

(function () {
  const TOOLS = [
    { id: 'normes', label: 'Normes Âge' },
    { id: 'cpr', label: 'Métronome RCP' },
    { id: 'glasgow', label: 'EVDA / Glasgow' },
    { id: 'o2', label: 'Autonomie O₂' },
    { id: 'malinas', label: 'Malinas' },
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

  const state = {
    activeTool: 'normes',
    // CPR state
    cprRunning: false,
    cprBpm: (savedCpr && Number(savedCpr.cprBpm)) || 110,
    cprMode: (savedCpr && savedCpr.cprMode) || '30:2',
    cprSound: true,
    cprStartTime: null,
    cprElapsedSec: (savedCpr && Number(savedCpr.cprElapsedSec)) || 0,
    cprBeatCount: 0,
    cprShocks: (savedCpr && Number(savedCpr.cprShocks)) || 0,
    cprEvents: (savedCpr && Array.isArray(savedCpr.cprEvents) ? savedCpr.cprEvents : []),
    cprLastRelayMark: 0,
    cprBeatTimer: null,
    cprClockTimer: null,
    audioCtx: null,
    wakeLock: null,
    // Glasgow & EVDA
    evda: 'E',
    gcsPed: false,
    gcsY: 4,
    gcsV: 5,
    gcsM: 6,
    // O2
    o2Volume: 5,
    o2Pressure: 150,
    o2Flow: 15,
    // Malinas
    malinas: [0, 0, 0, 0, 0],
    // Wallace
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

  function playBeep(freq, durationMs) {
    if (!state.cprSound) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!state.audioCtx) state.audioCtx = new AudioContextClass();
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, state.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start();
      osc.stop(state.audioCtx.currentTime + durationMs / 1000);
    } catch (_) {
      // AudioContext blocked or unsupported
    }
  }

  function stopCprTimers() {
    if (state.cprBeatTimer) {
      clearInterval(state.cprBeatTimer);
      state.cprBeatTimer = null;
    }
    if (state.cprClockTimer) {
      clearInterval(state.cprClockTimer);
      state.cprClockTimer = null;
    }
  }

  function startCpr(container) {
    stopCprTimers();
    state.cprRunning = true;
    acquireWakeLock();
    if (!state.cprStartTime && state.cprElapsedSec === 0) {
      state.cprStartTime = Date.now();
      state.cprEvents.unshift(`${nowTimeStr()} — Début RCP (${state.cprMode})`);
      saveCprState();
    } else {
      state.cprStartTime = Date.now() - state.cprElapsedSec * 1000;
    }

    const cycleMax = state.cprMode === '30:2' ? 30 : state.cprMode === '15:2' ? 15 : 3;
    const intervalMs = Math.round(60000 / state.cprBpm);

    const tickBeat = () => {
      state.cprBeatCount = (state.cprBeatCount % cycleMax) + 1;
      const isEndCycle = state.cprBeatCount === cycleMax;
      playBeep(isEndCycle ? 1040 : 720, isEndCycle ? 120 : 55);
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
    };

    tickBeat();
    state.cprBeatTimer = setInterval(tickBeat, intervalMs);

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
        playBeep(1320, 350);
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

  function resetCpr(container) {
    state.cprRunning = false;
    stopCprTimers();
    releaseWakeLock();
    state.cprStartTime = null;
    state.cprElapsedSec = 0;
    state.cprBeatCount = 0;
    state.cprShocks = 0;
    state.cprEvents = [];
    state.cprLastRelayMark = 0;
    saveCprState();
    render(container);
  }

  function setActiveTool(toolId) {
    if (TOOLS.some((t) => t.id === toolId)) {
      state.activeTool = toolId;
    }
  }

  function render(container) {
    container.innerHTML = `
      <div class="chips-row" role="tablist" aria-label="Outils terrain">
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
    else if (state.activeTool === 'malinas') renderMalinas(body, container);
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
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          ${
            state.cprRunning
              ? `<button id="cpr-pause-btn" class="btn btn-secondary">⏸ Pause</button>`
              : `<button id="cpr-start-btn" class="btn btn-primary">▶ Démarrer RCP</button>`
          }
          <button id="cpr-reset-btn" class="btn btn-secondary">↺ Réinitialiser</button>
        </div>

        <div class="field-grid">
          <div class="field">
            <label>Protocole (Fiche 05)</label>
            <select id="cpr-mode-select" class="select">
              <option value="30:2" ${state.cprMode === '30:2' ? 'selected' : ''}>Adulte — 30 : 2 (2 mains)</option>
              <option value="15:2" ${state.cprMode === '15:2' ? 'selected' : ''}>Enfant / Nourrisson — 15 : 2</option>
              <option value="3:1" ${state.cprMode === '3:1' ? 'selected' : ''}>Nouveau-né naissance — 3 : 1</option>
            </select>
          </div>
          <div class="field">
            <label>Fréquence (100–120/min)</label>
            <select id="cpr-bpm-select" class="select">
              <option value="100" ${state.cprBpm === 100 ? 'selected' : ''}>100 /min</option>
              <option value="110" ${state.cprBpm === 110 ? 'selected' : ''}>110 /min (Optimal)</option>
              <option value="120" ${state.cprBpm === 120 ? 'selected' : ''}>120 /min</option>
            </select>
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
    body.querySelector('#cpr-reset-btn').addEventListener('click', () => resetCpr(rootContainer));

    body.querySelector('#cpr-sound-btn').addEventListener('click', () => {
      state.cprSound = !state.cprSound;
      render(rootContainer);
    });

    body.querySelector('#cpr-mode-select').addEventListener('change', (e) => {
      state.cprMode = e.target.value;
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
          state.cprEvents.unshift(`${t} — 💊 Administration Naloxone nasale (renouvelable / 3 min)`);
        } else if (type === 'rosc') {
          state.cprEvents.unshift(`${t} — ❤️ Signes de récupération (garder sur le dos, surveillance continue)`);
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
    const tone = total <= 8 ? 'danger' : total <= 12 ? 'warning' : 'success';
    const verdict =
      total <= 8
        ? 'COMA GRAVE (≤ 8) — Protection VA + SMUR immédiat'
        : total <= 12
        ? 'Altération modérée (9–12) — Surveillance rapprochée + Avis médical'
        : total < 15
        ? 'Altération légère (13–14) — Surveillance + Avis médical'
        : 'Conscience normale (15/15)';

    const eyes = [
      { v: 4, t: 'Spontanée' },
      { v: 3, t: 'À la demande verbale / bruit' },
      { v: 2, t: 'À la stimulation douloureuse' },
      { v: 1, t: 'Aucune ouverture' },
    ];

    const verbal = state.gcsPed
      ? [
          { v: 5, t: 'Sourit, babille, suit du regard' },
          { v: 4, t: 'Pleurs consolables' },
          { v: 3, t: 'Pleurs persistants / gémit à la douleur' },
          { v: 2, t: 'Agité, inconsolable' },
          { v: 1, t: 'Aucune réponse vocale' },
        ]
      : [
          { v: 5, t: 'Orientée, cohérente' },
          { v: 4, t: 'Confuse, désorientée' },
          { v: 3, t: 'Mots inappropriés' },
          { v: 2, t: 'Sons incompréhensibles' },
          { v: 1, t: 'Aucune réponse verbale' },
        ];

    const motor = state.gcsPed
      ? [
          { v: 6, t: 'Mouvements spontanés normaux' },
          { v: 5, t: 'Retrait au toucher' },
          { v: 4, t: 'Retrait à la douleur' },
          { v: 3, t: 'Flexion anormale (décortication)' },
          { v: 2, t: 'Extension anormale (décérébration)' },
          { v: 1, t: 'Aucune réponse motrice' },
        ]
      : [
          { v: 6, t: 'Obéit aux ordres simples' },
          { v: 5, t: 'Orientée à la douleur (chasse la main)' },
          { v: 4, t: 'Évitement / retrait à la douleur' },
          { v: 3, t: 'Flexion anormale (décortication)' },
          { v: 2, t: 'Extension anormale (décérébration)' },
          { v: 1, t: 'Aucune réponse motrice' },
        ];

    const evdaItems = [
      { id: 'E', title: 'E — Éveillé', desc: 'Yeux ouverts, répond spontanément' },
      { id: 'V', title: 'V — Voix', desc: 'Réagit uniquement à l’appel / ordre verbal' },
      { id: 'D', title: 'D — Douleur', desc: 'Réagit uniquement à une pression à la base d’un ongle (aucune autre stimulation douloureuse)' },
      { id: 'A', title: 'A — Aréactif', desc: 'Aucune réaction → Urgence vitale immédiate' },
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
            ${state.gcsPed ? '<span style="font-size:0.74rem; color:var(--text-muted);">Version pédiatrique absente du référentiel PSE 2026</span>' : ''}
            <button id="gcs-ped-toggle" class="chip ${state.gcsPed ? 'active' : ''}">
              ${state.gcsPed ? '👶 Mode Pédiatrique (< 2 ans)' : '🧑 Mode Adulte / Enfant'}
            </button>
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
    body.querySelector('#gcs-ped-toggle').addEventListener('click', () => {
      state.gcsPed = !state.gcsPed;
      render(rootContainer);
    });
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
    const usablePressure = Math.max(0, state.o2Pressure - 10); // Marge de sécurité 10 bars
    const totalLitersUsable = usablePressure * state.o2Volume;
    const rawLiters = state.o2Pressure * state.o2Volume;
    const minsUsable = state.o2Flow > 0 ? Math.floor(totalLitersUsable / state.o2Flow) : 0;
    const minsRaw = state.o2Flow > 0 ? Math.floor(rawLiters / state.o2Flow) : 0;

    const hours = Math.floor(minsUsable / 60);
    const remMins = minsUsable % 60;
    const durationStr = hours > 0 ? `${hours}h ${String(remMins).padStart(2, '0')} min` : `${minsUsable} min`;
    const tone = minsUsable < 15 ? 'danger' : minsUsable < 30 ? 'warning' : 'success';

    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="card" style="display:flex; flex-direction:column; gap:12px;">
          <h2 class="protocol-title">Calculateur d’Autonomie Bouteille O₂</h2>

          <div id="o2-banner" class="score-banner ${tone}">
            <div>
              <div style="font-size:0.74rem; font-weight:800; text-transform:uppercase; color:var(--text-muted);">
                Autonomie utile (marge 10 bar)
              </div>
              <div id="o2-sub" style="font-size:0.84rem; color:var(--text-muted); margin-top:2px;">
                Total brut : ${minsRaw} min (${rawLiters} L) · Utile : ${totalLitersUsable} L
              </div>
            </div>
            <div id="o2-duration" class="score-big">${durationStr}</div>
          </div>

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
            ${[3, 6, 9, 12, 15]
              .map(
                (f) =>
                  `<button class="chip ${state.o2Flow === f ? 'active' : ''}" data-o2-preset="${f}">${f} L/min</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:10px;">
          <div class="section-label"><span>Échelle officielle O₂ — Fiche 07 (Juillet 2026)</span></div>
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
        </div>
      </div>
    `;

    function updateO2Result() {
      const uP = Math.max(0, state.o2Pressure - 10);
      const tLU = uP * state.o2Volume;
      const rL = state.o2Pressure * state.o2Volume;
      const mU = state.o2Flow > 0 ? Math.floor(tLU / state.o2Flow) : 0;
      const mR = state.o2Flow > 0 ? Math.floor(rL / state.o2Flow) : 0;
      const h = Math.floor(mU / 60);
      const rM = mU % 60;
      const dStr = h > 0 ? `${h}h ${String(rM).padStart(2, '0')} min` : `${mU} min`;
      const t = mU < 15 ? 'danger' : mU < 30 ? 'warning' : 'success';
      const banner = body.querySelector('#o2-banner');
      const sub = body.querySelector('#o2-sub');
      const dur = body.querySelector('#o2-duration');
      if (banner) banner.className = `score-banner ${t}`;
      if (sub) sub.textContent = `Total brut : ${mR} min (${rL} L) · Utile : ${tLU} L`;
      if (dur) dur.textContent = dStr;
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
  // 4. SCORE DE MALINAS (ACCOUCHEMENT — LOGI/13)
  // -------------------------------------------------------------------------
  function renderMalinas(body, rootContainer) {
    const criteria = [
      { name: 'Parité (nombre de grossesses antérieures)', opts: ['1re grossesse (0)', '2e grossesse (1)', '≥ 3e grossesse (2)'] },
      { name: 'Durée du travail', opts: ['< 3 heures (0)', '3 à 5 heures (1)', '> 6 heures (2)'] },
      { name: 'Durée des contractions', opts: ['< 1 minute (0)', '1 minute (1)', '> 1 minute (2)'] },
      { name: 'Intervalle entre contractions', opts: ['> 5 minutes (0)', '3 à 5 minutes (1)', '< 3 minutes (2)'] },
      { name: 'Perte des eaux', opts: ['Non (0)', 'Récente < 1 h (1)', 'Ancienne > 1 h (2)'] },
    ];

    const score = state.malinas.reduce((a, b) => a + b, 0);
    const tone = score >= 5 ? 'danger' : score >= 3 ? 'warning' : 'success';
    const verdict =
      score >= 5
        ? 'ACCOUCHEMENT IMMINENT (≥ 5) — Ne pas transporter ! Préparer l’accouchement sur place + SMUR.'
        : 'Score < 5 — Avis médical SAMU pour transport maternité (décubitus latéral gauche) sauf envie irrépressible de pousser.';

    body.innerHTML = `
      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <h2 class="protocol-title">Score de Malinas — Accouchement Inopiné</h2>
        <span style="font-size:0.74rem; color:var(--text-muted);">Score absent du référentiel PSE 2026 : aide à la transmission, l’avis médical décide.</span>

        <div class="score-banner ${tone}">
          <div style="font-size:0.86rem; font-weight:700;">${verdict}</div>
          <div class="score-big">${score}/10</div>
        </div>

        ${criteria
          .map(
            (c, idx) => `
          <div>
            <div class="section-label"><span>${c.name}</span><span>${state.malinas[idx]} pt</span></div>
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
              ${c.opts
                .map(
                  (label, val) => `
                <button class="option-btn ${state.malinas[idx] === val ? 'selected' : ''}" style="justify-content:center; text-align:center; font-size:0.78rem; padding:8px 6px;" data-mal-idx="${idx}" data-mal-val="${val}">
                  ${label}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
          )
          .join('')}

        <div class="alert-box alert-danger">
          <h4>⚠️ Règle absolue terrain</h4>
          <p style="margin:0;">Quelle que soit la valeur du score : <strong>envie irrépressible de pousser</strong> ou <strong>tête visible à la vulve</strong> = accouchement sur place immédiat !</p>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-mal-idx]').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-mal-idx'));
        const val = Number(b.getAttribute('data-mal-val'));
        state.malinas[idx] = val;
        render(rootContainer);
      })
    );
  }

  // -------------------------------------------------------------------------
  // 5. RÈGLE DE WALLACE — BRÛLURES (LOGI/10)
  // -------------------------------------------------------------------------
  function renderWallace(body, rootContainer) {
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

    const zonesSum = zones.reduce((acc, z) => acc + (state.wallaceSelected[z.id] ? z.pct : 0), 0);
    const total = Math.min(100, zonesSum + state.wallaceExtraPalms);
    const tone = total >= 20 ? 'danger' : total >= 10 ? 'warning' : 'success';
    const verdict =
      total >= 20
        ? 'BRÛLURE GRAVE ADULTE (≥ 20 %) — Avis SMUR urgent, attention au risque d’hypothermie au refroidissement !'
        : total >= 10
        ? 'BRÛLURE GRAVE ENFANT / SUJET ÂGÉ (≥ 10 %) — Avis médical urgent.'
        : 'Surface < 10 % (vérifier si localisation grave : face, mains, pieds, périnée, articulations, circulaire).';

    body.innerHTML = `
      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <h2 class="protocol-title">Règle de Wallace (Adulte)</h2>
          <button id="wallace-reset" class="icon-btn">↺ Zéro</button>
        </div>

        <div class="score-banner ${tone}">
          <div style="font-size:0.84rem; font-weight:700;">${verdict}</div>
          <div class="score-big">${total}%</div>
        </div>

        <div class="wallace-grid">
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
        </div>

        <div class="subcard">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <div style="font-weight:800; font-size:0.86rem;">Petites surfaces (Paume + doigts victime = 1%)</div>
              <div style="font-size:0.76rem; color:var(--text-muted);">Utile chez l’enfant ou pour ajuster finement</div>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button id="palm-minus" class="icon-btn">−</button>
              <strong style="min-width:34px; text-align:center;">+${state.wallaceExtraPalms}%</strong>
              <button id="palm-plus" class="icon-btn">+</button>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-wallace]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-wallace');
        state.wallaceSelected[id] = !state.wallaceSelected[id];
        render(rootContainer);
      })
    );
    body.querySelector('#palm-plus').addEventListener('click', () => {
      state.wallaceExtraPalms = Math.min(20, state.wallaceExtraPalms + 1);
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
    // * = valeur absente du référentiel PSE juillet 2026
    const star = (n, field) => (n.notInReferentiel.includes(field) ? ' *' : '');
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>Constantes & Paramètres RCP par âge</span></div>
        <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">
          Référentiel PSE juillet 2026 (p. 83, 88, 139), sauf les valeurs marquées * : repères absents de ce référentiel, à confirmer avec ton SDIS.
        </p>
        ${window.SUAP.CONSTANTES.ageNorms
          .map(
            (n) => `
          <div class="card" style="display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div>
                <h3 class="protocol-title" style="font-size:1rem;">${n.label}</h3>
                <span style="font-size:0.78rem; color:var(--text-muted);">${n.ageRange} · Poids approx. ${n.weightApprox}</span>
              </div>
              <span class="badge badge-danger">${n.cprRatio}</span>
            </div>
            <div class="metrics-grid">
              <div class="metric-box">
                <div class="metric-label">FR normale</div>
                <div class="metric-value">${n.frNormal}</div>
                <div style="font-size:0.7rem; color:var(--amber);">${n.frAlert}${star(n, 'frAlert')}</div>
              </div>
              <div class="metric-box">
                <div class="metric-label">FC normale</div>
                <div class="metric-value">${n.fcNormal}</div>
                <div style="font-size:0.7rem; color:var(--red);">${n.fcAlert}${star(n, 'fcAlert')}</div>
              </div>
              <div class="metric-box">
                <div class="metric-label">Pression Artérielle</div>
                <div class="metric-value">${n.pasNormal}${star(n, 'pasNormal')}</div>
                <div style="font-size:0.7rem; color:var(--red);">Alerte ${n.pasAlert}${star(n, 'pasAlert')}</div>
              </div>
              <div class="metric-box info">
                <div class="metric-label">Ventil. seule</div>
                <div class="metric-value">${n.ventilationSeule}</div>
                <div style="font-size:0.7rem; color:var(--text-muted);">O₂ ACR : ${n.o2Acr}</div>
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
  };
})();
