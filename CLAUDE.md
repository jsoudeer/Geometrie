# Démarrage de session (à lire en premier, ne pas relire tout le code)

« KawaiiBrain » (avant : Kawalouf, Kawaii vs Brainrot), jeu éducatif du CP au CM2 (maths, français, découverte du monde, anglais ; un « parcours » = une matière dans une classe, 20 en tout) : HTML5 + CSS + JS pur, sans bibliothèque,
une page `index.html` **générée** et ses images (`docs/img/`, écrites par `tools/embed.py`). L'utilisateur parle français, n'est pas développeur, et demande
des évolutions de façon itérative. Toute réponse à l'utilisateur est en français, courte : résultat + une
suggestion de suite.

## Où trouver l'information (dans cet ordre)
1. `src/README.md` : organisation des fichiers, ordre de chargement, comment ajouter une activité.
2. `HISTORIQUE.md` : ce qui a été fait, section par section (dernière section = dernier état).
3. `PROJETS.md` : ce qui reste à faire. `PROGRAMMES.md` : les programmes officiels, classe par classe (ce qui s'applique, liens, ce qui manque au jeu). `AUDIT_VARIETE.md` : faiblesses de variété des activités. `VALEUR_PERSONNAGES.md` : valeur des personnages (A et C faits ; B, D, E à décider). `IMAGES_IA.md` : générer des personnages par IA (essais, consignes de style, API, budget), à lire avant toute image ; `IMAGES_INTERFACE.md` : la liste des images d'interface à faire (`assets/ui/`).
   `VERIFICATION_QUESTIONS.md` : faire vérifier les questions par une autre IA (export, comparaison avec `tools/verifier_questions.js`).
   `SAUVEGARDE.md` : format des sauvegardes, profils et règles à ne pas casser. `AUDIO.md` : pistes enregistrées (sinon la voix de l'appareil). `app/README.md` : l'application Android / iPhone.
4. `cours.md` : explication du jeu destinée à l'enfant/parent (à tenir à jour pour toute règle visible).
`src/js/` est rangé par rôle : `socle`, `moteur` (le carcan des exercices), `maths` (exercices de maths dessinés ou calculés), `contenu` (questions et leçons, par matière et classes), `personnages`, `jeux`, `ecrans`.
Ne lire un fichier de `src/js/` qu'au besoin, avec Grep sur le nom de fonction cité dans `HISTORIQUE.md`.

## Règles du dépôt
- **Nom du jeu** : un seul endroit, `nom` dans `src/manifest.json` (« | » = changement de couleur du logo). Ne jamais changer `SAVE_APP` ni `appId`.
- **Écrans** : accueil, Mon espace et jeux tiennent dans la hauteur du téléphone, sans défiler (`.plein`, `jeux_fit_check`). Un jeu = un fichier `jeux/jeux-<nom>.js` avec `registerJeu` (`src/README.md`).
- **Personnages** : tout est dans `src/js/personnages/equipe.js`, réglé par l'utilisateur dans la page « Réglages de l'équipe ». « Applique l'équipe » = la marche à suivre de `HISTORIQUE.md` § 92.
- **Ne jamais modifier `index.html` ni `docs/index.html`, `docs/sw.js`, `docs/manifest.webmanifest` à la main** : modifier `src/` (ou `tools/build.py` pour le site installable), puis `python3 tools/build.py` ; `--check` doit passer. `docs/` = site installable (PWA, GitHub Pages) ; `docs/fonts` et `docs/icons` sont des fichiers fixes.
- Une activité du CP, ou de français, découverte, anglais ou de n'importe quelle matière du CE2 au CM2 = `registerContenu` ou `contenuPlus` (`src/js/contenu/`, `src/README.md` « Écrire du contenu »), sa leçon (`contenu/lecons-*.js`) et son objectif pour les parents (`src/contenu/parents/`).
- **Les phrases et les banques de questions** de français, découverte et anglais sont dans `src/contenu/*.txt` (une ligne = une question, mode d'emploi dans son `README.md`), jamais dans le JavaScript.
- Une activité arithmétique simple = une fiche (`registerTemplateType`, `fiches-calcul.js`, `fiches-nombres.js` ou, pour l'heure, `horloge.js`, voir `src/README.md`). Sinon `registerQuizType` (QCM) ou `registerFamily` (écran propre, voir `atelier.js` ; elles passent par
  le déroulé commun `makeQuestionFlow` : 3 essais, solution montrée, série).
- **Mémoire de l'appareil** : seul `stockage.js` y touche (`stockLire`, `stockEcrire`, `STOCK_CLES`). Ne jamais changer la forme d'une donnée sans étape dans `STOCK_MIGRATIONS`,
  ne jamais désigner une chose par son rang, ne jamais réutiliser l'identifiant d'un personnage (`SAUVEGARDE.md`).
- **Application** : familiale (APK), outils de test gardés derrière leur code ; `build.py --app --magasin` les retire.
- **Dépôt public** : ni clé, ni sauvegarde d'un joueur, ni document commercial.
- Les `var` d'un JS ne sont pas remontées : l'ordre dans `src/manifest.json` compte.
- Aucun legacy : si une activité est remplacée, supprimer l'ancienne (code, tests, notes, listes).

## Test (Playwright, `tools/tests/`)
- `cd tools/tests && node <nom>_check.js` (page de test `index_test.html`, `window.__t.__eval` donne accès aux variables).
- **Avant de valider : lancer TOUS les `*_check.js`** (~35 min, deux à la fois : `ls *_check.js | xargs -P 2 -I{} node {}`), jamais seulement la liste ci-dessous (des tests périmés y avaient échappé). Pendant le travail : les tests du sujet touché + `uniform_check`, `progress_check`, `avance_check`,
  `fresh_check`, `atelier_check`, `atelier2_check`, `challenge_check`, `nav_check`, `audit_check` (59 types × 3 niveaux), `fit_check` (tout tient dans un écran de téléphone), `vocabulaire_check` (+ `skills_check`, `competences_check` pour la Bataille/compétences, `niveaux_check` pour les niveaux Solides/Monnaie, `seed_check` pour le hasard, `gabarits_check` + `nombres_check` + `formes_check` pour les fiches d'activités, `pack_check` pour les paquets d'activités, `patron_check` pour les patrons dessinés, `pwa_check` pour le site installable et le hors ligne, `paysage_check` pour le téléphone couché, `chrono_suivant_check` pour le suivant du chrono, `evo_images_check` pour les images d'évolution et la mascotte, `kawaii_check` pour les membres de la Team Kawaii, `priorite_check` + `revision_check` pour la priorité par activité, `aventure_check` + `bataille_diff_check` + `bataille_ia_check` pour les modes de combat, les places et l'IA, `cooldown_check` pour « Nouvelle activité », `variete_check` pour la variété d'un jour à l'autre et la taille des banques, `repartition_check` pour la répartition égale des activités et la priorité douce, `chrono_arret_check` pour l'arrêt d'un chrono, `lecons_check` pour les leçons (bouton « ? », toute activité doit avoir la sienne), `pedagogie_check` pour les animations d'explication (réglages, pliage de symétrie), `cahier_check` pour les activités du programme CE1 (fiches-cahier.js), `langue_check` pour le français et la vraisemblance des questions, `seance_check` pour la séance du jour et la mémoire des erreurs, `niveau_theme_check` pour le niveau par thème, `voix_check` pour la lecture à voix haute, `sauvegarde_check` pour sauvegarder / restaurer, `images_check` pour les images à part (secours, réseau lent), `coherence_check` pour la cohérence question / consigne / figure et la place de chacune, `mascotte_check` pour la place de la mascotte (jamais recouverte), `horloge_check` pour les cadrans, `stockage_check` pour la mémoire de l'appareil et les anciennes sauvegardes, `appli_check` pour la page de l'application, `accueil_check` pour l'accueil et Mon espace, `jeux_check` + `jeux_fit_check` pour les dix jeux, `images_interface_check` pour les images d'interface, `relecture_check` pour les défauts trouvés en relisant un lot, `export_questions_check` pour l'export des questions à vérifier (toute nouvelle scène doit y être décrite), `contenu_check` pour les questions de `src/js/contenu/`, `textes_check` pour les fichiers de `src/contenu/`, `parents_check` pour le compte rendu et les objectifs destinés aux parents, `parcours_check` (CP et CE1), `parcours_ce2_check`, `parcours_cm1_check`, `parcours_cm2_check` pour jouer chaque activité (`P=`, `L=360 H=640`), `calculs_check` pour refaire tous les calculs du CE2 au CM2, `ecoute_check` pour ce qui s'écoute (pistes, voix, langues), `profils_check` pour les profils, `artefact_check` pour la version Claude (les tests mettent l'attente à 0 via lib.js) ; `a11y_audit` (axe-core, voir son en-tête) quand un écran ou un formulaire change). Les « ✘ » affichés sont souvent des
  messages d'erreur voulus du jeu : se fier à « ÉCHEC »/« AssertionError »/« PAGE ERRORS ».
- Un test instable est un défaut à corriger tout de suite (ex. attendre la fin des animations avant de mesurer).
- `lib.js` démarre en Aléatoire + Facile (`withPage({depart:true})` : vrai démarrage, séance du jour). Il marque les guides (tutoriels) comme déjà vus : sinon ils voileraient l'écran ; `withPage({guides:true})` pour les tester. Il passe aussi l'accueil (maths du CE1) ; `withPage({accueil:true})` y reste. Le profil s'appelle déjà Zoé (`profil:null` : première visite). `page.bataille()` ouvre ou referme la Bataille.
- Tout nouveau comportement reçoit un `*_check.js`. Captures dans `/tmp/geo_tests/`.

## Déroulé d'une évolution
1. Implémenter dans `src/`, `python3 tools/build.py`.
2. Tester (ci-dessus), regarder les captures pour tout changement visuel.
3. Documenter : `HISTORIQUE.md` (nouvelle section numérotée), `cours.md` si visible, `src/README.md` si fichier/API.
4. Brancher, committer, fusionner dans `main` (`--no-ff`), `build.py --check`, `git push origin main <branche>`.
   `git fetch` avant de fusionner : l'utilisateur peut avoir poussé depuis une autre session.
   Ne pas faire de `git stash` pendant une fusion en cours (cela perd MERGE_HEAD).
5. Republier l'artefact : `python3 tools/build.py --page <dossier hors du dépôt>` écrit `index.html` et 6 paquets d'images (`images-*.js`), avec
   leur sha256. Outils claude-artifacts : `get_artifact`, `list_files`, puis `publish_files` en un seul envoi avec `index.html` et les paquets dont le sha256 a changé ;
   garder les autres fichiers ; ne pas coller l'URL.
   L'adresse du dépôt a changé : `https://github.com/jsoudeer/Geometrie.git` (l'ancienne redirige, avec un avertissement).
6. Terminer : `git status` propre, branche locale alignée sur `main`.

## Conventions de contenu
- Niveaux : 0 Facile, 1 Moyen, 2 Difficile ; `globalLevel` = niveau de la question affichée, choisi par `levelFor` (`niveaux.js`, un niveau par thème). Séries sans faute : `STREAK_GOALS=[20,25,30]` (orchestrateur.js) ↔ défis d'index `12 + palier` (Facile/Moyen/Difficile), quel que soit le niveau joué ; chaleur Overload : `chaleur.js` (15/20/25).
- Historique de progression : `progression.js` (clé `geo_history`, 3000 réponses). Un seul découpage en thèmes : `DOMAINS` (noyau.js). Toute activité
  (`registerFamily`) et tout type de quiz (`registerQuizType`) déclare son `domain` ; il sert au mode Manuel, aux réglages,
  à la Progression (compétences) et aux sujets faibles : rien d'autre à déclarer.
- Hasard des questions : toujours `rnd()`/`pick`/`rand`/`randInt`/`shuffle` (jamais `Math.random()` dans un fichier de questions) ; `withSeed(graine, fn)` le rend reproductible ; le dessin (`draw`) ne tire rien : tout est tiré dans `generate`.
- **Chaque information une seule fois** à l'écran (question, consigne, figure) : règles dans `src/README.md`, « Un écran cohérent » ; `coherence_check` les contrôle.
- Version : `src/manifest.json` (`version`), à augmenter à chaque livraison visible (0.9.0 → 0.9.1 ; 1.0.0 = première version en magasin).
- Variété : `variete.js` se souvient d'un jour à l'autre (`moinsVus` pour les contenus, `activiteSuivante` pour les activités, `SUJETS` à ne pas rapprocher) ; banques de 12 lignes au moins ; mesurer avec `tools/tests/variete_audit.js`.
- Pas de texte « Facile/Moyen/Difficile » qui contredit le code : les notes de réglage (`note`, `randomNote`) décrivent
  ce que fait réellement chaque niveau, à tenir à jour.
