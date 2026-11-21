# ProductCard

## Purpose

A product tile showing a square image, brand, product name and price, for browsing products in a grid.

<!-- usage -->
## When to use / When not to use

The usage rules live in one place: `usage` in [`apps/storybook/contracts/product-card.contract.json`](../../../../../apps/storybook/contracts/product-card.contract.json), where the Contract page checks them against the props. The Guidelines page in Storybook shows them here. Read them there; this guide doesn't repeat them.
<!-- /usage -->

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `image` | image URL | required | Always shown as a square, cropped to fill. If it fails to load, an empty muted tile is shown instead of a broken-image icon. |
| `imageAlt` | text | the product name, or `""` with `link` | Description of the image for screen readers. Pass `""` when the image only repeats the name. |
| `productName` | text | required | Shown on up to two lines, then cut off with an ellipsis. The full name appears on hover. |
| `brandName` | text | required | Small uppercase line above the name, one line with an ellipsis. Pass an empty string to hide it. |
| `price` | number | none | Hidden when missing, not a number, or negative. A price of `0` is shown. |
| `compareAtPrice` | number | none | Price before a discount, shown struck through after `price` in muted text. Only shown when it is a valid number above `price`. |
| `compareAtPriceLabel` | text | `"Original price"` | Read by screen readers before the struck price, which they otherwise read as a plain second price. Set it in the page's language. |
| `rating` | number from 0 to 5 | none | Average rating, shown with one star and rounded to one decimal for the locale. Hidden when missing or out of range. |
| `reviewCount` | whole number | none | Shown in brackets after the rating, e.g. `4.5 (1,200)`. Ignored without `rating`. |
| `ratingLabel` | text | `"Rated 4.5 out of 5, 1,200 reviews"` | What screen readers hear for the rating. Set it in the page's language. |
| `currency` | ISO 4217 code, e.g. `USD`, `THB` | `USD` | Currency used to format the price. |
| `locale` | locale code, e.g. `en-US`, `th-TH` | `en-US` | Number and currency format, e.g. `th-TH` gives `฿4,590.00`. |
| `imageLoading` | `lazy`, `eager` | `lazy` | Use `eager` for cards visible without scrolling. |
| `link` | an empty link element, e.g. `<a href="…" />` or `<Link href="…" />` | none | Makes the card open a page. Only the product name becomes the link, and its click area is stretched over the whole card. Preferred over `asChild`. |
| `asChild` | `true` / `false` | `false` | Renders the whole card as the element you pass in, usually a link (`<a href="…">`), so everything in it becomes the link's name. Prefer `link`. Ignored when `link` is set. |
| `variant` | `default` | `default` | Only one style exists today. |

### States

- **Hover:** only cards that are links (`link` or `asChild`) change, with a light muted background.
- **Keyboard focus:** a focus ring around the whole card when the card or its `link` has keyboard focus.
- **Image failed to load:** empty muted square in place of the image.
- **On sale:** with `compareAtPrice`, the original price follows the price, struck through, and wraps below it when the card is narrow. The price line gets `data-sale`.
- **Rated:** with `rating`, a star, the value and the review count sit above the price.
- **No price:** the price line is left out.
- **No brand:** the brand line is left out.

## Tokens used

All colours come from the theme, so the card follows light and dark mode and any consumer theme.

| Part | Token |
| --- | --- |
| Card background | `--card` (`--muted` at 50% on hover when the card is a link) |
| Card text | `--card-foreground` |
| Card border | `--border` |
| Corner radius | `--radius` × 1.4 |
| Image placeholder (while loading or on error) | `--muted` |
| Brand text, review count and original price | `--muted-foreground` |
| Product name font | `--font-heading` (supplied by the consuming app) |
| Focus border and ring | `--ring` (ring at 30%) |

Spacing and type sizes come from Tailwind's scale, not ProductCard-specific tokens: `--spacing` for the 16px inner padding (4 × `--spacing`) and gaps, and `--text-xs` for the uppercase brand, `--text-sm` for the semibold name and `--text-base` for the semibold price. Change those in your `@theme` to rescale every component together, or pass a `className` to adjust one card.

## Example

From the `Default` story (`apps/storybook/stories/ProductCard.stories.tsx`):

```tsx
import { ProductCard } from "@yuhpapayuh/lab-ds";

<ProductCard
  image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
  productName="Trail Runner"
  brandName="Acme"
  price={129.5}
  currency="USD"
  className="w-64"
/>
```

## References

[Inclusive Components: Cards](https://inclusive-components.design/cards/) · [W3C alt decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/) · [Baymard: product listing information](https://baymard.com/blog/product-listing-information) · [Baymard: add-to-cart buttons](https://baymard.com/blog/grocery-add-to-cart-buttons) · [Baymard: in-cart marker](https://baymard.com/blog/highlight-products-if-in-users-cart)
