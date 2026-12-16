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
    </main>
  );
}
