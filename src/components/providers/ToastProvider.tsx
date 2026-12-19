"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info, TriangleAlert, X } from "lucide-react";
import { SuccessCheck } from "@/components/motion/SuccessCheck";

type Tone = "success" | "error" | "info";
export interface ToastOptions { tone?: Tone; title: string; text?: string; action?: { label: string; onClick: () => void }; duration?: number }
interface Item extends ToastOptions { id: number }

const ToastContext = createContext<(t: ToastOptions) => void>(() => undefined);
/** `const toast = useToast(); toast({ tone: "success", title: "Saved" })`. Does nothing if no provider is mounted (handy in tests). */
export const useToast = () => useContext(ToastContext);

const ICONS = { success: <SuccessCheck size={20} />, error: <TriangleAlert size={20} />, info: <Info size={20} /> };

function Toast({ item, onClose }: { item: Item; onClose: () => void }) {
  const ms = item.duration ?? 4500, tone = item.tone ?? "info";
  useEffect(() => { const t = setTimeout(onClose, ms); return () => clearTimeout(t); }, [ms, onClose]);
  return (
    <motion.div layout className={`toast toast--${tone}`} role={tone === "error" ? "alert" : "status"}
      initial={{ opacity: 0, y: 28, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14, scale: 0.94, transition: { duration: 0.18 } }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>
      <span className="toast__icon">{ICONS[tone]}</span>
      <div className="toast__body"><strong>{item.title}</strong>{item.text && <span>{item.text}</span>}</div>
      {item.action && <button type="button" className="toast__action" onClick={() => { item.action?.onClick(); onClose(); }}>{item.action.label}</button>}
      <button type="button" className="toast__close" aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button>
      <motion.i className="toast__timer" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: ms / 1000, ease: "linear" }} />
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const next = useRef(0);
  const push = useCallback((t: ToastOptions) => setItems((s) => [...s.slice(-2), { ...t, id: ++next.current }]), []);
  const close = useCallback((id: number) => setItems((s) => s.filter((x) => x.id !== id)), []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toast-region">
        <AnimatePresence initial={false}>{items.map((t) => <Toast key={t.id} item={t} onClose={() => close(t.id)} />)}</AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
