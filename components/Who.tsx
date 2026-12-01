"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Identity } from "@/lib/data";

/* Who is using the app on this phone or computer, so anything they share is credited to them. */

export type Me = { personId?: string; name: string; relation?: string };
const KEY = "tf_me", SEEN = "tf_welcome_seen";

function read(): Me | null {
  try { const v = localStorage.getItem(KEY); return v ? (JSON.parse(v) as Me) : null; } catch { return null; }
}
export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setMe(read()); setReady(true);
    const on = () => setMe(read());
    window.addEventListener("tf:me", on);
    window.addEventListener("storage", on);
    return () => { window.removeEventListener("tf:me", on); window.removeEventListener("storage", on); };
  }, []);
  const save = (m: Me | null) => {
    try { if (m) localStorage.setItem(KEY, JSON.stringify(m)); else localStorage.removeItem(KEY); } catch { /* private mode */ }
    window.dispatchEvent(new Event("tf:me"));
  };
  return { me, ready, save };
}

export function WhoPicker({ options, onDone, goBack }: { options: Identity[]; onDone?: (m: Me) => void; goBack?: boolean }) {
  const { me, save } = useMe();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [other, setOther] = useState(false);
  const [name, setName] = useState("");
  const [rel, setRel] = useState("");
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? options.filter((o) => `${o.name} ${o.relation}`.toLowerCase().includes(t)) : options;
  }, [q, options]);
  const pick = (m: Me) => {
    save(m); onDone?.(m);
    if (!goBack) return;
    // Straight back to where they came from; on the tree, land on yourself.
    let to = "/", next: string | null = null;
    try { next = sessionStorage.getItem("tf_next"); sessionStorage.removeItem("tf_next"); to = sessionStorage.getItem("tf_back") || "/"; } catch { /* ignore */ }
    if (next) { router.push(next); return; }
    if (to.split("?")[0] === "/") {
      try { sessionStorage.removeItem("tf_view"); } catch { /* ignore */ }
      to = m.personId ? `/?p=${m.personId}` : "/";
    }
    router.push(to);
  };
  return (
    <div className="who">
      {me && <p className="who-now">You&apos;re signed in on this device as <strong>{me.name}</strong>. Pick someone else below if that&apos;s not you.</p>}
      {!other ? (
        <>
          <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type your name" aria-label="Type your name" autoComplete="off" />
          <ul className="who-list">
            {list.map((o) => (
              <li key={o.key}>
                <button onClick={() => pick({ personId: o.personId, name: o.name, relation: o.relation })} aria-pressed={me?.name === o.name}>
                  <strong>{o.name}</strong><em>{o.relation}</em>
                </button>
              </li>
            ))}
          </ul>
          <button className="link-btn" onClick={() => setOther(true)}>I&apos;m not on this list</button>
        </>
      ) : (
        <form className="who-other" onSubmit={(e) => { e.preventDefault(); if (name.trim() && rel.trim()) pick({ name: name.trim(), relation: rel.trim() }); }}>
          <label>Your name<input className="field" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
          <label>How you&apos;re related<input className="field" value={rel} onChange={(e) => setRel(e.target.value)} placeholder="For example: Raymond's niece, or Ryan's father-in-law" required /></label>
          <div className="row"><button className="btn" type="submit">Continue</button><button type="button" className="link-btn" onClick={() => setOther(false)}>Back to the list</button></div>
        </form>
      )}
    </div>
  );
}

/** "Hi, Ashlynn" in the header, or "Who are you?". */
export function Hello() {
  const { me, ready } = useMe();
  if (!ready) return <span className="hello" />;
  return (
    <span className="hello">
      {me
        ? <Link href="/me" title={`${me.name}: change who you are`} aria-label={`Hi, ${me.name.split(" ")[0]}. Change who you are`}><span className="hello-full">Hi, {me.name.split(" ")[0]}</span><span className="hello-dot" aria-hidden="true">{me.name.trim()[0]}</span></Link>
        : <Link href="/me" aria-label="Who are you?"><span className="hello-full">Who are you?</span><span className="hello-dot" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="5" r="3" /><path d="M2 15c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5z" /></svg></span></Link>}
    </span>
  );
}

/** A one-time welcome on the home page asking who they are. */
export function Welcome() {
  const { me, ready } = useMe();
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!ready || me) return;
    try { if (!localStorage.getItem(SEEN)) setShow(true); } catch { /* ignore */ }
  }, [ready, me]);
  const dismiss = () => { try { localStorage.setItem(SEEN, "1"); } catch { /* ignore */ } setShow(false); };
  if (!show || me || path !== "/") return null;
  return (
    <div className="welcome" role="region" aria-label="Welcome">
      <p><strong>Welcome!</strong> Tell us who you are and the tree will show how you&apos;re related to everyone in it.</p>
      <span className="row"><Link className="btn" href="/me" onClick={dismiss}>Choose who I am</Link><button className="link-btn" onClick={dismiss}>Not now</button></span>
    </div>
  );
}

/** Everyone says who they are first, so whatever they share is credited and the tree can show how they're related. */
export function RequireMe() {
  const { me, ready } = useMe();
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (!ready || me || path.startsWith("/me") || path.startsWith("/welcome") || path.startsWith("/admin") || path.startsWith("/review")) return;
    try { sessionStorage.setItem("tf_next", path + window.location.search); } catch { /* ignore */ }
    router.replace("/me");
  }, [ready, me, path, router]);
  return null;
}
