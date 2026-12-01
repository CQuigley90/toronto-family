import type { Metadata } from "next";
import { research, STATUS_LABEL, STATUS_HELP, type Status } from "@/lib/data";

export const metadata: Metadata = { title: "Still looking" };

const fmt = (d?: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "");

export default function Research() {
  const waiting = research.filter((r) => r.status === "waiting");
  const open = research.filter((r) => r.status === "open");
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Still looking</h1>
      <p className="lede">
        The research isn&apos;t finished. If you remember something about any of these, or have old papers, photos or letters
        that might help, tell Collin.
      </p>
      {waiting.length > 0 && (
        <section className="section">
          <h2>Records on order</h2>
          <ul className="todo">{waiting.map((r) => <li key={r.id}>{r.text}<span className="when">Requested {fmt(r.since)}</span></li>)}</ul>
        </section>
      )}
      <section className="section">
        <h2>Questions we&apos;re working on</h2>
        <ul className="todo">{open.map((r) => <li key={r.id}>{r.text}</li>)}</ul>
      </section>
      <section className="section" id="key">
        <h2>How sure we are</h2>
        <dl className="key">
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <div key={s} className={`st-${s}`}><i /><dt>{STATUS_LABEL[s]}</dt><dd>{STATUS_HELP[s]}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
