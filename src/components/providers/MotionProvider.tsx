"use client";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** One place to set motion defaults. "user" turns movement off for visitors who ask their device to reduce motion. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>{children}</MotionConfig>;
}
