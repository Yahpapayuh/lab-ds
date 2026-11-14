import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

const productCardVariantOptions = ["default"] as const;

type ProductCardVariant = (typeof productCardVariantOptions)[number];

// Maps props to the semantic classes styled in ProductCard.css.
// `group/product-card` is a marker (no styles) that lets children use
// `group-*/product-card` variants.
const productCardVariants = cva("group/product-card lab-product-card", {
  variants: {
    variant: {
      default: "lab-product-card--default",
    } satisfies Record<ProductCardVariant, string>,
  },
  defaultVariants: {
    variant: "default",
  },
});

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
      className={cn(productCardVariants({ variant }), className)}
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
          className="lab-product-card__image"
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
          className="lab-product-card__image"
        />
      )}
      <div data-slot="product-card-body" className="lab-product-card__body">
        {brandName ? (
          <span
            data-slot="product-card-brand"
            title={brandName}
            className="lab-product-card__brand"
          >
            {brandName}
          </span>
        ) : null}
        <span
          data-slot="product-card-name"
          title={productName}
          className="lab-product-card__name"
        >
          {productName}
        </span>
        {formattedPrice ? (
          <span
            data-slot="product-card-price"
            className="lab-product-card__price"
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
