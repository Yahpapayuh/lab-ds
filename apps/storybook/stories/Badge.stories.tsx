import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge, badgeVariantOptions } from "@yuhpapayuh/lab-ds";

import { readDataset, withDatasetToggle, type Dataset } from "./stress/DatasetToggle";
import { demoMembers, hugeMembers, worstMembers, worstTags } from "./stress/fixtures";
import { MemberListPage } from "./stress/pages";

const badgeDatasets: Dataset[] = ["demo", "worst", "one", "huge"];

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: { children: "Badge" },
  argTypes: {
    variant: { control: "select", options: badgeVariantOptions },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Outline: Story = { args: { variant: "outline" } };
/** Deprecated: removed in the next major version. Use `secondary` or plain text. */
export const Ghost: Story = { name: "Ghost (deprecated)", args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive" } };
/** Deprecated: removed in the next major version. Use `Button variant="link"` or a plain link. */
export const Link: Story = { name: "Link (deprecated)", args: { variant: "link" } };

export const AllVariants: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      {badgeVariantOptions.map((variant) => (
        <Badge key={variant} {...args} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};

/**
 * break-ui stress test: Badge as the status column of a member list and as
 * a tag row. Flip the bottom switch between demo data and the worst case.
 */
export const StressTest: Story = {
  parameters: { layout: "padded", a11y: { test: "off" } },
  decorators: [withDatasetToggle(badgeDatasets)],
  render: (_args, { globals }) => {
    const dataset = readDataset(globals, badgeDatasets);
    if (dataset === "worst") return <MemberListPage members={worstMembers} tags={worstTags} />;
    if (dataset === "one") return <MemberListPage members={demoMembers.slice(0, 1)} tags={["1"]} />;
    if (dataset === "huge") return <MemberListPage members={hugeMembers} tags={[]} />;
    return <MemberListPage members={demoMembers} tags={["design", "frontend", "q3"]} />;
  },
};
