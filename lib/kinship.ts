import type { Graph } from "./data";

/*
 * How two people in the tree are related, in plain words ("your 3rd great-grandfather",
 * "your first cousin once removed", "your husband's grandmother"). Runs in the browser with the
 * small family graph, so it works for whoever has picked themselves on that device.
 */

const ord = (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`);
const ordWord = (n: number) => ["", "first", "second", "third", "fourth", "fifth", "sixth"][n] ?? `${ord(n)}`;
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const pick = (sex: "m" | "f" | undefined, m: string, f: string, x: string) => (sex === "m" ? m : sex === "f" ? f : x);

/** Every ancestor of id with how many generations up they are (id itself at 0). */
function ancestors(g: Graph, id: string) {
  const out = new Map<string, number>([[id, 0]]);
  const q = [id];
  while (q.length) {
    const cur = q.shift()!;
    for (const par of g.p[cur] ?? []) if (par && !out.has(par)) { out.set(par, out.get(cur)! + 1); q.push(par); }
  }
  return out;
}

function words(a: number, b: number, sex: "m" | "f" | undefined, half: boolean): string {
  const s = (m: string, f: string, x: string) => pick(sex, m, f, x);
  if (a === 0 && b === 0) return "you";
  if (a === 0) { // they descend from you
    const base = s("son", "daughter", "child");
    return b === 1 ? base : b === 2 ? `grand${base}` : b === 3 ? `great-grand${base}` : `${ord(b - 2)} great-grand${base}`;
  }
  if (b === 0) { // your ancestor
    const base = s("father", "mother", "parent");
    return a === 1 ? base : a === 2 ? `grand${base}` : a === 3 ? `great-grand${base}` : `${ord(a - 2)} great-grand${base}`;
  }
  if (a === 1 && b === 1) return `${half ? "half-" : ""}${s("brother", "sister", "sibling")}`;
  if (a === 1) { const base = s("nephew", "niece", "nephew or niece"); return b === 2 ? base : b === 3 ? `grand${base}` : `${"great-".repeat(b - 3)}grand${base}`; }
  if (b === 1) { const base = s("uncle", "aunt", "aunt or uncle"); return a === 2 ? base : a === 3 ? `great-${base}` : a === 4 ? `great-great-${base}` : `${ord(a - 2)} great-${base}`; }
  const degree = Math.min(a, b) - 1, removed = Math.abs(a - b);
  return `${ordWord(degree)} cousin${removed ? ` ${times(removed)} removed` : ""}`;
}

/** Blood relationship from `me` to `them`, or null if they share no ancestor in the tree. */
function blood(g: Graph, me: string, them: string): string | null {
  const A = ancestors(g, me), B = ancestors(g, them);
  let best: { a: number; b: number; ids: string[] } | null = null;
  for (const [id, a] of A) {
    const b = B.get(id);
    if (b === undefined) continue;
    if (!best || a + b < best.a + best.b) best = { a, b, ids: [id] };
    else if (a + b === best.a + best.b) best.ids.push(id);
  }
  if (!best) return null;
  // Siblings sharing only one parent in the tree are half-siblings only if their other parents differ.
  const half = best.a === 1 && best.b === 1 && best.ids.length === 1 && Boolean(g.op[me] && g.op[them] && g.op[me] !== g.op[them]);
  return words(best.a, best.b, g.s[them], half);
}

const possessive = (s: string) => (s === "you" ? "your" : `your ${s}'s`);

/** "your 3rd great-grandfather", "your husband", "your aunt Renay's husband", or null when there's no link. */
export function relationTo(g: Graph, me: string, them: string): string | null {
  if (!g.p[me] || !g.p[them]) return null;
  if (me === them) return "you";
  if (g.sp[me] === them) return `your ${pick(g.s[them], "husband", "wife", "spouse")}`;
  const direct = blood(g, me, them);
  if (direct) return `your ${direct}`;
  // Stepfamily: their stepparent is my parent, or me.
  const stepOf = g.step[them];
  if (stepOf) {
    if (stepOf === me) return `your ${pick(g.s[them], "stepson", "stepdaughter", "stepchild")}`;
    const r = blood(g, me, stepOf);
    if (r && /^(mother|father|parent)$/.test(r)) return `your ${pick(g.s[them], "stepbrother", "stepsister", "stepsibling")}`;
    if (r) return `${possessive(r)} ${pick(g.s[them], "stepson", "stepdaughter", "stepchild")}`;
  }
  // They married into the family: describe them through their husband or wife.
  const theirSpouse = g.sp[them];
  if (theirSpouse && !g.p[them].some(Boolean)) {
    const r = blood(g, me, theirSpouse);
    if (r === "son" || r === "daughter" || r === "child") return `your ${pick(g.s[them], "son-in-law", "daughter-in-law", "child-in-law")}`;
    // My mother's husband who isn't my father is my stepfather (and the same the other way).
    if (r && /^(mother|father|parent)$/.test(r) && !g.p[me].includes(them)) return `your ${pick(g.s[them], "stepfather", "stepmother", "stepparent")}`;
    if (r && /^(half-)?(brother|sister|sibling)$/.test(r)) return `your ${pick(g.s[them], "brother-in-law", "sister-in-law", "sibling-in-law")}`;
    // An aunt's husband is an uncle, a nephew's wife a niece, and so on.
    if (r && /(aunt|uncle|nephew|niece)/.test(r)) return `your ${r.replace(/aunt or uncle|uncle|aunt/, pick(g.s[them], "uncle", "aunt", "aunt or uncle")).replace(/nephew or niece|nephew|niece/, pick(g.s[them], "nephew", "niece", "nephew or niece"))}`;
    if (r) return `${possessive(r)} ${pick(g.s[them], "husband", "wife", "spouse")}`;
  }
  // I married into the family: describe them through my husband or wife.
  const mySpouse = g.sp[me];
  if (mySpouse) {
    const r = mySpouse === them ? null : blood(g, mySpouse, them);
    const sp = pick(g.s[mySpouse], "husband", "wife", "spouse");
    if (r && /^(mother|father|parent)$/.test(r)) return `your ${pick(g.s[them], "father-in-law", "mother-in-law", "parent-in-law")}`;
    if (r && /^(half-)?(brother|sister|sibling)$/.test(r)) return `your ${pick(g.s[them], "brother-in-law", "sister-in-law", "sibling-in-law")}`;
    if (r && /^(son|daughter|child)$/.test(r)) return `your ${pick(g.s[them], "stepson", "stepdaughter", "stepchild")}`;
    if (r && /(aunt|uncle|nephew|niece)/.test(r)) return `your ${r}`;
    if (r) return `your ${sp}'s ${r}`;
  }
  // My stepparent's family.
  const myStep = g.step[me];
  if (myStep) {
    if (myStep === them) return `your ${pick(g.s[them], "stepfather", "stepmother", "stepparent")}`;
    const r = blood(g, myStep, them);
    if (r) return `your ${pick(g.s[myStep], "stepfather", "stepmother", "stepparent")}'s ${r}`;
  }
  return null;
}

/** The ids of my ancestors (my direct line), for highlighting on the tree. */
export function myLine(g: Graph, me: string): Set<string> {
  const line = new Set(ancestors(g, me).keys());
  // Married-in or step: light up the line of the family member they're tied to.
  const via = !g.p[me]?.some(Boolean) ? g.sp[me] : g.step[me];
  if (via && !g.p[me]?.some((x) => x && line.has(x))) for (const id of ancestors(g, via).keys()) line.add(id);
  return line;
}
