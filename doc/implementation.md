# PRIME THREADS — Implementation Guide

## 1. Project Structure
```text
d:\Projects\Prime Threads\
├── .env.local                        # Database URL & Admin credentials
├── docker-compose.yml                # Optional local PostgreSQL container
├── next.config.ts                    # Next.js configuration
├── postcss.config.mjs                # Tailwind CSS v4 PostCSS plugin
├── db/
│   ├── schema.sql                    # PostgreSQL products & orders DDL
│   └── init.mjs                      # Auto-env-loading schema & catalog seeder
├── doc/                              # Project documentation (6 files)
│   ├── prd.md
│   ├── frontend.md
│   ├── backend.md
│   ├── implementation.md
│   ├── app-flow.md
│   └── tech-stack.md
├── public/asset/                     # Brand logo & real product photography
└── src/
    ├── app/
    │   ├── layout.tsx                # Root layout, fonts, dark charcoal base
    │   ├── globals.css               # 60/30/10 tokens, beam/shimmer/shadow CSS
    │   ├── page.tsx                  # SSR storefront entry (loads DB/fallback)
    │   ├── admin/page.tsx            # SSR protected admin dashboard entry
    │   └── api/
    │       ├── products/route.ts
    │       ├── orders/route.ts
    │       └── admin/
    │           ├── auth/route.ts
    │           ├── overview/route.ts
    │           ├── orders/route.ts
    │           └── products/route.ts
    ├── components/
    │   ├── SmoothScroll.tsx          # Lenis + GSAP ticker sync
    │   ├── ThreeHeroCanvas.tsx       # Three.js interactive 3D backdrop
    │   ├── InteractiveRackHero.tsx   # Hanging garment rack + inspect overlay
    │   ├── PrimeStorefront.tsx       # Storefront layout, filters, flying cart
    │   ├── SpotlightProductCard.tsx  # 3D tilt + spotlight + border beam card
    │   ├── MagneticButton.tsx        # GSAP magnetic elastic button
    │   ├── BentoLookbook.tsx         # Editorial 60/30/10 Bento Grid
    │   ├── QuickViewModal.tsx        # Multi-image gallery & colorway switcher
    │   ├── CartDrawer.tsx            # Slide-over bag, promo, checkout flow
    │   └── admin/
    │       └── AdminDashboard.tsx    # Priority-first responsive admin UI
    └── lib/
        ├── utils.ts                  # cn() helper & USD currency formatter
        ├── products.ts               # Product types & 14-item fallback catalog
        ├── db.ts                     # PostgreSQL pool, getProducts, createOrder
        ├── admin-auth.ts             # HMAC-SHA256 cookie auth helpers
        └── admin-db.ts               # Admin overview, order & product mutations
```

---

## 2. Local Setup & Running

### Step 1: Install Dependencies
```powershell
npm install
```

### Step 2: Configure Environment (`.env.local`)
Ensure `.env.local` contains your PostgreSQL connection string and admin credentials:
```env
DATABASE_URL="postgresql://postgres:123@localhost:5432/prime_threads"
ADMIN_EMAIL="admin@primethreads.com"
ADMIN_PASSWORD="prime123"
ADMIN_SESSION_SECRET="prime-threads-local-session-secret-2026"
```

### Step 3: Initialize & Seed PostgreSQL
Make sure your `prime_threads` database exists in PostgreSQL, then run:
```powershell
npm run db:init
```
> `db/init.mjs` automatically reads `.env.local`, executes `db/schema.sql`, and upserts all 14 Prime Threads products cleanly.

### Step 4: Start Development Server
```powershell
npm run dev
```
- **Storefront:** `http://localhost:3000`
- **Admin Panel:** `http://localhost:3000/admin` (Default login: `admin@primethreads.com` / `prime123`)

---

## 3. Production Build & Verification
```powershell
npm run build
npm run start
```
All routes (`/`, `/admin`, `/api/products`, `/api/orders`, `/api/admin/*`) are type-checked and built cleanly with Next.js 15.

---

## 4. Extending the Platform
- **Adding New Product Assets:** Drop new `.jpg` / `.webp` files into `public/asset/` and reference them via `/asset/<filename>` in the Admin Panel Product Editor (`ASSET_CHOICES` in `AdminDashboard.tsx`) or directly in `db/init.mjs`.
- **Adding Payment Gateways:** Replace the direct order submission inside `CartDrawer.tsx` (`handleCheckout`) with a Stripe Checkout / SSLCommerz session creation step before calling `createOrder()`.
- **Using Astryx UI:** `@astryxdesign/cli` is installed globally; you can scaffold new pages using `astryx build "<idea>"` and `astryx template <name> <path>` when adding `@astryxdesign/core`.
