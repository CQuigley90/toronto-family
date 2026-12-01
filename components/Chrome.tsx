"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Hides what it wraps on the given pages (by default, the welcome / family code page). */
export function Chrome({ children, hideOn = ["/welcome"] }: { children: React.ReactNode; hideOn?: string[] }) {
  return hideOn.includes(usePathname()) ? null : <>{children}</>;
}

/** Keeps --top-h set to the header's height, so the home tree can fill the rest of the screen. */
export function HeaderHeight() {
  useEffect(() => {
    const h = document.querySelector<HTMLElement>(".top");
    if (!h) return;
    const set = () => document.documentElement.style.setProperty("--top-h", `${h.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(h);
    return () => ro.disconnect();
  }, []);
  return null;
}
