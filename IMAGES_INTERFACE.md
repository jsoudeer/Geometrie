# Images de l'interface : ce qui peut être amélioré avec Nano Banana (01/01/2027)

Les personnages ont leurs images (`IMAGES_IA.md`). Tout le reste est encore fait d'emojis et de couleurs. **Chaque emplacement est déjà prêt** : on dépose
un fichier au bon nom, le jeu l'affiche ; tant qu'il n'existe pas, l'emoji reste. On peut donc avancer image par image.

## 1. Mode d'emploi
1. Générer l'image (API Gemini, modèle et réglages : `IMAGES_IA.md` § 5 ; **demander l'accord et annoncer le coût avant**, environ 0,055 $ par image).
2. L'enregistrer en PNG dans `assets/ui/<nom>.png`, avec le **nom exact** des tableaux ci-dessous.
3. `python3 tools/embed.py` (2 minutes) : réduit, convertit en WebP, range dans `docs/img/`, reconstruit le jeu.
4. Regarder l'écran sur un téléphone : `node tools/tests/jeux_fit_check.js --captures` écrit toutes les vues dans `/tmp/geo_tests/jeux/`.
5. Livrer comme d'habitude (`CLAUDE.md`), noter la dépense dans `IMAGES_IA.md` § 7.

Test : `images_interface_check.js` vérifie que chaque nom écrit ici s'affiche bien quelque part dans le jeu.

## 2. Un style commun (à valider sur une image d'essai avant la série)
Les Kawaii sont en dessin 2D, les Brainrots en 3D de film animé. Il faut un style neutre, qui aille avec les deux. Proposition :

> Soft 3D toy-like illustration for a children's game: rounded shapes, matte clay and felt materials, warm daylight, saturated but soft colours,
> a slightly absurd funny detail. Thick simple silhouette readable at 40 pixels. No text, no letters, no numbers, no logo, no people.

- **Icônes et objets** : carré 1:1, un seul objet, fond **transparent**, marge de 8 %, pas d'ombre au sol.
- **Fonds** : calmes, peu contrastés, rien d'important au milieu (le texte passe devant).
- Palette : violet `#B59BF2` (Maths), corail `#FF9F8A` (Français), menthe `#74D3B8` (Découverte), bleu `#7FBDFB` (Anglais), rose `#FF8FAE` (Kawaii), citron vert `#C6FF3D` et nuit `#15101F` (Brainrot).
- Jamais de chiffre ni de lettre dans l'image : l'IA les écrit mal, et une erreur s'apprend.

## 3. Priorité 1 : l'identité (6 images, environ 0,35 $)
| Nom | Format | Quoi | Consigne |
|---|---|---|---|
| `fond-cats` | 9:16 | Fond de l'accueil, de Mon espace et des jeux, Team Kawaii | very soft pastel sky, pink and cream clouds, tiny stars, empty centre, extremely low contrast |
| `fond-brainrot` | 9:16 | Le même, clan Brainrot | deep violet night sky, faint lime glow on the horizon, floating absurd household objects far away and blurred, empty centre, very low contrast, dark |
| `monde-maths` | 5:6 | Carte Maths de l'accueil | a violet toy landscape made of cubes, rulers, clocks and dominoes, calm empty area in the upper left third |
| `monde-francais` | 5:6 | Carte Français | a coral landscape made of giant open books, pencils as trees, a paper-boat river, calm empty area in the upper left third |
| `monde-decouverte` | 5:6 | Carte Découverte | a mint landscape with a small volcano, a castle, a rocket and a globe-shaped hill, calm empty area in the upper left third |
| `monde-anglais` | 5:6 | Carte Anglais | a sky-blue landscape with a red double-decker bus, a teapot hill and speech-bubble clouds, calm empty area in the upper left third |

Aujourd'hui, chaque carte montre un personnage guide (Merlinou ou Gorilla Cassaforte pour les maths, etc.). L'image remplace le guide : on peut aussi joindre
l'image du guide et demander « place this exact character in the lower right corner ».

## 4. Priorité 2 : les jeux (11 icônes, environ 0,60 $)
| Nom | Jeu | Objet |
|---|---|---|
| `jeu-bataille` | La bataille | two toy swords crossed over a round shield, half pink half lime |
| `jeu-equipe` | Équipe du jour | three different animal paws stacked together, high-five |
| `jeu-diplomes` | Les diplômes | a rolled diploma with a ribbon wearing a tiny graduation cap |
| `jeu-professeur` | Le professeur, c'est toi | a red pencil with round glasses in front of a small blackboard |
| `jeu-expedition` | L'expédition | a stuffed backpack with a compass and a folded map sticking out |
| `jeu-tour` | La tour | a wobbly striped tower with a spiral staircase and a flag |
| `jeu-orchestre` | L'orchestre | a trumpet, a drum and a tambourine merged into one funny instrument |
| `jeu-quiest` | Qui est-ce ? | a magnifying glass looking at a card with a mystery silhouette |
| `jeu-marche` | Le marché | a striped market stall with a basket of fruit |
| `jeu-duel` | Duel en famille | two game pawns facing each other on a small split podium, blue and red |
| `jeu-carnet` | Le carnet d'histoires | an open notebook from which a tiny paper landscape pops up |

## 5. Priorité 3 : l'expédition (9 lieux et 27 souvenirs, environ 2 $)
Lieux : un petit paysage rond, comme posé sur un plateau de jeu, fond transparent.

