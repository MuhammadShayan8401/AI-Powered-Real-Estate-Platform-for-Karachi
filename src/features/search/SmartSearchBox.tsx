"use client";
import type { FormEvent } from "react";
<<<<<<< HEAD
import { Search, X } from "lucide-react";
=======
import { Search, Sparkles, X } from "lucide-react";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { Button } from "@/components/ui/Button";

// Chosen so each one matches at least one of the sample listings.
export const SEARCH_SUGGESTIONS = [
  "3 bedroom apartment in Gulshan under 3 crore for buying",
  "House for rent in North Nazimabad",
  "Apartments in Clifton above 5 crore",
  "Residential plot in Bahria Town Karachi",
  "2 bedroom apartment for rent in Jauhar under 80,000",
];

export function SmartSearchBox({ query, setQuery, busy, onSearch, onClear }: { query: string; setQuery: (q: string) => void; busy: boolean; onSearch: (q: string) => void; onClear: () => void }) {
  const submit = (e: FormEvent) => { e.preventDefault(); if (query.trim()) onSearch(query.trim()); };
  return (
    <div className="card smart-search">
<<<<<<< HEAD
      <div className="eyebrow">Smart Search</div>
      <h2 className="h3 smart-search__title">Describe what you are looking for in a normal sentence</h2>
      <form onSubmit={submit} role="search" aria-label="Smart property search">
=======
      <div className="eyebrow"><Sparkles size={14} aria-hidden="true" /> AI Smart Search</div>
      <h2 className="h3 smart-search__title">Describe what you are looking for in a normal sentence</h2>
      <form onSubmit={submit} role="search" aria-label="AI smart property search">
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <label className="sr-only" htmlFor="smart-query">Describe the property you are looking for</label>
        <div className="smart-search__row">
          <input id="smart-query" className="control control--pill smart-search__input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Describe the property you are looking for..." autoComplete="off" />
          <Button variant="accent" disabled={busy || !query.trim()}><Search size={16} /> {busy ? "Searching…" : "Search"}</Button>
          {query && <button type="button" className="icon-btn" aria-label="Clear search" onClick={onClear}><X size={18} /></button>}
        </div>
      </form>
      <div className="smart-search__suggest" aria-label="Example searches">
        <span className="muted">Try:</span>
        {SEARCH_SUGGESTIONS.map((s) => <button key={s} type="button" className="chip" onClick={() => { setQuery(s); onSearch(s); }}>{s}</button>)}
      </div>
    </div>
  );
}
