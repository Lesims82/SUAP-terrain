window.SUAP = window.SUAP || {};

// Onglet ECG. Source : Références techniques nationales PSE, fiche 04FT11, p. 92 à 94.
// Les deux schémas sont ceux de la p. 93, non modifiés.
// Seules les lignes `help` et le petit lexique sont des explications ajoutées : elles sont signalées à l'écran.
(function () {
  const COLORS = {
    rouge: { label: 'Rouge', bg: '#ff0000', fg: '#ffffff' },
    jaune: { label: 'Jaune', bg: '#ffff00', fg: '#000000' },
    vert: { label: 'Vert', bg: '#00a651', fg: '#ffffff' },
    brun: { label: 'Brun', bg: '#c55a11', fg: '#ffffff' },
    noir: { label: 'Noir', bg: '#000000', fg: '#ffffff' },
    violet: { label: 'Violet', bg: '#7030a0', fg: '#ffffff' },
  };
  const BREAST = 'Seins volumineux : relever le sein avec le dos de la main et placer l’électrode sous le sein, au plus près de la paroi thoracique.';

  // x, y : centre de la pastille sur le schéma, en %. Ordre : celui du tableau officiel.
  const SETS = {
    membres: {
      image: './assets/ecg/membres.webp',
      alt: 'Schéma officiel : position des électrodes des membres',
      ring: 17,
      items: [
        { code: 'R', color: 'rouge', x: 21, y: 48.4, place: 'Poignet droit', text: 'Membre supérieur droit : face antérieure de l’articulation du poignet.' },
        { code: 'N', color: 'noir', x: 40, y: 87.3, place: 'Cheville droite', text: 'Membre inférieur droit : face antérieure de l’articulation de la cheville.' },
        { code: 'J', color: 'jaune', x: 79.3, y: 48.4, place: 'Poignet gauche', text: 'Membre supérieur gauche : face antérieure de l’articulation du poignet.' },
        { code: 'V', color: 'vert', x: 60, y: 87.3, place: 'Cheville gauche', text: 'Membre inférieur gauche : face antérieure de l’articulation de la cheville.' },
      ],
    },
    thorax: {
      image: './assets/ecg/thorax.webp',
      alt: 'Schéma officiel : position des électrodes C1 à C6 sur le thorax',
      ring: 7.5,
      items: [
        { code: 'C1', color: 'rouge', x: 37.9, y: 52.9, place: '4e espace, à droite du sternum', text: 'Quatrième espace intercostal droit, au bord droit du sternum.', help: 'Entre la 4e et la 5e côte, collée au sternum, du côté droit de la victime.' },
        { code: 'C2', color: 'jaune', x: 49, y: 52.9, place: '4e espace, à gauche du sternum', text: 'Quatrième espace intercostal gauche, au bord gauche du sternum.', help: 'En face de C1, de l’autre côté du sternum.' },
        { code: 'C4', color: 'brun', x: 63.6, y: 61.8, place: '5e espace, à l’aplomb du milieu de la clavicule', text: 'Cinquième espace intercostal gauche sur la ligne médioclaviculaire.', help: 'Un espace plus bas que C2, à la verticale du milieu de la clavicule gauche. Elle se pose avant C3.', breast: true },
        { code: 'C3', color: 'vert', x: 56.9, y: 57.5, place: 'Milieu entre C2 et C4', text: 'Milieu de la ligne entre C2 et C4.', help: 'C2 et C4 sont déjà posées : mets C3 juste entre les deux.' },
        { code: 'C6', color: 'violet', x: 75.5, y: 55.6, place: 'Même niveau que C4, à l’aplomb de l’aisselle', text: 'Cinquième espace intercostal gauche sur la ligne médioaxillaire (même niveau que la C4).', help: 'À la verticale du milieu de l’aisselle gauche. Elle se pose avant C5.', breast: true },
        { code: 'C5', color: 'noir', x: 69.8, y: 59.1, place: 'Milieu entre C4 et C6', text: 'Milieu de la ligne entre C6 et C4.', help: 'C4 et C6 sont déjà posées : mets C5 juste entre les deux.', breast: true },
      ],
    },
  };

  const VIEWS = [
    { id: 'preparer', label: '1. Préparer' },
    { id: 'membres', label: '2. Membres' },
    { id: 'thorax', label: '3. Thorax' },
    { id: 'trace', label: '4. Tracé' },
  ];

  const state = { view: 'preparer', active: { membres: 0, thorax: 0 } };

  const list = (items) => `<ul class="ecg-list">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const card = (title, body) => `<section class="card ecg-card"><h3 class="ecg-h">${title}</h3>${body}</section>`;
  const pill = (item) => {
    const c = COLORS[item.color];
    return `<span class="ecg-pill" style="background:${c.bg}; color:${c.fg};">${item.code}</span>`;
  };

  function preparerHtml() {
    return (
      card('Avant de commencer', list([
        '<strong>Sur prescription</strong> d’un médecin présent ou du médecin régulateur.',
        'Appareil utilisé <strong>seulement par une personne formée et habilitée</strong>.',
        'Respecter les préconisations du fabricant de ton appareil.',
      ])) +
      card('Installer la victime', list([
        'L’installer confortablement, de préférence <strong>sur le dos</strong>.',
        'Écarter si possible les appareils électroniques (montre, portable, radio) et les objets métalliques pouvant la toucher.',
        'Lui demander de dénuder sa poitrine en respectant son intimité. Garder si possible le soutien-gorge.',
        'Raser si nécessaire les poils des zones où coller les électrodes.',
        'Vérifier que les câbles sont bien connectés.',
      ])) +
      card('Ordre de pose', '<p class="ecg-p">D’abord les <strong>4 électrodes des membres</strong>, puis les <strong>6 du thorax</strong>.</p>')
    );
  }

  function placementHtml(setId) {
    const set = SETS[setId];
    const active = state.active[setId];
    const item = set.items[active];
    const isThorax = setId === 'thorax';
    const c = COLORS[item.color];
    return `
      <section class="card ecg-card">
        <p class="ecg-p"><strong>Droite et gauche sont celles de la victime.</strong> Face à elle, sa gauche est à ta droite.</p>
        <div class="ecg-figure ${setId}">
          <img src="${set.image}" alt="${set.alt}" />
          ${set.items
            .map((it, i) => `<button type="button" class="ecg-spot ${i === active ? 'active' : ''}" data-ecg-item="${i}" aria-label="${it.code} ${COLORS[it.color].label} : ${it.place}" style="left:${it.x}%; top:${it.y}%; width:${set.ring}%;"></button>`)
            .join('')}
        </div>
        <div class="ecg-nav">
          <button type="button" class="btn btn-secondary" id="ecg-prev" ${active === 0 ? 'disabled' : ''}>← Avant</button>
          <button type="button" class="btn btn-primary" id="ecg-next">${active < set.items.length - 1 ? 'Suivante →' : isThorax ? 'Tracé →' : 'Thorax →'}</button>
        </div>
        <div class="ecg-current" aria-live="polite">
          <div class="ecg-current-head">
            ${pill(item)}
            <div>
              <div class="ecg-step">${active + 1} / ${set.items.length} · ${isThorax ? `${item.code} ` : ''}${c.label}</div>
              <div class="ecg-place">${item.place}</div>
            </div>
          </div>
          <p class="ecg-p">${item.text}</p>
          ${item.help ? `<p class="ecg-p ecg-help">💡 ${item.help}</p>` : ''}
          ${item.breast ? `<p class="ecg-p ecg-help">${BREAST}</p>` : ''}
        </div>
      </section>
      ${card(
        'Dans l’ordre du tableau officiel',
        `<div class="ecg-rows">${set.items
          .map((it, i) => `<button type="button" class="ecg-row ${i === active ? 'active' : ''}" data-ecg-item="${i}">${pill(it)}<span><strong>${COLORS[it.color].label}</strong> · ${it.place}</span></button>`)
          .join('')}</div>`
      )}
      <div class="ecg-warning">⚠️ <strong>Rouge, jaune, vert et noir existent en double</strong> : aux membres et au thorax. Les câbles du thorax sont les C1 à C6 : vérifie le marquage de ton appareil avant de brancher.</div>
      ${
        isThorax
          ? card('Les mots du schéma', list([
              '<strong>Sternum</strong> : l’os plat au milieu de la poitrine.',
              '<strong>Espace intercostal</strong> : le creux entre deux côtes. Le schéma les numérote de haut en bas : 4EID = 4e espace à droite, 4EIG = 4e à gauche.',
              '<strong>Ligne médioclaviculaire</strong> : la verticale qui descend du milieu de la clavicule.',
              '<strong>Ligne médioaxillaire</strong> (ou axillaire moyenne) : la verticale qui descend du milieu de l’aisselle.',
            ]) + '<p class="ecg-note">Ces définitions et les lignes 💡 sont des explications ajoutées, pas le texte officiel.</p>') +
            card('Avec une ceinture d’électrodes', list([
              'Brancher les câbles selon les couleurs ou les désignations.',
              'Humidifier les électrodes de la ceinture si besoin.',
              'Positionner la ceinture comme le préconise le constructeur, avec la participation de la victime.',
              'La bloquer avec les anses ou la sangle.',
              'Vérifier que toutes les électrodes touchent le corps.',
            ]))
          : card('Poignets ou chevilles impossibles', `
              <p class="ecg-p">Par exemple en cas d’amputation, ou si les tremblements persistent. Placer les électrodes à la racine des membres :</p>
              ${list(['<strong>Bras</strong> : au niveau de l’épaule.', '<strong>Jambe</strong> : au pli de l’aine.'])}
              <p class="ecg-p"><strong>Informer le médecin</strong> qui interprétera l’ECG de ce changement de position.</p>`)
      }
    `;
  }

  function traceHtml() {
    return (
      card('Enregistrer', list([
        'Brancher les câbles sur les électrodes correspondantes.',
        'Allumer l’appareil et vérifier qu’il est en <strong>mode ECG</strong>.',
        'Demander à la victime de <strong>ne pas parler, ne pas bouger et respirer calmement</strong>.',
        'Réaliser l’enregistrement.',
      ])) +
      card('Tracé parasité : vérifier', list([
        'Câbles bien connectés, à l’appareil et aux électrodes.',
        'Électrodes bien collées à la peau.',
        'Victime immobile.',
        '<strong>Moteur du véhicule arrêté</strong>.',
        'Aucun contact avec du métal (brancard, montant de lit).',
        'Lit électrique débranché.',
      ])) +
      card('La victime tremble', list([
        'Angoisse : la rassurer.',
        'Froid : la réchauffer avant l’enregistrement (couverture, chauffage).',
        'Tremblements persistants : électrodes des membres à la racine (épaule, pli de l’aine).',
      ])) +
      card('Transmettre', list([
        'La télétransmission se fait pendant l’intervention, selon ton appareil.',
        '<strong>L’interprétation revient au médecin.</strong>',
        'Un exemplaire peut être laissé à l’équipe qui prend la suite.',
      ])) +
      card('Après l’intervention', list([
        'Désinfecter les surfaces et les câbles, recharger l’appareil.',
        'Ranger soigneusement les câbles.',
        'Remplacer les électrodes utilisées.',
      ]))
    );
  }

  function render(container) {
    const { view } = state;
    const body = view === 'preparer' ? preparerHtml() : view === 'trace' ? traceHtml() : placementHtml(view);
    container.innerHTML = `
      <div class="ecg">
        <div class="section-label"><span>ECG 12 dérivations</span><span>Référentiel p. 92-94</span></div>
        <div class="ecg-tabs">
          ${VIEWS.map((v) => `<button type="button" class="ecg-tab ${v.id === view ? 'active' : ''}" data-ecg-view="${v.id}" aria-pressed="${v.id === view}">${v.label}</button>`).join('')}
        </div>
        ${body}
        <button type="button" class="capture-btn" id="ecg-official">📖 3 pages officielles</button>
      </div>
    `;

    const show = (next) => {
      state.view = next;
      render(container);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    container.querySelectorAll('[data-ecg-view]').forEach((b) =>
      b.addEventListener('click', () => show(b.getAttribute('data-ecg-view')))
    );
    container.querySelector('#ecg-official').addEventListener('click', () => {
      window.SUAP.CapturesModule.open([92, 93, 94], { preparer: 0, membres: 1, thorax: 1, trace: 2 }[view]);
    });
    if (!SETS[view]) return;

    const select = (index) => {
      state.active[view] = index;
      render(container);
    };
    container.querySelectorAll('[data-ecg-item]').forEach((b) =>
      b.addEventListener('click', () => {
        select(Number(b.getAttribute('data-ecg-item')));
        if (b.classList.contains('ecg-row')) window.scrollTo({ top: 0, behavior: 'instant' });
      })
    );
    container.querySelector('#ecg-prev').addEventListener('click', () => select(state.active[view] - 1));
    container.querySelector('#ecg-next').addEventListener('click', () => {
      if (state.active[view] < SETS[view].items.length - 1) select(state.active[view] + 1);
      else show(view === 'membres' ? 'thorax' : 'trace');
    });
  }

  window.SUAP.EcgModule = { render };
})();
