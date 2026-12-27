import { NextResponse } from "next/server";
import { getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const { products, source } = await getProducts();
  return NextResponse.json({ products, source });
}
