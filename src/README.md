# Sources de l'application (`src/`)

`index.html` (à la racine) est un fichier **généré** : ne pas le modifier à la main.
On modifie les fichiers de `src/`, puis on reconstruit :

```
python3 tools/build.py           # écrit index.html (fragment de l'artefact) ET le site installable docs/ (index.html, manifest.webmanifest, sw.js)
python3 tools/build.py --check   # vérifie que index.html et docs/ sont à jour
python3 tools/build.py --page D  # écrit dans D la version Claude (index.html et 6 paquets d'images)
python3 tools/build.py --app     # écrit app/www : la page de l'application Android / iPhone (voir app/README.md)
```

L'ordre d'assemblage est dans `src/manifest.json`. Tout le JS tient dans une seule
fonction : une fonction peut être appelée avant sa définition, pas une variable `var`.
C'est pourquoi l'ordre des fichiers JS compte (voir ci-dessous).

La **version** du jeu est dans `src/manifest.json` (`version`) : elle s'affiche dans Réglages → À propos, part dans les copies et numérote
l'application. Ce qui se trouve entre `@debug` et `@fin-debug` est retiré de l'application (un magasin refuse les fonctions cachées).

## Organisation

```
src/
  index.template.html   structure de la page (les lignes @@CSS@@ et @@JS@@ sont remplacées)
  manifest.json         liste ordonnée des fichiers CSS et JS
  contenu/              LES TEXTES : phrases, mots et questions de français, découverte et anglais, un fichier .txt par classe ; objectifs et conseils pour les parents.
                        Mode d'emploi : src/contenu/README.md. Contrôlés et assemblés par build.py (`@textes` dans le manifeste → `TXT`)
  css/                  base, exercices, interface (mascotte, effets…), boutique-bataille, evolution (cadres, halo et particules d'évolution), admiration (admirer, cérémonie), bataille-fx (effets sonores, boost), guide, chaleur, accueil (logo, accueil, Mon espace), jeux, paysage (téléphone couché : barre à gauche, deux colonnes ; `.q-top` / `.q-bottom`)
  js/
    socle/              — les fondations : mémoire, sons, voix, mots, sauvegarde
      noyau.js            outils partagés (el, shuffle, pick, rand…), thème, sons, effets,
                          mascotte, registre des types de Quizz
      audio-data.js       liste des pistes audio (GÉNÉRÉ par tools/audio.py, voir AUDIO.md)
      parcours.js         classes, matières, ouvrir un parcours (`parcoursOuvrir` ; la liste des parcours prêts, `PARCOURS_PRETS`, est dans stockage.js) ; images d'interface facultatives (`uiPicto`, `uiFond`, `UI_IMG`)
      ecran.js            mise en page d'une question à choix selon son contenu (`afficherQuestion`, `cadrer`, `cadrerEnsemble`, `questionHtml`), + css/ecran.css
      voix.js             lecture à voix haute : bouton 🔊 posé par registerFamily (`addReadButton`), `voixTexte` (ce qui est dit), `voixQuestion` ; `voixSuite` : piste enregistrée, sinon voix de l'appareil, en français ou en anglais
      stockage.js         LE SEUL fichier qui touche la mémoire de l'appareil : `stockLire`, `stockEcrire`, `stockEffacer`. Toute nouvelle clé se déclare dans
                          `STOCK_CLES` (part `commun` ou `parcours`, forme attendue). Copies automatiques, réparation, mises à jour (`STOCK_MIGRATIONS`) : voir SAUVEGARDE.md
      sauvegarde.js       sauvegarder / restaurer (fichier JSON ou code) : `saveObjet`, `saveParse` (vérification), `saveApply`, annulation `kvb_avant`, parcours des autres jeux `kvb_autres`
      appli.js            propre à l'application (Capacitor) : double des données dans le téléphone, partage de la copie, bouton retour d'Android ; ne fait rien sur le site
      vocabulaire.js      bibliothèques PRENOMS / mascottes / OBJETS / ARTICLES / COULEURS et accords (`phrase`, `accords`, `nb(n, singulier, pluriel)`, `deMot`, `unMot`, `leMot`, `milliers`) : à utiliser pour tout problème à histoire
      images-data.js      ADRESSES des images des personnages, rangées dans docs/img (GÉNÉRÉ par tools/embed.py ; e1 / e2 = images d'évolution, voir tools/nouveaux.py)
                          (chargé EN PREMIER : définit IMG_BASE, CUSTOM_IMG et SPLASH_IMG, lus par noyau.js)
    moteur/             — le carcan des exercices : poser une question, corriger, niveaux, séance, progression, variété
      pedagogie.js        animations d'explication réglables (`animOn(id)`, `EXPLAIN_ANIMS`, clé geo_anims), pliage de symétrie
                          (`symFoldAnim`, `symMark`, `symVerdict`), bouton « ? » et fenêtre de leçon (`registerLesson`, `openLesson`)
      variete.js          la variété : contenus déjà vus (`moinsVus`, mémoire `geo_vus`), activités tirées de la plus ancienne à la plus récente (`activiteSuivante`,
                          `parAnciennete`), sujets à ne pas rapprocher (`SUJETS`)
      niveaux.js          un niveau par thème (« À mon niveau ») : `levelMode`, `domLevel(id)`, `levelFor(u)`, `levelUnits()`, `nivRecord` ; avant orchestrateur.js.
                          `globalLevel` = niveau de la question AFFICHÉE : une activité n'a rien à savoir de ce fichier
      formats.js          les réponses autres que « choisir » (toucher, ordonner, trier, relier, écrire) et ce qui précède la question : texte à lire, mot à écouter, mot éclair
      contenu-dessins.js  les scènes de contenu.js : robot, tableau, diagramme, balance, calendrier, circuit… (`dScene`)
      contenu.js          les activités des cinq classes, toutes matières : registre (`registerContenu`, `contenuPlus`, `reprise`), outils `q…` (section « Écrire du contenu »)
      export-questions.js (mode débogage) exporter des questions à faire relire ou vérifier par une autre IA, classe par classe et matière par matière : tirage (`expQuestions`, qui dit aussi ce qui manque et pourquoi), fichiers, et `EXP_FIGURES` : toute nouvelle scène
                          (`SCENES.x`) ou question dessinée (`figure:{ type, d }`) y a sa description en mots, ou `null` si c'est trop visuel (`VERIFICATION_QUESTIONS.md`)
      seance.js           mémoire des erreurs (`memo`, `memoRecord`, 1/3/7/15 jours), reprise d'une question ratée (`retryQueue`), séance du jour
                          (`seanceBuild`, `seancePick`, `seanceRecord`, `seanceFinish`) et démarrage du jeu ; DERNIER fichier chargé
      gabarits.js         moteur de FICHES d'activités arithmétiques : évaluateur d'expressions sûr (pas d'eval), variables, contraintes, fausses réponses, textes, note de réglage générée ; `registerTemplateType(fiche)`
      paquets.js          paquets d'activités (`kvb-pack`) : validation complète, fournisseur `appareil` (localStorage), installation / activation / mise à jour / retrait par code ; AUCUN écran (retiré des Réglages) ; chargé juste avant orchestrateur.js
      orchestrateur.js    moteur du Quizz, niveaux, chrono, séries, configuration des activités
      progression.js      historique des réponses, radar, détail, sujets à travailler, tirage du mode Révision (`progReviewPick`)
      chaleur.js          effet « heat » Overload (15/20/25 d'affilée) par clan, + css/chaleur.css
    maths/              — exercices de maths dessinés ou calculés (surtout CE1) : une fiche ou un écran par activité
      fiches-cahier.js    activités du programme CE1 ajoutées d'après le sommaire du cahier (schéma en barres, masses, contenances,
                          situer, centimes, tableau de multiplication, maisons, tableau des nombres, × 10, dizaines en tout,
                          cercle, compléter une figure) et leurs scènes (SCENES.barres, balance, situer…)
      geometrie.js        Mesurer, Déformer + questions de Quizz de géométrie
      horloge.js          Lire l'heure, Régler l'heure, la question « Durées » et les fiches Lire l'heure, Choisir l'horloge, Calendrier (en bas du fichier)
      nombres.js          nombres jusqu'à 1000 (blocs, lettres, ±10/100, encadrer, droite graduée) et calcul écrit (additions/soustractions posées, multiplier)
      fiches-nombres.js   les fiches de nombres et problèmes : numération, ordre, ± 10 / 100, encadrer, nombres en lettres, suites, monnaie, Maths de la vie, Problèmes à 2 étapes (variables « personne » / « chose » / « couleur » de vocabulaire.js) ; chargé après fiches-temps.js
      fiches-calcul.js    les fiches des 12 activités migrées : Calcul, Soustraction, Doubles/moitiés, Compléments, Tables, Additions et Soustractions posées, Dénombrement visuel, Compter jusqu'à 1000, Multiplier/partager, Droite graduée, Comparer
      atelier.js          activités interactives (on touche) : symétrie, fractions, modèle à copier, trouver l'erreur, axes de symétrie
      patron3d.js         Patron → Solide (3D) + questions sur les solides
    contenu/            — CE QUI EST DEMANDÉ : les règles des activités et les leçons (les phrases et les banques sont dans src/contenu/)
      decouverte.js, anglais.js, francais-lire-ecrire.js, francais-langue.js (mots, phrase, accords, verbes), maths-cp-ce1.js, maths-ce2-cm2.js ; écrits avec les outils de moteur/contenu.js
      lecons-maths-ce1.js   leçons des exercices du dossier maths/ ; lecons-cp-ce1.js, lecons-ce2-cm2.js : celles du contenu (une version par classe si besoin) ; en anglais, la liste des mots à toucher
    personnages/        — équipe, boutique, évolutions, Bataille
      equipe.js           L'ÉQUIPE : une ligne par personnage (gardé ou non, ordre, nom, rôle, compétence, rareté ou défi, points, offert). Écrit par tools/equipe.py
      boutique.js         catalogue construit depuis equipe.js, évolutions (spritePts, tryEvolve, applyEvoLook), défis, boutique, mascotte
      competences.js      compétences des personnages (SKILLS, skillFor, skillLine) : 10 questions de maths, niveaux, compétence d'un commun à l'Ultime
      admiration.js       showAdmire (portrait en grand, inclinaison, particules), showEvolution (cérémonie), sons et particules partagés (fxBurst, fxAmbient)
      bataille.js         combat de cartes (effets sonores btSfx, compétences btMakeProc/btSkillResult, vitesse BT_SPEED)
    jeux/               — les jeux
      jeux.js             les jeux : registre (`registerJeu`), mémoire (`jeuMem`), choix des personnages, questions courtes, fin de partie
      jeux-*.js           un fichier par jeu (equipe : Équipe du jour et Diplômes) ; histoires.js : les textes du Carnet
    ecrans/             — accueil, Mon espace, profils, guides
      profils.js          plusieurs enfants sur un appareil : prénom demandé à la première visite de Mon espace, liste, ajouter, renommer, effacer
      accueil.js          premier écran : ma classe, ma matière, les jeux, mon espace
      espace.js           Mon espace : collection, grille matières × classes, niveau de chaque thème (`nivChoisir`), 5 questions sur un thème
      parents.js          Réglages → Pour les parents : compte rendu (`rapportDonnees`, `rapportEcrire`), objectifs (`guideEcrire`, `activitesDe(parcours)`), impression et partage ; phrases dans src/contenu/parents/, + css/parents.css
      guide.js            tutoriels en surbrillance (accueil, boutique, bataille, série) + Réglages → Guides
```

