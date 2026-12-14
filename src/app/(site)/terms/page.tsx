import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose, ProseSection } from "@/features/info/Prose";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (<>
    <PageHeader eyebrow="Legal" title={<>Terms of <em>use</em></>} intro="Last updated December 2026." />
    <Prose>
      <ProseSection title="Decision support only">
        <p>Aashiana is an academic project of SSUET. Results are estimates, not a formal valuation, legal advice or financial advice. Verify any property and price independently.</p>
      </ProseSection>
      <ProseSection title="Your account">
        <p>Give accurate details and keep your password private. Passwords need at least 8 characters. We may suspend accounts that break these terms.</p>
      </ProseSection>
      <ProseSection title="Listings">
        <ul>
          <li>Post only properties you are authorised to advertise, with truthful details.</li>
          <li>Administrators may review, hide or remove listings.</li>
          <li>You keep ownership of your content and allow Aashiana to display it.</li>
        </ul>
      </ProseSection>
      <ProseSection title="Acceptable use">
        <p>No scraping at scale, security probing, malware, impersonation or unsolicited marketing to sellers.</p>
      </ProseSection>
      <ProseSection title="No warranty">
        <p>The service is provided as is. Map data comes from OpenStreetMap contributors and may be incomplete. See the <Link href="/privacy">Privacy Policy</Link>.</p>
      </ProseSection>
    </Prose>
  </>);
}
