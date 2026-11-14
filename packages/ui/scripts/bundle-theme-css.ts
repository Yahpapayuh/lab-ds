import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const IMPORT = /^@import\s+"(\.[^"]+\.css)";\s*$/gm;

/**
 * Read `src/styles/theme.css` and inline its relative `@import`s (the
 * component stylesheets), returning the single file shipped as
 * `dist/theme.css`. Package imports such as `"tailwindcss"` are left alone.
 *
 * Inlining keeps the consumer setup at two imports and avoids relative paths
 * that only resolve inside `src/`.
 */
export function bundleThemeCss(entry: string): string {
  const dir = dirname(entry);
  return readFileSync(entry, "utf8").replace(IMPORT, (_, path: string) => {
    const file = resolve(dir, path);
    return `/* ${path.replace(/^(\.\.\/)+/, "")} */\n${readFileSync(file, "utf8").trim()}`;
  });
}
