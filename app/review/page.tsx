import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "@/lib/admin";
import { allMemories, getMemory, saveMemory, deleteMemory, mediaUrl, hasStore, type Memory } from "@/lib/memories";
import { people, by, relation } from "@/lib/data";

export const metadata: Metadata = { title: "Review memories", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function login(form: FormData) {
  "use server";
  const ok = await signIn(String(form.get("password") ?? ""));
  redirect(ok ? "/review" : "/review?wrong=1");
}
async function logout() {
  "use server";
  await signOut();
  redirect("/review");
}
async function decide(form: FormData) {
  "use server";
  if (!(await isAdmin())) redirect("/review");
  const m = await getMemory(String(form.get("id") ?? ""));
  if (!m) redirect("/review");
  const action = String(form.get("action"));
  if (action === "delete") { await deleteMemory(m.id); }
  else {
    const next: Memory = {
      ...m,
      title: String(form.get("title") ?? "").trim().slice(0, 160) || undefined,
      text: String(form.get("text") ?? "").slice(0, 30000),
      about: form.getAll("about").map(String).filter((x) => by[x]),
      status: action === "approve" ? "approved" : action === "reject" ? "rejected" : action === "pending" ? "pending" : m.status,
      reviewedAt: new Date().toISOString(),
    };
    await saveMemory(next);
  }
  revalidatePath("/", "layout");
  redirect("/review");
}

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago" });

function Item({ m }: { m: Memory }) {
  return (
    <li className={`rv rv-${m.status}`}>
      <p className="rv-from"><strong>{m.from.name}</strong>{m.from.relation ? `, ${m.from.relation}` : ""}{m.from.personId ? "" : " (not in the tree)"} · {when(m.createdAt)}</p>
      {m.media.filter((x) => x.kind === "audio").map((x) => <audio key={x.pathname} controls preload="none" src={mediaUrl(x.pathname)} />)}
      {m.media.some((x) => x.kind !== "audio") && (
        <div className="memory-photos">{m.media.filter((x) => x.kind !== "audio").map((x) => x.kind === "image"
          ? <a key={x.pathname} href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer"><img src={mediaUrl(x.pathname)} alt={x.name ?? ""} /></a>
          : <a key={x.pathname} href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer">{x.name ?? "File"}</a>)}</div>
      )}
      <form action={decide} className="rv-form">
        <input type="hidden" name="id" value={m.id} />
        <label className="lab">Title<input className="field" name="title" defaultValue={m.title ?? ""} /></label>
        <label className="lab">Text (fix the transcript here before approving)<textarea className="field" name="text" rows={8} defaultValue={m.text} /></label>
        <label className="lab">About (hold Ctrl or ⌘ to pick several)
          <select className="field" name="about" multiple size={6} defaultValue={m.about}>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}, {relation(p.id)}</option>)}
          </select>
        </label>
        <div className="row">
          {m.status !== "approved" && <button className="btn" name="action" value="approve">Approve and show it</button>}
          {m.status === "approved" && <button className="btn" name="action" value="save">Save changes</button>}
          {m.status === "approved" && <button className="link-btn" name="action" value="pending">Hide it again</button>}
          {m.status === "pending" && <button className="link-btn" name="action" value="reject">Don&apos;t show it</button>}
          {m.status === "rejected" && <button className="link-btn" name="action" value="pending">Move back to waiting</button>}
          <button className="link-btn danger" name="action" value="delete">Delete for good</button>
        </div>
      </form>
    </li>
  );
}

export default async function Review({ searchParams }: { searchParams: Promise<{ wrong?: string }> }) {
  if (!(await isAdmin())) {
    const wrong = (await searchParams).wrong;
    return (
      <div className="wrap narrow">
        <h1 className="page-title">Review memories</h1>
        <form action={login} className="share">
          <label className="lab">Password<input className="field" type="password" name="password" autoComplete="current-password" required /></label>
          {wrong && <p className="error">That password isn&apos;t right.</p>}
          <button className="btn" type="submit">Sign in</button>
        </form>
      </div>
    );
  }
  const all = hasStore() ? await allMemories() : [];
  const groups: [string, Memory[]][] = [
    ["Waiting for you", all.filter((m) => m.status === "pending")],
    ["Showing in the app", all.filter((m) => m.status === "approved")],
    ["Not shown", all.filter((m) => m.status === "rejected")],
  ];
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Review memories</h1>
      <p className="lede">Nothing appears in the app until you approve it. You can fix the wording first.</p>
      <form action={logout}><button className="link-btn">Sign out</button></form>
      {groups.map(([h, list]) => (
        <section key={h} className="section">
          <h2>{h} ({list.length})</h2>
          {list.length ? <ul className="rv-list">{list.map((m) => <Item key={m.id} m={m} />)}</ul> : <p className="muted">None.</p>}
        </section>
      ))}
    </div>
  );
}
