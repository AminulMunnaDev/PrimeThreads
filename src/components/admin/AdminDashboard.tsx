"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Database,
  DollarSign,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import type { Product, ProductCategory } from "@/lib/products";
import type { AdminOrder, OrderStatus } from "@/lib/admin-db";
import { cn, formatPrice } from "@/lib/utils";

interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockCount: number;
  avgOrderValue: number;
}

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialAdminEmail: string | null;
  initialData: {
    stats: AdminStats;
    products: Product[];
    orders: AdminOrder[];
    dbSource: "postgres" | "fallback";
  } | null;
}

type NavTab = "overview" | "orders" | "products" | "alerts";

const ASSET_CHOICES = [
  "/asset/hero1.jpg",
  "/asset/hero2.jpg",
  "/asset/1.jpg",
  "/asset/2.jpg",
  "/asset/3.jpg",
  "/asset/4.jpg",
  "/asset/5.jpg",
  "/asset/6.jpg",
  "/asset/7.jpg",
  "/asset/8.jpg",
  "/asset/9.jpg",
  "/asset/10.jpg",
  "/asset/11.jpg",
  "/asset/tshirt1.1.jpg",
  "/asset/cover.jpg",
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  confirmed: "bg-[#FF5A1F]/15 text-[#FF5A1F] border-[#FF5A1F]/35",
  processing: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  shipped: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  delivered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  cancelled: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
};

const EMPTY_FORM = {
  slug: "",
  name: "",
  subtitle: "Prime Threads Capsule",
  category: "Quarter-Zips" as Exclude<ProductCategory, "All">,
  price: 115,
  original_price: "",
  color_name: "Obsidian Black",
  color_hex: "#1A1A1D",
  image: "/asset/7.jpg",
  fabric: "420 GSM Brushed Cotton Twill",
  description: "",
  badge: "NEW DROP",
  stock: 20,
  featured: false,
};

