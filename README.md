# Kawaii vs Brainrot — jeu de maths CE1

> Pour travailler sur le projet (humain ou Claude) : lire d'abord `CLAUDE.md`, puis `src/README.md` et `HISTORIQUE.md`.

Jeu de maths pour le CE1 : 70 activités (nombres, calcul, géométrie, mesures, heure, logique), deux clans de 35 personnages
à débloquer. Une page (`index.html`) et ses images (`docs/img/`), sans bibliothèque. Rien n'est envoyé : la progression reste sur
l'appareil.

- **Séance du jour** : 10 questions choisies (notions suivies, à revoir, nouveauté), +5 ⭐.
- **Aléatoire, Révision, Chrono, Manuel** : jouer librement, retravailler, relever un défi, choisir un thème.
- **À mon niveau** : chaque thème a son niveau, qui monte et descend.
- **Boutique, Bataille, Défis** : dépenser les étoiles gagnées.
- **🔊** : écouter la question. **💾** : sauvegarder ou restaurer la progression (Réglages).

Le détail de chaque activité et de chaque règle est dans `cours.md`.

## Utiliser tes propres images de personnages

Les 70 personnages (35 chats + 35 brainrots) sont dessinés par le code (SVG
généré en JavaScript), et **chacun a aussi son fichier `.svg` dans
`assets/cats/` et `assets/brainrot/`** — un export exact de ce que le jeu
affiche actuellement. Tu peux remplacer n'importe lequel par ta propre
image :

1. Regarde `assets/MANIFEST.md` pour trouver l'identifiant du personnage
   (ex. `cat01` pour Lavandou) et l'ordre de priorité des formats.
2. Remplace le fichier existant dans `assets/cats/` ou `assets/brainrot/`
   (ou ajoute un `.png`/`.jpg` du même nom à côté, qui sera prioritaire).
3. Ouvre (ou recharge) `index.html` depuis ce dépôt — la nouvelle image
   apparaît automatiquement, sans toucher au code.