Les fichiers de thèmes (`geometrie`, `horloge`, `calcul`, `patron3d`) sont chargés **avant**
`orchestrateur.js`, car ils déclarent leurs types de Quizz au chargement.

## Ajouter des questions à un thème existant

Écrire une fonction qui renvoie une question, puis la déclarer à la fin du fichier du thème :

```js
function genMaQuestion(level){          // level : 0 Facile, 1 Moyen, 2 Difficile
  return {
    tag: 'Calcul',                       // petit titre affiché
    question: 'Combien font 3 + 4 ?',
    sub: '',                             // consigne : seulement si elle apprend quelque chose (voir « Un écran cohérent »)
    explain: '3 + 4 = 7.',               // explication après la réponse
    visuel: false,                       // pas de figure : l'énoncé s'affiche en grand (sinon, draw() dessine dans #m4Svg)
    draw: function(){},
    cols3: false,                        // true = 3 boutons de réponse par ligne
    choices: [ { label:'7', ok:true }, { label:'6', ok:false }, { label:'8', ok:false } ]
  };
}
registerQuizType({
  id: 'maQuestion',                      // identifiant unique
  domain: 'calcul',                      // thème (voir DOMAINS dans noyau.js : formes, symetrie, repere, solides, temps, mesures, nombres, fractions, calcul, tables, problemes, logique)
  label: 'Ma question',                  // nom court (panneau de configuration)
  longLabel: 'Ma question, en détail',   // nom dans la liste du mode Manuel
  defaultLevels: [0,1,2],                // niveaux où elle apparaît par défaut
  randomNote: 'Ce qui est tiré au hasard…',
  generate: genMaQuestion
});
```

