import Link from "next/link";
import { relation, years, type Person } from "@/lib/data";

export function PersonList({ list, sub }: { list: Person[]; sub?: (p: Person) => string }) {
  return (
    <ul className="plist">
      {list.map((p) => (
        <li key={p.id} className={`st-${p.status}`} data-search={`${p.name} ${p.aka ?? ""} ${sub ? sub(p) : relation(p.id)}`.toLowerCase()}>
          <Link href={`/people/${p.id}`}>
            <strong>{p.name}</strong>
            <span className="y">{years(p)}</span>
            <em>{sub ? sub(p) : relation(p.id)}</em>
          </Link>
        </li>
      ))}
    </ul>
  );
}
