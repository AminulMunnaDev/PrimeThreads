# PRIME THREADS — Technology Stack

## 1. Core Framework & Runtime
| Technology | Version | Purpose |
| --- | --- | --- |
| **Next.js (App Router)** | `^15.3.0` | Full-stack React framework, SSR (`force-dynamic`), and REST API Route Handlers |
| **React & React DOM** | `^19.0.0` | Component rendering, hooks, and interactive client state |
| **TypeScript** | `^5.8.0` | End-to-end static type safety across UI, catalog models, and API payloads |
| **Node.js** | `22+` | Server runtime, native `crypto` HMAC signing, and `db/init.mjs` scripting |

---

## 2. Styling, Design System & UI Patterns
| Technology | Version | Purpose |
| --- | --- | --- |
| **Tailwind CSS** | `^4.x` (`@tailwindcss/postcss`) | Utility-first styling, responsive grid/spacing, and custom theme tokens |
| **clsx + tailwind-merge** | Latest | Conflict-free conditional class composition (`cn()` in `src/lib/utils.ts`) |
| **Lucide React** | Latest | Crisp minimalist icon set for storefront and admin controls |
| **Google Fonts** | CDN | `Syne` (display), `Space Grotesk` (UI sans), `JetBrains Mono` (pricing/specs) |
| **Modern GitHub UI Patterns** | Custom | Aceternity 3D Tilt & Spotlight Cards, Floating Glass Navbar, Bento Grid, Magic UI Border Beam & Shimmer Buttons, Magnetic Cursor Buttons |
| **Astryx CLI** | `0.7.36` (Global) | Optional design-system scaffolding workflow (`astryx build`, `astryx template`) |

---

## 3. Motion, Smooth Scroll & 3D Graphics
| Technology | Version | Purpose |
| --- | --- | --- |
| **GSAP + ScrollTrigger** | Latest | Hero entrance choreography, ScrollTrigger Bento reveals, magnetic button physics, modal/drawer transitions, and the flying animated cart shadow arc |
| **Lenis** | Latest | Smooth inertia scrolling synchronized directly to `gsap.ticker` and `ScrollTrigger.update` |
| **Three.js + `@types/three`** | Latest | WebGL interactive hero canvas (procedural woven textile wireframe, rotating signal-orange torus knot, and 340 floating fiber particles with mouse parallax) |

---

## 4. Backend, Database & Auth
| Technology | Version | Purpose |
| --- | --- | --- |
| **PostgreSQL** | `17-alpine` (Docker / Local) | Relational persistence for `products` and `orders` (`JSONB` galleries, sizes, line items) |
| **node-postgres (`pg`)** | `^8.14.1` | Parameterized SQL queries and singleton connection pooling |
| **Node `crypto` (HMAC-SHA256)** | Built-in | Tamper-proof signed `HttpOnly` admin session cookies (`pt_admin_session`) with constant-time verification |

---

## 5. Why This Stack?
- **Visual Impact Without Bloat:** Combining Three.js, GSAP, and Lenis with CSS-driven Magic UI effects keeps interaction silky at 60fps while maintaining a compact Next.js bundle.
- **Zero-Friction Full Stack:** Next.js Route Handlers + direct `pg` SQL queries eliminate heavy ORM overhead and provide instant, predictable PostgreSQL queries with clean fallback resilience.
- **Strict 60 / 30 / 10 Consistency:** Centralized CSS tokens in `globals.css` ensure the storefront and `/admin` share one cohesive charcoal, white, and signal-orange brand language.
