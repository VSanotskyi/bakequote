import Image from "next/image";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="grid min-h-svh place-items-center px-6 py-12">
      <Card className="w-full max-w-xl p-8 sm:p-12">
        <Image
          src="/icon.svg"
          alt=""
          width={48}
          height={48}
          className="mb-5"
          unoptimized
        />
        <h1 className="text-4xl font-semibold tracking-tight">OvenBramble</h1>
        <p className="mt-2 text-lg font-medium">
          Pricing tools for home bakers
        </p>
        <p className="text-muted-foreground mt-4 max-w-prose leading-relaxed">
          A cake pricing calculator for home bakers is in development. It will
          help you estimate ingredient and labor costs and turn them into a
          quote.
        </p>
      </Card>
    </main>
  );
}
