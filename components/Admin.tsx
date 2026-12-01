"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMe, type Me } from "./Who";

const FLAG = "tf_admin";

/** Remembers on this device that Collin is signed in as the admin (only to show links; the server still checks). */
export function AdminFlag({ on, me, next }: { on: boolean; me?: Me; next?: string }) {
  const { save } = useMe();
  const router = useRouter();
  useEffect(() => {
    try { if (on) localStorage.setItem(FLAG, "1"); else localStorage.removeItem(FLAG); } catch { /* ignore */ }
    if (me) {
      save(me);
      let to = next ?? "/";
      if (to === "/") { try { sessionStorage.removeItem("tf_view"); } catch { /* ignore */ } to = `/?p=${me.personId}`; }
      router.replace(to);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return me ? <div className="wrap narrow"><p className="muted">Signing you in…</p></div> : null;
}

/** On the admin's own page: the way into managing what the family shares. */
export function AdminLink({ id }: { id: string }) {
  const { me } = useMe();
  const [admin, setAdmin] = useState(false);
  useEffect(() => { try { setAdmin(localStorage.getItem(FLAG) === "1"); } catch { /* ignore */ } }, []);
  if (!admin || me?.personId !== id) return null;
  return (
    <div className="admin-card">
      <p><strong>You&apos;re the admin.</strong> See everything the family has shared, and fix, hide or delete anything.</p>
      <Link href="/review" className="btn">Manage what the family shares</Link>
    </div>
  );
}
