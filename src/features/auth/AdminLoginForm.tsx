"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { isEmail } from "@/lib/format";
import { loginAdmin, loginAdminApi } from "@/lib/adminSession";
import { API_ENABLED } from "@/lib/api";
import { useAdminSession } from "@/hooks/useAdminSession";
import { Field } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { AuthShell } from "./AuthShell";

/** Dedicated administrator sign-in (frontend demo). Only the exact admin credentials create an admin session. */
export function AdminLoginForm() {
  const router = useRouter();
  const { admin, ready } = useAdminSession();
  const [v, setV] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [failure, setFailure] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => { if (ready && admin && !done) router.replace("/admin"); }, [ready, admin, done, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFailure("");
    const err: typeof errors = {};
    if (!isEmail(v.email)) err.email = "Enter a valid email address.";
    if (!v.password) err.password = "Enter your password.";
    setErrors(err);
    if (Object.keys(err).length) return;
    if (API_ENABLED) {
      const r = await loginAdminApi(v.email, v.password);
      if (!r.ok) { setFailure(r.error); return; }
      setDone(true); router.push("/admin"); return;
    }
    if (!loginAdmin(v.email, v.password)) { setFailure("Incorrect administrator email or password."); return; }
    setDone(true); router.push("/admin");
  };

  return (
    <AuthShell>
      <form className="auth__form" onSubmit={submit} noValidate>
        <h1>Administrator <em>sign in</em></h1>
        <p className="lead">Restricted area for reviewing and approving property listings.</p>
        <Field label="Admin email" error={errors.email}><input className="control" type="email" value={v.email} autoComplete="username" onChange={(e) => { setV({ ...v, email: e.target.value }); setErrors({ ...errors, email: undefined }); }} /></Field>
        <Field label="Password" error={errors.password}>
          <span className="password"><input className="control" type={show ? "text" : "password"} value={v.password} autoComplete="current-password" onChange={(e) => { setV({ ...v, password: e.target.value }); setErrors({ ...errors, password: undefined }); }} />
            <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>
        </Field>
        {failure && <Notice tone="error">{failure}</Notice>}
        <Button variant="accent" full>Sign in</Button>
        {!API_ENABLED && <Notice>Frontend-only demonstration. This check runs in your browser and is not production-grade security.</Notice>}
        <Link className="link-btn" href="/">Back to site</Link>
      </form>
    </AuthShell>
  );
}
