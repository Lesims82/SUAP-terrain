window.SUAP = window.SUAP || {};

(function () {
  const STORAGE_KEY = 'suap_terrain_sdis_v1';

  const DEFAULT_NOTES = [
    {
      id: 'sdis-template-1',
      title: 'Critères de renfort SMUR / Médecin (À adapter à mon SDIS)',
      category: 'SMUR / Médical',
      sdisRef: 'Protocole local',
      pinned: true,
      updatedAt: 'Modèle',
      content:
        '• Toute détresse vitale avérée (ACR, inconscience, choc, détresse respiratoire grave)\n• Douleur thoracique suspecte de SCA / ECG demandé par médecin\n• Suspicion d’AVC aigu (filière UNV)\n• Accouchement imminent (Malinas ≥ 5 ou envie de pousser)\n• Brûlure grave (> 20% adulte, > 10% enfant, face/inhalation)\n• Intoxication opiacés avec Naloxone ou CO femme enceinte / PC\n\n👉 Clique sur « Modifier » pour personnaliser selon les notes opérationnelles de ton SDIS.',
    },
    {
      id: 'sdis-template-2',
      title: 'Vérification sac premier secours & Cellule VSAV',
      category: 'Matériel VSAV',
      sdisRef: 'Check-list garde',
      pinned: false,
      updatedAt: 'Modèle',
      content:
        '• Bouteilles O₂ : B5 portable > 100 bars | B15 cellule > 100 bars\n• DAE : témoin OK, électrodes adultes + pédiatriques non périmées, rasoir, ciseaux\n• Aspirateur de mucosités : batterie chargée + sondes adaptées\n• Garrots tourniquets + pansements compressifs + gazes SH\n• Glucomètre (bandelettes / lancettes) + sucres\n• Détecteur CO personnel chargé et testé',
    },
  ];

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_NOTES.slice();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_NOTES.slice();
    } catch (_) {
      return DEFAULT_NOTES.slice();
    }
  }

  let notes = loadNotes();
  let editingId = null;
  let showForm = false;

  function saveNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function render(container) {
    const editingNote = editingId ? notes.find((n) => n.id === editingId) : null;
    const sorted = notes.slice().sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <div>
          <h2 class="protocol-title">Mes Protocoles & Notes SDIS</h2>
          <p class="protocol-summary">Enregistrés hors-ligne dans ton appareil (exportables en JSON)</p>
        </div>
        <button id="sdis-add-btn" class="btn btn-primary" style="min-height:42px; padding:8px 14px;">
          ${showForm ? '✕ Fermer' : '+ Ajouter une fiche'}
        </button>
      </div>

      ${
        showForm
          ? `<form id="sdis-form" class="card" style="display:flex; flex-direction:column; gap:10px;">
              <div class="section-label"><span>${editingNote ? 'Modifier la fiche SDIS' : 'Nouvelle fiche SDIS personnelle'}</span></div>
              <div class="field-grid">
                <div class="field full">
                  <label>Titre de la fiche *</label>
                  <input id="sdis-title" class="input" required value="${escapeHtml(editingNote ? editingNote.title : '')}" placeholder="Ex: Protocole Naloxone SDIS 69, Numéros CTA..." />
                </div>
                <div class="field">
                  <label>Catégorie</label>
                  <select id="sdis-cat" class="select">
                    ${['SUAP', 'SMUR / Médical', 'Pédiatrie', 'Matériel VSAV', 'Autre']
                      .map(
                        (c) =>
                          `<option value="${c}" ${editingNote && editingNote.category === c ? 'selected' : ''}>${c}</option>`
                      )
                      .join('')}
                  </select>
                </div>
                <div class="field">
                  <label>Référence / Note SDIS</label>
                  <input id="sdis-ref" class="input" value="${escapeHtml(editingNote ? editingNote.sdisRef : '')}" placeholder="Ex: NO-SUAP-2026" />
                </div>
                <div class="field full">
                  <label>Contenu / Consignes terrain *</label>
                  <textarea id="sdis-content" class="textarea" style="min-height:130px;" required placeholder="Saisis tes protocoles locaux, posologies, consignes de ton SDIS...">${escapeHtml(editingNote ? editingNote.content : '')}</textarea>
                </div>
              </div>
              <div style="display:flex; gap:8px;">
                <button type="submit" class="btn btn-green" style="flex:1;">💾 Enregistrer</button>
                <button type="button" id="sdis-cancel" class="btn btn-secondary">Annuler</button>
              </div>
            </form>`
          : ''
      }

      <div class="protocol-list">
        ${sorted
          .map(
            (n) => `
          <article class="card" style="display:flex; flex-direction:column; gap:8px; border-left:5px solid ${n.pinned ? 'var(--amber)' : 'var(--blue)'};">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <div class="badges-row" style="margin-bottom:4px;">
                  <span class="badge badge-pse2">${escapeHtml(n.category)}</span>
                  ${n.sdisRef ? `<span class="protocol-code">${escapeHtml(n.sdisRef)}</span>` : ''}
                  ${n.pinned ? `<span class="badge badge-pse1">★ Épinglé</span>` : ''}
                </div>
                <h3 class="protocol-title" style="font-size:1rem;">${escapeHtml(n.title)}</h3>
              </div>
              <div style="display:flex; gap:4px;">
                <button class="icon-btn" style="min-width:36px; height:36px;" data-sdis-pin="${n.id}" title="Épingler">
                  ${n.pinned ? '★' : '☆'}
                </button>
                <button class="icon-btn" style="min-width:36px; height:36px;" data-sdis-edit="${n.id}" title="Modifier">
                  ✏️
                </button>
                <button class="icon-btn" style="min-width:36px; height:36px;" data-sdis-del="${n.id}" title="Supprimer">
                  🗑️
                </button>
              </div>
            </div>
            <div style="white-space:pre-wrap; font-size:0.86rem; color:var(--text-muted);">${escapeHtml(n.content)}</div>
            <div style="font-size:0.72rem; color:var(--text-dim);">Mis à jour : ${escapeHtml(n.updatedAt)}</div>
          </article>
        `
          )
          .join('')}
      </div>

      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>Sauvegarde & Transfert (Téléphone ↔ PC)</span></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button id="sdis-export" class="btn btn-secondary">⬇️ Exporter JSON</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            ⬆️ Importer JSON
            <input id="sdis-import" type="file" accept="application/json" style="display:none;" />
          </label>
        </div>
      </section>
    `;

    container.querySelector('#sdis-add-btn').addEventListener('click', () => {
      if (showForm) {
        showForm = false;
        editingId = null;
      } else {
        showForm = true;
        editingId = null;
      }
      render(container);
    });

    const form = container.querySelector('#sdis-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = container.querySelector('#sdis-title').value.trim();
        const category = container.querySelector('#sdis-cat').value;
        const sdisRef = container.querySelector('#sdis-ref').value.trim();
        const content = container.querySelector('#sdis-content').value.trim();
        if (!title || !content) return;
        const now = new Date().toLocaleDateString('fr-FR');
        if (editingId) {
          notes = notes.map((n) =>
            n.id === editingId ? { ...n, title, category, sdisRef, content, updatedAt: now } : n
          );
          window.SUAP.App.showToast('Fiche SDIS mise à jour');
        } else {
          notes.unshift({
            id: 'sdis-' + Date.now(),
            title,
            category,
            sdisRef,
            content,
            pinned: false,
            updatedAt: now,
          });
          window.SUAP.App.showToast('Fiche SDIS ajoutée');
        }
        saveNotes();
        showForm = false;
        editingId = null;
        render(container);
      });

      container.querySelector('#sdis-cancel').addEventListener('click', () => {
        showForm = false;
        editingId = null;
        render(container);
      });
    }

    container.querySelectorAll('[data-sdis-pin]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-sdis-pin');
        notes = notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
        saveNotes();
        render(container);
      })
    );

    container.querySelectorAll('[data-sdis-edit]').forEach((b) =>
      b.addEventListener('click', () => {
        editingId = b.getAttribute('data-sdis-edit');
        showForm = true;
        render(container);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
    );

    container.querySelectorAll('[data-sdis-del]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-sdis-del');
        if (confirm('Supprimer cette fiche SDIS ?')) {
          notes = notes.filter((n) => n.id !== id);
          saveNotes();
          render(container);
          window.SUAP.App.showToast('Fiche supprimée');
        }
      })
    );

    container.querySelector('#sdis-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mes-protocoles-sdis-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.SUAP.App.showToast('Sauvegarde JSON téléchargée');
    });

    container.querySelector('#sdis-import').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (!Array.isArray(imported)) throw new Error('Format invalide');
          notes = imported;
          saveNotes();
          render(container);
          window.SUAP.App.showToast(`${imported.length} fiche(s) SDIS importée(s)`);
        } catch (_) {
          window.SUAP.App.showToast('Erreur : fichier JSON invalide');
        }
      };
      reader.readAsText(file);
    });
  }

  window.SUAP.SdisModule = {
    render,
  };
})();
