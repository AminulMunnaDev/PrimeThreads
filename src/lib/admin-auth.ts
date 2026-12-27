import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "pt_admin_session";

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "prime-threads-dev-secret-change-me";
}

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@primethreads.com").toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "prime123",
  };
}

export function createSessionToken(email: string): string {
  const payload = `${email}|${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}|${sig}`).toString("base64url");
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 3) return null;
    const [email, ts, sig] = parts;
    const expected = crypto
      .createHmac("sha256", getSecret())
      .update(`${email}|${ts}`)
      .digest("hex");
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return email;
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(email: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, createSessionToken(email), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearAdminSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