Une réponse peut être un **dessin** : `{ label:'Horloge 1', ok:true, viewBox:'0 0 200 200', draw:function(svg){ … } }`
(le libellé ne sert qu'à l'accessibilité).

Elle apparaît alors toute seule dans le Quizz, le mode Manuel et « Configurer les
activités ». Les paramètres propres à un niveau vivent dans le thème (`GEO_LEVELS`,
`CALC_LEVELS`).

## Un écran cohérent : chaque information une seule fois

`ecran.js` (`afficherQuestion`) et `ecran.css` mettent en page le Quizz et « Lire l'heure » selon le contenu :

| La question a… | Classe | Ce qui prend la place |
|---|---|---|
| une figure | `.vue-figure` | la figure, recadrée sur son contenu (`cadrer`) |
| aucune figure (`visuel:false`, ou fiche sans `scene`) | `.vue-texte` | l'énoncé, en grand ; un calcul est mis en valeur (`.q-calc`) |
| des réponses dessinées et aucune figure | `.vue-choix` | les dessins à choisir, tous à la même échelle (`cadrerEnsemble`) |

- **Figure** : seulement si elle aide à répondre. Elle ne recopie pas la question, ne montre pas la réponse, et n'est jamais un décor (📅 affiche toujours « 17 juillet »).
- **Consigne** (`sub`) : une définition, une unité, une légende ou un geste, en 62 caractères au plus. Jamais « observe bien », ni la question redite, ni la réponse. Sinon, rien.
- **Mascotte** : `registerFamily` range le retour et les boutons à gauche du pied (`.q-pied-txt`), et `placeMascot` pose la mascotte à droite, dans sa propre place (`.q-pied`, taille `--masc` dans `interface.css` et `ecran.css`). Rien ne la recouvre ; le retour est sa bulle. Test : `mascotte_check.js`.
- `coherence_check.js` vérifie ces règles sur chaque type et chaque niveau, et la mise en page sur trois formats d'écran.

