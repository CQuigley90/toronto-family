import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PersonList } from "@/components/PersonList";
import { lines, lineOf, peopleInLine, LINE_SIDE, relation } from "@/lib/data";

export function generateStaticParams() { return lines.map((l) => ({ key: l.key })); }
export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  return { title: `${lineOf((await params).key)?.name ?? "Not found"} line` };
}

export default async function LinePage({ params }: { params: Promise<{ key: string }> }) {
  const l = lineOf((await params).key);
  if (!l) notFound();
  const list = peopleInLine(l.key);
  return (
    <div className="wrap narrow">
      <Link href="/lines" className="back">All family lines</Link>
      <span className="relation">{LINE_SIDE[l.key] === "raymond" ? "Raymond's side" : "Rose Marie's side"}</span>
      <h1 className="page-title">The {l.name} line</h1>
      <p className="lede">{l.summary}</p>
      <section className="section">
        <h2>From {l.origin}</h2>
        <PersonList list={list} sub={(p) => `${relation(p.id)}${p.immigrant ? `. Came to America${p.immigrant.arrived ? ` ${p.immigrant.arrived}` : ""}` : ""}`} />
      </section>
    </div>
  );
}
