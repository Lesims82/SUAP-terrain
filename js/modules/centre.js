window.SUAP = window.SUAP || {};

(function () {
  const STORAGE_KEY = 'suap_terrain_centre_vsav_v1';

  function cloneDefault() {
    return JSON.parse(JSON.stringify(window.SUAP.INVENTAIRE_VSAV_DEFAULT));
  }

  function sanitizeInventory(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.zones)) return null;
    const zones = raw.zones
      .filter((z) => z && typeof z.name === 'string' && z.name.trim())
      .map((z, zIdx) => ({
        id: typeof z.id === 'string' && z.id ? z.id : `zone-${Date.now()}-${zIdx}`,
        name: String(z.name).trim(),
        items: Array.isArray(z.items)
          ? z.items
              .filter((it) => it && typeof it.name === 'string' && it.name.trim())
              .map((it, iIdx) => ({
                id: typeof it.id === 'string' && it.id ? it.id : `item-${Date.now()}-${zIdx}-${iIdx}`,
                name: String(it.name).trim(),
                qty: it.qty != null ? String(it.qty).trim() : '1',
                note: it.note != null ? String(it.note).trim() : '',
                status: it.status === 'ok' || it.status === 'issue' ? it.status : 'pending',
                issueNote: it.issueNote != null ? String(it.issueNote).trim() : '',
              }))
          : [],
      }));
    return {
      centreName:
        typeof raw.centreName === 'string' && raw.centreName.trim()
          ? raw.centreName.trim()
          : 'Mon Centre — VSAV 1',
      lastCheck: typeof raw.lastCheck === 'string' ? raw.lastCheck : '',
      zones,
    };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const def = cloneDefault();
        return sanitizeInventory(def);
      }
      const parsed = sanitizeInventory(JSON.parse(raw));
      return parsed || sanitizeInventory(cloneDefault());
    } catch (_) {
      return sanitizeInventory(cloneDefault());
    }
  }

  let data = loadData();
  const uiState = {
    query: '',
    filter: 'all', // all | pending | issue
    showAddForm: false,
    editingName: false,
  };

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function normalize(str) {
    return String(str || '')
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

  function getStats() {
    let total = 0;
    let ok = 0;
    let issues = 0;
    data.zones.forEach((z) => {
      z.items.forEach((it) => {
        total += 1;
        if (it.status === 'ok') ok += 1;
        else if (it.status === 'issue') issues += 1;
      });
    });
    return { total, ok, issues, pending: total - ok - issues };
  }

  function generateReportText() {
    const stats = getStats();
    const now = new Date().toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const lines = [
      `=== VÉRIFICATION INVENTAIRE : ${data.centreName} ===`,
      `Date : ${now}`,
      `Bilan : ${stats.ok}/${stats.total} OK · ${stats.issues} anomalie(s) · ${stats.pending} non vérifié(s)`,
    ];

    const issueLines = [];
    data.zones.forEach((z) => {
      z.items.forEach((it) => {
        if (it.status === 'issue') {
          issueLines.push(
            `• [${z.name}] ${it.name} (attendu: ${it.qty})${it.issueNote ? ' — ' + it.issueNote : ''}`
          );
        }
      });
    });

    if (issueLines.length) {
      lines.push('');
      lines.push('ANOMALIES / MANQUANTS À SIGNALER :');
      lines.push(...issueLines);
    } else if (stats.pending === 0) {
      lines.push('');
      lines.push('RAS — Armement VSAV complet et opérationnel.');
    }
    return lines.join('\n');
  }

  function cycleItemStatus(zoneId, itemId) {
    const zone = data.zones.find((z) => z.id === zoneId);
    if (!zone) return;
    const item = zone.items.find((i) => i.id === itemId);
    if (!item) return;

    if (item.status === 'pending') {
      item.status = 'ok';
      item.issueNote = '';
    } else if (item.status === 'ok') {
      item.status = 'issue';
    } else {
      item.status = 'pending';
      item.issueNote = '';
    }
    data.lastCheck = new Date().toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    save();
  }

  function render(container) {
    const stats = getStats();
    const pct = stats.total > 0 ? Math.round(((stats.ok + stats.issues) / stats.total) * 100) : 0;
    const q = normalize(uiState.query.trim());

    const visibleZones = data.zones
      .map((z) => {
        const items = z.items.filter((it) => {
          if (uiState.filter === 'pending' && it.status !== 'pending') return false;
          if (uiState.filter === 'issue' && it.status !== 'issue') return false;
          if (!q) return true;
          const hay = normalize(`${z.name} ${it.name} ${it.qty} ${it.note} ${it.issueNote}`);
          return q.split(/\s+/).every((w) => hay.includes(w));
        });
        return { ...z, items };
      })
      .filter((z) => z.items.length > 0);

    container.innerHTML = `
      <!-- En-tête Mon Centre -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">
          <div style="min-width:0;">
            <span class="protocol-code">MON CENTRE · INVENTAIRE VSAV</span>
            ${
              uiState.editingName
                ? `<div style="display:flex; gap:6px; margin-top:6px;">
                     <input id="centre-name-input" class="input" style="min-height:40px;" value="${escapeHtml(data.centreName)}" />
                     <button id="centre-name-save" class="btn btn-green" style="min-height:40px; padding:6px 12px;">OK</button>
                   </div>`
                : `<div style="display:flex; align-items:center; gap:6px; margin-top:4px;">
                     <h2 class="protocol-title">${escapeHtml(data.centreName)}</h2>
                     <button id="centre-name-edit" class="icon-btn" style="min-width:34px; height:34px;" title="Renommer le centre / engin">✏️</button>
                   </div>`
            }
            <p class="protocol-summary" style="margin-top:2px;">
              ${data.lastCheck ? `Dernier contrôle : ${escapeHtml(data.lastCheck)}` : 'Inventaire type prêt à personnaliser avec celui de ton VSAV'}
            </p>
          </div>
          <button id="vsav-add-toggle" class="btn btn-primary" style="min-height:40px; padding:8px 12px; font-size:0.84rem;">
            ${uiState.showAddForm ? '✕ Fermer' : '+ Matériel'}
          </button>
        </div>

        <div class="metrics-grid">
          <div class="metric-box info">
            <div class="metric-label">Progression</div>
            <div class="metric-value">${pct}% (${stats.ok + stats.issues}/${stats.total})</div>
          </div>
          <div class="metric-box" style="background:var(--green-bg); border-color:var(--green-border);">
            <div class="metric-label">Conformes (OK)</div>
            <div class="metric-value">${stats.ok}</div>
          </div>
          <div class="metric-box ${stats.issues > 0 ? 'danger' : ''}">
            <div class="metric-label">Anomalies / HS</div>
            <div class="metric-value">${stats.issues}</div>
          </div>
          <div class="metric-box">
            <div class="metric-label">Restants</div>
            <div class="metric-value">${stats.pending}</div>
          </div>
        </div>

        <div class="progress-track" aria-label="Avancement vérification VSAV">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button id="vsav-copy-report" class="btn btn-green" style="min-height:42px; font-size:0.84rem;">
            📋 Copier rapport
          </button>
          <button id="vsav-reset-check" class="btn btn-secondary" style="min-height:42px; font-size:0.84rem;">
            ↺ Nouvelle vérif
          </button>
        </div>
      </section>

      ${
        uiState.showAddForm
          ? `<form id="vsav-add-form" class="card" style="display:flex; flex-direction:column; gap:10px;">
              <div class="section-label"><span>Ajouter un matériel à l'inventaire VSAV</span></div>
              <div class="field-grid">
                <div class="field full">
                  <label>Emplacement / Coffre *</label>
                  <select id="vsav-zone-select" class="select">
                    ${data.zones
                      .map((z) => `<option value="${escapeHtml(z.id)}">${escapeHtml(z.name)}</option>`)
                      .join('')}
                    <option value="__new__">+ Créer un nouvel emplacement...</option>
                  </select>
                </div>
                <div id="vsav-new-zone-wrap" class="field full" style="display:none;">
                  <label>Nom du nouvel emplacement *</label>
                  <input id="vsav-new-zone-name" class="input" placeholder="Ex: Coffre latéral gauche, Cabine..." />
                </div>
                <div class="field full">
                  <label>Nom du matériel *</label>
                  <input id="vsav-item-name" class="input" required placeholder="Ex: Kit perfusion, Masque FFP2, Collier cervical..." />
                </div>
                <div class="field">
                  <label>Quantité attendue</label>
                  <input id="vsav-item-qty" class="input" value="1" placeholder="Ex: 2, 1 jeu" />
                </div>
                <div class="field">
                  <label>Note / Seuil / Péremption</label>
                  <input id="vsav-item-note" class="input" placeholder="Ex: > 100 bar, tiroir haut" />
                </div>
              </div>
              <button type="submit" class="btn btn-green btn-block">💾 Ajouter au VSAV</button>
            </form>`
          : ''
      }

      <!-- Recherche dans l'inventaire VSAV -->
      <div class="search-wrap">
        <span class="search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </span>
        <input
          id="vsav-search"
          class="search-input"
          type="search"
          placeholder="Chercher un matériel ou emplacement (BAVU, DAE, garrot, kit...)"
          value="${escapeHtml(uiState.query)}"
          autocomplete="off"
        />
        ${
          uiState.query
            ? `<button id="vsav-search-clear" class="search-clear" aria-label="Effacer">✕</button>`
            : ''
        }
      </div>

      <!-- Filtres -->
      <div class="chips-row" role="tablist">
        <button class="chip ${uiState.filter === 'all' ? 'active' : ''}" data-vsav-filter="all">Tout (${stats.total})</button>
        <button class="chip ${uiState.filter === 'pending' ? 'active' : ''}" data-vsav-filter="pending">À vérifier (${stats.pending})</button>
        <button class="chip ${uiState.filter === 'issue' ? 'active' : ''}" data-vsav-filter="issue">Anomalies (${stats.issues})</button>
      </div>

      <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">
        Appuie sur un matériel pour basculer son état : <strong>☐ À vérifier → ✅ OK → ⚠️ Manquant / HS</strong>
      </p>

      <!-- Liste par emplacement -->
      ${
        visibleZones.length === 0
          ? `<div class="card" style="text-align:center; padding:24px;">
               <p style="margin:0; font-weight:700;">Aucun matériel dans cette vue.</p>
             </div>`
          : visibleZones
              .map(
                (z) => `
            <section class="card" style="display:flex; flex-direction:column; gap:8px;">
              <div class="section-label" style="margin:0;">
                <span>🚑 ${escapeHtml(z.name)}</span>
                <span>${z.items.filter((i) => i.status === 'ok').length}/${z.items.length} OK</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${z.items
                  .map((it) => {
                    const statusIcon =
                      it.status === 'ok' ? '✅' : it.status === 'issue' ? '⚠️' : '☐';
                    const rowClass =
                      it.status === 'ok'
                        ? 'inv-row inv-ok'
                        : it.status === 'issue'
                        ? 'inv-row inv-issue'
                        : 'inv-row';
                    return `
                      <div class="${rowClass}">
                        <div style="display:flex; align-items:center; gap:8px;">
                          <button class="inv-toggle-btn" data-toggle-zone="${escapeHtml(z.id)}" data-toggle-item="${escapeHtml(it.id)}">
                            <span class="inv-status-icon">${statusIcon}</span>
                            <div style="min-width:0; flex:1;">
                              <div style="font-weight:800; font-size:0.88rem;">
                                ${escapeHtml(it.name)}
                                <span class="badge badge-pse2" style="margin-left:4px;">× ${escapeHtml(it.qty)}</span>
                              </div>
                              ${
                                it.note
                                  ? `<div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(it.note)}</div>`
                                  : ''
                              }
                            </div>
                          </button>
                          <button class="icon-btn" style="min-width:34px; height:34px; flex-shrink:0;" data-del-zone="${escapeHtml(z.id)}" data-del-item="${escapeHtml(it.id)}" title="Supprimer">
                            🗑️
                          </button>
                        </div>
                        ${
                          it.status === 'issue'
                            ? `<input
                                 class="input"
                                 style="min-height:38px; margin-top:6px; font-size:0.85rem;"
                                 data-issue-zone="${escapeHtml(z.id)}"
                                 data-issue-item="${escapeHtml(it.id)}"
                                 value="${escapeHtml(it.issueNote || '')}"
                                 placeholder="Préciser l'anomalie (manquant, périmé, pression basse...)"
                               />`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </section>
          `
              )
              .join('')
      }

      <!-- Sauvegarde & Transfert -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label" style="margin:0;"><span>Sauvegarde Inventaire (Téléphone ↔ PC)</span></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button id="vsav-export" class="btn btn-secondary">⬇️ Exporter JSON</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            ⬆️ Importer JSON
            <input id="vsav-import" type="file" accept="application/json" style="display:none;" />
          </label>
        </div>
      </section>
    `;

    // Bind events
    const editNameBtn = container.querySelector('#centre-name-edit');
    if (editNameBtn) {
      editNameBtn.addEventListener('click', () => {
        uiState.editingName = true;
        render(container);
        const inp = container.querySelector('#centre-name-input');
        if (inp) inp.focus();
      });
    }
    const saveNameBtn = container.querySelector('#centre-name-save');
    if (saveNameBtn) {
      saveNameBtn.addEventListener('click', () => {
        const val = (container.querySelector('#centre-name-input').value || '').trim();
        if (val) data.centreName = val;
        uiState.editingName = false;
        save();
        render(container);
      });
    }

    container.querySelector('#vsav-add-toggle').addEventListener('click', () => {
      uiState.showAddForm = !uiState.showAddForm;
      render(container);
    });

    const zoneSel = container.querySelector('#vsav-zone-select');
    if (zoneSel) {
      zoneSel.addEventListener('change', () => {
        const wrap = container.querySelector('#vsav-new-zone-wrap');
        if (wrap) wrap.style.display = zoneSel.value === '__new__' ? 'flex' : 'none';
      });
    }

    const addForm = container.querySelector('#vsav-add-form');
    if (addForm) {
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const zoneChoice = container.querySelector('#vsav-zone-select').value;
        const itemName = container.querySelector('#vsav-item-name').value.trim();
        const itemQty = container.querySelector('#vsav-item-qty').value.trim() || '1';
        const itemNote = container.querySelector('#vsav-item-note').value.trim();
        if (!itemName) return;

        let targetZone = null;
        if (zoneChoice === '__new__') {
          const newZoneName = container.querySelector('#vsav-new-zone-name').value.trim();
          if (!newZoneName) return;
          targetZone = { id: 'zone-' + Date.now(), name: newZoneName, items: [] };
          data.zones.push(targetZone);
        } else {
          targetZone = data.zones.find((z) => z.id === zoneChoice);
        }
        if (!targetZone) return;

        targetZone.items.push({
          id: 'item-' + Date.now(),
          name: itemName,
          qty: itemQty,
          note: itemNote,
          status: 'pending',
          issueNote: '',
        });
        save();
        uiState.showAddForm = false;
        window.SUAP.App.showToast('Matériel ajouté à l’inventaire VSAV');
        render(container);
      });
    }

    const searchInput = container.querySelector('#vsav-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        uiState.query = e.target.value;
        const pos = e.target.selectionStart;
        render(container);
        const next = container.querySelector('#vsav-search');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }
    const clearSearch = container.querySelector('#vsav-search-clear');
    if (clearSearch) {
      clearSearch.addEventListener('click', () => {
        uiState.query = '';
        render(container);
      });
    }

    container.querySelectorAll('[data-vsav-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        uiState.filter = b.getAttribute('data-vsav-filter');
        render(container);
      })
    );

    container.querySelectorAll('[data-toggle-item]').forEach((b) =>
      b.addEventListener('click', () => {
        const scrollY = window.scrollY;
        cycleItemStatus(b.getAttribute('data-toggle-zone'), b.getAttribute('data-toggle-item'));
        render(container);
        window.scrollTo({ top: scrollY, behavior: 'instant' });
      })
    );

    container.querySelectorAll('[data-issue-item]').forEach((inp) =>
      inp.addEventListener('input', (e) => {
        const z = data.zones.find((x) => x.id === inp.getAttribute('data-issue-zone'));
        const it = z && z.items.find((x) => x.id === inp.getAttribute('data-issue-item'));
        if (it) {
          it.issueNote = e.target.value;
          save();
        }
      })
    );

    container.querySelectorAll('[data-del-item]').forEach((b) =>
      b.addEventListener('click', () => {
        if (!confirm('Supprimer ce matériel de l’inventaire VSAV ?')) return;
        const zId = b.getAttribute('data-del-zone');
        const iId = b.getAttribute('data-del-item');
        const z = data.zones.find((x) => x.id === zId);
        if (z) {
          z.items = z.items.filter((i) => i.id !== iId);
          data.zones = data.zones.filter((zone) => zone.items.length > 0);
          save();
          render(container);
          window.SUAP.App.showToast('Matériel supprimé');
        }
      })
    );

    container.querySelector('#vsav-reset-check').addEventListener('click', () => {
      if (!confirm('Réinitialiser toutes les cases pour une nouvelle prise de garde ?')) return;
      data.zones.forEach((z) => {
        z.items.forEach((it) => {
          it.status = 'pending';
          it.issueNote = '';
        });
      });
      data.lastCheck = '';
      save();
      render(container);
      window.SUAP.App.showToast('Nouvelle vérification VSAV prête');
    });

    container.querySelector('#vsav-copy-report').addEventListener('click', async () => {
      const txt = generateReportText();
      try {
        await navigator.clipboard.writeText(txt);
        window.SUAP.App.showToast('📋 Rapport VSAV copié !');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        window.SUAP.App.showToast('📋 Rapport VSAV copié !');
      }
    });

    container.querySelector('#vsav-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventaire-vsav-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.SUAP.App.showToast('Inventaire JSON téléchargé');
    });

    container.querySelector('#vsav-import').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = sanitizeInventory(JSON.parse(String(reader.result)));
          if (!parsed || parsed.zones.length === 0) throw new Error('Format invalide');
          if (!confirm(`Remplacer l’inventaire actuel par « ${parsed.centreName} » (${parsed.zones.length} emplacement(s)) ?`)) {
            return;
          }
          data = parsed;
          save();
          render(container);
          window.SUAP.App.showToast('Inventaire VSAV importé avec succès');
        } catch (_) {
          window.SUAP.App.showToast('Erreur : fichier JSON d’inventaire invalide');
        }
      };
      reader.readAsText(file);
    });
  }

  window.SUAP.CentreModule = {
    render,
  };
})();
