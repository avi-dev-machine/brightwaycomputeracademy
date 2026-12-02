import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Manrope,
  JetBrains_Mono,
} from "next/font/google";
import { Providers } from "@/providers";
import "./globals.css";

/** Display headings: Cormorant Garamond (500–700), tight tracking, fluid scale. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Body & UI typeface: Manrope (400–700). */
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/** Technical accents (labels, codes, stats, snippets): JetBrains Mono. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Brightway Computer Education",
    default:
      "Brightway Computer Education — Where Code Becomes Craft",
  },
  description:
    "Brightway Computer Education offers professional diploma programmes in computer applications, desktop publishing, graphic design, office management & accounts, chip-level hardware engineering, mobile repair, multimedia, cyber security, and computer teaching.",
};

export const viewport: Viewport = {
  themeColor: "#F7F9FD",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F9FD] text-[#050F24] font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
