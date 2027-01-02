# Les textes du jeu : mode d'emploi

Ici, pas de code : seulement les phrases, les mots et les questions de **français**, de **découverte du monde** et
d'**anglais**, un fichier par classe (`decouverte/ce1.txt`, `francais/cm2.txt`…). On peut les corriger avec n'importe quel
éditeur, ou directement sur GitHub (ouvrir le fichier, crayon ✏️, « Commit changes »). Il faut ensuite reconstruire le jeu :
`python3 tools/build.py`. Si une ligne est mal écrite, la construction s'arrête et dit le fichier et le numéro de la ligne.

`parents/` : ce que lisent les parents (Réglages → Pour les parents) : l'objectif de chaque activité, `activité | objectif | classe : précision`,
une idée à la maison par thème, la démarche et les conseils de rythme.

`commun.txt` : ce que plusieurs classes partagent. `ce1-textes.txt`, `ce1-documents.txt` : ce qu'on donne à lire.

## Les règles

- `=== nom · Titre` ouvre une section. Le **nom** relie le texte au jeu : ne pas le changer. « nom-2 » : une autre sorte de question de la même activité.
- **Une ligne = une chose** (une question, un mot, une paire). Les plus simples en haut, les plus difficiles en bas : le niveau Facile prend le haut de la liste, le niveau Difficile le bas.
- `//` au début d'une ligne : un commentaire, le jeu l'ignore.

## Les sortes de lignes

Une question à choix : la **bonne réponse en premier** (le jeu mélange), puis les fausses, puis `#` et l'explication.

```
=== dents · Les dents
À quoi servent les incisives ? | à couper | à écraser | à parler fort # Les incisives coupent les aliments.
```

Des étiquettes à trier : une `[colonne]`, puis ses étiquettes, une par ligne.

```
=== quiVitOu · Qui vit où ?
question : Où vit chaque animal ?
[dans la mer]
la baleine
le requin
[à la ferme]
la vache
```

Des paires à relier, `à gauche | à droite` ; des étapes à remettre dans l'ordre, `titre : étape | étape | étape`.
`question :` et `explication :` valent pour toute la section. Une phrase à trou s'écrit avec « … ».

Les autres listes (féminins, homophones, dictées…) ont leur propre forme : faire comme les lignes voisines.

## Les textes à lire

```
=== Le vélo de Léo
Léo a un vélo rouge. Il roule dans la cour. Le vélo tombe ! Léo se relève et rit.
faux titres : Léo à la piscine | Le chat de Léo
question : De quelle couleur est le vélo ? | rouge | vert | bleu # C'est écrit : « un vélo rouge ».
deviner : Léo a-t-il très mal ? | Non, il rit | Oui, il pleure | Oui, il crie # Quand on a très mal, on ne rit pas.
qui : « Il roule dans la cour. » Qui est « il » ? | Léo | le chat | papa # On vient de parler de Léo.
vrai ou faux : Léo est tombé dans la rue. | Faux # Il roule dans la cour.
ordre : Léo roule. | Le vélo tombe. | Léo rit.
résumé : le bon résumé | un faux | un faux
```

`question` : c'est écrit dans le texte ; `deviner` : il faut réfléchir ; `qui` : ce que remplace un mot ;
`vrai ou faux` : Vrai, Faux ou On ne sait pas. Un document n'a que son texte et des `question`.

## Ajouter une section

Elle doit être lue quelque part dans `src/js/contenu/` : `cBanque('decouverte/ce1/dents')`, `cTri(chemin, n)`,
`cRelier(chemin, n)`, `cOrdre(chemin)` ou `txt(chemin)`, qui rend les lignes telles quelles (`src/js/moteur/contenu.js`).
La construction refuse une section absente, en double ou jamais utilisée.
