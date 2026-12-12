# BALINA authentication

The first authentication slice provides server-side registration, login, logout, and session inspection through Next.js Route Handlers:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Passwords are hashed with Node's `scrypt`, and sessions are signed with `jose` and stored in an HTTP-only, SameSite cookie. Public registration always creates a `customer` role; it cannot grant seller or admin access.

Required configuration:

- `MONGODB_URI` — protected MongoDB connection string.
- `AUTH_SECRET` — at least 32 random characters, never exposed to the browser.

Email verification, password reset, SMS verification, rate limiting, and admin/seller role workflows remain required before production launch. The routes intentionally return `DATABASE_UNCONFIGURED` when MongoDB is unavailable rather than pretending registration or login succeeded.
