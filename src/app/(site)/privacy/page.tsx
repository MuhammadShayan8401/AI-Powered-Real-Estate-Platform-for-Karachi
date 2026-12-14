import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose, ProseSection } from "@/features/info/Prose";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (<>
    <PageHeader eyebrow="Legal" title={<>Privacy <em>policy</em></>} intro="Last updated December 2026." />
    <Prose>
      <ProseSection title="What we collect">
        <ul>
          <li>Your name and email. Passwords are stored only as a hash.</li>
          <li>Listings and photos you post, and the items you save.</li>
          <li>Inputs to the tools and messages to the assistant.</li>
        </ul>
      </ProseSection>
      <ProseSection title="How we use it">
        <p>To run your account, show your listings, produce your results and keep the platform moderated. We do not sell your data or show ads.</p>
      </ProseSection>
      <ProseSection title="Third parties">
        <p>Property coordinates are sent to OpenStreetMap to show maps and nearby facilities. A language-model provider may receive chat text once connected, so avoid sensitive details in chat.</p>
      </ProseSection>
      <ProseSection title="Your data">
        <p>Listing contact details you choose are visible on that listing. You can delete your listings, or ask the project team at SSUET to delete your account. See the <Link href="/terms">Terms</Link>.</p>
      </ProseSection>
    </Prose>
  </>);
}
