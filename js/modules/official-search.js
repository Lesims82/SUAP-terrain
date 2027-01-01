window.SUAP = window.SUAP || {};

// Recherche dans le texte des fiches officielles (js/data/referentiel-pages.js).
// Chargé après search-engine.js.
(function () {
  const TYPES = {
    PR: { label: 'Conduite à tenir', bonus: 8 },
    FT: { label: 'Technique', bonus: 5 },
    AC: { label: 'Connaissances', bonus: 0 },
  };
  const OTHER_TYPE = { label: 'Document', bonus: 0 }; // préface et sommaire, sans code de fiche

  const STOPWORDS = new Set(
    'a au aux avec chez d dans de des du en et face l la le les ou par pour sans sur un une quoi faire que'.split(' ')
  );

  // Abréviations et mots de terrain -> termes employés dans le référentiel
  const ALIASES = {
    acr: ['arret cardiaque'],
    rcp: ['reanimation cardio pulmonaire', 'arret cardiaque', 'compressions thoraciques'],
    massage: ['compressions thoraciques'],
    dae: ['defibrillateur'],
    dsa: ['defibrillateur'],
    avc: ['accident vasculaire cerebral'],
    ait: ['accident vasculaire cerebral'],
    fast: ['accident vasculaire cerebral'],
    pls: ['position laterale de securite'],
    lva: ['liberation des voies aeriennes'],
    ova: ['obstruction des voies aeriennes'],
    etouffement: ['obstruction des voies aeriennes'],
    novi: ['nombreuses victimes'],
    triage: ['reperage'],
    o2: ['oxygene'],
    spo2: ['saturation pulsee'],
    ecg: ['electrocardiogramme'],
    tension: ['pression arterielle'],
    pa: ['pression arterielle'],
    nez: ['hemorragies exteriorisees'],
    vive: ['rascasses'],
    pouls: ['fonction circulatoire'],
    gcs: ['glasgow'],
    eva: ['mesure de la douleur'],
    bavu: ['insufflateur manuel'],
    guedel: ['canule oropharyngee'],
    aspi: ['aspiration'],
    mid: ['matelas a depression', 'matelas immobilisateur'],
    act: ['attelle cervico thoracique'],
    hypo: ['hypoglycem', 'hypothermie'],
    epipen: ['adrenaline'],
    aia: ['auto injecteur', 'adrenaline'],
    quincke: ['allergique', 'obstruction des voies aeriennes'],
    anaphylaxie: ['reaction allergique'],
    infarctus: ['douleur thoracique'],
    sca: ['douleur thoracique'],
    epilepsie: ['convulsive'],
    bpco: ['insuffisant respiratoire chronique'],
    irc: ['insuffisant respiratoire chronique'],
    overdose: ['opiaces'],
    naloxone: ['opiaces'],
    saignement: ['hemorragie'],
    epistaxis: ['hemorragies exteriorisees'],
    fracture: ['traumatisme des membres'],
    rachis: ['traumatisme du dos et du cou'],
    bebe: ['nouveau ne', 'nourrisson'],
    enceinte: ['accouchement'],
    malinas: ['accouchement'],
    electrocution: ['accident electrique'],
    noye: ['noyade'],
    ecrasement: ['compression de membre'],
    blast: ['explosion'],
    aes: ['accident d exposition'],
    suicide: ['suicidaire'],
    coquille: ['matelas a depression'],
  };

  let index = null;
  let vocabulary = null;

  // Même longueur que le texte d'origine : une position trouvée ici vaut aussi dans l'original
  function flatten(str) {
    return Array.from(String(str))
      .map((ch) => {
        const c = ch.normalize('NFD').charAt(0).toLowerCase();
        return /[a-z0-9œæ]/.test(c) ? c : ' ';
      })
      .join('');
  }

  function buildIndex() {
    index = (window.SUAP.OFFICIAL_FICHES || []).map((f) => ({
      fiche: f,
      title: ` ${flatten(f.title).replace(/\s+/g, ' ')} ${f.code.toLowerCase()} `,
      pages: f.text.map((t) => ` ${flatten(t)} `),
    }));
    vocabulary = new Set();
    index.forEach((e) => [e.title, ...e.pages].forEach((t) => t.split(/\s+/).forEach((w) => w.length > 3 && vocabulary.add(w))));
  }

  // Positions où le terme commence un mot. Trois lettres ou moins : mot entier, sinon « act » trouverait « action ».
  function findAll(text, term, allowPrefix) {
    const hits = [];
    const whole = term.length <= 3 && !allowPrefix;
    let i = text.indexOf(` ${term}`);
    while (i !== -1) {
      if (!whole || text[i + 1 + term.length] === ' ') hits.push(i);
      i = text.indexOf(` ${term}`, i + 1);
    }
    return hits;
  }

  function variantsOf(word) {
    const list = [{ term: word, alias: false }];
    if (word.includes('oe')) list.push({ term: word.replace(/oe/g, 'œ'), alias: false });
    if (word.length > 4 && /[sx]$/.test(word)) list.push({ term: word.slice(0, -1), alias: false });
    (ALIASES[word] || []).forEach((term) => list.push({ term, alias: true }));
    return list;
  }

  function existsSomewhere(variants) {
    return index.some((e) =>
      variants.some((v) => findAll(e.title, v.term, true).length || e.pages.some((p) => findAll(p, v.term).length))
    );
  }

  // Faute de frappe : mot le plus proche du référentiel, cherché seulement si rien ne correspond
  function correct(word) {
    if (word.length < 4) return null;
    const max = word.length >= 7 ? 2 : 1;
    let best = null;
    let bestDistance = max + 1;
    const consider = (w) => {
      const d = window.SUAP.SearchEngine.levenshtein(word, w, max);
      if (d < bestDistance) {
        best = w;
        bestDistance = d;
      }
    };
    Object.keys(ALIASES).forEach(consider);
    vocabulary.forEach(consider);
    return best;
  }

  function scoreTitle(title, variants) {
    let best = 0;
    variants.forEach((v) => {
      const hits = findAll(title, v.term, true);
      if (!hits.length) return;
      const whole = hits.some((i) => title[i + 1 + v.term.length] === ' ');
      const starts = hits[0] === 0;
      best = Math.max(best, (v.alias ? 85 : 95) + (whole ? 5 : 0) + (starts ? 5 : 0));
    });
    return best;
  }

  // Début de la fiche, sans répéter son titre
  function openingOf(fiche) {
    const text = fiche.text[0];
    return snippetAt(text.startsWith(fiche.title) ? text.slice(fiche.title.length + 1) : text, 0);
  }

  function snippetAt(text, position) {
    const at = Number.isFinite(position) ? Math.max(0, position - 1) : 0;
    let from = Math.max(0, at - 45);
    if (from > 0) from = text.indexOf(' ', from) + 1;
    let to = Math.min(text.length, at + 85);
    if (to < text.length) to = text.lastIndexOf(' ', to);
    return `${from > 0 ? '…' : ''}${text.slice(from, to)}${to < text.length ? '…' : ''}`;
  }

  function search(rawQuery, maxResults) {
    if (!index) buildIndex();
    const words = flatten(rawQuery)
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
    if (!words.length) return [];

    const groups = words.map((w) => {
      let variants = variantsOf(w);
      if (!existsSomewhere(variants)) {
        const fixed = correct(w);
        if (fixed) variants = variantsOf(fixed);
      }
      return variants;
    });
    const terms = groups.flat().map((v) => v.term);

    const results = [];
    index.forEach(({ fiche, title, pages }) => {
      const titleScores = groups.map((g) => scoreTitle(title, g));
      const allInTitle = titleScores.every(Boolean);
      let best = null;
      pages.forEach((text, i) => {
        let score = 0;
        let first = Infinity;
        for (let g = 0; g < groups.length; g++) {
          const hits = groups[g].flatMap((v) => findAll(text, v.term));
          if (hits.length) first = Math.min(first, ...hits);
          // Chaque mot cherché doit se trouver dans le titre ou sur cette page
          if (!hits.length && !titleScores[g]) return;
          score += Math.max(titleScores[g], hits.length ? 20 + Math.min(40, hits.length * 5) : 0);
        }
        if (!best || score > best.score) best = { score, page: i, first };
      });
      if (!best) return;
      // Titre trouvé : ouvrir la fiche à son début
      const page = allInTitle ? 0 : best.page;
      const type = TYPES[fiche.code.slice(2, 4)] || OTHER_TYPE;
      const last = fiche.from + pages.length - 1;
      results.push({
        type: 'official',
        id: `official:${fiche.from}`,
        score: best.score / groups.length + type.bonus,
        badge: type.label,
        badgeTone: 'info',
        title: fiche.title,
        meta: `p. ${fiche.from}${last > fiche.from ? `-${last}` : ''}${fiche.level ? ` · ${fiche.level}` : ''}`,
        subtitle: `p. ${fiche.from + page} : ${allInTitle ? openingOf(fiche) : snippetAt(fiche.text[page], best.first)}`,
        mark: terms.join(' '),
        pages: pages.map((_, i) => fiche.from + i),
        startIndex: page,
      });
    });
    results.sort((a, b) => b.score - a.score || a.pages[0] - b.pages[0]);
    return results.slice(0, maxResults || 8);
  }

  window.SUAP.OfficialSearch = { search };
})();
