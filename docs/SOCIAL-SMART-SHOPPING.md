# Social and Smart Shopping Architecture

The next BALINA feature family is organized around real marketplace data and server-side ownership checks.

## Current milestone

This milestone adds the domain boundary for:

- Style community posts, reactions, and one-vote-per-user outfit voting.
- Swipe discovery interactions.
- Shopping rooms with owner/editor/viewer roles.
- Approved deal campaigns with real start/end windows and inventory limits.
- Private or link-shared budget plans.

Mongoose indexes enforce the most important uniqueness rules, including one reaction and one outfit vote per user. `src/server/authorization.ts` centralizes room permission checks and campaign time validation.

## Required next implementation work

These models are intentionally not exposed as public APIs until authentication and database-backed sessions are connected. The next feature milestone should add authenticated route handlers with:

- User/session checks before every protected mutation.
- Ownership checks for posts, rooms, plans, and discovery interactions.
- Pagination and safe image-upload validation.
- Atomic vote, inventory, and deal-redemption operations.
- Moderation audit records and report handling.

The current application does not claim these workflows are production-ready or persistent until those API layers are implemented and tested.
