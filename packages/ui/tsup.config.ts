import { writeFileSync } from "node:fs";
import { defineConfig } from "tsup";

import { writeDocs } from "./scripts/bundle-docs";
import { bundleThemeCss } from "./scripts/bundle-theme-css";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  // Peer deps stay external; consumers provide them.
  external: ["react", "react-dom", "tailwindcss"],
  // tsup drops module-level directives when bundling. Re-add "use client" so
  // the entry works when imported from Next.js Server Components.
  banner: { js: '"use client";' },
  onSuccess: async () => {
    // Component CSS is not imported from TSX; it ships inside theme.css.
    writeFileSync("dist/theme.css", bundleThemeCss("src/styles/theme.css"));
    // Component guides, with their usage rules inlined from the contracts.
    writeDocs("src/components", "dist/docs");
  },
});
