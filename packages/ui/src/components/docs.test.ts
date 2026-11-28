// @vitest-environment node
import { fileURLToPath } from "node:url";

import { bundleDocs } from "../../scripts/bundle-docs";

const docs = bundleDocs(fileURLToPath(new URL(".", import.meta.url)));

describe("published component docs", () => {
  it("ships a guide for every exported component", () => {
    expect([...docs.keys()].sort()).toEqual(["badge.md", "button.md", "product-card.md"]);
  });

  it.each([...docs])("%s inlines its contract's usage rules", (_, text) => {
    expect(text).not.toContain("<!-- usage -->");
    expect(text).toContain("## When to use");
    expect(text).toContain("## When not to use");
    expect(text).not.toContain("contract.json");
  });
});
