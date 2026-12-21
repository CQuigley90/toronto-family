import { PEOPLE, LINES, RESEARCH, type Person, type Line, type Status } from "./data/familySeed";

/*
 * The Quigley family app shows Mike and Esther Quigley, everyone in the research who is their
 * ancestor, and their descendants. familySeed.ts is copied as-is from the research (the same file
 * Collin's dashboard and the Toronto app use); everything specific to this app lives here.
 */

export type { Person, Status };
export const STATUS_LABEL: Record<Status, string> = { confirmed: "Confirmed", family: "Family memory", probable: "Probable", unconfirmed: "Unconfirmed" };
export const STATUS_HELP: Record<Status, string> = {
  confirmed: "A record says so: a birth, marriage or death record, a census, a passenger list or similar.",
  family: "From the family: what relatives remember or an obituary says. No record found yet.",
  probable: "The records point strongly this way, but none says it outright.",
  unconfirmed: "A lead only, such as an online family tree, still to be checked against records.",
};

export const COUPLE = { husband: "jmq", wife: "esther" } as const;

/** Changes for this app only: display names the family uses, and living people kept to what's appropriate to share. */
const OVERRIDES: Record<string, Partial<Person>> = {
  jmq: { name: "Mike Quigley", aka: "Hon. John Michael Quigley" },
  chris: { name: "Chris Quigley", aka: "Christopher Joseph Quigley" },
  collin: { name: "Collin Quigley", aka: "Michael Collin Quigley", father: "chris", mother: undefined },
  "sib-mike-quigley-jr": { name: "Mike Quigley Jr.", aka: "John Michael Quigley Jr." },
  "sib-mary-colette-quigley": { name: "Colette Quigley", aka: "Mary Colette Quigley" },
  "sib-daniel-quigley": { name: "Dan Quigley", aka: "Daniel Patrick Quigley" },
  "sib-thomas-quigley": { name: "Tom Quigley", aka: "Thomas More Quigley" },
  "sib-patrick-quigley": { name: "Pat Quigley", aka: "Patrick Albert Quigley" },
  "sib-kevin-quigley": { name: "Kevin Quigley", aka: "Kevin Duffy Quigley" },
};

/*
 * Mike and Esther's descendants, as far as the family has given them (December 2026). "parent" is
 * the child of Mike and Esther (or their descendant) they come through; "step" marks a stepchild of
 * that person; "otherParent" is the child's other parent; "spouse" is the id of their husband or wife.
 * Their seven children are listed in the order of Mike's 2018 obituary, with Chris last until the
 * family gives the birth order. Cousins on the other branches are still to be added.
 */
type Kin = { id: string; name: string; aka?: string; sex?: "m" | "f"; parent: string; step?: boolean; otherParent?: string; spouse?: string };
export const KIN: Kin[] = [
  { id: "sib-mike-quigley-jr", name: "Mike Quigley Jr.", sex: "m", parent: "couple" },
  { id: "sib-mary-colette-quigley", name: "Colette Quigley", sex: "f", parent: "couple" },
  { id: "sib-daniel-quigley", name: "Dan Quigley", sex: "m", parent: "couple" },
  { id: "sib-thomas-quigley", name: "Tom Quigley", sex: "m", parent: "couple" },
  { id: "sib-patrick-quigley", name: "Pat Quigley", sex: "m", parent: "couple" },
  { id: "sib-kevin-quigley", name: "Kevin Quigley", sex: "m", parent: "couple" },
  { id: "chris", name: "Chris Quigley", sex: "m", parent: "couple" },
  // Chris's family
  { id: "collin", name: "Collin Quigley", sex: "m", parent: "chris", otherParent: "Robin Ricciardi" },
  { id: "ashlynn", name: "Ashlynn Quigley", sex: "f", parent: "chris", otherParent: "Robin Ricciardi" },
  { id: "brennan", name: "Brennan Quigley", sex: "m", parent: "chris", otherParent: "Robin Ricciardi", spouse: "nikki" },
  { id: "fitz", name: "Fitz Quigley", sex: "m", parent: "brennan", otherParent: "nikki" },
  { id: "harrison", name: "Harrison Quigley", sex: "m", parent: "brennan", otherParent: "nikki" },
  { id: "teddy", name: "Teddy Quigley", sex: "m", parent: "brennan", otherParent: "nikki" },
];
export const kin: Record<string, Kin> = Object.fromEntries(KIN.map((k) => [k.id, k]));

