import { NextResponse } from "next/server";
import { saveSub, removeSub, pushKeys } from "@/lib/notify";
import { by } from "@/lib/data";

/* Turns notifications on or off for one phone or computer. */

const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");

/** The public half of the notification key, which a phone needs to sign up. */
export async function GET() {
  const k = await pushKeys();
  return k ? NextResponse.json({ key: k.publicKey }) : NextResponse.json({ error: "Notifications aren't set up yet." }, { status: 503 });
}

export async function POST(request: Request) {
  const b = await request.json().catch(() => null);
  const endpoint = str(b?.sub?.endpoint, 1000), p256dh = str(b?.sub?.keys?.p256dh, 200), auth = str(b?.sub?.keys?.auth, 100);
  if (!endpoint.startsWith("https://") || !p256dh || !auth) return NextResponse.json({ error: "That didn't work. Try again." }, { status: 400 });
  const personId = str(b?.personId, 40);
  await saveSub({ endpoint, keys: { p256dh, auth }, personId: by[personId] ? personId : undefined, name: str(b?.name, 120) || undefined, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const b = await request.json().catch(() => null);
  const endpoint = str(b?.endpoint, 1000);
  if (endpoint) await removeSub(endpoint);
  return NextResponse.json({ ok: true });
}
