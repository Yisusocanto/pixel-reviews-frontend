# Contributing to Pixel Reviews Frontend

Thank you for your interest in contributing to **Pixel Reviews Frontend**! Whether you are fixing a visual bug, improving accessibility, adding Vitest coverage, or building a new community feature, your help is welcome.

Please read our [Code of Conduct](./CODE_OF_CONDUCT.md) before participating.

---

## Finding Something to Work On

- Look for issues labeled [`good first issue`](https://github.com/Yisusocanto/pixel-reviews-frontend/labels/good%20first%20issue) if you are new to the project.
- Look for [`help wanted`](https://github.com/Yisusocanto/pixel-reviews-frontend/labels/help%20wanted) for medium-scoped UI/UX improvements and features.
- Before starting work on an open issue, leave a short comment asking to take it so contributors do not duplicate effort.
- If you want to propose a larger feature, open a feature request issue first to align on design and backend contract.

---

## Minimal Local Setup

### Prerequisites

- **Node.js 22+**
- **pnpm** (`npm install -g pnpm`)
- A running instance of [pixel-reviews-api](https://github.com/Yisusocanto/pixel-reviews-api) (defaults to `http://localhost:8000`) for live API flows; unit tests and static checks (`pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`) run **without** needing the backend or external API keys.

### 1. Fork, clone, and install dependencies

```bash
git clone https://github.com/<your-username>/pixel-reviews-frontend.git
cd pixel-reviews-frontend
pnpm install
```

### 2. Minimal `.env` configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Only `AUTH_SECRET`, `API_URL`, and `NEXT_PUBLIC_API_URL` are required for local development:

```env
AUTH_SECRET=local_dev_auth_secret_replace_me
NEXT_PUBLIC_APP_URL=http://localhost:3000
API_URL=http://localhost:8000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Optional variables (`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `INDEXNOW_KEY`) are **not** required to run the app, tests, or production build locally.

### 3. Start the development server

```bash
pnpm dev
```

Open `http://localhost:3000` in your browser.

---

## Architecture & UI Conventions

- **Feature-Sliced Structure (`features/<domain>/`)**: Keep domain code colocated:
  - `types.ts` (TypeScript interfaces matching API `camelCase` payloads)
  - `actions.ts` (`"use server"` actions using `apiClient`)
  - `hooks.ts` (TanStack React Query hooks & cache invalidation)
  - `components/` (feature UI components)
- **UI Primitives & Theme**: Reuse shared primitives from `components/ui/` and keep the dark theme styling consistent across pages.
- **State & Cache Invalidation**: On mutations (reviews, comments, likes, follows, wishlists, moderation), invalidate all affected React Query keys.
- **Bilingual Support (ES / EN)**: Keep copy, dates, and localized routes (`/es/...`) consistent with existing patterns.
- **Next.js 16 Docs**: Check `node_modules/next/dist/docs/` when working with Next.js App Router conventions (`proxy.ts`, Server Actions, OG routes).
- **No Redundant Comments**: Avoid adding explanatory inline comments (`//`, `/* */`, `{/* */}`) unless genuinely needed for non-obvious behavior.

---

## Git Workflow & Pull Requests

1. **Create a branch** from `main` using semantic prefixes:
   - `feat/<short-name>`, `fix/<short-name>`, `perf/<short-name>`, `refactor/<short-name>`, `test/<short-name>`, `style/<short-name>`, `docs/<short-name>`, `chore/<short-name>`
   - Never commit directly to `main`.
2. **Use [Conventional Commits](https://www.conventionalcommits.org/)** in English (e.g., `feat(games): add screenshot lightbox modal`, `fix(reviews): correct validation typo`).
3. **Verify all checks locally before opening a PR** (matching GitHub Actions CI):
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   ```
4. **Open a Pull Request** against `main`:
   - Link the related issue (`Closes #<issue-number>`).
   - Attach **before/after screenshots or a short recording** for any UI change.
   - If you used AI coding tools, review, understand, and manually verify the UI and tests yourself before submitting.
