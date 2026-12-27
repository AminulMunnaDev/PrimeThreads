import { getPool, getProducts } from "./db";
import type { Product } from "./products";

export type OrderStatus =
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface AdminOrder {
  id: number;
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
  promo_code: string | null;
  status: OrderStatus;
  created_at: string;
}

const SAMPLE_ORDERS: AdminOrder[] = [
  {
    id: 101,
    order_code: "PT-WINTER-8421",
    customer_name: "Aarav Rahman",
    customer_email: "aarav@studio.io",
    shipping_address: "42 Gulshan Avenue, Block C",
    city: "Dhaka 1212",
    items: [
      {
        slug: "contrast-shacket-maroon",
        name: "Maroon Contrast Shacket",
        size: "L",
        price: 128,
        quantity: 1,
        image: "/asset/1.jpg",
      },
      {
        slug: "cable-knit-quarter-zip-black",
        name: "Obsidian Cable Quarter-Zip",
        size: "L",
        price: 115,
        quantity: 1,
        image: "/asset/7.jpg",
      },
    ],
    subtotal: 243,
    discount: 24,
    shipping: 0,
    total: 219,
    promo_code: "PRIME10",
    status: "confirmed",
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 102,
    order_code: "PT-WINTER-8390",
    customer_name: "Nadia Karim",
    customer_email: "nadia.k@atelier.co",
    shipping_address: "19 Banani Road 11",
    city: "Dhaka 1213",
    items: [
      {
        slug: "cable-knit-quarter-zip-ivory",
        name: "Ivory Cable Quarter-Zip",
        size: "M",
        price: 115,
        quantity: 2,
        image: "/asset/6.jpg",
      },
    ],
    subtotal: 230,
    discount: 0,
    shipping: 0,
    total: 230,
    promo_code: null,
    status: "processing",
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: 103,
    order_code: "PT-WINTER-8312",
    customer_name: "Zayan Chowdhury",
    customer_email: "zayan@craft.dev",
    shipping_address: "88 Dhanmondi Satmasjid Rd",
    city: "Dhaka 1209",
    items: [
      {
        slug: "contrast-polo-obsidian",
        name: "Obsidian Contrast Camp Polo",
        size: "M",
        price: 78,
        quantity: 1,
        image: "/asset/hero1.jpg",
      },
      {
        slug: "divided-heavyweight-tee",
        name: "Divided Heavyweight Tee",
        size: "L",
        price: 54,
        quantity: 1,
        image: "/asset/tshirt1.1.jpg",
      },
    ],
    subtotal: 132,
    discount: 0,
    shipping: 14,
    total: 146,
    promo_code: null,
    status: "shipped",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 19).toISOString(),
  },
];

export async function getAdminOverview() {
  const { products, source } = await getProducts();
  const pool = getPool();

  let orders: AdminOrder[] = SAMPLE_ORDERS;
  let ordersSource: "postgres" | "fallback" = "fallback";

  if (pool) {
    try {
      const res = await pool.query<AdminOrder>(
        `SELECT id, order_code, customer_name, customer_email, shipping_address, city,
                items, subtotal, discount, shipping, total, promo_code, status, created_at
         FROM orders
         ORDER BY created_at DESC
         LIMIT 50`
      );
      orders = res.rows;
      ordersSource = "postgres";
    } catch {
      orders = SAMPLE_ORDERS;
      ordersSource = "fallback";
    }
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const pendingOrders = orders.filter(
    (o) => o.status === "confirmed" || o.status === "processing"
  ).length;

  const lowStockProducts = products.filter((p) => p.stock <= 12);

  return {
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      avgOrderValue:
        orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0,
    },
    products,
    orders,
    lowStockProducts,
    dbSource: source === "postgres" || ordersSource === "postgres" ? "postgres" : "fallback",
  };
}

export async function upsertAdminProduct(
  product: Partial<Product> & { slug: string; name: string }
): Promise<{ persisted: boolean }> {
  const pool = getPool();
  if (!pool) return { persisted: false };

  try {
    await pool.query(
      `INSERT INTO products (
         slug, sort_order, name, subtitle, category, price, original_price,
         color_name, color_hex, image, gallery, sizes, badge, fabric,
         description, featured, stock
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15,$16,$17)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         subtitle = EXCLUDED.subtitle,
         category = EXCLUDED.category,
         price = EXCLUDED.price,
         original_price = EXCLUDED.original_price,
         color_name = EXCLUDED.color_name,
         color_hex = EXCLUDED.color_hex,
         image = EXCLUDED.image,
         gallery = EXCLUDED.gallery,
         sizes = EXCLUDED.sizes,
         badge = EXCLUDED.badge,
         fabric = EXCLUDED.fabric,
         description = EXCLUDED.description,
         featured = EXCLUDED.featured,
         stock = EXCLUDED.stock`,
      [
        product.slug,
        product.sort_order ?? Math.floor(Date.now() / 1000) % 100000,
        product.name,
        product.subtitle || "Prime Threads Capsule",
        product.category || "Quarter-Zips",
        Number(product.price ?? 95),
        product.original_price ? Number(product.original_price) : null,
        product.color_name || "Charcoal",
        product.color_hex || "#1A1A1D",
        product.image || "/asset/1.jpg",
        JSON.stringify(product.gallery ?? [product.image || "/asset/1.jpg"]),
        JSON.stringify(product.sizes ?? ["S", "M", "L", "XL"]),
        product.badge ?? null,
        product.fabric || "420 GSM Heavyweight Cotton",
        product.description || "Architectural Prime Threads piece.",
        Boolean(product.featured),
        Number(product.stock ?? 20),
      ]
    );
    return { persisted: true };
  } catch {
    return { persisted: false };
  }
}

export async function updateAdminProductStockOrFeatured(
  slug: string,
  patch: { stock?: number; featured?: boolean; price?: number }
): Promise<{ persisted: boolean }> {
  const pool = getPool();
  if (!pool) return { persisted: false };

  try {
    if (typeof patch.stock === "number") {
      await pool.query("UPDATE products SET stock = $1 WHERE slug = $2", [
        Math.max(0, patch.stock),
        slug,
      ]);
    }
    if (typeof patch.featured === "boolean") {
      await pool.query("UPDATE products SET featured = $1 WHERE slug = $2", [
        patch.featured,
        slug,
      ]);
    }
    if (typeof patch.price === "number") {
      await pool.query("UPDATE products SET price = $1 WHERE slug = $2", [
        Math.max(1, patch.price),
        slug,
      ]);
    }
    return { persisted: true };
  } catch {
    return { persisted: false };
  }
}

export async function deleteAdminProduct(
  slug: string
): Promise<{ persisted: boolean }> {
  const pool = getPool();
  if (!pool) return { persisted: false };
  try {
    await pool.query("DELETE FROM products WHERE slug = $1", [slug]);
    return { persisted: true };
  } catch {
    return { persisted: false };
  }
}

export async function updateAdminOrderStatus(
  orderCode: string,
  status: OrderStatus
): Promise<{ persisted: boolean }> {
  const pool = getPool();
  if (!pool) return { persisted: false };
  try {
    await pool.query("UPDATE orders SET status = $1 WHERE order_code = $2", [
      status,
      orderCode,
    ]);
    return { persisted: true };
  } catch {
    return { persisted: false };
  }
}
