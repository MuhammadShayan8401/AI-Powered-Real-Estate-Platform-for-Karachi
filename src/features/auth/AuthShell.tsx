import Image from "next/image";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/Logo";

/**
 * Shared layout for Login, Sign up and Forgot password.
 * The skyline stays as a soft supporting image under an ivory veil; the Urdu wordmark is the main brand element.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth__visual">
        <Image src="/images/karachi-skyline-hero.webp" alt="" fill priority sizes="(max-width: 900px) 100vw, 50vw" />
        <div className="auth__veil" />
        <div className="auth__brand"><Wordmark fluid={440} height={96} /></div>
      </div>
      <div className="auth__panel">{children}</div>
    </div>
  );
}