## Ajouter un nouveau thème (arithmétique, géographie…)

1. Créer `src/js/maths/mon-theme.js` avec ses questions et ses `registerQuizType(...)`.
2. L'ajouter dans `src/manifest.json`, **avant** `js/moteur/orchestrateur.js`.
3. `python3 tools/build.py`, puis vérifier avec les tests (`tools/tests/`).

Un type déjà connu n'a pas besoin d'être ajouté à `QCM_DISPLAY_ORDER` : les nouveaux
types s'affichent à la suite des existants.

## Règle commune pour corriger une réponse

Toutes les activités corrigent avec `makeQuestionFlow` (`noyau.js`), jamais à la main :

```js
var flow = makeQuestionFlow({ feedback:'mon-feedback', tries:1 });   // QCM : 1 ; manipulation : MANIP_TRIES (3)
flow.start();                                   // à chaque nouvelle question
flow.answer(ok, html, lastHtml);                // renvoie 'solved', 'retry' ou 'failed'
flow.skip();                                    // bouton « Nouvelle activité »
flow.clearHint();                               // l'enfant recommence à manipuler après un raté
```

Le flux gère seul le retour, le son, les effets, la mascotte, l'étoile, la série sans faute,
l'historique, et masque la rangée `.btn-row` qui suit le retour quand la question se ferme
(réussite, ou dernier essai raté : c'est alors à l'activité d'afficher la solution si
`answer` renvoie `'failed'`). Toucher le retour d'une question fermée = question suivante.
« Nouvelle activité » est neutre avant tout essai, et compte comme une erreur après un raté.
La question se met dans la bulle `.coach-bubble`, la consigne dans le `.muted` en dessous.
`tools/tests/uniform_check.js` vérifie ces règles pour chaque activité.

