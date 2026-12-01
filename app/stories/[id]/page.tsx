import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reader } from "@/components/Reader";
import { stories, storyOf } from "@/lib/data";

export function generateStaticParams() { return stories.map((s) => ({ id: s.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: storyOf((await params).id)?.title ?? "Not found" };
}

export default async function StoryStart({ params }: { params: Promise<{ id: string }> }) {
  const story = storyOf((await params).id);
  if (!story) notFound();
  return <Reader story={story} original={false} index={0} />;
}
