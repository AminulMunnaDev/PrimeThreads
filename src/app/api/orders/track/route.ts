import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { getAdminOverview } from "@/lib/admin-db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = (searchParams.get("code") || "").trim().toUpperCase();

  if (!code) {
    return NextResponse.json(
      { error: "Please enter an order code." },
      { status: 400 }
    );
  }

  const pool = getPool();
  if (pool) {
    try {
      const res = await pool.query(
        `SELECT order_code, customer_name, customer_email, shipping_address, city,
                items, subtotal, discount, shipping, total, promo_code,
                COALESCE(payment_method, 'card') AS payment_method,
                COALESCE(payment_status, 'paid') AS payment_status,
                status, created_at
         FROM orders
         WHERE UPPER(order_code) = $1
         LIMIT 1`,
        [code]
      );
      if (res.rows.length > 0) {
        return NextResponse.json({ order: res.rows[0], source: "postgres" });
      }
    } catch {
      // fall through to demo/fallback lookup
    }
  }

  // Fallback check against demo orders
  const overview = await getAdminOverview();
  const match = overview.orders.find(
    (o) => o.order_code.toUpperCase() === code
  );
  if (match) {
    return NextResponse.json({
      order: {
        ...match,
        payment_method: "card",
        payment_status: "paid",
      },
      source: "fallback",
    });
  }

  return NextResponse.json(
    { error: "Order not found. Check your reference code and try again." },
    { status: 404 }
  );
}
