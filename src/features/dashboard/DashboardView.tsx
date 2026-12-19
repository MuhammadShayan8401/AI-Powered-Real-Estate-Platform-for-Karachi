"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { UserProfile } from "@/types";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useProperties } from "@/hooks/useProperties";
import { MyPropertiesView } from "@/features/seller/MyPropertiesView";
import { KEYS } from "@/lib/storage";
import { isEmail } from "@/lib/format";
import { useHistory } from "@/hooks/useHistory";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { StatCard } from "@/components/cards/StatCard";
import { Input } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { API_ENABLED, api } from "@/lib/api";
import { CardStack } from "@/components/motion/CardStack";
import { confetti } from "@/lib/confetti";
import { formatMoney } from "@/lib/format";

type Tab = "Overview" | "My Properties" | "Saved" | "History" | "Notifications" | "Settings";
const GUEST: UserProfile = { name: "Demo User", email: "demo@example.com", role: "User" };
const NOTICES: Record<string, string> = { submitted: "Your listing was submitted and is now Pending Approval. It will appear in search after an admin approves it.", draft: "Draft saved, and you can finish and submit it from My Properties." };
const NOTIFICATIONS = ["Sample: a saved property was updated.", "Sample: your price check was completed.", "Welcome! Explore the tools from the navigation bar."];

export function DashboardView({ initialTab, notice }: { initialTab?: string; notice?: string }) {
  const { user: session, logout } = useCurrentUser();
  const { properties } = useProperties();
  const TABS: Tab[] = ["Overview", "My Properties", "Saved", "History", "Notifications", "Settings"];
  const [chosen, setTab] = useState<Tab | null>(initialTab === "my-properties" ? "My Properties" : null);
  const tab: Tab = chosen && TABS.includes(chosen) ? chosen : "Overview";
  const [user, setUser] = useLocalStorage<UserProfile>(KEYS.user, GUEST);
  const [viewed] = useLocalStorage<(number | string)[]>(KEYS.viewed, []);
  const { saved } = useSavedProperties();
  const { history, clear } = useHistory();
  const [draft, setDraft] = useState<UserProfile | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const form = draft ?? user;
  const recent = (Array.isArray(viewed) ? viewed : []).map((id) => properties.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p).slice(0, 3);
  const savedList = properties.filter((p) => saved.includes(p.id));

  useEffect(() => { if (notice === "submitted") confetti(); }, [notice]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { setMsg({ tone: "error", text: "Enter your name." }); return; }
    if (!isEmail(form.email)) { setMsg({ tone: "error", text: "Enter a valid email address." }); return; }
    setUser(form); setDraft(null);
    if (API_ENABLED) { void api("/api/users/me", { method: "PATCH", body: { name: form.name.trim(), phone: form.phone ?? "" }, who: "user" }).then(() => setMsg({ tone: "success", text: "Settings saved to your account." })).catch(() => setMsg({ tone: "error", text: "Could not save to the server. Try again." })); return; }
    setMsg({ tone: "success", text: "Settings saved in this browser." });
  };

  return (
    <section className="section section--top"><div className="wrap">
      {!API_ENABLED && <Notice>Demo account, stored in this browser.</Notice>}
      {notice && NOTICES[notice] && <Notice tone="success">{NOTICES[notice]}</Notice>}
      <div className="profile"><span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span><div><strong>{user.name}</strong><div className="muted">{user.email}</div></div>{session && <div className="profile__actions"><Button variant="accent" small href="/post-property">Post an Ad</Button><Button variant="outline" small onClick={logout}>Log out</Button></div>}</div>
      <div className="chips" role="tablist" aria-label="Dashboard sections">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`chip ${tab === t ? "is-on" : ""}`} onClick={() => setTab(t)}>{t}</button>)}</div>

      {tab === "Overview" && <>
        <div className="grid grid--stats-sm">
          <StatCard label="Saved properties" value={savedList.length} /><StatCard label="Price checks" value={history.filter((h) => h.kind === "Price check").length} />
          <StatCard label="Investment runs" value={history.filter((h) => h.kind === "Investment").length} /><StatCard label="Properties viewed" value={viewed.length} />
        </div>
        {savedList.length > 0 && (
          <div className="shortlist">
            <CardStack href="/saved-properties" label={`Open your ${savedList.length} saved properties`} items={savedList.map((p) => ({ id: p.id, title: p.title, sub: `${p.area}, ${formatMoney(p.price)}${p.mode === "Rent" ? "/mo" : ""}`, image: p.image }))} />
            <div><h2 className="h3">Your shortlist</h2><p>{savedList.length} saved {savedList.length === 1 ? "property" : "properties"}. Pick up to three to compare side by side.</p><Button variant="outline" small href="/saved-properties">Open saved</Button></div>
          </div>
        )}
        <h2 className="h3">Recently viewed</h2>
        {recent.length ? <div className="grid grid--cards">{recent.map((p, i) => <PropertyCard key={p.id} priority={i < 2} property={p} />)}</div> : <div className="card empty"><p>No properties viewed yet. <Link href="/search">Browse listings</Link></p></div>}
      </>}
      {tab === "My Properties" && <MyPropertiesView />}
      {tab === "Saved" && (savedList.length ? <div className="grid grid--cards">{savedList.map((p, i) => <PropertyCard key={p.id} priority={i < 2} property={p} />)}</div> : <div className="card empty"><p>Nothing saved yet. <Link href="/search">Browse listings</Link></p></div>)}
      {tab === "History" && (history.length ? <div className="card table-card"><div className="table-scroll"><table><thead><tr><th scope="col">Tool</th><th scope="col">Input</th><th scope="col">Result</th><th scope="col">When</th></tr></thead>
        <tbody>{history.map((h) => <tr key={h.id}><td>{h.kind}</td><td>{h.summary}</td><td>{h.result}</td><td>{new Date(h.at).toLocaleString("en-PK")}</td></tr>)}</tbody></table></div><Button variant="outline" small onClick={clear}>Clear history</Button></div>
        : <div className="card empty"><p>No history yet, so run a <Link href="/price-check">price check</Link> or an <Link href="/investment">investment analysis</Link>.</p></div>)}
      {tab === "Notifications" && <div className="card"><ul className="plain-list">{NOTIFICATIONS.map((n) => <li key={n}>{n}</li>)}</ul></div>}
      {tab === "Settings" && <form className="card form-card form-card--narrow" onSubmit={save} noValidate>
        <Input label="Name" value={form.name} onChange={(e) => setDraft({ ...form, name: e.target.value })} />
        <Input label="Email" type="email" readOnly={API_ENABLED} hint={API_ENABLED ? "Your login email cannot be changed here." : undefined} value={form.email} onChange={(e) => setDraft({ ...form, email: e.target.value })} />
        <Input label="Phone (used when you post ads)" type="tel" value={form.phone ?? ""} onChange={(e) => setDraft({ ...form, phone: e.target.value })} />
        <Button variant="accent">Save settings</Button>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      </form>}
    </div></section>
  );
}
