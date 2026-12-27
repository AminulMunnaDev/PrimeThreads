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
  strength = 0.14,
  variant = "orange",
  shimmer = false,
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
      duration: 0.18,
      ease: "power2.out",
    });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.24,
      ease: "power2.out",
    });
  };

  const variantStyles = {
    orange:
      "bg-[#FF5A1F] text-white hover:bg-[#E64E17] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
    white:
      "bg-[#EDEDED] text-[#141415] hover:bg-white border border-white/10",
    ghost:
      "bg-[#232325] text-[#EDEDED] hover:bg-[#2C2C30] border border-[#EDEDED]/10",
  }[variant];

  return (
    <button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141415] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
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
