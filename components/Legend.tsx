import { STATUS_LABEL, type Status } from "@/lib/data";

export function Legend() {
  return (
    <ul className="legend" aria-label="How sure we are">
      {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
        <li key={s} className={`st-${s}`}><i />{STATUS_LABEL[s]}</li>
      ))}
    </ul>
  );
}
