import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Standalone çıxışının klassik maketi üçün kökü açıq təyin et:
  // .next/standalone/server.js (Render-də repo kökü, sandbox-da layihə kökü)
  outputFileTracingRoot: process.cwd(),
  turbopack: {
    root: process.cwd(),
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
