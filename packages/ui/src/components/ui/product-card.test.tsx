import { render, screen } from "@testing-library/react";

import { ProductCard } from "./product-card";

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
    expect(root).toHaveClass("max-w-xs", "bg-card");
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
});
