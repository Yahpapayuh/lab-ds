// Wires the ProductCard contract files to the real component for the two pages.
import type { ComponentProps } from "react";
import { ProductCard, productCardVariantOptions } from "@yuhpapayuh/lab-ds";

import contractJson from "./product-card.contract.json";
import tokensJson from "./product-card.tokens.json";
import { ComponentContract, type CheckResult } from "./ComponentContract";
import type { Contract, TokenFile, VerifySpec } from "./lib";
import { TokenContract } from "./TokenContract";
import { Code } from "./ui";

const contract = contractJson as unknown as Contract;
const tokens = tokensJson as unknown as TokenFile;

type CardProps = ComponentProps<typeof ProductCard>;

// Inline image so the pages never wait on the network.
const sampleImage =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><rect width="4" height="4" fill="#9ca3af"/></svg>',
  );

const product = {
  image: sampleImage,
  productName: "Trail Runner",
  brandName: "Acme",
  price: 129.5,
} satisfies Partial<CardProps>;

// transition-none: the pages read computed styles right after switching
// theme or props, and transition-all would report mid-transition values.
function renderCase(spec: VerifySpec) {
  return (
    <ProductCard
      {...product}
      variant={spec.props?.variant as CardProps["variant"]}
      className="w-50 transition-none"
    />
  );
}

const text = (v: unknown) => (typeof v === "string" ? v : undefined);

function renderPreview(props: Record<string, unknown>) {
  return (
    <ProductCard
      image={text(props.image) || sampleImage}
      imageAlt={text(props.imageAlt) || undefined}
      productName={text(props.productName) ?? ""}
      brandName={text(props.brandName) ?? ""}
      price={props.price as number | null}
      compareAtPrice={props.compareAtPrice as number | null}
      rating={props.rating as number | null}
      reviewCount={props.reviewCount as number | null}
      currency={text(props.currency) || undefined}
      locale={text(props.locale) || undefined}
      imageLoading={props.imageLoading as CardProps["imageLoading"]}
      variant={props.variant as CardProps["variant"]}
      asChild={props.asChild === true}
      className="transition-none"
      style={{ width: 220 }}
    >
      {props.asChild === true ? <a href="#contract" /> : undefined}
    </ProductCard>
  );
}

const defaultOf = (name: string) => String(contract.props.find((p) => p.name === name)?.default);
const longName =
  "Ultra-lightweight waterproof trail running shoe with reinforced toe cap and recycled mesh upper";

