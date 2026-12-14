"use client";
import Link from "next/link";
import { useState } from "react";
import { ADMIN_USERS, ADMIN_VALUATIONS, DATA_QUALITY, LISTING_SOURCES, MONTHLY_VALUATIONS } from "@/data/admin";
import { PROPERTIES } from "@/data/properties";
import { formatMoney } from "@/lib/format";
import { Wordmark } from "@/components/brand/Logo";
import { StatCard } from "@/components/cards/StatCard";
import { BarList } from "@/components/charts/BarList";
import { LineChart } from "@/components/charts/LineChart";
import { Notice } from "@/components/ui/Notice";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAdminSession } from "@/hooks/useAdminSession";
import { useListings } from "@/hooks/useListings";
import { useAdminApi } from "@/hooks/useAdminApi";
import { API_ENABLED } from "@/lib/api";
import { ListingModeration } from "./ListingModeration";
import { Tag } from "@/components/ui/Tag";

const SECTIONS = ["Overview", "Users", "Listings", "Valuations", "Reports", "Data quality"] as const;
type Section = (typeof SECTIONS)[number];

export function AdminView() {
  const router = useRouter();
  const { admin, ready } = useAdminSession();
  useEffect(() => { if (ready && !admin) router.replace("/admin/login"); }, [ready, admin, router]);
  if (!ready || !admin) return <div className="gate-page"><div className="card empty" aria-busy="true">{ready ? "Redirecting to admin sign in…" : "Loading…"}</div></div>;
  return <AdminPanel />;
}

