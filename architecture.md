# Ariary — architecture et plan d'opération

## Audit initial (constats vérifiés dans le code)

### UI/UX vs maquette de référence

| Écran de la maquette | État initial | Écart |
| --- | --- | --- |
| Bienvenue / onboarding | absent | aucun premier lancement guidé |
| Connexion / inscription | absent (route OAuth template seule) | pas de formulaire e-mail/téléphone, mot de passe, souvenir |
| Accueil | présent | variation « +12,4 % », cloche et actions non fonctionnelles, graphiques décoratifs |
| Transactions | présent | montants non signés, pas de regroupement par jour, pas de net journalier |
| Ajouter une transaction | modale | date toujours « maintenant », aucun contrôle de solde, comptes codés en dur |
| Mes comptes | fondu dans le profil | pas d'écran dédié, lignes non interactives, aucun détail par compte |
| Budgets | résumé dans l'analyse | écran dédié absent, « dépensé » statique jamais recalculé après une saisie |
| Analyse | présent | période sélectionnée sans effet, courbe et « +8 % » codés en dur, aucun calcul réel |

Autres manques transverses : aucun bouton mort fonctionnel (notifications, modifier, paramètres factices), aucun retour haptique de confirmation, aucune persistance (données perdues au redémarrage), mode sombre inopérant sur les écrans finance (palette claire codée en dur, en double du thème), aucune accessibilité systématique (rôles, états sélectionnés, libellés).

### System design

- Trois fichiers monolithes : `finance-ui.tsx` (palette + formatage + graphiques + primitifs), `finance-data.ts` (types + seed + calculs), `finance-store.tsx` (état UI + domaine + calculs dans le rendu).
- Bugs de cohérence : solde écrêté silencieusement à 0 (`Math.max(0, …)`) alors que la transaction gardait son montant plein ; budgets et objectif statiques ; totaux « ce mois-ci » sommant en réalité tout l'historique ; identifiants par `Date.now()` collisionnables.
- Constantes dupliquées (`constants/const.ts` ≡ `shared/const.ts`), trois définitions de palette, code template mort livré dans le bundle (theme-lab, composants d'exemple, logos React).
- Aucune couche service : pas d'adaptateur de persistance, pas de validation de domaine partagée, aucun test au-delà de 3 calculs.

### Services (serveur)

Le serveur Express/tRPC du template ne sert pas l'application finance : `server/routers.ts` n'expose que `auth.me/logout` et `system`, le schéma ne contient que `users`, et les écrans n'appellent jamais tRPC. Les modules `llm`, `voiceTranscription`, `imageGeneration`, `heartbeat`, `dataApi`, `storage` sont du code de plateforme inutilisé par le produit. Décision P2 ci-dessous : soit on branche un vrai routeur finance, soit on supprime le serveur du périmètre mobile.

## Plan d'opération

- **P0 — Fondations (fait)** : source unique de couleurs (`theme.config.js`), dark mode réel via `useColors()`, nettoyage du template mort, nom du package, splash aux couleurs de la marque.
- **P1 — Domaine propre et écrans complets (fait)** : découpage `lib/finance/` (types, catégories, seed relatif à aujourd'hui, formatage, calculs purs, persistance AsyncStorage versionnée, store), primitifs `components/ui/`, ligne de transaction partagée, écrans bienvenue/connexion/comptes/budgets, analyse par période réelle, budgets dérivés des transactions, montants signés et groupes par jour.
- **P2 — Service réel (reste)** : trancher serveur ou non. Si serveur : tables `accounts`, `transactions`, `budgets`, routeur tRPC finance avec validation Zod partagée client/serveur, synchro hors-ligne (file d'opérations + résolution de conflits), suppression des modules template inutilisés et des dépendances associées (`expo-video`, `expo-audio`, `axios`…), renommage bundle/scheme Manus et rotation des secrets.
- **P3 — Produit (reste)** : édition/suppression de transactions, détail d'objectif et alimentation de l'épargne, export CSV, notifications locales réelles (rappel de budget), connexion sociale via l'OAuth existant, police de marque, tests composants + E2E, CI (check/lint/test), audit d'accessibilité sur appareil.

## Architecture actuelle

```
app/                  routes Expo Router (welcome, login, (tabs)/…)
  (tabs)/             accueil, transactions, analyse, profil + comptes/budgets (hors barre)
components/ui/        primitifs de design system (Card, SectionTitle, ProgressBar, charts…)
components/finance/   ScreenHeader, TransactionRow, AddTransactionModal
lib/finance/
  types.ts            contrats du domaine (Transaction.accountId référence Account.id)
  categories.ts       métadonnées de présentation des catégories
  seed.ts             données de démo relatives à aujourd'hui
  format.ts           formatage fr-FR, parsing des saisies
  calculations.ts     fonctions pures : totaux du mois, budgets, séries, groupes, soldes
  storage.ts          persistance AsyncStorage versionnée (v1)
  store.tsx           état + actions, tout le reste est dérivé au rendu
lib/session-store.tsx session locale (persistée seulement si « se souvenir de moi »)
lib/theme-provider.tsx préférence système/clair/sombre persistée, variables CSS NativeWind
constants/theme.ts    ré-export de la palette résolue (useColors)
server/               template tRPC/MySQL (auth seulement, voir P2)
```

Principes : les écrans lisent des sélecteurs dérivés et ne recalculent rien ; les calculs purs sont testés sans UI (`tests/finance/`) ; une transaction référence un compte par `id`, jamais par nom ; un solde négatif reste visible (aucun écrêtage) ; les montants sont des Ariary entiers strictement positifs, signés uniquement à l'affichage.

### Comptes isolés, démarrage à zéro, thème noir (refonte)

Chaque identifiant de connexion possède ses propres données, sous la clé `ariary-finance-v2:<identifiant normalisé>` (`lib/finance/storage.ts`). Un compte jamais configuré démarre à zéro (aucune transaction, 4 comptes à 0, limites proposées, aucun objectif) et doit passer par l'assistant `app/setup.tsx` (soldes initiaux, limites mensuelles, objectif optionnel, ou « tout passer ») avant tout écran ; la garde de navigation de `app/_layout.tsx` redirige vers `/setup` tant que `needsSetup`. La remise à zéro du profil ne touche que le compte courant. Le thème sombre est noir pur : fond `#000000`, surfaces `#0A0A0A`, bordures neutres `#262626` dans `theme.config.js` (même source que le clair).

## Design system

- Couleurs : une seule source `theme.config.js` (clair/sombre), consommée par NativeWind (`bg-background`…) et par les styles via `useColors()`. Vert forêt `#0F5B43` réservé aux actions et synthèses ; warning uniquement pour l'épargne et les seuils de budget ; error pour les dépassements.
- Composants : rayon carte 22, zone tactile minimale 44, chips de filtre avec état sélectionné annoncé, `accessibilityRole`/`accessibilityState` sur tout élément pressable, montants toujours signés dans les listes.
- Typographie système, échelle sobre (titres 28/21/18, corps 13-14, métadonnées 11) ; transitions courtes, aucun délai avant l'affichage d'un montant.
