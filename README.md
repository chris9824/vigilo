# Vigilo

Monorepo MVP : diagnostic cybersécurité pour PME (Next.js, NestJS, Prisma, PostgreSQL).

## Prérequis

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 9+
- [Docker](https://www.docker.com/) (pour PostgreSQL en local, recommandé)

## Structure

| Chemin | Rôle |
|--------|------|
| `apps/web` | Frontend Next.js (App Router, Tailwind) |
| `apps/api` | API REST NestJS |
| `packages/database` | Schéma Prisma, migrations, seed |
| `packages/shared` | Types et enums partagés |

## Première installation

À la racine du dépôt :

1. Copier les variables d’environnement :

   ```powershell
   Copy-Item .env.example .env
   ```

   macOS/Linux : `cp .env.example .env`

2. Renseigner au minimum `JWT_SECRET` dans `.env` (voir `.env.example`).

3. Démarrer PostgreSQL :

   ```bash
   docker compose up -d
   ```

4. Installer les dépendances (génère le client Prisma et compile `@vigilo/shared`) :

   ```bash
   pnpm install
   ```

5. Appliquer les migrations et charger le référentiel (catégories, questions, recommandations) :

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

   La première fois, `db:migrate` crée les tables à partir de `packages/database/prisma/migrations/`. Après une mise à jour du schéma (ex. `RefreshToken`, `isActive` sur le référentiel), relancer `pnpm db:migrate`.

   En développement rapide sans fichier de migration, vous pouvez utiliser `pnpm db:push` à la place de `db:migrate` (non recommandé pour la prod).

> Les scripts Prisma du package `@vigilo/database` chargent `DATABASE_URL` depuis le fichier **`.env` à la racine du monorepo** (`dotenv -e ../../.env`).

## Développement

```bash
pnpm dev
```

- Frontend : [http://localhost:3000](http://localhost:3000)
- Santé API : [http://localhost:3001/api/health](http://localhost:3001/api/health)

Ou séparément : `pnpm dev:api` / `pnpm dev:web`.

## Scripts utiles

| Script | Description |
|--------|-------------|
| `pnpm db:generate` | Régénère le client Prisma |
| `pnpm db:migrate` | Migrations interactives (`prisma migrate dev`) |
| `pnpm db:push` | Pousse le schéma sans migration fichier (dev uniquement) |
| `pnpm db:seed` | Exécute le seed (référentiel questionnaire) |
| `pnpm build` | Build de tous les packages / apps |

## Schéma de données (MVP)

Voir `packages/database/prisma/schema.prisma` : utilisateur, organisation (1 propriétaire), questionnaire (catégories / questions avec `options` JSON, champ `isActive`), évaluations, réponses, `ScoreBreakdown` (scoring déterministe), `AIReport` (textes IA), `GeneratedReport` (PDF / fichiers), `RefreshToken` (jetons de rafraîchissement côté API).

## API — Référentiel questionnaire (lecture seule, MVP)

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/categories` | Non | Liste des catégories actives (tri par `order`) |
| GET | `/api/categories/:idOrCode` | Non | Détail par id Prisma ou code (ex. `ACCESS`) |
| GET | `/api/questions` | Non | Toutes les questions actives (avec catégorie résumée) |
| GET | `/api/questions?categoryId=…` | Non | Questions actives d’une catégorie (id ou code) |
| GET | `/api/recommendations` | Non | Toutes les recommandations actives |
| GET | `/api/recommendations?categoryId=…` | Non | Recommandations par catégorie (id ou code) |

Le seed `pnpm db:seed` charge 8 catégories PME, environ 40 questions et 16 recommandations. Si **aucune** évaluation n’existe en base, le seed supprime l’ancien référentiel puis réinsère les données ; sinon il fait uniquement des **upserts**.

## API — Évaluations (Assessments, MVP)

Toutes les routes ci‑dessous exigent un **Bearer JWT** et portent sur l’**organisation du propriétaire** du compte (pas d’évaluation sans organisation créée au préalable).

| Méthode | Route | Description |
|---------|-------|---------------|
| POST | `/api/assessments` | Crée une évaluation (`title` optionnel) ; statut `IN_PROGRESS`. Réponse inclut `progress`. |
| GET | `/api/assessments` | Liste des évaluations de l’organisation avec `progress` chacune. |
| GET | `/api/assessments/:id` | Détail + réponses (avec question et catégorie) + `progress`. |
| PUT | `/api/assessments/:id/answers` | Corps : `{ "questionId", "value" }` — upsert d’une réponse (unicité par évaluation + question). |
| PATCH | `/api/assessments/:id/complete` | Passe l’évaluation en `COMPLETED` et fixe `completedAt`. |

**Progression** : `totalQuestions` = nombre de questions actives dans le référentiel ; `answeredCount` = nombre de réponses enregistrées pour cette évaluation ; `percent` = arrondi entier (0–100). Les réponses sont figées une fois l’évaluation **terminée**.

**Formats de `value`** selon le type de question : `BOOLEAN` → `{ "boolean": true }` ; `SINGLE_CHOICE` → `{ "optionId": "..." }` ; `MULTI_CHOICE` → `{ "optionIds": ["..."] }` ; `SCALE` → `{ "scale": <entier entre scaleMin et scaleMax> }`.

### Scoring déterministe (sans IA)

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/assessments/:id/score` | Calcule le score, enregistre `ScoreBreakdown` et les `scoreEarned` sur les réponses existantes. |
| GET | `/api/assessments/:id/score` | Lit le dernier résultat persisté (404 si jamais calculé). |

Règles principales : voir `apps/api/src/scoring/scoring.engine.ts` — score global 0–100 pondéré par le poids de catégorie (`Category.weight`) et par les `maxScore` des questions ; réponses manquantes comptent comme 0 point ; `RiskLevel` dérivé du score global (≥75 LOW, ≥50 MEDIUM, ≥25 HIGH, sinon CRITICAL).

## API — Auth & organisation (MVP)

Préfixe global : `/api`.

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/auth/register` | Non | Inscription |
| POST | `/api/auth/login` | Non | Connexion |
| POST | `/api/auth/refresh` | Non | Rafraîchir les jetons (rotation) |
| GET | `/api/auth/me` | Bearer JWT | Profil utilisateur |
| POST | `/api/organizations` | Bearer JWT | Créer l’organisation (une seule par compte) |
| GET | `/api/organizations/me` | Bearer JWT | Lire son organisation |
| PATCH | `/api/organizations/me` | Bearer JWT | Mettre à jour son organisation |
| GET | `/api/health` | Non | Santé |

Variables d’environnement pour l’API : voir `.env.example` (`JWT_SECRET`, `JWT_ACCESS_EXPIRES`, `JWT_REFRESH_EXPIRES_DAYS`).

## Prochaines étapes

- Scoring déterministe, IA, PDF.

## shadcn/ui

Tailwind est en place. Pour initialiser shadcn/ui plus tard :

```bash
cd apps/web
pnpm dlx shadcn@latest init
```
