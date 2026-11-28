import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

import { type Usage, withUsage } from "../../../apps/storybook/contracts/lib";

const CONTRACTS = fileURLToPath(new URL("../../../apps/storybook/contracts", import.meta.url));

/**
 * Return each component guide (`src/components/<Name>/<name>.md`) as shipped
 * in `dist/docs/`, keyed by file name. A guide's `<!-- usage -->` block only
 * points at the Storybook contract, which isn't published, so the contract's
 * usage rules are inlined in its place (as on the Storybook Guidelines page).
 */
export function bundleDocs(componentsDir: string): Map<string, string> {
  const docs = new Map<string, string>();
  for (const dir of readdirSync(componentsDir, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const file of readdirSync(join(componentsDir, dir.name))) {
      if (!file.endsWith(".md")) continue;
      let guide = readFileSync(join(componentsDir, dir.name, file), "utf8");
      if (guide.includes("<!-- usage -->")) {
        const contract = join(CONTRACTS, `${basename(file, ".md")}.contract.json`);
        const { usage } = JSON.parse(readFileSync(contract, "utf8")) as { usage: Usage };
        guide = withUsage(guide, usage);
      }
      docs.set(file, guide);
    }
  }
  return docs;
}

export function writeDocs(componentsDir: string, outDir: string) {
  mkdirSync(outDir, { recursive: true });
  for (const [file, text] of bundleDocs(componentsDir)) {
    writeFileSync(join(outDir, file), text);
  }
}
