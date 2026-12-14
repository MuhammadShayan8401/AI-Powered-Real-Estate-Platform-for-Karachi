"use client";
import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Opens the browser print dialog; choosing "Save as PDF" there downloads the report. The print stylesheet hides navigation and controls. */
export function PrintButton({ label = "Download report (PDF)" }: { label?: string }) {
  const [stamp, setStamp] = useState("");
  useEffect(() => { setStamp(new Date().toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })); }, []);
  return (<>
    <Button variant="outline" small type="button" title="Opens the print dialog. Choose Save as PDF to download." onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> {label}</Button>
    <p className="print-only muted">Aashiana report{stamp ? `, ${stamp}` : ""}. Figures come from sample data and simple rules. This is decision support only, not a formal valuation or financial advice.</p>
  </>);
}
