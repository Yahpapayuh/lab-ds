# Button

## Purpose

Triggers an action or event, such as saving, confirming, cancelling or opening a menu.

## When to use

- **Actions on a page, dialog, form or toolbar.** Use one `default` (primary) button per view or region for the main action.
- **Pairs of actions,** as in a dialog: `outline` for the alternative ("Cancel") next to a `default` primary ("Save"). Put the primary on the right in dialogs and step-by-step flows.
- **A lower-priority action that stands on its own,** such as a secondary action in a sidebar: `secondary`.
- **Toolbars:** `default` for the main action and `ghost` for the others, in a smaller size.
- **Icon-only actions,** using a square `icon-*` size. These must have an accessible label, and should show a tooltip with that label so sighted users can learn the icon too.
- **A link that should look like a button:** render it as the link with `asChild`. Assistive technology announces links and buttons differently, so navigation should always be a real link.
- **Labels of any length or language.** Text buttons wrap onto more lines instead of overflowing their row. Don't shorten labels to fit.

### Writing labels

- Start with a verb and say what happens: "Save changes", "Delete project". Avoid vague labels like "OK" or "Submit".
- Use sentence case and keep it short (two or three words where possible).

## When not to use

- **Navigating to another page when a plain text link would do.** If it must look like a button, use `asChild` with a real link rather than a button that changes the page.
- **Showing a status or tag.** Use `Badge`.
- **Several `default` buttons competing in one area.** Pick one primary action and use `secondary`, `outline` or `ghost` for the rest.
- **`link` variant for navigation.** Use `link` only for an in-page action that should look low-emphasis. For going somewhere, use a real link.
- **Disabling a form's submit button until the form is valid.** Keep it clickable and explain what's wrong with field validation instead. Disabled buttons have low contrast and don't tell users why they can't continue. Don't attach a tooltip to a disabled button: it can't be reached by keyboard.
- **`destructive` as the default or only highlighted action,** or as an icon-only button. A dangerous action should always have a text label that names the consequence.
- TODO: there is no loading state. Guidance elsewhere is to show progress inside the button and block repeat clicks while an action runs; decide whether Button should support this.

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link` | `default` | Visual prominence, see below. |
| `size` | `xs`, `sm`, `default`, `lg`, `icon-xs`, `icon-sm`, `icon`, `icon-lg` | `default` | Height, padding and icon size. `icon-*` sizes are square and hold a single icon. |
| `disabled` | `true` / `false` | `false` | Faded and not clickable. Use sparingly, see above. |
| `asChild` | `true` / `false` | `false` | Renders the button as the element you pass in, usually a link (`<a href="…">`), keeping the button's look. |
| `children` | text, optionally with an icon before or after it | `"Button"` in Storybook | The label. |

Any standard button setting (type, click handler, accessible label) also works.

### Variants

| Variant | Look | When to use |
| --- | --- | --- |
| `default` | Solid brand colour | The primary action ("Save", "New"). One per view or region. |
| `secondary` | Soft neutral fill | A lower-priority action that can stand alone (sidebar action in the stories). |
| `outline` | Border on the page background | The alternative in a pair, usually "Cancel" (dialog in the stories). |
| `ghost` | No fill or border until hover | Less important toolbar actions ("Share", "Export"). |
| `destructive` | Light red tint with red text | Rare, serious, hard-to-undo actions such as delete, usually as the final confirm step. Colour alone isn't enough: the label must say what will happen. TODO: no story shows it in context. |
| `link` | Brand-coloured text, underline on hover | Low-emphasis in-page actions. TODO: no story shows it in context. |

### Sizes

| Size | Height | Use in the stories |
| --- | --- | --- |
| `xs` | 24px minimum | Small secondary action under a full-width button |
| `sm` | 28px minimum | Toolbar buttons |
| `default` | 32px minimum | Dialog actions |
| `lg` | 36px minimum | Full-width main action in a sidebar |
| `icon-xs`, `icon-sm`, `icon`, `icon-lg` | 24, 28, 32 and 36px square | Icon-only buttons |

Text sizes grow taller when a long label wraps. Icon sizes always stay square.

Every size meets the WCAG AA minimum target of 24×24px. None reach the 44×44px recommended for touch (WCAG AAA, Apple), so give small buttons space around them on touch screens. TODO: decide whether a touch-sized option is needed.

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

## References

[WAI-ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) · [WCAG 2.5.8 Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Carbon](https://carbondesignsystem.com/components/button/usage/) · [Atlassian](https://atlassian.design/components/button/usage) · [GOV.UK](https://design-system.service.gov.uk/components/button/) · [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/buttons)
