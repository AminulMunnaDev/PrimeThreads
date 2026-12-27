# PRIME THREADS — Backend & Database Architecture

## 1. Overview
The backend runs on **Next.js 15 Route Handlers** (`src/app/api/`) connected to **PostgreSQL** via the `pg` connection pool (`src/lib/db.ts`, `src/lib/admin-db.ts`), with HMAC-SHA256 signed session cookies for admin security (`src/lib/admin-auth.ts`).

---

## 2. Database Schema (`db/schema.sql`)

### 2.1 `products` Table
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | Auto-increment ID |
| `slug` | `TEXT NOT NULL UNIQUE` | URL-safe product identifier |
| `sort_order` | `INTEGER NOT NULL UNIQUE` | Display ordering (`0..N`) |
| `name`, `subtitle` | `TEXT NOT NULL` | Title & secondary tagline |
| `category` | `TEXT NOT NULL` | `Polos`, `Quarter-Zips`, `Shackets`, `Tees` |
| `price`, `original_price` | `INTEGER` | USD integer pricing |
| `color_name`, `color_hex` | `TEXT NOT NULL` | Swatch metadata |
| `image`, `gallery`, `sizes` | `TEXT` / `JSONB` | Primary image, gallery array, size array |
| `badge`, `fabric`, `description` | `TEXT` | Merchandising metadata |
| `featured`, `stock` | `BOOLEAN` / `INTEGER` | Featured drop flag & live stock count |
| `created_at` | `TIMESTAMPTZ` | Creation timestamp |

### 2.2 `orders` Table
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | Auto-increment ID |
| `order_code` | `TEXT NOT NULL UNIQUE` | Generated reference (e.g., `PT-XXXXX-1234`) |
| `customer_name`, `customer_email` | `TEXT NOT NULL` | Buyer contact info |
| `shipping_address`, `city` | `TEXT NOT NULL` | Delivery destination |
| `items` | `JSONB NOT NULL` | Line items (`slug`, `name`, `size`, `price`, `quantity`, `image`) |
| `subtotal`, `discount`, `shipping`, `total` | `INTEGER NOT NULL` | Order financial breakdown |
| `promo_code` | `TEXT` | Optional applied promo (e.g., `PRIME10`) |
| `status` | `TEXT NOT NULL` | `confirmed`, `processing`, `shipped`, `delivered`, `cancelled` |
| `created_at` | `TIMESTAMPTZ` | Order timestamp |

---

## 3. REST API Specification

### 3.1 Public Storefront APIs
| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/products` | `GET` | Returns `{ products, source }` from PostgreSQL (`"postgres"`) or local fallback (`"fallback"`). |
| `/api/orders` | `POST` | Validates checkout payload, calculates totals, generates `order_code`, persists to `orders`, and returns `{ ok, order_code, persisted, total }`. |

### 3.2 Protected Admin APIs (Require `pt_admin_session` Cookie)
| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/admin/auth` | `GET` | Checks current admin session status (`{ authenticated, email }`). |
| `/api/admin/auth` | `POST` | Validates `email` & `password` against `.env.local` and sets `HttpOnly` signed session cookie. |
| `/api/admin/auth` | `DELETE` | Clears `pt_admin_session` cookie (sign out). |
| `/api/admin/overview` | `GET` | Returns aggregated KPI stats, products list, orders list, low-stock items, and DB source status. |
| `/api/admin/orders` | `PATCH` | Updates `status` for a given `order_code`. |
| `/api/admin/products` | `POST` | Creates or updates (upserts) a product by `slug`. |
| `/api/admin/products` | `PATCH` | Inline updates for `stock`, `featured`, or `price` by `slug`. |
| `/api/admin/products` | `DELETE` | Deletes a product by `?slug=<slug>`. |

---

## 4. Security & Resilience
- **Connection Pooling:** Singleton `pg.Pool` cached on `globalThis.pgPool` with a `2000ms` connection timeout to prevent hot-reload pool exhaustion in Next.js dev mode.
- **Graceful Fallback:** If `DATABASE_URL` is unset or PostgreSQL is offline, reads fall back to `PRIME_PRODUCTS` and sample admin orders without crashing the UI.
- **Admin Session Security:** Tokens are formatted as `base64url(email|timestamp|hmac_sha256)` and verified using `crypto.timingSafeEqual` inside `HttpOnly`, `SameSite=Lax` cookies.

---

## 5. Environment Variables (`.env.local`)
```env
DATABASE_URL="postgresql://postgres:123@localhost:5432/prime_threads"
ADMIN_EMAIL="admin@primethreads.com"
ADMIN_PASSWORD="prime123"
ADMIN_SESSION_SECRET="prime-threads-local-session-secret-2026"
```
