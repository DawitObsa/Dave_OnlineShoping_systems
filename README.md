# BALINA Marketplace

BALINA is a multi-vendor marketplace for Ethiopia — **Discover. Shop. Sell.**

This repository currently contains the first implementation slice: a responsive Next.js storefront foundation with BALINA branding, product discovery, product detail pages, cart state, checkout UI, seller application entry point, and account entry points.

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
- `/account` and `/login` — customer account entry points

## Architecture direction

- Next.js App Router with strict TypeScript.
- Reusable UI components in `src/components`.
- Domain types and temporary catalog data in `src/lib`.
- Server-side application services and authorization will be added before production data access.
- MongoDB/Mongoose, Zod schemas, secure sessions, role checks, image storage, payment adapters, and audit logging are intentionally not faked in the storefront slice.

## Environment variables

Copy `.env.example` to `.env.local` for local development. Never commit real credentials. Payment credentials must only be used by server-side code after provider onboarding and documentation verification.

## Remaining implementation phases

1. Database models, migrations/indexes, and seed data.
2. Authentication and server-side customer/seller/admin authorization.
3. Seller portal and admin portal.
4. Persistent carts, orders, inventory transactions, reviews, notifications, and audit logs.
5. Verified Chapa/Telebirr adapters, bank-transfer verification, and cash-on-delivery workflows.
6. Delivery zones, pickup locations, localization, accessibility, automated tests, and deployment hardening.

The current build is not yet production-ready because persistent data, authentication, authorization, real payment verification, and operational controls are still being implemented.
