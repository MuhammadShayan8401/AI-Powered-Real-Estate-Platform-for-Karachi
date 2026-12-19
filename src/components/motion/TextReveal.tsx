"use client";
import { Fragment } from "react";
import { motion } from "framer-motion";

/** Headline that reveals word by word, each word rising out of a mask. Runs when the page loads (not on scroll). */
export function TextReveal({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((w, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="reveal-word"><motion.span className="reveal-word__inner" initial={{ y: "115%" }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay: delay + i * 0.07 }}>{w}</motion.span></span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
