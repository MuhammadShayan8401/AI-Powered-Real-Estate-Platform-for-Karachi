import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose, ProseSection } from "@/features/info/Prose";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (<>
    <PageHeader eyebrow="Legal" title={<>Terms of <em>use</em></>} intro="Last updated December 2026. Please read these before creating an account or posting a listing." />
    <Prose>
      <ProseSection title="About this service">
        <p>Aashiana is a Final Year Project of the Department of Software Engineering, Sir Syed University of Engineering &amp; Technology (SSUET), Karachi. It is an academic project and not a registered brokerage, valuer or financial adviser.</p>
      </ProseSection>
      <ProseSection title="Decision support only">
        <p>Price checks, verdicts, location scores, area comparisons, forecasts and investment figures are estimates meant to help you think through a decision. They are not a formal valuation, legal advice, or financial advice. Always verify a property, its title and its price independently, and speak to a qualified professional before you buy, sell or invest.</p>
        <p>In this version, many figures are calculated from sample area data with transparent rules. See <Link href="/about">About &amp; methodology</Link> for what is live and what is still planned.</p>
      </ProseSection>
      <ProseSection title="Your account">
        <ul>
          <li>Give accurate details and keep your password private. You are responsible for activity on your account.</li>
          <li>Passwords must be at least 8 characters. You can ask for your account to be removed at any time.</li>
          <li>We may suspend accounts that break these terms or misuse the service.</li>
        </ul>
      </ProseSection>
      <ProseSection title="Posting listings">
        <ul>
          <li>Only post properties you own or are authorised to advertise, with truthful price, size, location and photos.</li>
          <li>Do not post duplicate, misleading, offensive or unlawful content, or content you do not have the right to share.</li>
          <li>Listings may be reviewed, edited for clarity, hidden or removed by administrators, for example after a report.</li>
          <li>You keep ownership of what you post and allow Aashiana to display it on the platform.</li>
        </ul>
      </ProseSection>
      <ProseSection title="Acceptable use">
        <p>Do not scrape the service at scale, attempt to break or probe its security, upload malware, impersonate others, or use contact details of sellers for unsolicited marketing.</p>
      </ProseSection>
      <ProseSection title="Third-party data">
        <p>Maps and nearby facilities come from OpenStreetMap contributors and may be incomplete or out of date. Crime-related information, where shown, is a Reported Incident Index based on public reports and is not a guarantee of safety.</p>
      </ProseSection>
      <ProseSection title="No warranty and changes">
        <p>The service is provided as is during development, without guarantees of accuracy or uninterrupted availability. To the extent the law allows, the project team is not liable for losses resulting from reliance on its results. We may update these terms as the project develops; the date above shows the latest version.</p>
      </ProseSection>
      <ProseSection title="Privacy">
        <p>How we handle your information is described in the <Link href="/privacy">Privacy Policy</Link>.</p>
      </ProseSection>
    </Prose>
  </>);
}
