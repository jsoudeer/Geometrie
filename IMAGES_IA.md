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

## 5. API Gemini (à tester)
- Hôte `generativelanguage.googleapis.com`, clé dans l'en-tête `x-goog-api-key`. La clé est un **secret réseau** de l'environnement
  claude.ai/code : elle est ajoutée toute seule aux requêtes. **Ne jamais la demander, l'afficher ni l'écrire dans le dépôt (public).**
- Premier essai : lister les modèles, sans rien générer. **Demander l'accord avant toute génération payante**, annoncer le nombre
  d'images et le coût, puis tenir le compte ici (§ 7).
- Prix relevés sur des sites tiers, à confirmer chez Google : environ 0,034 $ par image de 1024 px (Nano Banana 3 ou 2.1), pas d'offre
  gratuite par l'API, achat minimum 10 $. Collection entière : environ 170 images, 350 avec les ratés, soit environ 12 $.
- Inconnu : l'API rend-elle un fond transparent ? Sinon, fond uni bien contrasté puis détourage (`tools/kawaii.py`, `cutout`).

## 6. Ordre de travail conseillé
1. Tester l'API, puis Postou en trois niveaux (base, Évolué, Ultime) et faire valider le style.
2. Maquette « détouré + décors ».
3. Images en pied manquantes : Vroumi (cat14), Bondi (cat16), Fossile (cat25), et Postou (cat13) si l'essai n'est pas retenu.
4. Un Brainrot 3D repassé en 2D ; s'il plaît, le reste de l'équipe par petites séries.
5. Niveaux Évolué et Ultime des autres personnages.

## 7. Dépenses API
| Date | Images | Coût | Notes |
|---|---|---|---|
| — | 0 | 0 $ | pas encore commencé |
