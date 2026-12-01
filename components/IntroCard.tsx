"use client";
import { useEffect, useState } from "react";
import { Welcome } from "./Who";
import { NotifyPrompt } from "./Notify";

/** The card floating over the tree: title, a line about the family, the key and the buttons. Folds away. */
export function IntroCard({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem("tf_intro") === "open" && window.innerWidth >= 700) setOpen(true); } catch { /* ignore */ }
  }, []);
  const toggle = (o: boolean) => { setOpen(o); try { localStorage.setItem("tf_intro", o ? "open" : "closed"); } catch { /* ignore */ } };
  return (
    <div className={`intro ${open ? "open" : "closed"}`}>
      <div className="intro-head">
        {title}
        <button className="intro-toggle" onClick={() => toggle(!open)} aria-expanded={open}>{open ? "Hide" : "More"}</button>
      </div>
      {open && <div className="intro-body">{children}</div>}
      <Welcome />
      <NotifyPrompt />
    </div>
  );
}
