# Projets d'avenir

Ce qui reste à faire ou à envisager pour KawaiiBrain. Le travail déjà fait
est dans `HISTORIQUE.md` ; ce fichier-ci ne liste que l'avenir. Cocher (`[x]`) et dater une
ligne quand elle est faite, puis la reporter dans `HISTORIQUE.md`.

## 0. Feuille de route (01/01/2027)

Version actuelle : 0.16. **But** : un jeu familial fini, installé par un fichier APK où tout est ouvert. Vente, magasins, dépôt de marque : mis de côté par l'utilisateur.

**Pour clore ce chapitre**
- [x] Accueil (classe, matière), Mon espace, dix jeux : première version (HISTORIQUE § 103).
- [ ] Essayer les dix jeux en famille, régler ce qui est trop dur, trop long ou ennuyeux.
- [ ] Images de l'interface avec Nano Banana, dans une session dédiée : `IMAGES_INTERFACE.md`.
- [x] Nom : **KawaiiBrain**, logo et icônes (HISTORIQUE § 108).
- [ ] Renommer « MiaoStation 5 » (évoque une marque) seulement en cas de diffusion.
- [ ] APK : toujours signé avec la même clé (secret GitHub), pour s'installer par-dessus l'ancien sans rien perdre ; l'essayer sur un téléphone.
- [ ] Personnages retirés : les rendre à ceux qui les avaient gagnés (règle proposée : un personnage gagné ne disparaît jamais).

**Jeux : suites possibles**
- [ ] Carnet : 56 histoires restantes (24 écrites). Réserver les jeux sans exercice à l'après-Séance. Plus de questions dans Qui est-ce ?

**Du CP au CM2, quatre matières** : jouables (HISTORIQUE § 107 et 108)
- [ ] Retours de l'utilisateur sur les cinq classes et sur l'interface.
- [x] Première double vérification des cinq classes : 14 128 questions (02/01/2027, HISTORIQUE § 109).
- [x] Écrans des six formats, dessins, leçons, un rangement par parcours, plusieurs enfants sur un appareil.
- [ ] Anglais : enregistrer une personne anglophone (`AUDIO.md` : noms des fichiers, liste des textes). En attendant, la voix de l'appareil.
- [ ] Français : écouter sur un vrai téléphone les sons, les syllabes et les dictées ; enregistrer ce que la voix dit mal.
- [ ] Relecture par un enseignant (les IA ont relu les réponses et donné un avis, activité par activité).
- [ ] Bataille, Tour, Marché, Duel : des calculs à la mesure de la classe (sans × au CP, plus grands à partir du CE2). Aujourd'hui : ceux du CE1.
- [x] Banques allongées, mémoire de ce qui a été vu, thèmes de maths partagés (HISTORIQUE § 110). Restent courtes par nature : jours, couleurs, membres de la famille en anglais.

**Avis de la relecture du 02/01/2027, pas encore traités**
- [ ] De vraies images (animaux, paysages, tableaux) et de vrais extraits de musique : aujourd'hui des mots et des emojis.
- [ ] Symétrie : vrai ou faux avec la diagonale du rectangle ; quadrillages plus grands au CE2.
- [ ] Comparer avec une balance : des masses plus vraisemblables. Contenances au CE1 : la réponse est trop souvent « > ».
- [ ] Formes du CP : plus de triangles et de cercles, moins de rectangles. Cercle au CE2 : parler aussi du rayon.
- [ ] Quelques notions du CE1 sont au-dessus du niveau (à revoir avec les cahiers) ; au CP, « additionner » et « poser » se ressemblent.
- [ ] Plan de la classe plus réaliste ; déplacements codés sans aller-retour inutile.
- [ ] Remettre une phrase dans l'ordre : la majuscule et le point donnent le premier et le dernier mot.

**CE2, CM1, CM2 : ce qui manque encore**
- [ ] Géométrie à faire au doigt pour le CM (tracer, mesurer un angle, reproduire) ; patrons du pavé et du prisme ; diagramme circulaire.
- [ ] Plus de textes et de documents (6 par classe).
- [ ] Rentrée 2027 : nouveaux programmes de sciences, d'histoire-géo et de langues au CE1, au CE2 et au CM2. Le jeu les suit déjà presque partout ; ce qui reste est dans `PROGRAMMES.md` § 3.
- [ ] Évaluations nationales : s'en inspirer pour des questions types (`PROGRAMMES.md` § 2) ; suivre l'ordre de l'année d'après les sommaires des cahiers, si l'utilisateur les photographie.

