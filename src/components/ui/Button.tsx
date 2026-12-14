"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "dark" | "accent" | "outline" | "light";
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; small?: boolean; href?: string; children: ReactNode; full?: boolean }

const MotionLink = motion.create(Link);
const spring = { type: "spring", stiffness: 520, damping: 32 } as const;

export function Button({ variant = "dark", small, href, children, full, className = "", ...rest }: Props) {
  const cls = `btn btn--${variant} ${small ? "btn--sm" : ""} ${full ? "btn--full" : ""} ${className}`;
  if (href) return <MotionLink href={href} className={cls} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={spring}>{children}</MotionLink>;
  const off = rest.disabled;
  // The DOM-event handler types of a plain button and a motion button differ, so the rest props are passed through untyped.
  return <motion.button className={cls} whileHover={off ? undefined : { y: -2 }} whileTap={off ? undefined : { scale: 0.97 }} transition={spring} {...(rest as object)}>{children}</motion.button>;
}
