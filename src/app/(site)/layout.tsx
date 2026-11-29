import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { IntentHandler } from "@/components/layout/IntentHandler";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (<><Navbar /><main id="main">{children}</main><Footer /><ChatWidget /><Suspense fallback={null}><IntentHandler /></Suspense></>);
}
