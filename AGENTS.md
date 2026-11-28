# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor, etc.) working in this repository.

## What this is

`lab-ds` (npm: `@yuhpapayuh/lab-ds`) is a public React + TypeScript design system published to npm as a **compiled package**. Consumers install it and import components (`import { Button } from "@yuhpapayuh/lab-ds"`). Components are based on [shadcn/ui](https://ui.shadcn.com) source, but this is *not* a shadcn registry: consumers never copy our source.

Stack: pnpm workspace · tsup · Tailwind CSS v4 · Radix (`radix-ui`) · class-variance-authority · Storybook · Vitest + React Testing Library · Changesets · Next.js (example consumer app). React 19 only (peer `^19`), so components take `ref` as a normal prop and never use `forwardRef`.

Layout: the repo root is a private pnpm workspace root (it only holds root scripts, `.changeset/` and `@changesets/cli`). The published package lives in `packages/ui/`. `apps/storybook/` (Storybook) and `examples/next/` (Next.js) are private apps that consume it. Paths below under Architecture and Packaging are relative to `packages/ui/`.

## Commands

Run from the repo root. Root scripts forward to a workspace package with `pnpm --filter <name> <script>` (`@yuhpapayuh/lab-ds` for the library, `@lab-ds/storybook` for Storybook).

```bash
pnpm install
pnpm dev              # Storybook (apps/storybook) on :6006, the main dev loop
pnpm build-storybook  # static Storybook → apps/storybook/storybook-static/
pnpm build            # tsup → packages/ui/dist/ (ESM + CJS + .d.ts) and copies dist/theme.css
pnpm typecheck        # tsc --noEmit in packages/ui and apps/storybook
pnpm lint
pnpm test             # vitest run
pnpm pack:dry         # list the files the package would publish
pnpm changeset        # record a release note for any user-facing change

# single file / single test (vitest runs inside packages/ui)
pnpm -C packages/ui vitest run src/components/Button/Button.test.tsx
pnpm -C packages/ui vitest run -t "renders disabled"

# Next.js example app (consumes the built dist/, so build first)
pnpm build --watch    # terminal 1
pnpm example:dev      # terminal 2
pnpm example:build    # check the package in a production Next.js build
```

pnpm only runs dependency install scripts listed under `allowBuilds` in `pnpm-workspace.yaml`. If an install fails with `ERR_PNPM_IGNORED_BUILDS`, approve the package with `pnpm approve-builds <pkg>`.

## Architecture

- `src/components/<Name>/`: one folder per component family, adapted from shadcn. `<Name>.tsx` holds markup and behaviour only, `<Name>.css` holds all its styles, `index.ts` re-exports the public names, `<name>.md` documents the component, and `<Name>.test.tsx` is colocated (tsup only bundles what `src/index.ts` imports, so tests never reach `dist/`). Stories live in `apps/storybook`, not here.
- **Read `<name>.md` first.** Before building, changing or reviewing UI with a component (its TSX, CSS, tests, stories, contracts, or any screen that uses it), read its `src/components/<Name>/<name>.md` (e.g. `Button/button.md`) every time. It lists the props, variants, sizes, states, tokens, rendered attributes and the files that must change together. Use only the props, variants and tokens it documents; when you need one it doesn't list, stop and ask. If your change alters any of that, update the `.md` in the same PR. When the `.md` has a `<!-- usage -->` block, the usage rules (when to use, when not to use) live only in `usage` in the component's `apps/storybook/contracts/<name>.contract.json`: read them there and edit them there, keeping the `.md` to explanation.
- **Styling lives in CSS, not TSX.** Each `<Name>.css` defines semantic classes inside `@layer components` with `@apply`: a block `.lab-<name>`, parts `.lab-<name>__<part>`, and modifiers `.lab-<name>--<variant>` / `.lab-<name>--size-<size>`. The TSX `cva` only maps props to those class names, and the root gets `cn(xxxVariants({ … }), className)`. Keep modifier selectors to a single class: the base rule's state styles (`:focus-visible`, `[aria-invalid]`) must out-specify a variant's resting colours, and modifiers win over the base by source order. Consumer `className` overrides work because Tailwind's `utilities` layer beats `components`, not through tailwind-merge. `group/<name>` markers can't be `@apply`'d, so they stay in the `cva` base string. Never import the CSS from TSX.
- `src/lib/utils.ts`: `cn()` (clsx + tailwind-merge). Every component merges the consumer's `className` through it.
- `src/index.ts`: **the public API.** Anything not exported here is private. Removing or renaming an export, a prop, or a variant value is a breaking change (major changeset).
- `src/styles/theme.css`: design tokens as CSS variables (`:root` and `.dark`, OKLCH, shadcn names like `--primary`, `--muted-foreground`) mapped to Tailwind with `@theme inline`, plus the `dark` custom variant, then one `@import` per component stylesheet at the end (add a line for each new component). Published as `@yuhpapayuh/lab-ds/theme.css`, with those imports inlined by `scripts/bundle-theme-css.ts`. `theme.test.ts` compiles it with Tailwind, so a bad `@apply` or a variant with no CSS rule fails the tests (add new classes to its list). Storybook loads it through `apps/storybook/.storybook/preview.css`.

### Adapting shadcn components

shadcn source is written for apps, so these changes are needed before it can ship in a library:

- Replace `@/…` path aliases with relative imports (`../../lib/utils`).
- Import Radix from the single `radix-ui` package (`import { Slot } from "radix-ui"`), not `@radix-ui/react-*`.
- Move every Tailwind class from the TSX into `<Name>.css` as described above. Keep variants in `cva` (mapping to semantic class names) and export the component, its `xxxVariants` function and its props type, then add all three to `src/index.ts`.
- Style only with token-based utilities (`bg-primary`, `text-muted-foreground`) in the `@apply` rules. Never use raw colors, so consumers' themes keep working. A new token must be added to `:root`, `.dark` and `@theme inline` in `theme.css`.
- Keep the `data-slot` attributes that shadcn emits. Consumers target them.

### Packaging rules (easy to break)

- `react`, `react-dom` and `tailwindcss` are **peerDependencies** and external in `tsup.config.ts`. Radix, cva, clsx, tailwind-merge and next-themes are regular dependencies of `packages/ui`.
- The whole bundle starts with `"use client"`, added by the tsup `banner`. Don't put `"use client"` in source files (tsup strips it) and don't enable tsup's `treeshake` option: its rollup pass drops the banner and Next.js App Router consumers break. Check `head -1 dist/index.js` after build changes.
- **Consumer Tailwind setup is two imports:** `@import "tailwindcss";` and `@import "@yuhpapayuh/lab-ds/theme.css";`. `dist/theme.css` carries every component's `@apply` rules, which the consumer's Tailwind compiles against their tokens, so it needs no `@source` scanning of our JS. Don't move styles back into TSX class strings: nothing scans the package for them any more.
- In `package.json` `exports`, list `types` first in each condition. CSS is listed in `sideEffects` so bundlers don't drop it.

## Storybook (`apps/storybook`)

A private workspace app (`@lab-ds/storybook`) and the place to develop and document components. One `<Name>.stories.tsx` per component family in `apps/storybook/stories/`.

- Stories import only from `@yuhpapayuh/lab-ds`, so they can only use the public API. `.storybook/main.ts` aliases that name to `packages/ui/src/index.ts` (and `tsconfig.json` `paths` matches), so library edits hot-reload without a build.
- `.storybook/preview.css` is the consumer setup plus `@source` lines for the library source and the stories, and defines `--font-sans` (consumer apps normally supply it). Theme toolbar toggles the `.dark` class.
- Cover every prop with a control (Playground story) and every state: each variant and size, `disabled`, `aria-invalid`, `aria-expanded`, `asChild`. Use `play` functions from `storybook/test` for behaviour (clicks, focus, `asChild` output).
- Addons: docs (autodocs on by default) and a11y (violations show in the panel, `test: "todo"`).
- **Guidelines pages** (`stories/guidelines/<Name>.mdx`) render the component's `<name>.md` (imported with `?raw`) as a **Guidelines** page under **Components/<Name>**. The `.md` stays the single source: edit it, never the page. `Button.mdx` also swaps the `.md`'s `<!-- usage -->` block for the contract's `usage` rules (`withUsage` in `contracts/lib.ts`); copy it for each new component.

### Contracts (`apps/storybook/contracts`)

Each component has two JSON contracts, shown under **Contracts/<Name>** in Storybook (Button, Badge and ProductCard so far).

- `<name>.contract.json` (component level, validated by `contract.schema.json`): props with Figma and code bindings, states, anatomy, a11y and anchors. Anatomy values are component-token references such as `{button.variant.{variant}.background}`; `{variant}`/`{size}` stand for the prop value.
- `<name>.tokens.json` (component-token level, DTCG-style): every component token's `$value` aliases a semantic token (`{color.primary}`) or another component token. `$extensions.ds` holds the exact `css` from `theme.css`, the Tailwind `utility`, a `dark` override when dark mode differs, and a `verify` spec (props, state, content, CSS property, and `target`: root, `icon` or a part's `data-slot`) for checking it.
- The pages render the real component and compare computed styles with the contract in light and dark mode, plus enum values, defaults, semantics and docgen props. A ✗ means the contract and the code disagree: fix whichever is wrong. When a variant, size or class changes in a component, update both JSON files in the same PR.
- `button.tsx` wires a component's JSON to `ComponentContract` / `TokenContract`; copy it for the next component.

