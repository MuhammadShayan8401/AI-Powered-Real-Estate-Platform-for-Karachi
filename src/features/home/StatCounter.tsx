<<<<<<< HEAD
export function StatCounter({ to, label }: { to: number; label: string }) {
  return <div className="stat"><strong>{to}</strong>{label}</div>;
=======
"use client";
import { useCountUp } from "@/hooks/useCountUp";
export function StatCounter({ to, label }: { to: number; label: string }) {
  const { value, ref } = useCountUp(to);
  return <div className="stat" ref={ref}><strong>{value}</strong>{label}</div>;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
