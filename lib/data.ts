import { PEOPLE, LINES, RESEARCH, type Person, type Line, type Status } from "./data/familySeed";
import clara from "./data/clara.json";

/*
 * The Toronto family app shows Raymond and Rose Marie Toronto, everyone in the research who is
 * their ancestor, and their descendants. familySeed.ts is copied as-is from the research (the same
 * file Collin's dashboard uses), so updates are a straight copy; everything app-specific lives here.
 */

export type { Person, Status };
export const STATUS_LABEL: Record<Status, string> = { confirmed: "Confirmed", family: "Family memory", probable: "Probable", unconfirmed: "Unconfirmed" };
export const STATUS_HELP: Record<Status, string> = {
  confirmed: "A record says so: a birth, marriage or death record, a census, a passenger list or similar.",
  family: "From the family: Clara's memoir or what Rose Marie remembers. No record found yet.",
  probable: "The records point strongly this way, but none says it outright.",
  unconfirmed: "A lead only, such as an online family tree, still to be checked against records.",
};

export const COUPLE = { husband: "raymond", wife: "rosemarie" } as const;

/** Changes for this app only: display names the family uses, and living people kept to what's appropriate to share. */
const OVERRIDES: Record<string, Partial<Person>> = {
  rosemarie: { name: "Rose Marie Hamway", aka: "Rose Marie Toronto; also written Rosemarie" },
  robin: { aka: "Robin Ricciardi" },
  collin: { name: "Collin Quigley", aka: "Michael Collin Quigley" },
};
/** Descendants of Raymond and Rose Marie (who are in the research so far). */
const DESCENDANTS = ["robin", "collin"];

const all = PEOPLE.map((p) => ({ ...p, ...(OVERRIDES[p.id] ?? {}) }));
const byAll = Object.fromEntries(all.map((p) => [p.id, p]));

/** Each ancestor's side (Raymond's or Rose Marie's) and generations up from them. */
type Rel = { side: "raymond" | "rosemarie" | "both" | "down"; depth: number; male: boolean };
const rel: Record<string, Rel> = {
  raymond: { side: "raymond", depth: 0, male: true },
  rosemarie: { side: "rosemarie", depth: 0, male: false },
};
const climb = (id: string, side: "raymond" | "rosemarie", depth: number) => {
  const p = byAll[id];
  if (!p) return;
  ([["father", true], ["mother", false]] as const).forEach(([k, male]) => {
    const pid = p[k];
    if (pid && byAll[pid] && !rel[pid]) { rel[pid] = { side, depth: depth + 1, male }; climb(pid, side, depth + 1); }
  });
};
climb("raymond", "raymond", 0);
climb("rosemarie", "rosemarie", 0);
DESCENDANTS.forEach((id, i) => { rel[id] = { side: "down", depth: -(i + 1), male: id === "collin" }; });

export const people: Person[] = all.filter((p) => rel[p.id]);
export const by: Record<string, Person> = Object.fromEntries(people.map((p) => [p.id, p]));

/** Living people: show the birth year only, and no exact dates in what they are shown with. */
export const isLiving = (p: Person) => !p.died && (rel[p.id]?.side === "down" || Number(p.born?.match(/\d{4}/)?.[0] ?? 0) > 1925);
export const bornText = (p: Person) => (p.born && isLiving(p) ? p.born.match(/\d{4}/)?.[0] : p.born);

export const years = (p: Person) => {
  const y = (s?: string) => s?.match(/\b(1[6-9]\d\d|20\d\d)\b/)?.[0];
  const a = y(p.born), b = y(p.died);
  if (!a && !b) return "";
  const start = a ? (/about|c\./.test(p.born ?? "") ? `c. ${a}` : a) : "?";
  return b ? `${start}–${b}` : p.died ? `${start}–?` : isLiving(p) ? `b. ${start}` : start;
};

const great = (d: number) => (d === 2 ? "grand" : d === 3 ? "great-grand" : d === 4 ? "great-great-grand" : `${d - 2 === 3 ? "3rd" : `${d - 2}th`} great-grand`);
/** "Raymond's great-grandfather", "Raymond and Rose Marie's daughter". */
export function relation(id: string) {
  const r = rel[id];
  if (!r) return "";
  if (id === "raymond") return "Rose Marie's husband";
  if (id === "rosemarie") return "Raymond's wife";
  if (id === "robin") return "Raymond and Rose Marie's daughter";
  if (id === "collin") return "Their grandson, Robin's son";
  const who = r.side === "raymond" ? "Raymond's" : "Rose Marie's";
  const base = r.male ? "father" : "mother";
  return r.depth === 1 ? `${who} ${base}` : `${who} ${great(r.depth)}${base}`;
}
export const sideOf = (id: string) => rel[id]?.side;
export const generation = (id: string) => rel[id]?.depth ?? 0;

