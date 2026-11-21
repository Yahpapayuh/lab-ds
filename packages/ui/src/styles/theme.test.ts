// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "tailwindcss";

import { bundleThemeCss } from "../../scripts/bundle-theme-css";
import { badgeVariantOptions } from "../components/Badge";
import { buttonSizeOptions, buttonVariantOptions } from "../components/Button";
import { productCardVariantOptions } from "../components/ProductCard";

const require = createRequire(import.meta.url);
const themePath = fileURLToPath(new URL("./theme.css", import.meta.url));

/** Compile dist/theme.css the way a consumer's Tailwind does. */
async function compileTheme() {
  const input = `@import "tailwindcss";\n${bundleThemeCss(themePath)}`;
  const compiler = await compile(input, {
    base: dirname(themePath),
    loadStylesheet: async (id, base) => {
      const path = require.resolve(id === "tailwindcss" ? "tailwindcss/index.css" : id, {
        paths: [base],
      });
      return { path, base: dirname(path), content: readFileSync(path, "utf8") };
    },
  });
  return compiler.build([]);
}

/** The body of `@layer components { … }` in the compiled CSS. */
function componentsLayer(css: string) {
  const start = css.indexOf("@layer components {");
  const end = css.indexOf("@layer utilities", start);
  expect(start).toBeGreaterThan(-1);
  return css.slice(start, end === -1 ? undefined : end);
}

describe("theme.css", () => {
  it("inlines every component stylesheet, leaving no relative imports", () => {
    expect(bundleThemeCss(themePath)).not.toMatch(/@import\s+"\./);
  });

  it("compiles every @apply and puts each class in the components layer", async () => {
    const layer = componentsLayer(await compileTheme());
    const classes = [
      "lab-button",
      ...buttonVariantOptions.map((v) => `lab-button--${v}`),
      ...buttonSizeOptions.map((s) => `lab-button--size-${s}`),
      "lab-button__spinner",
      "lab-badge",
      "lab-badge__label",
      ...badgeVariantOptions.map((v) => `lab-badge--${v}`),
      "lab-product-card",
      ...productCardVariantOptions.map((v) => `lab-product-card--${v}`),
      ...["image", "body", "brand", "name", "link", "rating", "rating-count", "price", "compare-price", "visually-hidden"].map((p) => `lab-product-card__${p}`),
    ];
    for (const cls of classes) {
      // Selector start, not a prefix of a longer class (`--size-icon` vs `--size-icon-sm`).
      expect(layer, cls).toMatch(new RegExp(`\\.${cls}(?![\\w-])`));
    }
  });
});
