"use client";
import { useCountUp } from "@/hooks/useCountUp";
export function StatCounter({ to, label }: { to: number; label: string }) {
  const { value, ref } = useCountUp(to);
  return <div className="stat" ref={ref}><strong>{value}</strong>{label}</div>;
}
