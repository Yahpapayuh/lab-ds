import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

const productCardVariantOptions = ["default"] as const;

type ProductCardVariant = (typeof productCardVariantOptions)[number];

// `group/product-card` lets children use `group-*/product-card` variants.
const productCardVariants = cva(
  "group/product-card flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-transparent transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
  {
    variants: {
      variant: {
        default: "border-border bg-card text-card-foreground [a]:hover:bg-muted/50",
      } satisfies Record<ProductCardVariant, string>,
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type ProductCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Image URL. */
  image: string;
  /** Alt text for the image. Defaults to `productName`. */
  imageAlt?: string;
  productName: string;
  brandName: string;
  /** Price as a number, formatted with `currency`. */
  price: number;
  /** ISO 4217 currency code used to format `price`. */
  currency?: string;
  /** Visual style. */
  variant?: ProductCardVariant;
  /**
   * Render the single child element (e.g. `<a href="…" />`) as the card root.
   * The image and text are placed inside it.
   */
  asChild?: boolean;
  /** With `asChild`, the element to render as. Ignored otherwise. */
  children?: React.ReactElement;
};

function ProductCard({
  className,
  variant = "default",
  image,
  imageAlt,
  productName,
  brandName,
  price,
  currency = "USD",
  asChild = false,
  children,
  ...props
}: ProductCardProps) {
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(price);

  const Comp = asChild ? Slot.Root : "div";

  return (
    <Comp
      data-slot="product-card"
      data-variant={variant}
      className={cn(productCardVariants({ variant, className }))}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      {/* Plain <img>: any URL works without framework image config. */}
      <img
        src={image}
        alt={imageAlt ?? productName}
        data-slot="product-card-image"
        className="aspect-square w-full bg-muted object-cover"
      />
      <div data-slot="product-card-body" className="flex flex-col gap-1 p-4">
        <span
          data-slot="product-card-brand"
          className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase"
        >
          {brandName}
        </span>
        <span
          data-slot="product-card-name"
          className="line-clamp-2 font-heading text-sm font-semibold"
        >
          {productName}
        </span>
        <span data-slot="product-card-price" className="pt-1 text-base font-semibold tabular-nums">
          {formattedPrice}
        </span>
      </div>
    </Comp>
  );
}

export { ProductCard, productCardVariantOptions, productCardVariants };
export type { ProductCardProps, ProductCardVariant };
