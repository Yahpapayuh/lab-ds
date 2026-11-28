---
name: review-ui
description: Review UI changes against the component docs, contracts and AGENTS.md, reporting pass, fail or can't check per checklist item with file:line evidence.
disable-model-invocation: true
---

# Review UI

A read-only review. You read the change and the docs, then write a report; the author makes every fix. Use only read tools and read-only `git`/`gh` commands, and leave the working tree exactly as you found it.

## 1. Find the change

The target is `$ARGUMENTS`: a PR number, branch, commit range or path. With no argument, review `git diff main...HEAD` plus uncommitted changes.

List every changed file that renders UI or styles it: `.tsx`, `.css`, stories, contracts, `examples/next/app/**`. Done when you have that list and the diff for each file.

## 2. Load the rules

- `AGENTS.md`, every time.
- For each lab-ds component the change uses or touches (Button, Badge, ProductCard, …): its `packages/ui/src/components/<Name>/<name>.md`, and `usage.do` / `usage.dont` in `apps/storybook/contracts/<name>.contract.json`. Usage rules live only in the contract.
- `packages/ui/src/styles/theme.css` for the token names.

Done when every component in the change has its `.md` and contract open.

## 3. Check each item

Give each item a **result**: `pass`, `fail` or `can't check`. Every result carries **evidence** as `path:line`: the offending line for a fail, the line that proves it for a pass, and for can't check, what is missing and what would settle it. A fail lists every violation, not the first one.

1. **Uses our Button and Badge.** Actions are `Button` and status/count/tag labels are `Badge`, imported from `@yuhpapayuh/lab-ds` (relative imports inside `packages/ui`). Fail on a raw `<button>`, a styled `<a>` acting as a button, or a hand-rolled pill `<span>` that should be one of ours.
2. **Only documented props.** Every prop and value passed to a lab-ds component appears in its `.md` Props table. Deprecated values (Badge `ghost`, `link`) count as a fail with the replacement the `.md` names.
3. **Tokens only.** Colours, radii and fonts come from theme tokens (`bg-primary`, `text-muted-foreground`, `var(--border)`). Fail on raw colours (hex, `rgb`, `oklch(` literals, Tailwind palette classes like `bg-blue-500`), arbitrary values standing in for a token, and new tokens missing from any of `:root`, `.dark` or `@theme inline`.
4. **Follows our Do/Don't.** Check each use against every `usage.do` and `usage.dont` rule of that component. Cite the rule by its `id` alongside the code line.
5. **Three states and Thai fit.** Any screen showing fetched or variable data handles **loading**, **empty** and **error**, each rendered, not blank. Thai fit: Thai text renders whole, with stacked marks unclipped (no tight `line-height` with `overflow: hidden` on text), Thai labels fit their component's width rules, and prices, counts and screen-reader labels use `th-TH` and Thai copy where the page is Thai. Static reading covers clipping CSS and props; mark visual fit `can't check` unless a story or screenshot shows it.
6. **AI listed reads and gaps.** The author's notes (PR body, commit messages, or the change summary passed in) list which `<name>.md` files were read and any **gaps**: a prop, variant or token the work needed that the docs don't list. Cross-check: every component in the change appears in the read list, and every undocumented prop or token you found in items 2–3 appears as a gap. With no notes to read, this item is `can't check`.

Done when all six items have a result with evidence.

## 4. Report

One table, then the details:

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Uses our Button and Badge | pass / fail / can't check | `path:line` |

Under the table, one section per `fail` or `can't check` item: each violation with `path:line`, the doc rule it breaks (`<name>.md` section or contract `usage` id), and the fix the author should make. The report is the whole output.
