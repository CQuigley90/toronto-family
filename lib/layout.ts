import { by, years, relation, siblingsOf, sideOf, COUPLE, KIN, kin, spouseRec, childLink, type Person, type Status } from "./data";

/* Tree layout: Raymond and Rose Marie in the middle column, their ancestors fanning out to the
   right (Raymond's above, Rose Marie's below) and their descendants to the left. */

export const BOX_W = 204, BOX_H = 56, COL = 244, ROW = 66, PAD = 24;

export type TreeBox = {
  id: string; x: number; y: number; name: string; sub: string; title: string;
  status?: Status; immigrant?: string; couple?: boolean; ghost?: string; inlaw?: boolean; portrait?: string;
  /** Brothers and sisters, kept off the tree until asked for. */
  sibs?: { id: string; name: string; sub: string; status: Status }[];
};
export type TreePath = { d: string; dashed?: boolean; marriage?: boolean };
export type TreeLayout = { boxes: TreeBox[]; paths: TreePath[]; width: number; height: number; medallion: { x: number; y: number } };

type Node = { id: string; level: number; y: number; ghost?: string; parents: Node[]; down?: boolean };

export function treeLayout(portraits: Record<string, string> = {}): TreeLayout {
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

  // Descendants grow to the left, each a column further out. A married descendant's husband or wife
  // gets the tile just below theirs. Shared children hang from the pair; a descendant's own children
  // from them alone; their spouse's children (stepchildren) from the spouse, on a dashed line.
  let nd = 0;
  type Group = { node: Node; spouse?: Node; own: Node[]; shared: Node[]; spouseOnly: Node[] };
  const groups: Group[] = [];
  const placeDown = (id: string, level: number): Node => {
    const ch = KIN.filter((k) => k.parent === id);
    const sp = id === "couple" ? undefined : kin[id]?.spouse;
    const order = (t: string) => ch.filter((k) => (id === "couple" ? "couple" : childLink(k)) === t);
    const start = nd;
    const own = order("own").map((k) => placeDown(k.id, level - 1));
    const shared = order("couple").map((k) => placeDown(k.id, level - 1));
    const spouseOnly = order("spouse").map((k) => placeDown(k.id, level - 1));
    const all = [...own, ...shared, ...spouseOnly];
    let y: number, sy: number | undefined;
    if (!sp) {
      y = all.length ? (all[0].y + all[all.length - 1].y) / 2 : nd++;
    } else {
      // The pair needs two rows; centre it on the children where there are enough of them.
      if (!all.length) { y = nd; sy = nd + 1; nd += 2; }
      else {
        const first = all[0].y, last = all[all.length - 1].y;
        if (last - first < 1) { y = first; sy = first + 1; nd = Math.max(nd, start + 2); }
        else { const m = (first + last) / 2; y = m - 0.5; sy = m + 0.5; }
      }
    }
    const node: Node = { id, level, y, parents: [], down: true };
    const spouse: Node | undefined = sp ? { id: sp, level, y: sy!, parents: [], down: true } : undefined;
    if (id !== "couple") nodes.push(node);
    if (spouse) nodes.push(spouse);
    if (all.length || spouse) groups.push({ node, spouse, own, shared: id === "couple" ? all : shared, spouseOnly });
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

  const boxes: TreeBox[] = nodes.map((n) => withPortrait(box(n)));
  function withPortrait(b: TreeBox): TreeBox { return portraits[b.id] ? { ...b, portrait: portraits[b.id] } : b; }
  function box(n: Node): TreeBox {
    if (n.ghost) return { id: n.id, x: X(n.level), y: Y(n.y), name: n.ghost, sub: "", title: n.ghost, ghost: n.ghost };
    const p = by[n.id] as Person;
    const k = kin[n.id];
    if (spouseRec[n.id]) {
      // Show a married-in maiden name on the tile: "Ryan's wife · born Loggins".
      const maiden = p.aka?.match(/^born \S+ (.+)$/)?.[1];
      const sub = maiden ? `${relation(p.id)} · born ${maiden}` : relation(p.id);
      return { id: p.id, x: X(n.level), y: Y(n.y), name: p.name, sub, title: relation(p.id), inlaw: true };
    }
    const yrs = k ? [years(p), k.step ? relation(p.id) : ""].filter(Boolean).join(" · ") : years(p);
    return {
      id: p.id, x: X(n.level), y: Y(n.y), name: p.name, sub: yrs, title: relation(p.id),
      status: p.status, immigrant: p.immigrant ? (p.immigrant.arrived?.match(/\d{4}/) ? `came ${/about/.test(p.immigrant.arrived) ? "c. " : ""}${p.immigrant.arrived.match(/\d{4}/)![0]}` : `from ${p.immigrant.from.replace(/ \(.*\)/, "")}`) : undefined,
      couple: p.id === COUPLE.husband || p.id === COUPLE.wife,
      sibs: sideOf(p.id) === "down" ? undefined : siblingsOf(p.id).map((x) => ({ id: x.id, name: x.name, sub: years(x) || x.aka || "", status: x.status })),
    };
  }


  const paths: TreePath[] = [];
  const gap = COL - BOX_W;
  nodes.forEach((n) => {
    if (n.parents.length !== 2) return;
    const x1 = X(n.level) + BOX_W, ym = Y(n.y) + BOX_H / 2, xm = x1 + gap / 2, x2 = X(n.level + 1);
    const [f, m] = n.parents.map((q) => Y(q.y) + BOX_H / 2);
    paths.push({ d: `M${x1},${ym} H${xm} M${xm},${f} V${m} M${xm},${f} H${x2} M${xm},${m} H${x2}` });
  });
  // Children to the left of their parents; the couple's children hang from a bracket joining Raymond and Rose Marie.
  const xb = X(0) - gap / 2;
  const mid2 = (n: Node) => Y(n.y) + BOX_H / 2;
  const fan = (xm: number, fromY: number[], kids: Node[], dashed?: boolean) => {
    if (!kids.length) return;
    const ys = kids.map(mid2);
    paths.push({ d: `M${xm},${Math.min(...ys, ...fromY)} V${Math.max(...ys, ...fromY)}`, dashed });
    kids.forEach((c, i) => paths.push({ d: `M${xm},${ys[i]} H${X(c.level) + BOX_W}`, dashed: dashed || Boolean(kin[c.id]?.step) }));
  };
  groups.forEach((g) => {
    if (g.node.id === "couple") {
      paths.push({ d: `M${xb},${Y(rayY) + BOX_H / 2} V${Y(roseY) + BOX_H / 2} M${xb},${Y(rayY) + BOX_H / 2} H${X(0)} M${xb},${Y(roseY) + BOX_H / 2} H${X(0)}` });
      fan(xb, [Y(midY) + BOX_H / 2], g.shared);
      return;
    }
    const left = X(g.node.level), xm = left - gap / 2;
    if (g.spouse) {
      // Married: a short link between the two tiles.
      const cx = left + BOX_W / 2;
      paths.push({ d: `M${cx},${Y(g.node.y) + BOX_H} V${Y(g.spouse.y)}`, marriage: true });
    }
    if (g.own.length) { paths.push({ d: `M${left},${mid2(g.node)} H${xm}` }); fan(xm, [mid2(g.node)], g.own); }
    if (g.shared.length && g.spouse) {
      const yA = mid2(g.node), yB = mid2(g.spouse);
      paths.push({ d: `M${left},${yA} H${xm} M${left},${yB} H${xm}` });
      fan(xm, [yA, yB], g.shared);
    }
    if (g.spouseOnly.length && g.spouse) { paths.push({ d: `M${left},${mid2(g.spouse)} H${xm}` }); fan(xm, [mid2(g.spouse)], g.spouseOnly, true); }
  });
  const rows = Math.max(...nodes.map((n) => n.y)) + 1;
  return {
    boxes, paths, medallion: { x: xb, y: Y(midY) + BOX_H / 2 },
    width: X(maxLevel) + BOX_W + PAD, height: PAD * 2 + rows * ROW,
  };
}
