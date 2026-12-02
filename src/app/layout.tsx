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

export const metadata: Metadata = {
  title: "Bhautik Prajapati — AI Engineer",
  description:
    "AI engineer in Ahmedabad building LLM applications, agents and RAG systems that people actually use.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${schibsted.variable} ${hand.variable} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
