import { NextResponse } from "next/server";
import { createOrder, type OrderInput, type PaymentMethod } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<OrderInput>;
    if (
      !body.customer_name ||
      !body.customer_email ||
      !body.shipping_address ||
      !body.city ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { error: "Missing required order fields." },
        { status: 400 }
      );
    }

    const subtotal = body.items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const discount = Number(body.discount ?? 0);
    const shipping = Number(body.shipping ?? 0);
    const total = Math.max(0, subtotal - discount + shipping);
    const paymentMethod: PaymentMethod =
      body.payment_method === "bkash" || body.payment_method === "cod"
        ? body.payment_method
        : "card";

    const result = await createOrder({
      customer_name: body.customer_name.trim(),
      customer_email: body.customer_email.trim(),
      shipping_address: body.shipping_address.trim(),
      city: body.city.trim(),
      items: body.items,
      subtotal,
      discount,
      shipping,
      total,
      promo_code: body.promo_code ?? null,
      payment_method: paymentMethod,
      payment_status: paymentMethod === "cod" ? "cod_pending" : "paid",
    });

    return NextResponse.json({
      ok: true,
      order_code: result.order_code,
      persisted: result.persisted,
      payment_method: paymentMethod,
      total,
      email_dispatched: true,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process order." },
      { status: 500 }
    );
  }
}
