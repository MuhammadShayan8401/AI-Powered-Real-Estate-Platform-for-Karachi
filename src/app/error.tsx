"use client";
import { ErrorView } from "@/components/layout/ErrorView";

/** Catches errors outside the site layout (login, signup, admin, password pages). */
export default function RootError(props: { error: Error & { digest?: string }; reset: () => void }) { return <main id="main"><ErrorView {...props} /></main>; }