## Ajouter une activité arithmétique (par fiche)

Une question « calcul » à une opération se déclare par une **fiche de données** dans `fiches-calcul.js`, sans écrire de code de tirage :

```js
registerTemplateType({ id:'soustraction', domain:'calcul', label:'Soustraction', longLabel:'Soustraction',
  levels:[ { aLo:2, aHi:10, bLo:1 }, { aLo:8, aHi:20, bLo:1 }, { aLo:21, aHi:60, bLo:6 } ],   // réglages Facile / Moyen / Difficile
  forms:[ { vars:{ a:{int:['aLo','aHi']}, b:{int:['bLo','a-1']}, d:'a-b' }, answer:'d', extras:['a+b','d-10'],
            question:'Combien font {a} - {b} ?', explain:'{a} - {b} = {d}.' } ],
  note:'Facile : jusqu\'à {aHi0} ; Moyen : jusqu\'à {aHi1} ; Difficile : jusqu\'à {aHi2}.' });   // note GÉNÉRÉE : k0, k1, k2 = réglage k du niveau 0, 1, 2
```

Scène (ce qui est dessiné, facultatif) : `scene:{type:'blocks'|'scatter'|'grid'|'objets'|'numberline'|'posee'|'frise'|'voisins'|'sauts', …}`. `titre` = question abrégée affichée quand la figure porte déjà les nombres (`question` reste complète : voix, historique). `icon` = emoji de l'énoncé, quand il n'y a pas de scène ; réponses non numériques : `options:['<','=','>']` avec `answer` = l'une d'elles (chaînes entre apostrophes dans les expressions) (paramètres = expressions ou textes à {trous}, voir `SCENES` dans `gabarits.js` ; le tirage se fait dans `make`, le dessin dans `draw`, qui ne tire rien).

Variables : une expression, `{int:[lo,hi], step?}`, `{pick:[…]}` (ou nom d'un réglage), `{any:[spec,…]}`, `{obj:'monTirage(level)', fields:['a','b']}` (un objet calculé par une fonction de `TEMPLATE_FNS`, lu par `P.a`, `P.b` : pour un tirage trop riche pour des formules, voir fiches-cahier.js) ; `where` = contraintes (rejet borné, `tries` = n° d'essai) ; `w` = poids de la forme ; `levels:[…]` = niveaux où la forme existe. Expressions : `+ - * / %`, comparaisons, `&& || !`, `?:`, `min max abs floor round rand liste`, plus les fonctions déclarées dans `TEMPLATE_FNS` (`carry`, `explainAdd`, `tableHint`). La fiche est validée à l'enregistrement (`validateFiche`) : un nom inconnu ou une faute de syntaxe lève une erreur claire. Test : `gabarits_check.js` (et `nombres_check.js`, `formes_check.js`).

## Paquets d'activités (sans code)

Le moteur sait lire des activités depuis un fichier `.kvb.json`, sans écran pour l'instant (appel `packInstallText(texte)` ; reprendre l'écran retiré dans l'historique git, §62-§65) (modèle : `exemples/paquet-exemple.kvb.json`). Deux sortes : `fixe` (liste de questions `{q, bonnes:[1], fausses:[1 à 3], explication}`) et `gabarit` (une `fiche`, voir plus haut). Format, limites et messages d'erreur : `paquets.js` (`packValidate`). Les identifiants sont `custom:<paquet>/<activité>`. Un autre fournisseur que `appareil` (lien, cloud) se branche en remplaçant `packSourceAppareil`. Test : `pack_check.js`.
Un **patron de cube** est une activité de paquet de type `patron` (`grille:'.X../XXXX/.X..'`, 6 × 5 cases au plus, 2 à 10 cases d'un seul morceau) : `packPatronDef` appelle `makeNet` (patron3d.js), qui calcule seul s'il se referme ; il rejoint `NET_DEFS` (groupe « Mes patrons ») et les réglages d'activités de la famille « Patron → Solide ». Test : `patron_check.js`.

## Ajouter une activité à écran propre

Toutes les activités (Mesurer, Déformer, Patron, Quizz, Horloge, ateliers) sont déclarées
par leur thème avec `registerFamily` (contrat complet en tête du registre, dans `noyau.js`) :

```js
registerFamily({
  key:'mon-activite', tag:'Mon activité', domain:'formes',   // thème : id de DOMAINS
  order:70,               // rang d'affichage et de tirage
  weight:1,               // places dans le tirage aléatoire (le Quizz en a 3)
  timed:false,            // true : aussi en Chronométré (réponse en un toucher)
  note:'Ce que change le niveau…',            // panneau « Activités & difficulté »
  markup:'<div class="coach-row">…</div>…',   // ou build:function(wrap){ … }
  generate:function(level){ … },
  signature:function(){ return '…'; }         // anti-répétition
});
```

Le conteneur `#fam-mon-activite` existe dès le retour de `registerFamily` : on peut ensuite
brancher ses boutons par leur id. L'activité apparaît alors seule dans le tirage, le
Chronométré (si `timed`), le mode Manuel (sous son `domain`), le panneau de réglages et
l'anti-répétition. Pour des épreuves réglables niveau par niveau (comme les types du Quizz
ou les patrons), ajouter `config:{ storageKey, defs(), groups()?, rebuild(overrides) }`.
`makeAtelier()` (`atelier.js`) fournit un écran tout prêt pour une activité où l'on touche
des cases (question, consigne, dessin tactile, retour, Vérifier / Nouvelle activité).

