import { by, years, relation, COUPLE, type Person, type Status } from "./data";

/* Tree layout: Raymond and Rose Marie in the middle column, their ancestors fanning out to the
   right (Raymond's above, Rose Marie's below) and their descendants to the left. */

export const BOX_W = 204, BOX_H = 56, COL = 244, ROW = 66, PAD = 24;

export type TreeBox = {
  id: string; x: number; y: number; name: string; sub: string; title: string;
  status?: Status; immigrant?: string; couple?: boolean; ghost?: string;
};
export type TreeLayout = { boxes: TreeBox[]; paths: string[]; width: number; height: number; medallion: { x: number; y: number } };

type Node = { id: string; level: number; y: number; ghost?: string; parents: Node[] };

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
  const desc = [{ id: "robin", level: -1 }, { id: "collin", level: -2 }].filter((d) => by[d.id]);
  desc.forEach((d) => nodes.push({ id: d.id, level: d.level, y: mid, parents: [] }));

  const minLevel = Math.min(...nodes.map((n) => n.level));
  const maxLevel = Math.max(...nodes.map((n) => n.level));
  const X = (level: number) => PAD + (level - minLevel) * COL;
  const Y = (y: number) => PAD + y * ROW + (ROW - BOX_H) / 2;

  const boxes: TreeBox[] = nodes.map((n) => {
    if (n.ghost) return { id: n.id, x: X(n.level), y: Y(n.y), name: n.ghost, sub: "", title: n.ghost, ghost: n.ghost };
    const p = by[n.id] as Person;
    const yrs = years(p);
    return {
      id: p.id, x: X(n.level), y: Y(n.y), name: p.name, sub: yrs, title: relation(p.id),
      status: p.status, immigrant: p.immigrant ? (p.immigrant.arrived?.match(/\d{4}/) ? `came ${/about/.test(p.immigrant.arrived) ? "c. " : ""}${p.immigrant.arrived.match(/\d{4}/)![0]}` : `from ${p.immigrant.from.replace(/ \(.*\)/, "")}`) : undefined,
      couple: p.id === COUPLE.husband || p.id === COUPLE.wife,
    };
  });

  const paths: string[] = [];
  const gap = COL - BOX_W;
  nodes.forEach((n) => {
    if (n.parents.length !== 2) return;
    const x1 = X(n.level) + BOX_W, ym = Y(n.y) + BOX_H / 2, xm = x1 + gap / 2, x2 = X(n.level + 1);
    const [f, m] = n.parents.map((q) => Y(q.y) + BOX_H / 2);
    paths.push(`M${x1},${ym} H${xm} M${xm},${f} V${m} M${xm},${f} H${x2} M${xm},${m} H${x2}`);
  });
  // Robin to her parents, mirrored: a bracket on the couple's left side.
  const coupleX = X(0), yr = Y(ray.y) + BOX_H / 2, ys = Y(rose.y) + BOX_H / 2, xb = coupleX - gap / 2;
  if (desc.length) {
    paths.push(`M${X(-1) + BOX_W},${Y(mid) + BOX_H / 2} H${xb} M${xb},${yr} V${ys} M${xb},${yr} H${coupleX} M${xb},${ys} H${coupleX}`);
    if (desc.length > 1) paths.push(`M${X(-2) + BOX_W},${Y(mid) + BOX_H / 2} H${X(-1)}`);
  }
  const rows = Math.max(...nodes.map((n) => n.y)) + 1;
  return {
    boxes, paths, medallion: { x: xb, y: Y(mid) + BOX_H / 2 },
    width: X(maxLevel) + BOX_W + PAD, height: PAD * 2 + rows * ROW,
  };
}
