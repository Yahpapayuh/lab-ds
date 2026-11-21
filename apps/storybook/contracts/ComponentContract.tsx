import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  cssFor,
  expandRef,
  probe,
  refPlaceholders,
  resolveChain,
  type Contract,
  type ContractProp,
  type Mode,
  type TokenFile,
} from "./lib";
import { Check, Code, Page, Pill, RawJson, Section, Table, Td } from "./ui";

export type CheckResult = { label: ReactNode; ok: boolean | null; detail?: ReactNode };

/** State the live preview can force. Hover/active/focus need a real pointer or keyboard. */
export type PreviewState = "rest" | "disabled" | "aria-invalid" | "aria-expanded" | "loading";

/** Anatomy names that aren't CSS longhands, mapped to one we can read back. */
const readableProperty: Record<string, string | null> = {
  "padding-inline": "padding-left",
  "padding-block": "padding-top",
  gap: "column-gap",
  "border-color": "border-top-color",
  "border-width": "border-top-width",
  "border-radius": "border-top-left-radius",
  "ring-color": null,
  "ring-width": null,
  "translate-y": null,
};

function typeLabel(type: ContractProp["type"]) {
  return typeof type === "string" ? type : type.enum.map((v) => `"${v}"`).join(" | ");
}

function sameSet(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((v) => b.includes(v));
}

function currentMode(): Mode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/** Every concrete token path a reference can expand to, given the enum props. */
function expansions(ref: string, enums: Record<string, readonly string[]>): string[] {
  let paths = [ref];
  for (const name of refPlaceholders(ref)) {
    const values = enums[name] ?? [];
    paths = paths.flatMap((p) => values.map((v) => p.replace(`{${name}}`, v)));
  }
  return paths.map((p) => expandRef(p, {}));
}

