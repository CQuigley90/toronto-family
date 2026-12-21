import type { Metadata } from "next";
import Link from "next/link";
import { immigrants, relation } from "@/lib/data";
import { JourneyMap } from "@/components/JourneyMap";

export const metadata: Metadata = { title: "Coming to America" };

export default function ComingToAmerica() {
  return (
    <div className="wrap cta">
      <h1 className="page-title">Coming to America</h1>
      <p className="lede">
        Nearly all of Mike and Esther&apos;s families came from Ireland, some by way of England and Canada. These are the ancestors
        known to have made the crossing, in the order they arrived as far as we know.
      </p>
      <JourneyMap />
      <ol className="voyages">
        {immigrants.map((p) => {
          const im = p.immigrant!;
          return (
            <li key={p.id}>
              <span className="when">{im.arrived ? `Arrived ${im.arrived}` : "Arrival date not yet found"}</span>
              <h2><Link href={`/people/${p.id}`}>{p.name}</Link></h2>
              <p className="from">{relation(p.id)}, from {im.from}</p>
              {im.note && <p className="note">{im.note}.</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
