# ProductCard

## Purpose

A product tile showing a square image, brand, product name and price, for browsing products in a grid.

## When to use

- **Catalog and listing pages:** products shown side by side in a responsive grid. The card fills its grid cell, and prices are pinned to the bottom so they line up across a row even when names are different lengths.
- **A card that opens a product page:** render the whole card as a link with `asChild`. Linked cards get a hover style and a keyboard focus ring. Screen readers read everything in the card as the link's name, so keep the content short. TODO: accessibility guidance prefers linking only the product name and making it cover the card; this isn't supported today.
- **Prices in any currency or locale:** the price is formatted for you from a number, a currency code and a locale.
- **General retail listings without an "Add to cart" button.** Research shows a per-item cart button is usually unnecessary on listing pages; shoppers open the product first.

### Images

- Every product should have an image. Items without one get overlooked.
- The image's description defaults to the product name. When the card is a link and the name is visible, pass an empty `imageAlt` so screen readers don't hear the name twice. Write a real description only when the image adds information the text doesn't, such as the colour shown.

## When not to use

- **Product detail pages.** The card shows only a two-line name and no description, so it can't hold full product information.
- **Cards that need buttons inside them,** such as "Add to cart" (common in grocery, where shoppers add many items quickly). The card has no slot for actions, and a card rendered as a link can't contain other interactive elements.
- **Listings that need ratings, colour or size options, a sale price or an "in cart" marker.** The card has no place for them. TODO: research ranks ratings and variations as near-essential on listings; decide whether to add them.
- **Long product names on small screens.** Names stop at two lines; mobile listings often need three or four. TODO: confirm whether two lines is enough.
- **Content that isn't a product.** The fields are fixed (image, brand, name, price).
- TODO: guidance on very narrow layouts. The stories use grid cells at least 11rem wide; no minimum width is documented.

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `image` | image URL | required | Always shown as a square, cropped to fill. If it fails to load, an empty muted tile is shown instead of a broken-image icon. |
| `imageAlt` | text | the product name | Description of the image for screen readers. Pass `""` when the image only repeats the name. |
| `productName` | text | required | Shown on up to two lines, then cut off with an ellipsis. The full name appears on hover. |
| `brandName` | text | required | Small uppercase line above the name, one line with an ellipsis. Pass an empty string to hide it. |
| `price` | number | none | Hidden when missing, not a number, or negative. A price of `0` is shown. |
| `currency` | ISO 4217 code, e.g. `USD`, `THB` | `USD` | Currency used to format the price. |
| `locale` | locale code, e.g. `en-US`, `th-TH` | `en-US` | Number and currency format, e.g. `th-TH` gives `฿4,590.00`. |
| `imageLoading` | `lazy`, `eager` | `lazy` | Use `eager` for cards visible without scrolling. |
| `asChild` | `true` / `false` | `false` | Renders the card as the element you pass in, usually a link (`<a href="…">`). The image and text go inside it. |
| `variant` | `default` | `default` | Only one style exists today. |

### States

- **Hover:** only cards rendered as links change, with a light muted background.
- **Keyboard focus:** a focus ring around the card, when it is focusable (for example a link).
- **Image failed to load:** empty muted square in place of the image.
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
| Brand text | `--muted-foreground` |
| Product name font | `--font-heading` (supplied by the consuming app) |
| Focus border and ring | `--ring` (ring at 30%) |

Spacing and type sizes are fixed rather than tokenised: 16px inner padding, small uppercase brand, small semibold name, base-size semibold price. TODO: confirm whether these should become design tokens.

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
