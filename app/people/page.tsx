import type { Metadata } from "next";
import { PersonList } from "@/components/PersonList";
import { Filter } from "@/components/Filter";
import { Legend } from "@/components/Legend";
import { people, sideOf, sibSide, generation, by, KIN } from "@/lib/data";

export const metadata: Metadata = { title: "Everyone" };

export default function People() {
  const order = (a: string, b: string) => generation(a) - generation(b);
  const side = (s: "raymond" | "rosemarie") => people.filter((p) => sideOf(p.id) === s && p.id !== (s === "raymond" ? "raymond" : "rosemarie")).sort((a, b) => order(a.id, b.id));
  const sibs = (s: "raymond" | "rosemarie") => people.filter((p) => sideOf(p.id) === "sib" && sibSide(p.id) === s).sort((a, b) => order(a.id, b.id));
  const families = KIN.filter((k) => k.parent === "couple").map((c) => {
    const under = (id: string): string[] => KIN.filter((k) => k.parent === id).flatMap((k) => [k.id, ...(k.spouse ? [k.spouse] : []), ...under(k.id)]);
    return { head: by[c.id], rest: [...(c.spouse ? [c.spouse] : []), ...under(c.id)].map((id) => by[id]) };
  });
  return (
    <div className="wrap">
      <h1 className="page-title">Everyone in the tree</h1>
      <p className="lede">Everyone in the tree, closest generations first. The colored mark beside each name shows how sure we are.</p>
      <div className="row spread"><Filter target="#everyone" placeholder="Find someone by name" /><Legend /></div>
      <div id="everyone">
      <div className="side-cols">
        <section data-group>
          <h2>Raymond&apos;s family</h2>
          <PersonList list={[by.raymond, ...side("raymond")]} />
        </section>
        <section data-group>
          <h2>Rose Marie&apos;s family</h2>
          <PersonList list={[by.rosemarie, ...side("rosemarie")]} />
        </section>
      </div>
      <section className="section" data-group>
        <h2>Brothers and sisters</h2>
        <p className="muted small">The brothers and sisters of Raymond, Rose Marie and their ancestors: our aunts, uncles and great-uncles, back to the 1780s.</p>
        <div className="side-cols">
          <section data-group>
            <h2>On Raymond&apos;s side</h2>
            <PersonList list={sibs("raymond")} />
          </section>
          <section data-group>
            <h2>On Rose Marie&apos;s side</h2>
            <PersonList list={sibs("rosemarie")} />
          </section>
        </div>
      </section>
      <section className="section" data-group>
        <h2>Their children and grandchildren</h2>
        <div className="side-cols">
          {families.map((f) => (
            <section key={f.head.id} data-group>
              <h2>{f.head.name.split(" ")[0]}&apos;s family</h2>
              <PersonList list={[f.head, ...f.rest]} />
            </section>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