/** Husbands and wives who married into the family. */
type Spouse = { id: string; name: string; aka?: string; sex: "m" | "f"; of: string };
export const SPOUSES: Spouse[] = [
  { id: "nikki", name: "Nikki Quigley", aka: "born Nikki Shimozaki", sex: "f", of: "brennan" },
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
  ...KIN.filter((k) => !seedFor[k.id]).map((k): Person => {
    const p: Person = { id: k.id, name: k.name, aka: k.aka, status: "family", facts: [] };
    if (k.parent === "couple") { p.father = "jmq"; p.mother = "esther"; return p; }
    // Biological parents: the descendant (unless a stepchild), and the other parent if they're in the app.
    const bio = [k.step ? undefined : k.parent, k.otherParent && spouseRec[k.otherParent] ? k.otherParent : undefined].filter(Boolean) as string[];
    bio.forEach((id) => { if (sexOf(id) === "m") p.father = id; else p.mother = id; });
    return p;
  }),
  ...SPOUSES.map((x): Person => ({ id: x.id, name: x.name, aka: x.aka, status: "family", facts: [] })),
];

// Mike and Esther's children who are already in the research: hang them from the couple, not beside Chris.
const coupleKids = new Set(KIN.filter((k) => k.parent === "couple").map((k) => k.id));
const all = [...PEOPLE.map((p) => ({ ...p, ...(coupleKids.has(p.id) ? { father: COUPLE.husband, mother: COUPLE.wife, sibOf: undefined } : {}), ...(OVERRIDES[p.id] ?? {}) })), ...KIN_PEOPLE];
const byAll = Object.fromEntries(all.map((p) => [p.id, p]));

/** Each ancestor's side (Mike's or Esther's) and generations up from them. */
type Rel = { side: "jmq" | "esther" | "both" | "down" | "sib"; depth: number; male: boolean; of?: string };
const rel: Record<string, Rel> = {
  jmq: { side: "jmq", depth: 0, male: true },
  esther: { side: "esther", depth: 0, male: false },
};
const climb = (id: string, side: "jmq" | "esther", depth: number) => {
  const p = byAll[id];
  if (!p) return;
  ([["father", true], ["mother", false]] as const).forEach(([k, male]) => {
    const pid = p[k];
    if (pid && byAll[pid] && !rel[pid]) { rel[pid] = { side, depth: depth + 1, male }; climb(pid, side, depth + 1); }
  });
};
climb("jmq", "jmq", 0);
climb("esther", "esther", 0);
// Brothers and sisters of Mike, Esther and their ancestors: in the app, but beside the tree's direct line.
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
/** "Mike's great-grandfather", "Mike and Esther's daughter". */
export function relation(id: string) {
  const r = rel[id];
  if (!r) return "";
  if (id === "jmq") return "Esther's husband";
  if (id === "esther") return "Mike's wife";
  if (r.side === "sib") {
    const who = by[r.of!].name.replace(/^Fr\. /, "").split(" ")[0];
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
    if (n === 1) return `Mike and Esther's ${word}`;
    const g = n === 2 ? "grand" : n === 3 ? "great-grand" : "great-great-grand";
    return `Mike and Esther's ${g}${word}`;
  }
  const who = r.side === "jmq" ? "Mike's" : "Esther's";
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
  if (id === "jmq") return by.esther;
  if (id === "esther") return by.jmq;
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
  if (k.parent === "couple") parents.push(name("jmq"), name("esther"));
  else if (k.step) { if (other) parents.push(other); parents.push({ ...name(k.parent), note: kin[k.parent]?.sex === "m" ? "stepfather" : "stepmother" }); }
  else { parents.push(name(k.parent)); if (other) parents.push(other); }
  return { parents, spouse: k.spouse ? name(k.spouse) : undefined, children: childrenOf(id).map((c) => ({ id: c.id, name: c.name, step: Boolean(kin[c.id]?.step && kin[c.id].parent === id) })) };
}