| Nom | Lieu | Paysage |
|---|---|---|
| `lieu-formes` | Forêt des Formes | trees shaped like cones, spheres and triangles |
| `lieu-symetrie` | Lac Miroir | a perfectly still lake reflecting a butterfly island |
| `lieu-repere` | Désert des Boussoles | dunes with a giant half-buried compass |
| `lieu-solides` | Cité des Cubes | a tiny city built only of cubes, cylinders and pyramids |
| `lieu-temps` | Vallée des Horloges | hills with sundials and hourglasses instead of trees |
| `lieu-mesures` | Mont Mesure | a mountain shaped like a stack of rulers with a weighing scale on top |
| `lieu-nombres` | Plaine des Nombres | a wheat field where the ears are abacus beads |
| `lieu-calcul` | Volcan du Calcul | a friendly volcano throwing marbles |
| `lieu-logique` | Temple des Énigmes | a small temple made of puzzle pieces |

Souvenirs : un petit objet précieux, fond transparent. Pour dépenser moins, on peut en demander neuf sur une planche 3 × 3 puis découper.

| Lieu | Noms |
|---|---|
| Forêt des Formes | `souvenir-formes-caillou` (caillou à trois côtés), `souvenir-formes-toile` (toile d'araignée parfaite), `souvenir-formes-feuille` (feuille étoilée) |
| Lac Miroir | `souvenir-symetrie-papillon` (papillon de verre), `souvenir-symetrie-miroir` (éclat de miroir), `souvenir-symetrie-plume` (plume de cygne) |
| Désert des Boussoles | `souvenir-repere-boussole` (vieille boussole), `souvenir-repere-carte` (bout de carte), `souvenir-repere-cactus` (cactus en pot) |
| Cité des Cubes | `souvenir-solides-de` (dé géant), `souvenir-solides-glacon` (glaçon éternel), `souvenir-solides-vase` (vase cylindre) |
| Vallée des Horloges | `souvenir-temps-sablier` (sablier doré), `souvenir-temps-reveil` (réveil bavard), `souvenir-temps-page` (page de calendrier) |
| Mont Mesure | `souvenir-mesures-regle` (règle en bois), `souvenir-mesures-balance` (petite balance), `souvenir-mesures-fiole` (fiole) |
| Plaine des Nombres | `souvenir-nombres-boulier` (boulier ancien), `souvenir-nombres-bille` (bille noire), `souvenir-nombres-ticket` (ticket) |
| Volcan du Calcul | `souvenir-calcul-lave` (pierre de lave), `souvenir-calcul-braise` (braise tiède), `souvenir-calcul-cristal` (cristal rouge) |
| Temple des Énigmes | `souvenir-logique-cle` (clé), `souvenir-logique-piece` (pièce de puzzle), `souvenir-logique-parchemin` (parchemin plié) |

## 6. Priorité 4 : décors et produits (environ 1,20 $)
Décors (1:1, le jeu les voile à 78 % pour que le texte reste lisible) :

| Nom | Où | Quoi |
|---|---|---|
| `decor-tour` | La tour | inside of a round stone tower, spiral stairs, warm lanterns |
| `decor-marche` | Le marché | a sunny village square with market stalls, blurred |
| `decor-orchestre` | L'orchestre | a small theatre stage with open curtains |
| `decor-expedition` | L'expédition | an old parchment map texture, almost blank |
| `decor-carnet` | Le carnet | a cosy reading corner with cushions and a lamp, blurred |

Produits du marché (icônes transparentes) : `produit-pomme`, `produit-banane`, `produit-fraise`, `produit-carotte`, `produit-champignon`, `produit-fromage`, `produit-croissant`,
`produit-citron`, `produit-patate`, `produit-ananas`, `produit-mais`, `produit-melon`. Pièces et billets restent dessinés par le jeu : ils doivent être justes.

## 7. Plus tard : une image par histoire (24 images, environ 1,30 $)
`histoire-<personnage>` (4:3), par exemple `histoire-cat01`, `histoire-cat03`, `histoire-br55`. Elle remplace le personnage en haut de la page. Joindre l'image en pied du personnage,
décrire **le début** de l'histoire (`src/js/jeux/histoires.js`), jamais la fin ni la réponse à une question.

## 8. À faire en dernier, quand le nom sera choisi
- **Logo** : fait (`src/logo.svg`, un cerveau rose, à côté du nom en deux couleurs). Les icônes de l'application en viennent : `cd tools/tests && node ../icones.js`.
- **Icône de l'application** : `docs/icons/` (192, 512, « maskable », Apple). Idée : un visage moitié Lavandou, moitié Baguetto Montone.
- **Image de démarrage** : `assets/branding/splash.png` (IMAGES_IA § 16). Elle porte « VS » et va bien telle quelle.

## 9. Message à coller pour lancer la session dédiée
> Lis `CLAUDE.md`, `IMAGES_INTERFACE.md` et `IMAGES_IA.md` (§ 4, 5 et 11). On fait les images de l'interface avec l'API Gemini, déjà configurée. Commence par une seule image
> d'essai, `jeu-expedition`, en deux styles différents, et montre-les-moi dans l'écran des jeux. Quand j'ai choisi, annonce le coût de la priorité 1 et attends mon accord.
