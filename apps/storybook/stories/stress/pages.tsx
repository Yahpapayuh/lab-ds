import { Badge, Button, ProductCard } from "@yuhpapayuh/lab-ds";

import type { ButtonSet, Member, Product } from "./fixtures";

/*
 * Realistic page sections that host each component the way an app would.
 * The harness markup itself is written defensively (min-w-0, shrink-0,
 * truncate) so that anything that breaks is the library component's doing.
 */

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const first = (w?: string) => (w ? ([...seg.segment(w)][0]?.segment ?? "") : "");
  return (first(words[0]) + (words.length > 1 ? first(words.at(-1)) : "")).toUpperCase() || "?";
}

export function MemberListPage({ members, tags }: { members: Member[]; tags: string[] }) {
  return (
    <section className="w-[360px] max-w-full rounded-xl border border-border bg-card text-card-foreground">
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <h2 className="min-w-0 truncate text-sm font-semibold">Workspace members</h2>
        <Badge variant="secondary">{new Intl.NumberFormat().format(members.length)}</Badge>
      </header>
      <ul className="max-h-[420px] divide-y divide-border overflow-y-auto">
        {members.map((m, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
              {initials(m.name)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium" title={m.name}>
                {m.name}
              </span>
              <span className="truncate text-xs text-muted-foreground" title={m.email}>
                {m.email}
              </span>
            </span>
            <Badge variant={m.variant}>{m.status}</Badge>
          </li>
        ))}
      </ul>
      {tags.length > 0 ? (
        <footer className="flex flex-wrap gap-1.5 border-t border-border px-4 py-3">
          {tags.map((t) => (
            <Badge key={t} variant="outline">
              {t}
            </Badge>
          ))}
        </footer>
      ) : null}
    </section>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" data-icon="inline-start">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function DialogAndToolbarPage({ buttons }: { buttons: ButtonSet }) {
  return (
    <div className="flex flex-col gap-6">
      {/* A confirm dialog, 400px like most modal defaults. */}
      <div role="dialog" aria-label="Confirm" className="w-[400px] max-w-full rounded-xl border border-border bg-card p-5 text-card-foreground">
        <h2 className="text-base font-semibold">Save changes?</h2>
        <p className="mt-1 text-sm text-muted-foreground">Your settings will apply to everyone in the workspace.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline">{buttons.cancel}</Button>
          <Button>{buttons.confirm}</Button>
        </div>
      </div>

      {/* A toolbar row above a table. */}
      <div className="flex w-[400px] max-w-full gap-2 rounded-xl border border-border bg-card p-2">
        {buttons.toolbar.map((label, i) => (
          <Button key={label} variant={i === 0 ? "default" : "ghost"} size="sm">
            {i === 0 ? <PlusIcon /> : null}
            {label}
          </Button>
        ))}
      </div>

      {/* A full-width action in a 280px sidebar. */}
      <aside className="w-[280px] max-w-full rounded-xl border border-border bg-card p-3">
        <Button className="w-full" size="lg">
          {buttons.confirm}
        </Button>
        <Button className="mt-2 w-full" size="xs" variant="secondary">
          {buttons.toolbar.at(-1)}
        </Button>
      </aside>
    </div>
  );
}

export function ProductGridPage({ products }: { products: Product[] }) {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-4">
      {products.map((p, i) => (
        <ProductCard key={i} {...p} />
      ))}
    </div>
  );
}
