import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { PageShell, pageMetadata } from "@/components/page-shell";
import { isLocale, supportedLocales } from "@/i18n/locales";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return supportedLocales
    .filter((locale) => locale !== "en")
    .map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return pageMetadata(locale);
}

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return <PageShell locale={locale}>{children}</PageShell>;
}
