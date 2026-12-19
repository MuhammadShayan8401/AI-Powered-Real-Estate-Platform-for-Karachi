import type { Metadata, Viewport } from "next";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

export const metadata: Metadata = {
  title: { default: "آشیانہ — Property Valuation in Karachi", template: "%s | آشیانہ" },
  description: "Check asking prices, score locations, compare areas and explore the outlook for Karachi property. Sample-data frontend demo.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><a className="skip" href="#main">Skip to content</a><MotionProvider><ToastProvider>{children}</ToastProvider></MotionProvider></body>
    </html>
  );
}
