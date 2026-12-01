"use client";
import Link from "next/link";
import type { Graph } from "@/lib/data";
import { relationTo } from "@/lib/kinship";
import { useMe } from "./Who";

/** "Felice is your 2nd great-grandfather" for whoever has picked themselves on this device. */
export function YouChip({ id, g }: { id: string; g: Graph }) {
  const { me, ready } = useMe();
  if (!ready) return null;
  if (!me?.personId || !g.p[me.personId]) {
    return me ? null : <span className="you-chip ask"><Link href="/me">Pick who you are</Link> to see how you&apos;re related</span>;
  }
  const r = relationTo(g, me.personId, id);
  if (!r) return null;
  if (r === "you") return <span className="you-chip">This is you</span>;
  return <span className="you-chip">{g.n[id].split(" ")[0]} is {r}</span>;
}
