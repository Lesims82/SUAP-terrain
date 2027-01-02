# SUAP Terrain — Application Secourisme Pompier (DGSCGC Édition Juillet 2026)

Application terrain mobile-first **100 % hors-ligne** (PWA zéro-dépendance) conçue pour les sapeurs-pompiers à partir des **Références techniques nationales PSE (édition juillet 2026)**. Le découpage en fiches 00 à 14 est propre à l'application : seules les pages ouvertes par le bouton 📖 sont le texte officiel.

## Contenu intégré

1. **Référentiel complet (`LOGI / 00 / 07-2026` à `LOGI / 14 / 07-2026`)**
   - `LOGI/00` : Processus général interactif cliquable (1er à 4e regard) renvoyant vers les 14 sous-processus.
   - `LOGI/01` : Sécuriser l'intervention (électrique, CO, AVP 150–200 m / clé 5 m, incendie, gaz ; violence ou terrorisme repris du recueil PSC).
   - `LOGI/02` : Repérage nombreuses victimes (NOVI — NOIR / ROUGE / JAUNE / VERT, PRV, seuils 15 s / FR > 30 / FC > 120).
   - `LOGI/03` : Arrêter l'hémorragie (externe : compression → PC → garrot / gaze SH ; extériorisées : bouche, oreille, nez, vaginale, anale).
   - `LOGI/04` : Libérer les voies aériennes (corps étranger, œdème de Quincke, retournement, retrait de casque, LVA, aspiration).
   - `LOGI/05` : Réanimer une victime (30:2 adulte, 15:2 enfant/nourrisson, 3:1 nouveau-né, O₂ 15 L/min, DAE, Naloxone opiacés, conduite en cas de récupération).
   - `LOGI/06` : Maintenir les voies aériennes libres (PLS à 1 ou 2, trauma rachis, avis médical).
   - `LOGI/07` : Limiter l'aggravation d'une détresse vitale (Respi / Circu / Neuro, EVDA, glycémie < 0,6 g/L, débits d'O₂ 1 à 15 L/min et cibles IRC 89–94 %).
   - `LOGI/08` : Positions d'attente.
   - `LOGI/09` : Plaies simples & graves + 6 fiches morsures / piqûres (PSE2).
   - `LOGI/10` : Brûlures thermiques, électriques et chimiques.
   - `LOGI/11` : Traumatismes (bassin / ceinture pelvienne, membres, arbre décisionnel rachis A–B–C–D–E, Stabilisation / Restriction / Immobilisation).
   - `LOGI/12` : Malaises (AVC/AIT, convulsions, asthme, douleur thoracique + ECG, hypoglycémie < 0,6 g/L, réaction allergique grave 2e AIA à 5 min).
   - `LOGI/13` : Atteintes circonstancielles (13 variations indexées par regard : accouchement + cordon, noyade, plongée, opiacés/Naloxone, hypothermie, gelures, chaleur, explosion, compression > 4h, suspension, pendaison, avalanche, foudre, électrique).
   - `LOGI/14` : Surveiller (5 min / 10 à 15 min), transporter, désinfection & soutien de l'équipe.

   - **Pages officielles** : bouton 📖 sous chaque étape ou cas, ouvrant les pages correspondantes des Références techniques nationales PSE (juillet 2026). Images dans `assets/referentiel/`, liens dans `js/data/captures.js`. La barre de recherche interroge aussi le texte de ces fiches officielles (`js/data/referentiel-pages.js`).

   - **Favoris**, **mode gants** (boutons d'au moins 56 px) et encadré **Sources et validation** sous chaque fiche. Relecture humaine à renseigner dans `REVIEWS` (`js/data/referentiel.js`).

2. **Outils terrain & Métronome RCP**
   - Métronome sonore + visuel + vibreur (100/110/120 BPM), pause d'insufflation ou compressions en continu, chrono total, alerte 2 minutes (relais/DAE) et journal horodaté (chocs, Naloxone, relais).
   - Score rapide **EVDA** + **Glasgow**.
   - Calculateur d'**autonomie bouteille O₂** + débits par dispositif.
   - **Accouchement** : signes d'imminence et éléments à recueillir.
   - **Règle de Wallace** interactive (adulte par zones, enfant et nourrisson en paumes 1 % ; pourcentages par zone absents du référentiel PSE).
   - **Normes de constantes & ventilation par âge**.
   - **Onglet ECG** : préparation, couleurs et position des 10 électrodes sur les schémas officiels, tracé parasité (fiche 04FT11, p. 92 à 94).

3. **Mon Centre — Inventaire VSAV**
   - Vérification complète du VSAV par emplacement / coffre (`☐ À vérifier` → `✅ OK` → `⚠️ Anomalie / HS`), barre de progression, recherche instantanée, export PDF A4, rapport d'anomalies copiable en 1 clic et sauvegarde / import JSON.

---

## Utilisation immédiate & Installation sur téléphone

### Sur PC (immédiat, sans rien installer)
Double-clique simplement sur `index.html` pour ouvrir l'application dans Chrome, Edge ou Firefox.

### Sur iPhone ou Android (mode application hors-ligne 100 %)
Pour que ton téléphone installe l'application avec son icône et le mode hors-ligne (Service Worker), héberge ce dossier gratuitement en 30 secondes (HTTPS requis par iOS/Android) :
1. **Option la plus simple (Netlify Drop)** : va sur [app.netlify.com/drop](https://app.netlify.com/drop) et glisse-dépose le dossier `suap-terrain`.
2. **Option GitHub Pages** : pousse ce dossier dans un dépôt GitHub et active *Settings → Pages*.
3. Ouvre le lien obtenu sur ton téléphone :
   - **iPhone (Safari)** : bouton *Partager* → *Sur l'écran d'accueil* → *Ajouter* (s'ouvre ensuite en plein écran sans barre d'adresse).
   - **Android (Chrome)** : onglet **Installer** en bas de l'appli (ou menu `⋮` → *Installer l'application*) pour lancer l'appli en plein écran sans bandeau d'adresse.

Une fois ouverte une première fois, toute l'application est mise en cache dans ton téléphone et fonctionne **en mode avion / zone blanche**.
