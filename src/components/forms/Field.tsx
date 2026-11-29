import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface Shell { label: string; hint?: string; error?: string }
export function Field({ label, hint, error, children }: Shell & { children: ReactNode }) {
  return <label className="field"><span className="field__label">{label}</span>{children}{hint && !error && <span className="field__hint">{hint}</span>}{error && <span className="field__error" role="alert">{error}</span>}</label>;
}
export function Input({ label, hint, error, ...p }: Shell & InputHTMLAttributes<HTMLInputElement>) {
  return <Field label={label} hint={hint} error={error}><input className="control" aria-invalid={!!error} {...p} /></Field>;
}
export function Select({ label, hint, error, options, ...p }: Shell & SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[] }) {
  return <Field label={label} hint={hint} error={error}><select className="control" {...p}>{options.map((o) => <option key={o}>{o}</option>)}</select></Field>;
}
export function ChipGroup({ label, options, value, onToggle }: { label: string; options: readonly string[]; value: readonly string[]; onToggle: (o: string) => void }) {
  return (
    <fieldset className="chip-group"><legend className="field__label">{label}</legend>
      <div className="chips">{options.map((o) => <button type="button" key={o} className={`chip ${value.includes(o) ? "is-on" : ""}`} aria-pressed={value.includes(o)} onClick={() => onToggle(o)}>{o}</button>)}</div>
    </fieldset>
  );
}

export function TextArea({ label, hint, error, ...p }: Shell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Field label={label} hint={hint} error={error}><textarea className="control control--area" aria-invalid={!!error} {...p} /></Field>;
}
