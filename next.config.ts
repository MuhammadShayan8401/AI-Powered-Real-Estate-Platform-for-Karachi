import type { NextConfig } from "next";

// Listing photos uploaded in backend mode are served by the API host (/uploads/...); allow next/image to load them.
const api = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL) : null;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: api ? {
    remotePatterns: [{ protocol: api.protocol.replace(":", "") as "http" | "https", hostname: api.hostname, port: api.port, pathname: "/uploads/**" }],
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production", // lets `npm run dev` load images from localhost:8000
  } : undefined,
};

export default nextConfig;
