import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getMessages } from "@/i18n/dictionaries";
import { locales, type Locale } from "@/i18n/locales";
import { indexableOrigin, languageAlternates, localeUrl } from "@/lib/seo";
import { restoreTheme } from "./theme-preference";

export async function pageMetadata(locale: Locale): Promise<Metadata> {
  const messages = await getMessages(locale);
  const title = messages.title + " | OvenBramble";
  const description = messages.metaDescription;
  const origin = indexableOrigin();
  const canonical = origin ? localeUrl(origin, locale) : undefined;
  return {
    title,
    description,
    robots: { index: Boolean(origin), follow: Boolean(origin) },
    ...(origin
      ? { alternates: { canonical, languages: languageAlternates(origin) } }
      : {}),
    openGraph: {
      type: "website",
      siteName: "OvenBramble",
      ...(canonical ? { url: canonical } : {}),
      locale: locales[locale].og,
      title,
      description,
    },
    twitter: { card: "summary", title, description },
  };
}

export function PageShell({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <html lang={locales[locale].lang} suppressHydrationWarning>
      <body>
        {/* Restore the saved theme before parsing the visible page content. */}
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
        {children}
      </body>
    </html>
  );
}
