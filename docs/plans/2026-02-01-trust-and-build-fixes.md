# Trust & Build Fixes Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix trust issues (rename "tests" to "checklist", label integrations as scaffolds, fix Stripe bypass) and make the build reproducible — all in one commit.

**Architecture:** Pure editing pass across docs, UI labels, and the Stripe webhook handler. No new features, no refactors. One atomic commit at the end.

**Tech Stack:** Next.js, TypeScript, Bash (for file rename and verify script)

---

## Phase 0: Setup

### Task 1: Install dependencies

**Files:**
- Read: `package.json`

**Step 1: Run pnpm install**

Run: `cd /home/x/dev/projects/outdoor-management-system && pnpm install`
Expected: Clean install, no errors

**Step 2: Verify build compiles**

Run: `pnpm build`
Expected: Successful build (or known pre-existing errors to note)

**Step 3: Verify lint and typecheck**

Run: `pnpm lint && pnpm type-check`
Expected: Pass (or note pre-existing issues)

> **Do NOT commit yet.** `node_modules` is gitignored. This step just validates the project builds.

---

## Phase 1: Rename and Reframe the "175 Tests"

### Task 2: Rename feature_list.json to feature_checklist.json

**Files:**
- Rename: `feature_list.json` → `feature_checklist.json`

**Step 1: Rename the file**

Run: `cd /home/x/dev/projects/outdoor-management-system && git mv feature_list.json feature_checklist.json`
Expected: File renamed in git index

**Step 2: Find all references to `feature_list.json` in the codebase**

Run: `grep -r "feature_list.json" --include="*.ts" --include="*.tsx" --include="*.md" --include="*.txt" --include="*.json" .`
Expected: List of files referencing the old name

**Step 3: Update each reference to `feature_checklist.json`**

For every file found in Step 2, replace `feature_list.json` with `feature_checklist.json`.

Known locations:
- `README.md` line 103: `├── feature_list.json         # Feature test specifications`

Replace with:
```
├── feature_checklist.json    # Manual QA verification checklist
```

---

### Task 3: Update README.md — reframe "tests" language and add testing disclaimer

**Files:**
- Modify: `README.md`

**Step 1: Replace the Testing section (lines 149-156)**

Find this block:
```markdown
### Testing

Tests are defined in `feature_list.json` with detailed step-by-step instructions. Each feature has:
- Category: `functional` or `style`
- Description: What the test verifies
- Steps: Detailed test procedure
- Status: `passes: true/false`
```

Replace with:
```markdown
### Testing

**Automated tests** are currently minimal / in progress. The project uses Vitest but test files have not yet been written.

**Manual QA checklist** is tracked in `feature_checklist.json` with step-by-step verification instructions. Each item has:
- Category: `functional` or `style`
- Description: What the checklist item verifies
- Steps: Manual verification procedure
- Status: `passes: true/false` (manually verified)

> The checklist is manual QA verification, not automated test coverage. Adding automated tests is a priority.
```

**Step 2: Update the project structure tree (lines 102-103)**

Find:
```
├── feature_list.json         # Feature test specifications
```

Replace with:
```
├── feature_checklist.json    # Manual QA verification checklist
```

**Step 3: Update the Contributing section (lines 165-166)**

Find:
```
1. Never remove or edit features in `feature_list.json`
2. Features can only be marked as passing (`"passes": true`)
```

Replace with:
```
1. Never remove or edit items in `feature_checklist.json`
2. Checklist items can only be marked as passing (`"passes": true`) after manual verification
```

---

### Task 4: Update session progress notes — reframe "tests passing" language

**Files:**
- Modify: `claude-progress.txt` (line 7)

**Step 1: Update the status line**

Find:
```
**Status: COMPLETE - 175/175 tests passing (100%)**
```

Replace with:
```
**Status: COMPLETE - 175/175 manual QA checklist items verified (100%)**
```

