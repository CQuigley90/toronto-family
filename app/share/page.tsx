import type { Metadata } from "next";
import { ShareForm } from "@/components/ShareForm";
import { people, relation, identities } from "@/lib/data";

export const metadata: Metadata = { title: "Share a memory" };

export default function Share() {
  const opts = people.map((p) => ({ id: p.id, name: p.name, relation: relation(p.id) }));
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Share a memory</h1>
      <p className="lede">A story you were told, a recipe, where someone lived or worked, what a grandparent was like. Say it out loud or write it down; either is perfect.</p>
      <ShareForm people={opts} identities={identities} />
    </div>
  );
}
