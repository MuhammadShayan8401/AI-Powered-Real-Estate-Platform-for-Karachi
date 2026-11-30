export function BarList({ rows, format = (v: number) => String(v), max }: { rows: [string, number][]; format?: (v: number) => string; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r[1]), 1);
  return (
    <ul className="bar-list">
      {rows.map(([label, value]) => (
        <li key={label}>
          <div className="bar-list__row"><span>{label}</span><strong>{format(value)}</strong></div>
          <div className="bar" role="img" aria-label={`${label}: ${format(value)}`}><i style={{ width: `${Math.min(100, (value / top) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
