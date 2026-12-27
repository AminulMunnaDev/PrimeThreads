"use client";

import { useRef, useState } from "react";
import { Eye, Plus } from "lucide-react";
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x: px, y: py, active: true });
  };

  const handleMouseLeave = () => {
    setSpot((s) => ({ ...s, active: false }));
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
      className={cn(
        "product-card group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#19191B] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
        spot.active ? "border-[#EDEDED]/18" : "border-[#EDEDED]/8"
      )}
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#111113]">
        <img
          ref={imgRef}
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#141415]/90 via-[#141415]/40 to-transparent" />

        {/* Top Meta & Quick View */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          {product.badge ? (
            <span className="rounded-md border border-[#EDEDED]/12 bg-[#141415]/85 px-2 py-1 font-mono text-[11px] font-normal text-[#EDEDED] backdrop-blur-sm">
              {product.badge.charAt(0) + product.badge.slice(1).toLowerCase()}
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
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDEDED]/12 bg-[#141415]/85 text-[#A1A1A6] backdrop-blur-sm transition-colors duration-150 hover:border-[#EDEDED]/25 hover:text-[#EDEDED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
          >
            <Eye className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Inline Size & Add Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-3 bottom-3"
        >
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EDEDED]/10 bg-[#141415]/92 p-1.5 backdrop-blur-md">
            <div className="flex items-center gap-1">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={cn(
                    "h-7 min-w-[28px] rounded-md px-1.5 font-mono text-xs font-normal transition-colors duration-150 cursor-pointer",
                    selectedSize === sz
                      ? "bg-[#EDEDED] text-[#141415]"
                      : "text-[#85858B] hover:bg-[#232325] hover:text-[#EDEDED]"
                  )}
                >
                  {sz}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-[#FF5A1F] px-2.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#E64E17] active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#85858B]">
            <span>{product.category}</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full border border-[#EDEDED]/20"
                style={{ backgroundColor: product.color_hex }}
              />
              {product.color_name}
            </span>
          </div>
          <h3 className="mt-1.5 text-[15px] font-medium leading-snug text-[#EDEDED]">
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-[#A1A1A6] line-clamp-1">
            {product.fabric}
          </p>
        </div>

        <div className="flex items-baseline justify-between border-t border-[#EDEDED]/8 pt-3">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-sm font-medium text-[#EDEDED]">
              {formatPrice(product.price)}
            </span>
            {product.original_price && (
              <span className="font-mono text-xs text-[#85858B] line-through">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>
          <span
            className={cn(
              "font-mono text-xs tabular-nums",
              product.stock <= 10 ? "text-[#FF5A1F]" : "text-[#85858B]"
            )}
          >
            {product.stock <= 10 ? `${product.stock} left` : "In stock"}
          </span>
        </div>
      </div>
    </div>
  );
}
