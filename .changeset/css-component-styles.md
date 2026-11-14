---
"@yuhpapayuh/lab-ds": minor
---

Move Button, Badge and ProductCard styles out of the TSX into per-component CSS files (`@apply` in `@layer components`), shipped inside `theme.css`. Components now render semantic classes (`lab-button`, `lab-button--outline`, `lab-button--size-sm`, …), and `buttonVariants` / `badgeVariants` / `productCardVariants` return those classes instead of Tailwind utilities. Props and the consumer setup are unchanged; a `className` utility still overrides component styles through the cascade layer. If you relied on `twMerge` stripping a component's utilities, or on the exact class string from `xxxVariants()`, check those call sites.
