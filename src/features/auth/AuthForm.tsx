"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { isEmail } from "@/lib/format";
import { safeNext } from "@/lib/auth";
import { ADMIN_EMAIL, SELLER_EMAIL, isReservedEmail, isSellerLogin } from "@/lib/demoAccounts";
import { KEYS, writeJson } from "@/lib/storage";
import { API_ENABLED, ApiError, api, setToken, type ApiToken } from "@/lib/api";
import { toProfile } from "@/hooks/useCurrentUser";
import { Field } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { AuthShell } from "./AuthShell";

type Mode = "login" | "signup";
type Errors = Partial<Record<"name" | "email" | "password" | "confirm" | "terms", string>>;

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const router = useRouter();
  const signup = mode === "signup";
  const [v, setV] = useState({ name: "", email: "", password: "", confirm: "", terms: false });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const clear = (k: keyof Errors) => setErrors((e) => ({ ...e, [k]: undefined }));
  const query = next ? `?next=${encodeURIComponent(next)}` : "";

  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (signup && v.name.trim().length < 2) err.name = "Enter your full name.";
    if (!isEmail(v.email)) err.email = "Enter a valid email address.";
    if (v.password.length < 8) err.password = "Use at least 8 characters.";
    if (signup && v.confirm !== v.password) err.confirm = "Passwords do not match.";
    if (signup && !v.terms) err.terms = "Please accept the Terms and Privacy Policy.";
    const email = v.email.trim().toLowerCase();
    if (!err.email && signup && isReservedEmail(email)) err.email = "This email is reserved for a demo account. Please use another address.";
    setErrors(err); setMessage(null);
    if (Object.keys(err).length) return;
    if (API_ENABLED) {
      setBusy(true);
      try {
        const res = await api<ApiToken>(signup ? "/api/auth/register" : "/api/auth/login", { method: "POST", body: signup ? { name: v.name.trim(), email, password: v.password } : { email, password: v.password } });
        setToken("user", res.accessToken, res.refreshToken); writeJson(KEYS.user, toProfile(res.user));
        setMessage({ tone: "success", text: signup ? "Account created. Redirecting…" : "Logged in. Redirecting…" });
        setTimeout(() => router.push(safeNext(next, "/dashboard")), 500);
      } catch (x) { setMessage({ tone: "error", text: x instanceof ApiError ? x.message : "Could not reach the server." }); setBusy(false); }
      return;
    }
    // Reserved demo accounts need their exact password; the admin account can only be used on the Admin login page.
    if (!signup && email === ADMIN_EMAIL) { setMessage({ tone: "error", text: "That is not a normal user account. Administrators sign in on the separate admin page." }); return; }
    if (!signup && email === SELLER_EMAIL && !isSellerLogin(email, v.password)) { setMessage({ tone: "error", text: "Incorrect email or password." }); return; }
    // Demo session only: the password is never stored or sent. Every account is one normal type (Admin is a separate session).
    writeJson(KEYS.user, { name: signup ? v.name.trim() : email === SELLER_EMAIL ? "Demo Seller" : "Demo User", email, role: "User" });
    setMessage({ tone: "success", text: signup ? "Account created (demo). Redirecting…" : "Logged in (demo). Redirecting…" });
    setTimeout(() => router.push(safeNext(next, "/dashboard")), 700);
  };

  return (
    <AuthShell>
      <form className="auth__form" onSubmit={submit} noValidate>
        <h1>{signup ? <>Create your <em>account</em></> : <>Welcome <em>back</em></>}</h1>
        {signup && <Field label="Full name" error={errors.name}><input className="control" value={v.name} autoComplete="name" onChange={(e) => { setV({ ...v, name: e.target.value }); clear("name"); }} /></Field>}
        <Field label="Email" error={errors.email}><input className="control" type="email" value={v.email} autoComplete="email" onChange={(e) => { setV({ ...v, email: e.target.value }); clear("email"); }} /></Field>
        <Field label="Password" error={errors.password}>
          <span className="password"><input className="control" type={show ? "text" : "password"} value={v.password} autoComplete={signup ? "new-password" : "current-password"} onChange={(e) => { setV({ ...v, password: e.target.value }); clear("password"); }} />
            <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>
        </Field>
        {signup && <>
          <Field label="Confirm password" error={errors.confirm}><input className="control" type="password" value={v.confirm} autoComplete="new-password" onChange={(e) => { setV({ ...v, confirm: e.target.value }); clear("confirm"); }} /></Field>
<<<<<<< HEAD
          <label className="check"><input type="checkbox" checked={v.terms} onChange={(e) => { setV({ ...v, terms: e.target.checked }); clear("terms"); }} /> I accept the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</label>
=======
          <label className="check"><input type="checkbox" checked={v.terms} onChange={(e) => { setV({ ...v, terms: e.target.checked }); clear("terms"); }} /> I accept the Terms and Privacy Policy.</label>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
          {errors.terms && <span className="field__error" role="alert">{errors.terms}</span>}
        </>}
        <Button variant="accent" full disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</Button>
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
        {!signup && <Link className="link-btn" href="/forgot-password">Forgot password?</Link>}
        <p className="muted">{signup ? <>Already have an account? <Link href={`/login${query}`}>Log in</Link></> : <>New here? <Link href={`/signup${query}`}>Create an account</Link></>}</p>
<<<<<<< HEAD
        <small className="muted">{API_ENABLED ? "One account lets you browse, save, use the tools and post ads. Your password is sent over HTTPS and stored only as a bcrypt hash." : "Demo only: no backend, and your password is never stored or sent. One account lets you browse, save, use the tools and post ads."}</small>
=======
        <small className="muted">{API_ENABLED ? "One account lets you browse, save, use the AI tools and post ads. Your password is sent over HTTPS and stored only as a bcrypt hash." : "Demo only: no backend, and your password is never stored or sent. One account lets you browse, save, use the AI tools and post ads."}</small>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      </form>
    </AuthShell>
  );
}
