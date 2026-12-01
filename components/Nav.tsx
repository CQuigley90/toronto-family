"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Tree" },
  { href: "/people", label: "Everyone" },
  { href: "/coming-to-america", label: "Coming to America" },
  { href: "/lines", label: "Family lines" },
  { href: "/stories", label: "Stories" },
  { href: "/memories", label: "Memories" },
  { href: "/research", label: "Still looking" },
];

export function Nav() {
  const path = usePathname();
  const on = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  return (
    <nav className="nav" aria-label="Sections">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={on(l.href) ? "page" : undefined}>{l.label}</Link>
      ))}
    </nav>
  );
}
