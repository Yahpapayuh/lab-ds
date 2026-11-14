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
