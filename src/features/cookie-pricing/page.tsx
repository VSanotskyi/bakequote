import Image from "next/image";
import { Globe } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { getMessages } from "@/i18n/dictionaries";
import { locales, supportedLocales, type Locale } from "@/i18n/locales";
import { CookieCalculator } from "./calculator";

export async function CalculatorPage({ locale }: { locale: Locale }) {
  const t = await getMessages(locale);
  return (
    <main className="mx-auto box-content max-w-[1120px] px-4 pt-5 pb-10 md:px-8 md:pt-8">
      <header className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <Image
            src="/icon.svg"
            alt=""
            width={40}
            height={40}
            className="shrink-0"
            unoptimized
          />
          <div>
            <p className="text-base/6 font-bold">OvenBramble</p>
            <p className="text-muted-foreground text-sm/5">{t.tagline}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <details className="relative">
            <summary
              aria-label={t.language + ": " + locales[locale].label}
              className="border-input bg-card hover:bg-accent flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
            >
              <Globe aria-hidden="true" className="size-4" />
              <span lang={locales[locale].lang}>{locales[locale].label}</span>
            </summary>
            <nav
              aria-label={t.language}
              className="border-input bg-popover text-popover-foreground absolute z-10 mt-2 min-w-44 rounded-md border p-1 shadow-sm sm:right-0"
            >
              <ul>
                {supportedLocales.map((key) => (
                  <li key={key}>
                    <a
                      href={locales[key].href}
                      lang={locales[key].lang}
                      hrefLang={locales[key].lang}
                      aria-current={key === locale ? "page" : undefined}
                      className="hover:bg-accent aria-[current=page]:bg-accent flex min-h-11 items-center rounded-sm px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {locales[key].label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
          <ThemeToggle label={t.darkMode} />
        </div>
      </header>

      <div className="mt-6 mb-6 md:mt-8">
        <h1 className="font-heading text-[1.75rem]/[2.125rem] font-bold md:text-[2.5rem]/[3rem]">
          {t.title}
        </h1>
        <p className="text-muted-foreground mt-2 text-base/6">{t.subtitle}</p>
      </div>

      <CookieCalculator locale={locale} messages={t} />

      <section
        id="pricing-guide"
        aria-labelledby="pricing-guide-heading"
        className="mt-8 max-w-prose border-t pt-6 md:mt-10"
      >
        <h2 id="pricing-guide-heading" className="text-xl font-semibold">
          {t.guideTitle}
        </h2>
        <p className="mt-2">{t.guideIntro}</p>
        <h3 className="mt-4 font-semibold">{t.exampleTitle}</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>{t.exampleBatch}</li>
          <li>{t.exampleCost}</li>
          <li>{t.exampleTotal}</li>
        </ul>
        <p className="text-muted-foreground mt-4 text-sm/5">{t.guideNote}</p>
      </section>
    </main>
  );
}