function checks(get: (key: string) => HTMLElement | null): CheckResult[] {
  const base = get("default");
  const slot = (el: HTMLElement | null | undefined, name: string) =>
    el?.querySelector<HTMLElement>(`[data-slot="product-card-${name}"]`) ?? null;
  const img = slot(base, "image") as HTMLImageElement | null;
  const role = base ? (base.getAttribute("role") ?? (base.tagName === "DIV" ? "generic" : "")) : "";
  const link = get("asChild");
  const named = get("link");
  const sale = get("sale");
  const compare = slot(sale, "compare-price");
  const rating = slot(sale, "rating");
  const nameLink = named?.querySelector<HTMLElement>("[data-slot=product-card-link]");
  const after = nameLink ? getComputedStyle(nameLink, "::after") : null;
  const noPrice = ["null", "nan", "negative"].map((k) => [k, slot(get(`price-${k}`), "price")] as const);
  const thb = slot(get("locale"), "price")?.textContent;
  const badCurrency = slot(get("bad-currency"), "price")?.textContent;
  const name = slot(get("long-name")?.firstElementChild as HTMLElement | null, "name");
  const lineHeight = name ? parseFloat(getComputedStyle(name).lineHeight) : 0;
  const nameH = name?.getBoundingClientRect().height ?? 0;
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
      label: <>Image <Code>alt</Code> defaults to <Code>productName</Code>, <Code>imageAlt</Code> overrides it</>,
      ok: img?.alt === product.productName && slot(get("alt"), "image")?.getAttribute("alt") === "Blue shoe",
      detail: `default "${img?.alt}" · override "${slot(get("alt"), "image")?.getAttribute("alt")}"`,
    },
    {
      label: <><Code>imageLoading</Code> defaults to <Code>{defaultOf("imageLoading")}</Code></>,
      ok: img?.getAttribute("loading") === defaultOf("imageLoading"),
      detail: `rendered loading="${img?.getAttribute("loading")}"`,
    },
    {
      label: <>Default <Code>currency</Code> and <Code>locale</Code> format the price</>,
      ok: slot(base, "price")?.textContent === "$129.50",
      detail: `rendered ${slot(base, "price")?.textContent}`,
    },
    {
      label: <><Code>locale="th-TH"</Code> with <Code>currency="THB"</Code> formats in Thai</>,
      ok: thb === "฿4,590.00",
      detail: `rendered ${thb}`,
    },
    {
      label: <>An invalid currency code falls back instead of throwing</>,
      ok: badCurrency === "129.50 baht",
      detail: `rendered ${badCurrency}`,
    },
    {
      label: <>Price line is omitted for null, NaN and negative prices</>,
      ok: noPrice.every(([, el]) => el === null),
      detail: noPrice.map(([k, el]) => `${k}: ${el ? "shown" : "omitted"}`).join(" · "),
    },
    {
      label: <>An empty <Code>brandName</Code> omits the brand line</>,
      ok: slot(get("no-brand"), "brand") === null,
    },
    {
      label: <>A long name is clamped to two lines and titled</>,
      ok: !!name && nameH <= lineHeight * 2 + 1 && name.title === longName,
      detail: `line-height ${lineHeight}px · name ${Math.round(nameH)}px`,
    },
    {
      label: <><Code>compareAtPrice</Code> shows struck through after the price, with its label for screen readers</>,
      ok:
        compare?.tagName === "S" &&
        compare.textContent === "Original price $159.00" &&
        getComputedStyle(compare).textDecorationLine === "line-through" &&
        slot(sale, "price")?.hasAttribute("data-sale") === true,
      detail: `<${compare?.tagName.toLowerCase()}> "${compare?.textContent}" · ${compare ? getComputedStyle(compare).textDecorationLine : "-"}`,
    },
    {
      label: <><Code>rating</Code> and <Code>reviewCount</Code> render as one labelled image</>,
      ok: rating?.getAttribute("role") === "img" && rating.getAttribute("aria-label") === "Rated 4.5 out of 5, 1,200 reviews",
      detail: `aria-label "${rating?.getAttribute("aria-label")}"`,
    },
    {
      label: <><Code>link</Code> makes only the name a link and stretches it over the card</>,
      ok:
        named?.tagName === "DIV" &&
        nameLink?.tagName === "A" &&
        nameLink.textContent === product.productName &&
        named.querySelectorAll("a").length === 1 &&
        after?.position === "absolute" &&
        named.querySelector("img")?.getAttribute("alt") === "",
      detail: `root <${named?.tagName.toLowerCase()}> · link "${nameLink?.textContent}" · ::after ${after?.position} · img alt "${named?.querySelector("img")?.getAttribute("alt")}"`,
    },
    {
      label: <><Code>asChild</Code> renders the child as the card with the content inside</>,
      ok: link?.tagName === "A" && link.dataset.slot === "product-card" && !!slot(link, "name"),
      detail: `rendered <${link?.tagName.toLowerCase()}>`,
    },
  ];
}

const samples = {
  default: <ProductCard {...product} />,
  alt: <ProductCard {...product} imageAlt="Blue shoe" />,
  locale: <ProductCard {...product} price={4590} currency="THB" locale="th-TH" />,
  "bad-currency": <ProductCard {...product} currency="baht" />,
  "price-null": <ProductCard {...product} price={null} />,
  "price-nan": <ProductCard {...product} price={Number.NaN} />,
  "price-negative": <ProductCard {...product} price={-42.5} />,
  "no-brand": <ProductCard {...product} brandName="" />,
  "long-name": (
    <div style={{ width: 200 }}>
      <ProductCard {...product} productName={longName} />
    </div>
  ),
  link: <ProductCard {...product} link={<a href="#contract" />} />,
  sale: <ProductCard {...product} compareAtPrice={159} rating={4.5} reviewCount={1200} />,
  asChild: (
    <ProductCard {...product} asChild>
      <a href="#contract" />
    </ProductCard>
  ),
};

const docgenProps = (() => {
  const info = (ProductCard as unknown as { __docgenInfo?: { props?: Record<string, unknown> } }).__docgenInfo;
  return info?.props ? Object.keys(info.props) : undefined;
})();

export function ProductCardComponentContract() {
  return (
    <ComponentContract
      contract={contract}
      tokens={tokens}
      codeEnums={{ variant: productCardVariantOptions }}
      docgenProps={docgenProps}
      samples={samples}
      checks={checks}
      renderPreview={renderPreview}
      initialProps={{ productName: product.productName, brandName: product.brandName, price: product.price }}
    />
  );
}

export function ProductCardTokenContract() {
  return (
    <TokenContract
      tokens={tokens}
      root="product-card"
      groups={{ variant: productCardVariantOptions }}
      renderCase={renderCase}
    />
  );
}
