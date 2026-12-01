"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "tf_back";
const label = (path: string) => {
  const p = path.split("?")[0];
  if (p === "/") return "Back to the tree";
  if (p === "/people") return "Back to everyone";
  if (p === "/timeline") return "Back to the timeline";
  if (p === "/coming-to-america") return "Back to Coming to America";
  if (p.startsWith("/stories")) return "Back to the stories";
  if (p.startsWith("/lines/")) return "Back to the family line";
  if (p === "/lines") return "Back to family lines";
  if (p === "/research") return "Back to Still looking";
  return "Back";
};

/** Remembers the last page that wasn't a person's page, so "Back" on a person goes where you came from. */
export function RouteMemory() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/people/")) return;
    if (["/welcome", "/photo", "/add", "/share", "/admin", "/me", "/review"].some((x) => path.startsWith(x))) return;
    try { sessionStorage.setItem(KEY, path + window.location.search); } catch { /* ignore */ }
  }, [path]);
  return null;
}

export function BackLink() {
  const [to, setTo] = useState("/");
  useEffect(() => { try { setTo(sessionStorage.getItem(KEY) || "/"); } catch { /* ignore */ } }, []);
  return <Link href={to} className="back">{label(to)}</Link>;
}
