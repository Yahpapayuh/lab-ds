# Badge

## Purpose

A small, non-interactive label that shows a status, count or tag next to other content.

## When to use

- **Status** of an item in a list or table row, such as a member who is "Active", "Invited" or "Expired".
- **Count** next to a heading, such as the number of members in a section.
- **Tags or categories**, shown as a wrapping row of short labels.
- **Short labels only.** A badge is one line, never wraps, and is at most 10rem wide (or narrower if its container is). Longer text is cut off with an ellipsis, and the full text appears in a tooltip on hover.

## When not to use

- **To trigger an action.** Use `Button`. A badge has no click behaviour of its own.
- **For long or important text that must be read in full.** It will be truncated. Put it in body text instead.
- **For form validation messages.** TODO: a badge can show an invalid state, but no story or doc says when that is appropriate.
- TODO: guidance on badge vs. a plain text label, and on how many badges are reasonable in one row.

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link` | `default` | Visual style, see below. |
| `asChild` | `true` / `false` | `false` | Renders the badge as its child element, for example a link (`<a>`), keeping the badge's look. Badges that are links get a hover style. |
| `children` | text, optionally with a small icon before or after it | `"Badge"` in Storybook | The label. An empty label renders nothing. |

### Variants

| Variant | Look | Use in the stories |
| --- | --- | --- |
| `default` | Solid brand colour | Positive or active status ("Active") |
| `secondary` | Soft neutral fill | Pending status ("Invited") and counts |
| `outline` | Border only, no fill | Tags ("design", "frontend") |
| `destructive` | Light red tint with red text | Negative status ("Expired") |
| `ghost` | No fill or border until hover | TODO: no example of when to use it |
| `link` | Brand-coloured text, underline on hover | TODO: no example of when to use it. Probably meant for badges rendered as links with `asChild`, but unconfirmed. |

### States

- **Hover:** only badges that are links change on hover, except `ghost` and `link`, which always do.
- **Keyboard focus:** a focus ring, when the badge is focusable (for example a link).
- **Invalid:** a red border and ring.

## Tokens used

All colours come from the theme, so badges follow light and dark mode and any consumer theme.

| Variant | Background | Text | Border |
| --- | --- | --- | --- |
| `default` | `--primary` (80% on link hover) | `--primary-foreground` | none |
| `secondary` | `--secondary` (80% on link hover) | `--secondary-foreground` | none |
| `outline` | none (`--muted` on link hover) | `--foreground` (`--muted-foreground` on link hover) | `--border` |
| `ghost` | none (`--muted` on hover, 50% in dark mode) | inherits surrounding text (`--muted-foreground` on hover) | none |
| `destructive` | `--destructive` at 10% (20% in dark mode, 20% on link hover) | `--destructive` | none |
| `link` | none | `--primary` | none |

Shared tokens:

- **Corner radius:** `--radius` × 1.8 (fully rounded at badge height).
- **Focus:** `--ring` for the border and the ring at 50%. `destructive` uses `--destructive` for the ring instead.
- **Invalid:** `--destructive` for the border and ring.

Size is fixed rather than tokenised: 20px tall, extra-small medium-weight text, 12px icons. TODO: confirm whether these should become design tokens.

## Example

From the `StressTest` story (`apps/storybook/stories/stress/pages.tsx`), simplified to one member and its tags:

```tsx
import { Badge } from "@yuhpapayuh/lab-ds";

<header>
  <h2>Workspace members</h2>
  <Badge variant="secondary">3</Badge>
</header>

<li>
  <span>Jane Doe</span>
  <Badge variant="default">Active</Badge>
</li>

<footer>
  <Badge variant="outline">design</Badge>
  <Badge variant="outline">frontend</Badge>
</footer>
```
