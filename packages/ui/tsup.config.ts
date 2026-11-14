import { execSync } from "node:child_process";
import { defineConfig } from "tsup";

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
    execSync("cp src/styles/theme.css dist/theme.css");
  },
});
