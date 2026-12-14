import type { Metadata, Viewport } from "next";
<<<<<<< HEAD
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";

export const metadata: Metadata = {
  title: { default: "آشیانہ — Property Valuation · Karachi", template: "%s | آشیانہ" },
=======
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "آشیانہ — AI Property Valuation · Karachi", template: "%s | آشیانہ" },
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  description: "Check asking prices, score locations, compare areas and explore the outlook for Karachi property. Sample-data frontend demo.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
<<<<<<< HEAD
      <body><a className="skip" href="#main">Skip to content</a><MotionProvider>{children}</MotionProvider></body>
=======
      <body><a className="skip" href="#main">Skip to content</a>{children}</body>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
    </html>
  );
}
