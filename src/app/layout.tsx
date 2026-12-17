import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// On Apple devices the system font (SF Pro) is used via -apple-system.
// Inter is the free fallback everywhere else and keeps the look consistent.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Fuchs & Kien",
    template: "%s · Fuchs & Kien",
  },
  description: "Internes Dashboard",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#171513" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={inter.variable}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
