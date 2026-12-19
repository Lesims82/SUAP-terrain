window.SUAP = window.SUAP || {};

(function () {
  const THEME_KEY = 'suap_terrain_theme_v1';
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

  function updateOnlineStatus() {
    const pill = document.getElementById('offline-pill');
    const text = document.getElementById('offline-text');
    if (!pill || !text) return;
    if (navigator.onLine) {
      pill.classList.remove('offline');
      text.textContent = 'Hors-ligne prêt';
    } else {
      pill.classList.add('offline');
      text.textContent = 'Mode hors-ligne';
    }
  }

  function switchTab(tabId, subTarget) {
    activeTab = tabId;
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabId);
    });

    if (tabId === 'outils' && subTarget) {
      window.SUAP.OutilsModule.setActiveTool(subTarget);
    }

    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderActiveTab() {
    const main = document.getElementById('app-main');
    if (!main) return;
    if (activeTab === 'fiches') window.SUAP.FichesModule.render(main);
    else if (activeTab === 'outils') window.SUAP.OutilsModule.render(main);
    else if (activeTab === 'bilan') window.SUAP.BilanModule.render(main);
    else if (activeTab === 'sdis') window.SUAP.SdisModule.render(main);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  function init() {
    // Theme init (default: dark night mode for VSAV)
    let savedTheme = 'night';
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || 'night';
    } catch (_) {}
    applyTheme(savedTheme);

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

    // Escape closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.SUAP.FichesModule.closeModal();
      }
    });

    // Online / offline listeners
    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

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
