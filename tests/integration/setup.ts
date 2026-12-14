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

// jsdom has no IntersectionObserver; framer-motion's `whileInView` (PropertyCard, Reveal, charts) throws without it,
// which unmounts the whole tree. Treat every observed element as already in view so the animations resolve.
class IntersectionObserverStub implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "0px";
  readonly thresholds: ReadonlyArray<number> = [0];
  constructor(private readonly cb: IntersectionObserverCallback) {}
  observe(target: Element) {
    const rect = target.getBoundingClientRect();
    queueMicrotask(() => this.cb([{ target, isIntersecting: true, intersectionRatio: 1, boundingClientRect: rect, intersectionRect: rect, rootBounds: null, time: Date.now() } as IntersectionObserverEntry], this));
  }
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] { return []; }
}
if (typeof window.IntersectionObserver === "undefined") {
  vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);
}