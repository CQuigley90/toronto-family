import Link from "next/link";
import { Tree } from "@/components/Tree";
import { Legend } from "@/components/Legend";
import { treeLayout } from "@/lib/layout";
import { immigrants, people, stories, sideOf, familyGraph, KIN } from "@/lib/data";
import { portraits } from "@/lib/memories";

export const revalidate = 60;

export default async function Home() {
  const t = treeLayout(await portraits().catch(() => ({})));
  const ancestors = people.filter((p) => sideOf(p.id) === "raymond" || sideOf(p.id) === "rosemarie").length - 2;
  const living = KIN.length;
  return (
    <>
      <section className="hero">
        <h1>Raymond &amp; Rose Marie Toronto<span>and the families that made them</span></h1>
        <p className="lede">
          Raymond&apos;s people came from Marsico Nuovo in the hills of Basilicata and from Sicily. Rose Marie&apos;s came from Damascus.
          Here are {ancestors} of their ancestors found so far, {living} of the family that came after them, the stories they left,
          and how each of them got to America.
        </p>
      </section>
      <div className="how"><Legend step /></div>
      <Tree t={t} g={familyGraph()} />
      <div className="contribute">
        <div>
          <h2>Know something the tree doesn&apos;t?</h2>
          <p>Add a photo of someone, a birthday, a hometown or a correction about anyone in the family, including yourself. Or share a story you remember.</p>
        </div>
        <div className="row">
          <Link href="/photo" className="btn">Add a photo</Link>
          <Link href="/add" className="btn ghost">Add details</Link>
          <Link href="/share" className="btn ghost">Share a memory</Link>
        </div>
      </div>
      <div className="paths">
        <Link href="/coming-to-america"><h2>Coming to America</h2><p>{immigrants.length} ancestors crossed the ocean between the 1890s and 1913. The map of where they came from, and when.</p></Link>
        <Link href="/timeline"><h2>Timeline</h2><p>From Antonio di Taranto in the 1700s to the newest great-grandchild, year by year.</p></Link>
        <Link href="/stories"><h2>Stories</h2><p>{stories.map((s) => s.title).join(" and ")}, in their own words, plus what the family shares.</p></Link>
      </div>
    </>
  );
}
