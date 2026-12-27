"use client";

import { ArrowUpRight, Layers, Shield, Truck } from "lucide-react";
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
      className="mx-auto max-w-7xl px-6 py-24 lg:px-8"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-xs text-[#85858B]">
            02 / Lookbook
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-medium tracking-[-0.02em] text-[#EDEDED] sm:text-4xl">
            Built for cold seasons
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#A1A1A6]">
          Heavyweight brushed twill, combed merino-blend cable knits, and clean
          architectural proportions tailored for daily layering.
        </p>
      </div>

      {/* Editorial Grid */}
      <div className="bento-grid grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Large Lookbook Tile */}
        <div
          onClick={() => jumpToCollection("Quarter-Zips")}
          className="bento-card group relative col-span-1 min-h-[380px] cursor-pointer overflow-hidden rounded-2xl border border-[#EDEDED]/8 bg-[#19191B] transition-colors duration-150 hover:border-[#EDEDED]/20 md:col-span-7"
        >
          <img
            src="/asset/cover.jpg"
            alt="Prime Threads Winter Quarter-Zip Collection"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141415] via-[#141415]/35 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs text-[#FF5A1F]">
                8 winter colorways
              </span>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-medium text-[#EDEDED]">
                The cable-knit quarter-zip edit
              </h3>
              <p className="mt-1 text-xs text-[#A1A1A6]">
                Heavy-gauge merino blend with brushed steel hardware
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#EDEDED]/15 bg-[#141415]/85 text-[#EDEDED] transition-colors duration-150 group-hover:bg-[#EDEDED] group-hover:text-[#141415]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </div>
        </div>

        {/* Crisp Alabaster 30% Contrast Material Specs Tile */}
        <div className="bento-card col-span-1 flex flex-col justify-between rounded-2xl bg-[#F4F4F2] p-6 text-[#171717] md:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#525252]">
                Material standard
              </span>
              <Layers className="h-4 w-4 text-[#525252]" strokeWidth={1.5} />
            </div>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-medium leading-snug tracking-[-0.02em] text-[#171717] sm:text-3xl">
              420 GSM twill and combed merino
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#525252]">
              No thin blanks. Every shacket and quarter-zip is milled to hold a
              structured shoulder line season after season.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-black/10 pt-5 tabular-nums">
            <div>
              <p className="font-mono text-2xl font-medium text-[#171717]">420g</p>
              <p className="mt-1 text-xs text-[#737373]">Twill weight</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#D9460F]">14</p>
              <p className="mt-1 text-xs text-[#737373]">Drop pieces</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#171717]">48h</p>
              <p className="mt-1 text-xs text-[#737373]">Dispatch</p>
            </div>
          </div>
        </div>

        {/* Contrast Shackets Tile */}
        <div
          onClick={() => jumpToCollection("Shackets")}
          className="bento-card group relative col-span-1 min-h-[260px] cursor-pointer overflow-hidden rounded-2xl border border-[#EDEDED]/8 bg-[#19191B] transition-colors duration-150 hover:border-[#EDEDED]/20 md:col-span-5"
        >
          <img
            src="/asset/2.jpg"
            alt="Olive Contrast Shacket"
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141415] via-[#141415]/45 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between">
            <div>
              <span className="font-mono text-xs text-[#A1A1A6]">
                Outerwear
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-medium text-[#EDEDED]">
                Contrast shackets
              </h3>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EDEDED]/15 bg-[#141415]/85 text-[#EDEDED] transition-colors duration-150 group-hover:bg-[#EDEDED] group-hover:text-[#141415]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </div>
        </div>

        {/* Archive Tee + Service Guarantees */}
        <div className="bento-card col-span-1 grid grid-cols-1 gap-6 sm:grid-cols-2 md:col-span-7">
          <div
            onClick={() => jumpToCollection("Tees")}
            className="group relative min-h-[260px] cursor-pointer overflow-hidden rounded-2xl border border-[#EDEDED]/8 bg-[#19191B] transition-colors duration-150 hover:border-[#EDEDED]/20"
          >
            <img
              src="/asset/tshirt1.1.jpg"
              alt="Divided Heavyweight Tee"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141415] via-[#141415]/40 to-transparent" />
            <div className="absolute inset-x-5 bottom-5">
              <span className="font-mono text-xs text-[#A1A1A6]">
                280 GSM cotton
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-medium text-[#EDEDED]">
                Divided archive tee
              </h3>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#EDEDED]/8 bg-[#19191B] p-6">
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EDEDED]/8 bg-[#232325] text-[#A1A1A6]">
                  <Truck className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[#EDEDED]">
                    Express courier
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1A6]">
                    Tracked delivery with free shipping on orders over $200.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EDEDED]/8 bg-[#232325] text-[#A1A1A6]">
                  <Shield className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[#EDEDED]">
                    30-day exchanges
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1A6]">
                    Numbered woven labels and straightforward size exchanges.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[#EDEDED]/8 bg-[#141415] px-4 py-3">
              <p className="font-mono text-xs text-[#FF5A1F]">
                First order privilege
              </p>
              <p className="mt-1 text-xs text-[#A1A1A6]">
                Enter <span className="font-mono text-[#EDEDED]">PRIME10</span>{" "}
                at checkout for 10% off.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
