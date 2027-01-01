window.SUAP = window.SUAP || {};

// Dernière comparaison des fiches avec le texte officiel (assistée par IA).
window.SUAP.LAST_COMPARISON = '01/01/2027';

// Relecture humaine, à remplir fiche par fiche quand elle est faite.
// Exemple : 'logi-03': { by: 'Formateur PSE', date: '15/02/2027' }
window.SUAP.REVIEWS = {};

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
      'Trame du bilan (PSE juillet 2026) : 1er regard (sécurité/NOVI), 2e regard (détresses vitales), 3e regard (apprécier), 4e regard (mesurer/compléter) puis surveillance et transport.',
    keywords: [
      'logi 00', 'general', 'processus', 'bilan', '1er regard', '2e regard', '3e regard', '4e regard',
      'pqrst', 'mhtaf', 'fast', 'evs', 'intervention', 'trame',
    ],
    keyMetrics: [
      { label: '1er Regard', value: 'Sécurité / NOVI', tone: 'warning' },
      { label: '2e Regard', value: 'Hémor. / VA / Consc. / Respi', tone: 'danger' },
      { label: '3e Regard', value: 'Apprécier R · C · N', tone: 'danger' },
      { label: '4e Regard', value: 'Mesurer + PQRST / MHTAF', tone: 'info' },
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
          'Interrogatoire : mécanisme ou histoire, plainte en PQRST (Provoqué par, Qualité, Région, Sévérité, Temporalité), antécédents en MHTAF (Médicaux et chirurgicaux, Hospitalisations, Traitements, Allergies, Facteurs de risques).',
          'Examen : plaies, brûlures, contusions, hématomes, gonflements, écoulements, déformations. Selon le contexte : glycémie, température, scores et échelles (FAST, EVS…).',
          'Les signes cliniques priment sur les chiffres des appareils. Transmettre au médecin régulateur sans interpréter.',
          '[08 - Mettre en position d’attente] puis adapter la conduite à tenir : [09 Plaie], [10 Brûlure], [11 Traumatisme], [12 Malaise], [13 Atteinte circonstancielle].',
          'Enchaîner sur [14 - Surveiller] puis sur ordre d’évacuation : [14 - Transporter la victime sous surveillance].',
        ],
      },
    ],
    redFlags: [
      'La numérotation des fiches (00 à 14) est un classement propre à l’appli : elle ne figure pas dans les Références techniques. Le bouton 📖 ouvre le texte officiel.',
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
      { label: 'Clé électronique', value: 'À plus de 5 m', tone: 'info' },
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
          'Victime en contact avec l’électricité (direct, eau, métal) : faire écarter tout le monde, interdire de la toucher.',
          'Couper le courant (disjoncteur) ou débrancher l’appareil ; ne pas approcher avant d’être certain que l’alimentation est coupée.',
          'Câble au sol, basse ou haute tension : ne pas s’approcher, attendre les équipes spécialisées.',
        ],
      },
      {
        title: 'Monoxyde de carbone (CO)',
        badge: 'PSE2',
        bullets: [
          'Faire évacuer les personnes du local et les rassembler.',
          'Alerter immédiatement les sapeurs-pompiers (détecteurs) et attendre en sécurité.',
        ],
      },
      {
        title: 'Accident de la route (AVP)',
        badge: 'PSE2',
        bullets: [
          'Feux de détresse dès l’approche, ralentir. Véhicule avec signalisation : se garer en amont, en protection ; sinon, se garer après l’accident. Gilet haute visibilité avant de descendre.',
          'Baliser de part et d’autre, à 150 à 200 m.',
          'Interdire toute approche si un danger persiste ; ne pas fumer ni laisser fumer.',
          'Feu naissant dans un compartiment moteur : extincteur ou terre.',
          'Couper le contact de chaque véhicule accidenté ; clé ou carte à distance : l’éloigner à plus de 5 mètres.',
          'Serrer le frein à main ou caler le véhicule.',
        ],
      },
      {
        title: 'Incendie & Local enfumé',
        badge: 'PSE2',
        bullets: [
          'Incendie : alerter, appliquer les consignes (évacuation ou confinement), fermer chaque porte derrière soi, se baisser au plus près du sol, jamais d’ascenseur ni de monte-charge.',
          'Ne pas s’engager dans un local ou un escalier enfumé, ne pas pénétrer dans un local en feu.',
          'Victime dans un local enfumé : la dégager seulement si elle est visible depuis l’entrée, si les capacités du sauveteur suffisent, si les lieux s’y prêtent, et en retenant sa respiration. Sinon, informer immédiatement les sapeurs-pompiers.',
        ],
      },
      {
        title: 'Fuite de gaz & Substances dangereuses',
        badge: 'PSE2',
        bullets: [
          'Fuite de gaz : ne pas pénétrer dans le local, rester à distance, empêcher l’accès, ne pas provoquer d’étincelle (interrupteur, sonnerie, lampe, téléphone).',
          'Substances dangereuses : rester à distance et en amont par rapport au vent, écarter les témoins, interdire de fumer, alerter et indiquer le panneau de danger.',
          'Environnement toxique : se protéger en restant à distance, puis soustraire la victime le plus rapidement possible.',
        ],
      },
      {
        title: 'Vêtements en feu & Violence / Terrorisme',
        badge: 'PSE2 / PSC',
        bullets: [
          'Vêtements en feu (PSE2) : allonger la victime au sol le plus vite possible, éteindre les flammes ou à défaut les étouffer (couverture ou manteau, à retirer dès les flammes éteintes).',
          'Violence ou terrorisme (recueil PSC, absent du référentiel PSE) : 1. S’échapper · 2. Si impossible, s’enfermer et se barricader · 3. Si impossible, résister.',
        ],
      },
    ],
    redFlags: [
      'Dégagement d’urgence : la victime doit être hors de danger en quelques secondes, avec une prise de risque minimale pour le sauveteur.',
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
          'Hémorragie ? Si OUI → Traiter l’hémorragie → ROUGE (couvrir si possible, laisser sur place).',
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
        title: 'NOIR',
        badge: 'NOIR',
        tone: 'dark',
        bullets: [
          'Victime dont le décès ne fait aucun doute (tête séparée du tronc, victime déchiquetée ou démembrée, raideur cadavérique).',
          'Victime qui a perdu connaissance et ne respire pas après LVA. NE PAS DÉPLACER.',
        ],
      },
      {
        title: 'ROUGE',
        badge: 'ROUGE',
        tone: 'danger',
        bullets: [
          'Victime ayant perdu connaissance et qui respire après LVA (mettre en PLS).',
          'Victime avec hémorragie (traiter) ou consciente présentant une détresse vitale (FR > 30 ou FC > 120). Couvrir si possible, laisser sur place.',
        ],
      },
      {
        title: 'JAUNE',
        badge: 'JAUNE',
        tone: 'warning',
        bullets: [
          'Victime consciente sans détresse vitale ne pouvant pas se déplacer seule. Laisser sur place.',
        ],
      },
      {
        title: 'VERT',
        badge: 'VERT',
        tone: 'success',
        bullets: [
          'Personne exposée sans détresse vitale pouvant se déplacer seule ou aidée. Envoyer au PRV.',
        ],
      },
    ],
    redFlags: [
      'Repérage très rapide : une victime qui ne respire pas après LVA est classée NOIR, puis on passe à la victime suivante.',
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
          'Se protéger du sang (gants) et, si nécessaire, écarter les vêtements pour constater l’hémorragie.',
          'Compression possible ? OUI → demander à la victime de comprimer elle-même, ou à défaut comprimer à sa place.',
          '• Si efficace et besoin de se libérer → Pansement compressif.',
          '• Si compression manuelle ou pansement compressif INEFFICACE, ou compression IMPOSSIBLE :',
          '  → Zone garrottable (membre) : poser un GARROT entre la plaie et la racine du membre, idéalement à 5 à 7 cm de la plaie, JAMAIS sur une articulation (noter l’heure exacte).',
          '  → Zone NON garrottable (aisselle, aine, fesses, cou, tête) : Gaze imbibée de substance hémostatique (SH) au contact du saignement, pression 3 minutes minimum et jusqu’à l’arrêt, puis Pansement compressif. Noter l’heure, le nombre et la localisation.',
          'Fracture ouverte ou corps étranger : ne toucher ni à l’os ni au corps étranger ; si le saignement reste important et massif, poser un garrot.',
        ],
      },
      {
        title: '2. Limiter les conséquences & Surveiller',
        details: [
          'Allonger la victime et la RÉCHAUFFER (l’hypothermie aggrave son état).',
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
          'Allonger sur le côté, de préférence strictement à l’horizontale.',
          'Si elle ne supporte pas d’être allongée ou en cas de détresse respiratoire : sur le côté, demi-assise.',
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
          'Choc minime : asseoir tête penchée en avant (ne jamais l’allonger), faire se moucher vigoureusement, puis comprimer les deux narines 10 minutes sans relâcher.',
          'Avis médical si : pas d’arrêt ou reprise, survenue après une chute ou un coup, prise de médicaments (surtout ceux qui augmentent les saignements).',
          'Choc violent : conduite à tenir d’un traumatisme de la face.',
        ],
      },
      {
        title: 'Extériorisée — Vaginale',
        badge: 'PSE1',
        bullets: [
          'Allonger (si grossesse, de préférence sur le côté gauche).',
          'Noter la couleur de l’écoulement (rouge, marron, clair ou trouble) et rechercher : grossesse, antécédents de grossesse pathologique (diabète, hypertension…).',
          'Proposer de placer entre les cuisses des serviettes ou pansements absorbants.',
        ],
      },
      {
        title: 'Extériorisée — Anale et autres (urinaire…)',
        badge: 'PSE1',
        bullets: [
          'Allonger la victime.',
          'Saignement anal : proposer de placer entre les fesses des serviettes ou pansements absorbants.',
        ],
      },
    ],
    redFlags: [
      'Garrot : noter lisiblement l’heure de pose et vérifier régulièrement son efficacité si la victime est recouverte.',
      'Saignement persistant sous garrot : le resserrer ; si insuffisant, second garrot entre le premier et la racine du membre et/ou gaze hémostatique + pansement compressif.',
      'Surveiller toute reprise de saignement et l’apparition d’une détresse circulatoire.',
    ],
    neverDo: [
      'Ne jamais desserrer un garrot sans ordre d’un médecin.',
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
          'Demander à la victime si elle s’étouffe et de tousser. Elle peut parler, crier, tousser → Encourager la toux et surveiller son efficacité et la fatigue.',
          'Toux absente ou inefficace (obstruction grave) :',
          '• Perte de connaissance → [05 - Réanimer la victime] + alerte.',
          '• Consciente → 1 à 5 claques dans le dos, puis si inefficace 1 à 5 compressions, et répéter le cycle :',
          '  - Compressions ABDOMINALES : adulte et enfant.',
          '  - Compressions THORACIQUES : nourrisson ; personne obèse ou femme enceinte si l’on ne peut pas encercler l’abdomen ; personne alitée ou allongée difficilement mobilisable.',
          'Arrêter dès la toux efficace, les cris ou pleurs, la reprise de la respiration ou le rejet du corps étranger → Position d’attente [Fiche 08], desserrer les vêtements, bilan et avis médical même si la manœuvre a réussi.',
        ],
      },
      {
        title: '2. Obstruction par Œdème de Quincke',
        critical: true,
        details: [
          'À la demande de la victime ou du médecin régulateur → Aide à la prise du traitement prescrit (auto-injecteur d’adrénaline), puis avis médical immédiat.',
          'Absence d’amélioration ou récidive dans les 5 minutes qui suivent la première injection → une deuxième injection peut être réalisée, si possible après un nouvel avis du médecin régulateur.',
          'Si non amélioré ou absence de traitement → Détresse respiratoire [Fiche 07]. Si amélioration → Positions d’attente [Fiche 08].',
        ],
      },
      {
        title: '3. Préparation & Libération des voies aériennes (LVA)',
        details: [
          'Victime sur le ventre (pour examiner/pratiquer les gestes) : retournement à 1 secouriste (isolé ou non traumatique) ou à 2 secouristes (traumatique).',
          'Casque de protection : le retirer dans tous les cas si l’on est au moins deux ; seul, uniquement si la victime a perdu connaissance.',
          'Perte de connaissance :',
          '• Victime assise → LVA chez une victime assise.',
          '• Traumatisme du rachis suspecté → LVA par élévation du menton uniquement.',
          '• Non traumatisé → Adulte/Enfant : bascule prudente de la tête et élévation du menton.',
          '• Nourrisson et nouveau-né, traumatisés ou non → tête en position neutre.',
          'Voies aériennes encombrées ? → Aspiration de mucosités.',
        ],
      },
    ],
    redFlags: [
      'Une victime qui peut parler, crier ou tousser doit être encouragée à tousser : ni claques ni compressions.',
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
          'Nouveau-né en détresse à la naissance → tête en position neutre, aspiration prudente bouche puis narines si nécessaire → si état inchangé : 40 insufflations à l’air en 1 minute (détail en [Fiche 13]).',
          'Signes de récupération (bouge, ouvre les yeux, respire normalement) → Retour 2e regard. Si NON → Signes d’arrêt cardiaque.',
        ],
      },
      {
        title: '2. Réanimation Cardio-Pulmonaire (Signes d’ACR)',
        critical: true,
        details: [
          'ADULTE : 30 compressions (2 mains, environ 5 cm sans dépasser 6 cm) → 2 insufflations → Oxygène 15 L/min → Défibrillateur (DAE) le plus tôt possible.',
          'ENFANT / NOURRISSON : 15 compressions d’un tiers de l’épaisseur du thorax (Enfant : 1 main, environ 5 cm | Nourrisson : 2 pouces, environ 4 cm) → 2 insufflations → Oxygène 15 L/min → DAE.',
          'NOUVEAU-NÉ À LA NAISSANCE : 3 compressions (2 pouces) → 1 insufflation, avec apport complémentaire d’oxygène et SANS pose du défibrillateur.',
          'Intoxication opiacés / opioïdes suspectée ? OUI → Administrer de la NALOXONE (voie nasale, 14 ans et plus) APRÈS avoir débuté la RCP.',
        ],
      },
      {
        title: '3. Qualité RCP & Gestes complémentaires',
        details: [
          '100 à 120 compressions par minute, en laissant le thorax reprendre sa forme. Se relayer toutes les 2 minutes environ, pendant l’analyse du DAE.',
          'Reprendre la RCP immédiatement après l’analyse, choc délivré ou non, sans attendre les instructions vocales.',
          'Si possible, un intervenant formé joue le rôle de « coach » : il guide, encourage et corrige.',
          'Si la poitrine ne se soulève pas après 2 insufflations → envisager une obstruction, vérifier la bouche après chaque cycle de compressions et retirer prudemment un corps étranger accessible. Aspiration et canule oropharyngée si nécessaire, sans interrompre la RCP.',
          'Suspicion de traumatisme du rachis : LVA par simple élévation du menton.',
        ],
      },
      {
        title: '4. Signes de récupération ou Pouls présent',
        critical: true,
        details: [
          'Signes de vie (respire efficacement, bouge, ouvre les yeux) → cesser compressions et ventilation, GARDER LA VICTIME STRICTEMENT ALLONGÉE, reprendre le bilan au 2e regard, surveiller en permanence conscience et respiration, se tenir prêt à reprendre la RCP.',
          'Prise de pouls (à partir de 3 secouristes, si ton entité l’autorise) : POULS PERÇU et ventilation absente ou anormale (FR ≤ 6) → insufflations seules : Adulte et Enfant 10/min · Nourrisson 20/min · Nouveau-né 30/min.',
          'Pouls absent ou douteux → Poursuivre la RCP sans interruption.',
        ],
      },
    ],
    redFlags: [
      'Après la reprise de signes de vie, risque majeur de récidive de l’arrêt cardiaque : garder la victime strictement allongée, prêt à reprendre la RCP.',
      'Relais du masseur toutes les 2 minutes environ (Métronome / Chrono RCP dans l’onglet Outils).',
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
          'Origine CONNUE et NON TRAUMATIQUE → Position Latérale de Sécurité (PLS) à 1 secouriste (femme enceinte ou victime obèse : côté gauche).',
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
          'Sauveteur isolé, victime traumatisée laissée sur le dos qui vomit ou régurgite : la mettre sur le côté en gardant si possible l’axe tête-cou-tronc.',
        ],
      },
    ],
    redFlags: [
      'Si la respiration s’arrête ou devient anormale → passer immédiatement sur [Fiche 05 - Réanimer].',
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
      'Signes d’alerte et seuils chiffrés des 3 détresses (Respiratoire, Circulatoire, Neurologique) et débits d’inhalation d’oxygène 1 à 15 L/min.',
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
          'Apprécier : confuse, somnolente, anxieuse ou agitée, refuse de s’allonger, se plaint de mal respirer, ne peut plus parler, ventilation bruyante (sifflement, gargouillements, râles) ou rapide et superficielle, balancement thoraco-abdominal, tirage, sueurs sans effort ni fièvre, cyanose (doigts, lobes des oreilles, lèvres). Enfant : battement des ailes du nez, creusement au-dessus du sternum ou au creux de l’estomac.',
          'Mesurer : FR > 30 mvts/min · SpO₂ < 94% · SpO₂ < 89% si IRC (insuffisant respiratoire chronique).',
          'CAT : La laisser s’installer dans la position la plus confortable, proposer demi-assise ou assise → Desserrer les vêtements → Inhalation d’oxygène adaptée à la SpO₂ → Poursuivre bilan.',
        ],
      },
      {
        title: '2. Détresse CIRCULATOIRE',
        critical: true,
        details: [
          'Apprécier : agitée, angoissée, parfois somnolente, pâleur (extrémités, paupière interne, lèvres), marbrures (face antérieure des genoux), peau moite et froide, pouls radial imperceptible, pouls carotidien rapide.',
          'Mesurer : TRC > 2 sec · FC < 40 ou > 120 bat/min au repos · PAS < 90 mmHg ou diminuée de plus de 30 % de la valeur habituelle si la victime est hypertendue.',
          'CAT : Allonger à l’horizontale → Inhalation d’oxygène d’emblée, puis adapter à la SpO₂ → Réchauffer → Poursuivre bilan. Risque majeur d’arrêt cardiaque lors de toute mobilisation.',
        ],
      },
      {
        title: '3. Détresse NEUROLOGIQUE',
        critical: true,
        details: [
          'Apprécier : somnolence, retard de réponse, désorientée, ne parle plus, paralysie, perte de la vue, convulsions, asymétrie du visage, pupilles asymétriques et sans réaction à la lumière.',
          'Mesurer : EVDA ou Glasgow (plus de réaction à la voix = détresse neurologique) · Glycémie capillaire < 0,6 g/L (60 mg/dL).',
          'CAT : Allonger → Inhalation d’oxygène si nécessaire → Poursuivre bilan.',
        ],
      },
      {
        title: '4. Inhalation d’oxygène (édition 2026)',
        details: [
          'Indiquée si : détresse respiratoire ou circulatoire, SpO₂ < 94 % (< 89 % si IRC), intoxication au CO ou aux fumées d’incendie, accident de plongée, crise douloureuse chez une victime drépanocytaire.',
          'Détresse vitale : toujours le MHC d’emblée. Si la SpO₂ est impossible à mesurer : MHC à 15 L/min quels que soient les antécédents, dans l’attente d’un avis médical.',
          'Aggravation d’une IRC : les lunettes sont plus particulièrement indiquées, 1 ou 2 L/min de plus que le débit habituel, si possible avec un avis médical.',
          'Débits : MHC 15 à 9 L/min (débuter à 15, jamais sous 6) · Masque simple 9 à 6 L/min (débuter à 9) · Lunettes 6 à 1 L/min (débuter à 2).',
          'Ajuster le débit pour viser 94 à 98 % (IRC 89 à 94 %) : lutter contre l’hypoxie sans trop oxygéner, surtout en cas d’AVC ou de maladie cardiaque.',
          'Ne pas utiliser l’insufflateur manuel (BAVU) comme moyen d’inhalation.',
          'Protéger contre froid/chaleur/intempéries et surveiller attentivement conscience et respiration.',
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
          'ALLONGÉ JAMBES FLÉCHIES : Violentes douleurs abdominales · Contusion ou plaie de l’abdomen.',
          'SUR LE CÔTÉ : Vomissements · Fracture de la face · Femme enceinte dans les derniers mois ou accouchement imminent (côté gauche de préférence, jamais sur le dos).',
          'À PLAT DOS, YEUX FERMÉS, SANS BOUGER LA TÊTE : Atteinte de l’œil. Recouvrir les 2 yeux de compresses stériles sans appuyer, sauf corps étranger dont la mobilisation aggraverait la lésion.',
          'À PLAT DOS, HORIZONTALE : Détresse circulatoire · AVC · Position courante pour toute autre victime.',
          'MEMBRES : membre inférieur → allongée ; membre supérieur → assise, le bras soutenu contre la poitrine.',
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
      'AVC, asthme, thorax et abdomen : garder la même position pendant le relevage et le transport.',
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
          'Se laver les mains, mettre des gants → Nettoyer à l’eau (savon si la plaie est souillée) → Sécher le tour → Mettre en place un pansement.',
          'Conseiller de consulter un médecin si : vaccination antitétanique pas à jour, ou plaie chaude, rouge, qui suinte, gonfle ou reste douloureuse dans les 24 heures.',
        ],
      },
      {
        title: '2. Plaie GRAVE — Conduite spécifique par localisation',
        critical: true,
        details: [
          'Si hémorragie → [03 - Arrêter l’hémorragie]. Sinon : NE PAS RETIRER LE CORPS ÉTRANGER → Mettre en position d’attente [Fiche 08] → Protéger par un pansement ou champ stérile humidifié (sauf thorax).',
          'Est grave toute plaie : avec hémorragie, par mécanisme pénétrant ou morsure, au cou, thorax, abdomen, œil ou orifice naturel, déchiquetée ou écrasée, multiple. En cas de doute, la considérer comme grave.',
          'THORAX : assise, plaie à l’air libre, ou dispositif non occlusif spécifique si disponible. Vérifier le dos.',
          'DENT : la saisir par la couronne, jamais par la racine ; rincer 10 secondes maximum si souillée ; envelopper dans un film étirable, à défaut lait de vache ou salive de la victime (jamais eau du robinet ni sérum physiologique pour la conserver). Chirurgien-dentiste immédiatement.',
          'AMPUTATION ou ARRACHEMENT : pansement compressif même sans saignement. Partie amputée : pansement stérile ou tissu propre humidifié → sac étanche → second sac avec glace ou eau glacée, sans contact direct ni congélation. Noter nom et heure.',
          'ABDOMEN : allongée, jambes fléchies. Éviscération : ne pas remettre les viscères en place, les envelopper sans comprimer dans un champ stérile humidifié (pas de compresses).',
          'LIQUIDE SOUS PRESSION : toujours grave, prise en charge chirurgicale urgente. Relever la nature du produit et la pression d’injection → avis médical.',
        ],
      },
    ],
    subCards: [
      {
        title: 'Morsure de serpent',
        badge: 'PSE2',
        bullets: [
          'Allonger, rassurer, demander de ne pas mobiliser le membre atteint.',
          'Retirer bagues et bracelets à proximité de la morsure.',
          'Laver à l’eau ou au sérum physiologique sans frotter, puis protéger par un pansement.',
          'NE JAMAIS aspirer (bouche ou appareil) ni injecter de sérum antivenimeux.',
          'Serpent exotique ou importé : demander la conduite à tenir au centre antipoison ou au SAMU.',
        ],
      },
      {
        title: 'Piqûre de méduses & Autres animaux marins',
        badge: 'PSE2',
        bullets: [
          'Méduses : rincer à l’eau de mer, enlever les filaments avec un gant ; si la douleur persiste, enduire de sable et racler sans frotter avec une carte rigide ; puis appliquer du chaud (40 à 45 °C, tolérable) jusqu’à disparition de la douleur.',
          'Autres animaux marins (vive, rascasse…) : zone atteinte dans l’eau chaude 30 minutes au minimum, avis médical si nécessaire.',
        ],
      },
      {
        title: 'Piqûre d’insecte',
        badge: 'PSE2',
        bullets: [
          'Bilan en urgence si piqûre dans la bouche ou la gorge, ou victime allergique.',
          'Retirer le dard au plus vite avec une pince à écharde, sans écraser la poche à venin. Piqûre à la main : ôter bagues et bracelets avant le gonflement.',
          'Appliquer du froid ; faire sucer de la glace si la piqûre est dans la bouche ou la gorge. Aider à s’injecter son traitement si allergique.',
          'Conseiller de consulter si la douleur ou le gonflement persiste, ou si la rougeur s’étend.',
        ],
      },
      {
        title: 'Morsure animale / humaine & Tique',
        badge: 'PSE2',
        bullets: [
          'Morsure animale ou humaine : laver à l’eau ou au sérum physiologique puis conduite à tenir d’une plaie grave. Contact de la peau avec la salive d’un animal errant → avis médical.',
          'Morsure de tique : retirer immédiatement l’animal (tire-tique ou pince à épiler), en rechercher d’autres ; consulter au plus vite si rougeur ou éruption.',
        ],
      },
    ],
    neverDo: [
      'Ne JAMAIS retirer un corps étranger pénétrant. Seules exceptions : au thorax s’il empêche la RCP, à la face s’il obstrue les voies aériennes.',
      'Ne JAMAIS remettre en place des viscères sortis de l’abdomen.',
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
        title: '1. Brûlure THERMIQUE',
        critical: true,
        details: [
          'Refroidir à l’eau courante tempérée, à faible pression, SEULEMENT si : victime consciente + pas de détresse circulatoire + brûlure de moins de 30 minutes + surface < 20 % chez l’adulte, < 10 % chez l’enfant ou le nourrisson. Sans point d’eau : compresses stériles de gel d’eau.',
          'SIMPLE (rougeur chez l’adulte, ou cloque plus petite que la moitié de la paume de la victime) : refroidir jusqu’à disparition de la douleur. Conseiller de consulter si : antitétanique pas à jour, enfant ou nourrisson, ou signes d’infection.',
          'GRAVE (cloques plus grandes que la moitié de la paume, aspect blanchâtre ou noirâtre, circulaire, visage, cou, mains, articulations, orifices naturels, rougeur étendue chez l’enfant, chimique, électrique, radiologique) : avis médical dès le début de l’arrosage, refroidir 10 minutes au minimum, idéalement 20.',
          'Ôter (ou faire ôter) les vêtements — SAUF ceux qui adhèrent à la peau — et les bijoux, tout en arrosant.',
          'Ne pas percer les cloques. Protéger : pansement, champ stérile ou film plastique non adhésif ; drap stérile si la surface est très étendue → couverture isotherme → allonger, ou asseoir en cas de gêne respiratoire → Poursuivre le bilan.',
          'ÉLECTRIQUE : ne jamais toucher la victime avant la suppression du risque électrique, puis conduite à tenir d’une brûlure thermique grave en arrosant les zones visiblement brûlées.',
        ],
      },
      {
        title: '2. Brûlure CHIMIQUE (Projection, Inhalation, Ingestion)',
        critical: true,
        details: [
          'PROJECTION sur la peau ou les vêtements : Se protéger → faire rincer immédiatement et abondamment l’ensemble du corps à l’eau courante tempérée, en ôtant sous l’eau les vêtements imbibés.',
          'PROJECTION dans l’œil : rincer l’œil atteint, faire retirer les lentilles pendant le rinçage. L’eau de rinçage ne doit pas couler vers l’œil sain ou la peau saine.',
          'INHALATION : position assise en cas de difficultés respiratoires [Fiche 07]. Ces difficultés peuvent survenir à distance de l’accident.',
          'INGESTION : ne jamais faire vomir ni boire. Conserver les informations du produit (emballage, fiche de sécurité).',
        ],
      },
      {
        title: '3. Évaluation de la surface & Points de vigilance',
        details: [
          'Adulte : Règle de Wallace. Enfant et nourrisson : compter en paumes (calculateur dans l’onglet Outils, avec un choix Adulte ou Enfant).',
          'Enfant et petites surfaces : surface de la main de la victime (paume + doigts) = 1 % quel que soit l’âge.',
          'Points de vigilance à transmettre : caractéristiques et circonstances de la brûlure, présence de traces noires (narines, bouche, langue), raucité de la voix.',
        ],
      },
    ],
    redFlags: [
      'Traces noires (narines, bouche, langue), toux ou crachats noirs, voix rauque = brûlure des voies aériennes → avis médical et surveillance attentive de la respiration.',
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
      { label: 'Bassin + détresse circu', value: 'Ceinture pelvienne', tone: 'danger' },
      { label: 'Rachis', value: 'Critères A·B·C·D·E', tone: 'warning' },
      { label: 'Immobilisation', value: 'MID prioritaire', tone: 'info' },
    ],
    steps: [
      {
        title: '1. Principes généraux & Traumatisme du BASSIN',
        critical: true,
        details: [
          'Traiter toute détresse vitale AVANT le traumatisme. Conseiller de ne pas bouger.',
          'BASSIN : allongée stricte, dénuder pour rechercher plaies, hématomes, sang. Si signes de détresse circulatoire → CEINTURE PELVIENNE après avis médical (ou si l’avis est impossible à obtenir), centrée sur les grands trochanters. Puis matelas à dépression selon les consignes.',
        ],
      },
      {
        title: '2. Membres inférieurs et supérieurs',
        details: [
          'Ne pas mobiliser la partie atteinte. Membre inférieur : position allongée · Membre supérieur : position assise.',
          'Immobiliser avec l’attelle la plus appropriée, en respectant la déformation.',
          'Froid si possible, sauf fracture ouverte : enveloppé dans un linge, 20 minutes maximum, jamais sur une plaie ni chez une victime sans connaissance.',
          'Fracture OUVERTE : ne pas toucher un os ou un corps étranger visible, pansement stérile si la plaie ne saigne pas, puis immobiliser.',
          'Réalignement : par un médecin, ou UNIQUEMENT sur avis médical, pour une fracture fermée de l’avant-bras ou de la jambe, si le membre est froid, pâle ou insensible, ou si la déformation empêche l’attelle. Arrêter et redemander un avis si résistance ou douleur intolérable.',
        ],
      },
      {
        title: '3. Dos / Cou / Crâne — Arbre décisionnel Rachis (A–B–C–D–E)',
        critical: true,
        details: [
          'Victime agitée non coopérante qui refuse toute immobilisation → ne pas l’immobiliser, la laisser dans la position la plus confortable en essayant de maintenir la tête dans l’axe à 2 mains, avis médical.',
          'Plaie pénétrante isolée du thorax, du cou ou de la tête → ne pas perdre de temps à immobiliser : l’évacuation est prioritaire.',
          'Sinon, si besoin stabiliser le rachis et évaluer :',
          '• (A) Fiabilité des réponses de la victime ? Si NON → IMMOBILISATION DU RACHIS.',
          '• (B) Signes d’atteinte du rachis ou (C) de la moelle ? Si OUI → IMMOBILISATION DU RACHIS.',
          '• (D) Traumatisme à haut risque d’atteinte du rachis ? Si NON → Pas d’immobilisation. Si OUI → vérifier (E).',
          '• (E) Âge > 65 ans ou antécédents à risque ? Si OUI → IMMOBILISATION DU RACHIS.',
          'Pas d’immobilisation : lui demander de se dégager elle-même puis de s’allonger sur le brancard. Interrompre tout mouvement si la douleur s’aggrave ou si des signes d’atteinte de la moelle apparaissent.',
        ],
      },
      {
        title: '4. Modalités d’immobilisation du rachis',
        details: [
          'Endroit difficile d’accès : Plan dur ou Attelle Cervico-Thoracique (ACT) → puis Immobilisation MID.',
          'Victime au sol : Brancard cuillère de préférence ; à défaut, pont à plusieurs secouristes ; sinon, collier cervical et plan dur par roulement → puis Immobilisation MID.',
          'Déformation ancienne de la colonne ou victime très âgée : respecter sa position, MID uniquement.',
        ],
      },
    ],
    subCards: [
      {
        title: 'Stabilisation',
        badge: 'PSE2',
        bullets: ['Demander à la victime de ne pas bouger', 'Maintenir la tête à deux mains'],
      },
      {
        title: 'Restriction',
        badge: 'PSE2',
        bullets: [
          'Blocs de tête, MID ou collier cervical rigide.',
          'Le collier n’est plus conseillé de façon systématique : seulement si la stabilisation manuelle est difficile ou aléatoire.',
          'Pas de collier si obstruction possible des voies aériennes ou déformation ancienne du cou. Le desserrer une fois la victime sur le MID.',
        ],
      },
      {
        title: 'Immobilisation',
        badge: 'PSE2',
        bullets: [
          'MID en priorité ; il reste en place jusqu’au brancard de l’hôpital.',
          'Plan dur avec blocs de tête, exceptionnellement : MID indisponible ou pas assez de secouristes pour le transfert.',
        ],
      },
      {
        title: 'Critères du rachis : A · B · C · D · E',
        badge: 'PSE2',
        tone: 'warning',
        bullets: [
          '(A) Réponses NON fiables : détresse vitale, conscience altérée, difficulté de communication, alcool ou drogues, autre lésion très douloureuse.',
          '(B) Rachis : douleur spontanée, à la mobilisation ou à la palpation prudente, raideur de la nuque, déformation.',
          '(C) Moelle : force, motricité ou sensibilité diminuée, engourdissement, décharges électriques, perte des urines ou des selles, érection.',
          '(D) Haut risque : chute sur la tête > 1 m, sur les pieds ou les fesses > 3 m, véhicule à grande vitesse, sans ceinture, retournement, éjection, véhicule à moteur de loisirs, collision avec un 2 roues, piéton renversé, chute de cheval.',
          '(E) Plus de 65 ans, ou antécédents : traumatisme ou chirurgie de la colonne, maladie qui la fragilise (ostéoporose).',
        ],
      },
      {
        title: 'Crâne · Thorax · Abdomen · Face',
        badge: 'PSE2',
        bullets: [
          'Crâne : tête en position neutre, retirer le casque, oxygène si nécessaire, limiter les mouvements du rachis si besoin. Risque d’aggravation brutale.',
          'Thorax : assise ou demi-assise si gêne respiratoire, dénuder, vérifier le dos, oxygène si nécessaire.',
          'Abdomen : à plat dos, jambes fléchies, rechercher des lésions dans le dos. Femme enceinte et traumatisme violent : consultation systématique.',
          'Fracture de la face : installer sur le côté.',
        ],
      },
    ],
    redFlags: [
      'Victime consciente : lui demander de ne faire aucun mouvement. L’immobilisation du rachis ne passe jamais avant une détresse vitale.',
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
      { label: 'Douleur Thora NT', value: 'ECG sur prescription', tone: 'warning' },
    ],
    steps: [
      {
        title: 'Trame générale Malaise',
        details: [
          '1er regard → 2e et 3e regards → Soustraire la victime à la cause.',
          'Installer en position d’attente [Fiche 08] → Réaliser le 4e regard (PQRST / MHTAF / constantes).',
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
          'Strictement à l’horizontale, à plat ; PLS si nausées et vomissements. Même position pendant le transport.',
          'Prendre une glycémie capillaire systématique.',
          'Évaluer le FAST (visage, bras, parole). Noter l’heure d’apparition des signes et l’heure où la victime a été vue pour la dernière fois sans signes.',
          'Mêmes gestes si les signes ont disparu (AIT). Avis médical immédiat.',
        ],
      },
      {
        title: 'Crise convulsive généralisée',
        badge: 'OPT',
        tone: 'warning',
        bullets: [
          'Début de crise : allonger au sol, écarter les personnes.',
          'Pendant : protéger la tête avec un tissu plié, écarter les objets, noter l’heure et la durée de la crise.',
          'Après : vérifier que les voies aériennes sont libres et la respiration, prendre une glycémie capillaire, rechercher un traumatisme.',
          'Nourrisson : en plus, température, refroidissement actif et bilan systématique.',
        ],
      },
      {
        title: 'Crise d’asthme',
        badge: 'OPT',
        bullets: [
          'La laisser dans la position où elle respire le mieux (assise) et la garder pendant le transport.',
          'La soustraire à ce qui a pu déclencher la crise (fumée, poussière…).',
          'Aider à prendre son traitement prescrit. Oxygène si nécessaire.',
          'Avis médical dans tous les cas.',
        ],
      },
      {
        title: 'Douleur thoracique (non traumatique)',
        badge: 'PSE2',
        tone: 'danger',
        bullets: [
          'Installer dans la position la mieux tolérée, s’assurer qu’un défibrillateur est à proximité, demander un avis médical, aider à prendre son traitement si nécessaire.',
          'ECG sur prescription d’un médecin, par une personne formée et habilitée.',
        ],
      },
      {
        title: 'Hypoglycémie',
        badge: 'OPT',
        tone: 'warning',
        bullets: [
          'Prendre une glycémie capillaire.',
          'SEULEMENT si la victime est réveillée, réactive et capable d’avaler, et si mesure < 0,6 g/L (60 mg/dL ou 3,3 mmol/L) ou origine du malaise inconnue : adulte = 4 morceaux ou cuillères à café de sucre | enfant = 2 à 3. À défaut : jus d’orange, miel ou bonbons au sucre.',
          'Amélioration attendue en 10 à 15 minutes ; si rien au bout de 15 minutes, une seconde dose peut être prise. Avis médical si pas d’amélioration rapide ou doute, en donnant la glycémie et son unité.',
        ],
      },
      {
        title: 'Réaction allergique grave',
        badge: 'OPT',
        tone: 'danger',
        bullets: [
          'Supprimer le contact avec l’allergène si possible.',
          'À la demande de la victime ou du médecin : aider à administrer le traitement prescrit (auto-injecteur d’adrénaline — AIA), puis avis médical immédiat.',
          'En l’absence d’amélioration ou en cas de récidive dans les 5 minutes qui suivent la première injection : une deuxième injection peut être réalisée, si possible après un nouvel avis.',
        ],
      },
      {
        title: 'Malaise vagal ou orthostatique',
        badge: 'PSE1',
        bullets: [
          'Conduite à tenir générale d’un malaise (allonger).',
          'Si la victime fait régulièrement des malaises vagaux et sent venir la perte de connaissance, l’inviter à des manœuvres physiques : croiser les jambes et contracter les muscles (le plus efficace), s’accroupir tête baissée, ou crocheter les doigts et tirer.',
        ],
      },
    ],
    redFlags: [
      'Hypoglycémie (référentiel PSE 2026) : < 0,6 g/L, soit 60 mg/dL ou 3,3 mmol/L. Toujours préciser l’unité de l’appareil.',
    ],
    neverDo: [
      'Ne jamais donner de sucre à une victime qui n’est pas réveillée, réactive et capable d’avaler.',
      'Convulsions : ne jamais contraindre les mouvements, ne rien placer entre les dents ni dans la bouche.',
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
      'Variations par circonstance, au bon regard : Accouchement, Noyade, Plongée, Opiacés/Naloxone, Hypothermie, Gelures, Chaleur, Explosion, Compression, Suspension, Pendaison, Avalanche, Foudre, Électrique.',
    keywords: [
      'logi 13', 'accouchement', 'cordon', 'noyade', 'plongee', 'hypothermie', 'gelures', 'chaleur',
      'coup de chaleur', 'explosion', 'blast', 'compression', 'suspension', 'harnais', 'pendaison',
      'avalanche', 'foudre', 'electrique', 'intoxication', 'naloxone', 'opiaces',
    ],
    keyMetrics: [
      { label: 'Plongée', value: 'O₂ 15 L/min + Eau 0,5–1 L', tone: 'danger' },
      { label: 'Opiacés FR < 12', value: 'O₂ + Naloxone (≥ 14 ans)', tone: 'danger' },
      { label: 'ACR si < 30 °C', value: '3 chocs max avant réchauffement', tone: 'warning' },
      { label: 'Compression >4h', value: 'Garrot si médecin injoignable', tone: 'danger' },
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
        badge: 'PSE2 · 2👁 4👁',
        tone: 'danger',
        bullets: [
          '4👁 Installer sur le côté gauche de préférence (jamais sur le dos). Recueillir : date et lieu prévus, contractions (début, durée, intervalle), perte des eaux (heure, couleur), perte de sang, bébé qui bouge, suivi et problèmes de la grossesse, simple ou multiple, type d’accouchement et présentation, accouchements déjà réalisés. Avis médical.',
          'Imminent si : envie irrépressible de pousser ou tête visible à la vulve. Accouchement sur place après avis médical : gants, masque, lunettes ; faire pousser pendant les contractions, arrêter de pousser quand la moitié de la tête est sortie, ralentir la sortie, dégager un cordon enroulé autour du cou. Ne jamais tirer sur l’enfant. Noter l’heure de naissance.',
          '4👁 Cordon : clamper après 1 minute de vie au minimum (dès que possible si le nouveau-né va mal). Changer de gants → essuyer la zone → 1er clamp à 10–15 cm de l’ombilic → pincer et vider 3 à 5 cm → 2nd clamp → couper entre les deux → compresse stérile. Ne jamais tirer dessus.',
          '2👁 Nouveau-né : voir la carte « Nouveau-né à la naissance » en bas de cette fiche.',
          '4👁 Délivrance sans équipe médicale : laisser sortir le placenta sans tirer, le recueillir et l’acheminer avec la mère, puis massage utérin (1 minute toutes les 10 minutes, en continu si hémorragie). Massage aussi si le placenta n’est pas sorti au bout de 30 minutes.',
        ],
      },
      {
        title: 'Intoxications (Chimiques & Opiacés/Opioïdes)',
        badge: 'PSE2 · 1👁 3👁 4👁',
        tone: 'danger',
        bullets: [
          '4👁 Ingestion ou injection : rechercher toxique, dose, heure et emballages. Ne faire ni vomir ni boire. Transmettre le bilan.',
          '1👁 Environnement toxique : se protéger, soustraire la victime. Projection sur la peau avec brûlure : brûlure chimique [Fiche 10].',
          '3👁 Opiacés / opioïdes avec respiration < 12 mvt/min et/ou perte de connaissance → Oxygène, retirer les patchs, avis médical, et Naloxone par voie nasale si 14 ans et plus (1 pulvérisation dans une narine).',
          'Pas d’amélioration ou réapparition des signes → renouveler la Naloxone au bout de 2 à 3 min. Respiration < 6 mvt/min → Ventilation artificielle [Fiche 05]. Arrêt cardiaque → débuter la RCP avant la Naloxone.',
        ],
      },
      {
        title: 'Noyade',
        badge: 'PSE1 · 1👁 2👁',
        tone: 'danger',
        bullets: [
          '1👁 Sortir la victime au plus vite sans se mettre en danger (éviter d’entrer dans l’eau, bouée, pas seul).',
          '2👁 Arrêt cardiaque : RCP hors de l’eau seulement (terre ou embarcation), oxygène 15 L/min, sécher le thorax avant le DAE. Secouriste isolé : 5 cycles de RCP avant d’aller alerter.',
          'Mousse aux lèvres : ne pas insister pour l’enlever. Jamais de claques dans le dos ni de compressions abdominales pour faire sortir l’eau.',
          'Déshabiller, sécher prudemment SANS FRICTIONNER, envelopper dans des couvertures et protéger du vent.',
        ],
      },
      {
        title: 'Accidents liés à la plongée',
        badge: 'OPT · 1👁 2👁 4👁',
        tone: 'danger',
        bullets: [
          '1👁 Sortir de l’eau → Déséquiper → Déshabiller → Sécher → Protéger du froid. Au repos, demi-assise si elle préfère.',
          '2👁 Oxygène au MHC à 15 L/min QUELLE QUE SOIT LA SATURATION, jusqu’à la prise en charge médicale.',
          'Faire boire 0,5 à 1 litre d’eau plate fractionné sur une heure, sauf trouble de la conscience, vomissements ou refus. Aspirine seulement si le médecin le demande, sans allergie ni saignement.',
          '4👁 Recueillir : type, lieu, profondeur, durée, paliers, heure de sortie, tables ou ordinateur, plongées des 24 heures précédentes, évènements, heure des symptômes.',
        ],
      },
      {
        title: 'Hypothermie & Gelures',
        badge: 'PSE2 · 2👁 4👁',
        tone: 'info',
        bullets: [
          'Hypothermie (2👁) : abriter, ôter les vêtements mouillés, mobiliser délicatement (risque d’arrêt cardiaque). Rechercher les signes de vie pendant au moins 1 minute ; en cas de doute, débuter la RCP. Dès que la RCP est en cours, mesurer la température : si < 30 °C, 3 chocs maximum tant que la victime n’est pas réchauffée.',
          'Légère (35 à 32 °C, frissons) : réchauffement passif. Modérée ou sévère (< 32 °C, sans frisson) : allonger, oxygène, réchauffement actif, évacuation rapide.',
          'Gelures (4👁) : 1er deg (rouge/insensible), 2e (cloques claires), 3e (bleuté/noirâtre, cloque sanglante), 4e (nécrose/amputation).',
          'Gelures mineures : sécher SANS frictionner, réchauffer 10 min au contact peau du sauveteur.',
          'Gelures sévères de moins de 24 h, sans prise en charge médicale rapide : eau à 37–39 °C pendant 20 à 30 min (jamais de chaleur sèche ni > 39 °C). Ne pas réchauffer s’il existe un risque de nouvelle exposition au froid ou si un centre médical est proche.',
        ],
      },
      {
        title: 'Chaleur (Crampe, Insolation, Coup de chaleur)',
        badge: 'PSE2 · 4👁',
        tone: 'warning',
        bullets: [
          'Pour tous : refroidissement passif (endroit frais, ôter les vêtements superflus, pas d’effort) et réhydrater, sauf vomissements.',
          'Crampe : glace éventuellement, étirements doux et massages. Insolation (≤ 40 °C) : refroidissement actif simple (mouiller, ventiler, linges froids).',
          'Coup de chaleur (> 40 °C et troubles neurologiques) et hyperthermie maligne d’effort : immerger le corps dans l’eau la plus froide possible, tête hors de l’eau. Poursuivre jusqu’à disparition des signes neurologiques ET température < 39 °C, ou pendant 15 minutes si la température ne peut pas être mesurée.',
          'Ne pas immerger une victime en arrêt cardiaque ou qui convulse. Bilan complet avant de la verticaliser.',
        ],
      },
      {
        title: 'Compression de membres',
        badge: 'OPT · 1👁 2👁',
        tone: 'danger',
        bullets: [
          '1👁 Évaluer la durée de compression, transmettre un bilan : le dégagement se fait en présence d’une équipe médicale.',
          '2👁 Exceptionnellement, si avis ou équipe médicale impossibles : garrot AVANT de dégager si la compression dépasse 4 heures, ou pour arrêter une hémorragie non accessible.',
        ],
      },
      {
        title: 'Victimes d’explosion (Blast)',
        badge: 'OPT · 1👁',
        bullets: [
          '1👁 Garantir la sécurité. Nombreuses victimes : les regrouper en un point.',
          'Bilan systématique pour toute personne exposée, même sans signe : les lésions peuvent apparaître plus de 24 heures après.',
          'Rechercher lésions : Primaire (onde de choc), Secondaire (projection matériaux), Tertiaire (projection victime), Quaternaire (brûlures externes/internes, fumées, produits).',
        ],
      },
      {
        title: 'Syndrome de suspension & Pendaison / Strangulation',
        badge: 'OPT · 1👁 2👁 4👁',
        bullets: [
          'Suspension : 1👁 dégager au plus vite en sécurité ; en attendant, maintenir les membres inférieurs à l’horizontale ; 2👁 consciente après décrochage : allonger, desserrer le harnais, oxygène si nécessaire, lutter contre l’hypothermie.',
          'Pendaison / Strangulation : 1👁 soutenir la victime en se faisant aider, desserrer et enlever le lien, allonger en limitant les mouvements du rachis, ne pas détruire les objets (preuves) ; 4👁 immobiliser si nécessaire.',
        ],
      },
      {
        title: 'Avalanche, Foudre & Accident électrique',
        badge: 'OPT / PSE2 · 1👁 4👁',
        bullets: [
          'Avalanche (OPT) : 1👁 asphyxie + traumatisme + hypothermie, stabiliser le rachis ; repérer une poche d’air devant la bouche au dégagement de la tête ; 4👁 noter les heures d’ensevelissement et de dégagement.',
          'Foudre (OPT) : on peut toucher un foudroyé. 1👁 se protéger (casque, petits pas, plus de 3 m entre individus, hors arêtes, arbres isolés et clairières, assis en boule sur un sac ou une corde, sans matériel métallique).',
          'Accident électrique (PSE2) : 1👁 couper le courant avant d’approcher ; véhicule touché par une ligne : les occupants restent dedans ; 4👁 rechercher des lésions par contraction musculaire ou projection ; femme enceinte : le préciser au bilan.',
        ],
      },
      {
        title: 'Nouveau-né à la naissance',
        badge: 'PSE2 · 2👁',
        tone: 'danger',
        bullets: [
          'Poser sur le ventre de la mère, sur le côté, peau contre peau, tête dégagée. Examiner : cri ou respiration, tonus. Une pâleur doit être signalée.',
          'Va bien : sécher par tamponnement, envelopper corps et tête (pas la face), bonnet, surveiller.',
          'Ne va pas bien (ne respire pas ou mal, ne crie pas, hypotonique) : avis médical en urgence, clamper dès que possible, tête en position neutre, aspirer si nécessaire la bouche puis les narines, puis 40 insufflations à l’air en 1 minute.',
          'État inchangé : RCP 3 compressions (rythme 120/min) pour 1 insufflation, avec oxygène, sans défibrillateur. Réévaluer chaque minute.',
          'Selon la fréquence cardiaque : < 60 → RCP · 60 à 100 → insufflations à l’air · > 100 → surveiller étroitement.',
        ],
      },
    ],
    redFlags: [
      'Plongée : O₂ 15 L/min même si SpO₂ = 100 % !',
      'Noyade : pas de manœuvre pour faire sortir l’eau, compressions thoraciques uniquement hors de l’eau.',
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
      'Fréquence des bilans de surveillance (5 min si détresse vitale, 10 à 15 min sinon), évacuation, désinfection et débriefing d’équipe.',
    keywords: ['logi 14', 'surveiller', 'transporter', 'evacuation', '5 min', '10 min', 'brancardage', 'desinfection', 'debriefing', 'soutien psychologique'],
    keyMetrics: [
      { label: 'Avec détresse', value: 'Toutes les 5 min', tone: 'danger' },
      { label: 'Sans détresse', value: 'Toutes les 10 à 15 min', tone: 'info' },
      { label: 'Post-inter', value: 'Désinfection + Débriefing', tone: 'warning' },
    ],
    steps: [
      {
        title: '1. Rythme des bilans de surveillance',
        critical: true,
        details: [
          'Détresse vitale présente ? OUI → Bilan de surveillance TOUTES LES 5 MINUTES.',
          'Absence de détresse vitale → Bilan de surveillance TOUTES LES 10 À 15 MINUTES.',
          'Contenu : reprendre les paramètres physiologiques, la sensation de froid ou de chaud, l’efficacité des gestes effectués. La surveillance est constante, du 2e regard jusqu’à la transmission.',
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
        title: '3. Fin d’intervention & Soutien de l’équipe',
        details: [
          'Nettoyage et désinfection : Matériel · Véhicule · Locaux.',
          'Débriefing technique de l’opération et temps de répit pour permettre à tous les équipiers de parler.',
          'Veiller sur les équipiers submergés ou qui s’isolent ; recours possible à des équipes spécialisées (psychologues, médecins, infirmiers formés).',
        ],
      },
    ],
    redFlags: [
      'Après une intervention éprouvante (proche, enfant, mort violente, nombreuses victimes), chaque secouriste peut demander une aide psychologique.',
    ],
  },
];
