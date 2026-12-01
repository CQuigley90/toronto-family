"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TreeLayout } from "@/lib/layout";
import { Star } from "./Star";

const BOX_W = 204, BOX_H = 56;
const ZOOMS = [0.55, 0.7, 0.85, 1];

export function Tree({ t }: { t: TreeLayout }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [zi, setZi] = useState(3);
  const z = ZOOMS[zi];

  // Start smaller on phones, and open with Raymond and Rose Marie in view.
  useEffect(() => {
    if (window.innerWidth < 700) setZi(1);
  }, []);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ray = t.boxes.find((b) => b.id === "raymond");
    if (!ray) return;
    // Phones open on Raymond and Rose Marie with their parents; wider screens also show the children.
    const narrow = el.clientWidth < 700;
    el.scrollLeft = Math.max(0, (narrow ? ray.x - 40 : ray.x - 2 * 244 - 24) * z);
    el.scrollTop = Math.max(0, (t.medallion.y - el.clientHeight / (2 * z)) * z);
  }, [t, z]);

  return (
    <div className="tree">
      <div className="tree-tools" role="group" aria-label="Tree size">
        <button onClick={() => setZi((i) => Math.max(0, i - 1))} disabled={zi === 0} aria-label="Zoom out">−</button>
        <button onClick={() => setZi((i) => Math.min(ZOOMS.length - 1, i + 1))} disabled={zi === ZOOMS.length - 1} aria-label="Zoom in">+</button>
      </div>
      <div className="tree-scroll" ref={scroller} tabIndex={0} aria-label="Family tree. Scroll to see more.">
        <div style={{ width: t.width * z, height: t.height * z }}>
          <div className="tree-canvas" style={{ width: t.width, height: t.height, transform: `scale(${z})` }}>
            <svg className="tree-lines" width={t.width} height={t.height} aria-hidden="true">
              {t.paths.map((p, i) => <path key={i} d={p.d} className={p.dashed ? "step" : undefined} />)}
            </svg>
            <div className="tree-medallion" style={{ left: t.medallion.x - 22, top: t.medallion.y - 22 }} aria-hidden="true"><Star size={44} /></div>
            {t.boxes.map((b) =>
              b.ghost ? (
                <div key={b.id} className="tbox ghost" style={{ left: b.x, top: b.y, width: BOX_W, height: BOX_H }}>{b.name}</div>
              ) : (
                <Link key={b.id} href={`/people/${b.id}`} className={`tbox st-${b.status}${b.couple ? " couple" : ""}`} style={{ left: b.x, top: b.y, width: BOX_W, height: BOX_H }} title={b.title}>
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
