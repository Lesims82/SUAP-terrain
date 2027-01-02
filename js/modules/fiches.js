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

  let activeOutsideHandler = null;

  const state = {
    query: '',
    category: 'all',
    activeProtocolId: null,
    navStack: [],
    hasPushedHistory: false,
    checkedSteps: loadCheckedSteps(),
    dropdownOpen: false,
    selectedIndex: -1,
    lastSuggestions: [],
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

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

  function render(container) {
    container.innerHTML = `
      <div class="search-wrap" id="global-search-wrap">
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
          placeholder="Symptôme, geste, outil, matériel, référentiel…"
          value="${escapeHtml(state.query)}"
          autocomplete="off"
          aria-autocomplete="list"
          role="combobox"
          aria-controls="autocomplete-dropdown"
          aria-expanded="false"
        />
        <button id="search-clear" class="search-clear" aria-label="Effacer la recherche" style="display:${state.query ? 'grid' : 'none'};">✕</button>
        <div id="autocomplete-dropdown" class="ac-dropdown" role="listbox" style="display:none;"></div>
      </div>

      <div id="fiches-content" style="display:flex; flex-direction:column; gap:14px;"></div>
    `;

    const searchWrap = container.querySelector('#global-search-wrap');
    const searchInput = container.querySelector('#protocol-search');
    const clearBtn = container.querySelector('#search-clear');
    const dropdown = container.querySelector('#autocomplete-dropdown');
    const contentEl = container.querySelector('#fiches-content');

    function closeDropdown() {
      state.dropdownOpen = false;
      state.selectedIndex = -1;
      dropdown.style.display = 'none';
      searchInput.setAttribute('aria-expanded', 'false');
    }

    function executeSuggestion(item) {
      if (!item) return;
      if (state.query.trim().length >= 2) {
        window.SUAP.SearchEngine.addToHistory(state.query.trim());
      } else if (item.title) {
        window.SUAP.SearchEngine.addToHistory(item.title.split('(')[0].trim());
      }
      closeDropdown();

      if (item.type === 'official') {
        window.SUAP.CapturesModule.open(item.pages, item.startIndex);
      } else if (item.type === 'fiche') {
        openProtocol(item.protocolId);
      } else if (item.type === 'subcard') {
        openProtocol(item.protocolId, false, false, item.subCardIndex);
      } else if (item.type === 'tool') {
        window.SUAP.App.switchTab('outils', item.toolId);
      } else if (item.type === 'materiel') {
        window.SUAP.App.switchTab('centre', { invId: item.invId, query: item.itemQuery });
      }
    }

    function renderDropdown() {
      const SE = window.SUAP.SearchEngine;
      const q = state.query.trim();

      if (!state.dropdownOpen) {
        dropdown.style.display = 'none';
        searchInput.setAttribute('aria-expanded', 'false');
        return;
      }

      searchInput.setAttribute('aria-expanded', 'true');
      dropdown.style.display = 'block';

      // Champ vide : recherches récentes + suggestions rapides
      if (!q) {
        state.lastSuggestions = [];
        state.selectedIndex = -1;
        const history = SE.getHistory();
        dropdown.innerHTML = `
          ${
            history.length
              ? `<div class="ac-group">
                   <div class="ac-section-title">
                     <span>🕒 Recherches récentes</span>
                     <button type="button" id="ac-clear-history" class="ac-link-btn">Effacer</button>
                   </div>
                   <div class="ac-pills">
                     ${history
                       .map(
                         (h) =>
                           `<button type="button" class="ac-pill" data-ac-fill="${escapeHtml(h)}">${escapeHtml(h)}</button>`
                       )
                       .join('')}
                   </div>
                 </div>`
              : ''
          }
          <div class="ac-group">
            <div class="ac-section-title"><span>⚡ Suggestions rapides terrain</span></div>
            <div class="ac-pills">
              ${SE.POPULAR_SUGGESTIONS.map(
                (s) =>
                  `<button type="button" class="ac-pill" data-ac-fill="${escapeHtml(s.query)}">${escapeHtml(s.label)}</button>`
              ).join('')}
            </div>
          </div>
        `;

        const clrHist = dropdown.querySelector('#ac-clear-history');
        if (clrHist) {
          clrHist.addEventListener('click', (e) => {
            e.preventDefault();
            SE.clearHistory();
            renderDropdown();
          });
        }
        dropdown.querySelectorAll('[data-ac-fill]').forEach((b) => {
          b.addEventListener('mousedown', (e) => e.preventDefault());
          b.addEventListener('click', () => {
            const val = b.getAttribute('data-ac-fill');
            state.query = val;
            searchInput.value = val;
            clearBtn.style.display = 'grid';
            renderDropdown();
            renderContent();
            searchInput.focus();
          });
        });
        return;
      }

      // Suggestions intelligentes multi-sources
      // Le référentiel officiel passe après les 2 meilleurs résultats de l'appli,
      // pour rester visible sans faire défiler toute la liste
      const appResults = SE.searchAll(q, 10);
      const officialResults = window.SUAP.OfficialSearch.search(q, 4);
      const groups = [
        { label: 'Fiches, outils et matériel de l’appli', items: appResults.slice(0, 2) },
        { label: '📖 Référentiel officiel PSE 2026', items: officialResults },
        { label: 'Autres résultats de l’appli', items: appResults.slice(2) },
      ].filter((g) => g.items.length);
      const suggestions = groups.flatMap((g) => g.items);
      state.lastSuggestions = suggestions;
      if (state.selectedIndex >= suggestions.length) {
        state.selectedIndex = suggestions.length - 1;
      }

      if (suggestions.length === 0) {
        dropdown.innerHTML = `
          <div class="ac-empty">
            Aucun résultat direct pour « <strong>${escapeHtml(q)}</strong> ». Essayez un symptôme (ex. <em>saignement, essoufflé, brûlure, bébé, guedel</em>).
          </div>
        `;
        return;
      }

      const typeIcon = {
        fiche: '📋',
        subcard: '🎯',
        tool: '⚡',
        materiel: '🚑',
        official: '📖',
      };

      let rank = -1;
      dropdown.innerHTML = groups
        .map(
          (g) => `
        <div class="ac-section-title ac-results-title"><span>${g.label}</span></div>
        <div class="ac-list">
          ${g.items
            .map((item) => {
              rank += 1;
              const idx = rank;
              return `
            <button
              type="button"
              role="option"
              aria-selected="${state.selectedIndex === idx ? 'true' : 'false'}"
              class="ac-item ${state.selectedIndex === idx ? 'active' : ''}"
              data-ac-idx="${idx}"
            >
              <span class="ac-icon" aria-hidden="true">${typeIcon[item.type] || '📋'}</span>
              <div class="ac-body">
                <div class="ac-top">
                  <span class="ac-title">${SE.highlightMatch(item.title, item.mark || q)}</span>
                  <span class="badge badge-${item.badgeTone === 'danger' ? 'danger' : item.badgeTone === 'warning' ? 'pse1' : item.badgeTone === 'success' ? 'regard' : 'pse2'}">${escapeHtml(item.badge)}</span>
                </div>
                <div class="ac-sub">${SE.highlightMatch(item.subtitle, item.mark || q)}</div>
              </div>
            </button>
          `;
            })
            .join('')}
        </div>
      `
        )
        .join('');

      dropdown.querySelectorAll('[data-ac-idx]').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-ac-idx'));
          executeSuggestion(state.lastSuggestions[idx]);
        });
      });
    }

    state.refreshList = renderContent;

    function renderContent() {
      const SE = window.SUAP.SearchEngine;
      const favorites = window.SUAP.Favoris.list();
      const quickItems = window.SUAP.PROTOCOLS.filter((p) => p.quickAccess);
      const filtered = SE.filterProtocols(state.query, state.category);
      const q = state.query.trim();
      const official = q ? window.SUAP.OfficialSearch.search(q, 10) : [];

      contentEl.innerHTML = `
        ${
          !q
            ? `
          ${
            window.SUAP.App.hasVictimData()
              ? `<button class="btn btn-secondary btn-block" id="new-intervention-btn">🧹 Nouvelle intervention : tout décocher</button>`
              : ''
          }
          <section>
            <div class="section-label"><span>★ Mes favoris</span></div>
            ${
              favorites.length
                ? `<div class="quick-grid">${favorites
                    .map(
                      (p) => `
                <button class="quick-btn ${p.urgency}" data-open-protocol="${p.id}">
                  <span class="quick-code">★ Fiche ${p.number}</span>
                  <span class="quick-title">${escapeHtml(p.shortTitle.replace(/^\d+\s*·\s*/, ''))}</span>
                </button>`
                    )
                    .join('')}</div>`
                : '<p class="ecg-note">Ouvre une fiche et appuie sur « ☆ Ajouter aux favoris » pour la retrouver ici.</p>'
            }
          </section>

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
                <div class="quick-title">Normes Âge (FR, FC, PAS, RCP)</div>
              </div>
              <span style="font-weight:800; font-size:0.9rem; color:var(--green);">Ouvrir →</span>
            </button>
            <button class="quick-btn standard" id="open-full-reference" style="width:100%; margin-top:8px; flex-direction:row; align-items:center; justify-content:space-between; padding:10px 14px;">
              <div>
                <span class="quick-code">📖 TEXTE OFFICIEL</span>
                <div class="quick-title">Référentiel PSE complet (juillet 2026)</div>
              </div>
              <span style="font-weight:800; font-size:0.9rem; color:var(--green);">Ouvrir →</span>
            </button>
            <button class="option-btn ${window.SUAP.App.glovesOn() ? 'selected' : ''}" id="gloves-toggle" aria-pressed="${window.SUAP.App.glovesOn()}" style="width:100%; margin-top:8px;">
              <span>🧤 Mode gants : gros boutons</span>
              <strong>${window.SUAP.App.glovesOn() ? 'Activé' : 'Désactivé'}</strong>
            </button>
          </section>
        `
            : ''
        }

        <div class="chips-row" role="group" aria-label="Catégories">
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
                   <p style="margin:0 0 8px; font-weight:700;">Aucune fiche réflexe ne correspond à « ${escapeHtml(state.query)} »</p>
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
                      <h2 class="protocol-title">${q ? SE.highlightMatch(p.title, q) : escapeHtml(p.title)}</h2>
                      <p class="protocol-summary">${q ? SE.highlightMatch(p.summary, q) : escapeHtml(p.summary)}</p>
                    </button>
                  `
                    )
                    .join('')}
                </div>`
          }
        </section>

        ${
          official.length
            ? `<section id="official-results">
                <div class="section-label"><span>📖 Référentiel officiel PSE 2026</span></div>
                <div class="protocol-list">
                  ${official
                    .map(
                      (o, i) => `
                    <button class="protocol-card standard" data-open-official="${i}">
                      <div class="protocol-top">
                        <span class="protocol-code">${escapeHtml(o.meta)}</span>
                        <span class="badge badge-pse2">${escapeHtml(o.badge)}</span>
                      </div>
                      <h2 class="protocol-title">${SE.highlightMatch(o.title, o.mark)}</h2>
                      <p class="protocol-summary">${SE.highlightMatch(o.subtitle, o.mark)}</p>
                    </button>`
                    )
                    .join('')}
                </div>
              </section>`
            : ''
        }
      `;

      contentEl.querySelectorAll('[data-open-official]').forEach((btn) => {
        btn.addEventListener('click', () => executeSuggestion(official[Number(btn.getAttribute('data-open-official'))]));
      });

      const newBtn = contentEl.querySelector('#new-intervention-btn');
      if (newBtn) {
        newBtn.addEventListener('click', () => {
          if (!confirm('Effacer les cases cochées, les scores et le journal RCP ? Favoris et inventaires sont gardés.')) return;
          window.SUAP.App.startNewIntervention();
          window.SUAP.App.showToast('Prêt pour une nouvelle intervention');
        });
      }

      const glovesBtn = contentEl.querySelector('#gloves-toggle');
      if (glovesBtn) {
        glovesBtn.addEventListener('click', () => {
          window.SUAP.App.setGloves(!window.SUAP.App.glovesOn());
          renderContent();
        });
      }

      const fullBtn = contentEl.querySelector('#open-full-reference');
      if (fullBtn) fullBtn.addEventListener('click', () => window.SUAP.CapturesModule.openAll());

      const resetBtn = contentEl.querySelector('#reset-search-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.query = '';
          state.category = 'all';
          searchInput.value = '';
          clearBtn.style.display = 'none';
          closeDropdown();
          renderContent();
        });
      }

      contentEl.querySelectorAll('[data-category]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.getAttribute('data-category');
          renderContent();
        });
      });

      contentEl.querySelectorAll('[data-open-protocol]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.query.trim().length >= 2) {
            SE.addToHistory(state.query.trim());
          }
          closeDropdown();
          openProtocol(btn.getAttribute('data-open-protocol'));
        });
      });

      contentEl.querySelectorAll('[data-open-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeDropdown();
          window.SUAP.App.switchTab('outils', btn.getAttribute('data-open-tool'));
        });
      });
    }

    // Bind search bar events (zero focus loss!)
    searchInput.addEventListener('focus', () => {
      state.dropdownOpen = true;
      renderDropdown();
    });

    searchInput.addEventListener('input', (e) => {
      state.query = e.target.value;
      state.dropdownOpen = true;
      state.selectedIndex = -1;
      clearBtn.style.display = state.query ? 'grid' : 'none';
      renderDropdown();
      renderContent();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (!state.dropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        state.dropdownOpen = true;
        renderDropdown();
        return;
      }
      if (e.key === 'ArrowDown') {
        if (!state.lastSuggestions.length) return;
        e.preventDefault();
        state.selectedIndex = (state.selectedIndex + 1) % state.lastSuggestions.length;
        renderDropdown();
      } else if (e.key === 'ArrowUp') {
        if (!state.lastSuggestions.length) return;
        e.preventDefault();
        state.selectedIndex =
          state.selectedIndex <= 0 ? state.lastSuggestions.length - 1 : state.selectedIndex - 1;
        renderDropdown();
      } else if (e.key === 'Enter') {
        if (state.lastSuggestions.length > 0) {
          e.preventDefault();
          const idx = state.selectedIndex >= 0 ? state.selectedIndex : 0;
          executeSuggestion(state.lastSuggestions[idx]);
        }
      } else if (e.key === 'Escape') {
        closeDropdown();
        searchInput.blur();
      }
    });

    clearBtn.addEventListener('click', () => {
      state.query = '';
      searchInput.value = '';
      clearBtn.style.display = 'none';
      state.dropdownOpen = true;
      renderDropdown();
      renderContent();
      searchInput.focus();
    });

    // Close dropdown when clicking outside search wrap (single clean listener)
    if (activeOutsideHandler) {
      document.removeEventListener('click', activeOutsideHandler);
    }
    activeOutsideHandler = (e) => {
      if (!document.body.contains(searchWrap)) {
        document.removeEventListener('click', activeOutsideHandler);
        activeOutsideHandler = null;
        return;
      }
      if (!searchWrap.contains(e.target)) {
        closeDropdown();
      }
    };
    document.addEventListener('click', activeOutsideHandler);

    renderContent();
  }

  function getToolShortcut(protocolId) {
    const map = {
      'logi-05': { tool: 'cpr', label: 'Ouvrir Métronome & Chrono RCP (2 min)' },
      'logi-07': { tool: 'o2', label: 'Ouvrir Calculateur Autonomie O₂ & Cibles' },
      'logi-10': { tool: 'wallace', label: 'Ouvrir Règle de Wallace (Surface brûlée)' },
      'logi-11': { tool: 'glasgow', label: 'Ouvrir Score de Glasgow & EVDA' },
      'logi-12': { tool: 'glasgow', label: 'Ouvrir Score de Glasgow & EVDA' },
      'logi-13': { tool: 'accouchement', label: 'Ouvrir Accouchement : éléments à recueillir' },
    };
    return map[protocolId] || null;
  }

  function openProtocol(protocolId, fromJump, fromBack, focusSubCardIdx) {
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
    renderModal(protocol, focusSubCardIdx);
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

  function sourcesHtml(p) {
    const review = window.SUAP.REVIEWS[p.id];
    const sources = window.SUAP.CapturesModule.sourcesFor(p.id);
    return `
      <section class="card sources-card">
        <h3 class="step-title">Sources et validation</h3>
        <p class="sources-status ${review ? 'ok' : ''}">${
          review
            ? `✅ Relue par ${escapeHtml(review.by)} le ${escapeHtml(review.date)}`
            : '⚠️ Pas encore relue par un formateur ou un infirmier'
        }</p>
        <p class="ecg-note">Comparée au référentiel PSE de juillet 2026 le ${window.SUAP.LAST_COMPARISON}, avec l’aide d’une IA. La date de chaque source est celle de sa fiche officielle.</p>
        <details>
          <summary>${sources.length} fiche${sources.length > 1 ? 's' : ''} officielle${sources.length > 1 ? 's' : ''}</summary>
          <div class="ecg-rows">
            ${sources
              .map(
                (f) => `<button type="button" class="ecg-row" data-source-page="${f.from}"><span><strong>${escapeHtml(f.title)}</strong>${window.SUAP.CapturesModule.TYPE_SUFFIX[f.code.slice(2, 4)] || ''}<br/>${f.code} · ${f.date} · p. ${f.from}${f.text.length > 1 ? `-${f.from + f.text.length - 1}` : ''}</span></button>`
              )
              .join('')}
          </div>
        </details>
      </section>`;
  }

  function renderModal(p, focusSubCardIdx) {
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
              <button class="btn btn-secondary" id="favorite-btn" style="min-height:38px; padding:6px 12px; font-size:0.8rem;" aria-pressed="false"></button>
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
                ${window.SUAP.CapturesModule.buttonHtml(p.id, 'steps', sIdx)}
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
                          (sc, idx) => `
                        <div id="subcard-${idx}" class="subcard ${sc.tone ? 'tone-' + sc.tone : ''} ${focusSubCardIdx === idx ? 'flash-highlight' : ''}">
                          <div class="subcard-head">
                            <h4 class="subcard-title">${escapeHtml(sc.title)}</h4>
                            ${sc.badge ? `<span class="badge badge-pse2">${escapeHtml(sc.badge)}</span>` : ''}
                          </div>
                          <ul>
                            ${sc.bullets.map((b) => `<li>${linkifyText(b)}</li>`).join('')}
                          </ul>
                          ${window.SUAP.CapturesModule.buttonHtml(p.id, 'subs', idx)}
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

            ${sourcesHtml(p)}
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

    window.SUAP.CapturesModule.bind(modalRoot);

    const favBtn = modalRoot.querySelector('#favorite-btn');
    const showFavorite = () => {
      const on = window.SUAP.Favoris.has(p.id);
      favBtn.textContent = on ? '★ Favori' : '☆ Ajouter aux favoris';
      favBtn.setAttribute('aria-pressed', String(on));
    };
    showFavorite();
    favBtn.addEventListener('click', () => {
      if (!window.SUAP.Favoris.toggle(p.id)) window.SUAP.App.showToast('Favori non enregistré : mémoire du téléphone indisponible');
      showFavorite();
      if (state.refreshList) state.refreshList();
    });

    modalRoot.querySelectorAll('[data-source-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const from = Number(btn.getAttribute('data-source-page'));
        const fiche = window.SUAP.OFFICIAL_FICHES.find((f) => f.from === from);
        window.SUAP.CapturesModule.open(fiche.text.map((_, i) => from + i), 0);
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
        if (state.refreshList) state.refreshList(); // bouton « Nouvelle intervention » de l'accueil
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

    // Si on vient d'une sous-fiche cliquée dans l'autocomplétion, scroll fluide dessus !
    if (typeof focusSubCardIdx === 'number') {
      const targetSub = modalRoot.querySelector(`#subcard-${focusSubCardIdx}`);
      if (targetSub) {
        setTimeout(() => {
          targetSub.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      }
    }
  }

  window.SUAP.FichesModule = {
    render,
    openProtocol,
    closeModal,
    hasVictimData: () => Object.values(state.checkedSteps).some(Boolean),
    resetVictim: () => {
      state.checkedSteps = {};
      saveCheckedSteps();
    },
  };
})();
