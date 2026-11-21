# Badge

## Purpose

A small, non-interactive label that shows a status, count or tag next to other content.

<!-- usage -->
## When to use / When not to use

The usage rules live in one place: `usage` in [`apps/storybook/contracts/badge.contract.json`](../../../../../apps/storybook/contracts/badge.contract.json), where the Contract page checks them against the props. The Guidelines page in Storybook shows them here. Read them there; this guide doesn't repeat them.
<!-- /usage -->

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
| `ghost` | No fill or border until hover | **Deprecated**, removed in the next major version. With no fill or border it reads as plain text, and its hover suggests it can be clicked. Use `secondary` for low-emphasis labels and counts, or plain text. |
| `link` | Brand-coloured text, underline on hover | **Deprecated**, removed in the next major version. Badges shouldn't look interactive: use `Button variant="link"` or a plain link. |

### States

- **Hover:** only badges that are links change on hover, except `ghost` and `link`, which always do.
- **Keyboard focus:** a focus ring, when the badge is focusable (for example a link).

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

Size comes from Tailwind's scale, not Badge-specific tokens: `--text-xs` for the label, and `--spacing` for the 20px height (5 × `--spacing`), padding and 12px icons. Change those in your `@theme` to rescale every component together, or pass a `className` to resize one badge.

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
