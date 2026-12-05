# Données enregistrées sur le téléphone (Fluxe App)

Fluxe App enregistre tout **sur le téléphone** (rien n'est envoyé sur Internet), dans le stockage du navigateur (`localStorage`) et dans un cache pour le hors-ligne.

⚠️ Fluxe App et Fluxe Suivi sont publiés sur le même site (`ryoths.github.io`) : ils partagent donc le même espace de stockage. Les noms ci-dessous sont choisis pour **ne jamais toucher** aux données de Fluxe Suivi.

## Clés `localStorage`

| Clé | Contenu | Quand elle est écrite |
| --- | --- | --- |
| `fluxe_user_v1` | La progression : `{ lvl, xp, streak, logs }` — niveau, XP, nombre de séances, journal (`logs` = liste de `{ date, mood, count, niveau }` : date ISO, humeur 😃/🔥/💀, nombre d'exercices, niveau de la séance — `niveau` existe depuis la v1.3.0 ; une ancienne séance sans niveau reste valable) | À la fin de chaque séance (choix de l'humeur), et après un import accepté |
| `fluxe_backup` | La séance en cours : `{ workout, index, lvl }` — exercices prévus, exercice en cours, niveau choisi. Depuis la v1.2.0, un exercice peut porter en plus `s` (tenu en secondes), `m` et `niv` (groupe et niveau, pour « Plus facile »), `t` (`echauffement` ou `etirement`) ; une ancienne séance sans ces champs reste lisible | Au lancement d'une séance et à chaque « Suivant » ; **supprimée** à la fin de la séance |
| `fluxe_reglages` | Les options : `{ echauffement: true/false, niveau }` (échauffement v1.2.0, niveau choisi v1.3.0) | Seulement quand on change une option |
| `fluxe_programme` | Le programme en cours : `{ id, faites }` (nombre de séances du programme terminées) — v1.3.0 avec `debuter4` (0 à 12) ; depuis la v1.11.0, `id` peut aussi être `reprise`, `objectif50`, `gainage`, `jambes`, `haut`, `pistol`, `brule`, `force6` ou `elite8` (liste dans `js/programmes.js`). L'ancien format reste valable tel quel. `fluxe_backup` porte alors `prog: true` pour qu'une séance reprise compte aussi | Quand on commence le programme, puis à chaque séance du programme terminée ; supprimée par « Arrêter » |
| `fluxe_defis` | Le défi 30 jours en cours : `{ id, jour, dernier, record }` — défi (`pompes`, `squats`, `abdos`, `planche`, `burpees`, `chaise`), jours validés (0 à 30), date du dernier jour validé (`AAAA-MM-JJ`, heure du téléphone, ou `null`), meilleur jour atteint — v1.10.0. Un jour manqué remet `jour` à 0 et `dernier` à `null` (le record reste). Pas encore inclus dans l'export | Quand on commence un défi, à chaque jour validé, et quand un jour manqué le remet à zéro ; supprimée par « Arrêter » |
| `fluxe_user_v1_illisible` | Copie du texte brut de `fluxe_user_v1` quand il était illisible ou abîmé | Une seule fois : une copie déjà présente n'est **jamais écrasée** |
| `fluxe_user_v1_avant_import` | La progression **d'origine**, telle qu'elle était avant le tout premier import | Au premier import seulement, **jamais écrasée** ensuite |
| `fluxe_user_v1_avant_dernier_import` | La progression telle qu'elle était juste avant l'import le plus récent | À chaque import (remplacée à chaque fois) |

⚠️ **Ne jamais renommer** `fluxe_user_v1` ni `fluxe_backup` : les utilisateurs perdraient leur progression.

Si une donnée est abîmée, l'appli ne plante pas : elle repart des valeurs par défaut, garde une copie du texte brut (`fluxe_user_v1_illisible`) et ne réécrit `fluxe_user_v1` qu'à la prochaine séance terminée. Une progression incomplète est complétée sans perdre les champs existants.

## Cache hors ligne

| Nom | Contenu |
| --- | --- |
| `fluxe-app-v` + version (ex. `fluxe-app-v1.0.0`) | Copie des fichiers de l'appli : la liste exacte est `FICHIERS` dans `sw.js` (page, `css/`, `js/`, polices, icône, manifeste) |

À chaque nouvelle version, `sw.js` supprime **uniquement** les anciens caches dont le nom commence par `fluxe-app-` (par exemple l'ancien `fluxe-app-v1`).

## Ce que Fluxe App ne touche jamais

Les données de **Fluxe Suivi**, même si elles sont sur le même site :

- `muscu-v1` (sa clé de données) ;
- les clés `fx-*` (ses réglages et indicateurs) ;
- ses caches `fluxe-suivi-*` et ses anciens caches (`fluxe-v10`, `muscu-v7`…).

Aucun nom de Fluxe App ne commence par ces préfixes, et le nettoyage du cache ne vise que `fluxe-app-`. Des tests automatiques le vérifient (`tests/04-stockage.test.js`, `tests/07-hors-ligne.test.js`).
