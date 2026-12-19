"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { DEMO_NOTICE } from "@/data/site";
import { SuccessCheck } from "@/components/motion/SuccessCheck";

type Tone = "demo" | "error" | "success";
/** Success notices draw a tick; error notices shake once as they appear. */
export function Notice({ tone = "demo", children }: { tone?: Tone; children?: ReactNode }) {
  const animate = tone === "error" ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, y: 0 };
  return (
    <motion.div className={`notice notice--${tone}`} role={tone === "error" ? "alert" : "note"} initial={{ opacity: 0, y: -6 }} animate={animate} transition={{ duration: 0.3, x: { duration: 0.42, delay: 0.1 } }}>
      {tone === "success" && <SuccessCheck size={18} />}
      <span>{children ?? DEMO_NOTICE}</span>
    </motion.div>
  );
}
