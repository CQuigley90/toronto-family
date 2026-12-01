import { by, years, relation, COUPLE, KIN, kin, type Person, type Status } from "./data";

/* Tree layout: Raymond and Rose Marie in the middle column, their ancestors fanning out to the
   right (Raymond's above, Rose Marie's below) and their descendants to the left. */

export const BOX_W = 204, BOX_H = 56, COL = 244, ROW = 66, PAD = 24;

export type TreeBox = {
  id: string; x: number; y: number; name: string; sub: string; title: string;
  status?: Status; immigrant?: string; couple?: boolean; ghost?: string;
};
export type TreePath = { d: string; dashed?: boolean };
export type TreeLayout = { boxes: TreeBox[]; paths: TreePath[]; width: number; height: number; medallion: { x: number; y: number } };

type Node = { id: string; level: number; y: number; ghost?: string; parents: Node[]; down?: boolean };

export function treeLayout(): TreeLayout {
  let next = 0;
  const nodes: Node[] = [];
  const place = (id: string, level: number): Node => {
    const p = by[id];
    const parents: Node[] = [];
    const hasF = Boolean(p?.father && by[p.father]), hasM = Boolean(p?.mother && by[p.mother]);
    if (hasF || hasM) {
      // Where only one parent is known, leave a marked gap for the other (father above, mother below).
      const gf: Node | null = hasF ? null : { id: `${id}:father`, ghost: "Father not yet known", level: level + 1, y: next++, parents: [] };
      const f = hasF ? place(p!.father!, level + 1) : gf!;
      const m = hasM ? place(p!.mother!, level + 1) : { id: `${id}:mother`, ghost: "Mother not yet known", level: level + 1, y: next++, parents: [] } as Node;
      if (!hasF) nodes.push(f);
      if (!hasM) nodes.push(m);
      parents.push(f, m);
    }
    const node: Node = { id, level, y: parents.length ? (parents[0].y + parents[1].y) / 2 : next++, parents };
    nodes.push(node);
    return node;
  };
  const ray = place(COUPLE.husband, 0);
  next += 0.6; // a little air between the two families
  const rose = place(COUPLE.wife, 0);
  const mid = (ray.y + rose.y) / 2;

  // Descendants grow to the left: each child of a person in the column to their left, stacked.
  let nd = 0;
  const kids = (id: string) => KIN.filter((k) => k.parent === id);
  const down: { node: Node; kids: Node[] }[] = [];
  const placeDown = (id: string, level: number): Node => {
    const ch = kids(id).map((k) => placeDown(k.id, level - 1));
    const node: Node = { id, level, y: ch.length ? (ch[0].y + ch[ch.length - 1].y) / 2 : nd++, parents: [], down: true };
    if (ch.length) down.push({ node, kids: ch });
    if (id !== "couple") nodes.push(node);
    return node;
  };
  const root = placeDown("couple", 0);
  // Line the descendants up with the couple.
  const shift = mid - root.y;
  nodes.forEach((n) => { if (n.down) n.y += shift; });
  if (shift < 0) { nodes.forEach((n) => { n.y -= shift; }); }
  const rayY = ray.y, roseY = rose.y, midY = (rayY + roseY) / 2;

  const minLevel = Math.min(...nodes.map((n) => n.level));
  const maxLevel = Math.max(...nodes.map((n) => n.level));
  const X = (level: number) => PAD + (level - minLevel) * COL;
  const Y = (y: number) => PAD + y * ROW + (ROW - BOX_H) / 2;

  const boxes: TreeBox[] = nodes.map((n) => {
    if (n.ghost) return { id: n.id, x: X(n.level), y: Y(n.y), name: n.ghost, sub: "", title: n.ghost, ghost: n.ghost };
    const p = by[n.id] as Person;
    const k = kin[n.id];
    const yrs = k ? [years(p), k.spouse ? `m. ${k.spouse}` : "", k.step && !k.spouse ? relation(p.id) : ""].filter(Boolean).join(" · ") : years(p);
    return {
      id: p.id, x: X(n.level), y: Y(n.y), name: p.name, sub: yrs, title: relation(p.id),
      status: p.status, immigrant: p.immigrant ? (p.immigrant.arrived?.match(/\d{4}/) ? `came ${/about/.test(p.immigrant.arrived) ? "c. " : ""}${p.immigrant.arrived.match(/\d{4}/)![0]}` : `from ${p.immigrant.from.replace(/ \(.*\)/, "")}`) : undefined,
      couple: p.id === COUPLE.husband || p.id === COUPLE.wife,
    };
  });

  const paths: TreePath[] = [];
  const gap = COL - BOX_W;
  nodes.forEach((n) => {
    if (n.parents.length !== 2) return;
    const x1 = X(n.level) + BOX_W, ym = Y(n.y) + BOX_H / 2, xm = x1 + gap / 2, x2 = X(n.level + 1);
    const [f, m] = n.parents.map((q) => Y(q.y) + BOX_H / 2);
    paths.push({ d: `M${x1},${ym} H${xm} M${xm},${f} V${m} M${xm},${f} H${x2} M${xm},${m} H${x2}` });
  });
  // Children to the left of their parent; the couple's children hang from a bracket joining Raymond and Rose Marie.
  const xb = X(0) - gap / 2;
  down.forEach(({ node, kids: ch }) => {
    const isRoot = node.id === "couple";
    const xm = isRoot ? xb : X(node.level) - gap / 2;
    const ys = ch.map((c) => Y(c.y) + BOX_H / 2);
    const top = isRoot ? Math.min(...ys, Y(rayY) + BOX_H / 2) : Math.min(...ys, Y(node.y) + BOX_H / 2);
    const bot = isRoot ? Math.max(...ys, Y(roseY) + BOX_H / 2) : Math.max(...ys, Y(node.y) + BOX_H / 2);
    if (isRoot) paths.push({ d: `M${xb},${top} V${bot} M${xb},${Y(rayY) + BOX_H / 2} H${X(0)} M${xb},${Y(roseY) + BOX_H / 2} H${X(0)}` });
    else paths.push({ d: `M${X(node.level)},${Y(node.y) + BOX_H / 2} H${xm} M${xm},${top} V${bot}` });
    ch.forEach((c, i) => paths.push({ d: `M${xm},${ys[i]} H${X(c.level) + BOX_W}`, dashed: Boolean(kin[c.id]?.step) }));
  });
  const rows = Math.max(...nodes.map((n) => n.y)) + 1;
  return {
    boxes, paths, medallion: { x: xb, y: Y(midY) + BOX_H / 2 },
    width: X(maxLevel) + BOX_W + PAD, height: PAD * 2 + rows * ROW,
  };
}
