"use client";
import type { FormEvent } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ClearableInput } from "@/components/forms/ClearableInput";
import { SwapText } from "@/components/motion/SwapText";

// Chosen so each one matches at least one of the sample listings.
export const SEARCH_SUGGESTIONS = [
  "3 bedroom apartment in Gulshan under 3 crore for buying",
  "House for rent in North Nazimabad",
  "Apartments in Clifton above 5 crore",
];

export function SmartSearchBox({ query, setQuery, busy, onSearch, onClear }: { query: string; setQuery: (q: string) => void; busy: boolean; onSearch: (q: string) => void; onClear: () => void }) {
  const submit = (e: FormEvent) => { e.preventDefault(); if (query.trim()) onSearch(query.trim()); };
  return (
    <div className="card smart-search">
      <h2 className="h3 smart-search__title">Describe what you want</h2>
      <form onSubmit={submit} role="search" aria-label="Smart property search">
        <label className="sr-only" htmlFor="smart-query">Describe the property you are looking for</label>
        <div className="smart-search__row">
          <ClearableInput id="smart-query" className="smart-search__input" value={query} onValueChange={setQuery} onClear={onClear} clearLabel="Clear search" placeholder="Describe the property you are looking for..." autoComplete="off" />
          <Button variant="accent" disabled={busy || !query.trim()}><Search size={16} /> <SwapText>{busy ? "Searching…" : "Search"}</SwapText></Button>
        </div>
      </form>
      <div className="smart-search__suggest" aria-label="Example searches">
        <span className="muted">Try:</span>
        {SEARCH_SUGGESTIONS.map((s) => <button key={s} type="button" className="chip" onClick={() => { setQuery(s); onSearch(s); }}>{s}</button>)}
      </div>
    </div>
  );
}