function AdminPanel() {
  const router = useRouter();
  const { admin: user, logout: endSession } = useAdminSession();
  const logout = () => { endSession(); router.replace("/admin/login"); };
  const { listings: sellerListings } = useListings("admin");
  const adm = useAdminApi();
  const [adminMsg, setAdminMsg] = useState("");
  const [listingView, setListingView] = useState<"seller" | "sample">("seller");
  const [section, setSection] = useState<Section>("Overview");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [removed, setRemoved] = useState<(number | string)[]>([]);
  const users = ADMIN_USERS.filter((u) => (status === "All" || u.status === status) && `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  const listings = PROPERTIES.filter((p) => !removed.includes(p.id) && `${p.title} ${p.area}`.toLowerCase().includes(q.toLowerCase()));
  const pick = (s: Section) => { setSection(s); setQ(""); setStatus("All"); };
  const search = <input className="control control--pill" aria-label="Search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />;
  return (
    <div className="admin">
      <aside className="admin__side">
        <Wordmark height={40} plate />
        <nav aria-label="Admin sections">{SECTIONS.map((s) => <button key={s} className={section === s ? "is-on" : ""} aria-current={section === s ? "page" : undefined} onClick={() => pick(s)}>{s}</button>)}</nav>
        <div className="admin__me"><strong>{user?.name ?? "Demo Admin"}</strong><Link href="/">← Back to site</Link><button className="link-btn link-btn--light" onClick={logout}>Log out</button></div>
      </aside>
      <main className="admin__main">
        <h1>{section}</h1>
        {API_ENABLED ? <Notice>Connected to the live API. Users, listings and moderation are real; valuation, report and data-quality panels stay sample data until the AI sprints.</Notice> : <Notice>Demo admin with sample records. No backend is connected, so changes are not saved.</Notice>}
        {API_ENABLED && adm.error && <Notice tone="error">{adm.error}</Notice>}
        {adminMsg && <Notice tone="error">{adminMsg}</Notice>}
        {section === "Overview" && <>
          <div className="grid grid--stats-sm"><StatCard label="Users" value={API_ENABLED ? adm.stats?.users ?? 0 : ADMIN_USERS.length} /><StatCard label="Sample listings" value={API_ENABLED ? adm.stats?.sampleProperties ?? 0 : PROPERTIES.length} /><StatCard label="Seller listings" value={sellerListings.length} /><StatCard label="Pending approval" value={sellerListings.filter((l) => l.status === "Pending Approval").length} /><StatCard label="Valuations run" value={128} note="sample" /><StatCard label="Data issues" value={7} note="sample" /></div>
          <div className="grid grid--two">
            <div className="card"><h3 className="h3">Valuations per month (sample)</h3><LineChart labels={MONTHLY_VALUATIONS.labels} series={[{ name: "Valuations", values: MONTHLY_VALUATIONS.values, color: "var(--terracotta)" }]} format={(v) => String(Math.round(v))} /></div>
            <div className="card"><h3 className="h3">Listing sources (sample)</h3><BarList rows={LISTING_SOURCES.map((s) => [s.label, s.value])} format={(v) => `${v}%`} max={100} /></div>
          </div></>}
        {section === "Users" && API_ENABLED && <div className="card table-card"><div className="table-scroll"><table><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>{adm.users.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td><Tag tone={u.isActive ? "good" : "bad"}>{u.isActive ? "Active" : "Suspended"}</Tag></td><td><button className="btn btn--outline btn--sm" onClick={async () => setAdminMsg(await adm.setActive(u.id, !u.isActive))}>{u.isActive ? "Suspend" : "Reactivate"}</button></td></tr>)}</tbody></table></div></div>}
        {section === "Users" && !API_ENABLED && <div className="card table-card"><div className="toolbar">{search}<div className="chips">{["All", "Active", "Pending", "Suspended"].map((s) => <button key={s} className={`chip ${status === s ? "is-on" : ""}`} onClick={() => setStatus(s)}>{s}</button>)}</div></div>
          <div className="table-scroll"><table><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th></tr></thead><tbody>{users.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td><Tag tone={u.status === "Active" ? "good" : u.status === "Pending" ? "warn" : "bad"}>{u.status}</Tag></td></tr>)}</tbody></table></div></div>}
        {section === "Listings" && <>
          <div className="chips" role="group" aria-label="Listing source"><button className={`chip ${listingView === "seller" ? "is-on" : ""}`} aria-pressed={listingView === "seller"} onClick={() => setListingView("seller")}>Seller submissions</button><button className={`chip ${listingView === "sample" ? "is-on" : ""}`} aria-pressed={listingView === "sample"} onClick={() => setListingView("sample")}>Sample listings</button></div>
          {listingView === "seller" && user && <ListingModeration actor={{ email: user.email, role: "Admin" }} />}
          {listingView === "sample" && API_ENABLED && <div className="card table-card"><div className="toolbar">{search}</div><div className="table-scroll"><table><thead><tr><th scope="col">Title</th><th scope="col">Area</th><th scope="col">Price</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>{adm.all.filter((p) => p.isSample && `${p.title} ${p.area}`.toLowerCase().includes(q.toLowerCase())).map((p) => <tr key={p.id}><td>{p.title}</td><td>{p.area}</td><td>{formatMoney(p.price)}{p.mode === "Rent" ? "/mo" : ""}</td><td>{p.status}</td><td><button className="btn btn--outline btn--sm" onClick={async () => setAdminMsg(await adm.removeProperty(p.id))}>Remove</button></td></tr>)}</tbody></table></div></div>}
          {listingView === "sample" && !API_ENABLED && <div className="card table-card"><div className="toolbar">{search}</div>
          <div className="table-scroll"><table><thead><tr><th scope="col">Title</th><th scope="col">Area</th><th scope="col">Price</th><th scope="col">Mode</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>{listings.map((p) => <tr key={p.id}><td>{p.title}</td><td>{p.area}</td><td>{formatMoney(p.price)}</td><td>{p.mode}</td><td><button className="btn btn--outline btn--sm" onClick={() => setRemoved((r) => [...r, p.id])}>Remove</button></td></tr>)}</tbody></table></div></div>}</>}
        {section === "Valuations" && <div className="card table-card"><div className="table-scroll"><table><thead><tr><th scope="col">Area</th><th scope="col">Type</th><th scope="col">Estimate</th><th scope="col">Verdict</th></tr></thead><tbody>{ADMIN_VALUATIONS.map((r, i) => <tr key={i}><td>{r.area}</td><td>{r.type}</td><td>{r.estimate}</td><td>{r.verdict}</td></tr>)}</tbody></table></div></div>}
        {section === "Reports" && <div className="card"><h3 className="h3">Reports</h3><ul className="plain-list"><li>Monthly valuation summary</li><li>Model accuracy: MAE, RMSE and MAPE against the area-average baseline</li><li>Listing coverage by area</li></ul><p className="muted">Report export needs the backend and is not implemented here.</p></div>}
        {section === "Data quality" && <div className="card"><h3 className="h3">Data quality (sample)</h3><BarList rows={DATA_QUALITY.map((d) => [d.label, d.value])} format={(v) => `${v}%`} max={100} /></div>}
      </main>
    </div>
  );
}
