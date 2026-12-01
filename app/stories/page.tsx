import type { Metadata } from "next";
import Link from "next/link";
import { stories, by } from "@/lib/data";

export const metadata: Metadata = { title: "Stories" };

export default function Stories() {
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
      <p className="section">More stories, recordings and photos from relatives are on the <Link href="/memories">family memories</Link> page.</p>
    </div>
  );
}
