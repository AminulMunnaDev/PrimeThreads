# PRIME THREADS — Frontend Architecture

## 1. Overview
The frontend is built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, combining editorial 3D motion (**Three.js**, **GSAP + ScrollTrigger**, **Lenis**) with modern UI component patterns inspired by **Aceternity UI**, **Magic UI**, and **React Bits**.

---

## 2. Design System (60 / 30 / 10 Rule)
Defined in `src/app/globals.css` and `src/app/layout.tsx`:
- **60% Charcoal:** `--bg-charcoal: #141416`, `--bg-surface: #1b1b1f`, `--bg-elevated: #232329`
- **30% Crisp White:** `--ink-white: #f7f7f5`, `--surface-white: #ffffff`, `--ink-muted: #a1a1aa`
- **10% Signal Orange:** `--accent-orange: #ff5a1f`, `--accent-orange-glow: rgba(255, 90, 31, 0.38)`
- **Typography:**
  - Display: `Syne` (bold editorial headings)
  - Body: `Space Grotesk` (geometric modern sans)
  - Data / Specs / Prices: `JetBrains Mono`
- **Atmosphere & Depth:** Subtle fixed film-grain `.noise-overlay`, custom architectural scrollbar, and layered charcoal + signal-orange shadow tokens (`.shadow-charcoal-xl`, `.shadow-orange-glow`, `.shadow-cart-drawer`).

---

## 3. Component Architecture

### 3.1 Storefront Components (`src/components/`)
| Component | Responsibility |
| --- | --- |
| `SmoothScroll.tsx` | Initializes **Lenis** inertia scrolling, links `lenis.on("scroll", ScrollTrigger.update)`, drives `lenis.raf` from `gsap.ticker`, and exposes `window.__lenis` so modals/drawers pause background scroll cleanly. |
| `ThreeHeroCanvas.tsx` | Renders an interactive **Three.js** WebGL scene: undulating woven textile wireframe plane, rotating signal-orange `TorusKnotGeometry`, and 340 color-weighted fiber particles reacting smoothly to pointer parallax. |
| `InteractiveRackHero.tsx` | Showroom hanging rack with overhead chrome rail, 10 cut-out hanging garments (`SHEET_URL` + polygon `clip_path`), 3D parting hover (`rotateY(-74deg)` → `rotateY(0deg)`), floating hover caption, centered inspect stage with `Prev / Next` and keyboard controls, main logo (`mix-blend-screen`), and showroom backdrop. |
| `PrimeStorefront.tsx` | Master client coordinator: floating glassmorphic navbar with cart badge & pulse ring, kinetic orange marquee, category/search/sort filtering, **GSAP flying cart shadow animation**, floating add-to-bag toast, crisp-white newsletter banner, and footer. |
| `SpotlightProductCard.tsx` | **Aceternity-style 3D Tilt + Mouse-Tracking Spotlight Card** with dynamic directional drop-shadow, **Magic UI Border Beam** on featured drops, inline size selector (`S / M / L / XL`), Quick View trigger, and Add button. |
| `MagneticButton.tsx` | **GSAP elastic magnetic pull** cursor physics + **Magic UI Shimmer** light-sweep button (`orange`, `white`, `ghost` variants). |
| `BentoLookbook.tsx` | Responsive 12-column editorial **Bento Grid** pairing charcoal photography tiles with a crisp-white 30% contrast craftsmanship spec card. |
| `QuickViewModal.tsx` | GSAP-animated product modal with multi-angle thumbnail gallery, sibling colorway switcher, fabric GSM card, size selector, and Add to Bag trigger. |
| `CartDrawer.tsx` | Slide-over shopping bag with `.shadow-cart-drawer`, free express shipping progress bar (`$200` threshold), quantity stepper, `PRIME10` promo code (10% off), embedded checkout form, and order confirmation receipt. |

### 3.2 Admin Components (`src/components/admin/`)
| Component | Responsibility |
| --- | --- |
| `AdminDashboard.tsx` | Protected sign-in gate + responsive executive command center (persistent desktop sidebar, collapsible mobile drawer, priority-first KPI row, Urgent Fulfillment & Low-Stock Action Strip, searchable Orders Ledger, and full Product CRUD modal). |

---

## 4. Signature Animations
1. **Flying Animated Cart Shadow:** On clicking **Add**, `launchFlyToCartShadow()` spawns a fixed-position product thumbnail bordered in `#FF5A1F` with an intense charcoal + orange glow shadow, animates it along a 2-stage GSAP parabolic arc to the navbar bag button, then triggers a button bounce and `.cart-pulse` ring.
2. **Magic UI Border Beam & Shimmer:** Pure CSS conic-gradient rotating border (`.border-beam-wrap::before`) and diagonal light sweep (`.shimmer-btn::after`) for zero-JS overhead.
3. **Scroll Choreography:** GSAP `ScrollTrigger` staggers hero reveals and Bento Grid cards as they enter the viewport.
