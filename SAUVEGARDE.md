# Sauvegarde : format et règles

Code : `src/js/socle/stockage.js` (mémoire de l'appareil), `src/js/socle/sauvegarde.js` (copies : fichier ou code). Tests : `stockage_check`, `sauvegarde_check`.

## Une copie (version 4)

```json
{
  "app": "kawaii-vs-brainrot",
  "v": 4,
  "version": "0.16.0",
  "date": "2027-01-01T10:00:00.000Z",
  "profil": "Zoé",
  "commun":   { "geo_stars": "40", "geo_owned_cats": "[…]", "geo_theme": "cats" },
  "parcours": { "maths-ce1": { "geo_history": "[…]", "geo_memo": "{…}" }, "francais-cp": { "geo_history": "[…]" } }
}
```

| Champ | Rôle |
|---|---|
| `app` | La **série** de jeux (l'univers des personnages). Tous les jeux de la série écrivent la même valeur |
| `v` | Version du **format**. Une copie plus récente que le jeu est refusée avec un message ; une plus ancienne est mise à jour |
| `version` | Version du jeu qui a fait la copie (information) |
| `profil` | Prénom du profil copié (information : restaurer remplace le profil OUVERT, quel que soit ce prénom) |
| `commun` | Étoiles, personnages, évolutions, mascotte, bataille, jeux (`geo_jeux`), classe choisie (`geo_classe`), réglages : **partagé** entre les jeux de la série |
| `parcours` | Le travail scolaire, une entrée par `matière-classe` (`maths-ce1`, `francais-ce1`, `maths-ce2`…) |

Chaque valeur est le texte enregistré tel quel sur l'appareil. La clé de chaque donnée, sa part et sa forme sont dans `STOCK_CLES`.

## Sur l'appareil : profils et parcours

Le nom d'une clé dépend du profil et du parcours ouverts ; seul `stockCle` (stockage.js) le fabrique.

| Donnée | Profil 1, maths du CE1 | Profil 1, français du CP | Profil 2, maths du CE1 |
|---|---|---|---|
| `geo_stars` (commun) | `geo_stars` | `geo_stars` | `p2:geo_stars` |
| `geo_history` (parcours) | `geo_history` | `geo_history@francais-cp` | `p2:geo_history` |

- Le profil 1 et les maths du CE1 gardent les noms d'origine : une partie commencée avant les profils se retrouve telle quelle.
- `kvb_profils` : `{ actif, suite, liste:[{ id, nom }] }`. Un numéro de profil n'est **jamais** réutilisé.
- Une copie (fichier, code, copie automatique) contient **un seul profil**, avec tous ses parcours. Dans l'application, la mémoire du téléphone garde tous les profils (`{ brut }`, appli.js).
- Changer de profil ou de parcours recharge la page : rien ne peut s'écrire chez un autre.

## Règles

1. **Lire une copie sans travail scolaire de ce jeu** (un autre jeu de la série) : on reprend `commun`, on ne touche pas à nos parcours.
2. **Ne rien perdre** : les parcours des autres jeux sont gardés de côté (`kvb_autres`) et remis dans les copies suivantes. Un seul fichier suit l'enfant d'un jeu à l'autre.
3. **Changer la forme d'une donnée** = `STOCK_SCHEMA + 1` et une étape dans `STOCK_MIGRATIONS`. Ne jamais modifier une étape déjà publiée. Ne jamais désigner une chose par son rang dans une liste : toujours par son identifiant.
4. **Un personnage** (`cat01`, `br05`…) garde son identifiant pour toujours, même renommé, redessiné ou retiré.
5. **Au démarrage** : une donnée abîmée est reprise dans la copie automatique, sinon effacée. Le jeu démarre toujours.
6. **Copies automatiques** : une par jour, les deux dernières (`kvb_auto`, `kvb_auto_avant`), proposées dans Réglages → Sauvegarder ou restaurer.
7. **Restaurer** est tout ou rien : si la mémoire est pleine au milieu, l'état d'avant est remis.
8. Rien n'est envoyé. Une copie contient des étoiles, des résultats et les suites d'histoires écrites par l'enfant dans le Carnet (400 signes au plus chacune) ; le jeu demande un prénom (profils), ni nom de famille ni âge.

## Versions

| `v` | Depuis | Différence |
|---|---|---|
| 1 | 27/12/2026 (HISTORIQUE § 90) | Tout dans `data`, thème de l'historique désigné par son rang |
| 2 | 01/01/2027 (HISTORIQUE § 102) | `commun` et `parcours` séparés, thème désigné par son nom |
| 3 | 01/01/2027 (HISTORIQUE § 107) | Plusieurs parcours dans le jeu (ceux gardés dans `kvb_autres` y prennent leur place), profils ; `profil` dans la copie ; copies automatiques en `commun` et `parcours` |
| 4 | 02/01/2027 (HISTORIQUE § 110) | Maths : « Nombres » et « Calcul » partagés en cinq thèmes ; l'historique suit l'activité, le niveau atteint est repris dans les nouveaux thèmes. Nouvelle donnée `geo_vus` (600 empreintes au plus des contenus déjà posés, une liste par parcours ; l'effacer ne fait rien perdre) |
