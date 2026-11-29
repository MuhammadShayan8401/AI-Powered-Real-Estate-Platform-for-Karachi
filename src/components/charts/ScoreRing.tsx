export function ScoreRing({ value, label, size = 130 }: { value: number; label?: string; size?: number }) {
  return (
    <div className="score-ring" style={{ width: size }}>
      <div className="score-ring__dial" style={{ width: size, height: size, ["--v" as string]: value * 10 }} role="img" aria-label={`${label ?? "Score"}: ${value.toFixed(1)} out of 10`}>
        <span style={{ fontSize: size * 0.27 }}>{value.toFixed(1)}</span>
      </div>
      {label && <div className="score-ring__label">{label}</div>}
    </div>
  );
}
