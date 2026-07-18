# Mes Habitudes

Petite application web (PWA) pour suivre des habitudes quotidiennes : ajoute une
habitude, appuie sur "+" chaque fois que tu la fais, et consulte tes statistiques
(total, série de jours consécutifs, graphique des 7 derniers jours).

🔗 **Application en ligne** : https://randath.github.io/myfirstrepo/

## Installer sur Android

1. Ouvre le lien ci-dessus dans Chrome
2. Menu ⋮ → "Installer l'application" (ou "Ajouter à l'écran d'accueil")

## Comment c'est fait

Aucun framework, aucune étape de build : uniquement du HTML/CSS/JS classique.

| Fichier | Rôle |
|---|---|
| `index.html` | Structure de la page (onglets, formulaire, listes) |
| `style.css` | Apparence |
| `app.js` | Comportement (ajout, comptage, statistiques, sauvegarde locale) |
| `manifest.json` | Métadonnées d'installation (nom, icônes, couleurs) |
| `service-worker.js` | Fonctionnement hors connexion |
| `icon.svg`, `icon-192.png`, `icon-512.png` | Icônes de l'application |

Les données (habitudes, historique) sont stockées uniquement dans le navigateur de
l'utilisateur (`localStorage`) — pas de serveur, pas de compte, pas de base de données.

## Déploiement

Le site est publié automatiquement sur GitHub Pages à chaque `git push` grâce au
workflow `.github/workflows/deploy-pages.yml` (GitHub Actions). Aucune action manuelle
n'est nécessaire après un push : le site se met à jour en général en moins d'une minute.
