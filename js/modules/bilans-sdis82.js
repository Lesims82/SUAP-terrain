window.SUAP = window.SUAP || {};

(function () {
  const GUIDE_STORAGE_KEY = 'suap_terrain_bilans82_guide_v1';

  function loadGuideChecks() {
    try {
      const raw = localStorage.getItem(GUIDE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveGuideChecks() {
    try {
      localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify(state.checkedRegards));
    } catch (_) {}
  }

  const state = {
    mode: 'schema', // 'schema' | 'guide'
    guideStep: 0,
    checkedRegards: loadGuideChecks(),
  };

  const GUIDE_STEPS = [
    {
      regard: '1er Regard',
      title: 'BILAN CIRCONSTANCIEL',
      color: 'red',
      question: 'Évaluation globale de la scène avant tout geste :',
      checks: [
        { text: 'Que s’est-il passé ? / Les infos initiales sont-elles correctes ?', actionType: 'fiche', target: 'logi-00', btnLabel: 'Fiche 00 · Général' },
        { text: 'Existe-t-il un danger ?', actionType: 'fiche', target: 'logi-01', btnLabel: 'Oui → Fiche 01 Sécuriser' },
        { text: 'Combien de victimes ?', actionType: 'fiche', target: 'logi-02', btnLabel: 'Multiples → Fiche 02 NOVI' },
        { text: 'Les moyens sont-ils suffisants pour le moment ?', actionType: 'fiche', target: 'logi-01', btnLabel: 'Demander renfort / Fiche 01' },
      ],
    },
    {
      regard: '2ème Regard',
      title: 'BILAN D’URGENCE VITALE',
      color: 'red',
      question: 'Rechercher en priorité « ce qui tue » (Genre, âge et position) :',
      checks: [
        { text: 'Hémorragie → Compression manuelle / Pansement compressif / Garrot', actionType: 'fiche', target: 'logi-03', btnLabel: 'Oui → Fiche 03 Hémorragie' },
        { text: 'OVA ou LVA → Désobstruction, LVA (bascule ou élévation menton), retirer casque, mettre sur le dos', actionType: 'fiche', target: 'logi-04', btnLabel: 'Oui → Fiche 04 Libérer VA' },
        { text: 'Conscience → Plainte principale / Position d’attente', actionType: 'fiche', target: 'logi-08', btnLabel: 'Conscient → Fiche 08 Positions' },
        { text: 'Respiration (10’’) → PLS (Plat dos = traumatisé)', actionType: 'fiche', target: 'logi-06', btnLabel: 'Inconscient respire → Fiche 06 PLS' },
        { text: 'Pouls → Ventilation / RCP (Demande de renfort immédiate)', actionType: 'fiche', target: 'logi-05', btnLabel: 'ACR → Fiche 05 Réanimer' },
      ],
      extraTool: { tool: 'cpr', label: '⚡ Ouvrir Métronome & Chrono RCP' },
    },
    {
      regard: '3ème Regard',
      title: 'BILAN DES FONCTIONS VITALES',
      color: 'blue',
      question: 'Apprécier puis mesurer Respiratoire · Circulatoire · Neurologique :',
      checks: [
        { text: 'Respiratoire : La victime parle, FAR sur 1 minute, coloration peau/muqueuse, bruit', actionType: 'fiche', target: 'logi-07', btnLabel: 'Fiche 07 · Détresse Respi & O₂' },
        { text: 'Circulatoire : FAR sur 1 minute, coloration peau/muqueuse, T° et humidité peau, TRC', actionType: 'fiche', target: 'logi-07', btnLabel: 'Fiche 07 · Détresse Circu' },
        { text: 'Neurologique : Orientation tps/espace, PCI–PC Passagère, Motricité/Sensibilité, Symétrie pupilles', actionType: 'fiche', target: 'logi-07', btnLabel: 'Fiche 07 · Détresse Neuro' },
        { text: 'Mesures : FR – SpO₂ – FC – PA', actionType: 'tool', target: 'normes', btnLabel: '⚡ Normes Âge (FR/FC/PA)' },
        { text: 'Score neurologique : EVDA et FAST (Face, Arm, Speech, Time)', actionType: 'tool', target: 'glasgow', btnLabel: '⚡ Score EVDA / Glasgow' },
        { text: 'Glycémie · Température · (Électrocardiogramme)', actionType: 'fiche', target: 'logi-12', btnLabel: 'Fiche 12 · Hypo / AVC / ECG' },
      ],
    },
    {
      regard: '4ème Regard',
      title: 'BILAN COMPLÉMENTAIRE',
      color: 'amber',
      question: 'Interrogatoire · Examen de la tête aux pieds · Scores & Échelles :',
      checks: [
        { text: 'Mécanisme de l’accident (nature, intensité, ceinture, casque…)', actionType: 'fiche', target: 'logi-11', btnLabel: 'Fiche 11 · Traumatismes' },
        { text: 'Atteinte circonstancielle (évènement déclencheur)', actionType: 'fiche', target: 'logi-13', btnLabel: 'Fiche 13 · Circonstancielles' },
        { text: 'Maladie (historique), PQRST, MHTA + Facteurs de risques', actionType: 'fiche', target: 'logi-12', btnLabel: 'Fiche 12 · Malaises' },
        { text: 'Examen de la tête aux pieds — PAS DE PALPATION DU BASSIN', actionType: 'fiche', target: 'logi-09', btnLabel: 'Fiche 09 · Plaies' },
        { text: 'Scores ou Échelle : Mesure de la douleur · WALLACE', actionType: 'tool', target: 'wallace', btnLabel: '⚡ Règle de Wallace' },
      ],
    },
    {
      regard: 'Contrôle continu',
      title: 'SURVEILLANCE',
      color: 'green',
      question: 'Fonctionner en cercle de contrôle continu :',
      checks: [
        { text: 'SURVEILLANCE : 5 minutes si détresse vitale, sinon 10 à 15 minutes', actionType: 'fiche', target: 'logi-14', btnLabel: 'Fiche 14 · Surveiller & Transporter' },
        { text: 'Réévaluer du 2e au 4e regard à chaque évolution', actionType: 'fiche', target: 'logi-00', btnLabel: 'Fiche 00 · Processus général' },
      ],
    },
  ];

  function openLink(type, target, subIdx) {
    if (type === 'fiche') {
      window.SUAP.FichesModule.openProtocol(target, false, false, typeof subIdx === 'number' ? subIdx : undefined);
    } else if (type === 'tool') {
      window.SUAP.App.switchTab('outils', target);
    }
  }

  function renderSchemaHtml() {
    return `
      <div class="s82-board">
        <!-- En-tête -->
        <div class="s82-top">
          <div class="s82-banner-title">LES BILANS</div>
          <div class="s82-principes">
            <div class="s82-principes-title">Principes fondamentaux :</div>
            <ul>
              <li>Commencer par une évaluation globale</li>
              <li>Rechercher en priorité « ce qui tue »</li>
              <li>Fonctionner en cercle de contrôle continue</li>
            </ul>
          </div>
        </div>

        <p class="s82-hint">💡 Touche n’importe quel élément du schéma pour ouvrir directement la fiche réflexe ou l’outil correspondant.</p>

        <!-- 4 colonnes du schéma -->
        <div class="s82-columns">
          <!-- COLONNE 1 : 1er Regard -->
          <section class="s82-col">
            <div class="s82-col-head">BILAN CIRCONSTANCIEL</div>
            <div class="s82-regard-tag">1er Regard</div>
            <div class="s82-col-body">
              <button type="button" class="s82-link-row" data-s82-fiche="logi-00">
                <span>- Que s’est-il passé ?</span>
                <span class="s82-chip">F.00 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-00">
                <span>- Les infos initiales sont-elles correctes ?</span>
                <span class="s82-chip">F.00 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-01">
                <span>- Existe-t-il un danger ?</span>
                <span class="s82-chip s82-chip-red">F.01 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-02">
                <span>- Combien de victimes ?</span>
                <span class="s82-chip s82-chip-red">F.02 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-01">
                <span>- Les moyens sont-ils suffisants pour le moment ?</span>
                <span class="s82-chip">F.01 ↗</span>
              </button>
            </div>
          </section>

          <!-- COLONNE 2 : 2ème Regard -->
          <section class="s82-col">
            <div class="s82-col-head">BILAN D’URGENCE VITALE</div>
            <div class="s82-regard-tag">2ème Regard</div>
            <div class="s82-col-body s82-col2-wrap">
              <div class="s82-col2-main">
                <div class="s82-subhead">Genre, âge et position</div>

                <button type="button" class="s82-link-row s82-vital-row" data-s82-fiche="logi-03">
                  <div>
                    <strong>Hémorragie →</strong> Compression manuelle · Pansement compressif · Garrot
                  </div>
                  <span class="s82-chip s82-chip-red">F.03 ↗</span>
                </button>

                <button type="button" class="s82-link-row s82-vital-row" data-s82-fiche="logi-04">
                  <div>
                    <strong>OVA ou LVA →</strong> Désobstruction · LVA (bascule ou élévation du menton), retirer casque · Mettre sur le dos
                  </div>
                  <span class="s82-chip s82-chip-red">F.04 ↗</span>
                </button>

                <button type="button" class="s82-link-row" data-s82-fiche="logi-08">
                  <div>
                    <strong>Conscience →</strong> Plainte principale · Position d’attente
                  </div>
                  <span class="s82-chip">F.08 ↗</span>
                </button>

                <button type="button" class="s82-link-row" data-s82-fiche="logi-06">
                  <div>
                    <strong>Respiration (10’’) →</strong> PLS<br/>
                    <span class="s82-red-text">Plat dos = traumatisé</span>
                  </div>
                  <span class="s82-chip s82-chip-red">F.06 ↗</span>
                </button>

                <div class="s82-dual-actions">
                  <button type="button" class="s82-link-row s82-vital-row" style="flex:1;" data-s82-fiche="logi-05">
                    <div>
                      <strong>Pouls →</strong> Ventilation<br/>
                      <strong>RCP</strong>
                    </div>
                    <span class="s82-chip s82-chip-red">F.05 ↗</span>
                  </button>
                  <button type="button" class="s82-mini-tool" data-s82-tool="cpr" title="Lancer le Métronome RCP">
                    ⚡ RCP
                  </button>
                </div>
              </div>

              <button type="button" class="s82-renfort-bar" data-s82-fiche="logi-00" title="Alerte / Demande de renfort">
                Demande de renfort
              </button>
            </div>
          </section>

          <!-- COLONNE 3 : 3ème Regard -->
          <section class="s82-col">
            <div class="s82-col-head">BILAN DES FONCTIONS VITALES</div>
            <div class="s82-regard-tag">3ème Regard</div>
            <div class="s82-col-body">
              <button type="button" class="s82-box s82-box-respi" data-s82-fiche="logi-07">
                <div class="s82-box-head">
                  <strong>🫁 Respiratoire :</strong>
                  <span class="s82-chip">F.07 ↗</span>
                </div>
                <div>La victime parle · FAR sur 1 minutes · Coloration peau, muqueuse · Bruit</div>
              </button>

              <button type="button" class="s82-box s82-box-circu" data-s82-fiche="logi-07">
                <div class="s82-box-head">
                  <strong>❤️ Circulatoire :</strong>
                  <span class="s82-chip">F.07 ↗</span>
                </div>
                <div>FAR sur 1 minute · Coloration peau, muqueuse · Température et humidité peau · TRC</div>
              </button>

              <button type="button" class="s82-box s82-box-neuro" data-s82-fiche="logi-07">
                <div class="s82-box-head">
                  <strong>🧠 Neurologique :</strong>
                  <span class="s82-chip">F.07 ↗</span>
                </div>
                <div>Orientation tps et espace · PCI – PC Passagère · Motricité Sensibilité · Symétrie des pupilles</div>
              </button>

              <button type="button" class="s82-green-strip" data-s82-tool="normes">
                <span>FR – SpO2 – FC – PA</span>
                <span class="s82-chip">Normes Âge ↗</span>
              </button>

              <div class="s82-scores-card">
                <div class="s82-scores-head">
                  <strong>Score neurologique : EVDA et FAST</strong>
                </div>
                <div class="s82-scores-grid">
                  <button type="button" class="s82-score-col" data-s82-tool="glasgow">
                    <div><span class="s82-red-letter">E</span>veillée</div>
                    <div>Réactive à la <span class="s82-red-letter">V</span>oix</div>
                    <div>Réactive à la <span class="s82-red-letter">D</span>ouleur</div>
                    <div><span class="s82-red-letter">A</span>réactive</div>
                    <span class="s82-chip" style="margin-top:4px;">EVDA / GCS ↗</span>
                  </button>
                  <button type="button" class="s82-score-col" data-s82-fiche="logi-12" data-s82-sub="0">
                    <div><span class="s82-red-letter">F</span>ace : Visage</div>
                    <div><span class="s82-red-letter">A</span>rm : bras</div>
                    <div><span class="s82-red-letter">S</span>peech : parole</div>
                    <div><span class="s82-red-letter">T</span>ime : h début</div>
                    <span class="s82-chip s82-chip-red" style="margin-top:4px;">F.12 AVC ↗</span>
                  </button>
                </div>
              </div>

              <div class="s82-dual-actions">
                <button type="button" class="s82-link-row" style="flex:1; justify-content:center; text-align:center;" data-s82-fiche="logi-12" data-s82-sub="4">
                  <strong>Glycémie - Température<br/>(Électrocardiogramme)</strong>
                </button>
                <button type="button" class="s82-mini-tool" data-s82-tool="o2" title="Calculateur O₂">
                  O₂ ↗
                </button>
              </div>
            </div>
          </section>

          <!-- COLONNE 4 : 4ème Regard -->
          <section class="s82-col">
            <div class="s82-col-head">BILAN COMPLÉMENTAIRE</div>
            <div class="s82-regard-tag">4ème Regard</div>
            <div class="s82-col-body">
              <div class="s82-group-title">• Interrogatoire :</div>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-11">
                <span>Mécanisme de l’accident (nature, intensité, ceinture, casque…)</span>
                <span class="s82-chip">F.11 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-13">
                <span>Atteinte circonstancielle (évènement déclencheur)</span>
                <span class="s82-chip">F.13 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-12">
                <span>Maladie (historique)</span>
                <span class="s82-chip">F.12 ↗</span>
              </button>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-00">
                <div>
                  <strong>P Q R S T</strong><br/>
                  <strong>M H T A Facteurs de risques</strong> (tabagisme, sédentarité, stress, surpoids…)
                </div>
                <span class="s82-chip">F.00 ↗</span>
              </button>

              <div class="s82-group-title">• Examen :</div>
              <div class="s82-inline-links">
                <button type="button" class="s82-link-row" style="width:100%;" data-s82-fiche="logi-09">
                  <span>De la tête aux pieds (Plaies / Brûlures / Trauma)</span>
                  <span class="s82-chip">F.09 ↗</span>
                </button>
                <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
                  <button type="button" class="s82-chip" data-s82-fiche="logi-10">Brûlures F.10 ↗</button>
                  <button type="button" class="s82-chip" data-s82-fiche="logi-11">Traumatisme F.11 ↗</button>
                </div>
              </div>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-11">
                <span class="s82-red-text"><strong>Pas de palpation du bassin</strong></span>
                <span class="s82-chip s82-chip-red">F.11 ↗</span>
              </button>

              <div class="s82-group-title">• Scores ou Échelle :</div>
              <button type="button" class="s82-link-row" data-s82-fiche="logi-00">
                <span>Mesure de la douleur</span>
                <span class="s82-chip">F.00 ↗</span>
              </button>
              <div class="s82-dual-actions">
                <button type="button" class="s82-link-row" style="flex:1;" data-s82-tool="wallace">
                  <strong>WALLACE</strong>
                  <span class="s82-chip">Calculateur ↗</span>
                </button>
                <button type="button" class="s82-mini-tool" data-s82-tool="accouchement" title="Accouchement : éléments à recueillir">
                  Accouchement ↗
                </button>
              </div>
            </div>
          </section>
        </div>

        <!-- Bandeau inférieur SURVEILLANCE -->
        <button type="button" class="s82-surveillance" data-s82-fiche="logi-14">
          <span><strong class="s82-red-text">SURVEILLANCE :</strong> 5 minutes si détresse vitale, sinon 10 à 15 minutes</span>
          <span class="s82-chip s82-chip-red">Fiche 14 ↗</span>
        </button>
      </div>
    `;
  }

  function renderGuideHtml() {
    const step = GUIDE_STEPS[state.guideStep] || GUIDE_STEPS[0];
    const hasAnyChecked = Object.values(state.checkedRegards).some(Boolean);
    return `
      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <div class="s82-stepper">
          ${GUIDE_STEPS.map(
            (st, idx) => `
            <button type="button" class="s82-step-dot ${state.guideStep === idx ? 'active' : ''}" data-guide-step="${idx}">
              ${idx < 4 ? `${idx + 1}e` : '↻'}
            </button>
          `
          ).join('')}
        </div>

        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="badge badge-danger">${step.regard}</span>
            <h2 class="protocol-title" style="margin-top:4px;">${step.title}</h2>
            <p class="protocol-summary">${step.question}</p>
          </div>
          ${
            hasAnyChecked
              ? `<button type="button" id="s82-reset-guide" class="btn btn-secondary" style="min-height:36px; padding:6px 10px; font-size:0.78rem;">
                   ↺ Réinitialiser le parcours
                 </button>`
              : ''
          }
        </div>

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${step.checks
            .map((c, idx) => {
              const key = `${state.guideStep}:${idx}`;
              const done = !!state.checkedRegards[key];
              return `
                <div class="s82-guide-item ${done ? 'done' : ''}">
                  <button type="button" class="s82-guide-check" data-guide-check="${key}">
                    <span class="check-box">${done ? '✓' : ''}</span>
                    <span>${c.text}</span>
                  </button>
                  <button
                    type="button"
                    class="inline-fiche-link"
                    ${c.actionType === 'fiche' ? `data-s82-fiche="${c.target}"` : `data-s82-tool="${c.target}"`}
                  >
                    ${c.btnLabel} ↗
                  </button>
                </div>
              `;
            })
            .join('')}
        </div>

        ${
          step.extraTool
            ? `<button type="button" class="btn btn-primary btn-block" data-s82-tool="${step.extraTool.tool}">
                 ${step.extraTool.label}
               </button>`
            : ''
        }

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:4px;">
          <button type="button" id="s82-prev-step" class="btn btn-secondary" ${state.guideStep === 0 ? 'disabled style="opacity:0.45;"' : ''}>
            ← Regard précédent
          </button>
          <button type="button" id="s82-next-step" class="btn btn-blue">
            ${state.guideStep < GUIDE_STEPS.length - 1 ? 'Regard suivant →' : '↻ Retour 2e Regard (Contrôle)'}
          </button>
        </div>
      </div>
    `;
  }

  function render(container) {
    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <div class="chips-row" role="group" aria-label="Affichage des bilans">
          <button type="button" class="chip ${state.mode === 'schema' ? 'active' : ''}" data-s82-mode="schema">
            🗂️ Schéma complet
          </button>
          <button type="button" class="chip ${state.mode === 'guide' ? 'active' : ''}" data-s82-mode="guide">
            🧭 Parcours guidé (1er → 4e Regard)
          </button>
        </div>
      </div>

      ${state.mode === 'schema' ? renderSchemaHtml() : renderGuideHtml()}
    `;

    container.querySelectorAll('[data-s82-mode]').forEach((b) =>
      b.addEventListener('click', () => {
        state.mode = b.getAttribute('data-s82-mode');
        render(container);
      })
    );

    container.querySelectorAll('[data-s82-fiche]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = b.getAttribute('data-s82-fiche');
        const subRaw = b.getAttribute('data-s82-sub');
        const subIdx = subRaw !== null && subRaw !== '' ? Number(subRaw) : undefined;
        openLink('fiche', target, subIdx);
      })
    );

    container.querySelectorAll('[data-s82-tool]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        openLink('tool', b.getAttribute('data-s82-tool'));
      })
    );

    container.querySelectorAll('[data-guide-step]').forEach((b) =>
      b.addEventListener('click', () => {
        state.guideStep = Number(b.getAttribute('data-guide-step'));
        render(container);
      })
    );

    container.querySelectorAll('[data-guide-check]').forEach((b) =>
      b.addEventListener('click', () => {
        const key = b.getAttribute('data-guide-check');
        state.checkedRegards[key] = !state.checkedRegards[key];
        saveGuideChecks();
        render(container);
      })
    );

    const resetGuideBtn = container.querySelector('#s82-reset-guide');
    if (resetGuideBtn) {
      resetGuideBtn.addEventListener('click', () => {
        state.checkedRegards = {};
        state.guideStep = 0;
        saveGuideChecks();
        window.SUAP.App.showToast('Parcours des bilans réinitialisé');
        render(container);
      });
    }

    const prevBtn = container.querySelector('#s82-prev-step');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (state.guideStep > 0) {
          state.guideStep -= 1;
          render(container);
        }
      });
    }

    const nextBtn = container.querySelector('#s82-next-step');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.guideStep < GUIDE_STEPS.length - 1) {
          state.guideStep += 1;
        } else {
          // Cercle de contrôle continu : retour au 2e regard
          state.guideStep = 1;
        }
        render(container);
      });
    }
  }

  window.SUAP.BilansSdis82Module = {
    render,
    hasVictimData: () => Object.values(state.checkedRegards).some(Boolean),
    resetVictim: () => {
      state.checkedRegards = {};
      state.guideStep = 0;
      saveGuideChecks();
    },
  };
})();
