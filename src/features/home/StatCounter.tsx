export function StatCounter({ to, label }: { to: number; label: string }) {
  return <div className="stat"><strong>{to}</strong>{label}</div>;
}
