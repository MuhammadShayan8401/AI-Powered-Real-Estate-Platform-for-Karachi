import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose, ProseSection } from "@/features/info/Prose";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (<>
    <PageHeader eyebrow="Legal" title={<>Privacy <em>policy</em></>} intro="Last updated December 2026. A plain-language summary of what Aashiana collects and why." />
    <Prose>
      <ProseSection title="What we collect">
        <ul>
          <li><strong>Account details:</strong> your name and email address. Passwords are stored only as a bcrypt hash and are never shown or sent back.</li>
          <li><strong>Listings you post:</strong> property details, location, contact preference and uploaded photos.</li>
          <li><strong>Your activity:</strong> saved properties and the inputs you enter into the price check, location score, comparison, forecast and investment tools.</li>
          <li><strong>Chat messages</strong> you send to the assistant, used to answer your question.</li>
        </ul>
      </ProseSection>
      <ProseSection title="How we use it">
        <p>To run your account, show your listings and saved properties, produce the results you ask for, and keep the platform secure and moderated. We do not sell your data and we do not show advertising.</p>
      </ProseSection>
      <ProseSection title="Your browser">
        <p>We store a sign-in token and some preferences in your browser so you stay logged in. In demo mode without the backend, your saved items stay in your browser only and your password is never stored or sent.</p>
      </ProseSection>
      <ProseSection title="Third-party services">
        <ul>
          <li><strong>OpenStreetMap:</strong> to show maps and nearby facilities, a property&apos;s coordinates are sent to OpenStreetMap services.</li>
          <li><strong>Language-model provider:</strong> when the assistant is connected to one (planned for Phase 2), the text of your question and the relevant results are sent to it to generate a reply. Do not include sensitive personal information in chat.</li>
        </ul>
      </ProseSection>
      <ProseSection title="What other users see">
        <p>The contact details you choose to attach to a listing are visible to people viewing that listing. Your account email is not shown publicly.</p>
      </ProseSection>
      <ProseSection title="Keeping and deleting data">
        <p>We keep your data while your account exists. You can delete your listings yourself, and you can ask the project team to delete your account and associated data.</p>
      </ProseSection>
      <ProseSection title="Security">
        <p>The service uses HTTPS, hashed passwords and token-based sign-in. No system is perfectly secure, and this is an academic project, so please do not store anything highly sensitive here.</p>
      </ProseSection>
      <ProseSection title="Questions">
        <p>Contact the Aashiana project team through the Department of Software Engineering, SSUET. See also the <Link href="/terms">Terms of Use</Link>.</p>
      </ProseSection>
    </Prose>
  </>);
}
