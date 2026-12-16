import type { ReactNode } from "react";
import { PageShell, pageMetadata } from "@/components/page-shell";
import "../globals.css";

export function generateMetadata() {
  return pageMetadata("en");
}

export default function Layout({ children }: { children: ReactNode }) {
  return <PageShell locale="en">{children}</PageShell>;
}