> Only change the main status line. Leave the historical session notes as-is — they're development history and rewriting history would be dishonest.

---

## Phase 2: Label Integrations as Scaffolds

### Task 5: Update integration card labels on the Settings page

**Files:**
- Modify: `src/app/admin/settings/page.tsx`

**Step 1: Update QuickBooks card (line 3521-3524)**

Find:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">QuickBooks</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Sync transactions & accounting
                    </p>
```

Replace with:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">QuickBooks <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Sync transactions & accounting
                    </p>
```

**Step 2: Update Channel Manager card (line 3535-3538)**

Find:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">Channel Manager</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Hipcamp, Airbnb & OTA sync
                    </p>
```

Replace with:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">Channel Manager <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Hipcamp, Airbnb & OTA sync
                    </p>
```

**Step 3: Update Google Business card (line 3549-3552)**

Find:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">Google Business</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Reviews & availability
                    </p>
```

Replace with:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">Google Business <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Reviews & availability
                    </p>
```

**Step 4: Update POS Integration card (line 3563-3566)**

Find:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">POS Integration</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Square, Clover & on-site sales
                    </p>
```

Replace with:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">POS <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Square, Clover & on-site sales
                    </p>
```

**Step 5: Update Weather Alerts card (line 3577-3580)**

Find:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">Weather Alerts</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Monitor weather & notify guests
                    </p>
```

Replace with:
```tsx
                    <h3 className="font-medium text-gray-900 dark:text-white">Weather Alerts <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Monitor weather & notify guests
                    </p>
```

---

### Task 6: Update individual integration page titles

**Files:**
- Modify: `src/app/admin/settings/integrations/quickbooks/page.tsx`
- Modify: `src/app/admin/settings/integrations/channel-manager/page.tsx`
- Modify: `src/app/admin/settings/integrations/google-business/page.tsx`
- Modify: `src/app/admin/settings/integrations/pos/page.tsx`
- Modify: `src/app/admin/settings/integrations/weather/page.tsx`

**Step 1: QuickBooks page (line 190)**

Find:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QuickBooks Integration</h1>
```

Replace with:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QuickBooks Connector <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
```

**Step 2: Channel Manager page (line 178)**

Find:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Channel Manager</h1>
```

Replace with:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Channel Manager <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
```

**Step 3: Google Business page (line 163)**

Find:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Google Business Profile</h1>
```

Replace with:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Google Business Profile <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
```

**Step 4: POS page (line 164)**

Find:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">POS Integration</h1>
```

Replace with:
```tsx
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">POS Connector <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
```

**Step 5: Weather page (lines 195-196)**

Find:
```tsx
            Weather Alert Integration
```

Replace with:
```tsx
            Weather Alerts <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span>
```

---

## Phase 3: Fix Stripe Webhook Security

### Task 7: Replace Stripe demo bypass with production-safe default

**Files:**
- Modify: `src/app/api/webhooks/stripe/route.ts`

**Step 1: Replace the demo mode flag and verification function (lines 49-80)**

Find:
```typescript
// Demo mode flag - in production, this would check for STRIPE_WEBHOOK_SECRET
const isDemoMode = !process.env.STRIPE_WEBHOOK_SECRET;

/**
 * Verify Stripe webhook signature
 * In demo mode, skips verification
 */
async function verifyStripeSignature(
  request: NextRequest,
  _body: string // Used in production for signature verification
): Promise<{ valid: boolean; error?: string }> {
  if (isDemoMode) {
    // In demo mode, accept all requests
    return { valid: true };
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return { valid: false, error: 'Missing stripe-signature header' };
  }

  // In production, use Stripe SDK to verify:
  // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  // try {
  //   stripe.webhooks.constructEvent(_body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  //   return { valid: true };
  // } catch (err) {
  //   return { valid: false, error: 'Invalid signature' };
  // }

  return { valid: true };
}
```

