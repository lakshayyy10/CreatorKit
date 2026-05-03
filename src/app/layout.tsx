import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CreatorKit — Sell your plans, automatically",
  description: "The simplest way for Instagram creators to sell digital plans, collect payments, and auto-deliver — all from one link.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${geist.className} min-h-full`}>{children}</body>
    </html>
  );
}
