import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reader } from "@/components/Reader";
import { stories, storyOf } from "@/lib/data";

const parse = (part: string) => {
  const m = part.match(/^(page-)?(\d+)$/);
  return m ? { original: Boolean(m[1]), index: Number(m[2]) - 1 } : null;
};

export function generateStaticParams() {
  return stories.flatMap((s) => [
    ...s.chapters.map((_, i) => ({ id: s.id, part: String(i + 1) })),
    ...(s.original ?? []).map((_, i) => ({ id: s.id, part: `page-${i + 1}` })),
  ]);
}
export async function generateMetadata({ params }: { params: Promise<{ id: string; part: string }> }): Promise<Metadata> {
  const { id, part } = await params;
  const s = storyOf(id), q = parse(part);
  const c = s && q ? (q.original ? s.original : s.chapters)?.[q.index] : undefined;
  return { title: c ? `${c.title}, ${s!.title}` : "Not found" };
}

export default async function StoryPart({ params }: { params: Promise<{ id: string; part: string }> }) {
  const { id, part } = await params;
  const story = storyOf(id), q = parse(part);
  if (!story || !q) notFound();
  const list = q.original ? story.original : story.chapters;
  if (!list?.[q.index]) notFound();
  return <Reader story={story} original={q.original} index={q.index} />;
}
