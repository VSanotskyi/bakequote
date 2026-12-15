import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "OvenBramble - Cake Pricing Calculator",
  description:
    "OvenBramble is an upcoming cake pricing calculator for home bakers. Estimate ingredient and labor costs and turn them into a quote.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
