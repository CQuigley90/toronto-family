import { geoNaturalEarth1, geoPath, geoInterpolate, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import land110 from "world-atlas/land-50m.json";
import { immigrants, LINE_SIDE } from "@/lib/data";

/*
 * Where the family came from and where they settled: a real map, drawn on the server, with a
 * curved route for each journey. Mike's side in green, Esther's in copper.
 */

type Pt = [number, number]; // [longitude, latitude]
const PLACES: Record<string, { at: Pt; label: string; sub: string; dx?: number; dy?: number; anchor?: "start" | "end" | "middle" }> = {
  ireland: { at: [-7.6, 53.6], label: "Ireland", sub: "county not yet known", dx: -4, dy: -46, anchor: "middle" },
  limerick: { at: [-9.06, 52.45], label: "Monagea", sub: "County Limerick", dx: -10, dy: 22, anchor: "end" },
  liverpool: { at: [-2.98, 53.41], label: "Liverpool", sub: "England", dx: 12, dy: 20, anchor: "start" },
  montreal: { at: [-73.57, 45.5], label: "Montreal", sub: "Canada", dx: 10, dy: -22, anchor: "start" },
  east: { at: [-73.6, 41.0], label: "New York & Connecticut", sub: "Brooklyn, New Haven & Waterbury", dx: 10, dy: 26, anchor: "start" },
  chicago: { at: [-87.63, 41.88], label: "Chicago", sub: "Illinois", dx: -10, dy: 22, anchor: "end" },
};
const DEST = new Set(["east", "chicago", "montreal"]);

const W = 1000, H = 430;

/** Each ancestor's crossing: where from, where to. */
const JOURNEY: Record<string, [string, string]> = {
  williamq: ["ireland", "east"], catherine: ["ireland", "east"], michaelk: ["ireland", "east"], maryk: ["ireland", "east"],
  bernardfallon: ["ireland", "east"], bridgetfallon: ["ireland", "east"],
  frankb: ["liverpool", "chicago"], catherinem: ["limerick", "chicago"],
  edwardb: ["ireland", "montreal"], johnjbarry: ["montreal", "chicago"],
};

export function JourneyMap() {
  const land = feature(land110 as unknown as Topology, (land110 as unknown as Topology).objects.land as GeometryCollection);
  const proj = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: "MultiPoint", coordinates: [[-97, 58], [13, 58], [-97, 38], [13, 38]] } as GeoPermissibleObjects).clipExtent([[0, 0], [W, H]]);
  const path = geoPath(proj).digits(0);
  const P = (pt: Pt) => proj(pt)!;

  // One route per origin and destination, with who travelled it and when.
  const routes = new Map<string, { from: string; to: string; side: "jmq" | "esther"; who: string[]; years: string[] }>();
  for (const p of immigrants) {
    const [from, to] = JOURNEY[p.id] ?? ["ireland", "east"];
    const key = `${from}-${to}`;
    const r = routes.get(key) ?? { from, to, side: LINE_SIDE[p.line ?? "quigley"] ?? "jmq", who: [], years: [] };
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
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of the family's journeys from Ireland and Liverpool to New York, Connecticut, Montreal and Chicago">
        <rect width={W} height={H} className="sea" rx="14" />
        <path d={path({ type: "Sphere" } as GeoPermissibleObjects) ?? ""} className="graticule-edge" />
        <path d={path(land as GeoPermissibleObjects) ?? ""} className="land" />
        <text x={P([-42, 44])[0]} y={P([-42, 44])[1]} className="ocean-label">Atlantic Ocean</text>
        {[...routes.values()].map((r, i) => (
          <path key={`${r.from}-${r.to}`} d={arc(PLACES[r.from].at, PLACES[r.to].at)} className={`route ${r.side}`} style={{ animationDelay: `${0.25 + i * 0.35}s` }} />
        ))}
        {Object.entries(PLACES).filter(([k]) => used.has(k)).map(([k, pl]) => {
          const [x, y] = P(pl.at);
          return (
            <g key={k} className={`place ${DEST.has(k) ? "dest" : "orig"}`}>
              <circle cx={x} cy={y} r={DEST.has(k) ? 6 : 5} />
              <text x={x + (pl.dx ?? 8)} y={y + (pl.dy ?? 0)} textAnchor={pl.anchor ?? "start"} className="pl-name">{pl.label}</text>
              <text x={x + (pl.dx ?? 8)} y={y + (pl.dy ?? 0) + 15} textAnchor={pl.anchor ?? "start"} className="pl-sub">{pl.sub}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <span className="key jmq">Mike&apos;s family</span>
        <span className="key esther">Esther&apos;s family</span>
      </figcaption>
    </figure>
  );
}
