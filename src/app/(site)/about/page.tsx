import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose, ProseSection } from "@/features/info/Prose";

export const metadata: Metadata = { title: "About & Methodology" };

const TEAM: [string, string][] = [
  ["Abdur Rafay", "Project leader"],
  ["Muhammad Shayan Ahmed", "AI lead"],
  ["Imran Mala", "Backend lead"],
  ["Suhaib", "Database lead"],
];

export default function AboutPage() {
  return (<>
    <PageHeader eyebrow="About" title={<>About &amp; <em>methodology</em></>} intro="Who built Aashiana, what it does today, and how each result is produced." />
    <Prose>
      <ProseSection title="The project">
        <p>Aashiana is a Karachi property platform that goes beyond listings: it checks whether an asking price looks fair, scores a location, compares areas, outlines future value and explains each result in plain language. It is a Final Year Project of the Department of Software Engineering, Sir Syed University of Engineering &amp; Technology, aligned with SDG 9 (Industry, Innovation and Infrastructure) and SDG 11 (Sustainable Cities and Communities).</p>
        <p>It is decision support for buyers, sellers and investors. The final decision always stays with you.</p>
      </ProseSection>
      <ProseSection title="Team">
        <ul>{TEAM.map(([n, r]) => <li key={n}><strong>{n}</strong>, {r}</li>)}</ul>
      </ProseSection>
      <ProseSection title="What works today">
        <ul>
          <li><strong>Search and listings:</strong> filter search, a sentence-style Smart Search, property details, saved properties, and posting or editing your own listing.</li>
          <li><strong>Maps:</strong> interactive OpenStreetMap views with property pins and nearby facilities such as schools, hospitals, parks, markets and mosques.</li>
          <li><strong>Accounts and admin:</strong> sign-up and login with token-based authentication, a user dashboard, and an admin area for listings, users and reports.</li>
          <li><strong>Analysis tools:</strong> listing price check, location score, area comparison, price forecast, investment analysis and future development, running on sample data and transparent rules.</li>
        </ul>
      </ProseSection>
      <ProseSection title="How results are calculated now">
        <ul>
          <li><strong>Price check:</strong> a sample rate for the area is adjusted for property type, size, condition, bedrooms and amenities to give a fair range of roughly 9% either side of the estimate. An asking price below the range is labelled Underpriced, within it Fair price, and above it Overpriced.</li>
          <li><strong>Location score:</strong> a weighted combination of facilities, safety, traffic, pollution and flood risk using sample area profiles. Safety is a Reported Incident Index from public reports, not a guarantee.</li>
          <li><strong>Forecast and investment:</strong> 1, 3 and 5-year scenarios from an assumed annual growth rate, with rental yield and ROI from documented formulas.</li>
        </ul>
        <p>These are illustrative until real data and models are connected, and the pages say so where it matters.</p>
      </ProseSection>
      <ProseSection title="Planned in the next phase">
        <ul>
          <li>An XGBoost / Random Forest price model trained on Karachi listings, evaluated against the area average price per marla with MAE, RMSE and MAPE.</li>
          <li>SHAP explanations showing which factors raised or lowered an estimate.</li>
          <li>Prophet and ARIMA forecasts, a language-model chat assistant, and a future-development predictor from planned roads, Metro/BRT lines and public projects.</li>
        </ul>
      </ProseSection>
      <ProseSection title="Data sources">
        <p>OpenStreetMap for facilities, roads and transport; public property datasets and listings; public CPLC and news reports for reported incidents; and public development announcements. Only public sources are used.</p>
      </ProseSection>
      <ProseSection title="Read next">
        <p><Link href="/terms">Terms of Use</Link> · <Link href="/privacy">Privacy Policy</Link></p>
      </ProseSection>
    </Prose>
  </>);
}
