"use client";
import { useRef, useState, type InputHTMLAttributes } from "react";
import { X } from "lucide-react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onValueChange: (v: string) => void; onClear?: () => void; clearLabel?: string };

/** Search-style input. The clear button empties it at once while a ghost copy of the old text blurs away and fades. */
export function ClearableInput({ value, onValueChange, onClear, clearLabel = "Clear", className = "", ...rest }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [ghost, setGhost] = useState<{ text: string; id: number } | null>(null);
  const clear = () => {
    if (!value) return;
    setGhost({ text: value, id: Date.now() });
    onValueChange(""); onClear?.(); input.current?.focus();
  };
  return (
    <span className="clearable">
      <input ref={input} className={`control control--pill clearable__input ${className}`} value={value} onChange={(e) => onValueChange(e.target.value)} {...rest} />
      {ghost && <span key={ghost.id} className="clearable__ghost" aria-hidden="true" onAnimationEnd={() => setGhost(null)}>{ghost.text}</span>}
      {value && <button type="button" className="clearable__btn" aria-label={clearLabel} onClick={clear}><X size={16} /></button>}
    </span>
  );
}
