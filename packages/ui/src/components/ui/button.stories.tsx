import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, buttonSizeOptions, buttonVariantOptions } from "./button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Button" },
  argTypes: {
    variant: { control: "select", options: buttonVariantOptions },
    size: { control: "select", options: buttonSizeOptions },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Destructive: Story = { args: { variant: "destructive" } };
export const Outline: Story = { args: { variant: "outline" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Link: Story = { args: { variant: "link" } };
export const Disabled: Story = { args: { disabled: true } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      {buttonSizeOptions
        .filter((size) => !size.startsWith("icon"))
        .map((size) => (
          <Button key={size} {...args} size={size}>
            {size}
          </Button>
        ))}
    </div>
  ),
};
