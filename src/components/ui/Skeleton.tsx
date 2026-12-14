/** Placeholder blocks shown while data loads. They reuse the card, grid and radius styles, so layout does not jump when content arrives. */
export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span className={`skeleton ${className}`} style={style} aria-hidden="true" />;
}

function SkeletonCard({ list }: { list?: boolean }) {
  return (
    <div className={`card property-card skeleton-card ${list ? "property-card--list" : ""}`} aria-hidden="true">
      <Skeleton className="skeleton--image" />
      <div className="skeleton-card__body">
        <Skeleton style={{ width: "42%", height: 26 }} />
        <Skeleton style={{ width: "88%", height: 16 }} />
        <Skeleton style={{ width: "64%", height: 16 }} />
        <Skeleton style={{ width: "50%", height: 28, borderRadius: 99 }} />
      </div>
    </div>
  );
}

export function SkeletonCards({ count = 6, list = false }: { count?: number; list?: boolean }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading properties">
      <span className="sr-only">Loading…</span>
      <div className={`grid ${list ? "grid--list" : "grid--cards"}`}>{Array.from({ length: count }, (_, i) => <SkeletonCard key={i} list={list} />)}</div>
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading listing">
      <span className="sr-only">Loading…</span>
      <div className="card skeleton-detail" aria-hidden="true">
        <Skeleton className="skeleton--hero" />
        <Skeleton style={{ width: "30%", height: 32 }} />
        <Skeleton style={{ width: "80%", height: 16 }} />
        <Skeleton style={{ width: "70%", height: 16 }} />
        <Skeleton style={{ width: "55%", height: 16 }} />
      </div>
    </div>
  );
}
