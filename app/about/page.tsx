import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "@/components/Star";

export const metadata: Metadata = { title: "About this app" };

export default function About() {
  return (
    <div className="wrap narrow">
      <h1 className="page-title">About this app</h1>
      <p className="lede">Made for the Toronto family for Christmas 2026, from the research Collin has been doing into where we come from.</p>

      <section className="section about-star">
        <Star size={120} />
        <div>
          <h2>The family star</h2>
          <p>
            The mark on this app brings together the two places Raymond and Rose Marie&apos;s families came from. The eight-pointed star,
            made of two overlapping squares, is one of the oldest patterns in Islamic tilework and can be seen in the Great Mosque of
            Damascus, the city Rose Marie&apos;s grandparents left. Star patterns cut from coloured marble also cover the floors of
            medieval churches in Italy, the faith Raymond&apos;s grandparents carried from Marsico Nuovo and Sicily.
          </p>
          <p>
            The blue is the blue of Damascene tile. The red is pomegranate: a fruit grown on both sides of the Mediterranean and,
            in both places, a sign of a large family and good fortune. In southern Italy there is even a <i>Madonna del Granato</i>,
            the Madonna of the Pomegranate, at Paestum near Salerno.
          </p>
          <p className="muted small">It&apos;s a new design made for this app, not an old family crest. If the family has one, tell Collin.</p>
        </div>
      </section>

      <section className="section">
        <h2>How sure we are</h2>
        <p>Every person and fact is marked with how strong the evidence is. <Link href="/research#key">What the colors mean</Link></p>
      </section>

      <section className="section">
        <h2>Adding to it</h2>
        <p>This is meant to grow. <Link href="/add">Add details</Link> about anyone in the family, including yourself, or <Link href="/share">share a memory</Link>.</p>
      </section>
    </div>
  );
}
