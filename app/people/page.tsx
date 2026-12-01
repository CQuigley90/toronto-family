import type { Metadata } from "next";
import { PersonList } from "@/components/PersonList";
import { Legend } from "@/components/Legend";
import { people, sideOf, generation, by } from "@/lib/data";

export const metadata: Metadata = { title: "Everyone" };

export default function People() {
  const order = (a: string, b: string) => generation(a) - generation(b);
  const side = (s: "raymond" | "rosemarie") => people.filter((p) => sideOf(p.id) === s && p.id !== (s === "raymond" ? "raymond" : "rosemarie")).sort((a, b) => order(a.id, b.id));
  const down = people.filter((p) => sideOf(p.id) === "down").sort((a, b) => generation(b.id) - generation(a.id));
  return (
    <div className="wrap">
      <h1 className="page-title">Everyone in the tree</h1>
      <p className="lede">Closest generations first. The colored mark beside each name shows how sure we are.</p>
      <Legend />
      <div className="side-cols">
        <section>
          <h2>Raymond&apos;s family</h2>
          <PersonList list={[by.raymond, ...side("raymond")]} />
        </section>
        <section>
          <h2>Rose Marie&apos;s family</h2>
          <PersonList list={[by.rosemarie, ...side("rosemarie")]} />
        </section>
      </div>
      <section className="section">
        <h2>Their children and grandchildren</h2>
        <PersonList list={down} />
      </section>
    </div>
  );
}
