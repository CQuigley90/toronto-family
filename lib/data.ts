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
  robin: { name: "Robin Ricciardi", aka: "born Robin Toronto", father: "raymond", mother: "rosemarie" },
  collin: { name: "Collin Quigley", aka: "Michael Collin Quigley", father: undefined, mother: "robin" },
};

/*
 * Raymond and Rose Marie's descendants, as the family gave them (December 2026). "parent" is the
 * child of Raymond and Rose Marie (or their descendant) they come through; "step" marks a stepchild
 * of that person; "otherParent" is the child's other parent; "spouse" is the id of their husband or wife.
 */
type Kin = { id: string; name: string; aka?: string; sex?: "m" | "f"; parent: string; step?: boolean; otherParent?: string; spouse?: string };
export const KIN: Kin[] = [
  // Their children, in the order the family listed them
  { id: "robin", name: "Robin Ricciardi", sex: "f", parent: "couple", spouse: "joseph-ricciardi" },
  { id: "renay", name: "Renay McBride", aka: "born Renay Toronto", sex: "f", parent: "couple", spouse: "mike-mcbride" },
  { id: "romy", name: "Romy Marra", aka: "born Romy Toronto", sex: "f", parent: "couple", spouse: "joe-marra" },
  { id: "ryan", name: "Ryan Toronto", sex: "m", parent: "couple", spouse: "brooke" },
  // Robin's family
  { id: "collin", name: "Collin Quigley", sex: "m", parent: "robin", otherParent: "Chris Quigley" },
  { id: "ashlynn", name: "Ashlynn Quigley", sex: "f", parent: "robin", otherParent: "Chris Quigley" },
  { id: "brennan", name: "Brennan Quigley", sex: "m", parent: "robin", otherParent: "Chris Quigley", spouse: "nikki" },
  { id: "fitz", name: "Fitz Quigley", sex: "m", parent: "brennan", otherParent: "nikki" },
  { id: "harrison", name: "Harrison Quigley", sex: "m", parent: "brennan", otherParent: "nikki" },
  { id: "teddy", name: "Teddy Quigley", sex: "m", parent: "brennan", otherParent: "nikki" },
  { id: "joey", name: "Joey Ricciardi", sex: "m", parent: "robin", step: true, otherParent: "joseph-ricciardi" },
  { id: "christina", name: "Christina O'Connell", aka: "born Christina Ricciardi", sex: "f", parent: "robin", step: true, otherParent: "joseph-ricciardi", spouse: "bucky-oconnell" },
  { id: "cade", name: "Cade O'Connell", sex: "m", parent: "christina", otherParent: "bucky-oconnell" },
  { id: "carter", name: "Carter O'Connell", sex: "f", parent: "christina", otherParent: "bucky-oconnell" },
  // Renay's family
  { id: "chase", name: "Chase McBride", sex: "m", parent: "renay", otherParent: "mike-mcbride" },
  { id: "halle", name: "Halle McBride", sex: "f", parent: "renay", otherParent: "mike-mcbride" },
  { id: "keefer", name: "Keefer McBride", sex: "m", parent: "renay", step: true, otherParent: "mike-mcbride" },
  { id: "ryan-mcbride", name: "Ryan McBride", sex: "m", parent: "renay", step: true, otherParent: "mike-mcbride" },
  // Romy's family
  { id: "taylor", name: "Taylor Marra", sex: "f", parent: "romy", otherParent: "joe-marra" },
  { id: "lauren", name: "Lauren Marra", sex: "f", parent: "romy", otherParent: "joe-marra" },
  { id: "cece", name: "CeCe Marra", sex: "f", parent: "lauren" },
  // Ryan's family
  { id: "tj", name: "TJ Toronto", sex: "m", parent: "ryan" },
];
export const kin: Record<string, Kin> = Object.fromEntries(KIN.map((k) => [k.id, k]));

/** Husbands and wives who married into the family. */
type Spouse = { id: string; name: string; aka?: string; sex: "m" | "f"; of: string };
export const SPOUSES: Spouse[] = [
  { id: "joseph-ricciardi", name: "Joseph Ricciardi", sex: "m", of: "robin" },
  { id: "mike-mcbride", name: "Mike McBride", sex: "m", of: "renay" },
  { id: "joe-marra", name: "Joe Marra", sex: "m", of: "romy" },
  { id: "brooke", name: "Brooke Toronto", aka: "born Brooke Loggins", sex: "f", of: "ryan" },
  { id: "nikki", name: "Nikki Quigley", aka: "born Nikki Shimozaki", sex: "f", of: "brennan" },
  { id: "bucky-oconnell", name: "Bucky O'Connell", sex: "m", of: "christina" },
];
export const spouseRec: Record<string, Spouse> = Object.fromEntries(SPOUSES.map((x) => [x.id, x]));
const sexOf = (id: string) => kin[id]?.sex ?? spouseRec[id]?.sex;

