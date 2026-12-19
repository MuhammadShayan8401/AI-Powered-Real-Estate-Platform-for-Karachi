"use client";
import { useEffect, useRef } from "react";

/**
 * Shakes the element when `error` appears or changes. `attempt` lets a form shake again when the same
 * message comes back on a second failed submit (bump it on every failed attempt).
 * The movement is a CSS animation (see effects.css), so reduced-motion visitors get none.
 */
export function useShake<T extends HTMLElement>(error?: string, attempt = 0) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!error || !el) return;
    el.classList.remove("is-shaking");
    void el.offsetWidth; // restart the animation
    el.classList.add("is-shaking");
    const done = () => el.classList.remove("is-shaking");
    el.addEventListener("animationend", done, { once: true });
    return () => el.removeEventListener("animationend", done);
  }, [error, attempt]);
  return ref;
}
