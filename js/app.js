window.SUAP = window.SUAP || {};

(function () {
  const THEME_KEY = 'suap_terrain_theme_v2';
  let activeTab = 'fiches';
  let deferredInstallPrompt = null;
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function applyTheme(mode) {
    const isDay = mode === 'day';
    document.documentElement.classList.toggle('day-mode', isDay);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = isDay ? '🌙' : '☀️';
      btn.title = isDay ? 'Passer en mode Nuit VSAV (sombre)' : 'Passer en mode Jour Soleil (clair)';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDay ? '#f1f5f9' : '#070A12');
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (_) {}
  }

  // Pose une question au service worker ; répond false en cas d'échec ou de silence
  function askServiceWorker(worker, message, timeoutMs) {
    return new Promise((resolve) => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => resolve(false), timeoutMs);
      channel.port1.onmessage = (e) => {
        clearTimeout(timer);
        resolve(e.data === true);
      };
      worker.postMessage(message, [channel.port2]);
    });
  }

  async function isOfflineReady() {
    if (!('serviceWorker' in navigator)) return false;
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg || !reg.active) return false;
      return await askServiceWorker(reg.active, 'OFFLINE_STATUS', 3000);
    } catch (_) {
      return false;
    }
  }

  async function updateOnlineStatus() {
    const pill = document.getElementById('offline-pill');
    const text = document.getElementById('offline-text');
    if (!pill || !text) return;
    const ready = await isOfflineReady();
    pill.classList.toggle('offline', !ready || !navigator.onLine);
    if (!ready) {
      text.textContent = 'Non prêt';
      pill.title = "L'application n'est pas encore entièrement enregistrée sur ce téléphone";
    } else {
      text.textContent = navigator.onLine ? 'Hors-ligne prêt' : 'Mode hors-ligne';
      pill.title = 'Application entièrement enregistrée sur ce téléphone';
    }
  }

  function updatePagesStatus(done, total) {
    const el = document.getElementById('pages-status');
    if (el) el.textContent = `📖 Pages officielles consultables hors ligne : ${done} / ${total}`;
  }

  function switchTab(tabId, subTarget) {
    // L'ECG est cherché et lié comme un outil, mais il a son propre onglet
    if (tabId === 'outils' && subTarget === 'ecg') tabId = 'ecg';
    activeTab = tabId;
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabId);
    });

    if (tabId === 'outils' && subTarget) {
      window.SUAP.OutilsModule.setActiveTool(subTarget);
    } else if (tabId === 'centre' && subTarget && typeof subTarget === 'object') {
      window.SUAP.CentreModule.openWithSearch(subTarget.invId, subTarget.query);
    }

    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderActiveTab() {
    const main = document.getElementById('app-main');
    if (!main) return;
    if (activeTab === 'fiches') window.SUAP.FichesModule.render(main);
    else if (activeTab === 'bilans82') window.SUAP.BilansSdis82Module.render(main);
    else if (activeTab === 'outils') window.SUAP.OutilsModule.render(main);
    else if (activeTab === 'ecg') window.SUAP.EcgModule.render(main);
    else if (activeTab === 'centre') window.SUAP.CentreModule.render(main);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {});
  }

  // Attend la fin d'installation d'une nouvelle version : true si elle est active
  function waitForActivation(worker, timeoutMs) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), timeoutMs);
      const check = () => {
        if (worker.state !== 'activated' && worker.state !== 'redundant') return;
        clearTimeout(timer);
        resolve(worker.state === 'activated');
      };
      worker.addEventListener('statechange', check);
      check();
    });
  }

  // La copie hors-ligne n'est jamais effacée ici : elle n'est remplacée
  // qu'une fois tous les nouveaux fichiers téléchargés.
  async function forceAppUpdate() {
    if (!navigator.onLine) {
      showToast('Mode hors-ligne : impossible de vérifier les mises à jour');
      return;
    }
    if (!('serviceWorker' in navigator)) {
      window.location.reload();
      return;
    }
    const btn = document.getElementById('refresh-app-btn');
    if (btn) btn.disabled = true;
    showToast('🔄 Téléchargement de la mise à jour...');
    let ok = false;
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      await reg.update();
      const incoming = reg.installing || reg.waiting;
      if (incoming) ok = await waitForActivation(incoming, 30000);
      else if (reg.active) ok = await askServiceWorker(reg.active, 'REFRESH_ASSETS', 30000);
    } catch (_) {}
    if (ok) {
      window.location.reload();
      return;
    }
    if (btn) btn.disabled = false;
    showToast('Mise à jour impossible : réseau instable, version actuelle conservée');
    updateOnlineStatus();
  }

  function init() {
    // Theme init (default: light day mode)
    let savedTheme = 'day';
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || 'day';
    } catch (_) {}
    applyTheme(savedTheme);

    const refreshBtn = document.getElementById('refresh-app-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', forceAppUpdate);
    }

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isDay = document.documentElement.classList.contains('day-mode');
        applyTheme(isDay ? 'night' : 'day');
        showToast(isDay ? '🌙 Mode Nuit VSAV activé' : '☀️ Mode Jour Soleil activé');
      });
    }

    // Bottom navigation
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    // Escape closes active modal (Fiches or Mon Centre PDF modal)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (window.SUAP.FichesModule && window.SUAP.FichesModule.closeModal) {
          window.SUAP.FichesModule.closeModal(false);
        }
        if (window.SUAP.CentreModule && window.SUAP.CentreModule.closePrintModal) {
          window.SUAP.CentreModule.closePrintModal(false);
        }
      }
    });

    // Online / offline listeners
    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    if ('serviceWorker' in navigator) {
      // Nouvelle copie installée : le voyant passe au vert sans recharger la page
      navigator.serviceWorker.addEventListener('controllerchange', updateOnlineStatus);
      navigator.serviceWorker.ready.then(() => {
        updateOnlineStatus();
        window.SUAP.CapturesModule.downloadMissingPages(updatePagesStatus).catch(() => {});
      });
    }

    // PWA install button
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const installBtn = document.getElementById('install-btn');
      if (installBtn) {
        installBtn.style.display = 'inline-flex';
        installBtn.onclick = async () => {
          if (!deferredInstallPrompt) return;
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          installBtn.style.display = 'none';
        };
      }
    });

    registerServiceWorker();
    renderActiveTab();
  }

  window.SUAP.App = {
    switchTab,
    showToast,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
