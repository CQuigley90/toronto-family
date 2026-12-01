import type { Metadata } from "next";
import Link from "next/link";
import { people, relation, isLiving, sideOf, type Person } from "@/lib/data";

export const metadata: Metadata = { title: "Timeline" };

type Ev = { year: number; approx: boolean; kind: "born" | "died" | "arrived"; p: Person; text: string };

const yearIn = (s?: string) => { const m = s?.match(/\b(1[6-9]\d\d|20\d\d)\b/); return m ? Number(m[1]) : null; };
const approx = (s?: string) => /about|c\.|\?| or /.test(s ?? "");
const place = (s?: string) => (s ? s.replace(/, (Italy|Syria|New Jersey|Massachusetts|United States)$/, (m) => m) : "");

function events(): Ev[] {
  const out: Ev[] = [];
  for (const p of people) {
    const by = yearIn(p.born), dy = yearIn(p.died), ay = yearIn(p.immigrant?.arrived);
    if (by) out.push({ year: by, approx: approx(p.born), kind: "born", p, text: `${p.name} is born${p.bornPlace && !isLiving(p) ? ` in ${place(p.bornPlace)}` : ""}` });
    if (ay) out.push({ year: ay, approx: approx(p.immigrant?.arrived), kind: "arrived", p, text: `${p.name} arrives in America from ${p.immigrant!.from.replace(/ \(.*\)/, "")}${p.immigrant?.note ? `. ${p.immigrant.note}` : ""}` });
    if (dy) out.push({ year: dy, approx: approx(p.died), kind: "died", p, text: `${p.name} dies${p.diedPlace ? ` in ${place(p.diedPlace)}` : ""}` });
  }
  const order = { born: 0, arrived: 1, died: 2 };
  return out.sort((a, b) => a.year - b.year || order[a.kind] - order[b.kind]);
}

export default function Timeline() {
  const ev = events();
  const eras = new Map<string, Ev[]>();
  for (const e of ev) {
    const era = e.year < 1850 ? "Before 1850" : e.year < 1900 ? "1850 to 1899" : e.year < 1914 ? "1900 to 1913: the crossings" : e.year < 1950 ? "1914 to 1949" : e.year < 2000 ? "1950 to 1999" : "Since 2000";
    eras.set(era, [...(eras.get(era) ?? []), e]);
  }
  const undated = people.filter((p) => sideOf(p.id) !== "down" && !yearIn(p.born) && !yearIn(p.died)).length;
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Timeline</h1>
      <p className="lede">The family year by year, from the oldest records in Marsico Nuovo to today. Years marked c. are approximate.</p>
      {[...eras.entries()].map(([era, list]) => (
        <section key={era} className="era">
          <h2>{era}</h2>
          <ol className="tl">
            {list.map((e, i) => (
              <li key={i} className={`tl-${e.kind} side-${sideOf(e.p.id)}`}>
                <span className="tl-year">{e.approx ? "c. " : ""}{e.year}</span>
                <span className="tl-text"><Link href={`/people/${e.p.id}`}>{e.text}</Link><em>{relation(e.p.id)}</em></span>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {undated > 0 && <p className="muted small section">{undated} people in the tree don&apos;t have dates yet. <Link href="/add">Know a birthday or a year?</Link></p>}
    </div>
  );
}
