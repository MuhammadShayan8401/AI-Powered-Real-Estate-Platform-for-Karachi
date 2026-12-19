import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (<>
    <Navbar />
    <main id="main">
      <PageHeader title={<>We could not find that page</>} intro="The link may be broken." />
      <section className="section section--top">
        <div className="wrap wrap--narrow" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Button variant="accent" href="/">Back to home</Button>
          <Button variant="outline" href="/search">Search properties</Button>
        </div>
      </section>
    </main>
    <Footer />
  </>);
}
