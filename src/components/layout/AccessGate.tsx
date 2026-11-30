"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/brand/Logo";
import { loginUrl, signupUrl } from "@/lib/auth";
import type { Role } from "@/types";

/**
 * Demo access check (frontend only, NOT real security: a backend must enforce authorisation later).
 * Logged-out visitors are redirected to Login with their destination preserved; wrong roles see an explanation.
 */
export function AccessGate({ roles, nextPath, what, bare = false, redirect = true, children }: { roles?: Role[]; nextPath: string; what: string; bare?: boolean; redirect?: boolean; children: ReactNode }) {
  const router = useRouter();
  const { user, ready, logout } = useCurrentUser();
  useEffect(() => { if (redirect && ready && !user) router.replace(loginUrl(nextPath)); }, [redirect, ready, user, router, nextPath]);
  const frame = (body: ReactNode) => bare
    ? <div className="gate-page"><Wordmark height={56} />{body}</div>
    : <section className="section section--top"><div className="wrap wrap--narrow">{body}</div></section>;
  if (!ready || (redirect && !user)) return frame(<div className="card empty" aria-busy="true">{ready ? "Redirecting to login…" : "Loading…"}</div>);
  if (!user) return frame(
    <div className="card empty"><h2 className="h3">Log in to continue</h2><p>{what} This is a demo login with no real password.</p>
      <div className="button-row"><Button variant="accent" href={loginUrl(nextPath)}>Log in</Button><Button variant="outline" href={signupUrl(nextPath)}>Sign up</Button></div></div>);
  if (roles && !roles.includes(user.role)) return frame(
    <div className="card empty"><h2 className="h3">This area is for {roles.join(" / ")} accounts</h2><p>{what} You are logged in as <strong>{user.email}</strong>.</p>
      <div className="button-row"><Button variant="accent" onClick={logout}>Log out to switch account</Button><Button variant="outline" href="/">Back to site</Button></div></div>);
  return <>{children}</>;
}