**Sources**
- [x] Textes et banques de français, découverte et anglais dans des fichiers texte, contrôlés par `build.py` (HISTORIQUE § 112).
- [ ] Énoncés de problèmes de maths et leçons : encore dans le JavaScript (phrases mêlées aux calculs et aux dessins).
- [ ] Reconstruire le jeu tout seul quand un texte est corrigé sur GitHub (GitHub Actions) : aujourd'hui, il faut lancer `tools/build.py`.

**Pour les parents**
- [x] Compte rendu et objectifs des activités (HISTORIQUE § 112).
- [ ] Faire relire les objectifs et les conseils par un enseignant.
- [ ] Version magasin : question réservée aux adultes avant « Partager » (règles des applications pour enfants).

**À trancher avant de retirer** : dessins de secours des personnages, mode Révision (proche de la Séance), trois difficultés d'Entraînement, images brutes de `wip/` (423 Mo), version Claude. `paquets.js` (sans écran) est gardé : base d'un atelier pour enseignants.

## 1. Référentiels et règles à suivre (en plus du RGAA)

Le RGAA est déjà suivi (audit axe-core `tools/tests/a11y_audit.js`, 0 défaut ; contraste,
clavier et mouvement réduit testés). D'autres recueils peuvent concerner l'appli, du plus au
moins pertinent.

### Probablement concernés

- [ ] **RGPD et recommandations de la CNIL sur les mineurs**
  - Aujourd'hui : la progression (étoiles, personnages, historique) reste sur l'appareil
    (`localStorage`), rien n'est envoyé : c'est le cas le plus simple.
  - Si un jour des données partent ailleurs (comptes, statistiques, suivi par un enseignant) :
    information claire, accord des parents, données réduites au minimum, durée de conservation.
  - Fait (01/01/2027) : Réglages → « À propos et confidentialité ».
- [ ] **Droits d'auteur et licences des images** (point à surveiller en priorité avant toute diffusion publique)
  - Polices Google Fonts : licence libre (OFL), pas de souci.
  - Personnages : les 80 gardés ont des noms et des dessins propres au jeu (revus le 01/01/2027). Le mot « Brainrot » du titre reste à trancher.
  - Dossier `wip/` : images générées par IA (noms `grok-image-…`, `imagine-…`), avec les
    conditions d'utilisation propres à chaque outil.
  - Usage familial : sans enjeu. Diffusion publique : faire l'inventaire des images, noter
    leur origine et leur licence (par exemple dans `assets/MANIFEST.md`), remplacer celles
    dont les droits ne sont pas clairs.
- [ ] **Règles des magasins d'applications** (si l'appli est empaquetée pour Android ou iPhone)
  - Google Play, programme « Familles », et App Store, catégorie « Enfants » : pas de
    publicité ciblée, pas d'outils de mesure d'audience tiers, contrôle parental devant les
    liens sortants et les achats.
  - L'appli est déjà dans l'esprit : aucun achat réel (les étoiles se gagnent), aucun traceur.
  - À prévoir : une politique de confidentialité (même courte) exigée par les deux magasins.

### Utiles comme guides de qualité

- [ ] **RGESN** (Référentiel général d'écoconception de services numériques) : le pendant du
  RGAA pour la sobriété (poids, énergie, vieux appareils).
  - Fait (30/12/2026) : images sorties de la page (`docs/img`), 1 Mo au lieu de 16,5 (HISTORIQUE § 99).
    Reste possible : images de base en qualité 60 (environ −0,9 Mo), en pied à 340 px (environ −1,7 Mo de plus).
  - Vérifier que l'appli reste fluide sur une vieille tablette (animation du pliage des patrons).
- [ ] **Opquast** : recueil français d'environ 240 bonnes pratiques de qualité web, très
  concrètes (contenus, navigation, confidentialité). À parcourir une fois, comme la repasse RGAA.
- [x] **WCAG 2.2 et EN 301 549** : normes internationale et européenne sur lesquelles repose
  le RGAA ; l'audit axe-core les couvre déjà (niveaux A et AA).

### Plutôt pour plus tard, selon la diffusion

- [ ] **Programmes officiels** : lus et comparés au jeu dans `PROGRAMMES.md`. Si l'appli est proposée à des
  enseignants, `cours.md` pourrait indiquer, pour chaque activité, la compétence du programme travaillée.
- [ ] **Environnement numérique de l'Éducation nationale** : une diffusion dans les écoles
  fait entrer dans des cadres propres (connexion via l'ENT, protection des données des élèves).
- [ ] **Directive européenne sur l'accessibilité** (European Accessibility Act, en vigueur
  depuis juin 2025) : elle vise surtout le commerce en ligne, les banques et les livres
  numériques ; une appli éducative gratuite n'y entre a priori pas. À revérifier si l'appli
  devient payante ou vendue.

## 2. Ergonomie

- [ ] **Écrans trop hauts** : la zone de réponse est en bas de l'écran, mais quand le contenu
  dépasse (cas de plus en plus rares), la page défile. À traiter : repérer ces cas (test qui
  mesure la hauteur de chaque activité sur un petit téléphone), puis réduire l'illustration
  ou la consigne.

## 3. Idées en attente (reprises d'`HISTORIQUE.md`)

- [ ] Réglage général du décor de l'écran de démarrage (n'existe pas encore).
- [ ] Une appli par thème : le registre des activités est fait (`registerFamily`, chaque thème
  peut être retiré du manifeste) ; reste l'option `--themes` dans `tools/build.py`.

