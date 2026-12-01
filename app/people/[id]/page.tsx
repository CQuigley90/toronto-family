import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { approvedMemories } from "@/lib/memories";
import { MemoryCard } from "@/components/MemoryCard";
import { by, people, sideOf, familyOf, relation, bornText, parentsOf, childrenOf, spouseOf, lineOf, stories, STATUS_LABEL, STATUS_HELP } from "@/lib/data";

export const revalidate = 60;
export function generateStaticParams() { return people.map((p) => ({ id: p.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = by[(await params).id];
  return { title: p?.name ?? "Not found" };
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const p = by[(await params).id];
  if (!p) notFound();
  const [father, mother] = parentsOf(p);
  const kids = childrenOf(p.id);
  const spouse = spouseOf(p.id);
  const fam = familyOf(p.id);
  const memories = await approvedMemories(p.id, "memory");
  const details = await approvedMemories(p.id, "detail");
  const line = p.line ? lineOf(p.line) : undefined;
  const own = stories.filter((s) => s.personId === p.id);
  const born = bornText(p);
  const when = (d?: string, place?: string) => [d, place].filter(Boolean).join(", ");
  return (
    <div className="wrap narrow">
      <Link href="/" className="back">Back to the tree</Link>
      <div className="person-head">
        <span className="relation">{relation(p.id)}</span>
        <h1>{p.name}</h1>
        {p.aka && <span className="aka">{p.aka}</span>}
        {sideOf(p.id) !== "down" && <span className={`badge st-${p.status}`}><i /><span><strong>{STATUS_LABEL[p.status]}.</strong> {STATUS_HELP[p.status]}</span></span>}
      </div>

      {(born || p.bornPlace || p.died || line) && <dl className="vitals">
        {(born || p.bornPlace) && <><dt>Born</dt><dd>{when(born, p.bornPlace)}</dd></>}
        {(p.died || p.diedPlace) && <><dt>Died</dt><dd>{when(p.died, p.diedPlace)}</dd></>}
        {line && <><dt>Family line</dt><dd><Link href={`/lines/${line.key}`}>{line.name}</Link></dd></>}
      </dl>}

      {p.immigrant && (
        <div className="voyage">
          <h2>Came to America{p.immigrant.arrived ? `, ${p.immigrant.arrived}` : ""}</h2>
          <p>From {p.immigrant.from}.{p.immigrant.note ? ` ${p.immigrant.note}.` : ""} <Link href="/coming-to-america">Everyone who came</Link></p>
        </div>
      )}

      {p.facts.length > 0 && (
        <section className="section">
          <h2>What we know</h2>
          <ul className="facts">{p.facts.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </section>
      )}

      {own.length > 0 && (
        <section className="section">
          <h2>In {p.name.split(" ")[0]}&apos;s words</h2>
          <ul className="sources">{own.map((s) => <li key={s.id}><Link href={`/stories/${s.id}`}>{s.title}</Link></li>)}</ul>
        </section>
      )}

      <section className="section">
        <h2>Details from the family</h2>
        {details.length > 0 && <div className="memories">{details.map((m) => <MemoryCard key={m.id} m={m} hideAbout={p.id} />)}</div>}
        <p className="muted">{details.length ? "Know more?" : `Know something about ${p.name.split(" ")[0]} that isn't here, or see something wrong?`} <Link href={`/add?about=${p.id}`}>Add details about {p.name.split(" ")[0]}</Link></p>
      </section>

      <section className="section">
        <h2>Memories from the family</h2>
        {memories.length > 0 && <div className="memories">{memories.map((m) => <MemoryCard key={m.id} m={m} hideAbout={p.id} />)}</div>}
        <p className="muted">{memories.length ? "Remember something else?" : `Do you remember ${p.name.split(" ")[0]}, or a story about them?`} <Link href="/share">Share a memory</Link></p>
      </section>

      <section className="section">
        <h2>Family</h2>
        {fam ? (
          <dl className="kin">
            {fam.parents.length > 0 && <><dt>Parents</dt>
            <dd>{fam.parents.map((x, i) => <span key={i}>{i > 0 && " and "}{x.id ? <Link href={`/people/${x.id}`}>{x.name}</Link> : x.name}{x.note ? ` (${x.note})` : ""}</span>)}</dd></>}
            {fam.spouse && <><dt>Married</dt><dd><Link href={`/people/${fam.spouse.id}`}>{fam.spouse.name}</Link></dd></>}
            {fam.children.length > 0 && <><dt>Children</dt><dd>{fam.children.map((c, i) => <span key={c.id}>{i > 0 && ", "}<Link href={`/people/${c.id}`}>{c.name}</Link>{c.step ? " (stepchild)" : ""}</span>)}</dd></>}
          </dl>
        ) : (
          <dl className="kin">
            <dt>Parents</dt>
            <dd>
              {!father && !mother ? <span className="muted">Not yet known</span> : <>
                {father ? <Link href={`/people/${father.id}`}>{father.name}</Link> : <span className="muted">Father not yet known</span>}
                {" and "}
                {mother ? <Link href={`/people/${mother.id}`}>{mother.name}</Link> : <span className="muted">mother not yet known</span>}
              </>}
            </dd>
            {spouse && <><dt>Married</dt><dd><Link href={`/people/${spouse.id}`}>{spouse.name}</Link></dd></>}
            {kids.length > 0 && <><dt>{kids.length > 1 ? "Children" : "Child"} in the tree</dt><dd>{kids.map((k, i) => <span key={k.id}>{i > 0 && ", "}<Link href={`/people/${k.id}`}>{k.name}</Link></span>)}</dd></>}
          </dl>
        )}
      </section>

      {p.sources && p.sources.length > 0 && (
        <section className="section">
          <h2>Records</h2>
          <p className="muted small">Most of these open on FamilySearch, which needs a free account to view.</p>
          <ul className="sources">{p.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>
        </section>
      )}
    </div>
  );
}
