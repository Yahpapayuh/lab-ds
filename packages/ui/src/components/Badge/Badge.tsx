import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";
import { warnOnce } from "../../lib/warn";

const badgeVariantOptions = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

type BadgeVariant = (typeof badgeVariantOptions)[number];

// Maps props to the semantic classes styled in Badge.css. `group/badge` is
// a marker (no styles) that lets children use `group-*/badge` variants.
const badgeVariants = cva("group/badge lab-badge", {
  variants: {
    variant: {
      default: "lab-badge--default",
      secondary: "lab-badge--secondary",
      destructive: "lab-badge--destructive",
      outline: "lab-badge--outline",
      ghost: "lab-badge--ghost",
      link: "lab-badge--link",
    } satisfies Record<BadgeVariant, string>,
  },
  defaultVariants: {
    variant: "default",
  },
});

type BadgeProps = React.ComponentProps<"span"> & {
  /**
   * Visual style.
   *
   * `ghost` and `link` are deprecated and will be removed in the next major
   * version: badges should not look interactive, and a ghost badge reads as
   * plain text. Use `secondary` for low-emphasis labels and counts, and
   * `Button variant="link"` or a plain link for links.
   */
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
  const deprecation = deprecatedVariants[variant];
  if (deprecation) {
    warnOnce(
      `badge-${variant}`,
      `Badge variant="${variant}" is deprecated and will be removed in the next major version. ${deprecation}`,
    );
  }
  const Comp = asChild ? Slot.Root : "span";
  const text = typeof children === "string" || typeof children === "number" ? String(children) : null;

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      // A truncated label stays readable on hover.
      title={title ?? (text || undefined)}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {asChild ? children : wrapText(children)}
    </Comp>
  );
}

const deprecatedVariants: Partial<Record<BadgeVariant, string>> = {
  ghost: 'Use variant="secondary" for low-emphasis labels and counts, or plain text.',
  link: 'Use Button variant="link" or a plain link instead.',
};

/** Wrap text children so they can truncate; empty strings render nothing. */
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) => {
    if (typeof child !== "string" && typeof child !== "number") return child;
    if (child === "") return null;
    return (
      <span data-slot="badge-label" className="lab-badge__label">
        {child}
      </span>
    );
  });
}

export { Badge, badgeVariantOptions, badgeVariants };
export type { BadgeProps, BadgeVariant };
