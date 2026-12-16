import Image from "next/image";
import { CookieCalculator } from "@/features/cookie-pricing/calculator";

export default function HomePage() {
  return (
    <main className="mx-auto box-content max-w-[1120px] px-4 pt-5 pb-10 md:px-8 md:pt-8">
      <header className="flex items-center gap-3">
        <Image src="/icon.svg" alt="" width={40} height={40} unoptimized />
        <div>
          <p className="text-base/6 font-bold">OvenBramble</p>
          <p className="text-muted-foreground text-sm/5">
            Pricing tools for home bakers
          </p>
        </div>
      </header>

      <div className="mt-6 mb-6 md:mt-8">
        <h1 className="font-heading text-[1.75rem]/[2.125rem] font-bold md:text-[2.5rem]/[3rem]">
          Decorated Cookie Pricing Calculator
        </h1>
        <p className="text-muted-foreground mt-2 text-base/6">
          Price a custom cookie order and copy a quote for your customer.
        </p>
      </div>

      <CookieCalculator />

      <section
        id="pricing-guide"
        aria-labelledby="pricing-guide-heading"
        className="mt-8 max-w-prose border-t pt-6 md:mt-10"
      >
        <h2 id="pricing-guide-heading" className="text-xl font-semibold">
          How to price decorated cookies
        </h2>
        <p className="mt-2">
          Count the ingredients for every full batch, even if you bake more
          cookies than the customer ordered. Include the time you spend
          preparing, baking, and decorating, then add packaging for the order.
        </p>
        <h3 className="mt-4 font-semibold">Illustrative example (USD)</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            <strong>60 ordered, 72 baked.</strong> A batch yields 24 cookies, so
            you need three batches.
          </li>
          <li>
            <strong>$114 to make the order.</strong> Budget $36 for ingredients
            (3 × $12), $72 for labor (3 hours × $24), and $6 for packaging.
          </li>
          <li>
            <strong>$142.80 for the order.</strong> At a 20% target margin,
            divide $114 by 0.80, then divide by 60 and round up to $2.38 per
            cookie. That’s $28.56 per dozen.
          </li>
        </ul>
        <p className="text-muted-foreground mt-4 text-sm/5">
          Margin is the share of the selling price left after costs, not a
          percentage added to cost. This example is not a suggested rate. The
          calculator excludes taxes, delivery, and fees.
        </p>
      </section>
    </main>
  );
}
