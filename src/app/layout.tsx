import type { Metadata } from "next";
import { Fraunces, Nanum_Pen_Script, Schibsted_Grotesk } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
});

const hand = Nanum_Pen_Script({
  variable: "--font-nanum",
  subsets: ["latin"],
  weight: "400",
});

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const DESCRIPTION =
  "AI engineer in Ahmedabad building LLM applications, agents and RAG systems that people actually use.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Bhautik Prajapati — AI Engineer",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Bhautik Prajapati",
    title: "Bhautik Prajapati — AI Engineer",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${schibsted.variable} ${hand.variable} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
