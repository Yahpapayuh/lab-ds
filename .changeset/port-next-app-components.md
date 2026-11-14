---
"@yuhpapayuh/lab-ds": minor
---

Add `Badge`, `ProductCard` and `ThemeProvider`, and restyle `Button`, ported from the next-app design system.

- `Button`: new sizes `xs`, `icon-xs`, `icon-sm`, `icon-lg`; rounder corners and new heights. Existing props and variant names are unchanged. Also exports `buttonVariantOptions`, `buttonSizeOptions`, `ButtonVariant` and `ButtonSize`.
- `Badge` (six variants) and `ProductCard` (image, brand, name, formatted price). Both support `asChild`.
- `ThemeProvider` wraps `next-themes` (class strategy) and toggles dark mode with the `d` key.
- `theme.css` now uses the next-app tokens: green primary, mauve neutrals, `sidebar-*` and `chart-*` colors, `--font-heading`, and a new radius scale.
