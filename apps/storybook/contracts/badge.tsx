// Wires the Badge contract files to the real component for the two pages.
import type { ComponentProps } from "react";
import { Badge, badgeVariantOptions } from "@yuhpapayuh/lab-ds";

import contractJson from "./badge.contract.json";
import tokensJson from "./badge.tokens.json";
import { ComponentContract, type CheckResult, type PreviewState } from "./ComponentContract";
import type { Contract, TokenFile, VerifySpec } from "./lib";
import { TokenContract } from "./TokenContract";
import { Code } from "./ui";

const contract = contractJson as unknown as Contract;
const tokens = tokensJson as unknown as TokenFile;

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

function Icon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

const stateProps = (state?: string) => (state === "aria-invalid" ? { "aria-invalid": true } : {});

// transition-none: the pages read computed styles right after switching
// theme or props, and transition-all would report mid-transition values.
function renderCase(spec: VerifySpec) {
  return (
    <Badge variant={spec.props?.variant as BadgeVariant} {...stateProps(spec.state)} className="transition-none">
      {spec.content === "icon-start" ? [<Icon key="icon" data-icon="inline-start" />, "Badge"] : "Badge"}
    </Badge>
  );
}

function renderPreview(props: Record<string, unknown>, state: PreviewState) {
  const variant = props.variant as BadgeVariant;
  const children = String(props.children ?? "");
  const extra = { ...stateProps(state), className: "transition-none" };
  return props.asChild ? (
    <Badge variant={variant} asChild {...extra}>
      <a href="#contract">{children}</a>
    </Badge>
  ) : (
    <Badge variant={variant} {...extra}>
      {children}
    </Badge>
  );
}

const defaultOf = (name: string) => String(contract.props.find((p) => p.name === name)?.default);
const longLabel = "Invitation expired 12 days ago, resend from workspace settings";

function checks(get: (key: string) => HTMLElement | null): CheckResult[] {
  const base = get("default");
  const label = base?.querySelector<HTMLElement>("[data-slot=badge-label]");
  const empty = get("empty");
  const link = get("asChild");
  const long = get("long")?.querySelector<HTMLElement>("[data-slot=badge]");
  const longLabelEl = long?.querySelector<HTMLElement>("[data-slot=badge-label]");
  const role = base ? (base.getAttribute("role") ?? (base.tagName === "SPAN" ? "generic" : "")) : "";
  const longW = long?.getBoundingClientRect().width ?? 0;
  const fit = get("shrink-to-fit")?.querySelector<HTMLElement>("[data-slot=badge]");
  const fitLabel = fit?.querySelector<HTMLElement>("[data-slot=badge-label]");
  return [
    {
      label: <>Default <Code>variant</Code> renders as contract default</>,
      ok: base?.dataset.variant === defaultOf("variant"),
      detail: `contract ${defaultOf("variant")} · rendered ${base?.dataset.variant}`,
    },
    {
      label: <>Renders <Code>{`<${contract.semantics.element}>`}</Code> with role <Code>{contract.semantics.role}</Code></>,
      ok: base?.tagName.toLowerCase() === contract.semantics.element && role === contract.semantics.role,
      detail: `rendered <${base?.tagName.toLowerCase()}> role ${role}`,
    },
    {
      label: <><Code>data-slot</Code> matches anchors.code.dataSlot</>,
      ok: base?.dataset.slot === contract.anchors.code.dataSlot,
      detail: `rendered ${base?.dataset.slot}`,
    },
    {
      label: <>Text is wrapped in <Code>badge-label</Code> and copied to <Code>title</Code></>,
      ok: !!label && base?.title === "Badge",
      detail: `label ${label ? "present" : "missing"} · title "${base?.title}"`,
    },
    {
      label: <>An empty string renders nothing and the badge is hidden</>,
      ok: !!empty && empty.childElementCount === 0 && getComputedStyle(empty).display === "none",
      detail: empty ? `display ${getComputedStyle(empty).display}` : "not rendered",
    },
    {
      label: <><Code>asChild</Code> renders the child with badge styles</>,
      ok: link?.tagName === "A" && link.dataset.slot === "badge",
      detail: `rendered <${link?.tagName.toLowerCase()}>`,
    },
    {
      label: <>A long label stays within the 10rem cap and ends in an ellipsis</>,
      ok: longW > 0 && longW <= 160 && !!longLabelEl && longLabelEl.scrollWidth > longLabelEl.clientWidth,
      detail: `container 240px · cap 160px · badge ${Math.round(longW)}px`,
    },
    {
      label: <>In a shrink-to-fit parent (<Code>w-fit</Code>, popover, table cell) a short label is not clipped</>,
      ok: !!fitLabel && fitLabel.scrollWidth <= fitLabel.clientWidth,
      detail: fitLabel
        ? `label shows ${fitLabel.clientWidth}px of ${fitLabel.scrollWidth}px`
        : "not rendered",
    },
  ];
}

const samples = {
  default: <Badge>Badge</Badge>,
  empty: <Badge>{""}</Badge>,
  asChild: (
    <Badge asChild>
      <a href="#contract">Link</a>
    </Badge>
  ),
  "shrink-to-fit": (
    <div style={{ display: "flex", width: "fit-content" }}>
      <Badge>Active</Badge>
    </div>
  ),
  long: (
    <div style={{ width: 240, display: "flex" }}>
      <Badge>{longLabel}</Badge>
    </div>
  ),
};

const docgenProps = (() => {
  const info = (Badge as unknown as { __docgenInfo?: { props?: Record<string, unknown> } }).__docgenInfo;
  return info?.props ? Object.keys(info.props) : undefined;
})();

export function BadgeComponentContract() {
  return (
    <ComponentContract
      contract={contract}
      tokens={tokens}
      codeEnums={{ variant: badgeVariantOptions }}
      docgenProps={docgenProps}
      samples={samples}
      checks={checks}
      renderPreview={renderPreview}
    />
  );
}

export function BadgeTokenContract() {
  return <TokenContract tokens={tokens} root="badge" groups={{ variant: badgeVariantOptions }} renderCase={renderCase} />;
}
