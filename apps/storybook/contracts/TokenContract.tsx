import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  cssFor,
  flattenTokens,
  inBothModes,
  probe,
  type Mode,
  type Token,
  type TokenFile,
  type VerifySpec,
} from "./lib";
import { Check, Code, Page, Pill, RawJson, Section, Swatch, Table, Td } from "./ui";

type Comparison = { expected: string; actual: string; ok: boolean };
type Result = {
  resolved: Record<Mode, string>;
  check: Record<Mode, Comparison> | null;
};

/** Which CSS property shows a token's resolved value when it has no verify spec. */
function displayProperty(token: Token): string | null {
  if (token.$type === "color") return "background-color";
  if (token.$type === "dimension") return "width";
  if (token.$type === "number") return "opacity";
  if (token.$type === "fontWeight") return "font-weight";
  return null;
}

/**
 * Renders every `verify` case of a token file with the real component,
 * then compares the computed style against the token's CSS in light and dark.
 */
function useTokenChecks(
  tokens: TokenFile,
  renderCase: (spec: VerifySpec) => ReactNode,
) {
  const all = useMemo(() => flattenTokens(tokens), [tokens]);
  const labRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<Record<string, Result>>({});

  const run = useCallback(() => {
    const lab = labRef.current;
    const probeEl = probeRef.current;
    if (!lab || !probeEl) return;
    const byMode = inBothModes((mode) => {
      const out: Record<string, { resolved: string; check: Comparison | null }> = {};
      for (const [path, token] of all) {
        const spec = token.$extensions.ds.verify;
        const css = cssFor(token, mode);
        const shownProp = spec?.property ?? displayProperty(token);
        const resolved = shownProp ? probe(probeEl, shownProp, css) : css;
        let check: Comparison | null = null;
        if (spec) {
          const host = lab.querySelector<HTMLElement>(`[data-case="${CSS.escape(path)}"]`);
          const root = host?.firstElementChild as HTMLElement | null;
          const target =
            !spec.target || spec.target === "root"
              ? root
              : spec.target === "icon"
                ? root?.querySelector("svg")
                : root?.querySelector(`[data-slot="${spec.target}"]`);
          const actual = target ? getComputedStyle(target).getPropertyValue(spec.property) : "(not rendered)";
          const expected = probe(probeEl, spec.property, css);
          check = { expected, actual, ok: actual === expected };
        }
        out[path] = { resolved, check };
      }
      return out;
    });
    const merged: Record<string, Result> = {};
    for (const [path] of all) {
      const l = byMode.light[path]!;
      const d = byMode.dark[path]!;
      merged[path] = {
        resolved: { light: l.resolved, dark: d.resolved },
        check: l.check && d.check ? { light: l.check, dark: d.check } : null,
      };
    }
    setResults(merged);
  }, [all]);

  useLayoutEffect(run, [run]);

  const lab = (
    <div
      ref={labRef}
      aria-hidden
      inert
      className="text-foreground"
      // A definite width, so percentage sizes (max-w-1/2) resolve as in a page.
      style={{ position: "absolute", left: -10000, top: 0, width: 1000 }}
    >
      {all
        .filter(([, t]) => t.$extensions.ds.verify)
        .map(([path, t]) => (
          <div key={path} data-case={path}>
            {renderCase(t.$extensions.ds.verify!)}
          </div>
        ))}
      <div ref={probeRef} />
    </div>
  );

  return { all, results, lab, run };
}

function CheckPair({ result }: { result?: Result }) {
  if (!result?.check) return <Check ok={null} />;
  const { light, dark } = result.check;
  const tip = (m: string, c: Comparison) => `${m}: expected ${c.expected}, rendered ${c.actual}`;
  return (
    <span className="inline-flex gap-1.5 text-xs">
      <span title={tip("light", light)}>
        L <Check ok={light.ok} title={tip("light", light)} />
      </span>
      <span title={tip("dark", dark)}>
        D <Check ok={dark.ok} title={tip("dark", dark)} />
      </span>
    </span>
  );
}

function Value({ token }: { token: Token }) {
  const dark = token.$extensions.ds.dark;
  return (
    <span className="grid gap-0.5">
      <Code>{token.$value}</Code>
      {dark ? (
        <span className="text-xs text-muted-foreground">
          dark: <Code>{dark.$value}</Code>
        </span>
      ) : null}
    </span>
  );
}

function Resolved({ token, result }: { token: Token; result?: Result }) {
  if (!result) return null;
  const { light, dark } = result.resolved;
  if (token.$type === "color")
    return (
      <span className="inline-flex items-center gap-1" title={`light: ${light}\ndark: ${dark}`}>
        <Swatch color={light} />
        <Swatch color={dark} />
      </span>
    );
  return (
    <span className="font-mono text-xs text-muted-foreground">
      {light}
      {dark !== light ? ` / ${dark}` : ""}
    </span>
  );
}

