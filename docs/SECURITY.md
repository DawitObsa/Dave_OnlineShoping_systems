# BALINA security boundary

The storefront currently uses sample catalog data and client-side cart state for UI development. It does not claim an order is paid, does not perform privileged operations, and does not persist customer or seller records.

Before production:

- Authenticate every customer, seller, and administrator session on the server.
- Enforce seller ownership in every server-side query and mutation.
- Validate request bodies with Zod and recalculate prices, commissions, and stock on the server.
- Use atomic inventory updates or database transactions when creating orders.
- Keep payment initiation, provider verification, callbacks, and webhook secrets server-side.
- Make payment callbacks idempotent and store provider references and status transitions.
- Validate file type, size, dimensions, and storage destination for uploaded images.
- Add rate limits to login, seller application, checkout, payment, and webhook endpoints.
- Record administrative and financial actions in append-only audit records.
- Configure secure cookies, CSRF protections where applicable, security headers, backups, monitoring, and secret rotation.
