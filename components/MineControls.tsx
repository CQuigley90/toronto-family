"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/* Edit and Delete for the person who shared a memory, on the device they shared it from. */

const KEY = "tf_mine";
export function myKeys(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string>; } catch { return {}; }
}
export function rememberKey(id: string, key: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...myKeys(), [id]: key })); } catch { /* private browsing */ }
}
function forgetKey(id: string) {
  try { const k = myKeys(); delete k[id]; localStorage.setItem(KEY, JSON.stringify(k)); } catch { /* ignore */ }
}

export function MineControls({ id, title, text }: { id: string; title?: string; text: string }) {
  const router = useRouter();
  const [key, setKey] = useState<string | null>(null);
  const [mode, setMode] = useState<"idle" | "edit" | "confirm">("idle");
  const [t, setT] = useState(title ?? "");
  const [x, setX] = useState(text);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { setKey(myKeys()[id] ?? null); }, [id]);
  if (!key) return null;

  async function call(method: "PATCH" | "DELETE", body: Record<string, unknown>) {
    setBusy(true); setErr("");
    const r = await fetch(`/api/memories/${id}`, { method, headers: { "content-type": "application/json" }, body: JSON.stringify({ key, ...body }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(j.error ?? "That didn't work. Try again."); return false; }
    return true;
  }

  if (mode === "edit") {
    return (
      <form className="mine-edit" onSubmit={async (e) => { e.preventDefault(); if (await call("PATCH", { title: t, text: x })) { setMode("idle"); router.refresh(); } }}>
        <label className="lab">Title<input className="field" value={t} onChange={(e) => setT(e.target.value)} maxLength={160} /></label>
        <label className="lab">Your memory<textarea className="field" rows={7} value={x} onChange={(e) => setX(e.target.value)} /></label>
        {err && <p className="error">{err}</p>}
        <div className="row"><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button><button type="button" className="link-btn" onClick={() => setMode("idle")}>Cancel</button></div>
      </form>
    );
  }
  if (mode === "confirm") {
    return (
      <div className="mine row">
        <span>Delete this memory, with its recordings and photos? This can&apos;t be undone.</span>
        <button className="link-btn danger" disabled={busy} onClick={async () => { if (await call("DELETE", {})) { forgetKey(id); router.refresh(); } }}>{busy ? "Deleting…" : "Yes, delete it"}</button>
        <button className="link-btn" onClick={() => setMode("idle")}>Keep it</button>
        {err && <p className="error">{err}</p>}
      </div>
    );
  }
  return (
    <div className="mine row">
      <span className="muted small">You shared this.</span>
      <button className="link-btn" onClick={() => setMode("edit")}>Edit</button>
      <button className="link-btn" onClick={() => setMode("confirm")}>Delete</button>
    </div>
  );
}
