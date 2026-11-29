import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "آشیانہ — AI Property Valuation · Karachi", template: "%s | آشیانہ" },
  description: "Check asking prices, score locations, compare areas and explore the outlook for Karachi property. Sample-data frontend demo.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><a className="skip" href="#main">Skip to content</a>{children}</body>
    </html>
  );
}
