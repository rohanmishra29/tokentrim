import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TokenTrim — LLM API Cost Audit & Optimizer",
  description:
    "Deterministic LLM API cost calculator covering model downgrades, prompt caching, 24h batching, economy routing, and committed discounts across 6 providers.",
  openGraph: {
    title: "TokenTrim — LLM API Cost Audit & Optimizer",
    description:
      "Cut LLM spend with zero double-counting across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Together.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
