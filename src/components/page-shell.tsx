import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getMessages } from "@/i18n/dictionaries";
import { locales, type Locale } from "@/i18n/locales";
import { restoreTheme } from "./theme-preference";

export async function pageMetadata(locale: Locale): Promise<Metadata> {
  const messages = await getMessages(locale);
  const title = messages.title + " | OvenBramble";
  const description = messages.metaDescription;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "OvenBramble",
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
