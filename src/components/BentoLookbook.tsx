"use client";

import { ArrowUpRight, Layers, Shield, Sparkles, Truck } from "lucide-react";
import type { ProductCategory } from "@/lib/products";

interface BentoLookbookProps {
  onSelectCategory: (cat: ProductCategory) => void;
}

export default function BentoLookbook({
  onSelectCategory,
}: BentoLookbookProps) {
  const jumpToCollection = (cat: ProductCategory) => {
    onSelectCategory(cat);
    const el = document.getElementById("collection");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="lookbook"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF5A1F]">
            02 / Editorial Architecture
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Engineered for Cold Seasons.
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-zinc-400">
          Every Prime Threads silhouette balances 60% matte charcoal structure,
          30% crisp architectural contrast, and 10% unmistakable orange detail.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="bento-grid grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Large Charcoal Hero Lookbook Tile */}
        <div
          onClick={() => jumpToCollection("Quarter-Zips")}
          className="bento-card group relative col-span-1 min-h-[380px] cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-[#19191E] md:col-span-7 shadow-charcoal-xl"
        >
          <img
            src="/asset/cover.jpg"
            alt="Prime Threads Winter Quarter-Zip Collection"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-[#141416]/35 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow-orange-glow">
                <Sparkles className="h-3 w-3" />
                8 Winter Colorways
              </span>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-white sm:text-3xl">
                The Cable-Knit Quarter-Zip Edit
              </h3>
              <p className="mt-1 text-xs text-zinc-300">
                Heavy-gauge merino blend &bull; Brushed steel hardware
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#141416] transition-transform duration-300 group-hover:rotate-45 group-hover:bg-[#FF5A1F] group-hover:text-white">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </div>

        {/* Crisp White 30% Contrast Architectural Specs Tile */}
        <div className="bento-card col-span-1 flex flex-col justify-between rounded-3xl bg-[#F7F7F5] p-7 text-[#141416] md:col-span-5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.75)]">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#141416] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                Material Standard
              </span>
              <Layers className="h-5 w-5 text-[#FF5A1F]" />
            </div>
            <h3 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-extrabold leading-tight tracking-tight text-[#141416]">
              420 GSM Twill &amp; Combed Merino.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              No thin blanks. Every shacket and quarter-zip is milled to hold a
              sculpted shoulder line season after season.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-black/10 pt-5">
            <div>
              <p className="font-mono text-xl font-bold text-[#141416]">420g</p>
              <p className="text-[11px] text-zinc-500">Twill Weight</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-[#FF5A1F]">12</p>
              <p className="text-[11px] text-zinc-500">Drop Pieces</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-[#141416]">48h</p>
              <p className="text-[11px] text-zinc-500">Dispatch</p>
            </div>
          </div>
        </div>

        {/* Contrast Shackets Feature Tile */}
        <div
          onClick={() => jumpToCollection("Shackets")}
          className="bento-card group relative col-span-1 min-h-[260px] cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-[#1B1B20] md:col-span-5 shadow-charcoal-xl"
        >
          <img
            src="/asset/2.jpg"
            alt="Olive Contrast Shacket"
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-[#141416]/45 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                Outerwear
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                Contrast Shackets
              </h3>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#141416]/75 text-white transition-all group-hover:border-[#FF5A1F] group-hover:bg-[#FF5A1F]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Divided Archive Tee + Craftsmanship Guarantees */}
        <div className="bento-card col-span-1 grid grid-cols-1 gap-5 sm:grid-cols-2 md:col-span-7">
          <div
            onClick={() => jumpToCollection("Tees")}
            className="group relative min-h-[260px] cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-[#1B1B20] shadow-charcoal-xl"
          >
            <img
              src="/asset/tshirt1.1.jpg"
              alt="Divided Heavyweight Tee"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-[#141416]/40 to-transparent" />
            <div className="absolute inset-x-5 bottom-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                280 GSM Cotton
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                Divided Archive Tee
              </h3>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1B1B20] p-6 shadow-charcoal-xl">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF5A1F]/15 text-[#FF5A1F]">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">
                    Express Air Courier
                  </h4>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Tracked worldwide delivery. Free over $200 with instant SMS
                    updates.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">
                    Guaranteed Authenticity
                  </h4>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Numbered woven neck labels and hassle-free 30-day size
                    exchanges.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF5A1F]">
                Member Privilege
              </p>
              <p className="mt-0.5 text-xs text-zinc-200">
                Use code <strong className="font-mono text-white">PRIME10</strong>{" "}
                at checkout for 10% off your first drop.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
