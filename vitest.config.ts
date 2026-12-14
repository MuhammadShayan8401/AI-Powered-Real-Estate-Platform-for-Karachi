import path from "node:path";
import { defineConfig } from "vitest/config";

const m = (f: string) => path.resolve(__dirname, "tests/integration/mocks", f);
// Component-level integration tests: real React components + real hooks talking to a RUNNING backend.
// Run the API first (docker compose up, or uvicorn), then: npm run test:integration
export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: [
      { find: "next/image", replacement: m("image.tsx") },
      { find: "next/link", replacement: m("link.tsx") },
      { find: "next/navigation", replacement: m("navigation.ts") },
      { find: "@/components/map/PropertyMap", replacement: m("PropertyMap.tsx") },   // Leaflet needs a real browser layout
      { find: "@/components/map/LocationPicker", replacement: m("LocationPicker.tsx") },
      { find: "@", replacement: path.resolve(__dirname, "src") },
    ],
  },
  test: {
    environment: "jsdom",
    include: ["tests/integration/**/*.test.tsx"],
    setupFiles: ["tests/integration/setup.ts"],
    env: { NEXT_PUBLIC_API_URL: process.env.TEST_API_URL ?? "http://127.0.0.1:8000" },
    testTimeout: 30_000,
    fileParallelism: false,
  },
});
