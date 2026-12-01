import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/* Collin's sign-in for the review page: one password (ADMIN_PASSWORD), remembered in a signed cookie. */

const COOKIE = "tf_review";
const sign = () => createHmac("sha256", `${process.env.SESSION_SECRET ?? ""}:${process.env.ADMIN_PASSWORD ?? ""}`).update("review").digest("hex");

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  return Boolean(c && same(c, sign()));
}

export async function signIn(password: string) {
  const want = process.env.ADMIN_PASSWORD;
  if (!want || !process.env.SESSION_SECRET || !same(password.trim(), want)) return false;
  (await cookies()).set(COOKIE, sign(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 180 });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
