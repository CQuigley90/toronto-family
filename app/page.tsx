import Link from "next/link";
import { Tree } from "@/components/Tree";
import { Legend } from "@/components/Legend";
import { treeLayout } from "@/lib/layout";
import { immigrants, people, stories, sideOf } from "@/lib/data";

export default function Home() {
  const t = treeLayout();
  const ancestors = people.filter((p) => sideOf(p.id) === "raymond" || sideOf(p.id) === "rosemarie").length - 2;
  return (
    <>
      <section className="hero">
        <h1>Raymond &amp; Rose Marie Toronto<span>and the families that made them</span></h1>
        <p className="lede">
          Raymond&apos;s people came from Marsico Nuovo in the hills of Basilicata and from Sicily. Rose Marie&apos;s came from Damascus.
          Here are {ancestors} of their ancestors found so far, the stories they left, and how each of them got to America.
        </p>
      </section>
      <div className="how">
        <p>Their parents and grandparents branch out to the right, Raymond&apos;s above and Rose Marie&apos;s below. Their children, grandchildren and great-grandchildren are to the left, with dashed lines for stepchildren. Tap anyone to read about them.</p>
        <Legend />
      </div>
      <Tree t={t} />
      <div className="contribute">
        <div>
          <h2>Know something the tree doesn&apos;t?</h2>
          <p>Add a birthday, a hometown, a marriage or a correction about anyone in the family, including yourself. Or share a story you remember.</p>
        </div>
        <div className="row">
          <Link href="/add" className="btn">Add details</Link>
          <Link href="/share" className="btn ghost">Share a memory</Link>
        </div>
      </div>
      <div className="paths">
        <Link href="/coming-to-america"><h2>Coming to America</h2><p>{immigrants.length} ancestors crossed the ocean between the 1890s and 1913. Who came, from where, and when.</p></Link>
        <Link href="/stories"><h2>Stories</h2><p>{stories.map((s) => s.title).join(" and ")}, in their own words.</p></Link>
        <Link href="/lines"><h2>Family lines</h2><p>Toronto, Maita and Geraci on Raymond&apos;s side; Hamway and Sakey on Rose Marie&apos;s.</p></Link>
      </div>
    </>
  );
}
