window.SUAP = window.SUAP || {};

// Onglet « Installer » : visible dans le navigateur, masqué dans l'appli installée.
(function () {
  // Fenêtre d'installation fournie par le navigateur (Android, ordinateur), absente sur iPhone
  let prompt = null;

  function isInstalled() {
    return (
      window.navigator.standalone === true ||
      ['standalone', 'fullscreen', 'minimal-ui'].some((m) => window.matchMedia(`(display-mode: ${m})`).matches)
    );
  }

  function isApple() {
    const ua = window.navigator.userAgent;
    return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1);
  }

  function showTab(visible) {
    document.querySelector('[data-tab="installer"]').hidden = !visible;
  }

  async function launchPrompt() {
    const event = prompt;
    if (!event) return;
    prompt = null; // le navigateur n'accepte chaque demande qu'une fois
    event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome !== 'accepted') refresh();
  }

  const steps = (items) => `<ol class="ecg-list">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;
  const card = (title, body) => `<section class="card ecg-card"><h3 class="ecg-h">${title}</h3>${body}</section>`;

  function render(container) {
    const apple = isApple();
    container.innerHTML = `
      <div class="ecg" id="install-page">
        <section class="card ecg-card">
          <div style="display:flex; align-items:center; gap:14px;">
            <img src="./assets/icon-192.png" alt="" style="width:64px; height:64px; border-radius:15px;" />
            <div>
              <h2 class="protocol-title">Installer SUAP Terrain</h2>
              <p class="ecg-p">Une icône sur ton écran d’accueil, l’appli en plein écran.</p>
            </div>
          </div>
          ${prompt ? '<button type="button" class="btn btn-primary btn-block" id="install-now">Installer maintenant</button>' : ''}
        </section>
        ${
          apple
            ? card('Sur iPhone ou iPad', steps([
                'Ouvre cette page dans <strong>Safari</strong>.',
                'Appuie sur <strong>Partager</strong> (le carré avec une flèche vers le haut).',
                'Choisis <strong>Sur l’écran d’accueil</strong>, puis <strong>Ajouter</strong>.',
              ]) + '<p class="ecg-p">Ton inventaire peut ne pas suivre dans l’appli installée : exporte d’abord ta sauvegarde dans <strong>Mon Centre</strong>, puis importe-la.</p>')
            : card(prompt ? 'Si le bouton ne marche pas' : 'Sur Android', steps([
                'Ouvre le menu <strong>⋮</strong> de ton navigateur.',
                'Choisis <strong>Installer l’application</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.',
                'Confirme.',
              ]) + '<p class="ecg-p">Pas dans le menu ? Ouvre le lien dans <strong>Chrome</strong> : depuis un message, la page s’ouvre parfois dans une fenêtre qui ne sait pas installer.</p>')
        }
        ${card('Déjà installée ?', '<p class="ecg-p">Ouvre-la depuis son icône. Cet onglet n’y apparaît pas.</p>')}
      </div>
    `;
    const now = container.querySelector('#install-now');
    if (now) now.addEventListener('click', launchPrompt);
  }

  function refresh() {
    if (document.getElementById('install-page')) render(document.getElementById('app-main'));
  }

  function init() {
    showTab(!isInstalled());
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      prompt = e;
      refresh();
    });
    window.addEventListener('appinstalled', () => {
      prompt = null;
      showTab(false);
      if (document.getElementById('install-page')) window.SUAP.App.switchTab('fiches');
      window.SUAP.App.showToast('✅ Appli installée : ouvre-la depuis ton écran d’accueil');
    });
  }

  window.SUAP.InstallModule = { init, render, launchPrompt };
})();
