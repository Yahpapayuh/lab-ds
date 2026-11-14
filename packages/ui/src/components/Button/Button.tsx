import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

const buttonVariantOptions = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;
const buttonSizeOptions = [
  "xs",
  "sm",
  "default",
  "lg",
  "icon-xs",
  "icon-sm",
  "icon",
  "icon-lg",
] as const;

type ButtonVariant = (typeof buttonVariantOptions)[number];
type ButtonSize = (typeof buttonSizeOptions)[number];

// Maps props to the semantic classes styled in Button.css. `group/button` is
// a marker (no styles) that lets children use `group-*/button` variants.
const buttonVariants = cva("group/button lab-button", {
  variants: {
    variant: {
      default: "lab-button--default",
      secondary: "lab-button--secondary",
      outline: "lab-button--outline",
      ghost: "lab-button--ghost",
      destructive: "lab-button--destructive",
      link: "lab-button--link",
    } satisfies Record<ButtonVariant, string>,
    size: {
      xs: "lab-button--size-xs",
      sm: "lab-button--size-sm",
      default: "lab-button--size-default",
      lg: "lab-button--size-lg",
      "icon-xs": "lab-button--size-icon-xs",
      "icon-sm": "lab-button--size-icon-sm",
      icon: "lab-button--size-icon",
      "icon-lg": "lab-button--size-icon-lg",
    } satisfies Record<ButtonSize, string>,
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

type ButtonProps = React.ComponentProps<"button"> & {
  /** Visual style. */
  variant?: ButtonVariant;
  /** Height, padding and icon size. `icon-*` sizes are square. */
  size?: ButtonSize;
  /** Render the single child element instead of a `<button>`, merging props onto it. */
  asChild?: boolean;
};

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonSizeOptions, buttonVariantOptions, buttonVariants };
export type { ButtonProps, ButtonSize, ButtonVariant };
