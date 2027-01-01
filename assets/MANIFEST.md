# Images sources des personnages

Ces fichiers servent à fabriquer les images du jeu (`docs/img/`) avec `python3 tools/embed.py`. Le jeu ne les lit jamais directement.
Noms, rôles, ordre et personnages gardés : `src/js/equipe.js` (seule liste à jour).

| Fichier (`assets/cats/` ou `assets/brainrot/`) | Contenu |
|---|---|
| `<id>.png` | Le visage, carré, posé sur un décor |
| `<id>_full.png` | Le personnage en pied, détouré |
| `<id>_evo1.png`, `<id>_evo1_full.png` | Évolué |
| `<id>_evo2.png`, `<id>_evo2_full.png` | Ultime (sans image propre, il reprend celle d'Évolué) |

- Ajouter ou remplacer un personnage : `tools/nouveaux.py` prépare les images depuis `wip/`, puis `tools/embed.py` les embarque. Consignes de style : `IMAGES_IA.md`.
- **Un identifiant (`cat01`, `br05`…) ne change jamais de personnage**, même retiré du jeu : les sauvegardes s'y réfèrent (`SAUVEGARDE.md`).
- Réserve : `wip/plus-tard/`, 55 personnages déjà découpés, avec un nom proposé (`NOMS.md`).
- `assets/branding/splash.png` : l'image d'accueil.
