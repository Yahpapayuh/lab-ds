# @yuhpapayuh/lab-ds

## 1.0.0

### Major Changes

- First stable release. The public API (`Button`, `Badge`, `ProductCard`, `ThemeProvider`, their `xxxVariants` / `xxxVariantOptions` helpers and prop types, `cn` and `theme.css`) now follows semver.
  
  **Breaking:** Badge no longer has the `ghost` and `link` variants. With no fill or border a ghost badge reads as plain text, and badges shouldn't look like links. Replace `variant="ghost"` with `variant="secondary"` or plain text, and `variant="link"` with `Button variant="link"` or a plain link. `BadgeVariant` and `badgeVariantOptions` no longer include them, and the `lab-badge--ghost` / `lab-badge--link` classes are gone from `theme.css`.
  
  Also new:
  
  - `ThemeProviderProps` type export.
  - Component guides ship in the package at `dist/docs/` (`button.md`, `badge.md`, `product-card.md`), with their usage rules.

### Minor Changes

- 3c5a697: Button: add a `loading` prop. It shows a spinner over the label, keeps the button's width and focus, sets `aria-busy`, and ignores clicks, form submits and link navigation while true.
  
  Badge: remove the `aria-invalid` red border and ring. A badge isn't a form control, so show validation errors next to the field instead.
- 3dd8288: ProductCard: add a `link` prop. Pass an empty link element (`<a href="…" />` or a router `<Link href="…" />`) and only the product name becomes the link, with its click area stretched over the whole card. Screen readers announce just the product name, the card keeps its hover style and shows the focus ring around the whole card, and the image becomes decorative unless `imageAlt` is set. `asChild` still works but is no longer recommended; it is ignored, with a dev warning, when `link` is also set.
  
  ProductCard: a broken image with an empty `imageAlt` is now hidden from assistive technology instead of rendering as an unnamed image.
- 3dd8288: ProductCard: add `compareAtPrice` for discounts (shown struck through after the price, with a `compareAtPriceLabel` read first by screen readers) and `rating` / `reviewCount` (one star, the value and the count, read as a single label you can localise with `ratingLabel`). Both are left out when their values are missing or invalid.

### Patch Changes

- 12406c1: Add a README with install, Tailwind setup and component usage, and the MIT LICENSE file, to the published package.

## 0.1.0

### Minor Changes

- 6b6769f: Harden Button, Badge and ProductCard against long, translated and missing data.
  
  - **Button**: text sizes now use `min-h-*`, can shrink and wrap a long label onto more lines instead of overflowing their row. Icon sizes stay square and don't shrink.
  - **Badge**: is capped at 10rem, or its container if narrower (override with any `max-w-*` class), and can shrink. Text children are wrapped in a `data-slot="badge-label"` span that ends in an ellipsis, and the badge gets a `title` with the full text. An empty badge is hidden. Stacked Thai and Vietnamese marks are no longer at risk of vertical clipping.
  - **ProductCard**: new `locale` (default `"en-US"`) and `imageLoading` (default `"lazy"`) props. `price` accepts `null`/`undefined`. The price line is omitted when the price is missing, not finite or negative, and an invalid currency code no longer throws. A broken image shows an empty tile. An empty brand is omitted, brand and name get a `title`, and the price is pinned to the bottom so prices line up across a grid row.
- 3b71015: Move Button, Badge and ProductCard styles out of the TSX into per-component CSS files (`@apply` in `@layer components`), shipped inside `theme.css`. Components now render semantic classes (`lab-button`, `lab-button--outline`, `lab-button--size-sm`, …), and `buttonVariants` / `badgeVariants` / `productCardVariants` return those classes instead of Tailwind utilities. Props and the consumer setup are unchanged; a `className` utility still overrides component styles through the cascade layer. If you relied on `twMerge` stripping a component's utilities, or on the exact class string from `xxxVariants()`, check those call sites.
- 4ee9960: Add `Badge`, `ProductCard` and `ThemeProvider`, and restyle `Button`, ported from the next-app design system.
  
  - `Button`: new sizes `xs`, `icon-xs`, `icon-sm`, `icon-lg`; rounder corners and new heights. Existing props and variant names are unchanged. Also exports `buttonVariantOptions`, `buttonSizeOptions`, `ButtonVariant` and `ButtonSize`.
  - `Badge` (six variants) and `ProductCard` (image, brand, name, formatted price). Both support `asChild`.
  - `ThemeProvider` wraps `next-themes` (class strategy) and toggles dark mode with the `d` key.
  - `theme.css` now uses the next-app tokens: green primary, mauve neutrals, `sidebar-*` and `chart-*` colors, `--font-heading`, and a new radius scale.

### Patch Changes

- 521cd44: Button: the `outline` variant now keeps its muted fill when `aria-expanded` is set in dark mode. Previously `dark:bg-transparent` overrode it, so an open menu trigger looked unpressed.
