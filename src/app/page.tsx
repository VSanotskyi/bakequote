import { CakeSlice } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="grid min-h-svh place-items-center px-6 py-12">
      <Card className="w-full max-w-xl p-8 sm:p-12">
        <CakeSlice aria-hidden="true" className="mb-5 size-7" />
        <h1 className="text-4xl font-semibold tracking-tight">BakeQuote</h1>
        <p className="text-muted-foreground mt-4 max-w-prose leading-relaxed">
          A cake pricing calculator for home bakers is in development. It will
          help you estimate ingredient and labor costs and turn them into a
          quote.
        </p>
      </Card>
    </main>
  );
}
