window.SUAP = window.SUAP || {};

(function () {
  const STORAGE_KEY = 'suap_terrain_bilan_v1';

  function defaultBilan() {
    return {
      engin: 'VSAV 1',
      motif: '',
      age: '',
      sexe: '',
      circonstances: '',
      opqrst: '',
      mhtaf: {
        maladies: '',
        hospitalisations: '',
        traitements: '',
        allergies: '',
        facteurs: '',
      },
      lesions: '',
      gestes: [],
      constantes: [],
      draftVitals: {
        evda: 'E',
        gcs: '15',
        fr: '',
        spo2: '',
        o2: '',
        fc: '',
        pa: '',
        trc: '< 2s',
        temp: '',
        glyc: '',
        evs: '',
      },
      surveillanceMode: '10', // 5 or 10 min (LOGI/14)
      lastBilanTs: null,
    };
  }

  function loadBilan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultBilan();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultBilan(), parsed, {
        mhtaf: Object.assign(defaultBilan().mhtaf, parsed.mhtaf || {}),
        draftVitals: Object.assign(defaultBilan().draftVitals, parsed.draftVitals || {}),
      });
    } catch (_) {
      return defaultBilan();
    }
  }

  let bilan = loadBilan();
  let surveillanceTicker = null;
  let alertedForTs = null;

  function formatMMSS(sec) {
    const safe = Math.max(0, sec);
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function startSurveillanceTicker() {
    if (surveillanceTicker) return;
    surveillanceTicker = setInterval(() => {
      const btnClock = document.getElementById('add-vitals-clock');
      if (btnClock) btnClock.textContent = currentHHMM();

      const banner = document.getElementById('surv-countdown-banner');
      const textEl = document.getElementById('surv-countdown-text');
      if (!bilan.lastBilanTs) {
        if (banner) banner.style.display = 'none';
        return;
      }

      const periodSec = Number(bilan.surveillanceMode || 10) * 60;
      const elapsedSec = Math.floor((Date.now() - bilan.lastBilanTs) / 1000);
      const remainingSec = periodSec - elapsedSec;

      if (banner) banner.style.display = 'flex';
      if (remainingSec <= 0) {
        if (banner) banner.className = 'alert-box alert-danger';
        if (textEl) {
          textEl.innerHTML = `<strong>⚠️ Bilan de surveillance (Fiche 14) à renouveler maintenant !</strong> (+${formatMMSS(-remainingSec)})`;
        }
        if (alertedForTs !== bilan.lastBilanTs) {
          alertedForTs = bilan.lastBilanTs;
          window.SUAP.App.showToast(`⏱️ Surveillance (${bilan.surveillanceMode} min) : reprendre les constantes !`);
          if (navigator.vibrate) {
            try {
              navigator.vibrate([120, 80, 120]);
            } catch (_) {}
          }
        }
      } else {
        if (banner) {
          banner.className = remainingSec <= 60 ? 'alert-box alert-warning' : 'alert-box alert-info';
        }
        if (textEl) {
          textEl.innerHTML = `⏱️ Prochain bilan de surveillance (/${escapeHtml(bilan.surveillanceMode)} min) dans <strong>${formatMMSS(remainingSec)}</strong>`;
        }
      }
    }, 1000);
  }

  startSurveillanceTicker();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bilan));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function currentHHMM() {
    return new Date().toTimeString().slice(0, 5);
  }

  function generateTransmissionText() {
    const lines = [];
    lines.push(`=== BILAN ${bilan.engin || 'VSAV'} — TRANSMISSION CTA / SAMU ===`);
    lines.push(`Heure synthèse : ${currentHHMM()} (Aucune donnée nominative)`);
    if (bilan.motif || bilan.sexe || bilan.age) {
      lines.push(
        `VICTIME : ${bilan.sexe || '?'} · Âge approx. ${bilan.age || '?'} ans | Motif : ${bilan.motif || 'Non renseigné'}`
      );
    }
    if (bilan.circonstances) lines.push(`1er/2e REGARD (Circonstances) : ${bilan.circonstances}`);
    if (bilan.opqrst) lines.push(`PLAINTE (PQRST) : ${bilan.opqrst}`);

    if (bilan.constantes.length) {
      lines.push('');
      lines.push('CONSTANTES HORODATÉES (3e / 4e REGARD) :');
      bilan.constantes.forEach((c) => {
        const parts = [`[${c.time}]`];
        if (c.evda) parts.push(`EVDA:${c.evda}`);
        if (c.gcs) parts.push(`GCS:${c.gcs}/15`);
        if (c.fr) parts.push(`FR:${c.fr}/min`);
        if (c.spo2) parts.push(`SpO2:${c.spo2}%${c.o2 ? ` (O2 ${c.o2}L)` : ' (AA)'}`);
        if (c.fc) parts.push(`FC:${c.fc}/min`);
        if (c.pa) parts.push(`PA:${c.pa}`);
        if (c.trc) parts.push(`TRC:${c.trc}`);
        if (c.temp) parts.push(`T°:${c.temp}°C`);
        if (c.glyc) parts.push(`Glyc:${c.glyc}g/L`);
        if (c.evs) parts.push(`Douleur:${c.evs}/10`);
        lines.push('• ' + parts.join(' | '));
      });
    }

    const m = bilan.mhtaf;
    const mParts = [];
    if (m.maladies) mParts.push(`M: ${m.maladies}`);
    if (m.hospitalisations) mParts.push(`H: ${m.hospitalisations}`);
    if (m.traitements) mParts.push(`T: ${m.traitements}`);
    if (m.allergies) mParts.push(`A: ${m.allergies}`);
    if (m.facteurs) mParts.push(`F: ${m.facteurs}`);
    if (mParts.length) {
      lines.push('');
      lines.push('MHTAF : ' + mParts.join(' · '));
    }

    if (bilan.lesions) lines.push(`EXAMEN LÉSIONNEL : ${bilan.lesions}`);
    if (bilan.gestes.length) {
      lines.push('');
      lines.push('GESTES EFFECTUÉS : ' + bilan.gestes.join(', '));
    }
    lines.push(`SURVEILLANCE (Fiche 14) : Toutes les ${bilan.surveillanceMode} min`);
    return lines.join('\n');
  }

  function render(container) {
    const v = bilan.draftVitals;
    const summaryText = generateTransmissionText();

    container.innerHTML = `
      <div class="alert-box alert-info" style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <span style="font-size:0.8rem;">🔒 <strong>Anonymat / RGPD</strong> : ne saisir aucun nom, prénom ou adresse de victime. Stockage 100% local sur l'appareil.</span>
        <button id="bilan-clear-all" class="btn btn-secondary" style="min-height:36px; padding:6px 12px; font-size:0.78rem;">
          🗑️ Nouveau bilan
        </button>
      </div>

      <!-- Identité anonyme & circonstances -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>1er & 2e Regards — Contexte</span></div>
        <div class="field-grid">
          <div class="field">
            <label>Engin</label>
            <input class="input" data-bilan="engin" value="${escapeHtml(bilan.engin)}" placeholder="VSAV 1" />
          </div>
          <div class="field">
            <label>Motif de départ</label>
            <input class="input" data-bilan="motif" value="${escapeHtml(bilan.motif)}" placeholder="AVP, Malaise, Chute..." />
          </div>
          <div class="field">
            <label>Sexe / Catégorie</label>
            <select class="select" data-bilan="sexe">
              <option value="">-- Choisir --</option>
              <option value="Homme" ${bilan.sexe === 'Homme' ? 'selected' : ''}>Homme</option>
              <option value="Femme" ${bilan.sexe === 'Femme' ? 'selected' : ''}>Femme</option>
              <option value="Enfant" ${bilan.sexe === 'Enfant' ? 'selected' : ''}>Enfant</option>
              <option value="Nourrisson" ${bilan.sexe === 'Nourrisson' ? 'selected' : ''}>Nourrisson</option>
            </select>
          </div>
          <div class="field">
            <label>Âge approx.</label>
            <input class="input" data-bilan="age" type="number" min="0" max="120" value="${escapeHtml(bilan.age)}" placeholder="Ex: 54" />
          </div>
          <div class="field full">
            <label>Circonstances / Cinétique</label>
            <input class="input" data-bilan="circonstances" value="${escapeHtml(bilan.circonstances)}" placeholder="Chute de sa hauteur, choc frontal 50 km/h..." />
          </div>
          <div class="field full">
            <label>Plainte principale (PQRST : Provoqué par, Qualité, Région, Sévérité, Temporalité)</label>
            <textarea class="textarea" data-bilan="opqrst" placeholder="Douleur thoracique rétrosternale en étau depuis 14h20, EVA 7/10...">${escapeHtml(bilan.opqrst)}</textarea>
          </div>
        </div>
      </section>

      <!-- Constantes horodatées -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="section-label" style="margin:0;">3e & 4e Regards — Constantes horodatées</span>
          <div style="display:flex; gap:6px;">
            <button class="chip ${bilan.surveillanceMode === '5' ? 'active' : ''}" data-surv="5">Détresse : /5 min</button>
            <button class="chip ${bilan.surveillanceMode === '10' ? 'active' : ''}" data-surv="10">Standard : /10 min</button>
          </div>
        </div>

        <div class="field-grid field-grid-3">
          <div class="field">
            <label>EVDA</label>
            <select class="select" data-vital="evda">
              ${['E', 'V', 'D', 'A']
                .map((x) => `<option value="${x}" ${v.evda === x ? 'selected' : ''}>${x}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label>Glasgow (/15)</label>
            <input class="input" data-vital="gcs" type="number" min="3" max="15" value="${escapeHtml(v.gcs)}" />
          </div>
          <div class="field">
            <label>FR (/min)</label>
            <input class="input" data-vital="fr" type="number" value="${escapeHtml(v.fr)}" placeholder="16" />
          </div>
          <div class="field">
            <label>SpO₂ (%)</label>
            <input class="input" data-vital="spo2" type="number" max="100" value="${escapeHtml(v.spo2)}" placeholder="98" />
          </div>
          <div class="field">
            <label>O₂ (L/min)</label>
            <input class="input" data-vital="o2" type="number" max="15" value="${escapeHtml(v.o2)}" placeholder="AA ou 9-15" />
          </div>
          <div class="field">
            <label>FC (/min)</label>
            <input class="input" data-vital="fc" type="number" value="${escapeHtml(v.fc)}" placeholder="78" />
          </div>
          <div class="field">
            <label>PA (mmHg)</label>
            <input class="input" data-vital="pa" value="${escapeHtml(v.pa)}" placeholder="125/75" />
          </div>
          <div class="field">
            <label>TRC</label>
            <select class="select" data-vital="trc">
              <option value="< 2s" ${v.trc === '< 2s' ? 'selected' : ''}>&lt; 2 sec (Normal)</option>
              <option value="> 2s" ${v.trc === '> 2s' ? 'selected' : ''}>&gt; 2 sec (Allongé)</option>
            </select>
          </div>
          <div class="field">
            <label>T° (°C)</label>
            <input class="input" data-vital="temp" type="number" step="0.1" value="${escapeHtml(v.temp)}" placeholder="37.0" />
          </div>
          <div class="field">
            <label>Glycémie (g/L)</label>
            <input class="input" data-vital="glyc" type="number" step="0.05" value="${escapeHtml(v.glyc)}" placeholder="1.05" />
          </div>
          <div class="field">
            <label>Douleur EVS/EN (/10)</label>
            <input class="input" data-vital="evs" type="number" min="0" max="10" value="${escapeHtml(v.evs)}" placeholder="0–10" />
          </div>
        </div>

        <div id="surv-countdown-banner" class="alert-box alert-info" style="display:${bilan.lastBilanTs ? 'flex' : 'none'}; align-items:center; justify-content:space-between; gap:8px;">
          <span id="surv-countdown-text" style="font-size:0.82rem;">⏱️ Minuteur de surveillance actif (/${escapeHtml(bilan.surveillanceMode)} min)</span>
        </div>

        <button id="add-vitals-btn" class="btn btn-primary btn-block">
          ⏱️ Horodater et enregistrer ces constantes (<span id="add-vitals-clock">${currentHHMM()}</span>)
        </button>

        ${
          bilan.constantes.length
            ? `<div style="display:flex; flex-direction:column; gap:6px;">
                ${bilan.constantes
                  .map((c, idx) => {
                    const parts = [];
                    if (c.evda) parts.push(`EVDA:${escapeHtml(c.evda)}`);
                    if (c.gcs) parts.push(`GCS:${escapeHtml(c.gcs)}`);
                    if (c.fr) parts.push(`FR:${escapeHtml(c.fr)}`);
                    if (c.spo2) parts.push(`SpO₂:${escapeHtml(c.spo2)}%${c.o2 ? ` (O₂ ${escapeHtml(c.o2)}L)` : ''}`);
                    if (c.fc) parts.push(`FC:${escapeHtml(c.fc)}`);
                    if (c.pa) parts.push(`PA:${escapeHtml(c.pa)}`);
                    if (c.trc) parts.push(`TRC:${escapeHtml(c.trc)}`);
                    if (c.glyc) parts.push(`Glyc:${escapeHtml(c.glyc)}g/L`);
                    if (c.temp) parts.push(`T°:${escapeHtml(c.temp)}°C`);
                    if (c.evs) parts.push(`EVS:${escapeHtml(c.evs)}/10`);
                    return `
                  <div class="subcard" style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                    <div style="font-size:0.8rem;">
                      <strong>[${escapeHtml(c.time)}]</strong> ${parts.join(' · ')}
                    </div>
                    <button class="icon-btn" style="min-width:34px; height:34px;" data-del-vital="${idx}" aria-label="Supprimer">✕</button>
                  </div>
                `;
                  })
                  .join('')}
              </div>`
            : ''
        }
      </section>

      <!-- MHTAF (DGSCGC 2026) & Lésions -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>Interrogatoire MHTAF (Fiche 00 — 2026)</span></div>
        <div class="field-grid">
          <div class="field">
            <label>M — Maladies</label>
            <input class="input" data-mhtaf="maladies" value="${escapeHtml(bilan.mhtaf.maladies)}" placeholder="HTA, Diabète, Asthme, IRC..." />
          </div>
          <div class="field">
            <label>H — Hospitalisations</label>
            <input class="input" data-mhtaf="hospitalisations" value="${escapeHtml(bilan.mhtaf.hospitalisations)}" placeholder="Récentes / chirurgies..." />
          </div>
          <div class="field">
            <label>T — Traitements (Anticoagulants !)</label>
            <input class="input" data-mhtaf="traitements" value="${escapeHtml(bilan.mhtaf.traitements)}" placeholder="Eliquis, Kardégic, Insuline..." />
          </div>
          <div class="field">
            <label>A — Allergies</label>
            <input class="input" data-mhtaf="allergies" value="${escapeHtml(bilan.mhtaf.allergies)}" placeholder="Pénicilline, aucune connue..." />
          </div>
          <div class="field full">
            <label>F — Facteurs de risque (Tabac, HTA, diabète, grossesse, dernier repas...)</label>
            <input class="input" data-mhtaf="facteurs" value="${escapeHtml(bilan.mhtaf.facteurs)}" placeholder="Tabac, grossesse 34 SA, dernier repas 12h..." />
          </div>
          <div class="field full">
            <label>Examen lésionnel (tête aux pieds)</label>
            <input class="input" data-bilan="lesions" value="${escapeHtml(bilan.lesions)}" placeholder="Plaie arcade D, douleur poignet G, pas de déficit neuro..." />
          </div>
        </div>
      </section>

      <!-- Gestes réalisés -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>Gestes effectués</span><span>${bilan.gestes.length} sélectionné(s)</span></div>
        <div class="gestes-wrap">
          ${window.SUAP.CONSTANTES.commonGestes
            .map((g) => {
              const active = bilan.gestes.includes(g);
              return `<button class="geste-pill ${active ? 'active' : ''}" data-geste="${escapeHtml(g)}">${active ? '✓ ' : ''}${escapeHtml(g)}</button>`;
            })
            .join('')}
        </div>
      </section>

      <!-- Synthèse Transmission CTA / SAMU -->
      <section class="card" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-label"><span>Synthèse prête à lire — CTA-CODIS / SAMU</span></div>
        <div id="transmission-preview" class="transmission-box">${escapeHtml(summaryText)}</div>
        <button id="copy-bilan-btn" class="btn btn-green btn-block">
          📋 Copier la synthèse du bilan
        </button>
      </section>
    `;

    // Bind fields (both input & change so <select> is 100% reliable on iOS Safari)
    container.querySelectorAll('[data-bilan]').forEach((el) => {
      const handler = (e) => {
        bilan[el.getAttribute('data-bilan')] = e.target.value;
        save();
        updatePreview(container);
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    container.querySelectorAll('[data-mhtaf]').forEach((el) => {
      const handler = (e) => {
        bilan.mhtaf[el.getAttribute('data-mhtaf')] = e.target.value;
        save();
        updatePreview(container);
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    container.querySelectorAll('[data-vital]').forEach((el) => {
      const handler = (e) => {
        bilan.draftVitals[el.getAttribute('data-vital')] = e.target.value;
        save();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    container.querySelectorAll('[data-surv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bilan.surveillanceMode = btn.getAttribute('data-surv');
        alertedForTs = null;
        save();
        render(container);
      });
    });

    container.querySelector('#add-vitals-btn').addEventListener('click', () => {
      bilan.constantes.unshift({
        time: currentHHMM(),
        ...bilan.draftVitals,
      });
      bilan.lastBilanTs = Date.now();
      alertedForTs = null;
      save();
      window.SUAP.App.showToast(`Constantes enregistrées à ${currentHHMM()} · Rappel dans ${bilan.surveillanceMode} min`);
      render(container);
    });

    container.querySelectorAll('[data-del-vital]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-del-vital'));
        bilan.constantes.splice(idx, 1);
        save();
        render(container);
      });
    });

    container.querySelectorAll('[data-geste]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.getAttribute('data-geste');
        const idx = bilan.gestes.indexOf(g);
        if (idx >= 0) bilan.gestes.splice(idx, 1);
        else bilan.gestes.push(g);
        save();
        render(container);
      });
    });

    container.querySelector('#copy-bilan-btn').addEventListener('click', async () => {
      const text = generateTransmissionText();
      try {
        await navigator.clipboard.writeText(text);
        window.SUAP.App.showToast('📋 Synthèse copiée dans le presse-papiers !');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        window.SUAP.App.showToast('📋 Synthèse copiée !');
      }
    });

    container.querySelector('#bilan-clear-all').addEventListener('click', () => {
      if (confirm('Effacer toutes les données de ce bilan pour en démarrer un nouveau ?')) {
        bilan = defaultBilan();
        save();
        render(container);
        window.SUAP.App.showToast('Nouveau bilan vierge prêt');
      }
    });
  }

  function updatePreview(container) {
    const el = container.querySelector('#transmission-preview');
    if (el) el.textContent = generateTransmissionText();
  }

  window.SUAP.BilanModule = {
    render,
  };
})();
