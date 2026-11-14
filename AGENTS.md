# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor, etc.) working in this repository.

## What this is

`lab-ds` (npm: `@yuhpapayuh/lab-ds`) is a public React + TypeScript design system published to npm as a **compiled package**. Consumers install it and import components (`import { Button } from "@yuhpapayuh/lab-ds"`). Components are based on [shadcn/ui](https://ui.shadcn.com) source, but this is *not* a shadcn registry: consumers never copy our source.

Stack: pnpm workspace · tsup · Tailwind CSS v4 · Radix (`radix-ui`) · class-variance-authority · Storybook · Vitest + React Testing Library · Changesets · Next.js (example consumer app). React 19 only (peer `^19`), so components take `ref` as a normal prop and never use `forwardRef`.

Layout: the repo root is a private pnpm workspace root (it only holds root scripts, `.changeset/` and `@changesets/cli`). The published package lives in `packages/ui/`, and `examples/next/` consumes it. Paths below under Architecture and Packaging are relative to `packages/ui/`.

## Commands

Run from the repo root. Root scripts forward to the package with `pnpm --filter @yuhpapayuh/lab-ds <script>`.

```bash
pnpm install
pnpm dev              # Storybook on :6006 (main dev loop)
pnpm build            # tsup → packages/ui/dist/ (ESM + CJS + .d.ts) and copies dist/theme.css
pnpm typecheck        # tsc --noEmit
pnpm lint
pnpm test             # vitest run
pnpm pack:dry         # list the files the package would publish
pnpm changeset        # record a release note for any user-facing change

# single file / single test (vitest runs inside packages/ui)
pnpm -C packages/ui vitest run src/components/ui/button.test.tsx
pnpm -C packages/ui vitest run -t "renders disabled"

# Next.js example app (consumes the built dist/, so build first)
pnpm build --watch    # terminal 1
pnpm example:dev      # terminal 2
pnpm example:build    # check the package in a production Next.js build
```

pnpm only runs dependency install scripts listed under `allowBuilds` in `pnpm-workspace.yaml`. If an install fails with `ERR_PNPM_IGNORED_BUILDS`, approve the package with `pnpm approve-builds <pkg>`.

## Architecture

- `src/components/ui/<name>.tsx`: one component family per file, adapted from shadcn. Colocate `<name>.stories.tsx` and `<name>.test.tsx`. tsup only bundles what `src/index.ts` imports, so these never reach `dist/`.
- `src/lib/utils.ts`: `cn()` (clsx + tailwind-merge). Every component merges the consumer's `className` through it.
- `src/index.ts`: **the public API.** Anything not exported here is private. Removing or renaming an export, a prop, or a variant value is a breaking change (major changeset).
- `src/styles/theme.css`: design tokens as CSS variables (`:root` and `.dark`, OKLCH, shadcn names like `--primary`, `--muted-foreground`) mapped to Tailwind with `@theme inline`, plus the `dark` custom variant. Published as `@yuhpapayuh/lab-ds/theme.css`. Storybook loads it through `.storybook/preview.css`.

### Adapting shadcn components

shadcn source is written for apps, so these changes are needed before it can ship in a library:

- Replace `@/…` path aliases with relative imports (`../../lib/utils`).
- Import Radix from the single `radix-ui` package (`import { Slot } from "radix-ui"`), not `@radix-ui/react-*`.
- Keep variants in `cva` and export the component, its `xxxVariants` function and its props type, then add all three to `src/index.ts`.
- Style only with token-based utilities (`bg-primary`, `text-muted-foreground`). Never use raw colors, so consumers' themes keep working. A new token must be added to `:root`, `.dark` and `@theme inline` in `theme.css`.
- Keep the `data-slot` attributes that shadcn emits. Consumers target them.

### Packaging rules (easy to break)

- `react`, `react-dom` and `tailwindcss` are **peerDependencies** and external in `tsup.config.ts`. Radix, cva, clsx, tailwind-merge and next-themes are regular dependencies of `packages/ui`.
- The whole bundle starts with `"use client"`, added by the tsup `banner`. Don't put `"use client"` in source files (tsup strips it) and don't enable tsup's `treeshake` option: its rollup pass drops the banner and Next.js App Router consumers break. Check `head -1 dist/index.js` after build changes.
- **Consumer Tailwind setup is two imports:** `@import "tailwindcss";` and `@import "@yuhpapayuh/lab-ds/theme.css";`. `theme.css` has `@source "./*.js"`, resolved relative to `dist/theme.css`, so Tailwind scans our compiled JS without consumer config. Because Tailwind finds classes by scanning text, keep class names as complete static strings (no `` `bg-${color}` ``).
- In `package.json` `exports`, list `types` first in each condition. CSS is listed in `sideEffects` so bundlers don't drop it.

## Next.js example app (`examples/next`)

A Next.js App Router app in the pnpm workspace (`pnpm-workspace.yaml` lists `packages/*` and `examples/*`). It installs the library as `"@yuhpapayuh/lab-ds": "workspace:*"` and sets `"private": true`, so it is never published. Its job is to be a real consumer:

- Import only from `@yuhpapayuh/lab-ds`, never from `../../packages/ui/src`. The app must exercise `dist/` and the `exports` map exactly as npm users would. A missing export or a broken `exports` entry should fail here first.
- `app/globals.css` uses the exact consumer Tailwind setup above. If that setup has to change, the consumer instructions in the README must change too.
- `app/page.tsx` renders components from a Server Component. `app/counter.tsx` is a Client Component with state and handlers. Add interactive components (Dialog, Dropdown, etc.) to both kinds of page. If one breaks with a "use client" error, the fix belongs in the library build, not in the example.
- Storybook stays the place to develop and document components. The example app is for integration checks only. Keep it small.

## Releases

Every PR with a user-facing change includes a changeset (`pnpm changeset`). Changesets bumps versions, writes `CHANGELOG.md` and publishes to npm (`pnpm release` builds, then runs `changeset publish`). Keep `version` in `packages/ui/package.json` under Changesets' control. The example app is private and `.changeset/config.json` sets `privatePackages` so it is never versioned or tagged.
