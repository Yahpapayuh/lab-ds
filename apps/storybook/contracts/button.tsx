// Wires the Button contract files to the real component for the two pages.
import type { ComponentProps } from "react";
import { Button, buttonSizeOptions, buttonVariantOptions } from "@yuhpapayuh/lab-ds";

import contractJson from "./button.contract.json";
import tokensJson from "./button.tokens.json";
import { ComponentContract, type CheckResult, type PreviewState } from "./ComponentContract";
import type { Contract, TokenFile, VerifySpec } from "./lib";
import { TokenContract } from "./TokenContract";
import { Code } from "./ui";

const contract = contractJson as unknown as Contract;
const tokens = tokensJson as unknown as TokenFile;

function Icon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

const stateProps = (state?: string) =>
  state === "disabled" ? { disabled: true } : state && state !== "rest" ? { [state]: true } : {};

// transition-none: the pages read computed styles right after switching
// theme or props, and transition-all would report mid-transition values.
function renderCase(spec: VerifySpec) {
  const isIconOnly = spec.content === "icon-only";
  return (
    <Button
      {...(spec.props as ComponentProps<typeof Button>)}
      {...stateProps(spec.state)}
      aria-label={isIconOnly ? "Add" : undefined}
      className="transition-none"
    >
      {isIconOnly ? (
        <Icon />
      ) : spec.content === "icon-start" ? (
        <>
          <Icon data-icon="inline-start" />
          Button
        </>
      ) : (
        "Button"
      )}
    </Button>
  );
}

function renderPreview(props: Record<string, unknown>, state: PreviewState) {
  const size = props.size as ComponentProps<typeof Button>["size"];
  const iconOnly = typeof size === "string" && size.startsWith("icon");
  return (
    <Button
      variant={props.variant as ComponentProps<typeof Button>["variant"]}
      size={size}
      {...stateProps(state)}
      aria-label={iconOnly ? String(props.children) : undefined}
      className="transition-none"
    >
      {iconOnly ? <Icon /> : String(props.children)}
    </Button>
  );
}

const defaultOf = (name: string) => String(contract.props.find((p) => p.name === name)?.default);

function checks(get: (key: string) => HTMLElement | null): CheckResult[] {
  const base = get("default");
  const disabled = get("disabled") as HTMLButtonElement | null;
  const link = get("asChild");
  const minHit = Number(contract.a11y.minHitArea);
  const smallest = ["xs", "icon-xs"].map((s) => {
    const el = get(`size-${s}`);
    const r = el?.getBoundingClientRect();
    return { s, h: r?.height ?? 0, w: r?.width ?? 0 };
  });
  const role = base ? (base.getAttribute("role") ?? (base.tagName === "BUTTON" ? "button" : "")) : "";
  return [
    {
      label: <>Default <Code>variant</Code> renders as contract default</>,
      ok: base?.dataset.variant === defaultOf("variant"),
      detail: `contract ${defaultOf("variant")} · rendered ${base?.dataset.variant}`,
    },
    {
      label: <>Default <Code>size</Code> renders as contract default</>,
      ok: base?.dataset.size === defaultOf("size"),
      detail: `contract ${defaultOf("size")} · rendered ${base?.dataset.size}`,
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
      label: <><Code>disabled</Code> disables the element</>,
      ok: disabled?.disabled === true,
    },
    {
      label: <><Code>asChild</Code> renders the child with button styles</>,
      ok: link?.tagName === "A" && link.dataset.slot === "button",
      detail: `rendered <${link?.tagName.toLowerCase()}>`,
    },
    {
      label: <>Smallest sizes meet <Code>a11y.minHitArea</Code> ({minHit}px)</>,
      ok: smallest.every((x) => x.h >= minHit && x.w >= minHit),
      detail: smallest.map((x) => `${x.s}: ${x.w}×${x.h}`).join(" · "),
    },
  ];
}

const samples = {
  default: <Button>Button</Button>,
  disabled: <Button disabled>Button</Button>,
  asChild: (
    <Button asChild>
      <a href="#contract">Link</a>
    </Button>
  ),
  "size-xs": <Button size="xs">B</Button>,
  "size-icon-xs": (
    <Button size="icon-xs" aria-label="Add">
      <Icon />
    </Button>
  ),
};

const docgenProps = (() => {
  const info = (Button as unknown as { __docgenInfo?: { props?: Record<string, unknown> } }).__docgenInfo;
  return info?.props ? Object.keys(info.props) : undefined;
})();

export function ButtonComponentContract() {
  return (
    <ComponentContract
      contract={contract}
      tokens={tokens}
      codeEnums={{ variant: buttonVariantOptions, size: buttonSizeOptions }}
      docgenProps={docgenProps}
      samples={samples}
      checks={checks}
      renderPreview={renderPreview}
    />
  );
}

export function ButtonTokenContract() {
  return (
    <TokenContract
      tokens={tokens}
      root="button"
      groups={{ variant: buttonVariantOptions, size: buttonSizeOptions }}
      renderCase={renderCase}
    />
  );
}
