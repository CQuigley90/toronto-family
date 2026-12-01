"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TreeLayout } from "@/lib/layout";
import type { Graph } from "@/lib/data";
import { myLine, relationTo } from "@/lib/kinship";
import { useMe } from "./Who";
import { Star } from "./Star";

const BOX_W = 204, BOX_H = 56;
const MIN = 0.12, MAX = 1.5;
/** Open space around the tree (in tree units) so it can be dragged any direction, like a table top. */
const M = 480;
const clamp = (z: number) => Math.min(MAX, Math.max(MIN, z));

/*
 * The tree: drag (or swipe) to move around, pinch or use + and − to zoom, find anyone by name,
 * and jump back to Raymond and Rose Marie, to yourself, or out to the whole tree.
 * Whoever has picked themselves sees their tile marked "You" and their own line lit up.
 */
export function Tree({ t, g }: { t: TreeLayout; g: Graph }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [z, setZ] = useState(1);
  const zRef = useRef(1);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean; id: number } | null>(null);
  const pinch = useRef<{ d: number; z: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [findOpen, setFindOpen] = useState(false);
  const [overview, setOverview] = useState(false);
  const { me } = useMe();
  const myId = me?.personId && g.p[me.personId] ? me.personId : null;
  const line = useMemo(() => (myId ? myLine(g, myId) : new Set<string>()), [g, myId]);

  const zoomTo = useCallback((z2: number, cx?: number, cy?: number) => {
    const el = scroller.current;
    if (!el) return;
    const z1 = zRef.current, nz = clamp(z2);
    const px = cx ?? el.clientWidth / 2, py = cy ?? el.clientHeight / 2;
    const contentX = (el.scrollLeft + px) / z1, contentY = (el.scrollTop + py) / z1;
    zRef.current = nz; setZ(nz);
    requestAnimationFrame(() => { el.scrollLeft = contentX * nz - px; el.scrollTop = contentY * nz - py; });
  }, []);

  /** Scroll so a point of the tree (in tree units) sits in the middle. */
  const lookAt = useCallback((x: number, y: number, nz?: number, smooth = false) => {
    const el = scroller.current;
    if (!el) return;
    const zz = nz ?? zRef.current;
    zRef.current = zz; setZ(zz);
    requestAnimationFrame(() => el.scrollTo({ left: (x + M) * zz - el.clientWidth / 2, top: (y + M) * zz - el.clientHeight / 2, behavior: smooth ? "smooth" : "auto" }));
  }, []);

  const center = useCallback((nz?: number, smooth = false) => {
    const ray = t.boxes.find((b) => b.id === "raymond");
    lookAt((ray?.x ?? t.medallion.x) + BOX_W / 2, t.medallion.y, nz, smooth);
  }, [t, lookAt]);

  const goTo = useCallback((id: string) => {
    const b = t.boxes.find((x) => x.id === id);
    if (!b) return;
    setOverview(false);
    lookAt(b.x + BOX_W / 2, b.y + BOX_H / 2, Math.max(zRef.current, 0.8), true);
    setFlash(id);
    setTimeout(() => setFlash(null), 2400);
  }, [t, lookAt]);

  const fit = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const nz = clamp(Math.min(el.clientWidth / t.width, el.clientHeight / t.height));
    zRef.current = nz; setZ(nz);
    requestAnimationFrame(() => { el.scrollLeft = M * nz - (el.clientWidth - t.width * nz) / 2; el.scrollTop = M * nz - (el.clientHeight - t.height * nz) / 2; });
  }, [t]);

  useEffect(() => { center(window.innerWidth < 700 ? 0.6 : 0.85); }, [center]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomTo(zRef.current * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    };
    const dist = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    const onStart = (e: TouchEvent) => { if (e.touches.length === 2) pinch.current = { d: dist(e), z: zRef.current }; };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinch.current) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top;
      zoomTo(pinch.current.z * (dist(e) / pinch.current.d), cx, cy);
    };
    const onEnd = () => { pinch.current = null; };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    return () => { el.removeEventListener("wheel", onWheel); el.removeEventListener("touchstart", onStart); el.removeEventListener("touchmove", onMove); el.removeEventListener("touchend", onEnd); };
  }, [zoomTo]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scroller.current!;
    drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 4) { d.moved = true; setGrabbing(true); scroller.current!.setPointerCapture(e.pointerId); }
    if (d.moved) { scroller.current!.scrollLeft = d.left - dx; scroller.current!.scrollTop = d.top - dy; }
  };
  const endDrag = () => { setGrabbing(false); if (!drag.current?.moved) drag.current = null; else setTimeout(() => { drag.current = null; }, 0); };
  const onClickCapture = (e: React.MouseEvent) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); drag.current = null; } };

  const coupleX = useMemo(() => t.boxes.find((b) => b.id === "raymond")?.x ?? 0, [t]);
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return t.boxes.filter((b) => !b.ghost && b.name.toLowerCase().includes(s)).slice(0, 8);
  }, [q, t]);

  return (
    <div className="tree">
      <div className="tree-tools" role="group" aria-label="Move around the tree">
        <div className="find">
          <input
            className="find-input" value={q} placeholder="Find someone" aria-label="Find someone in the tree"
            onChange={(e) => { setQ(e.target.value); setFindOpen(true); }} onFocus={() => setFindOpen(true)}
            onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { goTo(hits[0].id); setQ(""); setFindOpen(false); (e.target as HTMLInputElement).blur(); } if (e.key === "Escape") setFindOpen(false); }}
          />
          {findOpen && hits.length > 0 && (
            <ul className="find-list">
              {hits.map((h) => (
                <li key={h.id}><button onMouseDown={(e) => e.preventDefault()} onClick={() => { goTo(h.id); setQ(""); setFindOpen(false); }}>
                  <strong>{h.name}</strong><em>{(myId && relationTo(g, myId, h.id)) || h.title}</em>
                </button></li>
              ))}
            </ul>
          )}
        </div>
        <span className="tool-group">
          {myId && <button onClick={() => goTo(myId)} className="tool-text">Find me</button>}
          {overview
            ? <button onClick={() => { setOverview(false); center(window.innerWidth < 700 ? 0.6 : 0.85); }} className="tool-text">Zoom back in</button>
            : <button onClick={() => { setOverview(true); fit(); }} className="tool-text">See the whole tree</button>}
          <button onClick={() => zoomTo(zRef.current / 1.25)} disabled={z <= MIN + 0.001} aria-label="Zoom out">−</button>
          <button onClick={() => { setOverview(false); zoomTo(zRef.current * 1.25); }} disabled={z >= MAX - 0.001} aria-label="Zoom in">+</button>
        </span>
      </div>
      <div
        className={`tree-scroll${grabbing ? " grabbing" : ""}${myId ? " has-me" : ""}`} ref={scroller} tabIndex={0} aria-label="Family tree. Drag to move around."
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onClickCapture={onClickCapture}
      >
        <div style={{ width: (t.width + 2 * M) * z, height: (t.height + 2 * M) * z, position: "relative" }}>
          <div className="tree-canvas" style={{ position: "absolute", left: M * z, top: M * z, width: t.width, height: t.height, transform: `scale(${z})` }}>
            <svg className="tree-lines" width={t.width} height={t.height} aria-hidden="true">
              {t.paths.map((p, i) => <path key={i} d={p.d} className={p.marriage ? "marriage" : p.dashed ? "step" : undefined} />)}
            </svg>
            <div className="tree-medallion" style={{ left: t.medallion.x - 22, top: t.medallion.y - 22 }} aria-hidden="true"><Star size={44} /></div>
            {t.boxes.map((b) => {
              if (b.ghost) return <div key={b.id} className="tbox ghost" style={{ left: b.x, top: b.y, width: BOX_W, height: BOX_H }}>{b.name}</div>;
              // Light up the path from you to Raymond and Rose Marie (everyone above them is all of ours).
              const mine = line.has(b.id) && b.x <= coupleX, isMe = b.id === myId;
              const rel = myId && !isMe ? relationTo(g, myId, b.id) : null;
              return (
                <Link
                  key={b.id} href={`/people/${b.id}`} draggable={false}
                  className={`tbox ${b.inlaw ? "inlaw" : `st-${b.status}`}${b.couple ? " couple" : ""}${mine ? " mine" : ""}${isMe ? " me" : ""}${flash === b.id ? " flash" : ""}${b.portrait ? " has-pic" : ""}`}
                  style={{ left: b.x, top: b.y, width: BOX_W, height: BOX_H }} title={rel ? `${b.name}, ${rel}` : `${b.name}, ${b.title}`}
                >
                  {b.portrait && <img className="tpic" src={b.portrait} alt="" loading="lazy" draggable={false} />}
                  <span className="ttext">
                    <span className="tname">{b.name}</span>
                    <span className="tsub">{b.sub}{b.immigrant && <span className="timm">{b.sub ? ` · ${b.immigrant}` : b.immigrant[0].toUpperCase() + b.immigrant.slice(1)}</span>}</span>
                  </span>
                  {isMe && <span className="you-badge">You</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