/** How a child hangs in the tree: from both parents (the couple), only the descendant, or only the spouse (a stepchild). */
export function childLink(k: Kin): "couple" | "own" | "spouse" {
  const p = kin[k.parent];
  if (!p?.spouse) return "own";
  if (k.step) return "spouse";
  return k.otherParent === p.spouse ? "couple" : "own";
}

const seedFor = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
const KIN_PEOPLE: Person[] = [
  ...KIN.filter((k) => !seedFor[k.id] && k.id !== "robin").map((k): Person => {
    const p: Person = { id: k.id, name: k.name, aka: k.aka, status: "family", facts: [] };
    if (k.parent === "couple") { p.father = "raymond"; p.mother = "rosemarie"; return p; }
    // Biological parents: the descendant (unless a stepchild), and the other parent if they're in the app.
    const bio = [k.step ? undefined : k.parent, k.otherParent && spouseRec[k.otherParent] ? k.otherParent : undefined].filter(Boolean) as string[];
    bio.forEach((id) => { if (sexOf(id) === "m") p.father = id; else p.mother = id; });
    return p;
  }),
  ...SPOUSES.map((x): Person => ({ id: x.id, name: x.name, aka: x.aka, status: "family", facts: [] })),
];

const all = [...PEOPLE.map((p) => ({ ...p, ...(OVERRIDES[p.id] ?? {}) })), ...KIN_PEOPLE];
const byAll = Object.fromEntries(all.map((p) => [p.id, p]));

/** Each ancestor's side (Raymond's or Rose Marie's) and generations up from them. */
type Rel = { side: "raymond" | "rosemarie" | "both" | "down" | "sib"; depth: number; male: boolean; of?: string };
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
// Brothers and sisters of Raymond, Rose Marie and their ancestors: in the app, but beside the tree's direct line.
all.forEach((p) => { const of = p.sibOf && rel[p.sibOf]; if (of && of.side !== "down" && !rel[p.id]) rel[p.id] = { side: "sib", depth: of.depth, male: p.sex === "m", of: p.sibOf }; });
const downDepth = (k: Kin): number => (k.parent === "couple" ? 1 : downDepth(kin[k.parent]) + 1);
KIN.forEach((k) => { rel[k.id] = { side: "down", depth: -downDepth(k), male: k.sex === "m" }; });
SPOUSES.forEach((x) => { rel[x.id] = { side: "down", depth: rel[x.of].depth, male: x.sex === "m" }; });

const kept = all.filter((p) => rel[p.id]);
// Living people's exact birthdays stay out of the app, including where an ancestor's notes mention them.
const livingDates = kept.filter((p) => !p.died && p.born && /\d{4}/.test(p.born) && Number(p.born.match(/\d{4}/)![0]) > 1925).map((p) => p.born!);
export const people: Person[] = kept.map((p) => ({ ...p, facts: p.facts.map((f) => livingDates.reduce((t, d) => t.split(d).join(d.match(/\d{4}/)![0]), f)) }));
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

const great = (d: number) => (d === 2 ? "grand" : d === 3 ? "great-grand" : `${d - 2 === 2 ? "2nd" : d - 2 === 3 ? "3rd" : `${d - 2}th`} great-grand`);
/** "Raymond's great-grandfather", "Raymond and Rose Marie's daughter". */
export function relation(id: string) {
  const r = rel[id];
  if (!r) return "";
  if (id === "raymond") return "Rose Marie's husband";
  if (id === "rosemarie") return "Raymond's wife";
  if (r.side === "sib") {
    const who = r.of === "rosemarie" ? "Rose Marie" : by[r.of!].name.replace(/^Fr\. /, "").split(" ")[0];
    return `${who}'s ${by[id].sex === "m" ? "brother" : by[id].sex === "f" ? "sister" : "brother or sister"}`;
  }
  if (r.side === "down") {
    const sp = spouseRec[id];
    if (sp) return `${by[sp.of].name.split(" ")[0]}'s ${sp.sex === "m" ? "husband" : "wife"}`;
    const k = kin[id];
    const sex = k.sex === "m" ? 0 : k.sex === "f" ? 1 : 2;
    if (k.step) return `${by[k.parent].name.split(" ")[0]}'s ${["stepson", "stepdaughter", "stepchild"][sex]}`;
    const n = -r.depth;
    const word = ["son", "daughter", "child"][sex];
    if (n === 1) return `Raymond and Rose Marie's ${word}`;
    const g = n === 2 ? "grand" : n === 3 ? "great-grand" : "great-great-grand";
    return `Raymond and Rose Marie's ${g}${word}`;
  }
  const who = r.side === "raymond" ? "Raymond's" : "Rose Marie's";
  const base = r.male ? "father" : "mother";
  return r.depth === 1 ? `${who} ${base}` : `${who} ${great(r.depth)}${base}`;
}
export const sideOf = (id: string) => rel[id]?.side;
/** Brothers and sisters: an ancestor's own, or (for one of them) the ancestor and the others. */
export function siblingsOf(id: string): Person[] {
  const of = by[id]?.sibOf;
  const rest = people.filter((p) => p.id !== id && rel[p.id]?.side === "sib" && p.sibOf === (of ?? id));
  return of && by[of] ? [by[of], ...rest] : rest;
}
/** Which family a brother or sister belongs to. */
export const sibSide = (id: string) => (rel[id]?.of ? rel[rel[id].of!]?.side : undefined);
export const generation = (id: string) => rel[id]?.depth ?? 0;

