import Link from "next/link";
import { by } from "@/lib/data";
import { mediaUrl, type Memory } from "@/lib/memories";
import { MineControls } from "./MineControls";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/Chicago" });

export function MemoryCard({ m, hideAbout }: { m: Memory; hideAbout?: string }) {
  const paras = m.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const about = m.about.filter((a) => a !== hideAbout && by[a]);
  return (
    <article className="memory" id={`m-${m.id}`}>
      {m.title && <h3>{m.title}</h3>}
      {paras.map((p, i) => <p key={i}>{p}</p>)}
      {m.media.filter((x) => x.kind === "audio").map((x) => <audio key={x.pathname} controls preload="none" src={mediaUrl(x.pathname)} />)}
      {m.media.some((x) => x.kind === "image" && !x.thumb) && (
        <div className="memory-photos">{m.media.filter((x) => x.kind === "image" && !x.thumb).map((x) => (
          <a key={x.pathname} href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer"><img src={mediaUrl(x.pathname)} alt={x.name ?? "Shared photo"} loading="lazy" /></a>
        ))}</div>
      )}
      {m.media.filter((x) => x.kind === "file").map((x) => <p key={x.pathname}><a href={mediaUrl(x.pathname)} target="_blank" rel="noreferrer">{x.name ?? "Attached file"}</a></p>)}
      <footer>
        {m.kind === "memory" || !m.kind ? "Shared by" : "Added by"} {m.from.personId && by[m.from.personId] ? <Link href={`/people/${m.from.personId}`}>{m.from.name}</Link> : m.from.name}
        {m.from.relation ? ` (${m.from.relation})` : ""}, {when(m.createdAt)}.
        {about.length > 0 && <> About {about.map((a, i) => <span key={a}>{i > 0 && (i === about.length - 1 ? " and " : ", ")}<Link href={`/people/${a}`}>{by[a].name}</Link></span>)}.</>}
        {m.editedAt ? " Edited." : ""}
      </footer>
      <MineControls id={m.id} title={m.title} text={m.text} />
    </article>
  );
}
