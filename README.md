# Ariary

<div align="center">

<img src="assets/images/icon.png" width="130" alt="Logo Ariary — portefeuille blanc sur fond vert forêt" />

**Finances personnelles en Ariary, pensées pour Madagascar.**

Solde en un regard · Cash, Banque, MVola & Orange Money · Budgets par catégorie · Analyses par période
**100 % local — chaque compte démarre à zéro et reste cloisonné sur l'appareil.**

![Expo](https://img.shields.io/badge/Expo-58-0F5B43?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-NativeWind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-tests-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Sidequest](https://img.shields.io/badge/Sidequest-000000?style=flat-square)
![Build APK](https://img.shields.io/github/actions/workflow/status/Kiadynewgate99/Ariary/android-apk.yml?style=flat-square&label=Build%20APK)

</div>

## Sommaire

- [L'application en un coup d'œil](#lapplication-en-un-coup-dœil)
- [Logo et identité visuelle](#logo-et-identité-visuelle)
- [Interface homme-machine (IHM)](#interface-homme-machine-ihm)
- [Les écrans](#les-écrans)
- [Fonctionnement et calcul des statistiques](#fonctionnement-et-calcul-des-statistiques)
- [Stack et architecture](#stack-et-architecture)
- [Compilation APK](#compilation-apk)
- [Développement](#développement)

---

## L'application en un coup d'œil

Ariary est un carnet financier mobile pour suivre son argent en **Ariary (MGA)** : combien il reste, où part l'argent, et si les limites du mois sont tenues. L'écran d'accueil répond en quelques secondes à la question « où en suis-je ? », puis chaque écran explique le chiffre : répartition par catégorie, objectif d'épargne, budgets, tendances.

Trois principes fondateurs :

1. **Local d'abord** — aucune donnée ne quitte l'appareil ; pas de compte serveur, pas de suivi publicitaire.
2. **Par compte, à zéro** — chaque identifiant de connexion possède ses propres données, cloisonnées. Un nouveau compte démarre vide (aucune transaction, comptes à 0 Ar) et se personnalise via un assistant en 3 étapes au premier lancement.
3. **Aucun chiffre décoratif** — chaque montant affiché est recalculé à la volée depuis les transactions (voir [le détail des calculs](#fonctionnement-et-calcul-des-statistiques)). Rien n'est stocké en double : pas de total qui peut diverger de sa source.

---

## Logo et identité visuelle

<div align="center">
  <img src="assets/images/icon.png" width="150" alt="Logo Ariary" />
</div>

Le logo est un **pictogramme de portefeuille** dessiné en formes simples, lisible dès la taille d'une icône de lanceur :

| Élément                                      | Signification                                                                                                  |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Fond vert forêt `#0F5B43` arrondi            | Stabilité et confiance — la couleur de marque, celle des cartes de synthèse et des actions principales         |
| Portefeuille blanc au centre                 | L'objet du quotidien de l'utilisateur : cash, carte bancaire, mobile money                                     |
| Billet qui dépasse en haut                   | L'épargne qui grandit, l'objectif qui avance — l'encoche triangulaire évoque aussi une courbe ascendante       |
| Rabat menthe à droite avec son bouton sombre | Contrôle et sécurité : l'argent est rangé, fermé, maîtrisé                                                     |
| Forme pleine, sans texte                     | Reconnaissance immédiate en petite taille ; le nom « Ariary » apparaît dans l'application (écran de bienvenue) |

Le même visuel se décline sur l'écran de démarrage (splash) et l'icône adaptative Android, fond vert forêt dans les deux cas, pour une continuité marque au lancement.

**Couleurs de l'interface** — une source unique (`theme.config.js`), deux thèmes :

- **Clair** : fond ivoire `#F7F8F6`, cartes blanches, bordures fines `#E2E8E3`, texte `#17211C`, accent vert forêt `#0F5B43`.
- **Sombre noir pur** : fond `#000000`, cartes `#0A0A0A`, bordures neutres `#262626` — un vrai noir (compatible OLED), pas un vert-gris.
- Le **jaune doux** est réservé à l'épargne et aux alertes de budget ; le **rouge** signale uniquement les dépassements. Les dépenses ne sont jamais dramatisées en rouge : elles restent neutres, le signe (−) suffit.

---

## Interface homme-machine (IHM)

### Philosophie

Finance calme et éditoriale : hiérarchie nette, une décision par écran, des mots simples en français, des avertissements factuels et non culpabilisants. Le tableau de bord commence par la décision la plus importante — le solde — puis descend vers les explications et les prochaines actions.

### Navigation

Cinq onglets fixes, pensés pour une utilisation à une main, pouce droit comme gauche :

| Onglet                                     | Rôle                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| **Accueil**                                | Solde, flux du mois, répartition, objectif, mouvements récents                             |
| **Transactions**                           | Historique complet, groupé par jour                                                        |
| **＋ Ajouter** _(bouton central surélevé)_ | Saisie rapide d'une dépense ou d'un revenu — l'action principale, toujours au même endroit |
| **Analyse**                                | Tendances et répartition par période                                                       |
| **Profil**                                 | Identité, préférences, accès rapides, déconnexion                                          |

Les écrans **Mes comptes** et **Budgets** vivent dans le même groupe d'onglets mais hors barre : on y arrive depuis les cartes d'accueil et le profil, sans encombrer la navigation quotidienne. La barre est personnalisée (pas d'onglet fantôme) et chaque pression d'onglet déclenche un retour haptique léger.

### Composants et interactions

- **Cartes** à fond surface, bordure fine et rayon généreux : le contenu se lit par blocs, jamais en mur de lignes.
- **Montants toujours signés** dans les listes (`− 15 000 Ar` / `+ 100 000 Ar`) et colorés selon le sens (vert = revenu, texte = dépense).
- **Pastilles de catégories** : icône Material sur fond teinté translucide de la couleur de la catégorie — le code couleur est identique partout (graphiques, listes, budgets).
- **Graphiques maison** (SVG, zéro dépendance chart) : anneau de répartition, courbe de tendance, anneau de progression de budget, sparkline de solde.
- **Saisie guidée** : feuille modale qui monte depuis le bas, montant formaté en milliers pendant la frappe, catégories et comptes en pastilles sélectionnables, date par défaut aujourd'hui, erreur expliquée sans perte de saisie.
- **États vides explicites** : un compte neuf affiche « Aucune dépense sur cette période » plutôt qu'un graphique vide muet.
- **Accessibilité** : zones tactiles ≥ 44 pt, rôles et états (`selected`, `expanded`, `checked`) annoncés, libellés complets sur chaque mouvement (« Déjeuner, − 15 000 Ar, Alimentation, Cash »), barres de progression annoncées en pourcentage, montants jamais animés au point de retarder la lecture.
- **Retours immédiats** : haptique de succès après l'enregistrement d'une transaction, bascule d'écran sans délai.

### Typographie

Police système (nette sur Android comme iOS) : titres en 800/900, montants importants en très gras avec chasse resserrée, libellés compacts en gris atténué, métadonnées en 11 pt. Aucune capitale décorative.

---

## Les écrans

### Entrée dans l'application

<table>
  <tr>
    <td align="center"><img src="Acceuil/01a-commencer-lac-anosy.png" width="210" /><br /><sub><b>Bienvenue — Lac Anosy</b><br/>Carrousel photo, défilement automatique</sub></td>
    <td align="center"><img src="Acceuil/01b-commencer-antananarivo.png" width="210" /><br /><sub><b>Bienvenue — Analakely</b><br/>3 photos de Madagascar, points de navigation</sub></td>
    <td align="center"><img src="Acceuil/01c-commencer-hautes-terres.png" width="210" /><br /><sub><b>Bienvenue — Hautes Terres</b><br/>Dernière diapositive : bouton « Commencer »</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="Acceuil/02-connexion.png" width="210" /><br /><sub><b>Connexion / inscription</b><br/>E-mail ou téléphone, œil mot de passe, souvenir</sub></td>
    <td align="center"><img src="Acceuil/02b-configuration-compte.png" width="210" /><br /><sub><b>Assistant de démarrage</b><br/>Soldes initiaux — étape 1 sur 3</sub></td>
    <td align="center"><img src="Acceuil/03-accueil.png" width="210" /><br /><sub><b>Accueil</b><br/>Solde, flux du mois, répartition, objectif</sub></td>
  </tr>
</table>

### Écrans principaux

<table>
  <tr>
    <td align="center"><img src="Acceuil/04-transactions.png" width="210" /><br /><sub><b>Transactions</b><br/>Groupées par jour, net journalier, recherche</sub></td>
    <td align="center"><img src="Acceuil/05-analyse.png" width="210" /><br /><sub><b>Analyse</b><br/>Courbe mensuelle réelle, période 1/3/6/12 mois</sub></td>
    <td align="center"><img src="Acceuil/06-comptes.png" width="210" /><br /><sub><b>Mes comptes</b><br/>Cash, Banque, MVola, Orange Money</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="Acceuil/07-budgets.png" width="210" /><br /><sub><b>Budgets</b><br/>Anneau mensuel, reste/dépassement par catégorie</sub></td>
    <td align="center"><img src="Acceuil/08-profil.png" width="210" /><br /><sub><b>Profil</b><br/>Identité, apparence, remise à zéro, sortie</sub></td>
    <td align="center"><img src="Acceuil/09-ajouter-transaction.png" width="210" /><br /><sub><b>Ajout de transaction</b><br/>Type, montant, catégorie, compte, date</sub></td>
  </tr>
</table>

### Mode sombre noir pur

<table>
  <tr>
    <td align="center"><img src="Acceuil/10-accueil-mode-noir.png" width="210" /><br /><sub><b>Accueil — thème noir</b><br/>Fond #000000, cartes #0A0A0A</sub></td>
  </tr>
</table>

**Rôle de chaque écran, en une phrase :**

- **Bienvenue (×3)** — poser la marque et la promesse en images de Madagascar ; `Suivant` avance, `Passer` coupe court, la dernière diapositive mène à l'inscription.
- **Connexion** — identifier le compte (e-mail ou numéro malgache) ; c'est cet identifiant qui cloisonne les données.
- **Assistant de démarrage** — le compte neuf déclare ses soldes de départ, ses limites mensuelles et éventuellement un objectif ; tout peut rester à zéro.
- **Accueil** — la photo financière du moment : solde total, revenus et dépenses du mois, répartition, épargne en cours, derniers mouvements.
- **Transactions** — l'historique complet et vérifiable, jour par jour, avec le net de chaque journée.
- **Analyse** — la tendance : les dépenses mois par mois sur la période choisie, la répartition correspondante et une observation tirée des données.
- **Mes comptes** — chaque réserve d'argent (espèces, banque, mobile money), son solde, et ses derniers mouvements en se dépliant.
- **Budgets** — les limites du mois et ce qu'il reste à dépenser, catégorie par catégorie.
- **Profil** — qui je suis dans l'app, l'apparence, et les actions sur mes données (remise à zéro, déconnexion).
- **Ajout** — la saisie en moins de 10 secondes, depuis le bouton central ou l'écran Transactions.

---

## Fonctionnement et calcul des statistiques

### Modèle de données

Tout découle de trois objets, stockés par compte dans `ariary-finance-v2:<identifiant>` :

- **Transaction** : type (`income`/`expense`), montant **entier strictement positif** en Ariary, catégorie, `accountId`, description, date `aaaa-mm-jj`, heure `hh:mm`. Le signe n'existe qu'à l'affichage.
- **Account** : nom, canal (Cash, Banque, MVola, Orange Money ou personnalisé), solde courant.
- **BudgetLimit** : une limite mensuelle par catégorie. **Objectif d'épargne** : montant épargné et cible (optionnel).

### Règle d'or

**Aucun total n'est stocké.** Revenus, dépenses, budgets, répartitions et courbes sont recalculés à chaque rendu depuis les transactions (`lib/finance/calculations.ts`, fonctions pures testées). Supprimer l'affichage ne peut donc jamais créer d'incohérence avec les soldes.

### Soldes des comptes

À chaque transaction, le solde du compte visé bouge du montant exact, dans le sens du type :

```
revenu  → solde += montant
dépense → solde -= montant
```

Il n'y a **aucun plancher** : si une dépense dépasse le solde, le compte passe en négatif, affiché en rouge — et la saisie affiche un avertissement « cette dépense dépassera le solde ». Un découvert se voit au lieu d'être masqué.

**Solde total** (carte d'accueil et écran Mes comptes) :

```
solde total = Σ soldes de tous les comptes
```

### Revenus, dépenses et épargne du mois

Seules les transactions du mois courant comptent (`filterByMonth` : la clé `aaaa-mm` de la transaction égale celle du mois de référence) :

```
revenus du mois   = Σ montants où type = revenu   (sur le mois courant)
dépenses du mois  = Σ montants où type = dépense  (sur le mois courant)
épargne nette     = revenus du mois − dépenses du mois
```

### Variation par rapport au mois précédent

Sur la carte de solde, la variation compare les **nets** (revenus − dépenses) des deux derniers mois :

```
variation = (net du mois courant − net du mois précédent) / |net du mois précédent|
```

arrondie à l'entier le plus proche (`+12 %`, `−4 %`). Si le mois précédent est à zéro, la variation n'est pas affichable : l'accueil affiche « Ce mois-ci » plutôt qu'un pourcentage inventé.

### Dépenses par catégorie (anneau et légende)

Pour chaque catégorie, uniquement les dépenses du périmètre considéré :

```
part d'une catégorie = dépenses de la catégorie / total des dépenses du périmètre
```

L'anneau dessine chaque part proportionnellement (`strokeDasharray`) ; la légende trie par montant décroissant et affiche la part en pourcentage arrondi. Les revenus ne comptent jamais dans la répartition.

### Historique groupé par jour

Les transactions sont triées par date+heure décroissantes, puis regroupées :

```
net du jour = Σ revenus du jour − Σ dépenses du jour
```

L'en-tête de chaque jour affiche ce net signé (`− 32 000 Ar`), sous le libellé `Aujourd'hui`, `Hier`, ou la date complète.

### Budgets mensuels

Le « dépensé » n'est jamais saisi : il est calculé sur le mois courant, par catégorie.

```
dépensé(cat)     = Σ dépenses du mois courant de la catégorie
reste(cat)       = limite(cat) − dépensé(cat)        (négatif = dépassement)
progression(cat) = dépensé(cat) / limite(cat)        (peut dépasser 100 %)
```

Code couleur de la barre et de l'anneau global : **vert** sous 80 %, **orange** entre 80 % et 100 %, **rouge** au-delà de 100 % (avec le montant exact du dépassement). L'anneau « Budget mensuel » agrège toutes les limites : total dépensé / total des limites. Toucher une catégorie permet d'éditer sa limite ; le dépensé suit automatiquement la prochaine transaction.

### Évolution des dépenses (écran Analyse)

C'est une **vraie série mensuelle**, pas une courbe décorative. Pour la période choisie (1, 3, 6 ou 12 mois) :

```
pour chaque mois de la période (chronologique, mois vides inclus à 0) :
    total(mois) = Σ dépenses du mois
total de la période = Σ total(mois)
```

La courbe relie ces totaux (normalisés sur le maximum de la série), étiquetés par mois en français (`juil.`, `août`, …). La pastille de variation compare le **dernier mois** au précédent : `(dernier − précédent) / |précédent|`.

La répartition sous la courbe est filtrée exactement sur la même période (transactions depuis le premier mois de la fenêtre), et l'« observation » est générée depuis les données : catégorie la plus dépensée avec sa part de la période, et/ou catégorie en dépassement de budget avec le montant excédentaire — jamais un texte codé en dur.

### Objectif d'épargne

```
progression = épargné / cible, bornée entre 0 et 100 %
```

montant épargné et cible sont déclarés dans l'assistant de démarrage (objectif optionnel : sans objectif, la carte n'apparaît pas). L'alimentation progressive de l'épargne depuis les transactions est prévue en phase ultérieure (voir `architecture.md`).

### Formatage

Tous les montants sont des **entiers Ariary** affichés avec les séparateurs de milliers français (`1 250 000 Ar`), arrondis à l'unité ; les pourcentages sont arrondis à l'entier. La saisie accepte les espaces et la virgule (`25 000`, `25,5` → arrondi à l'enregistrement) et reformate en milliers pendant la frappe.

---

## Stack et architecture

| Couche      | Choix                                                                    |
| ----------- | ------------------------------------------------------------------------ |
| Framework   | Expo 58 · React Native 0.88 · React 19 · Expo Router (routes typées)     |
| Langage     | TypeScript strict                                                        |
| Style       | NativeWind (Tailwind) + design system maison (`components/ui/`)          |
| État        | Contexte React ; calculs purs dérivés dans `lib/finance/calculations.ts` |
| Persistance | AsyncStorage cloisonné par compte (`ariary-finance-v2:<identifiant>`)    |
| Qualité     | ESLint (config Expo), Vitest, graphiques SVG faits maison                |
| CI / build  | GitHub Actions — compilation APK Android automatisée (voir ci-dessous)   |

Architecture détaillée, audit et plan d'opération (phases P2/P3) : [`architecture.md`](architecture.md). Exigences produit : [`requirements.md`](requirements.md).

---

## Compilation APK

L'APK Android est compilé par **GitHub Actions** (aucun SDK Android requis en local) via le workflow [`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml), déclenché manuellement :

1. Onglet **Actions** du dépôt → _Build Android APK_ → **Run workflow**
2. Le runner installe les dépendances (version de pnpm lue depuis `packageManager`), génère le projet natif (`expo prebuild --platform android`), installe la plateforme et les build-tools du `compileSdk` cible (36), puis lance `./gradlew assembleDebug`
3. L'APK est publié en **artefact téléchargeable** du run : `Ariary-debug-apk` (contient `app-debug.apk`)

Caractéristiques du build actuel :

- **Debug signé avec la clé de debug** : installable directement sur un appareil (transfert du fichier + autorisation « installer depuis cette source »), destiné aux tests et à la prévisualisation sur téléphone réel
- **Multi-ABI** (`armeabi-v7a` + `arm64-v8a`), moteur Hermes, nouvelle architecture activée — environ 123 Mo en l'état
- Le badge en tête de ce README reflète le statut du dernier run du workflow

Pour la **publication** (Play Store ou distribution large), l'étape suivante sera un build **release signé** avec une vraie keystore (EAS Build ou secret de signature dans le même workflow) : APK/AAB plus léger, signature stable entre versions.

---

## Développement

Prérequis : Node.js 20+, `corepack enable` (pour pnpm), Expo Go sur téléphone ou émulateur Android.

```bash
corepack pnpm install     # dépendances
corepack pnpm dev:metro   # Metro + web sur http://localhost:8081
corepack pnpm android     # Android (Expo Go ou émulateur)
```

Dans VS Code : tâche **« Ariary : Metro (prévisualisation web) »** ou **F5** (`.vscode/` versionné). Le serveur du dossier `server/` (template tRPC/MySQL) n'est pas requis pour l'application locale.

| Commande              | Rôle                                          |
| --------------------- | --------------------------------------------- |
| `corepack pnpm check` | Vérification TypeScript                       |
| `corepack pnpm lint`  | ESLint                                        |
| `corepack pnpm test`  | Tests Vitest (calculs, isolation des comptes) |
