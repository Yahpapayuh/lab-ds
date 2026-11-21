// Helpers shared by the contract pages: token lookup, reference resolution
// and the shapes of the two contract files.

export type VerifySpec = {
  props?: Record<string, string>;
  state?: "disabled" | "aria-invalid" | "aria-expanded";
  /** What to render inside the component. Each component's renderCase decides what a value means. */
  content?: string;
  /** "root" (default), "icon" (the first svg) or the data-slot of a part. */
  target?: string;
  property: string;
};

export type Token = {
  $type: string;
  $value: string;
  $description?: string;
  $extensions: {
    ds: {
      css: string;
      utility?: string;
      dark?: { $value: string; css: string; utility?: string };
      verify?: VerifySpec;
    };
  };
};

export type TokenTree = { [key: string]: TokenTree | Token };

export type TokenFile = {
  $description: string;
  $extensions: { ds: { contract: string; version: string; modes: string[]; source: string } };
} & TokenTree;

export type FigmaBinding = {
  kind: string;
  property: string;
  values?: Record<string, string>;
} | null;

export type ContractProp = {
  name: string;
  description: string;
  type: string | { enum: string[] };
  default: unknown;
  bindings: { figma: FigmaBinding; code: { prop: string } };
};

export type ContractPart = {
  description?: string;
  element: string;
  tokens?: Record<string, string>;
  content?: { prop: string };
  visibleWhen?: { prop?: string; child?: string };
};

export type UsageRule = {
  id: string;
  rule: string;
  group?: string;
  props?: Record<string, string | string[]>;
};

export type Usage = { do: UsageRule[]; dont: UsageRule[] };

// Renders a contract's usage rules as the "When to use" / "When not to use"
// sections of a Guidelines page.
export function usageMarkdown(usage: Usage): string {
  const list = (rules: UsageRule[]) => rules.map((r) => `- ${r.rule}`).join("\n");
  const section = (title: string, rules: UsageRule[]) => {
    const ungrouped = rules.filter((r) => !r.group);
    const groups = [...new Set(rules.flatMap((r) => (r.group ? [r.group] : [])))];
    return [
      `## ${title}`,
      list(ungrouped),
      ...groups.flatMap((g) => [`### ${g}`, list(rules.filter((r) => r.group === g))]),
    ].join("\n\n");
  };
  return `${section("When to use", usage.do)}\n\n${section("When not to use", usage.dont)}`;
}

// Replaces the <!-- usage --> … <!-- /usage --> block of a guide with the
// rules from the contract, so the rules are written in one place only.
export function withUsage(guide: string, usage: Usage): string {
  return guide.replace(/<!-- usage -->[\s\S]*?<!-- \/usage -->/, usageMarkdown(usage));
}

export type Contract = {
  id: string;
  name: string;
  version: string;
  status: string;
  description: string;
  semantics: { element: string; role: string };
  props: ContractProp[];
  states: string[];
  figmaStatePreviews?: boolean;
  usage?: Usage;
  anatomy: {
    root: {
      tokens: Record<string, string>;
      states?: Record<string, Record<string, string>>;
      layout?: Record<string, string>;
      parts?: Record<string, ContractPart>;
    };
  };
  a11y: Record<string, unknown>;
  anchors: {
    figma?: { fileKey: string | null; componentSetKey: string | null; nodeId: string | null };
    code: { importPath: string; export: string; source?: string; dataSlot?: string };
  };
};

export type Mode = "light" | "dark";

export function isToken(node: unknown): node is Token {
  return typeof node === "object" && node !== null && "$value" in node;
}

/** Every token in the tree with its dotted path. */
export function flattenTokens(tree: TokenTree, prefix = ""): [string, Token][] {
  const out: [string, Token][] = [];
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    if (isToken(node)) out.push([path, node]);
    else out.push(...flattenTokens(node, path));
  }
  return out;
}

export function getToken(tree: TokenTree, path: string): Token | undefined {
  let node: TokenTree | Token | undefined = tree;
  for (const key of path.split(".")) {
    if (!node || isToken(node)) return undefined;
    node = (node as TokenTree)[key];
  }
  return isToken(node) ? node : undefined;
}

/** "{button.variant.{variant}.background}" + {variant: "ghost"} -> "button.variant.ghost.background" */
export function expandRef(ref: string, vars: Record<string, string>): string {
  const inner = ref.replace(/^\{/, "").replace(/\}$/, "");
  return inner.replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? `{${name}}`);
}

/** The placeholders ({variant}, {size}) a reference uses. */
export function refPlaceholders(ref: string): string[] {
  const inner = ref.replace(/^\{/, "").replace(/\}$/, "");
  return [...inner.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
}

export type ChainStep = { path: string; token: Token };

/**
 * Follow a component-token path through aliases to other component tokens.
 * Returns the chain; the last step's $value is the semantic reference.
 */
export function resolveChain(tree: TokenTree, path: string, max = 8): ChainStep[] | undefined {
  const chain: ChainStep[] = [];
  let current = path;
  for (let i = 0; i < max; i++) {
    const token = getToken(tree, current);
    if (!token) return chain.length ? chain : undefined;
    chain.push({ path: current, token });
    const m = /^\{([a-z0-9.-]+)\}$/.exec(token.$value);
    if (!m || !getToken(tree, m[1]!)) break;
    current = m[1]!;
  }
  return chain;
}

export function cssFor(token: Token, mode: Mode): string {
  const ds = token.$extensions.ds;
  return mode === "dark" && ds.dark ? ds.dark.css : ds.css;
}

export function valueFor(token: Token, mode: Mode): string {
  const ds = token.$extensions.ds;
  return mode === "dark" && ds.dark ? ds.dark.$value : token.$value;
}

/**
 * Run `read` once in light mode and once in dark mode by toggling the
 * `.dark` class that theme.css keys on, then restore the original class.
 * Runs synchronously, so nothing paints in between.
 */
export function inBothModes<T>(read: (mode: Mode) => T): Record<Mode, T> {
  const root = document.documentElement;
  const wasDark = root.classList.contains("dark");
  try {
    root.classList.remove("dark");
    const light = read("light");
    root.classList.add("dark");
    const dark = read("dark");
    return { light, dark };
  } finally {
    root.classList.toggle("dark", wasDark);
  }
}

/** Computed value of `property` when set to `css` on a probe element. */
export function probe(el: HTMLElement, property: string, css: string): string {
  el.style.cssText = "";
  el.style.setProperty(property, css);
  return getComputedStyle(el).getPropertyValue(property);
}
