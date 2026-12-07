import { by, people, siblingsOf, familyOf, parentsOf, childrenOf, spouseOf, relation, bornText, years, lineOf, sideOf, STATUS_LABEL, type Person } from "./data";

export type CardKin = { id?: string; name: string; note?: string };
/** What the tree's side panel shows about someone, without leaving the tree. */
export type Card = {
  id: string; name: string; aka?: string; relation: string; years: string;
  born?: string; died?: string; came?: string; line?: { key: string; name: string };
  status?: string; statusKey: string; facts: string[]; more: number;
  parents: CardKin[]; spouse?: CardKin; children: CardKin[]; siblings: CardKin[]; sibOf?: string; portrait?: string;
};

export function cards(pics: Record<string, string>): Record<string, Card> {
  const out: Record<string, Card> = {};
  for (const p of people) {
    const fam = familyOf(p.id);
    const [father, mother] = parentsOf(p);
    const sp = spouseOf(p.id);
    const parents: CardKin[] = fam ? fam.parents : [father, mother].filter((x): x is Person => Boolean(x)).map((x) => ({ id: x.id, name: x.name }));
    const spouse: CardKin | undefined = fam ? fam.spouse : sp ? { id: sp.id, name: sp.name } : undefined;
    const children: CardKin[] = fam ? fam.children.map((c) => ({ id: c.id, name: c.name, note: c.step ? "stepchild" : undefined })) : childrenOf(p.id).map((c) => ({ id: c.id, name: c.name }));
    const when = (d?: string, place?: string) => [d, place].filter(Boolean).join(", ") || undefined;
    const line = p.line ? lineOf(p.line) : undefined;
    out[p.id] = {
      id: p.id, name: p.name, aka: p.aka, relation: relation(p.id), years: years(p),
      born: when(bornText(p), p.bornPlace), died: when(p.died, p.diedPlace),
      came: p.immigrant ? `From ${p.immigrant.from}${p.immigrant.arrived ? `, ${p.immigrant.arrived}` : ""}` : undefined,
      line: line ? { key: line.key, name: line.name } : undefined,
      status: sideOf(p.id) !== "down" ? STATUS_LABEL[p.status] : undefined, statusKey: p.status,
      facts: p.facts.slice(0, 3), more: Math.max(0, p.facts.length - 3),
      parents, spouse, children: children.filter((c) => !c.id || by[c.id]), portrait: pics[p.id],
      siblings: sideOf(p.id) === "down" ? [] : siblingsOf(p.id).map((x) => ({ id: x.id, name: x.name, note: years(x) || undefined })), sibOf: sideOf(p.id) === "sib" ? p.sibOf : undefined,
    };
  }
  return out;
}
