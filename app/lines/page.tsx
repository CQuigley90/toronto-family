import type { Metadata } from "next";
import Link from "next/link";
import { lines, LINE_SIDE } from "@/lib/data";

export const metadata: Metadata = { title: "Family lines" };

export default function Lines() {
  const group = (s: "jmq" | "esther") => lines.filter((l) => LINE_SIDE[l.key] === s);
  return (
    <div className="wrap">
      <h1 className="page-title">Family lines</h1>
      <p className="lede">Each surname in the tree, where it comes from, and who carried it.</p>
      <div className="side-cols">
        {(["jmq", "esther"] as const).map((s) => (
          <section key={s}>
            <h2>{s === "jmq" ? "Mike's side" : "Esther's side"}</h2>
            <ul className="line-list">
              {group(s).map((l) => (
                <li key={l.key}>
                  <h3><Link href={`/lines/${l.key}`}>{l.name}</Link></h3>
                  <p className="origin">{l.origin}</p>
                  <p>{l.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
