"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Check,
  Database,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Product, ProductCategory } from "@/lib/products";
import { cn } from "@/lib/utils";
import SmoothScroll from "./SmoothScroll";
import InteractiveRackHero from "./InteractiveRackHero";
import MagneticButton from "./MagneticButton";
import SpotlightProductCard from "./SpotlightProductCard";
import QuickViewModal from "./QuickViewModal";
import CartDrawer, { type CartItem } from "./CartDrawer";
import BentoLookbook from "./BentoLookbook";

interface PrimeStorefrontProps {
  products: Product[];
  source: "postgres" | "fallback";
}

const CATEGORIES: ProductCategory[] = [
  "All",
  "Polos",
  "Quarter-Zips",
  "Shackets",
  "Tees",
];

type SortMode = "featured" | "price-asc" | "price-desc";

const CART_STORAGE_KEY = "prime_threads_cart_v1";

export default function PrimeStorefront({
  products,
  source,
}: PrimeStorefrontProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cartBtnRef = useRef<HTMLButtonElement>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>("All");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [toast, setToast] = useState<{
    name: string;
    size: string;
    image: string;
  } | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Hydrate cart from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // GSAP Hero & Scroll Choreography
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".bento-card", {
        y: 40,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".bento-grid",
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (activeCategory !== "All") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.color_name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      );
    }
    if (sortMode === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortMode === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort((a, b) => a.sort_order - b.sort_order);
    }
    return list;
  }, [products, activeCategory, searchQuery, sortMode]);

  // Flying animated shadow clone from product to Cart button
  const launchFlyToCartShadow = useCallback(
    (imageSrc: string, sourceEl: HTMLElement | null) => {
      const targetEl = cartBtnRef.current;
      if (!targetEl) return;

      const targetRect = targetEl.getBoundingClientRect();
      const startRect = sourceEl
        ? sourceEl.getBoundingClientRect()
        : {
            left: window.innerWidth / 2 - 40,
            top: window.innerHeight / 2 - 40,
            width: 80,
            height: 96,
          };

      const ghost = document.createElement("div");
      ghost.style.position = "fixed";
      ghost.style.left = `${startRect.left}px`;
      ghost.style.top = `${startRect.top}px`;
      ghost.style.width = `${Math.min(startRect.width, 130)}px`;
      ghost.style.height = `${Math.min(startRect.height, 156)}px`;
      ghost.style.borderRadius = "18px";
      ghost.style.overflow = "hidden";
      ghost.style.zIndex = "9999";
      ghost.style.pointerEvents = "none";
      ghost.style.border = "2px solid #FF5A1F";
      ghost.style.boxShadow =
        "0 24px 48px rgba(0,0,0,0.85), 0 0 36px rgba(255,90,31,0.75)";
      ghost.style.background = `#141416 url("${imageSrc}") center/cover no-repeat`;
      document.body.appendChild(ghost);

      const dx =
        targetRect.left +
        targetRect.width / 2 -
        (startRect.left + Math.min(startRect.width, 130) / 2);
      const dy =
        targetRect.top +
        targetRect.height / 2 -
        (startRect.top + Math.min(startRect.height, 156) / 2);

      const tl = gsap.timeline({
        onComplete: () => {
          ghost.remove();
          setCartPulse(true);
          gsap.fromTo(
            targetEl,
            { scale: 1 },
            {
              scale: 1.18,
              duration: 0.16,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
            }
          );
          window.setTimeout(() => setCartPulse(false), 680);
        },
      });

      tl.to(ghost, {
        x: dx * 0.48,
        y: dy * 0.35 - 55,
        scale: 0.65,
        rotation: -8,
        duration: 0.3,
        ease: "power2.out",
      }).to(ghost, {
        x: dx,
        y: dy,
        scale: 0.18,
        rotation: 12,
        opacity: 0.25,
        duration: 0.34,
        ease: "power3.in",
      });
    },
    []
  );

  const handleAddToCart = useCallback(
    (product: Product, size: string, sourceEl: HTMLElement | null) => {
      launchFlyToCartShadow(product.image, sourceEl);

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.slug === product.slug && item.size === size
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + 1,
          };
          return updated;
        }
        return [
          ...prev,
          {
            slug: product.slug,
            name: product.name,
            subtitle: product.subtitle,
            price: product.price,
            size,
            color_name: product.color_name,
            image: product.image,
            quantity: 1,
          },
        ];
      });

      setToast({ name: product.name, size, image: product.image });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
    },
    [launchFlyToCartShadow]
  );

  const handleUpdateQty = useCallback(
    (slug: string, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.slug === slug && item.size === size
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemove = useCallback((slug: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.slug === slug && item.size === size))
    );
  }, []);

  const handleClear = useCallback(() => {
    setCart([]);
  }, []);

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#141416] text-[#F7F7F5]">
      <SmoothScroll />

      {/* Floating Glassmorphic Navbar (Aceternity Floating Nav style) */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
        <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/12 bg-[#141416]/78 px-4 py-2.5 backdrop-blur-xl shadow-[0_18px_46px_-14px_rgba(0,0,0,0.85)] sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2.5"
            aria-label="Prime Threads Home"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF5A1F] shadow-[0_0_14px_#FF5A1F]" />
            <img
              src="/asset/main%20logo.jpg"
              alt="PRIME THREADS"
              className="h-9 w-32 object-cover object-center mix-blend-screen sm:h-10 sm:w-36"
            />
          </a>

          <div className="hidden items-center gap-7 text-xs font-medium uppercase tracking-[0.16em] text-zinc-300 md:flex">
            <a
              href="#collection"
              className="transition-colors hover:text-white"
            >
              Collection
            </a>
            <a href="#lookbook" className="transition-colors hover:text-white">
              Lookbook
            </a>
            <a href="/track" className="transition-colors hover:text-white">
              Track Order
            </a>
            <a
              href="#newsletter"
              className="transition-colors hover:text-white"
            >
              Drop List
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              title={
                source === "postgres"
                  ? "Connected to PostgreSQL"
                  : "Local Catalog Mode"
              }
              className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 sm:inline-flex"
            >
              <Database className="h-3 w-3 text-[#FF5A1F]" />
              {source === "postgres" ? "PG Live" : "Drop '26"}
            </span>

            <button
              ref={cartBtnRef}
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-2 rounded-full bg-[#F7F7F5] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#141416] transition-all hover:bg-white shadow-[0_10px_28px_-8px_rgba(255,90,31,0.45)] cursor-pointer"
            >
              {cartPulse && (
                <span className="cart-pulse pointer-events-none absolute inset-0 rounded-full" />
              )}
              <ShoppingBag className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>Bag</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF5A1F] px-1.5 font-mono text-[10px] font-bold text-white">
                {totalBagCount}
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* INTERACTIVE HANGING GARMENT RACK HERO — Three.js + 60/30/10 + Real Assets */}
      <InteractiveRackHero
        products={products}
        onQuickView={setQuickViewProduct}
        onAddToCart={handleAddToCart}
      />

      {/* KINETIC MARQUEE STRIP — 10% Signal Orange Accent */}
      <div className="relative z-10 overflow-hidden border-y border-white/10 bg-[#FF5A1F] py-3 text-white">
        <div className="animate-marquee flex items-center gap-8 font-mono text-xs font-semibold uppercase tracking-[0.22em]">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-8 whitespace-nowrap">
              <span>PRIME THREADS</span>
              <span>&bull;</span>
              <span>WINTER &apos;26 DROP</span>
              <span>&bull;</span>
              <span>420 GSM CONTRAST SHACKETS</span>
              <span>&bull;</span>
              <span>FREE EXPRESS SHIPPING $200+</span>
              <span>&bull;</span>
              <span>CODE: PRIME10</span>
              <span>&bull;</span>
            </div>
          ))}
        </div>
      </div>

      {/* COLLECTION GRID */}
      <section
        id="collection"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF5A1F]">
              01 / The Collection
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Signature Pieces.
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shacket, ivory, knit..."
                className="w-56 rounded-full border border-white/12 bg-[#1B1B20] py-2 pl-9 pr-8 text-xs text-white placeholder-zinc-500 focus:border-[#FF5A1F] focus:outline-none sm:w-64"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#1B1B20] px-3.5 py-2 text-xs text-zinc-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort products"
                className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-[#1B1B20]">
                  Featured
                </option>
                <option value="price-asc" className="bg-[#1B1B20]">
                  Price: Low to High
                </option>
                <option value="price-desc" className="bg-[#1B1B20]">
                  Price: High to Low
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-full px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-all cursor-pointer",
                  active
                    ? "bg-[#FF5A1F] text-white shadow-orange-glow"
                    : "border border-white/12 bg-[#1B1B20] text-zinc-300 hover:border-white/35 hover:text-white"
                )}
              >
                {cat}
              </button>
            );
          })}
          <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            Showing {filteredProducts.length} of {products.length} pieces
          </span>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-white/10 bg-[#1A1A1F] py-16 text-center">
            <p className="text-base font-medium text-white">
              No pieces match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
              }}
              className="mt-4 rounded-full bg-[#FF5A1F] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <SpotlightProductCard
                key={product.slug}
                product={product}
                onQuickView={setQuickViewProduct}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* EDITORIAL BENTO LOOKBOOK */}
      <BentoLookbook onSelectCategory={setActiveCategory} />

      {/* CRISP WHITE 30% CONTRAST NEWSLETTER / PRIVATE ACCESS SECTION */}
      <section
        id="newsletter"
        className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="relative overflow-hidden rounded-3xl bg-[#F7F7F5] px-6 py-12 text-[#141416] sm:px-12 sm:py-16 shadow-[0_28px_70px_-16px_rgba(0,0,0,0.8)]">
          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-[#141416] px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                Private Drop Access
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#141416] sm:text-5xl">
                First Access to Limited Runs.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-600">
                Join the Prime Threads archive list for 24-hour early access to
                upcoming winter capsules and an instant 10% welcome privilege
                with code <strong className="font-mono text-[#141416]">PRIME10</strong>.
              </p>
            </div>

            <div className="lg:col-span-5">
              {newsletterSubscribed ? (
                <div className="flex items-center gap-3 rounded-2xl border border-[#141416]/15 bg-white p-5 shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF5A1F] text-white">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#141416]">
                      You&apos;re on the Private List
                    </p>
                    <p className="font-mono text-xs text-zinc-500">
                      Use code PRIME10 at checkout
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.trim()) setNewsletterSubscribed(true);
                  }}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    required
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 rounded-full border border-black/15 bg-white px-5 py-3.5 text-sm text-[#141416] placeholder-zinc-400 focus:border-[#FF5A1F] focus:outline-none"
                  />
                  <MagneticButton variant="orange" type="submit">
                    Join List
                  </MagneticButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL CHARCOAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#101012]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF5A1F]" />
              <img
                src="/asset/main%20logo.jpg"
                alt="PRIME THREADS"
                className="h-11 w-40 object-cover object-center mix-blend-screen"
              />
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-zinc-400">
              Architectural menswear engineered in limited seasonal capsules.
              Crafted with heavyweight brushed twill, combed merino-blend
              cable knits, and obsessive attention to silhouette.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
              Shop
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-zinc-400">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat);
                      document
                        .getElementById("collection")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="transition-colors hover:text-[#FF5A1F] cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
              Client Concierge
            </h4>
            <p className="mt-3 text-xs text-zinc-400">
              Instagram: @Prime_Threads_BD &bull; prime-threads.com
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              Worldwide Express Dispatch &bull; 30-Day Returns
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="/track"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#FF5A1F] hover:text-white"
              >
                Track Order &rarr;
              </a>
              <a
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#FF5A1F] hover:text-white"
              >
                Admin Panel &rarr;
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/8 py-5 text-center font-mono text-[11px] text-zinc-500">
          &copy; {new Date().getFullYear()} PRIME THREADS ATELIER. ALL RIGHTS
          RESERVED.
        </div>
      </footer>

      {/* ADD-TO-BAG FLOATING TOAST WITH ANIMATED SHADOW */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3.5 rounded-2xl border border-[#FF5A1F]/40 bg-[#18181D]/95 p-3 pr-4 backdrop-blur-xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9),0_0_32px_-8px_rgba(255,90,31,0.45)]">
          <img
            src={toast.image}
            alt={toast.name}
            className="h-12 w-10 rounded-lg object-cover"
          />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF5A1F]">
              Added to Bag
            </p>
            <p className="text-xs font-semibold text-white">
              {toast.name}{" "}
              <span className="font-mono text-zinc-400">({toast.size})</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="ml-2 rounded-full bg-[#F7F7F5] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#141416] hover:bg-white cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      {/* QUICK VIEW MODAL */}
      <QuickViewModal
        product={quickViewProduct}
        allProducts={products}
        onClose={() => setQuickViewProduct(null)}
        onSelectProduct={setQuickViewProduct}
        onAddToCart={handleAddToCart}
      />

      {/* SLIDE-OVER CART DRAWER & CHECKOUT */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClear={handleClear}
      />
    </div>
  );
}
