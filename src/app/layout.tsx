import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";

// Geist for interface text: neutral, very legible at small sizes.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

// Instrument Serif for the large figures: gives the KPIs a ledger-like weight.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Fuchs & Kien",
    template: "%s · Fuchs & Kien",
  },
  description: "Internes Dashboard",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${geist.variable} ${instrumentSerif.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
