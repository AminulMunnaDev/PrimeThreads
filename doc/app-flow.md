# PRIME THREADS — Application & User Flows

## 1. Storefront Discovery & Purchase Flow

```mermaid
flowchart TD
    A["User Lands on Storefront (/)"] --> B["SSR loads catalog via getProducts()"]
    B --> C{"Explore Hero Rack or Collection Grid"}
    C -->|"Hover / Click Rack"| D["InteractiveRackHero: Part garments & open Inspect View"]
    C -->|"Filter / Search / Sort"| E["SpotlightProductCard Grid (3D Tilt + Spotlight)"]
    D -->|"Select Size + Add"| F["GSAP Flying Animated Cart Shadow -> Navbar Bag"]
    E -->|"Quick Size + Add"| F
    E -->|"Quick View"| G["QuickViewModal (Gallery + Colorway Switcher)"]
    G -->|"Select Size + Add"| F
    F --> H["Update Cart State + localStorage + Pulse Ring + Toast"]
    H --> I["Open Slide-Over CartDrawer"]
    I --> J["Adjust Qty / Apply Promo (PRIME10) / Check $200 Free Shipping"]
    J --> K["Proceed to Express Checkout"]
    K --> L["POST /api/orders"]
    L --> M["PostgreSQL Insert (or Fallback Code Generation)"]
    M --> N["Order Confirmed Receipt + Clear Cart"]
```

---

## 2. Step-by-Step Shopper Journeys

### 2.1 Interactive Rack Inspection
1. Shopper lands on `/` and sees the **Main Logo**, **Three.js** woven textile backdrop, and **10 hanging cut-out garments** on the overhead chrome rail.
2. Hovering any garment parts neighboring clothes left/right and swings the focused piece to `rotateY(0deg)` with a floating caption.
3. Clicking a garment (or navigating with `←` / `→` and pressing `Enter`) dims the rack and opens the centered **Border Beam** inspect card.
4. Shopper steps through garments with `Prev / Next`, selects size (`S / M / L / XL`), and clicks **Add to Bag**.

### 2.2 Flying Shadow Add-to-Bag & Checkout
1. Clicking **Add** captures the source image coordinates and the navbar bag button coordinates.
2. GSAP animates a glowing orange-bordered ghost thumbnail along a curved arc to the Bag button.
3. On arrival, the Bag button bounces, fires an orange pulse ring, increments the badge, persists to `localStorage`, and shows a quick toast.
4. Inside `CartDrawer`, the free-shipping bar dynamically fills toward `$200`, `PRIME10` applies a 10% discount, and submitting the checkout form posts to `/api/orders` to produce an order confirmation reference (`PT-...`).

---

## 3. Admin Command Center Flow (`/admin`)

```mermaid
flowchart TD
    A["Operator visits /admin"] --> B{"Valid pt_admin_session Cookie?"}
    B -->|"No"| C["Admin Sign-In Gate"]
    C -->|"POST /api/admin/auth"| D{"Credentials Match .env.local?"}
    D -->|"No"| E["Show Error Message"]
    D -->|"Yes"| F["Set HttpOnly HMAC Cookie & Load Overview"]
    B -->|"Yes"| F
    F --> G["Priority 0: Executive KPIs (Revenue, Dispatch, Low Stock, Catalog)"]
    G --> H["Priority 1: Urgent Fulfillment (Mark Shipped) & Low Stock (+10 Stock)"]
    H --> I["Priority 2: Live Orders Ledger (Search, Filter, Status PATCH)"]
    I --> J["Priority 3: Product Catalog CRUD (Add/Edit Modal, Stock Stepper, Delete)"]
```

---

## 4. Database Fallback Flow
1. Every read (`getProducts()`, `getAdminOverview()`) attempts a PostgreSQL query via `getPool()` with a `2000ms` timeout.
2. If PostgreSQL is online and seeded, live rows are returned (`source: "postgres"`, badge shows **`PG Live`**).
3. If PostgreSQL is offline or unseeded, the app seamlessly serves the local TypeScript catalog (`PRIME_PRODUCTS`) and sample orders (`source: "fallback"`), keeping both storefront and admin UI fully interactive.
