# Outdoor Management System — Reference Implementation

A configuration-driven platform for managing outdoor resource bookings across campgrounds, RV parks, marinas, trail systems, outfitters, and park facilities.

This is the **public showcase** version. It includes the full UI, admin interface, booking wizard, API routes, database schema, and simplified demo engine adapters. Production engine implementations with advanced rule resolution and optimized scoring are available under commercial license.

## What's Included

- **Full booking wizard** — 7-step guest-facing flow with date selection, resource picking, extras, guest details, payment, and confirmation
- **Admin dashboard** — Calendar view, booking management, resource CRUD, guest management, reports, and 40+ settings pages
- **API routes** — Availability, pricing, bookings, email, health check, iCal export, Stripe webhooks
- **Supabase schema** — Complete database migrations and seed data
- **Email templates** — Confirmation and reminder emails
- **Multi-tenancy** — Organization-scoped data isolation
- **Demo engine adapters** — Simplified availability, pricing, and booking logic that powers the full UI

## Architecture

```
src/
  core/                  # Engine interfaces (IAvailabilityEngine, IPricingEngine, IBookingEngine)
  adapters/demo/         # Demo implementations (this repo)
  lib/engines/           # Re-exports from active adapter (currently demo)
  lib/data/              # Data stores (bookings, resources, organizations, etc.)
  app/                   # Next.js App Router pages and API routes
  components/            # React components (booking wizard, admin, UI)
  types/                 # TypeScript types (database, engines)
```

### Engine/Adapter Pattern

The system uses an adapter pattern to decouple business logic from the UI and API layers:

1. **Interfaces** (`src/core/`) define the contracts
2. **Adapters** (`src/adapters/demo/`) provide implementations
3. **Engines** (`src/lib/engines/`) re-export from the active adapter

All application code imports from `@/lib/engines/` — swapping adapters requires zero changes to consumers.

### What the Demo Adapters Simplify

| Engine | Demo | Production |
|--------|------|------------|
| **Availability** | Flat "first matching rule" lookup, binary scoring (1.0/0.0) | Merged-rule-precedence hierarchy (resource > type > org), weighted availability scoring |
| **Pricing** | Flat `nights x base_rate`, weekend 1.5x, flat 8% tax | Seasonal rule priority matching, length-of-stay discounts, extra guest fees |
| **Booking** | Full state machine and validation guards | Same + advanced lifecycle hooks |

## What's NOT Included

The production engine implementations (`~1,600 lines`) are not included in this repository. These provide:

- Merged constraint resolution across rule tiers
- Seasonal pricing with priority-based rule matching
- Length-of-stay discount calculations
- Extra guest fee computation
- Weighted availability scoring for resource recommendations
- Advanced booking lifecycle hooks

These are available under **commercial license**. See [Commercial License](#commercial-license) below.

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm

### Setup

```bash
pnpm install
cp .env.example .env.local
# Edit .env.local with your Supabase and Stripe keys
pnpm dev
```

### Verify

```bash
pnpm verify    # Runs lint + type-check + test + build
pnpm test      # Unit tests only
pnpm type-check
pnpm build
```

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4
- **Database:** Supabase (PostgreSQL)
- **Payments:** Stripe
- **Testing:** Vitest
- **Auth:** Supabase Auth with RLS

## Testing

67 tests across 6 test suites:

```
src/adapters/demo/__tests__/availability.test.ts    — 13 tests
src/adapters/demo/__tests__/pricing.test.ts         — 11 tests
src/adapters/demo/__tests__/booking.test.ts         — 24 tests
src/adapters/demo/__tests__/step3-pricing.test.ts   — 13 tests
src/lib/data/__tests__/resources.test.ts            —  3 tests
src/lib/data/__tests__/organizations.test.ts        —  3 tests
```

## Commercial License

The production engine implementations are proprietary and available under commercial license. They provide advanced rule resolution, seasonal pricing, length-of-stay discounts, and optimized resource scoring.

For licensing inquiries, please contact the repository owner.
