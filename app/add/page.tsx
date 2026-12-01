import type { Metadata } from "next";
import { ShareForm } from "@/components/ShareForm";
import { people, relation, identities, by } from "@/lib/data";

export const metadata: Metadata = { title: "Add details" };

export default async function Add({ searchParams }: { searchParams: Promise<{ about?: string }> }) {
  const a = (await searchParams).about;
  const who = a && by[a] ? by[a] : undefined;
  const opts = people.map((p) => ({ id: p.id, name: p.name, relation: relation(p.id) }));
  return (
    <div className="wrap narrow">
      <h1 className="page-title">{who ? `Add details about ${who.name.split(" ")[0]}` : "Add details"}</h1>
      <p className="lede">
        Know something the tree doesn&apos;t, or spot something wrong? Add it here, about anyone in the family or about yourself:
        a birthday, a hometown, a marriage, children, a job, a spelling.
      </p>
      <ShareForm people={opts} identities={identities} kind="detail" initialAbout={who ? [who.id] : []} />
    </div>
  );
}
