# Vercel Deployment Guide (`apps/web`)

This guide documents how **`frutodelespiritu-visual`** deploys its Next.js 16.5 Web UI and BFF API (`apps/web`) to Vercel from the **`ariselms/frutodelespiritu-media`** monorepo.

---

## 1. Repository & Project Coordinates

| Setting | Value |
|---|---|
| **GitHub Repository** | `ariselms/frutodelespiritu-media` (`https://github.com/ariselms/frutodelespiritu-media.git`) |
| **Vercel Team** | `Reynaldo's projects` (`Pro`) |
| **Vercel Project Name** | `frutodelespiritu-media` |
| **Root Directory** | **`apps/web`** *(Critical — must be changed from `./`)* |
| **Application Preset** | **`Next.js`** *(Auto-detected once Root Directory is set to `apps/web`)* |
| **Config File** | `apps/web/vercel.json` |

---

## 2. Initial Vercel Import Step (Changing Root Directory to `apps/web`)

When first importing `ariselms/frutodelespiritu-media` before changing the root directory (or before `apps/web` was pushed), Vercel defaults **Root Directory** to `./` and **Application Preset** to `Other`:

![Initial Vercel New Project screen showing Root Directory set to ./ and Application Preset set to Other](./assets/vercel-initial-config.png)

### Required Action Before Clicking Deploy
1. Click the **Root Directory** field (`./`) and select **`apps/web`**.
2. Enable **both** Root Directory monorepo toggles:
   - **ON:** *Include files outside the root directory in the Build Step* (required so Vercel accesses root `pnpm-lock.yaml`, `turbo.json`, and `packages/*`).
   - **ON:** *Skip deployments when there are no changes to the root directory or its dependencies*.
3. Confirm that **Application Preset** automatically flips from `Other` to **`Next.js`**.
4. Leave **Build and Output Settings** at their defaults — `apps/web/vercel.json` sets `"buildCommand": "cd ../.. && pnpm turbo run build --filter=@repo/web"` so Turborepo compiles upstream `@repo/*` workspace packages before running `next build`.

---

## 3. Strict 2-Branch Build Policy (`main` & `preview` Only)

To conserve Vercel Pro build minutes and align 1:1 with Neon Postgres database branches, **`apps/web/vercel.json`** restricts Vercel builds to **two branches only**:

| Git Branch | Vercel Environment | Neon Database Branch | Build Policy |
|---|---|---|---|
| **`main`** | **Production** | `main` (Production DB) | **Enabled** (only when `apps/web` or its workspace dependencies change via `turbo-ignore`) |
| **`preview`** | **Preview** | `preview` (Staging/QA DB) | **Enabled** (only when `apps/web` or its workspace dependencies change via `turbo-ignore`) |
| **All other branches** (`feat/*`, `fix/*`, `chore/*`, etc.) | *None* | Local / ephemeral dev | **Blocked** (GitHub Actions CI still runs `lint`, `typecheck`, `test`, and `build`) |

### Defense-in-Depth Enforcement (`apps/web/vercel.json`)
1. **Git Integration Gate (`git.deploymentEnabled`):** Disables `"**": false` and `"*": false` while enabling only `"main": true` and `"preview": true`.
2. **Build Step Guard (`ignoreCommand`):** Explicitly checks `$VERCEL_GIT_COMMIT_REF` and exits `0` (skip build) for any branch other than `main` or `preview`, then runs `npx --yes turbo-ignore` so mobile-only commits (`apps/mobile/*`) on `main` or `preview` also skip unnecessary Web rebuilds.
3. **Regression Test:** Verified continuously in CI by `apps/web/src/config/vercel-config.test.ts`.

---

## 4. Required Vercel Environment Variables

Configure the variables below in **Vercel Project Settings → Environment Variables**, scoping database URLs, secrets, and `NEXT_PUBLIC_APP_URL` separately for **Production (`main`)** and **Preview (`preview` branch)**.

> **Security Rule:** Never prefix server secrets, API keys, or database URLs with `NEXT_PUBLIC_` or `EXPO_PUBLIC_`.

| Variable | Visibility | Production (`main`) | Preview (`preview`) | Purpose |
|---|---|---|---|---|
| `DBP_API_KEY` | Server-only | Production FCBH v4 key | FCBH v4 key | Bible Brain API v4 authentication |
| `DBP_API_BASE_URL` | Server-only | `https://4.dbt.io/api` | `https://4.dbt.io/api` | Bible Brain API v4 base endpoint |
| `DATABASE_URL` | Server-only | Neon `main` `-pooler` URL | Neon `preview` `-pooler` URL | Pooled serverless Postgres runtime queries |
| `DATABASE_URL_UNPOOLED` | Server-only | Neon `main` direct URL | Neon `preview` direct URL | Direct Postgres connection for SQL migrations |
| `AUTH_SESSION_SECRET` | Server-only | 32-byte hex secret (prod) | 32-byte hex secret (preview) | Session & OTP HMAC signing secret |
| `RATE_LIMIT_SECRET` | Server-only | 32-byte hex secret (prod) | 32-byte hex secret (preview) | IP/email HMAC hashing for rate limiting |
| `CRON_SECRET` | Server-only | 32-byte hex secret (prod) | 32-byte hex secret (preview) | Authenticates `/api/cron/*` catalog sync jobs |
| `SMTP_HOST` | Server-only | SMTP hostname | SMTP hostname | Transactional OTP email delivery |
| `SMTP_PORT` | Server-only | `587` (or `465`) | `587` (or `465`) | SMTP port |
| `SMTP_USER` | Server-only | SMTP username | SMTP username | SMTP credentials |
| `SMTP_PASS` | Server-only | SMTP password/key | SMTP password/key | SMTP credentials |
| `EMAIL_FROM` | Server-only | Verified sender address | Verified sender address | Sender header for OTP emails |
| `NEXT_PUBLIC_APP_URL` | Public | Production domain (`https://...`) | Preview branch domain (`https://...`) | Canonical origin for metadata & callbacks |
