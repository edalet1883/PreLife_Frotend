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
  // Dev server-də HMR/font sorğuları 127.0.0.1-dən bloklanmasın —
  // hydration başa çatması üçün (lokal brauzer testləri üçün lazim).
  allowedDevOrigins: ["http://127.0.0.1", "http://localhost"],
};

export default nextConfig;
