# Button

## Purpose

Triggers an action or event, such as saving, confirming, cancelling or opening a menu.

## When to use

- **Actions on a page, dialog, form or toolbar.** Use one `default` (primary) button per context for the main action.
- **Pairs of actions,** as in a dialog: `outline` for the secondary choice ("Cancel") next to a `default` primary ("Save").
- **Toolbars:** `default` for the main action and `ghost` for the others, in a smaller size.
- **Icon-only actions,** using a square `icon-*` size. These must have an accessible label.
- **A link that should look like a button:** render it as the link with `asChild`.
- **Labels of any length or language.** Text buttons wrap onto more lines instead of overflowing their row.

## When not to use

- **Navigating to another page when a plain text link would do.** If it must look like a button, use `asChild` with a real link rather than a button that changes the page.
- **Showing a status or tag.** Use `Badge`.
- **Several `default` buttons competing in one area.** Pick one primary action and use `secondary`, `outline` or `ghost` for the rest.
- TODO: guidance on when to choose `secondary` over `outline`. The stories use both for secondary actions without saying why.
- TODO: guidance on when to use the `link` variant instead of a real text link.

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link` | `default` | Visual prominence, see below. |
| `size` | `xs`, `sm`, `default`, `lg`, `icon-xs`, `icon-sm`, `icon`, `icon-lg` | `default` | Height, padding and icon size. `icon-*` sizes are square and hold a single icon. |
| `disabled` | `true` / `false` | `false` | Faded and not clickable. |
| `asChild` | `true` / `false` | `false` | Renders the button as the element you pass in, usually a link (`<a href="…">`), keeping the button's look. |
| `children` | text, optionally with an icon before or after it | `"Button"` in Storybook | The label. |

Any standard button setting (type, click handler, accessible label) also works.

### Variants

| Variant | Look | Use in the stories |
| --- | --- | --- |
| `default` | Solid brand colour | Primary action ("Save", "New") |
| `secondary` | Soft neutral fill | Lower-priority action in a sidebar |
| `outline` | Border on the page background | Secondary choice in a dialog ("Cancel") |
| `ghost` | No fill or border until hover | Less important toolbar actions ("Share", "Export") |
| `destructive` | Light red tint with red text | TODO: no story shows it in context. Presumably delete and other irreversible actions. |
| `link` | Brand-coloured text, underline on hover | TODO: no story shows it in context |

### Sizes

| Size | Height | Use in the stories |
| --- | --- | --- |
| `xs` | 24px minimum | Small secondary action under a full-width button |
| `sm` | 28px minimum | Toolbar buttons |
| `default` | 32px minimum | Dialog actions |
| `lg` | 36px minimum | Full-width main action in a sidebar |
| `icon-xs`, `icon-sm`, `icon`, `icon-lg` | 24, 28, 32 and 36px square | Icon-only buttons |

Text sizes grow taller when a long label wraps. Icon sizes always stay square.

### States

- **Hover:** each variant darkens or gains a fill.
- **Pressed:** shifts down by 1px, except buttons that open a menu.
- **Keyboard focus:** a focus ring. `destructive` uses a red ring.
- **Disabled:** 50% opacity, not clickable.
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

Type size and spacing are fixed rather than tokenised: small medium-weight text (extra-small at `xs`), 16px icons (12px at `xs` and `icon-xs`). TODO: confirm whether these should become design tokens.

## Example

From the `StressTest` story (`apps/storybook/stories/stress/pages.tsx`): the actions of a confirm dialog.

```tsx
import { Button } from "@yuhpapayuh/lab-ds";

<div>
  <Button variant="outline">Cancel</Button>
  <Button>Save</Button>
</div>
```
