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
    <div ref={rootRef} className="relative min-h-screen bg-[#141415] text-[#EDEDED]">
      <SmoothScroll />

      {/* Quiet Sticky Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#EDEDED]/8 bg-[#141415]/88 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5"
            aria-label="Prime Threads Home"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF5A1F]" />
            <img
              src="/asset/main%20logo.jpg"
              alt="PRIME THREADS"
              className="h-8 w-28 object-cover object-center mix-blend-screen sm:h-9 sm:w-32"
            />
          </a>

          <div className="hidden items-center gap-7 text-sm font-normal text-[#A1A1A6] md:flex">
            <a
              href="#collection"
              className="transition-colors duration-150 hover:text-[#EDEDED]"
            >
              Collection
            </a>
            <a
              href="#lookbook"
              className="transition-colors duration-150 hover:text-[#EDEDED]"
            >
              Lookbook
            </a>
            <a
              href="/track"
              className="transition-colors duration-150 hover:text-[#EDEDED]"
            >
              Track order
            </a>
            <a
              href="#newsletter"
              className="transition-colors duration-150 hover:text-[#EDEDED]"
            >
              Drop list
            </a>
          </div>

          <div className="flex items-center gap-3">
            <span
              title={
                source === "postgres"
                  ? "Connected to PostgreSQL"
                  : "Local Catalog Mode"
              }
              className="hidden items-center gap-1.5 font-mono text-xs text-[#85858B] sm:inline-flex"
            >
              <Database className="h-3.5 w-3.5 text-[#85858B]" strokeWidth={1.5} />
              {source === "postgres" ? "PG live" : "Drop 26"}
            </span>

            <button
              ref={cartBtnRef}
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex h-9 items-center gap-2 rounded-lg bg-[#EDEDED] px-3.5 text-sm font-medium text-[#141415] transition-colors duration-150 hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
            >
              {cartPulse && (
                <span className="cart-pulse pointer-events-none absolute inset-0 rounded-lg" />
              )}
              <ShoppingBag className="h-4 w-4 text-[#141415]" strokeWidth={1.5} />
              <span>Bag</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-md bg-[#FF5A1F] px-1.5 font-mono text-xs font-medium text-white tabular-nums">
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

      {/* KINETIC MARQUEE STRIP */}
      <div className="relative z-10 overflow-hidden border-y border-[#EDEDED]/8 bg-[#19191B] py-3 text-[#A1A1A6]">
        <div className="animate-marquee flex items-center gap-8 font-mono text-xs">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-8 whitespace-nowrap">
              <span className="text-[#EDEDED]">Prime Threads</span>
              <span>&bull;</span>
              <span>Winter 26 drop</span>
              <span>&bull;</span>
              <span>420 GSM contrast shackets</span>
              <span>&bull;</span>
              <span>Free express shipping over $200</span>
              <span>&bull;</span>
              <span className="text-[#FF5A1F]">Code PRIME10</span>
              <span>&bull;</span>
            </div>
          ))}
        </div>
      </div>

      {/* COLLECTION GRID */}
      <section
        id="collection"
        className="mx-auto max-w-7xl px-6 py-24 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs text-[#85858B]">
              01 / Collection
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-medium tracking-[-0.02em] text-[#EDEDED] sm:text-4xl">
              Signature pieces
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85858B]"
                strokeWidth={1.5}
              />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="h-9 w-52 rounded-lg border border-[#EDEDED]/10 bg-[#19191B] pl-9 pr-8 text-sm text-[#EDEDED] placeholder-[#85858B] transition-colors duration-150 focus:border-[#FF5A1F] focus:outline-none sm:w-60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#85858B] hover:text-[#EDEDED] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}
            </div>

            <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#EDEDED]/10 bg-[#19191B] px-3 text-sm text-[#A1A1A6]">
              <SlidersHorizontal className="h-4 w-4 text-[#85858B]" strokeWidth={1.5} />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort products"
                className="bg-transparent text-sm text-[#EDEDED] focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-[#19191B]">
                  Featured
                </option>
                <option value="price-asc" className="bg-[#19191B]">
                  Price: low to high
                </option>
                <option value="price-desc" className="bg-[#19191B]">
                  Price: high to low
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer",
                  active
                    ? "bg-[#EDEDED] text-[#141415]"
                    : "border border-[#EDEDED]/10 bg-[#19191B] text-[#A1A1A6] hover:border-[#EDEDED]/20 hover:text-[#EDEDED]"
                )}
              >
                {cat}
              </button>
            );
          })}
          <span className="ml-auto font-mono text-xs text-[#85858B] tabular-nums">
            {filteredProducts.length} of {products.length} pieces
          </span>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#EDEDED]/8 bg-[#19191B] py-16 text-center">
            <p className="text-sm font-medium text-[#EDEDED]">
              No pieces match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
              }}
              className="mt-4 h-9 rounded-lg bg-[#FF5A1F] px-4 text-sm font-medium text-white cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

      {/* EDITORIAL LOOKBOOK */}
      <BentoLookbook onSelectCategory={setActiveCategory} />

      {/* CRISP ALABASTER 30% CONTRAST DROP ACCESS SECTION */}
      <section
        id="newsletter"
        className="mx-auto max-w-7xl px-6 pb-24 lg:px-8"
      >
        <div className="rounded-2xl bg-[#F4F4F2] px-6 py-12 text-[#171717] sm:px-12 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-mono text-xs text-[#525252]">
                Private drop list
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-medium tracking-[-0.02em] text-[#171717] sm:text-4xl">
                Early access to limited runs
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#525252]">
                Receive 24-hour early access to upcoming winter capsules and 10%
                off your first order with code{" "}
                <span className="font-mono font-medium text-[#171717]">
                  PRIME10
                </span>
                .
              </p>
            </div>

            <div className="lg:col-span-5">
              {newsletterSubscribed ? (
                <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-white p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#171717] text-white">
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#171717]">
                      Added to the drop list
                    </p>
                    <p className="font-mono text-xs text-[#525252]">
                      Code PRIME10 active at checkout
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
                    placeholder="Email address"
                    className="h-11 flex-1 rounded-lg border border-black/15 bg-white px-4 text-sm text-[#171717] placeholder-[#737373] focus:border-[#FF5A1F] focus:outline-none"
                  />
                  <MagneticButton variant="orange" type="submit">
                    Join list
                  </MagneticButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* QUIET ARCHITECTURAL FOOTER */}
      <footer className="border-t border-[#EDEDED]/8 bg-[#0F0F10]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF5A1F]" />
              <img
                src="/asset/main%20logo.jpg"
                alt="PRIME THREADS"
                className="h-10 w-36 object-cover object-center mix-blend-screen"
              />
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#85858B]">
              Heavyweight menswear crafted in limited seasonal capsules with
              brushed cotton twill and combed merino-blend cable knits.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-medium text-[#EDEDED]">Shop</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#85858B]">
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
                    className="transition-colors duration-150 hover:text-[#EDEDED] cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-medium text-[#EDEDED]">Client care</h4>
            <p className="mt-3 text-xs text-[#85858B]">
              Instagram: @Prime_Threads_BD &bull; prime-threads.com
            </p>
            <p className="mt-1.5 text-xs text-[#85858B]">
              Express dispatch &bull; 30-day returns
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="/track"
                className="inline-flex h-8 items-center rounded-lg border border-[#EDEDED]/10 bg-[#19191B] px-3 text-xs text-[#A1A1A6] transition-colors duration-150 hover:border-[#EDEDED]/25 hover:text-[#EDEDED]"
              >
                Track order
              </a>
              <a
                href="/admin"
                className="inline-flex h-8 items-center rounded-lg border border-[#EDEDED]/10 bg-[#19191B] px-3 text-xs text-[#A1A1A6] transition-colors duration-150 hover:border-[#EDEDED]/25 hover:text-[#EDEDED]"
              >
                Admin
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EDEDED]/8 py-5 text-center font-mono text-xs text-[#85858B]">
          &copy; {new Date().getFullYear()} Prime Threads
        </div>
      </footer>

      {/* ADD-TO-BAG FLOATING TOAST */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-xl border border-[#EDEDED]/12 bg-[#19191B]/95 p-3 pr-4 backdrop-blur-md shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)]">
          <img
            src={toast.image}
            alt={toast.name}
            className="h-12 w-10 rounded-lg object-cover"
          />
          <div>
            <p className="font-mono text-xs text-[#FF5A1F]">Added to bag</p>
            <p className="text-sm font-medium text-[#EDEDED]">
              {toast.name}{" "}
              <span className="font-mono text-xs text-[#85858B]">
                ({toast.size})
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="ml-2 h-8 rounded-lg bg-[#EDEDED] px-3 text-xs font-medium text-[#141415] transition-colors duration-150 hover:bg-white cursor-pointer"
          >
            View bag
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
