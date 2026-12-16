import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "primary",
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "outline" }) {
  return (
    <button
      data-slot="button"
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4",
        variant === "primary"
          ? "bg-primary text-primary-foreground hover:bg-primary-hover px-4"
          : "border-input bg-card text-card-foreground hover:bg-accent aria-pressed:bg-accent min-w-11 border px-3",
        className,
      )}
      {...props}
    />
  );
}
