import Link from "next/link";
import type { Story, Chapter } from "@/lib/data";
import { Listen } from "./Listen";

/** One chapter of a story, with the chapter list beside it. Part "1".."n" for the reading edition, "page-1".. for the original transcript. */
export function Reader({ story, original, index }: { story: Story; original: boolean; index: number }) {
  const list: Chapter[] = (original ? story.original : story.chapters) ?? [];
  const href = (i: number) => `/stories/${story.id}/${original ? `page-${i + 1}` : i + 1}`;
  const c = list[index];
  const paras = c.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="wrap">
      <Link href="/stories" className="back">All stories</Link>
      <h1 className="page-title">{story.title}</h1>
      <p className="by">By {story.author}{original ? ". The handwritten pages, transcribed word for word." : ""}</p>
      <div className="reader">
        <nav className="toc" aria-label="Chapters">
          <ol>
            {list.map((ch, i) => (
              <li key={i}><Link href={href(i)} aria-current={i === index ? "page" : undefined}>{ch.title}</Link></li>
            ))}
          </ol>
          {story.original?.length ? (
            <Link className="switch" href={original ? `/stories/${story.id}/1` : `/stories/${story.id}/page-1`}>
              {original ? "Read the edited version" : "Read the original pages, word for word"}
            </Link>
          ) : null}
        </nav>
        <article className="prose">
          <h2>{c.title}</h2>
          <Listen text={c.text} title={c.title} />
          {paras.map((p, i) => (
            <p key={i}>{p.split("\n").map((line, j, arr) => (j < arr.length - 1 ? <span key={j}>{line}<br /></span> : <span key={j}>{line}</span>))}</p>
          ))}
          <div className="pager">
            {index > 0 ? <Link href={href(index - 1)}>Previous: {list[index - 1].title}</Link> : <span />}
            {index < list.length - 1 ? <Link href={href(index + 1)}>Next: {list[index + 1].title}</Link> : <span />}
          </div>
          {index === 0 && <p className="muted small" style={{ marginTop: 24 }}>{story.source}</p>}
        </article>
      </div>
    </div>
  );
}