Si le fichier est supprimé, le dessin généré par le code réapparaît tout
seul (rien n'est perdu : le code de dessin original reste dans `index.html`).

**Important** : ce mécanisme fonctionne quand `index.html` est ouvert depuis
ce dépôt (en local, via GitHub Pages, ou une fois empaqueté en app
Windows/Android). Le lien d'aperçu publié séparément sur claude.ai est une
page isolée qui ne voit pas ce dépôt : pour que les images choisies y
apparaissent aussi, il faut les faire republier explicitement dans cette
page-là.

## Mascotte perso et affichage tête / plein pied en Bataille

N'importe quel personnage débloqué (chat ou brainrot) peut devenir **la
mascotte** de l'appli :

1. Dans la **Boutique**, sur une carte de personnage débloquée, clique sur
   **« ☆ Devenir mascotte »**. Elle apparaît alors en tête (petite icône)
   dans la barre du haut, et en pied dans le coin bas-droit de l'écran, à
   la place du buste générique. Reclique sur le même bouton (devenu
   **« ★ Mascotte actuelle »**) pour revenir à la mascotte générique du
   thème.
2. Pour le visuel en bas de l'écran, deux niveaux d'assets perso sont
   possibles, comme pour les personnages :
   - S'il n'existe que le portrait habituel (ex. `assets/brainrot/br02.png`),
     ce portrait est affiché comme « tête » posée sur le buste générique
     déjà dessiné par le code.
   - Si en plus un fichier **`<id>_full.png`** (ou `.svg`/`.jpg`) existe à
     côté, par exemple `assets/brainrot/br02_full.png`, ce fichier est
     utilisé tel quel : il doit représenter le personnage **en pied** (corps
     entier), et remplace complètement le buste générique.

Dans l'onglet **Bataille**, le réglage global **⚙️ Réglages → « Affichage
des personnages en Bataille »** permet de choisir si les cartes des
combattants montrent leur **tête** (portrait) ou leur **corps en pied** — avec
la même logique de substitution en deux temps (asset `_full` si présent, sinon
buste générique + tête du personnage).

Le personnage en pied est affiché en bas à droite de l'écran, **sous** les
boutons de réponse et légèrement transparent, pour ne jamais gêner la lecture ;
la petite image de la mascotte, en haut à gauche, sert de bouton de **menu** :
elle ouvre, juste en dessous, la colonne À mon niveau · Facile · Moyen · Difficile · Manuel (sa
pastille rappelle le choix en cours). Pendant un défi chronométré, toucher la
mascotte arrête le défi.

## Bataille, boutique et défis

Règles, points, prix et tableaux des défis : `cours.md`, § 3.

## Accessibilité (RGAA / WCAG AA)

Contrastes texte/fond ≥ 4,5:1 dans les deux thèmes (mesurés par un audit
automatique), bordures des contrôles ≥ 3:1, focus clavier visible, boutons
nommés, boîtes de dialogue (`role="dialog"`, Échap pour fermer), retours de
réponse annoncés (`aria-live`), déformation des formes utilisable au clavier
(flèches), état correct/incorrect signalé aussi par un symbole ✔ / ✘. Le thème
Brainrot utilise une police de lecture (Rubik) pour les questions.

## Écran de démarrage

L'appli s'ouvre sur un écran de présentation ("Kawaii VS Brainrot")
avec un visuel chat kawaii / brainrot face à face, dessiné par le code (voir
`drawSplashArt` dans `index.html`, même technique que les personnages). Un
export fixe de ce visuel vit dans `assets/branding/splash-cat-vs-brainrot.svg`
pour réutilisation hors appli (icône, réseaux, packaging futur).

### Remplacer l'écran de démarrage par ta propre image (ou vidéo/GIF animé)

Comme pour les personnages, tu peux remplacer ce dessin par ton propre
visuel, animé ou non, sans toucher au code :

1. Dépose un fichier nommé **`splash`** dans `assets/branding/`, avec l'une
   de ces extensions (ordre de priorité si plusieurs sont présents) :
   `.mp4`, `.webm` (vidéo, lue automatiquement en boucle et sans son),
   puis `.gif`, `.webp`, `.png`, `.jpg`/`.jpeg`, `.svg` (image, animée ou non).
2. Ouvre (ou recharge) `index.html` depuis ce dépôt — le nouveau visuel
   apparaît automatiquement au démarrage, à la place du dessin généré.

Si le fichier est supprimé, le dessin procédural réapparaît tout seul.
**Important** : comme pour les personnages, ce mécanisme fonctionne quand
`index.html` est ouvert depuis ce dépôt ; le lien d'aperçu publié séparément
sur claude.ai ne voit pas ce dépôt et affichera toujours le dessin généré,
sauf à republier le fichier directement dans cette page-là (voir plus haut).

## Développement

`index.html` est **généré** à partir des sources du dossier `src/` (un fichier par thème :
géométrie, horloge, calcul, patron/3D, puis orchestrateur, boutique, bataille). Après une
modification de `src/` : `python3 tools/build.py`. Organisation détaillée et façon d'ajouter
un thème ou des questions : `src/README.md`. Tests : `tools/tests/` (dont `golden.js`, la
comparaison « avant / après »).

## Suite prévue

Voir `PROJETS.md` et `VALEUR_PERSONNAGES.md`.

## Installer le jeu comme une application
Le dossier `docs/` contient le site complet (généré par `tools/build.py`) : hébergez-le tel quel
(GitHub Pages : branche `main`, dossier `/docs`), puis, sur le téléphone ou la tablette, ouvrez l'adresse
https et choisissez « Installer l'application » (Android / Chrome) ou Partager → « Sur l'écran d'accueil »
(iPhone / iPad). Le jeu s'ouvre alors en plein écran et fonctionne sans réseau.
