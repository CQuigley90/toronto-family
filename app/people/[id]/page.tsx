import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { approvedMemories, mediaUrl, portraits, type Memory } from "@/lib/memories";
import { MemoryCard } from "@/components/MemoryCard";
import { YouChip } from "@/components/YouChip";
import { BackLink } from "@/components/BackLink";
import { AdminLink } from "@/components/Admin";
import { by, people, sideOf, siblingsOf, familyOf, relation, bornText, parentsOf, childrenOf, spouseOf, lineOf, stories, years, familyGraph, STATUS_LABEL, STATUS_HELP, type Person } from "@/lib/data";

export const revalidate = 60;
export function generateStaticParams() { return people.map((p) => ({ id: p.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = by[(await params).id];
  return { title: p?.name ?? "Not found" };
}

type Kin = { id?: string; name: string; note?: string };

function Mini({ k, pic }: { k: Kin; pic?: string }) {
  const p = k.id ? by[k.id] : undefined;
  const sub = k.note ?? (p ? years(p) : "");
  const inner = (
    <>
      {pic ? <img src={pic} alt="" className="mini-pic" /> : <span className="mini-pic none" aria-hidden="true">{k.name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("")}</span>}
      <span className="mini-text"><strong>{k.name}</strong>{sub && <em>{sub}</em>}</span>
    </>
  );
  return k.id ? <Link href={`/people/${k.id}`} className={`mini st-${p?.status ?? "family"}`}>{inner}</Link> : <span className="mini off">{inner}</span>;
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const p = by[(await params).id];
  if (!p) notFound();
  const all = await approvedMemories(p.id).catch(() => [] as Memory[]);
  const pics = await portraits().catch(() => ({} as Record<string, string>));
  const photos = all.filter((m) => m.kind === "photo" && m.about[0] === p.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const fromFamily = all.filter((m) => m.kind !== "photo");
  const gallery = all.flatMap((m) => m.media.filter((x) => x.kind === "image" && !x.thumb).map((x) => ({ m, x })));

  // Family, as small tiles: parents, the person and their husband or wife, children.
  const fam = familyOf(p.id);
  const [father, mother] = parentsOf(p);
  const spouse = spouseOf(p.id);
  const parents: Kin[] = fam ? fam.parents : [father ? { id: father.id, name: father.name } : { name: "Father not yet known" }, mother ? { id: mother.id, name: mother.name } : { name: "Mother not yet known" }];
  const married: Kin | undefined = fam ? fam.spouse : spouse ? { id: spouse.id, name: spouse.name } : undefined;
  const kids: Kin[] = fam ? fam.children.map((c) => ({ id: c.id, name: c.name, note: c.step ? "stepchild" : undefined })) : childrenOf(p.id).map((c: Person) => ({ id: c.id, name: c.name }));

  const sibs: Kin[] = sideOf(p.id) === "down" ? [] : siblingsOf(p.id).map((x) => ({ id: x.id, name: x.name }));
  const line = p.line ? lineOf(p.line) : undefined;
  const own = stories.filter((s) => s.personId === p.id);
  const born = bornText(p);
  const when = (d?: string, place?: string) => [d, place].filter(Boolean).join(", ");
  const first = p.name.split(" ")[0];
  const portrait = photos[0]?.media.find((x) => x.kind === "image" && !x.thumb);
  return (
    <div className="wrap narrow person">
      <BackLink />
      <div className={`person-head${portrait ? " with-pic" : ""}`}>
        {portrait && <a href={mediaUrl(portrait.pathname)} target="_blank" rel="noreferrer" className="portrait"><img src={mediaUrl(portrait.pathname)} alt={p.name} /></a>}
        <div className="person-title">
          <span className="relation">{relation(p.id)}</span>
          <h1>{p.name}</h1>
          {p.aka && <span className="aka">{p.aka}</span>}
          <YouChip id={p.id} g={familyGraph()} />
        </div>
      </div>
      <AdminLink id={p.id} />
      {sideOf(p.id) !== "down" && <p className={`badge st-${p.status}`}><i /><span><strong>{STATUS_LABEL[p.status]}.</strong> {STATUS_HELP[p.status]}</span></p>}

      <div className="person-actions">
        <Link href={`/photo?about=${p.id}`} className="btn">{portrait ? "Add another photo" : `Add a photo of ${first}`}</Link>
        <Link href={`/add?about=${p.id}`} className="btn ghost">Add details</Link>
        <Link href="/share" className="btn ghost">Share a memory</Link>
      </div>

      {(born || p.bornPlace || p.died || line) && <dl className="vitals">
        {(born || p.bornPlace) && <><dt>Born</dt><dd>{when(born, p.bornPlace)}</dd></>}
        {(p.died || p.diedPlace) && <><dt>Died</dt><dd>{when(p.died, p.diedPlace)}</dd></>}
        {line && <><dt>Family line</dt><dd><Link href={`/lines/${line.key}`}>{line.name}</Link></dd></>}
      </dl>}

      <section className="section">
        <h2>Family</h2>
        <div className="kin-strip">
          {parents.length > 0 && <div><h3>Parents</h3>{parents.map((k, i) => <Mini key={i} k={k} pic={k.id ? pics[k.id] : undefined} />)}</div>}
          {married && <div><h3>Married</h3><Mini k={married} pic={married.id ? pics[married.id] : undefined} /></div>}
          {kids.length > 0 && <div><h3>{kids.length > 1 ? "Children" : "Child"}</h3>{kids.map((k, i) => <Mini key={i} k={k} pic={k.id ? pics[k.id] : undefined} />)}</div>}
          {sibs.length > 0 && <div><h3>{sibs.length > 1 ? "Brothers and sisters" : "Brother or sister"}</h3>{sibs.map((k, i) => <Mini key={i} k={k} pic={k.id ? pics[k.id] : undefined} />)}</div>}
        </div>
      </section>

      {p.immigrant && (
        <div className="voyage">
          <h2>Came to America{p.immigrant.arrived ? `, ${p.immigrant.arrived}` : ""}</h2>
          <p>From {p.immigrant.from}.{p.immigrant.note ? ` ${p.immigrant.note}.` : ""} <Link href="/coming-to-america">See the map of everyone who came</Link></p>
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
          <h2>In {first}&apos;s words</h2>
          <ul className="sources">{own.map((s) => <li key={s.id}><Link href={`/stories/${s.id}`}>{s.title}</Link></li>)}</ul>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="section">
          <h2>Photos</h2>
          <div className="gallery">
            {gallery.map(({ m, x }) => (
              <figure key={x.pathname}>
                <a href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer"><img src={mediaUrl(x.pathname)} alt={m.text || `Photo of ${p.name}`} loading="lazy" /></a>
                {m.kind === "photo" && <figcaption>{m.text && <span>{m.text} </span>}<em>Added by {m.from.name}</em></figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <h2>From the family</h2>
        {fromFamily.length > 0
          ? <div className="memories">{fromFamily.map((m) => <MemoryCard key={m.id} m={m} hideAbout={p.id} />)}</div>
          : <p className="muted">Nothing shared about {first} yet. Remember something? Add details or share a memory above.</p>}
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