- [ ] (**non retenu pour l'instant : risque addictif**) **Boutique en « gatcha »** (idée du 04/10/2026, à étudier après les tests réels) : remplacer l'achat direct
  d'une mascotte par un tirage au sort payé en étoiles (probabilités par rareté) ; **si on tire un doublon, le
  personnage monte de niveau** (réutilise les niveaux d'évolution existants : 0 → 1 → 2 → Ultime, voir `applyEvoLook`,
  `showEvolution`). À décider : prix d'un tirage, probabilités commun/rare/épique/légendaire, « pitié » (garantie
  après N tirages sans nouveauté), que devient un doublon au niveau maximum (étoiles rendues ?), les personnages
  « défi » (non achetables) restent hors tirage, migration des achats déjà faits, équilibrage de la Bataille.

## Style des personnages 3D (fait le 17/10/2026, HISTORIQUE §86 ; reste : 4 images en pied)
- La grande fournée du 09/10 (HISTORIQUE §78) est en **3D « industrielle »**, alors que les chats 01-12 sont en **dessin 2D** (contour brun, aplats, gros yeux brillants). Décision : **on ne change rien pour l'instant** (la 3D achetable est en Commun : Pinceau + br08-20 ; le reste occupe les 15 places Défi de chaque clan).
- À faire : repasser les 3D dans un style proche des 2D (prompt Grok « image vers image » proposé le 10/10, à affiner sur 2-3 essais), puis refaire visage + en pied avec `tools/persos.py` / `tools/kawaii.py` et `tools/embed.py`.
- **Suite (29/12/2026)** : essais de génération par IA, Nano Banana nettement meilleur, personnages détourés + décors types à maquetter : voir `IMAGES_IA.md`.
- **Reste** : images en pied 2D de Postou (cat13), Vroumi (cat14), Bondi (cat16), Fossile (cat25) ; en attendant, leur visage s'affiche en grand. Ajouter le début du nom dans `tools/kawaii2d.py`, relancer, puis `tools/embed.py`.
- À décider ensuite : plus de places Commun côté Kawaii (aujourd'hui 1 seule) avec des personnages de la réserve `wip/plus-tard/` ; garder les places Défi pour les images les plus soignées.

## Raretés, compétences de personnage et gatcha (idées du 04/10/2026)

**État (§53)** : FAIT sans gatcha — raretés commun/rare/défi déduites de l'image, communs à 5–7 points et rares à 9–11, achat direct à
10 ⭐ (commun) / 20 ⭐ (rare), 10 compétences (`competences.js`), niveau = compétence plus forte, commun = compétence au niveau Ultime, teinte de rareté au reveal.
Pas de migration de sauvegarde. **Le gatcha reste NON retenu** (crainte de l'effet addictif) : ne le reprendre qu'après discussion avec
l'utilisateur. Les compétences à base de figure/mesure (Miroir, Arrêt du temps, Mesure juste) restent à faire.
Le texte ci-dessous est l'idée d'origine.

**Règle de rareté à court terme** : un personnage **dessiné en SVG par Claude = commun** ; un personnage **illustré à la main
(image) = rare**. Les raretés épique / légendaire / défi seront redéfinies plus tard (elles ne s'obtiendraient pas par simple
changement d'image). Conséquence : la rareté se déduit du fait d'avoir une image (`CAT_IMAGES`/`BR_IMAGES`), à brancher dans le catalogue
de `boutique.js` ; prix et probabilités du gatcha (voir plus haut) suivent la rareté.

**Compétences (skills)**
- Aujourd'hui, **tous** les personnages ont le BOOST : tous les 3 tours, une carte reçoit un choix « dégâts ×2 » ou « N dégâts fixes »
  (N = double ± 30 %, il faut calculer pour bien choisir). **Ce boost devient la compétence d'un personnage non commun** (rare et plus).
- Un **commun n'a aucune compétence** au départ ; il **gagne une compétence quand il atteint le niveau maximal** (Ultime).
- **Monter de niveau (doublon au gatcha) améliore la compétence** : plus fréquente (tous les 3 tours → 2), plus forte (± 30 % → ± 20 %,
  bonus plus grand), ou plus riche (une option de plus). Niveau maximal d'un commun = débloque *sa* compétence.
- **Idée directrice** : chaque compétence est une **micro-situation de maths** où le calcul juste donne le meilleur résultat, sans punir
  durement l'erreur (l'effet est seulement plus faible). Elle réutilise les générateurs de questions existants (donc les bornes de
  nombres par niveau et, plus tard, les paquets d'activités du §9.4 de `AUDIT_ACTIVITES.md`).

**Variantes pédagogiques proposées** (une compétence = un thème du programme CE1 ; une par personnage, selon son rôle) :
| Compétence | Rôle conseillé | Mécanique | Maths travaillées |
|---|---|---|---|
| **Boost calculé** (existant) | classique | choisir entre ×2 et « N fixes » ; il faut comparer N au double | doubles, comparer, ±30 % |
| **Complément** | archer | une cible affiche « 10 − ? » (puis 20, 100) : le tir fait autant de dégâts que le complément trouvé | compléments à 10/20/100 |
| **Partage** | soutien | « répartis 12 points de soin entre tes 3 cartes » : le soin est maximal si le partage est égal (ou juste demandé) | division, partage équitable |
| **Combo table** | classique | une table (×2, ×5, ×10…) s'affiche : n coups, n étant le résultat choisi parmi 3 propositions | tables de multiplication |
| **Moitié / quart** | classique | « retire la moitié des points de l'ennemi » : l'enfant choisit la bonne moitié parmi 3 valeurs | moitiés, fractions simples |
| **Plus grand, plus petit** | archer | deux nombres : toucher le plus grand pour frapper fort (ou le plus petit pour un tir précis) | comparer, ranger, numération |
| **Miroir** | soutien | compléter une figure symétrique pour renvoyer la moitié des dégâts reçus | symétrie |
| **Arrêt du temps** | soutien | lire l'heure d'une horloge : bonne lecture = l'ennemi passe son tour | lire l'heure, durées |
| **Mesure juste** | archer | estimer une longueur sur une règle : plus c'est proche, plus le tir est précis | mesurer, estimer |
| **Monnaie** | classique | « paie 17 € avec les pièces » : bonus d'étoiles en fin de combat | monnaie, calcul mental |
Amélioration par niveau (exemples) : *Complément* : cibles 10 → 20 → 100 avec bonus croissant ; *Combo table* : tables plus grandes et
coups en plus ; *Arrêt du temps* : heures pile → quarts → minutes ; *Partage* : 2 → 3 → 4 cartes.

**À décider avant de coder** : qui a quelle compétence (une liste par personnage, ou par rôle, ou tirée à la création) ; si une compétence
déjà débloquée peut être changée ; équilibrage de la Bataille (les communs sans compétence sont plus faibles : compenser par un meilleur
prix ou plus de points de base) ; migration des personnages déjà possédés (tous avaient le boost) ; interface (le panneau BOOST actuel
`#bt-boost` devient un panneau « compétence » générique) ; test `skills_check.js` (une compétence par type, bonnes réponses = effet plein, mauvaises = effet réduit, jamais de blocage).

## Éditeur d'activités pour adulte
Voir `AUDIT_ACTIVITES.md` (§9 modèle et paquets modulaires, §10 feuille de route P1–P8, §11 décisions). En pause volontaire : l'écran d'import et l'éditeur ont été retirés des Réglages (HISTORIQUE §66). Migration vers les fiches terminée (36 types sur 47, HISTORIQUE §70) ; les 11 restants sont de la géométrie procédurale sans gain à migrer.

## Tracer (cahier CE1 : M11 « Tracer un segment qui relie deux points », M30 « Tracer la règle graduée »)
Seules notions du sommaire encore absentes (§89) : il faut une activité où l'enfant **trace au doigt** (relier deux points avec une règle virtuelle, placer les graduations d'une règle). Écran propre (`registerFamily`) à concevoir.

## Synchroniser la sauvegarde par GitHub (demandé le 30/12/2026, à décider)
- Faisable sans serveur : API GitHub, **dépôt privé à part** (jamais celui du jeu, public), un fichier par joueur, clé limitée à ce seul
  dépôt (lecture et écriture du contenu), saisie une fois par appareil dans un réglage réservé à l'adulte. Base : `saveParse` / `saveApply` (`sauvegarde.js`).
- Envoi après une séance, lecture au lancement, reprise au retour du réseau. Point délicat : deux appareils joués hors ligne (fusion ou choix).
- La clé reste sur l'appareil : ne jamais l'inclure dans la sauvegarde. Impossible dans la version Claude (connexions bloquées).