/* ---------- Family lines (only the ones Mike and Esther descend from) ---------- */

export const LINE_SIDE: Record<string, "jmq" | "esther"> = { quigley: "jmq", keating: "jmq", barry: "jmq", duffy: "esther" };
export const lines: Line[] = LINES.filter((l) => LINE_SIDE[l.key]);
export const lineOf = (key: string) => lines.find((l) => l.key === key);
export const peopleInLine = (key: string) => people.filter((p) => p.line === key && rel[p.id].side !== "down").sort((a, b) => rel[a.id].depth - rel[b.id].depth);

/* ---------- Coming to America ---------- */

const yearOf = (s?: string) => Number(s?.match(/\d{4}/)?.[0] ?? 9999);
export const immigrants = people.filter((p) => p.immigrant).sort((a, b) => yearOf(a.immigrant!.arrived) - yearOf(b.immigrant!.arrived) || rel[b.id].depth - rel[a.id].depth);

/* ---------- Research still open (Mike and Esther's lines only) ---------- */

const RESEARCH_IDS = ["nyc-death", "keating-church", "duffy-baptism", "mulcahy-land", "q-county", "barry-liverpool", "duffy-iowa", "barry-ireland"];
export const research = RESEARCH.filter((r) => RESEARCH_IDS.includes(r.id));

/* ---------- Family stories ---------- */

export type Chapter = { title: string; text: string };
export type Story = { id: string; title: string; author: string; personId?: string; about: string; source: string; chapters: Chapter[]; original?: Chapter[] };

const para = (...p: string[]) => p.join("\n\n");
const SO_FAR: Chapter[] = [
  {
    title: "The Quigleys: Ireland to Brooklyn",
    text: para(
      "The first Quigley in our line to reach America was William Quigley, born in Ireland in the early 1830s. He and his wife, Catherine Denver, also Irish-born, were in the United States by about 1861. We don't yet know their county in Ireland or the ship that brought them.",
      "In 1870 they were living in Port Carbon, a coal town in Schuylkill County, Pennsylvania, where their son William Joseph had been born on February 13, 1869. By 1880 the family was in Brooklyn. William probably died in Flatbush in April 1881, aged 47; his death record has been ordered and may name his parents and where in Ireland he came from.",
    ),
  },
  {
    title: "The Keatings of Connecticut",
    text: para(
      "Michael Keating came from Ireland in 1864. On January 17, 1870, he married Mary Fitzgerald in New Haven, Connecticut; the town register gives him as 30 and her as 26, both born in Ireland and both living in nearby Orange. Mary's parents were James Fitzgerald and Margaret Lynch.",
      "The Keatings settled in Waterbury, where their daughter Margaret Elizabeth married William Joseph Quigley on November 30, 1895. In 1900 the young couple were living in her parents' house with their first children. Their son George Francis Quigley was born in Waterbury soon after.",
    ),
  },
  {
    title: "Chicago",
    text: para(
      "Between 1901 and 1910, William and Margaret Quigley moved their family to Chicago. William died there in 1923 and is buried at Mount Olivet Cemetery. Margaret's mother, Mary Keating, also came to Chicago, where she died in 1920.",
      "George grew up in Chicago and, on June 23, 1926, married Adelaide Barry. Adelaide's father, Frank Barry, was a cabinet maker born in Everton, Liverpool, on December 5, 1862, the son of James Barry, a bookkeeper, and Theresa Bannon, both from Ireland. He came to America in 1887. Her mother, Mary Adelaide Sullivan, was born in Louisville, Kentucky. Mary Adelaide's grandparents, Bernard and Bridget Fallon, had come from Ireland and lived in New York before settling in Louisville.",
      "Their children were George Jr., Margaret Patricia, James and, born on November 29, 1936, John Michael, known as Mike.",
    ),
  },
  {
    title: "Esther's family: Limerick, Canada and Dubuque",
    text: para(
      "Esther Therese Duffy was born in Chicago in 1937, the daughter of Albert Duffy and Mary Barry, who married there on September 3, 1919. Albert was born in Dubuque, Iowa, on August 24, 1894, to James E. Duffy and Mary Ellen Olden. Where the Duffys and Oldens came from is the biggest open question on Esther's side.",
      "Mary Barry's family was a different Barry family from Adelaide's. Her father, John Joseph Barry, a carpenter, was born in Canada about 1858 to Edward Barry, who was from Ireland, and Mary Vandell, a French Canadian. The family was in Montreal in the late 1850s and in Chicago by 1870.",
      "Mary's mother, Catherine Mulcahy, is the ancestor we can follow furthest. She was baptized on May 12, 1855, in the parish of Monagea, County Limerick, the daughter of Robert Mulcahy and Catherine Woulfe, who had married there on February 26, 1848. Robert farmed at Garryduff and later at Ashgrove, near Newcastle West, where he died in 1877 and his wife in 1893. Catherine came to America about 1876, married John Barry in Chicago, and lived until 1946.",
    ),
  },
  {
    title: "Mike and Esther",
    text: para(
      "Mike Quigley grew up on the South Side of Chicago. He went to St. Ignatius High School and John Carroll University, and finished law school at Loyola, cum laude, in 1960. He and Esther raised seven children: Mike Jr., Colette, Dan, Tom, Pat, Kevin and Chris.",
      "They moved the family from Chicago to Tucson, where Mike practiced law and then served as a judge of the Pima County Superior Court until he retired. His obituary says he was very proud of his Irish heritage. He died in Tucson on January 30, 2018.",
      "This account covers only what records have confirmed so far. If you remember more, or have photographs or papers, please add them: the family's own stories are what this app is for.",
    ),
  },
];