## Mise en page d'une activité : la zone de réponse est toujours en bas

`registerFamily` range automatiquement, en bas de l'écran et dans cet ordre, les réponses à
choisir (`.choices` / `.qcm-choices`), le retour (`.feedback`) et les boutons (`.btn-row`) :
c'est la `.q-bottom`. Tout le reste (question, consigne, illustration) reste en haut. Une
nouvelle activité n'a rien à faire de plus : il suffit que ces éléments soient au premier
niveau de son écran. Dans la rangée, « Nouvelle activité » (id en `-next` ou `-new`) est placée en premier et
« Vérifier » dessous, sur toute la largeur (à côté en paysage). La mascotte est à droite (`.q-pied`). `uniform_check.js` vérifie que les boutons sont au même endroit partout.

## Ajouter un jeu

Créer `src/js/jeux/jeux-<nom>.js`, l'ajouter au manifeste avant `espace.js`, puis :

```js
registerJeu({ id:'tour', icone:'🗼', nom:'La tour', min:1,          // min : personnages débloqués nécessaires
  etat:function(){ return 'Étage 3'; },                              // petite ligne de la tuile
  regles:['…', '…'],                                                 // derrière « ? » (gras : **mot**)
  ouvrir:function(zone){ … },                                        // jeuZone('classe') vide et rend la zone ; jeuFin({…}) termine
  fermer:function(){ … } });                                         // facultatif : couper un son, une minuterie
```

- **Poser une vraie activité** (figure, leçon, voix) : `missionLancer({ tirer, fini, texte, pas, quitter })` (contrat en tête, `orchestrateur.js`) ou `missionSerie({ texte, n, tirer, fin })`.
  Activité : `uniteDuTheme(theme, niveau)` ou `uniteParId('qcm|tables')`.
