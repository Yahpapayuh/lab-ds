// Small presentational pieces shared by the contract pages. Styled with the
// design system's own tokens so the pages follow the Light/Dark toolbar.
import type { ReactNode } from "react";

export function Page({ children }: { children: ReactNode }) {
  // sb-unstyled opts out of Storybook's docs typography so Tailwind applies.
  return (
    <div className="sb-unstyled rounded-xl border border-border bg-background p-6 font-sans text-sm text-foreground">
      <div className="grid gap-8">{children}</div>
    </div>
  );
}

export function Section({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {hint ? <p className="mt-0.5 text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{children}</code>;
}

export function Pill({ tone = "muted", children }: { tone?: "muted" | "ok" | "fail" | "warn"; children: ReactNode }) {
  const tones = {
    muted: "bg-muted text-muted-foreground",
    ok: "bg-primary/15 text-primary",
    fail: "bg-destructive/15 text-destructive",
    warn: "bg-secondary text-secondary-foreground",
  } as const;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-left">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-3 py-2 font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-3 py-2 align-top ${className}`}>{children}</td>;
}

/**
 * Paints an already-resolved color (computed in light or dark mode), over a
 * checkerboard so transparency shows.
 */
export function Swatch({ color }: { color: string }) {
  return (
    <span
      className="inline-block size-4 shrink-0 overflow-hidden rounded border border-border align-middle"
      style={{
        background: "repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 50% / 6px 6px",
      }}
      title={color}
    >
      <span className="block size-full" style={{ backgroundColor: color }} />
    </span>
  );
}

export function Check({ ok, title }: { ok: boolean | null; title?: string }) {
  if (ok === null)
    return (
      <span className="text-muted-foreground" title={title ?? "Not checked: needs hover, focus or press."}>
        –
      </span>
    );
  return ok ? (
    <span className="font-semibold text-primary" title={title}>
      ✓
    </span>
  ) : (
    <span className="font-semibold text-destructive" title={title}>
      ✗
    </span>
  );
}

export function RawJson({ label, data }: { label: string; data: unknown }) {
  return (
    <details className="rounded-lg border border-border">
      <summary className="cursor-pointer px-3 py-2 font-medium">{label}</summary>
      <pre className="max-h-[480px] overflow-auto border-t border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
        {JSON.stringify(data, null, 2)}
      </pre>
    </details>
  );
}
