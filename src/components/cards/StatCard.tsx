export function StatCard({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return <div className="card stat-card"><div className="eyebrow">{label}</div><div className="stat-card__value">{value}</div>{note && <small>{note}</small>}</div>;
}
