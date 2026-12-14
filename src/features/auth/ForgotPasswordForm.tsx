"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { isEmail } from "@/lib/format";
import { requestPasswordReset } from "@/lib/auth";
import { Input } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { AuthShell } from "./AuthShell";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFailure("");
    if (!isEmail(email)) { setError("Enter a valid email address."); return; }
    setError(""); setLoading(true);
    try { const r = await requestPasswordReset(email.trim().toLowerCase()); setSentTo(r.email); }
    catch { setFailure("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="auth__form">
        {sentTo ? <>
          <MailCheck size={36} aria-hidden="true" className="auth__icon" />
          <h1>Check your <em>inbox</em></h1>
          <Notice tone="success">Demo: no email was sent to <strong>{sentTo}</strong>.</Notice>
          <p className="muted">A real service would send a time-limited link.</p>
          <Button variant="accent" href="/reset-password">Continue to reset page (demo)</Button>
          <Button variant="outline" href="/login">Back to login</Button>
        </> : <form className="auth__form auth__form--inner" onSubmit={submit} noValidate>
          <h1>Forgot your <em>password?</em></h1>
          <p className="lead">Enter your email to get a reset link.</p>
          <Input label="Email" type="email" value={email} autoComplete="email" onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} />
          {failure && <Notice tone="error">{failure}</Notice>}
          <Button variant="accent" full disabled={loading}>{loading ? "Sending…" : "Send Reset Instructions"}</Button>
          <Notice>Demo only: no email is sent.</Notice>
          <Link className="link-btn" href="/login">Back to Login</Link>
        </form>}
      </div>
    </AuthShell>
  );
}
