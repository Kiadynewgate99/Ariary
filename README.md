# Ariary — finances personnelles en Ariary

Application mobile (Expo / React Native) de suivi de finances personnelles en Ariary, pensée pour Madagascar : cash, banque, MVola et Orange Money dans un carnet clair, **100 % local** — chaque compte démarre à zéro et ses données ne quittent jamais l'appareil.

<p>
  <img src="Acceuil/01a-commencer-lac-anosy.png" width="170" alt="Écran de bienvenue — Lac Anosy" />
  <img src="Acceuil/03-accueil.png" width="170" alt="Tableau de bord" />
  <img src="Acceuil/04-transactions.png" width="170" alt="Transactions groupées par jour" />
  <img src="Acceuil/10-accueil-mode-noir.png" width="170" alt="Accueil en mode sombre noir pur" />
</p>

Captures complètes de chaque écran : dossier [`Acceuil/`](Acceuil/).

## Fonctionnalités

**Démarrage et compte**

- Bienvenue en carrousel photo (Lac Anosy, Antananarivo, Hautes Terres), défilement automatique
- Connexion / inscription locale (e-mail ou téléphone), session persistée si « se souvenir de moi »
- **Chaque compte démarre à zéro** : assistant de configuration en 3 étapes (soldes initiaux, limites de budgets, objectif optionnel) au premier lancement, restauré à chaque lancement ensuite
- Données cloisonnées par compte : changer de compte ne montre jamais les données d'un autre

**Au quotidien**

- Tableau de bord : solde total, revenus/dépenses du mois, variation calculée, objectif d'épargne
- Transactions groupées par jour (net journalier signé), recherche et filtres Tous / Revenus / Dépenses
- Ajout rapide : montant formaté, catégorie, compte avec solde, date contrôlée, alerte de découvert
- Mes comptes : solde total, détail dépliable par compte, création de compte
- Budgets mensuels éditables par catégorie, calculés depuis les transactions (alerte à 80 %, dépassement au-delà de 100 %)

**Analyse et personnalisation**

- Analyse par période réelle (1 / 3 / 6 / 12 mois) : courbe des dépenses, répartition, observation dérivée des données
- Thème clair et **mode sombre noir pur** (`#000000`), préférence système/clair/sombre persistée
- Profil : nom modifiable, préférence de notifications, remise à zéro du compte courant, déconnexion

## Stack technique

| Couche      | Choix                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| Framework   | Expo 58 · React Native 0.88 · React 19 · Expo Router                   |
| Langage     | TypeScript strict                                                      |
| Style       | NativeWind (Tailwind) + design system maison (`components/ui/`)        |
| État        | Contexte React + calculs purs dérivés (`lib/finance/`)                 |
| Persistance | AsyncStorage, cloisonné par compte (`ariary-finance-v2:<identifiant>`) |
| Qualité     | ESLint (config Expo), Vitest, vérification de types                    |

## Prérequis

- Node.js 20 ou supérieur
- pnpm via corepack : `corepack enable`
- Un téléphone avec **Expo Go** (aperçu réel) ou un émulateur Android (Android Studio)

## Démarrage rapide

```bash
corepack pnpm install     # dépendances
corepack pnpm dev:metro   # Metro + aperçu web sur http://localhost:8081
```

Puis au choix :

- **Navigateur** : ouvrez <http://localhost:8081> (le premier écran est le carrousel « Commencer »)
- **VS Code** : `Ctrl+Maj+P` → _Tasks: Run Task_ → « Ariary : Metro (prévisualisation web) », ou **F5** pour Chrome + débogueur (`.vscode/launch.json` fourni)
- **Téléphone** : scannez le QR code affiché dans le terminal avec Expo Go (même Wi-Fi)
- **Émulateur Android** : démarrez un AVD, puis `corepack pnpm android` (touche `a` dans le terminal Metro)

> Le serveur du dossier `server/` (tRPC/MySQL, héritage du template) n'est **pas requis** : l'application fonctionne entièrement en local. Voir `architecture.md` (phases P2/P3) pour son avenir.

## Scripts

| Commande                        | Rôle                                                        |
| ------------------------------- | ----------------------------------------------------------- |
| `corepack pnpm dev:metro`       | Metro (web, port 8081) — usage quotidien                    |
| `corepack pnpm dev`             | Metro + serveur template (nécessite `DATABASE_URL`)         |
| `corepack pnpm android` / `ios` | Expo Go ou émulateur                                        |
| `corepack pnpm check`           | Vérification TypeScript (`tsc --noEmit`)                    |
| `corepack pnpm lint`            | ESLint                                                      |
| `corepack pnpm test`            | Tests Vitest (domaine pur : calculs, isolation des comptes) |
| `corepack pnpm build`           | Bundle du serveur template                                  |

## Structure du projet

```
app/                      Routes : welcome, login, setup, (tabs)…
  (tabs)/                 index, transactions, add, analytics, profile, accounts, budgets
components/
  ui/                     Design system : Card, SectionTitle, ProgressBar, charts…
  finance/                ScreenHeader, TransactionRow, AddTransactionModal
lib/finance/
  types.ts                Contrats du domaine
  defaults.ts             État « zéro » d'un nouveau compte, limites proposées
  calculations.ts         Calculs purs : totaux du mois, budgets, séries, groupes par jour
  format.ts               Formatage fr-FR et parsing des saisies
  storage.ts              Persistance cloisonnée par compte (AsyncStorage)
  store.tsx               État + actions ; le reste est dérivé
lib/session-store.tsx     Session locale (persistée seulement si « se souvenir de moi »)
lib/theme-provider.tsx    Préférence système/clair/sombre + mode noir pur
theme.config.js           Source unique des couleurs clair/sombre
tests/finance/            Tests du domaine (calculs, isolation des comptes)
Acceuil/                  Photos d'origine + captures générées des écrans
```

Voir [`architecture.md`](architecture.md) pour l'audit, les décisions d'architecture et le plan d'opération (phases P2/P3), et [`requirements.md`](requirements.md) pour les exigences produit détaillées.

## Données et confidentialité

- Aucune donnée n'est envoyée à un serveur : tout est stocké sur l'appareil (AsyncStorage).
- Chaque identifiant de connexion a son propre espace (`ariary-finance-v2:<identifiant normalisé>`) : un nouveau compte démarre sans transactions, avec des comptes à 0 Ar, avant de passer par l'assistant de personnalisation.
- « Tout recommencer à zéro » (profil) n'efface que le compte courant, après confirmation.

## Dépannage

| Problème                             | Solution                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| Port 8081 occupé                     | Fermez l'ancien Metro, ou relancez avec `EXPO_PORT=8082`                       |
| Rendu incohérent après un changement | Videz le cache : `corepack pnpm exec expo start -c`                            |
| Téléphone non connecté               | Même Wi-Fi ; touche `s` dans Metro pour basculer LAN/tunnel                    |
| Écran blanc au démarrage             | Vérifiez la console du terminal Metro, relancez la tâche « Ariary : vérifier » |
