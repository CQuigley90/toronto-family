"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TreeLayout } from "@/lib/layout";
import { Star } from "./Star";

const BOX_W = 204, BOX_H = 56;
const MIN = 0.3, MAX = 1.5;
const clamp = (z: number) => Math.min(MAX, Math.max(MIN, z));

/*
 * The tree: drag (or swipe) to move around, pinch or use + and − to zoom, and jump back to
 * Raymond and Rose Marie or see the whole tree at once.
 */
export function Tree({ t }: { t: TreeLayout }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [z, setZ] = useState(1);
  const zRef = useRef(1);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean; id: number } | null>(null);
  const pinch = useRef<{ d: number; z: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  /** Zoom to z2, keeping the point at (cx, cy) on screen (relative to the scroller) where it is. */
  const zoomTo = useCallback((z2: number, cx?: number, cy?: number) => {
    const el = scroller.current;
    if (!el) return;
    const z1 = zRef.current, nz = clamp(z2);
    const px = cx ?? el.clientWidth / 2, py = cy ?? el.clientHeight / 2;
    const contentX = (el.scrollLeft + px) / z1, contentY = (el.scrollTop + py) / z1;
    zRef.current = nz; setZ(nz);
    requestAnimationFrame(() => { el.scrollLeft = contentX * nz - px; el.scrollTop = contentY * nz - py; });
  }, []);

  /** Bring Raymond and Rose Marie into view. */
  const center = useCallback((nz?: number) => {
    const el = scroller.current;
    if (!el) return;
    const zz = nz ?? zRef.current;
    zRef.current = zz; setZ(zz);
    const ray = t.boxes.find((b) => b.id === "raymond");
    requestAnimationFrame(() => {
      el.scrollLeft = Math.max(0, ((ray?.x ?? t.medallion.x) + BOX_W / 2) * zz - el.clientWidth / 2);
      el.scrollTop = Math.max(0, t.medallion.y * zz - el.clientHeight / 2);
    });
  }, [t]);

  const fit = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const nz = clamp(Math.min(el.clientWidth / t.width, el.clientHeight / t.height));
    zRef.current = nz; setZ(nz);
    requestAnimationFrame(() => { el.scrollLeft = 0; el.scrollTop = 0; });
  }, [t]);

  useEffect(() => { center(window.innerWidth < 700 ? 0.6 : 0.85); }, [center]);

  // Trackpad pinch (ctrl + wheel) zooms; plain wheel scrolls as usual. Two fingers pinch on phones.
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

  // Drag with a mouse to move around (fingers already move it natively).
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
  // A drag that ends on a tile shouldn't open it.
  const onClickCapture = (e: React.MouseEvent) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); drag.current = null; } };

  return (
    <div className="tree">
      <div className="tree-tools" role="group" aria-label="Move around the tree">
        <span className="tree-hint">Drag to move around. Pinch, or use − and +, to zoom.</span>
        <button onClick={() => center()} className="tool-text">Raymond &amp; Rose Marie</button>
        <button onClick={fit} className="tool-text">Whole tree</button>
        <button onClick={() => zoomTo(zRef.current / 1.25)} disabled={z <= MIN + 0.001} aria-label="Zoom out">−</button>
        <button onClick={() => zoomTo(zRef.current * 1.25)} disabled={z >= MAX - 0.001} aria-label="Zoom in">+</button>
      </div>
      <div
        className={`tree-scroll${grabbing ? " grabbing" : ""}`} ref={scroller} tabIndex={0} aria-label="Family tree"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onClickCapture={onClickCapture}
      >
        <div style={{ width: t.width * z, height: t.height * z }}>
          <div className="tree-canvas" style={{ width: t.width, height: t.height, transform: `scale(${z})` }}>
            <svg className="tree-lines" width={t.width} height={t.height} aria-hidden="true">
              {t.paths.map((p, i) => <path key={i} d={p.d} className={p.marriage ? "marriage" : p.dashed ? "step" : undefined} />)}
            </svg>
            <div className="tree-medallion" style={{ left: t.medallion.x - 22, top: t.medallion.y - 22 }} aria-hidden="true"><Star size={44} /></div>
            {t.boxes.map((b) =>
              b.ghost ? (
                <div key={b.id} className="tbox ghost" style={{ left: b.x, top: b.y, width: BOX_W, height: BOX_H }}>{b.name}</div>
              ) : (
                <Link key={b.id} href={`/people/${b.id}`} draggable={false} className={`tbox ${b.inlaw ? "inlaw" : `st-${b.status}`}${b.couple ? " couple" : ""}`} style={{ left: b.x, top: b.y, width: BOX_W, height: BOX_H }} title={b.title}>
                  <span className="tname">{b.name}</span>
                  <span className="tsub">{b.sub}{b.immigrant && <span className="timm">{b.sub ? ` · ${b.immigrant}` : b.immigrant[0].toUpperCase() + b.immigrant.slice(1)}</span>}</span>
                </Link>
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
