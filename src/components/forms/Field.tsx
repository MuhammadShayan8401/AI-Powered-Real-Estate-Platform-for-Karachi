"use client";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { useShake } from "@/hooks/useShake";

/** `attempt`: bump it on every failed submit so the field shakes again even when the message is unchanged. */
interface Shell { label: string; hint?: string; error?: string; attempt?: number }
export function Field({ label, hint, error, attempt, children }: Shell & { children: ReactNode }) {
  const ref = useShake<HTMLLabelElement>(error, attempt);
  return <label ref={ref} className="field"><span className="field__label">{label}</span>{children}{hint && !error && <span className="field__hint">{hint}</span>}{error && <span className="field__error" role="alert">{error}</span>}</label>;
}
export function Input({ label, hint, error, attempt, ...p }: Shell & InputHTMLAttributes<HTMLInputElement>) {
  return <Field label={label} hint={hint} error={error} attempt={attempt}><input className="control" aria-invalid={!!error} {...p} /></Field>;
}
export function Select({ label, hint, error, attempt, options, ...p }: Shell & SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[] }) {
  return <Field label={label} hint={hint} error={error} attempt={attempt}><select className="control" {...p}>{options.map((o) => <option key={o}>{o}</option>)}</select></Field>;
}
export function ChipGroup({ label, options, value, onToggle }: { label: string; options: readonly string[]; value: readonly string[]; onToggle: (o: string) => void }) {
  return (
    <fieldset className="chip-group"><legend className="field__label">{label}</legend>
      <div className="chips">{options.map((o) => <button type="button" key={o} className={`chip ${value.includes(o) ? "is-on" : ""}`} aria-pressed={value.includes(o)} onClick={() => onToggle(o)}>{o}</button>)}</div>
    </fieldset>
  );
}

export function TextArea({ label, hint, error, attempt, ...p }: Shell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Field label={label} hint={hint} error={error} attempt={attempt}><textarea className="control control--area" aria-invalid={!!error} {...p} /></Field>;
}
