"use client";

import { useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
  variant?: "orange" | "white" | "ghost";
  shimmer?: boolean;
}

export default function MagneticButton({
  children,
  className,
  strength = 0.28,
  variant = "orange",
  shimmer = true,
  onClick,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    gsap.to(el, {
      x,
      y,
      duration: 0.35,
      ease: "power3.out",
    });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.6,
      ease: "elastic.out(1, 0.45)",
    });
  };

  const variantStyles = {
    orange:
      "bg-[#FF5A1F] text-white hover:bg-[#FF6E38] shadow-orange-glow border border-[#FF7A47]/40",
    white:
      "bg-[#F7F7F5] text-[#141416] hover:bg-white shadow-[0_14px_34px_-10px_rgba(255,255,255,0.28)] border border-white/40",
    ghost:
      "bg-[#1D1D22]/85 text-[#F7F7F5] hover:bg-[#26262D] border border-white/15 hover:border-[#FF5A1F]/60",
  }[variant];

  return (
    <button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        shimmer && "shimmer-btn",
        variantStyles,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
