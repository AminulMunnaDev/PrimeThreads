# PRIME THREADS — Product Requirements Document (PRD)

## 1. Product Vision
**Prime Threads** is a modern, architectural menswear e-commerce platform built to deliver a tactile, luxury showroom experience on the web alongside a priority-first operational admin command center.

The brand identity strictly follows a **60 / 30 / 10 visual ratio**:
- **60% Charcoal** (`#141416`, `#1B1B1F`, `#232329`): Deep matte architectural canvas, surfaces, drawers, and navigation.
- **30% Crisp White / Alabaster** (`#F7F7F5`, `#FFFFFF`): Editorial contrast cards, typography hierarchy, and primary KPI highlights.
- **10% Signal Orange** (`#FF5A1F`): High-intent actions (Add to Bag, Checkout, active filters, progress bars, 3D accents, and urgent admin alerts).

---

## 2. Target Users
1. **Shoppers (Storefront — `/`):** Style-conscious customers browsing limited-run seasonal capsules (Contrast Camp Polos, Contrast Shackets, Merino-Blend Cable Quarter-Zips, and Heavyweight Archive Tees).
2. **Store Operators / Admins (Command Center — `/admin`):** Brand owners and fulfillment managers monitoring revenue, shipping pending orders, resolving low-stock risks, and managing the product catalog.

---

## 3. Core Functional Requirements

### 3.1 Public Storefront (`/`)
| Feature | Requirement |
| --- | --- |
| **Interactive Hanging Garment Rack Hero** | 10 cut-out garments suspended on a metallic chrome rail in 3D perspective (`rotateY(-74deg)`). Hovering parts neighboring garments and rotates the active piece forward (`rotateY(0deg)`). Clicking zooms into an inspect overlay with `Prev / Next` arrows, keyboard navigation (`←`, `→`, `Enter`, `Esc`), size selector, and Add to Bag. |
| **3D Ambient Backdrop** | Real-time Three.js woven textile wireframe, rotating signal-orange torus knot, and 340 floating fiber particles layered over a showroom backdrop. |
| **Product Catalog & Filtering** | Full product grid mapped to real photography (`public/asset/`) with category pills (`All`, `Polos`, `Quarter-Zips`, `Shackets`, `Tees`), live text search, and sort (`Featured`, `Price: Low to High`, `Price: High to Low`). |
| **Quick-View Modal** | Multi-image gallery, sibling colorway switcher, fabric GSM specs, stock indicator, and size selector (`S / M / L / XL`). |
| **Animated Cart & Checkout** | Flying animated shadow clone from product to navbar bag button; persistent `localStorage` cart; slide-over Cart Drawer with ambient shadow; free express shipping progress bar (`$200` threshold); promo code (`PRIME10` for 10% off); embedded checkout submitting to `/api/orders`. |
| **Editorial Lookbook & Newsletter** | Bento Grid lookbook highlighting key categories and fabric specs, plus a crisp-white Private Drop Access signup banner. |

### 3.2 Admin Command Center (`/admin`)
| Feature | Requirement |
| --- | --- |
| **Protected Authentication** | Email/password login backed by HMAC-SHA256 signed `HttpOnly` cookies (`pt_admin_session`) using `.env.local` credentials. |
| **Priority-First Executive Hierarchy** | Surface the most critical metrics and actions first: Total Revenue, Needs Dispatch count, Low Stock SKUs (`≤ 12`), and Active Catalog count. |
| **Urgent Fulfillment & Restock Strip** | Immediate one-click **`Mark Shipped`** on pending orders and one-click **`+10 Stock`** on low-stock SKUs. |
| **Orders Ledger** | Searchable, filterable order table with inline status updates (`confirmed`, `processing`, `shipped`, `delivered`, `cancelled`). |
| **Product Catalog CRUD** | Create, edit, and delete products; inline stock stepper (`-` / `+`); Featured drop toggle; built-in image picker for `public/asset/`. |

---

## 4. Non-Functional Requirements
- **Performance:** 60fps smooth inertia scrolling (Lenis synced to GSAP ticker) and WebGL pixel ratio capped at `2` with full GPU resource disposal on unmount.
- **Responsiveness:** Mobile-first responsive layouts across storefront and `/admin` (persistent desktop sidebar + collapsible mobile drawer, generous margins and padding).
- **Resilience:** Automatic graceful fallback to local catalog/sample data if PostgreSQL is temporarily unreachable, ensuring zero downtime.
- **Security:** Constant-time signature verification (`crypto.timingSafeEqual`), `HttpOnly` cookies, and server-side validation on all write endpoints.
