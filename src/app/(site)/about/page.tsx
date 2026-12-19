import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose, ProseSection } from "@/features/info/Prose";
import { AvatarGroup } from "@/components/motion/AvatarGroup";

export const metadata: Metadata = { title: "About" };

const TEAM: [string, string][] = [
  ["Abdur Rafay", "Project leader"],
  ["Muhammad Shayan Ahmed", "AI lead"],
  ["Imran Mala", "Backend lead"],
  ["Suhaib", "Database lead"],
];

export default function AboutPage() {
  return (<>
    <PageHeader title={<>About Aashiana</>} intro="Who we are and what it does." />
    <Prose>
      <ProseSection title="The project">
        <p>Aashiana checks asking prices, scores locations and outlines future value for Karachi property. It is a Final Year Project of the Department of Software Engineering, SSUET, aligned with SDG 9 and SDG 11.</p>
      </ProseSection>
      <ProseSection title="Team">
        <AvatarGroup label="Project team" people={TEAM.map(([name, role]) => ({ name, role }))} />
        <ul>{TEAM.map(([n, r]) => <li key={n}><strong>{n}</strong>, {r}</li>)}</ul>
      </ProseSection>
      <ProseSection title="Status">
        <ul>
          <li><strong>Today:</strong> listings, search, maps, and analysis tools running on sample data and simple rules.</li>
          <li><strong>Next:</strong> a trained price model, SHAP explanations, forecasting and a language-model assistant.</li>
        </ul>
      </ProseSection>
      <ProseSection title="Data">
        <p>OpenStreetMap, public property datasets and public reports. See the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
      </ProseSection>
    </Prose>
  </>);
}
