"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "./Who";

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
  const { me } = useMe();
  // Collin's own devices get an Admin link (the page itself still asks for the admin password).
  const links = me?.personId === "collin" ? [LINKS[0], { href: "/review", label: "Admin" }, ...LINKS.slice(1)] : LINKS;
  const on = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`) || (href === "/stories" && path === "/memories"));
  return (
    <nav className="nav" aria-label="Sections">
      {links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={on(l.href) ? "page" : undefined}>{l.label}</Link>
      ))}
    </nav>
  );
}
