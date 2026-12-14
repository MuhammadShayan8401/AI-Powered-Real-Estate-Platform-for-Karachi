"use client";

/**
 * Last-resort boundary: replaces the whole root layout, so it cannot rely on the site's stylesheet
 * and carries its own minimal inline styles in the site's cream and terracotta colours.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#faf7f2", color: "#24201d", fontFamily: "Georgia, 'Times New Roman', serif", padding: 24 }}>
        <main style={{ maxWidth: 520, textAlign: "center" }}>
          <h1 style={{ fontWeight: 400, fontSize: 36, margin: "0 0 12px" }}>Something went wrong</h1>
          <p style={{ color: "#6b5142", lineHeight: 1.6, margin: "0 0 24px", fontFamily: "system-ui, sans-serif" }}>An unexpected error stopped the application from loading. Please try again.</p>
          <button onClick={reset} style={{ background: "#a95e3d", color: "#fff", border: 0, borderRadius: 99, padding: "12px 28px", fontSize: 16, cursor: "pointer", fontFamily: "system-ui, sans-serif" }}>Try again</button>
          {error.digest && <p style={{ color: "#6b5142", fontSize: 13, marginTop: 20, fontFamily: "system-ui, sans-serif" }}>Reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
