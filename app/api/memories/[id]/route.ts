import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getMemory, saveMemory, deleteMemory, keyMatches } from "@/lib/memories";
import { isAdmin } from "@/lib/admin";
import { by } from "@/lib/data";

/* The person who shared a memory (with the key on their device) or Collin can change or delete it. */

const clean = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

async function allowed(id: string, key: unknown) {
  const m = await getMemory(id);
  if (!m) return { m: null, ok: false };
  return { m, ok: (await isAdmin()) || keyMatches(m, key) };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const b = await request.json().catch(() => ({}));
  const { m, ok } = await allowed((await params).id, b.key);
  if (!m) return NextResponse.json({ error: "That memory isn't here anymore." }, { status: 404 });
  if (!ok) return NextResponse.json({ error: "Only the person who shared this can change it, from the phone or computer they used." }, { status: 403 });
  const text = clean(b.text, 30000);
  if (!text && !m.media.length) return NextResponse.json({ error: "Add some writing, or delete the memory instead." }, { status: 400 });
  await saveMemory({
    ...m, title: clean(b.title, 160) || undefined, text,
    about: Array.isArray(b.about) ? b.about.map((x: unknown) => clean(x, 40)).filter((x: string) => by[x]).slice(0, 20) : m.about,
    editedAt: new Date().toISOString(),
  });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const b = await request.json().catch(() => ({}));
  const { m, ok } = await allowed((await params).id, b.key);
  if (!m) return NextResponse.json({ ok: true });
  if (!ok) return NextResponse.json({ error: "Only the person who shared this can delete it, from the phone or computer they used." }, { status: 403 });
  await deleteMemory(m.id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
