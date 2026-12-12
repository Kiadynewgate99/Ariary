# Exigences produit

## Périmètre de cette version

Application mobile Android first avec Expo, en français, pour les finances personnelles en Ariary. Les données sont locales à l'appareil (persistées) ; aucun envoi serveur dans cette version.

## Fonctionnalités livrées

1. Écran de bienvenue (carrousel des 3 photos dans `Acceuil/`) puis connexion/inscription locale (e-mail ou téléphone, mot de passe, « se souvenir de moi ») avec garde de navigation et déconnexion depuis le profil.
2. Chaque compte démarre à zéro : au premier lancement, un assistant en 3 étapes personnalise les soldes initiaux des comptes, les limites de budgets et un objectif optionnel (ou démarrage direct à zéro). Les données sont cloisonnées par compte et restaurées à chaque lancement ; changer de compte ne voit jamais les données d'un autre.
3. Tableau de bord : solde total (navigation vers les comptes), revenus et dépenses du mois réel, variation calculée vs mois précédent, répartition par catégorie, objectif d'épargne, transactions récentes.
4. Historique groupé par jour (Aujourd'hui, Hier, dates) avec net journalier signé, recherche et filtres Tous/Revenus/Dépenses.
5. Ajout rapide d'une dépense ou d'un revenu : montant formaté en milliers, catégorie, compte réel avec solde, description, date JJ/MM/AAAA contrôlée (date réelle, non future), avertissement si le solde est dépassé.
6. Écran « Mes comptes » dédié : solde total, détail dépliable par compte (derniers mouvements), création de compte.
7. Écran « Budgets » dédié : consommation globale du mois, progression par catégorie avec reste ou dépassement, édition des limites ; le dépensé est recalculé depuis les transactions.
8. Vue analyse par période réelle (1/3/6/12 mois) : courbe mensuelle des dépenses, variation vs mois précédent, répartition de la période, observation dérivée des données.
9. Profil : nom de session modifiable, accès comptes/budgets/analyses, apparence système/clair/sombre persistée, préférence de notifications persistée, remise à zéro du compte courant confirmée, déconnexion.
10. Persistance locale par compte des transactions, comptes, limites de budget, objectif, session et préférences.

## Règles métier

Les montants sont des entiers Ariary strictement positifs ; le signe (+/−) est un choix d'affichage selon le type. Une dépense réduit le solde du compte (sans plancher : un découvert reste visible et signalé), un revenu l'augmente. Les totaux « du mois » et les budgets ne comptent que le mois courant ; les budgets se lisent à plus de 80 % en alerte et au-delà de 100 % en dépassement. Une entrée invalide affiche un message clair sans écrire de donnée.

## Contraintes d'interface

Sobre, lisible, mobile first, utilisable à une main. Zones tactiles d'au moins 44, rôles et états d'accessibilité sur les contrôles, montants signés dans les listes, aucun bouton sans action réelle. Mode sombre noir pur (fond `#000000`, surfaces `#0A0A0A`) issu de la même palette que le clair.

## Hors périmètre immédiat

Authentification serveur et sociale, synchronisation, édition/suppression de transactions, détail et alimentation des objectifs, export, notifications natives effectives, import bancaire, multi-devises et publication. Voir la phase P2/P3 dans `architecture.md`.
