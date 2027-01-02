# Pistes audio

Le jeu fait entendre des mots et des phrases : tout l'anglais, et en français les sons, les syllabes et les dictées. Pour chaque texte, dans l'ordre :
1. la **piste enregistrée**, si elle existe ;
2. sinon la **voix de l'appareil**, dans la bonne langue ;
3. sinon le texte s'écrit à l'écran (anglais) ou se montre un instant (dictée).

Aujourd'hui il n'y a aucune piste. On peut les ajouter petit à petit : chacune remplace la voix de l'appareil pour son texte, sans rien changer d'autre.

## Ajouter des pistes
1. Enregistrer un fichier par texte, en `.mp3` mono, 64 kbit/s, sans silence au début, voix claire et un peu lente. Anglais : une personne **anglophone** (accent britannique).
2. Le nommer comme le texte, en minuscules, sans accents, le reste remplacé par des tirets :
   | Texte | Fichier |
   |---|---|
   | `a dog` | `docs/audio/en/a-dog.mp3` |
   | `How are you?` | `docs/audio/en/how-are-you.mp3` |
   | `Le chat dort.` | `docs/audio/fr/le-chat-dort.mp3` |
3. `python3 tools/audio.py` (met la liste à jour), puis `python3 tools/build.py`.

Liste des textes à enregistrer, avec le nom de chaque fichier : `cd tools/tests && node ../liste_audio.js > /tmp/textes.csv` (elle se refait après chaque ajout de contenu). Au 02/01/2027 : 489 textes anglais, 397 français ; les phrases fabriquées (« I like cheese, bread and milk… », grands nombres, heures, prix, lettres épelées) restent à la voix de l'appareil.

## À savoir
- Poids : environ 10 ko par mot. Les pistes partent dans le site et dans l'application, pas dans la version Claude (elle garde la voix de l'appareil).
- Une voix de synthèse achetée convient aussi si sa licence permet de la diffuser dans un jeu. Ne jamais enregistrer la voix d'un enfant.
- Droits : garder hors du dépôt l'accord écrit de la personne enregistrée.
- Code : `PISTES` (`src/js/socle/audio-data.js`, écrit par `tools/audio.py`), `pisteDe` et `voixSuite` (`src/js/socle/voix.js`). Test : `ecoute_check`.
