import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

const badgeVariantOptions = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

type BadgeVariant = (typeof badgeVariantOptions)[number];

// `group/badge` lets children use `group-*/badge` variants.
// The badge takes at most half its container, so a long status never
// squeezes the text beside it to nothing (override with `max-w-*`). Text
// children are wrapped in a `badge-label` span that ends in an ellipsis.
// Only the x axis is clipped so stacked marks (Thai, Vietnamese) above the
// line box stay visible.
const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit max-w-1/2 min-w-0 items-center justify-center gap-1 overflow-x-clip rounded-2xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all empty:hidden focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      } satisfies Record<BadgeVariant, string>,
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BadgeProps = React.ComponentProps<"span"> & {
  /** Visual style. */
  variant?: BadgeVariant;
  /** Render the single child element (e.g. an `<a>`) instead of a `<span>`. */
  asChild?: boolean;
};

function Badge({
  className,
  variant = "default",
  asChild = false,
  children,
  title,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  const text = typeof children === "string" || typeof children === "number" ? String(children) : null;

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      // A truncated label stays readable on hover.
      title={title ?? (text || undefined)}
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    >
      {asChild ? children : wrapText(children)}
    </Comp>
  );
}

/** Wrap text children so they can truncate; empty strings render nothing. */
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) => {
    if (typeof child !== "string" && typeof child !== "number") return child;
    if (child === "") return null;
    return (
      <span data-slot="badge-label" className="min-w-0 overflow-x-clip text-ellipsis">
        {child}
      </span>
    );
  });
}

export { Badge, badgeVariantOptions, badgeVariants };
export type { BadgeProps, BadgeVariant };
