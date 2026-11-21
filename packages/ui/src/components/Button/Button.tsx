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
  /**
   * Shows a spinner over the label while an action runs. The button keeps its
   * width and stays focusable, and clicks are ignored (including form submits
   * and link navigation) until `loading` is false again.
   */
  loading?: boolean;
};

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  children,
  onClick,
  "aria-disabled": ariaDisabled,
  ...props
}: ButtonProps) {
  const rootProps = {
    "data-slot": "button",
    "data-variant": variant,
    "data-size": size,
    "data-loading": loading || undefined,
    "aria-busy": loading || undefined,
    "aria-disabled": loading || ariaDisabled,
    onClick: loading ? preventClick : onClick,
    className: cn(buttonVariants({ variant, size }), className),
    ...props,
  };
  const spinner = loading ? <Spinner /> : null;

  // Slot needs the child and the spinner as direct children (not a
  // fragment); Slottable marks which one becomes the rendered element.
  return asChild ? (
    <Slot.Root {...rootProps}>
      <Slot.Slottable>{children}</Slot.Slottable>
      {spinner}
    </Slot.Root>
  ) : (
    <button {...rootProps}>
      {children}
      {spinner}
    </button>
  );
}

// Blocks the action, a form submit and link navigation while loading.
function preventClick(event: React.MouseEvent) {
  event.preventDefault();
}

function Spinner() {
  return (
    <svg
      data-slot="button-spinner"
      className="lab-button__spinner"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.22-8.56" />
    </svg>
  );
}

export { Button, buttonSizeOptions, buttonVariantOptions, buttonVariants };
export type { ButtonProps, ButtonSize, ButtonVariant };
