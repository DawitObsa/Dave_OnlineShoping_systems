# Seller product workflow

Seller product endpoints:

- `GET /api/seller/products` — lists products scoped to the authenticated seller's approved store.
- `POST /api/seller/products` — creates a draft or submits a product for review.
- `PATCH /api/seller/products/:id` — updates only a product owned by the authenticated seller's approved store.

The server validates product identity, images, ETB prices, variants, stock, and fulfillment fields. It calculates no client-provided discount and never grants publication permission to sellers. New stock creates an inventory movement record.

Required configuration:

- `MONGODB_URI`
- `AUTH_SECRET`
- `IMAGE_STORAGE_BASE_URL`

The current form accepts a URL only after the server confirms it belongs to the configured storage base. A production upload adapter still needs to generate private, validated storage URLs; arbitrary public image URLs are rejected.

Product lifecycle: `draft` → `pending_review` → admin approval → `published`, or `rejected` with a reason.
