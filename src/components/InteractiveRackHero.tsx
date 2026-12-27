"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type { Product } from "@/lib/products";
import { cn, formatPrice } from "@/lib/utils";
import ThreeHeroCanvas from "./ThreeHeroCanvas";
import MagneticButton from "./MagneticButton";

const SHEET_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261107_130252_7b1b8485-d5c5-440c-8921-f5ae01054c6a.png&w=2048&q=90";

const SW = 2048;
const SH = 1360;
const CW = 409.6;
const CH = 530;
const PAD = 50;
const BW = CW + 2 * PAD;
const ROWY = [80, 700] as const;

interface HangingGarment {
  index: number;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  color_name: string;
  fabric: string;
  clip_path: string;
}

const HANGING_GARMENTS: HangingGarment[] = [
  {
    index: 0,
    slug: "rack-winged-skull-tee",
    name: "Winged Crest Heavy Tee",
    subtitle: "Showroom Rack Edition",
    price: 58,
    color_name: "Charcoal Black",
    fabric: "280 GSM Combed Ring-Spun Cotton",
    clip_path:
      "polygon(52.98% 2.08%,51.41% 3.96%,51.81% 3.96%,52.98% 2.45%,55.34% 2.45%,56.12% 3.21%,56.12% 5.47%,54.55% 7.17%,54.36% 9.25%,51.61% 10.38%,47.88% 15.09%,45.92% 16.60%,44.74% 16.60%,31.20% 23.40%,29.24% 25.28%,25.51% 30.94%,14.13% 53.58%,25.51% 60.19%,28.85% 61.70%,28.26% 82.45%,28.65% 96.79%,45.33% 96.79%,49.25% 96.42%,52.00% 95.66%,56.51% 95.66%,62.60% 96.79%,79.47% 96.79%,80.06% 90.38%,79.87% 61.89%,94.39% 53.77%,83.99% 32.08%,79.47% 24.72%,75.94% 22.26%,64.76% 16.79%,63.58% 16.79%,60.24% 13.96%,59.26% 12.08%,57.50% 10.19%,54.95% 9.25%,54.95% 7.17%,56.71% 5.09%,56.71% 3.58%,55.14% 1.89%)",
  },
  {
    index: 1,
    slug: "rack-heavy-blank-black",
    name: "Architectural Blank Tee — Obsidian",
    subtitle: "Showroom Rack Edition",
    price: 48,
    color_name: "Obsidian",
    fabric: "300 GSM Heavy Jersey Cotton",
    clip_path:
      "polygon(53.85% 1.89%,52.47% 2.83%,51.88% 3.96%,52.28% 3.96%,53.45% 2.45%,55.61% 2.45%,56.59% 3.58%,56.59% 5.28%,54.83% 7.17%,54.83% 9.25%,52.47% 10.00%,50.90% 11.51%,49.14% 14.34%,46.39% 16.60%,45.41% 16.60%,35.60% 21.51%,30.89% 24.53%,26.77% 31.13%,26.37% 32.64%,21.86% 41.32%,15.97% 54.34%,24.80% 59.81%,29.51% 62.08%,28.53% 86.23%,28.53% 94.91%,28.92% 96.79%,44.62% 96.79%,48.55% 96.42%,52.28% 95.47%,57.77% 95.47%,60.32% 96.23%,64.05% 96.60%,80.73% 96.79%,80.93% 71.51%,80.53% 62.08%,93.88% 54.53%,93.88% 53.96%,92.90% 52.64%,92.90% 51.13%,83.87% 32.08%,79.55% 24.72%,75.63% 21.89%,71.11% 20.00%,64.84% 16.60%,63.85% 16.60%,61.89% 15.28%,58.16% 10.38%,55.22% 9.25%,55.22% 7.55%,56.79% 5.66%,57.18% 3.77%,55.81% 2.08%)",
  },
  {
    index: 2,
    slug: "rack-heavy-blank-white",
    name: "Architectural Blank Tee — Alabaster",
    subtitle: "Showroom Rack Edition",
    price: 48,
    color_name: "Alabaster White",
    fabric: "300 GSM Heavy Jersey Cotton",
    clip_path:
      "polygon(49.61% 1.89%,48.43% 2.45%,47.45% 3.96%,47.84% 3.96%,49.02% 2.45%,51.18% 2.45%,52.16% 3.40%,52.16% 5.28%,50.59% 6.98%,50.39% 9.25%,47.65% 10.38%,46.27% 11.70%,44.31% 14.72%,42.15% 16.42%,40.78% 16.60%,30.57% 21.70%,26.45% 24.53%,22.33% 31.32%,12.52% 52.08%,13.70% 54.53%,25.67% 61.51%,24.69% 86.79%,24.69% 95.28%,25.08% 96.79%,32.34% 96.42%,42.35% 96.60%,47.25% 95.85%,51.57% 95.85%,56.08% 96.60%,67.66% 96.42%,75.71% 96.79%,76.10% 96.42%,76.30% 83.21%,75.31% 61.51%,89.44% 53.77%,89.64% 53.21%,87.68% 49.81%,79.24% 31.70%,75.12% 24.91%,71.39% 22.08%,58.24% 15.85%,56.48% 14.15%,53.73% 10.38%,50.98% 9.25%,50.98% 7.17%,52.55% 5.47%,52.75% 3.58%,51.77% 2.26%)",
  },
  {
    index: 3,
    slug: "rack-prime-longsleeve",
    name: "Prime Atelier Longsleeve",
    subtitle: "Showroom Rack Edition",
    price: 68,
    color_name: "Matte Charcoal",
    fabric: "310 GSM Brushed Cotton Knit",
    clip_path:
      "polygon(46.35% 1.89%,45.17% 2.45%,44.19% 3.96%,46.15% 2.26%,47.72% 2.26%,49.10% 3.58%,49.10% 5.09%,47.33% 7.17%,47.14% 9.25%,44.00% 10.75%,41.64% 14.34%,38.70% 16.79%,37.72% 16.79%,25.16% 23.21%,23.00% 25.28%,20.25% 30.75%,15.15% 48.87%,10.24% 71.70%,8.48% 83.58%,8.28% 89.25%,8.87% 91.13%,8.48% 96.23%,16.13% 97.92%,17.11% 97.74%,18.49% 92.83%,19.47% 91.70%,20.45% 89.25%,22.21% 89.06%,22.41% 96.04%,23.00% 96.98%,39.87% 96.60%,44.98% 95.47%,47.14% 95.47%,51.84% 96.42%,61.07% 96.23%,71.86% 96.98%,72.25% 96.79%,72.45% 90.38%,72.84% 90.00%,74.61% 90.19%,76.18% 93.21%,77.55% 97.92%,85.60% 96.79%,85.60% 91.51%,86.19% 90.57%,86.19% 84.53%,84.81% 73.21%,82.06% 58.68%,79.12% 46.04%,75.39% 32.45%,72.65% 26.23%,71.08% 24.15%,57.34% 16.79%,55.97% 16.60%,53.22% 14.15%,51.65% 11.51%,50.47% 10.38%,47.72% 9.25%,47.72% 7.17%,49.49% 5.09%,49.49% 3.58%,48.12% 2.08%)",
  },
  {
    index: 4,
    slug: "rack-rose-chain-tee",
    name: "Rose & Chain Archive Tee",
    subtitle: "Showroom Rack Edition",
    price: 62,
    color_name: "Washed Noir",
    fabric: "285 GSM Pigment-Dyed Cotton",
    clip_path:
      "polygon(45.25% 1.89%,43.29% 3.96%,43.88% 3.96%,45.05% 2.45%,47.21% 2.45%,48.19% 3.40%,48.19% 5.09%,46.43% 7.36%,46.43% 9.25%,43.88% 10.19%,42.31% 11.70%,40.93% 13.96%,38.19% 16.42%,36.81% 16.60%,24.25% 22.83%,21.70% 24.91%,16.21% 34.15%,6.59% 54.15%,21.31% 62.26%,20.72% 80.94%,20.92% 96.79%,39.76% 96.79%,44.66% 96.42%,72.14% 96.79%,72.53% 96.42%,72.53% 76.23%,71.94% 62.26%,79.40% 58.49%,86.07% 54.15%,75.67% 32.08%,71.35% 24.91%,67.03% 21.89%,61.54% 19.43%,59.18% 17.92%,56.63% 16.79%,55.65% 16.79%,53.69% 15.47%,49.96% 10.57%,47.02% 9.25%,47.02% 7.17%,48.39% 5.66%,48.78% 3.77%,47.41% 2.08%)",
  },
  {
    index: 5,
    slug: "rack-varsity-jacket",
    name: "Prime Wool Varsity Jacket",
    subtitle: "Showroom Rack Edition",
    price: 240,
    color_name: "Charcoal / Cream",
    fabric: "580 GSM Melton Wool & Leather Trim",
    clip_path:
      "polygon(52.39% 1.70%,50.43% 3.77%,52.20% 2.26%,54.55% 2.26%,55.53% 3.40%,55.53% 4.91%,53.57% 7.17%,53.57% 9.43%,50.63% 10.57%,47.68% 14.34%,46.31% 14.53%,42.78% 17.74%,41.60% 17.92%,29.24% 24.53%,27.08% 26.60%,24.92% 29.81%,22.17% 37.55%,19.23% 47.92%,15.70% 65.85%,14.72% 76.23%,14.52% 84.72%,15.11% 90.38%,16.68% 92.26%,17.07% 93.40%,17.07% 97.74%,17.66% 98.30%,20.02% 98.68%,25.12% 98.68%,25.71% 98.11%,26.10% 93.40%,27.86% 90.94%,28.45% 88.30%,30.02% 88.30%,30.42% 88.68%,30.61% 92.83%,31.40% 93.58%,60.44% 93.96%,63.19% 93.58%,75.16% 93.77%,75.94% 93.02%,76.33% 88.49%,78.30% 88.30%,78.89% 90.94%,80.85% 93.58%,81.44% 98.30%,82.03% 98.87%,89.29% 98.49%,90.07% 97.92%,90.07% 93.21%,91.84% 90.75%,92.03% 78.49%,90.66% 63.58%,87.91% 49.06%,83.40% 32.83%,81.44% 28.49%,78.10% 24.72%,65.74% 17.92%,64.36% 17.55%,61.03% 14.53%,59.65% 14.34%,56.51% 10.19%,53.96% 9.25%,53.96% 7.36%,55.73% 5.28%,55.93% 3.40%,54.55% 1.89%)",
  },
  {
    index: 6,
    slug: "rack-no-restocks-ls",
    name: "Limited Run Longsleeve",
    subtitle: "Showroom Rack Edition",
    price: 72,
    color_name: "Slate Charcoal",
    fabric: "310 GSM Heavy Cotton",
    clip_path:
      "polygon(53.85% 1.13%,52.47% 2.08%,51.88% 3.21%,52.28% 3.21%,53.45% 1.70%,55.61% 1.70%,56.59% 2.64%,56.59% 4.34%,54.83% 6.42%,54.83% 8.30%,51.88% 9.43%,48.74% 13.58%,46.39% 15.47%,45.41% 15.47%,34.22% 20.94%,30.49% 23.21%,28.73% 25.28%,26.18% 31.13%,24.02% 37.74%,22.45% 44.53%,19.31% 63.77%,18.33% 75.66%,18.13% 86.42%,18.72% 91.51%,19.70% 93.21%,19.51% 97.55%,20.88% 98.30%,27.35% 98.87%,28.34% 94.34%,30.10% 94.15%,30.69% 95.85%,30.69% 97.92%,31.28% 98.30%,48.16% 97.92%,51.10% 97.17%,55.22% 97.17%,57.57% 97.92%,65.82% 97.74%,77.79% 98.30%,78.18% 94.72%,79.95% 94.53%,81.12% 98.87%,85.83% 98.68%,88.58% 98.11%,88.78% 93.21%,89.56% 91.89%,90.15% 87.17%,90.15% 79.81%,89.36% 68.11%,86.42% 45.85%,82.69% 30.19%,80.53% 25.28%,78.77% 23.21%,65.03% 15.85%,63.27% 15.47%,61.11% 13.58%,58.16% 9.43%,55.22% 8.30%,55.22% 6.60%,56.99% 4.34%,56.99% 2.64%,55.81% 1.32%)",
  },
  {
    index: 7,
    slug: "rack-arch-hoodie",
    name: "Arch Heavyweight Hoodie",
    subtitle: "Showroom Rack Edition",
    price: 118,
    color_name: "Carbon Black",
    fabric: "480 GSM Loopback French Terry",
    clip_path:
      "polygon(48.82% 2.08%,47.06% 3.96%,48.82% 2.45%,50.78% 2.45%,51.96% 3.40%,51.96% 5.47%,50.20% 7.36%,50.20% 9.43%,47.84% 10.38%,41.37% 10.75%,34.50% 12.26%,33.52% 13.21%,33.12% 15.47%,30.57% 20.94%,30.57% 22.26%,25.27% 25.66%,23.70% 27.92%,21.55% 32.83%,16.44% 48.49%,12.32% 68.49%,11.15% 78.11%,10.75% 85.28%,11.34% 90.94%,12.52% 92.45%,12.13% 97.55%,20.37% 99.25%,20.96% 98.68%,22.14% 94.15%,23.70% 92.83%,24.29% 91.70%,25.86% 91.70%,27.04% 93.96%,27.83% 98.11%,34.30% 97.17%,46.08% 96.23%,57.85% 96.42%,72.37% 98.11%,74.14% 92.08%,74.53% 91.70%,76.10% 91.70%,76.69% 93.02%,78.45% 94.91%,79.83% 99.25%,87.68% 98.11%,88.27% 97.74%,87.87% 92.45%,89.05% 91.13%,89.44% 88.11%,89.44% 81.70%,88.66% 73.21%,87.28% 63.96%,83.95% 48.68%,79.24% 33.21%,76.69% 27.92%,74.92% 25.47%,69.62% 22.08%,69.62% 20.75%,67.27% 15.66%,66.68% 13.21%,65.31% 12.08%,62.56% 11.32%,52.94% 10.38%,50.78% 9.62%,50.59% 7.36%,52.16% 5.85%,52.55% 3.77%,52.35% 3.21%,50.59% 1.89%)",
  },
  {
    index: 8,
    slug: "rack-barbed-heart-tee",
    name: "Atelier Graphic Tee",
    subtitle: "Showroom Rack Edition",
    price: 58,
    color_name: "Obsidian Black",
    fabric: "280 GSM Combed Cotton",
    clip_path:
      "polygon(45.96% 1.32%,44.00% 3.02%,44.19% 3.40%,45.96% 1.70%,47.53% 1.70%,48.90% 2.83%,48.90% 4.53%,47.14% 6.42%,46.94% 8.68%,44.00% 9.81%,41.64% 13.21%,38.70% 15.85%,37.32% 16.04%,23.98% 22.64%,21.62% 24.72%,17.90% 30.75%,7.30% 51.70%,21.62% 59.62%,20.84% 75.09%,21.04% 98.87%,33.59% 98.68%,38.50% 99.25%,44.39% 98.30%,50.08% 98.30%,53.61% 99.06%,62.64% 98.68%,72.84% 99.06%,73.23% 98.87%,73.63% 88.68%,73.04% 60.00%,86.77% 52.26%,86.77% 51.70%,76.77% 31.51%,73.04% 25.28%,69.90% 22.45%,57.14% 16.04%,55.97% 16.04%,53.22% 13.77%,50.47% 9.81%,47.53% 8.68%,47.53% 6.42%,49.10% 4.91%,49.49% 3.40%,48.12% 1.51%,46.94% 1.13%)",
  },
  {
    index: 9,
    slug: "rack-black-zip-hoodie",
    name: "Obsidian Zip Hoodie",
    subtitle: "Showroom Rack Edition",
    price: 124,
    color_name: "Jet Charcoal",
    fabric: "500 GSM Heavyweight Terry",
    clip_path:
      "polygon(45.25% 1.51%,43.29% 3.21%,43.49% 3.58%,45.25% 1.89%,47.02% 1.89%,48.19% 3.02%,48.19% 4.91%,46.43% 6.79%,46.43% 9.06%,43.29% 10.38%,34.46% 11.13%,29.75% 12.26%,28.57% 13.77%,28.18% 15.85%,25.63% 20.94%,25.63% 22.26%,20.13% 25.85%,16.60% 32.64%,13.27% 43.40%,10.32% 55.47%,7.18% 73.77%,6.59% 79.81%,6.59% 87.36%,7.18% 91.13%,8.56% 92.64%,8.36% 97.55%,8.75% 98.11%,16.60% 98.87%,17.97% 93.40%,19.15% 92.45%,19.94% 90.75%,21.70% 90.94%,22.88% 96.98%,23.47% 97.36%,35.44% 96.23%,45.45% 96.42%,46.04% 98.11%,46.62% 97.92%,46.62% 96.60%,47.41% 96.23%,56.44% 96.23%,69.00% 97.36%,69.58% 96.60%,70.57% 91.13%,72.33% 90.94%,73.31% 92.83%,74.29% 93.58%,75.86% 99.06%,83.32% 98.30%,83.71% 97.92%,83.71% 92.83%,84.89% 91.51%,85.48% 88.87%,85.68% 81.13%,85.09% 72.83%,82.34% 55.66%,79.20% 42.45%,76.06% 32.26%,72.72% 25.85%,67.43% 22.26%,67.43% 20.94%,66.05% 18.87%,64.29% 13.02%,61.73% 11.70%,56.83% 10.94%,50.35% 10.57%,48.98% 9.62%,47.02% 9.25%,46.82% 6.98%,48.59% 5.09%,48.78% 3.21%,47.21% 1.51%)",
  },
];

