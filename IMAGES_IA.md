# Générer les personnages par IA : bilan des essais et marche à suivre (29/12/2026)

À lire avant de générer ou d'intégrer une image de personnage. **Rien n'est encore intégré dans le jeu** : les essais sont
dans `wip/essais-2026-12-29/`.

## 1. Essais
| Outil | Image (`wip/essais-2026-12-29/`) | Résultat |
|---|---|---|
| FLUX.1 Kontext dev (Hugging Face, 28 étapes) | `flux-postou-base.webp` | Bon : même personnage, même style, contour un peu plus épais. Utilisable. |
| idem, 20 étapes | `flux-bondi-base.webp` | À refaire : pas de short (consigne incomplète), jambes et mains trop humaines, pelage trop orangé. |
| idem, 20 étapes | `flux-postou-evolue.webp` | Moyen : pose inchangée, écusson bizarre sous l'enveloppe. L'utilisateur n'est pas convaincu. |
| **Nano Banana** (application Gemini, par l'utilisateur) | `nanobanana-postou-evolue-ciel.jpg`, `…-detoure.png` | **Très bon** : vraie pose de vol, uniforme soigné, style 2D conservé, vraie transparence (halos compris). |
| Découpe automatique de cette dernière | `nanobanana-postou-evolue-seul.png` | Bon ; reste un peu de lumière à nettoyer autour de l'enveloppe. |
| **Nano Banana 3 par l'API**, 3 images, aucune reprise | `nb3-postou-base.png`, `nb3-postou-evolue.png`, `nb3-postou-ultime.png` | **Très bon** : même visage sur les trois niveaux, tenue complète, pattes d'animal, vraie transparence sans détourage. Style validé par l'utilisateur. |

**Constat : Nano Banana est nettement meilleur que FLUX.** Hugging Face gratuit : 5 min de calcul par jour, 0,9 min comptée
pour une image en 28 étapes (environ 5 images par jour) ; licence « dev » à vérifier avant tout usage commercial. Seul le connecteur
personnalisé (`https://huggingface.co/mcp?login`, avec le Space ajouté) a fonctionné, pas celui de l'annuaire de Claude.

## 2. Direction proposée par l'utilisateur
- **Personnages détourés** (transparents) **+ décors types**, au lieu d'une image avec son décor incrusté. Raison principale :
  lisibilité en Bataille et pour la mascotte, avec un seul fichier pour tous les usages.
- Proposé par Claude, **pas encore validé** : 6 à 8 décors dessinés par le code (ciel étoilé, flammes, océan, forêt, bonbons, éclairs,
  glitch…), effets et petits objets animés par le jeu (lettres pour Postou), décor de plus en plus riche de la base à Ultime ;
  les 12 Évolués actuels (cat01 à cat12, décor incrusté) restent comme ils sont.
- Étape prévue avant de toucher au jeu : une **maquette hors du jeu** (Postou, 3 décors animés, carte de Bataille, mascotte).

## 3. Tailles et poids (mesurés, WebP qualité 78, 400 px de haut)
| Version de Postou Évolué | Poids |
|---|---|
| Avec ciel incrusté | 21 Ko |
| Détouré avec lettres et halos | 42 à 59 Ko |
| **Détouré, personnage seul** | **27 à 32 Ko** (27 avec `alpha_quality=60`) |

- Le détouré n'est donc **pas** plus léger ; on arrive à peu près au poids actuel si le visage est découpé dans la même image.
- Fichiers de travail (`assets/`) : 560 px en pied, 256 px pour le visage ; `tools/embed.py` réduit l'en pied à **400 px** dans le jeu.
  Images générées : 1024 px. Garder les originaux.

## 4. Consignes de style
Toujours joindre l'image actuelle du personnage. À préciser : même visage, **contour brun foncé, aplats de couleur, gros yeux
brillants, joues roses**, personnage entier, format carré, aucun texte, **fond transparent ou uni**, pas d'ombre au sol, pas d'objets
ni de traînées autour (le jeu les ajoutera). **Décrire la tenue complète (haut ET bas)** et garder des pattes d'animal.
Brainrots : créations originales de l'utilisateur, jamais les personnages connus d'Internet.

Consigne qui a donné la bonne image (application Gemini, avec le buste `wip/grok-image-925d9028-…jpg`) :

> Voici Postou, un chiot facteur. Dessine-le en pied, dans exactement le même style : contour brun foncé, aplats de couleur, gros
> yeux brillants. Version « Évolué » : il bondit en plein vol, cape dorée au vent, uniforme bleu à liseré doré, sacoche brune,
> enveloppe lumineuse dans la gueule, lettres scintillantes autour de lui. Fond bleu nuit étoilé, format carré, personnage entier,
> aucun texte.

## 5. API Gemini (testée le 29/12/2026, elle fonctionne)
- Hôte `generativelanguage.googleapis.com`, clé dans l'en-tête `x-goog-api-key` (sans « Bearer »). La clé est un **secret réseau** de
  l'environnement claude.ai/code « Geometrie » : elle est ajoutée toute seule aux requêtes. **Ne jamais la demander, l'afficher ni
  l'écrire dans le dépôt (public).**
- **Demander l'accord avant toute génération payante**, annoncer le nombre d'images et le coût, puis tenir le compte ici (§ 7).
- Modèle retenu : `gemini-nano-banana-3`. Lister les modèles (gratuit) : `GET /v1beta/models?pageSize=1000`.
- Requête : `POST /v1beta/models/gemini-nano-banana-3:generateContent`, images de référence en `inlineData` puis la consigne en `text`, avec
  `"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"1:1","imageSize":"1K","background":"TRANSPARENT"}}`.
  Réponse : PNG 1024 px avec vraie transparence, en base64 dans `inlineData` ; 10 s pour la première image.
- **Coût calculé : environ 0,055 $ par image** : 0,034 $ l'image, le reste en « réflexion » (1 200 à 3 400 jetons) et en images jointes.
  Tarifs relevés par recherche web (la page de Google est bloquée depuis la session) : 1,50 $ le million de jetons en entrée, 7,50 $ en
  réflexion, 30 $ en image. Collection : environ 9 $ pour 170 images, 19 $ pour 350. Mode différé (« batch ») annoncé à moitié prix, non testé.
- Consignes utilisées, en anglais : style du § 4, tenue complète, pose, puis « whole character inside the frame with a margin, transparent
  background, no ground shadow, no scenery, no floating objects, no sparkles, no halo, no white sticker border, no text ». Base : buste
  Grok en référence. Évolué et Ultime : la nouvelle base (visage, style) + `nanobanana-postou-evolue-seul.png` (pose, uniforme).
- Progression des niveaux : base = tenue simple, debout ; Évolué = vol, liserés dorés, cape courte ; Ultime = nouvelle silhouette (ailes
  en papier à lettres, casquette, épaulettes, longue cape).
- Poids dans le jeu (400 px de haut, WebP 78, `alpha_quality=60`) : 21, 26 et 35 Ko.

## 6. Ordre de travail conseillé
1. ~~Tester l'API, puis Postou en trois niveaux~~ (fait) ; style validé. **Nouvelle direction (§ 8) : on repart de zéro pour les personnages**, les points 3 à 5 sont à revoir selon elle.
2. ~~Maquette « détouré + décors »~~ (faite, § 10, à valider).
3. Images en pied manquantes : Vroumi (cat14), Bondi (cat16), Fossile (cat25), et Postou (cat13) si l'essai n'est pas retenu.
4. Un Brainrot 3D repassé en 2D ; s'il plaît, le reste de l'équipe par petites séries.
5. Niveaux Évolué et Ultime des autres personnages.

## 7. Dépenses API
| Date | Images | Coût | Notes |
|---|---|---|---|
| 29/12/2026 | 3 | environ 0,17 $ (calculé d'après les jetons) | Postou base, Évolué, Ultime ; aucune reprise |
| 29/12/2026 | 18 | environ 0,89 $ (calculé d'après les jetons) | § 8 : six nouveaux personnages en trois niveaux ; aucune reprise |
| 29/12/2026 | 5 | environ 0,31 $ (calculé d'après les jetons) | § 9 : essai du style flamboyant (Abrachat, Châtaigne) ; aucune reprise |
| 29/12/2026 | 25 | environ 1,41 $ (calculé d'après les jetons) | § 9 : série 1 passée en flamboyant (10), série 2 (15) ; aucune reprise |
| 29/12/2026 | 29 | environ 1,57 $ (calculé d'après les jetons) | Contrôle qualité : 14 images refaites, souvent en deux versions |
| 29/12/2026 | 10 | environ 0,54 $ (calculé d'après les jetons) | § 13 : deux Brainrots en cinq styles |
| 29/12/2026 | 10 | environ 0,59 $ (calculé d'après les jetons) | § 13 : évolutions des deux Brainrots, deux versions par niveau (quatre pour l'Évolué de Fenicottero) |
| 29/12/2026 | 32 | environ 1,75 $ (calculé d'après les jetons) | § 13 : dix autres Brainrots, trois niveaux (30 images et 2 reprises) |
| 29/12/2026 | 85 | environ 4,79 $ (calculé d'après les jetons) | § 14 : série 3, 24 personnages à trois niveaux (72 images et 13 reprises) |
| 29/12/2026 | 54 | environ 3,07 $ | Évolutions manquantes de 32 anciens (52 images) ; 2 reprises (Merlinou, Ventilo) |
| 29/12/2026 | 3 | environ 0,23 $ | Trois propositions d'image d'accueil (16:9, 2K) ; `wip/accueil-2026-12-29/` |
| 30/12/2026 | 13 | environ 0,67 $ | Évolués de cat01 à cat12 refaits sans fond noir ; 1 reprise (Éclairon) |
| **Total** | **287** | **environ 15,98 $** | |

## 8. Nouvelle équipe Kawaii (direction de l'utilisateur, 29/12/2026)
**On ne reprend pas forcément les personnages actuels.** Recette :
- un **animal mignon** : le chat en priorité, puis chien, lapin, capybara ;
- **+ un thème** : élément naturel (eau, feu…), saison, rôle de RPG (magicien, guerrier…), métier du quotidien (facteur, jardinier…) ou super-héros ;
- association cohérente si possible (chien et courrier, lapin et carottes) ; nom qui sonne bien ;
- **panachage des poses** : debout, à quatre pattes, allongé ; le plus kawaii possible ; trois niveaux (base, Évolué, Ultime).

Images dans `wip/personnages-2026-12-29/` (`<nom>-base|evolue|ultime.png`), consignes exactes dans `consignes.py` du même dossier. **À valider par l'utilisateur ; rien dans le jeu.**

| Fait | Animal | Thème | Pose |
|---|---|---|---|
| Châtaigne | chat | automne | quatre pattes |
| Chamalou | chat guimauve | feu | allongé |
| Chavalier | chat tigré | chevalier (RPG) | debout |
| Pimpon | dalmatien | pompier | quatre pattes |
| Potapin | lapin bélier | fermier | debout |
| Capybulle | capybara | eau, bain chaud | allongé |
| Abrachat | chat bleu nuit et blanc | magicien (RPG) | debout |
| Super Chaussette | chat roux à pattes blanches | super-héros | debout |
| Chabatta | chat doré comme un pain | boulanger | allongé |
| Corgivre | corgi bleu glacé | glace | quatre pattes |
| Lunapin | lapin gris perle | astronaute, lune | debout |
| Capyjama | capybara | sommeil | allongé |

Méthode (premiers essais en style doux, Évolués et Ultimes gardés dans `style-doux/` ; **remplacés par le § 9**) : la base part de `nb3-postou-base.png` comme référence de trait seulement ; Évolué et Ultime partent de la base du personnage.
Limite vue : visage et angle changent peu d'un niveau à l'autre (net sur Châtaigne) ; demander une pose et un angle différents si on veut plus de contraste.

Idées proposées par Claude, **pas encore validées** :

| Animal | Idées |
|---|---|
| Chat | Chaloupe (marin, quatre pattes), Chakura (printemps, cerisier, quatre pattes), Flochat (hiver, neige, quatre pattes), Chatelune (lune, allongé) |
| Chien | Shibushido (shiba samouraï, debout), Teckléclair (teckel, foudre, quatre pattes), Toudoux (chien berger en laine, allongé), Avalou (saint-bernard secouriste, quatre pattes) |
| Lapin | Lapinceau (peintre, debout), Tulapin (tulipes, quatre pattes) |
| Capybara | Capytaine (pirate, debout), Capycine (jardin d'été, fleurs, allongé) |

## 9. Style « flamboyant » (essai du 29/12/2026, inspiré de Lavandou, Cœurette et Pétale)
Ce qui rend ces trois chats (cat01 à cat03) flamboyants : **le rendu change en évoluant**. Base = dessin simple, contour foncé, aplats.
Évolué = fourrure longue peinte poil par poil, contour remplacé par un liseré de lumière, yeux-bijoux pleins d'étoiles, matières précieuses,
une couleur dominante forte, lumière et particules sur fond noir.

Recette testée : base en style doux (§ 8), puis Évolué et Ultime avec **deux images jointes** : la base (identité) et `cat01_evo1_full.png` (rendu
seulement). Consignes exactes : `wip/personnages-2026-12-29/consignes-flamboyant.py`. Série 2 et reste de la série 1 : `consignes-serie2.py`.
- La transparence tient, lueur comprise, sur fond clair comme sur fond nuit ; l'effet est plus fort sur fond sombre.
- Des étincelles et feuilles restent autour du personnage : elles font partie de l'image.
- Environ 0,065 $ par image Évolué ou Ultime ; 30 à 61 Ko dans le jeu (bases : 16 à 21 Ko). Les 12 personnages en trois niveaux :
  environ 1,3 Mo, soit 1,7 Mo une fois encodés dans `index.html` (4,6 Mo aujourd'hui), visages non compris.
- À améliorer : Abrachat Évolué et Ultime se ressemblent trop ; réserver un changement de pose et de silhouette à l'Ultime.
- **Décidé par l'utilisateur : toute l'équipe en flamboyant** (base douce, Évolué et Ultime flamboyants). Fait pour les 12 personnages du § 8.
- Décrire pour l'Ultime une **pose et une silhouette différentes** (« very different from levels 1 and 2 ») : c'est ce qui marche le mieux.
- Pour un animal autre que le chat, préciser « not a cat », car l'image de rendu jointe est un chat.
- Petits défauts vus : couleur des yeux qui change entre Évolué et Ultime (Super Chaussette, Potapin, Chamalou) ; la fixer dans la consigne (corrigé, voir § 11).

## 10. Maquette hors du jeu (29/12/2026, à valider par l'utilisateur)
`wip/maquette-2026-12-29/index.html` (aussi publiée en page privée « Maquette équipe Kawaii ») : 12 personnages × 3 niveaux, écrans Admirer,
Bataille et Mascotte.
- **7 décors dessinés par le code** (canvas, sans bibliothèque) : automne, braises, océan, nuit, neige, potager, éclat. Une seule fonction
  `scene(ctx, l, h, décor, niveau, temps)` : animée en grand, une image figée dans les cartes ; plus riche et plus sombre à chaque niveau.
- **Un seul fichier par personnage et par niveau** : le visage est découpé dans l'image en pied par trois nombres (centre x, centre y, taille), voir le tableau `C`.
- Images à 512 px : 1,7 Mo pour les 36 (1,3 Mo à 400 px).
- **Décidé par l'utilisateur : visages pour la sélection de l'équipe, personnages en pied pour le combat** (arène plein écran, sans cartes).
- Images embarquées dans `index.html`, seulement pour les personnages gardés (choix par défaut ; à revoir si le jeu devient trop lourd : ≈ 6,8 Mo avec les 82).

## 11. Contrôle qualité (29/12/2026)
**L'utilisateur autorise à être exigeant : refaire une image qui a un défaut, quitte à dépenser plus.** Regarder chaque image en grand (600 px ou plus),
pas seulement en planche. 14 images sur 36 refaites ; consignes dans `wip/personnages-2026-12-29/consignes-reprises.py`, anciennes versions dans l'historique git.

À vérifier à chaque fois :
- l'animal se reconnaît du premier coup dès la base (Châtaigne faisait renard, Corgivre fennec) : décrire l'anatomie de la race ;
- grosse tête, petit corps, y compris pour l'Ultime (Chavalier était devenu élancé) ;
- pas de cheveux humains : décrire la crinière dans la matière du thème (flammes, brioche) ;
- rien qui flotte sans raison ni objet que personne ne tient ; tenue gardée d'un niveau à l'autre ;
- même couleur d'yeux et même regard (les capybaras gardent les yeux mi-clos) ; un signe distinctif suivi sur les trois niveaux
  (chaussettes bleue et jaune de Super Chaussette).

Méthode : pour l'Ultime, joindre **la base puis l'Évolué du personnage** (et non plus cat01) ; demander deux versions et choisir ; pour un petit défaut,
renvoyer l'image avec « Change absolutely nothing else » (antenne de Lunapin enlevée ainsi).

## 12. Dans le jeu (29/12/2026)
**Décidé par l'utilisateur : les nouveaux s'ajoutent aux anciens.** cat36 à cat47, dans l'ordre du § 8 ; le dalmatien s'appelle **Pompitou** dans le jeu
(cat35 s'appelait déjà Pimpon). `tools/nouveaux.py` fabrique les fichiers de `assets/cats/` : visage posé sur le décor de son thème
(`wip/personnages-2026-12-29/decors/`, dessinés par la maquette, avec les boîtes de cadrage), personnage en pied détouré.
La Bataille en arène avec les personnages en pied (§ 10) est dans le jeu depuis le 30/12/2026 (HISTORIQUE § 97).

## 13. Brainrots : style et premières évolutions (29/12/2026)
**Style choisi par l'utilisateur : 1, film animé 3D.**
Concept de l'utilisateur : **un animal mélangé à un objet**. Deux personnages inédits, Ippopotamo Lavatrice (hippopotame + lave-linge) et Fenicottero
Ombrellone (flamant + parapluie), chacun en cinq styles : 1 film animé 3D, 2 photo absurde, 3 pâte à modeler, 4 sticker graffiti, 5 carte années 90.
Essais de style : `wip/brainrots-2026-12-29/styles/`. Trois niveaux retenus : `ippo-` et `feni-` `base|evolue|ultime.png`, consignes dans `consignes-evolutions.py`.
**Dix autres** dans le même style (consignes : `consignes-dix.py`) : Polpo Lampadario, Toro Popcornino, Lama Fisarmonica, Zebra Pianoforte, Rinoceronte Betoniera, Tucano Frullatore, Pipistrello Discoteca, Bruco Trenino, Tricheco Teiera, Canguro Distributore.
Les douze sont dans le jeu (br36 à br47) ; l'utilisateur fera sa sélection dans la page de réglages. Cadrage des visages et décors : `decors/cadres.json`.
Leçon : dire que l'objet **est** le corps (hublot = ventre, tuyau = queue, manche = cou) donne une vraie fusion, au lieu d'un objet posé sur la tête.
Leçon : pour l'Évolué, exiger « NOT a copy with added effects: redraw in a NEW POSE », sinon le modèle recopie la base et ajoute seulement des effets.

## 14. Série 3 : douze de plus par clan (29/12/2026)
Mêmes règles que les séries 2 (Kawaii flamboyants, Brainrots film animé 3D). Images et consignes : `wip/serie3-2026-12-29/` (WebP qualité 95, bien plus léger que le PNG).
- **Kawaii (cat48 à cat59)** : Chakura (printemps), Chapitaine (pirate), Foudrou (orage), Pharachat, Chamouraï, Chamane (forêt), Toubibou (médecin), Wafficier (policier), Soleillou (été), Lapin des Bois (archer), Rockarotte (rock), Capyglace (glaces).
- **Brainrots (br48 à br59)** : Giraffa Telescopio, Struzzo Mongolfiera, Cammello Divano, Aragosta Motocicletta, Medusa Carosello, Pavone Tavolozza, Formichiere Trombone, Ragno Batteria, Gorilla Cassaforte, Armadillo Mappamondo, Scorpione Escavatore, Alce Biblioteca.

Leçons : écrire « There is NO separate … » quand l'animal se pose sur l'objet au lieu d'en être un ; pas de corde ni de fumée qui sort du cadre ; « fill at most 80 percent of the frame » ;
pour un Ultime trop sage, chiffrer la taille des effets (« twice as wide as the head ») ; vérifier que rien ne barre le visage (corde d'arc).

## 15. Évolutions manquantes des anciens (29/12/2026)
**Demandé par l'utilisateur : ajouter les évolutions manquantes, sans refaire les images anciennes.** Seuls les anciens qu'il garde sont complétés :
Ultime de cat01 à cat12 (leur Évolué existait) ; Évolué et Ultime de cat19, 20, 24, 29 et de br01 à br07, 14, 18, 20, 21, 22, 27, 29, 32, 33.
Images, cadrages et consignes : `wip/evolutions-2026-12-29/` ; `tools/nouveaux.py` n'écrit que les fichiers `_evo1` et `_evo2` manquants, jamais la base.
Leçons : donner la base (et l'Évolué) en référence et décrire l'animal en toutes lettres ; répéter l'humeur du personnage (Ventilo grognon) sinon il sourit ;
« cercle magique » fait apparaître des symboles, demander un simple anneau de poussière d'étoiles.
**Poids** (avant le § 99 de l'HISTORIQUE : les images sont maintenant hors de la page, cette limite ne joue plus) : avec les 118 personnages `index.html` fait 17,5 Mo, au-dessus des 16 Mo d'une page Claude ; avec les 80 gardés il fait 16,2 millions d'octets et passe.

## 16. Image d'accueil (29/12/2026)
**Choisi par l'utilisateur, « pour l'instant » : le face à face.** Les trois propositions sont gardées dans `wip/accueil-2026-12-29/` (`face-a-face`, `course`, `portrait`,
2720×1530), avec l'image précédente (`ancienne.webp`) et les consignes. Pour en changer : réduire l'image choisie en 1280×720 dans `assets/branding/splash.png`, puis `python3 tools/embed.py`.
Contrainte : l'accueil coupe l'image en deux au milieu (les moitiés s'entrechoquent), donc un clan de chaque côté et aucun visage sur la coupe.

## 17. Évolués de cat01 à cat12 sans fond noir (30/12/2026)
**Demandé par l'utilisateur** : l'arène montrait ces douze images (peintes sur fond noir) dans un halo. Même pose et même identité, détourées ; Éclairon redevient un chaton rond (pose neuve).
Images : `wip/evolutions-2026-12-29/cat01-1.webp` à `cat12-1.webp`, consignes dans `consignes-evolues.py`. `tools/evo.py`, qui refabriquait les anciennes, est supprimé (anciennes images : `wip/grok-image-*`).
Leçon : pour refaire une image dessinée sur fond noir, demander « bright, solid, colourful shapes that also look good on a light background », sinon les lueurs disparaissent sur fond clair ;
quand la base est un dessin au trait, donner aussi l'Ultime comme modèle de rendu.
