import type { Meta, StoryObj } from "@storybook/react-vite";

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
