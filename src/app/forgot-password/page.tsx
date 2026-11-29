import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password" };
export default function ForgotPasswordPage() { return <main id="main"><ForgotPasswordForm /></main>; }
