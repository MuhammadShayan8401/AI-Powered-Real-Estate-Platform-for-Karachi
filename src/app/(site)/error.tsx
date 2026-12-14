"use client";
import { ErrorView } from "@/components/layout/ErrorView";

/** Catches errors inside site pages while the navbar and footer from the site layout stay on screen. */
export default function SiteError(props: { error: Error & { digest?: string }; reset: () => void }) { return <ErrorView {...props} />; }
