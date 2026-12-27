"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MailCheck,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import type { PaymentMethod } from "@/lib/db";
import MagneticButton from "./MagneticButton";

export interface CartItem {
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  size: string;
  color_name: string;
  image: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (slug: string, size: string, delta: number) => void;
  onRemove: (slug: string, size: string) => void;
  onClear: () => void;
}

const FREE_SHIPPING_THRESHOLD = 200;
const RECENT_ORDERS_KEY = "prime_threads_recent_orders_v1";

export default function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [step, setStep] = useState<"bag" | "shipping" | "payment" | "success">(
    "bag"
  );
  const [submitting, setSubmitting] = useState(false);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");

  // Dummy payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState("08 / 29");
  const [cardCvc, setCardCvc] = useState("842");
  const [bkashPhone, setBkashPhone] = useState("01711-000000");

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: "power2.out" }
      );
      gsap.fromTo(
        drawerRef.current,
        { x: "100%" },
        { x: "0%", duration: 0.45, ease: "power3.out" }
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
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discount = promoApplied === "PRIME10" ? Math.round(subtotal * 0.1) : 0;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 14;
  const total = Math.max(0, subtotal - discount + shipping);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === "PRIME10") {
      setPromoApplied("PRIME10");
      setPromoError(null);
    } else {
      setPromoError("Try code PRIME10 for 10% off");
    }
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setStep("payment");
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      // Smooth realistic payment authorization delay
      await new Promise((r) => window.setTimeout(r, 900));

      const orderItems = items.map((i) => ({
        slug: i.slug,
        name: i.name,
        size: i.size,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          shipping_address: shippingAddress,
          city,
          items: orderItems,
          subtotal,
          discount,
          shipping,
          total,
          promo_code: promoApplied,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not complete payment.");
        return;
      }

      // Save locally too so /track works seamlessly even without Postgres
      try {
        const existing = JSON.parse(
          window.localStorage.getItem(RECENT_ORDERS_KEY) || "[]"
        );
        const record = {
          order_code: data.order_code,
          customer_name: customerName,
          customer_email: customerEmail,
          shipping_address: shippingAddress,
          city,
          items: orderItems,
          subtotal,
          discount,
          shipping,
          total,
          promo_code: promoApplied,
          payment_method: paymentMethod,
          payment_status: paymentMethod === "cod" ? "cod_pending" : "paid",
          status: "confirmed",
          created_at: new Date().toISOString(),
        };
        window.localStorage.setItem(
          RECENT_ORDERS_KEY,
          JSON.stringify([record, ...existing].slice(0, 15))
        );
      } catch {
        // ignore storage errors
      }

      setOrderCode(data.order_code);
      setStep("success");
      onClear();
    } catch {
      setFormError("Network error while authorizing payment.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    if (step === "success") {
      setStep("bag");
      setOrderCode(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        ref={backdropRef}
        onClick={resetAndClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <div
        ref={drawerRef}
        className="shadow-cart-drawer relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#16161A]"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF5A1F]/15 text-[#FF5A1F]">
              {step === "payment" ? (
                <Lock className="h-4 w-4" />
              ) : (
                <ShoppingBag className="h-4 w-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
                {step === "bag"
                  ? "Your Bag"
                  : step === "shipping"
                  ? "Step 1 / 2 — Shipping"
                  : step === "payment"
                  ? "Step 2 / 2 — Payment"
                  : "Order Confirmed"}
              </h2>
              <p className="font-mono text-[11px] text-zinc-400">
                {step === "success"
                  ? "Receipt dispatched"
                  : `${items.reduce((a, b) => a + b.quantity, 0)} pieces • ${formatPrice(total)}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close bag"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-zinc-300 transition-colors hover:bg-white hover:text-[#141416] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {step === "bag" && (
          <div className="border-b border-white/8 bg-[#121215] px-6 py-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300">
                {remainingForFree === 0
                  ? "Complimentary Express Shipping unlocked"
                  : `Add ${formatPrice(remainingForFree)} for free express shipping`}
              </span>
              <span className="font-mono text-[11px] text-[#FF5A1F]">
                {Math.round(progressPct)}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#FF8A5B] transition-all duration-500 ease-out shadow-[0_0_12px_rgba(255,90,31,0.7)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === "success" ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF5A1F]/15 text-[#FF5A1F] shadow-orange-glow">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                Payment Authorized
              </h3>
              <p className="mt-2 max-w-xs text-sm text-zinc-400">
                Thank you, {customerName || "Member"}. Your Prime Threads order
                is confirmed and inventory has been reserved.
              </p>

              {orderCode && (
                <div className="mt-5 w-full rounded-2xl border border-white/12 bg-[#111114] p-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                    Order Reference
                  </span>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#FF5A1F]">
                    {orderCode}
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-2 border-t border-white/8 pt-3 text-[11px] text-zinc-400">
                    <MailCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      Confirmation sent to{" "}
                      <strong className="text-zinc-200">
                        {customerEmail || "your email"}
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-6 flex w-full flex-col gap-3">
                {orderCode && (
                  <Link
                    href={`/track?code=${encodeURIComponent(orderCode)}`}
                    onClick={resetAndClose}
                    className="shimmer-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5A1F] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-orange-glow"
                  >
                    <Truck className="h-4 w-4" />
                    Track Order Live
                  </Link>
                )}
                <MagneticButton
                  variant="white"
                  onClick={resetAndClose}
                  className="w-full"
                >
                  Continue Exploring
                </MagneticButton>
              </div>
            </div>
          ) : step === "payment" ? (
            <form
              id="prime-payment-form"
              onSubmit={handleCompletePayment}
              className="space-y-5"
            >
              <button
                type="button"
                onClick={() => setStep("shipping")}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 hover:text-[#FF5A1F] cursor-pointer"
              >
                &larr; Edit Shipping
              </button>

              {/* Payment Method Switcher */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "card" as const, label: "Card", icon: CreditCard },
                  { id: "bkash" as const, label: "bKash", icon: Smartphone },
                  { id: "cod" as const, label: "COD", icon: Banknote },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-white shadow-[0_8px_22px_-8px_rgba(255,90,31,0.5)]"
                          : "border-white/12 bg-[#111114] text-zinc-400 hover:border-white/30 hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          active ? "text-[#FF5A1F]" : "text-zinc-400"
                        )}
                      />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === "card" && (
                <div className="space-y-4">
                  {/* Sleek Charcoal / White / Orange Virtual Card Preview */}
                  <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#23232A] via-[#151519] to-[#0E0E10] p-5 shadow-charcoal-xl">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                        Demo Card Gateway
                      </span>
                      <span className="font-mono text-xs font-bold text-white">
                        VISA
                      </span>
                    </div>
                    <p className="mt-5 font-mono text-base tracking-[0.16em] text-white">
                      {cardNumber || "4242 •••• •••• 4242"}
                    </p>
                    <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-zinc-400">
                      <span className="uppercase truncate max-w-[170px]">
                        {customerName || "PRIME MEMBER"}
                      </span>
                      <span>{cardExpiry || "08 / 29"}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                      Card Number (Test Mode)
                    </label>
                    <input
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                        Expiry
                      </label>
                      <input
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                        CVC
                      </label>
                      <input
                        required
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === "bkash" && (
                <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121216] p-4">
                  <p className="text-xs text-zinc-300">
                    Enter your bKash wallet number for instant demo
                    verification.
                  </p>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                      bKash Account Number
                    </label>
                    <input
                      required
                      value={bkashPhone}
                      onChange={(e) => setBkashPhone(e.target.value)}
                      placeholder="017XX-XXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#18181D] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === "cod" && (
                <div className="rounded-2xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 p-4 text-xs leading-relaxed text-zinc-200">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF5A1F]">
                    Cash on Delivery Selected
                  </p>
                  <p className="mt-1">
                    Pay <strong className="text-white">{formatPrice(total)}</strong>{" "}
                    in cash when our express courier delivers to{" "}
                    <strong className="text-white">{city}</strong>.
                  </p>
                </div>
              )}

              {formError && (
                <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">
                  {formError}
                </p>
              )}
            </form>
          ) : step === "shipping" ? (
            <form
              id="prime-shipping-form"
              onSubmit={handleContinueToPayment}
              className="space-y-4"
            >
              <button
                type="button"
                onClick={() => setStep("bag")}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 hover:text-[#FF5A1F] cursor-pointer"
              >
                &larr; Back to Bag
              </button>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Full Name
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@primethreads.com"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Shipping Address
                </label>
                <input
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="48 Mercer Street, Suite 4B"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  City / Postal Code
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Dhaka 1212"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111114] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#1C1C21] text-zinc-500">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-medium text-white">
                Your bag is currently empty
              </p>
              <p className="mt-1 max-w-[230px] text-xs text-zinc-400">
                Explore our heavyweight contrast shackets and merino-blend
                quarter-zips.
              </p>
              <MagneticButton
                variant="white"
                onClick={onClose}
                className="mt-6"
              >
                Shop Collection
              </MagneticButton>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.slug}-${item.size}`}
                  className="flex gap-3.5 rounded-2xl border border-white/8 bg-[#1C1C22] p-3 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.75)] transition-all hover:border-white/18"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 shrink-0 rounded-xl object-cover bg-[#111114]"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          {item.name}
                        </h4>
                        <p className="font-mono text-[11px] text-zinc-400">
                          Size {item.size} &bull; {item.color_name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.slug, item.size)}
                        aria-label={`Remove ${item.name}`}
                        className="text-zinc-500 transition-colors hover:text-[#FF5A1F] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#141416] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.slug, item.size, -1)}
                          className="text-zinc-400 hover:text-white cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[18px] text-center font-mono text-xs text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.slug, item.size, 1)}
                          className="text-zinc-400 hover:text-white cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold text-white">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code */}
              <form
                onSubmit={handleApplyPromo}
                className="flex items-center gap-2 pt-2"
              >
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (PRIME10)"
                    className="w-full rounded-xl border border-white/12 bg-[#111114] py-2 pl-9 pr-3 font-mono text-xs text-white placeholder-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-white hover:text-[#141416] cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {promoApplied && (
                <p className="font-mono text-[11px] text-[#FF5A1F]">
                  Code PRIME10 applied — 10% off your order!
                </p>
              )}
              {promoError && (
                <p className="font-mono text-[11px] text-zinc-400">
                  {promoError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== "success" && (
          <div className="border-t border-white/10 bg-[#121215] px-6 py-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="font-mono text-zinc-200">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#FF5A1F]">
                  <span>Discount (PRIME10)</span>
                  <span className="font-mono">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Express Shipping</span>
                <span className="font-mono text-zinc-200">
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-semibold text-white">
                <span>Total</span>
                <span className="font-mono text-base text-white">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {step === "bag" ? (
              <MagneticButton
                variant="orange"
                onClick={() => setStep("shipping")}
                className="mt-4 w-full py-3.5"
              >
                Proceed to Shipping
                <ArrowRight className="h-3.5 w-3.5" />
              </MagneticButton>
            ) : step === "shipping" ? (
              <MagneticButton
                variant="orange"
                type="submit"
                form="prime-shipping-form"
                className="mt-4 w-full py-3.5"
              >
                Continue to Payment
                <ArrowRight className="h-3.5 w-3.5" />
              </MagneticButton>
            ) : (
              <MagneticButton
                variant="orange"
                type="submit"
                form="prime-payment-form"
                disabled={submitting}
                className="mt-4 w-full py-3.5"
              >
                <Lock className="h-3.5 w-3.5" />
                {submitting
                  ? "Authorizing Payment..."
                  : paymentMethod === "cod"
                  ? `Confirm COD Order — ${formatPrice(total)}`
                  : `Pay Now — ${formatPrice(total)}`}
              </MagneticButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
