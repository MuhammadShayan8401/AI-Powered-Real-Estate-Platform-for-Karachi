<<<<<<< HEAD
"use client";
import { motion } from "framer-motion";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import type { ReactNode } from "react";
import { DEMO_NOTICE } from "@/data/site";

type Tone = "demo" | "error" | "success";
export function Notice({ tone = "demo", children }: { tone?: Tone; children?: ReactNode }) {
<<<<<<< HEAD
  return <motion.div className={`notice notice--${tone}`} role={tone === "error" ? "alert" : "note"} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>{children ?? DEMO_NOTICE}</motion.div>;
=======
  return <div className={`notice notice--${tone}`} role={tone === "error" ? "alert" : "note"}>{children ?? DEMO_NOTICE}</div>;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
