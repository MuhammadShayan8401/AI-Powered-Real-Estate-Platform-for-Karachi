import { describeParsed, explainMatch, type ParsedQuery } from "@/lib/smartSearch";

export function UnderstoodPanel({ parsed, edited }: { parsed: ParsedQuery; edited: boolean }) {
  const rows = describeParsed(parsed);
  return (
    <section className="card understood" aria-labelledby="understood-title" aria-live="polite">
      <h2 id="understood-title" className="h3">Search understood</h2>
      {rows.length > 0 && <dl className="understood__list">{rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>}
      <p className="understood__why">{explainMatch(parsed)}</p>
      {parsed.notes.length > 0 && <ul className="understood__notes" aria-label="Not applied">{parsed.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      {edited && <p className="muted">You have changed the filters manually since this search, so the results follow your edits.</p>}
    </section>
  );
}
