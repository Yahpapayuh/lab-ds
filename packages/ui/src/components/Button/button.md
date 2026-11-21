# Button

## Purpose

Triggers an action or event, such as saving, confirming, cancelling or opening a menu.

<!-- usage -->
## When to use / When not to use

The usage rules live in one place: `usage` in [`apps/storybook/contracts/button.contract.json`](../../../../../apps/storybook/contracts/button.contract.json), where the Contract page checks them against the props. The Guidelines page in Storybook shows them here. Read them there; this guide doesn't repeat them.
<!-- /usage -->

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link` | `default` | Visual prominence, see below. |
| `size` | `xs`, `sm`, `default`, `lg`, `icon-xs`, `icon-sm`, `icon`, `icon-lg` | `default` | Height, padding and icon size. `icon-*` sizes are square and hold a single icon. |
| `disabled` | `true` / `false` | `false` | Faded and not clickable. Use sparingly, see above. |
| `loading` | `true` / `false` | `false` | Shows a spinner over the label while an action runs. The button keeps its width, stays focusable and ignores clicks. |
| `asChild` | `true` / `false` | `false` | Renders the button as the element you pass in, usually a link (`<a href="…">`), keeping the button's look. |
| `children` | text, optionally with an icon before or after it | `"Button"` in Storybook | The label. |

Any standard button setting (type, click handler, accessible label) also works.

### Variants

| Variant | Look | Typical use |
| --- | --- | --- |
| `default` | Solid brand colour | The primary action ("Save", "New"). |
| `secondary` | Soft neutral fill | A lower-priority action that can stand alone (sidebar action in the stories). |
| `outline` | Border on the page background | The alternative in a pair, usually "Cancel" (dialog in the stories). |
| `ghost` | No fill or border until hover | Less important toolbar actions ("Share", "Export"). |
| `destructive` | Light red tint with red text | Rare, serious, hard-to-undo actions such as delete, usually as the final confirm step (`DestructiveConfirm` story). |
| `link` | Brand-coloured text, underline on hover | Low-emphasis in-page actions, such as "Undo" in a line of text (`LinkInText` story). |

### Sizes

| Size | Height | Use in the stories |
| --- | --- | --- |
| `xs` | 24px minimum | Small secondary action under a full-width button |
| `sm` | 28px minimum | Toolbar buttons |
| `default` | 32px minimum | Dialog actions |
| `lg` | 36px minimum | Full-width main action in a sidebar |
| `icon-xs`, `icon-sm`, `icon`, `icon-lg` | 24, 28, 32 and 36px square | Icon-only buttons |

Text sizes grow taller when a long label wraps. Icon sizes always stay square.

Every size meets the WCAG AA minimum target of 24×24px. None reach the 44×44px recommended for touch (WCAG AAA, Apple), and there is no touch size: a separate size would only fit touch-first screens and make every other layout taller. See the `touch-targets` usage rule for what to do on touch screens.

### States

- **Hover:** each variant darkens or gains a fill.
- **Pressed:** shifts down by 1px, except buttons that open a menu.
- **Keyboard focus:** a focus ring. `destructive` uses a red ring.
- **Disabled:** 50% opacity, not clickable.
- **Loading:** a spinner in the text colour replaces the label and icons, which stay in place so the width doesn't change. Sets `aria-busy` and `aria-disabled`; clicks, form submits and link navigation are blocked.
- **Invalid:** a red border and ring.
- **Expanded** (while the menu it opens is showing): `outline`, `secondary` and `ghost` keep their hover look.

## Tokens used

All colours come from the theme, so buttons follow light and dark mode and any consumer theme.

| Variant | Background | Text | Border |
| --- | --- | --- | --- |
| `default` | `--primary` (80% on hover) | `--primary-foreground` | none |
| `secondary` | `--secondary` (mixed 5% toward `--foreground` on hover) | `--secondary-foreground` | none |
| `outline` | `--background`, transparent in dark mode (`--muted` on hover; `--input` at 30% on hover in dark mode) | inherits, `--foreground` on hover | `--border` |
| `ghost` | none (`--muted` on hover, 50% in dark mode) | inherits, `--foreground` on hover | none |
| `destructive` | `--destructive` at 10%, 20% on hover (20% / 30% in dark mode) | `--destructive` | none |
| `link` | none | `--primary` | none |

Shared tokens:

- **Corner radius:** `--radius` × 1.8.
- **Focus:** `--ring` for the border and the ring at 30%. `destructive` uses `--destructive` instead.
- **Invalid:** `--destructive` for the border and ring.

Type size and spacing come from Tailwind's scale, not Button-specific tokens: `--text-sm` for the label (`--text-xs` at `xs`), and `--spacing` for heights, padding and icons (16px icons are 4 × `--spacing`, 12px at `xs` and `icon-xs`). Change those in your `@theme` to rescale every component together, or pass a `className` to resize one button.

## Example

From the `StressTest` story (`apps/storybook/stories/stress/pages.tsx`): the actions of a confirm dialog.

```tsx
import { Button } from "@yuhpapayuh/lab-ds";

<div>
  <Button variant="outline">Cancel</Button>
  <Button>Save</Button>
</div>
```

## References

[WAI-ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) · [WCAG 2.5.8 Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Carbon](https://carbondesignsystem.com/components/button/usage/) · [Atlassian](https://atlassian.design/components/button/usage) · [GOV.UK](https://design-system.service.gov.uk/components/button/) · [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/buttons)
