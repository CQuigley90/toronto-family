import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { by, people, sideOf, relation, bornText, parentsOf, childrenOf, spouseOf, lineOf, stories, STATUS_LABEL, STATUS_HELP } from "@/lib/data";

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
        <span className={`badge st-${p.status}`}><i /><span><strong>{STATUS_LABEL[p.status]}.</strong> {STATUS_HELP[p.status]}</span></span>
      </div>

      <dl className="vitals">
        {(born || p.bornPlace) && <><dt>Born</dt><dd>{when(born, p.bornPlace)}</dd></>}
        {(p.died || p.diedPlace) && <><dt>Died</dt><dd>{when(p.died, p.diedPlace)}</dd></>}
        {line && <><dt>Family line</dt><dd><Link href={`/lines/${line.key}`}>{line.name}</Link></dd></>}
      </dl>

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
        <h2>Family</h2>
        <dl className="kin">
          {(father || mother || sideOf(p.id) !== "down") && <><dt>Parents</dt>
          <dd>
            {!father && !mother ? <span className="muted">Not yet known</span> : sideOf(p.id) === "down" ? [father, mother].filter(Boolean).map((x, i) => <span key={x!.id}>{i > 0 && " and "}<Link href={`/people/${x!.id}`}>{x!.name}</Link></span>) : <>
              {father ? <Link href={`/people/${father.id}`}>{father.name}</Link> : <span className="muted">Father not yet known</span>}
              {" and "}
              {mother ? <Link href={`/people/${mother.id}`}>{mother.name}</Link> : <span className="muted">mother not yet known</span>}
            </>}
          </dd></>}
          {spouse && <><dt>Married</dt><dd><Link href={`/people/${spouse.id}`}>{spouse.name}</Link></dd></>}
          {kids.length > 0 && <><dt>{kids.length > 1 ? "Children" : "Child"} in the tree</dt><dd>{kids.map((k, i) => <span key={k.id}>{i > 0 && ", "}<Link href={`/people/${k.id}`}>{k.name}</Link></span>)}</dd></>}
        </dl>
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
