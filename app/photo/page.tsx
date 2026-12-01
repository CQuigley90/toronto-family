import type { Metadata } from "next";
import { ShareForm } from "@/components/ShareForm";
import { people, relation, identities, by } from "@/lib/data";

export const metadata: Metadata = { title: "Add a photo" };

export default async function AddPhoto({ searchParams }: { searchParams: Promise<{ about?: string }> }) {
  const a = (await searchParams).about;
  const who = a && by[a] ? by[a] : undefined;
  const opts = people.map((p) => ({ id: p.id, name: p.name, relation: relation(p.id) }));
  return (
    <div className="wrap narrow">
      <h1 className="page-title">{who ? `Add a photo of ${who.name.split(" ")[0]}` : "Add a photo"}</h1>
      <p className="lede">Put a face to a name. A photo you add shows on the tree and on that person&apos;s page for the whole family.</p>
      <ShareForm people={opts} identities={identities} kind="photo" initialAbout={who ? [who.id] : []} />
    </div>
  );
}
