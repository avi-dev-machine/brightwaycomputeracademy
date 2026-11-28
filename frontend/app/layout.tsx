import type { Metadata, Viewport } from "next";
import {
  Inter,
  JetBrains_Mono,
  Geist,
  Geist_Mono,
  Instrument_Serif,
} from "next/font/google";
import { Providers } from "@/providers";
import "./globals.css";

/** Primary interface typeface: Inter — engineered for computer screens. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/** Dedicated technical & code monospace typeface: JetBrains Mono. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

/** Retained variables for existing internal dashboards. */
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
      "Brightway Computer Education — Authorized RGYCSM Institution (WB-631)",
  },
  description:
    "Authorized RGYCSM computer education institution (ASC Centre WB-631, ISO 9001:2015 Certified) at 18, Rajdanga Gold Park, Kolkata – 700 107. Practical 1:1 laboratory instruction, verified national certification, and digital student portal.",
};

export const viewport: Viewport = {
  themeColor: "#08090B",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("bw_theme");var t=s||(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-ink font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
