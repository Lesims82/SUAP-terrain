window.SUAP = window.SUAP || {};

(function () {
  const STORAGE_KEY = 'suap_terrain_centre_vsav_v2';

  let printModalOpen = false;
  let printModalPushedHistory = false;

  function cloneDefault() {
    return JSON.parse(JSON.stringify(window.SUAP.INVENTAIRE_VSAV_DEFAULT));
  }

  function sanitizeZones(rawZones) {
    if (!Array.isArray(rawZones)) return [];
    return rawZones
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
                dispoCs: it.dispoCs != null ? String(it.dispoCs).trim() : '',
                demande: it.demande != null ? String(it.demande).trim() : '',
                note: it.note != null ? String(it.note).trim() : '',
                status: it.status === 'ok' || it.status === 'issue' ? it.status : 'pending',
                issueNote: it.issueNote != null ? String(it.issueNote).trim() : '',
              }))
          : [],
      }));
  }

  function sanitizeStore(raw) {
    if (!raw || typeof raw !== 'object' || !raw.inventories || typeof raw.inventories !== 'object') {
      return null;
    }
    const inventories = {};
    Object.keys(raw.inventories).forEach((key) => {
      const inv = raw.inventories[key];
      if (!inv || !Array.isArray(inv.zones)) return;
      inventories[key] = {
        id: inv.id || key,
        label: String(inv.label || key),
        subtitle: String(inv.subtitle || ''),
        lastCheck: typeof inv.lastCheck === 'string' ? inv.lastCheck : '',
        zones: sanitizeZones(inv.zones),
      };
    });
    if (Object.keys(inventories).length === 0) return null;
    return {
      centreName:
        typeof raw.centreName === 'string' && raw.centreName.trim()
          ? raw.centreName.trim()
          : 'Mon Centre — VSAV (SDIS 82)',
      sacNumber: typeof raw.sacNumber === 'string' ? raw.sacNumber : '',
      verifierName: typeof raw.verifierName === 'string' ? raw.verifierName : '',
      inventories,
    };
  }

  const SDIS82_LOGO_IMG = `<img src="./assets/logo-sdis82.jpg" alt="Logo Sapeurs-Pompiers Tarn-et-Garonne" class="ps-logo-sdis" />`;

  const SAC_O2_BADGE_SVG = `
    <svg class="ps-sac-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" fill="none">
      <rect x="28" y="4" width="24" height="10" rx="5" stroke="#991B1B" stroke-width="4" fill="none"/>
      <rect x="14" y="14" width="52" height="78" rx="14" fill="#C8102E" stroke="#7F1D1D" stroke-width="2.5"/>
      <rect x="6" y="34" width="9" height="42" rx="4" fill="#991B1B"/>
      <rect x="65" y="34" width="9" height="42" rx="4" fill="#991B1B"/>
      <rect x="21" y="46" width="38" height="36" rx="8" fill="#B91C1C" stroke="#7F1D1D" stroke-width="1.8"/>
      <path d="M24 60 L40 52 L56 60" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M24 71 L40 63 L56 71" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="40" cy="30" r="10" fill="#FFFFFF"/>
      <rect x="37.5" y="24" width="5" height="12" rx="1" fill="#C8102E"/>
      <rect x="34" y="27.5" width="12" height="5" rx="1" fill="#C8102E"/>
    </svg>
  `;

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return sanitizeStore(cloneDefault());
      const parsed = sanitizeStore(JSON.parse(raw));
      return parsed || sanitizeStore(cloneDefault());
    } catch (_) {
      return sanitizeStore(cloneDefault());
    }
  }

  let data = loadData();
  const invKeys = () => Object.keys(data.inventories);

  const uiState = {
    activeInvId: invKeys()[0] || 'sac-o2',
    query: '',
    filter: 'all', // all | pending | issue
    showAddForm: false,
    editingName: false,
  };

  function getActiveInv() {
    if (!data.inventories[uiState.activeInvId]) {
      uiState.activeInvId = invKeys()[0];
    }
    return data.inventories[uiState.activeInvId];
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function normalize(str) {
    if (window.SUAP.SearchEngine && window.SUAP.SearchEngine.normalize) {
      return window.SUAP.SearchEngine.normalize(str);
    }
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

  function isItemFlagged(it, isPharma) {
    return it.status === 'issue' || (isPharma && it.demande && it.demande.trim() !== '' && it.demande.trim() !== '0');
  }

  function getStats(inv) {
    const isPharma = inv.id === 'pharmacie-vsav';
    let total = 0;
    let ok = 0;
    let issues = 0;
    inv.zones.forEach((z) => {
      z.items.forEach((it) => {
        total += 1;
        if (isItemFlagged(it, isPharma)) issues += 1;
        else if (it.status === 'ok') ok += 1;
      });
    });
    return { total, ok, issues, pending: total - ok - issues };
  }

  function generateReportText(inv) {
    const stats = getStats(inv);
    const now = new Date().toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const isPharma = inv.id === 'pharmacie-vsav';
    const lines = [
      `=== ${isPharma ? 'COMMANDE PHARMACIE / RELEVÉ' : 'VÉRIFICATION'} : ${data.centreName} ===`,
      `Inventaire : ${inv.label.replace(/^[^\wÀ-ÿ]+\s*/, '')}`,
      `Date : ${now}`,
      `Bilan : ${stats.ok}/${stats.total} OK · ${stats.issues} ${isPharma ? 'à commander / anomalie(s)' : 'anomalie(s)'} · ${stats.pending} non vérifié(s)`,
    ];

    const issueLines = [];
    inv.zones.forEach((z) => {
      z.items.forEach((it) => {
        if (isItemFlagged(it, isPharma)) {
          const extras = [];
          if (isPharma && it.demande) extras.push(`Demande : ${it.demande}`);
          if (isPharma && it.dispoCs) extras.push(`Dispo CS : ${it.dispoCs}`);
          if (it.issueNote) extras.push(it.issueNote);
          issueLines.push(
            `• [${z.name}] ${it.name} (Dotation : ${it.qty})${extras.length ? ' → ' + extras.join(' · ') : ''}`
          );
        }
      });
    });

    if (issueLines.length) {
      lines.push('');
      lines.push(isPharma ? 'ARTICLES À COMMANDER / ANOMALIES :' : 'ANOMALIES / MANQUANTS À SIGNALER :');
      lines.push(...issueLines);
    } else if (stats.pending === 0) {
      lines.push('');
      lines.push('RAS — Armement complet et opérationnel.');
    }
    return lines.join('\n');
  }

  function cycleItemStatus(inv, zoneId, itemId) {
    const zone = inv.zones.find((z) => z.id === zoneId);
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
    inv.lastCheck = new Date().toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    save();
  }

  function buildPrintHtml(inv, onlyIssues) {
    const isPharma = inv.id === 'pharmacie-vsav';
    const isSacO2 = inv.id === 'sac-o2';
    const isFpt = inv.id === 'lot-fpt';
    const docTitle = isSacO2
      ? 'INVENTAIRE-TYPE SAC O₂'
      : isFpt
      ? 'FICHE INVENTAIRE LOT O₂ FPT'
      : 'FICHE DE COMMANDE PHARMACIE / VSAV';
    const stats = getStats(inv);
    const dateStr = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const timeStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const zonesToPrint = inv.zones
      .map((z) => ({
        ...z,
        items: onlyIssues ? z.items.filter((it) => isItemFlagged(it, isPharma)) : z.items,
      }))
      .filter((z) => z.items.length > 0);

    const rowsHtml = zonesToPrint.length
      ? zonesToPrint
          .map(
            (z) => `
          <tr class="ps-zone-row">
            <td colspan="4">${escapeHtml(z.name)}</td>
          </tr>
          ${z.items
            .map((it) => {
              const flagged = isItemFlagged(it, isPharma);
              if (isPharma) {
                const demText = [it.demande, it.issueNote].filter(Boolean).join(' — ');
                return `
                  <tr class="ps-item-row ${flagged ? 'is-issue' : ''}">
                    <td>
                      <strong>${escapeHtml(it.name)}</strong>
                      ${it.note ? `<span class="ps-note">${escapeHtml(it.note)}</span>` : ''}
                    </td>
                    <td class="ps-center" style="width:78px;">${escapeHtml(it.qty)}</td>
                    <td class="ps-center ${flagged ? 'ps-status-issue' : ''}" style="width:110px;">${escapeHtml(demText || (flagged ? '⚠ À commander' : ''))}</td>
                    <td class="ps-center" style="width:110px;">${escapeHtml(it.dispoCs || (it.status === 'ok' ? '☑ OK' : ''))}</td>
                  </tr>
                `;
              }
              const statusHtml =
                it.status === 'ok'
                  ? `<span class="ps-status-ok">☑ OK</span>`
                  : it.status === 'issue'
                  ? `<span class="ps-status-issue">⚠ ANOMALIE</span>`
                  : `☐`;
              return `
                <tr class="ps-item-row ${flagged ? 'is-issue' : ''}">
                  <td>
                    <strong>${escapeHtml(it.name)}</strong>
                    ${it.note ? `<span class="ps-note">${escapeHtml(it.note)}</span>` : ''}
                  </td>
                  <td class="ps-center" style="width:76px;">${escapeHtml(it.qty)}</td>
                  <td class="ps-center" style="width:96px;">${statusHtml}</td>
                  <td style="width:165px;">${escapeHtml(it.issueNote || '')}</td>
                </tr>
              `;
            })
            .join('')}
        `
          )
          .join('')
      : `<tr><td colspan="4" class="ps-center" style="padding:14px;">Aucune anomalie / aucun article à commander signalé.</td></tr>`;

    return `
      <header class="ps-header">
        <div class="ps-header-left">
          ${SDIS82_LOGO_IMG}
          <div>
            <div class="ps-org">Service départemental d’incendie et de secours<br/>de Tarn-et-Garonne (SDIS 82)</div>
            <div class="ps-org-sub">SSSM — Pharmacie · 4 rue Ernest Pécou · 82000 MONTAUBAN</div>
          </div>
        </div>
        <div class="ps-header-right">
          <div>
            <h1 class="ps-doc-title">${docTitle}</h1>
            <p class="ps-doc-sub">${onlyIssues ? 'Extrait : Anomalies / Commandes uniquement' : 'Fiche officielle complète'}</p>
          </div>
          ${isSacO2 || isFpt ? SAC_O2_BADGE_SVG : ''}
        </div>
      </header>

      <div class="ps-meta-grid">
        <div class="ps-meta-box">
          <strong>Centre de Secours / Engin</strong>
          ${escapeHtml(data.centreName)}
        </div>
        <div class="ps-meta-box">
          <strong>${isPharma ? 'Date de commande / relevé' : 'Date de vérification'}</strong>
          ${dateStr} à ${timeStr}
        </div>
        <div class="ps-meta-box">
          <strong>${isPharma ? 'Bilan contrôle' : 'N° de sac / Bouteille AGA'}</strong>
          ${
            isPharma
              ? `${stats.ok}/${stats.total} OK · ${stats.issues} à commander`
              : escapeHtml(data.sacNumber || '________________________')
          }
        </div>
      </div>

      ${
        isPharma
          ? `<div class="ps-reminder">RAPPEL : Tout remplacement de kit est subordonné au retour du justificatif d’utilisation et du kit utilisé · Les kits périmés sont échangés par la pharmacie · SURSTOCKER C’EST GASPILLER !</div>`
          : ''
      }

      <table class="ps-table">
        <thead>
          <tr>
            <th>Contenu / Désignation</th>
            <th class="ps-center">Dotation</th>
            <th class="ps-center">${isPharma ? 'Demande' : 'Vérification'}</th>
            <th class="${isPharma ? 'ps-center' : ''}">${isPharma ? 'Quantité dispo au CS' : 'Observations / N° AGA'}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="ps-footer">
        <div class="ps-sign-box">
          <strong>Nom & Grade du responsable / vérificateur :</strong><br/>
          <div style="margin-top:6px;">${escapeHtml(data.verifierName || '')}</div>
        </div>
        <div class="ps-sign-box">
          <strong>Date et signature :</strong><br/>
          <div style="margin-top:6px;">Le ${dateStr}</div>
        </div>
      </div>

      <div class="ps-foot-meta">
        <span>SUAP Terrain — Export PDF ${escapeHtml(inv.subtitle)}</span>
        <span>${stats.ok}/${stats.total} OK · ${stats.issues} anomalie(s) · ${stats.pending} restant(s)</span>
      </div>
    `;
  }

  function closePrintModal(fromPopState) {
    if (!printModalOpen) return;
    printModalOpen = false;
    document.body.style.overflow = '';
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.innerHTML = '';
    if (!fromPopState && printModalPushedHistory) {
      printModalPushedHistory = false;
      try {
        history.back();
      } catch (_) {}
    } else {
      printModalPushedHistory = false;
    }
  }

  window.addEventListener('popstate', () => {
    if (printModalOpen) {
      closePrintModal(true);
    }
  });

  function openPrintModal(inv) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const stats = getStats(inv);
    const isPharma = inv.id === 'pharmacie-vsav';
    let onlyIssues = false;

    printModalOpen = true;
    try {
      history.pushState({ suapPrintModal: true }, '');
      printModalPushedHistory = true;
    } catch (_) {}

    document.body.style.overflow = 'hidden';
    modalRoot.innerHTML = `
      <div class="modal-overlay" id="print-overlay">
        <div class="modal-sheet" role="dialog" aria-modal="true" style="max-width:520px;">
          <div class="modal-header">
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="./assets/logo-sdis82.jpg" alt="Logo SDIS 82" style="width:42px; height:42px; border-radius:6px; object-fit:contain; background:#fff; border:1px solid var(--border);" />
              <div>
                <h2 class="protocol-title" style="font-size:1.05rem;">Exporter / Imprimer en PDF</h2>
                <p class="protocol-summary">${escapeHtml(inv.label)}</p>
              </div>
            </div>
            <button class="close-btn" id="print-close" aria-label="Fermer">✕</button>
          </div>

          <div class="modal-body">
            <div class="field-grid">
              <div class="field full">
                <label>Nom & Grade du vérificateur (apparaît en bas du PDF)</label>
                <input id="print-verifier" class="input" value="${escapeHtml(data.verifierName || '')}" placeholder="Ex: Caporal-chef Dupont" />
              </div>
              ${
                !isPharma
                  ? `<div class="field full">
                       <label>N° de sac / N° bouteille AGA (facultatif)</label>
                       <input id="print-sac-num" class="input" value="${escapeHtml(data.sacNumber || '')}" placeholder="Ex: Sac n° 02 · AGA 12345" />
                     </div>`
                  : ''
              }
            </div>

            <div>
              <div class="section-label"><span>Contenu du PDF A4</span></div>
              <div class="option-grid">
                <button type="button" class="option-btn selected" id="opt-print-full">
                  <span>📄 Fiche officielle complète (${stats.total} lignes)</span>
                  <strong>A4</strong>
                </button>
                <button type="button" class="option-btn" id="opt-print-issues">
                  <span>⚠️ ${isPharma ? 'Articles à commander uniquement' : 'Anomalies / manquants uniquement'} (${stats.issues})</span>
                  <strong>Court</strong>
                </button>
              </div>
            </div>

            <div class="alert-box alert-info" style="font-size:0.8rem;">
              💡 Dans la fenêtre d’impression qui s’ouvre, choisis <strong>« Enregistrer au format PDF »</strong> (PC/Android) ou <strong>Partager → Imprimer → pincer l’aperçu</strong> (iPhone) pour enregistrer le PDF avec les logos SDIS 82.
            </div>

            <button type="button" id="launch-print-btn" class="btn btn-primary btn-block">
              🖨️ Générer le PDF / Imprimer
            </button>
          </div>
        </div>
      </div>
    `;

    modalRoot.querySelector('#print-close').addEventListener('click', () => closePrintModal(false));
    modalRoot.querySelector('#print-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'print-overlay') closePrintModal(false);
    });

    const optFull = modalRoot.querySelector('#opt-print-full');
    const optIssues = modalRoot.querySelector('#opt-print-issues');
    optFull.addEventListener('click', () => {
      onlyIssues = false;
      optFull.classList.add('selected');
      optIssues.classList.remove('selected');
    });
    optIssues.addEventListener('click', () => {
      onlyIssues = true;
      optIssues.classList.add('selected');
      optFull.classList.remove('selected');
    });

    modalRoot.querySelector('#launch-print-btn').addEventListener('click', () => {
      const verifierInp = modalRoot.querySelector('#print-verifier');
      const sacInp = modalRoot.querySelector('#print-sac-num');
      if (verifierInp) data.verifierName = verifierInp.value.trim();
      if (sacInp) data.sacNumber = sacInp.value.trim();
      save();

      const sheet = document.getElementById('print-sheet');
      if (sheet) {
        sheet.innerHTML = buildPrintHtml(inv, onlyIssues);
      }
      closePrintModal(false);
      setTimeout(() => {
        window.print();
      }, 150);
    });
  }

  function itemMatchesQuery(zoneName, it, qNorm, matchedIdsSet) {
    if (!qNorm) return true;
    if (matchedIdsSet && matchedIdsSet.has(it.id)) return true;
    const hay = normalize(`${zoneName} ${it.name} ${it.qty} ${it.note} ${it.issueNote} ${it.dispoCs} ${it.demande}`);
    return qNorm.split(' ').filter(Boolean).every((w) => hay.includes(w));
  }

  function render(container) {
    const inv = getActiveInv();
    const stats = getStats(inv);
    const pct = stats.total > 0 ? Math.round(((stats.ok + stats.issues) / stats.total) * 100) : 0;
    const isPharma = inv.id === 'pharmacie-vsav';

    container.innerHTML = `
      <!-- Sélecteur d'inventaire (Sac O2 / Lot O2 FPT / Pharmacie VSAV) -->
      <div class="chips-row" role="tablist" aria-label="Inventaires Mon Centre">
        ${invKeys()
          .map((key) => {
            const item = data.inventories[key];
            const st = getStats(item);
            return `
              <button class="chip ${uiState.activeInvId === key ? 'active' : ''}" data-switch-inv="${escapeHtml(key)}">
                ${escapeHtml(item.label)}${st.issues > 0 ? ` (${st.issues} ⚠️)` : ''}
              </button>
            `;
          })
          .join('')}
      </div>

      <!-- En-tête Mon Centre -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:flex-start; gap:10px; min-width:0; flex:1;">
            <img src="./assets/logo-sdis82.jpg" alt="Logo Sapeurs-Pompiers Tarn-et-Garonne" style="width:48px; height:48px; border-radius:8px; object-fit:contain; background:#fff; border:1px solid var(--border); flex-shrink:0;" />
            <div style="min-width:0;">
              <span class="protocol-code">MON CENTRE · ${escapeHtml(inv.subtitle)}</span>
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
                ${inv.lastCheck ? `Dernier contrôle : ${escapeHtml(inv.lastCheck)}` : 'Prêt pour vérification de prise de garde'}
              </p>
            </div>
          </div>
          <button id="vsav-add-toggle" class="btn btn-primary" style="min-height:40px; padding:8px 12px; font-size:0.84rem;">
            ${uiState.showAddForm ? '✕ Fermer' : '+ Matériel'}
          </button>
        </div>

        <div class="metrics-grid">
          <div class="metric-box info">
            <div class="metric-label">Progression</div>
            <div class="metric-value" id="vsav-stat-prog">${pct}% (${stats.ok + stats.issues}/${stats.total})</div>
          </div>
          <div class="metric-box" style="background:var(--green-bg); border-color:var(--green-border);">
            <div class="metric-label">Conformes (OK)</div>
            <div class="metric-value" id="vsav-stat-ok">${stats.ok}</div>
          </div>
          <div class="metric-box ${stats.issues > 0 ? 'danger' : ''}" id="vsav-stat-issue-box">
            <div class="metric-label">${isPharma ? 'À commander / HS' : 'Anomalies / HS'}</div>
            <div class="metric-value" id="vsav-stat-issues">${stats.issues}</div>
          </div>
          <div class="metric-box">
            <div class="metric-label">Restants</div>
            <div class="metric-value" id="vsav-stat-pending">${stats.pending}</div>
          </div>
        </div>

        <div class="progress-track" aria-label="Avancement vérification">
          <div class="progress-fill" id="vsav-progress-fill" style="width:${pct}%;"></div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button id="vsav-print-pdf" class="btn btn-blue" style="min-height:42px; font-size:0.84rem; grid-column:1 / -1;">
            🖨️ Exporter en PDF / Imprimer (Format officiel SDIS 82)
          </button>
          <button id="vsav-copy-report" class="btn btn-green" style="min-height:42px; font-size:0.84rem;">
            📋 ${isPharma ? 'Copier commande' : 'Copier rapport'}
          </button>
          <button id="vsav-reset-check" class="btn btn-secondary" style="min-height:42px; font-size:0.84rem;">
            ↺ Nouvelle vérif
          </button>
        </div>
      </section>

      ${
        uiState.showAddForm
          ? `<form id="vsav-add-form" class="card" style="display:flex; flex-direction:column; gap:10px;">
              <div class="section-label"><span>Ajouter un matériel dans « ${escapeHtml(inv.label)} »</span></div>
              <div class="field-grid">
                <div class="field full">
                  <label>Emplacement / Rubrique *</label>
                  <select id="vsav-zone-select" class="select">
                    ${inv.zones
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
                  <input id="vsav-item-name" class="input" required placeholder="Ex: MID, Brancard cuillère, Bouteille O2..." />
                </div>
                <div class="field">
                  <label>Dotation attendue</label>
                  <input id="vsav-item-qty" class="input" value="1" placeholder="Ex: 2, 1 jeu" />
                </div>
                <div class="field">
                  <label>Note / Seuil / Péremption</label>
                  <input id="vsav-item-note" class="input" placeholder="Ex: > 100 bar, tiroir haut" />
                </div>
              </div>
              <button type="submit" class="btn btn-green btn-block">💾 Ajouter à l'inventaire</button>
            </form>`
          : ''
      }

      <!-- Recherche + Autocomplétion multi-inventaires (ne perd jamais le focus) -->
      <div class="search-wrap" id="vsav-search-wrap">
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
          placeholder="Chercher un matériel dans tout le centre (Guedel, BAVU, Propaq, T5, kit...)"
          value="${escapeHtml(uiState.query)}"
          autocomplete="off"
        />
        <button id="vsav-search-clear" class="search-clear" aria-label="Effacer" style="display:${uiState.query ? 'grid' : 'none'};">✕</button>
        <div id="vsav-ac-dropdown" class="ac-dropdown" style="display:none;"></div>
      </div>

      <!-- Filtres -->
      <div class="chips-row" role="tablist">
        <button class="chip ${uiState.filter === 'all' ? 'active' : ''}" data-vsav-filter="all">Tout (${stats.total})</button>
        <button class="chip ${uiState.filter === 'pending' ? 'active' : ''}" data-vsav-filter="pending">À vérifier (${stats.pending})</button>
        <button class="chip ${uiState.filter === 'issue' ? 'active' : ''}" data-vsav-filter="issue">${isPharma ? 'À commander' : 'Anomalies'} (${stats.issues})</button>
      </div>

      <p style="margin:0; font-size:0.78rem; color:var(--text-muted);">
        Appuie sur une ligne : <strong>☐ À vérifier → ✅ OK → ⚠️ ${isPharma ? 'À commander / Manquant' : 'Manquant / HS'}</strong> · Touche le badge <strong>Dotation</strong> pour modifier le stock attendu.
      </p>

      <div id="vsav-zones-list" style="display:flex; flex-direction:column; gap:12px;"></div>

      <!-- Sauvegarde & Transfert -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label" style="margin:0;"><span>Sauvegarde Inventaires (Téléphone ↔ PC)</span></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button id="vsav-export" class="btn btn-secondary">⬇️ Exporter JSON</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            ⬆️ Importer JSON
            <input id="vsav-import" type="file" accept="application/json" style="display:none;" />
          </label>
        </div>
      </section>
    `;

    const zonesContainer = container.querySelector('#vsav-zones-list');
    const searchInput = container.querySelector('#vsav-search');
    const clearSearchBtn = container.querySelector('#vsav-search-clear');
    const vsavDropdown = container.querySelector('#vsav-ac-dropdown');

    function updateHeaderStats() {
      const st = getStats(inv);
      const p = st.total > 0 ? Math.round(((st.ok + st.issues) / st.total) * 100) : 0;
      const elProg = container.querySelector('#vsav-stat-prog');
      const elOk = container.querySelector('#vsav-stat-ok');
      const elIss = container.querySelector('#vsav-stat-issues');
      const elPen = container.querySelector('#vsav-stat-pending');
      const elBar = container.querySelector('#vsav-progress-fill');
      const elIssBox = container.querySelector('#vsav-stat-issue-box');
      if (elProg) elProg.textContent = `${p}% (${st.ok + st.issues}/${st.total})`;
      if (elOk) elOk.textContent = String(st.ok);
      if (elIss) elIss.textContent = String(st.issues);
      if (elPen) elPen.textContent = String(st.pending);
      if (elBar) elBar.style.width = `${p}%`;
      if (elIssBox) elIssBox.className = `metric-box ${st.issues > 0 ? 'danger' : ''}`;
    }

    function renderZonesList() {
      const SE = window.SUAP.SearchEngine;
      const qRaw = uiState.query.trim();
      const qNorm = normalize(qRaw);

      // Fuzzy match IDs via SearchEngine pour la recherche tolérante aux fautes dans Mon Centre
      let fuzzyIds = null;
      if (qRaw && SE) {
        const hits = SE.searchAll(qRaw, 60).filter((r) => r.type === 'materiel' && r.invId === inv.id);
        fuzzyIds = new Set(hits.map((h) => h.id.replace(`mat:${inv.id}:`, '')));
      }

      const visibleZones = inv.zones
        .map((z) => {
          const items = z.items.filter((it) => {
            const flagged = isItemFlagged(it, isPharma);
            if (uiState.filter === 'pending' && (it.status !== 'pending' || flagged)) return false;
            if (uiState.filter === 'issue' && !flagged) return false;
            return itemMatchesQuery(z.name, it, qNorm, fuzzyIds);
          });
          return { ...z, items };
        })
        .filter((z) => z.items.length > 0);

      if (visibleZones.length === 0) {
        zonesContainer.innerHTML = `
          <div class="card" style="text-align:center; padding:24px;">
            <p style="margin:0; font-weight:700;">Aucun matériel dans cette vue.</p>
          </div>
        `;
        return;
      }

      zonesContainer.innerHTML = visibleZones
        .map(
          (z) => `
          <section class="card" style="display:flex; flex-direction:column; gap:8px;">
            <div class="section-label" style="margin:0;">
              <span>📦 ${escapeHtml(z.name)}</span>
              <span>${z.items.filter((i) => i.status === 'ok' && !isItemFlagged(i, isPharma)).length}/${z.items.length} OK</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${z.items
                .map((it) => {
                  const flagged = isItemFlagged(it, isPharma);
                  const statusIcon = flagged ? '⚠️' : it.status === 'ok' ? '✅' : '☐';
                  const rowClass = flagged
                    ? 'inv-row inv-issue'
                    : it.status === 'ok'
                    ? 'inv-row inv-ok'
                    : 'inv-row';
                  const labelHtml =
                    qRaw && SE ? SE.highlightMatch(it.name, qRaw) : escapeHtml(it.name);
                  return `
                    <div class="${rowClass}">
                      <div style="display:flex; align-items:center; gap:6px;">
                        <button class="inv-toggle-btn" data-toggle-zone="${escapeHtml(z.id)}" data-toggle-item="${escapeHtml(it.id)}">
                          <span class="inv-status-icon">${statusIcon}</span>
                          <div style="min-width:0; flex:1;">
                            <div style="font-weight:800; font-size:0.88rem; line-height:1.3;">
                              ${labelHtml}
                            </div>
                            ${
                              it.note
                                ? `<div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(it.note)}</div>`
                                : ''
                            }
                          </div>
                        </button>
                        <button
                          type="button"
                          class="badge badge-pse2 inv-qty-btn"
                          data-edit-qty-zone="${escapeHtml(z.id)}"
                          data-edit-qty-item="${escapeHtml(it.id)}"
                          title="Modifier la dotation attendue"
                        >
                          Dotation : ${escapeHtml(it.qty)} ✏️
                        </button>
                        <button class="icon-btn" style="min-width:34px; height:34px; flex-shrink:0;" data-del-zone="${escapeHtml(z.id)}" data-del-item="${escapeHtml(it.id)}" title="Supprimer">
                          🗑️
                        </button>
                      </div>
                      ${
                        isPharma
                          ? `<div class="pharma-fields-row">
                               <label class="pharma-mini-field">
                                 <span>Dispo CS</span>
                                 <input
                                   class="input pharma-mini-input"
                                   data-dispo-zone="${escapeHtml(z.id)}"
                                   data-dispo-item="${escapeHtml(it.id)}"
                                   value="${escapeHtml(it.dispoCs || '')}"
                                   placeholder="Qté dispo"
                                 />
                               </label>
                               <label class="pharma-mini-field">
                                 <span>Demande</span>
                                 <input
                                   class="input pharma-mini-input"
                                   data-demande-zone="${escapeHtml(z.id)}"
                                   data-demande-item="${escapeHtml(it.id)}"
                                   value="${escapeHtml(it.demande || '')}"
                                   placeholder="Qté / n° kit"
                                 />
                               </label>
                             </div>`
                          : ''
                      }
                      ${
                        it.status === 'issue'
                          ? `<input
                               class="input"
                               style="min-height:38px; margin-top:6px; font-size:0.85rem;"
                               data-issue-zone="${escapeHtml(z.id)}"
                               data-issue-item="${escapeHtml(it.id)}"
                               value="${escapeHtml(it.issueNote || '')}"
                               placeholder="${isPharma ? 'Précision commande / n° intervention ou kit...' : 'Préciser anomalie (manquant, périmé, pression...)'}"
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
        .join('');

      // Bind item actions inside #vsav-zones-list
      zonesContainer.querySelectorAll('[data-toggle-item]').forEach((b) =>
        b.addEventListener('click', () => {
          cycleItemStatus(inv, b.getAttribute('data-toggle-zone'), b.getAttribute('data-toggle-item'));
          updateHeaderStats();
          renderZonesList();
        })
      );

      zonesContainer.querySelectorAll('[data-edit-qty-item]').forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const z = inv.zones.find((x) => x.id === b.getAttribute('data-edit-qty-zone'));
          const it = z && z.items.find((x) => x.id === b.getAttribute('data-edit-qty-item'));
          if (!it) return;
          const nextQty = prompt(`Dotation attendue en stock pour « ${it.name} » :`, it.qty);
          if (nextQty !== null && nextQty.trim() !== '') {
            it.qty = nextQty.trim();
            save();
            renderZonesList();
            window.SUAP.App.showToast(`Dotation mise à jour : ${it.qty}`);
          }
        })
      );

      zonesContainer.querySelectorAll('[data-dispo-item]').forEach((inp) =>
        inp.addEventListener('input', (e) => {
          const z = inv.zones.find((x) => x.id === inp.getAttribute('data-dispo-zone'));
          const it = z && z.items.find((x) => x.id === inp.getAttribute('data-dispo-item'));
          if (it) {
            it.dispoCs = e.target.value;
            save();
          }
        })
      );

      zonesContainer.querySelectorAll('[data-demande-item]').forEach((inp) =>
        inp.addEventListener('input', (e) => {
          const z = inv.zones.find((x) => x.id === inp.getAttribute('data-demande-zone'));
          const it = z && z.items.find((x) => x.id === inp.getAttribute('data-demande-item'));
          if (it) {
            it.demande = e.target.value;
            save();
            updateHeaderStats();
          }
        })
      );

      zonesContainer.querySelectorAll('[data-issue-item]').forEach((inp) =>
        inp.addEventListener('input', (e) => {
          const z = inv.zones.find((x) => x.id === inp.getAttribute('data-issue-zone'));
          const it = z && z.items.find((x) => x.id === inp.getAttribute('data-issue-item'));
          if (it) {
            it.issueNote = e.target.value;
            save();
          }
        })
      );

      zonesContainer.querySelectorAll('[data-del-item]').forEach((b) =>
        b.addEventListener('click', () => {
          if (!confirm('Supprimer ce matériel de cet inventaire ?')) return;
          const zId = b.getAttribute('data-del-zone');
          const iId = b.getAttribute('data-del-item');
          const z = inv.zones.find((x) => x.id === zId);
          if (z) {
            z.items = z.items.filter((i) => i.id !== iId);
            inv.zones = inv.zones.filter((zone) => zone.items.length > 0);
            save();
            render(container);
            window.SUAP.App.showToast('Matériel supprimé');
          }
        })
      );
    }

    function renderVsavAutocomplete(rawVal) {
      if (!vsavDropdown || !window.SUAP.SearchEngine) return;
      const qVal = String(rawVal || '').trim();
      if (qVal.length < 2) {
        vsavDropdown.style.display = 'none';
        return;
      }
      const SE = window.SUAP.SearchEngine;
      const hits = SE.searchAll(qVal, 16)
        .filter((r) => r.type === 'materiel')
        .slice(0, 7);
      if (!hits.length) {
        vsavDropdown.style.display = 'none';
        return;
      }
      vsavDropdown.style.display = 'block';
      vsavDropdown.innerHTML = `
        <div class="ac-section-title" style="padding:8px 12px 4px;">
          <span>Matériel dans tout le centre (${hits.length})</span>
        </div>
        <div class="ac-list">
          ${hits
            .map(
              (h, idx) => `
            <button type="button" class="ac-item" data-vsav-hit="${idx}">
              <span class="ac-icon">🚑</span>
              <div class="ac-body">
                <div class="ac-top">
                  <span class="ac-title">${SE.highlightMatch(h.title, qVal)}</span>
                  <span class="badge badge-regard">${escapeHtml(h.badge)}</span>
                </div>
                <div class="ac-sub">${SE.highlightMatch(h.subtitle, qVal)}</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>
      `;
      vsavDropdown.querySelectorAll('[data-vsav-hit]').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
          const hit = hits[Number(btn.getAttribute('data-vsav-hit'))];
          if (!hit) return;
          uiState.activeInvId = hit.invId;
          uiState.filter = 'all';
          uiState.query = hit.itemQuery;
          render(container);
        });
      });
    }

    // Bind inventory switcher
    container.querySelectorAll('[data-switch-inv]').forEach((b) =>
      b.addEventListener('click', () => {
        uiState.activeInvId = b.getAttribute('data-switch-inv');
        uiState.filter = 'all';
        uiState.query = '';
        uiState.showAddForm = false;
        render(container);
      })
    );

    // Rename centre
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
          inv.zones.push(targetZone);
        } else {
          targetZone = inv.zones.find((z) => z.id === zoneChoice);
        }
        if (!targetZone) return;

        targetZone.items.push({
          id: 'item-' + Date.now(),
          name: itemName,
          qty: itemQty,
          dispoCs: '',
          demande: '',
          note: itemNote,
          status: 'pending',
          issueNote: '',
        });
        save();
        uiState.showAddForm = false;
        window.SUAP.App.showToast('Matériel ajouté à l’inventaire');
        render(container);
      });
    }

    // Smooth search without ever rebuilding the input element!
    if (searchInput) {
      searchInput.addEventListener('focus', () => renderVsavAutocomplete(searchInput.value));
      searchInput.addEventListener('blur', () => {
        setTimeout(() => {
          if (vsavDropdown) vsavDropdown.style.display = 'none';
        }, 150);
      });
      searchInput.addEventListener('input', (e) => {
        uiState.query = e.target.value;
        if (clearSearchBtn) clearSearchBtn.style.display = uiState.query ? 'grid' : 'none';
        renderVsavAutocomplete(uiState.query);
        renderZonesList();
      });
    }
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        uiState.query = '';
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        clearSearchBtn.style.display = 'none';
        if (vsavDropdown) vsavDropdown.style.display = 'none';
        renderZonesList();
      });
    }

    container.querySelectorAll('[data-vsav-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        uiState.filter = b.getAttribute('data-vsav-filter');
        render(container);
      })
    );

    container.querySelector('#vsav-reset-check').addEventListener('click', () => {
      if (!confirm(`Réinitialiser toutes les cases de « ${inv.label} » pour une nouvelle vérification ?`)) {
        return;
      }
      inv.zones.forEach((z) => {
        z.items.forEach((it) => {
          it.status = 'pending';
          it.issueNote = '';
          it.demande = '';
          it.dispoCs = '';
        });
      });
      inv.lastCheck = '';
      save();
      render(container);
      window.SUAP.App.showToast('Nouvelle vérification prête');
    });

    container.querySelector('#vsav-print-pdf').addEventListener('click', () => {
      openPrintModal(inv);
    });

    container.querySelector('#vsav-copy-report').addEventListener('click', async () => {
      const txt = generateReportText(inv);
      try {
        await navigator.clipboard.writeText(txt);
        window.SUAP.App.showToast('📋 Rapport copié dans le presse-papiers !');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        window.SUAP.App.showToast('📋 Rapport copié !');
      }
    });

    container.querySelector('#vsav-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventaires-centre-sdis82-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.SUAP.App.showToast('Sauvegarde JSON téléchargée');
    });

    container.querySelector('#vsav-import').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = sanitizeStore(JSON.parse(String(reader.result)));
          if (!parsed) throw new Error('Format invalide');
          if (!confirm(`Remplacer les inventaires actuels par « ${parsed.centreName} » ?`)) {
            return;
          }
          data = parsed;
          uiState.activeInvId = Object.keys(data.inventories)[0];
          save();
          render(container);
          window.SUAP.App.showToast('Inventaires importés avec succès');
        } catch (_) {
          window.SUAP.App.showToast('Erreur : fichier JSON d’inventaire invalide');
        }
      };
      reader.readAsText(file);
    });

    renderZonesList();
  }

  function openWithSearch(invId, query) {
    if (invId && data.inventories[invId]) {
      uiState.activeInvId = invId;
    }
    uiState.filter = 'all';
    uiState.query = query || '';
    uiState.showAddForm = false;
  }

  window.SUAP.CentreModule = {
    render,
    openWithSearch,
    closePrintModal,
  };
})();
