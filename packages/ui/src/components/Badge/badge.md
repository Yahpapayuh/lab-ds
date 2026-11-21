# Badge

## Purpose

A small, non-interactive label that shows a status, count or tag next to other content.

## When to use

- **Status** of an item in a list or table row, such as a member who is "Active", "Invited" or "Expired". Use a badge when the status needs to stand out while scanning a list.
- **Count** next to a heading, such as the number of members in a section. Show the number only, formatted for the user's locale, and make it clear what is being counted (the heading or label beside it).
- **Tags or categories**, shown as a wrapping row of short labels.
- **Short labels only:** one or two words, sentence case. For statuses, past tense often reads best ("Refunded", "Expired"). A badge is one line, never wraps, and is at most 10rem wide (or narrower if its container is).

### Writing and colour

- **Don't rely on colour alone.** The text must carry the meaning; the colour only reinforces it.
- **Be consistent.** The same status always gets the same variant everywhere in the product.
- **Use as few different statuses as possible.** Sometimes no badge at all is the clearest "normal" state.

## When not to use

- **To trigger an action.** Use `Button`. A badge has no click behaviour of its own.
- **As a link.** Badges that look like buttons or links confuse users, and industry guidance advises against making them interactive. TODO: decide whether the `link` variant and link badges should remain.
- **For long or important text that must be read in full.** Text past the width limit is cut off with an ellipsis. The full text appears in a tooltip on mouse hover, but keyboard and touch users can't open it. Keep status labels under about 20 characters so they never truncate.
- **For form validation messages.** Show errors next to the field. A badge isn't a form control, so its invalid state has no clear meaning. TODO: decide whether the invalid state should remain.
- **For plain descriptive information** that doesn't need to stand out. Use body text.
- **For labels users create or remove themselves.** These are chips, which this library doesn't have yet.
- TODO: no agreed limit on how many badges fit in one row. No source gives a number.

## Props and variants

| Prop | Values | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link` | `default` | Visual style, see below. |
| `asChild` | `true` / `false` | `false` | Renders the badge as its child element, for example a link (`<a>`), keeping the badge's look. Badges that are links get a hover style. See "When not to use". |
| `children` | text, optionally with a small icon before or after it | `"Badge"` in Storybook | The label. An empty label renders nothing. |

### Variants

| Variant | Look | Use in the stories |
| --- | --- | --- |
| `default` | Solid brand colour | Positive or active status ("Active") |
| `secondary` | Soft neutral fill | Pending status ("Invited") and counts |
| `outline` | Border only, no fill | Tags ("design", "frontend") |
| `destructive` | Light red tint with red text | Negative status ("Expired") |
| `ghost` | No fill or border until hover | TODO: no example of when to use it |
| `link` | Brand-coloured text, underline on hover | TODO: no example of when to use it, and interactive badges are discouraged (see above) |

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

## References

[Atlassian Lozenge](https://atlassian.design/components/lozenge/usage) · [Atlassian Badge](https://atlassian.design/components/badge/usage) · [Polaris Badge](https://shopify.dev/docs/api/app-home/web-components/feedback-and-status-indicators/badge) · [GOV.UK Tag](https://design-system.service.gov.uk/components/tag/) · [Carbon Tag](https://carbondesignsystem.com/components/tag/usage/)
