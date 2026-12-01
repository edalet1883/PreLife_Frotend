import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "PreLife — İdman, Qidalanma, Psixologiya və Kitablar",
  description:
    "PreLife gym, qidalanma, psixologiya və kitabları bir sakit sistemdə birləşdirir — planlar, videolar, ekspertlər və AI hər bölmədə.",
  keywords: ["PreLife", "idman", "qidalanma", "psixologiya", "kitablar", "gym", "diet", "meditasiya"],
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#4a1d22",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="az" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--bg)] text-[var(--ink)]`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
