import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminCredentials,
  getAuthenticatedAdmin,
  setAdminSessionCookie,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getAuthenticatedAdmin();
  return NextResponse.json({ authenticated: Boolean(email), email });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const creds = getAdminCredentials();
    const inputEmail = (body.email || "").trim().toLowerCase();
    const inputPassword = body.password || "";

    if (inputEmail !== creds.email || inputPassword !== creds.password) {
      return NextResponse.json(
        { error: "Invalid admin credentials." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(creds.email);
    return NextResponse.json({ ok: true, email: creds.email });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