Replace with:
```typescript
/**
 * Dev bypass: only allowed when STRIPE_WEBHOOK_DEV_BYPASS=true AND NODE_ENV !== 'production'
 */
const isDevBypass =
  process.env.STRIPE_WEBHOOK_DEV_BYPASS === 'true' &&
  process.env.NODE_ENV !== 'production';

/**
 * Verify Stripe webhook signature.
 * Production: always verifies. Fails closed if secret is missing.
 * Dev: bypasses only with explicit STRIPE_WEBHOOK_DEV_BYPASS=true.
 */
async function verifyStripeSignature(
  request: NextRequest,
  body: string
): Promise<{ valid: boolean; error?: string }> {
  if (isDevBypass) {
    console.warn('[stripe-webhook] Dev bypass active — signature verification skipped');
    return { valid: true };
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return { valid: false, error: 'STRIPE_WEBHOOK_SECRET is not configured — webhook rejected' };
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return { valid: false, error: 'Missing stripe-signature header' };
  }

  try {
    const stripe = new (await import('stripe')).default(process.env.STRIPE_SECRET_KEY!);
    stripe.webhooks.constructEvent(body, signature, secret);
    return { valid: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid signature';
    return { valid: false, error: message };
  }
}
```

**Step 2: Update the `_body` parameter name in the POST handler**

