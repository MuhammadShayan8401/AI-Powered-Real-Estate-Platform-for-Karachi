/** Same-site paths only, so a crafted ?next= can never send people to another website. */
export const safeNext = (n: string | null | undefined, fallback = "/dashboard"): string => (n && n.startsWith("/") && !n.startsWith("//") ? n : fallback);
export const loginUrl = (next: string): string => `/login?next=${encodeURIComponent(next)}`;
export const signupUrl = (next: string): string => `/signup?next=${encodeURIComponent(next)}`;

/** Adds a pending-action marker (?intent=save&pid=...) so the action can be completed after login. */
export function withIntent(path: string, intent: "save" | "contact", id: string | number): string {
  const url = new URL(path, "http://local");
  url.searchParams.set("intent", intent); url.searchParams.set("pid", String(id));
  return url.pathname + url.search;
}

/**
 * Password-reset service seam. This frontend demo has no backend: it only simulates a request and never
 * creates, stores or returns a reset token. Replace the body with a real API call later.
 */
<<<<<<< HEAD
export async function resetPassword(password: string): Promise<{ demo: true }> {
  await new Promise((r) => setTimeout(r, 700));
  if (password.length < 8) throw new Error("Password is too short.");
  return { demo: true };
}

=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
export async function requestPasswordReset(email: string): Promise<{ demo: true; email: string }> {
  await new Promise((r) => setTimeout(r, 900));
  if (!email) throw new Error("Email is required.");
  return { demo: true, email };
}
