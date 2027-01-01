# L'application Android et iPhone

Le jeu est le même que sur le site. [Capacitor](https://capacitorjs.com) l'enveloppe dans une vraie application : tout est dans le téléphone, rien n'est chargé depuis Internet.

| Fichier | Rôle |
|---|---|
| `capacitor.config.json` | Identifiant et nom de l'application. **L'identifiant ne pourra plus changer** après la première mise en ligne |
| `package.json` | Versions des outils ; `npm run android` et `npm run ios` créent les projets |
| `preparer_android.py` | Icône, écran d'ouverture et numéro de version (pris dans `src/manifest.json`) |
| `www/`, `android/`, `ios/` | Générés, jamais versionnés |

La page est écrite par `python3 tools/build.py --app` : celle du site, **sans** service worker, **sans** mode débogage (un magasin refuse les fonctions cachées), et avec une règle qui interdit toute connexion. Le code propre à l'application est dans `src/js/appli.js`. Test : `appli_check.js`.

## Obtenir une application d'essai (Android)

Elle se construit toute seule à chaque nouvelle version (`src/manifest.json`). Sur GitHub : onglet **Actions** → « Application Android (essai) » → la dernière ligne verte → en bas de la page, « Artifacts » (il faut être connecté ; **Run workflow** la reconstruit à la demande). Le fichier `kawaii-vs-brainrot-essai` contient l'application à installer (`.apk`). Elle est signée avec une clé d'essai : utilisable sur ses propres appareils, pas dans un magasin.

Sur un ordinateur (Node 24, Java 21, SDK Android) :

```
cd app && npm ci && npm run android && python3 preparer_android.py
cd android && ./gradlew assembleDebug
```

## Avant un magasin

- Choisir le **nom** et l'**identifiant** définitifs.
- Créer la clé de signature et la garder hors du dépôt, en deux endroits (la perdre complique ou empêche les mises à jour).
- Mettre en ligne la politique de confidentialité, avec un contact.
- iPhone : il faut un Mac avec Xcode (ou un service de compilation), et un compte développeur Apple.
