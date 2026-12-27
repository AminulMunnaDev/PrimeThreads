"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import type { Product } from "@/lib/products";
import { cn, formatPrice } from "@/lib/utils";
import MagneticButton from "./MagneticButton";
import CartDrawer, { type CartItem } from "./CartDrawer";

const CART_STORAGE_KEY = "prime_threads_cart_v1";

const SIZE_CHART_CM = [
  { size: "S", chest: 106, length: 68, shoulder: 46, sleeve: 62 },
  { size: "M", chest: 112, length: 70, shoulder: 48, sleeve: 63.5 },
  { size: "L", chest: 118, length: 72, shoulder: 50, sleeve: 65 },
  { size: "XL", chest: 124, length: 74, shoulder: 52, sleeve: 66.5 },
];

const REVIEWS = [
  {
    author: "Tariq H.",
    location: "Dhaka",
    rating: 5,
    date: "2 weeks ago",
    title: "Heavyweight drape feels genuinely luxury",
    body: "The fabric weight is no joke — holds a sharp architectural shoulder line straight out of the box. True to size for a tailored boxy fit.",
  },
  {
    author: "Daniel K.",
    location: "London",
    rating: 5,
    date: "1 month ago",
    title: "Clean hardware & fast express courier",
    body: "Arrived in 3 days with crisp packaging. The stitching and contrast trims look even sharper in person than in the studio shots.",
  },
  {
    author: "Farhan R.",
    location: "Chattogram",
    rating: 5,
    date: "1 month ago",
    title: "Best cold-weather layering piece",
    body: "Wore this over a heavyweight tee all week. Zero pilling, structured collar stays upright, and the color depth is unreal.",
  },
];

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
}

