import { afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";

beforeAll(async () => {
  const url = process.env.NEXT_PUBLIC_API_URL!;
  const ok = await fetch(`${url}/health`).then((r) => r.ok).catch(() => false);
  if (!ok) throw new Error(`Backend not reachable at ${url}. Start it first (docker compose up, or uvicorn app.main:app).`);
});
afterEach(() => { cleanup(); window.localStorage.clear(); window.sessionStorage.clear(); vi.clearAllMocks(); });

// jsdom has no <dialog> modal support; the app uses it for the moderation panel.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
