import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteName = "OvenBramble";
const title = "Decorated Cookie Pricing Calculator | " + siteName;
const description =
  "Price custom decorated cookies using ingredients, labor, packaging, and margin. See your price per cookie and per dozen, and copy a customer quote.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
    title,
    description,
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
