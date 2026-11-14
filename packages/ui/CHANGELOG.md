# @yuhpapayuh/lab-ds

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
