import { notFound } from "next/navigation";
import { CalculatorPage } from "@/features/cookie-pricing/page";
import { isLocale } from "@/i18n/locales";

export default async function LocalizedPage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return <CalculatorPage locale={locale} />;
}
