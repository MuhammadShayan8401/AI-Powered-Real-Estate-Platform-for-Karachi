"use client";
import type { InputHTMLAttributes, ReactNode } from "react";
import { useShake } from "@/hooks/useShake";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { children: ReactNode; error?: string; attempt?: number };

/** Checkbox whose tick draws itself. The real input stays in place (invisible), so keyboard, labels and screen readers work as normal. */
export function Checkbox({ children, error, attempt, className = "", ...p }: Props) {
  const ref = useShake<HTMLLabelElement>(error, attempt);
  return (
    <>
      <label ref={ref} className={`check ${className}`}>
        <input type="checkbox" {...p} />
        <span className="check__box" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-7" /></svg></span>
        <span>{children}</span>
      </label>
      {error && <span className="field__error" role="alert">{error}</span>}
    </>
  );
}
