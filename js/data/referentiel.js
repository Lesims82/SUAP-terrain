window.SUAP = window.SUAP || {};

window.SUAP.CATEGORIES = [
  { id: 'all', label: 'Toutes (Fiches 00–14)' },
  { id: 'general', label: 'Processus & Sécurité' },
  { id: 'detresses', label: '2e–3e Regard (Vital)' },
  { id: 'lesions', label: 'Plaies, Brûlures & Trauma' },
  { id: 'malaises', label: 'Malaises & Circonstances' },
];

window.SUAP.PROTOCOLS = [
  // =========================================================================
  // LOGI / 00 — POUR TOUTE INTERVENTION
  // =========================================================================
  {
    id: 'logi-00',
    code: 'FICHE 00 · 07-2026',
    number: '00',
    title: 'Pour toute intervention (Processus général)',
    shortTitle: '00 · Processus général',
    category: 'general',
    urgency: 'procedure',
    levels: ['PSE1', 'PSE2'],
    regards: ['1er regard', '2e regard', '3e regard', '4e regard'],
    quickAccess: true,
    summary:
      'Trame universelle DGSCGC juillet 2026 : 1er regard (sécurité/NOVI), 2e regard (détresses vitales), 3e regard (apprécier), 4e regard (mesurer/compléter) puis surveillance et transport.',
    keywords: [
      'logi 00', 'general', 'processus', 'bilan', '1er regard', '2e regard', '3e regard', '4e regard',
      'opqrst', 'mhtaf', 'fast', 'evs', 'intervention', 'trame',
    ],
    keyMetrics: [
      { label: '1er Regard', value: 'Sécurité / NOVI', tone: 'warning' },
      { label: '2e Regard', value: 'Hémor. / VA / Consc. / Respi', tone: 'danger' },
      { label: '3e Regard', value: 'Apprécier R · C · N', tone: 'danger' },
      { label: '4e Regard', value: 'Mesurer + OPQRST / MHTAF', tone: 'info' },
    ],
    flowLinks: [
      { code: '01', targetId: 'logi-01', label: '01 · Sécuriser l’intervention', regard: '1er' },
      { code: '02', targetId: 'logi-02', label: '02 · Repérage nombreuses victimes', regard: '1er' },
      { code: '03', targetId: 'logi-03', label: '03 · Arrêter l’hémorragie', regard: '2e' },
      { code: '04', targetId: 'logi-04', label: '04 · Libérer les voies aériennes', regard: '2e' },
      { code: '05', targetId: 'logi-05', label: '05 · Réanimer la victime', regard: '2e' },
      { code: '06', targetId: 'logi-06', label: '06 · Maintenir les VA libres', regard: '2e' },
      { code: '07', targetId: 'logi-07', label: '07 · Limiter aggravation détresse vitale', regard: '3e' },
      { code: '08', targetId: 'logi-08', label: '08 · Mettre en position d’attente', regard: '4e' },
      { code: '09', targetId: 'logi-09', label: '09 · Prendre en charge une plaie', regard: '4e' },
      { code: '10', targetId: 'logi-10', label: '10 · Prendre en charge une brûlure', regard: '4e' },
      { code: '11', targetId: 'logi-11', label: '11 · Prendre en charge un traumatisme', regard: '4e' },
      { code: '12', targetId: 'logi-12', label: '12 · Prendre en charge un malaise', regard: '4e' },
      { code: '13', targetId: 'logi-13', label: '13 · Atteinte circonstancielle', regard: '4e' },
      { code: '14', targetId: 'logi-14', label: '14 · Surveiller & Transporter', regard: 'Suivi' },
    ],
    steps: [
      {
        title: '1er Regard — Nature, Sécurité & Nombreuses victimes',
        badge: '1👁',
        details: [
          'Déclenchement ou victime se présentant à l’équipe → Se rendre sur place et identifier la nature de l’intervention.',
          'Danger ? Si OUI → [01 - Sécuriser l’intervention].',
          'Nombreuses victimes ? Si OUI → [02 - Effectuer le repérage de nombreuses victimes] puis compléter les informations (contact régulation / commandement).',
        ],
      },
      {
        title: '2ème Regard — Plainte & Détresses vitales immédiates',
        badge: '2👁',
        critical: true,
        details: [
          'Échange spontané ? Si OUI → Identifier la plainte principale (douleurs, difficultés à respirer/bouger, nausées, vertiges, fatigue…).',
          'Hémorragie ? Si OUI → [03 - Arrêter l’hémorragie] + avis/alerte.',
          'Voies aériennes libres ? Si NON → [04 - Libérer les voies aériennes] + avis/alerte.',
          'Rechercher Conscience → Si NON, rechercher Respiration (et prise de pouls selon entité) :',
          '• Respire normalement → [06 - Maintenir les voies aériennes libres] + alerte.',
          '• Ne respire pas / respiration anormale / absence de pouls → [05 - Réanimer la victime] + alerte immédiate.',
        ],
      },
      {
        title: '3ème Regard — Apprécier les 3 fonctions vitales',
        badge: '3👁',
        critical: true,
        details: [
          'Apprécier : Respiration → Circulation → Neurologique.',
          'Présence d’une détresse vitale ? Si OUI → [07 - Limiter l’aggravation d’une détresse vitale] (Respiratoire – Circulatoire – Neurologique) + alerte puis poursuivre le bilan.',
        ],
      },
      {
        title: '4ème Regard — Mesurer, Compléter & Adapter la CAT',
        badge: '4👁',
        details: [
          'Mesurer les fonctions vitales : Respiration (FR, SpO₂), Circulation (FC, PA, TRC), Neurologique (EVDA / Glasgow, pupilles).',
          'Compléter le bilan : glycémie ou température, interrogatoire (mécanisme, OPQRST, MHTAF), examen lésionnel, scores et échelles (FAST, EVS…).',
          '[08 - Mettre en position d’attente] puis adapter la conduite à tenir : [09 Plaie], [10 Brûlure], [11 Traumatisme], [12 Malaise], [13 Atteinte circonstancielle].',
          'Enchaîner sur [14 - Surveiller] puis sur ordre d’évacuation : [14 - Transporter la victime sous surveillance].',
        ],
      },
    ],
    redFlags: [
      'Pour toute intervention, la logique est toujours la même : on retrouve toujours les mêmes sous-processus.',
      'En cas de texte juridique ou d’ambiguïté, les textes officiels des références techniques nationales priment toujours sur ces fiches réflexes (DGSCGC juillet 2026).',
    ],
  },

  // =========================================================================
  // LOGI / 01 — SÉCURISER L'INTERVENTION
  // =========================================================================
  {
    id: 'logi-01',
    code: 'FICHE 01 · 07-2026',
    number: '01',
    title: 'Sécuriser l’intervention',
    shortTitle: '01 · Sécuriser',
    category: 'general',
    urgency: 'urgent',
    levels: ['PSE1', 'PSE2'],
    regards: ['1er regard'],
    summary:
      'Observer dangers et exposés, protéger si contrôlable, sinon dégagement d’urgence uniquement face à un danger réel, immédiat et vital.',
    keywords: [
      'logi 01', 'securiser', 'protection', 'degagement', 'urgence', 'electrique', 'co', 'monoxyde',
      'avp', 'route', 'balisage', 'incendie', 'gaz', 'substances', 'feu', 'violence', 'terrorisme',
    ],
    keyMetrics: [
      { label: 'Balisage AVP', value: '150 à 200 m', tone: 'warning' },
      { label: 'Clé électronique', value: 'Éloigner ≥ 5 m', tone: 'info' },
      { label: 'Dégagement', value: 'Réel · Immédiat · Vital', tone: 'danger' },
    ],
    steps: [
      {
        title: 'Arbre de décision sécurité',
        critical: true,
        details: [
          '1. Interroger (témoins | victimes) → Observer et repérer les dangers et les personnes exposées.',
          '2. Danger contrôlable ? Si OUI → Protéger du danger → Poursuivre l’intervention.',
          '3. Danger NON contrôlable : est-il RÉEL, IMMÉDIAT et VITAL ?',
          '• Si NON → Délimiter la zone → Empêcher d’approcher → Poursuivre l’intervention.',
          '• Si OUI et dégagement possible → Dégagement d’urgence (par les chevilles, vêtements, poignets, sous les aisselles, enfant/nourrisson, par équipier relai, sortie d’un véhicule).',
          '• Si dégagement impossible → Délimiter la zone et empêcher d’approcher en attendant les moyens spécialisés.',
        ],
      },
    ],
    subCards: [
      {
        title: 'Accident électrique',
        badge: 'PSE2',
        bullets: [
          'Ne pas toucher la victime si elle est encore en contact avec l’électricité.',
          'Couper le courant (disjoncteur ou débrancher l’appareil) avant de vous approcher.',
          'Rester à distance d’un câble électrique au sol et attendre les équipes spécialisées.',
        ],
      },
      {
        title: 'Monoxyde de carbone (CO)',
        badge: 'PSE2',
        bullets: [
          'Faire évacuer les personnes immédiatement.',
          'Rassembler les personnes à l’air libre.',
          'Alerter et attendre les secours spécialisés.',
        ],
      },
      {
        title: 'Accident de la route (AVP)',
        badge: 'PSE2',
        bullets: [
          'Se garer (avant ou après), baliser la zone 150 à 200 m en amont et en aval (gyrophares, triangles, gilet, lampes, feux…).',
          'Rester à distance si danger ; préparer un extincteur et l’utiliser en cas de départ de feu.',
          'Couper le contact ou éloigner la clé électronique de 5 m au moins.',
          'Serrer le frein à main ou caler le véhicule.',
        ],
      },
      {
        title: 'Incendie & Local enfumé',
        badge: 'PSE2',
        bullets: [
          'Incendie : alerter et appliquer consignes, évacuer/guider (fermer portes, alarme), se baisser proche du sol, ne pas s’engager si fumée ou feu.',
          'Local enfumé : dégager d’urgence la victime uniquement si elle est visible et si les capacités du sauveteur sont suffisantes ; sinon informer les secours.',
        ],
      },
      {
        title: 'Fuite de gaz & Substances dangereuses',
        badge: 'PSE2',
        bullets: [
          'Fuite de gaz : rester à distance, ne pas pénétrer dans le local, empêcher l’accès, ne pas provoquer d’étincelle.',
          'Substances dangereuses : rester en amont et à distance de la fuite, empêcher d’approcher, interdire de fumer, transmettre le panneau de danger.',
          'Environnement toxique : assurer la sécurité avant toute chose et pour tous.',
        ],
      },
      {
        title: 'Vêtements en feu & Violence / Terrorisme',
        badge: 'PSE2 / PSC',
        bullets: [
          'Vêtements en feu (PSE2) : allonger rapidement la victime au sol, éteindre les flammes ou les étouffer avec une couverture.',
          'Violence ou terrorisme (PSC) : 1. S’échapper · 2. Si impossible, s’enfermer et se barricader · 3. Si impossible, résister.',
        ],
      },
    ],
    redFlags: [
      'Ne jamais s’exposer à un danger non contrôlé : un secouriste victime aggrave la situation.',
    ],
  },

  // =========================================================================
  // LOGI / 02 — REPÉRAGE DE NOMBREUSES VICTIMES (NOVI)
  // =========================================================================
  {
    id: 'logi-02',
    code: 'FICHE 02 · 07-2026',
    number: '02',
    title: 'Effectuer le repérage de nombreuses victimes',
    shortTitle: '02 · Repérage NOVI',
    category: 'general',
    urgency: 'critique',
    levels: ['PSE1', 'PSE2'],
    regards: ['1er regard'],
    summary:
      'Triage initial très rapide sur chantier NOVI (≤ 15 s par fonction) : NOIR, ROUGE, JAUNE, VERT + pose bracelet et orientation PRV.',
    keywords: [
      'logi 02', 'novi', 'nombreuses victimes', 'triage', 'reperage', 'noir', 'rouge', 'jaune', 'vert', 'prv', 'bracelet',
    ],
    keyMetrics: [
      { label: 'Temps examen', value: '≤ 15 s / fonction', tone: 'danger' },
      { label: 'Détresse Respi', value: 'FR > 30 /min', tone: 'danger' },
      { label: 'Détresse Circu', value: 'FC > 120 /min', tone: 'danger' },
      { label: 'Valides (VERT)', value: 'Envoyer au PRV', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Engagement & Sécurisation',
        details: [
          'Sécuriser l’intervention [Fiche 01]. Le repérage sur le chantier doit être TRÈS RAPIDE et repose sur des critères simples.',
          'Aborder la victime la plus proche, poser le bracelet si possible, puis changer de victime.',
        ],
      },
      {
        title: '2. RECHERCHER (Décès, Hémorragie, Inconscience)',
        critical: true,
        details: [
          'Décès ne fait pas de doute (tête séparée du tronc, victime déchiquetée/démembrée, raideur cadavérique) ? → NOIR (Ne pas déplacer).',
          'Hémorragie ? Si OUI → Traiter l’hémorragie (garrot/compression rapide) → ROUGE (couvrir si possible, laisser sur place).',
          'Perte de connaissance ? Si OUI → LVA → Respire ? OUI = PLS + ROUGE (couvrir, laisser sur place) | NON = NOIR (ne pas déplacer).',
        ],
      },
      {
        title: '3. APPRÉCIER (Détresse vitale & Mobilité)',
        details: [
          'Apprécier respiration et circulation sans excéder 15 secondes par fonction (adulte : détresse si FR > 30 mvt/min ou FC > 120 bat/min).',
          'Détresse vitale présente ? → Position d’attente → ROUGE (couvrir si possible, laisser sur place).',
          'Pas de détresse vitale mais incapacité à se déplacer ? → Laisser sur place → JAUNE.',
          'Capable de se déplacer seule ou aidée ? → Envoyer au PRV (Point de Rassemblement des Victimes) → VERT.',
        ],
      },
      {
        title: '4. Compte-rendu au commandement',
        details: [
          'À l’issue du repérage, l’intervenant prend ses consignes auprès du commandement, notamment pour engager des gestes complémentaires selon les consignes du moment.',
        ],
      },
    ],
    subCards: [
      {
        title: 'NOIR — Décédée / Dépassée',
        badge: 'NOIR',
        tone: 'dark',
        bullets: [
          'Victime dont le décès ne fait aucun doute (décapitation, démembrement, raideur cadavérique).',
          'Victime qui a perdu connaissance et ne respire pas après LVA. NE PAS DÉPLACER.',
        ],
      },
      {
        title: 'ROUGE — Urgence Absolue',
        badge: 'ROUGE',
        tone: 'danger',
        bullets: [
          'Victime ayant perdu connaissance et qui respire après LVA (mettre en PLS).',
          'Victime avec hémorragie (traiter) ou consciente présentant une détresse vitale (FR > 30 ou FC > 120). Couvrir si possible, laisser sur place.',
        ],
      },
      {
        title: 'JAUNE — Urgence Relative',
        badge: 'JAUNE',
        tone: 'warning',
        bullets: [
          'Victime consciente sans détresse vitale ne pouvant pas se déplacer seule. Laisser sur place.',
        ],
      },
      {
        title: 'VERT — Impliquée / Valide',
        badge: 'VERT',
        tone: 'success',
        bullets: [
          'Personne exposée sans détresse vitale pouvant se déplacer seule ou aidée. Envoyer au PRV.',
        ],
      },
    ],
    redFlags: [
      'Ne pas s’attarder sur une réanimation en phase de repérage initial NOVI : priorité à l’identification rapide et aux gestes salvateurs immédiats (garrot, LVA/PLS).',
    ],
  },

  // =========================================================================
  // LOGI / 03 — ARRÊTER L'HÉMORRAGIE
  // =========================================================================
  {
    id: 'logi-03',
    code: 'FICHE 03 · 07-2026',
    number: '03',
    title: 'Arrêter l’hémorragie',
    shortTitle: '03 · Hémorragie',
    category: 'detresses',
    urgency: 'critique',
    levels: ['PSE1', 'PSE2'],
    regards: ['2e regard'],
    quickAccess: true,
    summary:
      'Hémorragie externe (compression manuelle → pansement compressif → garrot ou gaze imbibée SH) et hémorragies extériorisées (bouche, oreille, nez, vaginale, anale).',
    keywords: [
      'logi 03', 'hemorragie', 'sang', 'compression', 'pansement compressif', 'garrot', 'tourniquet',
      'gaze', 'hemostatique', 'sh', 'nez', 'epistaxis', 'oreille', 'bouche', 'vaginale', 'anale',
    ],
    keyMetrics: [
      { label: 'Protection', value: 'Gants (sang)', tone: 'warning' },
      { label: 'Zone garrottable', value: 'Garrot tourniquet', tone: 'danger' },
      { label: 'Non garrottable', value: 'Gaze SH + PC', tone: 'danger' },
      { label: 'Systématique', value: 'Allonger + Réchauffer', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Hémorragie EXTERNE — Stopper le saignement',
        critical: true,
        details: [
          'Se protéger du sang (gants) et écarter les vêtements pour visualiser la plaie.',
          'Compression possible ? OUI → Compression manuelle directe.',
          '• Si efficace et besoin de se libérer → Pansement compressif.',
          '• Si compression manuelle ou pansement compressif INEFFICACE, ou compression IMPOSSIBLE :',
          '  → Zone garrottable (membre) : poser un GARROT entre la plaie et la racine du membre, idéalement à 5 à 7 cm de la plaie, JAMAIS sur une articulation (noter l’heure exacte).',
          '  → Zone NON garrottable (aisselle, aine, fesses, cou, tête) : Gaze imbibée de substance hémostatique (SH) au contact du saignement, pression 3 minutes minimum et jusqu’à l’arrêt, puis Pansement compressif. Noter l’heure, le nombre et la localisation.',
        ],
      },
      {
        title: '2. Limiter les conséquences & Surveiller',
        details: [
          'Allonger la victime et la RÉCHAUFFER (lutte active contre l’hypothermie).',
          'Surveiller l’apparition de signes de détresse circulatoire [Fiche 07] et contrôler en permanence l’efficacité de l’arrêt du saignement.',
          'En cas de reprise d’une hémorragie externe → reprendre immédiatement la boucle d’arrêt d’hémorragie.',
        ],
      },
    ],
    subCards: [
      {
        title: 'Extériorisée — Bouche',
        badge: 'PSE1',
        bullets: [
          'Allonger sur le côté.',
          'Si ne supporte pas la position allongée ou en cas de détresse respiratoire : position assise.',
        ],
      },
      {
        title: 'Extériorisée — Oreille',
        badge: 'PSE1',
        bullets: ['Appliquer la conduite à tenir d’un traumatisme du crâne [Fiche 11].'],
      },
      {
        title: 'Extériorisée — Nez',
        badge: 'PSE1',
        bullets: [
          'Choc minime : asseoir tête penchée en avant, moucher fortement le nez, comprimer les narines 10 minutes. Si pas d’arrêt → avis médical.',
          'Choc violent : conduite à tenir d’un traumatisme de la face.',
        ],
      },
      {
        title: 'Extériorisée — Vaginale',
        badge: 'PSE1',
        bullets: [
          'Allonger (si grossesse, de préférence sur le côté gauche).',
          'Vérifier la couleur de l’écoulement et interroger : grossesse en cours, antécédents de grossesse pathologique.',
          'Proposer de placer entre les cuisses des serviettes ou pansements absorbants.',
        ],
      },
      {
        title: 'Extériorisée — Anale',
        badge: 'PSE1',
        bullets: [
          'Allonger la victime.',
          'Proposer de placer entre les fesses des serviettes ou pansements absorbants.',
        ],
      },
    ],
    redFlags: [
      'Noter systématiquement l’heure de pose du garrot et le laisser visible.',
      'Surveiller toute reprise de saignement et l’apparition d’un état de choc.',
    ],
    neverDo: [
      'Ne jamais desserrer un garrot une fois serré sans ordre médical.',
      'Ne jamais poser une gaze hémostatique au contact d’organes ou de viscères, ni sur une plaie avec corps étranger.',
      'Ne jamais retirer une gaze hémostatique une fois en place.',
    ],
  },

  // =========================================================================
  // LOGI / 04 — LIBÉRER LES VOIES AÉRIENNES
  // =========================================================================
  {
    id: 'logi-04',
    code: 'FICHE 04 · 07-2026',
    number: '04',
    title: 'Libérer les voies aériennes',
    shortTitle: '04 · Libérer VA',
    category: 'detresses',
    urgency: 'critique',
    levels: ['PSE1', 'PSE2'],
    regards: ['2e regard'],
    quickAccess: true,
    summary:
      'Désobstruction par corps étranger (claques dos / compressions) ou œdème de Quincke, retournement, retrait de casque, LVA adaptée et aspiration.',
    keywords: [
      'logi 04', 'ova', 'etouffement', 'corps etranger', 'quincke', 'claques', 'heimlich', 'compressions',
      'lva', 'casque', 'retournement', 'aspiration', 'mucosites', 'menton',
    ],
    keyMetrics: [
      { label: 'Claques dos', value: '1 à 5', tone: 'danger' },
      { label: 'Compressions', value: '1 à 5 (Abdo / Thora)', tone: 'danger' },
      { label: 'Quincke 2e dose', value: 'Si échec à 5 min', tone: 'warning' },
      { label: 'Nourrisson LVA', value: 'Position neutre', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Obstruction par corps étranger',
        critical: true,
        details: [
          'La victime tousse efficacement ? OUI → Encourager la toux → Position d’attente [Fiche 08] → Poursuivre l’intervention.',
          'Toux absente ou inefficace (obstruction grave) :',
          '• Perte de connaissance → [05 - Réanimer la victime] + alerte.',
          '• Consciente → Alterner 1 à 5 claques dans le dos ↔ 1 à 5 compressions :',
          '  - Compressions ABDOMINALES : adulte et enfant.',
          '  - Compressions THORACIQUES : nourrisson, obèse, femme enceinte, personne alitée ou difficilement mobilisable.',
        ],
      },
      {
        title: '2. Obstruction par Œdème de Quincke',
        critical: true,
        details: [
          'La victime demande son traitement ? OUI → Aide à la prise de médicaments (auto-injecteur adrénaline).',
          'Absence d’amélioration dans les 5 minutes ou récidive → renouveler l’aide à la prise de médicament.',
          'Si non amélioré ou absence de traitement → Détresse respiratoire [Fiche 07]. Si amélioration → Positions d’attente [Fiche 08].',
        ],
      },
      {
        title: '3. Préparation & Libération des voies aériennes (LVA)',
        details: [
          'Victime sur le ventre (pour examiner/pratiquer les gestes) : retournement à 1 secouriste (isolé ou non traumatique) ou à 2 secouristes (traumatique).',
          'Présence d’un casque : retrait du casque de protection à 1 (isolé) ou à 2 secouristes (en équipe).',
          'Perte de connaissance :',
          '• Victime assise → LVA chez une victime assise.',
          '• Traumatisme du rachis suspecté → LVA par élévation du menton uniquement.',
          '• Non traumatisé → Adulte/Enfant : bascule prudente de la tête | Nourrisson : position neutre.',
          'Voies aériennes encombrées ? → Aspiration de mucosités.',
        ],
      },
    ],
    redFlags: [
      'Ne jamais pratiquer de claques ni compressions si la victime tousse efficacement.',
      'Surveiller toute récidive d’œdème de Quincke (2e injection à 5 min si besoin).',
    ],
  },

  // =========================================================================
  // LOGI / 05 — RÉANIMER UNE VICTIME
  // =========================================================================
  {
    id: 'logi-05',
    code: 'FICHE 05 · 07-2026',
    number: '05',
    title: 'Réanimer une victime (ACR & Détresse ventilation)',
    shortTitle: '05 · Réanimer (RCP)',
    category: 'detresses',
    urgency: 'critique',
    levels: ['PSE1', 'PSE2'],
    regards: ['2e regard'],
    quickAccess: true,
    summary:
      'RCP Adulte 30:2, Enfant/Nourrisson 15:2, Nouveau-né 3:1, O₂ 15 L/min, DAE, Naloxone opiacés, ventilation artificielle et conduite en cas de récupération.',
    keywords: [
      'logi 05', 'acr', 'rcp', 'reanimer', 'massage', 'dae', 'bavu', 'naloxone', 'opiaces', 'opioides',
      'nouveau-ne', '30:2', '15:2', '3:1', 'coach rcp', 'canule', 'pouls',
    ],
    keyMetrics: [
      { label: 'Adulte', value: '30 : 2 (2 mains)', tone: 'danger' },
      { label: 'Enfant / Nour.', value: '15 : 2 (1 main / 2 pouces)', tone: 'danger' },
      { label: 'Nouveau-né', value: '3 : 1 (2 pouces)', tone: 'danger' },
      { label: 'O₂ & Relais', value: '15 L/min · Relais 2 min', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Absence de respiration pouvant précéder la réanimation (PSE2)',
        details: [
          'Intoxication opiacés / opioïdes avec respiration < 6 mvts/min → Ventilation artificielle (oralement ou matériel) : Adulte et Enfant 10/min · Nourrisson 20/min. Naloxone : voir [Fiche 13].',
          'Nouveau-né à la naissance → Aspiration de mucosités si nécessaire → si état inchangé : Ventilation artificielle (40 insufflations).',
          'Signes de récupération (bouge, ouvre les yeux, respire normalement) → Retour 2e regard. Si NON → Signes d’arrêt cardiaque.',
        ],
      },
      {
        title: '2. Réanimation Cardio-Pulmonaire (Signes d’ACR)',
        critical: true,
        details: [
          'ADULTE : 30 compressions (2 mains) → 2 insufflations → Oxygène 15 L/min → Pose du défibrillateur (DAE).',
          'ENFANT / NOURRISSON : 15 compressions (Enfant : 1 main | Nourrisson : 2 pouces) → 2 insufflations → Oxygène 15 L/min → Pose du DAE adapté à l’enfant.',
          'NOUVEAU-NÉ À LA NAISSANCE : 3 compressions (2 pouces) → 1 insufflation → Oxygène 15 L/min.',
          'Intoxication opiacés / opioïdes suspectée ? OUI → Administrer de la NALOXONE (voie nasale, 14 ans et plus) APRÈS avoir débuté la RCP.',
        ],
      },
      {
        title: '3. Qualité RCP & Gestes complémentaires',
        details: [
          'Relayer le sauveteur au massage cardiaque toutes les 2 minutes.',
          'Si les effectifs le permettent, mettre en place un coach RCP.',
          'Si les insufflations sont inefficaces → vérifier la LVA. Réaliser une aspiration des sécrétions si nécessaire. Mettre en place une canule oropharyngée si nécessaire.',
          'Limiter les mouvements du cou et de la tête si suspicion de traumatisme du rachis.',
        ],
      },
      {
        title: '4. Signes de récupération ou Pouls présent',
        critical: true,
        details: [
          'Signes de récupération présents ? → Évaluer les fonctions vitales : surveillance constante de la conscience et de la ventilation, GARDER LA VICTIME SUR LE DOS, se tenir prêt à reprendre la RCP.',
          'Pas de signes de récupération mais POULS PRÉSENT (si prise de pouls autorisée par entité) → Continuer les insufflations seules : Adulte et Enfant 10/min · Nourrisson 20/min · Nouveau-né 30/min.',
          'Absence de pouls → Poursuivre la RCP sans interruption.',
        ],
      },
    ],
    redFlags: [
      'Édition juillet 2026 : en cas de reprise de signes de récupération après ACR, garder la victime sur le dos sous surveillance constante et rester prêt à reprendre la RCP !',
      'Relais du masseur impératif toutes les 2 minutes (utiliser le Métronome / Chrono RCP dans l’onglet Outils).',
    ],
  },

  // =========================================================================
  // LOGI / 06 — MAINTENIR LES VOIES AÉRIENNES LIBRES
  // =========================================================================
  {
    id: 'logi-06',
    code: 'FICHE 06 · 07-2026',
    number: '06',
    title: 'Maintenir les voies aériennes libres',
    shortTitle: '06 · Maintenir VA / PLS',
    category: 'detresses',
    urgency: 'critique',
    levels: ['PSE1', 'PSE2'],
    regards: ['2e regard'],
    quickAccess: true,
    summary:
      'Victime qui a perdu connaissance et respire : PLS à 1 si origine connue non traumatique, sinon stabilisation rachis + LVA menton + maintien sur le dos, PLS à 2 seulement sur indication médicale.',
    keywords: ['logi 06', 'pls', 'perte de connaissance', 'inconscient', 'rachis', 'aspiration', 'oxygene', 'lva'],
    keyMetrics: [
      { label: 'Non traumatique', value: 'PLS à 1 secouriste', tone: 'info' },
      { label: 'Trauma / Inconnu', value: 'Sur le dos + Avis méd.', tone: 'danger' },
      { label: 'Encombrement', value: 'Aspirer sécrétions', tone: 'warning' },
    ],
    steps: [
      {
        title: '1. Déterminer l’origine de la perte de connaissance',
        critical: true,
        details: [
          'Origine CONNUE et NON TRAUMATIQUE → Position Latérale de Sécurité (PLS) à 1 secouriste.',
          'Origine INCONNUE ou TRAUMATIQUE :',
          '• Laisser SUR LE DOS + Stabiliser la tête à deux mains.',
          '• LVA par élévation du menton → Poursuivre l’intervention et prendre un AVIS MÉDICAL :',
          '  - Position Latérale de Sécurité (PLS) à 2 secouristes SEULEMENT sur indication médicale.',
          '  - Sinon → Laisser sur le dos, sous contrôle constant des VA.',
        ],
      },
      {
        title: '2. Encombrement, Oxygène & Surveillance',
        details: [
          'Voies aériennes encombrées ? → Aspirer les sécrétions.',
          'Nécessité d’oxygène ? → Inhalation d’oxygène [Fiche 07].',
          'Protéger la victime contre le froid, la chaleur ou les intempéries.',
          'Poursuivre le bilan et surveiller attentivement la conscience et la respiration en continu.',
        ],
      },
    ],
    redFlags: [
      'À la moindre disparition ou anomalie de la respiration → retourner sur le dos et passer immédiatement sur [Fiche 05 - Réanimer].',
    ],
  },

  // =========================================================================
  // LOGI / 07 — LIMITER L'AGGRAVATION D'UNE DÉTRESSE VITALE
  // =========================================================================
  {
    id: 'logi-07',
    code: 'FICHE 07 · 07-2026',
    number: '07',
    title: 'Limiter l’aggravation d’une détresse vitale',
    shortTitle: '07 · Détresses & O₂',
    category: 'detresses',
    urgency: 'critique',
    levels: ['PSE1', 'PSE2'],
    regards: ['3e regard'],
    quickAccess: true,
    summary:
      'Signes d’alerte et seuils chiffrés des 3 détresses (Respiratoire, Circulatoire, Neurologique) et échelle officielle d’inhalation d’oxygène 1 à 15 L/min.',
    keywords: [
      'logi 07', 'detresse', 'respiratoire', 'circulatoire', 'neurologique', 'oxygene', 'o2', 'mhc',
      'masque simple', 'lunettes', 'irc', 'bpco', 'spo2', 'evda', 'trc', 'glycemie', 'marbrures',
    ],
    keyMetrics: [
      { label: 'Respi (adulte)', value: 'FR > 30 · SpO₂ < 94%', tone: 'danger' },
      { label: 'Circu', value: 'FC <40/>120 · PAS <90', tone: 'danger' },
      { label: 'Neuro', value: 'EVDA · Glyc < 0,6 g/L', tone: 'danger' },
      { label: 'Cible O₂', value: '94–98% (IRC 89–94%)', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Détresse RESPIRATOIRE',
        critical: true,
        details: [
          'Apprécier : confusion/somnolence/anxiété/agitation, cherche à rester assise, difficultés à ventiler, ventilation bruyante (sifflement, gargouillement, râles) ou rapide/superficielle, tirage, battement ailes du nez, creusement sus-sternal/épigastrique, sueurs hors effort, cyanose (doigts, lobes oreilles, lèvres).',
          'Mesurer : FR > 30 mvts/min · SpO₂ < 94% · SpO₂ < 89% si IRC (insuffisant respiratoire chronique).',
          'CAT : Position assise ou demi-assise → Desserrer les vêtements → Inhalation d’oxygène → Poursuivre bilan.',
        ],
      },
      {
        title: '2. Détresse CIRCULATOIRE',
        critical: true,
        details: [
          'Apprécier : somnolence/angoisse/agitation, pâleurs (extrémités, paupière interne, lèvres), marbrures cutanées (face antérieure genoux), peau moite, sueurs froides, pouls radial non perceptible alors que pouls carotidien perçu.',
          'Mesurer : TRC > 2 sec · FC < 40 ou > 120 bat/min · PAS < 90 mmHg ou diminuée de 30% chez la victime hypertendue.',
          'CAT : Position d’attente allongée → Inhalation d’oxygène d’emblée, puis adapter à la SpO₂ → Réchauffer → Poursuivre bilan.',
        ],
      },
      {
        title: '3. Détresse NEUROLOGIQUE',
        critical: true,
        details: [
          'Apprécier : somnolence, retard de réponse (question ou ordre), désorientée, ne parle plus, paralysie, perte de la vue, convulsion, asymétrie du visage, asymétrie des pupilles à la lumière.',
          'Mesurer : Score EVDA · Glycémie capillaire < 0,6 g/L (60 mg/dL).',
          'CAT : Position d’attente allongée → Poursuivre bilan.',
        ],
      },
      {
        title: '4. Règle officielle d’Inhalation d’Oxygène (Édition 2026)',
        details: [
          'Débuter à 15 L/min (MHC) si : détresse vitale avec mesure SpO₂ impossible, SpO₂ < 94%, SpO₂ < 89% (IRC) même avec +1 à 2 L/min sur débit habituel, Intoxication CO ou fumées d’incendie, Accident de plongée.',
          'IRC avec SpO₂ < 89% : augmenter d’abord de +1 à 2 L/min par rapport à son débit initial (passer au MHC si objectif non atteint).',
          'Choix du dispositif selon débit : 15 à 9 L/min = MHC · 9 à 6 L/min = Masque simple (MS) · 6 à 1 L/min = Lunettes.',
          'Titration : augmenter si SpO₂ < 94% (IRC < 89%) ; diminuer tant que l’objectif est maintenu (94–98% ; IRC 89–94%).',
          'Protéger contre froid/chaleur/intempéries et surveiller attentivement conscience et respiration.',
          'Crise douloureuse chez une victime drépanocytaire : inhalation d’oxygène également indiquée.',
        ],
      },
    ],
    redFlags: [
      'Intoxication CO, fumées d’incendie et Accident de plongée : 15 L/min au MHC SYSTÉMATIQUEMENT quelle que soit la SpO₂.',
    ],
  },

  // =========================================================================
  // LOGI / 08 — METTRE EN POSITION D'ATTENTE
  // =========================================================================
  {
    id: 'logi-08',
    code: 'FICHE 08 · 07-2026',
    number: '08',
    title: 'Mettre en position d’attente',
    shortTitle: '08 · Positions d’attente',
    category: 'general',
    urgency: 'standard',
    levels: ['PSE1', 'PSE2'],
    regards: ['4e regard'],
    summary:
      'Tableau complet des positions d’attente selon la pathologie ou la lésion, avec adaptation immédiate si la victime ne la supporte pas.',
    keywords: ['logi 08', 'position', 'attente', 'demi-assis', 'jambes flechies', 'cote', 'enceinte', 'oeil', 'avc', 'thorax', 'abdomen'],
    steps: [
      {
        title: 'Choisir la position en fonction du bilan',
        details: [
          'DEMI-ASSIS ou ASSIS : Difficultés respiratoires · Plaie au thorax.',
          'ALLONGÉ JAMBES FLÉCHIES : Douleur abdominale · Traumatisme à l’abdomen · Plaie de l’abdomen.',
          'SUR LE CÔTÉ, HORIZONTALEMENT : Fracture de la face · Vomissements · Femme enceinte (côté gauche préférentiel).',
          'RECOUVRIR LES 2 YEUX FERMÉS + ALLONGÉ SUR LE DOS : Atteinte de l’œil.',
          'ALLONGÉ SUR LE DOS : AVC · Autres situations.',
        ],
      },
      {
        title: 'Confort & Protection',
        details: [
          'La victime supporte-t-elle la position ? Si NON → l’installer dans la position où elle se sent le mieux.',
          'Protéger contre le froid, le chaud et les intempéries → Poursuivre l’intervention.',
        ],
      },
    ],
    redFlags: [
      'Ne jamais imposer de force une position qui majore la douleur ou la gêne respiratoire.',
    ],
  },

  // =========================================================================
  // LOGI / 09 — PRENDRE EN CHARGE UNE PLAIE
  // =========================================================================
  {
    id: 'logi-09',
    code: 'FICHE 09 · 07-2026',
    number: '09',
    title: 'Prendre en charge une plaie',
    shortTitle: '09 · Plaies & Morsures',
    category: 'lesions',
    urgency: 'urgent',
    levels: ['PSE1', 'PSE2'],
    regards: ['4e regard'],
    summary:
      'Plaie simple vs plaie grave (thorax, dent, amputation, abdomen, liquide sous pression) et 6 conduites spécifiques morsures/piqûres (PSE2).',
    keywords: [
      'logi 09', 'plaie', 'thorax', 'abdomen', 'dent', 'amputation', 'liquide sous pression',
      'serpent', 'meduse', 'insecte', 'morsure', 'tique', 'animaux marins', 'tetanos',
    ],
    keyMetrics: [
      { label: 'Corps étranger', value: 'NE PAS RETIRER', tone: 'danger' },
      { label: 'Dent expulsée', value: 'Rincer ≤ 10 s · Film/Lait', tone: 'info' },
      { label: 'Thorax', value: 'Air libre / Non occlusif', tone: 'warning' },
      { label: 'Amputation', value: 'PC même sans sang', tone: 'danger' },
    ],
    steps: [
      {
        title: '1. Plaie SIMPLE',
        details: [
          'Nettoyer la plaie → Sécher le tour de la plaie → Mettre en place un pansement.',
          'Avis médical si : pas à jour de sa vaccination antitétanique, ou signes d’infection dans les 24h (chaude, rouge, suinte, gonfle, douleur).',
        ],
      },
      {
        title: '2. Plaie GRAVE — Conduite spécifique par localisation',
        critical: true,
        details: [
          'Si hémorragie → [03 - Arrêter l’hémorragie]. Sinon : NE PAS RETIRER LE CORPS ÉTRANGER → Mettre en position d’attente [Fiche 08].',
          'THORAX : laisser la plaie à l’air libre (si disponible, dispositif non occlusif possible).',
          'DENT : rincer la dent 10 secondes max à l’eau ou sérum physiologique ; l’envelopper dans un film étirable, à défaut dans de la salive ou du lait de vache.',
          'AMPUTATION ou ARRACHEMENT : pansement compressif (même en l’absence de saignement) + conditionner la partie amputée.',
          'ABDOMEN : ne pas toucher les viscères + pansement stérile humidifié.',
          'LIQUIDE SOUS PRESSION : se renseigner sur la nature du produit et la pression d’injection (urgence chirurgicale même si orifice minime !).',
        ],
      },
    ],
    subCards: [
      {
        title: 'Morsure de serpent',
        badge: 'PSE2',
        bullets: [
          'Allonger et demander de ne pas bouger pour limiter la diffusion du venin.',
          'Retirer les bijoux à proximité de la morsure.',
          'Effectuer un lavage à l’eau ou au sérum physiologique.',
        ],
      },
      {
        title: 'Piqûre de méduses & Autres animaux marins',
        badge: 'PSE2',
        bullets: [
          'Méduses : rincer à l’eau de mer, enlever les filaments en se protégeant ; si douleur persiste, enduire de sable et racler avec une carte rigide ; appliquer du chaud supportable jusqu’à disparition de la douleur.',
          'Autres animaux marins (vive, rascasse, oursin…) : immerger dans l’eau chaude durant 30 minutes + avis médical.',
        ],
      },
      {
        title: 'Piqûre d’insecte',
        badge: 'PSE2',
        bullets: [
          'Alerter en urgence si bouche, gorge ou allergique.',
          'Retirer le dard sans écraser la poche à venin.',
          'Sucer des glaçons si piqûre dans la bouche ou la gorge ; aider à s’injecter son médicament si allergique.',
          'Conseiller de consulter si douleur ou gonflement persiste.',
        ],
      },
      {
        title: 'Morsure animale / humaine & Tique',
        badge: 'PSE2',
        bullets: [
          'Morsure animale ou humaine : lavage à l’eau ou au sérum physiologique. Contact de la peau avec salive d’un animal errant → avis médical.',
          'Morsure de tique : retirer l’animal (tire-tique ou pince à épiler) ; conseiller de consulter si rougeur.',
        ],
      },
    ],
    neverDo: [
      'Ne JAMAIS retirer un corps étranger planté dans une plaie.',
      'Ne JAMAIS toucher ni réintégrer des viscères éviscérés.',
    ],
  },

  // =========================================================================
  // LOGI / 10 — PRENDRE EN CHARGE UNE BRÛLURE
  // =========================================================================
  {
    id: 'logi-10',
    code: 'FICHE 10 · 07-2026',
    number: '10',
    title: 'Prendre en charge une brûlure',
    shortTitle: '10 · Brûlures',
    category: 'lesions',
    urgency: 'urgent',
    levels: ['PSE1', 'PSE2'],
    regards: ['4e regard'],
    summary:
      'Brûlures thermiques, électriques et chimiques (projection, inhalation, ingestion) : refroidissement raisonné, protection stérile et évaluation Wallace / paume = 1%.',
    keywords: ['logi 10', 'brulure', 'thermique', 'electrique', 'chimique', 'wallace', 'refroidir', 'rinçage', 'suie', 'fumee', 'ingestion'],
    keyMetrics: [
      { label: 'Refroidir grave', value: '10 à 20 min', tone: 'info' },
      { label: 'Refroidir si', value: '< 30 min · < 20 % (enf. < 10 %)', tone: 'warning' },
      { label: 'Paume + doigts', value: '= 1 % surface', tone: 'info' },
      { label: 'Ingestion chim.', value: 'NE PAS faire vomir', tone: 'danger' },
    ],
    steps: [
      {
        title: '1. Brûlure THERMIQUE / ÉLECTRIQUE',
        critical: true,
        details: [
          'Refroidir SEULEMENT si : victime consciente + pas de détresse circulatoire + brûlure de moins de 30 minutes + surface < 20 % chez l’adulte, < 10 % chez l’enfant ou le nourrisson. Sinon → Poursuite du bilan / Détresses vitales [Fiche 07].',
          'Brûlure SIMPLE : refroidir jusqu’à disparition de la douleur → Avis médical si antitétanique non à jour ou infection dans les 24h.',
          'Brûlure GRAVE : refroidir 10 minutes minimum, idéalement 20 minutes ou jusqu’à consignes médicales (avec alerte régulation).',
          'Ôter (ou faire ôter) les vêtements — SAUF ceux qui adhèrent à la peau — et les bijoux, tout en arrosant.',
          'Protéger la brûlure : pansement, champ stérile ou film plastique non adhésif → Couvrir (lutte hypothermie) → Poursuivre le bilan.',
        ],
      },
      {
        title: '2. Brûlure CHIMIQUE (Projection, Inhalation, Ingestion)',
        critical: true,
        details: [
          'PROJECTION (corps et œil) : Se protéger → Rincer abondamment la zone atteinte en veillant à ce que l’eau ne coule pas sur des zones saines (si œil : essayer de maintenir l’œil ouvert) → Ôter les vêtements non adhérents en arrosant → Poursuivre bilan.',
          'INHALATION (PSE1) : Lutter contre une éventuelle détresse respiratoire [Fiche 07].',
          'INGESTION (PSE1) : Allonger sur le côté · NE PAS faire vomir · Garder l’emballage du produit.',
        ],
      },
      {
        title: '3. Évaluation de la surface & Points de vigilance',
        details: [
          'Adulte : Règle de Wallace (calculateur interactif disponible dans l’onglet Outils).',
          'Enfant et petites surfaces : surface de la main de la victime (paume + doigts) = 1 % quel que soit l’âge.',
          'Points de vigilance à transmettre : caractéristiques et circonstances de la brûlure, présence de traces noires (narines, bouche, langue), raucité de la voix.',
        ],
      },
    ],
    redFlags: [
      'Suies dans les narines/bouche ou voix rauque = suspicion brûlure des voies aériennes → alerte SMUR immédiate.',
    ],
    neverDo: [
      'Ne jamais retirer un vêtement qui adhère à la peau brûlée.',
      'En cas d’ingestion de produit chimique : ne JAMAIS faire vomir ni donner à boire.',
    ],
  },

  // =========================================================================
  // LOGI / 11 — PRENDRE EN CHARGE UN TRAUMATISME
  // =========================================================================
  {
    id: 'logi-11',
    code: 'FICHE 11 · 07-2026',
    number: '11',
    title: 'Prendre en charge un traumatisme',
    shortTitle: '11 · Traumatismes',
    category: 'lesions',
    urgency: 'urgent',
    levels: ['PSE1', 'PSE2'],
    regards: ['4e regard'],
    quickAccess: true,
    summary:
      'Bassin (ceinture pelvienne), Membres (réalignement / attelles / froid) et arbre décisionnel Rachis A–B–C–D–E (Stabilisation, Restriction, Immobilisation MID).',
    keywords: [
      'logi 11', 'traumatisme', 'rachis', 'bassin', 'ceinture pelvienne', 'fracture', 'attelle', 'mid',
      'collier', 'plan dur', 'cuillere', 'realignement', 'abcde', 'act', 'immobilisation',
    ],
    keyMetrics: [
      { label: 'Priorité', value: 'Détresse vitale avant !', tone: 'danger' },
      { label: 'Bassin + Choc', value: 'Ceinture pelvienne', tone: 'danger' },
      { label: 'Rachis', value: 'Critères A·B·C·D·E', tone: 'warning' },
      { label: 'Immobilisation', value: 'MID prioritaire', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Principes généraux & Traumatisme du BASSIN',
        critical: true,
        details: [
          'Traiter toute détresse vitale AVANT le traumatisme. Conseiller de ne pas bouger.',
          'BASSIN : contrôle du bassin (dénuder). Si détresse circulatoire associée → poser une CEINTURE PELVIENNE sur consigne du médecin (ou si avis médical impossible à avoir).',
        ],
      },
      {
        title: '2. Membres inférieurs et supérieurs',
        details: [
          'Membre inférieur : position allongée · Membre supérieur : position assise.',
          'Suspicion de FRACTURE ?',
          '• NON (entorse/contusion) → Application de froid → Déformation ? (oui : attelle à dépression | non : attelle modulable / écharpes).',
          '• OUI, fracture FERMÉE → Avis médical : réalignement uniquement sur consigne du médecin (ou si avis impossible) → puis attelle à dépression si déformation, sinon attelle modulable / écharpes.',
          '• OUI, fracture OUVERTE → Pas de réalignement, protection stérile → Déformation ? attelle à dépression sinon modulable / écharpes.',
        ],
      },
      {
        title: '3. Dos / Cou / Crâne — Arbre décisionnel Rachis (A–B–C–D–E)',
        critical: true,
        details: [
          'Victime agitée non coopérative ? Si OUI → Pas d’immobilisation forcée du rachis.',
          'Sinon, si besoin stabiliser le rachis et évaluer :',
          '• (A) Fiabilité des réponses de la victime ? Si NON → IMMOBILISATION DU RACHIS.',
          '• (B) Signes d’atteinte du rachis ou (C) de la moelle ? Si OUI → IMMOBILISATION DU RACHIS.',
          '• (D) Traumatisme à haut risque d’atteinte du rachis ? Si NON → Pas d’immobilisation. Si OUI → vérifier (E).',
          '• (E) Âge > 65 ans ou antécédents à risque ? Si OUI → IMMOBILISATION DU RACHIS.',
          'Pas d’immobilisation : la victime se déplace seule → si aggravation pendant le mouvement → basculer en immobilisation du rachis ; sinon installation dans un vecteur.',
        ],
      },
      {
        title: '4. Modalités d’immobilisation du rachis',
        details: [
          'Accès difficile : Plan dur · Attelle Cervico-Thoracique (ACT) → puis Immobilisation MID.',
          'Victime au sol : Brancard cuillère · Plan dur · Relevage à 4 → puis Immobilisation MID.',
        ],
      },
    ],
    subCards: [
      {
        title: 'Stabilisation',
        badge: 'Niv. 1',
        bullets: ['Demander de ne pas bouger', 'Maintien tête manuel'],
      },
      {
        title: 'Restriction',
        badge: 'Niv. 2',
        bullets: ['Blocs de tête', 'Collier cervical', 'MID'],
      },
      {
        title: 'Immobilisation',
        badge: 'Niv. 3',
        bullets: ['MID (référence)', 'Plan dur (uniquement si MID indisponible)', 'Combinaison de moyens'],
      },
    ],
    redFlags: [
      'Une victime agitée et non coopérative ne doit pas être immobilisée de force (risque d’aggravation par lutte contre les sangles/collier).',
    ],
  },

  // =========================================================================
  // LOGI / 12 — PRENDRE EN CHARGE UN MALAISE
  // =========================================================================
  {
    id: 'logi-12',
    code: 'FICHE 12 · 07-2026',
    number: '12',
    title: 'Prendre en charge un malaise',
    shortTitle: '12 · Malaises',
    category: 'malaises',
    urgency: 'urgent',
    levels: ['PSE1', 'PSE2'],
    regards: ['4e regard'],
    quickAccess: true,
    summary:
      'Procédure malaise (soustraire cause, position, aide médicament/sucre, avis médical) + compléments 2026 : AVC/AIT, Convulsions, Asthme, Douleur thoracique, Hypoglycémie (< 0,6 g/L), Anaphylaxie.',
    keywords: [
      'logi 12', 'malaise', 'avc', 'ait', 'convulsion', 'epilepsie', 'asthme', 'douleur thoracique',
      'ecg', 'hypoglycemie', 'sucre', 'allergie', 'anaphylaxie', 'aia', 'adrenaline',
    ],
    keyMetrics: [
      { label: 'Seuil Hypo 2026', value: '< 0,6 g/L (3,3 mmol)', tone: 'danger' },
      { label: 'Resucrage', value: '4 sucres Ad / 2–3 Enf', tone: 'info' },
      { label: 'Anaphylaxie 2e', value: 'AIA à 5 min si échec', tone: 'danger' },
      { label: 'Douleur Thora NT', value: 'ECG sur demande méd.', tone: 'warning' },
    ],
    steps: [
      {
        title: 'Trame générale Malaise',
        details: [
          '1er regard → 2e et 3e regards → Soustraire la victime à la cause.',
          'Installer en position d’attente [Fiche 08] → Réaliser le 4e regard (OPQRST / MHTAF / constantes).',
          'Médicament (sur demande de la victime ou du médecin) → Aide à la prise de médicament.',
          'Sucre (sur demande de la victime ou du médecin) → Aide à la prise de sucre, uniquement si la victime est réveillée, réactive et capable d’avaler.',
          'Prendre un AVIS MÉDICAL → Protéger → Poursuivre l’intervention.',
        ],
      },
    ],
    subCards: [
      {
        title: 'AVC ou AIT',
        badge: 'PSE2',
        tone: 'danger',
        bullets: [
          'Allonger strictement à l’horizontale, à plat ; PLS si nausées et vomissements.',
          'Prendre une glycémie capillaire systématique.',
          'Évaluer le score de l’Accident Vasculaire Cérébral (FAST) et noter l’heure exacte de début.',
        ],
      },
      {
        title: 'Crise convulsive généralisée',
        badge: 'OPT',
        tone: 'warning',
        bullets: [
          'Début de crise : allonger au sol, écarter les personnes.',
          'Pendant : protéger la tête du sol et objets autour, noter heure et durée de la crise.',
          'Après : évaluer le 2e regard, prendre une glycémie capillaire ; si nourrisson : température + refroidissement actif.',
        ],
      },
      {
        title: 'Crise d’asthme',
        badge: 'OPT',
        bullets: ['Asseoir la victime.', 'Aider à prendre son médicament (bronchodilatateur prescrit).'],
      },
      {
        title: 'Douleur thoracique (non traumatique)',
        badge: 'PSE2',
        tone: 'danger',
        bullets: [
          'Repos strict, bilan complet (PA 2 bras, OPQRST, MHTAF), avis médical prioritaire.',
          'Réaliser un ECG à la demande du médecin.',
        ],
      },
      {
        title: 'Hypoglycémie',
        badge: 'OPT',
        tone: 'warning',
        bullets: [
          'Prendre une glycémie capillaire.',
          'SEULEMENT si la victime est réveillée, réactive et capable d’avaler, et si mesure < 0,6 g/L (60 mg/dL ou 3,3 mmol/L) ou origine du malaise inconnue : resucrer adulte = 4 sucres | enfant = 2 ou 3 sucres.',
          'Contrôler à l’issue de 10 à 15 min ; si pas d’amélioration après 15 min, resucrer de nouveau.',
        ],
      },
      {
        title: 'Réaction allergique grave',
        badge: 'OPT',
        tone: 'danger',
        bullets: [
          'Procéder à l’aide à la prise de son médicament (auto-injecteur d’adrénaline — AIA).',
          'En l’absence d’amélioration ou en cas de récidive au bout de 5 min : procéder à une seconde injection (AIA).',
        ],
      },
    ],
    redFlags: [
      'Seuil officiel DGSCGC 2026 pour le resucrage protocole : < 0,6 g/L (3,3 mmol/L) — 4 sucres chez l’adulte, 2 à 3 chez l’enfant.',
    ],
    neverDo: [
      'Ne jamais donner de sucre à une victime qui n’est pas réveillée, réactive et capable d’avaler.',
    ],
  },

  // =========================================================================
  // LOGI / 13 — ATTEINTES CIRCONSTANCIELLES
  // =========================================================================
  {
    id: 'logi-13',
    code: 'FICHE 13 · 07-2026',
    number: '13',
    title: 'Prendre en charge une atteinte circonstancielle',
    shortTitle: '13 · Circonstancielles',
    category: 'malaises',
    urgency: 'urgent',
    levels: ['PSE1', 'PSE2'],
    regards: ['1er regard', '2e regard', '3e regard', '4e regard'],
    summary:
      'Toutes les variations officielles 2026 intégrées au bon regard : Accouchement, Noyade, Plongée, Opiacés/Naloxone, Hypothermie, Gelures, Chaleur, Explosion, Compression, Suspension, Pendaison, Avalanche, Foudre, Électrique.',
    keywords: [
      'logi 13', 'accouchement', 'cordon', 'noyade', 'plongee', 'hypothermie', 'gelures', 'chaleur',
      'coup de chaleur', 'explosion', 'blast', 'compression', 'suspension', 'harnais', 'pendaison',
      'avalanche', 'foudre', 'electrique', 'intoxication', 'naloxone', 'opiaces',
    ],
    keyMetrics: [
      { label: 'Plongée', value: 'O₂ 15 L/min + Eau 0,5–1 L', tone: 'danger' },
      { label: 'Opiacés FR < 12', value: 'O₂ + Naloxone (≥ 14 ans)', tone: 'danger' },
      { label: 'ACR si < 30 °C', value: '3 chocs max avant réchauffement', tone: 'warning' },
      { label: 'Compression >4h', value: 'Garrot avant dégag.', tone: 'danger' },
    ],
    steps: [
      {
        title: 'Principe d’application terrain (Fiche 13)',
        details: [
          'Cette fiche met en évidence les variations en fonction du thème vis-à-vis de la procédure générale [Fiche 00].',
          'Sur le terrain, appliquer la procédure générale et intégrer chaque variation au regard indiqué (1👁, 2👁, 3👁, 4👁).',
        ],
      },
    ],
    subCards: [
      {
        title: 'Accouchement inopiné & Soin au cordon',
        badge: 'PSE1 · 2👁 4👁',
        tone: 'danger',
        bullets: [
          '4👁 Questionner sur la grossesse. Si imminent : procéder à l’accouchement, préparer zones « maman » et « nouveau-né », dégager le cordon si circulaire autour du cou.',
          '4👁 Clamper le cordon après 1 minute de vie (sauf urgence vitale). Soin cordon : changer de gants → essuyer zone → 1er clamp (10–15 cm) → pincer/vider cordon → 2nd clamp → couper → protéger extrémité.',
          '2👁 Protéger spécifiquement le nouveau-né contre le froid (bonnet, pas de courants d’air) et adapter la réanimation si nécessaire.',
          '4👁 Après la délivrance : procéder ou faire procéder à un massage utérin.',
        ],
      },
      {
        title: 'Intoxications (Chimiques & Opiacés/Opioïdes)',
        badge: 'PSE2 · 1👁 3👁 4👁',
        tone: 'danger',
        bullets: [
          '1👁 Ingestion / Inhalation : appliquer la conduite à tenir brûlure chimique [Fiche 10].',
          '3👁 Opiacés / opioïdes avec respiration < 12 mvt/min et/ou perte de connaissance → Oxygène, retirer les patchs, avis médical, et Naloxone par voie nasale si 14 ans et plus (1 pulvérisation dans une narine).',
          'Pas d’amélioration ou réapparition des signes → renouveler la Naloxone au bout de 2 à 3 min. Respiration < 6 mvt/min → Ventilation artificielle [Fiche 05]. Arrêt cardiaque → débuter la RCP avant la Naloxone.',
        ],
      },
      {
        title: 'Noyade',
        badge: 'PSE2 · 2👁',
        tone: 'danger',
        bullets: [
          '2👁 Pratiquer une RCP si nécessaire en commençant par les compressions (édition juillet 2026).',
          'Déshabiller, sécher prudemment SANS FRICTIONNER, envelopper dans des couvertures et protéger du vent.',
        ],
      },
      {
        title: 'Accidents liés à la plongée',
        badge: 'PSE2 · 1👁 2👁 4👁',
        tone: 'danger',
        bullets: [
          '1👁 Déséquiper → Déshabiller → Sécher → Réchauffer.',
          '2👁 Mettre sous oxygène à 15 L/min PEU IMPORTE LA SATURATION.',
          'Faire boire 0,5 à 1 litre d’eau plate (si conscient/capable) ; aider à prendre de l’aspirine si le médecin le demande dans les 30 premières minutes.',
          '4👁 Recueillir paramètres de plongée, tables/ordinateur, symptômes…',
        ],
      },
      {
        title: 'Hypothermie & Gelures',
        badge: 'PSE2 · 2👁 4👁',
        tone: 'info',
        bullets: [
          'Hypothermie (2👁) : rechercher les signes de vie pendant au moins 1 minute (en cas de doute, débuter la RCP). Dès que la RCP est en cours, mesurer la température : si < 30 °C, 3 chocs maximum tant que la victime n’est pas réchauffée. Légère : réchauffer. Modérée/sévère : réchauffer + oxygène.',
          'Gelures (4👁) : 1er deg (rouge/insensible), 2e (cloques claires), 3e (bleuté/noirâtre, cloque sanglante), 4e (nécrose/amputation).',
          'Gelures mineures : sécher SANS frictionner, réchauffer 10 min au contact peau du sauveteur. Sévères/graves < 24h : immerger 20–30 min dans eau 37–39 °C (jamais chaleur sèche ni > 39 °C).',
        ],
      },
      {
        title: 'Chaleur (Crampe, Insolation, Coup de chaleur)',
        badge: 'PSE2 · 4👁',
        tone: 'warning',
        bullets: [
          'Refroidissement passif pour tous.',
          'Crampe : refroidir et étirements. Insolation : refroidissement actif simple.',
          'Coup de chaleur et hyperthermie maligne d’effort : refroidissement actif avancé IMPORTANT (plonger dans l’eau froide). Poursuivre jusqu’à disparition des signes neurologiques ET température < 39 °C, ou pendant 15 minutes si la température ne peut pas être mesurée.',
        ],
      },
      {
        title: 'Compression de membres',
        badge: 'PSE2 · 1👁 2👁',
        tone: 'danger',
        bullets: [
          '1👁 Évaluer la durée de compression.',
          '2👁 Placer un garrot AVANT de dégager si avis médical impossible et durée de compression supérieure à 4 heures.',
        ],
      },
      {
        title: 'Victimes d’explosion (Blast)',
        badge: 'PSE2 · 1👁',
        bullets: [
          '1👁 Regrouper toutes les victimes.',
          'Rechercher lésions : Primaire (onde de choc), Secondaire (projection matériaux), Tertiaire (projection victime), Quaternaire (brûlures externes/internes, fumées, produits).',
        ],
      },
      {
        title: 'Syndrome de suspension & Pendaison / Strangulation',
        badge: 'OPT · 1👁 2👁 4👁',
        bullets: [
          'Suspension : 1👁 dégager rapidement en sécurité, essayer de maintenir l’horizontalité ; 2👁 desserrer harnais + lutte hypothermie si consciente après décrochage.',
          'Pendaison / Strangulation : 1👁 soutenir la victime, desserrer le lien, allonger en limitant les mouvements du rachis ; 4👁 immobiliser si nécessaire.',
        ],
      },
      {
        title: 'Avalanche, Foudre & Accident électrique',
        badge: 'OPT / PSE2 · 1👁 4👁',
        bullets: [
          'Avalanche (OPT) : 1👁 CAT asphyxie + traumatisme + hypothermie ; 4👁 noter heures d’ensevelissement et de dégagement.',
          'Foudre (OPT) : 1👁 analyser mécanisme (direct/indirect), se protéger (petits pas, 3 m, hors clairières, position boule sur sac/corde, éloigner conducteurs).',
          'Accident électrique (PSE2) : 1👁 sécuriser zone, ne pas sortir d’un véhicule exposé ; 4👁 rechercher lésions par contraction musculaire ou projections.',
        ],
      },
    ],
    redFlags: [
      'Plongée : O₂ 15 L/min même si SpO₂ = 100 % !',
      'Noyade (édition juillet 2026) : commencer la RCP par les compressions thoraciques.',
    ],
  },

  // =========================================================================
  // LOGI / 14 — SURVEILLER ET TRANSPORTER LA VICTIME
  // =========================================================================
  {
    id: 'logi-14',
    code: 'FICHE 14 · 07-2026',
    number: '14',
    title: 'Surveiller et transporter la victime sous surveillance',
    shortTitle: '14 · Surveillance & Transport',
    category: 'general',
    urgency: 'procedure',
    levels: ['PSE1', 'PSE2'],
    regards: ['4e regard'],
    summary:
      'Fréquence des bilans de surveillance (5 min si détresse vitale, 10 à 15 min sinon), évacuation, désinfection et débriefing / defusing d’équipe.',
    keywords: ['logi 14', 'surveiller', 'transporter', 'evacuation', '5 min', '10 min', 'brancardage', 'desinfection', 'debriefing', 'defusing'],
    keyMetrics: [
      { label: 'Avec détresse', value: 'Toutes les 5 min', tone: 'danger' },
      { label: 'Sans détresse', value: 'Toutes les 10 à 15 min', tone: 'info' },
      { label: 'Post-inter', value: 'Désinfection + Defusing', tone: 'warning' },
    ],
    steps: [
      {
        title: '1. Rythme des bilans de surveillance',
        critical: true,
        details: [
          'Détresse vitale présente ? OUI → Bilan de surveillance TOUTES LES 5 MINUTES.',
          'Absence de détresse vitale → Bilan de surveillance TOUTES LES 10 À 15 MINUTES.',
          'Contenu : réévaluation du 2e au 4e regard + vérification de l’efficacité des gestes et matériels.',
          'En cas d’évolution → Adapter immédiatement la prise en charge.',
        ],
      },
      {
        title: '2. Ordre d’évacuation & Transport',
        details: [
          'Sur ordre d’évacuation : Conditionnement de la victime → Relevage → Brancardage → Installation dans le véhicule → Transport sous surveillance continue.',
        ],
      },
      {
        title: '3. Fin d’intervention & Préservation opérationnelle',
        details: [
          'Nettoyage et désinfection : Matériel · Véhicule · Locaux.',
          'Débriefing technique et defusing psychologique de l’équipe.',
          'Préservation du potentiel opérationnel.',
        ],
      },
    ],
    redFlags: [
      'Ne jamais négliger le defusing psychologique de l’équipe après une intervention difficile ou pédiatrique.',
    ],
  },
];
