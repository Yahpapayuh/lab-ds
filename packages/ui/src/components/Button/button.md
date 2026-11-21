# Button

Triggers an action or event. Use one `default` (primary) button per context.

```tsx
import { Button } from "@yuhpapayuh/lab-ds";

<Button>Save</Button>
```

## Files

| File | Purpose |
| --- | --- |
| `Button.tsx` | Markup and behaviour. `cva` maps props to semantic class names. |
| `Button.css` | All styles, as `@apply` rules inside `@layer components`. |
| `index.ts` | Public re-exports. |
| `Button.test.tsx` | Vitest + React Testing Library tests. |

Stories live in `apps/storybook/stories/`, contracts in `apps/storybook/contracts/button.contract.json` and `button.tokens.json`.

## Exports

| Name | Kind | Description |
| --- | --- | --- |
| `Button` | component | The button. |
| `buttonVariants` | function | `cva` function returning the class names for `{ variant, size }`. Use it to style a non-button element like a button. |
| `buttonVariantOptions` | `readonly` array | Every `variant` value. |
| `buttonSizeOptions` | `readonly` array | Every `size` value. |
| `ButtonProps` | type | Props of `Button`. |
| `ButtonVariant` | type | Union of `variant` values. |
| `ButtonSize` | type | Union of `size` values. |

## Props

`ButtonProps` extends `React.ComponentProps<"button">`, so every native button attribute (`type`, `onClick`, `disabled`, `aria-*`, `ref`, …) is accepted.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "link"` | `"default"` | Visual prominence of the action. |
| `size` | `"xs" \| "sm" \| "default" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` | `"default"` | Height, padding and icon size. `icon-*` sizes are square and hold a single icon. |
| `asChild` | `boolean` | `false` | Render the single child element (e.g. an `<a>`) instead of a `<button>`, merging props and styles onto it (Radix `Slot`). |
| `className` | `string` | | Merged after the component classes with `cn()`. |

### Variants

| Value | Class | Look |
| --- | --- | --- |
| `default` | `lab-button--default` | `bg-primary`, `text-primary-foreground` |
| `secondary` | `lab-button--secondary` | `bg-secondary`, `text-secondary-foreground` |
| `outline` | `lab-button--outline` | `border-border`, `bg-background` (transparent in dark) |
| `ghost` | `lab-button--ghost` | No background until hover (`bg-muted`) |
| `destructive` | `lab-button--destructive` | `bg-destructive/10`, `text-destructive` |
| `link` | `lab-button--link` | `text-primary`, underline on hover |

### Sizes

| Value | Class | Dimensions |
| --- | --- | --- |
| `xs` | `lab-button--size-xs` | `min-h-6`, `px-2.5`, `text-xs`, 12px icons |
| `sm` | `lab-button--size-sm` | `min-h-7`, `px-3` |
| `default` | `lab-button--size-default` | `min-h-8`, `px-3` |
| `lg` | `lab-button--size-lg` | `min-h-9`, `px-4` |
| `icon-xs` | `lab-button--size-icon-xs` | `size-6`, 12px icons |
| `icon-sm` | `lab-button--size-icon-sm` | `size-7` |
| `icon` | `lab-button--size-icon` | `size-8` |
| `icon-lg` | `lab-button--size-icon-lg` | `size-9` |

Text sizes use `min-h-*`, so a long or translated label may wrap instead of overflowing its row. Icon sizes stay square.

## Rendered attributes

| Attribute | Value |
| --- | --- |
| `data-slot` | `"button"` |
| `data-variant` | the `variant` prop |
| `data-size` | the `size` prop |
| `class` | `group/button lab-button lab-button--<variant> lab-button--size-<size>` + `className` |

`group/button` is a marker with no styles: children can use `group-hover/button:` etc.

## States

| State | Trigger | Style |
| --- | --- | --- |
| hover | pointer over | Per variant (`hover:` rules) |
| active | press | `translate-y-px` (skipped when `aria-haspopup` is set) |
| focus-visible | keyboard focus | `border-ring` + `ring-3 ring-ring/30` (destructive uses destructive ring) |
| disabled | `disabled` | `opacity-50`, `pointer-events-none` |
| aria-invalid | `aria-invalid="true"` | `border-destructive` + destructive ring |
| aria-expanded | `aria-expanded="true"` | `outline`, `secondary`, `ghost` keep their hover look while a menu is open |

## Icons

Any `<svg>` inside gets `size-4` (or `size-3` at `xs` / `icon-xs`) unless it already has a `size-*` class, plus `shrink-0` and `pointer-events-none`. Mark leading or trailing icons with `data-icon` so the padding on that side is tightened:

```tsx
<Button>
  <PlusIcon data-icon="inline-start" />
  New item
</Button>

<Button variant="outline">
  Next
  <ArrowRightIcon data-icon="inline-end" />
</Button>
```

## Examples

```tsx
// Variants and sizes
<Button variant="secondary" size="sm">Cancel</Button>
<Button variant="destructive">Delete</Button>

// Icon-only: always give it an accessible name
<Button size="icon" aria-label="Settings">
  <SettingsIcon />
</Button>

// As a link
<Button asChild variant="link">
  <a href="/docs">Read the docs</a>
</Button>

// Style another element like a button
<a href="/signup" className={buttonVariants({ variant: "outline", size: "lg" })}>
  Sign up
</a>

// Override styles: utilities beat the components layer
<Button className="w-full">Continue</Button>
```

## Accessibility

- Renders a native `<button>` (role `button`). Pass `type="submit"` / `type="button"` explicitly inside forms.
- Focus ring shows only on keyboard focus (`:focus-visible`).
- Minimum hit area is 24px (`xs` / `icon-xs`); prefer `default` or larger for touch.
- Icon-only buttons require `aria-label` (or visually hidden text).
- With `asChild`, the child element supplies the semantics; use a real `<a href>` for navigation.
- Colour pairs come from theme tokens and target WCAG AA contrast.

## Styling rules

- All styles are in `Button.css`; never add Tailwind classes to `Button.tsx`.
- Modifier selectors stay single-class so the base rule's `:focus-visible` and `[aria-invalid]` styles out-specify a variant's resting colours.
- Use only token utilities (`bg-primary`, `text-muted-foreground`), never raw colours.
- Adding or renaming a variant or size means updating `Button.tsx`, `Button.css`, `theme.test.ts`, the Storybook story, both contract JSON files, and adding a changeset (renames/removals are breaking).
