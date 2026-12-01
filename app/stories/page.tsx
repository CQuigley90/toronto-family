import type { Metadata } from "next";
import Link from "next/link";
import { stories, by } from "@/lib/data";
import { approvedMemories } from "@/lib/memories";
import { MemoryCard } from "@/components/MemoryCard";

export const revalidate = 60;

export const metadata: Metadata = { title: "Stories" };

export default async function Stories() {
  const shared = (await approvedMemories(undefined, "memory").catch(() => [])).slice(0, 6);
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Stories</h1>
      <p className="lede">What the family wrote down or remembered, kept in their own words.</p>
      <ul className="story-list">
        {stories.map((s) => (
          <li key={s.id}>
            <h2><Link href={`/stories/${s.id}`}>{s.title}</Link></h2>
            <p className="by">By {s.personId && by[s.personId] ? <Link href={`/people/${s.personId}`}>{s.author}</Link> : s.author}. {s.chapters.length > 1 ? `${s.chapters.length} chapters.` : ""}</p>
            <p>{s.about}</p>
          </li>
        ))}
      </ul>
      <section className="section" id="shared">
        <div className="row spread"><h2>Shared by the family</h2><Link href="/share" className="btn">Share a memory</Link></div>
        {shared.length
          ? <><div className="memories">{shared.map((m) => <MemoryCard key={m.id} m={m} />)}</div><p><Link href="/memories">All memories and details from the family</Link></p></>
          : <p className="muted">Nothing shared yet. Record or write a story you remember and it will appear here, and on the page of everyone it&apos;s about.</p>}
      </section>
    </div>
  );
}
