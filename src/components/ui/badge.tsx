import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib";

const badgeVariants = cva("mono inline-flex items-center gap-1.5 rounded-none border-2 px-2.5 py-1 text-[11px] uppercase tracking-[0.08em] transition-colors", {
  variants: {
    variant: {
      default: "border-transparent bg-lime text-ink",
      outline: "border-[var(--ink)] bg-transparent text-[var(--ink)]",
      award: "-skew-x-12 border-transparent bg-[var(--accent)] text-white",
      muted: "border-[var(--ink)]/70 bg-transparent text-[var(--ink)]",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
