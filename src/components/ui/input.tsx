import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const inputFrame =
  "border-input bg-card h-11 w-full min-w-0 rounded-md border px-3 text-base/6 shadow-none tabular-nums";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(
        inputFrame,
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function DateInput({
  className,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  return (
    <span
      data-slot="date-input-frame"
      className={cn(
        inputFrame,
        "flex has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-aria-invalid:border-destructive",
        className,
      )}
    >
      {/* iOS WebKit miscalculates the width of padded native date controls. */}
      <input
        {...props}
        type="date"
        data-slot="input"
        className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 focus-visible:outline-none [&::-webkit-date-and-time-value]:text-left"
      />
    </span>
  );
}
