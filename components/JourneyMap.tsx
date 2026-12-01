import { geoNaturalEarth1, geoPath, geoInterpolate, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import land110 from "world-atlas/land-50m.json";
import { immigrants, LINE_SIDE } from "@/lib/data";

/*
 * Where the family came from and where they settled: a real map, drawn on the server, with a
 * curved route for each journey. Raymond's side in blue, Rose Marie's in pomegranate.
 */

type Pt = [number, number]; // [longitude, latitude]
const PLACES: Record<string, { at: Pt; label: string; sub: string; dx?: number; dy?: number; anchor?: "start" | "end" | "middle" }> = {
  marsico: { at: [15.73, 40.42], label: "Marsico Nuovo", sub: "Basilicata", dx: -10, dy: -20, anchor: "end" },
  sicily: { at: [14.0, 37.6], label: "Sicily", sub: "Messina or San Giovanni Gemini", dx: -10, dy: 4, anchor: "end" },
  damascus: { at: [36.29, 33.51], label: "Damascus", sub: "Syria", dx: -10, dy: 24, anchor: "end" },
  nj: { at: [-74.13, 40.86], label: "New Jersey", sub: "Passaic, Lodi & Paterson", dx: 6, dy: 28, anchor: "start" },
  boston: { at: [-71.06, 42.36], label: "Boston", sub: "Massachusetts", dx: 10, dy: -26, anchor: "start" },
};

const W = 1000, H = 430;

function origin(from: string) {
  if (/Marsico/.test(from)) return "marsico";
  if (/Sicily/.test(from)) return "sicily";
  if (/Syria|Damascus/.test(from)) return "damascus";
  return "marsico"; // "Italy" alone: southern Italy; drawn with the Italian routes
}

export function JourneyMap() {
  const land = feature(land110 as unknown as Topology, (land110 as unknown as Topology).objects.land as GeometryCollection);
  const proj = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: "MultiPoint", coordinates: [[-80, 49], [42, 49], [-80, 31], [42, 31]] } as GeoPermissibleObjects).clipExtent([[0, 0], [W, H]]);
  const path = geoPath(proj).digits(0);
  const P = (pt: Pt) => proj(pt)!;

  // One route per origin and destination, with who travelled it and when.
  const routes = new Map<string, { from: string; to: string; side: "raymond" | "rosemarie"; who: string[]; years: string[] }>();
  for (const p of immigrants) {
    const from = origin(p.immigrant!.from);
    const to = p.line === "sakey" ? "boston" : "nj";
    const key = `${from}-${to}`;
    const r = routes.get(key) ?? { from, to, side: LINE_SIDE[p.line ?? "toronto"] ?? "raymond", who: [], years: [] };
    r.who.push(p.name);
    const y = p.immigrant!.arrived?.match(/\d{4}/)?.[0];
    if (y && !r.years.includes(y)) r.years.push(y);
    routes.set(key, r);
  }
  const arc = (a: Pt, b: Pt) => {
    const f = geoInterpolate(a, b);
    return path({ type: "LineString", coordinates: Array.from({ length: 64 }, (_, i) => f(i / 63)) } as GeoPermissibleObjects) ?? "";
  };
  const used = new Set([...routes.values()].flatMap((r) => [r.from, r.to]));

  return (
    <figure className="journey-map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of the family's journeys from Marsico Nuovo, Sicily and Damascus to New Jersey and Boston">
        <rect width={W} height={H} className="sea" rx="14" />
        <path d={path({ type: "Sphere" } as GeoPermissibleObjects) ?? ""} className="graticule-edge" />
        <path d={path(land as GeoPermissibleObjects) ?? ""} className="land" />
        <text x={P([-40, 36])[0]} y={P([-40, 36])[1]} className="ocean-label">Atlantic Ocean</text>
        <text x={P([19, 33.2])[0]} y={P([19, 33.2])[1]} className="ocean-label small">Mediterranean Sea</text>
        {[...routes.values()].map((r, i) => (
          <path key={`${r.from}-${r.to}`} d={arc(PLACES[r.from].at, PLACES[r.to].at)} className={`route ${r.side}`} style={{ animationDelay: `${0.25 + i * 0.35}s` }} />
        ))}
        {Object.entries(PLACES).filter(([k]) => used.has(k)).map(([k, pl]) => {
          const [x, y] = P(pl.at);
          return (
            <g key={k} className={`place ${k === "nj" || k === "boston" ? "dest" : "orig"}`}>
              <circle cx={x} cy={y} r={k === "nj" || k === "boston" ? 6 : 5} />
              <text x={x + (pl.dx ?? 8)} y={y + (pl.dy ?? 0)} textAnchor={pl.anchor ?? "start"} className="pl-name">{pl.label}</text>
              <text x={x + (pl.dx ?? 8)} y={y + (pl.dy ?? 0) + 15} textAnchor={pl.anchor ?? "start"} className="pl-sub">{pl.sub}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <span className="key raymond">Raymond&apos;s family</span>
        <span className="key rosemarie">Rose Marie&apos;s family</span>
      </figcaption>
    </figure>
  );
}
