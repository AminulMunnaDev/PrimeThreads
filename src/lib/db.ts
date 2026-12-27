import { Pool } from "pg";
import { PRIME_PRODUCTS, type Product } from "./products";

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
};

export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 2000,
    });
  }
  return globalForPg.pgPool;
}

export async function getProducts(): Promise<{
  products: Product[];
  source: "postgres" | "fallback";
}> {
  const pool = getPool();
  if (!pool) {
    return { products: PRIME_PRODUCTS, source: "fallback" };
  }

  try {
    const result = await pool.query<Product>(
      `SELECT id, slug, sort_order, name, subtitle, category, price, original_price,
              color_name, color_hex, image, gallery, sizes, badge, fabric,
              description, featured, stock
       FROM products
       ORDER BY sort_order ASC`
    );
    if (result.rows.length > 0 && result.rows[0].slug) {
      return { products: result.rows, source: "postgres" };
    }
    return { products: PRIME_PRODUCTS, source: "fallback" };
  } catch {
    return { products: PRIME_PRODUCTS, source: "fallback" };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { products } = await getProducts();
  return products.find((p) => p.slug === slug) || null;
}

export type PaymentMethod = "card" | "bkash" | "cod";

export interface OrderInput {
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
  payment_method?: PaymentMethod;
  payment_status?: "paid" | "cod_pending";
}

export async function createOrder(input: OrderInput): Promise<{
  order_code: string;
  persisted: boolean;
}> {
  const order_code = `PT-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
  const pool = getPool();
  if (!pool) {
    return { order_code, persisted: false };
  }

  const paymentMethod = input.payment_method || "card";
  const paymentStatus =
    input.payment_status || (paymentMethod === "cod" ? "cod_pending" : "paid");

  try {
    // Ensure payment columns exist if table was initialized earlier
    await pool.query(
      `ALTER TABLE orders
       ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'card',
       ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'paid'`
    );

    await pool.query(
      `INSERT INTO orders (
         order_code, customer_name, customer_email, shipping_address, city,
         items, subtotal, discount, shipping, total, promo_code,
         payment_method, payment_status
       )
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13)`,
      [
        order_code,
        input.customer_name,
        input.customer_email,
        input.shipping_address,
        input.city,
        JSON.stringify(input.items),
        input.subtotal,
        input.discount,
        input.shipping,
        input.total,
        input.promo_code ?? null,
        paymentMethod,
        paymentStatus,
      ]
    );

    // Automatically decrement stock for ordered SKUs
    for (const item of input.items) {
      await pool.query(
        `UPDATE products
         SET stock = GREATEST(0, stock - $1)
         WHERE slug = $2`,
        [Math.max(1, Number(item.quantity)), item.slug]
      );
    }

    return { order_code, persisted: true };
  } catch {
    return { order_code, persisted: false };
  }
}
