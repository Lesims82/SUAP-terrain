window.SUAP = window.SUAP || {};

// Inventaire type VSAV — prêt à être remplacé par l'inventaire exact de ton centre !
window.SUAP.INVENTAIRE_VSAV_DEFAULT = {
  centreName: 'Mon Centre — VSAV 1',
  zones: [
    {
      id: 'zone-oxygene',
      name: 'Oxygénothérapie & Aspiration',
      items: [
        { id: 'o2-b15', name: 'Bouteille O₂ B15 (Cellule)', qty: '2', note: 'Pression > 100 bar' },
        { id: 'o2-b5', name: 'Bouteille O₂ B5 (Portable)', qty: '2', note: 'Pression > 100 bar' },
        { id: 'o2-mhc-ad', name: 'Masque Haute Concentration Adulte', qty: '3', note: '' },
        { id: 'o2-mhc-ped', name: 'Masque Haute Concentration Pédiatrique', qty: '2', note: '' },
        { id: 'o2-ms', name: 'Masques simples / Lunettes O₂', qty: '2', note: '' },
        { id: 'aspi', name: 'Aspirateur de mucosités + sondes', qty: '1', note: 'Batterie OK + test dépression' },
      ],
    },
    {
      id: 'zone-sac-ps',
      name: 'Sac Premier Secours & Réanimation',
      items: [
        { id: 'dae', name: 'Défibrillateur (DAE) + électrodes Ad/Péd', qty: '1', note: 'Témoin vert OK + péremption' },
        { id: 'bavu-ad', name: 'BAVU Adulte + filtre + masques', qty: '1', note: '' },
        { id: 'bavu-ped', name: 'BAVU Pédiatrique / Nouveau-né', qty: '1', note: '' },
        { id: 'garrot', name: 'Garrots tourniquets', qty: '2', note: 'Accessibles immédiatement' },
        { id: 'pcu', name: 'Pansements compressifs (PCU / CHUT)', qty: '3', note: '' },
        { id: 'gaze-sh', name: 'Gazes hémostatiques (SH)', qty: '2', note: '' },
        { id: 'canules', name: 'Canules oropharyngées (jeu complet)', qty: '1', note: '' },
      ],
    },
    {
      id: 'zone-bilan',
      name: 'Bilan & Surveillance',
      items: [
        { id: 'spo2', name: 'Oxymètre de pouls (SpO₂ / FC)', qty: '1', note: 'Piles OK' },
        { id: 'tensiometre', name: 'Tensiomètre (brassards Ad / Obèse / Enf)', qty: '1', note: '' },
        { id: 'gluco', name: 'Lecteur de glycémie + bandelettes + lancettes', qty: '1', note: 'Vérifier péremption bandelettes' },
        { id: 'thermo', name: 'Thermomètre + embouts', qty: '1', note: '' },
        { id: 'lampe', name: 'Lampe pupillaire', qty: '1', note: '' },
        { id: 'det-co', name: 'Détecteur CO', qty: '1', note: 'Testé et chargé' },
      ],
    },
    {
      id: 'zone-trauma',
      name: 'Traumatologie, Immobilisation & Brancardage',
      items: [
        { id: 'mid', name: 'Matelas Immobilisateur à Dépression (MID) + pompe', qty: '1', note: 'Test étanchéité' },
        { id: 'plan-dur', name: 'Plan dur + sangles araignée + cale-tête', qty: '1', note: '' },
        { id: 'cuillere', name: 'Brancard cuillère', qty: '1', note: '' },
        { id: 'colliers', name: 'Colliers cervicaux (Ad / Péd)', qty: '1 jeu', note: '' },
        { id: 'ceinture-pelv', name: 'Ceinture pelvienne', qty: '1', note: '' },
        { id: 'attelles', name: 'Jeu d’attelles à dépression / modulables', qty: '1', note: '' },
        { id: 'chaise', name: 'Chaise portoir', qty: '1', note: '' },
      ],
    },
    {
      id: 'zone-kits',
      name: 'Kits Spécifiques & Hygiène',
      items: [
        { id: 'kit-acc', name: 'Kit accouchement stérile + clamps de Barr + bonnet', qty: '1', note: 'Vérifier scellé / péremption' },
        { id: 'kit-brul', name: 'Champs stériles / Pansements brûlures', qty: '2', note: '' },
        { id: 'kit-amp', name: 'Kit membre sectionné + poches froid', qty: '1', note: '' },
        { id: 'couv-surv', name: 'Couvertures de survie + couvertures chaudes', qty: '4', note: '' },
        { id: 'epi', name: 'Gants nitrile (S/M/L/XL), masques FFP2, lunettes, SHA', qty: 'Stock', note: '' },
        { id: 'dasri', name: 'Boîte OPCT + sacs DASRI', qty: '1', note: '' },
      ],
    },
  ],
};
