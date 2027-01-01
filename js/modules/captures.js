window.SUAP = window.SUAP || {};

// Visionneuse des pages du référentiel, ouverte depuis chaque étape ou cas d'une fiche.
// Doit être chargé AVANT fiches.js : ses écouteurs passent en premier, pour que
// « retour » et Échap ferment la page officielle sans fermer la fiche dessous.
(function () {
  const PAGES_CACHE = 'suap-terrain-pages-2026-07-v1'; // même nom dans sw.js
  const PARALLEL_DOWNLOADS = 4;

  const TYPE_SUFFIX = { PR: ' (conduite à tenir)', FT: ' (technique)', AC: ' (connaissances)' };

  let pages = [];
  let index = 0;
  let zoomed = false;
  let isOpen = false;
  let closing = false;
  let hasPushedHistory = false;
  let previousFocus = null;

  function getRoot() {
    let root = document.getElementById('capture-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'capture-root';
      document.body.appendChild(root);
    }
    return root;
  }

  function pageUrl(page) {
    return `./assets/referentiel/p${page}.webp`;
  }

  function pageTitle(page) {
    return window.SUAP.CAPTURES.titles[page] || 'Référentiel PSE';
  }

  function pagesFor(protocolId, kind, idx) {
    const entry = window.SUAP.CAPTURES.byProtocol[protocolId];
    return (entry && entry[kind] && entry[kind][idx]) || [];
  }

  function buttonHtml(protocolId, kind, idx) {
    const list = pagesFor(protocolId, kind, idx);
    if (!list.length) return '';
    const label = list.length === 1 ? `Page officielle ${list[0]}` : `${list.length} pages officielles`;
    return `<button type="button" class="capture-btn" data-capture="${protocolId}:${kind}:${idx}">📖 ${label}</button>`;
  }

  function bind(container) {
    container.querySelectorAll('[data-capture]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const [protocolId, kind, idx] = btn.getAttribute('data-capture').split(':');
        open(pagesFor(protocolId, kind, Number(idx)));
      });
    });
  }

  // Fiches officielles sur lesquelles s'appuie une fiche réflexe, d'après les pages liées
  function sourcesFor(protocolId) {
    const entry = window.SUAP.CAPTURES.byProtocol[protocolId] || {};
    const linked = new Set([...Object.values(entry.steps || []), ...Object.values(entry.subs || [])].flat());
    return window.SUAP.OFFICIAL_FICHES.filter((f) => f.code && f.text.some((_, i) => linked.has(f.from + i)));
  }

  // Document entier, ouvert au sommaire
  function openAll() {
    const all = Object.keys(window.SUAP.CAPTURES.titles).map(Number);
    open(all, all.indexOf(3));
  }

  // Au-delà, une rangée de boutons par page devient inutilisable : liste par chapitre
  const MAX_TABS = 40;

  function fichePickerHtml() {
    const fiches = window.SUAP.OFFICIAL_FICHES;
    const option = (f) => `<option value="${f.from}">${f.from} · ${f.title}${TYPE_SUFFIX[f.code.slice(2, 4)] || ''}</option>`;
    const chapters = window.SUAP.OFFICIAL_CHAPTERS.map((c, i, list) => {
      const end = list[i + 1] ? list[i + 1].page : Infinity;
      const inside = fiches.filter((f) => f.from > c.page && f.from < end);
      return `<optgroup label="${i + 1}. ${c.title}"><option value="${c.page}">${c.page} · Début du chapitre</option>${inside.map(option).join('')}</optgroup>`;
    });
    const before = fiches.filter((f) => f.from < window.SUAP.OFFICIAL_CHAPTERS[0].page);
    return `<select id="capture-picker" class="select" aria-label="Aller à une fiche"><option value="1">1 · Couverture</option>${before.map(option).join('')}${chapters.join('')}<option value="389">389 · Quatrième de couverture</option></select>`;
  }

  function open(list, startIndex) {
    if (!list.length || isOpen) return;
    pages = list;
    index = startIndex || 0;
    zoomed = false;
    isOpen = true;
    closing = false;
    previousFocus = document.activeElement;
    try {
      history.pushState({ suapCapture: true }, '');
      hasPushedHistory = true;
    } catch (_) {
      hasPushedHistory = false;
    }
    renderViewer();
  }

  // La fermeture passe par l'historique : le bouton ✕ et le « retour » du téléphone
  // suivent ainsi le même chemin.
  function close() {
    if (!isOpen || closing) return;
    if (hasPushedHistory) {
      closing = true;
      history.back();
    } else {
      removeViewer();
    }
  }

  function removeViewer() {
    isOpen = false;
    closing = false;
    hasPushedHistory = false;
    getRoot().innerHTML = '';
    if (previousFocus && document.body.contains(previousFocus)) {
      previousFocus.focus({ preventScroll: true });
    }
  }

  function goTo(nextIndex) {
    if (nextIndex < 0 || nextIndex >= pages.length) return;
    index = nextIndex;
    zoomed = false;
    showPage();
  }

  function renderViewer() {
    const root = getRoot();
    root.innerHTML = `
      <div class="capture-viewer" role="dialog" aria-modal="true" aria-labelledby="capture-title">
        <div class="capture-head">
          <div style="min-width:0;">
            <div class="protocol-code">Référentiel PSE juillet 2026 · page <span id="capture-page"></span></div>
            <h2 id="capture-title" class="capture-title"></h2>
          </div>
          <button type="button" class="close-btn" id="capture-close" aria-label="Fermer la page officielle">✕</button>
        </div>
        <div class="capture-tabs" ${pages.length > 1 ? '' : 'style="display:none;"'}>
          ${pages.length > MAX_TABS ? fichePickerHtml() : pages
            .map((p, i) => `<button type="button" class="chip" data-capture-idx="${i}" aria-label="Page ${p}, ${pageTitle(p)}">${p}</button>`)
            .join('')}
        </div>
        <div class="capture-scroll" id="capture-scroll">
          <img id="capture-img" class="capture-img" alt="" />
          <p id="capture-error" class="capture-error" hidden>
            Cette page n’est pas encore enregistrée sur ce téléphone. Ouvre l’application avec du réseau pour la récupérer.
          </p>
        </div>
        <div class="capture-foot">
          <button type="button" class="btn btn-secondary" id="capture-prev">← Précédente</button>
          <button type="button" class="btn btn-secondary" id="capture-zoom"></button>
          <button type="button" class="btn btn-blue" id="capture-next">Suivante →</button>
        </div>
      </div>
    `;
    root.querySelector('#capture-close').addEventListener('click', close);
    root.querySelector('#capture-prev').addEventListener('click', () => goTo(index - 1));
    root.querySelector('#capture-next').addEventListener('click', () => goTo(index + 1));
    root.querySelector('#capture-zoom').addEventListener('click', () => toggleZoom());
    root.querySelectorAll('[data-capture-idx]').forEach((b) =>
      b.addEventListener('click', () => goTo(Number(b.getAttribute('data-capture-idx'))))
    );
    const picker = root.querySelector('#capture-picker');
    if (picker) picker.addEventListener('change', () => goTo(pages.indexOf(Number(picker.value))));
    const img = root.querySelector('#capture-img');
    img.addEventListener('click', (e) => toggleZoom(e));
    img.addEventListener('error', () => {
      img.hidden = true;
      root.querySelector('#capture-error').hidden = false;
    });
    showPage();
    root.querySelector('#capture-close').focus({ preventScroll: true });
  }

  function showPage() {
    const root = getRoot();
    const page = pages[index];
    const img = root.querySelector('#capture-img');
    root.querySelector('#capture-page').textContent = page;
    root.querySelector('#capture-title').textContent = pageTitle(page);
    root.querySelector('#capture-error').hidden = true;
    img.hidden = false;
    img.alt = `Page ${page} du référentiel : ${pageTitle(page)}`;
    img.src = pageUrl(page);
    root.querySelector('#capture-prev').disabled = index === 0;
    root.querySelector('#capture-next').disabled = index === pages.length - 1;
    root.querySelectorAll('[data-capture-idx]').forEach((b, i) => {
      b.classList.toggle('active', i === index);
      if (i === index) b.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    const picker = root.querySelector('#capture-picker');
    if (picker) {
      // Fiche qui contient la page affichée
      picker.value = Array.from(picker.options)
        .map((o) => Number(o.value))
        .filter((from) => from <= page)
        .pop();
    }
    applyZoom();
    root.querySelector('#capture-scroll').scrollTo(0, 0);
  }

  function applyZoom() {
    const root = getRoot();
    root.querySelector('#capture-img').classList.toggle('zoomed', zoomed);
    root.querySelector('#capture-zoom').textContent = zoomed ? '🔍 Réduire' : '🔍 Agrandir';
  }

  // Un toucher sur l'image agrandit à l'endroit touché
  function toggleZoom(e) {
    const scroll = getRoot().querySelector('#capture-scroll');
    const img = getRoot().querySelector('#capture-img');
    const before = img.getBoundingClientRect();
    const fx = e ? (e.clientX - before.left) / before.width : 0;
    const fy = e ? (e.clientY - before.top) / before.height : scroll.scrollTop / (img.offsetHeight || 1);
    zoomed = !zoomed;
    applyZoom();
    scroll.scrollTo(
      e ? fx * img.offsetWidth - scroll.clientWidth / 2 : 0,
      e ? fy * img.offsetHeight - scroll.clientHeight / 2 : fy * img.offsetHeight
    );
  }

  window.addEventListener('popstate', (e) => {
    if (!isOpen) return;
    e.stopImmediatePropagation();
    removeViewer();
  });

  window.addEventListener(
    'keydown',
    (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        close();
      } else if (e.key === 'ArrowRight') {
        goTo(index + 1);
      } else if (e.key === 'ArrowLeft') {
        goTo(index - 1);
      }
    },
    true
  );

  // Enregistre les pages une par une, à part du cœur de l'application : une coupure
  // ne bloque rien, et les pages manquantes sont reprises à l'ouverture suivante.
  let download = null; // téléchargement en cours

  async function downloadMissingPages(onProgress) {
    if (!('caches' in window)) return;
    const current = new AbortController();
    download = current;
    const cache = await caches.open(PAGES_CACHE);
    const urls = Object.keys(window.SUAP.CAPTURES.titles).map((p) => new URL(pageUrl(p), document.baseURI).href);
    const savedUrls = new Set((await cache.keys()).map((r) => r.url));
    const missing = urls.filter((u) => !savedUrls.has(u));
    let done = urls.length - missing.length;
    onProgress(done, urls.length);
    if (!navigator.onLine) return;

    let failed = false;
    async function worker() {
      while (missing.length && !failed && !current.signal.aborted) {
        const url = missing.shift();
        try {
          const res = await fetch(url, { signal: current.signal });
          if (!res.ok) throw new Error(String(res.status));
          await cache.put(url, res);
          done += 1;
          onProgress(done, urls.length);
        } catch (_) {
          failed = true;
        }
      }
    }
    await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, worker));
  }

  // Tant que des pages se téléchargent, le navigateur ne peut pas mettre en service
  // une nouvelle version de l'appli : on s'arrête, la suite reprendra après.
  function pauseDownload() {
    if (download) download.abort();
  }

  window.SUAP.CapturesModule = { buttonHtml, bind, open, openAll, sourcesFor, TYPE_SUFFIX, downloadMissingPages, pauseDownload };
})();
