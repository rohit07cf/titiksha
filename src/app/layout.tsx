import type { Metadata } from "next";
import { Spectral, Spline_Sans_Mono } from "next/font/google";
import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import { AppProvider } from "@/context/AppContext";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

// Spectral — a quiet, letterpress serif for the whole page
const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

// Spline Sans Mono — small "printer's-mark" labels
const splineMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Titiksha — Read your way back",
  description:
    "A quiet reading sanctuary of stories and science for people rebuilding themselves. Slow down, read deeply, and feel a little more understood.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spectral.variable} ${splineMono.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col">
        {/* Subtle paper grain over the whole sanctuary */}
        <GrainOverlay />
        <AppProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProvider>
        {/* Vercel Web Analytics — privacy-friendly page-view counting */}
        <Analytics />
      </body>
    </html>
  );
}
