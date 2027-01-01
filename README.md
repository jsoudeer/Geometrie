# Kawalouf (nom provisoire) — jeu éducatif du CP et du CE1

> Pour travailler sur le projet (humain ou Claude) : lire d'abord `CLAUDE.md`, puis `src/README.md` et `HISTORIQUE.md`.

Jeu pour le CP et le CE1 : maths, français, découverte du monde et anglais, et deux clans de 40 personnages à débloquer. Une page et ses images, sans bibliothèque. Rien n'est envoyé : la progression reste sur l'appareil.

- **Séance du jour** : 10 questions choisies (notions suivies, à revoir, nouveauté), +5 ⭐.
- **Aléatoire, Révision, Chrono, Manuel** : jouer librement, retravailler, relever un défi, choisir un thème.
- **À mon niveau** : chaque thème a son niveau, qui monte et descend.
- **Accueil** : la classe, puis la matière. **Mon espace** : qui joue (un profil par enfant), et son niveau partout.
- **Dix jeux et la Bataille** : toute la collection de personnages sert. **Boutique, Défis** : débloquer des personnages.
- **🔊** : écouter la question. **💾** : sauvegarder ou restaurer la progression (Réglages).

Le détail de chaque activité et de chaque règle est dans `cours.md`.

## Jouer

| Où | Comment |
|---|---|
| Site installable | `docs/` (GitHub Pages : branche `main`, dossier `/docs`). Sur le téléphone : « Installer l'application » (Android) ou Partager → « Sur l'écran d'accueil » (iPhone). Marche sans réseau |
| Application Android, iPhone | `app/` : voir `app/README.md` |

## Les documents

| Fichier | Contenu |
|---|---|
| `cours.md` | Le jeu expliqué aux parents et aux enfants |
| `src/README.md` | Organisation du code, ajouter une activité |
| `SAUVEGARDE.md` | Format de la sauvegarde, règles à ne pas casser |
| `HISTORIQUE.md` | Ce qui a été fait, section par section |
| `PROJETS.md` | Ce qui reste à faire, dont la feuille de route de la v1 |
| `AUDIO.md` | Ajouter de vrais enregistrements |
| `IMAGES_IA.md` | Créer des personnages |

`index.html` et `docs/index.html` sont **générés** : modifier `src/`, puis `python3 tools/build.py`. Tests : `tools/tests/`.

## Accessibilité (RGAA / WCAG AA)

Contrastes d'au moins 4,5:1 dans les deux thèmes, focus visible, tout au clavier (y compris les formes et les horloges), fenêtres fermables
par Échap, réponses annoncées aux lecteurs d'écran, juste et faux signalés par un symbole en plus de la couleur, mouvement réduit
respecté. Contrôle automatique : `a11y_audit.js`.
