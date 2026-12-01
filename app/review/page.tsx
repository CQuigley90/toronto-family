import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "@/lib/admin";
import { allMemories, getMemory, saveMemory, deleteMemory, mediaUrl, hasStore, type Memory } from "@/lib/memories";
import { people, by, relation } from "@/lib/data";
import { AdminFlag } from "@/components/Admin";

export const metadata: Metadata = { title: "Manage what the family shares", robots: { index: false, follow: false } };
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
      status: action === "show" ? "approved" : action === "hide" ? "rejected" : m.status,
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
      <p className="rv-from"><span className="rv-kind">{m.kind === "detail" ? "Details" : "Memory"}</span> <strong>{m.from.name}</strong>{m.from.relation ? `, ${m.from.relation}` : ""}{m.from.personId ? "" : " (not in the tree)"} · {when(m.createdAt)}</p>
      {m.media.filter((x) => x.kind === "audio").map((x) => <audio key={x.pathname} controls preload="none" src={mediaUrl(x.pathname)} />)}
      {m.media.some((x) => x.kind !== "audio") && (
        <div className="memory-photos">{m.media.filter((x) => x.kind !== "audio").map((x) => x.kind === "image"
          ? <a key={x.pathname} href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer"><img src={mediaUrl(x.pathname)} alt={x.name ?? ""} /></a>
          : <a key={x.pathname} href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer">{x.name ?? "File"}</a>)}</div>
      )}
      <form action={decide} className="rv-form">
        <input type="hidden" name="id" value={m.id} />
        <label className="lab">Title<input className="field" name="title" defaultValue={m.title ?? ""} /></label>
        <label className="lab">Text<textarea className="field" name="text" rows={8} defaultValue={m.text} /></label>
        <label className="lab">About (hold Ctrl or ⌘ to pick several)
          <select className="field" name="about" multiple size={6} defaultValue={m.about}>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}, {relation(p.id)}</option>)}
          </select>
        </label>
        <div className="row">
          <button className="btn" name="action" value="save">Save changes</button>
          {m.status === "rejected" ? <button className="link-btn" name="action" value="show">Show it again</button> : <button className="link-btn" name="action" value="hide">Hide it</button>}
          <button className="link-btn danger" name="action" value="delete">Delete for good</button>
        </div>
      </form>
    </li>
  );
}

export default async function Review({ searchParams }: { searchParams: Promise<{ wrong?: string; hi?: string; next?: string }> }) {
  const sp = await searchParams;
  if (!(await isAdmin())) {
    const wrong = sp.wrong;
    return (
      <div className="wrap narrow">
        <AdminFlag on={false} />
        <h1 className="page-title">Manage what the family shares</h1>
        <form action={login} className="share">
          <label className="lab">Password<input className="field" type="password" name="password" autoComplete="current-password" required /></label>
          {wrong && <p className="error">That password isn&apos;t right.</p>}
          <button className="btn" type="submit">Sign in</button>
        </form>
      </div>
    );
  }
  if (sp.hi) {
    const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
    return <AdminFlag on me={{ personId: "collin", name: by.collin.name, relation: relation("collin") }} next={next} />;
  }
  const all = hasStore() ? await allMemories() : [];
  const groups: [string, Memory[]][] = [
    ["Showing in the app", all.filter((m) => m.status !== "rejected")],
    ["Hidden", all.filter((m) => m.status === "rejected")],
  ];
  return (
    <div className="wrap narrow">
      <AdminFlag on />
      <h1 className="page-title">Manage what the family shares</h1>
      <p className="lede">Memories and details show in the app as soon as they&apos;re shared. Here you can fix the wording, change who they&apos;re about, hide them or delete them.</p>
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
