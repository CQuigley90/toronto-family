import type { Metadata } from "next";
import Link from "next/link";
import { approvedMemories } from "@/lib/memories";
import { MemoryCard } from "@/components/MemoryCard";

export const metadata: Metadata = { title: "Family memories" };
export const revalidate = 60;

export default async function Memories() {
  const list = await approvedMemories(undefined, "memory");
  const details = await approvedMemories(undefined, "detail");
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Family memories</h1>
      <p className="lede">Stories, recordings and photos shared by the family, and details they&apos;ve added to the tree.</p>
      <p><Link href="/share" className="btn">Share a memory</Link></p>
      {list.length ? <div className="memories">{list.map((m) => <MemoryCard key={m.id} m={m} />)}</div>
        : <p className="muted">Nothing here yet. Be the first: share a story you remember.</p>}
      <section className="section">
        <h2>Details the family has added</h2>
        <p><Link href="/add">Add details</Link></p>
        {details.length ? <div className="memories">{details.map((m) => <MemoryCard key={m.id} m={m} />)}</div> : <p className="muted">None yet.</p>}
      </section>
    </div>
  );
}
