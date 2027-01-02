window.SUAP = window.SUAP || {};

(function () {
  const HISTORY_KEY = 'suap_terrain_search_history_v1';

  // Dictionnaire terrain pompier / médical : abréviations, symptômes, synonymes -> termes cibles
  const SYNONYMS = {
    // ACR / RCP
    acr: ['arret', 'cardiaque', 'rcp', 'massage', 'dae', 'defibrillateur', 'gasps', 'reanimation', 'metronome'],
    rcp: ['acr', 'massage', 'cardiaque', '30:2', '15:2', '3:1', 'metronome', 'bavu', 'dae'],
    massage: ['rcp', 'acr', 'cardiaque', 'compressions', 'metronome'],
    defibrillateur: ['dae', 'dsa', 'acr', 'choc', 'electrodes'],
    dae: ['defibrillateur', 'dsa', 'acr', 'choc', 'electrodes'],
    dsa: ['dae', 'defibrillateur', 'electrodes', 'acr'],
    coeur: ['cardiaque', 'thoracique', 'sca', 'infarctus', 'acr', 'fc', 'pouls'],
    infarctus: ['douleur thoracique', 'sca', 'malaise', 'ecg', 'coeur'],
    idm: ['douleur thoracique', 'sca', 'infarctus', 'ecg'],
    sca: ['douleur thoracique', 'infarctus', 'ecg', 'malaise'],
    poitrine: ['thoracique', 'thorax', 'sca', 'douleur'],

    // Hémorragie
    sang: ['hemorragie', 'saignement', 'garrot', 'compression', 'pansement', 'sh'],
    saigne: ['hemorragie', 'garrot', 'compression', 'pansement'],
    saignement: ['hemorragie', 'garrot', 'compression', 'nez', 'vaginale', 'bouche', 'anale'],
    garrot: ['hemorragie', 'tourniquet', 'compression', 'membre'],
    tourniquet: ['garrot', 'hemorragie'],
    chut: ['coussin', 'pansement compressif', 'hemorragie', 'hemostatique'],
    pcu: ['pansement compressif', 'hemorragie'],
    epistaxis: ['nez', 'hemorragie'],
    nez: ['epistaxis', 'hemorragie', 'face'],
    hemostatique: ['gaze', 'sh', 'hemorragie', 'coussin'],

    // Voies aériennes / OVA / PLS
    etouffe: ['ova', 'obstruction', 'corps etranger', 'heimlich', 'claques'],
    etouffement: ['ova', 'obstruction', 'corps etranger', 'heimlich', 'claques'],
    fausse: ['route', 'ova', 'obstruction', 'aspiration'],
    heimlich: ['compressions', 'abdominales', 'ova', 'obstruction'],
    quincke: ['oedeme', 'allergie', 'anaphylaxie', 'adrenaline', 'aia'],
    inconscient: ['perte de connaissance', 'pls', 'lva', 'coma', 'glasgow', 'evda'],
    coma: ['inconscient', 'glasgow', 'evda', 'pls', 'perte de connaissance'],
    evanoui: ['malaise', 'perte de connaissance', 'syncope', 'pls'],
    syncope: ['malaise', 'perte de connaissance'],
    pls: ['position laterale', 'inconscient', 'maintenir', 'voies aeriennes'],
    lva: ['voies aeriennes', 'menton', 'aspiration', 'casque'],

    // Respiratoire & O2
    o2: ['oxygene', 'mhc', 'lunettes', 'masque', 'spo2', 'autonomie', 'bouteille', 'sac o2'],
    oxygene: ['o2', 'mhc', 'lunettes', 'masque', 'spo2', 'autonomie', 'bouteille', 'sac o2'],
    sat: ['spo2', 'saturation', 'oxygene', 'detresse respiratoire'],
    saturation: ['spo2', 'oxygene', 'irc', 'bpco'],
    bpco: ['irc', 'oxygene', 'saturation', 'detresse respiratoire'],
    irc: ['bpco', 'oxygene', '89', 'detresse respiratoire'],
    essouffle: ['dyspnee', 'detresse respiratoire', 'asthme', 'oap', 'oxygene'],
    dyspnee: ['detresse respiratoire', 'asthme', 'oxygene', 'demi-assis'],
    asthme: ['crise', 'dyspnee', 'nebulisateur', 'aerosol', 'malaise'],
    oap: ['detresse respiratoire', 'demi-assis', 'oxygene'],
    bouteille: ['autonomie', 'o2', 'oxygene', 'b5', 'b15', 'b2'],

    // Neuro / AVC / Convulsions / Diabète
    avc: ['fast', 'vite', 'ait', 'paralysie', 'visage', 'parole', 'glycemie', 'malaise'],
    fast: ['avc', 'ait', 'visage', 'paralysie', 'parole'],
    paralysie: ['avc', 'moelle', 'rachis', 'neurologique'],
    epilepsie: ['convulsion', 'crise', 'malaise', 'glycemie'],
    convulsion: ['epilepsie', 'crise', 'malaise', 'febrile'],
    diabete: ['hypoglycemie', 'glycemie', 'sucre', 'bandelettes', 'autopiqueurs'],
    hypo: ['hypoglycemie', 'hypothermie', 'sucre', '0,6'],
    sucre: ['hypoglycemie', 'glycemie', 'resucrer', 'malaise'],
    glycemie: ['hypoglycemie', 'sucre', 'avc', 'convulsion', 'bandelettes', 'cr2032'],
    glasgow: ['gcs', 'evda', 'conscience', 'coma', 'neurologique'],
    gcs: ['glasgow', 'evda', 'coma'],
    evda: ['glasgow', 'conscience', 'neurologique'],

    // Allergie
    allergie: ['anaphylaxie', 'quincke', 'adrenaline', 'aia', 'piqure', 'insecte'],
    anaphylaxie: ['allergie', 'quincke', 'adrenaline', 'aia', 'choc'],
    adrenaline: ['aia', 'allergie', 'anaphylaxie', 'quincke'],
    aia: ['adrenaline', 'allergie', 'anaphylaxie'],
    epipen: ['adrenaline', 'aia', 'allergie'],
    guepe: ['insecte', 'piqure', 'allergie', 'dard'],
    abeille: ['insecte', 'piqure', 'allergie', 'dard'],
    frelon: ['insecte', 'piqure', 'allergie', 'dard'],

    // Traumatologie / Plaies / Brûlures
    avp: ['accident de la route', 'balisage', 'rachis', 'traumatisme', 'casque'],
    voiture: ['avp', 'accident de la route', 'degagement', 'cle'],
    chute: ['traumatisme', 'rachis', 'crane', 'fracture', 'bassin'],
    fracture: ['traumatisme', 'attelle', 'realignement', 'membre'],
    entorse: ['traumatisme', 'froid', 'attelle', 'membre'],
    rachis: ['colonne', 'cou', 'dos', 'collier', 'mid', 'plan dur', 'cuillere', 'abcde'],
    cervical: ['collier', 'rachis', 'cou', 'maintien tete'],
    collier: ['cervical', 'rachis', 'sac o2', 'immobilisation'],
    bassin: ['ceinture pelvienne', 'traumatisme', 'choc'],
    crane: ['cranien', 'tete', 'oreille', 'glasgow', 'traumatisme'],
    brulure: ['wallace', 'refroidir', 'chimique', 'thermique', 'electrique', 'compresse brulures'],
    wallace: ['brulure', 'surface', 'paume'],
    acide: ['chimique', 'brulure', 'rincer'],
    javel: ['chimique', 'brulure', 'ingestion'],
    couteau: ['plaie', 'corps etranger', 'hemorragie', 'thorax', 'abdomen'],
    amputation: ['membre sectionne', 'plaie', 'pansement compressif', 'kit'],
    doigt: ['amputation', 'membre sectionne', 'plaie'],
    dent: ['plaie', 'salive', 'lait', 'film'],
    morsure: ['serpent', 'tique', 'animale', 'plaie'],
    serpent: ['vipere', 'morsure', 'venin', 'plaie'],
    vipere: ['serpent', 'morsure', 'plaie'],
    meduse: ['piqure', 'animaux marins', 'sable', 'plaie'],
    tique: ['morsure', 'tire-tique', 'plaie'],

    // Circonstancielles & Accouchement & Intox
    accouchement: ['enceinte', 'cordon', 'nouveau-ne', 'bebe', 'kit accouchement'],
    enceinte: ['accouchement', 'vaginale', 'cote', 'thoraciques'],
    malinas: ['accouchement', 'contractions', 'enceinte'],
    bebe: ['nouveau-ne', 'nourrisson', 'accouchement', 'normes', 'pediatrie'],
    enfant: ['nourrisson', 'pediatrie', 'normes', '15:2', 'bavu'],
    nourrisson: ['bebe', 'pediatrie', 'normes', '15:2', 'neutre'],
    normes: ['constantes', 'age', 'fr', 'fc', 'pas', 'tension', 'pouls', 'pediatrie'],
    constantes: ['normes', 'age', 'fr', 'fc', 'pas', 'spo2', 'trc'],
    tension: ['pas', 'normes', 'circulatoire', 'choc'],
    pouls: ['fc', 'normes', 'circulatoire', 'radial', 'carotidien'],
    co: ['monoxyde', 'carbone', 'chaudiere', 'oxygene', '15 l/min', 'evacuer'],
    monoxyde: ['co', 'carbone', 'oxygene', 'evacuer'],
    gaz: ['fuite', 'securiser', 'co', 'monoxyde'],
    overdose: ['opiaces', 'opioides', 'naloxone', 'intoxications'],
    naloxone: ['opiaces', 'opioides', 'overdose', 'intoxications', 'rcp'],
    opiaces: ['opioides', 'naloxone', 'overdose', 'intoxications'],
    noyade: ['noye', 'eau', 'rcp', 'compressions', 'hypothermie'],
    plongee: ['oxygene', '15 l/min', 'eau plate', 'aspirine'],
    froid: ['hypothermie', 'gelures', 'rechauffer', 'avalanche'],
    hypothermie: ['froid', '3 chocs', 'rechauffer', 'gelures'],
    gelure: ['gelures', 'froid', '37', '39'],
    chaleur: ['canicule', 'insolation', 'coup de chaleur', 'crampe', 'hyperthermie'],
    canicule: ['chaleur', 'insolation', 'coup de chaleur'],
    foudre: ['orage', 'electrique', 'cercle'],
    electrisation: ['electrique', 'electrocution', 'courant'],
    crush: ['ecrasement', 'compression'],
    electrique: ['electrocution', 'courant', 'cable', 'brulure', 'securiser'],
    explosion: ['blast', 'novi', 'primaire'],
    blast: ['explosion', 'onde de choc'],
    pendaison: ['strangulation', 'lien', 'rachis'],
    suspension: ['harnais', 'horizontalite'],
    ecrasement: ['compression', '4h', 'garrot'],
    novi: ['nombreuses victimes', 'triage', 'reperage', 'noir', 'rouge', 'jaune', 'vert', 'prv'],
    triage: ['novi', 'nombreuses victimes', 'reperage'],
    surveillance: ['5 min', '10 à 15 min', 'transporter', 'evacuation', 'debriefing'],

    // Matériel / Inventaire Mon Centre
    vsav: ['sac o2', 'pharmacie', 'inventaire', 'lot o2', 'mon centre'],
    inventaire: ['sac o2', 'lot o2', 'pharmacie', 'mon centre'],
    fpt: ['lot o2', 'b2', 'bavu', 'mon centre'],
    guedel: ['canule', 'sac o2', 'pharmacie', 'ventilation'],
    bavu: ['masque', 't4', 't5', 't6', 'filtre', 'reservoir', 'sac o2', 'rcp'],
    aspi: ['aspirateur', 'lcsu', 'vvac', 'v-vac', 'sonde', 'ch10', 'ch14', 'ch18', 'aspiration'],
    lcsu: ['bocal', 'aspirateur', 'aspiration'],
    propaq: ['ecg', 'electrodes', 'monitoring'],
    thermoscan: ['thermometre', 'protections', 'piles', 'lr06'],
    jesco: ['ciseaux', 'divers-kits'],
    dasri: ['collecteur', 'aiguille', 'sacs', 'cartons', 'dechets'],
    piles: ['cr2032', 'lr06', 'aa', 'biomedicaux'],
  };

  // Outils indexés pour l'autocomplétion globale
  const TOOL_INDEX = [
    {
      id: 'normes',
      title: 'Normes de Constantes par Âge',
      subtitle: 'Adulte · Enfant · Nourrisson · Nouveau-né (FR, FC, PAS, RCP)',
      keywords: ['normes', 'age', 'constantes', 'fr', 'fc', 'pas', 'tension', 'pouls', 'pediatrie', 'adulte', 'enfant', 'nourrisson', 'nouveau-ne', 'bebe', 'ventilation'],
    },
    {
      id: 'cpr',
      title: 'Métronome & Chrono RCP (2 min)',
      subtitle: 'Cadence 100–120/min · 30:2 / 15:2 / 3:1 · Alerte relais & DAE',
      keywords: ['rcp', 'acr', 'metronome', 'chrono', 'massage', 'cardiaque', 'dae', 'choc', 'relais', 'naloxone', '30:2', '15:2', '3:1'],
    },
    {
      id: 'glasgow',
      title: 'Score EVDA & Glasgow',
      subtitle: 'Évaluation neurologique Y · V · M (/15) et EVDA',
      keywords: ['glasgow', 'gcs', 'evda', 'neuro', 'conscience', 'coma', 'yeux', 'verbal', 'moteur', 'tc', 'trauma cranien'],
    },
    {
      id: 'o2',
      title: 'Calculateur Autonomie Bouteille O₂ & Débits',
      subtitle: '2 · 5 · 11 · 15 L · Cibles 94–98% / IRC 89–94%',
      keywords: ['o2', 'oxygene', 'autonomie', 'bouteille', 'b5', 'b15', 'b2', 'pression', 'bar', 'debit', 'mhc', 'lunettes', 'masque', 'irc', 'bpco'],
    },
    {
      id: 'accouchement',
      title: 'Accouchement — Éléments à recueillir',
      subtitle: 'Signes d’accouchement imminent et liste à transmettre au médecin',
      keywords: ['malinas', 'accouchement', 'enceinte', 'contractions', 'bebe', 'perte des eaux', 'maternite', 'imminent'],
    },
    {
      id: 'wallace',
      title: 'Règle de Wallace — Surface Brûlée (%)',
      subtitle: 'Calcul interactif adulte + paumes 1 % (enfant / petites surfaces)',
      keywords: ['wallace', 'brulure', 'surface', 'pourcentage', 'scb', 'enfant', 'nourrisson', 'paume', 'main', 'thermique'],
    },
    {
      id: 'ecg',
      title: 'ECG : placer les électrodes',
      subtitle: 'Couleurs, membres, thorax C1 à C6, tracé parasité',
      keywords: ['ecg', 'electrocardiogramme', 'electrode', 'electrodes', 'derivations', 'precordiales', 'thorax', 'couleurs', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    },
  ];

  // Mots d'urgence dont la bonne cible doit toujours sortir en premier
  const DIRECT_TARGETS = {
    garrot: 'logi-03',
    naloxone: 'logi-13:sub:1',
    rachis: 'logi-11',
    convulsion: 'logi-12:sub:1',
    'arret cardiaque': 'logi-05',
  };

  const POPULAR_SUGGESTIONS = [
    { label: 'ACR / RCP', query: 'acr' },
    { label: 'Garrot / Hémorragie', query: 'garrot' },
    { label: 'O₂ / BPCO', query: 'o2' },
    { label: 'AVC / FAST', query: 'avc' },
    { label: 'Hypoglycémie', query: 'hypo' },
    { label: 'Brûlure / Wallace', query: 'brulure' },
    { label: 'Accouchement', query: 'accouchement' },
    { label: 'Sac O₂ (VSAV)', query: 'sac o2' },
  ];

  function normalize(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’\-_/]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Distance de Levenshtein bornée (ultra rapide pour tolérance aux fautes de frappe)
  function levenshtein(a, b, maxDist) {
    if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
    if (a === b) return 0;
    const prev = new Array(b.length + 1);
    const curr = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      curr[0] = i;
      let rowMin = curr[0];
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (curr[j] < rowMin) rowMin = curr[j];
      }
      if (rowMin > maxDist) return maxDist + 1;
      for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
    }
    return prev[b.length];
  }

  // Score d'un mot de recherche contre un texte normalisé (exact > préfixe mot > sous-chaîne > fuzzy)
  function scoreWordAgainstText(word, normText, textWords) {
    if (!word) return 0;
    if (normText === word) return 100;
    for (let i = 0; i < textWords.length; i++) {
      const tw = textWords[i];
      if (tw === word) return 90;
      if (tw.startsWith(word)) return 75;
    }
    if (word.length >= 2 && normText.includes(word)) return 55;

    // Fuzzy tolerance (1 faute dès 4 lettres, 2 fautes dès 7 lettres)
    if (word.length >= 4) {
      const maxD = word.length >= 7 ? 2 : 1;
      let best = 0;
      for (let i = 0; i < textWords.length; i++) {
        const tw = textWords[i];
        if (tw.length < 3) continue;
        // Compare either full word or prefix of target word
        const dFull = levenshtein(word, tw, maxD);
        if (dFull <= maxD) {
          const sc = dFull === 1 ? 45 : 30;
          if (sc > best) best = sc;
        } else if (tw.length > word.length + 1) {
          const dPref = levenshtein(word, tw.slice(0, word.length), 1);
          if (dPref <= 1 && 38 > best) best = 38;
        }
      }
      return best;
    }
    return 0;
  }

  // Étend les mots de la requête avec les synonymes exacts ou préfixes (ex. "hemor" -> synonymes de "hemorragie")
  function expandWordWithSynonyms(word) {
    const expansions = new Set([word]);
    Object.keys(SYNONYMS).forEach((key) => {
      const match =
        key === word ||
        (word.length >= 3 && key.startsWith(word)) ||
        (word.length >= 4 && levenshtein(word, key, word.length >= 7 ? 2 : 1) <= (word.length >= 7 ? 2 : 1));
      if (match) {
        expansions.add(key);
        SYNONYMS[key].forEach((syn) => expansions.add(normalize(syn)));
      }
    });
    return Array.from(expansions);
  }

  function scoreTarget(queryWords, fields) {
    // fields: [{ text, weight }]
    const prepared = fields.map((f) => {
      const nt = normalize(f.text);
      return { nt, words: nt ? nt.split(' ') : [], weight: f.weight };
    });

    let totalScore = 0;
    for (let i = 0; i < queryWords.length; i++) {
      const w = queryWords[i];
      let wordBest = 0;

      // Direct match first
      for (let j = 0; j < prepared.length; j++) {
        const p = prepared[j];
        if (!p.nt) continue;
        const s = scoreWordAgainstText(w, p.nt, p.words) * p.weight;
        if (s > wordBest) wordBest = s;
      }

      // Synonym expansion (slightly lower weight than direct hit so exact matches always win)
      if (wordBest < 60) {
        const syns = expandWordWithSynonyms(w);
        for (let k = 0; k < syns.length; k++) {
          const syn = syns[k];
          if (syn === w) continue;
          const synTokens = syn.split(' ');
          for (let j = 0; j < prepared.length; j++) {
            const p = prepared[j];
            if (!p.nt) continue;
            const allPresent = synTokens.every((st) => scoreWordAgainstText(st, p.nt, p.words) >= 55);
            if (allPresent) {
              const s = 58 * p.weight;
              if (s > wordBest) wordBest = s;
            }
          }
        }
      }

      if (wordBest === 0) return 0; // Tous les mots de la requête doivent matcher (AND logique)
      totalScore += wordBest;
    }

    return Math.round(totalScore / queryWords.length);
  }

  // Surlignage propre (<mark>) sur texte échappé
  function highlightMatch(rawText, query) {
    const safe = escapeHtml(rawText);
    const normQ = normalize(query);
    if (!normQ) return safe;
    const words = normQ.split(' ').filter((w) => w.length >= 2);
    if (!words.length) return safe;

    // Construit une regex accent-tolérante pour chaque mot
    const accentMap = {
      a: '[aàâä]',
      e: '[eéèêë]',
      i: '[iîï]',
      o: '[oôö]',
      u: '[uùûü]',
      c: '[cç]',
      y: '[yÿ]',
    };
    const patterns = words.map((w) =>
      w
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .split('')
        .map((ch) => accentMap[ch] || ch)
        .join('')
    );
    try {
      const rx = new RegExp(`(${patterns.join('|')})`, 'gi');
      return safe.replace(rx, '<mark class="ac-mark">$1</mark>');
    } catch (_) {
      return safe;
    }
  }

  // Extrait un court contexte autour du mot trouvé dans les étapes
  function findSnippet(protocol, queryWords) {
    const lines = [
      ...(protocol.steps || []).flatMap((s) => s.details || []),
      ...(protocol.redFlags || []),
    ];
    for (let i = 0; i < lines.length; i++) {
      const normLine = normalize(lines[i]);
      if (queryWords.some((w) => w.length >= 2 && normLine.includes(w))) {
        const txt = lines[i];
        return txt.length > 110 ? txt.slice(0, 108) + '…' : txt;
      }
    }
    return protocol.summary || '';
  }

  // Charge les inventaires Mon Centre (sauvegardés ou par défaut)
  function getCentreInventories() {
    try {
      const raw = localStorage.getItem('suap_terrain_centre_vsav_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.inventories) return parsed.inventories;
      }
    } catch (_) {}
    return (window.SUAP.INVENTAIRE_VSAV_DEFAULT && window.SUAP.INVENTAIRE_VSAV_DEFAULT.inventories) || {};
  }

  // Recherche globale multi-sources (Fiches réflexes + Sous-fiches + Outils + Inventaire Mon Centre)
  function searchAll(rawQuery, maxResults) {
    const limit = maxResults || 12;
    const normQ = normalize(rawQuery);
    if (!normQ) return [];
    const queryWords = normQ.split(' ').filter(Boolean);
    if (!queryWords.length) return [];

    const results = [];

    // 1. Fiches réflexes (00 à 14) + Sous-fiches précises
    (window.SUAP.PROTOCOLS || []).forEach((p) => {
      const mainScore = scoreTarget(queryWords, [
        { text: `${p.code} fiche ${p.number} ${p.number}`, weight: 1.4 },
        { text: `${p.title} ${p.shortTitle}`, weight: 1.35 },
        { text: (p.keywords || []).join(' '), weight: 1.2 },
        { text: p.summary || '', weight: 0.95 },
        { text: (p.steps || []).map((s) => `${s.title} ${(s.details || []).join(' ')}`).join(' '), weight: 0.7 },
      ]);

      if (mainScore > 0) {
        results.push({
          type: 'fiche',
          id: p.id,
          score: mainScore + (p.urgency === 'critique' ? 4 : 0),
          badge: `Fiche ${p.number}`,
          badgeTone: p.urgency === 'critique' ? 'danger' : p.urgency === 'urgent' ? 'warning' : 'info',
          title: p.title,
          subtitle: findSnippet(p, queryWords),
          protocolId: p.id,
        });
      }

      // Sous-fiches (ex: Morsure de serpent, Plongée, AVC, Hypoglycémie, NOIR/ROUGE...)
      (p.subCards || []).forEach((sc, idx) => {
        const scScore = scoreTarget(queryWords, [
          { text: sc.title, weight: 1.45 },
          { text: (sc.bullets || []).join(' '), weight: 0.9 },
          { text: `${p.title} ${(p.keywords || []).join(' ')}`, weight: 0.55 },
        ]);
        if (scScore >= 52) {
          results.push({
            type: 'subcard',
            id: `${p.id}:sub:${idx}`,
            score: scScore + 3,
            badge: `Fiche ${p.number} · Cas précis`,
            badgeTone: sc.tone === 'danger' ? 'danger' : 'warning',
            title: sc.title,
            subtitle: (sc.bullets && sc.bullets[0]) || p.title,
            protocolId: p.id,
            subCardIndex: idx,
          });
        }
      });
    });

    // 2. Outils & Calculateurs
    TOOL_INDEX.forEach((t) => {
      const sc = scoreTarget(queryWords, [
        { text: t.title, weight: 1.4 },
        { text: t.keywords.join(' '), weight: 1.25 },
        { text: t.subtitle, weight: 0.9 },
      ]);
      if (sc >= 45) {
        results.push({
          type: 'tool',
          id: `tool:${t.id}`,
          score: sc + 2,
          badge: 'Outil / Score',
          badgeTone: 'info',
          title: t.title,
          subtitle: t.subtitle,
          toolId: t.id,
        });
      }
    });

    // 3. Matériel Mon Centre (Sac O2, Lot O2 FPT, Pharmacie / VSAV)
    const invMap = getCentreInventories();
    Object.keys(invMap).forEach((invKey) => {
      const inv = invMap[invKey];
      const invLabelClean = String(inv.label || invKey).replace(/^[^\wÀ-ÿ]+\s*/, '');
      (inv.zones || []).forEach((z) => {
        (z.items || []).forEach((it) => {
          const sc = scoreTarget(queryWords, [
            { text: it.name, weight: 1.35 },
            { text: `${z.name} ${invLabelClean}`, weight: 0.95 },
            { text: it.note || '', weight: 0.8 },
          ]);
          if (sc >= 55) {
            results.push({
              type: 'materiel',
              id: `mat:${invKey}:${it.id}`,
              score: sc - 4, // Légèrement après les fiches vitales à score égal
              badge: invLabelClean,
              badgeTone: 'success',
              title: `${it.name} (${it.qty})`,
              subtitle: `Emplacement : ${z.name}${it.note ? ' · ' + it.note : ''}`,
              invId: invKey,
              itemQuery: it.name,
            });
          }
        });
      });
    });

    const directKey = Object.keys(DIRECT_TARGETS).find((k) => normQ.length >= 4 && k.startsWith(normQ));
    const directId = directKey && DIRECT_TARGETS[directKey];
    results.sort((a, b) => (b.id === directId) - (a.id === directId) || b.score - a.score);
    return results.slice(0, limit);
  }

  // Filtre intelligent pour la liste principale des fiches (tolérant aux fautes + synonymes)
  function filterProtocols(rawQuery, category) {
    const normQ = normalize(rawQuery);
    const list = (window.SUAP.PROTOCOLS || []).filter(
      (p) => category === 'all' || p.category === category
    );
    if (!normQ) return list;
    const queryWords = normQ.split(' ').filter(Boolean);
    return list
      .map((p) => {
        const sc = scoreTarget(queryWords, [
          { text: `${p.code} fiche ${p.number} ${p.number}`, weight: 1.4 },
          { text: `${p.title} ${p.shortTitle}`, weight: 1.35 },
          { text: (p.keywords || []).join(' '), weight: 1.2 },
          { text: p.summary || '', weight: 0.95 },
          {
            text: [
              ...(p.steps || []).flatMap((s) => [s.title, ...(s.details || [])]),
              ...(p.subCards || []).flatMap((c) => [c.title, ...(c.bullets || [])]),
            ].join(' '),
            weight: 0.75,
          },
        ]);
        return { p, sc };
      })
      .filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc)
      .map((x) => x.p);
  }

  // Historique des recherches récentes
  function getHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(0, 6) : [];
    } catch (_) {
      return [];
    }
  }

  function addToHistory(term) {
    const clean = String(term || '').trim();
    if (clean.length < 2) return;
    try {
      const prev = getHistory().filter((x) => normalize(x) !== normalize(clean));
      prev.unshift(clean);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(prev.slice(0, 6)));
    } catch (_) {}
  }

  function clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (_) {}
  }

  window.SUAP.SearchEngine = {
    normalize,
    levenshtein,
    highlightMatch,
    searchAll,
    filterProtocols,
    getHistory,
    addToHistory,
    clearHistory,
    POPULAR_SUGGESTIONS,
  };
})();
