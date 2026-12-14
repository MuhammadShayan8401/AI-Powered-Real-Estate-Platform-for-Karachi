"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { resetPassword } from "@/lib/auth";
import { Field } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { AuthShell } from "./AuthShell";

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [failure, setFailure] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFailure("");
    const err: typeof errors = {};
    if (password.length < 8) err.password = "Use at least 8 characters.";
    if (confirm !== password) err.confirm = "Passwords do not match.";
    setErrors(err);
    if (Object.keys(err).length) return;
    setLoading(true);
    try { await resetPassword(password); setDone(true); }
    catch { setFailure("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="auth__form">
        {done ? <>
          <CheckCircle2 size={36} aria-hidden="true" className="auth__icon" />
          <h1>Password <em>updated</em></h1>
          <Notice tone="success">Demo confirmation: no password was changed or stored, because this frontend has no reset service. In a live version your new password would now be active.</Notice>
          <Button variant="accent" href="/login">Back to login</Button>
        </> : <form className="auth__form auth__form--inner" onSubmit={submit} noValidate>
          <h1>Set a new <em>password</em></h1>
          <p className="lead">Choose a password with at least 8 characters.</p>
          <Field label="New password" error={errors.password}><input className="control" type="password" value={password} autoComplete="new-password" onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: undefined }); }} /></Field>
          <Field label="Confirm new password" error={errors.confirm}><input className="control" type="password" value={confirm} autoComplete="new-password" onChange={(e) => { setConfirm(e.target.value); setErrors({ ...errors, confirm: undefined }); }} /></Field>
          {failure && <Notice tone="error">{failure}</Notice>}
          <Button variant="accent" full disabled={loading}>{loading ? "Saving…" : "Update password"}</Button>
          <Notice>Demo only: this simulates the step. No reset token is checked and no password is stored.</Notice>
          <Link className="link-btn" href="/login">Back to Login</Link>
        </form>}
      </div>
    </AuthShell>
  );
}
