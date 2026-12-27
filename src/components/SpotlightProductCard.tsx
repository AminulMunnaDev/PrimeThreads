"use client";

import { useRef, useState } from "react";
import { Eye, Plus, Sparkles } from "lucide-react";
import type { Product } from "@/lib/products";
import { cn, formatPrice } from "@/lib/utils";

interface SpotlightProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    sourceEl: HTMLElement | null
  ) => void;
}

export default function SpotlightProductCard({
  product,
  onQuickView,
  onAddToCart,
}: SpotlightProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[1] || "M"
  );
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 0, sy: 18 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const nx = (px - 50) / 50; // -1 to 1
    const ny = (py - 50) / 50;
    setSpot({ x: px, y: py, active: true });
    setTilt({
      rx: -ny * 5.5,
      ry: nx * 5.5,
      sx: -nx * 18,
      sy: 24 - ny * 12,
    });
  };

  const handleMouseLeave = () => {
    setSpot((s) => ({ ...s, active: false }));
    setTilt({ rx: 0, ry: 0, sx: 0, sy: 18 });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, selectedSize, imgRef.current);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onQuickView(product)}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
        boxShadow: spot.active
          ? `${tilt.sx}px ${tilt.sy}px 48px -12px rgba(0,0,0,0.85), 0 0 32px -10px rgba(255,90,31,0.28)`
          : "0 18px 40px -16px rgba(0,0,0,0.68)",
      }}
      className={cn(
        "product-card group relative cursor-pointer rounded-2xl p-[1px] transition-[transform,box-shadow] duration-300 ease-out will-change-transform",
        product.featured ? "border-beam-wrap bg-[#24242B]" : "bg-white/10"
      )}
    >
      {/* Dynamic Aceternity mouse-tracking spotlight border */}
      <div
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(255,90,31,0.26), rgba(255,255,255,0.08) 40%, transparent 72%)`,
        }}
      />

      {/* Inner charcoal card surface */}
      <div className="relative z-20 flex h-full flex-col overflow-hidden rounded-[15px] bg-[#19191D]">
        {/* Image Frame */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#111114]">
          <img
            ref={imgRef}
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Subtle bottom gradient for crisp white overlays */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#141416] via-[#141416]/55 to-transparent" />

          {/* Top badges */}
          <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
            {product.badge ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#141416]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F7F7F5] backdrop-blur-md border border-white/15">
                {product.featured && (
                  <Sparkles className="h-2.5 w-2.5 text-[#FF5A1F]" />
                )}
                {product.badge}
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#141416]/80 text-[#F7F7F5] backdrop-blur-md border border-white/15 transition-all duration-200 hover:bg-white hover:text-[#141416]"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Hover Quick-Size & Add Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-3 bottom-3 flex flex-col gap-2 translate-y-2 opacity-95 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <div className="flex items-center justify-between gap-1.5 rounded-xl bg-[#141416]/90 p-1.5 backdrop-blur-md border border-white/12">
              <div className="flex items-center gap-1">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={cn(
                      "h-7 min-w-[28px] rounded-lg px-1.5 font-mono text-[11px] font-medium transition-all cursor-pointer",
                      selectedSize === sz
                        ? "bg-[#F7F7F5] text-[#141416] shadow-sm"
                        : "text-zinc-400 hover:text-white hover:bg-white/10"
                    )}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleQuickAdd}
                className="shimmer-btn inline-flex h-7 items-center gap-1 rounded-lg bg-[#FF5A1F] px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-all hover:bg-[#FF6E38] shadow-[0_6px_18px_-4px_rgba(255,90,31,0.6)] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-white/30"
                  style={{ backgroundColor: product.color_hex }}
                />
                {product.color_name}
              </span>
            </div>
            <h3 className="mt-1.5 text-base font-semibold tracking-tight text-[#F7F7F5] group-hover:text-white">
              {product.name}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-400 line-clamp-1">
              {product.fabric}
            </p>
          </div>

          <div className="flex items-baseline justify-between border-t border-white/8 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-semibold text-white">
                {formatPrice(product.price)}
              </span>
              {product.original_price && (
                <span className="font-mono text-xs text-zinc-500 line-through">
                  {formatPrice(product.original_price)}
                </span>
              )}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF5A1F]">
              {product.stock <= 10 ? `Only ${product.stock} left` : "In Stock"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
