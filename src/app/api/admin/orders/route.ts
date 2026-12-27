import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { updateAdminOrderStatus, type OrderStatus } from "@/lib/admin-db";

export const dynamic = "force-dynamic";

const VALID_STATUSES: OrderStatus[] = [
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export async function PATCH(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    order_code?: string;
    status?: OrderStatus;
  };

  if (
    !body.order_code ||
    !body.status ||
    !VALID_STATUSES.includes(body.status)
  ) {
    return NextResponse.json(
      { error: "Invalid order_code or status." },
      { status: 400 }
    );
  }

  const res = await updateAdminOrderStatus(body.order_code, body.status);
  return NextResponse.json({ ok: true, persisted: res.persisted });
}
