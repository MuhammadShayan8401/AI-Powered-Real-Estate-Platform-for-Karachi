"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { DEMO_NOTICE } from "@/data/site";

type Tone = "demo" | "error" | "success";
export function Notice({ tone = "demo", children }: { tone?: Tone; children?: ReactNode }) {
  return <motion.div className={`notice notice--${tone}`} role={tone === "error" ? "alert" : "note"} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>{children ?? DEMO_NOTICE}</motion.div>;
}
