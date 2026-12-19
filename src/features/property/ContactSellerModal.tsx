"use client";
import { useState, type FormEvent } from "react";
import type { Property } from "@/types";
import { isEmail } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import { Input, TextArea } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

/** Demo only: shows the seller's contact details and a practice enquiry form. No message is ever sent. */
export function ContactSellerModal({ property: p, open, onClose }: { property: Property; open: boolean; onClose: () => void }) {
  const [v, setV] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [done, setDone] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (v.name.trim().length < 2) err.name = "Enter your name.";
    if (!isEmail(v.email)) err.email = "Enter a valid email address.";
    if (v.message.trim().length < 10) err.message = "Write a short message (at least 10 characters).";
    setErrors(err); setDone(Object.keys(err).length === 0); setAttempt((n) => n + 1);
  };
  const close = () => { setDone(false); setErrors({}); onClose(); };
  return (
    <Modal open={open} title="Contact seller" onClose={close}>
      <Notice>Demo: no message is sent. Use the details below.</Notice>
      <dl className="spec-list"><div><dt>Seller</dt><dd>{p.seller?.name}</dd></div><div><dt>Phone</dt><dd>{p.seller?.phone}</dd></div><div><dt>Email</dt><dd>{p.seller?.email}</dd></div></dl>
      {done ? <Notice tone="success">Demo: nothing was sent.</Notice> : (
        <form className="form-card" onSubmit={submit} noValidate>
          <Input label="Your name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={errors.name} attempt={attempt} />
          <Input label="Your email" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} error={errors.email} attempt={attempt} />
          <TextArea label="Message" value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} error={errors.message} attempt={attempt} rows={4} />
          <Button variant="accent">Check enquiry (demo)</Button>
        </form>)}
    </Modal>
  );
}
