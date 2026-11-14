import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

const productCardVariantOptions = ["default"] as const;

type ProductCardVariant = (typeof productCardVariantOptions)[number];

// `group/product-card` lets children use `group-*/product-card` variants.
const productCardVariants = cva(
  "group/product-card flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-transparent transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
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
  /** Brand line above the name. Omitted when empty. */
  brandName: string;
  /**
   * Price as a number, formatted with `currency` and `locale`. The price line
   * is omitted when it is missing, not a finite number, or negative.
   */
  price?: number | null;
  /** ISO 4217 currency code used to format `price`. */
  currency?: string;
  /**
   * BCP 47 locale for the price, e.g. `"th-TH"` shows `฿4,590.00`.
   * Defaults to `"en-US"` so server and client render the same string.
   */
  locale?: string;
  /** Loading strategy for the image. Use `"eager"` for cards above the fold. */
  imageLoading?: "lazy" | "eager";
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
  locale = "en-US",
  imageLoading = "lazy",
  asChild = false,
  children,
  ...props
}: ProductCardProps) {
  const formattedPrice = formatPrice(price, currency, locale);
  // Remember which src failed, so a new `image` gets a fresh try.
  const [failedImage, setFailedImage] = React.useState<string | null>(null);

  const Comp = asChild ? Slot.Root : "div";

  return (
    <Comp
      data-slot="product-card"
      data-variant={variant}
      className={cn(productCardVariants({ variant, className }))}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      {failedImage === image ? (
        // Broken URL: an empty tile instead of the browser's broken-image icon.
        <div
          role="img"
          aria-label={imageAlt ?? productName}
          data-slot="product-card-image"
          data-state="error"
          className="aspect-square w-full bg-muted"
        />
      ) : (
        /* Plain <img>: any URL works without framework image config. */
        <img
          src={image}
          alt={imageAlt ?? productName}
          loading={imageLoading}
          decoding="async"
          onError={() => setFailedImage(image)}
          data-slot="product-card-image"
          className="aspect-square w-full bg-muted object-cover"
        />
      )}
      <div data-slot="product-card-body" className="flex flex-1 flex-col gap-1 p-4">
        {brandName ? (
          <span
            data-slot="product-card-brand"
            title={brandName}
            className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase"
          >
            {brandName}
          </span>
        ) : null}
        <span
          data-slot="product-card-name"
          title={productName}
          className="line-clamp-2 font-heading text-sm leading-normal font-semibold"
        >
          {productName}
        </span>
        {formattedPrice ? (
          // mt-auto pins the price to the bottom so prices line up across a row.
          <span
            data-slot="product-card-price"
            className="mt-auto pt-1 text-base font-semibold tabular-nums"
          >
            {formattedPrice}
          </span>
        ) : null}
      </div>
    </Comp>
  );
}

/** Format a price, or return null when there is no valid price to show. */
function formatPrice(price: number | null | undefined, currency: string, locale: string) {
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) return null;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(price);
  } catch {
    // Invalid currency code or locale: show the number and the raw code.
    return `${price.toFixed(2)} ${currency}`.trim();
  }
}

export { ProductCard, productCardVariantOptions, productCardVariants };
export type { ProductCardProps, ProductCardVariant };
