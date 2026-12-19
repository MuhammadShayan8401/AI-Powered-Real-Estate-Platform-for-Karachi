"use client";
import { motion } from "framer-motion";
import { PopNumber } from "@/components/motion/PopNumber";
import { useTilt } from "@/components/motion/useTilt";

export function StatCard({ label, value, note }: { label: string; value: string | number; note?: string }) {
  const tilt = useTilt(4);
  return <motion.div className="card stat-card" {...tilt}><div className="stat-card__label">{label}</div><div className="stat-card__value"><PopNumber value={value} /></div>{note && <small>{note}</small>}</motion.div>;
}
