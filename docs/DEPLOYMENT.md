# BALINA deployment checklist

## Vercel

Create a Vercel project connected to the GitHub repository. Use the Next.js framework and keep Preview and Production environments separate. `vercel.json` defines the reproducible install and build commands.

Configure these variables in Vercel without committing them:

- `MONGODB_URI`
- `AUTH_SECRET`
- `IMAGE_STORAGE_BASE_URL`
- `NEXT_PUBLIC_APP_URL`
- `CHAPA_SECRET_KEY` and `CHAPA_WEBHOOK_SECRET` after Chapa merchant approval
- Telebirr variables only after its official merchant integration is verified
- Email/SMS provider variables only after providers are selected

`AUTH_SECRET` must be at least 32 characters. Never copy secrets into GitHub, chat, screenshots, or client-side code.

## MongoDB Atlas

Use a dedicated application database user with access only to the BALINA database. Prefer private networking or a narrowly controlled access list for production. A temporary `0.0.0.0/0` rule may make Vercel connectivity easy but is not a least-privilege production posture and must be replaced with an approved networking design.

Before production traffic:

1. Rotate any credential that has appeared in chat or logs.
2. Verify the URI locally with `node --env-file=.env.local scripts/db-check.mjs`.
3. Verify indexes and collections in a non-production database.
4. Run registration, seller application, product moderation, cart, order, and inventory persistence tests.
5. Confirm backups and restore procedures.

## Launch gates

Do not enable real payments until merchant onboarding, callback verification, reconciliation, and refund procedures are tested with provider-approved credentials. Do not seed or reset production data for a demonstration. Provision the first administrator through a controlled server-side procedure; never create public default credentials.

The application is not production-ready until Atlas connectivity, persistent image storage, deployment environment variables, authorization tests, and deployed acceptance tests pass.