export function parentsOf(p: Person) { return [p.father, p.mother].map((x) => (x ? by[x] : undefined)); }
export function childrenOf(id: string) { return people.filter((x) => x.father === id || x.mother === id); }
export function spouseOf(id: string) {
  if (id === "raymond") return by.rosemarie;
  if (id === "rosemarie") return by.raymond;
  for (const k of people) {
    if (k.father === id && k.mother && by[k.mother]) return by[k.mother];
    if (k.mother === id && k.father && by[k.father]) return by[k.father];
  }
  return undefined;
}

/* ---------- Family lines (only the ones Raymond and Rose Marie descend from) ---------- */

export const LINE_SIDE: Record<string, "raymond" | "rosemarie"> = { toronto: "raymond", maita: "raymond", geraci: "raymond", hamway: "rosemarie", sakey: "rosemarie" };
export const lines: Line[] = LINES.filter((l) => LINE_SIDE[l.key]);
export const lineOf = (key: string) => lines.find((l) => l.key === key);
export const peopleInLine = (key: string) => people.filter((p) => p.line === key && rel[p.id].side !== "down").sort((a, b) => rel[a.id].depth - rel[b.id].depth);

/* ---------- Coming to America ---------- */

const yearOf = (s?: string) => Number(s?.match(/\d{4}/)?.[0] ?? 9999);
export const immigrants = people.filter((p) => p.immigrant).sort((a, b) => yearOf(a.immigrant!.arrived) - yearOf(b.immigrant!.arrived) || rel[b.id].depth - rel[a.id].depth);

/* ---------- Research still open (Raymond and Rose Marie's lines only) ---------- */

const RESEARCH_IDS = ["afile-maita", "afile-hamway", "felice-ship", "hamway-ship", "geraci-name", "maita-1906", "sal-death", "sakey-parents", "dagrosa", "laino-baptism"];
export const research = RESEARCH.filter((r) => RESEARCH_IDS.includes(r.id));

/* ---------- Family stories ---------- */

export type Chapter = { title: string; text: string };
export type Story = { id: string; title: string; author: string; personId?: string; about: string; source: string; chapters: Chapter[]; original?: Chapter[] };

const ROSE_MARIE: Chapter[] = [{
  title: "What Rose Marie remembers",
  text: [
    "Rose Marie was born at St. Joseph's Hospital in Paterson, New Jersey.",
    "Her mother, Anne, was a Sakey. Anne's father, Louis Sakey, had a brother, George. The two of them owned a good deal of property at Revere Beach, outside Boston, and at one time they lived on Hudson Street in Boston. Their sister lived in the same building; her married name was Iash. Louis and George gave a house away to an orphanage in Damascus, the city the family came from.",
    "She also remembers a Gloria Sakey, and a company in New York called Razook Imports. Whether Razook Imports was connected to her grandmother Rose Razook's family isn't known.",
    "On Raymond's side, she gives Raymond's grandfather Charles Maita's parents as James and Clara, and Clara's maiden name as Polusa. Charles had a brother, Carmine, and a sister, Nancy. Charles once owned a bus company, and lost it gambling.",
    "Charles's wife, Anna, was born in Passaic, New Jersey, on May 29, 1900. Her mother was Amelia, born a Messineo, who married Frank Geraci.",
  ].join("\n\n"),
}];

export const stories: Story[] = [
  {
    id: "clara", title: "Clara's autobiography", author: "Clara Maita Toronto", personId: "clara",
    about: "Raymond's mother wrote down her life by hand: growing up on Monroe Street in Passaic in the 1920s and 30s, the Maita and Geraci families, meeting Sal Toronto at his brothers' shop, their 1935 wedding, and raising Elinor, Raymond and Sal Jr.",
    source: "Transcribed from 61 photographs of the handwritten pages. The reading edition corrects spelling and punctuation only; the original pages are transcribed word for word.",
    chapters: (clara as { reading: Chapter[] }).reading, original: (clara as { original: Chapter[] }).original,
  },
  {
    id: "rose-marie", title: "Rose Marie's memories", author: "Rose Marie Toronto", personId: "rosemarie",
    about: "Family stories Rose Marie shared in December 2026, about the Sakeys in Boston and Revere Beach, and about Raymond's Maita and Geraci grandparents.",
    source: "As told to her grandson Collin, December 2026.",
    chapters: ROSE_MARIE,
  },
];
export const storyOf = (id: string) => stories.find((s) => s.id === id);