function spriteStyle(k: number, w: number, h: number, clipPath: string) {
  const col = k % 5;
  const row = Math.floor(k / 5);
  const xb = col * CW - PAD;
  const yb = ROWY[row];
  const sx = w / BW;
  const sy = h / CH;
  return {
    backgroundImage: `url("${SHEET_URL}")`,
    backgroundSize: `${SW * sx}px ${SH * sy}px`,
    backgroundPosition: `${-xb * sx}px ${-yb * sy}px`,
    backgroundRepeat: "no-repeat" as const,
    clipPath,
  };
}

interface InteractiveRackHeroProps {
  products: Product[];
  onQuickView: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    sourceEl: HTMLElement | null
  ) => void;
}

export default function InteractiveRackHero({
  onAddToCart,
}: InteractiveRackHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const detailVisualRef = useRef<HTMLDivElement>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const [openIdx, setOpenIdx] = useState<number>(-1);
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [stageWidth, setStageWidth] = useState<number>(1240);

  const count = HANGING_GARMENTS.length;
  const activeGarment = openIdx >= 0 ? HANGING_GARMENTS[openIdx] : null;
  const hoveredGarment =
    openIdx < 0 && hoveredIdx >= 0 ? HANGING_GARMENTS[hoveredIdx] : null;

  useEffect(() => {
    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const openGarment = useCallback((idx: number) => {
    setOpenIdx(idx);
    setHoveredIdx(idx);
    setSelectedSize("M");
  }, []);

  const closeGarment = useCallback(() => {
    setOpenIdx(-1);
    setHoveredIdx(-1);
  }, []);

  const stepGarment = useCallback(
    (dir: number) => {
      setOpenIdx((prev) => {
        if (prev < 0) return prev;
        const next = (prev + dir + count) % count;
        setHoveredIdx(next);
        return next;
      });
    },
    [count]
  );

  useEffect(() => {
    if (openIdx < 0 || !detailPanelRef.current) return;
    gsap.fromTo(
      detailPanelRef.current,
      { opacity: 0, scale: 0.9, y: 18 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
      }
    );
  }, [openIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if (openIdx < 0) {
        if (e.key === "ArrowRight") {
          setHoveredIdx((prev) => (prev < 0 ? 0 : Math.min(count - 1, prev + 1)));
        } else if (e.key === "ArrowLeft") {
          setHoveredIdx((prev) => (prev < 0 ? count - 1 : Math.max(0, prev - 1)));
        } else if (e.key === "Enter" && hoveredIdx >= 0) {
          openGarment(hoveredIdx);
        }
      } else {
        if (e.key === "ArrowRight") {
          stepGarment(1);
        } else if (e.key === "ArrowLeft") {
          stepGarment(-1);
        } else if (e.key === "Escape") {
          closeGarment();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openIdx, hoveredIdx, count, openGarment, stepGarment, closeGarment]);

  // Responsive geometry matching the authentic Offcut hanging rail proportions
  const usableWidth = Math.max(320, Math.min(stageWidth - 110, 1140));
  const baseSlot = Math.min(104, usableWidth / count);
  const spread = Math.min(92, Math.max(52, usableWidth * 0.082));
  const garmentW = Math.round(Math.min(289, Math.max(175, stageWidth * 0.22)));
  const garmentH = Math.round(garmentW * (300 / 289));
  const detailW = 310;
  const detailH = Math.round(detailW * (492 / 473));
  const centerX = stageWidth / 2;

  const getGarmentX = (k: number) => {
    let x = centerX + (k - (count - 1) / 2) * baseSlot;
    if (hoveredIdx >= 0 && k !== hoveredIdx) {
      x += Math.sign(k - hoveredIdx) * spread;
    }
    return x;
  };

  const pad2 = (n: number) => String(n).padStart(2, "0");

  const handleAddRackGarment = (g: HangingGarment) => {
    const productPayload: Product = {
      slug: g.slug,
      sort_order: g.index,
      name: g.name,
      subtitle: g.subtitle,
      category: "Tees",
      price: g.price,
      original_price: null,
      color_name: g.color_name,
      color_hex: "#1A1A1D",
      image: "/asset/cover.jpg",
      gallery: ["/asset/cover.jpg"],
      sizes: ["S", "M", "L", "XL"],
      badge: "RACK DROP",
      fabric: g.fabric,
      description: g.subtitle,
      featured: true,
      stock: 12,
    };
    onAddToCart(productPayload, selectedSize, detailVisualRef.current);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[96vh] flex-col justify-between overflow-hidden pt-24 pb-10"
    >
      {/* Editorial Menswear Showroom Backdrop from Internet */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85"
          alt="Prime Threads Showroom Backdrop"
          className="h-full w-full object-cover object-center opacity-22 grayscale-[40%] scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(20,20,22,0.9) 0%, rgba(20,20,22,0.72) 48%, rgba(20,20,22,0.97) 100%)",
          }}
        />
      </div>

      {/* Ambient Charcoal / White / Signal Orange Lighting */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 50% at 50% 34%, rgba(255, 90, 31, 0.14), transparent 62%), radial-gradient(ellipse 75% 55% at 50% 20%, rgba(255, 255, 255, 0.06), transparent 60%)",
        }}
      />

      {/* Interactive Three.js 3D Textile & Particle Canvas */}
      <ThreeHeroCanvas />

      {/* Top Editorial Header with Main Logo */}
      <div
        className={cn(
          "relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-4 text-center transition-all duration-700 sm:px-6",
          openIdx >= 0 && "pointer-events-none opacity-15 blur-[2px]"
        )}
      >
        <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1B1B20]/85 px-3.5 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#FF5A1F]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-200">
            Interactive Showroom Rack &bull; {count} Hanging Pieces
          </span>
        </div>

        <h1 className="hero-reveal mt-3 flex items-center justify-center">
          <span className="sr-only">PRIME THREADS</span>
          <img
            src="/asset/main%20logo.jpg"
            alt="PRIME THREADS"
            className="h-20 w-64 object-cover object-center mix-blend-screen sm:h-24 sm:w-80 lg:h-28 lg:w-96"
          />
        </h1>
        <p className="hero-reveal mx-auto mt-1 max-w-xl text-xs uppercase tracking-[0.2em] text-zinc-300 sm:text-sm">
          Hover the rail to part the garments &bull; Click any piece to inspect
          &amp; add to bag
        </p>
      </div>

      {/* INTERACTIVE HANGING GARMENT RACK STAGE */}
      <div
        ref={stageRef}
        onPointerLeave={() => {
          if (openIdx < 0) setHoveredIdx(-1);
        }}
        className="relative z-10 mx-auto my-2 w-full max-w-[1380px] flex-1"
        style={{ minHeight: `${Math.max(410, garmentH + 135)}px` }}
      >
        {/* Overhead Metallic Chrome Rail */}
        <div
          className={cn(
            "pointer-events-none absolute left-6 right-6 top-11 h-3 rounded-full transition-all duration-700 sm:left-16 sm:right-16",
            openIdx >= 0 && "opacity-15 blur-[2px]"
          )}
          style={{
            background:
              "linear-gradient(180deg, #ffffff 0%, #c4c7ce 26%, #4c4f57 54%, #9da1a8 78%, #eceef0 100%)",
            boxShadow:
              "0 14px 28px rgba(0, 0, 0, 0.72), 0 0 24px rgba(255, 90, 31, 0.16)",
          }}
        >
          <span
            className="absolute -left-3 -top-2.5 h-8 w-4 rounded-md"
            style={{
              background:
                "linear-gradient(90deg, #64676e, #f7f7f5 45%, #55585f)",
              boxShadow: "0 6px 14px rgba(0,0,0,0.65)",
            }}
          />
          <span
            className="absolute -right-3 -top-2.5 h-8 w-4 rounded-md"
            style={{
              background:
                "linear-gradient(90deg, #64676e, #f7f7f5 45%, #55585f)",
              boxShadow: "0 6px 14px rgba(0,0,0,0.65)",
            }}
          />
        </div>

        {/* Real Cut-Out Hanging Garments Layer */}
        <div
          className={cn(
            "absolute inset-0 transition-all duration-700",
            openIdx >= 0 && "pointer-events-none opacity-10 blur-[3px]"
          )}
        >
          {HANGING_GARMENTS.map((garment, k) => {
            const x = getGarmentX(k);
            const isFaced = k === hoveredIdx;
            const isHidden = k === openIdx;
            const zIndex = isFaced ? 30 : 10 + k;

            return (
              <div
                key={garment.slug}
                onPointerEnter={() => {
                  if (openIdx < 0) setHoveredIdx(k);
                }}
                onClick={() => openGarment(k)}
                style={{
                  left: `${x}px`,
                  top: "30px",
                  width: `${garmentW}px`,
                  height: `${garmentH}px`,
                  marginLeft: `${-garmentW / 2}px`,
                  zIndex,
                  visibility: isHidden ? "hidden" : "visible",
                  perspective: "950px",
                  transition: "left 0.75s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }}
                className="absolute cursor-pointer select-none"
              >
                <div
                  style={{
                    ...spriteStyle(k, garmentW, garmentH, garment.clip_path),
                    transformOrigin: "50% 4%",
                    transform: isFaced
                      ? "rotateY(0deg) scale(1.04)"
                      : "rotateY(-74deg)",
                    filter: isFaced
                      ? "brightness(1.05) drop-shadow(0 26px 32px rgba(0,0,0,0.8)) drop-shadow(0 0 22px rgba(255,90,31,0.38))"
                      : "brightness(0.8) drop-shadow(0 18px 18px rgba(0,0,0,0.62))",
                    transition:
                      "transform 0.75s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.6s ease",
                  }}
                  className="h-full w-full"
                />
              </div>
            );
          })}
        </div>

        {/* Floating Hover Caption Below the Rack */}
        <div
          style={{
            left: hoveredGarment ? `${getGarmentX(hoveredIdx)}px` : "50%",
            top: `${garmentH + 46}px`,
            transition:
              "left 0.75s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease",
          }}
          className={cn(
            "pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap text-center",
            hoveredGarment ? "opacity-100" : "opacity-0"
          )}
        >
          {hoveredGarment && (
            <div className="inline-flex flex-col items-center rounded-2xl border border-white/15 bg-[#141416]/90 px-5 py-2.5 backdrop-blur-xl shadow-charcoal-xl">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                {pad2(hoveredIdx + 1)} / {pad2(count)} &bull;{" "}
                {hoveredGarment.fabric}
              </span>
              <span className="mt-0.5 text-sm font-bold text-white">
                {hoveredGarment.name} — {formatPrice(hoveredGarment.price)}
              </span>
            </div>
          )}
        </div>

        {/* CENTERED GARMENT INSPECT OVERLAY */}
        {activeGarment && (
          <div className="absolute inset-0 z-30 flex items-center justify-center px-4">
            <div
              onClick={closeGarment}
              className="absolute inset-0 cursor-pointer"
              aria-label="Close garment inspection"
            />

            <button
              type="button"
              onClick={closeGarment}
              className="absolute right-4 top-0 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#141416]/90 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#141416] cursor-pointer sm:right-8"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepGarment(-1);
              }}
              aria-label="Previous garment"
              className="relative z-40 mr-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#141416]/85 text-white backdrop-blur-md transition-all hover:border-[#FF5A1F] hover:bg-[#FF5A1F] shadow-charcoal-xl cursor-pointer sm:mr-6 sm:h-12 sm:w-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              ref={detailPanelRef}
              onClick={(e) => e.stopPropagation()}
              className="border-beam-wrap relative z-40 w-full max-w-2xl rounded-3xl p-[1.5px] shadow-[0_34px_95px_-16px_rgba(0,0,0,0.95),0_0_54px_-14px_rgba(255,90,31,0.38)]"
            >
              <div className="relative z-10 grid grid-cols-1 items-center overflow-hidden rounded-[22px] bg-[#18181D] sm:grid-cols-12">
                {/* Zoomed Cut-Out Garment */}
                <div className="flex items-center justify-center bg-[radial-gradient(ellipse_at_center,#26262d_0%,#141416_75%)] p-5 sm:col-span-6">
                  <div
                    ref={detailVisualRef}
                    style={{
                      width: `${detailW}px`,
                      height: `${detailH}px`,
                      ...spriteStyle(
                        activeGarment.index,
                        detailW,
                        detailH,
                        activeGarment.clip_path
                      ),
                      filter:
                        "drop-shadow(0 28px 36px rgba(0,0,0,0.85)) drop-shadow(0 0 20px rgba(255,90,31,0.22))",
                    }}
                  />
                </div>

                {/* Details & Add to Bag */}
                <div className="flex flex-col justify-between gap-4 p-5 sm:col-span-6 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#FF5A1F]">
                        {pad2(openIdx + 1)} / {pad2(count)}
                      </span>
                      <span className="rounded-full bg-[#FF5A1F]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF5A1F]">
                        Rack Drop
                      </span>
                    </div>

                    <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      {activeGarment.name}
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      {activeGarment.fabric}
                    </p>

                    <div className="mt-3 flex items-baseline gap-2.5">
                      <span className="font-mono text-2xl font-bold text-white">
                        {formatPrice(activeGarment.price)}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {activeGarment.color_name}
                      </span>
                    </div>

                    <div className="mt-4">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                        Select Size
                      </span>
                      <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                        {["S", "M", "L", "XL"].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSelectedSize(sz)}
                            className={cn(
                              "rounded-lg border py-2 font-mono text-xs font-semibold transition-all cursor-pointer",
                              selectedSize === sz
                                ? "border-[#FF5A1F] bg-[#F7F7F5] text-[#141416]"
                                : "border-white/12 bg-[#141416] text-zinc-300 hover:border-white/40"
                            )}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <MagneticButton
                    variant="orange"
                    onClick={() => handleAddRackGarment(activeGarment)}
                    className="w-full py-3.5"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Add to Bag — {formatPrice(activeGarment.price)}
                  </MagneticButton>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepGarment(1);
              }}
              aria-label="Next garment"
              className="relative z-40 ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#141416]/85 text-white backdrop-blur-md transition-all hover:border-[#FF5A1F] hover:bg-[#FF5A1F] shadow-charcoal-xl cursor-pointer sm:ml-6 sm:h-12 sm:w-12"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div
        className={cn(
          "relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-4 px-4 transition-all duration-500",
          openIdx >= 0 && "pointer-events-none opacity-0"
        )}
      >
        <MagneticButton
          variant="orange"
          onClick={() => {
            document
              .getElementById("collection")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          Shop Full Collection
          <ArrowDownRight className="h-4 w-4" />
        </MagneticButton>

        <MagneticButton
          variant="white"
          onClick={() => openGarment(hoveredIdx >= 0 ? hoveredIdx : 0)}
        >
          Inspect Hanging Piece
        </MagneticButton>
      </div>
    </section>
  );
}
