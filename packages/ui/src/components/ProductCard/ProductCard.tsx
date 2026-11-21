import * as React from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";
import { warnOnce } from "../../lib/warn";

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
  /**
   * Alt text for the image. Defaults to `productName`, or to `""` (decorative)
   * when `link` is set, since the linked name already says what it is.
   */
  imageAlt?: string;
  productName: string;
  /** Brand line above the name. Omitted when empty. */
  brandName: string;
  /**
   * Price as a number, formatted with `currency` and `locale`. The price line
   * is omitted when it is missing, not a finite number, or negative.
   */
  price?: number | null;
  /**
   * The price before a discount. Shown struck through after `price` when it
   * is a valid number greater than `price`; ignored otherwise.
   */
  compareAtPrice?: number | null;
  /**
   * Screen-reader text read before `compareAtPrice`, in the page's language
   * (e.g. `"ราคาปกติ"`). Defaults to `"Original price"`.
   */
  compareAtPriceLabel?: string;
  /** Average rating from 0 to 5. Omitted when missing or out of range. */
  rating?: number | null;
  /** Number of reviews, shown after the rating. Ignored without `rating`. */
  reviewCount?: number | null;
  /**
   * Accessible name for the rating, in the page's language. Defaults to
   * `"Rated 4.5 out of 5, 120 reviews"`.
   */
  ratingLabel?: string;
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
   * Makes the card open a page: pass an empty link element, e.g.
   * `<a href="/p/1" />` or your router's `<Link href="/p/1" />`. The product
   * name becomes that link and its click area is stretched over the whole
   * card, so the link's accessible name is just the product name.
   * Preferred over `asChild`.
   */
  link?: React.ReactElement;
  /**
   * Render the single child element (e.g. `<a href="…" />`) as the card root.
   * The image and text are placed inside it, so they all become the link's
   * name. Prefer `link`. Ignored when `link` is set.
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
  compareAtPrice,
  compareAtPriceLabel = "Original price",
  rating,
  reviewCount,
  ratingLabel,
  currency = "USD",
  locale = "en-US",
  imageLoading = "lazy",
  link,
  asChild: asChildProp = false,
  children,
  ...props
}: ProductCardProps) {
  const formattedPrice = formatPrice(price, currency, locale);
  const formattedCompare =
    formattedPrice && typeof compareAtPrice === "number" && compareAtPrice > (price as number)
      ? formatPrice(compareAtPrice, currency, locale)
      : null;
  const ratingInfo = formatRating(rating, reviewCount, locale);
  // Remember which src failed, so a new `image` gets a fresh try.
  const [failedImage, setFailedImage] = React.useState<string | null>(null);

  if (link && asChildProp) {
    warnOnce(
      "product-card-link-aschild",
      "ProductCard received both `link` and `asChild`; `asChild` is ignored. Use `link` only.",
    );
  }
  const asChild = asChildProp && !link;
  const alt = imageAlt ?? (link ? "" : productName);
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
          {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
          data-slot="product-card-image"
          data-state="error"
          className="lab-product-card__image"
        />
      ) : (
        /* Plain <img>: any URL works without framework image config. */
        <img
          src={image}
          alt={alt}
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
          {link ? (
            <Slot.Root data-slot="product-card-link" className="lab-product-card__link">
              <Slot.Slottable>{link}</Slot.Slottable>
              {productName}
            </Slot.Root>
          ) : (
            productName
          )}
        </span>
        {ratingInfo ? (
          <span
            role="img"
            aria-label={ratingLabel ?? ratingInfo.label}
            data-slot="product-card-rating"
            className="lab-product-card__rating"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="m12 2.5 2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5Z" />
            </svg>
            {ratingInfo.value}
            {ratingInfo.count ? (
              <span className="lab-product-card__rating-count">({ratingInfo.count})</span>
            ) : null}
          </span>
        ) : null}
        {formattedPrice ? (
          <span
            data-slot="product-card-price"
            data-sale={formattedCompare ? "" : undefined}
            className="lab-product-card__price"
          >
            {formattedPrice}
            {formattedCompare ? (
              <s data-slot="product-card-compare-price" className="lab-product-card__compare-price">
                <span className="lab-product-card__visually-hidden">{compareAtPriceLabel} </span>
                {formattedCompare}
              </s>
            ) : null}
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

/** Format a 0–5 rating and optional review count, or return null when invalid. */
function formatRating(
  rating: number | null | undefined,
  reviewCount: number | null | undefined,
  locale: string,
) {
  if (typeof rating !== "number" || !Number.isFinite(rating) || rating < 0 || rating > 5) return null;
  const fmt = (n: number, digits: number) => {
    try {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n);
    } catch {
      return String(n);
    }
  };
  const value = fmt(rating, 1);
  const hasCount = typeof reviewCount === "number" && Number.isInteger(reviewCount) && reviewCount >= 0;
  const count = hasCount ? fmt(reviewCount, 0) : null;
  const label = `Rated ${value} out of 5${count ? `, ${count} ${reviewCount === 1 ? "review" : "reviews"}` : ""}`;
  return { value, count, label };
}

export { ProductCard, productCardVariantOptions, productCardVariants };
export type { ProductCardProps, ProductCardVariant };
