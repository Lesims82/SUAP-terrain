window.SUAP = window.SUAP || {};

(function () {
  const CHECKS_STORAGE_KEY = 'suap_terrain_checks_v1';

  function loadCheckedSteps() {
    try {
      const raw = localStorage.getItem(CHECKS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveCheckedSteps() {
    try {
      localStorage.setItem(CHECKS_STORAGE_KEY, JSON.stringify(state.checkedSteps));
    } catch (_) {}
  }

  const state = {
    query: '',
    category: 'all',
    activeProtocolId: null,
    navStack: [],
    hasPushedHistory: false,
    checkedSteps: loadCheckedSteps(),
  };

  function linkifyText(str) {
    const escaped = escapeHtml(str);
    return escaped.replace(
      /\[(?:Fiche\s*)?(\d{2})(?:\s*(?:[-–·]\s*)?([^\]]*))?\]/gi,
      (match, num, extra) => {
        const targetId = `logi-${num}`;
        const exists = window.SUAP.PROTOCOLS.some((p) => p.id === targetId);
        if (!exists) return match;
        const cleanExtra = (extra || '').trim();
        const label = cleanExtra ? `Fiche ${num} · ${cleanExtra}` : `Fiche ${num}`;
        return `<button type="button" class="inline-fiche-link" data-jump-protocol="${targetId}">${label} ↗</button>`;
      }
    );
  }

  function normalize(str) {
    return (str || '')
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function filterProtocols() {
    const q = normalize(state.query.trim());
    return window.SUAP.PROTOCOLS.filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (!q) return true;
      const haystack = normalize(
        [
          p.code,
          p.title,
          p.shortTitle,
          p.summary,
          ...(p.keywords || []),
          ...(p.steps || []).flatMap((s) => [s.title, ...s.details]),
          ...(p.subCards || []).flatMap((c) => [c.title, ...c.bullets]),
        ].join(' ')
      );
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }

  function render(container) {
    const quickItems = window.SUAP.PROTOCOLS.filter((p) => p.quickAccess);
    const filtered = filterProtocols();

    container.innerHTML = `
      <div class="search-wrap">
        <span class="search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </span>
        <input
          id="protocol-search"
          class="search-input"
          type="search"
          placeholder="Rechercher : ACR, garrot, O2, AVC, Naloxone, NOVI, Fiche 07..."
          value="${escapeHtml(state.query)}"
          autocomplete="off"
        />
        ${
          state.query
            ? `<button id="search-clear" class="search-clear" aria-label="Effacer la recherche">✕</button>`
            : ''
        }
      </div>

      ${
        !state.query
          ? `
        <section>
          <div class="section-label">
            <span>Accès rapide terrain (2 clics)</span>
            <span>Édition juillet 2026</span>
          </div>
          <div class="quick-grid">
            ${quickItems
              .map(
                (p) => `
              <button class="quick-btn ${p.urgency}" data-open-protocol="${p.id}">
                <span class="quick-code">Fiche ${p.number}</span>
                <span class="quick-title">${escapeHtml(p.shortTitle.replace(/^\d+\s*·\s*/, ''))}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <button class="quick-btn standard" style="width:100%; margin-top:8px; flex-direction:row; align-items:center; justify-content:space-between; padding:10px 14px;" data-open-tool="normes">
            <div>
              <span class="quick-code">OUTILS · CONSTANTES</span>
              <div class="quick-title">👶 Normes Âge (FR, FC, PAS, RCP)</div>
            </div>
            <span style="font-weight:800; font-size:0.9rem; color:var(--green);">Ouvrir →</span>
          </button>
        </section>
      `
          : ''
      }

      <div class="chips-row" role="tablist" aria-label="Catégories">
        ${window.SUAP.CATEGORIES.map(
          (cat) => `
          <button class="chip ${state.category === cat.id ? 'active' : ''}" data-category="${cat.id}">
            ${escapeHtml(cat.label)}
          </button>
        `
        ).join('')}
      </div>

      <section>
        <div class="section-label">
          <span>Fiches réflexes DGSCGC</span>
          <span>${filtered.length} fiche${filtered.length > 1 ? 's' : ''}</span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="card" style="text-align:center; padding: 28px 16px;">
                 <p style="margin:0 0 8px; font-weight:700;">Aucune fiche ne correspond à « ${escapeHtml(state.query)} »</p>
                 <button class="btn btn-secondary" id="reset-search-btn">Afficher toutes les fiches réflexes</button>
               </div>`
            : `<div class="protocol-list">
                ${filtered
                  .map(
                    (p) => `
                  <button class="protocol-card ${p.urgency}" data-open-protocol="${p.id}">
                    <div class="protocol-top">
                      <span class="protocol-code">${escapeHtml(p.code)}</span>
                      <div class="badges-row">
                        ${(p.levels || [])
                          .map(
                            (lvl) =>
                              `<span class="badge ${lvl === 'PSE1' ? 'badge-pse1' : 'badge-pse2'}">${escapeHtml(lvl)}</span>`
                          )
                          .join('')}
                        ${(p.regards || [])
                          .slice(0, 2)
                          .map((r) => `<span class="badge badge-regard">${escapeHtml(r)}</span>`)
                          .join('')}
                      </div>
                    </div>
                    <h2 class="protocol-title">${escapeHtml(p.title)}</h2>
                    <p class="protocol-summary">${escapeHtml(p.summary)}</p>
                  </button>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>
    `;

    // Bind events
    const searchInput = container.querySelector('#protocol-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        const pos = e.target.selectionStart;
        render(container);
        const nextInput = container.querySelector('#protocol-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    const clearBtn = container.querySelector('#search-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.query = '';
        render(container);
      });
    }

    const resetBtn = container.querySelector('#reset-search-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.query = '';
        state.category = 'all';
        render(container);
      });
    }

    container.querySelectorAll('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-category');
        render(container);
      });
    });

    container.querySelectorAll('[data-open-protocol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openProtocol(btn.getAttribute('data-open-protocol'));
      });
    });

    container.querySelectorAll('[data-open-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SUAP.App.switchTab('outils', btn.getAttribute('data-open-tool'));
      });
    });
  }

  function getToolShortcut(protocolId) {
    const map = {
      'logi-05': { tool: 'cpr', label: 'Ouvrir Métronome & Chrono RCP (2 min)' },
      'logi-07': { tool: 'o2', label: 'Ouvrir Calculateur Autonomie O₂ & Cibles' },
      'logi-10': { tool: 'wallace', label: 'Ouvrir Règle de Wallace (Surface brûlée)' },
      'logi-11': { tool: 'glasgow', label: 'Ouvrir Score de Glasgow & EVDA' },
      'logi-12': { tool: 'glasgow', label: 'Ouvrir Score de Glasgow & EVDA' },
      'logi-13': { tool: 'malinas', label: 'Ouvrir Score de Malinas (Accouchement)' },
    };
    return map[protocolId] || null;
  }

  function openProtocol(protocolId, fromJump, fromBack) {
    const protocol = window.SUAP.PROTOCOLS.find((p) => p.id === protocolId);
    if (!protocol) return;
    if (fromJump && !fromBack && state.activeProtocolId && state.activeProtocolId !== protocolId) {
      state.navStack.push(state.activeProtocolId);
    } else if (!fromJump) {
      state.navStack = [];
    }
    if (!state.activeProtocolId && !fromJump) {
      try {
        history.pushState({ suapModal: protocolId }, '');
        state.hasPushedHistory = true;
      } catch (_) {}
    }
    state.activeProtocolId = protocolId;
    document.body.style.overflow = 'hidden';
    renderModal(protocol);
  }

  function closeModal(fromPopState) {
    if (!state.activeProtocolId) return;
    state.activeProtocolId = null;
    state.navStack = [];
    document.body.style.overflow = '';
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.innerHTML = '';
    if (!fromPopState && state.hasPushedHistory) {
      state.hasPushedHistory = false;
      try {
        history.back();
      } catch (_) {}
    } else {
      state.hasPushedHistory = false;
    }
  }

  window.addEventListener('popstate', () => {
    if (state.activeProtocolId) {
      closeModal(true);
    }
  });

  function renderModal(p) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const shortcut = getToolShortcut(p.id);
    const hasChecked = Object.keys(state.checkedSteps).some(
      (k) => k.startsWith(p.id + ':') && state.checkedSteps[k]
    );

    const prevId = state.navStack.length ? state.navStack[state.navStack.length - 1] : null;
    const prevProto = prevId ? window.SUAP.PROTOCOLS.find((item) => item.id === prevId) : null;

    modalRoot.innerHTML = `
      <div class="modal-overlay" id="protocol-overlay">
        <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-protocol-title">
          <div class="modal-header">
            <div style="min-width:0;">
              <div class="badges-row" style="margin-bottom:6px;">
                <span class="protocol-code">${escapeHtml(p.code)}</span>
                ${(p.levels || [])
                  .map(
                    (lvl) =>
                      `<span class="badge ${lvl === 'PSE1' ? 'badge-pse1' : 'badge-pse2'}">${escapeHtml(lvl)}</span>`
                  )
                  .join('')}
                ${(p.regards || [])
                  .map((r) => `<span class="badge badge-regard">${escapeHtml(r)}</span>`)
                  .join('')}
              </div>
              <h2 id="modal-protocol-title" class="protocol-title" style="font-size:1.12rem;">${escapeHtml(p.title)}</h2>
            </div>
            <button class="close-btn" id="modal-close-btn" aria-label="Fermer la fiche">✕</button>
          </div>

          <div class="modal-body">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${
                prevProto
                  ? `<button class="btn btn-blue" id="modal-back-btn" style="min-height:38px; padding:6px 12px; font-size:0.8rem;">
                      ← Retour Fiche ${escapeHtml(prevProto.number)}
                    </button>`
                  : ''
              }
              ${
                p.id !== 'logi-00' && (!prevProto || prevProto.id !== 'logi-00')
                  ? `<button class="btn btn-secondary" style="min-height:38px; padding:6px 12px; font-size:0.8rem;" data-jump-protocol="logi-00">
                      ← Fiche 00 (Général)
                    </button>`
                  : ''
              }
              <button class="btn btn-secondary" id="reset-checks-btn" style="min-height:38px; padding:6px 12px; font-size:0.8rem; display:${hasChecked ? 'inline-flex' : 'none'};">
                ↺ Réinitialiser coches
              </button>
            </div>

            ${
              shortcut
                ? `<button class="btn btn-primary btn-block" id="tool-shortcut-btn" data-tool="${shortcut.tool}">
                     ⚡ ${escapeHtml(shortcut.label)}
                   </button>`
                : ''
            }

            ${
              p.keyMetrics && p.keyMetrics.length
                ? `<div class="metrics-grid">
                    ${p.keyMetrics
                      .map(
                        (m) => `
                      <div class="metric-box ${m.tone || ''}">
                        <div class="metric-label">${escapeHtml(m.label)}</div>
                        <div class="metric-value">${escapeHtml(m.value)}</div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
                : ''
            }

            ${
              p.flowLinks && p.flowLinks.length
                ? `<section class="card">
                    <div class="section-label">
                      <span>Fiches réflexes liées (accès direct)</span>
                      <span>14 fiches</span>
                    </div>
                    <div class="flow-grid">
                      ${p.flowLinks
                        .map(
                          (link) => `
                        <button class="flow-link-btn" data-jump-protocol="${link.targetId}">
                          <span>${escapeHtml(link.label)}</span>
                          <span class="badge badge-regard">${escapeHtml(link.regard)}</span>
                        </button>
                      `
                        )
                        .join('')}
                    </div>
                  </section>`
                : ''
            }

            ${(p.steps || [])
              .map(
                (step, sIdx) => `
              <section class="step-card ${step.critical ? 'critical' : ''}">
                <div class="step-header">
                  <h3 class="step-title">${escapeHtml(step.title)}</h3>
                  ${step.badge ? `<span class="badge badge-regard">${escapeHtml(step.badge)}</span>` : ''}
                </div>
                <div>
                  ${step.details
                    .map((line, lIdx) => {
                      const key = `${p.id}:${sIdx}:${lIdx}`;
                      const done = !!state.checkedSteps[key];
                      return `
                        <div class="step-check-btn ${done ? 'done' : ''}" role="checkbox" aria-checked="${done ? 'true' : 'false'}" tabindex="0" data-check-key="${key}">
                          <span class="check-box">${done ? '✓' : ''}</span>
                          <span class="step-text">${linkifyText(line)}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </section>
            `
              )
              .join('')}

            ${
              p.subCards && p.subCards.length
                ? `<section>
                    <div class="section-label"><span>Fiches complémentaires & Cas particuliers</span></div>
                    <div class="subcards-grid">
                      ${p.subCards
                        .map(
                          (sc) => `
                        <div class="subcard ${sc.tone ? 'tone-' + sc.tone : ''}">
                          <div class="subcard-head">
                            <h4 class="subcard-title">${escapeHtml(sc.title)}</h4>
                            ${sc.badge ? `<span class="badge badge-pse2">${escapeHtml(sc.badge)}</span>` : ''}
                          </div>
                          <ul>
                            ${sc.bullets.map((b) => `<li>${linkifyText(b)}</li>`).join('')}
                          </ul>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  </section>`
                : ''
            }

            ${
              p.redFlags && p.redFlags.length
                ? `<div class="alert-box alert-warning">
                    <h4>⚠️ Points de vigilance terrain</h4>
                    <ul>
                      ${p.redFlags.map((r) => `<li>${linkifyText(r)}</li>`).join('')}
                    </ul>
                  </div>`
                : ''
            }

            ${
              p.neverDo && p.neverDo.length
                ? `<div class="alert-box alert-danger">
                    <h4>🚫 À ne jamais faire</h4>
                    <ul>
                      ${p.neverDo.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}
                    </ul>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;

    // Bind modal events
    modalRoot.querySelector('#modal-close-btn').addEventListener('click', () => closeModal(false));
    modalRoot.querySelector('#protocol-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'protocol-overlay') closeModal(false);
    });

    const backBtn = modalRoot.querySelector('#modal-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        const target = state.navStack.pop();
        if (target) {
          openProtocol(target, true, true);
          const bodyEl = modalRoot.querySelector('.modal-body');
          if (bodyEl) bodyEl.scrollTop = 0;
        }
      });
    }

    modalRoot.querySelectorAll('[data-jump-protocol]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openProtocol(btn.getAttribute('data-jump-protocol'), true, false);
        const bodyEl = modalRoot.querySelector('.modal-body');
        if (bodyEl) bodyEl.scrollTop = 0;
      });
    });

    const shortcutBtn = modalRoot.querySelector('#tool-shortcut-btn');
    if (shortcutBtn) {
      shortcutBtn.addEventListener('click', () => {
        const toolId = shortcutBtn.getAttribute('data-tool');
        closeModal(false);
        window.SUAP.App.switchTab('outils', toolId);
      });
    }

    const resetChecks = modalRoot.querySelector('#reset-checks-btn');
    if (resetChecks) {
      resetChecks.addEventListener('click', () => {
        Object.keys(state.checkedSteps).forEach((k) => {
          if (k.startsWith(p.id + ':')) delete state.checkedSteps[k];
        });
        saveCheckedSteps();
        renderModal(p);
      });
    }

    modalRoot.querySelectorAll('[data-check-key]').forEach((row) => {
      const toggleRow = () => {
        const key = row.getAttribute('data-check-key');
        const nextVal = !state.checkedSteps[key];
        state.checkedSteps[key] = nextVal;
        saveCheckedSteps();
        row.classList.toggle('done', nextVal);
        row.setAttribute('aria-checked', nextVal ? 'true' : 'false');
        const box = row.querySelector('.check-box');
        if (box) box.textContent = nextVal ? '✓' : '';
        const anyChecked = Object.keys(state.checkedSteps).some(
          (k) => k.startsWith(p.id + ':') && state.checkedSteps[k]
        );
        if (resetChecks) resetChecks.style.display = anyChecked ? 'inline-flex' : 'none';
      };

      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-jump-protocol]')) return;
        toggleRow();
      });
      row.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          if (e.target.closest('[data-jump-protocol]')) return;
          e.preventDefault();
          toggleRow();
        }
      });
    });
  }

  window.SUAP.FichesModule = {
    render,
    openProtocol,
    closeModal,
  };
})();
