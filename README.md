# Fruto del Espíritu Visual (`frutodelespiritu-visual`)

A multi-language **Audio & Video Bible Learning Platform** (Web + React Native Monorepo), powered by Faith Comes By Hearing’s **Bible Brain API (DBP v4)** and **Neon (Lakebase Postgres)**.

Users select one of **10 supported languages** (`en`, `es`, `pt`, `fr`, `de`, `it`, `tl`, `ko`, `zh`, `zh-cn`) and explore media-capable Bibles filtered by **Audio only**, **Video only** (4 LUMO Gospels), or **Both**, paired with verse-synchronized **Follow-Along Text**.

---

## Monorepo Architecture

```text
frutodelespiritu-visual/
├── apps/
│   ├── web/               # @repo/web — Next.js 16.5 App Router, Tailwind v4, BFF /api/* routes
│   └── mobile/            # @repo/mobile — Expo SDK 58, Expo Router, NativeWind, EAS profiles
├── packages/
│   ├── api-logs/          # @repo/api-logs — Persistent Turborepo TUI stream for [API]/[DB] logs
│   ├── eslint-config/     # @repo/eslint-config — Zero-`any` TS + React Native 508 a11y lint rules
│   ├── logger/            # @repo/logger — Typed server logger with secret redaction & dev log tee
│   └── tsconfig/          # @repo/tsconfig — Strict TypeScript compiler presets (base/nextjs/rn)
├── docs/
│   ├── adr/
│   │   └── 001-monorepo-and-dx.md
│   └── deployment/
│       ├── assets/vercel-initial-config.png
│       └── vercel.md
```

### Cross-Cutting Engineering Pillars
1. **Revised Section 508 & WCAG 2.1 AA Accessibility:** Enforced via strict `eslint-plugin-jsx-a11y` errors, custom React Native Section 508 ESLint rules, ≥ 4.5:1 text / ≥ 3:1 UI & focus contrast, ≥ 48dp mobile touch targets, Dynamic Type scaling, `prefers-reduced-motion` support, and automated `axe-core` tests.
2. **Strict End-to-End TypeScript (Zero-`any`):** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, Next.js `typedRoutes: true`, Expo `typedRoutes: true`, and `@typescript-eslint/no-explicit-any: "error"`.
3. **Continuous Co-Located Unit Testing:** **Vitest** (`packages/*`, `apps/web`) and **Jest (`jest-expo`) + React Native Testing Library** (`apps/mobile`).
4. **100% Server-Side Credential Isolation:** All Bible Brain (`4.dbt.io`) and Neon Postgres queries execute inside `apps/web/src/app/api/*`; Web and Mobile clients stream signed media URLs directly from FCBH CloudFront CDN.

---

## Quick Start & Credential Setup

### Prerequisites
- **Node.js** `>= 22.0.0`
- **pnpm** `10.x` (enabled automatically via `corepack enable`)

### 1. Install Dependencies

```bash
corepack enable
pnpm install
```

### 2. Configure Local Environment Variables

Copy the documented templates (real `.env.local` files are gitignored):

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env.local
```

Populate your server-only credentials inside **`apps/web/.env.local`**:
- `DBP_API_KEY` — Faith Comes By Hearing Bible Brain API v4 key
- `DBP_API_BASE_URL` — Defaults to `https://4.dbt.io/api`
- `DATABASE_URL` — Neon pooled Postgres connection string (`-pooler`)
- `DATABASE_URL_UNPOOLED` — Neon direct Postgres connection string (migrations)
- `AUTH_SESSION_SECRET`, `RATE_LIMIT_SECRET`, `CRON_SECRET` — Generate each via `openssl rand -hex 32`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` — Transactional OTP email config

> **Security Rule:** Never prefix secrets, API keys, or database URLs with `NEXT_PUBLIC_` or `EXPO_PUBLIC_`.

---

## 1-Command Development (`pnpm dev`)

Run the entire stack from the repository root with a single command:

```bash
pnpm dev
```

Turborepo launches in **interactive TUI mode** (`"ui": "tui"`) with **three isolated, selectable console streams**:

| TUI Task Stream | Purpose |
|---|---|
| **`@repo/web#dev`** | Next.js 16.5 Turbopack UI & BFF server (`http://localhost:3000`) |
| **`@repo/api-logs#dev`** | Dedicated real-time stream of structured `[API]`, `[DB]`, `[AUTH]`, `[BIBLE]`, and `[CRON]` server logs teed to `.logs/api.log` (with automatic secret redaction) |
| **`@repo/mobile#dev`** | Expo Metro bundler for iOS Simulator, Android Emulator, and dev clients |

---

## Verification & CI Commands

```bash
pnpm lint            # ESLint zero-any + strict JSX/RN Section 508 accessibility checks
pnpm typecheck       # Strict TypeScript compiler checks across all workspaces
pnpm test            # Vitest (packages + apps/web w/ axe 508 audit) + Jest (apps/mobile)
pnpm test:coverage   # Unit test suites with coverage reports
pnpm build           # Production Next.js build + workspace package builds + Expo config check
pnpm run ci          # Full local CI gate: lint -> typecheck -> test -> build
```

---

## Deployment

### Web & BFF API (Vercel)
See the full step-by-step guide and screenshot reference in **[`docs/deployment/vercel.md`](./docs/deployment/vercel.md)**:
1. Import **`ariselms/frutodelespiritu-media`** into Vercel (`Reynaldo's projects` Pro team, project name `frutodelespiritu-media`).
2. Change **Root Directory** from `./` to **`apps/web`** (which automatically flips **Application Preset** from `Other` to **`Next.js`** and activates `apps/web/vercel.json`).
3. **Strict 2-Branch Policy (`apps/web/vercel.json`):** Only **`main`** (Production) and **`preview`** (Preview, paired with Neon `preview` DB branch) trigger Vercel builds; all other branches are blocked via both `git.deploymentEnabled` and `ignoreCommand` + `turbo-ignore`.
4. Add server environment variables (`DBP_API_KEY`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AUTH_SESSION_SECRET`, `RATE_LIMIT_SECRET`, `CRON_SECRET`, `SMTP_*`, `NEXT_PUBLIC_APP_URL`) scoped separately for Production (`main`) and Preview (`preview`).

### Mobile (Expo EAS)
`apps/mobile/eas.json` defines three profiles for `com.frutodelespiritu.visual`:
- **`development`**: Internal distribution with `developmentClient: true` for simulator/device debugging.
- **`preview`**: Internal QA distribution producing directly installable Android `.apk` builds (`"buildType": "apk"`) and ad-hoc iOS builds.
- **`production`**: Store-ready iOS App Store & Google Play builds with `autoIncrement: true`.