export default function ProductDetailView({
  product,
  allProducts,
}: ProductDetailViewProps) {
  const [activeImg, setActiveImg] = useState(product.image);
  const [size, setSize] = useState(product.sizes[1] || "M");
  const [justAdded, setJustAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [unit, setUnit] = useState<"cm" | "in">("cm");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const addCurrentToBag = useCallback(
    (openDrawerAfter = false) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.slug === product.slug && i.size === size
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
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
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1200);
      if (openDrawerAfter) setCartOpen(true);
    },
    [product, size]
  );

  const siblings = allProducts.filter(
    (p) => p.category === product.category && p.slug !== product.slug
  );
  const related = allProducts
    .filter((p) => p.slug !== product.slug)
    .slice(0, 4);

  const totalBagCount = cart.reduce((s, i) => s + i.quantity, 0);

  const formatMeasure = (cm: number) =>
    unit === "cm" ? `${cm} cm` : `${(cm / 2.54).toFixed(1)} in`;

  return (
    <div className="min-h-screen bg-[#141416] text-[#F7F7F5]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141416]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            href="/#collection"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#FF5A1F]" />
            Collection
          </Link>

          <Link href="/" className="flex items-center">
            <img
              src="/asset/main%20logo.jpg"
              alt="PRIME THREADS"
              className="h-9 w-32 object-cover object-center mix-blend-screen"
            />
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#F7F7F5] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#141416] shadow-[0_10px_24px_-8px_rgba(255,90,31,0.4)] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#FF5A1F]" />
            <span>Bag</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF5A1F] px-1.5 font-mono text-[10px] font-bold text-white">
              {totalBagCount}
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Main Product Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Gallery */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#19191E] shadow-charcoal-xl">
              <img
                src={activeImg}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
              {product.badge && (
                <span className="absolute left-5 top-5 rounded-full bg-[#FF5A1F] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-orange-glow">
                  {product.badge}
                </span>
              )}
            </div>

            {product.gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.gallery.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActiveImg(src)}
                    className={cn(
                      "aspect-square overflow-hidden rounded-2xl border transition-all cursor-pointer",
                      activeImg === src
                        ? "border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40"
                        : "border-white/10 opacity-65 hover:opacity-100"
                    )}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Info */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF5A1F]">
                    {product.category} &bull; {product.color_name}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-300">
                    <Star className="h-3.5 w-3.5 fill-[#FF5A1F] text-[#FF5A1F]" />
                    4.9 ({REVIEWS.length})
                  </span>
                </div>

                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {product.name}
                </h1>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {product.subtitle}
                </p>
              </div>

              <div className="flex items-baseline gap-3 border-y border-white/10 py-4">
                <span className="font-mono text-3xl font-bold text-white">
                  {formatPrice(product.price)}
                </span>
                {product.original_price && (
                  <span className="font-mono text-base text-zinc-500 line-through">
                    {formatPrice(product.original_price)}
                  </span>
                )}
                <span className="ml-auto rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                  {product.stock <= 10
                    ? `Only ${product.stock} left`
                    : `${product.stock} in stock`}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-zinc-300">
                {product.description}
              </p>

              {/* Crisp White 30% Contrast Fabric Spec Card */}
              <div className="rounded-2xl bg-[#F7F7F5] p-5 text-[#141416]">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF5A1F]">
                  Atelier Fabric Specification
                </span>
                <p className="mt-1 text-base font-bold">{product.fabric}</p>
                <p className="mt-1 text-xs text-zinc-600">
                  Pre-shrunk, double-needle seam reinforcement, and numbered
                  Prime Threads woven label.
                </p>
              </div>

              {/* Colorway Switcher */}
              {siblings.length > 0 && (
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Available Colorways ({siblings.length + 1})
                  </span>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <span
                      title={product.color_name}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FF5A1F] p-0.5"
                    >
                      <span
                        className="h-full w-full rounded-full"
                        style={{ backgroundColor: product.color_hex }}
                      />
                    </span>
                    {siblings.map((sib) => (
                      <Link
                        key={sib.slug}
                        href={`/product/${sib.slug}`}
                        title={sib.color_name}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 p-0.5 transition-transform hover:scale-110 hover:border-white"
                      >
                        <span
                          className="h-full w-full rounded-full"
                          style={{ backgroundColor: sib.color_hex }}
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Picker + Size Guide Trigger */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Select Size
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F] hover:underline cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Size Guide
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-4 gap-2.5">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={cn(
                        "rounded-xl border py-3 font-mono text-xs font-bold transition-all cursor-pointer",
                        size === sz
                          ? "border-[#FF5A1F] bg-[#F7F7F5] text-[#141416] shadow-[0_10px_24px_-8px_rgba(255,90,31,0.5)]"
                          : "border-white/12 bg-[#1B1B20] text-zinc-300 hover:border-white/40 hover:text-white"
                      )}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <MagneticButton
                  variant="orange"
                  onClick={() => addCurrentToBag(false)}
                  className="flex-1 py-4"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag — {formatPrice(product.price)}
                    </>
                  )}
                </MagneticButton>

                <MagneticButton
                  variant="white"
                  onClick={() => addCurrentToBag(true)}
                  className="py-4"
                >
                  Buy Now
                </MagneticButton>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#18181D] p-4 text-xs text-zinc-300">
                <div className="flex items-center gap-2.5">
                  <Truck className="h-4 w-4 text-[#FF5A1F]" />
                  <span>Free express over $200</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#FF5A1F]" />
                  <span>30-day seamless returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* VERIFIED REVIEWS */}
        <section className="mt-20 border-t border-white/10 pt-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF5A1F]">
                Verified Clients
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white sm:text-3xl">
                Atelier Reviews (4.9 / 5.0)
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {REVIEWS.map((rev) => (
              <div
                key={rev.author}
                className="rounded-2xl border border-white/10 bg-[#19191E] p-6 shadow-charcoal-xl"
              >
                <div className="flex items-center gap-1 text-[#FF5A1F]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <h3 className="mt-3 text-sm font-bold text-white">
                  {rev.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {rev.body}
                </p>
                <p className="mt-4 font-mono text-[11px] text-zinc-500">
                  {rev.author} &bull; {rev.location} &bull; {rev.date}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* COMPLETE THE LOOK */}
        <section className="mt-20 border-t border-white/10 pt-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF5A1F]">
            Complete the Look
          </span>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white sm:text-3xl">
            Pair With These Pieces
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/product/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#19191E] transition-all hover:border-[#FF5A1F]/60 shadow-charcoal-xl"
              >
                <div className="aspect-[4/5] overflow-hidden bg-[#111114]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    {item.category}
                  </p>
                  <h3 className="mt-1 truncate text-sm font-semibold text-white">
                    {item.name}
                  </h3>
                  <p className="mt-1 font-mono text-sm font-bold text-[#FF5A1F]">
                    {formatPrice(item.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* INTERACTIVE SIZE GUIDE MODAL */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setSizeGuideOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl border border-white/15 bg-[#18181D] p-6 sm:p-8 shadow-charcoal-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                  Architectural Fit Chart
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                  Size Guide
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full border border-white/12 bg-[#121215] p-0.5 font-mono text-[11px]">
                  <button
                    type="button"
                    onClick={() => setUnit("cm")}
                    className={cn(
                      "rounded-full px-3 py-1 cursor-pointer",
                      unit === "cm"
                        ? "bg-[#FF5A1F] text-white"
                        : "text-zinc-400"
                    )}
                  >
                    CM
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnit("in")}
                    className={cn(
                      "rounded-full px-3 py-1 cursor-pointer",
                      unit === "in"
                        ? "bg-[#FF5A1F] text-white"
                        : "text-zinc-400"
                    )}
                  >
                    IN
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-zinc-300 hover:bg-white hover:text-[#141416] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    <th className="pb-3">Size</th>
                    <th className="pb-3">Chest</th>
                    <th className="pb-3">Length</th>
                    <th className="pb-3">Shoulder</th>
                    <th className="pb-3">Sleeve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-zinc-200">
                  {SIZE_CHART_CM.map((row) => (
                    <tr key={row.size}>
                      <td className="py-3 font-bold text-[#FF5A1F]">
                        {row.size}
                      </td>
                      <td className="py-3">{formatMeasure(row.chest)}</td>
                      <td className="py-3">{formatMeasure(row.length)}</td>
                      <td className="py-3">{formatMeasure(row.shoulder)}</td>
                      <td className="py-3">{formatMeasure(row.sleeve)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-zinc-400">
              Between sizes? Take your regular size for a clean structured
              drape, or size up for a relaxed oversized layer.
            </p>
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(slug, sz, delta) =>
          setCart((prev) =>
            prev
              .map((i) =>
                i.slug === slug && i.size === sz
                  ? { ...i, quantity: i.quantity + delta }
                  : i
              )
              .filter((i) => i.quantity > 0)
          )
        }
        onRemove={(slug, sz) =>
          setCart((prev) =>
            prev.filter((i) => !(i.slug === slug && i.size === sz))
          )
        }
        onClear={() => setCart([])}
      />
    </div>
  );
}