Find any call to `verifyStripeSignature` that passes `_body` and ensure it passes `body` instead (the parameter was renamed from `_body` to `body` since it's now used).

---

## Phase 4: Make Build Reproducible

### Task 8: Create .env.example

**Files:**
- Create: `.env.example`

**Step 1: Write .env.example**

```bash
# ===========================================
# Outdoor Management System — Environment
# ===========================================
# Copy to .env.local and fill in your values:
#   cp .env.example .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# Email (Resend)
RESEND_API_KEY=

# Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Development overrides (never set in production)
# STRIPE_WEBHOOK_DEV_BYPASS=true
```

---

### Task 9: Create verify.sh script

**Files:**
- Create: `scripts/verify.sh`

**Step 1: Write the verify script**

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "=== OMS Verify ==="

echo "[1/4] Installing dependencies..."
pnpm install --frozen-lockfile

echo "[2/4] Linting..."
pnpm lint

echo "[3/4] Type-checking..."
pnpm type-check

echo "[4/4] Building..."
pnpm build

echo ""
echo "=== All checks passed ==="
```

**Step 2: Make it executable**

Run: `chmod +x scripts/verify.sh`

---

### Task 10: Add verify script to package.json

**Files:**
- Modify: `package.json`

**Step 1: Add the verify script**

Find:
```json
    "test:coverage": "vitest --coverage"
```

Replace with:
```json
    "test:coverage": "vitest --coverage",
    "verify": "bash scripts/verify.sh"
```

---

### Task 11: Create GitHub Actions CI workflow

**Files:**
- Create: `.github/workflows/ci.yml`

**Step 1: Write the CI workflow**

```yaml
name: CI

on:
  push:
    branches: [main, dev]
  pull_request:
    branches: [main, dev]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm lint

      - name: Type-check
        run: pnpm type-check

      - name: Build
        run: pnpm build
```

---

### Task 12: Update README Quickstart section

**Files:**
- Modify: `README.md`

**Step 1: Replace the Quick Start section (lines 33-73)**

Find:
```markdown
## Quick Start

### Prerequisites

- Node.js 20+ LTS
- pnpm (will be installed if not present)
- Supabase project (hosted or local via Docker)
- Stripe account with test API keys
- Resend account for email
- Upstash Redis for rate limiting

### Setup

1. **Clone and install dependencies:**
   ```bash
   ./init.sh --install-only
   ```

2. **Configure environment variables:**
   Edit `.env.local` with your API keys:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   STRIPE_SECRET_KEY=
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
   STRIPE_WEBHOOK_SECRET=
   RESEND_API_KEY=
   UPSTASH_REDIS_REST_URL=
   UPSTASH_REDIS_REST_TOKEN=
   ```

3. **Start development server:**
   ```bash
   ./init.sh
   ```

4. **Access the application:**
   - Admin Dashboard: http://localhost:3000/admin
   - Public Booking: http://localhost:3000/org/{slug}/book
```

Replace with:
```markdown
## Quick Start

### Prerequisites

- Node.js 20+ LTS
- pnpm 9+ (`npm install -g pnpm`)

### Setup

```bash
# 1. Clone and configure
git clone <repo-url> && cd outdoor-management-system
cp .env.example .env.local
# Fill in .env.local with your API keys (see .env.example for details)

# 2. Install and verify everything builds
pnpm install
pnpm verify          # runs lint → typecheck → build

# 3. Start development server
pnpm dev
```

**Access:**
- Admin Dashboard: http://localhost:3000/admin
- Public Booking: http://localhost:3000/org/{slug}/book

### External Services

The app requires these services (all have free tiers):
- **Supabase** — PostgreSQL database + auth
- **Stripe** — Payment processing (use test keys for dev)
- **Resend** — Transactional email
- **Upstash Redis** — Rate limiting
```

---

## Phase 5: Verify and Commit

### Task 13: Run full verification

**Step 1: Run the verify script**

Run: `cd /home/x/dev/projects/outdoor-management-system && pnpm verify`
Expected: All 4 checks pass (install, lint, typecheck, build)

If lint or typecheck fails, fix the errors introduced by our edits before proceeding.

**Step 2: Spot-check the Stripe import**

Run: `grep -n "import.*stripe" src/app/api/webhooks/stripe/route.ts`
Expected: Dynamic import line present, no old commented-out imports

---

### Task 14: Create single atomic commit

**Step 1: Stage all changes**

Run: `git add -A`

Then review with: `git status`

Expected staged files:
- `feature_list.json` → `feature_checklist.json` (rename)
- `README.md` (modified)
- `claude-progress.txt` (modified)
- `src/app/admin/settings/page.tsx` (modified)
- `src/app/admin/settings/integrations/quickbooks/page.tsx` (modified)
- `src/app/admin/settings/integrations/channel-manager/page.tsx` (modified)
- `src/app/admin/settings/integrations/google-business/page.tsx` (modified)
- `src/app/admin/settings/integrations/pos/page.tsx` (modified)
- `src/app/admin/settings/integrations/weather/page.tsx` (modified)
- `src/app/api/webhooks/stripe/route.ts` (modified)
- `.env.example` (new)
- `scripts/verify.sh` (new)
- `.github/workflows/ci.yml` (new)
- `package.json` (modified)

**Step 2: Commit**

```bash
git commit -m "$(cat <<'EOF'
fix: address trust issues — reframe checklist, label scaffolds, secure webhook

- Rename feature_list.json → feature_checklist.json (manual QA, not automated tests)
- Update README: clarify testing status, improve quickstart
- Label all integration UIs as scaffolds with mock providers
- Replace Stripe webhook demo bypass with production-safe default
  (verification ON, explicit dev-only bypass flag)
- Add .env.example, scripts/verify.sh, GitHub Actions CI
- Add pnpm verify script (lint → typecheck → build)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Summary of Changes

| Area | Before | After |
|------|--------|-------|
| Feature list | "175 tests passing" | "175 manual QA checklist items verified" |
| File name | `feature_list.json` | `feature_checklist.json` |
| README Testing | "Tests are defined in..." | Explicit disclaimer about automated vs manual |
| Integration labels | "QuickBooks Integration" | "QuickBooks Connector (scaffold / mock provider)" |
| Settings cards | "QuickBooks", "POS Integration" | Each gets `(scaffold)` tag |
| Stripe webhook | Silent demo bypass, verification commented out | Fail-closed production default, explicit dev bypass |
| Build reproducibility | No `.env.example`, no CI, no verify script | All three added |
| Quickstart | Assumes init.sh | Standard pnpm workflow with verify |