function tooltip(token: Token, mode: Mode = "light") {
  const ds = token.$extensions.ds;
  return [
    token.$description,
    `css: ${cssFor(token, mode)}`,
    ds.dark ? `dark css: ${ds.dark.css}` : null,
    ds.utility ? `utility: ${ds.utility}` : null,
    ds.dark?.utility ? `dark utility: ${ds.dark.utility}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Rows = token names, columns = group members (variants or sizes). */
function Matrix({
  prefix,
  members,
  all,
  results,
}: {
  prefix: string;
  members: string[];
  all: [string, Token][];
  results: Record<string, Result>;
}) {
  const names: string[] = [];
  for (const [path] of all) {
    for (const m of members) {
      const p = `${prefix}.${m}.`;
      if (path.startsWith(p)) {
        const name = path.slice(p.length);
        if (!names.includes(name)) names.push(name);
      }
    }
  }
  const lookup = new Map(all);
  return (
    <Table head={["token", ...members]}>
      {names.map((name) => (
        <tr key={name}>
          <Td className="font-mono text-xs whitespace-nowrap">{name}</Td>
          {members.map((m) => {
            const path = `${prefix}.${m}.${name}`;
            const token = lookup.get(path);
            return (
              <Td key={m}>
                {token ? (
                  <span className="grid gap-1" title={`${path}\n${tooltip(token)}`}>
                    <Value token={token} />
                    <span className="flex items-center gap-2">
                      <Resolved token={token} result={results[path]} />
                      <CheckPair result={results[path]} />
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </Td>
            );
          })}
        </tr>
      ))}
    </Table>
  );
}

export function TokenContract({
  tokens,
  root,
  groups,
  renderCase,
}: {
  tokens: TokenFile;
  /** Top-level key, e.g. "button". */
  root: string;
  /** Token groups shown as matrices, e.g. { variant: [...], size: [...] }. */
  groups: Record<string, readonly string[]>;
  renderCase: (spec: VerifySpec) => ReactNode;
}) {
  const { all, results, lab, run } = useTokenChecks(tokens, renderCase);
  const meta = tokens.$extensions.ds;

  const checked = Object.values(results).filter((r) => r.check);
  const count = (mode: Mode, ok: boolean) => checked.filter((r) => r.check![mode].ok === ok).length;
  const failures = Object.entries(results).flatMap(([path, r]) =>
    r.check
      ? (["light", "dark"] as const)
          .filter((m) => !r.check![m].ok)
          .map((m) => ({ path, mode: m, ...r.check![m] }))
      : [],
  );

  const grouped = Object.keys(groups).map((g) => `${root}.${g}.`);
  const shared = all.filter(([path]) => !grouped.some((p) => path.startsWith(p)));

  return (
    <Page>
      {lab}
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold">Component tokens</h1>
          <Pill>{meta.contract}</Pill>
          <Pill>v{meta.version}</Pill>
          <Pill>modes: {meta.modes.join(", ")}</Pill>
        </div>
        <p className="max-w-3xl text-muted-foreground">{tokens.$description}</p>
        <p className="text-muted-foreground">
          Chain: component token → semantic token (<Code>$value</Code>) → CSS in <Code>{meta.source}</Code>.
        </p>
      </header>

      <Section
        title="Tokens vs rendered component"
        hint="Each checkable token is rendered with the real component in light (L) and dark (D) mode and its computed style compared with the token's CSS. Hover, focus and press states can't be forced, so they show –."
      >
        <div className="flex flex-wrap items-center gap-2">
          <Pill>{all.length} tokens</Pill>
          <Pill>{checked.length} checked per mode</Pill>
          <Pill tone={count("light", false) ? "fail" : "ok"}>
            light {count("light", true)}/{checked.length}
          </Pill>
          <Pill tone={count("dark", false) ? "fail" : "ok"}>
            dark {count("dark", true)}/{checked.length}
          </Pill>
          <button
            type="button"
            onClick={run}
            className="rounded-md border border-border px-2 py-0.5 text-xs hover:bg-muted"
          >
            Re-run
          </button>
        </div>
        {failures.length ? (
          <Table head={["token", "mode", "expected (token)", "rendered"]}>
            {failures.map((f) => (
              <tr key={`${f.path}-${f.mode}`}>
                <Td className="font-mono text-xs">{f.path}</Td>
                <Td>{f.mode}</Td>
                <Td className="font-mono text-xs">{f.expected}</Td>
                <Td className="font-mono text-xs text-destructive">{f.actual}</Td>
              </tr>
            ))}
          </Table>
        ) : null}
      </Section>

      {Object.entries(groups).map(([group, members]) => (
        <Section
          key={group}
          title={`${group[0]!.toUpperCase()}${group.slice(1)} tokens`}
          hint={
            <>
              <Code>{`{${root}.${group}.<${group}>.<token>}`}</Code> · hover a cell for its CSS and Tailwind utility · swatches
              are light then dark.
            </>
          }
        >
          <Matrix prefix={`${root}.${group}`} members={[...members]} all={all} results={results} />
        </Section>
      ))}

      <Section title="Shared tokens" hint="Apply to every variant and size, including part tokens.">
        <Table head={["token", "type", "$value", "css", "utility", "resolved (L / D)", "check"]}>
          {shared.map(([path, token]) => (
            <tr key={path} title={token.$description}>
              <Td className="font-mono text-xs whitespace-nowrap">{path}</Td>
              <Td className="text-xs text-muted-foreground">{token.$type}</Td>
              <Td>
                <Value token={token} />
              </Td>
              <Td className="font-mono text-xs">
                {token.$extensions.ds.css}
                {token.$extensions.ds.dark ? (
                  <div className="text-muted-foreground">dark: {token.$extensions.ds.dark.css}</div>
                ) : null}
              </Td>
              <Td className="font-mono text-xs">{token.$extensions.ds.utility}</Td>
              <Td>
                <Resolved token={token} result={results[path]} />
              </Td>
              <Td>
                <CheckPair result={results[path]} />
              </Td>
            </tr>
          ))}
        </Table>
      </Section>

      <RawJson label={`${root}.tokens.json`} data={tokens} />
    </Page>
  );
}
