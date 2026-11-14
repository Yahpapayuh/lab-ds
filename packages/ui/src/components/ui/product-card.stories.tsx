import type { Meta, StoryObj } from "@storybook/react-vite";

import { ProductCard } from "./product-card";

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