- **Poser une question dans l'écran du jeu** : `questionCourte(longueur max)` puis `jeuQuestion(zone, q, fin)` ; `reponseNoter(q, ok)` l'ajoute à la Progression.
- **Personnages** : `jxPersos()` (débloqués, deux clans), `jeuChoisir` (pages sans défilement), `jeuRepos(id)` (ceux qui ont déjà servi aujourd'hui), `jxAcc(s)` (accords).
- **Mémoire** : `jeuMem(id)` puis `jeuSauver()` ; jamais de rang, toujours un identifiant. Récompense : `jeuEtoiles(id, n)`, trois fois par jour au plus.
- **Règles** : une partie courte, rien ne se perd, aucune attente en temps réel, aucun texte coupé (ajouter les vues du jeu à `jeux_fit_check.js`, et son déroulé à `jeux_check.js`).

## Écrire du contenu
`registerContenu({ id, matiere, theme, nom, cp, ce1 })` : `cp` et `ce1` reçoivent le niveau (0, 1, 2) et rendent une question `{ format, question, reponse, explication… }`. C'est tout : l'activité est jouable, avec son niveau, sa place dans la Séance et sa ligne dans la Progression.
Six formats : `choisir`, `toucher`, `ordonner`, `trier`, `relier`, `ecrire` (détail en tête de `contenu.js`, écrans dans `formats.js`). Écrire avec les outils : `qChoisir`, `qToucher`, `qOrdonner`, `qTrier`, `qRelier`, `qEcrire`, et pour les textes de `src/contenu/` : `cBanque('decouverte/ce1/dents')` (questions à choix), `cTri(chemin, n)`, `cRelier(chemin, n)`, `cOrdre(chemin)`, `fTrous(chemin)`, `aTrou(chemin)`, ou `txt(chemin)` (les lignes, ou `{ colonne:[…] }`).
**Une phrase ou une banque ne s'écrit jamais dans le JavaScript** : elle va dans `src/contenu/<matière>/<classe>.txt`. Ajouter une classe à une activité existante : `contenuPlus(id, { ce2:…, cm1:… })` ; un nom propre à une classe : `noms:{ cm1:'…' }`. Reprendre une activité de maths du CE1 : `reprise(classe, id, niveaux, réglages)`. Nombre à virgule à taper : `virgule:true` (automatique si la réponse en a une) ; les calculs se font en entiers (`dv(n, chiffres après la virgule)`). Conjugaison : `conjugue(verbe, temps, personne)` (verbes irréguliers dans `F_IRR`).
Règles :
- hasard avec `rnd`, `pick`… seulement ; une seule bonne réponse ; **jamais de réponse à dire à voix haute** ;
- un mot à entendre va dans `entendu`, des réponses ou des étiquettes à écouter : `ecoute:'choix'` ou `'etiquettes'` (`langue:'en'` pour l'anglais) ;
- un dessin est une scène, `figure:{ type, d }`, ajoutée avec `dScene` et décrite dans `EXP_FIGURES` (`cachee:true` si les réponses la montrent déjà) ;
- textes courts : tout tient sur un téléphone de 360 × 640. « Relier » : 40 signes au plus à droite ; « choisir » : deux lignes par réponse ;
- `qTrier` et `qRelier` ajoutent le rangement à l'explication pour l'export ; à l'écran (`resume`), seulement la règle donnée, car la correction se voit déjà ;
- **pas deux fois la même chose d'une classe à l'autre** : une reprise (`reprise`, ou la fonction de la classe d'avant) seulement si les nombres, les mots ou la question changent vraiment ; `contenu_check` refuse plus de 5 % de copies et moins de 5 questions différentes ;
- **de quoi varier** : au moins 12 lignes dans une banque (`cNiveau` en garde 12 par niveau), 20 paires pour « relier », 10 étiquettes par colonne pour « trier ». Tirer une ligne avec `cUn`, plusieurs avec `moinsVus(clé, liste, k)` : ce qui n'a pas été vu passe d'abord.
  `cMelange(clé, [f, g…])` alterne plusieurs formes de question dans une activité. Deux activités qui parlent de la même chose vont dans `SUJETS` (variete.js). `variete_check` mesure le tout ;
- le programme de la classe : `PROGRAMMES.md` ;
- une leçon dans `contenu/lecons-ce2-cm2.js` (`lecons-cp-ce1.js` pour le CP et le CE1) ;
- son objectif pour les parents dans `src/contenu/parents/<matière>.txt` : `activité | à l'infinitif, sans point | classe : précision` (`parents_check`).
Après : `textes_check`, `parents_check`, `contenu_check`, `calculs_check` (maths), le `parcours…_check` de la classe (aussi avec `L=360 H=640`), `lecons_check`, puis regarder les écrans et relire un tirage (« Exporter des questions », fichier « À relire »).

## Ouvrir un parcours (une matière dans une classe)

Un parcours = une matière dans une classe (`francais-ce1`). Un seul est ouvert à la fois (`PARCOURS`, fixé au chargement) ; en ouvrir un autre recharge la page (`parcoursOuvrir`). Chacun a ses thèmes (`themesDe`, d'après `MATIERE_THEMES`), ses activités (`TYPES_PAR_PARCOURS`), son historique et ses niveaux ;
les étoiles, les personnages et les jeux sont communs.
1. Écrire ses activités (ci-dessus). Un écran propre (`registerFamily`) donne la liste de ses parcours dans `parcours` (d'origine : les maths du CE1).
2. Ajouter son identifiant à la fin de `PARCOURS_PRETS` (`stockage.js`) ; un thème sans activité dans cette classe va dans `THEMES_ABSENTS` (`noyau.js`).
3. `contenu_check` et `parcours_check` le prennent en compte tout seuls.

## Retirer un thème

L'orchestrateur ne nomme aucune activité : retirer `horloge.js`, `patron3d.js`,
`nombres.js`, `atelier.js` ou `geometrie.js` du manifeste retire simplement ses activités
et ses questions de Quizz. Les outils de dessin utilisés par plusieurs thèmes (`palette`,
`isoPoly`, `ngonPoints`, `svgText`…) vivent dans `noyau.js`.
`tools/tests/theme_removal_check.js` le vérifie pour chaque thème.

## Ajouter un patron (Patron → Solide)

Dans `src/js/maths/patron3d.js`, ajouter une ligne à `NET_DEFS` avec `netDef(id, groupe, nom, niveaux, polygones, { solid })`.
Les polygones se fabriquent avec `gridPolys('.X../XXXX/.X..')` (carrés ou rectangles, `/` = ligne suivante),
`pyramidPolys`, `prismPolys` ou `tetraPolys`. Les charnières, l'ordre de pliage, les angles et la
bonne réponse (solide ou « Aucun solide ») sont calculés : `node tools/tests/net_check.js` vérifie que
chaque patron du groupe `piege` ne se referme pas, et que tous les autres se referment.

## Accessibilité

`node tools/tests/a11y_audit.js` passe axe-core (WCAG 2.2 A/AA, équivalent RGAA) sur tous les écrans dans
les deux clans (installer d'abord `cd tools/tests && npm install --no-save axe-core@4`) ;
`contrast_audit.js` et `keyboard_check.js` complètent ce qu'un outil automatique ne voit pas.

## Tests : point de départ
`withPage` (`lib.js`) démarre en Aléatoire + Facile, sans attente ni guides, pour que les tests soient prévisibles.
`withPage({ depart:true })` garde le vrai démarrage (séance du jour, « À mon niveau ») ; `withPage({ guides:true })` garde les guides.
Toute nouvelle phrase de question passe par `langue_check.js` (accords, élisions, valeurs plausibles).

## Vérifier qu'une modification ne casse rien

```
cd tools/tests
node golden.js record /tmp/avant.json     # à faire AVANT de modifier
# … modifier, reconstruire …
node golden.js record /tmp/apres.json
node golden.js diff /tmp/avant.json /tmp/apres.json
```

`golden.js` compare, avec un hasard fixe, les questions de tous les exercices, les
panneaux de réglages et les captures d'écran des deux thèmes. Pour une réorganisation
sans changement de comportement, le résultat doit être « IDENTIQUE ». Une modification
voulue (nouvelle question, texte changé) fait apparaître des différences : les relire.


## Mise en page d'une épreuve (téléphone)
L'écran de question doit tenir sans défilement à 360×640 : toute nouvelle activité met son illustration dans un `.shape-wrap`, `.deform-wrap` ou `.stage` (élastiques, voir base.css) et ses réponses/boutons dans la zone du bas ; ne pas fixer de hauteur à l'illustration. Vérifier avec `tools/tests/fit_check.js`.

## Ajouter une leçon (bouton « ? »)

Dans `src/js/contenu/lecons-maths-ce1.js` : `registerLesson({ title, build:function(body, U, niveau, unité){ … } }, ['clé-écran', 'qcm|type'])`.
`U.p(body, texte)`, `U.list(body, [textes])`, `U.tip(body, texte)` (astuce), `U.svg(body, viewBox, description, dessin)` ;
`**gras**` dans les textes. Toute nouvelle activité doit avoir sa leçon : `lecons_check.js` le vérifie.

## Animation d'explication après la réponse (Quizz en fiche)

Une scène (`SCENES.x`) peut déclarer `reveal(svg, data)` : appelée après la réponse (bonne ou fausse), par exemple pour
le pliage de symétrie (`SCENES.symAxe`, `SCENES.symLeft`). Toute animation d'explication passe par `animOn(id)` et
s'ajoute à `EXPLAIN_ANIMS` (pedagogie.js) pour avoir son réglage Oui / Non.