export default function AdminDashboard({
  initialAuthenticated,
  initialAdminEmail,
  initialData,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);
  const [loginEmail, setLoginEmail] = useState("admin@primethreads.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>(
    initialData?.products || []
  );
  const [orders, setOrders] = useState<AdminOrder[]>(initialData?.orders || []);
  const [dbSource, setDbSource] = useState<"postgres" | "fallback">(
    initialData?.dbSource || "fallback"
  );

  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | OrderStatus
  >("all");
  const [productSearch, setProductSearch] = useState("");
  const [productCatFilter, setProductCatFilter] =
    useState<ProductCategory>("All");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
        flashNotice("Image uploaded to /asset/uploads");
      } else {
        flashNotice(data.error || "Upload failed");
      }
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3200);
  };

  const fetchOverview = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      setProducts(data.products || []);
      setOrders(data.orders || []);
      setDbSource(data.dbSource || "fallback");
      setAdminEmail(data.admin || null);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }
      setAuthenticated(true);
      setAdminEmail(data.email);
      await fetchOverview();
    } catch {
      setLoginError("Unable to sign in right now.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setAdminEmail(null);
    setLoginPassword("");
  };

  // Computed live KPIs
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const totalRevenue = validOrders.reduce(
      (sum, o) => sum + Number(o.total || 0),
      0
    );
    const pendingOrders = orders.filter(
      (o) => o.status === "confirmed" || o.status === "processing"
    );
    const lowStock = [...products]
      .filter((p) => p.stock <= 12)
      .sort((a, b) => a.stock - b.stock);

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrdersList: pendingOrders,
      pendingOrdersCount: pendingOrders.length,
      lowStockList: lowStock,
      lowStockCount: lowStock.length,
      totalProducts: products.length,
      avgOrderValue:
        validOrders.length > 0
          ? Math.round(totalRevenue / validOrders.length)
          : 0,
    };
  }, [orders, products]);

  // Dynamic Revenue by Category & Top-Selling SKUs
  const analytics = useMemo(() => {
    const catMap: Record<string, number> = {
      "Quarter-Zips": 0,
      Shackets: 0,
      Polos: 0,
      Tees: 0,
    };
    const skuMap: Record<
      string,
      { name: string; image: string; units: number; revenue: number }
    > = {};

    for (const order of orders) {
      if (order.status === "cancelled") continue;
      for (const item of order.items) {
        const rev = Number(item.price) * Number(item.quantity);
        const prod = products.find((p) => p.slug === item.slug);
        const cat = prod?.category || "Quarter-Zips";
        catMap[cat] = (catMap[cat] || 0) + rev;

        if (!skuMap[item.slug]) {
          skuMap[item.slug] = {
            name: item.name,
            image: item.image,
            units: 0,
            revenue: 0,
          };
        }
        skuMap[item.slug].units += Number(item.quantity);
        skuMap[item.slug].revenue += rev;
      }
    }

    const categories = Object.entries(catMap).map(([name, revenue]) => ({
      name,
      revenue,
    }));
    const maxCatRev = Math.max(1, ...categories.map((c) => c.revenue));

    const topSkus = Object.values(skuMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4);

    return { categories, maxCatRev, topSkus };
  }, [orders, products]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!orderSearch.trim()) return true;
      const q = orderSearch.toLowerCase();
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCatFilter !== "All" && p.category !== productCatFilter) {
        return false;
      }
      if (!productSearch.trim()) return true;
      const q = productSearch.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.color_name.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCatFilter]);

  // Actions
  const handleStatusChange = async (orderCode: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.order_code === orderCode ? { ...o, status } : o))
    );
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_code: orderCode, status }),
    });
    flashNotice(`Order ${orderCode} marked as ${status}`);
  };

  const handleStockChange = async (product: Product, delta: number) => {
    const nextStock = Math.max(0, product.stock + delta);
    setProducts((prev) =>
      prev.map((p) =>
        p.slug === product.slug ? { ...p, stock: nextStock } : p
      )
    );
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: product.slug, stock: nextStock }),
    });
    flashNotice(`${product.name} stock updated to ${nextStock}`);
  };

  const handleToggleFeatured = async (product: Product) => {
    const nextFeatured = !product.featured;
    setProducts((prev) =>
      prev.map((p) =>
        p.slug === product.slug ? { ...p, featured: nextFeatured } : p
      )
    );
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: product.slug, featured: nextFeatured }),
    });
  };

  const handleDeleteProduct = async (product: Product) => {
    setProducts((prev) => prev.filter((p) => p.slug !== product.slug));
    await fetch(
      `/api/admin/products?slug=${encodeURIComponent(product.slug)}`,
      { method: "DELETE" }
    );
    flashNotice(`Removed ${product.name}`);
  };

  const openNewProductModal = () => {
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingSlug(p.slug);
    setForm({
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      category: p.category,
      price: p.price,
      original_price: p.original_price ? String(p.original_price) : "",
      color_name: p.color_name,
      color_hex: p.color_hex,
      image: p.image,
      fabric: p.fabric,
      description: p.description,
      badge: p.badge || "",
      stock: p.stock,
      featured: p.featured,
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const slug =
        editingSlug ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

      const payload: Product = {
        slug,
        sort_order: editingSlug
          ? products.find((p) => p.slug === editingSlug)?.sort_order ??
            products.length
          : products.length,
        name: form.name.trim(),
        subtitle: form.subtitle.trim() || "Prime Threads Capsule",
        category: form.category,
        price: Number(form.price),
        original_price: form.original_price
          ? Number(form.original_price)
          : null,
        color_name: form.color_name.trim(),
        color_hex: form.color_hex,
        image: form.image,
        gallery: [form.image],
        sizes: ["S", "M", "L", "XL"],
        badge: form.badge.trim() || null,
        fabric: form.fabric.trim(),
        description:
          form.description.trim() || "Architectural Prime Threads piece.",
        featured: form.featured,
        stock: Number(form.stock),
      };

      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setProducts((prev) => {
        const exists = prev.some((p) => p.slug === slug);
        if (exists) {
          return prev.map((p) => (p.slug === slug ? payload : p));
        }
        return [payload, ...prev];
      });
      setEditorOpen(false);
      flashNotice(
        editingSlug ? `Updated ${payload.name}` : `Created ${payload.name}`
      );
    } finally {
      setSavingProduct(false);
    }
  };

  // SIGN-IN GATE
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141416] px-5 py-12 text-[#F7F7F5]">
        <div className="border-beam-wrap w-full max-w-md rounded-3xl p-[1.5px] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92),0_0_48px_-14px_rgba(255,90,31,0.3)]">
          <div className="relative z-10 rounded-[22px] bg-[#18181D] p-8 sm:p-10">
            <div className="flex flex-col items-center text-center">
              <img
                src="/asset/main%20logo.jpg"
                alt="PRIME THREADS"
                className="h-14 w-48 object-cover object-center mix-blend-screen"
              />
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/35 bg-[#FF5A1F]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FF5A1F]">
                <Lock className="h-3 w-3" />
                Atelier Command Center
              </span>
              <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                Admin Sign In
              </h1>
              <p className="mt-1.5 text-xs text-zinc-400">
                Manage orders, inventory stock, and live catalog drops.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Admin Email
                </label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-2 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="shimmer-btn w-full rounded-full bg-[#FF5A1F] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF6E38] shadow-orange-glow cursor-pointer disabled:opacity-50"
              >
                {loginLoading ? "Verifying..." : "Enter Admin Panel"}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] text-zinc-500">
              <Link href="/" className="hover:text-white transition-colors">
                &larr; Back to Storefront
              </Link>
              <span className="font-mono">Default: prime123</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "overview", label: "Priority Overview", icon: LayoutDashboard },
    {
      id: "orders",
      label: "Orders Queue",
      icon: ShoppingBag,
      badge: stats.pendingOrdersCount || undefined,
    },
    {
      id: "alerts",
      label: "Low Stock Alerts",
      icon: AlertTriangle,
      badge: stats.lowStockCount || undefined,
    },
    { id: "products", label: "Product Catalog", icon: Package },
  ];

  return (
    <div className="min-h-screen bg-[#141416] text-[#F7F7F5]">
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#141416]/90 px-4 py-3.5 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#1B1B20] text-white"
          >
            <Menu className="h-4 w-4" />
          </button>
          <img
            src="/asset/main%20logo.jpg"
            alt="PRIME THREADS"
            className="h-8 w-28 object-cover object-center mix-blend-screen"
          />
        </div>
        <button
          type="button"
          onClick={openNewProductModal}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white shadow-orange-glow"
        >
          <Plus className="h-3.5 w-3.5" />
          Product
        </button>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 flex h-full w-72 flex-col justify-between border-r border-white/10 bg-[#16161A] p-6">
            <div>
              <div className="flex items-center justify-between">
                <img
                  src="/asset/main%20logo.jpg"
                  alt="PRIME THREADS"
                  className="h-9 w-32 object-cover object-center mix-blend-screen"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-zinc-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-8 space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all",
                        active
                          ? "bg-[#FF5A1F] text-white shadow-orange-glow"
                          : "text-zinc-300 hover:bg-white/6 hover:text-white"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold",
                            active
                              ? "bg-white text-[#141416]"
                              : "bg-[#FF5A1F]/20 text-[#FF5A1F]"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-2 border-t border-white/10 pt-5">
              <Link
                href="/"
                className="flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/6 hover:text-white"
              >
                <span>View Live Storefront</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/6 hover:text-[#FF5A1F]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Desktop Persistent Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col justify-between border-r border-white/10 bg-[#111114] px-5 py-7 lg:flex">
          <div>
            <Link href="/" className="flex items-center gap-2.5 px-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF5A1F] shadow-[0_0_12px_#FF5A1F]" />
              <img
                src="/asset/main%20logo.jpg"
                alt="PRIME THREADS"
                className="h-9 w-36 object-cover object-center mix-blend-screen"
              />
            </Link>

            <p className="mt-8 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Operations
            </p>
            <nav className="mt-3 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all cursor-pointer",
                      active
                        ? "bg-[#FF5A1F] text-white shadow-orange-glow"
                        : "text-zinc-400 hover:bg-white/6 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold",
                          active
                            ? "bg-white text-[#141416]"
                            : "bg-[#FF5A1F]/18 text-[#FF5A1F]"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="rounded-xl border border-white/8 bg-[#18181D] px-3.5 py-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  Database
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#FF5A1F]">
                  <Database className="h-3 w-3" />
                  {dbSource === "postgres" ? "PG Live" : "Local Mode"}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-zinc-300">
                {adminEmail || "admin@primethreads.com"}
              </p>
            </div>

            <Link
              href="/"
              className="flex w-full items-center justify-between rounded-xl border border-white/12 px-3.5 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white hover:text-[#141416]"
            >
              <span>Live Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/6 hover:text-[#FF5A1F] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA — Generous responsive padding & spacing */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF5A1F]">
                  Prime Threads Control Center
                </span>
                <h1 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  {activeTab === "overview"
                    ? "Executive Overview"
                    : activeTab === "orders"
                    ? "Orders & Fulfillment"
                    : activeTab === "alerts"
                    ? "Low Stock Alerts"
                    : "Product Catalog"}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={fetchOverview}
                  disabled={refreshing}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1B1B20] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <RefreshCw
                    className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
                  />
                  Sync
                </button>
                <button
                  type="button"
                  onClick={openNewProductModal}
                  className="shimmer-btn inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#FF6E38] shadow-orange-glow cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </div>
            </div>

            {/* PRIORITY 0: EXECUTIVE KPI CARDS (Most Important Metrics First) */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {/* Crisp White 30% Contrast Revenue Card */}
              <div className="flex flex-col justify-between rounded-2xl bg-[#F7F7F5] p-6 text-[#141416] shadow-charcoal-xl">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    Total Revenue
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141416] text-[#FF5A1F]">
                    <DollarSign className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-5">
                  <p className="font-mono text-3xl font-extrabold tracking-tight text-[#141416]">
                    {formatPrice(stats.totalRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600">
                    Avg. order value {formatPrice(stats.avgOrderValue)}
                  </p>
                </div>
              </div>

              {/* Pending Dispatch Card */}
              <div
                onClick={() => setActiveTab("orders")}
                className="group cursor-pointer rounded-2xl border border-[#FF5A1F]/35 bg-[#1B1B20] p-6 transition-all hover:border-[#FF5A1F] shadow-charcoal-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    Needs Dispatch
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5A1F]/15 text-[#FF5A1F]">
                    <Truck className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="font-mono text-3xl font-bold text-white">
                      {stats.pendingOrdersCount}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      of {stats.totalOrders} total orders
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5A1F]" />
                </div>
              </div>

              {/* Low Stock Alerts Card */}
              <div
                onClick={() => setActiveTab("alerts")}
                className="group cursor-pointer rounded-2xl border border-white/10 bg-[#1B1B20] p-6 transition-all hover:border-[#FF5A1F]/60 shadow-charcoal-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    Low Stock SKUs
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="font-mono text-3xl font-bold text-white">
                      {stats.lowStockCount}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Items at &le; 12 units
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-400" />
                </div>
              </div>

              {/* Active Catalog Card */}
              <div
                onClick={() => setActiveTab("products")}
                className="group cursor-pointer rounded-2xl border border-white/10 bg-[#1B1B20] p-6 transition-all hover:border-white/30 shadow-charcoal-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    Active Catalog
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white">
                    <Package className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="font-mono text-3xl font-bold text-white">
                      {stats.totalProducts}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      {products.filter((p) => p.featured).length} featured drops
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>
              </div>
            </section>

            {/* PRIORITY 1: ACTION REQUIRED (Urgent Orders + Low Stock Restock) */}
            {(activeTab === "overview" || activeTab === "alerts") && (
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Urgent Unshipped Orders */}
                {activeTab === "overview" && (
                  <div className="rounded-2xl border border-white/10 bg-[#19191E] p-6 lg:col-span-7 shadow-charcoal-xl">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                          Priority 01 &bull; Fulfillment
                        </span>
                        <h2 className="mt-1 text-lg font-bold text-white">
                          Orders Ready to Ship
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 hover:text-white cursor-pointer"
                      >
                        All Orders &rarr;
                      </button>
                    </div>

                    <div className="mt-5 space-y-3.5">
                      {stats.pendingOrdersList.length === 0 ? (
                        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-4 text-sm text-emerald-300">
                          <CheckCircle2 className="h-5 w-5 shrink-0" />
                          All orders have been dispatched.
                        </div>
                      ) : (
                        stats.pendingOrdersList.slice(0, 4).map((order) => (
                          <div
                            key={order.order_code}
                            className="flex flex-col justify-between gap-4 rounded-xl border border-white/8 bg-[#141416] p-4 sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-white">
                                  {order.order_code}
                                </span>
                                <span
                                  className={cn(
                                    "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                                    STATUS_BADGE[order.status]
                                  )}
                                >
                                  {order.status}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-sm text-zinc-200">
                                {order.customer_name} &bull; {order.city}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                                {order.items.length} item(s) &bull;{" "}
                                {formatPrice(order.total)}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(order.order_code, "shipped")
                              }
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#F7F7F5] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#141416] transition-colors hover:bg-[#FF5A1F] hover:text-white cursor-pointer"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              Mark Shipped
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Low Stock Immediate Restock */}
                <div
                  className={cn(
                    "rounded-2xl border border-white/10 bg-[#19191E] p-6 shadow-charcoal-xl",
                    activeTab === "overview"
                      ? "lg:col-span-5"
                      : "lg:col-span-12"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber-400">
                        Priority 02 &bull; Inventory Risk
                      </span>
                      <h2 className="mt-1 text-lg font-bold text-white">
                        Low Stock Attention
                      </h2>
                    </div>
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300">
                      {stats.lowStockCount} SKUs
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    {stats.lowStockList.length === 0 ? (
                      <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-4 text-sm text-emerald-300">
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                        Inventory levels are healthy across all products.
                      </div>
                    ) : (
                      stats.lowStockList.map((p) => (
                        <div
                          key={p.slug}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#141416] p-3.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-12 w-10 shrink-0 rounded-lg object-cover bg-[#111114]"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {p.name}
                              </p>
                              <p className="font-mono text-[11px] text-[#FF5A1F]">
                                Only {p.stock} left in stock
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleStockChange(p, 10)}
                            className="shrink-0 rounded-lg border border-[#FF5A1F]/40 bg-[#FF5A1F]/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#FF5A1F] transition-colors hover:bg-[#FF5A1F] hover:text-white cursor-pointer"
                          >
                            +10 Stock
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ANALYTICS: REVENUE BY CATEGORY & TOP-SELLING SKUS */}
            {activeTab === "overview" && (
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-white/10 bg-[#19191E] p-6 lg:col-span-7 shadow-charcoal-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                        Sales Performance
                      </span>
                      <h2 className="mt-1 text-lg font-bold text-white">
                        Revenue by Category
                      </h2>
                    </div>
                    <BarChart3 className="h-5 w-5 text-[#FF5A1F]" />
                  </div>

                  <div className="mt-6 space-y-4">
                    {analytics.categories.map((cat) => {
                      const pct = Math.max(
                        6,
                        Math.round((cat.revenue / analytics.maxCatRev) * 100)
                      );
                      return (
                        <div key={cat.name}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-zinc-200">
                              {cat.name}
                            </span>
                            <span className="font-mono font-bold text-white">
                              {formatPrice(cat.revenue)}
                            </span>
                          </div>
                          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#FF8A5B] transition-all duration-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#19191E] p-6 lg:col-span-5 shadow-charcoal-xl">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                    Leaderboard
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-white">
                    Top-Selling Pieces
                  </h2>

                  <div className="mt-5 space-y-3">
                    {analytics.topSkus.length === 0 ? (
                      <p className="text-xs text-zinc-400">
                        No completed orders yet.
                      </p>
                    ) : (
                      analytics.topSkus.map((sku, idx) => (
                        <div
                          key={sku.name}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#141416] p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-mono text-xs font-bold text-[#FF5A1F]">
                              0{idx + 1}
                            </span>
                            <img
                              src={sku.image}
                              alt={sku.name}
                              className="h-11 w-9 shrink-0 rounded-lg object-cover bg-[#111114]"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-white">
                                {sku.name}
                              </p>
                              <p className="font-mono text-[10px] text-zinc-400">
                                {sku.units} units sold
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-bold text-white">
                            {formatPrice(sku.revenue)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* PRIORITY 2: ORDERS QUEUE TABLE */}
            {(activeTab === "overview" || activeTab === "orders") && (
              <section className="rounded-2xl border border-white/10 bg-[#19191E] p-6 shadow-charcoal-xl">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                      Live Order Ledger
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-white">
                      Recent Customer Orders
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                      <input
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search order or customer..."
                        className="w-52 rounded-full border border-white/12 bg-[#141416] py-2 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
                      />
                    </div>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) =>
                        setOrderStatusFilter(
                          e.target.value as "all" | OrderStatus
                        )
                      }
                      aria-label="Filter order status"
                      className="rounded-full border border-white/12 bg-[#141416] px-4 py-2 text-xs text-zinc-200 focus:border-[#FF5A1F] focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Statuses</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Responsive Table Wrapper */}
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                        <th className="pb-3.5 pr-4">Order</th>
                        <th className="pb-3.5 pr-4">Customer</th>
                        <th className="pb-3.5 pr-4">Items</th>
                        <th className="pb-3.5 pr-4">Total</th>
                        <th className="pb-3.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.order_code}
                          className="transition-colors hover:bg-white/[0.02]"
                        >
                          <td className="py-4 pr-4 align-top">
                            <p className="font-mono text-xs font-bold text-white">
                              {order.order_code}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="py-4 pr-4 align-top">
                            <p className="font-medium text-white">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {order.customer_email}
                            </p>
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              {order.shipping_address}, {order.city}
                            </p>
                          </td>
                          <td className="py-4 pr-4 align-top">
                            <div className="space-y-1">
                              {order.items.map((item, i) => (
                                <p
                                  key={`${item.slug}-${item.size}-${i}`}
                                  className="text-xs text-zinc-300"
                                >
                                  <span className="font-mono text-[#FF5A1F]">
                                    {item.quantity}×
                                  </span>{" "}
                                  {item.name}{" "}
                                  <span className="font-mono text-zinc-500">
                                    ({item.size})
                                  </span>
                                </p>
                              ))}
                            </div>
                          </td>
                          <td className="py-4 pr-4 align-top">
                            <p className="font-mono font-bold text-white">
                              {formatPrice(order.total)}
                            </p>
                            {order.promo_code && (
                              <span className="mt-1 inline-block rounded bg-[#FF5A1F]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#FF5A1F]">
                                {order.promo_code}
                              </span>
                            )}
                          </td>
                          <td className="py-4 text-right align-top">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.order_code,
                                  e.target.value as OrderStatus
                                )
                              }
                              aria-label={`Status for ${order.order_code}`}
                              className={cn(
                                "rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] focus:outline-none cursor-pointer",
                                STATUS_BADGE[order.status]
                              )}
                            >
                              <option value="confirmed" className="bg-[#18181D] text-white">
                                Confirmed
                              </option>
                              <option value="processing" className="bg-[#18181D] text-white">
                                Processing
                              </option>
                              <option value="shipped" className="bg-[#18181D] text-white">
                                Shipped
                              </option>
                              <option value="delivered" className="bg-[#18181D] text-white">
                                Delivered
                              </option>
                              <option value="cancelled" className="bg-[#18181D] text-white">
                                Cancelled
                              </option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* PRIORITY 3: PRODUCT CATALOG MANAGER */}
            {(activeTab === "overview" || activeTab === "products") && (
              <section className="rounded-2xl border border-white/10 bg-[#19191E] p-6 shadow-charcoal-xl">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                      Catalog &amp; Inventory
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-white">
                      Manage Products ({filteredProducts.length})
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                      <input
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search products..."
                        className="w-48 rounded-full border border-white/12 bg-[#141416] py-2 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
                      />
                    </div>
                    <select
                      value={productCatFilter}
                      onChange={(e) =>
                        setProductCatFilter(e.target.value as ProductCategory)
                      }
                      aria-label="Filter category"
                      className="rounded-full border border-white/12 bg-[#141416] px-4 py-2 text-xs text-zinc-200 focus:border-[#FF5A1F] focus:outline-none cursor-pointer"
                    >
                      <option value="All">All Categories</option>
                      <option value="Polos">Polos</option>
                      <option value="Quarter-Zips">Quarter-Zips</option>
                      <option value="Shackets">Shackets</option>
                      <option value="Tees">Tees</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.slug}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-white/8 bg-[#141416] p-4 transition-all hover:border-white/20 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-16 w-14 shrink-0 rounded-xl object-cover bg-[#1E1E24]"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                              {p.category}
                            </span>
                            {p.featured && (
                              <span className="rounded bg-[#FF5A1F]/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#FF5A1F]">
                                Featured
                              </span>
                            )}
                          </div>
                          <h3 className="mt-0.5 truncate text-sm font-semibold text-white">
                            {p.name}
                          </h3>
                          <p className="mt-0.5 font-mono text-xs text-zinc-300">
                            {formatPrice(p.price)}{" "}
                            <span className="text-zinc-500">
                              &bull; {p.color_name}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-white/8 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                        {/* Inline Stock Stepper */}
                        <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#1B1B20] px-2.5 py-1.5">
                          <button
                            type="button"
                            onClick={() => handleStockChange(p, -1)}
                            aria-label="Decrease stock"
                            className="text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            className={cn(
                              "min-w-[26px] text-center font-mono text-xs font-bold",
                              p.stock <= 12 ? "text-[#FF5A1F]" : "text-white"
                            )}
                          >
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStockChange(p, 1)}
                            aria-label="Increase stock"
                            className="text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(p)}
                            title="Toggle Featured"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer",
                              p.featured
                                ? "border-[#FF5A1F]/50 bg-[#FF5A1F]/15 text-[#FF5A1F]"
                                : "border-white/10 text-zinc-500 hover:text-white"
                            )}
                          >
                            <Star className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditProductModal(p)}
                            title="Edit Product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            title="Delete Product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-500 transition-colors hover:border-red-500/40 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setEditorOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#18181D] p-6 sm:p-8 shadow-charcoal-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5A1F]">
                  Catalog Editor
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                  {editingSlug ? "Edit Product" : "Add New Product"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-zinc-300 hover:bg-white hover:text-[#141416] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Product Name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Charcoal Merino Quarter-Zip"
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-2.5 text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as Exclude<
                          ProductCategory,
                          "All"
                        >,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-2.5 text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                  >
                    <option value="Polos">Polos</option>
                    <option value="Quarter-Zips">Quarter-Zips</option>
                    <option value="Shackets">Shackets</option>
                    <option value="Tees">Tees</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Price (USD)
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-2.5 font-mono text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Stock Count
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-2.5 font-mono text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Color Name
                  </label>
                  <input
                    required
                    value={form.color_name}
                    onChange={(e) =>
                      setForm({ ...form, color_name: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-2.5 text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Fabric Spec
                  </label>
                  <input
                    required
                    value={form.fabric}
                    onChange={(e) =>
                      setForm({ ...form, fabric: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#121215] px-4 py-2.5 text-sm text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                      Product Image
                    </label>
                    <label className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/40 bg-[#FF5A1F]/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F] transition-colors hover:bg-[#FF5A1F] hover:text-white cursor-pointer">
                      <Upload className="h-3 w-3" />
                      {uploadingImage ? "Uploading..." : "Upload File"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-white/10 bg-[#121215] p-2.5">
                    <img
                      src={form.image}
                      alt="Selected preview"
                      className="h-14 w-12 rounded-lg object-cover bg-[#19191E]"
                    />
                    <span className="truncate font-mono text-[11px] text-zinc-300">
                      {form.image}
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-5 gap-2">
                    {ASSET_CHOICES.slice(0, 10).map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setForm({ ...form, image: src })}
                        className={cn(
                          "aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer",
                          form.image === src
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
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF5A1F]"
                />
                Feature this product with animated orange border beam on
                storefront
              </label>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="shimmer-btn rounded-full bg-[#FF5A1F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-orange-glow cursor-pointer disabled:opacity-50"
                >
                  {savingProduct ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Feedback Toast */}
      {notice && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-[#FF5A1F]/40 bg-[#18181D]/95 px-5 py-3 text-xs font-medium text-white backdrop-blur-xl shadow-orange-glow">
          <CheckCircle2 className="h-4 w-4 text-[#FF5A1F]" />
          {notice}
        </div>
      )}
    </div>
  );
}
