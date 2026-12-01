"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TreeLayout } from "@/lib/layout";
import type { Graph } from "@/lib/data";
import { myLine, relationTo } from "@/lib/kinship";
import { useMe } from "./Who";
import { Star } from "./Star";

const BOX_W = 204, BOX_H = 56;
const MIN = 0.12, MAX = 1.6;
const clamp = (z: number) => Math.min(MAX, Math.max(MIN, z));

/*
 * The tree works like a map. Wheel or pinch to zoom (where you point), drag or swipe to move,
 * at any zoom. Find anyone by name, find yourself, or see the whole tree at once.
 * The view is a transform on the canvas, not a scroll box, so there is only one thing moving.
 */
export function Tree({ t, g, children }: { t: TreeLayout; g: Graph; children?: React.ReactNode }) {
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const v = useRef({ x: 0, y: 0, z: 1 });
  const [z, setZ] = useState(1);
  const anim = useRef<number | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: boolean; sx: number; sy: number; vx: number; vy: number; d?: number; z?: number; mx?: number; my?: number } | null>(null);
  const suppressClick = useRef(false);
  const [grabbing, setGrabbing] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [findOpen, setFindOpen] = useState(false);
  const [overview, setOverview] = useState(false);
  const { me } = useMe();
  const myId = me?.personId && g.p[me.personId] ? me.personId : null;
  const line = useMemo(() => (myId ? myLine(g, myId) : new Set<string>()), [g, myId]);
  const coupleX = useMemo(() => t.boxes.find((b) => b.id === "raymond")?.x ?? 0, [t]);

  /** Keep at least part of the tree on screen. */
  const bound = useCallback((x: number, y: number, zz: number) => {
    const el = view.current;
    if (!el) return { x, y };
    const keep = 140, w = t.width * zz, h = t.height * zz;
    return {
      x: Math.min(el.clientWidth - keep, Math.max(keep - w, x)),
      y: Math.min(el.clientHeight - keep, Math.max(keep - h, y)),
    };
  }, [t]);

  const apply = useCallback((x: number, y: number, zz: number) => {
    const b = bound(x, y, zz);
    v.current = { x: b.x, y: b.y, z: zz };
    if (canvas.current) canvas.current.style.transform = `translate(${b.x}px, ${b.y}px) scale(${zz})`;
    setZ(zz);
  }, [bound]);

  /** Glide to a view. */
  const glide = useCallback((x: number, y: number, zz: number, ms = 420) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = { ...v.current }, start = performance.now();
    if (reduce || ms === 0) { apply(x, y, zz); return; }
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - k, 3);
      apply(from.x + (x - from.x) * e, from.y + (y - from.y) * e, from.z + (zz - from.z) * e);
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }, [apply]);

  /** Zoom so the point (sx, sy) on screen stays put. */
  const zoomAt = useCallback((nz: number, sx: number, sy: number) => {
    const { x, y, z: z0 } = v.current, z1 = clamp(nz);
    const px = (sx - x) / z0, py = (sy - y) / z0;
    apply(sx - px * z1, sy - py * z1, z1);
  }, [apply]);

  /** Put a point of the tree in the middle of the screen. */
  const lookAt = useCallback((tx: number, ty: number, zz: number, ms?: number) => {
    const el = view.current;
    if (!el) return;
    glide(el.clientWidth / 2 - tx * zz, el.clientHeight / 2 - ty * zz, zz, ms);
  }, [glide]);

  const center = useCallback((ms?: number) => {
    const narrow = window.innerWidth < 700;
    const ray = t.boxes.find((b) => b.id === "raymond");
    lookAt((ray?.x ?? t.medallion.x) + BOX_W / 2 - (narrow ? 0 : 250), t.medallion.y, narrow ? 0.62 : 0.85, ms);
  }, [t, lookAt]);

  const fit = useCallback(() => {
    const el = view.current;
    if (!el) return;
    const zz = clamp(Math.min(el.clientWidth / t.width, el.clientHeight / t.height) * 0.94);
    glide((el.clientWidth - t.width * zz) / 2, (el.clientHeight - t.height * zz) / 2, zz);
  }, [t, glide]);

  const goTo = useCallback((id: string) => {
    const b = t.boxes.find((x) => x.id === id);
    if (!b) return;
    setOverview(false);
    lookAt(b.x + BOX_W / 2, b.y + BOX_H / 2, Math.max(v.current.z, 0.85));
    setFlash(id);
    setTimeout(() => setFlash(null), 2600);
  }, [t, lookAt]);

  // Open on Raymond and Rose Marie; keep the view sensible when the window changes size.
  useEffect(() => { center(0); }, [center]);
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const ro = new ResizeObserver(() => apply(v.current.x, v.current.y, v.current.z));
    ro.observe(el);
    return () => ro.disconnect();
  }, [apply]);

  // Wheel: a mouse wheel zooms; a trackpad's two-finger swipe moves; a pinch (ctrl + wheel) zooms.
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest(".find-list")) return;
      e.preventDefault();
      if (anim.current) cancelAnimationFrame(anim.current);
      const r = el.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, dx = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      const trackpad = !e.ctrlKey && e.deltaMode === 0 && (Math.abs(dx) > 0 || (Math.abs(dy) < 40 && !Number.isInteger(dy * 2)));
      if (trackpad) { apply(v.current.x - dx, v.current.y - dy, v.current.z); return; }
      setOverview(false);
      zoomAt(v.current.z * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)), sx, sy);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [apply, zoomAt]);

  // Drag with mouse, finger or pen; two fingers pinch.
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest(".tree-tools, .tree-intro")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (anim.current) cancelAnimationFrame(anim.current);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 1) gesture.current = { moved: false, sx: e.clientX, sy: e.clientY, vx: v.current.x, vy: v.current.y };
    else if (pts.length === 2) {
      const [a, b] = pts, r = view.current!.getBoundingClientRect();
      gesture.current = { moved: true, sx: 0, sy: 0, vx: v.current.x, vy: v.current.y, d: Math.hypot(a.x - b.x, a.y - b.y), z: v.current.z, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top };
      view.current!.setPointerCapture(e.pointerId);
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const gs = gesture.current;
    if (!gs) return;
    const pts = [...pointers.current.values()];
    if (pts.length >= 2 && gs.d) {
      const [a, b] = pts, r = view.current!.getBoundingClientRect();
      const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      const nz = clamp(gs.z! * (Math.hypot(a.x - b.x, a.y - b.y) / gs.d));
      // Zoom about where the pinch started, then follow the fingers.
      const px = (gs.mx! - gs.vx) / gs.z!, py = (gs.my! - gs.vy) / gs.z!;
      apply(mx - px * nz, my - py * nz, nz);
      setOverview(false);
      return;
    }
    const dx = e.clientX - gs.sx, dy = e.clientY - gs.sy;
    if (!gs.moved && Math.hypot(dx, dy) > 5) { gs.moved = true; setGrabbing(true); view.current!.setPointerCapture(e.pointerId); }
    if (gs.moved) apply(gs.vx + dx, gs.vy + dy, v.current.z);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (gesture.current?.moved) suppressClick.current = true;
    if (pointers.current.size === 1) {
      // One finger left after a pinch: carry on dragging from here.
      const [p] = [...pointers.current.values()];
      gesture.current = { moved: true, sx: p.x, sy: p.y, vx: v.current.x, vy: v.current.y };
    } else if (pointers.current.size === 0) { gesture.current = null; setGrabbing(false); setTimeout(() => { suppressClick.current = false; }, 0); }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false; }
  };

  // Keyboard: arrows move, + and − zoom, 0 goes back to the start.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const el = view.current!, step = 80, k = e.key;
    if (k === "ArrowLeft") apply(v.current.x + step, v.current.y, v.current.z);
    else if (k === "ArrowRight") apply(v.current.x - step, v.current.y, v.current.z);
    else if (k === "ArrowUp") apply(v.current.x, v.current.y + step, v.current.z);
    else if (k === "ArrowDown") apply(v.current.x, v.current.y - step, v.current.z);
    else if (k === "+" || k === "=") zoomAt(v.current.z * 1.25, el.clientWidth / 2, el.clientHeight / 2);
    else if (k === "-") zoomAt(v.current.z / 1.25, el.clientWidth / 2, el.clientHeight / 2);
    else if (k === "0") center();
    else return;
    e.preventDefault();
  };

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return t.boxes.filter((b) => !b.ghost && b.name.toLowerCase().includes(s)).slice(0, 8);
  }, [q, t]);

  const zoomBtn = (f: number) => {
    const el = view.current!;
    setOverview(false);
    const { x, y, z: z0 } = v.current, z1 = clamp(z0 * f), sx = el.clientWidth / 2, sy = el.clientHeight / 2;
    glide(sx - ((sx - x) / z0) * z1, sy - ((sy - y) / z0) * z1, z1, 200);
  };

  return (
    <div
      className={`tree-view${grabbing ? " grabbing" : ""}`} ref={view} tabIndex={0} aria-label="Family tree. Drag to move, scroll or pinch to zoom."
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onClickCapture={onClickCapture} onKeyDown={onKeyDown}
    >
      <div className="tree-canvas" ref={canvas} style={{ width: t.width, height: t.height }}>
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
              className={`tbox ${b.inlaw ? "inlaw" : `st-${b.status}`}${b.couple ? " couple" : ""}${mine ? " mine" : ""}${isMe ? " me" : ""}${flash === b.id ? " flash" : ""}`}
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

      {children && <div className="tree-intro">{children}</div>}

      <div className="tree-tools" role="group" aria-label="Tree controls">
        <div className="find">
          <input
            className="find-input" value={q} placeholder="Find someone" aria-label="Find someone in the tree"
            onChange={(e) => { setQ(e.target.value); setFindOpen(true); }} onFocus={() => setFindOpen(true)} onBlur={() => setTimeout(() => setFindOpen(false), 150)}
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
            ? <button onClick={() => { setOverview(false); center(); }} className="tool-text">Zoom back in</button>
            : <button onClick={() => { setOverview(true); fit(); }} className="tool-text">Whole tree</button>}
          <button onClick={() => zoomBtn(1 / 1.3)} disabled={z <= MIN + 0.001} aria-label="Zoom out">−</button>
          <button onClick={() => zoomBtn(1.3)} disabled={z >= MAX - 0.001} aria-label="Zoom in">+</button>
        </span>
      </div>
      <p className="tree-help">Drag to move. Scroll or pinch to zoom.</p>
    </div>
  );
}
