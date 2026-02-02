# Outdoor Management System (OMS)

A configuration-driven platform for managing outdoor resource bookings across multiple domains: campgrounds, RV parks, marinas, trail systems, outfitters, and park facilities.

## Overview

OMS provides:
- **Calendar-first admin interface** for managing bookings and resources
- **Self-service booking wizard** for guests
- **Multi-tenancy support** with isolated data per organization
- **Domain-neutral language** that adapts via UI labels to any outdoor operation

## Project Status

> **Transparency note:** This project is under active development. Here is what is real vs. scaffolded.

### What works end-to-end
- **Build pipeline** -- `pnpm verify` runs lint, typecheck, and production build
- **Database schema** -- Full PostgreSQL schema with RLS, indexes, and constraints (`supabase/migrations/`)
- **Seed data** -- Demo org with sites, bookings, and a maintenance block (`supabase/seed.sql`)
- **Admin UI** -- Dashboard, calendar (4 views), booking management, resource CRUD, reports, 18+ settings tabs
- **Public booking wizard** -- 7-step flow with date selection, resource picking, extras, guest info, Stripe form, confirmation
- **Availability & pricing engines** -- Rule-based business logic in `src/lib/engines/`
- **Health endpoint** -- `GET /api/health` reports app status and Supabase connectivity

### What is scaffolded (UI + mock data, no live backend)
- **Third-party integrations** -- QuickBooks, Channel Manager, POS, Google Business, Weather (labeled as scaffolds in UI)
- **Advanced features** -- Housekeeping, staff scheduling, lost & found, surveys (client-side state only)
- **Supabase data reads** -- Most UI components read from in-memory mock arrays, not live DB queries

### What requires configuration
- **Stripe payments** -- Form renders; real charges require live Stripe keys + `STRIPE_WEBHOOK_SECRET`
- **Email (Resend)** -- Templates exist; delivery requires `RESEND_API_KEY`
- **Rate limiting (Upstash)** -- Implemented with in-memory fallback when Redis is not configured
- **Auth (Supabase)** -- Login page and middleware exist; requires Supabase project credentials

### Data source
**When Supabase is configured**, the public booking flow reads organizations, resource types, and resources from the database. Booking creation writes to Supabase with computed pricing. The Stripe webhook updates payment status with idempotency. **When Supabase is not configured**, the app falls back to in-memory mock data (`src/lib/data/`) so it runs without any external services.

## Technology Stack

### Frontend
- Next.js 16 with App Router and React Server Components
- React 19 with TypeScript strict mode
- Tailwind CSS 4 + PostCSS
- Zod validation + controlled inputs
- date-fns for date manipulation
- lucide-react for icons
- Stripe Elements for payments

### Backend
- Node.js via Next.js API routes
- PostgreSQL via Supabase with Row-Level Security (RLS)
- Supabase Auth with @supabase/ssr
- Supabase Storage for images/documents
- Stripe API + webhooks for payments
- Resend API for transactional emails
- Upstash Redis for rate limiting

## Quick Start

### Prerequisites

- Node.js 20+ LTS
  > Dev machines may run a newer Node; the `engines` field in package.json enforces `>=20 <21` for CI and production.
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

## Project Structure

```
oms/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (public)/          # Public-facing routes
│   │   │   └── org/[slug]/    # Organization-specific public pages
│   │   ├── (admin)/           # Admin dashboard routes
│   │   └── api/               # API routes
│   ├── components/            # React components
│   │   ├── ui/               # Base UI components
│   │   ├── calendar/         # Calendar-specific components
│   │   ├── booking/          # Booking-related components
│   │   └── admin/            # Admin dashboard components
│   ├── lib/                  # Utilities and services
│   │   ├── engines/          # Core business logic
│   │   │   ├── availability/ # Availability engine
│   │   │   ├── pricing/      # Pricing engine
│   │   │   ├── booking/      # Booking engine
│   │   │   └── block/        # Block engine
│   │   ├── supabase/         # Supabase client and helpers
│   │   ├── stripe/           # Stripe integration
│   │   └── email/            # Email templates and sending
│   └── types/                # TypeScript type definitions
├── supabase/
│   └── migrations/           # Database migrations
├── public/                   # Static assets
├── tests/                    # Test files
├── feature_checklist.json    # Manual QA verification checklist
├── init.sh                   # Development setup script
└── README.md
```

## Core Features

### Availability Engine
Determines resource availability for date ranges considering bookings, blocks, and rules.

### Pricing Engine
Calculates booking cost based on resource, duration, guests, extras, and pricing rules.

### Booking Engine
Orchestrates booking lifecycle from creation through completion with status management.

### Block Engine
Manages time-based holds on resources (maintenance, closures, private holds).

### Calendar UI
Time x resource grid visualization for admin booking management with drag-drop support.

### Booking Wizard
Multi-step guest booking flow with dynamic form fields and Stripe payment.

## Development

### Commands

```bash
# Start development server
pnpm dev

# Run linting
pnpm lint

# Run type checking
pnpm type-check

# Run tests
pnpm test

# Build for production
pnpm build
```

### Testing

**Automated tests** are currently minimal / in progress. The project uses Vitest but test files have not yet been written.

**Manual QA checklist** is tracked in `feature_checklist.json` with step-by-step verification instructions. Each item has:
- Category: `functional` or `style`
- Description: What the checklist item verifies
- Steps: Manual verification procedure
- Status: `passes: true/false` (manually verified)

> The checklist is manual QA verification, not automated test coverage. Adding automated tests is a priority.

## Multi-Tenancy

- **Data Isolation:** Row-Level Security (RLS) per organization_id on all tables
- **URL Resolution:** `/org/{slug}` or `{slug}.domain.com`
- **User Mapping:** `user_organizations` table with roles (owner, admin, member)

## Contributing

1. Never remove or edit items in `feature_checklist.json`
2. Checklist items can only be marked as passing (`"passes": true`) after manual verification
3. Commit all work with descriptive messages
4. Follow TypeScript strict mode conventions

## License

Private - All rights reserved