## Next.js example app (`examples/next`)

A Next.js App Router app in the pnpm workspace (`pnpm-workspace.yaml` lists `packages/*`, `apps/*` and `examples/*`). It installs the library as `"@yuhpapayuh/lab-ds": "workspace:*"` and sets `"private": true`, so it is never published. Its job is to be a real consumer:

- Import only from `@yuhpapayuh/lab-ds`, never from `../../packages/ui/src`. The app must exercise `dist/` and the `exports` map exactly as npm users would. A missing export or a broken `exports` entry should fail here first.
- `app/globals.css` uses the exact consumer Tailwind setup above. If that setup has to change, the consumer instructions in the README must change too.
- `app/page.tsx` renders components from a Server Component. `app/counter.tsx` is a Client Component with state and handlers. Add interactive components (Dialog, Dropdown, etc.) to both kinds of page. If one breaks with a "use client" error, the fix belongs in the library build, not in the example.
- Storybook (`apps/storybook`) stays the place to develop and document components. The example app is for integration checks only. Keep it small.

## Releases

Every PR with a user-facing change includes a changeset (`pnpm changeset`). Changesets bumps versions, writes `CHANGELOG.md` and publishes to npm (`pnpm release` builds, then runs `changeset publish`). Keep `version` in `packages/ui/package.json` under Changesets' control. The example app and Storybook are private, and `.changeset/config.json` sets `privatePackages` so they are never versioned or tagged.

Pushes to `develop` build a beta snapshot (`x.y.z-beta.<run number>`) in CI and upload the `.tgz` as an artifact. The snapshot config is set only in the CI checkout, so never commit `snapshot` settings to `.changeset/config.json`. Nothing publishes automatically. `RELEASING.md` covers the manual `npm publish --tag beta` steps.
