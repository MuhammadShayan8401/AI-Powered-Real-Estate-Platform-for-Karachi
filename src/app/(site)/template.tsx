"use client";
import { motion } from "framer-motion";

/** A template (unlike a layout) is re-created on each navigation, so each page eases in. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>{children}</motion.div>;
}
