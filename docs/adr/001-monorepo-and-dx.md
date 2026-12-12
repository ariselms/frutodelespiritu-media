# ADR 001: Monorepo Topology, Hoisted Node Linker, Strict 508 Gates & 1-Command TUI DX

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

`frutodelespiritu-visual` delivers a 10-language Audio & Video Bible Learning Platform across **Web** (Next.js 16.5 App Router) and **Mobile** (Expo SDK 58 / React Native), backed by Faith Comes By Hearing’s Bible Brain API v4 (`4.dbt.io`) and Neon Lakebase Postgres.

We needed a repository foundation that:
1. Shares pure domain schemas, localization catalogs, and timestamp-narration math DRY across Web and Mobile without coupling DOM and React Native UI layers.
2. Keeps `DBP_API_KEY`, `DATABASE_URL`, and auth secrets 100% server-side inside `apps/web/src/app/api/*`.
3. Deploys reliably when Vercel’s **Root Directory** is `apps/web` and when Expo **EAS Build** packages `apps/mobile` in cloud builders.
4. Gives developers a **1-command `pnpm dev`** workflow where Next.js UI output, API/Neon database logs, and Expo Metro logs do not clobber one another in a single interleaved stdout stream.
5. Enforces Revised Section 508 / WCAG 2.1 AA accessibility, zero-`any` TypeScript rigor, and co-located unit tests from commit one.

## Decisions

### 1. `pnpm` Workspaces with `node-linker=hoisted` and Unified React/Tailwind Alignment
- We use `pnpm` (`pnpm-workspace.yaml` scoping `apps/*` and `packages/*`) paired with `.npmrc` `node-linker=hoisted`.
- **Why:** Both Expo Metro/EAS native autolinking and Next.js/Vercel monorepo deployments (`Root Directory: apps/web`) expect hoisted resolution without nested `.pnpm` symlink edge cases.
- To eliminate duplicate-React or CSS-compiler collisions under hoisted resolution, `react` (`19.3.0`), `react-dom` (`19.3.0`), and `tailwindcss` (`4.3.3` across Next.js `@tailwindcss/turbopack` and Mobile `nativewind` v5) are aligned to identical versions across workspaces via root `pnpm.overrides`.

### 2. 1-Command `pnpm dev` with Isolated Web, API/Neon, and Mobile Streams
- `turbo.json` enables `"ui": "tui"` so `pnpm dev` renders an interactive terminal multiplexer.
- `@repo/logger` writes structured `[API]`, `[DB]`, `[AUTH]`, `[BIBLE]`, and `[CRON]` entries (with automatic recursive redaction of keys matching secrets, tokens, passwords, cookies, or database URLs) to console AND tees them in non-production environments to `<repoRoot>/.logs/api.log` (gracefully no-oping on read-only serverless filesystems).
- `@repo/api-logs` exposes a persistent `dev` task that streams `.logs/api.log`, giving developers three clean selectable TUI panes: `@repo/web#dev`, `@repo/api-logs#dev`, and `@repo/mobile#dev`.

### 3. Strict Zero-`any` TypeScript & Dual Fast Test Runners
- `@repo/tsconfig` enforces `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitOverride: true`, and `noFallthroughCasesInSwitch: true` across every workspace, paired with `@typescript-eslint/no-explicit-any: "error"`.
- **Vitest** runs fast Node & JSDOM unit tests across `packages/*` and `apps/web`, while **Jest (`jest-expo`) + `@testing-library/react-native`** tests native React Native trees in `apps/mobile`.

### 4. Shift-Left Revised Section 508 Enforcement
- **Web (`apps/web`):** Upgrades all `eslint-plugin-jsx-a11y` strict rules to `"error"` and runs `axe-core` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `section508`) inside Vitest component tests.
- **Mobile (`apps/mobile`):** Enforces custom ESLint 9 flat-config React Native accessibility rules (`@repo/eslint-config/react-native-a11y`) requiring `accessibilityRole` and `accessibilityLabel` on touch controls, forbidding `allowFontScaling={false}`, validating `accessibilityState` keys, and guarding minimum touch-target dimensions (`>= 44pt / 48dp`).

## Consequences

- **Positive:** Zero symlink friction on Vercel or EAS; zero-config 3-pane local observability via `pnpm dev`; accessibility and type regressions fail fast in `pnpm lint`, `pnpm typecheck`, and `pnpm test` before code merges.
- **Trade-offs:** `node-linker=hoisted` allows implicit access to hoisted packages if undeclared in a workspace `package.json`; we mitigate this by declaring explicit workspace dependencies and verifying isolated builds in CI (`.github/workflows/ci.yml`).
