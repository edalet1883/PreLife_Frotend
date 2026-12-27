import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Render free tier (512MB) üçün: paralel build işçilərini 1-ə salırıq —
  // next build zamanı yaddaş zirvəsini ~2-3 dəfə azaldır (OOM-in əsas səbəbi).
  cpus: 1,
  // Standalone çıxışının klassik maketi üçün kökü açıq təyin et:
  // .next/standalone/server.js (Render-də repo kökü, sandbox-da layihə kökü)
  outputFileTracingRoot: process.cwd(),
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    // webpack build-lərində yaddaş istifadəsini azaldır (turbopack-a təsir etmir)
    webpackMemoryOptimizations: true,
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
