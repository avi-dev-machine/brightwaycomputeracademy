import type { Metadata, Viewport } from "next";
import {
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Bricolage_Grotesque,
} from "next/font/google";
import { Providers } from "@/providers";
import "./globals.css";

/** Interface typeface: precise, compact, excellent tabular figures. */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** Identifiers only (student IDs, receipt numbers, references). */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Editorial display face, reserved for marketing headlines. */
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

/** Variable display font (wght, wdth, opsz) for macOS/iOS proximity headline. */
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Brightway Computer Education",
    default: "Brightway Computer Education — RGYCSM Affiliated Computer Academy",
  },
  description:
    "Authorized RGYCSM computer training centre (WB-631) in Kolkata. Practical lab courses in ADOAP, DCAE, DDTP, RCIT, Python & Class IV–XII Computer Science, with an online student portal and Razorpay fee desk.",
};

export const viewport: Viewport = {
  themeColor: "#0b0c1f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-ink font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
