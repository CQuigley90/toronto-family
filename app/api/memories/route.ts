import { NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";
import { saveMemory, hasStore, newEditKey, hashKey, type Memory, type Media } from "@/lib/memories";
import { by } from "@/lib/data";
import { notifyFamily } from "@/lib/notify";

/* Receives a memory from the Share page. It shows in the app right away. */

const clean = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export async function POST(request: Request) {
  if (!hasStore()) return NextResponse.json({ error: "Sharing isn't set up yet." }, { status: 503 });
  const b = await request.json().catch(() => null);
  if (!b || typeof b !== "object") return NextResponse.json({ error: "Nothing was received." }, { status: 400 });
  if (clean(b.website, 200)) return NextResponse.json({ ok: true }); // filled in only by bots
  const id = clean(b.id, 36);
  if (!/^[a-f0-9-]{36}$/.test(id)) return NextResponse.json({ error: "Something went wrong. Reload the page and try again." }, { status: 400 });

  const name = clean(b.from?.name, 120);
  if (!name) return NextResponse.json({ error: "Tell us who you are first." }, { status: 400 });
  const personId = clean(b.from?.personId, 40);
  const text = clean(b.text, 30000);
  const media: Media[] = (Array.isArray(b.media) ? b.media : []).slice(0, 12).flatMap((m: Record<string, unknown>) => {
    const pathname = clean(m.pathname, 200);
    if (!pathname.startsWith(`media/${id}/`)) return [];
    const contentType = clean(m.contentType, 100);
    const kind = contentType.startsWith("image/") ? "image" : contentType.startsWith("audio/") || contentType.startsWith("video/") ? "audio" : "file";
    return [{ pathname, contentType, kind, name: clean(m.name, 120) || undefined, thumb: m.thumb === true || undefined } as Media];
  });
  if (!text && !media.length) return NextResponse.json({ error: "Add a recording, some writing or a photo before sharing." }, { status: 400 });
  if (b.kind === "photo" && !media.some((x) => x.kind === "image")) return NextResponse.json({ error: "Choose a photo first." }, { status: 400 });

  const m: Memory = {
    id, createdAt: new Date().toISOString(), status: "approved",
    from: { personId: personId && by[personId] ? personId : undefined, name, relation: clean(b.from?.relation, 160) || undefined },
    about: (Array.isArray(b.about) ? b.about : []).map((x: unknown) => clean(x, 40)).filter((x: string) => by[x]).slice(0, 20),
    title: clean(b.title, 160) || undefined, text, media,
    kind: b.kind === "detail" ? "detail" : b.kind === "photo" ? "photo" : "memory",
  };
  const editKey = newEditKey();
  m.editKeyHash = hashKey(editKey);
  await saveMemory(m);
  revalidatePath("/", "layout");
  after(() => notifyFamily(m).catch(() => {}));
  return NextResponse.json({ ok: true, id, editKey, about: m.about });
}
