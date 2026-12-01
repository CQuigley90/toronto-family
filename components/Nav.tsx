"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Tree" },
  { href: "/people", label: "Everyone" },
  { href: "/timeline", label: "Timeline" },
  { href: "/coming-to-america", label: "Coming to America" },
  { href: "/stories", label: "Stories" },
  { href: "/lines", label: "Family lines" },
  { href: "/research", label: "Still looking" },
];

export function Nav() {
  const path = usePathname();
  const on = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`) || (href === "/stories" && path === "/memories"));
  return (
    <nav className="nav" aria-label="Sections">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={on(l.href) ? "page" : undefined}>{l.label}</Link>
      ))}
    </nav>
  );
}
