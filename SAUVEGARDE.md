# Sauvegarde : format et règles

Code : `src/js/stockage.js` (mémoire de l'appareil), `src/js/sauvegarde.js` (copies : fichier ou code). Tests : `stockage_check`, `sauvegarde_check`.

## Une copie (version 2)

```json
{
  "app": "kawaii-vs-brainrot",
  "v": 2,
  "version": "0.9.0",
  "date": "2027-01-01T10:00:00.000Z",
  "commun":   { "geo_stars": "40", "geo_owned_cats": "[…]", "geo_theme": "cats" },
  "parcours": { "maths-ce1": { "geo_history": "[…]", "geo_memo": "{…}" } }
}
```

| Champ | Rôle |
|---|---|
| `app` | La **série** de jeux (l'univers des personnages). Tous les jeux de la série écrivent la même valeur |
| `v` | Version du **format**. Une copie plus récente que le jeu est refusée avec un message ; une plus ancienne est mise à jour |
| `version` | Version du jeu qui a fait la copie (information) |
| `commun` | Étoiles, personnages, évolutions, mascotte, bataille, jeux (`geo_jeux`), classe choisie (`geo_classe`), réglages : **partagé** entre les jeux de la série |
| `parcours` | Le travail scolaire, une entrée par `matière-classe` (`maths-ce1`, `francais-ce1`, `maths-ce2`…) |

Chaque valeur est le texte enregistré tel quel sur l'appareil. La clé de chaque donnée, sa part et sa forme sont dans `STOCK_CLES`.

## Règles

1. **Lire une copie d'un autre jeu de la série** (elle n'a pas notre parcours) : on reprend `commun`, on ne touche pas à notre parcours.
2. **Ne rien perdre** : les parcours des autres jeux sont gardés de côté (`kvb_autres`) et remis dans les copies suivantes. Un seul fichier suit l'enfant d'un jeu à l'autre.
3. **Changer la forme d'une donnée** = `STOCK_SCHEMA + 1` et une étape dans `STOCK_MIGRATIONS`. Ne jamais modifier une étape déjà publiée. Ne jamais désigner une chose par son rang dans une liste : toujours par son identifiant.
4. **Un personnage** (`cat01`, `br05`…) garde son identifiant pour toujours, même renommé, redessiné ou retiré.
5. **Au démarrage** : une donnée abîmée est reprise dans la copie automatique, sinon effacée. Le jeu démarre toujours.
6. **Copies automatiques** : une par jour, les deux dernières (`kvb_auto`, `kvb_auto_avant`), proposées dans Réglages → Sauvegarder ou restaurer.
7. **Restaurer** est tout ou rien : si la mémoire est pleine au milieu, l'état d'avant est remis.
8. Rien n'est envoyé. Une copie contient des étoiles, des résultats et les suites d'histoires écrites par l'enfant dans le Carnet (400 signes au plus chacune) ; le jeu ne demande ni nom ni âge.

## Versions

| `v` | Depuis | Différence |
|---|---|---|
| 1 | 27/12/2026 (HISTORIQUE § 90) | Tout dans `data`, thème de l'historique désigné par son rang |
| 2 | 01/01/2027 (HISTORIQUE § 102) | `commun` et `parcours` séparés, thème désigné par son nom |
