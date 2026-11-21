import { fireEvent, render, screen } from "@testing-library/react";

import { ProductCard } from "./ProductCard";

const product = {
  image: "https://example.com/shoe.jpg",
  productName: "Trail Runner",
  brandName: "Acme",
  price: 129.5,
};

describe("ProductCard", () => {
  it("renders the image, brand, name and formatted price", () => {
    render(<ProductCard {...product} />);
    expect(screen.getByRole("img", { name: "Trail Runner" })).toHaveAttribute(
      "src",
      product.image,
    );
    expect(screen.getByText("Acme")).toBeInTheDocument();
    expect(screen.getByText("Trail Runner")).toBeInTheDocument();
    expect(screen.getByText("$129.50")).toBeInTheDocument();
  });

  it("uses imageAlt and currency when given", () => {
    render(<ProductCard {...product} imageAlt="Blue shoe" currency="EUR" />);
    expect(screen.getByRole("img", { name: "Blue shoe" })).toBeInTheDocument();
    expect(screen.getByText("€129.50")).toBeInTheDocument();
  });

  it("sets data-slot and merges className on the root", () => {
    const { container } = render(<ProductCard {...product} className="max-w-xs" />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-slot", "product-card");
    expect(root).toHaveClass("lab-product-card", "lab-product-card--default", "max-w-xs");
  });

  it("renders as the child element with its content inside when asChild is set", () => {
    render(
      <ProductCard {...product} asChild>
        <a href="/products/trail-runner" />
      </ProductCard>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/products/trail-runner");
    expect(link).toHaveAttribute("data-slot", "product-card");
    expect(link).toContainElement(screen.getByText("Trail Runner"));
  });

  it("makes only the product name the link when link is set", () => {
    const { container } = render(<ProductCard {...product} link={<a href="/products/trail-runner" />} />);
    const link = screen.getByRole("link", { name: "Trail Runner" });
    expect(link).toHaveAttribute("href", "/products/trail-runner");
    expect(link).toHaveAttribute("data-slot", "product-card-link");
    expect(link).toHaveClass("lab-product-card__link");
    expect(link.closest("[data-slot=product-card-name]")).not.toBeNull();
    // The card root stays a div, so other controls could sit inside it.
    expect(container.firstElementChild?.tagName).toBe("DIV");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("keeps the link element's own props", () => {
    render(<ProductCard {...product} link={<a href="/p" target="_blank" rel="noreferrer" />} />);
    expect(screen.getByRole("link")).toHaveAttribute("target", "_blank");
  });

  it("makes the image decorative with link, unless imageAlt is given", () => {
    const { container, rerender } = render(<ProductCard {...product} link={<a href="/p" />} />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    rerender(<ProductCard {...product} link={<a href="/p" />} imageAlt="Blue shoe, side view" />);
    expect(screen.getByRole("img", { name: "Blue shoe, side view" })).toBeInTheDocument();
  });

  it("hides a broken decorative image from assistive technology", () => {
    const { container } = render(<ProductCard {...product} link={<a href="/p" />} />);
    fireEvent.error(container.querySelector("img")!);
    const tile = container.querySelector("[data-slot=product-card-image]")!;
    expect(tile).toHaveAttribute("aria-hidden", "true");
    expect(tile).not.toHaveAttribute("role");
  });

  it("ignores asChild and warns when link is also set", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(
      <ProductCard {...product} link={<a href="/p" />} asChild>
        <a href="/other" />
      </ProductCard>,
    );
    expect(container.firstElementChild?.tagName).toBe("DIV");
    expect(screen.getByRole("link", { name: "Trail Runner" })).toHaveAttribute("href", "/p");
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/both `link` and `asChild`/);
    warn.mockRestore();
  });

  it("shows a higher compareAtPrice struck through, with a screen-reader label", () => {
    const { container } = render(<ProductCard {...product} compareAtPrice={159} />);
    const compare = container.querySelector("[data-slot=product-card-compare-price]")!;
    expect(compare.tagName).toBe("S");
    expect(compare).toHaveTextContent("Original price $159.00");
    expect(container.querySelector("[data-slot=product-card-price]")).toHaveAttribute("data-sale");
  });

  it("uses compareAtPriceLabel for the screen-reader text", () => {
    const { container } = render(
      <ProductCard {...product} compareAtPrice={159} compareAtPriceLabel="ราคาปกติ" />,
    );
    expect(container.querySelector("[data-slot=product-card-compare-price]")).toHaveTextContent("ราคาปกติ $159.00");
  });

  it.each([129.5, 100, null, Number.NaN])("omits compareAtPrice %s when it isn't above price", (compareAtPrice) => {
    const { container } = render(<ProductCard {...product} compareAtPrice={compareAtPrice} />);
    expect(container.querySelector("[data-slot=product-card-compare-price]")).toBeNull();
    expect(container.querySelector("[data-slot=product-card-price]")).not.toHaveAttribute("data-sale");
  });

  it("omits compareAtPrice when there is no price", () => {
    const { container } = render(<ProductCard {...product} price={null} compareAtPrice={159} />);
    expect(container.querySelector("[data-slot=product-card-compare-price]")).toBeNull();
  });

  it("shows the rating and review count as one labelled image", () => {
    render(<ProductCard {...product} rating={4.46} reviewCount={1200} />);
    const rating = screen.getByRole("img", { name: "Rated 4.5 out of 5, 1,200 reviews" });
    expect(rating).toHaveAttribute("data-slot", "product-card-rating");
    expect(rating).toHaveTextContent("4.5(1,200)");
  });

  it("formats the rating for the locale and accepts a custom label", () => {
    render(<ProductCard {...product} rating={4} reviewCount={1} locale="th-TH" ratingLabel="คะแนน 4 จาก 5" />);
    expect(screen.getByRole("img", { name: "คะแนน 4 จาก 5" })).toHaveTextContent("4(1)");
  });

  it("says 1 review in the singular and omits an invalid count", () => {
    const { rerender } = render(<ProductCard {...product} rating={5} reviewCount={1} />);
    expect(screen.getByRole("img", { name: "Rated 5 out of 5, 1 review" })).toBeInTheDocument();
    rerender(<ProductCard {...product} rating={5} reviewCount={-3} />);
    expect(screen.getByRole("img", { name: "Rated 5 out of 5" })).toHaveTextContent(/^5$/);
  });

  it.each([null, undefined, Number.NaN, -1, 5.5])("omits the rating for %s", (rating) => {
    const { container } = render(<ProductCard {...product} rating={rating} reviewCount={10} />);
    expect(container.querySelector("[data-slot=product-card-rating]")).toBeNull();
  });

  it.each([null, undefined, Number.NaN, -42.5])("omits the price line for %s", (price) => {
    const { container } = render(<ProductCard {...product} price={price} />);
    expect(container.querySelector("[data-slot=product-card-price]")).toBeNull();
  });

  it("formats with the given locale", () => {
    render(<ProductCard {...product} price={4590} currency="THB" locale="th-TH" />);
    expect(screen.getByText("฿4,590.00")).toBeInTheDocument();
  });

  it("falls back instead of throwing on an invalid currency code", () => {
    render(<ProductCard {...product} currency="baht" />);
    expect(screen.getByText("129.50 baht")).toBeInTheDocument();
  });

  it("omits an empty brand and titles truncated text", () => {
    const { container } = render(<ProductCard {...product} brandName="" />);
    expect(container.querySelector("[data-slot=product-card-brand]")).toBeNull();
    expect(screen.getByText("Trail Runner")).toHaveAttribute("title", "Trail Runner");
  });

  it("lazy-loads the image and swaps a broken one for a placeholder", () => {
    render(<ProductCard {...product} />);
    const img = screen.getByRole("img", { name: "Trail Runner" });
    expect(img).toHaveAttribute("loading", "lazy");
    fireEvent.error(img);
    const placeholder = screen.getByRole("img", { name: "Trail Runner" });
    expect(placeholder.tagName).toBe("DIV");
    expect(placeholder).toHaveAttribute("data-state", "error");
  });
});