export function ComponentContract({
  contract,
  tokens,
  codeEnums,
  docgenProps,
  samples,
  checks,
  renderPreview,
  initialProps,
}: {
  contract: Contract;
  tokens: TokenFile;
  /** Enum values exported by the code, keyed by prop name. */
  codeEnums: Record<string, readonly string[]>;
  /** Prop names Storybook's docgen found on the component (undefined if unavailable). */
  docgenProps?: string[];
  /** Elements rendered off-screen for `checks` to inspect, keyed by name. */
  samples: Record<string, ReactNode>;
  checks: (get: (key: string) => HTMLElement | null) => CheckResult[];
  renderPreview: (props: Record<string, unknown>, state: PreviewState) => ReactNode;
  /** Starting values for the live preview, over the contract defaults (for required props with no default). */
  initialProps?: Record<string, unknown>;
}) {
  const enumProps = contract.props.filter((p) => typeof p.type === "object");
  const contractEnums = Object.fromEntries(
    enumProps.map((p) => [p.name, (p.type as { enum: string[] }).enum]),
  );

  // ---- static checks (no DOM) ----
  const staticChecks: CheckResult[] = [];
  for (const p of enumProps) {
    const code = codeEnums[p.name];
    const spec = contractEnums[p.name]!;
    staticChecks.push({
      label: (
        <>
          <Code>{p.name}</Code> values match code
        </>
      ),
      ok: code ? sameSet(spec, code) : null,
      detail: code ? (
        sameSet(spec, code) ? null : (
          <>
            contract: {spec.join(", ")} · code: {code.join(", ")}
          </>
        )
      ) : (
        "code doesn't export the options"
      ),
    });
  }
  // Docgen lists the component's own props; attributes inherited from the
  // native element (disabled, children, …) are checked against that element.
  if (docgenProps) {
    const native = document.createElement(contract.semantics.element);
    const kind = (name: string) =>
      docgenProps.includes(name) ? "own" : name === "children" || name in native ? "native" : "missing";
    const byKind = (k: string) => contract.props.map((p) => p.bindings.code.prop).filter((n) => kind(n) === k);
    const missingProps = byKind("missing");
    staticChecks.push({
      label: "Every contract prop exists on the component",
      ok: missingProps.length === 0,
      detail: missingProps.length
        ? `missing: ${missingProps.join(", ")}`
        : `own: ${byKind("own").join(", ")} · native <${contract.semantics.element}>: ${byKind("native").join(", ")}`,
    });
  } else {
    staticChecks.push({ label: "Every contract prop exists on the component", ok: null, detail: "docgen info unavailable" });
  }
  const allRefs = [
    ...Object.values(contract.anatomy.root.tokens),
    ...Object.values(contract.anatomy.root.states ?? {}).flatMap((s) => Object.values(s)),
    ...Object.values(contract.anatomy.root.parts ?? {}).flatMap((p) => Object.values(p.tokens ?? {})),
  ];
  const missing = [...new Set(allRefs.flatMap((r) => expansions(r, contractEnums)))].filter(
    (path) => !resolveChain(tokens, path),
  );
  staticChecks.push({
    label: "Every anatomy token reference resolves for every prop value",
    ok: missing.length === 0,
    detail: missing.length ? `missing: ${missing.join(", ")}` : null,
  });

  if (contract.usage) {
    const rules = [...contract.usage.do, ...contract.usage.dont];
    const badRefs = rules.flatMap((r) =>
      Object.entries(r.props ?? {}).flatMap(([name, value]) => {
        const prop = contract.props.find((p) => p.name === name);
        if (!prop) return [`${r.id}: no prop ${name}`];
        const allowed = typeof prop.type === "object" ? prop.type.enum : prop.type === "boolean" ? ["true", "false"] : null;
        const values = Array.isArray(value) ? value : [value];
        return allowed ? values.filter((v) => !allowed.includes(v)).map((v) => `${r.id}: ${name}=${v}`) : [];
      }),
    );
    const ids = rules.map((r) => r.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    staticChecks.push({
      label: "Every usage rule refers to a real prop and value",
      ok: badRefs.length === 0,
      detail: badRefs.length ? badRefs.join(" · ") : `${rules.length} rules`,
    });
    staticChecks.push({
      label: "Usage rule ids are unique",
      ok: dupes.length === 0,
      detail: dupes.length ? `duplicated: ${dupes.join(", ")}` : null,
    });
  }

  // ---- DOM checks against rendered samples ----
  const sampleRef = useRef<HTMLDivElement>(null);
  const [domChecks, setDomChecks] = useState<CheckResult[]>([]);
  useLayoutEffect(() => {
    const host = sampleRef.current;
    if (!host) return;
    const get = (key: string) =>
      host.querySelector<HTMLElement>(`[data-sample="${key}"]`)?.firstElementChild as HTMLElement | null;
    setDomChecks(checks(get));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- live preview ----
  const initial = { ...Object.fromEntries(contract.props.map((p) => [p.name, p.default])), ...initialProps };
  const previewStates: PreviewState[] = [
    "rest",
    ...(["disabled", "aria-invalid", "aria-expanded", "loading"] as const).filter((s) => contract.states.includes(s)),
  ];
  const [props, setProps] = useState<Record<string, unknown>>(initial);
  const [state, setState] = useState<PreviewState>("rest");
  const vars = Object.fromEntries(
    Object.entries(props).filter(([, v]) => typeof v === "string") as [string, string][],
  );
  const previewRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState<Record<string, { actual: string; expected: string } | null>>({});
  const [mode, setMode] = useState<Mode>("light");

  const rows = useMemo(
    () =>
      Object.entries(contract.anatomy.root.tokens).map(([property, ref]) => {
        const path = expandRef(ref, vars);
        const chain = resolveChain(tokens, path);
        return { property, ref, path, chain };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [contract, tokens, JSON.stringify(vars)],
  );

  useLayoutEffect(() => {
    const el = previewRef.current?.firstElementChild as HTMLElement | null;
    const probeEl = probeRef.current;
    if (!el || !probeEl) return;
    const m = currentMode();
    setMode(m);
    const out: typeof rendered = {};
    for (const row of rows) {
      const prop = row.property in readableProperty ? readableProperty[row.property] : row.property;
      const token = row.chain?.[0]?.token;
      if (!prop || !token || token.$extensions.ds.css === "auto") {
        out[row.property] = null;
        continue;
      }
      out[row.property] = {
        actual: getComputedStyle(el).getPropertyValue(prop),
        expected: probe(probeEl, prop, cssFor(token, m)),
      };
    }
    setRendered(out);
  }, [rows, state, props]);

  const stateRefs = Object.entries(contract.anatomy.root.states ?? {});
  const figma = contract.anchors.figma;

  return (
    <Page>
      <div ref={sampleRef} aria-hidden inert style={{ position: "absolute", left: -10000, top: 0, width: 1000 }}>
        {Object.entries(samples).map(([key, node]) => (
          <div key={key} data-sample={key}>
            {node}
          </div>
        ))}
      </div>

      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold">{contract.name}</h1>
          <Pill>{contract.id}</Pill>
          <Pill>v{contract.version}</Pill>
          <Pill tone={contract.status === "stable" ? "ok" : "warn"}>{contract.status}</Pill>
        </div>
        <p className="max-w-3xl text-muted-foreground">{contract.description}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
          <span>
            element <Code>{`<${contract.semantics.element}>`}</Code> · role <Code>{contract.semantics.role}</Code>
          </span>
          <span>
            code <Code>{`import { ${contract.anchors.code.export} } from "${contract.anchors.code.importPath}"`}</Code>
          </span>
          {contract.anchors.code.dataSlot ? (
            <span>
              <Code>{`data-slot="${contract.anchors.code.dataSlot}"`}</Code>
            </span>
          ) : null}
          <span>
            figma{" "}
            {figma?.fileKey ? (
              <Code>
                {figma.fileKey} · {figma.nodeId}
              </Code>
            ) : (
              <Pill tone="warn">not linked yet</Pill>
            )}
          </span>
        </div>
      </header>

      <Section title="Contract vs code" hint="Checked against the exported options, docgen and real renders of the component.">
        <Table head={["", "check", "detail"]}>
          {[...staticChecks, ...domChecks].map((c, i) => (
            <tr key={i}>
              <Td className="w-6">
                <Check ok={c.ok} title={c.ok === null ? "Skipped" : undefined} />
              </Td>
              <Td>{c.label}</Td>
              <Td className="text-xs text-muted-foreground">{c.detail}</Td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section title="Props" hint="Public API and how each prop binds to Figma and code.">
        <Table head={["prop", "type", "default", "description", "figma", "code"]}>
          {contract.props.map((p) => (
            <tr key={p.name}>
              <Td className="font-mono text-xs font-semibold">{p.name}</Td>
              <Td className="font-mono text-xs">{typeLabel(p.type)}</Td>
              <Td>
                <Code>{JSON.stringify(p.default)}</Code>
              </Td>
              <Td className="max-w-72">{p.description}</Td>
              <Td className="text-xs">
                {p.bindings.figma ? (
                  <div className="grid gap-1">
                    <span>
                      <Pill>{p.bindings.figma.kind}</Pill> {p.bindings.figma.property}
                    </span>
                    {p.bindings.figma.values ? (
                      <span className="text-muted-foreground">
                        {Object.entries(p.bindings.figma.values)
                          .map(([k, v]) => `${k} → ${v}`)
                          .join(" · ")}
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-muted-foreground">code only</span>
                )}
              </Td>
              <Td>
                <Code>{p.bindings.code.prop}</Code>
              </Td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section
        title="Live preview"
        hint="Pick props and a state. The table resolves each anatomy token for this combination and compares it with the rendered element in the current theme."
      >
        <div className="flex flex-wrap items-end gap-4">
          {contract.props.map((p) =>
            typeof p.type === "object" ? (
              <label key={p.name} className="grid gap-1 text-xs text-muted-foreground">
                {p.name}
                <select
                  className="rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  value={String(props[p.name])}
                  onChange={(e) => setProps({ ...props, [p.name]: e.target.value })}
                >
                  {p.type.enum.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ) : p.type === "text" ? (
              <label key={p.name} className="grid gap-1 text-xs text-muted-foreground">
                {p.name}
                <input
                  className="w-32 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  value={String(props[p.name] ?? "")}
                  onChange={(e) => setProps({ ...props, [p.name]: e.target.value })}
                />
              </label>
            ) : p.type === "number" ? (
              <label key={p.name} className="grid gap-1 text-xs text-muted-foreground">
                {p.name}
                <input
                  type="number"
                  className="w-28 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  value={props[p.name] == null ? "" : String(props[p.name])}
                  onChange={(e) => setProps({ ...props, [p.name]: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </label>
            ) : null,
          )}
          <label className="grid gap-1 text-xs text-muted-foreground">
            state
            <select
              className="rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
              value={state}
              onChange={(e) => setState(e.target.value as PreviewState)}
            >
              {previewStates.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid min-h-28 place-items-center rounded-lg border border-dashed border-border p-6">
          <div ref={previewRef}>{renderPreview(props, state)}</div>
          <div ref={probeRef} style={{ position: "absolute", visibility: "hidden" }} />
        </div>
        <Table head={["property", "component token", "→ semantic", `rendered (${mode})`, ""]}>
          {rows.map((row) => {
            const last = row.chain?.[row.chain.length - 1]?.token;
            const r = rendered[row.property];
            return (
              <tr key={row.property}>
                <Td className="font-mono text-xs">{row.property}</Td>
                <Td className="font-mono text-xs">
                  {row.chain ? (
                    row.chain.map((s) => s.path).join(" → ")
                  ) : (
                    <span className="text-destructive">{row.path} (missing)</span>
                  )}
                </Td>
                <Td>
                  {last ? (
                    <span title={`css: ${cssFor(last, mode)}`}>
                      <Code>{mode === "dark" && last.$extensions.ds.dark ? last.$extensions.ds.dark.$value : last.$value}</Code>
                    </span>
                  ) : null}
                </Td>
                <Td className="font-mono text-xs">{r?.actual ?? <span className="text-muted-foreground">n/a</span>}</Td>
                <Td>
                  {r ? (
                    <Check ok={r.actual === r.expected} title={`expected ${r.expected}, rendered ${r.actual}`} />
                  ) : (
                    <Check ok={null} />
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
        {state !== "rest" ? (
          <p className="text-xs text-muted-foreground">
            The table shows base tokens. <Code>{state}</Code> overrides are listed under States below.
          </p>
        ) : null}
      </Section>

      <Section title="States" hint={<>Token overrides per state. <Code>{"{variant}"}</Code> and <Code>{"{size}"}</Code> follow the props.</>}>
        <Table head={["state", "property", "token"]}>
          {contract.states.map((s) => {
            const entries = Object.entries(contract.anatomy.root.states?.[s] ?? {});
            if (!entries.length)
              return (
                <tr key={s}>
                  <Td className="font-mono text-xs font-semibold">{s}</Td>
                  <Td className="text-muted-foreground">—</Td>
                  <Td />
                </tr>
              );
            return entries.map(([prop, ref], i) => (
              <tr key={`${s}-${prop}`}>
                <Td className="font-mono text-xs font-semibold">{i === 0 ? s : ""}</Td>
                <Td className="font-mono text-xs">{prop}</Td>
                <Td className="font-mono text-xs">{ref}</Td>
              </tr>
            ));
          })}
        </Table>
        {stateRefs.some(([s]) => !contract.states.includes(s)) ? (
          <p className="text-xs text-destructive">
            anatomy.root.states has states missing from <Code>states</Code>.
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          Figma state previews: {contract.figmaStatePreviews ? "yes" : "no"}
        </p>
      </Section>

      <Section title="Anatomy" hint="Root tokens, layout and parts.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Table head={["root property", "token"]}>
            {Object.entries(contract.anatomy.root.tokens).map(([prop, ref]) => (
              <tr key={prop}>
                <Td className="font-mono text-xs">{prop}</Td>
                <Td className="font-mono text-xs">{ref}</Td>
              </tr>
            ))}
          </Table>
          <div className="grid content-start gap-4">
            <Table head={["layout", ""]}>
              {Object.entries(contract.anatomy.root.layout ?? {}).map(([k, v]) => (
                <tr key={k}>
                  <Td className="font-mono text-xs">{k}</Td>
                  <Td className="font-mono text-xs">{v}</Td>
                </tr>
              ))}
            </Table>
            <Table head={["part", "element", "details"]}>
              {Object.entries(contract.anatomy.root.parts ?? {}).map(([name, part]) => (
                <tr key={name}>
                  <Td className="font-mono text-xs font-semibold">{name}</Td>
                  <Td className="font-mono text-xs">{part.element}</Td>
                  <Td className="grid gap-1 text-xs">
                    {part.description ? <span>{part.description}</span> : null}
                    {part.content ? (
                      <span className="text-muted-foreground">
                        content: prop <Code>{part.content.prop}</Code>
                      </span>
                    ) : null}
                    {part.visibleWhen ? (
                      <span className="text-muted-foreground">
                        visible when <Code>{part.visibleWhen.prop ?? part.visibleWhen.child}</Code>
                      </span>
                    ) : null}
                    {Object.entries(part.tokens ?? {}).map(([k, v]) => (
                      <span key={k} className="font-mono text-muted-foreground">
                        {k}: {v}
                      </span>
                    ))}
                  </Td>
                </tr>
              ))}
            </Table>
          </div>
        </div>
      </Section>

      <Section title="Accessibility">
        <div className="flex flex-wrap gap-2">
          {Object.entries(contract.a11y).map(([k, v]) => (
            <Pill key={k}>
              {k}: {String(v)}
            </Pill>
          ))}
        </div>
      </Section>

      <RawJson label={`${contract.name.toLowerCase()}.contract.json`} data={contract} />
    </Page>
  );
}
