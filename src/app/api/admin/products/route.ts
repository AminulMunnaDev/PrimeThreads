import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import {
  deleteAdminProduct,
  updateAdminProductStockOrFeatured,
  upsertAdminProduct,
} from "@/lib/admin-db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body?.name) {
    return NextResponse.json(
      { error: "Product name is required." },
      { status: 400 }
    );
  }

  const slug =
    body.slug ||
    String(body.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const res = await upsertAdminProduct({ ...body, slug });
  return NextResponse.json({ ok: true, slug, persisted: res.persisted });
}

export async function PATCH(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body?.slug) {
    return NextResponse.json({ error: "Missing slug." }, { status: 400 });
  }

  const res = await updateAdminProductStockOrFeatured(body.slug, {
    stock: typeof body.stock === "number" ? body.stock : undefined,
    featured: typeof body.featured === "boolean" ? body.featured : undefined,
    price: typeof body.price === "number" ? body.price : undefined,
  });

  return NextResponse.json({ ok: true, persisted: res.persisted });
}

export async function DELETE(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Missing slug." }, { status: 400 });
  }

  const res = await deleteAdminProduct(slug);
  return NextResponse.json({ ok: true, persisted: res.persisted });
}