export const stories: Story[] = [
  {
    id: "so-far", title: "The Quigley story so far", author: "Collin Quigley", personId: "collin",
    about: "How Mike and Esther's families came from Ireland, England and Canada to Chicago, and then to Tucson, as far as the records show.",
    source: "Written by Collin in December 2026 from census, church, marriage and death records. Every fact is on the page of the person it belongs to, with its source.",
    chapters: SO_FAR,
  },
];
export const storyOf = (id: string) => stories.find((s) => s.id === id);

/* ---------- Who's visiting: the people a relative can pick as themselves ---------- */

export type Identity = { key: string; personId?: string; name: string; relation: string };
export const identities: Identity[] = [
  { key: "esther", personId: "esther", name: "Esther Quigley", relation: "Mike's wife" },
  // Only the living can pick themselves.
  ...KIN.filter((k) => !by[k.id]?.died).flatMap((k) => {
    const me: Identity = { key: k.id, personId: k.id, name: k.name, relation: relation(k.id) };
    return k.spouse ? [me, { key: k.spouse, personId: k.spouse, name: by[k.spouse].name, relation: relation(k.spouse) }] : [me];
  }),
];

/* ---------- A compact family graph for the browser (who's who to whom) ---------- */

export type Graph = { p: Record<string, [string?, string?]>; s: Record<string, "m" | "f" | undefined>; sp: Record<string, string>; n: Record<string, string>; step: Record<string, string>; op: Record<string, string> };
export function familyGraph(): Graph {
  const g: Graph = { p: {}, s: {}, sp: { jmq: "esther", esther: "jmq" }, n: {}, step: {}, op: {} };
  for (const p of people) {
    g.p[p.id] = [p.father && by[p.father] ? p.father : undefined, p.mother && by[p.mother] ? p.mother : undefined];
    g.s[p.id] = kin[p.id]?.sex ?? spouseRec[p.id]?.sex ?? (rel[p.id]?.side === "sib" ? p.sex : rel[p.id] && rel[p.id].side !== "down" ? (rel[p.id].male ? "m" : "f") : undefined);
    g.n[p.id] = p.name;
  }
  for (const x of SPOUSES) { g.sp[x.id] = x.of; g.sp[x.of] = x.id; }
  for (const k of KIN) { if (k.step) g.step[k.id] = k.parent; if (k.otherParent) g.op[k.id] = k.otherParent; }
  return g;
}
