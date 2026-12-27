"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import MagneticButton from "./MagneticButton";

interface TrackedOrder {
  order_code: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  city: string;
  items: Array<{
    slug: string;
    name: string;
    size: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promo_code?: string | null;
  payment_method?: string;
  payment_status?: string;
  status: "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  created_at: string;
}

const STEPS = [
  { key: "confirmed", label: "Order Confirmed", icon: CheckCircle2 },
  { key: "processing", label: "Atelier Packing", icon: Package },
  { key: "shipped", label: "Express Courier", icon: Truck },
  { key: "delivered", label: "Delivered", icon: MapPin },
] as const;

const RECENT_ORDERS_KEY = "prime_threads_recent_orders_v1";

export default function OrderTracker({ initialCode }: { initialCode: string }) {
  const [query, setQuery] = useState(initialCode);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?code=${encodeURIComponent(code)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
        return;
      }

      // Check local browser orders (in case user placed an order while Postgres was offline)
      try {
        const localOrders = JSON.parse(
          window.localStorage.getItem(RECENT_ORDERS_KEY) || "[]"
        ) as TrackedOrder[];
        const found = localOrders.find(
          (o) => o.order_code.toUpperCase() === code
        );
        if (found) {
          setOrder(found);
          return;
        }
      } catch {
        // ignore storage errors
      }

      setOrder(null);
      setError(`No order found for "${code}". Try PT-WINTER-8421 to preview.`);
    } catch {
      setError("Unable to reach tracking service.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      lookup(initialCode);
    }
  }, [initialCode, lookup]);

  const currentStepIndex = order
    ? order.status === "cancelled"
      ? -1
      : STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="min-h-screen bg-[#141416] text-[#F7F7F5]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#111114]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#FF5A1F]" />
            Storefront
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <img
              src="/asset/main%20logo.jpg"
              alt="PRIME THREADS"
              className="h-9 w-32 object-cover object-center mix-blend-screen"
            />
          </Link>

          <Link
            href="/admin"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 hover:text-[#FF5A1F]"
          >
            Admin
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/35 bg-[#FF5A1F]/10 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FF5A1F]">
            <Truck className="h-3 w-3" />
            Live Dispatch Telemetry
          </span>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Track Your Order.
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
            Enter your Prime Threads order reference to check live packing and
            express courier progress.
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(query);
          }}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. PT-WINTER-8421"
              className="w-full rounded-full border border-white/15 bg-[#1B1B20] py-3.5 pl-11 pr-5 font-mono text-sm uppercase text-white placeholder-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
            />
          </div>
          <MagneticButton variant="orange" type="submit" disabled={loading}>
            {loading ? "Locating..." : "Track Order"}
          </MagneticButton>
        </form>

        {/* Quick Demo Codes */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
          <span>Try sample:</span>
          {["PT-WINTER-8421", "PT-WINTER-8390", "PT-WINTER-8312"].map(
            (sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  lookup(sample);
                }}
                className="rounded-full border border-white/10 bg-[#1B1B20] px-3 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-[#FF5A1F] hover:text-white cursor-pointer"
              >
                {sample}
              </button>
            )
          )}
        </div>

        {error && (
          <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Tracked Order Result Card */}
        {order && (
          <div className="mt-10 space-y-6">
            {/* Crisp White 30% Contrast Summary Banner */}
            <div className="rounded-3xl bg-[#F7F7F5] p-6 text-[#141416] sm:p-8 shadow-charcoal-xl">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5A1F]">
                    Order Reference
                  </span>
                  <h2 className="mt-1 font-mono text-2xl font-extrabold text-[#141416] sm:text-3xl">
                    {order.order_code}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-600">
                    Placed on{" "}
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    &bull; {order.customer_name}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-1.5 sm:items-end">
                  <span className="rounded-full bg-[#141416] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
                    {order.status}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-600">
                    <CreditCard className="h-3.5 w-3.5 text-[#FF5A1F]" />
                    {(order.payment_method || "card").toUpperCase()} &bull;{" "}
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>

              {/* 4-Stage Progress Stepper */}
              {order.status === "cancelled" ? (
                <div className="mt-6 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm font-medium text-red-700">
                  This order was cancelled. Contact client concierge for
                  assistance.
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const completed = idx <= currentStepIndex;
                    const active = idx === currentStepIndex;
                    return (
                      <div
                        key={step.key}
                        className={cn(
                          "rounded-2xl border p-4 transition-all",
                          active
                            ? "border-[#FF5A1F] bg-[#141416] text-white shadow-orange-glow"
                            : completed
                            ? "border-black/15 bg-white text-[#141416]"
                            : "border-black/8 bg-black/[0.03] text-zinc-400"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <Icon
                            className={cn(
                              "h-5 w-5",
                              active
                                ? "text-[#FF5A1F]"
                                : completed
                                ? "text-[#FF5A1F]"
                                : "text-zinc-400"
                            )}
                          />
                          <span className="font-mono text-[10px] font-bold">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="mt-3 text-xs font-bold">{step.label}</p>
                        <p
                          className={cn(
                            "mt-0.5 font-mono text-[10px]",
                            active ? "text-[#FF5A1F]" : "opacity-65"
                          )}
                        >
                          {active
                            ? "Current Stage"
                            : completed
                            ? "Completed"
                            : "Pending"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Items & Delivery Details */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="rounded-3xl border border-white/10 bg-[#19191E] p-6 md:col-span-7 shadow-charcoal-xl">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                  Reserved Pieces ({order.items.length})
                </h3>
                <div className="mt-4 space-y-3.5">
                  {order.items.map((item, i) => (
                    <div
                      key={`${item.slug}-${item.size}-${i}`}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[#141416] p-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-14 rounded-xl object-cover bg-[#111114]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.name}
                          </p>
                          <p className="font-mono text-xs text-zinc-400">
                            Size {item.size} &bull; Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-white">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/10 bg-[#19191E] p-6 md:col-span-5 shadow-charcoal-xl">
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                    Delivery Destination
                  </h3>
                  <p className="mt-3 text-sm font-semibold text-white">
                    {order.customer_name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {order.shipping_address}
                  </p>
                  <p className="text-xs text-zinc-400">{order.city}</p>
                  <p className="mt-2 font-mono text-[11px] text-zinc-500">
                    {order.customer_email}
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono text-zinc-200">
                      {formatPrice(order.subtotal)}
                    </span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#FF5A1F]">
                      <span>Discount ({order.promo_code || "PROMO"})</span>
                      <span className="font-mono">
                        -{formatPrice(order.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-400">
                    <span>Shipping</span>
                    <span className="font-mono text-zinc-200">
                      {order.shipping === 0
                        ? "FREE"
                        : formatPrice(order.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-bold text-white">
                    <span>Total Paid</span>
                    <span className="font-mono text-base">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[#141416] px-3.5 py-2.5 text-[11px] text-zinc-400">
                  <Clock className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  <span>Estimated delivery: 2–3 business days</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
