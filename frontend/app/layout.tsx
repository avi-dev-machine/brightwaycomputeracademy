import type { Metadata, Viewport } from "next";
import {
  Sora,
  Inter,
  JetBrains_Mono,
  Geist,
  Geist_Mono,
  Instrument_Serif,
} from "next/font/google";
import { Providers } from "@/providers";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

/** Headings typeface: Sora 600, tight tracking. */
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

/** Body typeface: Inter 400/500/600. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/** Tiny labels only (e.g. ASC WB-631): JetBrains Mono. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

/** Retained variables for internal admin/student portals. */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Brightway Computer Education",
    default:
      "Brightway Computer Education — RGYCSM Certified Computer Courses in Kolkata",
  },
  description:
    "Learn Tally Prime with GST, Graphic DTP, Python, and Office Automation hands-on at your own 1:1 computer in Rajdanga Gold Park, Kolkata. Affiliated with RGYCSM (ASC WB-631, ISO 9001:2015).",
};

export const viewport: Viewport = {
  themeColor: "#06080C",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${inter.variable} ${jetbrainsMono.variable} ${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-ink font-sans">
        <Providers>
          <SmoothScroll>{children}</SmoothScroll>
        </Providers>
      </body>
    </html>
  );
}