export function parentsOf(p: Person) { return [p.father, p.mother].map((x) => (x ? by[x] : undefined)); }
/** Children shown in the app, with stepchildren after a person's own children. */
export function childrenOf(id: string) {
  const own = people.filter((x) => x.father === id || x.mother === id);
  const step = KIN.filter((k) => k.parent === id && k.step).map((k) => by[k.id]);
  return [...own, ...step];
}
export function spouseOf(id: string) {
  if (id === "raymond") return by.rosemarie;
  if (id === "rosemarie") return by.raymond;
  for (const k of people) {
    if (k.father === id && k.mother && by[k.mother]) return by[k.mother];
    if (k.mother === id && k.father && by[k.father]) return by[k.father];
  }
  return undefined;
}

/** A descendant's family as names and links: parents, spouse, children. */
export function familyOf(id: string) {
  const name = (pid: string) => ({ id: pid, name: by[pid].name });
  const sp = spouseRec[id];
  if (sp) {
    // Someone who married in: their spouse, and the children of theirs who are in the app.
    const kids = KIN.filter((c) => c.otherParent === id).map((c) => ({ id: c.id, name: c.name, step: false }));
    return { parents: [], spouse: name(sp.of), children: kids };
  }
  const k = kin[id];
  if (!k) return null;
  const parents: { id?: string; name: string; note?: string }[] = [];
  const other = k.otherParent ? (spouseRec[k.otherParent] ? name(k.otherParent) : { name: k.otherParent }) : null;
  if (k.parent === "couple") parents.push(name("raymond"), name("rosemarie"));
  else if (k.step) { if (other) parents.push(other); parents.push({ ...name(k.parent), note: kin[k.parent]?.sex === "m" ? "stepfather" : "stepmother" }); }
  else { parents.push(name(k.parent)); if (other) parents.push(other); }
  return { parents, spouse: k.spouse ? name(k.spouse) : undefined, children: childrenOf(id).map((c) => ({ id: c.id, name: c.name, step: Boolean(kin[c.id]?.step && kin[c.id].parent === id) })) };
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

const RESEARCH_IDS = ["afile-maita", "afile-hamway", "felice-ship", "hamway-ship", "geraci-name", "maita-1906", "sal-death", "sakey-parents", "dagrosa", "laino-baptism", "marsico-baptisms", "fiore-1792", "marsico-deaths", "hamway-relatives"];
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

/* ---------- Who's visiting: the people a relative can pick as themselves ---------- */

export type Identity = { key: string; personId?: string; name: string; relation: string };
export const identities: Identity[] = [
  ...(["raymond", "rosemarie"] as const).map((id): Identity => ({ key: id, personId: id, name: id === "rosemarie" ? "Rose Marie Toronto" : by[id].name, relation: id === "raymond" ? "Rose Marie's husband" : "Raymond's wife" })),
  ...KIN.flatMap((k) => {
    const me: Identity = { key: k.id, personId: k.id, name: k.name, relation: relation(k.id) };
    return k.spouse ? [me, { key: k.spouse, personId: k.spouse, name: by[k.spouse].name, relation: relation(k.spouse) }] : [me];
  }),
];

/* ---------- A compact family graph for the browser (who's who to whom) ---------- */

export type Graph = { p: Record<string, [string?, string?]>; s: Record<string, "m" | "f" | undefined>; sp: Record<string, string>; n: Record<string, string>; step: Record<string, string>; op: Record<string, string> };
export function familyGraph(): Graph {
  const g: Graph = { p: {}, s: {}, sp: { raymond: "rosemarie", rosemarie: "raymond" }, n: {}, step: {}, op: {} };
  for (const p of people) {
    g.p[p.id] = [p.father && by[p.father] ? p.father : undefined, p.mother && by[p.mother] ? p.mother : undefined];
    g.s[p.id] = kin[p.id]?.sex ?? spouseRec[p.id]?.sex ?? (rel[p.id]?.side === "sib" ? p.sex : rel[p.id] && rel[p.id].side !== "down" ? (rel[p.id].male ? "m" : "f") : undefined);
    g.n[p.id] = p.name;
  }
  for (const x of SPOUSES) { g.sp[x.id] = x.of; g.sp[x.of] = x.id; }
  for (const k of KIN) { if (k.step) g.step[k.id] = k.parent; if (k.otherParent) g.op[k.id] = k.otherParent; }
  return g;
}
