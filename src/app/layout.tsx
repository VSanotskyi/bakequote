import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Decorated Cookie Pricing Calculator | OvenBramble",
  description:
    "Calculate what to charge for decorated cookies using batch, labor, packaging, and margin. See your price per dozen and copy a customer quote.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
