import type { Metadata } from "next";
import { AdminLoginForm } from "@/features/auth/AdminLoginForm";

export const metadata: Metadata = { title: "Admin sign in" };
export default function AdminLoginPage() { return <main id="main"><AdminLoginForm /></main>; }
