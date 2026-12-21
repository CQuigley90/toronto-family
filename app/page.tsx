import Link from "next/link";
import { Tree } from "@/components/Tree";
import { Legend } from "@/components/Legend";
import { IntroCard } from "@/components/IntroCard";
import { treeLayout } from "@/lib/layout";
import { people, sideOf, familyGraph, KIN } from "@/lib/data";
import { portraits } from "@/lib/memories";
import { cards } from "@/lib/cards";

export const revalidate = 60;

export default async function Home() {
  const pics = await portraits().catch(() => ({} as Record<string, string>));
  const t = treeLayout(pics);
  const ancestors = people.filter((p) => sideOf(p.id) === "jmq" || sideOf(p.id) === "esther").length - 2;
  return (
    <div className="tree-home">
      <Tree t={t} g={familyGraph()} cards={cards(pics)}>
        <IntroCard title={<h1>Mike &amp; Esther Quigley&apos;s Family Tree</h1>}>
          <p>
            Their families came from Ireland, England and Canada to Chicago, and Mike and Esther brought the family to Tucson.{" "}
            {ancestors} of their ancestors are to the right, and the {KIN.length} of the family who came after them, so far, to the left.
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
