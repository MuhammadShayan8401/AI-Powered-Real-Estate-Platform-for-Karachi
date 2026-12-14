"use client";
import { useEffect } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";

/** Shared recovery screen for runtime errors. The raw error message is never shown to visitors, only a reference code if one exists. */
export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (<>
    <PageHeader eyebrow="Something went wrong" title={<>This page <em>hit a problem</em></>} intro="An unexpected error stopped this page from loading. Your data is safe. You can try again or head back." />
    <section className="section section--top">
      <div className="wrap wrap--narrow" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <Button variant="accent" type="button" onClick={reset}>Try again</Button>
        <Button variant="outline" href="/">Back to home</Button>
        <Button variant="outline" href="/search">Search properties</Button>
        {error.digest && <small className="muted">Reference: {error.digest}</small>}
      </div>
    </section>
  </>);
}
