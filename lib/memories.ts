import "server-only";
import { put, get, list, del } from "@vercel/blob";

/*
 * Memories the family shares through the app. Each one is a small JSON file in a private Vercel
 * Blob store (submissions/<id>.json), with any recordings and photos under media/<id>/. Nothing is
 * shown in the app until Collin approves it on the review page.
 */

export type From = { personId?: string; name: string; relation?: string };
export type Media = { pathname: string; kind: "audio" | "image" | "file"; contentType: string; name?: string };
export type Memory = {
  id: string; createdAt: string; status: "pending" | "approved" | "rejected";
  from: From; about: string[]; title?: string; text: string; media: Media[];
  reviewedAt?: string;
};

/** For trying the app on a computer without the cloud store: TF_LOCAL_STORE=<folder> keeps memories in files. */
const LOCAL = process.env.NODE_ENV !== "production" || process.env.TF_LOCAL_STORE ? process.env.TF_LOCAL_STORE : undefined;
export const hasStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || LOCAL);
const path = (id: string) => `submissions/${id}.json`;

async function localFs() {
  const fs = await import("node:fs/promises");
  await fs.mkdir(`${LOCAL}/submissions`, { recursive: true });
  return fs;
}

export async function saveMemory(m: Memory) {
  if (!process.env.BLOB_READ_WRITE_TOKEN && LOCAL) { await (await localFs()).writeFile(`${LOCAL}/${path(m.id)}`, JSON.stringify(m)); return; }
  await put(path(m.id), JSON.stringify(m), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
}

export async function getMemory(id: string): Promise<Memory | null> {
  if (!hasStore() || !/^[a-f0-9-]{36}$/.test(id)) return null;
  if (!process.env.BLOB_READ_WRITE_TOKEN && LOCAL) {
    try { return JSON.parse(await (await localFs()).readFile(`${LOCAL}/${path(id)}`, "utf8")) as Memory; } catch { return null; }
  }
  const r = await get(path(id), { access: "private", useCache: false }).catch(() => null);
  if (!r) return null;
  return (await new Response(r.stream).json()) as Memory;
}

export async function allMemories(): Promise<Memory[]> {
  if (!hasStore()) return [];
  const out: Memory[] = [];
  if (!process.env.BLOB_READ_WRITE_TOKEN && LOCAL) {
    const fs = await localFs();
    for (const f of await fs.readdir(`${LOCAL}/submissions`)) { const m = await getMemory(f.replace(/\.json$/, "")); if (m) out.push(m); }
    return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "submissions/", cursor, limit: 1000 });
    const got = await Promise.all(page.blobs.map((b) => getMemory(b.pathname.replace(/^submissions\/|\.json$/g, ""))));
    out.push(...got.filter((m): m is Memory => Boolean(m)));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function approvedMemories(about?: string) {
  const all = await allMemories().catch(() => []);
  return all.filter((m) => m.status === "approved" && (!about || m.about.includes(about)));
}

export async function deleteMemory(id: string) {
  const m = await getMemory(id);
  if (!m) return;
  if (!process.env.BLOB_READ_WRITE_TOKEN && LOCAL) { await (await localFs()).rm(`${LOCAL}/${path(id)}`, { force: true }); return; }
  await del([path(id), ...m.media.map((x) => x.pathname)]);
}

export const mediaUrl = (pathname: string) => `/api/media?p=${encodeURIComponent(pathname)}`;
