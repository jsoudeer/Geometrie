# HISTORIQUE — résumé du travail réalisé avec Claude

Document de reprise : il permet de repartir d'une conversation neuve sans rien perdre. À lire en premier si le contexte a été compressé.

## 1. Le projet
Jeu de géométrie pour une élève de **CE1**, en français, livré en **un seul fichier** `index.html` (HTML + CSS + JS, aucune dépendance), **généré** à partir des sources de `src/` (voir §4). Deux clans : **Chats kawaii** et **Brainrot** (le jeu s'appelle « Kawaii vs Brainrot », anciennement Géo Miaou vs GEO CHAOS 9000).

- Dépôt : `jsoudeer/geometrie` (branche `main`).
- Aperçu publié : artifact Claude `https://claude.ai/artifact/77Awfhh3EpPUAUGj2XgaVs` (à republier après chaque changement ; version 28 au moment de l'écriture).
- `PROJETS.md` : projets d'avenir (ce qui reste à faire). `cours.md` : liste des exercices, niveaux, défis. `README.md` : présentation. `src/README.md` : organisation des sources et comment ajouter un thème. `assets/MANIFEST.md` : noms de fichiers des personnages.

## 2. Règle de travail convenue
À chaque évolution : **modifier `src/` → `python3 tools/build.py` → tester dans un vrai navigateur → commit → push → republier l'aperçu → rendre compte en français** (court, l'essentiel d'abord). L'utilisateur n'est pas développeur : pas de jargon.

## 3. Ce qui a été construit (par grandes étapes)

**Base** : mesurer à la règle, déformer une forme, patron → solide (animation 3D), quizz (21 types), horloge (lire / régler), boutique de personnages, bataille, modes Aléatoire / Chronométré / Manuel, effets sonores et visuels (mode Overload), écran de démarrage.

**Corrections notables** : le buste générique restait visible derrière une mascotte en pied (`.hidden` ne marche pas sur un `<svg>` → attribut posé à la main) ; la pyramide ne se refermait pas (angle de pliage 127,98° calculé, triangles enfants de la base) ; patrons à 5 et 7 faces ajoutés ; explication Patron → Solide non cliquable (corrigé, toucher = question suivante).

**Allègement de l'interface** : en chronométré, écran compact sans défilement + bouton 🏠 pour quitter ; boutique limitée au clan actif, personnages débloqués et à obtenir côte à côte ; bouton de thème à gauche des ⭐ ; bouton ☰ Menu sous l'image de la mascotte (la ligne Facile / Moyen / Difficile / Manuel / Boutique est repliée) ; mascotte : image en haut à gauche, plein pied en bas à droite, **sous** les boutons de réponse et légèrement transparent.

**Bataille refondue** : une seule caractéristique (points = attaque et énergie) ; Soutien +5 aux alliés ; Archer sans dégâts en retour ; équipe 3 classiques + 1 Soutien + 1 Archer ; 3 cartes sur le terrain avec remplacement ; on joue avec le clan actif ; victoire +3 ⭐. Équilibrage vérifié par simulation (`tools/tests/sim.js`) : au hasard ≈ 50 % de victoires, en jouant bien ≈ 70 %.

**Défis** : 15 personnages par clan non achetables. 12 défis chronométrés (seuils dans `cours.md`) + 3 séries de 20 bonnes réponses sans erreur (mode Aléatoire). Un défi débloque le chat **et** le brainrot du même numéro (`cat21–35` / `br21–35`). Clic sur une carte verrouillée = explication.

**Accessibilité (RGAA)** : contrastes vérifiés automatiquement dans les deux thèmes, focus visible, libellés pour lecteurs d'écran, boîtes de dialogue fermées par Échap, coins de la forme déplaçables au clavier, ✔ / ✘ en plus de la couleur, police Rubik pour le Brainrot (la police décorative n'est gardée que pour le titre).

**Ordre des boutons** (01/10/2026) : « Nouvelle activité » toujours à gauche, « Vérifier » à sa droite (rangé par `registerFamily`, ordre du clavier identique).

**Estimer une longueur** (01/10/2026) : nouvelle activité (`estimate`, `geometrie.js`), groupe 📐 Formes & mesures, aussi en Chronométré : règle de 10 cm avec seulement 0 et 10, estimation à l'œil ; graduations révélées après la réponse ; Difficile : trait décalé, demi-cm. Compte dans la compétence « Mesures » de la progression.

**Zone de réponse en bas** (01/10/2026) : dans toutes les activités, réponses à choisir puis boutons Vérifier / Nouvelle activité sont collés en bas de l'écran (`.q-bottom`, rangée faite par `registerFamily`) ; le retour d'une question fermée prend la place des boutons. L'écran d'entraînement occupe toute la hauteur. Si le contenu dépasse (cas rares), la page défile : à traiter plus tard.

**En-tête, chrono, solides, RGAA** (30/09/2026) : plus de bouton Menu ni de nom du clan ni de titre « Entraînement » (gardés pour les lecteurs d'écran) ; l'icône de la mascotte ouvre le menu en colonne sous elle (Échap, toucher ailleurs, flèches), sa pastille montre le niveau. Chronométré sans plein écran : la barre du haut reste, l'icône (pastille ✕) quitte le défi. Boutons Vérifier / Nouvelle activité de la même couleur partout. **Patron → Solide réécrit** : moteur 3D maison en SVG (patrons = polygones, charnières trouvées seules, angles de pliage calculés), pliage lent face par face, solide posé sur sa face 1 qui tourne sur lui-même, « Revoir le pliage », rotation au doigt/clavier ; détection réelle des faces en trop (hachurées, soulevées) et manquantes (pointillés + « ? ») avec légende ; 28 patrons (11 cubes, pavés, pyramides, tétraèdres, prismes, 9 pièges), réponse déduite du calcul ; couleur = forme de la face. **RGAA** : langue de la page, contraste des explications, aiguilles de « Régler l'heure » au clavier (curseurs), focus conservé quand une question se ferme, sélection visible sans la couleur (✔), mouvement réduit partout. Tests : `a11y_audit.js` (axe-core, 0 défaut sur 42 écrans), `keyboard_check.js`, `net_check.js` et `header_check.js` réécrits.

**Messages et modularité** (30/09/2026) : les retours ont la même forme partout, composée par `makeQuestionFlow` (« ✔ Bravo… » / « ✘ Pas encore. » + indice + essai n sur 3 / « ✘ Ce n'est pas ça. » + solution), les activités ne fournissent que le contenu. Toutes les activités, Quizz compris, se déclarent avec `registerFamily` (écran, ordre, poids, chrono, réglages) : l'orchestrateur ne nomme plus aucune activité et chaque thème peut être retiré du manifeste (test `tools/tests/theme_removal_check.js`). Outils de dessin partagés déplacés dans `noyau.js`. Instantané `golden.js` identique avant/après (hors espaces du HTML déplacé).

**Uniformisation des activités** (30/09/2026) : une seule façon de corriger pour les 9 activités (`makeQuestionFlow` dans `src/js/noyau.js`). Question toujours dans la bulle, consigne en dessous. QCM (Mesurer, Quizz, Lire l'heure, Patron) : 1 tentative ; manipulations (Déformer, Régler l'heure, 3 ateliers) : 3 tentatives, puis la solution est montrée. Toute réponse compte dans la série sans faute et l'historique (Déformer, Régler l'heure et les ateliers ne comptaient pas). Une question fermée masque Vérifier / Nouvelle activité ; toucher le retour = question suivante (le retour de Régler l'heure n'était pas cliquable). « Nouvelle activité » après un raté compte comme une erreur. Test : `tools/tests/uniform_check.js`.

**Horloge Difficile en 24 h** (29/09/2026) : « Lire l'heure » et le type de Quizz « Lire l'heure » tirent les heures de 0 h à 23 h 59 au niveau Difficile ; l'énoncé donne le moment de la journée (nuit, matin, après-midi, soir), la réponse est en format 24 h, et le piège « oublier d'ajouter 12 h » est toujours proposé (`genHeure24Question` dans `src/js/horloge.js`). « Régler l'heure » reste à heure pile ou demie.

**Pédagogie** : chaque question a une explication propre (patrons, horloge, alignement, solides, énigmes, angles) ; plus de « ou alors il y a un trou ».

**Réglages** : effets, avancement automatique, affichage des cartes en bataille, configuration des activités, **Effacer ma progression** (2 étapes), « Tout débloquer » (test).

**Illustrations (Grok)** : 12 personnages ont de vraies images (visage + plein pied détouré) : `cat01–05`, `br01–05`, `br21`, `br22`. Les autres gardent un dessin SVG simple. Voir §5.

## 4. Structure du code (`src/` → `index.html`)
`index.html` est **généré** par `python3 tools/build.py` (jamais modifié à la main ; `--check` vérifie qu'il est à jour). L'ordre d'assemblage est dans `src/manifest.json`. Tout le JS tient dans une seule fonction anonyme (IIFE). Détails et mode d'emploi : `src/README.md`.

- `src/index.template.html` : structure de la page. `src/css/` : `base`, `exercices`, `interface`, `boutique-bataille`.
- `src/js/noyau.js` : outils partagés (`el`, `shuffle`, `pick`, `rand`, `randInt`, `numChoiceSet`, `svgText`), thème (`THEMES`, `applyTheme`, `setMenuOpen`), étoiles, sons et effets (`playSound`, `celebrate`), mascotte du coach, écran de démarrage, et le **registre des types de Quizz** (`QCM_TYPE_DEFS`, `registerQuizType`, `quizTypeById`).
- Thèmes (chacun regroupe ses exercices **et** ses types de Quizz) : `geometrie.js` (Mesurer `M1_LEVELS`, Déformer `M2_LEVELS`/`perturbForLevel`, questions de formes, angles, repérage, symétrie, scènes, énigmes ; niveaux `GEO_LEVELS`), `horloge.js` (`genHeureQuestion`, `clockExplain`, Lire/Régler l'heure), `calcul.js` (`genCalcQuestion`, monnaie, maths de la vie ; niveaux `CALC_LEVELS`), `patron3d.js` (`NET_*`, `NET_DEFS`, `netExplain`, `M3_LEVELS`, solides 3D et leurs questions).
- `orchestrateur.js` : moteur du Quizz (`M4_LEVELS`, `QCM_DISPLAY_ORDER`, `genQuestion`, `newQCM`, `checkQCM`), puis `nextPracticeQuestion`, `setGlobalLevel`, `startCountdown`, `endCountdown`, `onPracticeAnswered` (séries), et la configuration des activités (`renderActivityConfig`, `rebuildM4Types`).
- `images-data.js` : bloc `/*IMG_DATA_START*/ … /*IMG_DATA_END*/` (`CUSTOM_IMG`, base64), **généré** par `tools/embed.py`.
- `boutique.js` : personnages (`mkSprite`, `mkReward`, `ROLE_BY_ID`, `CAT_REWARD_DEFS`, `BRAIN_REWARD_DEFS`, `drawCatSprite`, `drawBrainrotSprite`), images (`tryLoadCustomImage`, `tryLoadFullBodyImage`), défis (`challengeInfo`, `completeChallenge`, `checkTimedChallenge`), boutique (`renderShop`, `buildSpriteShopCard`), mascotte (`renderMascotDock`, `renderTopMascotIcon`).
- `bataille.js` : `btStart`, `btResolveAttack`, `btChooseEnemyMove`, `btCheckEnd`.
- Sauvegarde : `localStorage` (`geo_stars`, `geo_owned_cats`, `geo_owned_brain`, `geo_mascot_id`, `geo_theme`, `geo_bt_team_*`, `geo_fighter_display`, réglages…).
- **Pas encore modulaire** : les activités à écran propre (Mesurer, Déformer, Patron, Lire/Régler l'heure) sont câblées en dur dans l'orchestrateur (`FAMILY_TAGS`, `MANUAL_FAMILY_LIST`, panneaux `fam-*`). Étape suivante possible : un registre de « familles », pour pouvoir publier une appli par thème.

## 5. Ajouter des personnages illustrés (procédure)
1. L'utilisateur dépose les images Grok (fond uni conseillé) dans `wip/`, par paires visage / plein pied.
2. Détourage du plein pied avec `rembg` (`pip install --break-system-packages rembg onnxruntime`) : `tools/proc.py`. Pour les personnages à pelage blanc, `tools/proc2.py` remplit les zones enclavées (le fond blanc trouait le pelage).
3. Déposer la paire `assets/<clan>/<id>.png` (visage 256 px) et `<id>_full.png` (plein pied détouré), puis lancer `python3 tools/embed.py` : il encode toutes les paires en WebP base64 dans `src/js/images-data.js` et reconstruit `index.html`. Les noms de personnages se changent dans `src/js/boutique.js`.
4. Vérifier (boutique, bataille, mascotte, contraste), commit, push, republier.
`proc.py` / `proc2.py` contiennent la correspondance image → personnage : à adapter. Plus récents : `tools/kawaii.py` (nouveaux membres : visage + en pied détouré) et `tools/evo.py` (images d'évolution, fond gardé). Les sorties temporaires vont dans `/tmp/geo_img/`.

Consigne de prompt Grok qui marche bien : « Extend the previous image with full body standing whole body, and imagine more fuze with the same object » (plein pied) ; « A funny "Italian brainrot"-style absurd animal made of a mélange of one specific animal and one specific object, head and shoulders only, square framing, silly, weird but friendly, pixar style, not scary » (visage). Rester sur des personnages originaux, pas des personnages de meme existants.

## 6. Tests (dans `tools/tests/`)
Playwright + Chromium (`/opt/pw-browsers/chromium`). `lib.js` sert le dépôt en local avec le bon encodage (`/index_test.html` expose des fonctions internes via `window.__t`, dont `__eval` qui exécute du code dans la portée de l'appli, sans écrire de fichier). Les tests se lancent directement depuis `tools/tests/` (`node battle_check.js`) ; leurs captures vont dans `/tmp/geo_tests/`.
- `battle_check.js` : boutique, info défi, équipe, combat complet. `challenge_check.js` : défis, séries, effacement. `net_check.js` : explications de patrons. `contrast_audit.js` : contrastes AA (les boutons désactivés sont exemptés). `header_check.js`, `mascot_layer.js` : en-tête et calque de la mascotte. `sim.js` : équilibrage. **`golden.js`** : test « avant / après » pour toute réorganisation (questions de tous les exercices avec hasard fixe, panneaux de réglages, captures d'écran des deux thèmes) : `node golden.js record a.json`, puis après modification `record b.json`, puis `node golden.js diff a.json b.json` (voir `src/README.md`).

## 7. Pièges déjà rencontrés
- `index.html` est un fragment sans `<meta charset>` : le publier tel quel ajoute l'encodage ; en test local, servir avec `charset=utf-8`.
- **Ne jamais modifier `index.html` à la main** : la modification serait écrasée au prochain `build.py`. Modifier `src/`, puis reconstruire.
- Ordre des fichiers JS (`src/manifest.json`) : les thèmes avant `orchestrateur.js`, `images-data.js` avant `boutique.js`.
- Les fonctions définies plus bas dans la fonction anonyme sont utilisables plus tôt, mais pas les variables (`var`) : garder les gardes (`if(!CAT_REWARDS…)`).
- Les `className = …` écrasent les classes : toujours remettre `tappable` dans les retours de réponse.
- Superposition : `.mascot-dock{z-index:1}` et `.card > *{z-index:2}` (les réponses passent au-dessus de la mascotte).
- Ne pas réduire l'opacité du texte (contraste) : griser seulement l'illustration des cartes verrouillées.
- Republier l'aperçu : l'outil exige de relire la version en ligne avant d'écraser (elle était identique à la dernière publication).

## 8. Idées restantes
Déplacées dans **`PROJETS.md`** (projets d'avenir : référentiels à suivre en plus du RGAA, ergonomie, idées en attente).

## 9. Refonte modulaire (29/09/2026)
Du fichier unique éditable à `src/` + `tools/build.py`, en trois étapes vérifiées par `tools/tests/golden.js` (résultat identique à l'avant sur 1650 éléments) : (A) découpe sans changement, `index.html` identique octet pour octet ; (B1) regroupement du JS par thème ; (B2) registre des types de Quizz (`registerQuizType`). Les scripts de migration jetables ont été retirés (voir l'historique git : commits « Découpe index.html… », « Regroupe le JS… », « Registre des types de Quizz… »).

## 10. Variété des exercices (29/09/2026)
Branche `variete-exercices` : horloge 24 h en Difficile ; Régler l'heure à 3 niveaux ; tirage sans remise (`pickFresh` dans `noyau.js`) pour énigmes, illustrations et Maths de la vie ; jamais deux fois le même type de Quizz ni la même famille de suite ; +16 énigmes (46) ; 8 nouveaux types de Quizz (Durées, Suite de formes, Suite de nombres, Soustraction, Doubles et moitiés, Compléments, Tables, Comparer). Vérifié par `golden.js` (seules les clés attendues changent), les tests existants et ~1000 questions tirées par type et par niveau (4 choix distincts, une seule bonne réponse).

## 11. Clans, séries sans répétition, catégories (29/09/2026)
Branche `evolutions-clans` : mémoire des questions déjà posées (`questionSignature`, `seenSigs` dans l'orchestrateur) ; mascotte par clan (`mascotIds`, clés `geo_mascot_cats` / `geo_mascot_brainrot`, l'ancienne clé `geo_mascot_id` est migrée) ; défis limités au clan actif (`completeChallenge`) ; mascotte en pied et aperçu dans la Boutique ; prismes redessinés en 3D complète avec pointillés (`drawSolidPrismeN`) ; sous-catégories de Quizz (`category` dans `registerQuizType`, `QCM_CATEGORIES` dans `noyau.js`) ; 6 nouveaux types (Dizaines et unités, Ordre des nombres, Calendrier, Mesures, Périmètre, Trouve l'intrus). Nouveaux tests : `clan_check.js`, `repeat_check.js`.

## 12. Réponses dessinées et thèmes du mode Manuel (30/09/2026)
Branche `visuel-categories` : une réponse de Quizz peut être un dessin (`choices[i].draw(svg)` + `viewBox`, voir `newQCM`) ; 4 types visuels (Fractions, Dénombrement, Choisir l'horloge, Symétrie : compléter) ; mode Manuel à deux étages (thème → activité, `FAMILY_THEMES`). Piste suivante : une vraie famille interactive (toucher des cases pour compléter une symétrie, colorier une fraction, tangram) avec son propre écran.

## 13. Ateliers interactifs et registre de familles (30/09/2026)
Branche `ateliers` : `registerFamily` (noyau.js) permet à un thème de déclarer une activité à écran propre (`key, tag, theme, note, build, generate, signature`) ; l'orchestrateur l'ajoute aux listes, crée son conteneur `fam-<key>` et l'intègre au tirage, au mode Manuel, au panneau de configuration et à l'anti-répétition. Nouveau thème `src/js/atelier.js` : Compléter la symétrie, Colorier une fraction, Reproduire le modèle. Test : `atelier_check.js` (vrais clics, réussite/échec, une seule étoile). Ergonomie : en mode Manuel, choisir un niveau replie aussitôt la liste des activités. Le Quizz est tiré 3 fois plus souvent que les autres familles en mode Aléatoire. Reste à migrer vers le registre : Mesurer, Déformer, Patron, Lire / Régler l'heure.

## 14. Correctifs horloge (30/09/2026)
Régler l'heure et Déformer donnaient une étoile à CHAQUE clic sur Vérifier : désormais une seule par question (`m5rWon`, `m2Won`). Petite aiguille de Régler l'heure : 24 positions à tous les niveaux (crans de 15°, tolérance 7,5°) au lieu de 48/72 ; indice `hourHandHint` quand elle est mal placée. Test : `regler_check.js`.

## 15. Avancement auto en Aléatoire, difficulté de la Bataille (30/09/2026)
L'avancement automatique de niveau fonctionne aussi en mode Aléatoire (`onPracticeAnswered`, via `freeStreak`). Bataille : difficulté choisie avant le combat (`BT_DIFFS`, `btDiff`, clé `geo_bt_diff`) ; l'équipe adverse est tirée parmi les combinaisons dont le total de points est le plus proche de celui du joueur ×0,8 / ×1 / ×1,2 (`btBuildEnemyTeam`). Tests : `avance_check.js`, `bataille_diff_check.js`.

## 16. Tirage sans remise des activités et des catégories de quiz (30/09/2026)
`pickFamilyFresh` (sac de familles, sans doublon adjacent, retente 4 fois dans la même famille avant d'en changer) ; `genQuestion` tire la catégorie puis le type via `pickFresh`. Test : `fresh_check.js`.

## 17. Bataille : équipe en un clic, cartes persistantes (30/09/2026)
Cartes de choix et cartes de combat créées une seule fois (`btSetupCards`, `bt.cards`) et mises à jour en place (`btReconcile`, `btSyncCard`) au lieu d'être recréées à chaque rendu, cause du clignotement des images. Animations : `btLunge`, chiffres qui défilent (`btAnimatePts`), `btFloat`, `bDie`/`bArrive`. Choix d'équipe : `btToggleSetup` (le plus ancien sort), `btAutoTeam`. Test : `bataille_ui_check.js`.

## 18. Boutique et Bataille sorties du menu ; Soutien à chaque tour (30/09/2026)
Deux panneaux distincts (`tab-shop`, `tab-battle`) ouverts par `#stars-btn` et `#battle-btn` (`showTab`, `toggleSidePanel` dans noyau.js) ; le menu ne garde que les 3 niveaux et Manuel. Le Soutien ajoute `BT_SUPPORT_TURN` (+2) à chaque allié à la fin de chaque tour de son camp (`btSupportTick`), en plus du +5 d'arrivée. Test : `nav_check.js`.

## 19. Reveal des nouveaux personnages (30/09/2026)
`showReveal` (boutique.js) : silhouette (`filter:brightness(0)`) qui grossit et pivote (`rvSpin`), puis dévoilement (`.shown`) ; sons `playRevealWhoosh` / `playRevealSting(side)` (noyau.js), un par clan. Utilisé par l'achat et par `showUnlockAnnouncement` (défis). Test : `reveal_check.js`.

## 20. Bouton +50 étoiles (30/09/2026)
`#shop-plus50` dans la Boutique : `addStar(50)` puis `renderShop()`. Test : `plus50_check.js`.

## 21. Réinitialisation : seul le premier personnage reste (30/09/2026)
`resetProgress` ne garde que le premier personnage de départ de chaque clan, redevenu mascotte. `loadOwned` n'ajoute plus les 5 personnages de départ que s'il n'y a aucune sauvegarde (sinon ils revenaient au rechargement). Test : `reset_check.js`.

## 22. Personnages verrouillés : image « ? » commune à chaque clan (30/09/2026)
Première version en silhouette noire du vrai dessin (`brightness(0)`) : abandonnée (carré noir pour les photos, silhouettes différentes qui trahissent). Remplacée par `drawMysterySprite` / `renderMysteryVisual` (boutique.js) : une même image par clan (chat / brainrot noir avec « ? »), nom visible, rôle « Mystère », pas d'aperçu au toucher, fenêtre de défi avec la même image. Test : `silhouette_check.js`.

## 23. Mode Manuel sans niveau d'office ; détourage des chats (30/09/2026)
- **Manuel** : `rebuildManualLevelRow` ne présélectionne plus de niveau (`-1`) et masque l'épreuve ; `showManualExercise` (appelé au toucher d'un niveau) affiche l'épreuve et replie la liste des activités. La minuterie de 5 s (`armManualCollapse`) est supprimée ; bouton `Afficher / Masquer les activités` (`updateManualToggle`). Changer d'activité, de thème ou de type de quizz demande de rechoisir le niveau. Test : `manual_check.js`.
- **Détourage** : `tools/proc2.py` remplissait tous les trous du masque (`binary_fill_holes`), ce qui gardait le fond d'origine entre la baguette, le bras et le corps d'Étoilou (cat04), et des éclats blancs autour d'Éclairon (cat05) et près de l'oreille de Pétale (cat03). `tools/decoupe_poches.py` retire ces poches de fond (couleur du fond source) et laisse le pelage blanc intact ; cat01 et cat02 sont identiques à l'octet près. Nouvelles images dans `assets/cats/cat0{3,4,5}_full.png`, ré-embarquées par `tools/embed.py`. Les 7 brainrots (détourés sans remplissage) ont été revus : rien à corriger.

## 24. Reveal : balayage lumineux (30/09/2026)
Le personnage n'est plus révélé pendant la dernière rotation : `.rv-spinner` tourne de 720° (s'arrête de face) avec le calque noir `.rv-art.sil`, puis un trait de lumière `.rv-scan` balaie le calque couleur `.rv-art.col` (`clip-path` animé) ; le son du clan part au début du balayage, éclat/étincelles à la fin (`reveal()` puis `burst()` dans `showReveal`). Test : `reveal_check.js`.


## 25. Historique de progression ; série des 20 qui survit à la montée de niveau (30/09/2026)
- **Bug** : en avancement automatique, monter de niveau remettait la série à zéro. `freeStreak` est désormais conservée ; `levelStreak` compte les bonnes réponses du niveau courant pour déclencher la montée (voir §29 pour les paliers).
- **Historique** (`src/js/progression.js`, clé `geo_history`, 3000 réponses max) : `progRecord` enregistre `[date, compétence, famille, type, niveau, juste]` à chaque réponse. Écran **⚙️ Réglages → 📈 Progression** : Synthèse (radar 8 compétences, niveau récent sur 40 réponses vs depuis le début, points forts / à travailler), Détail (par compétence et activité, par niveau), Activité (14 derniers jours). Bouton Effacer séparé de « Effacer ma progression ».
- **Ciblage** : pendant les 18e, 19e et 20e réponses d'une série du défi (mode auto, Aléatoire, défi du niveau non réussi, ≥ 20 réponses enregistrées), `progWeakPick` choisit parmi les compétences les plus faibles (`nextPracticeQuestion`, `forcedQcmCat`) ; étiquette « 🎯 à travailler ». Test : `progress_check.js`.

## 26. Variété des activités : audit, Déformer, Milieu, Axes de symétrie, Trouver l'erreur (01/10/2026)
- **Audit** `AUDIT_VARIETE.md` + `tools/tests/variete_audit.js` : questions et réponses distinctes par type et niveau ; liste priorisée des faiblesses restantes.
- **Déformer** : `M2_LEVELS` passe à 5 formes (+ triangle isocèle `checkIsosceles`, triangle rectangle `checkRightTriangle`), `sidesAndAngles` et le dessin gèrent 3 ou 4 coins ; le départ est retiré tant qu'il réussit déjà le test. Test : `deform_check.js`.
- **Milieu** : `genMilieuFormes` (3/5 formes → une au milieu ; 2/4 formes → « Aucune forme »), `genMilieuCoord` (coordonnées du milieu de [AB]). Test : `milieu_check.js`.
- **Ateliers** : `atelier-erreur` (Trouver l'erreur : case en trop ou manquante) et `atelier-axe` (Axes de symétrie, remplace le QCM `symAxe` supprimé ; figure construite puis vérifiée pour avoir exactement les axes voulus, le pliage entoure les cases sans jumelle). Test : `atelier2_check.js`.
- **Symétrie vrai/faux** : rectangle, carré (diagonales vraies), triangle isocèle, cercle.
- **Tests** : `uniform_check.js` couvre aussi « Trouver l'erreur » et « Axes de symétrie », gère les triangles de Déformer (réponse fausse à 3 coins), et attend la fin de l'animation d'apparition avant de mesurer la position des boutons (la mesure instantanée donnait un écart de 31 px une fois sur quatre).

## 27. Alignement et Angles : de nouvelles variantes (01/10/2026)
- **Alignement** (`genAlignQuestion(level)`) : Facile = 3 points oui/non en ligne ou colonne ; Moyen/Difficile = + `genAlignQuatre` (parmi 4 points A–D, lesquels sont alignés), `genAlignCandidat` (quel point 1–4 est aligné avec A et B), points espacés, diagonales, droites penchées 2:1 (Difficile) et « presque alignés ». `alignedTriple` fabrique les alignements ; l'unicité de la bonne réponse est vérifiée.
- **Angles** (`genAngleQuestion(level)`) : `genAngleClasser` (droit/aigu/obtus, comme avant), `genAngleComparer` (2 ou 3 angles aux branches de longueurs inégales ; Difficile : écart de 10° seulement ou angles égaux), `genAngleDroits` (combien d'angles droits : rectangle, carré, triangles, trapèze rectangle, maison, losange, parallélogramme ; `ANGLE_FIGS`). Le type est maintenant disponible dès Facile (`defaultLevels:[0,1,2]`).
- Test : `align_angle_check.js` relit les réponses sur le DESSIN (positions des points, angles des branches, angles du polygone) et les compare à la bonne réponse annoncée, 250 tirages par niveau.

## 28. Guides (tutoriels) et bataille sans rôle obligatoire (01/10/2026)
- **Moteur** `src/js/guide.js` + `css/guide.css` : une suite d'étapes dont chacune éclaire un élément réel de l'écran (ombre portée géante autour d'un cadre, bulle explicative placée sous/au-dessus, focus piégé dans la bulle, Échap = passer, mouvement réduit respecté). Choix de la surbrillance plutôt que de captures d'écran : les explications suivent l'interface sans rien à refaire.
- **Guides** (`GUIDES`) : `accueil` (premier lancement : menu, modes, série, étoiles, bataille, réglages), `boutique` (≥ 50 étoiles et aucun achat : `geo_bought`), `bataille` (première entrée dans la Bataille). Vérification toutes les 1,5 s par `guideTick`, sans jamais interrompre (pas pendant l'écran d'accueil, un dévoilement, un panneau ouvert, ni hors de l'écran des questions). État « vu » : `geo_guides`. `resetProgress` appelle `guideResetContextual` (l'accueil n'est pas rejoué).
- **Réglages → 📖 Guides** (`#guides-overlay`) : relance chacun des trois.
- **Bataille** : soutien et archer ne sont plus obligatoires (au moins 1 carte) ; l'équipe adverse reprend la même composition (`btBuildEnemyTeam`) ; message « Pas de soutien ni d'archer : c'est ton choix ».
- **Tests** : `guide_check.js` ; `lib.js` marque les guides « vus » par défaut (option `guides:true` pour les tester) ; `a11y_audit.js` couvre l'écran Guides et une étape en cours (axe : 0 défaut).
- **Ajustements (01/10/2026)** : la mascotte du clan actif (`guideDrawMascot`) accompagne chaque bulle ; le guide Bataille se lance désormais à la **première entrée dans la Bataille** (plus au 5e personnage débloqué : `GUIDE_BATTLE_UNLOCKS` supprimé).

## 29. Séries 20/25/30, chaleur Overload, guide Série (01/10/2026)
- **Paliers** : `STREAK_GOALS=[20,25,30]` (orchestrateur.js, remplace `STREAK_TARGET` et `streakLevels`). Atteindre un palier valide le défi `12+rang` (Facile, Moyen, Difficile) quel que soit le niveau joué ; la série continue sans remise à zéro ; une erreur la remet à 0 sans rien retirer. Pastille 🔥 permanente en Aléatoire : « 21 / 25 (20✔ · 25 · 30) » (`nextStreakGoal`). Ciblage des sujets faibles sur les 3 questions avant chaque palier non débloqué (`challengeFocusActive`).
- **Chaleur** (`chaleur.js`, `css/chaleur.css`) : en son Overload et mode Aléatoire, `body[data-heat]` = 1/2/3 à 15/20/25 d'affilée ; halo + particules + son (`heatSting`) à chaque palier. Chats : vignette pêche, arc-en-ciel/cœurs/paillettes, liseré irisé au niveau 3. Brainrot : vignette rouge vacillante, flammes, crânes/éclairs, léger tremblement au niveau 3. Mouvement réduit : halo fixe seulement. `pointer-events:none`.
- **Guide Série** (4e guide, `serie`) : se lance au premier 10 d'affilée (`GUIDE_SERIE_START`), 3 étapes sur la pastille.
- `PROG_SKILLS.formes` inclut `atelier-erreur` et `atelier-axe`.
- **Tests** : `serie_check.js` (nouveau), `progress_check.js` et `guide_check.js` adaptés ; toute la régression et l'audit a11y passent.

## 30. Glisser des coins (Déformer) et animation de lancement (01/10/2026)
- **Bug** : le glisser d'un coin se perdait après quelques instants. `drawDeform()` reconstruit tout le `<svg>` à chaque mouvement, ce qui détruisait le coin qui avait capturé le pointeur. Le glisser est maintenant capté par le `<svg>` lui-même (`setPointerCapture` sur `deformSvg`, `pointermove`/`pointerup`/`pointercancel` filtrés par `pointerId`). Test : `drag_check.js` (3 s de glisser à la souris, glisser rapide, relâchement) ; il échouait avant le correctif.
- **Écran de lancement** : l'image est scindée en deux moitiés qui arrivent chacune de leur côté et s'entrechoquent (~1,3 s), avec éclair jaune, flash, deux ondes de choc, 22 étincelles aux directions aléatoires, tremblement de la carte et recul des moitiés ; le texte et le bouton apparaissent ensuite (le bouton reste cliquable). Un clic sur l'image rejoue le choc. Deux cas (`noyau.js`, `css/interface.css`, classes `sp-*`) : image perso `assets/branding/splash.*` coupée en deux fonds CSS (`.sp-split`), ou dessin SVG de secours (moitiés `.sp-left`/`.sp-right` + bulle VS qui rebondit). Une vidéo ou un GIF animé restent affichés tels quels. Mouvement réduit : image fixe, sans effet.
- Test : `splash_check.js` (les deux cas, captures `/tmp/geo_tests/splash_*`).

## 31. Le jeu devient « Kawaii vs Brainrot » (01/10/2026)
- Renommage partout (écran de lancement, titre de page et de l'artefact, `README.md`, `PROJETS.md`, `CLAUDE.md`). Le titre par clan (`THEMES[...].title`) est supprimé : le titre masqué `#appTitle` est fixe. Les clans sont nommés par leur univers (kawaii / brainrot) pour accueillir d'autres personnages kawaii (chiens, lapins) sans renommer à nouveau. Les identifiants internes (`cats`, `brainrot`, `cat01`…) ne changent pas.

## 32. Mode Révision (01/10/2026)
- Troisième bouton « Révision » dans `#practice-mode` (Aléatoire · Révision · Chronométré) : `practiceMode='review'`. `nextPracticeQuestion` appelle `progReviewPick` (progression.js) : unités = familles + types de quiz au niveau en cours ; poids = 3 si jamais faite, sinon 0,25 + 4 × (part d'erreurs sur les 10 dernières) + 1 si la dernière était fausse. Tirage en deux étages (famille, puis type de quiz ; le quiz pèse la moyenne de ses types × 1,5), jamais deux fois la même famille de suite. `forcedQcmType` impose le type de quiz choisi. Étiquette « 🔁 à revoir » / « ✨ pas encore fait ».
- Hors série sans faute, hors chaleur, hors montée de niveau automatique (conditions `practiceMode==='free'` conservées) ; les réponses alimentent bien l'historique.
- `cours.md` : ligne du tableau + règle de poids ; correction d'une phrase périmée sur l'avancement automatique et la série. Étape du guide d'accueil mise à jour.
- Test : `revision_check.js`.

## 33. Lancement différé et un seul découpage en thèmes (02/10/2026)
- **Lancement** : la carte d'accueil attend la fin de la recherche d'une image perso (`splashSettle`, classe `sp-wait` : dessin et textes invisibles) avant de jouer l'animation ; image trouvée → moitiés de l'image ; rien → dessin SVG ; vidéo → lue telle quelle. Filet de sécurité à 2,5 s. Plus de double lecture.
- **Thèmes** : `DOMAINS` (noyau.js) remplace `QCM_CATEGORIES`, `PROG_SKILLS`, `FAMILY_THEMES`/`THEME_DISPLAY_ORDER` et les champs `theme`/`category` : 9 thèmes (Formes & angles, Symétrie, Repérage, Solides & patrons, Heure & calendrier, Mesures, Nombres & fractions, Calcul & problèmes, Logique & énigmes). Chaque famille et chaque type de quiz déclare `domain`. Ce même découpage sert au mode Manuel, au panneau de réglages, à la Progression (radar de 9 compétences, `progSkillIndex`) et au ciblage des sujets faibles. Fusions : « Mesures » du Quizz + Mesurer + Estimer ; Problèmes & monnaie → Calcul ; Énigme → Logique ; Symétrie sort de Formes (ateliers Compléter/Axes + Vrai-faux + Visuel).
- **Mode Manuel** : thème (`manual-domain-row`) → activité (`manual-unit-row`) ou « 🎲 Un peu de tout » (`manualMix`, tirage sans remise parmi les activités du thème disponibles au niveau, `manualMixPick`). Les anciens sélecteurs Quizz (catégorie/type) disparaissent ; `m4CategoryFilter` supprimé.
- L'historique de réponses existant n'est pas migré (pas en production).
- Tests : `domaines_check.js` (nouveau), `splash_check.js` (cas « recherche lente »), `manual_check.js`, `progress_check.js`, `mascot_layer.js`, `contrast_audit.js`, `theme_removal_check.js`, `variete_audit.js` adaptés.

## 34. Déformer : angles en direct et forme remise juste ; règle pour « plus grande longueur » (02/10/2026)
- **Mesures en direct** (`drawDeform`, `m2Matches`, `drawAngleMark`) : côtés en cm (virgule française) + angles en degrés pour le rectangle, le parallélogramme et le triangle rectangle (`angles:true` dans `M2_LEVELS`) ; vert (+ carré) dès que l'angle droit ou le côté est dans la tolérance « précise » (`tolGreat`).
- **Après « Vérifier »** : verdict (flux commun), puis `m2MorphTo` anime la forme de l'enfant vers `m2Ideal()` (900 ms, instantané en mouvement réduit) quand elle est approximative (`res.approx`) ou ratée au 3e essai ; `m2Reveal` fige les coins, affiche angles de tous les coins et traits d'égalité (`drawEqualTicks`), et la phrase `m2Describe` (côtés et angles) est ajoutée à l'explication et à l'`aria-label`. `m2Ideal` construit la forme juste la plus proche (parallélogramme : diagonales qui se coupent en leur milieu ; rectangle : diagonales égales ; losange : diagonales perpendiculaires ; isocèle : deux côtés ramenés à leur moyenne ; triangle rectangle : l'angle le plus proche de 90° rendu droit), repli sur `m2Target`.
- **Correctif** : les contrôles des triangles renvoyaient `msg` au lieu de `success/detail/hint` (le retour affichait « undefined ») ; tous les contrôles ont maintenant le format du flux, avec `approx`.
- **Mesures › plus grande longueur** : le dessin n'était qu'un emoji ; il montre maintenant une règle d'1 m graduée (« 1 m = 100 cm »). Je n'ai pas pu reproduire un bouton sans valeur : 400 tirages, 4 valeurs distinctes écrites sur les boutons (`mesures_check.js`).
- Tests : `deform_reveal_check.js` (5 formes × 300 cas ratés/approximatifs : la forme remise juste est toujours juste et dans le cadre), `mesures_check.js` ; `uniform_check.js` attend la fin de l'animation avant de vérifier la solution.

## 35. Neuf nouvelles illustrations et correctif d'une apostrophe (02/10/2026)
- 9 paires portrait (256² RVB) + plein pied détouré (rembg, H = 560) préparées par `tools/proc3.py` (noms de fichiers explicites, plus d'index par position) puis embarquées (`tools/embed.py`) : cat06 Gouttelette (eau), cat07 Matchou (tennis), cat08 Capuche (voleur ; portrait recadré dans le plein pied, l'original avait un damier de transparence incrusté), cat09 Footin (foot), cat10 Merlinou (magicien, soutien), cat11 Fleurette (fleurs, archer), cat12 Flammèche (feu), br06 Elefantino Aspiro (aspirateur), br07 Cagnolino Ventilo (ventilateur). Les noms remplacent ceux des anciens dessins procéduraux (`boutique.js`, `assets/MANIFEST.md`). 21 personnages ont maintenant une vraie illustration.
- **Correctif** : une apostrophe non échappée dans la note du niveau de « Déformer » (`geometrie.js`) cassait le script de toute la page. Corrigée ; `uniform_check.js` (test instable : un QCM très haut dépassait l'écran de test) tire maintenant une autre question dans ce cas.

## 36. Économie, évolutions et bataille remaniée (02/10/2026)
- **Économie** : un seul personnage offert par clan (`STARTER_IDS = ['cat01','br01']`) ; prix 6 / 12 / 24 / 40 ⭐ (commun / rare / épique / légendaire, `RARITY_META`). Équipe de 5 communs ≈ 24 ⭐ (1 à 2 jours), tout acheter ≈ 300 ⭐ par clan. Guide « Boutique » dès 6 ⭐.
- **Évolutions** (`boutique.js`) : `evoCats`/`evoBrain` (clés `geo_evo_cats`/`geo_evo_brain`), `spriteEvo`, `spritePts(sprite, level)` (points de base + 20 % × niveau, minimum +1), `evoCost` (prix d'achat ; 12 pour un personnage de défi), `tryEvolve`. `sprite.pts` reste le point de BASE ; tout affichage/combat du joueur passe par `spritePts`. Bouton « ⬆ Évolué/Ultime · N ⭐ (+X ❤️) » sur les cartes de la boutique, dévoilement à chaque montée. `applyEvoLook(container, sprite, level)` pose les classes `evo-1/evo-2` + `data-evo-clan` + ★/étincelles (CSS `css/evolution.css`) : cadre, aura, étoiles, glitch brainrot niveau 2. `renderSpriteVisual`/`renderCreatureVisual` prennent un niveau optionnel (les adversaires passent 0). « Effacer ma progression » efface les évolutions.
- **Bataille** (`bataille.js`, `css/bataille-fx.css`) : le descriptif central est remplacé par des **effets sonores affichés** (`btSfx`, `#bt-sfx` : POW ! / ZIIIP ! / K.O. ! / HOP ! / +2 ❤️ / boost) avec secousse de l'arène ; `#bt-log` devient une zone `sr-only`. Déroulé ralenti (`BT_SPEED`, `btT(ms)` : préparation, charge/tir, impact, lecture des points, K.O., remplaçants, soutien ; ≈ 8 s attaque + riposte ; les tests mettent `BT_SPEED=0.05`). Les unités portent `base`/`evo` (`btMakeUnit(sprite, own)`) : l'adversaire n'évolue jamais.
- **Boost** : `btStartPlayerTurn` (tour 3, 6, 9…) pose un boost sur une carte du terrain (`bt.boost`), conservé jusqu'à usage ou K.O. du porteur ; touche sur la carte → phase `pick-boost` (panneau `#bt-boost`) : ✖️2 / 🎯 N fixes (N = double × facteur, facteurs `BT_BOOST_FACTORS` = 1, 0,7, 1,3 mélangés par paquet de 3) / sans boost ; verdict après coup (bon calcul / l'autre valait plus / pareil).
- **Tests** : `evolution_check.js`, `boost_check.js` (nouveaux) ; `battle_check`, `bataille_ui_check`, `reset_check` adaptés (un seul personnage offert, vitesse accélérée, boost). Régression et audits a11y/contraste passent.

## 37. Montée de niveau automatique : plus de question remplacée en cours de réponse (02/10/2026)
- **Bug** : l'avancement automatique changeait de niveau 700 ms après la 5e bonne réponse (`setTimeout`) et tirait une nouvelle question ; si l'enfant avait déjà touché le retour et lisait la question suivante, elle était remplacée sous ses doigts : son toucher tombait sur la nouvelle question, comptait faux et la série tombait à 0.
- **Correctif** (`orchestrateur.js`) : `pendingAdvance` mémorise la montée ; elle est appliquée au début de `nextPracticeQuestion` (quand l'enfant demande la suite), en un seul tirage, avec l'annonce « Niveau … débloqué ». Même principe pour le mode Manuel (`manualAdvanceLevel`). La série sans faute est conservée au changement automatique ; un changement de niveau ou de mode choisi à la main annule la montée en attente (et remet la série à 0, comme avant).
- Tests : `avance_check.js` (le niveau ne change pas avant la question suivante, la question affichée reste stable, série conservée), `progress_check.js` adapté.

## 38. Écran rosé après la frénésie, « Reproduire » réservé au Facile (02/10/2026)
- **Chaleur (frénésie)** : après un palier puis une erreur, l'écran restait teinté. Deux causes dans `chaleur.css` : l'éclat de palier (`.heat-layer.surge::after`) revenait à pleine opacité une fois son animation finie (jamais retiré) ; le halo brainrot (`heatFlicker`) animait l'opacité même à chaleur 0. Corrigé (opacité 0 au repos, animations coupées à `data-heat="0"`, classe `surge` retirée). Test : `serie_check.js`.
- **Reproduire le modèle** : réservé au Facile (`levels:[0]`, grille 4×4). Nouveau mécanisme `familyAvailable(f, level)` (noyau.js), appliqué au tirage Aléatoire/Chrono (`familyKeys`), à la Révision et aux sujets faibles ; le mode Manuel utilisait déjà `levels`. « Trouver l'erreur » (déjà présent à 3 niveaux) prend la place en Moyen/Difficile. Test : `copie_niveaux_check.js`.
- **Tirage** : correctif d'un cas rare où la même activité pouvait sortir deux fois de suite (sac de tirage réduit à l'activité déjà affichée → nouveau sac).
- **Régler l'heure** : la petite aiguille a déjà 24 positions (heure pile ou demi-heure) à tous les niveaux, avec « piège » à 0 minute (la position intermédiaire est refusée) : voir §« 24 positions » plus haut et `regler_check.js` (1 200 cas) ; aucune modification.

## 39. Régler l'heure : la petite aiguille suit la grande (02/10/2026)
- **Problème** : à 8 h 10, il fallait poser la petite aiguille « comme si » il y avait 0 minute (crans de 15°) : peu intuitif et peu pédagogique.
- **Modèle** (`horloge.js`) : `m5rHourTick` = l'heure choisie (0–11), position affichée `m5rHourAngle()` = heure × 30° + minutes × 0,5° (`m5rMinutes()` d'après la grande aiguille). Plus de crans de 15° ni de tolérance (`M5R_HOUR_STEP`/`M5R_HOUR_TOL` supprimés) ; au doigt, l'heure retenue est celle dont la position AFFICHÉE est la plus proche ; au clavier, 12 crans. Vérification : bonne heure (`hour % 12`) et bonnes minutes. `hourHandHint` explique où elle doit être (« a dépassé le 8 sans atteindre le 9 »). Annonce lecteur d'écran : « sur le 8 » / « un peu après le 8 ».
- Tests : `regler_check.js` réécrit (angles 245°/255°/265°, trait dessiné, glisser au doigt, indice), `keyboard_check.js` et `uniform_check.js` adaptés. Remplace le §« 24 positions ».

## 40. Avancement automatique toujours actif (03/10/2026)
- Le réglage (case à cocher + choix 3/5/8/10) disparaît des Réglages : la montée de niveau est toujours active, après **5 bonnes réponses d'affilée** dans le niveau (modes Aléatoire et Manuel, jamais en Chronométré ; série sans faute conservée). `autoAdvanceEnabled`, `AUTO_ADVANCE_OPTIONS` et les clés `geo_auto_advance*` sont supprimés ; `autoAdvanceThreshold` (5) reste en variable interne que les tests relèvent pour l'éviter. Tests : `avance_check.js` (défaut 5, plus de réglage) et les tests qui coupaient l'avancement.

## 41. Nombres jusqu'à 1000 et calcul écrit : 8 nouveaux types de Quizz (03/10/2026)
- **Nouveau fichier** `src/js/nombres.js` (après `calcul.js` dans le manifeste) : 46 types de Quizz au total. Nombres (domaine `nombres`) : `blocs1000` (plaques/barres/cubes jusqu'à 999), `lettres` (`nombreEnLettres`, lettres ⇄ chiffres, soixante-dix / quatre-vingts), `plusMoins` (±10, ±100, ±1 aux frontières), `encadrer` (dizaines/centaines, arrondi), `droite` (droite graduée, flèche à lire). Calcul (domaine `calcul`) : `addition` et `soustractionPosee` (retenue / emprunt, explication colonne par colonne : `addExplain`, `subExplain`), `multiplier` (grille de points, addition répétée, partage, paquets).
- Chaque type a 3 niveaux, une `randomNote` décrivant ce que fait réellement chaque niveau, et passe par le tirage sans remise commun (signature = question + explication + choix).
- Test : `nombres_check.js` (250 questions par type et par niveau : une seule bonne réponse, choix distincts, résultat recalculé indépendamment, dessin non coupé ; orthographe des nombres ; domaines). `cours.md` (tableau des Quizz), `src/README.md` mis à jour.

## 42. Problèmes à deux étapes et mode Manuel en tuiles (03/10/2026)
- **Nouveau type** `probleme2` (`nombres.js`, domaine `calcul`, Moyen/Difficile) : 8 modèles d'énoncés à deux calculs (perdre puis gagner, deux achats, boîtes de gâteaux, paquets…), sans répétition (`pickFresh`) ; Moyen : additions/soustractions (≈ 30), Difficile : nombres jusqu'à ≈ 100 et multiplications. L'explication donne les deux étapes. 47 types de Quizz au total.
- **Mode Manuel** (`orchestrateur.js` `tileRow`, `css/base.css` `.tile-grid`) : le choix du thème devient une grille de 3 colonnes de tuiles (icône + nom court), le choix d'activité une grille de 2 colonnes (noms courts `label`, le nom long reste en info-bulle), « Un peu de tout » sur toute la largeur. La sélection garde un ✔ (pas seulement la couleur).
- Tests : `nombres_check.js` étendu à `probleme2` ; `manual_check`, `keyboard_check`, `uniform_check` revus.

## 43. Esthétique : admirer les personnages, cérémonie d'évolution, particules (03/10/2026)
- **Nouveau** `src/js/admiration.js` + `src/css/admiration.css` (après `boutique.js` / `evolution.css`). `showAdmire(sprite)` remplace l'ancien aperçu (`showSpritePreview` supprimé) : portrait en pied, inclinaison au doigt/souris (`--rx`/`--ry`, calques à profondeurs différentes : rayons, halo, ombre au sol, particules derrière/devant), toucher = saut + éclat + son, ◀ ▶ / flèches pour parcourir les personnages possédés, anneau d'étoiles 3D au niveau Ultime. Accès : bouton 🔍 sur chaque carte possédée (`.sp-admire`), toucher la carte, toucher la mascotte du clan (`#shop-mascot-panel`, clavier compris).
- **Cérémonie** `showEvolution(sprite, from, to)` (remplace le reveal pour les évolutions) : phases `charging` (tremblement, lumières qui convergent, `playEvoCharge`) → `boom` (flash, 2 ou 3 ondes de choc, secousse au niveau 2, éclats, `playEvoBoom`) → `shown` (étoiles une à une avec `playStarPing`, points qui montent). Un toucher saute à la fin ; Échap ; mouvement réduit = résultat direct.
- **Visuel permanent** (`applyEvoLook`, `evolution.css`) : 4 particules (niveau 1) ou 7 (niveau 2) qui montent le long du personnage, halo respirant derrière l'image (`.evo-halo`), rayons tournants au niveau 2.
- Piège rencontré : une image `<img>` déclenche un glisser natif (`pointercancel`) → `pointer-events:none` sur les images de la scène ; les `filter: drop-shadow` larges sont rognés dans un contexte 3D → l'aura est un calque à part.
- Tests : `admiration_check.js` (nouveau), `evolution_check.js` adapté (cérémonie, 4/7 particules, halo).

## 44. Révélation d'un nouveau personnage dans le style de la cérémonie d'évolution (03/10/2026)
- `showReveal` (boutique.js) garde ses deux temps (ombre qui tourne → balayage de couleurs) et reçoit, à l'impact (`burst`), la mise en scène de `admiration.js` : rayons tournants (`.rv-rays`), ondes de choc (`.eo-ring`), éclats (`fxBurst`), particules en continu à deux plans (`fxAmbient`, arrêtées à la fermeture ou au personnage suivant), `playRevealBoom`. Intensité `lv0/1/2` selon la rareté (commun / rare / épique et légendaire) ; au plus fort : 3 ondes, secousse, accord final, nom doré.
- Ancien éclat d'émojis (`.rv-spark`, `rvSpark`) supprimé.

## 45. Mode débogage protégé par un code (03/10/2026)
- « Tout débloquer » et « +50 ⭐ » ne sont plus visibles : le bouton « 🔧 Mode débogage » (Réglages) ouvre un champ de code (`#debug-code`, masqué). Le bon code débloque les outils (`debugActive`, variable en mémoire seulement : à ressaisir à chaque session, rechargement compris) ; un mauvais code vide le champ et affiche une alerte. Le bouton « +50 ⭐ » de la Boutique est supprimé (déplacé dans les outils de débogage). `plus50_check.js` remplacé par `debug_check.js`.

## 46. Écran d'accueil : le jeu de maths (03/10/2026)
- Le texte ne parle plus de « géométrie » : badge « Maths · CE1 », accroche « Le grand jeu de maths du CE1 », phrase d'accroche (nombres, calcul, formes, mesures, heure…), les 9 thèmes en pastilles (construites depuis `DOMAINS`, `buildSplashDecor` dans noyau.js, donc toujours à jour), symboles de maths flottants en fond (`#splash-bg`), titre plus grand, bouton dégradé avec reflet qui passe. L'animation du choc chat/brainrot et le chargement de l'image perso (`sp-wait`, `sp-go`, `sp-shake`) sont inchangés ; les nouveaux éléments entrent à la suite (pastilles en cascade).
- Écrans bas (< 680 px de haut) : pastilles masquées pour garder le bouton visible. Mouvement réduit : symboles figés.
- `lib.js` : `withPage({ splash:true })` laisse l'accueil affiché. Test : `accueil_check.js` (nouveau).
- (Résolu au §48 : nouvelle image d'accueil nette.)

## 47. Bannière Kawaii VS Brainrot (03/10/2026)
- `tools/banniere.py` compose `assets/branding/banniere.png` (1920×640) avec les images en pied existantes : 3 chats à gauche (fond rose, étoiles), 3 brainrots à droite (fond sombre, éclairs et lignes « glitch »), diagonale lumineuse, « VS » doré, titre et bandeau « Le jeu de maths du CE1 ». Personnages en autocollants (contour clair, ombre au sol). Non utilisée dans le jeu pour l'instant.

## 48. Image d'accueil nette (03/10/2026)
- `tools/banniere.py` produit maintenant deux images : `banniere.png` (1920×640) et `assets/branding/splash.png` (1280×720, 3 chats | 3 brainrots, coupe droite au milieu, VS centré, sans titre). L'ancienne `splash.jpeg` (128×72, floue) est supprimée.
- `tools/embed.py` encode aussi `splash.png` en WebP base64 (`SPLASH_IMG`, ~160 Ko) : l'image s'affiche donc aussi dans le jeu publié (fichier unique). `images-data.js` passe en premier dans `manifest.json` pour que `noyau.js` la lise.
- `trySplashCustomMedia` : vidéo `assets/branding/splash.mp4/webm` si présente, sinon image embarquée, sinon fichiers image, sinon dessin SVG.
- `splash_check.js` bloque aussi l'image embarquée pour tester le dessin de secours.

## 49. Audit des activités et 6 correctifs (03/10/2026)
- **Nouveau** `AUDIT_ACTIVITES.md` : inventaire des 12 familles et 47 types de Quizz, construction des questions, part d'aléatoire, amplitudes de nombres (annexe A mesurée), absence de bibliothèque de prénoms/objets, redondances, modèle cible « fiche d'activité » et feuille de route P0–P7 vers un éditeur pour adulte.
- **Correctifs** : « dix cent » dans les propositions de `lettres` ; arrondi d'un nombre terminé par 5 (`encadrer`) ; `milieu` Facile (bonne réponse toujours au 2e bouton) ; deux énigmes ambiguës (cercle/boule, cylindre/cercle) ; guide Boutique qui s'ouvrait pendant un chrono (`guideCanInterrupt`) ; texte du guide sur les séries.
- **Test** : `tools/tests/audit_check.js` (47 types × 3 niveaux, structure, ~12 800 recalculs indépendants, anti-régressions).

## 50. Bibliothèques de vocabulaire (P1 de l'audit) (03/10/2026)
- **Nouveau** `src/js/vocabulaire.js` (après `noyau.js`) : `PRENOMS` (14, filles et garçons), `OBJETS` (14, groupes `jeu` / `gourmand` / `fruit`, avec genre et emoji), `ARTICLES` (10 choses à acheter), `COULEURS`, et des fonctions d'accord : `accords(prénom, objet)`, `phrase(gabarit, variables)` (`{nom} {il} {Il} {at} {obj} {seuls} {chacun}` ; une clé inconnue lève une erreur), `unArticle`, `nbObjet`, `nbObjetCouleur`, `prenomAuHasard`, `objetAuHasard`, `deuxDifferents`. Ajouter un prénom ou un objet = une ligne.
- **Migrés** : les 6 gabarits de `vie` (calcul.js) et les 8 de `probleme2` (nombres.js) tirent leurs prénoms, objets, articles et couleurs dans ces listes (plus aucun prénom écrit en dur). Accords corrects (« Elle en perd », « a-t-il », « une gomme », « toutes seules »), et « 1 bille rouge » au lieu de « 1 billes rouges » (défaut ancien de `vie`). La logique de calcul et les plages de nombres ne changent pas.
- Test : `vocabulaire_check.js` (listes, accords, 1 800 énoncés, aucun prénom en dur dans `src/js/`).

## 51. Les mascottes dans les problèmes ; l'écran de question tient sur un téléphone (04/10/2026)
- **Mascottes** : `vocabulaire.js` ajoute `mascottes()` (lues dans le catalogue de la boutique : 35 kawaii = filles, 35 brainrots = garçons) et `toutesLesPersonnes()`. `prenomAuHasard()` tire une fois sur deux un prénom d'enfant, une fois sur deux une mascotte (« Baguetto Montone a 12 billes. Il en perd 3… », « Pétale a-t-elle… »). `vocabulaire_check.js` étendu (accord, noms uniques, 70 mascottes vues).
- **Écran de question sur téléphone** (retour : « je dois scroller pour afficher les boutons ») : la cause était l'illustration carrée (200×200) qui prenait toute la largeur (≈ 320 px de haut) plus un en-tête de 4 rangées. Maintenant :
  - l'illustration (`.shape-wrap`, `.deform-wrap`, `.stage`) est **élastique** : elle prend la place qui reste (au moins 92 px, au plus 260/300 px) et rétrécit pour laisser les réponses et les boutons à l'écran, y compris après une réponse (retour + explication) ;
  - tant qu'une épreuve est affichée, l'appli fait la hauteur de l'écran (`.app:has(…)`, `100dvh`) ; en dernier recours c'est la carte qui défile, pas la page ; la Boutique, la Bataille et les Réglages défilent comme avant ;
  - en-tête resserré sous 780 px de haut (marges, boutons Aléatoire/Révision/Chronométré sur une ligne, consigne plus serrée) ; réponses en dessin plafonnées (`11,5 dvh`) ;
  - la pastille de série devient « 🔥 Série : 3 / 20 » sur petit écran (« sans faute » dès 400 px, paliers « (20 · 25 · 30) » dès 441 px) pour tenir sur la ligne de l'étiquette.
- **Test** : `fit_check.js` (nouveau) mesure, à 360×640, 390×664, 375×667 et 412×760, les 12 familles et les 47 types × 3 niveaux, avant et après une réponse : la page ne défile pas et tous les boutons sont visibles (`--all` : 6 tirages par cas).
- `drag_check.js` rendu stable : il glissait toujours vers la droite et butait parfois sur le bord de la figure ; il glisse maintenant vers le centre.

## 52. Décisions pour l'éditeur d'activités (04/10/2026, documentation seule)
- `AUDIT_ACTIVITES.md` §9.4 / §10 / §11 : architecture **modulaire par paquets JSON** (`kvb-pack`) avec fournisseurs interchangeables (`appareil`, `fichier`, puis `lien` et `cloud`), activités de type `gabarit`, `fixe` (questions écrites à la main) et `réglage` ; aucun code dans un paquet ; validation à l'installation ; progression de l'enfant gardée sur l'appareil par défaut. Parent et enseignant = même rôle. Aucun code de jeu modifié ; chantier en pause jusqu'aux tests en conditions réelles.

## 53. Raretés, points et compétences de personnage (04/10/2026)
- **Demande** : peur de l'effet addictif → pas de gatcha ; on garde l'achat direct et on code le concept de compétences.
- **Raretés** (`boutique.js`) : commun (SVG) / rare (image dans `CUSTOM_IMG`) / défi. Plus de statistiques par rareté : `mkSprite` donne
  5–7 points aux communs et 9–11 aux rares (+ numéro % 3). Achat et évolution : 10 ⭐ un commun, 20 ⭐ un rare (≈ 900 ⭐ par clan, évolutions comprises ; 1 seul personnage offert). Évolution : +20 % (au moins +2).
- **Pas de migration** : les clés de sauvegarde ne changent pas.
- **Reveal** : la couleur de rareté (halo `.rv-aura`, pastille `.rv-rarity`) apparaît à la moitié de l'animation (`REVEAL_TINT_MS`).
- **Compétences** (`competences.js`, nouveau) : 10 compétences (doubler/fixe, complément, table, doubles, moitiés, plus grand, heure,
  monnaie, partage, suite), 7 personnages chacune (`SKILL_BY_ID`). Niveau 0 : ×2 tous les 3 tours ; Évolué : ×2,5 ; Ultime : ×2,5 tous les 2 tours.
  Un commun gagne sa compétence au niveau Ultime (`skillFor`). Remplace le boost global.
- **Bataille** (`bataille.js`) : panneau `#bt-skill` (3 propositions, option « sans la compétence »), `btMakeProc`, `btSkillResult` ; bonne
  réponse = gros dégâts, erreur = dégâts normaux. Cartes : icône de compétence, `.skilled`.
- **Tests** : `skills_check.js` (ex-boost_check), `competences_check.js` (8100 questions vérifiées par oracles), `evolution_check`,
  `reveal_check`, `guide_check`, `battle_check`, `bataille_ui_check` mis à jour.
- **Docs** : `cours.md` (raretés, compétences, évolutions, reveal, guides), `PROJETS.md`, `src/README.md`.

## 54. Boutique à jour des étoiles (04/10/2026)
Bug : les étoiles gagnées s'affichaient en haut mais pas dans la Boutique (compteur et boutons « Acheter » restaient à l'ancien total) tant qu'on ne changeait pas de clan, seul moment où elle était redessinée. Désormais `showTab('shop')` redessine la Boutique à chaque ouverture, et `addStar` la redessine si elle est déjà ouverte. Test : `shop_refresh_check.js` (échoue sur l'ancienne version, passe sur la nouvelle). Au passage : `numChoices` et `bigNumQuestion`, utilisés par le thème Nombres, déplacés de `calcul.js` vers `noyau.js` (retirer Calcul cassait Nombres, vu par `theme_removal_check.js`) ; `golden.js` identique avant/après.

## 55. Audit P2 (partiel) : niveaux réels pour Solides et Monnaie (04/10/2026)
- `solideNom` : Facile = 5 solides simples (cube, pavé, cylindre, cône, boule), Moyen = 8 (+ pyramide, tétraèdre, prisme triangulaire), Difficile = 12 ; les mauvaises réponses sont prises dans le même niveau (`SOLIDE_NOM_LEVELS`).
- `solideCompte` : 3 / 4 / 9 polyèdres selon le niveau (`SOLIDE_COMPTE_LEVELS`).
- `monnaie` : Facile 2 pièces (1, 2, 5 €), Moyen 2-3 (≤ 10 €), Difficile 3-4 (≤ 20 €) (`MONNAIE_LEVELS`) ; le dessin à 4 pièces sert enfin.
- Notes de réglage corrigées (solides, énigmes : 44 après retrait de 2 doublons) ; `QCM_DISPLAY_ORDER` supprimé (ordre = ordre d'enregistrement) ; commentaire des formes cibles de Déformer.
- Test : `niveaux_check.js`. Reste de P2 (objet `params`, `randomNote` générée) rattaché à P4.

## 56. Audit P3 : hasard à graine, dessins reproductibles (04/10/2026)
- `noyau.js` : `rnd()` (hasard des questions), `mulberry32`, `withSeed(graine, fn)` (générateur à graine + sacs « sans remise » vierges, puis tout est remis comme avant). `pick`, `rand`, `randInt`, `shuffle`, `pickFresh` passent par `rnd()` ; les 8 fichiers de questions n'utilisent plus `Math.random()` (les effets visuels, si).
- Le dessin ne tire plus rien : formes (Côtés/Sommets/Nom), orientation des solides, décalages des objets de Dénombrement, couleurs/tailles/rotations de l'Intrus, longueurs des branches d'Angles sont tirés dans `generate` ; redessiner = même image.
- Test : `seed_check.js` (47 types × 3 niveaux × 6 graines : même graine = même question et même image ; graines différentes = questions différentes ; garde-fou contre `Math.random()` dans les fichiers de questions).
- Ouvre la voie aux questions « fixes » et aux aperçus de l'éditeur (P6) : « tester 20 questions » = 20 graines.

## 57. Audit P4 : moteur de fiches et 6 activités de calcul migrées (04/10/2026)
- **`gabarits.js`** : `registerTemplateType(fiche)`. Évaluateur d'expressions maison (priorités, `?:`, fonctions nommées ; ni `eval` ni code saisi), variables (`int`, `pick`, `any`, dérivées), contraintes `where` (rejet borné), formes pondérées par niveau, fausses réponses (`extras`), textes `{expr}`, scène `equation`, **note de réglage générée** depuis les réglages de niveau, **validation de la fiche** à l'enregistrement.
- **`fiches-calcul.js`** : `calc`, `soustraction`, `doubleMoitie`, `complement`, `tables`, `addition` décrits par des fiches ; l'ancien code (fonctions `gen…`, `CALC_LEVELS`, `eqQuestion`) est supprimé. Mêmes plages, mêmes explications, mêmes oracles (`audit_check` inchangé et vert ; `gabarits_check` mesure les plages).
- Le test a trouvé un défaut réel du moteur avant livraison : un nom comme `constructor` était pris pour une expression déjà compilée (cache à prototype) ; corrigé (caches et environnements sans prototype).
- Reste (étapes suivantes) : `soustractionPosee`, `comptage`/`blocs1000` en fiches ; objet de niveaux pour les autres types ; scènes réutilisables (P5).
- Les 6 types s'affichent désormais après les autres types de calcul dans les listes (ordre d'enregistrement).

## 58. Audit P4 (suite) : soustractions posées en fiche, scène de blocs partagée (04/10/2026)
- `soustractionPosee` migrée en fiche (7 activités par fiche) ; ancien code supprimé de `nombres.js` ; fonctions `borrow` et `explainSub` ajoutées aux fonctions nommées des fiches.
- `blocksQuestion(hu, te, un)` (nombres.js) : une seule scène et une seule question « Quel nombre est représenté avec ces blocs ? » pour `blocs1000` et pour le Dénombrement visuel (Moyen/Difficile) ; les deux dessins en double sont fusionnés (les blocs de `comptage` sont un peu plus petits, comme ceux de `blocs1000`). Les identifiants de types ne changent pas : réglages et historique conservés.
- Tests : `gabarits_check.js` étendu (soustractions posées, plages des blocs).

## 59. Audit P5 (début) : scènes réutilisables, 10 activités en fiches (04/10/2026)
- `gabarits.js` : registre `SCENES` (`equation`, `blocks`, `scatter`, `grid`, `emoji`). Chaque scène a `make` (tout le tirage, une fois) et `draw` (aucun tirage : redessiner = même image) ; une fiche l'appelle par `scene:{type, …}` ; la validation refuse une scène ou un paramètre inconnu.
- Migrés en fiches : Dénombrement visuel (`comptage`), Compter jusqu'à 1000 (`blocs1000`), Multiplier/partager (`multiplier` : grille, additions répétées, partages, paquets). Le code des blocs, qui existait en deux exemplaires, est maintenant une seule scène ; `blocksQuestion` disparaît.
- Les 10 activités par fiche : 6 du §57 + soustractions posées + ces 3. Plages inchangées (`gabarits_check`), `audit_check` et `seed_check` verts.
- Reste de P5 : scènes `numberline` (droite graduée), `clock`, `fraction`, banque de texte (calendrier, énigmes, unités, durées).

## 60. Audit P5 (suite) : droite graduée et Comparer en fiches (04/10/2026)
- Moteur : littéraux texte (`'<'`) dans les expressions, `options` (réponses non numériques, 3 boutons) et scène `numberline`.
- `droite` (6 formes : pas 1 ; 10 ou 20 ; 100, 50, ou 10 entre deux centaines) et `compare` en fiches ; anciens `genDroiteQuestion` et `genCompareQuestion` supprimés. 12 activités par fiche.
- **Note corrigée par le code** : « Comparer » annonçait « plus souvent des additions » en Difficile alors que le code tirait 60 % aux deux niveaux ; la part est maintenant un réglage (`pExpr` : 0 / 60 % / 75 %) et la note est générée depuis lui.
- Tests : `gabarits_check.js` (pas et départ de la droite, flèche à la bonne graduation, signe recalculé, proportions d'additions).

## 61. Audit P5b : paquets d'activités (04/10/2026)
- **`paquets.js`** (avant `orchestrateur.js`) : format `kvb-pack` v1 ; deux sortes d'activités, `fixe` (questions écrites à la main, tirage sans remise, réponses mélangées par le jeu) et `gabarit` (une fiche de `gabarits.js`). Aucun code, aucune image (« dessin » doit être `null`) ; limites (300 Ko, 40 activités, 300 questions, textes courts).
- **Validation complète** à l'installation (structure, bornes, noms d'expressions, 200 tirages d'essai à graine par niveau : 2 à 4 propositions distinctes, une seule bonne, pas de « undefined »/« NaN ») ; refus avec message en français. Scènes bornées (`clampInt`), `somme` plafonnée : un paquet ne peut pas faire dessiner des millions d'éléments.
- **Registre** : installer / activer / désactiver / mettre à jour (version plus haute) / retirer ; ids `custom:paquet/activité` ; `refreshQuizTypes()` (orchestrateur) reconstruit niveaux et liste de réglages sans recharger. Une activité qui échoue à l'exécution est écartée et remplacée par une question normale.
- **Fournisseur `appareil`** = localStorage (`geo_packs`), re-validé à chaque démarrage ; **`fichier`** = import / export depuis Réglages → mode débogage (code adulte) → « 📦 Paquets d'activités ». Modèle : `exemples/paquet-exemple.kvb.json`.
- Test `pack_check.js` (≈ 60 contrôles : 20 refus, mise à jour, persistance après rechargement, import par fichier, activité qui plante, HTML dans un paquet reste du texte) ; il a trouvé un vrai défaut avant livraison (un paquet nettoyé n'était pas relu au démarrage).
- Prochaine étape : l'éditeur (P6) : écrire un paquet sans toucher au JSON ; section « Réglages » dédiée (le code adulte est pour l'instant celui du mode débogage).

## 62. Audit P6 : éditeur d'activités (04/10/2026)
- **`editeur.js`** (après `paquets.js`) : Réglages → mode débogage (code adulte) → « ✏️ Mes activités » → « Créer une activité ». Trois modèles : **une table de multiplication** (table de 2 à 12, « jusqu'à × » par niveau), **ajouter ou retirer un nombre** (1 à 99, plage par niveau ; en retrait, jamais de résultat négatif), **mes propres questions** (énoncé, bonne réponse, 1 à 3 mauvaises, explication ; jusqu'à 40).
- Titre, thème et niveaux (Facile / Moyen / Difficile) au choix ; **« 🔍 Tester 20 questions »** montre 20 questions d'essai avec bonne et fausses réponses (à graine fixe, rien d'enregistré) ; **« 💾 Enregistrer »** branche l'activité ; chacune peut être **modifiée** (les réglages d'origine sont gardés dans `meta`) ou **supprimée**.
- Les activités créées vivent dans **un paquet personnel** `perso.moi` (« Mes activités ») : mêmes validation, mêmes 200 tirages d'essai, même stockage (`geo_packs`) et même export que les autres paquets. Aucun nouveau format : `meta` (modèle + réglages, nombres seulement) est la seule addition au schéma `kvb-pack`.
- Logique séparée de l'écran : `editeurBuildAct`, `editeurApercu`, `editeurSave`, `editeurRemove`. Messages d'erreur en français (« Question 2 : écris l'énoncé. »).
- Test `editeur_check.js` (≈ 60 contrôles : réponses justes sur 3 tables et les 2 sens, 14 refus, enregistrer / modifier / supprimer, persistance, écran complet, HTML dans un titre reste du texte).
- Reste de P6 : choix du vocabulaire par fiche, modèles de calcul supplémentaires (doubles, compléments), audit d'accessibilité (axe-core) de l'éditeur.

## 63. Audit P5 (fin) : horloge, fractions, calendrier en fiches (04/10/2026)
- Moteur (`gabarits.js`) : scènes `fraction` (disque ou bande, k parts coloriées sur n) et `clock` (horloge à aiguilles) ; **banques de textes** `JOURS` et `MOIS` ; fonctions `at(liste, i)` (en tournant) et `others(liste, sauf, n)` ; **réponses de texte** (`wrong` : liste des fausses réponses calculée) ; **choix d'une figure** (`figures` : 4 dessins d'une même scène, le premier est le bon, le moteur mélange). Un paquet ou l'éditeur peut s'en servir (validation étendue).
- `fiches-temps.js` (nouveau) : **Lire l'heure** (3 niveaux, dont 0 h à 23 h avec le moment de la journée), **Choisir l'horloge** et **Calendrier** ; `fraction` ajoutée à `fiches-calcul.js`. Anciens `genHeureQuestion`, `genHeure24Question`, `genHorlogeChoixQuestion`, `genCalendrierQuestion`, `genFractionQuestion`, `drawFractionShape`, `textChoices`, `gcd2` supprimés. 16 activités par fiche. L'écran « Lire l'heure » (module 5) appelle la fiche `heure` en lui donnant son propre dessin (`generate(niveau, 'm5Svg')`).
- **Défaut ancien trouvé et corrigé** : en Facile, « Quelle figure a la moitié / le quart coloriée ? » n'était jamais posée (il manquait une 4e fraction différente : la question retombait toujours sur « Quelle fraction est coloriée ? »). La figure toute coloriée sert maintenant de mauvaise réponse en Facile ; la note de réglage disait déjà « demis et quarts ».
- Léger changement d'image : le calendrier et la pizza des fractions sont dessinés par la scène `emoji` (un peu plus petits, plus hauts).
- Tests : `gabarits_check.js` étendu (calendrier recalculé depuis l'énoncé, aiguilles dessinées = réponse, 4 horloges différentes, figure juste = fraction demandée, les deux sortes de fractions à chaque niveau, aucun guillemet parasite) ; `pack_check.js` (un paquet utilise banque, texte, horloge, figures ; scène non numérique refusée).
- Reste hors fiches (dessin propre à chaque activité) : énigmes, mesures, solides, géométrie, durées, monnaie.

## 64. Audit P6 (fin) : « à ma façon » et accessibilité de l'éditeur (04/10/2026)
- Quatrième modèle de l'éditeur : **« Une activité du jeu, à ma façon »** : on part de Calcul, Soustraction, Doubles et moitiés ou Comparer et on change la taille des nombres à chaque niveau (bornes et planchers vérifiés avec des messages clairs, ex. « En Moyen : un nombre de 10 à 100 »). L'activité du jeu n'est jamais modifiée : l'éditeur en enregistre une copie dans « Mes activités ». Changer d'activité de départ recharge ses réglages d'origine.
- **Accessibilité** : `a11y_audit.js` (axe-core, WCAG 2.2 AA, deux clans) couvre maintenant la liste « Mes activités », le choix du modèle, les 4 formulaires, l'aperçu et les messages d'erreur : 0 défaut. Clavier : le curseur arrive sur le titre à l'ouverture d'un formulaire, l'ordre de tabulation suit l'écran, et il revient sur « Créer une activité » après Enregistrer ou Annuler (`editeur_check.js`).
- Le choix du vocabulaire des énoncés n'est pas proposé : les énoncés restent ceux de l'activité (le vocabulaire commun vit dans `vocabulaire.js`, vérifié par `vocabulaire_check`). Les questions écrites à la main sont libres.
- P6 est terminé. Suite possible : P7 (fournisseurs lien / cloud, à cadrer avec le RGPD) ou P8 (éditeur de patrons).

## 65. Audit P8 : patrons de cube dessinés en cases (04/10/2026)
- **Paquets** : nouvelle sorte d'activité `patron` (`grille` « .X../XXXX/.X.. », 6 colonnes × 5 lignes au plus, de 2 à 10 cases d'un seul morceau, niveaux au choix). Le moteur 3D existant (`makeNet`, patron3d.js) calcule seul si le patron se referme : la réponse n'est jamais saisie. Les patrons rejoignent la famille « Patron → Solide » (`NET_DEFS`, groupe « 📐 Mes patrons », réglables niveau par niveau comme les autres) ; désactiver ou retirer le paquet les retire.
- **Éditeur** : 5e modèle « Un patron de cube à dessiner » : grille de cases (boutons à bascule, annonce vocale « Ligne 2, colonne 3 : case du patron », flèches du clavier), « 🔍 Tester le patron » (dit s'il se plie en cube ou pourquoi non, et le dessine), le dessin est recadré sur ses cases à l'enregistrement.
- **Test `patron_check.js`** : oracle indépendant (un dé qui roule sur les cases) comparé au moteur 3D sur **tous les assemblages de 2 à 7 cases** tenant dans la grille : aucun plantage, aucun désaccord, les 11 patrons de cube trouvés dans toutes leurs positions ; ensuite paquet, jeu et pliage d'un patron de paquet, 7 refus, éditeur (souris, clavier, erreurs). `a11y_audit` : 0 défaut.
- Reste de P8 : réglages des écrans propres (Mesurer, Horloge, ateliers) ; patrons de pavés et de pyramides (il faut des dimensions par colonne et par ligne).

## 66. Éditeur et panneau de paquets retirés des Réglages ; 9 activités de plus en fiches (04/10/2026)
- **Décision** : l'objectif n'est plus de laisser ajouter des activités, mais que la majorité des activités du jeu reposent sur des fiches (gabarits + variables). L'éditeur (`editeur.js`, `editeur_check.js`) et l'écran d'import/gestion des paquets sont supprimés des Réglages. Le moteur de paquets (`paquets.js`, format `kvb-pack`, types `fixe` / `gabarit` / `patron`) est gardé **sans écran** (testé par `pack_check.js`).
- **Moteur** (`gabarits.js`) : variables `{person}`, `{thing}`, `{color}` (champs accessibles en `nom.champ`) pour les problèmes à histoire ; `freshForms` (formes tirées sans remise) ; réponses numériques avec `suffix` ; scènes `cells`, `money`, `words`.
- **Migrées en fiches** (`fiches-nombres.js`) : numération, ordre, plus/moins, encadrer, lettres, suite de nombres, monnaie, problèmes de la vie, problèmes à 2 étapes. `calcul.js` supprimé, `nombres.js` allégé. Les fiches du temps (heure, horloge, calendrier) vivent dans `horloge.js` (le fichier `fiches-temps.js` est supprimé : il cassait le retrait du thème Horloge, vu par `theme_removal_check`). **25 types sur 47 reposent sur une fiche.**
- Tests : `nombres_check.js` (réponse recalculée depuis l'énoncé pour chaque activité migrée) ; `seed_check`, `theme_removal_check`, `pack_check`, `patron_check`, `a11y_audit` adaptés.
- Reste (22 types QCM de géométrie, durées, solides + écrans propres) : voir `AUDIT_ACTIVITES.md`.

## 67. Formes : côtés, sommets et nom en fiches (04/10/2026)
- Moteur : le thème Géométrie ajoute sa propre scène `shape` (`SCENES.shape`, déclarée dans `geometrie.js`, tire la forme à la génération, dessine sans rien tirer) et des fonctions de fiche `shapeSides`, `shapeVertices`, `shapeLabel`, `shapeNote`, `shapeSub`, `shapeNames`, `shapeList`. Le moteur reste indépendant du thème.
- `sides`, `vertices`, `name` sont des fiches (formes du niveau = paramètre `shapes`) ; anciens `genSidesVerticesQuestion`, `genNameQuestion`, `drawShapeGeneric`, `drawPolygon` supprimés. Notes de réglage générées. **28 types sur 47 en fiches.**
- Test `formes_check.js` : la réponse est relue sur le dessin (nombre de points du polygone ; carré / rectangle / losange par longueurs et angles), formes limitées au niveau, 4 réponses différentes, redessiner = même image.
- Reste en QCM : align, milieu, coord, angle, image, coordFind, codage, chasse, decodage, symVrai, enigme, suiteFormes, mesures, perimetre, intrus, symVisuel, duree, solideNom, solideCompte (plusieurs variantes chacun, dessins propres).

## 68. Suite de formes, mesures, périmètre, intrus en fiches (04/10/2026)
- `geometrie.js` déclare les scènes `suite` (cases avec « ? »), `ruler` (règle d'1 m), `perimGrid`, `perimRect`, `perimPoly` (le tour d'une figure) et `intrus` (quatre formes, une différente), plus des banques (`UNITE_TXT`, `UNITE_U`, `UNITE_N`) et des fonctions de fiche (`suiteSeq`, `mesLongs`, `mesFmt`, `perimNom`, `intrusPair`, `intrusExplain`, `cmList`…).
- `suiteFormes`, `mesures`, `perimetre`, `intrus` sont des fiches ; anciens `genSuiteFormesQuestion`, `genMesuresQuestion`, `genPerimetreQuestion`, `genIntrusQuestion` supprimés. **32 types sur 47 en fiches.**
- Léger changement d'image : la règle 📏 des unités est dessinée par la scène `emoji` (un peu plus petite).
- Test `formes_check.js` étendu : motif prolongé, mesures et périmètres recalculés depuis l'énoncé ou le dessin, intrus relu sur le dessin, sortes de questions par niveau.
- Reste en QCM (15) : align, milieu, coord, angle, image, coordFind, codage, chasse, decodage, symVrai, symVisuel, enigme, duree, solideNom, solideCompte.

## 69. Symétrie, énigmes et durées en fiches (04/10/2026)
- Scènes `symAxe` (figure + droite en pointillés), `symLeft` (moitié de figure sur grille + ligne miroir) et `symHalf` (une proposition de moitié droite, utilisée par `figures`) dans `geometrie.js` ; la fiche `duree` (dans `horloge.js`) s'appuie sur la scène `emoji`, des banques `DUREE_ICON/START/WHAT/N` et des fonctions `dureeT`, `dureeFmt`, `dureeWrong`, `dureeRetenue`, `minList`. Les paramètres de niveau (heures de départ, minutes, durées) sont des données de la fiche.
- `symVrai`, `symVisuel`, `enigme`, `duree` sont des fiches ; anciens `genSymVraiQuestion`, `genSymVisuelQuestion`, `genEnigmeQuestion`, `genDureeQuestion`, `labelChoices` supprimés (la banque `ENIGME_POOL` des 44 énigmes reste la donnée). **36 types sur 47 en fiches.**
- Test `formes_check.js` étendu : durées recalculées depuis l'énoncé, explication symétrique = bonne réponse, bonne figure = miroir de la moitié gauche (relu sur le dessin), 44 énigmes toutes atteignables.
- Reste en QCM (11) : align, milieu, coord, angle, image, coordFind, codage, chasse, decodage, solideNom, solideCompte.

## 70. Décision : arrêt de la migration vers les fiches (04/10/2026)
- **Bilan : 36 types sur 47 reposent sur une fiche** (gabarit + variables) ; le but « la majorité des activités » est atteint.
- **Analyse des 11 restants** (align, milieu, coord, angle, image, coordFind, codage, chasse, decodage, solideNom, solideCompte) : leur travail est de la géométrie procédurale (placer des points sur un quadrillage sans collision, vérifier un alignement, tirer des angles écartés d'un minimum, composer un solide) et un dessin propre. Une fiche ne saurait pas l'écrire : il faudrait mettre le même code dans des fonctions nommées, sans réduire le code ni rendre les niveaux plus lisibles. **Pas de gain, on s'arrête.**
- **Variantes à mutualiser** : aucune qui le justifie. Les variantes d'`align` (3 formes), `milieu` (formes ou repère) et `angle` (comparer, classer, droits) sont déjà des sous-fonctions d'un même type ; `coord` / `coordFind` / `codage` / `decodage` partagent déjà le quadrillage du repère. Les ateliers et écrans propres (Mesurer, Estimer, Déformer, horloge réglable, patrons) restent des familles.
- À reprendre seulement si une nouvelle activité arithmétique ou à texte (banque + variables) est demandée : on écrit une fiche (voir `src/README.md`).

## 71. Site installable (PWA) dans `docs/` (04/10/2026)
- `tools/build.py` écrit aussi le **site** : `docs/index.html` (page complète : doctype, viewport avec encoche, thème, polices **locales**), `docs/manifest.webmanifest` (nom, **plein écran** `display: fullscreen`, repli `standalone`, icônes 192 / 512 / maskable) et `docs/sw.js` (service worker généré, version = empreinte du contenu : le **mode hors ligne** met le jeu et ses polices en mémoire, et une nouvelle version remplace l'ancienne au rechargement suivant). `build.py --check` vérifie aussi `docs/`.
- Fichiers fixes : `docs/fonts/` (13 polices woff2 latin : Baloo 2, Nunito, Rubik, Bungee — plus aucun appel à Google) et `docs/icons/` (le chat kawaii, 4 PNG ; `apple-touch-icon` pour l'iPhone). `docs/.nojekyll` pour GitHub Pages.
- `index.html` (fragment de l'artefact) est inchangé : il garde ses polices Google.
- Hébergement : GitHub Pages sur la branche `main`, dossier `/docs` (à activer dans Settings → Pages), ou tout hébergeur statique (Netlify, Cloudflare Pages : dossier `docs`). Adresse https obligatoire pour l'installation et le hors ligne. La progression reste dans le navigateur (`localStorage`), propre à chaque appareil et à chaque adresse.
- Test `pwa_check.js` : page complète, manifeste et icônes, aucune ressource externe, service worker actif, polices chargées, **rechargement hors ligne** (réseau coupé).

## 72. Chronomètre : un seul « suivant » ; icône de l'appli = premier chat (04/10→07/10/2026)
- **Chronométré** : la question suivante arrive 5 s après la réponse (`COUNTDOWN_AUTO_NEXT_MS`, avant 0,9 s) ; passer à la main (toucher le commentaire, « Nouvelle activité ») **annule** le passage automatique : `nextPracticeQuestion` efface le minuteur en entrée (et `endCountdown` aussi). Plus de double saut. Test `chrono_suivant_check.js` (5 s, annulation, fin de chrono, parcours au doigt).
- **Icône** : le premier chat du jeu (Lavandou, `assets/cats/cat01.png`) remplace le chat dessiné ; `tools/icones.py` régénère `docs/icons/` (plein cadre et version « maskable » à 64 %). L'onglet utilise la même image (plus l'emoji) et la couleur du thème devient celle du fond de l'image (#CAC0E2).

## 73. Téléphone en paysage : barre à gauche et deux colonnes (07/10/2026)
- Nouveau `css/paysage.css` (chargé en dernier), actif pour `orientation: landscape` et hauteur ≤ 520 px : la barre du haut devient une **barre verticale à gauche** (mascotte-menu, thème, étoiles, bataille, réglages ; elle reste en haut quand on défile, le menu des niveaux s'ouvre à sa droite), les **modes** (Aléatoire / Révision / Chronométré) forment une seconde barre verticale à gauche de la carte, et chaque question se lit sur **deux colonnes** : énoncé + figure à gauche, réponses + retour + boutons à droite. La mascotte flottante est masquée. Le retour (explication) est plus compact pour tenir sous les réponses.
- `registerFamily` (noyau.js) regroupe le haut de chaque activité dans `.q-top` (transparent en portrait : `display:contents`, la mise en page portrait est inchangée). Les réponses visuelles (symétrie…) sont un peu plus petites en portrait (10,5 dvh) pour que « Symétrie : compléter » tienne sur 360×640.
- `fit_check.js` couvre aussi 844×390, 740×360, 667×375, 915×412, vérifie la largeur (pas de défilement horizontal) et qu'aucun bouton n'est caché dans une zone qui défile. Test `paysage_check.js` (barre, modes, colonnes, menu, barre fixe, portrait inchangé).
- Suite possible : tablette (colonne plus large, panneau latéral) ; boutique / bataille en deux colonnes.

## 74. Images d'évolution des chats ; niveau montré et mascotte au choix (08/10/2026)
- **12 nouvelles images** (chats 01 à 12, niveau *Évolué*), déposées dans `wip/`. `tools/evo.py` (correspondance image → chat + boîte du visage) écrit `assets/cats/catNN_evo1.png` (visage 256 px, recadré sur la tête) et `catNN_evo1_full.png` (image entière, fond étincelant gardé : le détourage le rendait translucide). `tools/embed.py` les embarque (`CUSTOM_IMG[id].e1 = {f, u}` ; `e2` pour Ultime plus tard), en WebP sans transparence (≈ +740 Ko ; les bords sont fondus en CSS, `.evo-art-img`). Correctif : `embed.py` ne prend plus `catNN_evo1` pour un personnage.
- **Affichage** (`boutique.js`) : `evoArt(sprite, niveau)` ; l'image d'un niveau **remplace** le cadre, l'aura et les étincelles (seule l'étoile reste) ; Ultime sans image propre montre l'image Évolué **avec** l'effet Ultime. `renderSpriteVisual` / `renderCreatureVisual` prennent un 4e/5e paramètre `imgLevel` (niveau de l'image, distinct du cadre). Les cartes de Bataille gardées en mémoire redessinent leur image quand le chat évolue.
- **Admirer** : boutons *De base / ★ Évolué / ★★ Ultime* (niveaux atteints) et **« ☆ Choisir comme mascotte »** : la mascotte retient le personnage ET le niveau (`mascotLvls`, clés `geo_mascot_lv_cats` / `_brainrot` ; absent = niveau le plus haut, qui suit les évolutions). Effacer la progression les oublie.
- Test `evo_images_check.js` (images par niveau, boutique, bataille, Admirer, mascotte, rechargement, effacement).
- Les autres images déposées (4 chiens, 4 lapins, en visage + en pied) ne sont pas encore utilisées.

## 75. Bataille : compétence jugée tout de suite, une seule fois (08/10/2026)
- **Défaut** : la réponse à la compétence n'était jugée qu'à l'attaque ; en retouchant sa carte après avoir répondu, on pouvait relancer la question autant de fois qu'on voulait sans s'en servir. Et « Doubler ou fixe » affichait le résultat du ×2 (« Dégâts ×2 (24) ») : plus rien à calculer.
- **Nouveau déroulé** (`btChooseSkill`, bataille.js) : la réponse est jugée au toucher et la compétence est **consommée**. Réussite → effet « 👍 BRAVO ! », bonus gardé dans `bt.armed`, cartes adverses mises en avant (`#bt-arena.bt-aim`, les nôtres s'effacent), l'attaquant est verrouillé jusqu'au choix de la cible. Échec → effet « 😕 RATÉ ! » (classe `miss`) avec la bonne réponse et l'explication, retour à `pick-attacker` : attaque normale, avec n'importe quelle carte. « Doubler ou fixe » : seul « ✖️ Dégâts ×2 » est écrit (le titre rappelle les points de la carte) ; le meilleur choix ou l'égalité = réussite, le moins bon = échec.
- `skills_check.js` adapté (échec immédiat puis dégâts normaux, cibles mises en avant, pas de relance, résultat du ×2 caché).

## 76. Team Kawaii : chiens et lapins (08/10/2026)
- Le clan « Chats kawaii » devient **Team Kawaii** à l'écran (boutique, bataille, bouton de clan, `cours.md`). Les identifiants internes (`cat13`…, `cats`, `geo_owned_cats`) ne changent pas : rien n'est perdu.
- **7 nouveaux membres** à la place des chats 13 à 19, qui n'avaient qu'un dessin généré par le code (leurs `.svg` sont supprimés) : **Postou** (chien facteur), **Vroumi** (chien à moto), **Kimono** (shiba karaté), **Bondi** (lapin qui saute), **Souplesse** (lapine gymnaste), **Frisette** (lapin à la brosse), **Carotin** (lapin jardinier). Rôles et compétences gardés (attachés à l'identifiant). Illustrés, ils deviennent **rares** (règle existante : 20 ⭐, 9-11 ❤️, compétence dès le départ) ; il reste 1 commun acheté chez les Kawaii (Céleste, cat20).
- `tools/kawaii.py` : visage (image visage, ou carré recadré dans l'image en pied) et en pied détouré (rembg, trous du pelage blanc rebouchés), puis `tools/embed.py`.
- Test `kawaii_check.js` ; `competences_check.js` prend cat20 comme exemple de commun.

## 77. Appli installée : mise à jour automatique ; classe visible des personnages verrouillés (09/10/2026)
- **Mise à jour** (`tools/build.py`, script d'enregistrement du service worker) : `sw.js` est demandé sans cache (`updateViaCache:"none"`), la vérification est refaite à chaque retour au premier plan (`visibilitychange` → `reg.update()`), et quand la nouvelle version prend la main (`controllerchange`) la page se recharge **une fois** toute seule. Il suffit donc de rouvrir l'appli (au pire deux fois si elle était déjà ouverte) : plus besoin de désinstaller. `pwa_check.js` simule une nouvelle version publiée (rechargement unique, ancienne mise en mémoire remplacée).
- **Boutique** : un personnage verrouillé montre sa **classe** (⚔️ Classique / 💖 Soutien / 🏹 Archer · ❤️ ?) ; seuls ses points restent cachés. `silhouette_check.js` adapté.

## 78. Grande fournée : les 70 personnages sont illustrés (09/10/2026)
- 97 personnages déposés dans `wip/` (visage carré + en pied « -vK »). **42 retenus**, pour la variété : Team Kawaii = Pinceau (cat20) et les 15 de défi (cat21-35 : 5 éléments — glace, air, cristal, lumière, terre — et 10 métiers différents, chiens / chats / lapins mélangés) ; Brainrots = br08-20 et br23-35 (26 animaux tous différents, et différents des brainrots existants). Noms : français pour les Kawaii, faux-italien pour les Brainrots (`boutique.js`, `assets/MANIFEST.md`). Rôles, compétences et défis gardés (attachés à l'identifiant) ; les anciens `.svg` de ces personnages sont supprimés.
- **55 de réserve** dans `wip/plus-tard/`, déjà découpés (`nom.png` + `nom_full.png`, originaux à côté), avec un nom proposé et la raison de la mise de côté (`NOMS.md`).
- `tools/persos.py` (choix → assets, reste → plus-tard ; découpage commun avec `tools/kawaii.py`).
- **Rareté fixe** (`COMMON_IDS`, boutique.js) : elle ne se déduit plus de la présence d'une image (sinon tout serait devenu rare et l'économie aurait doublé). Communs : Pinceau + br08-20 (10 ⭐) ; les autres achetables sont rares (20 ⭐). `cours.md` mis à jour.
- Poids : `embed.py` compresse un peu plus (en pied 400 px, WebP 78) : 70 personnages, index.html ≈ 4,3 Mo.
- Tests : `kawaii_check.js` (70 illustrés, noms uniques, 14 communs / 26 rares), `competences_check.js` (rareté par la liste).

## 79. Correctif : légende des « Durées » (09/10/2026)
- La légende sous le dessin des Durées affichait la formule (« dureeT(s) + ' + ' + dureeFmt(d) ») : dans la fiche, `caption` est un **texte à trous** (`{dureeT(s)} + {dureeFmt(d)}`), pas une expression. Erreur introduite au §69, que les tests ne voyaient pas (ils ne lisaient que l'énoncé).
- Tests : `formes_check.js` lit la légende des Durées ; `gabarits_check.js` vérifie pour **toutes** les fiches et les 3 niveaux qu'aucun dessin, énoncé, explication ou réponse ne montre de formule (appel de fonction, accolade, concaténation, undefined, NaN).

## 80. Priorité activité par activité, aussi en mode Aléatoire (10/10/2026)
- `progression.js` : un seul calcul de priorité par **activité** (famille, ou type de quiz) au niveau en cours (`progReviewWeight`) : jamais faite = 3 (« nouveau »), sinon 0,25 + 4 × part d'erreurs sur les 10 dernières + 1 si la dernière est fausse (« raté ») + 1 si moins de 5 réponses (« peu fait », `PROG_FEW`).
- **Révision** (`progReviewPick`) : écran pondéré par sa **meilleure** activité à travailler (avant : la moyenne, qui noyait une sorte de quiz ratée parmi les ~40 maîtrisées), puis l'activité 9 fois sur 10 parmi celles à travailler ; jamais deux fois de suite le même écran.
- **Aléatoire** (`progNudgePick`, appelé par `nextPracticeQuestion`) : à partir de 20 réponses au niveau, 25 % des questions (`NUDGE_SHARE`) vont à une activité nouvelle, peu faite ou ratée (étiquette « 🔁 à revoir » / « 🌱 peu pratiqué » / « ✨ pas encore fait ») ; pas en Chronométré ni pendant les questions ciblées des séries.
- **Séries** (`progWeakPick`) : les 3 questions avant un palier visent les **activités** les moins réussies (≥ 3 réponses, sous 90 %), et non plus un grand thème ; `forcedQcmDomain` supprimé (on impose le type de quiz).
- **Écran Progression** (synthèse) : « 🎯 Activités à travailler » (par activité, tous niveaux, `progActivityRows`) et « 🌱 Peu pratiquées » au niveau en cours ; explication des réglages.
- Mesuré (`priorite_check.js`) : une sorte de quiz ratée revient ≈ 27 % du temps en Aléatoire et ≈ 35 % en Révision, contre ≈ 1 % quand tout est réussi. `progress_check.js` adapté.

## 81. Écran de démarrage : l'animation attend la vérification des mises à jour (10/10/2026)
- **Défaut** : sur l'appli installée, l'animation du choc se jouait deux fois (au lancement, puis après le rechargement de la nouvelle version) ; et parfois la nouvelle version prenait la main avant que la page écoute (`controllerchange`) : pas de rechargement du tout.
- **Site installable** (`tools/build.py`) : en tête de page, `window.KVB_READY` (promesse) vérifie les mises à jour avant tout : pas de version en mémoire → on part ; pas de mise à jour → on part (au plus 2,5 s) ; mise à jour → on attend (au plus 8 s). `splashSettle` (noyau.js) attend cette promesse avant de lancer l'animation (l'artefact, sans elle, part tout de suite).
- **Rechargement** confié au service worker : à l'activation, s'il efface une ancienne version, il recharge les pages ouvertes (`client.navigate`). La page demande à une nouvelle version restée « en attente » de prendre la main (message `skip`), et se recharge elle-même si elle reste bloquée 1,5 s.
- `pwa_check.js` : une seule animation sans mise à jour, une seule après une mise à jour trouvée au lancement ; tolère les rechargements pendant les mesures ; stable (12 passages sur 12).

## 82. Bataille : modes Entraînement / Aventure, nouvelle fin de partie (10/10/2026)
- **Modes** (`btMode`, clé `geo_bt_mode`, rangée `#bt-mode-row` en haut de la préparation) : **Entraînement** = l'ancien combat (difficulté Facile / Normal / Difficile) ; **Aventure** = niveau par clan (`btAdv`, clé `geo_bt_adv`) : adversaires à `btAdvTarget(n) = round(30 × 1,1^(n−1))` points, +1 niveau par victoire, rien perdu à la défaite. Les points adverses sont ajustés à la cible (`btScaleTo`, même proportion pour toutes les cartes). Paliers nommés tous les 10 niveaux (`BT_TIERS`, un jeu de 10 noms par clan, puis « Mythe éternel 2 »…). Niveau et palier affichés en préparation (`#bt-adv-level`) et sur le terrain (`#bt-adv-badge`) ; message de fin : niveau débloqué, nouveau palier.
- **Fin de partie** : « Abandonner » caché ; « Nouvelle partie ↻ » demande « Tu gardes la même équipe ? » (`#bt-again-ask` : même équipe → nouveau combat, sinon retour à la préparation) ; « ↩️ Arrêter » à côté, retour aux exercices. Anciens « Rejouer » / « Changer d'équipe » supprimés.
- **Correctif** (déjà présent depuis §78) : en Entraînement Facile côté Brainrots, aucune équipe Kawaii n'était assez faible (ratio 0,96 au lieu de 0,8, `bataille_diff_check` en échec) : si l'équipe la plus proche s'écarte de plus de 5 %, ses points sont ajustés.
- Effacer la progression remet l'aventure au niveau 1. Test `aventure_check.js`.
- À surveiller : avec +10 % par victoire, la cible dépasse une équipe Ultime complète vers le niveau 15-20 (❤️ 100-180).

## 83. Bataille : places selon les déblocages, IA graduée, Aventure +3 par victoire (10/10/2026)
- **Aventure** : `btAdvTarget(n) = 30 + 3 × (n − 1)` (au lieu de +10 %). Combats de palier (`btAdvBoss` : niveaux 10, 20…, 👑) : IA Difficile ; sinon Normal.
- **Places** (`btLimits`, par clan, `BT_SLOT_STEPS`) : < 10 personnages débloqués → 5 (3/1/1) ; ≥ 10 → 6 (3 classiques + 3 soutiens ou archers, 2 du même au plus : `special`) ; ≥ 20 → 7 (3/2/2). `btFitLimits` : en ajoutant un soutien ou un archer au-delà des places partagées, le plus ancien de l'autre rôle sort. « Équipe complète » garde au moins un soutien et un archer. L'écran dit les places et le nombre de déblocages pour la suivante. Un seul soutien soignait par tour : corrigé au §84 (les deux soignent).
- **IA** (`btEnemyMoveScore`, `bt.ai` : 0 / 1 / 2 = difficulté de l'Entraînement) : Facile ≈ hasard ; Normal : achever (+4), ne pas perdre l'attaquant (−5) — c'était le comportement unique d'avant ; Difficile : + priorité de cible soutien (+3) puis archer (+2), bonus à l'achever, archers favorisés, moins de hasard. Note de l'écran de préparation selon la difficulté (`BT_AI_NOTES`).
- Test `bataille_ia_check.js` (places par clan, places partagées, IA sur scénarios fabriqués, palier en Difficile) ; `aventure_check.js` adapté (+3).

## 84. Bataille : deux soutiens, deux soins (10/10/2026)
- `btSupportTick` : à la fin du tour d'un camp, **chaque** soutien encore sur le terrain donne +2 à chacun de ses alliés (pas à lui-même) ; avec deux soutiens, chacun soigne l'autre. Cas rare (il faut qu'ils soient sur le terrain en même temps). Tests : `bataille_ia_check` (classique +4, soutiens +2), `nav_check` (formule générale).

## 85. « Nouvelle activité » : attente de 5 s, série perdue après 3 passages, −5 s en chrono (10/10/2026)
- `makeQuestionFlow` (noyau.js) : à chaque question, le bouton « Nouvelle activité » est grisé 5 s avec un compte à rebours (`SKIP_COOLDOWN_MS`, `flow.skip` ne fait rien pendant l'attente) ; `skipRun` compte les questions passées d'affilée sans répondre (remis à zéro à chaque réponse) : à la 2e, avertissement ; à la 3e (`SKIP_RUN_MAX`), `resetFreeStreak()` ; en Chronométré, chaque passage retire 5 s (`SKIP_CHRONO_COST_MS`) avec un message « −5 s ». Messages courts : `showSmallToast`.
- Tests : `cooldown_check.js` ; `lib.js` met l'attente à 0 dans tous les autres tests.
- `VALEUR_PERSONNAGES.md` : constat chiffré et propositions pour la valeur des personnages (échelle, évolutions, expérience, Aventure) — à décider, rien de codé.

## 86. Team Kawaii : les 23 personnages 3D passent en 2D (17/10/2026)
- 42 images déposées dans `wip/` : versions 2D (contour brun, aplats, fond pastel) de cat13 à cat35 (Postou … Pimpon). `tools/kawaii2d.py` : visage 256 px + en pied détouré (cutout de `tools/kawaii.py`) ; noms, rôles, compétences inchangés.
- 4 sans image en pied (Postou, Vroumi, Bondi, Fossile) : `embed.py` accepte désormais un personnage **visage seul** (`u` absent) ; `tryLoadFullBodyImage` montre alors le **grand visage arrondi** (`.sp-face-as-full`) au lieu du corps générique (un chat, incongru pour un chien ou un lapin).
- Brainrots inchangés (3D, communs pour la plupart). `kawaii_check.js` : visage obligatoire, en pied facultatif, Admirer sans corps générique.

## 87. Répartition égale des activités, priorité plus douce, arrêt du chrono avec accord (04/11/2026)
- **Cause du déséquilibre** : le tirage était par *écran* (famille) avec le Quizz à poids 3 ; en chrono, seuls 4 écrans sont chronométrés (Quizz, Mesurer, Estimer, Lire l'heure), donc ~50 % des questions tombaient sur longueur et horloge. Nouveau tirage par **activité** (`drawUnits`, `pickUnitFresh`, orchestrateur.js ; remplace `familyKeys`/`pickFamilyFresh`) : sac sans remise de toutes les activités du niveau (une par écran propre, une par type de quiz ; seulement les chronométrées en chrono), jamais deux fois la même d'affilée. Écart max de 1 tirage entre activités.
- **Priorité adoucie** (`progNudgePick`) : 15 % au lieu de 25 % (`NUDGE_SHARE`), au moins 4 questions entre deux (`NUDGE_GAP`), jamais juste après une faute, pas la même activité parmi les 8 dernières priorités (`NUDGE_MEMORY`, sauf s'il n'y en a qu'une à travailler). La Révision ne change pas.
- **Arrêt d'un chrono** (`quitCountdown`) : fenêtre d'accord (chrono en pause, `countdownPaused`) ; « Continuer » (ou Échap) reprend avec le temps restant ; « Arrêter » abandonne sans gain, ou, si l'objectif du défi est déjà atteint, termine la manche (`endCountdown` : étoiles, défi, personnages). `openInfoDialog` accepte un rappel de fermeture.
- Tests : `repartition_check.js`, `chrono_arret_check.js` ; `fresh_check.js` et `priorite_check.js` adaptés.

## 88. Leçons (bouton « ? ») et animations d'explication réglables, pliage de symétrie (10/11/2026)
- **Animations d'explication** (`pedagogie.js`) : `EXPLAIN_ANIMS` (patron, symétrie, déformer), Réglages → « Animations d'explication » (Oui / Non chacune, clé `geo_anims`), `animOn(id)`. Désactivée : le patron est plié aussitôt (`playFold`), la forme de Déformer saute à la bonne (`m2MorphTo`), pas de pliage de symétrie.
- **Pliage de symétrie à la correction** : `symFoldAnim(svg, build, axe, done)` retourne un groupe SVG autour de l'axe (scale(1 → −1) dans le repère de l'axe), puis `symMark` (vert / rouge) et `symVerdict`. Compléter la symétrie (`atSymFold` : réussi → tout vert ; raté → pliage sur la figure de l'enfant, puis la solution 1,8 s après) ; Axes de symétrie (`atAxeFoldAll` : chaque vrai axe tour à tour, ou la ligne verticale s'il n'y en a pas) ; Quizz : crochet générique `SCENES.x.reveal(svg, data)` appelé par `checkQCM` (`q.reveal` dans `genFromFiche`) pour `symAxe` (une copie de la figure se plie) et `symLeft` (la moitié gauche se pose à droite).
- **Leçons** : `registerFamily` ajoute un bouton « ? » (`.lesson-btn`) juste à droite de « Nouvelle activité » ; `updateLessonButtons` (fin de `nextPracticeQuestion`) le cache en Chronométré ou sans leçon ; `openLesson` ouvre la fenêtre d'information. `lecons.js` : 39 leçons pour les 58 activités (écrans et types de Quizz), adaptées au niveau, dessins SVG (horloge avec 12/3/6/9 et minutes 0/15/30/45, règle, quadrillage, blocs, disques, droite graduée, angles). Sur téléphone étroit, les 3 boutons restent sur une ligne (CSS `:has`).
- Tests : `lecons_check.js` (157 activités × niveaux), `pedagogie_check.js` ; `uniform_check.js` adapté (« ? » secondaire ; la solution de la symétrie arrive après le pliage).

## 89. Programme du cahier CE1 : 12 nouvelles activités (18/11/2026)
- D'après le sommaire du cahier de l'enfant (M1 à M57), ajout de ce qui manquait, en fiches (`src/js/fiches-cahier.js`, après fiches-nombres.js) : `barres` (schéma en barres : tout/partie, état final, état initial, transformation, 3 parties, comparaison, parties identiques, partage ; scènes `barres`, `barresComp`), `masses` (unité, balance en équilibre `SCENES.balance`, kg → g, comparer), `contenances` (unité, bouteilles `SCENES.bouteilles`, L → cL, verres pour 1 L, comparer), `situer` (`SCENES.situer` : ligne de 5 en Facile, grille 3 × 3 ensuite), `centimes` (`SCENES.pieces`, 1 € = 100 c, compléter jusqu'à 1 €), `tableMul` (`SCENES.tabmul`), `maisons` (`SCENES.maison` + tables d'addition), `tableau100` (`SCENES.tab100`), `fois10`, `dizainesTout`, `cercle` (`SCENES.cercle`), `completerForme` (`SCENES.completer`, 4e sommet d'un rectangle, d'un carré, d'un carré penché).
- Existant étendu : table de 6 en Difficile (`tables`), doubles/moitiés des centaines en Difficile (`doubleMoitie`).
- Moteur : variable `{obj:expr, fields:[…]}` (gabarits.js) pour lire les champs d'un objet tiré par une fonction de `TEMPLATE_FNS`. Réponses : plus de majuscule forcée sur un symbole d'unité (« g », « cm », « cL » ; `newQCM`).
- 12 leçons (`lecons.js`) ; leçons des tables (6) et des doubles (centaines) complétées.
- Pas fait : **tracer** (un segment, une règle graduée : M11, M30), qui demande une activité de tracé au doigt (voir PROJETS.md).
- Tests : `cahier_check.js` (2 100 tirages, réponses recalculées) ; `audit_check` (59 types ; 2 ou 3 réponses permises pour masses, contenances, cercle), `gabarits_check` (tables, doubles) adaptés.

## 90. Bilan mis en œuvre : questions corrigées, séance du jour, niveau par thème, lecture à voix haute, sauvegarde, valeur des personnages (27/12/2026)
Suite d'un bilan d'ensemble (mesures : ~7 % des questions avaient un défaut de langue ou de sens ; une activité ratée ne revenait qu'après ~62 questions en médiane).
- **Questions corrigées** : accords et élisions (`nb`, `deMot`, `unMot`, `leMot`, champs `de` / `que` / `deObj` dans `vocabulaire.js`), espace des milliers à l'affichage (`milliers`), masses plausibles (`MASSE_OBJ` avec bornes), billets réels, « Situer » sans animal cité parmi les réponses, explications du cercle. Test `langue_check.js` (31 800 questions relues par des règles).
- **Tests périmés** : cinq tests étaient en échec sans être lancés (`bataille_ui`, `header`, `domaines`, `evolution`, `manual`) ; remis à jour. Règle ajoutée dans CLAUDE.md : lancer **tous** les `*_check.js`.
- **Séance du jour** (`seance.js`) : 10 questions (2 notions suivies × 2, ≤ 3 à revoir, 1 nouveauté, des réussies au début et à la fin), question ratée reposée 3 ou 4 questions plus loin (2 reprises au plus), bilan `#seance-results`, +5 ⭐ une fois par jour, reprise dans la journée (`geo_seance`). Ouverte au lancement si elle n'est pas faite. **Mémoire des erreurs** (`geo_memo`) : 1, 3, 7, 15 jours, tous modes ; en Aléatoire, reprise ~4 questions plus loin (`retryQueue`) et priorité aux activités dues (`progNudgePick`).
- **Un niveau par thème** (`niveaux.js`, `geo_dom_levels`) : menu « 🌟 À mon niveau » (défaut) ; monte après 4 bonnes réponses d'affilée, descend à 3 fautes sur 5, point de départ tiré de l'historique. `globalLevel` = niveau de la question affichée (`levelFor`). Remplace la montée automatique globale de l'Aléatoire (supprimée) ; Facile / Moyen / Difficile du menu imposent un niveau fixe ; le Chrono a son choix de niveau.
- **Lecture à voix haute** (`voix.js`, `geo_voix`) : bouton 🔊 dans la bulle de chaque question et dans les leçons, `voixTexte` (signes, unités, heures en toutes lettres), réglage « Quand je touche » / « Automatique ».
- **Sauvegarde** (`sauvegarde.js`) : Réglages → « Sauvegarder ou restaurer » : fichier JSON ou code copié, copie vérifiée puis confirmée, annulation (`kvb_avant`). Dans un cadre (`SAVE_FICHIER`, version Claude), pas de bouton fichier : le téléchargement y est bloqué sans erreur.
- **Valeur des personnages** (options A + C de `VALEUR_PERSONNAGES.md`) : commun 10-14, rare 18-22, défi 20-34 ; Évolué × 1,4, Ultime × 2 (au double du prix) ; soutien +10 / +4 ; Aventure 60 + 6 par victoire.
- **Correctif** : la dernière équipe enregistrée perdait son 3e classique à la réouverture de la Bataille (`loadBtSel`).
- **Accessibilité** : 6 défauts axe-core corrigés, 0 restant.
- Tests : `langue_check`, `seance_check`, `niveau_theme_check`, `voix_check`, `sauvegarde_check` ; `lib.js` démarre les autres tests en Aléatoire + Facile (`withPage({depart:true})` : vrai démarrage). Adaptés : `avance`, `header`, `nav`, `paysage`, `progress`, `revision`, `aventure`, `bataille_ia`, `competences`.
- Mesuré : en Aléatoire, une activité ratée revient après 9 questions en médiane (contre ~62).

## 91. Essais de génération de personnages par IA (29/12/2026)
- Aucun changement dans le jeu. Trois images FLUX (Hugging Face) et une Nano Banana (Gemini) dans `wip/essais-2026-12-29/` ; Nano Banana nettement meilleur. Bilan, consignes, poids, API et suite : `IMAGES_IA.md`.

## 92. Douze nouveaux personnages Kawaii et réglages de l'équipe (29/12/2026)
- **Douze nouveaux** (cat36 à cat47 : Châtaigne, Chamalou, Chavalier, Abrachat, Super Chaussette, Chabatta, Pompitou, Corgivre, Potapin, Lunapin, Capybulle, Capyjama), rares (20 ⭐), avec une image propre aux trois niveaux. Images détourées des évolutions : `t:1` dans `CUSTOM_IMG` (pas de bords fondus).
- **Une seule source pour l'équipe : `src/js/equipe.js`** (gardé ou retiré, ordre, nom, rôle, compétence, obtention, points, offert au départ). Remplace les listes de `boutique.js` et `SKILL_BY_ID`. Un personnage retiré n'est ni affiché ni embarqué ; s'il avait été gagné il reste dans la sauvegarde et revient si on le remet. Un défi sans personnage compte comme obtenu. Le personnage offert est toujours possédé et remplace une mascotte retirée. Une équipe de bataille enregistrée oublie les personnages qui ont changé de rôle.
- **Page de réglages** (artefact privé « Réglages de l'équipe », source `tools/equipe.html`) : enregistre dans sa base (`equipe/cats`, `equipe/brainrot`, champ `liste`). Quand l'utilisateur dit « applique l'équipe » : lire les deux documents (`db_get`), écrire `{cats:[…], brainrot:[…]}` dans un fichier, `python3 tools/equipe.py appliquer <fichier>` (contrôle puis reconstruit), tester, fusionner, puis `python3 tools/equipe.py page <dossier>` et republier la page.
- `embed.py` encode en parallèle. Tests : `equipe_check` (nouveau) ; les autres jouent avec une équipe fixe (`tools/tests/equipe_reference.json`), donc un réglage ne les casse pas ; `lib.js` ne dépend plus d'un chemin absolu.

## 93. Douze nouveaux Brainrots (29/12/2026)
- **br36 à br47** : un animal dont le corps EST un objet, style film animé 3D, une image propre aux trois niveaux (IMAGES_IA.md § 13). Rares (20 ⭐), 18 à 22 points, rôles et défis du boost répartis. Total : 94 personnages, 47 par clan.
- `tools/nouveaux.py` fabrique les deux séries (`cats`, `brainrot`) en parallèle ; les Kawaii ressortent à l'identique.
- `index.html` passe de 6,8 à 9,5 Mo. La sélection de l'utilisateur (page de réglages) le réduira : un personnage retiré n'est pas embarqué.

## 94. Série 3 : 24 personnages de plus (29/12/2026)
- **cat48 à cat59 et br48 à br59** (IMAGES_IA.md § 14), rares, trois niveaux illustrés. Total : 118 personnages, 59 par clan.
- `tools/nouveaux.py` : ordre et cadrages de la série 3 dans `wip/serie3-2026-12-29/cadres.json`.
- `embed.py` : images en pied des évolutions en qualité 60 (au lieu de 70), transparence 40 (au lieu de 60). `index.html` : environ 13,8 Mo.
  **Limite : un artefact ne dépasse pas 16 Mo.** Avant une autre série, retirer des personnages (page de réglages) ou sortir les images du fichier unique.

## 95. Évolutions des anciens et reclassement (29/12/2026)
52 images d'évolution ajoutées aux 32 anciens gardés (IMAGES_IA § 15) : tous les personnages gardés ont leurs trois niveaux. `evo_images_check.js` vérifie
l'Ultime de Flammèche, puis le repli en lui retirant son image.
**Reclassement appliqué avec l'accord de l'utilisateur**, avec ses 38 retraits (19 par clan) : `wip/equipe-proposition.py` écrit la liste des deux clans pour `tools/equipe.py appliquer`.
Par clan : 40 personnages (1 offert, 8 communs, 16 rares, 15 défis), 18 attaquants, 11 archers, 11 soutiens, chaque défi du boost porté par 4 personnages.
`kawaii_check.js` contrôle maintenant l'équipe réelle (toutes les images de chaque gardé), sans nombre figé. Un personnage retiré mais déjà gagné reste dans la sauvegarde.

## 96. Nouvelle image d'accueil et symétrie sur petit écran (29/12/2026)
- Accueil : image Gemini « face à face » (IMAGES_IA § 16) dans `assets/branding/splash.png`. `tools/banniere.py` n'écrase plus ce fichier.
- `symVisuel` dépassait de 15 px en 360×640 : consigne complémentaire ramenée à une ligne (l'explication donnée après la réponse garde le détail). `fit_check.js` passe.

## 97. Arène de bataille plein écran (30/12/2026)
**Demandé par l'utilisateur, d'après la maquette (IMAGES_IA § 10) : visages pour choisir l'équipe, personnages en pied pour le combat.** Règles et moteur inchangés.
- `src/js/arene.js` + `src/css/arene.css` : `#bt-stage` couvre tout l'écran (terrain et fin de partie), décor de la maquette dessiné par le code (7 décors, aucune image en plus).
  Entraînement : décor au hasard, lumière selon la difficulté. Aventure : un décor par palier de 10 niveaux, de nuit au combat de palier.
- Portrait : adversaires en haut, équipe en bas. Écran large ou couché : face à face. Un cercle au sol dit l'état (vert choisi, rouge à viser, or compétence).
- Le réglage « Affichage des personnages en Bataille : tête / plein pied » est retiré (plus d'effet).
- Les Évolués de cat01 à cat12, peints sur fond noir, ont été refaits détourés le même jour (IMAGES_IA § 17).
- Test : `arene_check.js` (6 formats d'écran, question, attaque, arrêt du décor).

## 98. Débogage : choisir le montant d'étoiles, perdre un personnage (30/12/2026)
- Réglages → mode débogage : `#debug-stars-form` fixe le nombre d'étoiles (0 à 99 999) ; `#debug-lose` liste les personnages possédés (sauf les offerts), `loseSprite` retire possession, évolutions, place dans l'équipe enregistrée et mascotte. Étoiles non rendues. Un personnage de défi retiré redevient à gagner. Test : `debug_check.js`.
- Tests remis à jour : `evolution_check` et `admiration_check` attendaient encore le cadre et les particules d'évolution, remplacés par les images propres à chaque niveau ; `drag_check` attend une page stable avant de glisser. `cours.md` : coût d'un clan complet, environ 2 200 ⭐.

## 99. Images sorties de la page (30/12/2026)
**Demandé par l'utilisateur après une analyse du poids.** `index.html` passe de 16,5 à 1 Mo (0,28 Mo compressé) ; qualité des images inchangée.
- `tools/embed.py` écrit 481 fichiers WebP dans `docs/img/` (11,6 Mo), nommés avec une empreinte du contenu, et efface ceux qui ne servent plus ; `images-data.js` ne contient que leurs adresses (`IMG_BASE`).
  La page du dépôt lit `docs/img/`, le site lit `img/` (`images_a_cote`, build.py). L'artefact regroupe les images en 6 paquets (`images-cat-0.js` … `images-br-2.js`, un par clan et niveau), chargés avant le jeu ; test `artefact_check`. La limite de 16 Mo d'une page Claude n'est plus un souci.
- **Hors ligne** : `sw.js` garde les images dans une mémoire à part (`images-kvb`), conservée d'une version à l'autre. Elles se téléchargent après l'ouverture du jeu, reprennent à l'ouverture suivante si c'est interrompu, et une mise à jour ne prend que les nouvelles.
- Affichage : le dessin de secours ne paraît que si l'image manque ; une image arrivée après un nouveau dessin du conteneur est ignorée (`__tour`).
- Tests : `images_check` (nouveau), `pwa_check` (mise en mémoire, reprise, mises à jour, 481 images hors ligne).

## 100. Écrans cohérents : chaque information une seule fois (31/12/2026)
**Demandé par l'utilisateur** (bilan d'une vraie partie) : même phrase plusieurs fois à l'écran, calendrier 📅 « 17 juillet » sous « Quel jour vient avant mercredi ? », place identique pour toutes les questions.
- **Mise en page selon le contenu** (`ecran.js`, `ecran.css`) : énoncé seul en grand, ou figure en grand, ou dessins à choisir en grand. Figures recadrées sur leur contenu, réponses plus grosses, coupures de ligne propres (« 7 h 45 » reste entier). Après la réponse, sur petit écran, la consigne laisse sa place à l'explication.
- **Figures** : retirées quand elles recopiaient la question (`eq`, scènes `equation`, `words`, `emoji` supprimées). Nouvelles scènes : `posee` (opération en colonnes), `frise` (durées), `voisins` (jour ou mois d'avant / d'après), `sauts` (dans n jours), `objets`. Pièces et billets ne se chevauchent plus.
- **Consignes** : toutes relues. Les formules creuses et celles qui donnaient la réponse sont retirées ; restent les définitions, unités et légendes utiles. Les réponses de la balance ont leur unité.
- `titre` et `icon` dans les fiches ; un paquet qui contient encore `eq` est refusé avec un message.
- Symétrie : les quatre réponses de « compléter » tiennent sur une rangée et sont deux fois plus grandes ; verdict du pliage raccourci, placé sous la figure.
- Tests : `coherence_check` (nouveau) ; `gabarits`, `nombres`, `cahier`, `langue` et `pack` adaptés.
- **Relevé dans la partie du joueur, non traité** : horloges sans chiffres, difficiles à lire pour un débutant.

## 101. La mascotte a sa place (31/12/2026)
**Demandé par l'utilisateur** : en bas de l'écran, la mascotte était cachée par les réponses.
- Elle n'est plus posée par-dessus l'écran (`position:fixed`) mais **dans le pied de la question** : boutons ou retour à gauche, mascotte entière à droite (`placeMascot`, noyau.js ; `.q-pied`, interface.css). Sa taille suit la place (`--masc`) : jusqu'à 124 px pour un énoncé court, 100 px avec une figure, 84 px sous un long énoncé, 72 px sur un écran bas.
- Le retour (bonne ou mauvaise réponse) devient **sa bulle**. Textes raccourcis : « La réponse est en vert. », « Essai 1 sur 3 : corrige puis vérifie. » ; espaces insécables (`insecables`, vocabulaire.js).
- « Vérifier » prend sa propre ligne, sur toute la largeur. Chrono (réglage, résultats), Manuel et fin de séance : mascotte à la fin de la carte, en plus grand.
- Deux réponses seulement (g / kg) : elles occupent toute la largeur. Téléphone couché : inchangé (pas de mascotte en bas).
- Tests : `mascotte_check` (nouveau : 70 activités, 5 écrans, question et retour) ; `uniform`, `regler`, `deform_reveal` et `voix` adaptés.

## 102. Préparation de la v1 (01/01/2027)
**Demandé par l'utilisateur** : revue d'ensemble, sauvegarde stable et compatible avec d'autres jeux, préparation d'une application. Version 0.9.0 (`src/manifest.json`).
- **Horloges** (`horloge.js`) : chiffres de 1 à 12 en Facile et en Moyen sur tous les cadrans, aucun en Difficile (repères plus longs à 12, 3, 6 et 9). Aiguilles raccourcies (36 et 52) : elles ne touchent aucun chiffre.
- **Sauvegarde, format 2** (`stockage.js` nouveau, `sauvegarde.js` réécrit, `SAUVEGARDE.md`) : une part commune (étoiles, personnages, combats) et une part par parcours (`maths-ce1`).
  Les parcours d'un autre jeu sont gardés et rendus dans la copie suivante. Anciennes copies converties. Une copie automatique par jour de jeu (les deux dernières sont gardées), réparation d'une donnée abîmée, tout ou rien à la restauration.
  L'historique désigne le thème par son nom et non plus par son rang : on peut désormais ajouter ou déplacer un thème.
- **Base de l'application** (`app/`, `appli.js`, `build.py --app`, `.github/workflows/application-android.yml`) : Capacitor, aucune connexion possible, outils de test retirés, bouton retour d'Android,
  partage de la copie, double des données dans le téléphone. L'application d'essai se construit sur GitHub à chaque nouvelle version (première construction réussie le 01/01/2027) ; **elle n'a pas encore été essayée sur un téléphone**.
- **Réglages** : partie « Pour les parents », animations d'explication repliées, « À propos et confidentialité » (version, ce que le jeu retient).
- **Boutique** : bouton d'évolution sur deux lignes, « ⭐ à dépenser ».
- **Retiré** : chargement des images et vidéos depuis `assets/` (jamais utilisé depuis le § 99).
- **Corrigé** : un paquet d'activités abîmé dans la mémoire empêchait le jeu de démarrer. `cours.md` : nombre de personnages, raretés et réglages remis à jour.
- Tests : `horloge_check`, `stockage_check`, `appli_check` (nouveaux). `drag_check` n'est plus instable (une figure au hasard pouvait placer un autre coin juste au-dessus de celui qu'on glisse) ; `domaines_check` suit la nouvelle fonction `progDomain`.

## 103. Kawalouf : accueil, Mon espace et dix jeux (01/01/2027)
**Demandé par l'utilisateur** : pas de dépôt à l'INPI ni de vente pour l'instant (le jeu reste très probablement familial, tout débloqué) ; il manque une **identité** ; un menu préalable (classe, puis matière) sans
défilement ; un espace commun pour gérer le niveau de l'enfant dans toutes les matières et toutes les classes ; la liste des images à améliorer avec Nano Banana ; une première version des dix jeux, le jeu avant le visuel.
Version 0.10.0. **« Kawalouf » est un nom provisoire** : il s'écrit à un seul endroit, `nom` dans `src/manifest.json` (« | » marque le changement de couleur du logo) ; titre, logo, site, application et fenêtre « À propos » suivent.
L'identifiant des sauvegardes (`kawaii-vs-brainrot`) et celui de l'application (`io.github.jsoudeer.kvb`) ne changent pas.
- **Accueil** (`accueil.js`, `parcours.js`) : cinq classes, quatre matières, les jeux, Mon espace. Seuls les maths du CE1 s'ouvrent (`PARCOURS_PRETS`) ; les autres cases disent « Bientôt ». Classe gardée (`geo_classe`). 🏠 y ramène.
  La Boutique et la Bataille se referment sur l'écran d'où l'on vient (`ecranAvant`, `revenir`). Écran de démarrage simplifié : les pastilles des neuf thèmes sont retirées.
- **Mon espace** (`espace.js`) : collection, grille 4 matières × 5 classes, neuf thèmes avec niveau et avancement ((niveau + part des activités acquises) / 3). On peut choisir un niveau, le **garder** (`fixe` dans `geo_dom_levels`), ou lancer 5 questions.
- **Mission** (`missionLancer`, `orchestrateur.js`) : un jeu pose de vraies activités sur l'écran d'exercices, avec son bandeau ; les réponses comptent comme partout.
- **Les dix jeux** (`jeux.js` et `jeux-*.js`) : Équipe du jour (trois aides pendant la Séance), Diplômes (les 70 activités réparties entre les 80 personnages), Professeur, Expédition (9 lieux, 27 souvenirs), Tour, Orchestre (sons calculés),
  Qui est-ce ?, Marché (première saisie au clavier : `jeuClavier`), Duel en famille, Carnet (24 histoires, `histoires.js`). Mémoire : `geo_jeux`. La Bataille est la première tuile de la liste ; son bouton reste en haut pendant les exercices.
  Tous sont ouverts dès le départ, pour pouvoir les essayer ; idée laissée de côté : réserver ceux sans exercice (Orchestre, Qui est-ce ?) à l'après-Séance.
- **Images d'interface** : `IMAGES_INTERFACE.md` (73 noms, tailles, consignes, ordre, coût) ; il suffit de déposer `assets/ui/<nom>.png` et de lancer `tools/embed.py` (`UI_IMG`, `uiPicto`). Sans image, l'emoji reste.
- **Application familiale** : l'APK garde le mode débogage (« Tout débloquer », derrière son code) ; `build.py --app --magasin` l'enlève.
- Questions à choix : « deuxième chance » commune (`flow.encore`) ; `nivNoter`, `memoNoter`, `progNoter` enregistrent une réponse donnée hors de l'écran d'exercices.
- Guide d'accueil refait (classe, matière, jeux, Mon espace, puis les exercices). Bouton Retour d'Android : jeu → liste des jeux → accueil → quitter.
- Tests : `accueil_check` (réécrit), `jeux_check`, `jeux_fit_check` (36 écrans, six tailles), `images_interface_check` (nouveaux) ; `lib.js` entre tout seul dans les maths du CE1 (`withPage({ accueil:true })` pour rester sur l'accueil).

## 104. Faire vérifier les questions par une autre IA (01/01/2027)
**Demandé par l'utilisateur** : un bouton qui exporte x questions par activité en trois fichiers JSON (réponse libre, avec les choix, réponses du jeu), des consignes pour l'IA en début de fichier, les figures décrites avec des mots. Version 0.11.0.
- `src/js/export-questions.js` : bouton dans le mode débogage (`exportDialog`), tirage (`expQuestions(themes, n, graine)`), fichiers (`expFichiers`), consignes (`EXPORT_CONSIGNES`). Absent de la version magasin. Marche à suivre et format : `VERIFICATION_QUESTIONS.md`.
- Une question à figure donne maintenant les données de son dessin (`figure:{ type, d }`, posé par `gabarits.js` pour les fiches) ; `EXP_FIGURES` les décrit. 57 activités sur 59 sortent ; restent à part les deux à horloge, et les activités qui se font avec le doigt.
- `tools/verifier_questions.js` compare les réponses du jeu à celles de l'autre IA et écrit un rapport.
- `fichierDonner(nom, texte)` (sauvegarde.js) : enregistrer ou partager un fichier, commun à la sauvegarde et à l'export. Version Claude : copie seulement, les téléchargements y sont bloqués.
- Test : `export_questions_check` (toute scène décrite, réponse retrouvée depuis la description seule, mémoire de l'enfant inchangée, trois fichiers, comparaison).
- « Qui est-ce ? » : quand plus aucune question ne sépare les derniers personnages, le jeu le dit et propose de deviner (il affichait « Une autre question ? » sans question). `jeux_check` n'est plus instable.
- **Vu en relisant un lot, corrigé au § 105** : « Chasse aux formes » demande parfois « Combien de rectangles ? » alors que des carrés sont affichés ; or un carré est un rectangle particulier (la leçon le dit).

## 105. Première double vérification : 848 questions (01/01/2027)
**Fourni par l'utilisateur** : un lot de 848 questions (graine 35599, version 0.11.0) et les réponses libres de GPT-6 et de Claude Haiku 5.5. Version 0.11.1.
- **Aucune réponse du jeu n'est fausse** dans ce lot. Chaque désaccord a été refait à la main : Haiku 1 erreur (coordFind-12), GPT-6 37, souvent à la chaîne (nombre de l'énoncé recopié, « 0 c »). Les deux ont répondu sans les choix à « Quel nombre est pair ? » : défaut de l'export, corrigé.
- Un accord entre IA ne dit rien de l'énoncé : les défauts ci-dessous viennent presque tous de la relecture complète du lot, pas de leurs commentaires.
- **Corrigé** : chasse aux formes (plus de carré quand on compte les rectangles) ; soustraction posée (l'explication ajoutait l'emprunt en bas, la leçon l'enlève en haut : même méthode partout) ; « Trouve x » devient « ? » ;
  durées à partir de 8 h (il y avait « le film commence à 2 h »), « Le voyage en bus commence » ; prix plausibles (ni gomme à 7 €, ni règle à 26 €, des sacs de fruits) ; « enfants dans la cour » (il y avait 45 élèves dans une classe) ;
  unité dans les réponses de Maths de la vie ; explications vides (« 1/2 = 1/2 », « 500 g = 500 g ») ; × 10 : « chaque unité devient une dizaine » et plus « on ajoute un zéro » ; énigme du cercle (« une forme plate »).
- **Laissé** : partage de 10 objets dessinés en lignes de 6 et 4 (signalé par Haiku) : les ranger par 5 donnerait la réponse.
- `tools/verifier_questions.js` reconnaît « non », « aucune », « 🐼 » ou « panda », et range « triangle équilatéral » à part. Consigne ajoutée pour l'IA : ne pas répondre avec un programme.
- Test : `relecture_check`.

## 106. Les questions du CP et du CE1, toutes matières (01/01/2027)
**Demandé par l'utilisateur** : préparer les questions de tout le CP et de tout le CE1 ; on abandonne l'idée de réponses dites à voix haute. Version 0.12.0. **Rien de nouveau à jouer pour l'enfant** : ce sont les questions, pas les écrans.
- 199 activités écrites (`contenu.js` et `contenu-*.js`). Avec l'existant, par classe : CP 49 maths, 35 français, 37 découverte, 13 anglais ; CE1 80 maths (59 déjà jouables), 53 français, 49 découverte, 19 anglais.
- Six formats : choisir, toucher, ordonner, trier, relier, écrire. Les maths du CP reprennent des activités du CE1 avec des nombres plus petits (`repriseCP`) ; le signe × n'y apparaît jamais (« 4 fois 5 »).
- Calculé quand c'est possible (calcul, conjugaison, alphabet, calendrier, robot, masses) ; sinon des banques écrites et relues, dont 16 petits textes et 6 documents originaux. Secours, harcèlement et casque vérifiés sur service-public.gouv.fr ; comptines du domaine public.
- **Sans questions, exprès** : réponses à voix haute (Lecture minute, Lire avec le ton, Virelangues, Répète et compare), tracer, créer, rythme, tableaux célèbres (il faut des images). L'écoute reste, avec la voix de l'appareil ; l'anglais demandera de vrais enregistrements.
- « Exporter des questions » : huit cases classe × matière, thèmes à part, et un fichier **« À relire »** où tout est visible, à donner seul à une autre IA. Hors des maths, pas de fichier « réponse libre » (les choix sont toujours donnés).
  `tools/verifier_questions.js` compare aussi les listes et les rangements, et range les remarques d'une relecture, les erreurs d'abord.
- Absent de la version magasin (`@debug`). Accueil : l'anglais dit « Écouter et comprendre ».
- Test : `contenu_check` (30 000 questions bien formées, calculs, robot, calendrier, alphabet et paiements refaits autrement, citations retrouvées dans leur texte).
- **Reste à faire** : une relecture par une autre IA ou un enseignant, puis les écrans (PROJETS § 0).

## 107. Le CP et le CE1 jouables dans les quatre matières, et les profils (01/01/2027)
**Demandé par l'utilisateur** : retirer la Bataille de l'écran des exercices (elle est dans les Jeux) ; choisir son profil dans Mon espace, avec le prénom demandé à la première visite ; tenir compte de la relecture de Claude Haiku 5.5 ; intégrer les questions, avec la synthèse vocale tant qu'il n'y a pas de piste audio. Version 0.13.0.
- **Huit parcours ouverts** (`PARCOURS_PRETS`, stockage.js). Un seul à la fois ; en ouvrir un autre recharge la page (`parcoursOuvrir`, `stockOuvrir`) : tout repart des bonnes données. Chaque activité de `contenu.js` est un type de Quizz de son parcours (`registerQuizType(def, parcours)`) :
  Séance, niveaux, Progression, Mon espace et jeux marchent sans rien ajouter. Maths du CE1 : 21 activités de plus (91 en tout).
- **Six façons de répondre** (`formats.js`) : choisir, toucher, ordonner, trier, relier, écrire (pavé de chiffres, ou clavier de lettres avec accents : pas celui du téléphone, qui corrigerait). Deux essais, sauf pour « choisir » ; le conseil prend la place des boutons et s'efface dès qu'on corrige.
- **Dessins** (`contenu-dessins.js`) : file, robot, cubes, tableau, diagramme, balances, thermomètre, calendrier, plan de la classe, carte, circuit électrique (l'ampoule s'allume), animal et meuble. Plus aucune figure seulement décrite.
- **Écouter** (`voix.js`, `AUDIO.md`) : piste enregistrée si elle existe, sinon voix de l'appareil dans la bonne langue, sinon le mot s'écrit (anglais) ou se montre un instant (dictée). Jamais d'anglais lu par une voix française. Au CP, lecture automatique d'origine.
  Application Android : la page n'a pas de synthèse vocale, on passe par celle du téléphone (`@capacitor-community/text-to-speech`).
- **Profils** (`profils.js`) : six au plus ; ajouter, changer, renommer, effacer. La partie d'avant devient celle du premier prénom. Mémoire : `STOCK_SCHEMA` 3, clés par profil et par parcours (`SAUVEGARDE.md`).
- **Leçons** : une par activité (`lecons-contenu.js`) ; en anglais, la liste des mots, qu'on touche pour les entendre.
- **Jeux** : l'Expédition, les Diplômes et Le professeur posent des questions de la matière ouverte ; Bataille, Tour, Marché et Duel restent du calcul.
- **Relecture de Haiku** (4 fichiers, 6 remarques ; il précise que sa relecture est incomplète) : question de la famille réécrite, « surface de la Terre », étapes du gardien de phare présentes mot pour mot dans le texte, explication des jours anglais qui traduit ceux qu'on range, tables d'addition et de multiplication vraiment différentes selon le niveau.
  « Chaussure » a bien le son [s] : remarque fausse, mais le mot est remplacé, il prêtait à confusion.
- **Vu en jouant toutes les questions** : majuscules ajoutées aux lettres et aux mots à choisir (elles faussaient les questions de français) ; années coupées (« 1 976 ») ; fractions coupées en deux ; « Série : 0 / 20 » devient « 🔥 0 / 20 » sur téléphone, toutes les étiquettes tiennent sur une ligne.
- Tests : `parcours_check` (chaque activité jouée juste et faux, à chaque niveau, rien ne dépasse), `profils_check`, `ecoute_check` (nouveaux) ; `contenu_check`, `stockage_check` et une quinzaine d'autres adaptés. `page.bataille()` ouvre la Bataille dans un test.
- **Reste** : voir `PROJETS.md` § 0 (vraies voix anglaises, relecture complète, calcul du CP dans les jeux de combat).

## 108. KawaiiBrain, et les cinq classes jouables du CP au CM2 (02/01/2027)
**Demandé par l'utilisateur** : le premier des trois logos ; un premier toucher pour lire le pouvoir d'un compagnon, un deuxième pour le lancer ; les activités jusqu'au CM2, jouables tout de suite ; des lots de questions à donner à d'autres IA. Version 0.14.0.
- **Nom et logo** : `nom` dans `src/manifest.json`, cerveau rose dans `src/logo.svg`. `tools/icones.js` refait toutes les icônes à partir du logo. `SAVE_APP` et `appId` ne changent pas.
- **Compagnons** (Équipe du jour et Expédition) : premier toucher, une bulle explique le pouvoir ; deuxième toucher, il est lancé ; toucher ailleurs ou Échap ferme (`aideToucher`, `EXPE_AIDES`).
- **Douze parcours de plus** (`PARCOURS_PRETS` : 20). Environ 560 activités jouables du CE2 au CM2. Les cases « Bientôt » de l'accueil et de Mon espace ont disparu, avec leur code.
- **Programmes suivis** : maths et français de 2024-2025 ; découverte : CE2 « Questionner le monde », CM1 programmes de 2026, CM2 programmes de 2020, encore en vigueur en 2026-2027. Pas de pourcentages, de rapporteur ni de produit en croix avant la 6e.
- **Fichiers** : `contenu-maths2.js`, `contenu-francais2.js` (18 textes, 18 documents), `contenu-langue2.js`, `contenu-decouverte2.js`, `contenu-anglais2.js`, `lecons-contenu2.js`. `contenuPlus` ajoute une classe à une activité ; `reprise(classe, …)` remplace `repriseCP`. Une leçon peut avoir une version par classe ; sinon, celle de la classe d'avant.
- **Nombres à virgule** : touche « , » sur le pavé, « 3,5 » = « 3,50 » ; calculs faits en entiers, jamais d'arrondi de machine. Grands nombres écrits par tranches et en lettres jusqu'aux millions.
- **Conjugaison calculée** : 2e groupe, neuf verbes irréguliers, appeler, jeter, acheter, nettoyer ; passé simple, plus-que-parfait, impératif, accord avec être.
- **Dessins** : droite graduée, bandes de fractions, figure cotée, carreaux, deux droites, angle, opération en colonnes, division posée, courbe, motif qui grandit, planètes ; chacun décrit pour l'export.
- **Trouvé en vérifiant** : « il était venu » proposé à l'imparfait ; une monnaie rendue négative ; un faux programme de robot qui arrivait au but en sortant du quadrillage (aussi au CE1) ; 1/2 proposé comme faux quand 2/4 était juste ; des bonnes réponses trop longues, donc trop faciles à repérer.
- **Export des questions** : une ligne par matière, une colonne par classe.
- Tests : `calculs_check` (30 000 égalités refaites par un autre chemin, chaque famille résolue depuis son énoncé ou sa figure), `parcours_ce2_check`, `parcours_cm1_check`, `parcours_cm2_check` ; `contenu_check` couvre les vingt parcours.
- **Reste** : `PROJETS.md` § 0. Les jeux de combat gardent des calculs du CE1.

## 109. Deuxième double vérification : 14 128 questions, et des classes vraiment différentes (02/01/2027)
**Fourni par l'utilisateur** : un lot de 14 128 questions (894 activités × 20, graine 2701) avec les réponses d'une autre session de Claude, ses 245 doutes et son avis sur 887 activités ; une relecture du français CP-CE1 (une remarque). **Demandé** : un bouton « Tout sélectionner », et l'explication de l'écart entre les 17 880 questions annoncées et les 14 128 du fichier. Version 0.15.0.
- **L'écart** : 3 752 questions. 3 612 viennent de 352 activités qui n'ont pas 20 questions différentes (une question n'est jamais donnée deux fois) ; 140, de 7 activités qu'on ne sait pas décrire avec des mots. Le dialogue disait « 17 880 questions » sans prévenir : il dit « Jusqu'à … », puis « Il en manque X : … ».
  Défaut corrigé au passage : dès qu'un niveau d'une activité était épuisé, les deux autres s'arrêtaient aussi.
- **Export** : « Tout sélectionner / Tout désélectionner », et le nom d'une matière coche ou décoche sa ligne ; grands nombres écrits par tranches ; un fichier « à relire » et les réponses d'une IA suffisent à `tools/verifier_questions.js` pour comparer.
- **Réponses** : 13 308 identiques, 665 écrites autrement, 133 différentes, aucune réponse du jeu fausse parmi elles (93 programmes de robot sans les choix, le reste est une autre façon de dire). Une question impossible : le collier au prix négatif, corrigé.
- **Ambiguïtés corrigées** : milieu (« peut-être aucune »), angles droits de la maison, « ses » ou « ces » dans les dictées, « Dans combien de jours sera-t-on… », deux mots anglais possibles (la première lettre est donnée), consigne de « Ça rime ? », registres de langue, adjectifs qui ne vont pas avec leur nom, prix et courbes peu vraisemblables…
- **Critique principale : les classes se répétaient.** Questions présentes dans plusieurs classes, dans un lot de 20 par activité : 867 avant, 603 après. Ce qui reste est voulu (tables, accords, conjugaison) ou propre au CP-CE1.
  - Activités nouvelles : « De case en case » (CE2), « Coordonnées » (CM1, CM2 : points d'un repère).
  - Versions propres au CM : proportionnalité (vitesse, échelle, consommation), angles en degrés (90°), fractions égales dans les deux sens, prismes et pyramides, hasard, courbes, parenthèses ; propres au CE2 : sons, lettres muettes, ordre alphabétique, jours anglais, « Jacques a dit ».
  - Retirées, car identiques à la classe d'avant : numération, suites, maisons, monnaie, codage, deux activités de repérage, contenances et image au CE2 ; coordonnées du CE1 au CM. 882 activités au lieu de 894.
  - Banques agrandies : énigmes (+ 30), expressions (+ 24), indices (+ 24), mots croisés, tris de sciences et d'histoire, personnages, mots et phrases d'anglais (`EN3`, une liste par classe).
  - Vérifié dans le programme de cycle 3 de 2025, en vigueur au CM2 depuis la rentrée 2026 : le degré entre par l'angle droit, sans rapporteur ; les pourcentages et la simplification des fractions sont pour la 6e, donc absents.
- `contenu.js` : `noms:{ cm1:'…' }` donne à une activité un nom propre à une classe. Scène `repere` (`contenu-dessins.js`).
- **Écrans, vu en relisant les captures** (surtout sur petit téléphone) : après « trier » et « relier », l'explication répétait tout le rangement et cachait les réponses corrigées : il ne reste que la règle (`resume`, l'explication complète part dans l'export) ;
  un mot n'est plus jamais coupé en deux dans une case (« Interrogati-ve »), l'écriture rapetisse (`foAjuste`, `formats.js`) ; une phrase à trier ne recouvre plus la consigne ; les trois étiquettes du haut tiennent sur une ligne à 360 px ; « 2/3 = 10/? » ne se coupe plus.
- Suites de formes : l'arrêt tombe n'importe où dans le motif (la réponse était souvent la première forme).
- Tests : `export_questions_check` § 6, `contenu_check` (moins de 5 % de copies entre les classes, au moins 5 questions par activité), `calculs_check`, `formes_check`, `relecture_check`, `parcours_check` (mot coupé, réponses sur la question, étiquette sur la consigne).
- **Laissé** (avis relevés, pas encore traités) : `PROJETS.md` § 0, « Avis de la relecture du 02/01/2027 ».

## 110. Plus de variété, douze thèmes en maths, et les programmes lus un par un (02/01/2027)
**Demandé par l'utilisateur** : « dans découverte CE1 je suis souvent tombé sur le circuit électrique et la description d'une feuille, peut-être revoir l'algo pour bien diversifier » ; « en math, on doit scinder Calcul et Nombre, trop grande liste en manuel » ; a-t-on les programmes détaillés de l'année en cours et à venir ? Version 0.16.0.
- **Pourquoi ça se répétait** (mesuré : 120 questions de découverte CE1, en 12 ouvertures du jeu) : une activité sortait jusqu'à 11 fois, et l'électricité 9 à 11 fois. Quatre causes :
  1. le tour « chaque activité une fois » repartait de zéro à chaque ouverture et à chaque changement de niveau ;
  2. chaque liste était coupée en deux selon le niveau : pour la plante, il restait 5 parties dont 4 affichées, donc toujours la même question ;
  3. la Séance suivait deux notions quatre fois chacune, même peu ratées, pendant cinq séances ;
  4. quatre activités différentes parlaient d'électricité.
- **Nouveau fichier `variete.js`** : le jeu se souvient d'un jour à l'autre. Les activités passent de la plus ancienne à la plus récente (`activiteSuivante`), le thème change à chaque question, les sujets voisins sont écartés (`SUJETS`) ; dans une activité, ce qui n'a jamais été vu passe d'abord (`moinsVus`, mémoire `geo_vus`).
- **Séance** : une notion n'est suivie que si elle est vraiment ratée (moins de 80 %), deux fois par séance, trois séances au plus, puis elle se repose ; le reste va à ce qui n'a pas été fait depuis le plus longtemps. Aléatoire : une activité ratée revient une fois, huit questions plus loin.
- **Après** : en Aléatoire, les 48 activités sont vues, la plus fréquente 4 ou 5 fois ; aucune question posée deux fois. En Séance, toutes vues aussi (39 auparavant) ; seules les notions ratées reviennent, 8 ou 9 fois au plus sur 12 séances.
- **Banques allongées** : environ 900 lignes de plus, surtout en découverte du monde, du CP au CM2 ; les listes courtes sont complétées ou alternent plusieurs formes de question (`cMelange`). « L'ampoule s'allume-t-elle ? » et « Le circuit électrique » n'en font plus qu'une. Nouveau au CE1 : « Bien manger » (à quoi servent les aliments).
- **Douze thèmes en maths** au lieu de neuf : Nombres, **Fractions & décimaux**, Calcul & opérations posées, **Tables : multiplier & diviser**, **Problèmes & données** (avec la monnaie et les graphiques). 13 activités au plus dans un thème, au lieu de 27. Au CP : ni fractions, ni tables. Un seul découpage partout : Manuel, réglages, niveaux, Progression, Mon espace.
  - `STOCK_SCHEMA` 4 : chaque réponse déjà donnée suit son activité ; le niveau atteint en Nombres ou en Calcul est repris dans les thèmes qui en viennent. Rien n'est perdu.
  - Expédition : toujours neuf lieux ; la Plaine des Nombres et le Volcan du Calcul passent d'un de leurs thèmes à l'autre à chaque question (`LIEU_THEMES`). Le Marché suit le niveau des problèmes, la Tour celui des tables pour × et ÷.
  - Mon espace, petit téléphone : au-delà de neuf thèmes, le dessin se met à côté du nom.
- **Programmes** : tous lus sur education.gouv.fr (maths, français, sciences, histoire-géographie, langues, du CP au CM2). `PROGRAMMES.md` : ce qui s'applique cette année et à la rentrée 2027, les liens, ce que le jeu couvre et ce qui reste. Une trentaine de questions ajoutées pour les manques trouvés (rotation de la Terre, volumes, accès à l'eau, tonne, eau douce, Maastricht…).
- **Erreurs trouvées en relisant** : un « 29 février » en année courte (calendrier du CE1) ; deux droits de l'enfant qui allaient avec le même exemple ; « fleuve » proposé comme faux alors qu'il était juste.
- Tests : `variete_check` (nouveau : douze ouvertures du jeu de suite, 2 262 couples activité × niveau mesurés) ; `stockage_check` (schéma 4) ; une dizaine d'autres adaptés.
- **Reste** : suivre l'ordre de l'année de la classe (sommaires des cahiers à photographier) ; `PROGRAMMES.md` § 3, « reste ».

## 111. Les sources rangées par rôle (02/01/2027)
**Demandé par l'utilisateur** : des noms qui se trient, et une séparation entre le contenu, le carcan des exercices et les jeux. Rien ne change dans le jeu : la page produite était identique à l'octet près après le déplacement (seuls quelques commentaires ont changé ensuite).
- `src/js/` a sept dossiers : `socle`, `moteur`, `maths`, `contenu`, `personnages`, `jeux`, `ecrans` (`src/README.md`). L'ordre de chargement reste celui de `src/manifest.json`.
- Noms anciens, cités dans les sections précédentes : `contenu-X.js` → `contenu/X-cp-ce1.js`, `contenu-X2.js` → `contenu/X-ce2-cm2.js` (`francais` → `francais-lire-ecrire`, `langue` → `francais-langue`) ; `lecons.js` → `contenu/lecons-maths-ce1.js` ; `lecons-contenu.js`, `lecons-contenu2.js` → `contenu/lecons-cp-ce1.js`, `lecons-ce2-cm2.js`. `contenu.js` et `contenu-dessins.js`, qui sont des outils, sont dans `moteur/`. Les autres gardent leur nom.
- Les phrases sont sorties du JavaScript juste après : § 112 (et les deux fichiers par matière n'en font plus qu'un, sauf en maths).

## 112. Les textes dans des fichiers texte, et deux documents pour les parents (02/01/2027, version 0.17.0)
**Demandé par l'utilisateur** : sortir les textes des trois matières du JavaScript ; « générer un explicatif pour les parents des objectifs de chaque activité par niveau, ainsi qu'un compte rendu de l'avancement d'un enfant ainsi que des efforts à continuer » ; l'ovale du « ? » n'était pas homogène avec le reste.

**Les textes** (`src/contenu/`, mode d'emploi dans son `README.md`)
- Français, découverte et anglais : environ 8 200 lignes, un fichier par classe, une question par ligne. `tools/build.py` (`textes()`) les lit, les contrôle (réponse en double, explication oubliée, section absente ou jamais utilisée : message avec fichier et ligne) et les range dans `TXT`, à la place de `@textes` dans le manifeste.
- Le code les prend avec `txt`, `cBanque`, `cTri`, `cRelier`, `cOrdre`, `fTrous`, `aTrou` (`moteur/contenu.js`). Un seul fichier de règles par matière : `decouverte.js`, `anglais.js`, `francais-lire-ecrire.js`, `francais-langue.js`. En maths, `maths-cp-ce1.js` et `maths-ce2-cm2.js` restent : ce sont des calculs.
- Vérifié : 100 080 questions tirées avant et après avec les mêmes graines, aucune différence. `textes_check.js`.

**Pour les parents** (Réglages → Pour les parents ; `ecrans/parents.js`, `css/parents.css`, phrases dans `src/contenu/parents/`)
- **Compte rendu** (`rapportDonnees`, `rapportEcrire`) : 7 jours, 30 jours ou depuis le début, toutes matières et toutes classes. En bref, ce que l'enfant sait faire (acquis = 4 bonnes réponses sur les 5 dernières, comme dans la Séance), ce qui progresse (au moins 25 points de mieux), trois efforts au plus en détail (moins de 70 %, au moins 3 réponses ; quoi apprendre, quoi faire dans le jeu, une idée à la maison), le rythme, une phrase à dire à l'enfant (elle parle du travail, pas du talent), puis le détail par matière. Moins de 10 réponses : on le dit, sans chiffres.
- **Objectifs** (`guideEcrire`) : par classe et matière, l'objectif de chaque activité en une phrase et, pour chaque niveau, ce qui change et une vraie question du jeu (graine fixée : toujours la même, et la mémoire des contenus vus n'est pas touchée).
- Imprimer ou PDF, partager (un fichier HTML qui se lit seul ; feuille de partage du téléphone) ; dans la version Claude, copier le texte. Rien n'est envoyé ni écrit dans la mémoire.
- `TOUTES_FAMILLES` (noyau.js) : tous les écrans propres, même ceux d'un autre parcours. `parents_check.js` : une activité sans objectif fait échouer le test.

**Bouton « ? »** : même hauteur, même arrondi et même contour que « Nouvelle activité ».
