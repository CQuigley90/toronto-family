import "server-only";
import * as webpush from "web-push";
import { put, get, list, del } from "@vercel/blob";
import { createHash } from "node:crypto";
import { by } from "./data";
import type { Memory } from "./memories";

/*
 * Lets the family know when someone shares something: a push notification to every phone or
 * computer that turned notifications on (except the sharer's own), and an email to Collin.
 * Subscriptions are small JSON files in the Blob store under push/.
 */

export type Sub = { endpoint: string; keys: { p256dh: string; auth: string }; personId?: string; name?: string; createdAt: string };

const LOCAL = process.env.NODE_ENV !== "production" || process.env.TF_LOCAL_STORE ? process.env.TF_LOCAL_STORE : undefined;
const useLocal = () => !process.env.BLOB_READ_WRITE_TOKEN && Boolean(LOCAL);
const file = (endpoint: string) => `push/${createHash("sha256").update(endpoint).digest("hex").slice(0, 40)}.json`;

async function fs() { const f = await import("node:fs/promises"); await f.mkdir(`${LOCAL}/push`, { recursive: true }); return f; }

export async function saveSub(s: Sub) {
  if (useLocal()) { await (await fs()).writeFile(`${LOCAL}/${file(s.endpoint)}`, JSON.stringify(s)); return; }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  await put(file(s.endpoint), JSON.stringify(s), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
}
export async function removeSub(endpoint: string) {
  if (useLocal()) { await (await fs()).rm(`${LOCAL}/${file(endpoint)}`, { force: true }); return; }
  if (process.env.BLOB_READ_WRITE_TOKEN) await del(file(endpoint)).catch(() => {});
}
async function allSubs(): Promise<Sub[]> {
  if (useLocal()) {
    const f = await fs();
    return Promise.all((await f.readdir(`${LOCAL}/push`)).map(async (n) => JSON.parse(await f.readFile(`${LOCAL}/push/${n}`, "utf8")) as Sub));
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  const out: Sub[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "push/", cursor, limit: 1000 });
    for (const b of page.blobs) {
      const r = await get(b.pathname, { access: "private", useCache: false }).catch(() => null);
      if (r) out.push((await new Response(r.stream).json()) as Sub);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

/** The app's notification keys: made once, kept in the private store (never in the code). */
type Keys = { publicKey: string; privateKey: string };
let cached: Keys | null = null;
export async function pushKeys(): Promise<Keys | null> {
  if (cached) return cached;
  const name = "push-keys/vapid.json";
  if (useLocal()) {
    const f = await import("node:fs/promises"); await f.mkdir(`${LOCAL}/push-keys`, { recursive: true });
    try { cached = JSON.parse(await f.readFile(`${LOCAL}/${name}`, "utf8")); } catch { cached = webpush.generateVAPIDKeys(); await f.writeFile(`${LOCAL}/${name}`, JSON.stringify(cached)); }
    return cached;
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  const r = await get(name, { access: "private", useCache: false }).catch(() => null);
  if (r) { cached = (await new Response(r.stream).json()) as Keys; return cached; }
  const k = webpush.generateVAPIDKeys();
  await put(name, JSON.stringify(k), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false }).catch(() => null);
  // If two requests raced to make keys, use whichever was saved.
  const again = await get(name, { access: "private", useCache: false }).catch(() => null);
  cached = again ? ((await new Response(again.stream).json()) as Keys) : k;
  return cached;
}

/** What to say about a new post. */
export function describe(m: Memory) {
  const who = m.from.name.split(" ")[0];
  const about = m.about[0] ? by[m.about[0]]?.name : undefined;
  const title = m.kind === "photo" ? `${who} added a photo${about ? ` of ${about}` : ""}`
    : m.kind === "detail" ? `${who} added details${about ? ` about ${about}` : ""}`
    : `${who} shared a memory${about ? ` about ${about}` : ""}`;
  const snippet = (m.title || m.text || "").replace(/\s+/g, " ").trim();
  const body = snippet ? (snippet.length > 110 ? `${snippet.slice(0, 107)}…` : snippet) : m.media.some((x) => x.kind === "audio") ? "A voice recording. Tap to listen." : "Tap to see it.";
  const url = m.about[0] ? `/people/${m.about[0]}` : "/memories";
  return { title, body, url };
}

export async function notifyFamily(m: Memory) {
  const msg = describe(m);
  await Promise.allSettled([pushAll(m, msg), emailCollin(m, msg)]);
}

async function pushAll(m: Memory, msg: { title: string; body: string; url: string }) {
  const keys = await pushKeys();
  if (!keys) return;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:cquigley.dt@gmail.com", keys.publicKey, keys.privateKey);
  const subs = (await allSubs()).filter((s) => !(m.from.personId && s.personId === m.from.personId));
  await Promise.allSettled(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(msg), { TTL: 60 * 60 * 24 * 3, urgency: "normal" });
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await removeSub(s.endpoint); // phone turned them off or the app was removed
    }
  }));
}

async function emailCollin(m: Memory, msg: { title: string; body: string; url: string }) {
  const key = process.env.RESEND_API_KEY, to = process.env.ADMIN_EMAIL;
  if (!key || !to) return;
  const site = process.env.SITE_URL || "https://toronto-family.vercel.app";
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const html = `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.5;color:#1c2433">
    <p style="margin:0 0 6px;font-size:18px"><strong>${esc(msg.title)}</strong></p>
    <p style="margin:0 0 12px;color:#556">${esc(m.from.name)}${m.from.relation ? `, ${esc(m.from.relation)}` : ""}</p>
    ${m.title ? `<p style="margin:0 0 8px"><strong>${esc(m.title)}</strong></p>` : ""}
    ${m.text ? `<p style="margin:0 0 16px;white-space:pre-wrap">${esc(m.text.slice(0, 4000))}</p>` : ""}
    ${m.media.length ? `<p style="margin:0 0 16px;color:#556">${m.media.filter((x) => !x.thumb).length} attachment(s)</p>` : ""}
    <p><a href="${site}${msg.url}" style="color:#9b2c3c">See it in the app</a> &nbsp;·&nbsp; <a href="${site}/review" style="color:#9b2c3c">Edit, hide or delete it</a></p></div>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || "The Toronto Family <onboarding@resend.dev>", to: [to], subject: msg.title, html }),
  });
}
