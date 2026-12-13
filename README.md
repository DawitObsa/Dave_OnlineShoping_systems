# BALINA Marketplace

BALINA is a multi-vendor marketplace for Ethiopia — **Discover. Shop. Sell.**

This repository contains the BALINA marketplace foundation and the progressively implemented customer, seller, admin, order, inventory, and payment-boundary workflows. Production launch remains gated by external service configuration and acceptance testing.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Current routes

- `/` — marketplace homepage
- `/products` — product discovery, search, and category filtering
- `/products/[id]` — product details and add-to-cart interaction
- `/cart` — client-side cart review
- `/checkout` — checkout and payment-method selection shell
- `/sell` — seller value proposition
- `/seller/apply` — seller onboarding form shell
- `/style-studio` — Style Studio look builder and privacy-first try-on architecture
- `/community` — Style Community feed with product tagging and voting preview
- `/discover` — Swipe to Discover with saved local interactions
- `/shop-together` — Shared shopping room preview
- `/budget-planner` — ETB budget planner using real catalog prices
- `/register` and `/login` — server-backed account entry points
- `/seller/dashboard` and `/seller/products/new` — seller dashboard and product creation workflow
- `/admin/dashboard` — protected moderation entry point
- `/account` and `/login` — customer account entry points

## Architecture

- Next.js App Router with strict TypeScript.
- Reusable UI components in `src/components`.
- Domain types and validation live in `src/lib`; published customer catalog data is loaded from MongoDB through `src/server/catalog.ts`.
- Server-side application services, authorization, ownership checks, inventory records, order events, and audit logs are implemented in `src/server` and API route handlers.
- `src/features/style-studio` contains the isolated Style Studio UI; its try-on panel is explicitly demo/unconfigured until a real provider is approved and configured.
- MongoDB/Mongoose, Zod schemas, secure sessions, role checks, image storage, payment adapters, and audit logging are intentionally not faked in the storefront slice.

## Environment variables

Copy `.env.example` to `.env.local` for local development. Never commit real credentials. Payment credentials must only be used by server-side code after provider onboarding and documentation verification.

Authentication endpoints require both `MONGODB_URI` and an `AUTH_SECRET` of at least 32 characters. When MongoDB is not configured, registration and login return an explicit service-unavailable response; the application does not create fake accounts.

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Atlas, Vercel, environment-variable, networking, and production launch requirements. CI runs typecheck, lint, and build on pushes and pull requests.

## Remaining implementation phases

1. Database models, migrations/indexes, and seed data.
2. Authentication and server-side customer/seller/admin authorization.
3. Seller portal and admin portal.
4. Persistent carts, orders, inventory transactions, reviews, notifications, and audit logs.
5. Verified Chapa/Telebirr adapters, bank-transfer verification, and cash-on-delivery workflows.
6. Delivery zones, pickup locations, localization, accessibility, automated tests, and deployment hardening.

## Style Studio provider status

The current Style Studio includes a real-product look builder and a consent-aware upload interface. The provider abstraction intentionally returns `provider_unconfigured` in development mode; it does not generate or claim fake AI images. A production adapter still requires a reviewed provider, server-side credentials, private image storage, asynchronous job handling, retention/deletion policies, usage limits, and cost monitoring.

The current build is not yet production-ready because persistent data, authentication, authorization, real payment verification, and operational controls are still being implemented.
