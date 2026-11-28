# @yuhpapayuh/lab-ds

A React + TypeScript design system built on [shadcn/ui](https://ui.shadcn.com), [Radix](https://www.radix-ui.com) and [Tailwind CSS v4](https://tailwindcss.com).

- Components ship compiled (ESM + CJS + types), so you import them instead of copying source.
- All colours come from CSS variables, so the components follow your theme and dark mode.
- Works in Next.js App Router: the bundle is marked `"use client"`, so you can render components from Server Components.

## Requirements

- React 19 (`react` and `react-dom` `^19`)
- Tailwind CSS v4

## Install

```bash
npm install @yuhpapayuh/lab-ds
```

`react`, `react-dom` and `tailwindcss` are peer dependencies. If your app doesn't have them yet:

```bash
npm install react@^19 react-dom@^19 tailwindcss@^4
```

With pnpm or Yarn, use `pnpm add` or `yarn add` instead.

## Set up styles

Add two imports to your main CSS file, in this order:

```css
@import "tailwindcss";
@import "@yuhpapayuh/lab-ds/theme.css";
```

`theme.css` defines the design tokens (`--primary`, `--muted-foreground`, …) for light and dark mode, and every component's styles. Your Tailwind build compiles them, so you don't need to add the package to `@source`.

The package doesn't load a font. Define `--font-sans` (and `--font-heading`) in your own CSS, for example `:root { --font-sans: "Inter", sans-serif; }` or the variable `next/font` gives you. Without it, text falls back to the browser's default font.

## Usage

```tsx
import { Badge, Button } from "@yuhpapayuh/lab-ds";

export function Toolbar() {
  return (
    <div className="flex items-center gap-2">
      <Button>Save</Button>
      <Button variant="outline">Cancel</Button>
      <Badge variant="secondary">Draft</Badge>
    </div>
  );
}
```

### Dark mode

Wrap your app in `ThemeProvider` (built on [next-themes](https://github.com/pacocoursey/next-themes)). It toggles the `dark` class on `<html>` and follows the system setting by default. Pressing <kbd>D</kbd> outside a text field toggles light and dark.

```tsx
// app/layout.tsx
import { ThemeProvider } from "@yuhpapayuh/lab-ds";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

It accepts every next-themes prop, for example `defaultTheme="light"`. The props type is exported as `ThemeProviderProps`.

## Components

### Button

```tsx
<Button variant="default" size="default">Save</Button>
<Button loading>Saving…</Button>
<Button asChild variant="link">
  <a href="/docs">Read the docs</a>
</Button>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link` | `default` |
| `size` | `xs`, `sm`, `default`, `lg`, `icon-xs`, `icon-sm`, `icon`, `icon-lg` | `default` |
| `loading` | `boolean`: shows a spinner, keeps the width, ignores clicks | `false` |
| `disabled` | `boolean` | `false` |
| `asChild` | `boolean`: renders as the child element, e.g. a link | `false` |

Every native `<button>` attribute also works. `icon-*` sizes are square and hold one icon, so give them an `aria-label`.

### Badge

```tsx
<Badge>New</Badge>
<Badge variant="destructive">Out of stock</Badge>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `destructive` | `default` |
| `asChild` | `boolean` | `false` |

### ProductCard

```tsx
import Link from "next/link";

<ProductCard
  image="/shoes.jpg"
  productName="Trail Runner"
  brandName="Acme"
  price={2990}
  compareAtPrice={3590}
  rating={4.5}
  reviewCount={1200}
  currency="THB"
  locale="th-TH"
  link={<Link href="/products/trail-runner" />}
/>
```

| Prop | Notes |
| --- | --- |
| `image`, `productName`, `brandName` | Required. Pass `brandName=""` to hide the brand line. |
| `price`, `compareAtPrice` | Numbers. `compareAtPrice` is shown struck through when it is above `price`. |
| `rating`, `reviewCount` | Rating from 0 to 5, shown with a star. |
| `currency`, `locale` | Price and number format. Defaults `USD` and `en-US`. |
| `link` | An empty link element. Makes the whole card clickable through the product name. |
| `imageAlt`, `imageLoading` | Image alt text (defaults to the product name) and `lazy` / `eager` loading. |
| `compareAtPriceLabel`, `ratingLabel` | Screen-reader text. Set them in your page's language. |

## Customising

- **Theme:** override the CSS variables after the import, for example `:root { --primary: oklch(0.55 0.2 260); }` and the same under `.dark`.
- **One instance:** pass `className`. Your Tailwind utilities win over the component styles, for example `<Button className="w-full">`.
- **Variants elsewhere:** `buttonVariants`, `badgeVariants` and `productCardVariants` return the class names for a variant, so a non-button element can look like a button.
- **Class merging:** `cn()` combines class names and resolves Tailwind conflicts (clsx + tailwind-merge).

## Component guides

Each component has a guide with its props, variants, states, tokens and when (not) to use it. They ship with the package:

```
node_modules/@yuhpapayuh/lab-ds/dist/docs/button.md
node_modules/@yuhpapayuh/lab-ds/dist/docs/badge.md
node_modules/@yuhpapayuh/lab-ds/dist/docs/product-card.md
```

Changes between versions are in [CHANGELOG.md](./CHANGELOG.md).

## License

[MIT](./LICENSE)
