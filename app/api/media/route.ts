import { get } from "@vercel/blob";
import { getMemory } from "@/lib/memories";
import { isAdmin } from "@/lib/admin";

/* Plays or shows a recording or photo: to Collin always, to everyone else once its memory is approved. */
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams.get("p") ?? "";
  const id = p.match(/^media\/([a-f0-9-]{36})\//)?.[1];
  if (!id) return new Response("Not found", { status: 404 });
  const admin = await isAdmin();
  if (!admin) {
    const m = await getMemory(id);
    if (!m || m.status !== "approved" || !m.media.some((x) => x.pathname === p)) return new Response("Not found", { status: 404 });
  }
  const r = await get(p, { access: "private" }).catch(() => null);
  if (!r) return new Response("Not found", { status: 404 });
  // Safari plays audio only when the server answers byte-range requests, so buffer and slice.
  const buf = new Uint8Array(await new Response(r.stream).arrayBuffer());
  const type = r.blob.contentType ?? "application/octet-stream";
  const cache = admin ? "private, no-store" : "public, max-age=3600";
  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range) {
    const size = buf.length;
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start); end = Math.min(size - 1, end);
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    return new Response(buf.slice(start, end + 1), { status: 206, headers: { "content-type": type, "content-range": `bytes ${start}-${end}/${size}`, "accept-ranges": "bytes", "content-length": String(end - start + 1), "cache-control": cache } });
  }
  return new Response(buf, { headers: { "content-type": type, "accept-ranges": "bytes", "content-length": String(buf.length), "cache-control": cache } });
}
