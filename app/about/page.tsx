import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "@/components/Star";

export const metadata: Metadata = { title: "About this app" };

export default function About() {
  return (
    <div className="wrap narrow">
      <h1 className="page-title">About this app</h1>
      <p className="lede">Made for the Quigley family, from the research Collin has been doing into where we come from.</p>

      <section className="section about-star">
        <Star size={120} />
        <div>
          <h2>The family knot</h2>
          <p>
            The mark on this app is a trinity knot, one unbroken line woven into three corners. It is one of the oldest patterns in
            Irish art, carved on stone crosses and drawn in the Book of Kells, and nearly every branch of Mike and Esther&apos;s
            families leads back to Ireland: the Quigleys, Keatings, Fitzgeralds, Fallons and Mulcahys.
          </p>
          <p>
            The green is for Ireland. The copper is the color of the Sonoran desert at sunset, for Tucson, where Mike and Esther
            brought the family from Chicago.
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
