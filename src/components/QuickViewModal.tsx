"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight, Check, ShieldCheck, ShoppingBag, Truck, X } from "lucide-react";
import type { Product } from "@/lib/products";
import { cn, formatPrice } from "@/lib/utils";
import MagneticButton from "./MagneticButton";

interface QuickViewModalProps {
  product: Product | null;
  allProducts: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    sourceEl: HTMLElement | null
  ) => void;
}

export default function QuickViewModal({
  product,
  allProducts,
  onClose,
  onSelectProduct,
  onAddToCart,
}: QuickViewModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const mainImgRef = useRef<HTMLImageElement>(null);
  const [activeImg, setActiveImg] = useState<string>("");
  const [size, setSize] = useState<string>("M");
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImg(product.image);
    setSize(product.sizes[1] || "M");
    setJustAdded(false);

    window.__lenis?.stop();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: "power2.out" }
      );
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 28, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "power3.out",
        }
      );
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
    };
  }, [product, onClose]);

  if (!product) return null;

  const siblings = allProducts.filter(
    (p) => p.category === product.category && p.slug !== product.slug
  );

  const handleAdd = () => {
    onAddToCart(product, size, mainImgRef.current);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
      />

      <div
        ref={panelRef}
        className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-white/15 bg-[#18181C] md:grid-cols-12 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92),0_0_50px_-14px_rgba(255,90,31,0.22)]"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#141416]/85 text-[#F7F7F5] backdrop-blur-md transition-colors hover:bg-white hover:text-[#141416] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Gallery */}
        <div className="flex flex-col gap-3 bg-[#111114] p-4 sm:p-5 md:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#19191D]">
            <img
              ref={mainImgRef}
              src={activeImg || product.image}
              alt={product.name}
              className="h-full w-full object-cover object-center transition-all duration-500"
            />
            {product.badge && (
              <span className="absolute left-3 top-3 rounded-full bg-[#FF5A1F] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-white shadow-orange-glow">
                {product.badge}
              </span>
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.gallery.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImg(src)}
                  className={cn(
                    "aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer",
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

        {/* Right Details */}
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-6">
          <div className="space-y-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                {product.category} &bull; {product.color_name}
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {product.name}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">{product.subtitle}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-mono text-2xl font-bold text-white">
                {formatPrice(product.price)}
              </span>
              {product.original_price && (
                <span className="font-mono text-sm text-zinc-500 line-through">
                  {formatPrice(product.original_price)}
                </span>
              )}
              <span className="ml-auto rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300">
                {product.stock} in stock
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300">
              {product.description}
            </p>

            <div className="rounded-xl border border-white/10 bg-[#141416] px-4 py-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                Fabric Specification
              </span>
              <p className="mt-0.5 text-sm font-medium text-[#F7F7F5]">
                {product.fabric}
              </p>
            </div>

            {/* Colorway Switcher */}
            {siblings.length > 0 && (
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Other Colorways ({siblings.length + 1})
                </span>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    title={product.color_name}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FF5A1F] p-0.5"
                  >
                    <span
                      className="h-full w-full rounded-full"
                      style={{ backgroundColor: product.color_hex }}
                    />
                  </span>
                  {siblings.map((sib) => (
                    <button
                      key={sib.slug}
                      type="button"
                      title={sib.color_name}
                      onClick={() => onSelectProduct(sib)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 p-0.5 transition-transform hover:scale-110 hover:border-white cursor-pointer"
                    >
                      <span
                        className="h-full w-full rounded-full"
                        style={{ backgroundColor: sib.color_hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Select Size
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  True to architectural fit
                </span>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={cn(
                      "rounded-xl border py-2.5 font-mono text-xs font-semibold transition-all cursor-pointer",
                      size === sz
                        ? "border-[#FF5A1F] bg-[#F7F7F5] text-[#141416] shadow-[0_8px_24px_-6px_rgba(255,90,31,0.45)]"
                        : "border-white/12 bg-[#141416] text-zinc-300 hover:border-white/40 hover:text-white"
                    )}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CTA + Guarantees */}
          <div className="space-y-4 border-t border-white/10 pt-5">
            <MagneticButton
              variant="orange"
              onClick={handleAdd}
              className="w-full py-4 text-xs"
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

            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  Free express $200+
                </span>
                <span className="hidden items-center gap-1.5 sm:inline-flex">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  30-day returns
                </span>
              </div>
              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FF5A1F] hover:underline"
              >
                Full Page
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
