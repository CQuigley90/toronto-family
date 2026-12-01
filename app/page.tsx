import Link from "next/link";
import { Tree } from "@/components/Tree";
import { Legend } from "@/components/Legend";
import { IntroCard } from "@/components/IntroCard";
import { treeLayout } from "@/lib/layout";
import { people, sideOf, familyGraph, KIN } from "@/lib/data";
import { portraits } from "@/lib/memories";

export const revalidate = 60;

export default async function Home() {
  const t = treeLayout(await portraits().catch(() => ({})));
  const ancestors = people.filter((p) => sideOf(p.id) === "raymond" || sideOf(p.id) === "rosemarie").length - 2;
  return (
    <div className="tree-home">
      <Tree t={t} g={familyGraph()}>
        <IntroCard title={<h1>Raymond &amp; Rose Marie Toronto</h1>}>
          <p>
            Raymond&apos;s family came from Marsico Nuovo and Sicily; Rose Marie&apos;s from Damascus. {ancestors} of their ancestors
            are to the right, and the {KIN.length} of the family who came after them to the left.
          </p>
          <Legend step />
          <div className="intro-actions">
            <Link href="/photo" className="btn">Add a photo</Link>
            <Link href="/add" className="btn ghost">Add details</Link>
            <Link href="/share" className="btn ghost">Share a memory</Link>
          </div>
        </IntroCard>
      </Tree>
    </div>
  );
}
