"use client";
import { useEffect, useRef, useState } from "react";

/* A search box that hides list items (marked data-search) that don't match. */
export function Filter({ target, placeholder }: { target: string; placeholder: string }) {
  const [q, setQ] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const first = useRef(true);
  useEffect(() => {
    const root = document.querySelector(target);
    if (!root) return;
    const s = q.trim().toLowerCase();
    let shown = 0;
    root.querySelectorAll<HTMLElement>("[data-search]").forEach((el) => {
      const hit = !s || (el.dataset.search ?? "").includes(s);
      el.hidden = !hit;
      if (hit) shown++;
    });
    root.querySelectorAll<HTMLElement>("[data-group]").forEach((g) => { g.hidden = Boolean(s) && !g.querySelector("[data-search]:not([hidden])"); });
    if (first.current) { first.current = false; return; }
    setCount(s ? shown : null);
  }, [q, target]);
  return (
    <div className="filter">
      <input className="find-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {count !== null && <span className="muted small" aria-live="polite">{count === 0 ? "No one by that name yet." : `${count} found`}</span>}
    </div>
  );
}
