import type { Meta, StoryObj } from "@storybook/react-vite";

import { expect, within } from "storybook/test";

import { ProductCard } from "@yuhpapayuh/lab-ds";

import { readDataset, withDatasetToggle, type Dataset } from "./stress/DatasetToggle";
import { demoProducts, hugeProducts, worstProducts } from "./stress/fixtures";
import { ProductGridPage } from "./stress/pages";

const productDatasets: Dataset[] = ["demo", "worst", "one", "huge"];

const meta = {
  title: "Components/ProductCard",
  component: ProductCard,
  args: {
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    productName: "Trail Runner",
    brandName: "Acme",
    price: 129.5,
    currency: "USD",
    className: "w-64",
  },
} satisfies Meta<typeof ProductCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LongName: Story = {
  args: { productName: "Trail Runner Pro Waterproof Edition with Extra Cushioning" },
};
/**
 * `link` makes only the product name a link and stretches its click area over
 * the card. Screen readers announce just "Trail Runner, link"; the whole card
 * is clickable, with a hover background and a focus ring around the card.
 */
export const LinkedName: Story = {
  args: { link: <a href="#product" /> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Trail Runner" });
    await expect(link).toHaveAttribute("data-slot", "product-card-link");
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    link.focus();
    await expect(link).toHaveFocus();
  },
};

/**
 * `compareAtPrice` shows the original price struck through after the sale
 * price. Screen readers hear "Original price" (`compareAtPriceLabel`) first.
 */
export const OnSale: Story = {
  args: { compareAtPrice: 159 },
};

/** `rating` and `reviewCount`: one star, the value and the count, read as one label. */
export const WithRating: Story = {
  args: { rating: 4.5, reviewCount: 1200 },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", { name: "Rated 4.5 out of 5, 1,200 reviews" }),
    ).toBeInTheDocument();
  },
};

/** Thai page: prices, rating and screen-reader labels in Thai. */
export const OnSaleThai: Story = {
  args: {
    price: 3590,
    compareAtPrice: 4590,
    currency: "THB",
    locale: "th-TH",
    rating: 4.8,
    reviewCount: 326,
    compareAtPriceLabel: "ราคาปกติ",
    ratingLabel: "คะแนน 4.8 จาก 5 จาก 326 รีวิว",
  },
};

/** Older pattern: the whole card is one link. Prefer `LinkedName`. */
export const AsLink: Story = {
  args: { asChild: true, children: <a href="#product" /> },
};

/**
 * break-ui stress test: ProductCard in a responsive catalog grid. Flip the
 * bottom switch between demo data and the worst case.
 */
export const StressTest: Story = {
  parameters: { layout: "padded", a11y: { test: "off" } },
  decorators: [withDatasetToggle(productDatasets)],
  render: (_args, { globals }) => {
    const dataset = readDataset(globals, productDatasets);
    const products =
      dataset === "worst"
        ? worstProducts
        : dataset === "one"
          ? demoProducts.slice(0, 1)
          : dataset === "huge"
            ? hugeProducts
            : demoProducts;
    return <ProductGridPage products={products} />;
  },
};
